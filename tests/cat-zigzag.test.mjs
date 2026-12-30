import test from "node:test";
import assert from "node:assert/strict";
import { computeZigzagStairPose } from "../lib/catZigzagMath.ts";

test("oscillates horizontally in a switchback zigzag as scroll increases", () => {
  const start = computeZigzagStairPose({
    scroll: 0,
    progress: 0,
    velocity: 10,
    direction: 1,
    viewportHeight: 900,
    horizontalSpan: 56,
    flightPx: 360,
    stepPx: 60,
  });
  const midFlight1 = computeZigzagStairPose({
    scroll: 180,
    progress: 0.1,
    velocity: 10,
    direction: 1,
    viewportHeight: 900,
    horizontalSpan: 56,
    flightPx: 360,
    stepPx: 60,
  });
  const turnPoint = computeZigzagStairPose({
    scroll: 359,
    progress: 0.2,
    velocity: 10,
    direction: 1,
    viewportHeight: 900,
    horizontalSpan: 56,
    flightPx: 360,
    stepPx: 60,
  });
  const midFlight2 = computeZigzagStairPose({
    scroll: 540,
    progress: 0.3,
    velocity: 10,
    direction: 1,
    viewportHeight: 900,
    horizontalSpan: 56,
    flightPx: 360,
    stepPx: 60,
  });
  const backRight = computeZigzagStairPose({
    scroll: 720,
    progress: 0.4,
    velocity: 10,
    direction: 1,
    viewportHeight: 900,
    horizontalSpan: 56,
    flightPx: 360,
    stepPx: 60,
  });

  assert.equal(start.x, 0);
  assert.equal(start.facing, "left");
  assert.ok(midFlight1.x < -20 && midFlight1.x > -36, `Expected mid-left x, got ${midFlight1.x}`);
  assert.ok(turnPoint.x <= -54, `Expected near -56 at turn point, got ${turnPoint.x}`);
  assert.equal(midFlight2.facing, "right");
  assert.ok(midFlight2.x < -20 && midFlight2.x > -36, `Expected returning mid x, got ${midFlight2.x}`);
  assert.equal(backRight.x, 0);
  assert.equal(backRight.facing, "left");
});

test("reverses facing direction cleanly when climbing up the zigzag stairs", () => {
  const goingDown = computeZigzagStairPose({
    scroll: 180,
    progress: 0.2,
    velocity: 8,
    direction: 1,
    viewportHeight: 900,
    horizontalSpan: 56,
  });
  const climbingUp = computeZigzagStairPose({
    scroll: 180,
    progress: 0.2,
    velocity: -8,
    direction: -1,
    viewportHeight: 900,
    horizontalSpan: 56,
  });

  assert.equal(goingDown.facing, "left");
  assert.equal(goingDown.state, "down");
  assert.equal(climbingUp.facing, "right");
  assert.equal(climbingUp.state, "up");
  assert.equal(goingDown.x, climbingUp.x);
});

test("steps cleanly through all 4 frames and applies stair hop while moving", () => {
  const frames = [0, 60, 120, 180].map(
    (s) =>
      computeZigzagStairPose({
        scroll: s,
        progress: 0.2,
        velocity: 8,
        direction: 1,
        viewportHeight: 900,
        horizontalSpan: 50,
        stepPx: 60,
      }).frame
  );
  assert.deepEqual(frames, [0, 1, 2, 3]);

  const idleMidStep = computeZigzagStairPose({
    scroll: 30,
    progress: 0.2,
    velocity: 0,
    direction: 0,
    viewportHeight: 900,
    horizontalSpan: 50,
    stepPx: 60,
  });
  const movingMidStep = computeZigzagStairPose({
    scroll: 30,
    progress: 0.2,
    velocity: 10,
    direction: 1,
    viewportHeight: 900,
    horizontalSpan: 50,
    stepPx: 60,
  });
  assert.ok(movingMidStep.y < idleMidStep.y - 4, "Expected upward stair-hop arc mid-step while moving");
});
