"use server";

import { requirePermission } from "@/lib/auth/server-permissions";
import { prisma as globalDb } from "@/lib/db";
import { UserRole, UserStatus } from "@prisma/client";
import { MODULE_REGISTRY } from "@/config/modules";
import { revalidatePath } from "next/cache";
import * as TeamService from "@/lib/services/team.service";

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

  // 2. Validate Target User
  const targetUser = await globalDb.user.findUnique({
    where: { id: targetUserId, tenantId: caller.tenantId },
  });

  if (!targetUser) {
    throw new Error("User not found");
  }

  if (targetUser.role === "OWNER") {
    throw new Error("Cannot modify permissions of the Workspace Owner.");
  }

  // 3. Validate permissions payload (Server-side validation)
  const validNewPermissions = newPermissions.filter((p) => VALID_PERMISSIONS.has(p));

  // 4. Update inside transaction
  await globalDb.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: targetUserId },
      data: {
        role: newRole,
        permissions: validNewPermissions,
      },
    });

    // 5. Create AuditLog
    await tx.auditLog.create({
      data: {
        tenantId: caller.tenantId,
        userId: caller.id,
        action: "UPDATE_PERMISSIONS",
        entity: "USER",
        entityId: targetUserId,
        previousValue: JSON.stringify({
          role: targetUser.role,
          permissions: targetUser.permissions,
        }),
        newValue: JSON.stringify({
          role: newRole,
          permissions: validNewPermissions,
        }),
      },
    });
  });

  revalidatePath("/team");
  return { success: true };
}

export async function updateUserStatusAction(targetUserId: string, newStatus: UserStatus) {
  const caller = await requirePermission("team.manage");

  if (targetUserId === caller.id && (newStatus === "SUSPENDED" || newStatus === "INACTIVE")) {
    throw new Error("You cannot suspend your own account.");
  }

  const targetUser = await globalDb.user.findUnique({
    where: { id: targetUserId, tenantId: caller.tenantId },
  });

  if (!targetUser) {
    throw new Error("User not found.");
  }

  if (targetUser.role === "OWNER") {
    throw new Error("Cannot modify the status of the Workspace Owner.");
  }

  await globalDb.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: targetUserId },
      data: { status: newStatus },
    });

    // If suspending or inactivating, revoke all active sessions immediately
    if (newStatus === "SUSPENDED" || newStatus === "INACTIVE") {
      await tx.session.deleteMany({
        where: { userId: targetUserId },
      });
    }

    await tx.auditLog.create({
      data: {
        tenantId: caller.tenantId,
        userId: caller.id,
        action:
          newStatus === "SUSPENDED"
            ? "SUSPEND_USER"
            : newStatus === "ACTIVE"
            ? "ACTIVATE_USER"
            : "DEACTIVATE_USER",
        entity: "USER",
        entityId: targetUserId,
        previousValue: JSON.stringify({ status: targetUser.status }),
        newValue: JSON.stringify({ status: newStatus }),
      },
    });
  });

  revalidatePath("/team");
  return { success: true };
}

export async function inviteMemberAction(email: string, role: UserRole) {
  const caller = await requirePermission("team.manage");
  return await TeamService.inviteMember(email, role, caller.tenantId, caller.id);
}

export async function resendInvitationAction(invitationId: string) {
  const caller = await requirePermission("team.manage");
  return await TeamService.resendInvitation(invitationId, caller.tenantId, caller.id);
}

export async function revokeInvitationAction(invitationId: string) {
  const caller = await requirePermission("team.manage");
  await TeamService.revokeInvitation(invitationId, caller.tenantId, caller.id);
  return { success: true };
}

export async function acceptInvitationAction(
  rawToken: string,
  firstName: string,
  lastName: string,
  passwordPlain: string
) {
  // This is a public route, no auth check needed
  await TeamService.acceptInvitation(rawToken, firstName, lastName, passwordPlain);
  return { success: true };
}
