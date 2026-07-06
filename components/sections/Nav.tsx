"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/components/motion/useReducedMotion";
import { loadGsap } from "@/lib/gsap";

const NAV_LINKS = [
  { label: "What We Build", href: "#builds" },
  { label: "Problems", href: "#problems" },
  { label: "Process", href: "#process" },
  { label: "Work", href: "#work" },
];

function Wordmark({ onClick }: { onClick?: () => void }) {
  return (
    <a
      href="#hero"
      onClick={onClick}
      className="flex items-center gap-2.5 font-display font-semibold tracking-tight text-lg"
    >
      <span className="block h-[10px] w-[10px] bg-accent" aria-hidden="true" />
      LAB MEGU
    </a>
  );
}

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const overlayLinksRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    if (!open || reduced || !overlayLinksRef.current) return;
    const links = overlayLinksRef.current.querySelectorAll("a");
    let cancelled = false;
    loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      gsap.fromTo(
        links,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.5, ease: "power3.out", stagger: 0.08 },
      );
    });
    return () => {
      cancelled = true;
    };
  }, [open, reduced]);

  const closeMenu = () => setOpen(false);

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors ${
        scrolled
          ? "bg-bg/80 backdrop-blur border-line"
          : "bg-transparent border-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Wordmark />

        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-mono text-sm text-muted transition-colors hover:text-text"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#submit"
            className="rounded-full bg-accent px-5 py-2 font-medium text-bg transition-[filter] hover:brightness-110"
          >
            Submit Problem
          </a>
        </nav>

        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          className="flex h-10 w-10 items-center justify-center md:hidden"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 22 22"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          >
            <line x1="2" y1="7" x2="20" y2="7" />
            <line x1="2" y1="15" x2="20" y2="15" />
          </svg>
        </button>
      </div>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-50 flex flex-col bg-bg md:hidden"
        >
          <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
            <Wordmark onClick={closeMenu} />
            <button
              type="button"
              onClick={closeMenu}
              aria-label="Close menu"
              className="flex h-10 w-10 items-center justify-center"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 22 22"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              >
                <line x1="3" y1="3" x2="19" y2="19" />
                <line x1="19" y1="3" x2="3" y2="19" />
              </svg>
            </button>
          </div>

          <div
            ref={overlayLinksRef}
            className="flex flex-1 flex-col items-start justify-center gap-6 px-8"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className="font-display text-4xl text-text"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#submit"
              onClick={closeMenu}
              className="mt-4 rounded-full bg-accent px-6 py-3 font-medium text-bg"
            >
              Submit Problem
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
