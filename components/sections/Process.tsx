"use client";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { SectionHeader } from "@/components/SectionHeader";
import { useReducedMotion } from "@/components/motion/useReducedMotion";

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

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "#process-bar",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: stepsRef.current,
              start: "top 60%",
              end: "bottom 60%",
              scrub: 0.5,
            },
          }
        );

        gsap.utils.toArray<HTMLElement>("[data-step]").forEach((el) => {
          ScrollTrigger.create({
            trigger: el,
            start: "top 65%",
            toggleClass: { targets: el, className: "step-active" },
          });
        });
      });

      return () => mm.revert();
    },
    { scope }
  );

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
