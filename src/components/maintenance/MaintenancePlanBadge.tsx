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
        className={cn(
          "rounded-full bg-zinc-500/10 text-zinc-400 border-zinc-500/20 gap-1 text-[11px] font-mono font-medium backdrop-blur-sm",
          className
        )}
      >
        <PauseCircle className="h-3 w-3 shrink-0" />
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
          "rounded-full bg-rose-500/10 text-rose-400 border-rose-500/25 shadow-rose-950/20 gap-1 text-[11px] font-mono font-medium backdrop-blur-sm",
          className
        )}
      >
        <AlertCircle className="h-3 w-3 shrink-0" />
        {days === 0 ? "Due Today" : `${days}d Overdue`}
      </Badge>
    );
  }

  if (isDueSoon) {
    return (
      <Badge
        variant="outline"
        className={cn(
          "rounded-full bg-amber-500/10 text-amber-400 border-amber-500/25 shadow-amber-950/20 gap-1 text-[11px] font-mono font-medium backdrop-blur-sm",
          className
        )}
      >
        <Clock className="h-3 w-3 shrink-0" />
        Due in {daysUntilDue}d
      </Badge>
    );
  }

  return (
    <Badge
      variant="outline"
      className={cn(
        "rounded-full bg-emerald-500/10 text-emerald-400 border-emerald-500/25 shadow-emerald-950/20 gap-1 text-[11px] font-mono font-medium backdrop-blur-sm",
        className
      )}
    >
      <CheckCircle2 className="h-3 w-3 shrink-0" />
      On Schedule ({daysUntilDue}d)
    </Badge>
  );
}