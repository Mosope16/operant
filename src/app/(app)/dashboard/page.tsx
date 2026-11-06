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
import { DashboardGreeting } from "@/components/dashboard/DashboardGreeting";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireModuleAccess("dashboard");
  const tenantId = user.tenantId;

  // Handle Technician specific dashboard
  if (user.role === "TECHNICIAN") {
    const techData = await getTechnicianDashboard(tenantId, user.id);
    
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <DashboardGreeting
            name={user.firstName || "Technician"}
            subtitle="Here is your workload for today."
          />
          <QuickActions role={user.role} />
        </div>

        <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-3">
          <div className="rounded-xl border bg-card text-card-foreground shadow-xs p-5 sm:p-6">
            <h3 className="tracking-tight text-xs sm:text-sm font-medium mb-1 sm:mb-2 text-muted-foreground">
              Assigned to You
            </h3>
            <div className="text-2xl sm:text-3xl font-bold">{techData.stats.assigned}</div>
          </div>
          <div className="rounded-xl border bg-card text-card-foreground shadow-xs p-5 sm:p-6">
            <h3 className="tracking-tight text-xs sm:text-sm font-medium mb-1 sm:mb-2 text-muted-foreground">
              Due Today
            </h3>
            <div className="text-2xl sm:text-3xl font-bold">{techData.stats.dueToday}</div>
          </div>
          <div className="rounded-xl border bg-card text-card-foreground shadow-xs p-5 sm:p-6">
            <h3 className="tracking-tight text-xs sm:text-sm font-medium mb-1 sm:mb-2 text-muted-foreground">
              Overdue
            </h3>
            <div className="text-2xl sm:text-3xl font-bold text-rose-500">{techData.stats.overdue}</div>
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <DashboardGreeting
          name={user.firstName || "Manager"}
          subtitle="Here's what's happening across your operations."
        />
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
        <div className="lg:col-span-1 md:col-span-2 lg:col-span-1">
          <RecentActivity logs={recentActivity} />
        </div>
      </div>
    </div>
  );
}
