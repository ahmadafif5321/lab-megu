import { HeroVisual } from "@/components/three/HeroVisual";

type ProofTone = "live" | "open" | "plain";

type ProofItem = {
  name: string;
  status: string;
  tone: ProofTone;
  href?: string;
};

// Proof rail per spec "Additional Guardrails" §2 — proof must appear early.
const PROOF_ITEMS: ProofItem[] = [
  {
    name: "Score by Megu",
    status: "Live",
    tone: "live",
    href: "https://score.megu.my",
  },
  {
    name: "Ejen Megu",
    status: "Live",
    tone: "live",
    href: "https://ejen.megu.my",
  },
  {
    name: "Whisper Malay",
    status: "Open Source",
    tone: "open",
    href: "https://github.com/ahmadafif5321/Whisper-Malay",
  },
  {
    name: "Review Pipeline",
    status: "Lab System",
    tone: "plain",
  },
];

function ProofDot({ tone }: { tone: ProofTone }) {
  const toneClass =
    tone === "live"
      ? "bg-accent animate-pulse motion-reduce:animate-none"
      : tone === "open"
        ? "bg-accent-2"
        : "bg-line";

  return (
    <span
      className={`h-1.5 w-1.5 rounded-full ${toneClass}`}
      aria-hidden="true"
    />
  );
}

function ProofRailItem({ item }: { item: ProofItem }) {
  const inner = (
    <>
      {item.name}
      <span className="mx-2 text-muted" aria-hidden="true">
        —
      </span>
      <span className="inline-flex items-center gap-1.5 text-muted">
        <ProofDot tone={item.tone} />
        {item.status}
      </span>
    </>
  );

  if (item.href) {
    return (
      <a
        href={item.href}
        target="_blank"
        rel="noopener"
        className="inline-flex items-center text-text/80 transition-colors hover:text-text"
      >
        {inner}
      </a>
    );
  }

  return (
    <span className="inline-flex items-center text-text/80">{inner}</span>
  );
}

export function Hero() {
  return (
    <section
      id="hero"
      aria-label="Hero"
      className="glow-field grid-overlay relative grid min-h-screen grid-cols-1 items-center gap-16 overflow-hidden px-6 pb-20 pt-32 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 lg:pt-24"
    >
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
        <HeroVisual />
      </div>

      <div className="border-t border-line pt-6 font-mono text-xs tracking-widest lg:col-span-2">
        <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:flex sm:flex-wrap sm:items-center sm:gap-x-8 sm:gap-y-3">
          {PROOF_ITEMS.map((item) => (
            <ProofRailItem key={item.name} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
