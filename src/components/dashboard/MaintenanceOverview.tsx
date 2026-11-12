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
    <Card className="h-full border border-white/[0.08] bg-card/65 backdrop-blur-xl shadow-xs">
      <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-border/30">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <CalendarClock className="w-4 h-4" />
          </div>
          <CardTitle className="text-sm font-semibold tracking-tight text-foreground">Maintenance Overview</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="pt-3.5 space-y-5">
        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3 rounded-lg border border-white/[0.04] bg-white/[0.02]">
            <p className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider">This Week</p>
            <p className="text-xl font-bold font-mono text-foreground mt-0.5">{overview.scheduledThisWeek}</p>
          </div>
          <div className="p-3 rounded-lg border border-white/[0.04] bg-white/[0.02]">
            <p className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider">Completed</p>
            <p className="text-xl font-bold font-mono text-emerald-400 mt-0.5">{overview.completed}</p>
          </div>
          <div className="p-3 rounded-lg border border-white/[0.04] bg-white/[0.02]">
            <p className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider">Overdue</p>
            <p className="text-xl font-bold font-mono text-rose-400 mt-0.5">{overview.overdue}</p>
          </div>
          <div className="p-3 rounded-lg border border-white/[0.04] bg-white/[0.02]">
            <p className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider">Rate</p>
            <p className="text-xl font-bold font-mono text-foreground mt-0.5">{overview.completionRate}%</p>
          </div>
        </div>

        <div className="space-y-3 pt-1 border-t border-white/[0.04]">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Work Mix</span>
          
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground font-medium">Preventive</span>
              <span className="font-mono font-medium text-emerald-400">{overview.preventiveRate}%</span>
            </div>
            <div className="h-1.5 w-full bg-muted/40 rounded-full overflow-hidden">
              <div 
                className="h-full bg-emerald-500 rounded-full shadow-xs shadow-emerald-500/50 transition-all duration-500" 
                style={{ width: `${overview.preventiveRate}%` }}
              />
            </div>
          </div>
          
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground font-medium">Corrective</span>
              <span className="font-mono font-medium text-amber-400">{overview.correctiveRate}%</span>
            </div>
            <div className="h-1.5 w-full bg-muted/40 rounded-full overflow-hidden">
              <div 
                className="h-full bg-amber-500 rounded-full shadow-xs shadow-amber-500/50 transition-all duration-500" 
                style={{ width: `${overview.correctiveRate}%` }}
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
