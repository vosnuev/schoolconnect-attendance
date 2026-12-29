import { readFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL;
if (!url) {
  if (process.env.VERCEL_ENV === "production" || process.env.NODE_ENV === "production") throw new Error("DATABASE_URL is not set");
  console.log("DATABASE_URL이 없어 마이그레이션을 건너뜁니다.");
  process.exit(0);
}
const sql = neon(url);
const schema = await readFile(new URL("../db/schema.sql", import.meta.url), "utf8");
for (const statement of schema.split(";").map((s) => s.trim()).filter(Boolean)) await sql.query(statement);
console.log("DB 스키마 적용 완료");
