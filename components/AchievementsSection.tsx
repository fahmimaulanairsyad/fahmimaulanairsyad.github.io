import { ACHIEVEMENTS, ACTIVITIES } from "@/data/portfolio";

export default function AchievementsSection() {
  return (
    <section
      id="prestasi"
      className="py-20 sm:py-24 border-b border-[rgba(244,243,247,0.12)]"
    >
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8 space-y-14">
        <div className="max-w-[58ch] space-y-3">
          <h2 className="font-display font-extrabold text-[clamp(1.9rem,3.2vw,2.6rem)] text-[#F4F3F7] leading-[1.12] tracking-[-0.025em]">
            Prestasi, Organisasi, dan Sertifikasi
          </h2>
          <p className="text-base text-[#A9A5B8] leading-relaxed">
            Pencapaian kompetisi nasional, keterlibatan organisasi kampus, serta pelatihan terverifikasi yang melengkapi perjalanan belajar saya.
          </p>
        </div>

        {/* Top block: 2 balanced national awards with strong display numerals */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-[rgba(244,243,247,0.12)]">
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

        {/* Bottom block: Clean hairline-separated list for Orgs & Certifications */}
        <div className="space-y-4">
          <h3 className="font-display font-bold text-xl text-[#F4F3F7] tracking-[-0.015em]">
            Organisasi dan Sertifikasi
          </h3>

          <div className="divide-y divide-[rgba(244,243,247,0.12)] border-t border-b border-[rgba(244,243,247,0.12)]">
            {ACTIVITIES.map((item) => (
              <div
                key={item.title}
                className="py-5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline"
              >
                <div className="md:col-span-2 font-mono text-xs sm:text-sm text-[#A9A5B8]">
                  {item.period}
                </div>
                <div className="md:col-span-7 min-w-0 space-y-1">
                  <h4 className="font-display font-bold text-lg text-[#F4F3F7] leading-snug">
                    {item.title}
                  </h4>
                  <p className="text-base text-[#A9A5B8] leading-relaxed">
                    {item.detail}
                  </p>
                </div>
                <div className="md:col-span-3 md:text-right">
                  {item.verifyUrl ? (
                    <a
                      href={item.verifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-press inline-flex items-center justify-center min-h-[44px] px-4 rounded-[10px] border border-[rgba(244,243,247,0.22)] text-sm font-semibold text-[#F4F3F7] hover:border-[#B469FF] hover:text-[#B469FF]"
                    >
                      {item.verifyLabel ?? "Verifikasi"}
                    </a>
                  ) : (
                    <span className="font-mono text-xs text-[#A9A5B8]">{item.category}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
