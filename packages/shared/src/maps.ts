import type { TileType, ZoneMapData } from './types.js';

export interface MonsterSpawnPoint {
  templateId: string;
  x: number;
  y: number;
}

export interface ZoneBlueprint {
  map: ZoneMapData;
  spawns: MonsterSpawnPoint[];
}

const SOLID_TILES = new Set<TileType>(['water', 'wall', 'tree', 'fountain']);

export const PLAYER_SPEED_TILES_PER_SEC = 2.24;
const PLAYER_HALF_BOX = 0.28;

export function isTileWalkable(map: ZoneMapData, x: number, y: number): boolean {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  if (ix < 0 || iy < 0 || ix >= map.width || iy >= map.height) return false;
  return !SOLID_TILES.has(map.tiles[iy][ix]);
}

/**
 * Checks whether a player sprite anchored at tile-origin (x, y) (center at x+0.5, y+0.5)
 * with hitbox half-size PLAYER_HALF_BOX fits cleanly without intersecting any solid tile.
 */
export function isBoxWalkable(map: ZoneMapData, x: number, y: number): boolean {
  const cx = x + 0.5;
  const cy = y + 0.5;
  const minX = cx - PLAYER_HALF_BOX;
  const maxX = cx + PLAYER_HALF_BOX;
  const minY = cy - PLAYER_HALF_BOX;
  const maxY = cy + PLAYER_HALF_BOX;
  return (
    isTileWalkable(map, minX, minY) &&
    isTileWalkable(map, maxX, minY) &&
    isTileWalkable(map, minX, maxY) &&
    isTileWalkable(map, maxX, maxY)
  );
}

/**
 * Smooth 360-degree continuous movement with independent X/Y wall-sliding and subtle corner rounding.
 * Shared identically by GameWorld (authoritative) and WorldRenderer (60/120 FPS client prediction).
 */
export function moveContinuous(
  map: ZoneMapData,
  x: number,
  y: number,
  vx: number,
  vy: number,
  dtSec: number,
  speed = PLAYER_SPEED_TILES_PER_SEC
): { x: number; y: number } {
  const mag = Math.hypot(vx, vy);
  if (mag < 0.001 || dtSec <= 0) return { x, y };

  const clampedMag = Math.min(1, mag);
  const nx = (vx / mag) * clampedMag;
  const ny = (vy / mag) * clampedMag;
  const stepDist = speed * dtSec;

  // Sub-step large deltas so we never tunnel through thin walls on lag spikes
  const steps = Math.max(1, Math.ceil(stepDist / 0.22));
  const subDx = (nx * stepDist) / steps;
  const subDy = (ny * stepDist) / steps;

  let curX = x;
  let curY = y;

  for (let i = 0; i < steps; i++) {
    // 1. Resolve X axis independently (enables seamless wall-sliding along N/S walls)
    if (subDx !== 0) {
      const candX = curX + subDx;
      if (isBoxWalkable(map, candX, curY)) {
        curX = candX;
      } else if (Math.abs(subDy) < 0.001) {
        // Gentle corner-nudge when grazing a doorway edge horizontally
        const nudge = Math.min(0.12, Math.abs(subDx) * 0.9);
        if (isBoxWalkable(map, candX, curY + nudge)) {
          curY += nudge;
          curX = candX;
        } else if (isBoxWalkable(map, candX, curY - nudge)) {
          curY -= nudge;
          curX = candX;
        }
      }
    }

    // 2. Resolve Y axis independently (enables seamless wall-sliding along E/W walls)
    if (subDy !== 0) {
      const candY = curY + subDy;
      if (isBoxWalkable(map, curX, candY)) {
        curY = candY;
      } else if (Math.abs(subDx) < 0.001) {
        // Gentle corner-nudge when grazing a doorway edge vertically
        const nudge = Math.min(0.12, Math.abs(subDy) * 0.9);
        if (isBoxWalkable(map, curX + nudge, candY)) {
          curX += nudge;
          curY = candY;
        } else if (isBoxWalkable(map, curX - nudge, candY)) {
          curX -= nudge;
          curY = candY;
        }
      }
    }
  }

  return { x: curX, y: curY };
}

