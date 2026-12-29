import type { FishingSessionInfo, FishingToolStyle } from '@lutik/shared';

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

export type FishFightStyle =
  | 'nibbler'
  | 'breacher'
  | 'headshaker'
  | 'sweeper'
  | 'lunger'
  | 'radiant_breacher'
  | 'spiral_dancer'
  | 'volcanic_thrasher';

export type FishWaterPattern =
  | 'bars'
  | 'speckles'
  | 'ridge'
  | 'gold_shimmer'
  | 'pike_stripe'
  | 'starlight'
  | 'koi_calico'
  | 'magma';

/**
 * Unified per-species profile driving BOTH:
 * 1) How this exact fish looks & schools underwater in ponds/lakes.
 * 2) How its bite, fight, rod flex, breach jumps, splashes & catch lift animate —
 *    ensuring even two fish caught on the same rod visibly move and fight differently!
 */
export interface FishSpeciesVisualProfile {
  templateId: string;
  label: string;
  bodyColor: string;
  bellyColor: string;
  finColor: string;
  accentColor: string;
  splashColor: string;
  pattern: FishWaterPattern;
  /** Visual body dimensions in world canvas pixels at 48px tile scale. */
  lengthPx: number;
  widthPx: number;
  /** Ambient school size [min, max] when swimming in a body of water. */
  schoolSize: [number, number];
  /** Ambient cruising speed in tiles/sec. */
  swimSpeed: number;
  /** Distinct animation personality during bite, reeling, and landing. */
  fightStyle: FishFightStyle;
  /** Multiplier on rod bend / rope tension visual flex (0.68 nimble .. 1.45 massive). */
  bendMult: number;
  /** Thrash oscillation speed multiplier during active fight. */
  thrashFreq: number;
  /** Lateral sweep distance multiplier across the water during fight. */
  lateralSpan: number;
  /** Chance per second during active reeling to leap/breach out of the water (0..1). */
  breachChancePerSec: number;
  /** Visual leap height multiplier for mid-reel breach & final catch leap. */
  breachHeight: number;
  /** Number of tease nibble taps during longer waits (1..2). */
  nibbleTaps: number;
  /** Catch heft multiplier (0.76 snappy flick .. 1.32 heavy two-hand hoist). */
  catchWeight: number;
  /** Short flavor callout shown when this species fights hard. */
  surgeCallout: string;
}

