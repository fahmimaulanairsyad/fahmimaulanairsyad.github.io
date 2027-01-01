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

const RIBS = 28;
const DOTS_PER_RIB = 24;
const CONSTELLATION_COUNT = 14;

// Deterministic Fibonacci directions for subtle inner floating nodes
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

  // Subtle dark obsidian radial vignette (no heavy neon blur slop)
  const bgGrad = ctx.createRadialGradient(cx, cy, 12, cx, cy, 100);
  bgGrad.addColorStop(0, "rgba(180, 105, 255, 0.08)");
  bgGrad.addColorStop(0.58, "rgba(19, 18, 26, 0.14)");
  bgGrad.addColorStop(1, "rgba(11, 10, 15, 0)");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  // Gentle upright round wobble matching the twisted dotted torus-sphere reference
  const rotY = t * 0.85;
  const rotX = 0.42 + Math.sin(t * 0.72) * 0.18;
  const rotZ = Math.sin(t * 0.48) * 0.12;
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const cosZ = Math.cos(rotZ);
  const sinZ = Math.sin(rotZ);
  const fov = 320;

  const project = (px: number, py: number, pz: number) => {
    const x1 = px * cosY - pz * sinY;
    const z1 = px * sinY + pz * cosY;
    const y2 = py * cosX - z1 * sinX;
    const z2 = py * sinX + z1 * cosX;
    const x3 = x1 * cosZ - y2 * sinZ;
    const y3 = x1 * sinZ + y2 * cosZ;
    const scale = fov / (fov + z2);
    return { sx: cx + x3 * scale, sy: cy + y3 * scale, sz: z2, scale };
  };

  const points: DrawPoint[] = [];

  // 1. Round hollow twisted dotted torus-sphere (exact top-center reference silhouette)
  const majorR = 46 + progress01 * 2;
  const baseMinorR = 29;
  for (let i = 0; i < RIBS; i++) {
    const u = (i / RIBS) * Math.PI * 2;
    const waveMod = Math.sin(u * 2 + t * 2.0);
    const tubeR = baseMinorR + waveMod * 6.5;

    for (let j = 0; j < DOTS_PER_RIB; j++) {
      // Twist each dot ribbon organically around the hollow center opening
      const v = (j / DOTS_PER_RIB) * Math.PI * 2 + Math.sin(u + t * 1.4) * 0.42;
      const cosV = Math.cos(v);
      const sinV = Math.sin(v);

      // Build thick vertical dotted ribs wrapping cleanly into a round 3D orb
      const radial = majorR + tubeR * cosV;
      const px = radial * Math.cos(u);
      const pz = radial * Math.sin(u);
      const py = tubeR * sinV * 1.12 + Math.sin(u * 2 - t * 1.55) * 4.2;

      const p = project(px, py, pz);
      const depth01 = Math.max(0, Math.min(1, (82 - p.sz) / 164));

      // Fade dots subtly near inner throat for deep hollow vortex window
      const outerBoost = 0.5 + 0.5 * cosV;
      const radius = (0.68 + depth01 * 1.72 * (0.65 + 0.35 * outerBoost)) * p.scale;
      const alpha = (0.14 + Math.pow(depth01, 1.18) * 0.84) * (0.38 + 0.62 * outerBoost);
      const accent = Math.max(0, Math.min(1, (waveMod * 0.5 + 0.5) * 0.72 * (1 - outerBoost * 0.45)));

      points.push({ sx: p.sx, sy: p.sy, sz: p.sz, radius, alpha, accent });
    }
  }

  // 2. Sparse inner constellation accents drifting through the dark center pocket
  const nodeProjected = CONSTELLATION_SEEDS.map((s, idx) => {
    const pulse = 20 + 4 * Math.sin(t * 1.7 + idx * 0.8);
    const nCosY = Math.cos(-t * 0.6);
    const nSinY = Math.sin(-t * 0.6);
    const rx = s.x * pulse * nCosY - s.z * pulse * nSinY;
    const rz = s.x * pulse * nSinY + s.z * pulse * nCosY;
    const ry = s.y * pulse;
    const p = project(rx, ry, rz);
    const depth01 = Math.max(0, Math.min(1, (82 - p.sz) / 164));
    points.push({
      sx: p.sx,
      sy: p.sy,
      sz: p.sz,
      radius: (0.9 + depth01 * 1.05) * p.scale,
      alpha: 0.25 + depth01 * 0.5,
      accent: 0.62,
      isNode: true,
    });
    return { ...p, depth01 };
  });

  ctx.lineWidth = 0.6;
  for (let i = 0; i < nodeProjected.length; i++) {
    for (let j = i + 1; j < nodeProjected.length; j++) {
      const a = nodeProjected[i];
      const b = nodeProjected[j];
      const dist = Math.hypot(a.sx - b.sx, a.sy - b.sy);
      if (dist < 30) {
        const lineAlpha = (1 - dist / 30) * 0.22 * Math.min(a.depth01 + 0.2, 1);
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
    // Crisp pearl white (#F4F3F7) front ribbons with subtle Yve violet (#B469FF) wave tint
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

        exitTimer = window.setTimeout(() => setPhase("done"), reduced ? 0 : 420);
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
      className={`loading-orb-gate fixed inset-0 z-[140] flex flex-col items-center justify-center bg-[#0B0A0F] transition-[opacity,transform] duration-[420ms] ease-out ${
        isLeaving ? "opacity-0 scale-[1.03] pointer-events-none" : "opacity-100 scale-100"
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
