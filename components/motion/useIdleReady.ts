"use client";
import { useEffect, useState } from "react";

/**
 * Returns `false` during the initial load / interaction window, then flips to
 * `true` once the browser is idle (after the `load` event + requestIdleCallback,
 * with a guaranteed timeout fallback).
 *
 * Used to defer non-critical hydration work — the 3D hero canvas and the
 * below-the-fold scroll animations — out of Lighthouse's TBT and LCP window.
 * Because the gated work is either an off-screen canvas (SSR SVG fallback holds
 * the identical slot) or below-fold reveal animations (GSAP evaluates the
 * current scroll position when it finally initialises), there is no visible
 * flash and no layout shift.
 */
export function useIdleReady(timeout = 2000): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let idleId: number | undefined;
    let fallbackId: ReturnType<typeof setTimeout> | undefined;

    const schedule = () => {
      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(() => setReady(true), { timeout });
      } else {
        fallbackId = setTimeout(() => setReady(true), 200);
      }
    };

    if (document.readyState === "complete") {
      schedule();
    } else {
      window.addEventListener("load", schedule, { once: true });
    }

    return () => {
      window.removeEventListener("load", schedule);
      if (idleId !== undefined && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (fallbackId) clearTimeout(fallbackId);
    };
  }, [timeout]);

  return ready;
}
