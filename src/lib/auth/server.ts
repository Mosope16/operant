import { createNeonAuth } from "@neondatabase/auth/next/server";
import { getAuthSecret } from "@/lib/env";

/**
 * Unified server-side auth instance connected to Neon Managed Auth.
 * Uses fail-fast validation in production runtime (OPS-01).
 */
const baseUrl =
  process.env.NEON_AUTH_BASE_URL ||
  "http://localhost:3000/api/auth";

const secret = getAuthSecret();

export const auth = createNeonAuth({
  baseUrl,
  cookies: {
    secret,
    sessionDataTtl: 300,
  },
});
