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
      className="w-full shrink-0 border-r border-white/[0.08] bg-background/50 backdrop-blur-md flex flex-col h-full transition-colors"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="p-4 border-b border-white/[0.08]">
        <h2 className="text-xs font-mono font-bold text-muted-foreground uppercase tracking-wider">UNSCHEDULED</h2>
        <p className="text-xs text-muted-foreground mt-1 font-mono">{workOrders.length} work orders</p>
      </div>
      
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {workOrders.map((wo) => (
          <DraggableWorkOrder key={wo.id} workOrder={wo} currentUserId={currentUserId} />
        ))}
        {workOrders.length === 0 && (
          <div className="text-center p-6 text-xs font-mono text-muted-foreground border border-dashed border-white/[0.12] rounded-xl">
            No unscheduled work orders
          </div>
        )}
      </div>
    </div>
  );
}
