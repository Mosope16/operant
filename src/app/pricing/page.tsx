import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import Link from "next/link";

const PLANS = [
  {
    name: "Starter",
    description: "For small maintenance teams and single-site facilities.",
    price: "$49",
    period: "/mo",
    ctaLabel: "Start Free Trial",
    ctaHref: "/sign-up",
    highlighted: false,
    features: [
      "Up to 3 Users",
      "500 Assets",
      "Work Order Management",
      "Standard Reports",
      "Community Support",
    ],
  },
  {
    name: "Professional",
    description: "For growing organizations running preventive programs.",
    price: "$149",
    period: "/mo",
    ctaLabel: "Start Free Trial",
    ctaHref: "/sign-up",
    highlighted: true,
    badge: "Most Popular",
    features: [
      "Up to 15 Users",
      "Unlimited Assets",
      "Preventive Maintenance Planner",
      "Inventory & Low-Stock Alerts",
      "MTTR & MTBF Analytics",
      "Priority Support",
    ],
  },
  {
    name: "Enterprise",
    description: "Custom deployments for multi-facility operations.",
    price: "Custom",
    period: "",
    ctaLabel: "Contact Sales",
    ctaHref: "/sign-up",
    highlighted: false,
    features: [
      "Unlimited Users",
      "Multiple Facilities",
      "Custom Role Permissions",
      "Dedicated Audit Retention",
      "Onboarding & CSV Migration",
      "SLA Guarantee",
    ],
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-clip flex flex-col">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[440px] bg-emerald-600/10 rounded-full blur-[120px] -z-10"
      />

      <LandingNavbar />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-16 sm:py-24 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-14 sm:mb-18">
          <h1 className="font-heading text-4xl md:text-6xl font-extrabold tracking-[-0.03em] mb-5 leading-[1.08] text-foreground text-balance">
            Simple, transparent <span className="text-emerald-500">pricing</span>.
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-muted-foreground leading-relaxed">
            Start for free and scale as your facility grows. No hidden fees or per-asset surprises.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto items-stretch">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={
                plan.highlighted
                  ? "rounded-2xl bg-card border-2 border-emerald-500/80 p-7 sm:p-8 flex flex-col relative shadow-xl shadow-emerald-950/25"
                  : "rounded-2xl bg-card/65 border border-border/70 p-7 sm:p-8 flex flex-col"
              }
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <h2 className="font-heading text-2xl font-bold text-foreground tracking-tight">
                  {plan.name}
                </h2>
                {plan.badge && (
                  <span className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-2.5 py-0.5 rounded-full text-xs font-semibold">
                    {plan.badge}
                  </span>
                )}
              </div>

              <p className="text-muted-foreground text-sm mb-6 min-h-[2.5rem]">{plan.description}</p>

              <div className="mb-7 flex items-baseline gap-1">
                <span className="font-heading text-4xl sm:text-5xl font-extrabold text-foreground tabular-nums tracking-tight">
                  {plan.price}
                </span>
                {plan.period && (
                  <span className="text-muted-foreground text-sm font-medium">{plan.period}</span>
                )}
              </div>

              <Link href={plan.ctaHref} className="w-full mb-7">
                <Button
                  className={
                    plan.highlighted
                      ? "w-full h-10 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold rounded-full"
                      : "w-full h-10 bg-secondary hover:bg-secondary/80 text-secondary-foreground font-medium rounded-full border border-border/60"
                  }
                >
                  {plan.ctaLabel}
                </Button>
              </Link>

              <ul className="space-y-3.5 flex-1">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3">
                    <div className="rounded-full bg-emerald-500/15 p-1 shrink-0">
                      <Check className="w-3 h-3 text-emerald-400" />
                    </div>
                    <span className="text-foreground/85 text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}
