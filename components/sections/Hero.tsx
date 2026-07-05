import { HeroSceneFallback } from "@/components/three/HeroSceneFallback";

export function Hero() {
  return (
    <section className="glow-field grid-overlay relative grid min-h-screen grid-cols-1 items-center gap-16 overflow-hidden px-6 pb-20 pt-32 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 lg:pt-24">
      <div className="max-w-2xl">
        <p className="font-mono text-sm tracking-widest text-accent">
          LAB MEGU / AI + AUTOMATION + SYSTEMS
        </p>

        <h1 className="mt-6 text-[clamp(3rem,7vw,7.5rem)] font-display font-semibold leading-[0.95] tracking-tight">
          Practical systems for messy business problems.
        </h1>

        <p className="mt-8 max-w-xl text-lg text-muted">
          Lab Megu turns manual work, scattered data, unclear AI ideas, and
          broken workflows into automations, dashboards, AI workflows, and
          internal tools.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <a
            href="#submit"
            className="rounded-full bg-accent px-7 py-3 font-medium text-bg transition-[filter] hover:brightness-110"
          >
            Submit Your System Problem
          </a>
          <a
            href="#work"
            className="rounded-full border border-line px-7 py-3 font-medium text-text transition-colors hover:border-accent"
          >
            View the Work
          </a>
        </div>

        <p className="mt-8 font-mono text-xs tracking-widest text-muted">
          Built for real operations. Not AI noise.
        </p>
      </div>

      <div id="hero-visual" className="relative">
        <HeroSceneFallback />
      </div>
    </section>
  );
}
