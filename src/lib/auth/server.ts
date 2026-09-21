import { createNeonAuth } from "@neondatabase/auth/next/server";

/**
 * Unified server-side auth instance connected to Neon Managed Auth.
 * Provides getSession(), handler(), and middleware().
 */
export const auth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL!,
  cookies: {
    secret: process.env.NEON_AUTH_COOKIE_SECRET || process.env.BETTER_AUTH_SECRET!,
    sessionDataTtl: 300,
  },
});
