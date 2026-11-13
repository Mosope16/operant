import test, { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { AssetService } from "../src/lib/services/asset.service";
import { __setTestPrismaClient } from "../src/lib/db";
import { __setTestSessionUser } from "../src/lib/auth/session";
import { __resetTestRateLimits } from "../src/lib/rate-limit";
import { updateAsset } from "../src/app/actions/assets";
import { updateAssetSchema } from "../src/lib/validation/schemas";
import { Prisma } from "@prisma/client";

type Role = "OWNER" | "ADMIN" | "MANAGER" | "TECHNICIAN" | "REQUESTER";

describe("ASSET EDITING & UPDATE VERIFICATION SUITE", () => {
  const TENANT_A = "tenant-a-1111-2222-333333333333";
  const TENANT_B = "tenant-b-9999-8888-777777777777";

  const adminUser = {
    id: "user-admin-1",
    email: "admin@tenant-a.com",
    role: "ADMIN" as Role,
    tenantId: TENANT_A,
    status: "ACTIVE" as const,
    name: "Admin User",
  };

  const requesterUser = {
    id: "user-requester-1",
    email: "requester@tenant-a.com",
    role: "REQUESTER" as Role,
    tenantId: TENANT_A,
    status: "ACTIVE" as const,
    name: "Requester User",
  };

  const categoryA = { id: "cat-1111-aaaa-bbbb-cccccccccccc", name: "Heavy Machinery", tenantId: TENANT_A };
  const departmentA = { id: "dept-2222-aaaa-bbbb-cccccccccccc", name: "HVAC & Facilities", tenantId: TENANT_A };
  const locationA = { id: "loc-3333-aaaa-bbbb-cccccccccccc", name: "Boiler Room 4", tenantId: TENANT_A };

  const categoryB = { id: "cat-9999-xxxx-yyyy-zzzzzzzzzzzz", name: "Cross-Tenant Cat", tenantId: TENANT_B };
  const departmentB = { id: "dept-9999-xxxx-yyyy-zzzzzzzzzzzz", name: "Cross-Tenant Dept", tenantId: TENANT_B };
  const locationB = { id: "loc-9999-xxxx-yyyy-zzzzzzzzzzzz", name: "Cross-Tenant Loc", tenantId: TENANT_B };

  let assetsStore: any[] = [];
  let auditLogsStore: any[] = [];

  const mockDb: any = {
    assetCategory: {
      findFirst: async ({ where }: any) => {
        if (where.tenantId === TENANT_A && where.id === categoryA.id) return categoryA;
        if (where.tenantId === TENANT_B && where.id === categoryB.id) return categoryB;
        return null;
      },
    },
    department: {
      findFirst: async ({ where }: any) => {
        if (where.tenantId === TENANT_A && where.id === departmentA.id) return departmentA;
        if (where.tenantId === TENANT_B && where.id === departmentB.id) return departmentB;
        return null;
      },
    },
    location: {
      findFirst: async ({ where }: any) => {
        if (where.tenantId === TENANT_A && where.id === locationA.id) return locationA;
        if (where.tenantId === TENANT_B && where.id === locationB.id) return locationB;
        return null;
      },
    },
    auditLog: {
      create: async ({ data }: any) => {
        const record = { id: `audit-${Date.now()}-${Math.random()}`, ...data, createdAt: new Date() };
        auditLogsStore.push(record);
        return record;
      },
    },
    asset: {
      findFirst: async ({ where }: any) => {
        return (
          assetsStore.find((a) => {
            if (where.tenantId && a.tenantId !== where.tenantId) return false;
            if (where.id) {
              if (typeof where.id === "object" && where.id.not) {
                if (a.id === where.id.not) return false;
              } else if (a.id !== where.id) {
                return false;
              }
            }
            if (where.assetCode) {
              if (typeof where.assetCode === "object" && where.assetCode.equals) {
                return a.assetCode.toLowerCase() === where.assetCode.equals.toLowerCase();
              }
              return a.assetCode === where.assetCode;
            }
            return true;
          }) || null
        );
      },
      update: async ({ where, data, include }: any) => {
        const index = assetsStore.findIndex((a) => a.id === where.id);
        if (index === -1) throw new Error("Asset not found in mock store");
        const existing = assetsStore[index];
        const updated = {
          ...existing,
          ...data,
          updatedAt: new Date(),
        };
        assetsStore[index] = updated;

        return {
          ...updated,
          category: include?.category ? categoryA : undefined,
          department: include?.department ? departmentA : undefined,
          location: include?.location ? locationA : undefined,
          maintenanceRecords: [],
          maintenancePlans: [],
        };
      },
    },
    $transaction: async (fn: any) => fn(mockDb),
    getTenantDb: (tenantId: string) => ({
      ...mockDb,
      $transaction: async (fn: any) => fn(mockDb),
    }),
  };

  beforeEach(() => {
    __setTestPrismaClient(mockDb);
    __resetTestRateLimits();
    auditLogsStore = [];
    assetsStore = [
      {
        id: "asset-100",
        tenantId: TENANT_A,
        assetCode: "AST-0001",
        name: "Main Air Handling Unit",
        categoryId: categoryA.id,
        departmentId: departmentA.id,
        locationId: locationA.id,
        status: "OPERATIONAL",
        description: "Primary AHU for Floor 1",
        manufacturer: "Trane",
        model: "TR-2000",
        serialNumber: "SN-12345",
        condition: "Good",
        purchaseCost: new Prisma.Decimal("12500.00"),
        purchaseDate: new Date("2024-01-15"),
        warrantyExpiry: new Date("2027-01-15"),
        installationDate: new Date("2024-02-01"),
        createdAt: new Date("2024-01-15"),
        updatedAt: new Date("2024-01-15"),
      },
      {
        id: "asset-101",
        tenantId: TENANT_A,
        assetCode: "AST-0002",
        name: "Backup Generator",
        categoryId: categoryA.id,
        departmentId: null,
        locationId: null,
        status: "OPERATIONAL",
        createdAt: new Date("2024-01-15"),
        updatedAt: new Date("2024-01-15"),
      },
      {
        id: "asset-200",
        tenantId: TENANT_B,
        assetCode: "AST-B-0001",
        name: "Tenant B Asset",
        categoryId: categoryB.id,
        departmentId: departmentB.id,
        locationId: locationB.id,
        status: "OPERATIONAL",
        createdAt: new Date("2024-01-15"),
        updatedAt: new Date("2024-01-15"),
      },
    ];
  });

  describe("1. AssetService.updateAsset Core Functionality", () => {
    it("successfully updates all editable fields on an existing asset", async () => {
      const updated = await AssetService.updateAsset(
        TENANT_A,
        "asset-100",
        {
          name: "Upgraded AHU Unit Alpha",
          assetCode: "AST-0001-MOD",
          categoryId: categoryA.id,
          status: "UNDER_MAINTENANCE",
          departmentId: departmentA.id,
          locationId: locationA.id,
          manufacturer: "Trane Commercial",
          model: "TR-2500-X",
          serialNumber: "SN-99999",
          condition: "Fair",
          purchaseCost: 15000,
          purchaseDate: new Date("2024-01-15"),
          warrantyExpiry: new Date("2028-01-15"),
          installationDate: new Date("2024-02-10"),
          description: "Overhauled filter banks and motor assembly",
        },
        adminUser.id
      );

      assert.equal(updated.name, "Upgraded AHU Unit Alpha");
      assert.equal(updated.assetCode, "AST-0001-MOD");
      assert.equal(updated.status, "UNDER_MAINTENANCE");
      assert.equal(updated.manufacturer, "Trane Commercial");
      assert.equal(updated.model, "TR-2500-X");
      assert.equal(updated.serialNumber, "SN-99999");
      assert.equal(updated.condition, "Fair");
      assert.equal(updated.purchaseCost, 15000);
      assert.equal(updated.description, "Overhauled filter banks and motor assembly");

      // Verify audit log
      assert.equal(auditLogsStore.length, 1);
      assert.equal(auditLogsStore[0].action, "UPDATE_ASSET");
      assert.equal(auditLogsStore[0].entity, "Asset");
      assert.equal(auditLogsStore[0].entityId, "asset-100");
    });

    it("allows retaining the existing assetCode without false conflict error", async () => {
      const updated = await AssetService.updateAsset(TENANT_A, "asset-100", {
        name: "Renamed AHU",
        assetCode: "AST-0001", // Unchanged code
        categoryId: categoryA.id,
        status: "OPERATIONAL",
      });

      assert.equal(updated.name, "Renamed AHU");
      assert.equal(updated.assetCode, "AST-0001");
    });

    it("rejects duplicate assetCode within the same tenant", async () => {
      await assert.rejects(
        async () => {
          await AssetService.updateAsset(TENANT_A, "asset-100", {
            name: "Duplicate Attempt",
            assetCode: "AST-0002", // Already belongs to asset-101 in Tenant A
            categoryId: categoryA.id,
            status: "OPERATIONAL",
          });
        },
        /already exists in your organization/i,
        "Should reject duplicate asset code in the same tenant"
      );
    });

    it("allows using an assetCode that exists in another tenant (tenant isolation)", async () => {
      // AST-B-0001 exists in Tenant B, but not Tenant A
      const updated = await AssetService.updateAsset(TENANT_A, "asset-100", {
        name: "Cross-Tenant Code OK",
        assetCode: "AST-B-0001",
        categoryId: categoryA.id,
        status: "OPERATIONAL",
      });

      assert.equal(updated.assetCode, "AST-B-0001");
    });
  });

  describe("2. Strict Multi-Tenant Isolation & Cross-Tenant Rejection", () => {
    it("rejects attempt by Tenant A to update an asset belonging to Tenant B", async () => {
      await assert.rejects(
        async () => {
          await AssetService.updateAsset(TENANT_A, "asset-200", {
            name: "Malicious Edit",
            assetCode: "AST-MALICIOUS",
            categoryId: categoryA.id,
            status: "OPERATIONAL",
          });
        },
        /Asset not found or access denied/i
      );
    });

    it("rejects updating an asset with a category belonging to another tenant", async () => {
      await assert.rejects(
        async () => {
          await AssetService.updateAsset(TENANT_A, "asset-100", {
            name: "Invalid Category Asset",
            assetCode: "AST-0001",
            categoryId: categoryB.id, // Belongs to Tenant B
            status: "OPERATIONAL",
          });
        },
        /Selected category does not exist in this organization/i
      );
    });

    it("rejects updating an asset with a department belonging to another tenant", async () => {
      await assert.rejects(
        async () => {
          await AssetService.updateAsset(TENANT_A, "asset-100", {
            name: "Invalid Department Asset",
            assetCode: "AST-0001",
            categoryId: categoryA.id,
            departmentId: departmentB.id, // Belongs to Tenant B
            status: "OPERATIONAL",
          });
        },
        /Selected department does not exist in this organization/i
      );
    });

    it("rejects updating an asset with a location belonging to another tenant", async () => {
      await assert.rejects(
        async () => {
          await AssetService.updateAsset(TENANT_A, "asset-100", {
            name: "Invalid Location Asset",
            assetCode: "AST-0001",
            categoryId: categoryA.id,
            locationId: locationB.id, // Belongs to Tenant B
            status: "OPERATIONAL",
          });
        },
        /Selected location does not exist in this organization/i
      );
    });
  });

  describe("3. updateAsset Server Action & RBAC Enforcement", () => {
    it("forbids requesters (without assets.manage permission) from editing assets", async () => {
      __setTestSessionUser(requesterUser as any);

      const formData = new FormData();
      formData.set("assetId", "asset-100");
      formData.set("name", "Requester Unauthorized Edit");
      formData.set("assetCode", "AST-0001");
      formData.set("categoryId", categoryA.id);

      await assert.rejects(
        async () => {
          await updateAsset(formData);
        },
        /Forbidden: You do not have permission to update assets/i
      );
    });

    it("allows administrators and managers to update assets via FormData", async () => {
      __setTestSessionUser(adminUser as any);

      const formData = new FormData();
      formData.set("assetId", "asset-100");
      formData.set("name", "Admin Authorized Update");
      formData.set("assetCode", "AST-0001");
      formData.set("categoryId", categoryA.id);
      formData.set("status", "FAULTY");
      formData.set("departmentId", departmentA.id);
      formData.set("locationId", locationA.id);
      formData.set("manufacturer", "Trane");
      formData.set("model", "TR-2000");
      formData.set("condition", "Needs Replacement");
      formData.set("purchaseCost", "8500.50");
      formData.set("description", "Bearing failure identified");

      const result = await updateAsset(formData);
      assert.ok(result.success);
      assert.equal(result.asset.name, "Admin Authorized Update");
      assert.equal(result.asset.status, "FAULTY");
      assert.equal(result.asset.condition, "Needs Replacement");
    });

    it("supports (assetId, formData) argument signature as well", async () => {
      __setTestSessionUser(adminUser as any);

      const formData = new FormData();
      formData.set("name", "Signature Test AHU");
      formData.set("assetCode", "AST-0001");
      formData.set("categoryId", categoryA.id);
      formData.set("status", "OPERATIONAL");

      const result = await updateAsset("asset-100", formData);
      assert.ok(result.success);
      assert.equal(result.asset.name, "Signature Test AHU");
    });
  });

  describe("4. Zod Schema Boundary Validation", () => {
    it("rejects payload missing required assetId, name, or categoryId", () => {
      assert.throws(() => {
        updateAssetSchema.parse({
          assetId: "",
          name: "Valid Name",
          assetCode: "AST-0001",
          categoryId: categoryA.id,
        });
      });

      assert.throws(() => {
        updateAssetSchema.parse({
          assetId: "asset-100",
          name: "",
          assetCode: "AST-0001",
          categoryId: categoryA.id,
        });
      });

      assert.throws(() => {
        updateAssetSchema.parse({
          assetId: "asset-100",
          name: "Valid Name",
          assetCode: "AST-0001",
          categoryId: "",
        });
      });
    });

    it("properly converts 'unassigned' string to null for locationId and departmentId", () => {
      const parsed = updateAssetSchema.parse({
        assetId: "asset-100",
        name: "Test Asset",
        assetCode: "AST-0001",
        categoryId: categoryA.id,
        locationId: "unassigned",
        departmentId: "unassigned",
      });

      assert.equal(parsed.locationId, null);
      assert.equal(parsed.departmentId, null);
    });

    it("rejects negative purchase cost", () => {
      assert.throws(() => {
        updateAssetSchema.parse({
          assetId: "asset-100",
          name: "Test Asset",
          assetCode: "AST-0001",
          categoryId: categoryA.id,
          purchaseCost: -50,
        });
      });
    });
  });
});