function makeGrid(width: number, height: number, fill: TileType, border: TileType): TileType[][] {
  const grid: TileType[][] = [];
  for (let y = 0; y < height; y++) {
    const row: TileType[] = [];
    for (let x = 0; x < width; x++) {
      if (x === 0 || y === 0 || x === width - 1 || y === height - 1) {
        row.push(border);
      } else {
        row.push(fill);
      }
    }
    grid.push(row);
  }
  return grid;
}

function paintRect(grid: TileType[][], x0: number, y0: number, x1: number, y1: number, tile: TileType): void {
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (grid[y] && grid[y][x] !== undefined) {
        grid[y][x] = tile;
      }
    }
  }
}

function buildValenhold(): ZoneBlueprint {
  const w = 24;
  const h = 18;
  const tiles = makeGrid(w, h, 'grass', 'tree');

  // Organic winding dirt village roads & cottage front yards
  paintRect(tiles, 11, 4, 12, 16, 'path');
  paintRect(tiles, 1, 8, 22, 9, 'path');
  // Forge yard (Orin)
  paintRect(tiles, 6, 5, 8, 7, 'path');
  paintRect(tiles, 8, 7, 10, 8, 'path');
  // Sanctuary yard (Sister Elara)
  paintRect(tiles, 14, 6, 16, 8, 'path');
  // Training ground yard & south-east shop yard (Bram)
  paintRect(tiles, 6, 10, 9, 12, 'path');
  paintRect(tiles, 12, 13, 17, 14, 'path');

  // Cozy cobblestone courtyard framing the central healing fountain
  paintRect(tiles, 10, 7, 13, 9, 'stone');

  // Four medieval village cottage footprints (rendered as thatched & crimson-shingle cottages by the client)
  // 1. Orin's Forge (crimson roof + stone chimney + sword sign)
  paintRect(tiles, 6, 3, 8, 4, 'wall');
  // 2. Valenhold Guild Hall (golden thatched roof + round attic window)
  paintRect(tiles, 10, 2, 12, 3, 'wall');
  // 3. Sanctuary Apothecary (crimson roof + healing sign)
  paintRect(tiles, 14, 4, 16, 5, 'wall');
  // 4. Bram's Provisioner Shop (golden thatched roof + potion sign)
  paintRect(tiles, 15, 11, 17, 12, 'wall');

  // Central healing fountain
  tiles[8][11] = 'fountain';
  tiles[8][12] = 'fountain';

  // Scenic pond in SW corner
  paintRect(tiles, 2, 13, 5, 15, 'water');

  // Lush grove trees framing the village edges
  tiles[2][2] = 'tree';
  tiles[3][2] = 'tree';
  tiles[5][2] = 'tree';
  tiles[2][19] = 'tree';
  tiles[3][20] = 'tree';
  tiles[6][20] = 'tree';
  tiles[14][20] = 'tree';
  tiles[15][19] = 'tree';
  tiles[15][20] = 'tree';

  // Open East exit gap to Meadows
  tiles[8][23] = 'path';
  tiles[9][23] = 'path';

  return {
    map: {
      id: 'valenhold',
      name: 'Valenhold Haven',
      subtitle: 'Safe Town • Forge, Training & Party Quests',
      width: w,
      height: h,
      isSafeZone: true,
      spawnX: 11,
      spawnY: 10,
      tiles,
      npcs: [
        {
          id: 'npc_blacksmith',
          name: 'Orin the Forgemaster',
          role: 'blacksmith',
          x: 7,
          y: 6,
          sprite: 'npc_blacksmith',
          dialogue: 'Bring Starlight Stones and gold. I will temper your gear up to +10!'
        },
        {
          id: 'npc_pq',
          name: 'Lyra the Gatekeeper',
          role: 'pq_guide',
          x: 11,
          y: 4,
          sprite: 'npc_pq',
          dialogue: 'Gather allies—or brave the trials solo! Enter an instanced Party Quest dungeon.'
        },
        {
          id: 'npc_healer',
          name: 'Sister Elara',
          role: 'healer',
          x: 14,
          y: 7,
          sprite: 'npc_healer',
          dialogue: 'Rest by the Sanctuary Fountain. Your wounds and mana are fully restored.'
        },
        {
          id: 'npc_merchant',
          name: 'Bram the Quartermaster',
          role: 'merchant',
          x: 16,
          y: 13,
          sprite: 'npc_merchant',
          dialogue: 'Potions, Starlight Stones, and Warding Charms—stock up before hunting!'
        }
      ],
      portals: [
        {
          id: 'portal_to_meadows',
          x: 22,
          y: 8,
          label: 'Whispering Meadows (Lv. 1–4)',
          targetZoneId: 'meadows',
          targetX: 2,
          targetY: 9
        },
        {
          id: 'portal_to_ruins',
          x: 11,
          y: 16,
          label: 'Ashen Ruins (Lv. 5–8)',
          targetZoneId: 'ruins',
          targetX: 11,
          targetY: 2
        }
      ]
    },
    spawns: [
      { templateId: 'training_dummy', x: 6, y: 11 },
      { templateId: 'training_dummy', x: 8, y: 12 }
    ]
  };
}

