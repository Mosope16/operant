"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";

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
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
          <Sparkles className="size-2.5 text-emerald-500" />
          Live Operations
        </span>
      </div>
      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
        {greeting}, <span className="text-emerald-600 dark:text-emerald-400">{name}</span>
      </h1>
      <p className="text-muted-foreground text-xs sm:text-sm">{subtitle}</p>
    </div>
  );
}
