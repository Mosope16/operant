import { Activity, Briefcase, AlertCircle, Package } from "lucide-react";

interface KpiCardsProps {
  stats: {
    assets: {
      total: number;
      operational: number;
      maintenance: number;
      faulty: number;
      critical: number;
    };
    workOrders: {
      active: number;
      critical: number;
    };
    requests: {
      pending: number;
      highPriority: number;
    };
    inventory: {
      alerts: number;
      outOfStock: number;
    };
  };
}

export function KpiCards({ stats }: KpiCardsProps) {
  const assetOpRate = stats.assets.total > 0 
    ? Math.round((stats.assets.operational / stats.assets.total) * 100) 
    : 0;

  const totalInventoryAlerts = stats.inventory.alerts + stats.inventory.outOfStock;

  return (
    <div className="grid gap-3.5 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      {/* Total Assets */}
      <div className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-card/65 backdrop-blur-xl p-4 sm:p-5 shadow-xs hover:border-emerald-500/30 hover:bg-card/80 transition-all duration-200 group">
        <div className="pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full bg-emerald-500/[0.07] blur-2xl group-hover:bg-emerald-500/[0.14] transition-all" />
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total Assets</span>
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 group-hover:scale-105 transition-transform">
            <Activity className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-mono">
            {stats.assets.total}
          </div>
          <p className="text-xs text-muted-foreground mt-1.5 flex items-center gap-1.5">
            <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-medium ${
              assetOpRate >= 90
                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
            }`}>
              {assetOpRate}% operational
            </span>
          </p>
        </div>
      </div>

      {/* Active Work Orders */}
      <div className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-card/65 backdrop-blur-xl p-4 sm:p-5 shadow-xs hover:border-emerald-500/30 hover:bg-card/80 transition-all duration-200 group">
        <div className="pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full bg-emerald-500/[0.07] blur-2xl group-hover:bg-emerald-500/[0.14] transition-all" />
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Active Work Orders</span>
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 group-hover:scale-105 transition-transform">
            <Briefcase className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-mono">
            {stats.workOrders.active}
          </div>
          <p className="text-xs text-muted-foreground mt-1.5 flex items-center gap-1.5">
            {stats.workOrders.critical > 0 ? (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-rose-500/15 text-rose-400 border border-rose-500/30">
                {stats.workOrders.critical} critical
              </span>
            ) : (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-emerald-500/10 text-emerald-400/80 border border-emerald-500/20">
                All routine
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Pending Requests */}
      <div className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-card/65 backdrop-blur-xl p-4 sm:p-5 shadow-xs hover:border-emerald-500/30 hover:bg-card/80 transition-all duration-200 group">
        <div className="pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full bg-emerald-500/[0.07] blur-2xl group-hover:bg-emerald-500/[0.14] transition-all" />
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Pending Requests</span>
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 group-hover:scale-105 transition-transform">
            <AlertCircle className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-mono">
            {stats.requests.pending}
          </div>
          <p className="text-xs text-muted-foreground mt-1.5 flex items-center gap-1.5">
            {stats.requests.highPriority > 0 ? (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-amber-500/15 text-amber-400 border border-amber-500/30">
                {stats.requests.highPriority} high priority
              </span>
            ) : (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-emerald-500/10 text-emerald-400/80 border border-emerald-500/20">
                Routine requests
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Inventory Alerts */}
      <div className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-card/65 backdrop-blur-xl p-4 sm:p-5 shadow-xs hover:border-emerald-500/30 hover:bg-card/80 transition-all duration-200 group">
        <div className="pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full bg-emerald-500/[0.07] blur-2xl group-hover:bg-emerald-500/[0.14] transition-all" />
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Inventory Alerts</span>
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 group-hover:scale-105 transition-transform">
            <Package className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-mono">
            {totalInventoryAlerts}
          </div>
          <p className="text-xs text-muted-foreground mt-1.5 flex items-center gap-1.5">
            {stats.inventory.outOfStock > 0 ? (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-rose-500/15 text-rose-400 border border-rose-500/30">
                {stats.inventory.outOfStock} out of stock
              </span>
            ) : (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-emerald-500/10 text-emerald-400/80 border border-emerald-500/20">
                Healthy stock
              </span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
