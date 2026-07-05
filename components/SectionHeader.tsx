export function SectionHeader({ index, label, title, sub }:
  { index: string; label: string; title: string; sub?: string }) {
  return (
    <div className="mb-14 max-w-3xl">
      <p className="font-mono text-xs tracking-[0.2em] text-accent mb-5">{index} / {label}</p>
      <h2 className="font-display font-semibold leading-[1.05] text-[clamp(2.25rem,5vw,4.5rem)]">{title}</h2>
      {sub && <p className="mt-5 text-lg text-muted max-w-xl">{sub}</p>}
    </div>
  );
}