function buildMeadows(): ZoneBlueprint {
  const w = 28;
  const h = 20;
  const tiles = makeGrid(w, h, 'grass', 'tree');

  // Dirt roads
  paintRect(tiles, 1, 9, 25, 10, 'path');
  paintRect(tiles, 14, 3, 15, 17, 'path');

  // Stream with bridge
  paintRect(tiles, 17, 1, 18, 18, 'water');
  paintRect(tiles, 17, 9, 18, 10, 'bridge');

  // Tree clusters for tactical kiting
  tiles[4][6] = 'tree';
  tiles[4][7] = 'tree';
  tiles[5][6] = 'tree';
  tiles[14][7] = 'tree';
  tiles[14][8] = 'tree';
  tiles[5][22] = 'tree';
  tiles[14][23] = 'tree';

  // Open west portal edge
  tiles[9][0] = 'path';

  return {
    map: {
      id: 'meadows',
      name: 'Whispering Meadows',
      subtitle: 'Hunting Grounds • Lv. 1–4',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 2,
      spawnY: 9,
      tiles,
      npcs: [],
      portals: [
        {
          id: 'portal_meadows_town',
          x: 1,
          y: 9,
          label: 'Valenhold Haven (Town)',
          targetZoneId: 'valenhold',
          targetX: 21,
          targetY: 8
        },
        {
          id: 'portal_meadows_ruins',
          x: 26,
          y: 9,
          label: 'Ashen Ruins (Lv. 5–8)',
          targetZoneId: 'ruins',
          targetX: 2,
          targetY: 9
        }
      ]
    },
    spawns: [
      { templateId: 'emerald_slime', x: 6, y: 6 },
      { templateId: 'emerald_slime', x: 8, y: 13 },
      { templateId: 'emerald_slime', x: 11, y: 15 },
      { templateId: 'wild_boar', x: 10, y: 12 },
      { templateId: 'wild_boar', x: 21, y: 10 },
      { templateId: 'briar_spider', x: 13, y: 5 },
      { templateId: 'briar_spider', x: 14, y: 14 },
      { templateId: 'briar_spider', x: 20, y: 6 },
      { templateId: 'timber_wolf', x: 15, y: 16 },
      { templateId: 'timber_wolf', x: 22, y: 4 },
      { templateId: 'goblin_scout', x: 22, y: 13 },
      { templateId: 'goblin_scout', x: 24, y: 7 }
    ]
  };
}

