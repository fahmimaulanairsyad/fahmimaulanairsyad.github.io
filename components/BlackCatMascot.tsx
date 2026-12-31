"use client";

import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { computePupilOffset } from "@/lib/catEyeMath";

export interface CatRigState {
  /** 0.0 = crouched/perched on photo box or Mari Terhubung, 1.0 = full stalking walk */
  walkBlend: number;
  /** Continuous walk phase in radians */
  stridePhase: number;
  /** True while actively stepping */
  isMoving: boolean;
  /** Extra body pitch angle in degrees */
  tiltDeg: number;
  /** Horizontal facing direction ("left" is native SVG facing) */
  facing: "left" | "right";
}

export interface CatRigHandle {
  applyRig: (state: CatRigState) => void;
}

export interface BlackCatMascotProps {
  variant: "full" | "mark";
  ariaLabel?: string;
  className?: string;
  interactive?: boolean;
}

interface EyeSpec {
  cx: number;
  cy: number;
  eyePath: string;
  browPath: string;
  blinkPath: string;
  slitHalfW: number;
  slitHalfH: number;
  glintDx: number;
  glintDy: number;
  glintR: number;
  maxRx: number;
  maxRy: number;
}

// Unified 260x196 viewBox for ALL poses (sitting, morphing, walking, climbing)
const FULL_EYES: { vbW: number; vbH: number; left: EyeSpec; right: EyeSpec } = {
  vbW: 260,
  vbH: 196,
  left: {
    cx: 45,
    cy: 85,
    eyePath: "M 35 76.5 C 43 78.2 50.5 82.5 53.5 89.5 C 46.5 94.5 37.5 89.5 35 76.5 Z",
    browPath: "M 33.2 74.8 C 42.5 76.8 50.8 81.4 54.8 89",
    blinkPath: "M 35.8 81.5 Q 44.5 87 52.8 89",
    slitHalfW: 2.5,
    slitHalfH: 7.4,
    glintDx: -2.4,
    glintDy: -2.0,
    glintR: 1.7,
    maxRx: 6.2,
    maxRy: 3.4,
  },
  right: {
    cx: 76,
    cy: 83,
    eyePath: "M 63.5 88.5 C 69 79.5 79.5 74.8 90 74.2 C 87.5 88.8 73 94.5 63.5 88.5 Z",
    browPath: "M 62 87.8 C 68.5 77.6 80 72.8 92.2 72.2",
    blinkPath: "M 64.5 87.8 Q 76.5 84 89 78.8",
    slitHalfW: 2.9,
    slitHalfH: 8.2,
    glintDx: -2.8,
    glintDy: -2.2,
    glintR: 1.9,
    maxRx: 7.4,
    maxRy: 3.8,
  },
};

const VOID_SHARDS_BURST = [
  { id: 0, dx: -26, dy: -32, size: 5.5 },
  { id: 1, dx: 30, dy: -28, size: 5 },
  { id: 2, dx: -36, dy: -4, size: 4.5 },
  { id: 3, dx: 36, dy: 6, size: 4.5 },
  { id: 4, dx: 4, dy: -40, size: 6.5 },
];

/**
 * 6-frame airy, wispy, separated dark-violet void flame tendrils peeling organically off the cat's spine & rump:
 * 70% open air between thin curling tendrils so it reads unmistakably as void smoke/fire, NEVER a solid dorsal fin!
 */
