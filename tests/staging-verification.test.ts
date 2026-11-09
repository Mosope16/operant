import test from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";

import { __setTestSessionUser, __setTestAuthSession, getSessionUser } from "../src/lib/auth/session";
import { __setTestPrismaClient, getTenantDb, TENANT_OWNED_MODELS } from "../src/lib/db";
import { __resetTestRateLimits } from "../src/lib/rate-limit";
import { hasPermission } from "../src/lib/auth/permissions";

// Actions
import { createAsset } from "../src/app/actions/assets";
import {
  createMaintenanceRequest,
  updateRequestStatusAction,
  convertRequestToWorkOrderAction,
} from "../src/app/actions/requests";
import {
  assignWorkOrder,
  completeWorkOrder,
  updateWorkOrderStatus,
} from "../src/app/actions/work-orders";
import { adjustStockAction } from "../src/app/actions/inventory";
import { inviteMemberAction } from "../src/app/actions/team";
import { toggleChecklistItem } from "../src/app/actions/checklists";

// Cron & Proxy Routes
import { GET as cleanupRateLimitsCron } from "../src/app/api/cron/cleanup-rate-limits/route";
import { GET as getAssetDocumentProxy } from "../src/app/api/assets/[assetId]/documents/[documentId]/route";

// --------------------------------------------------------------------------
// Staging Mock Store & Prisma Mock
// --------------------------------------------------------------------------

function createStagingMockStore() {
  const tenants = [
    { id: "tenant-staging-alpha", name: "Alpha Industrial Staging", slug: "alpha-industrial-staging" },
    { id: "tenant-staging-beta", name: "Beta Logistics Staging", slug: "beta-logistics-staging" },
  ];

  const users: any[] = [
    {
      id: "user-alpha-owner",
      tenantId: "tenant-staging-alpha",
      email: "owner@alpha-staging.com",
      firstName: "Oscar",
      lastName: "Owner",
      role: "OWNER",
      status: "ACTIVE",
      permissions: [
        "assets.view", "assets.manage",
        "work_orders.view", "work_orders.manage",
        "requests.view", "requests.manage",
        "inventory.view", "inventory.manage",
        "team.manage",
      ],
      createdAt: new Date(),
    },
    {
      id: "user-alpha-admin",
      tenantId: "tenant-staging-alpha",
      email: "admin@alpha-staging.com",
      firstName: "Alice",
      lastName: "Admin",
      role: "ADMIN",
      status: "ACTIVE",
      permissions: [
        "assets.view", "assets.manage",
        "work_orders.view", "work_orders.manage",
        "requests.view", "requests.manage",
        "inventory.view", "inventory.manage",
        "team.manage",
      ],
      createdAt: new Date(),
    },
    {
      id: "user-alpha-manager",
      tenantId: "tenant-staging-alpha",
      email: "manager@alpha-staging.com",
      firstName: "Marcus",
      lastName: "Manager",
      role: "MANAGER",
      status: "ACTIVE",
      permissions: [
        "assets.view", "assets.manage",
        "work_orders.view", "work_orders.manage",
        "requests.view", "requests.manage",
        "inventory.view", "inventory.manage",
      ],
      createdAt: new Date(),
    },
    {
      id: "user-alpha-tech",
      tenantId: "tenant-staging-alpha",
      email: "tech@alpha-staging.com",
      firstName: "Tom",
      lastName: "Technician",
      role: "TECHNICIAN",
      status: "ACTIVE",
      permissions: ["assets.view", "work_orders.view", "work_orders.manage"],
      createdAt: new Date(),
    },
    {
      id: "user-alpha-requester",
      tenantId: "tenant-staging-alpha",
      email: "requester@alpha-staging.com",
      firstName: "Rachel",
      lastName: "Requester",
      role: "REQUESTER",
      status: "ACTIVE",
      permissions: ["requests.view", "requests.manage"],
      createdAt: new Date(),
    },
    // Beta tenant user
    {
      id: "user-beta-owner",
      tenantId: "tenant-staging-beta",
      email: "owner@beta-staging.com",
      firstName: "Bob",
      lastName: "Beta",
      role: "OWNER",
      status: "ACTIVE",
      permissions: ["assets.view", "assets.manage", "team.manage"],
      createdAt: new Date(),
    },
  ];

  const assetCategories: any[] = [
    { id: "cat-staging-hvac", tenantId: "tenant-staging-alpha", name: "HVAC Systems" },
    { id: "cat-staging-beta", tenantId: "tenant-staging-beta", name: "Beta Fleet" },
  ];

  const assets: any[] = [
    {
      id: "asset-alpha-existing",
      tenantId: "tenant-staging-alpha",
      name: "Main Air Compressor",
      assetCode: "AST-COMP-01",
      status: "OPERATIONAL",
      categoryId: "cat-staging-hvac",
      departmentId: null,
      locationId: null,
      createdAt: new Date(),
    },
    {
      id: "asset-beta-existing",
      tenantId: "tenant-staging-beta",
      name: "Beta Forklift 01",
      assetCode: "AST-BETA-01",
      status: "OPERATIONAL",
      categoryId: "cat-staging-beta",
      departmentId: null,
      locationId: null,
      createdAt: new Date(),
    },
  ];

  const assetDocuments: any[] = [
    {
      id: "doc-alpha-spec",
      assetId: "asset-alpha-existing",
      name: "compressor-spec.pdf",
      documentUrl: "https://blob.vercel-storage.com/staging-compressor-spec.pdf",
      mimeType: "application/pdf",
      size: 2048,
      createdAt: new Date(),
    },
    {
      id: "doc-beta-secret",
      assetId: "asset-beta-existing",
      name: "beta-schematics.pdf",
      documentUrl: "https://blob.vercel-storage.com/staging-beta-schematics.pdf",
      mimeType: "application/pdf",
      size: 4096,
      createdAt: new Date(),
    },
  ];

  const inventoryItems: any[] = [
    {
      id: "inv-fan-belt",
      tenantId: "tenant-staging-alpha",
      partNumber: "BELT-V100",
      name: "Heavy Duty V-Belt",
      quantity: 10,
      minimumQuantity: 2,
      unitCost: 25.0,
      createdAt: new Date(),
    },
    {
      id: "inv-beta-part",
      tenantId: "tenant-staging-beta",
      partNumber: "BETA-TIRE",
      name: "Forklift Solid Tire",
      quantity: 4,
      minimumQuantity: 1,
      unitCost: 150.0,
      createdAt: new Date(),
    },
  ];

  const inventoryTransactions: any[] = [];
  const maintenanceRequests: any[] = [];
  const maintenanceRecords: any[] = [];
  const workOrders: any[] = [];
  const workOrderParts: any[] = [];
  const checklists: any[] = [];
  const invitations: any[] = [];
  const auditLogs: any[] = [];
  const notifications: any[] = [];
  const rateLimits: any[] = [
    {
      id: "rl-expired-1",
      key: "login:expired:1",
      count: 5,
      expiresAt: new Date(Date.now() - 3600000), // 1 hour ago
    },
    {
      id: "rl-expired-2",
      key: "wo-create:expired:2",
      count: 20,
      expiresAt: new Date(Date.now() - 60000), // 1 minute ago
    },
    {
      id: "rl-active-1",
      key: "req-create:active:1",
      count: 2,
      expiresAt: new Date(Date.now() + 60000), // 1 minute in future
    },
  ];

  return {
    tenants,
    users,
    assetCategories,
    assets,
    assetDocuments,
    inventoryItems,
    inventoryTransactions,
    maintenanceRequests,
    maintenanceRecords,
    workOrders,
    workOrderParts,
    checklists,
    invitations,
    auditLogs,
    notifications,
    rateLimits,
  };
}

