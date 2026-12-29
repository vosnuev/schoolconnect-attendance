import { useState, useEffect, useCallback } from "react";
import { recordsApi } from "@/api/client";
import { downloadCsv } from "@/lib/csv";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, Upload, Download, Edit, Trash2 } from "lucide-react";
import { format, parseISO } from "date-fns";
import { motion } from "framer-motion";
import { ko } from "date-fns/locale";
import { groupBy } from "lodash";

export default function AttendanceList() {
    const [records, setRecords] = useState([]);
    const [filteredRecords, setFilteredRecords] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("전체");
    const [dateFilter, setDateFilter] = useState("");
    const [sortOrder, setSortOrder] = useState("날짜순");

    const loadRecords = async () => {
        try {
            const data = await recordsApi.list();
            setRecords(data);
        } catch (error) {
            console.error("데이터 로드 실패:", error);
        }
        setIsLoading(false);
    };

    useEffect(() => {
        loadRecords();
    }, []);

    const filterRecords = useCallback(() => {
        let filtered = records;

        if (searchTerm) {
            filtered = filtered.filter(record =>
                record.student_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                record.student_number?.toString().includes(searchTerm) ||
                record.reason?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        if (statusFilter !== "전체") {
            filtered = filtered.filter(record =>
                `${record.attendance_type}${record.attendance_category}` === statusFilter
            );
        }

        if (dateFilter) {
            filtered = filtered.filter(record => record.date === dateFilter);
        }

        setFilteredRecords(filtered);
    }, [records, searchTerm, statusFilter, dateFilter]);

    useEffect(() => {
        filterRecords();
    }, [filterRecords]);

    const handleDelete = async (recordId) => {
        if (window.confirm("이 기록을 삭제하시겠습니까?")) {
            try {
                await recordsApi.remove(recordId);
                loadRecords();
            } catch (error) {
                alert("삭제에 실패했습니다.");
            }
        }
    };

    const exportToExcel = () => {
        const exportData = filteredRecords.map(record => {
            const periodDisplay = record.period_start && record.period_end ?
                (record.period_start === record.period_end ?
                    record.period_start :
                    `${record.period_start} ~ ${record.period_end}`) : '';
            const status = `${record.attendance_type}${record.attendance_category}`;

            return {
                '날짜': record.date,
                '학생번호': record.student_number || '',
                '학생이름': record.student_name,
                '출결상태': status,
                '해당교시': periodDisplay,
                '사유': record.reason,
                '등록일시': format(new Date(record.created_date), 'yyyy-MM-dd HH:mm:ss')
            };
        });

        downloadCsv(`출결기록_${format(new Date(), 'yyyy-MM-dd')}.csv`, exportData);
    };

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
        return "-";
    };

    const groupedByDate = groupBy(filteredRecords.filter(r => r.date), 'date');
    const sortedDates = Object.keys(groupedByDate).sort((a, b) => {
        if (sortOrder === "날짜순") {
            return new Date(b) - new Date(a);
        }
        return new Date(a) - new Date(b);
    });

    const uniqueStatuses = [...new Set(records.map(r => `${r.attendance_type}${r.attendance_category}`))];

    if (isLoading) {
        return (
            <div className="min-h-screen px-5 py-8 md:px-10 md:py-12">
                <div className="mx-auto max-w-6xl">
                    <div className="animate-pulse space-y-6">
                        <div className="h-9 w-1/3 rounded-xl bg-secondary" />
                        <div className="h-64 rounded-card bg-secondary" />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen px-5 py-8 md:px-10 md:py-12">
            <div className="mx-auto max-w-6xl">

                <header className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                    <div>
                        <h1 className="font-heading text-[30px] font-semibold tracking-tight text-foreground md:text-[34px]">
                            출결 기록 관리
                        </h1>
                        <p className="mt-2 text-[15px] text-muted-foreground">
                            모든 출결 기록을 조회하고 관리하세요
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="secondary" className="gap-2 rounded-full px-5">
                            <Upload className="h-4 w-4" />
                            엑셀 업로드
                        </Button>
                        <Button
                            variant="outline"
                            onClick={exportToExcel}
                            disabled={filteredRecords.length === 0}
                            className="gap-2 rounded-full px-5"
                        >
                            <Download className="h-4 w-4" />
                            엑셀 다운로드
                        </Button>
                    </div>
                </header>

                <Card className="mb-6">
                    <CardHeader className="border-b border-border/70 pb-4">
                        <CardTitle className="flex items-center gap-2.5 text-[17px] font-semibold">
                            <Filter className="h-[18px] w-[18px] text-primary" />
                            검색 및 필터
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="px-6 py-6">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                            <div className="space-y-2.5">
                                <label className="text-[13px] font-medium text-muted-foreground">검색</label>
                                <div className="relative">
                                    <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <Input
                                        placeholder="학생 번호 또는 사유..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-11"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2.5">
                                <label className="text-[13px] font-medium text-muted-foreground">출결 상태</label>
                                <Select value={statusFilter} onValueChange={setStatusFilter}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="전체" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="전체">전체</SelectItem>
                                        {uniqueStatuses.map(status => (
                                            <SelectItem key={status} value={status}>
                                                {status}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2.5">
                                <label className="text-[13px] font-medium text-muted-foreground">날짜</label>
                                <Input
                                    type="date"
                                    value={dateFilter}
                                    onChange={(e) => setDateFilter(e.target.value)}
                                />
                            </div>

                            <div className="space-y-2.5">
                                <label className="text-[13px] font-medium text-muted-foreground">정렬</label>
                                <Select value={sortOrder} onValueChange={setSortOrder}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="날짜순">날짜순</SelectItem>
                                        <SelectItem value="오래된순">오래된순</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="border-b border-border/70 pb-4">
                        <CardTitle className="text-[17px] font-semibold">
                            출결 기록 ({filteredRecords.length}건)
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="px-6 py-6">
                        <div className="space-y-8">
                            {sortedDates.map(date => (
                                <div key={date} className="space-y-2">
                                    <h3 className="text-[14px] font-semibold text-foreground">
                                        {format(parseISO(date), 'M월 d일 E요일', { locale: ko })}
                                    </h3>
                                    <div>
                                        {groupedByDate[date].map((record, idx) => (
                                            <motion.div
                                                key={`${record.id}-${idx}`}
                                                initial={{ opacity: 0, y: 8 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: Math.min(idx * 0.02, 0.2) }}
                                                className="flex items-center justify-between gap-4 border-b border-border/60 py-3.5 last:border-b-0"
                                            >
                                                <div className="flex min-w-0 flex-1 items-center gap-3">
                                                    <span className="shrink-0 text-[14px] font-medium text-foreground">
                                                        {record.student_number ? `${record.student_number}번 ` : ''}
                                                        {record.student_name}
                                                    </span>
                                                    <Badge
                                                        variant="outline"
                                                        className={`shrink-0 ${getStatusTone(record.attendance_type)}`}
                                                    >
                                                        {record.attendance_type}{record.attendance_category}
                                                    </Badge>
                                                    <span className="shrink-0 text-[13px] text-muted-foreground">
                                                        {getPeriodDisplay(record)}
                                                    </span>
                                                    <span className="min-w-0 flex-1 truncate text-[13px] text-muted-foreground">
                                                        {record.reason}
                                                    </span>
                                                </div>
                                                <div className="flex shrink-0 items-center gap-1">
                                                    <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary">
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="text-muted-foreground hover:text-destructive"
                                                        onClick={() => handleDelete(record.id)}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                </div>
                            ))}

                            {filteredRecords.length === 0 && (
                                <div className="py-12 text-center">
                                    <p className="text-[14px] text-muted-foreground">
                                        {records.length === 0 ? "등록된 출결 기록이 없습니다." : "검색 결과가 없습니다."}
                                    </p>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}