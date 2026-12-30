"use client";

import { useEffect, useState } from "react";
import { List, X } from "@phosphor-icons/react";
import BlackCatMascot from "@/components/BlackCatMascot";
import { NAV_LINKS, PORTFOLIO_OWNER } from "@/data/portfolio";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-50 h-16 bg-[#0B0A0F]/92 backdrop-blur-md border-b border-[rgba(244,243,247,0.12)]">
      <div className="max-w-[1160px] mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-4">
        <a
          href="#beranda"
          className="inline-flex items-center gap-2.5 min-h-[44px] text-[#F4F3F7] font-display font-bold text-base tracking-tight hover:text-[#B469FF] transition-colors"
        >
          <BlackCatMascot variant="mark" interactive={false} />
          <span>Fahmi Irsyad</span>
        </a>

        <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#A9A5B8] hover:text-[#F4F3F7] transition-colors py-2"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center">
          <a
            href={PORTFOLIO_OWNER.cvPdfPath}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-press inline-flex items-center justify-center min-h-[40px] px-4 rounded-[10px] border border-[rgba(244,243,247,0.24)] text-sm font-semibold text-[#F4F3F7] hover:border-[#B469FF] hover:text-[#B469FF]"
          >
            Unduh CV
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-panel"
          aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="md:hidden btn-press inline-flex items-center justify-center w-11 h-11 rounded-[10px] border border-[rgba(244,243,247,0.18)] text-[#F4F3F7] hover:border-[#B469FF]"
        >
          {menuOpen ? <X size={22} weight="bold" /> : <List size={22} weight="bold" />}
        </button>
      </div>

      {menuOpen && (
        <div
          id="mobile-nav-panel"
          className="md:hidden bg-[#0B0A0F] border-b border-[rgba(244,243,247,0.14)] px-5 py-4"
        >
          <nav aria-label="Navigasi mobile" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="flex items-center min-h-[44px] px-3 rounded-[10px] text-base font-medium text-[#F4F3F7] hover:bg-[#13121A]"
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
        </div>
      )}
    </header>
  );
}
