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
        className="w-full sm:max-w-md overflow-y-auto data-[side=bottom]:max-h-[90vh] data-[side=bottom]:rounded-t-2xl"
      >
        <SheetHeader className="mb-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-emerald-600">{workOrder.workOrderNumber}</span>
            <WorkOrderStatusBadge status={workOrder.status} />
          </div>
          <SheetTitle className="text-xl mt-2">{workOrder.title}</SheetTitle>
          {workOrder.description && (
            <SheetDescription className="mt-4 text-sm whitespace-pre-wrap">
              {workOrder.description}
            </SheetDescription>
          )}
        </SheetHeader>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground block mb-1">Priority</span>
              {workOrder.priority === "CRITICAL" && <Badge variant="destructive">Critical</Badge>}
              {workOrder.priority === "HIGH" && <Badge className="bg-orange-500 hover:bg-orange-600">High</Badge>}
              {workOrder.priority === "MEDIUM" && <span className="font-medium">Medium</span>}
              {workOrder.priority === "LOW" && <span className="font-medium">Low</span>}
            </div>
            <div>
              <span className="text-muted-foreground block mb-1">Due Date</span>
              <span className="font-medium">
                {workOrder.dueDate ? format(new Date(workOrder.dueDate), "MMM d, yyyy") : "No due date"}
              </span>
            </div>
          </div>

          <div>
            <span className="text-muted-foreground block mb-1 text-sm uppercase tracking-wider font-semibold">Asset</span>
            <div className="bg-muted p-3 rounded-md text-sm">
              <span className="font-medium block">{workOrder.asset.name}</span>
              <span className="text-muted-foreground block">{workOrder.asset.assetCode}</span>
            </div>
          </div>

          <div>
            <span className="text-muted-foreground block mb-1 text-sm uppercase tracking-wider font-semibold">Assigned To</span>
            <div className="bg-muted p-3 rounded-md text-sm">
              {workOrder.technician ? (
                <span className="font-medium">{workOrder.technician.firstName} {workOrder.technician.lastName}</span>
              ) : (
                <span className="text-muted-foreground italic">Unassigned</span>
              )}
            </div>
          </div>

          {/* Contextual Actions */}
          <div className="pt-6 border-t mt-6 flex flex-col gap-2">
            {workOrder.status === "OPEN" && (
              <Button disabled={isPending} onClick={handleAssignToMe} className="w-full bg-emerald-600 hover:bg-emerald-700 text-foreground">
                Assign to Me
              </Button>
            )}
            
            {workOrder.status === "ASSIGNED" && workOrder.technicianId === currentUserId && (
              <Button disabled={isPending} onClick={() => handleStatusChange("IN_PROGRESS")} className="w-full bg-emerald-600 hover:bg-emerald-700 text-foreground">
                Start Work
              </Button>
            )}

            {workOrder.status === "IN_PROGRESS" && workOrder.technicianId === currentUserId && (
              <div className="flex gap-2">
                <Button disabled={isPending} variant="outline" onClick={() => handleStatusChange("ON_HOLD")} className="w-full">
                  Put On Hold
                </Button>
                {/* Normally we'd open a completion dialog here to gather parts/cost, but for MVP we can just mark it */}
                <Button disabled={isPending} onClick={() => handleStatusChange("COMPLETED")} className="w-full bg-emerald-600 hover:bg-emerald-700 text-foreground">
                  Complete
                </Button>
              </div>
            )}

            {workOrder.status === "ON_HOLD" && workOrder.technicianId === currentUserId && (
              <Button disabled={isPending} onClick={() => handleStatusChange("IN_PROGRESS")} className="w-full bg-emerald-600 hover:bg-emerald-700 text-foreground">
                Resume Work
              </Button>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
