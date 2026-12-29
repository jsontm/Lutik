import {
  getSmithingCraftDiscipline,
  getSmithingStationMeta,
  type SmithingCraftDiscipline,
  type SmithingStationRole,
  type SmithingStationTier
} from '@lutik/shared';
import type { CharacterPose } from './characterSprites';

export type SmithingSpectacleStage =
  | 'smelt_load'
  | 'smelt_bellows'
  | 'smelt_pour'
  | 'forge_heat'
  | 'forge_hammer'
  | 'armor_shape'
  | 'armor_rivet'
  | 'forge_quench'
  | 'forge_grind'
  | 'smith_reveal';

export type FoundryWorkstationSlot =
  | 'furnace'
  | 'mold'
  | 'anvil'
  | 'armor_bench'
  | 'quench'
  | 'grindstone'
  | 'bench';

export interface SmithingSpectacleAct {
  stage: SmithingSpectacleStage;
  /** Physical workstation the hero walks over to perform this craft act */
  station: FoundryWorkstationSlot;
  /** Normalized cumulative end point (0..1); final act ends at 1.0 */
  endFrac: number;
  /** Rhythmic cadence in ms between pose beats / audio cues */
  beatMs: number;
  /** Dynamic HUD pill label ({item} is replaced by crafted item name) */
  pillTemplate: string;
  /** Crisp pixel callout floated above the workstation */
  callout: string;
  /** Short badge displayed on the slim HUD pill */
  badgeLabel: string;
}

export interface SmithingDisciplineProfile {
  discipline: SmithingCraftDiscipline;
  styleId: string;
  acts: SmithingSpectacleAct[];
}

export interface SmithingMetalPalette {
  metalId: string;
  /** 4-tone molten/spark gradient [outer, mid, inner, core] */
  moltenColors: [string, string, string, string];
  /** Finished gleaming metal highlight color */
  sheenColor: string;
  /** Rising steam/smoke tint */
  steamColor: string;
  /** Primary pixel callout color */
  accentColor: string;
}

export interface SmithingSpectacleFrame {
  itemId: string | null;
  discipline: SmithingCraftDiscipline;
  styleId: string;
  metalId: string;
  stage: SmithingSpectacleStage;
  station: FoundryWorkstationSlot;
  stationRole: SmithingStationRole;
  stationTier: SmithingStationTier;
  isIndoorFoundry: boolean;
  totalProgress: number;
  stageProgress: number;
  pose: CharacterPose;
  /** Target workstation position relative to station tile (node.x, node.y) in tiles */
  stationOffsetX: number;
  stationOffsetY: number;
  /** Which horizontal direction the smith faces when working at this sub-station */
  facingLeft: boolean;
  pillText: string;
  badgeLabel: string;
  beatCallout: string;
  beatIndex: number;
  moltenColors: [string, string, string, string];
  sheenColor: string;
  steamColor: string;
  accentColor: string;
}

const DEFAULT_SMITH_SPECTACLE_MS = 11200;

/** Calm, natural blacksmith walking pace (tiles/sec) between foundry workstations. */
export const SMITHING_WALK_SPEED_OUTDOOR = 1.85;
export const SMITHING_WALK_SPEED_INDOOR = 2.2;

/**
 * Maps each foundry workstation ('furnace' | 'mold' | 'anvil' | 'armor_bench' | 'quench' | 'grindstone' | 'bench')
 * to exact 1:1 pixel-aligned tile-space stand positions & facing directions derived from `getForgeStationAnchors`.
 * Every tool tip (shovel, bellows, crucible spout, hammer head, chasing hammer, blade edge, quench tongs)
 * lands dead-center on its physical sub-prop across all 5 forge themes!
 */
