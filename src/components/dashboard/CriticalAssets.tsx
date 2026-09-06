import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

export function CriticalAssets({ assets }: { assets: any[] }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-lg">Critical Asset Alerts</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        {assets.length === 0 ? (
          <p className="text-sm text-muted-foreground">No critical or faulty assets at the moment.</p>
        ) : (
          assets.map((asset) => (
            <div key={asset.id} className="flex items-center justify-between border-b last:border-0 pb-4 last:pb-0">
              <div className="space-y-1">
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
                <p className="text-sm text-muted-foreground">{asset.name}</p>
                <p className="text-xs text-muted-foreground">
                  {asset.location?.name || "Unknown Location"} • Updated {formatDistanceToNow(asset.updatedAt, { addSuffix: true })}
                </p>
              </div>
              <div>
                {asset.status === "CRITICAL" ? (
                  <Button render={<Link href={`/work-orders/new?assetId=${asset.id}`} />} size="sm" variant="destructive">
                    Create WO
                  </Button>
                ) : (
                  <Button render={<Link href={`/assets/${asset.id}`} />} size="sm" variant="outline">
                    View Asset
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
