'use client';

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

type JellyButtonProps = {
  children: ReactNode;
  href?: string;
  variant?: "primary" | "secondary";
  className?: string;
  ariaLabel?: string;
};

export default function JellyButton({
  children,
  href,
  variant = "primary",
  className = "",
  ariaLabel,
}: JellyButtonProps) {
  const reduce = useReducedMotion();

  const base =
    "inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition-opacity";
  const tone =
    variant === "primary"
      ? "bg-[var(--accent)] text-zinc-50 shadow-[0_8px_24px_-12px_rgba(46,107,238,0.6)] hover:opacity-90"
      : "border border-white/15 bg-white/10 text-[var(--fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] backdrop-blur-md hover:bg-white/15";
  const cls = `${base} ${tone} ${className}`.trim();

  if (reduce) {
    if (href) {
      return (
        <a href={href} className={cls} aria-label={ariaLabel}>
          {children}
        </a>
      );
    }
    return (
      <button type="button" className={cls} aria-label={ariaLabel}>
        {children}
      </button>
    );
  }

  if (href) {
    return (
      <motion.a
        href={href}
        className={cls}
        aria-label={ariaLabel}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.96, y: -1 }}
        transition={{ type: "spring", stiffness: 400, damping: 17 }}
      >
        {children}
      </motion.a>
    );
  }

  return (
    <motion.button
      type="button"
      className={cls}
      aria-label={ariaLabel}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.96, y: -1 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
    >
      {children}
    </motion.button>
  );
}
