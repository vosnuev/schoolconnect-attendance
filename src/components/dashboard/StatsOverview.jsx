import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";

const toneStyles = {
    blue: 'bg-blue-500/10 text-blue-600',
    purple: 'bg-purple-500/10 text-purple-600',
    emerald: 'bg-emerald-500/10 text-emerald-600',
    red: 'bg-red-500/10 text-red-600',
};

export default function StatsOverview({ title, value, icon: Icon, tone = 'blue', trend }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
        >
            <Card>
                <CardContent className="flex items-start justify-between gap-4 p-6">
                    <div className="min-w-0">
                        <p className="text-[13px] font-medium text-muted-foreground">{title}</p>
                        <p className="mt-2 font-heading text-[30px] font-semibold leading-none tracking-tight tabular-nums text-foreground">
                            {value}
                        </p>
                        <p className="mt-2 text-[12px] text-muted-foreground">{trend}</p>
                    </div>
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${toneStyles[tone] || toneStyles.blue}`}>
                        <Icon className="h-[18px] w-[18px]" />
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
}