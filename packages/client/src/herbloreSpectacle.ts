import type { CharacterPose } from './characterSprites';

export type HerbloreSpectacleStage =
  | 'herb_grind'
  | 'cauldron_infuse'
  | 'cauldron_stir'
  | 'vial_bottle'
  | 'brew_reveal';

export type CauldronWorkstationSlot = 'mortar' | 'cauldron' | 'vial_rack' | 'front';

export interface HerbloreBrewPalette {
  paletteId: string;
  /** Primary bubbling liquid color inside the cauldron & bottled flask */
  brewColor: string;
  /** Luminous highlight / foam color */
  brewHi: string;
  /** Crushed herb pigment shown in the stone mortar & drop dust */
  herbColor: string;
  /** Rising steam / vapor tint */
  steamColor: string;
  /** Crisp callout accent color */
  accentColor: string;
}

export interface HerbloreSpectacleAct {
  stage: HerbloreSpectacleStage;
  station: CauldronWorkstationSlot;
  endFrac: number;
  beatMs: number;
  pillTemplate: string;
  callout: string;
  badgeLabel: string;
}

export interface HerbloreSpectacleFrame {
  itemId: string | null;
  paletteId: string;
  stage: HerbloreSpectacleStage;
  station: CauldronWorkstationSlot;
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
  brewColor: string;
  brewHi: string;
  herbColor: string;
  steamColor: string;
  accentColor: string;
}

const DEFAULT_HERBLORE_SPECTACLE_MS = 9200;

/** Calm, unhurried apothecary walking pace (tiles/sec) between Mortar, Cauldron, and Vial Rack. */
export const HERBLORE_WALK_SPEED = 1.5;

export interface CauldronStirGeometry {
  /** Ladle bowl tip submerged inside the open cauldron liquid mouth */
  tipX: number;
  tipY: number;
  /** Animated gripping hand position smoothly orbiting the upper oak ladle handle */
  gripX: number;
  gripY: number;
  /** Upper wooden handle butt extending just above the hero's gripping hand */
  handleTopX: number;
  handleTopY: number;
  /** Current continuous elliptical swirl phase (radians) */
  stirAngle: number;
}

/**
 * Computes exact pixel-locked geometry for the oak stirring ladle plunging OVER the cauldron rim
 * and swirling continuously inside the open bubbling potion surface `(rimX, rimY)`.
 */
export function computeCauldronStirGeometry(
  rimX: number,
  rimY: number,
  handX: number,
  handY: number,
  ts: number,
  nowMs: number
): CauldronStirGeometry {
  const stirAngle = nowMs / 210;
  // Elliptical swirl track strictly inside the open cauldron mouth (7px liquid radius at 32px tile)
  const swirlRx = ts * 0.14;
  const swirlRy = ts * 0.042;
  const tipX = rimX + Math.cos(stirAngle) * swirlRx;
  const tipY = rimY + Math.sin(stirAngle) * swirlRy;

  // Keep the gripping hand locked cleanly to the hero's wrist above the rim while orbiting gently in sync!
  const orbitX = Math.cos(stirAngle) * ts * 0.045;
  const orbitY = Math.sin(stirAngle) * ts * 0.022;
  const gripX = handX + orbitX;
  const gripY = Math.min(rimY - ts * 0.09, handY) + orbitY;

  const dx = gripX - tipX;
  const dy = gripY - tipY;
  const len = Math.max(1, Math.hypot(dx, dy));
  const topExt = ts * 0.14;
  const handleTopX = gripX + (dx / len) * topExt;
  const handleTopY = gripY + (dy / len) * topExt;

  return { tipX, tipY, gripX, gripY, handleTopX, handleTopY, stirAngle };
}

/**
 * Exact 1:1 pixel-aligned stand positions around the 3-workstation Alchemy Cauldron layout
 * (West Stone Mortar at -0.88t | Center Bubbling Cauldron at 0.0t | East Glass Vial Rack at +0.88t).
 */
