import test, { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { __setTestPrismaClient } from "../src/lib/db";
import { __setTestSessionUser } from "../src/lib/auth/session";
import { __resetTestRateLimits } from "../src/lib/rate-limit";
import { createWorkOrder, updateWorkOrder } from "../src/app/actions/work-orders";
import { WorkOrderService } from "../src/lib/services/work-order.service";
import { createWorkOrderSchema, updateWorkOrderSchema } from "../src/lib/validation/schemas";

type Role = "OWNER" | "ADMIN" | "MANAGER" | "TECHNICIAN" | "REQUESTER";

describe("RESPONSIVE WORK ORDER FORMS & STATUS MANAGEMENT SUITE", () => {
  const TENANT_A = "tenant-a-1111-2222-333333333333";
  const TENANT_B = "tenant-b-9999-8888-777777777777";

  const adminUser = {
    id: "user-admin-1",
    email: "admin@tenant-a.com",
    role: "ADMIN" as Role,
    tenantId: TENANT_A,
    status: "ACTIVE" as const,
    firstName: "Admin",
    lastName: "User",
  };

  const techUserA = {
    id: "user-tech-1",
    email: "tech@tenant-a.com",
    role: "TECHNICIAN" as Role,
    tenantId: TENANT_A,
    status: "ACTIVE" as const,
    firstName: "Alex",
    lastName: "Tech",
  };

  const techUserB = {
    id: "user-tech-b",
    email: "tech@tenant-b.com",
    role: "TECHNICIAN" as Role,
    tenantId: TENANT_B,
    status: "ACTIVE" as const,
    firstName: "Bob",
    lastName: "TechB",
  };

  const requesterUser = {
    id: "user-req-1",
    email: "req@tenant-a.com",
    role: "REQUESTER" as Role,
    tenantId: TENANT_A,
    status: "ACTIVE" as const,
    firstName: "Rachel",
    lastName: "Req",
  };

  const assetA = {
    id: "asset-a-101",
    tenantId: TENANT_A,
    name: "Air Handling Unit 102",
    assetCode: "AHU-102",
    status: "OPERATIONAL",
  };

  const assetB = {
    id: "asset-b-202",
    tenantId: TENANT_B,
    name: "Foreign Conveyor",
    assetCode: "CNV-999",
    status: "OPERATIONAL",
  };

  let workOrdersStore: any[] = [];
  let maintenanceRecordsStore: any[] = [];
  let auditLogsStore: any[] = [];

  const mockDb: any = {
    asset: {
      findFirst: async ({ where }: any) => {
        if (where.tenantId === TENANT_A && where.id === assetA.id) return assetA;
        if (where.tenantId === TENANT_B && where.id === assetB.id) return assetB;
        return null;
      },
      update: async ({ where, data }: any) => {
        if (where.id === assetA.id) {
          Object.assign(assetA, data);
          return assetA;
        }
        return null;
      },
    },
    user: {
      findFirst: async ({ where }: any) => {
        if (where.tenantId === TENANT_A && where.id === techUserA.id) return techUserA;
        if (where.tenantId === TENANT_A && where.id === adminUser.id) return adminUser;
        if (where.tenantId === TENANT_B && where.id === techUserB.id) return techUserB;
        return null;
      },
    },
    workOrder: {
      create: async ({ data }: any) => {
        const id = `wo-${Date.now()}-${Math.random().toString(36).substring(7)}`;
        const record = {
          id,
          tenantId: data.tenant?.connect?.id || data.tenantId,
          workOrderNumber: data.workOrderNumber,
          title: data.title,
          description: data.description,
          assetId: data.asset?.connect?.id || data.assetId,
          priority: data.priority,
          maintenanceType: data.maintenanceType,
          technicianId: data.technician?.connect?.id || data.technicianId || null,
          dueDate: data.dueDate,
          status: data.status,
          completedAt: data.completedAt || null,
          actualCost: data.actualCost || null,
          notes: data.notes || null,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        workOrdersStore.push(record);
        return record;
      },
      findFirst: async ({ where }: any) => {
        return (
          workOrdersStore.find((wo) => {
            if (where.tenantId && wo.tenantId !== where.tenantId) return false;
            if (where.id && wo.id !== where.id) return false;
            return true;
          }) || null
        );
      },
      findFirstOrThrow: async ({ where }: any) => {
        const wo = workOrdersStore.find((w) => {
          if (where.tenantId && w.tenantId !== where.tenantId) return false;
          if (where.id && w.id !== where.id) return false;
          return true;
        });
        if (!wo) throw new Error("Work order not found in mock store");
        return wo;
      },
      update: async ({ where, data, include }: any) => {
        const index = workOrdersStore.findIndex((w) => w.id === where.id);
        if (index === -1) throw new Error("Work order not found for update");
        const existing = workOrdersStore[index];
        const updated = { ...existing, ...data, updatedAt: new Date() };
        workOrdersStore[index] = updated;

        return {
          ...updated,
          asset: assetA,
          technician: updated.technicianId ? techUserA : null,
        };
      },
    },
    maintenanceRecord: {
      create: async ({ data }: any) => {
        const record = {
          id: `mr-${Date.now()}-${Math.random().toString(36).substring(7)}`,
          ...data,
          createdAt: new Date(),
        };
        maintenanceRecordsStore.push(record);
        return record;
      },
      findFirst: async ({ where }: any) => {
        return (
          maintenanceRecordsStore.find((mr) => {
            if (where.tenantId && mr.tenantId !== where.tenantId) return false;
            if (where.workOrderId && mr.workOrderId !== where.workOrderId) return false;
            return true;
          }) || null
        );
      },
    },
    auditLog: {
      create: async ({ data }: any) => {
        const record = {
          id: `audit-${Date.now()}-${Math.random()}`,
          ...data,
          createdAt: new Date(),
        };
        auditLogsStore.push(record);
        return record;
      },
    },
    $transaction: async (fn: any) => {
      if (typeof fn === "function") {
        return await fn(mockDb);
      }
      return fn;
    },
  };

  beforeEach(() => {
    __setTestPrismaClient(mockDb);
    __setTestSessionUser(adminUser as any);
    __resetTestRateLimits();
    workOrdersStore = [];
    maintenanceRecordsStore = [];
    auditLogsStore = [];
  });

  describe("1. Work Order Creation with Status & Conditional Fields", () => {
    it("creates work order with status ON_HOLD and preserves holdReason in notes", async () => {
      const formData = new FormData();
      formData.append("title", "Overhaul Fan Assembly");
      formData.append("description", "Inspect belts and bearings");
      formData.append("assetId", assetA.id);
      formData.append("priority", "HIGH");
      formData.append("maintenanceType", "CORRECTIVE");
      formData.append("status", "ON_HOLD");
      formData.append("holdReason", "Awaiting replacement belts from supplier");

      const result = await createWorkOrder(formData);
      assert.equal(result.success, true);
      assert.ok(result.workOrderId);

      const created = workOrdersStore.find((wo) => wo.id === result.workOrderId);
      assert.ok(created);
      assert.equal(created.status, "ON_HOLD");
      assert.match(created.notes, /Awaiting replacement belts from supplier/);
      assert.match(created.notes, /\[Hold Reason:/);
    });

    it("creates work order with status COMPLETED, records cost/notes, and generates maintenance record", async () => {
      const formData = new FormData();
      formData.append("title", "Emergency Valve Calibration");
      formData.append("assetId", assetA.id);
      formData.append("priority", "CRITICAL");
      formData.append("status", "COMPLETED");
      formData.append("actualCost", "350.50");
      formData.append("laborHours", "3.5");
      formData.append("completionNotes", "Recalibrated pressure relief valve; tested within safe tolerances.");

      const result = await createWorkOrder(formData);
      assert.equal(result.success, true);

      const created = workOrdersStore.find((wo) => wo.id === result.workOrderId);
      assert.ok(created);
      assert.equal(created.status, "COMPLETED");
      assert.equal(created.actualCost, 350.5);
      assert.ok(created.completedAt);
      assert.match(created.notes, /Recalibrated pressure relief valve/);
      assert.match(created.notes, /3.5 hrs/);

      // Verify maintenance record creation
      const record = maintenanceRecordsStore.find((mr) => mr.workOrderId === created.id);
      assert.ok(record, "Maintenance record must be created when work order is directly completed");
      assert.equal(record.cost, 350.5);
      assert.equal(record.assetId, assetA.id);
    });
  });

  describe("2. Work Order Updating & Dynamic Status Transitions", () => {
    it("updates work order from OPEN to ON_HOLD with holdReason", async () => {
      const initialWo = {
        id: "wo-test-01",
        tenantId: TENANT_A,
        workOrderNumber: "WO-10001",
        title: "Pump Overhaul",
        description: "Routine pump maintenance",
        assetId: assetA.id,
        technicianId: techUserA.id,
        priority: "MEDIUM",
        maintenanceType: "CORRECTIVE",
        status: "OPEN",
        dueDate: null,
        completedAt: null,
        actualCost: null,
        notes: null,
      };
      workOrdersStore.push(initialWo);

      const formData = new FormData();
      formData.append("workOrderId", initialWo.id);
      formData.append("title", "Pump Overhaul - Extended");
      formData.append("assetId", assetA.id);
      formData.append("technicianId", techUserA.id);
      formData.append("priority", "HIGH");
      formData.append("maintenanceType", "CORRECTIVE");
      formData.append("status", "ON_HOLD");
      formData.append("holdReason", "Waiting for manufacturer safety clearance");

      const res = await updateWorkOrder(formData);
      assert.equal(res.success, true);

      const updated = workOrdersStore.find((w) => w.id === initialWo.id);
      assert.equal(updated.title, "Pump Overhaul - Extended");
      assert.equal(updated.status, "ON_HOLD");
      assert.match(updated.notes, /Waiting for manufacturer safety clearance/);
    });

    it("updates work order to COMPLETED, recording cost, notes, and maintenance record", async () => {
      const initialWo = {
        id: "wo-test-02",
        tenantId: TENANT_A,
        workOrderNumber: "WO-10002",
        title: "Filter Replacement",
        assetId: assetA.id,
        technicianId: techUserA.id,
        priority: "MEDIUM",
        maintenanceType: "PREVENTIVE",
        status: "IN_PROGRESS",
        dueDate: null,
        completedAt: null,
        actualCost: null,
        notes: null,
      };
      workOrdersStore.push(initialWo);

      const formData = new FormData();
      formData.append("workOrderId", initialWo.id);
      formData.append("title", "Filter Replacement");
      formData.append("assetId", assetA.id);
      formData.append("technicianId", techUserA.id);
      formData.append("priority", "MEDIUM");
      formData.append("maintenanceType", "PREVENTIVE");
      formData.append("status", "COMPLETED");
      formData.append("actualCost", "175.25");
      formData.append("laborHours", "1.5");
      formData.append("completionNotes", "Replaced HEPA primary filter and sanitized plenum chamber.");

      const res = await updateWorkOrder(formData);
      assert.equal(res.success, true);

      const updated = workOrdersStore.find((w) => w.id === initialWo.id);
      assert.equal(updated.status, "COMPLETED");
      assert.equal(updated.actualCost, 175.25);
      assert.ok(updated.completedAt);
      assert.match(updated.notes, /Replaced HEPA primary filter/);

      // Verify maintenance record created
      const mRecord = maintenanceRecordsStore.find((mr) => mr.workOrderId === initialWo.id);
      assert.ok(mRecord);
      assert.equal(mRecord.cost, 175.25);
    });
  });

  describe("3. Multi-Tenant Isolation & Role Boundaries for Work Order Updates", () => {
    it("rejects attempt to edit work order belonging to another tenant", async () => {
      const foreignWo = {
        id: "wo-foreign-99",
        tenantId: TENANT_B,
        workOrderNumber: "WO-99999",
        title: "Foreign Work Order",
        assetId: assetB.id,
        technicianId: null,
        priority: "LOW",
        maintenanceType: "CORRECTIVE",
        status: "OPEN",
      };
      workOrdersStore.push(foreignWo);

      const formData = new FormData();
      formData.append("workOrderId", foreignWo.id);
      formData.append("title", "Hacked Title");
      formData.append("assetId", assetA.id);

      await assert.rejects(
        async () => {
          await updateWorkOrder(formData);
        },
        /Work order not found/
      );
    });

    it("rejects assigning an asset belonging to another tenant", async () => {
      const wo = {
        id: "wo-test-03",
        tenantId: TENANT_A,
        workOrderNumber: "WO-10003",
        title: "Local Task",
        assetId: assetA.id,
        status: "OPEN",
        priority: "LOW",
        maintenanceType: "CORRECTIVE",
      };
      workOrdersStore.push(wo);

      const formData = new FormData();
      formData.append("workOrderId", wo.id);
      formData.append("title", "Local Task");
      formData.append("assetId", assetB.id); // Foreign asset from Tenant B

      await assert.rejects(
        async () => {
          await updateWorkOrder(formData);
        },
        /Asset not found or does not belong to this organization/
      );
    });

    it("rejects assigning a technician belonging to another tenant", async () => {
      const wo = {
        id: "wo-test-04",
        tenantId: TENANT_A,
        workOrderNumber: "WO-10004",
        title: "Local Task",
        assetId: assetA.id,
        status: "OPEN",
        priority: "LOW",
        maintenanceType: "CORRECTIVE",
      };
      workOrdersStore.push(wo);

      const formData = new FormData();
      formData.append("workOrderId", wo.id);
      formData.append("title", "Local Task");
      formData.append("assetId", assetA.id);
      formData.append("technicianId", techUserB.id); // Foreign technician from Tenant B

      await assert.rejects(
        async () => {
          await updateWorkOrder(formData);
        },
        /Technician not found or invalid organization/
      );
    });

    it("forbids requesters from updating work orders", async () => {
      __setTestSessionUser(requesterUser as any);

      const formData = new FormData();
      formData.append("workOrderId", "wo-any");
      formData.append("title", "Test");
      formData.append("assetId", assetA.id);

      await assert.rejects(
        async () => {
          await updateWorkOrder(formData);
        },
        /Requesters are not permitted to modify work orders/
      );
    });
  });

  describe("4. Schema Validation & Defensive Boundaries", () => {
    it("validates createWorkOrderSchema with status, holdReason, and completion fields", () => {
      const validHold = createWorkOrderSchema.parse({
        title: "Test Task",
        assetId: assetA.id,
        status: "ON_HOLD",
        holdReason: "Parts arriving tomorrow",
      });
      assert.equal(validHold.status, "ON_HOLD");
      assert.equal(validHold.holdReason, "Parts arriving tomorrow");

      const validComplete = createWorkOrderSchema.parse({
        title: "Finished Task",
        assetId: assetA.id,
        status: "COMPLETED",
        actualCost: "250.75",
        laborHours: "4",
        completionNotes: "All operational checks passed",
      });
      assert.equal(validComplete.status, "COMPLETED");
      assert.equal(validComplete.actualCost, 250.75);
      assert.equal(validComplete.laborHours, 4);
    });

    it("rejects negative costs or negative labor hours", () => {
      assert.throws(() => {
        createWorkOrderSchema.parse({
          title: "Invalid Cost",
          assetId: assetA.id,
          actualCost: "-10",
        });
      }, /Cost cannot be negative/);

      assert.throws(() => {
        updateWorkOrderSchema.parse({
          workOrderId: "wo-1",
          title: "Invalid Labor",
          assetId: assetA.id,
          laborHours: "-2.5",
        });
      }, /Labor hours cannot be negative/);
    });
  });

  describe("5. Responsive Layout & Interactive Component Verification", () => {
    it("verifies CreateWorkOrderSheet has responsive dialog classes, dynamic sections, and preset buttons", () => {
      const filePath = path.resolve(process.cwd(), "src/components/work-orders/CreateWorkOrderSheet.tsx");
      const content = fs.readFileSync(filePath, "utf-8");

      // Responsive container sizing for mobile & desktop
      assert.ok(content.includes("w-[calc(100vw-1.5rem)]"), "Must enforce responsive width on mobile");
      assert.ok(content.includes("max-h-[90dvh]"), "Must enforce max-h-[90dvh] to prevent virtual keyboard clipping");
      assert.ok(content.includes("overflow-y-auto"), "Must support vertical scrolling");

      // Dynamic sections
      assert.ok(content.includes('status === "ON_HOLD"'), "Must dynamically render On Hold section");
      assert.ok(content.includes("holdReason"), "Must include holdReason field");
      assert.ok(content.includes("HOLD_REASON_PRESETS"), "Must provide quick hold reason presets");
      assert.ok(content.includes('status === "COMPLETED"'), "Must dynamically render Completed section");
      assert.ok(content.includes("actualCost"), "Must include actualCost input");
      assert.ok(content.includes("laborHours"), "Must include laborHours input");
      assert.ok(content.includes("completionNotes"), "Must include completionNotes textarea");

      // Responsive footer
      assert.ok(
        content.includes("flex-col-reverse sm:flex-row"),
        "Footer buttons must stack on mobile and row on tablet/desktop"
      );
    });

    it("verifies EditWorkOrderSheet has responsive dialog classes, dynamic sections, and save button", () => {
      const filePath = path.resolve(process.cwd(), "src/components/work-orders/EditWorkOrderSheet.tsx");
      const content = fs.readFileSync(filePath, "utf-8");

      assert.ok(content.includes("w-[calc(100vw-1.5rem)]"), "Must enforce responsive width on mobile");
      assert.ok(content.includes("max-h-[90dvh]"), "Must enforce max-h-[90dvh]");
      assert.ok(content.includes('status === "ON_HOLD"'), "Must dynamically render On Hold section");
      assert.ok(content.includes('status === "COMPLETED"'), "Must dynamically render Completed section");
      assert.ok(content.includes("updateWorkOrder"), "Must submit via updateWorkOrder action");
      assert.ok(content.includes("flex-col-reverse sm:flex-row"), "Footer buttons must be responsive");
    });

    it("verifies WorkOrderDetailSheet has Edit action and responsive container", () => {
      const filePath = path.resolve(process.cwd(), "src/components/work-orders/WorkOrderDetailSheet.tsx");
      const content = fs.readFileSync(filePath, "utf-8");

      assert.ok(content.includes("w-[calc(100vw-1.5rem)]"), "Must enforce responsive width on mobile");
      assert.ok(content.includes("max-h-[90dvh]"), "Must enforce max-h-[90dvh]");
      assert.ok(content.includes("onEdit"), "Must support onEdit prop");
      assert.ok(content.includes("Edit"), "Must render Edit button");
    });

    it("verifies all core dialogs enforce responsive mobile widths", () => {
      const dialogFiles = [
        "src/components/requests/CreateRequestDialog.tsx",
        "src/components/requests/ConvertRequestModal.tsx",
        "src/components/inventory/AddPartDialog.tsx",
        "src/components/inventory/AdjustStockModal.tsx",
        "src/components/maintenance/CreatePlanDialog.tsx",
        "src/components/assets/RegisterAssetSheet.tsx",
        "src/components/assets/EditAssetSheet.tsx",
        "src/components/assets/AssetDetailSheet.tsx",
      ];

      for (const relPath of dialogFiles) {
        const fullPath = path.resolve(process.cwd(), relPath);
        const code = fs.readFileSync(fullPath, "utf-8");
        assert.ok(
          code.includes("w-[calc(100vw-1.5rem)]"),
          `File ${relPath} must have responsive container width w-[calc(100vw-1.5rem)]`
        );
        assert.ok(
          code.includes("max-h-[90dvh]"),
          `File ${relPath} must have max-h-[90dvh] for mobile browser address bars`
        );
      }
    });
  });
});
