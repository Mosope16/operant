"use client";

import { useMemo } from "react";
import type { User } from "@prisma/client";
import { hasModuleAccess } from "@/lib/auth/permissions";
import { ModuleKey } from "@/config/modules";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Wrench,
  CalendarDays,
  MessageSquare,
  Box,
  LineChart,
  Users,
  Activity,
  Settings,
  Package,
  CalendarClock,
} from "lucide-react";

type NavGroup = {
  label: string;
  items: NavItem[];
};

type NavItem = {
  name: string;
  href: string;
  icon: React.ElementType;
  moduleKey: ModuleKey;
};

const navigation: NavGroup[] = [
  {
    label: "OVERVIEW",
    items: [
      { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard, moduleKey: "dashboard" },
    ],
  },
  {
    label: "OPERATIONS",
    items: [
      { name: "Assets", href: "/assets", icon: Box, moduleKey: "assets" },
      { name: "Maintenance", href: "/maintenance", icon: CalendarClock, moduleKey: "maintenance" },
      { name: "Work Orders", href: "/work-orders", icon: Wrench, moduleKey: "work_orders" },
      { name: "Planner", href: "/planner", icon: CalendarDays, moduleKey: "planner" },
      { name: "Requests", href: "/requests", icon: MessageSquare, moduleKey: "requests" },
    ],
  },
  {
    label: "RESOURCES",
    items: [
      { name: "Inventory", href: "/inventory", icon: Package, moduleKey: "inventory" },
      { name: "Team", href: "/team", icon: Users, moduleKey: "team" },
    ],
  },
  {
    label: "INSIGHTS",
    items: [
      { name: "Reports", href: "/reports", icon: LineChart, moduleKey: "reports" },
      { name: "Activity", href: "/activity", icon: Activity, moduleKey: "activity" },
    ],
  },
  {
    label: "SYSTEM",
    items: [
      { name: "Workspace", href: "/workspace", icon: Settings, moduleKey: "workspace" },
    ],
  },
];

export function AppNavigation({ user, onNavigate }: { user: User; onNavigate?: () => void }) {
  const pathname = usePathname();

  const filteredNavigation = useMemo(() => {
    return navigation
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => hasModuleAccess(user, item.moduleKey)),
      }))
      .filter((group) => group.items.length > 0);
  }, [user]);

  return (
    <div className="flex flex-col gap-6 w-full">
      {filteredNavigation.map((group) => (
        <div key={group.label} className="flex flex-col gap-1">
          <h4 className="px-3 text-[10px] font-semibold text-emerald-600/70 dark:text-emerald-400/60 uppercase tracking-widest mb-1.5 select-none">
            {group.label}
          </h4>
          {group.items.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "relative flex items-center gap-3 rounded-lg px-3 h-9 text-xs sm:text-sm font-medium transition-all duration-150 border group",
                  isActive
                    ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-400 font-semibold shadow-[0_0_12px_rgba(16,185,129,0.12)]"
                    : "border-transparent text-muted-foreground hover:bg-emerald-500/5 hover:border-emerald-500/15 hover:text-foreground"
                )}
              >
                {isActive && (
                  <span
                    className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-emerald-500 shadow-[0_0_8px_rgba(52,211,153,0.7)]"
                    aria-hidden="true"
                  />
                )}
                <item.icon
                  className={cn(
                    "w-[17px] h-[17px] shrink-0 transition-colors duration-150",
                    isActive
                      ? "text-emerald-600 dark:text-emerald-400 drop-shadow-[0_0_6px_rgba(16,185,129,0.4)]"
                      : "text-muted-foreground group-hover:text-emerald-600 dark:group-hover:text-emerald-400"
                  )}
                />
                <span className="truncate">{item.name}</span>
              </Link>
            );
          })}
        </div>
      ))}
    </div>
  );
}
