"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { computePupilOffset } from "@/lib/catEyeMath";

export interface BlackCatMascotProps {
  variant: "full" | "peek" | "mark";
  className?: string;
  interactive?: boolean;
}

interface EyeSpec {
  cx: number;
  cy: number;
  maxRx: number;
  maxRy: number;
}

const EYE_SPECS: Record<"full" | "peek", { vbW: number; vbH: number; left: EyeSpec; right: EyeSpec }> = {
  full: {
    vbW: 220,
    vbH: 230,
    left: { cx: 88, cy: 96, maxRx: 5.2, maxRy: 3.6 },
    right: { cx: 132, cy: 96, maxRx: 5.2, maxRy: 3.6 },
  },
  peek: {
    vbW: 180,
    vbH: 96,
    left: { cx: 68, cy: 56, maxRx: 4.8, maxRy: 3.2 },
    right: { cx: 112, cy: 56, maxRx: 4.8, maxRy: 3.2 },
  },
};

export default function BlackCatMascot({
  variant,
  className = "",
  interactive = true,
}: BlackCatMascotProps) {
  const prefersReducedMotion = useReducedMotion();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const leftPupilRef = useRef<SVGGElement | null>(null);
  const rightPupilRef = useRef<SVGGElement | null>(null);
  const [reactTick, setReactTick] = useState(0);
  const [isBlinking, setIsBlinking] = useState(false);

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
        210
      );
      const rightOffset = computePupilOffset(
        pointerX,
        pointerY,
        rightScreenX,
        rightScreenY,
        spec.right.maxRx,
        spec.right.maxRy,
        210
      );

      if (leftPupilRef.current) {
        leftPupilRef.current.style.transform = `translate(${leftOffset.x}px, ${leftOffset.y}px)`;
      }
      if (rightPupilRef.current) {
        rightPupilRef.current.style.transform = `translate(${rightOffset.x}px, ${rightOffset.y}px)`;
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
  }, [variant, prefersReducedMotion]);

  const handleCatTap = () => {
    if (!interactive || prefersReducedMotion || variant === "mark") return;
    setReactTick((n) => n + 1);
    setIsBlinking(true);
    window.setTimeout(() => setIsBlinking(false), 170);
  };

  if (variant === "mark") {
    return (
      <svg
        viewBox="0 0 40 40"
        width="30"
        height="30"
        aria-hidden="true"
        className={className}
      >
        <path
          d="M9 8 L16 15 L24 15 L31 8 L33 24 C33 31 27.5 35 20 35 C12.5 35 7 31 7 24 Z"
          fill="#171522"
          stroke="#F4F3F7"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <polygon points="11.5,13 14.5,16 11,18" fill="#B469FF" />
        <polygon points="28.5,13 25.5,16 29,18" fill="#B469FF" />
        <circle cx="15.5" cy="23.5" r="3" fill="#F4F3F7" />
        <circle cx="24.5" cy="23.5" r="3" fill="#F4F3F7" />
        <ellipse cx="15.5" cy="23.5" rx="1.2" ry="2.2" fill="#0B0A0F" />
        <ellipse cx="24.5" cy="23.5" rx="1.2" ry="2.2" fill="#0B0A0F" />
        <path
          d="M18.6 28.5 L20 29.8 L21.4 28.5"
          fill="none"
          stroke="#B469FF"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (variant === "peek") {
    const peekSvg = (
      <svg
        ref={svgRef}
        viewBox="0 0 180 96"
        aria-hidden="true"
        className="w-full h-auto block select-none"
      >
        {/* Head peeking over section divider */}
        <motion.g
          key={`peek-head-${reactTick}`}
          initial={false}
          animate={
            reactTick > 0 && !prefersReducedMotion
              ? { y: [0, -3, 0], rotate: [0, -1.5, 1.5, 0] }
              : { y: 0, rotate: 0 }
          }
          transition={{ duration: 0.34, ease: "easeOut" }}
          style={{ transformOrigin: "90px 80px" }}
        >
          <path
            d="M42 16 L64 34 L116 34 L138 16 L142 66 C142 84 128 92 90 92 C52 92 38 84 38 66 Z"
            fill="#171522"
            stroke="#F4F3F7"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <polygon points="49,26 60,36 47,42" fill="#B469FF" />
          <polygon points="131,26 120,36 133,42" fill="#B469FF" />

          {/* Whiskers */}
          <path d="M22 60 L37 62 M24 68 L37 67" stroke="#A9A5B8" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M158 60 L143 62 M156 68 L143 67" stroke="#A9A5B8" strokeWidth="1.8" strokeLinecap="round" />

          {/* Eyes */}
          <ellipse cx="68" cy="56" rx="13" ry="11.5" fill="#F4F3F7" />
          <ellipse cx="112" cy="56" rx="13" ry="11.5" fill="#F4F3F7" />

          <g ref={leftPupilRef} data-pupil="left" style={{ willChange: "transform" }}>
            <ellipse cx="68" cy="56" rx="4.4" ry="7.4" fill="#0B0A0F" />
            <circle cx="69.6" cy="53" r="1.8" fill="#B469FF" />
          </g>
          <g ref={rightPupilRef} data-pupil="right" style={{ willChange: "transform" }}>
            <ellipse cx="112" cy="56" rx="4.4" ry="7.4" fill="#0B0A0F" />
            <circle cx="113.6" cy="53" r="1.8" fill="#B469FF" />
          </g>

          {/* Blink lids */}
          {isBlinking && (
            <>
              <ellipse cx="68" cy="56" rx="13.5" ry="12" fill="#171522" />
              <ellipse cx="112" cy="56" rx="13.5" ry="12" fill="#171522" />
              <path d="M56 56 Q68 62 80 56" fill="none" stroke="#F4F3F7" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M100 56 Q112 62 124 56" fill="none" stroke="#F4F3F7" strokeWidth="2.4" strokeLinecap="round" />
            </>
          )}

          {/* Nose */}
          <polygon points="90,68 95,73 90,76 85,73" fill="#B469FF" />
        </motion.g>

        {/* Two small paws gripping the divider line */}
        <path
          d="M28 94 C28 83 36 78 46 78 C55 78 60 84 60 94 Z"
          fill="#171522"
          stroke="#F4F3F7"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <line x1="40" y1="84" x2="40" y2="93" stroke="#A9A5B8" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="48" y1="84" x2="48" y2="93" stroke="#A9A5B8" strokeWidth="1.6" strokeLinecap="round" />

        <path
          d="M120 94 C120 84 125 78 134 78 C144 78 152 83 152 94 Z"
          fill="#171522"
          stroke="#F4F3F7"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <line x1="132" y1="84" x2="132" y2="93" stroke="#A9A5B8" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="140" y1="84" x2="140" y2="93" stroke="#A9A5B8" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );

    if (!interactive) {
      return <div className={className}>{peekSvg}</div>;
    }

    return (
      <button
        type="button"
        onClick={handleCatTap}
        aria-label="Maskot kucing hitam mengintip. Klik untuk melihat reaksinya."
        className={`block bg-transparent border-0 p-0 cursor-pointer focus-visible:rounded-xl ${className}`}
      >
        {peekSvg}
      </button>
    );
  }

  // variant === "full" (Hero Mascot)
  return (
    <motion.button
      type="button"
      onClick={handleCatTap}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
      aria-label="Maskot Kucing Hitam 2D interaktif. Klik untuk melihat reaksinya."
      className={`group relative block bg-transparent border-0 p-0 focus-visible:rounded-2xl ${
        interactive ? "cursor-pointer" : ""
      } ${className}`}
    >
      <svg
        ref={svgRef}
        viewBox="0 0 220 230"
        className="w-full h-auto block select-none"
        aria-hidden="true"
      >
        {/* Curled tail behind right hip */}
        <motion.path
          key={`tail-${reactTick}`}
          d="M158 194 C186 194 202 175 198 150 C195 133 182 126 174 134 C168 140 172 152 181 153"
          fill="none"
          stroke="#F4F3F7"
          strokeWidth="12"
          strokeLinecap="round"
          initial={false}
          animate={
            reactTick > 0 && !prefersReducedMotion
              ? { rotate: [0, 8, -5, 0] }
              : { rotate: 0 }
          }
          transition={{ duration: 0.42, ease: "easeOut" }}
          style={{ transformOrigin: "158px 194px" }}
        />
        <motion.path
          key={`tail-inner-${reactTick}`}
          d="M158 194 C186 194 202 175 198 150 C195 133 182 126 174 134 C168 140 172 152 181 153"
          fill="none"
          stroke="#171522"
          strokeWidth="6.5"
          strokeLinecap="round"
          initial={false}
          animate={
            reactTick > 0 && !prefersReducedMotion
              ? { rotate: [0, 8, -5, 0] }
              : { rotate: 0 }
          }
          transition={{ duration: 0.42, ease: "easeOut" }}
          style={{ transformOrigin: "158px 194px" }}
        />

        {/* Seated body */}
        <path
          d="M66 138 C58 164 56 194 64 208 L156 208 C164 194 162 164 154 138 Z"
          fill="#171522"
          stroke="#F4F3F7"
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {/* Subtle geometric collar + Ungu Kristal diamond charm (original Yve color nod) */}
        <path
          d="M78 144 Q110 156 142 144"
          fill="none"
          stroke="#F4F3F7"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <polygon
          points="110,150 118,162 110,174 102,162"
          fill="#B469FF"
          stroke="#0B0A0F"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Front paws neatly seated */}
        <path
          d="M78 208 C78 194 86 188 94 188 C102 188 106 195 106 208 Z"
          fill="#171522"
          stroke="#F4F3F7"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path
          d="M114 208 C114 195 118 188 126 188 C134 188 142 194 142 208 Z"
          fill="#171522"
          stroke="#F4F3F7"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <line x1="90" y1="196" x2="90" y2="207" stroke="#A9A5B8" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="130" y1="196" x2="130" y2="207" stroke="#A9A5B8" strokeWidth="1.6" strokeLinecap="round" />

        {/* Head & ears */}
        <motion.g
          key={`head-${reactTick}`}
          initial={false}
          animate={
            reactTick > 0 && !prefersReducedMotion
              ? { y: [0, -4, 0], rotate: [0, -2.5, 2, 0] }
              : { y: 0, rotate: 0 }
          }
          transition={{ duration: 0.36, ease: "easeOut" }}
          style={{ transformOrigin: "110px 128px" }}
        >
          {/* Head silhouette */}
          <path
            d="M54 32 L82 58 L138 58 L166 32 L170 96 C170 128 147 146 110 146 C73 146 50 128 50 96 Z"
            fill="#171522"
            stroke="#F4F3F7"
            strokeWidth="3"
            strokeLinejoin="round"
          />

          {/* Ungu Kristal inner ear triangles */}
          <polygon points="62,46 77,60 60,68" fill="#B469FF" />
          <polygon points="158,46 143,60 160,68" fill="#B469FF" />

          {/* Cheek whiskers */}
          <path d="M28 102 L48 105 M30 113 L48 112" stroke="#A9A5B8" strokeWidth="2" strokeLinecap="round" />
          <path d="M192 102 L172 105 M190 113 L172 112" stroke="#A9A5B8" strokeWidth="2" strokeLinecap="round" />

          {/* Crisp white eye sclera */}
          <ellipse cx="88" cy="96" rx="15" ry="13.5" fill="#F4F3F7" />
          <ellipse cx="132" cy="96" rx="15" ry="13.5" fill="#F4F3F7" />

          {/* Tracking pupils (moved via direct DOM rAF, zero React re-render) */}
          <g ref={leftPupilRef} data-pupil="left" style={{ willChange: "transform" }}>
            <ellipse cx="88" cy="96" rx="5.2" ry="8.8" fill="#0B0A0F" />
            <circle cx="90" cy="92.5" r="2.1" fill="#B469FF" />
          </g>
          <g ref={rightPupilRef} data-pupil="right" style={{ willChange: "transform" }}>
            <ellipse cx="132" cy="96" rx="5.2" ry="8.8" fill="#0B0A0F" />
            <circle cx="134" cy="92.5" r="2.1" fill="#B469FF" />
          </g>

          {/* Deliberate click/tap blink lids */}
          {isBlinking && (
            <>
              <ellipse cx="88" cy="96" rx="15.5" ry="14" fill="#171522" />
              <ellipse cx="132" cy="96" rx="15.5" ry="14" fill="#171522" />
              <path d="M74 96 Q88 103 102 96" fill="none" stroke="#F4F3F7" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M118 96 Q132 103 146 96" fill="none" stroke="#F4F3F7" strokeWidth="2.8" strokeLinecap="round" />
            </>
          )}

          {/* Nose & minimal cat mouth */}
          <polygon points="110,111 116,116 110,120 104,116" fill="#B469FF" />
          <path
            d="M101 124 Q106 128 110 123 Q114 128 119 124"
            fill="none"
            stroke="#F4F3F7"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.g>
      </svg>
    </motion.button>
  );
}
