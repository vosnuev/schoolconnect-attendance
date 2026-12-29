import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, X } from "lucide-react";

export default function StudentSelector({ selectedStudents, onChange }) {
    const [open, setOpen] = useState(false);
    const students = Array.from({ length: 43 }, (_, i) => i + 1);

    const handleToggle = (num) => {
        if (selectedStudents.includes(num)) {
            onChange(selectedStudents.filter(s => s !== num));
        } else {
            onChange([...selectedStudents, num].sort((a, b) => a - b));
        }
    };

    const handleSelectAll = () => {
        onChange(students);
    };

    const handleClearAll = () => {
        onChange([]);
    };

    return (
        <div className="space-y-2.5">
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button variant="outline" className="h-11 w-full justify-between rounded-xl px-4 font-normal">
                        <span className={selectedStudents.length === 0 ? "text-muted-foreground" : "text-foreground"}>
                            {selectedStudents.length === 0
                                ? "학생 번호를 선택하세요"
                                : `${selectedStudents.length}명 선택됨`}
                        </span>
                        <ChevronDown className="ml-2 h-4 w-4 text-muted-foreground" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 rounded-2xl border-border/70 p-4 shadow-apple-lg" align="start">
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h4 className="text-[13px] font-medium text-muted-foreground">학생 선택</h4>
                            <div className="flex gap-1">
                                <Button variant="ghost" size="sm" onClick={handleSelectAll}>
                                    전체선택
                                </Button>
                                <Button variant="ghost" size="sm" onClick={handleClearAll}>
                                    초기화
                                </Button>
                            </div>
                        </div>
                        <div className="grid max-h-64 grid-cols-5 gap-2 overflow-y-auto">
                            {students.map(num => (
                                <div key={num} className="flex items-center space-x-2">
                                    <Checkbox
                                        id={`student-${num}`}
                                        checked={selectedStudents.includes(num)}
                                        onCheckedChange={() => handleToggle(num)}
                                    />
                                    <label
                                        htmlFor={`student-${num}`}
                                        className="cursor-pointer text-[13px] text-foreground"
                                    >
                                        {num}
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>
                </PopoverContent>
            </Popover>

            {selectedStudents.length > 0 && (
                <div className="flex flex-wrap gap-1.5 rounded-2xl bg-secondary/60 p-3">
                    {selectedStudents.map(num => (
                        <Badge
                            key={num}
                            variant="secondary"
                            className="gap-1 rounded-full bg-card px-2.5 py-1 text-[12px] text-foreground shadow-sm"
                        >
                            {num}번
                            <X
                                className="h-3 w-3 cursor-pointer text-muted-foreground hover:text-foreground"
                                onClick={() => handleToggle(num)}
                            />
                        </Badge>
                    ))}
                </div>
            )}
        </div>
    );
}