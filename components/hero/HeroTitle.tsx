"use client";

import { Fragment, useEffect, useRef, type RefObject } from "react";
import { loadGsap } from "@/lib/gsap";

const LINES = ["MESSY IN", "SYSTEMS OUT"];
const ACCESSIBLE_TEXT = "Messy in. Systems out.";

type Props = { heroRef: RefObject<HTMLElement | null> };

/**
 * Oversized hero typography, split into characters that fall away as the
 * user scrolls through the cinematic runway. Screen readers get the plain
 * sentence via aria-label; the split spans are decorative.
 */
export function HeroTitle({ heroRef }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const hero = heroRef.current;
    if (!root || !hero) return;

    let cancelled = false;
    let ctx: { revert: () => void } | undefined;

    loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        const mm = gsap.matchMedia();
        mm.add("(prefers-reduced-motion: no-preference)", () => {
          gsap.fromTo(
            root.querySelectorAll(".char"),
            {
              opacity: 1,
              yPercent: 0,
              scaleY: 1,
              scaleX: 1,
              transformOrigin: "50% 0%",
            },
            {
              opacity: 0,
              yPercent: 220,
              scaleY: 1.18,
              scaleX: 0.92,
              duration: 1,
              stagger: 0.025,
              ease: "power2.inOut",
              scrollTrigger: {
                trigger: hero,
                start: "top top",
                end: "+=550",
                scrub: 1.2,
              },
            },
          );
        });
      }, root);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [heroRef]);

  return (
    <div
      ref={rootRef}
      className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end p-4 md:p-8"
    >
      <h1
        aria-label={ACCESSIBLE_TEXT}
        className="font-display text-[clamp(3.25rem,12vw,220px)] font-semibold uppercase leading-[0.84] tracking-normal"
      >
        <span aria-hidden="true" className="block">
          {LINES.map((line) => (
            <span key={line} className="block">
              {line.split(" ").map((word, wordIndex) => (
                <Fragment key={`${word}-${wordIndex}`}>
                  {/* Breaking space OUTSIDE the word span — if a word wraps,
                      it starts flush left instead of carrying an indent. */}
                  {wordIndex > 0 && " "}
                  <span className="inline-block whitespace-nowrap">
                    {word.split("").map((char, charIndex) => (
                      <span
                        key={charIndex}
                        className="char inline-block will-change-transform"
                      >
                        {char}
                      </span>
                    ))}
                  </span>
                </Fragment>
              ))}
            </span>
          ))}
        </span>
      </h1>
    </div>
  );
}
