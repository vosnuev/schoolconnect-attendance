import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, User } from "lucide-react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { motion } from "framer-motion";

export default function RecentRecords({ records, isLoading }) {
    const getStatusTone = (type) => {
        if (type === '인정') return 'border-emerald-200/70 bg-emerald-50 text-emerald-700';
        if (type === '미인정') return 'border-red-200/70 bg-red-50 text-red-700';
        return 'border-border/70 bg-secondary text-muted-foreground';
    };

    const getPeriodDisplay = (record) => {
        if (record.period_start && record.period_end) {
            if (record.period_start === record.period_end) {
                return record.period_start;
            } else {
                return `${record.period_start} ~ ${record.period_end}`;
            }
        }
        return record.period || "-"; // 기존 데이터 호환성
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
        >
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2.5 text-[17px] font-semibold">
                        <Clock className="h-[18px] w-[18px] text-primary" />
                        최근 출결 기록
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="space-y-3">
                            {Array(5).fill(0).map((_, i) => (
                                <div key={i} className="flex animate-pulse items-center gap-3 py-3">
                                    <div className="h-4 w-20 rounded-full bg-secondary" />
                                    <div className="h-4 w-32 rounded-full bg-secondary" />
                                    <div className="h-4 flex-1 rounded-full bg-secondary" />
                                </div>
                            ))}
                        </div>
                    ) : records.length === 0 ? (
                        <div className="py-10 text-center">
                            <User className="mx-auto mb-3 h-10 w-10 text-muted-foreground/50" />
                            <p className="text-[14px] text-muted-foreground">아직 출결 기록이 없습니다.</p>
                        </div>
                    ) : (
                        <div>
                            {records.map((record, index) => (
                                <motion.div
                                    key={record.id}
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: Math.min(index * 0.03, 0.25) }}
                                    className="flex items-center justify-between gap-4 border-b border-border/60 py-3.5 last:border-b-0"
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        <User className="h-4 w-4 shrink-0 text-muted-foreground" />
                                        <span className="text-[14px] font-medium text-foreground">
                                            {record.student_name}
                                        </span>
                                        <Badge
                                            variant="outline"
                                            className={`shrink-0 ${getStatusTone(record.attendance_type)}`}
                                        >
                                            {record.attendance_type}{record.attendance_category}
                                        </Badge>
                                        <Badge variant="outline" className="shrink-0">
                                            {getPeriodDisplay(record)}
                                        </Badge>
                                    </div>
                                    <span className="shrink-0 text-[12px] tabular-nums text-muted-foreground">
                                        {record.date ? format(new Date(record.date), 'M/d', { locale: ko }) : '-'}
                                    </span>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </motion.div>
    );
}