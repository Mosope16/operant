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
      {/* Total Assets */}
      <div className="group relative overflow-hidden rounded-xl border border-white/[0.08] bg-card/60 p-4 sm:p-5 backdrop-blur-md shadow-md transition-all duration-200 hover:border-white/[0.14] hover:bg-card/80">
        <div className="pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full bg-emerald-500/10 blur-2xl transition-opacity group-hover:opacity-100" />
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />
        
        <div className="flex items-center justify-between pb-2">
          <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Total Assets
          </span>
          <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-muted-foreground transition-colors group-hover:border-emerald-500/30 group-hover:text-emerald-400">
            <Package className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </div>
        </div>
        <div className="mt-1 flex items-baseline justify-between">
          <span className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-foreground">
            {metrics.total}
          </span>
          <span className="text-[10px] sm:text-xs font-mono text-muted-foreground">fleet total</span>
        </div>
      </div>
      
      {/* Operational */}
      <div className="group relative overflow-hidden rounded-xl border border-emerald-500/20 bg-card/60 p-4 sm:p-5 backdrop-blur-md shadow-md transition-all duration-200 hover:border-emerald-500/40 hover:bg-card/80">
        <div className="pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full bg-emerald-500/15 blur-2xl transition-opacity group-hover:opacity-100" />
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />
        
        <div className="flex items-center justify-between pb-2">
          <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Operational
          </span>
          <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
            <Activity className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </div>
        </div>
        <div className="mt-1 flex items-baseline justify-between">
          <span className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-foreground">
            {metrics.operational}
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
            {operationalPercent}% uptime
          </span>
        </div>
      </div>
      
      {/* Needs Attention */}
      <div className="group relative overflow-hidden rounded-xl border border-amber-500/20 bg-card/60 p-4 sm:p-5 backdrop-blur-md shadow-md transition-all duration-200 hover:border-amber-500/40 hover:bg-card/80">
        <div className="pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full bg-amber-500/15 blur-2xl transition-opacity group-hover:opacity-100" />
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-500/50 to-transparent" />
        
        <div className="flex items-center justify-between pb-2">
          <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-amber-400">
            Attention
          </span>
          <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-400">
            <AlertTriangle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </div>
        </div>
        <div className="mt-1 flex items-baseline justify-between">
          <span className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-foreground">
            {metrics.needsAttention}
          </span>
          <span className="inline-flex items-center text-[10px] sm:text-xs font-mono text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
            Faulty / Crit
          </span>
        </div>
      </div>
      
      {/* Overdue */}
      <div className="group relative overflow-hidden rounded-xl border border-rose-500/20 bg-card/60 p-4 sm:p-5 backdrop-blur-md shadow-md transition-all duration-200 hover:border-rose-500/40 hover:bg-card/80">
        <div className="pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full bg-rose-500/15 blur-2xl transition-opacity group-hover:opacity-100" />
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-rose-500/50 to-transparent" />
        
        <div className="flex items-center justify-between pb-2">
          <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-rose-400">
            Overdue
          </span>
          <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-400">
            <CalendarClock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </div>
        </div>
        <div className="mt-1 flex items-baseline justify-between">
          <span className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-foreground">
            {metrics.overdue}
          </span>
          <span className="inline-flex items-center text-[10px] sm:text-xs font-mono text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-500/20">
            Action needed
          </span>
        </div>
      </div>
    </div>
  );
}