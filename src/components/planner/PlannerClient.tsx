"use client";

import { useTransition, useOptimistic, useState } from "react";
import { cn } from "@/lib/utils";
import { PlannerHeader } from "./PlannerHeader";
import { PlannerFilters } from "./PlannerFilters";
import { PlannerBacklog } from "./PlannerBacklog";
import { PlannerBoard } from "./PlannerBoard";
import { rescheduleWorkOrder } from "@/app/actions/work-orders";

export type PlannerWorkOrder = {
  id: string;
  workOrderNumber: string;
  title: string;
  priority: any;
  status: any;
  scheduledDate: Date | string | null;
  dueDate?: Date | string | null;
  asset?: { id: string; name: string; assetCode: string } | null;
  assignments?: Array<{ user: { id: string; firstName: string | null; lastName: string | null } }>;
  [key: string]: any;
};

interface PlannerClientProps {
  workOrders: any[];
  technicians: Array<{ id: string; firstName: string | null; lastName: string | null; email: string }>;
  assets: any[];
  currentUserId: string;
  baseDate: string;
  startDate: string;
  endDate: string;
}

export function PlannerClient({
  workOrders: initialWorkOrders,
  technicians,
  assets: _assets,
  currentUserId,
  baseDate,
  startDate,
  endDate,
}: PlannerClientProps) {
  void _assets;
  const [, startTransition] = useTransition();

  // React 19 native optimistic state for instant drag-and-drop response
  const [optimisticWorkOrders, setOptimisticWorkOrders] = useOptimistic(
    initialWorkOrders,
    (current, update: { workOrderId: string; newDateString: string | null }) =>
      current.map((wo) => {
        if (wo.id === update.workOrderId) {
          return {
            ...wo,
            scheduledDate: update.newDateString ? new Date(update.newDateString) : null,
          };
        }
        return wo;
      })
  );

  const handleReschedule = async (workOrderId: string, newDateString: string | null) => {
    startTransition(async () => {
      setOptimisticWorkOrders({ workOrderId, newDateString });
      try {
        await rescheduleWorkOrder(workOrderId, newDateString);
      } catch (error) {
        console.error("Failed to reschedule work order:", error);
      }
    });
  };

  const scheduledWorkOrders = optimisticWorkOrders.filter((wo) => wo.scheduledDate !== null);
  const unscheduledWorkOrders = optimisticWorkOrders.filter((wo) => wo.scheduledDate === null);
  const [mobileTab, setMobileTab] = useState<"board" | "backlog">("board");

  return (
    <div className="flex flex-col w-full h-full">
      <PlannerHeader baseDate={baseDate} />

      <div className="border-b border-border bg-background/80 p-3.5 sm:p-4">
        <PlannerFilters technicians={technicians} currentUserId={currentUserId} />
      </div>

      {/* Mobile Tab Switcher */}
      <div className="flex md:hidden border-b border-border bg-background p-2 gap-2">
        <button
          type="button"
          onClick={() => setMobileTab("board")}
          className={cn(
            "flex-1 py-1.5 px-3 rounded-md text-xs font-medium transition-colors text-center border",
            mobileTab === "board"
              ? "bg-primary text-primary-foreground border-transparent shadow-sm"
              : "text-muted-foreground border-transparent hover:bg-muted"
          )}
        >
          Calendar ({scheduledWorkOrders.length})
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("backlog")}
          className={cn(
            "flex-1 py-1.5 px-3 rounded-md text-xs font-medium transition-colors text-center border",
            mobileTab === "backlog"
              ? "bg-primary text-primary-foreground border-transparent shadow-sm"
              : "text-muted-foreground border-transparent hover:bg-muted"
          )}
        >
          Backlog ({unscheduledWorkOrders.length})
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className={cn("h-full", mobileTab === "backlog" ? "w-full md:w-[280px]" : "hidden md:flex md:w-[280px]")}>
          <PlannerBacklog
            workOrders={unscheduledWorkOrders}
            onReschedule={handleReschedule}
            currentUserId={currentUserId}
          />
        </div>
        <div className={cn("flex-1 h-full overflow-x-auto", mobileTab === "board" ? "flex" : "hidden md:flex")}>
          <PlannerBoard
            workOrders={scheduledWorkOrders}
            startDate={startDate}
            endDate={endDate}
            onReschedule={handleReschedule}
            currentUserId={currentUserId}
          />
        </div>
      </div>
    </div>
  );
}
