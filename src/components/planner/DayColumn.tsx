"use client";

import { PlannerWorkOrder } from "./PlannerClient";
import { format, isToday } from "date-fns";
import { DraggableWorkOrder } from "./DraggableWorkOrder";
import { cn } from "@/lib/utils";

interface DayColumnProps {
  date: Date;
  workOrders: PlannerWorkOrder[];
  onReschedule: (id: string, date: string | null) => void;
  currentUserId: string;
}

export function DayColumn({ date, workOrders, onReschedule, currentUserId }: DayColumnProps) {
  const today = isToday(date);
  
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // allow drop
    e.currentTarget.classList.add("bg-muted/20");
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.currentTarget.classList.remove("bg-muted/20");
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.classList.remove("bg-muted/20");
    const workOrderId = e.dataTransfer.getData("workOrderId");
    if (workOrderId) {
      onReschedule(workOrderId, date.toISOString());
    }
  };

  return (
    <div 
      className={cn(
        "flex-1 flex flex-col border-r border-white/[0.08] transition-colors h-full",
        today ? "bg-emerald-500/[0.03]" : ""
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className={cn(
        "text-center py-3 border-b border-white/[0.08]",
        today ? "border-emerald-500/30" : ""
      )}>
        <div className="text-xs font-mono font-semibold text-muted-foreground mb-1 uppercase tracking-wider">{format(date, "EEE")}</div>
        <div className={cn(
          "text-xl font-mono font-bold",
          today ? "text-emerald-400" : "text-foreground/80"
        )}>
          {format(date, "d")}
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {workOrders.map(wo => (
          <DraggableWorkOrder key={wo.id} workOrder={wo} currentUserId={currentUserId} />
        ))}
      </div>
    </div>
  );
}
