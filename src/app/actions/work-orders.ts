"use server";

import { getTenantDb } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { getAuthenticatedUser } from "@/lib/services/auth.service";
import { WorkOrderService } from "@/lib/services/work-order.service";
import { WorkOrderStatus, AssetStatus } from "@prisma/client";
import { createWorkOrderSchema, updateWorkOrderSchema, completeWorkOrderSchema } from "@/lib/validation/schemas";
import { assertRateLimit } from "@/lib/rate-limit";

function safeRevalidatePath(path: string) {
  try {
    revalidatePath(path);
  } catch {
    // Gracefully handle execution in unit tests or background contexts
  }
}

export async function createWorkOrder(formData: FormData) {
  const user = await getAuthenticatedUser();
  if (user.role === "REQUESTER") {
    throw new Error("Requesters are not permitted to create work orders directly. Please submit a maintenance request.");
  }

  const orgId = user.tenantId;
  await assertRateLimit(`wo-create:${orgId}:${user.id}`, 30, 60);

  const rawTechnicianId = formData.get("technicianId") as string | null;
  const rawStatus = (formData.get("status") as string | null) || (rawTechnicianId && rawTechnicianId !== "unassigned" ? "ASSIGNED" : "OPEN");

  const validated = createWorkOrderSchema.parse({
    title: formData.get("title"),
    description: formData.get("description"),
    assetId: formData.get("assetId"),
    technicianId: rawTechnicianId === "unassigned" ? null : rawTechnicianId,
    priority: formData.get("priority") || "MEDIUM",
    maintenanceType: formData.get("maintenanceType") || "CORRECTIVE",
    dueDate: formData.get("dueDate") || null,
    status: rawStatus,
    holdReason: formData.get("holdReason") || null,
    actualCost: formData.get("actualCost") || null,
    laborHours: formData.get("laborHours") || null,
    completionNotes: formData.get("completionNotes") || null,
    completedAt: formData.get("completedAt") || null,
  });

  const { title, assetId, priority, description, maintenanceType, technicianId, dueDate, status, holdReason, actualCost, laborHours, completionNotes, completedAt } = validated;

  const db = getTenantDb(orgId);

  // SEC-02: Strictly validate that asset belongs to the active tenant workspace
  const asset = await db.asset.findFirst({
    where: { id: assetId, tenantId: orgId },
    select: { id: true },
  });
  if (!asset) {
    throw new Error("Asset not found or does not belong to this organization.");
  }

  // SEC-02 & RBAC-02: Strictly validate that technician belongs to the active tenant workspace
  if (technicianId) {
    if (user.role === "TECHNICIAN" && technicianId !== user.id) {
      throw new Error("Technicians cannot assign work orders to other users.");
    }
    const technician = await db.user.findFirst({
      where: { id: technicianId, tenantId: orgId },
      select: { id: true },
    });
    if (!technician) {
      throw new Error("Technician not found or does not belong to this organization.");
    }
  }
  
  const workOrderNumber = `WO-${Math.floor(100000 + Math.random() * 900000)}`;

  let notes: string | null = null;
  if (status === "ON_HOLD" && holdReason) {
    notes = `[Hold Reason: ${holdReason}]`;
  } else if (status === "COMPLETED") {
    const parts: string[] = [];
    if (completionNotes) parts.push(`[Completion Notes: ${completionNotes}]`);
    if (laborHours) parts.push(`[Labor: ${laborHours} hrs]`);
    if (parts.length > 0) notes = parts.join(" ");
  }

  const finalCompletedAt = status === "COMPLETED" ? (completedAt || new Date()) : null;

  const runTx = typeof db.$transaction === "function" ? (fn: (tx: any) => Promise<any>) => db.$transaction(fn) : (fn: (tx: any) => Promise<any>) => fn(db);

  const created = await runTx(async (tx: any) => {
    const wo = await tx.workOrder.create({
      data: {
        tenant: { connect: { id: orgId } },
        workOrderNumber,
        title: title.trim(),
        description: description || "",
        asset: { connect: { id: asset.id } },
        priority: priority || "MEDIUM",
        maintenanceType,
        technician: technicianId ? { connect: { id: technicianId } } : undefined,
        dueDate,
        status: status as WorkOrderStatus,
        completedAt: finalCompletedAt,
        actualCost: actualCost ?? null,
        notes,
      },
    });

    if (status === "COMPLETED" && tx.maintenanceRecord?.create) {
      await tx.maintenanceRecord.create({
        data: {
          tenantId: orgId,
          assetId: asset.id,
          workOrderId: wo.id,
          maintenanceType,
          description: title.trim(),
          technicianId: technicianId || user.id,
          cost: actualCost ?? undefined,
          notes: notes || undefined,
        },
      });
    }

    if (tx.auditLog?.create) {
      await tx.auditLog.create({
        data: {
          tenantId: orgId,
          userId: user.id,
          action: "CREATE",
          entity: "WORK_ORDER",
          entityId: wo.id,
          newValue: JSON.stringify({
            workOrderNumber: wo.workOrderNumber,
            title: wo.title,
            status: wo.status,
            priority: wo.priority,
          }),
        },
      });
    }

    return wo;
  });

  safeRevalidatePath(`/work-orders`);
  safeRevalidatePath(`/planner`);
  return { success: true, workOrderId: created.id, workOrderNumber: created.workOrderNumber };
}

