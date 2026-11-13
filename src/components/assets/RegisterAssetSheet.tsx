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
import { createAsset } from "@/app/actions/assets";
import { AssetCategory, Department, Location } from "@prisma/client";
import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";

interface RegisterAssetSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  categories: AssetCategory[];
  locations: Location[];
  departments: Department[];
}

export function RegisterAssetSheet({
  isOpen,
  onOpenChange,
  categories,
  locations,
  departments,
}: RegisterAssetSheetProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function action(formData: FormData) {
    setError(null);
    startTransition(async () => {
      try {
        await createAsset(formData);
        onOpenChange(false);
      } catch (err: any) {
        setError(err.message || "Failed to create asset");
      }
    });
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-2xl max-h-[90dvh] p-0 flex flex-col overflow-hidden border border-emerald-500/25 bg-popover/95 backdrop-blur-2xl shadow-2xl rounded-2xl">
        <div className="p-5 sm:p-6 relative border-b border-white/[0.08] shrink-0">
          <div className="absolute top-0 left-0 w-full h-full bg-emerald-500/5 blur-3xl pointer-events-none" />
          <DialogHeader>
            <DialogTitle className="text-xl sm:text-2xl font-bold text-foreground tracking-tight flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-xs shadow-emerald-400" />
              Register New Asset
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm text-muted-foreground mt-1">
              Add a new machine, tool, or equipment to your organization&apos;s registry.
            </DialogDescription>
          </DialogHeader>
        </div>

        <form action={action} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 no-scrollbar">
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
                  <Label htmlFor="name" className="text-xs font-medium text-foreground/90">
                    Asset Name *
                  </Label>
                  <Input
                    id="name"
                    name="name"
                    required
                    placeholder="e.g. Studio Audio Console"
                    className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="assetCode" className="text-xs font-medium text-foreground/90">
                    Asset Code
                  </Label>
                  <Input
                    id="assetCode"
                    name="assetCode"
                    placeholder="Auto-generated if empty"
                    className="h-9 text-xs sm:text-sm font-mono bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="categoryId" className="text-xs font-medium text-foreground/90">
                    Category *
                  </Label>
                  <Select name="categoryId" required>
                    <SelectTrigger id="categoryId" className="w-full">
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
                  <Label htmlFor="status" className="text-xs font-medium text-foreground/90">
                    Status *
                  </Label>
                  <Select name="status" defaultValue="OPERATIONAL" required>
                    <SelectTrigger id="status" className="w-full">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="OPERATIONAL">Operational</SelectItem>
                      <SelectItem value="UNDER_MAINTENANCE">Under Maintenance</SelectItem>
                      <SelectItem value="FAULTY">Faulty</SelectItem>
                      <SelectItem value="CRITICAL">Critical</SelectItem>
                      <SelectItem value="RETIRED">Retired</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="text-xs font-medium text-foreground/90">
                  Description
                </Label>
                <Textarea
                  id="description"
                  name="description"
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
                  <Label htmlFor="departmentId" className="text-xs font-medium text-foreground/90">
                    Department
                  </Label>
                  <Select name="departmentId" defaultValue="unassigned">
                    <SelectTrigger id="departmentId" className="w-full">
                      <SelectValue placeholder="Unassigned" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unassigned">None / Unassigned</SelectItem>
                      {departments.map((d) => (
                        <SelectItem key={d.id} value={d.id} label={d.name}>
                          {d.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="locationId" className="text-xs font-medium text-foreground/90">
                    Location
                  </Label>
                  <Select name="locationId" defaultValue="unassigned">
                    <SelectTrigger id="locationId" className="w-full">
                      <SelectValue placeholder="Unassigned" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unassigned">None / Unassigned</SelectItem>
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
                  <Label htmlFor="manufacturer" className="text-xs font-medium text-foreground/90">
                    Manufacturer
                  </Label>
                  <Input
                    id="manufacturer"
                    name="manufacturer"
                    placeholder="e.g. Sony"
                    className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="model" className="text-xs font-medium text-foreground/90">
                    Model
                  </Label>
                  <Input
                    id="model"
                    name="model"
                    placeholder="e.g. HXR-NX5U"
                    className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="serialNumber" className="text-xs font-medium text-foreground/90">
                  Serial Number
                </Label>
                <Input
                  id="serialNumber"
                  name="serialNumber"
                  placeholder="e.g. SN-998877"
                  className="h-9 text-xs sm:text-sm font-mono bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
                />
              </div>
            </div>

            {/* Lifecycle */}
            <div className="space-y-4 pt-4 border-t border-white/[0.06]">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase font-mono tracking-wider">
                Lifecycle & Costs
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="purchaseDate" className="text-xs font-medium text-foreground/90">
                    Purchase Date
                  </Label>
                  <Input
                    id="purchaseDate"
                    name="purchaseDate"
                    type="date"
                    className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="purchaseCost" className="text-xs font-medium text-foreground/90">
                    Purchase Cost ($)
                  </Label>
                  <Input
                    id="purchaseCost"
                    name="purchaseCost"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    className="h-9 text-xs sm:text-sm font-mono bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="installationDate" className="text-xs font-medium text-foreground/90">
                    Installation Date
                  </Label>
                  <Input
                    id="installationDate"
                    name="installationDate"
                    type="date"
                    className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="warrantyExpiry" className="text-xs font-medium text-foreground/90">
                    Warranty Expiry
                  </Label>
                  <Input
                    id="warrantyExpiry"
                    name="warrantyExpiry"
                    type="date"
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
                "Register Asset"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
