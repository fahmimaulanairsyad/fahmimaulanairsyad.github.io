"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { List, X } from "@phosphor-icons/react";
import BlackCatMascot from "@/components/BlackCatMascot";
import MagneticButton from "@/components/MagneticButton";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { NAV_LINKS, PORTFOLIO_OWNER } from "@/data/portfolio";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleButtonRef = useRef<HTMLButtonElement | null>(null);
  const { activeSection, scrollToSection } = useSmoothScroll();
  const prefersReducedMotion = useReducedMotion();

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
    setMenuOpen(false);
    scrollToSection(href);
  };

  return (
    <header className="sticky top-0 z-50 h-16 bg-[#0B0A0F]/92 backdrop-blur-md border-b border-[rgba(244,243,247,0.12)]">
      <div className="max-w-[1160px] mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-4">
        <a
          href="#beranda"
          onClick={(e) => handleAnchorClick(e, "#beranda")}
          className="inline-flex items-center gap-2.5 min-h-[44px] min-w-0 text-[#F4F3F7] font-display font-bold text-sm sm:text-base tracking-tight hover:text-[#B469FF] transition-colors"
        >
          <BlackCatMascot variant="mark" interactive={false} className="shrink-0" />
          <span className="truncate">{PORTFOLIO_OWNER.name}</span>
        </a>

        <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => {
            const isActive = activeSection === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleAnchorClick(e, item.href)}
                aria-current={isActive ? "location" : undefined}
                className={`relative text-sm font-medium transition-colors py-2 ${
                  isActive ? "text-[#F4F3F7]" : "text-[#A9A5B8] hover:text-[#F4F3F7]"
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId={prefersReducedMotion ? undefined : "nav-active-underline"}
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute left-0 right-0 -bottom-[2px] h-[2px] bg-[#B469FF] rounded-full"
                  />
                )}
              </a>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center">
          <MagneticButton
            as="a"
            strength={5}
            href={PORTFOLIO_OWNER.cvPdfPath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center min-h-[40px] px-4 rounded-[10px] border border-[rgba(244,243,247,0.24)] text-sm font-semibold text-[#F4F3F7] hover:border-[#B469FF] hover:text-[#B469FF] transition-colors"
          >
            Unduh CV
          </MagneticButton>
        </div>

        <button
          ref={toggleButtonRef}
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-panel"
          aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="md:hidden btn-press shrink-0 inline-flex items-center justify-center w-11 h-11 rounded-[10px] border border-[rgba(244,243,247,0.18)] text-[#F4F3F7] hover:border-[#B469FF]"
        >
          {menuOpen ? <X size={22} weight="bold" /> : <List size={22} weight="bold" />}
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-nav-panel"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.16, ease: "easeOut" }}
            className="md:hidden bg-[#0B0A0F] border-b border-[rgba(244,243,247,0.14)] px-5 py-4"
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
