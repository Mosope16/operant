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
  const assetOpRate =
    stats.assets.total > 0
      ? Math.round((stats.assets.operational / stats.assets.total) * 100)
      : 0;

  const totalInventoryAlerts = stats.inventory.alerts + stats.inventory.outOfStock;

  return (
    <div className="grid gap-3.5 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      {/* Total Assets */}
      <div className="relative overflow-hidden rounded-xl bg-card/85 dark:bg-[#0f1714]/90 border border-border/80 dark:border-emerald-500/15 p-4 sm:p-5 shadow-xs dark:shadow-[0_4px_20px_-2px_rgba(0,0,0,0.45)] transition-all duration-200 hover:dark:border-emerald-500/30 group">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent group-hover:via-emerald-400/50 transition-colors" />
        <div className="flex items-center justify-between">
          <span className="text-xs sm:text-sm font-medium text-muted-foreground">Total Assets</span>
          <div className="size-8.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 shadow-inner">
            <Activity className="size-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-sans">
            {stats.assets.total}
          </div>
          <div className="mt-2 flex items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                assetOpRate >= 90
                  ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                  : "bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400"
              }`}
            >
              <span
                className={`size-1.5 rounded-full ${
                  assetOpRate >= 90 ? "bg-emerald-500" : "bg-amber-500"
                }`}
              />
              {assetOpRate}% operational
            </span>
          </div>
        </div>
      </div>

      {/* Active Work Orders */}
      <div className="relative overflow-hidden rounded-xl bg-card/85 dark:bg-[#0f1714]/90 border border-border/80 dark:border-emerald-500/15 p-4 sm:p-5 shadow-xs dark:shadow-[0_4px_20px_-2px_rgba(0,0,0,0.45)] transition-all duration-200 hover:dark:border-emerald-500/30 group">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent group-hover:via-emerald-400/50 transition-colors" />
        <div className="flex items-center justify-between">
          <span className="text-xs sm:text-sm font-medium text-muted-foreground">Active Work Orders</span>
          <div className="size-8.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 shadow-inner">
            <Briefcase className="size-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-sans">
            {stats.workOrders.active}
          </div>
          <div className="mt-2 flex items-center gap-1.5">
            {stats.workOrders.critical > 0 ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400">
                <span className="size-1.5 rounded-full bg-rose-500 animate-pulse" />
                {stats.workOrders.critical} critical
              </span>
            ) : (
              <span className="text-xs text-muted-foreground">No critical issues</span>
            )}
          </div>
        </div>
      </div>

      {/* Pending Requests */}
      <div className="relative overflow-hidden rounded-xl bg-card/85 dark:bg-[#0f1714]/90 border border-border/80 dark:border-emerald-500/15 p-4 sm:p-5 shadow-xs dark:shadow-[0_4px_20px_-2px_rgba(0,0,0,0.45)] transition-all duration-200 hover:dark:border-emerald-500/30 group">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent group-hover:via-emerald-400/50 transition-colors" />
        <div className="flex items-center justify-between">
          <span className="text-xs sm:text-sm font-medium text-muted-foreground">Pending Requests</span>
          <div className="size-8.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 shadow-inner">
            <AlertCircle className="size-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-sans">
            {stats.requests.pending}
          </div>
          <div className="mt-2 flex items-center gap-1.5">
            {stats.requests.highPriority > 0 ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400">
                <span className="size-1.5 rounded-full bg-amber-500" />
                {stats.requests.highPriority} high priority
              </span>
            ) : (
              <span className="text-xs text-muted-foreground">All routine requests</span>
            )}
          </div>
        </div>
      </div>

      {/* Inventory Alerts */}
      <div className="relative overflow-hidden rounded-xl bg-card/85 dark:bg-[#0f1714]/90 border border-border/80 dark:border-emerald-500/15 p-4 sm:p-5 shadow-xs dark:shadow-[0_4px_20px_-2px_rgba(0,0,0,0.45)] transition-all duration-200 hover:dark:border-emerald-500/30 group">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent group-hover:via-emerald-400/50 transition-colors" />
        <div className="flex items-center justify-between">
          <span className="text-xs sm:text-sm font-medium text-muted-foreground">Inventory Alerts</span>
          <div className="size-8.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 shadow-inner">
            <Package className="size-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-sans">
            {totalInventoryAlerts}
          </div>
          <div className="mt-2 flex items-center gap-1.5">
            {stats.inventory.outOfStock > 0 ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400">
                <span className="size-1.5 rounded-full bg-rose-500" />
                {stats.inventory.outOfStock} out of stock
              </span>
            ) : totalInventoryAlerts > 0 ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400">
                {stats.inventory.alerts} low stock
              </span>
            ) : (
              <span className="text-xs text-muted-foreground">Stock levels healthy</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
