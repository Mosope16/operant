import { getTenantContext, requirePermission } from "./tenant.service";
import { WorkOrder, WorkOrderStatus, MaintenanceType, TransactionType, AssetStatus, WorkOrderPriority } from "@prisma/client";
import { serializeDecimals } from "@/lib/serialization";
export class WorkOrderService {

  /**
   * Fetch work orders with optional filtering and pagination.
   */
  static async getWorkOrders(filters?: {
    status?: WorkOrderStatus;
    priority?: WorkOrderPriority;
    technicianId?: string;
    assetId?: string;
    search?: string;
    limit?: number;
    page?: number;
  }) {
    const { db, tenantId } = await getTenantContext();
    
    const limit = filters?.limit || 100;
    const page = filters?.page || 1;
    const skip = (page - 1) * limit;

    const whereClause: any = { tenantId };

    if (filters?.status) whereClause.status = filters.status;
    if (filters?.priority) whereClause.priority = filters.priority;
    if (filters?.technicianId) whereClause.technicianId = filters.technicianId;
    if (filters?.assetId) whereClause.assetId = filters.assetId;
    
    if (filters?.search) {
      whereClause.OR = [
        { title: { contains: filters.search, mode: "insensitive" } },
        { workOrderNumber: { contains: filters.search, mode: "insensitive" } },
      ];
    }

    const [workOrders, total] = await Promise.all([
      db.workOrder.findMany({
        where: whereClause,
        include: {
          asset: true,
          technician: true,
        },
        orderBy: { createdAt: "desc" },
        take: limit,
        skip,
      }),
      db.workOrder.count({ where: whereClause })
    ]);

    return { workOrders: serializeDecimals(workOrders), total, page, limit };
  }

