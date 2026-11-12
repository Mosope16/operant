"use client";

import { useState } from "react";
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
          <Button
            variant="outline"
            size="icon"
            className="shrink-0 md:hidden h-9 w-9 bg-card/60 dark:bg-[#0f1714]/70 border-border/80 dark:border-emerald-500/20 hover:dark:border-emerald-500/40"
          >
            <Menu className="h-4.5 w-4.5 text-foreground" />
            <span className="sr-only">Toggle navigation menu</span>
          </Button>
        }
      />
      <SheetContent
        side="left"
        className="flex flex-col w-[280px] sm:w-[320px] p-0 bg-background/95 dark:bg-[#0b120f]/95 backdrop-blur-xl border-r border-border/80 dark:border-emerald-500/15 shadow-2xl"
      >
        <div className="flex h-14 items-center justify-between border-b border-border/80 dark:border-emerald-500/10 px-5 shrink-0">
          <Link href="/" className="flex items-center gap-2.5">
            <OperantLogo className="w-7 h-7 text-emerald-500 drop-shadow-[0_0_8px_rgba(16,185,129,0.35)]" />
            <span className="font-bold text-lg tracking-tight text-foreground">Operant</span>
          </Link>
          <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            CMMS
          </span>
        </div>
        <div className="flex-1 overflow-y-auto no-scrollbar py-4 px-3">
          <nav className="grid font-medium">
            <AppNavigation user={user} onNavigate={() => setOpen(false)} />
          </nav>
        </div>
        <div className="mt-auto border-t border-border/80 dark:border-emerald-500/10 p-4 space-y-3 bg-muted/20 dark:bg-emerald-950/20">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-emerald-600/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold uppercase shrink-0 border border-emerald-500/30 text-xs shadow-inner">
              {user.firstName?.[0] || user.email[0]}
            </div>
            <div className="flex flex-col overflow-hidden min-w-0">
              <span className="text-xs sm:text-sm font-semibold truncate text-foreground leading-tight">
                {user.firstName ? `${user.firstName} ${user.lastName || ""}` : user.email}
              </span>
              <span className="text-[10px] text-emerald-500/90 font-medium uppercase tracking-wider truncate leading-tight mt-0.5">
                {user.role.toLowerCase()}
              </span>
            </div>
          </div>
          <SignOutButton variant="full" />
        </div>
      </SheetContent>
    </Sheet>
  );
}
