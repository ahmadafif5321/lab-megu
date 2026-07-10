/**
 * Site-wide constants. Contact URLs are env-driven so nothing fake ships:
 * NEXT_PUBLIC_* values are inlined at build time (see docs note in repo).
 */
export const HERO_VIDEO_SRC =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260703_055342_32b0f5da-a9f6-4e7b-82b2-891b700fa6d9.mp4";

export const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "hello@megu.my";

/** Optional — rendered only when set, e.g. "https://wa.me/60XXXXXXXXX". */
export const WHATSAPP_URL = process.env.NEXT_PUBLIC_WHATSAPP_URL ?? "";

export const NAV_SECTIONS = [
  { label: "HOME", id: "home" },
  { label: "ABOUT", id: "about" },
  { label: "SERVICES", id: "services" },
  { label: "WORK", id: "work" },
  { label: "CONTACT", id: "contact" },
] as const;
