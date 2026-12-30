export interface ZigzagPose {
  /** Horizontal offset in px from the left rail anchor (0 = far left corner, horizontalSpan = far right corner) */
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
  /** Full cross-screen horizontal travel in px (e.g., viewportWidth - catWidth - 32) */
  horizontalSpan: number;
  /** Scroll offset where the companion starts its first right-to-left diagonal flight */
  startScroll?: number;
  /** Scroll distance per full corner-to-corner diagonal flight */
  flightPx?: number;
  /** Scroll distance per discrete stair step */
  stepPx?: number;
}

/**
 * Computes a full corner-to-corner switchback / zigzag staircase trajectory synced to Lenis scroll:
 * - Flight 0 (even): starts at far right corner (x = horizontalSpan) and walks diagonally down to far left corner (x = 0).
 * - Flight 1 (odd): flips direction and walks diagonally from far left corner (x = 0) all the way back to far right corner (x = horizontalSpan).
 * - Scrolling UP climbs the exact same cross-screen zigzag staircase in reverse, flipping facing direction accordingly.
 */
export function computeZigzagStairPose({
  scroll,
  progress,
  velocity,
  direction,
  viewportHeight,
  horizontalSpan,
  startScroll = 320,
  flightPx = 950,
  stepPx = 68,
}: ZigzagInput): ZigzagPose {
  const safeScroll = Number.isFinite(scroll) ? Math.max(0, scroll) : 0;
  const localScroll = Math.max(0, safeScroll - startScroll);
  const safeProgress = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0;
  const safeSpan = Number.isFinite(horizontalSpan) ? Math.max(0, horizontalSpan) : 0;
  const safeFlight = Math.max(200, flightPx);
  const safeStep = Math.max(24, stepPx);

  const flightIndex = Math.floor(localScroll / safeFlight);
  const flightFrac = (localScroll % safeFlight) / safeFlight;

  // Even flights travel Right Corner (1) -> Left Corner (0); odd flights travel Left Corner (0) -> Right Corner (1)
  const goingLeftOnDown = flightIndex % 2 === 0;
  const rightRatio = goingLeftOnDown ? 1 - flightFrac : flightFrac;

  // Stair-step hop arc synced to each stride step
  const stepIndex = Math.floor(localScroll / safeStep);
  const stepFrac = (localScroll % safeStep) / safeStep;
  const isMoving = Math.abs(velocity) > 0.1 && direction !== 0;
  const stairHop = isMoving ? -Math.sin(Math.PI * stepFrac) * 7.5 : 0;

  const railHeight = Math.max(0, viewportHeight - 230);
  const baseY = railHeight * safeProgress;

  const x = Number((rightRatio * safeSpan).toFixed(1));
  const y = Number((baseY + stairHop).toFixed(1));
  const frame = (stepIndex % 4) as 0 | 1 | 2 | 3;

  // Face actual direction of travel (reverses smoothly when climbing back UP)
  let facing: "left" | "right";
  if (direction === -1) {
    facing = goingLeftOnDown ? "right" : "left";
  } else {
    facing = goingLeftOnDown ? "left" : "right";
  }

  const state: "idle" | "down" | "up" = !isMoving ? "idle" : direction === 1 ? "down" : "up";

  return { x, y, frame, facing, state };
}
