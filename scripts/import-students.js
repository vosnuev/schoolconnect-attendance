// 사용법: DATABASE_URL=... node scripts/import-students.js students.csv   (형식: 번호,이름)
import { readFile } from "node:fs/promises";
import { query } from "../server/db.js";

const rows = (await readFile(process.argv[2], "utf8"))
  .replace(/^\ufeff/, "")
  .split(/\r?\n/)
  .map((line) => line.split(",").map((cell) => cell.trim()))
  .filter(([number, name]) => /^\d+$/.test(number) && name)
  .map(([number, name]) => ({ number: Number(number), name }));
await query(
  `insert into students (number, name)
   select number, name from jsonb_to_recordset($1::jsonb) as r(number integer, name text)
   on conflict (number) do update set name = excluded.name`,
  [JSON.stringify(rows)],
);
console.log(`학생 ${rows.length}명 저장 완료`);
process.exit(0);
