import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Plus, PenTool, Box, AlertTriangle, FileText } from "lucide-react";
import { UserRole } from "@prisma/client";

interface QuickActionsProps {
  role: UserRole;
}

export function QuickActions({ role }: QuickActionsProps) {
  if (role === "TECHNICIAN") {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/work-orders?assignee=ME"
          className={cn(buttonVariants({ size: "sm" }), "bg-emerald-600 hover:bg-emerald-500 text-white text-xs h-8 border border-emerald-400/20 shadow-xs shadow-emerald-950/40")}
        >
          <PenTool className="h-3.5 w-3.5 mr-1.5" />
          My Work Orders
        </Link>
        <Link
          href="/requests?action=new"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "text-xs h-8 border-white/10 bg-card/60 backdrop-blur-md hover:border-emerald-500/30 hover:bg-emerald-500/10")}
        >
          <AlertTriangle className="h-3.5 w-3.5 mr-1.5" />
          Report Issue
        </Link>
      </div>
    );
  }

  if (role === "REQUESTER") {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/requests?action=new"
          className={cn(buttonVariants({ size: "sm" }), "bg-emerald-600 hover:bg-emerald-500 text-white text-xs h-8 border border-emerald-400/20 shadow-xs shadow-emerald-950/40")}
        >
          <AlertTriangle className="h-3.5 w-3.5 mr-1.5" />
          Report Issue
        </Link>
        <Link
          href="/requests"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "text-xs h-8 border-white/10 bg-card/60 backdrop-blur-md hover:border-emerald-500/30 hover:bg-emerald-500/10")}
        >
          <FileText className="h-3.5 w-3.5 mr-1.5" />
          My Requests
        </Link>
      </div>
    );
  }

  // Admin / Manager
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link
        href="/assets?action=new"
        className={cn(buttonVariants({ size: "sm" }), "bg-emerald-600 hover:bg-emerald-500 text-white text-xs h-8 border border-emerald-400/20 shadow-xs shadow-emerald-950/40")}
      >
        <Plus className="h-3.5 w-3.5 mr-1.5" />
        Add Asset
      </Link>
      <Link
        href="/work-orders?action=new"
        className={cn(buttonVariants({ variant: "outline", size: "sm" }), "text-xs h-8 border-white/10 bg-card/60 backdrop-blur-md hover:border-emerald-500/30 hover:bg-emerald-500/10")}
      >
        <PenTool className="h-3.5 w-3.5 mr-1.5" />
        Create Work Order
      </Link>
      <Link
        href="/inventory?action=new"
        className={cn(buttonVariants({ variant: "outline", size: "sm" }), "text-xs h-8 border-white/10 bg-card/60 backdrop-blur-md hover:border-emerald-500/30 hover:bg-emerald-500/10")}
      >
        <Box className="h-3.5 w-3.5 mr-1.5" />
        Add Inventory
      </Link>
    </div>
  );
}
