// Espace d'administration (/admin), réservé à la propriétaire de la boutique.
// Identifiants : variables d'environnement ADMIN_EMAIL et ADMIN_CODE (jamais dans le code).
// La session est un cookie signé (HMAC), valable 8 heures.
import crypto from "node:crypto";
import Stripe from "stripe";
import { stripeKey } from "./stripe-key.mjs";
import { mailConfigured, mailFrom, shopEmail, sendMailResult, layout } from "./mail.mjs";
import { sendOrderConfirmation, siteOrigin } from "./order-mail.mjs";
import { summary as statsSummary } from "./stats.mjs";
import catalog from "../assets/js/products.js";

const COOKIE = "wv_admin";
const SESSION_HOURS = 8;
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const attempts = new Map(); // ip -> { count, first }
const GLOBAL_MAX = 30; // essais ratés par quart d'heure, toutes adresses confondues
let globalFails = { count: 0, first: 0 };

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Robots-Tag": "noindex", ...headers },
  });
}

function config() {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const code = process.env.ADMIN_CODE || "";
  if (!email || code.length < 8) return null;
  const secret = process.env.ADMIN_SECRET || crypto.createHash("sha256").update(`wv-admin:${email}:${code}`).digest("hex");
  return { email, code, secret };
}

// Comparaison à temps constant, quelle que soit la longueur.
function same(a, b) {
  const ha = crypto.createHash("sha256").update(String(a)).digest();
  const hb = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function sign(secret, payload) {
  return crypto.createHmac("sha256", secret).update(payload).digest("base64url");
}

function makeToken(cfg) {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + SESSION_HOURS * 3600 * 1000 })).toString("base64url");
  return `${payload}.${sign(cfg.secret, payload)}`;
}

function readCookie(req, name) {
  const raw = req.headers.get("cookie") || "";
  for (const part of raw.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=");
  }
  return "";
}

export function isAdmin(req) {
  const cfg = config();
  if (!cfg) return false;
  const token = readCookie(req, COOKIE);
  const [payload, sig] = token.split(".");
  if (!payload || !sig || !same(sig, sign(cfg.secret, payload))) return false;
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString()).exp > Date.now();
  } catch {
    return false;
  }
}

function cookieHeader(req, value, maxAge) {
  const secure = new URL(req.url).protocol === "https:" ? "; Secure" : "";
  return `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`;
}

function clientIp(req) {
  // Dernière adresse : celle ajoutée par le proxy de l'hébergeur (la première peut être falsifiée).
  const list = (req.headers.get("x-forwarded-for") || "").split(",").map((x) => x.trim()).filter(Boolean);
  return list[list.length - 1] || "local";
}

async function login(req) {
  const cfg = config();
  if (!cfg) return json({ error: "L'administration n'est pas encore configurée (ADMIN_EMAIL et ADMIN_CODE)." }, 503);
  const ip = clientIp(req);
  const now = Date.now();
  const a = attempts.get(ip);
  if (now - globalFails.first >= WINDOW_MS) globalFails = { count: 0, first: now };
  if (globalFails.count >= GLOBAL_MAX || (a && now - a.first < WINDOW_MS && a.count >= MAX_ATTEMPTS)) {
    return json({ error: "Trop d'essais. Réessayez dans 15 minutes." }, 429);
  }
  let body = {};
  try { body = await req.json(); } catch { /* corps invalide */ }
  const email = String(body.email || "").trim().toLowerCase();
  const code = String(body.code || "");
  const ok = same(email, cfg.email) & same(code, cfg.code);
  if (!ok) {
    globalFails.count += 1;
    if (attempts.size > 5000) attempts.clear();
    if (!a || now - a.first >= WINDOW_MS) attempts.set(ip, { count: 1, first: now });
    else a.count += 1;
    await new Promise((r) => setTimeout(r, 400));
    return json({ error: "Email ou code incorrect." }, 401);
  }
  attempts.delete(ip);
  return json({ ok: true }, 200, { "Set-Cookie": cookieHeader(req, makeToken(cfg), SESSION_HOURS * 3600) });
}

function logout(req) {
  return json({ ok: true }, 200, { "Set-Cookie": cookieHeader(req, "", 0) });
}

function address(a) {
  if (!a) return "";
  return [a.line1, a.line2, [a.postal_code, a.city].filter(Boolean).join(" "), a.country].filter(Boolean).join(", ");
}

