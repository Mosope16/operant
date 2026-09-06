import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import Link from "next/link";

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#0a0f12] text-slate-50 selection:bg-emerald-500/30 overflow-x-hidden flex flex-col">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-emerald-600/10 rounded-full blur-[120px] pointer-events-none -z-10"></div>
      
      <LandingNavbar />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-6 py-20 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight text-white">
            Simple, transparent <span className="text-emerald-500">pricing</span>.
          </h1>
          <p className="text-lg md:text-xl text-slate-400 leading-relaxed">
            Start for free and scale as your facility grows. No hidden fees or surprise charges.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {/* Starter Plan */}
          <div className="rounded-3xl bg-[#11171d] border border-slate-800 p-8 flex flex-col">
            <h3 className="text-2xl font-bold text-white mb-2">Starter</h3>
            <p className="text-slate-400 text-sm mb-6">Perfect for small teams and single facilities.</p>
            <div className="mb-8">
              <span className="text-5xl font-extrabold text-white">$49</span>
              <span className="text-slate-400">/mo</span>
            </div>
            <Link href="/sign-up" className="w-full mb-8">
              <Button className="w-full bg-slate-800 hover:bg-slate-700 text-white rounded-full">Start Free Trial</Button>
            </Link>
            <div className="space-y-4 flex-1">
              {["Up to 3 Users", "500 Assets", "Basic Work Orders", "Community Support", "Standard Reports"].map((feature, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="rounded-full bg-emerald-500/20 p-1">
                    <Check className="w-3 h-3 text-emerald-400" />
                  </div>
                  <span className="text-slate-300 text-sm">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Pro Plan */}
          <div className="rounded-3xl bg-slate-900 border-2 border-emerald-500 p-8 flex flex-col relative transform md:-translate-y-4 shadow-[0_0_40px_rgba(16,185,129,0.15)]">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-emerald-500 text-[#0a0f12] px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              Most Popular
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">Professional</h3>
            <p className="text-slate-400 text-sm mb-6">For growing organizations with complex needs.</p>
            <div className="mb-8">
              <span className="text-5xl font-extrabold text-white">$149</span>
              <span className="text-slate-400">/mo</span>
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
                  <span className="text-slate-300 text-sm font-medium">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Enterprise Plan */}
          <div className="rounded-3xl bg-[#11171d] border border-slate-800 p-8 flex flex-col">
            <h3 className="text-2xl font-bold text-white mb-2">Enterprise</h3>
            <p className="text-slate-400 text-sm mb-6">Custom solutions for large-scale operations.</p>
            <div className="mb-8">
              <span className="text-5xl font-extrabold text-white">Custom</span>
            </div>
            <Link href="/contact" className="w-full mb-8">
              <Button className="w-full bg-slate-800 hover:bg-slate-700 text-white rounded-full">Contact Sales</Button>
            </Link>
            <div className="space-y-4 flex-1">
              {["Unlimited Users", "Multiple Facilities", "SSO Integration", "Custom Workflows", "Dedicated Success Manager", "SLA Guarantee"].map((feature, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="rounded-full bg-emerald-500/20 p-1">
                    <Check className="w-3 h-3 text-emerald-400" />
                  </div>
                  <span className="text-slate-300 text-sm">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-800/50 py-12 text-center text-slate-500 text-sm mt-auto max-w-[1400px] w-full mx-auto px-6">
        <p>Copyright &copy; {new Date().getFullYear()} Operant.</p>
      </footer>
    </div>
  );
}
