"use client";
import {
  useActionState,
  useEffect,
  useRef,
  useTransition,
} from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { submissionSchema } from "@/lib/validation";
import { loadGsap } from "@/lib/gsap";
import { submitProblem } from "@/app/actions/submit-problem";
import { useReducedMotion } from "@/components/motion/useReducedMotion";
import { CONTACT_EMAIL, WHATSAPP_URL } from "@/lib/site";

const FIELD_CLASS =
  "w-full rounded-xl border border-line bg-white/[0.03] px-4 py-3 transition-colors focus:border-white/50 focus:outline-none";
const LABEL_CLASS = "mb-2 block font-mono text-xs text-muted";
const MAGNETIC_RANGE = 24;

function ContactIntro() {
  return (
    <div>
      <p className="mb-6 font-mono text-xs tracking-[0.2em] text-muted">
        06 / CONTACT
      </p>
      <h2 className="max-w-xl font-serif text-4xl leading-[1.08] tracking-tight md:text-5xl lg:text-6xl">
        Have a system that <em className="italic">should</em> work better?
        <br />
        Let&rsquo;s make it <em className="italic">clear, useful and real</em>.
      </h2>
      <p className="mt-6 max-w-md leading-relaxed text-muted">
        You don&rsquo;t need to explain it perfectly. Describe what feels slow,
        manual, confusing, repeated or broken — we&rsquo;ll help shape the
        system.
      </p>

      <div className="mt-10 flex flex-col gap-3 font-mono text-sm">
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="w-fit text-text/80 underline-offset-4 hover:underline"
        >
          {CONTACT_EMAIL}
        </a>
        {WHATSAPP_URL && (
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener"
            className="w-fit text-text/80 underline-offset-4 hover:underline"
          >
            WhatsApp
          </a>
        )}
      </div>
    </div>
  );
}

