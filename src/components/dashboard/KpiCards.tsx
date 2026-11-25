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
      <div className="rounded-xl border border-border/70 bg-card/85 p-4 sm:p-5 transition-[border-color,background-color] duration-150 ease-[var(--ease-out)] hover:border-emerald-500/35">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-muted-foreground">Total Assets</span>
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
            <Activity className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-mono tabular-nums">
            {stats.assets.total}
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono tabular-nums font-medium ${
                assetOpRate >= 90
                  ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25"
                  : "bg-amber-500/15 text-amber-400 border border-amber-500/25"
              }`}
            >
              {assetOpRate}% operational
            </span>
          </p>
        </div>
      </div>

      {/* Active Work Orders */}
      <div className="rounded-xl border border-border/70 bg-card/85 p-4 sm:p-5 transition-[border-color,background-color] duration-150 ease-[var(--ease-out)] hover:border-emerald-500/35">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-muted-foreground">Active Work Orders</span>
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
            <Briefcase className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-mono tabular-nums">
            {stats.workOrders.active}
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            {stats.workOrders.critical > 0 ? (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono tabular-nums font-medium bg-rose-500/15 text-rose-400 border border-rose-500/25">
                {stats.workOrders.critical} critical
              </span>
            ) : (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono font-medium bg-emerald-500/10 text-emerald-400/90 border border-emerald-500/20">
                All routine
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Pending Requests */}
      <div className="rounded-xl border border-border/70 bg-card/85 p-4 sm:p-5 transition-[border-color,background-color] duration-150 ease-[var(--ease-out)] hover:border-emerald-500/35">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-muted-foreground">Pending Requests</span>
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
            <AlertCircle className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-mono tabular-nums">
            {stats.requests.pending}
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            {stats.requests.highPriority > 0 ? (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono tabular-nums font-medium bg-amber-500/15 text-amber-400 border border-amber-500/25">
                {stats.requests.highPriority} high priority
              </span>
            ) : (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono font-medium bg-emerald-500/10 text-emerald-400/90 border border-emerald-500/20">
                Routine requests
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Inventory Alerts */}
      <div className="rounded-xl border border-border/70 bg-card/85 p-4 sm:p-5 transition-[border-color,background-color] duration-150 ease-[var(--ease-out)] hover:border-emerald-500/35">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-muted-foreground">Inventory Alerts</span>
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
            <Package className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-mono tabular-nums">
            {totalInventoryAlerts}
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            {stats.inventory.outOfStock > 0 ? (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono tabular-nums font-medium bg-rose-500/15 text-rose-400 border border-rose-500/25">
                {stats.inventory.outOfStock} out of stock
              </span>
            ) : (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono font-medium bg-emerald-500/10 text-emerald-400/90 border border-emerald-500/20">
                Healthy stock
              </span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
