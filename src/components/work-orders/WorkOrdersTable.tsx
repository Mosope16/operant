"use client";

import { WorkOrder, Asset, User, WorkOrderStatus } from "@prisma/client";
import { format } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { WorkOrderStatusBadge } from "./WorkOrderStatusBadge";
import { Badge } from "@/components/ui/badge";

type WorkOrderWithRelations = WorkOrder & {
  asset: Asset;
  technician: (Pick<User, "id" | "firstName" | "lastName" | "email" | "role"> & Partial<User>) | null;
};

interface WorkOrdersTableProps {
  workOrders: WorkOrderWithRelations[];
  onRowClick: (wo: WorkOrderWithRelations) => void;
}

export function WorkOrdersTable({ workOrders, onRowClick }: WorkOrdersTableProps) {
  return (
    <>
      {/* Desktop Table View */}
      <div className="hidden md:block rounded-md border bg-card overflow-x-auto">
        <Table className="min-w-[800px]">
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

      {/* Mobile Card View */}
      <div className="flex flex-col gap-3 md:hidden">
        {workOrders.length === 0 ? (
          <div className="text-center p-8 text-muted-foreground border rounded-lg bg-card">
            No work orders found.
          </div>
        ) : (
          workOrders.map((wo) => {
            const isOverdue = wo.dueDate && new Date(wo.dueDate) < new Date() && !["COMPLETED", "CANCELLED"].includes(wo.status);

            return (
              <div 
                key={wo.id}
                onClick={() => onRowClick(wo)}
                className="flex flex-col gap-3 p-4 border rounded-lg bg-card active:scale-[0.98] transition-transform cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col">
                    <span className="font-medium text-emerald-600 text-sm">{wo.workOrderNumber}</span>
                    <span className="font-semibold line-clamp-1 mt-0.5">{wo.title}</span>
                  </div>
                  <WorkOrderStatusBadge status={wo.status} />
                </div>
                
                <div className="grid grid-cols-2 gap-y-2 text-sm text-muted-foreground mt-1">
                  <div className="flex flex-col">
                    <span className="text-xs uppercase tracking-wider opacity-70">Asset</span>
                    <span className="font-medium text-foreground truncate">{wo.asset.assetCode}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs uppercase tracking-wider opacity-70">Priority</span>
                    <div className="mt-0.5">
                      {wo.priority === "CRITICAL" && <Badge variant="destructive" className="h-5 text-[10px] px-1.5">Critical</Badge>}
                      {wo.priority === "HIGH" && <Badge className="bg-orange-500 hover:bg-orange-600 h-5 text-[10px] px-1.5">High</Badge>}
                      {wo.priority === "MEDIUM" && <span className="text-xs">Medium</span>}
                      {wo.priority === "LOW" && <span className="text-xs">Low</span>}
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs uppercase tracking-wider opacity-70">Assignee</span>
                    <span className="truncate">
                      {wo.technician 
                        ? `${wo.technician.firstName} ${wo.technician.lastName}` 
                        : <span className="italic">Unassigned</span>}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs uppercase tracking-wider opacity-70">Due Date</span>
                    <span className={isOverdue ? "text-destructive font-medium" : "text-foreground"}>
                      {wo.dueDate ? format(new Date(wo.dueDate), "MMM d, yyyy") : "-"}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </>
  );
}
