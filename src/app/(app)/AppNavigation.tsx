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
      .map(group => ({
        ...group,
        items: group.items.filter(item => hasModuleAccess(user, item.moduleKey))
      }))
      .filter(group => group.items.length > 0);
  }, [user]);

  return (
    <div className="flex flex-col gap-5 w-full">
      {filteredNavigation.map((group) => (
        <div key={group.label} className="flex flex-col gap-1.5">
          <h4 className="px-3 text-xs font-semibold text-muted-foreground tracking-wider mb-1">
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
                  "flex items-center gap-3 rounded-lg px-3 h-9 text-sm font-medium transition-all border",
                  isActive
                    ? "bg-emerald-500/10 border-emerald-500/10 text-emerald-600 dark:text-emerald-500"
                    : "border-transparent text-muted-foreground text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                )}
              >
                <item.icon
                  className={cn(
                    "w-[18px] h-[18px] shrink-0",
                    isActive ? "text-emerald-600 dark:text-emerald-500" : "text-muted-foreground text-muted-foreground"
                  )}
                />
                {item.name}
              </Link>
            );
          })}
        </div>
      ))}
    </div>
  );
}
