"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, LayoutGrid, List } from "lucide-react";

interface WorkOrderFiltersProps {
  search: string;
  setSearch: (s: string) => void;
  statusFilter: string;
  setStatusFilter: (s: string) => void;
  priorityFilter: string;
  setPriorityFilter: (s: string) => void;
  assigneeFilter: string;
  setAssigneeFilter: (s: string) => void;
  
  viewMode: "BOARD" | "TABLE";
  setViewMode: (v: "BOARD" | "TABLE") => void;
}

export function WorkOrderFilters({
  search, setSearch,
  statusFilter, setStatusFilter,
  priorityFilter, setPriorityFilter,
  assigneeFilter, setAssigneeFilter,
  viewMode, setViewMode
}: WorkOrderFiltersProps) {
  
  return (
    <div className="flex flex-col md:flex-row items-center gap-4 justify-between bg-card p-3 rounded-lg border shadow-sm">
      
      <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
        <div className="relative w-full md:w-64">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search work orders..." 
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as string)}>
          <SelectTrigger className="w-full md:w-[140px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Statuses</SelectItem>
            <SelectItem value="OPEN">Open</SelectItem>
            <SelectItem value="ASSIGNED">Assigned</SelectItem>
            <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
            <SelectItem value="ON_HOLD">On Hold</SelectItem>
            <SelectItem value="COMPLETED">Completed</SelectItem>
            <SelectItem value="CANCELLED">Cancelled</SelectItem>
          </SelectContent>
        </Select>

        <Select value={priorityFilter} onValueChange={(v) => setPriorityFilter(v as string)}>
          <SelectTrigger className="w-full md:w-[130px]">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Priorities</SelectItem>
            <SelectItem value="CRITICAL">Critical</SelectItem>
            <SelectItem value="HIGH">High</SelectItem>
            <SelectItem value="MEDIUM">Medium</SelectItem>
            <SelectItem value="LOW">Low</SelectItem>
          </SelectContent>
        </Select>

        <div className="flex bg-muted p-1 rounded-md w-full sm:w-auto justify-center">
          <Button 
            variant={assigneeFilter === "ALL" ? "secondary" : "ghost"} 
            size="sm" 
            className="flex-1 sm:flex-none h-7 text-xs"
            onClick={() => setAssigneeFilter("ALL")}
          >
            All Work
          </Button>
          <Button 
            variant={assigneeFilter === "ME" ? "secondary" : "ghost"} 
            size="sm" 
            className="flex-1 sm:flex-none h-7 text-xs"
            onClick={() => setAssigneeFilter("ME")}
          >
            My Work
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2 border rounded-md p-1 bg-muted/50 w-full md:w-auto justify-center md:justify-start">
        <Button 
          variant={viewMode === "TABLE" ? "secondary" : "ghost"} 
          size="sm" 
          className="h-8 px-3"
          onClick={() => setViewMode("TABLE")}
        >
          <List className="w-4 h-4 mr-2" />
          Table
        </Button>
        <Button 
          variant={viewMode === "BOARD" ? "secondary" : "ghost"} 
          size="sm" 
          className="h-8 px-3"
          onClick={() => setViewMode("BOARD")}
        >
          <LayoutGrid className="w-4 h-4 mr-2" />
          Board
        </Button>
      </div>
      
    </div>
  );
}
