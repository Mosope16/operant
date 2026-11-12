import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createWorkOrder } from "@/app/actions/work-orders";
import { Asset, User } from "@prisma/client";
import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { useMediaQuery } from "@/hooks/use-media-query";

interface CreateWorkOrderSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  assets: Asset[];
  technicians: Array<Pick<User, "id" | "firstName" | "lastName"> & Partial<User>>;
}

export function CreateWorkOrderSheet({ isOpen, onOpenChange, assets, technicians }: CreateWorkOrderSheetProps) {
  const [isPending, startTransition] = useTransition();
  const isDesktopQuery = useMediaQuery("(min-width: 768px)");
  const isDesktop = isDesktopQuery ?? true;

  function action(formData: FormData) {
    startTransition(async () => {
      await createWorkOrder(formData);
      onOpenChange(false);
    });
  }

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent 
        side={isDesktop ? "right" : "bottom"} 
        className="sm:max-w-xl bg-popover/95 border-l border-emerald-500/20 backdrop-blur-xl p-0 flex flex-col shadow-2xl data-[side=bottom]:max-h-[90vh] data-[side=bottom]:rounded-t-2xl"
      >
        <div className="p-6 relative border-b border-white/[0.08] shrink-0">
          <div className="absolute top-0 left-0 w-full h-full bg-emerald-500/5 blur-3xl pointer-events-none" />
          <SheetHeader>
            <SheetTitle className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">Create Work Order</SheetTitle>
            <SheetDescription className="text-xs sm:text-sm text-muted-foreground">
              Define the maintenance task, assign equipment, and set technician priority.
            </SheetDescription>
          </SheetHeader>
        </div>

        <form action={action} className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title" className="text-xs font-medium text-foreground/90">Task Title *</Label>
              <Input 
                id="title" 
                name="title" 
                required 
                placeholder="e.g. Replace air filter on AHU-102" 
                className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-xs font-medium text-foreground/90">Job Description</Label>
              <Textarea 
                id="description" 
                name="description" 
                placeholder="Provide detailed steps, safety warnings, and requirements..." 
                className="min-h-[100px] text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50 resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="assetId" className="text-xs font-medium text-foreground/90">Asset *</Label>
                <Select name="assetId" required>
                  <SelectTrigger className="h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm focus:ring-emerald-500/40">
                    <SelectValue placeholder="Select asset" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
                    {assets.map((asset) => (
                      <SelectItem key={asset.id} value={asset.id} label={asset.name} className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">
                        {asset.name} ({asset.assetCode})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority" className="text-xs font-medium text-foreground/90">Priority *</Label>
                <Select name="priority" defaultValue="MEDIUM" required>
                  <SelectTrigger className="h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm focus:ring-emerald-500/40">
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
                    <SelectItem value="LOW" className="text-xs focus:bg-emerald-500/10 focus:text-zinc-400">Low</SelectItem>
                    <SelectItem value="MEDIUM" className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">Medium</SelectItem>
                    <SelectItem value="HIGH" className="text-xs focus:bg-emerald-500/10 focus:text-amber-400">High</SelectItem>
                    <SelectItem value="CRITICAL" className="text-xs focus:bg-emerald-500/10 focus:text-rose-400">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="maintenanceType" className="text-xs font-medium text-foreground/90">Maintenance Type *</Label>
                <Select name="maintenanceType" defaultValue="CORRECTIVE" required>
                  <SelectTrigger className="h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm focus:ring-emerald-500/40">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
                    <SelectItem value="PREVENTIVE" className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">Preventive</SelectItem>
                    <SelectItem value="CORRECTIVE" className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">Corrective</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="dueDate" className="text-xs font-medium text-foreground/90">Due Date</Label>
                <Input id="dueDate" name="dueDate" type="date" className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="technicianId" className="text-xs font-medium text-foreground/90">Assign Technician</Label>
              <Select name="technicianId">
                <SelectTrigger className="h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm focus:ring-emerald-500/40">
                  <SelectValue placeholder="Leave unassigned" />
                </SelectTrigger>
                <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
                  <SelectItem value="unassigned" className="text-xs text-muted-foreground italic focus:bg-emerald-500/10 focus:text-emerald-400">Leave unassigned</SelectItem>
                  {technicians.map((tech) => (
                    <SelectItem key={tech.id} value={tech.id} label={`${tech.firstName} ${tech.lastName}`} className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">
                      {tech.firstName} {tech.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="shrink-0 p-5 bg-card/60 backdrop-blur-md border-t border-white/[0.08] flex justify-end gap-2.5 z-10 sticky bottom-0 -mx-6 -mb-6 mt-6">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} className="h-9 text-xs hover:bg-white/[0.08] hover:text-foreground">
              Cancel
            </Button>
            <Button type="submit" disabled={isPending} className="h-9 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white min-w-[130px] shadow-md shadow-emerald-950/40 border border-emerald-400/20">
              {isPending ? (
                <>
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Work Order"
              )}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}