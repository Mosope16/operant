import Link from "next/link";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { Button } from "@/components/ui/button";
import {
  Activity,
  LayoutDashboard,
  Clock,
  Wrench,
  Smartphone,
  BarChart3,
  ShieldCheck,
  FileSpreadsheet,
  Users,
} from "lucide-react";

const FEATURE_MODULES = [
  {
    icon: Activity,
    title: "Preventive Maintenance",
    description:
      "Automate recurring inspection schedules and interval-based PM work orders before breakdowns halt production.",
  },
  {
    icon: LayoutDashboard,
    title: "Smart Work Orders",
    description:
      "Create, assign, hold, and close jobs across Kanban and table views with structured checklists and cost capture.",
  },
  {
    icon: Clock,
    title: "Asset Digital Twin",
    description:
      "Track serial numbers, locations, departments, warranties, documents, and complete maintenance histories.",
  },
  {
    icon: Wrench,
    title: "Inventory & Parts Control",
    description:
      "Monitor stock levels, set minimum-quantity alerts, and deduct spare parts atomically when work orders close.",
  },
  {
    icon: Smartphone,
    title: "Shop-Floor Mobile UI",
    description:
      "Responsive forms and checklists built for technicians working directly at the machine or on the move.",
  },
  {
    icon: BarChart3,
    title: "Reliability Analytics",
    description:
      "Measure MTTR, MTBF, compliance ratios, and maintenance cost breakdowns with exportable operational reports.",
  },
];

const ARCHITECTURE_PILLARS = [
  {
    icon: ShieldCheck,
    title: "Tenant & Role Isolation",
    description: "Strict organization boundaries with Owner, Admin, Manager, Technician, and Requester permissions.",
  },
  {
    icon: FileSpreadsheet,
    title: "CSV Bulk Onboarding",
    description: "Import existing equipment registries, categories, and locations with row-level validation.",
  },
  {
    icon: Users,
    title: "Complete Audit Trail",
    description: "Every asset edit, stock adjustment, and work order status transition is logged with user attribution.",
  },
];

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-clip flex flex-col">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[440px] bg-emerald-600/10 rounded-full blur-[120px] -z-10"
      />

      <LandingNavbar />

      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-16 sm:py-24 relative z-10">
        <div className="max-w-3xl mb-14 sm:mb-18">
          <h1 className="font-heading text-4xl md:text-6xl font-extrabold tracking-[-0.03em] mb-5 leading-[1.08] text-foreground text-balance">
            Everything you need to run maintenance{" "}
            <span className="text-emerald-500">efficiently</span>.
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl">
            Operant combines preventive scheduling, asset management, and parts control into a single workspace built for industrial teams.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {FEATURE_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.title}
                className="rounded-xl bg-card/80 border border-border/70 p-6 sm:p-7 hover:border-emerald-500/40 hover:-translate-y-0.5 transition-[border-color,transform,background-color] duration-150 ease-[var(--ease-out)] flex flex-col motion-reduce:hover:translate-y-0"
              >
                <div className="h-11 w-11 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-5 border border-emerald-500/20 text-emerald-500">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="font-heading text-xl font-bold mb-2.5 text-foreground tracking-tight">
                  {mod.title}
                </h2>
                <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
                  {mod.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Platform Foundations */}
        <section className="mt-16 sm:mt-24 pt-14 sm:pt-16 border-t border-border/50">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-foreground tracking-[-0.025em] mb-8">
            Built for enterprise operations
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 mb-12">
            {ARCHITECTURE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-xl bg-card/50 border border-border/60 p-6 flex flex-col gap-3"
                >
                  <Icon className="w-5 h-5 text-emerald-500" />
                  <h3 className="font-heading text-lg font-bold text-foreground tracking-tight">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <Link href="/sign-up">
              <Button
                size="lg"
                className="w-full sm:w-auto h-11 px-7 rounded-full bg-emerald-500 text-zinc-950 hover:bg-emerald-400 font-semibold text-sm"
              >
                Start Free Trial
              </Button>
            </Link>
            <Link href="/pricing">
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto h-11 px-7 rounded-full border-border text-sm"
              >
                Compare Plans
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
