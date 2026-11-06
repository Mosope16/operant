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
          className={cn("bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 font-medium", className)}
        >
          Submitted
        </Badge>
      );
    case "UNDER_REVIEW":
      return (
        <Badge
          variant="outline"
          className={cn("bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20 font-medium", className)}
        >
          Under Review
        </Badge>
      );
    case "APPROVED":
      return (
        <Badge
          variant="outline"
          className={cn("bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 font-medium", className)}
        >
          Approved
        </Badge>
      );
    case "CONVERTED_TO_WORK_ORDER":
      return (
        <Badge
          variant="outline"
          className={cn("bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20 font-medium", className)}
        >
          Work Order Created
        </Badge>
      );
    case "REJECTED":
      return (
        <Badge
          variant="outline"
          className={cn("bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20 font-medium", className)}
        >
          Rejected
        </Badge>
      );
    case "CLOSED":
      return (
        <Badge
          variant="outline"
          className={cn("bg-muted text-muted-foreground border-border font-medium", className)}
        >
          Closed
        </Badge>
      );
    default:
      return (
        <Badge variant="outline" className={className}>
          {status}
        </Badge>
      );
  }
}

export function RequestPriorityBadge({ priority, className }: { priority: WorkOrderPriority; className?: string }) {
  switch (priority) {
    case "CRITICAL":
      return (
        <Badge variant="outline" className={cn("bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20 text-xs font-semibold", className)}>
          Critical
        </Badge>
      );
    case "HIGH":
      return (
        <Badge variant="outline" className={cn("bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 text-xs font-semibold", className)}>
          High
        </Badge>
      );
    case "MEDIUM":
      return (
        <Badge variant="outline" className={cn("bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20 text-xs", className)}>
          Medium
        </Badge>
      );
    case "LOW":
      return (
        <Badge variant="outline" className={cn("bg-muted text-muted-foreground border-border text-xs", className)}>
          Low
        </Badge>
      );
    default:
      return null;
  }
}

