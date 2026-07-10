"use client";

import { useEffect, useRef, type RefObject } from "react";
import { loadGsap } from "@/lib/gsap";
import { ScrollLink } from "@/components/ui/ScrollLink";

const CAPABILITIES = [
  "AI WORKFLOWS",
  "AUTOMATION",
  "INTERNAL TOOLS",
  "DASHBOARDS",
  "DATA INTELLIGENCE",
  "AFFILIATE PLATFORMS",
  "SYSTEM RESCUE",
];

type Props = { heroRef: RefObject<HTMLElement | null> };

/**
 * Glass panel that rises out of the video at the end of the hero runway.
 * Scroll-scrubbed entrance + subtle desktop-only pointer perspective.
 */
export function GlassAboutPanel({ heroRef }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const panel = panelRef.current;
    const inner = innerRef.current;
    const hero = heroRef.current;
    if (!panel || !inner || !hero) return;

    let cancelled = false;
    let ctx: { revert: () => void } | undefined;

    loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        const mm = gsap.matchMedia();

        mm.add("(prefers-reduced-motion: no-preference)", () => {
          gsap.fromTo(
            panel,
            { yPercent: 100 },
            {
              yPercent: 0,
              ease: "none",
              scrollTrigger: {
                trigger: hero,
                start: "60% bottom",
                end: "bottom bottom",
                scrub: 1.2,
              },
            },
          );
        });

        mm.add(
          "(prefers-reduced-motion: no-preference) and (min-width: 768px) and (pointer: fine)",
          () => {
            const xTo = gsap.quickTo(inner, "x", { duration: 1, ease: "power3.out" });
            const yTo = gsap.quickTo(inner, "y", { duration: 1, ease: "power3.out" });
            const rxTo = gsap.quickTo(inner, "rotationX", { duration: 1, ease: "power3.out" });
            const ryTo = gsap.quickTo(inner, "rotationY", { duration: 1, ease: "power3.out" });

            const onPointerMove = (event: PointerEvent) => {
              const rect = panel.getBoundingClientRect();
              if (rect.bottom < 0 || rect.top > window.innerHeight) return;
              const nx = event.clientX / window.innerWidth - 0.5;
              const ny = event.clientY / window.innerHeight - 0.5;
              xTo(nx * 24);
              yTo(ny * 24);
              ryTo(nx * 5);
              rxTo(ny * -5);
            };
            const reset = () => {
              xTo(0);
              yTo(0);
              rxTo(0);
              ryTo(0);
            };

            window.addEventListener("pointermove", onPointerMove, { passive: true });
            document.documentElement.addEventListener("pointerleave", reset);
            return () => {
              window.removeEventListener("pointermove", onPointerMove);
              document.documentElement.removeEventListener("pointerleave", reset);
            };
          },
        );
      }, panel);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [heroRef]);

  return (
    <div
      ref={panelRef}
      className="absolute inset-x-4 bottom-8 z-10 mx-auto max-w-[1250px] will-change-transform"
      style={{ perspective: "1200px" }}
    >
      <section
        id="about"
        ref={innerRef}
        aria-label="About Lab Megu"
        className="flex min-h-[60vh] flex-col justify-between rounded-3xl border border-white/12 bg-[rgba(8,8,8,0.42)] backdrop-blur-[18px] md:h-[min(820px,84vh)] md:backdrop-blur-[32px] md:backdrop-saturate-[1.2]"
        style={{ transformStyle: "preserve-3d" }}
      >
        <div className="px-6 pt-10 sm:px-10 md:px-14 md:pt-16">
          <p className="font-serif text-base italic text-text/65 md:text-lg">
            About Lab Megu
          </p>

          <h2 className="mt-6 max-w-[1050px] font-serif text-4xl leading-[1.06] tracking-tight sm:text-5xl md:text-6xl lg:text-[clamp(3.75rem,6vw,88px)] lg:leading-[1.02]">
            We turn <em className="italic">manual work</em>, scattered data and
            unclear AI ideas into <em className="italic">digital systems</em>{" "}
            that are simple, useful and{" "}
            <em className="italic">built to grow</em>.
          </h2>

          <p className="mt-8 max-w-xl text-base leading-relaxed text-muted md:text-lg">
            From customer-facing platforms to internal tools and automation, we
            design around the way your business actually works — not around a
            feature list.
          </p>

          <ScrollLink
            href="#process"
            className="group mt-8 inline-flex items-center gap-2 text-sm font-medium text-text/80 transition-colors hover:text-text"
          >
            Discover Our Approach
            <span
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:translate-x-1"
            >
              →
            </span>
          </ScrollLink>
        </div>

        {/* Capability marquee */}
        <div className="marquee mt-10 overflow-hidden rounded-b-3xl border-t border-white/10">
          <p className="sr-only">
            Capabilities: {CAPABILITIES.join(", ").toLowerCase()}.
          </p>
          <div
            aria-hidden="true"
            className="marquee-track flex w-max animate-marquee motion-reduce:animate-none"
          >
            {[...CAPABILITIES, ...CAPABILITIES].map((item, i) => (
              <span
                key={`${item}-${i}`}
                className="whitespace-nowrap px-8 py-5 text-sm font-medium uppercase tracking-[0.14em] text-white/40 transition-colors hover:text-white"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
