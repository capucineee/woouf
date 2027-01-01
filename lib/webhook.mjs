// Webhook Stripe (facultatif) : envoie l'email de confirmation dès que le paiement est validé,
// même si le client ferme la page avant de revenir sur le site.
// Dans Stripe : Développeurs > Webhooks > Ajouter un endpoint
//   URL : https://<votre site>/api/stripe/webhook   Événement : checkout.session.completed
// puis copiez le secret de signature (whsec_…) dans la variable Railway STRIPE_WEBHOOK_SECRET.
import Stripe from "stripe";
import { stripeKey } from "./stripe-key.mjs";
import { sendOrderConfirmation, siteOrigin } from "./order-mail.mjs";

const reply = (status, text) => new Response(text, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });

export default async (req) => {
  if (req.method !== "POST") return reply(405, "Méthode non autorisée");
  const secret = (process.env.STRIPE_WEBHOOK_SECRET || "").trim();
  const key = stripeKey();
  if (!secret || !key) return reply(503, "Webhook non configuré");
  const stripe = new Stripe(key);
  let event;
  try {
    event = stripe.webhooks.constructEvent(await req.text(), req.headers.get("stripe-signature") || "", secret);
  } catch (err) {
    console.error("Webhook Stripe : signature invalide", err && err.message);
    return reply(400, "Signature invalide");
  }
  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    try {
      const session = await stripe.checkout.sessions.retrieve(event.data.object.id);
      const res = await sendOrderConfirmation(stripe, session, siteOrigin(req));
      if (!res.ok) console.error("Webhook : email non envoyé :", res.error);
    } catch (err) {
      console.error("Webhook Stripe :", err && err.message);
      return reply(500, "Erreur");
    }
  }
  return reply(200, "ok");
};
