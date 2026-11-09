import test from "node:test";
import assert from "node:assert/strict";

import { __setTestSessionUser } from "../src/lib/auth/session";
import { __setTestPrismaClient } from "../src/lib/db";
import { getDashboardStats, getInventoryAlerts, getRecentActivity } from "../src/lib/services/dashboard.service";
import { createWorkOrder } from "../src/app/actions/work-orders";
import { toggleChecklistItem } from "../src/app/actions/checklists";
import { WorkOrderService } from "../src/lib/services/work-order.service";

// Define mock data store for multi-tenant isolation testing
function createMockStore() {
  const users = [
    {
      id: "user-a-admin",
      tenantId: "tenant-a",
      email: "alice@tenant-a.com",
      firstName: "Alice",
      lastName: "Admin",
      role: "ADMIN",
      status: "ACTIVE",
      permissions: ["work_orders.view", "work_orders.manage"],
      passwordHash: "super-secret-hash-a",
    },
    {
      id: "user-a-tech",
      tenantId: "tenant-a",
      email: "tom@tenant-a.com",
      firstName: "Tom",
      lastName: "Tech",
      role: "TECHNICIAN",
      status: "ACTIVE",
      permissions: ["work_orders.view", "work_orders.manage"],
      passwordHash: "super-secret-hash-tech-a",
    },
    {
      id: "user-a-req",
      tenantId: "tenant-a",
      email: "rachel@tenant-a.com",
      firstName: "Rachel",
      lastName: "Requester",
      role: "REQUESTER",
      status: "ACTIVE",
      permissions: ["requests.view"],
      passwordHash: "super-secret-hash-req-a",
    },
    {
      id: "user-b-tech",
      tenantId: "tenant-b",
      email: "bob@tenant-b.com",
      firstName: "Bob",
      lastName: "Builder",
      role: "TECHNICIAN",
      status: "ACTIVE",
      permissions: ["work_orders.view"],
      passwordHash: "super-secret-hash-b",
    },
  ];

  const assets = [
    {
      id: "asset-a1",
      tenantId: "tenant-a",
      name: "Chiller 01",
      assetCode: "AST-A001",
      status: "OPERATIONAL",
      purchaseCost: 5000,
      createdAt: new Date(),
    },
    {
      id: "asset-b1",
      tenantId: "tenant-b",
      name: "Boiler B1",
      assetCode: "AST-B001",
      status: "FAULTY",
      purchaseCost: 12000,
      createdAt: new Date(),
    },
  ];

  const inventoryItems = [
    {
      id: "item-a1",
      tenantId: "tenant-a",
      partNumber: "FLT-001",
      name: "Air Filter 20x20",
      quantity: 2,
      minimumQuantity: 5,
      unitCost: 15,
      createdAt: new Date(),
    },
    {
      id: "item-b1",
      tenantId: "tenant-b",
      partNumber: "VLV-999",
      name: "High Pressure Valve",
      quantity: 0,
      minimumQuantity: 10,
      unitCost: 250,
      createdAt: new Date(),
    },
  ];

  const auditLogs = [
    {
      id: "audit-a1",
      tenantId: "tenant-a",
      userId: "user-a-admin",
      action: "CREATE_ASSET",
      entity: "ASSET",
      entityId: "asset-a1",
      createdAt: new Date("2026-11-01T10:00:00Z"),
    },
    {
      id: "audit-b1",
      tenantId: "tenant-b",
      userId: "user-b-tech",
      action: "DELETE_ASSET",
      entity: "ASSET",
      entityId: "asset-b1",
      createdAt: new Date("2026-11-02T12:00:00Z"),
    },
  ];

  const workOrders = [
    {
      id: "wo-a1",
      tenantId: "tenant-a",
      workOrderNumber: "WO-100001",
      title: "Quarterly HVAC Filter Swap",
      description: "Replace filters on Chiller 01",
      assetId: "asset-a1",
      priority: "MEDIUM",
      maintenanceType: "PREVENTIVE",
      status: "OPEN",
      technicianId: "user-a-tech",
      scheduledDate: null,
      dueDate: new Date("2026-12-01"),
      createdAt: new Date(),
    },
    {
      id: "wo-b1",
      tenantId: "tenant-b",
      workOrderNumber: "WO-200001",
      title: "Boiler B1 Valve Inspection",
      description: "Inspect valve on Boiler B1",
      assetId: "asset-b1",
      priority: "HIGH",
      maintenanceType: "CORRECTIVE",
      status: "OPEN",
      technicianId: "user-b-tech",
      scheduledDate: null,
      dueDate: new Date("2026-11-15"),
      createdAt: new Date(),
    },
  ];

  const checklistItems = [
    {
      id: "chk-a1",
      workOrderId: "wo-a1",
      text: "Turn off unit power",
      isCompleted: false,
      completedAt: null,
      createdAt: new Date(),
    },
    {
      id: "chk-b1",
      workOrderId: "wo-b1",
      text: "Check pressure valve gauge",
      isCompleted: false,
      completedAt: null,
      createdAt: new Date(),
    },
  ];

  const maintenanceRequests = [
    {
      id: "req-a1",
      tenantId: "tenant-a",
      title: "Chiller noisy",
      problem: "Grinding noise in bearing",
      status: "SUBMITTED",
      priority: "MEDIUM",
      createdAt: new Date(),
    },
    {
      id: "req-b1",
      tenantId: "tenant-b",
      title: "Boiler leaking",
      problem: "Steam leak around gasket",
      status: "SUBMITTED",
      priority: "CRITICAL",
      createdAt: new Date(),
    },
  ];

  return {
    users,
    assets,
    inventoryItems,
    auditLogs,
    workOrders,
    checklistItems,
    maintenanceRequests,
  };
}

