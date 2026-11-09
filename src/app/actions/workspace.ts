"use server";

import { requirePermission } from "@/lib/auth/server-permissions";
import { WorkspaceService } from "@/lib/services/workspace.service";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { getAuthSession } from "@/lib/auth/session";
import {
  updateWorkspaceSettingsSchema,
  createDepartmentSchema,
  updateDepartmentSchema,
  deleteDepartmentSchema,
  createLocationSchema,
  updateLocationSchema,
  deleteLocationSchema,
  createCategorySchema,
  updateCategorySchema,
  deleteCategorySchema,
} from "@/lib/validation/schemas";
import { assertRateLimit } from "@/lib/rate-limit";

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export async function updateWorkspaceSettingsAction(data: { name: string }) {
  const caller = await requirePermission("workspace.manage");
  await assertRateLimit(`ws-settings:${caller.tenantId}:${caller.id}`, 20, 60);

  const validated = updateWorkspaceSettingsSchema.parse(data);
  try {
    const updated = await WorkspaceService.updateGeneralSettings(
      caller.tenantId,
      caller.id,
      validated
    );
    revalidatePath("/workspace");
    return { success: true, data: updated };
  } catch (error: unknown) {
    return { success: false, error: getErrorMessage(error, "Failed to update workspace settings") };
  }
}

export async function createDepartmentAction(data: { name: string; description?: string }) {
  const caller = await requirePermission("workspace.manage");
  await assertRateLimit(`ws-dept-create:${caller.tenantId}:${caller.id}`, 30, 60);

  const validated = createDepartmentSchema.parse(data);
  try {
    const created = await WorkspaceService.createDepartment(
      caller.tenantId,
      caller.id,
      { name: validated.name, description: validated.description || undefined }
    );
    revalidatePath("/workspace");
    revalidatePath("/assets");
    return { success: true, data: created };
  } catch (error: unknown) {
    return { success: false, error: getErrorMessage(error, "Failed to create department") };
  }
}

export async function updateDepartmentAction(
  departmentId: string,
  data: { name: string; description?: string }
) {
  const caller = await requirePermission("workspace.manage");
  await assertRateLimit(`ws-dept-update:${caller.tenantId}:${caller.id}`, 30, 60);

  const validated = updateDepartmentSchema.parse({ departmentId, ...data });
  try {
    const updated = await WorkspaceService.updateDepartment(
      caller.tenantId,
      caller.id,
      validated.departmentId,
      { name: validated.name, description: validated.description || undefined }
    );
    revalidatePath("/workspace");
    revalidatePath("/assets");
    return { success: true, data: updated };
  } catch (error: unknown) {
    return { success: false, error: getErrorMessage(error, "Failed to update department") };
  }
}

export async function deleteDepartmentAction(departmentId: string) {
  const caller = await requirePermission("workspace.manage");
  await assertRateLimit(`ws-dept-delete:${caller.tenantId}:${caller.id}`, 30, 60);

  const validated = deleteDepartmentSchema.parse({ departmentId });
  try {
    await WorkspaceService.deleteDepartment(
      caller.tenantId,
      caller.id,
      validated.departmentId
    );
    revalidatePath("/workspace");
    revalidatePath("/assets");
    return { success: true };
  } catch (error: unknown) {
    return { success: false, error: getErrorMessage(error, "Failed to delete department") };
  }
}

export async function createLocationAction(data: {
  name: string;
  building?: string;
  floor?: string;
  description?: string;
  departmentId?: string;
}) {
  const caller = await requirePermission("workspace.manage");
  await assertRateLimit(`ws-loc-create:${caller.tenantId}:${caller.id}`, 30, 60);

  const validated = createLocationSchema.parse(data);
  try {
    const created = await WorkspaceService.createLocation(
      caller.tenantId,
      caller.id,
      {
        name: validated.name,
        building: validated.building || undefined,
        floor: validated.floor || undefined,
        description: validated.description || undefined,
        departmentId: validated.departmentId || undefined,
      }
    );
    revalidatePath("/workspace");
    revalidatePath("/assets");
    return { success: true, data: created };
  } catch (error: unknown) {
    return { success: false, error: getErrorMessage(error, "Failed to create location") };
  }
}

export async function updateLocationAction(
  locationId: string,
  data: {
    name: string;
    building?: string;
    floor?: string;
    description?: string;
    departmentId?: string;
  }
) {
  const caller = await requirePermission("workspace.manage");
  await assertRateLimit(`ws-loc-update:${caller.tenantId}:${caller.id}`, 30, 60);

  const validated = updateLocationSchema.parse({ locationId, ...data });
  try {
    const updated = await WorkspaceService.updateLocation(
      caller.tenantId,
      caller.id,
      validated.locationId,
      {
        name: validated.name,
        building: validated.building || undefined,
        floor: validated.floor || undefined,
        description: validated.description || undefined,
        departmentId: validated.departmentId || undefined,
      }
    );
    revalidatePath("/workspace");
    revalidatePath("/assets");
    return { success: true, data: updated };
  } catch (error: unknown) {
    return { success: false, error: getErrorMessage(error, "Failed to update location") };
  }
}

