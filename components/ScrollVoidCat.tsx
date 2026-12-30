"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import BlackCatMascot from "@/components/BlackCatMascot";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { computeZigzagStairPose } from "@/lib/catZigzagMath";

const CAT_WIDTH_PX = 94;
const EDGE_MARGIN_PX = 16;

/**
 * Full-viewport switchback zigzag staircase scroll companion:
 * walks diagonally from the far right corner all the way to the far left corner,
 * turns around, and walks back across to the far right corner synced to Lenis scroll.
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
      // Show companion once scrolled below Hero and fade cleanly before peeking cat takes over at #kontak
      const shouldShow = scroll > 320 && limit - scroll > 220;
      setVisible((prev) => (prev === shouldShow ? prev : shouldShow));

      // Full corner-to-corner horizontal sweep across the viewport (far right corner <-> far left corner)
      const horizontalSpan = Math.max(0, window.innerWidth - CAT_WIDTH_PX - EDGE_MARGIN_PX * 2);

      const pose = computeZigzagStairPose({
        scroll,
        progress,
        velocity,
        direction,
        viewportHeight: window.innerHeight,
        horizontalSpan,
        startScroll: 320,
        flightPx: 950,
        stepPx: 68,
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
        }, 210);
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
      className={`hidden md:block fixed left-4 top-[88px] z-30 w-[94px] transition-opacity duration-300 pointer-events-none ${
        visible ? "opacity-100" : "opacity-0"
      }`}
      style={{ willChange: "transform" }}
    >
      <div className={visible ? "pointer-events-auto" : "pointer-events-none"}>
        <BlackCatMascot
          variant="walk"
          walkFrame={walkFrame}
          walkState={walkState}
          facing={facing}
          className="w-full"
        />
      </div>
    </div>
  );
}
