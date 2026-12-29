import { getUser } from "../server/auth.js";
import { query } from "../server/db.js";
import { handle, HttpError, json, rateLimit, readJson, requireSameOrigin, requireUser } from "../server/http.js";
import { parseRecords } from "../server/validate.js";

export const GET = handle(async (request) => {
  const user = requireUser(request);
  const date = new URL(request.url, "http://localhost").searchParams.get("date");
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new HttpError(400, "날짜를 확인해주세요.");
  const rows = await query(
    `select id, student_name, student_number, attendance_type, attendance_category, period_start, period_end,
            reason, to_char(date, 'YYYY-MM-DD') as date, submitted_by_role, parent_name, relationship,
            contact_info, created_date
       from attendance_records
      where ($1::date is null or date = $1::date) and is_demo = $2
      order by ${date ? "student_number nulls last, created_date" : "created_date desc"}`,
    [date || null, user.role === "demo"],
  );
  return json(rows);
});

// 신고는 로그인 없이 받는다. 저장된 내용이나 학생 이름은 응답에 담지 않는다.
// 체험 계정으로 신고하면 가상 기록으로 분리하고, 실제 명단과 연락처는 쓰지 않는다.
export const POST = handle(async (request) => {
  requireSameOrigin(request);
  const isDemo = getUser(request)?.role === "demo";
  const records = parseRecords(await readJson(request));
  await rateLimit(request, "submit", 60, 600);
  await query(
    `insert into attendance_records
       (student_name, student_number, attendance_type, attendance_category, period_start, period_end,
        reason, date, submitted_by_role, parent_name, relationship, contact_info, is_demo)
     select coalesce(r.student_name, s.name, r.student_number || '번'), r.student_number, r.attendance_type,
            r.attendance_category, r.period_start, r.period_end, r.reason, r.date, r.submitted_by_role,
            r.parent_name, r.relationship, case when $2::boolean then null else r.contact_info end, $2::boolean
       from jsonb_to_recordset($1::jsonb) as r(
              student_name text, student_number integer, attendance_type text, attendance_category text,
              period_start text, period_end text, reason text, date date, submitted_by_role text,
              parent_name text, relationship text, contact_info text)
       left join students s on s.number = r.student_number and not $2::boolean`,
    [JSON.stringify(records), isDemo],
  );
  return json({ created: records.length }, 201);
});
