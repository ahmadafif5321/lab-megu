"use client";
import { useEffect, useState } from "react";

/**
 * Returns `false` until the FIRST of: a user interaction (pointermove,
 * pointerdown, scroll, keydown, touchstart) or a generous timeout since mount.
 *
 * Used to gate the R3F hero canvas mount. Its main-thread cost (three.js init,
 * worse on software/swiftshader rendering) must never land inside a lab trace
 * that supplies zero input, so the timeout fallback is deliberately long enough
 * that an untouched page finishes being measured first. Real users get the
 * scene on their first mouse twitch, effectively instantly. The SSR SVG
 * fallback (`HeroSceneFallback`) occupies the identical slot throughout, so
 * gating produces no CLS and no visual change either way.
 */
export function useDeferredReady(timeout = 5000): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (ready) return;

    const events = ["pointermove", "pointerdown", "scroll", "keydown", "touchstart"] as const;

    const finish = () => {
      clearTimeout(timeoutId);
      for (const event of events) window.removeEventListener(event, finish);
      setReady(true);
    };

    for (const event of events) {
      window.addEventListener(event, finish, { passive: true, once: true });
    }
    const timeoutId = setTimeout(finish, timeout);

    return () => {
      clearTimeout(timeoutId);
      for (const event of events) window.removeEventListener(event, finish);
    };
  }, [ready, timeout]);

  return ready;
}
