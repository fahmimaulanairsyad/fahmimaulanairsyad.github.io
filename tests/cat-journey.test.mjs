import test from "node:test";
import assert from "node:assert/strict";
import { computeCatJourneyPose } from "../lib/catJourneyMath.ts";

const baseInput = {
  limit: 3600,
  velocity: 10,
  direction: 1,
  viewportWidth: 1440,
  viewportHeight: 900,
  catWidth: 206,
  catHeight: 155,
  heroDocX: 1010,
  heroDocY: 160,
  contactDocX: 1010,
  contactDocY: 3820,
  edgeMargin: 14,
  flights: 4,
  cyclePx: 240,
};

test("starts crouched on Hero (walkBlend 0, zIndex 20) and ends crouched on Mari Terhubung (walkBlend 0, zIndex 20)", () => {
  const start = computeCatJourneyPose({ ...baseInput, scroll: 0, velocity: 0, direction: 0 });
  assert.equal(start.phase, "perch");
  assert.equal(start.walkBlend, 0);
  assert.equal(start.zIndex, 20);
  assert.equal(start.x, 1010);
  assert.equal(start.y, 160);

  const midTakeoff = computeCatJourneyPose({ ...baseInput, scroll: 140 });
  assert.equal(midTakeoff.phase, "takeoff");
  assert.ok(midTakeoff.walkBlend > 0.2 && midTakeoff.walkBlend < 0.8, `Expected smooth intermediate walkBlend, got ${midTakeoff.walkBlend}`);

  const end = computeCatJourneyPose({ ...baseInput, scroll: 3600, velocity: 0, direction: 0 });
  assert.equal(end.phase, "contact");
  assert.equal(end.walkBlend, 0);
  assert.equal(end.zIndex, 20);
  assert.equal(end.x, 1010);
  assert.equal(end.y, 220);
});

test("walks full corner-to-corner zigzag strictly behind text/logos at zIndex 2 and walkBlend 1", () => {
  const takeoffEnd = 260;
  const climbStart = 3600 - 28 - 380; // 3192
  const span = climbStart - takeoffEnd;

  const flight0Start = computeCatJourneyPose({ ...baseInput, scroll: takeoffEnd + 1 });
  const flight0End = computeCatJourneyPose({ ...baseInput, scroll: takeoffEnd + span * 0.25 });
  const flight1End = computeCatJourneyPose({ ...baseInput, scroll: takeoffEnd + span * 0.5 });
  const flight2End = computeCatJourneyPose({ ...baseInput, scroll: takeoffEnd + span * 0.75 });
  const flight3End = computeCatJourneyPose({ ...baseInput, scroll: climbStart });

  for (const pose of [flight0Start, flight0End, flight1End, flight2End, flight3End]) {
    assert.equal(pose.phase, "walk");
    assert.equal(pose.walkBlend, 1);
    assert.equal(pose.zIndex, 2);
  }

  assert.ok(flight0Start.x > 1200, `Expected start near right corner, got ${flight0Start.x}`);
  assert.equal(flight0Start.facing, "left");
  assert.ok(flight0End.x < 30, `Expected end of flight 0 at left corner, got ${flight0End.x}`);
  assert.equal(flight0End.facing, "right");
  assert.ok(flight1End.x > 1200, `Expected end of flight 1 at right corner, got ${flight1End.x}`);
  assert.ok(flight2End.x < 30, `Expected end of flight 2 at left corner, got ${flight2End.x}`);
  assert.ok(flight3End.x > 1200, `Expected end of flight 3 back at right corner before climbing to Mari Terhubung, got ${flight3End.x}`);
});

test("reverses facing cleanly when scrolling UP and morphs smoothly down into crouch while climbing Mari Terhubung", () => {
  const downMid = computeCatJourneyPose({ ...baseInput, scroll: 700, velocity: 12, direction: 1 });
  const upMid = computeCatJourneyPose({ ...baseInput, scroll: 700, velocity: -12, direction: -1 });
  assert.equal(downMid.facing, "left");
  assert.equal(downMid.walkState, "down");
  assert.equal(upMid.facing, "right");
  assert.equal(upMid.walkState, "up");
  assert.equal(downMid.x, upMid.x);

  const climbing = computeCatJourneyPose({ ...baseInput, scroll: 3390, velocity: 10, direction: 1 });
  assert.equal(climbing.phase, "climb");
  assert.equal(climbing.zIndex, 20);
  assert.ok(climbing.walkBlend > 0.1 && climbing.walkBlend < 0.9, `Expected smooth climb morph walkBlend, got ${climbing.walkBlend}`);
  assert.ok(climbing.tiltDeg < -4, `Expected upward climbing tilt, got ${climbing.tiltDeg}`);
});