export const FISH_SPECIES_PROFILES: Record<string, FishSpeciesVisualProfile> = {
  raw_perch: {
    templateId: 'raw_perch',
    label: 'Silver Perch',
    bodyColor: '#93c5fd',
    bellyColor: '#e0f2fe',
    finColor: '#60a5fa',
    accentColor: '#1e3a5f',
    splashColor: '#bae6fd',
    pattern: 'bars',
    lengthPx: 11,
    widthPx: 4.5,
    schoolSize: [4, 6],
    swimSpeed: 0.72,
    fightStyle: 'nibbler',
    bendMult: 0.68,
    thrashFreq: 1.45,
    lateralSpan: 0.78,
    breachChancePerSec: 0.08,
    breachHeight: 0.72,
    nibbleTaps: 2,
    catchWeight: 0.76,
    surgeCallout: 'Quick Darts!'
  },
  raw_trout: {
    templateId: 'raw_trout',
    label: 'Brook Trout',
    bodyColor: '#2dd4bf',
    bellyColor: '#ccfbf1',
    finColor: '#fb7185',
    accentColor: '#fda4af',
    splashColor: '#a5f3fc',
    pattern: 'speckles',
    lengthPx: 13,
    widthPx: 5,
    schoolSize: [3, 5],
    swimSpeed: 0.86,
    fightStyle: 'breacher',
    bendMult: 0.88,
    thrashFreq: 1.25,
    lateralSpan: 1.05,
    breachChancePerSec: 0.42,
    breachHeight: 1.22,
    nibbleTaps: 2,
    catchWeight: 0.88,
    surgeCallout: 'Leaping!'
  },
  raw_bass: {
    templateId: 'raw_bass',
    label: 'River Bass',
    bodyColor: '#22c55e',
    bellyColor: '#bbf7d0',
    finColor: '#15803d',
    accentColor: '#14532d',
    splashColor: '#bbf7d0',
    pattern: 'ridge',
    lengthPx: 15,
    widthPx: 6.5,
    schoolSize: [2, 4],
    swimSpeed: 0.64,
    fightStyle: 'headshaker',
    bendMult: 1.08,
    thrashFreq: 1.65,
    lateralSpan: 0.92,
    breachChancePerSec: 0.16,
    breachHeight: 0.95,
    nibbleTaps: 1,
    catchWeight: 1.05,
    surgeCallout: 'Head-Shaking!'
  },
  raw_golden_carp: {
    templateId: 'raw_golden_carp',
    label: 'Golden Carp',
    bodyColor: '#f59e0b',
    bellyColor: '#fef08a',
    finColor: '#fb923c',
    accentColor: '#fffbeb',
    splashColor: '#fde68a',
    pattern: 'gold_shimmer',
    lengthPx: 16,
    widthPx: 7,
    schoolSize: [2, 3],
    swimSpeed: 0.56,
    fightStyle: 'sweeper',
    bendMult: 1.15,
    thrashFreq: 0.78,
    lateralSpan: 1.48,
    breachChancePerSec: 0.12,
    breachHeight: 0.9,
    nibbleTaps: 1,
    catchWeight: 1.16,
    surgeCallout: 'Wide Sweep!'
  },
  raw_moonfin: {
    templateId: 'raw_moonfin',
    label: 'Moonfin Pike',
    bodyColor: '#6366f1',
    bellyColor: '#c7d2fe',
    finColor: '#a855f7',
    accentColor: '#e9d5ff',
    splashColor: '#ddd6fe',
    pattern: 'pike_stripe',
    lengthPx: 19,
    widthPx: 5.5,
    schoolSize: [1, 2],
    swimSpeed: 0.78,
    fightStyle: 'lunger',
    bendMult: 1.32,
    thrashFreq: 1.35,
    lateralSpan: 1.35,
    breachChancePerSec: 0.24,
    breachHeight: 1.15,
    nibbleTaps: 1,
    catchWeight: 1.24,
    surgeCallout: 'Ambush Lunge!'
  },
  raw_starlight_salmon: {
    templateId: 'raw_starlight_salmon',
    label: 'Starlight Salmon',
    bodyColor: '#38bdf8',
    bellyColor: '#f0f9ff',
    finColor: '#e879f9',
    accentColor: '#fef08a',
    splashColor: '#e0f2fe',
    pattern: 'starlight',
    lengthPx: 19,
    widthPx: 6.5,
    schoolSize: [1, 2],
    swimSpeed: 0.88,
    fightStyle: 'radiant_breacher',
    bendMult: 1.35,
    thrashFreq: 1.22,
    lateralSpan: 1.28,
    breachChancePerSec: 0.52,
    breachHeight: 1.42,
    nibbleTaps: 1,
    catchWeight: 1.28,
    surgeCallout: 'Astral Breach!'
  },
  raw_oasis_koi: {
    templateId: 'raw_oasis_koi',
    label: 'Mirage Oasis Koi',
    bodyColor: '#f8fafc',
    bellyColor: '#fff7ed',
    finColor: '#f97316',
    accentColor: '#ef4444',
    splashColor: '#fed7aa',
    pattern: 'koi_calico',
    lengthPx: 15.5,
    widthPx: 6.5,
    schoolSize: [3, 4],
    swimSpeed: 0.68,
    fightStyle: 'spiral_dancer',
    bendMult: 1.05,
    thrashFreq: 1.12,
    lateralSpan: 1.32,
    breachChancePerSec: 0.3,
    breachHeight: 1.12,
    nibbleTaps: 2,
    catchWeight: 1.04,
    surgeCallout: 'Spiraling!'
  },
  raw_cinderfish: {
    templateId: 'raw_cinderfish',
    label: 'Volcanic Cinderfish',
    bodyColor: '#3f2e38',
    bellyColor: '#fb923c',
    finColor: '#f97316',
    accentColor: '#fef08a',
    splashColor: '#fdba74',
    pattern: 'magma',
    lengthPx: 20,
    widthPx: 7.5,
    schoolSize: [1, 2],
    swimSpeed: 0.72,
    fightStyle: 'volcanic_thrasher',
    bendMult: 1.45,
    thrashFreq: 1.55,
    lateralSpan: 1.22,
    breachChancePerSec: 0.34,
    breachHeight: 1.25,
    nibbleTaps: 1,
    catchWeight: 1.34,
    surgeCallout: 'Molten Surge!'
  }
};

