import type {
  EliteAffixId,
  TelegraphZone,
  TileType,
  TrialModifierId,
  ZoneMapData
} from './types.js';

export const TRIAL_MIN_LEVEL = 20;

export interface TrialModifierDef {
  id: TrialModifierId;
  name: string;
  desc: string;
  color: string;
  hpMult: number;
  atkMult: number;
  affix?: EliteAffixId;
}

export const TRIAL_MODIFIERS: Record<TrialModifierId, TrialModifierDef> = {
  frenzied: {
    id: 'frenzied',
    name: 'Frenzied',
    desc: 'Arena foes strike and advance with ferocious haste.',
    color: '#fb923c',
    hpMult: 1.0,
    atkMult: 1.12,
    affix: 'haste'
  },
  frostborn: {
    id: 'frostborn',
    name: 'Frostborn',
    desc: 'Hardened glacial shells grant foes extra durability and arcane shields.',
    color: '#38bdf8',
    hpMult: 1.18,
    atkMult: 1.05,
    affix: 'shielded'
  },
  arcane_surge: {
    id: 'arcane_surge',
    name: 'Arcane Surge',
    desc: 'Champions rain telegraphed mortar barrages across the colosseum.',
    color: '#c084fc',
    hpMult: 1.08,
    atkMult: 1.15,
    affix: 'mortar'
  },
  vampiric: {
    id: 'vampiric',
    name: 'Bloodthirsty',
    desc: 'Enemies siphon vitality when their strikes connect.',
    color: '#f43f5e',
    hpMult: 1.12,
    atkMult: 1.1,
    affix: 'vampiric'
  },
  colossal: {
    id: 'colossal',
    name: 'Colossal Might',
    desc: 'Heavier, deadlier gladiators that drop extra Arena gold & loot.',
    color: '#facc15',
    hpMult: 1.26,
    atkMult: 1.18,
    affix: 'molten'
  }
};

export const TRIAL_MODIFIER_LIST: TrialModifierDef[] = [
  TRIAL_MODIFIERS.frenzied,
  TRIAL_MODIFIERS.frostborn,
  TRIAL_MODIFIERS.arcane_surge,
  TRIAL_MODIFIERS.vampiric,
  TRIAL_MODIFIERS.colossal
];

export const TRIAL_WAVE_TIME_LIMIT_MS = 90_000;
export const TRIAL_INTERMISSION_MS = 3_500;
export const TRIAL_SKIN_UNLOCK_WAVE = 5;
export const TRIAL_MOUNT_UNLOCK_WAVE = 10;
export const TRIAL_GLACIER_MILESTONE_WAVE = 15;
export const TRIAL_INFERNAL_MILESTONE_WAVE = 20;

export const TRIAL_SHOP_STOCK: Array<{ templateId: string; tokenCost: number; note: string }> = [
  { templateId: 'frostguard_cuirass', tokenCost: 18, note: 'Lv.84 Epic Frostguard Chestplate (Set Piece)' },
  { templateId: 'sunsteel_grimoire', tokenCost: 14, note: 'Lv.74 Rare Wizard Offhand Grimoire' },
  { templateId: 'sunsteel_quiver', tokenCost: 14, note: 'Lv.74 Rare Bowman Offhand Quiver' },
  { templateId: 'obsidian_wrath_rune', tokenCost: 20, note: 'Mythic Runecrafting Imbue (+14 ATK/MAG, +7% Crit)' },
  { templateId: 'subclass_respec_scroll', tokenCost: 22, note: 'Tome of Reawakening — Change 2nd Job' },
  { templateId: 'scroll_10_legend', tokenCost: 12, note: '10% Masterwork Scroll (+6 ATK/MAG)' },
  { templateId: 'safe_charm', tokenCost: 8, note: 'Protects gear from Forge/Dark Scroll destruction' },
  { templateId: 'starlight_stone', tokenCost: 5, note: 'Forge upgrade catalyst (+1 to +10)' }
];

export interface TrialWaveSpawnSpec {
  templateId: string;
  x: number;
  y: number;
  isElite?: boolean;
  isBoss?: boolean;
  affixes?: EliteAffixId[];
  hpScale: number;
  atkScale: number;
}

export interface TrialWaveConfig {
  wave: number;
  isBossWave: boolean;
  modifier: TrialModifierDef | null;
  spawns: TrialWaveSpawnSpec[];
  rewardGold: number;
  rewardXp: number;
  rewardTokens: number;
}

