import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { Socket } from "node:net";
import { getDatabaseConnectionString } from "@/lib/env";

// Force IPv4 to prevent Happy Eyeballs / unrouted IPv6 ENETUNREACH socket timeouts
class IPv4Socket extends Socket {
  connect(...args: any[]) {
    if (typeof args[0] === "number") {
      const [port, host, ...rest] = args;
      return (super.connect as any)({ port, host, family: 4, autoSelectFamily: false }, ...rest);
    }
    if (typeof args[0] === "object" && args[0] !== null) {
      return (super.connect as any)({ ...args[0], family: 4, autoSelectFamily: false });
    }
    return (super.connect as any)(...args);
  }
}

const PLACEHOLDER_DATABASE_URL =
  "postgresql://postgres:postgres@localhost:5432/neondb?sslmode=disable";

// Global Prisma and Pool instances for Next.js hot-reloading / dev persistence
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  pool: Pool | undefined;
};

const getPrisma = () => {
  if (globalForPrisma.prisma) return globalForPrisma.prisma;

  const connectionString = getDatabaseConnectionString();

  const pool =
    globalForPrisma.pool ||
    new Pool({
      connectionString,
      stream: () => new IPv4Socket(),
      connectionTimeoutMillis: 15000,
      idleTimeoutMillis: 30000,
      keepAlive: true,
      keepAliveInitialDelayMillis: 10000,
      max: 20,
    });

  pool.on("error", (err) => {
    console.error("[Database Pool Error]:", err);
  });

  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.pool = pool;
  }

  const adapter = new PrismaPg(pool);

  const client = new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = client;
  }

  return client;
};

let customPrismaClient: any = undefined;

export function __setTestPrismaClient(mock: any) {
  customPrismaClient = mock;
}

export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = customPrismaClient || getPrisma();
    return (client as any)[prop];
  },
});

export const TENANT_OWNED_MODELS = [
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
] as const;

/**
 * Wraps Prisma operations to automatically inject the tenant scope.
 * 
 * Example usage:
 * const db = getTenantDb(orgId);
 * const assets = await db.asset.findMany(); // automatically scoped to tenantId: orgId
 */
export function getTenantDb(tenantId: string): PrismaClient {
  if (!tenantId) {
    throw new Error("tenantId is required to access the database securely.");
  }

  if (customPrismaClient) {
    if (typeof customPrismaClient.getTenantDb === "function") {
      return customPrismaClient.getTenantDb(tenantId);
    }
    return customPrismaClient;
  }

  const baseClient = getPrisma();

  // We return a Prisma extension that automatically adds `{ tenantId }`
  // to the `where` clause of all model operations for models that support it.
  return (baseClient.$extends({
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }: { model?: string; operation: string; args: any; query: (args: any) => Promise<any> }) {
          if (model && (TENANT_OWNED_MODELS as readonly string[]).includes(model)) {
            // For create operations, inject the verified tenantId and override any relation disconnects
            if (operation === "create" || operation === "createMany") {
              const sanitizeItem = (item: any) => {
                if (!item || typeof item !== "object") return item;
                const { tenant, ...rest } = item;
                return { ...rest, tenantId };
              };
              args.data = Array.isArray(args.data)
                ? args.data.map(sanitizeItem)
                : sanitizeItem(args.data);
            } else if (operation === "upsert") {
              args.where = { ...(args.where || {}), tenantId };
              if (args.create) {
                const { tenant, ...rest } = args.create;
                args.create = { ...rest, tenantId };
              }
              if (args.update) {
                const { tenant, ...rest } = args.update;
                args.update = { ...rest };
              }
            } else if (
              [
                "findFirst",
                "findFirstOrThrow",
                "findMany",
                "findUnique",
                "findUniqueOrThrow",
                "update",
                "updateMany",
                "delete",
                "deleteMany",
                "count",
                "aggregate",
                "groupBy",
              ].includes(operation)
            ) {
              args.where = { ...(args.where || {}), tenantId };
            }
          }
          
          return query(args);
        },
      },
    },
  }) as unknown) as PrismaClient;
}
