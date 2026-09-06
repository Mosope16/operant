"use server";

import { getTenantDb } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { getAuthenticatedUser } from "@/lib/services/auth.service";
import { WorkOrderService } from "@/lib/services/work-order.service";
import { WorkOrderStatus, WorkOrderPriority, AssetStatus } from "@prisma/client";

export async function createWorkOrder(formData: FormData) {
  const user = await getAuthenticatedUser();
  const orgId = user.tenantId;

  const title = formData.get("title") as string;
  const assetId = formData.get("assetId") as string;
  const priority = formData.get("priority") as WorkOrderPriority;
  const description = formData.get("description") as string;
  const maintenanceType = formData.get("maintenanceType") as "PREVENTIVE" | "CORRECTIVE" || "CORRECTIVE";
  const rawTechnicianId = formData.get("technicianId") as string | null;
  const technicianId = rawTechnicianId === "unassigned" ? null : rawTechnicianId;
  const dueDateStr = formData.get("dueDate") as string;
  
  const dueDate = dueDateStr ? new Date(dueDateStr) : null;
  
  const workOrderNumber = `WO-${Math.floor(100000 + Math.random() * 900000)}`;

  const db = getTenantDb(orgId);
  await db.workOrder.create({
    data: {
      tenant: { connect: { id: orgId } },
      workOrderNumber,
      title,
      description,
      asset: { connect: { id: assetId } },
      priority,
      maintenanceType,
      technician: technicianId ? { connect: { id: technicianId } } : undefined,
      dueDate,
      status: technicianId ? "ASSIGNED" : "OPEN",
    }
  });

  revalidatePath(`/work-orders`);
}

export async function updateWorkOrderStatus(workOrderId: string, status: WorkOrderStatus) {
  await WorkOrderService.updateWorkOrderStatus(workOrderId, status);
  revalidatePath(`/work-orders`);
  revalidatePath(`/work-orders/${workOrderId}`);
}

export async function assignWorkOrder(workOrderId: string, technicianId: string) {
  await WorkOrderService.assignWorkOrder(workOrderId, technicianId);
  revalidatePath(`/work-orders`);
  revalidatePath(`/work-orders/${workOrderId}`);
}

export async function unassignWorkOrder(workOrderId: string) {
  await WorkOrderService.unassignWorkOrder(workOrderId);
  revalidatePath(`/work-orders`);
  revalidatePath(`/work-orders/${workOrderId}`);
}

export async function rescheduleWorkOrder(workOrderId: string, newDateStr: string | null) {
  const newDate = newDateStr ? new Date(newDateStr) : null;
  await WorkOrderService.rescheduleWorkOrder(workOrderId, newDate);
  revalidatePath(`/planner`);
  revalidatePath(`/work-orders`);
  revalidatePath(`/work-orders/${workOrderId}`);
}

export async function completeWorkOrder(data: {
  workOrderId: string;
  notes?: string;
  actualCost?: number;
  resultingAssetStatus?: AssetStatus;
  partsUsed?: { inventoryItemId: string; quantity: number; unitCost: number }[];
}) {
  await WorkOrderService.completeWorkOrder(data);
  revalidatePath(`/work-orders`);
  revalidatePath(`/work-orders/${data.workOrderId}`);
}