// Build a mock Prisma Client implementing tenant-aware query methods
function buildMockPrismaClient(store: ReturnType<typeof createMockStore>) {
  function matchFilter(record: any, where?: any): boolean {
    if (!where) return true;
    for (const [key, value] of Object.entries(where)) {
      if (value === undefined) continue;
      if (key === "tenantId" && record.tenantId !== value) return false;
      if (key === "id" && record.id !== value) return false;
      if (key === "status") {
        if (typeof value === "object" && value !== null && "in" in value) {
          if (!(value as any).in.includes(record.status)) return false;
        } else if (record.status !== value) {
          return false;
        }
      }
      if (key === "priority") {
        if (typeof value === "object" && value !== null && "in" in value) {
          if (!(value as any).in.includes(record.priority)) return false;
        } else if (record.priority !== value) {
          return false;
        }
      }
      if (key === "technicianId" && record.technicianId !== value) return false;
      if (key === "assetId" && record.assetId !== value) return false;
      if (key === "workOrderId" && record.workOrderId !== value) return false;
    }
    return true;
  }

  const mockDb = {
    user: {
      async findFirst({ where, select }: any) {
        const u = store.users.find((r) => matchFilter(r, where));
        if (!u) return null;
        if (select) {
          const res: any = {};
          for (const k of Object.keys(select)) {
            if (select[k]) res[k] = (u as any)[k];
          }
          return res;
        }
        return { ...u };
      },
      async findUnique({ where, select }: any) {
        return mockDb.user.findFirst({ where, select });
      },
      async findMany({ where, select }: any) {
        return store.users
          .filter((r) => matchFilter(r, where))
          .map((u) => {
            if (select) {
              const res: any = {};
              for (const k of Object.keys(select)) {
                if (select[k]) res[k] = (u as any)[k];
              }
              return res;
            }
            return { ...u };
          });
      },
    },

    asset: {
      async count({ where }: any = {}) {
        return store.assets.filter((r) => matchFilter(r, where)).length;
      },
      async findFirst({ where, select }: any) {
        const a = store.assets.find((r) => matchFilter(r, where));
        if (!a) return null;
        if (select) {
          const res: any = {};
          for (const k of Object.keys(select)) {
            if (select[k]) res[k] = (a as any)[k];
          }
          return res;
        }
        return { ...a };
      },
      async findMany({ where }: any = {}) {
        return store.assets.filter((r) => matchFilter(r, where)).map((a) => ({ ...a }));
      },
    },

    inventoryItem: {
      async findMany({ where }: any = {}) {
        return store.inventoryItems.filter((r) => matchFilter(r, where)).map((i) => ({ ...i }));
      },
      async findFirst({ where }: any) {
        const item = store.inventoryItems.find((r) => matchFilter(r, where));
        return item ? { ...item } : null;
      },
    },

    auditLog: {
      async findMany({ where, include }: any = {}) {
        const logs = store.auditLogs.filter((r) => matchFilter(r, where));
        return logs.map((log) => {
          let userRes: any = undefined;
          if (include?.user) {
            const u = store.users.find((user) => user.id === log.userId);
            if (u && include.user.select) {
              userRes = {};
              for (const k of Object.keys(include.user.select)) {
                if (include.user.select[k]) userRes[k] = (u as any)[k];
              }
            } else if (u) {
              userRes = { ...u };
            }
          }
          return { ...log, user: userRes };
        });
      },
    },

    workOrder: {
      async count({ where }: any = {}) {
        return store.workOrders.filter((r) => matchFilter(r, where)).length;
      },
      async findFirst({ where }: any) {
        const wo = store.workOrders.find((r) => matchFilter(r, where));
        return wo ? { ...wo } : null;
      },
      async findMany({ where, include }: any = {}) {
        const wos = store.workOrders.filter((r) => matchFilter(r, where));
        return wos.map((wo) => {
          let techRes: any = undefined;
          if (include?.technician && wo.technicianId) {
            const tech = store.users.find((u) => u.id === wo.technicianId);
            if (tech && include.technician.select) {
              techRes = {};
              for (const k of Object.keys(include.technician.select)) {
                if (include.technician.select[k]) techRes[k] = (tech as any)[k];
              }
            } else if (tech) {
              techRes = { ...tech };
            }
          }
          return { ...wo, technician: techRes };
        });
      },
      async create({ data }: any) {
        const newWo = {
          id: `wo-${Date.now()}-${Math.random().toString(36).substring(7)}`,
          tenantId: data.tenant.connect.id,
          workOrderNumber: data.workOrderNumber,
          title: data.title,
          description: data.description,
          assetId: data.asset.connect.id,
          priority: data.priority,
          maintenanceType: data.maintenanceType,
          technicianId: data.technician?.connect?.id || null,
          dueDate: data.dueDate,
          status: data.status,
          scheduledDate: null,
          createdAt: new Date(),
        };
        store.workOrders.push(newWo);
        return newWo;
      },
      async update({ where, data }: any) {
        const wo = store.workOrders.find((r) => r.id === where.id);
        if (!wo) throw new Error("Work order not found for update");
        Object.assign(wo, data);
        return { ...wo };
      },
    },

    workOrderChecklistItem: {
      async findFirst({ where, include }: any) {
        const item = store.checklistItems.find((chk) => {
          if (where.id && chk.id !== where.id) return false;
          if (where.workOrder?.tenantId) {
            const wo = store.workOrders.find((w) => w.id === chk.workOrderId);
            if (!wo || wo.tenantId !== where.workOrder.tenantId) return false;
          }
          return true;
        });

        if (!item) return null;

        let woRes: any = undefined;
        if (include?.workOrder) {
          const wo = store.workOrders.find((w) => w.id === item.workOrderId);
          if (wo && include.workOrder.select) {
            woRes = {};
            for (const k of Object.keys(include.workOrder.select)) {
              if (include.workOrder.select[k]) woRes[k] = (wo as any)[k];
            }
          } else if (wo) {
            woRes = { ...wo };
          }
        }

        return { ...item, workOrder: woRes };
      },
      async update({ where, data }: any) {
        const item = store.checklistItems.find((chk) => chk.id === where.id);
        if (!item) throw new Error("Checklist item not found for update");
        Object.assign(item, data);
        return { ...item };
      },
    },

    maintenanceRequest: {
      async count({ where }: any = {}) {
        return store.maintenanceRequests.filter((r) => matchFilter(r, where)).length;
      },
    },

    async $transaction(callback: any) {
      if (typeof callback === "function") {
        return callback(mockDb);
      }
      return callback;
    },

    getTenantDb(_tenantId: string) {
      return mockDb;
    },
  };

  return mockDb;
}

