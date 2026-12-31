import { ACHIEVEMENTS } from "@/data/portfolio";

export default function AwardsSection() {
  return (
    <section
      id="prestasi"
      data-cat-rail="7"
      data-cat-rail-edge="bottom"
      className="py-20 sm:py-24 border-b border-[rgba(244,243,247,0.12)]"
    >
      <div className="relative z-10 max-w-[1160px] mx-auto px-5 sm:px-8 space-y-12">
        <div className="max-w-[58ch] space-y-3">
          <h2 className="font-display font-extrabold text-[clamp(1.9rem,3.2vw,2.6rem)] text-[#F4F3F7] leading-[1.12] tracking-[-0.025em]">
            Prestasi Nasional
          </h2>
          <p className="text-base text-[#A9A5B8] leading-relaxed">
            Pencapaian kompetisi tingkat nasional pada bidang pengembangan perangkat lunak dan Internet of Things.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-8 border-t border-[rgba(244,243,247,0.12)]">
          {ACHIEVEMENTS.map((award) => (
            <div key={award.title} className="space-y-3 min-w-0">
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-display font-extrabold text-4xl sm:text-5xl text-[#B469FF] tracking-[-0.03em]">
                  {award.rankDisplay}
                </span>
                <span className="font-mono text-sm text-[#A9A5B8]">{award.year}</span>
              </div>
              <h3 className="font-display font-bold text-xl sm:text-2xl text-[#F4F3F7] leading-snug">
                {award.title}
              </h3>
              <p className="text-base text-[#A9A5B8] leading-relaxed">
                {award.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
