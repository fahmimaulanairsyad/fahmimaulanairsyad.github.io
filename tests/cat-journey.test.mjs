import test from "node:test";
import assert from "node:assert/strict";
import { computeCatJourneyPose } from "../lib/catJourneyMath.ts";

const baseInput = {
  limit: 3600,
  velocity: 10,
  direction: 1,
  viewportWidth: 1440,
  viewportHeight: 900,
  catWidth: 213,
  catHeight: 161,
  heroDocX: 1010,
  heroDocY: 150,
  contactDocX: 1010,
  contactDocY: 3820,
  edgeMargin: 18,
  cyclePx: 220,
};

test("starts in Hero climbing pose (z-20) and finishes in upright Mari Terhubung sitting pose (z-20)", () => {
  const start = computeCatJourneyPose({ ...baseInput, scroll: 0, velocity: 0, direction: 0 });
  assert.equal(start.phase, "climb_hero");
  assert.equal(start.climbBlend, 1);
  assert.equal(start.sitBlend, 0);
  assert.equal(start.zIndex, 20);
  assert.equal(start.x, 1010);

  const takeoffAir = computeCatJourneyPose({ ...baseInput, scroll: 140 });
  assert.equal(takeoffAir.phase, "takeoff_leap");
  assert.ok(takeoffAir.leapBlend > 0.4, `Expected parabolic takeoff leapBlend > 0.4, got ${takeoffAir.leapBlend}`);

  const end = computeCatJourneyPose({ ...baseInput, scroll: 3600, velocity: 0, direction: 0 });
  assert.equal(end.phase, "sit_contact");
  assert.equal(end.sitBlend, 1);
  assert.equal(end.climbBlend, 0);
  assert.equal(end.zIndex, 20);
  assert.equal(end.x, 1010);
});

test("performs element-aware parkour leaps AND Yve Void Shadow-Step rifts strictly behind content at zIndex 2", () => {
  const samples = [];
  for (let s = 260; s <= 3180; s += 35) {
    samples.push(computeCatJourneyPose({ ...baseInput, scroll: s }));
  }

  const parkourSamples = samples.filter((p) => p.phase === "parkour");
  const voidSamples = samples.filter((p) => p.phase === "void_step");

  assert.ok(parkourSamples.length > 10, "Expected parkour samples across project sections");
  assert.ok(voidSamples.length > 10, "Expected void_step samples across mid-lower sections");

  // Every mid-page parkour & void_step pose stays strictly behind text & logos (zIndex 2)
  assert.ok([...parkourSamples, ...voidSamples].every((p) => p.zIndex === 2));

  // Verify big parabolic leaps occurred during parkour
  assert.ok(parkourSamples.some((p) => p.leapBlend > 0.7), "Expected full parabolic leaps during parkour");

  // Verify full cross-screen horizontal sweep
  const xs = samples.map((p) => p.x);
  const xRange = Math.max(...xs) - Math.min(...xs);
  assert.ok(xRange > 900, `Expected wide cross-screen sweep > 900px, got ${xRange}`);

  // Verify Yve Void Rift opened and cat shrunk/re-emerged cleanly
  assert.ok(voidSamples.some((p) => p.riftActive && p.riftOpen > 0.4), "Expected active Void Shadow-Step rift");
  assert.ok(voidSamples.some((p) => p.portalScale < 0.4), "Expected cat diving into Void Rift");
});

test("smoothly lands and folds into upright sitting pose on Mari Terhubung and reverses cleanly on scroll up", () => {
  const downPose = computeCatJourneyPose({ ...baseInput, scroll: 600, velocity: 10, direction: 1 });
  const upPose = computeCatJourneyPose({ ...baseInput, scroll: 600, velocity: -10, direction: -1 });
  assert.notEqual(downPose.facing, upPose.facing);
  assert.equal(downPose.walkState, "down");
  assert.equal(upPose.walkState, "up");

  const settling = computeCatJourneyPose({ ...baseInput, scroll: 3440, velocity: 6, direction: 1 });
  assert.equal(settling.phase, "landing_leap");
  assert.equal(settling.zIndex, 20);
  assert.ok(settling.sitBlend > 0.2 && settling.sitBlend < 0.99, `Expected smooth sit morph, got ${settling.sitBlend}`);

  // Mobile tall #kontak: cat lands and sits upright as soon as Mari Terhubung divider enters comfortable view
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
