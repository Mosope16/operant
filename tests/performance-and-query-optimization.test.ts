import { test } from "node:test";
import assert from "node:assert/strict";
import {
  hasImpossibleInClause,
  getTenantDb,
  __setTestPrismaClient,
} from "@/lib/db";
import { InventoryService } from "@/lib/services/inventory.service";

test("PERFORMANCE AND QUERY OPTIMIZATION SUITE", async (suite) => {
  // Reset custom test client after suite
  suite.after(() => {
    __setTestPrismaClient(undefined);
  });

  await suite.test("1. hasImpossibleInClause correctly identifies impossible SQL conditions", async (t) => {
    await t.test("identifies empty array as impossible", () => {
      assert.equal(hasImpossibleInClause({ id: { in: [] } }), true);
    });

    await t.test("identifies array with only null as impossible (e.g. relation batch with no parent IDs)", () => {
      assert.equal(hasImpossibleInClause({ id: { in: [null] } }), true);
      assert.equal(hasImpossibleInClause({ assetId: { in: [null] } }), true);
    });

    await t.test("identifies array with null and undefined as impossible", () => {
      assert.equal(hasImpossibleInClause({ id: { in: [null, undefined] } }), true);
    });

    await t.test("identifies nested AND array containing impossible IN condition", () => {
      const where = {
        AND: [
          { isActive: true },
          { assetId: { in: [null] } },
        ],
      };
      assert.equal(hasImpossibleInClause(where), true);
    });

    await t.test("does not flag valid ID arrays", () => {
      assert.equal(hasImpossibleInClause({ id: { in: ["asset-1", "asset-2"] } }), false);
      assert.equal(hasImpossibleInClause({ id: { in: ["asset-1", null] } }), false);
    });

    await t.test("does not flag valid IS NULL check (locationId: null)", () => {
      assert.equal(hasImpossibleInClause({ locationId: null }), false);
      assert.equal(hasImpossibleInClause({ status: "OPERATIONAL" }), false);
    });

    await t.test("handles null or undefined where clause safely", () => {
      assert.equal(hasImpossibleInClause(null), false);
      assert.equal(hasImpossibleInClause(undefined), false);
      assert.equal(hasImpossibleInClause({}), false);
    });
  });

  await suite.test("2. Extended Prisma client memoization and short-circuit behavior", async (t) => {
    await t.test("memoizes getTenantDb instances per tenantId", () => {
      __setTestPrismaClient(undefined);
      const db1 = getTenantDb("tenant-alpha");
      const db2 = getTenantDb("tenant-alpha");
      const dbBeta = getTenantDb("tenant-beta");

      assert.equal(db1, db2, "getTenantDb should return cached instance for identical tenantId");
      assert.notEqual(db1, dbBeta, "getTenantDb should return distinct instances for different tenantIds");
    });

    await t.test("short-circuits impossible findMany queries returning empty array", async () => {
      let queryExecuted = false;
      const mockBaseClient = {
        $extends: (extension: any) => {
          const allOperations = extension.query.$allModels.$allOperations;
          return {
            location: {
              findMany: async (args: any) => {
                return allOperations({
                  model: "Location",
                  operation: "findMany",
                  args,
                  query: async () => {
                    queryExecuted = true;
                    return ["should-not-reach-here"];
                  },
                });
              },
            },
          };
        },
      };

      __setTestPrismaClient({
        getTenantDb: () => mockBaseClient.$extends({
          query: {
            $allModels: {
              async $allOperations({ operation, args, query }: any) {
                if (args?.where && hasImpossibleInClause(args.where)) {
                  if (operation === "findMany") return [];
                  if (operation === "findFirst" || operation === "findUnique") return null;
                  if (operation === "count") return 0;
                }
                return query(args);
              },
            },
          },
        }),
      });

      const db = getTenantDb("test-tenant");
      const result = await (db as any).location.findMany({
        where: { id: { in: [null] } },
      });

      assert.deepEqual(result, []);
      assert.equal(queryExecuted, false, "Database query callback must not be dispatched for impossible IN clause");
    });
  });

  await suite.test("3. InventoryService in-memory stats deduplication", async (t) => {
    const mockItems = [
      { id: "item-1", quantity: 50, minimumQuantity: 10, unitCost: 15.5 },
      { id: "item-2", quantity: 5, minimumQuantity: 10, unitCost: 20 },   // Low stock
      { id: "item-3", quantity: 0, minimumQuantity: 5, unitCost: 100 },   // Out of stock
      { id: "item-4", quantity: 100, minimumQuantity: 20, unitCost: null }, // Healthy, no unitCost
    ];

    await t.test("calculateStatsFromItems computes correct metrics without DB query", () => {
      const stats = InventoryService.calculateStatsFromItems(mockItems);

      assert.equal(stats.totalItems, 4);
      assert.equal(stats.totalQuantity, 155);
      // Valuation: (50 * 15.5) + (5 * 20) + (0 * 100) = 775 + 100 = 875
      assert.equal(stats.totalValuation, 875);
      assert.equal(stats.lowStockCount, 1);
      assert.equal(stats.outOfStockCount, 1);
      assert.equal(stats.healthyCount, 2);
    });

    await t.test("getInventoryStats uses prefetchedItems directly without querying DB", async () => {
      let dbQueried = false;
      __setTestPrismaClient({
        inventoryItem: {
          findMany: async () => {
            dbQueried = true;
            return [];
          },
        },
      });

      const stats = await InventoryService.getInventoryStats(mockItems);
      assert.equal(dbQueried, false, "Database must not be queried when prefetched items are provided");
      assert.equal(stats.totalItems, 4);
      assert.equal(stats.lowStockCount, 1);
    });
  });
});
