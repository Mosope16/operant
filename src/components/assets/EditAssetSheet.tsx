"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateAsset } from "@/app/actions/assets";
import { AssetCategory, Department, Location } from "@prisma/client";
import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { AssetWithRelations } from "./AssetsClient";

interface EditAssetSheetProps {
  asset: AssetWithRelations | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  categories: AssetCategory[];
  locations: Location[];
  departments: Department[];
  onSuccess?: (updatedAsset: AssetWithRelations) => void;
}

function formatDateForInput(date: Date | string | null | undefined): string {
  if (!date) return "";
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return "";
    return d.toISOString().split("T")[0];
  } catch {
    return "";
  }
}

export function EditAssetSheet({
  asset,
  isOpen,
  onOpenChange,
  categories,
  locations,
  departments,
  onSuccess,
}: EditAssetSheetProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!asset) return null;

  function action(formData: FormData) {
    setError(null);
    startTransition(async () => {
      try {
        const result = await updateAsset(formData);
        if (result.success && result.asset) {
          onSuccess?.(result.asset as AssetWithRelations);
        }
        onOpenChange(false);
      } catch (err: any) {
        setError(err.message || "Failed to update asset");
      }
    });
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-2xl max-h-[90dvh] p-0 flex flex-col overflow-hidden border border-emerald-500/25 bg-popover/95 backdrop-blur-2xl shadow-2xl rounded-2xl">
        <div className="p-5 sm:p-6 relative border-b border-white/[0.08] shrink-0">
          <div className="absolute top-0 left-0 w-full h-full bg-emerald-500/5 blur-3xl pointer-events-none" />
          <DialogHeader>
            <div className="flex items-center justify-between gap-4 pr-6">
              <div>
                <DialogTitle className="text-xl sm:text-2xl font-bold text-foreground tracking-tight flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-xs shadow-emerald-400" />
                  Edit Asset
                </DialogTitle>
                <DialogDescription className="text-xs sm:text-sm text-muted-foreground mt-1">
                  Update equipment specifications, assignment, and operational parameters.
                </DialogDescription>
              </div>
              <span className="font-mono text-xs px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                {asset.assetCode}
              </span>
            </div>
          </DialogHeader>
        </div>

        <form
          key={asset.id}
          action={action}
          className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 no-scrollbar"
        >
          <input type="hidden" name="assetId" value={asset.id} />

          {error && (
            <div className="p-3 text-xs sm:text-sm text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl">
              {error}
            </div>
          )}

          <div className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase font-mono tracking-wider">
                Basic Information
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-name" className="text-xs font-medium text-foreground/90">
                    Asset Name *
                  </Label>
                  <Input
                    id="edit-name"
                    name="name"
                    defaultValue={asset.name}
                    required
                    placeholder="e.g. Studio Audio Console"
                    className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-assetCode" className="text-xs font-medium text-foreground/90">
                    Asset Code *
                  </Label>
                  <Input
                    id="edit-assetCode"
                    name="assetCode"
                    defaultValue={asset.assetCode}
                    required
                    placeholder="e.g. AST-0001"
                    className="h-9 text-xs sm:text-sm font-mono bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-categoryId" className="text-xs font-medium text-foreground/90">
                    Category *
                  </Label>
                  <Select name="categoryId" defaultValue={asset.categoryId} required>
                    <SelectTrigger id="edit-categoryId" className="w-full">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c.id} value={c.id} label={c.name}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-status" className="text-xs font-medium text-foreground/90">
                    Status *
                  </Label>
                  <Select name="status" defaultValue={asset.status} required>
                    <SelectTrigger id="edit-status" className="w-full">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="OPERATIONAL" label="Operational">Operational</SelectItem>
                      <SelectItem value="UNDER_MAINTENANCE" label="Under Maintenance">Under Maintenance</SelectItem>
                      <SelectItem value="FAULTY" label="Faulty">Faulty</SelectItem>
                      <SelectItem value="CRITICAL" label="Critical">Critical</SelectItem>
                      <SelectItem value="RETIRED" label="Retired">Retired</SelectItem>
                      <SelectItem value="ARCHIVED" label="Archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-description" className="text-xs font-medium text-foreground/90">
                  Description
                </Label>
                <Textarea
                  id="edit-description"
                  name="description"
                  defaultValue={asset.description || ""}
                  placeholder="Brief details about this asset..."
                  className="text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50 resize-none min-h-[80px]"
                />
              </div>
            </div>

            {/* Organization */}
            <div className="space-y-4 pt-4 border-t border-white/[0.06]">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase font-mono tracking-wider">
                Organization
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-departmentId" className="text-xs font-medium text-foreground/90">
                    Department
                  </Label>
                  <Select name="departmentId" defaultValue={asset.departmentId || "unassigned"}>
                    <SelectTrigger id="edit-departmentId" className="w-full">
                      <SelectValue placeholder="Unassigned" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unassigned" label="None / Unassigned">None / Unassigned</SelectItem>
                      {departments.map((d) => (
                        <SelectItem key={d.id} value={d.id} label={d.name}>
                          {d.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-locationId" className="text-xs font-medium text-foreground/90">
                    Location
                  </Label>
                  <Select name="locationId" defaultValue={asset.locationId || "unassigned"}>
                    <SelectTrigger id="edit-locationId" className="w-full">
                      <SelectValue placeholder="Unassigned" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unassigned" label="None / Unassigned">None / Unassigned</SelectItem>
                      {locations.map((l) => (
                        <SelectItem key={l.id} value={l.id} label={l.name}>
                          {l.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Equipment Information */}
            <div className="space-y-4 pt-4 border-t border-white/[0.06]">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase font-mono tracking-wider">
                Equipment Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-manufacturer" className="text-xs font-medium text-foreground/90">
                    Manufacturer
                  </Label>
                  <Input
                    id="edit-manufacturer"
                    name="manufacturer"
                    defaultValue={asset.manufacturer || ""}
                    placeholder="e.g. Sony"
                    className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-model" className="text-xs font-medium text-foreground/90">
                    Model
                  </Label>
                  <Input
                    id="edit-model"
                    name="model"
                    defaultValue={asset.model || ""}
                    placeholder="e.g. HXR-NX5U"
                    className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-serialNumber" className="text-xs font-medium text-foreground/90">
                    Serial Number
                  </Label>
                  <Input
                    id="edit-serialNumber"
                    name="serialNumber"
                    defaultValue={asset.serialNumber || ""}
                    placeholder="e.g. SN-998877"
                    className="h-9 text-xs sm:text-sm font-mono bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-condition" className="text-xs font-medium text-foreground/90">
                    Condition
                  </Label>
                  <Input
                    id="edit-condition"
                    name="condition"
                    defaultValue={asset.condition || ""}
                    placeholder="e.g. Good, Fair, Needs Replacement"
                    className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
                  />
                </div>
              </div>
            </div>

            {/* Lifecycle & Costs */}
            <div className="space-y-4 pt-4 border-t border-white/[0.06]">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase font-mono tracking-wider">
                Lifecycle & Costs
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-purchaseDate" className="text-xs font-medium text-foreground/90">
                    Purchase Date
                  </Label>
                  <Input
                    id="edit-purchaseDate"
                    name="purchaseDate"
                    type="date"
                    defaultValue={formatDateForInput(asset.purchaseDate)}
                    className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-purchaseCost" className="text-xs font-medium text-foreground/90">
                    Purchase Cost ($)
                  </Label>
                  <Input
                    id="edit-purchaseCost"
                    name="purchaseCost"
                    type="number"
                    step="0.01"
                    defaultValue={asset.purchaseCost != null ? String(asset.purchaseCost) : ""}
                    placeholder="0.00"
                    className="h-9 text-xs sm:text-sm font-mono bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-installationDate" className="text-xs font-medium text-foreground/90">
                    Installation Date
                  </Label>
                  <Input
                    id="edit-installationDate"
                    name="installationDate"
                    type="date"
                    defaultValue={formatDateForInput(asset.installationDate)}
                    className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-warrantyExpiry" className="text-xs font-medium text-foreground/90">
                    Warranty Expiry
                  </Label>
                  <Input
                    id="edit-warrantyExpiry"
                    name="warrantyExpiry"
                    type="date"
                    defaultValue={formatDateForInput(asset.warrantyExpiry)}
                    className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="shrink-0 p-3.5 sm:p-5 bg-card/60 backdrop-blur-md border-t border-white/[0.08] flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 z-10 sticky bottom-0 -mx-5 sm:-mx-6 -mb-5 sm:-mb-6 mt-6">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              className="w-full sm:w-auto h-9 text-xs hover:bg-white/[0.08] hover:text-foreground"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="w-full sm:w-auto h-9 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white min-w-[130px] shadow-md shadow-emerald-950/40 border border-emerald-400/20"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
