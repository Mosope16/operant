import { requireModuleAccess } from "@/lib/auth/server-permissions";
import {
  getDashboardStats,
  getCriticalAssets,
  getPriorityWorkOrders,
  getInventoryAlerts,
  getMaintenanceOverview,
  getRecentActivity,
  getTechnicianDashboard,
} from "@/lib/services/dashboard.service";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { KpiCards } from "@/components/dashboard/KpiCards";
import { CriticalAssets } from "@/components/dashboard/CriticalAssets";
import { PriorityWorkOrders } from "@/components/dashboard/PriorityWorkOrders";
import { MaintenanceOverview } from "@/components/dashboard/MaintenanceOverview";
import { InventoryAlerts } from "@/components/dashboard/InventoryAlerts";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { DashboardGreeting } from "@/components/dashboard/DashboardGreeting";
import { Briefcase, CalendarClock, AlertTriangle } from "lucide-react";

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
            subtitle="Here is your active workload and assigned tasks for today."
          />
          <QuickActions role={user.role} />
        </div>

        {/* Technician KPI Cards */}
        <div className="grid gap-3.5 sm:gap-4 grid-cols-1 sm:grid-cols-3">
          <div className="relative overflow-hidden rounded-xl bg-card/85 dark:bg-[#0f1714]/90 border border-border/80 dark:border-emerald-500/15 p-4 sm:p-5 shadow-xs dark:shadow-[0_4px_20px_-2px_rgba(0,0,0,0.45)] transition-all duration-200 hover:dark:border-emerald-500/30 group">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent group-hover:via-emerald-400/50 transition-colors" />
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm font-medium text-muted-foreground">
                Assigned to You
              </span>
              <div className="size-8.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 shadow-inner">
                <Briefcase className="size-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-sans">
                {techData.stats.assigned}
              </div>
              <div className="mt-1.5 text-xs text-muted-foreground">Active work orders</div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-xl bg-card/85 dark:bg-[#0f1714]/90 border border-border/80 dark:border-emerald-500/15 p-4 sm:p-5 shadow-xs dark:shadow-[0_4px_20px_-2px_rgba(0,0,0,0.45)] transition-all duration-200 hover:dark:border-emerald-500/30 group">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent group-hover:via-emerald-400/50 transition-colors" />
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm font-medium text-muted-foreground">
                Due Today
              </span>
              <div className="size-8.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 shadow-inner">
                <CalendarClock className="size-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-sans">
                {techData.stats.dueToday}
              </div>
              <div className="mt-1.5 text-xs text-muted-foreground">Scheduled for completion</div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-xl bg-card/85 dark:bg-[#0f1714]/90 border border-border/80 dark:border-emerald-500/15 p-4 sm:p-5 shadow-xs dark:shadow-[0_4px_20px_-2px_rgba(0,0,0,0.45)] transition-all duration-200 hover:dark:border-emerald-500/30 group">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent group-hover:via-emerald-400/50 transition-colors" />
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm font-medium text-muted-foreground">
                Overdue
              </span>
              <div className="size-8.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center justify-center shrink-0 shadow-inner">
                <AlertTriangle className="size-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-bold tracking-tight text-rose-600 dark:text-rose-400 font-sans">
                {techData.stats.overdue}
              </div>
              <div className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400 font-medium">
                {techData.stats.overdue > 0 ? (
                  <>
                    <span className="size-1.5 rounded-full bg-rose-500 animate-pulse" />
                    Requires immediate dispatch
                  </>
                ) : (
                  "Schedule is up to date"
                )}
              </div>
            </div>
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
    recentActivity,
  ] = await Promise.all([
    getDashboardStats(tenantId),
    getCriticalAssets(tenantId),
    getPriorityWorkOrders(tenantId),
    getInventoryAlerts(tenantId),
    getMaintenanceOverview(tenantId),
    getRecentActivity(tenantId),
  ]);

  return (
    <div className="space-y-6">
      {/* Greeting and Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <DashboardGreeting
          name={user.firstName || "Manager"}
          subtitle="Here's what's happening across your operations today."
        />
        <QuickActions role={user.role} />
      </div>

      {/* Primary KPI Grid */}
      <KpiCards stats={stats} />

      {/* Critical Operations Layer */}
      <div className="grid gap-4 md:grid-cols-2">
        <CriticalAssets assets={criticalAssets} />
        <PriorityWorkOrders workOrders={priorityWorkOrders} />
      </div>

      {/* Analytics, Inventory & Audit Logs */}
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