export function getFoundryWorkstationOffset(
  station: FoundryWorkstationSlot,
  nodeId?: string | null,
  tierId?: string | null
): { x: number; y: number; facingLeft: boolean } {
  const meta = getSmithingStationMeta(nodeId, tierId);

  if (meta.isIndoor) {
    // Indoor Grand Master Foundry (Orin's Grand Smithy & Guild Master Foundry):
    // Furnace (-1.77t) | Mold Table (-1.09t) | Horned Anvil (+0.31t) | Armor Bench (+1.16t) | Grindstone (+2.26t) | Front-East Quench Barrel (+2.42t, groundDy +0.72t)
    switch (station) {
      case 'furnace':
        return { x: -2.42, y: 0.12, facingLeft: false };
      case 'mold':
        return { x: -1.71, y: 0.08, facingLeft: false };
      case 'anvil':
        return { x: -0.29, y: 0.08, facingLeft: false };
      case 'armor_bench':
        return { x: 0.62, y: 0.1, facingLeft: false };
      case 'grindstone':
        return { x: 1.64, y: 0.06, facingLeft: false };
      case 'quench':
        return { x: 1.84, y: 0.76, facingLeft: false };
      case 'bench':
        return { x: 0.04, y: 0.24, facingLeft: false };
    }
  }

  if (meta.role === 'smelter') {
    // Outdoor Ironpeak Blast Smelter Courtyard (64x48 smelter + East Quench Barrel):
    // Blast Furnace Mouth (-0.09t) -> Cast-Iron Mold Table (+0.59t) -> East Oak Quench Barrel (+1.44t)
    switch (station) {
      case 'furnace':
        return { x: -0.74, y: 0.12, facingLeft: false };
      case 'mold':
        return { x: -0.03, y: 0.08, facingLeft: false };
      case 'quench':
        return { x: 0.86, y: 0.12, facingLeft: false };
      case 'bench':
        return { x: 0.2, y: 0.22, facingLeft: false };
      case 'anvil':
        return { x: -0.03, y: 0.1, facingLeft: false };
      case 'armor_bench':
        return { x: -0.03, y: 0.12, facingLeft: false };
      case 'grindstone':
        return { x: 0.86, y: 0.12, facingLeft: false };
    }
  }

  // Tier 2 Outdoor Quarry Forge & Anvil (Starfall Quarry & Ironpeak Quarry Forge):
  // West Quench Barrel (-1.56t) | Cast-Iron Ingot Mold Bench (-0.96t) | Center Furnace (-0.31t) & Horned Anvil (+0.31t)
  // | Compact Armor Riveting Stake (+0.96t) | East Sandstone Grindstone (+1.56t)
  // Using facingLeft = true for Mold Bench & West Quench Barrel keeps hero solidly ON the stone quarry pad!
  switch (station) {
    case 'furnace':
      return { x: -0.94, y: 0.14, facingLeft: false };
    case 'mold':
      return { x: -0.34, y: 0.1, facingLeft: true };
    case 'anvil':
      return { x: -0.29, y: 0.08, facingLeft: false };
    case 'armor_bench':
      return { x: 0.42, y: 0.1, facingLeft: false };
    case 'grindstone':
      return { x: 0.94, y: 0.1, facingLeft: false };
    case 'quench':
      return { x: -0.98, y: 0.12, facingLeft: true };
    case 'bench':
      return { x: 0.02, y: 0.22, facingLeft: false };
  }
}

/**
 * Resolves realistic metal-accurate molten & sheen palettes based on the crafted item.
 */
export function resolveMetalPalette(itemId?: string | null, label?: string | null): SmithingMetalPalette {
  const probe = `${itemId ?? ''} ${label ?? ''}`.toLowerCase();
  if (/(obsidian|caldera)/.test(probe)) {
    return {
      metalId: 'obsidian',
      moltenColors: ['#9f1239', '#f43f5e', '#fb923c', '#fef08a'],
      sheenColor: '#f43f5e',
      steamColor: '#fecdd3',
      accentColor: '#fb7185'
    };
  }
  if (/(magma|sunsteel|cinder)/.test(probe)) {
    return {
      metalId: 'sunsteel',
      moltenColors: ['#b91c1c', '#f97316', '#facc15', '#ffffff'],
      sheenColor: '#fb923c',
      steamColor: '#fed7aa',
      accentColor: '#fde047'
    };
  }
  if (/(starlight|grimoire|tome|scroll|charm)/.test(probe)) {
    return {
      metalId: 'starlight',
      moltenColors: ['#6d28d9', '#a855f7', '#e9d5ff', '#ffffff'],
      sheenColor: '#c084fc',
      steamColor: '#f3e8ff',
      accentColor: '#d8b4fe'
    };
  }
  if (/(mithril|glacial|frostguard)/.test(probe)) {
    return {
      metalId: 'mithril',
      moltenColors: ['#0284c7', '#38bdf8', '#bae6fd', '#ffffff'],
      sheenColor: '#38bdf8',
      steamColor: '#e0f2fe',
      accentColor: '#7dd3fc'
    };
  }
  if (/(bronze|copper|whetstone)/.test(probe)) {
    return {
      metalId: 'bronze',
      moltenColors: ['#b45309', '#f59e0b', '#fcd34d', '#fef9c3'],
      sheenColor: '#e08245',
      steamColor: '#fef3c7',
      accentColor: '#fbbf24'
    };
  }
  return {
    metalId: 'iron',
    moltenColors: ['#dc2626', '#f97316', '#facc15', '#ffffff'],
    sheenColor: '#cbd5e1',
    steamColor: '#f1f5f9',
    accentColor: '#fde047'
  };
}

