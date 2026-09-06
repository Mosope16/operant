import { Button } from "@/components/ui/button";
import Link from "next/link";
import { OperantLogo } from "@/components/logo";

export function LandingNavbar() {
  return (
    <nav className="flex items-center justify-between p-6 max-w-[1400px] mx-auto relative z-10 w-full">
      <div className="flex items-center gap-3">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex items-center justify-center drop-shadow-[0_0_15px_rgba(16,185,129,0.3)]">
            <OperantLogo className="w-10 h-10" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-white">Operant</span>
        </Link>
      </div>
      
      <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
        <Link href="/features" className="hover:text-white transition-colors">Features</Link>
        <Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link>
        <Link href="/about" className="hover:text-white transition-colors">About</Link>
      </div>

      <div className="flex items-center gap-4">
        <Link href="/sign-in" className="hidden md:block text-sm font-medium text-slate-300 hover:text-white transition-colors">
          <Button variant="outline" className="border-slate-700 bg-transparent text-white hover:bg-white/10 rounded-full px-6">
            Sign In
          </Button>
        </Link>
        <Link href="/sign-up">
          <Button className="bg-emerald-500 text-[#0a0f12] hover:bg-emerald-400 font-bold rounded-full px-6 h-10 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
            Start Free Trial
          </Button>
        </Link>
      </div>
    </nav>
  );
}
