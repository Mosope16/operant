"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { OperantLogo } from "@/components/logo";
import { AppNavigation } from "./AppNavigation";
import { MobileNavSheet } from "./MobileNavSheet";
import { ThemeToggle } from "@/components/theme-toggle";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { WorkspaceSwitcher } from "@/components/workspace/WorkspaceSwitcher";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import type { User } from "@prisma/client";

interface WorkspaceItem {
  tenantId: string;
  tenantName: string;
  tenantSlug: string;
  role: string;
}

interface AppLayoutClientProps {
  user: User;
  workspaces: WorkspaceItem[];
  initialCollapsed?: boolean;
  children: React.ReactNode;
}

const STORAGE_KEY = "operant_sidebar_collapsed";

export function AppLayoutClient({
  user,
  workspaces,
  initialCollapsed = false,
  children,
}: AppLayoutClientProps) {
  const [isCollapsed, setIsCollapsed] = useState(initialCollapsed);

  // Sync preference with localStorage on client mount if available
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored !== null) {
        const parsed = stored === "true";
        if (parsed !== initialCollapsed) {
          requestAnimationFrame(() => {
            setIsCollapsed(parsed);
          });
        }
      }
    } catch {
      // Ignore localStorage errors (e.g., privacy mode)
    }
  }, [initialCollapsed]);

  const toggleSidebar = useCallback(() => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY, String(next));
        document.cookie = `${STORAGE_KEY}=${next}; path=/; max-age=31536000; SameSite=Lax`;
      } catch {
        // Ignore cookie/storage errors
      }
      return next;
    });
  }, []);

  // Keyboard shortcut: Ctrl+B or Cmd+B to toggle sidebar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleSidebar]);

  return (
    <div className="relative flex h-screen w-full bg-background text-foreground overflow-hidden">
      {/* Ambient glassmorphic light glows */}
      <div className="pointer-events-none fixed -top-32 -left-32 h-96 w-96 rounded-full bg-emerald-500/[0.035] blur-[100px] z-0" />
      <div className="pointer-events-none fixed top-1/2 -right-40 h-[480px] w-[480px] rounded-full bg-emerald-600/[0.025] blur-[120px] z-0" />

      {/* Desktop Sidebar (Level 3 Base with subtle elevation and smooth collapse transition) */}
      <aside
        className={cn(
          "hidden border-r border-sidebar-border/50 bg-sidebar/90 backdrop-blur-xl md:flex md:flex-col shrink-0 z-20 shadow-2xl transition-[width] duration-200 ease-in-out motion-reduce:transition-none",
          isCollapsed ? "w-[72px]" : "w-[240px]"
        )}
      >
        {/* Sidebar Header with Operant Logo & Collapse Toggle */}
        <div
          className={cn(
            "flex h-14 items-center border-b border-sidebar-border/30 shrink-0 lg:h-[60px] transition-all duration-200",
            isCollapsed ? "justify-between px-2.5" : "justify-between px-4"
          )}
        >
          {!isCollapsed ? (
            <>
              <Link href="/" className="flex items-center gap-2.5 group min-w-0" title="Operant Home">
                <div className="relative flex items-center justify-center p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 shadow-xs shadow-emerald-500/20 group-hover:border-emerald-500/40 transition-colors shrink-0">
                  <OperantLogo className="w-5 h-5 text-emerald-400" />
                </div>
                <span className="font-bold text-base tracking-tight text-foreground font-mono truncate">
                  Operant
                </span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-medium text-emerald-400/80 bg-emerald-500/10 border border-emerald-500/20 shrink-0">
                  CMMS
                </span>
              </Link>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={toggleSidebar}
                      aria-label="Collapse sidebar"
                      className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-emerald-500/10 shrink-0 transition-colors"
                    >
                      <PanelLeftClose className="w-4 h-4" />
                    </Button>
                  }
                />
                <TooltipContent side="right">Collapse sidebar (Ctrl+B)</TooltipContent>
              </Tooltip>
            </>
          ) : (
            <>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Link
                      href="/"
                      className="relative flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 shadow-xs hover:border-emerald-500/40 transition-colors shrink-0"
                      aria-label="Operant CMMS Home"
                    >
                      <OperantLogo className="w-4 h-4 text-emerald-400" />
                    </Link>
                  }
                />
                <TooltipContent side="right">Operant CMMS</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={toggleSidebar}
                      aria-label="Expand sidebar"
                      className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground hover:bg-emerald-500/10 shrink-0 transition-colors"
                    >
                      <PanelLeftOpen className="w-4 h-4" />
                    </Button>
                  }
                />
                <TooltipContent side="right">Expand sidebar (Ctrl+B)</TooltipContent>
              </Tooltip>
            </>
          )}
        </div>

        {/* Sidebar Navigation Body */}
        <div
          className={cn(
            "flex-1 py-4 overflow-y-auto no-scrollbar",
            isCollapsed ? "px-2" : "px-3"
          )}
        >
          <nav className="grid items-start text-xs font-medium">
            <AppNavigation user={user} isCollapsed={isCollapsed} />
          </nav>
        </div>

        {/* Sidebar Footer with Glass User Profile */}
        <div
          className={cn(
            "mt-auto border-t border-sidebar-border/40 bg-sidebar/60 backdrop-blur-md transition-all duration-200",
            isCollapsed ? "p-2" : "p-3"
          )}
        >
          {!isCollapsed ? (
            <div className="flex items-center justify-between gap-2 p-2 rounded-xl border border-white/[0.04] bg-white/[0.02]">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold uppercase shrink-0 border border-emerald-500/20 text-xs shadow-xs">
                  {user.firstName?.[0] || user.email[0]}
                  <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-background" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-semibold truncate text-foreground leading-tight">
                    {user.firstName ? `${user.firstName} ${user.lastName || ""}` : user.email}
                  </span>
                  <span className="text-[10px] font-mono text-muted-foreground truncate uppercase tracking-wider">
                    {user.role}
                  </span>
                </div>
              </div>
              <SignOutButton variant="icon" title="Clock out / Sign out" />
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 py-1">
              <Tooltip>
                <TooltipTrigger
                  render={
                    <div
                      className="relative w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold uppercase shrink-0 border border-emerald-500/20 text-xs shadow-xs cursor-default"
                      aria-label={`${user.firstName || user.email} (${user.role})`}
                    >
                      {user.firstName?.[0] || user.email[0]}
                      <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-background" />
                    </div>
                  }
                />
                <TooltipContent side="right">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-semibold text-xs text-foreground">
                      {user.firstName ? `${user.firstName} ${user.lastName || ""}` : user.email}
                    </span>
                    <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider">
                      {user.role}
                    </span>
                  </div>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger
                  render={
                    <div className="flex items-center justify-center">
                      <SignOutButton variant="icon" title="Clock out / Sign out" />
                    </div>
                  }
                />
                <TooltipContent side="right">Clock out / Sign out</TooltipContent>
              </Tooltip>
            </div>
          )}
        </div>
      </aside>

      {/* Main Layout Area */}
      <div className="flex flex-col flex-1 h-screen overflow-hidden z-10 transition-[margin,width] duration-200 ease-in-out">
        {/* Glass Topbar Header */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 sm:gap-4 border-b border-border/40 bg-background/70 backdrop-blur-xl px-4 lg:h-[60px] lg:px-6 justify-between shrink-0 shadow-xs">
          <div className="flex items-center gap-2.5 sm:gap-4">
            <MobileNavSheet user={user} />
            <WorkspaceSwitcher workspaces={workspaces} activeTenantId={user.tenantId} />
            <Link href="/" className="flex items-center gap-2 md:hidden">
              <OperantLogo className="w-6 h-6 text-emerald-400" />
              <span className="font-bold text-base tracking-tight font-mono">Operant</span>
            </Link>
          </div>
          <div className="flex gap-2 sm:gap-3 items-center">
            <ThemeToggle className="text-muted-foreground hover:text-foreground hover:bg-emerald-500/10" />
            <div className="h-4 w-px bg-border/60 hidden sm:block" />
            <SignOutButton variant="header" />
          </div>
        </header>

        {/* Content Area */}
        <main className="flex flex-1 flex-col gap-4 p-4 sm:p-5 lg:gap-6 lg:p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
