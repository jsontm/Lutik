import type { Direction } from '@lutik/shared';

/**
 * Full 8-direction compass facing used across players, companion pets, monsters, and mounts.
 * Clockwise starting East (0 deg) so index arithmetic maps cleanly to Math.atan2(dy, dx).
 */
export type Facing8 = 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW' | 'N' | 'NE';

/**
 * 5 unique pixel-art perspective views that combine with horizontal mirroring (flipX)
 * to produce crisp, artifact-free 8-directional rendering with minimal canvas RAM:
 * - 'down'      -> S
 * - 'down_diag' -> SE (flipX: false) / SW (flipX: true)
 * - 'side'      -> E  (flipX: false) / W  (flipX: true)
 * - 'up_diag'   -> NE (flipX: false) / NW (flipX: true)
 * - 'up'        -> N
 */
export type SpriteView5 = 'down' | 'down_diag' | 'side' | 'up_diag' | 'up';

export const FACING8_ORDER: readonly Facing8[] = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'];
export const SPRITE_VIEWS_5: readonly SpriteView5[] = ['down', 'down_diag', 'side', 'up_diag', 'up'];

export interface Facing5View {
  facing: Facing8;
  view: SpriteView5;
  flipX: boolean;
  /** Canonical right-hemisphere pitch angle in degrees (-90..+90) matching characterSprites.ts */
  aimDeg: number;
}

const DIAG = Math.SQRT1_2;

export const FACING8_VECTORS: Record<Facing8, { x: number; y: number }> = {
  E: { x: 1, y: 0 },
  SE: { x: DIAG, y: DIAG },
  S: { x: 0, y: 1 },
  SW: { x: -DIAG, y: DIAG },
  W: { x: -1, y: 0 },
  NW: { x: -DIAG, y: -DIAG },
  N: { x: 0, y: -1 },
  NE: { x: DIAG, y: -DIAG }
};

export const FACING8_ANGLE_DEG: Record<Facing8, number> = {
  E: 0,
  SE: 45,
  S: 90,
  SW: 135,
  W: 180,
  NW: -135,
  N: -90,
  NE: -45
};

const FACING8_INDEX: Record<Facing8, number> = {
  E: 0,
  SE: 1,
  S: 2,
  SW: 3,
  W: 4,
  NW: 5,
  N: 6,
  NE: 7
};

/** Smallest signed angular difference (a - b) wrapped to (-180, 180]. */
export function shortestAngleDeltaDeg(aDeg: number, bDeg: number): number {
  let d = ((aDeg - bDeg + 180) % 360 + 360) % 360 - 180;
  if (d <= -180) d += 360;
  return d;
}

/** Converts a legacy 4-way cardinal Direction into its matching Facing8. */
export function dir4ToFacing8(dir: Direction): Facing8 {
  switch (dir) {
    case 'up':
      return 'N';
    case 'down':
      return 'S';
    case 'left':
      return 'W';
    case 'right':
      return 'E';
  }
}

/** Maps a Facing8 to its 5-view sprite perspective, horizontal mirror flag, and canonical aimDeg. */
export function facing8ToView5(facing: Facing8): Facing5View {
  switch (facing) {
    case 'S':
      return { facing, view: 'down', flipX: false, aimDeg: 90 };
    case 'SE':
      return { facing, view: 'down_diag', flipX: false, aimDeg: 45 };
    case 'E':
      return { facing, view: 'side', flipX: false, aimDeg: 0 };
    case 'NE':
      return { facing, view: 'up_diag', flipX: false, aimDeg: -45 };
    case 'N':
      return { facing, view: 'up', flipX: false, aimDeg: -90 };
    case 'NW':
      return { facing, view: 'up_diag', flipX: true, aimDeg: -45 };
    case 'W':
      return { facing, view: 'side', flipX: true, aimDeg: 0 };
    case 'SW':
      return { facing, view: 'down_diag', flipX: true, aimDeg: 45 };
  }
}

/** Maps a right-hemisphere quantized aimDeg (-90..+90) into one of the 5 sprite perspective views. */
export function aimDegToView5(aimDeg: number | null): SpriteView5 {
  if (aimDeg === null) return 'side';
  if (aimDeg <= -65) return 'up';
  if (aimDeg <= -20) return 'up_diag';
  if (aimDeg >= 65) return 'down';
  if (aimDeg >= 20) return 'down_diag';
  return 'side';
}

/**
 * Resolves any 2D motion or aim vector (dx, dy) into a stable 8-direction compass facing
 * using an angular deadband (hysteresis) around the 22.5-degree octant boundaries so analog
 * joysticks, pathfinding curves, and chasing monsters never flicker between adjacent views.
 */
