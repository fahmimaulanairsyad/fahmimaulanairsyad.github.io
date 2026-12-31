"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { List, MusicNotes, SpeakerHigh, SpeakerSlash, X } from "@phosphor-icons/react";
import BlackCatMascot from "@/components/BlackCatMascot";
import LetterRollText from "@/components/LetterRollText";
import MagneticButton from "@/components/MagneticButton";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { useVoidSound } from "@/components/SoundProvider";
import { NAV_LINKS, PORTFOLIO_OWNER } from "@/data/portfolio";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [brandHovered, setBrandHovered] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const toggleButtonRef = useRef<HTMLButtonElement | null>(null);
  const { activeSection, scrollToSection, subscribeScroll } = useSmoothScroll();
  const { soundEnabled, bgmEnabled, toggleSound, toggleBgm, toggleAllAudio, playUiHover, playUiClick } = useVoidSound();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const sync = () => setIsScrolled(window.scrollY > 36);
    sync();
    const unsub = subscribeScroll(({ scroll }) => setIsScrolled(scroll > 36));
    window.addEventListener("scroll", sync, { passive: true });
    return () => {
      unsub();
      window.removeEventListener("scroll", sync);
    };
  }, [subscribeScroll]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMenuOpen(false);
        toggleButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const handleAnchorClick = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    event.preventDefault();
    playUiClick();
    setMenuOpen(false);
    scrollToSection(href);
  };

  return (
    <header
      data-sticky-scrolled={isScrolled ? "true" : "false"}
      className={`sticky top-0 z-50 h-16 backdrop-blur-md border-b transition-all duration-300 ${
        isScrolled
          ? "bg-[#0B0A0F]/96 border-[#B469FF]/28 shadow-[0_10px_28px_rgba(0,0,0,0.48)]"
          : "bg-[#0B0A0F]/82 border-[rgba(244,243,247,0.12)]"
      }`}
    >
      <div className="max-w-[1160px] mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-4">
        <a
          href="#beranda"
          onClick={(e) => handleAnchorClick(e, "#beranda")}
          onPointerEnter={() => setBrandHovered(true)}
          onPointerLeave={() => setBrandHovered(false)}
          className="inline-flex items-center gap-2.5 min-h-[44px] min-w-0 text-[#F4F3F7] font-display font-bold text-sm sm:text-base tracking-tight hover:text-[#B469FF] transition-colors"
        >
          <motion.span
            animate={
              brandHovered && !prefersReducedMotion
                ? { rotate: -8, scale: 1.12, y: -1 }
                : { rotate: 0, scale: 1, y: 0 }
            }
            transition={{ type: "spring", stiffness: 420, damping: 20 }}
            className="inline-flex shrink-0"
          >
            <BlackCatMascot variant="mark" interactive={false} />
          </motion.span>
          <span className="truncate">{PORTFOLIO_OWNER.name}</span>
        </a>

        <nav
          aria-label="Navigasi utama"
          onPointerLeave={() => setHoveredHref(null)}
          className="hidden lg:flex items-center gap-1"
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeSection === item.href;
            const isHovered = hoveredHref === item.href;
            return (
              <motion.a
                key={item.href}
                href={item.href}
                onClick={(e) => handleAnchorClick(e, item.href)}
                onPointerEnter={() => {
                  setHoveredHref(item.href);
                  playUiHover();
                }}
                aria-current={isActive ? "location" : undefined}
                whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                transition={{ type: "spring", stiffness: 440, damping: 28 }}
                className={`relative px-3.5 py-2 rounded-[10px] text-sm font-medium transition-colors ${
                  isActive || isHovered ? "text-[#F4F3F7]" : "text-[#A9A5B8]"
                }`}
              >
                {isHovered && (
                  <motion.span
                    layoutId={prefersReducedMotion ? undefined : "nav-hover-pill"}
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-[10px] bg-[#1B1926] border border-[rgba(244,243,247,0.12)] -z-10"
                  />
                )}
                <span className="relative z-10">
                  <LetterRollText text={item.label} />
                </span>
                {isActive && (
                  <motion.span
                    layoutId={prefersReducedMotion ? undefined : "nav-active-underline"}
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute left-3.5 right-3.5 bottom-[2px] h-[2px] bg-[#B469FF] rounded-full"
                  />
                )}
              </motion.a>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleBgm}
            aria-pressed={bgmEnabled}
            data-bgm-toggle
            aria-label={bgmEnabled ? "Matikan musik latar (BGM)" : "Aktifkan musik latar (BGM)"}
            title={bgmEnabled ? "BGM aktif (klik untuk matikan)" : "BGM mati (klik untuk aktifkan)"}
            className={`btn-press inline-flex items-center justify-center w-10 h-10 rounded-[10px] border transition-colors cursor-pointer ${
              bgmEnabled
                ? "border-[#B469FF]/55 bg-[#1B1926] text-[#B469FF] hover:border-[#B469FF]"
                : "border-[rgba(244,243,247,0.14)] text-[#A9A5B8] hover:border-[#B469FF] hover:text-[#F4F3F7]"
            }`}
          >
            <MusicNotes size={18} weight={bgmEnabled ? "duotone" : "regular"} />
          </button>
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundEnabled}
            data-sound-toggle
            aria-label={soundEnabled ? "Matikan efek suara (SFX)" : "Aktifkan efek suara (SFX)"}
            title={soundEnabled ? "SFX aktif (klik untuk matikan)" : "SFX mati (klik untuk aktifkan)"}
            className={`btn-press inline-flex items-center justify-center w-10 h-10 rounded-[10px] border transition-colors cursor-pointer ${
              soundEnabled
                ? "border-[rgba(244,243,247,0.2)] text-[#F4F3F7] hover:border-[#B469FF] hover:text-[#B469FF]"
                : "border-[rgba(244,243,247,0.12)] text-[#A9A5B8] hover:border-[#B469FF] hover:text-[#F4F3F7]"
            }`}
          >
            {soundEnabled ? <SpeakerHigh size={18} weight="duotone" /> : <SpeakerSlash size={18} weight="duotone" />}
          </button>
          <MagneticButton
            as="a"
            strength={5}
            href={PORTFOLIO_OWNER.cvPdfPath}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playUiClick()}
            className="btn-square-fill inline-flex items-center justify-center whitespace-nowrap min-h-[40px] px-4 rounded-[10px] border border-[rgba(244,243,247,0.24)] text-sm font-semibold text-[#F4F3F7]"
          >
            Unduh CV
          </MagneticButton>
        </div>

        <div className="lg:hidden flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleAllAudio}
            aria-pressed={soundEnabled || bgmEnabled}
            aria-label={soundEnabled || bgmEnabled ? "Matikan musik dan efek suara" : "Aktifkan musik dan efek suara"}
            className={`btn-press shrink-0 inline-flex items-center justify-center w-11 h-11 rounded-[10px] border transition-colors ${
              soundEnabled || bgmEnabled
                ? "border-[#B469FF]/55 bg-[#1B1926] text-[#F4F3F7] hover:border-[#B469FF]"
                : "border-[rgba(244,243,247,0.12)] text-[#A9A5B8] hover:border-[#B469FF]"
            }`}
          >
            {soundEnabled || bgmEnabled ? (
              <SpeakerHigh size={20} weight="duotone" />
            ) : (
              <SpeakerSlash size={20} weight="duotone" />
            )}
          </button>
          <button
            ref={toggleButtonRef}
            type="button"
            onClick={() => {
              playUiClick();
              setMenuOpen((prev) => !prev);
            }}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-panel"
            aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            className="btn-press shrink-0 inline-flex items-center justify-center w-11 h-11 rounded-[10px] border border-[rgba(244,243,247,0.18)] text-[#F4F3F7] hover:border-[#B469FF]"
          >
            {menuOpen ? <X size={22} weight="bold" /> : <List size={22} weight="bold" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-nav-panel"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.16, ease: "easeOut" }}
            className="lg:hidden bg-[#0B0A0F] border-b border-[rgba(244,243,247,0.14)] px-5 py-4"
          >
            <nav aria-label="Navigasi mobile" className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleAnchorClick(e, item.href)}
                  className={`flex items-center min-h-[44px] px-3 rounded-[10px] text-base font-medium transition-colors ${
                    activeSection === item.href
                      ? "bg-[#13121A] text-[#B469FF]"
                      : "text-[#F4F3F7] hover:bg-[#13121A]"
                  }`}
                >
                  {item.label}
                </a>
              ))}
              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={toggleBgm}
                  aria-pressed={bgmEnabled}
                  className={`btn-press flex items-center justify-center gap-2 min-h-[44px] px-3 rounded-[10px] border text-sm font-medium ${
                    bgmEnabled
                      ? "border-[#B469FF]/55 bg-[#1B1926] text-[#F4F3F7]"
                      : "border-[rgba(244,243,247,0.14)] text-[#A9A5B8]"
                  }`}
                >
                  <MusicNotes size={17} weight={bgmEnabled ? "duotone" : "regular"} />
                  <span>{bgmEnabled ? "BGM Aktif" : "BGM Mati"}</span>
                </button>
                <button
                  type="button"
                  onClick={toggleSound}
                  aria-pressed={soundEnabled}
                  className={`btn-press flex items-center justify-center gap-2 min-h-[44px] px-3 rounded-[10px] border text-sm font-medium ${
                    soundEnabled
                      ? "border-[#B469FF]/55 bg-[#1B1926] text-[#F4F3F7]"
                      : "border-[rgba(244,243,247,0.14)] text-[#A9A5B8]"
                  }`}
                >
                  {soundEnabled ? <SpeakerHigh size={17} weight="duotone" /> : <SpeakerSlash size={17} weight="duotone" />}
                  <span>{soundEnabled ? "SFX Aktif" : "SFX Mati"}</span>
                </button>
              </div>
              <a
                href={PORTFOLIO_OWNER.cvPdfPath}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMenuOpen(false)}
                className="mt-2 btn-press flex items-center justify-center min-h-[44px] px-4 rounded-[10px] bg-[#B469FF] text-[#0B0A0F] font-semibold text-base hover:bg-[#C58AFF]"
              >
                Unduh CV
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
