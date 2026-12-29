import { Button } from "@/components/ui/button";
import { addDays, format, parseISO, isWeekend } from "date-fns";
import { ko } from "date-fns/locale";

export default function DateRepeatSelector({ startDate, selectedDays, onChange }) {
    const getNextWeekdays = (start, count) => {
        const dates = [];
        let current = parseISO(start);
        let added = 0;

        while (added < count) {
            if (!isWeekend(current)) {
                dates.push(format(current, 'yyyy-MM-dd'));
                added++;
            }
            current = addDays(current, 1);
        }
        return dates;
    };

    const weekdays = startDate ? getNextWeekdays(startDate, 5) : [];

    const handleDayToggle = (day) => {
        if (selectedDays.includes(day)) {
            onChange(selectedDays.filter(d => d !== day));
        } else {
            onChange([...selectedDays, day].sort());
        }
    };

    if (!startDate) return null;

    return (
        <div className="space-y-2.5">
            <div className="text-[13px] font-medium text-muted-foreground">반복할 날짜 선택 (주말 제외)</div>
            <div className="grid grid-cols-5 gap-2">
                {weekdays.map((date) => {
                    const isSelected = selectedDays.includes(date);
                    const dateObj = parseISO(date);
                    return (
                        <Button
                            key={date}
                            type="button"
                            variant={isSelected ? "default" : "outline"}
                            className="h-10 rounded-full px-1 text-[12px] font-medium"
                            onClick={() => handleDayToggle(date)}
                        >
                            {format(dateObj, 'M/d')} {format(dateObj, 'E', { locale: ko })}
                        </Button>
                    );
                })}
            </div>
        </div>
    );
}