export async function updateWorkOrder(
  workOrderIdOrFormData: string | FormData,
  maybeFormData?: FormData
) {
  const user = await getAuthenticatedUser();
  if (user.role === "REQUESTER") {
    throw new Error("Requesters are not permitted to modify work orders.");
  }

  const orgId = user.tenantId;
  await assertRateLimit(`wo-update:${orgId}:${user.id}`, 30, 60);

  let rawWorkOrderId: string | null = null;
  let formData: FormData | null = null;

  if (typeof workOrderIdOrFormData === "string") {
    rawWorkOrderId = workOrderIdOrFormData;
    formData = maybeFormData || null;
  } else {
    formData = workOrderIdOrFormData;
    rawWorkOrderId = (formData.get("workOrderId") as string) || null;
  }

  if (!formData) {
    throw new Error("Form data is required to update a work order.");
  }
  if (!rawWorkOrderId) {
    throw new Error("Work order ID is required.");
  }

  const rawTechnicianId = formData.get("technicianId") as string | null;

  const validated = updateWorkOrderSchema.parse({
    workOrderId: rawWorkOrderId,
    title: formData.get("title"),
    description: formData.get("description"),
    assetId: formData.get("assetId"),
    technicianId: rawTechnicianId === "unassigned" ? null : rawTechnicianId,
    priority: formData.get("priority") || "MEDIUM",
    maintenanceType: formData.get("maintenanceType") || "CORRECTIVE",
    status: formData.get("status") || "OPEN",
    dueDate: formData.get("dueDate") || null,
    holdReason: formData.get("holdReason") || null,
    actualCost: formData.get("actualCost") || null,
    laborHours: formData.get("laborHours") || null,
    completionNotes: formData.get("completionNotes") || null,
    completedAt: formData.get("completedAt") || null,
  });

  const updated = await WorkOrderService.updateWorkOrder(
    orgId,
    validated.workOrderId,
    {
      title: validated.title,
      description: validated.description,
      assetId: validated.assetId,
      technicianId: validated.technicianId,
      priority: validated.priority as any,
      maintenanceType: validated.maintenanceType as any,
      status: validated.status as any,
      dueDate: validated.dueDate,
      holdReason: validated.holdReason,
      actualCost: validated.actualCost,
      laborHours: validated.laborHours,
      completionNotes: validated.completionNotes,
      completedAt: validated.completedAt,
    },
    user.id
  );

  safeRevalidatePath(`/work-orders`);
  safeRevalidatePath(`/work-orders/${validated.workOrderId}`);
  safeRevalidatePath(`/planner`);
  return { success: true, workOrder: updated };
}

export async function updateWorkOrderStatus(workOrderId: string, status: WorkOrderStatus) {
  const user = await getAuthenticatedUser();
  await assertRateLimit(`wo-status:${user.tenantId}:${user.id}`, 60, 60);

  await WorkOrderService.updateWorkOrderStatus(workOrderId, status);
  safeRevalidatePath(`/work-orders`);
  safeRevalidatePath(`/work-orders/${workOrderId}`);
}

export async function assignWorkOrder(workOrderId: string, technicianId: string) {
  const user = await getAuthenticatedUser();
  await assertRateLimit(`wo-assign:${user.tenantId}:${user.id}`, 30, 60);

  await WorkOrderService.assignWorkOrder(workOrderId, technicianId);
  safeRevalidatePath(`/work-orders`);
  safeRevalidatePath(`/work-orders/${workOrderId}`);
}

export async function unassignWorkOrder(workOrderId: string) {
  const user = await getAuthenticatedUser();
  await assertRateLimit(`wo-unassign:${user.tenantId}:${user.id}`, 30, 60);

  await WorkOrderService.unassignWorkOrder(workOrderId);
  safeRevalidatePath(`/work-orders`);
  safeRevalidatePath(`/work-orders/${workOrderId}`);
}

export async function rescheduleWorkOrder(workOrderId: string, newDateStr: string | null) {
  const user = await getAuthenticatedUser();
  await assertRateLimit(`wo-reschedule:${user.tenantId}:${user.id}`, 30, 60);

  const newDate = newDateStr ? new Date(newDateStr) : null;
  await WorkOrderService.rescheduleWorkOrder(workOrderId, newDate);
  safeRevalidatePath(`/planner`);
  safeRevalidatePath(`/work-orders`);
  safeRevalidatePath(`/work-orders/${workOrderId}`);
}

export async function completeWorkOrder(data: {
  workOrderId: string;
  notes?: string;
  actualCost?: number;
  resultingAssetStatus?: AssetStatus;
  partsUsed?: { inventoryItemId: string; quantity: number; unitCost: number }[];
}) {
  const user = await getAuthenticatedUser();
  await assertRateLimit(`wo-complete:${user.tenantId}:${user.id}`, 30, 60);

  const validated = completeWorkOrderSchema.parse(data);
  await WorkOrderService.completeWorkOrder({
    ...data,
    workOrderId: validated.workOrderId,
    notes: validated.notes || undefined,
    actualCost: validated.actualCost,
  });
  safeRevalidatePath(`/work-orders`);
  safeRevalidatePath(`/work-orders/${data.workOrderId}`);
}
