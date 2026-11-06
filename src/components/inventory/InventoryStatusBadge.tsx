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
          "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20 gap-1 text-xs font-semibold",
          className
        )}
      >
        <XCircle className="h-3 w-3" />
        Out of Stock
      </Badge>
    );
  }

  if (quantity <= minimumQuantity) {
    return (
      <Badge
        variant="outline"
        className={cn(
          "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 gap-1 text-xs font-semibold",
          className
        )}
      >
        <AlertTriangle className="h-3 w-3" />
        Low Stock ({quantity}/{minimumQuantity})
      </Badge>
    );
  }

  return (
    <Badge
      variant="outline"
      className={cn(
        "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 gap-1 text-xs",
        className
      )}
    >
      <CheckCircle2 className="h-3 w-3" />
      In Stock
    </Badge>
  );
}

