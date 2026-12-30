"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import BlackCatMascot from "@/components/BlackCatMascot";
import { PORTFOLIO_OWNER } from "@/data/portfolio";

type CopyStatus = "idle" | "copied" | "error";

export default function ContactSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const peekWrapRef = useRef<HTMLDivElement | null>(null);
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !sectionRef.current || !peekWrapRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        peekWrapRef.current,
        { y: 26 },
        {
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 92%",
            end: "top 58%",
            scrub: 0.4,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    // Optimistic UI update first
    setCopyStatus("copied");

    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
        throw new Error("Clipboard API unavailable");
      }
      await navigator.clipboard.writeText(PORTFOLIO_OWNER.email);
      timerRef.current = window.setTimeout(() => setCopyStatus("idle"), 2200);
    } catch {
      // Rollback optimistic state with clear fallback guidance
      setCopyStatus("error");
      timerRef.current = window.setTimeout(() => setCopyStatus("idle"), 4000);
    }
  };

  return (
    <section id="kontak" ref={sectionRef} className="relative pt-16 sm:pt-20 pb-16 sm:pb-20">
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8 space-y-0">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="max-w-[58ch] space-y-3 pb-8">
            <h2 className="font-display font-extrabold text-[clamp(1.75rem,3.4vw,2.75rem)] text-[#F4F3F7] leading-[1.1] tracking-[-0.025em]">
              Mari Terhubung
            </h2>
            <p className="text-base text-[#A9A5B8] leading-relaxed">
              Terbuka untuk kesempatan magang, posisi kerja junior, atau diskusi proyek web dan otomasi di Surabaya maupun jarak jauh. Hubungi langsung lewat jalur di bawah ini.
            </p>
          </div>

          {/* Peeking Black Cat paws resting directly on the horizontal divider ledge */}
          <div className="overflow-hidden self-end shrink-0 -mb-[2px]">
            <div
              ref={peekWrapRef}
              className="w-[136px] sm:w-[162px]"
              style={{ willChange: "transform" }}
            >
              <BlackCatMascot variant="peek" className="w-full h-auto block" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-8 border-t border-[rgba(244,243,247,0.14)]">
          {/* Email + Optimistic Copy */}
          <div className="min-w-0 space-y-3 pb-6 border-b border-[rgba(244,243,247,0.12)]">
            <span className="font-mono text-xs sm:text-sm text-[#B469FF] block">Email</span>
            <a
              href={`mailto:${PORTFOLIO_OWNER.email}`}
              className="block font-display font-bold text-lg sm:text-xl text-[#F4F3F7] hover:text-[#B469FF] transition-colors break-all sm:break-normal"
            >
              {PORTFOLIO_OWNER.email}
            </a>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleCopyEmail}
                data-copy-status={copyStatus}
                className="btn-press inline-flex items-center justify-center min-h-[44px] px-4 rounded-[10px] bg-[#B469FF] text-[#0B0A0F] font-semibold text-sm hover:bg-[#C58AFF] cursor-pointer"
              >
                {copyStatus === "copied" ? "Email Tersalin" : "Salin Email"}
              </button>
              <a
                href={`mailto:${PORTFOLIO_OWNER.email}`}
                className="btn-press inline-flex items-center justify-center min-h-[44px] px-4 rounded-[10px] border border-[rgba(244,243,247,0.22)] text-[#F4F3F7] font-semibold text-sm hover:border-[#B469FF] hover:text-[#B469FF]"
              >
                Buka Email
              </a>
            </div>
            <p
              role="status"
              aria-live="polite"
              className={`text-sm min-h-[20px] ${
                copyStatus === "error" ? "text-[#F87171]" : "text-[#A9A5B8]"
              }`}
            >
              {copyStatus === "copied"
                ? "Alamat email sudah disalin ke clipboard."
                : copyStatus === "error"
                  ? "Gagal menyalin otomatis. Silakan salin alamat email di atas secara manual."
                  : ""}
            </p>
          </div>

          {/* WhatsApp, GitHub, CV PDF */}
          <div className="min-w-0 divide-y divide-[rgba(244,243,247,0.12)] border-b border-[rgba(244,243,247,0.12)]">
            <div className="pb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="font-mono text-xs sm:text-sm text-[#B469FF] block">
                  WhatsApp
                </span>
                <span className="font-display font-bold text-lg text-[#F4F3F7]">
                  {PORTFOLIO_OWNER.phoneDisplay}
                </span>
              </div>
              <a
                href={PORTFOLIO_OWNER.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-press inline-flex items-center justify-center min-h-[44px] px-4 rounded-[10px] border border-[rgba(244,243,247,0.22)] text-sm font-semibold text-[#F4F3F7] hover:border-[#B469FF] hover:text-[#B469FF]"
              >
                Chat WhatsApp
              </a>
            </div>

            <div className="py-5 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="font-mono text-xs sm:text-sm text-[#B469FF] block">
                  GitHub
                </span>
                <span className="font-display font-bold text-lg text-[#F4F3F7] break-all">
                  github.com/fahmimaulanairsyad
                </span>
              </div>
              <a
                href={PORTFOLIO_OWNER.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-press inline-flex items-center justify-center min-h-[44px] px-4 rounded-[10px] border border-[rgba(244,243,247,0.22)] text-sm font-semibold text-[#F4F3F7] hover:border-[#B469FF] hover:text-[#B469FF]"
              >
                Buka GitHub
              </a>
            </div>

            <div className="py-5 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="font-mono text-xs sm:text-sm text-[#B469FF] block">
                  Dokumen CV
                </span>
                <span className="font-display font-bold text-lg text-[#F4F3F7]">
                  CV 1 Halaman (PDF)
                </span>
              </div>
              <a
                href={PORTFOLIO_OWNER.cvPdfPath}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-press inline-flex items-center justify-center min-h-[44px] px-4 rounded-[10px] border border-[rgba(244,243,247,0.22)] text-sm font-semibold text-[#F4F3F7] hover:border-[#B469FF] hover:text-[#B469FF]"
              >
                Unduh CV PDF
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
