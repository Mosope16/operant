"use client";

import { useTransition } from "react";
import { switchWorkspaceAction } from "@/app/actions/workspace";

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
      <div className="font-semibold text-sm text-foreground truncate max-w-[200px]" title={activeWorkspace?.tenantName || "Operant Workspace"}>
        {activeWorkspace?.tenantName || "Operant Workspace"}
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
      <select
        aria-label="Select active workspace"
        value={activeTenantId}
        onChange={handleSwitch}
        disabled={isPending}
        className="h-8 rounded-md border border-input bg-card px-2.5 py-1 text-xs font-semibold text-foreground shadow-2xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-500 cursor-pointer disabled:opacity-50"
      >
        {workspaces.map((ws) => (
          <option key={ws.tenantId} value={ws.tenantId}>
            {ws.tenantName} ({ws.role.toLowerCase()})
          </option>
        ))}
      </select>
      {isPending && (
        <span className="text-[11px] text-muted-foreground animate-pulse">Switching...</span>
      )}
    </div>
  );
}
