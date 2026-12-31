export type CatJourneyPhase =
  | "peek_hero"
  | "duck_hero"
  | "rail_walk"
  | "portal_cross"
  | "contact_emerge"
  | "sit_contact";

export interface CatBorderRail {
  /** Document Y coordinate of the real horizontal website border line */
  docY: number;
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
  /** Active border rail index (-1 on Hero/Contact, 0..N-1 on real DOM border rails) */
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
  /** Real measured DOM horizontal border rails (sorted top -> bottom by docY) */
  rails?: CatBorderRail[];
  edgeMargin?: number;
  cyclePx?: number;
}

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
 * 100% Border-Grounded + 2-Layer Cosmic Space-Tear Portal Choreography (Zero Ghost Double-Cat!):
 * 1. "peek_hero"      (scroll <= 18px): Sleek peeking head behind photo rim + 2 paws gripping OVER the top border of Fahmi's photo card (z-20).
 * 2. "duck_hero"      (18..145px): Head ducks smoothly DOWN behind the photo card rim -> gripping paws release & slip down behind the card -> zero overlapping sprites!
 *    As the cat finishes hiding behind the photo card, Cosmic Portal #1 tears open on Rail 1 (#beranda bottom border right above Proyek Pilihan).
 * 3. "rail_walk" & "portal_cross": Full sleek straight-backed cat emerges out of Portal #1 onto Rail 1 and walks strictly ON TOP OF ALL REAL DOM HORIZONTAL BORDERS
 *    (`y = rail.docY - scroll - pawOffsetY`, `z-2` behind text & logos), dissolving softly through 2-layer Cosmic Space-Tear Portals between borders.
 * 4. "contact_emerge" -> "sit_contact" (#kontak Mari Terhubung, z-20):
 *    Emerges out of final Cosmic Portal directly onto the Mari Terhubung divider and folds smoothly upright into its regal sitting pose (`sitBlend = 1`).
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
  rails,
  edgeMargin = 34,
  cyclePx = 195,
}: CatJourneyInput): CatJourneyPose {
  const safeScroll = Number.isFinite(scroll) ? Math.max(0, scroll) : 0;
  const safeLimit = Number.isFinite(limit) ? Math.max(800, limit) : 3600;
  const pawOffsetY = catHeight * (180 / 196);

  const heroScreenX = heroDocX;
  const heroScreenY = heroDocY - safeScroll;

  const contactScreenX = contactDocX;
  const contactScreenY = contactDocY - safeScroll;
  const contactBorderScreenY = contactScreenY + pawOffsetY;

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
          .filter((r) => Number.isFinite(r.docY) && r.docY > heroDocY + 180 && r.docY < contactDocY - 120)
          .sort((a, b) => a.docY - b.docY)
      : [0.22, 0.37, 0.52, 0.67, 0.81].map((frac) => ({
          docY: heroDocY + (contactDocY - heroDocY) * frac,
          leftX: safeLeft,
          rightX: safeRight,
        }));

  const peekEnd = 18;
  const duckEnd = Math.min(155, safeLimit * 0.055);
  const contactReadyScroll = Math.max(duckEnd + 360, contactDocY - viewportHeight * 0.34);
  const sitStart = Math.min(Math.max(duckEnd + 360, safeLimit - 24), contactReadyScroll);
  const contactEmergeStart = Math.max(duckEnd + 220, sitStart - Math.min(310, safeLimit * 0.11));

  // 1. SLEEK HERO PEEK POSE (head peeking behind rim + two paws draping OVER top rim of Fahmi's photo box!)
  if (safeScroll <= peekEnd) {
    return {
      x: Number(heroScreenX.toFixed(1)),
      y: Number(heroScreenY.toFixed(1)),
      phase: "peek_hero",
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

  // 2. CLEAN DUCK-DOWN BEHIND HERO PHOTO CARD (zero double-cat ghosting! Head sinks behind box -> paws release -> Rail 1 portal opens!)
  if (safeScroll < duckEnd) {
    const u = clamp01((safeScroll - peekEnd) / Math.max(1, duckEnd - peekEnd));
    const duckProgress = smoothstep(u / 0.86);

    // Pre-open Cosmic Portal #1 on the left edge of Rail 1 once the cat has ducked behind the photo card!
    const firstRail = usableRails[0];
    const preOpen = u > 0.68 && firstRail ? smoothstep((u - 0.68) / 0.32) : 0;
    const firstRailScreenY = firstRail
      ? clamp(firstRail.docY - safeScroll, 84 + pawOffsetY * 0.65, viewportHeight - 14)
      : viewportHeight * 0.72;
    const firstLeftPortalX = firstRail
      ? clamp(firstRail.leftX, 26, Math.max(28, viewportWidth * 0.35))
      : safeLeft;

    return {
      x: Number(heroScreenX.toFixed(1)),
      y: Number(heroScreenY.toFixed(1)),
      phase: "duck_hero",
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

  // 3. BORDER-GROUNDED PORTAL HOPPING ACROSS ALL REAL DOM HORIZONTAL BORDERS (z-2 behind text & logos!)
  if (safeScroll < contactEmergeStart && usableRails.length > 0) {
    const midSpan = Math.max(100, contactEmergeStart - duckEnd);
    const n = usableRails.length;

    const centers = usableRails.map((r, i) => {
      const natural = r.docY - viewportHeight * 0.56;
      const even = duckEnd + ((i + 0.5) / n) * midSpan;
      return clamp(natural * 0.75 + even * 0.25, duckEnd + 10, contactEmergeStart - 10);
    });

    const bounds: number[] = [duckEnd];
    for (let i = 0; i < n - 1; i++) {
      const mid = (centers[i] + centers[i + 1]) * 0.5;
      const minBound = bounds[i] + midSpan / (n * 2.4);
      const maxBound = contactEmergeStart - ((n - 1 - i) * midSpan) / (n * 2.4);
      bounds.push(clamp(mid, minBound, Math.max(minBound, maxBound)));
    }
    bounds.push(contactEmergeStart);

    let railIdx = 0;
    while (railIdx < n - 1 && safeScroll >= bounds[railIdx + 1]) {
      railIdx++;
    }

    const rail = usableRails[railIdx];
    const rStart = bounds[railIdx];
    const rEnd = bounds[railIdx + 1];
    const u = clamp01((safeScroll - rStart) / Math.max(1, rEnd - rStart));

    const rawRailScreenY = rail.docY - safeScroll;
    const railScreenY = clamp(rawRailScreenY, 84 + pawOffsetY * 0.65, viewportHeight - 14);
    const catY = railScreenY - pawOffsetY;

    const leftPortalX = clamp(rail.leftX, 26, Math.max(28, viewportWidth * 0.35));
    const rightPortalX = clamp(rail.rightX, Math.min(viewportWidth - 28, viewportWidth * 0.65), viewportWidth - 26);

    const goingRight = railIdx % 2 === 0;
    const facing: "left" | "right" =
      direction === -1 ? (goingRight ? "left" : "right") : goingRight ? "right" : "left";

    const riftY = railScreenY - catHeight * 0.44;

    if (goingRight) {
      if (u < 0.24) {
        const p = u / 0.24;
        const ps = smoothstep(p);
        const x = lerp(leftPortalX - catWidth - 4, leftPortalX + 10, ps);
        const clipLeftPct = clamp01((leftPortalX - x) / catWidth) * 100;
        const riftOpen = p < 0.16 ? (railIdx === 0 ? 1 : smoothstep(p / 0.16)) : p > 0.82 ? smoothstep((1 - p) / 0.18) : 1;
        const portalEnergy = Math.sin(Math.PI * clamp01(clipLeftPct / 100));
        return {
          x: Number(x.toFixed(1)),
          y: Number(catY.toFixed(1)),
          phase: "portal_cross",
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

      if (u < 0.76) {
        const p = (u - 0.24) / 0.52;
        const x = lerp(leftPortalX + 10, rightPortalX - catWidth - 10, p);
        const preOpen = p > 0.86 ? smoothstep((p - 0.86) / 0.14) : 0;
        return {
          x: Number(x.toFixed(1)),
          y: Number(catY.toFixed(1)),
          phase: "rail_walk",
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

      const p = (u - 0.76) / 0.24;
      const ps = smoothstep(p);
      const x = lerp(rightPortalX - catWidth - 10, rightPortalX + 6, ps);
      const clipRightPct = clamp01((x + catWidth - rightPortalX) / catWidth) * 100;
      const riftOpen = p < 0.82 ? 1 : smoothstep((1 - p) / 0.18);
      const portalEnergy = Math.sin(Math.PI * clamp01(clipRightPct / 100));
      return {
        x: Number(x.toFixed(1)),
        y: Number(catY.toFixed(1)),
        phase: "portal_cross",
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
    } else {
      if (u < 0.24) {
        const p = u / 0.24;
        const ps = smoothstep(p);
        const x = lerp(rightPortalX + 4, rightPortalX - catWidth - 10, ps);
        const clipRightPct = clamp01((x + catWidth - rightPortalX) / catWidth) * 100;
        const riftOpen = p < 0.18 ? smoothstep(p / 0.18) : p > 0.82 ? smoothstep((1 - p) / 0.18) : 1;
        const portalEnergy = Math.sin(Math.PI * clamp01(clipRightPct / 100));
        return {
          x: Number(x.toFixed(1)),
          y: Number(catY.toFixed(1)),
          phase: "portal_cross",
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

      if (u < 0.76) {
        const p = (u - 0.24) / 0.52;
        const x = lerp(rightPortalX - catWidth - 10, leftPortalX + 10, p);
        const preOpen = p > 0.86 ? smoothstep((p - 0.86) / 0.14) : 0;
        return {
          x: Number(x.toFixed(1)),
          y: Number(catY.toFixed(1)),
          phase: "rail_walk",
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

      const p = (u - 0.76) / 0.24;
      const ps = smoothstep(p);
      const x = lerp(leftPortalX + 10, leftPortalX - catWidth - 6, ps);
      const clipLeftPct = clamp01((leftPortalX - x) / catWidth) * 100;
      const riftOpen = p < 0.82 ? 1 : smoothstep((1 - p) / 0.18);
      const portalEnergy = Math.sin(Math.PI * clamp01(clipLeftPct / 100));
      return {
        x: Number(x.toFixed(1)),
        y: Number(catY.toFixed(1)),
        phase: "portal_cross",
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
  }

  // 4. FINAL COSMIC PORTAL EMERGENCE DIRECTLY ONTO MARI TERHUBUNG DIVIDER -> FOLDS UPRIGHT INTO SIT!
  if (safeScroll < sitStart) {
    const u = clamp01((safeScroll - contactEmergeStart) / Math.max(1, sitStart - contactEmergeStart));
    const contactPortalX = Math.min(viewportWidth - 24, contactScreenX + catWidth + 14);
    const contactPortalY = contactBorderScreenY - catHeight * 0.44;

    if (u < 0.60) {
      const p = u / 0.60;
      const ps = smoothstep(p);
      const x = lerp(contactPortalX + 6, contactScreenX, ps);
      const clipRightPct = clamp01((x + catWidth - contactPortalX) / catWidth) * 100;
      const riftOpen = p < 0.16 ? smoothstep(p / 0.16) : p > 0.80 ? smoothstep((1 - p) / 0.20) : 1;
      const portalEnergy = Math.sin(Math.PI * clamp01(clipRightPct / 100));
      return {
        x: Number(x.toFixed(1)),
        y: Number(contactScreenY.toFixed(1)),
        phase: "contact_emerge",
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
      x: Number(contactScreenX.toFixed(1)),
      y: Number(contactScreenY.toFixed(1)),
      phase: "contact_emerge",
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
    x: Number(contactScreenX.toFixed(1)),
    y: Number(contactScreenY.toFixed(1)),
    phase: "sit_contact",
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
