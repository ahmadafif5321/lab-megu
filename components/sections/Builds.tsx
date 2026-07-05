import { SectionHeader } from "@/components/SectionHeader";
import { Reveal } from "@/components/motion/Reveal";

const GLYPH_PROPS = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className: "text-accent",
  "aria-hidden": true,
};

function BranchGlyph() {
  return (
    <svg {...GLYPH_PROPS}>
      <circle cx="12" cy="5" r="2" />
      <line x1="12" y1="7" x2="12" y2="11" />
      <line x1="12" y1="11" x2="6" y2="17" />
      <line x1="12" y1="11" x2="18" y2="17" />
      <circle cx="6" cy="19" r="2" />
      <circle cx="18" cy="19" r="2" />
    </svg>
  );
}

function LinkGlyph() {
  return (
    <svg {...GLYPH_PROPS}>
      <circle cx="8" cy="12" r="5" />
      <circle cx="16" cy="12" r="5" />
    </svg>
  );
}

function PanelGlyph() {
  return (
    <svg {...GLYPH_PROPS}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <line x1="7.5" y1="14" x2="7.5" y2="16.5" />
      <line x1="12" y1="10" x2="12" y2="16.5" />
      <line x1="16.5" y1="7.5" x2="16.5" y2="16.5" />
    </svg>
  );
}

function ToolGlyph() {
  return (
    <svg {...GLYPH_PROPS}>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <line x1="8.5" y1="15.5" x2="15.5" y2="8.5" />
      <circle cx="8.5" cy="15.5" r="1.3" />
      <circle cx="15.5" cy="8.5" r="1.3" />
    </svg>
  );
}

function ScatterGlyph() {
  return (
    <svg {...GLYPH_PROPS}>
      <circle cx="4" cy="7" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="3" cy="14" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="7" cy="18" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="6" cy="10" r="1.2" fill="currentColor" stroke="none" />
      <polyline points="12,17 16,11 20,6" />
    </svg>
  );
}

function StitchGlyph() {
  return (
    <svg {...GLYPH_PROPS}>
      <line x1="3" y1="14" x2="9" y2="14" />
      <path d="M9 14 L12 9 L15 14" />
      <line x1="15" y1="14" x2="21" y2="14" />
    </svg>
  );
}

const CARDS = [
  {
    title: "AI Workflow",
    description:
      "Repeated decisions, writing, summaries, and analysis, turned into AI-assisted flows.",
    Glyph: BranchGlyph,
    span: true,
  },
  {
    title: "Automation",
    description:
      "Forms, spreadsheets, email, Telegram, and APIs connected into cleaner pipelines.",
    Glyph: LinkGlyph,
    span: false,
  },
  {
    title: "Internal Dashboard",
    description: "Leads, reports, operations, and reviews tracked in one place.",
    Glyph: PanelGlyph,
    span: false,
  },
  {
    title: "Custom Mini System",
    description:
      "Simple tools for staff and internal use, without bloated software.",
    Glyph: ToolGlyph,
    span: false,
  },
  {
    title: "Data & Review Intelligence",
    description:
      "Reviews, feedback, CSVs, and messy text converted into usable insight.",
    Glyph: ScatterGlyph,
    span: true,
  },
  {
    title: "System Rescue",
    description:
      "Half-built tools, slow reports, and confusing processes, cleaned up and finished.",
    Glyph: StitchGlyph,
    span: false,
  },
];

export function Builds() {
  return (
    <section id="builds" aria-label="What Lab Megu builds" className="bg-bg-elevated py-20 md:py-32">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <SectionHeader
          index="02"
          label="CAPABILITIES"
          title="What Lab Megu builds."
          sub="Small, useful systems designed around real bottlenecks."
        />

        <div className="grid grid-cols-1 auto-rows-[minmax(180px,auto)] gap-4 md:grid-cols-3">
          {CARDS.map((card, i) => (
            <Reveal
              key={card.title}
              delay={i * 0.08}
              className={card.span ? "md:col-span-2" : undefined}
            >
              <div className="group h-full rounded-2xl border border-line bg-bg-card p-7 transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-accent/40">
                <card.Glyph />
                <h3 className="mt-5 font-display text-xl font-semibold">
                  {card.title}
                </h3>
                <p className="mt-3 text-sm text-muted">{card.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
