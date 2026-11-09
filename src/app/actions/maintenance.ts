"use server";

import { revalidatePath } from "next/cache";
import { MaintenancePlanService } from "@/lib/services/maintenance-plan.service";
import {
  createMaintenancePlanSchema,
  toggleMaintenancePlanSchema,
  generateWorkOrderFromPlanSchema,
} from "@/lib/validation/schemas";
import { getAuthenticatedUser } from "@/lib/services/auth.service";
import { assertRateLimit } from "@/lib/rate-limit";

export async function createMaintenancePlanAction(formData: FormData) {
  const user = await getAuthenticatedUser();
  await assertRateLimit(`maint-plan-create:${user.tenantId}:${user.id}`, 20, 60);

  const validated = createMaintenancePlanSchema.parse({
    assetId: formData.get("assetId"),
    title: formData.get("title"),
    frequencyDays: formData.get("frequencyDays"),
    nextDueDate: formData.get("nextDueDate"),
    maintenanceType: formData.get("maintenanceType") || "PREVENTIVE",
  });

  const plan = await MaintenancePlanService.createMaintenancePlan({
    assetId: validated.assetId,
    title: validated.title,
    frequencyDays: validated.frequencyDays,
    nextDueDate: validated.nextDueDate,
    maintenanceType: validated.maintenanceType,
  });

  revalidatePath("/maintenance");
  revalidatePath("/dashboard");
  revalidatePath("/assets");
  return { success: true, planId: plan.id };
}

export async function toggleMaintenancePlanAction(planId: string, isActive: boolean) {
  const user = await getAuthenticatedUser();
  await assertRateLimit(`maint-plan-toggle:${user.tenantId}:${user.id}`, 30, 60);

  const validated = toggleMaintenancePlanSchema.parse({
    planId,
    isActive,
  });

  await MaintenancePlanService.togglePlanStatus(validated.planId, validated.isActive);

  revalidatePath("/maintenance");
  revalidatePath("/dashboard");
  return { success: true, isActive: validated.isActive };
}

export async function generateWorkOrderFromPlanAction(formData: FormData) {
  const user = await getAuthenticatedUser();
  await assertRateLimit(`maint-plan-generate:${user.tenantId}:${user.id}`, 20, 60);

  const technicianIdRaw = formData.get("technicianId") as string | null;
  const technicianId = technicianIdRaw && technicianIdRaw !== "unassigned" ? technicianIdRaw : null;

  const validated = generateWorkOrderFromPlanSchema.parse({
    planId: formData.get("planId"),
    technicianId,
  });

  const workOrder = await MaintenancePlanService.generateWorkOrderFromPlan(
    validated.planId,
    validated.technicianId || null
  );

  revalidatePath("/maintenance");
  revalidatePath("/work-orders");
  revalidatePath("/planner");
  revalidatePath("/dashboard");

  return { success: true, workOrderId: workOrder.id, workOrderNumber: workOrder.workOrderNumber };
}