function buildRuins(): ZoneBlueprint {
  const w = 26;
  const h = 20;
  const tiles = makeGrid(w, h, 'floor_crypt', 'wall');

  // Ruined corridors & lava cracks
  paintRect(tiles, 10, 1, 13, 18, 'stone');
  paintRect(tiles, 1, 8, 24, 10, 'stone');

  // Interior pillars
  tiles[5][6] = 'wall';
  tiles[5][19] = 'wall';
  tiles[14][6] = 'wall';
  tiles[14][19] = 'wall';

  // Decorative scorched lava cracks (walkable hazard look)
  tiles[4][15] = 'lava_crack';
  tiles[15][15] = 'lava_crack';
  tiles[12][21] = 'lava_crack';

  return {
    map: {
      id: 'ruins',
      name: 'Ashen Ruins',
      subtitle: 'Danger Zone • Lv. 5–8 High-Rarity Drops',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 11,
      spawnY: 2,
      tiles,
      npcs: [],
      portals: [
        {
          id: 'portal_ruins_town',
          x: 11,
          y: 1,
          label: 'Valenhold Haven (Town)',
          targetZoneId: 'valenhold',
          targetX: 11,
          targetY: 15
        },
        {
          id: 'portal_ruins_meadows',
          x: 1,
          y: 9,
          label: 'Whispering Meadows',
          targetZoneId: 'meadows',
          targetX: 25,
          targetY: 9
        }
      ]
    },
    spawns: [
      { templateId: 'crypt_skeleton', x: 6, y: 7 },
      { templateId: 'crypt_skeleton', x: 8, y: 13 },
      { templateId: 'bone_archer', x: 16, y: 6 },
      { templateId: 'bone_archer', x: 16, y: 15 },
      { templateId: 'ember_imp', x: 18, y: 13 },
      { templateId: 'ember_imp', x: 21, y: 7 },
      { templateId: 'iron_golem', x: 21, y: 14 },
      { templateId: 'iron_golem', x: 12, y: 16 }
    ]
  };
}

function buildPqDungeon(id: string, name: string, floor: TileType): ZoneBlueprint {
  const w = 22;
  const h = 16;
  const tiles = makeGrid(w, h, floor, 'wall');

  // Grand central runway
  paintRect(tiles, 9, 2, 12, 13, 'stone');
  paintRect(tiles, 3, 6, 18, 10, floor);

  // Pillars framing the boss chamber
  tiles[4][7] = 'wall';
  tiles[4][14] = 'wall';
  tiles[11][7] = 'wall';
  tiles[11][14] = 'wall';

  return {
    map: {
      id,
      name,
      subtitle: 'Instanced Party Quest',
      width: w,
      height: h,
      isSafeZone: false,
      isInstance: true,
      spawnX: 11,
      spawnY: 13,
      tiles,
      npcs: [],
      portals: [
        {
          id: 'portal_pq_exit',
          x: 11,
          y: 14,
          label: 'Return to Valenhold',
          targetZoneId: 'valenhold',
          targetX: 11,
          targetY: 5
        }
      ],
      obelisks: [
        { id: 'obelisk_west', x: 4, y: 7, activated: false, label: 'West Obelisk' },
        { id: 'obelisk_north', x: 11, y: 3, activated: false, label: 'Crown Obelisk' },
        { id: 'obelisk_east', x: 17, y: 7, activated: false, label: 'East Obelisk' }
      ]
    },
    spawns: []
  };
}

export const OVERWORLD_BLUEPRINTS: Record<string, ZoneBlueprint> = {
  valenhold: buildValenhold(),
  meadows: buildMeadows(),
  ruins: buildRuins()
};

export function createPqMapTemplate(templateId: string, instanceId: string): ZoneBlueprint {
  if (templateId === 'pq_sanctum') {
    return buildPqDungeon(instanceId, 'Sunken Sanctum (PQ)', 'floor_sanctum');
  }
  return buildPqDungeon(instanceId, 'Moonlit Crypt (PQ)', 'floor_crypt');
}