export function getCauldronWorkstationOffset(
  station: CauldronWorkstationSlot
): { x: number; y: number; facingLeft: boolean } {
  switch (station) {
    case 'mortar':
      // Stand just right of the West Mortar pedestal facing left so pestle lands directly in the mortar bowl!
      return { x: -0.34, y: 0.1, facingLeft: true };
    case 'cauldron':
      // Stand flush left of the bubbling iron cauldron facing right so herb drops & swirling ladle reach cleanly over the rim!
      return { x: -0.56, y: 0.1, facingLeft: false };
    case 'vial_rack':
      // Stand flush left of the East Vial Rack facing right so funnel & ladle fill the center glass flask!
      return { x: 0.34, y: 0.1, facingLeft: false };
    case 'front':
      return { x: 0.0, y: 0.22, facingLeft: false };
  }
}

/**
 * Maps every potion / elixir / draught recipe to its unmistakable authentic liquid & herb pigment palette!
 */
export function resolveHerblorePalette(itemId?: string | null, label?: string | null): HerbloreBrewPalette {
  const probe = `${itemId ?? ''} ${label ?? ''}`.toLowerCase();
  if (/(health|crimson|caldera)/.test(probe)) {
    return {
      paletteId: 'crimson_vitality',
      brewColor: '#ef4444',
      brewHi: '#fca5a5',
      herbColor: '#fb923c',
      steamColor: '#fecaca',
      accentColor: '#f87171'
    };
  }
  if (/(mana|sapphire|azure|astral|arcana|scholar)/.test(probe)) {
    return {
      paletteId: 'azure_arcana',
      brewColor: '#38bdf8',
      brewHi: '#bae6fd',
      herbColor: '#7dd3fc',
      steamColor: '#e0f2fe',
      accentColor: '#7dd3fc'
    };
  }
  if (/(frost|cleanse|purity)/.test(probe)) {
    return {
      paletteId: 'glacial_purity',
      brewColor: '#22d3ee',
      brewHi: '#cffafe',
      herbColor: '#a5f3fc',
      steamColor: '#ecfeff',
      accentColor: '#67e8f9'
    };
  }
  if (/(might|swift|saffron)/.test(probe)) {
    return {
      paletteId: 'amber_vigor',
      brewColor: '#f59e0b',
      brewHi: '#fef08a',
      herbColor: '#86efac',
      steamColor: '#fef3c7',
      accentColor: '#fbbf24'
    };
  }
  if (/(ironbark|venom)/.test(probe)) {
    return {
      paletteId: 'emerald_ward',
      brewColor: '#10b981',
      brewHi: '#a7f3d0',
      herbColor: '#4ade80',
      steamColor: '#d1fae5',
      accentColor: '#34d399'
    };
  }
  return {
    paletteId: 'emerald_tonic',
    brewColor: '#22c55e',
    brewHi: '#bbf7d0',
    herbColor: '#86efac',
    steamColor: '#dcfce7',
    accentColor: '#4ade80'
  };
}

export const HERBLORE_SPECTACLE_ACTS: HerbloreSpectacleAct[] = [
  {
    stage: 'herb_grind',
    station: 'mortar',
    endFrac: 0.24,
    beatMs: 280,
    pillTemplate: 'Grinding fresh herbs for {item}',
    callout: 'CRUSH!',
    badgeLabel: 'Mortar'
  },
  {
    stage: 'cauldron_infuse',
    station: 'cauldron',
    endFrac: 0.41,
    beatMs: 420,
    pillTemplate: 'Infusing crushed herbs for {item}!',
    callout: 'INFUSE!',
    badgeLabel: 'Infuse'
  },
  {
    stage: 'cauldron_stir',
    station: 'cauldron',
    endFrac: 0.7,
    beatMs: 360,
    pillTemplate: 'Simmering & stirring {item}!',
    callout: 'SIMMER!',
    badgeLabel: 'Cauldron'
  },
  {
    stage: 'vial_bottle',
    station: 'vial_rack',
    endFrac: 0.89,
    beatMs: 420,
    pillTemplate: 'Bottling {item} into crystal flask!',
    callout: 'BOTTLED!',
    badgeLabel: 'Vials'
  },
  {
    stage: 'brew_reveal',
    station: 'front',
    endFrac: 1.0,
    beatMs: 9999,
    pillTemplate: '{item} brewed!',
    callout: 'BREWED!',
    badgeLabel: 'Ready'
  }
];

