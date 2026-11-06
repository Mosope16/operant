import { Badge } from "@/components/ui/badge";
import { AlertCircle, Clock, CheckCircle2, PauseCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface MaintenancePlanBadgeProps {
  isActive: boolean;
  isOverdue: boolean;
  isDueSoon: boolean;
  daysUntilDue: number;
  className?: string;
}

export function MaintenancePlanBadge({
  isActive,
  isOverdue,
  isDueSoon,
  daysUntilDue,
  className,
}: MaintenancePlanBadgeProps) {
  if (!isActive) {
    return (
      <Badge
        variant="outline"
        className={cn("bg-muted text-muted-foreground border-border gap-1 text-xs font-medium", className)}
      >
        <PauseCircle className="h-3 w-3" />
        Paused
      </Badge>
    );
  }

  if (isOverdue) {
    const days = Math.abs(daysUntilDue);
    return (
      <Badge
        variant="outline"
        className={cn(
          "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20 gap-1 text-xs font-semibold",
          className
        )}
      >
        <AlertCircle className="h-3 w-3" />
        {days === 0 ? "Due Today" : `${days}d Overdue`}
      </Badge>
    );
  }

  if (isDueSoon) {
    return (
      <Badge
        variant="outline"
        className={cn(
          "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 gap-1 text-xs font-semibold",
          className
        )}
      >
        <Clock className="h-3 w-3" />
        Due in {daysUntilDue}d
      </Badge>
    );
  }

  return (
    <Badge
      variant="outline"
      className={cn(
        "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 gap-1 text-xs font-medium",
        className
      )}
    >
      <CheckCircle2 className="h-3 w-3" />
      On Schedule ({daysUntilDue}d)
    </Badge>
  );
}

