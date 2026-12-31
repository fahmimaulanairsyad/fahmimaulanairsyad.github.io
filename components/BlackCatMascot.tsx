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

// Unified 260x196 viewBox for ALL poses (sitting, morphing, walking, climbing) -> 100% consistent character & size!
const FULL_EYES: { vbW: number; vbH: number; left: EyeSpec; right: EyeSpec } = {
  vbW: 260,
  vbH: 196,
  left: {
    cx: 41,
    cy: 92,
    // Sleek organic predator almond eye inspired by shadow-cat reference (colored in Yve crystal-violet!)
    eyePath: "M 32 82.5 C 39.5 84.5 46.5 89 49.5 96.5 C 43 101.5 34.5 96.5 32 82.5 Z",
    browPath: "M 30.2 80.5 C 39 82.8 46.8 87.8 50.8 96",
    blinkPath: "M 32.5 87.5 Q 41 93.5 49 95.8",
    slitHalfW: 2.5,
    slitHalfH: 7.4,
    glintDx: -2.4,
    glintDy: -2.1,
    glintR: 1.7,
    maxRx: 6.2,
    maxRy: 3.4,
  },
  right: {
    cx: 71,
    cy: 90,
    eyePath: "M 59 95.5 C 64.5 86.2 74.5 81.2 85 80.5 C 82.5 95.5 68.5 101.5 59 95.5 Z",
    browPath: "M 57.5 94.8 C 63.8 84.2 75 79.2 87.2 78.5",
    blinkPath: "M 59.8 94.5 Q 71.5 90.8 84 85.2",
    slitHalfW: 2.9,
    slitHalfH: 8.2,
    glintDx: -2.8,
    glintDy: -2.3,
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
 * 6-frame seamless dark-void flame/smoke ribbons that MELT directly out of the cat's arched spine & rump:
 * thin, razor-tapered wispy C-hooks & open curling shadow-violet tendrils (no thick puffy blobs, zero seam!).
 */
function SeamlessSpineVoidFlames({ fillId, rimId }: { fillId: string; rimId: string }) {
  const durStyle = { "--vf-dur": "0.68s", "--vf-delay": "0s" } as CSSProperties;
  return (
    <g style={durStyle} filter={`url(#${rimId})`}>
      {/* Frame 0: Thin sweeping dark-violet shadow ribbons & open hooked C-curls peeling backward off spine */}
      <g className="vf-f0">
        <path
          fillRule="evenodd"
          fill={`url(#${fillId})`}
          d="M 86 86 C 90 73 102 68 110 56 C 107 65 113 67 124 62 C 134 54 146 42 162 43 C 174 44 182 37 190 36 C 182 44 176 47 167 48 C 177 50 185 56 184 64 C 182 70 173 72 165 69 C 175 68 178 63 176 58 C 172 53 160 52 152 57 C 166 59 182 65 196 74 C 204 79 208 86 202 90 C 194 94 184 90 177 84 C 187 86 196 84 195 79 C 193 74 181 71 170 72 C 178 81 186 92 184 106 L 166 106 L 88 98 Z M 128 65 C 136 58 148 56 151 61 C 152 65 139 69 128 67 Z"
        />
      </g>

      {/* Frame 1: Wispy C-hooks drift backward & stretch, shoulder tendril curls sharper */}
      <g className="vf-f1">
        <path
          fillRule="evenodd"
          fill={`url(#${fillId})`}
          d="M 86 86 C 88 71 98 63 104 51 C 105 61 113 64 126 58 C 138 49 152 38 169 40 C 181 42 190 36 197 38 C 188 45 181 49 172 49 C 183 52 191 59 189 67 C 186 73 176 74 168 70 C 179 69 182 64 180 59 C 175 54 163 53 155 58 C 170 61 186 68 199 78 C 206 83 209 90 202 93 C 194 96 184 91 177 85 C 187 88 196 86 196 81 C 194 76 182 73 171 73 C 179 82 186 93 184 106 L 166 106 L 88 98 Z M 133 63 C 142 55 155 54 157 59 C 158 64 144 67 133 65 Z"
        />
      </g>

      {/* Frame 2: Upper ribbon curls open cleanly while new shoulder flame rises */}
      <g className="vf-f2">
        <path
          fillRule="evenodd"
          fill={`url(#${fillId})`}
          d="M 86 86 C 91 74 103 66 113 52 C 111 61 118 63 130 55 C 144 45 160 36 177 41 C 187 44 196 41 203 42 C 193 49 184 52 175 51 C 186 55 194 63 191 71 C 188 76 177 76 169 71 C 180 71 184 66 181 61 C 176 56 164 54 156 59 C 172 63 188 71 201 82 C 207 87 208 94 200 95 C 192 97 183 91 176 85 C 187 89 195 88 195 83 C 193 78 182 74 171 74 C 179 83 186 93 184 106 L 166 106 L 88 98 Z M 120 69 C 128 62 140 61 142 66 C 142 70 130 73 120 71 Z"
        />
      </g>

      {/* Frame 3: Mid-back tendril lifts cleanly into sharp crescent arc, rear wisp tapers thin */}
      <g className="vf-f3">
        <path
          fillRule="evenodd"
          fill={`url(#${fillId})`}
          d="M 86 86 C 89 70 100 61 112 49 C 112 59 120 61 134 52 C 148 41 165 37 182 43 C 192 47 200 46 207 47 C 195 53 185 55 175 53 C 186 58 193 66 189 73 C 185 78 175 77 168 72 C 179 72 183 68 180 63 C 175 57 163 55 155 60 C 170 65 186 73 198 84 C 204 89 204 95 196 96 C 189 96 181 90 175 84 C 185 89 193 89 193 84 C 191 79 180 75 170 75 C 178 83 186 93 184 106 L 166 106 L 88 98 Z M 124 67 C 133 59 146 58 148 63 C 148 68 135 71 124 69 Z"
        />
      </g>

      {/* Frame 4: Rear crescent snaps sleekly upward, shoulder wave peaks forward */}
      <g className="vf-f4">
        <path
          fillRule="evenodd"
          fill={`url(#${fillId})`}
          d="M 86 86 C 88 72 99 65 107 54 C 108 63 116 65 128 58 C 140 48 156 38 173 40 C 184 42 192 35 199 34 C 190 43 182 47 173 48 C 184 51 192 58 190 66 C 187 72 177 73 169 69 C 180 69 183 64 180 59 C 175 54 162 52 154 57 C 169 61 185 68 198 78 C 205 83 207 90 200 93 C 192 95 183 90 176 84 C 186 88 195 86 195 81 C 193 76 181 72 170 72 C 178 81 186 92 184 106 L 166 106 L 88 98 Z M 130 64 C 139 56 151 55 153 60 C 154 65 141 68 130 66 Z"
        />
      </g>

      {/* Frame 5: Seamless return into Frame 0 */}
      <g className="vf-f5">
        <path
          fillRule="evenodd"
          fill={`url(#${fillId})`}
          d="M 86 86 C 90 73 100 67 109 55 C 108 64 114 66 126 60 C 136 52 149 40 165 42 C 177 43 186 36 193 35 C 185 43 178 47 169 48 C 180 50 188 57 186 65 C 184 71 174 72 166 69 C 177 68 180 63 178 58 C 173 53 161 52 153 57 C 167 60 183 66 197 76 C 205 81 208 88 201 91 C 193 94 184 90 177 84 C 187 87 196 85 195 80 C 193 75 181 71 170 72 C 178 81 186 92 184 106 L 166 106 L 88 98 Z M 129 65 C 138 57 150 56 152 61 C 153 65 140 69 129 67 Z"
        />
      </g>
    </g>
  );
}

/**
 * 6-frame seamless void-flame loop peeling organically off the outer curve of the sweeping tail
 * (just like the reference shadow-cat's tail smoke loop!).
 */
function SeamlessTailVoidLoop({ fillId, rimId }: { fillId: string; rimId: string }) {
  const durStyle = { "--vf-dur": "0.74s", "--vf-delay": "-0.18s" } as CSSProperties;
  return (
    <g style={durStyle} filter={`url(#${rimId})`}>
      <g className="vf-f0">
        <path
          fillRule="evenodd"
          fill={`url(#${fillId})`}
          d="M 212 118 C 228 110 242 118 242 134 C 242 148 232 158 220 162 L 212 148 C 220 144 226 138 224 129 C 222 124 216 123 210 126 Z M 224 122 C 232 120 236 128 234 137 C 232 143 226 146 223 141 C 226 135 227 127 224 122 Z"
        />
      </g>
      <g className="vf-f1">
        <path
          fillRule="evenodd"
          fill={`url(#${fillId})`}
          d="M 211 116 C 229 106 245 114 245 131 C 245 147 234 157 221 161 L 212 148 C 221 143 228 136 225 127 C 223 122 217 121 210 124 Z M 226 119 C 235 117 239 125 237 135 C 234 142 227 144 224 139 C 228 133 228 124 226 119 Z"
        />
      </g>
      <g className="vf-f2">
        <path
          fillRule="evenodd"
          fill={`url(#${fillId})`}
          d="M 212 117 C 228 109 244 119 244 136 C 243 151 232 160 219 163 L 212 149 C 220 145 227 139 225 130 C 223 124 217 123 211 126 Z M 225 123 C 234 121 238 130 235 139 C 233 145 226 147 223 142 C 227 136 228 128 225 123 Z"
        />
      </g>
      <g className="vf-f3">
        <path
          fillRule="evenodd"
          fill={`url(#${fillId})`}
          d="M 210 119 C 227 112 241 122 241 138 C 240 152 230 161 218 164 L 212 150 C 220 146 225 140 223 132 C 221 126 216 125 210 127 Z M 223 125 C 231 124 235 132 233 141 C 231 146 225 148 222 143 C 225 137 226 130 223 125 Z"
        />
      </g>
      <g className="vf-f4">
        <path
          fillRule="evenodd"
          fill={`url(#${fillId})`}
          d="M 211 116 C 230 107 244 116 244 133 C 244 148 233 158 220 162 L 212 148 C 221 144 227 137 225 128 C 222 123 217 122 210 125 Z M 225 120 C 234 118 238 127 236 136 C 233 143 227 145 224 140 C 227 134 228 125 225 120 Z"
        />
      </g>
      <g className="vf-f5">
        <path
          fillRule="evenodd"
          fill={`url(#${fillId})`}
          d="M 212 117 C 228 109 243 117 243 134 C 242 149 232 158 219 162 L 212 148 C 220 144 226 138 224 129 C 222 124 216 123 210 126 Z M 224 122 C 232 120 237 128 234 137 C 232 143 226 146 223 141 C 226 135 227 127 224 122 Z"
        />
      </g>
    </g>
  );
}

/**
 * 6-frame wispy dark-violet flame curls peeling gently off the organic curved ears & neck!
 */
function SeamlessEarVoidWisps({ fillId, rimId }: { fillId: string; rimId: string }) {
  const durStyle = { "--vf-dur": "0.66s", "--vf-delay": "-0.31s" } as CSSProperties;
  return (
    <g style={durStyle} filter={`url(#${rimId})`}>
      <g className="vf-f0">
        <path fill={`url(#${fillId})`} d="M 46 52 C 42 40 50 32 58 34 C 52 38 51 44 55 50 Z M 82 54 C 84 40 94 34 102 38 C 94 42 92 49 95 56 Z" />
      </g>
      <g className="vf-f1">
        <path fill={`url(#${fillId})`} d="M 46 52 C 40 38 48 29 57 31 C 51 36 50 43 54 50 Z M 82 54 C 85 38 96 31 105 35 C 96 40 93 48 95 56 Z" />
      </g>
      <g className="vf-f2">
        <path fill={`url(#${fillId})`} d="M 46 52 C 43 39 52 30 61 33 C 54 37 52 44 55 50 Z M 82 54 C 83 39 93 33 101 37 C 94 41 92 49 95 56 Z" />
      </g>
      <g className="vf-f3">
        <path fill={`url(#${fillId})`} d="M 46 52 C 44 41 53 33 60 36 C 53 39 51 45 55 50 Z M 82 54 C 84 41 95 34 103 39 C 95 43 93 49 95 56 Z" />
      </g>
      <g className="vf-f4">
        <path fill={`url(#${fillId})`} d="M 46 52 C 41 39 49 30 58 32 C 51 37 50 44 54 50 Z M 82 54 C 86 38 97 32 104 37 C 95 41 93 48 95 56 Z" />
      </g>
      <g className="vf-f5">
        <path fill={`url(#${fillId})`} d="M 46 52 C 42 40 51 31 59 33 C 52 38 51 44 55 50 Z M 82 54 C 84 40 94 34 102 38 C 94 42 92 49 95 56 Z" />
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

    // Whole-body smooth pitch & double-frequency natural feline walk bob
    const walkBob = strideAmp > 0 ? -Math.abs(Math.sin(sp)) * 4.5 * strideAmp : 0;
    if (rootPoseRef.current) {
      rootPoseRef.current.setAttribute(
        "transform",
        `translate(0, ${walkBob.toFixed(2)}) rotate(${state.tiltDeg.toFixed(2)} 130 112)`
      );
    }

    // Arched torso lowers smoothly into a sleek grounded crouch when perched on Hero photo box / Mari Terhubung
    const torsoY = crouch * 14;
    const torsoRot = crouch * 3.5;
    if (bodyRigRef.current) {
      bodyRigRef.current.setAttribute(
        "transform",
        `translate(0, ${torsoY.toFixed(2)}) rotate(${torsoRot.toFixed(2)} 128 104)`
      );
    }

    // Tail sweeps smoothly up/back above the card corner when perched (crouch=1) and uncoils into low sweeping S-tail when prowling (wb=1)!
    const tailAngle = -36 * crouch + Math.sin(sp * 0.5) * 9 * strideAmp;
    const tailShiftY = crouch * 8;
    if (tailRigRef.current) {
      tailRigRef.current.setAttribute(
        "transform",
        `translate(0, ${tailShiftY.toFixed(2)}) rotate(${tailAngle.toFixed(2)} 182 104)`
      );
    }

    // Organic curved front legs: sit flush on card edge when perched, stride fluidly when walking!
    const flSwing = Math.sin(sp) * 23 * strideAmp;
    const flLift = Math.max(0, Math.cos(sp)) * -5 * strideAmp;
    const flCrouchRot = crouch * -8;
    const flCrouchX = crouch * -3;
    const flCrouchY = crouch * 8;
    const flScaleY = 0.94 + wb * 0.06;
    if (frontNearLegRef.current) {
      frontNearLegRef.current.setAttribute(
        "transform",
        `translate(${flCrouchX.toFixed(2)}, ${(flCrouchY + flLift).toFixed(2)}) rotate(${(flSwing + flCrouchRot).toFixed(2)} 104 114) scale(1, ${flScaleY.toFixed(3)})`
      );
    }

    const frSwing = -Math.sin(sp) * 21 * strideAmp;
    const frLift = Math.max(0, -Math.cos(sp)) * -5 * strideAmp;
    const frCrouchRot = crouch * 6;
    const frCrouchY = crouch * 8;
    if (frontFarLegRef.current) {
      frontFarLegRef.current.setAttribute(
        "transform",
        `translate(0, ${(frCrouchY + frLift).toFixed(2)}) rotate(${(frSwing + frCrouchRot).toFixed(2)} 88 114) scale(1, ${(0.93 + wb * 0.07).toFixed(3)})`
      );
    }

    // Organic curved bent-hock hind legs: crouch cleanly with ALL 4 paws grounded flush on card border!
    const blSwing = -Math.sin(sp) * 22 * strideAmp;
    const blLift = Math.max(0, -Math.cos(sp)) * -4.5 * strideAmp;
    const blCrouchRot = crouch * 12;
    const blCrouchX = crouch * -6;
    const blCrouchY = crouch * 12;
    const blScaleY = 0.90 + wb * 0.10;
    if (backNearLegRef.current) {
      backNearLegRef.current.setAttribute(
        "transform",
        `translate(${blCrouchX.toFixed(2)}, ${(blCrouchY + blLift).toFixed(2)}) rotate(${(blSwing + blCrouchRot).toFixed(2)} 172 108) scale(1, ${blScaleY.toFixed(3)})`
      );
    }

    const brSwing = Math.sin(sp) * 20 * strideAmp;
    const brLift = Math.max(0, Math.cos(sp)) * -4.5 * strideAmp;
    const brCrouchRot = crouch * 10;
    const brCrouchX = crouch * -4;
    const brCrouchY = crouch * 12;
    if (backFarLegRef.current) {
      backFarLegRef.current.setAttribute(
        "transform",
        `translate(${brCrouchX.toFixed(2)}, ${(brCrouchY + brLift).toFixed(2)}) rotate(${(brSwing + brCrouchRot).toFixed(2)} 154 108) scale(1, ${blScaleY.toFixed(3)})`
      );
    }

    // Head lowers gracefully into grounded crouched pose & pitches slightly forward when prowling
    const headY = crouch * 12;
    const headRot = crouch * 5 - wb * 3;
    if (headRigRef.current) {
      headRigRef.current.setAttribute(
        "transform",
        `translate(0, ${headY.toFixed(2)}) rotate(${headRot.toFixed(2)} 68 88)`
      );
    }
  };

  useImperativeHandle(ref, () => ({ applyRig }));

  // Initialize default perched posture cleanly on mount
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

  // High-visibility 60fps cursor eye-tracking + subtle head micro-gaze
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
      {/* Unified deep obsidian-void coat matching the shadow-cat reference, infused with Yve midnight violet */}
      <radialGradient id={`voidCoat-${uid}`} cx="46%" cy="54%" r="74%">
        <stop offset="0%" stopColor="#1B0A47" />
        <stop offset="46%" stopColor="#0C0622" />
        <stop offset="82%" stopColor="#060411" />
        <stop offset="100%" stopColor="#04030A" />
      </radialGradient>
      {/* Seamless void smoke-flame gradient: deep shadow-obsidian rising into delicate violet-amethyst wisps */}
      <linearGradient id={`voidSmoke-${uid}`} x1="45%" y1="100%" x2="55%" y2="0%">
        <stop offset="0%" stopColor="#05030C" />
        <stop offset="52%" stopColor="#120730" />
        <stop offset="86%" stopColor="#5B21B6" />
        <stop offset="100%" stopColor="#A855F7" />
      </linearGradient>
      {/* Subtle violet void aura along the melting upper flames */}
      <filter id={`voidRim-${uid}`} x="-20%" y="-25%" width="140%" height="150%">
        <feDropShadow dx="0" dy="-0.8" stdDeviation="1.6" floodColor="#9333EA" floodOpacity="0.62" />
      </filter>
      {/* Luminous high-contrast crystal-violet predator iris */}
      <radialGradient id={`predatorIris-${uid}`} cx="50%" cy="54%" r="65%">
        <stop offset="0%" stopColor="#FAF5FF" />
        <stop offset="46%" stopColor="#D8B4FE" />
        <stop offset="82%" stopColor="#A855F7" />
        <stop offset="100%" stopColor="#581C87" />
      </radialGradient>
      <filter id={`eyeGlow-${uid}`} x="-35%" y="-35%" width="170%" height="170%">
        <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor="#C084FC" floodOpacity="0.92" />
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
        <path d={left.browPath} fill="none" stroke="#030107" strokeWidth="2.6" strokeLinecap="round" />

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
        <path d={right.browPath} fill="none" stroke="#030107" strokeWidth="2.8" strokeLinecap="round" />
      </g>
    );
  };

  // Navbar organic shadow-void cat mark (curved organic ears + wispy melting ear tips + luminous predator eyes)
  if (variant === "mark") {
    return (
      <svg viewBox="0 0 64 64" width="30" height="30" aria-hidden="true" className={className}>
        {renderDefs()}
        <g transform="rotate(-3 32 34)">
          <path
            d="M15 27 C13 18 16 11 22 7 C20 13 22 18 27 21 C31 19 36 19 40 21 C45 14 49 9 53 6 C54 15 53 23 50 29 C53 36 52 44 46 50 C40 55 32 57 24 55 C16 53 11 46 11 37 C11 32 13 29 15 27 Z"
            fill={`url(#voidCoat-${uid})`}
            stroke="#6D28D9"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Subtle melting smoke curls off ear tips */}
          <path d="M18 14 C16 8 20 5 25 7 C21 9 20 12 22 16 Z" fill={`url(#voidSmoke-${uid})`} />
          <path d="M47 14 C49 8 54 6 57 10 C53 11 51 14 51 18 Z" fill={`url(#voidSmoke-${uid})`} />
          <path d="M17 34 C21.8 35.2 26.2 37.4 28.4 41.2 C23.8 43.8 18.6 40.6 17 34 Z" fill={`url(#predatorIris-${uid})`} />
          <path d="M35 40.8 C38.5 36.2 44.5 33.8 50 33.5 C48.2 40.8 40.2 43.6 35 40.8 Z" fill={`url(#predatorIris-${uid})`} />
          <path d="M23 35.2 Q24.6 38 23 41 Q21.4 38 23 35.2 Z" fill="#05010D" />
          <path d="M42.8 34.6 Q44.6 37.8 42.8 41.2 Q41 37.8 42.8 34.6 Z" fill="#05010D" />
          <circle cx="21.6" cy="36.4" r="1.15" fill="#FFFFFF" />
          <circle cx="41.2" cy="35.8" r="1.25" fill="#FFFFFF" />
        </g>
      </svg>
    );
  }

  // Unified Articulated Shadow-Void Cat (100% consistent design across perched, morphing, walking, and climbing!)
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

          <g ref={rootPoseRef}>
            {/* FAR HIND LEG (curved feline haunch -> hock -> ankle -> rounded paw, muted shadow depth) */}
            <g ref={backFarLegRef}>
              <path
                d="M 148 104 C 134 116 132 132 142 142 C 148 148 142 160 132 168 C 124 172 124 180 134 180 L 146 180 C 152 179 156 172 159 162 C 164 148 172 136 170 116 Z"
                fill="#110A29"
              />
            </g>

            {/* FAR FRONT LEG (sleek tapered curve -> rounded cat paw, muted shadow depth) */}
            <g ref={frontFarLegRef}>
              <path
                d="M 80 110 C 77 128 74 148 70 166 C 65 170 64 179 73 179 L 83 179 C 88 178 90 172 91 164 C 94 148 98 130 98 112 Z"
                fill="#110A29"
              />
            </g>

            {/* SWEEPING ORGANIC S-CURVE TAIL + SEAMLESS PEELING VOID SMOKE LOOP (no harsh seam!) */}
            <g ref={tailRigRef}>
              <SeamlessTailVoidLoop fillId={`voidSmoke-${uid}`} rimId={`voidRim-${uid}`} />
              <path
                d="M 178 98 C 214 104 232 134 221 166 C 212 186 184 191 167 183 C 158 179 161 167 174 169 C 190 171 201 161 204 144 C 206 124 193 114 174 112 Z"
                fill={`url(#voidCoat-${uid})`}
              />
              <path
                d="M 196 112 C 210 124 214 146 205 164"
                fill="none"
                stroke="#9333EA"
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity="0.48"
              />
            </g>

            {/* ARCHED SLEEK FELINE TORSO + SEAMLESS MELTING UPPER-BACK VOID FLAMES (NO SEAM!) */}
            <g ref={bodyRigRef}>
              <SeamlessSpineVoidFlames fillId={`voidSmoke-${uid}`} rimId={`voidRim-${uid}`} />
              <path
                d="M 76 92 C 98 68 144 62 178 82 C 196 92 204 112 192 128 C 174 134 150 122 124 123 C 106 124 92 134 78 124 Z"
                fill={`url(#voidCoat-${uid})`}
              />
              <path
                d="M 110 88 C 128 84 148 86 168 96 M 136 106 C 152 104 166 108 176 116"
                fill="none"
                stroke="#7C3AED"
                strokeWidth="1.8"
                strokeLinecap="round"
                opacity="0.42"
              />
            </g>

            {/* NEAR HIND LEG (seamless unified shadow silhouette, sculpted feline thigh -> hock -> rounded paw) */}
            <g ref={backNearLegRef}>
              <path
                d="M 160 102 C 148 116 146 134 156 144 C 164 150 158 162 146 170 C 138 174 138 181 148 181 L 160 181 C 167 180 172 172 175 162 C 180 148 190 134 186 110 Z"
                fill={`url(#voidCoat-${uid})`}
              />
              <path d="M 145 176 L 146 180 M 151 176 L 152 180" stroke="#7E67B8" strokeWidth="1.2" strokeLinecap="round" opacity="0.65" />
            </g>

            {/* NEAR FRONT LEG (seamless unified shadow silhouette -> tapered forearm -> soft 3-toed cat paw) */}
            <g ref={frontNearLegRef}>
              <path
                d="M 94 106 C 90 128 88 148 84 168 C 77 171 76 181 86 181 L 97 181 C 103 180 106 173 107 164 C 110 146 116 126 114 106 Z"
                fill={`url(#voidCoat-${uid})`}
              />
              <path d="M 83 176 L 83 181 M 89 176 L 89 181 M 95 176 L 96 181" stroke="#C4B5FD" strokeWidth="1.2" strokeLinecap="round" opacity="0.78" />
            </g>

            {/* SLEEK ORGANIC SHADOW-CAT HEAD (smooth curved feline ears, seamless melt into shoulders!) */}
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
                  style={{ transformOrigin: "64px 96px" }}
                >
                  <SeamlessEarVoidWisps fillId={`voidSmoke-${uid}`} rimId={`voidRim-${uid}`} />

                  <path
                    d="M 30 88 C 28 70 36 52 46 43 C 44 55 48 63 54 66 C 63 62 73 62 80 66 C 85 55 92 43 97 37 C 102 52 103 70 99 86 C 97 102 86 116 72 122 C 60 126 46 124 38 116 C 30 108 28 98 30 88 Z"
                    fill={`url(#voidCoat-${uid})`}
                  />

                  {/* Subtle organic curved inner ear hollows */}
                  <path d="M 41 64 C 39 56 42 50 46 48 C 46 55 48 61 52 65 Z" fill="#5B21B6" opacity="0.55" />
                  <path d="M 85 64 C 89 56 93 48 96 44 C 98 52 97 60 93 66 Z" fill="#9333EA" opacity="0.65" />

                  {/* Luminous vivid crystal-violet predator eyes (wide sweeping cursor tracking!) */}
                  {renderEyes(FULL_EYES.left, FULL_EYES.right)}

                  {/* Subtle dark feline muzzle smirk + tiny sharp white fang */}
                  <path
                    d="M 46 109 Q 55 113 67 107.5"
                    fill="none"
                    stroke="#A78BFA"
                    strokeWidth="1.45"
                    strokeLinecap="round"
                    opacity="0.88"
                  />
                  <polygon points="60.5,109.6 63.4,108.6 62.3,114.2" fill="#F8F7FC" />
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
