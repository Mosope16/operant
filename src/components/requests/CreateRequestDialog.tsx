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
          <Button className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2">
            <PlusCircle className="h-4 w-4" />
            Report Issue
          </Button>
        }
      />
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>Submit Maintenance Request</DialogTitle>
          <DialogDescription>
            Report an equipment fault or maintenance need. Your request will be reviewed by the maintenance team.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {error && (
            <div className="p-3 text-sm rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="title">Issue Title *</Label>
            <Input
              id="title"
              name="title"
              placeholder="e.g. Conveyor belt motor overheating"
              required
              disabled={isSubmitting}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="assetId">Affected Equipment</Label>
              <Select name="assetId" defaultValue={defaultAssetId || "none"}>
                <SelectTrigger id="assetId" disabled={isSubmitting}>
                  <SelectValue placeholder="Select asset (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">General / Unassigned Equipment</SelectItem>
                  {assets.map((asset) => (
                    <SelectItem key={asset.id} value={asset.id}>
                      {asset.name} ({asset.assetCode})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="priority">Urgency Level</Label>
              <Select name="priority" defaultValue="MEDIUM">
                <SelectTrigger id="priority" disabled={isSubmitting}>
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="LOW">Low (Routine)</SelectItem>
                  <SelectItem value="MEDIUM">Medium (Standard)</SelectItem>
                  <SelectItem value="HIGH">High (Impacts Work)</SelectItem>
                  <SelectItem value="CRITICAL">Critical (Immediate Stop)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="location">Specific Location</Label>
            <Input
              id="location"
              name="location"
              placeholder="e.g. Floor 2, Assembly Line B, Room 204"
              disabled={isSubmitting}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="problem">Problem Description *</Label>
            <Textarea
              id="problem"
              name="problem"
              placeholder="Describe symptoms, strange noises, error codes, leaks, or visible damage..."
              rows={3}
              required
              disabled={isSubmitting}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Additional Notes / Operational Context</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Any other helpful context (e.g. when it started, steps already taken)..."
              rows={2}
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
              Submit Request
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
