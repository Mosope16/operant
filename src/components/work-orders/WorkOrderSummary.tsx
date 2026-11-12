"use client";

import { WorkOrder } from "@prisma/client";
import { Clock, CheckCircle2, Wrench, AlertCircle } from "lucide-react";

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
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
      {/* Open */}
      <div className="group relative overflow-hidden rounded-xl border border-white/[0.08] bg-card/60 p-4 sm:p-5 backdrop-blur-md shadow-md transition-all duration-200 hover:border-white/[0.14] hover:bg-card/80">
        <div className="pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full bg-amber-500/10 blur-2xl transition-opacity group-hover:opacity-100" />
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-500/30 to-transparent" />
        
        <div className="flex items-center justify-between pb-2">
          <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Open & Queued
          </span>
          <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-muted-foreground transition-colors group-hover:border-amber-500/30 group-hover:text-amber-400">
            <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </div>
        </div>
        <div className="mt-1 flex items-baseline justify-between">
          <span className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-foreground">
            {openCount}
          </span>
          <span className="text-[10px] sm:text-xs font-mono text-muted-foreground">pending dispatch</span>
        </div>
      </div>
      
      {/* In Progress */}
      <div className="group relative overflow-hidden rounded-xl border border-cyan-500/20 bg-card/60 p-4 sm:p-5 backdrop-blur-md shadow-md transition-all duration-200 hover:border-cyan-500/40 hover:bg-card/80">
        <div className="pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full bg-cyan-500/15 blur-2xl transition-opacity group-hover:opacity-100" />
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
        
        <div className="flex items-center justify-between pb-2">
          <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-cyan-400">
            In Progress
          </span>
          <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
            <Wrench className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </div>
        </div>
        <div className="mt-1 flex items-baseline justify-between">
          <span className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-foreground">
            {inProgressCount}
          </span>
          <span className="inline-flex items-center text-[10px] sm:text-xs font-mono text-cyan-400 bg-cyan-500/10 px-1.5 py-0.5 rounded border border-cyan-500/20">
            active jobs
          </span>
        </div>
      </div>

      {/* Overdue */}
      <div className={`group relative overflow-hidden rounded-xl p-4 sm:p-5 backdrop-blur-md shadow-md transition-all duration-200 hover:bg-card/80 ${
        overdueCount > 0 
          ? "border border-rose-500/30 bg-card/60 hover:border-rose-500/50" 
          : "border border-white/[0.08] bg-card/60 hover:border-white/[0.14]"
      }`}>
        <div className={`pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full blur-2xl transition-opacity group-hover:opacity-100 ${
          overdueCount > 0 ? "bg-rose-500/20" : "bg-white/[0.03]"
        }`} />
        <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent to-transparent ${
          overdueCount > 0 ? "via-rose-500/60" : "via-white/[0.08]"
        }`} />
        
        <div className="flex items-center justify-between pb-2">
          <span className={`text-[11px] sm:text-xs font-semibold uppercase tracking-wider ${
            overdueCount > 0 ? "text-rose-400" : "text-muted-foreground"
          }`}>
            Overdue
          </span>
          <div className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg border ${
            overdueCount > 0 
              ? "border-rose-500/30 bg-rose-500/10 text-rose-400" 
              : "border-white/[0.08] bg-white/[0.03] text-muted-foreground"
          }`}>
            <AlertCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </div>
        </div>
        <div className="mt-1 flex items-baseline justify-between">
          <span className={`text-2xl sm:text-3xl font-bold font-mono tracking-tight ${
            overdueCount > 0 ? "text-rose-400" : "text-foreground"
          }`}>
            {overdueCount}
          </span>
          <span className={`text-[10px] sm:text-xs font-mono ${
            overdueCount > 0 ? "text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-500/20" : "text-muted-foreground"
          }`}>
            {overdueCount > 0 ? "requires attention" : "all on schedule"}
          </span>
        </div>
      </div>

      {/* Completed */}
      <div className="group relative overflow-hidden rounded-xl border border-emerald-500/20 bg-card/60 p-4 sm:p-5 backdrop-blur-md shadow-md transition-all duration-200 hover:border-emerald-500/40 hover:bg-card/80">
        <div className="pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full bg-emerald-500/15 blur-2xl transition-opacity group-hover:opacity-100" />
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />
        
        <div className="flex items-center justify-between pb-2">
          <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Completed
          </span>
          <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </div>
        </div>
        <div className="mt-1 flex items-baseline justify-between">
          <span className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-foreground">
            {completedCount}
          </span>
          <span className="inline-flex items-center text-[10px] sm:text-xs font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
            resolved
          </span>
        </div>
      </div>
    </div>
  );
}