import { getTenantDb } from "../db";
import { serializeDecimals } from "@/lib/serialization";

export async function getDashboardStats(tenantId: string) {
  const db = getTenantDb(tenantId);

  const [
    totalAssets,
    operationalAssets,
    maintenanceAssets,
    faultyAssets,
    criticalAssets,
    activeWorkOrders,
    criticalWorkOrders,
    pendingRequests,
    highPriorityRequests,
    allItems
  ] = await Promise.all([
    db.asset.count({ where: { tenantId } }),
    db.asset.count({ where: { tenantId, status: "OPERATIONAL" } }),
    db.asset.count({ where: { tenantId, status: "UNDER_MAINTENANCE" } }),
    db.asset.count({ where: { tenantId, status: "FAULTY" } }),
    db.asset.count({ where: { tenantId, status: "CRITICAL" } }),
    db.workOrder.count({
      where: { 
        tenantId,
        status: { in: ["OPEN", "ASSIGNED", "IN_PROGRESS", "ON_HOLD"] } 
      }
    }),
    db.workOrder.count({
      where: { 
        tenantId,
        status: { in: ["OPEN", "ASSIGNED", "IN_PROGRESS", "ON_HOLD"] },
        priority: "CRITICAL"
      }
    }),
    db.maintenanceRequest.count({
      where: { 
        tenantId,
        status: { in: ["SUBMITTED", "UNDER_REVIEW"] } 
      }
    }),
    db.maintenanceRequest.count({
      where: { 
        tenantId,
        status: { in: ["SUBMITTED", "UNDER_REVIEW"] },
        priority: { in: ["HIGH", "CRITICAL"] }
      }
    }),
    db.inventoryItem.findMany({
      where: { tenantId },
      select: {
        id: true,
        quantity: true,
        minimumQuantity: true,
      },
    })
  ]);

  const inventoryAlertsCount = allItems.filter(item => item.quantity <= item.minimumQuantity && item.quantity > 0).length;
  const outOfStockCount = allItems.filter(item => item.quantity <= 0).length;

  return {
    assets: {
      total: totalAssets,
      operational: operationalAssets,
      maintenance: maintenanceAssets,
      faulty: faultyAssets,
      critical: criticalAssets
    },
    workOrders: {
      active: activeWorkOrders,
      critical: criticalWorkOrders
    },
    requests: {
      pending: pendingRequests,
      highPriority: highPriorityRequests
    },
    inventory: {
      alerts: inventoryAlertsCount,
      outOfStock: outOfStockCount
    }
  };
}

export async function getCriticalAssets(tenantId: string) {
  const db = getTenantDb(tenantId);
  const assets = await db.asset.findMany({
    where: { status: { in: ["CRITICAL", "FAULTY"] } },
    include: { location: true },
    orderBy: [
      { status: 'asc' }, // CRITICAL comes before FAULTY alphabetically
      { updatedAt: 'desc' }
    ],
    take: 5
  });
  return serializeDecimals(assets);
}

export async function getPriorityWorkOrders(tenantId: string) {
  const db = getTenantDb(tenantId);
  const activeWOs = await db.workOrder.findMany({
    where: { 
      tenantId,
      status: { in: ["OPEN", "ASSIGNED", "IN_PROGRESS", "ON_HOLD"] } 
    },
    include: { 
      technician: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          role: true,
        }
      } 
    },
  });

  const priorityWeight = { CRITICAL: 1, HIGH: 2, MEDIUM: 3, LOW: 4 } as Record<string, number>;

  const sorted = activeWOs
    .map(wo => {
      const isOverdue = wo.dueDate && new Date() > wo.dueDate;
      return { ...wo, isOverdue };
    })
    .sort((a, b) => {
      if (a.priority !== b.priority) {
        return priorityWeight[a.priority] - priorityWeight[b.priority];
      }
      if (a.isOverdue && !b.isOverdue) return -1;
      if (!a.isOverdue && b.isOverdue) return 1;
      
      const aDue = a.dueDate?.getTime() || Infinity;
      const bDue = b.dueDate?.getTime() || Infinity;
      if (aDue !== bDue) return aDue - bDue;

      return b.createdAt.getTime() - a.createdAt.getTime();
    })
    .slice(0, 5);

  return serializeDecimals(sorted);
}

export async function getInventoryAlerts(tenantId: string) {
  const db = getTenantDb(tenantId);
  const allItems = await db.inventoryItem.findMany({
    where: { tenantId },
  });
  const filtered = allItems.filter(item => item.quantity <= item.minimumQuantity).slice(0, 5);
  return serializeDecimals(filtered);
}

