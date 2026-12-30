export interface PupilOffset {
  x: number;
  y: number;
}

/**
 * Computes a smooth, elliptically clamped pupil offset toward the pointer.
 * Always returns finite coordinates inside (x/maxRx)^2 + (y/maxRy)^2 <= 1.
 */
export function computePupilOffset(
  pointerX: number,
  pointerY: number,
  eyeCenterX: number,
  eyeCenterY: number,
  maxRx: number,
  maxRy: number,
  sensitivity = 180
): PupilOffset {
  if (
    !Number.isFinite(pointerX) ||
    !Number.isFinite(pointerY) ||
    !Number.isFinite(eyeCenterX) ||
    !Number.isFinite(eyeCenterY) ||
    !Number.isFinite(maxRx) ||
    !Number.isFinite(maxRy) ||
    !Number.isFinite(sensitivity) ||
    maxRx <= 0 ||
    maxRy <= 0 ||
    sensitivity <= 0
  ) {
    return { x: 0, y: 0 };
  }

  const dx = pointerX - eyeCenterX;
  const dy = pointerY - eyeCenterY;
  const dist = Math.hypot(dx, dy);

  if (dist === 0) {
    return { x: 0, y: 0 };
  }

  const ratio = Math.min(1, dist / sensitivity);
  const angle = Math.atan2(dy, dx);
  const x = Math.cos(angle) * maxRx * ratio;
  const y = Math.sin(angle) * maxRy * ratio;

  return {
    x: Math.trunc(x * 1000) / 1000,
    y: Math.trunc(y * 1000) / 1000,
  };
}
