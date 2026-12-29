import { sessionCookie, verifyAdmin } from "../../server/auth.js";
import { handle, HttpError, json, rateLimit, readJson, requireSameOrigin } from "../../server/http.js";

export const POST = handle(async (request) => {
  requireSameOrigin(request);
  await rateLimit(request, "login", 10, 900);
  const { email, password } = (await readJson(request)) || {};
  if (typeof email !== "string" || typeof password !== "string" || password.length > 200 || !verifyAdmin(email, password)) {
    throw new HttpError(401, "이메일 또는 비밀번호가 올바르지 않습니다.");
  }
  return json({ email: process.env.ADMIN_EMAIL, role: "admin" }, 200, { "set-cookie": sessionCookie() });
});
