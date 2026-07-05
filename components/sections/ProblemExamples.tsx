import { SectionHeader } from "@/components/SectionHeader";
import { Reveal } from "@/components/motion/Reveal";

const QUOTES = [
  "I spend hours preparing the same report every week.",
  "My team tracks everything in WhatsApp and Excel.",
  "I want an AI assistant but I don't know what it should do.",
  "I have customer reviews but no useful insight.",
  "I need a dashboard but don't want a huge system.",
  "I built something with AI but it feels messy and unfinished.",
  "I want to connect forms, data, and notifications.",
  "I need a simple internal tool for my staff.",
  "I want to turn raw data into action points.",
  "I want my business process to be easier to monitor.",
];

export function ProblemExamples() {
  return (
    <section id="problems" aria-label="Problem examples" className="py-20 md:py-32">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <SectionHeader
          index="03"
          label="PROBLEMS"
          title="Bring us this kind of problem."
          sub="You don't need to explain it perfectly. Start with what feels slow, manual, repeated, or broken."
        />

        <div className="columns-1 gap-4 md:columns-2">
          {QUOTES.map((quote, i) => (
            <Reveal key={quote} delay={i * 0.06} className="mb-4 break-inside-avoid">
              <div className="rounded-2xl border border-line bg-bg-card p-6">
                <p className="font-mono text-3xl leading-none text-accent" aria-hidden="true">
                  &quot;
                </p>
                <p className="mt-4 text-lg">{quote}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
