"use client";

import { useTransition, useOptimistic } from "react";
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

  return (
    <div className="flex flex-col w-full h-full">
      <PlannerHeader baseDate={baseDate} />

      <div className="border-b border-border bg-background/80 p-4">
        <PlannerFilters technicians={technicians} currentUserId={currentUserId} />
      </div>

      <div className="flex flex-1 overflow-hidden">
        <PlannerBacklog
          workOrders={unscheduledWorkOrders}
          onReschedule={handleReschedule}
          currentUserId={currentUserId}
        />
        <PlannerBoard
          workOrders={scheduledWorkOrders}
          startDate={startDate}
          endDate={endDate}
          onReschedule={handleReschedule}
          currentUserId={currentUserId}
        />
      </div>
    </div>
  );
}
