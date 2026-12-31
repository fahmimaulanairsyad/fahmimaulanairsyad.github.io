"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import BlackCatMascot, { type CatRigHandle } from "@/components/BlackCatMascot";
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

interface DampedTarget {
  x: number;
  y: number;
  walkBlend: number;
  stridePhase: number;
  tiltDeg: number;
  facing: "left" | "right";
  isMoving: boolean;
}

/**
 * Single unified smoothly-damped roaming shadow-void cat across the entire portfolio:
 * - Drives ONE articulated BlackCatMascot rig at 60fps via damped RAF interpolation (zero abrupt pose snaps!).
 * - Starts crouched atop Fahmi's Hero photo box (z-20) at consistent reference size (~206px desktop).
 * - Smoothly stands up (walkBlend 0 -> 1), slips BEHIND all text & logos (z-[2]), prowls corner-to-corner zigzag.
 * - Smoothly climbs onto Mari Terhubung (#kontak, z-20) and folds back into its crouched perch (walkBlend 1 -> 0).
 */
export default function RoamingVoidCat() {
  const prefersReducedMotion = useReducedMotion();
  const { subscribeScroll } = useSmoothScroll();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<CatRigHandle | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const metricsRef = useRef<AnchorMetrics | null>(null);

  const curRef = useRef<DampedTarget | null>(null);
  const targetRef = useRef<DampedTarget | null>(null);
  const rafIdRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  const [ready, setReady] = useState(false);
  const [catWidth, setCatWidth] = useState(206);
  const [phase, setPhase] = useState<CatJourneyPhase>("perch");
  const [zIndex, setZIndex] = useState<2 | 20>(20);
  const [walkFrame, setWalkFrame] = useState<0 | 1 | 2 | 3>(0);
  const [walkState, setWalkState] = useState<"idle" | "down" | "up">("idle");
  const [facing, setFacing] = useState<"left" | "right">("left");

  const writeVisuals = useCallback((state: DampedTarget) => {
    if (containerRef.current) {
      containerRef.current.style.transform = `translate3d(${state.x.toFixed(1)}px, ${state.y.toFixed(1)}px, 0)`;
    }
    rigRef.current?.applyRig({
      walkBlend: state.walkBlend,
      stridePhase: state.stridePhase,
      isMoving: state.isMoving,
      tiltDeg: state.tiltDeg,
      facing: state.facing,
    });
  }, []);

  const tickDamping = useCallback(
    (now: number) => {
      rafIdRef.current = 0;
      const cur = curRef.current;
      const tgt = targetRef.current;
      if (!cur || !tgt) return;

      const dtMs = lastTimeRef.current > 0 ? Math.min(48, Math.max(4, now - lastTimeRef.current)) : 16;
      lastTimeRef.current = now;

      // Frame-rate-independent smooth damping (16ms -> ~0.22 blend for silky yet responsive motion)
      const alphaPos = 1 - Math.pow(0.78, dtMs / 16);
      const alphaStance = 1 - Math.pow(0.84, dtMs / 16);

      cur.x += (tgt.x - cur.x) * alphaPos;
      cur.y += (tgt.y - cur.y) * alphaPos;
      cur.walkBlend += (tgt.walkBlend - cur.walkBlend) * alphaStance;
      cur.stridePhase += (tgt.stridePhase - cur.stridePhase) * alphaPos;
      cur.tiltDeg += (tgt.tiltDeg - cur.tiltDeg) * alphaStance;
      cur.facing = tgt.facing;
      cur.isMoving = tgt.isMoving || Math.abs(tgt.x - cur.x) > 1.2 || Math.abs(tgt.y - cur.y) > 1.2;

      writeVisuals(cur);

      const settled =
        Math.abs(tgt.x - cur.x) < 0.25 &&
        Math.abs(tgt.y - cur.y) < 0.25 &&
        Math.abs(tgt.walkBlend - cur.walkBlend) < 0.004 &&
        Math.abs(tgt.tiltDeg - cur.tiltDeg) < 0.12 &&
        Math.abs(tgt.stridePhase - cur.stridePhase) < 0.01 &&
        !tgt.isMoving;

      if (!settled) {
        rafIdRef.current = window.requestAnimationFrame(tickDamping);
      } else {
        cur.x = tgt.x;
        cur.y = tgt.y;
        cur.walkBlend = tgt.walkBlend;
        cur.stridePhase = tgt.stridePhase;
        cur.tiltDeg = tgt.tiltDeg;
        cur.isMoving = false;
        writeVisuals(cur);
        lastTimeRef.current = 0;
      }
    },
    [writeVisuals]
  );

  const kickDamping = useCallback(
    (nextTarget: DampedTarget, immediate = false) => {
      targetRef.current = nextTarget;
      if (immediate || !curRef.current) {
        curRef.current = { ...nextTarget };
        writeVisuals(curRef.current);
        return;
      }
      if (!rafIdRef.current) {
        lastTimeRef.current = performance.now();
        rafIdRef.current = window.requestAnimationFrame(tickDamping);
      }
    },
    [tickDamping, writeVisuals]
  );

  const measureAnchors = useCallback((): AnchorMetrics | null => {
    const heroEl = document.querySelector<HTMLElement>("[data-cat-hero-anchor]");
    const contactEl = document.querySelector<HTMLElement>("[data-cat-contact-anchor]");
    if (!heroEl) return null;

    const scrollY = window.scrollY;
    const hRect = heroEl.getBoundingClientRect();
    const w = Math.max(120, Math.round(hRect.width));
    const h = Math.round(w * (196 / 260));

    let contactDocX = hRect.left;
    let contactDocY = document.documentElement.scrollHeight - h - 220;

    if (contactEl) {
      const cRect = contactEl.getBoundingClientRect();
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
    (scroll: number, limit: number, velocity: number, direction: 1 | -1 | 0, immediate = false) => {
      const metrics = metricsRef.current ?? measureAnchors();
      if (!metrics) return;

      if (prefersReducedMotion) {
        const y = metrics.heroDocY - scroll;
        kickDamping(
          {
            x: metrics.heroDocX,
            y,
            walkBlend: 0,
            stridePhase: 0,
            tiltDeg: 0,
            facing: "left",
            isMoving: false,
          },
          true
        );
        setPhase((prev) => (prev === "perch" ? prev : "perch"));
        setZIndex((prev) => (prev === 20 ? prev : 20));
        setFacing((prev) => (prev === "left" ? prev : "left"));
        setWalkState((prev) => (prev === "idle" ? prev : "idle"));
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
        cyclePx: 240,
      });

      kickDamping(
        {
          x: pose.x,
          y: pose.y,
          walkBlend: pose.walkBlend,
          stridePhase: pose.stridePhase,
          tiltDeg: pose.tiltDeg,
          facing: pose.facing,
          isMoving: pose.walkState !== "idle",
        },
        immediate
      );

      setReady(true);
      setPhase((prev) => (prev === pose.phase ? prev : pose.phase));
      setZIndex((prev) => (prev === pose.zIndex ? prev : pose.zIndex));
      setFacing((prev) => (prev === pose.facing ? prev : pose.facing));
      setWalkFrame((prev) => (prev === pose.frame ? prev : pose.frame));

      if (pose.walkState !== "idle") {
        setWalkState((prev) => (prev === pose.walkState ? prev : pose.walkState));
        if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = window.setTimeout(() => {
          setWalkState("idle");
          if (targetRef.current) {
            targetRef.current = { ...targetRef.current, isMoving: false };
            if (!rafIdRef.current) {
              lastTimeRef.current = performance.now();
              rafIdRef.current = window.requestAnimationFrame(tickDamping);
            }
          }
        }, 210);
      } else if (pose.phase === "perch" || pose.phase === "contact") {
        setWalkState((prev) => (prev === "idle" ? prev : "idle"));
      }
    },
    [kickDamping, measureAnchors, prefersReducedMotion, tickDamping]
  );

  useEffect(() => {
    const syncNow = (immediate: boolean) => {
      measureAnchors();
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      applyScrollPose(window.scrollY, maxScroll, 0, 0, immediate);
    };

    syncNow(true);
    const rafSync = window.requestAnimationFrame(() => syncNow(true));
    const settleTimer = window.setTimeout(() => syncNow(true), 450);

    const unsubscribe = subscribeScroll(({ scroll, limit, velocity, direction }) => {
      applyScrollPose(scroll, limit, velocity, direction, false);
    });

    const onNativeScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      applyScrollPose(window.scrollY, maxScroll, 0, 0, false);
    };

    const onResize = () => {
      syncNow(true);
    };

    window.addEventListener("scroll", onNativeScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => {
        syncNow(true);
      });
      ro.observe(document.body);
    }

    return () => {
      window.cancelAnimationFrame(rafSync);
      window.clearTimeout(settleTimer);
      if (rafIdRef.current) window.cancelAnimationFrame(rafIdRef.current);
      unsubscribe();
      window.removeEventListener("scroll", onNativeScroll);
      window.removeEventListener("resize", onResize);
      ro?.disconnect();
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    };
  }, [applyScrollPose, measureAnchors, subscribeScroll]);

  const ariaLabel =
    phase === "contact"
      ? "Maskot kucing bayangan void bertengger di bagian Mari Terhubung. Klik untuk melihat reaksinya."
      : phase === "walk" || phase === "takeoff" || phase === "climb"
        ? "Maskot kucing bayangan void berjalan zigzag di belakang konten. Klik untuk melihat reaksinya."
        : "Maskot kucing bayangan void bertengger di atas bingkai foto. Klik untuk melihat reaksinya.";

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
      <div className={zIndex === 20 ? "pointer-events-auto" : "pointer-events-none"}>
        <BlackCatMascot
          ref={rigRef}
          variant="full"
          ariaLabel={ariaLabel}
          className="w-full"
        />
      </div>
    </div>
  );
}
