import type { PortalRect, PortalState, TileType, ZoneMapData } from './types.js';

export interface MonsterSpawnPoint {
  templateId: string;
  x: number;
  y: number;
}

export interface ZoneBlueprint {
  map: ZoneMapData;
  spawns: MonsterSpawnPoint[];
}

export function getPortalRect(portal: PortalState): PortalRect {
  if (portal.rect) return portal.rect;
  return {
    minX: portal.x - 0.1,
    minY: portal.y - 0.1,
    maxX: portal.x + 1.1,
    maxY: portal.y + 1.1
  };
}

/**
 * Returns true when a player's center (px + 0.5, py + 0.5) lies inside a portal's rectangular
 * path-exit trigger zone (or within fallback radius if no explicit rect is configured).
 */
export function isPointInPortal(px: number, py: number, portal: PortalState): boolean {
  if (portal.rect) {
    const cx = px + 0.5;
    const cy = py + 0.5;
    return cx >= portal.rect.minX && cx <= portal.rect.maxX && cy >= portal.rect.minY && cy <= portal.rect.maxY;
  }
  return Math.hypot(portal.x - px, portal.y - py) <= 0.62;
}

/**
 * Shortest Euclidean distance (in tiles) from a player's center (px + 0.5, py + 0.5)
 * to the nearest point on a portal's rectangular zone (0 if standing inside).
 */
export function distanceToPortal(px: number, py: number, portal: PortalState): number {
  const r = getPortalRect(portal);
  const cx = px + 0.5;
  const cy = py + 0.5;
  const clampedX = Math.max(r.minX, Math.min(r.maxX, cx));
  const clampedY = Math.max(r.minY, Math.min(r.maxY, cy));
  return Math.hypot(cx - clampedX, cy - clampedY);
}

export type SignpostTheme = 'wood' | 'driftwood' | 'bone' | 'ice' | 'stone' | 'sandstone' | 'starlight' | 'obsidian';

/**
 * Resolves the visual material theme for roadside portal signposts inside a zone.
 * Preserves classic weathered wood for the starting town & forest/meadow zones, while
 * matching ice, skeleton/crypt dungeons, quarry stone, desert sandstone, lakeside driftwood,
 * starlight sanctum, and volcanic obsidian biomes to their surroundings.
 */
export function getZoneSignpostTheme(
  map: Pick<ZoneMapData, 'id' | 'tiles' | 'isInstance' | 'isProceduralRift'>
): SignpostTheme {
  switch (map.id) {
    case 'valenhold':
    case 'tutorial_island':
    case 'meadows':
    case 'whisperwood':
    case 'briarwood_thicket':
    case 'goblin_outpost':
      return 'wood';
    case 'mirrorlake':
      return 'driftwood';
    case 'ruins':
    case 'sunken_catacombs':
    case 'ashen_citadel':
      return 'bone';
    case 'frostpeak_summit':
    case 'glacier_ridge':
      return 'ice';
    case 'ironpeak':
      return 'stone';
    case 'sunscorched_dunes':
    case 'mirage_canyon':
      return 'sandstone';
    case 'starlight_cove':
      return 'starlight';
    case 'obsidian_caldera':
    case 'caldera_core':
      return 'obsidian';
    default: {
      let cryptCount = 0;
      let sanctumCount = 0;
      let snowIceCount = 0;
      let sandCount = 0;
      for (const row of map.tiles) {
        for (const tile of row) {
          if (tile === 'floor_crypt') cryptCount++;
          else if (tile === 'floor_sanctum') sanctumCount++;
          else if (tile === 'snow' || tile === 'ice') snowIceCount++;
          else if (tile === 'sand') sandCount++;
        }
      }
      if (snowIceCount > 0 && snowIceCount >= Math.max(cryptCount, sanctumCount, sandCount)) return 'ice';
      if (cryptCount > 0 && cryptCount >= sanctumCount) return 'bone';
      if (sanctumCount > 0) return 'starlight';
      if (sandCount > 0) return 'sandstone';
      return map.isInstance || map.isProceduralRift ? 'bone' : 'wood';
    }
  }
}

export interface PortalSignpostPos {
  /** World X coordinate in tile units (base center of the roadside signpost) */
  x: number;
  /** World Y coordinate in tile units (base center of the roadside signpost) */
  y: number;
  /** Direction the signpost board arrow points toward */
  direction: 'north' | 'south' | 'east' | 'west';
}

/**
 * Computes a clean, deterministic roadside position just beside a zone portal mouth
 * for the tiny tappable themed signpost — always on a walkable tile outside the
 * portal trigger rectangle and clear of NPCs, resource nodes, and blocking border canopies.
 */
export function getPortalSignpostPos(map: ZoneMapData, portal: PortalState): PortalSignpostPos {
  const r = getPortalRect(portal);
  const edge = portal.edge ?? 'west';

  const candidates: Array<{ x: number; y: number }> = [];
  if (portal.style === 'door') {
    candidates.push(
      { x: r.maxX + 0.48, y: r.minY + 0.58 },
      { x: r.minX - 0.48, y: r.minY + 0.58 },
      { x: r.maxX + 0.56, y: r.maxY + 0.25 },
      { x: r.minX - 0.56, y: r.maxY + 0.25 }
    );
  } else if (edge === 'west') {
    candidates.push(
      { x: r.maxX + 0.48, y: r.minY - 0.34 },
      { x: r.maxX + 0.48, y: r.maxY + 0.34 },
      { x: r.maxX + 0.42, y: r.minY + 0.32 },
      { x: r.maxX + 0.42, y: r.maxY - 0.32 }
    );
  } else if (edge === 'east') {
    candidates.push(
      { x: r.minX - 0.48, y: r.minY - 0.34 },
      { x: r.minX - 0.48, y: r.maxY + 0.34 },
      { x: r.minX - 0.42, y: r.minY + 0.32 },
      { x: r.minX - 0.42, y: r.maxY - 0.32 }
    );
  } else if (edge === 'north') {
    candidates.push(
      { x: r.minX - 0.38, y: r.maxY + 0.48 },
      { x: r.maxX + 0.38, y: r.maxY + 0.48 },
      { x: r.maxX - 0.28, y: r.maxY + 0.48 },
      { x: r.minX + 0.28, y: r.maxY + 0.48 }
    );
  } else {
    candidates.push(
      { x: r.maxX + 0.38, y: r.minY - 0.62 },
      { x: r.minX - 0.38, y: r.minY - 0.62 },
      { x: r.maxX - 0.38, y: r.minY - 0.55 },
      { x: r.minX + 0.38, y: r.minY - 0.55 }
    );
  }

  const isInsideRect = (x: number, y: number): boolean =>
    x >= r.minX - 0.05 && x <= r.maxX + 0.05 && y >= r.minY - 0.05 && y <= r.maxY + 0.05;

  const isBlockedByEntity = (x: number, y: number): boolean => {
    for (const npc of map.npcs) {
      if (Math.hypot(x - (npc.x + 0.5), y - (npc.y + 0.5)) < 0.75) return true;
    }
    for (const node of map.resourceNodes ?? []) {
      if (Math.hypot(x - (node.x + 0.5), y - (node.y + 0.5)) < 0.75) return true;
    }
    return false;
  };

  let best: { x: number; y: number; score: number } | null = null;
  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i];
    if (c.x < 0.45 || c.x > map.width - 0.45 || c.y < 0.45 || c.y > map.height - 0.45) continue;
    if (isInsideRect(c.x, c.y)) continue;
    if (!isTileWalkable(map, c.x, c.y)) continue;
    if (isBlockedByEntity(c.x, c.y)) continue;

    // Slight preference for earlier natural shoulder candidates and spots whose south neighbor isn't a tall tree canopy
    const southClear = isTileWalkable(map, c.x, Math.min(map.height - 0.1, c.y + 0.65)) ? 1 : 0;
    const score = (candidates.length - i) * 2 + southClear;
    if (!best || score > best.score) {
      best = { x: c.x, y: c.y, score };
    }
  }

  if (best) {
    return { x: best.x, y: best.y, direction: edge };
  }

  // Ultimate fallback: clamped just outside the inner face of the portal rect
  const cx = (r.minX + r.maxX) * 0.5;
  const cy = (r.minY + r.maxY) * 0.5;
  const fx =
    edge === 'west'
      ? Math.min(map.width - 0.5, r.maxX + 0.5)
      : edge === 'east'
        ? Math.max(0.5, r.minX - 0.5)
        : cx;
  const fy =
    edge === 'north'
      ? Math.min(map.height - 0.5, r.maxY + 0.5)
      : edge === 'south'
        ? Math.max(0.5, r.minY - 0.5)
        : cy;
  return { x: fx, y: fy, direction: edge };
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

/** Walkable wooden Harbor Dock landing point on Valenhold Haven's southwest pier (where Starfall Isle boats dock). */
export const VALENHOLD_HARBOR_SPAWN = { x: 7, y: 28 } as const;

