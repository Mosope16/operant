import { Card, CardContent } from "@/components/ui/card";
import { Package, Activity, AlertTriangle, CalendarClock } from "lucide-react";

interface AssetHealthSummaryProps {
  metrics: {
    total: number;
    operational: number;
    needsAttention: number;
    overdue: number;
  };
}

export function AssetHealthSummary({ metrics }: AssetHealthSummaryProps) {
  const operationalPercent = metrics.total > 0 ? Math.round((metrics.operational / metrics.total) * 100) : 0;
  
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <Card className="bg-background border-border">
        <CardContent className="p-3.5 sm:p-5">
          <div className="flex items-center justify-between space-y-0 pb-1.5 sm:pb-2">
            <h3 className="tracking-tight text-[11px] sm:text-xs font-medium text-muted-foreground uppercase truncate">Total Assets</h3>
            <Package className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground shrink-0" />
          </div>
          <div className="text-xl sm:text-3xl font-bold text-foreground">{metrics.total}</div>
        </CardContent>
      </Card>
      
      <Card className="bg-background border-border">
        <CardContent className="p-3.5 sm:p-5">
          <div className="flex items-center justify-between space-y-0 pb-1.5 sm:pb-2">
            <h3 className="tracking-tight text-[11px] sm:text-xs font-medium text-muted-foreground uppercase truncate">Operational</h3>
            <Activity className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-500 shrink-0" />
          </div>
          <div className="text-xl sm:text-3xl font-bold text-foreground">{metrics.operational}</div>
          <p className="text-[10px] sm:text-xs text-emerald-500 mt-0.5 sm:mt-1 truncate">{operationalPercent}% uptime</p>
        </CardContent>
      </Card>
      
      <Card className="bg-background border-border">
        <CardContent className="p-3.5 sm:p-5">
          <div className="flex items-center justify-between space-y-0 pb-1.5 sm:pb-2">
            <h3 className="tracking-tight text-[11px] sm:text-xs font-medium text-muted-foreground uppercase truncate">Attention</h3>
            <AlertTriangle className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-amber-500 shrink-0" />
          </div>
          <div className="text-xl sm:text-3xl font-bold text-foreground">{metrics.needsAttention}</div>
          <p className="text-[10px] sm:text-xs text-amber-500 mt-0.5 sm:mt-1 truncate">Faulty / Critical</p>
        </CardContent>
      </Card>
      
      <Card className="bg-background border-border">
        <CardContent className="p-3.5 sm:p-5">
          <div className="flex items-center justify-between space-y-0 pb-1.5 sm:pb-2">
            <h3 className="tracking-tight text-[11px] sm:text-xs font-medium text-muted-foreground uppercase truncate">Overdue</h3>
            <CalendarClock className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-rose-500 shrink-0" />
          </div>
          <div className="text-xl sm:text-3xl font-bold text-foreground">{metrics.overdue}</div>
          <p className="text-[10px] sm:text-xs text-rose-500 mt-0.5 sm:mt-1 truncate">Maintenance due</p>
        </CardContent>
      </Card>
    </div>
  );
}
