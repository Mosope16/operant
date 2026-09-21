"use client";

import Link from "next/link";
import { OperantLogo } from "@/components/logo";
import { Check } from "lucide-react";

interface AuthBrandingPanelProps {
  headlineTop: string;
  headlineBottom: string;
  benefits: string[];
  footerLocation?: string;
}

export function AuthBrandingPanel({
  headlineTop,
  headlineBottom,
  benefits,
  footerLocation = "OPERANT CLOUD · ENTERPRISE ASSET OS",
}: AuthBrandingPanelProps) {
  return (
    <div className="relative hidden w-full flex-col justify-between overflow-hidden bg-[#0A111F] p-8 text-white lg:flex lg:w-1/2 lg:p-12 xl:p-16">
      {/* Subtle ambient gradient mesh for modern tech feel */}
      <div className="pointer-events-none absolute -left-20 -top-20 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -right-20 h-96 w-96 rounded-full bg-emerald-600/10 blur-3xl" />

      {/* Top: Brand Header */}
      <div className="relative z-10">
        <Link href="/" className="inline-flex items-center gap-3 transition-opacity hover:opacity-90">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/30 p-2 shadow-inner">
            <OperantLogo className="h-full w-full" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-white">Operant</span>
        </Link>
      </div>

      {/* Middle: Value Proposition */}
      <div className="relative z-10 my-auto max-w-lg py-12">
        <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[2.65rem] lg:leading-[1.15]">
          <span className="block text-slate-100">{headlineTop}</span>
          <span className="block text-white">{headlineBottom}</span>
        </h2>

        <ul className="mt-8 space-y-4">
          {benefits.map((benefit, index) => (
            <li key={index} className="flex items-start gap-3.5">
              <div className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                <Check className="h-3.5 w-3.5 stroke-[2.5]" />
              </div>
              <span className="text-base text-slate-300 leading-relaxed font-normal">
                {benefit}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Bottom: Subtle Footer */}
      <div className="relative z-10 border-t border-slate-800/80 pt-6">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {footerLocation}
        </p>
        <p className="mt-0.5 text-xs text-slate-300">
          Intelligent Maintenance & Reliability Infrastructure
        </p>
      </div>
    </div>
  );
}
