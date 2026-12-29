import { createHmac } from "node:crypto";
import { getAdmin } from "./auth.js";
import { query } from "./db.js";

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const json = (data, status = 200, headers = {}) =>
  Response.json(data, { status, headers: { "cache-control": "no-store", ...headers } });

export const handle = (fn) => async (request) => {
  try {
    return await fn(request);
  } catch (error) {
    if (error instanceof HttpError) return json({ message: error.message }, error.status);
    console.error(error);
    return json({ message: "서버 오류가 발생했습니다." }, 500);
  }
};

export function requireAdmin(request) {
  const admin = getAdmin(request);
  if (!admin) throw new HttpError(401, "관리자 로그인이 필요합니다.");
  return admin;
}

// 다른 사이트에서 보낸 변경 요청을 막는다.
export function requireSameOrigin(request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!origin || new URL(origin).host !== host) throw new HttpError(403, "허용되지 않은 요청입니다.");
}

export async function readJson(request) {
  const text = await request.text();
  if (text.length > 200_000) throw new HttpError(413, "요청이 너무 큽니다.");
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError(400, "잘못된 요청 형식입니다.");
  }
}

// IP 원문은 저장하지 않고 해시만 남긴다.
export async function rateLimit(request, name, limit, seconds) {
  // 배포처의 프록시가 직접 채우는 헤더를 우선한다. (Vercel: x-real-ip, Render: cf-connecting-ip)
  const proxyIp = request.headers.get(process.env.VERCEL ? "x-real-ip" : "cf-connecting-ip");
  const ip = proxyIp || request.headers.get("x-forwarded-for")?.split(",")[0] || "local";
  const key = `${name}:${createHmac("sha256", process.env.SESSION_SECRET || "").update(ip).digest("hex")}`;
  const [row] = await query(
    `insert into rate_limits as r (key) values ($1)
     on conflict (key) do update set
       hits = case when r.window_start < now() - make_interval(secs => $2) then 1 else r.hits + 1 end,
       window_start = case when r.window_start < now() - make_interval(secs => $2) then now() else r.window_start end
     returning hits`,
    [key, seconds],
  );
  if (row.hits > limit) throw new HttpError(429, "요청이 너무 많습니다. 잠시 후 다시 시도해주세요.");
}
