"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";

// --------------------------------------------------------------------------
// signIn and signUp are now handled by Better Auth's client directly.
// See src/lib/auth/auth-client.ts — authClient.signIn.email() and
// authClient.signUp.email() call POST /api/auth/sign-in/email etc.
//
// This file now only contains:
//   1. provisionTenant — called AFTER Better Auth sign-up succeeds,
//      to create the Tenant + Operant User record in our app database.
//   2. signOut — thin wrapper kept for any server-side sign-out calls.
//   3. requestPasswordReset — stub.
// --------------------------------------------------------------------------

type ActionResult = { error: string } | { error: null };

/**
 * Called from the sign-up page after Better Auth has created the auth account.
 * Creates the Tenant organisation and the corresponding Operant User record.
 */
export async function provisionTenant(formData: FormData): Promise<ActionResult> {
  try {
    const companyName = (formData.get("companyName") as string)?.trim();
    const firstName = (formData.get("firstName") as string)?.trim();
    const lastName = (formData.get("lastName") as string)?.trim();
    const email = (formData.get("email") as string)?.trim().toLowerCase();

    if (!companyName || !firstName || !lastName || !email) {
      return { error: "All fields are required." };
    }

    // Check if this tenant/user already exists (idempotent re-runs are safe)
    const existingUser = await prisma.user.findFirst({ where: { email } });
    if (existingUser) {
      return { error: null }; // Already provisioned — silent success
    }

    const slug = companyName.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now();

    await prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: { name: companyName, slug },
      });

      await tx.user.create({
        data: {
          tenantId: tenant.id,
          email,
          passwordHash: "", // No longer used — Better Auth owns credentials
          firstName,
          lastName,
          role: "OWNER",
          status: "ACTIVE",
        },
      });

      // Scaffold default asset categories
      await tx.assetCategory.createMany({
        data: [
          { tenantId: tenant.id, name: "HVAC", description: "Heating, Ventilation, and Air Conditioning" },
          { tenantId: tenant.id, name: "Electrical", description: "Electrical systems and panels" },
          { tenantId: tenant.id, name: "Plumbing", description: "Water and plumbing infrastructure" },
        ],
      });
    });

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
  const email = formData.get("email") as string;
  if (!email) return { error: "Email is required." };

  // Better Auth handles password reset via /api/auth/forget-password
  // This stub is kept for any direct server-side calls
  console.log(`[Auth] Password reset requested for ${email}`);
  return { error: null };
}
