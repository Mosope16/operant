import { LandingNavbar } from "@/components/landing/LandingNavbar";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-emerald-500/30 overflow-x-hidden flex flex-col">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-emerald-600/10 rounded-full blur-[120px] pointer-events-none -z-10"></div>
      
      <LandingNavbar />

      <main className="flex-1 max-w-[900px] w-full mx-auto px-6 py-20 relative z-10">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight text-foreground">
            Building the future of <br className="hidden md:block"/>
            <span className="text-emerald-500">maintenance software</span>.
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            Operant was founded on a simple principle: software should work for the technician, not the other way around.
          </p>
        </div>

        <div className="prose prose-invert prose-emerald max-w-none">
          <div className="grid md:grid-cols-2 gap-12 items-center mb-20">
            <div className="aspect-square bg-card border border-border rounded-2xl relative overflow-hidden flex items-center justify-center shadow-2xl">
              <div className="w-32 h-32 bg-emerald-500/20 rounded-full blur-3xl absolute"></div>
              {/* Optional illustration / team photo */}
              <div className="text-slate-600 font-mono text-sm">Operant HQ</div>
            </div>
            <div>
              <h3 className="text-3xl font-bold mb-4 text-foreground">Our Mission</h3>
              <p className="text-muted-foreground text-lg leading-relaxed mb-6">
                For too long, CMMS systems have been bloated, difficult to use, and focused entirely on management reporting rather than helping the people turning the wrenches.
              </p>
              <p className="text-muted-foreground text-lg leading-relaxed">
                We&apos;re building Operant to change that. By combining a beautiful, lightning-fast interface with intelligent automation and predictive algorithms, we empower maintenance teams to do their best work with zero friction.
              </p>
            </div>
          </div>

          <div className="bg-muted border border-border p-10 rounded-3xl text-center">
            <h3 className="text-2xl font-bold mb-4 text-foreground">Join our mission</h3>
            <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
              We&apos;re a fast-growing team of engineers, designers, and former maintenance professionals. We&apos;re always looking for talented people who share our passion for building world-class industrial software.
            </p>
            <a href="mailto:careers@operant.app" className="inline-flex items-center justify-center px-8 py-3 rounded-full bg-emerald-500 text-[#0a0f12] font-bold hover:bg-emerald-400 transition-colors">
              View Open Roles
            </a>
          </div>
        </div>
      </main>

      <footer className="border-t border-border/50 py-12 text-center text-muted-foreground text-sm mt-auto max-w-[1400px] w-full mx-auto px-6">
        <p>Copyright &copy; {new Date().getFullYear()} Operant.</p>
      </footer>
    </div>
  );
}