function buildMockPrismaClient(store: ReturnType<typeof createStagingMockStore>) {
  const createBaseClient = (forcedTenantId?: string) => {
    const filterTenant = (where: any) => {
      if (!forcedTenantId) return where || {};
      return { ...(where || {}), tenantId: forcedTenantId };
    };

    const client: any = {
      $transaction: async (fnOrArray: any) => {
        if (typeof fnOrArray === "function") {
          return fnOrArray(client);
        }
        return Promise.all(fnOrArray);
      },

      tenant: {
        findUnique: async ({ where }: any) => store.tenants.find((t) => t.id === where.id) || null,
        findFirst: async ({ where }: any) => store.tenants.find((t) => !where?.id || t.id === where.id) || null,
      },

      user: {
        findUnique: async ({ where }: any) => {
          const w = filterTenant(where);
          return store.users.find((u) => {
            if (w.id && u.id !== w.id) return false;
            if (w.tenantId && u.tenantId !== w.tenantId) return false;
            if (w.email && u.email.toLowerCase() !== w.email.toLowerCase()) return false;
            return true;
          }) || null;
        },
        findFirst: async ({ where }: any) => {
          const w = filterTenant(where);
          return store.users.find((u) => {
            if (w.id && u.id !== w.id) return false;
            if (w.tenantId && u.tenantId !== w.tenantId) return false;
            if (w.email && u.email.toLowerCase() !== w.email.toLowerCase()) return false;
            if (w.status && u.status !== w.status) return false;
            if (w.role && u.role !== w.role) return false;
            return true;
          }) || null;
        },
        findMany: async ({ where }: any) => {
          const w = filterTenant(where);
          return store.users.filter((u) => {
            if (w?.tenantId && u.tenantId !== w.tenantId) return false;
            if (w?.status && u.status !== w.status) return false;
            return true;
          });
        },
        create: async ({ data }: any) => {
          const tenantId = forcedTenantId || data.tenantId || data.tenant?.connect?.id;
          const newUser = { id: `user-${Date.now()}-${Math.random()}`, ...data, tenantId };
          store.users.push(newUser);
          return newUser;
        },
        update: async ({ where, data }: any) => {
          const u = store.users.find((item) => item.id === where.id);
          if (!u) throw new Error("User not found");
          Object.assign(u, data);
          return u;
        },
      },

      assetCategory: {
        findFirst: async ({ where }: any) => {
          const w = filterTenant(where);
          return store.assetCategories.find((c) => {
            if (w.id && c.id !== w.id) return false;
            if (w.tenantId && c.tenantId !== w.tenantId) return false;
            return true;
          }) || null;
        },
      },

      asset: {
        findUnique: async ({ where }: any) => {
          const w = filterTenant(where);
          return store.assets.find((a) => {
            if (w.id && a.id !== w.id) return false;
            if (w.tenantId && a.tenantId !== w.tenantId) return false;
            return true;
          }) || null;
        },
        findFirst: async ({ where }: any) => {
          const w = filterTenant(where);
          return store.assets.find((a) => {
            if (w.id && a.id !== w.id) return false;
            if (w.tenantId && a.tenantId !== w.tenantId) return false;
            return true;
          }) || null;
        },
        findMany: async ({ where }: any) => {
          const w = filterTenant(where);
          return store.assets.filter((a) => {
            if (w?.tenantId && a.tenantId !== w.tenantId) return false;
            return true;
          });
        },
        create: async ({ data }: any) => {
          const tenantId = forcedTenantId || data.tenantId || data.tenant?.connect?.id;
          const newAsset = {
            id: `asset-${Date.now()}`,
            ...data,
            tenantId,
            createdAt: new Date(),
          };
          store.assets.push(newAsset);
          return newAsset;
        },
        update: async ({ where, data }: any) => {
          const a = store.assets.find((item) => item.id === where.id);
          if (!a) throw new Error("Asset not found");
          Object.assign(a, data);
          return a;
        },
      },

      assetDocument: {
        findFirst: async ({ where }: any) => {
          return store.assetDocuments.find((d) => {
            if (where.id && d.id !== where.id) return false;
            if (where.assetId && d.assetId !== where.assetId) return false;
            if (where.asset?.tenantId) {
              const asset = store.assets.find((a) => a.id === d.assetId);
              if (!asset || asset.tenantId !== where.asset.tenantId) return false;
            }
            return true;
          }) || null;
        },
      },

      maintenanceRequest: {
        create: async ({ data }: any) => {
          const tenantId = forcedTenantId || data.tenantId;
          const req = {
            id: `req-${Date.now()}`,
            ...data,
            tenantId,
            status: data.status || "SUBMITTED",
            createdAt: new Date(),
          };
          store.maintenanceRequests.push(req);
          return req;
        },
        findFirst: async ({ where }: any) => {
          const w = filterTenant(where);
          return store.maintenanceRequests.find((r) => {
            if (w.id && r.id !== w.id) return false;
            if (w.tenantId && r.tenantId !== w.tenantId) return false;
            return true;
          }) || null;
        },
        findUnique: async ({ where, include }: any) => {
          const req = store.maintenanceRequests.find((r) => r.id === where.id);
          if (!req) return null;
          const res = { ...req };
          if (include?.workOrder) {
            res.workOrder = store.workOrders.find((w) => w.requestId === req.id) || null;
          }
          return res;
        },
        update: async ({ where, data }: any) => {
          const r = store.maintenanceRequests.find((item) => item.id === where.id);
          if (!r) throw new Error("Request not found");
          Object.assign(r, data);
          return r;
        },
        updateMany: async ({ where, data }: any) => {
          let count = 0;
          for (const item of store.maintenanceRequests) {
            if (where.id && item.id !== where.id) continue;
            if (where.tenantId && item.tenantId !== where.tenantId) continue;
            if (where.status?.in && !where.status.in.includes(item.status)) continue;
            Object.assign(item, data);
            count++;
          }
          return { count };
        },
      },

      workOrder: {
        create: async ({ data }: any) => {
          const tenantId = forcedTenantId || data.tenant?.connect?.id || data.tenantId;
          const wo = {
            id: `wo-${Date.now()}`,
            workOrderNumber: data.workOrderNumber || `WO-${Math.floor(100000 + Math.random() * 900000)}`,
            tenantId,
            assetId: data.asset?.connect?.id || data.assetId,
            requestId: data.requestId || null,
            technicianId: data.technician?.connect?.id || data.technicianId || null,
            title: data.title,
            description: data.description,
            priority: data.priority || "MEDIUM",
            maintenanceType: data.maintenanceType || "CORRECTIVE",
            status: data.status || (data.technician || data.technicianId ? "ASSIGNED" : "OPEN"),
            dueDate: data.dueDate || null,
            createdAt: new Date(),
          };
          store.workOrders.push(wo);
          return wo;
        },
        findUnique: async ({ where }: any) => {
          const w = filterTenant(where);
          return store.workOrders.find((item) => {
            if (w.id && item.id !== w.id) return false;
            if (w.tenantId && item.tenantId !== w.tenantId) return false;
            return true;
          }) || null;
        },
        findFirst: async ({ where, include }: any) => {
          const w = filterTenant(where);
          const wo = store.workOrders.find((item) => {
            if (w.id && item.id !== w.id) return false;
            if (w.tenantId && item.tenantId !== w.tenantId) return false;
            return true;
          });
          if (!wo) return null;
          const res = { ...wo };
          if (include?.asset) {
            res.asset = store.assets.find((a) => a.id === wo.assetId) || null;
          }
          if (include?.technician) {
            res.technician = store.users.find((u) => u.id === wo.technicianId) || null;
          }
          return res;
        },
        findFirstOrThrow: async (args: any) => {
          const res = await client.workOrder.findFirst(args);
          if (!res) throw new Error("Work order not found");
          return res;
        },
        update: async ({ where, data }: any) => {
          const wo = store.workOrders.find((item) => item.id === where.id);
          if (!wo) throw new Error("Work order not found");
          if (data.technician) {
            wo.technicianId = data.technician.connect ? data.technician.connect.id : null;
            delete data.technician;
          }
          Object.assign(wo, data);
          return wo;
        },
        updateMany: async ({ where, data }: any) => {
          let count = 0;
          for (const item of store.workOrders) {
            if (where.id && item.id !== where.id) continue;
            if (where.tenantId && item.tenantId !== where.tenantId) continue;
            if (where.status && item.status !== where.status) continue;
            Object.assign(item, data);
            count++;
          }
          return { count };
        },
      },

      inventoryItem: {
        findFirst: async ({ where }: any) => {
          const w = filterTenant(where);
          return store.inventoryItems.find((item) => {
            if (w.id && item.id !== w.id) return false;
            if (w.tenantId && item.tenantId !== w.tenantId) return false;
            return true;
          }) || null;
        },
        findUnique: async ({ where }: any) => {
          const w = filterTenant(where);
          return store.inventoryItems.find((item) => {
            if (w.id && item.id !== w.id) return false;
            if (w.tenantId && item.tenantId !== w.tenantId) return false;
            return true;
          }) || null;
        },
        create: async ({ data }: any) => {
          const tenantId = forcedTenantId || data.tenantId;
          const newItem = {
            id: `inv-${Date.now()}`,
            ...data,
            tenantId,
            createdAt: new Date(),
          };
          store.inventoryItems.push(newItem);
          return newItem;
        },
        update: async ({ where, data }: any) => {
          const item = store.inventoryItems.find((i) => i.id === where.id);
          if (!item) throw new Error("Inventory item not found");
          if (data.quantity?.decrement !== undefined) {
            const dec = data.quantity.decrement;
            if (item.quantity - dec < 0) {
              throw new Error('violates check constraint "inventory_non_negative_quantity"');
            }
            item.quantity -= dec;
          } else if (data.quantity?.increment !== undefined) {
            item.quantity += data.quantity.increment;
          } else if (typeof data.quantity === "number") {
            if (data.quantity < 0) {
              throw new Error('violates check constraint "inventory_non_negative_quantity"');
            }
            item.quantity = data.quantity;
          }
          return item;
        },
        updateMany: async ({ where, data }: any) => {
          let count = 0;
          for (const item of store.inventoryItems) {
            if (where.id && item.id !== where.id) continue;
            if (where.tenantId && item.tenantId !== where.tenantId) continue;
            if (where.quantity?.gte !== undefined && item.quantity < where.quantity.gte) continue;
            if (data.quantity?.decrement !== undefined) {
              item.quantity -= data.quantity.decrement;
            } else if (data.quantity?.increment !== undefined) {
              item.quantity += data.quantity.increment;
            } else if (typeof data.quantity === "number") {
              item.quantity = data.quantity;
            }
            count++;
          }
          return { count };
        },
      },

      inventoryTransaction: {
        create: async ({ data }: any) => {
          const tx = { id: `tx-${Date.now()}`, ...data, createdAt: new Date() };
          store.inventoryTransactions.push(tx);
          return tx;
        },
      },

      workOrderPart: {
        create: async ({ data }: any) => {
          const part = { id: `wop-${Date.now()}`, ...data, createdAt: new Date() };
          store.workOrderParts.push(part);
          return part;
        },
      },

      maintenanceRecord: {
        create: async ({ data }: any) => {
          const rec = { id: `mr-${Date.now()}`, ...data, createdAt: new Date() };
          store.maintenanceRecords.push(rec);
          return rec;
        },
      },

      invitation: {
        findFirst: async ({ where }: any) => {
          return store.invitations.find((inv) => {
            if (where.email && inv.email.toLowerCase() !== where.email.toLowerCase()) return false;
            if (where.tenantId && inv.tenantId !== where.tenantId) return false;
            if (where.status && inv.status !== where.status) return false;
            return true;
          }) || null;
        },
        create: async ({ data }: any) => {
          const inv = { id: `inv-${Date.now()}`, ...data, createdAt: new Date() };
          store.invitations.push(inv);
          return inv;
        },
      },

      auditLog: {
        create: async ({ data }: any) => {
          const log = { id: `audit-${Date.now()}`, ...data, createdAt: new Date() };
          store.auditLogs.push(log);
          return log;
        },
      },

      notification: {
        create: async ({ data }: any) => {
          const n = { id: `notif-${Date.now()}`, ...data, createdAt: new Date() };
          store.notifications.push(n);
          return n;
        },
      },

      rateLimit: {
        findUnique: async ({ where }: any) => {
          return store.rateLimits.find((r) => r.key === where.key) || null;
        },
        upsert: async ({ where, create, update }: any) => {
          let rec = store.rateLimits.find((r) => r.key === where.key);
          if (!rec) {
            rec = { id: `rl-${Date.now()}`, ...create };
            store.rateLimits.push(rec);
          } else {
            Object.assign(rec, {
              count: update.count?.increment ? rec.count + update.count.increment : update.count,
              expiresAt: update.expiresAt || rec.expiresAt,
            });
          }
          return rec;
        },
        update: async ({ where, data }: any) => {
          const rec = store.rateLimits.find((r) => r.key === where.key);
          if (rec) {
            if (data.count?.increment) {
              rec.count += data.count.increment;
            } else if (typeof data.count === "number") {
              rec.count = data.count;
            }
          }
          return rec;
        },
        deleteMany: async ({ where }: any) => {
          const cutoff = where.expiresAt.lt;
          const initialCount = store.rateLimits.length;
          store.rateLimits = store.rateLimits.filter((r) => !(r.expiresAt < cutoff));
          const deletedCount = initialCount - store.rateLimits.length;
          return { count: deletedCount };
        },
      },

      workOrderChecklistItem: {
        findFirst: async ({ where, include }: any) => {
          const item = store.checklists.find((c) => {
            if (where.id && c.id !== where.id) return false;
            if (where.workOrder?.tenantId) {
              const parent = store.workOrders.find((w) => w.id === c.workOrderId);
              if (!parent || parent.tenantId !== where.workOrder.tenantId) return false;
            }
            return true;
          });
          if (!item) return null;
          if (include?.workOrder) {
            const parent = store.workOrders.find((w) => w.id === item.workOrderId);
            return { ...item, workOrder: parent };
          }
          return item;
        },
        update: async ({ where, data }: any) => {
          const c = store.checklists.find((item) => item.id === where.id);
          if (!c) throw new Error("Checklist not found");
          Object.assign(c, data);
          return c;
        },
      },
    };

    client.getTenantDb = (tenantId: string) => createBaseClient(tenantId);
    return client;
  };

  return createBaseClient();
}

