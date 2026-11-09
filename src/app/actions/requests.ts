"use server";

import { revalidatePath } from "next/cache";
import { RequestService } from "@/lib/services/request.service";
import { RequestStatus, WorkOrderPriority, MaintenanceType } from "@prisma/client";
import {
  createMaintenanceRequestSchema,
  updateRequestStatusSchema,
  convertRequestToWorkOrderSchema,
} from "@/lib/validation/schemas";
import { getAuthenticatedUser } from "@/lib/services/auth.service";
import { assertRateLimit } from "@/lib/rate-limit";

function safeRevalidatePath(path: string) {
  try {
    revalidatePath(path);
  } catch {
    // Gracefully handle execution in unit tests or background contexts
  }
}

export async function createMaintenanceRequest(formData: FormData) {
  const user = await getAuthenticatedUser();
  await assertRateLimit(`req-create:${user.tenantId}:${user.id}`, 20, 60);

  const assetIdRaw = formData.get("assetId") as string | null;
  const validated = createMaintenanceRequestSchema.parse({
    title: formData.get("title"),
    problem: formData.get("problem"),
    description: formData.get("description") || undefined,
    assetId: assetIdRaw && assetIdRaw !== "none" && assetIdRaw !== "unassigned" ? assetIdRaw : undefined,
    location: formData.get("location") || undefined,
    priority: formData.get("priority") || "MEDIUM",
  });

  const request = await RequestService.createRequest({
    title: validated.title,
    problem: validated.problem,
    description: validated.description || undefined,
    assetId: validated.assetId || undefined,
    location: validated.location || undefined,
    priority: validated.priority as WorkOrderPriority,
  });

  safeRevalidatePath("/requests");
  safeRevalidatePath("/dashboard");
  return { success: true, requestId: request.id };
}

export async function updateRequestStatusAction(
  requestId: string,
  status: RequestStatus,
  notes?: string
) {
  const validated = updateRequestStatusSchema.parse({
    requestId,
    status,
    notes,
  });

  const updated = await RequestService.updateRequestStatus(
    validated.requestId,
    validated.status as RequestStatus,
    validated.notes || undefined
  );

  safeRevalidatePath("/requests");
  safeRevalidatePath("/dashboard");
  return { success: true, status: updated.status };
}

export async function convertRequestToWorkOrderAction(formData: FormData) {
  const assetIdRaw = formData.get("assetId") as string | null;
  const technicianIdRaw = formData.get("technicianId") as string | null;

  const validated = convertRequestToWorkOrderSchema.parse({
    requestId: formData.get("requestId"),
    assetId: assetIdRaw && assetIdRaw !== "none" && assetIdRaw !== "unassigned" ? assetIdRaw : undefined,
    priority: formData.get("priority") || undefined,
    dueDate: formData.get("dueDate") || undefined,
    technicianId: technicianIdRaw && technicianIdRaw !== "unassigned" ? technicianIdRaw : null,
    maintenanceType: formData.get("maintenanceType") || "CORRECTIVE",
    title: formData.get("title") || undefined,
    description: formData.get("description") || undefined,
  });

  const workOrder = await RequestService.convertToWorkOrder({
    requestId: validated.requestId,
    assetId: validated.assetId || undefined,
    priority: (validated.priority as WorkOrderPriority) || undefined,
    dueDate: validated.dueDate || null,
    technicianId: validated.technicianId || null,
    maintenanceType: (validated.maintenanceType as MaintenanceType) || "CORRECTIVE",
    title: validated.title || undefined,
    description: validated.description || undefined,
  });

  safeRevalidatePath("/requests");
  safeRevalidatePath("/work-orders");
  safeRevalidatePath("/dashboard");
  safeRevalidatePath("/planner");

  return { success: true, workOrderId: workOrder.id, workOrderNumber: workOrder.workOrderNumber };
}

