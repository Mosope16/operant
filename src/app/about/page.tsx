import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { LandingFooter } from "@/components/landing/LandingFooter";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-clip flex flex-col">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[440px] bg-emerald-600/10 rounded-full blur-[120px] -z-10"
      />

      <LandingNavbar />

      <main className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-6 py-16 sm:py-24 relative z-10">
        <div className="text-center mb-14 sm:mb-16">
          <h1 className="font-heading text-4xl md:text-6xl font-extrabold tracking-[-0.03em] mb-6 leading-[1.08] text-foreground text-balance">
            Building the future of <br className="hidden md:block" />
            <span className="text-emerald-500">maintenance software</span>.
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            Operant was founded on a simple principle: software should work for the technician, not the other way around.
          </p>
        </div>

        <div className="space-y-8 sm:space-y-10 max-w-3xl mx-auto">
          {/* Our Mission: Clean Editorial Presentation */}
          <div className="rounded-2xl border border-emerald-500/20 bg-card/75 p-8 sm:p-11 shadow-xl relative overflow-hidden">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold mb-5 text-foreground tracking-tight">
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
          <div className="rounded-2xl border border-border/70 bg-card/50 p-8 sm:p-11 text-center relative overflow-hidden">
            <h3 className="font-heading text-2xl sm:text-3xl font-bold mb-4 text-foreground tracking-tight">
              Join our mission
            </h3>
            <p className="text-muted-foreground text-base sm:text-lg max-w-2xl mx-auto mb-8 leading-relaxed">
              We&apos;re a fast-growing team of engineers, designers, and former maintenance professionals. We&apos;re always looking for talented people who share our passion for building world-class industrial software.
            </p>
            <a
              href="mailto:careers@operant.app"
              className="inline-flex items-center justify-center px-7 py-3 rounded-full bg-emerald-500 text-zinc-950 font-semibold hover:bg-emerald-400 transition-[background-color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.97] shadow-md shadow-emerald-950/25"
            >
              View Open Roles
            </a>
          </div>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}
