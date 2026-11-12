import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { CalendarClock } from "lucide-react";

interface MaintenanceOverviewProps {
  overview: {
    scheduledThisWeek: number;
    completed: number;
    overdue: number;
    completionRate: number;
    preventiveRate: number;
    correctiveRate: number;
  };
}

export function MaintenanceOverview({ overview }: MaintenanceOverviewProps) {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 border-b border-border/60 dark:border-emerald-500/10">
        <div className="flex items-center gap-2">
          <div className="size-6 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center shrink-0">
            <CalendarClock className="size-3.5" />
          </div>
          <CardTitle className="text-sm sm:text-base font-semibold">Maintenance Overview</CardTitle>
        </div>
        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
          This Week
        </span>
      </CardHeader>
      <CardContent className="flex-1 p-4 sm:p-5 flex flex-col justify-between">
        {/* 2x2 Metric Grid */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 mb-5">
          <div className="p-3 rounded-lg bg-card/60 dark:bg-[#0f1714]/60 border border-border/60 dark:border-emerald-500/10">
            <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">Scheduled</p>
            <p className="text-xl sm:text-2xl font-bold tracking-tight text-foreground font-sans mt-0.5">
              {overview.scheduledThisWeek}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-card/60 dark:bg-[#0f1714]/60 border border-border/60 dark:border-emerald-500/10">
            <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">Completed</p>
            <p className="text-xl sm:text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400 font-sans mt-0.5">
              {overview.completed}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-card/60 dark:bg-[#0f1714]/60 border border-border/60 dark:border-emerald-500/10">
            <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">Overdue</p>
            <p className="text-xl sm:text-2xl font-bold tracking-tight text-rose-600 dark:text-rose-400 font-sans mt-0.5">
              {overview.overdue}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-card/60 dark:bg-[#0f1714]/60 border border-border/60 dark:border-emerald-500/10">
            <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">Completion</p>
            <p className="text-xl sm:text-2xl font-bold tracking-tight text-foreground font-sans mt-0.5">
              {overview.completionRate}%
            </p>
          </div>
        </div>

        {/* Breakdown Progress Bars */}
        <div className="space-y-3 pt-2 border-t border-border/60 dark:border-emerald-500/10">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-foreground">Preventive vs Corrective</span>
            <span className="text-[11px] text-muted-foreground font-mono">
              {overview.preventiveRate}% / {overview.correctiveRate}%
            </span>
          </div>

          <div className="space-y-2">
            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-muted-foreground">Preventive Maintenance</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {overview.preventiveRate}%
                </span>
              </div>
              <div className="h-2 w-full bg-muted/60 dark:bg-emerald-950/40 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.35)] transition-all duration-300"
                  style={{ width: `${Math.min(100, Math.max(0, overview.preventiveRate))}%` }}
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-muted-foreground">Corrective Repairs</span>
                <span className="font-semibold text-amber-600 dark:text-amber-400">
                  {overview.correctiveRate}%
                </span>
              </div>
              <div className="h-2 w-full bg-muted/60 dark:bg-emerald-950/40 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-600 to-amber-400 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, Math.max(0, overview.correctiveRate))}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
