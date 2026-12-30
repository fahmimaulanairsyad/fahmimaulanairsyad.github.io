"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import BlackCatMascot from "@/components/BlackCatMascot";
import ProjectImage from "@/components/ProjectImage";
import { HERO_CONTENT, PORTFOLIO_OWNER } from "@/data/portfolio";

export default function HeroSection() {
  const heroRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !heroRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-hero-enter]", {
        y: 16,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: "power2.out",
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
      <div className="max-w-[1160px] w-full mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left 7 columns: Strong Display H1 + Concrete CV Facts + 2 Arrow-Free Actions */}
        <div className="lg:col-span-7 min-w-0 space-y-6">
          <h1
            data-hero-enter
            className="font-display font-extrabold text-[#F4F3F7] text-[clamp(1.95rem,5.1vw,4.35rem)] leading-[1.04] tracking-[-0.03em]"
          >
            {HERO_CONTENT.headline}
          </h1>

          <p
            data-hero-enter
            className="text-base sm:text-lg font-semibold text-[#F4F3F7] leading-snug max-w-[54ch]"
          >
            {HERO_CONTENT.credentialLine}
          </p>

          <p
            data-hero-enter
            className="text-base text-[#A9A5B8] leading-[1.7] max-w-[56ch]"
          >
            {HERO_CONTENT.summary}
          </p>

          <div data-hero-enter className="flex flex-wrap items-center gap-3.5 pt-2">
            <a
              href="#proyek"
              className="btn-press inline-flex items-center justify-center min-h-[48px] px-6 rounded-[10px] bg-[#B469FF] text-[#0B0A0F] font-semibold text-base hover:bg-[#C58AFF]"
            >
              {HERO_CONTENT.primaryCta}
            </a>
            <a
              href={PORTFOLIO_OWNER.cvPdfPath}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-press inline-flex items-center justify-center min-h-[48px] px-6 rounded-[10px] border border-[rgba(244,243,247,0.24)] text-[#F4F3F7] font-semibold text-base hover:border-[#B469FF] hover:text-[#B469FF]"
            >
              {HERO_CONTENT.secondaryCta}
            </a>
          </div>
        </div>

        {/* Right 5 columns: Clean DTE Studio Portrait + Interactive 2D Black Cat Companion */}
        <div
          data-hero-enter
          className="lg:col-span-5 min-w-0 max-w-[490px] lg:max-w-none grid grid-cols-[1.15fr_0.85fr] gap-4 sm:gap-5 items-end"
        >
          <div className="min-w-0">
            <ProjectImage
              src={PORTFOLIO_OWNER.portraitPath}
              alt={HERO_CONTENT.portraitAlt}
              aspectClass="aspect-[4/5]"
              radiusClass="rounded-2xl"
              imgClassName="object-cover object-top"
              priority
            />
          </div>

          <div className="min-w-0 flex flex-col items-center justify-end pb-1">
            <div className="w-full max-w-[190px] rounded-2xl bg-[#13121A] border border-[rgba(244,243,247,0.12)] p-3 sm:p-4">
              <BlackCatMascot variant="full" className="w-full" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
