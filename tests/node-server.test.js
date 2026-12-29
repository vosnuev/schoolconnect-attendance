import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { after, before, test } from "node:test";
import { hashPassword } from "../server/auth.js";

process.env.PGLITE_DIR = "memory://";
process.env.SESSION_SECRET = "test-secret-test-secret-test-secret";
process.env.ADMIN_EMAIL = "admin@example.com";
process.env.ADMIN_PASSWORD_HASH = hashPassword("correct horse battery");

const { server } = await import("../server/node.js");
const index = new URL("../dist/index.html", import.meta.url);
let base;

before(async () => {
  await readFile(index).catch(async () => {
    await mkdir(new URL(".", index), { recursive: true });
    await writeFile(index, "<!doctype html><title>test</title>");
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

test("Node 서버: 화면 주소는 index.html을, 없는 파일은 404를 돌려준다", async () => {
  const page = await fetch(`${base}/attendancelist`);
  assert.equal(page.status, 200);
  assert.match(page.headers.get("content-type"), /text\/html/);
  assert.equal(page.headers.get("x-frame-options"), "DENY");
  assert.equal((await fetch(`${base}/missing.js`)).status, 404);
  assert.equal((await fetch(`${base}/%2e%2e%2fpackage.json`)).headers.get("content-type").includes("json"), false);
});

test("Node 서버: API 권한과 로그인 흐름이 동일하게 동작한다", async () => {
  assert.equal((await fetch(`${base}/api/records`)).status, 401);
  assert.equal((await fetch(`${base}/api/unknown`)).status, 404);
  assert.equal((await fetch(`${base}/api/records`, { method: "PUT" })).status, 405);
  const res = await fetch(`${base}/api/auth/login`, {
    method: "POST",
    headers: { origin: base },
    body: JSON.stringify({ email: "admin@example.com", password: "correct horse battery" }),
  });
  assert.equal(res.status, 200);
  const cookie = res.headers.get("set-cookie").split(";")[0];
  assert.deepEqual(await (await fetch(`${base}/api/records`, { headers: { cookie } })).json(), []);
});
