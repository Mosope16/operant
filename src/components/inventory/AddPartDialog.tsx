"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Loader2 } from "lucide-react";
import { createInventoryItemAction } from "@/app/actions/inventory";

const COMMON_CATEGORIES = [
  "Filters & Fluid Care",
  "Bearings & Bushings",
  "Belts, Chains & Drives",
  "Electrical & Sensors",
  "Pneumatics & Hydraulics",
  "Fasteners & Hardware",
  "Motors & Actuators",
  "Safety & PPE",
  "General Spares",
];

interface AddPartDialogProps {
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function AddPartDialog({ isOpen, onOpenChange }: AddPartDialogProps = {}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = isOpen !== undefined ? isOpen : internalOpen;
  const setOpen = onOpenChange || setInternalOpen;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    try {
      await createInventoryItemAction(formData);
      setOpen(false);
    } catch (err: any) {
      setError(err?.message || "Failed to register spare part.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button className="h-9 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white gap-1.5 shadow-md shadow-emerald-950/40 border border-emerald-400/20">
            <Plus className="h-3.5 w-3.5" />
            Add Spare Part
          </Button>
        }
      />
      <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-[550px] max-h-[90dvh] overflow-y-auto bg-popover/95 border border-emerald-500/20 backdrop-blur-xl text-foreground shadow-2xl p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold tracking-tight">Register Spare Part</DialogTitle>
          <DialogDescription className="text-xs sm:text-sm text-muted-foreground">
            Add a new component or spare part to your organization&apos;s inventory catalogue.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {error && (
            <div className="p-3 text-xs sm:text-sm rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="partNumber" className="text-xs font-medium text-foreground/90">Part Number / SKU *</Label>
              <Input
                id="partNumber"
                name="partNumber"
                placeholder="e.g. FLT-AIR-204"
                required
                disabled={isSubmitting}
                className="h-9 text-xs sm:text-sm font-mono bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="category" className="text-xs font-medium text-foreground/90">Category</Label>
              <Select name="category" defaultValue="General Spares">
                <SelectTrigger id="category" disabled={isSubmitting} className="h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm focus:ring-emerald-500/40">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
                  {COMMON_CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat} className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="name" className="text-xs font-medium text-foreground/90">Part Name & Specifications *</Label>
            <Input
              id="name"
              name="name"
              placeholder="e.g. HEPA Air Filter 24x24x12 in"
              required
              disabled={isSubmitting}
              className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="quantity" className="text-xs font-medium text-foreground/90">Initial Quantity</Label>
              <Input
                id="quantity"
                name="quantity"
                type="number"
                min="0"
                step="any"
                defaultValue="0"
                disabled={isSubmitting}
                className="h-9 text-xs sm:text-sm font-mono bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="minimumQuantity" className="text-xs font-medium text-foreground/90">Min. Stock Alert</Label>
              <Input
                id="minimumQuantity"
                name="minimumQuantity"
                type="number"
                min="0"
                step="any"
                defaultValue="2"
                disabled={isSubmitting}
                className="h-9 text-xs sm:text-sm font-mono bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="unitCost" className="text-xs font-medium text-foreground/90">Unit Cost ($)</Label>
              <Input
                id="unitCost"
                name="unitCost"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                disabled={isSubmitting}
                className="h-9 text-xs sm:text-sm font-mono bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="storageLocation" className="text-xs font-medium text-foreground/90">Bin / Shelf / Location</Label>
              <Input
                id="storageLocation"
                name="storageLocation"
                placeholder="e.g. Aisle 3, Rack B, Bin 12"
                disabled={isSubmitting}
                className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="supplier" className="text-xs font-medium text-foreground/90">Preferred Supplier</Label>
              <Input
                id="supplier"
                name="supplier"
                placeholder="e.g. McMaster-Carr, Grainger"
                disabled={isSubmitting}
                className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
              />
            </div>
          </div>

          <DialogFooter className="pt-3 border-t border-white/[0.06] flex flex-col-reverse sm:flex-row gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isSubmitting}
              className="w-full sm:w-auto h-9 text-xs border-white/[0.08] bg-card/60 text-foreground/80 hover:bg-white/[0.08]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="w-full sm:w-auto h-9 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white gap-1.5 shadow-md shadow-emerald-950/40 border border-emerald-400/20"
              disabled={isSubmitting}
            >
              {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save Part
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}