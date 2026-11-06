"use client";

import { PlannerWorkOrder } from "./PlannerClient";
import { useState } from "react";
import { WorkOrderDetailSheet } from "@/components/work-orders/WorkOrderDetailSheet";
import { Badge } from "@/components/ui/badge";

export function DraggableWorkOrder({ workOrder, currentUserId }: { workOrder: PlannerWorkOrder, currentUserId: string }) {
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData("workOrderId", workOrder.id);
    e.dataTransfer.effectAllowed = "move";
    setTimeout(() => {
      if (e.target instanceof HTMLElement) {
        e.target.style.opacity = "0.5";
      }
    }, 0);
  };

  const handleDragEnd = (e: React.DragEvent) => {
    if (e.target instanceof HTMLElement) {
      e.target.style.opacity = "1";
    }
  };

  return (
    <>
      <div 
        draggable
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onClick={() => setIsSheetOpen(true)}
        className="bg-muted border border-border rounded-lg p-3 cursor-grab active:cursor-grabbing hover:border-border transition-colors group shadow-sm flex flex-col min-h-[110px]"
      >
        <div className="text-[11px] text-muted-foreground mb-1 font-semibold tracking-wide">{workOrder.workOrderNumber}</div>
        <div className="font-medium text-foreground text-sm leading-tight mb-2 group-hover:text-emerald-400 transition-colors line-clamp-2">
          {workOrder.title}
        </div>
        
        {workOrder.asset && (
          <div className="text-xs text-muted-foreground mb-3 truncate flex items-center gap-1.5 mt-auto">
            <div className="w-1.5 h-1.5 rounded-full bg-muted/80 shrink-0"></div>
            <span className="truncate">{workOrder.asset.name}</span>
          </div>
        )}
        
        <div className="flex items-center justify-between">
          <Badge 
            variant="outline" 
            className={
              workOrder.priority === "CRITICAL" ? "border-red-900/50 text-red-400 bg-red-950/20" :
              workOrder.priority === "HIGH" ? "border-orange-900/50 text-orange-400 bg-orange-950/20" :
              workOrder.priority === "MEDIUM" ? "border-amber-900/50 text-amber-400 bg-amber-950/20" :
              "border-emerald-900/50 text-emerald-400 bg-emerald-950/20"
            }
          >
            {workOrder.priority}
          </Badge>
          
          <div className="text-[11px] font-medium text-muted-foreground truncate max-w-[80px]">
            {workOrder.technician ? workOrder.technician.firstName : "Unassigned"}
          </div>
        </div>
      </div>
      
      <WorkOrderDetailSheet 
        workOrder={workOrder as any}
        isOpen={isSheetOpen}
        onOpenChange={setIsSheetOpen}
        currentUserId={currentUserId}
      />
    </>
  );
}
