import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

export function CriticalAssets({ assets }: { assets: any[] }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-base sm:text-lg">Critical Asset Alerts</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3 sm:gap-4">
        {assets.length === 0 ? (
          <p className="text-sm text-muted-foreground">No critical or faulty assets at the moment.</p>
        ) : (
          assets.map((asset) => (
            <div
              key={asset.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between border-b last:border-0 pb-3.5 last:pb-0 gap-3"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm">{asset.assetCode}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wider ${
                      asset.status === "CRITICAL"
                        ? "bg-rose-500/20 text-rose-500"
                        : "bg-amber-500/20 text-amber-500"
                    }`}
                  >
                    {asset.status}
                  </span>
                </div>
                <p className="text-sm text-foreground truncate">{asset.name}</p>
                <p className="text-xs text-muted-foreground">
                  {asset.location?.name || "General Facility"} • Updated {formatDistanceToNow(new Date(asset.updatedAt), { addSuffix: true })}
                </p>
              </div>
              <div className="self-end sm:self-center shrink-0">
                {asset.status === "CRITICAL" ? (
                  <Button render={<Link href="/work-orders?action=new" />} size="sm" variant="destructive" className="h-7 text-xs">
                    Dispatch WO
                  </Button>
                ) : (
                  <Button render={<Link href="/assets" />} size="sm" variant="outline" className="h-7 text-xs">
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