export function ContactSection() {
  const reduced = useReducedMotion();

  const [state, formAction, pending] = useActionState(submitProblem, {
    status: "idle" as const,
  });
  const [, startTransition] = useTransition();
  const buttonRef = useRef<HTMLButtonElement>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(submissionSchema),
    defaultValues: {
      name: "",
      email: "",
      company: "",
      problem: "",
      currentTools: "",
      desiredOutcome: "",
      website: "",
      startedAt: 0,
    },
  });

  // Stamp mount time into the form; the server rejects submissions filled
  // faster than a human plausibly could.
  useEffect(() => {
    setValue("startedAt", Date.now());
  }, [setValue]);

  useEffect(() => {
    const prefill = sessionStorage.getItem("labmegu-prefill");
    if (prefill) {
      sessionStorage.removeItem("labmegu-prefill");
      setValue("problem", prefill);
    }
  }, [setValue]);

  useEffect(() => {
    function handlePrefill(e: Event) {
      const detail = (e as CustomEvent<string>).detail;
      if (detail) {
        setValue("problem", detail, { shouldValidate: false });
      }
    }
    window.addEventListener("labmegu:prefill", handlePrefill);
    return () => window.removeEventListener("labmegu:prefill", handlePrefill);
  }, [setValue]);

  // Magnetic submit button — desktop fine pointers only.
  useEffect(() => {
    const button = buttonRef.current;
    if (reduced || !button) return;
    if (!window.matchMedia("(pointer:fine)").matches) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      const xTo = gsap.quickTo(button, "x", { duration: 0.3, ease: "power3.out" });
      const yTo = gsap.quickTo(button, "y", { duration: 0.3, ease: "power3.out" });

      function handlePointerMove(e: PointerEvent) {
        const rect = button!.getBoundingClientRect();
        const relX = e.clientX - (rect.left + rect.width / 2);
        const relY = e.clientY - (rect.top + rect.height / 2);
        if (Math.hypot(relX, relY) > MAGNETIC_RANGE) {
          xTo(0);
          yTo(0);
          return;
        }
        xTo(relX * 0.4);
        yTo(relY * 0.4);
      }

      function handlePointerLeave() {
        xTo(0);
        yTo(0);
      }

      button.addEventListener("pointermove", handlePointerMove);
      button.addEventListener("pointerleave", handlePointerLeave);
      cleanup = () => {
        button.removeEventListener("pointermove", handlePointerMove);
        button.removeEventListener("pointerleave", handlePointerLeave);
      };
    });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [reduced]);

  function onValid(values: { [key: string]: unknown }) {
    const fd = new FormData();
    fd.set("name", String(values.name ?? ""));
    fd.set("email", String(values.email ?? ""));
    fd.set("company", String(values.company ?? ""));
    fd.set("problem", String(values.problem ?? ""));
    fd.set("currentTools", String(values.currentTools ?? ""));
    fd.set("desiredOutcome", String(values.desiredOutcome ?? ""));
    fd.set("website", String(values.website ?? ""));
    fd.set("startedAt", String(values.startedAt ?? 0));
    startTransition(() => {
      formAction(fd);
    });
  }

  return (
    <section
      id="contact"
      aria-label="Start a project"
      className="border-t border-line bg-bg-elevated py-24 md:py-36"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-16 px-6 sm:px-8 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <ContactIntro />

        {state.status === "success" ? (
          <div
            className="self-start rounded-2xl border border-line p-8"
            aria-live="polite"
          >
            <p className="text-lg text-text">
              Problem received. Lab Megu will review it and reply by email.
            </p>
            <p className="mt-4 text-muted">
              Prefer email? Contact{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="text-text underline-offset-4 hover:underline"
              >
                {CONTACT_EMAIL}
              </a>
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onValid)} noValidate className="space-y-6">
            <input type="hidden" {...register("startedAt")} />

            <div className="sr-only" aria-hidden="true">
              <label htmlFor="website">Leave this field blank</label>
              <input
                id="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                {...register("website")}
              />
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className={LABEL_CLASS}>
                  Name *
                </label>
                <input id="name" className={FIELD_CLASS} {...register("name")} />
                {errors.name && (
                  <p className="mt-1 text-xs text-text/80">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="email" className={LABEL_CLASS}>
                  Email *
                </label>
                <input
                  id="email"
                  type="email"
                  className={FIELD_CLASS}
                  {...register("email")}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-text/80">{errors.email.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="company" className={LABEL_CLASS}>
                Company or project name
              </label>
              <input id="company" className={FIELD_CLASS} {...register("company")} />
              {errors.company && (
                <p className="mt-1 text-xs text-text/80">{errors.company.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="problem" className={LABEL_CLASS}>
                What problem do you want to fix? *
              </label>
              <textarea
                id="problem"
                rows={5}
                className={FIELD_CLASS}
                {...register("problem")}
              />
              {errors.problem && (
                <p className="mt-1 text-xs text-text/80">{errors.problem.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="currentTools" className={LABEL_CLASS}>
                What are you using now?
              </label>
              <input
                id="currentTools"
                className={FIELD_CLASS}
                {...register("currentTools")}
              />
              {errors.currentTools && (
                <p className="mt-1 text-xs text-text/80">
                  {errors.currentTools.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="desiredOutcome" className={LABEL_CLASS}>
                What should the system achieve?
              </label>
              <input
                id="desiredOutcome"
                className={FIELD_CLASS}
                {...register("desiredOutcome")}
              />
              {errors.desiredOutcome && (
                <p className="mt-1 text-xs text-text/80">
                  {errors.desiredOutcome.message}
                </p>
              )}
            </div>

            {state.status === "error" && state.message && (
              <p role="alert" className="text-xs text-text/80">
                {state.message}
              </p>
            )}

            <button
              ref={buttonRef}
              type="submit"
              disabled={pending}
              className="rounded-full bg-[#f0f0f0] px-8 py-4 text-sm font-medium text-black transition-opacity hover:opacity-85 disabled:opacity-60"
            >
              {pending ? "Submitting…" : "Start A Project"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
