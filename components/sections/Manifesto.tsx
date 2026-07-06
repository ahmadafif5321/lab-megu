import { SectionHeader } from "@/components/SectionHeader";
import { Reveal } from "@/components/motion/Reveal";

const CARDS = [
  {
    statement: "We don't worship AI.",
    support: "AI goes in only where it improves the workflow.",
  },
  {
    statement: "We don't build bloated systems.",
    support: "The smallest useful version ships first.",
  },
  {
    statement: "We don't start with code.",
    support: "We start with the actual process.",
  },
];

export function Manifesto() {
  return (
    <section id="manifesto" aria-label="Manifesto" className="py-20 md:py-32">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <SectionHeader
          index="01"
          label="MANIFESTO"
          title="Most businesses don't need another app. They need the right problem fixed."
        />

        <p className="max-w-2xl text-xl text-muted">
          {
            "A useful system doesn't start with a feature list. It starts with the work that is slow, repeated, confusing, or broken. Lab Megu maps the real workflow, simplifies it, and builds around it."
          }
        </p>

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {CARDS.map((card, i) => (
            <Reveal key={card.statement} delay={i * 0.12}>
              <div className="h-full rounded-2xl border border-line bg-bg-card p-8">
                <p className="font-display text-2xl font-semibold leading-snug">
                  {card.statement}
                </p>
                <p className="mt-4 text-muted">{card.support}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
