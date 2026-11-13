"use client";

import { WorkOrder, Asset, User } from "@prisma/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { WorkOrderStatusBadge } from "./WorkOrderStatusBadge";
import { format } from "date-fns";
import { assignWorkOrder, updateWorkOrderStatus } from "@/app/actions/work-orders";
import { useTransition } from "react";
import { CheckCircle2, Play, Pause, UserPlus, Pencil } from "lucide-react";

type WorkOrderWithRelations = WorkOrder & {
  asset: Asset;
  technician: (Pick<User, "id" | "firstName" | "lastName" | "email" | "role"> & Partial<User>) | null;
};

interface WorkOrderDetailSheetProps {
  workOrder: WorkOrderWithRelations | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  currentUserId: string;
  currentUserRole?: string;
  onEdit?: (workOrder: WorkOrderWithRelations) => void;
}

export function WorkOrderDetailSheet({
  workOrder,
  isOpen,
  onOpenChange,
  currentUserId,
  currentUserRole,
  onEdit,
}: WorkOrderDetailSheetProps) {
  const [isPending, startTransition] = useTransition();

  if (!workOrder) return null;

  const canExecute =
    !currentUserRole ||
    ["OWNER", "ADMIN", "MANAGER"].includes(currentUserRole) ||
    workOrder.technicianId === currentUserId;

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
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-md max-h-[90dvh] p-0 flex flex-col overflow-hidden border border-emerald-500/25 bg-popover/95 backdrop-blur-2xl shadow-2xl rounded-2xl">
        <div className="p-4 sm:p-6 relative border-b border-white/[0.08] shrink-0">
          <div className="absolute top-0 left-0 w-full h-full bg-emerald-500/5 blur-3xl pointer-events-none" />
          <DialogHeader>
            <div className="flex items-center justify-between pr-8">
              <span className="font-mono text-xs font-semibold text-emerald-400">{workOrder.workOrderNumber}</span>
              <div className="flex items-center gap-2">
                <WorkOrderStatusBadge status={workOrder.status} />
                {onEdit && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      onOpenChange(false);
                      onEdit(workOrder);
                    }}
                    className="h-7 px-2 text-xs text-muted-foreground hover:text-emerald-400 hover:bg-emerald-500/10"
                  >
                    <Pencil className="h-3.5 w-3.5 mr-1" />
                    Edit
                  </Button>
                )}
              </div>
            </div>
            <DialogTitle className="text-lg sm:text-xl font-bold tracking-tight text-foreground mt-2">{workOrder.title}</DialogTitle>
            {workOrder.description && (
              <DialogDescription className="mt-2 text-xs sm:text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                {workOrder.description}
              </DialogDescription>
            )}
          </DialogHeader>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 no-scrollbar">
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

          {/* Actual Cost & Completion Date if available */}
          {(workOrder.actualCost !== null || workOrder.completedAt) && (
            <div className="grid grid-cols-2 gap-3 text-xs">
              {workOrder.completedAt && (
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.04] p-3 backdrop-blur-sm">
                  <span className="text-muted-foreground block text-[10px] font-mono uppercase tracking-wider mb-1">Completed Date</span>
                  <span className="font-mono font-medium text-emerald-400">
                    {format(new Date(workOrder.completedAt), "MMM d, yyyy")}
                  </span>
                </div>
              )}
              {workOrder.actualCost !== null && (
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.04] p-3 backdrop-blur-sm">
                  <span className="text-muted-foreground block text-[10px] font-mono uppercase tracking-wider mb-1">Actual Cost</span>
                  <span className="font-mono font-medium text-foreground">
                    ${Number(workOrder.actualCost).toFixed(2)}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Notes / Hold Reason / Completion Notes */}
          {workOrder.notes && (
            <div>
              <span className="text-muted-foreground block mb-1.5 text-[10px] font-mono uppercase tracking-wider font-semibold">Notes & Details</span>
              <div className="rounded-xl border border-white/[0.08] bg-card/50 p-3.5 backdrop-blur-sm text-xs whitespace-pre-wrap text-foreground/90 font-sans leading-relaxed">
                {workOrder.notes}
              </div>
            </div>
          )}
        </div>

        {/* Contextual Actions Sticky Footer */}
        <div className="shrink-0 p-3.5 sm:p-5 bg-card/60 backdrop-blur-md border-t border-white/[0.08] flex flex-col gap-2 z-10">
          {workOrder.status === "OPEN" && (
            <Button disabled={isPending} onClick={handleAssignToMe} className="w-full h-9 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950/40 border border-emerald-400/20">
              <UserPlus className="mr-1.5 h-3.5 w-3.5" />
              Assign to Me
            </Button>
          )}
          
          {workOrder.status === "ASSIGNED" && canExecute && (
            <Button disabled={isPending} onClick={() => handleStatusChange("IN_PROGRESS")} className="w-full h-9 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950/40 border border-emerald-400/20">
              <Play className="mr-1.5 h-3.5 w-3.5" />
              Start Work
            </Button>
          )}

          {workOrder.status === "IN_PROGRESS" && canExecute && (
            <div className="grid grid-cols-2 gap-2 w-full">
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

          {workOrder.status === "ON_HOLD" && canExecute && (
            <Button disabled={isPending} onClick={() => handleStatusChange("IN_PROGRESS")} className="w-full h-9 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950/40 border border-emerald-400/20">
              <Play className="mr-1.5 h-3.5 w-3.5" />
              Resume Work
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}