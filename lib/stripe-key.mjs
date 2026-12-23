// Lecture tolérante de la clé Stripe : retire les espaces, retours à la ligne et guillemets
// collés par erreur dans Railway, et indique de quel type de clé il s'agit (sans jamais l'afficher).
export function stripeKey() {
  return (process.env.STRIPE_SECRET_KEY || "").trim().replace(/^["'`]+|["'`]+$/g, "").trim();
}

export function keyKind(key = stripeKey()) {
  if (!key) return "absente";
  if (/^(sk|rk)_test_/.test(key)) return "test";
  if (/^(sk|rk)_live_/.test(key)) return "réelle";
  if (/^pk_/.test(key)) return "publiable";
  return "inconnue";
}

export const liveAllowed = () => String(process.env.STRIPE_ALLOW_LIVE || "").trim().toLowerCase() === "true";

// Message d'erreur clair si la clé ne peut pas être utilisée, sinon null.
export function keyProblem() {
  const kind = keyKind();
  if (kind === "absente") return "Le paiement n'est pas encore configuré (STRIPE_SECRET_KEY manquante dans Railway).";
  if (kind === "publiable") return "La clé Stripe enregistrée est la clé publiable (pk_…). Il faut la clé secrète (sk_…).";
  if (kind === "inconnue") return "La clé Stripe enregistrée n'a pas un format reconnu : elle doit commencer par sk_test_ ou sk_live_.";
  if (kind === "réelle" && !liveAllowed()) return "La clé Stripe enregistrée est une clé réelle (sk_live_). Pour l'utiliser, ajoutez STRIPE_ALLOW_LIVE = true dans Railway, ou mettez une clé de test (sk_test_).";
  return null;
}
