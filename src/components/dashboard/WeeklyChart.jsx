import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp } from "lucide-react";
import { motion } from "framer-motion";

const BAR_COLOR = "#0071E3";
const GRID_COLOR = "#E8E8ED";
const AXIS_COLOR = "#86868B";

export default function WeeklyChart({ records }) {
    const getDayName = (dayIndex) => {
        const days = ['월', '화', '수', '목', '금', '토', '일'];
        return days[dayIndex];
    };

    const getWeeklyData = () => {
        const weeklyData = Array(7).fill(0).map((_, index) => ({
            day: getDayName(index),
            count: 0
        }));

        records.forEach(record => {
            const dayOfWeek = (new Date(record.date).getDay() + 6) % 7; // 월요일을 0으로
            weeklyData[dayOfWeek].count++;
        });

        return weeklyData;
    };

    const data = getWeeklyData();

    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
        >
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2.5 text-[17px] font-semibold">
                        <TrendingUp className="h-[18px] w-[18px] text-primary" />
                        이번 주 출결 현황
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data}>
                                <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} vertical={false} />
                                <XAxis
                                    dataKey="day"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 12, fill: AXIS_COLOR }}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    allowDecimals={false}
                                    tick={{ fontSize: 12, fill: AXIS_COLOR }}
                                />
                                <Tooltip
                                    cursor={{ fill: 'rgba(0, 0, 0, 0.03)' }}
                                    contentStyle={{
                                        backgroundColor: 'white',
                                        border: '1px solid #D2D2D7',
                                        borderRadius: '12px',
                                        boxShadow: '0 6px 20px rgba(0, 0, 0, 0.08)',
                                        fontSize: '12px'
                                    }}
                                />
                                <Bar
                                    dataKey="count"
                                    fill={BAR_COLOR}
                                    radius={[6, 6, 0, 0]}
                                    maxBarSize={36}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
}