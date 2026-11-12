"use client";

import { useState } from "react";

interface DashboardGreetingProps {
  name: string;
  subtitle: string;
}

export function DashboardGreeting({ name, subtitle }: DashboardGreetingProps) {
  const [greeting] = useState(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  });

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2.5">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
          {greeting}, {name}
        </h1>
        <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          OPERATIONAL
        </span>
      </div>
      <p className="text-muted-foreground text-xs sm:text-sm">{subtitle}</p>
    </div>
  );
}
