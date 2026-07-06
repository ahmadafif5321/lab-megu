"use client";
import { useEffect, useRef } from "react";
import { SectionHeader } from "@/components/SectionHeader";
import { useReducedMotion } from "@/components/motion/useReducedMotion";
import { useIdleReady } from "@/components/motion/useIdleReady";
import { loadGsap } from "@/lib/gsap";

const STEPS = [
  {
    title: "Listen",
    line: "You explain the messy part. No technical language needed.",
  },
  {
    title: "Map",
    line: "The problem becomes a simple workflow map.",
  },
  {
    title: "Simplify",
    line: "Unnecessary features get cut. The useful first version gets defined.",
  },
  {
    title: "Build",
    line: "The automation, dashboard, AI workflow, or tool gets made.",
  },
  {
    title: "Improve",
    line: "Real usage decides what gets refined.",
  },
];

export function Process() {
  const scope = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  // Process is below the fold; defer its ScrollTrigger creation past the idle
  // gate and load GSAP lazily so the forced layout it triggers — and the GSAP
  // bundle itself — stay out of the LCP/TBT window.
  const ready = useIdleReady();

  useEffect(() => {
    if (!ready || !scope.current) return;
    const root = scope.current;
    const steps = stepsRef.current;
    let cancelled = false;
    let ctx: { revert: () => void } | undefined;

    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        const mm = gsap.matchMedia();
        mm.add("(prefers-reduced-motion: no-preference)", () => {
          gsap.fromTo(
            "#process-bar",
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: "none",
              scrollTrigger: {
                trigger: steps,
                start: "top 60%",
                end: "bottom 60%",
                scrub: 0.5,
              },
            },
          );

          gsap.utils.toArray<HTMLElement>("[data-step]").forEach((el) => {
            ScrollTrigger.create({
              trigger: el,
              start: "top 65%",
              toggleClass: { targets: el, className: "step-active" },
            });
          });
        });
      }, root);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [ready]);

  return (
    <section id="process" aria-label="Process" ref={scope} className="py-20 md:py-32">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <SectionHeader index="05" label="PROCESS" title="How messy ideas become working systems." />

        <div ref={stepsRef} className="relative">
          <div className="absolute left-4 top-0 h-full w-px bg-line" aria-hidden="true">
            <div
              id="process-bar"
              className="h-full w-full origin-top bg-accent"
              style={reduced ? { transform: "scaleY(1)" } : { transform: "scaleY(0)" }}
            />
          </div>

          <div className="flex flex-col gap-14">
            {STEPS.map((step, i) => (
              <div
                key={step.title}
                data-step
                className={`grid grid-cols-[2rem_1fr] items-start gap-x-6${reduced ? " step-active" : ""}`}
              >
                <span className="node mx-auto mt-1 h-2 w-2 rounded-full" aria-hidden="true" />
                <div>
                  <p className="font-mono text-sm text-muted">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="mt-1 font-display text-3xl font-semibold">{step.title}</h3>
                  <p className="mt-2 text-muted">{step.line}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
