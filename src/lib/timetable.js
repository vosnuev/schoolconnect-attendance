import { parseISO } from "date-fns";

export const PERIODS = ["조회", "1교시", "2교시", "3교시", "4교시", "5교시", "6교시", "7교시", "종례"];

export const SUBJECTS = ["국어", "수학", "영어", "과학", "사회"];

// 예시 시간표: 요일(0=일요일) → 교시 → 과목
const TIMETABLE = {
    1: { "3교시": "영어" },
};

const DAY_LABELS = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];

export function getTimetableSubject(dateString, period) {
    if (!dateString || !period) return "";
    const day = parseISO(dateString).getDay();
    return TIMETABLE[day]?.[period] || "";
}

export function getTimetableSummary() {
    return Object.entries(TIMETABLE).flatMap(([day, slots]) =>
        Object.entries(slots).map(([period, subject]) => `${DAY_LABELS[day]} ${period} · ${subject}`)
    );
}

export function getPeriodDisplay(record) {
    const start = record.period_start;
    const end = record.period_end;
    if (start && end) {
        return start === end ? start : `${start} ~ ${end}`;
    }
    return start || "-";
}

export function isPeriodInRange(period, start, end) {
    const target = PERIODS.indexOf(period);
    const startIndex = PERIODS.indexOf(start);
    const endIndex = PERIODS.indexOf(end || start);

    if (target < 0 || startIndex < 0 || endIndex < 0) return false;
    return target >= startIndex && target <= endIndex;
}