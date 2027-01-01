// Email de confirmation de commande (client + copie boutique), partagé par la page de confirmation,
// le webhook Stripe et le bouton « Renvoyer l'email » de l'admin.
import { mailConfigured, sendMail, sendMailResult, shopEmail, layout, esc, euros, frenchDate } from "./mail.mjs";

export function siteOrigin(req) {
  // L'adresse par laquelle le visiteur est arrivé (domaine personnalisé ou railway.app), sauf si SITE_URL ou URL la fixe.
  return (process.env.SITE_URL || process.env.URL || new URL(req.url).origin).replace(/\/$/, "");
}

export const orderNumber = (id) => "WV-" + id.slice(-8).toUpperCase();

// Envoie l'email de confirmation d'une commande payée (une seule fois, sauf force = true).
// Renvoie { ok, skipped?, error? }.
export async function sendOrderConfirmation(stripe, session, origin, { force = false } = {}) {
  if (!mailConfigured()) return { ok: false, error: "BREVO_API_KEY absente dans Railway : aucun email n'est envoyé." };
  if (session.payment_status !== "paid") return { ok: false, error: "Commande non payée." };
  if (!force && session.metadata && session.metadata.confirmation_sent) return { ok: true, skipped: true };
  const email = session.customer_details && session.customer_details.email;
  if (!email) return { ok: false, error: "Pas d'email client sur cette commande." };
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
<p>À bientôt,<br>Woouf Voyage</p>`;
  const text = `Merci pour votre commande ${number}. Total payé : ${euros(session.amount_total / 100)}.\n` +
    items.map((i) => `${i.qty} x ${i.name}${i.details ? " (" + i.details + ")" : ""} : ${euros(i.total)}`).join("\n") +
    `\nLivraison à : ${address.join(", ")}\nRétractation : ${origin}/retractation.html\nCGV : ${origin}/mentions-legales.html#cgv`;

  const res = await sendMailResult({ to: email, name: firstName, subject: `Votre commande ${number} est confirmée`, html: layout("Commande confirmée", body), text });
  if (!res.ok) {
    // Échec : on retire la marque pour réessayer plus tard.
    await stripe.checkout.sessions.update(session.id, { metadata: { confirmation_sent: "" } }).catch(() => {});
    return res;
  }
  await sendMail({
    to: shopEmail(),
    subject: `Nouvelle commande ${number} (${euros(session.amount_total / 100)})`,
    html: layout(`Nouvelle commande ${number}`, `<p>Client : ${esc(email)}</p>` + body.replace(/^<p>Bonjour[^<]*<\/p>/, "")),
    text,
    replyTo: email,
  });
  return { ok: true };
}

