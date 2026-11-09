import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import crypto from "crypto";

export const dynamic = "force-dynamic";

/**
 * Validates the Authorization header against the configured CRON_SECRET.
 * Employs constant-time string comparison to prevent timing attacks.
 */
function isAuthorized(req: NextRequest): boolean {
  const cronSecret = process.env.CRON_SECRET?.trim();
  if (!cronSecret) {
    return false;
  }

  const authHeader = req.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return false;
  }

  const token = authHeader.slice(7).trim();
  if (token.length !== cronSecret.length) {
    return false;
  }

  return crypto.timingSafeEqual(Buffer.from(token), Buffer.from(cronSecret));
}

/**
 * Weekly scheduled cleanup task for Vercel Cron.
 * Prunes expired sliding-window rate limit entries from PostgreSQL:
 *   DELETE FROM "RateLimit" WHERE "expiresAt" < NOW();
 */
export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const deleted = await prisma.rateLimit.deleteMany({
      where: {
        expiresAt: {
          lt: new Date(),
        },
      },
    });

    return NextResponse.json({
      success: true,
      deletedCount: deleted.count,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[RateLimit Cron Error]: Failed to prune expired records:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error during rate limit cleanup." },
      { status: 500 }
    );
  }
}
