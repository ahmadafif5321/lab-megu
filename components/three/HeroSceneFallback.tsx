/**
 * Static, dependency-free stand-in for the desktop R3F scene (Task 14 swaps
 * it into #hero-visual). Pure SVG + CSS, no client JS: a wireframe
 * icosahedron-style solid inside concentric rings, with a soft cyan core
 * glow, a violet rim glow, and three "workflow card" chips drifting on a
 * slow CSS float. This is the permanent visual on mobile/no-JS, so it has
 * to read as deliberate, not as a placeholder.
 */

const CX = 240;
const CY = 240;
const DEG = Math.PI / 180;

function ring(cy: number, rx: number, ry: number, angles: number[]) {
  return angles.map((deg) => ({
    x: CX + rx * Math.cos(deg * DEG),
    y: cy + ry * Math.sin(deg * DEG),
  }));
}

const TOP = { x: CX, y: 58 };
const BOTTOM = { x: CX, y: 422 };
const UPPER = ring(150, 140, 52, [0, 72, 144, 216, 288]);
const LOWER = ring(330, 140, 52, [36, 108, 180, 252, 324]);
const VERTICES = [TOP, BOTTOM, ...UPPER, ...LOWER];

type Point = { x: number; y: number };
const EDGES: [Point, Point][] = [
  ...UPPER.map((p): [Point, Point] => [TOP, p]),
  ...UPPER.map((p, i): [Point, Point] => [p, UPPER[(i + 1) % 5]]),
  ...UPPER.flatMap((p, i): [Point, Point][] => [
    [p, LOWER[i]],
    [p, LOWER[(i + 4) % 5]],
  ]),
  ...LOWER.map((p, i): [Point, Point] => [p, LOWER[(i + 1) % 5]]),
  ...LOWER.map((p): [Point, Point] => [p, BOTTOM]),
];

const CARDS = [
  { label: "webhook.in", dot: "bg-accent", cls: "left-0 top-6 -rotate-6", delay: "0s" },
  { label: "auto.sync()", dot: "bg-accent-2", cls: "right-0 top-32 rotate-3", delay: "1.4s" },
  { label: "dashboard.live", dot: "bg-accent", cls: "bottom-2 left-10 -rotate-2", delay: "0.7s" },
];

export function HeroSceneFallback() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[480px]">
      {/* inner cyan core glow */}
      <div
        aria-hidden="true"
        className="absolute inset-[8%] rounded-full bg-[radial-gradient(circle_at_50%_50%,rgba(34,217,238,0.24),transparent_65%)]"
      />
      {/* violet rim glow, bottom-left */}
      <div
        aria-hidden="true"
        className="absolute -bottom-8 -left-8 h-44 w-44 rounded-full bg-accent-2/25 blur-3xl"
      />

      <svg
        viewBox="0 0 480 480"
        className="relative h-full w-full"
        aria-hidden="true"
      >
        <circle cx={CX} cy={CY} r={205} fill="none" stroke="var(--color-accent)" strokeOpacity={0.12} />
        <circle cx={CX} cy={CY} r={155} fill="none" stroke="var(--color-accent)" strokeOpacity={0.16} />
        <circle cx={CX} cy={CY} r={105} fill="none" stroke="var(--color-accent)" strokeOpacity={0.14} />
        {EDGES.map(([a, b], i) => (
          <line
            key={i}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke="var(--color-accent)"
            strokeOpacity={0.4}
            strokeWidth={1}
          />
        ))}
        {VERTICES.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={3} fill="var(--color-accent)" fillOpacity={0.7} />
        ))}
      </svg>

      {CARDS.map((card) => (
        <div
          key={card.label}
          className={`animate-float motion-reduce:animate-none absolute w-36 rounded-lg border border-line bg-bg-card px-3 py-2.5 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.7)] ${card.cls}`}
          style={{ animationDelay: card.delay }}
        >
          <span className={`block h-1.5 w-1.5 rounded-full ${card.dot}`} aria-hidden="true" />
          <span className="mt-2 block font-mono text-[11px] tracking-wide text-muted">
            {card.label}
          </span>
        </div>
      ))}
    </div>
  );
}