/**
 * 5 Distinct Real-Life Blacksmithing Choreographies (~8s–12s):
 *   1. Smelting Ores -> Bars: Load Ore & Coal -> Pump Great Bellows -> Pour Molten Crucible into Ingot Mold -> Quench Steam -> Present Ingot!
 *   2. Forging Blades & Tools: Heat Billet -> Heavy Hammer Draw-Out on Horned Anvil -> Quench Temper -> Grindstone Edge Honing -> Reveal Blade!
 *   3. Forging Plate Armor & Helms: Heat Metal Plates -> Dish & Curve on Anvil Horn -> Planish & Drive Rivets on Armor Mandrel -> Oil Quench -> Reveal Armor!
 *   4. Bows, Staves, Quivers & Tomes: Heat Metal Fittings -> Forge Trim on Anvil -> Inlay Runes & Fit Limbs on Craft Bench -> Polish -> Reveal!
 *   5. Whetstones, Charms & Stones: Heat Core -> Stamp Facets on Anvil -> Bevel on Grindstone -> Seal in Quench Bath -> Reveal!
 */
export const SMITHING_DISCIPLINE_PROFILES: Record<SmithingCraftDiscipline, SmithingDisciplineProfile> = {
  smelt: {
    discipline: 'smelt',
    styleId: 'blast_smelt_ingot',
    acts: [
      {
        stage: 'smelt_load',
        station: 'furnace',
        endFrac: 0.2,
        beatMs: 320,
        pillTemplate: 'Loading ore & coal for {item}',
        callout: 'LOAD ORE!',
        badgeLabel: 'Furnace'
      },
      {
        stage: 'smelt_bellows',
        station: 'furnace',
        endFrac: 0.45,
        beatMs: 280,
        pillTemplate: 'Pumping forge bellows for {item}!',
        callout: 'STOKED!',
        badgeLabel: 'Bellows'
      },
      {
        stage: 'smelt_pour',
        station: 'mold',
        endFrac: 0.69,
        beatMs: 360,
        pillTemplate: 'Pouring molten {item} into mold!',
        callout: 'MOLTEN POUR!',
        badgeLabel: 'Mold'
      },
      {
        stage: 'forge_quench',
        station: 'quench',
        endFrac: 0.87,
        beatMs: 9999,
        pillTemplate: 'Quenching glowing {item}!',
        callout: 'TSSSSS!',
        badgeLabel: 'Quench'
      },
      {
        stage: 'smith_reveal',
        station: 'bench',
        endFrac: 1.0,
        beatMs: 9999,
        pillTemplate: 'Inspecting {item}!',
        callout: 'INGOT CAST!',
        badgeLabel: 'Finish'
      }
    ]
  },

  blade: {
    discipline: 'blade',
    styleId: 'forge_blade_weapon',
    acts: [
      {
        stage: 'forge_heat',
        station: 'furnace',
        endFrac: 0.21,
        beatMs: 290,
        pillTemplate: 'Heating steel billet for {item}',
        callout: 'WHITE HOT!',
        badgeLabel: 'Hearth'
      },
      {
        stage: 'forge_hammer',
        station: 'anvil',
        endFrac: 0.5,
        beatMs: 310,
        pillTemplate: 'Drawing out {item} on anvil!',
        callout: 'CLANG!',
        badgeLabel: 'Anvil'
      },
      {
        stage: 'forge_quench',
        station: 'quench',
        endFrac: 0.67,
        beatMs: 9999,
        pillTemplate: 'Quench-tempering {item}!',
        callout: 'TEMPERED!',
        badgeLabel: 'Quench'
      },
      {
        stage: 'forge_grind',
        station: 'grindstone',
        endFrac: 0.88,
        beatMs: 210,
        pillTemplate: 'Honing razor edge on {item}!',
        callout: 'KEEN EDGE!',
        badgeLabel: 'Grind'
      },
      {
        stage: 'smith_reveal',
        station: 'bench',
        endFrac: 1.0,
        beatMs: 9999,
        pillTemplate: 'Presenting {item}!',
        callout: 'BLADE FORGED!',
        badgeLabel: 'Masterwork'
      }
    ]
  },

  armor: {
    discipline: 'armor',
    styleId: 'forge_plate_armor',
    acts: [
      {
        stage: 'forge_heat',
        station: 'furnace',
        endFrac: 0.19,
        beatMs: 290,
        pillTemplate: 'Heating armor plates for {item}',
        callout: 'HEAT PLATE!',
        badgeLabel: 'Hearth'
      },
      {
        stage: 'armor_shape',
        station: 'anvil',
        endFrac: 0.44,
        beatMs: 320,
        pillTemplate: 'Curving {item} on anvil horn!',
        callout: 'SHAPE!',
        badgeLabel: 'Anvil Horn'
      },
      {
        stage: 'armor_rivet',
        station: 'armor_bench',
        endFrac: 0.72,
        beatMs: 220,
        pillTemplate: 'Planishing & riveting {item}!',
        callout: 'RIVET!',
        badgeLabel: 'Armor Bench'
      },
      {
        stage: 'forge_quench',
        station: 'quench',
        endFrac: 0.88,
        beatMs: 9999,
        pillTemplate: 'Oil-quenching {item}!',
        callout: 'HARDENED!',
        badgeLabel: 'Quench'
      },
      {
        stage: 'smith_reveal',
        station: 'bench',
        endFrac: 1.0,
        beatMs: 9999,
        pillTemplate: 'Presenting {item}!',
        callout: 'AEGIS FORGED!',
        badgeLabel: 'Masterwork'
      }
    ]
  },

  bow_staff: {
    discipline: 'bow_staff',
    styleId: 'craft_bow_arcane_staff',
    acts: [
      {
        stage: 'forge_heat',
        station: 'furnace',
        endFrac: 0.2,
        beatMs: 290,
        pillTemplate: 'Heating metal fittings for {item}',
        callout: 'HEAT TRIM!',
        badgeLabel: 'Hearth'
      },
      {
        stage: 'forge_hammer',
        station: 'anvil',
        endFrac: 0.44,
        beatMs: 300,
        pillTemplate: 'Shaping filigree bands for {item}!',
        callout: 'SHAPE TRIM!',
        badgeLabel: 'Anvil'
      },
      {
        stage: 'armor_rivet',
        station: 'armor_bench',
        endFrac: 0.7,
        beatMs: 230,
        pillTemplate: 'Mounting & inlaying {item}!',
        callout: 'INLAY!',
        badgeLabel: 'Craft Bench'
      },
      {
        stage: 'forge_grind',
        station: 'grindstone',
        endFrac: 0.88,
        beatMs: 220,
        pillTemplate: 'Polishing & balancing {item}!',
        callout: 'BALANCED!',
        badgeLabel: 'Polish'
      },
      {
        stage: 'smith_reveal',
        station: 'bench',
        endFrac: 1.0,
        beatMs: 9999,
        pillTemplate: 'Presenting {item}!',
        callout: 'MASTERWORK!',
        badgeLabel: 'Finish'
      }
    ]
  },

  utility: {
    discipline: 'utility',
    styleId: 'craft_charm_whetstone',
    acts: [
      {
        stage: 'forge_heat',
        station: 'furnace',
        endFrac: 0.21,
        beatMs: 290,
        pillTemplate: 'Heating core for {item}',
        callout: 'TEMPER!',
        badgeLabel: 'Hearth'
      },
      {
        stage: 'forge_hammer',
        station: 'anvil',
        endFrac: 0.48,
        beatMs: 300,
        pillTemplate: 'Stamping facets on {item}!',
        callout: 'STAMP!',
        badgeLabel: 'Anvil'
      },
      {
        stage: 'forge_grind',
        station: 'grindstone',
        endFrac: 0.73,
        beatMs: 215,
        pillTemplate: 'Beveling fine edges of {item}!',
        callout: 'POLISH!',
        badgeLabel: 'Grind'
      },
      {
        stage: 'forge_quench',
        station: 'quench',
        endFrac: 0.88,
        beatMs: 9999,
        pillTemplate: 'Sealing {item} in quench bath!',
        callout: 'SEALED!',
        badgeLabel: 'Quench'
      },
      {
        stage: 'smith_reveal',
        station: 'bench',
        endFrac: 1.0,
        beatMs: 9999,
        pillTemplate: 'Presenting {item}!',
        callout: 'CRAFTED!',
        badgeLabel: 'Finish'
      }
    ]
  }
};

