import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";
import { Activity } from "lucide-react";

export function RecentActivity({ logs }: { logs: any[] }) {
  return (
    <Card className="h-full border border-white/[0.08] bg-card/65 backdrop-blur-xl shadow-xs">
      <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-border/30">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <Activity className="w-4 h-4" />
          </div>
          <CardTitle className="text-sm font-semibold tracking-tight text-foreground">Recent Activity</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="pt-3.5">
        <div className="space-y-4">
          {logs.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-muted-foreground">No recent activity logged.</p>
            </div>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="relative pl-5 before:absolute before:left-[5px] before:top-2 before:bottom-[-20px] last:before:hidden before:w-px before:bg-white/[0.08]">
                <div className="absolute left-0 top-1.5 w-2.5 h-2.5 rounded-full bg-emerald-500/20 border border-emerald-500/60 shadow-xs shadow-emerald-500/40" />
                <p className="text-xs font-medium text-foreground">
                  <span className="font-semibold">{log.user ? `${log.user.firstName} ${log.user.lastName}` : "System"}</span>{" "}
                  <span className="text-muted-foreground font-normal">{log.action.toLowerCase().replace(/_/g, " ")}</span>
                </p>
                <div className="flex items-center justify-between text-[10px] text-muted-foreground mt-0.5">
                  <span className="font-mono text-emerald-400/70">
                    {log.entity} #{log.entityId.substring(0, 6)}
                  </span>
                  <span className="font-mono">
                    {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
