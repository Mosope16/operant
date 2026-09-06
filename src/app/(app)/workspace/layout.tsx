import { requireModuleAccess } from "@/lib/auth/server-permissions";
import Link from "next/link";
import { Building2, MapPin, Tags, Settings } from "lucide-react";

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  await requireModuleAccess("workspace");

  return (
    <div className="flex flex-col md:flex-row gap-8 h-full">
      <aside className="w-full md:w-56 shrink-0">
        <h2 className="text-xl font-bold tracking-tight mb-4">Workspace</h2>
        <nav className="flex flex-col gap-1 text-sm font-medium">
          <Link href="/workspace" className="flex items-center gap-3 rounded-lg px-3 py-2 text-primary bg-muted/50 hover:bg-muted transition-colors">
            <Settings className="w-4 h-4" />
            General
          </Link>
          <Link href="/workspace" className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors">
            <Building2 className="w-4 h-4" />
            Departments
          </Link>
          <Link href="/workspace" className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors">
            <MapPin className="w-4 h-4" />
            Locations
          </Link>
          <Link href="/workspace" className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors">
            <Tags className="w-4 h-4" />
            Asset Categories
          </Link>
        </nav>
      </aside>
      <main className="flex-1 bg-card rounded-xl border shadow-sm p-6 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
