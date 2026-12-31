export type CatJourneyPhase =
  | "climb_hero"
  | "takeoff_leap"
  | "parkour"
  | "void_step"
  | "landing_leap"
  | "sit_contact";

export interface CatJourneyPose {
  /** Viewport fixed X coordinate in px (top-left of cat box) */
  x: number;
  /** Viewport fixed Y coordinate in px (top-left of cat box) */
  y: number;
  /** Active storyboard phase */
  phase: CatJourneyPhase;
  /** Continuous pose weights (sum <= 1; remainder = fluid bounding prowl) */
  climbBlend: number;
  leapBlend: number;
  sitBlend: number;
  /** Void Shadow-Step portal dive/emerge scale (0.12..1) & opacity (0..1) */
  portalScale: number;
  portalOpacity: number;
  /** Active void rift slash visual at entry/exit coordinate (behind text at z-2) */
  riftActive: boolean;
  riftX: number;
  riftY: number;
  riftOpen: number;
  /** Continuous stride cycle phase in radians */
  stridePhase: number;
  /** Layer stacking: 20 on Hero photo box / Mari Terhubung, 2 behind text & logos during parkour/void-step */
  zIndex: 2 | 20;
  /** Discrete 0..3 stride frame bucket */
  frame: 0 | 1 | 2 | 3;
  /** Facing direction */
  facing: "left" | "right";
  /** Scroll motion direction */
  walkState: "idle" | "down" | "up";
  /** Smooth body pitch angle in degrees (follows parabolic leap tangent!) */
  tiltDeg: number;
}

export interface CatJourneyInput {
  scroll: number;
  limit: number;
  velocity: number;
  direction: 1 | -1 | 0;
  viewportWidth: number;
  viewportHeight: number;
  /** Consistent cat width anchored to Hero photo box reference */
  catWidth: number;
  catHeight: number;
  /** Document-space top-left of Hero photo-box climbing anchor */
  heroDocX: number;
  heroDocY: number;
  /** Document-space top-left of #kontak Mari Terhubung sitting anchor */
  contactDocX: number;
  contactDocY: number;
  /** Optional normalized horizontal X positions (0..1) of the 4 alternating project cards */
  projectAnchorsX?: number[];
  edgeMargin?: number;
  cyclePx?: number;
}

function clamp01(v: number) {
  return Math.min(1, Math.max(0, v));
}

