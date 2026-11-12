import { getTenantContext, requirePermission } from "./tenant.service";
import { InventoryItem, TransactionType, Prisma } from "@prisma/client";
import { serializeDecimals } from "@/lib/serialization";

export interface InventoryFilters {
  category?: string;
  lowStockOnly?: boolean;
  search?: string;
  limit?: number;
  page?: number;
}

export class InventoryService {
  /**
   * Fetch inventory items with tenant isolation and optional filtering.
   */
  static async getInventoryItems(filters?: InventoryFilters) {
    const { db, tenantId } = await getTenantContext();

    const limit = filters?.limit || 100;
    const page = filters?.page || 1;
    const skip = (page - 1) * limit;

    const whereClause: any = { tenantId };

    if (filters?.category && filters.category !== "ALL") {
      whereClause.category = filters.category;
    }

    if (filters?.search) {
      whereClause.OR = [
        { name: { contains: filters.search, mode: "insensitive" } },
        { partNumber: { contains: filters.search, mode: "insensitive" } },
        { supplier: { contains: filters.search, mode: "insensitive" } },
        { storageLocation: { contains: filters.search, mode: "insensitive" } },
      ];
    }

    const [items, total] = await Promise.all([
      db.inventoryItem.findMany({
        where: whereClause,
        include: {
          _count: {
            select: {
              transactions: true,
              workOrderParts: true,
            },
          },
        },
        orderBy: [{ quantity: "asc" }, { name: "asc" }],
        take: limit,
        skip,
      }),
      db.inventoryItem.count({ where: whereClause }),
    ]);

    let filteredItems = items.map((item) => {
      const isLowStock = item.quantity <= item.minimumQuantity && item.quantity > 0;
      const isOutOfStock = item.quantity <= 0;
      return {
        ...item,
        isLowStock,
        isOutOfStock,
      };
    });

    if (filters?.lowStockOnly) {
      filteredItems = filteredItems.filter((i) => i.isLowStock || i.isOutOfStock);
    }

    return {
      items: serializeDecimals(filteredItems),
      total: filters?.lowStockOnly ? filteredItems.length : total,
      page,
      limit,
    };
  }

  /**
   * Calculates inventory statistics in-memory from a list of items.
   */
  static calculateStatsFromItems(
    items: Array<{ quantity: number; minimumQuantity: number; unitCost?: any }>
  ) {
    let totalQuantity = 0;
    let totalValuation = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;

    for (const item of items) {
      totalQuantity += item.quantity;
      if (item.unitCost) {
        totalValuation += item.quantity * Number(item.unitCost);
      }
      if (item.quantity <= 0) {
        outOfStockCount++;
      } else if (item.quantity <= item.minimumQuantity) {
        lowStockCount++;
      }
    }

    return {
      totalItems: items.length,
      totalQuantity,
      totalValuation: Math.round(totalValuation * 100) / 100,
      lowStockCount,
      outOfStockCount,
      healthyCount: items.length - (lowStockCount + outOfStockCount),
    };
  }

  /**
   * Inventory summary stats: Total parts, Low stock alerts, Out of stock count, Total inventory value.
   * If `prefetchedItems` is provided, computes stats in-memory without a redundant database query.
   */
  static async getInventoryStats(
    prefetchedItems?: Array<{ quantity: number; minimumQuantity: number; unitCost?: any }>
  ) {
    if (prefetchedItems && Array.isArray(prefetchedItems)) {
      return this.calculateStatsFromItems(prefetchedItems);
    }

    const { db, tenantId } = await getTenantContext();

    const items = await db.inventoryItem.findMany({
      where: { tenantId },
      select: {
        id: true,
        quantity: true,
        minimumQuantity: true,
        unitCost: true,
      },
    });

    return this.calculateStatsFromItems(items);
  }

