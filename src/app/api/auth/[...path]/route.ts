import { auth } from "@/lib/auth/server";

export const dynamic = "force-dynamic";

/**
 * Neon Auth API route handler.
 * Handles and proxies all client auth requests (/api/auth/sign-in, /api/auth/sign-up, etc.)
 * directly to your managed Neon Auth service with cookie management.
 */
const handlers = auth.handler();

export const { GET, POST, PUT, DELETE, PATCH } = handlers;
