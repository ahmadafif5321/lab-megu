import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";

const SERVICES = [
  {
    number: "01",
    title: "AI Workflows",
    description:
      "Repeated decisions, writing, summaries and analysis turned into AI-assisted flows that fit how your team already works — AI where it helps, nowhere else.",
    useCases: "REVIEW ANALYSIS · REPORT DRAFTING · TRIAGE & ROUTING",
  },
  {
    number: "02",
    title: "Business Automation",
    description:
      "Forms, spreadsheets, email, Telegram and APIs connected into cleaner pipelines that remove repetitive manual work and fragmented handovers.",
    useCases: "LEAD ROUTING · NOTIFICATIONS · DATA SYNC",
  },
  {
    number: "03",
    title: "Internal Systems",
    description:
      "Custom dashboards and mini tools that help teams manage information, workflows and day-to-day operations — without bloated software.",
    useCases: "OPS DASHBOARDS · STAFF TOOLS · MONITORING",
  },
  {
    number: "04",
    title: "Data & Operational Intelligence",
    description:
      "Reviews, feedback, CSVs and messy text converted into structured insight, search interfaces and reference systems your team can actually use.",
    useCases: "REVIEW INTELLIGENCE · KEYWORD SIGNALS · BUSINESS AUDITS",
  },
];

export function ServicesSection() {
  return (
    <section
      id="services"
      aria-label="What we build"
      className="bg-bg py-24 md:py-36"
    >
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <SectionHeading
          index="01"
          label="SERVICES"
          title="What We Build"
          sub="Small, useful systems designed around real bottlenecks."
        />

        <div className="border-t border-line">
          {SERVICES.map((service, i) => (
            <Reveal key={service.number} delay={i * 0.05}>
              <div className="group grid grid-cols-1 gap-4 border-b border-line py-10 transition-colors hover:bg-white/[0.03] md:grid-cols-[6rem_1fr_1fr] md:gap-8 md:py-14">
                <p
                  className="font-mono text-sm text-muted md:pt-2"
                  aria-hidden="true"
                >
                  {service.number}
                </p>
                <h3 className="font-display text-3xl font-semibold leading-tight transition-transform duration-300 group-hover:translate-x-2 motion-reduce:transition-none md:text-4xl">
                  {service.title}
                </h3>
                <div>
                  <p className="leading-relaxed text-muted">
                    {service.description}
                  </p>
                  <p className="mt-4 font-mono text-[11px] tracking-[0.15em] text-text/45">
                    {service.useCases}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <p className="mt-10 max-w-xl text-sm text-muted">
          Also on the bench: system rescue — half-built tools, slow reports and
          confusing processes, cleaned up and finished.
        </p>
      </div>
    </section>
  );
}
