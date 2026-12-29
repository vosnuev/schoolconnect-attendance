import { useState } from "react";
import { recordsApi } from "@/api/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { AlertCircle, CheckCircle2, Send, Clock } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import StudentSelector from "../components/attendance/StudentSelector";
import DateRepeatSelector from "../components/attendance/DateRepeatSelector";

const choiceClass = "flex h-11 cursor-pointer items-center justify-center rounded-xl border border-border/70 bg-secondary/60 text-[14px] font-medium transition-all peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary peer-data-[state=checked]:text-primary-foreground peer-focus-visible:ring-4 peer-focus-visible:ring-primary/25";

export default function AttendanceForm() {
    const [formData, setFormData] = useState({
        student_name: "",
        student_numbers: [],
        attendance_type: "",
        attendance_category: "",
        period_start: "",
        period_end: "",
        reason: "",
        start_date: format(new Date(), "yyyy-MM-dd"),
        selected_dates: []
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [error, setError] = useState("");

    const attendanceTypes = [
        { value: "인정", label: "인정", tone: "text-emerald-600" },
        { value: "질병", label: "질병", tone: "text-foreground" },
        { value: "미인정", label: "미인정", tone: "text-foreground" }
    ];

    const attendanceCategories = [
        { value: "결석", label: "결석" },
        { value: "지각", label: "지각" },
        { value: "조퇴", label: "조퇴" },
        { value: "결과", label: "결과" }
    ];

    const periods = ["조회", "1교시", "2교시", "3교시", "4교시", "5교시", "6교시", "7교시", "종례"];

    const handleChange = (field, value) => {
        setFormData(prev => {
            const newData = { ...prev, [field]: value };

            if (field === 'period_start' && newData.period_end) {
                const startIndex = periods.indexOf(value);
                const endIndex = periods.indexOf(newData.period_end);
                if (startIndex > endIndex) {
                    newData.period_end = value;
                }
            } else if (field === 'period_start' && !newData.period_end) {
                newData.period_end = value;
            }

            if (field === 'start_date') {
                newData.selected_dates = [];
            }

            return newData;
        });
        if (error) setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.student_name) {
            setError("학생 이름을 입력해주세요.");
            return;
        }

        if (!formData.attendance_type) {
            setError("출결 유형(인정/질병/미인정)을 선택해주세요.");
            return;
        }

        if (!formData.attendance_category) {
            setError("출결 분류(결석/지각/조퇴/결과)를 선택해주세요.");
            return;
        }

        if (!formData.period_start || !formData.period_end || !formData.reason) {
            setError("모든 필수 항목을 입력해주세요.");
            return;
        }

        if (formData.selected_dates.length === 0) {
            setError("날짜를 선택해주세요.");
            return;
        }

        const startIndex = periods.indexOf(formData.period_start);
        const endIndex = periods.indexOf(formData.period_end);
        if (startIndex > endIndex) {
            setError("시작교시는 끝교시보다 늦을 수 없습니다.");
            return;
        }

        setIsSubmitting(true);
        setError("");

        try {
            // 제출할 학생 목록 만들기
            const studentsToSubmit = [
                { name: formData.student_name, number: null }
            ];

            // 선택한 번호가 있으면 해당 학생들 추가
            if (formData.student_numbers.length > 0) {
                formData.student_numbers.forEach(num => {
                    // 이름은 서버가 학생 명단에서 찾는다. 명단은 브라우저로 내려보내지 않는다.
                    studentsToSubmit.push({ name: null, number: num });
                });
            }

            // 각 학생, 각 날짜에 대해 기록 생성
            const recordsToCreate = [];
            for (const date of formData.selected_dates) {
                for (const student of studentsToSubmit) {
                    recordsToCreate.push({
                        student_name: student.name,
                        student_number: student.number,
                        attendance_type: formData.attendance_type,
                        attendance_category: formData.attendance_category,
                        period_start: formData.period_start,
                        period_end: formData.period_end,
                        reason: formData.reason,
                        date: date,
                        submitted_by_role: "학생"
                    });
                }
            }

            // 벌크로 생성
            await recordsApi.create(recordsToCreate);

            setShowSuccess(true);
            setFormData({
                student_name: "",
                student_numbers: [],
                attendance_type: "",
                attendance_category: "",
                period_start: "",
                period_end: "",
                reason: "",
                start_date: format(new Date(), "yyyy-MM-dd"),
                selected_dates: []
            });

            setTimeout(() => {
                setShowSuccess(false);
            }, 3000);
        } catch (error) {
            setError(error.message);
        }

        setIsSubmitting(false);
    };

    const getAvailableEndPeriods = () => {
        if (!formData.period_start) return periods;
        const startIndex = periods.indexOf(formData.period_start);
        return periods.slice(startIndex);
    };

    return (
        <div className="min-h-screen px-5 py-8 md:px-10 md:py-12">
            <div className="mx-auto max-w-2xl">

                <motion.div
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <h1 className="font-heading text-[30px] font-semibold tracking-tight text-foreground md:text-[34px]">
                        출결 신고
                    </h1>
                    <p className="mt-2 text-[15px] text-muted-foreground">
                        결석이나 지각 시 아래 양식을 작성해주세요
                    </p>
                </motion.div>

                <AnimatePresence>
                    {showSuccess && (
                        <motion.div
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            className="mb-6"
                        >
                            <Alert className="rounded-2xl border-emerald-200/70 bg-emerald-50 [&>svg]:text-emerald-600">
                                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                <AlertDescription className="text-[14px] font-medium text-emerald-800">
                                    출결 신고가 성공적으로 접수되었습니다!
                                </AlertDescription>
                            </Alert>
                        </motion.div>
                    )}
                </AnimatePresence>

                {error && (
                    <Alert variant="destructive" className="mb-6 rounded-2xl">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}

                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 }}
                >
                    <Card className="overflow-hidden">
                        <CardHeader className="border-b border-border/70 bg-secondary/40 px-7 py-5">
                            <CardTitle className="flex items-center gap-2.5 text-[17px] font-semibold">
                                <Clock className="h-[18px] w-[18px] text-primary" />
                                출결 신고서
                            </CardTitle>
                        </CardHeader>

                        <CardContent className="px-7 py-7">
                            <form onSubmit={handleSubmit} className="space-y-7">

                                <div className="space-y-2.5">
                                    <Label htmlFor="student_name" className="text-[13px] font-medium text-muted-foreground">
                                        학생 이름 *
                                    </Label>
                                    <Input
                                        id="student_name"
                                        value={formData.student_name}
                                        onChange={(e) => handleChange("student_name", e.target.value)}
                                        placeholder="이름을 입력하세요"
                                    />
                                </div>

                                <div className="space-y-2.5">
                                    <Label className="text-[13px] font-medium text-muted-foreground">학생 번호 선택 (중복시)</Label>
                                    <StudentSelector
                                        selectedStudents={formData.student_numbers}
                                        onChange={(students) => handleChange("student_numbers", students)}
                                    />
                                </div>

                                <div className="h-px bg-border/60" />

                                <div className="space-y-2.5">
                                    <Label htmlFor="start_date" className="text-[13px] font-medium text-muted-foreground">
                                        시작 날짜 *
                                    </Label>
                                    <Input
                                        id="start_date"
                                        type="date"
                                        value={formData.start_date}
                                        onChange={(e) => handleChange("start_date", e.target.value)}
                                    />
                                </div>

                                <DateRepeatSelector
                                    startDate={formData.start_date}
                                    selectedDays={formData.selected_dates}
                                    onChange={(dates) => handleChange("selected_dates", dates)}
                                />

                                <div className="h-px bg-border/60" />

                                <div className="space-y-3">
                                    <Label className="text-[13px] font-medium text-muted-foreground">출결 유형 *</Label>
                                    <RadioGroup
                                        value={formData.attendance_type}
                                        onValueChange={(value) => handleChange("attendance_type", value)}
                                        className="grid grid-cols-3 gap-2"
                                    >
                                        {attendanceTypes.map((type) => (
                                            <div key={type.value}>
                                                <RadioGroupItem
                                                    value={type.value}
                                                    id={`type-${type.value}`}
                                                    className="peer sr-only h-px w-px"
                                                />
                                                <Label
                                                    htmlFor={`type-${type.value}`}
                                                    className={`${choiceClass} ${type.tone}`}
                                                >
                                                    {type.label}
                                                </Label>
                                            </div>
                                        ))}
                                    </RadioGroup>
                                </div>

                                <div className="space-y-3">
                                    <Label className="text-[13px] font-medium text-muted-foreground">출결 분류 *</Label>
                                    <RadioGroup
                                        value={formData.attendance_category}
                                        onValueChange={(value) => handleChange("attendance_category", value)}
                                        className={`grid grid-cols-4 gap-2 ${!formData.attendance_type ? "pointer-events-none opacity-40" : ""}`}
                                        disabled={!formData.attendance_type}
                                    >
                                        {attendanceCategories.map((cat) => (
                                            <div key={cat.value}>
                                                <RadioGroupItem
                                                    value={cat.value}
                                                    id={`cat-${cat.value}`}
                                                    disabled={!formData.attendance_type}
                                                    className="peer sr-only h-px w-px"
                                                />
                                                <Label
                                                    htmlFor={`cat-${cat.value}`}
                                                    className={choiceClass}
                                                >
                                                    {cat.label}
                                                </Label>
                                            </div>
                                        ))}
                                    </RadioGroup>
                                </div>

                                <div className="h-px bg-border/60" />

                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div className="space-y-2.5">
                                        <Label htmlFor="period_start" className="text-[13px] font-medium text-muted-foreground">시작 교시 *</Label>
                                        <Select
                                            value={formData.period_start}
                                            onValueChange={(value) => handleChange("period_start", value)}
                                        >
                                            <SelectTrigger id="period_start">
                                                <SelectValue placeholder="시작 교시" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {periods.map((period) => (
                                                    <SelectItem key={period} value={period}>
                                                        {period}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2.5">
                                        <Label htmlFor="period_end" className="text-[13px] font-medium text-muted-foreground">끝 교시 *</Label>
                                        <Select
                                            value={formData.period_end}
                                            onValueChange={(value) => handleChange("period_end", value)}
                                            disabled={!formData.period_start}
                                        >
                                            <SelectTrigger id="period_end">
                                                <SelectValue placeholder="끝 교시" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {getAvailableEndPeriods().map((period) => (
                                                    <SelectItem key={period} value={period}>
                                                        {period}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="space-y-2.5">
                                    <Label htmlFor="reason" className="text-[13px] font-medium text-muted-foreground">
                                        사유 *
                                    </Label>
                                    <Textarea
                                        id="reason"
                                        value={formData.reason}
                                        onChange={(e) => handleChange("reason", e.target.value)}
                                        placeholder="결석/지각/조퇴/결과 사유를 자세히 입력해주세요"
                                        rows={2}
                                    />
                                </div>

                                <Button
                                    type="submit"
                                    size="lg"
                                    disabled={isSubmitting}
                                    className="w-full"
                                >
                                    {isSubmitting ? (
                                        <span className="flex items-center gap-2">
                                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                                            제출 중...
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-2">
                                            <Send className="h-[18px] w-[18px]" />
                                            출결 신고 제출
                                        </span>
                                    )}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </div>
    );
}