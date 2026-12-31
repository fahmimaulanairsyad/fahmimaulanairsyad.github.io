"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import BlackCatMascot, { type CatRigHandle } from "@/components/BlackCatMascot";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import {
  computeCatJourneyPose,
  type CatBorderRail,
  type CatJourneyPhase,
} from "@/lib/catJourneyMath";

interface AnchorMetrics {
  catWidth: number;
  catHeight: number;
  heroDocX: number;
  heroDocY: number;
  heroCardLeftX: number;
  heroCardRightX: number;
  contactDocX: number;
  contactDocY: number;
  rails: CatBorderRail[];
}

interface DampedTarget {
  x: number;
  y: number;
  phase: CatJourneyPhase;
  peekBlend: number;
  sitBlend: number;
  crouchBlend: number;
  clipLeftPct: number;
  clipRightPct: number;
  clipBottomPct: number;
  portalEnergy: number;
  riftActive: boolean;
  riftX: number;
  riftY: number;
  riftOpen: number;
  riftSide: "left" | "right";
  railIndex: number;
  stridePhase: number;
  tiltDeg: number;
  facing: "left" | "right";
  isMoving: boolean;
}

/**
 * Foreshortened sideways Cosmic Space-Tear Portal combining:
 * - Jagged torn space opening filled with deep pitch cosmos, swirling violet nebula, twinkling stars & tiny asteroid fragment
 * - 4-frame crackling electric violet lightning fracture rim + detached torn shadow splinters
 * - Active cosmic surge ring + stardust streaks that burst as the cat physically crosses the event horizon
 */
