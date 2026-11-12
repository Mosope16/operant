import { WorkOrder, Asset, User, WorkOrderPriority } from "@prisma/client";
import { WorkOrderStatusBadge } from "./WorkOrderStatusBadge";
import { format } from "date-fns";
import { Clock, AlertTriangle, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type WorkOrderWithRelations = WorkOrder & {
  asset: Asset;
  technician: (Pick<User, "id" | "firstName" | "lastName" | "email" | "role"> & Partial<User>) | null;
};

interface WorkOrderCardProps {
  workOrder: WorkOrderWithRelations;
  onClick: (wo: WorkOrderWithRelations) => void;
}

export function WorkOrderCard({ workOrder, onClick }: WorkOrderCardProps) {
  const isOverdue = workOrder.dueDate && new Date(workOrder.dueDate) < new Date() && !["COMPLETED", "CANCELLED"].includes(workOrder.status);

  return (
    <div 
      onClick={() => onClick(workOrder)}
      className="group relative rounded-xl border border-white/[0.08] bg-card/60 backdrop-blur-md shadow-md p-3.5 sm:p-4 cursor-pointer hover:border-emerald-500/40 hover:bg-card/80 hover:shadow-lg transition-all text-xs sm:text-sm space-y-3"
    >
      <div className="flex justify-between items-start gap-2">
        <div className="font-mono text-xs font-semibold text-emerald-400 truncate">
          {workOrder.workOrderNumber}
        </div>
        <div className="shrink-0 flex items-center gap-1">
          {isOverdue && (
            <span className="inline-flex items-center rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400 px-1.5 py-0.5 text-[10px] font-mono font-medium">
              Overdue
            </span>
          )}
          {workOrder.priority === "CRITICAL" && (
            <span className="inline-flex items-center rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400 px-1.5 py-0.5 text-[10px] font-mono font-medium">
              Critical
            </span>
          )}
          {workOrder.priority === "HIGH" && (
            <span className="inline-flex items-center rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 px-1.5 py-0.5 text-[10px] font-mono font-medium">
              High
            </span>
          )}
        </div>
      </div>
      
      <div className="font-semibold text-foreground text-sm line-clamp-2 leading-snug group-hover:text-emerald-300 transition-colors">
        {workOrder.title}
      </div>

      <div className="text-muted-foreground flex flex-col gap-1.5 text-xs">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <span className="text-[9px] font-bold text-emerald-400 font-mono">A</span>
          </div>
          <span className="truncate font-mono text-xs text-foreground/80">{workOrder.asset.assetCode}</span>
          <span className="truncate text-muted-foreground">• {workOrder.asset.name}</span>
        </div>
        
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0">
            <span className="text-[9px] font-bold text-cyan-400">
              {workOrder.technician ? workOrder.technician.firstName?.[0] || 'U' : '?'}
            </span>
          </div>
          <span className="truncate text-xs">
            {workOrder.technician 
              ? `${workOrder.technician.firstName} ${workOrder.technician.lastName}` 
              : "Unassigned"}
          </span>
        </div>

        {workOrder.dueDate && (
          <div className={`flex items-center gap-1.5 font-mono text-[11px] ${isOverdue ? 'text-rose-400 font-medium' : 'text-muted-foreground'}`}>
            <Clock className="w-3 h-3" />
            <span>Due {format(new Date(workOrder.dueDate), "MMM d")}</span>
          </div>
        )}
      </div>

      <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between">
        <WorkOrderStatusBadge status={workOrder.status} />
        {workOrder.estimatedCost && (
          <span className="text-[11px] font-mono text-muted-foreground">
            ${Number(workOrder.estimatedCost).toFixed(2)}
          </span>
        )}
      </div>
    </div>
  );
}