import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {/* Total Assets */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Assets</CardTitle>
          <Activity className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.assets.total}</div>
          <p className="text-xs text-muted-foreground mt-1">
            <span className={assetOpRate >= 90 ? "text-emerald-500 font-medium" : "text-amber-500 font-medium"}>
              {assetOpRate}% operational
            </span>
          </p>
        </CardContent>
      </Card>

      {/* Active Work Orders */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Active Work Orders</CardTitle>
          <Briefcase className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.workOrders.active}</div>
          <p className="text-xs text-muted-foreground mt-1">
            {stats.workOrders.critical > 0 ? (
              <span className="text-rose-500 font-medium">{stats.workOrders.critical} critical</span>
            ) : (
              "No critical issues"
            )}
          </p>
        </CardContent>
      </Card>

      {/* Pending Requests */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
          <AlertCircle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.requests.pending}</div>
          <p className="text-xs text-muted-foreground mt-1">
            {stats.requests.highPriority > 0 ? (
              <span className="text-amber-500 font-medium">{stats.requests.highPriority} high priority</span>
            ) : (
              "All routine requests"
            )}
          </p>
        </CardContent>
      </Card>

      {/* Inventory Alerts */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Inventory Alerts</CardTitle>
          <Package className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.inventory.alerts + stats.inventory.outOfStock}</div>
          <p className="text-xs text-muted-foreground mt-1">
            {stats.inventory.outOfStock > 0 ? (
              <span className="text-rose-500 font-medium">{stats.inventory.outOfStock} out of stock</span>
            ) : (
              "Stock levels healthy"
            )}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
