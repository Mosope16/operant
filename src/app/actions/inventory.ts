"use server";

import { revalidatePath } from "next/cache";
import { InventoryService } from "@/lib/services/inventory.service";
import { createInventoryItemSchema, adjustStockSchema } from "@/lib/validation/schemas";
import { getAuthenticatedUser } from "@/lib/services/auth.service";
import { assertRateLimit } from "@/lib/rate-limit";

export async function createInventoryItemAction(formData: FormData) {
  const user = await getAuthenticatedUser();
  await assertRateLimit(`inv-create:${user.tenantId}:${user.id}`, 30, 60);

  const rawData = {
    partNumber: formData.get("partNumber"),
    name: formData.get("name"),
    category: formData.get("category"),
    quantity: formData.get("quantity") || 0,
    minimumQuantity: formData.get("minimumQuantity") || 0,
    unitCost: formData.get("unitCost"),
    supplier: formData.get("supplier"),
    storageLocation: formData.get("storageLocation"),
  };

  const validated = createInventoryItemSchema.parse(rawData);

  const item = await InventoryService.createInventoryItem({
    partNumber: validated.partNumber,
    name: validated.name,
    category: validated.category || undefined,
    quantity: validated.quantity,
    minimumQuantity: validated.minimumQuantity,
    unitCost: validated.unitCost ?? undefined,
    supplier: validated.supplier || undefined,
    storageLocation: validated.storageLocation || undefined,
  });

  try {
    revalidatePath("/inventory");
    revalidatePath("/dashboard");
  } catch {
    // Invariant guard for tests
  }
  return { success: true, itemId: item.id };
}

export async function adjustStockAction(formData: FormData) {
  const user = await getAuthenticatedUser();
  await assertRateLimit(`inv-adjust:${user.tenantId}:${user.id}`, 60, 60);

  const rawData = {
    inventoryItemId: formData.get("inventoryItemId"),
    quantityChange: formData.get("quantityChange"),
    transactionType: formData.get("transactionType"),
    notes: formData.get("notes"),
  };

  const validated = adjustStockSchema.parse(rawData);

  const updatedItem = await InventoryService.adjustStock({
    inventoryItemId: validated.inventoryItemId,
    quantityChange: validated.quantityChange,
    transactionType: validated.transactionType as any,
    notes: validated.notes || undefined,
  });

  try {
    revalidatePath("/inventory");
    revalidatePath("/dashboard");
  } catch {
    // Invariant guard for tests
  }
  return { success: true, newQuantity: updatedItem.quantity };
}
