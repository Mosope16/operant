import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { Activity, LayoutDashboard, Clock, Wrench, Smartphone, BarChart3 } from "lucide-react";

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-emerald-500/30 overflow-x-hidden flex flex-col">
      {/* Background glow effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-emerald-600/10 rounded-full blur-[120px] pointer-events-none -z-10"></div>
      
      <LandingNavbar />

      <main className="flex-1 max-w-[1400px] mx-auto px-6 py-20 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight text-foreground">
            Everything you need to <br className="hidden md:block"/>
            run maintenance <span className="text-emerald-500">efficiently</span>.
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
            Operant combines predictive maintenance, asset management, and streamlined workflows into a single intelligent platform.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Predictive Maintenance */}
          <div className="rounded-2xl bg-muted border border-border p-8 hover:border-emerald-500/40 transition-colors flex flex-col">
            <div className="h-12 w-12 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-6 border border-emerald-500/20">
              <Activity className="w-6 h-6 text-emerald-400" />
            </div>
            <h3 className="text-2xl font-bold mb-3 text-foreground">Predictive AI</h3>
            <p className="text-muted-foreground leading-relaxed mb-6">
              Stop fixing things after they break. Operant analyzes usage patterns and sensor data to predict failures before they happen, saving costly downtime.
            </p>
          </div>

          {/* Work Order Management */}
          <div className="rounded-2xl bg-muted border border-border p-8 hover:border-emerald-500/40 transition-colors flex flex-col">
            <div className="h-12 w-12 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-6 border border-emerald-500/20">
              <LayoutDashboard className="w-6 h-6 text-emerald-400" />
            </div>
            <h3 className="text-2xl font-bold mb-3 text-foreground">Smart Work Orders</h3>
            <p className="text-muted-foreground leading-relaxed mb-6">
              Create, assign, and track work orders with a visual Kanban board. Technicians receive immediate notifications and instructions.
            </p>
          </div>
          
          {/* Asset Lifecycle Tracking */}
          <div className="rounded-2xl bg-muted border border-border p-8 hover:border-emerald-500/40 transition-colors flex flex-col">
            <div className="h-12 w-12 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-6 border border-emerald-500/20">
              <Clock className="w-6 h-6 text-emerald-400" />
            </div>
            <h3 className="text-2xl font-bold mb-3 text-foreground">Asset Tracking</h3>
            <p className="text-muted-foreground leading-relaxed mb-6">
              Maintain a complete digital twin of your facility. Track purchase dates, warranties, depreciation, and entire service histories.
            </p>
          </div>

          {/* Inventory & Parts Control */}
          <div className="rounded-2xl bg-muted border border-border p-8 hover:border-emerald-500/40 transition-colors flex flex-col">
            <div className="h-12 w-12 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-6 border border-emerald-500/20">
              <Wrench className="w-6 h-6 text-emerald-400" />
            </div>
            <h3 className="text-2xl font-bold mb-3 text-foreground">Inventory Control</h3>
            <p className="text-muted-foreground leading-relaxed mb-6">
              Never run out of critical spare parts. Set minimum stock alerts, track part usage per work order, and manage vendor relationships.
            </p>
          </div>

          {/* Mobile Access */}
          <div className="rounded-2xl bg-muted border border-border p-8 hover:border-emerald-500/40 transition-colors flex flex-col">
            <div className="h-12 w-12 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-6 border border-emerald-500/20">
              <Smartphone className="w-6 h-6 text-emerald-400" />
            </div>
            <h3 className="text-2xl font-bold mb-3 text-foreground">Mobile-First UI</h3>
            <p className="text-muted-foreground leading-relaxed mb-6">
              Technicians can view manuals, log time, scan asset QR codes, and close work orders right from their smartphones on the shop floor.
            </p>
          </div>

          {/* Reporting & Analytics */}
          <div className="rounded-2xl bg-muted border border-border p-8 hover:border-emerald-500/40 transition-colors flex flex-col">
            <div className="h-12 w-12 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-6 border border-emerald-500/20">
              <BarChart3 className="w-6 h-6 text-emerald-400" />
            </div>
            <h3 className="text-2xl font-bold mb-3 text-foreground">Rich Analytics</h3>
            <p className="text-muted-foreground leading-relaxed mb-6">
              Automatically calculate MTTR (Mean Time To Repair) and MTBF (Mean Time Between Failures) to identify your most problematic assets.
            </p>
          </div>
        </div>
      </main>

      <footer className="border-t border-border/50 py-12 text-center text-muted-foreground text-sm mt-auto max-w-[1400px] w-full mx-auto px-6">
        <p>Copyright &copy; {new Date().getFullYear()} Operant.</p>
      </footer>
    </div>
  );
}
