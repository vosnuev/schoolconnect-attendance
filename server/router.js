import * as login from "../api/auth/login.js";
import * as logout from "../api/auth/logout.js";
import * as me from "../api/auth/me.js";
import * as records from "../api/records.js";
import * as record from "../api/records/[id].js";

const routes = {
  "/api/auth/login": login,
  "/api/auth/logout": logout,
  "/api/auth/me": me,
  "/api/records": records,
};
const MAX_BODY = 1_000_000;

// Vercel 밖에서 api/ 폴더의 함수를 Node 서버 요청에 연결한다.
export async function handleApi(req, res) {
  const { pathname } = new URL(req.url, "http://localhost");
  const route = routes[pathname] || (/^\/api\/records\/[^/]+$/.test(pathname) ? record : null);
  const handler = route?.[req.method];
  if (!handler) {
    res.statusCode = route ? 405 : 404;
    return res.end();
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) {
      res.writeHead(413, { connection: "close" });
      return res.end();
    }
    chunks.push(chunk);
  }
  const response = await handler(
    new Request(`http://localhost${req.url}`, {
      method: req.method,
      headers: Object.entries(req.headers).map(([key, value]) => [key, String(value)]),
      body: chunks.length ? Buffer.concat(chunks) : undefined,
    }),
  );
  res.statusCode = response.status;
  response.headers.forEach((value, key) => res.setHeader(key, value));
  res.end(Buffer.from(await response.arrayBuffer()));
}
