import { getTenantContext, requirePermission } from "./tenant.service";
import { serializeDecimals } from "@/lib/serialization";

export interface AuditFilters {
  entity?: string;
  action?: string;
  userId?: string;
  search?: string;
  limit?: number;
  page?: number;
}

export class AuditService {
  /**
   * Fetch chronological audit log entries for the tenant.
   * Restricted to Manager, Admin, Owner.
   */
  static async getAuditLogs(filters?: AuditFilters) {
    const { db, user, tenantId } = await getTenantContext();
    requirePermission(user, ["OWNER", "ADMIN", "MANAGER"]);

    const limit = filters?.limit || 100;
    const page = filters?.page || 1;
    const skip = (page - 1) * limit;

    const whereClause: any = { tenantId };

    if (filters?.entity && filters.entity !== "ALL") {
      whereClause.entity = filters.entity;
    }

    if (filters?.action && filters.action !== "ALL") {
      whereClause.action = filters.action;
    }

    if (filters?.userId) {
      whereClause.userId = filters.userId;
    }

    if (filters?.search) {
      whereClause.OR = [
        { action: { contains: filters.search, mode: "insensitive" } },
        { entity: { contains: filters.search, mode: "insensitive" } },
        { entityId: { contains: filters.search, mode: "insensitive" } },
        { user: { firstName: { contains: filters.search, mode: "insensitive" } } },
        { user: { lastName: { contains: filters.search, mode: "insensitive" } } },
        { user: { email: { contains: filters.search, mode: "insensitive" } } },
      ];
    }

    const [logs, total] = await Promise.all([
      db.auditLog.findMany({
        where: whereClause,
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              role: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: limit,
        skip,
      }),
      db.auditLog.count({ where: whereClause }),
    ]);

    return { logs: serializeDecimals(logs), total, page, limit };
  }
}

