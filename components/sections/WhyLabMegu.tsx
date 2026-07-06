import { SectionHeader } from "@/components/SectionHeader";
import { Reveal } from "@/components/motion/Reveal";

const VALUES = [
  {
    title: "Problem-first",
    line: "The workflow matters more than the tool.",
  },
  {
    title: "Small useful systems",
    line: "A working MVP beats a giant unfinished platform.",
  },
  {
    title: "AI where it helps",
    line: "Speed, decisions, writing, analysis, automation. Nowhere else.",
  },
  {
    title: "Simple interfaces",
    line: "The best system is one your team actually uses.",
  },
];

export function WhyLabMegu() {
  return (
    <section id="why" aria-label="Why Lab Megu" className="bg-bg-elevated py-20 md:py-32">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <SectionHeader
          index="07"
          label="WHY"
          title="Built for practical people, not buzzword hunters."
        />

        <div className="grid grid-cols-1 gap-y-12 md:grid-cols-2 md:gap-x-16">
          {VALUES.map((value, i) => (
            <Reveal key={value.title} delay={i * 0.08}>
              <h3 className="font-display text-2xl font-semibold">{value.title}</h3>
              <p className="mt-2 text-muted">{value.line}</p>
            </Reveal>
          ))}
        </div>

        <div className="mt-20 border-t border-line pt-12">
          <p className="font-mono text-xs tracking-[0.2em] text-accent">WHO RUNS THE LAB</p>
          <p className="mt-5 max-w-xl text-lg">
            <span className="font-medium text-text">Ahmad Afif.</span>{" "}
            <span className="text-muted">
              Systems builder. Ships automations, dashboards, and AI tools for real operations —
              then runs them in production.
            </span>
          </p>
          <div className="mt-6 flex flex-wrap gap-6">
            <a
              href="https://ahmadafif.com"
              target="_blank"
              rel="noopener"
              className="font-mono text-sm text-accent underline-offset-4 hover:underline"
            >
              ahmadafif.com
            </a>
            <a
              href="https://github.com/ahmadafif5321"
              target="_blank"
              rel="noopener"
              className="font-mono text-sm text-accent underline-offset-4 hover:underline"
            >
              GitHub
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
