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
  phase: CatJourneyPhase;
  climbBlend: number;
  leapBlend: number;
  sitBlend: number;
  portalScale: number;
  portalOpacity: number;
  riftActive: boolean;
  riftX: number;
  riftY: number;
  riftOpen: number;
  stridePhase: number;
  tiltDeg: number;
  facing: "left" | "right";
  isMoving: boolean;
}

/**
 * Single unified smoothly-damped roaming shadow-void cat across the entire portfolio:
 * - Starts climbing/clinging atop Fahmi's Hero photo box (z-20, climbBlend=1) at consistent reference size (~213px desktop).
 * - Launches off with an anticipation crouch + gravity parabolic leap (leapBlend) and drops BEHIND text & logos (z-[2]).
 * - Performs Parkour parabolic leaps across the 4 alternating Projects, then executes two Yve Void Shadow-Step Rift portals
 *   across Pendidikan -> Keterampilan -> Prestasi -> Organisasi (diving into a crisp geometric void slash and emerging on the opposite side).
 * - Performs a final parabolic leap up onto Mari Terhubung (#kontak, z-20) and folds smoothly into a proud upright sitting pose (sitBlend=1).
 */
export default function RoamingVoidCat() {
  const prefersReducedMotion = useReducedMotion();
  const { subscribeScroll } = useSmoothScroll();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const riftRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<CatRigHandle | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const metricsRef = useRef<AnchorMetrics | null>(null);

  const curRef = useRef<DampedTarget | null>(null);
  const targetRef = useRef<DampedTarget | null>(null);
  const rafIdRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  const [ready, setReady] = useState(false);
  const [catWidth, setCatWidth] = useState(213);
  const [phase, setPhase] = useState<CatJourneyPhase>("climb_hero");
  const [zIndex, setZIndex] = useState<2 | 20>(20);
  const [walkFrame, setWalkFrame] = useState<0 | 1 | 2 | 3>(0);
  const [walkState, setWalkState] = useState<"idle" | "down" | "up">("idle");
  const [facing, setFacing] = useState<"left" | "right">("left");
  const [leapAttr, setLeapAttr] = useState("0");
  const [sitAttr, setSitAttr] = useState("0");
  const [climbAttr, setClimbAttr] = useState("1");
  const [riftAttr, setRiftAttr] = useState("false");

  const writeVisuals = useCallback((state: DampedTarget) => {
    if (containerRef.current) {
      const sc = Math.max(0.1, state.portalScale);
      containerRef.current.style.transform = `translate3d(${state.x.toFixed(1)}px, ${state.y.toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;
      containerRef.current.style.opacity = state.portalOpacity.toFixed(3);
    }

    if (riftRef.current) {
      const open = Math.max(0, Math.min(1, state.riftOpen));
      if (open < 0.02) {
        riftRef.current.style.opacity = "0";
        riftRef.current.style.transform = `translate3d(${(state.riftX - 38).toFixed(1)}px, ${(state.riftY - 76).toFixed(1)}px, 0) scale(0.05, 0.2)`;
      } else {
        const sx = 0.25 + open * 0.75;
        const sy = 0.35 + open * 0.65;
        riftRef.current.style.opacity = Math.min(1, open * 1.25).toFixed(3);
        riftRef.current.style.transform = `translate3d(${(state.riftX - 38).toFixed(1)}px, ${(state.riftY - 76).toFixed(1)}px, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
      }
    }

    rigRef.current?.applyRig({
      climbBlend: state.climbBlend,
      leapBlend: state.leapBlend,
      sitBlend: state.sitBlend,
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

      // Critical Void Rift teleport snap: when crossing entry -> exit rift across screen, snap position while invisible
      // so the cat cleanly emerges from the exit rift instead of flying backward across the viewport!
      const jumpDist = Math.hypot(tgt.x - cur.x, tgt.y - cur.y);
      const crossingPortal =
        jumpDist > 260 &&
        (tgt.phase === "void_step" || cur.phase === "void_step" || cur.portalOpacity < 0.14 || tgt.portalOpacity < 0.14);

      if (crossingPortal) {
        cur.x = tgt.x;
        cur.y = tgt.y;
        cur.portalScale = tgt.portalScale;
        cur.portalOpacity = tgt.portalOpacity;
        cur.riftX = tgt.riftX;
        cur.riftY = tgt.riftY;
        cur.riftOpen = tgt.riftOpen;
      } else {
        // Frame-rate-independent smooth damping (silky parabolic arcs & fluid pose morphs)
        const alphaPos = 1 - Math.pow(0.76, dtMs / 16);
        const alphaPose = 1 - Math.pow(0.80, dtMs / 16);

        cur.x += (tgt.x - cur.x) * alphaPos;
        cur.y += (tgt.y - cur.y) * alphaPos;
        cur.portalScale += (tgt.portalScale - cur.portalScale) * alphaPos;
        cur.portalOpacity += (tgt.portalOpacity - cur.portalOpacity) * alphaPos;

        // Snap rift coordinate whenever active rift hops between opposite screen edges
        if (Math.hypot(tgt.riftX - cur.riftX, tgt.riftY - cur.riftY) > 120) {
          cur.riftX = tgt.riftX;
          cur.riftY = tgt.riftY;
        } else {
          cur.riftX += (tgt.riftX - cur.riftX) * alphaPos;
          cur.riftY += (tgt.riftY - cur.riftY) * alphaPos;
        }
        cur.riftOpen += (tgt.riftOpen - cur.riftOpen) * alphaPos;

        cur.climbBlend += (tgt.climbBlend - cur.climbBlend) * alphaPose;
        cur.leapBlend += (tgt.leapBlend - cur.leapBlend) * alphaPose;
        cur.sitBlend += (tgt.sitBlend - cur.sitBlend) * alphaPose;
        cur.stridePhase += (tgt.stridePhase - cur.stridePhase) * alphaPos;
        cur.tiltDeg += (tgt.tiltDeg - cur.tiltDeg) * alphaPose;
      }

      if (crossingPortal) {
        cur.climbBlend = tgt.climbBlend;
        cur.leapBlend = tgt.leapBlend;
        cur.sitBlend = tgt.sitBlend;
        cur.stridePhase = tgt.stridePhase;
        cur.tiltDeg = tgt.tiltDeg;
      }

      cur.phase = tgt.phase;
      cur.riftActive = tgt.riftActive;
      cur.facing = tgt.facing;
      cur.isMoving = tgt.isMoving || Math.abs(tgt.x - cur.x) > 1.2 || Math.abs(tgt.y - cur.y) > 1.2;

      writeVisuals(cur);

      const settled =
        Math.abs(tgt.x - cur.x) < 0.25 &&
        Math.abs(tgt.y - cur.y) < 0.25 &&
        Math.abs(tgt.climbBlend - cur.climbBlend) < 0.004 &&
        Math.abs(tgt.leapBlend - cur.leapBlend) < 0.004 &&
        Math.abs(tgt.sitBlend - cur.sitBlend) < 0.004 &&
        Math.abs(tgt.portalScale - cur.portalScale) < 0.005 &&
        Math.abs(tgt.portalOpacity - cur.portalOpacity) < 0.005 &&
        Math.abs(tgt.riftOpen - cur.riftOpen) < 0.005 &&
        Math.abs(tgt.tiltDeg - cur.tiltDeg) < 0.12 &&
        Math.abs(tgt.stridePhase - cur.stridePhase) < 0.01 &&
        !tgt.isMoving;

      if (!settled) {
        rafIdRef.current = window.requestAnimationFrame(tickDamping);
      } else {
        Object.assign(cur, tgt, { isMoving: false });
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
    const w = Math.max(124, Math.round(hRect.width));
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
            phase: "climb_hero",
            climbBlend: 1,
            leapBlend: 0,
            sitBlend: 0,
            portalScale: 1,
            portalOpacity: 1,
            riftActive: false,
            riftX: 0,
            riftY: 0,
            riftOpen: 0,
            stridePhase: 0,
            tiltDeg: 0,
            facing: "left",
            isMoving: false,
          },
          true
        );
        setPhase((prev) => (prev === "climb_hero" ? prev : "climb_hero"));
        setZIndex((prev) => (prev === 20 ? prev : 20));
        setFacing((prev) => (prev === "left" ? prev : "left"));
        setWalkState((prev) => (prev === "idle" ? prev : "idle"));
        setClimbAttr("1");
        setLeapAttr("0");
        setSitAttr("0");
        setRiftAttr("false");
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
        edgeMargin: window.innerWidth < 640 ? 8 : 16,
        cyclePx: 220,
      });

      kickDamping(
        {
          x: pose.x,
          y: pose.y,
          phase: pose.phase,
          climbBlend: pose.climbBlend,
          leapBlend: pose.leapBlend,
          sitBlend: pose.sitBlend,
          portalScale: pose.portalScale,
          portalOpacity: pose.portalOpacity,
          riftActive: pose.riftActive,
          riftX: pose.riftX,
          riftY: pose.riftY,
          riftOpen: pose.riftOpen,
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

      const nextClimb = pose.climbBlend >= 0.99 ? "1" : pose.climbBlend.toFixed(2);
      const nextLeap = pose.leapBlend >= 0.99 ? "1" : pose.leapBlend.toFixed(2);
      const nextSit = pose.sitBlend >= 0.99 ? "1" : pose.sitBlend.toFixed(2);
      const nextRift = pose.riftActive ? "true" : "false";
      setClimbAttr((prev) => (prev === nextClimb ? prev : nextClimb));
      setLeapAttr((prev) => (prev === nextLeap ? prev : nextLeap));
      setSitAttr((prev) => (prev === nextSit ? prev : nextSit));
      setRiftAttr((prev) => (prev === nextRift ? prev : nextRift));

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
      } else if (pose.phase === "climb_hero" || pose.phase === "sit_contact") {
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
    phase === "sit_contact"
      ? "Maskot kucing bayangan void duduk tegak di bagian Mari Terhubung. Klik untuk melihat reaksinya."
      : phase === "parkour" || phase === "void_step" || phase === "takeoff_leap" || phase === "landing_leap"
        ? "Maskot kucing bayangan void melompat parkour dan menembus celah void di belakang konten. Klik untuk melihat reaksinya."
        : "Maskot kucing bayangan void memanjat di atas bingkai foto. Klik untuk melihat reaksinya.";

  return (
    <>
      {/* Crisp geometric Yve Void Shadow-Step Rift portal strictly BEHIND text & logos (z-[2], zero blurry glow) */}
      <div
        ref={riftRef}
        data-void-rift
        data-rift-active={riftAttr}
        aria-hidden="true"
        style={{
          width: "76px",
          height: "152px",
          zIndex: 2,
          opacity: 0,
          willChange: "transform, opacity",
        }}
        className="fixed left-0 top-0 pointer-events-none"
      >
        <svg viewBox="0 0 76 152" className="w-full h-full block overflow-visible">
          {/* Outer sharp crystal-violet spatial slash rim */}
          <polygon
            points="38,4 58,48 51,106 38,148 25,106 18,48"
            fill="#04020A"
            stroke="#B469FF"
            strokeWidth="2.2"
            strokeLinejoin="miter"
          />
          {/* Inner depth facet ring */}
          <polygon
            points="38,16 50,52 46,102 38,136 30,102 26,52"
            fill="#090418"
            stroke="#7C3AED"
            strokeWidth="1.4"
          />
          {/* Deep obsidian void center slit */}
          <polygon points="38,26 44,58 42,96 38,126 34,96 32,58" fill="#030108" />
          {/* Two crisp Yve geometric crystal shards flanking the rift */}
          <polygon points="10,44 15,38 18,47 13,52" fill="#B469FF" />
          <polygon points="62,102 67,96 69,106 63,110" fill="#C084FC" />
        </svg>
      </div>

      {/* Single consistent-size unified cat */}
      <div
        ref={containerRef}
        data-roaming-void-cat
        data-cat-phase={phase}
        data-cat-z={zIndex}
        data-cat-climb={climbAttr}
        data-cat-leap={leapAttr}
        data-cat-sit={sitAttr}
        data-rift-active={riftAttr}
        data-walk-frame={walkFrame}
        data-walk-state={walkState}
        data-walk-facing={facing}
        style={{
          width: `${catWidth}px`,
          zIndex,
          visibility: ready ? "visible" : "hidden",
          transformOrigin: "center center",
          willChange: "transform, opacity",
        }}
        className="fixed left-0 top-0 pointer-events-none"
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
    </>
  );
}
