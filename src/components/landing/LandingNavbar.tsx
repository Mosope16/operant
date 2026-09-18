"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { OperantLogo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Menu, X } from "lucide-react";
import { useState } from "react";

export function LandingNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="relative z-10 w-full">
      <nav className="flex items-center justify-between p-6 max-w-[1400px] mx-auto w-full">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex items-center justify-center drop-shadow-[0_0_15px_rgba(16,185,129,0.3)]">
              <OperantLogo className="w-10 h-10" />
            </div>
            <span className="text-2xl font-bold tracking-tight">Operant</span>
          </Link>
        </div>

        {/* Desktop nav links */}
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
          <Link href="/features" className="hover:text-foreground transition-colors">Features</Link>
          <Link href="/pricing" className="hover:text-foreground transition-colors">Pricing</Link>
          <Link href="/about" className="hover:text-foreground transition-colors">About</Link>
        </div>

        {/* Desktop CTA + Theme Toggle */}
        <div className="hidden md:flex items-center gap-3">
          <ThemeToggle />
          <Link href="/signin">
            <Button variant="outline" className="rounded-full px-6">
              Sign In
            </Button>
          </Link>
          <Link href="/sign-up">
            <Button className="bg-emerald-500 text-[#0a0f12] hover:bg-emerald-400 font-bold rounded-full px-6 h-10 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
              Start Free Trial
            </Button>
          </Link>
        </div>

        {/* Mobile: Theme Toggle + Hamburger */}
        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle mobile menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </nav>

      {/* Mobile dropdown */}
      {mobileOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-background/95 backdrop-blur border-b border-border px-6 py-4 flex flex-col gap-4 shadow-lg">
          <Link href="/features" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors" onClick={() => setMobileOpen(false)}>Features</Link>
          <Link href="/pricing" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors" onClick={() => setMobileOpen(false)}>Pricing</Link>
          <Link href="/about" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors" onClick={() => setMobileOpen(false)}>About</Link>
          <div className="flex flex-col gap-2 pt-2 border-t border-border">
            <Link href="/signin" onClick={() => setMobileOpen(false)}>
              <Button variant="outline" className="w-full rounded-full">Sign In</Button>
            </Link>
            <Link href="/sign-up" onClick={() => setMobileOpen(false)}>
              <Button className="w-full bg-emerald-500 text-[#0a0f12] hover:bg-emerald-400 font-bold rounded-full shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                Start Free Trial
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
