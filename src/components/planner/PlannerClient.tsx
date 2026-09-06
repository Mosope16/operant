"use client";

import { useState, useTransition, useMemo } from "react";
import { WorkOrder, User, Asset } from "@prisma/client";
import { PlannerHeader } from "./PlannerHeader";
import { PlannerFilters } from "./PlannerFilters";
import { PlannerBoard } from "./PlannerBoard";
import { PlannerBacklog } from "./PlannerBacklog";
import { rescheduleWorkOrder } from "@/app/actions/work-orders";

export type PlannerWorkOrder = WorkOrder & {
  asset: Asset;
  technician: User | null;
};

interface PlannerClientProps {
  workOrders: PlannerWorkOrder[];
  technicians: User[];
  assets: Asset[];
  currentUserId: string;
  baseDate: string;
  startDate: string;
  endDate: string;
}

export function PlannerClient({
  workOrders: initialWorkOrders,
  technicians,
  assets,
  currentUserId,
  baseDate,
  startDate,
  endDate,
}: PlannerClientProps) {
  // We use optimistic state for drag-and-drop to make the UI feel instant
  const [optimisticWorkOrders, setOptimisticWorkOrders] = useState(initialWorkOrders);
  const [isPending, startTransition] = useTransition();

  // Reset optimistic state when props change
  useMemo(() => {
    setOptimisticWorkOrders(initialWorkOrders);
  }, [initialWorkOrders]);

  const handleReschedule = async (workOrderId: string, newDateString: string | null) => {
    // 1. Optimistic update
    const previousState = [...optimisticWorkOrders];
    
    setOptimisticWorkOrders(current =>
      current.map(wo => {
        if (wo.id === workOrderId) {
          // Parse the newDateString into a Date object for the optimistic state
          return { ...wo, scheduledDate: newDateString ? new Date(newDateString) : null };
        }
        return wo;
      })
    );

    // 2. Server Action
    startTransition(async () => {
      try {
        await rescheduleWorkOrder(workOrderId, newDateString);
      } catch (error) {
        // Revert on failure
        setOptimisticWorkOrders(previousState);
        console.error(error);
      }
    });
  };

  const scheduledWorkOrders = optimisticWorkOrders.filter(wo => wo.scheduledDate !== null);
  const unscheduledWorkOrders = optimisticWorkOrders.filter(wo => wo.scheduledDate === null);

  return (
    <div className="flex flex-col w-full h-full">
      <PlannerHeader baseDate={baseDate} />
      
      <div className="border-b border-slate-800 bg-[#0a0f12]/80 p-4">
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
