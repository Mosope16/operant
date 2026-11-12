"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Building2, MapPin, Tags, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

export const WORKSPACE_TABS = [
  { id: "general", label: "General", icon: Settings, desc: "Organization identity and core settings" },
  { id: "departments", label: "Departments", icon: Building2, desc: "Operational business units and branches" },
  { id: "locations", label: "Locations", icon: MapPin, desc: "Physical facilities, buildings, and floors" },
  { id: "categories", label: "Asset Categories", icon: Tags, desc: "Equipment classifications and groupings" },
] as const;

export type WorkspaceTabId = (typeof WORKSPACE_TABS)[number]["id"];

export function WorkspaceNav() {
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab") || "general";

  return (
    <div className="w-full overflow-hidden">
      <nav className="flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar py-1 lg:py-0 p-1.5 lg:p-0 rounded-xl lg:rounded-none bg-card/60 lg:bg-transparent border border-white/[0.08] lg:border-none backdrop-blur-md lg:backdrop-blur-none text-sm font-medium">
        {WORKSPACE_TABS.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <Link
              key={item.id}
              href={`/workspace?tab=${item.id}`}
              className={cn(
                "flex items-center gap-2.5 rounded-lg lg:rounded-xl px-3 sm:px-3.5 py-2 lg:py-2.5 transition-all whitespace-nowrap text-xs sm:text-sm shrink-0 lg:shrink",
                isActive
                  ? "bg-emerald-500/15 text-emerald-400 font-semibold border border-emerald-500/30 shadow-xs"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/[0.05] border border-transparent"
              )}
            >
              <Icon
                className={cn(
                  "w-4 h-4 shrink-0",
                  isActive ? "text-emerald-400" : "text-muted-foreground"
                )}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}