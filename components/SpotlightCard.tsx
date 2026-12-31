"use client";

import type { HTMLAttributes, ReactNode } from "react";

export interface SpotlightCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
}

/**
 * Tactile cursor-following spotlight card using CSS custom properties (--mx, --my).
 * Zero React re-renders on mousemove; gracefully falls back to static border on touch/reduced-motion.
 */
export default function SpotlightCard({
  children,
  className = "",
  onPointerMove,
  ...rest
}: SpotlightCardProps) {
  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") {
      const rect = event.currentTarget.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / Math.max(1, rect.width)) * 100;
      const y = ((event.clientY - rect.top) / Math.max(1, rect.height)) * 100;
      event.currentTarget.style.setProperty("--mx", `${x.toFixed(1)}%`);
      event.currentTarget.style.setProperty("--my", `${y.toFixed(1)}%`);
    }
    onPointerMove?.(event);
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      className={`spotlight-card relative overflow-hidden ${className}`}
      {...rest}
    >
      <div className="relative z-[1]">{children}</div>
    </div>
  );
}
