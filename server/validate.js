import { HttpError } from "./http.js";

const PERIODS = ["조회", "1교시", "2교시", "3교시", "4교시", "5교시", "6교시", "7교시", "종례"];
const TYPES = ["인정", "질병", "미인정"];
const CATEGORIES = ["결석", "지각", "조퇴", "결과"];
const MAX_RECORDS = 250; // 본인 + 43명 × 최대 5일

const fail = (message) => {
  throw new HttpError(400, message);
};

function text(value, label, max, required = true) {
  if (value == null || value === "") return required ? fail(`${label}을(를) 입력해주세요.`) : null;
  if (typeof value !== "string") fail(`${label} 형식이 잘못되었습니다.`);
  const trimmed = value.trim();
  if (!trimmed && required) fail(`${label}을(를) 입력해주세요.`);
  if (trimmed.length > max) fail(`${label}은(는) ${max}자 이하로 입력해주세요.`);
  return trimmed || null;
}

function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function parseRecords(body) {
  const items = Array.isArray(body) ? body : [body];
  if (items.length === 0 || items.length > MAX_RECORDS) fail("한 번에 신고할 수 있는 건수를 벗어났습니다.");

  return items.map((item) => {
    if (!item || typeof item !== "object") fail("잘못된 요청 형식입니다.");
    if (!TYPES.includes(item.attendance_type)) fail("출결 유형을 선택해주세요.");
    if (!CATEGORIES.includes(item.attendance_category)) fail("출결 분류를 선택해주세요.");
    const start = PERIODS.indexOf(item.period_start);
    const end = PERIODS.indexOf(item.period_end);
    if (start < 0 || end < 0 || start > end) fail("교시 범위를 확인해주세요.");
    if (!validDate(item.date)) fail("날짜를 확인해주세요.");
    if (!["학생", "학부모"].includes(item.submitted_by_role)) fail("제출자 구분을 확인해주세요.");
    const number = item.student_number ?? null;
    if (number !== null && (!Number.isInteger(number) || number < 1 || number > 99)) fail("학생 번호를 확인해주세요.");
    const isParent = item.submitted_by_role === "학부모";

    return {
      // 번호만 온 경우 이름은 서버가 학생 명단에서 찾는다.
      student_name: text(item.student_name, "학생 이름", 50, number === null),
      student_number: number,
      attendance_type: item.attendance_type,
      attendance_category: item.attendance_category,
      period_start: item.period_start,
      period_end: item.period_end,
      reason: text(item.reason, "사유", 1000),
      date: item.date,
      submitted_by_role: item.submitted_by_role,
      parent_name: isParent ? text(item.parent_name, "학부모 성함", 50) : null,
      relationship: isParent ? text(item.relationship, "자녀와의 관계", 30) : null,
      contact_info: isParent ? text(item.contact_info, "연락처", 30, false) : null,
    };
  });
}
