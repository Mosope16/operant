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
        <div key={group.label} className="flex flex-col gap-1">
          <h4 className="px-3 text-[10px] font-mono font-semibold uppercase tracking-widest text-muted-foreground/70 mb-1">
            {group.label}
          </h4>
          {group.items.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.name}
                href={item.href}
                prefetch={false}
                onClick={onNavigate}
                className={cn(
                  "relative flex items-center gap-3 rounded-lg px-3 h-9 text-xs font-medium transition-all duration-150 border",
                  isActive
                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400 font-semibold shadow-xs shadow-emerald-500/10"
                    : "border-transparent text-muted-foreground hover:bg-white/[0.04] hover:text-foreground hover:border-white/[0.06]"
                )}
              >
                {isActive && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500" />
                )}
                <item.icon
                  className={cn(
                    "w-4 h-4 shrink-0 transition-colors",
                    isActive ? "text-emerald-400" : "text-muted-foreground/80 group-hover:text-foreground"
                  )}
                />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>
      ))}
    </div>
  );
}