// ============================================================================
// PHASE 1 AUTOMATED TESTS
// ============================================================================

test("1. Tenant A cannot retrieve Tenant B's inventory", async () => {
  const store = createMockStore();
  const mockDb = buildMockPrismaClient(store);
  __setTestPrismaClient(mockDb);

  // Tenant A queries inventory alerts
  const alertsTenantA = await getInventoryAlerts("tenant-a");
  assert.equal(alertsTenantA.length, 1, "Tenant A should see exactly 1 alert for its own item");
  assert.equal(alertsTenantA[0].id, "item-a1");
  assert.equal(alertsTenantA[0].partNumber, "FLT-001");

  // Verify Tenant B's out-of-stock item is not leaked to Tenant A
  const containsTenantBItem = alertsTenantA.some((item: any) => item.id === "item-b1");
  assert.equal(containsTenantBItem, false, "Tenant B's inventory item must never leak to Tenant A");

  // Verify dashboard inventory summary for Tenant A
  const statsTenantA = await getDashboardStats("tenant-a");
  assert.equal(statsTenantA.inventory.alerts, 1, "Tenant A alert count should be 1");
  assert.equal(statsTenantA.inventory.outOfStock, 0, "Tenant A out of stock should be 0 (item-b1 is out of stock in Tenant B, not A)");
});

