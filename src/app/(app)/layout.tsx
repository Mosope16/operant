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
    <div className="flex h-screen w-full bg-background text-foreground relative overflow-hidden">
      {/* Subtle static ambient background glow */}
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,rgba(16,185,129,0.06),transparent_70%)]"
        aria-hidden="true"
      />

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 border-r border-sidebar-border bg-sidebar/95 backdrop-blur-md md:flex md:flex-col shrink-0 relative z-20 shadow-[4px_0_24px_-4px_rgba(0,0,0,0.3)]">
        {/* Brand Header */}
        <div className="flex h-14 items-center justify-between border-b border-sidebar-border px-4 lg:h-[60px] lg:px-5 shrink-0">
          <Link href="/" className="flex items-center gap-3 group">
            <OperantLogo className="w-8 h-8 text-emerald-500 drop-shadow-[0_0_10px_rgba(16,185,129,0.35)] transition-transform duration-200 group-hover:scale-105" />
            <div className="flex flex-col">
              <span className="font-bold text-xl tracking-tight text-foreground leading-tight">Operant</span>
            </div>
          </Link>
          <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
            CMMS
          </span>
        </div>

        {/* Scrollable Navigation */}
        <div className="flex-1 py-4 overflow-y-auto no-scrollbar">
          <nav className="grid items-start px-3 text-sm font-medium">
            <AppNavigation user={user as any} />
          </nav>
        </div>

        {/* User Identity and Sign Out */}
        <div className="mt-auto p-3 border-t border-sidebar-border bg-sidebar/50 shrink-0">
          <div className="rounded-xl p-2.5 bg-card/60 dark:bg-[#0f1714]/80 border border-border/80 dark:border-emerald-500/15 flex items-center justify-between gap-2.5 shadow-2xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-emerald-600/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold uppercase shrink-0 border border-emerald-500/30 text-xs shadow-inner">
                {user.firstName?.[0] || user.email[0]}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold truncate text-foreground leading-tight">
                  {user.firstName ? `${user.firstName} ${user.lastName || ""}` : user.email}
                </span>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400/90 font-medium uppercase tracking-wider truncate leading-tight mt-0.5">
                  {user.role.toLowerCase()}
                </span>
              </div>
            </div>
            <SignOutButton variant="icon" title="Clock out / Sign out" />
          </div>
        </div>
      </aside>

      {/* Main Content Viewport */}
      <div className="flex flex-col flex-1 h-screen overflow-hidden min-w-0 relative z-10">
        {/* Topbar Header */}
        <header className="flex h-14 items-center gap-3 sm:gap-4 border-b border-border/70 dark:border-emerald-500/10 bg-background/80 backdrop-blur-md px-3.5 sm:px-4 lg:h-[60px] lg:px-6 justify-between shrink-0 shadow-xs">
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            <MobileNavSheet user={user as any} />
            <WorkspaceSwitcher workspaces={workspaces} activeTenantId={user.tenantId} />
            <Link href="/" className="flex items-center gap-2 md:hidden">
              <OperantLogo className="w-6 h-6 text-emerald-500 drop-shadow-[0_0_8px_rgba(16,185,129,0.35)]" />
              <span className="font-bold text-base tracking-tight text-foreground">Operant</span>
            </Link>
          </div>
          <div className="flex gap-2 sm:gap-3 items-center shrink-0">
            <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
              <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
              System Online
            </div>
            <ThemeToggle className="text-muted-foreground hover:text-foreground" />
            <div className="h-4 w-px bg-border/80 dark:bg-emerald-500/15 hidden sm:block" />
            <SignOutButton variant="header" />
          </div>
        </header>

        {/* Scrollable Dashboard & Pages */}
        <main className="flex flex-1 flex-col gap-5 p-3.5 sm:p-5 lg:gap-6 lg:p-7 overflow-y-auto relative w-full max-w-[1600px] mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
