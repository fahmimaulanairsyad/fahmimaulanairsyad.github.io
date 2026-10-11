'use client';

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";

type CursorPlaygroundProps = {
  children?: ReactNode;
  className?: string;
};

function clamp120(v: number) {
  return Math.max(-120, Math.min(120, v));
}

export default function CursorPlayground({
  children,
  className = "",
}: CursorPlaygroundProps) {
  const reduce = useReducedMotion();
  const [coarse, setCoarse] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const followerX = useSpring(mx, { stiffness: 100, damping: 20 });
  const followerY = useSpring(my, { stiffness: 100, damping: 20 });
  const avoidX = useTransform(mx, (v) => clamp120(-v));
  const avoidY = useTransform(my, (v) => clamp120(-v));

  useEffect(() => {
    const query = window.matchMedia("(pointer: coarse)");
    const sync = () => setCoarse(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  function handleMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (reduce || coarse) return;
    const el = boxRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    mx.set(e.clientX - (rect.left + rect.width / 2));
    my.set(e.clientY - (rect.top + rect.height / 2));
  }

  function handleLeave() {
    mx.set(0);
    my.set(0);
  }

  const shell =
    "relative flex min-h-[420px] items-center justify-center overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6";

  if (reduce || coarse) {
    return (
      <div ref={boxRef} className={`${shell} ${className}`.trim()}>
        <div
          aria-hidden="true"
          className="absolute left-8 top-8 h-24 w-24 rounded-full bg-[var(--accent)] opacity-20"
        />
        <span
          aria-hidden="true"
          className="absolute right-8 top-8 rounded-full border border-[var(--line)] bg-[var(--bg)] px-4 py-2 text-xs font-semibold"
        >
          Halo
        </span>
        <div className="relative z-10">{children}</div>
      </div>
    );
  }

  return (
    <div
      ref={boxRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`${shell} ${className}`.trim()}
    >
      <motion.div
        aria-hidden="true"
        style={{ x: followerX, y: followerY }}
        className="absolute left-1/2 top-1/2 -ml-14 -mt-14 h-28 w-28 rounded-full bg-[var(--accent)] opacity-20"
      />
      <motion.span
        aria-hidden="true"
        style={{ x: avoidX, y: avoidY }}
        className="absolute right-8 top-8 rounded-full border border-[var(--line)] bg-[var(--bg)] px-4 py-2 text-xs font-semibold"
      >
        Halo
      </motion.span>
      <div className="relative z-10">{children}</div>
    </div>
  );
}
