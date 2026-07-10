type Props = {
  index: string;
  label: string;
  title: string;
  sub?: string;
};

/** Editorial section heading: mono eyebrow + oversized uppercase display title. */
export function SectionHeading({ index, label, title, sub }: Props) {
  return (
    <div className="mb-16 md:mb-20">
      <p className="mb-6 font-mono text-xs tracking-[0.2em] text-muted">
        {index} / {label}
      </p>
      <h2 className="font-display text-[clamp(2.5rem,7vw,6.5rem)] font-semibold uppercase leading-[0.92] tracking-tight">
        {title}
      </h2>
      {sub && (
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{sub}</p>
      )}
    </div>
  );
}
