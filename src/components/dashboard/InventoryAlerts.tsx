import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function InventoryAlerts({ items }: { items: any[] }) {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle className="text-lg">Inventory Alerts</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col">
        <div className="grid gap-4 flex-1">
          {items.length === 0 ? (
            <p className="text-sm text-muted-foreground">Inventory levels are healthy.</p>
          ) : (
            items.map((item) => {
              const isOut = item.quantity <= 0;
              return (
                <div key={item.id} className="flex items-center justify-between border-b last:border-0 pb-4 last:pb-0">
                  <div>
                    <span className="font-semibold text-sm">{item.name}</span>
                    <p className="text-xs text-muted-foreground mt-1">
                      {item.partNumber}
                    </p>
                    <p className={`text-[10px] mt-1 font-bold tracking-wider uppercase ${isOut ? 'text-rose-500' : 'text-amber-500'}`}>
                      {isOut ? 'Out of stock' : 'Low stock'}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold">{item.quantity}</span>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Remaining</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
        
        <div className="pt-4 mt-auto border-t">
          <Link href="/inventory" className="text-sm text-emerald-500 hover:text-emerald-600 flex items-center font-medium">
            View Inventory <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
