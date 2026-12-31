"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { computePupilOffset } from "@/lib/catEyeMath";

export interface BlackCatMascotProps {
  variant: "perch" | "walk" | "mark";
  /** Walk cycle frame 0..3 when variant === "walk" */
  walkFrame?: 0 | 1 | 2 | 3;
  /** Scroll walking state when variant === "walk" */
  walkState?: "idle" | "down" | "up";
  /** Horizontal facing direction ("left" is default SVG facing) */
  facing?: "left" | "right";
  /** Extra body pitch angle in degrees (used during hop-off, zigzag slope, and climbing Mari Terhubung) */
  tiltDeg?: number;
  /** Custom aria-label for current location */
  ariaLabel?: string;
  className?: string;
  interactive?: boolean;
}

interface EyeSpec {
  cx: number;
  cy: number;
  /** Fierce Kurotsuki narrowed predator eye window (wider open iris so cursor tracking pops clearly!) */
  eyePath: string;
  /** Heavy dark furrowed brow/lash sweep */
  browPath: string;
  /** Sinister V-slanted closed blink slit */
  blinkPath: string;
  /** Sharp vertical predator slit pupil dimensions */
  slitHalfW: number;
  slitHalfH: number;
  /** Crisp specular glint offset */
  glintDx: number;
  glintDy: number;
  glintR: number;
  /** Generous travel inside clipped iris so eye tracking is unmistakably visible */
  maxRx: number;
  maxRy: number;
}

// Both "perch" and "walk" share the EXACT SAME 248x182 viewBox so size NEVER shifts across the journey!
const EYE_SPECS: Record<"perch" | "walk", { vbW: number; vbH: number; left: EyeSpec; right: EyeSpec }> = {
  perch: {
    vbW: 248,
    vbH: 182,
    left: {
      cx: 60,
      cy: 79,
      eyePath: "M 44 70 C 54 71.5 66 75.5 72.5 82.5 C 63 89.5 49 85 44 70 Z",
      browPath: "M 41 67.5 C 53 69.5 66 74.2 74.5 82",
      blinkPath: "M 45 74.5 Q 58.5 80.5 71.5 82.2",
      slitHalfW: 3.1,
      slitHalfH: 8.8,
      glintDx: -3.2,
      glintDy: -2.4,
      glintR: 1.9,
      maxRx: 7.4,
      maxRy: 3.6,
    },
    right: {
      cx: 102,
      cy: 77,
      eyePath: "M 84.5 82 C 92 72.5 106 67.8 119.5 66.8 C 115.5 83.5 96.5 89.5 84.5 82 Z",
      browPath: "M 82.8 81.2 C 91 70.5 106.5 65.5 122.5 64.5",
      blinkPath: "M 85.5 81 Q 101.5 77 118 71.5",
      slitHalfW: 3.5,
      slitHalfH: 9.5,
      glintDx: -3.6,
      glintDy: -2.6,
      glintR: 2.1,
      maxRx: 8.4,
      maxRy: 4.0,
    },
  },
  walk: {
    vbW: 248,
    vbH: 182,
    left: {
      cx: 56,
      cy: 68,
      eyePath: "M 41.5 60 C 50.5 61.4 61 65 67 71.5 C 58.5 77.8 46 73.5 41.5 60 Z",
      browPath: "M 38.8 57.8 C 49.5 59.5 61.2 63.8 68.8 71",
      blinkPath: "M 42.5 64 Q 54.5 69.2 66 71",
      slitHalfW: 2.8,
      slitHalfH: 8.0,
      glintDx: -2.9,
      glintDy: -2.1,
      glintR: 1.75,
      maxRx: 6.8,
      maxRy: 3.3,
    },
    right: {
      cx: 94,
      cy: 66,
      eyePath: "M 78 71 C 85 62.2 97.5 58 110 57 C 106.5 72 89 77.5 78 71 Z",
      browPath: "M 76.5 70.2 C 84 60.5 98 56 112.8 55",
      blinkPath: "M 79 70 Q 93.5 66.5 108.8 61.5",
      slitHalfW: 3.2,
      slitHalfH: 8.6,
      glintDx: -3.3,
      glintDy: -2.3,
      glintR: 1.95,
      maxRx: 7.8,
      maxRy: 3.6,
    },
  },
};

const VOID_SHARDS_BURST = [
  { id: 0, dx: -28, dy: -34, size: 6 },
  { id: 1, dx: 32, dy: -30, size: 5.5 },
  { id: 2, dx: -40, dy: -6, size: 4.5 },
  { id: 3, dx: 40, dy: 4, size: 5 },
  { id: 4, dx: 3, dy: -44, size: 7 },
];

