"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import ProjectImage from "@/components/ProjectImage";
import BlackCatMascot from "@/components/BlackCatMascot";
import MagneticButton from "@/components/MagneticButton";
import LetterRollText from "@/components/LetterRollText";
import PenUnderline from "@/components/PenUnderline";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { useVoidSound } from "@/components/SoundProvider";
import { HERO_CONTENT, PORTFOLIO_OWNER } from "@/data/portfolio";

export default function HeroSection() {
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollToSection } = useSmoothScroll();
  const { playUiClick } = useVoidSound();

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !heroRef.current) return;

    const ctx = gsap.context(() => {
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
      data-cat-rail="1"
      data-cat-rail-edge="bottom"
      className="min-h-[calc(100svh-64px)] flex items-center py-12 md:py-16 border-b border-[rgba(244,243,247,0.12)]"
    >
      <div className="relative z-10 max-w-[1160px] w-full mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left 7 columns: Decluttered kinetic H1 + 1 crisp credential line + 2 magnetic actions */}
        <div className="lg:col-span-7 min-w-0 space-y-6">
          <h1
            aria-label={HERO_CONTENT.headline}
            className="font-display font-extrabold text-[#F4F3F7] text-[clamp(1.95rem,5.2vw,4.5rem)] leading-[1.04] tracking-[-0.03em]"
          >
            {HERO_CONTENT.headlineLines.map((line, idx) => (
              <span key={line} aria-hidden="true" className="block overflow-hidden pb-[0.12em]">
                <span data-hero-line className="block">
                  {idx === HERO_CONTENT.headlineLines.length - 1 ? (
                    <>
                      {line.split(" ").slice(0, -1).join(" ")}{" "}
                      <PenUnderline strokeWidth={3} delayMs={1020} durationMs={650}>
                        {line.split(" ").slice(-1)[0]}
                      </PenUnderline>
                    </>
                  ) : (
                    line
                  )}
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
                playUiClick();
                scrollToSection("#proyek");
              }}
              className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-[10px] bg-[#B469FF] text-[#0B0A0F] font-semibold text-base hover:bg-[#C58AFF] transition-colors"
            >
              <LetterRollText text={HERO_CONTENT.primaryCta} />
            </MagneticButton>
            <MagneticButton
              as="a"
              strength={5}
              href={PORTFOLIO_OWNER.cvPdfPath}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playUiClick()}
              className="btn-square-fill inline-flex items-center justify-center min-h-[48px] px-6 rounded-[10px] border border-[rgba(244,243,247,0.24)] text-[#F4F3F7] font-semibold text-base"
            >
              <LetterRollText text={HERO_CONTENT.secondaryCta} />
            </MagneticButton>
          </div>
        </div>

        {/* Right 5 columns: DTE Portrait with landing anchor on top of the photo box for the single unified RoamingVoidCat */}
        <div
          data-hero-enter
          className="lg:col-span-5 min-w-0 flex items-center justify-start lg:justify-end pt-24 sm:pt-24 lg:pt-16"
        >
          <div data-hero-photo-card className="relative w-full max-w-[300px] sm:max-w-[355px]">
            {/* Transparent peek anchor centered cleanly ON TOP of the portrait card border (desktop roaming cat) */}
            <div
              data-hero-cat-stage
              data-cat-hero-anchor
              aria-hidden="true"
              className="pointer-events-none absolute z-10 w-[60%] left-1/2 -translate-x-1/2 bottom-full translate-y-[8.16%] aspect-[260/196]"
            />

            {/* Lightweight static peeking cat on mobile/tablet (< 1024px) - zero scroll JS or fixed-layer jank */}
            <div
              data-mobile-static-cat
              className="lg:hidden absolute z-20 w-[60%] left-1/2 -translate-x-1/2 bottom-full translate-y-[7.42%]"
            >
              <BlackCatMascot
                variant="full"
                peekOnly
                ariaLabel="Maskot kucing bayangan void mengintip di atas bingkai foto. Klik untuk melihat reaksinya."
                className="w-full"
              />
            </div>

            <div data-mask-reveal="up" data-mask-immediate className="rounded-2xl">
              <ProjectImage
                src={PORTFOLIO_OWNER.portraitPath}
                alt={HERO_CONTENT.portraitAlt}
                aspectClass="aspect-[4/5]"
                radiusClass="rounded-2xl"
                imgClassName="object-cover object-top"
                priority
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
