// Petit serveur pour héberger le site sur Railway (ou tout hébergeur Node).
// Il sert les pages du site et les deux routes de paiement Stripe.
import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import checkout from "./lib/checkout.mjs";
import session from "./lib/session.mjs";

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
};
const ROUTES = { "/api/checkout": checkout, "/api/session": session };

// Seuls les pages à la racine et le dossier assets/ sont publics.
function publicPath(urlPath) {
  let p = decodeURIComponent(urlPath);
  if (p === "/") p = "/index.html";
  const rel = path.posix.normalize(p).replace(/^\/+/, "");
  if (rel.includes("..")) return null;
  const isPage = /^[a-z0-9-]+\.html$/.test(rel);
  const isAsset = rel.startsWith("assets/");
  return isPage || isAsset ? path.join(ROOT, rel) : null;
}

async function sendFile(res, file, status = 200) {
  const body = await readFile(file);
  const type = TYPES[path.extname(file).toLowerCase()] || "application/octet-stream";
  const cache = type.startsWith("text/html") ? "no-cache" : "public, max-age=300";
  res.writeHead(status, { "Content-Type": type, "Cache-Control": cache });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    const handler = ROUTES[url.pathname];
    if (handler) {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const body = chunks.length ? Buffer.concat(chunks) : undefined;
      const proto = req.headers["x-forwarded-proto"] || "http";
      const request = new Request(`${proto}://${req.headers.host}${req.url}`, {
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
    await sendFile(res, file).catch(() => sendFile(res, path.join(ROOT, "404.html"), 404));
  } catch (err) {
    console.error(err);
    if (!res.headersSent) res.writeHead(500);
    res.end();
  }
});

server.listen(PORT, () => console.log(`Wouf Voyage en ligne sur le port ${PORT}`));