export function getSmithingDisciplineProfile(
  itemId?: string | null,
  label?: string | null
): SmithingDisciplineProfile {
  const isSmeltLabel = Boolean(label && /^Smelting\b/i.test(label));
  const discipline = getSmithingCraftDiscipline(itemId ?? label ?? '', isSmeltLabel ? 'smelt' : undefined);
  return SMITHING_DISCIPLINE_PROFILES[discipline];
}

function resolveSmithStagePose(stage: SmithingSpectacleStage, beatIdx: number): CharacterPose {
  const even = beatIdx % 2 === 0;
  switch (stage) {
    case 'smelt_load':
      return even ? 'skill_smith_load_a' : 'skill_smith_load_b';
    case 'smelt_bellows':
    case 'forge_heat':
      return even ? 'skill_smith_bellows_a' : 'skill_smith_bellows_b';
    case 'smelt_pour':
      return even ? 'skill_smith_pour_a' : 'skill_smith_pour_b';
    case 'forge_hammer':
    case 'armor_shape':
      return even ? 'skill_smith_raise' : 'skill_smith_strike';
    case 'armor_rivet':
      return even ? 'skill_smith_rivet_a' : 'skill_smith_rivet_b';
    case 'forge_quench':
      return even ? 'skill_smith_quench_a' : 'skill_smith_quench_b';
    case 'forge_grind':
      return even ? 'skill_smith_grind_a' : 'skill_smith_grind_b';
    case 'smith_reveal':
      return 'skill_smith_reveal';
  }
}

