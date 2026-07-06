import Image from "next/image";
import { SectionHeader } from "@/components/SectionHeader";
import { Reveal } from "@/components/motion/Reveal";

type BadgeTone = "live" | "open" | "plain";

function Badge({ label, tone }: { label: string; tone: BadgeTone }) {
  const toneClass =
    tone === "live"
      ? "border-accent/40 text-accent"
      : tone === "open"
        ? "border-accent-2/40 text-accent-2"
        : "border-line text-muted";

  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.15em] ${toneClass}`}
    >
      {tone === "live" && (
        <span
          className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse motion-reduce:animate-none"
          aria-hidden="true"
        />
      )}
      {label}
    </span>
  );
}

function ArrowGlyph({ className }: { className?: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <line x1="7" y1="17" x2="17" y2="7" />
      <polyline points="8,7 17,7 17,16" />
    </svg>
  );
}

function BrowserBar({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 border-b border-line px-4 py-3">
      <span className="h-2 w-2 rounded-full bg-line" aria-hidden="true" />
      <span className="h-2 w-2 rounded-full bg-line" aria-hidden="true" />
      <span className="h-2 w-2 rounded-full bg-line" aria-hidden="true" />
      <span className="ml-2 font-mono text-xs text-muted">{label}</span>
    </div>
  );
}

function PlaceholderMedia() {
  return (
    <div
      className="grid-overlay flex aspect-[16/10] w-full items-end border-b border-line bg-bg-elevated p-6"
      aria-hidden="true"
    >
      <div className="flex items-end gap-1.5">
        <span className="h-8 w-1 rounded-full bg-line" />
        <span className="h-5 w-1 rounded-full bg-line" />
        <span className="h-10 w-1 rounded-full bg-line" />
        <span className="h-4 w-1 rounded-full bg-line" />
      </div>
    </div>
  );
}

const TAGS = ["Review Intelligence", "AI Audit", "SME Tool", "Dashboard"];

type SupportCard = {
  title: string;
  description: string;
  badge: { label: string; tone: BadgeTone };
  href?: string;
  shot?: { src: string; label: string; alt: string };
};

const SUPPORTING_CARDS: SupportCard[] = [
  {
    title: "Ejen Megu",
    description:
      "Affiliate & referral platform: tracked links, commission handling, payment integration.",
    badge: { label: "LIVE", tone: "live" },
    href: "https://ejen.megu.my",
    shot: {
      src: "/portfolio/ejen-megu.png",
      label: "ejen.megu.my",
      alt: "Ejen Megu affiliate dashboard screenshot",
    },
  },
  {
    title: "KiraFaraid",
    description:
      "Malaysian faraid calculator based on stated Shafi'i calculation rules.",
    badge: { label: "PRODUCT", tone: "plain" },
  },
  {
    title: "Whisper Malay",
    description:
      "Open-source Android voice transcription app running Whisper locally, built for Bahasa Melayu.",
    badge: { label: "OPEN SOURCE", tone: "open" },
    href: "https://github.com/ahmadafif5321/Whisper-Malay",
  },
  {
    title: "Review Data Collector",
    description:
      "A collection and reporting system for permitted review data sources, rate-limited workflows, and anonymized internal insight.",
    badge: { label: "LAB SYSTEM", tone: "plain" },
  },
  {
    title: "Keyword Intelligence Pipeline",
    description:
      "Social keyword monitoring pipeline turning scattered posts into structured signals.",
    badge: { label: "LAB SYSTEM", tone: "plain" },
  },
  {
    title: "manusiawi",
    description:
      "Open-source tool that rewrites robotic Malaysian BM into more natural, human-sounding text.",
    badge: { label: "OPEN SOURCE", tone: "open" },
    href: "https://github.com/ahmadafif5321/manusiawi",
  },
];

function SupportCardTile({ card }: { card: SupportCard }) {
  const body = (
    <>
      {card.shot ? (
        <div className="flex flex-col">
          <BrowserBar label={card.shot.label} />
          <Image
            src={card.shot.src}
            alt={card.shot.alt}
            width={1280}
            height={800}
            className="aspect-[16/10] w-full object-cover object-top"
          />
        </div>
      ) : (
        <PlaceholderMedia />
      )}
      <div className="flex flex-1 flex-col gap-3 p-6">
        <Badge label={card.badge.label} tone={card.badge.tone} />
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-xl font-semibold">{card.title}</h3>
          {card.href && (
            <ArrowGlyph className="mt-1.5 shrink-0 text-accent transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          )}
        </div>
        <p className="text-sm text-muted">{card.description}</p>
      </div>
    </>
  );

  const sharedClass =
    "group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-bg-card transition-colors";

  if (card.href) {
    return (
      <a
        href={card.href}
        target="_blank"
        rel="noopener"
        className={`${sharedClass} hover:border-accent`}
      >
        {body}
      </a>
    );
  }

  return <div className={sharedClass}>{body}</div>;
}

export function Portfolio() {
  return (
    <section id="work" aria-label="Portfolio" className="py-20 md:py-32">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <SectionHeader index="06" label="WORK" title="Proof, not promises." />

        <Reveal>
          <div className="overflow-hidden rounded-3xl border border-line bg-bg-card lg:grid lg:grid-cols-2">
            <div className="flex flex-col gap-6 p-8 sm:p-10 lg:p-14">
              <Badge label="LIVE" tone="live" />

              <h3 className="font-display text-4xl font-semibold leading-[1.05]">
                Score by Megu
              </h3>

              <p className="max-w-md text-muted">
                An AI-assisted review intelligence tool that helps businesses
                understand customer reviews, competitor signals, trust
                indicators, and practical improvement opportunities.
              </p>

              <p className="max-w-md border-l-2 border-accent/40 pl-4 text-sm text-muted">
                Score by Megu is exactly the kind of focused system this lab
                exists to build — one tool, one real problem.
              </p>

              <div className="flex flex-wrap gap-2">
                {TAGS.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-line px-3 py-1 font-mono text-[10px] tracking-[0.15em] text-muted"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <a
                href="https://score.megu.my"
                target="_blank"
                rel="noopener"
                className="mt-2 w-fit rounded-full bg-accent px-7 py-3 font-medium text-bg transition-[filter] hover:brightness-110"
              >
                View Score by Megu
              </a>
            </div>

            <div className="flex flex-col border-t border-line lg:border-l lg:border-t-0">
              <BrowserBar label="score.megu.my" />
              <Image
                src="/portfolio/score-megu.png"
                alt="Score by Megu review intelligence dashboard screenshot"
                width={1280}
                height={800}
                className="aspect-[16/10] w-full object-cover object-top"
              />
            </div>
          </div>
        </Reveal>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {SUPPORTING_CARDS.map((card, i) => (
            <Reveal key={card.title} delay={i * 0.06}>
              <SupportCardTile card={card} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
