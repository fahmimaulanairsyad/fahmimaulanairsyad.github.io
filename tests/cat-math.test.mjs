import test from "node:test";
import assert from "node:assert/strict";

import { computePupilOffset } from "../lib/catEyeMath.ts";

test("returns zero offset when pointer is exactly at eye center", () => {
  const result = computePupilOffset(100, 200, 100, 200, 5, 4);
  assert.deepEqual(result, { x: 0, y: 0 });
});

test("clamps extreme corner coordinates strictly inside sclera ellipse", () => {
  const maxRx = 4.2;
  const maxRy = 3.1;
  const corners = [
    [99999, 99999],
    [-99999, 99999],
    [99999, -99999],
    [-99999, -99999],
  ];

  for (const [px, py] of corners) {
    const { x, y } = computePupilOffset(px, py, 320, 240, maxRx, maxRy);
    assert.ok(Number.isFinite(x) && Number.isFinite(y), "output must be finite");
    const ellipseNorm = (x / maxRx) ** 2 + (y / maxRy) ** 2;
    assert.ok(
      ellipseNorm <= 1.0001,
      `pupil escaped sclera ellipse (${ellipseNorm}) for (${px}, ${py})`
    );
  }
});

test("handles non-finite inputs and non-positive bounds safely without NaN", () => {
  assert.deepEqual(computePupilOffset(Number.NaN, 10, 0, 0, 4, 4), { x: 0, y: 0 });
  assert.deepEqual(computePupilOffset(10, Number.POSITIVE_INFINITY, 0, 0, 4, 4), { x: 0, y: 0 });
  assert.deepEqual(computePupilOffset(50, 50, 0, 0, 0, 4), { x: 0, y: 0 });
  assert.deepEqual(computePupilOffset(50, 50, 0, 0, 4, -2), { x: 0, y: 0 });
});

test("tracks cardinal directions accurately without axis inversion", () => {
  const right = computePupilOffset(500, 100, 100, 100, 5, 4);
  assert.ok(right.x > 0 && Math.abs(right.y) < 0.001);

  const left = computePupilOffset(-300, 100, 100, 100, 5, 4);
  assert.ok(left.x < 0 && Math.abs(left.y) < 0.001);

  const up = computePupilOffset(100, -300, 100, 100, 5, 4);
  assert.ok(up.y < 0 && Math.abs(up.x) < 0.001);

  const down = computePupilOffset(100, 500, 100, 100, 5, 4);
  assert.ok(down.y > 0 && Math.abs(down.x) < 0.001);
});
