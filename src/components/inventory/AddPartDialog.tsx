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
          <Button className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2">
            <Plus className="h-4 w-4" />
            Add Spare Part
          </Button>
        }
      />
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>Register Spare Part</DialogTitle>
          <DialogDescription>
            Add a new component or spare part to your organisation&apos;s inventory catalogue.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {error && (
            <div className="p-3 text-sm rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="partNumber">Part Number / SKU *</Label>
              <Input
                id="partNumber"
                name="partNumber"
                placeholder="e.g. FLT-AIR-204"
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="category">Category</Label>
              <Select name="category" defaultValue="General Spares">
                <SelectTrigger id="category" disabled={isSubmitting}>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {COMMON_CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="name">Part Name & Specifications *</Label>
            <Input
              id="name"
              name="name"
              placeholder="e.g. HEPA Air Filter 24x24x12 in"
              required
              disabled={isSubmitting}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="quantity">Initial Quantity</Label>
              <Input
                id="quantity"
                name="quantity"
                type="number"
                min="0"
                step="any"
                defaultValue="0"
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="minimumQuantity">Min. Stock Alert</Label>
              <Input
                id="minimumQuantity"
                name="minimumQuantity"
                type="number"
                min="0"
                step="any"
                defaultValue="2"
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="unitCost">Unit Cost ($)</Label>
              <Input
                id="unitCost"
                name="unitCost"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="storageLocation">Bin / Shelf / Location</Label>
              <Input
                id="storageLocation"
                name="storageLocation"
                placeholder="e.g. Aisle 3, Rack B, Bin 12"
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="supplier">Preferred Supplier</Label>
              <Input
                id="supplier"
                name="supplier"
                placeholder="e.g. McMaster-Carr, Grainger"
                disabled={isSubmitting}
              />
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2"
              disabled={isSubmitting}
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Part
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