function AiryBackVoidTendrils({ fillId }: { fillId: string }) {
  const durStyle = { "--vf-dur": "0.66s", "--vf-delay": "0s" } as CSSProperties;
  return (
    <g style={durStyle}>
      {/* Frame 0: 4 delicate separate thin wisps peeling back from neck, shoulder, mid-spine (with airy C-hook), and rump */}
      <g className="vf-f0">
        {/* Neck wisp */}
        <path fill={`url(#${fillId})`} d="M 92 78 C 95 66 105 62 111 55 C 107 65 104 71 102 77 Z" />
        {/* Upper shoulder slender curl */}
        <path fill={`url(#${fillId})`} d="M 118 72 C 125 56 140 48 158 49 C 166 50 173 45 178 41 C 170 50 162 54 152 54 C 162 56 168 62 164 68 C 161 72 155 72 151 69 C 158 68 160 63 156 59 C 150 55 138 59 130 71 Z" />
        {/* Rump trailing wispy smoke ribbon */}
        <path fill={`url(#${fillId})`} d="M 164 78 C 176 70 192 70 202 78 C 195 82 187 81 180 78 C 188 76 194 76 195 74 C 190 71 178 74 171 82 Z" />
      </g>

      {/* Frame 1: Tendrils stretch slightly rearward, neck wisp curls taller, rump wisp forks thinly */}
      <g className="vf-f1">
        <path fill={`url(#${fillId})`} d="M 92 78 C 94 64 103 58 108 50 C 106 61 104 69 102 77 Z" />
        <path fill={`url(#${fillId})`} d="M 119 72 C 128 54 145 45 164 47 C 173 48 180 43 185 40 C 176 49 167 53 157 53 C 167 56 173 62 168 69 C 164 73 157 72 154 69 C 161 68 163 63 159 59 C 153 55 141 59 131 71 Z" />
        <path fill={`url(#${fillId})`} d="M 165 78 C 178 68 195 69 205 79 C 197 83 188 81 182 78 C 190 77 196 77 197 75 C 192 72 180 74 172 82 Z" />
      </g>

      {/* Frame 2: Upper C-hook opens wider & pinches off a tiny drifting shadow curl */}
      <g className="vf-f2">
        <path fill={`url(#${fillId})`} d="M 92 78 C 96 65 107 60 114 52 C 109 63 105 70 102 77 Z" />
        <path fill={`url(#${fillId})`} d="M 120 72 C 130 53 149 46 168 50 C 160 54 152 54 146 56 C 158 56 169 61 167 69 C 164 74 156 73 153 69 C 160 68 161 63 156 60 C 149 56 138 60 131 71 Z" />
        <path fill={`url(#${fillId})`} d="M 176 45 C 181 42 187 43 190 47 C 185 48 180 48 176 45 Z" opacity="0.82" />
        <path fill={`url(#${fillId})`} d="M 166 79 C 179 70 196 72 204 82 C 196 84 187 82 181 79 C 189 78 195 79 196 77 C 191 74 180 76 173 83 Z" />
      </g>

      {/* Frame 3: Mid-back wave arcs sharply upward while pinched tip fades high */}
      <g className="vf-f3">
        <path fill={`url(#${fillId})`} d="M 92 78 C 95 62 104 56 112 49 C 108 60 105 69 102 77 Z" />
        <path fill={`url(#${fillId})`} d="M 118 72 C 127 52 146 44 166 49 C 174 51 180 50 186 48 C 175 54 165 56 155 55 C 165 59 170 65 165 71 C 161 74 155 73 152 70 C 159 69 160 64 156 61 C 149 57 138 60 130 71 Z" />
        <path fill={`url(#${fillId})`} d="M 164 78 C 177 71 193 74 200 84 C 192 85 184 82 179 79 C 187 79 192 80 193 78 C 188 75 178 76 171 83 Z" />
      </g>

      {/* Frame 4: Rear ribbon curls back into crisp hook, shoulder tendril lengthens */}
      <g className="vf-f4">
        <path fill={`url(#${fillId})`} d="M 92 78 C 94 65 104 60 110 53 C 106 63 104 70 102 77 Z" />
        <path fill={`url(#${fillId})`} d="M 117 72 C 125 55 142 46 161 47 C 170 47 177 42 183 38 C 174 47 166 52 156 53 C 166 55 172 61 168 68 C 164 72 156 72 153 69 C 160 68 162 63 158 59 C 151 55 139 58 130 71 Z" />
        <path fill={`url(#${fillId})`} d="M 164 78 C 177 69 193 70 203 79 C 195 83 187 81 180 78 C 188 77 195 77 196 75 C 190 72 179 74 171 82 Z" />
      </g>

      {/* Frame 5: Seamless transition back into Frame 0 */}
      <g className="vf-f5">
        <path fill={`url(#${fillId})`} d="M 92 78 C 95 66 105 61 111 54 C 107 64 104 71 102 77 Z" />
        <path fill={`url(#${fillId})`} d="M 118 72 C 126 56 141 47 159 48 C 168 49 175 44 180 40 C 172 49 164 53 154 54 C 164 56 170 62 166 68 C 162 72 155 72 152 69 C 159 68 161 63 157 59 C 150 55 138 59 130 71 Z" />
        <path fill={`url(#${fillId})`} d="M 164 78 C 176 70 192 70 202 78 C 195 82 187 81 180 78 C 188 76 194 76 195 74 C 190 71 178 74 171 82 Z" />
      </g>
    </g>
  );
}

