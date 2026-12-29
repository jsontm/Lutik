import type { CharacterPose } from './characterSprites';

export type WoodcutChopPhase = 'ready' | 'windup' | 'swing' | 'hit';
export type GatherSwingMode = 'woodcutting' | 'mining';

export interface WoodcutSwingVisual {
  phase: WoodcutChopPhase;
  pose: CharacterPose;
  /** Signed lean pixels along facing direction (+ = stepping/leaning into the node, - = coiling back). */
  leanTowardTrunkPx: number;
  /** Subtle vertical lean pixels toward the resource node when swinging from north/south. */
  leanYPx: number;
  /** 0..1 visibility of the curved pixel swing arc sweeping down into the trunk or ore seam. */
  cleaveArcAlpha: number;
  /** 0..1 sweep progress along the swing arc. */
  cleaveArcProgress: number;
  /** 0..1 monotonic progress for splinter/spark burst & impact glint (0 when not impacting). */
  impactProgress: number;
  /** True on impact phase when the axe edge or pickaxe tip is biting directly into the node. */
  isImpacting: boolean;
}

/** Matches server `attackAnimUntil = nowMs + 340` for Woodcutting & Mining swings. */
export const WOODCUT_ATTACK_WINDOW_MS = 340;
/** Explosive mid-downswing transition frame before the blade/pick bites into the node. */
export const WOODCUT_SWING_FRAME_MS = 85;
/** Crisp recovery beat pulling the tool free before hoisting for the next ~1.0s swing. */
export const WOODCUT_RECOVERY_READY_MS = 260;

const GATHER_PHASE_POSES: Record<GatherSwingMode, Record<WoodcutChopPhase, CharacterPose>> = {
  woodcutting: {
    ready: 'skill_chop_ready',
    windup: 'skill_chop_windup',
    swing: 'skill_chop_swing',
    hit: 'skill_chop_hit'
  },
  mining: {
    ready: 'skill_mine_ready',
    windup: 'skill_mine_raise',
    swing: 'skill_mine_swing',
    hit: 'skill_mine_strike'
  }
};

/**
 * Resolves a smooth, weighty 4-phase OSRS-inspired gather swing animation deterministically
 * for both Woodcutting and Mining from the server's `attackAnimUntil` timestamp + session start:
 *
 *   1. `swing`  (0..85ms of strike window): explosive downswing frame + curved steel arc
 *   2. `hit`    (85..340ms of strike window): tool buried into trunk/ore seam + forward lean + impact burst
 *   3. `ready`  (0..260ms after strike): pulls tool cleanly free into sturdy two-handed stance
 *   4. `windup` (260ms+ after strike): shifts weight back and hoists behind rear shoulder for next swing
 */
export function resolveGatherSwingVisual(
  mode: GatherSwingMode,
  opts: {
    serverNow: number;
    attackAnimUntil?: number;
    sessionElapsedMs: number;
    /** Signed vertical offset from player to node (-1 if north/above, +1 if south/below, 0 if side-by-side). */
    treeDeltaY?: number;
  }
): WoodcutSwingVisual {
  const { serverNow, attackAnimUntil, sessionElapsedMs, treeDeltaY = 0 } = opts;
  const clampedDy = Math.max(-1, Math.min(1, treeDeltaY));
  const poses = GATHER_PHASE_POSES[mode];

  if (typeof attackAnimUntil === 'number' && attackAnimUntil > 0) {
    if (serverNow < attackAnimUntil) {
      const elapsed = Math.max(0, WOODCUT_ATTACK_WINDOW_MS - (attackAnimUntil - serverNow));
      if (elapsed < WOODCUT_SWING_FRAME_MS) {
        const swingProg = elapsed / WOODCUT_SWING_FRAME_MS;
        return {
          phase: 'swing',
          pose: poses.swing,
          leanTowardTrunkPx: 1.5 + swingProg * 2.5,
          leanYPx: clampedDy * (1 + swingProg * 1.5),
          cleaveArcAlpha: 0.94,
          cleaveArcProgress: swingProg * 0.65,
          impactProgress: 0,
          isImpacting: false
        };
      }
      const impactSpan = Math.max(1, WOODCUT_ATTACK_WINDOW_MS - WOODCUT_SWING_FRAME_MS);
      const impactProgress = Math.min(1, (elapsed - WOODCUT_SWING_FRAME_MS) / impactSpan);
      const leanEase = 1 - impactProgress * 0.28;
      return {
        phase: 'hit',
        pose: poses.hit,
        leanTowardTrunkPx: 4.6 * leanEase,
        leanYPx: clampedDy * 2.6 * leanEase,
        cleaveArcAlpha: Math.max(0, 0.78 * (1 - impactProgress * 2.3)),
        cleaveArcProgress: Math.min(1, 0.65 + impactProgress * 0.35),
        impactProgress,
        isImpacting: true
      };
    }

    const afterHitMs = serverNow - attackAnimUntil;
    if (afterHitMs < WOODCUT_RECOVERY_READY_MS) {
      const recT = afterHitMs / WOODCUT_RECOVERY_READY_MS;
      return {
        phase: 'ready',
        pose: poses.ready,
        leanTowardTrunkPx: 1.8 * (1 - recT),
        leanYPx: clampedDy * 0.8 * (1 - recT),
        cleaveArcAlpha: 0,
        cleaveArcProgress: 0,
        impactProgress: 0,
        isImpacting: false
      };
    }

    const coilT = Math.min(1, (afterHitMs - WOODCUT_RECOVERY_READY_MS) / 160);
    return {
      phase: 'windup',
      pose: poses.windup,
      leanTowardTrunkPx: -2.2 * coilT,
      leanYPx: -clampedDy * 0.6 * coilT,
      cleaveArcAlpha: 0,
      cleaveArcProgress: 0,
      impactProgress: 0,
      isImpacting: false
    };
  }

  // Initial approach before the first strike lands (~447ms): steady stance briefly, then hoist cleanly!
  if (sessionElapsedMs < 180) {
    return {
      phase: 'ready',
      pose: poses.ready,
      leanTowardTrunkPx: 0,
      leanYPx: 0,
      cleaveArcAlpha: 0,
      cleaveArcProgress: 0,
      impactProgress: 0,
      isImpacting: false
    };
  }
  const initCoilT = Math.min(1, (sessionElapsedMs - 180) / 180);
  return {
    phase: 'windup',
    pose: poses.windup,
    leanTowardTrunkPx: -2.2 * initCoilT,
    leanYPx: -clampedDy * 0.6 * initCoilT,
    cleaveArcAlpha: 0,
    cleaveArcProgress: 0,
    impactProgress: 0,
    isImpacting: false
  };
}

/** Backwards-compatible Woodcutting wrapper delegating to `resolveGatherSwingVisual('woodcutting', opts)`. */
export function resolveWoodcutSwingVisual(opts: {
  serverNow: number;
  attackAnimUntil?: number;
  sessionElapsedMs: number;
  treeDeltaY?: number;
}): WoodcutSwingVisual {
  return resolveGatherSwingVisual('woodcutting', opts);
}
