import { Badge } from "@/components/ui/badge";
import { RequestStatus, WorkOrderPriority } from "@prisma/client";
import { cn } from "@/lib/utils";

interface RequestStatusBadgeProps {
  status: RequestStatus;
  className?: string;
}

export function RequestStatusBadge({ status, className }: RequestStatusBadgeProps) {
  switch (status) {
    case "SUBMITTED":
      return (
        <Badge
          variant="outline"
          className={cn("rounded-full bg-amber-500/10 text-amber-400 border-amber-500/25 text-[11px] font-mono font-medium backdrop-blur-sm", className)}
        >
          Submitted
        </Badge>
      );
    case "UNDER_REVIEW":
      return (
        <Badge
          variant="outline"
          className={cn("rounded-full bg-blue-500/10 text-blue-400 border-blue-500/25 text-[11px] font-mono font-medium backdrop-blur-sm", className)}
        >
          Under Review
        </Badge>
      );
    case "APPROVED":
      return (
        <Badge
          variant="outline"
          className={cn("rounded-full bg-emerald-500/10 text-emerald-400 border-emerald-500/25 text-[11px] font-mono font-medium backdrop-blur-sm", className)}
        >
          Approved
        </Badge>
      );
    case "CONVERTED_TO_WORK_ORDER":
      return (
        <Badge
          variant="outline"
          className={cn("rounded-full bg-cyan-500/10 text-cyan-400 border-cyan-500/25 text-[11px] font-mono font-medium backdrop-blur-sm", className)}
        >
          Work Order Created
        </Badge>
      );
    case "REJECTED":
      return (
        <Badge
          variant="outline"
          className={cn("rounded-full bg-rose-500/10 text-rose-400 border-rose-500/25 text-[11px] font-mono font-medium backdrop-blur-sm", className)}
        >
          Rejected
        </Badge>
      );
    case "CLOSED":
      return (
        <Badge
          variant="outline"
          className={cn("rounded-full bg-zinc-500/10 text-zinc-400 border-zinc-500/20 text-[11px] font-mono font-medium backdrop-blur-sm", className)}
        >
          Closed
        </Badge>
      );
    default:
      return (
        <Badge variant="outline" className={cn("rounded-full text-[11px] font-mono", className)}>
          {status}
        </Badge>
      );
  }
}

export function RequestPriorityBadge({ priority, className }: { priority: WorkOrderPriority; className?: string }) {
  switch (priority) {
    case "CRITICAL":
      return (
        <Badge variant="outline" className={cn("rounded-full bg-rose-500/15 text-rose-400 border-rose-500/30 text-[10px] font-mono font-medium", className)}>
          Critical
        </Badge>
      );
    case "HIGH":
      return (
        <Badge variant="outline" className={cn("rounded-full bg-amber-500/15 text-amber-400 border-amber-500/30 text-[10px] font-mono font-medium", className)}>
          High
        </Badge>
      );
    case "MEDIUM":
      return (
        <Badge variant="outline" className={cn("rounded-full bg-emerald-500/10 text-emerald-400 border-emerald-500/25 text-[10px] font-mono font-medium", className)}>
          Medium
        </Badge>
      );
    case "LOW":
      return (
        <Badge variant="outline" className={cn("rounded-full bg-zinc-500/10 text-zinc-400 border-zinc-500/20 text-[10px] font-mono font-medium", className)}>
          Low
        </Badge>
      );
    default:
      return (
        <Badge variant="outline" className={cn("rounded-full text-[10px] font-mono", className)}>
          {priority}
        </Badge>
      );
  }
}