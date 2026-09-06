import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { format, isToday, isTomorrow } from "date-fns";

function formatDueDate(date: Date | null) {
  if (!date) return "No due date";
  if (isToday(date)) return "Due today";
  if (isTomorrow(date)) return "Due tomorrow";
  return `Due ${format(date, "MMM d, yyyy")}`;
}

export function PriorityWorkOrders({ workOrders }: { workOrders: any[] }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-lg">Priority Work Orders</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        {workOrders.length === 0 ? (
          <p className="text-sm text-muted-foreground">No active work orders.</p>
        ) : (
          workOrders.map((wo) => (
            <Link 
              key={wo.id} 
              href={`/work-orders/${wo.id}`}
              className="group block border-b last:border-0 pb-4 last:pb-0 transition-colors hover:bg-muted/50 p-2 -mx-2 rounded-lg"
            >
              <div className="flex justify-between items-start mb-1">
                <span className="font-semibold text-sm group-hover:text-primary transition-colors">{wo.workOrderNumber}</span>
                <div className="flex gap-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wider ${
                    wo.priority === "CRITICAL" ? "bg-rose-500/20 text-rose-500" :
                    wo.priority === "HIGH" ? "bg-amber-500/20 text-amber-500" :
                    "bg-blue-500/20 text-blue-500"
                  }`}>
                    {wo.priority}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold tracking-wider bg-secondary text-secondary-foreground">
                    {wo.status.replace("_", " ")}
                  </span>
                </div>
              </div>
              <p className="text-sm mb-2">{wo.title}</p>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="truncate max-w-[150px]">
                  {wo.technician ? `${wo.technician.firstName} ${wo.technician.lastName}` : "Unassigned"}
                </span>
                <span className={wo.isOverdue ? "text-rose-500 font-medium flex items-center gap-1" : ""}>
                  {wo.isOverdue ? (
                    <>
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span> OVERDUE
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
