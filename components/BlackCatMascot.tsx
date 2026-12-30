"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { computePupilOffset } from "@/lib/catEyeMath";

export interface BlackCatMascotProps {
  variant: "shoulder" | "walk" | "peek" | "mark";
  /** Walk cycle frame 0..3 when variant === "walk" */
  walkFrame?: 0 | 1 | 2 | 3;
  /** Scroll walking state when variant === "walk" */
  walkState?: "idle" | "down" | "up";
  className?: string;
  interactive?: boolean;
}

interface EyeCoord {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  maxRx: number;
  maxRy: number;
}

const EYE_COORDS: Record<
  "shoulder" | "walk" | "peek",
  { vbW: number; vbH: number; left: EyeCoord; right: EyeCoord }
> = {
  shoulder: {
    vbW: 190,
    vbH: 185,
    left: { cx: 68, cy: 76, rx: 10.5, ry: 9.8, maxRx: 4.0, maxRy: 3.4 },
    right: { cx: 106, cy: 73, rx: 11.0, ry: 10.0, maxRx: 4.2, maxRy: 3.5 },
  },
  walk: {
    vbW: 160,
    vbH: 136,
    left: { cx: 43, cy: 52, rx: 8.6, ry: 8.2, maxRx: 3.2, maxRy: 2.8 },
    right: { cx: 70, cy: 50, rx: 9.0, ry: 8.4, maxRx: 3.4, maxRy: 2.8 },
  },
  peek: {
    vbW: 200,
    vbH: 116,
    left: { cx: 76, cy: 67, rx: 12.2, ry: 11.2, maxRx: 4.6, maxRy: 3.8 },
    right: { cx: 122, cy: 64, rx: 12.6, ry: 11.4, maxRx: 4.8, maxRy: 3.8 },
  },
};

const VOID_STARS_BURST = [
  { id: 0, dx: -26, dy: -32, size: 6 },
  { id: 1, dx: 30, dy: -28, size: 5 },
  { id: 2, dx: -36, dy: -4, size: 4.5 },
  { id: 3, dx: 36, dy: 4, size: 4.5 },
  { id: 4, dx: 4, dy: -40, size: 7 },
];

