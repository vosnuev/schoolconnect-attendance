import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarSearch } from "lucide-react";
import { motion } from "framer-motion";
import { getPeriodDisplay } from "@/lib/timetable";

const getStatusTone = (type) => {
    if (type === "인정") return "border-emerald-200/70 bg-emerald-50 text-emerald-700";
    if (type === "미인정") return "border-red-200/70 bg-red-50 text-red-700";
    return "border-border/70 bg-secondary text-muted-foreground";
};

export default function SubjectTeacherRecords({ records, isLoading }) {
    return (
        <Card>
            <CardHeader className="border-b border-border/70 pb-4">
                <CardTitle className="flex items-center gap-2.5 text-[17px] font-semibold">
                    <CalendarSearch className="h-[18px] w-[18px] text-primary" />
                    출결 상세
                </CardTitle>
            </CardHeader>
            <CardContent className="px-6 py-2">
                {isLoading ? (
                    <div className="space-y-3 py-4">
                        {Array(4).fill(0).map((_, i) => (
                            <div key={i} className="h-5 animate-pulse rounded-full bg-secondary" />
                        ))}
                    </div>
                ) : records.length === 0 ? (
                    <div className="py-14 text-center">
                        <p className="text-[14px] text-muted-foreground">이 시간 출결 변동이 없어요</p>
                    </div>
                ) : (
                    <div>
                        {records.map((record, index) => (
                            <motion.div
                                key={record.id}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: Math.min(index * 0.02, 0.2) }}
                                className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-border/60 py-3.5 last:border-b-0"
                            >
                                <span className="w-14 shrink-0 text-[14px] font-medium tabular-nums text-foreground">
                                    {record.student_number ? `${record.student_number}번` : "-"}
                                </span>
                                <span className="w-20 shrink-0 text-[14px] font-medium text-foreground">
                                    {record.student_name}
                                </span>
                                <Badge variant="outline" className={`shrink-0 ${getStatusTone(record.attendance_type)}`}>
                                    {record.attendance_type}{record.attendance_category}
                                </Badge>
                                <span className="shrink-0 text-[13px] text-muted-foreground">
                                    {getPeriodDisplay(record)}
                                </span>
                                <span className="min-w-0 flex-1 truncate text-[13px] text-muted-foreground">
                                    {record.reason}
                                </span>
                                <span className="shrink-0 rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                                    {record.submitted_by_role}
                                </span>
                            </motion.div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}