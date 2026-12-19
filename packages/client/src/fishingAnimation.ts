import type { FishingSessionInfo } from '@lutik/shared';

export type FishingAnimPhase =
  | 'draw_rod'
  | 'bait'
  | 'cast_back'
  | 'cast_fwd'
  | 'wait'
  | 'bite'
  | 'reeling'
  | 'catch_leap'
  | 'bag_stow'
  | 'escaped';

export interface FishingPhaseTiming {
  drawRodMs: number;
  baitMs: number;
  castBackMs: number;
  castFwdMs: number;
  biteJoltMs: number;
  catchLeapMs: number;
  bagStowMs: number;
  escapedMs: number;
}

export const FISHING_TIMING: FishingPhaseTiming = {
  drawRodMs: 380,
  baitMs: 700,
  castBackMs: 280,
  castFwdMs: 400,
  biteJoltMs: 320,
  catchLeapMs: 650,
  bagStowMs: 700,
  escapedMs: 420
};

/** Total intro choreography before bobber splashes into the pond (1760ms). */
export const FISHING_INTRO_TOTAL_MS =
  FISHING_TIMING.drawRodMs +
  FISHING_TIMING.baitMs +
  FISHING_TIMING.castBackMs +
  FISHING_TIMING.castFwdMs;

/** Total catch celebration + bag stow duration after catching a fish (1350ms). */
export const FISHING_CATCH_OUTRO_MS =
  FISHING_TIMING.catchLeapMs + FISHING_TIMING.bagStowMs;

/** Live frame snapshot shared between SkillingMiniGameController and GameRenderer. */
export interface FishingVisualSnapshot {
  sessionId: string;
  nodeId: string;
  phase: FishingAnimPhase;
  /** Normalized 0..1 progress within the current phase (or catch progress during reeling). */
  phaseProgress: number;
  /** 0..1 catch progress bar (pulls bobber/fish closer to shore as it approaches 1). */
  catchProgress: number;
  /** Live reeling crank speed (0 = stopped, ~0.45 = slow crank, ~1.0-1.5 = fast crank). */
  reelSpeed: number;
  /** Accumulated reel crank angle (radians) so crank smoothly speeds up & slows down without snapping. */
  reelCrankRad: number;
  /** 0..1 rod flex / line tension. */
  tension: number;
  /** True when the player is actively holding reel. */
  holding: boolean;
  /** True when the fish is inside the green catch zone. */
  inZone: boolean;
  /** True when the fish is surging/fighting hard (pulling line out). */
  fishSurging: boolean;
  /** -1..+1 lateral thrash offset of the hooked fish in the water. */
  fishLateral: number;
  /** Template id of the fish being reeled / caught (used to draw actual fish sprite leaping into hand & bag!). */
  fishTemplateId: string;
  fishName: string;
  /** Equipped pole template id (falls back to poleTier styling if omitted). */
  poleTier: number;
  /** World coordinates of the fishing spot (cached so catch_leap & bag_stow keep rendering after server clears activeSkill). */
  targetX?: number;
  targetY?: number;
  /** 0..1 subtle tease nibble impulse during wait phase. */
  teaseNibble: number;
  /** Human-readable status hint for compact HUD badge. */
  reelPaceLabel: string;
}

export interface FishingIntroPhaseResult {
  phase: 'draw_rod' | 'bait' | 'cast_back' | 'cast_fwd' | 'wait';
  phaseProgress: number;
  /** 0..1 subtle nibble dip while waiting. */
  teaseNibble: number;
}

/**
 * Pure deterministic phase resolver for the pre-bite fishing choreography:
 * draw_rod -> bait -> cast_back -> cast_fwd (splash!) -> variable wait.
 */
export function resolveFishingIntroPhase(
  elapsedMs: number,
  biteDelayMs: number
): FishingIntroPhaseResult {
  const t = Math.max(0, elapsedMs);
  const d1 = FISHING_TIMING.drawRodMs;
  const d2 = d1 + FISHING_TIMING.baitMs;
  const d3 = d2 + FISHING_TIMING.castBackMs;
  const d4 = d3 + FISHING_TIMING.castFwdMs;

  if (t < d1) {
    return { phase: 'draw_rod', phaseProgress: t / Math.max(1, FISHING_TIMING.drawRodMs), teaseNibble: 0 };
  }
  if (t < d2) {
    return { phase: 'bait', phaseProgress: (t - d1) / Math.max(1, FISHING_TIMING.baitMs), teaseNibble: 0 };
  }
  if (t < d3) {
    return { phase: 'cast_back', phaseProgress: (t - d2) / Math.max(1, FISHING_TIMING.castBackMs), teaseNibble: 0 };
  }
  if (t < d4) {
    return { phase: 'cast_fwd', phaseProgress: (t - d3) / Math.max(1, FISHING_TIMING.castFwdMs), teaseNibble: 0 };
  }

  const waitSpan = Math.max(400, biteDelayMs - d4);
  const waitElapsed = t - d4;
  const waitProg = Math.min(1, waitElapsed / waitSpan);
  // Add a lifelike tease nibble dip around 55% of longer waits so the pond feels alive before the real bite!
  let teaseNibble = 0;
  if (waitSpan >= 1400) {
    const nibbleCenter = waitSpan * 0.56;
    const dist = Math.abs(waitElapsed - nibbleCenter);
    if (dist < 190) {
      teaseNibble = Math.sin((1 - dist / 190) * Math.PI * 0.5);
    }
  }
  return { phase: 'wait', phaseProgress: waitProg, teaseNibble };
}

