import { prisma } from "@/lib/db";
import crypto from "crypto";

// In-memory atomic serialized store for test runners when live PostgreSQL is unavailable
interface TestBucket {
  count: number;
  expiresAt: number;
  lock: Promise<void>;
}

const testRateLimitBuckets = new Map<string, TestBucket>();
let testFailureMode: "none" | "timeout" | "connection_error" = "none";

/**
 * Resets the test rate limit buckets (used in test setup / teardown).
 */
export function __resetTestRateLimits() {
  testRateLimitBuckets.clear();
  testFailureMode = "none";
}

/**
 * Sets simulated failure modes for testing database failure policies.
 */
export function __setTestRateLimitFailureMode(mode: "none" | "timeout" | "connection_error") {
  testFailureMode = mode;
}

/**
 * Anonymizes sensitive keys (e.g. emails, tokens, user IDs) before logging to operational output.
 */
function maskKey(key: string): string {
  return crypto.createHash("sha256").update(key).digest("hex").slice(0, 12);
}

/**
 * NEW-OPS-01 & Phase B: Atomic distributed serverless rate limiter.
 *
 * Backed by atomic PostgreSQL UPSERT operations:
 *   INSERT ... ON CONFLICT ("key") DO UPDATE ... RETURNING "count", "expiresAt"
 *
 * Guarantees:
 * 1. Strict atomicity: Simultaneous concurrent requests are serialized by PostgreSQL row locks.
 * 2. Sliding-window reset: Expired buckets atomically reset "count" to 1.
 * 3. Fail-closed policy: Database connectivity failures do not fail open; security-sensitive actions
 *    never become unrestricted.
 * 4. Privacy: Sensitive identifiers (emails, tokens) are never written to server logs in plaintext.
 *
 * @param key Unique identifier for the rate limit bucket (e.g. `login:email`, `wo-create:tenantId:userId`)
 * @param limit Maximum allowed requests within the time window
 * @param windowSeconds Window duration in seconds
 */
export async function assertRateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<{ allowed: boolean; remaining: number }> {
  if (!key || typeof key !== "string") {
    throw new Error("Invalid rate limit key.");
  }
  if (limit <= 0 || windowSeconds <= 0) {
    throw new Error("Limit and windowSeconds must be positive numbers.");
  }

  const now = new Date();
  const nowMs = now.getTime();
  const windowMs = windowSeconds * 1000;
  const newExpiresAt = new Date(nowMs + windowMs);

  // Check test failure injection mode
  if (testFailureMode === "timeout") {
    const masked = maskKey(key);
    console.error(`[RateLimit Error] Database query timed out for bucket [${masked}]`);
    throw new Error("Rate limit service temporarily unavailable. Please try again shortly.");
  }
  if (testFailureMode === "connection_error") {
    const masked = maskKey(key);
    console.error(`[RateLimit Error] Database connection failure for bucket [${masked}]`);
    throw new Error("Rate limit service temporarily unavailable. Please try again shortly.");
  }

  // Determine whether to use PostgreSQL atomic query or isolated atomic test emulator
  const hasRawQuery = typeof (prisma as any).$queryRaw === "function";

  if (!hasRawQuery) {
    // Atomically serialized in-memory emulator for unit tests without a live DB connection
    return await executeAtomicInMemory(key, limit, nowMs, windowMs);
  }

  try {
    // Atomic PostgreSQL UPSERT with row-level serialization
    const rows = await (prisma as any).$queryRaw`
      INSERT INTO "RateLimit" ("key", "count", "expiresAt")
      VALUES (${key}, 1, ${newExpiresAt})
      ON CONFLICT ("key") DO UPDATE
      SET 
        "count" = CASE 
          WHEN "RateLimit"."expiresAt" <= NOW() THEN 1 
          ELSE "RateLimit"."count" + 1 
        END,
        "expiresAt" = CASE 
          WHEN "RateLimit"."expiresAt" <= NOW() THEN ${newExpiresAt} 
          ELSE "RateLimit"."expiresAt" 
        END
      RETURNING "count", "expiresAt"
    `;

    const row = Array.isArray(rows) ? rows[0] : rows;
    if (!row) {
      throw new Error("Failed to execute atomic rate limit update.");
    }

    const currentCount = Number(row.count);
    const expiresAt = new Date(row.expiresAt);

    if (currentCount > limit) {
      const retryAfter = Math.max(1, Math.ceil((expiresAt.getTime() - nowMs) / 1000));
      throw new Error(
        `Rate limit exceeded for this action. Please try again in ${retryAfter} second${retryAfter === 1 ? "" : "s"}.`
      );
    }

    return { allowed: true, remaining: Math.max(0, limit - currentCount) };
  } catch (error: any) {
    if (error.message?.includes("Rate limit exceeded")) {
      throw error;
    }

    // Fail-Closed Policy: Database connectivity failures must NOT fail open
    const masked = maskKey(key);
    console.error(`[RateLimit Error] Database verification failed for bucket [${masked}]:`, error.message);
    throw new Error("Rate limit service temporarily unavailable. Please try again shortly.");
  }
}

/**
 * Sequential atomic memory emulator used in test environments to verify concurrency guarantees
 * when testing without a live PostgreSQL cluster.
 */
async function executeAtomicInMemory(
  key: string,
  limit: number,
  nowMs: number,
  windowMs: number
): Promise<{ allowed: boolean; remaining: number }> {
  let bucket = testRateLimitBuckets.get(key);
  if (!bucket) {
    bucket = {
      count: 0,
      expiresAt: nowMs + windowMs,
      lock: Promise.resolve(),
    };
    testRateLimitBuckets.set(key, bucket);
  }

  // Acquire sequential promise lock for this bucket to emulate row-level lock
  let unlock: () => void = () => {};
  const currentLock = bucket.lock;
  bucket.lock = new Promise<void>((resolve) => {
    unlock = resolve;
  });

  await currentLock;

  try {
    if (bucket.expiresAt <= nowMs) {
      bucket.count = 1;
      bucket.expiresAt = nowMs + windowMs;
      return { allowed: true, remaining: limit - 1 };
    }

    bucket.count += 1;

    if (bucket.count > limit) {
      const retryAfter = Math.max(1, Math.ceil((bucket.expiresAt - nowMs) / 1000));
      throw new Error(
        `Rate limit exceeded for this action. Please try again in ${retryAfter} second${retryAfter === 1 ? "" : "s"}.`
      );
    }

    return { allowed: true, remaining: limit - bucket.count };
  } finally {
    unlock();
  }
}
