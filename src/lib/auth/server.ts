import { createNeonAuth } from "@neondatabase/auth/next/server";

/**
 * Unified server-side auth instance connected to Neon Managed Auth.
 * Fallbacks ensure Next.js build-time evaluation / static generation succeeds
 * even before production environment variables are configured on platforms like Vercel.
 */
const baseUrl =
  process.env.NEON_AUTH_BASE_URL ||
  "https://ep-solitary-haze-b462ko8t.neonauth.c-6.us-east-2.aws.neon.tech/neondb/auth";

const secret =
  process.env.NEON_AUTH_COOKIE_SECRET ||
  process.env.BETTER_AUTH_SECRET ||
  "d3235e41fc9e48eb153e17a9273936272c3d428e45750a8c6348d5fa58b193a1";

export const auth = createNeonAuth({
  baseUrl,
  cookies: {
    secret,
    sessionDataTtl: 300,
  },
});
