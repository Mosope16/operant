/**
 * OPS-01 & Phase D: Production Environment Configuration & Fail-Fast Validator.
 * In production mode, rejects hardcoded insecure defaults and ensures
 * valid secrets and database credentials are fully configured.
 */

export function isProductionRuntime(): boolean {
  return (
    process.env.NODE_ENV === "production" &&
    process.env.NEXT_PHASE !== "phase-production-build" &&
    process.env.npm_lifecycle_event !== "build"
  );
}

export function isPooledDatabaseUrl(url?: string): boolean {
  const target = (url || process.env.DATABASE_URL || "").trim();
  return target.includes("-pooler.");
}

export function validateEnvironment(): void {
  if (!isProductionRuntime()) return;

  const missing: string[] = [];

  const dbUrl = process.env.DATABASE_URL?.trim();
  if (!dbUrl || dbUrl.includes("localhost:5432/neondb")) {
    missing.push("DATABASE_URL");
  } else if (!isPooledDatabaseUrl(dbUrl) && !process.env.ALLOW_DIRECT_DB_IN_PRODUCTION) {
    missing.push("DATABASE_URL (must use Neon connection pooler '-pooler.')");
  }

  const authSecret = (process.env.NEON_AUTH_COOKIE_SECRET || process.env.BETTER_AUTH_SECRET)?.trim();
  if (!authSecret || authSecret.includes("development-secret")) {
    missing.push("NEON_AUTH_COOKIE_SECRET (or BETTER_AUTH_SECRET)");
  }

  if (missing.length > 0) {
    throw new Error(
      `[FATAL CONFIG ERROR] Missing or insecure required secrets in production runtime: ${missing.join(", ")}`
    );
  }
}

export function getDatabaseConnectionString(): string {
  const dbUrl = process.env.DATABASE_URL?.trim();
  if (isProductionRuntime() && (!dbUrl || dbUrl.includes("localhost:5432/neondb"))) {
    throw new Error("FATAL: DATABASE_URL must be configured with a production database in production runtime.");
  }
  return dbUrl || "postgresql://postgres:postgres@localhost:5432/neondb?sslmode=disable";
}

export function getAuthSecret(): string {
  const secret = (process.env.NEON_AUTH_COOKIE_SECRET || process.env.BETTER_AUTH_SECRET)?.trim();
  if (isProductionRuntime() && (!secret || secret.includes("development-secret"))) {
    throw new Error("FATAL: NEON_AUTH_COOKIE_SECRET must be configured with a production secret in production runtime.");
  }
  return secret || "development-secret-minimum-32-chars-long-placeholder";
}
