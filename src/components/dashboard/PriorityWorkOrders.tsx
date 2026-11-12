import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { format, isToday, isTomorrow } from "date-fns";
import { Wrench } from "lucide-react";

function formatDueDate(date: Date | null) {
  if (!date) return "No due date";
  if (isToday(date)) return "Due today";
  if (isTomorrow(date)) return "Due tomorrow";
  return `Due ${format(date, "MMM d, yyyy")}`;
}

export function PriorityWorkOrders({ workOrders }: { workOrders: any[] }) {
  return (
    <Card className="h-full border border-white/[0.08] bg-card/65 backdrop-blur-xl shadow-xs">
      <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-border/30">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <Wrench className="w-4 h-4" />
          </div>
          <CardTitle className="text-sm font-semibold tracking-tight text-foreground">Priority Work Orders</CardTitle>
        </div>
        {workOrders.length > 0 && (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            {workOrders.length} In Progress
          </span>
        )}
      </CardHeader>
      <CardContent className="grid gap-2.5 pt-3.5">
        {workOrders.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm text-muted-foreground">No active work orders pending assignment.</p>
          </div>
        ) : (
          workOrders.map((wo) => (
            <Link 
              key={wo.id} 
              href={`/work-orders/${wo.id}`}
              className="group block border border-white/[0.04] rounded-lg p-3 transition-all hover:bg-white/[0.03] hover:border-emerald-500/30"
            >
              <div className="flex justify-between items-start mb-1.5">
                <span className="font-mono text-xs font-semibold text-foreground group-hover:text-emerald-400 transition-colors">
                  {wo.workOrderNumber}
                </span>
                <div className="flex items-center gap-1.5">
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-medium border ${
                    wo.priority === "CRITICAL" ? "bg-rose-500/15 text-rose-400 border-rose-500/30" :
                    wo.priority === "HIGH" ? "bg-amber-500/15 text-amber-400 border-amber-500/30" :
                    "bg-emerald-500/10 text-emerald-400/80 border-emerald-500/20"
                  }`}>
                    {wo.priority}
                  </span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-secondary/80 text-secondary-foreground border border-border/40">
                    {wo.status.replace("_", " ")}
                  </span>
                </div>
              </div>
              <p className="text-sm font-medium text-foreground mb-2 line-clamp-1">{wo.title}</p>
              <div className="flex items-center justify-between text-xs text-muted-foreground pt-1.5 border-t border-white/[0.03]">
                <span className="truncate max-w-[150px] font-medium">
                  {wo.technician ? `${wo.technician.firstName} ${wo.technician.lastName}` : "Unassigned"}
                </span>
                <span className={wo.isOverdue ? "text-rose-400 font-mono font-medium flex items-center gap-1" : "font-mono"}>
                  {wo.isOverdue ? (
                    <>
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span> OVERDUE
                    </>
                  ) : (
                    formatDueDate(wo.dueDate)
                  )}
                </span>
              </div>
            </Link>
          ))
        )}
      </CardContent>
    </Card>
  );
}
