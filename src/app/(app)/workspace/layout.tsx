import { requireModuleAccess } from "@/lib/auth/server-permissions";
import { WorkspaceNav } from "@/components/workspace/WorkspaceNav";

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  await requireModuleAccess("workspace");

  return (
    <div className="flex flex-col md:flex-row gap-6 lg:gap-8 min-h-[calc(100vh-8rem)]">
      <aside className="w-full md:w-56 shrink-0">
        <div className="mb-4">
          <h2 className="text-xl font-bold tracking-tight">Workspace</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Manage organization configuration</p>
        </div>
        <WorkspaceNav />
      </aside>
      <main className="flex-1 bg-card rounded-xl border shadow-xs p-5 sm:p-6 lg:p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
