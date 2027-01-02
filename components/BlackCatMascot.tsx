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
import { useVoidSound } from "@/components/SoundProvider";

export interface CatRigState {
  /** Strictly true in Hero peeking/ducking states, false on borders & Contact (ZERO overlapping double-cat!) */
  peekMode: boolean;
  /** 0 = peeking cleanly over Hero photo card, 1 = fully ducked down behind Hero photo card */
  duckProgress: number;
  /** 1.0 = proud upright sitting cat pose atop Mari Terhubung divider */
  sitBlend: number;
  /** Continuous feline stride phase in radians */
  stridePhase: number;
  /** True while actively stepping */
  isMoving: boolean;
  /** Whole-body pitch angle in degrees */
  tiltDeg: number;
  /** Horizontal facing direction ("left" is native side-view SVG facing) */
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
  /** Mount ONLY the lightweight Hero peeking head & paws (skips full walking rig SVG on mobile) */
  peekOnly?: boolean;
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

const SIDE_EYES: { vbW: number; vbH: number; left: EyeSpec; right: EyeSpec } = {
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

// Sleek non-chubby front-facing Hero peeking eyes (calibrated to slim 70px feline head)
const PEEK_EYES: { vbW: number; vbH: number; left: EyeSpec; right: EyeSpec } = {
  vbW: 260,
  vbH: 196,
  left: {
    cx: 114,
    cy: 149,
    eyePath: "M 102 140.5 C 110.5 142 119 146 123 153 C 116 158.2 105 154 102 140.5 Z",
    browPath: "M 100.6 138.8 C 110 140.6 119.5 145 124.2 152.5",
    blinkPath: "M 103 146.5 Q 112.5 151.5 122 152.5",
    slitHalfW: 2.5,
    slitHalfH: 7.4,
    glintDx: -2.3,
    glintDy: -1.9,
    glintR: 1.7,
    maxRx: 6.4,
    maxRy: 3.4,
  },
  right: {
    cx: 146,
    cy: 149,
    eyePath: "M 137 153 C 141 146 149.5 142 158 140.5 C 155 154 144 158.2 137 153 Z",
    browPath: "M 135.8 152.5 C 140.5 145 150 140.6 159.4 138.8",
    blinkPath: "M 138 152.5 Q 147.5 151.5 157 146.5",
    slitHalfW: 2.5,
    slitHalfH: 7.4,
    glintDx: -2.3,
    glintDy: -1.9,
    glintR: 1.7,
    maxRx: 6.4,
    maxRy: 3.4,
  },
};

const VOID_SHARDS_BURST = [
  { id: 0, dx: -26, dy: -32, size: 5.5 },
  { id: 1, dx: 30, dy: -28, size: 5 },
  { id: 2, dx: -36, dy: -4, size: 4.5 },
  { id: 3, dx: 36, dy: 6, size: 4.5 },
  { id: 4, dx: 4, dy: -40, size: 6.5 },
];

function pivotTransform(
  px: number,
  py: number,
  tx: number,
  ty: number,
  rotDeg: number,
  sx = 1,
  sy = 1
) {
  return `translate(${(px + tx).toFixed(2)}, ${(py + ty).toFixed(2)}) rotate(${rotDeg.toFixed(2)}) scale(${sx.toFixed(3)}, ${sy.toFixed(3)}) translate(${(-px).toFixed(2)}, ${(-py).toFixed(2)})`;
}

function transformedPointY(
  x: number,
  y: number,
  px: number,
  py: number,
  ty: number,
  rotDeg: number,
  sy = 1
) {
  const x1 = x - px;
  const y1 = (y - py) * sy;
  const rad = (rotDeg * Math.PI) / 180;
  return x1 * Math.sin(rad) + y1 * Math.cos(rad) + py + ty;
}

/** 12-frame fluid Sakuga void flame tendrils peeling organically off the sleek straighter feline back */
function AiryBackVoidTendrils({ fillId }: { fillId: string }) {
  const durStyle = { "--vf-dur": "0.84s", "--vf-delay": "0s" } as CSSProperties;
  const frames = [
    {
      neck: "M 92 89 C 95 77 104 73 110 66 C 107 76 104 82 102 88 Z",
      mid: "M 118 86 C 125 70 140 62 158 63 C 166 64 173 59 178 55 C 170 64 162 68 152 68 C 162 70 168 76 164 82 C 161 86 155 86 151 83 C 158 82 160 77 156 73 C 150 69 138 73 130 85 Z",
      rump: "M 164 89 C 176 81 192 81 202 89 C 195 93 187 92 180 89 C 188 87 194 87 195 85 C 190 82 178 85 171 93 Z",
      drop: null as string | null,
    },
    {
      neck: "M 92 89 C 94 76 103 71 109 63 C 106 74 104 81 102 88 Z",
      mid: "M 118 86 C 127 69 143 60 161 62 C 170 63 177 58 182 54 C 173 63 165 67 155 67 C 165 70 171 76 166 83 C 162 87 156 86 153 83 C 160 82 162 77 158 73 C 152 69 140 73 130 85 Z",
      rump: "M 165 89 C 177 80 194 80 204 89 C 196 93 188 92 181 89 C 189 88 195 88 196 86 C 191 83 179 85 172 93 Z",
      drop: null,
    },
    {
      neck: "M 92 89 C 94 75 103 69 108 61 C 106 72 104 80 102 88 Z",
      mid: "M 119 86 C 128 67 146 58 165 61 C 174 62 181 57 186 53 C 177 62 168 66 158 66 C 168 69 174 75 169 83 C 165 87 158 86 155 83 C 162 82 164 77 160 73 C 154 69 142 73 131 85 Z",
      rump: "M 165 89 C 178 79 196 80 206 90 C 198 94 189 92 182 89 C 190 88 196 88 197 86 C 192 83 180 85 172 93 Z",
      drop: null,
    },
    {
      neck: "M 92 89 C 95 75 105 70 111 62 C 108 73 105 81 102 88 Z",
      mid: "M 119 86 C 129 67 148 59 167 63 C 175 64 182 60 186 56 C 176 64 166 67 156 68 C 166 70 173 76 169 83 C 165 88 158 87 154 83 C 161 82 163 77 158 74 C 151 70 140 73 131 85 Z",
      rump: "M 166 90 C 179 80 196 81 206 91 C 197 95 188 93 182 90 C 190 89 196 89 197 87 C 192 84 180 86 173 94 Z",
      drop: "M 183 54 C 187 51 192 52 194 55 C 190 56 186 56 183 54 Z",
    },
    {
      neck: "M 92 89 C 96 76 107 71 114 63 C 109 74 105 81 102 88 Z",
      mid: "M 120 86 C 130 67 149 60 168 64 C 160 68 152 68 146 70 C 158 70 169 75 167 83 C 164 88 156 87 153 83 C 160 82 161 77 156 74 C 149 70 138 74 131 85 Z",
      rump: "M 166 90 C 179 81 196 83 204 93 C 196 95 187 93 181 90 C 189 89 195 90 196 88 C 191 85 180 87 173 94 Z",
      drop: "M 178 58 C 183 55 189 56 192 60 C 187 61 182 61 178 58 Z",
    },
    {
      neck: "M 92 89 C 96 74 106 68 113 61 C 109 72 105 80 102 88 Z",
      mid: "M 119 86 C 129 66 148 59 167 64 C 175 66 181 64 185 62 C 175 68 165 70 155 69 C 165 72 171 78 166 84 C 162 88 155 87 152 84 C 159 83 160 78 156 75 C 149 71 138 74 131 85 Z",
      rump: "M 165 90 C 178 82 195 84 202 94 C 194 96 186 93 180 90 C 188 90 194 91 195 89 C 190 86 179 87 172 94 Z",
      drop: "M 186 52 C 190 49 195 50 197 53 C 193 54 189 54 186 52 Z",
    },
    {
      neck: "M 92 89 C 95 73 104 67 112 60 C 108 71 105 80 102 88 Z",
      mid: "M 118 86 C 127 66 146 58 166 63 C 174 65 180 64 186 62 C 175 68 165 70 155 69 C 165 73 170 79 165 85 C 161 88 155 87 152 84 C 159 83 160 78 156 75 C 149 71 138 74 130 85 Z",
      rump: "M 164 89 C 177 82 193 85 200 95 C 192 96 184 93 179 90 C 187 90 192 91 193 89 C 188 86 178 87 171 94 Z",
      drop: null,
    },
    {
      neck: "M 92 89 C 94 74 103 68 110 61 C 107 72 104 80 102 88 Z",
      mid: "M 118 86 C 126 67 144 59 164 62 C 172 64 179 60 185 57 C 175 65 165 68 155 68 C 165 71 171 77 166 84 C 162 87 155 87 152 84 C 159 83 161 78 157 74 C 150 70 138 73 130 85 Z",
      rump: "M 164 89 C 177 81 193 83 201 93 C 193 95 185 92 179 89 C 187 89 193 90 194 88 C 189 85 178 86 171 93 Z",
      drop: null,
    },
    {
      neck: "M 92 89 C 94 76 104 71 110 64 C 106 74 104 81 102 88 Z",
      mid: "M 117 86 C 125 69 142 60 161 61 C 170 61 177 56 183 52 C 174 61 166 66 156 67 C 166 69 172 75 168 82 C 164 86 156 86 153 83 C 160 82 162 77 158 73 C 151 69 139 72 130 85 Z",
      rump: "M 164 89 C 177 80 193 81 203 90 C 195 94 187 92 180 89 C 188 88 195 88 196 86 C 190 83 179 85 171 93 Z",
      drop: null,
    },
    {
      neck: "M 92 89 C 94 76 104 71 111 64 C 107 74 104 81 102 88 Z",
      mid: "M 117 86 C 125 69 141 60 160 61 C 169 62 176 57 182 53 C 173 62 165 66 155 67 C 165 69 171 75 167 82 C 163 86 156 86 152 83 C 159 82 161 77 157 73 C 150 69 139 72 130 85 Z",
      rump: "M 164 89 C 176 80 193 81 203 89 C 195 93 187 92 180 89 C 188 87 195 87 196 85 C 190 82 179 85 171 93 Z",
      drop: "M 108 58 C 111 54 115 54 116 58 C 113 59 110 59 108 58 Z",
    },
    {
      neck: "M 92 89 C 95 77 105 72 111 65 C 107 75 104 82 102 88 Z",
      mid: "M 118 86 C 126 70 141 61 159 62 C 168 63 175 58 180 54 C 172 63 164 67 154 68 C 164 70 170 76 166 82 C 162 86 155 86 152 83 C 159 82 161 77 157 73 C 150 69 138 73 130 85 Z",
      rump: "M 164 89 C 176 81 192 81 202 89 C 195 93 187 92 180 89 C 188 87 194 87 195 85 C 190 82 178 85 171 93 Z",
      drop: null,
    },
    {
      neck: "M 92 89 C 95 77 104 72 110 65 C 107 75 104 82 102 88 Z",
      mid: "M 118 86 C 125 70 140 62 158 63 C 167 64 174 59 179 55 C 171 64 163 68 153 68 C 163 70 169 76 165 82 C 161 86 155 86 151 83 C 158 82 160 77 156 73 C 150 69 138 73 130 85 Z",
      rump: "M 164 89 C 176 81 192 81 202 89 C 195 93 187 92 180 89 C 188 87 194 87 195 85 C 190 82 178 85 171 93 Z",
      drop: null,
    },
  ];

  return (
    <g style={durStyle}>
      {frames.map((f, idx) => (
        <g key={idx} className={`vf-f${idx}`}>
          <path fill={`url(#${fillId})`} d={f.neck} />
          <path fill={`url(#${fillId})`} d={f.mid} />
          <path fill={`url(#${fillId})`} d={f.rump} />
          {f.drop && <path fill={`url(#${fillId})`} d={f.drop} opacity="0.82" />}
        </g>
      ))}
    </g>
  );
}

/** 12-frame fluid airy smoke-flame curl peeling off the outer arc of the tail */
function AiryTailVoidLoop({ fillId }: { fillId: string }) {
  const durStyle = { "--vf-dur": "0.90s", "--vf-delay": "-0.18s" } as CSSProperties;
  const tailPaths = [
    "M 210 116 C 226 108 238 117 237 133 C 236 146 226 154 216 157 L 215 151 C 224 148 230 141 230 132 C 230 121 222 117 211 122 Z",
    "M 209 115 C 227 106 240 115 239 132 C 238 146 227 154 217 157 L 216 151 C 225 147 231 140 231 131 C 231 120 223 116 211 121 Z",
    "M 209 114 C 227 105 241 114 240 131 C 239 145 228 154 217 157 L 216 151 C 226 147 232 140 232 130 C 232 119 223 115 211 120 Z",
    "M 210 114 C 228 106 242 117 240 134 C 239 148 227 156 216 158 L 216 152 C 225 149 232 142 232 132 C 232 121 223 117 211 121 Z",
    "M 210 115 C 227 108 240 119 239 136 C 237 149 226 157 215 159 L 215 153 C 224 150 231 143 231 134 C 231 123 223 118 211 122 Z",
    "M 210 116 C 226 110 239 121 238 137 C 236 150 225 158 214 160 L 214 154 C 223 151 230 144 230 135 C 230 124 222 119 211 123 Z",
    "M 209 117 C 225 111 237 121 236 137 C 235 149 225 157 214 159 L 214 153 C 223 150 229 144 229 135 C 229 125 222 120 211 123 Z",
    "M 209 116 C 226 109 239 119 238 135 C 237 148 226 156 215 159 L 215 153 C 224 149 230 143 230 133 C 230 123 222 118 211 122 Z",
    "M 209 114 C 228 106 240 116 239 132 C 238 146 227 155 216 158 L 216 152 C 225 148 231 141 231 131 C 231 120 223 116 211 121 Z",
    "M 210 114 C 228 107 240 117 239 133 C 238 146 227 155 216 158 L 216 152 C 225 148 231 141 231 131 C 231 120 223 116 211 121 Z",
    "M 210 115 C 226 108 239 117 238 133 C 237 146 227 155 216 157 L 215 151 C 224 148 230 141 230 132 C 230 121 222 117 211 122 Z",
    "M 210 116 C 226 108 238 117 237 133 C 236 146 226 154 216 157 L 215 151 C 224 148 230 141 230 132 C 230 121 222 117 211 122 Z",
  ];
  return (
    <g style={durStyle}>
      {tailPaths.map((d, idx) => (
        <g key={idx} className={`vf-f${idx}`}>
          <path fill={`url(#${fillId})`} d={d} />
        </g>
      ))}
    </g>
  );
}

/** 12-frame delicate wispy curls peeling off outward-angled cat ear tips */
function AiryEarVoidWisps({ fillId, mode = "side" }: { fillId: string; mode?: "side" | "peek" }) {
  const durStyle = { "--vf-dur": "0.84s", "--vf-delay": "-0.26s" } as CSSProperties;
  const sidePaths = [
    "M 33 42 C 29 33 36 27 43 30 C 37 33 36 38 39 43 Z M 94 38 C 98 29 106 27 110 33 C 104 34 101 39 99 44 Z",
    "M 33 42 C 28 32 35 25 43 28 C 37 32 36 37 38 43 Z M 94 38 C 99 28 107 25 112 32 C 105 33 102 38 99 44 Z",
    "M 33 42 C 27 31 35 24 43 27 C 37 31 36 37 38 43 Z M 94 38 C 99 27 108 24 113 31 C 106 33 102 38 99 44 Z",
    "M 33 42 C 29 31 37 25 45 28 C 38 31 37 37 39 43 Z M 94 38 C 98 28 106 25 111 31 C 105 33 101 38 99 44 Z",
    "M 33 42 C 30 32 38 26 46 29 C 39 32 37 38 39 43 Z M 94 38 C 97 29 105 26 109 32 C 103 34 100 39 99 44 Z",
    "M 33 42 C 31 33 39 27 46 30 C 39 33 37 38 39 43 Z M 94 38 C 97 30 106 27 110 33 C 104 35 101 39 99 44 Z",
    "M 33 42 C 31 34 39 28 45 31 C 38 34 37 39 39 43 Z M 94 38 C 98 30 107 27 111 33 C 104 35 101 39 99 44 Z",
    "M 33 42 C 30 33 37 27 45 29 C 38 33 36 38 38 43 Z M 94 38 C 99 29 108 26 112 32 C 105 34 101 38 99 44 Z",
    "M 33 42 C 28 32 36 25 44 28 C 37 32 36 38 38 43 Z M 94 38 C 100 28 109 25 112 32 C 105 34 101 38 99 44 Z",
    "M 33 42 C 28 32 36 25 44 28 C 37 32 36 38 39 43 Z M 94 38 C 99 28 108 26 111 32 C 104 34 101 38 99 44 Z",
    "M 33 42 C 29 33 37 26 44 29 C 37 33 36 38 39 43 Z M 94 38 C 98 29 106 27 110 33 C 104 34 101 39 99 44 Z",
    "M 33 42 C 29 33 36 27 43 30 C 37 33 36 38 39 43 Z M 94 38 C 98 29 106 27 110 33 C 104 34 101 39 99 44 Z",
  ];

  // Calibrated cleanly onto the slimmer Hero peek ear tips (98, 102) & (162, 102) + crown
  const peekPaths = [
    "M 98 104 C 92 94 98 86 105 90 C 100 94 99 99 102 105 Z M 162 104 C 168 94 162 86 155 90 C 160 94 161 99 158 105 Z M 126 119 C 127 109 133 105 138 101 C 135 109 133 114 132 119 Z",
    "M 98 104 C 91 93 97 84 105 88 C 100 93 99 98 102 105 Z M 162 104 C 169 93 163 84 155 88 C 160 93 161 98 158 105 Z M 126 119 C 126 108 132 103 136 98 C 134 107 133 113 132 119 Z",
    "M 98 104 C 90 92 97 83 106 87 C 100 92 99 98 101 105 Z M 162 104 C 170 92 163 83 154 87 C 160 92 161 98 159 105 Z M 126 119 C 128 107 134 102 140 97 C 136 106 134 113 132 119 Z",
    "M 98 104 C 92 93 99 84 107 88 C 101 93 100 98 102 105 Z M 162 104 C 168 93 161 84 153 88 C 159 93 160 98 158 105 Z M 126 119 C 129 108 135 104 141 99 C 136 108 134 114 132 119 Z",
    "M 98 104 C 94 94 101 86 108 90 C 102 94 101 99 102 105 Z M 162 104 C 166 94 159 86 152 90 C 158 94 159 99 158 105 Z M 126 119 C 128 109 134 105 139 101 C 135 109 133 114 132 119 Z",
    "M 98 104 C 95 95 102 87 108 91 C 102 95 101 99 102 105 Z M 162 104 C 165 95 158 87 152 91 C 158 95 159 99 158 105 Z M 126 119 C 127 110 133 106 137 102 C 134 110 133 114 132 119 Z",
    "M 98 104 C 95 96 102 88 107 92 C 102 96 101 100 102 105 Z M 162 104 C 165 96 158 88 153 92 C 158 96 159 100 158 105 Z M 126 119 C 126 109 132 105 136 100 C 134 109 133 114 132 119 Z",
    "M 98 104 C 93 95 100 87 106 90 C 101 95 100 99 102 105 Z M 162 104 C 167 95 160 87 154 90 C 159 95 160 99 158 105 Z M 126 119 C 125 108 131 103 136 99 C 134 108 133 113 132 119 Z",
    "M 98 104 C 91 93 98 85 106 88 C 100 93 99 98 101 105 Z M 162 104 C 169 93 162 85 154 88 C 160 93 161 98 159 105 Z M 126 119 C 127 107 133 102 138 98 C 135 107 133 113 132 119 Z",
    "M 98 104 C 91 93 98 85 105 89 C 100 93 99 99 102 105 Z M 162 104 C 169 93 162 85 155 89 C 160 93 161 99 158 105 Z M 126 119 C 127 108 133 103 138 99 C 135 108 133 113 132 119 Z",
    "M 98 104 C 92 94 98 86 105 89 C 100 94 99 99 102 105 Z M 162 104 C 168 94 162 86 155 89 C 160 94 161 99 158 105 Z M 126 119 C 127 109 133 104 138 100 C 135 108 133 114 132 119 Z",
    "M 98 104 C 92 94 98 86 105 90 C 100 94 99 99 102 105 Z M 162 104 C 168 94 162 86 155 90 C 160 94 161 99 158 105 Z M 126 119 C 127 109 133 105 138 101 C 135 109 133 114 132 119 Z",
  ];

  const list = mode === "peek" ? peekPaths : sidePaths;
  return (
    <g style={durStyle}>
      {list.map((d, idx) => (
        <g key={idx} className={`vf-f${idx}`}>
          <path fill={`url(#${fillId})`} d={d} />
        </g>
      ))}
    </g>
  );
}

const BlackCatMascot = forwardRef<CatRigHandle, BlackCatMascotProps>(function BlackCatMascot(
  { variant, ariaLabel, className = "", interactive = true, peekOnly = false },
  ref
) {
  const uid = useId().replace(/:/g, "");
  const prefersReducedMotion = useReducedMotion();
  const { playCatChirp } = useVoidSound();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const flipWrapRef = useRef<HTMLDivElement | null>(null);
  const peekGroupRef = useRef<SVGGElement | null>(null);
  const peekHeadDuckRef = useRef<SVGGElement | null>(null);
  const peekPawsDuckRef = useRef<SVGGElement | null>(null);
  const sideRootGroupRef = useRef<SVGGElement | null>(null);
  const rootPoseRef = useRef<SVGGElement | null>(null);
  const bodyRigRef = useRef<SVGGElement | null>(null);
  const tailRigRef = useRef<SVGGElement | null>(null);
  const frontNearLegRef = useRef<SVGGElement | null>(null);
  const frontFarLegRef = useRef<SVGGElement | null>(null);
  const backNearLegRef = useRef<SVGGElement | null>(null);
  const backFarLegRef = useRef<SVGGElement | null>(null);
  const seatedHaunchRef = useRef<SVGGElement | null>(null);
  const headRigRef = useRef<SVGGElement | null>(null);
  const headGazeRef = useRef<SVGGElement | null>(null);
  const peekHeadGazeRef = useRef<SVGGElement | null>(null);
  const leftPupilRef = useRef<SVGGElement | null>(null);
  const rightPupilRef = useRef<SVGGElement | null>(null);
  const peekLeftPupilRef = useRef<SVGGElement | null>(null);
  const peekRightPupilRef = useRef<SVGGElement | null>(null);
  const facingRef = useRef<"left" | "right">("left");
  const isPeekingRef = useRef<boolean>(true);
  const blinkTimerRef = useRef<number | null>(null);
  const burstTimerRef = useRef<number | null>(null);
  const [reactTick, setReactTick] = useState(0);
  const [isBlinking, setIsBlinking] = useState(false);
  const [showBurst, setShowBurst] = useState(false);
  const [isPeekingMode, setIsPeekingMode] = useState(true);

  /**
   * 60fps skeletal pose engine with ZERO ghost double-cat cross-fade:
   * - peekMode === true: Shows ONLY Hero sleek peeking head + gripping paws; as duckProgress 0 -> 1,
   *   first the head ducks cleanly DOWN behind Fahmi's photo box (strictly clipped at the top border y=180),
   *   then the two gripping paws release & slip down behind the top edge!
   * - peekMode === false: Shows ONLY the sleek full-body straight-backed side-view cat (walking on real DOM borders
   *   or folded upright sitting on Mari Terhubung)!
   */
  const applyRig = (state: CatRigState) => {
    const dp = Math.min(1, Math.max(0, state.duckProgress));
    const s = Math.min(1, Math.max(0, state.sitBlend));
    const wSit = s;
    const wWalk = Math.max(0, 1 - wSit);

    const sp = state.stridePhase;
    const stepAmp = !state.peekMode && state.isMoving ? wWalk : 0;
    facingRef.current = state.peekMode ? "left" : state.facing;

    if (isPeekingRef.current !== state.peekMode) {
      isPeekingRef.current = state.peekMode;
      setIsPeekingMode(state.peekMode);
    }

    if (flipWrapRef.current) {
      const mirror = !state.peekMode && state.facing === "right";
      flipWrapRef.current.style.transform = mirror ? "scaleX(-1)" : "scaleX(1)";
    }

    // Strict exclusive visibility: NEVER render peeking cat and side-view cat on top of each other!
    if (peekGroupRef.current) {
      peekGroupRef.current.style.display = state.peekMode && dp < 0.995 ? "inline" : "none";
    }
    if (sideRootGroupRef.current) {
      sideRootGroupRef.current.style.display = state.peekMode ? "none" : "inline";
    }

    // 2-stage adorable physical duck behind Hero photo card rim:
    // Stage 1 (dp 0.00..0.72): Sleek head sinks smoothly DOWN behind top rim (clipped cleanly at y=180!)
    // Stage 2 (dp 0.45..1.00): Gripping paws let go of the top bezel & slip down behind the photo card!
    if (state.peekMode) {
      const headDuck = Math.min(1, dp / 0.72);
      const headDropY = headDuck * headDuck * 102;
      if (peekHeadDuckRef.current) {
        peekHeadDuckRef.current.setAttribute("transform", `translate(0, ${headDropY.toFixed(2)})`);
      }

      const pawRelease = Math.max(0, Math.min(1, (dp - 0.42) / 0.50));
      const pawFade = Math.max(0, 1 - pawRelease);
      if (peekPawsDuckRef.current) {
        // Keep gripping paws locked firmly ON the photo card rim (zero downward sliding!) and smoothly fade out
        peekPawsDuckRef.current.setAttribute("transform", "translate(0, 0)");
        peekPawsDuckRef.current.style.opacity = pawFade.toFixed(3);
      }
      return;
    }

    // 1. SLEEK STRAIGHTER TORSO (lowers cleanly into the rounded seated haunch at sitBlend = 1)
    const bodyTx = wSit * 8;
    const bodyTy = wSit * 42;
    const bodyRot = wSit * 36 + wWalk * (Math.sin(sp) * 2.0 * (state.isMoving ? 1 : 0));
    const bodySx = wSit * 0.96 + wWalk * 1.0;
    const bodySy = wSit * 1.02 + wWalk * 1.0;
    if (bodyRigRef.current) {
      bodyRigRef.current.setAttribute(
        "transform",
        pivotTransform(165, 115, bodyTx, bodyTy, bodyRot, bodySx, bodySy)
      );
    }

    // 2. SWEEPING TAIL (curls cleanly behind the seated haunch above y=180)
    const tailTx = wSit * 2;
    const tailTy = wSit * 34;
    const tailRot = wSit * -74 + wWalk * (-16 + Math.sin(sp * 0.5) * 11 * (state.isMoving ? 1 : 0));
    const tailScale = wSit * 0.90 + wWalk * 1.0;
    if (tailRigRef.current) {
      tailRigRef.current.setAttribute(
        "transform",
        pivotTransform(180, 100, tailTx, tailTy, tailRot, tailScale, tailScale)
      );
    }

    // 3. NEAR FRONT LEG (planted straight & flat horizontally at y=180 when sitting!)
    const flSwing = Math.sin(sp) * 21 * stepAmp;
    const flLift = Math.max(0, Math.cos(sp)) * -5 * stepAmp;
    const flRot = wWalk * flSwing;
    const flTy = wWalk * flLift;
    if (frontNearLegRef.current) {
      frontNearLegRef.current.setAttribute(
        "transform",
        pivotTransform(100, 114, wSit * 18, flTy, flRot, 1, 1)
      );
    }

    // 4. FAR FRONT LEG (planted straight & flat horizontally at y=180 when sitting!)
    const frSwing = -Math.sin(sp) * 20 * stepAmp;
    const frLift = Math.max(0, -Math.cos(sp)) * -5 * stepAmp;
    const frRot = wWalk * frSwing;
    const frTy = wWalk * frLift;
    if (frontFarLegRef.current) {
      frontFarLegRef.current.setAttribute(
        "transform",
        pivotTransform(88, 114, wSit * 22, frTy, frRot, 1, 1)
      );
    }

    // 5. NEAR HIND LEG (walking mode; smoothly hands off to dedicated flat-grounded seated haunch!)
    const blSwing = -Math.sin(sp) * 20 * stepAmp;
    const blLift = Math.max(0, -Math.cos(sp)) * -4.5 * stepAmp;
    const blRot = wSit * 26 + wWalk * blSwing;
    const blTy = wSit * 38 + wWalk * blLift;
    const blSy = wSit * 0.66 + wWalk * 1.0;
    const hindWalkOpacity = Math.max(0, Math.min(1, 1 - Math.max(0, (wSit - 0.15) / 0.55)));
    if (backNearLegRef.current) {
      backNearLegRef.current.style.opacity = hindWalkOpacity.toFixed(3);
      backNearLegRef.current.setAttribute(
        "transform",
        pivotTransform(169, 110, wSit * -4, blTy, blRot, wSit * 1.04 + wWalk * 1.0, blSy)
      );
    }

    // 6. FAR HIND LEG (walking mode; fades smoothly into seated haunch!)
    const brSwing = Math.sin(sp) * 19 * stepAmp;
    const brLift = Math.max(0, Math.cos(sp)) * -4.5 * stepAmp;
    const brRot = wSit * 22 + wWalk * brSwing;
    const brTy = wSit * 36 + wWalk * brLift;
    const brSy = wSit * 0.64 + wWalk * 1.0;
    if (backFarLegRef.current) {
      backFarLegRef.current.style.opacity = hindWalkOpacity.toFixed(3);
      backFarLegRef.current.setAttribute(
        "transform",
        pivotTransform(154, 110, wSit * -2, brTy, brRot, 1, brSy)
      );
    }

    // 6b. DEDICATED SEATED HAUNCH & FLAT TUCKED HIND PAW (rests 100% flat on y=180.0 when sitting!)
    if (seatedHaunchRef.current) {
      const haunchOpacity = Math.max(0, Math.min(1, (wSit - 0.20) / 0.55));
      seatedHaunchRef.current.style.opacity = haunchOpacity.toFixed(3);
    }

    // EXACT PAW GROUNDING SOLVER: computes the lowest active paw sole across ALL 4 legs and shifts
    // rootPoseRef so at least 1 planted paw is MATHEMATICALLY welded to y=180.00 on EVERY frame!
    let groundShiftY = 0;
    if (wWalk > 0.01) {
      const yFl = transformedPointY(91, 180, 100, 114, flTy, flRot, 1);
      const yFr = transformedPointY(80, 180, 88, 114, frTy, frRot, 1);
      const yBl = transformedPointY(151, 180, 169, 110, blTy, blRot, blSy);
      const yBr = transformedPointY(136, 180, 154, 110, brTy, brRot, brSy);
      const lowestPawY = Math.max(yFl, yFr, yBl, yBr);
      groundShiftY = wWalk * (180.0 - lowestPawY);
    }
    if (rootPoseRef.current) {
      rootPoseRef.current.setAttribute(
        "transform",
        `translate(0, ${groundShiftY.toFixed(2)}) rotate(${state.tiltDeg.toFixed(2)} 130 112)`
      );
    }

    // 7. SIDE HEAD
    if (headRigRef.current) {
      headRigRef.current.setAttribute(
        "transform",
        pivotTransform(66, 86, wSit * 34, wSit * -8, wSit * -3 + wWalk * -2, 1, 1)
      );
    }
  };

  useImperativeHandle(ref, () => ({ applyRig }));

  useEffect(() => {
    if (variant !== "full") return;
    applyRig({
      peekMode: true,
      duckProgress: 0,
      sitBlend: 0,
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

  // Vivid 60fps cursor eye-tracking on BOTH sleek Hero peeking head AND side-view head
  useEffect(() => {
    if (variant === "mark") return;

    const resetGaze = () => {
      [leftPupilRef, rightPupilRef, peekLeftPupilRef, peekRightPupilRef, headGazeRef, peekHeadGazeRef].forEach(
        (r) => {
          if (r.current) r.current.style.transform = "translate(0px, 0px)";
        }
      );
    };

    if (prefersReducedMotion) {
      resetGaze();
      return;
    }

    let rafId = 0;
    let pointerX = 0;
    let pointerY = 0;
    let hasPointer = false;

    const applyGaze = () => {
      rafId = 0;
      if (!hasPointer || !svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const scaleX = rect.width / 260;
      const scaleY = rect.height / 196;

      // 1. Sleek Hero Peek front eyes
      const pL = computePupilOffset(
        pointerX,
        pointerY,
        rect.left + PEEK_EYES.left.cx * scaleX,
        rect.top + PEEK_EYES.left.cy * scaleY,
        PEEK_EYES.left.maxRx,
        PEEK_EYES.left.maxRy,
        95
      );
      const pR = computePupilOffset(
        pointerX,
        pointerY,
        rect.left + PEEK_EYES.right.cx * scaleX,
        rect.top + PEEK_EYES.right.cy * scaleY,
        PEEK_EYES.right.maxRx,
        PEEK_EYES.right.maxRy,
        95
      );
      if (peekLeftPupilRef.current) {
        peekLeftPupilRef.current.style.transform = `translate(${pL.x.toFixed(3)}px, ${pL.y}px)`;
      }
      if (peekRightPupilRef.current) {
        peekRightPupilRef.current.style.transform = `translate(${pR.x.toFixed(3)}px, ${pR.y}px)`;
      }
      if (peekHeadGazeRef.current) {
        const avgX = ((pL.x + pR.x) * 0.5 * 0.34).toFixed(2);
        const avgY = ((pL.y + pR.y) * 0.5 * 0.25).toFixed(2);
        peekHeadGazeRef.current.style.transform = `translate(${avgX}px, ${avgY}px)`;
      }

      // 2. Side-view walking / sitting eyes
      const mirrored = !isPeekingRef.current && facingRef.current === "right";
      const leftScreenX = mirrored
        ? rect.right - SIDE_EYES.left.cx * scaleX
        : rect.left + SIDE_EYES.left.cx * scaleX;
      const rightScreenX = mirrored
        ? rect.right - SIDE_EYES.right.cx * scaleX
        : rect.left + SIDE_EYES.right.cx * scaleX;

      const sL = computePupilOffset(
        pointerX,
        pointerY,
        leftScreenX,
        rect.top + SIDE_EYES.left.cy * scaleY,
        SIDE_EYES.left.maxRx,
        SIDE_EYES.left.maxRy,
        95
      );
      const sR = computePupilOffset(
        pointerX,
        pointerY,
        rightScreenX,
        rect.top + SIDE_EYES.right.cy * scaleY,
        SIDE_EYES.right.maxRx,
        SIDE_EYES.right.maxRy,
        95
      );

      const dirSign = mirrored ? -1 : 1;
      if (leftPupilRef.current) {
        leftPupilRef.current.style.transform = `translate(${(sL.x * dirSign).toFixed(3)}px, ${sL.y}px)`;
      }
      if (rightPupilRef.current) {
        rightPupilRef.current.style.transform = `translate(${(sR.x * dirSign).toFixed(3)}px, ${sR.y}px)`;
      }
      if (headGazeRef.current) {
        const avgX = ((sL.x + sR.x) * 0.5 * dirSign * 0.42).toFixed(2);
        const avgY = ((sL.y + sR.y) * 0.5 * 0.34).toFixed(2);
        headGazeRef.current.style.transform = `translate(${avgX}px, ${avgY}px)`;
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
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
    if (!interactive || variant === "mark") return;
    playCatChirp();
    if (prefersReducedMotion) return;
    if (blinkTimerRef.current) window.clearTimeout(blinkTimerRef.current);
    if (burstTimerRef.current) window.clearTimeout(burstTimerRef.current);

    setReactTick((n) => n + 1);
    setIsBlinking(true);
    setShowBurst(true);

    blinkTimerRef.current = window.setTimeout(() => setIsBlinking(false), 195);
    burstTimerRef.current = window.setTimeout(() => setShowBurst(false), 450);
  };

/** Subtle 4-point Cosmic Garou starburst helper path centered at (cx, cy) */
function star4Path(cx: number, cy: number, r: number, inner = 0.24) {
  const k = r * inner;
  return `M ${cx} ${cy - r} Q ${cx + k} ${cy - k} ${cx + r} ${cy} Q ${cx + k} ${cy + k} ${cx} ${cy + r} Q ${cx - k} ${cy + k} ${cx - r} ${cy} Q ${cx - k} ${cy - k} ${cx} ${cy - r} Z`;
}

/** Living twinkling Garou star layer placed neatly inside any clipped body part (very subtle deep-abyss shimmer) */
function CosmicTwinkleLayer({ mode }: { mode: "torso" | "head" | "peek" | "haunch" }) {
  if (mode === "torso") {
    return (
      <g pointerEvents="none" opacity="0.34">
        <g className="vr-twinkle-a">
          <path d={star4Path(136, 106, 3.8, 0.2)} fill="#E2E8F0" />
          <circle cx="114" cy="100" r="1.0" fill="#BAE6FD" />
          <circle cx="160" cy="104" r="0.95" fill="#F5D0FE" />
          <circle cx="178" cy="112" r="0.8" fill="#E2E8F0" />
          <circle cx="96" cy="114" r="0.75" fill="#FDE68A" />
        </g>
        <g className="vr-twinkle-b">
          <path d={star4Path(156, 114, 2.9, 0.22)} fill="#BAE6FD" />
          <circle cx="122" cy="116" r="0.85" fill="#F5D0FE" />
          <circle cx="145" cy="94" r="0.75" fill="#E2E8F0" />
          <circle cx="172" cy="97" r="0.8" fill="#93C5FD" />
          <circle cx="88" cy="103" r="0.7" fill="#FDA4AF" />
        </g>
      </g>
    );
  }
  if (mode === "head") {
    return (
      <g pointerEvents="none" opacity="0.28">
        <g className="vr-twinkle-a">
          <path d={star4Path(66, 67, 2.9, 0.22)} fill="#E2E8F0" />
          <circle cx="48" cy="68" r="0.8" fill="#BAE6FD" />
          <circle cx="84" cy="67" r="0.8" fill="#F5D0FE" />
          <circle cx="42" cy="102" r="0.7" fill="#E2E8F0" />
        </g>
        <g className="vr-twinkle-b">
          <path d={star4Path(82, 103, 2.1, 0.22)} fill="#BAE6FD" />
          <circle cx="54" cy="109" r="0.7" fill="#FDE68A" />
          <circle cx="77" cy="60" r="0.7" fill="#FDA4AF" />
          <circle cx="38" cy="62" r="0.65" fill="#E2E8F0" />
        </g>
      </g>
    );
  }
  if (mode === "haunch") {
    return (
      <g pointerEvents="none" opacity="0.32">
        <g className="vr-twinkle-a">
          <path d={star4Path(172, 152, 3.1, 0.22)} fill="#E2E8F0" />
          <circle cx="156" cy="166" r="0.85" fill="#BAE6FD" />
          <circle cx="184" cy="164" r="0.75" fill="#F5D0FE" />
        </g>
        <g className="vr-twinkle-b">
          <circle cx="164" cy="138" r="0.8" fill="#FDE68A" />
          <circle cx="144" cy="174" r="0.7" fill="#E2E8F0" />
          <circle cx="177" cy="171" r="0.75" fill="#93C5FD" />
        </g>
      </g>
    );
  }
  return (
    <g pointerEvents="none" opacity="0.26">
      <g className="vr-twinkle-a">
        <path d={star4Path(130, 128, 3.0, 0.2)} fill="#E2E8F0" />
        <circle cx="110" cy="127" r="0.8" fill="#BAE6FD" />
        <circle cx="150" cy="129" r="0.75" fill="#F5D0FE" />
        <circle cx="111" cy="168" r="0.7" fill="#E2E8F0" />
      </g>
      <g className="vr-twinkle-b">
        <path d={star4Path(146, 166, 2.2, 0.22)} fill="#BAE6FD" />
        <circle cx="118" cy="133" r="0.65" fill="#FDA4AF" />
        <circle cx="142" cy="124" r="0.7" fill="#93C5FD" />
        <circle cx="104" cy="163" r="0.65" fill="#FDE68A" />
      </g>
    </g>
  );
}

const COSMIC_STATIC_STARS: Array<[number, number, number, string, number]> = [
  // [cx, cy, r, color, opacity] - curated balanced deep-space starfield (zero muddy clutter)
  [18, 46, 0.65, "#FFFFFF", 0.72],
  [36, 56, 0.9, "#BAE6FD", 0.85],
  [44, 69, 0.6, "#F5D0FE", 0.78],
  [52, 62, 1.0, "#FFFFFF", 0.92],
  [58, 72, 0.55, "#FDE68A", 0.8],
  [68, 63, 0.7, "#93C5FD", 0.82],
  [75, 69, 0.95, "#FFFFFF", 0.88],
  [88, 61, 0.65, "#F5D0FE", 0.8],
  [95, 72, 0.55, "#BAE6FD", 0.72],
  [40, 99, 0.75, "#FFFFFF", 0.84],
  [48, 108, 0.95, "#BAE6FD", 0.9],
  [64, 111, 0.7, "#F5D0FE", 0.82],
  [76, 106, 0.6, "#FFFFFF", 0.76],
  [86, 102, 0.95, "#FDA4AF", 0.85],
  [94, 108, 0.55, "#FFFFFF", 0.75],
  // Torso cosmic belt
  [82, 99, 0.7, "#FFFFFF", 0.82],
  [91, 95, 1.0, "#93C5FD", 0.9],
  [102, 92, 0.65, "#F5D0FE", 0.8],
  [108, 105, 0.9, "#FFFFFF", 0.88],
  [114, 118, 0.65, "#BAE6FD", 0.78],
  [119, 98, 1.15, "#FFFFFF", 0.94],
  [124, 109, 0.7, "#FDA4AF", 0.84],
  [129, 93, 0.8, "#FDE68A", 0.86],
  [132, 116, 0.95, "#BAE6FD", 0.9],
  [141, 97, 0.65, "#FFFFFF", 0.82],
  [146, 114, 1.05, "#F5D0FE", 0.92],
  [151, 101, 0.75, "#93C5FD", 0.84],
  [157, 119, 0.6, "#FFFFFF", 0.74],
  [163, 96, 1.0, "#FFFFFF", 0.9],
  [168, 110, 0.85, "#FDE68A", 0.88],
  [175, 102, 1.1, "#BAE6FD", 0.94],
  [181, 115, 0.75, "#F5D0FE", 0.84],
  [187, 105, 0.65, "#FFFFFF", 0.78],
  // Front legs
  [88, 130, 0.7, "#BAE6FD", 0.8],
  [95, 126, 0.95, "#FFFFFF", 0.88],
  [102, 134, 0.6, "#F5D0FE", 0.8],
  [97, 144, 0.85, "#FFFFFF", 0.86],
  [92, 152, 0.65, "#93C5FD", 0.8],
  [99, 160, 0.9, "#F5D0FE", 0.85],
  [94, 169, 0.7, "#FFFFFF", 0.84],
  [82, 142, 0.65, "#BAE6FD", 0.76],
  [84, 158, 0.75, "#FFFFFF", 0.82],
  [80, 171, 0.6, "#F5D0FE", 0.76],
  // Hind legs & seated haunch area
  [154, 132, 0.75, "#FFFFFF", 0.84],
  [164, 124, 0.95, "#BAE6FD", 0.9],
  [172, 135, 0.65, "#F5D0FE", 0.8],
  [160, 146, 1.0, "#FFFFFF", 0.92],
  [176, 145, 0.85, "#FDA4AF", 0.86],
  [185, 152, 0.9, "#93C5FD", 0.9],
  [166, 160, 0.7, "#FDE68A", 0.86],
  [150, 168, 0.8, "#FFFFFF", 0.84],
  [140, 175, 0.65, "#BAE6FD", 0.8],
  [158, 172, 0.95, "#F5D0FE", 0.88],
  [173, 168, 0.75, "#FFFFFF", 0.86],
  [182, 170, 0.65, "#BAE6FD", 0.82],
  // Tail arc
  [196, 114, 0.85, "#FFFFFF", 0.88],
  [208, 124, 1.05, "#BAE6FD", 0.92],
  [215, 136, 0.8, "#F5D0FE", 0.86],
  [213, 150, 1.0, "#FFFFFF", 0.92],
  [206, 163, 0.75, "#FDA4AF", 0.85],
  [196, 172, 0.9, "#93C5FD", 0.88],
  [182, 176, 0.7, "#FFFFFF", 0.84],
  // Hero Peek face & paws (x:74..186, y:112..190)
  [104, 124, 0.75, "#BAE6FD", 0.86],
  [116, 129, 0.95, "#FFFFFF", 0.9],
  [125, 123, 0.65, "#F5D0FE", 0.82],
  [136, 131, 0.85, "#93C5FD", 0.88],
  [145, 124, 0.95, "#FFFFFF", 0.92],
  [154, 131, 0.7, "#FDA4AF", 0.84],
  [106, 162, 0.8, "#FFFFFF", 0.88],
  [115, 171, 0.7, "#BAE6FD", 0.84],
  [123, 165, 0.6, "#FDE68A", 0.8],
  [139, 173, 0.85, "#F5D0FE", 0.88],
  [149, 164, 0.9, "#FFFFFF", 0.9],
  [156, 174, 0.65, "#93C5FD", 0.84],
  [82, 180, 0.7, "#BAE6FD", 0.82],
  [89, 178, 0.6, "#FFFFFF", 0.85],
  [171, 178, 0.65, "#F5D0FE", 0.82],
  [179, 181, 0.7, "#FFFFFF", 0.85],
];

const renderDefs = () => (
    <defs>
      <radialGradient id={`voidCoat-${uid}`} cx="46%" cy="54%" r="74%">
        <stop offset="0%" stopColor="#1B0A47" />
        <stop offset="48%" stopColor="#0C0622" />
        <stop offset="84%" stopColor="#060411" />
        <stop offset="100%" stopColor="#04030A" />
      </radialGradient>

      {/* Cosmic Garou deep-space nebula blooms (smooth GPU radial gradients, zero slow blur filters) */}
      <radialGradient id={`nebBlue-${uid}`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.62" />
        <stop offset="38%" stopColor="#2563EB" stopOpacity="0.42" />
        <stop offset="72%" stopColor="#1E1B4B" stopOpacity="0.18" />
        <stop offset="100%" stopColor="#03010A" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`nebMagenta-${uid}`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#F0ABFC" stopOpacity="0.58" />
        <stop offset="36%" stopColor="#C026D3" stopOpacity="0.38" />
        <stop offset="70%" stopColor="#581C87" stopOpacity="0.16" />
        <stop offset="100%" stopColor="#03010A" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`nebViolet-${uid}`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#A855F7" stopOpacity="0.52" />
        <stop offset="45%" stopColor="#5B21B6" stopOpacity="0.3" />
        <stop offset="100%" stopColor="#03010A" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`nebCrimson-${uid}`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FB7185" stopOpacity="0.44" />
        <stop offset="44%" stopColor="#BE185D" stopOpacity="0.24" />
        <stop offset="100%" stopColor="#03010A" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`galCore-${uid}`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
        <stop offset="28%" stopColor="#E0F2FE" stopOpacity="0.88" />
        <stop offset="62%" stopColor="#38BDF8" stopOpacity="0.34" />
        <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`galCorePink-${uid}`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
        <stop offset="28%" stopColor="#FAE8FF" stopOpacity="0.88" />
        <stop offset="62%" stopColor="#E879F9" stopOpacity="0.36" />
        <stop offset="100%" stopColor="#C026D3" stopOpacity="0" />
      </radialGradient>

      {/* Seamless Cosmic Garou galaxy pattern mapped across every limb in userSpaceOnUse coordinates */}
      <pattern
        id={`cosmicBody-${uid}`}
        patternUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="260"
        height="196"
      >
        <rect width="260" height="196" fill="#03010A" />

        {/* Layered deep-space nebula clouds */}
        <ellipse cx="136" cy="106" rx="48" ry="22" fill={`url(#nebBlue-${uid})`} transform="rotate(-10 136 106)" />
        <ellipse cx="164" cy="108" rx="34" ry="24" fill={`url(#nebMagenta-${uid})`} />
        <ellipse cx="102" cy="104" rx="28" ry="22" fill={`url(#nebViolet-${uid})`} />
        <ellipse cx="144" cy="118" rx="20" ry="12" fill={`url(#nebCrimson-${uid})`} />
        {/* Head nebula clouds (both side-view & hero peek) */}
        <ellipse cx="66" cy="66" rx="30" ry="18" fill={`url(#nebBlue-${uid})`} />
        <ellipse cx="78" cy="103" rx="26" ry="16" fill={`url(#nebMagenta-${uid})`} />
        <ellipse cx="50" cy="104" rx="22" ry="16" fill={`url(#nebViolet-${uid})`} />
        <ellipse cx="130" cy="129" rx="30" ry="17" fill={`url(#nebBlue-${uid})`} />
        <ellipse cx="130" cy="166" rx="28" ry="16" fill={`url(#nebMagenta-${uid})`} />
        {/* Legs, haunch, and tail nebula clouds */}
        <ellipse cx="96" cy="148" rx="18" ry="30" fill={`url(#nebViolet-${uid})`} />
        <ellipse cx="96" cy="156" rx="16" ry="16" fill={`url(#nebBlue-${uid})`} />
        <ellipse cx="168" cy="152" rx="30" ry="28" fill={`url(#nebViolet-${uid})`} />
        <ellipse cx="174" cy="154" rx="22" ry="18" fill={`url(#nebMagenta-${uid})`} />
        <ellipse cx="152" cy="170" rx="22" ry="14" fill={`url(#nebBlue-${uid})`} />
        <ellipse cx="206" cy="142" rx="26" ry="36" fill={`url(#nebBlue-${uid})`} />
        <ellipse cx="196" cy="168" rx="28" ry="18" fill={`url(#nebMagenta-${uid})`} />

        {/* Signature Cosmic Garou tilted oval spiral galaxies */}
        <g transform="translate(136, 106) rotate(-14)">
          <ellipse rx="22" ry="5.5" fill={`url(#nebBlue-${uid})`} opacity="0.9" />
          <ellipse rx="14" ry="2.6" fill={`url(#galCore-${uid})`} />
          <ellipse rx="4.2" ry="2.2" fill="#FFFFFF" opacity="0.95" />
        </g>
        <g transform="translate(166, 114) rotate(18)">
          <ellipse rx="13" ry="3.8" fill={`url(#nebCrimson-${uid})`} opacity="0.9" />
          <ellipse rx="8.5" ry="1.9" fill={`url(#galCorePink-${uid})`} />
          <ellipse rx="2.8" ry="1.5" fill="#FFFFFF" opacity="0.92" />
        </g>
        <g transform="translate(66, 65) rotate(-11)">
          <ellipse rx="15" ry="4.0" fill={`url(#nebBlue-${uid})`} opacity="0.9" />
          <ellipse rx="9.5" ry="2.0" fill={`url(#galCore-${uid})`} />
          <ellipse rx="2.8" ry="1.6" fill="#FFFFFF" opacity="0.95" />
        </g>
        <g transform="translate(172, 152) rotate(22)">
          <ellipse rx="16" ry="4.5" fill={`url(#nebMagenta-${uid})`} opacity="0.88" />
          <ellipse rx="10" ry="2.2" fill={`url(#galCorePink-${uid})`} />
          <ellipse rx="3.0" ry="1.6" fill="#FFFFFF" opacity="0.92" />
        </g>
        <g transform="translate(211, 144) rotate(72)">
          <ellipse rx="14" ry="3.6" fill={`url(#nebBlue-${uid})`} opacity="0.88" />
          <ellipse rx="8.5" ry="1.8" fill={`url(#galCore-${uid})`} />
        </g>
        <g transform="translate(130, 128) rotate(-8)">
          <ellipse rx="16" ry="4.0" fill={`url(#nebBlue-${uid})`} opacity="0.9" />
          <ellipse rx="9.5" ry="2.0" fill={`url(#galCore-${uid})`} />
          <ellipse rx="3.0" ry="1.6" fill="#FFFFFF" opacity="0.95" />
        </g>
        <g transform="translate(97, 150) rotate(68)">
          <ellipse rx="10" ry="2.8" fill={`url(#nebMagenta-${uid})`} opacity="0.82" />
          <ellipse rx="6" ry="1.4" fill={`url(#galCorePink-${uid})`} />
        </g>

        {/* Curated Cosmic Garou pinpoint & colored stars */}
        {COSMIC_STATIC_STARS.map(([cx, cy, r, fill, op], idx) => (
          <circle key={idx} cx={cx} cy={cy} r={r} fill={fill} opacity={Number((op * 0.48).toFixed(2))} />
        ))}

        {/* Crisp static 4-point starburst accents */}
        <path d={star4Path(112, 102, 2.5, 0.22)} fill="#E0F2FE" opacity="0.42" />
        <path d={star4Path(158, 101, 2.2, 0.22)} fill="#FAE8FF" opacity="0.4" />
        <path d={star4Path(50, 109, 2.0, 0.22)} fill="#E2E8F0" opacity="0.38" />
        <path d={star4Path(110, 165, 2.0, 0.22)} fill="#E0F2FE" opacity="0.38" />
        <path d={star4Path(146, 170, 2.2, 0.22)} fill="#FAE8FF" opacity="0.4" />
        <path d={star4Path(202, 168, 2.3, 0.22)} fill="#E2E8F0" opacity="0.4" />
        <path d={star4Path(95, 162, 1.9, 0.22)} fill="#E2E8F0" opacity="0.38" />

        {/* Deep dark void dimmer + eye vignettes so eyes, fang, whiskers, claws & outline lead unmistakably */}
        <rect width="260" height="196" fill="#03010A" opacity="0.72" />
        <ellipse cx="62" cy="84" rx="30" ry="13" fill="#020107" opacity="0.72" />
        <ellipse cx="130" cy="149" rx="31" ry="13" fill="#020107" opacity="0.72" />
      </pattern>

      {/* Slightly dimmer deep-space cosmic fill for far/background limbs so depth reads cleanly */}
      <pattern
        id={`cosmicFar-${uid}`}
        patternUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="260"
        height="196"
      >
        <rect width="260" height="196" fill={`url(#cosmicBody-${uid})`} />
        <rect width="260" height="196" fill="#050212" opacity="0.46" />
      </pattern>

      {/* Clip paths for living twinkling Garou star overlays */}
      <clipPath id={`torsoTwinkleClip-${uid}`}>
        <path d="M 74 96 C 94 87 132 85 168 89 C 187 92 197 104 191 121 C 184 131 168 130 152 124 C 136 119 120 119 106 125 C 92 131 78 128 74 116 Z" />
      </clipPath>
      <clipPath id={`sideHeadTwinkleClip-${uid}`}>
        <path d="M 32 76 C 27 62 27 48 32 40 C 42 44 50 51 55 58 C 63 56 72 56 79 58 C 85 50 93 42 103 38 C 107 47 107 62 102 76 C 107 88 103 102 93 110 C 82 117 70 119 59 118 C 48 117 38 112 32 103 C 27 94 28 84 32 76 Z" />
      </clipPath>
      <clipPath id={`peekHeadTwinkleClip-${uid}`}>
        <path d="M 100 182 C 94 171 93 155 96 141 C 91 126 92 110 98 102 C 108 107 115 114 120 120 C 126 118 134 118 140 120 C 145 114 152 107 162 102 C 168 110 169 126 164 141 C 167 155 166 171 160 182 Z" />
      </clipPath>
      <clipPath id={`haunchTwinkleClip-${uid}`}>
        <path d="M 146 138 C 156 126 178 128 189 144 C 195 154 195 167 190 175 C 186 179.5 178 180 166 180 L 134 180 C 125 180 124 174 131 171 C 137 169 144 168 148 164 C 144 156 142 145 146 138 Z" />
      </clipPath>
      <linearGradient id={`voidSmoke-${uid}`} x1="35%" y1="100%" x2="70%" y2="0%">
        <stop offset="0%" stopColor="#060312" />
        <stop offset="46%" stopColor="#1E0B4B" />
        <stop offset="82%" stopColor="#7C3AED" />
        <stop offset="100%" stopColor="#C084FC" stopOpacity="0.9" />
      </linearGradient>
      <filter id={`silhouetteOutline-${uid}`} x="-16%" y="-18%" width="132%" height="136%">
        <feMorphology in="SourceAlpha" operator="dilate" radius="1.45" result="expanded" />
        <feFlood floodColor="#8B5CF6" floodOpacity="0.92" result="outlineColor" />
        <feComposite in="outlineColor" in2="expanded" operator="in" result="crispOutline" />
        <feMerge>
          <feMergeNode in="crispOutline" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <radialGradient id={`predatorIris-${uid}`} cx="50%" cy="54%" r="65%">
        <stop offset="0%" stopColor="#FAF5FF" />
        <stop offset="46%" stopColor="#D8B4FE" />
        <stop offset="82%" stopColor="#A855F7" />
        <stop offset="100%" stopColor="#581C87" />
      </radialGradient>
      <filter id={`eyeGlow-${uid}`} x="-35%" y="-35%" width="170%" height="170%">
        <feDropShadow dx="0" dy="0" stdDeviation="2.4" floodColor="#C084FC" floodOpacity="0.92" />
      </filter>
      {/* Clips peeking head strictly at the Hero photo card's exact top border (y=180.0) so it sits 0px flush and ducks behind the card */}
      <clipPath id={`heroRimClip-${uid}`}>
        <rect x="0" y="-40" width="260" height="220" />
      </clipPath>
      <clipPath id={`sideEyeClipL-${uid}`}>
        <path d={SIDE_EYES.left.eyePath} />
      </clipPath>
      <clipPath id={`sideEyeClipR-${uid}`}>
        <path d={SIDE_EYES.right.eyePath} />
      </clipPath>
      <clipPath id={`peekEyeClipL-${uid}`}>
        <path d={PEEK_EYES.left.eyePath} />
      </clipPath>
      <clipPath id={`peekEyeClipR-${uid}`}>
        <path d={PEEK_EYES.right.eyePath} />
      </clipPath>
    </defs>
  );

  const renderEyes = (
    left: EyeSpec,
    right: EyeSpec,
    clipLId: string,
    clipRId: string,
    lRef: React.RefObject<SVGGElement | null>,
    rRef: React.RefObject<SVGGElement | null>,
    exposeDataAttrs: boolean
  ) => {
    if (isBlinking) {
      return (
        <g data-eyes-closed={exposeDataAttrs ? "true" : undefined}>
          <path d={left.blinkPath} fill="none" stroke="#C084FC" strokeWidth="2.6" strokeLinecap="round" />
          <path d={right.blinkPath} fill="none" stroke="#C084FC" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      );
    }

    return (
      <g>
        <path d={left.eyePath} fill={`url(#predatorIris-${uid})`} filter={`url(#eyeGlow-${uid})`} />
        <g clipPath={`url(#${clipLId})`}>
          <g ref={lRef} data-pupil={exposeDataAttrs ? "left" : undefined} style={{ willChange: "transform" }}>
            <path
              d={`M ${left.cx} ${left.cy - left.slitHalfH} Q ${left.cx + left.slitHalfW * 1.45} ${left.cy} ${left.cx} ${left.cy + left.slitHalfH} Q ${left.cx - left.slitHalfW * 1.45} ${left.cy} ${left.cx} ${left.cy - left.slitHalfH} Z`}
              fill="#05010D"
            />
            <circle cx={left.cx + left.glintDx} cy={left.cy + left.glintDy} r={left.glintR} fill="#FFFFFF" />
          </g>
        </g>
        <path d={left.browPath} fill="none" stroke="#030107" strokeWidth="2.5" strokeLinecap="round" />

        <path d={right.eyePath} fill={`url(#predatorIris-${uid})`} filter={`url(#eyeGlow-${uid})`} />
        <g clipPath={`url(#${clipRId})`}>
          <g ref={rRef} data-pupil={exposeDataAttrs ? "right" : undefined} style={{ willChange: "transform" }}>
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

  if (variant === "mark") {
    return (
      <svg viewBox="0 0 64 64" width="30" height="30" aria-hidden="true" className={className}>
        {renderDefs()}
        <g transform="rotate(-2 32 34)">
          <path
            d="M14 29 C10 21 9 13 12 8 C18 11 23 15 26 20 C30 19 35 19 39 20 C42 15 48 10 54 8 C56 14 55 22 51 30 C54 37 52 45 46 50 C40 54 35 55 32 55 C28 55 22 53 17 49 C11 44 10 36 14 29 Z"
            fill="#04020C"
            stroke="#8B5CF6"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <ellipse cx="26" cy="28" rx="9" ry="5" fill={`url(#nebBlue-${uid})`} opacity="0.25" />
          <ellipse cx="42" cy="44" rx="10" ry="6" fill={`url(#nebMagenta-${uid})`} opacity="0.22" />
          <circle cx="22" cy="27" r="0.8" fill="#BAE6FD" opacity="0.38" />
          <circle cx="33" cy="24" r="0.9" fill="#E2E8F0" opacity="0.4" />
          <circle cx="43" cy="27" r="0.75" fill="#F5D0FE" opacity="0.36" />
          <circle cx="21" cy="47" r="0.75" fill="#E2E8F0" opacity="0.38" />
          <circle cx="44" cy="46" r="0.8" fill="#BAE6FD" opacity="0.38" />
          <path d="M16 25 C14 20 14 15 15 13 C19 15 22 18 24 22 Z" fill="#6D28D9" opacity="0.65" />
          <path d="M49 25 C51 19 51 15 50 13 C46 15 43 18 41 22 Z" fill="#9333EA" opacity="0.72" />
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
          transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
          willChange: "transform",
        }}
      >
        <svg
          ref={svgRef}
          viewBox="0 0 260 196"
          aria-hidden="true"
          className="w-full h-auto block select-none overflow-visible"
        >
          {renderDefs()}

          {/* ========================================================================
              POSE 1: SLEEK HERO PEEK (slim head clipped cleanly behind top rim y=180 + two paws draping OVER rim to y=189!)
              ======================================================================== */}
          <g ref={peekGroupRef}>
            {/* Head ducks strictly BEHIND the Hero photo box border line (heroRimClip ends at y=180.5!) */}
            <g clipPath={`url(#heroRimClip-${uid})`}>
              <g ref={peekHeadDuckRef} filter={`url(#silhouetteOutline-${uid})`}>
                <g ref={peekHeadGazeRef} style={{ willChange: "transform" }}>
                  <motion.g
                    key={`pk-react-${reactTick}`}
                    initial={false}
                    animate={
                      reactTick > 0 && !prefersReducedMotion
                        ? { y: [0, -7, 0], rotate: [0, -3, 3, 0] }
                        : { y: 0, rotate: 0 }
                    }
                    transition={{ duration: 0.34, ease: "easeOut" }}
                    style={{ transformOrigin: "130px 154px" }}
                  >
                    <AiryEarVoidWisps fillId={`voidSmoke-${uid}`} mode="peek" />

                    {/* Slim tapered feline head (70px cheekbones tapering cleanly to 60px jaw) filled with Cosmic Garou galaxy */}
                    <path
                      d="M 100 182 C 94 171 93 155 96 141 C 91 126 92 110 98 102 C 108 107 115 114 120 120 C 126 118 134 118 140 120 C 145 114 152 107 162 102 C 168 110 169 126 164 141 C 167 155 166 171 160 182 Z"
                      fill={`url(#cosmicBody-${uid})`}
                    />
                    <g clipPath={`url(#peekHeadTwinkleClip-${uid})`}>
                      <CosmicTwinkleLayer mode="peek" />
                    </g>

                    {/* Sleek outward-angled feline inner ear hollows */}
                    <path d="M 101 130 C 98 122 98 114 101 109 C 107 113 112 118 115 124 Z" fill="#6D28D9" opacity="0.65" />
                    <path d="M 159 130 C 162 122 162 114 159 109 C 153 113 148 118 145 124 Z" fill="#9333EA" opacity="0.72" />

                    {/* Delicate feline whiskers */}
                    <path
                      d="M 78 157 L 94 160 M 80 165 L 95 165 M 166 160 L 182 157 M 165 165 L 180 165"
                      stroke="#8B5CF6"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      opacity="0.9"
                    />

                    {renderEyes(
                      PEEK_EYES.left,
                      PEEK_EYES.right,
                      `peekEyeClipL-${uid}`,
                      `peekEyeClipR-${uid}`,
                      peekLeftPupilRef,
                      peekRightPupilRef,
                      isPeekingMode
                    )}

                    {/* Tiny violet nose + sleek smirk + white fang */}
                    <polygon points="130,160 133.2,162.4 130,164.2 126.8,162.4" fill="#C084FC" />
                    <path
                      d="M 121 169 Q 130 173 139 169"
                      fill="none"
                      stroke="#C4B5FD"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      opacity="0.9"
                    />
                    <polygon points="134,170.2 136.6,169.4 135.6,174.4" fill="#F8F7FC" />
                  </motion.g>
                </g>
              </g>
            </g>

            {/* Two dainty paws physically DRAPING OVER the top rim (y=173..189, overlapping 9px IN FRONT of photo bezel!) */}
            <g ref={peekPawsDuckRef} filter={`url(#silhouetteOutline-${uid})`}>
              {/* Left gripping paw hugging photo card bezel */}
              <path
                d="M 72 181 C 72 173 80 171 89 173 C 95 175 97 180 96 186 C 95 189 89 190 82 189 C 75 189 72 186 72 181 Z"
                fill={`url(#cosmicBody-${uid})`}
              />
              <path
                d="M 79 183 L 79 189 M 85 183 L 85 189 M 91 183 L 91 188"
                stroke="#C4B5FD"
                strokeWidth="1.2"
                strokeLinecap="round"
                opacity="0.85"
              />

              {/* Right gripping paw hugging photo card bezel */}
              <path
                d="M 188 181 C 188 173 180 171 171 173 C 165 175 163 180 164 186 C 165 189 171 190 178 189 C 185 189 188 186 188 181 Z"
                fill={`url(#cosmicBody-${uid})`}
              />
              <path
                d="M 181 183 L 181 189 M 175 183 L 175 189 M 169 183 L 169 188"
                stroke="#C4B5FD"
                strokeWidth="1.2"
                strokeLinecap="round"
                opacity="0.85"
              />
            </g>
          </g>

          {/* ========================================================================
              POSE 2 & 3: FULL SIDE-VIEW SLEEK CAT (straighter back, slender legs, border walker + upright Mari Terhubung sitter!)
              ======================================================================== */}
          {!peekOnly && (
          <g ref={sideRootGroupRef} style={{ display: "none" }}>
            <g ref={rootPoseRef} filter={`url(#silhouetteOutline-${uid})`}>
              <g ref={backFarLegRef}>
                <path
                  d="M 142 108 C 142 94 168 94 169 112 C 170 124 167 135 162 144 C 158 153 151 167 148 176 C 147 179 144 180 140 180 L 133 180 C 127 180 128 174 135 171 C 139 169 147 155 151 144 C 143 136 140 123 142 108 Z"
                  fill={`url(#cosmicFar-${uid})`}
                />
              </g>

              <g ref={frontFarLegRef}>
                <path
                  d="M 80 112 C 80 99 98 99 98 113 C 97 128 94 148 92 168 C 91 176 88 180 84 180 L 76 180 C 70 180 71 174 77 171 C 81 169 83 158 83 144 C 83 130 80 122 80 112 Z"
                  fill={`url(#cosmicFar-${uid})`}
                />
              </g>

              <g ref={tailRigRef}>
                <AiryTailVoidLoop fillId={`voidSmoke-${uid}`} />
                <path
                  d="M 176 97 C 210 103 229 131 219 162 C 211 181 185 186 169 179 C 161 175 164 166 175 168 C 190 170 201 160 204 144 C 206 124 192 114 173 111 Z"
                  fill={`url(#cosmicBody-${uid})`}
                />
                <path
                  d="M 196 112 C 209 124 212 145 204 162"
                  fill="none"
                  stroke="#9333EA"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                  opacity="0.4"
                />
              </g>

              <g ref={bodyRigRef}>
                <AiryBackVoidTendrils fillId={`voidSmoke-${uid}`} />
                <path
                  d="M 74 96 C 94 87 132 85 168 89 C 187 92 197 104 191 121 C 184 131 168 130 152 124 C 136 119 120 119 106 125 C 92 131 78 128 74 116 Z"
                  fill={`url(#cosmicBody-${uid})`}
                />
                <g clipPath={`url(#torsoTwinkleClip-${uid})`}>
                  <CosmicTwinkleLayer mode="torso" />
                </g>
                <path
                  d="M 106 96 C 128 93 150 94 171 99"
                  fill="none"
                  stroke="#7C3AED"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  opacity="0.34"
                />
              </g>

              {/* Dedicated smooth seated haunch & flat tucked hind paw resting cleanly on y=180.0 */}
              <g ref={seatedHaunchRef} style={{ opacity: 0 }}>
                <path
                  d="M 146 138 C 156 126 178 128 189 144 C 195 154 195 167 190 175 C 186 179.5 178 180 166 180 L 134 180 C 125 180 124 174 131 171 C 137 169 144 168 148 164 C 144 156 142 145 146 138 Z"
                  fill={`url(#cosmicBody-${uid})`}
                />
                <g clipPath={`url(#haunchTwinkleClip-${uid})`}>
                  <CosmicTwinkleLayer mode="haunch" />
                </g>
                <path
                  d="M 155 141 C 166 136 180 142 184 155"
                  fill="none"
                  stroke="#7C3AED"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  opacity="0.38"
                />
                <path
                  d="M 132 176 L 133 180 M 138 176 L 138.5 180"
                  stroke="#9D84D6"
                  strokeWidth="1.1"
                  strokeLinecap="round"
                  opacity="0.72"
                />
              </g>

              <g ref={backNearLegRef}>
                <path
                  d="M 156 108 C 156 93 184 93 185 112 C 186 125 183 136 177 145 C 173 154 166 167 163 176 C 162 179 159 180 155 180 L 148 180 C 142 180 143 173 150 170 C 155 168 162 155 166 145 C 158 137 154 124 156 108 Z"
                  fill={`url(#cosmicBody-${uid})`}
                />
                <path d="M 148 176 L 149 180 M 153 176 L 154 180" stroke="#9D84D6" strokeWidth="1.1" strokeLinecap="round" opacity="0.72" />
              </g>

              <g ref={frontNearLegRef}>
                <path
                  d="M 91 112 C 91 98 110 98 110 113 C 109 128 106 148 103.5 168 C 102.5 175 100 180 95 180 L 87 180 C 81 180 82 173 88 170 C 92.5 168 94.5 158 94.5 144 C 94.5 130 91 122 91 112 Z"
                  fill={`url(#cosmicBody-${uid})`}
                />
                <path d="M 87 176 L 87 180 M 92 176 L 92.5 180" stroke="#C4B5FD" strokeWidth="1.1" strokeLinecap="round" opacity="0.82" />
              </g>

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
                    <AiryEarVoidWisps fillId={`voidSmoke-${uid}`} mode="side" />

                    <path
                      d="M 32 76 C 27 62 27 48 32 40 C 42 44 50 51 55 58 C 63 56 72 56 79 58 C 85 50 93 42 103 38 C 107 47 107 62 102 76 C 107 88 103 102 93 110 C 82 117 70 119 59 118 C 48 117 38 112 32 103 C 27 94 28 84 32 76 Z"
                      fill={`url(#cosmicBody-${uid})`}
                    />
                    <g clipPath={`url(#sideHeadTwinkleClip-${uid})`}>
                      <CosmicTwinkleLayer mode="head" />
                    </g>

                    <path d="M 37 64 C 34 57 34 50 36 46 C 43 49 48 54 51 60 Z" fill="#6D28D9" opacity="0.62" />
                    <path d="M 85 61 C 89 54 94 48 100 45 C 101 51 100 58 96 65 Z" fill="#9333EA" opacity="0.72" />

                    <path
                      d="M 16 94 L 31 96 M 18 102 L 32 101 M 101 94 L 116 91 M 100 100 L 115 99"
                      stroke="#8B5CF6"
                      strokeWidth="1.45"
                      strokeLinecap="round"
                      opacity="0.88"
                    />

                    {renderEyes(
                      SIDE_EYES.left,
                      SIDE_EYES.right,
                      `sideEyeClipL-${uid}`,
                      `sideEyeClipR-${uid}`,
                      leftPupilRef,
                      rightPupilRef,
                      !isPeekingMode
                    )}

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
          </g>
          )}
        </svg>
      </div>

      <AnimatePresence>
        {showBurst && !prefersReducedMotion && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -translate-x-1/2 ${
              isPeekingMode ? "left-1/2 top-[56%]" : "left-[28%] top-[24%]"
            }`}
          >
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
