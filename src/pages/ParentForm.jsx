import { useState } from "react";
import { recordsApi } from "@/api/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertCircle, CheckCircle2, Send, HeartHandshake } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

export default function ParentForm() {
    const [formData, setFormData] = useState({
        student_name: "",
        parent_name: "",
        relationship: "",
        attendance_status: "",
        period_start: "",
        period_end: "",
        reason: "",
        date: format(new Date(), "yyyy-MM-dd"),
        contact_info: ""
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [error, setError] = useState("");

    const attendanceStatuses = [
        { value: "인정결석", label: "인정결석", color: "text-emerald-600" },
        { value: "인정지각", label: "인정지각", color: "text-emerald-600" },
        { value: "인정조퇴", label: "인정조퇴", color: "text-emerald-600" },
        { value: "인정결과", label: "인정결과", color: "text-emerald-600" },
        { value: "질병결석", label: "질병결석", color: "text-foreground" },
        { value: "질병지각", label: "질병지각", color: "text-foreground" },
        { value: "질병조퇴", label: "질병조퇴", color: "text-foreground" },
        { value: "질병결과", label: "질병결과", color: "text-foreground" },
        { value: "미인정결석", label: "미인정결석", color: "text-red-600" },
        { value: "미인정지각", label: "미인정지각", color: "text-red-600" },
        { value: "미인정조퇴", label: "미인정조퇴", color: "text-red-600" },
        { value: "미인정결과", label: "미인정결과", color: "text-red-600" }
    ];

    const periods = ["조회", "1교시", "2교시", "3교시", "4교시", "5교시", "6교시", "7교시", "종례"];

    const handleChange = (field, value) => {
        setFormData(prev => {
            const newData = { ...prev, [field]: value };
            if (field === 'period_start' && prev.period_end) {
                const startIndex = periods.indexOf(value);
                const endIndex = periods.indexOf(prev.period_end);
                if (startIndex > endIndex) newData.period_end = value;
            }
            return newData;
        });
        if (error) setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.student_name || !formData.parent_name || !formData.relationship || !formData.attendance_status || !formData.period_start || !formData.period_end || !formData.reason) {
            setError("모든 필수 항목을 입력해주세요.");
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
            // "인정결석"처럼 하나로 고른 상태를 유형(인정)과 분류(결석)로 나눠 학생 신고와 같은 구조로 저장한다.
            const { attendance_status, ...rest } = formData;
            await recordsApi.create({
                ...rest,
                attendance_type: attendance_status.slice(0, -2),
                attendance_category: attendance_status.slice(-2),
                submitted_by_role: "학부모"
            });
            setShowSuccess(true);
            setFormData({
                student_name: "", parent_name: "", relationship: "", attendance_status: "",
                period_start: "", period_end: "", reason: "",
                date: format(new Date(), "yyyy-MM-dd"), contact_info: ""
            });
            setTimeout(() => setShowSuccess(false), 3000);
        } catch (error) {
            setError(error.message);
        }
        setIsSubmitting(false);
    };

    const getAvailableEndPeriods = () => !formData.period_start ? periods : periods.slice(periods.indexOf(formData.period_start));

    return (
        <div className="min-h-screen px-5 py-8 md:px-10 md:py-12">
            <div className="mx-auto max-w-2xl">

                <motion.div
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <h1 className="font-heading text-[30px] font-semibold tracking-tight text-foreground md:text-[34px]">
                        학부모 확인서
                    </h1>
                    <p className="mt-2 text-[15px] text-muted-foreground">
                        자녀의 결석, 지각, 조퇴, 결과 시 사유서를 제출해주세요.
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
                                    확인서가 성공적으로 제출되었습니다!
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

                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
                    <Card className="overflow-hidden">
                        <CardHeader className="border-b border-border/70 bg-secondary/40 px-7 py-5">
                            <CardTitle className="flex items-center gap-2.5 text-[17px] font-semibold">
                                <HeartHandshake className="h-[18px] w-[18px] text-purple-600" />
                                학부모 확인서
                            </CardTitle>
                        </CardHeader>

                        <CardContent className="px-7 py-7">
                            <form onSubmit={handleSubmit} className="space-y-7">

                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div className="space-y-2.5">
                                        <Label htmlFor="parent_name" className="text-[13px] font-medium text-muted-foreground">학부모 성함 *</Label>
                                        <Input id="parent_name" value={formData.parent_name} onChange={(e) => handleChange("parent_name", e.target.value)} placeholder="성함을 입력해주세요" />
                                    </div>
                                    <div className="space-y-2.5">
                                        <Label htmlFor="relationship" className="text-[13px] font-medium text-muted-foreground">자녀와의 관계 *</Label>
                                        <Input id="relationship" value={formData.relationship} onChange={(e) => handleChange("relationship", e.target.value)} placeholder="예: 부, 모" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div className="space-y-2.5">
                                        <Label htmlFor="student_name" className="text-[13px] font-medium text-muted-foreground">자녀 이름 *</Label>
                                        <Input id="student_name" value={formData.student_name} onChange={(e) => handleChange("student_name", e.target.value)} placeholder="자녀의 이름을 입력해주세요" />
                                    </div>
                                    <div className="space-y-2.5">
                                        <Label htmlFor="date" className="text-[13px] font-medium text-muted-foreground">해당 날짜 *</Label>
                                        <Input id="date" type="date" value={formData.date} onChange={(e) => handleChange("date", e.target.value)} />
                                    </div>
                                </div>

                                <div className="h-px bg-border/60" />

                                <div className="space-y-2.5">
                                    <Label htmlFor="attendance_status" className="text-[13px] font-medium text-muted-foreground">출결 상태 *</Label>
                                    <Select value={formData.attendance_status} onValueChange={(value) => handleChange("attendance_status", value)}>
                                        <SelectTrigger id="attendance_status">
                                            <SelectValue placeholder="출결 상태를 선택하세요" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {attendanceStatuses.map(s => (
                                                <SelectItem key={s.value} value={s.value}>
                                                    <span className={s.color}>{s.label}</span>
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2.5">
                                        <Label htmlFor="parent_period_start" className="text-[13px] font-medium text-muted-foreground">시작 교시 *</Label>
                                        <Select value={formData.period_start} onValueChange={(value) => handleChange("period_start", value)}>
                                            <SelectTrigger id="parent_period_start">
                                                <SelectValue placeholder="시작 교시" />
                                            </SelectTrigger>
                                            <SelectContent>{periods.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2.5">
                                        <Label htmlFor="parent_period_end" className="text-[13px] font-medium text-muted-foreground">끝 교시 *</Label>
                                        <Select value={formData.period_end} onValueChange={(value) => handleChange("period_end", value)} disabled={!formData.period_start}>
                                            <SelectTrigger id="parent_period_end">
                                                <SelectValue placeholder="끝 교시" />
                                            </SelectTrigger>
                                            <SelectContent>{getAvailableEndPeriods().map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="space-y-2.5">
                                    <Label htmlFor="reason" className="text-[13px] font-medium text-muted-foreground">사유 *</Label>
                                    <Textarea id="reason" value={formData.reason} onChange={(e) => handleChange("reason", e.target.value)} placeholder="자세한 사유를 입력해주세요" rows={2} />
                                </div>

                                <div className="space-y-2.5">
                                    <Label htmlFor="contact_info" className="text-[13px] font-medium text-muted-foreground">연락처 (선택)</Label>
                                    <Input id="contact_info" value={formData.contact_info} onChange={(e) => handleChange("contact_info", e.target.value)} placeholder="연락 가능한 전화번호" />
                                </div>

                                <Button
                                    type="submit"
                                    size="lg"
                                    disabled={isSubmitting}
                                    className="w-full bg-purple-600 hover:bg-purple-700"
                                >
                                    {isSubmitting ? (
                                        "제출 중..."
                                    ) : (
                                        <span className="flex items-center gap-2">
                                            <Send className="h-[18px] w-[18px]" />
                                            확인서 제출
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