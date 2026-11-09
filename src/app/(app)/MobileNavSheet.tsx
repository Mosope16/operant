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
      <SheetContent side="left" className="flex flex-col w-[280px] sm:w-[320px] p-0">
        <div className="flex h-14 items-center border-b px-5 shrink-0">
          <Link href="/" className="flex items-center gap-2.5">
            <OperantLogo className="w-7 h-7 text-emerald-500" />
            <span className="font-bold text-lg tracking-tight">Operant</span>
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto no-scrollbar py-4 px-3">
          <nav className="grid font-medium">
            <AppNavigation user={user} onNavigate={() => setOpen(false)} />
          </nav>
        </div>
        <div className="mt-auto border-t p-4 space-y-3 bg-muted/20">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-emerald-600/20 text-emerald-600 dark:text-emerald-500 flex items-center justify-center font-bold uppercase shrink-0 border border-emerald-500/20 text-xs">
              {user.firstName?.[0] || user.email[0]}
            </div>
            <div className="flex flex-col overflow-hidden min-w-0">
              <span className="text-sm font-medium truncate text-foreground">
                {user.firstName ? `${user.firstName} ${user.lastName || ""}` : user.email}
              </span>
              <span className="text-xs text-muted-foreground truncate capitalize">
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
