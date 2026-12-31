"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import BlackCatMascot from "@/components/BlackCatMascot";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { computeCatJourneyPose, type CatJourneyPhase } from "@/lib/catJourneyMath";

interface AnchorMetrics {
  catWidth: number;
  catHeight: number;
  heroDocX: number;
  heroDocY: number;
  contactDocX: number;
  contactDocY: number;
}

/**
 * Single unified roaming Void Cat across the entire portfolio:
 * - Starts perched directly on top of Fahmi's Hero photo box (z-20) at consistent reference size (~206px desktop).
 * - On scroll down: drops off the photo box, slips BEHIND all text/logos (z-[2]), and prowls full corner-to-corner zigzag.
 * - Near bottom: climbs cleanly back up onto the Mari Terhubung (#kontak) ledge (z-20) at the exact same consistent size.
 * - On scroll up: reverses the full journey right back onto Fahmi's Hero photo box.
 */
export default function RoamingVoidCat() {
  const prefersReducedMotion = useReducedMotion();
  const { subscribeScroll } = useSmoothScroll();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const metricsRef = useRef<AnchorMetrics | null>(null);

  const [ready, setReady] = useState(false);
  const [catWidth, setCatWidth] = useState(206);
  const [phase, setPhase] = useState<CatJourneyPhase>("perch");
  const [variant, setVariant] = useState<"perch" | "walk">("perch");
  const [zIndex, setZIndex] = useState<2 | 20>(20);
  const [walkFrame, setWalkFrame] = useState<0 | 1 | 2 | 3>(0);
  const [walkState, setWalkState] = useState<"idle" | "down" | "up">("idle");
  const [facing, setFacing] = useState<"left" | "right">("left");
  const [tiltDeg, setTiltDeg] = useState(0);

  const measureAnchors = useCallback((): AnchorMetrics | null => {
    const heroEl = document.querySelector<HTMLElement>("[data-cat-hero-anchor]");
    const contactEl = document.querySelector<HTMLElement>("[data-cat-contact-anchor]");
    if (!heroEl) return null;

    const scrollY = window.scrollY;
    const hRect = heroEl.getBoundingClientRect();
    const w = Math.max(120, Math.round(hRect.width));
    const h = Math.round(w * (182 / 248));

    let contactDocX = hRect.left;
    let contactDocY = document.documentElement.scrollHeight - h - 220;

    if (contactEl) {
      const cRect = contactEl.getBoundingClientRect();
      // Align right edge of the consistent-size cat flush with the Mari Terhubung right landing anchor
      contactDocX = Math.max(8, cRect.right - w);
      contactDocY = cRect.bottom + scrollY - h;
    }

    const next: AnchorMetrics = {
      catWidth: w,
      catHeight: h,
      heroDocX: hRect.left,
      heroDocY: hRect.top + scrollY,
      contactDocX,
      contactDocY,
    };
    metricsRef.current = next;
    setCatWidth((prev) => (prev === w ? prev : w));
    return next;
  }, []);

  const applyScrollPose = useCallback(
    (scroll: number, limit: number, velocity: number, direction: 1 | -1 | 0) => {
      const metrics = metricsRef.current ?? measureAnchors();
      if (!metrics) return;

      // Under prefers-reduced-motion, keep the single cat calmly docked on the Hero photo box (zero scroll roaming)
      if (prefersReducedMotion) {
        const y = metrics.heroDocY - scroll;
        if (containerRef.current) {
          containerRef.current.style.transform = `translate3d(${metrics.heroDocX.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        }
        setPhase((prev) => (prev === "perch" ? prev : "perch"));
        setVariant((prev) => (prev === "perch" ? prev : "perch"));
        setZIndex((prev) => (prev === 20 ? prev : 20));
        setFacing((prev) => (prev === "left" ? prev : "left"));
        setWalkState((prev) => (prev === "idle" ? prev : "idle"));
        setTiltDeg((prev) => (prev === 0 ? prev : 0));
        setReady(true);
        return;
      }

      const pose = computeCatJourneyPose({
        scroll,
        limit,
        velocity,
        direction,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
        catWidth: metrics.catWidth,
        catHeight: metrics.catHeight,
        heroDocX: metrics.heroDocX,
        heroDocY: metrics.heroDocY,
        contactDocX: metrics.contactDocX,
        contactDocY: metrics.contactDocY,
        edgeMargin: window.innerWidth < 640 ? 8 : 14,
        flights: 4,
        stepPx: 68,
      });

      if (containerRef.current) {
        containerRef.current.style.transform = `translate3d(${pose.x}px, ${pose.y}px, 0)`;
      }

      setReady(true);
      setPhase((prev) => (prev === pose.phase ? prev : pose.phase));
      setVariant((prev) => (prev === pose.variant ? prev : pose.variant));
      setZIndex((prev) => (prev === pose.zIndex ? prev : pose.zIndex));
      setFacing((prev) => (prev === pose.facing ? prev : pose.facing));
      setTiltDeg((prev) => (prev === pose.tiltDeg ? prev : pose.tiltDeg));

      if (pose.walkState !== "idle") {
        setWalkState((prev) => (prev === pose.walkState ? prev : pose.walkState));
        setWalkFrame((prev) => (prev === pose.frame ? prev : pose.frame));

        if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = window.setTimeout(() => {
          setWalkState("idle");
        }, 210);
      } else if (pose.phase === "perch" || pose.phase === "contact") {
        setWalkState((prev) => (prev === "idle" ? prev : "idle"));
      }
    },
    [measureAnchors, prefersReducedMotion]
  );

  useEffect(() => {
    const syncNow = () => {
      measureAnchors();
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      applyScrollPose(window.scrollY, maxScroll, 0, 0);
    };

    syncNow();
    const rafSync = window.requestAnimationFrame(syncNow);
    const settleTimer = window.setTimeout(syncNow, 450);

    const unsubscribe = subscribeScroll(({ scroll, limit, velocity, direction }) => {
      applyScrollPose(scroll, limit, velocity, direction);
    });

    // Also mirror native window.scroll (e.g. instant scrollIntoView or hash jumps)
    const onNativeScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      applyScrollPose(window.scrollY, maxScroll, 0, 0);
    };

    const onResize = () => {
      syncNow();
    };

    window.addEventListener("scroll", onNativeScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => {
        syncNow();
      });
      ro.observe(document.body);
    }

    return () => {
      window.cancelAnimationFrame(rafSync);
      window.clearTimeout(settleTimer);
      unsubscribe();
      window.removeEventListener("scroll", onNativeScroll);
      window.removeEventListener("resize", onResize);
      ro?.disconnect();
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    };
  }, [applyScrollPose, measureAnchors, subscribeScroll]);

  const ariaLabel =
    phase === "contact"
      ? "Maskot kucing void bertengger di bagian Mari Terhubung. Klik untuk melihat reaksinya."
      : phase === "walk" || phase === "takeoff" || phase === "climb"
        ? "Maskot kucing void berjalan zigzag di belakang konten. Klik untuk melihat reaksinya."
        : "Maskot kucing void bertengger di atas bingkai foto. Klik untuk melihat reaksinya.";

  return (
    <div
      ref={containerRef}
      data-roaming-void-cat
      data-cat-phase={phase}
      data-cat-z={zIndex}
      data-walk-frame={walkFrame}
      data-walk-state={walkState}
      data-walk-facing={facing}
      style={{
        width: `${catWidth}px`,
        zIndex,
        willChange: "transform",
      }}
      className={`fixed left-0 top-0 pointer-events-none transition-opacity duration-200 ${
        ready ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Interactive when perched on Hero or Mari Terhubung; non-blocking when prowling behind text/logos */}
      <div className={zIndex === 20 ? "pointer-events-auto" : "pointer-events-none"}>
        <BlackCatMascot
          variant={variant}
          walkFrame={walkFrame}
          walkState={walkState}
          facing={facing}
          tiltDeg={tiltDeg}
          ariaLabel={ariaLabel}
          className="w-full"
        />
      </div>
    </div>
  );
}