/**
 * Pure deterministic phase resolver for the post-catch celebration & bag-stow sequence:
 * catch_leap (fish arcs from water into hand) -> bag_stow (hero tucks fish into hip bag).
 */
export function resolveFishingOutroPhase(
  outroElapsedMs: number,
  outcome: 'caught' | 'escaped'
): { phase: 'catch_leap' | 'bag_stow' | 'escaped'; phaseProgress: number; done: boolean } {
  const t = Math.max(0, outroElapsedMs);
  if (outcome === 'escaped') {
    const p = Math.min(1, t / Math.max(1, FISHING_TIMING.escapedMs));
    return { phase: 'escaped', phaseProgress: p, done: t >= FISHING_TIMING.escapedMs };
  }
  if (t < FISHING_TIMING.catchLeapMs) {
    return {
      phase: 'catch_leap',
      phaseProgress: t / Math.max(1, FISHING_TIMING.catchLeapMs),
      done: false
    };
  }
  const stowElapsed = t - FISHING_TIMING.catchLeapMs;
  const stowP = Math.min(1, stowElapsed / Math.max(1, FISHING_TIMING.bagStowMs));
  return {
    phase: 'bag_stow',
    phaseProgress: stowP,
    done: stowElapsed >= FISHING_TIMING.bagStowMs
  };
}

/**
 * Computes varying reel crank speed (0..1.55), rod tension (0..1), and crisp pace label
 * based on whether the player is holding Reel, whether the fish is locked in the zone,
 * how fast the fish is darting, and how close the catch is.
 */
export function computeDynamicReelFeel(params: {
  holding: boolean;
  inZone: boolean;
  fishSpeedNorm: number; // 0..1 how fast the fish is currently swimming/darting
  progress: number; // 0..1 catch progress
  difficulty: number; // 0.28..0.88
  wavePhase: number; // smooth time-based surge wave (radians)
}): { reelSpeed: number; tension: number; fishSurging: boolean; paceLabel: string } {
  const { holding, inZone, fishSpeedNorm, progress, difficulty, wavePhase } = params;
  const surgeWave = 0.5 + 0.5 * Math.sin(wavePhase);
  const fishSurging = (!inZone && fishSpeedNorm > 0.45) || (fishSpeedNorm > 0.72 && surgeWave > 0.62);

  let reelSpeed: number;
  if (inZone && holding) {
    // Fast haul — accelerates smoothly as fish nears shore & pulses with organic cranking rhythm
    reelSpeed = 1.05 + progress * 0.3 + surgeWave * 0.2;
  } else if (inZone) {
    // Feathering the zone — steady medium-slow reel
    reelSpeed = 0.52 + surgeWave * 0.22;
  } else if (holding) {
    // Pulling hard against a surging fish — slower heavy crank under high tension
    reelSpeed = 0.34 + (1 - difficulty * 0.25) * 0.16;
  } else {
    // Letting line breathe while fish darts
    reelSpeed = 0.12;
  }

  const tension = Math.max(
    0.15,
    Math.min(
      1,
      (holding ? 0.48 : 0.22) +
        (fishSurging ? 0.34 : 0.08) +
        fishSpeedNorm * 0.2 +
        (inZone ? 0.06 : 0.12)
    )
  );

  const paceLabel = fishSurging
    ? 'Fish Pulling!'
    : reelSpeed >= 1.0
      ? 'Reeling Fast!'
      : reelSpeed >= 0.4
        ? 'Reeling Steady'
        : 'Easing Line';

  return {
    reelSpeed: Math.round(reelSpeed * 100) / 100,
    tension: Math.round(tension * 100) / 100,
    fishSurging,
    paceLabel
  };
}

/** Ensures server biteDelayMs always gives enough time for the full Draw -> Bait -> Cast intro plus a real wait. */
export function normalizeFishingBiteDelayMs(session: Pick<FishingSessionInfo, 'biteDelayMs'>): number {
  return Math.max(FISHING_INTRO_TOTAL_MS + 650, Math.round(session.biteDelayMs || 0));
}

/** Returns a concise status line for each pre-bite choreography phase. */
export function getFishingIntroStatusText(phase: FishingIntroPhaseResult['phase']): string {
  switch (phase) {
    case 'draw_rod':
      return 'Taking out fishing rod...';
    case 'bait':
      return 'Adding bait to the hook...';
    case 'cast_back':
    case 'cast_fwd':
      return 'Casting into the water...';
    case 'wait':
      return 'Waiting for a bite...';
  }
}