function resolveHerbloreStagePose(stage: HerbloreSpectacleStage, beatIndex: number): CharacterPose {
  const even = beatIndex % 2 === 0;
  switch (stage) {
    case 'herb_grind':
      return even ? 'skill_brew_grind_a' : 'skill_brew_grind_b';
    case 'cauldron_infuse':
      return 'skill_brew_infuse';
    case 'cauldron_stir':
      return even ? 'skill_brew_stir_a' : 'skill_brew_stir_b';
    case 'vial_bottle':
      return 'skill_brew_bottle';
    case 'brew_reveal':
      return 'skill_brew_reveal';
  }
}

/**
 * Pure 5-Stage Multi-Station Herblore Alchemy Spectacle Resolver!
 * Mortar Grind -> Cauldron Herb Infusion -> Bubbling Cauldron Stir -> Glass Vial Bottling -> Potion Reveal!
 */
export function resolveHerbloreSpectacle(
  nowMs: number,
  startedAt: number | undefined,
  untilMs: number | undefined,
  itemLabel?: string | null,
  itemId?: string | null
): HerbloreSpectacleFrame {
  const cleanItem = (itemLabel ?? '')
    .replace(/^Brewing\s+/i, '')
    .replace(/^\d+×\s*/i, '')
    .trim();
  const itemShort = cleanItem || 'Elixir';
  const palette = resolveHerblorePalette(itemId, itemLabel);

  const duration =
    typeof startedAt === 'number' && typeof untilMs === 'number' && untilMs > startedAt
      ? untilMs - startedAt
      : DEFAULT_HERBLORE_SPECTACLE_MS;
  const elapsed =
    typeof startedAt === 'number'
      ? Math.max(0, nowMs - startedAt)
      : typeof untilMs === 'number'
        ? Math.max(0, duration - Math.max(0, untilMs - nowMs))
        : 0;
  const totalProgress = Math.max(0, Math.min(1, elapsed / Math.max(1, duration)));

  let actIdx = HERBLORE_SPECTACLE_ACTS.length - 1;
  let prevEnd = 0;
  for (let i = 0; i < HERBLORE_SPECTACLE_ACTS.length; i++) {
    if (totalProgress < HERBLORE_SPECTACLE_ACTS[i].endFrac || i === HERBLORE_SPECTACLE_ACTS.length - 1) {
      actIdx = i;
      break;
    }
    prevEnd = HERBLORE_SPECTACLE_ACTS[i].endFrac;
  }

  const act = HERBLORE_SPECTACLE_ACTS[actIdx];
  const span = Math.max(0.001, act.endFrac - prevEnd);
  const stageProgress = Math.max(0, Math.min(1, (totalProgress - prevEnd) / span));
  const workPos = getCauldronWorkstationOffset(act.station);

  const actElapsedMs = Math.max(0, elapsed - duration * prevEnd);
  const beatIndex = act.beatMs < 5000 ? Math.floor(actElapsedMs / act.beatMs) : -1;
  const pose = resolveHerbloreStagePose(act.stage, Math.max(0, beatIndex));

  return {
    itemId: itemId ?? null,
    paletteId: palette.paletteId,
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
    brewColor: palette.brewColor,
    brewHi: palette.brewHi,
    herbColor: palette.herbColor,
    steamColor: palette.steamColor,
    accentColor: palette.accentColor
  };
}
