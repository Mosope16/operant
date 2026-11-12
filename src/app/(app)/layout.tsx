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
import { cache } from "react";

export const dynamic = "force-dynamic";

const getCachedUserMemberships = cache(async (email: string) => {
  return prisma.user.findMany({
    where: { email, status: "ACTIVE" },
    include: {
      tenant: {
        select: { id: true, name: true, slug: true },
      },
    },
    orderBy: { createdAt: "asc" },
  });
});

export default async function OrgLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getAuthenticatedUser();

  if (!user) {
    redirect("/signin");
  }

  const userMemberships = await getCachedUserMemberships(user.email);

  const workspaces = userMemberships.map((m) => ({
    tenantId: m.tenantId,
    tenantName: m.tenant.name,
    tenantSlug: m.tenant.slug,
    role: m.role,
  }));

  return (
    <div className="relative flex h-screen w-full bg-background text-foreground overflow-hidden">
      {/* Ambient glassmorphic light glows */}
      <div className="pointer-events-none fixed -top-32 -left-32 h-96 w-96 rounded-full bg-emerald-500/[0.035] blur-[100px] z-0" />
      <div className="pointer-events-none fixed top-1/2 -right-40 h-[480px] w-[480px] rounded-full bg-emerald-600/[0.025] blur-[120px] z-0" />

      {/* Desktop Sidebar (Level 3 Base with subtle elevation) */}
      <aside className="hidden w-64 border-r border-sidebar-border/50 bg-sidebar/90 backdrop-blur-xl md:flex md:flex-col shrink-0 z-20 shadow-2xl">
        <div className="flex h-14 items-center justify-between border-b border-sidebar-border/30 px-5 lg:h-[60px] shrink-0">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="relative flex items-center justify-center p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 shadow-xs shadow-emerald-500/20 group-hover:border-emerald-500/40 transition-colors">
              <OperantLogo className="w-5 h-5 text-emerald-400" />
            </div>
            <span className="font-bold text-lg tracking-tight text-foreground font-mono">Operant</span>
          </Link>
          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-medium text-emerald-400/80 bg-emerald-500/10 border border-emerald-500/20">
            CMMS
          </span>
        </div>

        <div className="flex-1 py-4 overflow-y-auto no-scrollbar px-3">
          <nav className="grid items-start text-xs font-medium">
            <AppNavigation user={user as any} />
          </nav>
        </div>

        {/* Sidebar Footer with Glass User Profile */}
        <div className="mt-auto p-3 border-t border-sidebar-border/40 bg-sidebar/60 backdrop-blur-md">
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
        </div>
      </aside>

      {/* Main Layout Area */}
      <div className="flex flex-col flex-1 h-screen overflow-hidden z-10">
        {/* Glass Topbar Header */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 sm:gap-4 border-b border-border/40 bg-background/70 backdrop-blur-xl px-4 lg:h-[60px] lg:px-6 justify-between shrink-0 shadow-xs">
          <div className="flex items-center gap-2.5 sm:gap-4">
            <MobileNavSheet user={user as any} />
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
