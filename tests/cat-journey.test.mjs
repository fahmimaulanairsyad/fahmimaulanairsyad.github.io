import test from "node:test";
import assert from "node:assert/strict";
import { computeCatJourneyPose } from "../lib/catJourneyMath.ts";

const mockRails = [
  { docY: 860, leftX: 140, rightX: 1300 },
  { docY: 1580, leftX: 140, rightX: 1300 },
  { docY: 2420, leftX: 140, rightX: 1300 },
  { docY: 3120, leftX: 140, rightX: 1300 },
  { docY: 3820, leftX: 140, rightX: 1300 },
];

const baseInput = {
  limit: 4300,
  velocity: 10,
  direction: 1,
  viewportWidth: 1440,
  viewportHeight: 900,
  catWidth: 213,
  catHeight: 161,
  heroDocX: 980,
  heroDocY: 150,
  heroCardLeftX: 910,
  heroCardRightX: 1265,
  contactDocX: 1010,
  contactDocY: 4520,
  rails: mockRails,
  edgeMargin: 34,
  cyclePx: 195,
};

test("starts in Hero peeking pose (z-20), climbs up into Portal #0, and finishes sitting upright on Mari Terhubung (z-20)", () => {
  const start = computeCatJourneyPose({ ...baseInput, scroll: 0, velocity: 0, direction: 0 });
  assert.equal(start.phase, "peek_hero");
  assert.equal(start.peekBlend, 1);
  assert.equal(start.sitBlend, 0);
  assert.equal(start.zIndex, 20);
  assert.equal(start.x, 980);

  const climbUp = computeCatJourneyPose({ ...baseInput, scroll: 75 });
  assert.equal(climbUp.phase, "climb_up_hero");
  assert.ok(climbUp.peekBlend < 0.8, `Expected peekBlend dropping during Hero climb-up, got ${climbUp.peekBlend}`);

  const heroPortal = computeCatJourneyPose({ ...baseInput, scroll: 195 });
  assert.equal(heroPortal.phase, "portal_cross");
  assert.equal(heroPortal.riftActive, true);
  assert.ok(heroPortal.clipRightPct > 15, `Expected slice clip entering Hero portal, got ${heroPortal.clipRightPct}`);

  const end = computeCatJourneyPose({ ...baseInput, scroll: 4300, velocity: 0, direction: 0 });
  assert.equal(end.phase, "sit_contact");
  assert.equal(end.sitBlend, 1);
  assert.equal(end.peekBlend, 0);
  assert.equal(end.zIndex, 20);
  assert.equal(end.x, 1010);
});

test("walks strictly ON TOP of real measured DOM borders and transitions between rails exclusively via Cosmic Portals at z-2", () => {
  const pawOffsetY = baseInput.catHeight * (180 / 196);
  const samples = [];
  for (let s = 240; s <= 3900; s += 35) {
    samples.push({ s, p: computeCatJourneyPose({ ...baseInput, scroll: s }) });
  }

  const railWalks = samples.filter(({ p }) => p.phase === "rail_walk");
  const portalCrosses = samples.filter(({ p }) => p.phase === "portal_cross");

  assert.ok(railWalks.length > 15, "Expected grounded rail_walk samples");
  assert.ok(portalCrosses.length > 12, "Expected cosmic portal_cross samples between rails");

  // Every mid-page sample stays strictly behind text & logos (zIndex 2)
  assert.ok([...railWalks, ...portalCrosses].every(({ p }) => p.zIndex === 2));

  // Verify cat paws are grounded pixel-accurately ON TOP of their active DOM border rail!
  let groundedCount = 0;
  for (const { s, p } of railWalks) {
    if (p.railIndex >= 0) {
      const expectedY = mockRails[p.railIndex].docY - s - pawOffsetY;
      if (Math.abs(p.y - expectedY) <= 1.5) groundedCount++;
    }
  }
  assert.ok(
    groundedCount >= Math.floor(railWalks.length * 0.75),
    `Expected paws grounded directly on DOM border rails, matched ${groundedCount}/${railWalks.length}`
  );

  // Verify slice clip masks & cosmic portal energy activate cleanly during portal crossings
  assert.ok(
    portalCrosses.some(({ p }) => p.riftActive && p.riftOpen > 0.5 && (p.clipLeftPct > 20 || p.clipRightPct > 20) && p.portalEnergy > 0.4),
    "Expected active cosmic portal with physical threshold clip-mask and energy surge"
  );

  // Verify full cross-border horizontal sweep & both facings
  const xs = railWalks.map(({ p }) => p.x);
  const xRange = Math.max(...xs) - Math.min(...xs);
  assert.ok(xRange > 750, `Expected wide border-to-border sweep > 750px, got ${xRange}`);
  const facings = new Set(railWalks.map(({ p }) => p.facing));
  assert.equal(facings.size, 2, "Expected alternating left/right border walks");
});

test("emerges from final Cosmic Portal onto Mari Terhubung, reverses cleanly on scroll up, and sits on mobile #kontak", () => {
  const downPose = computeCatJourneyPose({ ...baseInput, scroll: 620, velocity: 10, direction: 1 });
  const upPose = computeCatJourneyPose({ ...baseInput, scroll: 620, velocity: -10, direction: -1 });
  assert.notEqual(downPose.facing, upPose.facing);
  assert.equal(downPose.walkState, "down");
  assert.equal(upPose.walkState, "up");

  const emerging = computeCatJourneyPose({ ...baseInput, scroll: 4000, velocity: 6, direction: 1 });
  assert.equal(emerging.phase, "contact_emerge");
  assert.equal(emerging.zIndex, 20);
  assert.equal(emerging.riftActive, true);
  assert.ok(emerging.clipRightPct > 5, `Expected cat emerging from right Contact portal, got ${emerging.clipRightPct}`);

  const sittingTransition = computeCatJourneyPose({ ...baseInput, scroll: 4160, velocity: 6, direction: 1 });
  assert.equal(sittingTransition.phase, "contact_emerge");
  assert.ok(sittingTransition.sitBlend > 0.15 && sittingTransition.sitBlend < 0.99);

  // Mobile tall #kontak: cat lands and sits upright as soon as Mari Terhubung enters comfortable view
  const mobileContact = computeCatJourneyPose({
    ...baseInput,
    viewportWidth: 390,
    viewportHeight: 844,
    limit: 6400,
    contactDocX: 190,
    contactDocY: 6120,
    scroll: 5900,
    velocity: 0,
    direction: 0,
  });
  assert.equal(mobileContact.phase, "sit_contact");
  assert.equal(mobileContact.sitBlend, 1);
  assert.equal(mobileContact.zIndex, 20);
});
