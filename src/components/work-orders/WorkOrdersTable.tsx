"use client";

import { WorkOrder, Asset, User, WorkOrderStatus } from "@prisma/client";
import { format } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { WorkOrderStatusBadge } from "./WorkOrderStatusBadge";
import { Badge } from "@/components/ui/badge";

type WorkOrderWithRelations = WorkOrder & {
  asset: Asset;
  technician: User | null;
};

interface WorkOrdersTableProps {
  workOrders: WorkOrderWithRelations[];
  onRowClick: (wo: WorkOrderWithRelations) => void;
}

export function WorkOrdersTable({ workOrders, onRowClick }: WorkOrdersTableProps) {
  return (
    <div className="rounded-md border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Work Order</TableHead>
            <TableHead>Title</TableHead>
            <TableHead>Asset</TableHead>
            <TableHead>Priority</TableHead>
            <TableHead>Assignee</TableHead>
            <TableHead>Due Date</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {workOrders.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center h-24 text-muted-foreground">
                No work orders found.
              </TableCell>
            </TableRow>
          ) : (
            workOrders.map((wo) => {
              const isOverdue = wo.dueDate && new Date(wo.dueDate) < new Date() && !["COMPLETED", "CANCELLED"].includes(wo.status);

              return (
                <TableRow 
                  key={wo.id}
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => onRowClick(wo)}
                >
                  <TableCell className="font-medium text-emerald-600">
                    {wo.workOrderNumber}
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate" title={wo.title}>
                    {wo.title}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {wo.asset.assetCode}
                  </TableCell>
                  <TableCell>
                    {wo.priority === "CRITICAL" && <Badge variant="destructive" className="h-5 text-[10px] px-1.5">Critical</Badge>}
                    {wo.priority === "HIGH" && <Badge className="bg-orange-500 hover:bg-orange-600 h-5 text-[10px] px-1.5">High</Badge>}
                    {wo.priority === "MEDIUM" && <span className="text-xs text-muted-foreground">Medium</span>}
                    {wo.priority === "LOW" && <span className="text-xs text-muted-foreground">Low</span>}
                  </TableCell>
                  <TableCell>
                    {wo.technician 
                      ? `${wo.technician.firstName} ${wo.technician.lastName}` 
                      : <span className="text-muted-foreground italic">Unassigned</span>}
                  </TableCell>
                  <TableCell>
                    {wo.dueDate ? (
                      <span className={isOverdue ? "text-destructive font-medium" : ""}>
                        {format(new Date(wo.dueDate), "MMM d, yyyy")}
                      </span>
                    ) : (
                      "-"
                    )}
                  </TableCell>
                  <TableCell>
                    <WorkOrderStatusBadge status={wo.status} />
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}
