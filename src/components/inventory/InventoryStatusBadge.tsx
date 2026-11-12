import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface InventoryStatusBadgeProps {
  quantity: number;
  minimumQuantity: number;
  className?: string;
}

export function InventoryStatusBadge({ quantity, minimumQuantity, className }: InventoryStatusBadgeProps) {
  if (quantity <= 0) {
    return (
      <Badge
        variant="outline"
        className={cn(
          "rounded-full bg-rose-500/10 text-rose-400 border-rose-500/25 shadow-rose-950/20 gap-1 text-[11px] font-mono font-medium backdrop-blur-sm",
          className
        )}
      >
        <XCircle className="h-3 w-3 shrink-0" />
        Out of Stock
      </Badge>
    );
  }

  if (quantity <= minimumQuantity) {
    return (
      <Badge
        variant="outline"
        className={cn(
          "rounded-full bg-amber-500/10 text-amber-400 border-amber-500/25 shadow-amber-950/20 gap-1 text-[11px] font-mono font-medium backdrop-blur-sm",
          className
        )}
      >
        <AlertTriangle className="h-3 w-3 shrink-0" />
        Low Stock ({quantity}/{minimumQuantity})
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
      In Stock ({quantity})
    </Badge>
  );
}