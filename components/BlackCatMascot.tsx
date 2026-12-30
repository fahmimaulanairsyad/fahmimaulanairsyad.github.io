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
  /** Sleek feline tilted eye contour */
  almondPath: string;
  /** Crisp dark feline upper lid sweep */
  lashPath: string;
  /** Clean closed feline blink arc */
  blinkPath: string;
  /** Soulful vertical feline slit-oval pupil radii */
  pupilRx: number;
  pupilRy: number;
  /** Crisp upper-left highlight offset */
  shineDx: number;
  shineDy: number;
  shineR: number;
  /** Max pupil travel inside iris */
  maxRx: number;
  maxRy: number;
}

const EYE_SPECS: Record<
  "perch" | "walk" | "peek",
  { vbW: number; vbH: number; left: EyeSpec; right: EyeSpec }
> = {
  // 3/4 view facing left toward Hero headline: cute feline slanted eyes (inspired by vibrant purple chibi black cats)
  perch: {
    vbW: 240,
    vbH: 174,
    left: {
      cx: 60,
      cy: 75,
      almondPath: "M 49 71 C 51.5 63.5 65 64 69 74 C 67 83.5 52.5 83.5 49 71 Z",
      lashPath: "M 46.5 69.5 C 51 61.8 65.5 62.5 70.5 73",
      blinkPath: "M 49 75.5 C 54.5 71 62.5 71.5 68 75",
      pupilRx: 4.0,
      pupilRy: 6.8,
      shineDx: -2.4,
      shineDy: -2.8,
      shineR: 2.3,
      maxRx: 3.1,
      maxRy: 2.1,
    },
    right: {
      cx: 96,
      cy: 73,
      almondPath: "M 83 73 C 86.5 62 103.5 60.5 108.5 70.5 C 106.5 82 87.5 83.5 83 73 Z",
      lashPath: "M 81.8 71.5 C 86 60 104.5 58.5 111 69",
      blinkPath: "M 83.5 74.5 C 90.5 69.5 100.5 69 107.5 73",
      pupilRx: 4.7,
      pupilRy: 7.4,
      shineDx: -2.8,
      shineDy: -3.0,
      shineR: 2.6,
      maxRx: 3.8,
      maxRy: 2.3,
    },
  },
  // 3/4 walking profile facing left (mirrored via scaleX(-1) when facing === "right")
  walk: {
    vbW: 174,
    vbH: 138,
    left: {
      cx: 41,
      cy: 55,
      almondPath: "M 33 52.2 C 35 46.5 44.8 46.8 47.8 54.2 C 46.4 61.2 35.8 61.2 33 52.2 Z",
      lashPath: "M 31.2 51 C 34.8 45 45.2 45.5 48.8 53.4",
      blinkPath: "M 33.2 55.2 C 37.2 51.8 43.2 52 47.2 54.8",
      pupilRx: 3.1,
      pupilRy: 5.2,
      shineDx: -1.8,
      shineDy: -2.1,
      shineR: 1.8,
      maxRx: 2.4,
      maxRy: 1.6,
    },
    right: {
      cx: 67.5,
      cy: 53.5,
      almondPath: "M 57.5 53.5 C 60.2 45.2 73.5 44 77.2 51.6 C 75.6 60.4 61 61.5 57.5 53.5 Z",
      lashPath: "M 56.6 52.2 C 60 43.6 74.2 42.5 79.2 50.4",
      blinkPath: "M 58 54.6 C 63.4 50.6 71 50.2 76.5 53.2",
      pupilRx: 3.7,
      pupilRy: 5.7,
      shineDx: -2.1,
      shineDy: -2.3,
      shineR: 2.0,
      maxRx: 2.9,
      maxRy: 1.8,
    },
  },
  // Asymmetrical 3/4 tilted peek over #kontak horizontal ledge
  peek: {
    vbW: 224,
    vbH: 122,
    left: {
      cx: 77,
      cy: 69,
      almondPath: "M 65 65.5 C 68 56.5 83.5 57 88 68 C 85.8 78.8 69.5 79 65 65.5 Z",
      lashPath: "M 62.5 64 C 67.5 54.5 84.5 55.2 89.8 66.8",
      blinkPath: "M 65.5 70 C 71.5 65 80.5 65.5 87.2 69.5",
      pupilRx: 4.5,
      pupilRy: 7.4,
      shineDx: -2.6,
      shineDy: -3.0,
      shineR: 2.6,
      maxRx: 3.5,
      maxRy: 2.2,
    },
    right: {
      cx: 120,
      cy: 65,
      almondPath: "M 106 65.5 C 110 53.5 128.5 51.5 133.5 62.5 C 131.2 75 111 76.8 106 65.5 Z",
      lashPath: "M 104.5 64 C 109.5 51.5 129.8 49.5 136.2 60.8",
      blinkPath: "M 106.5 66.8 C 114 61.2 124.5 60.8 132.5 65",
      pupilRx: 5.2,
      pupilRy: 8.0,
      shineDx: -2.9,
      shineDy: -3.2,
      shineR: 2.9,
      maxRx: 4.1,
      maxRy: 2.4,
    },
  },
};

