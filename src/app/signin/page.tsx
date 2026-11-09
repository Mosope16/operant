"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { OperantLogo } from "@/components/logo";
import { signIn } from "@/lib/auth/auth-client";
import { AuthBrandingPanel } from "@/components/auth/auth-branding";
import { ThemeToggle } from "@/components/theme-toggle";

export default function SignInPage() {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsPending(true);

    try {
      const formData = new FormData(e.currentTarget);
      const email = (formData.get("email") as string)?.trim().toLowerCase();
      const password = formData.get("password") as string;

      if (!email || !password) {
        setError("Please enter both your work email and password.");
        setIsPending(false);
        return;
      }

      const res = await signIn.email({
        email,
        password,
        callbackURL: "/dashboard",
      });

      if (res?.error) {
        setError(res.error.message || "Invalid email or password.");
        setIsPending(false);
        return;
      }

      window.location.href = "/dashboard";
    } catch (err: any) {
      console.error("[SignIn Error]", err);
      const msg =
        err?.message ||
        err?.statusText ||
        "Invalid email or password. Please check your credentials.";
      setError(msg);
      setIsPending(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Left Column: Branding Showcase (matches design reference) */}
      <AuthBrandingPanel
        headlineTop="Stop fighting downtime."
        headlineBottom="Start commanding maintenance."
        benefits={[
          "Eliminate paper work orders and blind-spot spreadsheets instantly.",
          "Track every asset lifecycle, work order, and engineer in real time.",
          "Launch your multi-tenant facility workspace in under 2 minutes.",
        ]}
        footerLocation="OPERANT OS · ENTERPRISE ASSET INTELLIGENCE"
      />

      {/* Right Column: Authentication Form */}
      <div className="relative flex flex-1 flex-col justify-between px-6 py-8 sm:px-12 lg:px-16 xl:px-24">
        {/* Top bar with ThemeToggle and optional links */}
        <div className="flex items-center justify-between">
          {/* Mobile-only logo */}
          <Link href="/" className="flex items-center gap-2 lg:hidden">
            <OperantLogo className="h-8 w-8 text-emerald-500" />
            <span className="text-xl font-bold tracking-tight text-foreground">Operant</span>
          </Link>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>

        {/* Center Form Container */}
        <div className="mx-auto my-auto w-full max-w-sm sm:max-w-md py-8">
          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Welcome back
            </h1>
            <p className="text-sm text-muted-foreground">
              Sign in to access your maintenance operations.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {error && (
              <div className="rounded-lg bg-destructive/15 p-3.5 text-sm font-medium text-destructive">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-semibold text-foreground">
                Work Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@company.com"
                className="flex h-12 w-full rounded-lg border border-input bg-card/60 px-4 py-2 text-sm text-foreground shadow-2xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:cursor-not-allowed disabled:opacity-50 transition-all"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-sm font-semibold text-foreground">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 dark:hover:text-emerald-300 hover:underline transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                className="flex h-12 w-full rounded-lg border border-input bg-card/60 px-4 py-2 text-sm text-foreground shadow-2xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:cursor-not-allowed disabled:opacity-50 transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 text-base font-semibold text-white shadow-sm hover:bg-emerald-700 active:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:pointer-events-none disabled:opacity-50 transition-all cursor-pointer"
            >
              {isPending ? (
                <span className="flex items-center gap-2">
                  <svg className="h-4 w-4 animate-spin text-white" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Signing in...
                </span>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link
              href="/sign-up"
              className="font-semibold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 dark:hover:text-emerald-300 hover:underline transition-colors"
            >
              Join Operant free
            </Link>
          </div>
        </div>

        {/* Bottom Return Link */}
        <div className="pt-4 text-center">
          <Link
            href="/"
            className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Return to Operant
          </Link>
        </div>
      </div>
    </div>
  );
}