export async function getMaintenanceOverview(tenantId: string) {
  const db = getTenantDb(tenantId);
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);
  endOfWeek.setHours(23, 59, 59, 999);

  const [
    scheduledThisWeek,
    completed,
    overdue,
    totalClosed,
    allWorkOrders,
    preventiveCount,
    correctiveCount
  ] = await Promise.all([
    db.workOrder.count({
      where: {
        tenantId,
        scheduledDate: { gte: startOfWeek, lte: endOfWeek }
      }
    }),
    db.workOrder.count({
      where: { 
        tenantId,
        status: "COMPLETED" 
      }
    }),
    db.workOrder.count({
      where: {
        tenantId,
        status: { notIn: ["COMPLETED", "CANCELLED"] },
        dueDate: { lt: new Date() }
      }
    }),
    db.workOrder.count({
      where: { 
        tenantId,
        status: { in: ["COMPLETED", "CANCELLED"] } 
      }
    }),
    db.workOrder.count({
      where: { tenantId }
    }),
    db.workOrder.count({ 
      where: { 
        tenantId,
        maintenanceType: "PREVENTIVE" 
      } 
    }),
    db.workOrder.count({ 
      where: { 
        tenantId,
        maintenanceType: "CORRECTIVE" 
      } 
    })
  ]);

  const completionRate = allWorkOrders > 0 ? Math.round((totalClosed / allWorkOrders) * 100) : 0;
  const totalTypes = preventiveCount + correctiveCount;
  
  const preventiveRate = totalTypes > 0 ? Math.round((preventiveCount / totalTypes) * 100) : 0;
  const correctiveRate = totalTypes > 0 ? Math.round((correctiveCount / totalTypes) * 100) : 0;

  return {
    scheduledThisWeek,
    completed,
    overdue,
    completionRate,
    preventiveRate,
    correctiveRate
  };
}

export async function getRecentActivity(tenantId: string) {
  const db = getTenantDb(tenantId);
  return db.auditLog.findMany({
    where: { tenantId },
    include: { 
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          role: true,
        }
      } 
    },
    orderBy: { createdAt: "desc" },
    take: 5
  });
}

export async function getTechnicianDashboard(tenantId: string, technicianId: string) {
  const db = getTenantDb(tenantId);
  
  const assigned = await db.workOrder.count({
    where: { 
      tenantId,
      technicianId, 
      status: { in: ["OPEN", "ASSIGNED", "IN_PROGRESS", "ON_HOLD"] } 
    }
  });

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);

  const dueToday = await db.workOrder.count({
    where: { 
      tenantId,
      technicianId, 
      status: { in: ["OPEN", "ASSIGNED", "IN_PROGRESS", "ON_HOLD"] },
      dueDate: { gte: startOfDay, lte: endOfDay }
    }
  });

  const overdue = await db.workOrder.count({
    where: { 
      tenantId,
      technicianId, 
      status: { in: ["OPEN", "ASSIGNED", "IN_PROGRESS", "ON_HOLD"] },
      dueDate: { lt: new Date() }
    }
  });

  const activeWOs = await db.workOrder.findMany({
    where: { 
      tenantId,
      technicianId, 
      status: { in: ["OPEN", "ASSIGNED", "IN_PROGRESS", "ON_HOLD"] } 
    },
    orderBy: [
      { priority: 'asc' }, 
    ],
  });

  const priorityWeight = { CRITICAL: 1, HIGH: 2, MEDIUM: 3, LOW: 4 } as Record<string, number>;

  const todaysWork = activeWOs
    .map(wo => {
      const isOverdue = wo.dueDate && new Date() > wo.dueDate;
      return { ...wo, isOverdue };
    })
    .sort((a, b) => {
      if (a.priority !== b.priority) {
        return priorityWeight[a.priority] - priorityWeight[b.priority];
      }
      if (a.isOverdue && !b.isOverdue) return -1;
      if (!a.isOverdue && b.isOverdue) return 1;
      
      const aDue = a.dueDate?.getTime() || Infinity;
      const bDue = b.dueDate?.getTime() || Infinity;
      if (aDue !== bDue) return aDue - bDue;

      return b.createdAt.getTime() - a.createdAt.getTime();
    })
    .slice(0, 5);

  return {
    stats: { assigned, dueToday, overdue },
    todaysWork: serializeDecimals(todaysWork)
  };
}
