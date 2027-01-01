// Mesure d'audience maison, sans cookie et sans donnée personnelle conservée.
// - Une « visite » = une page HTML vue par un navigateur (robots exclus, vos visites en admin exclues).
// - Un « visiteur » est compté une fois par jour grâce à une empreinte (IP + navigateur + sel du jour)
//   hachée : le sel change chaque jour et n'est jamais enregistré, l'IP n'est jamais stockée.
// - La provenance vient de ?utm_source=… ou du site d'où arrive le visiteur (Instagram, Google…).
// Les chiffres sont enregistrés dans un fichier JSON : sur Railway, ajoutez un volume (voir README)
// pour qu'ils survivent aux redéploiements.
import crypto from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync, renameSync } from "node:fs";
import path from "node:path";

const DIR = process.env.STATS_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH || path.join(process.cwd(), "data");
const FILE = path.join(DIR, "visites.json");
export const persistent = Boolean(process.env.STATS_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH);
const KEEP_DAYS = 400;
const BOTS = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|discord|curl|wget|python|node-fetch|axios|headless|lighthouse|pingdom|uptime|monitor/i;

const SOURCES = [
  [/instagram\.|l\.instagram/, "Instagram"], [/tiktok\./, "TikTok"], [/youtube\.|youtu\.be/, "YouTube"],
  [/facebook\.|fb\.|messenger\./, "Facebook"], [/pinterest\./, "Pinterest"], [/google\./, "Google"],
  [/bing\./, "Bing"], [/duckduckgo\./, "DuckDuckGo"], [/qwant\./, "Qwant"], [/ecosia\./, "Ecosia"],
  [/linkedin\.|lnkd\.in/, "LinkedIn"], [/t\.co$|twitter\.|x\.com/, "X (Twitter)"], [/snapchat\./, "Snapchat"],
  [/mail\.|outlook\.|gmail/, "Email"],
];

let data = { days: {} };
let today = { key: "", salt: "", seen: new Set() };
let dirty = false;

try {
  data = JSON.parse(readFileSync(FILE, "utf8"));
  if (!data || typeof data.days !== "object") data = { days: {} };
} catch { /* pas encore de fichier */ }

export function dayKey(d = new Date()) {
  return new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

function bucket(key) {
  if (!data.days[key]) data.days[key] = { views: 0, visitors: 0, pages: {}, sources: {} };
  return data.days[key];
}

function sourceOf(url, referer, host) {
  const utm = url.searchParams.get("utm_source");
  if (utm) {
    const u = utm.toLowerCase();
    const hit = SOURCES.find(([re]) => re.test(u + "."));
    return hit ? hit[1] : utm.slice(0, 40);
  }
  if (!referer) return "Direct";
  let h;
  try { h = new URL(referer).hostname.replace(/^www\./, ""); } catch { return "Direct"; }
  if (!h || h === host.replace(/:\d+$/, "").replace(/^www\./, "")) return null; // navigation interne : pas une nouvelle arrivée
  const hit = SOURCES.find(([re]) => re.test(h));
  return hit ? hit[1] : h;
}

// À appeler pour chaque page HTML servie avec succès.
export function recordVisit({ url, headers, ip }) {
  const ua = String(headers["user-agent"] || "");
  if (!ua || BOTS.test(ua)) return;
  if (headers["purpose"] === "prefetch" || headers["sec-purpose"]) return;
  const key = dayKey();
  if (today.key !== key) today = { key, salt: crypto.randomBytes(16).toString("hex"), seen: new Set() };
  const b = bucket(key);
  b.views += 1;
  let page = url.pathname === "/" ? "/index.html" : url.pathname;
  if (page === "/produit.html" && url.searchParams.get("id")) page += "?id=" + url.searchParams.get("id").slice(0, 60);
  b.pages[page] = (b.pages[page] || 0) + 1;
  const id = crypto.createHash("sha256").update(today.salt + "|" + ip + "|" + ua).digest("base64url").slice(0, 16);
  if (!today.seen.has(id)) {
    today.seen.add(id);
    b.visitors += 1;
  }
  const src = sourceOf(url, headers["referer"], String(headers["x-forwarded-host"] || headers.host || ""));
  if (src) b.sources[src] = (b.sources[src] || 0) + 1;
  dirty = true;
}

function save() {
  if (!dirty) return;
  dirty = false;
  const keys = Object.keys(data.days).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - KEEP_DAYS))) delete data.days[k];
  try {
    mkdirSync(DIR, { recursive: true });
    writeFileSync(FILE + ".tmp", JSON.stringify(data));
    renameSync(FILE + ".tmp", FILE);
  } catch (err) {
    console.error("Statistiques : enregistrement impossible", err && err.message);
  }
}
setInterval(save, 30 * 1000).unref();
for (const sig of ["SIGTERM", "SIGINT"]) process.once(sig, () => { save(); process.exit(0); });

// Résumé pour l'admin : les N derniers jours.
export function summary(days = 30) {
  const out = [];
  const pages = {}, sources = {};
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const k = dayKey(d);
    const b = data.days[k] || { views: 0, visitors: 0, pages: {}, sources: {} };
    out.push({ day: k, views: b.views, visitors: b.visitors });
    for (const [p, n] of Object.entries(b.pages)) pages[p] = (pages[p] || 0) + n;
    for (const [s, n] of Object.entries(b.sources)) sources[s] = (sources[s] || 0) + n;
  }
  const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([name, count]) => ({ name, count }));
  const sum = (arr, f) => arr.reduce((s, x) => s + x[f], 0);
  const since = Object.keys(data.days).sort()[0] || dayKey();
  const all = Object.values(data.days);
  return {
    persistent,
    since,
    days: out,
    today: out[out.length - 1],
    last7: { views: sum(out.slice(-7), "views"), visitors: sum(out.slice(-7), "visitors") },
    last30: { views: sum(out, "views"), visitors: sum(out, "visitors") },
    total: { views: all.reduce((s, b) => s + b.views, 0), visitors: all.reduce((s, b) => s + b.visitors, 0) },
    pages: top(pages, 10),
    sources: top(sources, 10),
  };
}
