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
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card className="bg-background border-border">
        <CardContent className="p-6">
          <div className="flex items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium text-muted-foreground uppercase">Total Assets</h3>
            <Package className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="text-3xl font-bold text-foreground">{metrics.total}</div>
        </CardContent>
      </Card>
      
      <Card className="bg-background border-border">
        <CardContent className="p-6">
          <div className="flex items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium text-muted-foreground uppercase">Operational</h3>
            <Activity className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="text-3xl font-bold text-foreground">{metrics.operational}</div>
          <p className="text-xs text-emerald-500 mt-1">{operationalPercent}% uptime target</p>
        </CardContent>
      </Card>
      
      <Card className="bg-background border-border">
        <CardContent className="p-6">
          <div className="flex items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium text-muted-foreground uppercase">Needs Attention</h3>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </div>
          <div className="text-3xl font-bold text-foreground">{metrics.needsAttention}</div>
          <p className="text-xs text-amber-500 mt-1">Faulty / Critical</p>
        </CardContent>
      </Card>
      
      <Card className="bg-background border-border">
        <CardContent className="p-6">
          <div className="flex items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium text-muted-foreground uppercase">Overdue Service</h3>
            <CalendarClock className="h-4 w-4 text-rose-500" />
          </div>
          <div className="text-3xl font-bold text-foreground">{metrics.overdue}</div>
          <p className="text-xs text-rose-500 mt-1">Maintenance due</p>
        </CardContent>
      </Card>
    </div>
  );
}
