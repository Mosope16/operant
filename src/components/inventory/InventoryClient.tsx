"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { AddPartDialog } from "./AddPartDialog";
import { AdjustStockModal } from "./AdjustStockModal";
import { InventoryStatusBadge } from "./InventoryStatusBadge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Package, AlertTriangle, XCircle, DollarSign, ArrowRightLeft, SlidersHorizontal, MapPin } from "lucide-react";

interface InventoryClientProps {
  initialItems: any[];
  stats: {
    totalItems: number;
    totalQuantity: number;
    totalValuation: number;
    lowStockCount: number;
    outOfStockCount: number;
    healthyCount: number;
  };
  recentTransactions: any[];
  canManage: boolean;
}

export function InventoryClient({
  initialItems,
  stats,
  recentTransactions,
  canManage,
}: InventoryClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const isNewAction = searchParams.get("action") === "new";
  const [isAddPartOpen, setIsAddPartOpen] = useState(isNewAction);
  const [activeTab, setActiveTab] = useState<string>("catalogue");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [adjustingItem, setAdjustingItem] = useState<any | null>(null);

  const [prevParams, setPrevParams] = useState(searchParams.toString());
  const currentParamsStr = searchParams.toString();
  if (prevParams !== currentParamsStr) {
    setPrevParams(currentParamsStr);
    if (searchParams.get("action") === "new") {
      setIsAddPartOpen(true);
    }
  }

  const handleAddPartOpenChange = (open: boolean) => {
    setIsAddPartOpen(open);
    if (!open && searchParams.get("action") === "new") {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("action");
      router.replace(`${pathname}${params.toString() ? `?${params.toString()}` : ""}`);
    }
  };

  // Extract unique categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    initialItems.forEach((item) => {
      if (item.category) set.add(item.category);
    });
    return Array.from(set).sort();
  }, [initialItems]);

  const filteredItems = useMemo(() => {
    return initialItems.filter((item) => {
      // Tab filter
      if (activeTab === "low-stock" && !item.isLowStock && !item.isOutOfStock) {
        return false;
      }

      // Category filter
      if (selectedCategory !== "ALL" && item.category !== selectedCategory) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = item.name.toLowerCase().includes(query);
        const matchesPartNo = item.partNumber.toLowerCase().includes(query);
        const matchesSupplier = item.supplier?.toLowerCase().includes(query);
        const matchesLoc = item.storageLocation?.toLowerCase().includes(query);
        return matchesName || matchesPartNo || matchesSupplier || matchesLoc;
      }

      return true;
    });
  }, [initialItems, activeTab, selectedCategory, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Spare Parts & Inventory</h1>
          <p className="text-muted-foreground mt-1">
            Track spare parts, manage stock levels, monitor reorder thresholds, and record parts consumed by work orders.
          </p>
        </div>
        {canManage && <AddPartDialog isOpen={isAddPartOpen} onOpenChange={handleAddPartOpenChange} />}
      </div>

      {/* KPI Cards */}
      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3.5 sm:p-5 pb-1 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Catalogue Items</CardTitle>
            <Package className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground shrink-0" />
          </CardHeader>
          <CardContent className="p-3.5 sm:p-5 pt-0">
            <div className="text-xl sm:text-2xl font-bold">{stats.totalItems}</div>
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 truncate">{stats.totalQuantity} units on hand</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3.5 sm:p-5 pb-1 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Low Stock Alerts</CardTitle>
            <AlertTriangle className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-amber-500 shrink-0" />
          </CardHeader>
          <CardContent className="p-3.5 sm:p-5 pt-0">
            <div className="text-xl sm:text-2xl font-bold text-amber-500">{stats.lowStockCount}</div>
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 truncate">Below safety level</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3.5 sm:p-5 pb-1 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Out of Stock</CardTitle>
            <XCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-rose-500 shrink-0" />
          </CardHeader>
          <CardContent className="p-3.5 sm:p-5 pt-0">
            <div className="text-xl sm:text-2xl font-bold text-rose-500">{stats.outOfStockCount}</div>
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 truncate">Urgent reorder needed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3.5 sm:p-5 pb-1 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Valuation</CardTitle>
            <DollarSign className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-500 shrink-0" />
          </CardHeader>
          <CardContent className="p-3.5 sm:p-5 pt-0">
            <div className="text-xl sm:text-2xl font-bold">${stats.totalValuation.toLocaleString()}</div>
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 truncate">Asset value on hand</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs & Controls */}
      <div className="flex flex-col md:flex-row gap-3 sm:gap-4 items-start md:items-center justify-between">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full md:w-auto">
          <TabsList className="flex overflow-x-auto no-scrollbar w-full md:w-auto p-1 gap-1 justify-start">
            <TabsTrigger value="catalogue" className="shrink-0 text-xs sm:text-sm">All Parts ({stats.totalItems})</TabsTrigger>
            <TabsTrigger value="low-stock" className="shrink-0 gap-1.5 text-xs sm:text-sm">
              Low Stock
              {stats.lowStockCount + stats.outOfStockCount > 0 && (
                <span className="rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-400 px-1.5 py-0.2 text-[10px] font-semibold">
                  {stats.lowStockCount + stats.outOfStockCount}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="movements" className="shrink-0 text-xs sm:text-sm">Stock Movements</TabsTrigger>
          </TabsList>
        </Tabs>

        {activeTab !== "movements" && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search parts by name, SKU, location..."
                className="pl-8 h-9 text-xs sm:text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {categories.length > 0 && (
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="h-9 px-3 py-1 bg-background border rounded-md text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring shrink-0"
              >
                <option value="ALL">All Categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}
      </div>

      {/* Main Content Area */}
      {activeTab === "movements" ? (
        <div className="rounded-xl border bg-card text-card-foreground shadow-sm overflow-hidden">
          <div className="p-4 border-b">
            <h3 className="font-semibold text-sm sm:text-base flex items-center gap-2">
              <ArrowRightLeft className="h-4 w-4 text-emerald-500 shrink-0" />
              Recent Inventory Transactions & Work Order Deductions
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Immutable audit trail of all receipts, adjustments, and work order part usage.
            </p>
          </div>
          {recentTransactions.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              No stock movements recorded yet.
            </div>
          ) : (
            <>
              {/* Desktop Movements Table */}
              <div className="hidden md:block overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[150px]">Date</TableHead>
                      <TableHead className="min-w-[180px]">Part Number & Item</TableHead>
                      <TableHead className="w-[140px]">Movement</TableHead>
                      <TableHead className="w-[100px] text-right">Quantity</TableHead>
                      <TableHead className="w-[160px]">Recorded By</TableHead>
                      <TableHead className="min-w-[200px]">Notes / Context</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentTransactions.map((tx) => {
                      const isPositive = tx.quantity > 0;
                      return (
                        <TableRow key={tx.id}>
                          <TableCell className="text-xs text-muted-foreground">
                            {new Date(tx.createdAt).toLocaleString()}
                          </TableCell>
                          <TableCell>
                            <span className="font-mono font-medium text-xs text-foreground block">
                              {tx.inventoryItem?.partNumber || "Unknown SKU"}
                            </span>
                            <span className="text-xs text-muted-foreground line-clamp-1">
                              {tx.inventoryItem?.name}
                            </span>
                          </TableCell>
                          <TableCell>
                            <span
                              className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                                tx.transactionType === "PART_ADDED"
                                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                  : tx.transactionType === "PART_USED"
                                  ? "bg-purple-500/10 text-purple-600 dark:text-purple-400"
                                  : tx.transactionType === "PART_REMOVED"
                                  ? "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                                  : "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                              }`}
                            >
                              {tx.transactionType.replace("_", " ")}
                            </span>
                          </TableCell>
                          <TableCell className="text-right font-mono font-bold text-sm">
                            <span className={isPositive ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}>
                              {isPositive ? `+${tx.quantity}` : tx.quantity}
                            </span>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {tx.user?.firstName || "System"} {tx.user?.lastName || ""}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {tx.notes || (tx.referenceType ? `Ref: ${tx.referenceType}` : "—")}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile Movements Cards */}
              <div className="flex flex-col divide-y divide-border/60 md:hidden">
                {recentTransactions.map((tx) => {
                  const isPositive = tx.quantity > 0;
                  return (
                    <div key={tx.id} className="p-3.5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                            tx.transactionType === "PART_ADDED"
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                              : tx.transactionType === "PART_USED"
                              ? "bg-purple-500/10 text-purple-600 dark:text-purple-400"
                              : tx.transactionType === "PART_REMOVED"
                              ? "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                              : "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                          }`}
                        >
                          {tx.transactionType.replace("_", " ")}
                        </span>
                        <span className={`font-mono font-bold text-sm ${isPositive ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                          {isPositive ? `+${tx.quantity}` : tx.quantity} units
                        </span>
                      </div>
                      <div>
                        <span className="font-semibold text-xs text-foreground block">
                          {tx.inventoryItem?.name}
                        </span>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {tx.inventoryItem?.partNumber || "Unknown SKU"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1 border-t border-border/40">
                        <span>{tx.user?.firstName || "System"} {tx.user?.lastName || ""}</span>
                        <span>{new Date(tx.createdAt).toLocaleDateString()}</span>
                      </div>
                      {tx.notes && (
                        <p className="text-[11px] text-muted-foreground italic bg-muted/30 p-1.5 rounded">
                          {tx.notes}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="rounded-xl border bg-card text-card-foreground shadow-sm overflow-hidden">
          {filteredItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center">
              <Package className="h-10 w-10 text-muted-foreground/50 mb-3" />
              <h3 className="text-base font-semibold">No inventory parts found</h3>
              <p className="text-sm text-muted-foreground mt-1 max-w-sm">
                {searchQuery || selectedCategory !== "ALL"
                  ? "No spare parts match your current search or category filter."
                  : activeTab === "low-stock"
                  ? "All spare parts are currently above safety threshold levels!"
                  : "No inventory parts have been registered yet."}
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[140px]">Part Number</TableHead>
                      <TableHead className="min-w-[200px]">Part Name</TableHead>
                      <TableHead className="w-[140px]">Category</TableHead>
                      <TableHead className="w-[120px]">Stock Status</TableHead>
                      <TableHead className="w-[120px] text-right">In Stock / Min</TableHead>
                      <TableHead className="w-[110px] text-right">Unit Cost</TableHead>
                      <TableHead className="w-[140px]">Storage Bin</TableHead>
                      <TableHead className="text-right w-[120px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredItems.map((item) => (
                      <TableRow key={item.id} className="hover:bg-muted/40 transition-colors">
                        <TableCell className="font-mono text-xs font-semibold text-foreground">
                          {item.partNumber}
                        </TableCell>
                        <TableCell>
                          <div className="font-medium text-sm text-foreground">{item.name}</div>
                          {item.supplier && (
                            <div className="text-xs text-muted-foreground">Supplier: {item.supplier}</div>
                          )}
                        </TableCell>
                        <TableCell>
                          <span className="text-xs text-muted-foreground px-2 py-0.5 rounded-md bg-muted">
                            {item.category || "General"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <InventoryStatusBadge quantity={item.quantity} minimumQuantity={item.minimumQuantity} />
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="font-mono font-bold text-sm text-foreground">{item.quantity}</span>
                          <span className="text-xs text-muted-foreground block">Min: {item.minimumQuantity}</span>
                        </TableCell>
                        <TableCell className="text-right font-mono text-sm text-muted-foreground">
                          {item.unitCost ? `$${Number(item.unitCost).toFixed(2)}` : "—"}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {item.storageLocation ? (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3 text-muted-foreground/70 shrink-0" />
                              {item.storageLocation}
                            </span>
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 gap-1 border-muted-foreground/20 hover:border-emerald-500/40"
                            onClick={() => setAdjustingItem(item)}
                          >
                            <SlidersHorizontal className="h-3 w-3" />
                            Adjust
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile Card View */}
              <div className="flex flex-col divide-y divide-border/60 md:hidden">
                {filteredItems.map((item) => (
                  <div key={item.id} className="p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        {item.partNumber}
                      </span>
                      <InventoryStatusBadge quantity={item.quantity} minimumQuantity={item.minimumQuantity} />
                    </div>

                    <div>
                      <h4 className="font-semibold text-sm text-foreground leading-snug">{item.name}</h4>
                      {item.supplier && (
                        <p className="text-xs text-muted-foreground mt-0.5">Supplier: {item.supplier}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border/40 text-xs">
                      <div>
                        <span className="text-[10px] uppercase text-muted-foreground font-medium block">In Stock</span>
                        <span className="font-mono font-bold text-foreground">{item.quantity}</span>
                        <span className="text-[10px] text-muted-foreground block">Min: {item.minimumQuantity}</span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase text-muted-foreground font-medium block">Unit Cost</span>
                        <span className="font-mono text-foreground font-medium">
                          {item.unitCost ? `$${Number(item.unitCost).toFixed(2)}` : "—"}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase text-muted-foreground font-medium block">Storage Bin</span>
                        <span className="truncate block text-muted-foreground">
                          {item.storageLocation || "—"}
                        </span>
                      </div>
                    </div>

                    <div className="pt-1">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full h-8 text-xs gap-1.5 justify-center border-muted-foreground/20 hover:border-emerald-500/40"
                        onClick={() => setAdjustingItem(item)}
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5" />
                        Adjust Stock / Log Movement
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Adjust Stock Modal */}
      <AdjustStockModal
        item={adjustingItem}
        isOpen={!!adjustingItem}
        onClose={() => setAdjustingItem(null)}
      />
    </div>
  );
}

