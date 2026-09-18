import { AssetStatus } from "@prisma/client";
import { cn } from "@/lib/utils";
import { CheckCircle2, AlertTriangle, AlertCircle, Wrench, XOctagon, Archive } from "lucide-react";

interface AssetStatusBadgeProps {
  status: AssetStatus;
  className?: string;
}

const statusConfig: Record<AssetStatus, { label: string; icon: React.ElementType; classes: string }> = {
  OPERATIONAL: {
    label: "Operational",
    icon: CheckCircle2,
    classes: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  },
  UNDER_MAINTENANCE: {
    label: "Under Maintenance",
    icon: Wrench,
    classes: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  },
  FAULTY: {
    label: "Faulty",
    icon: AlertTriangle,
    classes: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  },
  CRITICAL: {
    label: "Critical",
    icon: AlertCircle,
    classes: "bg-red-500/10 text-red-500 border-red-500/20",
  },
  RETIRED: {
    label: "Retired",
    icon: XOctagon,
    classes: "bg-slate-500/10 text-muted-foreground border-slate-500/20",
  },
  ARCHIVED: {
    label: "Archived",
    icon: Archive,
    classes: "bg-slate-500/10 text-muted-foreground border-slate-500/20",
  },
};

export function AssetStatusBadge({ status, className }: AssetStatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.OPERATIONAL;
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        config.classes,
        className
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {config.label}
    </span>
  );
}
