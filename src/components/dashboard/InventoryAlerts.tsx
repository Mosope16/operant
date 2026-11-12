import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { ArrowRight, Package, CheckCircle2 } from "lucide-react";

export function InventoryAlerts({ items }: { items: any[] }) {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 border-b border-border/60 dark:border-emerald-500/10">
        <div className="flex items-center gap-2">
          <div className="size-6 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center shrink-0">
            <Package className="size-3.5" />
          </div>
          <CardTitle className="text-sm sm:text-base font-semibold">Inventory Alerts</CardTitle>
        </div>
        {items.length > 0 ? (
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400">
            {items.length} {items.length === 1 ? "part" : "parts"}
          </span>
        ) : (
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
            Stocked
          </span>
        )}
      </CardHeader>
      <CardContent className="flex-1 p-4 sm:p-5 flex flex-col justify-between">
        <div className="space-y-3 flex-1">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full min-h-[140px] text-center p-4">
              <div className="size-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center mb-2.5">
                <CheckCircle2 className="size-5" />
              </div>
              <p className="text-sm font-medium text-foreground">Stock levels healthy</p>
              <p className="text-xs text-muted-foreground mt-0.5 max-w-[220px]">
                No items currently below safety reorder threshold.
              </p>
            </div>
          ) : (
            items.map((item) => {
              const isOut = item.quantity <= 0;
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-card/60 dark:bg-[#0f1714]/60 border border-border/60 dark:border-emerald-500/10 hover:dark:border-emerald-500/25 transition-all duration-150"
                >
                  <div className="min-w-0 pr-3">
                    <span className="font-semibold text-xs sm:text-sm text-foreground truncate block">
                      {item.name}
                    </span>
                    <p className="text-[11px] text-muted-foreground font-mono mt-0.5 truncate">
                      {item.partNumber}
                    </p>
                    <span
                      className={`inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase ${
                        isOut
                          ? "bg-rose-500/15 border border-rose-500/30 text-rose-600 dark:text-rose-400"
                          : "bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      <span className={`size-1 rounded-full ${isOut ? "bg-rose-500" : "bg-amber-500"}`} />
                      {isOut ? "Out of stock" : "Low stock"}
                    </span>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`text-lg sm:text-xl font-bold font-sans ${
                        isOut ? "text-rose-600 dark:text-rose-400" : "text-foreground"
                      }`}
                    >
                      {item.quantity}
                    </span>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Remaining</p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="pt-4 mt-4 border-t border-border/60 dark:border-emerald-500/10">
          <Link
            href="/inventory"
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 flex items-center justify-between group transition-colors"
          >
            <span>View Full Inventory</span>
            <ArrowRight className="size-3.5 transition-transform duration-150 group-hover:translate-x-1" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
