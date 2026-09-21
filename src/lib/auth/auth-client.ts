"use client";

import { createAuthClient } from "@neondatabase/auth/next";

/**
 * Neon Auth browser client — used in Client Components for
 * signIn, signUp, signOut, and session access.
 * Communicates directly with the Neon Auth proxy at /api/auth/*.
 */
export const authClient = createAuthClient();

export const { signIn, signUp, signOut, useSession } = authClient;
