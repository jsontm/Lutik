import type { EliteAffixId, ShrineKind, ShrineState, TileType, ZoneMapData } from './types.js';

export const MAX_RIFT_TIER = 10;

export interface RiftTierConfig {
  tier: number;
  name: string;
  recommendedLevel: number;
  hpScale: number;
  atkScale: number;
  xpScale: number;
  goldScale: number;
  eliteAffixCount: 1 | 2;
  minRewardRarity: 'rare' | 'epic' | 'mythic';
  rewardGold: number;
  rewardXp: number;
  rewardStones: number;
  timeLimitMs: number;
  themeFloor: 'floor_crypt' | 'floor_sanctum' | 'sand' | 'snow' | 'lava_crack';
  bossTemplateId:
    | 'crypt_warden_boss'
    | 'abyssal_archlich_boss'
    | 'pharaoh_archon_boss'
    | 'glacier_sovereign_boss'
    | 'obsidian_overlord_boss';
  mobPool: string[];
}

export const RIFT_TIERS: RiftTierConfig[] = [
  {
    tier: 1,
    name: 'Tier I — Whispering Catacombs',
    recommendedLevel: 3,
    hpScale: 1.0,
    atkScale: 1.0,
    xpScale: 1.35,
    goldScale: 1.4,
    eliteAffixCount: 1,
    minRewardRarity: 'rare',
    rewardGold: 220,
    rewardXp: 360,
    rewardStones: 3,
    timeLimitMs: 10 * 60 * 1000,
    themeFloor: 'floor_crypt',
    bossTemplateId: 'crypt_warden_boss',
    mobPool: ['meadow_skeleton', 'timber_wolf', 'goblin_cutthroat', 'moss_troll', 'briar_spider']
  },
  {
    tier: 2,
    name: 'Tier II — Bonevault Rift',
    recommendedLevel: 5,
    hpScale: 1.35,
    atkScale: 1.2,
    xpScale: 1.7,
    goldScale: 1.8,
    eliteAffixCount: 1,
    minRewardRarity: 'rare',
    rewardGold: 360,
    rewardXp: 580,
    rewardStones: 4,
    timeLimitMs: 10 * 60 * 1000,
    themeFloor: 'floor_crypt',
    bossTemplateId: 'crypt_warden_boss',
    mobPool: ['crypt_skeleton', 'orc_marauder', 'goblin_cutthroat', 'bone_archer']
  },
  {
    tier: 3,
    name: 'Tier III — Ashen Sanctum Rift',
    recommendedLevel: 7,
    hpScale: 1.75,
    atkScale: 1.4,
    xpScale: 2.15,
    goldScale: 2.25,
    eliteAffixCount: 2,
    minRewardRarity: 'epic',
    rewardGold: 560,
    rewardXp: 900,
    rewardStones: 6,
    timeLimitMs: 11 * 60 * 1000,
    themeFloor: 'floor_sanctum',
    bossTemplateId: 'abyssal_archlich_boss',
    mobPool: ['crypt_skeleton', 'orc_marauder', 'dread_knight', 'iron_golem', 'bone_archer']
  },
  {
    tier: 4,
    name: 'Tier IV — Astral Torment Rift',
    recommendedLevel: 9,
    hpScale: 2.25,
    atkScale: 1.65,
    xpScale: 2.75,
    goldScale: 2.8,
    eliteAffixCount: 2,
    minRewardRarity: 'epic',
    rewardGold: 820,
    rewardXp: 1350,
    rewardStones: 8,
    timeLimitMs: 12 * 60 * 1000,
    themeFloor: 'floor_sanctum',
    bossTemplateId: 'abyssal_archlich_boss',
    mobPool: ['dread_knight', 'desert_raider', 'iron_golem', 'crypt_skeleton', 'sand_djinn']
  },
  {
    tier: 5,
    name: 'Tier V — Abyssal Mythic Rift',
    recommendedLevel: 12,
    hpScale: 2.8,
    atkScale: 1.85,
    xpScale: 3.4,
    goldScale: 3.4,
    eliteAffixCount: 2,
    minRewardRarity: 'mythic',
    rewardGold: 1150,
    rewardXp: 2000,
    rewardStones: 10,
    timeLimitMs: 12 * 60 * 1000,
    themeFloor: 'floor_sanctum',
    bossTemplateId: 'abyssal_archlich_boss',
    mobPool: ['dread_knight', 'desert_raider', 'sand_djinn', 'iron_golem', 'bone_archer']
  },
  {
    tier: 6,
    name: 'Tier VI — Sunlit Sands Rift',
    recommendedLevel: 16,
    hpScale: 1.15,
    atkScale: 1.1,
    xpScale: 1.6,
    goldScale: 1.65,
    eliteAffixCount: 2,
    minRewardRarity: 'mythic',
    rewardGold: 1450,
    rewardXp: 2800,
    rewardStones: 12,
    timeLimitMs: 12 * 60 * 1000,
    themeFloor: 'sand',
    bossTemplateId: 'pharaoh_archon_boss',
    mobPool: ['dune_scorpion', 'desert_raider', 'sand_djinn']
  },
  {
    tier: 7,
    name: 'Tier VII — Mirage Obelisk Vault',
    recommendedLevel: 21,
    hpScale: 1.45,
    atkScale: 1.25,
    xpScale: 2.0,
    goldScale: 2.05,
    eliteAffixCount: 2,
    minRewardRarity: 'mythic',
    rewardGold: 1850,
    rewardXp: 3900,
    rewardStones: 14,
    timeLimitMs: 13 * 60 * 1000,
    themeFloor: 'sand',
    bossTemplateId: 'pharaoh_archon_boss',
    mobPool: ['desert_raider', 'sand_djinn', 'frost_yeti', 'frost_berserker']
  },
  {
    tier: 8,
    name: 'Tier VIII — Glacial Spire Rift',
    recommendedLevel: 26,
    hpScale: 1.35,
    atkScale: 1.25,
    xpScale: 2.2,
    goldScale: 2.3,
    eliteAffixCount: 2,
    minRewardRarity: 'mythic',
    rewardGold: 2350,
    rewardXp: 5200,
    rewardStones: 16,
    timeLimitMs: 13 * 60 * 1000,
    themeFloor: 'snow',
    bossTemplateId: 'glacier_sovereign_boss',
    mobPool: ['frost_yeti', 'frost_berserker', 'glacier_wyrm', 'rime_knight']
  },
  {
    tier: 9,
    name: 'Tier IX — Ashen Crucible Rift',
    recommendedLevel: 31,
    hpScale: 1.2,
    atkScale: 1.15,
    xpScale: 2.4,
    goldScale: 2.6,
    eliteAffixCount: 2,
    minRewardRarity: 'mythic',
    rewardGold: 3000,
    rewardXp: 7000,
    rewardStones: 18,
    timeLimitMs: 14 * 60 * 1000,
    themeFloor: 'lava_crack',
    bossTemplateId: 'obsidian_overlord_boss',
    mobPool: ['caldera_magma_hound', 'caldera_ash_sentinel', 'caldera_pyro_acolyte']
  },
  {
    tier: 10,
    name: 'Tier X — Obsidian Singularity',
    recommendedLevel: 36,
    hpScale: 1.55,
    atkScale: 1.35,
    xpScale: 3.0,
    goldScale: 3.2,
    eliteAffixCount: 2,
    minRewardRarity: 'mythic',
    rewardGold: 4200,
    rewardXp: 9800,
    rewardStones: 24,
    timeLimitMs: 15 * 60 * 1000,
    themeFloor: 'lava_crack',
    bossTemplateId: 'obsidian_overlord_boss',
    mobPool: ['caldera_magma_hound', 'caldera_ash_sentinel', 'caldera_pyro_acolyte', 'caldera_infernal_behemoth']
  }
];