function CosmicSpaceTearSvg({
  uid,
  surgeRef,
}: {
  uid: string;
  surgeRef: React.RefObject<SVGGElement | null>;
}) {
  // Slender foreshortened sideways jagged tear silhouette (96x220 viewBox, core width ~36-44px for authentic side perspective)
  const tearPath =
    "M 48 6 L 50 28 L 57 42 L 53 54 L 66 64 L 58 76 L 73 86 L 61 98 L 76 112 L 62 124 L 71 138 L 57 149 L 62 163 L 52 178 L 50 196 L 48 214 L 46 192 L 42 176 L 34 164 L 40 150 L 24 139 L 36 125 L 20 112 L 35 99 L 23 86 L 38 75 L 30 63 L 43 52 L 39 39 L 46 25 Z";

  return (
    <svg viewBox="0 0 96 220" className="w-full h-full block overflow-visible">
      <defs>
        <clipPath id={`tearClip-${uid}`}>
          <path d={tearPath} />
        </clipPath>
        <radialGradient id={`cosmosDeep-${uid}`} cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor="#14082E" />
          <stop offset="48%" stopColor="#070316" />
          <stop offset="100%" stopColor="#020106" />
        </radialGradient>
        <linearGradient id={`nebulaRibbon-${uid}`} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.12" />
          <stop offset="45%" stopColor="#A855F7" stopOpacity="0.58" />
          <stop offset="72%" stopColor="#3B0764" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#C084FC" stopOpacity="0.15" />
        </linearGradient>
        <filter id={`crackGlow-${uid}`} x="-35%" y="-15%" width="170%" height="130%">
          <feDropShadow dx="0" dy="0" stdDeviation="2.6" floodColor="#B469FF" floodOpacity="0.92" />
        </filter>
      </defs>

      {/* Outer subtle space-warp rings & cosmic stardust streaks pulsing as the cat crosses the threshold */}
      <g ref={surgeRef} style={{ opacity: 0, transformOrigin: "48px 110px" }}>
        <ellipse
          cx="48"
          cy="110"
          rx="32"
          ry="82"
          fill="none"
          stroke="#B469FF"
          strokeWidth="1.4"
          strokeDasharray="6 8"
          opacity="0.72"
        />
        <ellipse
          cx="48"
          cy="110"
          rx="42"
          ry="96"
          fill="none"
          stroke="#E9D5FF"
          strokeWidth="0.9"
          strokeDasharray="3 10"
          opacity="0.5"
        />
        {/* Radial cosmic stardust sparks shooting off the tear mouth */}
        <path
          d="M 12 72 L 26 84 M 84 68 L 68 82 M 8 112 L 22 112 M 74 112 L 88 110 M 14 148 L 28 138 M 82 150 L 66 138"
          stroke="#E9D5FF"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="10" cy="64" r="1.8" fill="#FAF5FF" />
        <circle cx="86" cy="92" r="1.6" fill="#A5F3FC" />
        <circle cx="12" cy="156" r="1.7" fill="#C084FC" />
        <circle cx="84" cy="140" r="1.9" fill="#FAF5FF" />
      </g>

      {/* Detached torn spatial void shards floating outside the jagged slit */}
      <g fill="#05020F" stroke="#B469FF" strokeWidth="1.1">
        <path d="M 10 80 L 21 78 L 19 84 L 8 83 Z" />
        <path d="M 76 74 L 88 73 L 85 79 L 74 78 Z" />
        <path d="M 74 144 L 86 142 L 84 147 L 72 147 Z" />
        <path d="M 9 134 L 20 132 L 18 137 L 11 138 Z" />
      </g>

      {/* INTERIOR GALAXY / DEEP SPACE CLIPPED STRICTLY INSIDE THE JAGGED RIFT */}
      <g clipPath={`url(#tearClip-${uid})`}>
        <rect x="0" y="0" width="96" height="220" fill={`url(#cosmosDeep-${uid})`} />

        {/* Swirling cosmic nebula bands */}
        <g className="vr-nebula">
          <path
            d="M 24 44 C 46 62 66 86 58 116 C 52 142 30 160 44 188 L 68 184 C 74 148 76 106 68 68 Z"
            fill={`url(#nebulaRibbon-${uid})`}
          />
          <ellipse cx="52" cy="98" rx="18" ry="38" fill="#6D28D9" opacity="0.28" />
          <ellipse cx="44" cy="134" rx="14" ry="26" fill="#4C1D95" opacity="0.34" />
        </g>

        {/* Subtle shadowed cosmic crescent / asteroid silhouette inside space rift (inspired by Ref 1) */}
        <path
          d="M 33 102 C 39 98 44 106 43 116 C 42 125 36 130 31 126 C 28 118 29 107 33 102 Z"
          fill="#2E2744"
          opacity="0.72"
        />
        <circle cx="37" cy="112" r="2.2" fill="#18122B" opacity="0.85" />
        <circle cx="39" cy="120" r="1.4" fill="#18122B" opacity="0.85" />

        {/* Crisp multi-scale twinkling starfield */}
        <g className="vr-twinkle-a">
          <circle cx="48" cy="36" r="1.2" fill="#FFFFFF" />
          <circle cx="56" cy="58" r="1.5" fill="#E9D5FF" />
          <circle cx="42" cy="74" r="1.1" fill="#A5F3FC" />
          <circle cx="54" cy="88" r="1.8" fill="#FFFFFF" />
          <circle cx="47" cy="108" r="1.2" fill="#C084FC" />
          <circle cx="60" cy="120" r="1.5" fill="#FFFFFF" />
          <circle cx="43" cy="144" r="1.3" fill="#A5F3FC" />
          <circle cx="53" cy="164" r="1.4" fill="#E9D5FF" />
          <circle cx="48" cy="184" r="1.1" fill="#FFFFFF" />
        </g>
        <g className="vr-twinkle-b">
          <circle cx="44" cy="52" r="1.0" fill="#FFFFFF" />
          <circle cx="58" cy="76" r="1.2" fill="#C084FC" />
          <circle cx="49" cy="96" r="1.0" fill="#A5F3FC" />
          <circle cx="57" cy="106" r="1.4" fill="#E9D5FF" />
          <circle cx="50" cy="132" r="1.7" fill="#FFFFFF" />
          <circle cx="56" cy="148" r="1.1" fill="#C084FC" />
          <circle cx="46" cy="172" r="1.2" fill="#FFFFFF" />
          {/* Two crisp 4-point cosmic star sparkles inside the galaxy core */}
          <path d="M 55 72 L 56 76 L 60 77 L 56 78 L 55 82 L 54 78 L 50 77 L 54 76 Z" fill="#FFFFFF" />
          <path d="M 48 134 L 49 138 L 53 139 L 49 140 L 48 144 L 47 140 L 43 139 L 47 138 Z" fill="#E9D5FF" />
        </g>
      </g>

      {/* 4-FRAME CRACKLING JAGGED ELECTRIC-VIOLET LIGHTNING RIM (inspired by Ref 2!) */}
      <g filter={`url(#crackGlow-${uid})`} fill="none" strokeLinecap="round" strokeLinejoin="miter">
        {/* Core jagged electric outline */}
        <path d={tearPath} stroke="#B469FF" strokeWidth="2.4" />
        <path d={tearPath} stroke="#FAF5FF" strokeWidth="0.95" opacity="0.92" />

        {/* Frame 0 crackling lightning forks */}
        <g className="vr-f0">
          <path d="M 57 42 L 69 32 L 75 24 M 73 86 L 86 80 L 92 84 M 20 112 L 8 106 L 4 112 M 57 149 L 71 159 L 76 168 M 34 164 L 22 174 L 16 182" stroke="#C084FC" strokeWidth="1.6" />
          <path d="M 48 6 L 45 1 M 48 214 L 51 219 M 66 64 L 78 58 M 24 139 L 13 145" stroke="#FAF5FF" strokeWidth="1.2" />
        </g>
        {/* Frame 1 crackling lightning forks */}
        <g className="vr-f1">
          <path d="M 53 54 L 67 45 L 77 42 M 76 112 L 89 108 L 94 115 M 23 86 L 10 78 L 5 72 M 62 163 L 74 174 L 79 182 M 36 125 L 22 128 L 12 135" stroke="#B469FF" strokeWidth="1.7" />
          <path d="M 48 6 L 52 2 M 48 214 L 44 218 M 30 63 L 18 55 M 71 138 L 83 146" stroke="#FAF5FF" strokeWidth="1.2" />
        </g>
        {/* Frame 2 crackling lightning forks */}
        <g className="vr-f2">
          <path d="M 46 25 L 36 16 L 32 8 M 66 64 L 80 56 L 88 50 M 20 112 L 7 118 L 2 124 M 71 138 L 84 132 L 91 136 M 42 176 L 30 188 L 26 196" stroke="#C084FC" strokeWidth="1.6" />
          <path d="M 58 76 L 72 72 M 35 99 L 18 96 M 52 178 L 62 188" stroke="#FAF5FF" strokeWidth="1.15" />
        </g>
        {/* Frame 3 crackling lightning forks */}
        <g className="vr-f3">
          <path d="M 50 28 L 62 20 L 66 12 M 73 86 L 85 92 L 92 98 M 30 63 L 16 66 L 8 60 M 24 139 L 11 148 L 6 156 M 57 149 L 69 156 L 78 154" stroke="#B469FF" strokeWidth="1.7" />
          <path d="M 39 39 L 28 32 M 62 124 L 78 122 M 46 192 L 38 202" stroke="#FAF5FF" strokeWidth="1.2" />
        </g>
      </g>
    </svg>
  );
}