function smoothstep(t: number) {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/**
 * Computes a combined Parkour Parabolic Leap + Yve Void Shadow-Step Rift journey for a single consistent-size cat:
 * 1. "climb_hero"   (scroll <= 28px): clinging/climbing atop Fahmi's Hero photo box (z-20, climbBlend 1).
 * 2. "takeoff_leap" (28..210px): anticipation crouch -> gravity parabolic leap off Hero box -> drops behind text (z-2).
 * 3. "parkour"      (first ~54% of page, covering the 4 alternating Projects): sleek bounding run + parabolic jumps between left/right project stages (z-2).
 * 4. "void_step"    (next ~36% of page, covering Pendidikan -> Keterampilan -> Prestasi -> Organisasi): leaps into crisp Yve Void Rift -> emerges across the opposite side of viewport -> runs -> second Void Rift -> emerges heading right (z-2).
 * 5. "landing_leap" (final approach to #kontak): parabolic leap up onto Mari Terhubung divider (z-20), soft landing squash, folds smoothly into upright sitting pose.
 * 6. "sit_contact"  (bottom #kontak): proud upright sitting cat pose atop Mari Terhubung line (z-20, sitBlend 1).
 */
export function computeCatJourneyPose({
  scroll,
  limit,
  velocity,
  direction,
  viewportWidth,
  viewportHeight,
  catWidth,
  catHeight,
  heroDocX,
  heroDocY,
  contactDocX,
  contactDocY,
  edgeMargin = 18,
  cyclePx = 220,
}: CatJourneyInput): CatJourneyPose {
  const safeScroll = Number.isFinite(scroll) ? Math.max(0, scroll) : 0;
  const safeLimit = Number.isFinite(limit) ? Math.max(800, limit) : 3600;
  const safeMargin = Math.max(6, edgeMargin);
  const maxX = Math.max(safeMargin, viewportWidth - catWidth - safeMargin);
  const minX = Math.min(safeMargin, maxX);
  const spanX = Math.max(1, maxX - minX);

  const heroScreenX = heroDocX;
  const heroScreenY = heroDocY - safeScroll;
  const contactScreenX = contactDocX;
  const contactScreenY = contactDocY - safeScroll;

  const isMoving = Math.abs(velocity) > 0.08 && direction !== 0;
  const walkState: "idle" | "down" | "up" = !isMoving ? "idle" : direction === 1 ? "down" : "up";

  const safeCycle = Math.max(96, cyclePx);
  const stridePhase = (safeScroll / safeCycle) * Math.PI * 2;
  const normPhase = ((stridePhase % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const frame = (Math.floor((normPhase / (Math.PI * 2)) * 4) % 4) as 0 | 1 | 2 | 3;

  const takeoffStart = 28;
  const takeoffEnd = Math.min(230, safeLimit * 0.09);
  const contactReadyScroll = Math.max(takeoffEnd + 360, contactDocY - viewportHeight * 0.34);
  const sitStart = Math.min(Math.max(takeoffEnd + 360, safeLimit - 24), contactReadyScroll);
  const landingStart = Math.max(takeoffEnd + 220, sitStart - Math.min(340, safeLimit * 0.12));

  const midStart = takeoffEnd;
  const midSpan = Math.max(200, landingStart - midStart);
  const parkourEnd = midStart + midSpan * 0.56;

  const laneTopY = Math.max(96, Math.min(155, viewportHeight * 0.17));
  const laneMidY = Math.max(laneTopY + 80, viewportHeight * 0.44);
  const laneLowY = Math.max(laneMidY + 60, viewportHeight - catHeight - 92);

  // 1. HERO CLIMBING POSE (clinging/climbing atop Fahmi's rounded photo card!)
  if (safeScroll <= takeoffStart) {
    return {
      x: Number(heroScreenX.toFixed(1)),
      y: Number(heroScreenY.toFixed(1)),
      phase: "climb_hero",
      climbBlend: 1,
      leapBlend: 0,
      sitBlend: 0,
      portalScale: 1,
      portalOpacity: 1,
      riftActive: false,
      riftX: 0,
      riftY: 0,
      riftOpen: 0,
      stridePhase: 0,
      zIndex: 20,
      frame: 0,
      facing: "left",
      walkState: "idle",
      tiltDeg: 0,
    };
  }

  // 2. PARABOLIC TAKEOFF LEAP off Hero photo box down into Project 1 (PAS left-side parkour start)
  const parkourStartX = minX + spanX * 0.72;
  const parkourStartY = laneTopY + 46;
  if (safeScroll < takeoffEnd) {
    const u = clamp01((safeScroll - takeoffStart) / Math.max(1, takeoffEnd - takeoffStart));
    // First 22%: slight crouch anticipation on the box edge; 22..100%: true gravity parabolic arc!
    if (u < 0.22) {
      const a = smoothstep(u / 0.22);
      return {
        x: Number((heroScreenX - a * 6).toFixed(1)),
        y: Number((heroScreenY + a * 8).toFixed(1)),
        phase: "takeoff_leap",
        climbBlend: Number((1 - a * 0.65).toFixed(3)),
        leapBlend: Number((a * 0.25).toFixed(3)),
        sitBlend: 0,
        portalScale: 1,
        portalOpacity: 1,
        riftActive: false,
        riftX: 0,
        riftY: 0,
        riftOpen: 0,
        stridePhase,
        zIndex: 20,
        frame,
        facing: direction === -1 ? "right" : "left",
        walkState,
        tiltDeg: Number((-a * 10).toFixed(1)),
      };
    }
    const f = (u - 0.22) / 0.78;
    const fs = smoothstep(f);
    const arcHeight = 76;
    const x = lerp(heroScreenX - 6, parkourStartX, fs);
    const y = lerp(heroScreenY + 8, parkourStartY, fs) - Math.sin(Math.PI * f) * arcHeight;
    // Pitch follows actual parabolic tangent: nose pitches up on takeoff (-18deg), dips smoothly down on landing (+18deg)
    const pitch = Math.cos(Math.PI * f) * -19;
    return {
      x: Number(x.toFixed(1)),
      y: Number(y.toFixed(1)),
      phase: "takeoff_leap",
      climbBlend: 0,
      leapBlend: Number(Math.sin(Math.PI * f).toFixed(3)),
      sitBlend: 0,
      portalScale: 1,
      portalOpacity: 1,
      riftActive: false,
      riftX: 0,
      riftY: 0,
      riftOpen: 0,
      stridePhase,
      zIndex: f > 0.35 ? 2 : 20,
      frame,
      facing: direction === -1 ? "right" : "left",
      walkState,
      tiltDeg: Number(pitch.toFixed(1)),
    };
  }

  // 3. ELEMENT-AWARE PARKOUR ACROSS THE 4 ALTERNATING PROJECTS (parabolic jumps left <-> right + bounding prowl, z-2!)
  if (safeScroll <= parkourEnd) {
    const u = clamp01((safeScroll - midStart) / Math.max(1, parkourEnd - midStart));
    // 3 lively parkour hops across the 4 alternating project lanes:
    // Waypoints: Right-ish (0.72) -> Far Left (0.04) -> Far Right (0.96) -> Mid-Left (0.14) -> Right Void Rift Entry (0.92)
    const waypoints = [
      { t: 0.0, x: minX + spanX * 0.72, y: parkourStartY, arc: 68 },
      { t: 0.28, x: minX + spanX * 0.04, y: laneTopY + 95, arc: 82 },
      { t: 0.56, x: minX + spanX * 0.96, y: laneMidY - 12, arc: 78 },
      { t: 0.80, x: minX + spanX * 0.14, y: laneMidY + 46, arc: 72 },
      { t: 1.0, x: minX + spanX * 0.92, y: laneMidY + 14, arc: 0 },
    ];

    let seg = 0;
    while (seg < waypoints.length - 2 && u > waypoints[seg + 1].t) seg++;
    const w0 = waypoints[seg];
    const w1 = waypoints[seg + 1];
    const segT = clamp01((u - w0.t) / Math.max(0.001, w1.t - w0.t));

    // Each parkour leg: 0..0.34 quick bounding run-up, 0.34..0.88 big parabolic leap across screen, 0.88..1.00 cushioned land!
    let x: number;
    let y: number;
    let leapBlend = 0;
    let tiltDeg = 0;

    if (segT < 0.32) {
      const r = segT / 0.32;
      x = lerp(w0.x, lerp(w0.x, w1.x, 0.28), r);
      y = lerp(w0.y, w1.y, r * 0.25) - (isMoving ? Math.abs(Math.sin(stridePhase)) * 6 : 0);
      tiltDeg = direction === -1 ? -4 : 4;
    } else if (segT < 0.88) {
      const j = (segT - 0.32) / 0.56;
      const js = smoothstep(j);
      x = lerp(lerp(w0.x, w1.x, 0.28), w1.x, js);
      const baseY = lerp(lerp(w0.y, w1.y, 0.25), w1.y, js);
      y = baseY - Math.sin(Math.PI * j) * w0.arc;
      leapBlend = Math.sin(Math.PI * j);
      tiltDeg = Math.cos(Math.PI * j) * -17;
    } else {
      const l = (segT - 0.88) / 0.12;
      x = w1.x;
      y = w1.y + Math.sin(Math.PI * l) * 6;
      tiltDeg = Math.sin(Math.PI * l) * 5;
    }

    const movingRightOnDown = w1.x > w0.x;
    const facing: "left" | "right" =
      direction === -1
        ? movingRightOnDown
          ? "left"
          : "right"
        : movingRightOnDown
          ? "right"
          : "left";

    return {
      x: Number(x.toFixed(1)),
      y: Number(y.toFixed(1)),
      phase: "parkour",
      climbBlend: 0,
      leapBlend: Number(leapBlend.toFixed(3)),
      sitBlend: 0,
      portalScale: 1,
      portalOpacity: 1,
      riftActive: false,
      riftX: 0,
      riftY: 0,
      riftOpen: 0,
      stridePhase,
      zIndex: 2,
      frame,
      facing,
      walkState,
      tiltDeg: Number(tiltDeg.toFixed(1)),
    };
  }

  // 4. YVE VOID SHADOW-STEP PORTALS through Pendidikan -> Keterampilan -> Prestasi -> Organisasi (z-2!)
  const voidEndX = minX + spanX * 0.84;
  const voidEndY = laneLowY;
  if (safeScroll <= landingStart) {
    const u = clamp01((safeScroll - parkourEnd) / Math.max(1, landingStart - parkourEnd));

    const rift1InX = minX + spanX * 0.92;
    const rift1InY = laneMidY + 14;
    const rift1OutX = minX + spanX * 0.05;
    const rift1OutY = laneMidY + 55;

    const rift2InX = minX + spanX * 0.88;
    const rift2InY = laneMidY + 34;
    const rift2OutX = minX + spanX * 0.10;
    const rift2OutY = laneLowY - 10;

    // 0.00..0.14: Leap INTO Rift 1 on the right side!
    if (u < 0.14) {
      const p = u / 0.14;
      const ps = smoothstep(p);
      return {
        x: Number((rift1InX + ps * 18).toFixed(1)),
        y: Number((rift1InY - Math.sin(Math.PI * p) * 26).toFixed(1)),
        phase: "void_step",
        climbBlend: 0,
        leapBlend: Number((0.45 + Math.sin(Math.PI * p) * 0.55).toFixed(3)),
        sitBlend: 0,
        portalScale: Number(lerp(1, 0.14, ps).toFixed(3)),
        portalOpacity: Number(lerp(1, 0, clamp01((p - 0.35) / 0.65)).toFixed(3)),
        riftActive: true,
        riftX: Number((rift1InX + catWidth * 0.78).toFixed(1)),
        riftY: Number((rift1InY + catHeight * 0.45).toFixed(1)),
        riftOpen: Number(Math.sin(Math.PI * clamp01(p * 1.15)).toFixed(3)),
        stridePhase,
        zIndex: 2,
        frame,
        facing: direction === -1 ? "left" : "right",
        walkState,
        tiltDeg: -10,
      };
    }

    // 0.14..0.28: Emerge leaping OUT of Rift 1 on the FAR LEFT side!
    if (u < 0.28) {
      const p = (u - 0.14) / 0.14;
      const ps = smoothstep(p);
      return {
        x: Number((rift1OutX + ps * 48).toFixed(1)),
        y: Number((rift1OutY - Math.sin(Math.PI * p) * 44).toFixed(1)),
        phase: "void_step",
        climbBlend: 0,
        leapBlend: Number((Math.sin(Math.PI * p) * 0.9).toFixed(3)),
        sitBlend: 0,
        portalScale: Number(lerp(0.14, 1, ps).toFixed(3)),
        portalOpacity: Number(lerp(0, 1, clamp01(p / 0.55)).toFixed(3)),
        riftActive: true,
        riftX: Number((rift1OutX + catWidth * 0.18).toFixed(1)),
        riftY: Number((rift1OutY + catHeight * 0.48).toFixed(1)),
        riftOpen: Number(Math.sin(Math.PI * clamp01((1 - p) * 1.2)).toFixed(3)),
        stridePhase,
        zIndex: 2,
        frame,
        facing: direction === -1 ? "left" : "right",
        walkState,
        tiltDeg: Number((Math.cos(Math.PI * p) * -14).toFixed(1)),
      };
    }

    // 0.28..0.56: Graceful bounding run + hop across Keterampilan Teknis (Left -> Right into Rift 2!)
    if (u < 0.56) {
      const p = (u - 0.28) / 0.28;
      const ps = smoothstep(p);
      const x = lerp(rift1OutX + 48, rift2InX, ps);
      const hop = p > 0.35 && p < 0.8 ? Math.sin(Math.PI * ((p - 0.35) / 0.45)) : 0;
      const y = lerp(rift1OutY, rift2InY, ps) - hop * 56 - (isMoving ? Math.abs(Math.sin(stridePhase)) * 5 : 0);
      return {
        x: Number(x.toFixed(1)),
        y: Number(y.toFixed(1)),
        phase: "void_step",
        climbBlend: 0,
        leapBlend: Number(hop.toFixed(3)),
        sitBlend: 0,
        portalScale: 1,
        portalOpacity: 1,
        riftActive: false,
        riftX: 0,
        riftY: 0,
        riftOpen: 0,
        stridePhase,
        zIndex: 2,
        frame,
        facing: direction === -1 ? "left" : "right",
        walkState,
        tiltDeg: Number((hop > 0.05 ? Math.cos(Math.PI * ((p - 0.35) / 0.45)) * -14 : 3).toFixed(1)),
      };
    }

    // 0.56..0.70: Dive INTO Rift 2 on the right side near Prestasi!
    if (u < 0.70) {
      const p = (u - 0.56) / 0.14;
      const ps = smoothstep(p);
      return {
        x: Number((rift2InX + ps * 18).toFixed(1)),
        y: Number((rift2InY - Math.sin(Math.PI * p) * 24).toFixed(1)),
        phase: "void_step",
        climbBlend: 0,
        leapBlend: Number((0.4 + Math.sin(Math.PI * p) * 0.6).toFixed(3)),
        sitBlend: 0,
        portalScale: Number(lerp(1, 0.14, ps).toFixed(3)),
        portalOpacity: Number(lerp(1, 0, clamp01((p - 0.35) / 0.65)).toFixed(3)),
        riftActive: true,
        riftX: Number((rift2InX + catWidth * 0.78).toFixed(1)),
        riftY: Number((rift2InY + catHeight * 0.45).toFixed(1)),
        riftOpen: Number(Math.sin(Math.PI * clamp01(p * 1.15)).toFixed(3)),
        stridePhase,
        zIndex: 2,
        frame,
        facing: direction === -1 ? "left" : "right",
        walkState,
        tiltDeg: -10,
      };
    }

    // 0.70..0.84: Emerge leaping OUT of Rift 2 on the left side near Organisasi!
    if (u < 0.84) {
      const p = (u - 0.70) / 0.14;
      const ps = smoothstep(p);
      return {
        x: Number((rift2OutX + ps * 48).toFixed(1)),
        y: Number((rift2OutY - Math.sin(Math.PI * p) * 44).toFixed(1)),
        phase: "void_step",
        climbBlend: 0,
        leapBlend: Number((Math.sin(Math.PI * p) * 0.9).toFixed(3)),
        sitBlend: 0,
        portalScale: Number(lerp(0.14, 1, ps).toFixed(3)),
        portalOpacity: Number(lerp(0, 1, clamp01(p / 0.55)).toFixed(3)),
        riftActive: true,
        riftX: Number((rift2OutX + catWidth * 0.18).toFixed(1)),
        riftY: Number((rift2OutY + catHeight * 0.48).toFixed(1)),
        riftOpen: Number(Math.sin(Math.PI * clamp01((1 - p) * 1.2)).toFixed(3)),
        stridePhase,
        zIndex: 2,
        frame,
        facing: direction === -1 ? "left" : "right",
        walkState,
        tiltDeg: Number((Math.cos(Math.PI * p) * -14).toFixed(1)),
      };
    }

    // 0.84..1.00: Final sleek bounding run from left across Organisasi toward the Mari Terhubung jump-off point!
    const p = (u - 0.84) / 0.16;
    const ps = smoothstep(p);
    return {
      x: Number(lerp(rift2OutX + 48, voidEndX, ps).toFixed(1)),
      y: Number((lerp(rift2OutY, voidEndY, ps) - (isMoving ? Math.abs(Math.sin(stridePhase)) * 5.5 : 0)).toFixed(1)),
      phase: "void_step",
      climbBlend: 0,
      leapBlend: 0,
      sitBlend: 0,
      portalScale: 1,
      portalOpacity: 1,
      riftActive: false,
      riftX: 0,
      riftY: 0,
      riftOpen: 0,
      stridePhase,
      zIndex: 2,
      frame,
      facing: direction === -1 ? "left" : "right",
      walkState,
      tiltDeg: 3,
    };
  }

  // 5. FINAL PARABOLIC LANDING LEAP UP ONTO MARI TERHUBUNG -> SMOOTHLY FOLDS INTO UPRIGHT SITTING POSE!
  if (safeScroll < sitStart) {
    const u = clamp01((safeScroll - landingStart) / Math.max(1, sitStart - landingStart));
    // 0..0.62: graceful parabolic jump up onto the Mari Terhubung ledge; 0.62..1.00: soft land & fold upright into Sit!
    if (u < 0.62) {
      const f = u / 0.62;
      const fs = smoothstep(f);
      const x = lerp(voidEndX, contactScreenX, fs);
      const y = lerp(voidEndY, contactScreenY, fs) - Math.sin(Math.PI * f) * 72;
      return {
        x: Number(x.toFixed(1)),
        y: Number(y.toFixed(1)),
        phase: "landing_leap",
        climbBlend: 0,
        leapBlend: Number(Math.sin(Math.PI * f).toFixed(3)),
        sitBlend: 0,
        portalScale: 1,
        portalOpacity: 1,
        riftActive: false,
        riftX: 0,
        riftY: 0,
        riftOpen: 0,
        stridePhase,
        zIndex: f > 0.3 ? 20 : 2,
        frame,
        facing: "left",
        walkState,
        tiltDeg: Number((Math.cos(Math.PI * f) * -18).toFixed(1)),
      };
    }

    const s = smoothstep((u - 0.62) / 0.38);
    // Tiny cushioned landing dip before rising gracefully into upright Sit
    const settleDip = Math.sin(Math.PI * clamp01((u - 0.62) / 0.16)) * 5;
    return {
      x: Number(contactScreenX.toFixed(1)),
      y: Number((contactScreenY + settleDip).toFixed(1)),
      phase: "landing_leap",
      climbBlend: 0,
      leapBlend: 0,
      sitBlend: Number(s.toFixed(3)),
      portalScale: 1,
      portalOpacity: 1,
      riftActive: false,
      riftX: 0,
      riftY: 0,
      riftOpen: 0,
      stridePhase,
      zIndex: 20,
      frame: 0,
      facing: "left",
      walkState: "idle",
      tiltDeg: 0,
    };
  }

  // 6. PROUD UPRIGHT SITTING POSE atop Mari Terhubung (#kontak, z-20, sitBlend = 1!)
  return {
    x: Number(contactScreenX.toFixed(1)),
    y: Number(contactScreenY.toFixed(1)),
    phase: "sit_contact",
    climbBlend: 0,
    leapBlend: 0,
    sitBlend: 1,
    portalScale: 1,
    portalOpacity: 1,
    riftActive: false,
    riftX: 0,
    riftY: 0,
    riftOpen: 0,
    stridePhase: 0,
    zIndex: 20,
    frame: 0,
    facing: "left",
    walkState: "idle",
    tiltDeg: 0,
  };
}
