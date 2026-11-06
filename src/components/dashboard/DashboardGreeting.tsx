"use client";

import { useState, useEffect } from "react";

interface DashboardGreetingProps {
  name: string;
  subtitle: string;
}

export function DashboardGreeting({ name, subtitle }: DashboardGreetingProps) {
  const [greeting, setGreeting] = useState(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  });

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) {
      setGreeting("Good morning");
    } else if (hour < 18) {
      setGreeting("Good afternoon");
    } else {
      setGreeting("Good evening");
    }
  }, []);

  return (
    <div>
      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
        {greeting}, {name}
      </h1>
      <p className="text-muted-foreground mt-1 text-xs sm:text-sm">{subtitle}</p>
    </div>
  );
}
