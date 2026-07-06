// GSAP + ScrollTrigger are now loaded lazily via `lib/gsap.ts` at each call
// site, so this provider no longer pulls the GSAP bundle into the root client
// chunk. It remains a passthrough to keep the layout structure stable.
export function GsapProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
