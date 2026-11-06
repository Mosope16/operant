import { createNeonAuth } from "@neondatabase/auth/next/server";

/**
 * Unified server-side auth instance connected to Neon Managed Auth.
 * Fallbacks ensure Next.js build-time evaluation / static generation succeeds
 * even before production environment variables are configured on platforms like Vercel.
 */
const baseUrl =
  process.env.NEON_AUTH_BASE_URL ||
  "http://localhost:3000/api/auth";

const secret =
  process.env.NEON_AUTH_COOKIE_SECRET ||
  process.env.BETTER_AUTH_SECRET ||
  "development-secret-minimum-32-chars-long-placeholder";

export const auth = createNeonAuth({
  baseUrl,
  cookies: {
    secret,
    sessionDataTtl: 300,
  },
});
