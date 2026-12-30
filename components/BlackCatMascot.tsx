"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { computePupilOffset } from "@/lib/catEyeMath";

export interface BlackCatMascotProps {
  variant: "perch" | "walk" | "peek" | "mark";
  /** Walk cycle frame 0..3 when variant === "walk" */
  walkFrame?: 0 | 1 | 2 | 3;
  /** Scroll walking state when variant === "walk" */
  walkState?: "idle" | "down" | "up";
  /** Horizontal facing direction for zigzag walker ("left" is default SVG facing) */
  facing?: "left" | "right";
  className?: string;
  interactive?: boolean;
}

interface EyeSpec {
  cx: number;
  cy: number;
  /** Fierce narrowed predatory cat-eye contour */
  eyePath: string;
  /** Heavy dark furrowed brow/lash sweep */
  browPath: string;
  /** Sinister V-slanted closed blink slit */
  blinkPath: string;
  /** Needle-sharp tapered vertical predator slit pupil dimensions */
  slitHalfW: number;
  slitHalfH: number;
  /** Thin eerie glint dot offset */
  glintDx: number;
  glintDy: number;
  glintR: number;
  /** Max pupil travel inside eye contour */
  maxRx: number;
  maxRy: number;
}

const EYE_SPECS: Record<
  "perch" | "walk" | "peek",
  { vbW: number; vbH: number; left: EyeSpec; right: EyeSpec }
> = {
  // 3/4 stalking predator pose perched ON TOP of Fahmi's photo box (extra headroom for blazing void flames)
  perch: {
    vbW: 252,
    vbH: 202,
    left: {
      cx: 60,
      cy: 98,
      eyePath: "M 47 90 C 55 91.5 64.5 95 70 101 C 62 106.5 51 102.5 47 90 Z",
      browPath: "M 44 87.5 C 54 89.5 64.5 93.8 71.5 100.5",
      blinkPath: "M 47.5 93.5 Q 58.5 98.5 69 100.5",
      slitHalfW: 2.3,
      slitHalfH: 7.4,
      glintDx: -3.2,
      glintDy: -2.0,
      glintR: 1.45,
      maxRx: 3.4,
      maxRy: 1.8,
    },
    right: {
      cx: 98,
      cy: 96,
      eyePath: "M 83 100.5 C 89.5 92.5 101 88.5 112.5 87.5 C 109.5 101.5 93.5 106.5 83 100.5 Z",
      browPath: "M 81.5 99.8 C 88.5 90.5 101.5 86.5 115.5 85.5",
      blinkPath: "M 84 99.5 Q 97.5 96 111.5 91.5",
      slitHalfW: 2.6,
      slitHalfH: 8.2,
      glintDx: -3.6,
      glintDy: -2.1,
      glintR: 1.65,
      maxRx: 4.1,
      maxRy: 2.0,
    },
  },
  // 3/4 sinister prowling walker facing left (mirrored via scaleX(-1) when facing === "right")
  walk: {
    vbW: 184,
    vbH: 158,
    left: {
      cx: 41,
      cy: 72,
      eyePath: "M 32 66.5 C 37.8 67.5 44.5 70 48.2 74.5 C 42.5 78.5 34.8 75.5 32 66.5 Z",
      browPath: "M 29.8 64.8 C 36.8 66 44.5 69 49.5 74",
      blinkPath: "M 32.5 69 Q 40 72.5 47.5 74",
      slitHalfW: 1.8,
      slitHalfH: 5.5,
      glintDx: -2.4,
      glintDy: -1.5,
      glintR: 1.1,
      maxRx: 2.5,
      maxRy: 1.4,
    },
    right: {
      cx: 68.5,
      cy: 70.5,
      eyePath: "M 57.5 74 C 62 68 70.5 65 79 64.2 C 76.8 74.8 65 78.2 57.5 74 Z",
      browPath: "M 56.2 73.4 C 61.5 66.5 71 63.5 81.2 62.8",
      blinkPath: "M 58.2 73.2 Q 68 70.5 78.2 67.2",
      slitHalfW: 2.0,
      slitHalfH: 6.1,
      glintDx: -2.7,
      glintDy: -1.6,
      glintR: 1.25,
      maxRx: 3.1,
      maxRy: 1.5,
    },
  },
  // Sinister shadow cat lurking over #kontak horizontal divider with blazing void crown & claws
  peek: {
    vbW: 234,
    vbH: 146,
    left: {
      cx: 77,
      cy: 91,
      eyePath: "M 63 82 C 71.8 83.8 82.5 87.8 89 94.5 C 79.8 100.5 67.5 96 63 82 Z",
      browPath: "M 60 79.5 C 70.8 81.8 82.8 86.2 90.8 93.8",
      blinkPath: "M 63.8 86 Q 76 91.5 88 93.8",
      slitHalfW: 2.6,
      slitHalfH: 8.2,
      glintDx: -3.5,
      glintDy: -2.2,
      glintR: 1.6,
      maxRx: 3.8,
      maxRy: 2.0,
    },
    right: {
      cx: 122,
      cy: 87,
      eyePath: "M 105.5 92.5 C 112.5 83.5 125.5 79 138.5 77.8 C 135 93.2 117 99 105.5 92.5 Z",
      browPath: "M 103.5 91.8 C 111.5 81.2 126 76.8 141.5 75.8",
      blinkPath: "M 106.5 91.5 Q 121.5 87.5 137 82.5",
      slitHalfW: 2.9,
      slitHalfH: 9.0,
      glintDx: -3.9,
      glintDy: -2.4,
      glintR: 1.8,
      maxRx: 4.5,
      maxRy: 2.2,
    },
  },
};

const VOID_SHARDS_BURST = [
  { id: 0, dx: -26, dy: -32, size: 6 },
  { id: 1, dx: 30, dy: -28, size: 5.5 },
  { id: 2, dx: -38, dy: -6, size: 4.5 },
  { id: 3, dx: 38, dy: 4, size: 5 },
  { id: 4, dx: 3, dy: -42, size: 7 },
];

