import type { CharacterPose } from './characterSprites';

export type RunecraftingSpectacleStage =
  | 'place_essence'
  | 'inscribe_west'
  | 'inscribe_east'
  | 'channel_surge'
  | 'bind_rune'
  | 'rune_reveal';

export type RuneAltarWorkstationSlot = 'dais_west' | 'west_pillar' | 'east_pillar' | 'front_center';

export interface RuneElementPalette {
  elementId: string;
  primaryColor: string;
  glowColor: string;
  coreColor: string;
  accentColor: string;
}

export interface RunecraftingSpectacleAct {
  stage: RunecraftingSpectacleStage;
  station: RuneAltarWorkstationSlot;
  endFrac: number;
  beatMs: number;
  pillTemplate: string;
  callout: string;
  badgeLabel: string;
}

export interface RunecraftingSpectacleFrame {
  itemId: string | null;
  elementId: string;
  stage: RunecraftingSpectacleStage;
  station: RuneAltarWorkstationSlot;
  totalProgress: number;
  stageProgress: number;
  pose: CharacterPose;
  stationOffsetX: number;
  stationOffsetY: number;
  facingLeft: boolean;
  pillText: string;
  badgeLabel: string;
  beatCallout: string;
  beatIndex: number;
  primaryColor: string;
  glowColor: string;
  coreColor: string;
  accentColor: string;
}

const DEFAULT_RUNECRAFT_SPECTACLE_MS = 9000;

/** Calm, measured ritual walking pace (tiles/sec) between Runic Altar pillars. */
export const RUNECRAFTING_WALK_SPEED = 1.75;

/**
 * Exact 1:1 pixel-aligned stand positions around the carved 44x44 Runic Altar & 4 corner runestones
 * (West Runestone Pillar at -0.44t | Altar Dais & Obelisk Crystal at 0.0t | East Runestone Pillar at +0.44t).
 */
export function getRuneAltarWorkstationOffset(
  station: RuneAltarWorkstationSlot
): { x: number; y: number; facingLeft: boolean } {
  switch (station) {
    case 'dais_west':
      return { x: -0.54, y: 0.12, facingLeft: false };
    case 'west_pillar':
      return { x: -0.82, y: 0.14, facingLeft: false };
    case 'east_pillar':
      return { x: 0.82, y: 0.14, facingLeft: true };
    case 'front_center':
      return { x: -0.42, y: 0.22, facingLeft: false };
  }
}

/**
 * Resolves exact elemental colors for every rune/charm crafted at a Runic Altar!
 */
export function resolveRuneElementPalette(itemId?: string | null, label?: string | null): RuneElementPalette {
  const probe = `${itemId ?? ''} ${label ?? ''}`.toLowerCase();
  if (/(ember|wrath|obsidian|caldera)/.test(probe)) {
    return {
      elementId: 'solar_ember',
      primaryColor: '#f97316',
      glowColor: '#ef4444',
      coreColor: '#fef08a',
      accentColor: '#fb923c'
    };
  }
  if (/(frost|glacial|ice)/.test(probe)) {
    return {
      elementId: 'cryo_frost',
      primaryColor: '#38bdf8',
      glowColor: '#0284c7',
      coreColor: '#e0f2fe',
      accentColor: '#7dd3fc'
    };
  }
  if (/(aegis|ward|safe_charm|charm)/.test(probe)) {
    return {
      elementId: 'sanctum_gold',
      primaryColor: '#eab308',
      glowColor: '#10b981',
      coreColor: '#fef9c3',
      accentColor: '#fde047'
    };
  }
  if (/(astral|overcharge)/.test(probe)) {
    return {
      elementId: 'astral_star',
      primaryColor: '#c084fc',
      glowColor: '#38bdf8',
      coreColor: '#ffffff',
      accentColor: '#e9d5ff'
    };
  }
  return {
    elementId: 'waystone_arcane',
    primaryColor: '#a855f7',
    glowColor: '#38bdf8',
    coreColor: '#f3e8ff',
    accentColor: '#c4b5fd'
  };
}

