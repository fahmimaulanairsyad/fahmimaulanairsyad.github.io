export type CatJourneyPhase =
  | "peek_hero"
  | "climb_up_hero"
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
  /** 1.0 = iconic front-peeking pose gripping Hero photo card rim (head + 2 paws) */
  peekBlend: number;
  /** 1.0 = proud upright sitting pose atop Mari Terhubung divider */
  sitBlend: number;
  /** Subtle athletic crouch/step bias (0..1) */
  crouchBlend: number;
  /** Spatial threshold clip percentages (0..100) so cat physically enters/exits space tears */
  clipLeftPct: number;
  clipRightPct: number;
  clipBottomPct: number;
  /** Cosmic energy intensity (0..1) while crossing a Void Portal threshold */
  portalEnergy: number;
  /** Active Cosmic Space-Tear Portal visual state */
  riftActive: boolean;
  riftX: number;
  riftY: number;
  /** 0..1 tear height & width opening progress */
  riftOpen: number;
  /** Which side the portal faces ("left" | "right") for perspective lean */
  riftSide: "left" | "right";
  /** Active border rail index (-1 on Hero/Contact, 0..N-1 on DOM border rails) */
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
  /** Document-space horizontal bounds of Hero photo card top edge */
  heroCardLeftX?: number;
  heroCardRightX?: number;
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
 * 100% Border-Grounded + Cosmic Space-Tear Portal Choreography:
 * 1. "peek_hero"      (scroll <= 20px): Iconic front-facing peeking pose gripping Hero photo card rim (head + 2 paws, z-20).
 * 2. "climb_up_hero"  (20..210px): Pulls up cleanly from behind Hero photo card edge onto top border -> struts right -> enters Cosmic Portal #0 on photo card's right edge!
 * 3. "rail_walk" & "portal_cross": Dynamically locked onto EVERY measured real DOM horizontal border (`data-cat-rail`):
 *    - Tears open a foreshortened Cosmic Galaxy Rift right on the start edge of the border
 *    - Cat physically steps OUT slice-by-slice onto the border (`clipLeftPct`/`clipRightPct`)
 *    - Walks cleanly ON TOP OF THE REAL WEB BORDER (`y = rail.docY - scroll - pawOffsetY`, `z-2` behind text & logos)
 *    - Steps physically INTO a matching Cosmic Galaxy Rift at the opposite edge of that border -> teleports seamlessly to the next border!
 * 4. "contact_emerge" -> "sit_contact" (#kontak Mari Terhubung, z-20):
 *    - Final Cosmic Galaxy Rift opens right on the Mari Terhubung divider line
 *    - Cat steps out directly onto the divider line and folds smoothly into a proud upright sitting pose (`sitBlend = 1`)!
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
  heroCardLeftX,
  heroCardRightX,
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
  const heroBorderScreenY = heroScreenY + pawOffsetY;

  const contactScreenX = contactDocX;
  const contactScreenY = contactDocY - safeScroll;
  const contactBorderScreenY = contactScreenY + pawOffsetY;

  const isMoving = Math.abs(velocity) > 0.08 && direction !== 0;
  const walkState: "idle" | "down" | "up" = !isMoving ? "idle" : direction === 1 ? "down" : "up";

  const safeCycle = Math.max(96, cyclePx);
  const stridePhase = (safeScroll / safeCycle) * Math.PI * 2;
  const normPhase = ((stridePhase % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const frame = (Math.floor((normPhase / (Math.PI * 2)) * 4) % 4) as 0 | 1 | 2 | 3;

  const cardLeft = heroCardLeftX ?? heroDocX - 45;
  const cardRight = heroCardRightX ?? heroDocX + catWidth + 45;

  // Build normalized real DOM border rails (or fallback evenly distributed rails for headless unit tests)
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

  const peekEnd = 20;
  const heroPortalEnd = Math.min(225, safeLimit * 0.08);
  const contactReadyScroll = Math.max(heroPortalEnd + 360, contactDocY - viewportHeight * 0.34);
  const sitStart = Math.min(Math.max(heroPortalEnd + 360, safeLimit - 24), contactReadyScroll);
  const contactEmergeStart = Math.max(heroPortalEnd + 220, sitStart - Math.min(310, safeLimit * 0.11));

  // 1. ICONIC HERO PEEK-CLIMB POSE (front-facing head + 2 gripping paws resting on top rim of Fahmi's photo box!)
  if (safeScroll <= peekEnd) {
    return {
      x: Number(heroScreenX.toFixed(1)),
      y: Number(heroScreenY.toFixed(1)),
      phase: "peek_hero",
      peekBlend: 1,
      sitBlend: 0,
      crouchBlend: 0,
      clipLeftPct: 0,
      clipRightPct: 0,
      clipBottomPct: 0,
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

  // 2. CLIMB UP OVER HERO PHOTO BOX RIM -> STEP INTO COSMIC PORTAL #0 AT TOP-RIGHT EDGE OF PHOTO CARD
  if (safeScroll < heroPortalEnd) {
    const u = clamp01((safeScroll - peekEnd) / Math.max(1, heroPortalEnd - peekEnd));
    const portal0X = Math.min(viewportWidth - 26, cardRight + 16);
    const portal0Y = heroBorderScreenY - catHeight * 0.44;

    // 0.00..0.38: Pull up cleanly from behind the photo card rim (clipped right at photo card top border!)
    if (u < 0.38) {
      const p = smoothstep(u / 0.38);
      // First half lifts peek head; second half rises full side-view cat cleanly above the card top border
      const peekBlend = Number(clamp01(1 - p * 1.45).toFixed(3));
      const riseOffset = lerp(52, 0, clamp01((p - 0.18) / 0.82));
      const y = heroScreenY + (peekBlend > 0.5 ? -p * 14 : riseOffset);
      const clipBottomPct = peekBlend > 0.5 ? 0 : Number(clamp01(riseOffset / catHeight) * 100);
      return {
        x: Number(lerp(heroScreenX, Math.max(cardLeft, heroScreenX + 10), p).toFixed(1)),
        y: Number(y.toFixed(1)),
        phase: "climb_up_hero",
        peekBlend,
        sitBlend: 0,
        crouchBlend: Number((0.45 * (1 - p)).toFixed(3)),
        clipLeftPct: 0,
        clipRightPct: 0,
        clipBottomPct: Number(clipBottomPct.toFixed(2)),
        portalEnergy: 0,
        riftActive: p > 0.65,
        riftX: Number(portal0X.toFixed(1)),
        riftY: Number(portal0Y.toFixed(1)),
        riftOpen: Number(smoothstep((p - 0.65) / 0.35).toFixed(3)),
        riftSide: "right",
        railIndex: -1,
        stridePhase,
        zIndex: 20,
        frame,
        facing: direction === -1 ? "left" : "right",
        walkState,
        tiltDeg: 0,
      };
    }

    // 0.38..1.00: Strut rightward along top of Fahmi's photo box & step slice-by-slice INTO Cosmic Portal #0!
    const p = (u - 0.38) / 0.62;
    const ps = smoothstep(p);
    const startX = Math.max(cardLeft, heroScreenX + 10);
    const endX = portal0X + 6; // tail clears portal slit completely
    const x = lerp(startX, endX, ps);
    const clipRightPct = clamp01((x + catWidth - portal0X) / catWidth) * 100;
    const portalEnergy = Math.sin(Math.PI * clamp01(clipRightPct / 100));
    const riftOpen = p < 0.84 ? 1 : smoothstep((1 - p) / 0.16);

    return {
      x: Number(x.toFixed(1)),
      y: Number(heroScreenY.toFixed(1)),
      phase: clipRightPct > 2 ? "portal_cross" : "climb_up_hero",
      peekBlend: 0,
      sitBlend: 0,
      crouchBlend: 0,
      clipLeftPct: 0,
      clipRightPct: Number(clipRightPct.toFixed(2)),
      clipBottomPct: 0,
      portalEnergy: Number(portalEnergy.toFixed(3)),
      riftActive: riftOpen > 0.02,
      riftX: Number(portal0X.toFixed(1)),
      riftY: Number(portal0Y.toFixed(1)),
      riftOpen: Number(riftOpen.toFixed(3)),
      riftSide: "right",
      railIndex: -1,
      stridePhase,
      zIndex: clipRightPct > 35 ? 2 : 20,
      frame,
      facing: direction === -1 ? "left" : "right",
      walkState,
      tiltDeg: 0,
    };
  }

  // 3. BORDER-GROUNDED PORTAL HOPPING ACROSS ALL REAL DOM HORIZONTAL BORDERS (z-2 behind text & logos!)
  if (safeScroll < contactEmergeStart && usableRails.length > 0) {
    const midSpan = Math.max(100, contactEmergeStart - heroPortalEnd);

    // Compute monotone scroll window boundaries anchored to each real DOM border's natural viewport center!
    const n = usableRails.length;
    const centers = usableRails.map((r, i) => {
      const natural = r.docY - viewportHeight * 0.56;
      const even = heroPortalEnd + ((i + 0.5) / n) * midSpan;
      // Blend 75% natural DOM center + 25% even spacing so every rail is centered comfortably on screen
      return clamp(natural * 0.75 + even * 0.25, heroPortalEnd + 10, contactEmergeStart - 10);
    });

    // Enforce strictly increasing boundaries between adjacent rails
    const bounds: number[] = [heroPortalEnd];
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

    // Clamp railScreenY strictly to the real DOM border line (guaranteed on-screen by center anchoring!)
    const rawRailScreenY = rail.docY - safeScroll;
    // Only clamp softly if extreme rapid scroll temporarily pushes a rail beyond navbar/bottom edge
    const railScreenY = clamp(rawRailScreenY, 84 + pawOffsetY * 0.65, viewportHeight - 14);
    const catY = railScreenY - pawOffsetY;

    const leftPortalX = clamp(rail.leftX, 26, Math.max(28, viewportWidth * 0.35));
    const rightPortalX = clamp(rail.rightX, Math.min(viewportWidth - 28, viewportWidth * 0.65), viewportWidth - 26);

    // Alternate left -> right (even rails) and right -> left (odd rails) so every portal emerges cleanly on the opposite side!
    const goingRight = railIdx % 2 === 0;
    const facing: "left" | "right" =
      direction === -1 ? (goingRight ? "left" : "right") : goingRight ? "right" : "left";

    const riftY = railScreenY - catHeight * 0.44;

    if (goingRight) {
      // 0.00..0.24: Emerge slice-by-slice OUT of LEFT Cosmic Portal onto the real horizontal border!
      if (u < 0.24) {
        const p = u / 0.24;
        const ps = smoothstep(p);
        const x = lerp(leftPortalX - catWidth - 4, leftPortalX + 10, ps);
        const clipLeftPct = clamp01((leftPortalX - x) / catWidth) * 100;
        const riftOpen = p < 0.18 ? smoothstep(p / 0.18) : p > 0.82 ? smoothstep((1 - p) / 0.18) : 1;
        const portalEnergy = Math.sin(Math.PI * clamp01(clipLeftPct / 100));
        return {
          x: Number(x.toFixed(1)),
          y: Number(catY.toFixed(1)),
          phase: "portal_cross",
          peekBlend: 0,
          sitBlend: 0,
          crouchBlend: 0,
          clipLeftPct: Number(clipLeftPct.toFixed(2)),
          clipRightPct: 0,
          clipBottomPct: 0,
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

      // 0.24..0.76: Smooth grounded feline walk ON TOP OF THE REAL WEB BORDER (left -> right)!
      if (u < 0.76) {
        const p = (u - 0.24) / 0.52;
        const x = lerp(leftPortalX + 10, rightPortalX - catWidth - 10, p);
        // Right portal starts tearing open right before the cat reaches the edge
        const preOpen = p > 0.86 ? smoothstep((p - 0.86) / 0.14) : 0;
        return {
          x: Number(x.toFixed(1)),
          y: Number(catY.toFixed(1)),
          phase: "rail_walk",
          peekBlend: 0,
          sitBlend: 0,
          crouchBlend: 0,
          clipLeftPct: 0,
          clipRightPct: 0,
          clipBottomPct: 0,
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

      // 0.76..1.00: Step slice-by-slice INTO RIGHT Cosmic Portal!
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
        peekBlend: 0,
        sitBlend: 0,
        crouchBlend: 0,
        clipLeftPct: 0,
        clipRightPct: Number(clipRightPct.toFixed(2)),
        clipBottomPct: 0,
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
      // ODD RAIL (Right -> Left)
      // 0.00..0.24: Emerge slice-by-slice OUT of RIGHT Cosmic Portal moving left!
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
          peekBlend: 0,
          sitBlend: 0,
          crouchBlend: 0,
          clipLeftPct: 0,
          clipRightPct: Number(clipRightPct.toFixed(2)),
          clipBottomPct: 0,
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

      // 0.24..0.76: Smooth grounded walk ON TOP OF THE REAL WEB BORDER (right -> left)!
      if (u < 0.76) {
        const p = (u - 0.24) / 0.52;
        const x = lerp(rightPortalX - catWidth - 10, leftPortalX + 10, p);
        const preOpen = p > 0.86 ? smoothstep((p - 0.86) / 0.14) : 0;
        return {
          x: Number(x.toFixed(1)),
          y: Number(catY.toFixed(1)),
          phase: "rail_walk",
          peekBlend: 0,
          sitBlend: 0,
          crouchBlend: 0,
          clipLeftPct: 0,
          clipRightPct: 0,
          clipBottomPct: 0,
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

      // 0.76..1.00: Step slice-by-slice INTO LEFT Cosmic Portal!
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
        peekBlend: 0,
        sitBlend: 0,
        crouchBlend: 0,
        clipLeftPct: Number(clipLeftPct.toFixed(2)),
        clipRightPct: 0,
        clipBottomPct: 0,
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

    // 0.00..0.60: Step smoothly leftward OUT of Cosmic Portal right onto Mari Terhubung divider!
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
        peekBlend: 0,
        sitBlend: 0,
        crouchBlend: 0,
        clipLeftPct: 0,
        clipRightPct: Number(clipRightPct.toFixed(2)),
        clipBottomPct: 0,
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

    // 0.60..1.00: Smoothly fold upright into proud Sitting Cat Pose right on the Mari Terhubung divider!
    const s = smoothstep((u - 0.60) / 0.40);
    return {
      x: Number(contactScreenX.toFixed(1)),
      y: Number(contactScreenY.toFixed(1)),
      phase: "contact_emerge",
      peekBlend: 0,
      sitBlend: Number(s.toFixed(3)),
      crouchBlend: 0,
      clipLeftPct: 0,
      clipRightPct: 0,
      clipBottomPct: 0,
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
    peekBlend: 0,
    sitBlend: 1,
    crouchBlend: 0,
    clipLeftPct: 0,
    clipRightPct: 0,
    clipBottomPct: 0,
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
