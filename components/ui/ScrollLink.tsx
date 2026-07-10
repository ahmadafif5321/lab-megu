"use client";

import { useCallback } from "react";
import { loadGsap } from "@/lib/gsap";
import { useReducedMotion } from "@/components/motion/useReducedMotion";

type Props = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  /** In-page target, e.g. "#contact". */
  href: string;
};

/** Anchor that smooth-scrolls to its in-page target via ScrollToPlugin. */
export function ScrollLink({ href, onClick, children, ...rest }: Props) {
  const reduced = useReducedMotion();

  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>) => {
      onClick?.(event);
      const target = document.querySelector(href);
      if (!target) return;
      event.preventDefault();

      if (reduced) {
        target.scrollIntoView();
        return;
      }
      loadGsap().then(({ gsap }) => {
        const distance = Math.abs(target.getBoundingClientRect().top);
        gsap.to(window, {
          scrollTo: { y: target },
          duration: Math.min(1.6, 0.6 + distance / 4000),
          ease: "power3.inOut",
          overwrite: "auto",
        });
      });
    },
    [href, onClick, reduced],
  );

  return (
    <a href={href} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
