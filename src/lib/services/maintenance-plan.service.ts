import { getTenantContext, requirePermission } from "./tenant.service";
import { MaintenancePlan, MaintenanceType } from "@prisma/client";
import { serializeDecimals } from "@/lib/serialization";

export interface MaintenancePlanFilters {
  assetId?: string;
  isActive?: boolean;
  statusFilter?: "ALL" | "OVERDUE" | "DUE_SOON" | "ON_SCHEDULE";
  search?: string;
  limit?: number;
  page?: number;
}

export class MaintenancePlanService {
  /**
   * Fetch preventive maintenance plans with calculated due statuses.
   */
  static async getMaintenancePlans(filters?: MaintenancePlanFilters) {
    const { db, tenantId } = await getTenantContext();

    const limit = filters?.limit || 100;
    const page = filters?.page || 1;
    const skip = (page - 1) * limit;

    const whereClause: any = { tenantId };

    if (filters?.assetId) whereClause.assetId = filters.assetId;
    if (filters?.isActive !== undefined) whereClause.isActive = filters.isActive;

    if (filters?.search) {
      whereClause.OR = [
        { title: { contains: filters.search, mode: "insensitive" } },
        { asset: { name: { contains: filters.search, mode: "insensitive" } } },
        { asset: { assetCode: { contains: filters.search, mode: "insensitive" } } },
      ];
    }

    const [plans, total] = await Promise.all([
      db.maintenancePlan.findMany({
        where: whereClause,
        include: {
          asset: {
            include: {
              location: true,
              category: true,
            },
          },
        },
        orderBy: [{ nextDueDate: "asc" }, { createdAt: "desc" }],
        take: limit,
        skip,
      }),
      db.maintenancePlan.count({ where: whereClause }),
    ]);

    const now = new Date();
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    let enrichedPlans = plans.map((plan) => {
      const nextDue = new Date(plan.nextDueDate);
      const isOverdue = plan.isActive && nextDue < now;
      const isDueSoon = plan.isActive && !isOverdue && nextDue <= sevenDaysFromNow;
      const daysUntilDue = Math.round((nextDue.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      return {
        ...plan,
        isOverdue,
        isDueSoon,
        daysUntilDue,
      };
    });

    if (filters?.statusFilter && filters.statusFilter !== "ALL") {
      if (filters.statusFilter === "OVERDUE") {
        enrichedPlans = enrichedPlans.filter((p) => p.isOverdue);
      } else if (filters.statusFilter === "DUE_SOON") {
        enrichedPlans = enrichedPlans.filter((p) => p.isDueSoon);
      } else if (filters.statusFilter === "ON_SCHEDULE") {
        enrichedPlans = enrichedPlans.filter((p) => !p.isOverdue && !p.isDueSoon);
      }
    }

    return {
      plans: serializeDecimals(enrichedPlans),
      total: filters?.statusFilter && filters.statusFilter !== "ALL" ? enrichedPlans.length : total,
      page,
      limit,
    };
  }

  /**
   * Summary stats for preventive maintenance KPI cards
   */
  static async getMaintenanceStats() {
    const { db, tenantId } = await getTenantContext();
    const now = new Date();
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const [allPlans, completedRecordsCount] = await Promise.all([
      db.maintenancePlan.findMany({
        where: { tenantId },
        select: {
          id: true,
          isActive: true,
          nextDueDate: true,
        },
      }),
      db.maintenanceRecord.count({
        where: { tenantId, maintenanceType: "PREVENTIVE" },
      }),
    ]);

    let activeCount = 0;
    let overdueCount = 0;
    let dueSoonCount = 0;

    for (const plan of allPlans) {
      if (plan.isActive) {
        activeCount++;
        const due = new Date(plan.nextDueDate);
        if (due < now) {
          overdueCount++;
        } else if (due <= sevenDaysFromNow) {
          dueSoonCount++;
        }
      }
    }

    const complianceRate =
      activeCount > 0 ? Math.round(((activeCount - overdueCount) / activeCount) * 100) : 100;

    return {
      totalPlans: allPlans.length,
      activePlans: activeCount,
      overdueCount,
      dueSoonCount,
      completedRecordsCount,
      complianceRate,
    };
  }

  /**
   * Create a recurring maintenance plan for an asset.
   * Restricted to Manager, Admin, Owner.
   */
  static async createMaintenancePlan(data: {
    assetId: string;
    title: string;
    frequencyDays: number;
    nextDueDate: Date;
    maintenanceType?: MaintenanceType;
  }): Promise<MaintenancePlan> {
    const { db, user, tenantId } = await getTenantContext();
    requirePermission(user, ["OWNER", "ADMIN", "MANAGER"]);

    if (!data.assetId || !data.title?.trim() || !data.frequencyDays) {
      throw new Error("Asset, title, and recurring frequency are required.");
    }

    const asset = await db.asset.findUnique({ where: { id: data.assetId } });
    if (!asset || asset.tenantId !== tenantId) {
      throw new Error("Selected asset not found in this workspace.");
    }

    return await db.$transaction(async (tx) => {
      const plan = await tx.maintenancePlan.create({
        data: {
          tenantId,
          assetId: data.assetId,
          title: data.title.trim(),
          frequencyDays: Math.max(1, Number(data.frequencyDays)),
          nextDueDate: data.nextDueDate,
          maintenanceType: data.maintenanceType || "PREVENTIVE",
          isActive: true,
        },
      });

      await tx.auditLog.create({
        data: {
          tenantId,
          userId: user.id,
          action: "CREATE_MAINTENANCE_PLAN",
          entity: "MAINTENANCE_PLAN",
          entityId: plan.id,
          newValue: JSON.stringify({
            title: plan.title,
            assetId: plan.assetId,
            frequencyDays: plan.frequencyDays,
            nextDueDate: plan.nextDueDate,
          }),
        },
      });

      return plan;
    });
  }

  /**
   * Toggle plan active/paused status
   */
  static async togglePlanStatus(planId: string, isActive: boolean) {
    const { db, user, tenantId } = await getTenantContext();
    requirePermission(user, ["OWNER", "ADMIN", "MANAGER"]);

    const plan = await db.maintenancePlan.findUnique({ where: { id: planId } });
    if (!plan || plan.tenantId !== tenantId) {
      throw new Error("Maintenance plan not found.");
    }

    return await db.maintenancePlan.update({
      where: { id: planId },
      data: { isActive },
    });
  }

  /**
   * Generate an active Work Order directly from a Preventive Maintenance Plan.
   * Updates plan.nextDueDate = nextDueDate + frequencyDays.
   */
  static async generateWorkOrderFromPlan(planId: string, technicianId?: string | null) {
    const { db, user, tenantId } = await getTenantContext();
    requirePermission(user, ["OWNER", "ADMIN", "MANAGER"]);

    const plan = await db.maintenancePlan.findFirst({
      where: { id: planId, tenantId },
      include: { asset: true },
    });

    if (!plan) {
      throw new Error("Maintenance plan not found.");
    }

    // DATA-03: Ensure inactive maintenance plans cannot generate work orders
    if (!plan.isActive) {
      throw new Error("Cannot generate work order from an inactive maintenance plan.");
    }

    if (technicianId) {
      const technician = await db.user.findFirst({
        where: { id: technicianId, tenantId },
        select: { id: true },
      });
      if (!technician) {
        throw new Error("Assigned technician not found in this workspace.");
      }
    }

    const workOrderNumber = `PM-${Math.floor(100000 + Math.random() * 900000)}`;

    return await db.$transaction(async (tx) => {
      // DATA-03: Prevent duplicate work order generation for the same schedule cycle
      const existingActiveWo = await tx.workOrder.findFirst({
        where: {
          tenantId,
          assetId: plan.assetId,
          maintenanceType: "PREVENTIVE",
          status: { in: ["OPEN", "ASSIGNED", "IN_PROGRESS", "ON_HOLD"] },
        },
      });

      if (existingActiveWo) {
        throw new Error(`An active work order (${existingActiveWo.workOrderNumber}) already exists for this scheduled cycle.`);
      }

      // 1. Create Work Order
      const workOrder = await tx.workOrder.create({
        data: {
          tenantId,
          workOrderNumber,
          title: `[PM] ${plan.title}`,
          description: `Scheduled preventive maintenance for ${plan.asset.name} (${plan.asset.assetCode}). Recurring cycle every ${plan.frequencyDays} days.`,
          assetId: plan.assetId,
          maintenanceType: "PREVENTIVE",
          priority: plan.nextDueDate < new Date() ? "HIGH" : "MEDIUM",
          dueDate: plan.nextDueDate,
          technicianId: technicianId || null,
          status: technicianId ? "ASSIGNED" : "OPEN",
        },
      });

      // 2. Advance plan's nextDueDate by frequencyDays atomically
      const nextDate = new Date(plan.nextDueDate);
      nextDate.setDate(nextDate.getDate() + plan.frequencyDays);

      const planUpdate = await tx.maintenancePlan.updateMany({
        where: {
          id: plan.id,
          tenantId,
          isActive: true,
          nextDueDate: plan.nextDueDate,
        },
        data: {
          lastPerformedAt: new Date(),
          nextDueDate: nextDate,
        },
      });

      if (planUpdate.count === 0) {
        throw new Error("Maintenance plan has already been advanced concurrently or deactivated.");
      }

      // 3. Audit Log
      await tx.auditLog.create({
        data: {
          tenantId,
          userId: user.id,
          action: "GENERATE_PM_WORK_ORDER",
          entity: "WORK_ORDER",
          entityId: workOrder.id,
          newValue: JSON.stringify({
            planId: plan.id,
            workOrderNumber: workOrder.workOrderNumber,
            nextDueDate: nextDate,
          }),
        },
      });

      return workOrder;
    });
  }
}

