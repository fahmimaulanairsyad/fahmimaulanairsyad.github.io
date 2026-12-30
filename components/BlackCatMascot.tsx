"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { computePupilOffset } from "@/lib/catEyeMath";

export interface BlackCatMascotProps {
  variant: "full" | "peek" | "mark";
  className?: string;
  interactive?: boolean;
}

interface CalibratedEye {
  cx: number;
  cy: number;
  clipRx: number;
  clipRy: number;
  tiltDeg: number;
  maxRx: number;
  maxRy: number;
}

const CALIBRATED_SPECS: Record<
  "full" | "peek",
  {
    src: string;
    vbW: number;
    vbH: number;
    left: CalibratedEye;
    right: CalibratedEye;
  }
> = {
  full: {
    src: "/images/void-cat-hero.webp",
    vbW: 680,
    vbH: 825,
    left: { cx: 164.4, cy: 293.8, clipRx: 36, clipRy: 37, tiltDeg: -10, maxRx: 14, maxRy: 13 },
    right: { cx: 344.0, cy: 326.9, clipRx: 49, clipRy: 36, tiltDeg: 10, maxRx: 18, maxRy: 13 },
  },
  peek: {
    src: "/images/void-cat-peek.webp",
    vbW: 540,
    vbH: 448,
    left: { cx: 164.4, cy: 293.8, clipRx: 36, clipRy: 37, tiltDeg: -10, maxRx: 14, maxRy: 13 },
    right: { cx: 344.0, cy: 326.9, clipRx: 49, clipRy: 36, tiltDeg: 10, maxRx: 18, maxRy: 13 },
  },
};

const VOID_SHARDS = [
  { id: 0, dx: -38, dy: -46, size: 8 },
  { id: 1, dx: 42, dy: -40, size: 7 },
  { id: 2, dx: -52, dy: -6, size: 6 },
  { id: 3, dx: 54, dy: 4, size: 6 },
  { id: 4, dx: 6, dy: -58, size: 9 },
];

