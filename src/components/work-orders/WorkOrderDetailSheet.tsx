"use client";

import { WorkOrder, Asset, User, WorkOrderPriority } from "@prisma/client";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { WorkOrderStatusBadge } from "./WorkOrderStatusBadge";
import { format } from "date-fns";
import { assignWorkOrder, updateWorkOrderStatus } from "@/app/actions/work-orders";
import { useState, useTransition } from "react";
import { Badge } from "@/components/ui/badge";
import { useMediaQuery } from "@/hooks/use-media-query";
import { Wrench, Calendar, CheckCircle2, Play, Pause, UserPlus } from "lucide-react";

type WorkOrderWithRelations = WorkOrder & {
  asset: Asset;
  technician: (Pick<User, "id" | "firstName" | "lastName" | "email" | "role"> & Partial<User>) | null;
};

interface WorkOrderDetailSheetProps {
  workOrder: WorkOrderWithRelations | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  currentUserId: string;
}

export function WorkOrderDetailSheet({ workOrder, isOpen, onOpenChange, currentUserId }: WorkOrderDetailSheetProps) {
  const [isPending, startTransition] = useTransition();
  const isDesktopQuery = useMediaQuery("(min-width: 768px)");
  const isDesktop = isDesktopQuery ?? true;

  if (!workOrder) return null;

  const handleStatusChange = (newStatus: string) => {
    startTransition(async () => {
      await updateWorkOrderStatus(workOrder.id, newStatus as any);
      onOpenChange(false);
    });
  };

  const handleAssignToMe = () => {
    startTransition(async () => {
      await assignWorkOrder(workOrder.id, currentUserId);
      onOpenChange(false);
    });
  };

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent 
        side={isDesktop ? "right" : "bottom"} 
        className="w-full sm:max-w-md overflow-y-auto bg-popover/95 border-l border-emerald-500/20 backdrop-blur-xl p-6 shadow-2xl data-[side=bottom]:max-h-[90vh] data-[side=bottom]:rounded-t-2xl"
      >
        <SheetHeader className="mb-6 pb-4 border-b border-white/[0.08]">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold text-emerald-400">{workOrder.workOrderNumber}</span>
            <WorkOrderStatusBadge status={workOrder.status} />
          </div>
          <SheetTitle className="text-xl font-bold tracking-tight text-foreground mt-2">{workOrder.title}</SheetTitle>
          {workOrder.description && (
            <SheetDescription className="mt-2 text-xs sm:text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
              {workOrder.description}
            </SheetDescription>
          )}
        </SheetHeader>

        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-white/[0.08] bg-card/40 p-3 backdrop-blur-sm">
              <span className="text-muted-foreground block text-[10px] font-mono uppercase tracking-wider mb-1">Priority</span>
              {workOrder.priority === "CRITICAL" && <span className="text-rose-400 font-semibold">Critical</span>}
              {workOrder.priority === "HIGH" && <span className="text-amber-400 font-semibold">High</span>}
              {workOrder.priority === "MEDIUM" && <span className="text-emerald-400 font-medium">Medium</span>}
              {workOrder.priority === "LOW" && <span className="text-zinc-400 font-medium">Low</span>}
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-card/40 p-3 backdrop-blur-sm">
              <span className="text-muted-foreground block text-[10px] font-mono uppercase tracking-wider mb-1">Due Date</span>
              <span className="font-mono font-medium text-foreground">
                {workOrder.dueDate ? format(new Date(workOrder.dueDate), "MMM d, yyyy") : "None"}
              </span>
            </div>
          </div>

          <div>
            <span className="text-muted-foreground block mb-1.5 text-[10px] font-mono uppercase tracking-wider font-semibold">Target Asset</span>
            <div className="rounded-xl border border-white/[0.08] bg-card/50 p-3.5 backdrop-blur-sm text-xs">
              <span className="font-medium text-foreground block">{workOrder.asset.name}</span>
              <span className="font-mono text-emerald-400 block mt-0.5">{workOrder.asset.assetCode}</span>
            </div>
          </div>

          <div>
            <span className="text-muted-foreground block mb-1.5 text-[10px] font-mono uppercase tracking-wider font-semibold">Assigned Technician</span>
            <div className="rounded-xl border border-white/[0.08] bg-card/50 p-3.5 backdrop-blur-sm text-xs">
              {workOrder.technician ? (
                <span className="font-medium text-foreground">{workOrder.technician.firstName} {workOrder.technician.lastName}</span>
              ) : (
                <span className="text-muted-foreground italic">Unassigned</span>
              )}
            </div>
          </div>

          {/* Contextual Actions */}
          <div className="pt-4 border-t border-white/[0.08] flex flex-col gap-2.5">
            {workOrder.status === "OPEN" && (
              <Button disabled={isPending} onClick={handleAssignToMe} className="w-full h-9 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950/40 border border-emerald-400/20">
                <UserPlus className="mr-1.5 h-3.5 w-3.5" />
                Assign to Me
              </Button>
            )}
            
            {workOrder.status === "ASSIGNED" && workOrder.technicianId === currentUserId && (
              <Button disabled={isPending} onClick={() => handleStatusChange("IN_PROGRESS")} className="w-full h-9 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950/40 border border-emerald-400/20">
                <Play className="mr-1.5 h-3.5 w-3.5" />
                Start Work
              </Button>
            )}

            {workOrder.status === "IN_PROGRESS" && workOrder.technicianId === currentUserId && (
              <div className="flex gap-2">
                <Button disabled={isPending} variant="outline" onClick={() => handleStatusChange("ON_HOLD")} className="w-full h-9 text-xs border-white/[0.08] bg-card/60 text-foreground/80 hover:bg-white/[0.08]">
                  <Pause className="mr-1.5 h-3.5 w-3.5" />
                  Put On Hold
                </Button>
                <Button disabled={isPending} onClick={() => handleStatusChange("COMPLETED")} className="w-full h-9 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950/40 border border-emerald-400/20">
                  <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                  Complete
                </Button>
              </div>
            )}

            {workOrder.status === "ON_HOLD" && workOrder.technicianId === currentUserId && (
              <Button disabled={isPending} onClick={() => handleStatusChange("IN_PROGRESS")} className="w-full h-9 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950/40 border border-emerald-400/20">
                <Play className="mr-1.5 h-3.5 w-3.5" />
                Resume Work
              </Button>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}