// Fonction de rétractation en ligne (« Renoncer au contrat ici »), obligatoire depuis le 19 juin 2026
// (art. L.221-21 du Code de la consommation, directive (UE) 2023/2673).
// Le client déclare sa rétractation puis la confirme. La demande est enregistrée sur la commande Stripe
// (métadonnées), visible dans /admin, et un accusé de réception daté est affiché à l'écran.
import Stripe from "stripe";
import { stripeKey } from "./stripe-key.mjs";
import { sendMail, shopEmail, layout, esc, frenchDate } from "./mail.mjs";

const MAX_TRIES = 10;
const WINDOW_MS = 15 * 60 * 1000;
const tries = new Map(); // ip -> { count, first }

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function clientIp(req) {
  const xff = (req.headers.get("x-forwarded-for") || "").split(",").map((s) => s.trim()).filter(Boolean);
  return xff[xff.length - 1] || "local";
}

function limited(ip) {
  const now = Date.now();
  const t = tries.get(ip);
  if (!t || now - t.first > WINDOW_MS) {
    tries.set(ip, { count: 1, first: now });
    return false;
  }
  t.count += 1;
  return t.count > MAX_TRIES;
}

const clean = (v, max) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Méthode non autorisée." }, 405);
  if (limited(clientIp(req))) return json({ error: "Trop de demandes. Réessayez dans un quart d'heure ou écrivez-nous." }, 429);

  let body;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Demande illisible." }, 400);
  }
  const name = clean(body && body.name, 120);
  const email = clean(body && body.email, 200).toLowerCase();
  const order = clean(body && body.order, 20).toUpperCase().replace(/^WV-?/, "");
  const items = clean(body && body.items, 400);
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !/^[A-Z0-9]{8}$/.test(order)) {
    return json({ error: "Vérifiez votre nom, votre email et votre numéro de commande (WV- suivi de 8 caractères)." }, 400);
  }
  if (body.confirm !== true) return json({ error: "La rétractation doit être confirmée." }, 400);

  const key = stripeKey();
  if (!key) return json({ error: "Le service est momentanément indisponible. Écrivez-nous pour vous rétracter." }, 503);
  const stripe = new Stripe(key);

  try {
    const page = await stripe.checkout.sessions.list({ limit: 100, status: "complete", customer_details: { email } });
    const session = page.data.find((s) => s.id.slice(-8).toUpperCase() === order);
    if (!session) {
      return json({ error: "Nous ne trouvons pas de commande avec ce numéro et cet email. Vérifiez votre email de confirmation, ou écrivez-nous." }, 404);
    }
    const at = new Date();
    let emailed = false;
    const previous = session.metadata && session.metadata.retractation_at;
    if (!previous) {
      await stripe.checkout.sessions.update(session.id, {
        metadata: {
          ...(session.metadata || {}),
          retractation_at: at.toISOString(),
          retractation_nom: name,
          retractation_articles: items || "Toute la commande",
        },
      });
      console.log(`Rétractation reçue : WV-${order} le ${at.toISOString()}`);
      // Accusé de réception sur support durable (email), puis copie à la boutique.
      const what = items || "Toute la commande";
      const body = `<p>Bonjour ${esc(name)},</p>
<p>Nous accusons réception de votre rétractation, reçue le <strong>${esc(frenchDate(at))}</strong>.</p>
<p><strong>Commande :</strong> WV-${order}<br><strong>Articles :</strong> ${esc(what)}</p>
<p>Renvoyez les produits dans les 14 jours, complets. Répondez à cet email pour recevoir l'adresse de retour. Les frais de retour sont à votre charge, sauf produit défectueux.</p>
<p>Nous vous rembourserons, frais de livraison initiaux compris, dans les 14 jours suivant votre rétractation. Le remboursement peut attendre la réception du retour ou la preuve de son expédition.</p>
<p>Woouf Voyage</p>`;
      const text = `Rétractation reçue le ${frenchDate(at)}. Commande WV-${order}. Articles : ${what}. Renvoyez les produits dans les 14 jours ; remboursement sous 14 jours.`;
      const sent = await sendMail({ to: email, name, subject: `Accusé de réception de votre rétractation (WV-${order})`, html: layout("Rétractation bien reçue", body), text });
      await sendMail({ to: shopEmail(), subject: `Rétractation WV-${order}`, html: layout(`Rétractation WV-${order}`, `<p>Client : ${esc(email)}</p>` + body), text, replyTo: email });
      emailed = sent;
    }
    return json({
      ok: true,
      number: "WV-" + order,
      receivedAt: previous || at.toISOString(),
      items: (session.metadata && session.metadata.retractation_articles) || items || "Toute la commande",
      already: Boolean(previous),
      emailed,
    });
  } catch (err) {
    console.error("Rétractation :", err && err.message);
    return json({ error: "Votre demande n'a pas pu être enregistrée. Réessayez dans un instant ou écrivez-nous." }, 502);
  }
};
