import { GameController, Megaphone } from "@phosphor-icons/react/dist/ssr";
import MagneticButton from "@/components/MagneticButton";
import SpotlightCard from "@/components/SpotlightCard";
import { ACTIVITIES, type ActivityItem } from "@/data/portfolio";

function ActivityLogo({ item }: { item: ActivityItem }) {
  if (item.logoPath && item.secondaryLogoPath) {
    return (
      <div className="shrink-0 flex items-center gap-2">
        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[#F4F3F7] p-1.5 flex items-center justify-center border border-[rgba(244,243,247,0.2)]">
          <img
            src={item.logoPath}
            alt={item.logoAlt ?? ""}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-contain block"
          />
        </div>
        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[#F4F3F7] p-2 flex items-center justify-center border border-[rgba(244,243,247,0.2)]">
          <img
            src={item.secondaryLogoPath}
            alt={item.secondaryLogoAlt ?? ""}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-contain block"
          />
        </div>
      </div>
    );
  }

  if (item.logoPath) {
    if (item.logoBg === "dark") {
      return (
        <div className="shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#0B0A0F] overflow-hidden flex items-center justify-center border border-[rgba(244,243,247,0.18)]">
          <img
            src={item.logoPath}
            alt={item.logoAlt ?? ""}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-contain block"
          />
        </div>
      );
    }

    return (
      <div className="shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-[#F4F3F7] p-2 flex items-center justify-center border border-[rgba(244,243,247,0.2)]">
        <img
          src={item.logoPath}
          alt={item.logoAlt ?? ""}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-contain block"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-[#1B1926] border border-[rgba(244,243,247,0.16)] flex items-center justify-center text-[#B469FF]"
    >
      {item.fallbackIcon === "game" ? (
        <GameController size={26} weight="duotone" />
      ) : (
        <Megaphone size={26} weight="duotone" />
      )}
    </div>
  );
}

export default function ActivitiesSection() {
  return (
    <section
      id="pengalaman"
      data-cat-rail="9"
      data-cat-rail-edge="bottom"
      className="py-20 sm:py-24 border-b border-[rgba(244,243,247,0.12)]"
    >
      <div className="relative z-10 max-w-[1160px] mx-auto px-5 sm:px-8 space-y-12">
        <div className="max-w-[58ch] space-y-3">
          <h2
            data-mask-reveal="up"
            className="font-display font-extrabold text-[clamp(1.9rem,3.2vw,2.6rem)] text-[#F4F3F7] leading-[1.12] tracking-[-0.025em] pb-1"
          >
            Organisasi dan Sertifikasi
          </h2>
          <p data-reveal-item className="text-base text-[#A9A5B8] leading-relaxed">
            Keterlibatan organisasi kampus PENS serta pelatihan terverifikasi di bidang kecerdasan buatan.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3.5">
          {ACTIVITIES.map((item) => (
            <SpotlightCard key={item.title} data-reveal-item className="p-5 sm:p-6">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-center">
                <div className="md:col-span-2 font-mono text-xs sm:text-sm text-[#A9A5B8]">
                  {item.period}
                </div>
                <div className="md:col-span-7 min-w-0 flex items-start sm:items-center gap-4">
                  <ActivityLogo item={item} />
                  <div className="min-w-0 space-y-1">
                    <h3 className="font-display font-bold text-lg sm:text-xl text-[#F4F3F7] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-base text-[#A9A5B8] leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </div>
                <div className="md:col-span-3 md:text-right">
                  {item.verifyUrl ? (
                    <MagneticButton
                      as="a"
                      strength={4}
                      href={item.verifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-square-fill inline-flex items-center justify-center min-h-[44px] px-4 rounded-[10px] border border-[rgba(244,243,247,0.22)] text-sm font-semibold text-[#F4F3F7]"
                    >
                      {item.verifyLabel ?? "Verifikasi"}
                    </MagneticButton>
                  ) : (
                    <span className="font-mono text-xs text-[#A9A5B8]">{item.category}</span>
                  )}
                </div>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </section>
  );
}
