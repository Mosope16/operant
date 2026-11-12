import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { ArrowRight, Package } from "lucide-react";

export function InventoryAlerts({ items }: { items: any[] }) {
  return (
    <Card className="h-full flex flex-col border border-white/[0.08] bg-card/65 backdrop-blur-xl shadow-xs">
      <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-border/30">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <Package className="w-4 h-4" />
          </div>
          <CardTitle className="text-sm font-semibold tracking-tight text-foreground">Inventory Alerts</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col pt-3.5">
        <div className="grid gap-2.5 flex-1">
          {items.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-muted-foreground">Inventory stock levels are healthy.</p>
            </div>
          ) : (
            items.map((item) => {
              const isOut = item.quantity <= 0;
              return (
                <div key={item.id} className="flex items-center justify-between border-b border-border/40 last:border-0 pb-3 last:pb-0 p-2 rounded-lg hover:bg-white/[0.02] transition-colors">
                  <div className="min-w-0 pr-2">
                    <span className="font-medium text-xs text-foreground truncate block">{item.name}</span>
                    <p className="text-[11px] font-mono text-muted-foreground mt-0.5">
                      {item.partNumber}
                    </p>
                    <span className={`inline-block mt-1 px-1.5 py-0.2 rounded text-[9px] font-mono font-medium uppercase border ${
                      isOut 
                        ? 'bg-rose-500/15 text-rose-400 border-rose-500/30' 
                        : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                    }`}>
                      {isOut ? 'Out of stock' : 'Low stock'}
                    </span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-base font-bold font-mono text-foreground">{item.quantity}</span>
                    <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-wider">Remaining</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
        
        <div className="pt-3 mt-auto border-t border-white/[0.04]">
          <Link href="/inventory" className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center font-medium group transition-colors">
            <span>View All Inventory</span>
            <ArrowRight className="ml-1.5 h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
