import { requireModuleAccess } from "@/lib/auth/server-permissions";
import { MaintenancePlanService } from "@/lib/services/maintenance-plan.service";
import { MaintenanceClient } from "@/components/maintenance/MaintenanceClient";
import { getTenantDb } from "@/lib/db";
import { serializeDecimals } from "@/lib/serialization";

export default async function MaintenancePage() {
  const user = await requireModuleAccess("maintenance");
  const db = getTenantDb(user.tenantId);

  const [plansData, stats, assets, technicians] = await Promise.all([
    MaintenancePlanService.getMaintenancePlans(),
    MaintenancePlanService.getMaintenanceStats(),
    db.asset.findMany({
      where: { tenantId: user.tenantId },
      select: {
        id: true,
        name: true,
        assetCode: true,
      },
      orderBy: { name: "asc" },
    }),
    db.user.findMany({
      where: {
        tenantId: user.tenantId,
        status: "ACTIVE",
        role: { in: ["TECHNICIAN", "MANAGER", "ADMIN", "OWNER"] },
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
      },
      orderBy: { firstName: "asc" },
    }),
  ]);

  const canManage = ["OWNER", "ADMIN", "MANAGER"].includes(user.role);

  return (
    <div className="w-full">
      <MaintenanceClient
        initialPlans={plansData.plans}
        stats={stats}
        assets={serializeDecimals(assets)}
        technicians={technicians}
        canManage={canManage}
      />
    </div>
  );
}

