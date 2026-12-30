"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import BlackCatMascot from "@/components/BlackCatMascot";
import ProjectImage from "@/components/ProjectImage";
import MagneticButton from "@/components/MagneticButton";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { HERO_CONTENT, PORTFOLIO_OWNER } from "@/data/portfolio";

export default function HeroSection() {
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollToSection } = useSmoothScroll();

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !heroRef.current) return;

    const ctx = gsap.context(() => {
      // Kinetic split-line mask reveal on H1 (transform-only, zero blur)
      gsap.from("[data-hero-line]", {
        yPercent: 108,
        duration: 0.72,
        stagger: 0.085,
        ease: "power4.out",
        clearProps: "transform",
      });

      gsap.from("[data-hero-enter]", {
        y: 18,
        opacity: 0,
        duration: 0.6,
        delay: 0.16,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="beranda"
      ref={heroRef}
      className="min-h-[calc(100svh-64px)] flex items-center py-12 md:py-16 border-b border-[rgba(244,243,247,0.12)]"
    >
      <div className="max-w-[1160px] w-full mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
        {/* Left 7 columns: Decluttered high-impact kinetic H1 + 1 crisp credential line + 2 magnetic actions */}
        <div className="lg:col-span-7 min-w-0 space-y-6">
          <h1
            aria-label={HERO_CONTENT.headline}
            className="font-display font-extrabold text-[#F4F3F7] text-[clamp(1.95rem,5.2vw,4.5rem)] leading-[1.04] tracking-[-0.03em]"
          >
            {HERO_CONTENT.headlineLines.map((line) => (
              <span key={line} aria-hidden="true" className="block overflow-hidden pb-[0.06em]">
                <span data-hero-line className="block">
                  {line}
                </span>
              </span>
            ))}
          </h1>

          <p
            data-hero-enter
            className="text-base sm:text-lg text-[#A9A5B8] leading-[1.65] max-w-[46ch]"
          >
            {HERO_CONTENT.credentialLine}
          </p>

          <div data-hero-enter className="flex flex-wrap items-center gap-3.5 pt-2">
            <MagneticButton
              as="a"
              strength={7}
              href="#proyek"
              onClick={(event) => {
                event.preventDefault();
                scrollToSection("#proyek");
              }}
              className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-[10px] bg-[#B469FF] text-[#0B0A0F] font-semibold text-base hover:bg-[#C58AFF] transition-colors"
            >
              {HERO_CONTENT.primaryCta}
            </MagneticButton>
            <MagneticButton
              as="a"
              strength={5}
              href={PORTFOLIO_OWNER.cvPdfPath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-[10px] border border-[rgba(244,243,247,0.24)] text-[#F4F3F7] font-semibold text-base hover:border-[#B469FF] hover:text-[#B469FF] transition-colors"
            >
              {HERO_CONTENT.secondaryCta}
            </MagneticButton>
          </div>
        </div>

        {/* Right 5 columns: Portrait + Chibi Void Cat merged seamlessly (ZERO box around the cat!) */}
        <div
          data-hero-enter
          className="lg:col-span-5 min-w-0 flex items-end justify-start lg:justify-end"
        >
          <div className="relative w-full max-w-[420px] sm:max-w-[460px] flex items-end">
            <div className="w-[68%] sm:w-[66%] shrink-0">
              <ProjectImage
                src={PORTFOLIO_OWNER.portraitPath}
                alt={HERO_CONTENT.portraitAlt}
                aspectClass="aspect-[4/5]"
                radiusClass="rounded-2xl"
                imgClassName="object-cover object-top"
                priority
              />
            </div>

            {/* Transparent Chibi Void Cat perched organically beside/overlapping the portrait edge with NO box */}
            <div
              data-hero-cat-stage
              className="relative z-10 w-[47%] sm:w-[48%] -ml-[15%] -mb-3 shrink-0"
            >
              <BlackCatMascot variant="full" className="w-full" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
