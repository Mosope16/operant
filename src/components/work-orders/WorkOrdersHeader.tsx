"use client";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface WorkOrdersHeaderProps {
  onCreateClick: () => void;
}

export function WorkOrdersHeader({ onCreateClick }: WorkOrdersHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Work Orders</h1>
          <span className="hidden sm:inline-flex items-center rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[11px] font-mono text-muted-foreground">
            DISPATCH & EXECUTION
          </span>
        </div>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          Manage technician dispatch, prioritize maintenance tasks, and track job progress.
        </p>
      </div>
      <Button 
        className="hidden md:flex h-9 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950/40 border border-emerald-400/20 w-auto" 
        onClick={onCreateClick}
      >
        <Plus className="w-3.5 h-3.5 mr-1.5" />
        Create Work Order
      </Button>
      
      {/* Mobile FAB */}
      <Button 
        className="md:hidden fixed bottom-6 right-6 w-13 h-13 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-xl shadow-emerald-950/60 border border-emerald-400/30 z-50 p-0 flex items-center justify-center transition-transform active:scale-95" 
        onClick={onCreateClick}
      >
        <Plus className="w-5 h-5" />
      </Button>
    </div>
  );
}