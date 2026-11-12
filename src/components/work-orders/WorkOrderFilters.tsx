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
    <div className="flex flex-col md:flex-row items-center gap-3 justify-between rounded-xl border border-white/[0.08] bg-card/40 p-3 backdrop-blur-md shadow-md">
      
      <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full md:w-auto">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/60" />
          <Input 
            placeholder="Search work orders..." 
            className="pl-9 h-9 text-xs sm:text-sm bg-card/50 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50 hover:border-white/[0.15]"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as string)}>
          <SelectTrigger className="w-full sm:w-[130px] h-9 text-xs bg-card/50 border-white/[0.08] backdrop-blur-sm hover:border-white/[0.15] focus:ring-emerald-500/40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
            <SelectItem value="ALL" className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">All Statuses</SelectItem>
            <SelectItem value="OPEN" className="text-xs focus:bg-emerald-500/10 focus:text-amber-400">Open</SelectItem>
            <SelectItem value="ASSIGNED" className="text-xs focus:bg-emerald-500/10 focus:text-blue-400">Assigned</SelectItem>
            <SelectItem value="IN_PROGRESS" className="text-xs focus:bg-emerald-500/10 focus:text-cyan-400">In Progress</SelectItem>
            <SelectItem value="ON_HOLD" className="text-xs focus:bg-emerald-500/10 focus:text-zinc-400">On Hold</SelectItem>
            <SelectItem value="COMPLETED" className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">Completed</SelectItem>
            <SelectItem value="CANCELLED" className="text-xs focus:bg-emerald-500/10 focus:text-rose-400">Cancelled</SelectItem>
          </SelectContent>
        </Select>

        <Select value={priorityFilter} onValueChange={(v) => setPriorityFilter(v as string)}>
          <SelectTrigger className="w-full sm:w-[125px] h-9 text-xs bg-card/50 border-white/[0.08] backdrop-blur-sm hover:border-white/[0.15] focus:ring-emerald-500/40">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
            <SelectItem value="ALL" className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">All Priorities</SelectItem>
            <SelectItem value="CRITICAL" className="text-xs focus:bg-emerald-500/10 focus:text-rose-400">Critical</SelectItem>
            <SelectItem value="HIGH" className="text-xs focus:bg-emerald-500/10 focus:text-amber-400">High</SelectItem>
            <SelectItem value="MEDIUM" className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">Medium</SelectItem>
            <SelectItem value="LOW" className="text-xs focus:bg-emerald-500/10 focus:text-zinc-400">Low</SelectItem>
          </SelectContent>
        </Select>

        <div className="flex bg-white/[0.04] p-0.5 rounded-lg border border-white/[0.06] w-full sm:w-auto justify-center">
          <Button 
            variant="ghost"
            size="sm" 
            className={`flex-1 sm:flex-none h-7 px-2.5 text-xs font-medium rounded-md transition-all ${
              assigneeFilter === "ALL" 
                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 shadow-xs" 
                : "text-muted-foreground hover:text-foreground hover:bg-transparent"
            }`}
            onClick={() => setAssigneeFilter("ALL")}
          >
            All Work
          </Button>
          <Button 
            variant="ghost"
            size="sm" 
            className={`flex-1 sm:flex-none h-7 px-2.5 text-xs font-medium rounded-md transition-all ${
              assigneeFilter === "ME" 
                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 shadow-xs" 
                : "text-muted-foreground hover:text-foreground hover:bg-transparent"
            }`}
            onClick={() => setAssigneeFilter("ME")}
          >
            My Work
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-1 rounded-lg border border-white/[0.06] p-0.5 bg-white/[0.04] w-full sm:w-auto justify-center">
        <Button 
          variant="ghost"
          size="sm" 
          className={`h-7 px-2.5 text-xs font-medium rounded-md transition-all ${
            viewMode === "TABLE" 
              ? "bg-white/[0.10] text-foreground border border-white/[0.10] shadow-xs" 
              : "text-muted-foreground hover:text-foreground hover:bg-transparent"
          }`}
          onClick={() => setViewMode("TABLE")}
        >
          <List className="w-3.5 h-3.5 mr-1.5" />
          Table
        </Button>
        <Button 
          variant="ghost"
          size="sm" 
          className={`h-7 px-2.5 text-xs font-medium rounded-md transition-all ${
            viewMode === "BOARD" 
              ? "bg-white/[0.10] text-foreground border border-white/[0.10] shadow-xs" 
              : "text-muted-foreground hover:text-foreground hover:bg-transparent"
          }`}
          onClick={() => setViewMode("BOARD")}
        >
          <LayoutGrid className="w-3.5 h-3.5 mr-1.5" />
          Board
        </Button>
      </div>
      
    </div>
  );
}