/**
 * 6-frame airy thin smoke-flame curl peeling off the outer arc of the tail (thin open loop, zero thick fin!).
 */
function AiryTailVoidLoop({ fillId }: { fillId: string }) {
  const durStyle = { "--vf-dur": "0.72s", "--vf-delay": "-0.2s" } as CSSProperties;
  return (
    <g style={durStyle}>
      <g className="vf-f0">
        <path fill={`url(#${fillId})`} d="M 212 118 C 228 110 241 119 240 135 C 239 148 228 156 218 159 L 217 153 C 226 150 233 143 233 134 C 233 123 224 119 213 124 Z" />
      </g>
      <g className="vf-f1">
        <path fill={`url(#${fillId})`} d="M 211 116 C 229 107 244 116 243 133 C 242 147 230 156 219 159 L 218 153 C 228 149 235 142 235 132 C 235 121 225 117 213 122 Z" />
      </g>
      <g className="vf-f2">
        <path fill={`url(#${fillId})`} d="M 212 117 C 229 110 243 121 242 138 C 240 151 228 159 217 161 L 217 155 C 226 152 234 145 234 136 C 234 125 225 120 213 124 Z" />
      </g>
      <g className="vf-f3">
        <path fill={`url(#${fillId})`} d="M 211 119 C 227 113 240 123 239 139 C 238 151 227 159 216 161 L 216 155 C 225 152 232 146 232 137 C 232 127 224 122 213 125 Z" />
      </g>
      <g className="vf-f4">
        <path fill={`url(#${fillId})`} d="M 211 116 C 230 108 243 118 242 134 C 241 148 229 157 218 160 L 218 154 C 227 150 234 143 234 133 C 234 122 225 118 213 123 Z" />
      </g>
      <g className="vf-f5">
        <path fill={`url(#${fillId})`} d="M 212 117 C 228 110 242 119 241 135 C 240 148 229 157 218 159 L 217 153 C 226 150 233 143 233 134 C 233 123 224 119 213 124 Z" />
      </g>
    </g>
  );
}

/**
 * 6-frame delicate wispy curl peeling off the outward-angled cat ear tips
 */
function AiryEarVoidWisps({ fillId }: { fillId: string }) {
  const durStyle = { "--vf-dur": "0.66s", "--vf-delay": "-0.31s" } as CSSProperties;
  return (
    <g style={durStyle}>
      <g className="vf-f0">
        <path fill={`url(#${fillId})`} d="M 33 42 C 29 33 36 27 43 30 C 37 33 36 38 39 43 Z M 94 38 C 98 29 106 27 110 33 C 104 34 101 39 99 44 Z" />
      </g>
      <g className="vf-f1">
        <path fill={`url(#${fillId})`} d="M 33 42 C 27 31 35 24 43 27 C 37 31 36 37 38 43 Z M 94 38 C 99 27 108 24 113 31 C 106 33 102 38 99 44 Z" />
      </g>
      <g className="vf-f2">
        <path fill={`url(#${fillId})`} d="M 33 42 C 30 32 38 26 46 29 C 39 32 37 38 39 43 Z M 94 38 C 97 29 105 26 109 32 C 103 34 100 39 99 44 Z" />
      </g>
      <g className="vf-f3">
        <path fill={`url(#${fillId})`} d="M 33 42 C 31 34 39 28 45 31 C 38 34 37 39 39 43 Z M 94 38 C 98 30 107 27 111 33 C 104 35 101 39 99 44 Z" />
      </g>
      <g className="vf-f4">
        <path fill={`url(#${fillId})`} d="M 33 42 C 28 32 36 25 44 28 C 37 32 36 38 38 43 Z M 94 38 C 100 28 109 25 112 32 C 105 34 101 38 99 44 Z" />
      </g>
      <g className="vf-f5">
        <path fill={`url(#${fillId})`} d="M 33 42 C 29 33 37 26 44 29 C 37 33 36 38 39 43 Z M 94 38 C 98 29 106 27 110 33 C 104 34 101 39 99 44 Z" />
      </g>
    </g>
  );
}

