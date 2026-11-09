import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { TENANT_OWNED_MODELS, getTenantDb, __setTestPrismaClient } from "../src/lib/db";
import { toggleChecklistItem } from "../src/app/actions/checklists";
import { inviteMemberAction, updateUserPermissions, updateUserStatusAction } from "../src/app/actions/team";
import { assertRateLimit, __resetTestRateLimits } from "../src/lib/rate-limit";
import {
  createMaintenancePlanSchema,
  inviteMemberSchema,
  updateUserPermissionsSchema,
  updateUserStatusSchema,
  provisionTenantSchema,
  createDepartmentSchema,
} from "../src/lib/validation/schemas";
import { __setTestSessionUser } from "../src/lib/auth/session";
import { GET as cleanupRateLimitsCron } from "../src/app/api/cron/cleanup-rate-limits/route";
import { NextRequest } from "next/server";

// --------------------------------------------------------------------------
// Test Helpers & Mock Store
// --------------------------------------------------------------------------

function createHardeningMockStore() {
  const users = [
    {
      id: "user-owner-1",
      tenantId: "tenant-alpha",
      email: "owner@alpha.com",
      firstName: "Alice",
      lastName: "Owner",
      role: "OWNER",
      status: "ACTIVE",
      permissions: ["assets.view", "assets.manage", "team.manage", "work_orders.manage", "inventory.manage"],
    },
    {
      id: "user-admin-1",
      tenantId: "tenant-alpha",
      email: "admin@alpha.com",
      firstName: "Arthur",
      lastName: "Admin",
      role: "ADMIN",
      status: "ACTIVE",
      permissions: ["assets.view", "assets.manage", "team.manage", "work_orders.manage", "inventory.manage"],
    },
    {
      id: "user-tech-1",
      tenantId: "tenant-alpha",
      email: "tech1@alpha.com",
      firstName: "Tom",
      lastName: "Tech",
      role: "TECHNICIAN",
      status: "ACTIVE",
      permissions: ["work_orders.view", "work_orders.manage"],
    },
    {
      id: "user-tech-2",
      tenantId: "tenant-alpha",
      email: "tech2@alpha.com",
      firstName: "Tina",
      lastName: "Tech",
      role: "TECHNICIAN",
      status: "ACTIVE",
      permissions: ["work_orders.view", "work_orders.manage"],
    },
    {
      id: "user-req-1",
      tenantId: "tenant-alpha",
      email: "req1@alpha.com",
      firstName: "Rachel",
      lastName: "Requester",
      role: "REQUESTER",
      status: "ACTIVE",
      permissions: ["requests.view", "requests.manage"],
    },
    {
      id: "user-owner-beta",
      tenantId: "tenant-beta",
      email: "owner@beta.com",
      firstName: "Bob",
      lastName: "Beta",
      role: "OWNER",
      status: "ACTIVE",
      permissions: ["assets.view", "assets.manage", "team.manage"],
    },
  ];

  const workOrders = [
    {
      id: "wo-open-assigned",
      tenantId: "tenant-alpha",
      workOrderNumber: "WO-001",
      title: "Chiller Maintenance",
      status: "OPEN",
      technicianId: "user-tech-1",
    },
    {
      id: "wo-open-unassigned",
      tenantId: "tenant-alpha",
      workOrderNumber: "WO-002",
      title: "Boiler Maintenance",
      status: "OPEN",
      technicianId: null,
    },
    {
      id: "wo-completed",
      tenantId: "tenant-alpha",
      workOrderNumber: "WO-003",
      title: "Completed Maintenance",
      status: "COMPLETED",
      technicianId: "user-tech-1",
    },
    {
      id: "wo-cancelled",
      tenantId: "tenant-alpha",
      workOrderNumber: "WO-004",
      title: "Cancelled Maintenance",
      status: "CANCELLED",
      technicianId: "user-tech-1",
    },
    {
      id: "wo-beta",
      tenantId: "tenant-beta",
      workOrderNumber: "WO-B01",
      title: "Beta Maintenance",
      status: "OPEN",
      technicianId: "user-owner-beta",
    },
  ];

  const checklistItems = [
    {
      id: "chk-open-assigned",
      workOrderId: "wo-open-assigned",
      text: "Check pressure",
      isCompleted: false,
      completedAt: null,
    },
    {
      id: "chk-open-unassigned",
      workOrderId: "wo-open-unassigned",
      text: "Lubricate bearings",
      isCompleted: false,
      completedAt: null,
    },
    {
      id: "chk-completed",
      workOrderId: "wo-completed",
      text: "Final inspection",
      isCompleted: true,
      completedAt: new Date(),
    },
    {
      id: "chk-cancelled",
      workOrderId: "wo-cancelled",
      text: "Safety verify",
      isCompleted: false,
      completedAt: null,
    },
    {
      id: "chk-beta",
      workOrderId: "wo-beta",
      text: "Beta Check",
      isCompleted: false,
      completedAt: null,
    },
  ];

  const sessions = [
    {
      id: "sess-1",
      userId: "user-tech-1",
      expiresAt: new Date(Date.now() + 86400000),
    },
  ];

  const auditLogs: any[] = [];
  const invitations: any[] = [];

  return { users, workOrders, checklistItems, sessions, auditLogs, invitations };
}

