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
    <div className="flex flex-col sm:flex-row gap-4">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Search assets..." 
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          className="pl-9 bg-background border-border focus-visible:ring-emerald-500" 
        />
      </div>
      
      <div className="flex flex-wrap items-center gap-3">
        <Select value={filters.status} onValueChange={(val) => onFilterChange('status', val as string)}>
          <SelectTrigger className="w-full sm:w-[140px] bg-background border-border">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent className="bg-muted border-border">
            <SelectItem value="ALL" className="focus:bg-emerald-500/10 focus:text-emerald-500">All Statuses</SelectItem>
            <SelectItem value="NEEDS_ATTENTION" className="focus:bg-emerald-500/10 focus:text-emerald-500 font-semibold text-amber-500">Needs Attention</SelectItem>
            <SelectItem value="OPERATIONAL" className="focus:bg-emerald-500/10 focus:text-emerald-500">Operational</SelectItem>
            <SelectItem value="UNDER_MAINTENANCE" className="focus:bg-emerald-500/10 focus:text-emerald-500">Maintenance</SelectItem>
            <SelectItem value="FAULTY" className="focus:bg-emerald-500/10 focus:text-emerald-500">Faulty</SelectItem>
            <SelectItem value="CRITICAL" className="focus:bg-emerald-500/10 focus:text-emerald-500">Critical</SelectItem>
            <SelectItem value="RETIRED" className="focus:bg-emerald-500/10 focus:text-emerald-500">Retired</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filters.categoryId} onValueChange={(val) => onFilterChange('categoryId', val as string)}>
          <SelectTrigger className="w-full sm:w-[140px] bg-background border-border">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent className="bg-muted border-border">
            <SelectItem value="ALL" className="focus:bg-emerald-500/10 focus:text-emerald-500">All Categories</SelectItem>
            {categories.map(c => (
              <SelectItem key={c.id} value={c.id} className="focus:bg-emerald-500/10 focus:text-emerald-500">{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filters.locationId} onValueChange={(val) => onFilterChange('locationId', val as string)}>
          <SelectTrigger className="w-full sm:w-[140px] bg-background border-border">
            <SelectValue placeholder="Location" />
          </SelectTrigger>
          <SelectContent className="bg-muted border-border">
            <SelectItem value="ALL" className="focus:bg-emerald-500/10 focus:text-emerald-500">All Locations</SelectItem>
            {locations.map(l => (
              <SelectItem key={l.id} value={l.id} className="focus:bg-emerald-500/10 focus:text-emerald-500">{l.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <Select value={filters.departmentId} onValueChange={(val) => onFilterChange('departmentId', val as string)}>
          <SelectTrigger className="w-full sm:w-[140px] bg-background border-border">
            <SelectValue placeholder="Department" />
          </SelectTrigger>
          <SelectContent className="bg-muted border-border">
            <SelectItem value="ALL" className="focus:bg-emerald-500/10 focus:text-emerald-500">All Departments</SelectItem>
            {departments.map(d => (
              <SelectItem key={d.id} value={d.id} className="focus:bg-emerald-500/10 focus:text-emerald-500">{d.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
