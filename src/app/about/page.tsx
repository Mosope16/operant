import { LandingNavbar } from "@/components/landing/LandingNavbar";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-emerald-500/30 overflow-x-hidden flex flex-col">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-emerald-600/10 rounded-full blur-[120px] pointer-events-none -z-10" />
      
      <LandingNavbar />

      <main className="flex-1 max-w-[900px] w-full mx-auto px-6 py-16 sm:py-20 relative z-10">
        <div className="text-center mb-14 sm:mb-16">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight text-foreground">
            Building the future of <br className="hidden md:block"/>
            <span className="text-emerald-500">maintenance software</span>.
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            Operant was founded on a simple principle: software should work for the technician, not the other way around.
          </p>
        </div>

        <div className="space-y-10 sm:space-y-12 max-w-3xl mx-auto">
          {/* Our Mission: Clean Editorial Presentation */}
          <div className="rounded-3xl border border-emerald-500/20 bg-card/60 backdrop-blur-xl p-8 sm:p-12 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent pointer-events-none" />
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-mono font-medium text-emerald-400 mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              OUR PURPOSE
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-foreground tracking-tight">
              Our Mission
            </h2>
            <div className="space-y-5 text-muted-foreground text-base sm:text-lg leading-relaxed">
              <p>
                For too long, CMMS systems have been bloated, difficult to use, and focused entirely on management reporting rather than helping the people turning the wrenches.
              </p>
              <p>
                We&apos;re building Operant to change that. By combining a beautiful, lightning-fast interface with intelligent automation and predictive algorithms, we empower maintenance teams to do their best work with zero friction.
              </p>
            </div>
          </div>

          {/* Join Our Mission */}
          <div className="rounded-3xl border border-border/70 bg-muted/40 backdrop-blur-md p-8 sm:p-12 text-center relative overflow-hidden shadow-xl">
            <h3 className="text-2xl sm:text-3xl font-bold mb-4 text-foreground tracking-tight">
              Join our mission
            </h3>
            <p className="text-muted-foreground text-base sm:text-lg max-w-2xl mx-auto mb-8 leading-relaxed">
              We&apos;re a fast-growing team of engineers, designers, and former maintenance professionals. We&apos;re always looking for talented people who share our passion for building world-class industrial software.
            </p>
            <a
              href="mailto:careers@operant.app"
              className="inline-flex items-center justify-center px-8 py-3 rounded-full bg-emerald-500 text-[#0a0f12] font-semibold hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
            >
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