interface FlameWispSpec {
  x: number;
  y: number;
  scale: number;
  rot: number;
  delay: string;
  dur: string;
  flip?: boolean;
}

// Many SMALL Sakuga flame wisps hugging the contour like Kurotsuki (preserving sleek cat silhouette!)
const PERCH_FLAMES: FlameWispSpec[] = [
  { x: 40, y: 40, scale: 0.38, rot: -22, delay: "-0.05s", dur: "0.58s" },
  { x: 64, y: 40, scale: 0.34, rot: -8, delay: "-0.22s", dur: "0.64s", flip: true },
  { x: 112, y: 22, scale: 0.40, rot: 12, delay: "-0.37s", dur: "0.60s" },
  { x: 132, y: 66, scale: 0.36, rot: 22, delay: "-0.14s", dur: "0.66s", flip: true },
  { x: 94, y: 100, scale: 0.44, rot: -8, delay: "-0.48s", dur: "0.56s" },
  { x: 118, y: 93, scale: 0.50, rot: 4, delay: "-0.11s", dur: "0.62s", flip: true },
  { x: 142, y: 91, scale: 0.52, rot: 10, delay: "-0.29s", dur: "0.58s" },
  { x: 165, y: 100, scale: 0.46, rot: 18, delay: "-0.51s", dur: "0.64s", flip: true },
  { x: 180, y: 120, scale: 0.40, rot: 26, delay: "-0.18s", dur: "0.60s" },
  { x: 58, y: 130, scale: 0.36, rot: -24, delay: "-0.41s", dur: "0.65s", flip: true },
  { x: 204, y: 118, scale: 0.42, rot: 18, delay: "-0.07s", dur: "0.57s" },
  { x: 224, y: 90, scale: 0.48, rot: 12, delay: "-0.33s", dur: "0.61s", flip: true },
  { x: 218, y: 64, scale: 0.38, rot: 2, delay: "-0.54s", dur: "0.55s" },
];

const WALK_FLAMES: FlameWispSpec[] = [
  { x: 35, y: 34, scale: 0.36, rot: -16, delay: "-0.09s", dur: "0.58s" },
  { x: 104, y: 18, scale: 0.38, rot: 16, delay: "-0.31s", dur: "0.62s", flip: true },
  { x: 114, y: 78, scale: 0.44, rot: 14, delay: "-0.15s", dur: "0.56s" },
  { x: 136, y: 72, scale: 0.52, rot: 18, delay: "-0.44s", dur: "0.60s", flip: true },
  { x: 160, y: 74, scale: 0.48, rot: 22, delay: "-0.22s", dur: "0.58s" },
  { x: 180, y: 88, scale: 0.42, rot: 28, delay: "-0.52s", dur: "0.64s", flip: true },
  { x: 74, y: 134, scale: 0.34, rot: 16, delay: "-0.12s", dur: "0.62s" },
  { x: 148, y: 134, scale: 0.36, rot: 20, delay: "-0.39s", dur: "0.59s", flip: true },
  { x: 202, y: 82, scale: 0.42, rot: 22, delay: "-0.26s", dur: "0.57s" },
  { x: 222, y: 54, scale: 0.46, rot: 16, delay: "-0.04s", dur: "0.60s", flip: true },
  { x: 214, y: 32, scale: 0.38, rot: 10, delay: "-0.47s", dur: "0.55s" },
];

function buildSlitPath(cx: number, cy: number, halfW: number, halfH: number) {
  return `M ${cx} ${cy - halfH} Q ${cx + halfW * 1.45} ${cy} ${cx} ${cy + halfH} Q ${cx - halfW * 1.45} ${cy} ${cx} ${cy - halfH} Z`;
}

/**
 * 6-frame Sakuga hand-drawn flame wisp modeled after the reference S-wave + negative-space bite + pinch-off droplet loop.
 * Uses pure GPU CSS steps(1) opacity cycling (zero React re-renders, freezes cleanly on frame 0 under prefers-reduced-motion).
 */
