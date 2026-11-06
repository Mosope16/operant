import { requireModuleAccess } from "@/lib/auth/server-permissions";
import { 
  getDashboardStats, 
  getCriticalAssets, 
  getPriorityWorkOrders, 
  getInventoryAlerts, 
  getMaintenanceOverview, 
  getRecentActivity, 
  getTechnicianDashboard 
} from "@/lib/services/dashboard.service";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { KpiCards } from "@/components/dashboard/KpiCards";
import { CriticalAssets } from "@/components/dashboard/CriticalAssets";
import { PriorityWorkOrders } from "@/components/dashboard/PriorityWorkOrders";
import { MaintenanceOverview } from "@/components/dashboard/MaintenanceOverview";
import { InventoryAlerts } from "@/components/dashboard/InventoryAlerts";
import { RecentActivity } from "@/components/dashboard/RecentActivity";

export default async function DashboardPage() {
  const user = await requireModuleAccess("dashboard");
  const tenantId = user.tenantId;

  // Handle Technician specific dashboard
  if (user.role === "TECHNICIAN") {
    const techData = await getTechnicianDashboard(tenantId, user.id);
    
    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Good evening, {user.firstName || "Technician"}</h1>
            <p className="text-muted-foreground mt-1">Here is your workload for today.</p>
          </div>
          <QuickActions role={user.role} />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border bg-card text-card-foreground shadow p-6">
            <h3 className="tracking-tight text-sm font-medium mb-2">Assigned to You</h3>
            <div className="text-2xl font-bold">{techData.stats.assigned}</div>
          </div>
          <div className="rounded-xl border bg-card text-card-foreground shadow p-6">
            <h3 className="tracking-tight text-sm font-medium mb-2">Due Today</h3>
            <div className="text-2xl font-bold">{techData.stats.dueToday}</div>
          </div>
          <div className="rounded-xl border bg-card text-card-foreground shadow p-6">
            <h3 className="tracking-tight text-sm font-medium mb-2">Overdue</h3>
            <div className="text-2xl font-bold text-rose-500">{techData.stats.overdue}</div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <PriorityWorkOrders workOrders={techData.todaysWork} />
        </div>
      </div>
    );
  }

  // Admin / Manager Dashboard
  const [
    stats,
    criticalAssets,
    priorityWorkOrders,
    inventoryAlerts,
    maintenanceOverview,
    recentActivity
  ] = await Promise.all([
    getDashboardStats(tenantId),
    getCriticalAssets(tenantId),
    getPriorityWorkOrders(tenantId),
    getInventoryAlerts(tenantId),
    getMaintenanceOverview(tenantId),
    getRecentActivity(tenantId)
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Good evening, {user.firstName || "Manager"}</h1>
          <p className="text-muted-foreground mt-1">Here&apos;s what&apos;s happening across your operations.</p>
        </div>
        <QuickActions role={user.role} />
      </div>
      
      <KpiCards stats={stats} />

      <div className="grid gap-4 md:grid-cols-2">
        <CriticalAssets assets={criticalAssets} />
        <PriorityWorkOrders workOrders={priorityWorkOrders} />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <MaintenanceOverview overview={maintenanceOverview} />
        </div>
        <div className="lg:col-span-1">
          <InventoryAlerts items={inventoryAlerts} />
        </div>
        <div className="lg:col-span-1">
          <RecentActivity logs={recentActivity} />
        </div>
      </div>
    </div>
  );
}
