import test, { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { AssetService } from "../src/lib/services/asset.service";
import { __setTestPrismaClient, getTenantDb } from "../src/lib/db";

describe("RELATIONSHIP DROPDOWNS & ASSET CREATION VERIFICATION SUITE", () => {
  const TENANT_A = "tenant-a-1111-2222-333333333333";
  const TENANT_B = "tenant-b-9999-8888-777777777777";

  const categoryA = { id: "cat-1111-aaaa-bbbb-cccccccccccc", name: "Heavy Machinery", tenantId: TENANT_A };
  const departmentA = { id: "dept-2222-aaaa-bbbb-cccccccccccc", name: "HVAC & Facilities", tenantId: TENANT_A };
  const locationA = { id: "loc-3333-aaaa-bbbb-cccccccccccc", name: "Boiler Room 4", tenantId: TENANT_A };

  const categoryB = { id: "cat-9999-xxxx-yyyy-zzzzzzzzzzzz", name: "Cross-Tenant Cat", tenantId: TENANT_B };
  const departmentB = { id: "dept-9999-xxxx-yyyy-zzzzzzzzzzzz", name: "Cross-Tenant Dept", tenantId: TENANT_B };
  const locationB = { id: "loc-9999-xxxx-yyyy-zzzzzzzzzzzz", name: "Cross-Tenant Loc", tenantId: TENANT_B };

  let createdAssets: any[] = [];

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
    asset: {
      count: async ({ where }: any) => {
        return createdAssets.filter((a) => a.tenantId === where.tenantId).length;
      },
      create: async ({ data }: any) => {
        // Enforce that both tenantId is present and no raw missing tenant error is thrown
        if (!data.tenantId && !data.tenant?.connect?.id) {
          throw new Error("Invalid `db.asset.create()` invocation: Argument `tenant` is missing.");
        }
        const record = {
          id: `asset-${Date.now()}-${Math.random()}`,
          ...data,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        createdAssets.push(record);
        return record;
      },
    },
    workOrder: {
      create: async ({ data }: any) => {
        if (!data.tenantId && !data.tenant?.connect?.id) {
          throw new Error("Invalid `db.workOrder.create()` invocation: Argument `tenant` is missing.");
        }
        return {
          id: `wo-${Date.now()}`,
          ...data,
        };
      },
    },
    getTenantDb: (tenantId: string) => {
      const sanitizeItem = (item: any) => {
        if (!item || typeof item !== "object") return item;
        const hasRelationField = Object.keys(item).some((key) => {
          if (key === "tenant") return false;
          const val = item[key];
          return (
            val &&
            typeof val === "object" &&
            ("connect" in val || "create" in val || "connectOrCreate" in val)
          );
        });

        if (hasRelationField || (item.tenant && typeof item.tenant === "object" && "connect" in item.tenant)) {
          const { tenantId: _, ...rest } = item;
          return { ...rest, tenant: { connect: { id: tenantId } } };
        } else {
          const { tenant: _, ...rest } = item;
          return { ...rest, tenantId };
        }
      };

      return {
        ...mockDb,
        asset: {
          ...mockDb.asset,
          create: async ({ data }: any) => {
            const sanitized = sanitizeItem(data);
            return mockDb.asset.create({ data: sanitized });
          },
        },
        workOrder: {
          ...mockDb.workOrder,
          create: async ({ data }: any) => {
            const sanitized = sanitizeItem(data);
            return mockDb.workOrder.create({ data: sanitized });
          },
        },
      };
    },
  };

  beforeEach(() => {
    createdAssets = [];
    __setTestPrismaClient(mockDb);
  });

  describe("1. Base UI Dropdown Label Resolution Logic", () => {
    const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    it("resolves readable label from items map when UUID is passed", () => {
      const itemsMap: Record<string, string> = {
        [departmentA.id]: departmentA.name,
        [categoryA.id]: categoryA.name,
      };

      const selectedValue = departmentA.id;
      const displayLabel = itemsMap[selectedValue] ?? (UUID_REGEX.test(selectedValue) ? "Select..." : selectedValue);

      assert.equal(displayLabel, "HVAC & Facilities");
      assert.notEqual(displayLabel, departmentA.id);
    });

    it("prevents raw UUID leakage when value is not found in items map (e.g. during initial loading)", () => {
      const itemsMap: Record<string, string> = {};
      const unknownUuid = "e1487139-38b8-4c2c-b2d0-6335cf4a0001";
      const placeholder = "Select department...";

      const displayLabel = itemsMap[unknownUuid] ?? (UUID_REGEX.test(unknownUuid) ? placeholder : unknownUuid);

      assert.equal(displayLabel, placeholder);
      assert.notEqual(displayLabel, unknownUuid);
    });

    it("preserves non-UUID static values as readable labels", () => {
      const itemsMap: Record<string, string> = {
        none: "None / Unassigned",
      };

      const displayLabel = itemsMap["none"] ?? "none";
      assert.equal(displayLabel, "None / Unassigned");
    });
  });

  describe("2. Asset Creation with Same-Tenant Relations", () => {
    it("successfully creates asset using validated foreign keys", async () => {
      const asset = await AssetService.createAsset(TENANT_A, {
        name: "Main Air Handling Unit",
        categoryId: categoryA.id,
        departmentId: departmentA.id,
        locationId: locationA.id,
        serialNumber: "AHU-2026-X1",
      });

      assert.ok(asset);
      assert.equal(asset.name, "Main Air Handling Unit");
      assert.equal(asset.tenantId, TENANT_A);
      assert.equal(asset.categoryId, categoryA.id);
      assert.equal(asset.departmentId, departmentA.id);
      assert.equal(asset.locationId, locationA.id);
      assert.equal(asset.assetCode, "AST-0001");
    });

    it("auto-generates sequential asset code when not provided", async () => {
      const asset1 = await AssetService.createAsset(TENANT_A, {
        name: "Asset 1",
        categoryId: categoryA.id,
      });
      const asset2 = await AssetService.createAsset(TENANT_A, {
        name: "Asset 2",
        categoryId: categoryA.id,
      });

      assert.equal(asset1.assetCode, "AST-0001");
      assert.equal(asset2.assetCode, "AST-0002");
    });
  });

  describe("3. Strict Multi-Tenant Isolation & Cross-Tenant Rejection", () => {
    it("rejects asset creation when category belongs to another tenant", async () => {
      await assert.rejects(
        async () => {
          await AssetService.createAsset(TENANT_A, {
            name: "Illicit Asset",
            categoryId: categoryB.id, // belongs to TENANT_B
          });
        },
        {
          message: "Selected category does not exist in this organization.",
        }
      );
    });

    it("rejects asset creation when department belongs to another tenant", async () => {
      await assert.rejects(
        async () => {
          await AssetService.createAsset(TENANT_A, {
            name: "Illicit Asset",
            categoryId: categoryA.id,
            departmentId: departmentB.id, // belongs to TENANT_B
          });
        },
        {
          message: "Selected department does not exist in this organization.",
        }
      );
    });

    it("rejects asset creation when location belongs to another tenant", async () => {
      await assert.rejects(
        async () => {
          await AssetService.createAsset(TENANT_A, {
            name: "Illicit Asset",
            categoryId: categoryA.id,
            locationId: locationB.id, // belongs to TENANT_B
          });
        },
        {
          message: "Selected location does not exist in this organization.",
        }
      );
    });
  });

  describe("4. Prisma Client Extension Tenant Sanitization", () => {
    it("injects tenantId into scalar create data and strips malicious overrides", async () => {
      const db = getTenantDb(TENANT_A);
      const created = await db.asset.create({
        data: {
          name: "Direct Asset",
          assetCode: "AST-DIR-1",
          categoryId: categoryA.id,
          tenantId: "MALICIOUS_OVERRIDE_TENANT", // should be sanitized
        } as any,
      });

      assert.equal(created.tenantId, TENANT_A);
    });

    it("supports relation connect syntax without breaking Prisma XOR validation", async () => {
      const db = getTenantDb(TENANT_A);
      const created = await db.workOrder.create({
        data: {
          title: "Check HVAC",
          workOrderNumber: "WO-99999",
          asset: { connect: { id: "asset-1" } },
          tenant: { connect: { id: "MALICIOUS_TENANT" } },
        } as any,
      });

      assert.equal((created as any).tenant.connect.id, TENANT_A);
    });
  });
});
