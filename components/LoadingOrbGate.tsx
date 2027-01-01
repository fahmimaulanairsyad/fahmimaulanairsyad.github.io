"use client";

import { useEffect, useRef, useState } from "react";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import {
  ACHIEVEMENTS,
  ACTIVITIES,
  CONTACT_CHANNELS,
  EDUCATION,
  PORTFOLIO_OWNER,
  PROJECTS,
  SKILL_GROUPS,
} from "@/data/portfolio";

const CORE_ASSET_URLS = Array.from(
  new Set([
    PORTFOLIO_OWNER.portraitPath,
    ...PROJECTS.map((p) => p.screenshots[0]?.src).filter(Boolean),
    ...EDUCATION.map((e) => e.logoPath),
    ...ACHIEVEMENTS.map((a) => a.logoPath),
    ...ACTIVITIES.flatMap((a) => [a.logoPath, a.secondaryLogoPath].filter(Boolean) as string[]),
    ...CONTACT_CHANNELS.map((c) => c.iconSrc),
    ...SKILL_GROUPS.flatMap((g) => g.items.map((i) => i.iconSrc).filter(Boolean) as string[]),
  ])
);

const MIN_VISIBLE_MS = 1100;
const SAFETY_TIMEOUT_MS = 6000;
const CANVAS_SIZE = 220;

interface DrawPoint {
  sx: number;
  sy: number;
  sz: number;
  radius: number;
  alpha: number;
  accent: number;
  isNode?: boolean;
}

const RIBS = 26;
const DOTS_PER_RIB = 22;
const CONSTELLATION_COUNT = 16;

// Deterministic Fibonacci directions for subtle inner constellation nodes
const CONSTELLATION_SEEDS = Array.from({ length: CONSTELLATION_COUNT }, (_, i) => {
  const y = 1 - (i / (CONSTELLATION_COUNT - 1)) * 2;
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  const theta = i * 2.39996323; // golden angle
  return { x: Math.cos(theta) * r, y, z: Math.sin(theta) * r };
});

