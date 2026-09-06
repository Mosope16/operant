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
      <div className="flex flex-wrap gap-2">
        <Link href="/work-orders/my-tasks" className={cn(buttonVariants({ size: "sm" }), "bg-emerald-600 hover:bg-emerald-700")}>
          <PenTool className="h-4 w-4 mr-2" />
          My Work Orders
        </Link>
        <Link href="/maintenance/request" className={buttonVariants({ variant: "outline", size: "sm" })}>
          <AlertTriangle className="h-4 w-4 mr-2" />
          Report Issue
        </Link>
      </div>
    );
  }

  if (role === "REQUESTER") {
    return (
      <div className="flex flex-wrap gap-2">
        <Link href="/maintenance/request" className={cn(buttonVariants({ size: "sm" }), "bg-emerald-600 hover:bg-emerald-700")}>
          <AlertTriangle className="h-4 w-4 mr-2" />
          Report Issue
        </Link>
        <Link href="/requests/my-requests" className={buttonVariants({ variant: "outline", size: "sm" })}>
          <FileText className="h-4 w-4 mr-2" />
          My Requests
        </Link>
      </div>
    );
  }

  // Admin / Manager
  return (
    <div className="flex flex-wrap gap-2">
      <Link href="/assets/new" className={cn(buttonVariants({ size: "sm" }), "bg-emerald-600 hover:bg-emerald-700")}>
        <Plus className="h-4 w-4 mr-2" />
        Add Asset
      </Link>
      <Link href="/work-orders/new" className={buttonVariants({ variant: "outline", size: "sm" })}>
        <PenTool className="h-4 w-4 mr-2" />
        Create Work Order
      </Link>
      <Link href="/inventory/new" className={buttonVariants({ variant: "outline", size: "sm" })}>
        <Box className="h-4 w-4 mr-2" />
        Add Inventory
      </Link>
    </div>
  );
}
