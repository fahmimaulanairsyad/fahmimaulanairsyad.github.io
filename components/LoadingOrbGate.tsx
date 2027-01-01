"use client";

import { useEffect, useState } from "react";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import {
  ACHIEVEMENTS,
  ACTIVITIES,
  CONTACT_CHANNELS,
  EDUCATION,
  PORTFOLIO_OWNER,
  PROJECTS,
  SKILL_GROUPS,
} from "@/data/portfolio";

const CORE_ASSET_URLS = Array.from(
  new Set([
    PORTFOLIO_OWNER.portraitPath,
    ...PROJECTS.map((p) => p.screenshots[0]?.src).filter(Boolean),
    ...EDUCATION.map((e) => e.logoPath),
    ...ACHIEVEMENTS.map((a) => a.logoPath),
    ...ACTIVITIES.flatMap((a) => [a.logoPath, a.secondaryLogoPath].filter(Boolean) as string[]),
    ...CONTACT_CHANNELS.map((c) => c.iconSrc),
    ...SKILL_GROUPS.flatMap((g) => g.items.map((i) => i.iconSrc).filter(Boolean) as string[]),
  ])
);

const MIN_VISIBLE_MS = 520;
const SAFETY_TIMEOUT_MS = 6000;
const RING_RADIUS = 52;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export default function LoadingOrbGate() {
  const { pauseScroll, resumeScroll } = useSmoothScroll();
  const [phase, setPhase] = useState<"loading" | "leaving" | "done">("loading");
  const [displayPct, setDisplayPct] = useState(0);

  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    pauseScroll();

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const startTime = performance.now();

    const totalUnits = CORE_ASSET_URLS.length + 2; // +fonts +window.load
    let doneUnits = 0;
    let finished = false;
    let realPct = 0;
    let currentDisplay = 0;
    let rafId = 0;
    let exitTimer = 0;

    const recompute = () => {
      realPct = Math.min(100, Math.round((doneUnits / totalUnits) * 100));
    };

    const tick = () => {
      if (reduced) {
        currentDisplay = realPct;
      } else {
        const diff = realPct - currentDisplay;
        currentDisplay = Math.abs(diff) < 0.35 ? realPct : currentDisplay + diff * 0.16;
      }
      setDisplayPct(Math.round(currentDisplay));

      const elapsed = performance.now() - startTime;
      const canFinish = realPct >= 100 && currentDisplay >= 99.5 && (reduced || elapsed >= MIN_VISIBLE_MS);

      if (canFinish && !finished) {
        finished = true;
        setDisplayPct(100);
        setPhase("leaving");
        document.body.style.overflow = prevBodyOverflow;
        document.documentElement.style.overflow = prevHtmlOverflow;
        resumeScroll();
        window.dispatchEvent(new Event("portfolio:ready"));

        exitTimer = window.setTimeout(
          () => setPhase("done"),
          reduced ? 0 : 420
        );
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const markDone = () => {
      if (doneUnits < totalUnits) {
        doneUnits += 1;
        recompute();
      }
    };

    // 1. Track Web Fonts
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(markDone, markDone);
    } else {
      markDone();
    }

    // 2. Track window load
    let onWinLoad: (() => void) | null = null;
    if (document.readyState === "complete") {
      markDone();
    } else {
      onWinLoad = () => markDone();
      window.addEventListener("load", onWinLoad, { once: true });
    }

    // 3. Eagerly preload core page visual assets (portrait, project covers, logos, icons)
    const loaders: HTMLImageElement[] = [];
    CORE_ASSET_URLS.forEach((src) => {
      const img = new window.Image();
      let settled = false;
      const settle = () => {
        if (settled) return;
        settled = true;
        markDone();
      };
      img.onload = settle;
      img.onerror = settle;
      img.src = src;
      if (img.complete) settle();
      loaders.push(img);
    });

    // Safety fallback so slow/blocked assets never trap the user permanently
    const safetyTimer = window.setTimeout(() => {
      doneUnits = totalUnits;
      realPct = 100;
    }, SAFETY_TIMEOUT_MS);

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(safetyTimer);
      window.clearTimeout(exitTimer);
      if (onWinLoad) window.removeEventListener("load", onWinLoad);
      loaders.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      resumeScroll();
    };
  }, [pauseScroll, resumeScroll]);

  if (phase === "done") return null;

  const dashOffset = RING_CIRCUMFERENCE * (1 - displayPct / 100);
  const isLeaving = phase === "leaving";

  return (
    <div
      data-loading-orb-gate
      data-phase={phase}
      role="status"
      aria-live="polite"
      aria-busy={!isLeaving}
      aria-label={`Memuat konten portofolio ${displayPct} persen`}
      className={`loading-orb-gate fixed inset-0 z-[140] flex flex-col items-center justify-center bg-[#0B0A0F] transition-[opacity,transform] duration-[420ms] ease-out ${
        isLeaving ? "opacity-0 scale-[1.03] pointer-events-none" : "opacity-100 scale-100"
      }`}
    >
      {/* Subtle radial obsidian depth behind orb */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute w-[360px] h-[360px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(180, 105, 255, 0.14) 0%, rgba(19, 18, 26, 0.25) 45%, rgba(11, 10, 15, 0) 72%)",
        }}
      />

      <div className="relative flex flex-col items-center gap-6">
        {/* Crystal Void Loading Orb */}
        <div className="relative w-[132px] h-[132px] flex items-center justify-center">
          {/* Outer progress SVG ring */}
          <svg
            width="132"
            height="132"
            viewBox="0 0 132 132"
            className="absolute inset-0 -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="66"
              cy="66"
              r={RING_RADIUS}
              fill="none"
              stroke="rgba(244, 243, 247, 0.10)"
              strokeWidth="2.5"
            />
            <circle
              cx="66"
              cy="66"
              r={RING_RADIUS}
              fill="none"
              stroke="#B469FF"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
            />
          </svg>

          {/* Tilted orbiting ring A */}
          <div aria-hidden="true" className="orb-ring-a absolute w-[96px] h-[96px] rounded-full border border-[#B469FF]/40">
            <span className="absolute -top-[3px] left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#E9D5FF]" />
          </div>

          {/* Tilted orbiting ring B */}
          <div aria-hidden="true" className="orb-ring-b absolute w-[86px] h-[86px] rounded-full border border-[rgba(244,243,247,0.20)]">
            <span className="absolute -bottom-[2.5px] left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#B469FF]" />
          </div>

          {/* Inner cosmic void sphere */}
          <div aria-hidden="true" className="orb-core relative w-[58px] h-[58px] rounded-full overflow-hidden border border-[#B469FF]/55 shadow-[0_0_28px_rgba(180,105,255,0.28)]">
            <span className="orb-core-swirl absolute inset-[-20%]" />
            <span
              className="absolute inset-0 rounded-full"
              style={{
                background:
                  "radial-gradient(circle at 34% 30%, rgba(244, 243, 247, 0.42) 0%, rgba(180, 105, 255, 0.28) 26%, rgba(16, 12, 28, 0.88) 68%, rgba(8, 6, 14, 0.98) 100%)",
              }}
            />
          </div>
        </div>

        {/* Crisp progress readout */}
        <div className="flex flex-col items-center gap-1 text-center">
          <p className="font-mono text-sm font-medium text-[#F4F3F7] tabular-nums tracking-[0.06em]">
            {displayPct}%
          </p>
          <p className="font-sans text-xs text-[#A9A5B8] tracking-[0.02em]">
            {displayPct >= 100 ? "Siap" : "Memuat portofolio"}
          </p>
        </div>
      </div>
    </div>
  );
}