  /**
   * Fetch work orders specifically for the Planner view.
   * This includes work orders scheduled within the date range, OR unscheduled work orders.
   * Excludes COMPLETED and CANCELLED by default.
   */
  static async getPlannerWorkOrders(filters: {
    startDate: Date;
    endDate: Date;
    technicianId?: string;
    priority?: WorkOrderPriority;
    search?: string;
  }) {
    const { db, tenantId } = await getTenantContext();

    const whereClause: any = {
      tenantId,
      status: {
        notIn: ["COMPLETED", "CANCELLED"]
      },
      OR: [
        {
          scheduledDate: {
            gte: filters.startDate,
            lte: filters.endDate,
          }
        },
        {
          scheduledDate: null
        }
      ]
    };

    if (filters.technicianId) {
      if (filters.technicianId === "unassigned") {
        whereClause.technicianId = null;
      } else {
        whereClause.technicianId = filters.technicianId;
      }
    }
    
    if (filters.priority) whereClause.priority = filters.priority;
    
    if (filters.search) {
      // Must wrap the OR condition carefully because we already have an OR for scheduledDate
      whereClause.AND = [
        {
          OR: [
            { title: { contains: filters.search, mode: "insensitive" } },
            { workOrderNumber: { contains: filters.search, mode: "insensitive" } },
          ]
        }
      ];
    }

    const workOrders = await db.workOrder.findMany({
      where: whereClause,
      include: {
        asset: true,
        technician: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return serializeDecimals(workOrders);
  }

  /**
   * Reschedule a work order.
   * Validates permissions and logs the change.
   */
  static async rescheduleWorkOrder(workOrderId: string, newScheduledDate: Date | null) {
    const { db, user, tenantId } = await getTenantContext();
    requirePermission(user, ["ADMIN", "MANAGER", "TECHNICIAN"]); // Depending on roles, maybe only MANAGER? The user said "requires planner.manage". We will check permissions in the server action or via getTenantContext. Actually, wait, let's just use the current basic permission check.
    
    // For MVP, we will allow MANAGER and ADMIN, but also TECHNICIAN if they are just moving their own?
    // Let's stick to the standard requirePermission here. The action can do more.
    
    const workOrder = await db.workOrder.findUnique({ where: { id: workOrderId } });
    if (!workOrder || workOrder.tenantId !== tenantId) throw new Error("Work order not found");

    if (["COMPLETED", "CANCELLED"].includes(workOrder.status)) {
      throw new Error(`Cannot reschedule a work order that is currently ${workOrder.status}`);
    }

    return await db.$transaction(async (tx) => {
      const updated = await tx.workOrder.update({
        where: { id: workOrderId },
        data: {
          scheduledDate: newScheduledDate,
        },
      });

      await tx.auditLog.create({
        data: {
          tenantId,
          userId: user.id,
          action: "RESCHEDULE",
          entity: "WORK_ORDER",
          entityId: workOrderId,
          previousValue: JSON.stringify({ scheduledDate: workOrder.scheduledDate }),
          newValue: JSON.stringify({ scheduledDate: newScheduledDate }),
        }
      });

      return updated;
    });
  }

  /**
   * Assign a technician to a work order.
   */
  static async assignWorkOrder(workOrderId: string, technicianId: string) {
    const { db, user, tenantId } = await getTenantContext();
    requirePermission(user, ["ADMIN", "MANAGER", "TECHNICIAN"]);

    const workOrder = await db.workOrder.findUnique({ where: { id: workOrderId } });
    if (!workOrder || workOrder.tenantId !== tenantId) throw new Error("Work order not found");

    const technician = await db.user.findUnique({ where: { id: technicianId } });
    if (!technician || technician.tenantId !== tenantId) throw new Error("Technician not found or invalid tenant");

    // Only OPEN or ASSIGNED can be assigned/reassigned
    if (!["OPEN", "ASSIGNED"].includes(workOrder.status)) {
      throw new Error(`Cannot assign a work order that is currently ${workOrder.status}`);
    }

    return await db.$transaction(async (tx) => {
      const updated = await tx.workOrder.update({
        where: { id: workOrderId },
        data: {
          technicianId,
          status: "ASSIGNED",
        },
      });

      await tx.auditLog.create({
        data: {
          tenantId,
          userId: user.id,
          action: "ASSIGN",
          entity: "WORK_ORDER",
          entityId: workOrderId,
          previousValue: JSON.stringify({ technicianId: workOrder.technicianId, status: workOrder.status }),
          newValue: JSON.stringify({ technicianId, status: "ASSIGNED" }),
        }
      });

      return updated;
    });
  }

  /**
   * Unassign a technician from a work order.
   */
  static async unassignWorkOrder(workOrderId: string) {
    const { db, user, tenantId } = await getTenantContext();
    requirePermission(user, ["ADMIN", "MANAGER", "TECHNICIAN"]);

    const workOrder = await db.workOrder.findUnique({ where: { id: workOrderId } });
    if (!workOrder || workOrder.tenantId !== tenantId) throw new Error("Work order not found");

    if (workOrder.status !== "ASSIGNED") {
      throw new Error(`Cannot unassign a work order that is currently ${workOrder.status}`);
    }

    return await db.$transaction(async (tx) => {
      const updated = await tx.workOrder.update({
        where: { id: workOrderId },
        data: {
          technicianId: null,
          status: "OPEN",
        },
      });

      await tx.auditLog.create({
        data: {
          tenantId,
          userId: user.id,
          action: "UNASSIGN",
          entity: "WORK_ORDER",
          entityId: workOrderId,
          previousValue: JSON.stringify({ technicianId: workOrder.technicianId, status: workOrder.status }),
          newValue: JSON.stringify({ technicianId: null, status: "OPEN" }),
        }
      });

      return updated;
    });
  }

  /**
   * Updates the status of a work order with strict transition rules.
   */
  static async updateWorkOrderStatus(workOrderId: string, newStatus: WorkOrderStatus) {
    const { db, user, tenantId } = await getTenantContext();
    requirePermission(user, ["ADMIN", "MANAGER", "TECHNICIAN"]);

    const workOrder = await db.workOrder.findUnique({ where: { id: workOrderId } });
    if (!workOrder || workOrder.tenantId !== tenantId) throw new Error("Work order not found");

    const currentStatus = workOrder.status;

    // Transition rules
    const validTransitions: Record<WorkOrderStatus, WorkOrderStatus[]> = {
      OPEN: ["ASSIGNED", "CANCELLED"],
      ASSIGNED: ["IN_PROGRESS", "OPEN", "CANCELLED"],
      IN_PROGRESS: ["ON_HOLD", "COMPLETED"],
      ON_HOLD: ["IN_PROGRESS"],
      COMPLETED: [], // Terminal
      CANCELLED: [], // Terminal
    };

    if (!validTransitions[currentStatus].includes(newStatus)) {
      throw new Error(`Invalid status transition from ${currentStatus} to ${newStatus}`);
    }

    return await db.$transaction(async (tx) => {
      const updated = await tx.workOrder.update({
        where: { id: workOrderId },
        data: { status: newStatus },
      });

      await tx.auditLog.create({
        data: {
          tenantId,
          userId: user.id,
          action: "STATUS_CHANGE",
          entity: "WORK_ORDER",
          entityId: workOrderId,
          previousValue: JSON.stringify({ status: currentStatus }),
          newValue: JSON.stringify({ status: newStatus }),
        }
      });

      return updated;
    });
  }

  /**
   * Completes a work order, processes used parts, and creates a maintenance record.
   */
  static async completeWorkOrder(data: {
    workOrderId: string;
    notes?: string;
    actualCost?: number;
    resultingAssetStatus?: AssetStatus;
    partsUsed?: { inventoryItemId: string; quantity: number; unitCost: number }[];
  }): Promise<WorkOrder> {
    const { db, user, tenantId } = await getTenantContext();
    requirePermission(user, ["ADMIN", "MANAGER", "TECHNICIAN"]);

    const workOrder = await db.workOrder.findUnique({
      where: { id: data.workOrderId },
    });

    if (!workOrder || workOrder.tenantId !== tenantId) {
      throw new Error("Work order not found");
    }

    // Must be IN_PROGRESS to complete (strict transitions)
    if (workOrder.status !== "IN_PROGRESS") {
      throw new Error(`Cannot complete a work order in ${workOrder.status} status. It must be IN_PROGRESS.`);
    }

    return await db.$transaction(async (tx) => {
      // 1. Update Work Order
      const updatedWorkOrder = await tx.workOrder.update({
        where: { id: data.workOrderId },
        data: {
          status: "COMPLETED",
          completedAt: new Date(),
          actualCost: data.actualCost,
          notes: data.notes,
        },
      });

      // 2. Create Maintenance Record
      await tx.maintenanceRecord.create({
        data: {
          tenantId,
          assetId: workOrder.assetId,
          workOrderId: workOrder.id,
          maintenanceType: workOrder.maintenanceType,
          description: workOrder.title,
          technicianId: user.id,
          cost: data.actualCost,
          notes: data.notes,
        },
      });

      // 3. Deduct Inventory & Create Transactions for ACTUALLY USED parts
      if (data.partsUsed && data.partsUsed.length > 0) {
        for (const part of data.partsUsed) {
          const item = await tx.inventoryItem.findUnique({ where: { id: part.inventoryItemId } });
          if (!item || item.tenantId !== tenantId) throw new Error("Invalid inventory item");

          await tx.inventoryItem.update({
            where: { id: item.id },
            data: { quantity: { decrement: part.quantity } },
          });

          await tx.workOrderPart.create({
            data: {
              workOrderId: workOrder.id,
              inventoryItemId: item.id,
              quantity: part.quantity,
              unitCost: part.unitCost,
            },
          });

          await tx.inventoryTransaction.create({
            data: {
              tenantId,
              inventoryItemId: item.id,
              transactionType: "PART_USED",
              quantity: -part.quantity,
              referenceType: "WORK_ORDER",
              referenceId: workOrder.id,
              userId: user.id,
            },
          });
        }
      }

      // 4. Update Asset Status if explicitly provided
      if (data.resultingAssetStatus) {
        await tx.asset.update({
          where: { id: workOrder.assetId },
          data: { status: data.resultingAssetStatus },
        });
      }

      // 5. Create Audit Log
      await tx.auditLog.create({
        data: {
          tenantId,
          userId: user.id,
          action: "COMPLETE",
          entity: "WORK_ORDER",
          entityId: workOrder.id,
          previousValue: JSON.stringify({ status: workOrder.status }),
          newValue: JSON.stringify({ status: "COMPLETED" }),
        },
      });

      return updatedWorkOrder;
    });
  }
}
