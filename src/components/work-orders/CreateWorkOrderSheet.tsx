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
  const isDesktop = isDesktopQuery ?? true; // null = not yet mounted, default to desktop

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
        className="sm:max-w-xl bg-background border-border p-0 flex flex-col data-[side=bottom]:max-h-[90vh] data-[side=bottom]:rounded-t-2xl"
      >
        <div className="p-6 relative border-b border-border/50 shrink-0">
          <div className="absolute top-0 left-0 w-full h-full bg-emerald-500/5 blur-3xl pointer-events-none"></div>
          <SheetHeader>
            <SheetTitle className="text-2xl font-bold text-foreground tracking-tight">Create Work Order</SheetTitle>
            <SheetDescription className="text-muted-foreground">
              Fill out the details below to generate a new work order.
            </SheetDescription>
          </SheetHeader>
        </div>

        <form action={action} className="flex-1 overflow-y-auto p-6 space-y-8">
          <div className="space-y-6">
            <div className="space-y-3">
              <Label htmlFor="title" className="text-foreground/80 font-semibold">Title *</Label>
              <Input 
                id="title" 
                name="title" 
                required 
                placeholder="e.g. Replace filter on HVAC A" 
                className="bg-muted border-border focus-visible:ring-emerald-500"
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="description" className="text-foreground/80 font-semibold">Description</Label>
              <Textarea 
                id="description" 
                name="description" 
                placeholder="Provide detailed instructions..." 
                className="min-h-[120px] bg-muted border-border focus-visible:ring-emerald-500 resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-3">
                <Label htmlFor="assetId" className="text-foreground/80 font-semibold">Asset *</Label>
                <Select name="assetId" required>
                  <SelectTrigger className="bg-muted border-border focus:ring-emerald-500">
                    <SelectValue placeholder="Select asset" />
                  </SelectTrigger>
                  <SelectContent className="bg-muted border-border">
                    {assets.map((asset) => (
                      <SelectItem key={asset.id} value={asset.id} label={asset.name} className="focus:bg-emerald-500/10 focus:text-emerald-500">
                        {asset.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <Label htmlFor="priority" className="text-foreground/80 font-semibold">Priority *</Label>
                <Select name="priority" defaultValue="MEDIUM" required>
                  <SelectTrigger className="bg-muted border-border focus:ring-emerald-500">
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent className="bg-muted border-border">
                    <SelectItem value="LOW" className="focus:bg-emerald-500/10 focus:text-emerald-500">Low</SelectItem>
                    <SelectItem value="MEDIUM" className="focus:bg-emerald-500/10 focus:text-emerald-500">Medium</SelectItem>
                    <SelectItem value="HIGH" className="focus:bg-emerald-500/10 focus:text-emerald-500">High</SelectItem>
                    <SelectItem value="CRITICAL" className="focus:bg-emerald-500/10 focus:text-emerald-500">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-3">
                <Label htmlFor="maintenanceType" className="text-foreground/80 font-semibold">Maintenance Type *</Label>
                <Select name="maintenanceType" defaultValue="CORRECTIVE" required>
                  <SelectTrigger className="bg-muted border-border focus:ring-emerald-500">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent className="bg-muted border-border">
                    <SelectItem value="PREVENTIVE" className="focus:bg-emerald-500/10 focus:text-emerald-500">Preventive</SelectItem>
                    <SelectItem value="CORRECTIVE" className="focus:bg-emerald-500/10 focus:text-emerald-500">Corrective</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <Label htmlFor="dueDate" className="text-foreground/80 font-semibold">Due Date</Label>
                <Input id="dueDate" name="dueDate" type="date" className="bg-muted border-border focus-visible:ring-emerald-500 " />
              </div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="technicianId" className="text-foreground/80 font-semibold">Assign Technician (Optional)</Label>
              <Select name="technicianId">
                <SelectTrigger className="bg-muted border-border focus:ring-emerald-500">
                  <SelectValue placeholder="Unassigned" />
                </SelectTrigger>
                <SelectContent className="bg-muted border-border">
                  <SelectItem value="unassigned" className="text-muted-foreground italic focus:bg-emerald-500/10 focus:text-emerald-500">Leave unassigned</SelectItem>
                  {technicians.map((tech) => (
                    <SelectItem key={tech.id} value={tech.id} label={`${tech.firstName} ${tech.lastName}`} className="focus:bg-emerald-500/10 focus:text-emerald-500">
                      {tech.firstName} {tech.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="shrink-0 p-6 bg-background border-t border-border flex justify-end gap-3 z-10 sticky bottom-0 -mx-6 -mb-6 mt-6">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} className="hover:bg-muted hover:text-foreground">
              Cancel
            </Button>
            <Button type="submit" disabled={isPending} className="bg-emerald-600 hover:bg-emerald-700 text-foreground min-w-[120px]">
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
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