/**
 * Single unified smoothly-damped roaming shadow-void cat across the entire portfolio:
 * - Starts in its iconic peeking pose gripping the top rim of Fahmi's Hero photo card (z-20).
 * - Pulls up over the Hero photo rim, enters Cosmic Space-Tear Portal #0 on the photo edge, then walks
 *   strictly ON TOP of real DOM horizontal borders (`data-cat-rail`) behind text & logos (`z-[2]`),
 *   stepping physically slice-by-slice through crackling star-filled galaxy portals between borders.
 * - Emerges from the final Cosmic Portal right onto Mari Terhubung (#kontak, z-20) and sits proudly upright!
 */
export default function RoamingVoidCat() {
  const uid = useId().replace(/:/g, "");
  const prefersReducedMotion = useReducedMotion();
  const { subscribeScroll } = useSmoothScroll();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const clipWrapRef = useRef<HTMLDivElement | null>(null);
  const riftRef = useRef<HTMLDivElement | null>(null);
  const riftSurgeRef = useRef<SVGGElement | null>(null);
  const rigRef = useRef<CatRigHandle | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const metricsRef = useRef<AnchorMetrics | null>(null);

  const curRef = useRef<DampedTarget | null>(null);
  const targetRef = useRef<DampedTarget | null>(null);
  const rafIdRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  const [ready, setReady] = useState(false);
  const [catWidth, setCatWidth] = useState(213);
  const [phase, setPhase] = useState<CatJourneyPhase>("peek_hero");
  const [zIndex, setZIndex] = useState<2 | 20>(20);
  const [walkFrame, setWalkFrame] = useState<0 | 1 | 2 | 3>(0);
  const [walkState, setWalkState] = useState<"idle" | "down" | "up">("idle");
  const [facing, setFacing] = useState<"left" | "right">("left");
  const [sitAttr, setSitAttr] = useState("0");
  const [peekAttr, setPeekAttr] = useState("1");
  const [riftAttr, setRiftAttr] = useState("false");
  const [clipAttr, setClipAttr] = useState("0");

  const writeVisuals = useCallback((state: DampedTarget) => {
    if (containerRef.current) {
      // Subtle gravitational warp pull & cosmic edge glow while passing through a space tear
      const energy = Math.max(0, Math.min(1, state.portalEnergy));
      const warpX = 1 + energy * 0.05;
      const warpY = 1 - energy * 0.03;
      containerRef.current.style.transform = `translate3d(${state.x.toFixed(1)}px, ${state.y.toFixed(1)}px, 0) scale(${warpX.toFixed(3)}, ${warpY.toFixed(3)})`;
      containerRef.current.style.filter =
        energy > 0.05
          ? `drop-shadow(0 0 ${(energy * 10).toFixed(1)}px rgba(180, 105, 255, ${(energy * 0.85).toFixed(2)}))`
          : "none";
    }

    if (clipWrapRef.current) {
      const l = Math.max(0, Math.min(100, state.clipLeftPct));
      const r = Math.max(0, Math.min(100, state.clipRightPct));
      const b = Math.max(0, Math.min(100, state.clipBottomPct));
      if (l > 0.2 || r > 0.2 || b > 0.2) {
        // Negative top inset (-40px) keeps tall wispy back/ear void flames completely unclipped while slicing sideways into portals!
        clipWrapRef.current.style.clipPath = `inset(-40px ${r.toFixed(2)}% ${b.toFixed(2)}% ${l.toFixed(2)}%)`;
      } else {
        clipWrapRef.current.style.clipPath = "none";
      }
    }

    if (riftRef.current) {
      const open = Math.max(0, Math.min(1, state.riftOpen));
      const energy = Math.max(0, Math.min(1, state.portalEnergy));
      if (open < 0.02) {
        riftRef.current.style.opacity = "0";
        riftRef.current.style.transform = `translate3d(${(state.riftX - 38).toFixed(1)}px, ${(state.riftY - 88).toFixed(1)}px, 0) scale(0.04, 0.1)`;
      } else {
        // First splits tall vertically, then rips open sideways into slender foreshortened space tear!
        const sy = Math.min(1, open * 1.45) * (1 + energy * 0.07);
        const sx = (0.14 + open * 0.86) * (1 + energy * 0.14);
        const dirScaleX = state.riftSide === "left" ? -sx : sx;
        const skew = state.riftSide === "left" ? "3deg" : "-3deg";
        riftRef.current.style.opacity = Math.min(1, open * 1.35).toFixed(3);
        riftRef.current.style.transform = `translate3d(${(state.riftX - 38).toFixed(1)}px, ${(state.riftY - 88).toFixed(1)}px, 0) scale(${dirScaleX.toFixed(3)}, ${sy.toFixed(3)}) skewY(${skew})`;
      }
    }

    if (riftSurgeRef.current) {
      const energy = Math.max(0, Math.min(1, state.portalEnergy));
      riftSurgeRef.current.style.opacity = (energy * 0.95).toFixed(3);
      riftSurgeRef.current.style.transform = `scale(${(0.78 + energy * 0.34).toFixed(3)})`;
    }

    rigRef.current?.applyRig({
      peekBlend: state.peekBlend,
      sitBlend: state.sitBlend,
      crouchBlend: state.crouchBlend,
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

      // Clean portal teleport snap whenever switching between two different real DOM border rails!
      const switchedRail = tgt.railIndex !== cur.railIndex;
      const jumpDist = Math.hypot(tgt.x - cur.x, tgt.y - cur.y);
      const hiddenInPortal =
        cur.clipLeftPct > 86 ||
        cur.clipRightPct > 86 ||
        tgt.clipLeftPct > 86 ||
        tgt.clipRightPct > 86;

      if (switchedRail || (jumpDist > 210 && (hiddenInPortal || tgt.phase === "portal_cross" || cur.phase === "portal_cross"))) {
        Object.assign(cur, tgt);
      } else {
        const alphaPos = 1 - Math.pow(0.74, dtMs / 16);
        const alphaPose = 1 - Math.pow(0.78, dtMs / 16);

        cur.x += (tgt.x - cur.x) * alphaPos;
        cur.y += (tgt.y - cur.y) * alphaPos;
        cur.peekBlend += (tgt.peekBlend - cur.peekBlend) * alphaPose;
        cur.sitBlend += (tgt.sitBlend - cur.sitBlend) * alphaPose;
        cur.crouchBlend += (tgt.crouchBlend - cur.crouchBlend) * alphaPose;
        cur.clipLeftPct += (tgt.clipLeftPct - cur.clipLeftPct) * alphaPos;
        cur.clipRightPct += (tgt.clipRightPct - cur.clipRightPct) * alphaPos;
        cur.clipBottomPct += (tgt.clipBottomPct - cur.clipBottomPct) * alphaPos;
        cur.portalEnergy += (tgt.portalEnergy - cur.portalEnergy) * alphaPos;

        if (Math.hypot(tgt.riftX - cur.riftX, tgt.riftY - cur.riftY) > 100 || tgt.riftSide !== cur.riftSide) {
          cur.riftX = tgt.riftX;
          cur.riftY = tgt.riftY;
          cur.riftSide = tgt.riftSide;
        } else {
          cur.riftX += (tgt.riftX - cur.riftX) * alphaPos;
          cur.riftY += (tgt.riftY - cur.riftY) * alphaPos;
        }
        cur.riftOpen += (tgt.riftOpen - cur.riftOpen) * alphaPos;
        cur.stridePhase += (tgt.stridePhase - cur.stridePhase) * alphaPos;
        cur.tiltDeg += (tgt.tiltDeg - cur.tiltDeg) * alphaPose;
      }

      cur.phase = tgt.phase;
      cur.railIndex = tgt.railIndex;
      cur.riftActive = tgt.riftActive;
      cur.facing = tgt.facing;
      cur.isMoving = tgt.isMoving || Math.abs(tgt.x - cur.x) > 1.2 || Math.abs(tgt.y - cur.y) > 1.2;

      writeVisuals(cur);

      const settled =
        Math.abs(tgt.x - cur.x) < 0.25 &&
        Math.abs(tgt.y - cur.y) < 0.25 &&
        Math.abs(tgt.peekBlend - cur.peekBlend) < 0.004 &&
        Math.abs(tgt.sitBlend - cur.sitBlend) < 0.004 &&
        Math.abs(tgt.clipLeftPct - cur.clipLeftPct) < 0.2 &&
        Math.abs(tgt.clipRightPct - cur.clipRightPct) < 0.2 &&
        Math.abs(tgt.clipBottomPct - cur.clipBottomPct) < 0.2 &&
        Math.abs(tgt.riftOpen - cur.riftOpen) < 0.005 &&
        Math.abs(tgt.portalEnergy - cur.portalEnergy) < 0.005 &&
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

    const cardRect = heroEl.parentElement?.getBoundingClientRect() ?? hRect;

    let contactDocX = hRect.left;
    let contactDocY = document.documentElement.scrollHeight - h - 220;

    if (contactEl) {
      const cRect = contactEl.getBoundingClientRect();
      contactDocX = Math.max(8, cRect.right - w);
      contactDocY = cRect.bottom + scrollY - h;
    }

    // Measure live horizontal walkway span aligned with the portfolio's crisp content container
    const contentBox = document.querySelector<HTMLElement>("#proyek > div");
    const cBoxRect = contentBox?.getBoundingClientRect();
    const vw = window.innerWidth;
    const defaultLeft = cBoxRect ? Math.max(28, cBoxRect.left - 18) : vw < 640 ? 28 : 96;
    const defaultRight = cBoxRect ? Math.min(vw - 28, cBoxRect.right + 18) : vw - (vw < 640 ? 28 : 96);

    // Measure ALL tagged real horizontal DOM border rails (`data-cat-rail`)!
    const railEls = Array.from(document.querySelectorAll<HTMLElement>("[data-cat-rail]"));
    const rails: CatBorderRail[] = railEls
      .map((el) => {
        const r = el.getBoundingClientRect();
        const edge = el.getAttribute("data-cat-rail-edge") === "top" ? "top" : "bottom";
        const docY = (edge === "top" ? r.top : r.bottom) + scrollY;
        const isSectionFull = el.tagName.toLowerCase() === "section";
        const leftX = isSectionFull ? defaultLeft : Math.max(28, r.left - 12);
        const rightX = isSectionFull ? defaultRight : Math.min(vw - 28, r.right + 12);
        return { docY, leftX, rightX };
      })
      .sort((a, b) => a.docY - b.docY);

    const next: AnchorMetrics = {
      catWidth: w,
      catHeight: h,
      heroDocX: hRect.left,
      heroDocY: hRect.top + scrollY,
      heroCardLeftX: cardRect.left,
      heroCardRightX: cardRect.right,
      contactDocX,
      contactDocY,
      rails,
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
            phase: "peek_hero",
            peekBlend: 1,
            sitBlend: 0,
            crouchBlend: 0,
            clipLeftPct: 0,
            clipRightPct: 0,
            clipBottomPct: 0,
            portalEnergy: 0,
            riftActive: false,
            riftX: 0,
            riftY: 0,
            riftOpen: 0,
            riftSide: "right",
            railIndex: -1,
            stridePhase: 0,
            tiltDeg: 0,
            facing: "left",
            isMoving: false,
          },
          true
        );
        setPhase((prev) => (prev === "peek_hero" ? prev : "peek_hero"));
        setZIndex((prev) => (prev === 20 ? prev : 20));
        setFacing((prev) => (prev === "left" ? prev : "left"));
        setWalkState((prev) => (prev === "idle" ? prev : "idle"));
        setPeekAttr("1");
        setSitAttr("0");
        setRiftAttr("false");
        setClipAttr("0");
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
        heroCardLeftX: metrics.heroCardLeftX,
        heroCardRightX: metrics.heroCardRightX,
        contactDocX: metrics.contactDocX,
        contactDocY: metrics.contactDocY,
        rails: metrics.rails,
        edgeMargin: window.innerWidth < 640 ? 26 : 38,
        cyclePx: 195,
      });

      kickDamping(
        {
          x: pose.x,
          y: pose.y,
          phase: pose.phase,
          peekBlend: pose.peekBlend,
          sitBlend: pose.sitBlend,
          crouchBlend: pose.crouchBlend,
          clipLeftPct: pose.clipLeftPct,
          clipRightPct: pose.clipRightPct,
          clipBottomPct: pose.clipBottomPct,
          portalEnergy: pose.portalEnergy,
          riftActive: pose.riftActive,
          riftX: pose.riftX,
          riftY: pose.riftY,
          riftOpen: pose.riftOpen,
          riftSide: pose.riftSide,
          railIndex: pose.railIndex,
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

      const nextPeek = pose.peekBlend >= 0.99 ? "1" : pose.peekBlend.toFixed(2);
      const nextSit = pose.sitBlend >= 0.99 ? "1" : pose.sitBlend.toFixed(2);
      const nextRift = pose.riftActive ? "true" : "false";
      const maxClip = Math.round(Math.max(pose.clipLeftPct, pose.clipRightPct));
      const nextClip = String(maxClip);
      setPeekAttr((prev) => (prev === nextPeek ? prev : nextPeek));
      setSitAttr((prev) => (prev === nextSit ? prev : nextSit));
      setRiftAttr((prev) => (prev === nextRift ? prev : nextRift));
      setClipAttr((prev) => (prev === nextClip ? prev : nextClip));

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
      } else if (pose.phase === "peek_hero" || pose.phase === "sit_contact") {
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
      : phase === "rail_walk" || phase === "portal_cross" || phase === "climb_up_hero" || phase === "contact_emerge"
        ? "Maskot kucing bayangan void melangkah di atas garis pembatas halaman dan menembus portal galaksi void. Klik untuk melihat reaksinya."
        : "Maskot kucing bayangan void mengintip dan mencengkeram tepi atas bingkai foto. Klik untuk melihat reaksinya.";

  return (
    <>
      {/* Foreshortened sideways Cosmic Galaxy Space-Tear Portal (z-20 on Hero/Contact edges, z-2 behind text on mid-page rails) */}
      <div
        ref={riftRef}
        data-void-rift
        data-rift-active={riftAttr}
        aria-hidden="true"
        style={{
          width: "76px",
          height: "176px",
          zIndex,
          opacity: 0,
          transformOrigin: "center center",
          willChange: "transform, opacity",
        }}
        className="fixed left-0 top-0 pointer-events-none"
      >
        <CosmicSpaceTearSvg uid={uid} surgeRef={riftSurgeRef} />
      </div>

      {/* Single consistent-size unified cat with real physical portal threshold clip-mask */}
      <div
        ref={containerRef}
        data-roaming-void-cat
        data-cat-phase={phase}
        data-cat-z={zIndex}
        data-cat-peek={peekAttr}
        data-cat-sit={sitAttr}
        data-cat-clip={clipAttr}
        data-rift-active={riftAttr}
        data-walk-frame={walkFrame}
        data-walk-state={walkState}
        data-walk-facing={facing}
        style={{
          width: `${catWidth}px`,
          zIndex,
          visibility: ready ? "visible" : "hidden",
          transformOrigin: "center center",
          willChange: "transform, filter",
        }}
        className="fixed left-0 top-0 pointer-events-none"
      >
        <div
          ref={clipWrapRef}
          className={zIndex === 20 ? "pointer-events-auto" : "pointer-events-none"}
        >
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