/**
 * Pure Per-Discipline & Multi-Station Smithing Spectacle Resolver!
 * Computes exact foundry workstation coordinates, pose, metal-accurate glow/spark palette, and dynamic HUD text.
 */
export function resolveSmithingSpectacle(
  nowMs: number,
  startedAt: number | undefined,
  untilMs: number | undefined,
  itemLabel?: string | null,
  itemId?: string | null,
  nodeId?: string | null,
  tierId?: string | null
): SmithingSpectacleFrame {
  const cleanItem = (itemLabel ?? '')
    .replace(/^(Smelting|Forging)\s+/i, '')
    .replace(/^\d+×\s*/i, '')
    .trim();
  const itemShort = cleanItem || 'Masterwork';
  const profile = getSmithingDisciplineProfile(itemId, itemLabel);
  const metal = resolveMetalPalette(itemId, itemLabel);
  const stationMeta = getSmithingStationMeta(nodeId, tierId);

  const duration =
    typeof startedAt === 'number' && typeof untilMs === 'number' && untilMs > startedAt
      ? untilMs - startedAt
      : DEFAULT_SMITH_SPECTACLE_MS;
  const elapsed =
    typeof startedAt === 'number'
      ? Math.max(0, nowMs - startedAt)
      : typeof untilMs === 'number'
        ? Math.max(0, duration - Math.max(0, untilMs - nowMs))
        : 0;
  const totalProgress = Math.max(0, Math.min(1, elapsed / Math.max(1, duration)));

  let actIdx = profile.acts.length - 1;
  let prevEnd = 0;
  for (let i = 0; i < profile.acts.length; i++) {
    if (totalProgress < profile.acts[i].endFrac || i === profile.acts.length - 1) {
      actIdx = i;
      break;
    }
    prevEnd = profile.acts[i].endFrac;
  }

  const act = profile.acts[actIdx];
  const span = Math.max(0.001, act.endFrac - prevEnd);
  const stageProgress = Math.max(0, Math.min(1, (totalProgress - prevEnd) / span));
  const workPos = getFoundryWorkstationOffset(act.station, nodeId, tierId);

  const actElapsedMs = Math.max(0, elapsed - duration * prevEnd);
  const beatIndex = act.beatMs < 5000 ? Math.floor(actElapsedMs / act.beatMs) : -1;
  const pose = resolveSmithStagePose(act.stage, Math.max(0, beatIndex));

  return {
    itemId: itemId ?? null,
    discipline: profile.discipline,
    styleId: profile.styleId,
    metalId: metal.metalId,
    stage: act.stage,
    station: act.station,
    stationRole: stationMeta.role,
    stationTier: stationMeta.tier,
    isIndoorFoundry: stationMeta.isIndoor,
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
    moltenColors: metal.moltenColors,
    sheenColor: metal.sheenColor,
    steamColor: metal.steamColor,
    accentColor: metal.accentColor
  };
}
