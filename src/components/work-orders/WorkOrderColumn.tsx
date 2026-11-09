import { WorkOrder, Asset, User, WorkOrderStatus } from "@prisma/client";
import { WorkOrderCard } from "./WorkOrderCard";

type WorkOrderWithRelations = WorkOrder & {
  asset: Asset;
  technician: (Pick<User, "id" | "firstName" | "lastName" | "email" | "role"> & Partial<User>) | null;
};

interface WorkOrderColumnProps {
  title: string;
  status: WorkOrderStatus;
  workOrders: WorkOrderWithRelations[];
  onCardClick: (wo: WorkOrderWithRelations) => void;
}

export function WorkOrderColumn({ title, status, workOrders, onCardClick }: WorkOrderColumnProps) {
  return (
    <div className="flex flex-col w-[320px] min-w-[320px] max-w-[320px] bg-muted/30 rounded-lg border h-full overflow-hidden shrink-0">
      <div className="p-3 border-b flex items-center justify-between bg-muted/50">
        <h3 className="font-semibold text-sm tracking-tight">{title}</h3>
        <span className="text-xs font-medium text-muted-foreground bg-background px-2 py-0.5 rounded-full border shadow-sm">
          {workOrders.length}
        </span>
      </div>
      
      <div className="flex-1 p-3 overflow-y-auto space-y-3">
        {workOrders.length === 0 ? (
          <div className="h-24 flex items-center justify-center text-xs text-muted-foreground italic border-2 border-dashed rounded-lg">
            No work orders
          </div>
        ) : (
          workOrders.map(wo => (
            <WorkOrderCard 
              key={wo.id} 
              workOrder={wo} 
              onClick={onCardClick}
            />
          ))
        )}
      </div>
    </div>
  );
}
