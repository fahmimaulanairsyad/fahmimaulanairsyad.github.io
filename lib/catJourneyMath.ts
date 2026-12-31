export type CatJourneyPhase =
  | "peek_hero"
  | "duck_hero"
  | "in_portal"
  | "rail_walk"
  | "portal_cross"
  | "contact_emerge"
  | "sit_contact";

export interface CatBorderRail {
  /** Document Y coordinate of the real horizontal website border line */
  docY: number;
  /** Optional live viewport Y coordinate read straight from getBoundingClientRect() for 0.00px scroll drift */
  screenY?: number;
  /** Left X edge of the rail walkway in viewport px */
  leftX: number;
  /** Right X edge of the rail walkway in viewport px */
  rightX: number;
}

export interface CatJourneyPose {
  /** Viewport fixed X coordinate in px (top-left of cat box) */
  x: number;
  /** Viewport fixed Y coordinate in px (top-left of cat box) */
  y: number;
  /** Active storyboard phase */
  phase: CatJourneyPhase;
  /** True strictly when cat is inside hyperspace between two widely spaced DOM border rails */
  hidden: boolean;
  /** True strictly while rendering the Hero front-peeking pose (zero overlapping double-cat cross-fade!) */
  peekMode: boolean;
  /** 0 = fully peeking over Hero photo card, 1 = fully ducked down behind Hero photo card */
  duckProgress: number;
  /** 1.0 = proud upright sitting pose atop Mari Terhubung divider */
  sitBlend: number;
  /** Spatial event-horizon dissolve percentages (0..100) for feathered portal entry/exit */
  clipLeftPct: number;
  clipRightPct: number;
  /** Cosmic energy intensity (0..1) while crossing a Void Portal threshold */
  portalEnergy: number;
  /** Active Cosmic Space-Tear Portal visual state */
  riftActive: boolean;
  riftX: number;
  riftY: number;
  /** 0..1 tear opening progress */
  riftOpen: number;
  /** Which side the portal faces ("left" | "right") for foreshortened side perspective */
  riftSide: "left" | "right";
  /** Active border rail index (-1 on Hero/Contact/hyperspace, 0..N-1 on real DOM border rails) */
  railIndex: number;
  /** Continuous stride cycle phase in radians */
  stridePhase: number;
  /** Layer stacking: 20 on Hero photo box & Mari Terhubung, 2 behind text & logos on mid-page rails */
  zIndex: 2 | 20;
  /** Discrete 0..3 stride frame bucket */
  frame: 0 | 1 | 2 | 3;
  /** Facing direction */
  facing: "left" | "right";
  /** Scroll motion direction */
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
  /** Consistent cat width anchored to Hero photo box reference */
  catWidth: number;
  catHeight: number;
  /** Document-space top-left of Hero photo-box peek anchor */
  heroDocX: number;
  heroDocY: number;
  /** Document-space top-left of #kontak Mari Terhubung sitting anchor */
  contactDocX: number;
  contactDocY: number;
  /** Optional live viewport Y of the #kontak divider line (from getBoundingClientRect) */
  contactLineScreenY?: number;
  /** Real measured DOM horizontal border rails (sorted top -> bottom by docY) */
  rails?: CatBorderRail[];
  edgeMargin?: number;
  cyclePx?: number;
}

/** SVG vertical coordinate of the outer bottom edge of the cat's purple paw outline inside viewBox 260x196 (180.0 paw sole + 1.45 outline dilate) */
export const CAT_PAW_SVG_Y = 181.45;

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function clamp01(v: number) {
  return clamp(v, 0, 1);
}

