"use client";
import { useEffect, useRef } from "react";
import { useIdleReady } from "@/components/motion/useIdleReady";
import { loadGsap } from "@/lib/gsap";

type Props = { children: React.ReactNode; delay?: number; className?: string };

export function Reveal({ children, delay = 0, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  // Every Reveal sits below the fold, so its animation setup contributes nothing
  // to the initial paint. Gate it behind idle AND load GSAP lazily so neither
  // the ScrollTrigger layout read nor the GSAP bundle touches the hydration/LCP
  // window. GSAP evaluates the current scroll position when it initialises, so
  // no flash occurs even if the user has already scrolled.
  const ready = useIdleReady();

  useEffect(() => {
    if (!ready || !ref.current) return;
    const el = ref.current;
    let cancelled = false;
    let ctx: { revert: () => void } | undefined;

    loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        const mm = gsap.matchMedia();
        mm.add("(prefers-reduced-motion: no-preference)", () => {
          gsap.fromTo(
            el,
            { opacity: 0, y: 24 },
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              ease: "power3.out",
              delay,
              scrollTrigger: { trigger: el, start: "top 85%", once: true },
            },
          );
        });
      }, el);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [ready, delay]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
