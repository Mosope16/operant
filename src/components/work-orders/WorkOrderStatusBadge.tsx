import { WorkOrderStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";

export function WorkOrderStatusBadge({ status }: { status: WorkOrderStatus }) {
  const statusConfig = {
    OPEN: { label: "Open", className: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20 hover:bg-yellow-500/20" },
    ASSIGNED: { label: "Assigned", className: "bg-blue-500/10 text-blue-500 border-blue-500/20 hover:bg-blue-500/20" },
    IN_PROGRESS: { label: "In Progress", className: "bg-purple-500/10 text-purple-500 border-purple-500/20 hover:bg-purple-500/20" },
    ON_HOLD: { label: "On Hold", className: "bg-gray-500/10 text-gray-500 border-gray-500/20 hover:bg-gray-500/20" },
    COMPLETED: { label: "Completed", className: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500/20" },
    CANCELLED: { label: "Cancelled", className: "bg-red-500/10 text-red-500 border-red-500/20 hover:bg-red-500/20" },
  };

  const config = statusConfig[status];

  return (
    <Badge variant="outline" className={config.className}>
      {config.label}
    </Badge>
  );
}