const ARENA_SPAWN_RING: Array<{ x: number; y: number }> = [
  { x: 5, y: 4 },
  { x: 16, y: 4 },
  { x: 11, y: 3 },
  { x: 4, y: 9 },
  { x: 17, y: 9 },
  { x: 5, y: 13 },
  { x: 16, y: 13 },
  { x: 11, y: 14 }
];

export function buildTrialArenaMap(instanceId: string): ZoneMapData {
  const width = 22;
  const height = 18;
  const tiles: TileType[][] = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => 'floor_sanctum' as TileType)
  );

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (x === 0 || y === 0 || x === width - 1 || y === height - 1) {
        tiles[y][x] = 'wall';
      } else if (x === 1 || y === 1 || x === width - 2 || y === height - 2) {
        tiles[y][x] = 'stone';
      }
    }
  }

  // Symmetrical tactical colosseum pillars for line-of-sight & telegraph kiting
  const pillars: Array<[number, number]> = [
    [6, 5],
    [15, 5],
    [6, 12],
    [15, 12]
  ];
  for (const [px, py] of pillars) {
    tiles[py][px] = 'wall';
  }

  // Center stone ring & southern entrance lane
  for (let x = 9; x <= 12; x++) {
    tiles[8][x] = 'stone';
    tiles[9][x] = 'stone';
  }
  for (let y = 10; y <= 15; y++) {
    tiles[y][10] = 'path';
    tiles[y][11] = 'path';
  }

  return {
    id: instanceId,
    name: 'Endless Trial Arena',
    subtitle: 'Gladiatorial Wave Challenge • Escalating Modifiers',
    width,
    height,
    isSafeZone: false,
    isInstance: true,
    spawnX: 11,
    spawnY: 12,
    tiles,
    portals: [
      {
        id: 'portal_trial_exit',
        x: 11,
        y: 16,
        label: 'Leave Trial Arena',
        targetZoneId: 'valenhold',
        targetX: 14,
        targetY: 5
      }
    ],
    npcs: []
  };
}

export function getTrialWaveConfig(wave: number): TrialWaveConfig {
  const safeWave = Math.max(1, Math.floor(wave));
  const isBossWave = safeWave % 3 === 0;
  const modifier =
    safeWave >= 2
      ? TRIAL_MODIFIER_LIST[(safeWave - 2) % TRIAL_MODIFIER_LIST.length]
      : null;

  const modHp = modifier?.hpMult ?? 1;
  const modAtk = modifier?.atkMult ?? 1;
  const tierFactor = 1 + (safeWave - 1) * 0.14;
  const baseHpScale = Number((0.78 * tierFactor * modHp).toFixed(2));
  const baseAtkScale = Number((0.82 * (1 + (safeWave - 1) * 0.1) * modAtk).toFixed(2));

  const spawns: TrialWaveSpawnSpec[] = [];

  if (isBossWave) {
    const bossCycle = [
      'crypt_warden_boss',
      'abyssal_archlich_boss',
      'pharaoh_archon_boss',
      'glacier_sovereign_boss',
      'obsidian_overlord_boss',
      'wb_caldera_wyrm'
    ];
    const bossIdx = Math.floor(safeWave / 3 - 1);
    const bossTpl = bossCycle[bossIdx % bossCycle.length] ?? 'crypt_warden_boss';
    const cycleLap = Math.floor(bossIdx / bossCycle.length);
    const bossHpScale = Number((0.68 * (1 + cycleLap * 0.65 + (safeWave % 6) * 0.06) * modHp).toFixed(2));
    const bossAtkScale = Number((0.8 * (1 + cycleLap * 0.35 + (safeWave % 6) * 0.04) * modAtk).toFixed(2));

    spawns.push({
      templateId: bossTpl,
      x: 11,
      y: 5,
      isBoss: true,
      isElite: safeWave >= 6,
      affixes: modifier?.affix ? [modifier.affix] : undefined,
      hpScale: bossHpScale,
      atkScale: bossAtkScale
    });

    const addPool =
      safeWave >= 15
        ? ['caldera_ash_sentinel', 'caldera_pyro_acolyte', 'caldera_infernal_behemoth']
        : safeWave >= 12
          ? ['caldera_magma_hound', 'caldera_ash_sentinel']
          : safeWave >= 9
            ? ['rime_knight', 'glacier_wyrm']
            : safeWave >= 6
              ? ['dune_scorpion', 'sand_djinn']
              : ['crypt_skeleton', 'bone_archer'];
    const addCount = Math.min(4, 2 + Math.floor(safeWave / 6));
    for (let i = 0; i < addCount; i++) {
      const pos = ARENA_SPAWN_RING[i % ARENA_SPAWN_RING.length];
      spawns.push({
        templateId: addPool[i % addPool.length],
        x: pos.x,
        y: pos.y,
        hpScale: Number((baseHpScale * 0.72).toFixed(2)),
        atkScale: Number((baseAtkScale * 0.85).toFixed(2))
      });
    }
  } else {
    const pool =
      safeWave <= 2
        ? ['emerald_slime', 'wild_boar', 'goblin_scout', 'timber_wolf']
        : safeWave <= 5
          ? ['crypt_skeleton', 'bone_archer', 'ember_imp', 'briar_spider']
          : safeWave <= 8
            ? ['iron_golem', 'dune_scorpion', 'sand_djinn', 'mirage_stalker']
            : safeWave <= 11
              ? ['frost_yeti', 'frost_berserker', 'glacier_wyrm', 'rime_knight']
              : safeWave <= 16
                ? ['caldera_magma_hound', 'caldera_ash_sentinel', 'caldera_pyro_acolyte']
                : ['caldera_ash_sentinel', 'caldera_pyro_acolyte', 'caldera_infernal_behemoth'];
    const count = Math.min(8, 3 + Math.floor(safeWave * 0.65));
    for (let i = 0; i < count; i++) {
      const pos = ARENA_SPAWN_RING[i % ARENA_SPAWN_RING.length];
      const isElite = safeWave >= 4 && i === 0;
      spawns.push({
        templateId: pool[(safeWave + i) % pool.length],
        x: pos.x,
        y: pos.y,
        isElite,
        affixes: isElite && modifier?.affix ? [modifier.affix] : undefined,
        hpScale: baseHpScale,
        atkScale: baseAtkScale
      });
    }
  }

  const waveQuad = safeWave * safeWave;
  return {
    wave: safeWave,
    isBossWave,
    modifier,
    spawns,
    rewardGold: Math.round((55 + safeWave * 35 + waveQuad * 3.5) * (isBossWave ? 1.9 : 1)),
    rewardXp: Math.round((80 + safeWave * 55 + waveQuad * 9) * (isBossWave ? 2.0 : 1)),
    rewardTokens: isBossWave ? 3 + Math.floor(safeWave / 6) : 1 + Math.floor(safeWave / 10)
  };
}

