import type { CharacterPose } from './characterSprites';

export type CookingSpectacleStage = 'prep_chop' | 'oven_fire' | 'flambe_sear' | 'serve_reveal';

export interface CookingSpectacleFrame {
  stage: CookingSpectacleStage;
  totalProgress: number; // 0..1 across entire cooking spectacle
  stageProgress: number; // 0..1 within current act
  pose: CharacterPose;
  /** Subtle visual horizontal lean/step in tiles toward butcher prep board (-X) or brick oven (+X) */
  stationOffsetX: number;
  /** Dynamic act-specific status text for the slim bottom pill */
  pillText: string;
  /** Crisp beat callout label for the current culinary act */
  beatCallout: string;
  /** Beat index within chopping/sizzling so audio triggers once per rhythmic beat */
  chopBeatIndex: number;
}

const DEFAULT_COOK_SPECTACLE_MS = 4400;

/**
 * Resolves whether a cooking station renders as a full Grand Chef's Hearth Kitchen (72x48)
 * or the compact Field Kitchen (54x44) for tighter alpine/camp/outpost layouts.
 */
export function isGrandKitchenNode(nodeId: string): boolean {
  return (
    nodeId === 'campfire_valenhold' ||
    nodeId === 'campfire_whisperwood' ||
    nodeId === 'campfire_mirrorlake' ||
    nodeId === 'campfire_starlight_cove' ||
    nodeId.endsWith('_hearth')
  );
}

/**
 * Pure 4-Act Cooking Spectacle Choreography:
 * 1. Prep & Chop (0%..32%): Rapid steel cleaver dicing on the oak butcher counter
 * 2. Fire Up the Oven (32%..56%): Pushing a wooden oven peel into the roaring brick hearth -> flame FWOOSH!
 * 3. Flambé Skillet Sear & Toss (56%..84%): High-flying sizzling toss with flames & aromatic steam
 * 4. Grand Platter Reveal (84%..100%): Hoisting the steaming golden dish with chef's bell DING & sparkles!
 */
export function resolveCookingSpectacle(
  nowMs: number,
  startedAt: number | undefined,
  untilMs: number | undefined,
  dishLabel?: string | null
): CookingSpectacleFrame {
  const cleanDish = (dishLabel ?? '')
    .replace(/^Cooking\s+/i, '')
    .trim();
  const dishShort = cleanDish || 'Feast';

  const duration =
    typeof startedAt === 'number' && typeof untilMs === 'number' && untilMs > startedAt
      ? untilMs - startedAt
      : DEFAULT_COOK_SPECTACLE_MS;
  const elapsed =
    typeof startedAt === 'number'
      ? Math.max(0, nowMs - startedAt)
      : typeof untilMs === 'number'
        ? Math.max(0, duration - Math.max(0, untilMs - nowMs))
        : 0;
  const totalProgress = Math.max(0, Math.min(1, elapsed / Math.max(1, duration)));

  if (totalProgress < 0.32) {
    const stageProgress = totalProgress / 0.32;
    const chopBeatIndex = Math.floor(elapsed / 170);
    const pose: CharacterPose = chopBeatIndex % 2 === 0 ? 'skill_cook_chop_up' : 'skill_cook_chop_down';
    return {
      stage: 'prep_chop',
      totalProgress,
      stageProgress,
      pose,
      stationOffsetX: -0.24,
      pillText: `Prepping & chopping ${dishShort}...`,
      beatCallout: 'CHOP!',
      chopBeatIndex
    };
  }

  if (totalProgress < 0.56) {
    const stageProgress = (totalProgress - 0.32) / 0.24;
    // Smoothly shift from butcher prep board (-0.24) over to the roaring brick oven (+0.26)
    const blend = Math.min(1, stageProgress * 2.4);
    const stationOffsetX = -0.24 + 0.5 * blend;
    return {
      stage: 'oven_fire',
      totalProgress,
      stageProgress,
      pose: 'skill_cook_oven_stoke',
      stationOffsetX,
      pillText: 'Firing up the brick oven!',
      beatCallout: 'FWOOSH!',
      chopBeatIndex: -1
    };
  }

  if (totalProgress < 0.84) {
    const stageProgress = (totalProgress - 0.56) / 0.28;
    const flipBeat = Math.floor((elapsed - duration * 0.56) / 250);
    const pose: CharacterPose = flipBeat % 2 === 0 ? 'skill_cook_a' : 'skill_cook_b';
    return {
      stage: 'flambe_sear',
      totalProgress,
      stageProgress,
      pose,
      stationOffsetX: 0.2,
      pillText: `Flambé searing ${dishShort}!`,
      beatCallout: 'FLAMBÉ!',
      chopBeatIndex: flipBeat
    };
  }

  const stageProgress = (totalProgress - 0.84) / 0.16;
  return {
    stage: 'serve_reveal',
    totalProgress,
    stageProgress,
    pose: 'skill_cook_serve',
    stationOffsetX: 0.08,
    pillText: `Plating ${dishShort}!`,
    beatCallout: 'SERVED!',
    chopBeatIndex: -1
  };
}
