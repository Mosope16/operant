"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { OperantLogo } from "@/components/logo";
import { AppNavigation } from "./AppNavigation";
import { SignOutButton } from "@/components/auth/SignOutButton";
import type { User } from "@prisma/client";

export function MobileNavSheet({ user }: { user: User }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setOpen(false);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button variant="outline" size="icon" className="shrink-0 md:hidden h-9 w-9">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle navigation menu</span>
          </Button>
        }
      />
      <SheetContent side="left" className="flex flex-col w-[280px] sm:w-[320px] p-0 bg-sidebar/95 backdrop-blur-2xl border-r border-sidebar-border/40 shadow-2xl">
        <div className="flex h-14 items-center justify-between border-b border-sidebar-border/30 px-5 shrink-0">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="relative flex items-center justify-center p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 shadow-xs shadow-emerald-500/20">
              <OperantLogo className="w-5 h-5 text-emerald-400" />
            </div>
            <span className="font-bold text-lg tracking-tight font-mono text-foreground">Operant</span>
          </Link>
          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-medium text-emerald-400/80 bg-emerald-500/10 border border-emerald-500/20">
            CMMS
          </span>
        </div>
        <div className="flex-1 overflow-y-auto no-scrollbar py-4 px-3">
          <nav className="grid font-medium">
            <AppNavigation user={user} onNavigate={() => setOpen(false)} />
          </nav>
        </div>
        <div className="mt-auto border-t border-sidebar-border/40 p-4 space-y-3 bg-sidebar/60 backdrop-blur-md">
          <div className="flex items-center gap-3 p-2 rounded-xl border border-white/[0.04] bg-white/[0.02]">
            <div className="relative w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold uppercase shrink-0 border border-emerald-500/20 text-xs shadow-xs">
              {user.firstName?.[0] || user.email[0]}
              <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-background" />
            </div>
            <div className="flex flex-col overflow-hidden min-w-0">
              <span className="text-xs font-semibold truncate text-foreground leading-tight">
                {user.firstName ? `${user.firstName} ${user.lastName || ""}` : user.email}
              </span>
              <span className="text-[10px] font-mono text-muted-foreground truncate uppercase tracking-wider">
                {user.role}
              </span>
            </div>
          </div>
          <SignOutButton variant="full" />
        </div>
      </SheetContent>
    </Sheet>
  );
}