export const RUNECRAFTING_SPECTACLE_ACTS: RunecraftingSpectacleAct[] = [
  {
    stage: 'place_essence',
    station: 'dais_west',
    endFrac: 0.18,
    beatMs: 9999,
    pillTemplate: 'Setting essence on altar for {item}',
    callout: 'ESSENCE!',
    badgeLabel: 'Dais'
  },
  {
    stage: 'inscribe_west',
    station: 'west_pillar',
    endFrac: 0.34,
    beatMs: 280,
    pillTemplate: 'Inscribing west runestone for {item}',
    callout: 'SIGIL!',
    badgeLabel: 'Sigils'
  },
  {
    stage: 'inscribe_east',
    station: 'east_pillar',
    endFrac: 0.5,
    beatMs: 280,
    pillTemplate: 'Inscribing east runestone for {item}!',
    callout: 'ATTUNE!',
    badgeLabel: 'Sigils'
  },
  {
    stage: 'channel_surge',
    station: 'front_center',
    endFrac: 0.74,
    beatMs: 320,
    pillTemplate: 'Channeling ley-surge into {item}!',
    callout: 'SURGE!',
    badgeLabel: 'Channel'
  },
  {
    stage: 'bind_rune',
    station: 'front_center',
    endFrac: 0.88,
    beatMs: 260,
    pillTemplate: 'Binding arcane power into {item}!',
    callout: 'BOUND!',
    badgeLabel: 'Binding'
  },
  {
    stage: 'rune_reveal',
    station: 'front_center',
    endFrac: 1.0,
    beatMs: 9999,
    pillTemplate: '{item} attuned!',
    callout: 'ATTUNED!',
    badgeLabel: 'Ready'
  }
];

function resolveRuneStagePose(stage: RunecraftingSpectacleStage, beatIndex: number): CharacterPose {
  const even = beatIndex % 2 === 0;
  switch (stage) {
    case 'place_essence':
      return 'skill_rune_place';
    case 'inscribe_west':
    case 'inscribe_east':
      return even ? 'skill_rune_inscribe_a' : 'skill_rune_inscribe_b';
    case 'channel_surge':
      return even ? 'skill_rune_channel' : 'skill_rune_pulse';
    case 'bind_rune':
      return 'skill_rune_pulse';
    case 'rune_reveal':
      return 'skill_rune_reveal';
  }
}

/**
 * Pure 6-Act Multi-Station Runecrafting Altar Spectacle Resolver!
 * Place Essence -> Inscribe West Runestone -> Inscribe East Runestone -> Channel Ley-Surge -> Bind Rune -> Reveal!
 */
export function resolveRunecraftingSpectacle(
  nowMs: number,
  startedAt: number | undefined,
  untilMs: number | undefined,
  itemLabel?: string | null,
  itemId?: string | null
): RunecraftingSpectacleFrame {
  const cleanItem = (itemLabel ?? '')
    .replace(/^Attuning\s+/i, '')
    .replace(/^\d+×\s*/i, '')
    .trim();
  const itemShort = cleanItem || 'Rune';
  const palette = resolveRuneElementPalette(itemId, itemLabel);

  const duration =
    typeof startedAt === 'number' && typeof untilMs === 'number' && untilMs > startedAt
      ? untilMs - startedAt
      : DEFAULT_RUNECRAFT_SPECTACLE_MS;
  const elapsed =
    typeof startedAt === 'number'
      ? Math.max(0, nowMs - startedAt)
      : typeof untilMs === 'number'
        ? Math.max(0, duration - Math.max(0, untilMs - nowMs))
        : 0;
  const totalProgress = Math.max(0, Math.min(1, elapsed / Math.max(1, duration)));

  let actIdx = RUNECRAFTING_SPECTACLE_ACTS.length - 1;
  let prevEnd = 0;
  for (let i = 0; i < RUNECRAFTING_SPECTACLE_ACTS.length; i++) {
    if (totalProgress < RUNECRAFTING_SPECTACLE_ACTS[i].endFrac || i === RUNECRAFTING_SPECTACLE_ACTS.length - 1) {
      actIdx = i;
      break;
    }
    prevEnd = RUNECRAFTING_SPECTACLE_ACTS[i].endFrac;
  }

  const act = RUNECRAFTING_SPECTACLE_ACTS[actIdx];
  const span = Math.max(0.001, act.endFrac - prevEnd);
  const stageProgress = Math.max(0, Math.min(1, (totalProgress - prevEnd) / span));
  const workPos = getRuneAltarWorkstationOffset(act.station);

  const actElapsedMs = Math.max(0, elapsed - duration * prevEnd);
  const beatIndex = act.beatMs < 5000 ? Math.floor(actElapsedMs / act.beatMs) : -1;
  const pose = resolveRuneStagePose(act.stage, Math.max(0, beatIndex));

  return {
    itemId: itemId ?? null,
    elementId: palette.elementId,
    stage: act.stage,
    station: act.station,
    totalProgress,
    stageProgress,
    pose,
    stationOffsetX: workPos.x,
    stationOffsetY: workPos.y,
    facingLeft: workPos.facingLeft,
    pillText: act.pillTemplate.replace('{item}', itemShort),
    badgeLabel: act.badgeLabel,
    beatCallout: act.callout,
    beatIndex,
    primaryColor: palette.primaryColor,
    glowColor: palette.glowColor,
    coreColor: palette.coreColor,
    accentColor: palette.accentColor
  };
}
