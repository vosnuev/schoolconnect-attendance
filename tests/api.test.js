import assert from "node:assert/strict";
import { test } from "node:test";
import { hashPassword } from "../server/auth.js";

process.env.PGLITE_DIR = "memory://";
process.env.SESSION_SECRET = "test-secret-test-secret-test-secret";
process.env.ADMIN_EMAIL = "admin@example.com";
process.env.ADMIN_PASSWORD_HASH = hashPassword("correct horse battery");

const records = await import("../api/records.js");
const record = await import("../api/records/[id].js");
const login = await import("../api/auth/login.js");
const logout = await import("../api/auth/logout.js");
const me = await import("../api/auth/me.js");
const { query } = await import("../server/db.js");

const call = (handler, method, path, { body, cookie, origin = "http://app.test", ip = "1.1.1.1" } = {}) =>
  handler(
    new Request(`http://app.test${path}`, {
      method,
      headers: { host: "app.test", "cf-connecting-ip": ip, ...(origin && { origin }), ...(cookie && { cookie }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
  );
const student = {
  student_name: "홍길동", student_number: null, attendance_type: "질병", attendance_category: "조퇴",
  period_start: "3교시", period_end: "종례", reason: "병원 진료", date: "2026-12-29", submitted_by_role: "학생",
};
const signIn = async () => {
  const res = await call(login.POST, "POST", "/api/auth/login", { body: { email: "Admin@example.com", password: "correct horse battery" } });
  assert.equal(res.status, 200);
  return res.headers.get("set-cookie");
};

test("로그인 없이 신고할 수 있고 응답에 기록이 담기지 않는다", async () => {
  const res = await call(records.POST, "POST", "/api/records", { body: student });
  assert.equal(res.status, 201);
  assert.deepEqual(await res.json(), { created: 1 });
});

test("로그인 없이 조회·삭제할 수 없다", async () => {
  assert.equal((await call(records.GET, "GET", "/api/records")).status, 401);
  const [{ id }] = await query("select id from attendance_records limit 1");
  assert.equal((await call(record.DELETE, "DELETE", `/api/records/${id}`)).status, 401);
  assert.equal((await query("select id from attendance_records where id = $1", [id])).length, 1);
});

test("위조하거나 변조한 세션은 거부한다", async () => {
  const payload = Buffer.from(JSON.stringify({ email: "admin@example.com", exp: 9999999999 })).toString("base64url");
  for (const cookie of [`sc_session=${payload}.fake`, "sc_session=abc", "sc_session="]) {
    assert.equal((await call(records.GET, "GET", "/api/records", { cookie })).status, 401);
  }
});

test("번호로 신고하면 서버가 명단에서 이름을 찾고, 없으면 'N번'으로 저장한다", async () => {
  await query("insert into students values (7, '김예시')");
  const body = [7, 12].map((n) => ({ ...student, student_name: null, student_number: n, date: "2026-12-30" }));
  assert.equal((await call(records.POST, "POST", "/api/records", { body })).status, 201);
  const res = await call(records.GET, "GET", "/api/records?date=2026-12-30", { cookie: (await signIn()).split(";")[0] });
  assert.deepEqual((await res.json()).map((r) => [r.student_number, r.student_name, r.date]), [[7, "김예시", "2026-12-30"], [12, "12번", "2026-12-30"]]);
});

test("학부모 확인서가 학생 신고와 같은 구조로 저장된다", async () => {
  const body = { ...student, submitted_by_role: "학부모", parent_name: "홍부모", relationship: "부", contact_info: "" };
  assert.equal((await call(records.POST, "POST", "/api/records", { body })).status, 201);
  assert.equal((await call(records.POST, "POST", "/api/records", { body: { ...body, parent_name: "" } })).status, 400);
});

test("잘못된 입력은 저장하지 않는다", async () => {
  const count = async () => (await query("select count(*)::int as n from attendance_records"))[0].n;
  const before = await count();
  const bad = [
    { attendance_type: "기타" }, { period_start: "종례", period_end: "조회" }, { date: "2026-02-30" }, { reason: "  " },
    { student_name: "가".repeat(51) }, { student_number: 1.5 }, { submitted_by_role: "관리자" },
  ].map((change) => ({ ...student, ...change }));
  for (const body of [...bad, [], null, [student, bad[0]], Array(251).fill(student)]) {
    assert.equal((await call(records.POST, "POST", "/api/records", { body, ip: "2.2.2.2" })).status, 400);
  }
  assert.equal(await count(), before);
});

test("다른 사이트에서 보낸 요청은 거부한다", async () => {
  for (const origin of ["https://evil.test", null]) {
    assert.equal((await call(records.POST, "POST", "/api/records", { body: student, origin })).status, 403);
  }
});

test("관리자는 기록을 삭제할 수 있고 로그아웃하면 쿠키가 지워진다", async () => {
  const setCookie = await signIn();
  assert.match(setCookie, /HttpOnly; SameSite=Strict/);
  const cookie = setCookie.split(";")[0];
  assert.equal((await (await call(me.GET, "GET", "/api/auth/me", { cookie })).json()).user.role, "admin");
  const [{ id }] = await query("select id from attendance_records limit 1");
  assert.equal((await call(record.DELETE, "DELETE", `/api/records/${id}`, { cookie })).status, 200);
  assert.equal((await call(record.DELETE, "DELETE", `/api/records/${id}`, { cookie })).status, 404);
  assert.match((await call(logout.POST, "POST", "/api/auth/logout")).headers.get("set-cookie"), /Max-Age=0/);
});

test("체험 계정은 가상 기록만 보고 지울 수 있다", async () => {
  const demoCookie = async () => {
    const res = await call(login.POST, "POST", "/api/auth/login", { body: { email: "demo@example.com", password: "demo1234" }, ip: "3.3.3.3" });
    assert.equal(res.status, 200);
    return res.headers.get("set-cookie").split(";")[0];
  };
  const list = async (cookie) => (await call(records.GET, "GET", "/api/records", { cookie })).json();
  const admin = (await signIn()).split(";")[0];
  const before = await list(admin);
  const demo = await demoCookie();
  assert.equal((await (await call(me.GET, "GET", "/api/auth/me", { cookie: demo })).json()).user.role, "demo");
  assert.equal((await list(demo)).length, 9);

  // 실제 명단의 이름과 연락처가 체험 기록에 섞이지 않는다.
  const parent = { ...student, student_name: null, student_number: 7, submitted_by_role: "학부모", parent_name: "홍부모", relationship: "부", contact_info: "연락처" };
  assert.equal((await call(records.POST, "POST", "/api/records", { body: parent, cookie: demo })).status, 201);
  const mine = (await list(demo)).find((r) => r.parent_name === "홍부모");
  assert.deepEqual([mine.student_name, mine.contact_info], ["7번", null]);

  assert.deepEqual(await list(admin), before);
  assert.equal((await call(record.DELETE, "DELETE", `/api/records/${before[0].id}`, { cookie: demo })).status, 404);
  assert.equal((await call(record.DELETE, "DELETE", `/api/records/${mine.id}`, { cookie: demo })).status, 200);
  await demoCookie();
  assert.equal((await list(demo)).length, 9);

  await query("update attendance_records set created_date = now() - interval '2 days' where is_demo");
  await demoCookie();
  assert.equal((await list(demo)).length, 9);
});

test("로그인 시도와 신고 횟수를 제한한다", async () => {
  const attempt = () => call(login.POST, "POST", "/api/auth/login", { body: { email: "admin@example.com", password: "wrong" }, ip: "9.9.9.9" });
  for (let i = 0; i < 10; i++) assert.equal((await attempt()).status, 401);
  assert.equal((await attempt()).status, 429);
  let last;
  for (let i = 0; i < 61; i++) last = await call(records.POST, "POST", "/api/records", { body: student, ip: "8.8.8.8" });
  assert.equal(last.status, 429);
});
