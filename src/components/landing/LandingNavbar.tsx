"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { OperantLogo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function LandingNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close mobile menu on Escape key press
  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  // Prevent background scrolling when mobile menu is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/85 backdrop-blur-md transition-colors">
      <nav className="flex items-center justify-between px-6 py-4 max-w-[1400px] mx-auto w-full">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex items-center justify-center drop-shadow-[0_0_15px_rgba(16,185,129,0.3)]">
              <OperantLogo className="w-9 h-9 text-emerald-500" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-foreground">Operant</span>
          </Link>
        </div>

        {/* Desktop nav links */}
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
          <Link href="/features" className="hover:text-foreground transition-colors">
            Features
          </Link>
          <Link href="/pricing" className="hover:text-foreground transition-colors">
            Pricing
          </Link>
          <Link href="/about" className="hover:text-foreground transition-colors">
            About
          </Link>
        </div>

        {/* Desktop CTA + Theme Toggle */}
        <div className="hidden md:flex items-center gap-3">
          <ThemeToggle />
          <Link
            href="/signin"
            className={cn(buttonVariants({ variant: "outline" }), "rounded-full px-6 h-9 font-medium text-xs")}
          >
            Sign In
          </Link>
          <Link
            href="/sign-up"
            className={cn(
              buttonVariants({ variant: "default" }),
              "bg-emerald-500 text-zinc-950 hover:bg-emerald-400 font-bold rounded-full px-6 h-9 text-xs shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all"
            )}
          >
            Start Free Trial
          </Link>
        </div>

        {/* Mobile: Theme Toggle + Hamburger Toggle */}
        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="h-9 w-9 text-foreground hover:bg-muted"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </nav>

      {/* Mobile Backdrop Overlay */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 top-[65px] bg-black/60 backdrop-blur-xs z-40 animate-in fade-in duration-200"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Menu Dropdown */}
      {mobileOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-background/98 backdrop-blur-xl border-b border-border px-6 py-6 flex flex-col gap-5 shadow-2xl z-50 animate-in slide-in-from-top-2 fade-in-20 duration-200">
          <div className="flex flex-col gap-1 text-sm font-medium">
            <Link
              href="/features"
              className="py-2.5 px-3 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              Features
            </Link>
            <Link
              href="/pricing"
              className="py-2.5 px-3 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              Pricing
            </Link>
            <Link
              href="/about"
              className="py-2.5 px-3 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              About
            </Link>
          </div>

          <div className="flex flex-col gap-2.5 pt-4 border-t border-border">
            <Link
              href="/signin"
              onClick={() => setMobileOpen(false)}
              className={cn(
                buttonVariants({ variant: "outline" }),
                "w-full rounded-full h-11 text-sm font-medium justify-center"
              )}
            >
              Sign In
            </Link>
            <Link
              href="/sign-up"
              onClick={() => setMobileOpen(false)}
              className={cn(
                buttonVariants({ variant: "default" }),
                "w-full rounded-full h-11 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold justify-center shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all"
              )}
            >
              Start Free Trial
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
