export type CatJourneyPhase = "perch" | "takeoff" | "walk" | "climb" | "contact";

export interface CatJourneyPose {
  /** Viewport fixed X coordinate in px (top-left of cat box) */
  x: number;
  /** Viewport fixed Y coordinate in px (top-left of cat box) */
  y: number;
  /** Active journey phase */
  phase: CatJourneyPhase;
  /** Continuous morph factor: 0.0 = crouched/perched on card, 1.0 = full prowling walk */
  walkBlend: number;
  /** Continuous stride cycle phase in radians (drives smooth 60fps sinusoidal feline walk) */
  stridePhase: number;
  /** Layer stacking: 20 when perched/climbing on photo box or Mari Terhubung, 2 behind text/logos while walking */
  zIndex: 2 | 20;
  /** Discrete 0..3 bucket derived from stridePhase for diagnostics/accessibility */
  frame: 0 | 1 | 2 | 3;
  /** Facing direction */
  facing: "left" | "right";
  /** Current scroll walk motion state */
  walkState: "idle" | "down" | "up";
  /** Smooth body pitch angle in degrees */
  tiltDeg: number;
}

export interface CatJourneyInput {
  scroll: number;
  limit: number;
  velocity: number;
  direction: 1 | -1 | 0;
  viewportWidth: number;
  viewportHeight: number;
  /** Consistent cat width anchored to the Hero photo-box reference size */
  catWidth: number;
  catHeight: number;
  /** Document-space top-left of Hero photo-box perch anchor */
  heroDocX: number;
  heroDocY: number;
  /** Document-space top-left of #kontak Mari Terhubung landing anchor */
  contactDocX: number;
  contactDocY: number;
  /** Edge margin in px for full corner-to-corner zigzag sweep */
  edgeMargin?: number;
  /** Even number of corner-to-corner flights so cat leaves right (Hero) and arrives right (Mari Terhubung) */
  flights?: number;
  /** Scroll px per full 2*PI stride cycle */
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
 * Computes the continuous single-cat journey with smooth morphing between crouched perch (walkBlend=0)
 * and full corner-to-corner prowling walk (walkBlend=1):
 * 1. "perch"   (scroll <= 32px): crouched cleanly on top of Fahmi's Hero photo box (zIndex 20, walkBlend 0).
 * 2. "takeoff" (32px .. 260px): stands up smoothly (walkBlend 0 -> 1), steps off photo box, slips behind text (zIndex 2).
 * 3. "walk"    (middle of page): prowls full corner-to-corner zigzag behind all text & logos (zIndex 2, walkBlend 1).
 * 4. "climb"   (last ~380px before bottom): climbs smoothly onto Mari Terhubung ledge (zIndex 20, walkBlend 1 -> 0).
 * 5. "contact" (bottom #kontak): crouched cleanly on top of the Mari Terhubung divider at identical size (zIndex 20, walkBlend 0).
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
  edgeMargin = 14,
  flights = 4,
  cyclePx = 240,
}: CatJourneyInput): CatJourneyPose {
  const safeScroll = Number.isFinite(scroll) ? Math.max(0, scroll) : 0;
  const safeLimit = Number.isFinite(limit) ? Math.max(600, limit) : 3000;
  const safeMargin = Math.max(4, edgeMargin);
  const maxX = Math.max(safeMargin, viewportWidth - catWidth - safeMargin);
  const minX = Math.min(safeMargin, maxX);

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

  // Natural feline stair-step vertical bounce synced to double-frequency footfalls
  const strideBounce = isMoving ? -Math.abs(Math.sin(stridePhase)) * 7.5 : 0;

  const takeoffStart = 32;
  const takeoffEnd = Math.min(260, safeLimit * 0.12);
  const climbEnd = Math.max(takeoffEnd + 260, safeLimit - 28);
  const climbStart = Math.max(takeoffEnd + 140, climbEnd - Math.min(380, safeLimit * 0.16));

  const walkTopY = Math.max(82, Math.min(130, viewportHeight * 0.14));
  const walkBottomY = Math.max(walkTopY + 120, viewportHeight - catHeight - 64);

  // 1. Crouched cleanly on Fahmi's Hero photo box
  if (safeScroll <= takeoffStart) {
    return {
      x: Number(heroScreenX.toFixed(1)),
      y: Number(heroScreenY.toFixed(1)),
      phase: "perch",
      walkBlend: 0,
      stridePhase: 0,
      zIndex: 20,
      frame: 0,
      facing: "left",
      walkState: "idle",
      tiltDeg: 0,
    };
  }

  // 2. Smooth stand-up & step-off transition from Hero photo box into right corner behind text
  if (safeScroll < takeoffEnd) {
    const t = smoothstep((safeScroll - takeoffStart) / Math.max(1, takeoffEnd - takeoffStart));
    const x = lerp(heroScreenX, maxX, t);
    const y = lerp(heroScreenY, walkTopY, t) - Math.sin(Math.PI * t) * 12;
    return {
      x: Number(x.toFixed(1)),
      y: Number(y.toFixed(1)),
      phase: "takeoff",
      walkBlend: Number(t.toFixed(3)),
      stridePhase,
      zIndex: t > 0.45 ? 2 : 20,
      frame,
      facing: direction === -1 ? "right" : "left",
      walkState,
      tiltDeg: Number((Math.sin(Math.PI * t) * 8).toFixed(1)),
    };
  }

  // 3. Full corner-to-corner zigzag staircase strictly BEHIND text & logos (zIndex: 2)
  if (safeScroll <= climbStart) {
    const walkSpan = Math.max(1, climbStart - takeoffEnd);
    const u = clamp01((safeScroll - takeoffEnd) / walkSpan);
    const safeFlights = Math.max(2, flights % 2 === 0 ? flights : flights + 1);
    const scaled = u * safeFlights;
    const flightIndex = Math.min(safeFlights - 1, Math.floor(scaled));
    const flightFrac = flightIndex === safeFlights - 1 && u >= 1 ? 1 : scaled - flightIndex;

    // Even flight: Right -> Left (1 -> 0); Odd flight: Left -> Right (0 -> 1)
    const goingLeftOnDown = flightIndex % 2 === 0;
    const rightRatio = goingLeftOnDown ? 1 - flightFrac : flightFrac;

    const x = lerp(minX, maxX, rightRatio);
    const y = lerp(walkTopY, walkBottomY, u) + strideBounce;

    let facing: "left" | "right";
    if (direction === -1) {
      facing = goingLeftOnDown ? "right" : "left";
    } else {
      facing = goingLeftOnDown ? "left" : "right";
    }

    return {
      x: Number(x.toFixed(1)),
      y: Number(y.toFixed(1)),
      phase: "walk",
      walkBlend: 1,
      stridePhase,
      zIndex: 2,
      frame,
      facing,
      walkState,
      tiltDeg: walkState === "down" ? 5 : walkState === "up" ? -6 : 0,
    };
  }

  // 4. Smooth climb upward onto the #kontak Mari Terhubung ledge & gradual fold into crouch
  if (safeScroll < climbEnd) {
    const t = smoothstep((safeScroll - climbStart) / Math.max(1, climbEnd - climbStart));
    const x = lerp(maxX, contactScreenX, t);
    const y = lerp(walkBottomY, contactScreenY, t) - Math.sin(Math.PI * t) * 16;
    return {
      x: Number(x.toFixed(1)),
      y: Number(y.toFixed(1)),
      phase: "climb",
      walkBlend: Number((1 - t).toFixed(3)),
      stridePhase,
      zIndex: t > 0.35 ? 20 : 2,
      frame,
      facing: "left",
      walkState,
      tiltDeg: Number((-Math.sin(Math.PI * t) * 11).toFixed(1)),
    };
  }

  // 5. Crouched cleanly on top of the Mari Terhubung divider ledge (same consistent size!)
  return {
    x: Number(contactScreenX.toFixed(1)),
    y: Number(contactScreenY.toFixed(1)),
    phase: "contact",
    walkBlend: 0,
    stridePhase: 0,
    zIndex: 20,
    frame: 0,
    facing: "left",
    walkState: "idle",
    tiltDeg: 0,
  };
}
