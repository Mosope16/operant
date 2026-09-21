"use server";

import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession, destroySession } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { prisma as globalDb } from "@/lib/db";

// --------------------------------------------------------------------------
// Typed result — used by signIn and signUp so the client can read `.error`
// without relying on caught thrown errors (which React sanitizes in prod).
// --------------------------------------------------------------------------
type ActionResult = { error: string } | { error: null };

export async function signUp(formData: FormData): Promise<ActionResult> {
  const companyName = formData.get("companyName") as string;
  const firstName = formData.get("firstName") as string;
  const lastName = formData.get("lastName") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!companyName || !firstName || !lastName || !email || !password) {
    return { error: "All fields are required." };
  }

  const existingUser = await globalDb.user.findFirst({
    where: { email }
  });

  if (existingUser) {
    return { error: "An account with this email already exists." };
  }

  // Generate a unique slug for the tenant based on the company name
  const slug = companyName.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();

  const hashedPw = await hashPassword(password);

  // Transaction: Tenant -> Admin User -> Session
  const newUser = await globalDb.$transaction(async (tx) => {
    const tenant = await tx.tenant.create({
      data: {
        name: companyName,
        slug,
      }
    });

    const user = await tx.user.create({
      data: {
        tenantId: tenant.id,
        email,
        passwordHash: hashedPw,
        firstName,
        lastName,
        role: "OWNER",
        status: "ACTIVE",
      }
    });

    // Scaffold default asset categories
    await tx.assetCategory.createMany({
      data: [
        { tenantId: tenant.id, name: "HVAC", description: "Heating, Ventilation, and Air Conditioning" },
        { tenantId: tenant.id, name: "Electrical", description: "Electrical systems and panels" },
        { tenantId: tenant.id, name: "Plumbing", description: "Water and plumbing infrastructure" },
      ]
    });

    return user;
  });

  await createSession(newUser.id);

  redirect("/dashboard");
}

export async function signIn(formData: FormData): Promise<ActionResult> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  // Look up user — let unexpected DB errors propagate (they'll appear in Vercel logs)
  const user = await globalDb.user.findFirst({
    where: { email }
  });

  if (!user) {
    return { error: "Invalid email or password." };
  }

  const isValid = await verifyPassword(password, user.passwordHash);

  if (!isValid) {
    return { error: "Invalid email or password." };
  }

  if (user.status !== "ACTIVE") {
    return { error: "Your account is suspended or inactive. Please contact your administrator." };
  }

  await createSession(user.id);

  redirect("/dashboard");
}

export async function signOut() {
  await destroySession();
  redirect("/signin");
}

export async function requestPasswordReset(formData: FormData) {
  const email = formData.get("email") as string;
  if (!email) return { error: "Email is required." };

  // Stub for password reset flow.
  // In production: generate a token, hash it, store in PasswordResetToken, send via email.service.ts
  console.log(`Password reset requested for ${email}`);
  return { error: null };
}