test("2. Tenant A cannot retrieve Tenant B's audit logs", async () => {
  const store = createMockStore();
  const mockDb = buildMockPrismaClient(store);
  __setTestPrismaClient(mockDb);

  // Tenant A queries recent activity
  const recentTenantA = await getRecentActivity("tenant-a");
  assert.equal(recentTenantA.length, 1, "Tenant A should see only its own audit log");
  assert.equal(recentTenantA[0].id, "audit-a1");
  assert.equal(recentTenantA[0].entityId, "asset-a1");

  // Ensure Tenant B's audit log is excluded
  const containsTenantBLog = recentTenantA.some((log: any) => log.id === "audit-b1");
  assert.equal(containsTenantBLog, false, "Tenant B's audit log must never leak to Tenant A");

  // Ensure user sensitive password hash is stripped
  assert.equal(recentTenantA[0].user?.firstName, "Alice");
  assert.equal((recentTenantA[0].user as any)?.passwordHash, undefined, "passwordHash must never be exposed");
});

test("3. Tenant A cannot assign Tenant B's technician to a work order", async () => {
  const store = createMockStore();
  const mockDb = buildMockPrismaClient(store);
  __setTestPrismaClient(mockDb);

  // Authenticate as Admin of Tenant A
  __setTestSessionUser(store.users[0] as any);

  // Attempt to create a work order in Tenant A assigning technician from Tenant B (user-b-tech)
  const formData = new FormData();
  formData.append("title", "Unauthorized Assignment Test");
  formData.append("assetId", "asset-a1"); // valid tenant-a asset
  formData.append("technicianId", "user-b-tech"); // foreign technician from tenant-b
  formData.append("priority", "HIGH");

  await assert.rejects(
    async () => {
      await createWorkOrder(formData);
    },
    {
      name: "Error",
      message: "Technician not found or does not belong to this organization.",
    },
    "Should reject cross-tenant technician assignment during work order creation"
  );

  // Attempt to assign Tenant B technician to Tenant A work order via service
  await assert.rejects(
    async () => {
      await WorkOrderService.assignWorkOrder("wo-a1", "user-b-tech");
    },
    {
      name: "Error",
      message: "Technician not found or invalid tenant",
    },
    "WorkOrderService.assignWorkOrder must reject foreign technician"
  );
});

