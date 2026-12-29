import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const COOKIE = "sc_session";
const MAX_AGE = 60 * 60 * 12;

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("SESSION_SECRET must be at least 32 characters");
  return value;
}

const sign = (value) => createHmac("sha256", secret()).update(value).digest("base64url");

function safeEqual(a, b) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}

export function verifyAdmin(email, password) {
  const adminEmail = process.env.ADMIN_EMAIL;
  const [salt, hash] = (process.env.ADMIN_PASSWORD_HASH || "").split(":");
  if (!adminEmail || !salt || !hash) throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD_HASH must be set");
  // 이메일이 틀려도 비밀번호 계산을 항상 수행해 응답 시간으로 계정을 추측할 수 없게 한다.
  const passwordOk = safeEqual(scryptSync(password, salt, 64).toString("hex"), hash);
  const emailOk = safeEqual(email.trim().toLowerCase(), adminEmail.trim().toLowerCase());
  return passwordOk && emailOk;
}

function cookie(value, maxAge) {
  const secure = process.env.VERCEL || process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`;
}

export function sessionCookie(role, email) {
  const payload = Buffer.from(
    JSON.stringify({ role, email, exp: Math.floor(Date.now() / 1000) + MAX_AGE }),
  ).toString("base64url");
  return cookie(`${payload}.${sign(payload)}`, MAX_AGE);
}

export const clearCookie = () => cookie("", 0);

export function getUser(request) {
  const header = request.headers.get("cookie") || "";
  const token = header.split(/;\s*/).find((part) => part.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  const [payload, signature] = (token || "").split(".");
  if (!payload || !signature || !safeEqual(signature, sign(payload))) return null;
  const { role, email, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
  // 관리자 이메일이 바뀌면 이전 세션은 무효가 된다.
  if (exp < Date.now() / 1000) return null;
  if (role !== "demo" && (role !== "admin" || email !== process.env.ADMIN_EMAIL)) return null;
  return { email, role };
}
