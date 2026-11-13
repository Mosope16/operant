"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PlusCircle, Loader2 } from "lucide-react";
import { createMaintenanceRequest } from "@/app/actions/requests";

interface CreateRequestDialogProps {
  assets: Array<{ id: string; name: string; assetCode: string }>;
  defaultAssetId?: string;
  trigger?: React.ReactNode;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function CreateRequestDialog({ assets, defaultAssetId, trigger, isOpen, onOpenChange }: CreateRequestDialogProps) {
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
      await createMaintenanceRequest(formData);
      setOpen(false);
    } catch (err: any) {
      setError(err?.message || "Failed to submit maintenance request.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button className="h-9 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white gap-1.5 shadow-md shadow-emerald-950/40 border border-emerald-400/20">
            <PlusCircle className="h-3.5 w-3.5" />
            Report Issue
          </Button>
        }
      />
      <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-[550px] max-h-[90dvh] overflow-y-auto bg-popover/95 border border-emerald-500/20 backdrop-blur-xl text-foreground shadow-2xl p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold tracking-tight">Submit Maintenance Request</DialogTitle>
          <DialogDescription className="text-xs sm:text-sm text-muted-foreground">
            Report an equipment fault or facility maintenance need for review by technicians.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {error && (
            <div className="p-3 text-xs sm:text-sm rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="title" className="text-xs font-medium text-foreground/90">Issue Title *</Label>
            <Input
              id="title"
              name="title"
              placeholder="e.g. Conveyor belt motor overheating"
              required
              disabled={isSubmitting}
              className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="assetId" className="text-xs font-medium text-foreground/90">Affected Equipment</Label>
              <Select name="assetId" defaultValue={defaultAssetId || "none"}>
                <SelectTrigger id="assetId" disabled={isSubmitting} className="h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm focus:ring-emerald-500/40">
                  <SelectValue placeholder="Select asset (optional)" />
                </SelectTrigger>
                <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
                  <SelectItem value="none" className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">General / Facility Equipment</SelectItem>
                  {assets.map((asset) => (
                    <SelectItem key={asset.id} value={asset.id} className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">
                      {asset.name} ({asset.assetCode})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="priority" className="text-xs font-medium text-foreground/90">Urgency Level</Label>
              <Select name="priority" defaultValue="MEDIUM">
                <SelectTrigger id="priority" disabled={isSubmitting} className="h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm focus:ring-emerald-500/40">
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
                  <SelectItem value="LOW" className="text-xs focus:bg-emerald-500/10 focus:text-zinc-400">Low (Routine)</SelectItem>
                  <SelectItem value="MEDIUM" className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">Medium (Standard)</SelectItem>
                  <SelectItem value="HIGH" className="text-xs focus:bg-emerald-500/10 focus:text-amber-400">High (Impacts Work)</SelectItem>
                  <SelectItem value="CRITICAL" className="text-xs focus:bg-emerald-500/10 focus:text-rose-400">Critical (Immediate Stop)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="location" className="text-xs font-medium text-foreground/90">Specific Location</Label>
            <Input
              id="location"
              name="location"
              placeholder="e.g. Floor 2, Assembly Line B, Room 204"
              disabled={isSubmitting}
              className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="problem" className="text-xs font-medium text-foreground/90">Problem Description *</Label>
            <Textarea
              id="problem"
              name="problem"
              placeholder="Describe symptoms, strange noises, error codes, leaks, or visible damage..."
              rows={3}
              required
              disabled={isSubmitting}
              className="text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50 resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description" className="text-xs font-medium text-foreground/90">Additional Notes / Context</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Any other helpful context (e.g. when it started, steps already taken)..."
              rows={2}
              disabled={isSubmitting}
              className="text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50 resize-none"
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
              Submit Request
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}