export async function deleteLocationAction(locationId: string) {
  const caller = await requirePermission("workspace.manage");
  await assertRateLimit(`ws-loc-delete:${caller.tenantId}:${caller.id}`, 30, 60);

  const validated = deleteLocationSchema.parse({ locationId });
  try {
    await WorkspaceService.deleteLocation(
      caller.tenantId,
      caller.id,
      validated.locationId
    );
    revalidatePath("/workspace");
    revalidatePath("/assets");
    return { success: true };
  } catch (error: unknown) {
    return { success: false, error: getErrorMessage(error, "Failed to delete location") };
  }
}

export async function createCategoryAction(data: { name: string; description?: string }) {
  const caller = await requirePermission("workspace.manage");
  await assertRateLimit(`ws-cat-create:${caller.tenantId}:${caller.id}`, 30, 60);

  const validated = createCategorySchema.parse(data);
  try {
    const created = await WorkspaceService.createCategory(
      caller.tenantId,
      caller.id,
      { name: validated.name, description: validated.description || undefined }
    );
    revalidatePath("/workspace");
    revalidatePath("/assets");
    return { success: true, data: created };
  } catch (error: unknown) {
    return { success: false, error: getErrorMessage(error, "Failed to create asset category") };
  }
}

export async function updateCategoryAction(
  categoryId: string,
  data: { name: string; description?: string }
) {
  const caller = await requirePermission("workspace.manage");
  await assertRateLimit(`ws-cat-update:${caller.tenantId}:${caller.id}`, 30, 60);

  const validated = updateCategorySchema.parse({ categoryId, ...data });
  try {
    const updated = await WorkspaceService.updateCategory(
      caller.tenantId,
      caller.id,
      validated.categoryId,
      { name: validated.name, description: validated.description || undefined }
    );
    revalidatePath("/workspace");
    revalidatePath("/assets");
    return { success: true, data: updated };
  } catch (error: unknown) {
    return { success: false, error: getErrorMessage(error, "Failed to update asset category") };
  }
}

export async function deleteCategoryAction(categoryId: string) {
  const caller = await requirePermission("workspace.manage");
  await assertRateLimit(`ws-cat-delete:${caller.tenantId}:${caller.id}`, 30, 60);

  const validated = deleteCategorySchema.parse({ categoryId });
  try {
    await WorkspaceService.deleteCategory(
      caller.tenantId,
      caller.id,
      validated.categoryId
    );
    revalidatePath("/workspace");
    revalidatePath("/assets");
    return { success: true };
  } catch (error: unknown) {
    return { success: false, error: getErrorMessage(error, "Failed to delete asset category") };
  }
}

/**
 * AUTH-04: Workspace switcher action.
 * Allows users with memberships across multiple tenant workspaces to switch active context.
 * Strictly verifies the caller has an ACTIVE membership in the requested workspace before switching.
 */
export async function switchWorkspaceAction(targetTenantId: string) {
  const session = await getAuthSession();
  const email = session.data?.user?.email?.toLowerCase();

  if (!email) {
    throw new Error("Unauthorized: Please sign in to switch workspaces.");
  }

  if (!targetTenantId || typeof targetTenantId !== "string") {
    throw new Error("Invalid workspace ID.");
  }

  await assertRateLimit(`ws-switch:${email}`, 30, 60);

  // Verify caller actually has an ACTIVE membership in targetTenantId
  const membership = await prisma.user.findFirst({
    where: {
      email,
      tenantId: targetTenantId,
      status: "ACTIVE",
    },
  });

  if (!membership) {
    throw new Error("Unauthorized: You do not have an active membership in this workspace.");
  }

  try {
    const cookieStore = await cookies();
    cookieStore.set("operant_active_tenant", targetTenantId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });
  } catch {
    // Outside request scope
  }

  try {
    revalidatePath("/", "layout");
  } catch {
    // Invariant guard for test environments
  }

  return { success: true, tenantId: targetTenantId };
}

/**
 * Returns all active workspaces the current authenticated user belongs to.
 */
export async function getUserWorkspacesAction() {
  const session = await getAuthSession();
  const email = session.data?.user?.email?.toLowerCase();

  if (!email) {
    return [];
  }

  const memberships = await prisma.user.findMany({
    where: { email, status: "ACTIVE" },
    include: {
      tenant: {
        select: { id: true, name: true, slug: true },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return memberships.map((m) => ({
    tenantId: m.tenantId,
    tenantName: m.tenant.name,
    tenantSlug: m.tenant.slug,
    role: m.role,
  }));
}
