import { getTenantContext } from "./tenant.service";
import { serializeDecimals } from "@/lib/serialization";

export class ReportsService {
  /**
   * Generates comprehensive analytics and exportable datasets for the tenant.
   * PERF-01: Uses database-level aggregations and bounded projections rather than
   * dumping entire tables into V8 heap memory.
   */
  static async getComprehensiveReportData() {
    const { db, tenantId } = await getTenantContext();

    // 1. Asset Health Metrics via parallel count queries
    const [
      totalAssets,
      operationalAssets,
      underMaintenanceAssets,
      faultyAssets,
      criticalAssets,
      retiredAssets,
      categories,
    ] = await Promise.all([
      db.asset.count({ where: { tenantId } }),
      db.asset.count({ where: { tenantId, status: "OPERATIONAL" } }),
      db.asset.count({ where: { tenantId, status: "UNDER_MAINTENANCE" } }),
      db.asset.count({ where: { tenantId, status: "FAULTY" } }),
      db.asset.count({ where: { tenantId, status: "CRITICAL" } }),
      db.asset.count({ where: { tenantId, status: { in: ["RETIRED", "ARCHIVED"] } } }),
      db.assetCategory.findMany({
        where: { tenantId },
        select: {
          id: true,
          name: true,
          _count: { select: { assets: true } },
        },
      }),
    ]);

    const categoryDistribution: Record<string, number> = {};
    for (const c of categories) {
      categoryDistribution[c.name] = (c as any)._count?.assets ?? 0;
    }

    // 2. Work Order Metrics via parallel count queries
    const [
      totalWorkOrders,
      completedWorkOrders,
      activeWorkOrders,
      cancelledWorkOrders,
    ] = await Promise.all([
      db.workOrder.count({ where: { tenantId } }),
      db.workOrder.count({ where: { tenantId, status: "COMPLETED" } }),
      db.workOrder.count({
        where: {
          tenantId,
          status: { in: ["OPEN", "ASSIGNED", "IN_PROGRESS", "ON_HOLD"] },
        },
      }),
      db.workOrder.count({ where: { tenantId, status: "CANCELLED" } }),
    ]);

    const completionRate =
      totalWorkOrders > 0 ? Math.round((completedWorkOrders / totalWorkOrders) * 100) : 0;

    // 3. Maintenance Expenditure Metrics (queried efficiently with lean projection)
    const completedOrdersWithCost = await db.workOrder.findMany({
      where: {
        tenantId,
        actualCost: { not: null },
      },
      select: {
        actualCost: true,
        asset: {
          select: { categoryId: true },
        },
      },
      take: 2000,
    });

    let totalExpenditure = 0;
    const costByCategory: Record<string, number> = {};
    for (const wo of completedOrdersWithCost) {
      if (wo.actualCost) {
        const cost = Number(wo.actualCost);
        totalExpenditure += cost;
        const catName = categories.find((c) => c.id === wo.asset?.categoryId)?.name || "General";
        costByCategory[catName] = (costByCategory[catName] || 0) + cost;
      }
    }

    // 4. Inventory Metrics (queried with lean numerical fields)
    const inventorySummary = await db.inventoryItem.findMany({
      where: { tenantId },
      select: {
        quantity: true,
        minimumQuantity: true,
        unitCost: true,
      },
      take: 2000,
    });

    const totalSkus = inventorySummary.length;
    let totalInventoryValuation = 0;
    let lowStockCount = 0;
    for (const i of inventorySummary) {
      if (i.unitCost) {
        totalInventoryValuation += i.quantity * Number(i.unitCost);
      }
      if (i.quantity <= i.minimumQuantity) {
        lowStockCount++;
      }
    }

    // 5. CSV-Ready Datasets (bounded with explicit take: 500)
    const [assets, workOrders, maintenanceRecords, inventoryItems] = await Promise.all([
      db.asset.findMany({
        where: { tenantId },
        select: {
          assetCode: true,
          name: true,
          status: true,
          condition: true,
          manufacturer: true,
          model: true,
          serialNumber: true,
          purchaseCost: true,
          purchaseDate: true,
          warrantyExpiry: true,
          category: { select: { name: true } },
          location: { select: { name: true } },
          department: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 500,
      }),
      db.workOrder.findMany({
        where: { tenantId },
        select: {
          workOrderNumber: true,
          title: true,
          maintenanceType: true,
          priority: true,
          status: true,
          actualCost: true,
          dueDate: true,
          completedAt: true,
          createdAt: true,
          asset: { select: { assetCode: true, name: true } },
          technician: { select: { firstName: true, lastName: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 500,
      }),
      db.maintenanceRecord.findMany({
        where: { tenantId },
        select: {
          performedAt: true,
          maintenanceType: true,
          description: true,
          cost: true,
          notes: true,
          asset: { select: { assetCode: true, name: true } },
          technician: { select: { firstName: true, lastName: true } },
        },
        orderBy: { performedAt: "desc" },
        take: 500,
      }),
      db.inventoryItem.findMany({
        where: { tenantId },
        select: {
          partNumber: true,
          name: true,
          category: true,
          quantity: true,
          minimumQuantity: true,
          unitCost: true,
          supplier: true,
          storageLocation: true,
        },
        orderBy: { name: "asc" },
        take: 500,
      }),
    ]);

    const assetsCsvData = assets.map((a) => ({
      "Asset Code": a.assetCode,
      "Asset Name": a.name,
      Category: a.category?.name || "Unassigned",
      Status: a.status,
      Condition: a.condition || "Unknown",
      Location: a.location?.name || "Unassigned",
      Department: a.department?.name || "Unassigned",
      Manufacturer: a.manufacturer || "",
      Model: a.model || "",
      "Serial Number": a.serialNumber || "",
      "Purchase Cost ($)": a.purchaseCost ? Number(a.purchaseCost) : 0,
      "Purchase Date": a.purchaseDate ? new Date(a.purchaseDate).toISOString().split("T")[0] : "",
      "Warranty Expiry": a.warrantyExpiry ? new Date(a.warrantyExpiry).toISOString().split("T")[0] : "",
    }));

    const workOrdersCsvData = workOrders.map((w) => ({
      "Work Order #": w.workOrderNumber,
      Title: w.title,
      "Asset Code": w.asset?.assetCode || "",
      "Asset Name": w.asset?.name || "",
      Type: w.maintenanceType,
      Priority: w.priority,
      Status: w.status,
      Technician: w.technician ? `${w.technician.firstName || ""} ${w.technician.lastName || ""}`.trim() : "Unassigned",
      "Actual Cost ($)": w.actualCost ? Number(w.actualCost) : 0,
      "Due Date": w.dueDate ? new Date(w.dueDate).toISOString().split("T")[0] : "",
      "Completed At": w.completedAt ? new Date(w.completedAt).toISOString().split("T")[0] : "",
      "Created At": new Date(w.createdAt).toISOString().split("T")[0],
    }));

    const maintenanceRecordsCsvData = maintenanceRecords.map((m) => ({
      Date: new Date(m.performedAt).toISOString().split("T")[0],
      "Asset Code": m.asset?.assetCode || "",
      "Asset Name": m.asset?.name || "",
      Type: m.maintenanceType,
      Description: m.description,
      Technician: m.technician ? `${m.technician.firstName || ""} ${m.technician.lastName || ""}`.trim() : "Unknown",
      "Cost ($)": m.cost ? Number(m.cost) : 0,
      Notes: m.notes || "",
    }));

    const inventoryCsvData = inventoryItems.map((i) => ({
      "Part Number / SKU": i.partNumber,
      "Part Name": i.name,
      Category: i.category || "General",
      "Quantity on Hand": i.quantity,
      "Minimum Alert Quantity": i.minimumQuantity,
      "Unit Cost ($)": i.unitCost ? Number(i.unitCost) : 0,
      "Total Stock Value ($)": i.unitCost ? Math.round(i.quantity * Number(i.unitCost) * 100) / 100 : 0,
      Supplier: i.supplier || "",
      "Storage Location": i.storageLocation || "",
    }));

    return serializeDecimals({
      metrics: {
        totalAssets,
        operationalAssets,
        underMaintenanceAssets,
        faultyAssets,
        criticalAssets,
        retiredAssets,
        operationalRate: totalAssets > 0 ? Math.round((operationalAssets / totalAssets) * 100) : 100,

        totalWorkOrders,
        completedWorkOrders,
        activeWorkOrders,
        cancelledWorkOrders,
        completionRate,

        totalExpenditure: Math.round(totalExpenditure * 100) / 100,
        averageWorkOrderCost:
          completedWorkOrders > 0 ? Math.round((totalExpenditure / completedWorkOrders) * 100) / 100 : 0,

        totalInventoryValuation: Math.round(totalInventoryValuation * 100) / 100,
        totalSkus: inventoryItems.length,
        lowStockCount,
      },
      categoryDistribution,
      costByCategory,
      exportDatasets: {
        assets: assetsCsvData,
        workOrders: workOrdersCsvData,
        maintenanceRecords: maintenanceRecordsCsvData,
        inventory: inventoryCsvData,
      },
    });
  }
}