const BlackCatMascot = forwardRef<CatRigHandle, BlackCatMascotProps>(function BlackCatMascot(
  { variant, ariaLabel, className = "", interactive = true },
  ref
) {
  const uid = useId().replace(/:/g, "");
  const prefersReducedMotion = useReducedMotion();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const flipWrapRef = useRef<HTMLDivElement | null>(null);
  const rootPoseRef = useRef<SVGGElement | null>(null);
  const bodyRigRef = useRef<SVGGElement | null>(null);
  const tailRigRef = useRef<SVGGElement | null>(null);
  const frontNearLegRef = useRef<SVGGElement | null>(null);
  const frontFarLegRef = useRef<SVGGElement | null>(null);
  const backNearLegRef = useRef<SVGGElement | null>(null);
  const backFarLegRef = useRef<SVGGElement | null>(null);
  const headRigRef = useRef<SVGGElement | null>(null);
  const headGazeRef = useRef<SVGGElement | null>(null);
  const leftPupilRef = useRef<SVGGElement | null>(null);
  const rightPupilRef = useRef<SVGGElement | null>(null);
  const facingRef = useRef<"left" | "right">("left");
  const blinkTimerRef = useRef<number | null>(null);
  const burstTimerRef = useRef<number | null>(null);
  const [reactTick, setReactTick] = useState(0);
  const [isBlinking, setIsBlinking] = useState(false);
  const [showBurst, setShowBurst] = useState(false);

  // Direct 60fps skeletal morphing API (zero React re-renders during scroll/walk!)
  const applyRig = (state: CatRigState) => {
    const wb = Math.min(1, Math.max(0, state.walkBlend));
    const crouch = 1 - wb;
    const strideAmp = wb * (state.isMoving ? 1 : 0);
    const sp = state.stridePhase;
    facingRef.current = state.facing;

    if (flipWrapRef.current) {
      flipWrapRef.current.style.transform = state.facing === "right" ? "scaleX(-1)" : "scaleX(1)";
    }

    // Whole-body smooth pitch & natural feline walk bob
    const walkBob = strideAmp > 0 ? -Math.abs(Math.sin(sp)) * 4.2 * strideAmp : 0;
    if (rootPoseRef.current) {
      rootPoseRef.current.setAttribute(
        "transform",
        `translate(0, ${walkBob.toFixed(2)}) rotate(${state.tiltDeg.toFixed(2)} 130 112)`
      );
    }

    // Arched torso lowers smoothly when crouching onto Hero photo box / Mari Terhubung
    const torsoY = crouch * 14;
    const torsoRot = crouch * 3.5;
    if (bodyRigRef.current) {
      bodyRigRef.current.setAttribute(
        "transform",
        `translate(0, ${torsoY.toFixed(2)}) rotate(${torsoRot.toFixed(2)} 128 104)`
      );
    }

    // Tail curves gracefully up/back above the card corner when crouched, uncoils into low sweeping S-tail when prowling!
    const tailAngle = -36 * crouch + Math.sin(sp * 0.5) * 9 * strideAmp;
    const tailShiftY = crouch * 8;
    if (tailRigRef.current) {
      tailRigRef.current.setAttribute(
        "transform",
        `translate(0, ${tailShiftY.toFixed(2)}) rotate(${tailAngle.toFixed(2)} 180 100)`
      );
    }

    // Ball-jointed front legs pivot cleanly inside chest (ZERO boxy corner at any angle!)
    const flSwing = Math.sin(sp) * 21 * strideAmp;
    const flLift = Math.max(0, Math.cos(sp)) * -5 * strideAmp;
    const flCrouchRot = crouch * -7;
    const flCrouchX = crouch * -2;
    const flCrouchY = crouch * 8;
    const flScaleY = 0.94 + wb * 0.06;
    if (frontNearLegRef.current) {
      frontNearLegRef.current.setAttribute(
        "transform",
        `translate(${flCrouchX.toFixed(2)}, ${(flCrouchY + flLift).toFixed(2)}) rotate(${(flSwing + flCrouchRot).toFixed(2)} 104 114) scale(1, ${flScaleY.toFixed(3)})`
      );
    }

    const frSwing = -Math.sin(sp) * 19 * strideAmp;
    const frLift = Math.max(0, -Math.cos(sp)) * -5 * strideAmp;
    const frCrouchRot = crouch * 5;
    const frCrouchY = crouch * 8;
    if (frontFarLegRef.current) {
      frontFarLegRef.current.setAttribute(
        "transform",
        `translate(0, ${(frCrouchY + frLift).toFixed(2)}) rotate(${(frSwing + frCrouchRot).toFixed(2)} 90 114) scale(1, ${(0.93 + wb * 0.07).toFixed(3)})`
      );
    }

    // Ball-jointed curved hind haunches + hocks pivot cleanly inside rump (ZERO boxy corner!)
    const blSwing = -Math.sin(sp) * 20 * strideAmp;
    const blLift = Math.max(0, -Math.cos(sp)) * -4.5 * strideAmp;
    const blCrouchRot = crouch * 11;
    const blCrouchX = crouch * -5;
    const blCrouchY = crouch * 11;
    const blScaleY = 0.90 + wb * 0.10;
    if (backNearLegRef.current) {
      backNearLegRef.current.setAttribute(
        "transform",
        `translate(${blCrouchX.toFixed(2)}, ${(blCrouchY + blLift).toFixed(2)}) rotate(${(blSwing + blCrouchRot).toFixed(2)} 170 110) scale(1, ${blScaleY.toFixed(3)})`
      );
    }

    const brSwing = Math.sin(sp) * 18 * strideAmp;
    const brLift = Math.max(0, Math.cos(sp)) * -4.5 * strideAmp;
    const brCrouchRot = crouch * 9;
    const brCrouchX = crouch * -3;
    const brCrouchY = crouch * 11;
    if (backFarLegRef.current) {
      backFarLegRef.current.setAttribute(
        "transform",
        `translate(${brCrouchX.toFixed(2)}, ${(brCrouchY + brLift).toFixed(2)}) rotate(${(brSwing + brCrouchRot).toFixed(2)} 154 110) scale(1, ${blScaleY.toFixed(3)})`
      );
    }

    // Head lowers smoothly into grounded crouch & tilts forward into feline prowl
    const headY = crouch * 12;
    const headRot = crouch * 4 - wb * 3;
    if (headRigRef.current) {
      headRigRef.current.setAttribute(
        "transform",
        `translate(0, ${headY.toFixed(2)}) rotate(${headRot.toFixed(2)} 66 86)`
      );
    }
  };

  useImperativeHandle(ref, () => ({ applyRig }));

  useEffect(() => {
    if (variant !== "full") return;
    applyRig({
      walkBlend: 0,
      stridePhase: 0,
      isMoving: false,
      tiltDeg: 0,
      facing: "left",
    });
  }, [variant]);

  useEffect(() => {
    return () => {
      if (blinkTimerRef.current) window.clearTimeout(blinkTimerRef.current);
      if (burstTimerRef.current) window.clearTimeout(burstTimerRef.current);
    };
  }, []);

  // Vivid 60fps cursor eye-tracking + subtle head micro-gaze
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

    const spec = FULL_EYES;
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
      const mirrored = facingRef.current === "right";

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
        const avgX = ((lOff.x + rOff.x) * 0.5 * dirSign * 0.44).toFixed(2);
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

  const renderDefs = (leftEye?: EyeSpec, rightEye?: EyeSpec) => (
    <defs>
      <radialGradient id={`voidCoat-${uid}`} cx="46%" cy="54%" r="74%">
        <stop offset="0%" stopColor="#1B0A47" />
        <stop offset="48%" stopColor="#0C0622" />
        <stop offset="84%" stopColor="#060411" />
        <stop offset="100%" stopColor="#04030A" />
      </radialGradient>
      {/* Airy wispy void-flame gradient: dark shadow root -> electric purple -> soft fading wisp tip */}
      <linearGradient id={`voidSmoke-${uid}`} x1="35%" y1="100%" x2="70%" y2="0%">
        <stop offset="0%" stopColor="#060312" />
        <stop offset="46%" stopColor="#1E0B4B" />
        <stop offset="82%" stopColor="#7C3AED" />
        <stop offset="100%" stopColor="#C084FC" stopOpacity="0.88" />
      </linearGradient>
      {/* Unified outer silhouette outline filter: draws crisp 1.5px violet outline strictly around the OUTER edge with ZERO internal joint seams! */}
      <filter id={`silhouetteOutline-${uid}`} x="-12%" y="-16%" width="124%" height="132%">
        <feMorphology in="SourceAlpha" operator="dilate" radius="1.45" result="expanded" />
        <feFlood floodColor="#8B5CF6" floodOpacity="0.92" result="outlineColor" />
        <feComposite in="outlineColor" in2="expanded" operator="in" result="crispOutline" />
        <feMerge>
          <feMergeNode in="crispOutline" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      {/* Luminous high-contrast crystal-violet predator iris */}
      <radialGradient id={`predatorIris-${uid}`} cx="50%" cy="54%" r="65%">
        <stop offset="0%" stopColor="#FAF5FF" />
        <stop offset="46%" stopColor="#D8B4FE" />
        <stop offset="82%" stopColor="#A855F7" />
        <stop offset="100%" stopColor="#581C87" />
      </radialGradient>
      <filter id={`eyeGlow-${uid}`} x="-35%" y="-35%" width="170%" height="170%">
        <feDropShadow dx="0" dy="0" stdDeviation="2.4" floodColor="#C084FC" floodOpacity="0.92" />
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

  const renderEyes = (left: EyeSpec, right: EyeSpec) => {
    if (isBlinking) {
      return (
        <g data-eyes-closed="true">
          <path d={left.blinkPath} fill="none" stroke="#C084FC" strokeWidth="2.6" strokeLinecap="round" />
          <path d={right.blinkPath} fill="none" stroke="#C084FC" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      );
    }

    return (
      <g>
        <path d={left.eyePath} fill={`url(#predatorIris-${uid})`} filter={`url(#eyeGlow-${uid})`} />
        <g clipPath={`url(#eyeClipL-${uid})`}>
          <g ref={leftPupilRef} data-pupil="left" style={{ willChange: "transform" }}>
            <path
              d={`M ${left.cx} ${left.cy - left.slitHalfH} Q ${left.cx + left.slitHalfW * 1.45} ${left.cy} ${left.cx} ${left.cy + left.slitHalfH} Q ${left.cx - left.slitHalfW * 1.45} ${left.cy} ${left.cx} ${left.cy - left.slitHalfH} Z`}
              fill="#05010D"
            />
            <circle cx={left.cx + left.glintDx} cy={left.cy + left.glintDy} r={left.glintR} fill="#FFFFFF" />
          </g>
        </g>
        <path d={left.browPath} fill="none" stroke="#030107" strokeWidth="2.5" strokeLinecap="round" />

        <path d={right.eyePath} fill={`url(#predatorIris-${uid})`} filter={`url(#eyeGlow-${uid})`} />
        <g clipPath={`url(#eyeClipR-${uid})`}>
          <g ref={rightPupilRef} data-pupil="right" style={{ willChange: "transform" }}>
            <path
              d={`M ${right.cx} ${right.cy - right.slitHalfH} Q ${right.cx + right.slitHalfW * 1.45} ${right.cy} ${right.cx} ${right.cy + right.slitHalfH} Q ${right.cx - right.slitHalfW * 1.45} ${right.cy} ${right.cx} ${right.cy - right.slitHalfH} Z`}
              fill="#05010D"
            />
            <circle cx={right.cx + right.glintDx} cy={right.cy + right.glintDy} r={right.glintR} fill="#FFFFFF" />
          </g>
        </g>
        <path d={right.browPath} fill="none" stroke="#030107" strokeWidth="2.7" strokeLinecap="round" />
      </g>
    );
  };

  // Navbar unmistakable feline shadow-void mark (outward-angled cat ears + whiskers + crisp violet outline!)
  if (variant === "mark") {
    return (
      <svg viewBox="0 0 64 64" width="30" height="30" aria-hidden="true" className={className}>
        {renderDefs()}
        <g transform="rotate(-2 32 34)">
          <path
            d="M14 29 C10 21 9 13 12 8 C18 11 23 15 26 20 C30 19 35 19 39 20 C42 15 48 10 54 8 C56 14 55 22 51 30 C54 37 52 45 46 50 C40 54 35 55 32 55 C28 55 22 53 17 49 C11 44 10 36 14 29 Z"
            fill={`url(#voidCoat-${uid})`}
            stroke="#8B5CF6"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M16 25 C14 20 14 15 15 13 C19 15 22 18 24 22 Z" fill="#6D28D9" opacity="0.65" />
          <path d="M49 25 C51 19 51 15 50 13 C46 15 43 18 41 22 Z" fill="#9333EA" opacity="0.72" />
          {/* Delicate cat whiskers */}
          <path d="M5 38 L13 39 M6 43 L14 42 M51 39 L59 38 M50 42 L58 43" stroke="#8B5CF6" strokeWidth="1.4" strokeLinecap="round" opacity="0.88" />
          <path d="M17 34 C21.8 35.2 26.2 37.4 28.4 41.2 C23.8 43.8 18.6 40.6 17 34 Z" fill={`url(#predatorIris-${uid})`} />
          <path d="M35.5 40.8 C39 36.2 44.8 33.8 50 33.5 C48.2 40.8 40.5 43.6 35.5 40.8 Z" fill={`url(#predatorIris-${uid})`} />
          <path d="M23 35.2 Q24.6 38 23 41 Q21.4 38 23 35.2 Z" fill="#05010D" />
          <path d="M43 34.6 Q44.8 37.8 43 41.2 Q41.2 37.8 43 34.6 Z" fill="#05010D" />
          <polygon points="32,43.5 34,45.2 32,46.4 30,45.2" fill="#C084FC" />
        </g>
      </svg>
    );
  }

  // Unified Articulated Feline Shadow-Void Cat (unmistakable cat anatomy + unified crisp violet outer outline + airy void smoke tendrils!)
  return (
    <motion.button
      type="button"
      onClick={handleCatTap}
      whileHover={prefersReducedMotion ? undefined : { y: -2 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
      transition={{ type: "spring", stiffness: 360, damping: 22 }}
      aria-label={ariaLabel || "Maskot kucing bayangan void. Klik untuk melihat reaksinya."}
      className={`relative block bg-transparent border-0 p-0 cursor-pointer focus-visible:rounded-2xl ${className}`}
    >
      <div
        ref={flipWrapRef}
        style={{
          transform: "scaleX(1)",
          transition: "transform 260ms cubic-bezier(0.22, 1, 0.36, 1)",
          willChange: "transform",
        }}
      >
        <svg
          ref={svgRef}
          viewBox="0 0 260 196"
          aria-hidden="true"
          className="w-full h-auto block select-none overflow-visible"
        >
          {renderDefs(FULL_EYES.left, FULL_EYES.right)}

          {/* Unified outer violet silhouette filter wraps the ENTIRE cat seamlessly with ZERO internal joint seams! */}
          <g ref={rootPoseRef} filter={`url(#silhouetteOutline-${uid})`}>
            {/* FAR HIND LEG (rounded hip bulb inside rump -> curved hock -> slender ankle -> rounded paw) */}
            <g ref={backFarLegRef}>
              <path
                d="M 140 108 C 140 94 166 94 168 112 C 170 128 164 142 158 152 C 154 162 148 176 142 179 L 130 179 C 122 179 122 172 130 168 C 138 164 144 152 140 144 C 132 134 132 118 140 108 Z"
                fill="#110A29"
              />
            </g>

            {/* FAR FRONT LEG (rounded shoulder bulb inside chest -> slender curved foreleg -> rounded paw) */}
            <g ref={frontFarLegRef}>
              <path
                d="M 78 112 C 78 96 102 96 102 114 C 101 132 96 150 93 166 C 91 174 88 179 82 179 L 72 179 C 64 179 65 171 72 167 C 76 150 77 130 78 112 Z"
                fill="#110A29"
              />
            </g>

            {/* SWEEPING SLEEK CAT TAIL + AIRY PEELING VOID SMOKE CURL */}
            <g ref={tailRigRef}>
              <AiryTailVoidLoop fillId={`voidSmoke-${uid}`} />
              <path
                d="M 176 96 C 212 102 232 132 222 164 C 213 184 185 190 168 182 C 159 178 162 167 174 169 C 190 171 202 161 205 144 C 207 123 193 113 173 110 Z"
                fill={`url(#voidCoat-${uid})`}
              />
              <path
                d="M 196 111 C 210 123 214 145 206 163"
                fill="none"
                stroke="#9333EA"
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity="0.48"
              />
            </g>

            {/* SLEEK FELINE TORSO (deep curved chest + graceful arched spine + slim tucked feline waist + rounded rump) + AIRY VOID FLAME TENDRILS */}
            <g ref={bodyRigRef}>
              <AiryBackVoidTendrils fillId={`voidSmoke-${uid}`} />
              <path
                d="M 74 96 C 92 74 128 66 166 78 C 188 85 199 102 191 122 C 184 134 166 132 150 122 C 138 114 124 114 112 124 C 98 134 80 132 74 118 Z"
                fill={`url(#voidCoat-${uid})`}
              />
              {/* Subtle violet shadow-coat contour shimmer */}
              <path
                d="M 110 86 C 128 81 148 83 168 92"
                fill="none"
                stroke="#7C3AED"
                strokeWidth="1.7"
                strokeLinecap="round"
                opacity="0.4"
              />
            </g>

            {/* NEAR HIND LEG (seamless broad rounded haunch bulb tucked inside rump -> authentic angled feline hock -> slender ankle -> soft cat paw!) */}
            <g ref={backNearLegRef}>
              <path
                d="M 152 108 C 150 88 188 88 190 112 C 192 128 186 142 178 150 C 173 160 169 175 161 180 L 147 180 C 137 180 138 172 146 168 C 155 163 161 152 156 144 C 146 134 146 120 152 108 Z"
                fill={`url(#voidCoat-${uid})`}
              />
              <path d="M 145 175 L 146 180 M 151 175 L 152 180" stroke="#9D84D6" strokeWidth="1.2" strokeLinecap="round" opacity="0.72" />
            </g>

            {/* NEAR FRONT LEG (seamless circular shoulder cap tucked inside chest -> slender tapered feline leg -> soft rounded 3-toed cat paw!) */}
            <g ref={frontNearLegRef}>
              <path
                d="M 88 112 C 88 92 119 92 119 114 C 118 130 112 148 109 166 C 107 175 103 180 96 180 L 85 180 C 76 180 77 171 84 167 C 89 150 89 130 88 112 Z"
                fill={`url(#voidCoat-${uid})`}
              />
              <path d="M 83 175 L 83 180 M 89 175 L 89 180 M 95 175 L 96 180" stroke="#C4B5FD" strokeWidth="1.2" strokeLinecap="round" opacity="0.82" />
            </g>

            {/* UNMISTAKABLE FELINE HEAD (outward-angled cat ears, soft cheek curves, sleek muzzle, whiskers & vivid predator eyes!) */}
            <g ref={headRigRef}>
              <g ref={headGazeRef} style={{ willChange: "transform" }}>
                <motion.g
                  key={`hd-react-${reactTick}`}
                  initial={false}
                  animate={
                    reactTick > 0 && !prefersReducedMotion
                      ? { y: [0, -6, 0], rotate: [0, -5, 3, 0] }
                      : { y: 0, rotate: 0 }
                  }
                  transition={{ duration: 0.34, ease: "easeOut" }}
                  style={{ transformOrigin: "64px 90px" }}
                >
                  <AiryEarVoidWisps fillId={`voidSmoke-${uid}`} />

                  {/* Classic feline head silhouette: wider soft cheeks, flat crown, outward-angled curved cat ears, tapered cat chin */}
                  <path
                    d="M 32 76 C 27 62 27 48 32 40 C 42 44 50 51 55 58 C 63 56 72 56 79 58 C 85 50 93 42 103 38 C 107 47 107 62 102 76 C 107 88 103 102 93 110 C 82 117 70 119 59 118 C 48 117 38 112 32 103 C 27 94 28 84 32 76 Z"
                    fill={`url(#voidCoat-${uid})`}
                  />

                  {/* Outward-angled feline inner ear hollows */}
                  <path d="M 37 64 C 34 57 34 50 36 46 C 43 49 48 54 51 60 Z" fill="#6D28D9" opacity="0.62" />
                  <path d="M 85 61 C 89 54 94 48 100 45 C 101 51 100 58 96 65 Z" fill="#9333EA" opacity="0.72" />

                  {/* Delicate feline cheek whiskers (instantly seals the "CAT" read!) */}
                  <path
                    d="M 16 94 L 31 96 M 18 102 L 32 101 M 101 94 L 116 91 M 100 100 L 115 99"
                    stroke="#8B5CF6"
                    strokeWidth="1.45"
                    strokeLinecap="round"
                    opacity="0.88"
                  />

                  {/* Luminous vivid crystal-violet predator eyes */}
                  {renderEyes(FULL_EYES.left, FULL_EYES.right)}

                  {/* Tiny feline triangle nose + subtle eerie smirk + sharp white fang */}
                  <polygon points="58.5,96 62,98.6 58.5,100.4 55,98.6" fill="#C084FC" />
                  <path
                    d="M 48 105.5 Q 58.5 110 72 104"
                    fill="none"
                    stroke="#C4B5FD"
                    strokeWidth="1.45"
                    strokeLinecap="round"
                    opacity="0.9"
                  />
                  <polygon points="65,106.2 68.1,105.2 67,111" fill="#F8F7FC" />
                </motion.g>
              </g>
            </g>
          </g>
        </svg>
      </div>

      <AnimatePresence>
        {showBurst && !prefersReducedMotion && (
          <div aria-hidden="true" className="pointer-events-none absolute left-[28%] top-[24%] -translate-x-1/2">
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
});

export default BlackCatMascot;
