import NumberOdometer from "@/components/NumberOdometer";
import SpotlightCard from "@/components/SpotlightCard";
import { EDUCATION, HERO_CONTENT } from "@/data/portfolio";

function renderScoreWithOdometer(scoreValue: string) {
  const [main, suffix] = scoreValue.split("/");
  return (
    <>
      <NumberOdometer value={main} />
      {suffix ? `/${suffix}` : ""}
    </>
  );
}

export default function EducationSection() {
  return (
    <section
      id="pendidikan"
      data-cat-rail="6"
      data-cat-rail-edge="bottom"
      className="py-20 sm:py-24 border-b border-[rgba(244,243,247,0.12)]"
    >
      <div className="relative z-10 max-w-[1160px] mx-auto px-5 sm:px-8 space-y-12">
        <div className="max-w-[66ch] space-y-3">
          <h2
            data-mask-reveal="up"
            className="font-display font-extrabold text-[clamp(1.9rem,3.2vw,2.6rem)] text-[#F4F3F7] leading-[1.12] tracking-[-0.025em] pb-1"
          >
            Pendidikan
          </h2>
          <p data-reveal-item className="text-base text-[#A9A5B8] leading-[1.7]">
            {HERO_CONTENT.profileBio}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {EDUCATION.map((item) => (
            <SpotlightCard
              key={item.institution}
              data-reveal-item
              className="p-5 sm:p-7"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="flex items-center gap-5 min-w-0">
                  <div className="shrink-0 w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-xl bg-[#F4F3F7] p-2 flex items-center justify-center border border-[rgba(244,243,247,0.2)]">
                    <img
                      src={item.logoPath}
                      alt={item.logoAlt}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-contain block"
                    />
                  </div>

                  <div className="min-w-0 space-y-1">
                    <h3 className="font-display font-bold text-xl sm:text-2xl text-[#F4F3F7] leading-snug">
                      {item.institution}
                    </h3>
                    <p className="text-base text-[#A9A5B8]">{item.program}</p>
                  </div>
                </div>

                <div className="sm:text-right shrink-0 space-y-1 pl-[84px] sm:pl-0">
                  <div className="font-mono text-sm font-medium text-[#B469FF]">
                    {item.period}
                  </div>
                  <div className="font-mono text-base font-medium text-[#F4F3F7]">
                    {item.scoreLabel} {renderScoreWithOdometer(item.scoreValue)}
                  </div>
                </div>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </section>
  );
}
