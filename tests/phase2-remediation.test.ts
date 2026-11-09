import test from "node:test";
import assert from "node:assert/strict";

import { __setTestSessionUser } from "../src/lib/auth/session";
import { __setTestPrismaClient } from "../src/lib/db";
import { hasPermission } from "../src/lib/auth/permissions";
import { createAsset, bulkImportAssetsAction, deleteAssetDocumentAction } from "../src/app/actions/assets";
import { createWorkOrder } from "../src/app/actions/work-orders";
import { WorkOrderService } from "../src/lib/services/work-order.service";
import { InventoryService } from "../src/lib/services/inventory.service";
import { RequestService } from "../src/lib/services/request.service";
import { MaintenancePlanService } from "../src/lib/services/maintenance-plan.service";

function createMockStore() {
  const users: any[] = [
    {
      id: "user-owner",
      tenantId: "tenant-a",
      email: "owner@tenant-a.com",
      firstName: "Oscar",
      lastName: "Owner",
      role: "OWNER",
      status: "ACTIVE",
      permissions: [],
      passwordHash: "hash-owner",
    },
    {
      id: "user-admin",
      tenantId: "tenant-a",
      email: "admin@tenant-a.com",
      firstName: "Alice",
      lastName: "Admin",
      role: "ADMIN",
      status: "ACTIVE",
      permissions: ["assets.view", "assets.manage", "work_orders.view", "work_orders.manage"],
      passwordHash: "hash-admin",
    },
    {
      id: "user-manager",
      tenantId: "tenant-a",
      email: "mary@tenant-a.com",
      firstName: "Mary",
      lastName: "Manager",
      role: "MANAGER",
      status: "ACTIVE",
      permissions: ["assets.view", "assets.manage", "work_orders.view", "work_orders.manage", "requests.view", "requests.manage"],
      passwordHash: "hash-mgr",
    },
    {
      id: "user-tech-1",
      tenantId: "tenant-a",
      email: "tim@tenant-a.com",
      firstName: "Tim",
      lastName: "Tech",
      role: "TECHNICIAN",
      status: "ACTIVE",
      permissions: ["work_orders.view", "work_orders.manage", "assets.view"],
      passwordHash: "hash-tech-1",
    },
    {
      id: "user-tech-2",
      tenantId: "tenant-a",
      email: "toby@tenant-a.com",
      firstName: "Toby",
      lastName: "TechTwo",
      role: "TECHNICIAN",
      status: "ACTIVE",
      permissions: ["work_orders.view", "work_orders.manage", "assets.view"],
      passwordHash: "hash-tech-2",
    },
    {
      id: "user-requester",
      tenantId: "tenant-a",
      email: "rick@tenant-a.com",
      firstName: "Rick",
      lastName: "Requester",
      role: "REQUESTER",
      status: "ACTIVE",
      permissions: ["requests.view"],
      passwordHash: "hash-req",
    },
  ];

  const assets: any[] = [
    {
      id: "asset-1",
      tenantId: "tenant-a",
      name: "Air Compressor 01",
      assetCode: "AST-AC01",
      status: "OPERATIONAL",
      categoryId: "cat-1",
      departmentId: null,
      locationId: null,
      createdAt: new Date(),
    },
  ];

  const assetCategories: any[] = [
    { id: "cat-1", tenantId: "tenant-a", name: "Mechanical" },
  ];

  const assetDocuments: any[] = [
    {
      id: "doc-1",
      assetId: "asset-1",
      name: "manual.pdf",
      documentUrl: "https://blob.vercel-storage.com/manual-1.pdf",
      mimeType: "application/pdf",
      size: 1024,
      createdAt: new Date(),
    },
  ];

  const inventoryItems: any[] = [
    {
      id: "item-oil",
      tenantId: "tenant-a",
      partNumber: "OIL-5W30",
      name: "Synthetic Oil 5W-30",
      quantity: 5,
      minimumQuantity: 2,
      unitCost: 20,
      createdAt: new Date(),
    },
  ];

  const inventoryTransactions: any[] = [];
  const workOrderParts: any[] = [];
  const auditLogs: any[] = [];
  const notifications: any[] = [];

  const workOrders: any[] = [
    {
      id: "wo-assigned-to-tech1",
      tenantId: "tenant-a",
      workOrderNumber: "WO-100001",
      title: "Repair Valve",
      description: "Replace gasket and valve",
      assetId: "asset-1",
      priority: "HIGH",
      maintenanceType: "CORRECTIVE",
      status: "IN_PROGRESS",
      technicianId: "user-tech-1",
      scheduledDate: null,
      dueDate: new Date(Date.now() + 86400000),
      createdAt: new Date(),
    },
    {
      id: "wo-assigned-to-tech2",
      tenantId: "tenant-a",
      workOrderNumber: "WO-100002",
      title: "Inspect Wiring",
      description: "Check circuit breakers",
      assetId: "asset-1",
      priority: "MEDIUM",
      maintenanceType: "CORRECTIVE",
      status: "IN_PROGRESS",
      technicianId: "user-tech-2",
      scheduledDate: null,
      dueDate: new Date(Date.now() + 86400000),
      createdAt: new Date(),
    },
    {
      id: "wo-open",
      tenantId: "tenant-a",
      workOrderNumber: "WO-100003",
      title: "Clean Filter",
      description: "Filter replacement",
      assetId: "asset-1",
      priority: "LOW",
      maintenanceType: "CORRECTIVE",
      status: "OPEN",
      technicianId: null,
      scheduledDate: null,
      dueDate: new Date(Date.now() + 86400000),
      createdAt: new Date(),
    },
  ];

  const maintenanceRequests: any[] = [
    {
      id: "req-rejected",
      tenantId: "tenant-a",
      title: "Office chair squeaking",
      problem: "Chair squeaks loudly",
      description: null,
      assetId: "asset-1",
      requesterId: "user-requester",
      status: "REJECTED",
      priority: "LOW",
      workOrder: null,
      createdAt: new Date(),
    },
    {
      id: "req-submitted",
      tenantId: "tenant-a",
      title: "Compressor leak",
      problem: "Oil dripping from seal",
      description: "Needs replacement gasket",
      assetId: "asset-1",
      requesterId: "user-requester",
      status: "SUBMITTED",
      priority: "HIGH",
      workOrder: null,
      createdAt: new Date(),
    },
  ];

  const maintenancePlans: any[] = [
    {
      id: "plan-active",
      tenantId: "tenant-a",
      assetId: "asset-1",
      title: "Monthly Compressor Servicing",
      frequencyDays: 30,
      nextDueDate: new Date("2026-11-15T00:00:00Z"),
      isActive: true,
      createdAt: new Date(),
      asset: assets[0],
    },
    {
      id: "plan-inactive",
      tenantId: "tenant-a",
      assetId: "asset-1",
      title: "Decommissioned Line Inspection",
      frequencyDays: 14,
      nextDueDate: new Date("2026-11-20T00:00:00Z"),
      isActive: false,
      createdAt: new Date(),
      asset: assets[0],
    },
  ];

  return {
    users,
    assets,
    assetCategories,
    assetDocuments,
    inventoryItems,
    inventoryTransactions,
    workOrderParts,
    auditLogs,
    notifications,
    workOrders,
    maintenanceRequests,
    maintenancePlans,
  };
}

