// Strip sorotan singkat, hanya dipakai sekali di halaman.
const text =
  "Top 5 SIC 2023 • Top 10 HOLOGY 2026 • Backend • IoT • AI Agent";

export default function Marquee() {
  return (
    <div
      data-testid="marquee"
      aria-label="Sorotan singkat"
      className="overflow-hidden border-y border-[var(--line)] bg-[var(--card)]"
    >
      <div className="marquee-track flex w-max whitespace-nowrap py-3">
        <span className="px-4 text-sm font-medium">{text}</span>
        <span aria-hidden="true" className="px-4 text-sm font-medium">
          {text}
        </span>
      </div>
    </div>
  );
}
