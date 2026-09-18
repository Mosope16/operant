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
        <h1 className="text-3xl font-bold tracking-tight">Work Orders</h1>
        <p className="text-muted-foreground mt-1">
          Manage maintenance tasks, assignments, and progress.
        </p>
      </div>
      <Button className="hidden md:flex bg-emerald-600 hover:bg-emerald-700 text-foreground w-full md:w-auto" onClick={onCreateClick}>
        <Plus className="w-4 h-4 mr-2" />
        Create Work Order
      </Button>
      
      {/* Mobile FAB */}
      <Button 
        className="md:hidden fixed bottom-6 right-6 w-14 h-14 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-900/50 z-50 p-0 flex items-center justify-center" 
        onClick={onCreateClick}
      >
        <Plus className="w-6 h-6" />
      </Button>
    </div>
  );
}
