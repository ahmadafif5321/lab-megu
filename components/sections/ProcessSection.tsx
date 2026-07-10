"use client";
import { useEffect, useRef } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useReducedMotion } from "@/components/motion/useReducedMotion";
import { useIdleReady } from "@/components/motion/useIdleReady";
import { loadGsap } from "@/lib/gsap";

const STEPS = [
  {
    title: "Understand",
    line: "You explain the messy part — no technical language needed. We map the real workflow, users, constraints and business outcome before designing anything.",
  },
  {
    title: "Simplify",
    line: "Unnecessary complexity gets cut. We define the smallest system that can solve the real problem.",
  },
  {
    title: "Build",
    line: "The automation, dashboard, AI workflow or tool gets made — in clear, testable stages with solid technical foundations.",
  },
  {
    title: "Improve",
    line: "Real usage decides what gets refined. We observe, resolve friction and keep improving what matters.",
  },
];

export function ProcessSection() {
  const scope = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  // Below the fold — defer ScrollTrigger creation past the idle gate so the
  // GSAP bundle and its layout reads stay out of the LCP/TBT window.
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
    <section
      id="process"
      aria-label="How we move"
      ref={scope}
      className="py-24 md:py-36"
    >
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <SectionHeading
          index="04"
          label="PROCESS"
          title="How We Move"
          sub="Four stages between a messy idea and a working system."
        />

        <div ref={stepsRef} className="relative">
          <div
            className="absolute left-4 top-0 h-full w-px bg-line"
            aria-hidden="true"
          >
            <div
              id="process-bar"
              className="h-full w-full origin-top bg-text"
              style={
                reduced ? { transform: "scaleY(1)" } : { transform: "scaleY(0)" }
              }
            />
          </div>

          <div className="flex flex-col gap-14">
            {STEPS.map((step, i) => (
              <div
                key={step.title}
                data-step
                className={`grid grid-cols-[2rem_1fr] items-start gap-x-6${
                  reduced ? " step-active" : ""
                }`}
              >
                <span
                  className="node mx-auto mt-1 h-2 w-2 rounded-full"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-mono text-sm text-muted">
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <h3 className="mt-1 font-display text-3xl font-semibold">
                    {step.title}
                  </h3>
                  <p className="mt-2 max-w-2xl leading-relaxed text-muted">
                    {step.line}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
