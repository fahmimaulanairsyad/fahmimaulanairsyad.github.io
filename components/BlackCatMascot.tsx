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
  /** Thin eerie glint line offset */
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
  // 3/4 stalking predator pose perched ON TOP of Fahmi's photo box
  perch: {
    vbW: 244,
    vbH: 178,
    left: {
      cx: 60,
      cy: 76,
      eyePath: "M 47 68 C 55 69.5 64.5 73 70 79 C 62 84.5 51 80.5 47 68 Z",
      browPath: "M 44 65.5 C 54 67.5 64.5 71.8 71.5 78.5",
      blinkPath: "M 47.5 71.5 Q 58.5 76.5 69 78.5",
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
      cy: 74,
      eyePath: "M 83 78.5 C 89.5 70.5 101 66.5 112.5 65.5 C 109.5 79.5 93.5 84.5 83 78.5 Z",
      browPath: "M 81.5 77.8 C 88.5 68.5 101.5 64.5 115.5 63.5",
      blinkPath: "M 84 77.5 Q 97.5 74 111.5 69.5",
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
    vbW: 178,
    vbH: 140,
    left: {
      cx: 41,
      cy: 56,
      eyePath: "M 32 50.5 C 37.8 51.5 44.5 54 48.2 58.5 C 42.5 62.5 34.8 59.5 32 50.5 Z",
      browPath: "M 29.8 48.8 C 36.8 50 44.5 53 49.5 58",
      blinkPath: "M 32.5 53 Q 40 56.5 47.5 58",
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
      cy: 54.5,
      eyePath: "M 57.5 58 C 62 52 70.5 49 79 48.2 C 76.8 58.8 65 62.2 57.5 58 Z",
      browPath: "M 56.2 57.4 C 61.5 50.5 71 47.5 81.2 46.8",
      blinkPath: "M 58.2 57.2 Q 68 54.5 78.2 51.2",
      slitHalfW: 2.0,
      slitHalfH: 6.1,
      glintDx: -2.7,
      glintDy: -1.6,
      glintR: 1.25,
      maxRx: 3.1,
      maxRy: 1.5,
    },
  },
  // Sinister shadow cat lurking over #kontak horizontal divider with claws & fang
  peek: {
    vbW: 230,
    vbH: 126,
    left: {
      cx: 77,
      cy: 71,
      eyePath: "M 63 62 C 71.8 63.8 82.5 67.8 89 74.5 C 79.8 80.5 67.5 76 63 62 Z",
      browPath: "M 60 59.5 C 70.8 61.8 82.8 66.2 90.8 73.8",
      blinkPath: "M 63.8 66 Q 76 71.5 88 73.8",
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
      cy: 67,
      eyePath: "M 105.5 72.5 C 112.5 63.5 125.5 59 138.5 57.8 C 135 73.2 117 79 105.5 72.5 Z",
      browPath: "M 103.5 71.8 C 111.5 61.2 126 56.8 141.5 55.8",
      blinkPath: "M 106.5 71.5 Q 121.5 67.5 137 62.5",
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

  // Darker shadow-obsidian void palette + piercing incandescent crystal-violet predator eyes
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
      {/* Piercing glowing void-predator iris (electric violet-magenta core, zero white human sclera!) */}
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
        {/* Far predator eye (left) */}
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

        {/* Near predator eye (right) */}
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

  // Navbar menacing shadow-void cat mark (spiky cheeks, notched ear, narrowed glowing slit eyes, sharp fang)
  if (variant === "mark") {
    return (
      <svg viewBox="0 0 64 64" width="30" height="30" aria-hidden="true" className={className}>
        {renderVoidDefs()}
        <g transform="rotate(-4 32 34)">
          <path
            d="M14 28 L9 7 L20 15 L18 18 L27 20 C32 18.5 37 18.5 41 20 L55 5 L51 27 L56 32 L52 36 L55 41 L47 49 C41 54 33 56 26 55 C18 54 12 49 9 41 L12 36 L8 32 Z"
            fill={`url(#voidBase-${uid})`}
            stroke="#5B21B6"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M14 28 L9 7 L20 15 L18 18 L27 20 C32 18.5 37 18.5 41 20 L55 5 L51 27 L56 32 L52 36 L55 41 L47 49 C41 54 33 56 26 55 C18 54 12 49 9 41 L12 36 L8 32 Z"
            fill={`url(#voidNebulaViolet-${uid})`}
          />
          <path d="M15.5 24 L14 15 L22 21 Z" fill="#7C3AED" opacity="0.82" />
          <path d="M49 24 L51.5 11.5 L42.5 20.5 Z" fill="#C084FC" opacity="0.9" />
          {/* Piercing slanted glowing eyes with sharp vertical slits */}
          <path d="M17.5 32.5 C21.8 33.4 26.5 35.2 29 38.2 C24.8 40.8 19.2 38.8 17.5 32.5 Z" fill={`url(#predatorIris-${uid})`} />
          <path d="M35 38 C38.2 34.2 43.8 32.2 49.2 31.8 C47.6 38.6 40 41 35 38 Z" fill={`url(#predatorIris-${uid})`} />
          <path d="M23.5 33.5 Q25 36.2 23.5 39 Q22 36.2 23.5 33.5 Z" fill="#060110" />
          <path d="M42.2 32.8 Q43.8 35.8 42.2 39 Q40.6 35.8 42.2 32.8 Z" fill="#060110" />
          {/* Crooked smirk + sharp white fang */}
          <path d="M26.5 46 Q32 48.2 38.5 45.2" fill="none" stroke="#C4B5FD" strokeWidth="1.4" strokeLinecap="round" />
          <polygon points="34.5,46.6 36.6,46.1 35.8,49.8" fill="#F8F7FC" />
        </g>
      </svg>
    );
  }

  // Variant 1: PERCH (Sinister jagged cosmic-void predator cat crouching ON TOP of Fahmi's portrait photo card!)
  // Top border of portrait card aligns cleanly at y = 156, with sharp clawed paw hooking over the edge to y = 172.
  if (variant === "perch") {
    const spec = EYE_SPECS.perch;
    const svg = (
      <svg
        ref={svgRef}
        viewBox="0 0 244 178"
        aria-hidden="true"
        className="w-full h-auto block select-none overflow-visible"
      >
        {renderVoidDefs(spec.left, spec.right)}

        {/* Jagged whip-like shadowy cosmic tail crackling with void energy */}
        <motion.g
          animate={prefersReducedMotion ? undefined : { rotate: [0, 5.5, -3.5, 0] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "170px 140px" }}
        >
          <path
            d="M166 144 C194 146 218 128 228 100 L236 94 L228 88 C233 74 228 58 214 58 L220 69 L211 72 L216 82 C210 98 202 116 170 126 Z"
            fill={`url(#voidTailGrad-${uid})`}
            stroke="#5B21B6"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M166 144 C194 146 218 128 228 100 L236 94 L228 88 C233 74 228 58 214 58 L220 69 L211 72 L216 82 C210 98 202 116 170 126 Z"
            fill={`url(#voidNebulaPink-${uid})`}
          />
          <circle cx="218" cy="88" r="1.4" fill="#FAF5FF" />
          <circle cx="206" cy="112" r="1.2" fill="#93C5FD" />
          <polygon points="222,70 225,74 222,78 219,74" fill="#F0ABFC" />
        </motion.g>

        {/* Hunched jagged shadow-cat body resting on photo box edge (y = 156) with spiky dorsal fur */}
        <path
          d="M62 156 C56 138 62 112 82 100 L96 93 L103 97 L116 87 L123 93 L142 88 L148 95 C166 98 186 116 184 144 C182 154 172 156 154 156 Z"
          fill={`url(#voidBase-${uid})`}
          stroke="#4C1D95"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M62 156 C56 138 62 112 82 100 L96 93 L103 97 L116 87 L123 93 L142 88 L148 95 C166 98 186 116 184 144 C182 154 172 156 154 156 Z"
          fill={`url(#voidNebulaViolet-${uid})`}
        />
        <path
          d="M62 156 C56 138 62 112 82 100 L96 93 L103 97 L116 87 L123 93 L142 88 L148 95 C166 98 186 116 184 144 C182 154 172 156 154 156 Z"
          fill={`url(#voidNebulaIndigo-${uid})`}
        />
        <path
          d="M62 156 C56 138 62 112 82 100 L96 93 L103 97 L116 87 L123 93 L142 88 L148 95 C166 98 186 116 184 144 C182 154 172 156 154 156 Z"
          fill={`url(#voidNebulaPink-${uid})`}
        />

        {/* Cosmic stardust & void shards inside the shadowed body (zero fish) */}
        <circle cx="122" cy="126" r="1.5" fill="#FAF5FF" />
        <circle cx="152" cy="134" r="1.3" fill="#93C5FD" />
        <circle cx="166" cy="118" r="1.5" fill="#F0ABFC" />
        <circle cx="136" cy="144" r="1.1" fill="#C4B5FD" />
        <polygon points="142,110 144.5,114.5 142,119 139.5,114.5" fill="#FAF5FF" />

        {/* Tucked front shadow paw gripping top edge */}
        <path
          d="M50 156 C48 146 57 141 68 143 C74 145 76 151 74 156 Z"
          fill="#0B051E"
          stroke="#4C1D95"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Clawed front shadow paw hooking menacingly OVER the top lip of Fahmi's portrait card! */}
        <path
          d="M84 144 C82 154 84 166 93 168 C101 169 106 160 104 146 Z"
          fill="#0E0626"
          stroke="#5B21B6"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* 3 sharp curved pale-violet claws gripping the frame lip */}
        <polygon points="86,164 89,165 85,174" fill="#E9D5FF" />
        <polygon points="92.5,166 95.5,166 93.5,176" fill="#E9D5FF" />
        <polygon points="99,164 102,163 102,173" fill="#E9D5FF" />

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
          style={{ transformOrigin: "82px 104px" }}
        >
          {/* Jagged spiky cheek tufts + tall swept-back sharp ears with battle-scar notch on left ear */}
          <path
            d="M44 56 L32 14 L48 27 L46 31 L63 40 L73 36 L78 39 L88 33 L94 38 L101 38 L125 6 L124 49 L136 56 L129 66 L138 74 L126 84 L132 91 L120 97 C110 108 92 112 75 111 C57 110 44 101 38 90 L30 84 L38 77 L28 70 L38 64 Z"
            fill={`url(#voidBase-${uid})`}
            stroke="#5B21B6"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M44 56 L32 14 L48 27 L46 31 L63 40 L73 36 L78 39 L88 33 L94 38 L101 38 L125 6 L124 49 L136 56 L129 66 L138 74 L126 84 L132 91 L120 97 C110 108 92 112 75 111 C57 110 44 101 38 90 L30 84 L38 77 L28 70 L38 64 Z"
            fill={`url(#voidNebulaViolet-${uid})`}
          />
          <path
            d="M44 56 L32 14 L48 27 L46 31 L63 40 L73 36 L78 39 L88 33 L94 38 L101 38 L125 6 L124 49 L136 56 L129 66 L138 74 L126 84 L132 91 L120 97 C110 108 92 112 75 111 C57 110 44 101 38 90 L30 84 L38 77 L28 70 L38 64 Z"
            fill={`url(#voidNebulaIndigo-${uid})`}
          />

          {/* Sharp dark-violet inner ears */}
          <path d="M46 50 L39 23 L57 42 Z" fill="#7C3AED" opacity="0.76" />
          <path d="M120 47 L122 17 L106 41 Z" fill="#C084FC" opacity="0.88" />

          {/* Off-center faint stardust on dark cheek */}
          <circle cx="117" cy="90" r="1.1" fill="#93C5FD" />

          {/* Piercing glowing predator slit eyes */}
          {renderEyes(spec.left, spec.right)}

          {/* Tiny sharp obsidian-violet nose */}
          <polygon points="75,85.5 78.2,87.8 75,89.6 71.8,87.8" fill="#A855F7" />

          {/* Eerie crooked shadow-cat smirk + ONE sharp white fang! */}
          <path
            d="M64 95 Q75 99.5 91 93"
            fill="none"
            stroke="#C4B5FD"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
          <polygon points="82.5,95.4 86.2,94.2 84.8,101.2" fill="#F8F7FC" />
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
        aria-label="Maskot kucing bayangan void di atas bingkai foto. Klik untuk melihat reaksinya."
        className={`relative block bg-transparent border-0 p-0 cursor-pointer focus-visible:rounded-2xl ${className}`}
      >
        {svg}
        <AnimatePresence>
          {showBurst && !prefersReducedMotion && (
            <div aria-hidden="true" className="pointer-events-none absolute left-[36%] top-[18%] -translate-x-1/2">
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

  // Variant 2: WALK (Sinister stalking shadow-void cat prowling corner-to-corner zigzag across viewport!)
  if (variant === "walk") {
    const spec = EYE_SPECS.walk;
    const isMoving = walkState !== "idle";
    const strideTable = [
      { bob: 0, flRot: -22, frRot: 20, blRot: 20, brRot: -20, tailDeg: -10 },
      { bob: -4.2, flRot: -4, frRot: 4, blRot: 4, brRot: -4, tailDeg: 6 },
      { bob: 0, flRot: 20, frRot: -22, blRot: -20, brRot: 20, tailDeg: 11 },
      { bob: -4.2, flRot: 4, frRot: -4, blRot: -4, brRot: 4, tailDeg: -4 },
    ];
    const pose = isMoving
      ? strideTable[walkFrame]
      : { bob: 0, flRot: 0, frRot: 0, blRot: 0, brRot: 0, tailDeg: 0 };
    const walkTilt = walkState === "down" ? 6 : walkState === "up" ? -7 : 0;

    return (
      <motion.button
        type="button"
        onClick={handleCatTap}
        whileHover={prefersReducedMotion ? undefined : { scale: 1.07 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
        aria-label="Kucing bayangan void berjalan zigzag melintasi layar. Klik untuk melihat reaksinya."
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
            viewBox="0 0 178 140"
            aria-hidden="true"
            className="w-full h-auto block select-none overflow-visible"
          >
            {renderVoidDefs(spec.left, spec.right)}
            <g transform={`translate(0, ${pose.bob}) rotate(${walkTilt} 88 78)`}>
              {/* Jagged whip cosmic tail */}
              <g transform={`rotate(${pose.tailDeg} 128 78)`}>
                <path
                  d="M124 84 C146 80 164 60 168 36 L174 30 L166 26 C167 18 160 15 153 20 L156 27 L149 29 C150 44 142 64 122 72 Z"
                  fill={`url(#voidTailGrad-${uid})`}
                  stroke="#5B21B6"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <circle cx="156" cy="44" r="1.3" fill="#FAF5FF" />
                <circle cx="146" cy="60" r="1.1" fill="#F0ABFC" />
              </g>

              {/* Far stalking shadow legs */}
              <g transform={`rotate(${pose.frRot} 66 96)`}>
                <path d="M61 94 L71 94 L69 120 L60 119 Z" fill="#080316" stroke="#3B1D8C" strokeWidth="1.3" strokeLinejoin="round" />
              </g>
              <g transform={`rotate(${pose.brRot} 108 96)`}>
                <path d="M103 94 L113 94 L111 120 L102 119 Z" fill="#080316" stroke="#3B1D8C" strokeWidth="1.3" strokeLinejoin="round" />
              </g>

              {/* Arching jagged shadow torso with spiky dorsal fur */}
              <path
                d="M48 76 C50 62 66 56 80 58 L88 51 L94 56 L106 52 L111 58 C124 62 132 72 130 88 C130 101 115 108 92 108 C65 108 46 99 48 76 Z"
                fill={`url(#voidBase-${uid})`}
                stroke="#4C1D95"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="M48 76 C50 62 66 56 80 58 L88 51 L94 56 L106 52 L111 58 C124 62 132 72 130 88 C130 101 115 108 92 108 C65 108 46 99 48 76 Z"
                fill={`url(#voidNebulaViolet-${uid})`}
              />
              <path
                d="M48 76 C50 62 66 56 80 58 L88 51 L94 56 L106 52 L111 58 C124 62 132 72 130 88 C130 101 115 108 92 108 C65 108 46 99 48 76 Z"
                fill={`url(#voidNebulaIndigo-${uid})`}
              />
              <path
                d="M48 76 C50 62 66 56 80 58 L88 51 L94 56 L106 52 L111 58 C124 62 132 72 130 88 C130 101 115 108 92 108 C65 108 46 99 48 76 Z"
                fill={`url(#voidNebulaPink-${uid})`}
              />

              {/* Cosmic shards & stars inside shadow torso */}
              <circle cx="86" cy="82" r="1.4" fill="#FAF5FF" />
              <circle cx="107" cy="89" r="1.3" fill="#F0ABFC" />
              <circle cx="72" cy="93" r="1.1" fill="#93C5FD" />
              <polygon points="97,71 99,74.5 97,78 95,74.5" fill="#FAF5FF" />

              {/* Near stalking shadow legs with sharp paw tips */}
              <g transform={`rotate(${pose.flRot} 58 97)`}>
                <path d="M52 95 L63 95 L60 122 L51 121 Z" fill="#10062B" stroke="#5B21B6" strokeWidth="1.4" strokeLinejoin="round" />
              </g>
              <g transform={`rotate(${pose.blRot} 100 97)`}>
                <path d="M94 95 L105 95 L102 122 L93 121 Z" fill="#10062B" stroke="#5B21B6" strokeWidth="1.4" strokeLinejoin="round" />
              </g>

              {/* Jagged menacing 3/4 stalking head */}
              <g>
                <path
                  d="M28 40 L18 10 L32 20 L31 24 L43 29 L53 26 L67 28 L84 6 L85 36 L94 42 L88 49 L95 56 L86 64 L90 70 L81 74 C74 82 62 84 52 83 C38 82 28 76 24 67 L17 62 L23 56 L15 50 L24 46 Z"
                  fill={`url(#voidBase-${uid})`}
                  stroke="#5B21B6"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M28 40 L18 10 L32 20 L31 24 L43 29 L53 26 L67 28 L84 6 L85 36 L94 42 L88 49 L95 56 L86 64 L90 70 L81 74 C74 82 62 84 52 83 C38 82 28 76 24 67 L17 62 L23 56 L15 50 L24 46 Z"
                  fill={`url(#voidNebulaViolet-${uid})`}
                />
                <path d="M29 36 L24.5 17 L38 30.5 Z" fill="#7C3AED" opacity="0.8" />
                <path d="M81 34 L82.5 15 L71 30 Z" fill="#C084FC" opacity="0.9" />

                {renderEyes(spec.left, spec.right)}

                <polygon points="52.5,63 55.2,65 52.5,66.4 49.8,65" fill="#A855F7" />
                <path d="M44.5 70 Q52.5 73.2 63.5 68.5" fill="none" stroke="#C4B5FD" strokeWidth="1.35" strokeLinecap="round" />
                <polygon points="57.2,70.5 60,69.6 59,74.8" fill="#F8F7FC" />
              </g>
            </g>
          </svg>
        </div>
      </motion.button>
    );
  }

  // Variant 3: PEEK (Sinister shadow-void cat lurking over #kontak divider with sharp claws, fang & whip tail)
  const spec = EYE_SPECS.peek;
  const peekSvg = (
    <svg
      ref={svgRef}
      viewBox="0 0 230 126"
      aria-hidden="true"
      className="w-full h-auto block select-none"
    >
      {renderVoidDefs(spec.left, spec.right)}

      {/* Jagged whip-like cosmic tail tip rising menacingly on the right */}
      <motion.g
        animate={prefersReducedMotion ? undefined : { rotate: [0, 6, -4, 0] }}
        transition={{ duration: 4.0, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "194px 124px" }}
      >
        <path
          d="M180 125 C185 100 198 80 212 76 L222 72 L214 84 L220 90 C212 96 206 108 202 125 Z"
          fill={`url(#voidTailGrad-${uid})`}
          stroke="#5B21B6"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <circle cx="206" cy="94" r="1.4" fill="#FAF5FF" />
        <circle cx="198" cy="109" r="1.1" fill="#F0ABFC" />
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
        style={{ transformOrigin: "102px 112px" }}
      >
        <path
          d="M48 54 L34 10 L53 26 L51 31 L71 38 L84 32 L90 36 L102 28 L108 34 L120 33 L150 2 L149 46 L163 54 L155 66 L166 76 L154 88 L160 97 L148 106 C138 117 120 122 100 122 C77 122 57 116 46 102 L36 94 L45 86 L34 78 L44 70 Z"
          fill={`url(#voidBase-${uid})`}
          stroke="#5B21B6"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M48 54 L34 10 L53 26 L51 31 L71 38 L84 32 L90 36 L102 28 L108 34 L120 33 L150 2 L149 46 L163 54 L155 66 L166 76 L154 88 L160 97 L148 106 C138 117 120 122 100 122 C77 122 57 116 46 102 L36 94 L45 86 L34 78 L44 70 Z"
          fill={`url(#voidNebulaViolet-${uid})`}
        />
        <path
          d="M48 54 L34 10 L53 26 L51 31 L71 38 L84 32 L90 36 L102 28 L108 34 L120 33 L150 2 L149 46 L163 54 L155 66 L166 76 L154 88 L160 97 L148 106 C138 117 120 122 100 122 C77 122 57 116 46 102 L36 94 L45 86 L34 78 L44 70 Z"
          fill={`url(#voidNebulaIndigo-${uid})`}
        />

        {/* Sharp inner ears */}
        <path d="M51 48 L43 19 L65 39 Z" fill="#7C3AED" opacity="0.78" />
        <path d="M144 43 L147 13 L127 36 Z" fill="#C084FC" opacity="0.9" />

        {/* Faint off-center cosmic dust */}
        <circle cx="142" cy="90" r="1.2" fill="#93C5FD" />
        <circle cx="60" cy="96" r="1.1" fill="#F0ABFC" />

        {/* Piercing glowing predator slit eyes */}
        {renderEyes(spec.left, spec.right)}

        {/* Sharp nose + eerie shadow smirk + crisp white fang */}
        <polygon points="97,81 101,84 97,86.2 93,84" fill="#A855F7" />
        <path
          d="M84 92.5 Q97 97.5 115 90"
          fill="none"
          stroke="#C4B5FD"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <polygon points="105,92.8 109.2,91.5 107.6,99.5" fill="#F8F7FC" />
      </motion.g>

      {/* Uneven clawed shadow paws gripping #kontak divider */}
      <path
        d="M22 125 C22 109 34 102 47 103 C58 104 64 111 64 125 Z"
        fill="#0D0524"
        stroke="#5B21B6"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <polygon points="31,116 35,116 32,126" fill="#E9D5FF" />
      <polygon points="41,115 45,115 43,126" fill="#E9D5FF" />
      <polygon points="51,116 55,116 54,126" fill="#E9D5FF" />

      <path
        d="M128 125 C128 111 135 104 147 104 C159 104 167 110 167 125 Z"
        fill="#0D0524"
        stroke="#5B21B6"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <polygon points="136,116 140,116 138,126" fill="#E9D5FF" />
      <polygon points="146,115 150,115 148,126" fill="#E9D5FF" />
      <polygon points="156,116 160,116 159,126" fill="#E9D5FF" />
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
      aria-label="Maskot kucing bayangan void mengintip. Klik untuk melihat reaksinya."
      className={`relative block bg-transparent border-0 p-0 cursor-pointer focus-visible:rounded-xl ${className}`}
    >
      {peekSvg}
      <AnimatePresence>
        {showBurst && !prefersReducedMotion && (
          <div aria-hidden="true" className="pointer-events-none absolute left-[46%] top-[16%] -translate-x-1/2">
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
