"use client";

import { useState } from "react";
import { WorkOrder, Asset, User } from "@prisma/client";
import { WorkOrdersHeader } from "./WorkOrdersHeader";
import { WorkOrderSummary } from "./WorkOrderSummary";
import { WorkOrderFilters } from "./WorkOrderFilters";
import { WorkOrdersBoard } from "./WorkOrdersBoard";
import { WorkOrdersTable } from "./WorkOrdersTable";
import { WorkOrderDetailSheet } from "./WorkOrderDetailSheet";
import { CreateWorkOrderSheet } from "./CreateWorkOrderSheet";

type WorkOrderWithRelations = WorkOrder & {
  asset: Asset;
  technician: User | null;
};

interface WorkOrdersClientProps {
  initialWorkOrders: WorkOrderWithRelations[];
  currentUserId: string;
  assets: Asset[];
  technicians: User[];
}

export function WorkOrdersClient({ initialWorkOrders, currentUserId, assets, technicians }: WorkOrdersClientProps) {
  const [isCreateSheetOpen, setIsCreateSheetOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"BOARD" | "TABLE">("TABLE");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [assigneeFilter, setAssigneeFilter] = useState("ALL");
  
  const [selectedWorkOrder, setSelectedWorkOrder] = useState<WorkOrderWithRelations | null>(null);

  // Apply filters
  const filteredWorkOrders = initialWorkOrders.filter(wo => {
    // Search
    if (search && !wo.title.toLowerCase().includes(search.toLowerCase()) && !wo.workOrderNumber.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    
    // Status
    if (statusFilter !== "ALL" && wo.status !== statusFilter) {
      return false;
    }
    
    // Priority
    if (priorityFilter !== "ALL" && wo.priority !== priorityFilter) {
      return false;
    }
    
    // Assignee (My Work vs All Work)
    if (assigneeFilter === "ME" && wo.technicianId !== currentUserId) {
      return false;
    }

    return true;
  });

  return (
    <div className="space-y-6">
      <WorkOrdersHeader onCreateClick={() => setIsCreateSheetOpen(true)} />
      
      <WorkOrderSummary workOrders={filteredWorkOrders} />
      
      <WorkOrderFilters 
        search={search} setSearch={setSearch}
        statusFilter={statusFilter} setStatusFilter={setStatusFilter}
        priorityFilter={priorityFilter} setPriorityFilter={setPriorityFilter}
        assigneeFilter={assigneeFilter} setAssigneeFilter={setAssigneeFilter}
        viewMode={viewMode} setViewMode={setViewMode}
      />
      
      <div className="pt-2">
        {viewMode === "BOARD" ? (
          <WorkOrdersBoard workOrders={filteredWorkOrders} onCardClick={setSelectedWorkOrder} />
        ) : (
          <WorkOrdersTable workOrders={filteredWorkOrders} onRowClick={setSelectedWorkOrder} />
        )}
      </div>

      <WorkOrderDetailSheet 
        workOrder={selectedWorkOrder} 
        isOpen={!!selectedWorkOrder} 
        onOpenChange={(open) => !open && setSelectedWorkOrder(null)} 
        currentUserId={currentUserId}
      />

      <CreateWorkOrderSheet 
        isOpen={isCreateSheetOpen}
        onOpenChange={setIsCreateSheetOpen}
        assets={assets}
        technicians={technicians}
      />
    </div>
  );
}
