"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { annotate } from "rough-notation";

export interface PenUnderlineProps {
  children: ReactNode;
  color?: string;
  strokeWidth?: number;
  iterations?: number;
  durationMs?: number;
  delayMs?: number;
  className?: string;
}

/**
 * Hand-drawn animated SVG pen underline powered by rough-notation (RoughJS).
 * Re-syncs after webfont load & resize, honors prefers-reduced-motion, and cleans up safely in StrictMode.
 */
export default function PenUnderline({
  children,
  color = "#B469FF",
  strokeWidth = 2.6,
  iterations = 2,
  durationMs = 680,
  delayMs = 120,
  className = "",
}: PenUnderlineProps) {
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let annotation: ReturnType<typeof annotate> | null = null;
    let delayTimer: number | null = null;
    let shown = false;

    const mountAndShow = () => {
      if (shown || !el.isConnected) return;
      shown = true;
      annotation = annotate(el, {
        type: "underline",
        color,
        strokeWidth,
        iterations,
        padding: [0, 2, 2, 2],
        animate: !reduced,
        animationDuration: reduced ? 0 : durationMs,
      });
      annotation.show();
    };

    const scheduleShow = () => {
      if (shown) return;
      if (reduced || delayMs <= 0) {
        mountAndShow();
      } else {
        delayTimer = window.setTimeout(mountAndShow, delayMs);
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        scheduleShow();
        io.disconnect();
      },
      { threshold: 0.3 }
    );
    io.observe(el);

    const resync = () => {
      if (annotation && annotation.isShowing()) {
        annotation.show();
      }
    };
    window.addEventListener("resize", resync, { passive: true });
    document.fonts?.ready.then(resync);

    return () => {
      io.disconnect();
      if (delayTimer) window.clearTimeout(delayTimer);
      window.removeEventListener("resize", resync);
      annotation?.remove();
    };
  }, [color, strokeWidth, iterations, durationMs, delayMs]);

  return (
    <span ref={ref} className={`inline-block align-baseline ${className}`}>
      {children}
    </span>
  );
}
