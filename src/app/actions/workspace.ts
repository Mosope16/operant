"use server";

import { requirePermission } from "@/lib/auth/server-permissions";
import { WorkspaceService } from "@/lib/services/workspace.service";
import { revalidatePath } from "next/cache";

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export async function updateWorkspaceSettingsAction(data: { name: string }) {
  const caller = await requirePermission("workspace.manage");
  try {
    const updated = await WorkspaceService.updateGeneralSettings(
      caller.tenantId,
      caller.id,
      data
    );
    revalidatePath("/workspace");
    return { success: true, data: updated };
  } catch (error: unknown) {
    return { success: false, error: getErrorMessage(error, "Failed to update workspace settings") };
  }
}

export async function createDepartmentAction(data: { name: string; description?: string }) {
  const caller = await requirePermission("workspace.manage");
  try {
    const created = await WorkspaceService.createDepartment(
      caller.tenantId,
      caller.id,
      data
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
  try {
    const updated = await WorkspaceService.updateDepartment(
      caller.tenantId,
      caller.id,
      departmentId,
      data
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
  try {
    await WorkspaceService.deleteDepartment(
      caller.tenantId,
      caller.id,
      departmentId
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
  try {
    const created = await WorkspaceService.createLocation(
      caller.tenantId,
      caller.id,
      data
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
  try {
    const updated = await WorkspaceService.updateLocation(
      caller.tenantId,
      caller.id,
      locationId,
      data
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
  try {
    await WorkspaceService.deleteLocation(
      caller.tenantId,
      caller.id,
      locationId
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
  try {
    const created = await WorkspaceService.createCategory(
      caller.tenantId,
      caller.id,
      data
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
  try {
    const updated = await WorkspaceService.updateCategory(
      caller.tenantId,
      caller.id,
      categoryId,
      data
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
  try {
    await WorkspaceService.deleteCategory(
      caller.tenantId,
      caller.id,
      categoryId
    );
    revalidatePath("/workspace");
    revalidatePath("/assets");
    return { success: true };
  } catch (error: unknown) {
    return { success: false, error: getErrorMessage(error, "Failed to delete asset category") };
  }
}
