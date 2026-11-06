"use server";

import { revalidatePath } from "next/cache";
import { InventoryService } from "@/lib/services/inventory.service";
import { TransactionType } from "@prisma/client";

export async function createInventoryItemAction(formData: FormData) {
  const partNumber = formData.get("partNumber") as string;
  const name = formData.get("name") as string;
  const category = formData.get("category") as string | null;
  const quantityStr = formData.get("quantity") as string | null;
  const minimumQuantityStr = formData.get("minimumQuantity") as string | null;
  const unitCostStr = formData.get("unitCost") as string | null;
  const supplier = formData.get("supplier") as string | null;
  const storageLocation = formData.get("storageLocation") as string | null;

  if (!partNumber?.trim() || !name?.trim()) {
    throw new Error("Part number and name are required.");
  }

  const quantity = quantityStr ? parseFloat(quantityStr) : 0;
  const minimumQuantity = minimumQuantityStr ? parseFloat(minimumQuantityStr) : 0;
  const unitCost = unitCostStr ? parseFloat(unitCostStr) : undefined;

  const item = await InventoryService.createInventoryItem({
    partNumber,
    name,
    category: category || undefined,
    quantity,
    minimumQuantity,
    unitCost,
    supplier: supplier || undefined,
    storageLocation: storageLocation || undefined,
  });

  revalidatePath("/inventory");
  revalidatePath("/dashboard");
  return { success: true, itemId: item.id };
}

export async function adjustStockAction(formData: FormData) {
  const inventoryItemId = formData.get("inventoryItemId") as string;
  const quantityChangeStr = formData.get("quantityChange") as string;
  const transactionType = formData.get("transactionType") as TransactionType;
  const notes = formData.get("notes") as string | null;

  if (!inventoryItemId || !quantityChangeStr || !transactionType) {
    throw new Error("Missing required parameters for stock adjustment.");
  }

  const quantityChange = parseFloat(quantityChangeStr);
  if (isNaN(quantityChange)) {
    throw new Error("Invalid quantity adjustment value.");
  }

  const updatedItem = await InventoryService.adjustStock({
    inventoryItemId,
    quantityChange,
    transactionType,
    notes: notes || undefined,
  });

  revalidatePath("/inventory");
  revalidatePath("/dashboard");
  return { success: true, newQuantity: updatedItem.quantity };
}

