import { sessionCookie, verifyAdmin } from "../../server/auth.js";
import { DEMO, isDemoLogin, prepareDemoData } from "../../server/demo.js";
import { handle, HttpError, json, rateLimit, readJson, requireSameOrigin } from "../../server/http.js";

export const POST = handle(async (request) => {
  requireSameOrigin(request);
  await rateLimit(request, "login", 10, 900);
  const { email, password } = (await readJson(request)) || {};
  const signIn = (role, account) => json({ email: account, role }, 200, { "set-cookie": sessionCookie(role, account) });
  const valid = typeof email === "string" && typeof password === "string" && password.length <= 200;
  if (valid && isDemoLogin(email, password)) {
    await prepareDemoData();
    return signIn("demo", DEMO.email);
  }
  if (!valid || !verifyAdmin(email, password)) throw new HttpError(401, "이메일 또는 비밀번호가 올바르지 않습니다.");
  return signIn("admin", process.env.ADMIN_EMAIL);
});
