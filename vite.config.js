import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

// 로컬에서 api/ 폴더를 Vercel Functions처럼 실행한다.
function localApi() {
  return {
    name: "local-api",
    configureServer(server) {
      server.middlewares.use("/api", async (req, res) => {
        const path = new URL(req.url, "http://localhost").pathname;
        const file = /^\/records\/[^/]+$/.test(path) ? "/records/[id]" : path;
        const target = fileURLToPath(new URL(`./api${file}.js`, import.meta.url));
        const known = /^\/[a-z/[\]]+$/.test(file) && existsSync(target);
        const handler = known && (await import(pathToFileURL(target)))[req.method];
        if (!handler) {
          res.statusCode = known ? 405 : 404;
          return res.end();
        }
        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        const response = await handler(
          new Request(`http://${req.headers.host}/api${req.url}`, {
            method: req.method,
            headers: req.headers,
            body: chunks.length ? Buffer.concat(chunks) : undefined,
          }),
        );
        res.statusCode = response.status;
        response.headers.forEach((value, key) => res.setHeader(key, value));
        res.end(Buffer.from(await response.arrayBuffer()));
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  for (const key of ["DATABASE_URL", "SESSION_SECRET", "ADMIN_EMAIL", "ADMIN_PASSWORD_HASH"]) process.env[key] ??= env[key] ?? "";
  return {
    plugins: [react(), localApi()],
    resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  };
});
