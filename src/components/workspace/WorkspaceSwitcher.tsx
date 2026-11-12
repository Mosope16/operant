"use client";

import { useTransition } from "react";
import { switchWorkspaceAction } from "@/app/actions/workspace";
import { Building2, ChevronDown } from "lucide-react";

interface WorkspaceInfo {
  tenantId: string;
  tenantName: string;
  tenantSlug: string;
  role: string;
}

interface WorkspaceSwitcherProps {
  workspaces: WorkspaceInfo[];
  activeTenantId: string;
}

export function WorkspaceSwitcher({ workspaces, activeTenantId }: WorkspaceSwitcherProps) {
  const [isPending, startTransition] = useTransition();

  const activeWorkspace = workspaces.find((w) => w.tenantId === activeTenantId) || workspaces[0];

  if (!workspaces || workspaces.length <= 1) {
    return (
      <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-card/60 dark:bg-[#0f1714]/80 border border-border/80 dark:border-emerald-500/15 shadow-2xs">
        <div className="size-5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <Building2 className="size-3" />
        </div>
        <span
          className="font-semibold text-xs sm:text-sm text-foreground truncate max-w-[150px] sm:max-w-[200px]"
          title={activeWorkspace?.tenantName || "Operant Workspace"}
        >
          {activeWorkspace?.tenantName || "Operant Workspace"}
        </span>
      </div>
    );
  }

  const handleSwitch = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const targetTenantId = e.target.value;
    if (targetTenantId === activeTenantId) return;

    startTransition(async () => {
      try {
        await switchWorkspaceAction(targetTenantId);
        window.location.reload();
      } catch (err: any) {
        console.error("Failed to switch workspace:", err);
      }
    });
  };

  return (
    <div className="flex items-center gap-2">
      <div className="relative flex items-center">
        <div className="absolute left-2.5 pointer-events-none text-emerald-500 dark:text-emerald-400 size-4 flex items-center justify-center z-10">
          <Building2 className="size-3.5" />
        </div>
        <select
          aria-label="Select active workspace"
          value={activeTenantId}
          onChange={handleSwitch}
          disabled={isPending}
          className="h-8.5 pl-8 pr-7 rounded-lg border border-border/80 dark:border-emerald-500/20 bg-card/70 dark:bg-[#0f1714] text-xs font-semibold text-foreground shadow-2xs hover:border-emerald-500/40 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-500 cursor-pointer disabled:opacity-50 appearance-none transition-colors"
        >
          {workspaces.map((ws) => (
            <option key={ws.tenantId} value={ws.tenantId} className="bg-card text-foreground">
              {ws.tenantName} ({ws.role.toLowerCase()})
            </option>
          ))}
        </select>
        <div className="absolute right-2 pointer-events-none text-muted-foreground size-3.5 flex items-center justify-center">
          <ChevronDown className="size-3" />
        </div>
      </div>
      {isPending && (
        <span className="text-[11px] text-emerald-500 dark:text-emerald-400 font-medium animate-pulse">
          Switching...
        </span>
      )}
    </div>
  );
}
