"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import BlackCatMascot from "@/components/BlackCatMascot";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { computeZigzagStairPose } from "@/lib/catZigzagMath";

/**
 * Multi-frame chibi void cat scroll companion that walks in a switchback zigzag
 * staircase pattern (down-left, down-right, and climbs back up in reverse) synced
 * directly to Lenis scroll.
 */
export default function ScrollVoidCat() {
  const prefersReducedMotion = useReducedMotion();
  const { subscribeScroll } = useSmoothScroll();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const idleTimerRef = useRef<number | null>(null);

  const [visible, setVisible] = useState(false);
  const [walkFrame, setWalkFrame] = useState<0 | 1 | 2 | 3>(0);
  const [walkState, setWalkState] = useState<"idle" | "down" | "up">("idle");
  const [facing, setFacing] = useState<"left" | "right">("left");

  useEffect(() => {
    if (prefersReducedMotion) {
      setVisible(false);
      return;
    }

    const unsubscribe = subscribeScroll(({ scroll, limit, progress, velocity, direction }) => {
      // Show companion cleanly once user scrolls below Hero and hide right as peeking cat takes over at bottom
      const shouldShow = scroll > 340 && limit - scroll > 220;
      setVisible((prev) => (prev === shouldShow ? prev : shouldShow));

      // Keep horizontal zigzag amplitude strictly inside the right desktop margin so content is never covered
      const gutter = Math.max(0, (window.innerWidth - 1160) / 2);
      const horizontalSpan = Math.min(62, Math.max(28, gutter - 82));

      const pose = computeZigzagStairPose({
        scroll,
        progress,
        velocity,
        direction,
        viewportHeight: window.innerHeight,
        horizontalSpan,
        flightPx: 360,
        stepPx: 60,
      });

      if (containerRef.current) {
        containerRef.current.style.transform = `translate3d(${pose.x}px, ${pose.y}px, 0)`;
      }

      if (pose.state !== "idle") {
        setWalkState((prev) => (prev === pose.state ? prev : pose.state));
        setWalkFrame((prev) => (prev === pose.frame ? prev : pose.frame));
        setFacing((prev) => (prev === pose.facing ? prev : pose.facing));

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
      data-walk-facing={facing}
      aria-hidden={!visible}
      className={`hidden xl:block fixed right-3 top-[88px] z-40 w-[86px] transition-opacity duration-300 ${
        visible ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      }`}
      style={{ willChange: "transform" }}
    >
      <BlackCatMascot
        variant="walk"
        walkFrame={walkFrame}
        walkState={walkState}
        facing={facing}
        className="w-full"
      />
    </div>
  );
}