test("4. Tenant A cannot attach Tenant B's asset to a work order", async () => {
  const store = createMockStore();
  const mockDb = buildMockPrismaClient(store);
  __setTestPrismaClient(mockDb);

  // Authenticate as Admin of Tenant A
  __setTestSessionUser(store.users[0] as any);

  // Attempt to create a work order in Tenant A referencing Tenant B's asset (asset-b1)
  const formData = new FormData();
  formData.append("title", "Unauthorized Asset Attachment Test");
  formData.append("assetId", "asset-b1"); // foreign asset from tenant-b
  formData.append("technicianId", "unassigned");
  formData.append("priority", "LOW");

  await assert.rejects(
    async () => {
      await createWorkOrder(formData);
    },
    {
      name: "Error",
      message: "Asset not found or does not belong to this organization.",
    },
    "Should reject cross-tenant asset attachment during work order creation"
  );
});

test("5. An unauthenticated request cannot modify a checklist item", async () => {
  const store = createMockStore();
  const mockDb = buildMockPrismaClient(store);
  __setTestPrismaClient(mockDb);

  // Clear session to simulate unauthenticated caller
  __setTestSessionUser(null);

  await assert.rejects(
    async () => {
      await toggleChecklistItem("chk-a1", true);
    },
    {
      name: "Error",
      message: "Unauthorized: Active session required.",
    },
    "Unauthenticated request must be rejected"
  );

  // Verify item in store was NOT modified
  const item = store.checklistItems.find((c) => c.id === "chk-a1");
  assert.equal(item?.isCompleted, false, "Checklist item must remain unchanged after rejected request");
});

test("6. A user cannot modify a checklist belonging to another tenant", async () => {
  const store = createMockStore();
  const mockDb = buildMockPrismaClient(store);
  __setTestPrismaClient(mockDb);

  // Authenticate as Technician in Tenant A
  __setTestSessionUser(store.users[1] as any); // Tom Tech in tenant-a

  // Attempt to toggle checklist item belonging to Tenant B's work order (chk-b1)
  await assert.rejects(
    async () => {
      await toggleChecklistItem("chk-b1", true);
    },
    {
      name: "Error",
      message: "Checklist item not found or unauthorized.",
    },
    "Cross-tenant checklist modification must be rejected"
  );

  // Verify item in Tenant B was NOT modified
  const itemB = store.checklistItems.find((c) => c.id === "chk-b1");
  assert.equal(itemB?.isCompleted, false, "Tenant B's checklist item must remain unchanged");
});

test("7. Legitimate same-tenant operations continue to work", async () => {
  const store = createMockStore();
  const mockDb = buildMockPrismaClient(store);
  __setTestPrismaClient(mockDb);

  // 1. Authenticate as Admin of Tenant A and create a valid same-tenant work order
  __setTestSessionUser(store.users[0] as any);

  const formData = new FormData();
  formData.append("title", "Legitimate Filter Swap");
  formData.append("assetId", "asset-a1");
  formData.append("technicianId", "user-a-tech");
  formData.append("priority", "HIGH");

  const result = await createWorkOrder(formData);
  assert.equal(result.success, true, "Valid same-tenant work order creation should succeed");
  assert.ok(result.workOrderId);

  // 2. Authenticate as Technician of Tenant A and toggle its own checklist item
  __setTestSessionUser(store.users[1] as any); // Tom Tech

  const checkResult = await toggleChecklistItem("chk-a1", true);
  assert.equal(checkResult.success, true, "Same-tenant checklist toggle should succeed");

  const itemA = store.checklistItems.find((c) => c.id === "chk-a1");
  assert.equal(itemA?.isCompleted, true, "Checklist item should be marked as completed");
  assert.ok(itemA?.completedAt, "completedAt timestamp should be populated");

  // 3. Requesters are blocked from modifying checklists
  __setTestSessionUser(store.users[2] as any); // Rachel Requester
  await assert.rejects(
    async () => {
      await toggleChecklistItem("chk-a1", false);
    },
    {
      name: "Error",
      message: "Forbidden: Requesters are not permitted to modify work order checklists.",
    },
    "Requesters must be forbidden from executing work orders/checklists"
  );
});
