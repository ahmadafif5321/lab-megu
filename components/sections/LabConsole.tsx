"use client";
import { useEffect, useRef, useState } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useReducedMotion } from "@/components/motion/useReducedMotion";
import { consoleScenarios, type ConsoleScenario } from "@/lib/console-scenarios";

type Phase = "idle" | "typing" | "processing" | "done";

type Request = { scenario: ConsoleScenario; run: number };

const TYPE_SPEED_MS = 30;
const PROCESSING_MS = 500;
const CARD_STAGGER_MS = 120;

const OUTPUT_FIELDS: { key: keyof ConsoleScenario; label: string }[] = [
  { key: "detectedProblem", label: "DETECTED PROBLEM" },
  { key: "possibleBuild", label: "POSSIBLE BUILD" },
  { key: "workflowShape", label: "WORKFLOW SHAPE" },
  { key: "firstMvp", label: "FIRST MVP" },
  { key: "nextStep", label: "NEXT STEP" },
];

const IDLE_PROMPT = "> pick a problem above to run the analysis";

export function LabConsole() {
  const reduced = useReducedMotion();
  const runCounter = useRef(0);
  const sectionRef = useRef<HTMLElement>(null);

  const [request, setRequest] = useState<Request | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [typedText, setTypedText] = useState("");
  const [visibleCount, setVisibleCount] = useState(0);

  const scenario = request?.scenario ?? null;

  useEffect(() => {
    if (!request) return;

    const fullLine = `> analyzing: "${request.scenario.chip}"`;
    const timeouts: ReturnType<typeof setTimeout>[] = [];
    let typeInterval: ReturnType<typeof setInterval> | null = null;

    setPhase("typing");
    setTypedText("");
    setVisibleCount(0);

    if (reduced) {
      setTypedText(fullLine);
      setPhase("done");
      setVisibleCount(OUTPUT_FIELDS.length);
      return;
    }

    let charIndex = 0;
    typeInterval = setInterval(() => {
      charIndex += 1;
      setTypedText(fullLine.slice(0, charIndex));

      if (charIndex >= fullLine.length) {
        if (typeInterval) clearInterval(typeInterval);
        typeInterval = null;
        setPhase("processing");

        const processingTimeout = setTimeout(() => {
          setPhase("done");
          for (let i = 0; i < OUTPUT_FIELDS.length; i++) {
            const cardTimeout = setTimeout(() => {
              setVisibleCount((count) => Math.max(count, i + 1));
            }, i * CARD_STAGGER_MS);
            timeouts.push(cardTimeout);
          }
        }, PROCESSING_MS);
        timeouts.push(processingTimeout);
      }
    }, TYPE_SPEED_MS);

    return () => {
      if (typeInterval) clearInterval(typeInterval);
      timeouts.forEach((t) => clearTimeout(t));
    };
  }, [request, reduced]);

  // Auto-run the first scenario once the console scrolls into view, so the
  // section demonstrates itself instead of sitting as an empty terminal.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setRequest((current) => {
          if (current) return current; // user already picked one
          runCounter.current += 1;
          return { scenario: consoleScenarios[0], run: runCounter.current };
        });
      },
      { threshold: 0.35 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  function handleSelect(next: ConsoleScenario) {
    // The typing effect resets phase/text/count whenever `request` changes;
    // the counter makes re-clicking the active chip produce a fresh request.
    runCounter.current += 1;
    setRequest({ scenario: next, run: runCounter.current });
  }

  function handleSubmit(current: ConsoleScenario) {
    const prefillText = `${current.chip} — ${current.detectedProblem}`;
    sessionStorage.setItem("labmegu-prefill", prefillText);
    window.location.hash = "contact";
    window.dispatchEvent(new CustomEvent("labmegu:prefill", { detail: prefillText }));
  }

  return (
    <section
      id="console"
      ref={sectionRef}
      aria-label="Lab Console"
      className="bg-bg-elevated py-20 md:py-32"
    >
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <SectionHeading
          index="02"
          label="LAB CONSOLE"
          title="How The Lab Thinks"
          sub="Pick a problem. Watch it become a system."
        />

        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
          {consoleScenarios.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => handleSelect(s)}
              className={`whitespace-nowrap rounded-full border px-4 py-2 font-mono text-xs transition-colors ${
                scenario?.id === s.id ? "border-white/70 text-text" : "border-line text-muted hover:border-white/50 hover:text-text"
              }`}
            >
              {s.chip}
            </button>
          ))}
        </div>

        <div className="max-w-4xl overflow-hidden rounded-2xl border border-line bg-bg-card">
          <div className="flex items-center gap-2 border-b border-line px-4 py-3">
            <span className="h-2 w-2 rounded-full bg-line" aria-hidden="true" />
            <span className="h-2 w-2 rounded-full bg-line" aria-hidden="true" />
            <span className="h-2 w-2 rounded-full bg-line" aria-hidden="true" />
            <span className="ml-2 font-mono text-xs text-muted">lab-console — simulation</span>
          </div>

          <div className="min-h-[320px] p-6 font-mono text-sm" aria-live="polite">
            {phase === "idle" && (
              <p className="text-muted">
                <span className="sr-only">Pick a problem above to run the analysis.</span>
                <span aria-hidden="true">
                  {IDLE_PROMPT}
                  <span className="cursor-blink motion-reduce:animate-none">_</span>
                </span>
              </p>
            )}

            {phase !== "idle" && scenario && (
              <div className="space-y-6">
                <p aria-hidden="true" className="text-text">
                  {phase === "typing" ? typedText : `> analyzing: "${scenario.chip}"`}
                  {phase === "typing" && (
                    <span className="cursor-blink motion-reduce:animate-none">_</span>
                  )}
                </p>
                <span className="sr-only">{`Analyzing: ${scenario.chip}`}</span>

                {phase === "processing" && (
                  <p className="text-muted animate-pulse motion-reduce:animate-none" aria-hidden="true">
                    &gt; processing_
                  </p>
                )}

                {phase === "done" && (
                  <>
                    <div className="flex flex-col gap-5">
                      {OUTPUT_FIELDS.map((field, i) => (
                        <div
                          key={field.key}
                          className={`transition-opacity duration-300 motion-reduce:transition-none ${
                            i < visibleCount ? "opacity-100" : "opacity-0"
                          }`}
                        >
                          <p className="text-[10px] tracking-widest text-text/50">{field.label}</p>
                          <p className="mt-1 font-body text-sm text-text">{scenario[field.key]}</p>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSubmit(scenario)}
                      className="rounded-full bg-[#f0f0f0] px-6 py-3 font-mono text-sm text-black transition-opacity hover:opacity-85"
                    >
                      Send this problem to Lab Megu
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        <p className="mt-4 font-mono text-xs text-muted">
          Simulated analysis — the real one happens when you submit.
        </p>
      </div>
    </section>
  );
}
