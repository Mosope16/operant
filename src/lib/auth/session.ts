import { cookies } from "next/headers";
import { User, Session } from "@prisma/client";
import { prisma as globalDb } from "@/lib/db";
import crypto from "crypto";

const SESSION_COOKIE_NAME = "operant_session";
const SESSION_EXPIRATION_DAYS = 30;

/**
 * Creates a secure random token, hashes it, stores it in the database,
 * and sets the HTTP-only cookie.
 */
export async function createSession(userId: string) {
  // Generate random token
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + SESSION_EXPIRATION_DAYS);

  // Store hashed token in database
  await globalDb.session.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
    },
  });

  // Set the HTTP-only cookie containing the RAW token
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

/**
 * Validates the session cookie and returns the authenticated user if valid.
 */
export async function getSessionUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!rawToken) {
    return null;
  }

  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");

  try {
    const session = await globalDb.session.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!session) {
      return null;
    }

    if (session.expiresAt < new Date()) {
      // Session expired, clean it up
      try {
        await globalDb.session.delete({ where: { id: session.id } });
      } catch {
        // Ignore deletion errors on expired cleanup
      }
      return null;
    }

    // Session is valid, return the user
    return session.user;
  } catch (error) {
    console.error("[Auth] Database error in getSessionUser:", error);
    return null;
  }
}

/**
 * Destroys the current session and clears the cookie.
 */
export async function destroySession() {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (rawToken) {
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    
    // Delete from DB
    try {
      await globalDb.session.delete({
        where: { tokenHash },
      });
    } catch (e) {
      // Ignore if it's already deleted
    }
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
}

/**
 * Invalidate all sessions for a specific user (useful for password resets).
 */
export async function invalidateAllUserSessions(userId: string) {
  await globalDb.session.deleteMany({
    where: { userId },
  });
}
