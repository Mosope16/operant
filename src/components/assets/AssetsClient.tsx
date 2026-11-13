"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { AssetsHeader } from "./AssetsHeader";
import { AssetHealthSummary } from "./AssetHealthSummary";
import { AssetFilters } from "./AssetFilters";
import { AssetRegisterTable } from "./AssetRegisterTable";
import { RegisterAssetSheet } from "./RegisterAssetSheet";
import { EditAssetSheet } from "./EditAssetSheet";
import { AssetDetailSheet } from "./AssetDetailSheet";
import { AssetCategory, Department, Location, Asset, MaintenanceRecord, MaintenancePlan } from "@prisma/client";

export type AssetWithRelations = Omit<Asset, 'purchaseCost'> & {
  purchaseCost: number | null;
  location: Location | null;
  department: Department | null;
  category: AssetCategory | null;
  maintenanceRecords: MaintenanceRecord[];
  maintenancePlans: MaintenancePlan[];
};

interface AssetsClientProps {
  assets: AssetWithRelations[];
  metrics: {
    total: number;
    operational: number;
    needsAttention: number;
    overdue: number;
  };
  categories: AssetCategory[];
  locations: Location[];
  departments: Department[];
  canManage?: boolean;
}

export function AssetsClient({ assets, metrics, categories, locations, departments, canManage = true }: AssetsClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  const [isRegisterOpen, setIsRegisterOpen] = useState(searchParams.get("action") === "new");
  const [selectedAsset, setSelectedAsset] = useState<AssetWithRelations | null>(null);
  const [editingAsset, setEditingAsset] = useState<AssetWithRelations | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    if (searchParams.get("action") === "edit") {
      const targetId = searchParams.get("id") || searchParams.get("assetId");
      if (targetId) {
        const found = assets.find((a) => a.id === targetId);
        if (found) setEditingAsset(found);
      }
    }
  }, [searchParams, assets]);

  const handleEditAsset = (asset: AssetWithRelations) => {
    setSelectedAsset(null);
    setEditingAsset(asset);
  };

  const handleEditSuccess = (updatedAsset: AssetWithRelations) => {
    setEditingAsset(null);
    setSelectedAsset(updatedAsset);
    router.refresh();
  };

  const [prevParams, setPrevParams] = useState(searchParams.toString());
  const currentParamsStr = searchParams.toString();
  if (prevParams !== currentParamsStr) {
    setPrevParams(currentParamsStr);
    if (searchParams.get("action") === "new") {
      setIsRegisterOpen(true);
    }
  }

  const handleRegisterOpenChange = (open: boolean) => {
    setIsRegisterOpen(open);
    if (!open && searchParams.get("action") === "new") {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("action");
      router.replace(`${pathname}${params.toString() ? `?${params.toString()}` : ""}`);
    }
  };

  // Current filters from URL
  const filters = {
    search: searchParams.get("search") || "",
    status: searchParams.get("status") || "ALL",
    categoryId: searchParams.get("categoryId") || "ALL",
    locationId: searchParams.get("locationId") || "ALL",
    departmentId: searchParams.get("departmentId") || "ALL",
  };

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value && value !== "ALL") {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleSelect = (id: string, selected: boolean) => {
    if (selected) {
      setSelectedIds(prev => [...prev, id]);
    } else {
      setSelectedIds(prev => prev.filter(i => i !== id));
    }
  };

  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      setSelectedIds(assets.map(a => a.id));
    } else {
      setSelectedIds([]);
    }
  };

  return (
    <div className="space-y-8 pb-10">
      <AssetsHeader onRegisterClick={() => setIsRegisterOpen(true)} canManage={canManage} />
      
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-foreground tracking-tight">Asset Health Summary</h2>
        <AssetHealthSummary metrics={metrics} />
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground tracking-tight">Asset Register</h2>
          {selectedIds.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-muted-foreground mr-2">{selectedIds.length} selected</span>
              <button className="text-xs bg-card/60 text-foreground/90 hover:bg-white/[0.08] px-2.5 py-1 rounded-lg border border-white/[0.08] backdrop-blur-sm transition-colors">
                Bulk Edit
              </button>
              <button className="text-xs bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 px-2.5 py-1 rounded-lg border border-rose-500/20 backdrop-blur-sm transition-colors">
                Change Status
              </button>
            </div>
          )}
        </div>
        
        <div className="space-y-4">
          <AssetFilters 
            categories={categories}
            locations={locations}
            departments={departments}
            filters={filters}
            onFilterChange={updateFilter}
          />
          
          <AssetRegisterTable 
            assets={assets}
            selectedIds={selectedIds}
            onSelect={handleSelect}
            onSelectAll={handleSelectAll}
            onAssetClick={setSelectedAsset}
            onEditAsset={handleEditAsset}
            canManage={canManage}
          />
        </div>
      </div>

      {canManage && (
        <RegisterAssetSheet 
          isOpen={isRegisterOpen}
          onOpenChange={handleRegisterOpenChange}
          categories={categories}
          locations={locations}
          departments={departments}
        />
      )}

      {canManage && (
        <EditAssetSheet
          asset={editingAsset}
          isOpen={!!editingAsset}
          onOpenChange={(open) => {
            if (!open) {
              setEditingAsset(null);
              if (searchParams.get("action") === "edit") {
                const params = new URLSearchParams(searchParams.toString());
                params.delete("action");
                params.delete("id");
                params.delete("assetId");
                router.replace(`${pathname}${params.toString() ? `?${params.toString()}` : ""}`);
              }
            }
          }}
          categories={categories}
          locations={locations}
          departments={departments}
          onSuccess={handleEditSuccess}
        />
      )}

      <AssetDetailSheet
        asset={selectedAsset}
        isOpen={!!selectedAsset}
        onOpenChange={(open) => !open && setSelectedAsset(null)}
        onEdit={handleEditAsset}
        canManage={canManage}
      />
    </div>
  );
}
