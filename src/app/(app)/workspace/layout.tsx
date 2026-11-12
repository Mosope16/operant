import { requireModuleAccess } from "@/lib/auth/server-permissions";
import { WorkspaceNav } from "@/components/workspace/WorkspaceNav";

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  await requireModuleAccess("workspace");

  return (
    <div className="flex flex-col md:flex-row gap-6 lg:gap-8 min-h-[calc(100vh-8rem)]">
      <aside className="w-full md:w-56 shrink-0">
        <div className="mb-4">
          <h2 className="text-xl font-bold tracking-tight text-foreground">Workspace</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Manage organization configuration</p>
        </div>
        <WorkspaceNav />
      </aside>
      <main className="flex-1 glass-card rounded-2xl p-5 sm:p-6 lg:p-8 overflow-y-auto relative">
        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent pointer-events-none" />
        {children}
      </main>
    </div>
  );
}
