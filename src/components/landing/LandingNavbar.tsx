"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { OperantLogo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
];

export function LandingNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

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
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/85 backdrop-blur-md transition-colors duration-150">
      <nav aria-label="Main navigation" className="flex items-center justify-between px-4 sm:px-6 h-16 max-w-[1400px] mx-auto w-full">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex items-center justify-center">
              <OperantLogo className="w-8 h-8 text-emerald-500 transition-transform duration-150 ease-[var(--ease-out)] group-hover:scale-105" />
            </div>
            <span className="font-heading text-xl font-bold tracking-tight text-foreground">Operant</span>
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
          {NAV_LINKS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "py-1 transition-colors duration-150",
                  isActive ? "text-foreground font-semibold" : "hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <ThemeToggle />
          <Link
            href="/signin"
            className={cn(buttonVariants({ variant: "outline" }), "rounded-full px-5 h-9 font-medium text-xs")}
          >
            Sign in
          </Link>
          <Link
            href="/sign-up"
            className={cn(
              buttonVariants({ variant: "default" }),
              "bg-emerald-500 text-zinc-950 hover:bg-emerald-400 font-semibold rounded-full px-5 h-9 text-xs shadow-sm shadow-emerald-950/30"
            )}
          >
            Start Free Trial
          </Link>
        </div>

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

      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 top-16 bg-black/60 backdrop-blur-xs z-40 animate-in fade-in duration-150"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {mobileOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-background/98 backdrop-blur-xl border-b border-border px-4 sm:px-6 py-5 flex flex-col gap-4 shadow-2xl z-50 animate-in slide-in-from-top-2 fade-in-20 duration-200 ease-[var(--ease-out)]">
          <div className="flex flex-col gap-1 text-sm font-medium">
            {NAV_LINKS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "py-2.5 px-3 rounded-lg transition-colors duration-150",
                    isActive
                      ? "bg-emerald-500/10 text-emerald-400 font-semibold"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                  )}
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </Link>
              );
            })}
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
              Sign in
            </Link>
            <Link
              href="/sign-up"
              onClick={() => setMobileOpen(false)}
              className={cn(
                buttonVariants({ variant: "default" }),
                "w-full rounded-full h-11 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold justify-center"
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
