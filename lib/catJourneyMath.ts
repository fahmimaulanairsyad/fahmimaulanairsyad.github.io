export type CatJourneyPhase = "perch" | "takeoff" | "walk" | "climb" | "contact";

export interface CatJourneyPose {
  /** Viewport fixed X coordinate in px (top-left of cat box) */
  x: number;
  /** Viewport fixed Y coordinate in px (top-left of cat box) */
  y: number;
  /** Active journey phase */
  phase: CatJourneyPhase;
  /** Visual mascot variant: perched on card/ledge vs 4-frame prowling walk */
  variant: "perch" | "walk";
  /** Layer stacking: 20 when perched/climbing on photo box or Mari Terhubung, 2 behind text/logos while walking */
  zIndex: 2 | 20;
  /** Walking stride frame 0..3 */
  frame: 0 | 1 | 2 | 3;
  /** Facing direction */
  facing: "left" | "right";
  /** Current scroll walk motion state */
  walkState: "idle" | "down" | "up";
  /** Optional extra body pitch during takeoff drop or upward climb onto Mari Terhubung */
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
  /** Scroll distance per stride step */
  stepPx?: number;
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
 * Computes the continuous single-cat journey across the entire portfolio:
 * 1. "perch"   (scroll <= 45px): crouched right on top of Fahmi's Hero photo box (zIndex 20).
 * 2. "takeoff" (45px .. 210px): hops smoothly off the photo box down into the right corner (zIndex drops to 2 behind text).
 * 3. "walk"    (middle of page): prowls full corner-to-corner zigzag (Right -> Left -> Right -> Left -> Right) strictly behind text & logos (zIndex 2).
 * 4. "climb"   (approaching #kontak): climbs diagonally upward onto the Mari Terhubung divider ledge (zIndex rises to 20).
 * 5. "contact" (bottom #kontak): perched cleanly on top of the Mari Terhubung box at the exact same consistent size (zIndex 20).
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
  stepPx = 68,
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

  const isMoving = Math.abs(velocity) > 0.1 && direction !== 0;
  const walkState: "idle" | "down" | "up" = !isMoving ? "idle" : direction === 1 ? "down" : "up";
  const stepIndex = Math.floor(safeScroll / Math.max(24, stepPx));
  const stepFrac = (safeScroll % Math.max(24, stepPx)) / Math.max(24, stepPx);
  const frame = (stepIndex % 4) as 0 | 1 | 2 | 3;
  const stairHop = isMoving ? -Math.sin(Math.PI * stepFrac) * 8 : 0;

  const takeoffStart = 45;
  const takeoffEnd = Math.min(220, safeLimit * 0.12);
  const climbEnd = Math.max(takeoffEnd + 240, safeLimit - 36);
  const climbStart = Math.max(takeoffEnd + 120, climbEnd - Math.min(340, safeLimit * 0.14));

  const walkTopY = Math.max(82, Math.min(130, viewportHeight * 0.14));
  const walkBottomY = Math.max(walkTopY + 120, viewportHeight - catHeight - 64);

  // 1. Perched cleanly on Fahmi's Hero photo box
  if (safeScroll <= takeoffStart) {
    return {
      x: Number(heroScreenX.toFixed(1)),
      y: Number(heroScreenY.toFixed(1)),
      phase: "perch",
      variant: "perch",
      zIndex: 20,
      frame: 0,
      facing: "left",
      walkState: "idle",
      tiltDeg: 0,
    };
  }

  // 2. Smooth takeoff off the photo box down into the right corner behind text
  if (safeScroll < takeoffEnd) {
    const t = smoothstep((safeScroll - takeoffStart) / Math.max(1, takeoffEnd - takeoffStart));
    const x = lerp(heroScreenX, maxX, t);
    const y = lerp(heroScreenY, walkTopY, t) - Math.sin(Math.PI * t) * 14;
    return {
      x: Number(x.toFixed(1)),
      y: Number(y.toFixed(1)),
      phase: "takeoff",
      variant: t > 0.22 ? "walk" : "perch",
      zIndex: t > 0.45 ? 2 : 20,
      frame,
      facing: direction === -1 ? "right" : "left",
      walkState,
      tiltDeg: Number((Math.sin(Math.PI * t) * 10).toFixed(1)),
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
    const y = lerp(walkTopY, walkBottomY, u) + stairHop;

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
      variant: "walk",
      zIndex: 2,
      frame,
      facing,
      walkState,
      tiltDeg: walkState === "down" ? 6 : walkState === "up" ? -7 : 0,
    };
  }

  // 4. Smooth climb upward onto the #kontak Mari Terhubung ledge
  if (safeScroll < climbEnd) {
    const t = smoothstep((safeScroll - climbStart) / Math.max(1, climbEnd - climbStart));
    const x = lerp(maxX, contactScreenX, t);
    const y = lerp(walkBottomY, contactScreenY, t) - Math.sin(Math.PI * t) * 18;
    return {
      x: Number(x.toFixed(1)),
      y: Number(y.toFixed(1)),
      phase: "climb",
      variant: t < 0.78 ? "walk" : "perch",
      zIndex: t > 0.35 ? 20 : 2,
      frame,
      facing: "left",
      walkState,
      tiltDeg: Number((-Math.sin(Math.PI * t) * 14).toFixed(1)),
    };
  }

  // 5. Perched cleanly on top of the Mari Terhubung divider ledge (same consistent size!)
  return {
    x: Number(contactScreenX.toFixed(1)),
    y: Number(contactScreenY.toFixed(1)),
    phase: "contact",
    variant: "perch",
    zIndex: 20,
    frame: 0,
    facing: "left",
    walkState: "idle",
    tiltDeg: 0,
  };
}
