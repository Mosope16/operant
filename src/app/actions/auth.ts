"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getAuthSession } from "@/lib/auth/session";
import { ROLE_PERMISSION_TEMPLATES } from "@/config/modules";
import { cookies } from "next/headers";
import {
  provisionTenantSchema,
  requestPasswordResetSchema,
} from "@/lib/validation/schemas";
import { assertRateLimit } from "@/lib/rate-limit";

// --------------------------------------------------------------------------
// signIn and signUp are now handled by Neon Auth's client directly.
// See src/lib/auth/auth-client.ts — authClient.signIn.email() and
// authClient.signUp.email() call POST /api/auth/sign-in/email etc.
//
// This file contains:
//   1. provisionTenant — called AFTER Neon Auth sign-up succeeds,
//      to create the Tenant + Operant User record in our app database.
//   2. signOut — thin wrapper kept for any server-side sign-out calls.
//   3. requestPasswordReset — stub.
// --------------------------------------------------------------------------

type ActionResult = { error: string } | { error: null };

/**
 * Called from the sign-up page after Neon Auth has created the auth account.
 * Creates the Tenant organisation and the corresponding Operant User record.
 * AUTH-02: Requires an authenticated Neon Auth session matching the provided email.
 */
export async function provisionTenant(formData: FormData): Promise<ActionResult> {
  try {
    const validated = provisionTenantSchema.parse({
      companyName: formData.get("companyName"),
      firstName: formData.get("firstName"),
      lastName: formData.get("lastName"),
      email: formData.get("email"),
    });

    await assertRateLimit(`provision:${validated.email}`, 5, 60);

    // AUTH-02: Verify the caller has an active authenticated session for this email
    const session = await getAuthSession();
    const sessionEmail = session.data?.user?.email?.toLowerCase();

    if (!sessionEmail || sessionEmail !== validated.email) {
      return { error: "Unauthorized: Active authenticated session matching this email is required." };
    }

    // Check if this tenant/user already exists (idempotent re-runs are safe)
    const existingUser = await prisma.user.findFirst({ where: { email: validated.email } });
    if (existingUser) {
      return { error: null }; // Already provisioned — silent success
    }

    const slug = validated.companyName.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now();

    const tenant = await prisma.tenant.create({
      data: { name: validated.companyName, slug },
    });

    await prisma.user.create({
      data: {
        tenantId: tenant.id,
        email: validated.email,
        passwordHash: "", // No longer used — Neon Auth owns credentials
        firstName: validated.firstName,
        lastName: validated.lastName,
        role: "OWNER",
        permissions: [...ROLE_PERMISSION_TEMPLATES.OWNER],
        status: "ACTIVE",
      },
    });

    // Scaffold default asset categories
    await prisma.assetCategory.createMany({
      data: [
        { tenantId: tenant.id, name: "HVAC", description: "Heating, Ventilation, and Air Conditioning" },
        { tenantId: tenant.id, name: "Electrical", description: "Electrical systems and panels" },
        { tenantId: tenant.id, name: "Plumbing", description: "Water and plumbing infrastructure" },
      ],
    });

    try {
      const cookieStore = await cookies();
      cookieStore.set("operant_active_tenant", tenant.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    } catch {
      // Outside request scope
    }

    return { error: null };
  } catch (error: any) {
    console.error("[ProvisionTenant Error]", error);
    return { error: error?.message || "Failed to set up organisation workspace." };
  }
}

/**
 * Server-side sign-out — redirects to /signin.
 * The actual session destruction happens via POST /api/auth/sign-out (Better Auth).
 */
export async function signOut() {
  redirect("/signin");
}

export async function requestPasswordReset(formData: FormData): Promise<ActionResult> {
  const parsed = requestPasswordResetSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return { error: "A valid email is required." };
  }

  const { email } = parsed.data;
  await assertRateLimit(`pwd-reset:${email}`, 5, 60);

  // Better Auth handles password reset via /api/auth/forget-password
  // This stub is kept for any direct server-side calls
  console.log(`[Auth] Password reset requested for ${email}`);
  return { error: null };
}
