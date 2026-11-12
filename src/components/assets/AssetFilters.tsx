import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search } from "lucide-react";
import { useState, useEffect } from "react";
import { AssetCategory, Department, Location } from "@prisma/client";

interface AssetFiltersProps {
  categories: AssetCategory[];
  locations: Location[];
  departments: Department[];
  filters: {
    search: string;
    status: string;
    categoryId: string;
    locationId: string;
    departmentId: string;
  };
  onFilterChange: (key: string, value: string) => void;
}

export function AssetFilters({ categories, locations, departments, filters, onFilterChange }: AssetFiltersProps) {
  const [prevSearch, setPrevSearch] = useState(filters.search);
  const [localSearch, setLocalSearch] = useState(filters.search);

  if (filters.search !== prevSearch) {
    setPrevSearch(filters.search);
    setLocalSearch(filters.search);
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      if (localSearch !== filters.search) {
        onFilterChange('search', localSearch);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [localSearch, filters.search, onFilterChange]);

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
        <Input 
          placeholder="Search assets by name or code..." 
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          className="pl-9 h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50 hover:border-white/[0.15]" 
        />
      </div>
      
      <div className="flex flex-wrap items-center gap-2.5">
        <Select value={filters.status} onValueChange={(val) => onFilterChange('status', val as string)}>
          <SelectTrigger className="w-full sm:w-[135px] h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm hover:border-white/[0.15] focus:ring-emerald-500/40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
            <SelectItem value="ALL" className="focus:bg-emerald-500/10 focus:text-emerald-400 text-xs">All Statuses</SelectItem>
            <SelectItem value="NEEDS_ATTENTION" className="focus:bg-emerald-500/10 focus:text-amber-400 font-medium text-amber-400 text-xs">Needs Attention</SelectItem>
            <SelectItem value="OPERATIONAL" className="focus:bg-emerald-500/10 focus:text-emerald-400 text-xs">Operational</SelectItem>
            <SelectItem value="UNDER_MAINTENANCE" className="focus:bg-emerald-500/10 focus:text-cyan-400 text-xs">Maintenance</SelectItem>
            <SelectItem value="FAULTY" className="focus:bg-emerald-500/10 focus:text-amber-400 text-xs">Faulty</SelectItem>
            <SelectItem value="CRITICAL" className="focus:bg-emerald-500/10 focus:text-rose-400 text-xs">Critical</SelectItem>
            <SelectItem value="RETIRED" className="focus:bg-emerald-500/10 focus:text-zinc-400 text-xs">Retired</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filters.categoryId} onValueChange={(val) => onFilterChange('categoryId', val as string)}>
          <SelectTrigger className="w-full sm:w-[135px] h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm hover:border-white/[0.15] focus:ring-emerald-500/40">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
            <SelectItem value="ALL" className="focus:bg-emerald-500/10 focus:text-emerald-400 text-xs">All Categories</SelectItem>
            {categories.map(c => (
              <SelectItem key={c.id} value={c.id} className="focus:bg-emerald-500/10 focus:text-emerald-400 text-xs">{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filters.locationId} onValueChange={(val) => onFilterChange('locationId', val as string)}>
          <SelectTrigger className="w-full sm:w-[135px] h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm hover:border-white/[0.15] focus:ring-emerald-500/40">
            <SelectValue placeholder="Location" />
          </SelectTrigger>
          <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
            <SelectItem value="ALL" className="focus:bg-emerald-500/10 focus:text-emerald-400 text-xs">All Locations</SelectItem>
            {locations.map(l => (
              <SelectItem key={l.id} value={l.id} className="focus:bg-emerald-500/10 focus:text-emerald-400 text-xs">{l.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <Select value={filters.departmentId} onValueChange={(val) => onFilterChange('departmentId', val as string)}>
          <SelectTrigger className="w-full sm:w-[135px] h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm hover:border-white/[0.15] focus:ring-emerald-500/40">
            <SelectValue placeholder="Department" />
          </SelectTrigger>
          <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
            <SelectItem value="ALL" className="focus:bg-emerald-500/10 focus:text-emerald-400 text-xs">All Departments</SelectItem>
            {departments.map(d => (
              <SelectItem key={d.id} value={d.id} className="focus:bg-emerald-500/10 focus:text-emerald-400 text-xs">{d.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}