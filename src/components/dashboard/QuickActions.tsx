import Link from "next/link";
import { cn } from "@/lib/utils";
import { Plus, PenTool, Box, AlertTriangle, FileText } from "lucide-react";
import { UserRole } from "@prisma/client";

interface QuickActionsProps {
  role: UserRole;
}

export function QuickActions({ role }: QuickActionsProps) {
  const primaryButtonClass =
    "inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-semibold text-xs h-8.5 px-3.5 border border-emerald-400/30 shadow-[0_2px_12px_rgba(16,185,129,0.25)] transition-all duration-150 active:scale-[0.98]";

  const secondaryButtonClass =
    "inline-flex items-center justify-center gap-1.5 rounded-lg bg-card/70 dark:bg-[#0f1714]/80 hover:bg-emerald-500/10 border border-border/80 dark:border-emerald-500/20 hover:border-emerald-500/40 text-foreground font-medium text-xs h-8.5 px-3.5 shadow-2xs transition-all duration-150 active:scale-[0.98]";

  if (role === "TECHNICIAN") {
    return (
      <div className="flex flex-wrap items-center gap-2.5">
        <Link href="/work-orders?assignee=ME" className={primaryButtonClass}>
          <PenTool className="size-3.5" />
          <span>My Work Orders</span>
        </Link>
        <Link href="/requests?action=new" className={secondaryButtonClass}>
          <AlertTriangle className="size-3.5 text-amber-500" />
          <span>Report Issue</span>
        </Link>
      </div>
    );
  }

  if (role === "REQUESTER") {
    return (
      <div className="flex flex-wrap items-center gap-2.5">
        <Link href="/requests?action=new" className={primaryButtonClass}>
          <AlertTriangle className="size-3.5" />
          <span>Report Issue</span>
        </Link>
        <Link href="/requests" className={secondaryButtonClass}>
          <FileText className="size-3.5" />
          <span>My Requests</span>
        </Link>
      </div>
    );
  }

  // Admin / Manager
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <Link href="/assets?action=new" className={primaryButtonClass}>
        <Plus className="size-3.5" />
        <span>Add Asset</span>
      </Link>
      <Link href="/work-orders?action=new" className={secondaryButtonClass}>
        <PenTool className="size-3.5 text-emerald-500" />
        <span>Create Work Order</span>
      </Link>
      <Link href="/inventory?action=new" className={secondaryButtonClass}>
        <Box className="size-3.5 text-emerald-500" />
        <span>Add Inventory</span>
      </Link>
    </div>
  );
}
