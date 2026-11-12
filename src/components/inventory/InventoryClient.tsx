"use client";

import { useState, useMemo } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { AddPartDialog } from "./AddPartDialog";
import { AdjustStockModal } from "./AdjustStockModal";
import { InventoryStatusBadge } from "./InventoryStatusBadge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Spare Parts & Inventory</h1>
            <span className="hidden sm:inline-flex items-center rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[11px] font-mono text-muted-foreground">
              STOCK AUDIT & USAGE
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Track spare parts, manage stock levels, monitor reorder thresholds, and record parts consumed by work orders.
          </p>
        </div>
        {canManage && <AddPartDialog isOpen={isAddPartOpen} onOpenChange={handleAddPartOpenChange} />}
      </div>

      {/* KPI Cards */}
      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        {/* Total Items */}
        <div className="group relative overflow-hidden rounded-xl border border-white/[0.08] bg-card/60 p-4 sm:p-5 backdrop-blur-md shadow-md transition-all duration-200 hover:border-white/[0.14] hover:bg-card/80">
          <div className="pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full bg-emerald-500/10 blur-2xl transition-opacity group-hover:opacity-100" />
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />
          
          <div className="flex items-center justify-between pb-2">
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Catalogue Items
            </span>
            <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-muted-foreground transition-colors group-hover:border-emerald-500/30 group-hover:text-emerald-400">
              <Package className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-foreground">
              {stats.totalItems}
            </span>
            <span className="text-[10px] sm:text-xs font-mono text-muted-foreground">{stats.totalQuantity} units total</span>
          </div>
        </div>

        {/* Low Stock */}
        <div className="group relative overflow-hidden rounded-xl border border-amber-500/20 bg-card/60 p-4 sm:p-5 backdrop-blur-md shadow-md transition-all duration-200 hover:border-amber-500/40 hover:bg-card/80">
          <div className="pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full bg-amber-500/15 blur-2xl transition-opacity group-hover:opacity-100" />
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-500/50 to-transparent" />
          
          <div className="flex items-center justify-between pb-2">
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-amber-400">
              Low Stock Alerts
            </span>
            <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-400">
              <AlertTriangle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-foreground">
              {stats.lowStockCount}
            </span>
            <span className="inline-flex items-center text-[10px] sm:text-xs font-mono text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
              below safety level
            </span>
          </div>
        </div>

        {/* Out of Stock */}
        <div className={`group relative overflow-hidden rounded-xl p-4 sm:p-5 backdrop-blur-md shadow-md transition-all duration-200 hover:bg-card/80 ${
          stats.outOfStockCount > 0 
            ? "border border-rose-500/30 bg-card/60 hover:border-rose-500/50" 
            : "border border-white/[0.08] bg-card/60 hover:border-white/[0.14]"
        }`}>
          <div className={`pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full blur-2xl transition-opacity group-hover:opacity-100 ${
            stats.outOfStockCount > 0 ? "bg-rose-500/20" : "bg-white/[0.03]"
          }`} />
          <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent to-transparent ${
            stats.outOfStockCount > 0 ? "via-rose-500/60" : "via-white/[0.08]"
          }`} />
          
          <div className="flex items-center justify-between pb-2">
            <span className={`text-[11px] sm:text-xs font-semibold uppercase tracking-wider ${
              stats.outOfStockCount > 0 ? "text-rose-400" : "text-muted-foreground"
            }`}>
              Out of Stock
            </span>
            <div className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg border ${
              stats.outOfStockCount > 0 
                ? "border-rose-500/30 bg-rose-500/10 text-rose-400" 
                : "border-white/[0.08] bg-white/[0.03] text-muted-foreground"
            }`}>
              <XCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className={`text-2xl sm:text-3xl font-bold font-mono tracking-tight ${
              stats.outOfStockCount > 0 ? "text-rose-400" : "text-foreground"
            }`}>
              {stats.outOfStockCount}
            </span>
            <span className={`text-[10px] sm:text-xs font-mono ${
              stats.outOfStockCount > 0 ? "text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-500/20" : "text-muted-foreground"
            }`}>
              {stats.outOfStockCount > 0 ? "urgent reorder" : "in stock"}
            </span>
          </div>
        </div>

        {/* Valuation */}
        <div className="group relative overflow-hidden rounded-xl border border-emerald-500/20 bg-card/60 p-4 sm:p-5 backdrop-blur-md shadow-md transition-all duration-200 hover:border-emerald-500/40 hover:bg-card/80">
          <div className="pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full bg-emerald-500/15 blur-2xl transition-opacity group-hover:opacity-100" />
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />
          
          <div className="flex items-center justify-between pb-2">
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Total Valuation
            </span>
            <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
              <DollarSign className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-foreground">
              ${stats.totalValuation.toLocaleString()}
            </span>
            <span className="text-[10px] sm:text-xs font-mono text-muted-foreground">on hand value</span>
          </div>
        </div>
      </div>

      {/* Tabs & Controls */}
      <div className="flex flex-col md:flex-row gap-3 sm:gap-4 items-start md:items-center justify-between">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full md:w-auto">
          <TabsList className="flex overflow-x-auto no-scrollbar w-full md:w-auto p-1 gap-1 justify-start bg-white/[0.04] rounded-xl border border-white/[0.06] backdrop-blur-sm">
            <TabsTrigger value="catalogue" className="shrink-0 text-xs sm:text-sm data-[state=active]:bg-card data-[state=active]:text-emerald-400 data-[state=active]:shadow-sm">
              All Parts ({stats.totalItems})
            </TabsTrigger>
            <TabsTrigger value="low-stock" className="shrink-0 gap-1.5 text-xs sm:text-sm data-[state=active]:bg-card data-[state=active]:text-emerald-400 data-[state=active]:shadow-sm">
              Low Stock
              {stats.lowStockCount + stats.outOfStockCount > 0 && (
                <span className="rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 px-1.5 py-0.2 text-[10px] font-mono font-semibold">
                  {stats.lowStockCount + stats.outOfStockCount}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="movements" className="shrink-0 text-xs sm:text-sm data-[state=active]:bg-card data-[state=active]:text-emerald-400 data-[state=active]:shadow-sm">
              Stock Movements
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {activeTab !== "movements" && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/60" />
              <Input
                placeholder="Search by name, SKU, bin..."
                className="pl-9 h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {categories.length > 0 && (
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="h-9 px-3 py-1 bg-card/40 border border-white/[0.08] rounded-lg text-xs text-foreground focus:outline-none focus:border-emerald-500/50 backdrop-blur-sm shrink-0"
              >
                <option value="ALL">All Categories</option>
                {categories.map((c) => (
                  <option key={c} value={c} className="bg-popover text-foreground">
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
        <div className="rounded-xl border border-white/[0.08] bg-card/40 backdrop-blur-md shadow-md overflow-hidden">
          <div className="p-4 border-b border-white/[0.06] bg-white/[0.02]">
            <h3 className="font-semibold text-sm sm:text-base flex items-center gap-2 text-foreground">
              <ArrowRightLeft className="h-4 w-4 text-emerald-400 shrink-0" />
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
                  <TableHeader className="bg-white/[0.02] border-b border-white/[0.08]">
                    <TableRow className="hover:bg-transparent border-none">
                      <TableHead className="w-[160px] text-muted-foreground font-semibold text-[11px] uppercase font-mono">Date</TableHead>
                      <TableHead className="min-w-[180px] text-muted-foreground font-semibold text-[11px] uppercase">Part SKU & Name</TableHead>
                      <TableHead className="w-[140px] text-muted-foreground font-semibold text-[11px] uppercase">Movement</TableHead>
                      <TableHead className="w-[100px] text-right text-muted-foreground font-semibold text-[11px] uppercase font-mono">Quantity</TableHead>
                      <TableHead className="w-[160px] text-muted-foreground font-semibold text-[11px] uppercase">Recorded By</TableHead>
                      <TableHead className="min-w-[200px] text-muted-foreground font-semibold text-[11px] uppercase">Notes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentTransactions.map((tx) => {
                      const isPositive = tx.quantity > 0;
                      return (
                        <TableRow key={tx.id} className="border-b border-white/[0.05] hover:bg-emerald-500/[0.03] transition-colors">
                          <TableCell className="text-xs font-mono text-muted-foreground">
                            {new Date(tx.createdAt).toLocaleString()}
                          </TableCell>
                          <TableCell>
                            <span className="font-mono font-semibold text-xs text-emerald-400 block">
                              {tx.inventoryItem?.partNumber || "Unknown SKU"}
                            </span>
                            <span className="text-xs text-foreground/80 line-clamp-1">
                              {tx.inventoryItem?.name}
                            </span>
                          </TableCell>
                          <TableCell>
                            <span
                              className={`text-[11px] px-2 py-0.5 rounded-full font-mono font-medium border ${
                                tx.transactionType === "PART_ADDED"
                                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/25"
                                  : tx.transactionType === "PART_USED"
                                  ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/25"
                                  : tx.transactionType === "PART_REMOVED"
                                  ? "bg-rose-500/10 text-rose-400 border-rose-500/25"
                                  : "bg-blue-500/10 text-blue-400 border-blue-500/25"
                              }`}
                            >
                              {tx.transactionType.replace("_", " ")}
                            </span>
                          </TableCell>
                          <TableCell className="text-right font-mono font-bold text-xs sm:text-sm">
                            <span className={isPositive ? "text-emerald-400" : "text-rose-400"}>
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
              <div className="flex flex-col divide-y divide-white/[0.06] md:hidden">
                {recentTransactions.map((tx) => {
                  const isPositive = tx.quantity > 0;
                  return (
                    <div key={tx.id} className="p-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-medium border ${
                            tx.transactionType === "PART_ADDED"
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/25"
                              : tx.transactionType === "PART_USED"
                              ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/25"
                              : tx.transactionType === "PART_REMOVED"
                              ? "bg-rose-500/10 text-rose-400 border-rose-500/25"
                              : "bg-blue-500/10 text-blue-400 border-blue-500/25"
                          }`}
                        >
                          {tx.transactionType.replace("_", " ")}
                        </span>
                        <span className={`font-mono font-bold text-xs ${isPositive ? "text-emerald-400" : "text-rose-400"}`}>
                          {isPositive ? `+${tx.quantity}` : tx.quantity} units
                        </span>
                      </div>
                      <div>
                        <span className="font-semibold text-xs text-foreground block">
                          {tx.inventoryItem?.name}
                        </span>
                        <span className="font-mono text-[11px] text-emerald-400">
                          {tx.inventoryItem?.partNumber || "Unknown SKU"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1.5 border-t border-white/[0.06]">
                        <span>{tx.user?.firstName || "System"} {tx.user?.lastName || ""}</span>
                        <span className="font-mono">{new Date(tx.createdAt).toLocaleDateString()}</span>
                      </div>
                      {tx.notes && (
                        <p className="text-[11px] text-muted-foreground italic bg-white/[0.02] p-2 rounded-lg border border-white/[0.04]">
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
        <div className="rounded-xl border border-white/[0.08] bg-card/40 backdrop-blur-md shadow-md overflow-hidden">
          {filteredItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center">
              <Package className="h-10 w-10 text-muted-foreground/40 mb-3" />
              <h3 className="text-sm sm:text-base font-semibold text-foreground">No inventory parts found</h3>
              <p className="text-xs text-muted-foreground mt-1 max-w-sm">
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
                  <TableHeader className="bg-white/[0.02] border-b border-white/[0.08]">
                    <TableRow className="hover:bg-transparent border-none">
                      <TableHead className="w-[140px] text-muted-foreground font-semibold text-[11px] uppercase font-mono">Part Number</TableHead>
                      <TableHead className="min-w-[200px] text-muted-foreground font-semibold text-[11px] uppercase">Part Name</TableHead>
                      <TableHead className="w-[140px] text-muted-foreground font-semibold text-[11px] uppercase">Category</TableHead>
                      <TableHead className="w-[130px] text-muted-foreground font-semibold text-[11px] uppercase">Stock Status</TableHead>
                      <TableHead className="w-[120px] text-right text-muted-foreground font-semibold text-[11px] uppercase font-mono">In Stock / Min</TableHead>
                      <TableHead className="w-[110px] text-right text-muted-foreground font-semibold text-[11px] uppercase font-mono">Unit Cost</TableHead>
                      <TableHead className="w-[140px] text-muted-foreground font-semibold text-[11px] uppercase">Storage Bin</TableHead>
                      <TableHead className="text-right w-[120px] text-muted-foreground font-semibold text-[11px] uppercase">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredItems.map((item) => (
                      <TableRow key={item.id} className="border-b border-white/[0.05] hover:bg-emerald-500/[0.03] transition-colors">
                        <TableCell className="font-mono text-xs font-semibold text-emerald-400">
                          {item.partNumber}
                        </TableCell>
                        <TableCell>
                          <div className="font-medium text-xs sm:text-sm text-foreground">{item.name}</div>
                          {item.supplier && (
                            <div className="text-[11px] text-muted-foreground">Supplier: {item.supplier}</div>
                          )}
                        </TableCell>
                        <TableCell>
                          <span className="text-xs text-muted-foreground px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.06]">
                            {item.category || "General"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <InventoryStatusBadge quantity={item.quantity} minimumQuantity={item.minimumQuantity} />
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="font-mono font-bold text-xs sm:text-sm text-foreground">{item.quantity}</span>
                          <span className="text-[10px] font-mono text-muted-foreground block">Min: {item.minimumQuantity}</span>
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs text-muted-foreground">
                          {item.unitCost ? `$${Number(item.unitCost).toFixed(2)}` : "—"}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {item.storageLocation ? (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3 text-emerald-400 shrink-0" />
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
                            className="h-8 text-xs gap-1 border-white/[0.08] bg-card/60 text-foreground/80 hover:bg-white/[0.08] hover:border-emerald-500/40"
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
              <div className="flex flex-col divide-y divide-white/[0.06] md:hidden">
                {filteredItems.map((item) => (
                  <div key={item.id} className="p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-emerald-400">
                        {item.partNumber}
                      </span>
                      <InventoryStatusBadge quantity={item.quantity} minimumQuantity={item.minimumQuantity} />
                    </div>

                    <div>
                      <h4 className="font-semibold text-xs sm:text-sm text-foreground leading-snug">{item.name}</h4>
                      {item.supplier && (
                        <p className="text-[11px] text-muted-foreground mt-0.5">Supplier: {item.supplier}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/[0.06] text-xs">
                      <div>
                        <span className="text-[10px] uppercase font-mono text-muted-foreground font-medium block">In Stock</span>
                        <span className="font-mono font-bold text-foreground text-xs sm:text-sm">{item.quantity}</span>
                        <span className="text-[10px] font-mono text-muted-foreground block">Min: {item.minimumQuantity}</span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-mono text-muted-foreground font-medium block">Unit Cost</span>
                        <span className="font-mono text-foreground font-medium text-xs">
                          {item.unitCost ? `$${Number(item.unitCost).toFixed(2)}` : "—"}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-mono text-muted-foreground font-medium block">Storage Bin</span>
                        <span className="truncate block text-muted-foreground text-xs">
                          {item.storageLocation || "—"}
                        </span>
                      </div>
                    </div>

                    <div className="pt-1">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full h-8 text-xs gap-1.5 justify-center border-white/[0.08] bg-card/60 text-foreground/80 hover:bg-white/[0.08] hover:border-emerald-500/40"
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