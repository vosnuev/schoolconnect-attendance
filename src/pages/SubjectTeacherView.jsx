import { useState, useEffect } from "react";
import { recordsApi } from "@/api/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Info, SlidersHorizontal } from "lucide-react";
import { format, parseISO } from "date-fns";
import { ko } from "date-fns/locale";
import { motion } from "framer-motion";
import { PERIODS, SUBJECTS, getTimetableSubject, getTimetableSummary, isPeriodInRange } from "@/lib/timetable";
import SubjectTeacherRecords from "@/components/subject-teacher/SubjectTeacherRecords";

export default function SubjectTeacherView() {
    const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
    const [period, setPeriod] = useState("3교시");
    const [subject, setSubject] = useState("");
    const [records, setRecords] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // 예시 시간표에 등록된 과목 자동 선택
    useEffect(() => {
        setSubject(getTimetableSubject(date, period));
    }, [date, period]);

    // 선택한 날짜의 출결 원본 데이터 조회
    useEffect(() => {
        let cancelled = false;

        const loadRecords = async () => {
            setIsLoading(true);
            try {
                const data = await recordsApi.list({ date });
                if (!cancelled) setRecords(data);
            } catch (error) {
                if (!cancelled) setRecords([]);
            }
            if (!cancelled) setIsLoading(false);
        };

        loadRecords();
        return () => { cancelled = true; };
    }, [date]);

    const selectedRecords = records.filter(record =>
        isPeriodInRange(period, record.period_start, record.period_end)
    );

    return (
        <div className="min-h-screen px-5 py-8 md:px-10 md:py-12">
            <div className="mx-auto max-w-4xl">

                <motion.header
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6"
                >
                    <h1 className="font-heading text-[30px] font-semibold tracking-tight text-foreground md:text-[34px]">
                        교과교사 조회
                    </h1>
                    <p className="mt-2 text-[15px] text-muted-foreground">
                        날짜와 교시를 선택해 해당 수업의 출결을 확인하세요
                    </p>
                </motion.header>

                <div className="mb-6 flex gap-3 rounded-2xl border border-primary/15 bg-primary/5 px-5 py-4">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <div className="space-y-1">
                        <p className="text-[13px] leading-relaxed text-foreground">
                            예시 시간표 기반 조회 화면이며, 교과교사는 담임과 동일한 출결 원본 데이터를 조회합니다.
                        </p>
                        <p className="text-[12px] text-muted-foreground">
                            예시 시간표 · {getTimetableSummary().join(" / ")}
                        </p>
                    </div>
                </div>

                <Card className="mb-6">
                    <CardHeader className="border-b border-border/70 pb-4">
                        <CardTitle className="flex items-center gap-2.5 text-[17px] font-semibold">
                            <SlidersHorizontal className="h-[18px] w-[18px] text-primary" />
                            조회 조건
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="px-6 py-6">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            <div className="space-y-2.5">
                                <Label htmlFor="view_date" className="text-[13px] font-medium text-muted-foreground">날짜</Label>
                                <Input
                                    id="view_date"
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                />
                            </div>

                            <div className="space-y-2.5">
                                <Label htmlFor="view_period" className="text-[13px] font-medium text-muted-foreground">교시</Label>
                                <Select value={period} onValueChange={setPeriod}>
                                    <SelectTrigger id="view_period">
                                        <SelectValue placeholder="교시 선택" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {PERIODS.map((p) => (
                                            <SelectItem key={p} value={p}>{p}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2.5">
                                <Label htmlFor="view_subject" className="text-[13px] font-medium text-muted-foreground">과목</Label>
                                <Select value={subject} onValueChange={setSubject}>
                                    <SelectTrigger id="view_subject">
                                        <SelectValue placeholder="과목 선택" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {SUBJECTS.map((s) => (
                                            <SelectItem key={s} value={s}>{s}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-border/70 bg-card px-6 py-5 shadow-apple sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-[13px] font-medium text-muted-foreground">해당 시간 출결 인원</p>
                        <p className="mt-1 font-heading text-[28px] font-semibold leading-none tracking-tight tabular-nums text-foreground">
                            {selectedRecords.length}명
                        </p>
                    </div>
                    <p className="text-[13px] text-muted-foreground sm:text-right">
                        {date ? format(parseISO(date), "M월 d일 EEEE", { locale: ko }) : "-"} · {period}
                        {subject ? ` · ${subject}` : ""}
                    </p>
                </div>

                <SubjectTeacherRecords records={selectedRecords} isLoading={isLoading} />
            </div>
        </div>
    );
}