export function getFishSpeciesProfile(templateId?: string | null): FishSpeciesVisualProfile {
  if (templateId && FISH_SPECIES_PROFILES[templateId]) {
    return FISH_SPECIES_PROFILES[templateId];
  }
  return FISH_SPECIES_PROFILES.raw_perch;
}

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

/** Total intro choreography before bobber/net/spear/harpoon hits the water (1760ms). */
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
  /** 0..1 catch progress bar (pulls bobber/net/fish closer to shore as it approaches 1). */
  catchProgress: number;
  /** Live reeling/hauling speed (0 = stopped, ~0.45 = steady, ~1.0-1.5 = fast haul). */
  reelSpeed: number;
  /** Accumulated reel crank / rope-haul cycle angle (radians). */
  reelCrankRad: number;
  /** 0..1 rod flex / rope tension. */
  tension: number;
  /** True when the player is actively holding the action button. */
  holding: boolean;
  /** True when the fish is inside the green catch zone. */
  inZone: boolean;
  /** True when the fish is surging/fighting hard (pulling line/rope out). */
  fishSurging: boolean;
  /** -1..+1 lateral thrash offset of the hooked fish in the water. */
  fishLateral: number;
  /** 0..1 live mid-reel breach jump arc (>0 draws the fish leaping out of the water mid-fight!). */
  breachArc: number;
  /** Direction (+1 or -1) of the current mid-reel breach jump. */
  breachFlip: number;
  /** Template id of the fish being caught. */
  fishTemplateId: string;
  fishName: string;
  /** Species visual & fight personality profile. */
  fishProfile: FishSpeciesVisualProfile;
  /** Active fishing tool style (net, rod, fly_rod, spear, harpoon). */
  toolStyle: FishingToolStyle;
  toolTemplateId?: string;
  toolName?: string;
  toolMatched?: boolean;
  /** Equipped tool tier (1..5). */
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
 * draw_rod -> bait/prep -> cast_back -> cast_fwd (splash!) -> variable wait.
 */
