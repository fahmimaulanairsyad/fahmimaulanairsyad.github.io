"use client";

import { useEffect, useRef, useState } from "react";
import { FilePdf } from "@phosphor-icons/react";
import MagneticButton from "@/components/MagneticButton";
import PenUnderline from "@/components/PenUnderline";
import SpotlightCard from "@/components/SpotlightCard";
import { useVoidSound } from "@/components/SoundProvider";
import { CONTACT_CHANNELS, PORTFOLIO_OWNER } from "@/data/portfolio";

type CopyStatus = "idle" | "copied" | "error";

export default function ContactSection() {
  const { playCopySuccess } = useVoidSound();
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");
  const timerRef = useRef<number | null>(null);
  const isMountedRef = useRef(true);

  const emailChannel = CONTACT_CHANNELS.find((c) => c.id === "email");
  const directChannels = CONTACT_CHANNELS.filter((c) => c.id !== "email");

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setCopyStatus("copied");

    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
        throw new Error("Clipboard API unavailable");
      }
      await navigator.clipboard.writeText(PORTFOLIO_OWNER.email);
      if (!isMountedRef.current) return;
      playCopySuccess();
      timerRef.current = window.setTimeout(() => {
        if (isMountedRef.current) setCopyStatus("idle");
      }, 2400);
    } catch {
      if (!isMountedRef.current) return;
      setCopyStatus("error");
      timerRef.current = window.setTimeout(() => {
        if (isMountedRef.current) setCopyStatus("idle");
      }, 8000);
    }
  };

  return (
    <section id="kontak" className="relative pt-16 sm:pt-20 pb-16 sm:pb-20">
      <div className="relative z-10 max-w-[1160px] mx-auto px-5 sm:px-8 space-y-0">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="max-w-[58ch] space-y-3 pb-8">
            <h2
              data-mask-reveal="up"
              className="font-display font-extrabold text-[clamp(1.75rem,3.4vw,2.75rem)] text-[#F4F3F7] leading-[1.1] tracking-[-0.025em] pb-1"
            >
              <PenUnderline strokeWidth={2.4} durationMs={660}>
                Mari Terhubung
              </PenUnderline>
            </h2>
            <p className="text-base text-[#A9A5B8] leading-relaxed">
              Terbuka untuk kesempatan magang, posisi kerja junior, atau diskusi proyek web dan otomasi di Surabaya maupun jarak jauh. Hubungi langsung lewat jalur di bawah ini.
            </p>
          </div>

          {/* Transparent landing ledge flush atop the divider where the single RoamingVoidCat sits upright (desktop only) */}
          <div
            data-cat-contact-anchor
            aria-hidden="true"
            className="hidden lg:block pointer-events-none self-end shrink-0 w-[180px] sm:w-[213px] aspect-[260/196]"
          />
        </div>

        <div
          data-cat-contact-line
          className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-8 border-t border-[rgba(244,243,247,0.14)]"
        >
          {/* Email + Optimistic Copy */}
          <SpotlightCard data-reveal-item className="p-5 sm:p-6 min-w-0 h-full">
            <div className="space-y-3">
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="shrink-0 w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[#1B1926] border border-[rgba(244,243,247,0.16)] p-2.5 flex items-center justify-center">
                  <img
                    src={emailChannel?.iconSrc ?? "/images/contact/gmail.svg"}
                    alt=""
                    aria-hidden="true"
                    width={24}
                    height={24}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain block"
                  />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <span className="font-mono text-xs sm:text-sm text-[#B469FF] block">
                    {emailChannel?.label ?? "Email"}
                  </span>
                  <a
                    href={emailChannel?.href ?? `mailto:${PORTFOLIO_OWNER.email}`}
                    className="block font-display font-bold text-lg sm:text-xl text-[#F4F3F7] hover:text-[#B469FF] transition-colors break-all sm:break-normal"
                  >
                    {emailChannel?.value ?? PORTFOLIO_OWNER.email}
                  </a>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <MagneticButton
                  as="button"
                  type="button"
                  strength={5}
                  onClick={handleCopyEmail}
                  data-copy-status={copyStatus}
                  className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-[10px] bg-[#B469FF] text-[#0B0A0F] font-semibold text-sm hover:bg-[#C58AFF] transition-colors cursor-pointer"
                >
                  {copyStatus === "copied" ? "Email Tersalin" : "Salin Email"}
                </MagneticButton>
                <MagneticButton
                  as="a"
                  strength={4}
                  href={emailChannel?.href ?? `mailto:${PORTFOLIO_OWNER.email}`}
                  className="btn-square-fill inline-flex items-center justify-center min-h-[44px] px-4 rounded-[10px] border border-[rgba(244,243,247,0.22)] text-[#F4F3F7] font-semibold text-sm"
                >
                  Buka Email
                </MagneticButton>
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
          </SpotlightCard>

          {/* WhatsApp, GitHub (from CONTACT_CHANNELS), and CV PDF */}
          <SpotlightCard data-reveal-item className="p-5 sm:p-6 min-w-0">
            <div className="divide-y divide-[rgba(244,243,247,0.12)]">
              {directChannels.map((channel, idx) => (
                <div
                  key={channel.id}
                  className={`${idx === 0 ? "pb-5" : "py-5"} flex flex-wrap items-center justify-between gap-3`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="shrink-0 w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[#1B1926] border border-[rgba(244,243,247,0.16)] p-2.5 flex items-center justify-center">
                      <img
                        src={channel.iconSrc}
                        alt=""
                        aria-hidden="true"
                        width={24}
                        height={24}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-contain block"
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="font-mono text-xs sm:text-sm text-[#B469FF] block">
                        {channel.label}
                      </span>
                      <span className="font-display font-bold text-lg text-[#F4F3F7] break-all">
                        {channel.value}
                      </span>
                    </div>
                  </div>
                  <MagneticButton
                    as="a"
                    strength={4}
                    href={channel.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-square-fill inline-flex items-center justify-center min-h-[44px] px-4 rounded-[10px] border border-[rgba(244,243,247,0.22)] text-sm font-semibold text-[#F4F3F7]"
                  >
                    {channel.id === "whatsapp" ? "Chat WhatsApp" : `Buka ${channel.label}`}
                  </MagneticButton>
                </div>
              ))}

              <div className="pt-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    aria-hidden="true"
                    className="shrink-0 w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[#1B1926] border border-[rgba(244,243,247,0.16)] flex items-center justify-center text-[#B469FF]"
                  >
                    <FilePdf size={24} weight="duotone" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-mono text-xs sm:text-sm text-[#B469FF] block">
                      Dokumen CV
                    </span>
                    <span className="font-display font-bold text-lg text-[#F4F3F7]">
                      CV 1 Halaman (PDF)
                    </span>
                  </div>
                </div>
                <MagneticButton
                  as="a"
                  strength={4}
                  href={PORTFOLIO_OWNER.cvPdfPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-square-fill inline-flex items-center justify-center min-h-[44px] px-4 rounded-[10px] border border-[rgba(244,243,247,0.22)] text-sm font-semibold text-[#F4F3F7]"
                >
                  Unduh CV PDF
                </MagneticButton>
              </div>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