export default function BlackCatMascot({
  variant,
  className = "",
  interactive = true,
}: BlackCatMascotProps) {
  const prefersReducedMotion = useReducedMotion();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const leftPupilRef = useRef<SVGGElement | null>(null);
  const rightPupilRef = useRef<SVGGElement | null>(null);
  const blinkTimerRef = useRef<number | null>(null);
  const burstTimerRef = useRef<number | null>(null);
  const [reactTick, setReactTick] = useState(0);
  const [isBlinking, setIsBlinking] = useState(false);
  const [showBurst, setShowBurst] = useState(false);

  // Subtle spring body lean toward cursor on desktop hero
  const leanXRaw = useMotionValue(0);
  const leanYRaw = useMotionValue(0);
  const leanX = useSpring(leanXRaw, { stiffness: 160, damping: 22 });
  const leanY = useSpring(leanYRaw, { stiffness: 160, damping: 22 });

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
      leanXRaw.set(0);
      leanYRaw.set(0);
    };

    if (prefersReducedMotion) {
      resetPupils();
      return;
    }

    const spec = CALIBRATED_SPECS[variant];
    let rafId = 0;
    let pointerX = 0;
    let pointerY = 0;
    let hasPointer = false;

    const applyPupilTransforms = () => {
      rafId = 0;
      if (!hasPointer || !svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const scaleX = rect.width / spec.vbW;
      const scaleY = rect.height / spec.vbH;

      const leftScreenX = rect.left + spec.left.cx * scaleX;
      const leftScreenY = rect.top + spec.left.cy * scaleY;
      const rightScreenX = rect.left + spec.right.cx * scaleX;
      const rightScreenY = rect.top + spec.right.cy * scaleY;

      const leftOffset = computePupilOffset(
        pointerX,
        pointerY,
        leftScreenX,
        leftScreenY,
        spec.left.maxRx,
        spec.left.maxRy,
        240
      );
      const rightOffset = computePupilOffset(
        pointerX,
        pointerY,
        rightScreenX,
        rightScreenY,
        spec.right.maxRx,
        spec.right.maxRy,
        240
      );

      if (leftPupilRef.current) {
        leftPupilRef.current.style.transform = `translate(${leftOffset.x}px, ${leftOffset.y}px)`;
      }
      if (rightPupilRef.current) {
        rightPupilRef.current.style.transform = `translate(${rightOffset.x}px, ${rightOffset.y}px)`;
      }

      if (variant === "full") {
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const normX = Math.max(-1, Math.min(1, (pointerX - cx) / 500));
        const normY = Math.max(-1, Math.min(1, (pointerY - cy) / 500));
        leanXRaw.set(normX * 5);
        leanYRaw.set(normY * 4);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      hasPointer = true;
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyPupilTransforms);
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [variant, prefersReducedMotion, leanXRaw, leanYRaw]);

  const handleCatTap = () => {
    if (!interactive || prefersReducedMotion || variant === "mark") return;
    if (blinkTimerRef.current) window.clearTimeout(blinkTimerRef.current);
    if (burstTimerRef.current) window.clearTimeout(burstTimerRef.current);

    setReactTick((n) => n + 1);
    setIsBlinking(true);
    setShowBurst(true);

    blinkTimerRef.current = window.setTimeout(() => {
      setIsBlinking(false);
    }, 185);
    burstTimerRef.current = window.setTimeout(() => {
      setShowBurst(false);
    }, 460);
  };

  if (variant === "mark") {
    return (
      <svg
        viewBox="0 0 64 64"
        width="30"
        height="30"
        aria-hidden="true"
        className={className}
      >
        <path
          d="M13 15 L24 22 L30 19 L34 22 L49 11 L52 30 L56 34 L50 40 C49 50 41 55 31 55 C21 55 13 49 12 39 L8 35 L13 31 Z"
          fill="#12101B"
          stroke="#B469FF"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <polygon points="17,20 22,25 16,28" fill="#B469FF" />
        <polygon points="46,18 41,24 47,27" fill="#B469FF" />
        <ellipse cx="24" cy="36" rx="5.4" ry="4.7" transform="rotate(-8 24 36)" fill="#F4F3F7" />
        <ellipse cx="40" cy="35" rx="5.4" ry="4.7" transform="rotate(6 40 35)" fill="#F4F3F7" />
        <ellipse cx="24.4" cy="36" rx="2.1" ry="3.5" fill="#0B0A0F" />
        <ellipse cx="40.4" cy="35" rx="2.1" ry="3.5" fill="#0B0A0F" />
        <circle cx="25.3" cy="34.5" r="1.1" fill="#B469FF" />
        <circle cx="41.3" cy="33.5" r="1.1" fill="#B469FF" />
        <polygon points="32,42 34.5,44.5 32,46.2 29.5,44.5" fill="#B469FF" />
      </svg>
    );
  }

  const spec = CALIBRATED_SPECS[variant];
  const clipLeftId = `void-cat-eye-l-${variant}`;
  const clipRightId = `void-cat-eye-r-${variant}`;

  const renderVoidEyeLayer = () => (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${spec.vbW} ${spec.vbH}`}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
    >
      <defs>
        <clipPath id={clipLeftId}>
          <ellipse
            cx={spec.left.cx}
            cy={spec.left.cy}
            rx={spec.left.clipRx}
            ry={spec.left.clipRy}
            transform={`rotate(${spec.left.tiltDeg} ${spec.left.cx} ${spec.left.cy})`}
          />
        </clipPath>
        <clipPath id={clipRightId}>
          <ellipse
            cx={spec.right.cx}
            cy={spec.right.cy}
            rx={spec.right.clipRx}
            ry={spec.right.clipRy}
            transform={`rotate(${spec.right.tiltDeg} ${spec.right.cx} ${spec.right.cy})`}
          />
        </clipPath>
        <radialGradient id={`iris-grad-${variant}`} cx="50%" cy="42%" r="58%">
          <stop offset="0%" stopColor="#D6A6FF" />
          <stop offset="52%" stopColor="#9B4DFF" />
          <stop offset="100%" stopColor="#4A178C" />
        </radialGradient>
      </defs>

      {/* Left cosmic void eye pupil tracking */}
      <g clipPath={`url(#${clipLeftId})`}>
        <g ref={leftPupilRef} data-pupil="left" style={{ willChange: "transform" }}>
          <ellipse
            cx={spec.left.cx}
            cy={spec.left.cy}
            rx="21"
            ry="24"
            fill={`url(#iris-grad-${variant})`}
          />
          <ellipse cx={spec.left.cx} cy={spec.left.cy} rx="8.5" ry="18.5" fill="#09080E" />
          <circle cx={spec.left.cx - 8} cy={spec.left.cy - 9} r="5.5" fill="#F8F7FC" />
          <circle cx={spec.left.cx + 7} cy={spec.left.cy + 10} r="2.8" fill="#E3C4FF" />
        </g>
        {isBlinking && (
          <g>
            <rect
              x={spec.left.cx - 46}
              y={spec.left.cy - 44}
              width="92"
              height="88"
              fill="#191625"
            />
            <path
              d={`M ${spec.left.cx - 28} ${spec.left.cy + 6} Q ${spec.left.cx} ${spec.left.cy - 14} ${spec.left.cx + 28} ${spec.left.cy + 4}`}
              fill="none"
              stroke="#B469FF"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </g>
        )}
      </g>

      {/* Right cosmic void eye pupil tracking */}
      <g clipPath={`url(#${clipRightId})`}>
        <g ref={rightPupilRef} data-pupil="right" style={{ willChange: "transform" }}>
          <ellipse
            cx={spec.right.cx}
            cy={spec.right.cy}
            rx="23.5"
            ry="24"
            fill={`url(#iris-grad-${variant})`}
          />
          <ellipse cx={spec.right.cx} cy={spec.right.cy} rx="9.5" ry="18.5" fill="#09080E" />
          <circle cx={spec.right.cx - 9} cy={spec.right.cy - 9} r="5.8" fill="#F8F7FC" />
          <circle cx={spec.right.cx + 8} cy={spec.right.cy + 10} r="3" fill="#E3C4FF" />
        </g>
        {isBlinking && (
          <g>
            <rect
              x={spec.right.cx - 56}
              y={spec.right.cy - 44}
              width="112"
              height="88"
              fill="#191625"
            />
            <path
              d={`M ${spec.right.cx - 34} ${spec.right.cy + 4} Q ${spec.right.cx} ${spec.right.cy - 14} ${spec.right.cx + 34} ${spec.right.cy + 6}`}
              fill="none"
              stroke="#B469FF"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </g>
        )}
      </g>

      {/* Matching fuzzy void paws gripping the divider ledge on peek variant */}
      {variant === "peek" && (
        <g>
          <path
            d="M 88 448 C 86 418 106 400 132 402 C 156 404 170 422 170 448 Z"
            fill="#171422"
            stroke="#09080E"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <path
            d="M 116 420 L 116 444 M 138 418 L 138 444"
            stroke="#362C4E"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path
            d="M 326 448 C 326 422 340 404 364 402 C 390 400 410 418 408 448 Z"
            fill="#171422"
            stroke="#09080E"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <path
            d="M 358 418 L 358 444 M 380 420 L 380 444"
            stroke="#362C4E"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );

  const stageContent = (
    <motion.div
      key={`void-cat-body-${reactTick}`}
      style={variant === "full" && !prefersReducedMotion ? { x: leanX, y: leanY } : undefined}
      initial={false}
      animate={
        reactTick > 0 && !prefersReducedMotion
          ? { y: [0, -10, 0], rotate: [0, -3.5, 2.5, 0] }
          : { y: 0, rotate: 0 }
      }
      whileHover={prefersReducedMotion ? undefined : { scale: 1.03, rotate: variant === "full" ? -1.5 : 0 }}
      transition={{ type: "spring", stiffness: 320, damping: 20 }}
      className="relative w-full"
    >
      <img
        src={spec.src}
        alt=""
        aria-hidden="true"
        loading={variant === "full" ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={variant === "full" ? "high" : "auto"}
        className="w-full h-auto block select-none pointer-events-none"
      />
      {renderVoidEyeLayer()}

      {/* Micro void-diamond burst on tap/click (transform+opacity only, zero sparkle emoji) */}
      <AnimatePresence>
        {showBurst && !prefersReducedMotion && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[28%] -translate-x-1/2 -translate-y-1/2"
          >
            {VOID_SHARDS.map((shard) => (
              <motion.span
                key={`${reactTick}-${shard.id}`}
                initial={{ opacity: 1, x: 0, y: 0, scale: 0.4, rotate: 45 }}
                animate={{ opacity: 0, x: shard.dx, y: shard.dy, scale: 1.15, rotate: 135 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.42, ease: "easeOut" }}
                style={{ width: shard.size, height: shard.size }}
                className="absolute block bg-[#B469FF]"
              />
            ))}
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );

  if (!interactive) {
    return <div className={`relative ${className}`}>{stageContent}</div>;
  }

  return (
    <motion.button
      type="button"
      onClick={handleCatTap}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
      aria-label={
        variant === "full"
          ? "Maskot kucing hitam void 2D interaktif. Klik untuk melihat reaksinya."
          : "Maskot kucing hitam void mengintip. Klik untuk melihat reaksinya."
      }
      className={`group relative block bg-transparent border-0 p-0 cursor-pointer focus-visible:rounded-2xl ${className}`}
    >
      {stageContent}
    </motion.button>
  );
}
