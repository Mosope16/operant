"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Wrench,
  Smartphone,
  BarChart3,
  Clock,
  ArrowRight,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Zap,
} from "lucide-react";
import { LandingNavbar } from "./LandingNavbar";
import { OperantLogo } from "@/components/logo";

export default function LandingClient() {
  return (
    <div
      className="min-h-screen bg-background text-foreground selection:bg-emerald-500/30 overflow-x-hidden"
      suppressHydrationWarning
    >
      {/* Background glow effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] sm:w-[1000px] h-[350px] sm:h-[500px] bg-emerald-600/15 rounded-full blur-[100px] sm:blur-[120px] pointer-events-none -z-10" />

      {/* Navbar */}
      <LandingNavbar />

      {/* Hero Section */}
      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-10 sm:pt-16 pb-16 sm:pb-20 relative z-10">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          {/* Left Text Content */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl text-left"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold mb-4 sm:mb-6">
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>Next-Gen Enterprise CMMS</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-7xl font-extrabold tracking-tight mb-4 sm:mb-6 leading-[1.15] text-foreground">
              Maximize Asset <br className="hidden sm:inline" />
              Uptime &amp; Efficiency.
            </h1>
            <p className="text-base sm:text-lg lg:text-xl text-muted-foreground mb-6 sm:mb-10 max-w-xl leading-relaxed">
              Streamline maintenance workflows, eliminate paper logs, and command facility equipment with Operant—the intelligent CMMS.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
              <Link href="/sign-up" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  className="w-full sm:w-auto h-12 px-8 text-base bg-emerald-500 text-zinc-950 hover:bg-emerald-400 font-bold rounded-full shadow-[0_0_30px_rgba(16,185,129,0.35)] transition-all"
                >
                  Start Free Trial
                </Button>
              </Link>
              <a href="#features" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto h-12 px-8 text-base border-border bg-muted/30 hover:bg-muted text-foreground rounded-full backdrop-blur-sm gap-2"
                >
                  Explore Features <ArrowRight className="w-4 h-4" />
                </Button>
              </a>
            </div>

            {/* Quick Mobile Social Proof */}
            <div className="mt-8 pt-6 border-t border-border/50 flex items-center gap-6 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Multi-tenant Isolation</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Real-time Telemetry</span>
              </div>
            </div>
          </motion.div>

          {/* Mobile Product Showcase Card (< lg screens) */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="block lg:hidden w-full max-w-md mx-auto"
          >
            <div className="rounded-2xl border border-border/80 bg-card/95 shadow-xl p-5 backdrop-blur-sm space-y-4">
              {/* Card Header */}
              <div className="flex items-center justify-between border-b border-border/60 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Live Operations Stream
                  </span>
                </div>
                <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                  99.8% Uptime
                </span>
              </div>

              {/* Sample Work Order Alert */}
              <div className="p-3.5 rounded-xl bg-muted/50 border border-border/50 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">WO-1048</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold tracking-wider bg-rose-500/20 text-rose-500">
                    CRITICAL
                  </span>
                </div>
                <p className="text-sm font-semibold text-foreground">
                  Boiler Feed Pump #3 Vibration Check
                </p>
                <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                  <span>Unit: Line 2 Heating</span>
                  <span className="text-emerald-500 font-medium">In Progress</span>
                </div>
              </div>

              {/* Quick KPI stats row */}
              <div className="grid grid-cols-3 gap-2 text-center pt-1">
                <div className="p-2 rounded-lg bg-background border border-border/50">
                  <div className="text-lg font-bold text-foreground">42</div>
                  <div className="text-[10px] text-muted-foreground uppercase">Assets</div>
                </div>
                <div className="p-2 rounded-lg bg-background border border-border/50">
                  <div className="text-lg font-bold text-emerald-500">8</div>
                  <div className="text-[10px] text-muted-foreground uppercase">Active PMs</div>
                </div>
                <div className="p-2 rounded-lg bg-background border border-border/50">
                  <div className="text-lg font-bold text-foreground">0</div>
                  <div className="text-[10px] text-muted-foreground uppercase">Outages</div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Desktop Abstract Dashboard Mockup (>= lg screens) */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative w-full aspect-[4/3] max-w-3xl hidden lg:block perspective-1000"
          >
            {/* Glowing lines behind laptop */}
            <div className="absolute inset-0 bg-emerald-500/5 rotate-45 scale-150 blur-3xl rounded-full" />

            {/* Laptop Frame */}
            <div className="absolute inset-0 bg-card border border-border rounded-xl shadow-2xl overflow-hidden flex flex-col transform rotate-[-2deg] hover:rotate-0 transition-transform duration-700 ease-out z-10">
              {/* Window header */}
              <div className="h-6 bg-background border-b border-border flex items-center px-4 gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-muted" />
                <div className="w-2.5 h-2.5 rounded-full bg-muted" />
                <div className="w-2.5 h-2.5 rounded-full bg-muted" />
              </div>
              {/* App Layout Mock */}
              <div className="flex flex-1 p-4 gap-4 bg-background">
                {/* Fake Sidebar */}
                <div className="w-1/4 flex flex-col gap-3">
                  <div className="h-6 w-24 bg-muted rounded mb-4" />
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="h-4 w-full bg-muted/50 rounded" />
                  ))}
                </div>
                {/* Fake Main Content */}
                <div className="w-3/4 flex flex-col gap-4">
                  {/* Fake header */}
                  <div className="flex justify-between">
                    <div className="h-6 w-32 bg-muted rounded" />
                    <div className="h-6 w-20 bg-emerald-500/20 rounded" />
                  </div>
                  {/* Fake Charts */}
                  <div className="flex gap-4">
                    <div className="w-1/2 h-32 bg-card border border-border rounded-lg flex items-center justify-center relative overflow-hidden">
                      <div className="w-16 h-16 rounded-full border-4 border-border border-t-emerald-500 border-r-emerald-500" />
                    </div>
                    <div className="w-1/2 h-32 bg-card border border-border rounded-lg p-3 flex flex-col justify-end gap-1">
                      <div className="flex items-end justify-between h-full px-2">
                        {[40, 70, 30, 90, 50, 60].map((h, i) => (
                          <div
                            key={i}
                            className="w-3 bg-emerald-500/80 rounded-t-xs"
                            style={{ height: `${h}%` }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  {/* Fake List */}
                  <div className="flex-1 bg-card border border-border rounded-lg p-4 flex flex-col gap-3">
                    <div className="h-3 w-1/4 bg-muted rounded" />
                    {[1, 2].map((i) => (
                      <div key={i} className="flex justify-between items-center bg-background p-2 rounded">
                        <div className="h-2 w-1/3 bg-muted rounded" />
                        <div className="h-2 w-8 bg-emerald-500/50 rounded" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Laptop base */}
            <div className="absolute -bottom-4 -inset-x-8 h-4 bg-muted rounded-b-xl shadow-2xl z-0 transform rotate-[-2deg]" />
          </motion.div>
        </div>

        {/* Section Divider */}
        <div className="mt-16 sm:mt-24 md:mt-32 text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-8 sm:mb-12 md:mb-16 text-foreground tracking-tight">
            Transform Your Maintenance Operations
          </h2>
        </div>

        {/* Feature Bento Grid */}
        <motion.div
          id="features"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6 }}
          className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 text-left"
        >
          {/* Preventive Maintenance */}
          <div className="rounded-2xl bg-card border border-border p-5 sm:p-6 hover:border-emerald-500/40 transition-colors flex flex-col group relative overflow-hidden shadow-xs">
            <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
              <Activity className="w-24 h-24 text-emerald-500" />
            </div>
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-4 border border-emerald-500/20">
              <Activity className="w-5 h-5 text-emerald-500" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold mb-2 text-foreground">Preventive Maintenance</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Recurring cycles, automated inspection schedules, and trigger-based PM tasks.
            </p>
            <p className="text-emerald-500 text-xs sm:text-sm font-semibold mt-auto flex items-center gap-1">
              Prevent Breakdowns <ArrowRight className="w-3.5 h-3.5" />
            </p>
          </div>

          {/* Work Order Management */}
          <div className="rounded-2xl bg-card border border-border p-5 sm:p-6 hover:border-emerald-500/40 transition-colors flex flex-col shadow-xs">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-4 border border-emerald-500/20">
              <LayoutDashboard className="w-5 h-5 text-emerald-500" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold mb-2 text-foreground">Work Order Management</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Kanban boards, table views, and automated status transitions with technician assignment.
            </p>
            <p className="text-emerald-500 text-xs sm:text-sm font-semibold mt-auto flex items-center gap-1">
              Complete Jobs Faster <ArrowRight className="w-3.5 h-3.5" />
            </p>
          </div>

          {/* Asset Lifecycle Tracking */}
          <div className="rounded-2xl bg-card border border-border p-5 sm:p-6 hover:border-emerald-500/40 transition-colors flex flex-col shadow-xs">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-4 border border-emerald-500/20">
              <Clock className="w-5 h-5 text-emerald-500" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold mb-2 text-foreground">Asset Lifecycle Tracking</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Monitor complete work history, locations, categories, and operational health metrics.
            </p>
            <p className="text-emerald-500 text-xs sm:text-sm font-semibold mt-auto flex items-center gap-1">
              Optimize Performance <ArrowRight className="w-3.5 h-3.5" />
            </p>
          </div>

          {/* Inventory & Parts Control */}
          <div className="rounded-2xl bg-card border border-border p-5 sm:p-6 hover:border-emerald-500/40 transition-colors flex flex-col shadow-xs">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-4 border border-emerald-500/20">
              <Wrench className="w-5 h-5 text-emerald-500" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold mb-2 text-foreground">Inventory &amp; Parts Control</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Real-time stock quantities, low-stock threshold alerts, and transaction logs.
            </p>
            <p className="text-emerald-500 text-xs sm:text-sm font-semibold mt-auto flex items-center gap-1">
              Avoid Stockouts <ArrowRight className="w-3.5 h-3.5" />
            </p>
          </div>

          {/* Mobile Access */}
          <div className="rounded-2xl bg-card border border-border p-5 sm:p-6 hover:border-emerald-500/40 transition-colors flex flex-col shadow-xs">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-4 border border-emerald-500/20">
              <Smartphone className="w-5 h-5 text-emerald-500" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold mb-2 text-foreground">Mobile Access &amp; Team App</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Fast responsive interface for technicians on the plant floor, in transit, or on site.
            </p>
            <p className="text-emerald-500 text-xs sm:text-sm font-semibold mt-auto flex items-center gap-1">
              Work Anywhere <ArrowRight className="w-3.5 h-3.5" />
            </p>
          </div>

          {/* Reporting & Analytics */}
          <div className="rounded-2xl bg-card border border-border p-5 sm:p-6 hover:border-emerald-500/40 transition-colors flex flex-col shadow-xs">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-4 border border-emerald-500/20">
              <BarChart3 className="w-5 h-5 text-emerald-500" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold mb-2 text-foreground">Reporting &amp; Analytics</h3>
            <p className="text-muted-foreground text-sm mb-4">
              MTTR, MTBF, compliance ratios, and operational exportable reports.
            </p>
            <p className="text-emerald-500 text-xs sm:text-sm font-semibold mt-auto flex items-center gap-1">
              Data-Driven Decisions <ArrowRight className="w-3.5 h-3.5" />
            </p>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8 sm:py-12 mt-12 text-center text-muted-foreground text-xs sm:text-sm max-w-[1400px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row justify-between items-center gap-4 relative z-10">
        <div className="flex items-center gap-2">
          <OperantLogo className="w-6 h-6 text-emerald-500" />
          <span className="font-semibold text-foreground tracking-tight">Operant</span>
        </div>
        <p>Copyright &copy; {new Date().getFullYear()} Operant. All rights reserved.</p>
        <div className="flex gap-4 items-center">
          <a
            href="https://github.com/Mosope16/operant"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub Repository"
            className="w-9 h-9 rounded-full bg-muted/60 hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
          >
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
              />
            </svg>
          </a>
        </div>
      </footer>
    </div>
  );
}
