// Petit serveur pour héberger le site sur Railway (ou tout hébergeur Node).
// Il sert les pages du site et les deux routes de paiement Stripe.
import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import checkout from "./lib/checkout.mjs";
import session from "./lib/session.mjs";
import admin, { isAdmin } from "./lib/admin.mjs";
import { recordVisit } from "./lib/stats.mjs";
import retractation from "./lib/retractation.mjs";
import webhook from "./lib/webhook.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
};
const ROUTES = { "/api/checkout": checkout, "/api/session": session, "/api/retractation": retractation, "/api/stripe/webhook": webhook };

// Seuls les pages à la racine et le dossier assets/ sont publics.
function publicPath(urlPath) {
  let p = decodeURIComponent(urlPath);
  if (p === "/") p = "/index.html";
  const rel = path.posix.normalize(p).replace(/^\/+/, "");
  if (rel.includes("..")) return null;
  const isPage = /^[a-z0-9-]+\.html$/.test(rel) || rel === "robots.txt" || rel === "sitemap.xml";
  const isAsset = rel.startsWith("assets/");
  return isPage || isAsset ? path.join(ROOT, rel) : null;
}

async function sendFile(res, file, status = 200) {
  const body = await readFile(file);
  const type = TYPES[path.extname(file).toLowerCase()] || "application/octet-stream";
  const cache = "no-cache";
  res.writeHead(status, { "Content-Type": type, "Cache-Control": cache });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    if (url.pathname === "/admin" || url.pathname === "/admin/") {
      const body = await readFile(path.join(ROOT, "admin", "index.html"));
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" });
      res.end(body);
      return;
    }
    const handler = ROUTES[url.pathname] || (url.pathname.startsWith("/api/admin/") ? admin : null);
    if (handler) {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const body = chunks.length ? Buffer.concat(chunks) : undefined;
      const proto = String(req.headers["x-forwarded-proto"] || "http").split(",")[0].trim();
      const host = String(req.headers["x-forwarded-host"] || req.headers.host || "").split(",")[0].trim();
      const request = new Request(`${proto}://${host}${req.url}`, {
        method: req.method,
        headers: req.headers,
        body: req.method === "GET" || req.method === "HEAD" ? undefined : body,
      });
      const response = await handler(request);
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
      return;
    }
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405).end();
      return;
    }
    const file = publicPath(url.pathname);
    if (!file) return sendFile(res, path.join(ROOT, "404.html"), 404);
    const ok = await sendFile(res, file).then(() => true, () => sendFile(res, path.join(ROOT, "404.html"), 404).then(() => false));
    // Mesure d'audience sans cookie : pages HTML uniquement, hors robots et hors visites de l'admin connectée.
    if (ok && req.method === "GET" && file.endsWith(".html") && !file.endsWith("404.html")) {
      const asRequest = { headers: { get: (n) => req.headers[n.toLowerCase()] || null } };
      if (!isAdmin(asRequest)) {
        recordVisit({ url, headers: req.headers, ip: String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "") });
      }
    }
  } catch (err) {
    console.error(err);
    if (!res.headersSent) res.writeHead(500);
    res.end();
  }
});

server.listen(PORT, () => console.log(`Woouf Voyage en ligne sur le port ${PORT}`));
