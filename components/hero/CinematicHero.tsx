"use client";

import { useRef } from "react";
import { HERO_VIDEO_SRC } from "@/lib/site";
import { ScrollVideo } from "./ScrollVideo";
import { HeroTitle } from "./HeroTitle";
import { HeroSupportCopy } from "./HeroSupportCopy";
import { GlassAboutPanel } from "./GlassAboutPanel";

/**
 * The cinematic chapter of the page: a scroll runway (190–260vh) with a sticky
 * full-viewport layer holding the scrubbed video + oversized typography, and a
 * glass "about" panel that rises out of the video at the runway's end.
 *
 * `overflow: clip` (not hidden) keeps the sticky layer working while clipping
 * the panel's off-screen start position.
 */
export function CinematicHero() {
  const heroRef = useRef<HTMLElement>(null);

  return (
    <section
      id="home"
      ref={heroRef}
      aria-label="Lab Megu introduction"
      className="relative h-[190vh] bg-black md:h-[220vh] lg:h-[260vh]"
      style={{ overflow: "clip" }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <ScrollVideo src={HERO_VIDEO_SRC} heroRef={heroRef} />
        <HeroSupportCopy />
        <HeroTitle heroRef={heroRef} />
      </div>

      <GlassAboutPanel heroRef={heroRef} />
    </section>
  );
}
