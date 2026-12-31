import test from "node:test";
import assert from "node:assert/strict";
import { CAT_PAW_SVG_Y, computeCatJourneyPose } from "../lib/catJourneyMath.ts";

const mockRails = [
  { docY: 900, leftX: 140, rightX: 1300 },
  { docY: 1674, leftX: 172, rightX: 1268 },
  { docY: 2160, leftX: 172, rightX: 1268 },
  { docY: 2651, leftX: 172, rightX: 1268 },
  { docY: 3206, leftX: 140, rightX: 1300 },
  { docY: 3889, leftX: 140, rightX: 1300 },
  { docY: 4724, leftX: 140, rightX: 1300 },
  { docY: 5322, leftX: 140, rightX: 1300 },
  { docY: 5900, leftX: 140, rightX: 1300 },
];

const baseInput = {
  limit: 5934,
  velocity: 10,
  direction: 1,
  viewportWidth: 1440,
  viewportHeight: 900,
  catWidth: 213,
  catHeight: 213 * (196 / 260),
  heroDocX: 980,
  heroDocY: 150,
  contactDocX: 1010,
  contactDocY: 6402 - 213 * (196 / 260) * (CAT_PAW_SVG_Y / 196),
  rails: mockRails,
  edgeMargin: 38,
  cyclePx: 195,
};

test("starts in sleek Hero peeking pose (z-20), ducks cleanly down behind photo box, and sits on Mari Terhubung", () => {
  const start = computeCatJourneyPose({ ...baseInput, scroll: 0, velocity: 0, direction: 0 });
  assert.equal(start.phase, "peek_hero");
  assert.equal(start.peekMode, true);
  assert.equal(start.duckProgress, 0);
  assert.equal(start.zIndex, 20);
  assert.equal(start.x, 980);

  const ducking = computeCatJourneyPose({ ...baseInput, scroll: 75 });
  assert.equal(ducking.phase, "duck_hero");
  assert.equal(ducking.peekMode, true);
  assert.ok(ducking.duckProgress > 0.3 && ducking.duckProgress < 0.99);

  const end = computeCatJourneyPose({ ...baseInput, scroll: 5934, velocity: 0, direction: 0 });
  assert.equal(end.phase, "sit_contact");
  assert.equal(end.peekMode, false);
  assert.equal(end.sitBlend, 1);
  assert.equal(end.zIndex, 20);
  assert.equal(end.x, 1010);
});

test("keeps paws 0.00px welded to the exact DOM border rail across EVERY scroll position (zero vertical clamp drift!)", () => {
  const pawOffsetY = baseInput.catHeight * (CAT_PAW_SVG_Y / 196);
  const samples = [];
  for (let s = 160; s <= 5500; s += 20) {
    samples.push({ s, p: computeCatJourneyPose({ ...baseInput, scroll: s }) });
  }

  const visibleRailPoses = samples.filter(({ p }) => !p.hidden && (p.phase === "rail_walk" || p.phase === "portal_cross"));
  const railWalks = visibleRailPoses.filter(({ p }) => p.phase === "rail_walk");
  const portalCrosses = visibleRailPoses.filter(({ p }) => p.phase === "portal_cross");

  assert.ok(railWalks.length > 40, `Expected plenty of grounded rail_walk samples, got ${railWalks.length}`);
  assert.ok(portalCrosses.length > 20, `Expected cosmic portal_cross samples, got ${portalCrosses.length}`);

  // STRICT INVARIANT: EVERY SINGLE visible mid-page pose must sit 0.0px (<= 0.15px rounding) on its real DOM rail!
  for (const { s, p } of visibleRailPoses) {
    assert.equal(p.zIndex, 2);
    assert.equal(p.peekMode, false);
    const expectedY = mockRails[p.railIndex].docY - s - pawOffsetY;
    const err = Math.abs(p.y - expectedY);
    assert.ok(
      err <= 0.15,
      `Cat detached from rail ${p.railIndex} at scroll=${s}: got y=${p.y}, expected=${expectedY.toFixed(1)} (err=${err.toFixed(2)}px)`
    );
    const railScreenY = mockRails[p.railIndex].docY - s;
    assert.ok(
      railScreenY >= 170 && railScreenY <= 890,
      `Rail ${p.railIndex} left safe visible viewport at scroll=${s}: screenY=${railScreenY}`
    );
  }

  assert.ok(
    portalCrosses.some(({ p }) => p.riftActive && p.riftOpen > 0.5 && (p.clipLeftPct > 20 || p.clipRightPct > 20) && p.portalEnergy > 0.4),
    "Expected active cosmic portal with event-horizon mask and energy surge"
  );

  const xs = railWalks.map(({ p }) => p.x);
  assert.ok(Math.max(...xs) - Math.min(...xs) > 750);
  assert.equal(new Set(railWalks.map(({ p }) => p.facing)).size, 2);
});

test("emerges from final Cosmic Portal onto Mari Terhubung, reverses cleanly on scroll up, and sits on mobile #kontak", () => {
  const downPose = computeCatJourneyPose({ ...baseInput, scroll: 400, velocity: 10, direction: 1 });
  const upPose = computeCatJourneyPose({ ...baseInput, scroll: 400, velocity: -10, direction: -1 });
  assert.notEqual(downPose.facing, upPose.facing);
  assert.equal(downPose.walkState, "down");
  assert.equal(upPose.walkState, "up");

  const emerging = computeCatJourneyPose({ ...baseInput, scroll: 5650, velocity: 6, direction: 1 });
  assert.equal(emerging.phase, "contact_emerge");
  assert.equal(emerging.zIndex, 20);
  assert.equal(emerging.riftActive, true);

  const mobileContact = computeCatJourneyPose({
    ...baseInput,
    viewportWidth: 390,
    viewportHeight: 844,
    limit: 8521,
    contactDocX: 190,
    contactDocY: 8680 - baseInput.catHeight * (CAT_PAW_SVG_Y / 196),
    scroll: 8521,
    velocity: 0,
    direction: 0,
  });
  assert.equal(mobileContact.phase, "sit_contact");
  assert.equal(mobileContact.sitBlend, 1);
  assert.equal(mobileContact.zIndex, 20);
});
