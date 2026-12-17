// Renvoie le résumé d'une commande payée, pour la page de confirmation.
import Stripe from "stripe";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

export default async (req) => {
  const id = new URL(req.url).searchParams.get("id") || "";
  if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(id)) return json({ error: "Commande introuvable." }, 400);
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return json({ error: "Paiement non configuré." }, 500);

  try {
    const session = await new Stripe(key).checkout.sessions.retrieve(id);
    return json({
      number: "WV-" + session.id.slice(-8).toUpperCase(),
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

export const config = { path: "/api/session" };
