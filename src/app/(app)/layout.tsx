import { redirect } from "next/navigation";
import Link from "next/link";
import { OperantLogo } from "@/components/logo";
import { getAuthenticatedUser } from "@/lib/services/auth.service";
import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { AppNavigation } from "./AppNavigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { SignOutButton } from "@/components/auth/SignOutButton";

export const dynamic = "force-dynamic";

export default async function OrgLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getAuthenticatedUser();

  if (!user) {
    redirect("/signin");
  }

  return (
    <div className="flex h-screen w-full bg-background text-foreground">
      <aside className="hidden w-60 border-r bg-muted/20 md:flex md:flex-col">
        <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6 shrink-0">
          <Link href="/" className="flex items-center gap-3">
            <OperantLogo className="w-8 h-8 text-emerald-500" />
            <span className="font-bold text-xl tracking-tight">Operant</span>
          </Link>
        </div>
        <div className="flex-1 py-4 overflow-y-auto no-scrollbar">
          <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
            <AppNavigation user={user as any} />
          </nav>
        </div>
        <div className="mt-auto p-3.5 border-t shrink-0 bg-background/50">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-emerald-600/20 text-emerald-600 dark:text-emerald-500 flex items-center justify-center font-bold uppercase shrink-0 border border-emerald-500/20 text-xs">
                {user.firstName?.[0] || user.email[0]}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold truncate text-foreground leading-tight">
                  {user.firstName ? `${user.firstName} ${user.lastName || ""}` : user.email}
                </span>
                <span className="text-[11px] text-muted-foreground truncate capitalize leading-tight">
                  {user.role.toLowerCase()}
                </span>
              </div>
            </div>
            <SignOutButton variant="icon" title="Clock out / Sign out" />
          </div>
        </div>
      </aside>
      <div className="flex flex-col flex-1 h-screen overflow-hidden">
        <header className="flex h-14 items-center gap-4 border-b border-border bg-background px-4 lg:h-[60px] lg:px-6 justify-between shrink-0">
          <div className="flex items-center gap-4">
            <Sheet>
              <SheetTrigger
                render={
                  <Button variant="outline" size="icon" className="shrink-0 md:hidden" />
                }
              >
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </SheetTrigger>
              <SheetContent side="left" className="flex flex-col">
                <Link href="/" className="flex items-center gap-3 px-2 pb-4 pt-2">
                  <OperantLogo className="w-8 h-8 text-emerald-500" />
                  <span className="font-bold text-xl tracking-tight">Operant</span>
                </Link>
                <div className="flex-1 overflow-y-auto no-scrollbar pt-2">
                  <nav className="grid text-lg font-medium">
                    <AppNavigation user={user as any} />
                  </nav>
                </div>
                <div className="mt-auto border-t p-4 space-y-3">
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
            <div className="font-semibold hidden md:block">Operant Workspace</div>
          </div>
          <div className="flex gap-2 sm:gap-3 items-center">
            <ThemeToggle className="text-muted-foreground hover:text-foreground" />
            <div className="h-4 w-px bg-border hidden sm:block" />
            <SignOutButton variant="header" />
          </div>
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