export function resolveFacing8(
  dx: number,
  dy: number,
  prevFacing?: Facing8,
  deadbandDeg = 8
): Facing8 {
  const magSq = dx * dx + dy * dy;
  if (magSq < 1e-6) {
    return prevFacing ?? 'S';
  }
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

  if (prevFacing) {
    const prevCenter = FACING8_ANGLE_DEG[prevFacing];
    const diff = Math.abs(shortestAngleDeltaDeg(angleDeg, prevCenter));
    if (diff <= 22.5 + deadbandDeg) {
      return prevFacing;
    }
  }

  // Snap cleanly to the nearest of the 8 compass octants (45-degree sectors centered on 0, 45, 90, ...)
  const normDeg = ((angleDeg % 360) + 360) % 360;
  const octant = Math.floor(((normDeg + 22.5) % 360) / 45) % 8;
  return FACING8_ORDER[octant];
}

/**
 * Computes the angular step distance (0..4 octants) between two 8-way facings.
 */
export function facing8OctantDistance(a: Facing8, b: Facing8): number {
  const diff = Math.abs(FACING8_INDEX[a] - FACING8_INDEX[b]);
  return Math.min(diff, 8 - diff);
}

/**
 * Smoothly steps a visual facing one octant toward targetFacing on sharp reversals (>= 135 deg)
 * so creatures visibly pivot through an intermediate diagonal/side silhouette instead of snapping
 * instantaneously 180 degrees. Single-octant or 90-degree turns respond immediately so controls stay crisp.
 */
export function stepSmoothFacing8(
  current: Facing8,
  target: Facing8,
  nowMs: number,
  lastStepAtMs: number,
  stepIntervalMs = 52
): { facing: Facing8; steppedAtMs: number } {
  if (current === target) {
    return { facing: target, steppedAtMs: lastStepAtMs };
  }
  const curIdx = FACING8_INDEX[current];
  const tgtIdx = FACING8_INDEX[target];
  const cw = (tgtIdx - curIdx + 8) % 8;
  const ccw = (curIdx - tgtIdx + 8) % 8;
  const dist = Math.min(cw, ccw);

  // Small turns (45 deg or 90 deg) snap immediately for responsive feel
  if (dist <= 2) {
    return { facing: target, steppedAtMs: nowMs };
  }

  // Sharp turns (135 deg or 180 deg) pivot smoothly across intermediate octants
  if (nowMs - lastStepAtMs < stepIntervalMs) {
    return { facing: current, steppedAtMs: lastStepAtMs };
  }
  const stepDir = cw <= ccw ? 1 : -1;
  // Advance 2 octants on a 180-deg turn (briefly showing the perpendicular silhouette) or 1 octant on 135-deg
  const stride = dist === 4 ? 2 : 1;
  const nextIdx = (curIdx + stepDir * stride + 8) % 8;
  return { facing: FACING8_ORDER[nextIdx], steppedAtMs: nowMs };
}

export interface EntityFacingTracker {
  desired: Facing8;
  visual: Facing8;
  lastStepAtMs: number;
  lastVelX: number;
  lastVelY: number;
}

/**
 * Updates an entity's tracked 8-way facing from live frame velocity (dx, dy) with hysteresis
 * and optional smooth pivot turns, falling back cleanly to a cardinal server direction when idle.
 */
export function updateEntityFacingTracker(
  prev: EntityFacingTracker | undefined,
  vx: number,
  vy: number,
  fallbackDir: Direction,
  nowMs: number,
  options?: {
    minMoveSpeed?: number;
    deadbandDeg?: number;
    smoothPivotMs?: number;
    overrideVec?: { x: number; y: number } | null;
  }
): EntityFacingTracker {
  const minSpeed = options?.minMoveSpeed ?? 0.08;
  const deadbandDeg = options?.deadbandDeg ?? 8;
  const smoothPivotMs = options?.smoothPivotMs ?? 52;
  const baseFacing = prev?.desired ?? dir4ToFacing8(fallbackDir);

  let desired = baseFacing;
  const ov = options?.overrideVec;
  if (ov && Math.hypot(ov.x, ov.y) >= 0.05) {
    desired = resolveFacing8(ov.x, ov.y, prev?.desired, deadbandDeg);
  } else if (Math.hypot(vx, vy) >= minSpeed) {
    desired = resolveFacing8(vx, vy, prev?.desired, deadbandDeg);
  } else if (!prev) {
    desired = dir4ToFacing8(fallbackDir);
  }

  if (!prev) {
    return {
      desired,
      visual: desired,
      lastStepAtMs: nowMs,
      lastVelX: vx,
      lastVelY: vy
    };
  }

  const stepped =
    smoothPivotMs > 0
      ? stepSmoothFacing8(prev.visual, desired, nowMs, prev.lastStepAtMs, smoothPivotMs)
      : { facing: desired, steppedAtMs: nowMs };

  return {
    desired,
    visual: stepped.facing,
    lastStepAtMs: stepped.steppedAtMs,
    lastVelX: vx,
    lastVelY: vy
  };
}
