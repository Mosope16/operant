import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";
import { Activity, Clock } from "lucide-react";

export function RecentActivity({ logs }: { logs: any[] }) {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 border-b border-border/60 dark:border-emerald-500/10">
        <div className="flex items-center gap-2">
          <div className="size-6 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center shrink-0">
            <Activity className="size-3.5" />
          </div>
          <CardTitle className="text-sm sm:text-base font-semibold">Recent Activity</CardTitle>
        </div>
        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
          Audit Trail
        </span>
      </CardHeader>
      <CardContent className="flex-1 p-4 sm:p-5">
        <div className="space-y-5">
          {logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full min-h-[140px] text-center p-4">
              <p className="text-sm font-medium text-foreground">No recent activity</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Audit logs from maintenance operations will stream here.
              </p>
            </div>
          ) : (
            logs.map((log) => (
              <div
                key={log.id}
                className="relative pl-6 before:absolute before:left-[5px] before:top-2 before:bottom-[-20px] last:before:hidden before:w-px before:bg-border/80 dark:before:bg-emerald-500/20"
              >
                <div className="absolute left-0 top-1.5 size-2.5 rounded-full bg-emerald-500 ring-4 ring-background dark:ring-[#0f1714] shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                <p className="text-xs sm:text-sm font-medium text-foreground">
                  {log.user ? `${log.user.firstName} ${log.user.lastName}` : "System"}{" "}
                  <span className="font-normal text-muted-foreground">
                    {log.action.toLowerCase().replace(/_/g, " ")}
                  </span>
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[11px] font-mono text-muted-foreground bg-muted/60 dark:bg-emerald-950/30 px-1.5 py-0.5 rounded border border-border/50 dark:border-emerald-500/10">
                    {log.entity} {log.entityId.substring(0, 8)}
                  </span>
                  <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                    <Clock className="size-2.5" />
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