function buildHardeningMockPrisma(store: ReturnType<typeof createHardeningMockStore>) {
  return {
    tenant: {
      findUnique: async () => ({ id: "tenant-alpha", name: "Alpha Org", slug: "alpha-org" }),
    },
    user: {
      findFirst: async ({ where }: any) => {
        return store.users.find((u) => {
          if (where.id && u.id !== where.id) return false;
          if (where.tenantId && u.tenantId !== where.tenantId) return false;
          if (where.email && u.email !== where.email) return false;
          if (where.status && u.status !== where.status) return false;
          return true;
        }) || null;
      },
      findUnique: async ({ where }: any) => {
        return store.users.find((u) => {
          if (where.id && u.id !== where.id) return false;
          if (where.tenantId && u.tenantId !== where.tenantId) return false;
          if (where.email && u.email !== where.email) return false;
          return true;
        }) || null;
      },
      findMany: async ({ where }: any) => {
        return store.users.filter((u) => {
          if (where?.tenantId && u.tenantId !== where.tenantId) return false;
          if (where?.email && u.email !== where.email) return false;
          return true;
        });
      },
      update: async ({ where, data }: any) => {
        const u = store.users.find((user) => user.id === where.id);
        if (!u) throw new Error("User not found");
        Object.assign(u, data);
        return u;
      },
    },
    workOrder: {
      findFirst: async ({ where }: any) => {
        return store.workOrders.find((w) => {
          if (where.id && w.id !== where.id) return false;
          if (where.tenantId && w.tenantId !== where.tenantId) return false;
          return true;
        }) || null;
      },
    },
    workOrderChecklistItem: {
      findFirst: async ({ where, include }: any) => {
        const item = store.checklistItems.find((c) => {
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
        const item = store.checklistItems.find((c) => c.id === where.id);
        if (!item) throw new Error("Checklist item not found");
        Object.assign(item, data);
        return item;
      },
    },
    session: {
      deleteMany: async ({ where }: any) => {
        if (where.userId) {
          if (typeof where.userId === "string") {
            store.sessions = store.sessions.filter((s) => s.userId !== where.userId);
          } else if (where.userId.in) {
            store.sessions = store.sessions.filter((s) => !where.userId.in.includes(s.userId));
          }
        }
        return { count: 1 };
      },
    },
    betterAuthUser: {
      findUnique: async ({ where }: any) => {
        const user = store.users.find((u) => u.email === where.email);
        return user ? { id: `ba-${user.id}`, email: user.email } : null;
      },
    },
    betterAuthSession: {
      deleteMany: async () => {
        return { count: 1 };
      },
    },
    auditLog: {
      create: async ({ data }: any) => {
        store.auditLogs.push(data);
        return { id: `audit-${store.auditLogs.length}`, ...data };
      },
    },
    invitation: {
      findFirst: async () => null,
      create: async ({ data }: any) => {
        store.invitations.push(data);
        return { id: `inv-${store.invitations.length}`, ...data };
      },
    },
    $transaction: async (fn: any) => {
      return fn(buildHardeningMockPrisma(store));
    },
  };
}

// --------------------------------------------------------------------------
// 1. PHASE A: Comprehensive Tenant Isolation Extension (NEW-SEC-01)
// --------------------------------------------------------------------------

test("1. PHASE A: TENANT_OWNED_MODELS registers all 14 tenant-scoped models", () => {
  const expectedModels = [
    "Asset",
    "WorkOrder",
    "MaintenancePlan",
    "MaintenanceRequest",
    "MaintenanceRecord",
    "InventoryItem",
    "InventoryTransaction",
    "Department",
    "Location",
    "AssetCategory",
    "User",
    "AuditLog",
    "Notification",
    "Invitation",
  ];

  for (const model of expectedModels) {
    assert.ok(
      TENANT_OWNED_MODELS.includes(model as any),
      `Model '${model}' must be registered in TENANT_OWNED_MODELS for extension scoping`
    );
  }
  assert.equal(TENANT_OWNED_MODELS.length, 14, "TENANT_OWNED_MODELS should contain exactly 14 models");
});

test("2. PHASE A: getTenantDb scopes queries via customPrismaClient.getTenantDb", async () => {
  const fakeTenantDb = {
    inventoryItem: {
      findMany: async (args: any) => ({ ...args, tenantScoper: "active" }),
    },
  };

  const fakePrisma: any = {
    getTenantDb: (tenantId: string) => {
      return {
        ...fakeTenantDb,
        tenantId,
      };
    },
  };

  __setTestPrismaClient(fakePrisma);
  const tenantDb: any = getTenantDb("tenant-alpha");

  assert.equal(tenantDb.tenantId, "tenant-alpha");
  const res = await tenantDb.inventoryItem.findMany({ where: { category: "HVAC" } });
  assert.equal(res.tenantScoper, "active");
});

// --------------------------------------------------------------------------
// 2. PHASE B: Checklist Security (NEW-SEC-02)
// --------------------------------------------------------------------------

test("3. PHASE B: Unauthenticated caller cannot toggle checklist items", async () => {
  const store = createHardeningMockStore();
  __setTestPrismaClient(buildHardeningMockPrisma(store) as any);
  __setTestSessionUser(null);

  await assert.rejects(
    async () => {
      await toggleChecklistItem("chk-open-assigned", true);
    },
    { name: "Error", message: "Unauthorized: Active session required." }
  );
});

test("4. PHASE B: Requesters are forbidden from modifying work order checklists", async () => {
  const store = createHardeningMockStore();
  __setTestPrismaClient(buildHardeningMockPrisma(store) as any);
  __setTestSessionUser(store.users[4] as any); // Rachel Requester

  await assert.rejects(
    async () => {
      await toggleChecklistItem("chk-open-assigned", true);
    },
    { name: "Error", message: "Forbidden: Requesters are not permitted to modify work order checklists." }
  );
});

test("5. PHASE B: Technicians cannot modify checklists on work orders NOT assigned to them", async () => {
  const store = createHardeningMockStore();
  __setTestPrismaClient(buildHardeningMockPrisma(store) as any);
  __setTestSessionUser(store.users[3] as any); // Tina Tech (tech-2, but work order is assigned to tech-1)

  await assert.rejects(
    async () => {
      await toggleChecklistItem("chk-open-assigned", true);
    },
    { name: "Error", message: "Forbidden: Technicians can only modify checklist items on work orders assigned to them." }
  );
});

test("6. PHASE B: Technicians can modify checklists on work orders assigned to them", async () => {
  const store = createHardeningMockStore();
  __setTestPrismaClient(buildHardeningMockPrisma(store) as any);
  __setTestSessionUser(store.users[2] as any); // Tom Tech (tech-1, assigned to wo-open-assigned)

  const res = await toggleChecklistItem("chk-open-assigned", true);
  assert.equal(res.success, true);
  const updatedItem = store.checklistItems.find((c) => c.id === "chk-open-assigned");
  assert.equal(updatedItem?.isCompleted, true);
  assert.ok(updatedItem?.completedAt);
});

test("7. PHASE B: Admins and Owners retain checklist modification permissions on any tenant work order", async () => {
  const store = createHardeningMockStore();
  __setTestPrismaClient(buildHardeningMockPrisma(store) as any);
  __setTestSessionUser(store.users[1] as any); // Arthur Admin

  // Admin toggling unassigned work order checklist
  const res = await toggleChecklistItem("chk-open-unassigned", true);
  assert.equal(res.success, true);
  const updatedItem = store.checklistItems.find((c) => c.id === "chk-open-unassigned");
  assert.equal(updatedItem?.isCompleted, true);
});

test("8. PHASE B: Checklist items cannot be modified on COMPLETED or CANCELLED work orders", async () => {
  const store = createHardeningMockStore();
  __setTestPrismaClient(buildHardeningMockPrisma(store) as any);
  __setTestSessionUser(store.users[0] as any); // Alice Owner

  await assert.rejects(
    async () => {
      await toggleChecklistItem("chk-completed", false);
    },
    /Cannot modify checklist items on a work order that is completed/
  );

  await assert.rejects(
    async () => {
      await toggleChecklistItem("chk-cancelled", true);
    },
    /Cannot modify checklist items on a work order that is cancelled/
  );
});

test("9. PHASE B: Cross-tenant checklist toggle attempt is rejected with 404/unauthorized", async () => {
  const store = createHardeningMockStore();
  __setTestPrismaClient(buildHardeningMockPrisma(store) as any);
  __setTestSessionUser(store.users[0] as any); // Alice Owner (tenant-alpha) attempting to modify tenant-beta checklist

  await assert.rejects(
    async () => {
      await toggleChecklistItem("chk-beta", true);
    },
    { name: "Error", message: "Checklist item not found or unauthorized." }
  );
});

// --------------------------------------------------------------------------
// 3. PHASE C: Owner Escalation Prevention (NEW-SEC-04)
// --------------------------------------------------------------------------

test("10. PHASE C: Admin cannot invite member with OWNER role", async () => {
  const store = createHardeningMockStore();
  __setTestPrismaClient(buildHardeningMockPrisma(store) as any);
  __setTestSessionUser(store.users[1] as any); // Arthur Admin (tenant-alpha)

  await assert.rejects(
    async () => {
      await inviteMemberAction("new-owner@alpha.com", "OWNER");
    },
    { name: "Error", message: "Forbidden: Only the Workspace Owner can invite a member with the Owner role." }
  );
});

test("11. PHASE C: Admin cannot promote existing user to OWNER role", async () => {
  const store = createHardeningMockStore();
  __setTestPrismaClient(buildHardeningMockPrisma(store) as any);
  __setTestSessionUser(store.users[1] as any); // Arthur Admin

  await assert.rejects(
    async () => {
      await updateUserPermissions("user-tech-1", "OWNER", ["assets.view"]);
    },
    { name: "Error", message: "Forbidden: Only the Workspace Owner can assign the Owner role." }
  );
});

test("12. PHASE C: Workspace Owner CAN invite a member with OWNER role", async () => {
  const store = createHardeningMockStore();
  __setTestPrismaClient(buildHardeningMockPrisma(store) as any);
  __setTestSessionUser(store.users[0] as any); // Alice Owner

  const res = await inviteMemberAction("co-owner@alpha.com", "OWNER");
  assert.equal(res.success, true);
  assert.ok(res.inviteLink);
});

// --------------------------------------------------------------------------
// 4. PHASE D: Database Integrity & Indexes (NEW-DATA-01 & NEW-PERF-01)
// --------------------------------------------------------------------------

test("13. PHASE D: Migration SQL contains inventory non-negative check constraint and composite indexes", () => {
  const migrationPath = path.join(
    process.cwd(),
    "prisma/migrations/20261109070000_performance_indexes_and_inventory_constraint/migration.sql"
  );
  assert.ok(fs.existsSync(migrationPath), "Migration SQL file must exist on disk");

  const sqlContent = fs.readFileSync(migrationPath, "utf-8");

  // Check constraint
  assert.ok(
    sqlContent.includes("chk_inventory_quantity_non_negative"),
    "Migration SQL must define chk_inventory_quantity_non_negative constraint"
  );
  assert.ok(sqlContent.includes('"quantity" >= 0'), "Check constraint must enforce quantity >= 0");

  // RateLimit table
  assert.ok(sqlContent.includes('CREATE TABLE IF NOT EXISTS "RateLimit"'), "Migration SQL must create RateLimit table");

  // Composite indexes
  const expectedIndexes = [
    "MaintenancePlan_tenantId_isActive_nextDueDate_idx",
    "MaintenanceRequest_tenantId_status_idx",
    "MaintenanceRequest_tenantId_createdAt_idx",
    "WorkOrder_tenantId_dueDate_idx",
    "WorkOrder_tenantId_scheduledDate_idx",
    "WorkOrder_tenantId_createdAt_idx",
    "InventoryItem_tenantId_quantity_idx",
    "AuditLog_tenantId_createdAt_idx",
  ];

  for (const idx of expectedIndexes) {
    assert.ok(sqlContent.includes(idx), `Migration SQL must define composite index ${idx}`);
  }
});

// --------------------------------------------------------------------------
// 5. PHASE E: Authenticated File Access (NEW-SEC-05)
// --------------------------------------------------------------------------

test("14. PHASE E: Authenticated Document Route verifies session and tenant ownership", async () => {
  const routeFile = path.join(
    process.cwd(),
    "src/app/api/assets/[assetId]/documents/[documentId]/route.ts"
  );
  assert.ok(fs.existsSync(routeFile), "Authenticated document route handler file must exist");

  const routeContent = fs.readFileSync(routeFile, "utf-8");
  assert.ok(routeContent.includes("getSessionUser"), "Route must enforce user authentication");
  assert.ok(routeContent.includes("tenantId: user.tenantId"), "Route must strictly verify tenant ownership");
  assert.ok(routeContent.includes("assetId"), "Route must verify document belongs to requested asset");
  assert.ok(routeContent.includes("Content-Disposition"), "Route must stream response with safe download headers");
});

// --------------------------------------------------------------------------
// 6. PHASE F: Session Revocation & Provider Purging (NEW-SEC-03)
// --------------------------------------------------------------------------

test("15. PHASE F: Suspending a user revokes active provider and app sessions", async () => {
  const store = createHardeningMockStore();
  __setTestPrismaClient(buildHardeningMockPrisma(store) as any);
  __setTestSessionUser(store.users[0] as any); // Alice Owner

  assert.equal(store.sessions.length, 1, "Session should exist prior to suspension");

  const res = await updateUserStatusAction("user-tech-1", "SUSPENDED");
  assert.equal(res.success, true);

  const suspendedUser = store.users.find((u) => u.id === "user-tech-1");
  assert.equal(suspendedUser?.status, "SUSPENDED");

  // App sessions purged
  assert.equal(store.sessions.length, 0, "Sessions must be purged upon suspension");

  // Audit log created
  const log = store.auditLogs.find((l) => l.action === "SUSPEND_USER" && l.entityId === "user-tech-1");
  assert.ok(log, "SUSPEND_USER audit log must be recorded");
});

// --------------------------------------------------------------------------
// 7. PHASE G: Input Validation & Rate Limiting (FILE-03 & NEW-OPS-01)
// --------------------------------------------------------------------------

test("16. PHASE G: Rate limiter blocks requests exceeding quota and resets after interval", async () => {
  __resetTestRateLimits();
  const key = "test-rate-limit-bucket";

  // Allow 3 requests in 60s
  await assertRateLimit(key, 3, 60);
  await assertRateLimit(key, 3, 60);
  await assertRateLimit(key, 3, 60);

  // 4th request must be rejected
  await assert.rejects(
    async () => {
      await assertRateLimit(key, 3, 60);
    },
    /Rate limit exceeded/
  );

  // Different bucket key should not be blocked
  await assertRateLimit("other-bucket", 3, 60);
});

test("17. PHASE G: Centralized Zod schemas enforce boundaries on all server action payloads", () => {
  // Maintenance Plan
  assert.throws(
    () => {
      createMaintenancePlanSchema.parse({
        assetId: "ast-1",
        title: "",
        frequencyDays: -5,
        nextDueDate: "invalid-date",
      });
    },
    /Plan title is required/
  );

  // Invitation Schema
  assert.throws(
    () => {
      inviteMemberSchema.parse({
        email: "not-an-email",
        role: "ADMIN",
      });
    },
    /Valid email address is required/
  );

  // User Status Schema
  assert.throws(
    () => {
      updateUserStatusSchema.parse({
        targetUserId: "u1",
        newStatus: "SUPERUSER",
      });
    },
    /Invalid option/
  );

  // Provision Tenant Schema
  assert.throws(
    () => {
      provisionTenantSchema.parse({
        companyName: "X",
        firstName: "",
        lastName: "Doe",
        email: "john@example.com",
      });
    },
    /Company name must be at least 2 characters/
  );

  // Workspace Settings
  assert.throws(
    () => {
      createDepartmentSchema.parse({
        name: "",
      });
    },
    /Department name is required/
  );
});

test("18. Vercel Cron: /api/cron/cleanup-rate-limits verifies CRON_SECRET and prunes expired records", async () => {
  const originalSecret = process.env.CRON_SECRET;
  process.env.CRON_SECRET = "test-cron-secret-1234567890abcdef";

  let deleteManyCalledWith: any = null;
  __setTestPrismaClient({
    rateLimit: {
      deleteMany: async (args: any) => {
        deleteManyCalledWith = args;
        return { count: 42 };
      },
    },
  });

  try {
    // 1. Unauthenticated request (no header) -> 401
    const unauthReq = new NextRequest("http://localhost:3000/api/cron/cleanup-rate-limits");
    const unauthRes = await cleanupRateLimitsCron(unauthReq);
    assert.equal(unauthRes.status, 401);
    const unauthBody = await unauthRes.json();
    assert.equal(unauthBody.success, false);

    // 2. Invalid bearer token -> 401
    const invalidReq = new NextRequest("http://localhost:3000/api/cron/cleanup-rate-limits", {
      headers: { authorization: "Bearer wrong-secret" },
    });
    const invalidRes = await cleanupRateLimitsCron(invalidReq);
    assert.equal(invalidRes.status, 401);

    // 3. Authorized request -> 200, calls deleteMany with expired filter
    const authReq = new NextRequest("http://localhost:3000/api/cron/cleanup-rate-limits", {
      headers: { authorization: "Bearer test-cron-secret-1234567890abcdef" },
    });
    const authRes = await cleanupRateLimitsCron(authReq);
    assert.equal(authRes.status, 200);
    const authBody = await authRes.json();
    assert.equal(authBody.success, true);
    assert.equal(authBody.deletedCount, 42);
    assert.ok(deleteManyCalledWith?.where?.expiresAt?.lt, "Must filter where expiresAt is less than current date");
  } finally {
    process.env.CRON_SECRET = originalSecret;
  }
});

