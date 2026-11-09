import { WorkOrder, Asset, User, WorkOrderPriority } from "@prisma/client";
import { WorkOrderStatusBadge } from "./WorkOrderStatusBadge";
import { format } from "date-fns";
import { Clock, AlertCircle } from "lucide-react";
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
      className="bg-card text-card-foreground border rounded-lg shadow-sm p-4 cursor-pointer hover:shadow-md hover:border-emerald-500/50 transition-all text-sm space-y-3"
    >
      <div className="flex justify-between items-start gap-2">
        <div className="font-medium text-emerald-600 truncate">
          {workOrder.workOrderNumber}
        </div>
        <div className="shrink-0 flex gap-1">
          {isOverdue && <Badge variant="destructive" className="h-5 text-[10px] px-1.5">Overdue</Badge>}
          {workOrder.priority === "CRITICAL" && <Badge variant="destructive" className="h-5 text-[10px] px-1.5">Critical</Badge>}
          {workOrder.priority === "HIGH" && <Badge className="bg-orange-500 hover:bg-orange-600 h-5 text-[10px] px-1.5">High</Badge>}
        </div>
      </div>
      
      <div className="font-semibold line-clamp-2 leading-tight">
        {workOrder.title}
      </div>

      <div className="text-muted-foreground flex flex-col gap-1 text-xs">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-emerald-500/10 flex items-center justify-center shrink-0">
            <span className="text-[8px] font-bold text-emerald-600">A</span>
          </div>
          <span className="truncate">{workOrder.asset.assetCode} • {workOrder.asset.name}</span>
        </div>
        
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
            <span className="text-[8px] font-bold text-blue-600">
              {workOrder.technician ? workOrder.technician.firstName?.[0] || 'U' : '?'}
            </span>
          </div>
          <span className="truncate">
            {workOrder.technician 
              ? `${workOrder.technician.firstName} ${workOrder.technician.lastName}` 
              : "Unassigned"}
          </span>
        </div>

        {workOrder.dueDate && (
          <div className={`flex items-center gap-1.5 ${isOverdue ? 'text-destructive font-medium' : ''}`}>
            <Clock className="w-3.5 h-3.5" />
            <span>Due {format(new Date(workOrder.dueDate), "MMM d")}</span>
          </div>
        )}
      </div>

      <div className="pt-1 flex items-center justify-between">
        <WorkOrderStatusBadge status={workOrder.status} />
        {workOrder.estimatedCost && (
          <span className="text-xs text-muted-foreground font-medium">
            ${Number(workOrder.estimatedCost).toFixed(2)}
          </span>
        )}
      </div>
    </div>
  );
}
