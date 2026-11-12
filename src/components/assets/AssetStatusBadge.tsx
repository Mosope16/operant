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
    classes: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25 shadow-emerald-950/20",
  },
  UNDER_MAINTENANCE: {
    label: "Maintenance",
    icon: Wrench,
    classes: "bg-cyan-500/10 text-cyan-400 border-cyan-500/25 shadow-cyan-950/20",
  },
  FAULTY: {
    label: "Faulty",
    icon: AlertTriangle,
    classes: "bg-amber-500/10 text-amber-400 border-amber-500/25 shadow-amber-950/20",
  },
  CRITICAL: {
    label: "Critical",
    icon: AlertCircle,
    classes: "bg-rose-500/10 text-rose-400 border-rose-500/25 shadow-rose-950/20",
  },
  RETIRED: {
    label: "Retired",
    icon: XOctagon,
    classes: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
  },
  ARCHIVED: {
    label: "Archived",
    icon: Archive,
    classes: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
  },
};

export function AssetStatusBadge({ status, className }: AssetStatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.OPERATIONAL;
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium backdrop-blur-sm transition-colors",
        config.classes,
        className
      )}
    >
      <Icon className="h-3 w-3 shrink-0" />
      <span>{config.label}</span>
    </span>
  );
}