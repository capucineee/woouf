// Crée une session de paiement Stripe Checkout à partir du panier.
// Les prix viennent du catalogue côté serveur : le visiteur ne peut pas les modifier.
import Stripe from "stripe";
import catalog from "../assets/js/products.js";
import { stripeKey, keyProblem } from "./stripe-key.mjs";

const MAX_QTY = 20;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Méthode non autorisée." }, 405);

  // Sécurité : tant que STRIPE_ALLOW_LIVE n'est pas à "true", seules les clés de test sont acceptées.
  const problem = keyProblem();
  if (problem) return json({ error: problem }, 500);
  const key = stripeKey();

  let body;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Panier illisible." }, 400);
  }
  const items = Array.isArray(body && body.items) ? body.items.slice(0, 50) : [];
  if (!items.length) return json({ error: "Votre panier est vide." }, 400);

  const lineItems = [];
  let subtotalCents = 0;
  for (const item of items) {
    const product = catalog.products.find((p) => p.id === item.id);
    const qty = Number.parseInt(item.qty, 10);
    const size = typeof item.size === "string" ? item.size : "";
    const color = typeof item.color === "string" ? item.color : "";
    if (!product) return json({ error: "Un produit du panier n'existe plus." }, 400);
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) return json({ error: "Quantité invalide." }, 400);
    if (product.sizes.length ? !product.sizes.includes(size) : size) {
      return json({ error: `Option invalide pour ${product.name}.` }, 400);
    }
    const colors = (product.colors || []).map((c) => c.name);
    if (colors.length ? !colors.includes(color) : color) {
      return json({ error: `Couleur invalide pour ${product.name}.` }, 400);
    }
    const choices = product.choices || [];
    const options = item.options && typeof item.options === "object" && !Array.isArray(item.options) ? item.options : {};
    const known = new Set(choices.map((c) => c.key));
    if (Object.keys(options).some((k) => !known.has(k))) {
      return json({ error: `Option invalide pour ${product.name}.` }, 400);
    }
    const picked = [];
    for (const c of choices) {
      const v = options[c.key];
      const allowed = c.colors ? c.colors.map((x) => x.name) : c.values;
      if (typeof v !== "string" || !allowed.includes(v)) {
        return json({ error: `Choix manquant pour ${product.name} : ${c.group}.` }, 400);
      }
      picked.push(`${c.group} ${v}`);
    }
    const variant = [size, color].filter(Boolean).join(", ");
    const unitAmount = Math.round(product.price * 100);
    subtotalCents += unitAmount * qty;
    lineItems.push({
      quantity: qty,
      price_data: {
        currency: "eur",
        unit_amount: unitAmount,
        product_data: {
          name: variant ? `${product.name} (${variant})` : product.name,
          ...(picked.length ? { description: picked.join(" · ") } : {}),
          metadata: { wv_id: product.id },
        },
      },
    });
  }

  const freeShipping = subtotalCents >= Math.round(catalog.shipping.freeFrom * 100);
  const origin =
    process.env.SITE_URL ||
    process.env.URL ||
    (process.env.RAILWAY_PUBLIC_DOMAIN && `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`) ||
    new URL(req.url).origin;
  const stripe = new Stripe(key);

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      locale: "fr",
      line_items: lineItems,
      shipping_address_collection: { allowed_countries: ["FR", "BE", "LU", "MC"] },
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            display_name: freeShipping ? "Livraison offerte" : "Livraison standard",
            fixed_amount: { amount: freeShipping ? 0 : Math.round(catalog.shipping.price * 100), currency: "eur" },
          },
        },
      ],
      success_url: `${origin}/confirmation.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/panier.html`,
    });
    return json({ url: session.url });
  } catch (err) {
    console.error("Stripe checkout error:", err && err.type, err && err.code, err && err.message);
    if (err && err.type === "StripeAuthenticationError") {
      return json({ error: "Stripe refuse la clé enregistrée (clé incomplète, révoquée ou mal copiée). Recopiez la clé secrète dans Railway." }, 502);
    }
    if (err && err.type === "StripePermissionError") {
      return json({ error: "La clé Stripe n'a pas le droit de créer des paiements (clé restreinte). Utilisez la clé secrète standard." }, 502);
    }
    return json({ error: "Le paiement n'a pas pu démarrer. Réessayez dans un instant." }, 502);
  }
};

