import Link from "next/link";

const LINK_CLASS = "w-fit text-muted transition-colors hover:text-text";

export function Footer() {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "hello@megu.my";

  return (
    <footer className="border-t border-line">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-3">
          <div>
            <Link
              href="/"
              className="flex items-center gap-2.5 font-display font-semibold tracking-tight text-lg"
            >
              <span className="block h-[10px] w-[10px] bg-accent" aria-hidden="true" />
              LAB MEGU
            </Link>
            <p className="mt-4 max-w-xs text-sm text-muted">
              Practical AI, automation, and systems for SMEs.
            </p>
          </div>

          <nav className="flex flex-col gap-3 font-mono text-sm" aria-label="Footer">
            <Link href="/" className={LINK_CLASS}>
              lab.megu.my
            </Link>
            <a href={`mailto:${email}`} className={LINK_CLASS}>
              {email}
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

          <div className="hidden md:block" aria-hidden="true" />
        </div>

        <p className="mt-16 font-mono text-2xl text-muted md:text-4xl">
          Useful systems. Less noise.
        </p>
      </div>
    </footer>
  );
}
