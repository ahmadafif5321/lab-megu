"use client";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { submissionSchema } from "@/lib/validation";
import { loadGsap } from "@/lib/gsap";
import { submitProblem } from "@/app/actions/submit-problem";
import { SectionHeader } from "@/components/SectionHeader";
import { useReducedMotion } from "@/components/motion/useReducedMotion";

const FIELD_CLASS =
  "bg-bg-card border border-line rounded-xl px-4 py-3 focus:border-accent focus:outline-none transition-colors w-full";
const LABEL_CLASS = "block font-mono text-xs text-muted mb-2";
const MAGNETIC_RANGE = 24;

export function SubmitProblem() {
  const reduced = useReducedMotion();
  const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "hello@megu.my";

  const [startedAt, setStartedAt] = useState(0);
  const [state, formAction, pending] = useActionState(submitProblem, { status: "idle" as const });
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

  useEffect(() => {
    const now = Date.now();
    setStartedAt(now);
    setValue("startedAt", now);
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
    fd.set("startedAt", String(startedAt));
    startTransition(() => {
      formAction(fd);
    });
  }

  if (state.status === "success") {
    return (
      <section id="submit" aria-label="Submit a problem" className="glow-field py-20 md:py-32">
        <div className="mx-auto max-w-3xl px-6 sm:px-8">
          <SectionHeader
            index="08"
            label="SUBMIT"
            title="Tell us what's messy. We'll help shape the system."
            sub="You don't need to explain it perfectly. Describe what is slow, manual, confusing, repeated, or broken."
          />
          <div className="rounded-2xl border border-line bg-bg-card p-8" aria-live="polite">
            <p className="text-lg text-text">
              Problem received. Lab Megu will review it and reply by email.
            </p>
            <p className="mt-4 text-muted">
              Prefer email? Contact{" "}
              <a
                href={`mailto:${contactEmail}`}
                className="text-accent underline-offset-4 hover:underline"
              >
                {contactEmail}
              </a>
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="submit" aria-label="Submit a problem" className="glow-field py-20 md:py-32">
      <div className="mx-auto max-w-3xl px-6 sm:px-8">
        <SectionHeader
          index="08"
          label="SUBMIT"
          title="Tell us what's messy. We'll help shape the system."
          sub="You don't need to explain it perfectly. Describe what is slow, manual, confusing, repeated, or broken."
        />

        <form onSubmit={handleSubmit(onValid)} noValidate className="space-y-6">
          <input type="hidden" {...register("startedAt")} />

          <div className="sr-only" aria-hidden="true">
            <label htmlFor="website">Leave this field blank</label>
            <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
          </div>

          <div>
            <label htmlFor="name" className={LABEL_CLASS}>
              Name *
            </label>
            <input id="name" className={FIELD_CLASS} {...register("name")} />
            {errors.name && <p className="mt-1 text-xs text-accent">{errors.name.message}</p>}
          </div>

          <div>
            <label htmlFor="email" className={LABEL_CLASS}>
              Email *
            </label>
            <input id="email" type="email" className={FIELD_CLASS} {...register("email")} />
            {errors.email && <p className="mt-1 text-xs text-accent">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="company" className={LABEL_CLASS}>
              Company or project name
            </label>
            <input id="company" className={FIELD_CLASS} {...register("company")} />
            {errors.company && <p className="mt-1 text-xs text-accent">{errors.company.message}</p>}
          </div>

          <div>
            <label htmlFor="problem" className={LABEL_CLASS}>
              What problem do you want to fix? *
            </label>
            <textarea id="problem" rows={5} className={FIELD_CLASS} {...register("problem")} />
            {errors.problem && <p className="mt-1 text-xs text-accent">{errors.problem.message}</p>}
          </div>

          <div>
            <label htmlFor="currentTools" className={LABEL_CLASS}>
              What are you using now?
            </label>
            <input id="currentTools" className={FIELD_CLASS} {...register("currentTools")} />
            {errors.currentTools && (
              <p className="mt-1 text-xs text-accent">{errors.currentTools.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="desiredOutcome" className={LABEL_CLASS}>
              What should the system achieve?
            </label>
            <input id="desiredOutcome" className={FIELD_CLASS} {...register("desiredOutcome")} />
            {errors.desiredOutcome && (
              <p className="mt-1 text-xs text-accent">{errors.desiredOutcome.message}</p>
            )}
          </div>

          {state.status === "error" && state.message && (
            <p role="alert" className="text-xs text-accent">
              {state.message}
            </p>
          )}

          <button
            ref={buttonRef}
            type="submit"
            disabled={pending}
            className="rounded-full bg-accent px-8 py-4 font-mono text-sm text-bg transition-colors hover:bg-accent/90 disabled:opacity-60"
          >
            {pending ? "Submitting…" : "Submit Problem"}
          </button>
        </form>
      </div>
    </section>
  );
}
