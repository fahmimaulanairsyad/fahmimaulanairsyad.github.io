// Strip sorotan singkat, hanya dipakai sekali di halaman.
const text =
  "Top 5 SIC 2023 • Top 10 HOLOGY 2026 • Backend • IoT • AI Agent";

export default function Marquee() {
  return (
    <div
      data-testid="marquee"
      aria-label="Sorotan singkat"
      className="overflow-hidden border-y border-white/10 bg-[var(--card)]"
    >
      <div className="marquee-track flex w-max whitespace-nowrap py-3">
        <span className="px-4 font-mono text-xs font-medium uppercase tracking-widest text-[var(--muted)]">{text}</span>
        <span aria-hidden="true" className="px-4 font-mono text-xs font-medium uppercase tracking-widest text-[var(--muted)]">
          {text}
        </span>
      </div>
    </div>
  );
}