// Renvoie l'email de confirmation d'une commande (numéro WV-XXXXXXXX), même s'il est déjà parti.
async function resend(req) {
  const key = stripeKey();
  if (!key) return json({ ok: false, error: "Stripe n'est pas configuré." }, 503);
  let body = {};
  try { body = await req.json(); } catch { /* corps invalide */ }
  const order = String(body.number || "").toUpperCase().replace(/^WV-?/, "");
  if (!/^[A-Z0-9]{8}$/.test(order)) return json({ ok: false, error: "Numéro de commande invalide." }, 400);
  const stripe = new Stripe(key);
  try {
    let startingAfter, found = null;
    for (let i = 0; i < 4 && !found; i++) {
      const page = await stripe.checkout.sessions.list({ limit: 100, status: "complete", ...(startingAfter ? { starting_after: startingAfter } : {}) });
      found = page.data.find((s) => s.id.slice(-8).toUpperCase() === order) || null;
      if (!page.has_more || !page.data.length) break;
      startingAfter = page.data[page.data.length - 1].id;
    }
    if (!found) return json({ ok: false, error: "Commande introuvable." }, 404);
    const res = await sendOrderConfirmation(stripe, found, siteOrigin(req), { force: true });
    return json(res, res.ok ? 200 : 502);
  } catch (err) {
    console.error("Admin resend:", err && err.message);
    return json({ ok: false, error: "Impossible de lire la commande dans Stripe." }, 502);
  }
}

async function orders() {
  const key = stripeKey();
  if (!key) return json({ configured: false, orders: [] });
  const stripe = new Stripe(key);
  try {
    // Jusqu'à 100 commandes, les plus récentes d'abord.
    const sessions = [];
    let startingAfter;
    while (sessions.length < 100) {
      const page = await stripe.checkout.sessions.list({ limit: 50, status: "complete", ...(startingAfter ? { starting_after: startingAfter } : {}) });
      sessions.push(...page.data);
      if (!page.has_more || !page.data.length) break;
      startingAfter = page.data[page.data.length - 1].id;
    }
    const out = await Promise.all(sessions.slice(0, 100).map(async (s) => {
      let items = [];
      try {
        const li = await stripe.checkout.sessions.listLineItems(s.id, { limit: 50, expand: ["data.price.product"] });
        items = li.data.map((l) => ({
          name: (l.price && l.price.product && l.price.product.name) || l.description,
          productId: (l.price && l.price.product && l.price.product.metadata && l.price.product.metadata.wv_id) || "",
          details: (l.price && l.price.product && l.price.product.description) || "",
          qty: l.quantity,
          total: l.amount_total / 100,
        }));
      } catch (e) { console.error("Admin line items:", e && e.message); }
      const ship = (s.collected_information && s.collected_information.shipping_details) || s.shipping_details || null;
      return {
        number: "WV-" + s.id.slice(-8).toUpperCase(),
        created: s.created * 1000,
        name: (ship && ship.name) || (s.customer_details && s.customer_details.name) || "",
        email: (s.customer_details && s.customer_details.email) || "",
        phone: (s.customer_details && s.customer_details.phone) || "",
        address: address((ship && ship.address) || (s.customer_details && s.customer_details.address)),
        total: (s.amount_total || 0) / 100,
        shipping: ((s.total_details && s.total_details.amount_shipping) || 0) / 100,
        paid: s.payment_status === "paid",
        test: !s.livemode,
        mailSent: (s.metadata && s.metadata.confirmation_sent) || "",
        retractation: s.metadata && s.metadata.retractation_at
          ? { at: s.metadata.retractation_at, items: s.metadata.retractation_articles || "" }
          : null,
        items,
      };
    }));
    return json({ configured: true, test: /^(sk|rk)_test_/.test(key), orders: out });
  } catch (err) {
    console.error("Admin orders:", err && err.message);
    return json({ configured: true, error: "Impossible de lire les commandes Stripe pour le moment.", orders: [] }, 502);
  }
}

function products() {
  return json({
    shipping: catalog.shipping,
    products: catalog.products.map((p) => ({
      id: p.id, name: p.name, category: p.category, price: p.price,
      sizes: p.sizes || [], colors: (p.colors || []).map((c) => c.name),
      photos: (p.images || []).length, kit: !!p.components,
    })),
  });
}

export default async (req) => {
  const { pathname } = new URL(req.url);
  if (pathname === "/api/admin/login" && req.method === "POST") return login(req);
  if (pathname === "/api/admin/logout" && req.method === "POST") return logout(req);
  if (!isAdmin(req)) return json({ error: "Non connecté." }, 401);
  if (pathname === "/api/admin/me") {
    return json({ ok: true, mail: { configured: mailConfigured(), from: mailFrom(), shop: shopEmail() }, webhook: Boolean((process.env.STRIPE_WEBHOOK_SECRET || "").trim()) });
  }
  if (pathname === "/api/admin/test-mail" && req.method === "POST") {
    const res = await sendMailResult({ to: shopEmail(), subject: "Test d'envoi Woouf Voyage", html: layout("Test d'envoi", "<p>Si vous lisez ceci, les emails du site partent bien.</p>"), text: "Si vous lisez ceci, les emails du site partent bien." });
    return json(res, res.ok ? 200 : 502);
  }
  if (pathname === "/api/admin/resend" && req.method === "POST") return resend(req);
  if (pathname === "/api/admin/orders") return orders();
  if (pathname === "/api/admin/stats") return json(statsSummary(30));
  if (pathname === "/api/admin/products") return products();
  return json({ error: "Introuvable." }, 404);
};
