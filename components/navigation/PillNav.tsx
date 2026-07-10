"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { loadGsap } from "@/lib/gsap";
import { useReducedMotion } from "@/components/motion/useReducedMotion";
import { NAV_SECTIONS } from "@/lib/site";

function FlowerLogo() {
  // Simple four-petal mark — original geometry, no borrowed branding.
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <circle cx="12" cy="5.5" r="4.5" />
      <circle cx="12" cy="18.5" r="4.5" />
      <circle cx="5.5" cy="12" r="4.5" />
      <circle cx="18.5" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="2.2" fill="#000" />
    </svg>
  );
}

export function PillNav() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const scrollToSection = useCallback(
    (id: string) => {
      const target = document.getElementById(id);
      if (!target) return;

      if (reduced) {
        target.scrollIntoView();
        return;
      }

      loadGsap().then(({ gsap }) => {
        const distance = Math.abs(target.getBoundingClientRect().top);
        // Scale duration with distance, capped so long jumps stay snappy.
        const duration = Math.min(1.6, 0.6 + distance / 4000);
        gsap.to(window, {
          scrollTo: { y: id === "home" ? 0 : target },
          duration,
          ease: "power3.inOut",
          overwrite: "auto",
        });
      });
    },
    [reduced],
  );

  const handleNavClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
      event.preventDefault();
      setMenuOpen(false);
      scrollToSection(id);
    },
    [scrollToSection],
  );

  // Track the active section for aria-current styling.
  useEffect(() => {
    const sections = NAV_SECTIONS.map(({ id }) =>
      document.getElementById(id),
    ).filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;

    const visibility = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visibility.set(entry.target.id, entry.intersectionRatio);
        }
        let best = "";
        let bestRatio = 0;
        for (const [id, ratio] of visibility) {
          if (ratio > bestRatio) {
            best = id;
            bestRatio = ratio;
          }
        }
        if (best) setActive(best);
      },
      { threshold: [0, 0.15, 0.3, 0.5] },
    );
    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Logo spin on hover / focus — accumulates so repeat hovers keep rotating.
  useEffect(() => {
    const logo = logoRef.current;
    if (!logo || reduced) return;
    let cancelled = false;

    const spin = () => {
      loadGsap().then(({ gsap }) => {
        if (cancelled) return;
        gsap.to(logo.firstElementChild, {
          rotation: "+=360",
          duration: 0.45,
          ease: "power2.out",
        });
      });
    };
    logo.addEventListener("mouseenter", spin);
    logo.addEventListener("focus", spin);
    return () => {
      cancelled = true;
      logo.removeEventListener("mouseenter", spin);
      logo.removeEventListener("focus", spin);
    };
  }, [reduced]);

  // Mobile menu: Escape + outside click close, focus restore.
  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      const targetNode = event.target as Node;
      if (
        !menuRef.current?.contains(targetNode) &&
        !menuButtonRef.current?.contains(targetNode)
      ) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [menuOpen]);

  return (
    <header className="fixed left-1/2 top-6 z-[100] -translate-x-1/2">
      <div className="flex items-center gap-2">
        <a
          ref={logoRef}
          href="#home"
          onClick={(e) => handleNavClick(e, "home")}
          aria-label="Lab Megu — back to top"
          className="nav-logo-enter flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-black text-text"
        >
          <span className="flex items-center justify-center">
            <FlowerLogo />
          </span>
        </a>

        {/* Desktop pills */}
        <nav
          aria-label="Primary"
          className="nav-pill-enter hidden items-center gap-1.5 rounded-full border border-white/15 bg-black/70 p-1.5 backdrop-blur-md md:flex"
        >
          {NAV_SECTIONS.map(({ label, id }) => {
            const isActive = active === id;
            return (
              <a
                key={id}
                href={`#${id}`}
                onClick={(e) => handleNavClick(e, id)}
                aria-current={isActive ? "true" : undefined}
                className={`group relative overflow-hidden rounded-full px-5 py-2 font-body text-[13px] font-medium uppercase tracking-[0.05em] transition-colors ${
                  isActive
                    ? "border border-white/30 bg-black text-text"
                    : "border border-transparent bg-[#f0f0f0] text-black"
                }`}
              >
                {!isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-1/2 h-2 w-2 -translate-x-1/2 translate-y-1/2 scale-0 rounded-full bg-black transition-transform duration-[400ms] ease-out group-hover:scale-[16] group-focus-visible:scale-[16] motion-reduce:transition-none"
                  />
                )}
                <span
                  className={`relative block transition-transform duration-[400ms] ease-out motion-reduce:transition-none ${
                    isActive
                      ? ""
                      : "group-hover:-translate-y-[160%] group-focus-visible:-translate-y-[160%]"
                  }`}
                >
                  {label}
                </span>
                {!isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 flex translate-y-[160%] items-center justify-center text-[#f0f0f0] transition-transform duration-[400ms] ease-out group-hover:translate-y-0 group-focus-visible:translate-y-0 motion-reduce:transition-none"
                  >
                    {label}
                  </span>
                )}
              </a>
            );
          })}
        </nav>

        {/* Mobile hamburger */}
        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className="nav-logo-enter flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-black md:hidden"
        >
          <span className="relative block h-4 w-5" aria-hidden="true">
            <span
              className={`absolute left-0 top-0.5 block h-px w-5 bg-text transition-transform duration-300 motion-reduce:transition-none ${
                menuOpen ? "translate-y-[7px] rotate-45" : ""
              }`}
            />
            <span
              className={`absolute bottom-0.5 left-0 block h-px w-5 bg-text transition-transform duration-300 motion-reduce:transition-none ${
                menuOpen ? "-translate-y-[7px] -rotate-45" : ""
              }`}
            />
          </span>
        </button>
      </div>

      {/* Mobile floating menu */}
      <div
        ref={menuRef}
        id="mobile-menu"
        hidden={!menuOpen}
        className="absolute right-0 top-full mt-3 w-56 rounded-3xl border border-white/15 bg-black/85 p-2 backdrop-blur-xl md:hidden"
      >
        <nav aria-label="Mobile" className="flex flex-col">
          {NAV_SECTIONS.map(({ label, id }) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={(e) => handleNavClick(e, id)}
              aria-current={active === id ? "true" : undefined}
              className={`flex min-h-11 items-center rounded-full px-5 font-body text-sm font-medium uppercase tracking-[0.05em] transition-colors ${
                active === id
                  ? "bg-[#f0f0f0] text-black"
                  : "text-text hover:bg-white/10"
              }`}
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
