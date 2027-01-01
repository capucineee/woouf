// Envoi des emails transactionnels via Brevo (https://www.brevo.com), service français.
// Variables d'environnement :
//   BREVO_API_KEY  clé API Brevo (obligatoire pour envoyer ; sans elle, rien n'est envoyé)
//   MAIL_FROM      adresse d'expédition, validée dans Brevo (défaut : contact@veyliria.com)
//   SHOP_EMAIL     adresse qui reçoit une copie des commandes et des rétractations (ORDER_EMAIL accepté aussi ; défaut : MAIL_FROM)
const API = "https://api.brevo.com/v3/smtp/email";

export const mailConfigured = () => Boolean((process.env.BREVO_API_KEY || "").trim());
const from = () => (process.env.MAIL_FROM || "contact@veyliria.com").trim();
export const shopEmail = () => (process.env.SHOP_EMAIL || process.env.ORDER_EMAIL || from()).trim();

export const esc = (t) =>
  String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export const euros = (n) => Number(n || 0).toFixed(2).replace(".", ",") + " €";

export function frenchDate(d) {
  return new Date(d).toLocaleString("fr-FR", { timeZone: "Europe/Paris", day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

// Mise en page commune, sobre, lisible dans tous les logiciels de messagerie.
export function layout(title, bodyHtml) {
  return `<!doctype html><html lang="fr"><body style="margin:0;background:#F4F1EA;font-family:Arial,Helvetica,sans-serif;color:#1F3329">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border:1px solid #DCE3DE">
<tr><td style="background:#1F3329;color:#F4F1EA;padding:20px 28px;font-size:20px;letter-spacing:2px">WOOUF <span style="font-size:11px;color:#C8A97E">VOYAGE</span></td></tr>
<tr><td style="padding:28px;font-size:15px;line-height:1.6">
<h1 style="font-size:22px;margin:0 0 16px;font-weight:normal">${esc(title)}</h1>
${bodyHtml}
</td></tr>
<tr><td style="padding:16px 28px;border-top:1px solid #DCE3DE;font-size:12px;color:#5B6B62">Woouf Voyage · Veyliria (EI) · 173 rue de Courcelles, 75017 Paris · <a href="mailto:${esc(from())}" style="color:#1F3329">${esc(from())}</a></td></tr>
</table></td></tr></table></body></html>`;
}

// Envoie un email et renvoie { ok, error }. Ne lève jamais d'erreur.
export async function sendMailResult({ to, name, subject, html, text, replyTo }) {
  const key = (process.env.BREVO_API_KEY || "").trim().replace(/^["'`]+|["'`]+$/g, "");
  if (!key) return { ok: false, error: "BREVO_API_KEY absente dans Railway : aucun email n'est envoyé." };
  if (!to) return { ok: false, error: "Destinataire manquant." };
  try {
    const res = await fetch(API, {
      method: "POST",
      headers: { "api-key": key, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        sender: { name: "Woouf Voyage", email: from() },
        to: [{ email: to, ...(name ? { name } : {}) }],
        replyTo: { email: replyTo || from() },
        subject,
        htmlContent: html,
        textContent: text,
      }),
    });
    if (res.ok) return { ok: true };
    const detail = (await res.text()).slice(0, 300);
    console.error("Brevo :", res.status, detail);
    let msg = detail;
    try { msg = JSON.parse(detail).message || detail; } catch { /* texte brut */ }
    return { ok: false, error: `Brevo a refusé l'envoi (${res.status}) : ${msg}` };
  } catch (err) {
    console.error("Brevo :", err && err.message);
    return { ok: false, error: "Brevo injoignable : " + (err && err.message) };
  }
}

// Variante simple : true si Brevo a accepté l'envoi.
export async function sendMail(opts) {
  return (await sendMailResult(opts)).ok;
}

export const mailFrom = from;
