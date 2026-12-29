// 컨테이너나 일반 서버에서 화면과 API를 함께 제공한다. (Vercel에서는 쓰지 않는다)
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { handleApi } from "./router.js";

const DIST = fileURLToPath(new URL("../dist", import.meta.url));
const TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
};

async function serveStatic(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.statusCode = 405;
    return res.end();
  }
  const path = join(DIST, decodeURIComponent(new URL(req.url, "http://localhost").pathname));
  const file = path.startsWith(DIST + sep) && extname(path) ? path : join(DIST, "index.html");
  const body = await readFile(file).catch(() => null);
  if (!body) {
    res.statusCode = 404;
    return res.end();
  }
  res.setHeader("content-type", TYPES[extname(file)] || "application/octet-stream");
  res.setHeader("cache-control", file.includes(`${sep}assets${sep}`) ? "public, max-age=31536000, immutable" : "no-cache");
  res.end(req.method === "HEAD" ? undefined : body);
}

export const server = createServer(async (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  try {
    if (req.url === "/healthz") return res.end("ok");
    await (req.url.startsWith("/api/") ? handleApi : serveStatic)(req, res);
  } catch (error) {
    if (!(error instanceof URIError)) console.error(error);
    if (!res.headersSent) res.statusCode = error instanceof URIError ? 400 : 500;
    res.end();
  }
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 3000;
  server.listen(port, "0.0.0.0", () => console.log(`listening on ${port}`));
  process.on("SIGTERM", () => server.close(() => process.exit(0)));
}
