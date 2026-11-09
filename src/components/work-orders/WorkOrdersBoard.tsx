"use client";

import { WorkOrder, Asset, User, WorkOrderStatus } from "@prisma/client";
import { WorkOrderColumn } from "./WorkOrderColumn";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

type WorkOrderWithRelations = WorkOrder & {
  asset: Asset;
  technician: (Pick<User, "id" | "firstName" | "lastName" | "email" | "role"> & Partial<User>) | null;
};

interface WorkOrdersBoardProps {
  workOrders: WorkOrderWithRelations[];
  onCardClick: (wo: WorkOrderWithRelations) => void;
}

export function WorkOrdersBoard({ workOrders, onCardClick }: WorkOrdersBoardProps) {
  // Filter out CANCELLED from the board as requested by user
  const boardOrders = workOrders.filter(wo => wo.status !== "CANCELLED");

  // Group by status
  const open = boardOrders.filter(wo => wo.status === "OPEN");
  const assigned = boardOrders.filter(wo => wo.status === "ASSIGNED");
  const inProgress = boardOrders.filter(wo => wo.status === "IN_PROGRESS");
  const onHold = boardOrders.filter(wo => wo.status === "ON_HOLD");
  const completed = boardOrders.filter(wo => wo.status === "COMPLETED");

  return (
    <ScrollArea className="w-full pb-4">
      <div className="flex items-stretch gap-4 h-[calc(100vh-280px)] min-h-[500px]">
        <WorkOrderColumn title="OPEN" status="OPEN" workOrders={open} onCardClick={onCardClick} />
        <WorkOrderColumn title="ASSIGNED" status="ASSIGNED" workOrders={assigned} onCardClick={onCardClick} />
        <WorkOrderColumn title="IN PROGRESS" status="IN_PROGRESS" workOrders={inProgress} onCardClick={onCardClick} />
        <WorkOrderColumn title="ON HOLD" status="ON_HOLD" workOrders={onHold} onCardClick={onCardClick} />
        <WorkOrderColumn title="COMPLETED" status="COMPLETED" workOrders={completed} onCardClick={onCardClick} />
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
