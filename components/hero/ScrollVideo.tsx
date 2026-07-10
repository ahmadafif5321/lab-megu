"use client";

import {
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { loadGsap } from "@/lib/gsap";
import { useReducedMotion } from "@/components/motion/useReducedMotion";

type Props = {
  src: string;
  heroRef: RefObject<HTMLElement | null>;
};

const LERP = 0.08;
const SEEK_EPSILON = 0.01;
/** Reveal the page even if the video never becomes playable. */
const LOAD_TIMEOUT_MS = 8000;
/** Frame shown as the static fallback under prefers-reduced-motion. */
const STATIC_FRAME_RATIO = 0.2;

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

/**
 * Scroll-scrubbed background video. The video never plays — a rAF loop lerps
 * `currentTime` toward a target derived from hero-relative scroll progress.
 * The loop only runs while the hero intersects the viewport and the tab is
 * visible; on failure the black background + typography carry the hero.
 */
export function ScrollVideo({ src, heroRef }: Props) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );
  const reduced = useReducedMotion();

  // Loading / failure lifecycle.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let settled = false;
    const settle = (next: "ready" | "failed") => {
      if (settled) return;
      settled = true;
      setStatus(next);
    };

    const onCanPlay = () => settle("ready");
    const onError = () => settle("failed");
    const timeoutId = setTimeout(() => {
      settle(video.readyState >= 2 ? "ready" : "failed");
    }, LOAD_TIMEOUT_MS);

    if (video.readyState >= 3) {
      settle("ready");
    } else {
      video.addEventListener("canplay", onCanPlay);
      video.addEventListener("error", onError);
    }

    // preload="metadata" keeps the initial hit light; once we know we'll be
    // scrubbing, ask the browser for the full range.
    video.preload = "auto";
    video.load();

    return () => {
      clearTimeout(timeoutId);
      video.removeEventListener("canplay", onCanPlay);
      video.removeEventListener("error", onError);
    };
  }, [src]);

  // Reduced motion: hold a single static frame, no loop.
  useEffect(() => {
    if (!reduced) return;
    const video = videoRef.current;
    if (!video) return;

    const setFrame = () => {
      const duration = video.duration;
      if (Number.isFinite(duration) && duration > 0) {
        video.currentTime = duration * STATIC_FRAME_RATIO;
      }
    };
    if (video.readyState >= 1) {
      setFrame();
      return;
    }
    video.addEventListener("loadedmetadata", setFrame, { once: true });
    return () => video.removeEventListener("loadedmetadata", setFrame);
  }, [reduced]);

  // Scrub loop, gated on hero visibility + tab visibility.
  useEffect(() => {
    if (reduced) return;
    const video = videoRef.current;
    const hero = heroRef.current;
    if (!video || !hero) return;

    let rafId = 0;
    let running = false;
    let heroActive = true;
    let smoothTime = 0;
    let heroTop = 0;
    let heroDistance = 1;

    const measure = () => {
      heroTop = hero.offsetTop;
      heroDistance = Math.max(hero.offsetHeight - window.innerHeight, 1);
    };
    measure();

    const tick = () => {
      if (!running) return;
      rafId = requestAnimationFrame(tick);

      const duration = video.duration;
      if (!Number.isFinite(duration) || duration <= 0) return;

      const progress = clamp01((window.scrollY - heroTop) / heroDistance);
      const targetTime = progress * Math.max(duration - 0.05, 0);
      smoothTime += (targetTime - smoothTime) * LERP;

      if (
        !video.seeking &&
        Math.abs(video.currentTime - smoothTime) > SEEK_EPSILON
      ) {
        video.currentTime = smoothTime;
      }
    };

    const syncRunning = () => {
      const shouldRun = heroActive && !document.hidden;
      if (shouldRun && !running) {
        running = true;
        smoothTime = video.currentTime || 0;
        rafId = requestAnimationFrame(tick);
      } else if (!shouldRun && running) {
        running = false;
        cancelAnimationFrame(rafId);
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      heroActive = entry.isIntersecting;
      syncRunning();
    });
    observer.observe(hero);

    const onVisibility = () => syncRunning();
    document.addEventListener("visibilitychange", onVisibility);

    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(measure, 150);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);

    syncRunning();

    return () => {
      running = false;
      cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      clearTimeout(resizeTimer);
    };
  }, [reduced, heroRef]);

  // Desktop-only pointer parallax on the wrapper (±20px, gsap.quickTo).
  useEffect(() => {
    if (reduced) return;
    const wrapper = wrapperRef.current;
    const hero = heroRef.current;
    if (!wrapper || !hero) return;

    const mq = window.matchMedia("(min-width: 768px) and (pointer: fine)");
    if (!mq.matches) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      const xTo = gsap.quickTo(wrapper, "x", {
        duration: 1.2,
        ease: "power3.out",
      });
      const yTo = gsap.quickTo(wrapper, "y", {
        duration: 1.2,
        ease: "power3.out",
      });

      const onPointerMove = (event: PointerEvent) => {
        // Only while the sticky hero viewport is on screen.
        const rect = hero.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;
        const nx = event.clientX / window.innerWidth - 0.5;
        const ny = event.clientY / window.innerHeight - 0.5;
        xTo(nx * 40);
        yTo(ny * 40);
      };
      const reset = () => {
        xTo(0);
        yTo(0);
      };

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", reset);
      cleanup = () => {
        window.removeEventListener("pointermove", onPointerMove);
        document.documentElement.removeEventListener("pointerleave", reset);
        gsap.set(wrapper, { x: 0, y: 0 });
      };
    });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [reduced, heroRef]);

  return (
    <div className="absolute inset-0 z-0 overflow-hidden bg-black">
      {status !== "failed" && (
        <div
          ref={wrapperRef}
          className="h-full w-full scale-[1.03] will-change-transform"
        >
          <video
            ref={videoRef}
            src={src}
            muted
            playsInline
            preload="metadata"
            aria-hidden="true"
            tabIndex={-1}
            className="h-full w-full scale-[1.18] object-cover md:scale-[1.12]"
          />
        </div>
      )}

      {/* Soft scrim so white typography stays readable over bright frames. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/10 to-black/55"
      />

      {/* Loading overlay */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-black transition-opacity duration-700 ${
          status === "loading" ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <p className="font-display text-lg font-semibold tracking-[0.3em]">
          LAB MEGU
        </p>
        <p className="font-mono text-xs tracking-[0.2em] text-muted">
          PREPARING EXPERIENCE
        </p>
        <span className="mt-2 block h-px w-24 overflow-hidden bg-white/15">
          <span className="block h-full w-1/3 animate-pulse bg-white/70 motion-reduce:animate-none" />
        </span>
      </div>
    </div>
  );
}
