import { readFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";

let queryPromise;

async function connect() {
  const url = process.env.DATABASE_URL;
  if (url) {
    const sql = neon(url);
    return (text, params = []) => sql.query(text, params);
  }
  if (process.env.VERCEL || process.env.NODE_ENV === "production") {
    throw new Error("DATABASE_URL is not set");
  }
  // 로컬 개발: 별도 설치 없이 PGlite로 실행한다. 배포 번들에 포함되지 않도록 이름을 변수로 둔다.
  const localDriver = "@electric-sql/pglite";
  const { PGlite } = await import(localDriver);
  const db = new PGlite(process.env.PGLITE_DIR || "./.data");
  await db.exec(await readFile(new URL("../db/schema.sql", import.meta.url), "utf8"));
  return async (text, params = []) => (await db.query(text, params)).rows;
}

export async function query(text, params) {
  queryPromise ??= connect().catch((error) => {
    queryPromise = undefined;
    throw error;
  });
  return (await queryPromise)(text, params);
}
