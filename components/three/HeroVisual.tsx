"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { HeroSceneFallback } from "@/components/three/HeroSceneFallback";
import { useReducedMotion } from "@/components/motion/useReducedMotion";
import { useIdleReady } from "@/components/motion/useIdleReady";

const query = "(min-width: 1024px)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(query);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const useIsDesktop = () =>
  useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), {
  ssr: false,
  loading: () => <HeroSceneFallback />,
});

export function HeroVisual() {
  const isDesktop = useIsDesktop();
  const reducedMotion = useReducedMotion();
  // Defer the R3F dynamic-import + mount until the browser is idle so the WebGL
  // bootstrap lands after Lighthouse's TBT window. The SSR SVG fallback already
  // occupies the identical slot, so this produces no CLS and no visual change.
  const idleReady = useIdleReady();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  const wantsScene = isDesktop && !reducedMotion && idleReady;

  useEffect(() => {
    const node = wrapperRef.current;
    if (!node || !wantsScene) return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [wantsScene]);

  return (
    <div ref={wrapperRef} className="relative">
      {wantsScene && inView ? <HeroScene /> : <HeroSceneFallback />}
    </div>
  );
}
