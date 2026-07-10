import Link from "next/link";
import { CONTACT_EMAIL, NAV_SECTIONS } from "@/lib/site";

const LINK_CLASS = "w-fit text-muted transition-colors hover:text-text";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-3">
          <div>
            <Link
              href="/"
              className="flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight"
            >
              <span
                className="block h-[10px] w-[10px] rounded-full bg-text"
                aria-hidden="true"
              />
              LAB MEGU
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
              Digital systems, automation and internal tools for real business
              operations.
            </p>
          </div>

          <nav
            className="flex flex-col gap-3 font-mono text-sm"
            aria-label="Footer sections"
          >
            {NAV_SECTIONS.map(({ label, id }) => (
              <a key={id} href={`#${id}`} className={LINK_CLASS}>
                {label.charAt(0) + label.slice(1).toLowerCase()}
              </a>
            ))}
          </nav>

          <nav
            className="flex flex-col gap-3 font-mono text-sm"
            aria-label="Footer links"
          >
            <a href={`mailto:${CONTACT_EMAIL}`} className={LINK_CLASS}>
              {CONTACT_EMAIL}
            </a>
            <a
              href="https://score.megu.my"
              target="_blank"
              rel="noopener"
              className={LINK_CLASS}
            >
              Score by Megu
            </a>
            <a
              href="https://ahmadafif.com"
              target="_blank"
              rel="noopener"
              className={LINK_CLASS}
            >
              ahmadafif.com
            </a>
            <a
              href="https://github.com/ahmadafif5321"
              target="_blank"
              rel="noopener"
              className={LINK_CLASS}
            >
              GitHub
            </a>
            <Link href="/privacy" className={LINK_CLASS}>
              Privacy
            </Link>
          </nav>
        </div>

        <div className="mt-16 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <p className="font-mono text-2xl text-muted md:text-4xl">
            Useful systems. Less noise.
          </p>
          <p className="font-mono text-xs text-muted">
            © {new Date().getFullYear()} Lab Megu
          </p>
        </div>
      </div>
    </footer>
  );
}
