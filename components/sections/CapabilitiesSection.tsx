import { Reveal } from "@/components/motion/Reveal";

const TOOLS = [
  "Next.js",
  "React",
  "TypeScript",
  "Tailwind CSS",
  "Node.js",
  "Python",
  "SQLite",
  "PostgreSQL",
  "Whisper",
  "Telegram Bot API",
  "Automation APIs",
  "Cloudflare",
];

export function CapabilitiesSection() {
  return (
    <section
      aria-label="Tools and capabilities"
      className="border-t border-line bg-bg py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <div>
            <p className="mb-6 font-mono text-xs tracking-[0.2em] text-muted">
              05 / CAPABILITIES
            </p>
            <h2 className="font-display text-3xl font-semibold uppercase leading-tight md:text-4xl">
              Built with the right tools
            </h2>
            <p className="mt-5 max-w-md leading-relaxed text-muted">
              Tools are picked for suitability, maintainability and what your
              operation can actually run — never because they&rsquo;re fashionable.
              The technology is not the selling point; the working system is.
            </p>
          </div>

          <Reveal>
            <ul className="flex flex-wrap gap-2.5" aria-label="Technologies">
              {TOOLS.map((tool) => (
                <li
                  key={tool}
                  className="rounded-full border border-line px-4 py-2 text-sm text-text/75"
                >
                  {tool}
                </li>
              ))}
            </ul>

            <div className="mt-12 border-t border-line pt-8">
              <p className="font-mono text-xs tracking-[0.2em] text-muted">
                WHO RUNS THE LAB
              </p>
              <p className="mt-4 max-w-xl leading-relaxed">
                <span className="font-medium text-text">Ahmad Afif.</span>{" "}
                <span className="text-muted">
                  Systems builder. Ships automations, dashboards and AI tools
                  for real operations — then runs them in production.
                </span>
              </p>
              <div className="mt-5 flex flex-wrap gap-6">
                <a
                  href="https://ahmadafif.com"
                  target="_blank"
                  rel="noopener"
                  className="font-mono text-sm text-text/80 underline-offset-4 hover:underline"
                >
                  ahmadafif.com
                </a>
                <a
                  href="https://github.com/ahmadafif5321"
                  target="_blank"
                  rel="noopener"
                  className="font-mono text-sm text-text/80 underline-offset-4 hover:underline"
                >
                  GitHub
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
