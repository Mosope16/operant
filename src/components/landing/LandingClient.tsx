"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  LayoutDashboard,
  Wrench,
  Smartphone,
  BarChart3,
  Clock,
  ArrowRight,
  Activity,
  CheckCircle2,
  ShieldCheck,
  CalendarClock,
} from "lucide-react";
import { LandingNavbar } from "./LandingNavbar";
import { LandingFooter } from "./LandingFooter";
import { ProductPreview } from "./ProductPreview";

const CAPABILITIES = [
  {
    icon: Activity,
    title: "Preventive Maintenance",
    description:
      "Recurring cycles, automated inspection schedules, and trigger-based PM tasks generated before equipment fails.",
    action: "Explore schedules",
    href: "/features",
  },
  {
    icon: LayoutDashboard,
    title: "Work Order Management",
    description:
      "Kanban boards, filterable tables, and controlled status transitions with technician assignment and audit logs.",
    action: "View workflows",
    href: "/features",
  },
  {
    icon: Clock,
    title: "Asset Lifecycle Tracking",
    description:
      "Monitor complete service history, locations, categories, warranties, and real-time operational health.",
    action: "Track assets",
    href: "/features",
  },
  {
    icon: Wrench,
    title: "Inventory & Parts Control",
    description:
      "Real-time stock quantities, minimum-stock threshold alerts, and atomic part deductions on work order completion.",
    action: "Control stock",
    href: "/features",
  },
  {
    icon: Smartphone,
    title: "Mobile Shop-Floor Access",
    description:
      "Responsive interface for technicians on the plant floor to update checklists, log labor, and close jobs fast.",
    action: "See mobile UI",
    href: "/features",
  },
  {
    icon: BarChart3,
    title: "Reliability Analytics",
    description:
      "Track MTTR, MTBF, preventive compliance ratios, and maintenance spend across every department.",
    action: "Inspect metrics",
    href: "/features",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "1",
    title: "Report Faults",
    detail: "Operators log issues from any device with equipment tags and priority levels.",
    badge: "Submitted",
  },
  {
    step: "2",
    title: "Dispatch & Execute",
    detail: "Managers assign technicians, schedule due dates, and track checklists live.",
    badge: "In Progress",
  },
  {
    step: "3",
    title: "Close & Measure",
    detail: "Completion deducts spare parts, logs actual labor cost, and updates asset health.",
    badge: "Completed",
  },
];

export default function LandingClient() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      className="min-h-screen flex flex-col bg-background text-foreground overflow-x-clip"
      suppressHydrationWarning
    >
      {/* Restrained top atmospheric glow for tech surface */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[720px] sm:w-[1100px] h-[360px] sm:h-[460px] bg-emerald-600/12 rounded-full blur-[120px] -z-10"
      />

      <LandingNavbar />

      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 relative z-10">
        {/* Hero Section — single screen focal point */}
        <section className="pt-10 sm:pt-16 lg:pt-20 pb-16 sm:pb-24">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
              className="lg:col-span-6 max-w-2xl text-left"
            >
              <h1 className="font-heading text-4xl sm:text-5xl lg:text-[3.75rem] font-extrabold tracking-[-0.03em] mb-5 leading-[1.08] text-foreground text-balance">
                Maximize Asset Uptime &amp; Efficiency.
              </h1>
              <p className="text-base sm:text-lg text-muted-foreground mb-8 max-w-xl leading-relaxed">
                Streamline maintenance workflows, eliminate paper logs, and command facility equipment with Operant—the intelligent CMMS built for technicians and reliability teams.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <Link href="/sign-up" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    className="w-full sm:w-auto h-11 px-7 text-sm bg-emerald-500 text-zinc-950 hover:bg-emerald-400 font-semibold rounded-full shadow-md shadow-emerald-950/30"
                  >
                    Start Free Trial
                  </Button>
                </Link>
                <a href="#capabilities" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full sm:w-auto h-11 px-7 text-sm border-border bg-card/50 hover:bg-muted text-foreground rounded-full gap-2"
                  >
                    Explore Platform <ArrowRight className="w-4 h-4" />
                  </Button>
                </a>
              </div>

              <div className="mt-9 pt-6 border-t border-border/60 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Multi-tenant isolation</span>
                </div>
                <div className="flex items-center gap-2">
                  <CalendarClock className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Automated PM cycles</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>5 role-scoped tiers</span>
                </div>
              </div>
            </motion.div>

            <div className="lg:col-span-6">
              <ProductPreview />
            </div>
          </div>
        </section>

        {/* Capabilities Grid — balanced 3x2 architecture */}
        <section id="capabilities" className="py-16 sm:py-24 border-t border-border/50">
          <div className="max-w-2xl mb-12 sm:mb-14">
            <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl font-bold text-foreground tracking-[-0.025em] mb-3 text-balance">
              Transform Your Maintenance Operations
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Every module shares one tenant-scoped data model so requests, parts, schedules, and asset history stay synchronized.
            </p>
          </div>

          <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 text-left">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <Link
                  key={cap.title}
                  href={cap.href}
                  className="group rounded-xl bg-card/80 border border-border/70 p-6 hover:border-emerald-500/40 hover:-translate-y-0.5 transition-[border-color,transform,background-color] duration-150 ease-[var(--ease-out)] flex flex-col motion-reduce:hover:translate-y-0"
                >
                  <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-5 border border-emerald-500/20 text-emerald-500">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-heading text-lg font-bold mb-2 text-foreground tracking-tight">
                    {cap.title}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                    {cap.description}
                  </p>
                  <span className="text-emerald-500 text-xs font-semibold mt-auto inline-flex items-center gap-1.5">
                    {cap.action}
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 ease-[var(--ease-out)] group-hover:translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Operational Flow Section */}
        <section className="py-16 sm:py-24 border-t border-border/50">
          <div className="max-w-2xl mb-12">
            <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl font-bold text-foreground tracking-[-0.025em] mb-3 text-balance">
              From fault report to verified resolution
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Structured transitions prevent skipped steps, missing parts, and untracked maintenance spend.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl bg-card/60 border border-border/60 p-6 flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-muted-foreground tabular-nums">
                    Stage {item.step}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {item.badge}
                  </span>
                </div>
                <div>
                  <h3 className="font-heading text-lg font-bold text-foreground mb-1.5 tracking-tight">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Closing CTA Band */}
        <section className="py-16 sm:py-20 border-t border-border/50">
          <div className="rounded-2xl border border-emerald-500/25 bg-card/75 p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-foreground tracking-[-0.025em] mb-2">
                Deploy Operant across your facility
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground">
                Create your workspace in minutes, import your asset register via CSV, and invite technicians by role.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto shrink-0">
              <Link href="/sign-up" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  className="w-full sm:w-auto h-11 px-7 rounded-full bg-emerald-500 text-zinc-950 hover:bg-emerald-400 font-semibold text-sm"
                >
                  Start Free Trial
                </Button>
              </Link>
              <Link href="/pricing" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto h-11 px-7 rounded-full border-border text-sm"
                >
                  View Pricing
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
