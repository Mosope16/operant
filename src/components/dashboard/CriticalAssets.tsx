import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { AlertOctagon, CheckCircle2 } from "lucide-react";

export function CriticalAssets({ assets }: { assets: any[] }) {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 border-b border-border/60 dark:border-emerald-500/10">
        <div className="flex items-center gap-2">
          <div className="size-6 rounded-md bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center justify-center shrink-0">
            <AlertOctagon className="size-3.5" />
          </div>
          <CardTitle className="text-sm sm:text-base font-semibold">Critical Asset Alerts</CardTitle>
        </div>
        {assets.length > 0 ? (
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/25 text-rose-600 dark:text-rose-400">
            {assets.length} {assets.length === 1 ? "alert" : "alerts"}
          </span>
        ) : (
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
            Optimal
          </span>
        )}
      </CardHeader>
      <CardContent className="flex-1 p-4 sm:p-5">
        {assets.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full min-h-[160px] text-center p-4">
            <div className="size-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center mb-2.5">
              <CheckCircle2 className="size-5" />
            </div>
            <p className="text-sm font-medium text-foreground">All systems operational</p>
            <p className="text-xs text-muted-foreground mt-0.5 max-w-[240px]">
              No critical or faulty assets require immediate attention.
            </p>
          </div>
        ) : (
          <div className="grid gap-3">
            {assets.map((asset) => {
              const isCritical = asset.status === "CRITICAL";
              return (
                <div
                  key={asset.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-lg bg-card/60 dark:bg-[#0f1714]/60 border border-border/60 dark:border-emerald-500/10 hover:dark:border-emerald-500/25 transition-all duration-150 gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs sm:text-sm text-foreground">
                        {asset.assetCode}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold tracking-wider ${
                          isCritical
                            ? "bg-rose-500/15 border border-rose-500/30 text-rose-600 dark:text-rose-400"
                            : "bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400"
                        }`}
                      >
                        <span
                          className={`size-1.5 rounded-full ${
                            isCritical ? "bg-rose-500 animate-pulse" : "bg-amber-500"
                          }`}
                        />
                        {asset.status}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm font-medium text-foreground truncate">{asset.name}</p>
                    <p className="text-[11px] text-muted-foreground truncate">
                      {asset.location?.name || "General Facility"} • Updated{" "}
                      {formatDistanceToNow(new Date(asset.updatedAt), { addSuffix: true })}
                    </p>
                  </div>
                  <div className="self-end sm:self-center shrink-0">
                    {isCritical ? (
                      <Button
                        render={<Link href="/work-orders?action=new" />}
                        size="sm"
                        className="h-7 text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white border border-rose-400/30 shadow-xs"
                      >
                        Dispatch WO
                      </Button>
                    ) : (
                      <Button
                        render={<Link href="/assets" />}
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs font-medium dark:bg-[#0f1714] border-border/80 dark:border-emerald-500/20 hover:border-emerald-500/40"
                      >
                        View Asset
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
