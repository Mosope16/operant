import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { Socket } from "node:net";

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

  const connectionString =
    process.env.DATABASE_URL && process.env.DATABASE_URL.trim() !== ""
      ? process.env.DATABASE_URL
      : PLACEHOLDER_DATABASE_URL;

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

export const prisma = getPrisma();

/**
 * Wraps Prisma operations to automatically inject the tenant scope.
 * 
 * Example usage:
 * const db = getTenantDb(orgId);
 * const assets = await db.asset.findMany(); // automatically scoped to tenantId: orgId
 */
export function getTenantDb(tenantId: string) {
  if (!tenantId) {
    throw new Error("tenantId is required to access the database securely.");
  }

  // We return a Prisma extension that automatically adds `{ tenantId }`
  // to the `where` clause of all model operations for models that support it.
  return prisma.$extends({
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }) {
          // If the model does not have a tenantId field (e.g., Tenant itself),
          // we should bypass the scoping or handle it explicitly.
          const modelsWithTenantId = ["Asset", "WorkOrder", "PreventiveSchedule"];
          
          if (modelsWithTenantId.includes(model)) {
            // For operations that read or write, inject the tenantId
            if (operation === "create" || operation === "createMany") {
              (args as any).data = Array.isArray((args as any).data) 
                ? ((args as any).data as any[]).map(d => ({ ...d, tenantId }))
                : { ...((args as any).data), tenantId };
            } else if (
              ["findFirst", "findFirstOrThrow", "findMany", "findUnique", "findUniqueOrThrow", "update", "updateMany", "delete", "deleteMany", "count", "aggregate", "groupBy"].includes(operation)
            ) {
              (args as any).where = { ...((args as any).where || {}), tenantId };
            }
          }
          
          return query(args);
        },
      },
    },
  });
}