const VOID_STARS_BURST = [
  { id: 0, dx: -24, dy: -30, size: 5.5 },
  { id: 1, dx: 28, dy: -26, size: 5 },
  { id: 2, dx: -34, dy: -4, size: 4 },
  { id: 3, dx: 34, dy: 4, size: 4.5 },
  { id: 4, dx: 2, dy: -38, size: 6.5 },
];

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

      // Invert local X offset when SVG is mirrored with scaleX(-1) so eyes still track true screen cursor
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

  // Shared cosmic void-body gradients & PURE crystal-violet feline eyes (zero white lower-sclera bleed!)
  const renderVoidDefs = (leftEye?: EyeSpec, rightEye?: EyeSpec) => (
    <defs>
      <radialGradient id={`voidBase-${uid}`} cx="48%" cy="56%" r="74%">
        <stop offset="0%" stopColor="#2A1268" />
        <stop offset="44%" stopColor="#130934" />
        <stop offset="80%" stopColor="#09051A" />
        <stop offset="100%" stopColor="#05040B" />
      </radialGradient>
      <radialGradient id={`voidNebulaViolet-${uid}`} cx="62%" cy="62%" r="48%">
        <stop offset="0%" stopColor="#C084FC" stopOpacity="0.62" />
        <stop offset="45%" stopColor="#7C3AED" stopOpacity="0.34" />
        <stop offset="100%" stopColor="#05040B" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`voidNebulaIndigo-${uid}`} cx="32%" cy="38%" r="44%">
        <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.28" />
        <stop offset="52%" stopColor="#4338CA" stopOpacity="0.24" />
        <stop offset="100%" stopColor="#05040B" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`voidNebulaPink-${uid}`} cx="78%" cy="76%" r="36%">
        <stop offset="0%" stopColor="#E879F9" stopOpacity="0.36" />
        <stop offset="100%" stopColor="#05040B" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`voidTailGrad-${uid}`} cx="58%" cy="34%" r="72%">
        <stop offset="0%" stopColor="#A855F7" />
        <stop offset="38%" stopColor="#3B1D8C" />
        <stop offset="76%" stopColor="#120933" />
        <stop offset="100%" stopColor="#06040D" />
      </radialGradient>
      {/* Pure glowing crystal-violet feline iris (NO white sclera gradient!) */}
      <linearGradient id={`amethystIris-${uid}`} x1="0%" y1="0%" x2="12%" y2="100%">
        <stop offset="0%" stopColor="#6D28D9" />
        <stop offset="52%" stopColor="#A855F7" />
        <stop offset="100%" stopColor="#C084FC" />
      </linearGradient>
      {leftEye && (
        <clipPath id={`eyeClipL-${uid}`}>
          <path d={leftEye.almondPath} />
        </clipPath>
      )}
      {rightEye && (
        <clipPath id={`eyeClipR-${uid}`}>
          <path d={rightEye.almondPath} />
        </clipPath>
      )}
    </defs>
  );

  // Sleek vibrant crystal-violet feline eyes with vertical slit-oval pupils and 100%-closed blink
  const renderEyes = (left: EyeSpec, right: EyeSpec) => {
    if (isBlinking) {
      return (
        <g data-eyes-closed="true">
          <path
            d={left.blinkPath}
            fill="none"
            stroke="#D8B4FE"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d={right.blinkPath}
            fill="none"
            stroke="#D8B4FE"
            strokeWidth="2.7"
            strokeLinecap="round"
          />
        </g>
      );
    }

    return (
      <g>
        {/* Far eye (left) */}
        <path d={left.almondPath} fill={`url(#amethystIris-${uid})`} />
        <g clipPath={`url(#eyeClipL-${uid})`}>
          <g ref={leftPupilRef} data-pupil="left" style={{ willChange: "transform" }}>
            <ellipse
              cx={left.cx}
              cy={left.cy + 0.3}
              rx={left.pupilRx}
              ry={left.pupilRy}
              fill="#110626"
            />
            <circle
              cx={left.cx + left.shineDx}
              cy={left.cy + left.shineDy}
              r={left.shineR}
              fill="#FFFFFF"
            />
          </g>
        </g>
        <path
          d={left.lashPath}
          fill="none"
          stroke="#05030B"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Near eye (right) */}
        <path d={right.almondPath} fill={`url(#amethystIris-${uid})`} />
        <g clipPath={`url(#eyeClipR-${uid})`}>
          <g ref={rightPupilRef} data-pupil="right" style={{ willChange: "transform" }}>
            <ellipse
              cx={right.cx}
              cy={right.cy + 0.3}
              rx={right.pupilRx}
              ry={right.pupilRy}
              fill="#110626"
            />
            <circle
              cx={right.cx + right.shineDx}
              cy={right.cy + right.shineDy}
              r={right.shineR}
              fill="#FFFFFF"
            />
          </g>
        </g>
        <path
          d={right.lashPath}
          fill="none"
          stroke="#05030B"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </g>
    );
  };

  // Navbar compact asymmetrical chibi cosmic-void mark (pointed feline ears + pure violet cat eyes, zero forehead dot)
  if (variant === "mark") {
    return (
      <svg viewBox="0 0 64 64" width="30" height="30" aria-hidden="true" className={className}>
        {renderVoidDefs()}
        <g transform="rotate(-4 32 34)">
          <path
            d="M14 27 L11 8 L26 19 C31 17.5 36.5 17.5 41 19 L54 7 L51 27 C55 34 54 43 48 49 C43 54 35 56 27 55 C19 54 13 48 11 40 C10 34 11.5 30 14 27 Z"
            fill={`url(#voidBase-${uid})`}
            stroke="#3B2378"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M14 27 L11 8 L26 19 C31 17.5 36.5 17.5 41 19 L54 7 L51 27 C55 34 54 43 48 49 C43 54 35 56 27 55 C19 54 13 48 11 40 C10 34 11.5 30 14 27 Z"
            fill={`url(#voidNebulaViolet-${uid})`}
          />
          <path d="M16 25 L14.5 13 L23 20 Z" fill="#8B5CF6" opacity="0.82" />
          <path d="M49 25 L50.5 12.5 L42 20 Z" fill="#C084FC" opacity="0.88" />
          <circle cx="46" cy="46" r="1.0" fill="#93C5FD" />
          <path d="M18.5 35.5 C20.2 31.2 26.8 31.5 28.8 36.5 C27.6 41.2 20.4 41.2 18.5 35.5 Z" fill={`url(#amethystIris-${uid})`} />
          <path d="M35 36 C36.8 30.5 44.8 29.8 47 34.8 C45.8 40.6 37.2 41.2 35 36 Z" fill={`url(#amethystIris-${uid})`} />
          <ellipse cx="23.8" cy="36.2" rx="2.0" ry="3.6" fill="#110626" />
          <ellipse cx="41.2" cy="35.4" rx="2.3" ry="3.9" fill="#110626" />
          <circle cx="22.2" cy="34.2" r="1.3" fill="#FFFFFF" />
          <circle cx="39.4" cy="33.4" r="1.45" fill="#FFFFFF" />
          <polygon points="31.5,42.5 33.4,44.2 31.5,45.3 29.6,44.2" fill="#C084FC" />
        </g>
      </svg>
    );
  }

  // Variant 1: PERCH (Asymmetrical 3/4 cosmic-void cat lounging ON TOP of Fahmi's portrait photo card!)
  // Top border of portrait card aligns cleanly at y = 154, with right paw dangling casually over the lip to y = 168.
  if (variant === "perch") {
    const spec = EYE_SPECS.perch;
    const svg = (
      <svg
        ref={svgRef}
        viewBox="0 0 240 174"
        aria-hidden="true"
        className="w-full h-auto block select-none overflow-visible"
      >
        {renderVoidDefs(spec.left, spec.right)}

        {/* Flowing asymmetrical cosmic-nebula tail curving lazily up-right */}
        <motion.g
          animate={prefersReducedMotion ? undefined : { rotate: [0, 4.5, -2.5, 0] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "168px 138px" }}
        >
          <path
            d="M164 142 C192 144 220 126 226 98 C230 80 222 66 211 69 C215 75 211 81 204 80 C208 94 202 114 168 124 Z"
            fill={`url(#voidTailGrad-${uid})`}
            stroke="#362070"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M164 142 C192 144 220 126 226 98 C230 80 222 66 211 69 C215 75 211 81 204 80 C208 94 202 114 168 124 Z"
            fill={`url(#voidNebulaPink-${uid})`}
          />
          <circle cx="212" cy="90" r="1.5" fill="#FAF5FF" />
          <circle cx="201" cy="114" r="1.2" fill="#93C5FD" />
          <circle cx="218" cy="108" r="1.0" fill="#F0ABFC" />
          <path
            d="M214 76 L215.2 79.2 L218.4 80.4 L215.2 81.6 L214 84.8 L212.8 81.6 L209.6 80.4 L212.8 79.2 Z"
            fill="#FAF5FF"
          />
        </motion.g>

        {/* Asymmetrical 3/4 cozy loafing body resting flat on top of photo box edge (y = 154) */}
        <path
          d="M62 154 C56 136 62 110 82 100 C104 90 138 88 162 100 C180 110 186 134 176 150 C172 154 162 154 150 154 Z"
          fill={`url(#voidBase-${uid})`}
          stroke="#362070"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M62 154 C56 136 62 110 82 100 C104 90 138 88 162 100 C180 110 186 134 176 150 C172 154 162 154 150 154 Z"
          fill={`url(#voidNebulaViolet-${uid})`}
        />
        <path
          d="M62 154 C56 136 62 110 82 100 C104 90 138 88 162 100 C180 110 186 134 176 150 C172 154 162 154 150 154 Z"
          fill={`url(#voidNebulaIndigo-${uid})`}
        />
        <path
          d="M62 154 C56 136 62 110 82 100 C104 90 138 88 162 100 C180 110 186 134 176 150 C172 154 162 154 150 154 Z"
          fill={`url(#voidNebulaPink-${uid})`}
        />

        {/* Cosmic stardust specks inside body (zero fish) */}
        <circle cx="118" cy="124" r="1.6" fill="#FAF5FF" />
        <circle cx="148" cy="132" r="1.4" fill="#93C5FD" />
        <circle cx="162" cy="118" r="1.5" fill="#F0ABFC" />
        <circle cx="132" cy="142" r="1.1" fill="#C4B5FD" />
        <circle cx="102" cy="136" r="1.0" fill="#E9D5FF" />
        <path
          d="M140 112 L141.3 115.6 L144.9 116.9 L141.3 118.2 L140 121.8 L138.7 118.2 L135.1 116.9 L138.7 115.6 Z"
          fill="#FAF5FF"
        />

        {/* Left front paw tucked neatly on top of the box border */}
        <path
          d="M52 154 C50 144 58 140 68 142 C74 144 76 150 74 154 Z"
          fill="#12092E"
          stroke="#3E2580"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Right front paw dangling playfully OVER the top lip of Fahmi's portrait card! */}
        <path
          d="M84 142 C82 154 84 167 93 169 C101 170 105 160 103 144 Z"
          fill="#170C3A"
          stroke="#462A8F"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <line x1="90" y1="160" x2="90" y2="167" stroke="#7E67B8" strokeWidth="1.3" strokeLinecap="round" />
        <line x1="96" y1="160" x2="96" y2="167" stroke="#7E67B8" strokeWidth="1.3" strokeLinecap="round" />

        {/* Asymmetrical 3/4 tilted chibi head with taller pointed feline ears */}
        <motion.g
          key={`pr-head-${reactTick}`}
          initial={false}
          animate={
            reactTick > 0 && !prefersReducedMotion
              ? { y: [0, -6, 0], rotate: [0, -4.5, 2.5, 0] }
              : prefersReducedMotion
                ? { y: 0, rotate: 0 }
                : { y: [0, -1.6, 0] }
          }
          transition={
            reactTick > 0
              ? { duration: 0.36, ease: "easeOut" }
              : { duration: 3.6, repeat: Infinity, ease: "easeInOut" }
          }
          style={{ transformOrigin: "82px 102px" }}
        >
          <path
            d="M44 54 L36 19 C36 15 41 14 45 18 L63 40 C72 37 82 37 87 33 C89 37 95 37 100 39 L120 11 C124 8 128 11 128 16 L124 52 C131 63 132 78 126 89 C130 91 127 97 121 99 C111 109 94 112 76 111 C57 110 44 101 39 89 C35 77 37 64 44 54 Z"
            fill={`url(#voidBase-${uid})`}
            stroke="#3E2580"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M44 54 L36 19 C36 15 41 14 45 18 L63 40 C72 37 82 37 87 33 C89 37 95 37 100 39 L120 11 C124 8 128 11 128 16 L124 52 C131 63 132 78 126 89 C130 91 127 97 121 99 C111 109 94 112 76 111 C57 110 44 101 39 89 C35 77 37 64 44 54 Z"
            fill={`url(#voidNebulaViolet-${uid})`}
          />
          <path
            d="M44 54 L36 19 C36 15 41 14 45 18 L63 40 C72 37 82 37 87 33 C89 37 95 37 100 39 L120 11 C124 8 128 11 128 16 L124 52 C131 63 132 78 126 89 C130 91 127 97 121 99 C111 109 94 112 76 111 C57 110 44 101 39 89 C35 77 37 64 44 54 Z"
            fill={`url(#voidNebulaIndigo-${uid})`}
          />

          {/* Pointed asymmetrical inner ears */}
          <path d="M46 50 L41.5 25 L57 42 Z" fill="#8B5CF6" opacity="0.82" />
          <path d="M119 49 L122 20 L105 42 Z" fill="#C084FC" opacity="0.9" />

          {/* Off-center stardust on outer cheek (zero center forehead dot) */}
          <circle cx="115" cy="90" r="1.2" fill="#93C5FD" />
          <circle cx="107" cy="48" r="1.0" fill="#FAF5FF" />

          {/* Organic asymmetrical whiskers */}
          <path d="M24 82 L39 84 M27 90 L40 89" stroke="#6E59A8" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M144 79 L127 82 M142 88 L126 88" stroke="#6E59A8" strokeWidth="1.4" strokeLinecap="round" />

          {/* Pure crystal-violet feline eyes */}
          {renderEyes(spec.left, spec.right)}

          {/* Tiny lavender nose & subtle cat smile */}
          <polygon points="75,85.5 78.6,88.4 75,90.4 71.4,88.4" fill="#C084FC" />
          <path
            d="M69 93.5 Q72.5 96.4 75 92.8 Q77.8 96.4 81.5 93.2"
            fill="none"
            stroke="#C4B5FD"
            strokeWidth="1.55"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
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
        aria-label="Maskot kucing void chibi di atas bingkai foto. Klik untuk melihat reaksinya."
        className={`relative block bg-transparent border-0 p-0 cursor-pointer focus-visible:rounded-2xl ${className}`}
      >
        {svg}
        <AnimatePresence>
          {showBurst && !prefersReducedMotion && (
            <div aria-hidden="true" className="pointer-events-none absolute left-[36%] top-[18%] -translate-x-1/2">
              {VOID_STARS_BURST.map((s) => (
                <motion.span
                  key={`${reactTick}-${s.id}`}
                  initial={{ opacity: 1, x: 0, y: 0, scale: 0.4, rotate: 45 }}
                  animate={{ opacity: 0, x: s.dx, y: s.dy, scale: 1.15, rotate: 135 }}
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

  // Variant 2: WALK (Asymmetrical 3/4 cosmic-void staircase walker synced to Lenis zigzag!)
  if (variant === "walk") {
    const spec = EYE_SPECS.walk;
    const isMoving = walkState !== "idle";
    const strideTable = [
      { bob: 0, flRot: -20, frRot: 18, blRot: 18, brRot: -18, tailDeg: -8 },
      { bob: -3.8, flRot: -4, frRot: 4, blRot: 4, brRot: -4, tailDeg: 5 },
      { bob: 0, flRot: 18, frRot: -20, blRot: -18, brRot: 18, tailDeg: 10 },
      { bob: -3.8, flRot: 4, frRot: -4, blRot: -4, brRot: 4, tailDeg: -3 },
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
        aria-label="Kucing void chibi berjalan zigzag mengikuti scroll. Klik untuk menyapa."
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
            viewBox="0 0 174 138"
            aria-hidden="true"
            className="w-full h-auto block select-none overflow-visible"
          >
            {renderVoidDefs(spec.left, spec.right)}
            <g transform={`translate(0, ${pose.bob}) rotate(${walkTilt} 86 78)`}>
              {/* Fluffy arched cosmic nebula tail */}
              <g transform={`rotate(${pose.tailDeg} 126 78)`}>
                <path
                  d="M122 82 C144 78 164 58 162 34 C161 25 153 21 146 26 C149 31 144 35 139 34 C142 46 136 64 118 72 Z"
                  fill={`url(#voidTailGrad-${uid})`}
                  stroke="#362070"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <circle cx="150" cy="46" r="1.4" fill="#FAF5FF" />
                <circle cx="141" cy="62" r="1.1" fill="#93C5FD" />
                <circle cx="154" cy="56" r="1.0" fill="#F0ABFC" />
              </g>

              {/* Far legs */}
              <g transform={`rotate(${pose.frRot} 66 96)`}>
                <rect x="60" y="94" width="11" height="25" rx="5.5" fill="#0F0726" stroke="#311E63" strokeWidth="1.4" />
              </g>
              <g transform={`rotate(${pose.brRot} 106 96)`}>
                <rect x="100" y="94" width="11" height="25" rx="5.5" fill="#0F0726" stroke="#311E63" strokeWidth="1.4" />
              </g>

              {/* Sleek plump chibi void torso */}
              <path
                d="M48 76 C49 61 68 58 90 60 C112 62 128 71 128 88 C128 102 113 109 90 109 C64 109 46 99 48 76 Z"
                fill={`url(#voidBase-${uid})`}
                stroke="#3E2580"
                strokeWidth="1.6"
              />
              <path
                d="M48 76 C49 61 68 58 90 60 C112 62 128 71 128 88 C128 102 113 109 90 109 C64 109 46 99 48 76 Z"
                fill={`url(#voidNebulaViolet-${uid})`}
              />
              <path
                d="M48 76 C49 61 68 58 90 60 C112 62 128 71 128 88 C128 102 113 109 90 109 C64 109 46 99 48 76 Z"
                fill={`url(#voidNebulaIndigo-${uid})`}
              />
              <path
                d="M48 76 C49 61 68 58 90 60 C112 62 128 71 128 88 C128 102 113 109 90 109 C64 109 46 99 48 76 Z"
                fill={`url(#voidNebulaPink-${uid})`}
              />

              {/* Cosmic stardust inside body */}
              <circle cx="86" cy="81" r="1.5" fill="#FAF5FF" />
              <circle cx="105" cy="89" r="1.3" fill="#F0ABFC" />
              <circle cx="72" cy="93" r="1.1" fill="#93C5FD" />
              <path
                d="M96 72 L97.1 75 L100.1 76.1 L97.1 77.2 L96 80.2 L94.9 77.2 L91.9 76.1 L94.9 75 Z"
                fill="#FAF5FF"
              />

              {/* Near legs */}
              <g transform={`rotate(${pose.flRot} 58 97)`}>
                <rect x="52" y="95" width="12" height="26" rx="6" fill="#180C3D" stroke="#462A8F" strokeWidth="1.5" />
              </g>
              <g transform={`rotate(${pose.blRot} 98 97)`}>
                <rect x="92" y="95" width="12" height="26" rx="6" fill="#180C3D" stroke="#462A8F" strokeWidth="1.5" />
              </g>

              {/* Asymmetrical 3/4 chibi head with pointed feline ears */}
              <g>
                <path
                  d="M28 38 L22 13 C22 10 26 9 29 12 L43 29 C51 26.5 59.5 26.5 67 28.5 L82 9 C85 7 88 9 88 13 L85 37 C91 46 91 60 85 70 C78 80 66 84 54 83 C39 83 28 76 24 66 C20 55 22 45 28 38 Z"
                  fill={`url(#voidBase-${uid})`}
                  stroke="#3E2580"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <path
                  d="M28 38 L22 13 C22 10 26 9 29 12 L43 29 C51 26.5 59.5 26.5 67 28.5 L82 9 C85 7 88 9 88 13 L85 37 C91 46 91 60 85 70 C78 80 66 84 54 83 C39 83 28 76 24 66 C20 55 22 45 28 38 Z"
                  fill={`url(#voidNebulaViolet-${uid})`}
                />
                <path d="M29.5 35.5 L26.5 18 L38.5 31 Z" fill="#8B5CF6" opacity="0.82" />
                <path d="M81 35 L83.5 16 L71 30.5 Z" fill="#C084FC" opacity="0.9" />
                <path d="M13 60 L24 61 M15 66 L25 65" stroke="#6E59A8" strokeWidth="1.3" strokeLinecap="round" />

                {renderEyes(spec.left, spec.right)}

                <polygon points="52.5,62 55.6,64.6 52.5,66.2 49.4,64.6" fill="#C084FC" />
                <path
                  d="M47.5 69 Q50.5 71.4 52.5 68.5 Q54.6 71.4 57.5 68.8"
                  fill="none"
                  stroke="#C4B5FD"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                />
              </g>
            </g>
          </svg>
        </div>
      </motion.button>
    );
  }

  // Variant 3: PEEK (Asymmetrical tilted chibi head + pointed feline ears + uneven paws + peeking nebula tail)
  const spec = EYE_SPECS.peek;
  const peekSvg = (
    <svg
      ref={svgRef}
      viewBox="0 0 224 122"
      aria-hidden="true"
      className="w-full h-auto block select-none"
    >
      {renderVoidDefs(spec.left, spec.right)}

      {/* Curled cosmic tail tip peeking playfully up on the far right */}
      <motion.g
        animate={prefersReducedMotion ? undefined : { rotate: [0, 5, -3, 0] }}
        transition={{ duration: 4.4, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "190px 120px" }}
      >
        <path
          d="M178 121 C182 98 196 78 209 78 C216 78 218 86 212 90 C206 94 202 106 198 121 Z"
          fill={`url(#voidTailGrad-${uid})`}
          stroke="#3E2580"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <circle cx="204" cy="92" r="1.4" fill="#FAF5FF" />
        <circle cx="195" cy="106" r="1.1" fill="#F0ABFC" />
      </motion.g>

      {/* Asymmetrical tilted chibi void head peeking over the ledge */}
      <motion.g
        key={`pk-head-${reactTick}`}
        initial={false}
        animate={
          reactTick > 0 && !prefersReducedMotion
            ? { y: [0, -5, 0], rotate: [0, -3, 2, 0] }
            : { y: 0, rotate: 0 }
        }
        transition={{ duration: 0.36, ease: "easeOut" }}
        style={{ transformOrigin: "102px 108px" }}
      >
        <path
          d="M48 52 L39 14 C39 10 44 9 49 13 L71 37 C82 32 94 31 101 26 C104 31 112 31 120 32 L144 4 C148 1 153 4 153 10 L150 46 C160 60 161 82 152 102 C142 114 123 119 101 119 C78 119 58 113 48 100 C38 84 39 64 48 52 Z"
          fill={`url(#voidBase-${uid})`}
          stroke="#3E2580"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M48 52 L39 14 C39 10 44 9 49 13 L71 37 C82 32 94 31 101 26 C104 31 112 31 120 32 L144 4 C148 1 153 4 153 10 L150 46 C160 60 161 82 152 102 C142 114 123 119 101 119 C78 119 58 113 48 100 C38 84 39 64 48 52 Z"
          fill={`url(#voidNebulaViolet-${uid})`}
        />
        <path
          d="M48 52 L39 14 C39 10 44 9 49 13 L71 37 C82 32 94 31 101 26 C104 31 112 31 120 32 L144 4 C148 1 153 4 153 10 L150 46 C160 60 161 82 152 102 C142 114 123 119 101 119 C78 119 58 113 48 100 C38 84 39 64 48 52 Z"
          fill={`url(#voidNebulaIndigo-${uid})`}
        />

        {/* Pointed asymmetrical inner ears */}
        <path d="M51 47 L46 21 L65 39 Z" fill="#8B5CF6" opacity="0.82" />
        <path d="M144 43 L147 14 L127 36 Z" fill="#C084FC" opacity="0.9" />

        {/* Asymmetric stardust on outer cheeks (no center forehead dot) */}
        <circle cx="140" cy="86" r="1.3" fill="#93C5FD" />
        <circle cx="62" cy="92" r="1.1" fill="#F0ABFC" />
        <circle cx="128" cy="44" r="1.0" fill="#FAF5FF" />

        {/* Asymmetrical whiskers */}
        <path d="M24 76 L43 78 M27 85 L44 84" stroke="#6E59A8" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M174 70 L157 73 M172 80 L156 80" stroke="#6E59A8" strokeWidth="1.6" strokeLinecap="round" />

        {/* Pure crystal-violet feline eyes */}
        {renderEyes(spec.left, spec.right)}

        {/* Nose & subtle relaxed smile */}
        <polygon points="97,80 101.6,83.6 97,86.2 92.4,83.6" fill="#C084FC" />
        <path
          d="M90 90 Q94 93.2 97 89.4 Q100.5 93.2 104.5 89.6"
          fill="none"
          stroke="#C4B5FD"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </motion.g>

      {/* Uneven asymmetrical void paws gripping #kontak horizontal divider */}
      <path
        d="M24 121 C24 106 35 100 47 101 C58 102 63 109 63 121 Z"
        fill="#140A34"
        stroke="#462A8F"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <line x1="38" y1="110" x2="38" y2="120" stroke="#7E67B8" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="48" y1="110" x2="48" y2="120" stroke="#7E67B8" strokeWidth="1.5" strokeLinecap="round" />

      <path
        d="M126 121 C126 109 133 102 144 102 C155 102 163 108 163 121 Z"
        fill="#140A34"
        stroke="#462A8F"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <line x1="140" y1="111" x2="140" y2="120" stroke="#7E67B8" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="150" y1="111" x2="150" y2="120" stroke="#7E67B8" strokeWidth="1.5" strokeLinecap="round" />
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
      aria-label="Maskot kucing void chibi mengintip. Klik untuk melihat reaksinya."
      className={`relative block bg-transparent border-0 p-0 cursor-pointer focus-visible:rounded-xl ${className}`}
    >
      {peekSvg}
      <AnimatePresence>
        {showBurst && !prefersReducedMotion && (
          <div aria-hidden="true" className="pointer-events-none absolute left-[46%] top-[16%] -translate-x-1/2">
            {VOID_STARS_BURST.map((s) => (
              <motion.span
                key={`${reactTick}-${s.id}`}
                initial={{ opacity: 1, x: 0, y: 0, scale: 0.4, rotate: 45 }}
                animate={{ opacity: 0, x: s.dx, y: s.dy, scale: 1.15, rotate: 135 }}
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