export default function BlackCatMascot({
  variant,
  walkFrame = 0,
  walkState = "idle",
  className = "",
  interactive = true,
}: BlackCatMascotProps) {
  const uid = useId().replace(/:/g, "");
  const prefersReducedMotion = useReducedMotion();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const leftPupilRef = useRef<SVGGElement | null>(null);
  const rightPupilRef = useRef<SVGGElement | null>(null);
  const blinkTimerRef = useRef<number | null>(null);
  const burstTimerRef = useRef<number | null>(null);
  const [reactTick, setReactTick] = useState(0);
  const [isBlinking, setIsBlinking] = useState(false);
  const [showBurst, setShowBurst] = useState(false);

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

    const spec = EYE_COORDS[variant];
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

      const lOff = computePupilOffset(
        pointerX,
        pointerY,
        rect.left + spec.left.cx * scaleX,
        rect.top + spec.left.cy * scaleY,
        spec.left.maxRx,
        spec.left.maxRy,
        210
      );
      const rOff = computePupilOffset(
        pointerX,
        pointerY,
        rect.left + spec.right.cx * scaleX,
        rect.top + spec.right.cy * scaleY,
        spec.right.maxRx,
        spec.right.maxRy,
        210
      );

      if (leftPupilRef.current) {
        leftPupilRef.current.style.transform = `translate(${lOff.x}px, ${lOff.y}px)`;
      }
      if (rightPupilRef.current) {
        rightPupilRef.current.style.transform = `translate(${rOff.x}px, ${rOff.y}px)`;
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

  // Shared cosmic void-body SVG gradients (midnight obsidian -> royal indigo -> cosmic violet -> magenta nebula)
  const renderVoidDefs = () => (
    <defs>
      <radialGradient id={`voidBase-${uid}`} cx="42%" cy="58%" r="72%">
        <stop offset="0%" stopColor="#3B168A" />
        <stop offset="46%" stopColor="#1B0E44" />
        <stop offset="82%" stopColor="#0D0821" />
        <stop offset="100%" stopColor="#06050E" />
      </radialGradient>
      <radialGradient id={`voidNebulaA-${uid}`} cx="62%" cy="62%" r="48%">
        <stop offset="0%" stopColor="#C084FC" stopOpacity="0.68" />
        <stop offset="45%" stopColor="#7C3AED" stopOpacity="0.38" />
        <stop offset="100%" stopColor="#06050E" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`voidNebulaB-${uid}`} cx="28%" cy="38%" r="42%">
        <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.32" />
        <stop offset="55%" stopColor="#4F46E5" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#06050E" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`voidTailGrad-${uid}`} cx="58%" cy="32%" r="70%">
        <stop offset="0%" stopColor="#A855F7" />
        <stop offset="42%" stopColor="#3B1D8C" />
        <stop offset="80%" stopColor="#140B36" />
        <stop offset="100%" stopColor="#070511" />
      </radialGradient>
      <radialGradient id={`voidEyeSclera-${uid}`} cx="45%" cy="40%" r="60%">
        <stop offset="0%" stopColor="#FAF5FF" />
        <stop offset="68%" stopColor="#E9D5FF" />
        <stop offset="100%" stopColor="#C084FC" />
      </radialGradient>
    </defs>
  );

  // Clean eye renderer: when isBlinking is true, open eyeballs are COMPLETELY unrendered (zero sclera leak!)
  const renderEyes = (left: EyeCoord, right: EyeCoord) => {
    if (isBlinking) {
      return (
        <g data-eyes-closed="true">
          <path
            d={`M ${left.cx - left.rx * 0.85} ${left.cy + 1} Q ${left.cx} ${left.cy - left.ry * 0.72} ${left.cx + left.rx * 0.85} ${left.cy + 1}`}
            fill="none"
            stroke="#E9D5FF"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d={`M ${right.cx - right.rx * 0.85} ${right.cy + 1} Q ${right.cx} ${right.cy - right.ry * 0.72} ${right.cx + right.rx * 0.85} ${right.cy + 1}`}
            fill="none"
            stroke="#E9D5FF"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </g>
      );
    }

    return (
      <g>
        {/* Left eye */}
        <ellipse
          cx={left.cx}
          cy={left.cy}
          rx={left.rx}
          ry={left.ry}
          fill={`url(#voidEyeSclera-${uid})`}
          stroke="#070510"
          strokeWidth="1.8"
        />
        <g ref={leftPupilRef} data-pupil="left" style={{ willChange: "transform" }}>
          <ellipse cx={left.cx} cy={left.cy} rx={left.rx * 0.44} ry={left.ry * 0.7} fill="#090616" />
          <circle cx={left.cx - left.rx * 0.22} cy={left.cy - left.ry * 0.28} r={left.rx * 0.2} fill="#FFFFFF" />
          <circle cx={left.cx + left.rx * 0.18} cy={left.cy + left.ry * 0.26} r={left.rx * 0.11} fill="#C084FC" />
        </g>

        {/* Right eye */}
        <ellipse
          cx={right.cx}
          cy={right.cy}
          rx={right.rx}
          ry={right.ry}
          fill={`url(#voidEyeSclera-${uid})`}
          stroke="#070510"
          strokeWidth="1.8"
        />
        <g ref={rightPupilRef} data-pupil="right" style={{ willChange: "transform" }}>
          <ellipse cx={right.cx} cy={right.cy} rx={right.rx * 0.44} ry={right.ry * 0.7} fill="#090616" />
          <circle cx={right.cx - right.rx * 0.22} cy={right.cy - right.ry * 0.28} r={right.rx * 0.2} fill="#FFFFFF" />
          <circle cx={right.cx + right.rx * 0.18} cy={right.cy + right.ry * 0.26} r={right.rx * 0.11} fill="#C084FC" />
        </g>
      </g>
    );
  };

  if (variant === "mark") {
    return (
      <svg viewBox="0 0 64 64" width="30" height="30" aria-hidden="true" className={className}>
        {renderVoidDefs()}
        <path
          d="M13 18 C14 11 19 10 24 18 C29 16 35 16 40 17 C45 9 50 11 51 19 C54 27 54 37 50 44 C46 51 39 54 32 54 C24 54 17 50 14 43 C10 36 10 26 13 18 Z"
          fill={`url(#voidBase-${uid})`}
          stroke="#5B36A8"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M13 18 C14 11 19 10 24 18 C29 16 35 16 40 17 C45 9 50 11 51 19 C54 27 54 37 50 44 C46 51 39 54 32 54 C24 54 17 50 14 43 C10 36 10 26 13 18 Z"
          fill={`url(#voidNebulaA-${uid})`}
        />
        <path d="M16 20 C17 16 20 16 22 21 Z" fill="#C084FC" opacity="0.88" />
        <path d="M48 20 C47 16 44 16 42 21 Z" fill="#C084FC" opacity="0.88" />
        <circle cx="31" cy="24" r="1.2" fill="#F8F7FC" />
        <circle cx="44" cy="45" r="1" fill="#E9D5FF" />
        <ellipse cx="24" cy="36" rx="5.2" ry="4.8" fill="#E9D5FF" />
        <ellipse cx="40" cy="35.5" rx="5.2" ry="4.8" fill="#E9D5FF" />
        <ellipse cx="24.5" cy="36" rx="2.3" ry="3.4" fill="#090616" />
        <ellipse cx="40.5" cy="35.5" rx="2.3" ry="3.4" fill="#090616" />
        <circle cx="22.8" cy="34.2" r="1.3" fill="#FFFFFF" />
        <circle cx="38.8" cy="33.7" r="1.3" fill="#FFFFFF" />
        <polygon points="32,41 34,43 32,44.4 30,43" fill="#C084FC" />
      </svg>
    );
  }

  // Variant 1: SHOULDER (Minimalist chibi cosmic-void cat perched directly on Fahmi's shoulder!)
  if (variant === "shoulder") {
    const spec = EYE_COORDS.shoulder;
    const svg = (
      <svg ref={svgRef} viewBox="0 0 190 185" aria-hidden="true" className="w-full h-auto block select-none overflow-visible">
        {renderVoidDefs()}

        {/* Fluffy asymmetric cosmic void tail swaying gently */}
        <motion.g
          animate={
            prefersReducedMotion
              ? undefined
              : { rotate: [0, 5, -3, 0] }
          }
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "126px 146px" }}
        >
          <path
            d="M122 146 C148 148 172 132 174 104 C176 88 166 75 154 78 C158 84 152 88 146 86 C150 96 146 116 122 126 Z"
            fill={`url(#voidTailGrad-${uid})`}
            stroke="#4C2B96"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Tiny cosmic stars inside tail */}
          <circle cx="158" cy="100" r="1.7" fill="#FAF5FF" />
          <circle cx="148" cy="122" r="1.3" fill="#93C5FD" />
          <circle cx="163" cy="116" r="1.1" fill="#F0ABFC" />
          <path d="M161 90 L162.4 93.4 L165.8 94.8 L162.4 96.2 L161 99.6 L159.6 96.2 L156.2 94.8 L159.6 93.4 Z" fill="#FAF5FF" />
        </motion.g>

        {/* Subtle grounding shadow directly beneath paws on shoulder fabric */}
        <ellipse cx="90" cy="168" rx="34" ry="5.5" fill="#05030C" opacity="0.58" />

        {/* Plump chibi void body (filled with cosmic galaxy colors, zero fish!) */}
        <path
          d="M52 108 C42 124 44 152 54 162 C68 170 112 170 128 160 C138 150 138 124 126 106 Z"
          fill={`url(#voidBase-${uid})`}
          stroke="#4C2B96"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M52 108 C42 124 44 152 54 162 C68 170 112 170 128 160 C138 150 138 124 126 106 Z"
          fill={`url(#voidNebulaA-${uid})`}
        />
        <path
          d="M52 108 C42 124 44 152 54 162 C68 170 112 170 128 160 C138 150 138 124 126 106 Z"
          fill={`url(#voidNebulaB-${uid})`}
        />

        {/* Cosmic stardust specks & tiny 4-point star inside belly */}
        <circle cx="72" cy="134" r="1.8" fill="#FAF5FF" />
        <circle cx="98" cy="144" r="1.4" fill="#93C5FD" />
        <circle cx="114" cy="128" r="1.6" fill="#F0ABFC" />
        <circle cx="62" cy="148" r="1.1" fill="#C4B5FD" />
        <path d="M88 123 L89.5 127 L93.5 128.5 L89.5 130 L88 134 L86.5 130 L82.5 128.5 L86.5 127 Z" fill="#FAF5FF" />

        {/* Cute stubby chibi front paws perched neatly on shoulder */}
        <path d="M62 166 C60 154 68 148 76 150 C83 152 84 160 82 168 Z" fill="#170E38" stroke="#5B36A8" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M95 167 C94 156 101 150 109 151 C116 152 118 160 115 168 Z" fill="#170E38" stroke="#5B36A8" strokeWidth="1.8" strokeLinejoin="round" />

        {/* Asymmetric tilted chibi head */}
        <motion.g
          key={`sh-head-${reactTick}`}
          initial={false}
          animate={
            reactTick > 0 && !prefersReducedMotion
              ? { y: [0, -7, 0], rotate: [0, -5, 3, 0] }
              : prefersReducedMotion
                ? { y: 0, rotate: 0 }
                : { y: [0, -1.8, 0] }
          }
          transition={
            reactTick > 0
              ? { duration: 0.38, ease: "easeOut" }
              : { duration: 3.4, repeat: Infinity, ease: "easeInOut" }
          }
          style={{ transformOrigin: "88px 104px" }}
        >
          <path
            d="M44 46 C44 26 54 22 66 39 C75 34 86 35 90 31 C92 35 98 35 104 37 C116 19 128 24 129 44 C138 59 138 82 128 96 C118 110 102 116 86 116 C68 116 52 108 43 94 C34 80 35 60 44 46 Z"
            fill={`url(#voidBase-${uid})`}
            stroke="#5B36A8"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M44 46 C44 26 54 22 66 39 C75 34 86 35 90 31 C92 35 98 35 104 37 C116 19 128 24 129 44 C138 59 138 82 128 96 C118 110 102 116 86 116 C68 116 52 108 43 94 C34 80 35 60 44 46 Z"
            fill={`url(#voidNebulaA-${uid})`}
          />
          {/* Asymmetric inner ears */}
          <path d="M49 45 C51 34 57 34 62 44 Z" fill="#B469FF" opacity="0.88" />
          <path d="M123 44 C121 32 115 33 110 43 Z" fill="#B469FF" opacity="0.88" />

          {/* Tiny stardust on forehead */}
          <circle cx="88" cy="52" r="1.4" fill="#FAF5FF" />
          <circle cx="116" cy="92" r="1.2" fill="#93C5FD" />

          {/* Delicate minimalist whiskers */}
          <path d="M26 84 L41 85 M28 92 L41 90" stroke="#7E67B8" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M148 80 L133 82 M146 88 L133 87" stroke="#7E67B8" strokeWidth="1.6" strokeLinecap="round" />

          {/* Live eyes (100% cleanly hidden when blinking) */}
          {renderEyes(spec.left, spec.right)}

          {/* Tiny cyan-violet nose & cute minimal mouth */}
          <polygon points="87,86 91,89.5 87,92 83,89.5" fill="#C084FC" />
          <path
            d="M80 95 Q84 98.5 87 94.5 Q90 98.5 94 95"
            fill="none"
            stroke="#C4B5FD"
            strokeWidth="1.8"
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
        whileHover={prefersReducedMotion ? undefined : { scale: 1.05, y: -3 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
        transition={{ type: "spring", stiffness: 360, damping: 22 }}
        aria-label="Maskot kucing void chibi di pundak. Klik untuk melihat reaksinya."
        className={`relative block bg-transparent border-0 p-0 cursor-pointer focus-visible:rounded-2xl ${className}`}
      >
        {svg}
        <AnimatePresence>
          {showBurst && !prefersReducedMotion && (
            <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[22%] -translate-x-1/2">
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

  // Variant 2: WALK (4-frame side-3/4 chibi cosmic-void walker synced to Lenis scroll!)
  if (variant === "walk") {
    const spec = EYE_COORDS.walk;
    const isMoving = walkState !== "idle";
    // 4-frame leg positions (back-far, front-far, back-near, front-near) + body bob + tail wave
    const strideTable = [
      { bob: 0, fl: -8.5, fr: 8.5, bl: 8.5, br: -8.5, tailDeg: -8 },
      { bob: -3.5, fl: 0, fr: 0, bl: 0, br: 0, tailDeg: 5 },
      { bob: 0, fl: 8.5, fr: -8.5, bl: -8.5, br: 8.5, tailDeg: 10 },
      { bob: -3.5, fl: 0, fr: 0, bl: 0, br: 0, tailDeg: -3 },
    ];
    const pose = isMoving ? strideTable[walkFrame] : { bob: 0, fl: 0, fr: 0, bl: 0, br: 0, tailDeg: 0 };
    const walkTilt = walkState === "down" ? 7 : walkState === "up" ? -8 : 0;

    return (
      <motion.button
        type="button"
        onClick={handleCatTap}
        whileHover={prefersReducedMotion ? undefined : { scale: 1.07 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
        aria-label="Kucing void chibi berjalan mengikuti scroll. Klik untuk menyapa."
        className={`relative block bg-transparent border-0 p-0 cursor-pointer focus-visible:rounded-2xl ${className}`}
      >
        <svg
          ref={svgRef}
          viewBox="0 0 160 136"
          aria-hidden="true"
          className="w-full h-auto block select-none overflow-visible"
        >
          {renderVoidDefs()}
          <g transform={`translate(0, ${pose.bob}) rotate(${walkTilt} 80 76)`}>
            {/* Fluffy nebula tail */}
            <g transform={`rotate(${pose.tailDeg} 118 76)`}>
              <path
                d="M114 78 C134 74 150 56 148 34 C147 26 140 22 134 26 C137 31 132 34 128 33 C130 44 125 60 110 68 Z"
                fill={`url(#voidTailGrad-${uid})`}
                stroke="#4C2B96"
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              <circle cx="137" cy="46" r="1.5" fill="#FAF5FF" />
              <circle cx="129" cy="60" r="1.2" fill="#93C5FD" />
            </g>

            {/* Far legs (animated stride) */}
            <rect
              x={56 + pose.fr}
              y="92"
              width="12"
              height="24"
              rx="6"
              fill="#11092B"
              stroke="#3B256B"
              strokeWidth="1.6"
            />
            <rect
              x={92 + pose.br}
              y="92"
              width="12"
              height="24"
              rx="6"
              fill="#11092B"
              stroke="#3B256B"
              strokeWidth="1.6"
            />

            {/* Plump chibi void torso */}
            <path
              d="M46 72 C46 58 64 56 84 58 C104 60 120 68 120 84 C120 98 106 106 84 106 C60 106 44 96 46 72 Z"
              fill={`url(#voidBase-${uid})`}
              stroke="#5B36A8"
              strokeWidth="2"
            />
            <path
              d="M46 72 C46 58 64 56 84 58 C104 60 120 68 120 84 C120 98 106 106 84 106 C60 106 44 96 46 72 Z"
              fill={`url(#voidNebulaA-${uid})`}
            />
            <path
              d="M46 72 C46 58 64 56 84 58 C104 60 120 68 120 84 C120 98 106 106 84 106 C60 106 44 96 46 72 Z"
              fill={`url(#voidNebulaB-${uid})`}
            />

            {/* Cosmic stardust inside body */}
            <circle cx="80" cy="78" r="1.6" fill="#FAF5FF" />
            <circle cx="98" cy="86" r="1.4" fill="#F0ABFC" />
            <circle cx="68" cy="90" r="1.2" fill="#93C5FD" />
            <path d="M90 70 L91.2 73.2 L94.4 74.4 L91.2 75.6 L90 78.8 L88.8 75.6 L85.6 74.4 L88.8 73.2 Z" fill="#FAF5FF" />

            {/* Near legs (animated counter-stride) */}
            <rect
              x={52 + pose.fl}
              y="94"
              width="13"
              height="24"
              rx="6.5"
              fill="#1E1047"
              stroke="#5B36A8"
              strokeWidth="1.7"
            />
            <rect
              x={88 + pose.bl}
              y="94"
              width="13"
              height="24"
              rx="6.5"
              fill="#1E1047"
              stroke="#5B36A8"
              strokeWidth="1.7"
            />

            {/* Cute chibi head turned slightly toward viewer */}
            <g>
              <path
                d="M24 30 C24 16 32 14 41 25 C49 22 58 22 66 25 C75 13 84 16 84 31 C90 42 90 58 82 68 C74 78 62 82 52 82 C38 82 26 75 21 64 C16 52 17 39 24 30 Z"
                fill={`url(#voidBase-${uid})`}
                stroke="#5B36A8"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M24 30 C24 16 32 14 41 25 C49 22 58 22 66 25 C75 13 84 16 84 31 C90 42 90 58 82 68 C74 78 62 82 52 82 C38 82 26 75 21 64 C16 52 17 39 24 30 Z"
                fill={`url(#voidNebulaA-${uid})`}
              />
              <path d="M27 30 C28 22 33 22 37 29 Z" fill="#C084FC" opacity="0.88" />
              <path d="M80 29 C79 21 74 22 70 29 Z" fill="#C084FC" opacity="0.88" />
              <path d="M10 58 L22 59 M12 64 L22 63" stroke="#7E67B8" strokeWidth="1.4" strokeLinecap="round" />

              {renderEyes(spec.left, spec.right)}

              <polygon points="56,60 59.5,62.8 56,64.8 52.5,62.8" fill="#C084FC" />
              <path d="M51 67.5 Q54 70 56 67 Q58 70 61 67.5" fill="none" stroke="#C4B5FD" strokeWidth="1.5" strokeLinecap="round" />
            </g>
          </g>
        </svg>
      </motion.button>
    );
  }

  // Variant 3: PEEK (Minimalist chibi cosmic-void head + void paws gripping #kontak ledge)
  const spec = EYE_COORDS.peek;
  const peekSvg = (
    <svg
      ref={svgRef}
      viewBox="0 0 200 116"
      aria-hidden="true"
      className="w-full h-auto block select-none"
    >
      {renderVoidDefs()}
      <motion.g
        key={`pk-head-${reactTick}`}
        initial={false}
        animate={
          reactTick > 0 && !prefersReducedMotion
            ? { y: [0, -5, 0], rotate: [0, -2.5, 2, 0] }
            : { y: 0, rotate: 0 }
        }
        transition={{ duration: 0.36, ease: "easeOut" }}
        style={{ transformOrigin: "100px 98px" }}
      >
        {/* Asymmetric chibi void head peeking over the ledge */}
        <path
          d="M46 38 C46 16 58 12 72 30 C83 25 94 26 99 21 C102 26 110 26 118 28 C132 10 146 15 148 37 C157 54 156 80 146 98 C136 110 118 114 98 114 C78 114 60 110 50 98 C40 80 38 56 46 38 Z"
          fill={`url(#voidBase-${uid})`}
          stroke="#5B36A8"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M46 38 C46 16 58 12 72 30 C83 25 94 26 99 21 C102 26 110 26 118 28 C132 10 146 15 148 37 C157 54 156 80 146 98 C136 110 118 114 98 114 C78 114 60 110 50 98 C40 80 38 56 46 38 Z"
          fill={`url(#voidNebulaA-${uid})`}
        />
        <path
          d="M46 38 C46 16 58 12 72 30 C83 25 94 26 99 21 C102 26 110 26 118 28 C132 10 146 15 148 37 C157 54 156 80 146 98 C136 110 118 114 98 114 C78 114 60 110 50 98 C40 80 38 56 46 38 Z"
          fill={`url(#voidNebulaB-${uid})`}
        />

        {/* Inner ears */}
        <path d="M52 38 C54 25 61 25 67 36 Z" fill="#C084FC" opacity="0.88" />
        <path d="M142 36 C139 23 132 24 126 35 Z" fill="#C084FC" opacity="0.88" />

        {/* Stardust inside void face */}
        <circle cx="99" cy="44" r="1.6" fill="#FAF5FF" />
        <circle cx="134" cy="84" r="1.3" fill="#93C5FD" />
        <circle cx="62" cy="88" r="1.2" fill="#F0ABFC" />

        {/* Minimalist whiskers */}
        <path d="M24 72 L42 74 M27 81 L42 80" stroke="#7E67B8" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M176 70 L156 72 M173 79 L156 78" stroke="#7E67B8" strokeWidth="1.8" strokeLinecap="round" />

        {/* Clean eyes (100% closed on blink, zero sclera leak!) */}
        {renderEyes(spec.left, spec.right)}

        {/* Nose & small cute mouth */}
        <polygon points="99,79 104,83 99,86 94,83" fill="#C084FC" />
        <path d="M92 89 Q96 92.5 99 88.5 Q102 92.5 106 89" fill="none" stroke="#C4B5FD" strokeWidth="1.8" strokeLinecap="round" />
      </motion.g>

      {/* Cute void paws gripping horizontal divider ledge */}
      <path d="M32 115 C32 101 42 95 54 96 C64 97 70 104 70 115 Z" fill="#170E38" stroke="#5B36A8" strokeWidth="2.1" strokeLinejoin="round" />
      <line x1="46" y1="104" x2="46" y2="114" stroke="#7E67B8" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="56" y1="104" x2="56" y2="114" stroke="#7E67B8" strokeWidth="1.6" strokeLinecap="round" />

      <path d="M130 115 C130 104 136 97 146 96 C158 95 168 101 168 115 Z" fill="#170E38" stroke="#5B36A8" strokeWidth="2.1" strokeLinejoin="round" />
      <line x1="144" y1="104" x2="144" y2="114" stroke="#7E67B8" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="154" y1="104" x2="154" y2="114" stroke="#7E67B8" strokeWidth="1.6" strokeLinecap="round" />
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
          <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[16%] -translate-x-1/2">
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
