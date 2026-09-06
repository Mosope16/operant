"use server";

import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession, destroySession } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { prisma as globalDb } from "@/lib/db";

export async function signUp(formData: FormData) {
  const companyName = formData.get("companyName") as string;
  const firstName = formData.get("firstName") as string;
  const lastName = formData.get("lastName") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!companyName || !firstName || !lastName || !email || !password) {
    throw new Error("Missing required fields");
  }

  const existingUser = await globalDb.user.findFirst({
    where: { email }
  });

  if (existingUser) {
    throw new Error("Email is already in use");
  }

  // Generate a unique slug for the tenant based on the company name
  const slug = companyName.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();

  const hashedPw = await hashPassword(password);

  // Transaction: Tenant -> Admin -> Session
  const tenantAndUser = await globalDb.$transaction(async (tx) => {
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

    // We can also scaffold default asset categories or departments here
    await tx.assetCategory.createMany({
      data: [
        { tenantId: tenant.id, name: "HVAC", description: "Heating, Ventilation, and Air Conditioning" },
        { tenantId: tenant.id, name: "Electrical", description: "Electrical systems and panels" },
        { tenantId: tenant.id, name: "Plumbing", description: "Water and plumbing infrastructure" },
      ]
    });

    return user;
  });

  await createSession(tenantAndUser.id);
  
  redirect("/dashboard");
}

export async function signIn(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    throw new Error("Missing required fields");
  }

  const user = await globalDb.user.findFirst({
    where: { email }
  });

  if (!user) {
    throw new Error("Invalid email or password");
  }

  const isValid = await verifyPassword(password, user.passwordHash);

  if (!isValid) {
    throw new Error("Invalid email or password");
  }

  if (user.status !== "ACTIVE") {
    throw new Error("Account is suspended or inactive");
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
  if (!email) throw new Error("Email is required");

  // Stub for password reset flow.
  // In a real app, we'd generate a token, hash it, store in PasswordResetToken, and send an email via email.service.ts
  console.log(`Password reset requested for ${email}`);
}
