import { prisma as globalDb } from "@/lib/db";
import { UserRole } from "@prisma/client";
import { randomBytes, createHash } from "crypto";
import { sendTeamInviteEmail } from "./email.service";
import { getBaseUrl } from "@/lib/url";
import { ROLE_PERMISSION_TEMPLATES } from "@/config/modules";
import { createSession } from "@/lib/auth/session";
import { hashPassword } from "@/lib/auth/password";
import { cookies } from "next/headers";

export async function inviteMember(
  emailInput: string,
  role: UserRole,
  tenantId: string,
  inviterId: string,
  explicitBaseUrl?: string
) {
  const email = emailInput.trim().toLowerCase();

  // 1. Check if user already exists
  const existingUser = await globalDb.user.findFirst({
    where: { email, tenantId },
  });
  if (existingUser) {
    throw new Error("User already exists in this workspace.");
  }

  // NEW-SEC-04: Only the Workspace Owner can invite someone as Owner
  if (role === "OWNER") {
    const inviter = await globalDb.user.findUnique({
      where: { id: inviterId, tenantId },
      select: { role: true },
    });
    if (!inviter || inviter.role !== "OWNER") {
      throw new Error("Forbidden: Only the Workspace Owner can invite a member with the Owner role.");
    }
  }

  // 2. Check for pending invitation
  const existingInvite = await globalDb.invitation.findFirst({
    where: { email, tenantId, status: "PENDING" },
  });
  if (existingInvite) {
    throw new Error("A pending invitation already exists for this email. You can resend or copy its invite link below.");
  }

  // 3. Create token and hash
  const rawToken = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(rawToken).digest("hex");
  const baseUrl = await getBaseUrl(explicitBaseUrl);
  const inviteLink = `${baseUrl}/accept-invite?token=${rawToken}`;

  let emailResult: any = { success: false };

  // 4. Create Invitation & Audit inside transaction
  await globalDb.$transaction(async (tx) => {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    await tx.invitation.create({
      data: {
        email,
        role,
        tokenHash,
        tenantId,
        invitedById: inviterId,
        expiresAt,
        status: "PENDING",
      },
    });

    const [inviter, tenant] = await Promise.all([
      tx.user.findUnique({ where: { id: inviterId } }),
      tx.tenant.findUnique({ where: { id: tenantId } }),
    ]);

    await tx.auditLog.create({
      data: {
        tenantId,
        userId: inviterId,
        action: "INVITE_MEMBER",
        entity: "INVITATION",
        entityId: email,
        newValue: JSON.stringify({ role, email }),
      },
    });

    const inviterName = inviter ? `${inviter.firstName || ""} ${inviter.lastName || ""}`.trim() || inviter.email : "An administrator";
    emailResult = await sendTeamInviteEmail(email, rawToken, inviterName, role, tenant?.name || "Operant Workspace", baseUrl);
  });

  return { 
    success: true, 
    inviteLink,
    emailSent: !!emailResult?.success && !emailResult?.mock,
    emailError: emailResult?.error || null,
  };
}

export async function resendInvitation(
  invitationId: string,
  tenantId: string,
  inviterId: string,
  explicitBaseUrl?: string
) {
  const invite = await globalDb.invitation.findUnique({
    where: { id: invitationId, tenantId },
    include: { invitedBy: true }
  });

  if (!invite) throw new Error("Invitation not found");
  if (invite.status !== "PENDING") throw new Error("Invitation is not pending");

  const rawToken = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(rawToken).digest("hex");
  const baseUrl = await getBaseUrl(explicitBaseUrl);
  const inviteLink = `${baseUrl}/accept-invite?token=${rawToken}`;

  let emailResult: any = { success: false };

  await globalDb.$transaction(async (tx) => {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await tx.invitation.update({
      where: { id: invitationId },
      data: { tokenHash, expiresAt },
    });

    const [inviter, tenant] = await Promise.all([
      tx.user.findUnique({ where: { id: inviterId } }),
      tx.tenant.findUnique({ where: { id: tenantId } }),
    ]);

    await tx.auditLog.create({
      data: {
        tenantId,
        userId: inviterId,
        action: "RESEND_INVITATION",
        entity: "INVITATION",
        entityId: invite.email,
      },
    });

    const inviterName = inviter ? `${inviter.firstName || ""} ${inviter.lastName || ""}`.trim() || inviter.email : "An administrator";
    emailResult = await sendTeamInviteEmail(invite.email, rawToken, inviterName, invite.role, tenant?.name || "Operant Workspace", baseUrl);
  });

  return { 
    success: true, 
    inviteLink,
    emailSent: !!emailResult?.success && !emailResult?.mock,
    emailError: emailResult?.error || null,
  };
}

export async function revokeInvitation(invitationId: string, tenantId: string, inviterId: string) {
  const invite = await globalDb.invitation.findUnique({
    where: { id: invitationId, tenantId },
  });

  if (!invite) throw new Error("Invitation not found");
  
  await globalDb.$transaction(async (tx) => {
    await tx.invitation.update({
      where: { id: invitationId },
      data: { status: "REVOKED" },
    });

    await tx.auditLog.create({
      data: {
        tenantId,
        userId: inviterId,
        action: "REVOKE_INVITATION",
        entity: "INVITATION",
        entityId: invite.email,
      },
    });
  });

  return { success: true };
}

export async function acceptInvitation(
  rawToken: string,
  firstName: string,
  lastName: string,
  passwordPlain?: string
) {
  const tokenHash = createHash("sha256").update(rawToken).digest("hex");

  const invitation = await globalDb.invitation.findUnique({
    where: { tokenHash },
  });

  if (!invitation) throw new Error("Invalid invitation token");
  if (invitation.status !== "PENDING") throw new Error("Invitation is no longer valid");
  if (invitation.expiresAt < new Date()) {
    await globalDb.invitation.update({ where: { id: invitation.id }, data: { status: "EXPIRED" } });
    throw new Error("Invitation has expired");
  }

  // Check if email was registered meanwhile in this workspace
  const existing = await globalDb.user.findFirst({
    where: { email: invitation.email, tenantId: invitation.tenantId },
  });
  if (existing) throw new Error("User already exists in this workspace");

  const permissions = ROLE_PERMISSION_TEMPLATES[invitation.role] || [];
  const passwordHash = passwordPlain ? await hashPassword(passwordPlain) : "";

  let newUserId: string;

  await globalDb.$transaction(async (tx) => {
    // 1. Create User
    const newUser = await tx.user.create({
      data: {
        email: invitation.email,
        passwordHash,
        firstName,
        lastName,
        role: invitation.role,
        permissions: [...permissions],
        tenantId: invitation.tenantId,
        status: "ACTIVE",
      },
    });

    newUserId = newUser.id;

    // 2. Mark Invitation Accepted
    await tx.invitation.update({
      where: { id: invitation.id },
      data: { status: "ACCEPTED" },
    });

    // 3. Create AuditLog
    await tx.auditLog.create({
      data: {
        tenantId: invitation.tenantId,
        userId: newUser.id,
        action: "ACCEPT_INVITATION",
        entity: "USER",
        entityId: newUser.id,
        newValue: JSON.stringify({ role: invitation.role, email: invitation.email }),
      },
    });
  });

  // 4. Set active tenant cookie
  try {
    const cookieStore = await cookies();
    cookieStore.set("operant_active_tenant", invitation.tenantId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  } catch {
    // Outside request scope
  }

  return { success: true, userId: newUserId! };
}
