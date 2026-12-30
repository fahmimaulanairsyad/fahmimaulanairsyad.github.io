export interface ZigzagPose {
  /** Horizontal offset in px relative to the right margin anchor (negative moves left) */
  x: number;
  /** Vertical offset in px along the viewport rail */
  y: number;
  /** Walking stride frame 0..3 */
  frame: 0 | 1 | 2 | 3;
  /** Which horizontal side the cat faces while stepping along the diagonal stair */
  facing: "left" | "right";
  /** Current scroll walk state */
  state: "idle" | "down" | "up";
}

export interface ZigzagInput {
  scroll: number;
  progress: number;
  velocity: number;
  direction: 1 | -1 | 0;
  viewportHeight: number;
  /** Horizontal zigzag amplitude in px (e.g., 44..64px inside the right desktop gutter) */
  horizontalSpan: number;
  /** Scroll distance per diagonal flight before reversing horizontal direction */
  flightPx?: number;
  /** Scroll distance per discrete stair step */
  stepPx?: number;
}

/**
 * Computes a switchback / zigzag staircase trajectory synced deterministically to Lenis scroll.
 * - Going down: alternates diagonal down-left and down-right flights with subtle stair-hop arcs.
 * - Going up: climbs the exact same zigzag staircase in reverse, always facing its direction of travel.
 */
export function computeZigzagStairPose({
  scroll,
  progress,
  velocity,
  direction,
  viewportHeight,
  horizontalSpan,
  flightPx = 360,
  stepPx = 60,
}: ZigzagInput): ZigzagPose {
  const safeScroll = Number.isFinite(scroll) ? Math.max(0, scroll) : 0;
  const safeProgress = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0;
  const safeSpan = Number.isFinite(horizontalSpan) ? Math.max(0, horizontalSpan) : 0;
  const safeFlight = Math.max(120, flightPx);
  const safeStep = Math.max(24, stepPx);

  const flightIndex = Math.floor(safeScroll / safeFlight);
  const flightFrac = (safeScroll % safeFlight) / safeFlight;

  // Triangle wave in [0, 1]: even flights travel right -> left (0 -> 1), odd flights travel left -> right (1 -> 0)
  const goingLeftOnDown = flightIndex % 2 === 0;
  const leftRatio = goingLeftOnDown ? flightFrac : 1 - flightFrac;

  // Subtle stair-step vertical hop synced to each stepPx stride
  const stepIndex = Math.floor(safeScroll / safeStep);
  const stepFrac = (safeScroll % safeStep) / safeStep;
  const isMoving = Math.abs(velocity) > 0.1 && direction !== 0;
  const stairHop = isMoving ? -Math.sin(Math.PI * stepFrac) * 6.5 : 0;

  const railHeight = Math.max(0, viewportHeight - 230);
  const baseY = railHeight * safeProgress;

  // Horizontal offset: 0 at right edge, -safeSpan at leftmost corner of the zigzag lane
  const x = Number((-leftRatio * safeSpan).toFixed(1));
  const y = Number((baseY + stairHop).toFixed(1));
  const frame = (stepIndex % 4) as 0 | 1 | 2 | 3;

  // Face the actual horizontal travel direction (reverses cleanly when climbing back UP!)
  let facing: "left" | "right";
  if (direction === -1) {
    facing = goingLeftOnDown ? "right" : "left";
  } else {
    facing = goingLeftOnDown ? "left" : "right";
  }

  const state: "idle" | "down" | "up" = !isMoving ? "idle" : direction === 1 ? "down" : "up";

  return { x, y, frame, facing, state };
}