const PERCH_EMBERS = [
  { id: 0, cx: 132, cy: 78, r: 2.1, dy: -28, dx: 6, dur: 2.3, delay: 0 },
  { id: 1, cx: 162, cy: 84, r: 1.7, dy: -32, dx: 10, dur: 2.7, delay: 0.5 },
  { id: 2, cx: 104, cy: 48, r: 1.6, dy: -24, dx: -4, dur: 2.1, delay: 0.9 },
  { id: 3, cx: 214, cy: 62, r: 1.9, dy: -26, dx: 8, dur: 2.5, delay: 1.3 },
  { id: 4, cx: 184, cy: 96, r: 1.5, dy: -26, dx: 5, dur: 2.0, delay: 0.25 },
];

const PEEK_EMBERS = [
  { id: 0, cx: 92, cy: 36, r: 1.9, dy: -22, dx: -4, dur: 2.2, delay: 0 },
  { id: 1, cx: 126, cy: 30, r: 1.6, dy: -24, dx: 5, dur: 2.6, delay: 0.6 },
  { id: 2, cx: 206, cy: 72, r: 1.8, dy: -22, dx: 7, dur: 2.1, delay: 1.1 },
];

function buildSlitPath(cx: number, cy: number, halfW: number, halfH: number) {
  return `M ${cx} ${cy - halfH} Q ${cx + halfW * 1.45} ${cy} ${cx} ${cy + halfH} Q ${cx - halfW * 1.45} ${cy} ${cx} ${cy - halfH} Z`;
}

