// Renvoie le résumé d'une commande payée, pour la page de confirmation.
// À la première consultation d'une commande payée, envoie l'email de confirmation au client
// et une copie à la boutique (si Brevo est configuré, voir lib/mail.mjs).
import Stripe from "stripe";
import { stripeKey } from "./stripe-key.mjs";
import { mailConfigured, sendMail, shopEmail, layout, esc, euros, frenchDate } from "./mail.mjs";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

const orderNumber = (id) => "WV-" + id.slice(-8).toUpperCase();

async function sendConfirmation(stripe, session, origin) {
  if (!mailConfigured() || session.payment_status !== "paid") return;
  if (session.metadata && session.metadata.confirmation_sent) return;
  const email = session.customer_details && session.customer_details.email;
  if (!email) return;
  // On marque la commande avant l'envoi pour éviter un double email si la page est rechargée.
  await stripe.checkout.sessions.update(session.id, { metadata: { ...(session.metadata || {}), confirmation_sent: new Date().toISOString() } });

  const li = await stripe.checkout.sessions.listLineItems(session.id, { limit: 50, expand: ["data.price.product"] });
  const items = li.data.map((l) => ({
    name: (l.price && l.price.product && l.price.product.name) || l.description,
    details: (l.price && l.price.product && l.price.product.description) || "",
    qty: l.quantity,
    total: l.amount_total / 100,
  }));
  const ship = (session.collected_information && session.collected_information.shipping_details) || session.shipping_details || null;
  const a = (ship && ship.address) || {};
  const address = [ship && ship.name, a.line1, a.line2, [a.postal_code, a.city].filter(Boolean).join(" "), a.country].filter(Boolean);
  const shipping = ((session.total_details && session.total_details.amount_shipping) || 0) / 100;
  const number = orderNumber(session.id);
  const firstName = ((session.customer_details && session.customer_details.name) || "").split(" ")[0];
  const rows = items.map((i) =>
    `<tr><td style="padding:8px 0;border-bottom:1px solid #EEF1EE">${i.qty} × ${esc(i.name)}${i.details ? `<br><span style="font-size:13px;color:#5B6B62">${esc(i.details)}</span>` : ""}</td><td align="right" style="padding:8px 0;border-bottom:1px solid #EEF1EE;white-space:nowrap">${euros(i.total)}</td></tr>`).join("");

  const body = `<p>Bonjour${firstName ? " " + esc(firstName) : ""},</p>
<p>Merci pour votre commande <strong>${number}</strong> du ${esc(frenchDate(session.created * 1000))}. Le paiement est bien reçu.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:15px">${rows}
<tr><td style="padding:8px 0">Livraison</td><td align="right">${shipping ? euros(shipping) : "Offerte"}</td></tr>
<tr><td style="padding:8px 0"><strong>Total payé</strong></td><td align="right"><strong>${euros(session.amount_total / 100)}</strong></td></tr></table>
<p style="font-size:13px;color:#5B6B62">TVA non applicable, art. 293 B du CGI.</p>
<p><strong>Livraison à :</strong><br>${address.map(esc).join("<br>")}</p>
<p>Vous avez 30 jours après réception pour changer d'avis. Pour vous rétracter, utilisez <a href="${origin}/retractation.html" style="color:#1F3329">Renoncer au contrat ici</a> ou répondez simplement à cet email.</p>
<p>Nos <a href="${origin}/mentions-legales.html#cgv" style="color:#1F3329">conditions générales de vente</a> s'appliquent à cette commande.</p>
<p>À bientôt,<br>Wouf Voyage</p>`;
  const text = `Merci pour votre commande ${number}. Total payé : ${euros(session.amount_total / 100)}.\n` +
    items.map((i) => `${i.qty} x ${i.name}${i.details ? " (" + i.details + ")" : ""} : ${euros(i.total)}`).join("\n") +
    `\nLivraison à : ${address.join(", ")}\nRétractation : ${origin}/retractation.html\nCGV : ${origin}/mentions-legales.html#cgv`;

  const ok = await sendMail({ to: email, name: firstName, subject: `Votre commande ${number} est confirmée`, html: layout("Commande confirmée", body), text });
  if (!ok) {
    // Échec : on retire la marque pour réessayer à la prochaine consultation.
    await stripe.checkout.sessions.update(session.id, { metadata: { confirmation_sent: "" } }).catch(() => {});
    return;
  }
  await sendMail({
    to: shopEmail(),
    subject: `Nouvelle commande ${number} (${euros(session.amount_total / 100)})`,
    html: layout(`Nouvelle commande ${number}`, `<p>Client : ${esc(email)}</p>` + body.replace(/^<p>Bonjour[^<]*<\/p>/, "")),
    text,
    replyTo: email,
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
    const origin = process.env.URL || (process.env.RAILWAY_PUBLIC_DOMAIN && `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`) || new URL(req.url).origin;
    await sendConfirmation(stripe, session, origin.replace(/\/$/, "")).catch((e) => console.error("Email de confirmation :", e && e.message));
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
