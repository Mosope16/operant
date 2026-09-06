import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";

export function RecentActivity({ logs }: { logs: any[] }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-lg">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {logs.length === 0 ? (
            <p className="text-sm text-muted-foreground">No recent activity.</p>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="relative pl-6 before:absolute before:left-[7px] before:top-2 before:bottom-[-24px] last:before:hidden before:w-px before:bg-border">
                <div className="absolute left-0 top-1.5 w-4 h-4 rounded-full bg-muted border-2 border-background shadow-sm" />
                <p className="text-sm font-medium">
                  {log.user ? `${log.user.firstName} ${log.user.lastName}` : "System"}{" "}
                  <span className="font-normal text-muted-foreground">{log.action.toLowerCase().replace(/_/g, " ")}</span>
                </p>
                <p className="text-xs text-muted-foreground mt-1 font-mono">
                  {log.entity} {log.entityId.substring(0, 8)}
                </p>
                <p className="text-[10px] text-muted-foreground mt-1 uppercase tracking-wider">
                  {formatDistanceToNow(log.createdAt, { addSuffix: true })}
                </p>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
