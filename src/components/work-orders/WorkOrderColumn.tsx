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
    <div className="flex flex-col w-[320px] min-w-[320px] max-w-[320px] rounded-xl border border-white/[0.08] bg-card/30 backdrop-blur-md h-full overflow-hidden shrink-0 shadow-md">
      <div className="p-3.5 border-b border-white/[0.06] flex items-center justify-between bg-white/[0.02]">
        <h3 className="font-mono text-xs font-semibold tracking-wider text-muted-foreground uppercase">{title}</h3>
        <span className="text-[11px] font-mono font-medium text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
          {workOrders.length}
        </span>
      </div>
      
      <div className="flex-1 p-3 overflow-y-auto space-y-3">
        {workOrders.length === 0 ? (
          <div className="h-28 flex items-center justify-center text-xs text-muted-foreground/60 italic border border-dashed border-white/[0.08] rounded-xl bg-white/[0.01]">
            No work orders in queue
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