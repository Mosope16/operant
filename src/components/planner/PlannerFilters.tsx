"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/use-debounce";
import { useState, useEffect } from "react";

interface PlannerFiltersProps {
  technicians: Array<{ id: string; firstName: string | null; lastName: string | null; email?: string }>;
  currentUserId: string;
}

export function PlannerFilters({ technicians, currentUserId }: PlannerFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "");
  const debouncedSearch = useDebounce(searchTerm, 300);

  useEffect(() => {
    const currentSearch = searchParams.get("search") || "";
    if (debouncedSearch === currentSearch) return;

    const params = new URLSearchParams(searchParams.toString());
    if (debouncedSearch) {
      params.set("search", debouncedSearch);
    } else {
      params.delete("search");
    }
    const newQuery = params.toString();
    const currentQuery = searchParams.toString();
    if (newQuery !== currentQuery) {
      router.push(`/planner${newQuery ? `?${newQuery}` : ""}`);
    }
  }, [debouncedSearch, router, searchParams]);

  const handleSelectFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "all") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    router.push(`/planner?${params.toString()}`);
  };

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <div className="relative flex-1 max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input 
          placeholder="Search schedule..." 
          className="pl-9 bg-background/50 border-white/[0.08] focus:border-emerald-500/50 text-xs text-foreground"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <select 
        className="h-10 rounded-lg border border-white/[0.08] bg-background/50 px-3 py-2 text-xs font-mono text-foreground focus:outline-none focus:border-emerald-500/50"
        value={searchParams.get("technicianId") || "all"}
        onChange={(e) => handleSelectFilter("technicianId", e.target.value)}
      >
        <option value="all">All Assignees</option>
        <option value={currentUserId}>My Work Orders</option>
        <option value="unassigned">Unassigned</option>
        {technicians.map(tech => (
          <option key={tech.id} value={tech.id}>
            {tech.firstName} {tech.lastName}
          </option>
        ))}
      </select>

      <select 
        className="h-10 rounded-lg border border-white/[0.08] bg-background/50 px-3 py-2 text-xs font-mono text-foreground focus:outline-none focus:border-emerald-500/50"
        value={searchParams.get("priority") || "all"}
        onChange={(e) => handleSelectFilter("priority", e.target.value)}
      >
        <option value="all">All Priorities</option>
        <option value="CRITICAL">Critical</option>
        <option value="HIGH">High</option>
        <option value="MEDIUM">Medium</option>
        <option value="LOW">Low</option>
      </select>
    </div>
  );
}
