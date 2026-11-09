"use server";

import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth/session";
import { revalidatePath } from "next/cache";
import { toggleChecklistSchema } from "@/lib/validation/schemas";
import { assertRateLimit } from "@/lib/rate-limit";

function safeRevalidatePath(path: string) {
  try {
    revalidatePath(path);
  } catch {
    // Gracefully handle test environments
  }
}

/**
 * Toggles a work order checklist item's completion status.
 * Requires an authenticated user in the active tenant workspace.
 * Scoped strictly through the parent work order and tenant.
 */
export async function toggleChecklistItem(itemId: string, isCompleted: boolean) {
  const validated = toggleChecklistSchema.parse({ itemId, isCompleted });

  const user = await getSessionUser();
  if (!user || user.status !== "ACTIVE") {
    throw new Error("Unauthorized: Active session required.");
  }

  await assertRateLimit(`chk-toggle:${user.tenantId}:${user.id}`, 60, 60);

  // Authorization: Requesters cannot execute work orders or modify checklists
  if (user.role === "REQUESTER") {
    throw new Error("Forbidden: Requesters are not permitted to modify work order checklists.");
  }

  // SEC-03: Scope lookup through parent work order and active tenant
  const item = await prisma.workOrderChecklistItem.findFirst({
    where: {
      id: validated.itemId,
      workOrder: {
        tenantId: user.tenantId,
      },
    },
    include: {
      workOrder: {
        select: {
          id: true,
          status: true,
          technicianId: true,
          tenantId: true,
        },
      },
    },
  });

  if (!item) {
    throw new Error("Checklist item not found or unauthorized.");
  }

  // NEW-SEC-02: Work order state validation — disallow modifications on completed or cancelled work orders
  if (item.workOrder.status === "COMPLETED" || item.workOrder.status === "CANCELLED") {
    throw new Error(`Cannot modify checklist items on a work order that is ${item.workOrder.status.toLowerCase()}.`);
  }

  // NEW-SEC-02: Technician role restriction — technicians can only modify checklists on work orders assigned to them
  if (user.role === "TECHNICIAN" && item.workOrder.technicianId !== user.id) {
    throw new Error("Forbidden: Technicians can only modify checklist items on work orders assigned to them.");
  }

  const updated = await prisma.workOrderChecklistItem.update({
    where: { id: validated.itemId },
    data: {
      isCompleted: validated.isCompleted,
      completedAt: validated.isCompleted ? new Date() : null,
    },
    select: {
      workOrderId: true,
    },
  });

  // Revalidate the work order page
  safeRevalidatePath(`/work-orders/${updated.workOrderId}`);
  safeRevalidatePath('/work-orders');
  return { success: true };
}
