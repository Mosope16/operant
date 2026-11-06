"use server";

import { revalidatePath } from "next/cache";
import { RequestService } from "@/lib/services/request.service";
import { RequestStatus, WorkOrderPriority, MaintenanceType } from "@prisma/client";

export async function createMaintenanceRequest(formData: FormData) {
  const title = formData.get("title") as string;
  const problem = formData.get("problem") as string;
  const description = formData.get("description") as string | null;
  const assetIdRaw = formData.get("assetId") as string | null;
  const assetId = assetIdRaw && assetIdRaw !== "none" && assetIdRaw !== "unassigned" ? assetIdRaw : undefined;
  const location = formData.get("location") as string | null;
  const priority = (formData.get("priority") as WorkOrderPriority) || "MEDIUM";

  if (!title?.trim() || !problem?.trim()) {
    throw new Error("Title and problem description are required.");
  }

  const request = await RequestService.createRequest({
    title: title.trim(),
    problem: problem.trim(),
    description: description?.trim() || undefined,
    assetId,
    location: location?.trim() || undefined,
    priority,
  });

  revalidatePath("/requests");
  revalidatePath("/dashboard");
  return { success: true, requestId: request.id };
}

export async function updateRequestStatusAction(
  requestId: string,
  status: RequestStatus,
  notes?: string
) {
  if (!requestId || !status) {
    throw new Error("Missing required parameters.");
  }

  const updated = await RequestService.updateRequestStatus(requestId, status, notes);

  revalidatePath("/requests");
  revalidatePath("/dashboard");
  return { success: true, status: updated.status };
}

export async function convertRequestToWorkOrderAction(formData: FormData) {
  const requestId = formData.get("requestId") as string;
  const assetIdRaw = formData.get("assetId") as string | null;
  const assetId = assetIdRaw && assetIdRaw !== "none" && assetIdRaw !== "unassigned" ? assetIdRaw : undefined;
  const priority = formData.get("priority") as WorkOrderPriority;
  const dueDateStr = formData.get("dueDate") as string | null;
  const dueDate = dueDateStr ? new Date(dueDateStr) : null;
  const technicianIdRaw = formData.get("technicianId") as string | null;
  const technicianId = technicianIdRaw && technicianIdRaw !== "unassigned" ? technicianIdRaw : null;
  const maintenanceType = (formData.get("maintenanceType") as MaintenanceType) || "CORRECTIVE";
  const title = formData.get("title") as string | null;
  const description = formData.get("description") as string | null;

  if (!requestId) {
    throw new Error("Request ID is required.");
  }

  const workOrder = await RequestService.convertToWorkOrder({
    requestId,
    assetId,
    priority,
    dueDate,
    technicianId,
    maintenanceType,
    title: title || undefined,
    description: description || undefined,
  });

  revalidatePath("/requests");
  revalidatePath("/work-orders");
  revalidatePath("/dashboard");
  revalidatePath("/planner");

  return { success: true, workOrderId: workOrder.id, workOrderNumber: workOrder.workOrderNumber };
}

