"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  Gauge,
  Layers,
  MoreHorizontal,
  Package,
  Settings2,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";

interface BarData {
  day: string;
  count: number;
  heightPercent: number;
}

const WEEKLY_THROUGHPUT: BarData[] = [
  { day: "Mon", count: 8, heightPercent: 44 },
  { day: "Tue", count: 14, heightPercent: 78 },
  { day: "Wed", count: 11, heightPercent: 61 },
  { day: "Thu", count: 17, heightPercent: 94 },
  { day: "Fri", count: 13, heightPercent: 72 },
  { day: "Sat", count: 6, heightPercent: 33 },
  { day: "Sun", count: 9, heightPercent: 50 },
];

interface RecentActivityItem {
  id: string;
  code: string;
  title: string;
  location: string;
  timeAgo: string;
  status: "completed" | "in_progress" | "routine";
  statusLabel: string;
}

const RECENT_ACTIVITIES: RecentActivityItem[] = [
  {
    id: "act-1",
    code: "AHU-04",
    title: "Air Handling Unit Filter & Coil PM",
    location: "Facilities Wing B",
    timeAgo: "14m ago",
    status: "routine",
    statusLabel: "Scheduled PM",
  },
  {
    id: "act-2",
    code: "CV-108",
    title: "Conveyor Drive Roller Alignment",
    location: "Packaging Line 2",
    timeAgo: "42m ago",
    status: "completed",
    statusLabel: "Completed",
  },
  {
    id: "act-3",
    code: "PMP-03",
    title: "Feed Pump Bearing Vibration Check",
    location: "Boiler Room Sub-1",
    timeAgo: "1h ago",
    status: "in_progress",
    statusLabel: "In Progress",
  },
];

function AvailabilityRing({ shouldReduceMotion }: { shouldReduceMotion: boolean | null }) {
  const radius = 26;
  const strokeWidth = 5;
  const circumference = 2 * Math.PI * radius;
  const availabilityRate = 0.948; // 94.8%
  const strokeDashoffset = circumference - circumference * availabilityRate;

  return (
    <div
      className="relative flex items-center justify-center shrink-0 w-16 h-16 sm:w-18 sm:h-18"
      aria-label="Asset availability 94.8 percent"
      role="img"
    >
      <svg viewBox="0 0 68 68" className="w-full h-full -rotate-90">
        <circle
          cx="34"
          cy="34"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx="34"
          cy="34"
          r={radius}
          fill="none"
          stroke="url(#emerald-glow-gradient)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{
            duration: shouldReduceMotion ? 0 : 1.2,
            ease: "easeOut",
            delay: shouldReduceMotion ? 0 : 0.2,
          }}
        />
        <defs>
          <linearGradient id="emerald-glow-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-sm sm:text-base font-bold tracking-tight text-white leading-none">
          94.8%
        </span>
        <span className="text-[8px] uppercase tracking-widest text-emerald-400 font-semibold mt-0.5">
          Uptime
        </span>
      </div>
    </div>
  );
}