  /**
   * Fetch single item with recent transactions and work orders
   */
  static async getInventoryItemById(id: string) {
    const { db, tenantId } = await getTenantContext();

    const item = await db.inventoryItem.findFirst({
      where: { id, tenantId },
      include: {
        transactions: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
          take: 20,
        },
        workOrderParts: {
          include: {
            workOrder: {
              select: {
                id: true,
                workOrderNumber: true,
                title: true,
                status: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
          take: 20,
        },
      },
    });

    if (!item || item.tenantId !== tenantId) {
      throw new Error("Inventory item not found.");
    }

    return serializeDecimals(item);
  }

  /**
   * Register a new spare part in the catalogue.
   * Restricted to Manager, Admin, Owner.
   */
  static async createInventoryItem(data: {
    partNumber: string;
    name: string;
    category?: string;
    quantity?: number;
    minimumQuantity?: number;
    unitCost?: number;
    supplier?: string;
    storageLocation?: string;
  }): Promise<InventoryItem> {
    const { db, user, tenantId } = await getTenantContext();
    requirePermission(user, ["OWNER", "ADMIN", "MANAGER"]);

    if (!data.partNumber?.trim() || !data.name?.trim()) {
      throw new Error("Part number and part name are required.");
    }

    const cleanPartNumber = data.partNumber.trim().toUpperCase();

    // Check duplicate SKU/Part number
    const existing = await db.inventoryItem.findFirst({
      where: { tenantId, partNumber: cleanPartNumber },
    });

    if (existing) {
      throw new Error(`Part number "${cleanPartNumber}" already exists in your workspace.`);
    }

    const initialQuantity = Number(data.quantity) || 0;
    const minQty = Number(data.minimumQuantity) || 0;
    if (initialQuantity < 0) {
      throw new Error("Initial inventory quantity cannot be negative.");
    }
    if (minQty < 0) {
      throw new Error("Minimum quantity cannot be negative.");
    }
    const cost = data.unitCost !== undefined && data.unitCost !== null ? new Prisma.Decimal(data.unitCost) : null;

    return await db.$transaction(async (tx) => {
      const item = await tx.inventoryItem.create({
        data: {
          tenantId,
          partNumber: cleanPartNumber,
          name: data.name.trim(),
          category: data.category?.trim() || null,
          quantity: initialQuantity,
          minimumQuantity: minQty,
          unitCost: cost,
          supplier: data.supplier?.trim() || null,
          storageLocation: data.storageLocation?.trim() || null,
        },
      });

      // If initial stock was entered, log transaction
      if (initialQuantity > 0) {
        await tx.inventoryTransaction.create({
          data: {
            tenantId,
            inventoryItemId: item.id,
            transactionType: "PART_ADDED",
            quantity: initialQuantity,
            referenceType: "INITIAL_STOCK",
            userId: user.id,
            notes: "Initial inventory setup count.",
          },
        });
      }

      await tx.auditLog.create({
        data: {
          tenantId,
          userId: user.id,
          action: "CREATE_INVENTORY_ITEM",
          entity: "INVENTORY_ITEM",
          entityId: item.id,
          newValue: JSON.stringify({
            partNumber: item.partNumber,
            name: item.name,
            quantity: item.quantity,
          }),
        },
      });

      return item;
    });
  }

  /**
   * Adjusts stock level and records an immutable transaction.
   * Can be performed by Technicians (consuming parts), Managers, Admins.
   */
  static async adjustStock(data: {
    inventoryItemId: string;
    quantityChange: number;
    transactionType: TransactionType;
    notes?: string;
  }): Promise<InventoryItem> {
    const { db, user, tenantId } = await getTenantContext();
    requirePermission(user, ["OWNER", "ADMIN", "MANAGER", "TECHNICIAN"]);

    const item = await db.inventoryItem.findFirst({
      where: { id: data.inventoryItemId, tenantId },
    });

    if (!item) {
      throw new Error("Inventory item not found.");
    }

    return await db.$transaction(async (tx) => {
      let updatedItem: InventoryItem;

      if (data.quantityChange < 0) {
        const deduction = Math.abs(data.quantityChange);
        // DATA-01: Atomic conditional update prevents concurrent race conditions and negative inventory
        const updateResult = await tx.inventoryItem.updateMany({
          where: {
            id: item.id,
            tenantId,
            quantity: { gte: deduction },
          },
          data: {
            quantity: { decrement: deduction },
          },
        });

        if (updateResult.count === 0) {
          throw new Error(`Insufficient stock. Current stock is insufficient to deduct ${deduction} units.`);
        }

        updatedItem = await tx.inventoryItem.findFirstOrThrow({
          where: { id: item.id, tenantId },
        });
      } else {
        updatedItem = await tx.inventoryItem.update({
          where: { id: item.id },
          data: {
            quantity: { increment: data.quantityChange },
          },
        });
      }

      await tx.inventoryTransaction.create({
        data: {
          tenantId,
          inventoryItemId: item.id,
          transactionType: data.transactionType,
          quantity: data.quantityChange,
          referenceType: "MANUAL_ADJUSTMENT",
          userId: user.id,
          notes: data.notes || null,
        },
      });

      await tx.auditLog.create({
        data: {
          tenantId,
          userId: user.id,
          action: "ADJUST_STOCK",
          entity: "INVENTORY_ITEM",
          entityId: item.id,
          previousValue: JSON.stringify({ quantity: item.quantity }),
          newValue: JSON.stringify({ quantity: updatedItem.quantity, change: data.quantityChange }),
        },
      });

      return updatedItem;
    });
  }

  /**
   * Fetch recent stock transactions across the entire tenant
   */
  static async getRecentTransactions(limit = 50) {
    const { db, tenantId } = await getTenantContext();

    const transactions = await db.inventoryTransaction.findMany({
      where: { tenantId },
      include: {
        inventoryItem: {
          select: {
            id: true,
            partNumber: true,
            name: true,
            category: true,
          },
        },
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    return serializeDecimals(transactions);
  }
}
