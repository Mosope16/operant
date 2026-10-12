import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";

const DEFAULT_DATABASE_URL =
  "postgresql://neondb_owner:npg_wT81KCetsgUi@ep-solitary-haze-b462ko8t-pooler.c-6.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

// Global Prisma Client instance for Edge/Serverless environments
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const getPrisma = () => {
  if (globalForPrisma.prisma) return globalForPrisma.prisma;

  const connectionString =
    process.env.DATABASE_URL && process.env.DATABASE_URL.trim() !== ""
      ? process.env.DATABASE_URL
      : DEFAULT_DATABASE_URL;

  const pool = new Pool({ connectionString });
  pool.on("error", (err) => {
    console.error("[Database Pool Error]:", err);
  });
  const adapter = new PrismaPg(pool);

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });
};

export const prisma = getPrisma();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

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
