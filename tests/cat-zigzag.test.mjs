import test from "node:test";
import assert from "node:assert/strict";
import { computeZigzagStairPose } from "../lib/catZigzagMath.ts";

test("sweeps full width from right corner to left corner and back to right corner", () => {
  const span = 1300;
  const start = computeZigzagStairPose({
    scroll: 320,
    progress: 0.08,
    velocity: 10,
    direction: 1,
    viewportHeight: 900,
    horizontalSpan: span,
    startScroll: 320,
    flightPx: 950,
    stepPx: 68,
  });
  const midLeft = computeZigzagStairPose({
    scroll: 320 + 475,
    progress: 0.25,
    velocity: 10,
    direction: 1,
    viewportHeight: 900,
    horizontalSpan: span,
    startScroll: 320,
    flightPx: 950,
    stepPx: 68,
  });
  const leftCorner = computeZigzagStairPose({
    scroll: 320 + 950,
    progress: 0.45,
    velocity: 10,
    direction: 1,
    viewportHeight: 900,
    horizontalSpan: span,
    startScroll: 320,
    flightPx: 950,
    stepPx: 68,
  });
  const midRight = computeZigzagStairPose({
    scroll: 320 + 950 + 475,
    progress: 0.65,
    velocity: 10,
    direction: 1,
    viewportHeight: 900,
    horizontalSpan: span,
    startScroll: 320,
    flightPx: 950,
    stepPx: 68,
  });
  const backRightCorner = computeZigzagStairPose({
    scroll: 320 + 1900,
    progress: 0.85,
    velocity: 10,
    direction: 1,
    viewportHeight: 900,
    horizontalSpan: span,
    startScroll: 320,
    flightPx: 950,
    stepPx: 68,
  });

  assert.equal(start.x, 1300);
  assert.equal(start.facing, "left");
  assert.equal(midLeft.x, 650);
  assert.equal(midLeft.facing, "left");
  assert.equal(leftCorner.x, 0);
  assert.equal(leftCorner.facing, "right");
  assert.equal(midRight.x, 650);
  assert.equal(midRight.facing, "right");
  assert.equal(backRightCorner.x, 1300);
  assert.equal(backRightCorner.facing, "left");
});

test("reverses facing direction cleanly when climbing up the cross-screen stairs", () => {
  const goingDown = computeZigzagStairPose({
    scroll: 320 + 400,
    progress: 0.25,
    velocity: 8,
    direction: 1,
    viewportHeight: 900,
    horizontalSpan: 1300,
  });
  const climbingUp = computeZigzagStairPose({
    scroll: 320 + 400,
    progress: 0.25,
    velocity: -8,
    direction: -1,
    viewportHeight: 900,
    horizontalSpan: 1300,
  });

  assert.equal(goingDown.facing, "left");
  assert.equal(goingDown.state, "down");
  assert.equal(climbingUp.facing, "right");
  assert.equal(climbingUp.state, "up");
  assert.equal(goingDown.x, climbingUp.x);
});

test("steps cleanly through all 4 frames and applies stair hop while moving", () => {
  const frames = [0, 68, 136, 204].map(
    (offset) =>
      computeZigzagStairPose({
        scroll: 320 + offset,
        progress: 0.2,
        velocity: 8,
        direction: 1,
        viewportHeight: 900,
        horizontalSpan: 1200,
        startScroll: 320,
        stepPx: 68,
      }).frame
  );
  assert.deepEqual(frames, [0, 1, 2, 3]);

  const idleMidStep = computeZigzagStairPose({
    scroll: 320 + 34,
    progress: 0.2,
    velocity: 0,
    direction: 0,
    viewportHeight: 900,
    horizontalSpan: 1200,
    startScroll: 320,
    stepPx: 68,
  });
  const movingMidStep = computeZigzagStairPose({
    scroll: 320 + 34,
    progress: 0.2,
    velocity: 10,
    direction: 1,
    viewportHeight: 900,
    horizontalSpan: 1200,
    startScroll: 320,
    stepPx: 68,
  });
  assert.ok(movingMidStep.y < idleMidStep.y - 5, "Expected upward stair-hop arc mid-step while moving");
});
