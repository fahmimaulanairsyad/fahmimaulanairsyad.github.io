import MagneticButton from "@/components/MagneticButton";
import { ACTIVITIES } from "@/data/portfolio";

export default function ActivitiesSection() {
  return (
    <section
      id="pengalaman"
      className="py-20 sm:py-24 border-b border-[rgba(244,243,247,0.12)]"
    >
      <div className="relative z-10 max-w-[1160px] mx-auto px-5 sm:px-8 space-y-12">
        <div className="max-w-[58ch] space-y-3">
          <h2 className="font-display font-extrabold text-[clamp(1.9rem,3.2vw,2.6rem)] text-[#F4F3F7] leading-[1.12] tracking-[-0.025em]">
            Organisasi dan Sertifikasi
          </h2>
          <p className="text-base text-[#A9A5B8] leading-relaxed">
            Keterlibatan organisasi kampus PENS serta pelatihan terverifikasi di bidang kecerdasan buatan.
          </p>
        </div>

        <div className="divide-y divide-[rgba(244,243,247,0.12)] border-t border-b border-[rgba(244,243,247,0.12)]">
          {ACTIVITIES.map((item) => (
            <div
              key={item.title}
              className="py-6 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline"
            >
              <div className="md:col-span-2 font-mono text-xs sm:text-sm text-[#A9A5B8]">
                {item.period}
              </div>
              <div className="md:col-span-7 min-w-0 space-y-1">
                <h3 className="font-display font-bold text-lg sm:text-xl text-[#F4F3F7] leading-snug">
                  {item.title}
                </h3>
                <p className="text-base text-[#A9A5B8] leading-relaxed">
                  {item.detail}
                </p>
              </div>
              <div className="md:col-span-3 md:text-right">
                {item.verifyUrl ? (
                  <MagneticButton
                    as="a"
                    strength={4}
                    href={item.verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-[10px] border border-[rgba(244,243,247,0.22)] text-sm font-semibold text-[#F4F3F7] hover:bg-[#1B1926] hover:border-[#B469FF] hover:text-[#B469FF] transition-colors"
                  >
                    {item.verifyLabel ?? "Verifikasi"}
                  </MagneticButton>
                ) : (
                  <span className="font-mono text-xs text-[#A9A5B8]">{item.category}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