function normalizeAngleDiff(delta: number): number {
  let d = delta;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/**
 * Pure geometric hit-test for all boss telegraph shapes:
 * - circle: filled danger circle around (tg.x, tg.y)
 * - ring: safe inner center (< innerRadius), dangerous outer frost/flame band
 * - cone: directional wedge oriented along tg.angle with half-width tg.coneHalfAngle
 * - cross: intersecting horizontal & vertical (or rotated) danger beams through (tg.x, tg.y)
 */
export function isPointInTelegraph(px: number, py: number, tg: TelegraphZone): boolean {
  const dx = px - tg.x;
  const dy = py - tg.y;
  const dist = Math.hypot(dx, dy);
  const shape = tg.shape ?? 'circle';

  if (shape === 'ring') {
    const inner = tg.innerRadius ?? tg.radius * 0.45;
    return dist >= Math.max(0, inner - 0.15) && dist <= tg.radius + 0.3;
  }

  if (shape === 'cone') {
    if (dist > tg.radius + 0.3) return false;
    if (dist < 0.45) return true;
    const baseAngle = tg.angle ?? 0;
    const halfAngle = tg.coneHalfAngle ?? Math.PI / 4;
    const pointAngle = Math.atan2(dy, dx);
    return Math.abs(normalizeAngleDiff(pointAngle - baseAngle)) <= halfAngle;
  }

  if (shape === 'cross') {
    const rot = tg.angle ?? 0;
    const cos = Math.cos(-rot);
    const sin = Math.sin(-rot);
    const lx = dx * cos - dy * sin;
    const ly = dx * sin + dy * cos;
    const halfW = (tg.lineHalfWidth ?? 0.85) + 0.22;
    const armLen = tg.radius + 0.3;
    const onHorizontal = Math.abs(ly) <= halfW && Math.abs(lx) <= armLen;
    const onVertical = Math.abs(lx) <= halfW && Math.abs(ly) <= armLen;
    return onHorizontal || onVertical;
  }

  return dist <= tg.radius + 0.3;
}
