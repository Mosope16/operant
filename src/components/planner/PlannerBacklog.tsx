"use client";

import { PlannerWorkOrder } from "./PlannerClient";
import { DraggableWorkOrder } from "./DraggableWorkOrder";

interface PlannerBacklogProps {
  workOrders: PlannerWorkOrder[];
  onReschedule: (id: string, date: string | null) => void;
  currentUserId: string;
}

export function PlannerBacklog({ workOrders, onReschedule, currentUserId }: PlannerBacklogProps) {
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // allow drop
    e.currentTarget.classList.add("bg-muted/50");
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.currentTarget.classList.remove("bg-muted/50");
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.classList.remove("bg-muted/50");
    const workOrderId = e.dataTransfer.getData("workOrderId");
    if (workOrderId) {
      onReschedule(workOrderId, null);
    }
  };

  return (
    <div 
      className="w-[280px] shrink-0 border-r border-border bg-background flex flex-col h-full transition-colors"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="p-4 border-b border-border">
        <h2 className="text-sm font-bold text-foreground/80 tracking-wider">UNSCHEDULED</h2>
        <p className="text-xs text-muted-foreground mt-1">{workOrders.length} work orders</p>
      </div>
      
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {workOrders.map((wo) => (
          <DraggableWorkOrder key={wo.id} workOrder={wo} currentUserId={currentUserId} />
        ))}
        {workOrders.length === 0 && (
          <div className="text-center p-6 text-sm text-muted-foreground border border-dashed border-border rounded-lg">
            No unscheduled work orders
          </div>
        )}
      </div>
    </div>
  );
}
