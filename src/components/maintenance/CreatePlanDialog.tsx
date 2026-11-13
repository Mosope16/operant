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
          <Button className="h-9 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white gap-1.5 shadow-md shadow-emerald-950/40 border border-emerald-400/20">
            <Plus className="h-3.5 w-3.5" />
            New Preventive Plan
          </Button>
        }
      />
      <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-[550px] max-h-[90dvh] overflow-y-auto bg-popover/95 border border-emerald-500/20 backdrop-blur-xl text-foreground shadow-2xl p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold tracking-tight">Create Preventive Maintenance Plan</DialogTitle>
          <DialogDescription className="text-xs sm:text-sm text-muted-foreground">
            Schedule recurring routine inspections, servicing, or part replacements for an asset.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {error && (
            <div className="p-3 text-xs sm:text-sm rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="assetId" className="text-xs font-medium text-foreground/90">Target Equipment *</Label>
            <Select name="assetId" defaultValue={defaultAssetId || ""}>
              <SelectTrigger id="assetId" disabled={isSubmitting} className="h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm focus:ring-emerald-500/40">
                <SelectValue placeholder="Select asset" />
              </SelectTrigger>
              <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
                {assets.map((asset) => (
                  <SelectItem key={asset.id} value={asset.id} className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">
                    {asset.name} ({asset.assetCode})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="title" className="text-xs font-medium text-foreground/90">Plan Title & Scope *</Label>
            <Input
              id="title"
              name="title"
              placeholder="e.g. Monthly Lubrication & Belt Tension Check"
              required
              disabled={isSubmitting}
              className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="frequencyPreset" className="text-xs font-medium text-foreground/90">Recurring Interval</Label>
              <Select
                defaultValue="30"
                onValueChange={(val) => {
                  if (val && val !== "custom") {
                    setFrequencyDays(parseInt(val, 10) || 30);
                  }
                }}
              >
                <SelectTrigger id="frequencyPreset" disabled={isSubmitting} className="h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm focus:ring-emerald-500/40">
                  <SelectValue placeholder="Select interval" />
                </SelectTrigger>
                <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
                  {PRESET_INTERVALS.map((item) => (
                    <SelectItem key={item.days} value={item.days.toString()} className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">
                      {item.label}
                    </SelectItem>
                  ))}
                  <SelectItem value="custom" className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">Custom Days</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="frequencyDays" className="text-xs font-medium text-foreground/90">Cycle Frequency (Days) *</Label>
              <Input
                id="frequencyDays"
                name="frequencyDays"
                type="number"
                min="1"
                value={frequencyDays}
                onChange={(e) => setFrequencyDays(parseInt(e.target.value, 10) || 1)}
                required
                disabled={isSubmitting}
                className="h-9 text-xs sm:text-sm font-mono bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="nextDueDate" className="text-xs font-medium text-foreground/90">Next Due Date *</Label>
            <Input
              id="nextDueDate"
              name="nextDueDate"
              type="date"
              defaultValue={defaultNextDueDate}
              required
              disabled={isSubmitting}
              className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
            />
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
              Save Maintenance Plan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}