import { getTenantContext, requirePermission } from "./tenant.service";
import { InventoryItem, TransactionType } from "@prisma/client";

export class InventoryService {
  /**
   * Adjusts stock level and creates a transaction record.
   */
  static async adjustStock(data: {
    inventoryItemId: string;
    quantityChange: number; // Positive for receipt, negative for removal
    transactionType: TransactionType;
    notes?: string;
  }): Promise<InventoryItem> {
    const { db, user, tenantId } = await getTenantContext();
    requirePermission(user, ["ADMIN", "MANAGER", "TECHNICIAN"]);

    const item = await db.inventoryItem.findUnique({
      where: { id: data.inventoryItemId },
    });

    if (!item || item.tenantId !== tenantId) {
      throw new Error("Inventory item not found");
    }

    return await db.$transaction(async (tx) => {
      // 1. Update quantity
      const updatedItem = await tx.inventoryItem.update({
        where: { id: item.id },
        data: {
          quantity: { increment: data.quantityChange },
        },
      });

      // 2. Create transaction record
      await tx.inventoryTransaction.create({
        data: {
          tenantId,
          inventoryItemId: item.id,
          transactionType: data.transactionType,
          quantity: data.quantityChange,
          referenceType: "MANUAL_ADJUSTMENT",
          userId: user.id,
          notes: data.notes,
        },
      });

      // 3. Create Audit Log
      await tx.auditLog.create({
        data: {
          tenantId,
          userId: user.id,
          action: "ADJUST_STOCK",
          entity: "INVENTORY_ITEM",
          entityId: item.id,
          previousValue: JSON.stringify({ quantity: item.quantity }),
          newValue: JSON.stringify({ quantity: updatedItem.quantity }),
        },
      });

      return updatedItem;
    });
  }
}
