"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { format, addWeeks, subWeeks, startOfWeek, endOfWeek } from "date-fns";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function PlannerHeader({ baseDate }: { baseDate: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentDate = new Date(baseDate);

  const handlePreviousWeek = () => {
    const newDate = subWeeks(currentDate, 1);
    updateDate(newDate);
  };

  const handleNextWeek = () => {
    const newDate = addWeeks(currentDate, 1);
    updateDate(newDate);
  };

  const handleToday = () => {
    updateDate(new Date());
  };

  const updateDate = (date: Date) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("date", date.toISOString());
    router.push(`/planner?${params.toString()}`);
  };

  const start = startOfWeek(currentDate, { weekStartsOn: 1 });
  const end = endOfWeek(currentDate, { weekStartsOn: 1 });
  
  const isSameMonth = start.getMonth() === end.getMonth();
  const weekRangeLabel = isSameMonth 
    ? `${format(start, "MMMM d")} - ${format(end, "d, yyyy")}`
    : `${format(start, "MMMM d")} - ${format(end, "MMMM d, yyyy")}`;

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-white/[0.08] bg-background/80 backdrop-blur-md p-3.5 sm:p-4 lg:px-6 gap-3">
      <div className="flex items-center justify-between w-full sm:w-auto">
        <h1 className="text-xl font-bold text-foreground tracking-tight">Planner</h1>
        
        {/* View toggle */}
        <div className="hidden md:flex bg-white/[0.03] rounded-xl p-1 border border-white/[0.08] ml-4">
          <Button variant="ghost" size="sm" className="h-7 text-xs px-3 text-muted-foreground opacity-50 cursor-not-allowed">Month</Button>
          <Button variant="ghost" size="sm" className="h-7 text-xs px-3 bg-white/[0.08] text-foreground shadow-xs font-medium">Week</Button>
          <Button variant="ghost" size="sm" className="h-7 text-xs px-3 text-muted-foreground opacity-50 cursor-not-allowed">Day</Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
        <div className="flex items-center gap-1 bg-white/[0.03] rounded-xl border border-white/[0.08] p-0.5">
          <Button variant="ghost" size="icon" onClick={handlePreviousWeek} className="h-8 w-8 text-muted-foreground hover:text-foreground">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="ghost" onClick={handleToday} className="h-8 px-3 text-xs sm:text-sm font-medium text-foreground/80 hover:text-foreground">
            Today
          </Button>
          <Button variant="ghost" size="icon" onClick={handleNextWeek} className="h-8 w-8 text-muted-foreground hover:text-foreground">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="text-xs sm:text-sm font-medium font-mono text-foreground/80 text-right">
          {weekRangeLabel}
        </div>
      </div>
    </div>
  );
}
