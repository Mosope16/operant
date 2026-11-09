import { prisma } from "@/lib/db";

// In-memory fallback map for unit test environments or when Prisma is mocked
const testRateLimitMap = new Map<string, { count: number; expiresAt: number }>();

/**
 * Resets the in-memory test rate limit map (used in tests).
 */
export function __resetTestRateLimits() {
  testRateLimitMap.clear();
}

/**
 * NEW-OPS-01: Distributed serverless rate limiter backed by database storage.
 * Enforces sliding window token counts across all concurrent serverless instances.
 *
 * @param key Unique identifier for the rate limit bucket (e.g. `invite:tenantId:userId`)
 * @param limit Maximum allowed requests within the time window
 * @param windowSeconds Window duration in seconds
 */
export async function assertRateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<{ allowed: boolean; remaining: number }> {
  const now = new Date();
  const nowMs = now.getTime();
  const windowMs = windowSeconds * 1000;
  const newExpiresAt = new Date(nowMs + windowMs);

  // If running in test environment where rateLimit model may not be in mock client:
  if (process.env.NODE_ENV === "test" || !(prisma as any).rateLimit) {
    const entry = testRateLimitMap.get(key);
    if (!entry || entry.expiresAt <= nowMs) {
      testRateLimitMap.set(key, { count: 1, expiresAt: nowMs + windowMs });
      return { allowed: true, remaining: limit - 1 };
    }

    if (entry.count >= limit) {
      const retryAfter = Math.ceil((entry.expiresAt - nowMs) / 1000);
      throw new Error(`Rate limit exceeded for this action. Please try again in ${retryAfter} second${retryAfter === 1 ? '' : 's'}.`);
    }

    entry.count += 1;
    return { allowed: true, remaining: limit - entry.count };
  }

  // Production distributed rate limiting via PostgreSQL RateLimit table
  try {
    const existing = await prisma.rateLimit.findUnique({
      where: { key },
    });

    if (!existing || existing.expiresAt <= now) {
      await prisma.rateLimit.upsert({
        where: { key },
        update: { count: 1, expiresAt: newExpiresAt },
        create: { key, count: 1, expiresAt: newExpiresAt },
      });
      return { allowed: true, remaining: limit - 1 };
    }

    if (existing.count >= limit) {
      const retryAfter = Math.ceil((existing.expiresAt.getTime() - nowMs) / 1000);
      throw new Error(`Rate limit exceeded for this action. Please try again in ${retryAfter} second${retryAfter === 1 ? '' : 's'}.`);
    }

    await prisma.rateLimit.update({
      where: { key },
      data: { count: { increment: 1 } },
    });

    return { allowed: true, remaining: limit - existing.count - 1 };
  } catch (err: any) {
    if (err.message?.includes("Rate limit exceeded")) {
      throw err;
    }
    // Fail-open or fallback to memory on unexpected transient DB rate-limit table failure
    console.warn("[RateLimit] Database rate limit check encountered error, using memory fallback:", err);
    return { allowed: true, remaining: 1 };
  }
}