export function getRiftTierConfig(tier: number): RiftTierConfig {
  const clamped = Math.max(1, Math.min(MAX_RIFT_TIER, Math.floor(tier)));
  return RIFT_TIERS[clamped - 1] ?? RIFT_TIERS[0];
}

export interface GeneratedRiftSpawn {
  templateId: string;
  x: number;
  y: number;
  isElite?: boolean;
  affixes?: EliteAffixId[];
  isBoss?: boolean;
  isTreasureGoblin?: boolean;
}

export interface GeneratedRiftRoom {
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
  kind: 'entrance' | 'chamber' | 'boss';
}

export interface GeneratedRiftDungeon {
  tierConfig: RiftTierConfig;
  seed: number;
  map: ZoneMapData;
  rooms: GeneratedRiftRoom[];
  spawns: GeneratedRiftSpawn[];
  shrines: ShrineState[];
  killsRequired: number;
}

const ALL_ELITE_AFFIXES: EliteAffixId[] = ['molten', 'vampiric', 'haste', 'shielded', 'mortar'];

const SHRINE_LABELS: Record<ShrineKind, string> = {
  shrine_frenzy: 'Frenzy Shrine (+35% Power, +25% Crit)',
  shrine_fortune: 'Fortune Shrine (+100% Gold & Drop Luck)',
  shrine_aegis: 'Aegis Shrine (Full Heal + 180 Ward)'
};

