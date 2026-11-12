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
      <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg border border-emerald-500/15 bg-emerald-500/[0.04] backdrop-blur-xs">
        <Building2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        <span className="font-semibold text-xs text-foreground truncate max-w-[180px]" title={activeWorkspace?.tenantName || "Operant Workspace"}>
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
    <div className="relative flex items-center">
      <div className="relative flex items-center gap-1.5 h-8 rounded-lg border border-emerald-500/20 bg-emerald-500/[0.05] hover:bg-emerald-500/[0.08] hover:border-emerald-500/30 transition-all backdrop-blur-md px-2.5 shadow-xs">
        <Building2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 pointer-events-none" />
        <select
          aria-label="Select active workspace"
          value={activeTenantId}
          onChange={handleSwitch}
          disabled={isPending}
          className="appearance-none bg-transparent pr-5 text-xs font-semibold text-foreground focus-visible:outline-none cursor-pointer disabled:opacity-50"
        >
          {workspaces.map((ws) => (
            <option key={ws.tenantId} value={ws.tenantId} className="bg-popover text-popover-foreground">
              {ws.tenantName} ({ws.role.toLowerCase()})
            </option>
          ))}
        </select>
        <ChevronDown className="w-3 h-3 text-muted-foreground absolute right-2 pointer-events-none" />
      </div>
      {isPending && (
        <span className="ml-2 text-[11px] font-mono text-emerald-400 animate-pulse">Switching...</span>
      )}
    </div>
  );
}
