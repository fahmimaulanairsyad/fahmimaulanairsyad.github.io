import { EDUCATION, SKILL_GROUPS } from "@/data/portfolio";

export default function ProfileSection() {
  return (
    <section
      id="profil"
      className="py-20 sm:py-24 border-b border-[rgba(244,243,247,0.12)]"
    >
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8 space-y-12">
        <div className="max-w-[58ch] space-y-3">
          <h2 className="font-display font-extrabold text-[clamp(1.9rem,3.2vw,2.6rem)] text-[#F4F3F7] leading-[1.12] tracking-[-0.025em]">
            Latar Belakang dan Keterampilan
          </h2>
          <p className="text-base text-[#A9A5B8] leading-relaxed">
            Riwayat pendidikan formal serta kelompok keterampilan teknis yang saya gunakan sehari-hari pada proyek kuliah, lomba, dan eksplorasi mandiri.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left 5 columns: Education list separated by crisp hairlines */}
          <div className="lg:col-span-5 min-w-0 space-y-4">
            <h3 className="font-display font-bold text-xl text-[#F4F3F7] tracking-[-0.015em]">
              Pendidikan
            </h3>

            <div className="divide-y divide-[rgba(244,243,247,0.12)] border-t border-b border-[rgba(244,243,247,0.12)]">
              {EDUCATION.map((item) => (
                <div key={item.institution} className="py-6 space-y-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-mono text-xs sm:text-sm text-[#B469FF] font-medium">
                      {item.period}
                    </span>
                    <span className="font-mono text-xs sm:text-sm text-[#F4F3F7] font-medium">
                      {item.scoreLabel} {item.scoreValue}
                    </span>
                  </div>
                  <h4 className="font-display font-bold text-lg sm:text-xl text-[#F4F3F7] leading-snug">
                    {item.institution}
                  </h4>
                  <p className="text-base text-[#A9A5B8]">{item.program}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right 7 columns: Clean 2x2 Technical Skills Grid */}
          <div className="lg:col-span-7 min-w-0 space-y-4">
            <h3 className="font-display font-bold text-xl text-[#F4F3F7] tracking-[-0.015em]">
              Keterampilan Teknis
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-[rgba(244,243,247,0.12)]">
              {SKILL_GROUPS.map((group) => (
                <div
                  key={group.title}
                  className="pt-4 space-y-3 border-b border-[rgba(244,243,247,0.12)] pb-6"
                >
                  <h4 className="font-display font-bold text-lg text-[#F4F3F7]">
                    {group.title}
                  </h4>
                  <ul className="flex flex-wrap gap-2">
                    {group.items.map((skill) => (
                      <li
                        key={skill}
                        className="font-mono text-xs sm:text-sm px-2.5 py-1.5 rounded-lg bg-[#13121A] border border-[rgba(244,243,247,0.12)] text-[#F4F3F7]"
                      >
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
