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
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Reports & Analytics</h1>
          <p className="text-muted-foreground mt-1 text-xs sm:text-sm">
            Analyze asset reliability, maintenance expenditures, team resolution performance, and export audit datasets.
          </p>
        </div>
        <Button
          onClick={() => downloadCsv("workOrders", "operant_work_orders")}
          variant="outline"
          className="gap-2 w-full sm:w-auto glass-card border-white/[0.08] hover:bg-white/[0.06]"
        >
          <FileSpreadsheet className="h-4 w-4 text-emerald-400" />
          Quick Export (Work Orders)
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        <Card className="glass-card border-white/[0.08] relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3.5 sm:p-5 pb-1 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">Asset Uptime</CardTitle>
            <Activity className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-400 shrink-0" />
          </CardHeader>
          <CardContent className="p-3.5 sm:p-5 pt-0">
            <div className="text-xl sm:text-2xl font-bold font-mono tracking-tight text-emerald-400">
              {metrics.operationalRate}%
            </div>
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 truncate">
              {metrics.operationalAssets} of {metrics.totalAssets} operational
            </p>
          </CardContent>
        </Card>

        <Card className="glass-card border-white/[0.08] relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3.5 sm:p-5 pb-1 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">WO Completion</CardTitle>
            <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-cyan-400 shrink-0" />
          </CardHeader>
          <CardContent className="p-3.5 sm:p-5 pt-0">
            <div className="text-xl sm:text-2xl font-bold font-mono tracking-tight text-cyan-400">
              {metrics.completionRate}%
            </div>
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 truncate">
              {metrics.completedWorkOrders} of {metrics.totalWorkOrders} done
            </p>
          </CardContent>
        </Card>

        <Card className="glass-card border-white/[0.08] relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-amber-500/20 to-transparent" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3.5 sm:p-5 pb-1 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">Maintenance Spend</CardTitle>
            <DollarSign className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-amber-400 shrink-0" />
          </CardHeader>
          <CardContent className="p-3.5 sm:p-5 pt-0">
            <div className="text-xl sm:text-2xl font-bold font-mono tracking-tight text-foreground">
              ${metrics.totalExpenditure.toLocaleString()}
            </div>
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 truncate">
              Avg. ${metrics.averageWorkOrderCost} per WO
            </p>
          </CardContent>
        </Card>

        <Card className="glass-card border-white/[0.08] relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3.5 sm:p-5 pb-1 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">Parts Valuation</CardTitle>
            <Package className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-400 shrink-0" />
          </CardHeader>
          <CardContent className="p-3.5 sm:p-5 pt-0">
            <div className="text-xl sm:text-2xl font-bold font-mono tracking-tight text-foreground">
              ${metrics.totalInventoryValuation.toLocaleString()}
            </div>
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 truncate">Across {metrics.totalSkus} SKUs</p>
          </CardContent>
        </Card>
      </div>

      {/* Report Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="glass-card p-1 border-white/[0.08] flex overflow-x-auto no-scrollbar w-full sm:w-auto gap-1 justify-start">
          <TabsTrigger value="overview" className="shrink-0 text-xs sm:text-sm data-[state=active]:bg-white/[0.08] data-[state=active]:text-foreground">
            Overview
          </TabsTrigger>
          <TabsTrigger value="spending" className="shrink-0 text-xs sm:text-sm data-[state=active]:bg-white/[0.08] data-[state=active]:text-foreground">
            Spending Breakdown
          </TabsTrigger>
          <TabsTrigger value="exports" className="shrink-0 text-xs sm:text-sm data-[state=active]:bg-white/[0.08] data-[state=active]:text-foreground">
            Export to CSV
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Overview */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Asset Status Breakdown */}
            <Card className="glass-card border-white/[0.08] relative overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2 text-foreground">
                  <Boxes className="h-4 w-4 text-emerald-400" />
                  Asset Operational Status Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center text-sm p-2 rounded-lg bg-white/[0.02]">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" />
                    Operational
                  </span>
                  <span className="font-mono font-semibold text-foreground">{metrics.operationalAssets}</span>
                </div>
                <div className="flex justify-between items-center text-sm p-2 rounded-lg bg-white/[0.02]">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-sm shadow-cyan-400/50" />
                    Under Maintenance
                  </span>
                  <span className="font-mono font-semibold text-foreground">{metrics.underMaintenanceAssets}</span>
                </div>
                <div className="flex justify-between items-center text-sm p-2 rounded-lg bg-white/[0.02]">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-amber-400 shadow-sm shadow-amber-400/50" />
                    Faulty (Needs Attention)
                  </span>
                  <span className="font-mono font-semibold text-foreground">{metrics.faultyAssets}</span>
                </div>
                <div className="flex justify-between items-center text-sm p-2 rounded-lg bg-white/[0.02]">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-rose-400 shadow-sm shadow-rose-400/50" />
                    Critical
                  </span>
                  <span className="font-mono font-semibold text-foreground">{metrics.criticalAssets}</span>
                </div>
                <div className="flex justify-between items-center text-sm p-2 rounded-lg bg-white/[0.02]">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-muted-foreground/60" />
                    Retired / Decommissioned
                  </span>
                  <span className="font-mono font-semibold text-muted-foreground">{metrics.retiredAssets}</span>
                </div>
              </CardContent>
            </Card>

            {/* Work Order Breakdown */}
            <Card className="glass-card border-white/[0.08] relative overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent" />
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2 text-foreground">
                  <Wrench className="h-4 w-4 text-cyan-400" />
                  Work Order Throughput Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center text-sm p-2 rounded-lg bg-white/[0.02]">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" />
                    Completed Work Orders
                  </span>
                  <span className="font-mono font-semibold text-foreground">{metrics.completedWorkOrders}</span>
                </div>
                <div className="flex justify-between items-center text-sm p-2 rounded-lg bg-white/[0.02]">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-sm shadow-cyan-400/50" />
                    Active / In Progress
                  </span>
                  <span className="font-mono font-semibold text-foreground">{metrics.activeWorkOrders}</span>
                </div>
                <div className="flex justify-between items-center text-sm p-2 rounded-lg bg-white/[0.02]">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-muted-foreground/60" />
                    Cancelled Work Orders
                  </span>
                  <span className="font-mono font-semibold text-muted-foreground">{metrics.cancelledWorkOrders}</span>
                </div>
                <div className="border-t border-white/[0.08] pt-3 flex justify-between items-center text-sm font-bold">
                  <span className="text-muted-foreground">Total Work Orders Handled</span>
                  <span className="font-mono text-foreground">{metrics.totalWorkOrders}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Tab 2: Spending Breakdown */}
        <TabsContent value="spending" className="space-y-4">
          <Card className="glass-card border-white/[0.08] relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-amber-500/20 to-transparent" />
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2 text-foreground">
                <DollarSign className="h-4 w-4 text-amber-400" />
                Maintenance Expenditure by Asset Category
              </CardTitle>
            </CardHeader>
            <CardContent>
              {Object.keys(costByCategory).length === 0 ? (
                <p className="text-sm text-muted-foreground py-8 text-center">
                  No completed work orders with recorded expenditures yet.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/[0.08] hover:bg-transparent">
                      <TableHead className="text-xs uppercase tracking-wider text-muted-foreground font-mono">Category</TableHead>
                      <TableHead className="text-right text-xs uppercase tracking-wider text-muted-foreground font-mono">Total Expenditure</TableHead>
                      <TableHead className="text-right text-xs uppercase tracking-wider text-muted-foreground font-mono">% of Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-white/[0.06]">
                    {Object.entries(costByCategory).map(([category, cost]) => {
                      const percentage =
                        metrics.totalExpenditure > 0
                          ? Math.round((cost / metrics.totalExpenditure) * 100)
                          : 0;
                      return (
                        <TableRow key={category} className="border-white/[0.06] hover:bg-emerald-500/[0.03] transition-colors">
                          <TableCell className="font-medium text-foreground">{category}</TableCell>
                          <TableCell className="text-right font-mono font-semibold text-emerald-400">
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
            <Card className="glass-card border-white/[0.08] relative overflow-hidden flex flex-col justify-between">
              <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2 text-foreground">
                  <Boxes className="h-4 w-4 text-emerald-400" />
                  Asset Register Export
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-xs text-muted-foreground">
                  Complete catalogue of all physical equipment, asset identification codes, locations, manufacturers,
                  warranty dates, purchase values, and current operational conditions.
                </p>
                <Button
                  onClick={() => downloadCsv("assets", "operant_asset_register")}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm shadow-emerald-500/20 gap-2"
                  disabled={downloading === "assets"}
                >
                  <Download className="h-4 w-4" />
                  Download Assets CSV ({exportDatasets.assets.length} rows)
                </Button>
              </CardContent>
            </Card>

            <Card className="glass-card border-white/[0.08] relative overflow-hidden flex flex-col justify-between">
              <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent" />
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2 text-foreground">
                  <Wrench className="h-4 w-4 text-cyan-400" />
                  Work Orders History Export
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-xs text-muted-foreground">
                  Full log of all corrective and preventive work orders, assigned technicians, priorities, completion
                  dates, and recorded actual maintenance expenditures.
                </p>
                <Button
                  onClick={() => downloadCsv("workOrders", "operant_work_orders")}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm shadow-emerald-500/20 gap-2"
                  disabled={downloading === "workOrders"}
                >
                  <Download className="h-4 w-4" />
                  Download Work Orders CSV ({exportDatasets.workOrders.length} rows)
                </Button>
              </CardContent>
            </Card>

            <Card className="glass-card border-white/[0.08] relative overflow-hidden flex flex-col justify-between">
              <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2 text-foreground">
                  <BarChart3 className="h-4 w-4 text-emerald-400" />
                  Maintenance Records Export
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-xs text-muted-foreground">
                  Permanent equipment maintenance log entries with technical descriptions, technician sign-offs, notes,
                  and itemized labor/part costs.
                </p>
                <Button
                  onClick={() => downloadCsv("maintenanceRecords", "operant_maintenance_records")}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm shadow-emerald-500/20 gap-2"
                  disabled={downloading === "maintenanceRecords"}
                >
                  <Download className="h-4 w-4" />
                  Download Maintenance Log CSV ({exportDatasets.maintenanceRecords.length} rows)
                </Button>
              </CardContent>
            </Card>

            <Card className="glass-card border-white/[0.08] relative overflow-hidden flex flex-col justify-between">
              <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-amber-500/20 to-transparent" />
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2 text-foreground">
                  <Package className="h-4 w-4 text-amber-400" />
                  Spare Parts & Inventory Export
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-xs text-muted-foreground">
                  Snapshot of all spare parts SKUs, stock on hand, safety reorder thresholds, unit valuations, storage
                  bins, and supplier details.
                </p>
                <Button
                  onClick={() => downloadCsv("inventory", "operant_inventory_catalogue")}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm shadow-emerald-500/20 gap-2"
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