function VoidFlameWisp({
  spec,
  gradId,
  coreId,
}: {
  spec: FlameWispSpec;
  gradId: string;
  coreId: string;
}) {
  const sx = spec.flip ? -spec.scale : spec.scale;
  const styleVars = {
    "--vf-delay": spec.delay,
    "--vf-dur": spec.dur,
  } as CSSProperties;

  return (
    <g
      transform={`translate(${spec.x}, ${spec.y}) rotate(${spec.rot}) scale(${sx}, ${spec.scale})`}
      style={styleVars}
    >
      {/* Frame 0: Plump base, S-wave curling right */}
      <g className="vf-f0">
        <path
          d="M 0 0 C -11 -4 -14 -16 -6 -24 C 1 -30 8 -34 11 -44 C 14 -31 11 -20 5 -12 C 11 -10 10 -2 0 0 Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M -1 -2 C -6 -6 -6 -15 0 -21 C 4 -15 4 -6 -1 -2 Z"
          fill={`url(#${coreId})`}
        />
      </g>

      {/* Frame 1: Left-flank negative-space bite rises, neck pinches thin */}
      <g className="vf-f1">
        <path
          d="M 0 0 C -12 -5 -12 -15 -3 -19 C -8 -24 -6 -32 3 -40 C 7 -45 6 -51 2 -54 C 12 -46 13 -34 6 -24 C 13 -16 11 -4 0 0 Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M 1 -3 C -4 -7 -3 -14 2 -18 C 6 -12 5 -5 1 -3 Z"
          fill={`url(#${coreId})`}
        />
      </g>

      {/* Frame 2: Top flame droplet PINCHES OFF and floats upward while body snaps left! */}
      <g className="vf-f2">
        <path
          d="M 0 0 C -11 -4 -15 -14 -9 -25 C -5 -32 2 -31 4 -24 C 9 -28 14 -20 10 -10 C 8 -4 5 -1 0 0 Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M 4 -38 C 1 -44 5 -52 10 -56 C 12 -49 10 -41 4 -38 Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M -2 -3 C -6 -8 -5 -16 0 -20 C 3 -14 3 -6 -2 -3 Z"
          fill={`url(#${coreId})`}
        />
      </g>

      {/* Frame 3: Detached droplet shrinks high above, right-flank bite carves in */}
      <g className="vf-f3">
        <path
          d="M 0 0 C -10 -4 -13 -15 -6 -26 C -1 -34 -7 -41 -11 -45 C 1 -42 9 -34 8 -23 C 3 -18 11 -13 10 -6 C 8 -1 4 0 0 0 Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M 8 -50 C 7 -55 10 -60 13 -63 C 14 -58 12 -52 8 -50 Z"
          fill={`url(#${gradId})`}
          opacity="0.75"
        />
        <path
          d="M -1 -3 C -5 -8 -4 -15 1 -19 C 4 -13 3 -6 -1 -3 Z"
          fill={`url(#${coreId})`}
        />
      </g>

      {/* Frame 4: Right-flank bite rolls higher, left tip stretches into thin pinch neck */}
      <g className="vf-f4">
        <path
          d="M 0 0 C -12 -5 -14 -16 -5 -22 C -12 -28 -11 -39 -4 -49 C -1 -41 5 -36 10 -27 C 14 -18 11 -5 0 0 Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M 1 -3 C -4 -8 -3 -15 2 -20 C 6 -13 5 -6 1 -3 Z"
          fill={`url(#${coreId})`}
        />
      </g>

      {/* Frame 5: Second wisp detaches high-left as base swells right into Frame 0 */}
      <g className="vf-f5">
        <path
          d="M 0 0 C -10 -4 -13 -13 -7 -22 C -2 -29 6 -33 10 -25 C 13 -17 11 -5 0 0 Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M -7 -36 C -11 -42 -9 -50 -4 -55 C -1 -48 -3 -40 -7 -36 Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M 0 -2 C -4 -7 -4 -14 2 -18 C 5 -12 4 -5 0 -2 Z"
          fill={`url(#${coreId})`}
        />
      </g>
    </g>
  );
}

