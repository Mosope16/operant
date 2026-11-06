"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Loader2 } from "lucide-react";
import { createMaintenancePlanAction } from "@/app/actions/maintenance";

const PRESET_INTERVALS = [
  { label: "Weekly (Every 7 days)", days: 7 },
  { label: "Bi-weekly (Every 14 days)", days: 14 },
  { label: "Monthly (Every 30 days)", days: 30 },
  { label: "Quarterly (Every 90 days)", days: 90 },
  { label: "Semi-Annual (Every 180 days)", days: 180 },
  { label: "Annual (Every 365 days)", days: 365 },
];

interface CreatePlanDialogProps {
  assets: Array<{ id: string; name: string; assetCode: string }>;
  defaultAssetId?: string;
}

export function CreatePlanDialog({ assets, defaultAssetId }: CreatePlanDialogProps) {
  const [open, setOpen] = useState(false);
  const [frequencyDays, setFrequencyDays] = useState<number>(30);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [defaultNextDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().split("T")[0];
  });

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    try {
      await createMaintenancePlanAction(formData);
      setOpen(false);
    } catch (err: any) {
      setError(err?.message || "Failed to create maintenance plan.");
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
            New Preventive Plan
          </Button>
        }
      />
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>Create Preventive Maintenance Plan</DialogTitle>
          <DialogDescription>
            Schedule recurring routine inspections, servicing, or part replacements for an asset.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {error && (
            <div className="p-3 text-sm rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="assetId">Target Equipment *</Label>
            <Select name="assetId" defaultValue={defaultAssetId || ""}>
              <SelectTrigger id="assetId" disabled={isSubmitting}>
                <SelectValue placeholder="Select asset" />
              </SelectTrigger>
              <SelectContent>
                {assets.map((asset) => (
                  <SelectItem key={asset.id} value={asset.id}>
                    {asset.name} ({asset.assetCode})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="title">Plan Title & Scope *</Label>
            <Input
              id="title"
              name="title"
              placeholder="e.g. Monthly Lubrication & Belt Tension Check"
              required
              disabled={isSubmitting}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="frequencyPreset">Recurring Interval</Label>
              <Select
                defaultValue="30"
                onValueChange={(val) => {
                  if (val && val !== "custom") {
                    setFrequencyDays(parseInt(val, 10) || 30);
                  }
                }}
              >
                <SelectTrigger id="frequencyPreset" disabled={isSubmitting}>
                  <SelectValue placeholder="Select interval" />
                </SelectTrigger>
                <SelectContent>
                  {PRESET_INTERVALS.map((item) => (
                    <SelectItem key={item.days} value={item.days.toString()}>
                      {item.label}
                    </SelectItem>
                  ))}
                  <SelectItem value="custom">Custom Days</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="frequencyDays">Cycle Frequency (Days) *</Label>
              <Input
                id="frequencyDays"
                name="frequencyDays"
                type="number"
                min="1"
                value={frequencyDays}
                onChange={(e) => setFrequencyDays(parseInt(e.target.value, 10) || 1)}
                required
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="nextDueDate">Next Due Date *</Label>
            <Input
              id="nextDueDate"
              name="nextDueDate"
              type="date"
              defaultValue={defaultNextDueDate}
              required
              disabled={isSubmitting}
            />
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
              Save Maintenance Plan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
