import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { format, isToday, isTomorrow } from "date-fns";
import { Wrench, CheckCircle2, User as UserIcon } from "lucide-react";

function formatDueDate(date: Date | null) {
  if (!date) return "No due date";
  if (isToday(date)) return "Due today";
  if (isTomorrow(date)) return "Due tomorrow";
  return `Due ${format(date, "MMM d, yyyy")}`;
}

export function PriorityWorkOrders({ workOrders }: { workOrders: any[] }) {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 border-b border-border/60 dark:border-emerald-500/10">
        <div className="flex items-center gap-2">
          <div className="size-6 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center shrink-0">
            <Wrench className="size-3.5" />
          </div>
          <CardTitle className="text-sm sm:text-base font-semibold">Priority Work Orders</CardTitle>
        </div>
        {workOrders.length > 0 ? (
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
            {workOrders.length} {workOrders.length === 1 ? "order" : "orders"}
          </span>
        ) : (
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-muted border border-border text-muted-foreground">
            Clear
          </span>
        )}
      </CardHeader>
      <CardContent className="flex-1 p-4 sm:p-5">
        {workOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full min-h-[160px] text-center p-4">
            <div className="size-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center mb-2.5">
              <CheckCircle2 className="size-5" />
            </div>
            <p className="text-sm font-medium text-foreground">No active work orders</p>
            <p className="text-xs text-muted-foreground mt-0.5 max-w-[240px]">
              Work orders requiring priority attention will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-3">
            {workOrders.map((wo) => {
              const isCritical = wo.priority === "CRITICAL";
              const isHigh = wo.priority === "HIGH";

              return (
                <Link
                  key={wo.id}
                  href={`/work-orders/${wo.id}`}
                  className="group block p-3 rounded-lg bg-card/60 dark:bg-[#0f1714]/60 border border-border/60 dark:border-emerald-500/10 hover:border-emerald-500/30 hover:bg-emerald-500/5 transition-all duration-150"
                >
                  <div className="flex justify-between items-start gap-2 mb-1.5">
                    <span className="font-mono font-bold text-xs sm:text-sm text-foreground group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                      {wo.workOrderNumber}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase inline-flex items-center gap-1 ${
                          isCritical
                            ? "bg-rose-500/15 border border-rose-500/30 text-rose-600 dark:text-rose-400"
                            : isHigh
                            ? "bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400"
                            : "bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                        }`}
                      >
                        {isCritical && <span className="size-1.5 rounded-full bg-rose-500 animate-pulse" />}
                        {wo.priority}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-medium tracking-wider bg-secondary/80 text-secondary-foreground uppercase">
                        {wo.status.replace("_", " ")}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-foreground line-clamp-1 mb-2.5">
                    {wo.title}
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1 border-t border-border/40 dark:border-emerald-500/10">
                    <span className="truncate max-w-[160px] flex items-center gap-1.5">
                      <UserIcon className="size-3 text-muted-foreground shrink-0" />
                      {wo.technician
                        ? `${wo.technician.firstName} ${wo.technician.lastName}`
                        : "Unassigned"}
                    </span>
                    <span
                      className={
                        wo.isOverdue
                          ? "text-rose-600 dark:text-rose-400 font-semibold flex items-center gap-1"
                          : ""
                      }
                    >
                      {wo.isOverdue ? (
                        <>
                          <span className="size-1.5 rounded-full bg-rose-500 animate-pulse" />
                          OVERDUE
                        </>
                      ) : (
                        formatDueDate(wo.dueDate)
                      )}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
