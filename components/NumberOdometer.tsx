"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

export interface NumberOdometerProps {
  /** Exact text containing digits to roll (e.g. "3.54", "8.8", "10", "5"). Non-digits stay static. */
  value: string;
  className?: string;
}

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

/**
 * Mechanical vertical digit-drum odometer triggered once when entering viewport.
 * Honors prefers-reduced-motion and preserves clean accessible text via aria-label.
 */
export default function NumberOdometer({ value, className = "" }: NumberOdometerProps) {
  const prefersReducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLSpanElement | null>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) {
      setActive(true);
      return;
    }
    const el = rootRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setActive(true);
        io.disconnect();
      },
      { threshold: 0.45 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [prefersReducedMotion]);

  // Keep DOM tree identical between SSR and first client render to avoid React hydration #418
  let digitCount = 0;

  return (
    <span
      ref={rootRef}
      aria-label={value}
      className={`inline-flex items-baseline tabular-nums ${className}`}
    >
      {Array.from(value).map((ch, idx) => {
        if (!/^\d$/.test(ch)) {
          return (
            <span key={`sep-${idx}`} aria-hidden="true" className="inline-block">
              {ch}
            </span>
          );
        }

        const targetDigit = parseInt(ch, 10);
        const delayMs = digitCount * 110;
        digitCount += 1;
        const instant = Boolean(prefersReducedMotion);

        return (
          <span
            key={`d-${idx}`}
            aria-hidden="true"
            className="inline-block overflow-hidden h-[1.1em] leading-[1.1em] align-baseline"
          >
            <span
              className="flex flex-col will-change-transform"
              style={{
                transform: active || instant ? `translateY(-${targetDigit * 10}%)` : "translateY(0%)",
                transition: instant
                  ? "none"
                  : `transform 780ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms`,
              }}
            >
              {DIGITS.map((d) => (
                <span key={d} className="block h-[1.1em] leading-[1.1em] text-center">
                  {d}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
