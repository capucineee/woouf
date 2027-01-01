// Renvoie le résumé d'une commande payée, pour la page de confirmation.
// À la première consultation d'une commande payée, envoie l'email de confirmation au client
// et une copie à la boutique (si Brevo est configuré, voir lib/mail.mjs).
import Stripe from "stripe";
import { stripeKey } from "./stripe-key.mjs";
import { sendOrderConfirmation, orderNumber, siteOrigin } from "./order-mail.mjs";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

export default async (req) => {
  const id = new URL(req.url).searchParams.get("id") || "";
  if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(id)) return json({ error: "Commande introuvable." }, 400);
  const key = stripeKey();
  if (!key) return json({ error: "Paiement non configuré." }, 500);

  try {
    const stripe = new Stripe(key);
    const session = await stripe.checkout.sessions.retrieve(id);
    const sent = await sendOrderConfirmation(stripe, session, siteOrigin(req)).catch((e) => ({ ok: false, error: e && e.message }));
    if (!sent.ok) console.error("Email de confirmation non envoyé :", sent.error);
    return json({
      number: orderNumber(session.id),
      firstName: ((session.customer_details && session.customer_details.name) || "").split(" ")[0],
      email: session.customer_details && session.customer_details.email,
      amountTotal: session.amount_total / 100,
      paid: session.payment_status === "paid",
      test: !session.livemode,
    });
  } catch (err) {
    console.error("Stripe session error:", err && err.message);
    return json({ error: "Commande introuvable." }, 404);
  }
};
