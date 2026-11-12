"use client";

import { WorkOrder, Asset, User, WorkOrderStatus } from "@prisma/client";
import { format } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { WorkOrderStatusBadge } from "./WorkOrderStatusBadge";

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
      <div className="hidden md:block rounded-xl border border-white/[0.08] bg-card/40 backdrop-blur-md shadow-md overflow-hidden">
        <Table className="min-w-[850px]">
          <TableHeader className="bg-white/[0.02] border-b border-white/[0.08]">
            <TableRow className="hover:bg-transparent border-none">
              <TableHead className="text-muted-foreground font-semibold text-[11px] tracking-wider uppercase font-mono">Work Order</TableHead>
              <TableHead className="text-muted-foreground font-semibold text-[11px] tracking-wider uppercase">Title</TableHead>
              <TableHead className="text-muted-foreground font-semibold text-[11px] tracking-wider uppercase">Asset</TableHead>
              <TableHead className="text-muted-foreground font-semibold text-[11px] tracking-wider uppercase">Priority</TableHead>
              <TableHead className="text-muted-foreground font-semibold text-[11px] tracking-wider uppercase">Assignee</TableHead>
              <TableHead className="text-muted-foreground font-semibold text-[11px] tracking-wider uppercase font-mono">Due Date</TableHead>
              <TableHead className="text-muted-foreground font-semibold text-[11px] tracking-wider uppercase">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {workOrders.length === 0 ? (
              <TableRow className="border-none hover:bg-transparent">
                <TableCell colSpan={7} className="text-center h-32 text-muted-foreground text-sm">
                  No work orders found matching your criteria.
                </TableCell>
              </TableRow>
            ) : (
              workOrders.map((wo) => {
                const isOverdue = wo.dueDate && new Date(wo.dueDate) < new Date() && !["COMPLETED", "CANCELLED"].includes(wo.status);

                return (
                  <TableRow 
                    key={wo.id}
                    className="border-b border-white/[0.05] hover:bg-emerald-500/[0.03] transition-colors cursor-pointer group"
                    onClick={() => onRowClick(wo)}
                  >
                    <TableCell className="font-mono text-xs font-semibold text-emerald-400 group-hover:text-emerald-300">
                      {wo.workOrderNumber}
                    </TableCell>
                    <TableCell className="max-w-[220px] truncate text-sm font-medium text-foreground/90 group-hover:text-foreground" title={wo.title}>
                      {wo.title}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {wo.asset.assetCode}
                    </TableCell>
                    <TableCell>
                      {wo.priority === "CRITICAL" && (
                        <span className="inline-flex items-center rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400 px-2 py-0.5 text-[10px] font-mono font-medium">
                          Critical
                        </span>
                      )}
                      {wo.priority === "HIGH" && (
                        <span className="inline-flex items-center rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 px-2 py-0.5 text-[10px] font-mono font-medium">
                          High
                        </span>
                      )}
                      {wo.priority === "MEDIUM" && <span className="text-xs text-muted-foreground font-mono">Medium</span>}
                      {wo.priority === "LOW" && <span className="text-xs text-muted-foreground/60 font-mono">Low</span>}
                    </TableCell>
                    <TableCell className="text-xs">
                      {wo.technician 
                        ? `${wo.technician.firstName} ${wo.technician.lastName}` 
                        : <span className="text-muted-foreground/60 italic">Unassigned</span>}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {wo.dueDate ? (
                        <span className={isOverdue ? "text-rose-400 font-medium" : "text-muted-foreground"}>
                          {format(new Date(wo.dueDate), "MMM d, yyyy")}
                        </span>
                      ) : (
                        "—"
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
          <div className="text-center p-8 text-muted-foreground border border-white/[0.08] rounded-xl bg-card/40 backdrop-blur-md text-sm">
            No work orders found.
          </div>
        ) : (
          workOrders.map((wo) => {
            const isOverdue = wo.dueDate && new Date(wo.dueDate) < new Date() && !["COMPLETED", "CANCELLED"].includes(wo.status);

            return (
              <div 
                key={wo.id}
                onClick={() => onRowClick(wo)}
                className="group relative flex flex-col gap-3 p-4 rounded-xl border border-white/[0.08] bg-card/60 backdrop-blur-md shadow-md active:scale-[0.99] transition-all hover:border-white/[0.14] cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col">
                    <span className="font-mono text-xs font-semibold text-emerald-400">{wo.workOrderNumber}</span>
                    <span className="font-semibold text-foreground text-sm line-clamp-1 mt-0.5">{wo.title}</span>
                  </div>
                  <WorkOrderStatusBadge status={wo.status} />
                </div>
                
                <div className="grid grid-cols-2 gap-y-2.5 text-xs text-muted-foreground mt-1 pt-2.5 border-t border-white/[0.06]">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Asset</span>
                    <span className="font-mono text-xs text-foreground/90 truncate">{wo.asset.assetCode}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Priority</span>
                    <div className="mt-0.5">
                      {wo.priority === "CRITICAL" && <span className="text-rose-400 text-xs font-medium">Critical</span>}
                      {wo.priority === "HIGH" && <span className="text-amber-400 text-xs font-medium">High</span>}
                      {wo.priority === "MEDIUM" && <span className="text-muted-foreground text-xs">Medium</span>}
                      {wo.priority === "LOW" && <span className="text-muted-foreground/60 text-xs">Low</span>}
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Assignee</span>
                    <span className="truncate text-xs text-foreground/80">
                      {wo.technician 
                        ? `${wo.technician.firstName} ${wo.technician.lastName}` 
                        : <span className="italic text-muted-foreground/60">Unassigned</span>}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Due Date</span>
                    <span className={`font-mono text-xs ${isOverdue ? "text-rose-400 font-medium" : "text-foreground/80"}`}>
                      {wo.dueDate ? format(new Date(wo.dueDate), "MMM d, yyyy") : "—"}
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