"use server";

import { revalidatePath } from "next/cache";
import { MaintenancePlanService } from "@/lib/services/maintenance-plan.service";

export async function createMaintenancePlanAction(formData: FormData) {
  const assetId = formData.get("assetId") as string;
  const title = formData.get("title") as string;
  const frequencyDaysStr = formData.get("frequencyDays") as string;
  const nextDueDateStr = formData.get("nextDueDate") as string;

  if (!assetId || !title?.trim() || !frequencyDaysStr || !nextDueDateStr) {
    throw new Error("Asset, title, recurring cycle, and next due date are required.");
  }

  const frequencyDays = parseInt(frequencyDaysStr, 10);
  const nextDueDate = new Date(nextDueDateStr);

  const plan = await MaintenancePlanService.createMaintenancePlan({
    assetId,
    title: title.trim(),
    frequencyDays,
    nextDueDate,
  });

  revalidatePath("/maintenance");
  revalidatePath("/dashboard");
  revalidatePath("/assets");
  return { success: true, planId: plan.id };
}

export async function toggleMaintenancePlanAction(planId: string, isActive: boolean) {
  if (!planId) throw new Error("Plan ID is required.");

  await MaintenancePlanService.togglePlanStatus(planId, isActive);

  revalidatePath("/maintenance");
  revalidatePath("/dashboard");
  return { success: true, isActive };
}

export async function generateWorkOrderFromPlanAction(formData: FormData) {
  const planId = formData.get("planId") as string;
  const technicianIdRaw = formData.get("technicianId") as string | null;
  const technicianId = technicianIdRaw && technicianIdRaw !== "unassigned" ? technicianIdRaw : null;

  if (!planId) throw new Error("Plan ID is required.");

  const workOrder = await MaintenancePlanService.generateWorkOrderFromPlan(planId, technicianId);

  revalidatePath("/maintenance");
  revalidatePath("/work-orders");
  revalidatePath("/planner");
  revalidatePath("/dashboard");

  return { success: true, workOrderId: workOrder.id, workOrderNumber: workOrder.workOrderNumber };
}

