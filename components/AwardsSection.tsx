import { ACHIEVEMENTS } from "@/data/portfolio";

export default function AwardsSection() {
  return (
    <section
      id="prestasi"
      data-cat-rail="8"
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
            <div key={award.title} className="space-y-4 min-w-0">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-[#F4F3F7] p-2 flex items-center justify-center border border-[rgba(244,243,247,0.2)]">
                    <img
                      src={award.logoPath}
                      alt={award.logoAlt}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-contain block"
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="block font-display font-extrabold text-3xl sm:text-4xl text-[#B469FF] leading-none tracking-[-0.03em]">
                      {award.rankDisplay}
                    </span>
                    <span className="block mt-1 font-mono text-xs text-[#A9A5B8] truncate">
                      {award.organizer}
                    </span>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-sm text-[#A9A5B8] self-start pt-1">
                  {award.year}
                </span>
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