function renderParticleOrb(
  ctx: CanvasRenderingContext2D,
  t: number,
  progress01: number
) {
  const cx = CANVAS_SIZE / 2;
  const cy = CANVAS_SIZE / 2;
  ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  // Subtle circular obsidian depth strictly centered behind the round sphere
  const bgGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 94);
  bgGrad.addColorStop(0, "rgba(180, 105, 255, 0.11)");
  bgGrad.addColorStop(0.62, "rgba(19, 18, 26, 0.16)");
  bgGrad.addColorStop(1, "rgba(11, 10, 15, 0)");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  const rotY = t * 0.88;
  const rotX = 0.28 + Math.sin(t * 0.65) * 0.14;
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const fov = 340;
  // Constant sphere radius -> perfectly round circular silhouette at every rotation angle
  const sphereR = 72 + progress01 * 2;

  const project = (px: number, py: number, pz: number) => {
    const x1 = px * cosY - pz * sinY;
    const z1 = px * sinY + pz * cosY;
    const y2 = py * cosX - z1 * sinX;
    const z2 = py * sinX + z1 * cosX;
    const scale = fov / (fov + z2);
    return { sx: cx + x1 * scale, sy: cy + y2 * scale, sz: z2, scale };
  };

  const points: DrawPoint[] = [];

  // 1. True round 3D dotted meridian sphere with smooth swirling wave pulses
  for (let i = 0; i < RIBS; i++) {
    const u = (i / RIBS) * Math.PI * 2;
    for (let j = 1; j < DOTS_PER_RIB; j++) {
      const vNorm = j / DOTS_PER_RIB;
      const v = (vNorm - 0.5) * Math.PI; // -pi/2 .. pi/2
      const cosV = Math.cos(v);

      // Gentle helical swirl strictly ON the sphere surface (outer envelope stays perfectly round)
      const uTwisted = u + Math.sin(v * 1.9 + t * 1.5) * 0.34;

      const px = sphereR * cosV * Math.cos(uTwisted);
      const py = sphereR * Math.sin(v);
      const pz = sphereR * cosV * Math.sin(uTwisted);

      const p = project(px, py, pz);
      const depth01 = Math.max(0, Math.min(1, (sphereR - p.sz) / (sphereR * 2)));

      // Traveling spiral brightness wave across the round sphere
      const wave = 0.5 + 0.5 * Math.sin(u * 2 - v * 2.2 + t * 2.4);
      const radius = (0.72 + depth01 * 1.62 * (0.72 + 0.28 * wave)) * p.scale;
      const alpha = (0.14 + Math.pow(depth01, 1.25) * 0.84) * (0.55 + 0.45 * wave);
      const accent = Math.max(0, Math.min(1, (wave - 0.35) * 1.25)) * (0.3 + depth01 * 0.7);

      points.push({ sx: p.sx, sy: p.sy, sz: p.sz, radius, alpha, accent });
    }
  }

  // 2. Subtle inner constellation nodes orbiting inside the round sphere
  const nodeProjected = CONSTELLATION_SEEDS.map((s, idx) => {
    const nr = sphereR * (0.56 + 0.06 * Math.sin(t * 1.8 + idx * 0.7));
    const nCosY = Math.cos(-t * 0.52);
    const nSinY = Math.sin(-t * 0.52);
    const rx = s.x * nr * nCosY - s.z * nr * nSinY;
    const rz = s.x * nr * nSinY + s.z * nr * nCosY;
    const ry = s.y * nr;
    const p = project(rx, ry, rz);
    const depth01 = Math.max(0, Math.min(1, (sphereR - p.sz) / (sphereR * 2)));
    points.push({
      sx: p.sx,
      sy: p.sy,
      sz: p.sz,
      radius: (1.05 + depth01 * 1.2) * p.scale,
      alpha: 0.28 + depth01 * 0.56,
      accent: 0.65,
      isNode: true,
    });
    return { ...p, depth01 };
  });

  ctx.lineWidth = 0.65;
  for (let i = 0; i < nodeProjected.length; i++) {
    for (let j = i + 1; j < nodeProjected.length; j++) {
      const a = nodeProjected[i];
      const b = nodeProjected[j];
      const dist = Math.hypot(a.sx - b.sx, a.sy - b.sy);
      if (dist < 42) {
        const lineAlpha = (1 - dist / 42) * 0.26 * Math.min(a.depth01 + 0.22, 1);
        ctx.strokeStyle = `rgba(180, 105, 255, ${lineAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      }
    }
  }

  points.sort((a, b) => b.sz - a.sz);

  for (let i = 0; i < points.length; i++) {
    const pt = points[i];
    // Blend pearl white (#F4F3F7) toward Yve crystal violet (#B469FF) along wave crests
    const rCol = Math.round(244 - pt.accent * (244 - 180));
    const gCol = Math.round(243 - pt.accent * (243 - 105));
    const bCol = Math.round(247 + pt.accent * (255 - 247));
    ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${pt.alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(pt.sx, pt.sy, pt.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

export default function LoadingOrbGate() {
  const { pauseScroll, resumeScroll } = useSmoothScroll();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressRef = useRef(0);
  const [phase, setPhase] = useState<"loading" | "leaving" | "done">("loading");
  const [displayPct, setDisplayPct] = useState(0);

  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    pauseScroll();

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const startTime = performance.now();

    // Prepare Retina-crisp 2D canvas
    const canvas = canvasRef.current;
    const ctx = canvas ? canvas.getContext("2d") : null;
    if (canvas && ctx) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = CANVAS_SIZE * dpr;
      canvas.height = CANVAS_SIZE * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderParticleOrb(ctx, 0.55, 0);
    }

    const totalUnits = CORE_ASSET_URLS.length + 2; // +fonts +window.load
    let doneUnits = 0;
    let finished = false;
    let realPct = 0;
    let currentDisplay = 0;
    let rafId = 0;
    let exitTimer = 0;

    const recompute = () => {
      realPct = Math.min(100, Math.round((doneUnits / totalUnits) * 100));
    };

    const tick = (now: number) => {
      const elapsedMs = now - startTime;
      const elapsedSec = elapsedMs * 0.001;

      if (reduced) {
        currentDisplay = realPct;
      } else {
        // Gentle cap tied closely to elapsed time so progress glides cleanly during orb spin
        const targetPct = elapsedMs < 350 ? Math.min(realPct, 78) : realPct;
        const diff = targetPct - currentDisplay;
        currentDisplay = Math.abs(diff) < 0.3 ? targetPct : currentDisplay + diff * 0.14;
      }
      progressRef.current = currentDisplay / 100;
      setDisplayPct(Math.round(currentDisplay));

      if (ctx && !reduced) {
        renderParticleOrb(ctx, 0.55 + elapsedSec, progressRef.current);
      }

      const canFinish =
        realPct >= 100 &&
        currentDisplay >= 99.4 &&
        (reduced || elapsedMs >= MIN_VISIBLE_MS);

      if (canFinish && !finished) {
        finished = true;
        setDisplayPct(100);
        setPhase("leaving");
        document.body.style.overflow = prevBodyOverflow;
        document.documentElement.style.overflow = prevHtmlOverflow;
        resumeScroll();
        window.dispatchEvent(new Event("portfolio:ready"));

        exitTimer = window.setTimeout(() => setPhase("done"), reduced ? 0 : 620);
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const markDone = () => {
      if (doneUnits < totalUnits) {
        doneUnits += 1;
        recompute();
      }
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(markDone, markDone);
    } else {
      markDone();
    }

    let onWinLoad: (() => void) | null = null;
    if (document.readyState === "complete") {
      markDone();
    } else {
      onWinLoad = () => markDone();
      window.addEventListener("load", onWinLoad, { once: true });
    }

    const loaders: HTMLImageElement[] = [];
    CORE_ASSET_URLS.forEach((src) => {
      const img = new window.Image();
      let settled = false;
      const settle = () => {
        if (settled) return;
        settled = true;
        markDone();
      };
      img.onload = settle;
      img.onerror = settle;
      img.src = src;
      if (img.complete) settle();
      loaders.push(img);
    });

    const safetyTimer = window.setTimeout(() => {
      doneUnits = totalUnits;
      realPct = 100;
    }, SAFETY_TIMEOUT_MS);

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(safetyTimer);
      window.clearTimeout(exitTimer);
      if (onWinLoad) window.removeEventListener("load", onWinLoad);
      loaders.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      resumeScroll();
    };
  }, [pauseScroll, resumeScroll]);

  if (phase === "done") return null;

  const isLeaving = phase === "leaving";

  return (
    <div
      data-loading-orb-gate
      data-phase={phase}
      role="status"
      aria-live="polite"
      aria-busy={!isLeaving}
      aria-label={`Memuat konten portofolio ${displayPct} persen`}
      style={{
        clipPath: isLeaving ? "inset(0% 0% 100% 0%)" : "inset(0% 0% 0% 0%)",
        transition: "clip-path 620ms cubic-bezier(0.76, 0, 0.24, 1)",
      }}
      className={`loading-orb-gate fixed inset-0 z-[140] flex flex-col items-center justify-center bg-[#0B0A0F] ${
        isLeaving ? "pointer-events-none" : ""
      }`}
    >
      <div className="relative flex flex-col items-center gap-5">
        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          style={{ width: `${CANVAS_SIZE}px`, height: `${CANVAS_SIZE}px` }}
          aria-hidden="true"
          className="block"
        />

        <div className="flex flex-col items-center gap-2.5">
          {/* Minimalist hairline progress bar */}
          <div className="w-[140px] h-[2px] rounded-full bg-[rgba(244,243,247,0.12)] overflow-hidden">
            <div
              className="h-full bg-[#B469FF] origin-left transition-transform duration-100 ease-out"
              style={{ transform: `scaleX(${Math.max(0, Math.min(1, displayPct / 100))})` }}
            />
          </div>

          <div className="flex items-center gap-2.5 text-center">
            <p className="font-mono text-xs sm:text-sm font-medium text-[#F4F3F7] tabular-nums tracking-[0.06em]">
              {displayPct}%
            </p>
            <p className="font-sans text-xs text-[#A9A5B8] tracking-[0.02em]">
              {displayPct >= 100 ? "Siap" : "Memuat portofolio"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