export function ProductPreview() {
  const shouldReduceMotion = useReducedMotion();
  const [activeBarIndex, setActiveBarIndex] = useState<number | null>(3); // Default highlight Thu

  return (
    <motion.div
      initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: shouldReduceMotion ? 0 : 0.65,
        ease: "easeOut",
        delay: shouldReduceMotion ? 0 : 0.15,
      }}
      className="relative w-full max-w-3xl mx-auto lg:rotate-[-0.75deg] lg:hover:rotate-0 transition-transform duration-700 ease-out"
    >
      {/* Layer 1: Diffuse Ambient Emerald Background Aura */}
      <div
        className="pointer-events-none absolute -inset-8 sm:-inset-12 rounded-[2.5rem] bg-gradient-to-tr from-emerald-600/20 via-emerald-500/15 to-emerald-400/5 blur-[80px] -z-20"
        aria-hidden="true"
      />

      {/* Layer 2: Subtle Corner Specular Lights */}
      <div
        className="pointer-events-none absolute -top-8 -right-6 w-60 h-60 rounded-full bg-emerald-400/12 blur-[50px] -z-10"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-6 -left-6 w-56 h-56 rounded-full bg-emerald-600/10 blur-[50px] -z-10"
        aria-hidden="true"
      />

      {/* Main Glass Window Frame */}
      <div className="relative overflow-hidden rounded-2xl border border-emerald-500/25 bg-[#0b1311]/95 backdrop-blur-2xl shadow-[0_25px_70px_-15px_rgba(0,0,0,0.85),0_0_50px_rgba(16,185,129,0.12)]">
        {/* Specular Top Rim Highlight */}
        <div className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent pointer-events-none" />

        {/* Window Chrome Header Bar */}
        <div className="flex h-10 items-center justify-between border-b border-white/[0.08] bg-[#08100e]/90 px-4 sm:px-5">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80 shadow-xs shadow-rose-500/40" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80 shadow-xs shadow-amber-400/40" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80 shadow-xs shadow-emerald-400/40" />
            </div>
            <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground/80 pl-2">
              <span>operant</span>
              <span className="text-white/20">/</span>
              <span className="text-emerald-400/90 font-medium">facility-alpha</span>
              <span className="text-white/20">/</span>
              <span>operations</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Clearly Communicated Illustrative Demo Badge */}
            <div className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-0.5 text-[10px] font-mono text-emerald-300">
              <Sparkles className="h-3 w-3 text-emerald-400" />
              <span>Demo Workspace • Sample Data</span>
            </div>
          </div>
        </div>

        {/* Application Layout: Mini Sidebar + Main Viewport */}
        <div className="grid grid-cols-1 sm:grid-cols-[144px_1fr] min-h-[460px]">
          {/* Mini Sidebar */}
          <aside className="hidden sm:flex flex-col border-r border-white/[0.07] bg-[#070d0c]/85 p-3 justify-between">
            <div>
              <div className="flex items-center gap-2 px-1 mb-5">
                <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400">
                  <Settings2 className="h-3.5 w-3.5" />
                </div>
                <span className="text-xs font-bold tracking-wider text-white">OPERANT</span>
              </div>

              <nav className="space-y-1">
                {[
                  { label: "Overview", icon: Gauge, active: true },
                  { label: "Assets", icon: Package, active: false },
                  { label: "Work Orders", icon: Wrench, active: false },
                  { label: "Schedules", icon: CalendarClock, active: false },
                  { label: "Inventory", icon: Layers, active: false },
                ].map(({ label, icon: Icon, active }) => (
                  <div
                    key={label}
                    className={`flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                      active
                        ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/20 shadow-xs"
                        : "text-muted-foreground hover:text-white/80"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{label}</span>
                  </div>
                ))}
              </nav>
            </div>

            {/* Compliance mini-badge */}
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-2.5 mt-6">
              <div className="flex items-center justify-between text-[9px] text-muted-foreground uppercase tracking-wider mb-1.5">
                <span>Compliance</span>
                <ShieldCheck className="h-3 w-3 text-emerald-400" />
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div className="h-full w-[94%] rounded-full bg-emerald-400" />
              </div>
              <p className="mt-1.5 text-[10px] font-mono text-emerald-300 font-semibold">
                98.4% <span className="text-muted-foreground font-normal text-[9px]">SLA Met</span>
              </p>
            </div>
          </aside>

          {/* Main Dashboard Canvas */}
          <div className="p-4 sm:p-5 lg:p-6 space-y-4 bg-[radial-gradient(circle_at_80%_0%,rgba(16,185,129,0.07),transparent_45%)]">
            {/* Header Greeting */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] uppercase font-mono tracking-widest text-emerald-400/90 font-semibold">
                  Facility Overview • Plant Delta
                </p>
                <h3 className="text-base sm:text-lg font-bold text-white tracking-tight mt-0.5">
                  Maintenance Command Center
                </h3>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="hidden sm:inline-block text-[10px] font-mono text-muted-foreground">
                  Updated just now
                </span>
                <button
                  type="button"
                  aria-label="Dashboard options"
                  className="rounded-lg p-1 text-muted-foreground hover:text-white hover:bg-white/[0.06] transition-colors"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* 1. Top KPI Grid: Responsive 2-column, 2-row layout with dedicated cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
              {/* Card 1: Asset Uptime (Circular Progress Indicator) */}
              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.07] p-3.5 sm:p-4 flex items-center gap-3.5 shadow-xs min-h-[104px]">
                <AvailabilityRing shouldReduceMotion={shouldReduceMotion} />
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block leading-tight">
                    Asset Uptime
                  </span>
                  <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/25 text-[10px] font-mono text-emerald-300 font-medium mt-1.5">
                    <ArrowUpRight className="h-3 w-3 shrink-0 text-emerald-400" />
                    <span className="tabular-nums">+2.8% vs target</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground/90 font-mono mt-1 leading-tight">
                    Target: <span className="text-white/80 font-medium">≥92.0%</span>
                  </p>
                </div>
              </div>

              {/* Card 2: Total Assets */}
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5 sm:p-4 hover:border-emerald-500/30 transition-colors shadow-xs flex flex-col justify-between min-h-[104px]">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="text-xs font-semibold uppercase tracking-wider leading-tight">Total Assets</span>
                  <Package className="h-4 w-4 text-emerald-400 shrink-0" />
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums tracking-tight text-white my-1">
                  342
                </div>
                <p className="text-[11px] text-muted-foreground font-mono leading-tight">
                  <span className="text-emerald-400 font-semibold tabular-nums">312</span> active in plant
                </p>
              </div>

              {/* Card 3: Work Orders */}
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5 sm:p-4 hover:border-emerald-500/30 transition-colors shadow-xs flex flex-col justify-between min-h-[104px]">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="text-xs font-semibold uppercase tracking-wider leading-tight">Work Orders</span>
                  <Wrench className="h-4 w-4 text-amber-400 shrink-0" />
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums tracking-tight text-white my-1">
                  18
                </div>
                <p className="text-[11px] text-muted-foreground font-mono leading-tight">
                  <span className="text-rose-400 font-semibold tabular-nums">3 critical</span> · <span className="tabular-nums">7 in queue</span>
                </p>
              </div>

              {/* Card 4: Upcoming Preventive Maintenance */}
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5 sm:p-4 hover:border-emerald-500/30 transition-colors shadow-xs flex flex-col justify-between min-h-[104px]">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="text-xs font-semibold uppercase tracking-wider leading-tight">Upcoming PMs</span>
                  <CalendarClock className="h-4 w-4 text-cyan-400 shrink-0" />
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums tracking-tight text-white my-1">
                  12
                </div>
                <p className="text-[11px] text-muted-foreground font-mono leading-tight">
                  <span className="tabular-nums">4 scheduled</span> next 48h
                </p>
              </div>
            </div>

            {/* 2. Middle Row: Analytics Bar Chart + Asset Status Distribution */}
            <div className="grid gap-3 grid-cols-1 lg:grid-cols-[1.35fr_1fr]">
              {/* Work-Order Throughput Bar Chart */}
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-3.5 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2.5">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground block">
                      Work-Order Throughput
                    </span>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Completed tasks · last 7 days
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-mono">
                    <ArrowUpRight className="h-3 w-3" />
                    <span>+14.2% velocity</span>
                  </div>
                </div>

                {/* Bars */}
                <div
                  className="flex h-28 items-end justify-between gap-2 border-b border-white/[0.08] px-1 pb-1 pt-2"
                  role="img"
                  aria-label="Weekly work order throughput chart"
                >
                  {WEEKLY_THROUGHPUT.map((bar, idx) => {
                    const isHovered = activeBarIndex === idx;
                    return (
                      <button
                        key={bar.day}
                        type="button"
                        onMouseEnter={() => setActiveBarIndex(idx)}
                        onFocus={() => setActiveBarIndex(idx)}
                        className="group relative flex h-full flex-1 flex-col items-center justify-end gap-1.5 focus:outline-none"
                      >
                        {/* Hover Tooltip */}
                        {isHovered && (
                          <div className="absolute -top-7 whitespace-nowrap rounded bg-slate-900 border border-emerald-500/30 px-1.5 py-0.5 text-[9px] font-mono font-medium text-emerald-300 shadow-md pointer-events-none z-10">
                            {bar.count} completed
                          </div>
                        )}

                        {/* Bar Pillar */}
                        <div className="w-full max-w-[20px] rounded-t-sm h-full flex items-end">
                          <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: `${bar.heightPercent}%` }}
                            transition={{
                              duration: shouldReduceMotion ? 0 : 0.6,
                              delay: shouldReduceMotion ? 0 : 0.05 * idx,
                              ease: "easeOut",
                            }}
                            className={`w-full rounded-t-sm transition-colors ${
                              isHovered
                                ? "bg-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.5)]"
                                : "bg-gradient-to-t from-emerald-600 to-emerald-400/80 group-hover:bg-emerald-300"
                            }`}
                          />
                        </div>

                        {/* Day Label */}
                        <span
                          className={`text-[9px] font-mono ${
                            isHovered ? "text-emerald-300 font-bold" : "text-muted-foreground/70"
                          }`}
                        >
                          {bar.day}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Asset Status Breakdown */}
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-3.5 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Asset Status Health
                  </span>
                  <span className="text-[10px] font-mono text-muted-foreground">
                    342 units
                  </span>
                </div>

                {/* Stacked Segmented Progress Bar */}
                <div
                  className="h-2 w-full rounded-full bg-white/10 overflow-hidden flex my-2"
                  role="img"
                  aria-label="Asset distribution: 91 percent operational, 6 percent under maintenance, 3 percent critical"
                >
                  <div className="h-full bg-emerald-400 w-[91.2%]" title="Operational: 91.2%" />
                  <div className="h-full bg-amber-400 w-[6.4%]" title="Maintenance: 6.4%" />
                  <div className="h-full bg-rose-500 w-[2.4%]" title="Critical: 2.4%" />
                </div>

                {/* Status Breakdown Rows */}
                <div className="space-y-2 mt-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-slate-300">
                      <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-xs shadow-emerald-400/50" />
                      Operational
                    </span>
                    <span className="font-mono text-white text-[11px] font-semibold">
                      312 <span className="text-muted-foreground font-normal text-[10px]">(91.2%)</span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-slate-300">
                      <span className="h-2 w-2 rounded-full bg-amber-400 shadow-xs shadow-amber-400/50" />
                      Under Maintenance
                    </span>
                    <span className="font-mono text-white text-[11px] font-semibold">
                      22 <span className="text-muted-foreground font-normal text-[10px]">(6.4%)</span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-slate-300">
                      <span className="h-2 w-2 rounded-full bg-rose-400 shadow-xs shadow-rose-400/50" />
                      Critical Attention
                    </span>
                    <span className="font-mono text-rose-300 text-[11px] font-semibold">
                      8 <span className="text-rose-400/70 font-normal text-[10px]">(2.4%)</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Bottom Row: Recent Maintenance Activity (Stacked High-Legibility Audit Feed) */}
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-3.5">
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-2">
                  <Activity className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Recent Maintenance Activity
                  </span>
                </div>
                <span className="text-[10px] font-mono text-emerald-400/90 font-medium">
                  Sample Facility Log
                </span>
              </div>

              {/* Clean stacked rows with zero text truncation */}
              <div className="space-y-2">
                {RECENT_ACTIVITIES.map((activity) => {
                  const isInProgress = activity.status === "in_progress";
                  return (
                    <div
                      key={activity.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.06] bg-black/25 px-3 py-2 hover:border-emerald-500/25 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="shrink-0">
                          {isInProgress ? (
                            <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono text-[10px] font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.2 rounded">
                              {activity.code}
                            </span>
                            <span className="text-xs font-medium text-slate-200">
                              {activity.title}
                            </span>
                          </div>
                          <p className="text-[10px] text-muted-foreground mt-0.5">
                            {activity.location}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0 text-right">
                        <span
                          className={`hidden sm:inline-block text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                            isInProgress
                              ? "bg-amber-500/10 border-amber-500/25 text-amber-300"
                              : "bg-emerald-500/10 border-emerald-500/25 text-emerald-300"
                          }`}
                        >
                          {activity.statusLabel}
                        </span>
                        <span className="text-[10px] font-mono text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {activity.timeAgo}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle depth bottom shadow lip */}
      <div
        className="absolute -bottom-2 inset-x-8 h-2 rounded-b-xl bg-emerald-950/40 blur-xs -z-10"
        aria-hidden="true"
      />
    </motion.div>
  );
}