// --------------------------------------------------------------------------
// Staging Verification Test Suite
// --------------------------------------------------------------------------

test("STAGING VERIFICATION: End-to-End Operational Lifecycle & Pre-Release Matrix", async (t) => {
  const store = createStagingMockStore();
  const mockPrisma = buildMockPrismaClient(store);
  __setTestPrismaClient(mockPrisma);
  __resetTestRateLimits();

  // Reference users
  const ownerUser = store.users.find((u) => u.role === "OWNER" && u.tenantId === "tenant-staging-alpha");
  const adminUser = store.users.find((u) => u.role === "ADMIN" && u.tenantId === "tenant-staging-alpha");
  const managerUser = store.users.find((u) => u.role === "MANAGER" && u.tenantId === "tenant-staging-alpha");
  const techUser = store.users.find((u) => u.role === "TECHNICIAN" && u.tenantId === "tenant-staging-alpha");
  const reqUser = store.users.find((u) => u.role === "REQUESTER" && u.tenantId === "tenant-staging-alpha");
  const betaUser = store.users.find((u) => u.tenantId === "tenant-staging-beta");

  // 1. Owner Login
  await t.test("1. Owner login: Successful", async () => {
    __setTestSessionUser(undefined);
    __setTestAuthSession({ user: { email: ownerUser.email, name: "Oscar Owner" } });

    const user = await getSessionUser();
    assert.ok(user, "Session user should be resolved");
    assert.equal(user.role, "OWNER");
    assert.equal(user.status, "ACTIVE");
    assert.equal(user.tenantId, "tenant-staging-alpha");
    assert.ok(hasPermission(user, "assets.manage"), "Owner must have assets.manage");
    assert.ok(hasPermission(user, "team.manage"), "Owner must have team.manage");
  });

  // 2. Admin Login
  await t.test("2. Admin login: Successful", async () => {
    __setTestSessionUser(undefined);
    __setTestAuthSession({ user: { email: adminUser.email, name: "Alice Admin" } });

    const user = await getSessionUser();
    assert.ok(user, "Admin user should be resolved");
    assert.equal(user.role, "ADMIN");
    assert.equal(user.status, "ACTIVE");
    assert.equal(user.tenantId, "tenant-staging-alpha");
    assert.ok(hasPermission(user, "team.manage"), "Admin must have team.manage");
  });

  // 3. Manager Login
  await t.test("3. Manager login: Successful", async () => {
    __setTestSessionUser(undefined);
    __setTestAuthSession({ user: { email: managerUser.email, name: "Marcus Manager" } });

    const user = await getSessionUser();
    assert.ok(user, "Manager user should be resolved");
    assert.equal(user.role, "MANAGER");
    assert.equal(user.status, "ACTIVE");
    assert.equal(user.tenantId, "tenant-staging-alpha");
    assert.ok(hasPermission(user, "work_orders.manage"), "Manager must have work_orders.manage");
  });

  // 4. Technician Login
  await t.test("4. Technician login: Successful", async () => {
    __setTestSessionUser(undefined);
    __setTestAuthSession({ user: { email: techUser.email, name: "Tom Tech" } });

    const user = await getSessionUser();
    assert.ok(user, "Technician user should be resolved");
    assert.equal(user.role, "TECHNICIAN");
    assert.equal(user.status, "ACTIVE");
    assert.equal(user.tenantId, "tenant-staging-alpha");
    assert.ok(!hasPermission(user, "team.manage"), "Technician must not have team.manage");
  });

  // 5. Requester Login
  await t.test("5. Requester login: Successful", async () => {
    __setTestSessionUser(undefined);
    __setTestAuthSession({ user: { email: reqUser.email, name: "Rachel Requester" } });

    const user = await getSessionUser();
    assert.ok(user, "Requester user should be resolved");
    assert.equal(user.role, "REQUESTER");
    assert.equal(user.status, "ACTIVE");
    assert.equal(user.tenantId, "tenant-staging-alpha");
    assert.ok(!hasPermission(user, "assets.manage"), "Requester must not have assets.manage");
  });

  // 6. Create Asset
  let createdAssetId = "";
  await t.test("6. Create asset: Works for Manager/Admin, Blocked for Requester", async () => {
    // A. Requester blocked
    __setTestSessionUser(reqUser);
    const reqFormData = new FormData();
    reqFormData.set("name", "Unauthorized Asset");
    reqFormData.set("categoryId", "cat-staging-hvac");
    await assert.rejects(
      async () => createAsset(reqFormData),
      /Forbidden|permission/i,
      "Requester must not be allowed to create assets"
    );

    // B. Admin/Manager allowed
    __setTestSessionUser(managerUser);
    const validFormData = new FormData();
    validFormData.set("name", "Staging Air Handling Unit 02");
    validFormData.set("assetCode", "AST-AHU-02");
    validFormData.set("categoryId", "cat-staging-hvac");
    validFormData.set("status", "OPERATIONAL");

    const result = await createAsset(validFormData);
    assert.ok(result.success, "Asset creation should succeed");
    assert.ok(result.asset.id, "Asset should have an ID");
    createdAssetId = result.asset.id;

    // Verify tenant scoping
    const saved = store.assets.find((a) => a.id === createdAssetId);
    assert.ok(saved);
    assert.equal(saved.tenantId, "tenant-staging-alpha");
  });

  // 7. Submit Maintenance Request
  let createdRequestId = "";
  await t.test("7. Submit maintenance request: Works", async () => {
    __setTestSessionUser(reqUser);

    const formData = new FormData();
    formData.set("title", "High Vibration on AHU 02");
    formData.set("problem", "Loud rattling noise detected during shift handover");
    formData.set("priority", "HIGH");
    formData.set("assetId", createdAssetId);

    const result = await createMaintenanceRequest(formData);
    assert.ok(result.success, "Request submission must succeed");
    assert.ok(result.requestId, "Request ID must be returned");
    createdRequestId = result.requestId;

    const saved = store.maintenanceRequests.find((r) => r.id === createdRequestId);
    assert.ok(saved);
    assert.equal(saved.status, "SUBMITTED");
    assert.equal(saved.tenantId, "tenant-staging-alpha");
  });

  // 8. Approve Request
  await t.test("8. Approve request: Works", async () => {
    __setTestSessionUser(managerUser);

    const result = await updateRequestStatusAction(
      createdRequestId,
      "APPROVED",
      "Inspected and approved for corrective maintenance"
    );

    assert.ok(result.success, "Approval should succeed");
    assert.equal(result.status, "APPROVED");

    const saved = store.maintenanceRequests.find((r) => r.id === createdRequestId);
    assert.equal(saved?.status, "APPROVED");
  });

  // 9. Convert Request to Work Order
  let convertedWorkOrderId = "";
  await t.test("9. Convert request to work order: Works", async () => {
    __setTestSessionUser(managerUser);

    const formData = new FormData();
    formData.set("requestId", createdRequestId);
    formData.set("assetId", createdAssetId);
    formData.set("priority", "HIGH");
    formData.set("maintenanceType", "CORRECTIVE");
    formData.set("dueDate", new Date(Date.now() + 86400000).toISOString());

    const result = await convertRequestToWorkOrderAction(formData);
    assert.ok(result.success, "Conversion must succeed");
    assert.ok(result.workOrderId, "Work order ID should be returned");
    convertedWorkOrderId = result.workOrderId;

    // Verify request status transitioned to CONVERTED_TO_WORK_ORDER
    const req = store.maintenanceRequests.find((r) => r.id === createdRequestId);
    assert.equal(req?.status, "CONVERTED_TO_WORK_ORDER");

    // Verify work order created
    const wo = store.workOrders.find((w) => w.id === convertedWorkOrderId);
    assert.ok(wo);
    assert.equal(wo.tenantId, "tenant-staging-alpha");
  });

  // 10. Assign Technician
  await t.test("10. Assign technician: Works and enforces tenant isolation", async () => {
    __setTestSessionUser(managerUser);

    // Cross-tenant assignment attempt must fail
    await assert.rejects(
      async () => assignWorkOrder(convertedWorkOrderId, betaUser.id),
      /not found|invalid tenant/i,
      "Cannot assign cross-tenant technician"
    );

    // Legitimate assignment succeeds
    await assignWorkOrder(convertedWorkOrderId, techUser.id);

    const wo = store.workOrders.find((w) => w.id === convertedWorkOrderId);
    assert.equal(wo?.technicianId, techUser.id);
    assert.equal(wo?.status, "ASSIGNED");
  });

  // 11. Complete Work Order
  await t.test("11. Complete work order: Deducts inventory and locks work order", async () => {
    __setTestSessionUser(techUser);

    // Technician transitions assigned work order to IN_PROGRESS
    await updateWorkOrderStatus(convertedWorkOrderId, "IN_PROGRESS");
    const inProgressWo = store.workOrders.find((w) => w.id === convertedWorkOrderId);
    assert.equal(inProgressWo?.status, "IN_PROGRESS");

    const invItem = store.inventoryItems.find((i) => i.id === "inv-fan-belt");
    assert.equal(invItem?.quantity, 10, "Initial inventory should be 10");

    await completeWorkOrder({
      workOrderId: convertedWorkOrderId,
      notes: "Installed replacement V-Belt V100 and calibrated tension.",
      actualCost: 50.0,
      partsUsed: [
        {
          inventoryItemId: "inv-fan-belt",
          quantity: 2,
          unitCost: 25.0,
        },
      ],
    });

    const wo = store.workOrders.find((w) => w.id === convertedWorkOrderId);
    assert.equal(wo?.status, "COMPLETED");

    // Check inventory stock deducted atomically (10 - 2 = 8)
    assert.equal(invItem?.quantity, 8, "Inventory quantity must be deducted to 8");

    // Verify immutability: completed work orders cannot have checklists toggled
    const testChecklist = {
      id: "chk-completed-wo",
      workOrderId: convertedWorkOrderId,
      text: "Tension check",
      isCompleted: false,
      completedAt: null,
    };
    store.checklists.push(testChecklist);

    await assert.rejects(
      async () => toggleChecklistItem("chk-completed-wo", true),
      /cannot modify checklist items on a work order that is completed/i,
      "Checklists on completed work orders must be immutable"
    );
  });

  // 12. Update Inventory
  await t.test("12. Update inventory: Works and prevents negative stock", async () => {
    __setTestSessionUser(managerUser);

    // Restock +5 items (8 + 5 = 13)
    const restockForm = new FormData();
    restockForm.set("inventoryItemId", "inv-fan-belt");
    restockForm.set("quantityChange", "5");
    restockForm.set("transactionType", "RESTOCK");
    restockForm.set("notes", "Weekly vendor delivery");

    const restockResult = await adjustStockAction(restockForm);
    assert.ok(restockResult.success);
    assert.equal(restockResult.newQuantity, 13, "Stock should increase to 13");

    // Over-deduct attempt (-100) must violate constraint
    const invalidForm = new FormData();
    invalidForm.set("inventoryItemId", "inv-fan-belt");
    invalidForm.set("quantityChange", "-100");
    invalidForm.set("transactionType", "AUDIT_ADJUSTMENT");

    await assert.rejects(
      async () => adjustStockAction(invalidForm),
      /check constraint|insufficient|cannot drop below zero/i,
      "Inventory must not drop below zero"
    );
  });

  // 13. Invite Team Member
  await t.test("13. Invite team member: Works and enforces role boundaries", async () => {
    // Admin cannot invite someone as OWNER (privilege escalation check)
    __setTestSessionUser(adminUser);
    await assert.rejects(
      async () => inviteMemberAction("newowner@alpha-staging.com", "OWNER"),
      /Forbidden: Only the Workspace Owner can/i,
      "Admin cannot invite OWNER"
    );

    // Workspace Owner CAN invite members
    __setTestSessionUser(ownerUser);
    const inviteResult = await inviteMemberAction("staging-tech2@alpha-staging.com", "TECHNICIAN");
    assert.equal(inviteResult.success, true, "Invitation should succeed");
    assert.ok(inviteResult.inviteLink, "Invite link should be returned");

    const savedInvite = store.invitations.find((inv) => inv.email === "staging-tech2@alpha-staging.com");
    assert.ok(savedInvite);
    assert.equal(savedInvite.role, "TECHNICIAN");
    assert.equal(savedInvite.tenantId, "tenant-staging-alpha");
    assert.equal(savedInvite.status, "PENDING");
  });

  // 14. Access Asset Documents
  await t.test("14. Access asset documents: Authenticated users only & tenant scoped", async () => {
    const originalFetch = global.fetch;
    global.fetch = async () =>
      new Response(Buffer.from("%PDF-1.4 test content"), {
        status: 200,
        headers: { "Content-Type": "application/pdf" },
      });

    try {
      // A. Unauthenticated request -> 401
      __setTestSessionUser(null);
      __setTestAuthSession(null);
      const reqUnauth = new NextRequest("http://localhost:3000/api/assets/asset-alpha-existing/documents/doc-alpha-spec");
      const resUnauth = await getAssetDocumentProxy(reqUnauth, {
        params: Promise.resolve({ assetId: "asset-alpha-existing", documentId: "doc-alpha-spec" }),
      });
      assert.equal(resUnauth.status, 401, "Unauthenticated request must return 401");

      // B. Authenticated tenant user -> 200
      __setTestSessionUser(techUser);
      __setTestAuthSession({ user: { email: techUser.email } });
      const reqAuth = new NextRequest("http://localhost:3000/api/assets/asset-alpha-existing/documents/doc-alpha-spec");
      const resAuth = await getAssetDocumentProxy(reqAuth, {
        params: Promise.resolve({ assetId: "asset-alpha-existing", documentId: "doc-alpha-spec" }),
      });
      assert.equal(resAuth.status, 200, "Authorized tenant user must receive 200 OK");
      assert.equal(resAuth.headers.get("Content-Type"), "application/pdf");
      assert.equal(resAuth.headers.get("X-Content-Type-Options"), "nosniff");
      assert.match(resAuth.headers.get("Cache-Control") || "", /private/);

      // C. Cross-tenant user (Tenant Beta) trying to access Tenant Alpha document -> 404
      __setTestSessionUser(betaUser);
      __setTestAuthSession({ user: { email: betaUser.email } });
      const resCross = await getAssetDocumentProxy(reqAuth, {
        params: Promise.resolve({ assetId: "asset-alpha-existing", documentId: "doc-alpha-spec" }),
      });
      assert.equal(resCross.status, 404, "Cross-tenant document access must be blocked with 404");
    } finally {
      global.fetch = originalFetch;
    }
  });

  // 15. Access Another Workspace's Records
  await t.test("15. Access another workspace's records: Denied", async () => {
    __setTestSessionUser(techUser); // Belongs to Tenant Alpha

    // Query Tenant Alpha DB
    const alphaDb = getTenantDb("tenant-staging-alpha");

    // Direct lookup of Beta asset with Alpha tenant scope returns null
    const crossAsset = await alphaDb.asset.findFirst({
      where: { id: "asset-beta-existing" },
    });
    assert.equal(crossAsset, null, "Tenant Alpha cannot see Tenant Beta asset");

    // Direct lookup of Beta inventory item with Alpha tenant scope returns null
    const crossInv = await alphaDb.inventoryItem.findFirst({
      where: { id: "inv-beta-part" },
    });
    assert.equal(crossInv, null, "Tenant Alpha cannot see Tenant Beta inventory");
  });

  // 16. Rate-Limit Cleanup
  await t.test("16. Rate-limit cleanup: Expired records deleted and active preserved", async () => {
    process.env.CRON_SECRET = "staging_super_secret_cron_token_12345678";

    // A. Unauthenticated cron call -> 401
    const unauthReq = new NextRequest("http://localhost:3000/api/cron/cleanup-rate-limits");
    const unauthRes = await cleanupRateLimitsCron(unauthReq);
    assert.equal(unauthRes.status, 401, "Cron request without Bearer token must return 401");

    // B. Invalid secret -> 401
    const badSecretReq = new NextRequest("http://localhost:3000/api/cron/cleanup-rate-limits", {
      headers: { Authorization: "Bearer wrong-secret" },
    });
    const badSecretRes = await cleanupRateLimitsCron(badSecretReq);
    assert.equal(badSecretRes.status, 401, "Cron request with wrong token must return 401");

    // C. Valid secret -> 200 and expired records deleted
    const validReq = new NextRequest("http://localhost:3000/api/cron/cleanup-rate-limits", {
      headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` },
    });
    const validRes = await cleanupRateLimitsCron(validReq);
    assert.equal(validRes.status, 200, "Authorized cron request must return 200");

    const json = await validRes.json();
    assert.equal(json.success, true);
    assert.equal(json.deletedCount, 2, "Both expired records should be deleted");

    // Active records preserved and expired records eliminated
    assert.equal(store.rateLimits.find((r) => r.id === "rl-expired-1"), undefined);
    assert.equal(store.rateLimits.find((r) => r.id === "rl-expired-2"), undefined);
    assert.ok(store.rateLimits.find((r) => r.id === "rl-active-1"));
    const now = new Date();
    assert.ok(store.rateLimits.every((r) => r.expiresAt >= now));
  });

  // 17. Connection Pool & Clean Execution
  await t.test("17. Database connection stability & error safety", async () => {
    // Assert all 14 models covered by tenant-scoped client
    assert.equal(TENANT_OWNED_MODELS.length, 14);

    // Verify error responses do not leak internal SQL strings
    const badReq = new NextRequest("http://localhost:3000/api/cron/cleanup-rate-limits", {
      headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` },
    });

    // Temporarily inject error to verify failure masking
    const originalDeleteMany = mockPrisma.rateLimit.deleteMany;
    mockPrisma.rateLimit.deleteMany = async () => {
      throw new Error("FATAL: connection pool timeout at 10.0.0.1:5432 with password redacted");
    };

    const errRes = await cleanupRateLimitsCron(badReq);
    assert.equal(errRes.status, 500);
    const errJson = await errRes.json();
    assert.equal(errJson.success, false);
    assert.equal(errJson.error, "Internal server error during rate limit cleanup.");
    assert.ok(!JSON.stringify(errJson).includes("10.0.0.1"), "Must not leak internal IP or DB details");

    mockPrisma.rateLimit.deleteMany = originalDeleteMany;
  });
});
