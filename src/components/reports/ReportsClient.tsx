"use client";

import { useState } from "react";
import Papa from "papaparse";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Download,
  BarChart3,
  DollarSign,
  CheckCircle2,
  Package,
  Wrench,
  Boxes,
  FileSpreadsheet,
  Activity,
} from "lucide-react";

interface ReportsClientProps {
  data: {
    metrics: {
      totalAssets: number;
      operationalAssets: number;
      underMaintenanceAssets: number;
      faultyAssets: number;
      criticalAssets: number;
      retiredAssets: number;
      operationalRate: number;

      totalWorkOrders: number;
      completedWorkOrders: number;
      activeWorkOrders: number;
      cancelledWorkOrders: number;
      completionRate: number;

      totalExpenditure: number;
      averageWorkOrderCost: number;

      totalInventoryValuation: number;
      totalSkus: number;
      lowStockCount: number;
    };
    categoryDistribution: Record<string, number>;
    costByCategory: Record<string, number>;
    exportDatasets: {
      assets: any[];
      workOrders: any[];
      maintenanceRecords: any[];
      inventory: any[];
    };
  };
}

export function ReportsClient({ data }: ReportsClientProps) {
  const { metrics, categoryDistribution, costByCategory, exportDatasets } = data;
  const [downloading, setDownloading] = useState<string | null>(null);

  function downloadCsv(datasetName: "assets" | "workOrders" | "maintenanceRecords" | "inventory", filename: string) {
    setDownloading(datasetName);
    try {
      const records = exportDatasets[datasetName];
      const csv = Papa.unparse(records);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${filename}_${new Date().toISOString().split("T")[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Failed to generate CSV export:", err);
      alert("Error generating CSV download.");
    } finally {
      setDownloading(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Reports & Analytics</h1>
          <p className="text-muted-foreground mt-1 text-xs sm:text-sm">
            Analyze asset reliability, maintenance expenditures, team resolution performance, and export audit datasets.
          </p>
        </div>
        <Button
          onClick={() => downloadCsv("workOrders", "operant_work_orders")}
          variant="outline"
          className="gap-2 w-full sm:w-auto"
        >
          <FileSpreadsheet className="h-4 w-4 text-emerald-500" />
          Quick Export (Work Orders)
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3.5 sm:p-5 pb-1 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Asset Uptime</CardTitle>
            <Activity className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-500 shrink-0" />
          </CardHeader>
          <CardContent className="p-3.5 sm:p-5 pt-0">
            <div className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {metrics.operationalRate}%
            </div>
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 truncate">
              {metrics.operationalAssets} of {metrics.totalAssets} operational
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3.5 sm:p-5 pb-1 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">WO Completion</CardTitle>
            <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-blue-500 shrink-0" />
          </CardHeader>
          <CardContent className="p-3.5 sm:p-5 pt-0">
            <div className="text-xl sm:text-2xl font-bold text-blue-600 dark:text-blue-400">
              {metrics.completionRate}%
            </div>
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 truncate">
              {metrics.completedWorkOrders} of {metrics.totalWorkOrders} done
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3.5 sm:p-5 pb-1 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Maintenance Spend</CardTitle>
            <DollarSign className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-amber-500 shrink-0" />
          </CardHeader>
          <CardContent className="p-3.5 sm:p-5 pt-0">
            <div className="text-xl sm:text-2xl font-bold">${metrics.totalExpenditure.toLocaleString()}</div>
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 truncate">
              Avg. ${metrics.averageWorkOrderCost} per WO
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3.5 sm:p-5 pb-1 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Parts Valuation</CardTitle>
            <Package className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-purple-500 shrink-0" />
          </CardHeader>
          <CardContent className="p-3.5 sm:p-5 pt-0">
            <div className="text-xl sm:text-2xl font-bold">${metrics.totalInventoryValuation.toLocaleString()}</div>
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 truncate">Across {metrics.totalSkus} SKUs</p>
          </CardContent>
        </Card>
      </div>

      {/* Report Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="flex overflow-x-auto no-scrollbar w-full sm:w-auto p-1 gap-1 justify-start">
          <TabsTrigger value="overview" className="shrink-0 text-xs sm:text-sm">Overview</TabsTrigger>
          <TabsTrigger value="spending" className="shrink-0 text-xs sm:text-sm">Spending Breakdown</TabsTrigger>
          <TabsTrigger value="exports" className="shrink-0 text-xs sm:text-sm">Export to CSV</TabsTrigger>
        </TabsList>

        {/* Tab 1: Overview */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Asset Status Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Boxes className="h-4 w-4 text-emerald-500" />
                  Asset Operational Status Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    Operational
                  </span>
                  <span className="font-semibold">{metrics.operationalAssets}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                    Under Maintenance
                  </span>
                  <span className="font-semibold">{metrics.underMaintenanceAssets}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                    Faulty (Needs Attention)
                  </span>
                  <span className="font-semibold">{metrics.faultyAssets}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                    Critical
                  </span>
                  <span className="font-semibold">{metrics.criticalAssets}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground" />
                    Retired / Decommissioned
                  </span>
                  <span className="font-semibold">{metrics.retiredAssets}</span>
                </div>
              </CardContent>
            </Card>

            {/* Work Order Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-blue-500" />
                  Work Order Throughput Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    Completed Work Orders
                  </span>
                  <span className="font-semibold">{metrics.completedWorkOrders}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                    Active / In Progress
                  </span>
                  <span className="font-semibold">{metrics.activeWorkOrders}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground" />
                    Cancelled Work Orders
                  </span>
                  <span className="font-semibold">{metrics.cancelledWorkOrders}</span>
                </div>
                <div className="border-t pt-2 flex justify-between items-center text-sm font-bold">
                  <span>Total Work Orders Handled</span>
                  <span>{metrics.totalWorkOrders}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Tab 2: Spending Breakdown */}
        <TabsContent value="spending" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-amber-500" />
                Maintenance Expenditure by Asset Category
              </CardTitle>
            </CardHeader>
            <CardContent>
              {Object.keys(costByCategory).length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">
                  No completed work orders with recorded expenditures yet.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Category</TableHead>
                      <TableHead className="text-right">Total Expenditure</TableHead>
                      <TableHead className="text-right">% of Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {Object.entries(costByCategory).map(([category, cost]) => {
                      const percentage =
                        metrics.totalExpenditure > 0
                          ? Math.round((cost / metrics.totalExpenditure) * 100)
                          : 0;
                      return (
                        <TableRow key={category}>
                          <TableCell className="font-medium text-foreground">{category}</TableCell>
                          <TableCell className="text-right font-mono font-semibold">
                            ${cost.toLocaleString()}
                          </TableCell>
                          <TableCell className="text-right font-mono text-muted-foreground">
                            {percentage}%
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 3: CSV Exports */}
        <TabsContent value="exports" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Boxes className="h-4 w-4 text-emerald-500" />
                  Asset Register Export
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-xs text-muted-foreground">
                  Complete catalogue of all physical equipment, asset identification codes, locations, manufacturers,
                  warranty dates, purchase values, and current operational conditions.
                </p>
                <Button
                  onClick={() => downloadCsv("assets", "operant_asset_register")}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white gap-2"
                  disabled={downloading === "assets"}
                >
                  <Download className="h-4 w-4" />
                  Download Assets CSV ({exportDatasets.assets.length} rows)
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-blue-500" />
                  Work Orders History Export
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-xs text-muted-foreground">
                  Full log of all corrective and preventive work orders, assigned technicians, priorities, completion
                  dates, and recorded actual maintenance expenditures.
                </p>
                <Button
                  onClick={() => downloadCsv("workOrders", "operant_work_orders")}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white gap-2"
                  disabled={downloading === "workOrders"}
                >
                  <Download className="h-4 w-4" />
                  Download Work Orders CSV ({exportDatasets.workOrders.length} rows)
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-purple-500" />
                  Maintenance Records Export
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-xs text-muted-foreground">
                  Permanent equipment maintenance log entries with technical descriptions, technician sign-offs, notes,
                  and itemized labor/part costs.
                </p>
                <Button
                  onClick={() => downloadCsv("maintenanceRecords", "operant_maintenance_records")}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white gap-2"
                  disabled={downloading === "maintenanceRecords"}
                >
                  <Download className="h-4 w-4" />
                  Download Maintenance Log CSV ({exportDatasets.maintenanceRecords.length} rows)
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Package className="h-4 w-4 text-amber-500" />
                  Spare Parts & Inventory Export
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-xs text-muted-foreground">
                  Snapshot of all spare parts SKUs, stock on hand, safety reorder thresholds, unit valuations, storage
                  bins, and supplier details.
                </p>
                <Button
                  onClick={() => downloadCsv("inventory", "operant_inventory_catalogue")}
                  className="w-full bg-amber-600 hover:bg-amber-700 text-white gap-2"
                  disabled={downloading === "inventory"}
                >
                  <Download className="h-4 w-4" />
                  Download Inventory CSV ({exportDatasets.inventory.length} rows)
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