export default function BlackCatMascot({
  variant,
  walkFrame = 0,
  walkState = "idle",
  facing = "left",
  className = "",
  interactive = true,
}: BlackCatMascotProps) {
  const uid = useId().replace(/:/g, "");
  const prefersReducedMotion = useReducedMotion();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const leftPupilRef = useRef<SVGGElement | null>(null);
  const rightPupilRef = useRef<SVGGElement | null>(null);
  const facingRef = useRef<"left" | "right">(facing);
  const blinkTimerRef = useRef<number | null>(null);
  const burstTimerRef = useRef<number | null>(null);
  const [reactTick, setReactTick] = useState(0);
  const [isBlinking, setIsBlinking] = useState(false);
  const [showBurst, setShowBurst] = useState(false);

  facingRef.current = facing;

  useEffect(() => {
    return () => {
      if (blinkTimerRef.current) window.clearTimeout(blinkTimerRef.current);
      if (burstTimerRef.current) window.clearTimeout(burstTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (variant === "mark") return;

    const resetPupils = () => {
      if (leftPupilRef.current) leftPupilRef.current.style.transform = "translate(0px, 0px)";
      if (rightPupilRef.current) rightPupilRef.current.style.transform = "translate(0px, 0px)";
    };

    if (prefersReducedMotion) {
      resetPupils();
      return;
    }

    const spec = EYE_SPECS[variant];
    let rafId = 0;
    let pointerX = 0;
    let pointerY = 0;
    let hasPointer = false;

    const applyPupils = () => {
      rafId = 0;
      if (!hasPointer || !svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const scaleX = rect.width / spec.vbW;
      const scaleY = rect.height / spec.vbH;
      const mirrored = variant === "walk" && facingRef.current === "right";

      const leftScreenX = mirrored
        ? rect.right - spec.left.cx * scaleX
        : rect.left + spec.left.cx * scaleX;
      const rightScreenX = mirrored
        ? rect.right - spec.right.cx * scaleX
        : rect.left + spec.right.cx * scaleX;

      const lOff = computePupilOffset(
        pointerX,
        pointerY,
        leftScreenX,
        rect.top + spec.left.cy * scaleY,
        spec.left.maxRx,
        spec.left.maxRy,
        220
      );
      const rOff = computePupilOffset(
        pointerX,
        pointerY,
        rightScreenX,
        rect.top + spec.right.cy * scaleY,
        spec.right.maxRx,
        spec.right.maxRy,
        220
      );

      const dirSign = mirrored ? -1 : 1;

      if (leftPupilRef.current) {
        leftPupilRef.current.style.transform = `translate(${(lOff.x * dirSign).toFixed(3)}px, ${lOff.y}px)`;
      }
      if (rightPupilRef.current) {
        rightPupilRef.current.style.transform = `translate(${(rOff.x * dirSign).toFixed(3)}px, ${rOff.y}px)`;
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      hasPointer = true;
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyPupils);
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [variant, prefersReducedMotion]);

  const handleCatTap = () => {
    if (!interactive || prefersReducedMotion || variant === "mark") return;
    if (blinkTimerRef.current) window.clearTimeout(blinkTimerRef.current);
    if (burstTimerRef.current) window.clearTimeout(burstTimerRef.current);

    setReactTick((n) => n + 1);
    setIsBlinking(true);
    setShowBurst(true);

    blinkTimerRef.current = window.setTimeout(() => setIsBlinking(false), 195);
    burstTimerRef.current = window.setTimeout(() => setShowBurst(false), 450);
  };

  // Shadow-obsidian void body + blazing void-flame gradients (outer electric-violet fire + dark shadow flame core!)
  const renderVoidDefs = (leftEye?: EyeSpec, rightEye?: EyeSpec) => (
    <defs>
      <radialGradient id={`voidBase-${uid}`} cx="50%" cy="58%" r="72%">
        <stop offset="0%" stopColor="#240D59" />
        <stop offset="42%" stopColor="#0E0626" />
        <stop offset="76%" stopColor="#060312" />
        <stop offset="100%" stopColor="#030207" />
      </radialGradient>
      <radialGradient id={`voidNebulaViolet-${uid}`} cx="62%" cy="62%" r="48%">
        <stop offset="0%" stopColor="#B469FF" stopOpacity="0.62" />
        <stop offset="46%" stopColor="#6D28D9" stopOpacity="0.34" />
        <stop offset="100%" stopColor="#030207" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`voidNebulaIndigo-${uid}`} cx="30%" cy="40%" r="44%">
        <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.26" />
        <stop offset="52%" stopColor="#3730A3" stopOpacity="0.26" />
        <stop offset="100%" stopColor="#030207" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`voidNebulaPink-${uid}`} cx="78%" cy="76%" r="36%">
        <stop offset="0%" stopColor="#E879F9" stopOpacity="0.38" />
        <stop offset="100%" stopColor="#030207" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`voidTailGrad-${uid}`} cx="58%" cy="34%" r="72%">
        <stop offset="0%" stopColor="#A855F7" />
        <stop offset="36%" stopColor="#33157D" />
        <stop offset="74%" stopColor="#0E0626" />
        <stop offset="100%" stopColor="#030207" />
      </radialGradient>
      {/* Blazing Void Flame outer aura: rises from deep midnight indigo -> electric violet -> incandescent magenta tip */}
      <linearGradient id={`voidFlameOuter-${uid}`} x1="50%" y1="100%" x2="50%" y2="0%">
        <stop offset="0%" stopColor="#3B0764" stopOpacity="0.95" />
        <stop offset="42%" stopColor="#7C3AED" stopOpacity="0.94" />
        <stop offset="78%" stopColor="#C084FC" stopOpacity="0.96" />
        <stop offset="100%" stopColor="#F5D0FE" stopOpacity="0.98" />
      </linearGradient>
      {/* Dark hollow void core inside the violet flames (signature "void fire" dark-flame look!) */}
      <linearGradient id={`voidFlameCore-${uid}`} x1="50%" y1="100%" x2="50%" y2="0%">
        <stop offset="0%" stopColor="#04020A" stopOpacity="0.98" />
        <stop offset="58%" stopColor="#120630" stopOpacity="0.94" />
        <stop offset="100%" stopColor="#4C1D95" stopOpacity="0.72" />
      </linearGradient>
      {/* Tight crisp void-flame rim luminance (no muddy background blobs) */}
      <filter id={`flameGlow-${uid}`} x="-25%" y="-25%" width="150%" height="150%">
        <feDropShadow dx="0" dy="-1" stdDeviation="2.0" floodColor="#B469FF" floodOpacity="0.65" />
      </filter>
      {/* Piercing glowing void-predator iris */}
      <radialGradient id={`predatorIris-${uid}`} cx="50%" cy="54%" r="62%">
        <stop offset="0%" stopColor="#F5D0FE" />
        <stop offset="48%" stopColor="#C084FC" />
        <stop offset="100%" stopColor="#6B21A8" />
      </radialGradient>
      <filter id={`eyeGlow-${uid}`} x="-35%" y="-35%" width="170%" height="170%">
        <feDropShadow dx="0" dy="0" stdDeviation="2.2" floodColor="#C084FC" floodOpacity="0.82" />
      </filter>
      {leftEye && (
        <clipPath id={`eyeClipL-${uid}`}>
          <path d={leftEye.eyePath} />
        </clipPath>
      )}
      {rightEye && (
        <clipPath id={`eyeClipR-${uid}`}>
          <path d={rightEye.eyePath} />
        </clipPath>
      )}
    </defs>
  );

  // Fierce narrowed glowing predator eyes with razor-thin diamond slit pupils and 100%-closed glare blink
  const renderEyes = (left: EyeSpec, right: EyeSpec) => {
    if (isBlinking) {
      return (
        <g data-eyes-closed="true">
          <path
            d={left.blinkPath}
            fill="none"
            stroke="#C084FC"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d={right.blinkPath}
            fill="none"
            stroke="#C084FC"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </g>
      );
    }

    return (
      <g>
        <path
          d={left.eyePath}
          fill={`url(#predatorIris-${uid})`}
          filter={`url(#eyeGlow-${uid})`}
        />
        <g clipPath={`url(#eyeClipL-${uid})`}>
          <g ref={leftPupilRef} data-pupil="left" style={{ willChange: "transform" }}>
            <path
              d={buildSlitPath(left.cx, left.cy, left.slitHalfW, left.slitHalfH)}
              fill="#060110"
            />
            <circle
              cx={left.cx + left.glintDx}
              cy={left.cy + left.glintDy}
              r={left.glintR}
              fill="#FAF5FF"
              opacity="0.9"
            />
          </g>
        </g>
        <path
          d={left.browPath}
          fill="none"
          stroke="#040208"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        <path
          d={right.eyePath}
          fill={`url(#predatorIris-${uid})`}
          filter={`url(#eyeGlow-${uid})`}
        />
        <g clipPath={`url(#eyeClipR-${uid})`}>
          <g ref={rightPupilRef} data-pupil="right" style={{ willChange: "transform" }}>
            <path
              d={buildSlitPath(right.cx, right.cy, right.slitHalfW, right.slitHalfH)}
              fill="#060110"
            />
            <circle
              cx={right.cx + right.glintDx}
              cy={right.cy + right.glintDy}
              r={right.glintR}
              fill="#FAF5FF"
              opacity="0.92"
            />
          </g>
        </g>
        <path
          d={right.browPath}
          fill="none"
          stroke="#040208"
          strokeWidth="3.0"
          strokeLinecap="round"
        />
      </g>
    );
  };

  // Navbar menacing void-flame cat mark (blazing crown flames rising from top of head + slit eyes + fang)
  if (variant === "mark") {
    return (
      <svg viewBox="0 0 64 64" width="30" height="30" aria-hidden="true" className={className}>
        {renderVoidDefs()}
        <g transform="rotate(-3 32 36)">
          {/* Void flame crown licking up from top of head */}
          <path
            d="M17 24 C16 14 23 12 24 4 C27 10 31 11 33 2 C37 9 39 13 43 7 C44 14 48 16 48 25 Z"
            fill={`url(#voidFlameOuter-${uid})`}
          />
          <path
            d="M22 24 C23 17 27 15 29 10 C31 15 35 16 37 12 C39 17 42 19 43 24 Z"
            fill={`url(#voidFlameCore-${uid})`}
          />
          <path
            d="M14 31 L9 11 L20 19 L18 22 L27 23 C32 21.5 37 21.5 41 23 L55 9 L51 30 L56 35 L52 39 L55 44 L47 51 C41 56 33 58 26 57 C18 56 12 51 9 43 L12 38 L8 34 Z"
            fill={`url(#voidBase-${uid})`}
            stroke="#6D28D9"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M14 31 L9 11 L20 19 L18 22 L27 23 C32 21.5 37 21.5 41 23 L55 9 L51 30 L56 35 L52 39 L55 44 L47 51 C41 56 33 58 26 57 C18 56 12 51 9 43 L12 38 L8 34 Z"
            fill={`url(#voidNebulaViolet-${uid})`}
          />
          <path d="M15.5 27 L14 18 L22 24 Z" fill="#7C3AED" opacity="0.82" />
          <path d="M49 27 L51 15 L42.5 23.5 Z" fill="#C084FC" opacity="0.9" />
          <path d="M17.5 35.5 C21.8 36.4 26.5 38.2 29 41.2 C24.8 43.8 19.2 41.8 17.5 35.5 Z" fill={`url(#predatorIris-${uid})`} />
          <path d="M35 41 C38.2 37.2 43.8 35.2 49.2 34.8 C47.6 41.6 40 44 35 41 Z" fill={`url(#predatorIris-${uid})`} />
          <path d="M23.5 36.5 Q25 39.2 23.5 42 Q22 39.2 23.5 36.5 Z" fill="#060110" />
          <path d="M42.2 35.8 Q43.8 38.8 42.2 42 Q40.6 38.8 42.2 35.8 Z" fill="#060110" />
          <path d="M26.5 48.5 Q32 50.8 38.5 47.8" fill="none" stroke="#C4B5FD" strokeWidth="1.4" strokeLinecap="round" />
          <polygon points="34.5,49.1 36.6,48.6 35.8,52.3" fill="#F8F7FC" />
        </g>
      </svg>
    );
  }

  // Variant 1: PERCH (Blazing Void-Flame Predator Cat crouching ON TOP of Fahmi's photo box!)
  // Top border of portrait card aligns cleanly at y = 178, with clawed paw hooking over to y = 196.
  if (variant === "perch") {
    const spec = EYE_SPECS.perch;
    const svg = (
      <svg
        ref={svgRef}
        viewBox="0 0 252 202"
        aria-hidden="true"
        className="w-full h-auto block select-none overflow-visible"
      >
        {renderVoidDefs(spec.left, spec.right)}

        {/* LAYER 1: Blazing upper-body void flames rising organically off back, shoulders, and spine! */}
        <g filter={`url(#flameGlow-${uid})`}>
          {/* Outer blazing electric-violet flame tongues */}
          <motion.g
            animate={
              prefersReducedMotion
                ? undefined
                : { scaleY: [1, 1.11, 0.94, 1.07, 1], skewX: [0, -3.2, 2.6, -1.8, 0] }
            }
            transition={{ duration: 2.3, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformOrigin: "145px 128px" }}
          >
            <path
              d="M78 124 C74 102 88 94 94 74 C98 86 106 86 116 62 C121 76 128 74 138 46 C146 66 156 68 166 44 C170 64 180 68 188 54 C188 78 196 92 192 126 C188 144 176 156 164 156 L80 156 Z"
              fill={`url(#voidFlameOuter-${uid})`}
            />
          </motion.g>

          {/* Inner dark-void shadow flame core flickering in counter-phase (true dark-flame look!) */}
          <motion.g
            animate={
              prefersReducedMotion
                ? undefined
                : { scaleY: [1, 0.92, 1.12, 0.96, 1], skewX: [0, 2.8, -2.5, 1.5, 0] }
            }
            transition={{ duration: 1.85, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformOrigin: "142px 132px" }}
          >
            <path
              d="M88 128 C90 112 100 104 106 86 C110 96 118 95 126 74 C131 86 138 86 146 64 C153 80 162 82 170 66 C174 84 184 96 182 132 L92 136 Z"
              fill={`url(#voidFlameCore-${uid})`}
            />
          </motion.g>

          {/* Crown void-flame tongues blazing upward behind/between the sharp ears */}
          <motion.g
            animate={
              prefersReducedMotion
                ? undefined
                : { scaleY: [1, 1.13, 0.95, 1], skewX: [0, 2.5, -2.2, 0] }
            }
            transition={{ duration: 2.0, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformOrigin: "84px 66px" }}
          >
            <path
              d="M52 68 C52 52 63 48 68 30 C74 42 82 40 89 18 C96 36 104 38 112 24 C114 42 122 50 120 68 Z"
              fill={`url(#voidFlameOuter-${uid})`}
            />
            <path
              d="M62 68 C64 56 72 52 76 40 C80 48 86 48 92 34 C97 46 104 50 108 68 Z"
              fill={`url(#voidFlameCore-${uid})`}
            />
          </motion.g>
        </g>

        {/* Floating rising void embers drifting upward off the burning back & tail (SSR-safe for reduced motion) */}
        {PERCH_EMBERS.map((e) => (
          <motion.circle
            key={e.id}
            cx={e.cx}
            cy={e.cy}
            r={e.r}
            fill={e.id % 2 === 0 ? "#F0ABFC" : "#C084FC"}
            initial={{ opacity: 0 }}
            animate={
              prefersReducedMotion
                ? { opacity: 0 }
                : {
                    y: [0, e.dy],
                    x: [0, e.dx],
                    opacity: [0, 0.95, 0],
                    scale: [0.6, 1.1, 0.25],
                  }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : {
                    duration: e.dur,
                    delay: e.delay,
                    repeat: Infinity,
                    ease: "easeOut",
                  }
            }
          />
        ))}

        {/* Blazing jagged whip-like shadowy cosmic tail engulfed in rising void flames */}
        <motion.g
          animate={prefersReducedMotion ? undefined : { rotate: [0, 5.5, -3.5, 0] }}
          transition={{ duration: 4.0, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "170px 162px" }}
        >
          {/* Flame tongues burning off upper edge of the whip tail */}
          <path
            d="M174 148 C192 138 206 118 210 96 C216 104 222 96 226 76 C234 86 242 84 242 66 C246 86 240 108 228 128 C216 146 196 160 174 164 Z"
            fill={`url(#voidFlameOuter-${uid})`}
            filter={`url(#flameGlow-${uid})`}
          />
          <path
            d="M166 166 C194 168 218 150 228 122 L236 116 L228 110 C233 96 228 80 214 80 L220 91 L211 94 L216 104 C210 120 202 138 170 148 Z"
            fill={`url(#voidTailGrad-${uid})`}
            stroke="#6D28D9"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M166 166 C194 168 218 150 228 122 L236 116 L228 110 C233 96 228 80 214 80 L220 91 L211 94 L216 104 C210 120 202 138 170 148 Z"
            fill={`url(#voidNebulaPink-${uid})`}
          />
          <circle cx="218" cy="110" r="1.4" fill="#FAF5FF" />
          <polygon points="222,92 225,96 222,100 219,96" fill="#F0ABFC" />
        </motion.g>

        {/* Hunched jagged shadow-cat body resting on photo box edge (y = 178) */}
        <path
          d="M62 178 C56 160 62 134 82 122 L96 115 L103 119 L116 109 L123 115 L142 110 L148 117 C166 120 186 138 184 166 C182 176 172 178 154 178 Z"
          fill={`url(#voidBase-${uid})`}
          stroke="#5B21B6"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M62 178 C56 160 62 134 82 122 L96 115 L103 119 L116 109 L123 115 L142 110 L148 117 C166 120 186 138 184 166 C182 176 172 178 154 178 Z"
          fill={`url(#voidNebulaViolet-${uid})`}
        />
        <path
          d="M62 178 C56 160 62 134 82 122 L96 115 L103 119 L116 109 L123 115 L142 110 L148 117 C166 120 186 138 184 166 C182 176 172 178 154 178 Z"
          fill={`url(#voidNebulaIndigo-${uid})`}
        />
        <path
          d="M62 178 C56 160 62 134 82 122 L96 115 L103 119 L116 109 L123 115 L142 110 L148 117 C166 120 186 138 184 166 C182 176 172 178 154 178 Z"
          fill={`url(#voidNebulaPink-${uid})`}
        />

        {/* Cosmic stardust & shards inside shadowed body */}
        <circle cx="122" cy="148" r="1.5" fill="#FAF5FF" />
        <circle cx="152" cy="156" r="1.3" fill="#93C5FD" />
        <circle cx="166" cy="140" r="1.5" fill="#F0ABFC" />
        <circle cx="136" cy="166" r="1.1" fill="#C4B5FD" />
        <polygon points="142,132 144.5,136.5 142,141 139.5,136.5" fill="#FAF5FF" />

        {/* Tucked front shadow paw gripping top edge */}
        <path
          d="M50 178 C48 168 57 163 68 165 C74 167 76 173 74 178 Z"
          fill="#0B051E"
          stroke="#4C1D95"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Clawed front shadow paw hooking menacingly OVER the top lip of Fahmi's portrait card! */}
        <path
          d="M84 166 C82 176 84 188 93 190 C101 191 106 182 104 168 Z"
          fill="#0E0626"
          stroke="#5B21B6"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <polygon points="86,186 89,187 85,196" fill="#E9D5FF" />
        <polygon points="92.5,188 95.5,188 93.5,198" fill="#E9D5FF" />
        <polygon points="99,186 102,185 102,195" fill="#E9D5FF" />

        {/* Sinister jagged asymmetrical 3/4 shadow-cat head */}
        <motion.g
          key={`pr-head-${reactTick}`}
          initial={false}
          animate={
            reactTick > 0 && !prefersReducedMotion
              ? { y: [0, -6, 0], rotate: [0, -5, 3, 0] }
              : prefersReducedMotion
                ? { y: 0, rotate: 0 }
                : { y: [0, -1.6, 0] }
          }
          transition={
            reactTick > 0
              ? { duration: 0.34, ease: "easeOut" }
              : { duration: 3.4, repeat: Infinity, ease: "easeInOut" }
          }
          style={{ transformOrigin: "82px 126px" }}
        >
          <path
            d="M44 78 L32 36 L48 49 L46 53 L63 62 L73 58 L78 61 L88 55 L94 60 L101 60 L125 28 L124 71 L136 78 L129 88 L138 96 L126 106 L132 113 L120 119 C110 130 92 134 75 133 C57 132 44 123 38 112 L30 106 L38 99 L28 92 L38 86 Z"
            fill={`url(#voidBase-${uid})`}
            stroke="#5B21B6"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M44 78 L32 36 L48 49 L46 53 L63 62 L73 58 L78 61 L88 55 L94 60 L101 60 L125 28 L124 71 L136 78 L129 88 L138 96 L126 106 L132 113 L120 119 C110 130 92 134 75 133 C57 132 44 123 38 112 L30 106 L38 99 L28 92 L38 86 Z"
            fill={`url(#voidNebulaViolet-${uid})`}
          />
          <path
            d="M44 78 L32 36 L48 49 L46 53 L63 62 L73 58 L78 61 L88 55 L94 60 L101 60 L125 28 L124 71 L136 78 L129 88 L138 96 L126 106 L132 113 L120 119 C110 130 92 134 75 133 C57 132 44 123 38 112 L30 106 L38 99 L28 92 L38 86 Z"
            fill={`url(#voidNebulaIndigo-${uid})`}
          />

          <path d="M46 72 L39 45 L57 64 Z" fill="#7C3AED" opacity="0.76" />
          <path d="M120 69 L122 39 L106 63 Z" fill="#C084FC" opacity="0.88" />
          <circle cx="117" cy="112" r="1.1" fill="#93C5FD" />

          {renderEyes(spec.left, spec.right)}

          <polygon points="75,107.5 78.2,109.8 75,111.6 71.8,109.8" fill="#A855F7" />
          <path
            d="M64 117 Q75 121.5 91 115"
            fill="none"
            stroke="#C4B5FD"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
          <polygon points="82.5,117.4 86.2,116.2 84.8,123.2" fill="#F8F7FC" />
        </motion.g>
      </svg>
    );

    return (
      <motion.button
        type="button"
        onClick={handleCatTap}
        whileHover={prefersReducedMotion ? undefined : { y: -2 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
        transition={{ type: "spring", stiffness: 360, damping: 22 }}
        aria-label="Maskot kucing kobaran void di atas bingkai foto. Klik untuk melihat reaksinya."
        className={`relative block bg-transparent border-0 p-0 cursor-pointer focus-visible:rounded-2xl ${className}`}
      >
        {svg}
        <AnimatePresence>
          {showBurst && !prefersReducedMotion && (
            <div aria-hidden="true" className="pointer-events-none absolute left-[36%] top-[24%] -translate-x-1/2">
              {VOID_SHARDS_BURST.map((s) => (
                <motion.span
                  key={`${reactTick}-${s.id}`}
                  initial={{ opacity: 1, x: 0, y: 0, scale: 0.4, rotate: 45 }}
                  animate={{ opacity: 0, x: s.dx, y: s.dy, scale: 1.2, rotate: 135 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.42, ease: "easeOut" }}
                  style={{ width: s.size, height: s.size }}
                  className="absolute block bg-[#C084FC]"
                />
              ))}
            </div>
          )}
        </AnimatePresence>
      </motion.button>
    );
  }

  // Variant 2: WALK (Sinister void-flame shadow cat prowling corner-to-corner with wind-swept dorsal flames!)
  if (variant === "walk") {
    const spec = EYE_SPECS.walk;
    const isMoving = walkState !== "idle";
    const strideTable = [
      { bob: 0, flRot: -22, frRot: 20, blRot: 20, brRot: -20, tailDeg: -10, flameScale: 1.08 },
      { bob: -4.2, flRot: -4, frRot: 4, blRot: 4, brRot: -4, tailDeg: 6, flameScale: 0.95 },
      { bob: 0, flRot: 20, frRot: -22, blRot: -20, brRot: 20, tailDeg: 11, flameScale: 1.12 },
      { bob: -4.2, flRot: 4, frRot: -4, blRot: -4, brRot: 4, tailDeg: -4, flameScale: 0.98 },
    ];
    const pose = isMoving
      ? strideTable[walkFrame]
      : { bob: 0, flRot: 0, frRot: 0, blRot: 0, brRot: 0, tailDeg: 0, flameScale: 1 };
    const walkTilt = walkState === "down" ? 6 : walkState === "up" ? -7 : 0;

    return (
      <motion.button
        type="button"
        onClick={handleCatTap}
        whileHover={prefersReducedMotion ? undefined : { scale: 1.07 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
        aria-label="Kucing kobaran void berjalan zigzag melintasi layar. Klik untuk melihat reaksinya."
        className={`relative block bg-transparent border-0 p-0 cursor-pointer focus-visible:rounded-2xl ${className}`}
      >
        <div
          style={{
            transform: facing === "right" ? "scaleX(-1)" : "scaleX(1)",
            transition: "transform 160ms ease-out",
          }}
        >
          <svg
            ref={svgRef}
            viewBox="0 0 184 158"
            aria-hidden="true"
            className="w-full h-auto block select-none overflow-visible"
          >
            {renderVoidDefs(spec.left, spec.right)}
            <g transform={`translate(0, ${pose.bob}) rotate(${walkTilt} 88 94)`}>
              {/* Swept-back blazing void flames roaring off upper back & shoulders while prowling! */}
              <g filter={`url(#flameGlow-${uid})`}>
                <g transform={`translate(0, ${((1 - pose.flameScale) * 28).toFixed(1)}) scale(1, ${pose.flameScale})`}>
                  <path
                    d="M66 86 C70 64 84 60 94 34 C99 48 108 48 119 26 C124 44 134 46 146 30 C145 50 154 60 144 86 L72 90 Z"
                    fill={`url(#voidFlameOuter-${uid})`}
                  />
                  <path
                    d="M78 86 C82 70 92 66 100 48 C105 58 113 58 122 42 C126 56 135 60 134 86 Z"
                    fill={`url(#voidFlameCore-${uid})`}
                  />
                </g>
              </g>

              {/* Blazing jagged whip tail */}
              <g transform={`rotate(${pose.tailDeg} 128 94)`}>
                <path
                  d="M128 84 C146 74 162 56 168 32 C174 42 182 38 180 22 C184 44 178 66 166 82 C154 96 140 100 124 98 Z"
                  fill={`url(#voidFlameOuter-${uid})`}
                  filter={`url(#flameGlow-${uid})`}
                />
                <path
                  d="M124 100 C146 96 164 76 168 52 L174 46 L166 42 C167 34 160 31 153 36 L156 43 L149 45 C150 60 142 80 122 88 Z"
                  fill={`url(#voidTailGrad-${uid})`}
                  stroke="#6D28D9"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <circle cx="156" cy="60" r="1.3" fill="#FAF5FF" />
                <circle cx="146" cy="76" r="1.1" fill="#F0ABFC" />
              </g>

              {/* Far stalking shadow legs */}
              <g transform={`rotate(${pose.frRot} 66 112)`}>
                <path d="M61 110 L71 110 L69 136 L60 135 Z" fill="#080316" stroke="#3B1D8C" strokeWidth="1.3" strokeLinejoin="round" />
              </g>
              <g transform={`rotate(${pose.brRot} 108 112)`}>
                <path d="M103 110 L113 110 L111 136 L102 135 Z" fill="#080316" stroke="#3B1D8C" strokeWidth="1.3" strokeLinejoin="round" />
              </g>

              {/* Arching jagged shadow torso */}
              <path
                d="M48 92 C50 78 66 72 80 74 L88 67 L94 72 L106 68 L111 74 C124 78 132 88 130 104 C130 117 115 124 92 124 C65 124 46 115 48 92 Z"
                fill={`url(#voidBase-${uid})`}
                stroke="#5B21B6"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="M48 92 C50 78 66 72 80 74 L88 67 L94 72 L106 68 L111 74 C124 78 132 88 130 104 C130 117 115 124 92 124 C65 124 46 115 48 92 Z"
                fill={`url(#voidNebulaViolet-${uid})`}
              />
              <path
                d="M48 92 C50 78 66 72 80 74 L88 67 L94 72 L106 68 L111 74 C124 78 132 88 130 104 C130 117 115 124 92 124 C65 124 46 115 48 92 Z"
                fill={`url(#voidNebulaIndigo-${uid})`}
              />
              <path
                d="M48 92 C50 78 66 72 80 74 L88 67 L94 72 L106 68 L111 74 C124 78 132 88 130 104 C130 117 115 124 92 124 C65 124 46 115 48 92 Z"
                fill={`url(#voidNebulaPink-${uid})`}
              />

              <circle cx="86" cy="98" r="1.4" fill="#FAF5FF" />
              <circle cx="107" cy="105" r="1.3" fill="#F0ABFC" />
              <circle cx="72" cy="109" r="1.1" fill="#93C5FD" />
              <polygon points="97,87 99,90.5 97,94 95,90.5" fill="#FAF5FF" />

              {/* Near stalking shadow legs */}
              <g transform={`rotate(${pose.flRot} 58 113)`}>
                <path d="M52 111 L63 111 L60 138 L51 137 Z" fill="#10062B" stroke="#5B21B6" strokeWidth="1.4" strokeLinejoin="round" />
              </g>
              <g transform={`rotate(${pose.blRot} 100 113)`}>
                <path d="M94 111 L105 111 L102 138 L93 137 Z" fill="#10062B" stroke="#5B21B6" strokeWidth="1.4" strokeLinejoin="round" />
              </g>

              {/* Jagged menacing 3/4 stalking head with small crown flames */}
              <g>
                <path
                  d="M36 46 C38 34 48 32 54 18 C59 28 66 28 73 16 C76 30 82 34 80 48 Z"
                  fill={`url(#voidFlameOuter-${uid})`}
                />
                <path
                  d="M28 56 L18 26 L32 36 L31 40 L43 45 L53 42 L67 44 L84 22 L85 52 L94 58 L88 65 L95 72 L86 80 L90 86 L81 90 C74 98 62 100 52 99 C38 98 28 92 24 83 L17 78 L23 72 L15 66 L24 62 Z"
                  fill={`url(#voidBase-${uid})`}
                  stroke="#5B21B6"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M28 56 L18 26 L32 36 L31 40 L43 45 L53 42 L67 44 L84 22 L85 52 L94 58 L88 65 L95 72 L86 80 L90 86 L81 90 C74 98 62 100 52 99 C38 98 28 92 24 83 L17 78 L23 72 L15 66 L24 62 Z"
                  fill={`url(#voidNebulaViolet-${uid})`}
                />
                <path d="M29 52 L24.5 33 L38 46.5 Z" fill="#7C3AED" opacity="0.8" />
                <path d="M81 50 L82.5 31 L71 46 Z" fill="#C084FC" opacity="0.9" />

                {renderEyes(spec.left, spec.right)}

                <polygon points="52.5,79 55.2,81 52.5,82.4 49.8,81" fill="#A855F7" />
                <path d="M44.5 86 Q52.5 89.2 63.5 84.5" fill="none" stroke="#C4B5FD" strokeWidth="1.35" strokeLinecap="round" />
                <polygon points="57.2,86.5 60,85.6 59,90.8" fill="#F8F7FC" />
              </g>
            </g>
          </svg>
        </div>
      </motion.button>
    );
  }

  // Variant 3: PEEK (Sinister void-flame cat lurking over #kontak divider with blazing crown, tail & claws)
  const spec = EYE_SPECS.peek;
  const peekSvg = (
    <svg
      ref={svgRef}
      viewBox="0 0 234 146"
      aria-hidden="true"
      className="w-full h-auto block select-none overflow-visible"
    >
      {renderVoidDefs(spec.left, spec.right)}

      {/* Blazing void flames rising off the top of the lurking head crown */}
      <g filter={`url(#flameGlow-${uid})`}>
        <motion.g
          animate={
            prefersReducedMotion
              ? undefined
              : { scaleY: [1, 1.12, 0.94, 1.07, 1], skewX: [0, -2.8, 2.4, 0] }
          }
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "98px 68px" }}
        >
          <path
            d="M54 68 C52 46 66 42 74 18 C80 34 89 32 99 6 C108 28 118 30 128 12 C131 34 142 40 144 68 Z"
            fill={`url(#voidFlameOuter-${uid})`}
          />
        </motion.g>
        <motion.g
          animate={
            prefersReducedMotion
              ? undefined
              : { scaleY: [1, 0.92, 1.1, 1], skewX: [0, 2.5, -2.2, 0] }
          }
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "98px 68px" }}
        >
          <path
            d="M66 68 C68 54 78 50 84 32 C90 44 97 44 104 24 C110 40 119 44 128 68 Z"
            fill={`url(#voidFlameCore-${uid})`}
          />
        </motion.g>
      </g>

      {PEEK_EMBERS.map((e) => (
        <motion.circle
          key={e.id}
          cx={e.cx}
          cy={e.cy}
          r={e.r}
          fill={e.id % 2 === 0 ? "#F0ABFC" : "#C084FC"}
          initial={{ opacity: 0 }}
          animate={
            prefersReducedMotion
              ? { opacity: 0 }
              : {
                  y: [0, e.dy],
                  x: [0, e.dx],
                  opacity: [0, 0.95, 0],
                  scale: [0.6, 1.05, 0.2],
                }
          }
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : {
                  duration: e.dur,
                  delay: e.delay,
                  repeat: Infinity,
                  ease: "easeOut",
                }
          }
        />
      ))}

      {/* Jagged whip-like blazing cosmic tail tip rising menacingly on the right */}
      <motion.g
        animate={prefersReducedMotion ? undefined : { rotate: [0, 6, -4, 0] }}
        transition={{ duration: 4.0, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "194px 144px" }}
      >
        <path
          d="M184 134 C190 108 202 92 214 76 C222 86 230 82 228 68 C232 92 222 114 206 140 Z"
          fill={`url(#voidFlameOuter-${uid})`}
          filter={`url(#flameGlow-${uid})`}
        />
        <path
          d="M180 145 C185 120 198 100 212 96 L222 92 L214 104 L220 110 C212 116 206 128 202 145 Z"
          fill={`url(#voidTailGrad-${uid})`}
          stroke="#6D28D9"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <circle cx="206" cy="114" r="1.4" fill="#FAF5FF" />
        <circle cx="198" cy="129" r="1.1" fill="#F0ABFC" />
      </motion.g>

      {/* Sinister jagged head lurking over the divider */}
      <motion.g
        key={`pk-head-${reactTick}`}
        initial={false}
        animate={
          reactTick > 0 && !prefersReducedMotion
            ? { y: [0, -5, 0], rotate: [0, -3.5, 2.5, 0] }
            : { y: 0, rotate: 0 }
        }
        transition={{ duration: 0.34, ease: "easeOut" }}
        style={{ transformOrigin: "102px 132px" }}
      >
        <path
          d="M48 74 L34 30 L53 46 L51 51 L71 58 L84 52 L90 56 L102 48 L108 54 L120 53 L150 22 L149 66 L163 74 L155 86 L166 96 L154 108 L160 117 L148 126 C138 137 120 142 100 142 C77 142 57 136 46 122 L36 114 L45 106 L34 98 L44 90 Z"
          fill={`url(#voidBase-${uid})`}
          stroke="#5B21B6"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M48 74 L34 30 L53 46 L51 51 L71 58 L84 52 L90 56 L102 48 L108 54 L120 53 L150 22 L149 66 L163 74 L155 86 L166 96 L154 108 L160 117 L148 126 C138 137 120 142 100 142 C77 142 57 136 46 122 L36 114 L45 106 L34 98 L44 90 Z"
          fill={`url(#voidNebulaViolet-${uid})`}
        />
        <path
          d="M48 74 L34 30 L53 46 L51 51 L71 58 L84 52 L90 56 L102 48 L108 54 L120 53 L150 22 L149 66 L163 74 L155 86 L166 96 L154 108 L160 117 L148 126 C138 137 120 142 100 142 C77 142 57 136 46 122 L36 114 L45 106 L34 98 L44 90 Z"
          fill={`url(#voidNebulaIndigo-${uid})`}
        />

        <path d="M51 68 L43 39 L65 59 Z" fill="#7C3AED" opacity="0.78" />
        <path d="M144 63 L147 33 L127 56 Z" fill="#C084FC" opacity="0.9" />
        <circle cx="142" cy="110" r="1.2" fill="#93C5FD" />
        <circle cx="60" cy="116" r="1.1" fill="#F0ABFC" />

        {renderEyes(spec.left, spec.right)}

        <polygon points="97,101 101,104 97,106.2 93,104" fill="#A855F7" />
        <path
          d="M84 112.5 Q97 117.5 115 110"
          fill="none"
          stroke="#C4B5FD"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <polygon points="105,112.8 109.2,111.5 107.6,119.5" fill="#F8F7FC" />
      </motion.g>

      {/* Uneven clawed shadow paws gripping #kontak divider */}
      <path
        d="M22 145 C22 129 34 122 47 123 C58 124 64 131 64 145 Z"
        fill="#0D0524"
        stroke="#5B21B6"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <polygon points="31,136 35,136 32,146" fill="#E9D5FF" />
      <polygon points="41,135 45,135 43,146" fill="#E9D5FF" />
      <polygon points="51,136 55,136 54,146" fill="#E9D5FF" />

      <path
        d="M128 145 C128 131 135 124 147 124 C159 124 167 130 167 145 Z"
        fill="#0D0524"
        stroke="#5B21B6"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <polygon points="136,136 140,136 138,146" fill="#E9D5FF" />
      <polygon points="146,135 150,135 148,146" fill="#E9D5FF" />
      <polygon points="156,136 160,136 159,146" fill="#E9D5FF" />
    </svg>
  );

  if (!interactive) {
    return <div className={className}>{peekSvg}</div>;
  }

  return (
    <motion.button
      type="button"
      onClick={handleCatTap}
      whileHover={prefersReducedMotion ? undefined : { y: -2 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
      aria-label="Maskot kucing kobaran void mengintip. Klik untuk melihat reaksinya."
      className={`relative block bg-transparent border-0 p-0 cursor-pointer focus-visible:rounded-xl ${className}`}
    >
      {peekSvg}
      <AnimatePresence>
        {showBurst && !prefersReducedMotion && (
          <div aria-hidden="true" className="pointer-events-none absolute left-[46%] top-[22%] -translate-x-1/2">
            {VOID_SHARDS_BURST.map((s) => (
              <motion.span
                key={`${reactTick}-${s.id}`}
                initial={{ opacity: 1, x: 0, y: 0, scale: 0.4, rotate: 45 }}
                animate={{ opacity: 0, x: s.dx, y: s.dy, scale: 1.2, rotate: 135 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.42, ease: "easeOut" }}
                style={{ width: s.size, height: s.size }}
                className="absolute block bg-[#C084FC]"
              />
            ))}
          </div>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
