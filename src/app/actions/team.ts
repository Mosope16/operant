"use server";

import { requirePermission } from "@/lib/auth/server-permissions";
import { prisma as globalDb } from "@/lib/db";
import { UserRole, UserStatus } from "@prisma/client";
import { MODULE_REGISTRY } from "@/config/modules";
import { revalidatePath } from "next/cache";
import * as TeamService from "@/lib/services/team.service";
import { invalidateAllUserSessions } from "@/lib/auth/session";
import {
  updateUserPermissionsSchema,
  updateUserStatusSchema,
  inviteMemberSchema,
} from "@/lib/validation/schemas";
import { assertRateLimit } from "@/lib/rate-limit";

function safeRevalidatePath(path: string) {
  try {
    revalidatePath(path);
  } catch {
    // Invariant guard for test environments
  }
}

const VALID_PERMISSIONS = new Set<string>();
Object.values(MODULE_REGISTRY).forEach((module) => {
  VALID_PERMISSIONS.add(module.viewPermission);
  if (module.managePermission) {
    VALID_PERMISSIONS.add(module.managePermission);
  }
});

export async function updateUserPermissions(
  targetUserId: string,
  newRole: UserRole,
  newPermissions: string[]
) {
  // 1. Validate Caller
  const caller = await requirePermission("team.manage");
  await assertRateLimit(`team-perms:${caller.tenantId}:${caller.id}`, 30, 60);

  // 2. Validate input with Zod
  const validated = updateUserPermissionsSchema.parse({
    targetUserId,
    newRole,
    newPermissions,
  });

  // 3. Validate Target User
  const targetUser = await globalDb.user.findUnique({
    where: { id: validated.targetUserId, tenantId: caller.tenantId },
  });

  if (!targetUser) {
    throw new Error("User not found");
  }

  if (targetUser.role === "OWNER") {
    throw new Error("Cannot modify permissions of the Workspace Owner.");
  }

  // NEW-SEC-04: Only the Workspace Owner can grant the OWNER role
  if (validated.newRole === "OWNER" && caller.role !== "OWNER") {
    throw new Error("Forbidden: Only the Workspace Owner can assign the Owner role.");
  }

  // 4. Validate permissions payload (Server-side validation)
  const validNewPermissions = validated.newPermissions.filter((p) => VALID_PERMISSIONS.has(p));

  // 5. Update inside transaction
  await globalDb.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: validated.targetUserId },
      data: {
        role: validated.newRole,
        permissions: validNewPermissions,
      },
    });

    // 6. Create AuditLog
    await tx.auditLog.create({
      data: {
        tenantId: caller.tenantId,
        userId: caller.id,
        action: "UPDATE_PERMISSIONS",
        entity: "USER",
        entityId: validated.targetUserId,
        previousValue: JSON.stringify({
          role: targetUser.role,
          permissions: targetUser.permissions,
        }),
        newValue: JSON.stringify({
          role: validated.newRole,
          permissions: validNewPermissions,
        }),
      },
    });
  });

  safeRevalidatePath("/team");
  return { success: true };
}

export async function updateUserStatusAction(targetUserId: string, newStatus: UserStatus) {
  const caller = await requirePermission("team.manage");
  await assertRateLimit(`team-status:${caller.tenantId}:${caller.id}`, 30, 60);

  const validated = updateUserStatusSchema.parse({
    targetUserId,
    newStatus,
  });

  if (validated.targetUserId === caller.id && (validated.newStatus === "SUSPENDED" || validated.newStatus === "INACTIVE")) {
    throw new Error("You cannot suspend your own account.");
  }

  const targetUser = await globalDb.user.findUnique({
    where: { id: validated.targetUserId, tenantId: caller.tenantId },
  });

  if (!targetUser) {
    throw new Error("User not found.");
  }

  if (targetUser.role === "OWNER") {
    throw new Error("Cannot modify the status of the Workspace Owner.");
  }

  await globalDb.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: validated.targetUserId },
      data: { status: validated.newStatus },
    });

    // If suspending or inactivating, revoke all active sessions immediately
    if (validated.newStatus === "SUSPENDED" || validated.newStatus === "INACTIVE") {
      await tx.session.deleteMany({
        where: { userId: validated.targetUserId },
      });
      await invalidateAllUserSessions(targetUser.email);
    }

    await tx.auditLog.create({
      data: {
        tenantId: caller.tenantId,
        userId: caller.id,
        action:
          validated.newStatus === "SUSPENDED"
            ? "SUSPEND_USER"
            : validated.newStatus === "ACTIVE"
            ? "ACTIVATE_USER"
            : "DEACTIVATE_USER",
        entity: "USER",
        entityId: validated.targetUserId,
        previousValue: JSON.stringify({ status: targetUser.status }),
        newValue: JSON.stringify({ status: validated.newStatus }),
      },
    });
  });

  safeRevalidatePath("/team");
  return { success: true };
}

export async function inviteMemberAction(email: string, role: UserRole) {
  const caller = await requirePermission("team.manage");
  await assertRateLimit(`team-invite:${caller.tenantId}:${caller.id}`, 10, 60);

  const validated = inviteMemberSchema.parse({
    email,
    role,
  });

  // NEW-SEC-04: Only the Workspace Owner can invite someone with the OWNER role
  if (validated.role === "OWNER" && caller.role !== "OWNER") {
    throw new Error("Forbidden: Only the Workspace Owner can invite a member with the Owner role.");
  }

  return await TeamService.inviteMember(validated.email, validated.role, caller.tenantId, caller.id);
}

export async function resendInvitationAction(invitationId: string) {
  const caller = await requirePermission("team.manage");
  await assertRateLimit(`team-resend:${caller.tenantId}:${caller.id}`, 10, 60);
  return await TeamService.resendInvitation(invitationId, caller.tenantId, caller.id);
}

export async function revokeInvitationAction(invitationId: string) {
  const caller = await requirePermission("team.manage");
  await assertRateLimit(`team-revoke:${caller.tenantId}:${caller.id}`, 20, 60);
  await TeamService.revokeInvitation(invitationId, caller.tenantId, caller.id);
  return { success: true };
}

export async function acceptInvitationAction(
  rawToken: string,
  firstName: string,
  lastName: string,
  passwordPlain?: string
) {
  // Public route, rate limited per token prefix to prevent brute-forcing token acceptance
  await assertRateLimit(`team-accept:${(rawToken || "").slice(0, 16)}`, 5, 60);
  return await TeamService.acceptInvitation(rawToken, firstName, lastName, passwordPlain);
}
