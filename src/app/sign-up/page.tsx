"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { OperantLogo } from "@/components/logo";
import { signUp } from "@/lib/auth/auth-client";
import { provisionTenant } from "@/app/actions/auth";
import { AuthBrandingPanel } from "@/components/auth/auth-branding";
import { ThemeToggle } from "@/components/theme-toggle";

export default function RegisterPage() {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [awaitingVerification, setAwaitingVerification] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsPending(true);

    try {
      const formEl = e.currentTarget;
      const formData = new FormData(formEl);
      const email = (formData.get("email") as string)?.trim().toLowerCase();
      const password = formData.get("password") as string;
      const firstName = (formData.get("firstName") as string)?.trim();
      const lastName = (formData.get("lastName") as string)?.trim();
      const companyName = (formData.get("companyName") as string)?.trim();

      if (!companyName || !firstName || !lastName || !email || !password) {
        setError("All fields are required.");
        setIsPending(false);
        return;
      }

      if (password.length < 8) {
        setError("Password must be at least 8 characters long.");
        setIsPending(false);
        return;
      }

      // Step 1: Create the Neon Auth account
      const res = await signUp.email({
        email,
        password,
        name: `${firstName} ${lastName}`,
        callbackURL: "/dashboard",
      });

      if (res?.error) {
        setError(res.error.message || "Failed to create account.");
        setIsPending(false);
        return;
      }

      // Step 2: Provision the Tenant + Operant User record in our app database
      const result = await provisionTenant(formData);
      if (result?.error) {
        setError(result.error);
        setIsPending(false);
        return;
      }

      // If email verification is required by project policy
      const authData = res?.data;
      if ((authData as any)?.user && !(authData as any)?.user?.emailVerified && (authData as any)?.requiresVerification) {
        setAwaitingVerification(true);
        setIsPending(false);
        return;
      }

      // Immediate access
      window.location.href = "/dashboard";
    } catch (err: any) {
      console.error("[SignUp Error]", err);
      const msg =
        err?.message ||
        err?.statusText ||
        "Failed to create account. Please check your information and try again.";
      setError(msg);
      setIsPending(false);
    }
  };

  if (awaitingVerification) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
        <div className="w-full max-w-sm space-y-6 text-center">
          <OperantLogo className="h-10 w-10 text-emerald-500 mx-auto" />
          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Check your inbox
            </h1>
            <p className="text-sm text-muted-foreground">
              We&apos;ve sent a verification link to your email address. Click it to activate your account and access your workspace.
            </p>
          </div>
          <p className="text-xs text-muted-foreground">
            Already verified?{" "}
            <Link href="/signin" className="font-semibold text-emerald-600 hover:text-emerald-500 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Left Column: Branding Showcase */}
      <AuthBrandingPanel
        headlineTop="Turn reactive repairs"
        headlineBottom="into predictive reliability."
        benefits={[
          "Centralize all facility assets, work orders, and parts in one hub.",
          "Dispatch engineers and automate recurring maintenance schedules.",
          "Launch your multi-tenant facility workspace in under 2 minutes.",
        ]}
        footerLocation="OPERANT OS · ENTERPRISE ASSET INTELLIGENCE"
      />

      {/* Right Column: Sign-Up Form */}
      <div className="relative flex flex-1 flex-col justify-between px-6 py-8 sm:px-12 lg:px-16 xl:px-24">
        {/* Top bar with ThemeToggle and mobile logo */}
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 lg:hidden">
            <OperantLogo className="h-8 w-8 text-emerald-500" />
            <span className="text-xl font-bold tracking-tight text-foreground">Operant</span>
          </Link>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>

        {/* Center Form Container */}
        <div className="mx-auto my-auto w-full max-w-sm sm:max-w-md py-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Get started free
            </h1>
            <p className="text-sm text-muted-foreground">
              Set up your organisation and admin account in 2 minutes.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            {error && (
              <div className="rounded-lg bg-destructive/15 p-3.5 text-sm font-medium text-destructive">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="companyName" className="text-sm font-semibold text-foreground">
                Company / Facility Name
              </label>
              <input
                id="companyName"
                name="companyName"
                type="text"
                required
                placeholder="Acme Facilities"
                className="flex h-11 w-full rounded-lg border border-input bg-card/60 px-3.5 py-2 text-sm text-foreground shadow-2xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="firstName" className="text-sm font-semibold text-foreground">
                  First Name
                </label>
                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  required
                  placeholder="Jane"
                  className="flex h-11 w-full rounded-lg border border-input bg-card/60 px-3.5 py-2 text-sm text-foreground shadow-2xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="lastName" className="text-sm font-semibold text-foreground">
                  Last Name
                </label>
                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  required
                  placeholder="Doe"
                  className="flex h-11 w-full rounded-lg border border-input bg-card/60 px-3.5 py-2 text-sm text-foreground shadow-2xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="email" className="text-sm font-semibold text-foreground">
                Work Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="jane@company.com"
                className="flex h-11 w-full rounded-lg border border-input bg-card/60 px-3.5 py-2 text-sm text-foreground shadow-2xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="text-sm font-semibold text-foreground">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                className="flex h-11 w-full rounded-lg border border-input bg-card/60 px-3.5 py-2 text-sm text-foreground shadow-2xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="mt-2 inline-flex h-12 w-full items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 text-base font-semibold text-white shadow-sm hover:bg-emerald-700 active:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:pointer-events-none disabled:opacity-50 transition-all cursor-pointer"
            >
              {isPending ? (
                <span className="flex items-center gap-2">
                  <svg className="h-4 w-4 animate-spin text-white" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Creating account...
                </span>
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/signin"
              className="font-semibold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 dark:hover:text-emerald-300 hover:underline transition-colors"
            >
              Sign in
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