export function resolveFishingIntroPhase(
  elapsedMs: number,
  biteDelayMs: number,
  fishTemplateId?: string,
  skipDrawRod = false
): FishingIntroPhaseResult {
  const t = Math.max(0, elapsedMs);
  const drawMs = skipDrawRod ? 120 : FISHING_TIMING.drawRodMs;
  const d1 = drawMs;
  const d2 = d1 + FISHING_TIMING.baitMs;
  const d3 = d2 + FISHING_TIMING.castBackMs;
  const d4 = d3 + FISHING_TIMING.castFwdMs;

  if (t < d1) {
    return { phase: 'draw_rod', phaseProgress: t / Math.max(1, drawMs), teaseNibble: 0 };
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
  const profile = getFishSpeciesProfile(fishTemplateId);

  // Species-flavored tease nibbles during longer waits!
  // Medium waits (1.4–4.2s): 2 quick taps (~36% & ~64%) or 1 deep tug (~56%).
  // Long suspenseful Novice waits (4.2s+): 3 tantalizing taps (~28%, ~56%, ~80%) or 2 deep tugs (~40%, ~74%)!
  let teaseNibble = 0;
  if (waitSpan >= 4200) {
    const centers = profile.nibbleTaps >= 2 ? [0.28, 0.56, 0.8] : [0.4, 0.74];
    const halfWin = profile.nibbleTaps >= 2 ? 185 : 240;
    for (const centerFrac of centers) {
      const dist = Math.abs(waitElapsed - waitSpan * centerFrac);
      if (dist < halfWin) {
        teaseNibble = Math.max(teaseNibble, Math.sin((1 - dist / halfWin) * Math.PI * 0.5));
      }
    }
  } else if (waitSpan >= 1400) {
    if (profile.nibbleTaps >= 2) {
      for (const centerFrac of [0.36, 0.64]) {
        const dist = Math.abs(waitElapsed - waitSpan * centerFrac);
        if (dist < 155) {
          teaseNibble = Math.max(teaseNibble, Math.sin((1 - dist / 155) * Math.PI * 0.5));
        }
      }
    } else {
      const dist = Math.abs(waitElapsed - waitSpan * 0.56);
      if (dist < 220) {
        teaseNibble = Math.sin((1 - dist / 220) * Math.PI * 0.5);
      }
    }
  }
  return { phase: 'wait', phaseProgress: waitProg, teaseNibble };
}

/**
 * Computes the natural organic fight / auto-reel duration (ms) for a hooked fish
 * using the Lv.1–200 Relative Mastery Curve:
 * - Novice (Δ = 0): slow, tense tug-of-war (~4.8s–6.5s) while learning the spot.
 * - Master (Δ = 24+): brisk, confident reel (~1.45s–2.15s)!
 */
export function computeAutoReelDurationMs(
  difficulty: number,
  poleTier: number,
  fishingLevel: number,
  spotReqLevel = 1
): number {
  const clampedDiff = Math.max(0.2, Math.min(1, difficulty));
  const rawDelta = Math.max(0, fishingLevel - Math.max(1, spotReqLevel));
  const effectiveDelta = rawDelta + Math.max(0, poleTier - 1) * 3.5;
  const baseReelMs = 4350 + clampedDiff * 2200;
  const reelScale = Math.max(0.32, 1 - Math.min(24, effectiveDelta) * 0.029);
  return Math.round(Math.max(1450, baseReelMs * reelScale));
}

/**
 * Pure deterministic phase resolver for the post-catch celebration & bag-stow sequence:
 * catch_leap (fish arcs from water into hand) -> bag_stow (hero tucks fish into hip bag).
 */
export function resolveFishingOutroPhase(
  outroElapsedMs: number,
  outcome: 'caught' | 'escaped' | 'missed'
): { phase: 'catch_leap' | 'bag_stow' | 'escaped'; phaseProgress: number; done: boolean } {
  const t = Math.max(0, outroElapsedMs);
  if (outcome === 'escaped' || outcome === 'missed') {
    const dur = outcome === 'missed' ? Math.round(FISHING_TIMING.escapedMs * 0.85) : FISHING_TIMING.escapedMs;
    const p = Math.min(1, t / Math.max(1, dur));
    return { phase: 'escaped', phaseProgress: p, done: t >= dur };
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
 * Computes varying reel/haul speed (0..1.55), rod/rope tension (0..1), and crisp pace label
 * factoring in both the player's tool style AND the specific fish's fighting personality!
 */
export function computeDynamicReelFeel(params: {
  holding: boolean;
  inZone: boolean;
  fishSpeedNorm: number; // 0..1 how fast the fish is currently swimming/darting
  progress: number; // 0..1 catch progress
  difficulty: number; // 0.28..0.92
  wavePhase: number; // smooth time-based surge wave (radians)
  toolStyle?: FishingToolStyle;
  fishTemplateId?: string;
}): { reelSpeed: number; tension: number; fishSurging: boolean; paceLabel: string } {
  const { holding, inZone, fishSpeedNorm, progress, difficulty, wavePhase, toolStyle = 'rod', fishTemplateId } = params;
  const profile = fishTemplateId ? getFishSpeciesProfile(fishTemplateId) : null;
  const surgeWave = 0.5 + 0.5 * Math.sin(wavePhase);
  const fishSurging = (!inZone && fishSpeedNorm > 0.45) || (fishSpeedNorm > 0.72 && surgeWave > 0.62);

  let reelSpeed: number;
  if (inZone && holding) {
    reelSpeed = 1.05 + progress * 0.3 + surgeWave * 0.2;
  } else if (inZone) {
    reelSpeed = 0.52 + surgeWave * 0.22;
  } else if (holding) {
    reelSpeed = 0.34 + (1 - difficulty * 0.25) * 0.16;
  } else {
    reelSpeed = 0.12;
  }

  const rawTension =
    (holding ? 0.48 : 0.22) +
    (fishSurging ? 0.34 : 0.08) +
    fishSpeedNorm * 0.2 +
    (inZone ? 0.06 : 0.12);
  const bendScale = profile ? 0.72 + profile.bendMult * 0.28 : 1;
  const tension = Math.max(0.15, Math.min(1, rawTension * bendScale));

  let paceLabel: string;
  if (fishSurging) {
    paceLabel = profile ? profile.surgeCallout : 'Fish Pulling!';
  } else if (reelSpeed >= 1.0) {
    paceLabel =
      toolStyle === 'net'
        ? 'Hauling Net Fast!'
        : toolStyle === 'fly_rod'
          ? 'Stripping Fast!'
          : toolStyle === 'spear'
            ? 'Lifting Spear!'
            : toolStyle === 'harpoon'
              ? 'Heaving Rope!'
              : 'Reeling Fast!';
  } else if (reelSpeed >= 0.4) {
    paceLabel =
      toolStyle === 'net'
        ? 'Drawing Net'
        : toolStyle === 'fly_rod'
          ? 'Working Fly Line'
          : toolStyle === 'spear'
            ? 'Holding Steady'
            : toolStyle === 'harpoon'
              ? 'Bracing Rope'
              : 'Reeling Steady';
  } else {
    paceLabel =
      toolStyle === 'net'
        ? 'Settling Net'
        : toolStyle === 'spear'
          ? 'Balancing Thrust'
          : toolStyle === 'harpoon'
            ? 'Giving Slack'
            : 'Easing Line';
  }

  return {
    reelSpeed: Math.round(reelSpeed * 100) / 100,
    tension: Math.round(tension * 100) / 100,
    fishSurging,
    paceLabel
  };
}

/** Ensures biteDelayMs always gives enough room for full intro + genuine variable wait. */
export function normalizeFishingBiteDelayMs(session: Pick<FishingSessionInfo, 'biteDelayMs'>): number {
  const minTotal = FISHING_INTRO_TOTAL_MS + 650;
  return Math.max(minTotal, session.biteDelayMs || minTotal);
}

export interface FishingToolPalette {
  /** Primary pole / shaft color matching itemSprites.ts 1:1 */
  shaft: string;
  /** Darker underside / lower butt color */
  dark: string;
  /** Sunlit highlight accent */
  hi: string;
  /** Cork handle wrap color */
  cork: string;
  /** Under-mounted reel / hardware metal color */
  reel: string;
  /** Line / silk / hemp rope color */
  line: string;
  /** Bobber top / dry-fly accent / harpoon blade color */
  accent: string;
  /** Secondary sparkle / blade edge color */
  edge: string;
  /** Cast net weave dark & light tones */
  meshLight: string;
  meshDark: string;
  sinker: string;
  /** Spear rope lash collar */
  lash: string;
}

/**
 * Single canonical color palette per fishing tool matching packages/client/src/itemSprites.ts 1:1
 * so your character always fishes with the exact tool look you have equipped (never a random color!).
 */
export function getFishingToolPalette(toolTemplateId?: string | null): FishingToolPalette {
  switch (toolTemplateId) {
    case 'barnaby_driftwood_rod':
      // Weathered pale driftwood blank, warm brass reel & crimson bobber
      return {
        shaft: '#b08b63',
        dark: '#75583c',
        hi: '#dec29e',
        cork: '#9e7448',
        reel: '#d9a441',
        line: '#dce8f0',
        accent: '#e03c31',
        edge: '#fff2b2',
        meshLight: '#d7b47c',
        meshDark: '#7a5a33',
        sinker: '#64748b',
        lash: '#d6b174'
      };
    case 'wooden_fishing_pole':
      return {
        shaft: '#966237',
        dark: '#633c1e',
        hi: '#c9935d',
        cork: '#b8864d',
        reel: '#8c8378',
        line: '#dce8f0',
        accent: '#e03c31',
        edge: '#ffffff',
        meshLight: '#d7b47c',
        meshDark: '#7a5a33',
        sinker: '#64748b',
        lash: '#d6b174'
      };
    case 'riverwood_rod':
      return {
        shaft: '#7a4926',
        dark: '#4a2b17',
        hi: '#b37644',
        cork: '#b8864d',
        reel: '#d9a441',
        line: '#dce8f0',
        accent: '#e03c31',
        edge: '#fff2b2',
        meshLight: '#d7b47c',
        meshDark: '#7a5a33',
        sinker: '#64748b',
        lash: '#d6b174'
      };
    case 'starlight_rod':
      // Sapphire/Sky-blue matching drawFishingPole24('starlight') 1:1!
      return {
        shaft: '#3d8fd6',
        dark: '#1f4d78',
        hi: '#a6e6ff',
        cork: '#b8864d',
        reel: '#ffd54f',
        line: '#b8f4ff',
        accent: '#6fe6ff',
        edge: '#fff6b0',
        meshLight: '#d7b47c',
        meshDark: '#7a5a33',
        sinker: '#64748b',
        lash: '#d6b174'
      };
    case 'willow_fly_rod':
      // Olive willow green matching drawFlyRod24('willow') 1:1!
      return {
        shaft: '#65a30d',
        dark: '#3f6212',
        hi: '#bef264',
        cork: '#c69358',
        reel: '#eab308',
        line: '#fef08a',
        accent: '#fb7185',
        edge: '#ffffff',
        meshLight: '#d7b47c',
        meshDark: '#7a5a33',
        sinker: '#64748b',
        lash: '#d6b174'
      };
    case 'starlight_fishing_rod':
      // Radiant sky-cyan fly rod matching drawFlyRod24('starlight') 1:1!
      return {
        shaft: '#38bdf8',
        dark: '#0369a1',
        hi: '#e0f2fe',
        cork: '#c69358',
        reel: '#eab308',
        line: '#f0abfc',
        accent: '#fde047',
        edge: '#ffffff',
        meshLight: '#d7b47c',
        meshDark: '#7a5a33',
        sinker: '#64748b',
        lash: '#d6b174'
      };
    case 'starfall_practice_net':
    case 'small_cast_net':
      // Woven tan rope & mesh matching drawCastNet24() 1:1!
      return {
        shaft: '#a67b4b',
        dark: '#7a5a33',
        hi: '#e2be8a',
        cork: '#a67b4b',
        reel: '#cbd5e1',
        line: '#a67b4b',
        accent: '#d7b47c',
        edge: '#cbd5e1',
        meshLight: '#d7b47c',
        meshDark: '#7a5a33',
        sinker: '#64748b',
        lash: '#e2be8a'
      };
    case 'barbed_fishing_spear':
      // Wood pole, tan rope lash collar & steel trident matching drawFishingSpear24() 1:1!
      return {
        shaft: '#6b4222',
        dark: '#4a2b17',
        hi: '#a46a3b',
        cork: '#6b4222',
        reel: '#94a3b8',
        line: '#d6b174',
        accent: '#cbd5e1',
        edge: '#ffffff',
        meshLight: '#d7b47c',
        meshDark: '#7a5a33',
        sinker: '#64748b',
        lash: '#d6b174'
      };
    case 'iron_harpoon':
      // Forged iron shaft, steel barbed head & hemp tether matching drawHarpoon24('iron') 1:1!
      return {
        shaft: '#475569',
        dark: '#334155',
        hi: '#94a3b8',
        cork: '#475569',
        reel: '#cbd5e1',
        line: '#c89b63',
        accent: '#cbd5e1',
        edge: '#ffffff',
        meshLight: '#d7b47c',
        meshDark: '#7a5a33',
        sinker: '#64748b',
        lash: '#c89b63'
      };
    case 'obsidian_rod':
      // Obsidian shaft, glowing magma-orange barbs & ember tether matching drawHarpoon24('obsidian') 1:1!
      return {
        shaft: '#312e45',
        dark: '#1c192b',
        hi: '#645c8a',
        cork: '#312e45',
        reel: '#fb923c',
        line: '#fb923c',
        accent: '#f97316',
        edge: '#fef08a',
        meshLight: '#d7b47c',
        meshDark: '#7a5a33',
        sinker: '#64748b',
        lash: '#fb923c'
      };
    default:
      return {
        shaft: '#7a4926',
        dark: '#4a2b17',
        hi: '#b37644',
        cork: '#b8864d',
        reel: '#d9a441',
        line: '#dce8f0',
        accent: '#e03c31',
        edge: '#fff2b2',
        meshLight: '#d7b47c',
        meshDark: '#7a5a33',
        sinker: '#64748b',
        lash: '#d6b174'
      };
  }
}

export function getFishingToolStyleLabel(toolStyle: FishingToolStyle = 'rod'): string {
  switch (toolStyle) {
    case 'net':
      return 'Cast Net';
    case 'fly_rod':
      return 'Fly Rod';
    case 'spear':
      return 'Fishing Spear';
    case 'harpoon':
      return 'Harpoon';
    case 'rod':
    default:
      return 'Fishing Rod';
  }
}

export function getFishingActionButtonLabel(toolStyle: FishingToolStyle = 'rod'): string {
  switch (toolStyle) {
    case 'net':
      return 'HOLD TO HAUL NET';
    case 'fly_rod':
      return 'HOLD TO STRIP LINE';
    case 'spear':
      return 'HOLD TO WRESTLE';
    case 'harpoon':
      return 'HOLD TO HEAVE ROPE';
    case 'rod':
    default:
      return 'HOLD TO REEL';
  }
}

export function getFishingIntroStatusText(
  phase: 'draw_rod' | 'bait' | 'cast_back' | 'cast_fwd' | 'wait',
  toolStyle: FishingToolStyle = 'rod',
  fromBag = false
): string {
  if (toolStyle === 'net') {
    switch (phase) {
      case 'draw_rod':
        return fromBag ? 'Taking cast net from bag' : 'Pulling out cast net';
      case 'bait':
        return 'Gathering cast net folds';
      case 'cast_back':
        return 'Swinging cast net back';
      case 'cast_fwd':
        return 'Tossing cast net wide!';
      case 'wait':
        return 'Waiting for a school of fish';
    }
  }
  if (toolStyle === 'fly_rod') {
    switch (phase) {
      case 'draw_rod':
        return fromBag ? 'Taking fly rod from bag' : 'Pulling out fly rod';
      case 'bait':
        return 'Tying dry fly to line';
      case 'cast_back':
        return 'False-casting dry fly';
      case 'cast_fwd':
        return 'Floating fly on water!';
      case 'wait':
        return 'Drifting dry fly on water';
    }
  }
  if (toolStyle === 'spear') {
    switch (phase) {
      case 'draw_rod':
        return fromBag ? 'Taking fishing spear from bag' : 'Drawing fishing spear';
      case 'bait':
        return 'Aiming spear over water';
      case 'cast_back':
        return 'Raising fishing spear';
      case 'cast_fwd':
        return 'Poking spear down!';
      case 'wait':
        return 'Waiting for passing fish';
    }
  }
  if (toolStyle === 'harpoon') {
    switch (phase) {
      case 'draw_rod':
        return fromBag ? 'Taking harpoon from bag' : 'Pulling out harpoon';
      case 'bait':
        return 'Coiling tether rope';
      case 'cast_back':
        return 'Bracing to throw harpoon';
      case 'cast_fwd':
        return 'Hurling iron harpoon!';
      case 'wait':
        return 'Watching the deep wake';
    }
  }
  switch (phase) {
    case 'draw_rod':
      return fromBag ? 'Taking fishing rod from bag' : 'Drawing fishing rod';
    case 'bait':
      return 'Hooking bait on line';
    case 'cast_back':
      return 'Winding up fishing cast';
    case 'cast_fwd':
      return 'Casting line into water';
    case 'wait':
      return 'Waiting for a fish to bite';
  }
}

/**
 * Complete suspense text flashed briefly when a fish teases the bobber/net during waiting.
 */
export function getFishingNibbleStatusText(toolStyle: FishingToolStyle = 'rod'): string {
  switch (toolStyle) {
    case 'net':
      return 'Ripples near the cast net!';
    case 'fly_rod':
      return 'Shadow rising to the fly!';
    case 'spear':
      return 'Fish darting past spear!';
    case 'harpoon':
      return 'Fin breaking the wake!';
    default:
      return 'Nibble! Hold steady!';
  }
}

/**
 * Concise outcome text when a cast ends without snagging a fish (Stage 1 missed snag).
 * Kept strictly <= 26 chars so appending "(+N XP)" still fits cleanly on mobile.
 */
export function getFishingMissedStatusText(toolStyle: FishingToolStyle = 'rod'): string {
  switch (toolStyle) {
    case 'net':
      return 'Net came up empty!';
    case 'fly_rod':
      return 'Refused the dry fly!';
    case 'spear':
      return 'Spear thrust missed!';
    case 'harpoon':
      return 'Harpoon glanced off!';
    default:
      return 'No bite — reel empty!';
  }
}

/**
 * Hides world fishing-spot nameplates while the local hero is actively fishing
 * (including the brief recast pause between auto-catches) so the cast, bobber,
 * net/spear/harpoon splash, and catch animations read completely unobstructed.
 */
export function shouldShowFishingSpotLabel(opts: {
  selfActiveSkill?: string | null;
  hasSelfFishingVisual?: boolean;
  selfFishingSessionActive?: boolean;
}): boolean {
  return !(
    opts.selfActiveSkill === 'fishing' ||
    Boolean(opts.hasSelfFishingVisual) ||
    Boolean(opts.selfFishingSessionActive)
  );
}

export interface FishingWaterVisualTarget {
  /** Resolved screen-pixel water target X for net/bobber/splash/line landing. */
  pondX: number;
  /** Resolved screen-pixel water target Y for net/bobber/splash/line landing. */
  pondY: number;
  /** True when the water surface target sits north of the hero's boots (render behind hero in 2.5D). */
  behindHero: boolean;
  /** True when the raw spot sat directly behind the hero's head/torso and was nudged onto clear open water. */
  nudged: boolean;
}

/**
 * Resolves the screen-space water landing point for a cast net, bobber, spear, or harpoon.
 *
 * When a player stands directly south of a fishing spot (casting upward), the raw tile center
 * `(spotY + 0.52)` overlaps the hero's 1.5x-tall head/torso silhouette. This helper:
 * 1. Detects head/torso occlusion and nudges the visual landing point onto nearby open liquid
 *    (`water` / `lava_crack`) clear of the hero's body (never onto piers or land).
 * 2. Marks `behindHero = true` whenever the water landing point is north of the hero's boots so
 *    the renderer layers floating nets, bobbers, ripples, and splashes behind the hero sprite.
 */
export function resolveFishingWaterVisualTarget(
  heroTileX: number,
  heroTileY: number,
  rawSpotTileX: number,
  rawSpotTileY: number,
  ts: number,
  isLiquidTile: (tx: number, ty: number) => boolean
): FishingWaterVisualTarget {
  const heroCenterX = (heroTileX + 0.5) * ts;
  const heroFootY = (heroTileY + 0.96) * ts;
  const rawPondX = (rawSpotTileX + 0.5) * ts;
  const rawPondY = (rawSpotTileY + 0.52) * ts;

  const isInsideHeroSilhouette = (wx: number, wy: number): boolean =>
    wy < heroFootY - ts * 0.12 &&
    wy > heroFootY - ts * 1.66 &&
    Math.abs(wx - heroCenterX) < ts * 0.78;

  let pondX = rawPondX;
  let pondY = rawPondY;
  let nudged = false;

  if (isInsideHeroSilhouette(rawPondX, rawPondY)) {
    const preferRight = rawSpotTileX >= heroTileX ? 1 : -1;
    const candidates: Array<[number, number]> = [
      // Prefer casting cleanly out to an adjacent open water flank first (natural side cast!)
      [preferRight * 0.95, 0.04],
      [-preferRight * 0.95, 0.04],
      [preferRight * 0.95, -0.42],
      [-preferRight * 0.95, -0.42],
      // Otherwise cast cleanly farther north past the hero's head & nameplate into open pond water!
      [0, -0.92],
      [0, -1.24],
      [preferRight * 1.32, 0.0],
      [-preferRight * 1.32, 0.0],
      [preferRight * 1.15, -0.85],
      [-preferRight * 1.15, -0.85]
    ];

    const isClearWaterFootprint = (wx: number, wy: number): boolean => {
      const centerCol = Math.floor(wx / ts);
      const centerRow = Math.floor(wy / ts);
      if (!isLiquidTile(centerCol, centerRow)) return false;
      const topRow = Math.floor((wy - ts * 0.28) / ts);
      const bottomRow = Math.floor((wy + ts * 0.28) / ts);
      return isLiquidTile(centerCol, topRow) && isLiquidTile(centerCol, bottomRow);
    };

    for (const [dx, dy] of candidates) {
      const candTileX = rawSpotTileX + dx;
      const candTileY = rawSpotTileY + dy;
      const candX = (candTileX + 0.5) * ts;
      const candY = (candTileY + 0.52) * ts;
      if (!isClearWaterFootprint(candX, candY)) continue;
      if (!isInsideHeroSilhouette(candX, candY)) {
        pondX = candX;
        pondY = candY;
        nudged = true;
        break;
      }
    }
  }

  return {
    pondX,
    pondY,
    behindHero: pondY < heroFootY - ts * 0.62,
    nudged
  };
}


