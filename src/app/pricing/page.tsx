import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import Link from "next/link";

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-emerald-500/30 overflow-x-hidden flex flex-col">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-emerald-600/10 rounded-full blur-[120px] pointer-events-none -z-10"></div>
      
      <LandingNavbar />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-6 py-20 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight text-foreground">
            Simple, transparent <span className="text-emerald-500">pricing</span>.
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
            Start for free and scale as your facility grows. No hidden fees or surprise charges.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {/* Starter Plan */}
          <div className="rounded-3xl bg-muted border border-border p-8 flex flex-col">
            <h3 className="text-2xl font-bold text-foreground mb-2">Starter</h3>
            <p className="text-muted-foreground text-sm mb-6">Perfect for small teams and single facilities.</p>
            <div className="mb-8">
              <span className="text-5xl font-extrabold text-foreground">$49</span>
              <span className="text-muted-foreground">/mo</span>
            </div>
            <Link href="/sign-up" className="w-full mb-8">
              <Button className="w-full bg-muted hover:bg-muted/80 text-foreground rounded-full">Start Free Trial</Button>
            </Link>
            <div className="space-y-4 flex-1">
              {["Up to 3 Users", "500 Assets", "Basic Work Orders", "Community Support", "Standard Reports"].map((feature, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="rounded-full bg-emerald-500/20 p-1">
                    <Check className="w-3 h-3 text-emerald-400" />
                  </div>
                  <span className="text-foreground/80 text-sm">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Pro Plan */}
          <div className="rounded-3xl bg-card border-2 border-emerald-500 p-8 flex flex-col relative transform md:-translate-y-4 shadow-[0_0_40px_rgba(16,185,129,0.15)]">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-emerald-500 text-[#0a0f12] px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              Most Popular
            </div>
            <h3 className="text-2xl font-bold text-foreground mb-2">Professional</h3>
            <p className="text-muted-foreground text-sm mb-6">For growing organizations with complex needs.</p>
            <div className="mb-8">
              <span className="text-5xl font-extrabold text-foreground">$149</span>
              <span className="text-muted-foreground">/mo</span>
            </div>
            <Link href="/sign-up" className="w-full mb-8">
              <Button className="w-full bg-emerald-500 hover:bg-emerald-400 text-[#0a0f12] font-bold rounded-full">Start Free Trial</Button>
            </Link>
            <div className="space-y-4 flex-1">
              {["Up to 15 Users", "Unlimited Assets", "Advanced Work Orders", "Predictive Analytics", "Inventory Management", "Priority Support"].map((feature, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="rounded-full bg-emerald-500/20 p-1">
                    <Check className="w-3 h-3 text-emerald-400" />
                  </div>
                  <span className="text-foreground/80 text-sm font-medium">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Enterprise Plan */}
          <div className="rounded-3xl bg-muted border border-border p-8 flex flex-col">
            <h3 className="text-2xl font-bold text-foreground mb-2">Enterprise</h3>
            <p className="text-muted-foreground text-sm mb-6">Custom solutions for large-scale operations.</p>
            <div className="mb-8">
              <span className="text-5xl font-extrabold text-foreground">Custom</span>
            </div>
            <Link href="/contact" className="w-full mb-8">
              <Button className="w-full bg-muted hover:bg-muted/80 text-foreground rounded-full">Contact Sales</Button>
            </Link>
            <div className="space-y-4 flex-1">
              {["Unlimited Users", "Multiple Facilities", "SSO Integration", "Custom Workflows", "Dedicated Success Manager", "SLA Guarantee"].map((feature, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="rounded-full bg-emerald-500/20 p-1">
                    <Check className="w-3 h-3 text-emerald-400" />
                  </div>
                  <span className="text-foreground/80 text-sm">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-border/50 py-12 text-center text-muted-foreground text-sm mt-auto max-w-[1400px] w-full mx-auto px-6">
        <p>Copyright &copy; {new Date().getFullYear()} Operant.</p>
      </footer>
    </div>
  );
}
