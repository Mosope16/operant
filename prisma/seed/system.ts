import { PrismaClient } from '@prisma/client';

export async function seedSystem(prisma: PrismaClient, tenantId: string, users: Record<string, any>) {
  const admin = users['admin@operant.demo'];
  const manager = users['manager@operant.demo'];

  // 1. Notifications
  const notificationsCount = await prisma.notification.count({ where: { tenantId } });

  if (notificationsCount < 10) {
    const notifs = [
      { user: manager.id, title: 'Critical asset requires attention', message: 'Asset HVAC-002 has been marked as CRITICAL.', unread: true },
      { user: users['tech1@operant.demo'].id, title: 'Work order assigned to you', message: 'WO-0004 has been assigned to you.', unread: true },
      { user: manager.id, title: 'Inventory item below minimum level', message: 'Engine Oil is below minimum quantity.', unread: false },
      { user: manager.id, title: 'Maintenance plan is overdue', message: 'Generator oil change plan is overdue.', unread: true },
      { user: manager.id, title: 'New maintenance request submitted', message: 'Air conditioner in Engineering Workshop is not cooling.', unread: false },
      { user: admin.id, title: 'New User Registered', message: 'A new user has joined the workspace.', unread: false },
      { user: users['tech2@operant.demo'].id, title: 'Work order assigned to you', message: 'WO-0001 has been assigned to you.', unread: true },
      { user: users['staff@operant.demo'].id, title: 'Request Status Updated', message: 'Your request for HVAC-004 has been Approved.', unread: true },
      { user: manager.id, title: 'Inventory item out of stock', message: 'UPS Battery Pack is out of stock.', unread: true },
      { user: manager.id, title: 'Maintenance Plan Completed', message: 'Generator full service was completed.', unread: false },
    ];

    for (const n of notifs) {
      await prisma.notification.create({
        data: {
          tenantId,
          userId: n.user,
          title: n.title,
          message: n.message,
          read: !n.unread,
        }
      });
    }
  }

  // 2. Audit Logs
  const auditLogsCount = await prisma.auditLog.count({ where: { tenantId } });

  if (auditLogsCount < 10) {
    const logs = [
      { user: admin.id, action: 'ASSET_CREATED', entity: 'Asset', entityId: 'GEN-001' },
      { user: admin.id, action: 'ASSET_CREATED', entity: 'Asset', entityId: 'HVAC-001' },
      { user: manager.id, action: 'WORK_ORDER_CREATED', entity: 'WorkOrder', entityId: 'WO-0001' },
      { user: manager.id, action: 'WORK_ORDER_ASSIGNED', entity: 'WorkOrder', entityId: 'WO-0001' },
      { user: users['tech2@operant.demo'].id, action: 'WORK_ORDER_COMPLETED', entity: 'WorkOrder', entityId: 'WO-0012' },
      { user: users['tech1@operant.demo'].id, action: 'INVENTORY_ADJUSTED', entity: 'InventoryTransaction', entityId: 'TX-1' },
      { user: admin.id, action: 'USER_INVITED', entity: 'Invitation', entityId: 'INV-1' },
      { user: admin.id, action: 'TENANT_UPDATED', entity: 'Tenant', entityId: tenantId },
      { user: manager.id, action: 'MAINTENANCE_PLAN_CREATED', entity: 'MaintenancePlan', entityId: 'MP-1' },
      { user: users['staff@operant.demo'].id, action: 'REQUEST_SUBMITTED', entity: 'MaintenanceRequest', entityId: 'REQ-1' },
    ];

    for (const l of logs) {
      await prisma.auditLog.create({
        data: {
          tenantId,
          userId: l.user,
          action: l.action,
          entity: l.entity,
          entityId: l.entityId,
        }
      });
    }
  }
}
