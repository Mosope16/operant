"use client";

import { PlannerWorkOrder } from "./PlannerClient";
import { addDays, isSameDay, parseISO } from "date-fns";
import { DayColumn } from "./DayColumn";

interface PlannerBoardProps {
  workOrders: PlannerWorkOrder[];
  startDate: string;
  endDate: string;
  onReschedule: (id: string, date: string | null) => void;
  currentUserId: string;
}

export function PlannerBoard({ workOrders, startDate, endDate, onReschedule, currentUserId }: PlannerBoardProps) {
  const start = parseISO(startDate);
  
  // Generate 7 days for the week
  const days = Array.from({ length: 7 }).map((_, i) => addDays(start, i));

  return (
    <div className="flex-1 overflow-x-auto bg-background h-full">
      <div className="flex h-full min-w-[1000px]">
        {days.map(day => {
          // Filter work orders for this specific day
          const dayWorkOrders = workOrders.filter(wo => {
            if (!wo.scheduledDate) return false;
            return isSameDay(new Date(wo.scheduledDate), day);
          });
          
          return (
            <DayColumn 
              key={day.toISOString()} 
              date={day} 
              workOrders={dayWorkOrders} 
              onReschedule={onReschedule}
              currentUserId={currentUserId}
            />
          );
        })}
      </div>
    </div>
  );
}
