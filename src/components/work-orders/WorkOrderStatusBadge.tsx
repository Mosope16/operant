import { WorkOrderStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";

export function WorkOrderStatusBadge({ status }: { status: WorkOrderStatus }) {
  const statusConfig: Record<WorkOrderStatus, { label: string; className: string }> = {
    OPEN: { 
      label: "Open", 
      className: "bg-amber-500/10 text-amber-400 border-amber-500/25 shadow-amber-950/20" 
    },
    ASSIGNED: { 
      label: "Assigned", 
      className: "bg-blue-500/10 text-blue-400 border-blue-500/25 shadow-blue-950/20" 
    },
    IN_PROGRESS: { 
      label: "In Progress", 
      className: "bg-cyan-500/10 text-cyan-400 border-cyan-500/25 shadow-cyan-950/20" 
    },
    ON_HOLD: { 
      label: "On Hold", 
      className: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" 
    },
    COMPLETED: { 
      label: "Completed", 
      className: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25 shadow-emerald-950/20" 
    },
    CANCELLED: { 
      label: "Cancelled", 
      className: "bg-rose-500/10 text-rose-400 border-rose-500/25 shadow-rose-950/20" 
    },
  };

  const config = statusConfig[status] || statusConfig.OPEN;

  return (
    <Badge 
      variant="outline" 
      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium backdrop-blur-sm transition-colors ${config.className}`}
    >
      {config.label}
    </Badge>
  );
}