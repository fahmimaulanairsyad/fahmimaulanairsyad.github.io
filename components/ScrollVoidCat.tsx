"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import BlackCatMascot from "@/components/BlackCatMascot";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";

/**
 * Multi-frame chibi void cat scroll companion that walks slowly down/up
 * along the right desktop margin synced directly to Lenis scroll velocity.
 */
export default function ScrollVoidCat() {
  const prefersReducedMotion = useReducedMotion();
  const { subscribeScroll } = useSmoothScroll();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const idleTimerRef = useRef<number | null>(null);

  const [visible, setVisible] = useState(false);
  const [walkFrame, setWalkFrame] = useState<0 | 1 | 2 | 3>(0);
  const [walkState, setWalkState] = useState<"idle" | "down" | "up">("idle");

  useEffect(() => {
    if (prefersReducedMotion) {
      setVisible(false);
      return;
    }

    const unsubscribe = subscribeScroll(({ scroll, limit, progress, velocity, direction }) => {
      // Show companion cleanly once user scrolls below Hero and hide right as peeking cat takes over at bottom
      const shouldShow = scroll > 340 && limit - scroll > 220;
      setVisible((prev) => (prev === shouldShow ? prev : shouldShow));

      if (containerRef.current) {
        const travelPx = Math.max(0, (window.innerHeight - 230) * Math.min(1, Math.max(0, progress)));
        containerRef.current.style.transform = `translate3d(0, ${travelPx.toFixed(1)}px, 0)`;
      }

      if (Math.abs(velocity) > 0.1 && direction !== 0) {
        const nextState = direction === 1 ? "down" : "up";
        setWalkState((prev) => (prev === nextState ? prev : nextState));

        // Deterministic stride cycle from scroll offset so down steps 0->1->2->3 and up steps 3->2->1->0 cleanly
        const nextFrame = (Math.floor(Math.max(0, scroll) / 56) % 4) as 0 | 1 | 2 | 3;
        setWalkFrame((prev) => (prev === nextFrame ? prev : nextFrame));

        if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = window.setTimeout(() => {
          setWalkState("idle");
        }, 200);
      }
    });

    return () => {
      unsubscribe();
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    };
  }, [prefersReducedMotion, subscribeScroll]);

  return (
    <div
      ref={containerRef}
      data-scroll-void-cat
      data-walk-frame={walkFrame}
      data-walk-state={walkState}
      aria-hidden={!visible}
      className={`hidden xl:block fixed right-4 top-[88px] z-40 w-[94px] transition-opacity duration-300 ${
        visible ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      }`}
      style={{ willChange: "transform" }}
    >
      <BlackCatMascot
        variant="walk"
        walkFrame={walkFrame}
        walkState={walkState}
        className="w-full"
      />
    </div>
  );
}
