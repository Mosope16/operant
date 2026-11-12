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

        <div className="grid gap-3.5 sm:gap-4 grid-cols-1 sm:grid-cols-3">
          <div className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-card/65 backdrop-blur-xl p-4 sm:p-5 shadow-xs hover:border-emerald-500/30 hover:bg-card/80 transition-all duration-200 group">
            <div className="pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full bg-emerald-500/[0.07] blur-2xl group-hover:bg-emerald-500/[0.14] transition-all" />
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Assigned to You
            </span>
            <div className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-foreground mt-2">
              {techData.stats.assigned}
            </div>
            <p className="text-[11px] font-mono text-emerald-400 mt-1">Active tasks</p>
          </div>

          <div className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-card/65 backdrop-blur-xl p-4 sm:p-5 shadow-xs hover:border-emerald-500/30 hover:bg-card/80 transition-all duration-200 group">
            <div className="pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full bg-emerald-500/[0.07] blur-2xl group-hover:bg-emerald-500/[0.14] transition-all" />
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Due Today
            </span>
            <div className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-foreground mt-2">
              {techData.stats.dueToday}
            </div>
            <p className="text-[11px] font-mono text-amber-400 mt-1">High priority</p>
          </div>

          <div className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-card/65 backdrop-blur-xl p-4 sm:p-5 shadow-xs hover:border-emerald-500/30 hover:bg-card/80 transition-all duration-200 group">
            <div className="pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full bg-rose-500/[0.07] blur-2xl group-hover:bg-rose-500/[0.14] transition-all" />
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Overdue
            </span>
            <div className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-rose-400 mt-2">
              {techData.stats.overdue}
            </div>
            <p className="text-[11px] font-mono text-rose-400 mt-1">Needs immediate resolution</p>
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