function smoothstep(t: number) {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/**
 * 100% Zero-Drift Border-Grounded + 2-Layer Cosmic Space-Tear Portal Choreography:
 * - ZERO vertical clamping on rails: whenever the cat is visible on rail `i`, its paws ALWAYS sit at
 *   `catY = liveRailScreenY - pawOffsetY` (strictly 0.00px welded to the actual DOM horizontal border!).
 * - Each rail's active scroll window `[rStart, rEnd]` is strictly derived from when that rail sits comfortably
 *   inside the visible viewport (`minTopScreenY <= railScreenY <= maxBottomScreenY`), switching smoothly at the
 *   midpoint between adjacent rails (or pausing invisibly in `"in_portal"` hyperspace if two borders are farther
 *   apart than the viewport height).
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
  contactLineScreenY,
  rails,
  edgeMargin = 34,
  cyclePx = 195,
}: CatJourneyInput): CatJourneyPose {
  const safeScroll = Number.isFinite(scroll) ? Math.max(0, scroll) : 0;
  const safeLimit = Number.isFinite(limit) ? Math.max(800, limit) : 3600;
  const pawOffsetY = catHeight * (CAT_PAW_SVG_Y / 196);

  const heroScreenX = heroDocX;
  const heroScreenY = heroDocY - safeScroll;

  const contactScreenY =
    typeof contactLineScreenY === "number" && Number.isFinite(contactLineScreenY)
      ? contactLineScreenY - pawOffsetY
      : contactDocY - safeScroll;
  const contactBorderScreenY = contactScreenY + pawOffsetY;
  const contactLineDocY = contactDocY + pawOffsetY;

  const isMoving = Math.abs(velocity) > 0.08 && direction !== 0;
  const walkState: "idle" | "down" | "up" = !isMoving ? "idle" : direction === 1 ? "down" : "up";

  const safeCycle = Math.max(96, cyclePx);
  const stridePhase = (safeScroll / safeCycle) * Math.PI * 2;
  const normPhase = ((stridePhase % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const frame = (Math.floor((normPhase / (Math.PI * 2)) * 4) % 4) as 0 | 1 | 2 | 3;

  const safeLeft = Math.max(28, edgeMargin);
  const safeRight = Math.max(safeLeft + catWidth + 40, viewportWidth - safeLeft);

  const usableRails: CatBorderRail[] =
    rails && rails.length > 0
      ? rails
          .filter((r) => Number.isFinite(r.docY) && r.docY > heroDocY + 180 && r.docY < contactLineDocY - 120)
          .sort((a, b) => a.docY - b.docY)
      : [0.22, 0.37, 0.52, 0.67, 0.81].map((frac) => ({
          docY: heroDocY + (contactLineDocY - heroDocY) * frac,
          leftX: safeLeft,
          rightX: safeRight,
        }));

  // Safe visible vertical zone for a horizontal border line so cat + flames clear fixed 64px navbar & bottom edge
  const minTopScreenY = Math.min(
    viewportHeight * 0.42,
    64 + Math.max(108, Math.round(catHeight * 0.82))
  );
  const maxBottomScreenY = Math.max(minTopScreenY + 120, viewportHeight - 16);
  const midScreenY = (minTopScreenY + maxBottomScreenY) * 0.5;

  const peekEnd = 18;
  const duckEnd = Math.min(155, safeLimit * 0.055);
  const contactEmergeStart = Math.max(
    duckEnd + 220,
    Math.min(safeLimit - 240, contactLineDocY - (maxBottomScreenY - 50))
  );
  const sitStart = Math.min(
    Math.max(contactEmergeStart + 160, safeLimit - 24),
    Math.max(contactEmergeStart + 160, contactLineDocY - midScreenY)
  );

  // 1. SLEEK HERO PEEK POSE (head peeking behind rim + two paws draping OVER top rim of Fahmi's photo box!)
  if (safeScroll <= peekEnd) {
    return {
      x: Number(heroScreenX.toFixed(1)),
      y: Number(heroScreenY.toFixed(1)),
      phase: "peek_hero",
      hidden: false,
      peekMode: true,
      duckProgress: 0,
      sitBlend: 0,
      clipLeftPct: 0,
      clipRightPct: 0,
      portalEnergy: 0,
      riftActive: false,
      riftX: 0,
      riftY: 0,
      riftOpen: 0,
      riftSide: "left",
      railIndex: -1,
      stridePhase: 0,
      zIndex: 20,
      frame: 0,
      facing: "left",
      walkState: "idle",
      tiltDeg: 0,
    };
  }

  // 2. CLEAN DUCK-DOWN BEHIND HERO PHOTO CARD (zero double-cat ghosting! Head sinks behind box -> paws fade out on rim!)
  if (safeScroll < duckEnd) {
    const u = clamp01((safeScroll - peekEnd) / Math.max(1, duckEnd - peekEnd));
    const duckProgress = smoothstep(u / 0.86);

    const firstRail = usableRails[0];
    const firstRailScreenY = firstRail
      ? (typeof firstRail.screenY === "number" && Number.isFinite(firstRail.screenY)
          ? firstRail.screenY
          : firstRail.docY - safeScroll)
      : -999;
    const firstRailVisible =
      firstRail && firstRailScreenY >= minTopScreenY - 12 && firstRailScreenY <= maxBottomScreenY + 12;
    const preOpen = u > 0.68 && firstRailVisible ? smoothstep((u - 0.68) / 0.32) : 0;
    const firstLeftPortalX = firstRail
      ? clamp(firstRail.leftX, 26, Math.max(28, viewportWidth * 0.35))
      : safeLeft;

    return {
      x: Number(heroScreenX.toFixed(1)),
      y: Number(heroScreenY.toFixed(1)),
      phase: "duck_hero",
      hidden: false,
      peekMode: true,
      duckProgress: Number(duckProgress.toFixed(3)),
      sitBlend: 0,
      clipLeftPct: 0,
      clipRightPct: 0,
      portalEnergy: 0,
      riftActive: preOpen > 0.02,
      riftX: Number(firstLeftPortalX.toFixed(1)),
      riftY: Number((firstRailScreenY - catHeight * 0.44).toFixed(1)),
      riftOpen: Number(preOpen.toFixed(3)),
      riftSide: "left",
      railIndex: -1,
      stridePhase: 0,
      zIndex: preOpen > 0.2 ? 2 : 20,
      frame: 0,
      facing: "left",
      walkState,
      tiltDeg: 0,
    };
  }

  // 3. BORDER-GROUNDED PORTAL HOPPING ACROSS REAL DOM HORIZONTAL BORDERS (ZERO vertical clamp!)
  if (safeScroll < contactEmergeStart && usableRails.length > 0) {
    const n = usableRails.length;

    // Build strictly non-overlapping viewport-visible scroll windows [start, end] for each rail
    const windows = usableRails.map((rail, i) => {
      const enter = rail.docY - maxBottomScreenY;
      const exit = rail.docY - minTopScreenY;
      const prevMid =
        i === 0 ? duckEnd : (usableRails[i - 1].docY + rail.docY) * 0.5 - midScreenY;
      const nextMid =
        i === n - 1
          ? contactEmergeStart
          : (rail.docY + usableRails[i + 1].docY) * 0.5 - midScreenY;

      const start = Math.max(duckEnd, enter, prevMid);
      const end = Math.min(contactEmergeStart, exit, nextMid);
      return { rail, i, start, end };
    });

    const activeWin = windows.find((w) => w.end - w.start >= 48 && safeScroll >= w.start && safeScroll <= w.end);

    // If scrolling through a tall section gap between two rails, keep cat hidden inside hyperspace
    // (NEVER float detached in mid-air off a border line!)
    if (!activeWin) {
      return {
        x: -999,
        y: -999,
        phase: "in_portal",
        hidden: true,
        peekMode: false,
        duckProgress: 1,
        sitBlend: 0,
        clipLeftPct: 100,
        clipRightPct: 100,
        portalEnergy: 0,
        riftActive: false,
        riftX: 0,
        riftY: 0,
        riftOpen: 0,
        riftSide: "left",
        railIndex: -1,
        stridePhase,
        zIndex: 2,
        frame,
        facing: "right",
        walkState,
        tiltDeg: 0,
      };
    }

    const { rail, i: railIdx, start: rStart, end: rEnd } = activeWin;
    const u = clamp01((safeScroll - rStart) / Math.max(1, rEnd - rStart));

    // GOLDEN RULE: Exact 0.00px welded line position (NO clamp!)
    const railScreenY =
      typeof rail.screenY === "number" && Number.isFinite(rail.screenY)
        ? rail.screenY
        : rail.docY - safeScroll;
    const catY = railScreenY - pawOffsetY;

    const leftPortalX = clamp(rail.leftX, 26, Math.max(28, viewportWidth * 0.35));
    const rightPortalX = clamp(
      rail.rightX,
      Math.min(viewportWidth - 28, viewportWidth * 0.65),
      viewportWidth - 26
    );

    const goingRight = railIdx % 2 === 0;
    const facing: "left" | "right" =
      direction === -1 ? (goingRight ? "left" : "right") : goingRight ? "right" : "left";

    const riftY = railScreenY - catHeight * 0.44;

    if (goingRight) {
      if (u < 0.22) {
        const p = u / 0.22;
        const ps = smoothstep(p);
        const x = lerp(leftPortalX - catWidth - 4, leftPortalX + 10, ps);
        const clipLeftPct = clamp01((leftPortalX - x) / catWidth) * 100;
        const riftOpen =
          p < 0.16 ? (railIdx === 0 ? 1 : smoothstep(p / 0.16)) : p > 0.82 ? smoothstep((1 - p) / 0.18) : 1;
        const portalEnergy = Math.sin(Math.PI * clamp01(clipLeftPct / 100));
        return {
          x: Number(x.toFixed(1)),
          y: Number(catY.toFixed(1)),
          phase: "portal_cross",
          hidden: false,
          peekMode: false,
          duckProgress: 1,
          sitBlend: 0,
          clipLeftPct: Number(clipLeftPct.toFixed(2)),
          clipRightPct: 0,
          portalEnergy: Number(portalEnergy.toFixed(3)),
          riftActive: riftOpen > 0.02,
          riftX: Number(leftPortalX.toFixed(1)),
          riftY: Number(riftY.toFixed(1)),
          riftOpen: Number(riftOpen.toFixed(3)),
          riftSide: "left",
          railIndex: railIdx,
          stridePhase,
          zIndex: 2,
          frame,
          facing,
          walkState,
          tiltDeg: 0,
        };
      }

      if (u < 0.78) {
        const p = (u - 0.22) / 0.56;
        const x = lerp(leftPortalX + 10, rightPortalX - catWidth - 10, p);
        const preOpen = p > 0.86 ? smoothstep((p - 0.86) / 0.14) : 0;
        return {
          x: Number(x.toFixed(1)),
          y: Number(catY.toFixed(1)),
          phase: "rail_walk",
          hidden: false,
          peekMode: false,
          duckProgress: 1,
          sitBlend: 0,
          clipLeftPct: 0,
          clipRightPct: 0,
          portalEnergy: 0,
          riftActive: preOpen > 0.02,
          riftX: Number(rightPortalX.toFixed(1)),
          riftY: Number(riftY.toFixed(1)),
          riftOpen: Number(preOpen.toFixed(3)),
          riftSide: "right",
          railIndex: railIdx,
          stridePhase,
          zIndex: 2,
          frame,
          facing,
          walkState,
          tiltDeg: 0,
        };
      }

      const p = (u - 0.78) / 0.22;
      const ps = smoothstep(p);
      const x = lerp(rightPortalX - catWidth - 10, rightPortalX + 6, ps);
      const clipRightPct = clamp01((x + catWidth - rightPortalX) / catWidth) * 100;
      const riftOpen = p < 0.82 ? 1 : smoothstep((1 - p) / 0.18);
      const portalEnergy = Math.sin(Math.PI * clamp01(clipRightPct / 100));
      return {
        x: Number(x.toFixed(1)),
        y: Number(catY.toFixed(1)),
        phase: "portal_cross",
        hidden: false,
        peekMode: false,
        duckProgress: 1,
        sitBlend: 0,
        clipLeftPct: 0,
        clipRightPct: Number(clipRightPct.toFixed(2)),
        portalEnergy: Number(portalEnergy.toFixed(3)),
        riftActive: riftOpen > 0.02,
        riftX: Number(rightPortalX.toFixed(1)),
        riftY: Number(riftY.toFixed(1)),
        riftOpen: Number(riftOpen.toFixed(3)),
        riftSide: "right",
        railIndex: railIdx,
        stridePhase,
        zIndex: 2,
        frame,
        facing,
        walkState,
        tiltDeg: 0,
      };
    }

    // Odd rail: right -> left
    if (u < 0.22) {
      const p = u / 0.22;
      const ps = smoothstep(p);
      const x = lerp(rightPortalX + 4, rightPortalX - catWidth - 10, ps);
      const clipRightPct = clamp01((x + catWidth - rightPortalX) / catWidth) * 100;
      const riftOpen = p < 0.18 ? smoothstep(p / 0.18) : p > 0.82 ? smoothstep((1 - p) / 0.18) : 1;
      const portalEnergy = Math.sin(Math.PI * clamp01(clipRightPct / 100));
      return {
        x: Number(x.toFixed(1)),
        y: Number(catY.toFixed(1)),
        phase: "portal_cross",
        hidden: false,
        peekMode: false,
        duckProgress: 1,
        sitBlend: 0,
        clipLeftPct: 0,
        clipRightPct: Number(clipRightPct.toFixed(2)),
        portalEnergy: Number(portalEnergy.toFixed(3)),
        riftActive: riftOpen > 0.02,
        riftX: Number(rightPortalX.toFixed(1)),
        riftY: Number(riftY.toFixed(1)),
        riftOpen: Number(riftOpen.toFixed(3)),
        riftSide: "right",
        railIndex: railIdx,
        stridePhase,
        zIndex: 2,
        frame,
        facing,
        walkState,
        tiltDeg: 0,
      };
    }

    if (u < 0.78) {
      const p = (u - 0.22) / 0.56;
      const x = lerp(rightPortalX - catWidth - 10, leftPortalX + 10, p);
      const preOpen = p > 0.86 ? smoothstep((p - 0.86) / 0.14) : 0;
      return {
        x: Number(x.toFixed(1)),
        y: Number(catY.toFixed(1)),
        phase: "rail_walk",
        hidden: false,
        peekMode: false,
        duckProgress: 1,
        sitBlend: 0,
        clipLeftPct: 0,
        clipRightPct: 0,
        portalEnergy: 0,
        riftActive: preOpen > 0.02,
        riftX: Number(leftPortalX.toFixed(1)),
        riftY: Number(riftY.toFixed(1)),
        riftOpen: Number(preOpen.toFixed(3)),
        riftSide: "left",
        railIndex: railIdx,
        stridePhase,
        zIndex: 2,
        frame,
        facing,
        walkState,
        tiltDeg: 0,
      };
    }

    const p = (u - 0.78) / 0.22;
    const ps = smoothstep(p);
    const x = lerp(leftPortalX + 10, leftPortalX - catWidth - 6, ps);
    const clipLeftPct = clamp01((leftPortalX - x) / catWidth) * 100;
    const riftOpen = p < 0.82 ? 1 : smoothstep((1 - p) / 0.18);
    const portalEnergy = Math.sin(Math.PI * clamp01(clipLeftPct / 100));
    return {
      x: Number(x.toFixed(1)),
      y: Number(catY.toFixed(1)),
      phase: "portal_cross",
      hidden: false,
      peekMode: false,
      duckProgress: 1,
      sitBlend: 0,
      clipLeftPct: Number(clipLeftPct.toFixed(2)),
      clipRightPct: 0,
      portalEnergy: Number(portalEnergy.toFixed(3)),
      riftActive: riftOpen > 0.02,
      riftX: Number(leftPortalX.toFixed(1)),
      riftY: Number(riftY.toFixed(1)),
      riftOpen: Number(riftOpen.toFixed(3)),
      riftSide: "left",
      railIndex: railIdx,
      stridePhase,
      zIndex: 2,
      frame,
      facing,
      walkState,
      tiltDeg: 0,
    };
  }

  // 4. FINAL COSMIC PORTAL EMERGENCE DIRECTLY ONTO MARI TERHUBUNG DIVIDER -> FOLDS UPRIGHT INTO SIT!
  if (safeScroll < sitStart) {
    const u = clamp01((safeScroll - contactEmergeStart) / Math.max(1, sitStart - contactEmergeStart));
    const contactPortalX = Math.min(viewportWidth - 24, contactDocX + catWidth + 14);
    const contactPortalY = contactBorderScreenY - catHeight * 0.44;

    if (u < 0.60) {
      const p = u / 0.60;
      const ps = smoothstep(p);
      const x = lerp(contactPortalX + 6, contactDocX, ps);
      const clipRightPct = clamp01((x + catWidth - contactPortalX) / catWidth) * 100;
      const riftOpen = p < 0.16 ? smoothstep(p / 0.16) : p > 0.80 ? smoothstep((1 - p) / 0.20) : 1;
      const portalEnergy = Math.sin(Math.PI * clamp01(clipRightPct / 100));
      return {
        x: Number(x.toFixed(1)),
        y: Number(contactScreenY.toFixed(1)),
        phase: "contact_emerge",
        hidden: false,
        peekMode: false,
        duckProgress: 1,
        sitBlend: 0,
        clipLeftPct: 0,
        clipRightPct: Number(clipRightPct.toFixed(2)),
        portalEnergy: Number(portalEnergy.toFixed(3)),
        riftActive: riftOpen > 0.02,
        riftX: Number(contactPortalX.toFixed(1)),
        riftY: Number(contactPortalY.toFixed(1)),
        riftOpen: Number(riftOpen.toFixed(3)),
        riftSide: "right",
        railIndex: -1,
        stridePhase,
        zIndex: 20,
        frame,
        facing: direction === -1 ? "right" : "left",
        walkState,
        tiltDeg: 0,
      };
    }

    const s = smoothstep((u - 0.60) / 0.40);
    return {
      x: Number(contactDocX.toFixed(1)),
      y: Number(contactScreenY.toFixed(1)),
      phase: "contact_emerge",
      hidden: false,
      peekMode: false,
      duckProgress: 1,
      sitBlend: Number(s.toFixed(3)),
      clipLeftPct: 0,
      clipRightPct: 0,
      portalEnergy: 0,
      riftActive: false,
      riftX: 0,
      riftY: 0,
      riftOpen: 0,
      riftSide: "right",
      railIndex: -1,
      stridePhase,
      zIndex: 20,
      frame: 0,
      facing: "left",
      walkState: "idle",
      tiltDeg: 0,
    };
  }

  // 5. PROUD UPRIGHT SITTING POSE atop Mari Terhubung (#kontak, z-20, sitBlend = 1!)
  return {
    x: Number(contactDocX.toFixed(1)),
    y: Number(contactScreenY.toFixed(1)),
    phase: "sit_contact",
    hidden: false,
    peekMode: false,
    duckProgress: 1,
    sitBlend: 1,
    clipLeftPct: 0,
    clipRightPct: 0,
    portalEnergy: 0,
    riftActive: false,
    riftX: 0,
    riftY: 0,
    riftOpen: 0,
    riftSide: "right",
    railIndex: -1,
    stridePhase: 0,
    zIndex: 20,
    frame: 0,
    facing: "left",
    walkState: "idle",
    tiltDeg: 0,
  };
}
