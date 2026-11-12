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

// Extend sessionDataTtl from 300s (5min) to 7 days so local encrypted cookie validation
// avoids slow and fragile transatlantic network roundtrips to Neon Auth on every session check
const sessionDataTtl = process.env.NEON_AUTH_SESSION_TTL
  ? parseInt(process.env.NEON_AUTH_SESSION_TTL, 10)
  : 60 * 60 * 24 * 7;

export const auth = createNeonAuth({
  baseUrl,
  cookies: {
    secret,
    sessionDataTtl,
  },
});