function createSeededRng(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickDistinctAffixes(rng: () => number, count: number): EliteAffixId[] {
  const pool = [...ALL_ELITE_AFFIXES];
  const chosen: EliteAffixId[] = [];
  for (let i = 0; i < count && pool.length > 0; i++) {
    const idx = Math.floor(rng() * pool.length);
    chosen.push(pool.splice(idx, 1)[0]);
  }
  return chosen;
}

function carveRect(tiles: TileType[][], x1: number, y1: number, x2: number, y2: number, tile: TileType): void {
  const h = tiles.length;
  const w = tiles[0].length;
  for (let y = Math.max(1, y1); y <= Math.min(h - 2, y2); y++) {
    for (let x = Math.max(1, x1); x <= Math.min(w - 2, x2); x++) {
      tiles[y][x] = tile;
    }
  }
}

function carveCorridor(
  tiles: TileType[][],
  ax: number,
  ay: number,
  bx: number,
  by: number,
  floor: TileType
): void {
  // Carve a wide 2-tile L-shaped corridor so players can dodge projectiles comfortably
  const minX = Math.min(ax, bx);
  const maxX = Math.max(ax, bx);
  carveRect(tiles, minX, ay, maxX, ay + 1, floor);
  const minY = Math.min(ay, by);
  const maxY = Math.max(ay, by);
  carveRect(tiles, bx, minY, bx + 1, maxY, floor);
}

/**
 * Generates a connected procedural multi-room Diablo-style Rift dungeon (5–8 rooms)
 * with Elite affix packs, interactive Shrines, a Treasure Goblin, and a Boss Chamber.
 */
export function generateProceduralRift(
  instanceId: string,
  tier: number,
  seed: number = Math.floor(Math.random() * 1_000_000) + 1
): GeneratedRiftDungeon {
  const cfg = getRiftTierConfig(tier);
  const rng = createSeededRng(seed);
  const width = 36;
  const height = 26;
  const floor = cfg.themeFloor;

  const tiles: TileType[][] = Array.from({ length: height }, () => Array<TileType>(width).fill('wall'));

  const targetRooms = 5 + Math.min(3, Math.floor((cfg.tier + 1) / 2)); // 6..8 rooms
  // Deterministic 2x4 sector grid with seeded jitter ensures rooms never collapse or disconnect
  const sectors: Array<{ gx: number; gy: number }> = [
    { gx: 0, gy: 0 },
    { gx: 1, gy: 0 },
    { gx: 2, gy: 0 },
    { gx: 3, gy: 0 },
    { gx: 3, gy: 1 },
    { gx: 2, gy: 1 },
    { gx: 1, gy: 1 },
    { gx: 0, gy: 1 }
  ];

  // Pick a continuous snaking slice of sectors from entrance (sector 0) to boss chamber (last sector)
  const chosenSectors = sectors.slice(0, targetRooms);
  const rooms: GeneratedRiftRoom[] = [];

  for (let i = 0; i < chosenSectors.length; i++) {
    const sec = chosenSectors[i];
    const isBoss = i === chosenSectors.length - 1;
    const isEntrance = i === 0;
    const rw = isBoss ? 7 : 5 + Math.floor(rng() * 2); // 5..7 wide
    const rh = isBoss ? 7 : 5 + Math.floor(rng() * 3); // 5..7 tall
    const baseX = 2 + sec.gx * 8;
    const baseY = 2 + sec.gy * 12;
    const jitterX = Math.floor(rng() * Math.max(1, 8 - rw));
    const jitterY = Math.floor(rng() * Math.max(1, 10 - rh));
    const rx = Math.max(2, Math.min(width - rw - 2, baseX + jitterX));
    const ry = Math.max(2, Math.min(height - rh - 2, baseY + jitterY));
    carveRect(tiles, rx, ry, rx + rw - 1, ry + rh - 1, floor);
    const cx = rx + Math.floor(rw / 2);
    const cy = ry + Math.floor(rh / 2);
    rooms.push({
      x: rx,
      y: ry,
      w: rw,
      h: rh,
      cx,
      cy,
      kind: isEntrance ? 'entrance' : isBoss ? 'boss' : 'chamber'
    });
  }

  // Connect rooms sequentially with wide stone corridors (+ 1 optional loop corridor for exploration)
  for (let i = 1; i < rooms.length; i++) {
    carveCorridor(tiles, rooms[i - 1].cx, rooms[i - 1].cy, rooms[i].cx, rooms[i].cy, floor);
  }
  if (rooms.length >= 6) {
    carveCorridor(tiles, rooms[1].cx, rooms[1].cy, rooms[rooms.length - 2].cx, rooms[rooms.length - 2].cy, floor);
  }

  // Add subtle atmospheric lava cracks near boss chamber corners (non-blocking visual flair)
  const bossRoom = rooms[rooms.length - 1];
  if (cfg.tier >= 3) {
    tiles[bossRoom.y][bossRoom.x] = 'lava_crack';
    tiles[bossRoom.y][bossRoom.x + bossRoom.w - 1] = 'lava_crack';
    tiles[bossRoom.y + bossRoom.h - 1][bossRoom.x] = 'lava_crack';
    tiles[bossRoom.y + bossRoom.h - 1][bossRoom.x + bossRoom.w - 1] = 'lava_crack';
  }

  const entrance = rooms[0];
  const shrines: ShrineState[] = [];
  const spawns: GeneratedRiftSpawn[] = [];
  const shrineKinds: ShrineKind[] = ['shrine_frenzy', 'shrine_fortune', 'shrine_aegis'];

  // Place a welcoming starting Shrine in the entrance room edge so players immediately discover shrine mechanics!
  const firstKind = shrineKinds[Math.floor(rng() * shrineKinds.length)];
  shrines.push({
    id: `${instanceId}_shrine_0`,
    kind: firstKind,
    name: SHRINE_LABELS[firstKind],
    x: entrance.x + entrance.w - 2,
    y: entrance.y + 1,
    used: false
  });

  // Populate middle chambers with Elite Champion Packs, Minions, additional Shrines, and a Treasure Goblin!
  const middleRooms = rooms.slice(1, rooms.length - 1);
  const goblinRoomIdx = middleRooms.length > 0 ? Math.floor(rng() * middleRooms.length) : -1;

  for (let i = 0; i < middleRooms.length; i++) {
    const rm = middleRooms[i];
    const leaderTpl = cfg.mobPool[Math.floor(rng() * cfg.mobPool.length)];
    const isEliteRoom = i % 2 === 0 || cfg.tier >= 3;

    if (isEliteRoom) {
      spawns.push({
        templateId: leaderTpl,
        x: rm.cx,
        y: rm.cy,
        isElite: true,
        affixes: pickDistinctAffixes(rng, cfg.eliteAffixCount)
      });
    } else {
      spawns.push({ templateId: leaderTpl, x: rm.cx, y: rm.cy });
    }

    // Add 2 flanking pack minions
    const minionA = cfg.mobPool[Math.floor(rng() * cfg.mobPool.length)];
    const minionB = cfg.mobPool[Math.floor(rng() * cfg.mobPool.length)];
    spawns.push({ templateId: minionA, x: Math.max(rm.x + 1, rm.cx - 2), y: Math.max(rm.y + 1, rm.cy - 1) });
    spawns.push({
      templateId: minionB,
      x: Math.min(rm.x + rm.w - 2, rm.cx + 2),
      y: Math.min(rm.y + rm.h - 2, rm.cy + 1)
    });

    if (i === goblinRoomIdx) {
      spawns.push({
        templateId: 'treasure_goblin',
        x: Math.max(rm.x + 1, rm.cx - 1),
        y: Math.min(rm.y + rm.h - 2, rm.cy + 2),
        isTreasureGoblin: true
      });
    }

    if (i === 1 || (i === 3 && middleRooms.length >= 4)) {
      const sk = shrineKinds[(i + cfg.tier) % shrineKinds.length];
      shrines.push({
        id: `${instanceId}_shrine_${shrines.length}`,
        kind: sk,
        name: SHRINE_LABELS[sk],
        x: rm.x + 1,
        y: rm.y + 1,
        used: false
      });
    }
  }

  // Boss Chamber: Rift Guardian Boss + 2 Elite Royal Guards at high tiers
  spawns.push({
    templateId: cfg.bossTemplateId,
    x: bossRoom.cx,
    y: bossRoom.cy,
    isBoss: true,
    isElite: true,
    affixes: pickDistinctAffixes(rng, cfg.eliteAffixCount)
  });

  const nonBossCount = spawns.filter((s) => !s.isBoss && !s.isTreasureGoblin).length;
  const killsRequired = Math.max(4, Math.floor(nonBossCount * 0.5));

  const map: ZoneMapData = {
    id: instanceId,
    name: cfg.name,
    subtitle: `Procedural Arcane Rift • ${rooms.length} Chambers • Seed #${seed}`,
    width,
    height,
    isSafeZone: false,
    isInstance: true,
    isProceduralRift: true,
    riftTier: cfg.tier,
    spawnX: entrance.cx,
    spawnY: entrance.cy,
    tiles,
    npcs: [],
    shrines,
    portals: [
      {
        id: `${instanceId}_exit`,
        x: entrance.x + 1,
        y: entrance.y + 1,
        label: 'Return to Valenhold',
        targetZoneId: 'valenhold',
        targetX: 11,
        targetY: 10,
        rect: {
          minX: entrance.x + 0.4,
          maxX: entrance.x + 2.2,
          minY: entrance.y + 0.4,
          maxY: entrance.y + 2.2
        },
        edge: 'north',
        style: 'path'
      }
    ]
  };

  return {
    tierConfig: cfg,
    seed,
    map,
    rooms,
    spawns,
    shrines,
    killsRequired
  };
}
