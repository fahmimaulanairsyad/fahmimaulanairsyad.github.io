"use client";

import { useRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

type BaseProps = {
  children: ReactNode;
  className?: string;
  strength?: number;
};

type MagneticAnchorProps = BaseProps & {
  as: "a";
} & AnchorHTMLAttributes<HTMLAnchorElement>;

type MagneticButtonElementProps = BaseProps & {
  as?: "button";
} & ButtonHTMLAttributes<HTMLButtonElement>;

export type MagneticButtonProps = MagneticAnchorProps | MagneticButtonElementProps;

export default function MagneticButton(props: MagneticButtonProps) {
  const { children, className = "", strength = 6 } = props;
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef<HTMLElement | null>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 320, damping: 22, mass: 0.45 });
  const y = useSpring(rawY, { stiffness: 320, damping: 22, mass: 0.45 });

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion || event.pointerType !== "mouse" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const relX = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    rawX.set(Math.max(-1, Math.min(1, relX)) * strength);
    rawY.set(Math.max(-1, Math.min(1, relY)) * strength);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  if (props.as === "a") {
    const { as: _as, strength: _s, children: _c, className: _cl, ...anchorProps } = props;
    return (
      <motion.a
        ref={(el) => {
          ref.current = el;
        }}
        style={prefersReducedMotion ? undefined : { x, y }}
        whileHover={prefersReducedMotion ? undefined : { y: -2 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.965 }}
        transition={{ type: "spring", stiffness: 420, damping: 26 }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={className}
        {...(anchorProps as Record<string, unknown>)}
      >
        {children}
      </motion.a>
    );
  }

  const { as: _as, strength: _s, children: _c, className: _cl, ...buttonProps } = props;
  return (
    <motion.button
      ref={(el) => {
        ref.current = el;
      }}
      style={prefersReducedMotion ? undefined : { x, y }}
      whileHover={prefersReducedMotion ? undefined : { y: -2 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.965 }}
      transition={{ type: "spring", stiffness: 420, damping: 26 }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={className}
      {...(buttonProps as Record<string, unknown>)}
    >
      {children}
    </motion.button>
  );
}
