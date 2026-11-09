import { getTenantContext, requirePermission } from "./tenant.service";
import { MaintenanceRequest, RequestStatus, WorkOrderPriority, MaintenanceType } from "@prisma/client";
import { serializeDecimals } from "@/lib/serialization";

export interface RequestFilters {
  status?: RequestStatus;
  priority?: WorkOrderPriority;
  assetId?: string;
  requesterId?: string;
  search?: string;
  limit?: number;
  page?: number;
}

export class RequestService {
  /**
   * Fetch maintenance requests with filtering, tenant isolation, and role awareness.
   * If the current user has the REQUESTER role, only their own requests are returned.
   */
  static async getRequests(filters?: RequestFilters) {
    const { db, user, tenantId } = await getTenantContext();

    const limit = filters?.limit || 100;
    const page = filters?.page || 1;
    const skip = (page - 1) * limit;

    const whereClause: any = { tenantId };

    // Role-based visibility: Requesters only see requests they created
    if (user.role === "REQUESTER") {
      whereClause.requesterId = user.id;
    } else if (filters?.requesterId) {
      whereClause.requesterId = filters.requesterId;
    }

    if (filters?.status) whereClause.status = filters.status;
    if (filters?.priority) whereClause.priority = filters.priority;
    if (filters?.assetId) whereClause.assetId = filters.assetId;

    if (filters?.search) {
      whereClause.OR = [
        { title: { contains: filters.search, mode: "insensitive" } },
        { problem: { contains: filters.search, mode: "insensitive" } },
        { location: { contains: filters.search, mode: "insensitive" } },
      ];
    }

    const [requests, total] = await Promise.all([
      db.maintenanceRequest.findMany({
        where: whereClause,
        include: {
          asset: {
            include: {
              location: true,
              category: true,
            },
          },
          requester: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              role: true,
            },
          },
          workOrder: {
            select: {
              id: true,
              workOrderNumber: true,
              status: true,
              technicianId: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: limit,
        skip,
      }),
      db.maintenanceRequest.count({ where: whereClause }),
    ]);

    return { requests: serializeDecimals(requests), total, page, limit };
  }

  /**
   * Get request statistics for dashboard & metrics counters
   */
  static async getRequestStats() {
    const { db, user, tenantId } = await getTenantContext();

    const whereBase: any = { tenantId };
    if (user.role === "REQUESTER") {
      whereBase.requesterId = user.id;
    }

    const [total, submitted, underReview, approved, converted, rejected] = await Promise.all([
      db.maintenanceRequest.count({ where: whereBase }),
      db.maintenanceRequest.count({ where: { ...whereBase, status: "SUBMITTED" } }),
      db.maintenanceRequest.count({ where: { ...whereBase, status: "UNDER_REVIEW" } }),
      db.maintenanceRequest.count({ where: { ...whereBase, status: "APPROVED" } }),
      db.maintenanceRequest.count({ where: { ...whereBase, status: "CONVERTED_TO_WORK_ORDER" } }),
      db.maintenanceRequest.count({ where: { ...whereBase, status: "REJECTED" } }),
    ]);

    return {
      total,
      submitted,
      underReview,
      approved,
      converted,
      rejected,
      pending: submitted + underReview,
    };
  }

  /**
   * Fetch single request by ID with tenant and role check.
   */
  static async getRequestById(requestId: string) {
    const { db, user, tenantId } = await getTenantContext();

    const request = await db.maintenanceRequest.findUnique({
      where: { id: requestId },
      include: {
        asset: {
          include: {
            location: true,
            category: true,
          },
        },
        requester: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
          },
        },
        workOrder: {
          include: {
            technician: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!request || request.tenantId !== tenantId) {
      throw new Error("Maintenance request not found");
    }

    // Requester can only view their own
    if (user.role === "REQUESTER" && request.requesterId !== user.id) {
      throw new Error("Unauthorized to view this request");
    }

    return serializeDecimals(request);
  }

  /**
   * Submit a new maintenance request.
   * Can be submitted by any role in the tenant (Requester, Technician, Manager, Admin).
   */
  static async createRequest(data: {
    title: string;
    problem: string;
    description?: string;
    assetId?: string;
    location?: string;
    priority?: WorkOrderPriority;
    imageUrl?: string;
  }): Promise<MaintenanceRequest> {
    const { db, user, tenantId } = await getTenantContext();

    if (!data.title?.trim() || !data.problem?.trim()) {
      throw new Error("Title and problem description are required.");
    }

    // Verify asset belongs to tenant if specified
    if (data.assetId) {
      const asset = await db.asset.findUnique({ where: { id: data.assetId } });
      if (!asset || asset.tenantId !== tenantId) {
        throw new Error("Invalid asset specified.");
      }
    }

    return await db.$transaction(async (tx) => {
      const request = await tx.maintenanceRequest.create({
        data: {
          tenantId,
          requesterId: user.id,
          title: data.title.trim(),
          problem: data.problem.trim(),
          description: data.description?.trim() || null,
          assetId: data.assetId || null,
          location: data.location?.trim() || null,
          priority: data.priority || "MEDIUM",
          imageUrl: data.imageUrl || null,
          status: "SUBMITTED",
        },
      });

      // Audit Log
      await tx.auditLog.create({
        data: {
          tenantId,
          userId: user.id,
          action: "CREATE_REQUEST",
          entity: "MAINTENANCE_REQUEST",
          entityId: request.id,
          newValue: JSON.stringify({
            title: request.title,
            priority: request.priority,
            assetId: request.assetId,
          }),
        },
      });

      return request;
    });
  }

  /**
   * Update request status (e.g. Under Review, Approved, Rejected).
   * Restricted to Manager, Admin, Owner.
   */
  static async updateRequestStatus(requestId: string, status: RequestStatus, notes?: string) {
    const { db, user, tenantId } = await getTenantContext();
    requirePermission(user, ["OWNER", "ADMIN", "MANAGER"]);

    const request = await db.maintenanceRequest.findUnique({
      where: { id: requestId },
    });

    if (!request || request.tenantId !== tenantId) {
      throw new Error("Maintenance request not found");
    }

    if (request.status === "CONVERTED_TO_WORK_ORDER") {
      throw new Error("Cannot alter status of a request already converted to a work order.");
    }

    return await db.$transaction(async (tx) => {
      const updated = await tx.maintenanceRequest.update({
        where: { id: requestId },
        data: { status },
      });

      // Notify Requester if approved or rejected
      if (status === "APPROVED" || status === "REJECTED") {
        await tx.notification.create({
          data: {
            tenantId,
            userId: request.requesterId,
            title: `Maintenance Request ${status === "APPROVED" ? "Approved" : "Rejected"}`,
            message: `Your request "${request.title}" was ${status.toLowerCase()}.${notes ? ` Note: ${notes}` : ""}`,
            linkUrl: `/requests`,
          },
        });
      }

      await tx.auditLog.create({
        data: {
          tenantId,
          userId: user.id,
          action: "UPDATE_REQUEST_STATUS",
          entity: "MAINTENANCE_REQUEST",
          entityId: requestId,
          previousValue: JSON.stringify({ status: request.status }),
          newValue: JSON.stringify({ status, notes }),
        },
      });

      return updated;
    });
  }

  /**
   * Atomic conversion: Converts an approved or submitted request into a live Work Order.
   * Links WorkOrder.requestId = request.id and transitions request status to CONVERTED_TO_WORK_ORDER.
   * Restricted to Manager, Admin, Owner.
   */
  static async convertToWorkOrder(data: {
    requestId: string;
    assetId?: string;
    priority?: WorkOrderPriority;
    dueDate?: Date | null;
    technicianId?: string | null;
    maintenanceType?: MaintenanceType;
    title?: string;
    description?: string;
  }) {
    const { db, user, tenantId } = await getTenantContext();
    requirePermission(user, ["OWNER", "ADMIN", "MANAGER"]);

    const request = await db.maintenanceRequest.findUnique({
      where: { id: data.requestId },
      include: { workOrder: true },
    });

    if (!request || request.tenantId !== tenantId) {
      throw new Error("Maintenance request not found.");
    }

    if (request.status === "CONVERTED_TO_WORK_ORDER" || request.workOrder) {
      throw new Error("This request has already been converted into a work order.");
    }

    // DATA-02: Prevent conversion of rejected or closed maintenance requests
    if (request.status === "REJECTED") {
      throw new Error("Cannot convert a rejected maintenance request into a work order.");
    }
    if (request.status === "CLOSED") {
      throw new Error("Cannot convert a closed maintenance request into a work order.");
    }
    if (!["SUBMITTED", "UNDER_REVIEW", "APPROVED"].includes(request.status)) {
      throw new Error(`Invalid request status "${request.status}" for work order conversion.`);
    }

    const resolvedAssetId = data.assetId || request.assetId;
    if (!resolvedAssetId) {
      throw new Error("An asset must be associated with the work order. Please select an asset.");
    }

    // Verify asset belongs to tenant
    const asset = await db.asset.findUnique({ where: { id: resolvedAssetId } });
    if (!asset || asset.tenantId !== tenantId) {
      throw new Error("Selected asset not found in this organization.");
    }

    // Verify technician if provided
    if (data.technicianId) {
      const technician = await db.user.findUnique({ where: { id: data.technicianId } });
      if (!technician || technician.tenantId !== tenantId) {
        throw new Error("Assigned technician not found in this organization.");
      }
    }

    const workOrderNumber = `WO-${Math.floor(100000 + Math.random() * 900000)}`;

    return await db.$transaction(async (tx) => {
      // 1. Create Work Order
      const workOrder = await tx.workOrder.create({
        data: {
          tenantId,
          workOrderNumber,
          title: data.title?.trim() || request.title,
          description: data.description?.trim() || request.description || request.problem,
          assetId: resolvedAssetId,
          requestId: request.id,
          priority: data.priority || request.priority || "MEDIUM",
          maintenanceType: data.maintenanceType || "CORRECTIVE",
          requesterId: request.requesterId,
          technicianId: data.technicianId || null,
          status: data.technicianId ? "ASSIGNED" : "OPEN",
          dueDate: data.dueDate || null,
        },
      });

      // 2. Update Request Status atomically
      const updateReq = await tx.maintenanceRequest.updateMany({
        where: {
          id: request.id,
          tenantId,
          status: { in: ["SUBMITTED", "UNDER_REVIEW", "APPROVED"] },
        },
        data: {
          status: "CONVERTED_TO_WORK_ORDER",
          assetId: resolvedAssetId, // Ensure asset is linked back to request
        },
      });

      if (updateReq.count === 0) {
        throw new Error("This request has already been converted or modified concurrently.");
      }

      // 3. Notify Requester
      await tx.notification.create({
        data: {
          tenantId,
          userId: request.requesterId,
          title: `Request Converted to Work Order (${workOrderNumber})`,
          message: `Your request "${request.title}" has been approved and converted to Work Order ${workOrderNumber}.`,
          linkUrl: `/work-orders/${workOrder.id}`,
        },
      });

      // 4. Notify Technician if assigned
      if (data.technicianId) {
        await tx.notification.create({
          data: {
            tenantId,
            userId: data.technicianId,
            title: `New Work Order Assigned (${workOrderNumber})`,
            message: `You have been assigned to Work Order "${workOrder.title}".`,
            linkUrl: `/work-orders/${workOrder.id}`,
          },
        });
      }

      // 5. Audit Log
      await tx.auditLog.create({
        data: {
          tenantId,
          userId: user.id,
          action: "CONVERT_REQUEST_TO_WORK_ORDER",
          entity: "MAINTENANCE_REQUEST",
          entityId: request.id,
          newValue: JSON.stringify({
            workOrderId: workOrder.id,
            workOrderNumber: workOrder.workOrderNumber,
            assignedTechnicianId: data.technicianId,
          }),
        },
      });

      return workOrder;
    });
  }
}

