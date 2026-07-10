import { ScrollLink } from "@/components/ui/ScrollLink";

/**
 * Small readable block that explains the offer within the first viewport,
 * before any scrolling. Sits above the oversized typography.
 */
export function HeroSupportCopy() {
  return (
    <div className="absolute left-4 top-24 z-10 max-w-[420px] pr-4 md:left-8 md:top-32">
      <p className="text-sm leading-relaxed text-text/80 md:text-base">
        Websites, automation and internal tools built for real business
        operations.
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <ScrollLink
          href="#contact"
          className="rounded-full bg-[#f0f0f0] px-6 py-3 text-sm font-medium text-black transition-opacity hover:opacity-85"
        >
          Start A Project
        </ScrollLink>
        <ScrollLink
          href="#work"
          className="rounded-full border border-white/25 px-6 py-3 text-sm font-medium text-text transition-colors hover:border-white/60"
        >
          Explore The Work
        </ScrollLink>
      </div>

      <p className="mt-6 font-mono text-[11px] tracking-[0.18em] text-text/55">
        <span className="whitespace-nowrap">SCORE.MEGU.MY — LIVE</span>
        {" · "}
        <span className="whitespace-nowrap">EJEN.MEGU.MY — LIVE</span>
      </p>
    </div>
  );
}
