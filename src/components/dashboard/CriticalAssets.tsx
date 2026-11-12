import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { AlertOctagon } from "lucide-react";

export function CriticalAssets({ assets }: { assets: any[] }) {
  return (
    <Card className="h-full border border-white/[0.08] bg-card/65 backdrop-blur-xl shadow-xs">
      <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-border/30">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400">
            <AlertOctagon className="w-4 h-4" />
          </div>
          <CardTitle className="text-sm font-semibold tracking-tight text-foreground">Critical Asset Alerts</CardTitle>
        </div>
        {assets.length > 0 && (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-medium bg-rose-500/15 text-rose-400 border border-rose-500/30">
            {assets.length} Requires Attention
          </span>
        )}
      </CardHeader>
      <CardContent className="grid gap-3 pt-3.5">
        {assets.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm text-muted-foreground">All machinery and assets operating nominally.</p>
          </div>
        ) : (
          assets.map((asset) => (
            <div
              key={asset.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-border/40 last:border-0 pb-3.5 last:pb-0 gap-3 p-2 rounded-lg hover:bg-white/[0.02] transition-colors"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold text-xs text-foreground">{asset.assetCode}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-medium tracking-wide border ${
                      asset.status === "CRITICAL"
                        ? "bg-rose-500/15 text-rose-400 border-rose-500/30"
                        : "bg-amber-500/15 text-amber-400 border-amber-500/30"
                    }`}
                  >
                    {asset.status}
                  </span>
                </div>
                <p className="text-sm font-medium text-foreground truncate">{asset.name}</p>
                <p className="text-xs text-muted-foreground">
                  {asset.location?.name || "General Facility"} • Updated {formatDistanceToNow(new Date(asset.updatedAt), { addSuffix: true })}
                </p>
              </div>
              <div className="self-end sm:self-center shrink-0">
                {asset.status === "CRITICAL" ? (
                  <Button render={<Link href="/work-orders?action=new" />} size="sm" variant="destructive" className="h-7 text-xs font-medium">
                    Dispatch WO
                  </Button>
                ) : (
                  <Button render={<Link href="/assets" />} size="sm" variant="outline" className="h-7 text-xs font-medium">
                    View Assets
                  </Button>
                )}
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
