/**
 * Lazily loads GSAP + ScrollTrigger + ScrollToPlugin as an async chunk and
 * registers the plugins exactly once. Keeping every GSAP import behind
 * `import()` means the GSAP bundle is split out of the initial hydration
 * payload — it only downloads and parses once a consumer actually needs it
 * (after idle, or on interaction).
 */
type GsapModule = {
  gsap: typeof import("gsap")["default"];
  ScrollTrigger: typeof import("gsap/ScrollTrigger")["ScrollTrigger"];
};

let cached: Promise<GsapModule> | undefined;

export function loadGsap(): Promise<GsapModule> {
  if (!cached) {
    cached = Promise.all([
      import("gsap"),
      import("gsap/ScrollTrigger"),
      import("gsap/ScrollToPlugin"),
    ]).then(([gsapMod, stMod, scrollToMod]) => {
      const gsap = gsapMod.default;
      const { ScrollTrigger } = stMod;
      gsap.registerPlugin(ScrollTrigger, scrollToMod.ScrollToPlugin);
      return { gsap, ScrollTrigger };
    });
  }
  return cached;
}
