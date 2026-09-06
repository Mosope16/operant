"use client";

import { WorkOrder } from "@prisma/client";
import { Card, CardContent } from "@/components/ui/card";

interface WorkOrderSummaryProps {
  workOrders: WorkOrder[];
}

export function WorkOrderSummary({ workOrders }: WorkOrderSummaryProps) {
  const openCount = workOrders.filter(wo => wo.status === "OPEN" || wo.status === "ASSIGNED").length;
  const inProgressCount = workOrders.filter(wo => wo.status === "IN_PROGRESS").length;
  const completedCount = workOrders.filter(wo => wo.status === "COMPLETED").length;
  
  const overdueCount = workOrders.filter(wo => {
    if (!wo.dueDate) return false;
    const isPast = new Date(wo.dueDate) < new Date();
    const isNotDone = !["COMPLETED", "CANCELLED"].includes(wo.status);
    return isPast && isNotDone;
  }).length;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <Card>
        <CardContent className="p-4 flex flex-col gap-1">
          <span className="text-sm font-medium text-muted-foreground">Open</span>
          <span className="text-2xl font-bold">{openCount}</span>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4 flex flex-col gap-1">
          <span className="text-sm font-medium text-muted-foreground">In Progress</span>
          <span className="text-2xl font-bold">{inProgressCount}</span>
        </CardContent>
      </Card>

      <Card className={overdueCount > 0 ? "border-destructive/50 bg-destructive/5" : ""}>
        <CardContent className="p-4 flex flex-col gap-1">
          <span className={`text-sm font-medium ${overdueCount > 0 ? 'text-destructive' : 'text-muted-foreground'}`}>
            Overdue
          </span>
          <span className={`text-2xl font-bold ${overdueCount > 0 ? 'text-destructive' : ''}`}>
            {overdueCount}
          </span>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 flex flex-col gap-1">
          <span className="text-sm font-medium text-muted-foreground">Completed</span>
          <span className="text-2xl font-bold">{completedCount}</span>
        </CardContent>
      </Card>
    </div>
  );
}