function buildValenhold(): ZoneBlueprint {
  const w = 44;
  const h = 32;
  const tiles = makeGrid(w, h, 'grass', 'tree');

  // Grand town road network: N-S Avenue, W-E Royal Road, NW Quarry Trail, NE Forest Road
  paintRect(tiles, 21, 5, 22, 31, 'path');
  paintRect(tiles, 0, 15, 43, 16, 'path');
  paintRect(tiles, 4, 0, 5, 15, 'path');
  paintRect(tiles, 34, 0, 35, 15, 'path');

  // Central Cobblestone Fountain Plaza (generous open gathering square!)
  paintRect(tiles, 19, 13, 24, 18, 'stone');
  tiles[15][21] = 'fountain';
  tiles[15][22] = 'fountain';

  // 1. Valenhold Royal Bank Quarter (West Plaza — 5x2 grand marble bank hall + stone plaza)
  paintRect(tiles, 6, 12, 12, 14, 'stone');
  paintRect(tiles, 5, 13, 6, 14, 'path');
  paintRect(tiles, 7, 10, 11, 11, 'wall');

  // 2. Orin's Grand Forge Quarter (NW Civic Plaza — 3x2 smithy + paved lane south to Royal Road)
  paintRect(tiles, 12, 6, 16, 8, 'path');
  paintRect(tiles, 14, 8, 15, 14, 'path');
  paintRect(tiles, 13, 4, 15, 5, 'wall');

  // 3. Valenhold Adventurers' Hall Quarter (North Center — 3x2 grand thatched hall + stone terrace)
  paintRect(tiles, 19, 5, 24, 7, 'stone');
  paintRect(tiles, 20, 3, 22, 4, 'wall');

  // 4. Sanctuary Apothecary Quarter (NE Garden — 3x2 apothecary cottage + garden lanes)
  paintRect(tiles, 27, 6, 33, 9, 'path');
  paintRect(tiles, 29, 9, 30, 14, 'path');
  paintRect(tiles, 28, 4, 30, 5, 'wall');

  // 5. NE Arcane Spire (Archmage Selene's Magical Tower — 3x2) & Slayer Watchpost (Vex)
  paintRect(tiles, 36, 5, 40, 6, 'stone');
  paintRect(tiles, 37, 3, 39, 4, 'wall');
  paintRect(tiles, 36, 8, 40, 10, 'stone');
  paintRect(tiles, 35, 9, 36, 9, 'path');

  // 6. SW Sparring Yard (2 spaced Training Golems), Valenhold Pet Sanctuary (3x2), Mira's Royal Boutique (3x2) & Valenhold Harbor Cove
  paintRect(tiles, 11, 17, 16, 19, 'stone');
  // Valenhold Pet & Mount Sanctuary (SW Lakeside Meadow — 3x2 timber lodge + garden lane north to West Royal Road)
  paintRect(tiles, 4, 21, 8, 22, 'path');
  paintRect(tiles, 6, 17, 7, 18, 'path');
  paintRect(tiles, 5, 19, 7, 20, 'wall');
  paintRect(tiles, 12, 23, 17, 25, 'path');
  paintRect(tiles, 17, 24, 20, 24, 'path');
  paintRect(tiles, 13, 21, 15, 22, 'wall');
  // Southwest Harbor Cove opening to the western sea + Fishing Jetty + Starfall Arrival Harbor Dock
  paintRect(tiles, 0, 24, 9, 31, 'water');
  tiles[30][10] = 'sand';
  tiles[31][10] = 'sand';
  // Northern fishing jetty (Village Pond Lv.1 spot)
  tiles[25][9] = 'bridge';
  // Valenhold Harbor Dock (wooden pier at x=5..10, y=28..29) + coastal avenue up to Boutique & Plaza
  paintRect(tiles, 5, 28, 10, 29, 'bridge');
  paintRect(tiles, 10, 25, 11, 29, 'path');

  // 7. South-Central Hearth Courtyard & Grand Exchange Market Square (Clerk Aurelia)
  paintRect(tiles, 18, 19, 20, 21, 'stone');
  paintRect(tiles, 22, 24, 26, 28, 'stone');

  // 8. Bram's Provisioner Shop Quarter (SE Market — 3x2) & Valenhold Grand Library (3x2)
  paintRect(tiles, 26, 21, 31, 24, 'path');
  paintRect(tiles, 28, 17, 29, 18, 'path');
  paintRect(tiles, 22, 22, 26, 22, 'path');
  paintRect(tiles, 27, 19, 29, 20, 'wall');
  // Valenhold Grand Library (SE Scholar Square — 3x2 library hall + marble courtyard + west lane to Grand Exchange)
  paintRect(tiles, 27, 28, 31, 29, 'stone');
  paintRect(tiles, 29, 25, 29, 25, 'path');
  paintRect(tiles, 28, 26, 30, 27, 'wall');

  // 9. SE Martial Precinct — Knight's Tiny Fortress (4x2) & Bowman's Archery Tower (3x2)
  paintRect(tiles, 33, 21, 38, 22, 'stone');
  paintRect(tiles, 34, 19, 37, 20, 'wall');
  paintRect(tiles, 32, 17, 33, 22, 'path');
  paintRect(tiles, 31, 22, 33, 22, 'path');
  // Ranger's Archery Tower terrace & paved trail connecting from the Fortress Courtyard
  paintRect(tiles, 35, 27, 41, 29, 'stone');
  paintRect(tiles, 38, 25, 40, 26, 'wall');
  paintRect(tiles, 34, 23, 35, 28, 'path');

  // Decorative park groves & trees framing districts while keeping every avenue wide and open
  const parkTrees: Array<[number, number]> = [
    [2, 2],
    [2, 3],
    [2, 6],
    [2, 11],
    [2, 19],
    [2, 22],
    [10, 2],
    [11, 2],
    [17, 2],
    [18, 2],
    [25, 2],
    [26, 2],
    [32, 2],
    [41, 2],
    [42, 4],
    [41, 12],
    [13, 29],
    [12, 29],
    [17, 29],
    [42, 23],
    [42, 29]
  ];
  for (const [tx, ty] of parkTrees) {
    tiles[ty][tx] = 'tree';
  }

  return {
    map: {
      id: 'valenhold',
      name: 'Valenhold Haven',
      subtitle: 'Grand Capital • Royal Bank, Forge, Pet Sanctuary, Library & Class Halls',
      width: w,
      height: h,
      isSafeZone: true,
      spawnX: 22,
      spawnY: 17,
      tiles,
      npcs: [
        {
          id: 'npc_pq',
          name: 'Lyra the Gatekeeper',
          role: 'pq_guide',
          x: 23,
          y: 6,
          sprite: 'npc_pq',
          dialogue:
            'Gather allies—or brave the trials solo! Enter a Party Quest, Procedural Rift, or step inside the Adventurers’ Hall.'
        },
        {
          id: 'npc_healer',
          name: 'Sister Elara',
          role: 'healer',
          x: 31,
          y: 7,
          sprite: 'npc_healer',
          dialogue: 'Rest by the Sanctuary Fountain or inside our Apothecary. Your wounds and mana are fully restored.'
        },
        {
          id: 'npc_slayer',
          name: 'Vex the Slayer Master',
          role: 'slayer_master',
          x: 38,
          y: 9,
          sprite: 'npc_slayer',
          dialogue:
            'Hunt the monsters I assign, build your Slayer Streak, and unlock the Black Slayer Helm & Superior Foes!'
        },
        {
          id: 'npc_stylist',
          name: 'Mira the Royal Stylist',
          role: 'stylist',
          x: 16,
          y: 24,
          sprite: 'npc_stylist',
          dialogue:
            'Care for a fresh haircut, dyed cloak trim, or to showcase your hard-earned Titles across Valenhold? Step into my Boutique!'
        },
        {
          id: 'npc_exchange',
          name: 'Clerk Aurelia (Grand Exchange)',
          role: 'exchange_clerk',
          x: 24,
          y: 26,
          sprite: 'npc_exchange',
          dialogue:
            'Welcome to the Valenhold Grand Exchange! List gear, scrolls, herbs & elixirs for other adventurers—even while offline!'
        },
        {
          id: 'npc_merchant',
          name: 'Bram the Quartermaster',
          role: 'merchant',
          x: 30,
          y: 22,
          sprite: 'npc_merchant',
          dialogue: 'Potions, Scrolls, Capes, Gloves, and Warding Charms—stock up before heading out!'
        }
      ],
      resourceNodes: [
        {
          id: 'campfire_valenhold',
          kind: 'campfire',
          tierId: 'campfire',
          name: 'Valenhold Cooking Hearth',
          x: 19,
          y: 20,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_valenhold_pond',
          kind: 'fishing_spot',
          tierId: 'shallow_fish',
          name: 'Village Pond (Lv.1)',
          x: 9,
          y: 25,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'cauldron_valenhold',
          kind: 'cauldron',
          tierId: 'cauldron',
          name: 'Sanctuary Alchemy Cauldron',
          x: 32,
          y: 9,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'altar_valenhold',
          kind: 'rune_altar',
          tierId: 'rune_altar',
          name: 'Valenhold Runic Altar',
          x: 7,
          y: 5,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'herb_sunleaf_valenhold_1',
          kind: 'herb_patch',
          tierId: 'sunleaf_patch',
          name: 'Sunleaf Herb Patch (Lv.1)',
          x: 3,
          y: 18,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 14_000
        },
        {
          id: 'herb_sunleaf_valenhold_2',
          kind: 'herb_patch',
          tierId: 'sunleaf_patch',
          name: 'Sunleaf Herb Patch (Lv.1)',
          x: 32,
          y: 27,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 14_000
        }
      ],
      portals: [
        // 5 Overworld Road Transitions
        {
          id: 'portal_to_mirrorlake',
          x: 1,
          y: 15,
          label: 'Mirrorlake Shores (Fishing & Cooking)',
          targetZoneId: 'mirrorlake',
          targetX: 23,
          targetY: 8,
          rect: { minX: 0, maxX: 0.9, minY: 14.9, maxY: 17.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_to_ironpeak',
          x: 4,
          y: 1,
          label: 'Ironpeak Quarry (Mining & Smithing)',
          targetZoneId: 'ironpeak',
          targetX: 12,
          targetY: 15,
          rect: { minX: 3.9, maxX: 6.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_to_whisperwood',
          x: 34,
          y: 1,
          label: 'Whisperwood Grove (Woodcutting)',
          targetZoneId: 'whisperwood',
          targetX: 12,
          targetY: 15,
          rect: { minX: 33.9, maxX: 36.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_to_meadows',
          x: 42,
          y: 15,
          label: 'Whispering Meadows (Lv. 1–2)',
          targetZoneId: 'meadows',
          targetX: 2,
          targetY: 9,
          rect: { minX: 43.1, maxX: 44, minY: 14.9, maxY: 17.1 },
          edge: 'east',
          style: 'path'
        },
        {
          id: 'portal_to_ruins',
          x: 21,
          y: 30,
          label: 'Ashen Ruins (Lv. 10–12)',
          targetZoneId: 'ruins',
          targetX: 11,
          targetY: 2,
          rect: { minX: 20.9, maxX: 23.1, minY: 31.1, maxY: 32 },
          edge: 'south',
          style: 'path'
        },
        // 11 Enterable Building Doorways (Bank, Forge, Pet Sanctuary, Grand Library, Civic Houses & 3 Class Master Halls!)
        {
          id: 'portal_enter_valenhold_bank',
          x: 9,
          y: 12,
          label: 'Valenhold Royal Bank',
          targetZoneId: 'valenhold_bank',
          targetX: 7.5,
          targetY: 9,
          rect: { minX: 9.0, maxX: 10.0, minY: 11.95, maxY: 12.55 },
          edge: 'north',
          style: 'door'
        },
        {
          id: 'portal_enter_valenhold_forge',
          x: 14,
          y: 6,
          label: "Orin's Smithy (Forge)",
          targetZoneId: 'valenhold_forge',
          targetX: 6.5,
          targetY: 8,
          rect: { minX: 14.0, maxX: 15.0, minY: 5.95, maxY: 6.55 },
          edge: 'north',
          style: 'door'
        },
        {
          id: 'portal_enter_valenhold_hall',
          x: 21,
          y: 5,
          label: "Adventurers' Hall",
          targetZoneId: 'valenhold_hall',
          targetX: 7.5,
          targetY: 9,
          rect: { minX: 21.0, maxX: 22.0, minY: 4.95, maxY: 5.55 },
          edge: 'north',
          style: 'door'
        },
        {
          id: 'portal_enter_valenhold_sanctuary',
          x: 29,
          y: 6,
          label: 'Sanctuary Apothecary',
          targetZoneId: 'valenhold_sanctuary',
          targetX: 6.5,
          targetY: 8,
          rect: { minX: 29.0, maxX: 30.0, minY: 5.95, maxY: 6.55 },
          edge: 'north',
          style: 'door'
        },
        {
          id: 'portal_enter_valenhold_wizard_tower',
          x: 38,
          y: 5,
          label: "Archmage's Arcane Tower",
          targetZoneId: 'valenhold_wizard_tower',
          targetX: 6.5,
          targetY: 9,
          rect: { minX: 38.0, maxX: 39.0, minY: 4.95, maxY: 5.55 },
          edge: 'north',
          style: 'door'
        },
        {
          id: 'portal_enter_valenhold_pet_sanctuary',
          x: 6,
          y: 21,
          label: 'Valenhold Pet Sanctuary',
          targetZoneId: 'valenhold_pet_sanctuary',
          targetX: 7.5,
          targetY: 9,
          rect: { minX: 6.0, maxX: 7.0, minY: 20.95, maxY: 21.55 },
          edge: 'north',
          style: 'door'
        },
        {
          id: 'portal_enter_valenhold_shop',
          x: 28,
          y: 21,
          label: "Bram's Provisioner Store",
          targetZoneId: 'valenhold_shop',
          targetX: 6.5,
          targetY: 8,
          rect: { minX: 28.0, maxX: 29.0, minY: 20.95, maxY: 21.55 },
          edge: 'north',
          style: 'door'
        },
        {
          id: 'portal_enter_valenhold_library',
          x: 29,
          y: 28,
          label: 'Valenhold Grand Library',
          targetZoneId: 'valenhold_library',
          targetX: 7.5,
          targetY: 9,
          rect: { minX: 29.0, maxX: 30.0, minY: 27.95, maxY: 28.55 },
          edge: 'north',
          style: 'door'
        },
        {
          id: 'portal_enter_valenhold_salon',
          x: 14,
          y: 23,
          label: "Mira's Royal Boutique",
          targetZoneId: 'valenhold_salon',
          targetX: 6.5,
          targetY: 8,
          rect: { minX: 14.0, maxX: 15.0, minY: 22.95, maxY: 23.55 },
          edge: 'north',
          style: 'door'
        },
        {
          id: 'portal_enter_valenhold_knight_fortress',
          x: 35,
          y: 21,
          label: "Knight's Fortress",
          targetZoneId: 'valenhold_knight_fortress',
          targetX: 7.5,
          targetY: 9,
          rect: { minX: 35.3, maxX: 36.7, minY: 20.95, maxY: 21.55 },
          edge: 'north',
          style: 'door'
        },
        {
          id: 'portal_enter_valenhold_archery_tower',
          x: 39,
          y: 27,
          label: "Ranger's Archery Tower",
          targetZoneId: 'valenhold_archery_tower',
          targetX: 6.5,
          targetY: 9,
          rect: { minX: 39.0, maxX: 40.0, minY: 26.95, maxY: 27.55 },
          edge: 'north',
          style: 'door'
        }
      ]
    },
    spawns: [
      { templateId: 'training_dummy', x: 12, y: 17 },
      { templateId: 'training_dummy', x: 12, y: 19 }
    ]
  };
}

function buildMeadows(): ZoneBlueprint {
  const w = 28;
  const h = 20;
  const tiles = makeGrid(w, h, 'grass', 'tree');

  // Dirt roads
  paintRect(tiles, 1, 9, 26, 10, 'path');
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

  // Open west (Valenhold), east (Briarwood Thicket), and south (Ashen Ruins) 2-tile-wide road exits
  tiles[9][0] = 'path';
  tiles[10][0] = 'path';
  tiles[9][27] = 'path';
  tiles[10][27] = 'path';
  tiles[18][14] = 'path';
  tiles[18][15] = 'path';
  tiles[19][14] = 'path';
  tiles[19][15] = 'path';

  return {
    map: {
      id: 'meadows',
      name: 'Whispering Meadows',
      subtitle: 'Beginner Hunting Grounds • Lv. 1–2',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 2,
      spawnY: 9,
      tiles,
      npcs: [],
      resourceNodes: [
        {
          id: 'herb_sunleaf_meadow_1',
          kind: 'herb_patch',
          tierId: 'sunleaf_patch',
          name: 'Sunleaf Herb Patch (Lv.1)',
          x: 5,
          y: 15,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 14_000
        },
        {
          id: 'herb_moonpetal_meadow_1',
          kind: 'herb_patch',
          tierId: 'moonpetal_patch',
          name: 'Moonpetal Bloom (Lv.3)',
          x: 19,
          y: 15,
          reqLevel: 3,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 18_000
        }
      ],
      portals: [
        {
          id: 'portal_meadows_town',
          x: 1,
          y: 9,
          label: 'Valenhold Haven (Town)',
          targetZoneId: 'valenhold',
          targetX: 41,
          targetY: 15,
          rect: { minX: 0, maxX: 0.9, minY: 8.9, maxY: 11.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_meadows_briarwood',
          x: 26,
          y: 9,
          label: 'Briarwood Thicket (Lv. 3–4)',
          targetZoneId: 'briarwood_thicket',
          targetX: 2,
          targetY: 9,
          rect: { minX: 27.1, maxX: 28, minY: 8.9, maxY: 11.1 },
          edge: 'east',
          style: 'path'
        },
        {
          id: 'portal_meadows_ruins',
          x: 14,
          y: 18,
          label: 'Ashen Ruins (Lv. 10–12)',
          targetZoneId: 'ruins',
          targetX: 2,
          targetY: 9,
          rect: { minX: 13.9, maxX: 16.1, minY: 19.1, maxY: 20 },
          edge: 'south',
          style: 'path'
        }
      ]
    },
    spawns: [
      // Relaxed starter meadow density: 2 species (Wild Boars & Emerald Slimes — zero skeletons!)
      { templateId: 'wild_boar', x: 12, y: 6 },
      { templateId: 'wild_boar', x: 11, y: 13 },
      { templateId: 'wild_boar', x: 21, y: 6 },
      { templateId: 'wild_boar', x: 22, y: 13 },
      { templateId: 'emerald_slime', x: 6, y: 13 },
      { templateId: 'emerald_slime', x: 23, y: 9 }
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

  // Open North (Valenhold), West (Meadows), East-North (Sunken Catacombs), East (Dunes), and South (Ashen Citadel)
  tiles[0][11] = 'stone';
  tiles[0][12] = 'stone';
  tiles[8][0] = 'stone';
  tiles[9][0] = 'stone';
  tiles[10][0] = 'stone';
  tiles[3][24] = 'stone';
  tiles[4][24] = 'stone';
  tiles[3][25] = 'stone';
  tiles[4][25] = 'stone';
  tiles[8][25] = 'sand';
  tiles[9][25] = 'sand';
  tiles[10][25] = 'sand';
  tiles[9][24] = 'sand';
  tiles[19][11] = 'stone';
  tiles[19][12] = 'stone';

  return {
    map: {
      id: 'ruins',
      name: 'Ashen Ruins',
      subtitle: '1st Job Battlegrounds • Lv. 10–12 Orc Marauders & Ember Imps',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 11,
      spawnY: 2,
      tiles,
      npcs: [],
      resourceNodes: [
        {
          id: 'herb_emberroot_ruins_1',
          kind: 'herb_patch',
          tierId: 'emberroot_patch',
          name: 'Emberroot Cluster (Lv.5)',
          x: 4,
          y: 15,
          reqLevel: 5,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        {
          id: 'essence_ruins_1',
          kind: 'rune_essence_rock',
          tierId: 'rune_essence_rock',
          name: 'Rune Essence Monolith (Lv.1)',
          x: 22,
          y: 16,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 14_000
        }
      ],
      portals: [
        {
          id: 'portal_ruins_town',
          x: 11,
          y: 1,
          label: 'Valenhold Haven (Town)',
          targetZoneId: 'valenhold',
          targetX: 21,
          targetY: 29,
          rect: { minX: 10.9, maxX: 13.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_ruins_meadows',
          x: 1,
          y: 9,
          label: 'Whispering Meadows (Lv. 1–2)',
          targetZoneId: 'meadows',
          targetX: 14,
          targetY: 17,
          rect: { minX: 0, maxX: 0.9, minY: 7.9, maxY: 11.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_ruins_catacombs',
          x: 24,
          y: 3,
          label: 'Sunken Catacombs (Lv. 7–9)',
          targetZoneId: 'sunken_catacombs',
          targetX: 2,
          targetY: 9,
          rect: { minX: 25.1, maxX: 26, minY: 2.9, maxY: 5.1 },
          edge: 'east',
          style: 'path'
        },
        {
          id: 'portal_ruins_dunes',
          x: 24,
          y: 9,
          label: 'Sunscorched Dunes (Lv. 15–18)',
          targetZoneId: 'sunscorched_dunes',
          targetX: 2,
          targetY: 10,
          rect: { minX: 25.1, maxX: 26, minY: 7.9, maxY: 11.1 },
          edge: 'east',
          style: 'path'
        },
        {
          id: 'portal_ruins_citadel',
          x: 11,
          y: 18,
          label: 'Ashen Citadel (Lv. 13–14)',
          targetZoneId: 'ashen_citadel',
          targetX: 13,
          targetY: 2,
          rect: { minX: 10.9, maxX: 13.1, minY: 19.1, maxY: 20 },
          edge: 'south',
          style: 'path'
        }
      ]
    },
    spawns: [
      // Focused 2-type roster (5 melee vs 2 ranged)
      { templateId: 'orc_marauder', x: 7, y: 6 },
      { templateId: 'orc_marauder', x: 16, y: 6 },
      { templateId: 'orc_marauder', x: 7, y: 13 },
      { templateId: 'orc_marauder', x: 16, y: 13 },
      { templateId: 'orc_marauder', x: 20, y: 12 },
      { templateId: 'ember_imp', x: 19, y: 6 },
      { templateId: 'ember_imp', x: 14, y: 16 }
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
          targetX: 21,
          targetY: 7,
          rect: { minX: 9.9, maxX: 12.1, minY: 14.1, maxY: 15.0 },
          edge: 'south',
          style: 'path'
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

function buildMirrorlake(): ZoneBlueprint {
  const w = 26;
  const h = 18;
  const tiles = makeGrid(w, h, 'grass', 'tree');

  // Crystal alpine lake filling the basin
  paintRect(tiles, 3, 4, 18, 14, 'water');
  // Natural shoreline curves (trim corners of lake for organic oval feel)
  tiles[4][3] = 'grass';
  tiles[4][4] = 'grass';
  tiles[14][3] = 'grass';
  tiles[14][4] = 'grass';
  tiles[4][18] = 'grass';
  tiles[14][18] = 'grass';

  // Scenic dirt trails from East entrance (Valenhold) & North entrance (Whisperwood)
  paintRect(tiles, 19, 8, 25, 9, 'path');
  paintRect(tiles, 19, 2, 20, 14, 'path');
  paintRect(tiles, 11, 1, 12, 3, 'path');
  paintRect(tiles, 11, 2, 19, 3, 'path');
  paintRect(tiles, 9, 15, 20, 15, 'path');

  // Cozy stone campfire apron on the eastern shore
  paintRect(tiles, 20, 11, 21, 12, 'stone');

  // Three timber fishing piers extending cleanly into the lake
  paintRect(tiles, 16, 8, 19, 9, 'bridge'); // East Main Pier
  paintRect(tiles, 11, 4, 12, 6, 'bridge'); // North Cove Pier
  paintRect(tiles, 9, 12, 10, 14, 'bridge'); // South Lilypad Pier

  // Open portal gaps
  tiles[8][25] = 'path';
  tiles[9][25] = 'path';
  tiles[0][11] = 'path';
  tiles[0][12] = 'path';

  // Decorative pines along west shore
  tiles[2][3] = 'tree';
  tiles[2][6] = 'tree';
  tiles[16][4] = 'tree';
  tiles[15][23] = 'tree';
  tiles[3][23] = 'tree';

  return {
    map: {
      id: 'mirrorlake',
      name: 'Mirrorlake Shores',
      subtitle: 'Peaceful Zone • Fishing Piers & Lakeside Hearth',
      width: w,
      height: h,
      isSafeZone: true,
      spawnX: 23,
      spawnY: 8,
      tiles,
      npcs: [
        {
          id: 'npc_angler',
          name: 'Old Barnaby the Angler',
          role: 'skilling_vendor',
          x: 21,
          y: 7,
          sprite: 'npc_angler',
          dialogue: 'Tight lines, traveler! Grab a stronger Fishing Pole or Axe, cast off the piers, and cook your catch by the fire.'
        }
      ],
      resourceNodes: [
        {
          id: 'fish_mirror_shallow_1',
          kind: 'fishing_spot',
          tierId: 'shallow_fish',
          name: 'Shallow Pool (Lv.1)',
          x: 17,
          y: 7,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_mirror_shallow_2',
          kind: 'fishing_spot',
          tierId: 'shallow_fish',
          name: 'Shallow Pool (Lv.1)',
          x: 17,
          y: 10,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_mirror_cove_1',
          kind: 'fishing_spot',
          tierId: 'cove_fish',
          name: 'Lilypad Cove (Lv.3)',
          x: 13,
          y: 5,
          reqLevel: 3,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_mirror_cove_2',
          kind: 'fishing_spot',
          tierId: 'cove_fish',
          name: 'Lilypad Cove (Lv.3)',
          x: 8,
          y: 13,
          reqLevel: 3,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_mirror_deep_1',
          kind: 'fishing_spot',
          tierId: 'deep_fish',
          name: 'Deep Dropoff (Lv.5)',
          x: 15,
          y: 8,
          reqLevel: 5,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_mirror_deep_2',
          kind: 'fishing_spot',
          tierId: 'deep_fish',
          name: 'Deep Dropoff (Lv.5)',
          x: 11,
          y: 7,
          reqLevel: 5,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'campfire_mirrorlake',
          kind: 'campfire',
          tierId: 'campfire',
          name: 'Lakeside Campfire',
          x: 20,
          y: 11,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'herb_moonpetal_lake_1',
          kind: 'herb_patch',
          tierId: 'moonpetal_patch',
          name: 'Moonpetal Bloom (Lv.3)',
          x: 22,
          y: 13,
          reqLevel: 3,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 18_000
        }
      ],
      portals: [
        {
          id: 'portal_mirrorlake_town',
          x: 24,
          y: 8,
          label: 'Valenhold Haven (Town)',
          targetZoneId: 'valenhold',
          targetX: 2,
          targetY: 15,
          rect: { minX: 25.1, maxX: 26, minY: 7.9, maxY: 10.1 },
          edge: 'east',
          style: 'path'
        },
        {
          id: 'portal_mirrorlake_wood',
          x: 11,
          y: 1,
          label: 'Whisperwood Grove (Woodcutting)',
          targetZoneId: 'whisperwood',
          targetX: 2,
          targetY: 10,
          rect: { minX: 10.9, maxX: 13.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_mirrorlake_starlight',
          x: 10,
          y: 12,
          label: 'Starlight Cove (Quest Zone)',
          targetZoneId: 'starlight_cove',
          targetX: 11,
          targetY: 12,
          rect: { minX: 9.0, maxX: 11.0, minY: 12.0, maxY: 12.85 },
          edge: 'north',
          style: 'path',
          requiredQuestUnlock: 'zone_starlight_cove',
          lockedHint: 'Complete "Lantern of Starlight Cove" (Sister Elara in Valenhold) to awaken this crossing!'
        }
      ]
    },
    spawns: []
  };
}

function buildWhisperwood(): ZoneBlueprint {
  const w = 26;
  const h = 18;
  const tiles = makeGrid(w, h, 'grass', 'tree');

  // Winding sunlit woodland trails
  paintRect(tiles, 1, 9, 23, 10, 'path');
  paintRect(tiles, 12, 2, 13, 16, 'path');
  // Central woodcutter clearing
  paintRect(tiles, 10, 7, 15, 11, 'path');
  paintRect(tiles, 11, 8, 12, 9, 'stone');

  // Small tranquil forest brook in NW corner
  paintRect(tiles, 2, 2, 5, 4, 'water');

  // Open South exit to Valenhold & West exit to Mirrorlake Shores
  tiles[17][12] = 'path';
  tiles[17][13] = 'path';
  tiles[9][0] = 'path';
  tiles[10][0] = 'path';

  // Scenic non-harvestable border pines
  tiles[2][16] = 'tree';
  tiles[2][23] = 'tree';
  tiles[15][3] = 'tree';
  tiles[15][22] = 'tree';

  return {
    map: {
      id: 'whisperwood',
      name: 'Whisperwood Grove',
      subtitle: 'Peaceful Zone • Timber Groves & Woodcutter Camp',
      width: w,
      height: h,
      isSafeZone: true,
      spawnX: 12,
      spawnY: 15,
      tiles,
      npcs: [
        {
          id: 'npc_woodsman',
          name: 'Forester Rowan',
          role: 'skilling_vendor',
          x: 14,
          y: 8,
          sprite: 'npc_angler',
          dialogue: 'Keep your blade sharp! Chop Oak, Birch, Willow, and Elderwood here to fuel your cooking fires.'
        }
      ],
      resourceNodes: [
        // Lv.1 Oak Trees
        {
          id: 'tree_oak_1',
          kind: 'tree',
          tierId: 'oak_tree',
          name: 'Oak Tree (Lv.1)',
          x: 7,
          y: 6,
          reqLevel: 1,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 16_000
        },
        {
          id: 'tree_oak_2',
          kind: 'tree',
          tierId: 'oak_tree',
          name: 'Oak Tree (Lv.1)',
          x: 10,
          y: 13,
          reqLevel: 1,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 16_000
        },
        {
          id: 'tree_oak_3',
          kind: 'tree',
          tierId: 'oak_tree',
          name: 'Oak Tree (Lv.1)',
          x: 16,
          y: 12,
          reqLevel: 1,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 16_000
        },
        // Lv.3 Silver Birch
        {
          id: 'tree_birch_1',
          kind: 'tree',
          tierId: 'birch_tree',
          name: 'Silver Birch (Lv.3)',
          x: 6,
          y: 13,
          reqLevel: 3,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        {
          id: 'tree_birch_2',
          kind: 'tree',
          tierId: 'birch_tree',
          name: 'Silver Birch (Lv.3)',
          x: 16,
          y: 6,
          reqLevel: 3,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        {
          id: 'tree_birch_3',
          kind: 'tree',
          tierId: 'birch_tree',
          name: 'Silver Birch (Lv.3)',
          x: 20,
          y: 7,
          reqLevel: 3,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        // Lv.5 Weeping Willow
        {
          id: 'tree_willow_1',
          kind: 'tree',
          tierId: 'willow_tree',
          name: 'Weeping Willow (Lv.5)',
          x: 8,
          y: 3,
          reqLevel: 5,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 24_000
        },
        {
          id: 'tree_willow_2',
          kind: 'tree',
          tierId: 'willow_tree',
          name: 'Weeping Willow (Lv.5)',
          x: 19,
          y: 13,
          reqLevel: 5,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 24_000
        },
        // Lv.7 Ancient Elderwood
        {
          id: 'tree_elder_1',
          kind: 'tree',
          tierId: 'elderwood_tree',
          name: 'Ancient Elderwood (Lv.7)',
          x: 21,
          y: 4,
          reqLevel: 7,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 28_000
        },
        {
          id: 'tree_elder_2',
          kind: 'tree',
          tierId: 'elderwood_tree',
          name: 'Ancient Elderwood (Lv.7)',
          x: 22,
          y: 12,
          reqLevel: 7,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 28_000
        },
        // Woodcutter Campfire Hearth
        {
          id: 'campfire_whisperwood',
          kind: 'campfire',
          tierId: 'campfire',
          name: 'Woodcutter Campfire',
          x: 11,
          y: 8,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'herb_moonpetal_wood_1',
          kind: 'herb_patch',
          tierId: 'moonpetal_patch',
          name: 'Moonpetal Bloom (Lv.3)',
          x: 5,
          y: 5,
          reqLevel: 3,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'herb_emberroot_wood_1',
          kind: 'herb_patch',
          tierId: 'emberroot_patch',
          name: 'Emberroot Cluster (Lv.5)',
          x: 18,
          y: 15,
          reqLevel: 5,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 20_000
        }
      ],
      portals: [
        {
          id: 'portal_whisperwood_town',
          x: 12,
          y: 16,
          label: 'Valenhold Haven (Town)',
          targetZoneId: 'valenhold',
          targetX: 34,
          targetY: 2,
          rect: { minX: 11.9, maxX: 14.1, minY: 17.1, maxY: 18 },
          edge: 'south',
          style: 'path'
        },
        {
          id: 'portal_whisperwood_lake',
          x: 1,
          y: 10,
          label: 'Mirrorlake Shores (Fishing)',
          targetZoneId: 'mirrorlake',
          targetX: 11,
          targetY: 2,
          rect: { minX: 0, maxX: 0.9, minY: 8.9, maxY: 11.1 },
          edge: 'west',
          style: 'path'
        }
      ]
    },
    spawns: []
  };
}

function buildStarlightCove(): ZoneBlueprint {
  const w = 24;
  const h = 16;
  const tiles = makeGrid(w, h, 'water', 'water');

  // Lush central crescent island surrounded by moonlit waters
  paintRect(tiles, 4, 3, 19, 12, 'grass');
  // Trim outer island corners for organic cove silhouette
  tiles[3][4] = 'water';
  tiles[3][5] = 'water';
  tiles[3][18] = 'water';
  tiles[3][19] = 'water';
  tiles[12][4] = 'water';
  tiles[12][19] = 'water';

  // Cobblestone Starlight Shrine & warm dirt boardwalks
  paintRect(tiles, 10, 6, 13, 8, 'stone');
  paintRect(tiles, 11, 8, 12, 13, 'path');
  paintRect(tiles, 6, 7, 17, 7, 'path');

  // Arrival South Pier + West & East Deep-Water Fishing Piers
  paintRect(tiles, 11, 13, 12, 14, 'bridge');
  paintRect(tiles, 2, 7, 4, 7, 'bridge');
  paintRect(tiles, 19, 7, 21, 7, 'bridge');
  paintRect(tiles, 11, 2, 12, 3, 'bridge');

  // Ornamental sanctuary trees
  tiles[4][6] = 'tree';
  tiles[4][17] = 'tree';
  tiles[11][6] = 'tree';
  tiles[11][17] = 'tree';

  return {
    map: {
      id: 'starlight_cove',
      name: 'Starlight Cove',
      subtitle: 'Quest-Unlocked Sanctuary • Deep Waters & Ancient Elderwoods',
      width: w,
      height: h,
      isSafeZone: true,
      spawnX: 11,
      spawnY: 13,
      tiles,
      npcs: [],
      resourceNodes: [
        // High-tier Deep Dropoff & Cove fishing spots
        {
          id: 'fish_cove_west',
          kind: 'fishing_spot',
          tierId: 'deep_fish',
          name: 'Starlight Deep (Lv.5)',
          x: 2,
          y: 6,
          reqLevel: 5,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_cove_north',
          kind: 'fishing_spot',
          tierId: 'deep_fish',
          name: 'Starlight Deep (Lv.5)',
          x: 11,
          y: 1,
          reqLevel: 5,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_cove_east',
          kind: 'fishing_spot',
          tierId: 'cove_fish',
          name: 'Moonlit Reef (Lv.3)',
          x: 21,
          y: 6,
          reqLevel: 3,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        // Rare timber groves (Weeping Willow & Ancient Elderwood)
        {
          id: 'tree_cove_willow_1',
          kind: 'tree',
          tierId: 'willow_tree',
          name: 'Weeping Willow (Lv.5)',
          x: 7,
          y: 5,
          reqLevel: 5,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 22_000
        },
        {
          id: 'tree_cove_willow_2',
          kind: 'tree',
          tierId: 'willow_tree',
          name: 'Weeping Willow (Lv.5)',
          x: 16,
          y: 5,
          reqLevel: 5,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 22_000
        },
        {
          id: 'tree_cove_elder_1',
          kind: 'tree',
          tierId: 'elderwood_tree',
          name: 'Ancient Elderwood (Lv.7)',
          x: 7,
          y: 9,
          reqLevel: 7,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 26_000
        },
        {
          id: 'tree_cove_elder_2',
          kind: 'tree',
          tierId: 'elderwood_tree',
          name: 'Ancient Elderwood (Lv.7)',
          x: 16,
          y: 9,
          reqLevel: 7,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 26_000
        },
        // Sanctuary Starlight Hearth
        {
          id: 'campfire_starlight_cove',
          kind: 'campfire',
          tierId: 'campfire',
          name: 'Starlight Sanctuary Hearth',
          x: 11,
          y: 6,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        }
      ],
      portals: [
        {
          id: 'portal_starlight_mirrorlake',
          x: 11,
          y: 14,
          label: 'Return to Mirrorlake Shores',
          targetZoneId: 'mirrorlake',
          targetX: 9,
          targetY: 13,
          rect: { minX: 10.9, maxX: 13.1, minY: 14.1, maxY: 15.0 },
          edge: 'south',
          style: 'path'
        }
      ]
    },
    spawns: []
  };
}

function buildIronpeak(): ZoneBlueprint {
  const w = 26;
  const h = 18;
  const tiles = makeGrid(w, h, 'stone', 'wall');

  // Quarry canyon terraces & rocky mining ledges
  paintRect(tiles, 2, 2, 23, 15, 'stone');
  paintRect(tiles, 3, 3, 22, 6, 'floor_crypt');
  paintRect(tiles, 10, 8, 15, 16, 'path');
  paintRect(tiles, 4, 11, 21, 13, 'path');

  // South exit gap returning to Valenhold Haven
  tiles[17][12] = 'path';
  tiles[17][13] = 'path';

  // North Alpine Pass ascending to Frostpeak Summit (2 tiles wide)
  tiles[0][12] = 'snow';
  tiles[0][13] = 'snow';
  tiles[1][12] = 'snow';
  tiles[1][13] = 'snow';
  tiles[2][12] = 'snow';
  tiles[2][13] = 'snow';

  // Decorative quarry pillars & slag lava accents near the furnace
  tiles[7][8] = 'wall';
  tiles[7][17] = 'wall';
  tiles[10][8] = 'lava_crack';

  return {
    map: {
      id: 'ironpeak',
      name: 'Ironpeak Quarry',
      subtitle: 'Peaceful Zone • Ore Veins, Rune Essence & Smithing Anvil',
      width: w,
      height: h,
      isSafeZone: true,
      spawnX: 12,
      spawnY: 15,
      tiles,
      npcs: [
        {
          id: 'npc_miner',
          name: 'Master Miner Torin',
          role: 'miner',
          x: 13,
          y: 10,
          sprite: 'npc_miner',
          dialogue: 'Strike true against the quarry seams! Bring smelted ingots to my anvil to forge warblades & charms.'
        }
      ],
      resourceNodes: [
        {
          id: 'anvil_ironpeak',
          kind: 'anvil',
          tierId: 'anvil',
          name: 'Ironpeak Furnace & Anvil',
          x: 10,
          y: 10,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'ore_copper_1',
          kind: 'ore_vein',
          tierId: 'copper_vein',
          name: 'Copper Seam (Lv.1)',
          x: 5,
          y: 13,
          reqLevel: 1,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 16_000
        },
        {
          id: 'ore_copper_2',
          kind: 'ore_vein',
          tierId: 'copper_vein',
          name: 'Copper Seam (Lv.1)',
          x: 8,
          y: 14,
          reqLevel: 1,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 16_000
        },
        {
          id: 'ore_copper_3',
          kind: 'ore_vein',
          tierId: 'copper_vein',
          name: 'Copper Seam (Lv.1)',
          x: 18,
          y: 14,
          reqLevel: 1,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 16_000
        },
        {
          id: 'ore_iron_1',
          kind: 'ore_vein',
          tierId: 'iron_vein',
          name: 'Iron Vein (Lv.3)',
          x: 4,
          y: 9,
          reqLevel: 3,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        {
          id: 'ore_iron_2',
          kind: 'ore_vein',
          tierId: 'iron_vein',
          name: 'Iron Vein (Lv.3)',
          x: 20,
          y: 9,
          reqLevel: 3,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        {
          id: 'ore_iron_3',
          kind: 'ore_vein',
          tierId: 'iron_vein',
          name: 'Iron Vein (Lv.3)',
          x: 21,
          y: 12,
          reqLevel: 3,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        {
          id: 'ore_mithril_1',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'Mithril Lode (Lv.5)',
          x: 6,
          y: 4,
          reqLevel: 5,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 24_000
        },
        {
          id: 'ore_mithril_2',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'Mithril Lode (Lv.5)',
          x: 19,
          y: 5,
          reqLevel: 5,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 24_000
        },
        {
          id: 'ore_starlight_1',
          kind: 'ore_vein',
          tierId: 'starlight_vein',
          name: 'Starlight Crystal Vein (Lv.7)',
          x: 11,
          y: 3,
          reqLevel: 7,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 28_000
        },
        {
          id: 'ore_starlight_2',
          kind: 'ore_vein',
          tierId: 'starlight_vein',
          name: 'Starlight Crystal Vein (Lv.7)',
          x: 15,
          y: 3,
          reqLevel: 7,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 28_000
        },
        {
          id: 'essence_ironpeak_1',
          kind: 'rune_essence_rock',
          tierId: 'rune_essence_rock',
          name: 'Rune Essence Monolith (Lv.1)',
          x: 15,
          y: 14,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 14_000
        },
        {
          id: 'essence_ironpeak_2',
          kind: 'rune_essence_rock',
          tierId: 'rune_essence_rock',
          name: 'Rune Essence Monolith (Lv.1)',
          x: 6,
          y: 7,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 14_000
        },
        {
          id: 'herb_emberroot_ironpeak_1',
          kind: 'herb_patch',
          tierId: 'emberroot_patch',
          name: 'Emberroot Cluster (Lv.5)',
          x: 22,
          y: 7,
          reqLevel: 5,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 20_000
        }
      ],
      portals: [
        {
          id: 'portal_ironpeak_town',
          x: 12,
          y: 16,
          label: 'Return to Valenhold Haven',
          targetZoneId: 'valenhold',
          targetX: 4,
          targetY: 2,
          rect: { minX: 11.9, maxX: 14.1, minY: 17.1, maxY: 18 },
          edge: 'south',
          style: 'path'
        },
        {
          id: 'portal_ironpeak_frostpeak',
          x: 13,
          y: 1,
          label: 'Frostpeak Summit (Lv. 22–25)',
          targetZoneId: 'frostpeak_summit',
          targetX: 6,
          targetY: 17,
          rect: { minX: 11.9, maxX: 14.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        }
      ]
    },
    spawns: []
  };
}

function buildSunscorchedDunes(): ZoneBlueprint {
  const w = 28;
  const h = 20;
  const tiles = makeGrid(w, h, 'sand', 'wall');

  // Golden desert caravan road & north alpine trail
  paintRect(tiles, 1, 8, 25, 10, 'path');
  paintRect(tiles, 13, 1, 15, 8, 'path');

  // Nomad Oasis Sanctuary stone terrace
  paintRect(tiles, 10, 6, 16, 9, 'stone');

  // Turquoise Mirage Oasis pool + wooden fishing dock
  paintRect(tiles, 9, 11, 16, 15, 'water');
  tiles[11][9] = 'sand';
  tiles[15][9] = 'sand';
  tiles[15][16] = 'sand';
  paintRect(tiles, 12, 10, 13, 11, 'bridge');

  // Sandstone obelisks & desert mesa ruins for tactical kiting
  tiles[4][7] = 'wall';
  tiles[4][8] = 'wall';
  tiles[4][19] = 'wall';
  tiles[14][4] = 'wall';
  tiles[14][21] = 'wall';
  tiles[15][21] = 'wall';

  // Open west canyons (Ashen Ruins & Ashen Citadel), east pass (Mirage Canyon), and north alpine pass
  tiles[8][0] = 'sand';
  tiles[9][0] = 'sand';
  tiles[10][0] = 'sand';
  tiles[15][0] = 'sand';
  tiles[16][0] = 'sand';
  tiles[9][27] = 'sand';
  tiles[10][27] = 'sand';
  tiles[0][13] = 'path';
  tiles[0][14] = 'path';

  return {
    map: {
      id: 'sunscorched_dunes',
      name: 'Sunscorched Dunes',
      subtitle: 'Desert Frontier • Lv. 15–18 Mirage Oasis & Nomad Camp',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 2,
      spawnY: 10,
      tiles,
      npcs: [
        {
          id: 'npc_zahra',
          name: 'Nomad Sage Zahra',
          role: 'apothecary',
          x: 13,
          y: 7,
          sprite: 'npc_zahra',
          dialogue:
            'Peace upon your steps, traveler. Brew Desert Saffron at our oasis cauldron—and beware the Sand Djinns beyond the palms!'
        }
      ],
      resourceNodes: [
        {
          id: 'cauldron_dunes',
          kind: 'cauldron',
          tierId: 'cauldron',
          name: 'Nomad Oasis Cauldron',
          x: 15,
          y: 7,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'altar_dunes',
          kind: 'rune_altar',
          tierId: 'rune_altar',
          name: 'Sunfire Runic Altar',
          x: 11,
          y: 7,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_dunes_oasis',
          kind: 'fishing_spot',
          tierId: 'oasis_fish',
          name: 'Mirage Oasis Pool (Lv.5)',
          x: 12,
          y: 12,
          reqLevel: 5,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'herb_saffron_dunes_1',
          kind: 'herb_patch',
          tierId: 'saffron_patch',
          name: 'Desert Saffron Tuft (Lv.7)',
          x: 6,
          y: 5,
          reqLevel: 7,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 22_000
        },
        {
          id: 'herb_saffron_dunes_2',
          kind: 'herb_patch',
          tierId: 'saffron_patch',
          name: 'Desert Saffron Tuft (Lv.7)',
          x: 21,
          y: 5,
          reqLevel: 7,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 22_000
        },
        {
          id: 'herb_saffron_dunes_3',
          kind: 'herb_patch',
          tierId: 'saffron_patch',
          name: 'Desert Saffron Tuft (Lv.7)',
          x: 19,
          y: 16,
          reqLevel: 7,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 22_000
        },
        {
          id: 'essence_dunes_1',
          kind: 'rune_essence_rock',
          tierId: 'pure_essence_rock',
          name: 'Pure Astral Monolith (Lv.5)',
          x: 4,
          y: 16,
          reqLevel: 5,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'essence_dunes_2',
          kind: 'rune_essence_rock',
          tierId: 'pure_essence_rock',
          name: 'Pure Astral Monolith (Lv.5)',
          x: 24,
          y: 14,
          reqLevel: 5,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 18_000
        }
      ],
      portals: [
        {
          id: 'portal_dunes_ruins',
          x: 1,
          y: 10,
          label: 'Ashen Ruins (Lv. 10–12)',
          targetZoneId: 'ruins',
          targetX: 23,
          targetY: 9,
          rect: { minX: 0, maxX: 0.9, minY: 7.9, maxY: 11.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_dunes_citadel',
          x: 1,
          y: 15,
          label: 'Ashen Citadel (Lv. 13–14)',
          targetZoneId: 'ashen_citadel',
          targetX: 25,
          targetY: 9,
          rect: { minX: 0, maxX: 0.9, minY: 14.9, maxY: 17.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_dunes_frostpeak',
          x: 14,
          y: 1,
          label: 'Frostpeak Summit (Lv. 22–25)',
          targetZoneId: 'frostpeak_summit',
          targetX: 22,
          targetY: 17,
          rect: { minX: 12.9, maxX: 15.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_dunes_mirage',
          x: 26,
          y: 9,
          label: 'Mirage Canyon (Lv. 19–21)',
          targetZoneId: 'mirage_canyon',
          targetX: 2,
          targetY: 9,
          rect: { minX: 27.1, maxX: 28, minY: 8.9, maxY: 11.1 },
          edge: 'east',
          style: 'path'
        }
      ]
    },
    spawns: [
      // Focused 3-type desert roster (5 melee vs 2 ranged)
      { templateId: 'dune_scorpion', x: 6, y: 6 },
      { templateId: 'dune_scorpion', x: 7, y: 16 },
      { templateId: 'dune_scorpion', x: 19, y: 12 },
      { templateId: 'desert_raider', x: 18, y: 6 },
      { templateId: 'desert_raider', x: 19, y: 16 },
      { templateId: 'sand_djinn', x: 22, y: 6 },
      { templateId: 'sand_djinn', x: 24, y: 14 }
    ]
  };
}

function buildFrostpeakSummit(): ZoneBlueprint {
  const w = 28;
  const h = 20;
  const tiles = makeGrid(w, h, 'snow', 'wall');

  // Walkable frozen alpine glacier lake in the center basin
  paintRect(tiles, 10, 8, 17, 13, 'ice');
  tiles[8][10] = 'snow';
  tiles[8][17] = 'snow';
  tiles[13][10] = 'snow';
  tiles[13][17] = 'snow';

  // Summit Watch Stone Terrace (North Sanctuary overlook)
  paintRect(tiles, 11, 3, 16, 6, 'stone');

  // Snow-dusted stone trails ascending from Ironpeak (SW) & Dunes (SE)
  paintRect(tiles, 5, 14, 7, 18, 'stone');
  paintRect(tiles, 21, 14, 23, 18, 'stone');
  paintRect(tiles, 7, 14, 21, 15, 'snow');

  // Alpine crags & pine silhouettes framing the battlefield
  tiles[6][8] = 'wall';
  tiles[6][19] = 'wall';
  tiles[11][5] = 'tree';
  tiles[12][22] = 'tree';
  tiles[4][3] = 'tree';
  tiles[4][24] = 'tree';

  // Open southern passes (2 tiles wide each), north-east Glacier Ridge pass, & eastern Obsidian Caldera pass
  tiles[19][5] = 'snow';
  tiles[19][6] = 'snow';
  tiles[19][21] = 'snow';
  tiles[19][22] = 'snow';
  tiles[0][21] = 'snow';
  tiles[0][22] = 'snow';
  tiles[1][21] = 'snow';
  tiles[1][22] = 'snow';
  tiles[9][27] = 'stone';
  tiles[10][27] = 'stone';
  tiles[9][26] = 'stone';
  tiles[10][26] = 'stone';

  return {
    map: {
      id: 'frostpeak_summit',
      name: 'Frostpeak Summit',
      subtitle: 'Alpine Proving Grounds • Lv. 22–25 Frost Yetis & Glacier Wyrms',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 6,
      spawnY: 17,
      tiles,
      npcs: [
        {
          id: 'npc_eirik',
          name: 'Frostwarden Eirik',
          role: 'explorer',
          x: 13,
          y: 5,
          sprite: 'npc_eirik',
          dialogue:
            'The summit wind cuts deep, hero. Warm your hands by the watch fire, attune runes at our altar, and watch the frozen lake for Glacier Wyrms!'
        }
      ],
      resourceNodes: [
        {
          id: 'altar_frostpeak',
          kind: 'rune_altar',
          tierId: 'rune_altar',
          name: 'Frostpeak Runic Altar',
          x: 15,
          y: 5,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'campfire_frostpeak',
          kind: 'campfire',
          tierId: 'campfire',
          name: 'Alpine Watch Hearth',
          x: 12,
          y: 5,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'herb_frostbloom_1',
          kind: 'herb_patch',
          tierId: 'frostbloom_patch',
          name: 'Frostbloom Blossom (Lv.9)',
          x: 4,
          y: 6,
          reqLevel: 9,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 25_000
        },
        {
          id: 'herb_frostbloom_2',
          kind: 'herb_patch',
          tierId: 'frostbloom_patch',
          name: 'Frostbloom Blossom (Lv.9)',
          x: 23,
          y: 6,
          reqLevel: 9,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 25_000
        },
        {
          id: 'herb_frostbloom_3',
          kind: 'herb_patch',
          tierId: 'frostbloom_patch',
          name: 'Frostbloom Blossom (Lv.9)',
          x: 8,
          y: 14,
          reqLevel: 9,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 25_000
        },
        {
          id: 'essence_frostpeak_1',
          kind: 'rune_essence_rock',
          tierId: 'pure_essence_rock',
          name: 'Pure Astral Monolith (Lv.5)',
          x: 3,
          y: 13,
          reqLevel: 5,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'essence_frostpeak_2',
          kind: 'rune_essence_rock',
          tierId: 'pure_essence_rock',
          name: 'Pure Astral Monolith (Lv.5)',
          x: 24,
          y: 13,
          reqLevel: 5,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'ore_starlight_frostpeak',
          kind: 'ore_vein',
          tierId: 'starlight_vein',
          name: 'Starlight Crystal Vein (Lv.7)',
          x: 14,
          y: 2,
          reqLevel: 7,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 28_000
        }
      ],
      portals: [
        {
          id: 'portal_frostpeak_ironpeak',
          x: 6,
          y: 18,
          label: 'Ironpeak Quarry (Mining)',
          targetZoneId: 'ironpeak',
          targetX: 13,
          targetY: 2,
          rect: { minX: 4.9, maxX: 7.1, minY: 19.1, maxY: 20 },
          edge: 'south',
          style: 'path'
        },
        {
          id: 'portal_frostpeak_dunes',
          x: 22,
          y: 18,
          label: 'Sunscorched Dunes (Lv. 15–18)',
          targetZoneId: 'sunscorched_dunes',
          targetX: 14,
          targetY: 2,
          rect: { minX: 20.9, maxX: 23.1, minY: 19.1, maxY: 20 },
          edge: 'south',
          style: 'path'
        },
        {
          id: 'portal_frostpeak_glacier',
          x: 21,
          y: 1,
          label: 'Glacier Ridge (Lv. 26–29)',
          targetZoneId: 'glacier_ridge',
          targetX: 2,
          targetY: 10,
          rect: { minX: 20.9, maxX: 23.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_frostpeak_caldera',
          x: 26,
          y: 10,
          label: 'Obsidian Caldera (Lv. 30–34)',
          targetZoneId: 'obsidian_caldera',
          targetX: 2,
          targetY: 10,
          rect: { minX: 27.1, maxX: 28, minY: 8.9, maxY: 11.1 },
          edge: 'east',
          style: 'path'
        }
      ]
    },
    spawns: [
      // Focused 3-type alpine roster (5 melee vs 2 ranged)
      { templateId: 'frost_yeti', x: 5, y: 9 },
      { templateId: 'frost_yeti', x: 9, y: 16 },
      { templateId: 'frost_yeti', x: 19, y: 15 },
      { templateId: 'frost_berserker', x: 8, y: 7 },
      { templateId: 'frost_berserker', x: 19, y: 8 },
      { templateId: 'glacier_wyrm', x: 12, y: 10 },
      { templateId: 'glacier_wyrm', x: 16, y: 11 }
    ]
  };
}

function buildObsidianCaldera(): ZoneBlueprint {
  const w = 28;
  const h = 20;
  const tiles = makeGrid(w, h, 'floor_crypt', 'wall');

  // Volcanic obsidian highway from west entrance across the magma basin
  paintRect(tiles, 1, 9, 26, 11, 'stone');
  paintRect(tiles, 10, 4, 24, 15, 'floor_crypt');
  paintRect(tiles, 13, 8, 19, 12, 'stone'); // Central Caldera Crucible

  // Glowing molten magma pools framing the arena (rendered as glowing lava by caldera biome)
  paintRect(tiles, 7, 3, 10, 5, 'water');
  paintRect(tiles, 7, 14, 10, 16, 'water');
  paintRect(tiles, 21, 3, 24, 5, 'water');
  paintRect(tiles, 21, 14, 24, 16, 'water');

  // Basalt pillars providing tactical cover against Pyro Acolyte volleys
  tiles[6][13] = 'wall';
  tiles[6][19] = 'wall';
  tiles[13][13] = 'wall';
  tiles[13][19] = 'wall';

  // Open west pass (Frostpeak), north pass (Glacier Ridge), and east pass (Caldera Core)
  tiles[9][0] = 'stone';
  tiles[10][0] = 'stone';
  tiles[0][13] = 'stone';
  tiles[0][14] = 'stone';
  tiles[1][13] = 'stone';
  tiles[1][14] = 'stone';
  tiles[9][27] = 'stone';
  tiles[10][27] = 'stone';

  return {
    map: {
      id: 'obsidian_caldera',
      name: 'Obsidian Caldera',
      subtitle: '2nd Job Volcanic Rim • Lv. 30–34 Magma Hounds & Pyro Acolytes',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 2,
      spawnY: 10,
      tiles,
      npcs: [],
      resourceNodes: [
        {
          id: 'campfire_caldera',
          kind: 'campfire',
          tierId: 'campfire',
          name: 'Caldera Watch Brazier',
          x: 4,
          y: 8,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'ore_starlight_caldera',
          kind: 'ore_vein',
          tierId: 'starlight_vein',
          name: 'Caldera Starlight Vein (Lv.7)',
          x: 4,
          y: 13,
          reqLevel: 7,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 26_000
        },
        {
          id: 'herb_emberroot_caldera',
          kind: 'herb_patch',
          tierId: 'emberroot_patch',
          name: 'Caldera Emberroot Patch (Lv.6)',
          x: 6,
          y: 7,
          reqLevel: 6,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 20_000
        }
      ],
      portals: [
        {
          id: 'portal_caldera_frostpeak',
          x: 1,
          y: 10,
          label: 'Frostpeak Summit (Lv. 22–25)',
          targetZoneId: 'frostpeak_summit',
          targetX: 25,
          targetY: 10,
          rect: { minX: 0, maxX: 0.9, minY: 8.9, maxY: 11.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_caldera_glacier',
          x: 13,
          y: 1,
          label: 'Glacier Ridge (Lv. 26–29)',
          targetZoneId: 'glacier_ridge',
          targetX: 25,
          targetY: 10,
          rect: { minX: 12.9, maxX: 15.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_caldera_core',
          x: 26,
          y: 10,
          label: 'Caldera Core (Lv. 35–40)',
          targetZoneId: 'caldera_core',
          targetX: 2,
          targetY: 10,
          rect: { minX: 27.1, maxX: 28, minY: 8.9, maxY: 11.1 },
          edge: 'east',
          style: 'path'
        }
      ]
    },
    spawns: [
      // Focused 3-type volcanic rim roster (5 melee vs 2 ranged)
      { templateId: 'caldera_magma_hound', x: 11, y: 7 },
      { templateId: 'caldera_magma_hound', x: 12, y: 14 },
      { templateId: 'caldera_magma_hound', x: 18, y: 6 },
      { templateId: 'caldera_ash_sentinel', x: 15, y: 10 },
      { templateId: 'caldera_ash_sentinel', x: 20, y: 13 },
      { templateId: 'caldera_pyro_acolyte', x: 16, y: 5 },
      { templateId: 'caldera_pyro_acolyte', x: 23, y: 12 }
    ]
  };
}

// ==================== NEW SEPARATED COMBAT PROGRESSION ZONES ====================

function buildBriarwoodThicket(): ZoneBlueprint {
  const w = 28;
  const h = 20;
  const tiles = makeGrid(w, h, 'grass', 'tree');

  paintRect(tiles, 1, 9, 22, 10, 'path');
  paintRect(tiles, 13, 9, 14, 18, 'path');
  paintRect(tiles, 4, 3, 7, 5, 'water'); // Shaded woodland spring

  // Woodland cover clusters
  tiles[5][11] = 'tree';
  tiles[5][12] = 'tree';
  tiles[6][18] = 'tree';
  tiles[13][8] = 'tree';
  tiles[14][20] = 'tree';
  tiles[15][20] = 'tree';

  // Open west (Whispering Meadows) and south (Goblin Outpost) passes
  tiles[9][0] = 'path';
  tiles[10][0] = 'path';
  tiles[19][13] = 'path';
  tiles[19][14] = 'path';

  return {
    map: {
      id: 'briarwood_thicket',
      name: 'Briarwood Thicket',
      subtitle: 'Thorny Woodland • Lv. 3–4 Timber Wolves, Briar Spiders & Brutes',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 2,
      spawnY: 9,
      tiles,
      npcs: [],
      resourceNodes: [
        {
          id: 'herb_moonpetal_briar_1',
          kind: 'herb_patch',
          tierId: 'moonpetal_patch',
          name: 'Moonpetal Bloom (Lv.3)',
          x: 23,
          y: 5,
          reqLevel: 3,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'herb_sunleaf_briar_1',
          kind: 'herb_patch',
          tierId: 'sunleaf_patch',
          name: 'Sunleaf Herb Patch (Lv.1)',
          x: 4,
          y: 15,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 14_000
        }
      ],
      portals: [
        {
          id: 'portal_briarwood_meadows',
          x: 1,
          y: 9,
          label: 'Whispering Meadows (Lv. 1–2)',
          targetZoneId: 'meadows',
          targetX: 25,
          targetY: 9,
          rect: { minX: 0, maxX: 0.9, minY: 8.9, maxY: 11.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_briarwood_goblin',
          x: 13,
          y: 18,
          label: 'Goblin Outpost (Lv. 5–6)',
          targetZoneId: 'goblin_outpost',
          targetX: 13,
          targetY: 2,
          rect: { minX: 12.9, maxX: 15.1, minY: 19.1, maxY: 20 },
          edge: 'south',
          style: 'path'
        }
      ]
    },
    spawns: [
      // Focused 3-type woodland predator roster (4 melee vs 2 ranged)
      { templateId: 'timber_wolf', x: 8, y: 6 },
      { templateId: 'timber_wolf', x: 20, y: 6 },
      { templateId: 'moss_troll', x: 16, y: 13 },
      { templateId: 'moss_troll', x: 22, y: 14 },
      { templateId: 'briar_spider', x: 7, y: 14 },
      { templateId: 'briar_spider', x: 19, y: 11 }
    ]
  };
}

function buildGoblinOutpost(): ZoneBlueprint {
  const w = 28;
  const h = 20;
  const tiles = makeGrid(w, h, 'grass', 'tree');

  // Beaten raider stockade dirt clearing
  paintRect(tiles, 6, 4, 22, 15, 'path');
  paintRect(tiles, 13, 1, 14, 15, 'path');
  paintRect(tiles, 1, 9, 22, 10, 'path');
  paintRect(tiles, 12, 8, 16, 11, 'stone'); // Central raider firepit plaza

  // Palisade timber barricades
  tiles[5][9] = 'wall';
  tiles[5][10] = 'wall';
  tiles[5][18] = 'wall';
  tiles[5][19] = 'wall';
  tiles[14][9] = 'wall';
  tiles[14][19] = 'wall';

  // Open north (Briarwood Thicket) and west (Sunken Catacombs) exits
  tiles[0][13] = 'path';
  tiles[0][14] = 'path';
  tiles[9][0] = 'path';
  tiles[10][0] = 'path';

  return {
    map: {
      id: 'goblin_outpost',
      name: 'Goblin Outpost',
      subtitle: 'Raider Stockade • Lv. 5–6 Goblin Footmen & Raiders',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 13,
      spawnY: 2,
      tiles,
      npcs: [],
      resourceNodes: [
        {
          id: 'campfire_goblin_outpost',
          kind: 'campfire',
          tierId: 'campfire',
          name: 'Raider Campfire',
          x: 14,
          y: 9,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        }
      ],
      portals: [
        {
          id: 'portal_goblin_briarwood',
          x: 13,
          y: 1,
          label: 'Briarwood Thicket (Lv. 3–4)',
          targetZoneId: 'briarwood_thicket',
          targetX: 13,
          targetY: 17,
          rect: { minX: 12.9, maxX: 15.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_goblin_catacombs',
          x: 1,
          y: 9,
          label: 'Sunken Catacombs (Lv. 7–9)',
          targetZoneId: 'sunken_catacombs',
          targetX: 25,
          targetY: 9,
          rect: { minX: 0, maxX: 0.9, minY: 8.9, maxY: 11.1 },
          edge: 'west',
          style: 'path'
        }
      ]
    },
    spawns: [
      // Focused 2-type goblin camp (4 melee vs 2 ranged)
      { templateId: 'goblin_cutthroat', x: 8, y: 7 },
      { templateId: 'goblin_cutthroat', x: 19, y: 7 },
      { templateId: 'goblin_cutthroat', x: 10, y: 13 },
      { templateId: 'goblin_cutthroat', x: 19, y: 13 },
      { templateId: 'goblin_scout', x: 23, y: 9 },
      { templateId: 'goblin_scout', x: 15, y: 15 }
    ]
  };
}

function buildSunkenCatacombs(): ZoneBlueprint {
  const w = 28;
  const h = 20;
  const tiles = makeGrid(w, h, 'floor_crypt', 'wall');

  // Ancient subterranean bone-crypt chambers
  paintRect(tiles, 1, 9, 26, 10, 'stone');
  paintRect(tiles, 6, 4, 21, 15, 'floor_crypt');
  paintRect(tiles, 12, 7, 15, 12, 'stone');

  // Crypt columns
  tiles[6][9] = 'wall';
  tiles[6][18] = 'wall';
  tiles[13][9] = 'wall';
  tiles[13][18] = 'wall';

  // Open east (Goblin Outpost) and west (Ashen Ruins) dungeon passages
  tiles[9][27] = 'stone';
  tiles[10][27] = 'stone';
  tiles[9][0] = 'stone';
  tiles[10][0] = 'stone';

  return {
    map: {
      id: 'sunken_catacombs',
      name: 'Sunken Catacombs',
      subtitle: 'Undead Crypt Dungeon • Lv. 7–9 Skeleton Swordsmen, Crypt Guards & Archers',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 25,
      spawnY: 9,
      tiles,
      npcs: [],
      resourceNodes: [
        {
          id: 'essence_catacombs_1',
          kind: 'rune_essence_rock',
          tierId: 'rune_essence_rock',
          name: 'Catacomb Rune Monolith (Lv.1)',
          x: 13,
          y: 16,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 14_000
        }
      ],
      portals: [
        {
          id: 'portal_catacombs_goblin',
          x: 26,
          y: 9,
          label: 'Goblin Outpost (Lv. 5–6)',
          targetZoneId: 'goblin_outpost',
          targetX: 2,
          targetY: 9,
          rect: { minX: 27.1, maxX: 28, minY: 8.9, maxY: 11.1 },
          edge: 'east',
          style: 'path'
        },
        {
          id: 'portal_catacombs_ruins',
          x: 1,
          y: 9,
          label: 'Ashen Ruins (Lv. 10–12)',
          targetZoneId: 'ruins',
          targetX: 23,
          targetY: 4,
          rect: { minX: 0, maxX: 0.9, minY: 8.9, maxY: 11.1 },
          edge: 'west',
          style: 'path'
        }
      ]
    },
    spawns: [
      // Dedicated Skeleton Dungeon area (3 skeleton archetypes: 5 melee vs 2 ranged)
      { templateId: 'meadow_skeleton', x: 14, y: 9 },
      { templateId: 'meadow_skeleton', x: 7, y: 6 },
      { templateId: 'meadow_skeleton', x: 20, y: 6 },
      { templateId: 'crypt_skeleton', x: 10, y: 14 },
      { templateId: 'crypt_skeleton', x: 21, y: 13 },
      { templateId: 'bone_archer', x: 15, y: 5 },
      { templateId: 'bone_archer', x: 18, y: 15 }
    ]
  };
}

function buildAshenCitadel(): ZoneBlueprint {
  const w = 28;
  const h = 20;
  const tiles = makeGrid(w, h, 'floor_sanctum', 'wall');

  paintRect(tiles, 12, 1, 15, 17, 'stone');
  paintRect(tiles, 5, 8, 26, 11, 'stone');

  // Bastion obsidian columns & scorched fissures
  tiles[5][8] = 'wall';
  tiles[5][19] = 'wall';
  tiles[14][8] = 'wall';
  tiles[14][19] = 'wall';
  tiles[7][11] = 'lava_crack';
  tiles[12][17] = 'lava_crack';

  // Open north (Ashen Ruins) and east (Sunscorched Dunes) gates
  tiles[0][13] = 'stone';
  tiles[0][14] = 'stone';
  tiles[9][27] = 'sand';
  tiles[10][27] = 'sand';

  return {
    map: {
      id: 'ashen_citadel',
      name: 'Ashen Citadel',
      subtitle: 'Cursed Sanctum Keep • Lv. 13–14 Crypt Dreadblades & Ashen Golems',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 13,
      spawnY: 2,
      tiles,
      npcs: [],
      resourceNodes: [
        {
          id: 'herb_emberroot_citadel_1',
          kind: 'herb_patch',
          tierId: 'emberroot_patch',
          name: 'Emberroot Cluster (Lv.5)',
          x: 5,
          y: 15,
          reqLevel: 5,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 20_000
        }
      ],
      portals: [
        {
          id: 'portal_citadel_ruins',
          x: 13,
          y: 1,
          label: 'Ashen Ruins (Lv. 10–12)',
          targetZoneId: 'ruins',
          targetX: 11,
          targetY: 17,
          rect: { minX: 12.9, maxX: 15.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_citadel_dunes',
          x: 26,
          y: 9,
          label: 'Sunscorched Dunes (Lv. 15–18)',
          targetZoneId: 'sunscorched_dunes',
          targetX: 2,
          targetY: 15,
          rect: { minX: 27.1, maxX: 28, minY: 8.9, maxY: 11.1 },
          edge: 'east',
          style: 'path'
        }
      ]
    },
    spawns: [
      // Focused 2-type heavy melee fortress (6 melee)
      { templateId: 'dread_knight', x: 8, y: 7 },
      { templateId: 'dread_knight', x: 19, y: 7 },
      { templateId: 'dread_knight', x: 9, y: 14 },
      { templateId: 'dread_knight', x: 20, y: 14 },
      { templateId: 'iron_golem', x: 14, y: 10 },
      { templateId: 'iron_golem', x: 22, y: 10 }
    ]
  };
}

function buildMirageCanyon(): ZoneBlueprint {
  const w = 28;
  const h = 20;
  const tiles = makeGrid(w, h, 'sand', 'wall');

  paintRect(tiles, 1, 9, 24, 10, 'path');
  paintRect(tiles, 13, 1, 14, 16, 'path');
  paintRect(tiles, 4, 13, 7, 15, 'water'); // Desert mirage spring

  // Sandstone spires
  tiles[5][8] = 'wall';
  tiles[5][19] = 'wall';
  tiles[14][18] = 'wall';
  tiles[14][19] = 'wall';

  // Open west (Sunscorched Dunes) and north (Frostpeak Summit) passes
  tiles[9][0] = 'sand';
  tiles[10][0] = 'sand';
  tiles[0][13] = 'path';
  tiles[0][14] = 'path';

  return {
    map: {
      id: 'mirage_canyon',
      name: 'Mirage Canyon',
      subtitle: 'Red-Sand Badlands • Lv. 19–21 Mirage Stalkers & Sand Djinns',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 2,
      spawnY: 9,
      tiles,
      npcs: [],
      resourceNodes: [
        {
          id: 'herb_saffron_mirage_1',
          kind: 'herb_patch',
          tierId: 'desert_saffron_patch',
          name: 'Desert Saffron Blossom (Lv.7)',
          x: 23,
          y: 15,
          reqLevel: 7,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 22_000
        }
      ],
      portals: [
        {
          id: 'portal_mirage_dunes',
          x: 1,
          y: 9,
          label: 'Sunscorched Dunes (Lv. 15–18)',
          targetZoneId: 'sunscorched_dunes',
          targetX: 25,
          targetY: 9,
          rect: { minX: 0, maxX: 0.9, minY: 8.9, maxY: 11.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_mirage_frostpeak',
          x: 13,
          y: 1,
          label: 'Frostpeak Summit (Lv. 22–25)',
          targetZoneId: 'frostpeak_summit',
          targetX: 22,
          targetY: 17,
          rect: { minX: 12.9, maxX: 15.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        }
      ]
    },
    spawns: [
      // Focused 2-type canyon roster (4 melee vs 2 ranged)
      { templateId: 'mirage_stalker', x: 8, y: 6 },
      { templateId: 'mirage_stalker', x: 19, y: 6 },
      { templateId: 'mirage_stalker', x: 10, y: 14 },
      { templateId: 'mirage_stalker', x: 20, y: 13 },
      { templateId: 'sand_djinn', x: 15, y: 11 },
      { templateId: 'sand_djinn', x: 23, y: 9 }
    ]
  };
}

function buildGlacierRidge(): ZoneBlueprint {
  const w = 28;
  const h = 20;
  const tiles = makeGrid(w, h, 'snow', 'wall');

  paintRect(tiles, 1, 9, 26, 10, 'stone');
  paintRect(tiles, 9, 6, 18, 13, 'ice');
  tiles[6][9] = 'snow';
  tiles[6][18] = 'snow';
  tiles[13][9] = 'snow';
  tiles[13][18] = 'snow';

  // Frozen spire cover
  tiles[4][7] = 'wall';
  tiles[4][20] = 'wall';
  tiles[15][7] = 'wall';
  tiles[15][20] = 'wall';

  // Open west (Frostpeak Summit) and east (Obsidian Caldera) alpine passes
  tiles[9][0] = 'snow';
  tiles[10][0] = 'snow';
  tiles[9][27] = 'stone';
  tiles[10][27] = 'stone';

  return {
    map: {
      id: 'glacier_ridge',
      name: 'Glacier Ridge',
      subtitle: 'Frozen Vanguard Pass • Lv. 26–29 Rime Knights & Glacier Wyrms',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 2,
      spawnY: 10,
      tiles,
      npcs: [],
      resourceNodes: [
        {
          id: 'herb_frostbloom_glacier_1',
          kind: 'herb_patch',
          tierId: 'frostbloom_patch',
          name: 'Frostbloom Blossom (Lv.9)',
          x: 5,
          y: 15,
          reqLevel: 9,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 25_000
        }
      ],
      portals: [
        {
          id: 'portal_glacier_frostpeak',
          x: 1,
          y: 10,
          label: 'Frostpeak Summit (Lv. 22–25)',
          targetZoneId: 'frostpeak_summit',
          targetX: 21,
          targetY: 2,
          rect: { minX: 0, maxX: 0.9, minY: 8.9, maxY: 11.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_glacier_caldera',
          x: 26,
          y: 10,
          label: 'Obsidian Caldera (Lv. 30–34)',
          targetZoneId: 'obsidian_caldera',
          targetX: 14,
          targetY: 2,
          rect: { minX: 27.1, maxX: 28, minY: 8.9, maxY: 11.1 },
          edge: 'east',
          style: 'path'
        }
      ]
    },
    spawns: [
      // Focused 2-type high-alpine roster (4 melee vs 2 ranged)
      { templateId: 'rime_knight', x: 8, y: 6 },
      { templateId: 'rime_knight', x: 19, y: 6 },
      { templateId: 'rime_knight', x: 9, y: 14 },
      { templateId: 'rime_knight', x: 20, y: 14 },
      { templateId: 'glacier_wyrm', x: 14, y: 10 },
      { templateId: 'glacier_wyrm', x: 22, y: 10 }
    ]
  };
}

function buildCalderaCore(): ZoneBlueprint {
  const w = 28;
  const h = 20;
  const tiles = makeGrid(w, h, 'floor_sanctum', 'wall');

  paintRect(tiles, 1, 9, 22, 11, 'stone');
  paintRect(tiles, 8, 4, 24, 15, 'floor_crypt');
  paintRect(tiles, 14, 7, 22, 12, 'stone');

  // Molten lava chasms (rendered as animated magma by caldera biome)
  paintRect(tiles, 6, 3, 8, 5, 'water');
  paintRect(tiles, 6, 14, 8, 16, 'water');
  paintRect(tiles, 23, 3, 25, 5, 'water');
  paintRect(tiles, 23, 14, 25, 16, 'water');

  tiles[6][12] = 'wall';
  tiles[13][12] = 'wall';
  tiles[6][18] = 'lava_crack';
  tiles[13][18] = 'lava_crack';

  // Open west pass back to Obsidian Caldera
  tiles[9][0] = 'stone';
  tiles[10][0] = 'stone';

  return {
    map: {
      id: 'caldera_core',
      name: 'Caldera Core',
      subtitle: 'Volcanic Apex Lair • Lv. 35–40 Ash Sentinels & Infernal Behemoths',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 2,
      spawnY: 10,
      tiles,
      npcs: [],
      resourceNodes: [
        {
          id: 'ore_starlight_core',
          kind: 'ore_vein',
          tierId: 'starlight_vein',
          name: 'Caldera Core Starlight Vein (Lv.7)',
          x: 4,
          y: 7,
          reqLevel: 7,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 26_000
        }
      ],
      portals: [
        {
          id: 'portal_core_caldera',
          x: 1,
          y: 10,
          label: 'Obsidian Caldera (Lv. 30–34)',
          targetZoneId: 'obsidian_caldera',
          targetX: 25,
          targetY: 10,
          rect: { minX: 0, maxX: 0.9, minY: 8.9, maxY: 11.1 },
          edge: 'west',
          style: 'path'
        }
      ]
    },
    spawns: [
      // Focused 2-type volcanic endgame apex (6 melee)
      { templateId: 'caldera_ash_sentinel', x: 9, y: 6 },
      { templateId: 'caldera_ash_sentinel', x: 9, y: 14 },
      { templateId: 'caldera_ash_sentinel', x: 16, y: 6 },
      { templateId: 'caldera_ash_sentinel', x: 16, y: 14 },
      { templateId: 'caldera_infernal_behemoth', x: 19, y: 9 },
      { templateId: 'caldera_infernal_behemoth', x: 22, y: 12 }
    ]
  };
}

export const TUTORIAL_ISLAND_ZONE_ID = 'tutorial_island';

function buildTutorialIsland(): ZoneBlueprint {
  const w = 28;
  const h = 18;
  const tiles = makeGrid(w, h, 'grass', 'tree');

  // Sunlit starter path from west landing glade to east harbor shore
  paintRect(tiles, 2, 9, 20, 10, 'path');

  // North-center cobbled Combat Training Yard
  paintRect(tiles, 10, 4, 17, 7, 'stone');
  paintRect(tiles, 12, 8, 14, 8, 'path');

  // South-center Skilling Glade & sparkling tidepool
  paintRect(tiles, 9, 12, 15, 15, 'grass');
  paintRect(tiles, 11, 11, 13, 12, 'path');
  paintRect(tiles, 16, 13, 18, 15, 'water');

  // Scenic coastal shore, open harbor bay, wooden pier & walkable moored sailboat deck!
  paintRect(tiles, 20, 1, 20, 16, 'sand');
  paintRect(tiles, 21, 0, 27, 17, 'water');
  // Wooden Harbor Pier (x=21..23) + Moored Valenhold Sailboat boarding deck (x=24..25)
  paintRect(tiles, 21, 9, 25, 10, 'bridge');

  // Gentle decorative trees keeping plenty of open room
  tiles[3][5] = 'tree';
  tiles[4][7] = 'tree';
  tiles[13][5] = 'tree';
  tiles[14][6] = 'tree';

  return {
    map: {
      id: TUTORIAL_ISLAND_ZONE_ID,
      name: 'Starfall Isle',
      subtitle: 'Tutorial Island • Learn Controls, Combat, Abilities & Skills',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 4,
      spawnY: 9,
      tiles,
      npcs: [
        {
          id: 'npc_tutorial_guide',
          name: 'Guide Lyra',
          role: 'explorer',
          x: 6,
          y: 7,
          sprite: 'npc_pq',
          dialogue:
            'Welcome to Starfall Isle! Practice moving, attacking, casting Beginner abilities, and trying Life Skills — then walk east onto the harbor sailboat to journey to Valenhold Haven (or skip anytime).'
        }
      ],
      resourceNodes: [
        {
          id: 'tutorial_herb_1',
          kind: 'herb_patch',
          tierId: 'sunleaf_patch',
          name: 'Sunleaf Herbs',
          x: 10,
          y: 14,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 6_000
        },
        {
          id: 'tutorial_essence_1',
          kind: 'rune_essence_rock',
          tierId: 'rune_essence_rock',
          name: 'Starfall Runes',
          x: 15,
          y: 14,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 6_000
        },
        {
          id: 'tutorial_campfire_1',
          kind: 'campfire',
          tierId: 'campfire',
          name: 'Isle Campfire',
          x: 7,
          y: 13,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        }
      ],
      portals: [
        {
          id: 'portal_tutorial_to_valenhold',
          x: 24,
          y: 9,
          label: 'Valenhold Sailboat',
          targetZoneId: 'valenhold',
          targetX: VALENHOLD_HARBOR_SPAWN.x,
          targetY: VALENHOLD_HARBOR_SPAWN.y,
          rect: { minX: 24.3, maxX: 26.0, minY: 8.85, maxY: 11.15 },
          edge: 'east',
          style: 'boat'
        }
      ]
    },
    spawns: [
      { templateId: 'tutorial_dummy', x: 12, y: 5 },
      { templateId: 'tutorial_dummy', x: 15, y: 5 },
      { templateId: 'tutorial_slime', x: 15, y: 7 }
    ]
  };
}

function makeInteriorRoom(
  id: string,
  name: string,
  subtitle: string,
  w: number,
  h: number,
  floorTile: TileType,
  exitX: number,
  exitY: number,
  customize?: (tiles: TileType[][]) => void,
  npcs: ZoneMapData['npcs'] = [],
  resourceNodes: ZoneMapData['resourceNodes'] = []
): ZoneBlueprint {
  const tiles = makeGrid(w, h, floorTile, 'wall');
  const doorLeft = Math.floor(w / 2) - 1;
  const doorRight = doorLeft + 1;
  // Cut open south exit doorway + plush entry carpet runner
  tiles[h - 1][doorLeft] = 'bridge';
  tiles[h - 1][doorRight] = 'bridge';
  paintRect(tiles, doorLeft, Math.max(3, h - 5), doorRight, h - 2, 'bridge');
  customize?.(tiles);
  return {
    map: {
      id,
      name,
      subtitle,
      width: w,
      height: h,
      isSafeZone: true,
      isInterior: true,
      spawnX: doorLeft + 0.5,
      spawnY: h - 3,
      tiles,
      npcs,
      resourceNodes,
      portals: [
        {
          id: `portal_exit_${id}`,
          x: doorLeft,
          y: h - 2,
          label: 'Exit to Valenhold Haven',
          targetZoneId: 'valenhold',
          targetX: exitX,
          targetY: exitY,
          rect: { minX: doorLeft - 0.1, maxX: doorRight + 1.1, minY: h - 0.9, maxY: h },
          edge: 'south',
          style: 'door'
        }
      ]
    },
    spawns: []
  };
}

function buildValenholdBankInterior(): ZoneBlueprint {
  return makeInteriorRoom(
    'valenhold_bank',
    'Valenhold Royal Bank',
    'Safe Vault • Speak with Vaultkeeper Cedric to Store & Withdraw Items',
    16,
    12,
    'stone',
    9,
    13,
    (tiles) => {
      // Grand crimson royal runner from south doorway right up to Cedric's teller counter
      paintRect(tiles, 7, 5, 8, 10, 'bridge');
      // Solid mahogany teller flank wings (leaving open central teller window at x=7..8 so heroes walk right up!)
      paintRect(tiles, 4, 5, 6, 5, 'wall');
      paintRect(tiles, 9, 5, 11, 5, 'wall');
    },
    [
      {
        id: 'npc_banker',
        name: 'Vaultkeeper Cedric',
        role: 'banker',
        x: 8,
        y: 4,
        sprite: 'npc_banker',
        dialogue:
          'Welcome inside the Valenhold Royal Bank! Store up to 60 stacks of gear, fish, timber, and scrolls safely in your vault.'
      }
    ]
  );
}

function buildValenholdForgeInterior(): ZoneBlueprint {
  return makeInteriorRoom(
    'valenhold_forge',
    "Orin's Smithy (Forge)",
    'Master Forge Interior • Speak with Orin to Enhance Gear (+10) & Apply Scrolls',
    14,
    11,
    'stone',
    14,
    7,
    (tiles) => {
      paintRect(tiles, 5, 3, 8, 6, 'path');
      paintRect(tiles, 6, 7, 7, 9, 'bridge');
    },
    [
      {
        id: 'npc_blacksmith',
        name: 'Orin the Forgemaster',
        role: 'blacksmith',
        x: 6,
        y: 4,
        sprite: 'npc_blacksmith',
        dialogue:
          'Welcome to my Smithy! Bring Starlight Stones, Scrolls, and gold—I will temper your gear up to +10 right beside my anvil.'
      }
    ],
    [
      {
        id: 'anvil_valenhold_forge',
        kind: 'anvil',
        tierId: 'anvil',
        name: "Forgemaster's Indoor Anvil",
        x: 8,
        y: 4,
        reqLevel: 1,
        hp: 1,
        maxHp: 1,
        depletedUntil: 0,
        respawnMs: 0
      }
    ]
  );
}

function buildValenholdPetSanctuaryInterior(): ZoneBlueprint {
  return makeInteriorRoom(
    'valenhold_pet_sanctuary',
    'Valenhold Pet Sanctuary',
    'Companion Lodge & Royal Stables • Speak with Keeper Willow for Pets & Mounts',
    16,
    12,
    'path',
    6,
    22,
    (tiles) => {
      // Sunlit grassy companion playpens flanking a warm timber runner to Keeper Willow
      paintRect(tiles, 2, 3, 4, 8, 'grass');
      paintRect(tiles, 11, 3, 13, 8, 'grass');
      paintRect(tiles, 7, 5, 8, 10, 'bridge');
    },
    [
      {
        id: 'npc_pet_keeper',
        name: 'Keeper Willow (Pet Sanctuary)',
        role: 'pet_keeper',
        x: 8,
        y: 4,
        sprite: 'npc_pet_keeper',
        dialogue:
          'Welcome to the Valenhold Pet Sanctuary! Adopt loyal Follower Pets, configure Auto-Loot & Auto-Feed, or choose your steed from the Royal Stables.'
      }
    ]
  );
}

function buildValenholdLibraryInterior(): ZoneBlueprint {
  return makeInteriorRoom(
    'valenhold_library',
    'Valenhold Grand Library',
    'Archives of Lutik • Speak with Archivist Aldous for Monster Bestiary & Drop Rates',
    16,
    12,
    'stone',
    29,
    29,
    (tiles) => {
      // Royal scholar runner leading north to Archivist Aldous's illuminated codex lectern
      paintRect(tiles, 7, 5, 8, 10, 'bridge');
      paintRect(tiles, 5, 3, 10, 4, 'path');
    },
    [
      {
        id: 'npc_librarian',
        name: 'Archivist Aldous (Grand Librarian)',
        role: 'librarian',
        x: 8,
        y: 4,
        sprite: 'npc_librarian',
        dialogue:
          'Step quietly, scholar! Consult my illuminated Monster Bestiary & Drop Rate Codex to study enemy loot tables, rarities, and species mastery bonuses.'
      }
    ]
  );
}

function buildValenholdHallInterior(): ZoneBlueprint {
  return makeInteriorRoom(
    'valenhold_hall',
    "Valenhold Adventurers' Hall",
    'Guild Hall & Heroes Tavern • Strategy, Stories & Hearth',
    16,
    12,
    'path',
    21,
    6,
    (tiles) => {
      paintRect(tiles, 6, 3, 9, 9, 'bridge');
    }
  );
}

function buildValenholdSanctuaryInterior(): ZoneBlueprint {
  return makeInteriorRoom(
    'valenhold_sanctuary',
    'Sanctuary Apothecary',
    'Peaceful Healing Hall • Restoration Basin & Herbs',
    14,
    11,
    'stone',
    29,
    7,
    (tiles) => {
      tiles[4][6] = 'fountain';
      tiles[4][7] = 'fountain';
    }
  );
}

function buildValenholdShopInterior(): ZoneBlueprint {
  return makeInteriorRoom(
    'valenhold_shop',
    "Bram's Provisioner Store",
    'General Store Interior • Potions, Scrolls & Adventuring Supplies',
    14,
    11,
    'path',
    28,
    22
  );
}

function buildValenholdSalonInterior(): ZoneBlueprint {
  return makeInteriorRoom(
    'valenhold_salon',
    "Mira's Royal Boutique",
    'Royal Salon Interior • Haircuts, Cloak Dyes & Heraldic Titles',
    14,
    11,
    'path',
    14,
    24,
    (tiles) => {
      paintRect(tiles, 5, 4, 8, 8, 'bridge');
    }
  );
}

function buildValenholdWizardTowerInterior(): ZoneBlueprint {
  return makeInteriorRoom(
    'valenhold_wizard_tower',
    "Archmage's Arcane Tower",
    'Magical Tower Sanctum • Speak with Archmage Selene for Wizard Mastery',
    14,
    12,
    'floor_sanctum',
    38,
    6,
    (tiles) => {
      // Starlit stone dais & arcane aisle leading straight up to Archmage Selene
      paintRect(tiles, 5, 3, 8, 6, 'stone');
      paintRect(tiles, 6, 7, 7, 10, 'bridge');
    },
    [
      {
        id: 'npc_instructor_wizard',
        name: 'Archmage Selene (Wizard Master)',
        role: 'job_instructor',
        x: 7,
        y: 4,
        sprite: 'npc_instructor_wizard',
        dialogue:
          'Welcome to my Arcane Tower! Train to Level 10 for 1st Job Wizard, then master Fire or Ice at Level 30!'
      }
    ]
  );
}

function buildValenholdKnightFortressInterior(): ZoneBlueprint {
  return makeInteriorRoom(
    'valenhold_knight_fortress',
    "Knight's Fortress",
    'Valenhold Bastion Keep • Speak with Sir Gareth for Knight Mastery',
    16,
    12,
    'stone',
    35.5,
    22,
    (tiles) => {
      // Crimson-and-gold martial runner down the stone keep hall + flanking fortified pillars
      paintRect(tiles, 7, 4, 8, 10, 'bridge');
      tiles[3][3] = 'wall';
      tiles[3][12] = 'wall';
      tiles[8][3] = 'wall';
      tiles[8][12] = 'wall';
    },
    [
      {
        id: 'npc_instructor_knight',
        name: 'Sir Gareth (Knight Master)',
        role: 'job_instructor',
        x: 8,
        y: 4,
        sprite: 'npc_instructor_knight',
        dialogue:
          'Welcome inside the Fortress, initiate! Reach Level 10 to advance from Beginner to 1st Job Knight, and Level 30 for Paladin or Berserker!'
      }
    ]
  );
}

function buildValenholdArcheryTowerInterior(): ZoneBlueprint {
  return makeInteriorRoom(
    'valenhold_archery_tower',
    "Ranger's Archery Tower",
    'Watchtower Range • Speak with Huntmaster Cael for Bowman Mastery',
    14,
    12,
    'path',
    39,
    28,
    (tiles) => {
      // Stone archery firing line & timber runner up to Huntmaster Cael
      paintRect(tiles, 3, 2, 10, 4, 'stone');
      paintRect(tiles, 6, 5, 7, 10, 'bridge');
    },
    [
      {
        id: 'npc_instructor_ranger',
        name: 'Huntmaster Cael (Bowman Master)',
        role: 'job_instructor',
        x: 7,
        y: 4,
        sprite: 'npc_instructor_ranger',
        dialogue:
          'Welcome to the Archery Tower! Trade your slingshot for true ashwood at Level 10 1st Job Bowman, and claim Marksman or Shadow Warden at Level 30!'
      }
    ]
  );
}

export const TUTORIAL_ISLAND_BLUEPRINT: ZoneBlueprint = buildTutorialIsland();

export const INTERIOR_BLUEPRINTS: Record<string, ZoneBlueprint> = {
  valenhold_bank: buildValenholdBankInterior(),
  valenhold_forge: buildValenholdForgeInterior(),
  valenhold_pet_sanctuary: buildValenholdPetSanctuaryInterior(),
  valenhold_library: buildValenholdLibraryInterior(),
  valenhold_hall: buildValenholdHallInterior(),
  valenhold_sanctuary: buildValenholdSanctuaryInterior(),
  valenhold_shop: buildValenholdShopInterior(),
  valenhold_salon: buildValenholdSalonInterior(),
  valenhold_wizard_tower: buildValenholdWizardTowerInterior(),
  valenhold_knight_fortress: buildValenholdKnightFortressInterior(),
  valenhold_archery_tower: buildValenholdArcheryTowerInterior()
};

export const OVERWORLD_BLUEPRINTS: Record<string, ZoneBlueprint> = {
  valenhold: buildValenhold(),
  mirrorlake: buildMirrorlake(),
  whisperwood: buildWhisperwood(),
  ironpeak: buildIronpeak(),
  starlight_cove: buildStarlightCove(),
  meadows: buildMeadows(),
  briarwood_thicket: buildBriarwoodThicket(),
  goblin_outpost: buildGoblinOutpost(),
  sunken_catacombs: buildSunkenCatacombs(),
  ruins: buildRuins(),
  ashen_citadel: buildAshenCitadel(),
  sunscorched_dunes: buildSunscorchedDunes(),
  mirage_canyon: buildMirageCanyon(),
  frostpeak_summit: buildFrostpeakSummit(),
  glacier_ridge: buildGlacierRidge(),
  obsidian_caldera: buildObsidianCaldera(),
  caldera_core: buildCalderaCore()
};

export function getZoneBlueprintById(zoneId: string): ZoneBlueprint | undefined {
  if (zoneId === TUTORIAL_ISLAND_ZONE_ID) return TUTORIAL_ISLAND_BLUEPRINT;
  return OVERWORLD_BLUEPRINTS[zoneId] ?? INTERIOR_BLUEPRINTS[zoneId];
}

export function createPqMapTemplate(templateId: string, instanceId: string): ZoneBlueprint {
  if (templateId === 'pq_sanctum') {
    return buildPqDungeon(instanceId, 'Sunken Sanctum (PQ)', 'floor_sanctum');
  }
  return buildPqDungeon(instanceId, 'Moonlit Crypt (PQ)', 'floor_crypt');
}
