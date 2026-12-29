import { useState, useEffect } from "react";
import { recordsApi } from "@/api/client";
import { downloadCsv } from "@/lib/csv";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Users, AlertTriangle, Download, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format, startOfWeek, endOfWeek, isWithinInterval } from "date-fns";
import { motion } from "framer-motion";
import { ko } from "date-fns/locale";

import StatsOverview from "../components/dashboard/StatsOverview";
import RecentRecords from "../components/dashboard/RecentRecords";
import WeeklyChart from "../components/dashboard/WeeklyChart";

export default function Dashboard() {
    const [records, setRecords] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadRecords();
    }, []);

    const loadRecords = async () => {
        try {
            const data = await recordsApi.list();
            setRecords(data);
        } catch (error) {
            console.error("데이터 로드 실패:", error);
        }
        setIsLoading(false);
    };

    const exportToExcel = () => {
        const exportData = records.map(record => {
            const periodDisplay = record.period_start && record.period_end ?
                (record.period_start === record.period_end ?
                    record.period_start :
                    `${record.period_start} ~ ${record.period_end}`) :
                (record.period || '');

            return {
                '날짜': format(new Date(record.date), 'yyyy-MM-dd'),
                '학생명': record.student_name,
                '출결상태': `${record.attendance_type}${record.attendance_category}`,
                '해당교시': periodDisplay,
                '사유': record.reason,
                '연락처': record.contact_info || '',
                '등록일시': format(new Date(record.created_date), 'yyyy-MM-dd HH:mm:ss')
            };
        });

        downloadCsv(`출결현황_${format(new Date(), 'yyyy-MM-dd')}.csv`, exportData);
    };

    const getThisWeekRecords = () => {
        const now = new Date();
        const weekStart = startOfWeek(now, { weekStartsOn: 1 });
        const weekEnd = endOfWeek(now, { weekStartsOn: 1 });

        return records.filter(record =>
            isWithinInterval(new Date(record.date), { start: weekStart, end: weekEnd })
        );
    };

    const getTodayRecords = () => {
        const today = format(new Date(), 'yyyy-MM-dd');
        return records.filter(record => record.date === today);
    };

    const getStatusCounts = () => {
        const counts = {};
        records.forEach(record => {
            const key = `${record.attendance_type || ''}${record.attendance_category || ''}`;
            if (key) counts[key] = (counts[key] || 0) + 1;
        });
        return counts;
    };

    const getStatusTone = (status) => {
        if (status.startsWith('인정')) return 'border-emerald-200/70 bg-emerald-50 text-emerald-700';
        if (status.startsWith('미인정')) return 'border-red-200/70 bg-red-50 text-red-700';
        return 'border-border/70 bg-secondary text-muted-foreground';
    };

    const statusCounts = getStatusCounts();

    return (
        <div className="min-h-screen px-5 py-8 md:px-10 md:py-12">
            <div className="mx-auto max-w-7xl">

                <motion.header
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between"
                >
                    <div>
                        <h1 className="font-heading text-[30px] font-semibold tracking-tight text-foreground md:text-[34px]">
                            출결 현황 대시보드
                        </h1>
                        <p className="mt-2 text-[15px] text-muted-foreground">
                            학생들의 출결 현황을 한눈에 확인하세요
                        </p>
                    </div>
                    <Button
                        variant="secondary"
                        onClick={exportToExcel}
                        disabled={records.length === 0}
                        className="gap-2 self-start rounded-full px-5 md:self-auto"
                    >
                        <Download className="h-4 w-4" />
                        엑셀 다운로드
                    </Button>
                </motion.header>

                <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    <StatsOverview
                        title="총 기록 수"
                        value={records.length}
                        icon={Users}
                        tone="blue"
                        trend={`이번 주 ${getThisWeekRecords().length}건`}
                    />
                    <StatsOverview
                        title="오늘 신고"
                        value={getTodayRecords().length}
                        icon={Calendar}
                        tone="purple"
                        trend={`${format(new Date(), 'M월 d일', { locale: ko })}`}
                    />
                    <StatsOverview
                        title="이번 주"
                        value={getThisWeekRecords().length}
                        icon={TrendingUp}
                        tone="emerald"
                        trend="주간 현황"
                    />
                    <StatsOverview
                        title="주의 필요"
                        value={records.filter(r => r.attendance_type === '미인정').length}
                        icon={AlertTriangle}
                        tone="red"
                        trend="미인정 건수"
                    />
                </div>

                <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                    <div className="xl:col-span-2">
                        <RecentRecords
                            records={records.slice(0, 10)}
                            isLoading={isLoading}
                        />
                    </div>

                    <div className="space-y-6">
                        <WeeklyChart records={getThisWeekRecords()} />

                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-[17px] font-semibold">출결 상태별 현황</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div>
                                    {Object.entries(statusCounts).map(([status, count]) => (
                                        <div key={status} className="flex items-center justify-between border-b border-border/60 py-3 last:border-b-0">
                                            <Badge variant="outline" className={getStatusTone(status)}>
                                                {status}
                                            </Badge>
                                            <span className="text-[14px] font-medium tabular-nums text-foreground">{count}건</span>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}