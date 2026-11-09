import { redirect } from "next/navigation";
import Link from "next/link";
import { OperantLogo } from "@/components/logo";
import { getAuthenticatedUser } from "@/lib/services/auth.service";
import { AppNavigation } from "./AppNavigation";
import { MobileNavSheet } from "./MobileNavSheet";
import { ThemeToggle } from "@/components/theme-toggle";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { WorkspaceSwitcher } from "@/components/workspace/WorkspaceSwitcher";
import { prisma } from "@/lib/db";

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

  const userMemberships = await prisma.user.findMany({
    where: { email: user.email, status: "ACTIVE" },
    include: {
      tenant: {
        select: { id: true, name: true, slug: true },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  const workspaces = userMemberships.map((m) => ({
    tenantId: m.tenantId,
    tenantName: m.tenant.name,
    tenantSlug: m.tenant.slug,
    role: m.role,
  }));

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
        <header className="flex h-14 items-center gap-3 sm:gap-4 border-b border-border bg-background px-3.5 sm:px-4 lg:h-[60px] lg:px-6 justify-between shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-4">
            <MobileNavSheet user={user as any} />
            <WorkspaceSwitcher workspaces={workspaces} activeTenantId={user.tenantId} />
            <Link href="/" className="flex items-center gap-2 md:hidden">
              <OperantLogo className="w-6 h-6 text-emerald-500" />
              <span className="font-bold text-base tracking-tight">Operant</span>
            </Link>
          </div>
          <div className="flex gap-2 sm:gap-3 items-center">
            <ThemeToggle className="text-muted-foreground hover:text-foreground" />
            <div className="h-4 w-px bg-border hidden sm:block" />
            <SignOutButton variant="header" />
          </div>
        </header>
        <main className="flex flex-1 flex-col gap-4 p-3.5 sm:p-4 lg:gap-6 lg:p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
