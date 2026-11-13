"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { WorkOrder, Asset, User } from "@prisma/client";
import { WorkOrdersHeader } from "./WorkOrdersHeader";
import { WorkOrderSummary } from "./WorkOrderSummary";
import { WorkOrderFilters } from "./WorkOrderFilters";
import { WorkOrdersBoard } from "./WorkOrdersBoard";
import { WorkOrdersTable } from "./WorkOrdersTable";
import { WorkOrderDetailSheet } from "./WorkOrderDetailSheet";
import { CreateWorkOrderSheet } from "./CreateWorkOrderSheet";
import { EditWorkOrderSheet } from "./EditWorkOrderSheet";

type WorkOrderWithRelations = WorkOrder & {
  asset: Asset;
  technician: (Pick<User, "id" | "firstName" | "lastName" | "email" | "role"> & Partial<User>) | null;
};

interface WorkOrdersClientProps {
  initialWorkOrders: WorkOrderWithRelations[];
  currentUserId: string;
  currentUserRole?: string;
  assets: Asset[];
  technicians: Array<Pick<User, "id" | "firstName" | "lastName"> & Partial<User>>;
}

export function WorkOrdersClient({
  initialWorkOrders,
  currentUserId,
  currentUserRole,
  assets,
  technicians,
}: WorkOrdersClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const isNewAction = searchParams.get("action") === "new";
  const [isCreateSheetOpen, setIsCreateSheetOpen] = useState(isNewAction);
  const [viewMode, setViewMode] = useState<"BOARD" | "TABLE">("TABLE");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [assigneeFilter, setAssigneeFilter] = useState(searchParams.get("assignee") === "ME" ? "ME" : "ALL");
  
  const [selectedWorkOrder, setSelectedWorkOrder] = useState<WorkOrderWithRelations | null>(null);
  const [editingWorkOrder, setEditingWorkOrder] = useState<WorkOrderWithRelations | null>(null);

  const [prevParams, setPrevParams] = useState(searchParams.toString());
  const currentParamsStr = searchParams.toString();
  if (prevParams !== currentParamsStr) {
    setPrevParams(currentParamsStr);
    if (searchParams.get("action") === "new") {
      setIsCreateSheetOpen(true);
    }
    if (searchParams.get("assignee") === "ME") {
      setAssigneeFilter("ME");
    }
  }

  const handleCreateOpenChange = (open: boolean) => {
    setIsCreateSheetOpen(open);
    if (!open && searchParams.get("action") === "new") {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("action");
      router.replace(`${pathname}${params.toString() ? `?${params.toString()}` : ""}`);
    }
  };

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
        currentUserRole={currentUserRole}
        onEdit={(wo) => setEditingWorkOrder(wo)}
      />

      <EditWorkOrderSheet
        isOpen={!!editingWorkOrder}
        onOpenChange={(open) => !open && setEditingWorkOrder(null)}
        workOrder={editingWorkOrder}
        assets={assets}
        technicians={technicians}
      />

      <CreateWorkOrderSheet 
        isOpen={isCreateSheetOpen}
        onOpenChange={handleCreateOpenChange}
        assets={assets}
        technicians={technicians}
      />
    </div>
  );
}
