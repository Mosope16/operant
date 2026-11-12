import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { Socket } from "node:net";
import { getDatabaseConnectionString, isPooledDatabaseUrl } from "@/lib/env";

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

// Global Prisma and Pool instances for Next.js hot-reloading and warm serverless reuse
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  pool: Pool | undefined;
};

/**
 * Normalizes connection string SSL modes for node-postgres (pg / pg-connection-string).
 * In pg v8, 'sslmode=require' is treated as an alias for 'verify-full' but emits a security
 * warning ahead of pg v9 / pg-connection-string v3.
 * Explicitly setting 'sslmode=verify-full' preserves existing verification guarantees and silences the warning.
 */
export function normalizeDatabaseUrlForPool(url: string): string {
  if (!url) return url;
  if (url.includes("sslmode=require") && !url.includes("uselibpqcompat")) {
    return url.replace(/([?&])sslmode=require(&|$)/, "$1sslmode=verify-full$2");
  }
  return url;
}

const getPrisma = () => {
  if (globalForPrisma.prisma) return globalForPrisma.prisma;

  const rawConnectionString = getDatabaseConnectionString();
  const connectionString = normalizeDatabaseUrlForPool(rawConnectionString);

  const defaultMaxPool = process.env.NODE_ENV === "production" ? 10 : 15;
  const maxPoolSize = process.env.DATABASE_MAX_POOL_SIZE
    ? parseInt(process.env.DATABASE_MAX_POOL_SIZE, 10)
    : defaultMaxPool;

  const connectionTimeoutMillis = process.env.DATABASE_CONNECTION_TIMEOUT_MS
    ? parseInt(process.env.DATABASE_CONNECTION_TIMEOUT_MS, 10)
    : 20000;

  const idleTimeoutMillis = process.env.NODE_ENV === "production" ? 30000 : 120000;

  const pool =
    globalForPrisma.pool ||
    new Pool({
      connectionString,
      stream: () => new IPv4Socket(),
      connectionTimeoutMillis,
      idleTimeoutMillis,
      keepAlive: true,
      keepAliveInitialDelayMillis: 10000,
      max: maxPoolSize,
    });

  pool.on("error", (err) => {
    // Only log error message, never leak credentials or connection strings
    console.error("[Database Pool Error]:", err?.message || "Database pool background error");
  });

  // Persist pool and client on globalThis across warm serverless container invocations
  globalForPrisma.pool = pool;

  const adapter = new PrismaPg(pool);

  const client = new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

  globalForPrisma.prisma = client;

  return client;
};

let customPrismaClient: any = undefined;
const tenantClientCache = new Map<string, PrismaClient>();

export function __setTestPrismaClient(mock: any) {
  customPrismaClient = mock;
  tenantClientCache.clear();
}

export function __getGlobalPool(): Pool | undefined {
  return globalForPrisma.pool;
}

export interface DatabaseDiagnostics {
  status: "healthy" | "unhealthy" | "misconfigured";
  isPooled: boolean;
  maxPoolSize: number;
  activeConnections?: number;
  idleConnections?: number;
  waitingRequests?: number;
  error?: string;
}

/**
 * Returns safe diagnostic metrics without exposing database connection strings,
 * secrets, passwords, or internal server topology.
 */
export async function getDatabaseConnectionDiagnostics(): Promise<DatabaseDiagnostics> {
  const isPooled = isPooledDatabaseUrl();
  const defaultMaxPool = process.env.NODE_ENV === "production" ? 10 : 15;
  const maxPoolSize = process.env.DATABASE_MAX_POOL_SIZE
    ? parseInt(process.env.DATABASE_MAX_POOL_SIZE, 10)
    : defaultMaxPool;

  try {
    const client = customPrismaClient || getPrisma();
    if (typeof client.$queryRawUnsafe === "function") {
      await client.$queryRawUnsafe("SELECT 1");
    }

    const pool = globalForPrisma.pool;
    return {
      status: "healthy",
      isPooled,
      maxPoolSize,
      activeConnections: pool ? pool.totalCount - pool.idleCount : undefined,
      idleConnections: pool?.idleCount,
      waitingRequests: pool?.waitingCount,
    };
  } catch (err: any) {
    return {
      status: "unhealthy",
      isPooled,
      maxPoolSize,
      error: "Database connectivity check failed",
    };
  }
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
 * Detects whether a query's WHERE clause contains an impossible `IN` condition,
 * such as `id IN (NULL)` or `id IN ([])` or `assetId IN ([null])`.
 * In standard SQL and PostgreSQL, `x IN (NULL)` is always UNKNOWN/false.
 * Short-circuiting these queries prevents unnecessary round trips to the database.
 */
export function hasImpossibleInClause(where: any): boolean {
  if (!where || typeof where !== "object") return false;

  for (const key of Object.keys(where)) {
    const val = where[key];
    if (!val || typeof val !== "object") continue;

    // Check for { in: [...] }
    if ("in" in val) {
      if (Array.isArray(val.in)) {
        if (
          val.in.length === 0 ||
          val.in.every((item: any) => item === null || item === undefined)
        ) {
          return true;
        }
      }
    }

    // Check for AND array conditions
    if (key === "AND" && Array.isArray(val)) {
      if (val.some(hasImpossibleInClause)) {
        return true;
      }
    }
  }

  return false;
}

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

  const cached = tenantClientCache.get(tenantId);
  if (cached) {
    return cached;
  }

  const baseClient = getPrisma();

  // We return a Prisma extension that automatically adds `{ tenantId }`
  // to the `where` clause of all model operations for models that support it.
  const extendedClient = (baseClient.$extends({
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }: { model?: string; operation: string; args: any; query: (args: any) => Promise<any> }) {
          if (model && (TENANT_OWNED_MODELS as readonly string[]).includes(model)) {
            // For create operations, inject the verified tenantId and override any relation disconnects
            if (operation === "create" || operation === "createMany") {
              const sanitizeItem = (item: any) => {
                if (!item || typeof item !== "object") return item;
                // If item uses relation connects (Checked input), keep tenant as a relation connect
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
              args.data = Array.isArray(args.data)
                ? args.data.map(sanitizeItem)
                : sanitizeItem(args.data);
            } else if (operation === "upsert") {
              args.where = { ...(args.where || {}), tenantId };
              if (args.create) {
                const item = args.create;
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
                  args.create = { ...rest, tenant: { connect: { id: tenantId } } };
                } else {
                  const { tenant: _, ...rest } = item;
                  args.create = { ...rest, tenantId };
                }
              }
              if (args.update) {
                const { tenant, tenantId: _, ...rest } = args.update;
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

          // Short-circuit impossible relation lookups (e.g. WHERE id IN (NULL))
          if (args?.where && hasImpossibleInClause(args.where)) {
            if (operation === "findMany") return [];
            if (operation === "findFirst" || operation === "findUnique") return null;
            if (operation === "count") return 0;
            if (operation === "updateMany" || operation === "deleteMany") return { count: 0 };
          }
          
          return query(args);
        },
      },
    },
  }) as unknown) as PrismaClient;

  tenantClientCache.set(tenantId, extendedClient);
  return extendedClient;
}
