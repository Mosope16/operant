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
        className="glass-card border-white/[0.08] hover:border-emerald-500/30 rounded-xl p-3 cursor-grab active:cursor-grabbing transition-all group shadow-xs flex flex-col min-h-[110px] relative overflow-hidden"
      >
        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
        <div className="text-[11px] font-mono text-muted-foreground mb-1 font-semibold tracking-wider">{workOrder.workOrderNumber}</div>
        <div className="font-medium text-foreground text-sm leading-tight mb-2 group-hover:text-emerald-400 transition-colors line-clamp-2">
          {workOrder.title}
        </div>
        
        {workOrder.asset && (
          <div className="text-xs text-muted-foreground mb-3 truncate flex items-center gap-1.5 mt-auto">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/60 shrink-0"></div>
            <span className="truncate">{workOrder.asset.name}</span>
          </div>
        )}
        
        <div className="flex items-center justify-between mt-auto">
          <Badge 
            variant="outline" 
            className={
              workOrder.priority === "CRITICAL" ? "bg-rose-500/10 text-rose-400 border-rose-500/20 text-[10px] font-mono rounded-full" :
              workOrder.priority === "HIGH" ? "bg-amber-500/10 text-amber-400 border-amber-500/20 text-[10px] font-mono rounded-full" :
              workOrder.priority === "MEDIUM" ? "bg-amber-500/10 text-amber-400 border-amber-500/20 text-[10px] font-mono rounded-full" :
              "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-[10px] font-mono rounded-full"
            }
          >
            {workOrder.priority}
          </Badge>
          
          <div className="text-[11px] font-mono text-muted-foreground truncate max-w-[80px]">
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
