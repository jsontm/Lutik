import type { CharacterPose } from './characterSprites';

export type WoodcutChopPhase = 'ready' | 'windup' | 'swing' | 'hit';

export interface WoodcutSwingVisual {
  phase: WoodcutChopPhase;
  pose: CharacterPose;
  /** Signed lean pixels along facing direction (+ = stepping/leaning into the trunk, - = coiling back). */
  leanTowardTrunkPx: number;
  /** Subtle vertical lean pixels toward the tree trunk when chopping from north/south. */
  leanYPx: number;
  /** 0..1 visibility of the curved pixel cleave arc sweeping down into the trunk. */
  cleaveArcAlpha: number;
  /** 0..1 sweep progress along the cleave arc. */
  cleaveArcProgress: number;
  /** 0..1 monotonic progress for bark-splinter burst & impact glint (0 when not impacting). */
  impactProgress: number;
  /** True on impact phase when the axe edge is biting directly into the bark notch. */
  isImpacting: boolean;
}

/** Matches server `attackAnimUntil = nowMs + 340` for woodcutting chops. */
export const WOODCUT_ATTACK_WINDOW_MS = 340;
/** Explosive mid-cleave downswing transition frame before the blade bites into the trunk. */
export const WOODCUT_SWING_FRAME_MS = 85;
/** Recovery beat pulling the axe cleanly free of the trunk before hoisting overhead for the next chop. */
export const WOODCUT_RECOVERY_READY_MS = 420;

/**
 * Resolves a smooth, weighty 4-phase OSRS-inspired lumberjack chop animation deterministically
 * from the server's `attackAnimUntil` timestamp + session start time:
 *
 *   1. `swing`  (0..85ms of strike window): explosive downswing blur + curved cleave slash arc
 *   2. `hit`    (85..340ms of strike window): axe blade buried diagonally into trunk + forward body lean + bark burst
 *   3. `ready`  (0..420ms after strike): pulls axe cleanly out into sturdy two-handed stance
 *   4. `windup` (420ms+ after strike): shifts weight back and hoists axe cleanly overhead for next chop
 */
export function resolveWoodcutSwingVisual(opts: {
  serverNow: number;
  attackAnimUntil?: number;
  sessionElapsedMs: number;
  /** Signed vertical offset from player to tree (-1 if tree is north/above, +1 if south/below, 0 if side-by-side). */
  treeDeltaY?: number;
}): WoodcutSwingVisual {
  const { serverNow, attackAnimUntil, sessionElapsedMs, treeDeltaY = 0 } = opts;
  const clampedDy = Math.max(-1, Math.min(1, treeDeltaY));

  if (typeof attackAnimUntil === 'number' && attackAnimUntil > 0) {
    if (serverNow < attackAnimUntil) {
      const elapsed = Math.max(0, WOODCUT_ATTACK_WINDOW_MS - (attackAnimUntil - serverNow));
      if (elapsed < WOODCUT_SWING_FRAME_MS) {
        const swingProg = elapsed / WOODCUT_SWING_FRAME_MS;
        return {
          phase: 'swing',
          pose: 'skill_chop_swing',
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
        pose: 'skill_chop_hit',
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
        pose: 'skill_chop_ready',
        leanTowardTrunkPx: 1.8 * (1 - recT),
        leanYPx: clampedDy * 0.8 * (1 - recT),
        cleaveArcAlpha: 0,
        cleaveArcProgress: 0,
        impactProgress: 0,
        isImpacting: false
      };
    }

    const coilT = Math.min(1, (afterHitMs - WOODCUT_RECOVERY_READY_MS) / 180);
    return {
      phase: 'windup',
      pose: 'skill_chop_windup',
      leanTowardTrunkPx: -2.2 * coilT,
      leanYPx: -clampedDy * 0.6 * coilT,
      cleaveArcAlpha: 0,
      cleaveArcProgress: 0,
      impactProgress: 0,
      isImpacting: false
    };
  }

  // Initial approach before the first strike lands: steady stance briefly, then hoist overhead to swing!
  if (sessionElapsedMs < 260) {
    return {
      phase: 'ready',
      pose: 'skill_chop_ready',
      leanTowardTrunkPx: 0,
      leanYPx: 0,
      cleaveArcAlpha: 0,
      cleaveArcProgress: 0,
      impactProgress: 0,
      isImpacting: false
    };
  }
  const initCoilT = Math.min(1, (sessionElapsedMs - 260) / 220);
  return {
    phase: 'windup',
    pose: 'skill_chop_windup',
    leanTowardTrunkPx: -2.2 * initCoilT,
    leanYPx: -clampedDy * 0.6 * initCoilT,
    cleaveArcAlpha: 0,
    cleaveArcProgress: 0,
    impactProgress: 0,
    isImpacting: false
  };
}
