export default function WorkspaceGeneralPage() {
  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">General Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your workspace&apos;s high-level configuration.</p>
      </div>

      <div className="space-y-4">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Company Name</label>
          <input className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" defaultValue="Acme Corp" />
        </div>
        
        <div className="grid gap-2">
          <label className="text-sm font-medium">Workspace Subdomain</label>
          <div className="flex items-center">
            <input className="flex h-10 w-full rounded-md rounded-r-none border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50" defaultValue="acme-corp" />
            <div className="h-10 px-3 flex items-center bg-muted border border-l-0 rounded-r-md text-sm text-muted-foreground">
              .operant.app
            </div>
          </div>
        </div>

        <button className="bg-emerald-600 text-foreground hover:bg-emerald-700 px-4 py-2 rounded-md font-medium text-sm transition-colors mt-4">
          Save Settings
        </button>
      </div>
    </div>
  );
}
