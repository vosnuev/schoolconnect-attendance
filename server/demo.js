import { query } from "./db.js";

// 누구나 써볼 수 있도록 공개하는 계정. 가상 데이터(is_demo)만 보고 지울 수 있다.
export const DEMO = { email: "demo@example.com", password: "demo1234" };

const SEEDS = [
  [1, "김예시", "질병", "지각", "1교시", "2교시", "병원 진료 후 등교", 0],
  [3, "박가상", "질병", "결석", "조회", "종례", "감기 몸살", 0],
  [6, "강예제", "인정", "결과", "3교시", "3교시", "보건실 이용", 0],
  [2, "이샘플", "인정", "조퇴", "5교시", "종례", "체험학습 이동", 0],
  [4, "최모의", "미인정", "지각", "조회", "1교시", "늦잠", -1],
  [7, "조연습", "인정", "결과", "2교시", "4교시", "진학 상담", -1],
  [5, "정견본", "인정", "결석", "조회", "종례", "현장체험학습", -2],
  [8, "임가명", "질병", "조퇴", "6교시", "종례", "두통", -3],
  [1, "김예시", "인정", "결석", "조회", "종례", "가족 행사", 1],
];

export const isDemoLogin = (email, password) => email.trim().toLowerCase() === DEMO.email && password === DEMO.password;

// 체험 로그인 때마다 하루 지난 기록을 지우고, 기록이 부족하면 오늘 날짜 기준의 예시를 채운다.
export async function prepareDemoData() {
  await query("delete from attendance_records where is_demo and created_date < now() - interval '1 day'");
  await query(
    `insert into attendance_records
       (student_number, student_name, attendance_type, attendance_category, period_start, period_end, reason, date, submitted_by_role, is_demo)
     select n, name, type, category, p_start, p_end, reason, (now() at time zone 'Asia/Seoul')::date + day_offset, '학생', true
       from jsonb_to_recordset($1::jsonb) as r(
              n integer, name text, type text, category text, p_start text, p_end text, reason text, day_offset integer)
      where (select count(*) from attendance_records where is_demo) < 5`,
    [JSON.stringify(SEEDS.map(([n, name, type, category, p_start, p_end, reason, day_offset]) =>
      ({ n, name, type, category, p_start, p_end, reason, day_offset })))],
  );
}