function buildMockPrisma(store: ReturnType<typeof createMockStore>) {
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
      if (key === "isActive" && record.isActive !== value) return false;
      if (key === "nextDueDate") {
        if (value instanceof Date && record.nextDueDate instanceof Date) {
          if (value.getTime() !== record.nextDueDate.getTime()) return false;
        }
      }
      if (key === "dueDate") {
        if (value instanceof Date && record.dueDate instanceof Date) {
          if (value.getTime() !== record.dueDate.getTime()) return false;
        }
      }
      if (key === "maintenanceType" && record.maintenanceType !== value) return false;
      if (key === "technicianId" && record.technicianId !== value) return false;
      if (key === "assetId" && record.assetId !== value) return false;
      if (key === "partNumber" && record.partNumber !== value) return false;
      if (key === "asset" && typeof value === "object" && value !== null) {
        const assetRec = store.assets.find((a) => a.id === record.assetId);
        if (!assetRec || !matchFilter(assetRec, value)) return false;
      }
    }
    return true;
  }

  const mockDb: any = {
    user: {
      async findFirst({ where, select }: any) {
        const u = store.users.find((r) => matchFilter(r, where));
        if (!u) return null;
        if (select) {
          const res: any = {};
          for (const k of Object.keys(select)) if (select[k]) res[k] = u[k];
          return res;
        }
        return { ...u };
      },
      async findUnique({ where, select }: any) {
        return mockDb.user.findFirst({ where, select });
      },
      async findMany({ where }: any = {}) {
        return store.users.filter((r) => matchFilter(r, where)).map((u) => ({ ...u }));
      },
    },

    assetCategory: {
      async findFirst({ where }: any) {
        const c = store.assetCategories.find((r) => matchFilter(r, where));
        return c ? { ...c } : null;
      },
    },

    department: {
      async findFirst() {
        return null;
      },
    },

    location: {
      async findFirst() {
        return null;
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
          for (const k of Object.keys(select)) if (select[k]) res[k] = a[k];
          return res;
        }
        return { ...a };
      },
      async findUnique({ where }: any) {
        return mockDb.asset.findFirst({ where });
      },
      async findMany({ where }: any = {}) {
        return store.assets.filter((r) => matchFilter(r, where)).map((a) => ({ ...a }));
      },
      async create({ data }: any) {
        const newAsset = { id: `asset-${Date.now()}`, ...data, createdAt: new Date() };
        store.assets.push(newAsset);
        return newAsset;
      },
      async update({ where, data }: any) {
        const a = store.assets.find((r) => r.id === where.id);
        if (!a) throw new Error("Asset not found");
        Object.assign(a, data);
        return { ...a };
      },
    },

    assetDocument: {
      async findFirst({ where, select }: any) {
        const d = store.assetDocuments.find((r) => matchFilter(r, where));
        if (!d) return null;
        if (select) {
          const res: any = {};
          for (const k of Object.keys(select)) if (select[k]) res[k] = d[k];
          return res;
        }
        return { ...d };
      },
      async create({ data }: any) {
        const newDoc = { id: `doc-${Date.now()}`, ...data, createdAt: new Date() };
        store.assetDocuments.push(newDoc);
        return newDoc;
      },
      async delete({ where }: any) {
        const idx = store.assetDocuments.findIndex((r) => r.id === where.id);
        if (idx !== -1) store.assetDocuments.splice(idx, 1);
        return { id: where.id };
      },
    },

    inventoryItem: {
      async findFirst({ where }: any) {
        const i = store.inventoryItems.find((r) => matchFilter(r, where));
        return i ? { ...i } : null;
      },
      async findUnique({ where }: any) {
        return mockDb.inventoryItem.findFirst({ where });
      },
      async findFirstOrThrow({ where }: any) {
        const item = await mockDb.inventoryItem.findFirst({ where });
        if (!item) throw new Error("Inventory item not found");
        return item;
      },
      async create({ data }: any) {
        const newItem = { id: `item-${Date.now()}`, ...data, createdAt: new Date() };
        store.inventoryItems.push(newItem);
        return newItem;
      },
      async update({ where, data }: any) {
        const item = store.inventoryItems.find((r) => r.id === where.id);
        if (!item) throw new Error("Inventory item not found");
        if (data.quantity?.increment !== undefined) {
          item.quantity += data.quantity.increment;
        } else if (data.quantity?.decrement !== undefined) {
          item.quantity -= data.quantity.decrement;
        } else if (data.quantity !== undefined) {
          item.quantity = data.quantity;
        }
        return { ...item };
      },
      async updateMany({ where, data }: any) {
        let count = 0;
        for (const item of store.inventoryItems) {
          if (!matchFilter(item, where)) continue;
          if (where.quantity?.gte !== undefined && item.quantity < where.quantity.gte) {
            continue;
          }
          if (data.quantity?.decrement !== undefined) {
            item.quantity -= data.quantity.decrement;
          } else if (data.quantity?.increment !== undefined) {
            item.quantity += data.quantity.increment;
          }
          count++;
        }
        return { count };
      },
    },

    inventoryTransaction: {
      async create({ data }: any) {
        const tx = { id: `tx-${Date.now()}`, ...data, createdAt: new Date() };
        store.inventoryTransactions.push(tx);
        return tx;
      },
    },

    workOrderPart: {
      async create({ data }: any) {
        const part = { id: `part-${Date.now()}`, ...data, createdAt: new Date() };
        store.workOrderParts.push(part);
        return part;
      },
    },

    workOrder: {
      async findFirst({ where }: any) {
        const wo = store.workOrders.find((r) => matchFilter(r, where));
        return wo ? { ...wo } : null;
      },
      async findFirstOrThrow({ where }: any) {
        const wo = await mockDb.workOrder.findFirst({ where });
        if (!wo) throw new Error("Work order not found");
        return wo;
      },
      async create({ data }: any) {
        const newWo = {
          id: `wo-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          tenantId: data.tenant?.connect?.id || data.tenantId,
          workOrderNumber: data.workOrderNumber,
          title: data.title,
          description: data.description,
          assetId: data.asset?.connect?.id || data.assetId,
          priority: data.priority,
          maintenanceType: data.maintenanceType,
          technicianId: data.technician?.connect?.id || data.technicianId || null,
          dueDate: data.dueDate,
          scheduledDate: null,
          status: data.status,
          createdAt: new Date(),
        };
        store.workOrders.push(newWo);
        return newWo;
      },
      async update({ where, data }: any) {
        const wo = store.workOrders.find((r) => r.id === where.id);
        if (!wo) throw new Error("Work order not found");
        Object.assign(wo, data);
        return { ...wo };
      },
      async updateMany({ where, data }: any) {
        let count = 0;
        for (const wo of store.workOrders) {
          if (!matchFilter(wo, where)) continue;
          Object.assign(wo, data);
          count++;
        }
        return { count };
      },
    },

    maintenanceRecord: {
      async create({ data }: any) {
        return { id: `record-${Date.now()}`, ...data, createdAt: new Date() };
      },
    },

    maintenanceRequest: {
      async findUnique({ where, include }: any) {
        const req = store.maintenanceRequests.find((r) => matchFilter(r, where));
        if (!req) return null;
        const res = { ...req };
        if (include?.workOrder) {
          res.workOrder = store.workOrders.find((wo) => wo.requestId === req.id) || null;
        }
        return res;
      },
      async update({ where, data }: any) {
        const req = store.maintenanceRequests.find((r) => r.id === where.id);
        if (!req) throw new Error("Request not found");
        Object.assign(req, data);
        return { ...req };
      },
      async updateMany({ where, data }: any) {
        let count = 0;
        for (const req of store.maintenanceRequests) {
          if (!matchFilter(req, where)) continue;
          Object.assign(req, data);
          count++;
        }
        return { count };
      },
    },

    maintenancePlan: {
      async findFirst({ where, include }: any) {
        const p = store.maintenancePlans.find((r) => matchFilter(r, where));
        if (!p) return null;
        const res = { ...p };
        if (include?.asset) {
          res.asset = store.assets.find((a) => a.id === p.assetId);
        }
        return res;
      },
      async update({ where, data }: any) {
        const p = store.maintenancePlans.find((r) => r.id === where.id);
        if (!p) throw new Error("Plan not found");
        Object.assign(p, data);
        return { ...p };
      },
      async updateMany({ where, data }: any) {
        let count = 0;
        for (const p of store.maintenancePlans) {
          if (!matchFilter(p, where)) continue;
          Object.assign(p, data);
          count++;
        }
        return { count };
      },
    },

    auditLog: {
      async create({ data }: any) {
        const log = { id: `audit-${Date.now()}`, ...data, createdAt: new Date() };
        store.auditLogs.push(log);
        return log;
      },
    },

    notification: {
      async create({ data }: any) {
        const notif = { id: `notif-${Date.now()}`, ...data, createdAt: new Date() };
        store.notifications.push(notif);
        return notif;
      },
    },

    async $transaction(cb: any) {
      return await cb(mockDb);
    },

    getTenantDb(_tenantId: string) {
      return mockDb;
    },
  };

  return mockDb;
}

// -------------------------------------------------------------
// Tests for Phase 2 Findings
// -------------------------------------------------------------

test("1. RBAC-01: Requesters and Technicians cannot create or manage assets", async () => {
  const store = createMockStore();
  const mockDb = buildMockPrisma(store);
  __setTestPrismaClient(mockDb);

  // A. Requester attempting to create an asset
  __setTestSessionUser(store.users.find((u) => u.id === "user-requester")!);
  const formDataReq = new FormData();
  formDataReq.set("name", "Malicious Asset");
  formDataReq.set("categoryId", "cat-1");
  formDataReq.set("status", "OPERATIONAL");

  await assert.rejects(
    async () => {
      await createAsset(formDataReq);
    },
    /Forbidden.*permission to create assets/i,
    "Requester must be blocked from creating an asset"
  );

  // B. Technician attempting to create an asset
  __setTestSessionUser(store.users.find((u) => u.id === "user-tech-1")!);
  const formDataTech = new FormData();
  formDataTech.set("name", "Tech Created Asset");
  formDataTech.set("categoryId", "cat-1");
  formDataTech.set("status", "OPERATIONAL");

  await assert.rejects(
    async () => {
      await createAsset(formDataTech);
    },
    /Forbidden.*permission to create assets/i,
    "Technician must be blocked from creating an asset"
  );

  // C. Technician attempting to bulk import assets
  await assert.rejects(
    async () => {
      await bulkImportAssetsAction([{ name: "Imported Machine", categoryId: "cat-1", status: "OPERATIONAL" }]);
    },
    /Forbidden.*permission to import assets/i,
    "Technician must be blocked from bulk importing assets"
  );

  // D. Requester attempting to delete an asset document
  __setTestSessionUser(store.users.find((u) => u.id === "user-requester")!);
  await assert.rejects(
    async () => {
      await deleteAssetDocumentAction("doc-1", "https://blob.vercel-storage.com/manual-1.pdf");
    },
    /Forbidden.*permission to delete asset documents/i,
    "Requester must be blocked from deleting an asset document"
  );

  // E. Manager attempting to create an asset succeeds
  __setTestSessionUser(store.users.find((u) => u.id === "user-manager")!);
  const formDataMgr = new FormData();
  formDataMgr.set("name", "Authorized Compressor");
  formDataMgr.set("categoryId", "cat-1");
  formDataMgr.set("status", "OPERATIONAL");

  const result = await createAsset(formDataMgr);
  assert.equal(result.success, true, "Manager must be permitted to create an asset");
  assert.equal(store.assets.some((a) => a.name === "Authorized Compressor"), true);
});

test("2. RBAC-02: Technician role restrictions on work orders", async () => {
  const store = createMockStore();
  const mockDb = buildMockPrisma(store);
  __setTestPrismaClient(mockDb);

  // Authenticate as Technician 1
  __setTestSessionUser(store.users.find((u) => u.id === "user-tech-1")!);

  // A. Technician cannot assign work orders
  await assert.rejects(
    async () => {
      await WorkOrderService.assignWorkOrder("wo-open", "user-tech-2");
    },
    /Forbidden.*Requires one of/i,
    "Technician cannot assign work orders"
  );

  // B. Technician cannot unassign work orders
  await assert.rejects(
    async () => {
      await WorkOrderService.unassignWorkOrder("wo-assigned-to-tech1");
    },
    /Forbidden.*Requires one of/i,
    "Technician cannot unassign work orders"
  );

  // C. Technician cannot reschedule work orders
  await assert.rejects(
    async () => {
      await WorkOrderService.rescheduleWorkOrder("wo-assigned-to-tech1", new Date());
    },
    /Forbidden.*Requires one of/i,
    "Technician cannot reschedule work orders"
  );

  // D. Technician 1 cannot complete or update status of work order assigned to Technician 2
  await assert.rejects(
    async () => {
      await WorkOrderService.updateWorkOrderStatus("wo-assigned-to-tech2", "ON_HOLD");
    },
    /Technicians can only execute work orders assigned to them/i,
    "Technician 1 cannot update Technician 2's work order"
  );

  await assert.rejects(
    async () => {
      await WorkOrderService.completeWorkOrder({ workOrderId: "wo-assigned-to-tech2" });
    },
    /Technicians can only execute work orders assigned to them/i,
    "Technician 1 cannot complete Technician 2's work order"
  );

  // E. Requester cannot create work orders directly
  __setTestSessionUser(store.users.find((u) => u.id === "user-requester")!);
  const formDataReqWo = new FormData();
  formDataReqWo.set("title", "Fix Boiler");
  formDataReqWo.set("assetId", "asset-1");

  await assert.rejects(
    async () => {
      await createWorkOrder(formDataReqWo);
    },
    /Requesters are not permitted to create work orders directly/i,
    "Requesters must not be able to bypass request workflow"
  );
});

test("3. RBAC-03: Auto-joined users with empty permissions array inherit role permissions", async () => {
  // Simulate an Admin with empty permissions array (e.g., auto-joined via Neon Auth)
  const autoJoinedAdmin = {
    id: "admin-empty-perms",
    tenantId: "tenant-a",
    email: "newadmin@tenant-a.com",
    role: "ADMIN" as const,
    permissions: [] as string[],
    status: "ACTIVE" as const,
    passwordHash: "",
    firstName: "New",
    lastName: "Admin",
    employeeId: null,
    departmentId: null,
    specialization: null,
    emailVerifiedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Test hasPermission fallback
  assert.equal(hasPermission(autoJoinedAdmin, "assets.manage"), true, "Admin must inherit assets.manage from template");
  assert.equal(hasPermission(autoJoinedAdmin, "work_orders.manage"), true, "Admin must inherit work_orders.manage");
  assert.equal(hasPermission(autoJoinedAdmin, "workspace.manage"), true, "Admin must inherit workspace.manage");

  // Simulate an auto-joined Requester with empty permissions
  const autoJoinedRequester = {
    ...autoJoinedAdmin,
    id: "req-empty-perms",
    role: "REQUESTER" as const,
  };
  assert.equal(hasPermission(autoJoinedRequester, "assets.manage"), false, "Requester must not have assets.manage");
  assert.equal(hasPermission(autoJoinedRequester, "workspace.manage"), false, "Requester must not have workspace.manage");
  assert.equal(hasPermission(autoJoinedRequester, "requests.view"), true, "Requester inherits requests.view");
});

test("4. DATA-01: Inventory cannot drop below zero and prevents concurrent over-deduction", async () => {
  const store = createMockStore();
  const mockDb = buildMockPrisma(store);
  __setTestPrismaClient(mockDb);

  // Current stock of item-oil is 5
  assert.equal(store.inventoryItems[0].quantity, 5);

  // A. Technician 1 completes assigned work order attempting to consume 10 units (stock is 5)
  __setTestSessionUser(store.users.find((u) => u.id === "user-tech-1")!);
  await assert.rejects(
    async () => {
      await WorkOrderService.completeWorkOrder({
        workOrderId: "wo-assigned-to-tech1",
        partsUsed: [
          {
            inventoryItemId: "item-oil",
            quantity: 10,
            unitCost: 20,
          },
        ],
      });
    },
    /Insufficient stock for inventory item/i,
    "Must throw error when deducting more parts than available stock"
  );

  // Stock must remain intact at 5
  assert.equal(store.inventoryItems[0].quantity, 5, "Stock must remain unchanged on failure");

  // B. Manual stock adjustment attempting to drive inventory negative
  __setTestSessionUser(store.users.find((u) => u.id === "user-manager")!);
  await assert.rejects(
    async () => {
      await InventoryService.adjustStock({
        inventoryItemId: "item-oil",
        quantityChange: -10,
        transactionType: "PART_ADJUSTED",
      });
    },
    /Insufficient stock/i,
    "adjustStock must reject negative deductions exceeding current stock"
  );
  assert.equal(store.inventoryItems[0].quantity, 5);

  // C. Cannot create inventory item with negative initial quantity
  await assert.rejects(
    async () => {
      await InventoryService.createInventoryItem({
        partNumber: "NEG-001",
        name: "Negative Part",
        quantity: -5,
      });
    },
    /Initial inventory quantity cannot be negative/i,
    "createInventoryItem must reject negative initial quantity"
  );
});

test("5. DATA-02: Maintenance requests that are rejected or cancelled cannot be converted into work orders", async () => {
  const store = createMockStore();
  const mockDb = buildMockPrisma(store);
  __setTestPrismaClient(mockDb);

  __setTestSessionUser(store.users.find((u) => u.id === "user-manager")!);

  // A. Attempting to convert the rejected maintenance request
  await assert.rejects(
    async () => {
      await RequestService.convertToWorkOrder({
        requestId: "req-rejected",
      });
    },
    /Cannot convert a rejected maintenance request into a work order/i,
    "Rejected request conversion must be blocked"
  );

  // B. Legitimate submitted request converts successfully
  const converted = await RequestService.convertToWorkOrder({
    requestId: "req-submitted",
  });
  assert.ok(converted.workOrderNumber, "Work order should be generated for submitted request");
  const updatedReq = store.maintenanceRequests.find((r) => r.id === "req-submitted");
  assert.equal(updatedReq?.status, "CONVERTED_TO_WORK_ORDER");
});

test("6. DATA-03: Inactive maintenance plans and duplicate work order generation are prevented", async () => {
  const store = createMockStore();
  const mockDb = buildMockPrisma(store);
  __setTestPrismaClient(mockDb);

  __setTestSessionUser(store.users.find((u) => u.id === "user-manager")!);

  // A. Inactive maintenance plan must be rejected
  await assert.rejects(
    async () => {
      await MaintenancePlanService.generateWorkOrderFromPlan("plan-inactive");
    },
    /Cannot generate work order from an inactive maintenance plan/i,
    "Inactive plan generation must be blocked"
  );

  // B. First generation on active plan succeeds
  const initialWoCount = store.workOrders.length;
  const wo1 = await MaintenancePlanService.generateWorkOrderFromPlan("plan-active");
  assert.ok(wo1.workOrderNumber, "First work order generation should succeed");
  assert.equal(store.workOrders.length, initialWoCount + 1);

  // C. Immediate second generation with same due date must be rejected to prevent duplicates
  // Simulate concurrent click where plan due date is still matching existing open work order
  await assert.rejects(
    async () => {
      // Trying to generate again while an open work order already exists for this cycle
      await MaintenancePlanService.generateWorkOrderFromPlan("plan-active");
    },
    /already exists for this scheduled cycle|already been advanced concurrently/i,
    "Duplicate work order for the same maintenance plan cycle must be blocked"
  );
});

test("7. Legitimate end-to-end authorized operations work smoothly", async () => {
  const store = createMockStore();
  const mockDb = buildMockPrisma(store);
  __setTestPrismaClient(mockDb);

  // 1. Manager assigns an open work order to Technician 1
  __setTestSessionUser(store.users.find((u) => u.id === "user-manager")!);
  const assigned = await WorkOrderService.assignWorkOrder("wo-open", "user-tech-1");
  assert.equal(assigned.status, "ASSIGNED");
  assert.equal(assigned.technicianId, "user-tech-1");

  // 2. Assigned Technician 1 transitions work order to IN_PROGRESS
  __setTestSessionUser(store.users.find((u) => u.id === "user-tech-1")!);
  const inProgress = await WorkOrderService.updateWorkOrderStatus("wo-open", "IN_PROGRESS");
  assert.equal(inProgress.status, "IN_PROGRESS");

  // 3. Assigned Technician 1 completes work order with valid part deduction (2 units out of 5)
  const completed = await WorkOrderService.completeWorkOrder({
    workOrderId: "wo-open",
    notes: "Filter replaced and sealed",
    actualCost: 65,
    partsUsed: [
      {
        inventoryItemId: "item-oil",
        quantity: 2,
        unitCost: 20,
      },
    ],
  });
  assert.equal(completed.status, "COMPLETED");

  // 4. Verify inventory was decremented accurately from 5 to 3
  const oilItem = store.inventoryItems.find((i) => i.id === "item-oil");
  assert.equal(oilItem?.quantity, 3, "Inventory stock should be exactly 3 after consuming 2 units");
  assert.equal(store.workOrderParts.length, 1, "WorkOrderPart record must be created");
  assert.equal(store.inventoryTransactions.length, 1, "InventoryTransaction record must be created");
});
