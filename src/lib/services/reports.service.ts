import { getTenantContext } from "./tenant.service";
import { serializeDecimals } from "@/lib/serialization";

export class ReportsService {
  /**
   * Generates comprehensive analytics and exportable datasets for the tenant.
   */
  static async getComprehensiveReportData() {
    const { db, tenantId } = await getTenantContext();

    const [
      assets,
      categories,
      workOrders,
      maintenanceRecords,
      inventoryItems,
    ] = await Promise.all([
      db.asset.findMany({
        where: { tenantId },
        include: {
          category: true,
          location: true,
          department: true,
        },
        orderBy: { createdAt: "desc" },
      }),
      db.assetCategory.findMany({
        where: { tenantId },
      }),
      db.workOrder.findMany({
        where: { tenantId },
        include: {
          asset: true,
          technician: true,
        },
        orderBy: { createdAt: "desc" },
      }),
      db.maintenanceRecord.findMany({
        where: { tenantId },
        include: {
          asset: true,
          technician: true,
        },
        orderBy: { performedAt: "desc" },
      }),
      db.inventoryItem.findMany({
        where: { tenantId },
        orderBy: { name: "asc" },
      }),
    ]);

    // 1. Asset Health Metrics
    const totalAssets = assets.length;
    const operationalAssets = assets.filter((a) => a.status === "OPERATIONAL").length;
    const underMaintenanceAssets = assets.filter((a) => a.status === "UNDER_MAINTENANCE").length;
    const faultyAssets = assets.filter((a) => a.status === "FAULTY").length;
    const criticalAssets = assets.filter((a) => a.status === "CRITICAL").length;
    const retiredAssets = assets.filter((a) => ["RETIRED", "ARCHIVED"].includes(a.status)).length;

    // Assets by Category
    const categoryDistribution: Record<string, number> = {};
    assets.forEach((a) => {
      const cat = a.category?.name || "Uncategorized";
      categoryDistribution[cat] = (categoryDistribution[cat] || 0) + 1;
    });

    // 2. Work Order Metrics
    const totalWorkOrders = workOrders.length;
    const completedWorkOrders = workOrders.filter((w) => w.status === "COMPLETED").length;
    const activeWorkOrders = workOrders.filter((w) =>
      ["OPEN", "ASSIGNED", "IN_PROGRESS", "ON_HOLD"].includes(w.status)
    ).length;
    const cancelledWorkOrders = workOrders.filter((w) => w.status === "CANCELLED").length;

    const completionRate =
      totalWorkOrders > 0 ? Math.round((completedWorkOrders / totalWorkOrders) * 100) : 0;

    // 3. Maintenance Expenditure Metrics
    let totalExpenditure = 0;
    const costByCategory: Record<string, number> = {};

    workOrders.forEach((wo) => {
      if (wo.actualCost) {
        const cost = Number(wo.actualCost);
        totalExpenditure += cost;

        const catId = wo.asset?.categoryId;
        const category = categories.find((c) => c.id === catId)?.name || "General";
        costByCategory[category] = (costByCategory[category] || 0) + cost;
      }
    });

    // 4. Inventory Metrics
    let totalInventoryValuation = 0;
    let lowStockCount = 0;
    inventoryItems.forEach((i) => {
      if (i.unitCost) {
        totalInventoryValuation += i.quantity * Number(i.unitCost);
      }
      if (i.quantity <= i.minimumQuantity) {
        lowStockCount++;
      }
    });

    // 5. CSV-Ready Flattened Datasets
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