export default function BlackCatMascot({
  variant,
  walkFrame = 0,
  walkState = "idle",
  facing = "left",
  tiltDeg = 0,
  ariaLabel,
  className = "",
  interactive = true,
}: BlackCatMascotProps) {
  const uid = useId().replace(/:/g, "");
  const prefersReducedMotion = useReducedMotion();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const leftPupilRef = useRef<SVGGElement | null>(null);
  const rightPupilRef = useRef<SVGGElement | null>(null);
  const headGazeRef = useRef<SVGGElement | null>(null);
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

    const resetGaze = () => {
      if (leftPupilRef.current) leftPupilRef.current.style.transform = "translate(0px, 0px)";
      if (rightPupilRef.current) rightPupilRef.current.style.transform = "translate(0px, 0px)";
      if (headGazeRef.current) headGazeRef.current.style.transform = "translate(0px, 0px)";
    };

    if (prefersReducedMotion) {
      resetGaze();
      return;
    }

    const spec = EYE_SPECS[variant];
    let rafId = 0;
    let pointerX = 0;
    let pointerY = 0;
    let hasPointer = false;

    const applyGaze = () => {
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

      // Tight 95px saturation radius + generous ±7..8px sweep makes cursor eye-tracking instantly unmistakable!
      const lOff = computePupilOffset(
        pointerX,
        pointerY,
        leftScreenX,
        rect.top + spec.left.cy * scaleY,
        spec.left.maxRx,
        spec.left.maxRy,
        95
      );
      const rOff = computePupilOffset(
        pointerX,
        pointerY,
        rightScreenX,
        rect.top + spec.right.cy * scaleY,
        spec.right.maxRx,
        spec.right.maxRy,
        95
      );

      const dirSign = mirrored ? -1 : 1;

      if (leftPupilRef.current) {
        leftPupilRef.current.style.transform = `translate(${(lOff.x * dirSign).toFixed(3)}px, ${lOff.y}px)`;
      }
      if (rightPupilRef.current) {
        rightPupilRef.current.style.transform = `translate(${(rOff.x * dirSign).toFixed(3)}px, ${rOff.y}px)`;
      }
      if (headGazeRef.current) {
        const avgX = ((lOff.x + rOff.x) * 0.5 * dirSign * 0.42).toFixed(2);
        const avgY = ((lOff.y + rOff.y) * 0.5 * 0.36).toFixed(2);
        headGazeRef.current.style.transform = `translate(${avgX}px, ${avgY}px)`;
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      hasPointer = true;
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyGaze);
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

  // Kurotsuki obsidian-black void body + small animated Sakuga purple flame gradients + luminous predator eyes
  const renderVoidDefs = (leftEye?: EyeSpec, rightEye?: EyeSpec) => (
    <defs>
      <radialGradient id={`voidBase-${uid}`} cx="48%" cy="56%" r="74%">
        <stop offset="0%" stopColor="#1B0A47" />
        <stop offset="42%" stopColor="#0B051F" />
        <stop offset="76%" stopColor="#050310" />
        <stop offset="100%" stopColor="#020106" />
      </radialGradient>
      <radialGradient id={`voidNebulaViolet-${uid}`} cx="60%" cy="62%" r="48%">
        <stop offset="0%" stopColor="#A855F7" stopOpacity="0.46" />
        <stop offset="48%" stopColor="#6D28D9" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#020106" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`voidTailGrad-${uid}`} cx="58%" cy="36%" r="72%">
        <stop offset="0%" stopColor="#7C3AED" />
        <stop offset="38%" stopColor="#260F63" />
        <stop offset="76%" stopColor="#0B051F" />
        <stop offset="100%" stopColor="#020106" />
      </radialGradient>
      {/* Kurotsuki wispy void flame gradient (vivid violet-magenta tendrils with dark inner core) */}
      <linearGradient id={`voidFlameGrad-${uid}`} x1="50%" y1="100%" x2="50%" y2="0%">
        <stop offset="0%" stopColor="#4C1D95" stopOpacity="0.92" />
        <stop offset="42%" stopColor="#9333EA" stopOpacity="0.95" />
        <stop offset="78%" stopColor="#C084FC" stopOpacity="0.95" />
        <stop offset="100%" stopColor="#F0ABFC" stopOpacity="0.9" />
      </linearGradient>
      <linearGradient id={`voidFlameCore-${uid}`} x1="50%" y1="100%" x2="50%" y2="0%">
        <stop offset="0%" stopColor="#05020D" stopOpacity="0.95" />
        <stop offset="68%" stopColor="#1E0A4A" stopOpacity="0.82" />
        <stop offset="100%" stopColor="#5B21B6" stopOpacity="0.25" />
      </linearGradient>
      <filter id={`flameSoft-${uid}`} x="-35%" y="-35%" width="170%" height="170%">
        <feDropShadow dx="0" dy="-0.5" stdDeviation="1.5" floodColor="#B469FF" floodOpacity="0.72" />
      </filter>
      {/* High-contrast luminous predator iris so the sweeping vertical slit pupil pops unmistakably */}
      <radialGradient id={`predatorIris-${uid}`} cx="50%" cy="54%" r="65%">
        <stop offset="0%" stopColor="#FAF5FF" />
        <stop offset="46%" stopColor="#D8B4FE" />
        <stop offset="82%" stopColor="#A855F7" />
        <stop offset="100%" stopColor="#581C87" />
      </radialGradient>
      <filter id={`eyeGlow-${uid}`} x="-35%" y="-35%" width="170%" height="170%">
        <feDropShadow dx="0" dy="0" stdDeviation="2.4" floodColor="#C084FC" floodOpacity="0.88" />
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

  // High-contrast predator eyes with wide sweeping razor-slit pupil + crisp glint + 100%-closed blink
  const renderEyes = (left: EyeSpec, right: EyeSpec) => {
    if (isBlinking) {
      return (
        <g data-eyes-closed="true">
          <path
            d={left.blinkPath}
            fill="none"
            stroke="#C084FC"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d={right.blinkPath}
            fill="none"
            stroke="#C084FC"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </g>
      );
    }

    return (
      <g>
        {/* Far predator eye (left) */}
        <path
          d={left.eyePath}
          fill={`url(#predatorIris-${uid})`}
          filter={`url(#eyeGlow-${uid})`}
        />
        <g clipPath={`url(#eyeClipL-${uid})`}>
          <g ref={leftPupilRef} data-pupil="left" style={{ willChange: "transform" }}>
            <circle cx={left.cx} cy={left.cy} r={left.slitHalfH * 0.85} fill="#E9D5FF" opacity="0.35" />
            <path
              d={buildSlitPath(left.cx, left.cy, left.slitHalfW, left.slitHalfH)}
              fill="#05010D"
            />
            <circle
              cx={left.cx + left.glintDx}
              cy={left.cy + left.glintDy}
              r={left.glintR}
              fill="#FFFFFF"
            />
          </g>
        </g>
        <path
          d={left.browPath}
          fill="none"
          stroke="#030107"
          strokeWidth="3.0"
          strokeLinecap="round"
        />

        {/* Near predator eye (right) */}
        <path
          d={right.eyePath}
          fill={`url(#predatorIris-${uid})`}
          filter={`url(#eyeGlow-${uid})`}
        />
        <g clipPath={`url(#eyeClipR-${uid})`}>
          <g ref={rightPupilRef} data-pupil="right" style={{ willChange: "transform" }}>
            <circle cx={right.cx} cy={right.cy} r={right.slitHalfH * 0.85} fill="#E9D5FF" opacity="0.35" />
            <path
              d={buildSlitPath(right.cx, right.cy, right.slitHalfW, right.slitHalfH)}
              fill="#05010D"
            />
            <circle
              cx={right.cx + right.glintDx}
              cy={right.cy + right.glintDy}
              r={right.glintR}
              fill="#FFFFFF"
            />
          </g>
        </g>
        <path
          d={right.browPath}
          fill="none"
          stroke="#030107"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </g>
    );
  };

  // Navbar sleek Kurotsuki-style shadow cat mark (delicate small void flame wisps around ears + glowing slit eyes + fang)
  if (variant === "mark") {
    return (
      <svg viewBox="0 0 64 64" width="30" height="30" aria-hidden="true" className={className}>
        {renderVoidDefs()}
        <g transform="rotate(-4 32 34)">
          {/* Subtle small flame wisps licking off ear & cheek edges without distorting the sleek head */}
          <path d="M12 22 C8 16 10 9 14 6 C14 11 16 14 18 18 Z" fill={`url(#voidFlameGrad-${uid})`} opacity="0.9" />
          <path d="M52 21 C56 15 57 8 53 4 C53 10 50 13 48 18 Z" fill={`url(#voidFlameGrad-${uid})`} opacity="0.9" />
          <path d="M29 19 C28 13 31 9 34 6 C34 11 36 14 35 19 Z" fill={`url(#voidFlameGrad-${uid})`} opacity="0.85" />
          <path
            d="M14 29 L9 9 L20 17 L18 20 L27 21 C32 19.5 37 19.5 41 21 L55 7 L51 28 L56 33 L52 37 L55 42 L47 50 C41 55 33 57 26 56 C18 55 12 50 9 42 L12 37 L8 33 Z"
            fill={`url(#voidBase-${uid})`}
            stroke="#5B21B6"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M14 29 L9 9 L20 17 L18 20 L27 21 C32 19.5 37 19.5 41 21 L55 7 L51 28 L56 33 L52 37 L55 42 L47 50 C41 55 33 57 26 56 C18 55 12 50 9 42 L12 37 L8 33 Z"
            fill={`url(#voidNebulaViolet-${uid})`}
          />
          <path d="M15.5 25 L14 16 L22 22 Z" fill="#7C3AED" opacity="0.82" />
          <path d="M49 25 L51 13 L42.5 22 Z" fill="#C084FC" opacity="0.9" />
          <path d="M17 33.5 C21.8 34.4 26.8 36.2 29.5 39.4 C24.8 42.2 19 40 17 33.5 Z" fill={`url(#predatorIris-${uid})`} />
          <path d="M35 39.2 C38.5 35.2 44.2 33 49.8 32.5 C48 39.8 40 42.4 35 39.2 Z" fill={`url(#predatorIris-${uid})`} />
          <path d="M23.5 34.5 Q25.3 37.5 23.5 40.5 Q21.7 37.5 23.5 34.5 Z" fill="#05010D" />
          <path d="M42.5 33.8 Q44.4 37.2 42.5 40.6 Q40.6 37.2 42.5 33.8 Z" fill="#05010D" />
          <path d="M26.5 47 Q32 49.2 38.5 46.2" fill="none" stroke="#C4B5FD" strokeWidth="1.4" strokeLinecap="round" />
          <polygon points="34.5,47.6 36.6,47.1 35.8,50.8" fill="#F8F7FC" />
        </g>
      </svg>
    );
  }

  // Shared SVG for Variant 1: PERCH (Sitting on Hero Photo Box OR Mari Terhubung Ledge, exact 248x182)
  if (variant === "perch") {
    const spec = EYE_SPECS.perch;
    const svg = (
      <svg
        ref={svgRef}
        viewBox="0 0 248 182"
        aria-hidden="true"
        className="w-full h-auto block select-none overflow-visible"
      >
        {renderVoidDefs(spec.left, spec.right)}

        {/* Many SMALL 6-frame Sakuga animated void flames hugging shoulders, back, ears & tail (silhouette untouched!) */}
        <g filter={`url(#flameSoft-${uid})`}>
          {PERCH_FLAMES.map((f, idx) => (
            <VoidFlameWisp
              key={idx}
              spec={f}
              gradId={`voidFlameGrad-${uid}`}
              coreId={`voidFlameCore-${uid}`}
            />
          ))}
        </g>

        {/* Sleek whip-like shadow tail curling asymmetrically to the right */}
        <motion.g
          animate={prefersReducedMotion ? undefined : { rotate: [0, 5, -3.5, 0] }}
          transition={{ duration: 4.0, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "170px 142px" }}
        >
          <path
            d="M166 146 C194 148 218 130 228 102 L236 96 L228 90 C233 76 228 60 214 60 L220 71 L211 74 L216 84 C210 100 202 118 170 128 Z"
            fill={`url(#voidTailGrad-${uid})`}
            stroke="#5B21B6"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Kurotsuki glowing violet tail markings */}
          <path
            d="M188 134 C198 128 206 118 212 106 M218 92 C222 84 222 76 218 70"
            fill="none"
            stroke="#A855F7"
            strokeWidth="2.1"
            strokeLinecap="round"
            opacity="0.72"
          />
          <circle cx="218" cy="88" r="1.3" fill="#FAF5FF" />
        </motion.g>

        {/* Sleek crouching dark-panther body resting cleanly on card border (y = 158) */}
        <path
          d="M62 158 C56 140 62 114 82 102 L96 95 L103 99 L116 89 L123 95 L142 90 L148 97 C166 100 186 118 184 146 C182 156 172 158 154 158 Z"
          fill={`url(#voidBase-${uid})`}
          stroke="#4C1D95"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M62 158 C56 140 62 114 82 102 L96 95 L103 99 L116 89 L123 95 L142 90 L148 97 C166 100 186 118 184 146 C182 156 172 158 154 158 Z"
          fill={`url(#voidNebulaViolet-${uid})`}
        />

        {/* Kurotsuki-style glowing deep-violet void fur markings & subtle cosmic specks */}
        <path
          d="M108 112 C116 118 114 130 124 136 M136 106 C144 114 154 110 162 122 M148 136 C158 132 168 138 172 148 M82 122 C88 128 84 138 92 144"
          fill="none"
          stroke="#9333EA"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.72"
        />
        <circle cx="122" cy="128" r="1.4" fill="#FAF5FF" />
        <circle cx="152" cy="136" r="1.2" fill="#93C5FD" />
        <circle cx="166" cy="120" r="1.4" fill="#F0ABFC" />

        {/* Tucked left front paw gripping top border */}
        <path
          d="M50 158 C48 148 57 143 68 145 C74 147 76 153 74 158 Z"
          fill="#09041A"
          stroke="#4C1D95"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Clawed right front paw hooking cleanly OVER the top lip of Hero photo card / Mari Terhubung divider */}
        <path
          d="M84 146 C82 156 84 168 93 170 C101 171 106 162 104 148 Z"
          fill="#0C0522"
          stroke="#5B21B6"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <polygon points="86,166 89,167 85,176" fill="#E9D5FF" />
        <polygon points="92.5,168 95.5,168 93.5,178" fill="#E9D5FF" />
        <polygon points="99,166 102,165 102,175" fill="#E9D5FF" />

        {/* Sleek menacing 3/4 head with subtle cursor gaze micro-shift */}
        <g ref={headGazeRef} style={{ willChange: "transform" }}>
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
            style={{ transformOrigin: "82px 106px" }}
          >
            <path
              d="M44 58 L32 16 L48 29 L46 33 L63 42 L73 38 L78 41 L88 35 L94 40 L101 40 L125 8 L124 51 L136 58 L129 68 L138 76 L126 86 L132 93 L120 99 C110 110 92 114 75 113 C57 112 44 103 38 92 L30 86 L38 79 L28 72 L38 66 Z"
              fill={`url(#voidBase-${uid})`}
              stroke="#5B21B6"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M44 58 L32 16 L48 29 L46 33 L63 42 L73 38 L78 41 L88 35 L94 40 L101 40 L125 8 L124 51 L136 58 L129 68 L138 76 L126 86 L132 93 L120 99 C110 110 92 114 75 113 C57 112 44 103 38 92 L30 86 L38 79 L28 72 L38 66 Z"
              fill={`url(#voidNebulaViolet-${uid})`}
            />

            {/* Sharp dark-violet inner ears */}
            <path d="M46 52 L39 25 L57 44 Z" fill="#7C3AED" opacity="0.78" />
            <path d="M120 49 L122 19 L106 43 Z" fill="#C084FC" opacity="0.9" />

            {/* Subtle Kurotsuki violet cheek marks */}
            <path d="M116 88 L124 85 M114 94 L121 92" stroke="#9333EA" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />

            {/* Vivid high-contrast predator slit eyes */}
            {renderEyes(spec.left, spec.right)}

            <polygon points="75,89 78.2,91.3 75,93.1 71.8,91.3" fill="#A855F7" />
            <path
              d="M64 98.5 Q75 103 91 96.5"
              fill="none"
              stroke="#C4B5FD"
              strokeWidth="1.65"
              strokeLinecap="round"
            />
            <polygon points="82.5,98.9 86.2,97.7 84.8,104.7" fill="#F8F7FC" />
          </motion.g>
        </g>
      </svg>
    );

    return (
      <motion.button
        type="button"
        onClick={handleCatTap}
        whileHover={prefersReducedMotion ? undefined : { y: -2 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
        transition={{ type: "spring", stiffness: 360, damping: 22 }}
        aria-label={ariaLabel || "Maskot kucing void. Klik untuk melihat reaksinya."}
        className={`relative block bg-transparent border-0 p-0 cursor-pointer focus-visible:rounded-2xl ${className}`}
      >
        {svg}
        <AnimatePresence>
          {showBurst && !prefersReducedMotion && (
            <div aria-hidden="true" className="pointer-events-none absolute left-[36%] top-[20%] -translate-x-1/2">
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

  // Variant 2: WALK (EXACT SAME 248x182 viewBox & consistent body scale! Sleek stalking Kurotsuki stride + 11 small animated Sakuga void flames!)
  const spec = EYE_SPECS.walk;
  const isMoving = walkState !== "idle";
  const strideTable = [
    { bob: 0, flRot: -22, frRot: 20, blRot: 20, brRot: -20, tailDeg: -10 },
    { bob: -4.5, flRot: -4, frRot: 4, blRot: 4, brRot: -4, tailDeg: 6 },
    { bob: 0, flRot: 20, frRot: -22, blRot: -20, brRot: 20, tailDeg: 11 },
    { bob: -4.5, flRot: 4, frRot: -4, blRot: -4, brRot: 4, tailDeg: -4 },
  ];
  const pose = isMoving
    ? strideTable[walkFrame]
    : { bob: 0, flRot: 0, frRot: 0, blRot: 0, brRot: 0, tailDeg: 0 };

  return (
    <motion.button
      type="button"
      onClick={handleCatTap}
      whileHover={prefersReducedMotion ? undefined : { scale: 1.04 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
      aria-label={ariaLabel || "Kucing void berjalan zigzag di belakang konten. Klik untuk melihat reaksinya."}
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
          viewBox="0 0 248 182"
          aria-hidden="true"
          className="w-full h-auto block select-none overflow-visible"
        >
          {renderVoidDefs(spec.left, spec.right)}
          <g transform={`translate(0, ${pose.bob}) rotate(${tiltDeg} 124 102)`}>
            {/* Many SMALL 6-frame Sakuga animated void flames trailing gently along shoulders, back, legs & tail */}
            <g filter={`url(#flameSoft-${uid})`}>
              {WALK_FLAMES.map((f, idx) => (
                <VoidFlameWisp
                  key={idx}
                  spec={f}
                  gradId={`voidFlameGrad-${uid}`}
                  coreId={`voidFlameCore-${uid}`}
                />
              ))}
            </g>

            {/* Sleek whip shadow tail */}
            <g transform={`rotate(${pose.tailDeg} 178 106)`}>
              <path
                d="M174 114 C202 108 224 84 230 52 L238 44 L228 38 C229 28 220 24 211 31 L215 40 L206 43 C207 62 197 88 171 98 Z"
                fill={`url(#voidTailGrad-${uid})`}
                stroke="#5B21B6"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M192 98 C204 88 212 72 216 56"
                fill="none"
                stroke="#A855F7"
                strokeWidth="2.1"
                strokeLinecap="round"
                opacity="0.72"
              />
              <circle cx="218" cy="54" r="1.4" fill="#FAF5FF" />
            </g>

            {/* Far stalking shadow legs */}
            <g transform={`rotate(${pose.frRot} 92 128)`}>
              <path d="M85 126 L99 126 L96 164 L84 163 Z" fill="#070314" stroke="#3B1D8C" strokeWidth="1.4" strokeLinejoin="round" />
            </g>
            <g transform={`rotate(${pose.brRot} 152 128)`}>
              <path d="M145 126 L159 126 L156 164 L144 163 Z" fill="#070314" stroke="#3B1D8C" strokeWidth="1.4" strokeLinejoin="round" />
            </g>

            {/* Sleek Kurotsuki prowling panther torso */}
            <path
              d="M66 102 C69 82 91 74 112 77 L123 68 L131 75 L148 70 L155 78 C173 83 184 97 181 118 C181 136 160 146 128 146 C90 146 64 134 66 102 Z"
              fill={`url(#voidBase-${uid})`}
              stroke="#4C1D95"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M66 102 C69 82 91 74 112 77 L123 68 L131 75 L148 70 L155 78 C173 83 184 97 181 118 C181 136 160 146 128 146 C90 146 64 134 66 102 Z"
              fill={`url(#voidNebulaViolet-${uid})`}
            />

            {/* Kurotsuki glowing violet void markings on prowling body */}
            <path
              d="M106 94 C118 100 116 114 128 122 M138 90 C148 98 158 94 166 108 M142 124 C154 120 166 124 170 134"
              fill="none"
              stroke="#9333EA"
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.72"
            />
            <circle cx="118" cy="110" r="1.4" fill="#FAF5FF" />
            <circle cx="150" cy="120" r="1.3" fill="#F0ABFC" />

            {/* Near stalking shadow legs */}
            <g transform={`rotate(${pose.flRot} 80 130)`}>
              <path d="M72 127 L88 127 L84 168 L71 167 Z" fill="#0D0524" stroke="#5B21B6" strokeWidth="1.5" strokeLinejoin="round" />
            </g>
            <g transform={`rotate(${pose.blRot} 140 130)`}>
              <path d="M132 127 L148 127 L144 168 L131 167 Z" fill="#0D0524" stroke="#5B21B6" strokeWidth="1.5" strokeLinejoin="round" />
            </g>

            {/* Sleek menacing 3/4 prowling head with cursor gaze micro-shift */}
            <g ref={headGazeRef} style={{ willChange: "transform" }}>
              <path
                d="M38 52 L24 10 L44 24 L42 29 L59 37 L73 33 L93 36 L117 6 L118 47 L131 55 L122 65 L132 74 L120 85 L125 93 L112 98 C102 109 86 112 72 110 C52 109 38 101 32 88 L22 81 L31 73 L20 65 L32 60 Z"
                fill={`url(#voidBase-${uid})`}
                stroke="#5B21B6"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="M38 52 L24 10 L44 24 L42 29 L59 37 L73 33 L93 36 L117 6 L118 47 L131 55 L122 65 L132 74 L120 85 L125 93 L112 98 C102 109 86 112 72 110 C52 109 38 101 32 88 L22 81 L31 73 L20 65 L32 60 Z"
                fill={`url(#voidNebulaViolet-${uid})`}
              />
              <path d="M40 46 L33 20 L52 39 Z" fill="#7C3AED" opacity="0.8" />
              <path d="M113 44 L115 18 L99 38 Z" fill="#C084FC" opacity="0.9" />

              {renderEyes(spec.left, spec.right)}

              <polygon points="72,82 75.6,84.6 72,86.6 68.4,84.6" fill="#A855F7" />
              <path d="M61 91.5 Q72 95.8 87.5 89.5" fill="none" stroke="#C4B5FD" strokeWidth="1.6" strokeLinecap="round" />
              <polygon points="78.8,92.2 82.6,91 81.2,98" fill="#F8F7FC" />
            </g>
          </g>
        </svg>
      </div>
      <AnimatePresence>
        {showBurst && !prefersReducedMotion && (
          <div aria-hidden="true" className="pointer-events-none absolute left-[36%] top-[20%] -translate-x-1/2">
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
