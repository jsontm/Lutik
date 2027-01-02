import {
  FISHING_SPOT_TIERS,
  HERB_PATCH_TIERS,
  MINING_ORE_TIERS,
  RUNE_ESSENCE_TIERS,
  WOODCUTTING_TREE_TIERS
} from './skilling.js';
import type {
  GuildHallUpgradeId,
  NpcState,
  ObeliskState,
  PortalState,
  ResourceNodeState,
  SubClassId,
  TileType,
  ZoneMapData
} from './types.js';
import {
  isTutorialZoneId,
  MIRRORLAKE_HARBOR_SPAWN,
  TUTORIAL_GROVE_ZONE_ID,
  TUTORIAL_HARBOR_ZONE_ID,
  TUTORIAL_ISLAND_ZONE_ID,
  TUTORIAL_RUINS_ZONE_ID,
  TUTORIAL_ZONE_IDS,
  VALENHOLD_HARBOR_SPAWN,
  VALENHOLD_PLAZA_SPAWN
} from './zoneMetadata.js';

export {
  distanceToPortal,
  findBestResourceGatherSpot,
  getPlayerFootBox,
  getPortalRect,
  getPortalSignpostPos,
  getResourceNodeCollider,
  getResourceNodeInteractRange,
  getSolidTileCollider,
  getZoneSignpostTheme,
  isAtCleanResourceGatherSpot,
  isBoxWalkable,
  isCloseGatherNodeKind,
  isPointInPortal,
  isTileWalkable,
  isTutorialZoneId,
  MIRRORLAKE_HARBOR_SPAWN,
  moveContinuous,
  PLAYER_SPEED_TILES_PER_SEC,
  TUTORIAL_GROVE_ZONE_ID,
  TUTORIAL_HARBOR_ZONE_ID,
  TUTORIAL_ISLAND_ZONE_ID,
  TUTORIAL_RUINS_ZONE_ID,
  TUTORIAL_ZONE_IDS,
  VALENHOLD_HARBOR_SPAWN,
  VALENHOLD_PLAZA_SPAWN,
  type PortalSignpostPos,
  type SignpostTheme,
  type SolidTileRect
} from './zoneMetadata.js';

export interface MonsterSpawnPoint {
  templateId: string;
  x: number;
  y: number;
}

export interface ZoneBlueprint {
  map: ZoneMapData;
  spawns: MonsterSpawnPoint[];
}

function resolveTierReqLevel(node: ResourceNodeState): number | null {
  if (node.kind === 'tree') return WOODCUTTING_TREE_TIERS[node.tierId]?.reqLevel ?? null;
  if (node.kind === 'fishing_spot') return FISHING_SPOT_TIERS[node.tierId]?.reqLevel ?? null;
  if (node.kind === 'ore_vein') return MINING_ORE_TIERS[node.tierId]?.reqLevel ?? null;
  if (node.kind === 'herb_patch') return HERB_PATCH_TIERS[node.tierId]?.reqLevel ?? null;
  if (node.kind === 'rune_essence_rock') return RUNE_ESSENCE_TIERS[node.tierId]?.reqLevel ?? null;
  return null;
}

function syncBlueprintResourceTiers(bp: ZoneBlueprint): ZoneBlueprint {
  for (const node of bp.map.resourceNodes ?? []) {
    const canonicalReq = resolveTierReqLevel(node);
    if (canonicalReq === null) continue;
    node.reqLevel = canonicalReq;
    if (/\(Lv\.\d+/.test(node.name)) {
      node.name = node.name.replace(/\(Lv\.\d+/g, `(Lv.${canonicalReq}`);
    }
  }
  return bp;
}

function syncBlueprintRecord<T extends Record<string, ZoneBlueprint>>(record: T): T {
  for (const bp of Object.values(record)) {
    syncBlueprintResourceTiers(bp);
  }
  return record;
}

function makeTreeNode(
  id: string,
  tierId: 'oak_tree' | 'pine_tree' | 'birch_tree' | 'willow_tree' | 'elderwood_tree' | 'ashen_tree',
  x: number,
  y: number,
  customName?: string
): ResourceNodeState {
  const tier = WOODCUTTING_TREE_TIERS[tierId] ?? WOODCUTTING_TREE_TIERS.oak_tree;
  const resolvedName = customName
    ? customName.replace(/\(Lv\.\d+/g, `(Lv.${tier.reqLevel}`)
    : `${tier.name} (Lv.${tier.reqLevel})`;
  return {
    id,
    kind: 'tree',
    tierId: tier.tierId,
    name: resolvedName,
    x,
    y,
    reqLevel: tier.reqLevel,
    hp: tier.maxHp,
    maxHp: tier.maxHp,
    depletedUntil: 0,
    respawnMs: tier.respawnMs
  };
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

function paintOrganicEllipse(
  grid: TileType[][],
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  tile: TileType
): void {
  const minX = Math.max(1, Math.floor(cx - rx - 1));
  const maxX = Math.min((grid[0]?.length ?? 1) - 2, Math.ceil(cx + rx + 1));
  const minY = Math.max(1, Math.floor(cy - ry - 1));
  const maxY = Math.min(grid.length - 2, Math.ceil(cy + ry + 1));
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const dx = (x - cx) / Math.max(0.5, rx);
      const dy = (y - cy) / Math.max(0.5, ry);
      if (dx * dx + dy * dy <= 1.0) {
        grid[y][x] = tile;
      }
    }
  }
}

function paintWindingPath(
  grid: TileType[][],
  points: ReadonlyArray<readonly [number, number]>,
  width = 2,
  tile: TileType = 'path'
): void {
  if (points.length < 2) return;
  const maxY = grid.length - 1;
  const maxX = (grid[0]?.length ?? 1) - 1;
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0] = points[i]!;
    const [x1, y1] = points[i + 1]!;
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 3));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      for (let dy = 0; dy < width; dy++) {
        for (let dx = 0; dx < width; dx++) {
          const px = cx + dx;
          const py = cy + dy;
          if (py >= 0 && py <= maxY && px >= 0 && px <= maxX) {
            if (grid[py][px] !== 'cliff' && grid[py][px] !== 'wall' && grid[py][px] !== 'water') {
              grid[py][px] = tile;
            }
          }
        }
      }
    }
  }
}

function buildValenhold(): ZoneBlueprint {
  const w = 44;
  const h = 32;
  const tiles = makeGrid(w, h, 'grass', 'cliff');

  // Grand stone-paved medieval capital boulevards (no muddy dirt streets inside city walls!)
  paintRect(tiles, 21, 5, 22, 29, 'stone');
  paintRect(tiles, 0, 15, 43, 16, 'stone');
  paintRect(tiles, 4, 4, 5, 15, 'stone');
  paintRect(tiles, 34, 0, 35, 15, 'stone');

  // Central Cobblestone Fountain Plaza (generous open gathering square!)
  paintRect(tiles, 18, 12, 25, 19, 'stone');
  tiles[15][21] = 'fountain';
  tiles[15][22] = 'fountain';

  // 1. Valenhold Royal Bank Quarter (West Plaza — 5x2 grand marble bank hall + stone plaza)
  paintRect(tiles, 5, 12, 13, 14, 'stone');
  paintRect(tiles, 7, 10, 11, 11, 'wall');

  // 2. Orin's Grand Forge Quarter (NW Civic Plaza — 3x2 smithy + stone foundry courtyard + lane south to Royal Road)
  paintRect(tiles, 11, 6, 17, 9, 'stone');
  paintRect(tiles, 14, 9, 15, 14, 'stone');
  paintRect(tiles, 13, 4, 15, 5, 'wall');

  // 3. Valenhold Adventurers' Hall Quarter (North Center — 3x2 grand thatched hall + stone terrace)
  paintRect(tiles, 19, 5, 24, 8, 'stone');
  paintRect(tiles, 20, 3, 22, 4, 'wall');

  // 4. Sanctuary Apothecary Quarter (NE Garden — 3x2 apothecary cottage + stone walkways)
  paintRect(tiles, 27, 6, 33, 9, 'stone');
  paintRect(tiles, 29, 9, 30, 14, 'stone');
  paintRect(tiles, 28, 4, 30, 5, 'wall');

  // 5. NE Arcane Spire (Archmage Selene's Magical Tower — 3x2) & Slayer Watchpost (Vex) connected cleanly
  paintRect(tiles, 35, 5, 40, 10, 'stone');
  paintRect(tiles, 37, 3, 39, 4, 'wall');
  // 5b. East Gate Bakery Quarter — Hilda's Hearth & Bakery (3x2) + warm stone bakery terrace into East Boulevard
  paintRect(tiles, 36, 13, 40, 14, 'stone');
  paintRect(tiles, 37, 11, 39, 12, 'wall');

  // 6. SW Sparring Yard (flush with Central Plaza), Pet Sanctuary (3x2), Mira's Boutique (3x2),
  // Dedicated SW Homestead Quarter (Farming + Ranching together) & Inland Castle Park Pond
  paintRect(tiles, 11, 17, 17, 19, 'stone');
  // Valenhold Pet & Mount Sanctuary (SW Courtyard — connected north to West Ave AND east to Homestead & Boutique!)
  paintRect(tiles, 4, 21, 11, 22, 'stone');
  paintRect(tiles, 6, 17, 7, 18, 'stone');
  paintRect(tiles, 5, 19, 7, 20, 'wall');
  // Mira's Royal Boutique Plaza + continuous stone promenade connecting SW Homestead Quarter -> Boutique -> South Boulevard
  paintRect(tiles, 10, 23, 20, 25, 'stone');
  paintRect(tiles, 13, 21, 15, 22, 'wall');
  // SW Homestead Quarter stone promenade (x=10..11, y=23..28) & warm garden lane (x=3..9, y=26) between Farming Plots & Ranch Pastures
  paintRect(tiles, 10, 24, 11, 28, 'stone');
  paintRect(tiles, 3, 26, 9, 26, 'path');
  // Peaceful Inland Castle Park Pond (4x3 garden pond tucked inside south-central grass lawn — 100% landlocked!)
  paintRect(tiles, 14, 27, 17, 29, 'water');

  // 7. Grand Exchange Market Square (Clerk Aurelia)
  paintRect(tiles, 22, 24, 26, 28, 'stone');

  // 8. Bram's Provisioner Shop Quarter (SE Market — 3x2) & Valenhold Grand Library (3x2)
  paintRect(tiles, 26, 21, 31, 24, 'stone');
  paintRect(tiles, 28, 17, 29, 18, 'stone');
  paintRect(tiles, 22, 22, 26, 22, 'stone');
  paintRect(tiles, 27, 19, 29, 20, 'wall');
  // Valenhold Grand Library (SE Scholar Square — 2-tile north walk to Shop + south link to Grand Exchange!)
  paintRect(tiles, 27, 28, 31, 29, 'stone');
  paintRect(tiles, 23, 28, 27, 29, 'stone');
  paintRect(tiles, 28, 25, 29, 25, 'stone');
  paintRect(tiles, 28, 26, 30, 27, 'wall');

  // 9. SE Martial Precinct — Knight's Tiny Fortress (4x2) & Bowman's Archery Tower (3x2)
  paintRect(tiles, 32, 21, 38, 22, 'stone');
  paintRect(tiles, 34, 19, 37, 20, 'wall');
  paintRect(tiles, 32, 17, 33, 22, 'stone');
  // Ranger's Archery Tower terrace & stone walk connecting from the Fortress Courtyard
  paintRect(tiles, 35, 27, 41, 29, 'stone');
  paintRect(tiles, 38, 25, 40, 26, 'wall');
  paintRect(tiles, 34, 23, 35, 28, 'stone');

  // Ornamental courtyard trees flanking Adventurers' Hall & civic gardens (wild harvest timber lives in Whisperwood & Meadows!)
  const parkTrees: Array<[number, number]> = [
    [25, 2],
    [26, 2],
    [2, 6],
    [2, 11],
    [10, 2],
    [17, 2],
    [12, 29]
  ];
  for (const [tx, ty] of parkTrees) {
    tiles[ty][tx] = 'tree';
  }

  return {
    map: {
      id: 'valenhold',
      name: 'Valenhold Haven',
      subtitle: 'Landlocked Walled Capital • Indoor Workshops, Royal Bank & SW Homestead Quarter',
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
          dialogue: 'Rest by the Sanctuary Fountain or step inside the Apothecary to brew remedies at the Alchemy Cauldron.'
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
          dialogue:
            'Potions, Scrolls, Capes, Gloves, and Warding Charms—and step inside my Provisioner Store anytime to use the Jeweler & Crafting Bench!'
        },
        {
          id: 'board_valenhold',
          name: 'Valenhold Task Board',
          role: 'quest_board',
          x: 24,
          y: 14,
          sprite: 'quest_board',
          dialogue:
            'Era 1 Heartland Hub Board — rotating daily tasks plus regional NPC work orders covering Valenhold, Meadows, Mirrorlake, Whisperwood, Ironpeak, and Briarwood.'
        }
      ],
      resourceNodes: [
        // Dedicated SW Homestead Quarter — Farming Plots & Ranching Pastures kept cleanly together!
        {
          id: 'farm_valenhold_garden',
          kind: 'farm_plot',
          tierId: 'farm_plot',
          name: 'Homestead Garden Plot I',
          x: 3,
          y: 24,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'farm_valenhold_south',
          kind: 'farm_plot',
          tierId: 'farm_plot',
          name: 'Homestead Garden Plot II',
          x: 7,
          y: 24,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'ranch_valenhold_west',
          kind: 'ranch_pen',
          tierId: 'ranch_pen',
          name: 'Homestead Pasture I',
          x: 3,
          y: 28,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'ranch_valenhold_east',
          kind: 'ranch_pen',
          tierId: 'ranch_pen',
          name: 'Homestead Pasture II',
          x: 7,
          y: 28,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        // Peaceful Inland Castle Park Pond
        {
          id: 'fish_valenhold_pond',
          kind: 'fishing_spot',
          tierId: 'shallow_fish',
          name: 'Castle Park Pond (Lv.1 • Rod)',
          x: 15,
          y: 27,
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
        // 3 Grand Capital City Gates (West -> Mirrorlake Harbor, North -> Whisperwood & Highlands, East -> West Meadows & Briarwood)
        {
          id: 'portal_to_mirrorlake',
          x: 1,
          y: 15,
          label: 'Mirrorlake Harbor (Coastal Pier)',
          targetZoneId: 'mirrorlake',
          targetX: 55,
          targetY: 18,
          rect: { minX: 0, maxX: 0.9, minY: 14.9, maxY: 17.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_to_whisperwood',
          x: 34,
          y: 1,
          label: 'Whisperwood Edge (North Timber & Highlands)',
          targetZoneId: 'whisperwood',
          targetX: 32,
          targetY: 43,
          rect: { minX: 33.9, maxX: 36.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_to_meadows',
          x: 42,
          y: 15,
          label: 'West Meadows & Old Mill (Lv. 1–8)',
          targetZoneId: 'meadows',
          targetX: 3,
          targetY: 28,
          rect: { minX: 43.1, maxX: 44, minY: 14.9, maxY: 17.1 },
          edge: 'east',
          style: 'path'
        },
        // 12 Enterable Building Doorways (All Valenhold Crafting Stations Live Indoors!)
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
          label: "Orin's Grand Smithy & Foundry (Smithing)",
          targetZoneId: 'valenhold_forge',
          targetX: 9.5,
          targetY: 11,
          rect: { minX: 14.0, maxX: 15.0, minY: 5.95, maxY: 6.55 },
          edge: 'north',
          style: 'door'
        },
        {
          id: 'portal_enter_valenhold_hall',
          x: 21,
          y: 5,
          label: "Adventurers' Hall & Tavern Kitchen (Cooking)",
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
          label: 'Sanctuary Apothecary (Herblore)',
          targetZoneId: 'valenhold_sanctuary',
          targetX: 7.5,
          targetY: 9,
          rect: { minX: 29.0, maxX: 30.0, minY: 5.95, maxY: 6.55 },
          edge: 'north',
          style: 'door'
        },
        {
          id: 'portal_enter_valenhold_wizard_tower',
          x: 38,
          y: 5,
          label: "Archmage's Arcane Tower (Enchanting)",
          targetZoneId: 'valenhold_wizard_tower',
          targetX: 7.5,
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
          label: "Bram's Provisioner Store (Crafting)",
          targetZoneId: 'valenhold_shop',
          targetX: 7.5,
          targetY: 9,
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
          label: "Ranger's Archery Tower (Fletching)",
          targetZoneId: 'valenhold_archery_tower',
          targetX: 7.5,
          targetY: 9,
          rect: { minX: 39.0, maxX: 40.0, minY: 26.95, maxY: 27.55 },
          edge: 'north',
          style: 'door'
        },
        {
          id: 'portal_enter_valenhold_bakery',
          x: 38,
          y: 13,
          label: "Hilda's Hearth & Bakery (Cooking)",
          targetZoneId: 'valenhold_bakery',
          targetX: 7.5,
          targetY: 9,
          rect: { minX: 38.0, maxX: 39.0, minY: 12.95, maxY: 13.55 },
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
  const w = 82;
  const h = 56;
  // Expansive sunlit valley with mossy perimeter cliffs, sparkling southern creek & South Quarry Pass
  const tiles = makeGrid(w, h, 'grass', 'cliff');
  paintRect(tiles, 1, 55, 14, 55, 'water');
  paintRect(tiles, 19, 55, 80, 55, 'water');

  // ── 1. NE Acorn Ridge Rocky Highland Bluff overlooking the untamed birch & boar woods ──
  paintRect(tiles, 72, 1, 80, 2, 'cliff');
  paintRect(tiles, 77, 3, 80, 6, 'cliff');
  paintRect(tiles, 70, 3, 76, 6, 'stone');
  tiles[6][70] = 'grass';
  tiles[3][70] = 'grass';

  // Scenic corner shoreline bends
  paintRect(tiles, 1, 53, 4, 54, 'water');
  paintRect(tiles, 77, 53, 80, 54, 'water');

  // ── 2. Winding King's Road (Valenhold East Gate -> Old Mill Crossroads -> Sunbrook Village) & South Quarry Branch ──
  paintWindingPath(
    tiles,
    [
      [0, 28],
      [11, 27],
      [21, 28],
      [31, 28],
      [39, 28],
      [49, 28],
      [60, 29],
      [71, 27],
      [81, 28]
    ],
    2,
    'path'
  );

  // South Bronze Quarry Road branching south past the western meadows toward Meadows Bronze Quarry
  paintWindingPath(
    tiles,
    [
      [18, 29],
      [16, 37],
      [16, 46],
      [16, 55]
    ],
    2,
    'path'
  );

  // North spur from Old Mill Crossroads up through Watchtower Ruins
  paintWindingPath(
    tiles,
    [
      [38, 26],
      [38, 19],
      [38, 13]
    ],
    1,
    'path'
  );

  // Landscaped Heartland Runner's Trail & Agility Course Park (reserved generous circuit in NW Meadows for Pass 3B!)
  paintRect(tiles, 13, 20, 23, 20, 'path');
  paintRect(tiles, 23, 15, 23, 20, 'path');
  paintRect(tiles, 13, 15, 23, 15, 'path');
  paintRect(tiles, 13, 15, 13, 20, 'path');

  // Subtle worn bank approaches beside off-road brook bridges
  paintRect(tiles, 44, 13, 46, 14, 'path');
  paintRect(tiles, 49, 13, 51, 14, 'path');
  paintRect(tiles, 46, 43, 47, 44, 'path');
  paintRect(tiles, 50, 43, 51, 44, 'path');

  // ── 3. Central Landmark: Old Millhouse, Country Dirt Crossroads & Ancient Watchtower Ruins ──
  paintOrganicEllipse(tiles, 38.5, 28.0, 4.6, 3.0, 'path');
  // Enterable Old Millhouse (3x2 timber granary just west of Old Mill Crossroads) + earthen mill yard
  paintRect(tiles, 29, 25, 34, 26, 'path');
  paintRect(tiles, 30, 23, 32, 24, 'wall');
  // Weathered Watchtower Stone Ruins north of the crossroads
  paintOrganicEllipse(tiles, 38.5, 19.0, 3.3, 2.3, 'stone');
  tiles[17][36] = 'wall';
  tiles[17][37] = 'wall';
  tiles[17][40] = 'wall';
  tiles[17][41] = 'wall';
  tiles[18][36] = 'wall';
  tiles[18][41] = 'wall';
  tiles[20][36] = 'wall';
  tiles[20][41] = 'wall';

  // ── 4. Organic Southwest Slime Lagoon, Sandy Cove & Angler's Jetty (east of Quarry Road!) ──
  paintOrganicEllipse(tiles, 24.5, 43.5, 5.4, 4.4, 'sand');
  paintOrganicEllipse(tiles, 24.5, 43.5, 4.3, 3.5, 'water');
  // Keep Slime Crack lair entry at (24, 36) & north Sunleaf bank crisp on grassy turf
  paintRect(tiles, 20, 34, 28, 38, 'grass');
  // Wooden angler's jetty jutting into Slime Lagoon from the east shore
  tiles[43][28] = 'bridge';
  tiles[43][29] = 'bridge';
  tiles[43][30] = 'path';

  // ── 5. Northern Waterfall Cliff & Meandering Sunlit Brook (Natural Divide: Slimes W vs Boars E) ──
  tiles[1][47] = 'cliff';
  tiles[1][48] = 'cliff';
  paintRect(tiles, 47, 2, 48, 16, 'water');
  paintRect(tiles, 48, 16, 50, 19, 'water');
  paintRect(tiles, 49, 19, 50, 36, 'water');
  paintRect(tiles, 48, 36, 50, 38, 'water');
  paintRect(tiles, 48, 38, 49, 55, 'water');

  // Three handcrafted wooden bridges crossing Sunlit Brook
  paintRect(tiles, 47, 13, 48, 14, 'bridge'); // North Waterfall Footbridge
  paintRect(tiles, 49, 28, 50, 29, 'bridge'); // King's Road Main Bridge
  paintRect(tiles, 48, 43, 49, 44, 'bridge'); // South Fisherman's Crossing

  // Mossy old orchard boundary wall ruins in Southeast Tuskroot Orchard
  tiles[40][67] = 'wall';
  tiles[40][68] = 'wall';
  tiles[41][68] = 'wall';

  // ── 6. Open West (Valenhold), East (Sunbrook Village) & South (Meadows Bronze Quarry) Road Mouths ──
  tiles[28][0] = 'path';
  tiles[29][0] = 'path';
  tiles[28][81] = 'path';
  tiles[29][81] = 'path';
  tiles[54][16] = 'path';
  tiles[54][17] = 'path';
  tiles[55][16] = 'path';
  tiles[55][17] = 'path';

  return {
    map: {
      id: 'meadows',
      name: 'West Meadows & Old Mill',
      subtitle: 'Era 1 Heartland Valley • Lv. 1–8 Slime Lagoon, Old Mill, Heartland Trail & Boar Thickets',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 3,
      spawnY: 28,
      tiles,
      npcs: [
        {
          id: 'npc_miller_tobias',
          name: 'Miller Tobias',
          role: 'explorer',
          x: 40,
          y: 27,
          sprite: 'npc_merchant',
          dialogue:
            'Thank the stars, an adventurer! Gnawers overran the Old Mill Cellar right behind me, and something glittering crawled out of the Slime Crack by the pond!'
        },
        {
          id: 'npc_goblin_snag',
          name: 'Sneaky Snag',
          role: 'explorer',
          x: 29,
          y: 24,
          sprite: 'npc_slayer',
          dialogue:
            "Ack—don't sneak up on Snag like that! Just resting behind the mill, totally not hoarding shiny flour sacks or bakery books!"
        }
      ],
      resourceNodes: [
        {
          id: 'farm_meadows_allotment',
          kind: 'farm_plot',
          tierId: 'farm_plot',
          name: 'Meadows Soil Bed (Lv.8)',
          x: 14,
          y: 11,
          reqLevel: 8,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'ranch_meadows_pasture',
          kind: 'ranch_pen',
          tierId: 'ranch_pen',
          name: 'Clover Paddock (Lv.10)',
          x: 21,
          y: 10,
          reqLevel: 10,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'wayfare_valenhold_1',
          kind: 'wayfaring_course',
          tierId: 'wayfaring_course',
          name: 'Heartland Trail Post I',
          x: 15,
          y: 20,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'wayfare_valenhold_2',
          kind: 'wayfaring_course',
          tierId: 'wayfaring_course',
          name: 'Heartland Trail Post II',
          x: 22,
          y: 20,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'wayfare_valenhold_3',
          kind: 'wayfaring_course',
          tierId: 'wayfaring_course',
          name: 'Heartland Trail Post III',
          x: 18,
          y: 15,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'wayfare_meadows_brook',
          kind: 'wayfaring_course',
          tierId: 'wayfaring_course',
          name: 'Brook Stepping-Stones (Lv.8)',
          x: 45,
          y: 14,
          reqLevel: 8,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        // Ecological Foraging: Sunleaf along waterbanks & waterfall spray; Moonpetal in shaded ruins
        {
          id: 'herb_sunleaf_meadow_1',
          kind: 'herb_patch',
          tierId: 'sunleaf_patch',
          name: 'Lagoon Bank Sunleaf (Lv.1)',
          x: 21,
          y: 37,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 14_000
        },
        {
          id: 'herb_sunleaf_meadow_2',
          kind: 'herb_patch',
          tierId: 'sunleaf_patch',
          name: 'Waterfall Mist Sunleaf (Lv.1)',
          x: 45,
          y: 5,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 14_000
        },
        {
          id: 'herb_sunleaf_meadow_3',
          kind: 'herb_patch',
          tierId: 'sunleaf_patch',
          name: 'Brook Bend Sunleaf (Lv.1)',
          x: 46,
          y: 40,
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
          name: 'Ruins Shade Moonpetal (Lv.12)',
          x: 34,
          y: 18,
          reqLevel: 12,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'herb_moonpetal_meadow_2',
          kind: 'herb_patch',
          tierId: 'moonpetal_patch',
          name: 'Orchard Ruin Moonpetal (Lv.12)',
          x: 70,
          y: 46,
          reqLevel: 12,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        // Distant NE Acorn Bluff Copper Outcrops (main Bronze Quarry now lives south in Meadows Bronze Quarry!)
        {
          id: 'ore_meadow_copper_1',
          kind: 'ore_vein',
          tierId: 'copper_vein',
          name: 'Acorn Bluff Copper Vein (Lv.1)',
          x: 73,
          y: 4,
          reqLevel: 1,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 16_000
        },
        {
          id: 'ore_meadow_copper_2',
          kind: 'ore_vein',
          tierId: 'copper_vein',
          name: 'Acorn Bluff Copper Vein (Lv.1)',
          x: 75,
          y: 5,
          reqLevel: 1,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 16_000
        },
        // Quiet Fishing Coves
        {
          id: 'fish_meadow_pond_1',
          kind: 'fishing_spot',
          tierId: 'net_fish',
          name: 'Slime Lagoon Shoal (Lv.1 • Net)',
          x: 27,
          y: 43,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_meadow_brook_1',
          kind: 'fishing_spot',
          tierId: 'shallow_fish',
          name: 'Sunlit Brook Pool (Lv.1 • Rod)',
          x: 50,
          y: 33,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        // Spaced-out Woodland Groves (away from Valenhold's doorstep!)
        makeTreeNode('tree_meadow_oak_1', 'oak_tree', 8, 12, 'Clover Grove Oak (Lv.1)'),
        makeTreeNode('tree_meadow_oak_2', 'oak_tree', 10, 17, 'Clover Grove Oak (Lv.1)'),
        makeTreeNode('tree_meadow_oak_3', 'oak_tree', 28, 7, 'Northfield Oak (Lv.1)'),
        makeTreeNode('tree_meadow_oak_4', 'oak_tree', 33, 8, 'Northfield Oak (Lv.1)'),
        makeTreeNode('tree_meadow_oak_5', 'oak_tree', 7, 36, 'Quarry Trail Oak (Lv.1)'),
        makeTreeNode('tree_meadow_oak_6', 'oak_tree', 10, 44, 'South Meadow Oak (Lv.1)'),
        makeTreeNode('tree_meadow_oak_7', 'oak_tree', 34, 36, 'South Clearing Oak (Lv.1)'),
        makeTreeNode('tree_meadow_oak_8', 'oak_tree', 39, 48, 'Brook Meadow Oak (Lv.1)'),
        makeTreeNode('tree_meadow_oak_9', 'oak_tree', 55, 8, 'Acorn Ridge Oak (Lv.1)'),
        makeTreeNode('tree_meadow_oak_10', 'oak_tree', 58, 21, 'Acorn Thicket Oak (Lv.1)'),
        makeTreeNode('tree_meadow_oak_11', 'oak_tree', 56, 35, 'Tuskroot Oak (Lv.1)'),
        makeTreeNode('tree_meadow_oak_12', 'oak_tree', 62, 41, 'Tuskroot Oak (Lv.1)'),
        makeTreeNode('tree_meadow_oak_13', 'oak_tree', 74, 48, 'Orchard Fringe Oak (Lv.1)'),
        makeTreeNode('tree_meadow_birch_1', 'birch_tree', 65, 6, 'Highland Silver Birch (Lv.12)'),
        makeTreeNode('tree_meadow_birch_2', 'birch_tree', 69, 8, 'Acorn Bluff Birch (Lv.12)'),
        makeTreeNode('tree_meadow_birch_3', 'birch_tree', 76, 17, 'East Ridge Birch (Lv.12)'),
        makeTreeNode('tree_meadow_birch_4', 'birch_tree', 74, 34, 'East Slope Birch (Lv.12)'),
        makeTreeNode('tree_meadow_willow_1', 'willow_tree', 19, 48, 'Lagoon Bank Willow (Lv.25)'),
        makeTreeNode('tree_meadow_willow_2', 'willow_tree', 46, 36, 'Brookside Willow (Lv.25)'),
        makeTreeNode('tree_meadow_willow_brook', 'willow_tree', 46, 22, 'Sunlit Brook Willow (Lv.25)'),
        makeTreeNode('tree_meadow_willow_4', 'willow_tree', 51, 16, 'Waterfall Reach Willow (Lv.25)'),
        {
          id: 'campfire_meadow_crossroads',
          kind: 'campfire',
          tierId: 'campfire',
          name: 'Wayfarer Campfire',
          x: 36,
          y: 26,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        makeTreeNode('tree_meadow_pine_1', 'pine_tree', 14, 2, 'Northfield Heartland Pine (Lv.6)'),
        makeTreeNode('tree_meadow_pine_2', 'pine_tree', 20, 2, 'Clover Ridge Heartland Pine (Lv.6)'),
        makeTreeNode('tree_meadow_pine_3', 'pine_tree', 41, 2, 'Acorn Trail Heartland Pine (Lv.6)')
      ],
      portals: [
        {
          id: 'portal_meadows_town',
          x: 1,
          y: 28,
          label: 'Valenhold Haven • East Gate',
          targetZoneId: 'valenhold',
          targetX: 41,
          targetY: 15,
          rect: { minX: 0, maxX: 0.9, minY: 27.9, maxY: 30.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_meadows_sunbrook',
          x: 80,
          y: 28,
          label: 'Sunbrook Village & Crossing (Lv. 4–10)',
          targetZoneId: 'sunbrook_crossing',
          targetX: 2,
          targetY: 24,
          rect: { minX: 81.1, maxX: 82, minY: 27.9, maxY: 30.1 },
          edge: 'east',
          style: 'path'
        },
        {
          id: 'portal_meadows_quarry',
          x: 16,
          y: 54,
          label: 'Meadows Bronze Quarry (Mining • Lv. 2–5)',
          targetZoneId: 'meadows_quarry',
          targetX: 34,
          targetY: 2,
          rect: { minX: 15.9, maxX: 18.1, minY: 55.1, maxY: 56 },
          edge: 'south',
          style: 'path'
        },
        // Enterable Micro-Lair & Building Portals
        {
          id: 'portal_enter_lair_slime_crack',
          x: 24,
          y: 36,
          label: 'Slime Crack (Lv. 2–5 Lair)',
          targetZoneId: 'lair_slime_crack',
          targetX: 10,
          targetY: 12,
          rect: { minX: 23.6, maxX: 25.4, minY: 35.6, maxY: 36.8 },
          style: 'lair'
        },
        {
          id: 'portal_enter_lair_mill_cellar',
          x: 38,
          y: 18,
          label: 'Old Mill Cellar (Lv. 3–5 Lair)',
          targetZoneId: 'lair_mill_cellar',
          targetX: 9,
          targetY: 11,
          rect: { minX: 37.5, maxX: 39.5, minY: 17.5, maxY: 18.7 },
          style: 'lair'
        },
        {
          id: 'portal_enter_meadows_old_mill',
          x: 31,
          y: 25,
          label: 'The Old Millhouse',
          targetZoneId: 'meadows_old_mill',
          targetX: 6.5,
          targetY: 8,
          rect: { minX: 31.0, maxX: 32.0, minY: 24.95, maxY: 25.55 },
          edge: 'north',
          style: 'door'
        }
      ]
    },
    spawns: [
      // Pocket 1 — Slime Lagoon & Southern Glade (SW, strictly west of Sunlit Brook x<47 • 6 Emerald Slimes)
      { templateId: 'emerald_slime', x: 9, y: 39 },
      { templateId: 'emerald_slime', x: 11, y: 47 },
      { templateId: 'emerald_slime', x: 22, y: 34 },
      { templateId: 'emerald_slime', x: 31, y: 39 },
      { templateId: 'emerald_slime', x: 34, y: 47 },
      { templateId: 'emerald_slime', x: 42, y: 46 },

      // Pocket 2 — Clover Meadow & Northfield Glade (NW, west of Sunlit Brook • 4 Emerald Slimes + 6 Lv.3 Boarlings)
      { templateId: 'emerald_slime', x: 7, y: 15 },
      { templateId: 'emerald_slime', x: 11, y: 8 },
      { templateId: 'emerald_slime', x: 26, y: 13 },
      { templateId: 'emerald_slime', x: 31, y: 11 },
      { templateId: 'meadow_boarlet', x: 27, y: 17 },
      { templateId: 'meadow_boarlet', x: 35, y: 9 },
      { templateId: 'meadow_boarlet', x: 43, y: 10 },
      { templateId: 'meadow_boarlet', x: 54, y: 12 },
      { templateId: 'meadow_boarlet', x: 55, y: 23 },
      { templateId: 'meadow_boarlet', x: 54, y: 39 },

      // Pocket 3 — Acorn Ridge (NE across Sunlit Brook x>50 • 4 Wild Boars)
      { templateId: 'wild_boar', x: 61, y: 10 },
      { templateId: 'wild_boar', x: 68, y: 15 },
      { templateId: 'wild_boar', x: 73, y: 12 },
      { templateId: 'wild_boar', x: 67, y: 22 },

      // Pocket 4 — Tuskroot Orchard & Muddy Wallows (SE across Sunlit Brook x>50 • 4 Wild Boars)
      { templateId: 'wild_boar', x: 61, y: 34 },
      { templateId: 'wild_boar', x: 58, y: 46 },
      { templateId: 'wild_boar', x: 68, y: 37 },
      { templateId: 'wild_boar', x: 73, y: 44 }
    ]
  };
}

function buildMeadowsQuarry(): ZoneBlueprint {
  const w = 70;
  const h = 48;
  // Open-pit Bronze & Copper quarry terraced into sunlit valley sandstone cliffs
  const tiles = makeGrid(w, h, 'grass', 'cliff');

  // Sculpted cliff shelves framing the terraced pit
  paintRect(tiles, 1, 1, 12, 4, 'cliff');
  paintRect(tiles, 56, 1, 68, 4, 'cliff');
  paintRect(tiles, 1, 38, 5, 46, 'cliff');
  paintRect(tiles, 63, 38, 68, 46, 'cliff');

  // Upper West Copper & Tin Sandstone Quarry Terrace
  paintOrganicEllipse(tiles, 17.5, 18.0, 10.5, 6.8, 'sand');
  paintOrganicEllipse(tiles, 17.5, 17.5, 8.2, 5.2, 'stone');

  // Central Quarry Foreman's Yard & Haulage Crossroads
  paintOrganicEllipse(tiles, 34.0, 14.5, 7.5, 4.8, 'path');
  // Quarry Foreman's Shack (3x2 timber & stone workshed, matches MEADOWS_QUARRY_BUILDINGS)
  paintRect(tiles, 27, 14, 31, 15, 'stone');
  paintRect(tiles, 28, 12, 30, 13, 'wall');

  // Winding quarry cart roads: North (West Meadows), West Terrace, Lower Pit & East Canyon (Sunbrook)
  paintWindingPath(
    tiles,
    [
      [34, 0],
      [34, 8],
      [34, 16],
      [25, 18],
      [17, 19]
    ],
    2,
    'path'
  );
  paintWindingPath(
    tiles,
    [
      [34, 16],
      [44, 19],
      [54, 23],
      [69, 24]
    ],
    2,
    'path'
  );
  paintWindingPath(
    tiles,
    [
      [20, 22],
      [20, 32],
      [24, 38],
      [38, 39],
      [46, 35],
      [45, 22]
    ],
    2,
    'path'
  );

  // Ore-Washing Sluice Creek running across the center terrace + two sturdy timber scaffolding bridges
  tiles[27][4] = 'cliff';
  tiles[27][5] = 'cliff';
  paintRect(tiles, 4, 28, 57, 29, 'water');
  paintOrganicEllipse(tiles, 59.0, 29.0, 4.2, 2.8, 'water');
  // Two wide quarry scaffolding bridges crossing the sluice creek
  paintRect(tiles, 19, 28, 21, 29, 'bridge');
  paintRect(tiles, 44, 28, 46, 29, 'bridge');

  // Lower Deep Bronze & Iron Quarry Amphitheater (South Terrace)
  paintOrganicEllipse(tiles, 34.0, 39.0, 21.0, 6.2, 'sand');
  paintOrganicEllipse(tiles, 34.0, 39.2, 17.5, 4.6, 'stone');
  // Deep SW Mithril alcove
  paintRect(tiles, 9, 41, 14, 44, 'stone');

  // Open North (West Meadows) & East (Sunbrook Crossing) road mouths
  tiles[0][34] = 'path';
  tiles[0][35] = 'path';
  tiles[24][69] = 'path';
  tiles[25][69] = 'path';

  return {
    map: {
      id: 'meadows_quarry',
      name: 'Meadows Bronze Quarry',
      subtitle: 'Era 1 Open-Pit Quarry • Lv. 2–5 Stepped Copper & Tin Terraces, Sluices & Quarry Shack',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 34,
      spawnY: 2,
      tiles,
      npcs: [],
      resourceNodes: [
        // Upper West Copper & Tin Terrace (Lv.1 Mining — flagship beginner mining spot away from town!)
        {
          id: 'ore_mquarry_copper_1',
          kind: 'ore_vein',
          tierId: 'copper_vein',
          name: 'Quarry Copper Seam (Lv.1)',
          x: 11,
          y: 14,
          reqLevel: 1,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 15_000
        },
        {
          id: 'ore_mquarry_copper_2',
          kind: 'ore_vein',
          tierId: 'copper_vein',
          name: 'Quarry Copper Seam (Lv.1)',
          x: 15,
          y: 13,
          reqLevel: 1,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 15_000
        },
        {
          id: 'ore_mquarry_copper_3',
          kind: 'ore_vein',
          tierId: 'copper_vein',
          name: 'Bronze-Tin Copper Seam (Lv.1)',
          x: 21,
          y: 14,
          reqLevel: 1,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 15_000
        },
        {
          id: 'ore_mquarry_copper_4',
          kind: 'ore_vein',
          tierId: 'copper_vein',
          name: 'Terrace Copper Vein (Lv.1)',
          x: 10,
          y: 20,
          reqLevel: 1,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 15_000
        },
        {
          id: 'ore_mquarry_copper_5',
          kind: 'ore_vein',
          tierId: 'copper_vein',
          name: 'Sluice Bank Copper Vein (Lv.1)',
          x: 14,
          y: 23,
          reqLevel: 1,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 15_000
        },
        // Lower Pit Copper & Iron Seams
        {
          id: 'ore_mquarry_copper_6',
          kind: 'ore_vein',
          tierId: 'copper_vein',
          name: 'Lower Pit Copper Seam (Lv.1)',
          x: 22,
          y: 42,
          reqLevel: 1,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 15_000
        },
        {
          id: 'ore_mquarry_copper_7',
          kind: 'ore_vein',
          tierId: 'copper_vein',
          name: 'Lower Pit Copper Seam (Lv.1)',
          x: 29,
          y: 43,
          reqLevel: 1,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 15_000
        },
        {
          id: 'ore_mquarry_iron_1',
          kind: 'ore_vein',
          tierId: 'iron_vein',
          name: 'Deep Pit Iron Vein (Lv.3)',
          x: 37,
          y: 43,
          reqLevel: 3,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        {
          id: 'ore_mquarry_iron_2',
          kind: 'ore_vein',
          tierId: 'iron_vein',
          name: 'Deep Pit Iron Vein (Lv.3)',
          x: 44,
          y: 42,
          reqLevel: 3,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        {
          id: 'ore_mquarry_iron_3',
          kind: 'ore_vein',
          tierId: 'iron_vein',
          name: 'East Cut Iron Vein (Lv.3)',
          x: 50,
          y: 38,
          reqLevel: 3,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        {
          id: 'ore_mquarry_mithril_1',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'Hidden Alcove Mithril Lode (Lv.5)',
          x: 11,
          y: 43,
          reqLevel: 5,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 26_000
        },
        // Quarry Campfire, Sluice Fishing & Ridge Timber
        {
          id: 'campfire_meadows_quarry',
          kind: 'campfire',
          tierId: 'campfire',
          name: 'Quarry Foreman Campfire',
          x: 34,
          y: 15,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_mquarry_basin',
          kind: 'fishing_spot',
          tierId: 'shallow_fish',
          name: 'Sluice Settling Basin (Lv.1 • Rod)',
          x: 57,
          y: 27,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'herb_sunleaf_mquarry_1',
          kind: 'herb_patch',
          tierId: 'sunleaf_patch',
          name: 'Sluice Bank Sunleaf (Lv.1)',
          x: 31,
          y: 26,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 14_000
        },
        makeTreeNode('tree_mquarry_oak_1', 'oak_tree', 43, 8, 'Quarry Rim Oak (Lv.1)'),
        makeTreeNode('tree_mquarry_oak_2', 'oak_tree', 51, 11, 'Quarry Rim Oak (Lv.1)'),
        makeTreeNode('tree_mquarry_oak_3', 'oak_tree', 59, 17, 'Canyon Trail Oak (Lv.1)'),
        makeTreeNode('tree_mquarry_birch_1', 'birch_tree', 24, 6, 'Upper Ridge Birch (Lv.12)'),
        makeTreeNode('tree_mquarry_birch_2', 'birch_tree', 60, 36, 'East Basin Birch (Lv.12)')
      ],
      portals: [
        {
          id: 'portal_quarry_meadows',
          x: 34,
          y: 1,
          label: 'West Meadows & Old Mill (Lv. 1–8)',
          targetZoneId: 'meadows',
          targetX: 16,
          targetY: 53,
          rect: { minX: 33.9, maxX: 36.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_quarry_sunbrook',
          x: 68,
          y: 24,
          label: 'Sunbrook Village & Crossing (Lv. 4–10)',
          targetZoneId: 'sunbrook_crossing',
          targetX: 22,
          targetY: 47,
          rect: { minX: 69.1, maxX: 70, minY: 23.9, maxY: 26.1 },
          edge: 'east',
          style: 'path'
        }
      ]
    },
    spawns: [
      // Upper Sluice Banks (Lv. 1–4 Slimes)
      { templateId: 'emerald_slime', x: 14, y: 25 },
      { templateId: 'emerald_slime', x: 26, y: 25 },
      { templateId: 'emerald_slime', x: 37, y: 25 },
      { templateId: 'emerald_slime', x: 49, y: 26 },
      { templateId: 'crystal_slime', x: 29, y: 34 },
      { templateId: 'crystal_slime', x: 40, y: 35 },
      { templateId: 'crystal_slime', x: 52, y: 34 },
      // Quarry Ledge Beetles (Lv. 5 Timber Beetles)
      { templateId: 'timber_beetle', x: 17, y: 17 },
      { templateId: 'timber_beetle', x: 15, y: 37 },
      { templateId: 'timber_beetle', x: 25, y: 40 },
      { templateId: 'timber_beetle', x: 35, y: 40 },
      { templateId: 'timber_beetle', x: 47, y: 39 },
      { templateId: 'timber_beetle', x: 56, y: 21 }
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

  // Open East (Sunken Catacombs), South (Ashen Citadel), North (Ashwatch Vanguard Camp), and West (Cinder Flats) gates!
  tiles[8][25] = 'stone';
  tiles[9][25] = 'stone';
  tiles[10][25] = 'stone';
  tiles[19][11] = 'stone';
  tiles[19][12] = 'stone';
  tiles[0][11] = 'stone';
  tiles[0][12] = 'stone';
  tiles[8][0] = 'stone';
  tiles[9][0] = 'stone';
  tiles[10][0] = 'stone';

  return {
    map: {
      id: 'ruins',
      name: 'Ashen Ruins',
      subtitle: 'Era 3 Warfront Battlegrounds • Lv. 41–50 Ashen Raiders, Orc Marauders, Cinder Hounds & Ember Imps',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 23,
      spawnY: 9,
      tiles,
      npcs: [
        {
          id: 'npc_kaelen',
          name: 'Vanguard Marshal Kaelen',
          role: 'explorer',
          x: 9,
          y: 3,
          sprite: 'npc_instructor_knight',
          dialogue:
            'Hold the line, adventurer! Ashwatch Vanguard Camp stands north of the shattered aqueduct, Cinder Flats stretch west, and Ashen Citadel looms south across the breach.'
        },
        {
          id: 'board_ruins',
          name: 'Shattered Citadel Warboard',
          role: 'quest_board',
          x: 13,
          y: 3,
          sprite: 'quest_board',
          dialogue:
            'Era 3 Warfront orders, Citadel siege bounties, and Mithril/Emberroot supply requisitions.'
        }
      ],
      resourceNodes: [
        {
          id: 'herb_emberroot_ruins_1',
          kind: 'herb_patch',
          tierId: 'emberroot_patch',
          name: 'Emberroot Cluster (Lv.25)',
          x: 4,
          y: 15,
          reqLevel: 25,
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
        },
        {
          id: 'ore_mithril_ruins_1',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'Mithril Vein (Lv.30)',
          x: 19,
          y: 15,
          reqLevel: 30,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 22_000
        },
        {
          id: 'ore_mithril_ruins_2',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'Aqueduct Mithril Seam (Lv.30)',
          x: 3,
          y: 4,
          reqLevel: 30,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 22_000
        },
        makeTreeNode('tree_ruins_elder_1', 'elderwood_tree', 22, 4)
      ],
      portals: [
        {
          id: 'portal_ruins_catacombs',
          x: 24,
          y: 9,
          label: 'Sunken Catacombs (Lv. 31–40)',
          targetZoneId: 'sunken_catacombs',
          targetX: 2,
          targetY: 9,
          rect: { minX: 25.1, maxX: 26, minY: 7.9, maxY: 11.1 },
          edge: 'east',
          style: 'path'
        },
        {
          id: 'portal_ruins_vanguard',
          x: 11,
          y: 1,
          label: 'Ashwatch Vanguard Camp (Safe Hub • Era 3)',
          targetZoneId: 'vanguard_camp',
          targetX: 11,
          targetY: 23,
          rect: { minX: 10.9, maxX: 13.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_ruins_cinder_flats',
          x: 1,
          y: 9,
          label: 'Cinder Flats (Lv. 44–49)',
          targetZoneId: 'cinder_flats',
          targetX: 35,
          targetY: 5,
          rect: { minX: 0, maxX: 0.9, minY: 7.9, maxY: 11.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_ruins_citadel',
          x: 11,
          y: 18,
          label: 'Ashen Citadel (Lv. 51–60)',
          targetZoneId: 'ashen_citadel',
          targetX: 13,
          targetY: 2,
          rect: { minX: 10.9, maxX: 13.1, minY: 19.1, maxY: 20 },
          edge: 'south',
          style: 'path'
        },
        {
          id: 'portal_enter_lair_cinder_vault',
          x: 6,
          y: 16,
          label: 'Sunken Cinder Vault (Lv. 44–49 Lair)',
          targetZoneId: 'lair_cinder_vault',
          targetX: 10,
          targetY: 12,
          rect: { minX: 5.6, maxX: 7.4, minY: 15.6, maxY: 16.8 },
          style: 'lair'
        }
      ]
    },
    spawns: [
      { templateId: 'ashen_raider', x: 7, y: 6 },
      { templateId: 'ashen_raider', x: 16, y: 13 },
      { templateId: 'ashen_raider', x: 19, y: 6 },
      { templateId: 'orc_marauder', x: 16, y: 6 },
      { templateId: 'orc_marauder', x: 7, y: 13 },
      { templateId: 'cinder_hound', x: 8, y: 11 },
      { templateId: 'cinder_hound', x: 17, y: 11 }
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
  const w = 58;
  const h = 40;
  // Expansive coastal harbor & alpine cove: mossy cliffs North/East + sapphire bay opening West/South
  const tiles = makeGrid(w, h, 'grass', 'cliff');
  paintRect(tiles, 0, 1, 2, 39, 'water');
  paintRect(tiles, 0, 38, 42, 39, 'water');

  // Grand crescent coastal harbor bay with sandy coves, willow headlands & wide Sapphire Strait sea channel
  paintRect(tiles, 6, 8, 33, 30, 'water');
  paintRect(tiles, 0, 21, 7, 25, 'water');
  // Natural sculpted headlands & sandy cove beaches around bay corners
  paintRect(tiles, 6, 8, 10, 10, 'grass');
  paintRect(tiles, 15, 8, 20, 9, 'grass');
  paintRect(tiles, 30, 8, 33, 10, 'grass');
  paintRect(tiles, 6, 28, 12, 31, 'sand');
  paintRect(tiles, 12, 30, 22, 32, 'sand');
  paintRect(tiles, 29, 28, 33, 30, 'grass');
  tiles[11][33] = 'grass';
  tiles[27][33] = 'grass';

  // Main lantern-lit Harbor Road from Mirrorlake Harbor Pier straight east to Valenhold West Gate
  paintWindingPath(
    tiles,
    [
      [34, 18],
      [42, 18],
      [50, 18],
      [57, 18]
    ],
    2,
    'path'
  );
  // North coastal promenade looping past Barnaby's Boathouse to North Cove Pier & West Marsh Pier
  paintWindingPath(
    tiles,
    [
      [36, 17],
      [38, 13],
      [35, 6],
      [24, 5],
      [16, 6],
      [6, 6],
      [4, 13],
      [4, 18]
    ],
    1,
    'path'
  );
  // South coastal lane curving past Lakeside Hearth & Harbor Watch Cottage to South Charter Pier & SE Jetty
  paintWindingPath(
    tiles,
    [
      [36, 20],
      [38, 26],
      [35, 32],
      [24, 34],
      [15, 33]
    ],
    1,
    'path'
  );

  // Cozy packed-earth Lakeside Hearth clearing
  paintOrganicEllipse(tiles, 42.5, 26.5, 3.2, 2.5, 'path');
  paintWindingPath(
    tiles,
    [
      [37, 20],
      [41, 25]
    ],
    2,
    'path'
  );

  // Barnaby's Boathouse (enterable 3x2 lakeside cabin) + earthen porch
  paintRect(tiles, 39, 10, 41, 11, 'wall');
  paintRect(tiles, 38, 12, 42, 13, 'path');

  // Harbor Watch Cottage (decorative 3x2 coastal watch cottage beside the hearth, matches MIRRORLAKE_BUILDINGS)
  paintRect(tiles, 46, 24, 48, 25, 'wall');
  paintRect(tiles, 45, 26, 49, 27, 'path');

  // Five handcrafted timber piers extending cleanly into Mirrorlake Bay
  // Mirrorlake Harbor Pier (x=23..33, y=18..19) — Starfall Caravel moors broadside north in open water (x=22..27.4, y=14.75..18.2)!
  paintRect(tiles, 23, 18, 33, 19, 'bridge'); // East Harbor & Caravel Landing Pier
  paintRect(tiles, 16, 9, 17, 13, 'bridge'); // North Cove Pier (Fly Eddy & Harpoon Deep — clear of Caravel bowsprit)
  paintRect(tiles, 14, 28, 16, 32, 'bridge'); // South Starlight Charter Boat & Lilypad Pier
  paintRect(tiles, 6, 17, 10, 18, 'bridge'); // West Marsh Pier (Spear Dropoff)
  paintRect(tiles, 27, 27, 33, 28, 'bridge'); // Southeast Angler Jetty
  paintRect(tiles, 4, 17, 5, 18, 'path');
  paintRect(tiles, 14, 33, 16, 33, 'path');
  paintRect(tiles, 16, 7, 17, 8, 'path');

  // Open East portal gap returning directly to Valenhold Haven West Gate
  tiles[18][57] = 'path';
  tiles[19][57] = 'path';

  return {
    map: {
      id: 'mirrorlake',
      name: 'Mirrorlake Harbor',
      subtitle: "Coastal Harbor & Bay • Caravel Pier, Warden Halden, Barnaby's Boathouse & Starlight Charter",
      width: w,
      height: h,
      isSafeZone: true,
      spawnX: 55,
      spawnY: 18,
      tiles,
      npcs: [
        {
          id: 'npc_harbor_warden',
          name: 'Warden Halden',
          role: 'explorer',
          x: 35,
          y: 18,
          sprite: 'npc_instructor_knight',
          dialogue:
            'Welcome ashore to Heartland Valleys, traveler! Follow this lantern road east straight through the West Gate into Valenhold Haven—and good fortune out on the roads!'
        },
        {
          id: 'npc_angler',
          name: 'Old Barnaby the Angler',
          role: 'skilling_vendor',
          x: 39,
          y: 14,
          sprite: 'npc_angler',
          dialogue:
            'Tight lines, traveler! Just off the Starfall Caravel? Chat with Warden Halden at the pier, follow the road east into Valenhold Haven, or cast off all five piers around Mirrorlake Bay!'
        }
      ],
      resourceNodes: [
        {
          id: 'fish_mirror_shallow_1',
          kind: 'fishing_spot',
          tierId: 'shallow_fish',
          name: 'Rod Pool (Lv.1 • Rod)',
          x: 30,
          y: 17,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_mirror_shallow_2',
          kind: 'fishing_spot',
          tierId: 'net_fish',
          name: 'Net Shoal (Lv.1 • Net)',
          x: 30,
          y: 20,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_mirror_cove_1',
          kind: 'fishing_spot',
          tierId: 'fly_fish',
          name: 'Fly Eddy (Lv.10 • Fly)',
          x: 15,
          y: 11,
          reqLevel: 10,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_mirror_cove_2',
          kind: 'fishing_spot',
          tierId: 'cove_fish',
          name: 'Lilypad Cove (Lv.15 • Rod)',
          x: 17,
          y: 28,
          reqLevel: 15,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_mirror_deep_1',
          kind: 'fishing_spot',
          tierId: 'spear_fish',
          name: 'Spear Dropoff (Lv.28 • Spear)',
          x: 11,
          y: 17,
          reqLevel: 28,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_mirror_deep_2',
          kind: 'fishing_spot',
          tierId: 'deep_fish',
          name: 'Harpoon Deep (Lv.45 • Harpoon)',
          x: 16,
          y: 14,
          reqLevel: 45,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_mirror_marsh_1',
          kind: 'fishing_spot',
          tierId: 'net_fish',
          name: 'West Reed Shoal (Lv.1 • Net)',
          x: 10,
          y: 19,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_mirror_se_1',
          kind: 'fishing_spot',
          tierId: 'cove_fish',
          name: 'South Jetty Pool (Lv.15 • Rod)',
          x: 26,
          y: 27,
          reqLevel: 15,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'campfire_mirrorlake',
          kind: 'campfire',
          tierId: 'campfire_t2',
          name: 'Lakeside Hearth',
          x: 42,
          y: 26,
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
          name: 'Moonpetal Bloom (Lv.12)',
          x: 42,
          y: 33,
          reqLevel: 12,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'herb_sunleaf_lake_1',
          kind: 'herb_patch',
          tierId: 'sunleaf_patch',
          name: 'Lakeside Sunleaf (Lv.1)',
          x: 8,
          y: 8,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 14_000
        },
        // Shoreline Timber Mix (Oak Lv.1, Silver Birch Lv.12 & Waterside Willows Lv.25 — all on dry land)
        makeTreeNode('tree_mirror_willow_1', 'willow_tree', 31, 30, 'Shoreline Willow (Lv.25)'),
        makeTreeNode('tree_mirror_willow_2', 'willow_tree', 8, 32, 'Cove Willow (Lv.25)'),
        makeTreeNode('tree_mirror_willow_3', 'willow_tree', 32, 9, 'North Point Willow (Lv.25)'),
        makeTreeNode('tree_mirror_willow_4', 'willow_tree', 46, 33, 'South Bank Willow (Lv.25)'),
        makeTreeNode('tree_mirror_oak_1', 'oak_tree', 7, 3, 'Lakeside Oak (Lv.1)'),
        makeTreeNode('tree_mirror_oak_2', 'oak_tree', 28, 3, 'North Ridge Oak (Lv.1)'),
        makeTreeNode('tree_mirror_oak_3', 'oak_tree', 48, 7, 'East Terrace Oak (Lv.1)'),
        makeTreeNode('tree_mirror_oak_4', 'oak_tree', 51, 13, 'Harbor Road Oak (Lv.1)'),
        makeTreeNode('tree_mirror_birch_1', 'birch_tree', 47, 13, 'Alpine Silver Birch (Lv.12)'),
        makeTreeNode('tree_mirror_birch_2', 'birch_tree', 27, 35, 'Shore Silver Birch (Lv.12)'),
        // Era 1 Skilling Depth nodes (PR #174) placed cleanly on expanded Mirrorlake Harbor shores
        {
          id: 'wayfare_mirrorlake_pier',
          kind: 'wayfaring_course',
          tierId: 'wayfaring_course',
          name: 'Mirrorlake Shore Pier Vault (Lv.5)',
          x: 4,
          y: 12,
          reqLevel: 5,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'altar_mirrorlake',
          kind: 'rune_altar',
          tierId: 'rune_altar',
          name: 'Mirrorlake Starlight Altar',
          x: 17,
          y: 4,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'farm_mirrorlake_garden',
          kind: 'farm_plot',
          tierId: 'farm_plot',
          name: 'Mirrorlake Shore Garden (Lv.12)',
          x: 37,
          y: 34,
          reqLevel: 12,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        }
      ],
      portals: [
        {
          id: 'portal_mirrorlake_town',
          x: 56,
          y: 18,
          label: 'Valenhold Haven • West Gate',
          targetZoneId: 'valenhold',
          targetX: 2,
          targetY: 15,
          rect: { minX: 57.1, maxX: 58, minY: 17.9, maxY: 20.1 },
          edge: 'east',
          style: 'path'
        },
        {
          id: 'portal_enter_mirrorlake_boathouse',
          x: 40,
          y: 12,
          label: "Barnaby's Boathouse",
          targetZoneId: 'mirrorlake_boathouse',
          targetX: 7.5,
          targetY: 9,
          rect: { minX: 40.0, maxX: 41.0, minY: 11.95, maxY: 12.55 },
          edge: 'north',
          style: 'door'
        },
        {
          id: 'portal_mirrorlake_starlight',
          x: 15,
          y: 28,
          label: 'Starlight Charter Boat → Starlight Cove',
          targetZoneId: 'starlight_cove',
          targetX: 23,
          targetY: 29,
          rect: { minX: 14.0, maxX: 17.0, minY: 28.05, maxY: 28.9 },
          edge: 'north',
          style: 'path',
          requiredQuestUnlock: 'zone_starlight_cove',
          lockedHint: 'Complete "Lantern of Starlight Cove" (Sister Elara in Valenhold) to unlock the Starlight Charter Boat!'
        }
      ]
    },
    spawns: []
  };
}

function buildWhisperwood(): ZoneBlueprint {
  const w = 68;
  const h = 46;
  // Expansive sunlit woodland forest with mossy cliffs, waterfall Silver Stream, Rowan's Logging Camp & Highland North Trail!
  const tiles = makeGrid(w, h, 'grass', 'cliff');

  // Winding woodland logging roads linking Valenhold (S), Highland Watch (N), Deep Mines (NE) & Sunbrook Village (E)
  paintWindingPath(
    tiles,
    [
      [32, 45],
      [31, 35],
      [32, 24],
      [32, 13],
      [32, 0]
    ],
    2,
    'path'
  );
  paintWindingPath(
    tiles,
    [
      [11, 16],
      [22, 18],
      [31, 22]
    ],
    2,
    'path'
  );
  paintWindingPath(
    tiles,
    [
      [45, 9],
      [51, 7],
      [52, 0]
    ],
    2,
    'path'
  );
  paintWindingPath(
    tiles,
    [
      [32, 23],
      [44, 24],
      [56, 26],
      [67, 26]
    ],
    2,
    'path'
  );

  // Central Woodcutter Camp packed-earth clearing around Forester Rowan, Fletching Bench & Tier 2 Hearth
  paintOrganicEllipse(tiles, 32.0, 22.5, 5.2, 3.4, 'path');

  // Tranquil NW cliff-fed woodland spring lagoon & northern waterfall pouring into meandering Silver Stream
  paintRect(tiles, 1, 1, 9, 2, 'cliff');
  paintOrganicEllipse(tiles, 6.0, 5.0, 4.4, 2.8, 'water');
  // Northern Waterfall Cliff feeding the meandering Silver Stream
  tiles[1][43] = 'cliff';
  tiles[1][44] = 'cliff';
  paintRect(tiles, 43, 2, 44, 20, 'water');
  paintRect(tiles, 44, 20, 45, 26, 'water');
  paintRect(tiles, 43, 26, 44, 45, 'water');
  // Three wooden footbridges across Whisperwood Silver Stream
  paintRect(tiles, 42, 9, 45, 10, 'path');
  paintRect(tiles, 42, 35, 45, 36, 'path');
  paintRect(tiles, 43, 9, 44, 10, 'bridge');
  paintRect(tiles, 44, 24, 45, 25, 'bridge');
  paintRect(tiles, 43, 35, 44, 36, 'bridge');

  // Open South (Valenhold), North (Highland Watch), North-East (Ironpeak Deep Mines) & East (Sunbrook Village) road mouths
  tiles[45][32] = 'path';
  tiles[45][33] = 'path';
  tiles[0][32] = 'path';
  tiles[0][33] = 'path';
  tiles[0][52] = 'path';
  tiles[0][53] = 'path';
  tiles[26][67] = 'path';
  tiles[27][67] = 'path';

  return {
    map: {
      id: 'whisperwood',
      name: 'Whisperwood Edge',
      subtitle: 'Peaceful Forest • Sunlit Timberlands, Silver Stream & Rowan’s Logging Camp',
      width: w,
      height: h,
      isSafeZone: true,
      spawnX: 32,
      spawnY: 43,
      tiles,
      npcs: [
        {
          id: 'npc_woodsman',
          name: 'Forester Rowan',
          role: 'skilling_vendor',
          x: 35,
          y: 21,
          sprite: 'npc_woodsman',
          dialogue:
            'Keep your blade sharp! Fell Oak, Silver Birch, Weeping Willow, and Ancient Elderwood across Silver Stream, climb north through Highland Watch toward Ironpeak Foothills, or duck into the Mossy Tree Hollow on the northeast ridge.'
        }
      ],
      resourceNodes: [
        {
          id: 'farm_whisperwood_glade',
          kind: 'farm_plot',
          tierId: 'farm_plot',
          name: 'Forest Loam Plot (Lv.18)',
          x: 19,
          y: 26,
          reqLevel: 18,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'ranch_whisperwood_paddock',
          kind: 'ranch_pen',
          tierId: 'ranch_pen',
          name: 'Orchard Pasture Pen (Lv.24)',
          x: 25,
          y: 26,
          reqLevel: 24,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'wayfare_whisperwood_canopy',
          kind: 'wayfaring_course',
          tierId: 'wayfaring_course',
          name: 'Canopy Zipline (Lv.18)',
          x: 31,
          y: 25,
          reqLevel: 18,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        // Era 1 Oak Trees (Lv.1 — West Glade & Sunlit Trails)
        makeTreeNode('tree_oak_1', 'oak_tree', 8, 20, 'Oak Tree (Lv.1)'),
        makeTreeNode('tree_oak_2', 'oak_tree', 18, 19, 'Oak Tree (Lv.1)'),
        makeTreeNode('tree_oak_3', 'oak_tree', 19, 37, 'Oak Tree (Lv.1)'),
        makeTreeNode('tree_oak_4', 'oak_tree', 6, 26, 'West Glade Oak (Lv.1)'),
        makeTreeNode('tree_oak_5', 'oak_tree', 10, 38, 'South Clearing Oak (Lv.1)'),
        makeTreeNode('tree_oak_6', 'oak_tree', 22, 31, 'Camp Trail Oak (Lv.1)'),
        makeTreeNode('tree_oak_7', 'oak_tree', 6, 33, 'Mossy Hollow Oak (Lv.1)'),
        makeTreeNode('tree_oak_8', 'oak_tree', 25, 40, 'South Gate Oak (Lv.1)'),
        // Era 1 Silver Birch (Lv.12 — Central & North Ridges)
        makeTreeNode('tree_birch_1', 'birch_tree', 11, 29, 'Silver Birch (Lv.12)'),
        makeTreeNode('tree_birch_2', 'birch_tree', 25, 10, 'Silver Birch (Lv.12)'),
        makeTreeNode('tree_birch_3', 'birch_tree', 38, 12, 'Silver Birch (Lv.12)'),
        makeTreeNode('tree_birch_4', 'birch_tree', 21, 5, 'North Ridge Birch (Lv.12)'),
        makeTreeNode('tree_birch_5', 'birch_tree', 57, 36, 'East Trail Birch (Lv.12)'),
        makeTreeNode('tree_birch_6', 'birch_tree', 49, 17, 'Stream Bend Birch (Lv.12)'),
        // Era 2 Weeping Willow (Lv.25 — Along Silver Stream)
        makeTreeNode('tree_willow_1', 'willow_tree', 41, 6, 'Weeping Willow (Lv.25)'),
        makeTreeNode('tree_willow_2', 'willow_tree', 46, 30, 'Weeping Willow (Lv.25)'),
        makeTreeNode('tree_willow_3', 'willow_tree', 46, 15, 'Stream Bank Willow (Lv.25)'),
        makeTreeNode('tree_willow_4', 'willow_tree', 41, 39, 'Lower Stream Willow (Lv.25)'),
        // Era 3 Ancient Elderwood (Lv.55 — East Elderwood Ridge Return Pocket)
        makeTreeNode('tree_elder_1', 'elderwood_tree', 57, 15, 'Ancient Elderwood (Lv.55)'),
        makeTreeNode('tree_elder_2', 'elderwood_tree', 59, 31, 'Ancient Elderwood (Lv.55)'),
        makeTreeNode('tree_elder_3', 'elderwood_tree', 61, 7, 'Deep Grove Elderwood (Lv.55)'),
        makeTreeNode('tree_elder_4', 'elderwood_tree', 60, 40, 'Old Ridge Elderwood (Lv.55)'),
        // Woodcutter Brick Hearth (Tier 2) & Woodland Fletching Bench
        {
          id: 'campfire_whisperwood',
          kind: 'campfire',
          tierId: 'campfire_t2',
          name: 'Woodcutter Hearth',
          x: 30,
          y: 22,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fletching_bench_whisperwood',
          kind: 'fletching_bench',
          tierId: 'fletching_bench',
          name: 'Woodland Fletching Bench',
          x: 27,
          y: 22,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_whisperwood_brook_1',
          kind: 'fishing_spot',
          tierId: 'fly_fish',
          name: 'Whispering Stream Eddy (Lv.10 • Fly)',
          x: 43,
          y: 17,
          reqLevel: 10,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'herb_sunleaf_wood_1',
          kind: 'herb_patch',
          tierId: 'sunleaf_patch',
          name: 'Sunleaf Herb Patch (Lv.1)',
          x: 18,
          y: 11,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 14_000
        },
        {
          id: 'herb_moonpetal_wood_1',
          kind: 'herb_patch',
          tierId: 'moonpetal_patch',
          name: 'Moonpetal Bloom (Lv.12)',
          x: 12,
          y: 6,
          reqLevel: 12,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'herb_emberroot_wood_1',
          kind: 'herb_patch',
          tierId: 'emberroot_patch',
          name: 'Emberroot Cluster (Lv.25)',
          x: 50,
          y: 39,
          reqLevel: 25,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        makeTreeNode('tree_whisper_pine_1', 'pine_tree', 14, 2, 'Whisperwood Heartland Pine (Lv.6)'),
        makeTreeNode('tree_whisper_pine_2', 'pine_tree', 20, 2, 'Canopy Ridge Pine (Lv.6)'),
        {
          id: 'cauldron_whisperwood',
          kind: 'cauldron',
          tierId: 'cauldron',
          name: 'Whisperwood Herbal Cauldron',
          x: 26,
          y: 2,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'wayfare_whisper_1',
          kind: 'wayfaring_course',
          tierId: 'wayfaring_course',
          name: 'Whisperwood Canopy Post I (Lv.12)',
          x: 35,
          y: 2,
          reqLevel: 12,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'wayfare_whisper_2',
          kind: 'wayfaring_course',
          tierId: 'wayfaring_course',
          name: 'Whisperwood Canopy Post II (Lv.12)',
          x: 41,
          y: 2,
          reqLevel: 12,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'wayfare_whisper_3',
          kind: 'wayfaring_course',
          tierId: 'wayfaring_course',
          name: 'Whisperwood Canopy Post III (Lv.12)',
          x: 47,
          y: 2,
          reqLevel: 12,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        }
      ],
      portals: [
        {
          id: 'portal_whisperwood_town',
          x: 32,
          y: 44,
          label: 'Valenhold Haven • North Gate',
          targetZoneId: 'valenhold',
          targetX: 34,
          targetY: 2,
          rect: { minX: 31.9, maxX: 34.1, minY: 45.1, maxY: 46 },
          edge: 'south',
          style: 'path'
        },
        {
          id: 'portal_whisperwood_highland',
          x: 32,
          y: 1,
          label: 'Highland Watch & Timberline (Lv. 5–12)',
          targetZoneId: 'highland_watch',
          targetX: 32,
          targetY: 41,
          rect: { minX: 31.9, maxX: 34.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_whisperwood_depths',
          x: 52,
          y: 1,
          label: 'Ironpeak Deep Mines (Lv. 10–15)',
          targetZoneId: 'ironpeak_depths',
          targetX: 58,
          targetY: 47,
          rect: { minX: 51.9, maxX: 54.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_whisperwood_sunbrook',
          x: 66,
          y: 26,
          label: 'Sunbrook Village & Crossing (Lv. 4–10)',
          targetZoneId: 'sunbrook_crossing',
          targetX: 22,
          targetY: 2,
          rect: { minX: 67.1, maxX: 68, minY: 25.9, maxY: 28.1 },
          edge: 'east',
          style: 'path'
        },
        {
          id: 'portal_enter_lair_whisper_hollow',
          x: 56,
          y: 10,
          label: 'Mossy Tree Hollow (Lv. 4–6 Lair)',
          targetZoneId: 'lair_whisper_hollow',
          targetX: 9,
          targetY: 11,
          rect: { minX: 55.6, maxX: 57.4, minY: 9.6, maxY: 10.8 },
          style: 'lair'
        }
      ]
    },
    spawns: []
  };
}

function buildHighlandWatch(): ZoneBlueprint {
  const w = 66;
  const h = 44;
  // Scenic alpine timberline ridge climbing from Whisperwood Edge north into Ironpeak Foothills!
  const tiles = makeGrid(w, h, 'grass', 'cliff');

  // Rugged alpine ridge bluffs & scree slopes framing the climb
  paintRect(tiles, 1, 1, 12, 5, 'cliff');
  paintRect(tiles, 53, 1, 64, 5, 'cliff');
  paintOrganicEllipse(tiles, 51.0, 15.0, 8.5, 5.5, 'stone');
  paintOrganicEllipse(tiles, 14.0, 14.0, 7.5, 4.8, 'stone');

  // Winding Highland Trade Road climbing south->north from Whisperwood -> Cascade Bridge -> Watchpost -> Ironpeak
  paintWindingPath(
    tiles,
    [
      [32, 43],
      [33, 35],
      [32, 28],
      [32, 21],
      [34, 13],
      [32, 5],
      [32, 0]
    ],
    2,
    'path'
  );

  // Rushing Highland Cascade Creek cutting west->east across the lower terrace + twin bridges
  tiles[27][3] = 'cliff';
  tiles[27][4] = 'cliff';
  paintRect(tiles, 3, 28, 62, 29, 'water');
  paintRect(tiles, 31, 28, 33, 29, 'bridge'); // Main Stone-and-Timber Highland Bridge
  paintRect(tiles, 14, 28, 15, 29, 'bridge'); // West Ranger Footbridge
  paintRect(tiles, 50, 28, 51, 29, 'bridge'); // East Iron-Ridge Footbridge
  paintRect(tiles, 14, 26, 15, 27, 'path');
  paintRect(tiles, 14, 30, 15, 31, 'path');
  paintRect(tiles, 50, 26, 51, 27, 'path');
  paintRect(tiles, 50, 30, 51, 31, 'path');

  // Old Highland Watchpost clearing (central plateau) + decorative Watchhouse (3x2, HIGHLAND_WATCH_BUILDINGS)
  paintOrganicEllipse(tiles, 32.0, 20.5, 6.2, 3.6, 'path');
  paintRect(tiles, 26, 20, 30, 21, 'stone');
  paintRect(tiles, 27, 18, 29, 19, 'wall');
  // Ruined Stone Signal Tower remnants on the west cliff edge
  tiles[13][10] = 'wall';
  tiles[13][11] = 'wall';
  tiles[14][10] = 'wall';
  tiles[16][10] = 'wall';

  // Open South (Whisperwood Edge) & North (Ironpeak Foothills) road mouths
  tiles[43][32] = 'path';
  tiles[43][33] = 'path';
  tiles[0][32] = 'path';
  tiles[0][33] = 'path';

  return {
    map: {
      id: 'highland_watch',
      name: 'Highland Watch & Timberline',
      subtitle: 'Era 1 Alpine Ridge • Lv. 5–12 Ruined Watchpost, Cascade Crossing & Timberline Wolves',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 32,
      spawnY: 41,
      tiles,
      npcs: [],
      resourceNodes: [
        // Highland Wayfarer Campfire beside Watchpost
        {
          id: 'campfire_highland_watch',
          kind: 'campfire',
          tierId: 'campfire',
          name: 'Watchpost Beacon Fire',
          x: 35,
          y: 20,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        // Alpine Cascade Fly Fishing Spot
        {
          id: 'fish_highland_cascade',
          kind: 'fishing_spot',
          tierId: 'fly_fish',
          name: 'Highland Cascade Eddy (Lv.10 • Fly)',
          x: 24,
          y: 28,
          reqLevel: 10,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        // East Iron Ridge Outcrops (preview of Ironpeak!)
        {
          id: 'ore_highland_copper_1',
          kind: 'ore_vein',
          tierId: 'copper_vein',
          name: 'Ridge Copper Seam (Lv.1)',
          x: 47,
          y: 13,
          reqLevel: 1,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 16_000
        },
        {
          id: 'ore_highland_iron_1',
          kind: 'ore_vein',
          tierId: 'iron_vein',
          name: 'Highland Iron Outcrop (Lv.3)',
          x: 53,
          y: 12,
          reqLevel: 3,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        {
          id: 'ore_highland_iron_2',
          kind: 'ore_vein',
          tierId: 'iron_vein',
          name: 'Highland Iron Outcrop (Lv.3)',
          x: 56,
          y: 16,
          reqLevel: 3,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        {
          id: 'ore_highland_iron_3',
          kind: 'ore_vein',
          tierId: 'iron_vein',
          name: 'Watchtower Crag Iron (Lv.3)',
          x: 15,
          y: 12,
          reqLevel: 3,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        // Alpine Silver Birch, Oak & Cascade Willows
        makeTreeNode('tree_highland_birch_1', 'birch_tree', 8, 35, 'Timberline Silver Birch (Lv.12)'),
        makeTreeNode('tree_highland_birch_2', 'birch_tree', 18, 36, 'Timberline Silver Birch (Lv.12)'),
        makeTreeNode('tree_highland_birch_3', 'birch_tree', 44, 36, 'Timberline Silver Birch (Lv.12)'),
        makeTreeNode('tree_highland_birch_4', 'birch_tree', 55, 35, 'East Ridge Birch (Lv.12)'),
        makeTreeNode('tree_highland_birch_5', 'birch_tree', 21, 9, 'Upper Pass Birch (Lv.12)'),
        makeTreeNode('tree_highland_birch_6', 'birch_tree', 43, 8, 'Upper Pass Birch (Lv.12)'),
        makeTreeNode('tree_highland_oak_1', 'oak_tree', 11, 22, 'Watchpost Oak (Lv.1)'),
        makeTreeNode('tree_highland_oak_2', 'oak_tree', 58, 22, 'Crag Oak (Lv.1)'),
        makeTreeNode('tree_highland_willow_1', 'willow_tree', 21, 26, 'Cascade Willow (Lv.25)'),
        makeTreeNode('tree_highland_willow_2', 'willow_tree', 42, 31, 'Cascade Willow (Lv.25)'),
        {
          id: 'herb_moonpetal_highland_1',
          kind: 'herb_patch',
          tierId: 'moonpetal_patch',
          name: 'Watchtower Moonpetal (Lv.12)',
          x: 12,
          y: 16,
          reqLevel: 12,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'herb_sunleaf_highland_1',
          kind: 'herb_patch',
          tierId: 'sunleaf_patch',
          name: 'Cascade Bank Sunleaf (Lv.1)',
          x: 38,
          y: 26,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 14_000
        }
      ],
      portals: [
        {
          id: 'portal_highland_whisperwood',
          x: 32,
          y: 42,
          label: 'Whisperwood Edge (Safe Timber)',
          targetZoneId: 'whisperwood',
          targetX: 32,
          targetY: 2,
          rect: { minX: 31.9, maxX: 34.1, minY: 43.1, maxY: 44 },
          edge: 'south',
          style: 'path'
        },
        {
          id: 'portal_highland_ironpeak',
          x: 32,
          y: 1,
          label: 'Ironpeak Foothills (Mining & Mountain Lift)',
          targetZoneId: 'ironpeak',
          targetX: 34,
          targetY: 47,
          rect: { minX: 31.9, maxX: 34.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        }
      ]
    },
    spawns: [
      // Lower Timberline Boars & Beetles (Lv.5)
      { templateId: 'wild_boar', x: 14, y: 36 },
      { templateId: 'wild_boar', x: 24, y: 35 },
      { templateId: 'wild_boar', x: 46, y: 34 },
      { templateId: 'timber_beetle', x: 54, y: 33 },
      { templateId: 'timber_beetle', x: 8, y: 23 },
      // Mid-Ridge Cavern Swoopers (Lv.8)
      { templateId: 'quarry_bat', x: 47, y: 20 },
      { templateId: 'quarry_bat', x: 54, y: 19 },
      { templateId: 'quarry_bat', x: 17, y: 19 },
      // Upper Alpine Timber Wolves (Lv.12)
      { templateId: 'timber_wolf', x: 21, y: 12 },
      { templateId: 'timber_wolf', x: 26, y: 7 },
      { templateId: 'timber_wolf', x: 40, y: 10 },
      { templateId: 'timber_wolf', x: 48, y: 9 }
    ]
  };
}

function buildStarlightCove(): ZoneBlueprint {
  const w = 48;
  const h = 34;
  const tiles = makeGrid(w, h, 'water', 'water');

  // Expansive crescent moonlit sanctuary island surrounded by shimmering twilight waters
  paintOrganicEllipse(tiles, 24.0, 16.5, 16.8, 10.6, 'grass');
  paintRect(tiles, 10, 9, 38, 24, 'grass');
  paintOrganicEllipse(tiles, 24.0, 24.5, 9.0, 3.0, 'sand');

  // Weathered mossy Starlight Shrine dais & curving moonlit garden paths to all 5 piers
  paintOrganicEllipse(tiles, 24.0, 15.5, 4.4, 3.0, 'stone');
  paintWindingPath(
    tiles,
    [
      [23, 27],
      [23, 20],
      [24, 17]
    ],
    2,
    'path'
  );
  paintWindingPath(
    tiles,
    [
      [23, 13],
      [23, 8]
    ],
    2,
    'path'
  );
  paintWindingPath(
    tiles,
    [
      [10, 17],
      [17, 16],
      [21, 16]
    ],
    1,
    'path'
  );
  paintWindingPath(
    tiles,
    [
      [10, 12],
      [16, 13],
      [21, 15]
    ],
    1,
    'path'
  );
  paintWindingPath(
    tiles,
    [
      [27, 16],
      [33, 15],
      [38, 15]
    ],
    1,
    'path'
  );

  // Arrival South Charter Boat Pier + West Shoals Crossing Pier + 3 Deep-Water Fishing Piers
  paintRect(tiles, 23, 25, 24, 31, 'bridge'); // South Charter Boat Pier (Mirrorlake)
  paintRect(tiles, 3, 17, 10, 18, 'bridge'); // West Shoals Crossing Pier (Starlight Shoals)
  paintRect(tiles, 4, 12, 10, 13, 'bridge'); // West Harpoon Pier
  paintRect(tiles, 38, 15, 44, 16, 'bridge'); // East Moonlit Reef Pier
  paintRect(tiles, 23, 3, 24, 8, 'bridge'); // North Deep-Water Pier

  return {
    map: {
      id: 'starlight_cove',
      name: 'Starlight Cove',
      subtitle: 'Quest-Unlocked Sanctuary • Moonlit Piers, Ancient Elderwoods & 0%-Burn Starlight Kitchen',
      width: w,
      height: h,
      isSafeZone: true,
      spawnX: 23,
      spawnY: 29,
      tiles,
      npcs: [],
      resourceNodes: [
        // High-tier Deep Dropoff & Cove fishing spots
        {
          id: 'fish_cove_west',
          kind: 'fishing_spot',
          tierId: 'deep_fish',
          name: 'Starlight Deep (Lv.45 • Harpoon)',
          x: 4,
          y: 11,
          reqLevel: 45,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_cove_north',
          kind: 'fishing_spot',
          tierId: 'deep_fish',
          name: 'Starlight Deep (Lv.45 • Harpoon)',
          x: 23,
          y: 2,
          reqLevel: 45,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_cove_east',
          kind: 'fishing_spot',
          tierId: 'fly_fish',
          name: 'Moonlit Reef (Lv.10 • Fly)',
          x: 44,
          y: 14,
          reqLevel: 10,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        // Rare twilight timber groves (Silver Birch, Weeping Willow & Ancient Elderwood)
        makeTreeNode('tree_cove_willow_1', 'willow_tree', 14, 10),
        makeTreeNode('tree_cove_willow_2', 'willow_tree', 33, 10),
        makeTreeNode('tree_cove_elder_1', 'elderwood_tree', 15, 21),
        makeTreeNode('tree_cove_elder_2', 'elderwood_tree', 33, 21),
        makeTreeNode('tree_cove_birch_nw', 'birch_tree', 12, 10),
        makeTreeNode('tree_cove_willow_ne', 'willow_tree', 35, 10),
        makeTreeNode('tree_cove_willow_sw', 'willow_tree', 12, 23),
        makeTreeNode('tree_cove_elder_se', 'elderwood_tree', 35, 23),
        // Sanctuary Starlight Master Kitchen (Tier 4 • 0% Burn!)
        {
          id: 'campfire_starlight_cove',
          kind: 'campfire',
          tierId: 'kitchen_t4',
          name: 'Starlight Kitchen',
          x: 24,
          y: 15,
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
          x: 23,
          y: 31,
          label: 'Charter Boat → Mirrorlake Harbor',
          targetZoneId: 'mirrorlake',
          targetX: 15,
          targetY: 31,
          rect: { minX: 22.9, maxX: 25.1, minY: 31.15, maxY: 32.0 },
          edge: 'south',
          style: 'path'
        },
        {
          id: 'portal_cove_shoals',
          x: 3,
          y: 17,
          label: 'Starlight Shoals (Lv. 101–120)',
          targetZoneId: 'starlight_shoals',
          targetX: 46,
          targetY: 18,
          rect: { minX: 2.8, maxX: 3.65, minY: 16.8, maxY: 19.2 },
          edge: 'west',
          style: 'path',
          minLevel: 90,
          lockedHint: 'Starlight Shoals (Lv.101–120) requires Level 90! Master earlier realms before sailing west.'
        }
      ]
    },
    spawns: []
  };
}

function buildStarlightShoals(): ZoneBlueprint {
  const w = 52;
  const h = 36;
  const tiles = makeGrid(w, h, 'water', 'water');

  // Expansive moonlit coral-sand reef island surrounded by starlit waters
  paintOrganicEllipse(tiles, 26.0, 18.0, 19.2, 12.6, 'sand');
  paintRect(tiles, 10, 8, 42, 27, 'sand');

  // Elevated moonstone sanctum plateau at center of the reef
  paintOrganicEllipse(tiles, 26.0, 18.0, 11.2, 7.2, 'floor_sanctum');
  paintRect(tiles, 10, 17, 43, 18, 'stone');
  paintRect(tiles, 25, 9, 26, 26, 'stone');

  // East arrival pier (from Starlight Cove) & West deep-water fishing pier
  paintRect(tiles, 43, 17, 49, 18, 'bridge');
  paintRect(tiles, 4, 17, 10, 18, 'bridge');

  return {
    map: {
      id: 'starlight_shoals',
      name: 'Starlight Shoals',
      subtitle: 'Era 6 Astral Reef • Lv. 101–120 Tidal Stalkers, Tidecallers & Astral Leviathan Guards',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 46,
      spawnY: 18,
      tiles,
      npcs: [],
      resourceNodes: [
        {
          id: 'ore_starlight_shoals_1',
          kind: 'ore_vein',
          tierId: 'starlight_vein',
          name: 'Starlight Crystal Vein (Lv.85)',
          x: 13,
          y: 10,
          reqLevel: 85,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 36_000
        },
        makeTreeNode('tree_elderwood_shoals_1', 'elderwood_tree', 38, 10),
        {
          id: 'herb_frostbloom_shoals_1',
          kind: 'herb_patch',
          tierId: 'frostbloom_patch',
          name: 'Frostbloom Blossom (Lv.84)',
          x: 13,
          y: 25,
          reqLevel: 84,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 25_000
        },
        {
          id: 'essence_shoals_1',
          kind: 'rune_essence_rock',
          tierId: 'pure_essence_rock',
          name: 'Pure Astral Monolith (Lv.60)',
          x: 38,
          y: 25,
          reqLevel: 60,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'fish_shoals_west',
          kind: 'fishing_spot',
          tierId: 'deep_fish',
          name: 'Starlight Deep (Lv.45 • Harpoon)',
          x: 3,
          y: 17,
          reqLevel: 45,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        }
      ],
      portals: [
        {
          id: 'portal_shoals_cove',
          x: 49,
          y: 17,
          label: 'Starlight Cove (Safe Sanctuary)',
          targetZoneId: 'starlight_cove',
          targetX: 6,
          targetY: 17,
          rect: { minX: 48.35, maxX: 49.2, minY: 16.8, maxY: 19.2 },
          edge: 'east',
          style: 'path'
        }
      ]
    },
    spawns: [
      { templateId: 'tidal_stalker', x: 15, y: 12 },
      { templateId: 'tidal_stalker', x: 18, y: 24 },
      { templateId: 'tidal_stalker', x: 33, y: 24 },
      { templateId: 'tidal_stalker', x: 35, y: 12 },
      { templateId: 'abyssal_tidecaller', x: 22, y: 10 },
      { templateId: 'abyssal_tidecaller', x: 30, y: 12 },
      { templateId: 'abyssal_tidecaller', x: 21, y: 18 },
      { templateId: 'abyssal_tidecaller', x: 31, y: 22 },
      { templateId: 'astral_leviathan_guard', x: 16, y: 18 },
      { templateId: 'astral_leviathan_guard', x: 36, y: 18 }
    ]
  };
}

function buildIronpeak(): ZoneBlueprint {
  const w = 74;
  const h = 50;
  // Grand stepped alpine mining foothills with switchback cliff road, waterfall quench pool, forge yard & Mountain Lift Hub!
  const tiles = makeGrid(w, h, 'stone', 'wall');

  // Expansive terraced quarry basin + northern deep-vein dark slate ledges
  paintRect(tiles, 2, 2, 71, 47, 'stone');
  paintRect(tiles, 4, 5, 69, 17, 'floor_crypt');

  // Dramatic West Alpine Waterfall & Mountain Quench Pool (live waterfall from north cliff!)
  tiles[8][7] = 'cliff';
  tiles[8][8] = 'cliff';
  paintOrganicEllipse(tiles, 8.5, 13.5, 4.2, 4.0, 'water');
  paintRect(tiles, 7, 9, 9, 17, 'water');

  // Winding Switchback Foothill Haulage Road from Highland Watch (S) -> Lower Copper Terraces -> Central Foundry Yard -> Prospector Ledge -> Mountain Lift (N)
  paintWindingPath(
    tiles,
    [
      [34, 49],
      [34, 42],
      [22, 39],
      [16, 33],
      [24, 29],
      [36, 28],
      [48, 28],
      [60, 27],
      [73, 26]
    ],
    2,
    'path'
  );
  // North ascent from Central Forge Yard up to Prospector's Upper Ledge & Mountain Lift Station
  paintWindingPath(
    tiles,
    [
      [34, 27],
      [34, 18],
      [34, 9],
      [34, 0]
    ],
    2,
    'path'
  );

  // Dedicated Central Foundry & East Blast Smelting Yard slate pads
  paintRect(tiles, 20, 23, 52, 30, 'floor_crypt');
  paintRect(tiles, 21, 24, 51, 29, 'stone');

  // North Mountain Lift Station Snowy Boarding Terrace (Travel Hub to Frostpeak Summit!)
  paintRect(tiles, 31, 0, 38, 6, 'snow');
  paintRect(tiles, 33, 2, 36, 5, 'bridge'); // Wooden lift boarding platform!

  // Open South (Highland Watch), East (Ironpeak Deep Mines) & North (Mountain Lift Station) mouths
  tiles[49][34] = 'path';
  tiles[49][35] = 'path';
  tiles[26][73] = 'path';
  tiles[27][73] = 'path';
  tiles[0][34] = 'snow';
  tiles[0][35] = 'snow';

  // Decorative quarry pillars & glowing lava slag channels flanking the forge & smelting yard
  tiles[22][19] = 'wall';
  tiles[22][39] = 'wall';
  tiles[22][53] = 'wall';
  tiles[25][19] = 'lava_crack';
  tiles[24][41] = 'lava_crack';
  tiles[24][51] = 'lava_crack';
  tiles[13][26] = 'lava_crack';

  return {
    map: {
      id: 'ironpeak',
      name: 'Ironpeak Foothills',
      subtitle: 'Mining Foothills • Switchback Quarry, Blast Smelter, Rune Monoliths & Mountain Lift Hub',
      width: w,
      height: h,
      isSafeZone: true,
      spawnX: 34,
      spawnY: 47,
      tiles,
      npcs: [
        {
          id: 'npc_miner',
          name: 'Master Miner Torin',
          role: 'miner',
          x: 28,
          y: 26,
          sprite: 'npc_miner',
          dialogue:
            "Strike true against the foothill seams! Smelt your ore into gleaming bars at the East Blast Smelter, hammer Tier 1–2 gear at my Quarry Forge, or ride the northern Mountain Lift once you're strong enough for Frostpeak Summit!"
        },
        {
          id: 'npc_prospector_durn',
          name: 'Old Prospector Durn',
          role: 'explorer',
          x: 42,
          y: 13,
          sprite: 'npc_miner',
          dialogue:
            'Hear that rumbling behind the timber door? My old drift caved open into a monster pocket — swoopers and a mossy stone golem took over my favorite seam!'
        }
      ],
      resourceNodes: [
        {
          id: 'wayfare_ironpeak_ridge',
          kind: 'wayfaring_course',
          tierId: 'wayfaring_course',
          name: 'Ironpeak Ridge Grapple (Lv.32)',
          x: 32,
          y: 19,
          reqLevel: 32,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'anvil_ironpeak',
          kind: 'anvil',
          tierId: 'anvil_t2',
          name: 'Quarry Forge',
          x: 24,
          y: 26,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'smelter_ironpeak',
          kind: 'anvil',
          tierId: 'smelter_t2',
          name: 'Blast Smelter',
          x: 46,
          y: 26,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'crafting_bench_ironpeak',
          kind: 'crafting_bench',
          tierId: 'crafting_bench',
          name: "Quarry Gemcutter's Bench",
          x: 35,
          y: 25,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        // Lower Switchback Copper Seams
        {
          id: 'ore_copper_1',
          kind: 'ore_vein',
          tierId: 'copper_vein',
          name: 'Copper Seam (Lv.1)',
          x: 11,
          y: 41,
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
          x: 18,
          y: 44,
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
          x: 44,
          y: 41,
          reqLevel: 1,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 16_000
        },
        {
          id: 'ore_copper_4',
          kind: 'ore_vein',
          tierId: 'copper_vein',
          name: 'Copper Seam (Lv.1)',
          x: 54,
          y: 42,
          reqLevel: 1,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 16_000
        },
        // Mid-Quarry & East Tunnel Iron Veins
        {
          id: 'ore_iron_1',
          kind: 'ore_vein',
          tierId: 'iron_vein',
          name: 'Iron Vein (Lv.3)',
          x: 9,
          y: 26,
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
          x: 59,
          y: 34,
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
          x: 65,
          y: 36,
          reqLevel: 3,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        {
          id: 'ore_iron_4',
          kind: 'ore_vein',
          tierId: 'iron_vein',
          name: 'Iron Vein (Lv.3)',
          x: 61,
          y: 21,
          reqLevel: 3,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        {
          id: 'ore_iron_5',
          kind: 'ore_vein',
          tierId: 'iron_vein',
          name: 'Iron Vein (Lv.3)',
          x: 67,
          y: 22,
          reqLevel: 3,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        // Upper Foothill Mithril Lodes
        {
          id: 'ore_mithril_1',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'Mithril Lode (Lv.5)',
          x: 17,
          y: 11,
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
          x: 25,
          y: 9,
          reqLevel: 5,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 24_000
        },
        {
          id: 'ore_mithril_3',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'Mithril Lode (Lv.5)',
          x: 54,
          y: 10,
          reqLevel: 5,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 24_000
        },
        {
          id: 'ore_mithril_4',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'Mithril Lode (Lv.5)',
          x: 63,
          y: 12,
          reqLevel: 5,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 24_000
        },
        // High-Altitude Starlight Crystal Return Veins
        {
          id: 'ore_starlight_1',
          kind: 'ore_vein',
          tierId: 'starlight_vein',
          name: 'Starlight Crystal Vein (Lv.7)',
          x: 20,
          y: 6,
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
          x: 52,
          y: 6,
          reqLevel: 7,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 28_000
        },
        {
          id: 'ore_starlight_3',
          kind: 'ore_vein',
          tierId: 'starlight_vein',
          name: 'Starlight Crystal Vein (Lv.7)',
          x: 65,
          y: 7,
          reqLevel: 7,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 28_000
        },
        // Glowing Rune Essence Monoliths (Era 3 Enchanting return destination!)
        {
          id: 'essence_ironpeak_1',
          kind: 'rune_essence_rock',
          tierId: 'rune_essence_rock',
          name: 'Rune Essence Monolith (Lv.1)',
          x: 29,
          y: 38,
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
          x: 15,
          y: 18,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 14_000
        },
        {
          id: 'essence_ironpeak_3',
          kind: 'rune_essence_rock',
          tierId: 'rune_essence_rock',
          name: 'Rune Essence Monolith (Lv.1)',
          x: 56,
          y: 15,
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
          x: 41,
          y: 17,
          reqLevel: 5,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        {
          id: 'herb_emberroot_ironpeak_2',
          kind: 'herb_patch',
          tierId: 'emberroot_patch',
          name: 'Emberroot Cluster (Lv.5)',
          x: 66,
          y: 41,
          reqLevel: 5,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        {
          id: 'ore_ironpeak_silver_1',
          kind: 'ore_vein',
          tierId: 'silver_vein',
          name: 'Quarry Tin-Silver Seam (Lv.6)',
          x: 2,
          y: 4,
          reqLevel: 6,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'ore_ironpeak_silver_2',
          kind: 'ore_vein',
          tierId: 'silver_vein',
          name: 'Quarry Tin-Silver Seam (Lv.6)',
          x: 35,
          y: 4,
          reqLevel: 6,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'wayfare_ironpeak_handhold',
          kind: 'wayfaring_course',
          tierId: 'wayfaring_course',
          name: 'Ironpeak Switchback Handhold (Lv.10)',
          x: 13,
          y: 12,
          reqLevel: 10,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        }
      ],
      portals: [
        {
          id: 'portal_ironpeak_highland',
          x: 34,
          y: 48,
          label: 'Highland Watch & Timberline (South Trail)',
          targetZoneId: 'highland_watch',
          targetX: 32,
          targetY: 2,
          rect: { minX: 33.9, maxX: 36.1, minY: 49.1, maxY: 50 },
          edge: 'south',
          style: 'path'
        },
        {
          id: 'portal_ironpeak_frostpeak',
          x: 34,
          y: 1,
          label: 'Mountain Lift Station → Frostpeak Summit (Lv. 81–90)',
          targetZoneId: 'frostpeak_summit',
          targetX: 6,
          targetY: 17,
          rect: { minX: 33.9, maxX: 36.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path',
          minLevel: 70,
          lockedHint: 'The Frostpeak Mountain Lift (Lv.81–90) requires Level 70! Brave earlier realms before ascending to the summit.'
        },
        {
          id: 'portal_ironpeak_depths',
          x: 72,
          y: 26,
          label: 'Ironpeak Deep Mines (Lv. 10–15)',
          targetZoneId: 'ironpeak_depths',
          targetX: 2,
          targetY: 24,
          rect: { minX: 73.1, maxX: 74, minY: 25.9, maxY: 28.1 },
          edge: 'east',
          style: 'path'
        },
        {
          id: 'portal_enter_lair_prospector_shaft',
          x: 46,
          y: 11,
          label: 'Collapsed Mine Pocket (Lv. 8–11 Lair)',
          targetZoneId: 'lair_prospector_shaft',
          targetX: 10,
          targetY: 12,
          rect: { minX: 45.6, maxX: 47.4, minY: 10.6, maxY: 11.7 },
          style: 'lair'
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

  // Subtle meandering desert caravan track (open sweeping wind-rippled golden dunes everywhere else!)
  paintWindingPath(tiles, [
    [1, 9],
    [8, 9],
    [15, 9],
    [22, 10],
    [26, 9]
  ], 1, 'path');

  // Weathered ancient Nomad Oasis Sanctuary sandstone dais (organic ruin stone ellipse)
  paintOrganicEllipse(tiles, 13.0, 7.5, 3.2, 2.0, 'stone');

  // Organic curved turquoise Mirage Oasis lagoon + wooden fishing dock (fish_dunes_oasis at 12, 12 stays in water!)
  paintOrganicEllipse(tiles, 12.5, 13.0, 3.8, 2.4, 'water');
  paintRect(tiles, 12, 10, 13, 11, 'bridge');

  // Sandstone obelisks & desert mesa ruins for tactical kiting
  tiles[4][7] = 'wall';
  tiles[4][8] = 'wall';
  tiles[4][19] = 'wall';
  tiles[14][4] = 'wall';
  tiles[14][21] = 'wall';
  tiles[15][21] = 'wall';

  // Open north caravan road (Sunspire Oasis), west canyon (Ashen Citadel), and east pass (Mirage Canyon)
  paintWindingPath(tiles, [
    [13, 6],
    [13, 0]
  ], 1, 'path');
  tiles[0][13] = 'sand';
  tiles[0][14] = 'sand';
  tiles[8][0] = 'sand';
  tiles[9][0] = 'sand';
  tiles[10][0] = 'sand';
  tiles[9][27] = 'sand';
  tiles[10][27] = 'sand';

  return {
    map: {
      id: 'sunscorched_dunes',
      name: 'Sunscorched Dunes',
      subtitle: 'Era 4 Desert Frontier • Lv. 61–67 Dune Hyenas, Scorpions, Scarabs & Nomad Oasis',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 2,
      spawnY: 9,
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
            'Peace upon your steps, traveler. Brew Desert Saffron at our oasis cauldron, rest north at Sunspire Oasis—and beware the Scarab Vault beneath the southern dunes!'
        },
        {
          id: 'board_sunscorched_dunes',
          name: 'Oasis Caravan Task Board',
          role: 'quest_board',
          x: 15,
          y: 9,
          sprite: 'quest_board',
          dialogue:
            'Daily desert caravan tasks, sun-glass & mirage trophies, apothecary orders, and regional desert warrants.'
        }
      ],
      resourceNodes: [
        {
          id: 'farm_dunes_oasis',
          kind: 'farm_plot',
          tierId: 'farm_plot',
          name: 'Oasis Terrace Plot (Lv.45)',
          x: 8,
          y: 11,
          reqLevel: 45,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'wayfare_dunes_glider',
          kind: 'wayfaring_course',
          tierId: 'wayfaring_course',
          name: 'Oasis Glider (Lv.58)',
          x: 8,
          y: 8,
          reqLevel: 58,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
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
          name: 'Sunfire Arcane Altar',
          x: 11,
          y: 7,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fletching_bench_dunes',
          kind: 'fletching_bench',
          tierId: 'fletching_bench',
          name: 'Oasis Fletching Bench',
          x: 10,
          y: 4,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'crafting_bench_dunes',
          kind: 'crafting_bench',
          tierId: 'crafting_bench',
          name: "Nomad Jeweler's Bench",
          x: 15,
          y: 4,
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
          name: 'Mirage Oasis (Lv.5 • Fly)',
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
          id: 'portal_dunes_citadel',
          x: 1,
          y: 9,
          label: 'Ashen Citadel (Lv. 51–60)',
          targetZoneId: 'ashen_citadel',
          targetX: 25,
          targetY: 9,
          rect: { minX: 0, maxX: 0.9, minY: 7.9, maxY: 11.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_dunes_oasis',
          x: 13,
          y: 1,
          label: 'Sunspire Oasis (Safe Hub)',
          targetZoneId: 'oasis_haven',
          targetX: 18,
          targetY: 23,
          rect: { minX: 12.9, maxX: 15.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_dunes_mirage',
          x: 26,
          y: 9,
          label: 'Mirage Canyon (Lv. 71–76)',
          targetZoneId: 'mirage_canyon',
          targetX: 2,
          targetY: 9,
          rect: { minX: 27.1, maxX: 28, minY: 8.9, maxY: 11.1 },
          edge: 'east',
          style: 'path'
        },
        {
          id: 'portal_enter_lair_scarab_vault',
          x: 23,
          y: 17,
          label: 'Buried Scarab Vault (Lv. 63–66 Lair)',
          targetZoneId: 'lair_scarab_vault',
          targetX: 11,
          targetY: 13,
          rect: { minX: 22.6, maxX: 24.2, minY: 16.6, maxY: 17.7 },
          style: 'lair'
        }
      ]
    },
    spawns: [
      // Era 4 Desert Frontier roster (Lv.61–70, 7 calm-density spawns: 5 melee / 2 ranged)
      { templateId: 'dune_hyena', x: 5, y: 6 },
      { templateId: 'dune_hyena', x: 17, y: 16 },
      { templateId: 'dune_scorpion', x: 7, y: 16 },
      { templateId: 'dune_scorpion', x: 19, y: 12 },
      { templateId: 'dune_scorpion', x: 18, y: 6 },
      { templateId: 'sand_djinn', x: 24, y: 6 },
      { templateId: 'sand_djinn', x: 25, y: 12 }
    ]
  };
}

function buildFrostpeakSummit(): ZoneBlueprint {
  const w = 28;
  const h = 20;
  const tiles = makeGrid(w, h, 'snow', 'wall');

  // Walkable organic frozen alpine glacier basin in the center
  paintOrganicEllipse(tiles, 13.5, 10.5, 4.2, 2.8, 'ice');

  // Summit Watch rugged alpine rock overlook (quarry bedrock sheet, organic cliff-hugging shelf)
  paintOrganicEllipse(tiles, 13.5, 4.5, 3.0, 1.9, 'stone');

  // Natural rocky mountain pass landing ascending from Ironpeak Quarry (South)
  paintOrganicEllipse(tiles, 6.0, 17.0, 1.6, 1.8, 'stone');

  // Alpine crags framing the battlefield
  tiles[6][8] = 'wall';
  tiles[6][19] = 'wall';

  // Open south pass (Ironpeak Quarry) and east alpine pass (Glacier Ridge)
  tiles[19][5] = 'snow';
  tiles[19][6] = 'snow';
  tiles[9][27] = 'snow';
  tiles[10][27] = 'snow';
  tiles[9][26] = 'snow';
  tiles[10][26] = 'snow';

  return {
    map: {
      id: 'frostpeak_summit',
      name: 'Frostpeak Summit',
      subtitle: 'Era 5 Alpine Proving Grounds • Lv. 81–90 Frost Yetis & Glacier Wyrms',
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
          x: 14,
          y: 4,
          sprite: 'npc_eirik',
          dialogue:
            'The summit wind cuts deep, hero. Warm your hands by the watch fire, attune runes at our altar, and watch the frozen lake for Glacier Wyrms!'
        },
        {
          id: 'board_frostpeak',
          name: 'Frostpeak Watch Board',
          role: 'quest_board',
          x: 12,
          y: 3,
          sprite: 'quest_board',
          dialogue:
            'Daily alpine patrol contracts, frost trophy bounties, runic & timber orders, and Summit Watch warrants.'
        }
      ],
      resourceNodes: [
        {
          id: 'farm_frostpeak_hothouse',
          kind: 'farm_plot',
          tierId: 'farm_plot',
          name: 'Alpine Hothouse Plot (Lv.75)',
          x: 11,
          y: 14,
          reqLevel: 75,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'ranch_frostpeak_alpaca',
          kind: 'ranch_pen',
          tierId: 'ranch_pen',
          name: 'Alpine Sanctuary Pen (Lv.65)',
          x: 17,
          y: 14,
          reqLevel: 65,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'wayfare_frostpeak_bridge',
          kind: 'wayfaring_course',
          tierId: 'wayfaring_course',
          name: 'Ice-Crest Leap (Lv.78)',
          x: 8,
          y: 11,
          reqLevel: 78,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'altar_frostpeak',
          kind: 'rune_altar',
          tierId: 'rune_altar',
          name: 'Frostpeak Arcane Altar',
          x: 15,
          y: 5,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fletching_bench_frostpeak',
          kind: 'fletching_bench',
          tierId: 'fletching_bench',
          name: 'Alpine Fletching Bench',
          x: 20,
          y: 4,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'crafting_bench_frostpeak',
          kind: 'crafting_bench',
          tierId: 'crafting_bench',
          name: 'Frostpeak Crafting Bench',
          x: 7,
          y: 4,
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
        },
        makeTreeNode('tree_frostpeak_elder_w', 'elderwood_tree', 5, 11),
        makeTreeNode('tree_frostpeak_elder_e', 'elderwood_tree', 22, 12),
        makeTreeNode('tree_frostpeak_ashen_nw', 'ashen_tree', 3, 4),
        makeTreeNode('tree_frostpeak_ashen_ne', 'ashen_tree', 24, 4)
      ],
      portals: [
        {
          id: 'portal_frostpeak_ironpeak',
          x: 6,
          y: 18,
          label: 'Mountain Lift Station → Ironpeak Foothills',
          targetZoneId: 'ironpeak',
          targetX: 34,
          targetY: 3,
          rect: { minX: 4.9, maxX: 7.1, minY: 19.1, maxY: 20 },
          edge: 'south',
          style: 'path'
        },
        {
          id: 'portal_frostpeak_glacier',
          x: 26,
          y: 10,
          label: 'Glacier Ridge (Lv. 91–100)',
          targetZoneId: 'glacier_ridge',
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

  // Open west pass (Glacier Ridge) and east pass (Caldera Core)
  tiles[9][0] = 'stone';
  tiles[10][0] = 'stone';
  tiles[9][27] = 'stone';
  tiles[10][27] = 'stone';

  return {
    map: {
      id: 'obsidian_caldera',
      name: 'Obsidian Caldera',
      subtitle: 'Era 7 Volcanic Rim • Lv. 121–132 Magma Hounds & Pyro Acolytes',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 2,
      spawnY: 10,
      tiles,
      npcs: [
        {
          id: 'npc_ash_watcher',
          name: 'Ash-Watcher Ignis',
          role: 'explorer',
          x: 6,
          y: 11,
          sprite: 'npc_slayer',
          dialogue:
            'Only seasoned 2nd-Job champions endure the air of Obsidian Caldera. Keep your remedies ready—beyond the eastern lava arch beats the Caldera Core.'
        },
        {
          id: 'board_caldera',
          name: 'Caldera Watch Board',
          role: 'quest_board',
          x: 4,
          y: 12,
          sprite: 'quest_board',
          dialogue:
            'Volcanic rim contracts, magma core trophies, and apex Obsidian Caldera hunting warrants.'
        }
      ],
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
          id: 'ore_magma_caldera',
          kind: 'ore_vein',
          tierId: 'magma_vein',
          name: 'Magma Ore Vein (Lv.9)',
          x: 5,
          y: 16,
          reqLevel: 9,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 28_000
        },
        {
          id: 'herb_emberbloom_caldera',
          kind: 'herb_patch',
          tierId: 'emberbloom_patch',
          name: 'Emberbloom Blossom (Lv.10)',
          x: 6,
          y: 7,
          reqLevel: 10,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 22_000
        },
        {
          id: 'tree_ashen_caldera',
          kind: 'tree',
          tierId: 'ashen_tree',
          name: 'Ashen Ironwood (Lv.9)',
          x: 5,
          y: 4,
          reqLevel: 9,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 30_000
        },
        {
          id: 'fish_cinder_caldera',
          kind: 'fishing_spot',
          tierId: 'caldera_fish',
          name: 'Thermal Vent (Lv.120 • Harpoon)',
          x: 7,
          y: 15,
          reqLevel: 120,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'ore_magma_caldera_2',
          kind: 'ore_vein',
          tierId: 'magma_vein',
          name: 'Magma Ore Vein (Lv.9)',
          x: 24,
          y: 7,
          reqLevel: 9,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 28_000
        },
        {
          id: 'tree_ashen_caldera_2',
          kind: 'tree',
          tierId: 'ashen_tree',
          name: 'Ashen Ironwood (Lv.9)',
          x: 24,
          y: 17,
          reqLevel: 9,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 30_000
        }
      ],
      portals: [
        {
          id: 'portal_caldera_glacier',
          x: 1,
          y: 10,
          label: 'Glacier Ridge (Lv. 91–100)',
          targetZoneId: 'glacier_ridge',
          targetX: 25,
          targetY: 10,
          rect: { minX: 0, maxX: 0.9, minY: 8.9, maxY: 11.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_caldera_core',
          x: 26,
          y: 10,
          label: 'Caldera Core (Lv. 133–140)',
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
  const w = 78;
  const h = 54;
  // Towering mossy woodland along the King's Road east of Sunbrook Village with waterfall spring, Kaelen's Camp & reserved Canopy Course Park!
  const tiles = makeGrid(w, h, 'grass', 'cliff');
  paintRect(tiles, 0, 50, 24, 53, 'water');
  paintOrganicEllipse(tiles, 11.0, 51.5, 12.0, 3.0, 'water');
  paintRect(tiles, 1, 1, 5, 3, 'cliff');
  paintRect(tiles, 72, 1, 76, 3, 'cliff');
  paintRect(tiles, 72, 49, 76, 52, 'cliff');

  // Winding King's Road running West (Sunbrook Village) -> Ranger Kaelen's Frontier Camp -> East (Briarwood Chapel & Hollow)
  paintWindingPath(
    tiles,
    [
      [0, 26],
      [12, 27],
      [25, 26],
      [38, 26],
      [51, 25],
      [64, 26],
      [77, 26]
    ],
    2,
    'path'
  );
  // North ranger spur up toward the reserved Lv.12 Briarwood Treetop Agility Clearing
  paintWindingPath(
    tiles,
    [
      [38, 24],
      [42, 18],
      [48, 14]
    ],
    1,
    'path'
  );
  // Reserved landscaped Briarwood Treetop Agility Clearing (open oval clearing ready for Pass 3B Lv.12 course!)
  paintRect(tiles, 48, 16, 62, 16, 'path');
  paintRect(tiles, 62, 10, 62, 16, 'path');
  paintRect(tiles, 48, 10, 62, 10, 'path');
  paintRect(tiles, 48, 10, 48, 16, 'path');

  // Ranger Kaelen's rustic beaten-earth frontier camp clearing
  paintOrganicEllipse(tiles, 38.0, 26.0, 4.4, 3.0, 'path');

  // Waterfall-fed Shaded Woodland Spring (west-central tranquil pool crossed by wooden angler's footbridge)
  tiles[16][24] = 'cliff';
  tiles[16][25] = 'cliff';
  paintOrganicEllipse(tiles, 24.5, 19.2, 3.4, 2.6, 'water');
  paintRect(tiles, 23, 17, 26, 21, 'water');
  // Keep shoreline willow banks crisp dry grass
  tiles[17][20] = 'grass';
  tiles[21][20] = 'grass';
  tiles[21][28] = 'grass';
  paintRect(tiles, 24, 22, 25, 24, 'bridge'); // Short angler's footbridge on south bank

  // Carved Rocky Timber Wolf Ridge Highland Outcrop (NE cliffside rocky ledge)
  paintOrganicEllipse(tiles, 66.0, 9.0, 6.2, 4.4, 'stone');
  paintRect(tiles, 60, 3, 71, 3, 'cliff');
  paintRect(tiles, 71, 4, 71, 8, 'cliff');

  // Mossy Ancient Ruins Clearing (SE mossy stonework)
  paintOrganicEllipse(tiles, 59.0, 40.0, 6.2, 4.6, 'stone');
  tiles[36][56] = 'wall';
  tiles[36][57] = 'wall';
  tiles[36][61] = 'wall';
  tiles[37][61] = 'wall';
  tiles[43][55] = 'wall';
  tiles[44][55] = 'wall';

  // Open West (Sunbrook Village) & East (Briarwood Chapel & Hollow) road mouths
  tiles[26][0] = 'path';
  tiles[27][0] = 'path';
  tiles[26][77] = 'path';
  tiles[27][77] = 'path';

  return {
    map: {
      id: 'briarwood_thicket',
      name: "Briarwood Gate & King's Road",
      subtitle: 'Era 1 Deep Woodland • Lv. 9–14 Shaded Spring, Ranger Kaelen’s Camp & Canopy Ridge',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 2,
      spawnY: 26,
      tiles,
      npcs: [
        {
          id: 'npc_ranger_kaelen',
          name: 'Ranger Kaelen',
          role: 'explorer',
          x: 38,
          y: 25,
          sprite: 'npc_instructor_ranger',
          dialogue:
            'Keep your eyes on the canopy, traveler. A Broodspinner nested inside Spider Hollow just east in Briarwood Chapel & Hollow — clear the hollow before the webs choke the King’s Road.'
        }
      ],
      resourceNodes: [
        {
          id: 'herb_moonpetal_briar_1',
          kind: 'herb_patch',
          tierId: 'moonpetal_patch',
          name: 'Moonpetal Bloom (Lv.3)',
          x: 31,
          y: 15,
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
          x: 12,
          y: 34,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 14_000
        },
        {
          id: 'herb_emberroot_briar_1',
          kind: 'herb_patch',
          tierId: 'emberroot_patch',
          name: 'Emberroot Cluster (Lv.5)',
          x: 66,
          y: 44,
          reqLevel: 5,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        {
          id: 'fish_briar_spring_1',
          kind: 'fishing_spot',
          tierId: 'spear_fish',
          name: 'Shaded Spring Pool (Lv.4 • Spear)',
          x: 24,
          y: 21,
          reqLevel: 4,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'campfire_briarwood_camp',
          kind: 'campfire',
          tierId: 'campfire',
          name: 'Ranger Trail Campfire',
          x: 35,
          y: 27,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        // Deep-Woodland Timber Mix (Oak, Birch, Willow & Ancient Elderwood)
        makeTreeNode('tree_briar_oak_1', 'oak_tree', 8, 16, 'Briar Edge Oak (Lv.1)'),
        makeTreeNode('tree_briar_oak_2', 'oak_tree', 12, 14, 'Briar Oak (Lv.1)'),
        makeTreeNode('tree_briar_oak_3', 'oak_tree', 9, 39, 'South Path Oak (Lv.1)'),
        makeTreeNode('tree_briar_birch_1', 'birch_tree', 22, 7, 'North Briar Birch (Lv.3)'),
        makeTreeNode('tree_briar_birch_2', 'birch_tree', 38, 7, 'Hollow Ridge Birch (Lv.3)'),
        makeTreeNode('tree_briar_birch_3', 'birch_tree', 29, 34, 'Spring Trail Birch (Lv.3)'),
        makeTreeNode('tree_briar_birch_4', 'birch_tree', 44, 34, 'Stronghold Birch (Lv.3)'),
        makeTreeNode('tree_briar_birch_5', 'birch_tree', 70, 21, 'Wolf Ridge Birch (Lv.3)'),
        makeTreeNode('tree_briar_willow_1', 'willow_tree', 20, 20, 'Briar Weeping Willow (Lv.5)'),
        makeTreeNode('tree_briar_willow_2', 'willow_tree', 39, 45, 'Briar Weeping Willow (Lv.5)'),
        makeTreeNode('tree_briar_willow_3', 'willow_tree', 19, 16, 'Spring Bank Willow (Lv.5)'),
        makeTreeNode('tree_briar_willow_4', 'willow_tree', 30, 47, 'Bog Margin Willow (Lv.5)'),
        makeTreeNode('tree_briar_willow_5', 'willow_tree', 34, 19, 'Hollow Creek Willow (Lv.5)'),
        makeTreeNode('tree_briar_elder_1', 'elderwood_tree', 44, 6, 'Wild Ancient Elderwood (Lv.7)'),
        makeTreeNode('tree_briar_elder_2', 'elderwood_tree', 69, 31, 'Wild Ancient Elderwood (Lv.7)'),
        makeTreeNode('tree_briar_elder_3', 'elderwood_tree', 73, 13, 'Deep Thicket Elderwood (Lv.7)'),
        makeTreeNode('tree_briar_elder_4', 'elderwood_tree', 68, 41, 'Troll Ruin Elderwood (Lv.7)'),
        makeTreeNode('tree_briar_elder_5', 'elderwood_tree', 37, 49, 'Old Briar Elderwood (Lv.7)'),
        {
          id: 'ore_briar_mithril_1',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'Ridge Mithril Outcrop (Lv.5)',
          x: 68,
          y: 7,
          reqLevel: 5,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 24_000
        },
        {
          id: 'ore_briar_iron_1',
          kind: 'ore_vein',
          tierId: 'iron_vein',
          name: 'Mossy Iron Boulder (Lv.3)',
          x: 62,
          y: 12,
          reqLevel: 3,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        makeTreeNode('tree_briar_pine_1', 'pine_tree', 5, 4, 'Briar Edge Heartland Pine (Lv.6)'),
        makeTreeNode('tree_briar_pine_2', 'pine_tree', 11, 2, 'Thornridge Heartland Pine (Lv.6)'),
        {
          id: 'wayfare_briarwood_vine',
          kind: 'wayfaring_course',
          tierId: 'wayfaring_course',
          name: 'Briarwood Ridge Vine-Swing (Lv.15)',
          x: 20,
          y: 2,
          reqLevel: 15,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'cauldron_briarwood',
          kind: 'cauldron',
          tierId: 'cauldron',
          name: 'Briarwood Ranger Cauldron',
          x: 26,
          y: 2,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'ranch_briarwood_glade',
          kind: 'ranch_pen',
          tierId: 'ranch_pen',
          name: 'Briarwood Glade Enclosure (Lv.16)',
          x: 35,
          y: 2,
          reqLevel: 16,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        }
      ],
      portals: [
        {
          id: 'portal_briarwood_sunbrook',
          x: 1,
          y: 26,
          label: 'Sunbrook Village & Crossing (Lv. 4–10)',
          targetZoneId: 'sunbrook_crossing',
          targetX: 71,
          targetY: 24,
          rect: { minX: 0, maxX: 0.9, minY: 25.9, maxY: 28.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_briarwood_chapel_grounds',
          x: 76,
          y: 26,
          label: 'Briarwood Chapel & Hollow (Lv. 11–16)',
          targetZoneId: 'briarwood_chapel_grounds',
          targetX: 2,
          targetY: 24,
          rect: { minX: 77.1, maxX: 78, minY: 25.9, maxY: 28.1 },
          edge: 'east',
          style: 'path'
        }
      ]
    },
    spawns: [
      // Pocket 1 — West Briar Webs (Lv.9 • 7 Briar Spiders)
      { templateId: 'briar_spider', x: 9, y: 10 },
      { templateId: 'briar_spider', x: 15, y: 19 },
      { templateId: 'briar_spider', x: 25, y: 10 },
      { templateId: 'briar_spider', x: 34, y: 9 },
      { templateId: 'briar_spider', x: 13, y: 36 },
      { templateId: 'briar_spider', x: 21, y: 40 },
      { templateId: 'briar_spider', x: 17, y: 11 },
      // Pocket 2 — Timber Wolf Ridge & Southern Briar (Lv.12 • 11 Timber Wolves)
      { templateId: 'timber_wolf', x: 26, y: 37 },
      { templateId: 'timber_wolf', x: 46, y: 36 },
      { templateId: 'timber_wolf', x: 54, y: 20 },
      { templateId: 'timber_wolf', x: 64, y: 9 },
      { templateId: 'timber_wolf', x: 67, y: 15 },
      { templateId: 'timber_wolf', x: 70, y: 20 },
      { templateId: 'timber_wolf', x: 42, y: 42 },
      { templateId: 'timber_wolf', x: 50, y: 44 },
      { templateId: 'timber_wolf', x: 38, y: 12 },
      { templateId: 'timber_wolf', x: 52, y: 11 },
      { templateId: 'timber_wolf', x: 34, y: 40 },
      // Pocket 3 — SE Mossy Ruin Patrol (Lv.16 • 3 Moss Trolls)
      { templateId: 'moss_troll', x: 57, y: 39 },
      { templateId: 'moss_troll', x: 62, y: 42 },
      { templateId: 'moss_troll', x: 56, y: 46 }
    ]
  };
}

function buildBriarwoodChapelGrounds(): ZoneBlueprint {
  const w = 74;
  const h = 50;
  // Deep ancient Briarwood sanctuary housing the Ruined Chapel, Spider Hollow, Standing Stones & Guarded Frontier Gate to Era 2!
  const tiles = makeGrid(w, h, 'grass', 'cliff');
  paintRect(tiles, 1, 1, 5, 4, 'cliff');
  paintRect(tiles, 67, 1, 72, 4, 'cliff');
  paintRect(tiles, 1, 43, 8, 48, 'water');

  // Winding forest road West (Briarwood Gate) -> Chapel Crossroads -> East (Blightwood Outskirts)
  paintWindingPath(
    tiles,
    [
      [0, 24],
      [14, 24],
      [27, 25],
      [38, 25],
      [51, 24],
      [63, 24],
      [73, 24]
    ],
    2,
    'path'
  );
  // North mossy chapel lane up to Briarwood Ruined Chapel & branching east to Spider Hollow
  paintWindingPath(
    tiles,
    [
      [33, 24],
      [33, 18],
      [33, 14]
    ],
    2,
    'path'
  );
  paintWindingPath(
    tiles,
    [
      [36, 17],
      [43, 16],
      [49, 16]
    ],
    1,
    'path'
  );
  // South fortified Frontier Road descending to the Guarded Frontier Gate (Era 2 -> Goblin Outpost!)
  paintWindingPath(
    tiles,
    [
      [42, 26],
      [42, 34],
      [42, 42],
      [42, 49]
    ],
    2,
    'path'
  );

  // Briarwood Ruined Chapel (enterable 3x2 overgrown woodland sanctuary — matches BRIARWOOD_CHAPEL_BUILDINGS!)
  paintRect(tiles, 31, 14, 35, 15, 'stone');
  paintRect(tiles, 32, 12, 34, 13, 'wall');

  // Ancient Standing Stone Clearing (SW mossy sanctuary ring)
  paintOrganicEllipse(tiles, 22.0, 36.5, 7.2, 5.2, 'stone');
  tiles[33][18] = 'wall';
  tiles[33][26] = 'wall';
  tiles[40][18] = 'wall';
  tiles[40][26] = 'wall';

  // Guarded Frontier Gate Bastion Approach (stone-paved southern frontier checkpoint!)
  paintRect(tiles, 38, 43, 47, 48, 'stone');
  tiles[44][38] = 'wall';
  tiles[45][38] = 'wall';
  tiles[44][47] = 'wall';
  tiles[45][47] = 'wall';

  // Tranquil Eastern Sanctuary Pond (rare herb clearing & fishing spot)
  paintOrganicEllipse(tiles, 60.0, 36.0, 4.6, 3.2, 'water');
  paintRect(tiles, 55, 36, 57, 36, 'bridge');

  // Open West (Briarwood Gate), East (Blightwood Outskirts) & South (Guarded Frontier Gate -> Goblin Outpost) mouths
  tiles[24][0] = 'path';
  tiles[25][0] = 'path';
  tiles[24][73] = 'path';
  tiles[25][73] = 'path';
  tiles[49][42] = 'stone';
  tiles[49][43] = 'stone';

  return {
    map: {
      id: 'briarwood_chapel_grounds',
      name: 'Briarwood Chapel & Hollow',
      subtitle: 'Era 1 Haunted Sanctum • Lv. 11–16 Ruined Chapel, Spider Hollow & Guarded Frontier Gate',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 2,
      spawnY: 24,
      tiles,
      npcs: [],
      resourceNodes: [
        {
          id: 'fish_chapel_pond',
          kind: 'fishing_spot',
          tierId: 'spear_fish',
          name: 'Sanctum Moss Pool (Lv.4 • Spear)',
          x: 58,
          y: 36,
          reqLevel: 4,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'herb_moonpetal_chapel_1',
          kind: 'herb_patch',
          tierId: 'moonpetal_patch',
          name: 'Chapel Yard Moonpetal (Lv.12)',
          x: 27,
          y: 14,
          reqLevel: 12,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'herb_moonpetal_chapel_2',
          kind: 'herb_patch',
          tierId: 'moonpetal_patch',
          name: 'Standing Stone Moonpetal (Lv.12)',
          x: 22,
          y: 36,
          reqLevel: 12,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'herb_emberroot_chapel_1',
          kind: 'herb_patch',
          tierId: 'emberroot_patch',
          name: 'Hollow Glade Emberroot (Lv.25)',
          x: 64,
          y: 31,
          reqLevel: 25,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        {
          id: 'herb_sunleaf_chapel_1',
          kind: 'herb_patch',
          tierId: 'sunleaf_patch',
          name: 'Chapel Path Sunleaf (Lv.1)',
          x: 15,
          y: 20,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 14_000
        },
        {
          id: 'campfire_chapel_gate',
          kind: 'campfire',
          tierId: 'campfire',
          name: 'Frontier Watch Brazier Fire',
          x: 39,
          y: 42,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        // Ancient Woodland Groves & Hidden Mithril Boulder
        makeTreeNode('tree_chapel_birch_1', 'birch_tree', 10, 12, 'Chapel Edge Birch (Lv.12)'),
        makeTreeNode('tree_chapel_birch_2', 'birch_tree', 20, 8, 'North Chapel Birch (Lv.12)'),
        makeTreeNode('tree_chapel_willow_1', 'willow_tree', 54, 34, 'Sanctum Willow (Lv.25)'),
        makeTreeNode('tree_chapel_willow_2', 'willow_tree', 64, 40, 'Sanctum Willow (Lv.25)'),
        makeTreeNode('tree_chapel_elder_1', 'elderwood_tree', 58, 9, 'Hollow Crown Elderwood (Lv.55)'),
        makeTreeNode('tree_chapel_elder_2', 'elderwood_tree', 66, 15, 'Eastern Briar Elderwood (Lv.55)'),
        makeTreeNode('tree_chapel_elder_3', 'elderwood_tree', 14, 42, 'Stone Ring Elderwood (Lv.55)'),
        {
          id: 'ore_chapel_mithril_1',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'Moss-Clad Mithril Vein (Lv.5)',
          x: 64,
          y: 7,
          reqLevel: 5,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 24_000
        }
      ],
      portals: [
        {
          id: 'portal_chapel_briarwood',
          x: 1,
          y: 24,
          label: "Briarwood Gate & King's Road (Lv. 9–14)",
          targetZoneId: 'briarwood_thicket',
          targetX: 75,
          targetY: 26,
          rect: { minX: 0, maxX: 0.9, minY: 23.9, maxY: 26.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_chapel_blightwood_outskirts',
          x: 72,
          y: 24,
          label: 'Blightwood Outskirts (Lv. 13–17)',
          targetZoneId: 'blightwood_outskirts',
          targetX: 2,
          targetY: 22,
          rect: { minX: 73.1, maxX: 74, minY: 23.9, maxY: 26.1 },
          edge: 'east',
          style: 'path'
        },
        {
          id: 'portal_briarwood_goblin',
          x: 42,
          y: 48,
          label: 'Guarded Frontier Gate → Goblin Outpost (Era 2 • Lv. 21–30)',
          targetZoneId: 'goblin_outpost',
          targetX: 13,
          targetY: 2,
          rect: { minX: 41.9, maxX: 44.1, minY: 49.1, maxY: 50 },
          edge: 'south',
          style: 'path',
          minLevel: 18,
          lockedHint: 'The Guarded Frontier Gate to Era 2 Goblin Outpost (Lv.21–30) requires Level 18!'
        },
        {
          id: 'portal_enter_lair_spider_hollow',
          x: 49,
          y: 15,
          label: 'Spider Hollow (Lv. 11–15 Lair)',
          targetZoneId: 'lair_spider_hollow',
          targetX: 11,
          targetY: 14,
          rect: { minX: 48.6, maxX: 50.4, minY: 14.6, maxY: 15.7 },
          style: 'lair'
        },
        {
          id: 'portal_enter_briarwood_chapel',
          x: 33,
          y: 14,
          label: 'Briarwood Ruined Chapel',
          targetZoneId: 'briarwood_chapel',
          targetX: 6.5,
          targetY: 9,
          rect: { minX: 33.0, maxX: 34.0, minY: 13.95, maxY: 14.55 },
          edge: 'north',
          style: 'door'
        }
      ]
    },
    spawns: [
      // Pocket 1 — Spider Hollow Approaches (NE • 5 Briar Spiders)
      { templateId: 'briar_spider', x: 43, y: 11 },
      { templateId: 'briar_spider', x: 54, y: 12 },
      { templateId: 'briar_spider', x: 57, y: 18 },
      { templateId: 'briar_spider', x: 45, y: 20 },
      { templateId: 'briar_spider', x: 63, y: 19 },
      // Pocket 2 — Chapel Woods & West Glade (NW • 5 Timber Wolves)
      { templateId: 'timber_wolf', x: 12, y: 15 },
      { templateId: 'timber_wolf', x: 22, y: 15 },
      { templateId: 'timber_wolf', x: 16, y: 29 },
      { templateId: 'timber_wolf', x: 32, y: 29 },
      { templateId: 'timber_wolf', x: 51, y: 29 },
      // Pocket 3 — Ancient Standing Stone Clearing & South Briar (SW/SE • 5 Moss Trolls)
      { templateId: 'moss_troll', x: 19, y: 36 },
      { templateId: 'moss_troll', x: 25, y: 36 },
      { templateId: 'moss_troll', x: 22, y: 42 },
      { templateId: 'moss_troll', x: 32, y: 41 },
      { templateId: 'moss_troll', x: 51, y: 42 }
    ]
  };
}

function buildIronpeakDepths(): ZoneBlueprint {
  const w = 72;
  const h = 50;
  // Multi-chamber subterranean mine with rail haulage tunnels, Crystal Pool Chamber, Deep Mithril Vault & Arcane Return Pocket!
  const tiles = makeGrid(w, h, 'floor_crypt', 'wall');

  // Thick subterranean rock ribs dividing 4 grand galleries
  paintRect(tiles, 20, 1, 22, 20, 'wall');
  paintRect(tiles, 20, 29, 22, 48, 'wall');
  paintRect(tiles, 47, 1, 49, 18, 'wall');
  paintRect(tiles, 47, 27, 49, 36, 'wall');

  // Main East-West Mine Haulage Gallery + North/South loops across all 4 subterranean chambers
  paintRect(tiles, 1, 24, 65, 25, 'path'); // Main Rail Corridor
  paintRect(tiles, 9, 6, 11, 43, 'path'); // West Ore Haulage Spine
  paintRect(tiles, 4, 5, 19, 18, 'stone'); // NW Haulage Chamber
  paintRect(tiles, 4, 30, 19, 44, 'stone'); // SW Haulage Chamber
  paintRect(tiles, 23, 5, 46, 44, 'stone'); // Central Crystal Pool Chamber
  paintRect(tiles, 50, 4, 68, 23, 'stone'); // NE Deep Mithril Vault
  paintRect(tiles, 50, 28, 68, 45, 'stone'); // SE Arcane Return Chamber
  paintRect(tiles, 58, 42, 59, 49, 'path'); // South Hillside Exit toward Whisperwood Edge

  // Subterranean Crystal Pool in Central Chamber crossed by sturdy timber mine bridge
  paintOrganicEllipse(tiles, 34.5, 24.5, 7.2, 8.0, 'water');
  paintRect(tiles, 29, 18, 40, 31, 'water');
  paintRect(tiles, 28, 24, 41, 25, 'bridge'); // Main East-West Mine Bridge across Crystal Pool
  paintRect(tiles, 34, 15, 35, 34, 'bridge'); // North-South Crystal Inspection Footbridge

  // Glowing volcanic slag cracks near the deepest ore veins
  tiles[7][58] = 'lava_crack';
  tiles[11][64] = 'lava_crack';
  tiles[41][55] = 'lava_crack';
  tiles[38][14] = 'lava_crack';

  // Open West tunnel mouth (Ironpeak Foothills) & South hillside cave mouth (Whisperwood Edge)
  tiles[24][0] = 'path';
  tiles[25][0] = 'path';
  tiles[49][58] = 'path';
  tiles[49][59] = 'path';

  return {
    map: {
      id: 'ironpeak_depths',
      name: 'Ironpeak Deep Mines',
      subtitle: 'Era 1 Wild Cavern • Lv. 10–15 Rich Mithril/Iron Galleries, Crystal Pool & Rune Shafts',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 2,
      spawnY: 24,
      tiles,
      npcs: [],
      resourceNodes: [
        {
          id: 'ore_depths_iron_1',
          kind: 'ore_vein',
          tierId: 'iron_vein',
          name: 'Deep Iron Seam (Lv.3)',
          x: 6,
          y: 8,
          reqLevel: 3,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'ore_depths_iron_2',
          kind: 'ore_vein',
          tierId: 'iron_vein',
          name: 'Deep Iron Seam (Lv.3)',
          x: 15,
          y: 41,
          reqLevel: 3,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'ore_depths_iron_3',
          kind: 'ore_vein',
          tierId: 'iron_vein',
          name: 'Deep Iron Seam (Lv.3)',
          x: 26,
          y: 8,
          reqLevel: 3,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'ore_depths_iron_4',
          kind: 'ore_vein',
          tierId: 'iron_vein',
          name: 'Deep Iron Seam (Lv.3)',
          x: 6,
          y: 35,
          reqLevel: 3,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'ore_depths_mithril_1',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'Vault Mithril Lode (Lv.5)',
          x: 54,
          y: 7,
          reqLevel: 5,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 22_000
        },
        {
          id: 'ore_depths_mithril_2',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'Vault Mithril Lode (Lv.5)',
          x: 63,
          y: 13,
          reqLevel: 5,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 22_000
        },
        {
          id: 'ore_depths_mithril_3',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'Vault Mithril Lode (Lv.5)',
          x: 62,
          y: 21,
          reqLevel: 5,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 22_000
        },
        {
          id: 'ore_depths_starlight_1',
          kind: 'ore_vein',
          tierId: 'starlight_vein',
          name: 'Deep Starlight Crystal (Lv.7)',
          x: 65,
          y: 6,
          reqLevel: 7,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 26_000
        },
        {
          id: 'ore_depths_starlight_2',
          kind: 'ore_vein',
          tierId: 'starlight_vein',
          name: 'Deep Starlight Crystal (Lv.7)',
          x: 64,
          y: 42,
          reqLevel: 7,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 26_000
        },
        {
          id: 'essence_depths_1',
          kind: 'rune_essence_rock',
          tierId: 'rune_essence_rock',
          name: 'Crystal Chamber Monolith (Lv.1)',
          x: 42,
          y: 10,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 14_000
        },
        {
          id: 'essence_depths_2',
          kind: 'rune_essence_rock',
          tierId: 'rune_essence_rock',
          name: 'Crystal Chamber Monolith (Lv.1)',
          x: 27,
          y: 39,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 14_000
        },
        {
          id: 'essence_depths_3',
          kind: 'rune_essence_rock',
          tierId: 'rune_essence_rock',
          name: 'Deep Arcane Monolith (Lv.1)',
          x: 54,
          y: 42,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 14_000
        },
        {
          id: 'fish_depths_pool_1',
          kind: 'fishing_spot',
          tierId: 'spear_fish',
          name: 'Subterranean Crystal Pool (Lv.4 • Spear)',
          x: 33,
          y: 23,
          reqLevel: 4,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'herb_emberroot_depths_1',
          kind: 'herb_patch',
          tierId: 'emberroot_patch',
          name: 'Slag-Crack Emberroot (Lv.5)',
          x: 52,
          y: 39,
          reqLevel: 5,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        {
          id: 'ore_depths_silver_1',
          kind: 'ore_vein',
          tierId: 'silver_vein',
          name: 'Quarry Tin-Silver Seam (Lv.6)',
          x: 2,
          y: 4,
          reqLevel: 6,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'ore_depths_silver_2',
          kind: 'ore_vein',
          tierId: 'silver_vein',
          name: 'Quarry Tin-Silver Seam (Lv.6)',
          x: 8,
          y: 4,
          reqLevel: 6,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'ore_depths_silver_3',
          kind: 'ore_vein',
          tierId: 'silver_vein',
          name: 'Quarry Tin-Silver Seam (Lv.6)',
          x: 19,
          y: 4,
          reqLevel: 6,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 18_000
        }
      ],
      portals: [
        {
          id: 'portal_depths_ironpeak',
          x: 1,
          y: 24,
          label: 'Ironpeak Foothills (Smelter & Forge)',
          targetZoneId: 'ironpeak',
          targetX: 71,
          targetY: 26,
          rect: { minX: 0, maxX: 0.9, minY: 23.9, maxY: 26.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_depths_whisperwood',
          x: 58,
          y: 48,
          label: 'Whisperwood Edge (Timberlands)',
          targetZoneId: 'whisperwood',
          targetX: 52,
          targetY: 2,
          rect: { minX: 57.9, maxX: 60.1, minY: 49.1, maxY: 50 },
          edge: 'south',
          style: 'path'
        }
      ]
    },
    spawns: [
      { templateId: 'quarry_bat', x: 7, y: 13 },
      { templateId: 'quarry_bat', x: 15, y: 11 },
      { templateId: 'quarry_bat', x: 14, y: 33 },
      { templateId: 'quarry_bat', x: 8, y: 39 },
      { templateId: 'quarry_bat', x: 17, y: 24 },
      { templateId: 'moss_golem', x: 26, y: 13 },
      { templateId: 'moss_golem', x: 43, y: 16 },
      { templateId: 'moss_golem', x: 26, y: 33 },
      { templateId: 'moss_golem', x: 43, y: 35 },
      { templateId: 'moss_golem', x: 54, y: 31 },
      { templateId: 'deep_crawler', x: 55, y: 12 },
      { templateId: 'deep_crawler', x: 61, y: 17 },
      { templateId: 'deep_crawler', x: 58, y: 39 },
      { templateId: 'deep_crawler', x: 64, y: 30 },
      { templateId: 'deep_crawler', x: 53, y: 20 }
    ]
  };
}

function buildSunbrookCrossing(): ZoneBlueprint {
  const w = 74;
  const h = 50;
  // Expansive river-valley hamlet: waterfall-fed Sunbrook River, arched timber bridges, orchard terraces & north ore bluff
  const tiles = makeGrid(w, h, 'grass', 'cliff');

  // Main East-West King's Road from West Meadows -> Sunbrook Hamlet -> River Bridge -> Scout Mara's Camp -> Briarwood Gate
  paintWindingPath(tiles, [
    [0, 24],
    [10, 24],
    [18, 24],
    [28, 24],
    [35, 24],
    [42, 24],
    [52, 25],
    [62, 24],
    [73, 24]
  ], 2, 'path');

  // North-South valley road linking Whisperwood (N) <-> Sunbrook Hamlet <-> Meadows Bronze Quarry (S)
  paintWindingPath(tiles, [
    [22, 0],
    [22, 9],
    [23, 17],
    [22, 24],
    [22, 34],
    [22, 42],
    [22, 49]
  ], 2, 'path');

  // Side trails to the North Bluff Quarry, East Raider Ridge & South Orchard Footbridge
  paintWindingPath(tiles, [
    [23, 15],
    [31, 15],
    [39, 15],
    [48, 12],
    [54, 10]
  ], 1, 'path');
  paintWindingPath(tiles, [
    [42, 23],
    [49, 19],
    [58, 17]
  ], 1, 'path');
  paintWindingPath(tiles, [
    [23, 36],
    [31, 36],
    [40, 36],
    [48, 32],
    [53, 26]
  ], 1, 'path');

  // Northern Waterfall Cliff pouring into the S-curving Sunbrook River (x=33..37)
  tiles[1][34] = 'cliff';
  tiles[1][35] = 'cliff';
  tiles[1][36] = 'cliff';
  paintRect(tiles, 34, 2, 36, 13, 'water');
  paintRect(tiles, 35, 13, 37, 21, 'water');
  paintRect(tiles, 34, 21, 36, 30, 'water');
  paintRect(tiles, 32, 30, 35, 34, 'water');
  paintRect(tiles, 32, 34, 34, 49, 'water');

  // Three handcrafted timber bridges spanning Sunbrook River (North Bluff, Main King's Road, South Orchard)
  paintRect(tiles, 34, 15, 37, 16, 'bridge');
  paintRect(tiles, 33, 24, 37, 25, 'bridge');
  paintRect(tiles, 31, 36, 35, 37, 'bridge');

  // Sunbrook Riverside Hamlet Yard & Cottage (x=16..18, y=19..20 on beaten-earth yard)
  paintRect(tiles, 15, 18, 20, 23, 'path');
  paintRect(tiles, 16, 19, 18, 20, 'wall');

  // Central East-Bank Crossing Camp clearing around Scout Mara & Hearth
  paintOrganicEllipse(tiles, 42.0, 23.4, 4.2, 3.2, 'path');

  // Carved North Cliffside Copper & Iron Bluff Amphitheater (x=46..64, y=4..10)
  paintRect(tiles, 46, 4, 64, 10, 'stone');
  tiles[10][46] = 'grass';
  tiles[10][47] = 'grass';
  tiles[10][64] = 'grass';
  tiles[9][64] = 'grass';
  paintRect(tiles, 45, 2, 65, 3, 'cliff');
  paintRect(tiles, 45, 4, 45, 8, 'cliff');
  paintRect(tiles, 65, 4, 65, 8, 'cliff');

  // Goblin Raider Hut Ridge clearing (around 59, 16)
  paintOrganicEllipse(tiles, 59.0, 16.5, 3.8, 2.8, 'path');

  // Rustic West-Bank Orchard ruins
  tiles[12][8] = 'wall';
  tiles[12][9] = 'wall';
  tiles[13][8] = 'wall';
  tiles[31][10] = 'wall';
  tiles[31][11] = 'wall';

  // Open all 4 cardinal road mouths cleanly
  tiles[24][0] = 'path';
  tiles[25][0] = 'path';
  tiles[0][22] = 'path';
  tiles[0][23] = 'path';
  tiles[49][22] = 'path';
  tiles[49][23] = 'path';
  tiles[24][73] = 'path';
  tiles[25][73] = 'path';

  return {
    map: {
      id: 'sunbrook_crossing',
      name: 'Sunbrook Village & Crossing',
      subtitle: 'Era 1 River Hamlet & Orchards • Lv. 4–10 Fishing Eddies, Ore Bluffs & Timber',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 2,
      spawnY: 24,
      tiles,
      npcs: [
        {
          id: 'npc_scout_mara',
          name: 'Scout Mara',
          role: 'explorer',
          x: 41,
          y: 24,
          sprite: 'npc_instructor_ranger',
          dialogue:
            'Stay sharp on the northeast ridge — a band of Goblin Looters built a ramshackle hut past the ore bluff and have been raiding Valenhold supply carts!'
        }
      ],
      resourceNodes: [
        {
          id: 'fish_sunbrook_fly_1',
          kind: 'fishing_spot',
          tierId: 'fly_fish',
          name: 'Sunbrook Fly Eddy (Lv.3 • Fly)',
          x: 37,
          y: 19,
          reqLevel: 3,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_sunbrook_cove_1',
          kind: 'fishing_spot',
          tierId: 'cove_fish',
          name: 'Orchard Bend Pool (Lv.3 • Rod)',
          x: 34,
          y: 41,
          reqLevel: 3,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_sunbrook_waterfall_1',
          kind: 'fishing_spot',
          tierId: 'fly_fish',
          name: 'Cascade Pool (Lv.3 • Fly)',
          x: 36,
          y: 8,
          reqLevel: 3,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'ore_sunbrook_copper_1',
          kind: 'ore_vein',
          tierId: 'copper_vein',
          name: 'Bluff Copper Seam (Lv.1)',
          x: 48,
          y: 5,
          reqLevel: 1,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 16_000
        },
        {
          id: 'ore_sunbrook_copper_2',
          kind: 'ore_vein',
          tierId: 'copper_vein',
          name: 'Bluff Copper Seam (Lv.1)',
          x: 53,
          y: 5,
          reqLevel: 1,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 16_000
        },
        {
          id: 'ore_sunbrook_iron_1',
          kind: 'ore_vein',
          tierId: 'iron_vein',
          name: 'Bluff Iron Vein (Lv.3)',
          x: 58,
          y: 6,
          reqLevel: 3,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        {
          id: 'ore_sunbrook_iron_2',
          kind: 'ore_vein',
          tierId: 'iron_vein',
          name: 'Bluff Iron Vein (Lv.3)',
          x: 62,
          y: 8,
          reqLevel: 3,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        // River-Valley Timber Pockets (Oak, Silver Birch, Riverside Willows & 1 rare Ridge Elderwood)
        makeTreeNode('tree_sunbrook_oak_1', 'oak_tree', 6, 8, 'Orchard Oak (Lv.1)'),
        makeTreeNode('tree_sunbrook_oak_2', 'oak_tree', 7, 39, 'South Flats Oak (Lv.1)'),
        makeTreeNode('tree_sunbrook_oak_3', 'oak_tree', 15, 7, 'North Bank Oak (Lv.1)'),
        makeTreeNode('tree_sunbrook_oak_4', 'oak_tree', 49, 39, 'Meadow Bend Oak (Lv.1)'),
        makeTreeNode('tree_sunbrook_birch_1', 'birch_tree', 11, 17, 'Orchard Silver Birch (Lv.3)'),
        makeTreeNode('tree_sunbrook_birch_2', 'birch_tree', 43, 42, 'South Bend Silver Birch (Lv.3)'),
        makeTreeNode('tree_sunbrook_birch_3', 'birch_tree', 63, 35, 'East Slope Birch (Lv.3)'),
        makeTreeNode('tree_sunbrook_birch_4', 'birch_tree', 67, 11, 'Bluff Silver Birch (Lv.3)'),
        makeTreeNode('tree_sunbrook_willow_1', 'willow_tree', 31, 20, 'Sunbrook Willow (Lv.5)'),
        makeTreeNode('tree_sunbrook_willow_2', 'willow_tree', 39, 9, 'Waterfall Bank Willow (Lv.5)'),
        makeTreeNode('tree_sunbrook_willow_3', 'willow_tree', 29, 41, 'South Bend Willow (Lv.5)'),
        makeTreeNode('tree_sunbrook_willow_4', 'willow_tree', 38, 30, 'Crossing Bank Willow (Lv.5)'),
        makeTreeNode('tree_sunbrook_elder_1', 'elderwood_tree', 68, 7, 'East Ridge Elderwood (Lv.7)'),
        {
          id: 'herb_moonpetal_sunbrook_1',
          kind: 'herb_patch',
          tierId: 'moonpetal_patch',
          name: 'Riverbank Moonpetal (Lv.3)',
          x: 27,
          y: 44,
          reqLevel: 3,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'herb_moonpetal_sunbrook_2',
          kind: 'herb_patch',
          tierId: 'moonpetal_patch',
          name: 'Orchard Moonpetal (Lv.3)',
          x: 13,
          y: 35,
          reqLevel: 3,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'campfire_sunbrook',
          kind: 'campfire',
          tierId: 'campfire',
          name: 'Crossing Campfire Hearth (Tier 1)',
          x: 43,
          y: 22,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        makeTreeNode('tree_sunbrook_pine_1', 'pine_tree', 8, 2, 'Crossing Heartland Pine (Lv.6)'),
        makeTreeNode('tree_sunbrook_pine_2', 'pine_tree', 14, 2, 'Sunbrook Ridge Pine (Lv.6)'),
        {
          id: 'farm_sunbrook_terrace',
          kind: 'farm_plot',
          tierId: 'farm_plot',
          name: 'Sunbrook Crossing Terrace (Lv.6)',
          x: 23,
          y: 2,
          reqLevel: 6,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'ranch_sunbrook_coop',
          kind: 'ranch_pen',
          tierId: 'ranch_pen',
          name: 'Sunbrook Crossing Coop (Lv.6)',
          x: 26,
          y: 2,
          reqLevel: 6,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'ore_sunbrook_silver_1',
          kind: 'ore_vein',
          tierId: 'silver_vein',
          name: 'Sunbrook Tin-Silver Seam (Lv.6)',
          x: 47,
          y: 4,
          reqLevel: 6,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 18_000
        }
      ],
      portals: [
        {
          id: 'portal_sunbrook_meadows',
          x: 1,
          y: 24,
          label: 'West Meadows & Old Mill (Lv. 1–8)',
          targetZoneId: 'meadows',
          targetX: 79,
          targetY: 28,
          rect: { minX: 0, maxX: 0.9, minY: 23.9, maxY: 26.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_sunbrook_whisperwood',
          x: 22,
          y: 1,
          label: 'Whisperwood Edge (Safe Timber)',
          targetZoneId: 'whisperwood',
          targetX: 65,
          targetY: 26,
          rect: { minX: 21.9, maxX: 24.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_sunbrook_quarry',
          x: 22,
          y: 48,
          label: 'Meadows Bronze Quarry (Mining • Lv. 2–5)',
          targetZoneId: 'meadows_quarry',
          targetX: 67,
          targetY: 24,
          rect: { minX: 21.9, maxX: 24.1, minY: 49.1, maxY: 50 },
          edge: 'south',
          style: 'path'
        },
        {
          id: 'portal_sunbrook_briarwood',
          x: 72,
          y: 24,
          label: "Briarwood Gate & King's Road (Lv. 9–14)",
          targetZoneId: 'briarwood_thicket',
          targetX: 2,
          targetY: 26,
          rect: { minX: 73.1, maxX: 74, minY: 23.9, maxY: 26.1 },
          edge: 'east',
          style: 'path'
        },
        {
          id: 'portal_enter_lair_goblin_hut',
          x: 59,
          y: 16,
          label: 'Goblin Raider Hut (Lv. 8–11 Lair)',
          targetZoneId: 'lair_goblin_hut',
          targetX: 9,
          targetY: 12,
          rect: { minX: 58.6, maxX: 60.4, minY: 15.6, maxY: 16.7 },
          style: 'lair'
        }
      ]
    },
    spawns: [
      // West-bank slime & orchard boar pocket
      { templateId: 'emerald_slime', x: 8, y: 31 },
      { templateId: 'emerald_slime', x: 14, y: 38 },
      { templateId: 'emerald_slime', x: 9, y: 42 },
      { templateId: 'wild_boar', x: 10, y: 12 },
      { templateId: 'wild_boar', x: 16, y: 11 },
      { templateId: 'wild_boar', x: 7, y: 18 },
      { templateId: 'wild_boar', x: 28, y: 10 },
      { templateId: 'wild_boar', x: 28, y: 31 },
      // East-bank wild boar & spider ridge pocket
      { templateId: 'wild_boar', x: 46, y: 16 },
      { templateId: 'wild_boar', x: 52, y: 20 },
      { templateId: 'wild_boar', x: 45, y: 33 },
      { templateId: 'wild_boar', x: 56, y: 33 },
      { templateId: 'wild_boar', x: 55, y: 42 },
      { templateId: 'wild_boar', x: 64, y: 29 },
      { templateId: 'briar_spider', x: 64, y: 16 },
      { templateId: 'briar_spider', x: 67, y: 20 },
      { templateId: 'briar_spider', x: 65, y: 41 }
    ]
  };
}

function buildBlightwoodOutskirts(): ZoneBlueprint {
  const w = 68;
  const h = 46;
  // Twilight fen borderlands: crooked fence lines, violet marsh pools, Warden Sylvi's lantern camp & corrupted roots
  const tiles = makeGrid(w, h, 'grass', 'cliff');

  // Winding misty lantern road from Briarwood Chapel & Hollow (W) -> Sylvi's Ward Camp -> Blightwood Heart (E)
  paintWindingPath(tiles, [
    [0, 22],
    [11, 22],
    [22, 22],
    [27, 22],
    [36, 21],
    [47, 23],
    [57, 22],
    [67, 22]
  ], 2, 'path');

  // Side foraging trails north to the Mire Pond & south to the Wolf Clearing
  paintWindingPath(tiles, [
    [26, 21],
    [26, 13],
    [37, 10],
    [48, 12]
  ], 1, 'path');
  paintWindingPath(tiles, [
    [27, 24],
    [28, 33],
    [40, 36],
    [52, 34]
  ], 1, 'path');

  // Warden Sylvi's glowing ward-ring camp clearing (safe sanctuary circle of beaten earth & flagstone)
  paintOrganicEllipse(tiles, 26.8, 22.0, 4.6, 3.6, 'path');
  paintOrganicEllipse(tiles, 26.8, 22.0, 2.3, 1.8, 'stone');

  // Twin atmospheric violet fen pools north & southwest (natural water pockets with marsh shore)
  paintOrganicEllipse(tiles, 14.5, 11.5, 5.2, 3.4, 'water');
  paintOrganicEllipse(tiles, 48.0, 36.0, 5.8, 3.6, 'water');
  paintOrganicEllipse(tiles, 55.5, 10.5, 4.2, 2.8, 'water');

  // Weathered ruined stone boundary posts along the north & south mire edges
  tiles[16][18] = 'wall';
  tiles[16][19] = 'wall';
  tiles[28][17] = 'wall';
  tiles[28][18] = 'wall';
  tiles[17][42] = 'wall';
  tiles[28][43] = 'wall';

  // Open West (Briarwood Chapel & Hollow) & East (Blightwood Heart) road mouths
  tiles[22][0] = 'path';
  tiles[23][0] = 'path';
  tiles[22][67] = 'path';
  tiles[23][67] = 'path';

  return {
    map: {
      id: 'blightwood_outskirts',
      name: 'Blightwood Outskirts',
      subtitle: 'Era 1 Twilight Fen Border • Lv. 13–17 Warden Sylvi’s Camp, Fen Pools & Corrupted Timber',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 2,
      spawnY: 22,
      tiles,
      npcs: [
        {
          id: 'npc_warden_sylvi',
          name: 'Warden Sylvi',
          role: 'explorer',
          x: 26,
          y: 22,
          sprite: 'npc_healer',
          dialogue:
            'Keep your lantern high, traveler. My ward-ring holds the blight back at these outskirts, but east in Blightwood Heart the Spore Wardens have crept out of the Blighted Root Cavern and are choking our ancient elderwoods.'
        }
      ],
      resourceNodes: [
        makeTreeNode('tree_outskirts_willow_1', 'willow_tree', 8, 16, 'Fen-Edge Willow (Lv.5)'),
        makeTreeNode('tree_outskirts_willow_2', 'willow_tree', 20, 9, 'Mire Willow (Lv.5)'),
        makeTreeNode('tree_outskirts_willow_3', 'willow_tree', 12, 34, 'South Bog Willow (Lv.5)'),
        makeTreeNode('tree_outskirts_willow_4', 'willow_tree', 41, 31, 'Mistwood Willow (Lv.5)'),
        makeTreeNode('tree_outskirts_elder_1', 'elderwood_tree', 35, 6, 'Twilight Elderwood (Lv.7)'),
        makeTreeNode('tree_outskirts_elder_2', 'elderwood_tree', 59, 15, 'East Fen Elderwood (Lv.7)'),
        makeTreeNode('tree_outskirts_elder_3', 'elderwood_tree', 58, 34, 'Root-Bound Elderwood (Lv.7)'),
        makeTreeNode('tree_outskirts_birch_1', 'birch_tree', 6, 28, 'Border Silver Birch (Lv.3)'),
        makeTreeNode('tree_outskirts_birch_2', 'birch_tree', 22, 39, 'Ridge Silver Birch (Lv.3)'),
        {
          id: 'fish_outskirts_fen_1',
          kind: 'fishing_spot',
          tierId: 'cove_fish',
          name: 'Misty Fen Pool (Lv.3 • Rod)',
          x: 19,
          y: 13,
          reqLevel: 3,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_outskirts_fen_2',
          kind: 'fishing_spot',
          tierId: 'deep_fish',
          name: 'South Mire Eddy (Lv.5 • Harpoon)',
          x: 44,
          y: 34,
          reqLevel: 5,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'herb_moonpetal_outskirts_1',
          kind: 'herb_patch',
          tierId: 'moonpetal_patch',
          name: 'Lantern-Glow Moonpetal (Lv.3)',
          x: 22,
          y: 18,
          reqLevel: 3,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'herb_emberroot_outskirts_1',
          kind: 'herb_patch',
          tierId: 'emberroot_patch',
          name: 'Fen-Edge Emberroot (Lv.5)',
          x: 45,
          y: 15,
          reqLevel: 5,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'herb_emberroot_outskirts_2',
          kind: 'herb_patch',
          tierId: 'emberroot_patch',
          name: 'Blight-Moss Emberroot (Lv.5)',
          x: 34,
          y: 39,
          reqLevel: 5,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'campfire_outskirts_sylvi',
          kind: 'campfire',
          tierId: 'campfire',
          name: "Sylvi's Ward Lantern Hearth (Tier 1)",
          x: 28,
          y: 22,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        }
      ],
      portals: [
        {
          id: 'portal_outskirts_chapel',
          x: 1,
          y: 22,
          label: 'Briarwood Chapel & Hollow (Lv. 11–16)',
          targetZoneId: 'briarwood_chapel_grounds',
          targetX: 71,
          targetY: 24,
          rect: { minX: 0, maxX: 0.9, minY: 21.9, maxY: 24.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_outskirts_blightwood',
          x: 66,
          y: 22,
          label: 'Blightwood Heart (Lv. 15–20)',
          targetZoneId: 'blightwood_glade',
          targetX: 2,
          targetY: 26,
          rect: { minX: 67.1, maxX: 68, minY: 21.9, maxY: 24.1 },
          edge: 'east',
          style: 'path'
        }
      ]
    },
    spawns: [
      // West border wolf pack
      { templateId: 'timber_wolf', x: 9, y: 19 },
      { templateId: 'timber_wolf', x: 13, y: 28 },
      { templateId: 'timber_wolf', x: 18, y: 34 },
      { templateId: 'timber_wolf', x: 15, y: 6 },
      // Mid-fen moss troll pockets
      { templateId: 'moss_troll', x: 34, y: 13 },
      { templateId: 'moss_troll', x: 42, y: 10 },
      { templateId: 'moss_troll', x: 33, y: 32 },
      { templateId: 'moss_troll', x: 40, y: 39 },
      { templateId: 'moss_troll', x: 49, y: 18 },
      // Eastern spore-warden approach
      { templateId: 'spore_warden', x: 52, y: 26 },
      { templateId: 'spore_warden', x: 58, y: 19 },
      { templateId: 'spore_warden', x: 57, y: 29 },
      { templateId: 'spore_warden', x: 61, y: 38 }
    ]
  };
}

function buildBlightwoodGlade(): ZoneBlueprint {
  const w = 76;
  const h = 52;
  // Grand Era 1 Finale Zone: winding causeway -> ruined aqueduct -> grand Fen Moat & Ancient Stone Sanctum Island
  const tiles = makeGrid(w, h, 'grass', 'cliff');

  // Deep murky bog shorelines edging the extreme southwest & southeast corners
  paintRect(tiles, 0, 42, 2, 51, 'water');
  paintRect(tiles, 0, 50, 26, 51, 'water');
  paintRect(tiles, 54, 50, 75, 51, 'water');

  // Winding western causeway from Blightwood Outskirts -> West Moat Bridge
  paintWindingPath(tiles, [
    [0, 26],
    [10, 26],
    [22, 26]
  ], 2, 'path');

  // Outer fen ring footpaths connecting the West causeway to North Aqueduct Ruins & East Root Cavern Ridge
  paintWindingPath(tiles, [
    [14, 25],
    [15, 13],
    [26, 9],
    [38, 10],
    [52, 10],
    [60, 14]
  ], 2, 'path');
  paintWindingPath(tiles, [
    [55, 26],
    [62, 26],
    [64, 18],
    [60, 15]
  ], 2, 'path');
  paintWindingPath(tiles, [
    [15, 28],
    [18, 40],
    [34, 44],
    [54, 42],
    [63, 32],
    [62, 27]
  ], 1, 'path');

  // Grand Organic Dark Fen Moat encircling the Ancient Mossy Stone Sanctum Island
  paintOrganicEllipse(tiles, 38.5, 26.5, 16.5, 11.2, 'water');
  // Central weathered Ancient Stone Sanctum Island inside the moat
  paintOrganicEllipse(tiles, 38.5, 26.5, 11.0, 7.4, 'stone');

  // Three sturdy timber bridges spanning the grand moat (West, North, East)
  paintRect(tiles, 22, 26, 28, 27, 'bridge');
  paintRect(tiles, 38, 15, 39, 19, 'bridge');
  paintRect(tiles, 49, 26, 55, 27, 'bridge');

  // Ruined moss-covered standing stones framing the Ancient Sanctum Ring & North Aqueduct Pillars
  tiles[22][32] = 'wall';
  tiles[22][45] = 'wall';
  tiles[31][32] = 'wall';
  tiles[31][45] = 'wall';
  tiles[7][22] = 'wall';
  tiles[7][29] = 'wall';
  tiles[7][47] = 'wall';

  // Cavern clearing around Blighted Root Cavern (60, 14)
  paintOrganicEllipse(tiles, 60.0, 14.5, 3.8, 2.8, 'stone');

  // Open West (Blightwood Outskirts) road mouth
  tiles[26][0] = 'path';
  tiles[27][0] = 'path';

  return {
    map: {
      id: 'blightwood_glade',
      name: 'Blightwood Heart',
      subtitle: 'Era 1 Ancient Sanctum Hollow • Lv. 15–20 Elderwood Ring, Rune Monoliths & Deep Moat',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 2,
      spawnY: 26,
      tiles,
      npcs: [],
      resourceNodes: [
        {
          id: 'tree_blightwood_elder_1',
          kind: 'tree',
          tierId: 'elderwood_tree',
          name: 'Gnarled Ancient Elderwood (Lv.7)',
          x: 11,
          y: 16,
          reqLevel: 7,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 26_000
        },
        {
          id: 'tree_blightwood_elder_2',
          kind: 'tree',
          tierId: 'elderwood_tree',
          name: 'Gnarled Ancient Elderwood (Lv.7)',
          x: 59,
          y: 36,
          reqLevel: 7,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 26_000
        },
        // Outer perimeter Elderwood, Willow & rare Ashen Ironwood return-to-Era-1 groves
        makeTreeNode('tree_blightwood_ashen_nw', 'ashen_tree', 6, 6),
        makeTreeNode('tree_blightwood_willow_w1', 'willow_tree', 6, 19),
        makeTreeNode('tree_blightwood_elder_w2', 'elderwood_tree', 6, 35),
        makeTreeNode('tree_blightwood_willow_sw', 'willow_tree', 14, 46),
        makeTreeNode('tree_blightwood_elder_s', 'elderwood_tree', 38, 47),
        makeTreeNode('tree_blightwood_willow_e1', 'willow_tree', 70, 18),
        makeTreeNode('tree_blightwood_elder_e2', 'elderwood_tree', 70, 34),
        makeTreeNode('tree_blightwood_ashen_se', 'ashen_tree', 69, 44),
        makeTreeNode('tree_blightwood_ashen_ne', 'ashen_tree', 70, 6),
        {
          id: 'essence_blightwood_1',
          kind: 'rune_essence_rock',
          tierId: 'rune_essence_rock',
          name: 'Ancient Ring Monolith (Lv.1)',
          x: 34,
          y: 24,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 14_000
        },
        {
          id: 'essence_blightwood_2',
          kind: 'rune_essence_rock',
          tierId: 'rune_essence_rock',
          name: 'Ancient Ring Monolith (Lv.1)',
          x: 43,
          y: 29,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 14_000
        },
        {
          id: 'fish_blightwood_moat_1',
          kind: 'fishing_spot',
          tierId: 'deep_fish',
          name: 'Ancient Moat Deep (Lv.5 • Harpoon)',
          x: 25,
          y: 25,
          reqLevel: 5,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_blightwood_moat_2',
          kind: 'fishing_spot',
          tierId: 'deep_fish',
          name: 'North Sanctum Moat (Lv.5 • Harpoon)',
          x: 44,
          y: 16,
          reqLevel: 5,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'herb_emberroot_blightwood_1',
          kind: 'herb_patch',
          tierId: 'emberroot_patch',
          name: 'Glade Emberroot (Lv.5)',
          x: 11,
          y: 39,
          reqLevel: 5,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'herb_emberroot_blightwood_2',
          kind: 'herb_patch',
          tierId: 'emberroot_patch',
          name: 'Aqueduct Emberroot (Lv.5)',
          x: 52,
          y: 7,
          reqLevel: 5,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'herb_moonpetal_blightwood_1',
          kind: 'herb_patch',
          tierId: 'moonpetal_patch',
          name: 'Sanctum Moonpetal (Lv.3)',
          x: 32,
          y: 29,
          reqLevel: 3,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'altar_blightwood',
          kind: 'rune_altar',
          tierId: 'rune_altar',
          name: 'Blightwood Root Altar',
          x: 5,
          y: 2,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        }
      ],
      portals: [
        {
          id: 'portal_blightwood_outskirts',
          x: 1,
          y: 26,
          label: 'Blightwood Outskirts (Lv. 13–17)',
          targetZoneId: 'blightwood_outskirts',
          targetX: 65,
          targetY: 22,
          rect: { minX: 0, maxX: 0.9, minY: 25.9, maxY: 28.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_enter_lair_blight_burrow',
          x: 60,
          y: 14,
          label: 'Blighted Root Cavern (Lv. 15–18)',
          targetZoneId: 'lair_blight_burrow',
          targetX: 10,
          targetY: 12,
          rect: { minX: 59.45, maxX: 60.85, minY: 13.55, maxY: 14.85 },
          style: 'lair'
        }
      ]
    },
    spawns: [
      // Outer fen ring Moss Troll patrols
      { templateId: 'moss_troll', x: 18, y: 10 },
      { templateId: 'moss_troll', x: 34, y: 8 },
      { templateId: 'moss_troll', x: 11, y: 32 },
      { templateId: 'moss_troll', x: 26, y: 43 },
      { templateId: 'moss_troll', x: 48, y: 43 },
      { templateId: 'moss_troll', x: 66, y: 24 },
      // Central Ancient Sanctum Island Spore Wardens
      { templateId: 'spore_warden', x: 35, y: 23 },
      { templateId: 'spore_warden', x: 42, y: 23 },
      { templateId: 'spore_warden', x: 36, y: 29 },
      { templateId: 'spore_warden', x: 41, y: 28 },
      { templateId: 'spore_warden', x: 54, y: 15 },
      // Elderwood Sentinels guarding the Sanctum heart & outer elder groves
      { templateId: 'elderwood_sentinel', x: 38, y: 26 },
      { templateId: 'elderwood_sentinel', x: 44, y: 26 },
      { templateId: 'elderwood_sentinel', x: 19, y: 38 },
      { templateId: 'elderwood_sentinel', x: 58, y: 39 },
      { templateId: 'elderwood_sentinel', x: 64, y: 11 }
    ]
  };
}

function buildGoblinOutpost(): ZoneBlueprint {
  const w = 28;
  const h = 20;
  const tiles = makeGrid(w, h, 'grass', 'cliff');

  // Organic beaten-earth raider stockade clearing & rugged woodland tracks (no random brick slab!)
  paintOrganicEllipse(tiles, 14.0, 9.8, 7.6, 5.2, 'path');
  paintWindingPath(tiles, [
    [13, 0],
    [13, 6]
  ], 2, 'path');
  paintWindingPath(tiles, [
    [0, 9],
    [7, 9]
  ], 2, 'path');
  paintWindingPath(tiles, [
    [20, 9],
    [27, 9]
  ], 2, 'path');
  paintWindingPath(tiles, [
    [13, 14],
    [13, 19]
  ], 2, 'path');

  // Palisade timber barricades
  tiles[5][9] = 'wall';
  tiles[5][10] = 'wall';
  tiles[5][18] = 'wall';
  tiles[5][19] = 'wall';
  tiles[14][9] = 'wall';
  tiles[14][19] = 'wall';

  // Open north (Briarwood Chapel & Hollow), west (Sunken Catacombs), east (Frontier Bastion) & south (Bonechill Barrows) exits
  tiles[0][13] = 'path';
  tiles[0][14] = 'path';
  tiles[9][0] = 'path';
  tiles[10][0] = 'path';
  tiles[9][27] = 'path';
  tiles[10][27] = 'path';
  tiles[19][13] = 'path';
  tiles[19][14] = 'path';

  return {
    map: {
      id: 'goblin_outpost',
      name: 'Goblin Outpost',
      subtitle: 'Era 2 Raider Stockade • Lv. 21–30 Goblin Footmen, Bruisers, Shamans & Raiders',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 13,
      spawnY: 2,
      tiles,
      npcs: [
        {
          id: 'npc_dren',
          name: 'Scout Captain Dren',
          role: 'explorer',
          x: 11,
          y: 3,
          sprite: 'npc_instructor_ranger',
          dialogue:
            'Keep your head low, traveler. Goblin raiders hold the timber stockade south of here, Frontier Bastion lies east, Bonechill Barrows sprawl south, and the western tunnel drops straight into Sunken Catacombs.'
        },
        {
          id: 'board_goblin_outpost',
          name: 'Outpost Bounty Board',
          role: 'quest_board',
          x: 15,
          y: 3,
          sprite: 'quest_board',
          dialogue:
            'Era 2 Frontier & Crypts Hub Board — daily warrants & regional local requests across Frontier Bastion, Timberlands, Goblin Outpost, Bonechill Barrows, Sunken Catacombs & Ironfang Fortress.'
        }
      ],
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
        },
        makeTreeNode('tree_goblin_birch_nw', 'birch_tree', 3, 3),
        makeTreeNode('tree_goblin_willow_ne', 'willow_tree', 24, 3),
        makeTreeNode('tree_goblin_willow_w', 'willow_tree', 3, 6),
        makeTreeNode('tree_goblin_elder_sw', 'elderwood_tree', 3, 15),
        makeTreeNode('tree_goblin_elder_se', 'elderwood_tree', 24, 15),
        makeTreeNode('tree_goblin_birch_e', 'birch_tree', 25, 11),
        {
          id: 'ranch_goblin_outpost_pen',
          kind: 'ranch_pen',
          tierId: 'ranch_pen',
          name: 'Outpost Scout Stables (Lv.28)',
          x: 14,
          y: 15,
          reqLevel: 28,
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
          label: 'Guarded Frontier Gate → Briarwood Chapel & Hollow (Lv. 11–16)',
          targetZoneId: 'briarwood_chapel_grounds',
          targetX: 42,
          targetY: 46,
          rect: { minX: 12.9, maxX: 15.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_goblin_catacombs',
          x: 1,
          y: 9,
          label: 'Sunken Catacombs (Lv. 31–40)',
          targetZoneId: 'sunken_catacombs',
          targetX: 25,
          targetY: 9,
          rect: { minX: 0, maxX: 0.9, minY: 8.9, maxY: 11.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_goblin_frontier',
          x: 26,
          y: 9,
          label: 'Frontier Bastion (Safe Hub • Lv. 21–40)',
          targetZoneId: 'frontier_outpost',
          targetX: 2,
          targetY: 11,
          rect: { minX: 27.1, maxX: 28, minY: 8.9, maxY: 11.1 },
          edge: 'east',
          style: 'path'
        },
        {
          id: 'portal_goblin_barrows',
          x: 13,
          y: 18,
          label: 'Bonechill Barrows (Lv. 31–38)',
          targetZoneId: 'bonechill_barrows',
          targetX: 17,
          targetY: 2,
          rect: { minX: 12.9, maxX: 15.1, minY: 19.1, maxY: 20 },
          edge: 'south',
          style: 'path'
        },
        {
          id: 'portal_enter_lair_goblin_war_tunnel',
          x: 20,
          y: 17,
          label: 'Goblin War-Tunnel (Lv. 24–28 Lair)',
          targetZoneId: 'lair_goblin_war_tunnel',
          targetX: 10,
          targetY: 12,
          rect: { minX: 19.6, maxX: 21.4, minY: 16.6, maxY: 17.8 },
          style: 'lair'
        }
      ]
    },
    spawns: [
      // Focused goblin camp (7 calm spawns, 3 species, melee-dominant: 4 Cutthroats, 2 Bruisers, 1 Scout)
      { templateId: 'goblin_cutthroat', x: 8, y: 7 },
      { templateId: 'goblin_cutthroat', x: 19, y: 7 },
      { templateId: 'goblin_cutthroat', x: 10, y: 13 },
      { templateId: 'goblin_cutthroat', x: 19, y: 13 },
      { templateId: 'goblin_bruiser', x: 7, y: 16 },
      { templateId: 'goblin_bruiser', x: 22, y: 12 },
      { templateId: 'goblin_scout', x: 23, y: 9 }
    ]
  };
}

function buildFrontierOutpost(): ZoneBlueprint {
  const w = 36;
  const h = 24;
  const tiles = makeGrid(w, h, 'grass', 'cliff');

  // Fortified cobbled plaza & stone garrison avenues
  paintRect(tiles, 4, 3, 31, 20, 'path');
  paintRect(tiles, 6, 7, 29, 17, 'stone');
  paintWindingPath(tiles, [
    [0, 11],
    [6, 11]
  ], 2, 'stone');
  paintWindingPath(tiles, [
    [17, 17],
    [17, 23]
  ], 2, 'stone');

  // Solid 2-row building footprints matching FRONTIER_OUTPOST_BUILDINGS in scenery.ts
  // 1. Command Hall & Vault (4x2 at x=6..9, y=4..5, door at x=8, y=6)
  paintRect(tiles, 6, 4, 9, 5, 'wall');
  // 2. Ironfang Field Foundry (3x2 at x=16..18, y=4..5, door at x=17, y=6)
  paintRect(tiles, 16, 4, 18, 5, 'wall');
  // 3. The Iron Mug Mess Hall (3x2 at x=25..27, y=4..5, door at x=26, y=6)
  paintRect(tiles, 25, 4, 27, 5, 'wall');

  // Central healing fountain centerpiece
  tiles[12][17] = 'fountain';
  tiles[12][18] = 'fountain';

  // Open west (Goblin Outpost) & south (Ironfang Timberlands) garrison gates
  tiles[11][0] = 'stone';
  tiles[12][0] = 'stone';
  tiles[23][17] = 'stone';
  tiles[23][18] = 'stone';

  return {
    map: {
      id: 'frontier_outpost',
      name: 'Frontier Bastion',
      subtitle: 'Era 2 Forward Garrison Hub (Safe) • Vault, Master Foundry, Mess Hall & Warfront Command',
      width: w,
      height: h,
      isSafeZone: true,
      spawnX: 17,
      spawnY: 14,
      tiles,
      npcs: [
        {
          id: 'npc_frontier_healer',
          name: 'Sister Lydia',
          role: 'healer',
          x: 13,
          y: 12,
          sprite: 'npc_healer',
          dialogue:
            'Rest beside the Bastion waters, traveler. I tend the wounded coming off the Ironfang line and mend curses from the Barrows.'
        },
        {
          id: 'npc_frontier_pq_guide',
          name: 'Sergeant Torv',
          role: 'pq_guide',
          x: 22,
          y: 12,
          sprite: 'npc_pq',
          dialogue:
            'Need real battle pay? Rally a squad—or march solo—into our 6-chamber Ironfang Warfront PQ or the Sunken Sanctum trial!'
        },
        {
          id: 'npc_frontier_archivist',
          name: 'Archivist Mira',
          role: 'librarian',
          x: 18,
          y: 17,
          sprite: 'npc_librarian',
          dialogue:
            'Every banner, bone-seal, and ironfang totem tells a story. Study the Bestiary or ask me about the restless barrows to the southwest.'
        }
      ],
      resourceNodes: [
        {
          id: 'campfire_frontier_plaza',
          kind: 'campfire',
          tierId: 'campfire',
          name: 'Bastion Courtyard Hearth',
          x: 10,
          y: 16,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        makeTreeNode('tree_frontier_birch_nw', 'birch_tree', 3, 4),
        makeTreeNode('tree_frontier_willow_ne', 'willow_tree', 32, 4),
        makeTreeNode('tree_frontier_birch_sw', 'birch_tree', 3, 19),
        makeTreeNode('tree_frontier_willow_se', 'willow_tree', 32, 19),
        {
          id: 'cauldron_frontier_outpost',
          kind: 'cauldron',
          tierId: 'cauldron',
          name: 'Bastion Field Cauldron',
          x: 11,
          y: 2,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'farm_frontier_allotment',
          kind: 'farm_plot',
          tierId: 'farm_plot',
          name: 'Frontier Outpost Allotment (Lv.24)',
          x: 5,
          y: 8,
          reqLevel: 24,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'ranch_frontier_corral',
          kind: 'ranch_pen',
          tierId: 'ranch_pen',
          name: 'Frontier Outpost Corral (Lv.26)',
          x: 29,
          y: 6,
          reqLevel: 26,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'wayfare_bastion_1',
          kind: 'wayfaring_course',
          tierId: 'wayfaring_course',
          name: 'Bastion Wall-Run Post I (Lv.22 • 1/3)',
          x: 8,
          y: 19,
          reqLevel: 22,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'wayfare_bastion_2',
          kind: 'wayfaring_course',
          tierId: 'wayfaring_course',
          name: 'Bastion Wall-Run Post II (Lv.22 • 2/3)',
          x: 22,
          y: 19,
          reqLevel: 22,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'wayfare_bastion_3',
          kind: 'wayfaring_course',
          tierId: 'wayfaring_course',
          name: 'Bastion Wall-Run Post III (Lv.22 • 3/3)',
          x: 27,
          y: 12,
          reqLevel: 22,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        }
      ],
      portals: [
        {
          id: 'portal_frontier_goblin',
          x: 1,
          y: 11,
          label: 'Goblin Outpost (Lv. 21–30)',
          targetZoneId: 'goblin_outpost',
          targetX: 25,
          targetY: 9,
          rect: { minX: 0, maxX: 0.9, minY: 10.9, maxY: 13.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_frontier_timberlands',
          x: 17,
          y: 22,
          label: 'Ironfang Timberlands (Lv. 22–30)',
          targetZoneId: 'ironfang_timberlands',
          targetX: 19,
          targetY: 2,
          rect: { minX: 16.9, maxX: 19.1, minY: 23.1, maxY: 24 },
          edge: 'south',
          style: 'path'
        },
        {
          id: 'portal_enter_frontier_barracks',
          x: 8,
          y: 6,
          label: 'Bastion Command Hall & Vault',
          targetZoneId: 'frontier_outpost_barracks',
          targetX: 8.5,
          targetY: 11,
          rect: { minX: 7.4, maxX: 8.8, minY: 5.7, maxY: 6.8 },
          edge: 'north',
          style: 'door'
        },
        {
          id: 'portal_enter_frontier_smithy',
          x: 17,
          y: 6,
          label: 'Ironfang Field Foundry',
          targetZoneId: 'frontier_outpost_smithy',
          targetX: 8.5,
          targetY: 11,
          rect: { minX: 16.4, maxX: 17.8, minY: 5.7, maxY: 6.8 },
          edge: 'north',
          style: 'door'
        },
        {
          id: 'portal_enter_frontier_tavern',
          x: 26,
          y: 6,
          label: 'The Iron Mug Mess Hall',
          targetZoneId: 'frontier_outpost_tavern',
          targetX: 8.5,
          targetY: 11,
          rect: { minX: 25.4, maxX: 26.8, minY: 5.7, maxY: 6.8 },
          edge: 'north',
          style: 'door'
        }
      ]
    },
    spawns: []
  };
}

function buildIronfangTimberlands(): ZoneBlueprint {
  const w = 40;
  const h = 26;
  const tiles = makeGrid(w, h, 'grass', 'cliff');

  // Winding logging trails connecting Frontier Bastion (north) and Ironfang Fortress (west)
  paintWindingPath(tiles, [
    [19, 0],
    [19, 12],
    [0, 12]
  ], 2, 'path');
  paintWindingPath(tiles, [
    [19, 12],
    [28, 12],
    [33, 6]
  ], 2, 'path');
  paintOrganicEllipse(tiles, 12, 18, 6.5, 4.2, 'path');

  // Cold frontier logging river on east side (2 tiles wide so every water tile borders a walkable bank)
  paintRect(tiles, 28, 2, 29, 23, 'water');
  paintRect(tiles, 28, 11, 29, 13, 'bridge');
  paintRect(tiles, 28, 18, 29, 19, 'bridge');

  // Open north (Frontier Bastion) and west (Ironfang Fortress) roads
  tiles[0][19] = 'path';
  tiles[0][20] = 'path';
  tiles[12][0] = 'path';
  tiles[13][0] = 'path';

  return {
    map: {
      id: 'ironfang_timberlands',
      name: 'Ironfang Timberlands',
      subtitle: 'Era 2 Frontier Wilds • Lv. 22–30 Direwolves, Grizzlies, Bruisers, Sappers & Rich Timber/Ore',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 19,
      spawnY: 2,
      tiles,
      npcs: [
        {
          id: 'npc_tracker_halen',
          name: 'Tracker Halen',
          role: 'explorer',
          x: 16,
          y: 4,
          sprite: 'npc_woodsman',
          dialogue:
            'Watch the tree line! Ironfang logging gangs pushed deep into these woods, and Direwolf packs prowl the southern clearing. There is a sealed Ironfang Mine across the east bridge too.'
        }
      ],
      resourceNodes: [
        makeTreeNode('tree_timberlands_birch_1', 'birch_tree', 5, 4),
        makeTreeNode('tree_timberlands_birch_2', 'birch_tree', 11, 5),
        makeTreeNode('tree_timberlands_willow_1', 'willow_tree', 24, 5),
        makeTreeNode('tree_timberlands_willow_2', 'willow_tree', 25, 16),
        makeTreeNode('tree_timberlands_willow_3', 'willow_tree', 7, 21),
        makeTreeNode('tree_timberlands_elder_1', 'elderwood_tree', 35, 15),
        makeTreeNode('tree_timberlands_elder_2', 'elderwood_tree', 35, 21),
        {
          id: 'ore_timberlands_iron_1',
          kind: 'ore_vein',
          tierId: 'iron_vein',
          name: 'Timberland Iron Seam (Lv.12)',
          x: 4,
          y: 9,
          reqLevel: 12,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'ore_timberlands_mithril_1',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'Ironfang Bluff Mithril (Lv.30)',
          x: 35,
          y: 10,
          reqLevel: 30,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 24_000
        },
        {
          id: 'fish_timberlands_fly_1',
          kind: 'fishing_spot',
          tierId: 'fly_fish',
          name: 'Timberland Trout Run (Lv.10 • Fly Rod)',
          x: 28,
          y: 7,
          reqLevel: 10,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_timberlands_spear_1',
          kind: 'fishing_spot',
          tierId: 'spear_fish',
          name: 'Ironfang Rapid Shoal (Lv.28 • Spear)',
          x: 28,
          y: 16,
          reqLevel: 28,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'herb_timberlands_moonpetal',
          kind: 'herb_patch',
          tierId: 'moonpetal_patch',
          name: 'Forest Moonpetal Patch (Lv.12)',
          x: 23,
          y: 21,
          reqLevel: 12,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'herb_timberlands_emberroot',
          kind: 'herb_patch',
          tierId: 'emberroot_patch',
          name: 'Ironfang Emberroot Patch (Lv.25)',
          x: 15,
          y: 22,
          reqLevel: 25,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        {
          id: 'wayfare_timberlands_river',
          kind: 'wayfaring_course',
          tierId: 'wayfaring_course',
          name: 'Ironfang Timber-Log Leap (Lv.24)',
          x: 20,
          y: 6,
          reqLevel: 24,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'farm_timberlands_clearing',
          kind: 'farm_plot',
          tierId: 'farm_plot',
          name: 'Timberlands Loam Clearing (Lv.28)',
          x: 13,
          y: 8,
          reqLevel: 28,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'cauldron_ironfang_timberlands',
          kind: 'cauldron',
          tierId: 'cauldron',
          name: 'Timberlands Herb Cauldron',
          x: 18,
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
          id: 'portal_timberlands_frontier',
          x: 19,
          y: 1,
          label: 'Frontier Bastion (Safe Hub)',
          targetZoneId: 'frontier_outpost',
          targetX: 17,
          targetY: 21,
          rect: { minX: 18.9, maxX: 21.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_timberlands_fortress',
          x: 1,
          y: 12,
          label: 'Ironfang Fortress (Lv. 33–40)',
          targetZoneId: 'ironfang_fortress',
          targetX: 35,
          targetY: 12,
          rect: { minX: 0, maxX: 0.9, minY: 11.9, maxY: 14.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_enter_lair_ironfang_mine',
          x: 33,
          y: 5,
          label: 'Collapsed Ironfang Drift (Lv. 27–32 Lair)',
          targetZoneId: 'lair_ironfang_mine',
          targetX: 10,
          targetY: 12,
          rect: { minX: 32.6, maxX: 34.4, minY: 4.6, maxY: 5.8 },
          style: 'lair'
        }
      ]
    },
    spawns: [
      { templateId: 'goblin_bruiser', x: 10, y: 8 },
      { templateId: 'goblin_bruiser', x: 14, y: 15 },
      { templateId: 'frontier_direwolf', x: 7, y: 15 },
      { templateId: 'frontier_direwolf', x: 12, y: 19 },
      { templateId: 'frontier_direwolf', x: 21, y: 18 },
      { templateId: 'ironfang_sapper', x: 23, y: 9 },
      { templateId: 'ironfang_sapper', x: 33, y: 13 },
      { templateId: 'goblin_shaman', x: 17, y: 18 },
      { templateId: 'goblin_shaman', x: 33, y: 18 },
      { templateId: 'frontier_grizzly', x: 8, y: 19 },
      { templateId: 'frontier_grizzly', x: 23, y: 14 }
    ]
  };
}

function buildBonechillBarrows(): ZoneBlueprint {
  const w = 36;
  const h = 24;
  const tiles = makeGrid(w, h, 'floor_crypt', 'cliff');

  // Misty hillside tomb roads & terraced stone cairns
  paintOrganicEllipse(tiles, 17.5, 11.5, 12.5, 8.0, 'path');
  paintRect(tiles, 16, 1, 19, 22, 'stone');
  paintRect(tiles, 1, 10, 19, 13, 'stone');
  paintRect(tiles, 7, 5, 12, 8, 'floor_crypt');
  paintRect(tiles, 23, 5, 28, 8, 'floor_crypt');
  paintRect(tiles, 7, 15, 12, 19, 'floor_crypt');
  paintRect(tiles, 23, 15, 28, 19, 'floor_crypt');

  // Ancient weathered barrow monolith walls
  tiles[6][9] = 'wall';
  tiles[6][26] = 'wall';
  tiles[17][9] = 'wall';
  tiles[17][26] = 'wall';

  // Open north-west (Sunken Catacombs), north (Goblin Outpost) & south (Ironfang Fortress) passages
  paintRect(tiles, 10, 1, 11, 5, 'stone');
  tiles[0][10] = 'stone';
  tiles[0][11] = 'stone';
  tiles[0][17] = 'stone';
  tiles[0][18] = 'stone';
  tiles[23][17] = 'stone';
  tiles[23][18] = 'stone';

  return {
    map: {
      id: 'bonechill_barrows',
      name: 'Bonechill Barrows',
      subtitle: 'Era 2 Mist-Shrouded Tombs • Lv. 31–38 Barrow Ghouls, Wraiths, Necromancers & Gargoyles',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 17,
      spawnY: 2,
      tiles,
      npcs: [
        {
          id: 'npc_gravewarden_orla',
          name: 'Gravewarden Orla',
          role: 'explorer',
          x: 14,
          y: 3,
          sprite: 'npc_zahra',
          dialogue:
            'Keep your lantern lit, traveler. The Bonechill cairns stirred when Warlord Krag broke the southern crypt seals—help us quiet these barrows before the dead spill north.'
        }
      ],
      resourceNodes: [
        {
          id: 'essence_barrows_1',
          kind: 'rune_essence_rock',
          tierId: 'rune_essence_rock',
          name: 'Barrow Rune Monolith (Lv.1)',
          x: 31,
          y: 12,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 14_000
        },
        {
          id: 'ore_barrows_mithril_1',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'Barrow Cairn Mithril (Lv.30)',
          x: 4,
          y: 6,
          reqLevel: 30,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 24_000
        },
        {
          id: 'ore_barrows_mithril_2',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'South Cairn Mithril (Lv.30)',
          x: 31,
          y: 19,
          reqLevel: 30,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 24_000
        },
        {
          id: 'herb_barrows_emberroot_1',
          kind: 'herb_patch',
          tierId: 'emberroot_patch',
          name: 'Barrow Emberroot (Lv.25)',
          x: 5,
          y: 18,
          reqLevel: 25,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        makeTreeNode('tree_barrows_willow_1', 'willow_tree', 31, 4),
        makeTreeNode('tree_barrows_willow_2', 'willow_tree', 4, 21),
        {
          id: 'altar_bonechill',
          kind: 'rune_altar',
          tierId: 'rune_altar',
          name: 'Barrow Leyline Altar',
          x: 20,
          y: 2,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'wayfare_barrows_chasm',
          kind: 'wayfaring_course',
          tierId: 'wayfaring_course',
          name: 'Bonechill Cairn Leap (Lv.30)',
          x: 15,
          y: 11,
          reqLevel: 30,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        }
      ],
      portals: [
        {
          id: 'portal_barrows_goblin',
          x: 17,
          y: 1,
          label: 'Goblin Outpost (Lv. 21–30)',
          targetZoneId: 'goblin_outpost',
          targetX: 13,
          targetY: 17,
          rect: { minX: 16.9, maxX: 19.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_barrows_catacombs',
          x: 10,
          y: 1,
          label: 'Sunken Catacombs (Lv. 31–40)',
          targetZoneId: 'sunken_catacombs',
          targetX: 16,
          targetY: 17,
          rect: { minX: 9.9, maxX: 12.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_barrows_fortress',
          x: 17,
          y: 22,
          label: 'Ironfang Fortress (Lv. 33–40)',
          targetZoneId: 'ironfang_fortress',
          targetX: 18,
          targetY: 2,
          rect: { minX: 16.9, maxX: 19.1, minY: 23.1, maxY: 24 },
          edge: 'south',
          style: 'path'
        }
      ]
    },
    spawns: [
      { templateId: 'barrow_ghoul', x: 8, y: 8 },
      { templateId: 'barrow_ghoul', x: 24, y: 8 },
      { templateId: 'barrow_ghoul', x: 11, y: 16 },
      { templateId: 'crypt_wraith', x: 22, y: 11 },
      { templateId: 'crypt_wraith', x: 8, y: 14 },
      { templateId: 'crypt_wraith', x: 27, y: 15 },
      { templateId: 'bone_necromancer', x: 25, y: 18 },
      { templateId: 'bone_necromancer', x: 12, y: 19 },
      { templateId: 'catacomb_gargoyle', x: 22, y: 6 },
      { templateId: 'catacomb_gargoyle', x: 13, y: 9 }
    ]
  };
}

function buildIronfangFortress(): ZoneBlueprint {
  const w = 38;
  const h = 26;
  const tiles = makeGrid(w, h, 'stone', 'wall');

  // Fortified siege yard with inner Warlord Arena dais & perimeter walkways
  paintRect(tiles, 3, 3, 34, 22, 'path');
  paintRect(tiles, 12, 7, 26, 19, 'stone');
  paintRect(tiles, 15, 10, 23, 16, 'floor_sanctum');
  paintRect(tiles, 17, 1, 20, 10, 'stone');
  paintRect(tiles, 24, 11, 36, 14, 'stone');

  // Inner fortress rampart corner bastions (wide siege lanes all around)
  tiles[8][12] = 'wall';
  tiles[8][26] = 'wall';
  tiles[18][12] = 'wall';
  tiles[18][26] = 'wall';

  // Open north (Bonechill Barrows) and east (Ironfang Timberlands) gates
  tiles[0][18] = 'stone';
  tiles[0][19] = 'stone';
  tiles[12][37] = 'stone';
  tiles[13][37] = 'stone';

  return {
    map: {
      id: 'ironfang_fortress',
      name: 'Ironfang Fortress',
      subtitle: 'Era 2 Apex Siege Keep • Lv. 33–40 Elites & Warlord Krag World Boss Arena (Lv. 36)',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 18,
      spawnY: 2,
      tiles,
      npcs: [
        {
          id: 'npc_siegebreaker_garrik',
          name: 'Siege-Breaker Garrik',
          role: 'explorer',
          x: 15,
          y: 3,
          sprite: 'npc_instructor_knight',
          dialogue:
            'Steel up, hero! Beyond these ramparts stands the Ironfang Siege Yard where Warlord Krag rallies his vanguard. Hold the line when the war-horns sound!'
        }
      ],
      resourceNodes: [
        {
          id: 'campfire_ironfang_fortress',
          kind: 'campfire',
          tierId: 'campfire',
          name: 'Vanguard Siege Campfire',
          x: 12,
          y: 4,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'ore_fortress_mithril_1',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'Fortress Wall Mithril (Lv.30)',
          x: 5,
          y: 6,
          reqLevel: 30,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 24_000
        },
        {
          id: 'ore_fortress_mithril_2',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'Siege Yard Mithril (Lv.30)',
          x: 32,
          y: 20,
          reqLevel: 30,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 24_000
        },
        {
          id: 'ore_fortress_iron_1',
          kind: 'ore_vein',
          tierId: 'iron_vein',
          name: 'Fortress Iron Seam (Lv.12)',
          x: 5,
          y: 20,
          reqLevel: 12,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'herb_fortress_emberroot',
          kind: 'herb_patch',
          tierId: 'emberroot_patch',
          name: 'Scorched Emberroot (Lv.25)',
          x: 32,
          y: 5,
          reqLevel: 25,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 20_000
        }
      ],
      portals: [
        {
          id: 'portal_fortress_barrows',
          x: 18,
          y: 1,
          label: 'Bonechill Barrows (Lv. 31–38)',
          targetZoneId: 'bonechill_barrows',
          targetX: 17,
          targetY: 21,
          rect: { minX: 17.9, maxX: 20.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_fortress_timberlands',
          x: 36,
          y: 12,
          label: 'Ironfang Timberlands (Lv. 22–30)',
          targetZoneId: 'ironfang_timberlands',
          targetX: 2,
          targetY: 12,
          rect: { minX: 37.1, maxX: 38, minY: 11.9, maxY: 14.1 },
          edge: 'east',
          style: 'path'
        }
      ]
    },
    spawns: [
      { templateId: 'ironfang_siegebreaker', x: 9, y: 10 },
      { templateId: 'ironfang_siegebreaker', x: 29, y: 9 },
      { templateId: 'ironfang_warhound', x: 8, y: 15 },
      { templateId: 'ironfang_warhound', x: 29, y: 16 },
      { templateId: 'ironfang_warhound', x: 16, y: 21 },
      { templateId: 'dread_legionnaire', x: 14, y: 12 },
      { templateId: 'dread_legionnaire', x: 24, y: 12 },
      { templateId: 'dread_legionnaire', x: 22, y: 21 },
      { templateId: 'ossuary_reaver', x: 19, y: 15 },
      { templateId: 'ossuary_reaver', x: 11, y: 20 }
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
  paintRect(tiles, 16, 15, 17, 19, 'stone');

  // Crypt columns
  tiles[6][9] = 'wall';
  tiles[6][18] = 'wall';
  tiles[13][9] = 'wall';
  tiles[13][18] = 'wall';

  // Open east (Goblin Outpost), west (Ashen Ruins) & south (Bonechill Barrows) dungeon passages
  tiles[9][27] = 'stone';
  tiles[10][27] = 'stone';
  tiles[9][0] = 'stone';
  tiles[10][0] = 'stone';
  tiles[19][16] = 'stone';
  tiles[19][17] = 'stone';

  return {
    map: {
      id: 'sunken_catacombs',
      name: 'Sunken Catacombs',
      subtitle: 'Era 2 Undead Crypts • Lv. 31–40 Skeleton Swordsmen, Wraiths, Necromancers & Bone Archers',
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
        },
        {
          id: 'ore_iron_catacombs_1',
          kind: 'ore_vein',
          tierId: 'iron_vein',
          name: 'Crypt Iron Seam (Lv.3)',
          x: 22,
          y: 15,
          reqLevel: 3,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 19_000
        },
        {
          id: 'herb_emberroot_catacombs_1',
          kind: 'herb_patch',
          tierId: 'emberroot_patch',
          name: 'Crypt Emberroot Patch (Lv.5)',
          x: 6,
          y: 15,
          reqLevel: 5,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        {
          id: 'altar_sunken_catacombs',
          kind: 'rune_altar',
          tierId: 'rune_altar',
          name: 'Catacomb Astral Altar',
          x: 23,
          y: 5,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        }
      ],
      portals: [
        {
          id: 'portal_catacombs_goblin',
          x: 26,
          y: 9,
          label: 'Goblin Outpost (Lv. 21–30)',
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
          label: 'Ashen Ruins (Lv. 41–50)',
          targetZoneId: 'ruins',
          targetX: 23,
          targetY: 9,
          rect: { minX: 0, maxX: 0.9, minY: 8.9, maxY: 11.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_catacombs_barrows',
          x: 16,
          y: 18,
          label: 'Bonechill Barrows (Lv. 31–38)',
          targetZoneId: 'bonechill_barrows',
          targetX: 10,
          targetY: 2,
          rect: { minX: 15.9, maxX: 18.1, minY: 19.1, maxY: 20 },
          edge: 'south',
          style: 'path'
        },
        {
          id: 'portal_enter_lair_bone_reliquary',
          x: 14,
          y: 2,
          label: 'Sealed Bone Reliquary (Lv. 35–40 Lair)',
          targetZoneId: 'lair_bone_reliquary',
          targetX: 10,
          targetY: 12,
          rect: { minX: 13.6, maxX: 15.4, minY: 1.6, maxY: 2.8 },
          style: 'lair'
        }
      ]
    },
    spawns: [
      // Dedicated Skeleton Dungeon area (7 calm spawns, 3 species, melee-dominant: 3 Skeletons, 2 Crypt Skeletons, 2 Bone Archers)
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
  paintRect(tiles, 1, 8, 26, 11, 'stone');
  paintRect(tiles, 21, 1, 23, 9, 'stone');

  // Bastion obsidian columns & scorched fissures
  tiles[5][8] = 'wall';
  tiles[5][19] = 'wall';
  tiles[14][8] = 'wall';
  tiles[14][19] = 'wall';
  tiles[7][11] = 'lava_crack';
  tiles[12][17] = 'lava_crack';

  // Open north (Foundry Viaduct, Ashen Ruins, Slag Trenches) and east (Sunscorched Dunes) gates
  tiles[0][5] = 'stone';
  tiles[0][6] = 'stone';
  tiles[0][13] = 'stone';
  tiles[0][14] = 'stone';
  tiles[0][22] = 'stone';
  tiles[0][23] = 'stone';
  tiles[9][27] = 'sand';
  tiles[10][27] = 'sand';

  return {
    map: {
      id: 'ashen_citadel',
      name: 'Ashen Citadel',
      subtitle: 'Era 3 Cursed Sanctum Keep • Lv. 52–60 Dread Knights, Ashen Golems, Obsidian Vanguards & 8-Player Raid Gate',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 13,
      spawnY: 2,
      tiles,
      npcs: [
        {
          id: 'npc_citadel_raid_herald',
          name: 'Siege Captain Rourke',
          role: 'pq_guide',
          x: 11,
          y: 4,
          sprite: 'npc_pq',
          dialogue:
            'The Obsidian Throne Room lies directly beneath us! Muster up to 8 Guildmates or Party allies and speak with me to breach the Ashen Citadel 8-Player Guild Raid (Lv.55–60)!'
        }
      ],
      resourceNodes: [
        {
          id: 'herb_emberroot_citadel_1',
          kind: 'herb_patch',
          tierId: 'emberroot_patch',
          name: 'Emberroot Cluster (Lv.25)',
          x: 5,
          y: 15,
          reqLevel: 25,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        {
          id: 'ore_mithril_citadel_1',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'Citadel Mithril Seam (Lv.30)',
          x: 22,
          y: 15,
          reqLevel: 30,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 22_000
        },
        {
          id: 'ore_starlight_citadel_1',
          kind: 'ore_vein',
          tierId: 'starlight_vein',
          name: 'Citadel Starlight Seam (Lv.65)',
          x: 4,
          y: 13,
          reqLevel: 65,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 28_000
        },
        {
          id: 'essence_citadel_1',
          kind: 'rune_essence_rock',
          tierId: 'rune_essence_rock',
          name: 'Sanctum Rune Obelisk (Lv.1)',
          x: 13,
          y: 16,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 14_000
        },
        {
          id: 'altar_ashen_citadel',
          kind: 'rune_altar',
          tierId: 'rune_altar',
          name: 'Citadel Obsidian Altar',
          x: 17,
          y: 4,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        }
      ],
      portals: [
        {
          id: 'portal_citadel_foundry',
          x: 5,
          y: 1,
          label: 'Foundry Viaduct (Lv. 48–53)',
          targetZoneId: 'foundry_approach',
          targetX: 19,
          targetY: 23,
          rect: { minX: 4.9, maxX: 7.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_citadel_ruins',
          x: 13,
          y: 1,
          label: 'Ashen Ruins (Lv. 41–50)',
          targetZoneId: 'ruins',
          targetX: 11,
          targetY: 17,
          rect: { minX: 12.9, maxX: 15.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_citadel_trenches',
          x: 22,
          y: 1,
          label: 'Slag Siege Trenches (Lv. 51–56)',
          targetZoneId: 'slag_trenches',
          targetX: 18,
          targetY: 23,
          rect: { minX: 21.9, maxX: 24.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_citadel_dunes',
          x: 26,
          y: 9,
          label: 'Sunscorched Dunes (Lv. 61–70)',
          targetZoneId: 'sunscorched_dunes',
          targetX: 2,
          targetY: 9,
          rect: { minX: 27.1, maxX: 28, minY: 8.9, maxY: 11.1 },
          edge: 'east',
          style: 'path'
        },
        {
          id: 'portal_enter_lair_ash_reliquary',
          x: 3,
          y: 8,
          label: 'Sealed Ash Reliquary (Lv. 55–60 Lair)',
          targetZoneId: 'lair_ash_reliquary',
          targetX: 10,
          targetY: 12,
          rect: { minX: 2.6, maxX: 4.4, minY: 7.6, maxY: 8.8 },
          style: 'lair'
        }
      ]
    },
    spawns: [
      { templateId: 'dread_knight', x: 6, y: 7 },
      { templateId: 'dread_knight', x: 18, y: 12 },
      { templateId: 'iron_golem', x: 18, y: 6 },
      { templateId: 'iron_golem', x: 11, y: 15 },
      { templateId: 'obsidian_vanguard', x: 14, y: 14 },
      { templateId: 'obsidian_vanguard', x: 10, y: 12 },
      { templateId: 'obsidian_vanguard', x: 21, y: 10 }
    ]
  };
}

function buildVanguardCamp(): ZoneBlueprint {
  const w = 38;
  const h = 26;
  const tiles = makeGrid(w, h, 'path', 'cliff');

  // Fortified Era 3 Ashwatch Vanguard Military Base
  paintRect(tiles, 4, 3, 33, 22, 'path');
  paintRect(tiles, 6, 7, 31, 18, 'stone');
  paintWindingPath(tiles, [
    [11, 18],
    [11, 25]
  ], 2, 'stone');
  paintWindingPath(tiles, [
    [31, 12],
    [37, 12]
  ], 2, 'stone');
  paintWindingPath(tiles, [
    [18, 18],
    [18, 25]
  ], 2, 'stone');

  // Solid 2-row building footprints matching VANGUARD_CAMP_BUILDINGS in scenery.ts
  // 1. Command Hall & Vault (4x2 at x=6..9, y=4..5, door at x=8, y=6)
  paintRect(tiles, 6, 4, 9, 5, 'wall');
  // 2. Vanguard Crucible Foundry (3x2 at x=17..19, y=4..5, door at x=18, y=6)
  paintRect(tiles, 17, 4, 19, 5, 'wall');
  // 3. Ashwatch Canteen & Provisions (3x2 at x=27..29, y=4..5, door at x=28, y=6)
  paintRect(tiles, 27, 4, 29, 5, 'wall');

  // Central Starloom healing brazier fountain
  tiles[12][18] = 'fountain';
  tiles[12][19] = 'fountain';

  // Open south (Ashen Ruins & Foundry Viaduct) and east (Slag Siege Trenches) gates
  tiles[25][11] = 'stone';
  tiles[25][12] = 'stone';
  tiles[12][37] = 'stone';
  tiles[13][37] = 'stone';
  tiles[25][18] = 'stone';
  tiles[25][19] = 'stone';

  return {
    map: {
      id: 'vanguard_camp',
      name: 'Ashwatch Vanguard Camp',
      subtitle: 'Era 3 Forward Military Hub (Safe) • Command Vault, Crucible Foundry, Canteen & 8-Player Raid Staging',
      width: w,
      height: h,
      isSafeZone: true,
      spawnX: 18,
      spawnY: 14,
      tiles,
      npcs: [
        {
          id: 'npc_vanguard_healer',
          name: 'Vanguard Healer Tessa',
          role: 'healer',
          x: 14,
          y: 12,
          sprite: 'npc_healer',
          dialogue:
            'Breathe easy inside the ward-braziers, hero. I mend ash-burns from Cinder Flats and rally wounded raiding companies returning from the Citadel.'
        },
        {
          id: 'npc_raid_herald_valen',
          name: 'Raid Herald Valen',
          role: 'pq_guide',
          x: 23,
          y: 12,
          sprite: 'npc_pq',
          dialogue:
            'Gather up to 8 guildmates or party allies! Speak with me to launch the Ashen Citadel 8-Player Guild Raid (Lv.55–60) or march into Ashen Bastion PQ.'
        },
        {
          id: 'npc_vanguard_scout_torva',
          name: 'Scout Torva',
          role: 'explorer',
          x: 19,
          y: 17,
          sprite: 'npc_instructor_ranger',
          dialogue:
            'Choir supply columns roll across the Foundry Viaduct south of camp every hour. Keep your bow strung and your flasks full out there.'
        },
        {
          id: 'board_vanguard_camp',
          name: 'Ashwatch Vanguard Warboard',
          role: 'quest_board',
          x: 11,
          y: 15,
          sprite: 'quest_board',
          dialogue:
            'Era 3 Ashwatch Command Board — daily warrants, Foundry raids, and Borderlands supply orders across all 6 Ashen zones.'
        }
      ],
      resourceNodes: [
        {
          id: 'campfire_vanguard_camp',
          kind: 'campfire',
          tierId: 'campfire',
          name: 'Ashwatch Garrison Hearth',
          x: 8,
          y: 16,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'cauldron_vanguard_camp',
          kind: 'cauldron',
          tierId: 'cauldron',
          name: 'Ashwatch Field Cauldron',
          x: 13,
          y: 3,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'altar_vanguard_camp',
          kind: 'rune_altar',
          tierId: 'rune_altar',
          name: 'Vanguard Leyline Altar',
          x: 23,
          y: 3,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'farm_vanguard_terrace',
          kind: 'farm_plot',
          tierId: 'farm_plot',
          name: 'Ashwatch Supply Terrace (Lv.42)',
          x: 4,
          y: 8,
          reqLevel: 42,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'ranch_vanguard_stables',
          kind: 'ranch_pen',
          tierId: 'ranch_pen',
          name: 'Ashwatch War-Ram Stables (Lv.44)',
          x: 33,
          y: 7,
          reqLevel: 44,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'wayfare_ashwatch_1',
          kind: 'wayfaring_course',
          tierId: 'wayfaring_course',
          name: 'Ashwatch Rampart Post I (Lv.42 • 1/3)',
          x: 8,
          y: 20,
          reqLevel: 42,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'wayfare_ashwatch_2',
          kind: 'wayfaring_course',
          tierId: 'wayfaring_course',
          name: 'Ashwatch Rampart Post II (Lv.42 • 2/3)',
          x: 22,
          y: 20,
          reqLevel: 42,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'wayfare_ashwatch_3',
          kind: 'wayfaring_course',
          tierId: 'wayfaring_course',
          name: 'Ashwatch Rampart Post III (Lv.42 • 3/3)',
          x: 31,
          y: 18,
          reqLevel: 42,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        makeTreeNode('tree_vanguard_elder_nw', 'elderwood_tree', 3, 3),
        makeTreeNode('tree_vanguard_elder_ne', 'elderwood_tree', 34, 3),
        makeTreeNode('tree_vanguard_ashen_sw', 'ashen_tree', 3, 21),
        makeTreeNode('tree_vanguard_ashen_se', 'ashen_tree', 34, 21)
      ],
      portals: [
        {
          id: 'portal_vanguard_ruins',
          x: 11,
          y: 24,
          label: 'Ashen Ruins (Lv. 41–50)',
          targetZoneId: 'ruins',
          targetX: 11,
          targetY: 2,
          rect: { minX: 10.9, maxX: 13.1, minY: 25.1, maxY: 26 },
          edge: 'south',
          style: 'path'
        },
        {
          id: 'portal_vanguard_foundry',
          x: 18,
          y: 24,
          label: 'Foundry Viaduct (Lv. 48–53)',
          targetZoneId: 'foundry_approach',
          targetX: 19,
          targetY: 2,
          rect: { minX: 17.9, maxX: 20.1, minY: 25.1, maxY: 26 },
          edge: 'south',
          style: 'path'
        },
        {
          id: 'portal_vanguard_trenches',
          x: 36,
          y: 12,
          label: 'Slag Siege Trenches (Lv. 51–56)',
          targetZoneId: 'slag_trenches',
          targetX: 2,
          targetY: 12,
          rect: { minX: 37.1, maxX: 38, minY: 11.9, maxY: 14.1 },
          edge: 'east',
          style: 'path'
        },
        {
          id: 'portal_enter_vanguard_command',
          x: 8,
          y: 6,
          label: 'Ashwatch Command Hall & Vault',
          targetZoneId: 'vanguard_command_hall',
          targetX: 8.5,
          targetY: 11,
          rect: { minX: 7.4, maxX: 8.8, minY: 5.7, maxY: 6.8 },
          edge: 'north',
          style: 'door'
        },
        {
          id: 'portal_enter_vanguard_foundry',
          x: 18,
          y: 6,
          label: 'Vanguard Crucible Foundry',
          targetZoneId: 'vanguard_foundry',
          targetX: 8.5,
          targetY: 11,
          rect: { minX: 17.4, maxX: 18.8, minY: 5.7, maxY: 6.8 },
          edge: 'north',
          style: 'door'
        },
        {
          id: 'portal_enter_vanguard_mess',
          x: 28,
          y: 6,
          label: 'Ashwatch Canteen & Provisions',
          targetZoneId: 'vanguard_mess_hall',
          targetX: 8.5,
          targetY: 11,
          rect: { minX: 27.4, maxX: 28.8, minY: 5.7, maxY: 6.8 },
          edge: 'north',
          style: 'door'
        }
      ]
    },
    spawns: []
  };
}

function buildCinderFlats(): ZoneBlueprint {
  const w = 38;
  const h = 26;
  const tiles = makeGrid(w, h, 'path', 'cliff');

  paintRect(tiles, 18, 5, 37, 7, 'stone');
  paintRect(tiles, 18, 12, 37, 14, 'stone');
  paintOrganicEllipse(tiles, 12, 16, 7.5, 4.5, 'floor_crypt');

  // Mineral hot-spring basin (2 tiles tall so every water tile borders a walkable shore!)
  paintRect(tiles, 26, 17, 30, 18, 'water');
  tiles[19][7] = 'lava_crack';
  tiles[7][22] = 'lava_crack';

  tiles[5][37] = 'stone';
  tiles[6][37] = 'stone';
  tiles[12][37] = 'stone';
  tiles[13][37] = 'stone';

  return {
    map: {
      id: 'cinder_flats',
      name: 'Cinder Flats',
      subtitle: 'Era 3 Scorched Ash Plains • Lv. 44–49 Ash Stalkers, Slag Golems, Pyromancers & Mineral Hot Springs',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 35,
      spawnY: 5,
      tiles,
      npcs: [
        {
          id: 'npc_engineer_dain',
          name: 'Crucible Engineer Dain',
          role: 'explorer',
          x: 11,
          y: 5,
          sprite: 'npc_miner',
          dialogue:
            'These ash flats hide the old First Foundry coolant pipes! Watch the Slag Golems near the mineral springs and bring me blueprints if you breach the viaduct east.'
        }
      ],
      resourceNodes: [
        {
          id: 'fish_cinder_deep_1',
          kind: 'fishing_spot',
          tierId: 'deep_fish',
          name: 'Thermal Spring Harpoon Vent (Lv.45 • Harpoon)',
          x: 27,
          y: 17,
          reqLevel: 45,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_cinder_spear_1',
          kind: 'fishing_spot',
          tierId: 'spear_fish',
          name: 'Warm Spring Shoal (Lv.28 • Spear)',
          x: 29,
          y: 18,
          reqLevel: 28,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'ore_cinder_mithril_1',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'Cinder Ridge Mithril (Lv.30)',
          x: 5,
          y: 11,
          reqLevel: 30,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 22_000
        },
        {
          id: 'ore_cinder_mithril_2',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'East Flats Mithril (Lv.30)',
          x: 31,
          y: 3,
          reqLevel: 30,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 22_000
        },
        {
          id: 'herb_cinder_emberroot_1',
          kind: 'herb_patch',
          tierId: 'emberroot_patch',
          name: 'Ash-Plain Emberroot (Lv.25)',
          x: 14,
          y: 21,
          reqLevel: 25,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        {
          id: 'herb_cinder_emberroot_2',
          kind: 'herb_patch',
          tierId: 'emberroot_patch',
          name: 'Hot-Spring Emberroot (Lv.25)',
          x: 23,
          y: 22,
          reqLevel: 25,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        makeTreeNode('tree_cinder_elder_1', 'elderwood_tree', 4, 22),
        makeTreeNode('tree_cinder_elder_2', 'elderwood_tree', 34, 22),
        {
          id: 'farm_cinder_ashbed',
          kind: 'farm_plot',
          tierId: 'farm_plot',
          name: 'Cinder Flats Volcanic Ashbed (Lv.46)',
          x: 13,
          y: 8,
          reqLevel: 46,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'ranch_cinder_paddock',
          kind: 'ranch_pen',
          tierId: 'ranch_pen',
          name: 'Cinder Flats Highland Paddock (Lv.48)',
          x: 25,
          y: 6,
          reqLevel: 48,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        }
      ],
      portals: [
        {
          id: 'portal_cinder_ruins',
          x: 36,
          y: 5,
          label: 'Ashen Ruins (Lv. 41–50)',
          targetZoneId: 'ruins',
          targetX: 2,
          targetY: 9,
          rect: { minX: 37.1, maxX: 38, minY: 4.9, maxY: 7.1 },
          edge: 'east',
          style: 'path'
        },
        {
          id: 'portal_cinder_foundry',
          x: 36,
          y: 12,
          label: 'Foundry Viaduct (Lv. 48–53)',
          targetZoneId: 'foundry_approach',
          targetX: 2,
          targetY: 12,
          rect: { minX: 37.1, maxX: 38, minY: 11.9, maxY: 14.1 },
          edge: 'east',
          style: 'path'
        }
      ]
    },
    spawns: [
      { templateId: 'cinder_hound', x: 8, y: 9 },
      { templateId: 'cinder_hound', x: 15, y: 15 },
      { templateId: 'cinder_hound', x: 21, y: 19 },
      { templateId: 'ash_stalker', x: 10, y: 17 },
      { templateId: 'ash_stalker', x: 17, y: 19 },
      { templateId: 'ash_stalker', x: 24, y: 10 },
      { templateId: 'slag_golem', x: 13, y: 12 },
      { templateId: 'slag_golem', x: 29, y: 10 },
      { templateId: 'slag_golem', x: 31, y: 21 },
      { templateId: 'cinder_pyromancer', x: 7, y: 21 },
      { templateId: 'cinder_pyromancer', x: 20, y: 16 }
    ]
  };
}

function buildFoundryApproach(): ZoneBlueprint {
  const w = 38;
  const h = 26;
  const tiles = makeGrid(w, h, 'floor_crypt', 'cliff');

  paintRect(tiles, 18, 0, 20, 25, 'stone');
  paintRect(tiles, 0, 11, 37, 13, 'stone');
  paintRect(tiles, 12, 8, 26, 17, 'stone');

  tiles[8][12] = 'wall';
  tiles[8][26] = 'wall';
  tiles[17][12] = 'wall';
  tiles[17][26] = 'wall';

  tiles[10][15] = 'lava_crack';
  tiles[10][23] = 'lava_crack';
  tiles[15][15] = 'lava_crack';
  tiles[15][23] = 'lava_crack';

  tiles[0][18] = 'stone';
  tiles[0][19] = 'stone';
  tiles[25][18] = 'stone';
  tiles[25][19] = 'stone';
  tiles[12][0] = 'stone';
  tiles[13][0] = 'stone';
  tiles[12][37] = 'stone';
  tiles[13][37] = 'stone';

  return {
    map: {
      id: 'foundry_approach',
      name: 'Foundry Viaduct',
      subtitle: 'Era 3 Basalt Magma Viaduct • Lv. 48–53 Foundry Automatons, Smelter Cultists & Basalt Wyrmlings',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 19,
      spawnY: 2,
      tiles,
      npcs: [],
      resourceNodes: [
        {
          id: 'ore_foundry_mithril_1',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'Viaduct Mithril Lode (Lv.30)',
          x: 5,
          y: 9,
          reqLevel: 30,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 22_000
        },
        {
          id: 'ore_foundry_mithril_2',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'East Viaduct Mithril (Lv.30)',
          x: 32,
          y: 9,
          reqLevel: 30,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 22_000
        },
        {
          id: 'ore_foundry_starlight_1',
          kind: 'ore_vein',
          tierId: 'starlight_vein',
          name: 'Basalt Starlight Seam (Lv.65)',
          x: 5,
          y: 19,
          reqLevel: 65,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 28_000
        },
        {
          id: 'essence_foundry_1',
          kind: 'rune_essence_rock',
          tierId: 'rune_essence_rock',
          name: 'Viaduct Ley-Monolith (Lv.1)',
          x: 29,
          y: 21,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 14_000
        },
        {
          id: 'herb_foundry_emberroot_1',
          kind: 'herb_patch',
          tierId: 'emberroot_patch',
          name: 'Basalt Emberroot (Lv.25)',
          x: 11,
          y: 22,
          reqLevel: 25,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        {
          id: 'wayfare_foundry_gorge',
          kind: 'wayfaring_course',
          tierId: 'wayfaring_course',
          name: 'Foundry Magma Gorge Leap (Lv.48)',
          x: 14,
          y: 12,
          reqLevel: 48,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        }
      ],
      portals: [
        {
          id: 'portal_foundry_vanguard',
          x: 19,
          y: 1,
          label: 'Ashwatch Vanguard Camp (Safe Hub)',
          targetZoneId: 'vanguard_camp',
          targetX: 18,
          targetY: 23,
          rect: { minX: 17.9, maxX: 20.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_foundry_cinder',
          x: 1,
          y: 12,
          label: 'Cinder Flats (Lv. 44–49)',
          targetZoneId: 'cinder_flats',
          targetX: 35,
          targetY: 12,
          rect: { minX: 0, maxX: 0.9, minY: 11.9, maxY: 14.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_foundry_trenches',
          x: 36,
          y: 12,
          label: 'Slag Siege Trenches (Lv. 51–56)',
          targetZoneId: 'slag_trenches',
          targetX: 2,
          targetY: 19,
          rect: { minX: 37.1, maxX: 38, minY: 11.9, maxY: 14.1 },
          edge: 'east',
          style: 'path'
        },
        {
          id: 'portal_foundry_citadel',
          x: 19,
          y: 24,
          label: 'Ashen Citadel (Lv. 52–60)',
          targetZoneId: 'ashen_citadel',
          targetX: 5,
          targetY: 2,
          rect: { minX: 17.9, maxX: 20.1, minY: 25.1, maxY: 26 },
          edge: 'south',
          style: 'path'
        },
        {
          id: 'portal_enter_lair_slag_kiln',
          x: 31,
          y: 18,
          label: 'Subterranean Slag Kiln (Lv. 50–55 Lair)',
          targetZoneId: 'lair_slag_kiln',
          targetX: 10,
          targetY: 12,
          rect: { minX: 30.6, maxX: 32.4, minY: 17.6, maxY: 18.8 },
          style: 'lair'
        }
      ]
    },
    spawns: [
      { templateId: 'slag_golem', x: 9, y: 7 },
      { templateId: 'slag_golem', x: 28, y: 8 },
      { templateId: 'foundry_automaton', x: 16, y: 12 },
      { templateId: 'foundry_automaton', x: 22, y: 12 },
      { templateId: 'foundry_automaton', x: 10, y: 16 },
      { templateId: 'foundry_automaton', x: 27, y: 16 },
      { templateId: 'smelter_cultist', x: 13, y: 20 },
      { templateId: 'smelter_cultist', x: 25, y: 20 },
      { templateId: 'smelter_cultist', x: 22, y: 6 },
      { templateId: 'basalt_wyrmling', x: 8, y: 14 },
      { templateId: 'basalt_wyrmling', x: 30, y: 14 }
    ]
  };
}

function buildSlagTrenches(): ZoneBlueprint {
  const w = 38;
  const h = 26;
  const tiles = makeGrid(w, h, 'floor_crypt', 'wall');

  paintRect(tiles, 1, 11, 36, 14, 'stone');
  paintRect(tiles, 1, 18, 18, 20, 'stone');
  paintRect(tiles, 17, 4, 21, 25, 'stone');
  paintRect(tiles, 8, 6, 30, 19, 'floor_sanctum');

  tiles[7][12] = 'wall';
  tiles[7][25] = 'wall';
  tiles[17][12] = 'wall';
  tiles[17][25] = 'wall';

  tiles[12][0] = 'stone';
  tiles[13][0] = 'stone';
  tiles[18][0] = 'stone';
  tiles[19][0] = 'stone';
  tiles[25][18] = 'stone';
  tiles[25][19] = 'stone';

  return {
    map: {
      id: 'slag_trenches',
      name: 'Slag Siege Trenches',
      subtitle: 'Era 3 Fortified Siege Front • Lv. 51–56 Choir Emberblades, Siege Bombardiers & Trench Colossi',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 2,
      spawnY: 12,
      tiles,
      npcs: [
        {
          id: 'npc_warden_varek',
          name: 'Trench Warden Varek',
          role: 'explorer',
          x: 12,
          y: 4,
          sprite: 'npc_instructor_knight',
          dialogue:
            'Keep below the parapet! Choir Bombardiers are shelling our line from the south trench while their ritual braziers feed the Citadel Anchor.'
        }
      ],
      resourceNodes: [
        {
          id: 'campfire_slag_trenches',
          kind: 'campfire',
          tierId: 'campfire',
          name: 'Trench Line Brazier',
          x: 6,
          y: 8,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'ore_trenches_mithril_1',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'Trench Wall Mithril (Lv.30)',
          x: 33,
          y: 6,
          reqLevel: 30,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 22_000
        },
        {
          id: 'ore_trenches_starlight_1',
          kind: 'ore_vein',
          tierId: 'starlight_vein',
          name: 'Siege-Rim Starlight Seam (Lv.65)',
          x: 33,
          y: 21,
          reqLevel: 65,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 28_000
        },
        {
          id: 'essence_trenches_1',
          kind: 'rune_essence_rock',
          tierId: 'rune_essence_rock',
          name: 'Choir Trench Monolith (Lv.1)',
          x: 28,
          y: 4,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 14_000
        },
        {
          id: 'herb_trenches_emberroot_1',
          kind: 'herb_patch',
          tierId: 'emberroot_patch',
          name: 'Scorched Trench Emberroot (Lv.25)',
          x: 11,
          y: 22,
          reqLevel: 25,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 20_000
        }
      ],
      portals: [
        {
          id: 'portal_trenches_vanguard',
          x: 1,
          y: 12,
          label: 'Ashwatch Vanguard Camp (Safe Hub)',
          targetZoneId: 'vanguard_camp',
          targetX: 35,
          targetY: 12,
          rect: { minX: 0, maxX: 0.9, minY: 11.9, maxY: 14.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_trenches_foundry',
          x: 1,
          y: 19,
          label: 'Foundry Viaduct (Lv. 48–53)',
          targetZoneId: 'foundry_approach',
          targetX: 35,
          targetY: 12,
          rect: { minX: 0, maxX: 0.9, minY: 17.9, maxY: 20.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_trenches_citadel',
          x: 18,
          y: 24,
          label: 'Ashen Citadel (Lv. 52–60)',
          targetZoneId: 'ashen_citadel',
          targetX: 22,
          targetY: 2,
          rect: { minX: 17.9, maxX: 20.1, minY: 25.1, maxY: 26 },
          edge: 'south',
          style: 'path'
        }
      ]
    },
    spawns: [
      { templateId: 'basalt_wyrmling', x: 14, y: 9 },
      { templateId: 'basalt_wyrmling', x: 24, y: 9 },
      { templateId: 'choir_emberblade', x: 10, y: 12 },
      { templateId: 'choir_emberblade', x: 27, y: 12 },
      { templateId: 'choir_emberblade', x: 15, y: 16 },
      { templateId: 'siege_bombardier', x: 22, y: 15 },
      { templateId: 'siege_bombardier', x: 29, y: 17 },
      { templateId: 'siege_bombardier', x: 14, y: 21 },
      { templateId: 'trench_colossus', x: 19, y: 12 },
      { templateId: 'trench_colossus', x: 26, y: 20 },
      { templateId: 'trench_colossus', x: 19, y: 6 }
    ]
  };
}

function buildOasisHaven(): ZoneBlueprint {
  const w = 38;
  const h = 26;
  const tiles = makeGrid(w, h, 'sand', 'cliff');

  // Safe Era 4 Sunspire Oasis Caravan Hub (matching OASIS_HAVEN_BUILDINGS in scenery.ts)
  paintRect(tiles, 3, 3, 34, 22, 'sand');
  paintRect(tiles, 6, 7, 31, 18, 'stone');
  paintWindingPath(tiles, [
    [18, 18],
    [18, 25]
  ], 2, 'stone');
  paintWindingPath(tiles, [
    [31, 12],
    [37, 12]
  ], 2, 'stone');

  // Solid 2-row building footprints matching OASIS_HAVEN_BUILDINGS in scenery.ts
  // 1. Sunspire Caravanserai & Vault (4x2 at x=6..9, y=4..5, door at x=8, y=6)
  paintRect(tiles, 6, 4, 9, 5, 'wall');
  // 2. Oasis Sunforge (3x2 at x=17..19, y=4..5, door at x=18, y=6)
  paintRect(tiles, 17, 4, 19, 5, 'wall');
  // 3. Oasis Spice Hall & Provisions (3x2 at x=27..29, y=4..5, door at x=28, y=6)
  paintRect(tiles, 27, 4, 29, 5, 'wall');

  // Central turquoise Oasis spring fountain
  tiles[12][18] = 'fountain';
  tiles[12][19] = 'fountain';

  // Open south (Sunscorched Dunes) and east (Dune Caravan Road) caravan gates
  tiles[25][18] = 'stone';
  tiles[25][19] = 'stone';
  tiles[12][37] = 'stone';
  tiles[13][37] = 'stone';

  return {
    map: {
      id: 'oasis_haven',
      name: 'Sunspire Oasis',
      subtitle: 'Era 4 Safe Caravan Hub • Caravanserai Vault, Tier 3 Sunforge, Spice Hall & 8-Player Raid Staging',
      width: w,
      height: h,
      isSafeZone: true,
      spawnX: 18,
      spawnY: 14,
      tiles,
      npcs: [
        {
          id: 'npc_oasis_healer',
          name: 'Oasis Healer Amara',
          role: 'healer',
          x: 14,
          y: 12,
          sprite: 'npc_healer',
          dialogue:
            'Drink deep from the cool spring, traveler. I soothe sun-scorch and sandstorm wounds for every soul marching toward the Sunspire Vault.'
        },
        {
          id: 'npc_oasis_raid_herald',
          name: 'Sun-Herald Tariq',
          role: 'pq_guide',
          x: 23,
          y: 12,
          sprite: 'npc_pq',
          dialogue:
            'Muster up to 8 guildmates or party allies! Speak with me to launch the Sunspire Vault 8-Player Guild Raid (Lv.75–80) or the Sunlit Temple PQ.'
        },
        {
          id: 'npc_oasis_scout_nadia',
          name: 'Dune Scout Nadia',
          role: 'explorer',
          x: 19,
          y: 17,
          sprite: 'npc_instructor_ranger',
          dialogue:
            'The Dune Caravan Road east of the palms is crawling with brigands and awakened sandstone automatons. Check your waterskins before riding out.'
        },
        {
          id: 'board_oasis_haven',
          name: 'Sunspire Oasis Caravan Board',
          role: 'quest_board',
          x: 11,
          y: 15,
          sprite: 'quest_board',
          dialogue:
            'Era 4 Sunspire Oasis Caravan Board — daily desert bounties, obelisk surveys, and Sunspire raid supply contracts.'
        }
      ],
      resourceNodes: [
        {
          id: 'campfire_oasis_haven',
          kind: 'campfire',
          tierId: 'campfire',
          name: 'Oasis Caravan Hearth',
          x: 8,
          y: 16,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'cauldron_oasis_haven',
          kind: 'cauldron',
          tierId: 'cauldron',
          name: 'Oasis Spice Cauldron',
          x: 13,
          y: 3,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'altar_oasis_haven',
          kind: 'rune_altar',
          tierId: 'rune_altar',
          name: 'Oasis Starloom Sun-Altar',
          x: 23,
          y: 3,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'farm_oasis_terrace',
          kind: 'farm_plot',
          tierId: 'farm_plot',
          name: 'Sunspire Saffron Terrace (Lv.62)',
          x: 4,
          y: 8,
          reqLevel: 62,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'ranch_oasis_stables',
          kind: 'ranch_pen',
          tierId: 'ranch_pen',
          name: 'Sunspire Camel Stables (Lv.64)',
          x: 33,
          y: 7,
          reqLevel: 64,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'wayfare_oasis_1',
          kind: 'wayfaring_course',
          tierId: 'wayfaring_course',
          name: 'Sunspire Palm Circuit I (Lv.62 • 1/3)',
          x: 8,
          y: 20,
          reqLevel: 62,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'wayfare_oasis_2',
          kind: 'wayfaring_course',
          tierId: 'wayfaring_course',
          name: 'Sunspire Palm Circuit II (Lv.62 • 2/3)',
          x: 22,
          y: 20,
          reqLevel: 62,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'wayfare_oasis_3',
          kind: 'wayfaring_course',
          tierId: 'wayfaring_course',
          name: 'Sunspire Palm Circuit III (Lv.62 • 3/3)',
          x: 31,
          y: 18,
          reqLevel: 62,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        makeTreeNode('tree_oasis_elder_nw', 'elderwood_tree', 3, 3),
        makeTreeNode('tree_oasis_elder_ne', 'elderwood_tree', 34, 3),
        makeTreeNode('tree_oasis_ashen_sw', 'ashen_tree', 3, 21),
        makeTreeNode('tree_oasis_ashen_se', 'ashen_tree', 34, 21)
      ],
      portals: [
        {
          id: 'portal_oasis_dunes',
          x: 18,
          y: 24,
          label: 'Sunscorched Dunes (Lv. 61–67)',
          targetZoneId: 'sunscorched_dunes',
          targetX: 13,
          targetY: 2,
          rect: { minX: 17.9, maxX: 20.1, minY: 25.1, maxY: 26 },
          edge: 'south',
          style: 'path'
        },
        {
          id: 'portal_oasis_caravan',
          x: 36,
          y: 12,
          label: 'Dune Caravan Road (Lv. 65–70)',
          targetZoneId: 'dune_caravan_road',
          targetX: 2,
          targetY: 12,
          rect: { minX: 37.1, maxX: 38, minY: 11.9, maxY: 14.1 },
          edge: 'east',
          style: 'path'
        },
        {
          id: 'portal_enter_oasis_caravanserai',
          x: 8,
          y: 6,
          label: 'Sunspire Caravanserai & Vault',
          targetZoneId: 'oasis_caravanserai',
          targetX: 8.5,
          targetY: 11,
          rect: { minX: 7.4, maxX: 8.8, minY: 5.7, maxY: 6.8 },
          edge: 'north',
          style: 'door'
        },
        {
          id: 'portal_enter_oasis_sunforge',
          x: 18,
          y: 6,
          label: 'Oasis Sunforge',
          targetZoneId: 'oasis_sunforge',
          targetX: 8.5,
          targetY: 11,
          rect: { minX: 17.4, maxX: 18.8, minY: 5.7, maxY: 6.8 },
          edge: 'north',
          style: 'door'
        },
        {
          id: 'portal_enter_oasis_spice_hall',
          x: 28,
          y: 6,
          label: 'Oasis Spice Hall & Provisions',
          targetZoneId: 'oasis_spice_hall',
          targetX: 8.5,
          targetY: 11,
          rect: { minX: 27.4, maxX: 28.8, minY: 5.7, maxY: 6.8 },
          edge: 'north',
          style: 'door'
        }
      ]
    },
    spawns: []
  };
}

function buildDuneCaravanRoad(): ZoneBlueprint {
  const w = 38;
  const h = 24;
  const tiles = makeGrid(w, h, 'sand', 'wall');

  // Sweeping sandstone trade aqueduct highway connecting Oasis Haven (W), Mirage Canyon (S), and Sunken Obelisk Basin (E)
  paintWindingPath(tiles, [
    [0, 12],
    [10, 12],
    [19, 11],
    [28, 12],
    [37, 12]
  ], 2, 'path');
  paintWindingPath(tiles, [
    [18, 12],
    [18, 23]
  ], 2, 'path');
  paintOrganicEllipse(tiles, 10.0, 5.5, 3.2, 2.0, 'stone');
  paintOrganicEllipse(tiles, 25.0, 16.0, 2.2, 1.5, 'water'); // Aqueduct catch-basin spring

  // Sandstone aqueduct pillars for tactical kiting
  tiles[7][14] = 'wall';
  tiles[7][24] = 'wall';
  tiles[16][12] = 'wall';
  tiles[16][30] = 'wall';

  // Open west (Sunspire Oasis), south (Mirage Canyon), and east (Sunken Obelisk Basin) passes
  tiles[12][0] = 'sand';
  tiles[13][0] = 'sand';
  tiles[23][18] = 'sand';
  tiles[23][19] = 'sand';
  tiles[12][37] = 'sand';
  tiles[13][37] = 'sand';

  return {
    map: {
      id: 'dune_caravan_road',
      name: 'Dune Caravan Road',
      subtitle: 'Era 4 Trade Aqueduct • Lv. 65–70 Caravan Brigands, Sandstone Automatons & Flameweavers',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 2,
      spawnY: 12,
      tiles,
      npcs: [
        {
          id: 'npc_caravan_master_rashid',
          name: 'Caravan Master Rashid',
          role: 'explorer',
          x: 10,
          y: 5,
          sprite: 'npc_merchant',
          dialogue:
            'Brigands smashed two axle-carts along the aqueduct span at dawn—and worse, their torches woke the old Sandstone Automatons buried beneath the arches!'
        }
      ],
      resourceNodes: [
        {
          id: 'wayfare_aqueduct_span',
          kind: 'wayfaring_course',
          tierId: 'wayfaring_course',
          name: 'Aqueduct Span Leap (Lv.68)',
          x: 19,
          y: 9,
          reqLevel: 68,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_caravan_spring',
          kind: 'fishing_spot',
          tierId: 'oasis_fish',
          name: 'Aqueduct Basin Spring (Lv.5 • Fly)',
          x: 25,
          y: 15,
          reqLevel: 5,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'herb_saffron_caravan_1',
          kind: 'herb_patch',
          tierId: 'saffron_patch',
          name: 'Caravan Saffron Patch (Lv.7)',
          x: 6,
          y: 18,
          reqLevel: 7,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 22_000
        },
        {
          id: 'herb_saffron_caravan_2',
          kind: 'herb_patch',
          tierId: 'saffron_patch',
          name: 'Caravan Saffron Patch (Lv.7)',
          x: 31,
          y: 5,
          reqLevel: 7,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 22_000
        },
        {
          id: 'ore_mithril_caravan_1',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'Aqueduct Mithril Vein (Lv.30)',
          x: 16,
          y: 4,
          reqLevel: 30,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 22_000
        },
        {
          id: 'ore_starlight_caravan_1',
          kind: 'ore_vein',
          tierId: 'starlight_vein',
          name: 'Sun-Baked Starlight Seam (Lv.65)',
          x: 33,
          y: 18,
          reqLevel: 65,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 28_000
        },
        {
          id: 'essence_caravan_1',
          kind: 'rune_essence_rock',
          tierId: 'pure_essence_rock',
          name: 'Aqueduct Astral Pillar (Lv.60)',
          x: 5,
          y: 5,
          reqLevel: 60,
          hp: 2,
          maxHp: 2,
          depletedUntil: 0,
          respawnMs: 18_000
        }
      ],
      portals: [
        {
          id: 'portal_caravan_oasis',
          x: 1,
          y: 12,
          label: 'Sunspire Oasis (Safe Hub)',
          targetZoneId: 'oasis_haven',
          targetX: 35,
          targetY: 12,
          rect: { minX: 0, maxX: 0.9, minY: 11.9, maxY: 14.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_caravan_mirage',
          x: 18,
          y: 22,
          label: 'Mirage Canyon (Lv. 71–76)',
          targetZoneId: 'mirage_canyon',
          targetX: 14,
          targetY: 2,
          rect: { minX: 17.9, maxX: 20.1, minY: 23.1, maxY: 24 },
          edge: 'south',
          style: 'path'
        },
        {
          id: 'portal_caravan_obelisk',
          x: 36,
          y: 12,
          label: 'Sunken Obelisk Basin (Lv. 73–78)',
          targetZoneId: 'sunken_obelisk_basin',
          targetX: 2,
          targetY: 12,
          rect: { minX: 37.1, maxX: 38, minY: 11.9, maxY: 14.1 },
          edge: 'east',
          style: 'path'
        }
      ]
    },
    spawns: [
      { templateId: 'caravan_brigand', x: 8, y: 15 },
      { templateId: 'caravan_brigand', x: 15, y: 18 },
      { templateId: 'caravan_brigand', x: 22, y: 6 },
      { templateId: 'sandstone_automaton', x: 14, y: 10 },
      { templateId: 'sandstone_automaton', x: 26, y: 9 },
      { templateId: 'sandstone_automaton', x: 29, y: 18 },
      { templateId: 'dune_flameweaver', x: 21, y: 19 },
      { templateId: 'dune_flameweaver', x: 31, y: 10 },
      { templateId: 'dune_flameweaver', x: 34, y: 14 }
    ]
  };
}

function buildMirageCanyon(): ZoneBlueprint {
  const w = 28;
  const h = 20;
  const tiles = makeGrid(w, h, 'sand', 'wall');

  // Subtle meandering red-sand canyon trail & organic mirage desert spring (open badlands dunes!)
  paintWindingPath(tiles, [
    [0, 9],
    [8, 10],
    [15, 9],
    [22, 10],
    [27, 9]
  ], 1, 'path');
  paintWindingPath(tiles, [
    [14, 0],
    [14, 9]
  ], 1, 'path');
  paintOrganicEllipse(tiles, 5.5, 14.0, 2.1, 1.5, 'water'); // Desert mirage spring

  // Sandstone spires
  tiles[5][8] = 'wall';
  tiles[5][19] = 'wall';
  tiles[14][18] = 'wall';
  tiles[14][19] = 'wall';

  // Open west (Sunscorched Dunes), north (Dune Caravan Road), and east (Sunspire Approaches) passes
  tiles[9][0] = 'sand';
  tiles[10][0] = 'sand';
  tiles[0][13] = 'sand';
  tiles[0][14] = 'sand';
  tiles[9][27] = 'sand';
  tiles[10][27] = 'sand';

  return {
    map: {
      id: 'mirage_canyon',
      name: 'Mirage Canyon',
      subtitle: 'Era 4 Red-Sand Badlands • Lv. 71–76 Canyon Wyverns, Mirage Sirens, Stalkers & Cistern Lair',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 2,
      spawnY: 9,
      tiles,
      npcs: [
        {
          id: 'npc_mirage_surveyor_leila',
          name: 'Mirage Surveyor Leila',
          role: 'explorer',
          x: 10,
          y: 4,
          sprite: 'npc_librarian',
          dialogue:
            'Look closely at the heat-haze over the red cliffs—the Mirage Sirens bend light through buried prism-lenses to lure caravans straight into the Sunken Mirage Cistern!'
        }
      ],
      resourceNodes: [
        {
          id: 'herb_saffron_mirage_1',
          kind: 'herb_patch',
          tierId: 'saffron_patch',
          name: 'Desert Saffron Blossom (Lv.7)',
          x: 23,
          y: 14,
          reqLevel: 7,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 22_000
        },
        {
          id: 'essence_mirage_1',
          kind: 'rune_essence_rock',
          tierId: 'pure_essence_rock',
          name: 'Mirage Pure Essence Spire (Lv.6)',
          x: 5,
          y: 16,
          reqLevel: 6,
          hp: 2,
          maxHp: 2,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'ore_mithril_mirage_1',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'Red-Sand Mithril Seam (Lv.5)',
          x: 19,
          y: 4,
          reqLevel: 5,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 22_000
        }
      ],
      portals: [
        {
          id: 'portal_mirage_dunes',
          x: 1,
          y: 9,
          label: 'Sunscorched Dunes (Lv. 61–67)',
          targetZoneId: 'sunscorched_dunes',
          targetX: 25,
          targetY: 9,
          rect: { minX: 0, maxX: 0.9, minY: 8.9, maxY: 11.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_mirage_caravan',
          x: 14,
          y: 1,
          label: 'Dune Caravan Road (Lv. 65–70)',
          targetZoneId: 'dune_caravan_road',
          targetX: 18,
          targetY: 21,
          rect: { minX: 12.9, maxX: 15.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_mirage_sunspire',
          x: 26,
          y: 9,
          label: 'Sunspire Approaches (Lv. 76–80)',
          targetZoneId: 'sunspire_approaches',
          targetX: 2,
          targetY: 12,
          rect: { minX: 27.1, maxX: 28, minY: 8.9, maxY: 11.1 },
          edge: 'east',
          style: 'path'
        },
        {
          id: 'portal_enter_lair_mirage_cistern',
          x: 22,
          y: 17,
          label: 'Sunken Mirage Cistern (Lv. 72–75 Lair)',
          targetZoneId: 'lair_mirage_cistern',
          targetX: 11,
          targetY: 13,
          rect: { minX: 21.6, maxX: 23.2, minY: 16.6, maxY: 17.7 },
          style: 'lair'
        }
      ]
    },
    spawns: [
      // Era 4 Red-Sand Canyon roster (Lv.72–76)
      { templateId: 'canyon_wyvern', x: 7, y: 6 },
      { templateId: 'canyon_wyvern', x: 19, y: 6 },
      { templateId: 'mirage_siren', x: 10, y: 14 },
      { templateId: 'mirage_siren', x: 20, y: 12 },
      { templateId: 'mirage_stalker', x: 15, y: 11 },
      { templateId: 'mirage_stalker', x: 23, y: 8 },
      { templateId: 'mirage_stalker', x: 14, y: 16 }
    ]
  };
}

function buildSunkenObeliskBasin(): ZoneBlueprint {
  const w = 38;
  const h = 24;
  const tiles = makeGrid(w, h, 'sand', 'wall');

  // Sunken solar amphitheater with stone obelisk court in the center
  paintOrganicEllipse(tiles, 19.0, 11.5, 8.5, 5.2, 'stone');
  paintOrganicEllipse(tiles, 19.0, 11.5, 4.2, 2.5, 'floor_sanctum');
  paintWindingPath(tiles, [
    [0, 12],
    [10, 12],
    [19, 12]
  ], 2, 'path');
  paintWindingPath(tiles, [
    [18, 12],
    [18, 23]
  ], 2, 'path');

  // Four ruined solar obelisk plinths framing the court
  tiles[6][12] = 'wall';
  tiles[6][26] = 'wall';
  tiles[16][12] = 'wall';
  tiles[16][26] = 'wall';

  // Open west (Dune Caravan Road) and south (Sunspire Approaches) passes
  tiles[12][0] = 'sand';
  tiles[13][0] = 'sand';
  tiles[23][18] = 'sand';
  tiles[23][19] = 'sand';

  return {
    map: {
      id: 'sunken_obelisk_basin',
      name: 'Sunken Obelisk Basin',
      subtitle: 'Era 4 Buried Solar Ruins • Lv. 73–78 Obelisk Sentinels, Solar Acolytes & Sandstorm Elementals',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 2,
      spawnY: 12,
      tiles,
      npcs: [
        {
          id: 'npc_obelisk_scholar_farid',
          name: 'Obelisk Scholar Farid',
          role: 'explorer',
          x: 9,
          y: 5,
          sprite: 'npc_librarian',
          dialogue:
            'These sunken monoliths align directly with the Fourth Starloom Anchor inside the Sunspire Pyramid south of here. Watch out for the Pharaoh Crypt steps in the southeast!'
        }
      ],
      resourceNodes: [
        {
          id: 'altar_obelisk_basin',
          kind: 'rune_altar',
          tierId: 'rune_altar',
          name: 'Sunken Solar Starloom Altar',
          x: 19,
          y: 11,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'essence_obelisk_1',
          kind: 'rune_essence_rock',
          tierId: 'pure_essence_rock',
          name: 'Solar Monolith Essence (Lv.60)',
          x: 14,
          y: 11,
          reqLevel: 60,
          hp: 2,
          maxHp: 2,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'essence_obelisk_2',
          kind: 'rune_essence_rock',
          tierId: 'pure_essence_rock',
          name: 'Solar Monolith Essence (Lv.60)',
          x: 24,
          y: 11,
          reqLevel: 60,
          hp: 2,
          maxHp: 2,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'ore_starlight_obelisk_1',
          kind: 'ore_vein',
          tierId: 'starlight_vein',
          name: 'Basin Starlight Vein (Lv.65)',
          x: 6,
          y: 17,
          reqLevel: 65,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 28_000
        },
        {
          id: 'ore_starlight_obelisk_2',
          kind: 'ore_vein',
          tierId: 'starlight_vein',
          name: 'Basin Starlight Vein (Lv.65)',
          x: 33,
          y: 6,
          reqLevel: 65,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 28_000
        },
        {
          id: 'ore_mithril_obelisk_1',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'Obelisk Mithril Lode (Lv.30)',
          x: 33,
          y: 12,
          reqLevel: 30,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 22_000
        },
        {
          id: 'herb_saffron_obelisk_1',
          kind: 'herb_patch',
          tierId: 'saffron_patch',
          name: 'Golden Saffron Tuft (Lv.7)',
          x: 12,
          y: 19,
          reqLevel: 7,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 22_000
        },
        {
          id: 'herb_saffron_obelisk_2',
          kind: 'herb_patch',
          tierId: 'saffron_patch',
          name: 'Golden Saffron Tuft (Lv.7)',
          x: 28,
          y: 5,
          reqLevel: 7,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 22_000
        }
      ],
      portals: [
        {
          id: 'portal_obelisk_caravan',
          x: 1,
          y: 12,
          label: 'Dune Caravan Road (Lv. 65–70)',
          targetZoneId: 'dune_caravan_road',
          targetX: 35,
          targetY: 12,
          rect: { minX: 0, maxX: 0.9, minY: 11.9, maxY: 14.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_obelisk_sunspire',
          x: 18,
          y: 22,
          label: 'Sunspire Approaches (Lv. 76–80)',
          targetZoneId: 'sunspire_approaches',
          targetX: 18,
          targetY: 2,
          rect: { minX: 17.9, maxX: 20.1, minY: 23.1, maxY: 24 },
          edge: 'south',
          style: 'path'
        },
        {
          id: 'portal_enter_lair_sunspire_crypt',
          x: 30,
          y: 18,
          label: 'Sunspire Pharaoh Crypt (Lv. 75–78 Lair)',
          targetZoneId: 'lair_sunspire_crypt',
          targetX: 11,
          targetY: 13,
          rect: { minX: 29.6, maxX: 31.2, minY: 17.6, maxY: 18.7 },
          style: 'lair'
        }
      ]
    },
    spawns: [
      { templateId: 'obelisk_sentinel', x: 10, y: 15 },
      { templateId: 'obelisk_sentinel', x: 19, y: 6 },
      { templateId: 'obelisk_sentinel', x: 27, y: 10 },
      { templateId: 'solar_acolyte', x: 15, y: 17 },
      { templateId: 'solar_acolyte', x: 23, y: 16 },
      { templateId: 'solar_acolyte', x: 24, y: 6 },
      { templateId: 'sandstorm_elemental', x: 8, y: 9 },
      { templateId: 'sandstorm_elemental', x: 30, y: 13 },
      { templateId: 'sandstorm_elemental', x: 21, y: 19 }
    ]
  };
}

function buildSunspireApproaches(): ZoneBlueprint {
  const w = 38;
  const h = 24;
  const tiles = makeGrid(w, h, 'sand', 'wall');

  // Grand ceremonial pyramid causeway leading toward the golden Sunspire Vault Raid Gate
  paintRect(tiles, 15, 3, 22, 19, 'stone');
  paintRect(tiles, 16, 4, 21, 10, 'floor_sanctum');
  paintWindingPath(tiles, [
    [0, 12],
    [15, 12]
  ], 2, 'path');
  paintWindingPath(tiles, [
    [18, 0],
    [18, 4]
  ], 2, 'stone');

  // Twin ceremonial jackal obelisk pylons flanking the pyramid causeway
  tiles[8][12] = 'wall';
  tiles[8][25] = 'wall';
  tiles[15][12] = 'wall';
  tiles[15][25] = 'wall';

  // Open west (Mirage Canyon) and north (Sunken Obelisk Basin) approaches
  tiles[12][0] = 'sand';
  tiles[13][0] = 'sand';
  tiles[0][18] = 'stone';
  tiles[0][19] = 'stone';

  return {
    map: {
      id: 'sunspire_approaches',
      name: 'Sunspire Approaches',
      subtitle: 'Era 4 Pyramid Causeway • Lv. 76–80 Anubis Guards, Pyromancers & 8-Player Sunspire Raid Gate',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 2,
      spawnY: 12,
      tiles,
      npcs: [
        {
          id: 'npc_sunspire_raid_herald',
          name: 'Pyramid Warden Kadir',
          role: 'pq_guide',
          x: 18,
          y: 5,
          sprite: 'npc_pq',
          dialogue:
            'Beyond these gilded doors lies the Sunspire Vault—an 8-Player Guild Raid (Lv.75–80) guarded by Solar Sentinel Khepri and Archon Solarius! Rally your company and speak with me to breach the Vault.'
        }
      ],
      resourceNodes: [
        {
          id: 'ore_starlight_sunspire_1',
          kind: 'ore_vein',
          tierId: 'starlight_vein',
          name: 'Sunspire Starlight Seam (Lv.65)',
          x: 7,
          y: 5,
          reqLevel: 65,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 28_000
        },
        {
          id: 'ore_starlight_sunspire_2',
          kind: 'ore_vein',
          tierId: 'starlight_vein',
          name: 'Sunspire Starlight Seam (Lv.65)',
          x: 31,
          y: 5,
          reqLevel: 65,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 28_000
        },
        {
          id: 'essence_sunspire_1',
          kind: 'rune_essence_rock',
          tierId: 'pure_essence_rock',
          name: 'Causeway Astral Pillar (Lv.60)',
          x: 8,
          y: 18,
          reqLevel: 60,
          hp: 2,
          maxHp: 2,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'essence_sunspire_2',
          kind: 'rune_essence_rock',
          tierId: 'pure_essence_rock',
          name: 'Causeway Astral Pillar (Lv.60)',
          x: 30,
          y: 18,
          reqLevel: 60,
          hp: 2,
          maxHp: 2,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'herb_saffron_sunspire_1',
          kind: 'herb_patch',
          tierId: 'saffron_patch',
          name: 'Sunspire Saffron Tuft (Lv.7)',
          x: 13,
          y: 19,
          reqLevel: 7,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 22_000
        },
        {
          id: 'herb_saffron_sunspire_2',
          kind: 'herb_patch',
          tierId: 'saffron_patch',
          name: 'Sunspire Saffron Tuft (Lv.7)',
          x: 25,
          y: 19,
          reqLevel: 7,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 22_000
        }
      ],
      portals: [
        {
          id: 'portal_sunspire_mirage',
          x: 1,
          y: 12,
          label: 'Mirage Canyon (Lv. 71–76)',
          targetZoneId: 'mirage_canyon',
          targetX: 25,
          targetY: 9,
          rect: { minX: 0, maxX: 0.9, minY: 11.9, maxY: 14.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_sunspire_obelisk',
          x: 18,
          y: 1,
          label: 'Sunken Obelisk Basin (Lv. 73–78)',
          targetZoneId: 'sunken_obelisk_basin',
          targetX: 18,
          targetY: 21,
          rect: { minX: 17.9, maxX: 20.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        }
      ]
    },
    spawns: [
      { templateId: 'sandstorm_elemental', x: 7, y: 10 },
      { templateId: 'sandstorm_elemental', x: 10, y: 16 },
      { templateId: 'sandstorm_elemental', x: 28, y: 9 },
      { templateId: 'sunspire_anubis_guard', x: 15, y: 11 },
      { templateId: 'sunspire_anubis_guard', x: 22, y: 11 },
      { templateId: 'sunspire_anubis_guard', x: 18, y: 17 },
      { templateId: 'sunspire_pyromancer', x: 27, y: 15 },
      { templateId: 'sunspire_pyromancer', x: 32, y: 12 },
      { templateId: 'sunspire_pyromancer', x: 14, y: 14 }
    ]
  };
}

function buildGlacierRidge(): ZoneBlueprint {
  const w = 28;
  const h = 20;
  const tiles = makeGrid(w, h, 'snow', 'wall');

  // Sweeping alpine snowfield around an organic central frozen glacier basin (no city-brick highway!)
  paintOrganicEllipse(tiles, 13.5, 9.5, 5.2, 3.6, 'ice');
  // Rugged fractured mountain rock threshold at the eastern pass into Obsidian Caldera
  paintOrganicEllipse(tiles, 25.0, 9.5, 2.2, 2.0, 'stone');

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
      subtitle: 'Era 5 Frozen Vanguard Pass • Lv. 91–100 Rime Knights & Glacier Wyrms',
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
        },
        {
          id: 'ore_starlight_glacier_1',
          kind: 'ore_vein',
          tierId: 'starlight_vein',
          name: 'Glacial Starlight Vein (Lv.7)',
          x: 22,
          y: 4,
          reqLevel: 7,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 26_000
        },
        {
          id: 'essence_glacier_1',
          kind: 'rune_essence_rock',
          tierId: 'pure_essence_rock',
          name: 'Rime Pure Essence Pillar (Lv.6)',
          x: 22,
          y: 15,
          reqLevel: 6,
          hp: 2,
          maxHp: 2,
          depletedUntil: 0,
          respawnMs: 18_000
        }
      ],
      portals: [
        {
          id: 'portal_glacier_frostpeak',
          x: 1,
          y: 10,
          label: 'Frostpeak Summit (Lv. 81–90)',
          targetZoneId: 'frostpeak_summit',
          targetX: 25,
          targetY: 10,
          rect: { minX: 0, maxX: 0.9, minY: 8.9, maxY: 11.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_glacier_caldera',
          x: 26,
          y: 10,
          label: 'Obsidian Caldera (Lv. 121–132)',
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
      subtitle: 'Era 7 Volcanic Apex Lair • Lv. 133–140 Ash Sentinels & Infernal Behemoths',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 2,
      spawnY: 10,
      tiles,
      npcs: [],
      resourceNodes: [
        {
          id: 'ore_obsidian_core',
          kind: 'ore_vein',
          tierId: 'obsidian_vein',
          name: 'Obsidian Heart Vein (Lv.11)',
          x: 4,
          y: 7,
          reqLevel: 11,
          hp: 6,
          maxHp: 6,
          depletedUntil: 0,
          respawnMs: 30_000
        },
        {
          id: 'essence_caldera_core',
          kind: 'rune_essence_rock',
          tierId: 'caldera_essence_rock',
          name: 'Caldera Ley-Monolith (Lv.9)',
          x: 4,
          y: 13,
          reqLevel: 9,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 24_000
        },
        {
          id: 'ore_obsidian_core_2',
          kind: 'ore_vein',
          tierId: 'obsidian_vein',
          name: 'Obsidian Heart Vein (Lv.11)',
          x: 25,
          y: 8,
          reqLevel: 11,
          hp: 6,
          maxHp: 6,
          depletedUntil: 0,
          respawnMs: 30_000
        },
        {
          id: 'herb_emberbloom_core',
          kind: 'herb_patch',
          tierId: 'emberbloom_patch',
          name: 'Emberbloom Blossom (Lv.10)',
          x: 25,
          y: 12,
          reqLevel: 10,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 26_000
        }
      ],
      portals: [
        {
          id: 'portal_core_caldera',
          x: 1,
          y: 10,
          label: 'Obsidian Caldera (Lv. 121–132)',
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

function buildTutorialIsland(): ZoneBlueprint {
  const w = 36;
  const h = 24;
  const tiles = makeGrid(w, h, 'grass', 'water');

  // Sunlit coastal island rim: gently curved ocean cove west/north/south, mossy cliff east into Starfall Grove
  paintRect(tiles, 1, 1, 34, 2, 'sand');
  paintRect(tiles, 1, 21, 34, 22, 'sand');
  paintRect(tiles, 1, 1, 4, 22, 'sand');
  paintOrganicEllipse(tiles, 4.4, 11.8, 3.2, 6.2, 'sand');
  // Curve the western shoreline subtly at the NW & SW capes so the coast reads as a natural crescent cove
  for (let y = 1; y <= 4; y++) tiles[y][1] = 'water';
  tiles[1][2] = 'water';
  for (let y = 19; y <= 22; y++) tiles[y][1] = 'water';
  tiles[22][2] = 'water';
  for (let y = 0; y < h; y++) tiles[y][w - 1] = 'cliff';
  for (let y = 10; y <= 13; y++) {
    tiles[y][w - 1] = 'path';
    tiles[y][w - 2] = 'path';
  }

  // One continuous rustic packed-earth village trail flowing cleanly from the sandy dune edge
  // past Elder Lyra & Starfall Watchhouse, south of the fenced sparring paddock, east to Starfall Grove!
  // (Zero random city-brick slabs breaking up the coastal island trail!)
  paintWindingPath(tiles, [
    [6, 11],
    [11, 11],
    [19, 11],
    [26, 11],
    [34, 11]
  ], 2, 'path');
  paintRect(tiles, 34, 10, 35, 13, 'path');

  // Cozy rounded dirt crossroads clearing right below Starfall Watchhouse's stepping-stone garden walk
  paintOrganicEllipse(tiles, 11.5, 11.8, 2.8, 1.9, 'path');
  // Starfall Watchhouse cottage footprint (10..12, 7..8) nestled on lush coastal grass
  paintRect(tiles, 10, 7, 12, 8, 'wall');
  // Keep row y=9 grassy beneath the front door so stepping stones bridge cleanly onto the dirt crossroads!
  paintRect(tiles, 9, 9, 13, 9, 'grass');

  // North Militia Sparring Paddock: trodden dirt training ring framed by wooden split-rail fences
  // and opening cleanly south onto the main coastal road (authentic island outpost, not city marble!)
  paintRect(tiles, 16, 4, 29, 9, 'path');
  tiles[4][16] = 'grass';
  tiles[4][29] = 'grass';
  tiles[9][16] = 'grass';
  tiles[9][29] = 'grass';
  paintRect(tiles, 21, 9, 22, 11, 'path');

  // South Tidepool Cove (sweeping curved sandy beach & natural oval coastal tidepool!)
  paintOrganicEllipse(tiles, 22.5, 18.8, 9.6, 3.6, 'sand');
  paintRect(tiles, 15, 17, 30, 21, 'sand');
  // Straight coastal footpath descending from the main trail (aligned dead-center beneath the sparring paddock archway!) to the southern beach cove
  paintWindingPath(tiles, [
    [21, 13],
    [21, 16]
  ], 2, 'path');
  // Natural curved coastal tidepool lagoon (clean rounded oval/kidney shape with no cross arms!)
  paintRect(tiles, 26, 18, 28, 19, 'water');
  tiles[19][29] = 'water';
  tiles[20][27] = 'water';
  tiles[20][28] = 'water';

  return {
    map: {
      id: TUTORIAL_ISLAND_ZONE_ID,
      name: 'Starfall Landing',
      subtitle: 'Starfall Isle (1/4) • Dawnrunner Wreck, Starfall Watchhouse & Sparring Yard',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 4,
      spawnY: 12,
      tiles,
      npcs: [
        {
          id: 'npc_tutorial_guide',
          name: 'Elder Lyra',
          role: 'healer',
          x: 11,
          y: 11,
          sprite: 'npc_pq',
          dialogue:
            'Thank the stars someone walked off that reef! Follow the island trail from our watchhouse to the harbor to refit yourself with proper bronze before catching Harbormaster Voss’s sloop to Valenhold Haven.'
        },
        {
          id: 'npc_tut_captain',
          name: 'Captain Garrick',
          role: 'job_instructor',
          x: 18,
          y: 8,
          sprite: 'npc_instructor_knight',
          dialogue:
            'Stand tall, recruit! Grab your weapon, test your swing on the straw dummies, practice your Step dodge, and clear a few Tidepool Slimes and Sand Crabs down on the southern beach.'
        }
      ],
      resourceNodes: [
        makeTreeNode('tut_landing_oak_1', 'oak_tree', 8, 4, 'Sunlit Oak (Lv.1)'),
        makeTreeNode('tut_landing_oak_2', 'oak_tree', 14, 4, 'Sunlit Oak (Lv.1)'),
        makeTreeNode('tut_landing_oak_3', 'oak_tree', 32, 6, 'Sunlit Oak (Lv.1)'),
        makeTreeNode('tut_landing_oak_4', 'oak_tree', 32, 18, 'Sunlit Oak (Lv.1)')
      ],
      portals: [
        {
          id: 'portal_tut_landing_to_grove',
          x: 34,
          y: 12,
          label: 'Starfall Grove (Skilling)',
          targetZoneId: TUTORIAL_GROVE_ZONE_ID,
          targetX: 2,
          targetY: 18,
          rect: { minX: 34.4, maxX: 36, minY: 10.1, maxY: 13.9 },
          edge: 'east',
          style: 'path'
        }
      ]
    },
    spawns: [
      { templateId: 'tutorial_dummy', x: 22, y: 5 },
      { templateId: 'tutorial_dummy', x: 25, y: 5 },
      { templateId: 'tutorial_dummy', x: 27, y: 7 },
      { templateId: 'tutorial_slime', x: 17, y: 18 },
      { templateId: 'tutorial_slime', x: 21, y: 19 },
      { templateId: 'tutorial_slime', x: 24, y: 17 },
      { templateId: 'tutorial_crab', x: 16, y: 20 },
      { templateId: 'tutorial_crab', x: 23, y: 20 },
      { templateId: 'tutorial_crab', x: 30, y: 17 }
    ]
  };
}

function buildTutorialGrove(): ZoneBlueprint {
  const w = 52;
  const h = 36;
  // Natural mossy coastal cliffs framing the expanded Starfall Grove valley
  const tiles = makeGrid(w, h, 'grass', 'cliff');

  // Main central east-west highway from Starfall Landing (W) to Starfall Ruin Glade (E)
  paintWindingPath(
    tiles,
    [
      [0, 18],
      [12, 17],
      [25, 18],
      [38, 17],
      [51, 18]
    ],
    2,
    'path'
  );
  for (let y = 16; y <= 19; y++) {
    tiles[y][0] = 'path';
    tiles[y][w - 1] = 'path';
  }

  // === POCKET 1 (SOUTH-WEST): Waterfall Pond & Old Reed's Angler Pier ===
  paintOrganicEllipse(tiles, 10.5, 28.5, 5.8, 3.6, 'water');
  // Mossy waterfall cliffs centered over the wide pond heart with full flanking open-water plunge basin
  tiles[24][9] = 'cliff';
  tiles[24][10] = 'cliff';
  tiles[24][11] = 'cliff';
  for (let wx = 8; wx <= 12; wx++) {
    tiles[25][wx] = 'water';
  }
  paintRect(tiles, 14, 27, 18, 29, 'bridge');
  paintWindingPath(
    tiles,
    [
      [10, 18],
      [15, 22],
      [19, 26]
    ],
    2,
    'path'
  );
  paintOrganicEllipse(tiles, 20.0, 27.5, 2.8, 2.2, 'path');

  // === POCKET 2 (NORTH-WEST): Forester Callum's Whispering Timber Copse ===
  paintWindingPath(
    tiles,
    [
      [11, 17],
      [11, 13],
      [11, 9]
    ],
    2,
    'path'
  );
  paintOrganicEllipse(tiles, 11.5, 9.0, 3.0, 2.0, 'path');

  // === POCKET 3 (SOUTH-EAST): Pip's Lakeside Hearth & Camp Kitchen ===
  paintWindingPath(
    tiles,
    [
      [36, 18],
      [36, 22],
      [36, 26]
    ],
    2,
    'path'
  );
  paintOrganicEllipse(tiles, 39.5, 27.5, 5.4, 3.4, 'path');

  // === POCKET 4 (NORTH-CENTRAL): Prospector Taggart's Copper Cut Quarry Pit ===
  paintRect(tiles, 23, 3, 35, 10, 'stone');
  tiles[10][23] = 'grass';
  tiles[10][35] = 'grass';
  paintRect(tiles, 23, 2, 48, 2, 'cliff');
  tiles[3][22] = 'cliff';
  tiles[4][22] = 'cliff';
  paintWindingPath(
    tiles,
    [
      [27, 17],
      [27, 13],
      [27, 10]
    ],
    2,
    'path'
  );

  // === POCKET 5 (NORTH-EAST): Apprentice Bramwell's Copper Bluff Forge Terrace ===
  paintRect(tiles, 38, 3, 48, 10, 'stone');
  tiles[10][38] = 'grass';
  tiles[10][48] = 'grass';
  tiles[3][49] = 'cliff';
  tiles[4][49] = 'cliff';
  // Quarry haul ridge linking Taggart's Copper Cut directly east to Bramwell's Forge Terrace
  paintWindingPath(
    tiles,
    [
      [34, 7],
      [39, 7]
    ],
    2,
    'path'
  );
  // South forge descent linking straight onto the east road toward Starfall Ruin Glade
  paintWindingPath(
    tiles,
    [
      [42, 10],
      [42, 17]
    ],
    2,
    'path'
  );

  return {
    map: {
      id: TUTORIAL_GROVE_ZONE_ID,
      name: 'Starfall Grove',
      subtitle: 'Starfall Isle (2/4) • Pond Pier, Timber Copse, Hearth Camp, Copper Quarry & Forge',
      width: w,
      height: h,
      isSafeZone: true,
      spawnX: 2,
      spawnY: 18,
      tiles,
      npcs: [
        {
          id: 'npc_tut_angler',
          name: 'Old Reed the Angler',
          role: 'skilling_vendor',
          x: 20,
          y: 26,
          sprite: 'npc_angler',
          dialogue:
            'Nothing wakes up sea-legs like hauling silver perch off a calm pond! Clip my loaned Practice Net onto your Tool Belt (Character → Belt) and cast right off the wooden pier.'
        },
        {
          id: 'npc_tut_woodsman',
          name: 'Forester Callum',
          role: 'woodsman',
          x: 11,
          y: 9,
          sprite: 'npc_woodsman',
          dialogue:
            'Solid oaks up in this copse! Clip my loaned Practice Hatchet into your Tool Belt’s Axe slot, split four fresh Oak Logs, and check Bag (I) → Pouches to see how your raw hauls stay neat.'
        },
        {
          id: 'npc_tut_pip',
          name: 'Pip the Camp Cook',
          role: 'cook',
          x: 36,
          y: 26,
          sprite: 'npc_cook',
          dialogue:
            'Step right into the warmth, chef! My Hearthside Kitchen pulls raw fish and oak firewood straight out of your Resource Pouches — grill up two hot Silver Perch and bind them to Quickslot Q or E!'
        },
        {
          id: 'npc_tut_miner',
          name: 'Prospector Taggart',
          role: 'miner',
          x: 27,
          y: 7,
          sprite: 'npc_miner',
          dialogue:
            'Rich copper veins all along this cliff cut! Clip my loaned Practice Pickaxe onto your Tool Belt, crack six Copper Ore off these seams, then haul ’em east to Bramwell’s forge.'
        },
        {
          id: 'npc_tut_smith',
          name: 'Apprentice Bramwell',
          role: 'blacksmith',
          x: 40,
          y: 8,
          sprite: 'npc_blacksmith',
          dialogue:
            'Bellows are hot and the anvil’s ringing! Pour two Bronze Bars from Taggart’s copper and hammer your first real Bronze weapon right here — nobody sails for Valenhold waving driftwood!'
        }
      ],
      resourceNodes: [
        // Fishing Net Shoals right beside Old Reed's wooden pond pier
        {
          id: 'tut_fish_net_1',
          kind: 'fishing_spot',
          tierId: 'net_fish',
          name: 'Starfall Net Shoal (Lv.1 • Net)',
          x: 13,
          y: 27,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'tut_fish_net_2',
          kind: 'fishing_spot',
          tierId: 'net_fish',
          name: 'Starfall Net Shoal (Lv.1 • Net)',
          x: 13,
          y: 29,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'tut_fish_net_3',
          kind: 'fishing_spot',
          tierId: 'net_fish',
          name: 'Shallow Reed Shoal (Lv.1 • Net)',
          x: 12,
          y: 26,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        // Pip's Hearthside Brick Cooking Kitchen (Tier 2 — South-East Camp Clearing!)
        {
          id: 'campfire_tutorial_grove',
          kind: 'campfire',
          tierId: 'campfire_t2',
          name: 'Starfall Hearthside Kitchen (Tier 2)',
          x: 41,
          y: 27,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        // Forester Callum's Whispering Timber Copse Oaks (North-West) + Camp Firewood Oaks (South-East)
        makeTreeNode('tut_grove_oak_1', 'oak_tree', 5, 5, 'Copse Oak (Lv.1)'),
        makeTreeNode('tut_grove_oak_2', 'oak_tree', 9, 4, 'Copse Oak (Lv.1)'),
        makeTreeNode('tut_grove_oak_3', 'oak_tree', 15, 5, 'Copse Oak (Lv.1)'),
        makeTreeNode('tut_grove_oak_4', 'oak_tree', 5, 11, 'Copse Oak (Lv.1)'),
        makeTreeNode('tut_grove_oak_5', 'oak_tree', 17, 9, 'Copse Oak (Lv.1)'),
        makeTreeNode('tut_grove_oak_6', 'oak_tree', 16, 13, 'Copse Oak (Lv.1)'),
        makeTreeNode('tut_grove_oak_7', 'oak_tree', 47, 25, 'Hearth Oak (Lv.1)'),
        makeTreeNode('tut_grove_oak_8', 'oak_tree', 46, 30, 'Hearth Oak (Lv.1)'),
        // Prospector Taggart's Copper Cut Quarry Veins (North-Central)
        {
          id: 'tut_copper_1',
          kind: 'ore_vein',
          tierId: 'copper_vein',
          name: 'Copper Ore Vein (Lv.1)',
          x: 24,
          y: 4,
          reqLevel: 1,
          hp: 2,
          maxHp: 2,
          depletedUntil: 0,
          respawnMs: 8_000
        },
        {
          id: 'tut_copper_2',
          kind: 'ore_vein',
          tierId: 'copper_vein',
          name: 'Copper Ore Vein (Lv.1)',
          x: 28,
          y: 3,
          reqLevel: 1,
          hp: 2,
          maxHp: 2,
          depletedUntil: 0,
          respawnMs: 8_000
        },
        {
          id: 'tut_copper_3',
          kind: 'ore_vein',
          tierId: 'copper_vein',
          name: 'Copper Ore Vein (Lv.1)',
          x: 32,
          y: 4,
          reqLevel: 1,
          hp: 2,
          maxHp: 2,
          depletedUntil: 0,
          respawnMs: 8_000
        },
        {
          id: 'tut_copper_4',
          kind: 'ore_vein',
          tierId: 'copper_vein',
          name: 'Copper Ore Vein (Lv.1)',
          x: 24,
          y: 7,
          reqLevel: 1,
          hp: 2,
          maxHp: 2,
          depletedUntil: 0,
          respawnMs: 8_000
        },
        {
          id: 'tut_copper_5',
          kind: 'ore_vein',
          tierId: 'copper_vein',
          name: 'Copper Ore Vein (Lv.1)',
          x: 33,
          y: 8,
          reqLevel: 1,
          hp: 2,
          maxHp: 2,
          depletedUntil: 0,
          respawnMs: 8_000
        },
        {
          id: 'tut_copper_6',
          kind: 'ore_vein',
          tierId: 'copper_vein',
          name: 'Copper Ore Vein (Lv.1)',
          x: 30,
          y: 6,
          reqLevel: 1,
          hp: 2,
          maxHp: 2,
          depletedUntil: 0,
          respawnMs: 8_000
        },
        // Apprentice Bramwell's Copper Bluff 2-Station Core Workshop (Smithing Anvil + Fletching & Woodcraft Bench)
        {
          id: 'anvil_tutorial_grove',
          kind: 'anvil',
          tierId: 'anvil_t2',
          name: 'Starfall Quarry Forge & Anvil',
          x: 45,
          y: 6,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fletching_bench_tutorial_grove',
          kind: 'fletching_bench',
          tierId: 'fletching_bench',
          name: 'Starfall Fletching & Woodcraft Bench',
          x: 40,
          y: 5,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        }
      ],
      portals: [
        {
          id: 'portal_tut_grove_to_landing',
          x: 1,
          y: 18,
          label: 'Starfall Landing',
          targetZoneId: TUTORIAL_ISLAND_ZONE_ID,
          targetX: 33,
          targetY: 12,
          rect: { minX: 0, maxX: 1.6, minY: 16.1, maxY: 19.9 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_tut_grove_to_ruins',
          x: 50,
          y: 18,
          label: 'Starfall Ruin Glade',
          targetZoneId: TUTORIAL_RUINS_ZONE_ID,
          targetX: 2,
          targetY: 11,
          rect: { minX: 50.4, maxX: 52, minY: 16.1, maxY: 19.9 },
          edge: 'east',
          style: 'path'
        }
      ]
    },
    spawns: []
  };
}

function buildTutorialRuins(): ZoneBlueprint {
  const w = 34;
  const h = 22;
  // Natural mossy glade cliffs encircling Starfall Ruin Glade
  const tiles = makeGrid(w, h, 'grass', 'cliff');

  // Organic winding dirt trail from Starfall Grove (W) to Starfall Harbor (E)
  paintWindingPath(tiles, [
    [0, 11],
    [9, 10],
    [16, 11],
    [25, 10],
    [33, 11]
  ], 2, 'path');
  for (let y = 9; y <= 12; y++) {
    tiles[y][0] = 'path';
    tiles[y][w - 1] = 'path';
  }

  // South Overgrown Ancient Temple Sanctuary Ring (organic mossy ruin stone ellipse with Campfire & Talia's Ward Lanterns)
  paintOrganicEllipse(tiles, 16.0, 16.6, 7.4, 3.2, 'stone');
  paintWindingPath(tiles, [
    [16, 12],
    [16, 14]
  ], 2, 'path');

  // North Weathered Ancient Ruin Dais (compact broken temple floor surrounded by untamed wild glade grass)
  paintOrganicEllipse(tiles, 16.5, 5.8, 3.9, 1.9, 'stone');
  paintWindingPath(tiles, [
    [16, 8],
    [16, 10]
  ], 2, 'path');

  return {
    map: {
      id: TUTORIAL_RUINS_ZONE_ID,
      name: 'Starfall Ruin Glade',
      subtitle: 'Starfall Isle (3/4) • Ancient Ruin Sanctuary & Combat Proving Ground (Lv. 2)',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 2,
      spawnY: 11,
      tiles,
      npcs: [
        {
          id: 'npc_tut_mystic',
          name: 'Mystic Talia',
          role: 'explorer',
          x: 16,
          y: 15,
          sprite: 'npc_zahra',
          dialogue:
            'Freshly crafted gear and Pip’s grilled perch! Before you march through the northern arches, bind my Sapphire Potions to MP (E), drink an Elixir of Might from your Bag, and drive off the beetles and wisps — once you reach Valenhold, you can unlock Herblore, Enchanting, and Crafting to brew and imbue your own!'
        }
      ],
      resourceNodes: [
        {
          id: 'campfire_tutorial_ruins',
          kind: 'campfire',
          tierId: 'campfire',
          name: 'Glade Watch Campfire',
          x: 12,
          y: 16,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        makeTreeNode('tut_ruins_oak_1', 'oak_tree', 4, 4, 'Ruin Glade Oak (Lv.1)'),
        makeTreeNode('tut_ruins_oak_2', 'oak_tree', 29, 4, 'Ruin Glade Oak (Lv.1)')
      ],
      portals: [
        {
          id: 'portal_tut_ruins_to_grove',
          x: 1,
          y: 11,
          label: 'Starfall Grove',
          targetZoneId: TUTORIAL_GROVE_ZONE_ID,
          targetX: 49,
          targetY: 18,
          rect: { minX: 0, maxX: 1.6, minY: 9.1, maxY: 12.9 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_tut_ruins_to_harbor',
          x: 32,
          y: 11,
          label: 'Starfall Harbor',
          targetZoneId: TUTORIAL_HARBOR_ZONE_ID,
          targetX: 2,
          targetY: 13,
          rect: { minX: 32.4, maxX: 34, minY: 9.1, maxY: 12.9 },
          edge: 'east',
          style: 'path'
        }
      ]
    },
    spawns: [
      { templateId: 'tutorial_beetle', x: 9, y: 5 },
      { templateId: 'tutorial_beetle', x: 14, y: 4 },
      { templateId: 'tutorial_beetle', x: 22, y: 5 },
      { templateId: 'tutorial_beetle', x: 26, y: 6 },
      { templateId: 'tutorial_wisp', x: 12, y: 7 },
      { templateId: 'tutorial_wisp', x: 18, y: 5 },
      { templateId: 'tutorial_wisp', x: 24, y: 4 }
    ]
  };
}

function buildTutorialHarbor(): ZoneBlueprint {
  const w = 36;
  const h = 24;
  // Natural coastal cliffs along the landward edge opening into the Sapphire Strait
  const tiles = makeGrid(w, h, 'grass', 'cliff');

  // West road from Starfall Ruin Glade flowing cleanly into Starfall Harbor Town Square
  paintWindingPath(tiles, [
    [0, 13],
    [6, 13]
  ], 2, 'path');
  for (let y = 11; y <= 14; y++) {
    tiles[y][0] = 'path';
  }
  // Open Ocean along the entire east coast, north-east bay & south sea
  paintRect(tiles, 27, 0, 35, 23, 'water');
  paintRect(tiles, 1, 22, 27, 23, 'water');
  paintRect(tiles, 25, 1, 26, 21, 'sand');
  paintRect(tiles, 1, 21, 26, 21, 'sand');

  // Formal Civic Stone Harbor Town Square & Quay extending FLUSH to the seawall & Valenhold Pier!
  // Frames Maren's Provisioner Shop (7..9, 15..16), Harbor Watch Cottage (19..21, 16..17), & Voss's Boathouse (22..24, 8..9)
  paintRect(tiles, 6, 11, 26, 19, 'stone');
  paintRect(tiles, 21, 10, 26, 19, 'stone');
  paintRect(tiles, 22, 8, 24, 9, 'wall');
  paintRect(tiles, 7, 15, 9, 16, 'wall');
  paintRect(tiles, 19, 16, 21, 17, 'wall');

  // North Pinch Cove: natural organic crescent golden beach arena (King Pinch Lv.4 Mini-Boss!)
  paintOrganicEllipse(tiles, 13.5, 5.5, 7.2, 3.2, 'sand');
  // Clean 2-tile coastal road leading straight north off the harbor town square through the quay archway onto Pinch Cove dunes
  paintRect(tiles, 12, 9, 13, 11, 'path');

  // Grand East Harbor Timber Pier (x=27..32, y=14..15); Valenhold Caravel floats broadside in open water north of the pier (y=11..13) with gangplank landing at (30, 14)!
  paintRect(tiles, 27, 14, 32, 15, 'bridge');

  return {
    map: {
      id: TUTORIAL_HARBOR_ZONE_ID,
      name: 'Starfall Harbor',
      subtitle: 'Starfall Isle (4/4) • Harbor Town Square, Maren’s Shop, Pinch Cove & Valenhold Pier',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 2,
      spawnY: 13,
      tiles,
      npcs: [
        {
          id: 'npc_tut_harbormaster',
          name: 'Harbormaster Voss',
          role: 'healer',
          x: 21,
          y: 12,
          sprite: 'npc_pq',
          dialogue:
            'Ahoy, adventurer! Visit Shopkeeper Maren across Harbor Town Square to learn trading, chart Valenhold on your World Map, and topple King Pinch up in Pinch Cove to earn your Passage Charter!'
        },
        {
          id: 'npc_tut_merchant',
          name: 'Shopkeeper Maren',
          role: 'merchant',
          x: 11,
          y: 16,
          sprite: 'npc_merchant',
          dialogue:
            'Welcome to Starfall Harbor Town Square! Bring salvaged loot and spare gear to town shops like mine—sell items for Gold, protect favorites with Lock, and stock up on arrows, runes, or road supplies before sailing!'
        },
        {
          id: 'board_starfall_harbor',
          name: 'Starfall Harbor Task Board',
          role: 'quest_board',
          x: 18,
          y: 12,
          sprite: 'quest_board',
          dialogue:
            'Starfall Harbor Town’s paid notice board — grab a local request, track it live on your HUD Task Tracker, and return right here to collect your XP & Gold!'
        }
      ],
      resourceNodes: [
        {
          id: 'campfire_tutorial_harbor',
          kind: 'campfire',
          tierId: 'campfire',
          name: 'Harbor Watch Campfire',
          x: 16,
          y: 15,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        makeTreeNode('tut_harbor_oak_1', 'oak_tree', 3, 17, 'Coastal Oak (Lv.1)'),
        makeTreeNode('tut_harbor_oak_2', 'oak_tree', 4, 19, 'Coastal Oak (Lv.1)'),
        {
          id: 'fish_tut_harbor_shoal',
          kind: 'fishing_spot',
          tierId: 'perch_spot',
          name: 'Harbor Cove Shoal (Lv.1 • Net)',
          x: 18,
          y: 22,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        }
      ],
      portals: [
        {
          id: 'portal_tut_harbor_to_ruins',
          x: 1,
          y: 13,
          label: 'Starfall Ruin Glade',
          targetZoneId: TUTORIAL_RUINS_ZONE_ID,
          targetX: 31,
          targetY: 11,
          rect: { minX: 0, maxX: 1.6, minY: 11.1, maxY: 14.9 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_tutorial_to_valenhold',
          x: 30,
          y: 14,
          label: 'Mainland Caravel (Mirrorlake Harbor)',
          targetZoneId: 'mirrorlake',
          targetX: MIRRORLAKE_HARBOR_SPAWN.x,
          targetY: MIRRORLAKE_HARBOR_SPAWN.y,
          rect: { minX: 28.9, maxX: 31.8, minY: 13.6, maxY: 15.2 },
          edge: 'east',
          style: 'boat'
        }
      ]
    },
    spawns: [
      { templateId: 'tutorial_crab_boss', x: 14, y: 5 },
      { templateId: 'tutorial_crab', x: 8, y: 4 },
      { templateId: 'tutorial_crab', x: 19, y: 4 }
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
  resourceNodes: ZoneMapData['resourceNodes'] = [],
  exitTarget?: { zoneId: string; label: string }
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
          label: exitTarget?.label ?? 'Exit to Valenhold Haven',
          targetZoneId: exitTarget?.zoneId ?? 'valenhold',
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

function buildMirrorlakeBoathouseInterior(): ZoneBlueprint {
  return makeInteriorRoom(
    'mirrorlake_boathouse',
    "Barnaby's Boathouse",
    'Lakeside Tackle Cabin • Weathered Nets, Spare Rods & Cold Silt Bench',
    16,
    12,
    'path',
    40,
    13,
    (tiles) => {
      // Cedar plank central jetty runner + stone hearth apron + indoor shallow skiff slip along west wall
      paintRect(tiles, 7, 3, 8, 10, 'bridge');
      paintRect(tiles, 6, 3, 9, 4, 'stone');
      paintRect(tiles, 2, 6, 4, 8, 'water');
    },
    [
      {
        id: 'npc_finn_boathouse',
        name: 'Dockhand Finn',
        role: 'skilling_vendor',
        x: 8,
        y: 4,
        sprite: 'npc_angler',
        dialogue:
          "Mind the wet planks! I'm Finn—I mend Barnaby's nets, keep the spare rods waxed, and watch the Mirrorlake shoals."
      }
    ],
    [],
    { zoneId: 'mirrorlake', label: 'Exit to Mirrorlake Harbor' }
  );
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
      // Grand crimson royal runner from south doorway right up to Cedric's marble VIP service counter (y=5 holds solid continuous teller counters!)
      paintRect(tiles, 7, 6, 8, 10, 'bridge');
    },
    [
      {
        id: 'npc_banker',
        name: 'Vaultkeeper Cedric',
        role: 'banker',
        x: 7.5,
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
    "Orin's Grand Smithy & Foundry",
    'Indoor Master Foundry • Roaring Furnace, Bellows, Grindstone, Horned Anvil & Gear Enhancing',
    20,
    14,
    'stone',
    14,
    7,
    (tiles) => {
      // Bright cobbled smithy floor with warm brick hearth hearthstone & ember channels (no pitch-black crypt tiles!)
      paintRect(tiles, 7, 2, 16, 8, 'stone');
      paintRect(tiles, 10, 2, 14, 3, 'floor_crypt');
      // Warm timber consultation & enhancement deck beside Orin the Forgemaster
      paintRect(tiles, 3, 3, 6, 7, 'path');
      // Timber carpet runner from entrance doorway up into the Foundry Hall
      paintRect(tiles, 9, 8, 10, 12, 'bridge');
      // Recessed glowing molten ember channels flanking the north forge wall
      tiles[2][3] = 'lava_crack';
      tiles[2][9] = 'lava_crack';
      tiles[2][15] = 'lava_crack';
      tiles[2][17] = 'lava_crack';
    },
    [
      {
        id: 'npc_blacksmith',
        name: 'Orin the Forgemaster',
        role: 'blacksmith',
        x: 5,
        y: 5,
        sprite: 'npc_blacksmith',
        dialogue:
          'Welcome to my Grand Smithy & Master Foundry! Smelt ores, forge blades & plate armor across my full workshop floor, or speak with me to enhance gear up to +10.'
      }
    ],
    [
      {
        id: 'anvil_valenhold_forge',
        kind: 'anvil',
        tierId: 'foundry_t3',
        name: "Orin's Master Foundry",
        x: 12,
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
      },
      {
        id: 'npc_vesper_cartographer',
        name: 'Vesper, the Pale Cartographer',
        role: 'explorer',
        x: 4,
        y: 8,
        sprite: 'npc_librarian',
        dialogue:
          'Ah—another traveler fresh from the Mirrorlake crossing? Fascinating old charts in these stacks… especially the First Guild maps of the Heartland bells and the old Briarwood chapel.'
      }
    ]
  );
}

function buildValenholdHallInterior(): ZoneBlueprint {
  return makeInteriorRoom(
    'valenhold_hall',
    "Valenhold Adventurers' Hall & Tavern Kitchen",
    'Indoor Grand Tavern Kitchen (Tier 3) • Multi-Station Culinary Wing & Banquet Hall',
    16,
    12,
    'path',
    21,
    6,
    (tiles) => {
      // Expansive indoor tiled kitchen wing across north half (x=3..12, y=2..5) + plush tavern runner below
      paintRect(tiles, 3, 2, 12, 5, 'stone');
      paintRect(tiles, 6, 6, 9, 9, 'bridge');
    },
    [
      {
        id: 'npc_tavern_chef_garrick',
        name: 'Chef Aldric',
        role: 'cook',
        x: 10,
        y: 3,
        sprite: 'npc_cook',
        dialogue:
          'Pull up a skillet! Our Tier 3 Grand Tavern Kitchen burns far less fish than a trail campfire—and smell that spiced stew simmering!'
      }
    ],
    [
      {
        id: 'kitchen_valenhold_tavern',
        kind: 'campfire',
        tierId: 'kitchen_t3',
        name: 'Grand Tavern Kitchen (Tier 3)',
        x: 7,
        y: 3,
        reqLevel: 1,
        hp: 1,
        maxHp: 1,
        depletedUntil: 0,
        respawnMs: 0
      }
    ]
  );
}

function buildValenholdSanctuaryInterior(): ZoneBlueprint {
  return makeInteriorRoom(
    'valenhold_sanctuary',
    'Sanctuary Apothecary',
    'Herblore & Healing Hall • East Alchemy Cauldron, Restoration Basin & West Mortar',
    16,
    12,
    'stone',
    29,
    7,
    (tiles) => {
      // Unobstructed central entrance walkway straight to the Restoration Basin & Herbalist Maren
      paintRect(tiles, 7, 5, 8, 10, 'bridge');
      tiles[4][7] = 'fountain';
      tiles[4][8] = 'fountain';
      // Dedicated East Alchemy Alcove tucked neatly off the main walkway
      paintRect(tiles, 10, 5, 14, 8, 'path');
    },
    [
      {
        id: 'npc_herbalist_maren',
        name: 'Herbalist Maren',
        role: 'apothecary',
        x: 8,
        y: 3,
        sprite: 'npc_healer',
        dialogue:
          'Peace to you, traveler. Use our indoor Alchemy Cauldron in the east alcove to brew potions & elixirs, and mind the west mortar where we press consecrated Sunleaf Oil.'
      }
    ],
    [
      {
        id: 'cauldron_valenhold',
        kind: 'cauldron',
        tierId: 'cauldron',
        name: 'Sanctuary Alchemy Cauldron',
        x: 12,
        y: 6,
        reqLevel: 1,
        hp: 1,
        maxHp: 1,
        depletedUntil: 0,
        respawnMs: 0
      }
    ]
  );
}

function buildValenholdShopInterior(): ZoneBlueprint {
  return makeInteriorRoom(
    'valenhold_shop',
    "Bram's Provisioner Store",
    'General Store & Crafting Workshop • Supplies Counter & East Jeweler Bench',
    16,
    12,
    'path',
    28,
    22,
    (tiles) => {
      // Woven forest-green merchant welcome runner from doorway straight up to Clerk Pippa's counter
      paintRect(tiles, 7, 5, 8, 10, 'bridge');
      // Stone artisan floor framing the dedicated East Jeweler & Crafting Nook
      paintRect(tiles, 11, 6, 14, 9, 'stone');
    },
    [
      {
        id: 'npc_shop_pippa',
        name: 'Clerk Pippa',
        role: 'merchant',
        x: 7,
        y: 3,
        sprite: 'npc_merchant',
        dialogue:
          "Welcome inside Bram's Provisioner Store! Browse our counter for potions, scrolls, capes & supplies, or use the Jeweler Bench in the east corner for Crafting."
      }
    ],
    [
      {
        id: 'crafting_bench_valenhold_shop',
        kind: 'crafting_bench',
        tierId: 'crafting_bench',
        name: "Provisioner's Jeweler Bench",
        x: 12,
        y: 7,
        reqLevel: 1,
        hp: 1,
        maxHp: 1,
        depletedUntil: 0,
        respawnMs: 0
      }
    ]
  );
}

function buildValenholdBakeryInterior(): ZoneBlueprint {
  return makeInteriorRoom(
    'valenhold_bakery',
    "Hilda's Hearth & Bakery",
    'East Gate Bakery • Brick Hearth Ovens, Flour Tables & Fresh Loaves',
    16,
    12,
    'path',
    38,
    14,
    (tiles) => {
      // Warm flagstone hearth apron across north oven wing + cozy runner to Baker Hilda
      paintRect(tiles, 2, 2, 13, 5, 'stone');
      paintRect(tiles, 7, 5, 8, 10, 'bridge');
    },
    [
      {
        id: 'npc_baker_hilda',
        name: 'Baker Hilda',
        role: 'cook',
        x: 8,
        y: 4,
        sprite: 'npc_cook',
        dialogue:
          "Mind the flour dust! My brick ovens bake Valenhold's finest sourdough loaves—when mischievous goblins aren't meddling with my grain ledgers!"
      }
    ],
    [
      {
        id: 'kitchen_valenhold_bakery',
        kind: 'campfire',
        tierId: 'campfire_t2',
        name: "Hilda's Hearth Oven (Tier 2)",
        x: 5,
        y: 3,
        reqLevel: 1,
        hp: 1,
        maxHp: 1,
        depletedUntil: 0,
        respawnMs: 0
      }
    ]
  );
}

function buildMeadowsOldMillInterior(): ZoneBlueprint {
  return makeInteriorRoom(
    'meadows_old_mill',
    'The Old Millhouse',
    'West Meadows Granary • Millstone Wheel, Flour Sacks & Creaky Boards',
    15,
    11,
    'path',
    31,
    26,
    (tiles) => {
      // Flagstone millwheel plinth in north center + worn timber runner to doorway
      paintRect(tiles, 5, 2, 9, 5, 'stone');
      paintRect(tiles, 6, 6, 7, 9, 'bridge');
    },
    [],
    [],
    { zoneId: 'meadows', label: 'Exit to West Meadows & Old Mill' }
  );
}

function buildBriarwoodChapelInterior(): ZoneBlueprint {
  const base = makeInteriorRoom(
    'briarwood_chapel',
    'Briarwood Ruined Chapel',
    'Haunted Woodland Sanctum • Ancient Ward Brazier & Lord Malrik’s Altar',
    15,
    12,
    'floor_crypt',
    33,
    15,
    (tiles) => {
      // Moss-cracked flagstone nave aisle leading north to Lord Malrik's altar dais
      paintRect(tiles, 6, 2, 8, 10, 'stone');
      paintRect(tiles, 5, 2, 9, 3, 'stone');
    },
    [],
    [],
    { zoneId: 'briarwood_chapel_grounds', label: 'Exit to Briarwood Chapel & Hollow' }
  );
  return {
    map: {
      ...base.map,
      isSafeZone: false
    },
    spawns: [
      { templateId: 'briar_wraith_boss', x: 7, y: 4 }
    ]
  };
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
    'Arcane Sanctum • East Enchanting Altar & Archmage Selene’s Study',
    16,
    12,
    'floor_sanctum',
    38,
    6,
    (tiles) => {
      // Starlit stone dais & open central arcane aisle leading straight up to Archmage Selene
      paintRect(tiles, 6, 3, 9, 6, 'stone');
      paintRect(tiles, 7, 7, 8, 10, 'bridge');
      // Dedicated East Enchanting Dais tucked cleanly off the main entrance walkway
      paintRect(tiles, 11, 5, 14, 8, 'stone');
    },
    [
      {
        id: 'npc_instructor_wizard',
        name: 'Archmage Selene (Wizard Master)',
        role: 'job_instructor',
        x: 8,
        y: 4,
        sprite: 'npc_instructor_wizard',
        dialogue:
          'Welcome to my Arcane Tower! Use the Arcane Enchanting Altar on our east dais to attune wards & imbues, or speak with me for Wizard job mastery!'
      }
    ],
    [
      {
        id: 'altar_valenhold',
        kind: 'rune_altar',
        tierId: 'rune_altar',
        name: 'Arcane Enchanting Altar',
        x: 12,
        y: 6,
        reqLevel: 1,
        hp: 1,
        maxHp: 1,
        depletedUntil: 0,
        respawnMs: 0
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
    'Watchtower Range & Bowyer Workshop • Huntmaster Cael & West Fletching Bench',
    16,
    12,
    'path',
    39,
    28,
    (tiles) => {
      // Stone archery firing line & wide open timber runner straight up to Huntmaster Cael
      paintRect(tiles, 3, 2, 12, 4, 'stone');
      paintRect(tiles, 7, 5, 8, 10, 'bridge');
      // Subtle stone inlay beneath the dedicated West Bowyer Alcove
      paintRect(tiles, 2, 6, 5, 8, 'stone');
    },
    [
      {
        id: 'npc_instructor_ranger',
        name: 'Huntmaster Cael (Bowman Master)',
        role: 'job_instructor',
        x: 8,
        y: 4,
        sprite: 'npc_instructor_ranger',
        dialogue:
          'Welcome to the Archery Tower! Fletch bows & arrows over at the west bowyer bench, trade your slingshot for true ashwood at Level 10 Bowman, and claim Marksman or Shadow Warden at Level 30!'
      }
    ],
    [
      {
        id: 'fletching_bench_archery_tower',
        kind: 'fletching_bench',
        tierId: 'fletching_bench',
        name: 'Master Fletching Workbench',
        x: 3,
        y: 7,
        reqLevel: 1,
        hp: 1,
        maxHp: 1,
        depletedUntil: 0,
        respawnMs: 0
      }
    ]
  );
}

function makeMicroLairRoom(opts: {
  id: string;
  name: string;
  subtitle: string;
  w: number;
  h: number;
  floorTile: TileType;
  exitFloorTile?: TileType;
  parentZoneId: string;
  parentLabel: string;
  exitX: number;
  exitY: number;
  customize?: (tiles: TileType[][]) => void;
  resourceNodes?: ZoneMapData['resourceNodes'];
  spawns: MonsterSpawnPoint[];
}): ZoneBlueprint {
  const { id, name, subtitle, w, h, floorTile, parentZoneId, parentLabel, exitX, exitY, customize, spawns } = opts;
  const exitTile = opts.exitFloorTile ?? 'path';
  const tiles = makeGrid(w, h, floorTile, 'wall');
  const doorLeft = Math.floor(w / 2) - 1;
  const doorRight = doorLeft + 1;
  // Open south exit mouth + entry approach
  tiles[h - 1][doorLeft] = exitTile;
  tiles[h - 1][doorRight] = exitTile;
  paintRect(tiles, doorLeft, h - 4, doorRight, h - 2, exitTile);
  customize?.(tiles);
  return {
    map: {
      id,
      name,
      subtitle,
      width: w,
      height: h,
      isSafeZone: false,
      isInterior: true,
      spawnX: doorLeft,
      spawnY: h - 4,
      tiles,
      npcs: [],
      resourceNodes: opts.resourceNodes ?? [],
      portals: [
        {
          id: `portal_exit_${id}`,
          x: doorLeft,
          y: h - 2,
          label: `Exit to ${parentLabel}`,
          targetZoneId: parentZoneId,
          targetX: exitX,
          targetY: exitY,
          rect: { minX: doorLeft - 0.1, maxX: doorRight + 1.1, minY: h - 0.9, maxY: h },
          edge: 'south',
          style: 'lair'
        }
      ]
    },
    spawns
  };
}

function buildLairSlimeCrack(): ZoneBlueprint {
  return makeMicroLairRoom({
    id: 'lair_slime_crack',
    name: 'Slime Crack',
    subtitle: 'Hidden Cave Pocket • Lv. 2–5 Emerald & Crystal Slimes',
    w: 22,
    h: 16,
    floorTile: 'stone',
    exitFloorTile: 'path',
    parentZoneId: 'meadows',
    parentLabel: 'West Meadows & Old Mill',
    exitX: 24.5,
    exitY: 34.5,
    customize: (tiles) => {
      // Damp earthen ring winding between shimmering emerald seep pools
      paintRect(tiles, 5, 5, 16, 11, 'path');
      paintRect(tiles, 8, 6, 13, 9, 'stone');
      paintRect(tiles, 2, 2, 4, 4, 'water');
      paintRect(tiles, 17, 2, 19, 4, 'water');
      // Stalagmite cave outcrops
      tiles[7][6] = 'wall';
      tiles[7][15] = 'wall';
    },
    resourceNodes: [
      {
        id: 'herb_slime_crack_sunleaf',
        kind: 'herb_patch',
        tierId: 'sunleaf_patch',
        name: 'Slime-Dew Sunleaf (Lv.1)',
        x: 16,
        y: 11,
        reqLevel: 1,
        hp: 1,
        maxHp: 1,
        depletedUntil: 0,
        respawnMs: 16_000
      }
    ],
    spawns: [
      { templateId: 'emerald_slime', x: 5, y: 9 },
      { templateId: 'emerald_slime', x: 16, y: 8 },
      { templateId: 'emerald_slime', x: 7, y: 5 },
      { templateId: 'emerald_slime', x: 14, y: 5 },
      { templateId: 'emerald_slime', x: 11, y: 8 },
      { templateId: 'crystal_slime', x: 11, y: 3 }
    ]
  });
}

function buildLairMillCellar(): ZoneBlueprint {
  return makeMicroLairRoom({
    id: 'lair_mill_cellar',
    name: 'Old Mill Cellar',
    subtitle: 'Underground Granary Vault • Lv. 3–5 Cellar Gnawers',
    w: 20,
    h: 15,
    floorTile: 'path',
    exitFloorTile: 'stone',
    parentZoneId: 'meadows',
    parentLabel: 'West Meadows & Old Mill',
    exitX: 38.5,
    exitY: 20.5,
    customize: (tiles) => {
      // Flagstone grain aisle & timber cellar supports
      paintRect(tiles, 7, 3, 12, 11, 'stone');
      tiles[5][5] = 'wall';
      tiles[5][14] = 'wall';
      tiles[10][5] = 'wall';
      tiles[10][14] = 'wall';
    },
    resourceNodes: [
      {
        id: 'herb_mill_cellar_sunleaf',
        kind: 'herb_patch',
        tierId: 'sunleaf_patch',
        name: 'Cellar Sprout Patch (Lv.1)',
        x: 3,
        y: 11,
        reqLevel: 1,
        hp: 1,
        maxHp: 1,
        depletedUntil: 0,
        respawnMs: 16_000
      }
    ],
    spawns: [
      { templateId: 'cellar_gnawer', x: 4, y: 7 },
      { templateId: 'cellar_gnawer', x: 15, y: 7 },
      { templateId: 'cellar_gnawer', x: 7, y: 4 },
      { templateId: 'cellar_gnawer', x: 12, y: 4 },
      { templateId: 'cellar_gnawer', x: 9, y: 6 },
      { templateId: 'cellar_gnawer', x: 15, y: 11 }
    ]
  });
}

function buildLairWhisperHollow(): ZoneBlueprint {
  return makeMicroLairRoom({
    id: 'lair_whisper_hollow',
    name: 'Mossy Tree Hollow',
    subtitle: 'Heartwood Root Den • Lv. 4–6 Timber Beetles',
    w: 20,
    h: 15,
    floorTile: 'grass',
    exitFloorTile: 'path',
    parentZoneId: 'whisperwood',
    parentLabel: 'Whisperwood Edge',
    exitX: 54.5,
    exitY: 11.5,
    customize: (tiles) => {
      // Cozy mossy sap clearing + glistening spring alcove
      paintRect(tiles, 5, 4, 14, 10, 'path');
      paintRect(tiles, 15, 2, 17, 4, 'water');
      tiles[4][6] = 'wall';
      tiles[10][14] = 'wall';
    },
    resourceNodes: [
      {
        id: 'herb_whisper_hollow_moonpetal',
        kind: 'herb_patch',
        tierId: 'moonpetal_patch',
        name: 'Hollow Moonpetal (Lv.3)',
        x: 4,
        y: 4,
        reqLevel: 3,
        hp: 1,
        maxHp: 1,
        depletedUntil: 0,
        respawnMs: 18_000
      }
    ],
    spawns: [
      { templateId: 'timber_beetle', x: 6, y: 8 },
      { templateId: 'timber_beetle', x: 13, y: 8 },
      { templateId: 'timber_beetle', x: 10, y: 5 },
      { templateId: 'timber_beetle', x: 7, y: 3 },
      { templateId: 'timber_beetle', x: 13, y: 4 }
    ]
  });
}

function buildLairProspectorShaft(): ZoneBlueprint {
  return makeMicroLairRoom({
    id: 'lair_prospector_shaft',
    name: 'Collapsed Mine Pocket',
    subtitle: 'Forgotten Quarry Drift • Lv. 8–11 Quarry Bats & Moss Golem',
    w: 22,
    h: 16,
    floorTile: 'floor_crypt',
    exitFloorTile: 'stone',
    parentZoneId: 'ironpeak',
    parentLabel: 'Ironpeak Foothills',
    exitX: 46,
    exitY: 13,
    customize: (tiles) => {
      // Old minecart haulway + subterranean heat vents & brace pillars
      paintRect(tiles, 8, 3, 13, 13, 'stone');
      paintRect(tiles, 4, 7, 17, 9, 'stone');
      tiles[5][6] = 'wall';
      tiles[5][15] = 'wall';
      tiles[11][6] = 'wall';
      tiles[11][15] = 'wall';
      tiles[3][3] = 'lava_crack';
      tiles[3][18] = 'lava_crack';
    },
    resourceNodes: [
      {
        id: 'ore_prospector_shaft_copper',
        kind: 'ore_vein',
        tierId: 'copper_vein',
        name: 'Drift Copper Vein (Lv.1)',
        x: 4,
        y: 9,
        reqLevel: 1,
        hp: 3,
        maxHp: 3,
        depletedUntil: 0,
        respawnMs: 16_000
      },
      {
        id: 'ore_prospector_shaft_iron',
        kind: 'ore_vein',
        tierId: 'iron_vein',
        name: "Prospector's Iron Seam (Lv.3)",
        x: 17,
        y: 4,
        reqLevel: 3,
        hp: 4,
        maxHp: 4,
        depletedUntil: 0,
        respawnMs: 20_000
      }
    ],
    spawns: [
      { templateId: 'quarry_bat', x: 5, y: 7 },
      { templateId: 'quarry_bat', x: 16, y: 7 },
      { templateId: 'quarry_bat', x: 8, y: 4 },
      { templateId: 'quarry_bat', x: 14, y: 4 },
      { templateId: 'quarry_bat', x: 11, y: 9 },
      { templateId: 'moss_golem', x: 11, y: 3 }
    ]
  });
}

function buildLairGoblinHut(): ZoneBlueprint {
  return makeMicroLairRoom({
    id: 'lair_goblin_hut',
    name: 'Goblin Raider Hut',
    subtitle: 'Smoky Bandit Hideout • Lv. 8–11 Goblin Looters',
    w: 20,
    h: 16,
    floorTile: 'path',
    exitFloorTile: 'path',
    parentZoneId: 'sunbrook_crossing',
    parentLabel: 'Sunbrook Village & Crossing',
    exitX: 59,
    exitY: 18,
    customize: (tiles) => {
      // Cobblestone hearth circle & rough raider posts
      paintRect(tiles, 7, 5, 12, 9, 'stone');
      tiles[4][4] = 'wall';
      tiles[4][15] = 'wall';
      tiles[11][4] = 'wall';
      tiles[11][15] = 'wall';
    },
    resourceNodes: [
      {
        id: 'campfire_goblin_hut',
        kind: 'campfire',
        tierId: 'campfire',
        name: 'Raider Roast Pit',
        x: 9,
        y: 7,
        reqLevel: 1,
        hp: 1,
        maxHp: 1,
        depletedUntil: 0,
        respawnMs: 0
      },
      {
        id: 'ore_goblin_hut_iron',
        kind: 'ore_vein',
        tierId: 'iron_vein',
        name: 'Stolen Ore Pile (Lv.3)',
        x: 16,
        y: 4,
        reqLevel: 3,
        hp: 4,
        maxHp: 4,
        depletedUntil: 0,
        respawnMs: 22_000
      }
    ],
    spawns: [
      { templateId: 'goblin_looter', x: 5, y: 7 },
      { templateId: 'goblin_looter', x: 14, y: 7 },
      { templateId: 'goblin_looter', x: 7, y: 4 },
      { templateId: 'goblin_looter', x: 12, y: 4 },
      { templateId: 'goblin_looter', x: 6, y: 11 },
      { templateId: 'goblin_looter', x: 14, y: 11 }
    ]
  });
}

function buildLairSpiderHollow(): ZoneBlueprint {
  return makeMicroLairRoom({
    id: 'lair_spider_hollow',
    name: 'Spider Hollow',
    subtitle: 'Web-Draped Silk Cavern • Lv. 11–15 Briar Spiders & Broodspinner',
    w: 24,
    h: 18,
    floorTile: 'floor_crypt',
    exitFloorTile: 'path',
    parentZoneId: 'briarwood_chapel_grounds',
    parentLabel: 'Briarwood Chapel & Hollow',
    exitX: 49,
    exitY: 17,
    customize: (tiles) => {
      // Winding earthen web tunnels into the central brood chamber
      paintRect(tiles, 4, 4, 19, 13, 'path');
      paintRect(tiles, 7, 5, 16, 10, 'floor_crypt');
      tiles[6][6] = 'wall';
      tiles[6][17] = 'wall';
      tiles[12][6] = 'wall';
      tiles[12][17] = 'wall';
    },
    resourceNodes: [
      {
        id: 'herb_spider_hollow_moonpetal',
        kind: 'herb_patch',
        tierId: 'moonpetal_patch',
        name: 'Web-Draped Moonpetal (Lv.3)',
        x: 19,
        y: 12,
        reqLevel: 3,
        hp: 1,
        maxHp: 1,
        depletedUntil: 0,
        respawnMs: 18_000
      }
    ],
    spawns: [
      { templateId: 'briar_spider', x: 6, y: 9 },
      { templateId: 'briar_spider', x: 17, y: 9 },
      { templateId: 'briar_spider', x: 8, y: 5 },
      { templateId: 'briar_spider', x: 15, y: 5 },
      { templateId: 'briar_spider', x: 12, y: 10 },
      { templateId: 'broodspinner', x: 12, y: 3 }
    ]
  });
}

function buildLairBlightBurrow(): ZoneBlueprint {
  return makeMicroLairRoom({
    id: 'lair_blight_burrow',
    name: 'Blighted Root Cavern',
    subtitle: 'Twilight Fungal Sanctum • Lv. 15–18 Moss Trolls & Spore Wardens',
    w: 22,
    h: 16,
    floorTile: 'floor_sanctum',
    exitFloorTile: 'stone',
    parentZoneId: 'blightwood_glade',
    parentLabel: 'Blightwood Heart',
    exitX: 58,
    exitY: 15,
    customize: (tiles) => {
      // Glowing mossy underground seepage & ancient root pillars
      paintRect(tiles, 6, 4, 15, 11, 'stone');
      paintRect(tiles, 2, 2, 4, 4, 'water');
      paintRect(tiles, 17, 2, 19, 4, 'water');
      tiles[6][6] = 'wall';
      tiles[6][15] = 'wall';
      tiles[11][15] = 'wall';
    },
    resourceNodes: [
      {
        id: 'herb_blight_burrow_emberroot',
        kind: 'herb_patch',
        tierId: 'emberroot_patch',
        name: 'Cavern Emberroot (Lv.5)',
        x: 4,
        y: 11,
        reqLevel: 5,
        hp: 1,
        maxHp: 1,
        depletedUntil: 0,
        respawnMs: 20_000
      }
    ],
    spawns: [
      { templateId: 'moss_troll', x: 6, y: 8 },
      { templateId: 'moss_troll', x: 15, y: 8 },
      { templateId: 'moss_troll', x: 11, y: 9 },
      { templateId: 'spore_warden', x: 8, y: 4 },
      { templateId: 'spore_warden', x: 14, y: 4 },
      { templateId: 'spore_warden', x: 11, y: 3 }
    ]
  });
}

function buildFrontierOutpostBarracksInterior(): ZoneBlueprint {
  return makeInteriorRoom(
    'frontier_outpost_barracks',
    'Bastion Command Hall & Vault',
    'Frontier Garrison Vault & War Room • Speak with Vaultkeeper Holt or Marshal Vance',
    18,
    14,
    'stone',
    8,
    8,
    (tiles) => {
      paintRect(tiles, 8, 6, 9, 12, 'bridge');
      paintRect(tiles, 3, 2, 14, 5, 'floor_sanctum');
    },
    [
      {
        id: 'npc_frontier_banker',
        name: 'Vaultkeeper Holt',
        role: 'banker',
        x: 6,
        y: 4,
        sprite: 'npc_banker',
        dialogue:
          'Frontier Bastion’s iron vault links straight to Valenhold’s Royal Ledger! Store your loot, ores, and Boss Cores safely before pushing into the Barrows or Fortress.'
      },
      {
        id: 'npc_marshal_vance',
        name: 'Marshal Vance',
        role: 'explorer',
        x: 11,
        y: 4,
        sprite: 'npc_instructor_knight',
        dialogue:
          'Hold the line, hero! I command Frontier Bastion’s garrison against Warlord Krag’s Ironfang host and the undead waking in Bonechill Barrows.'
      }
    ],
    [],
    { zoneId: 'frontier_outpost', label: 'Exit to Frontier Bastion' }
  );
}

function buildFrontierOutpostSmithyInterior(): ZoneBlueprint {
  return makeInteriorRoom(
    'frontier_outpost_smithy',
    'Ironfang Field Foundry',
    'Era 2 Master Foundry (Tier 3) • Mithril Smelting, Boss-Core Masterworks & Gear Enhancing',
    18,
    14,
    'stone',
    17,
    8,
    (tiles) => {
      paintRect(tiles, 8, 8, 9, 12, 'bridge');
      paintRect(tiles, 3, 3, 6, 7, 'path');
      tiles[2][3] = 'lava_crack';
      tiles[2][14] = 'lava_crack';
    },
    [
      {
        id: 'npc_frontier_smith',
        name: 'Forgemaster Kora',
        role: 'blacksmith',
        x: 5,
        y: 5,
        sprite: 'npc_blacksmith',
        dialogue:
          'Sparks flying and steel singing! My Field Foundry runs as hot as Orin’s in Valenhold—smelt Mithril, forge Warlord Masterworks, or temper your gear up to +10 right here!'
      }
    ],
    [
      {
        id: 'anvil_frontier_foundry',
        kind: 'anvil',
        tierId: 'foundry_t3',
        name: "Kora's Field Foundry (Tier 3)",
        x: 11,
        y: 4,
        reqLevel: 1,
        hp: 1,
        maxHp: 1,
        depletedUntil: 0,
        respawnMs: 0
      }
    ],
    { zoneId: 'frontier_outpost', label: 'Exit to Frontier Bastion' }
  );
}

function buildFrontierOutpostTavernInterior(): ZoneBlueprint {
  return makeInteriorRoom(
    'frontier_outpost_tavern',
    'The Iron Mug Mess Hall',
    'Frontier Provisioner & Garrison Kitchen (Tier 2) • Potions, Supplies & Hot Rations',
    18,
    14,
    'path',
    26,
    8,
    (tiles) => {
      paintRect(tiles, 8, 7, 9, 12, 'bridge');
      paintRect(tiles, 3, 3, 14, 6, 'stone');
    },
    [
      {
        id: 'npc_frontier_merchant',
        name: 'Quartermaster Bren',
        role: 'merchant',
        x: 5,
        y: 5,
        sprite: 'npc_merchant',
        dialogue:
          'Pull up a stool! I stock healing potions, cleanse draughts, arrows, and frontier gear—and you can cook fresh rations over our Brick Kitchen range beside me.'
      }
    ],
    [
      {
        id: 'campfire_frontier_kitchen',
        kind: 'campfire',
        tierId: 'kitchen_t2',
        name: 'Iron Mug Mess Kitchen (Tier 2)',
        x: 12,
        y: 5,
        reqLevel: 1,
        hp: 1,
        maxHp: 1,
        depletedUntil: 0,
        respawnMs: 0
      }
    ],
    { zoneId: 'frontier_outpost', label: 'Exit to Frontier Bastion' }
  );
}

function buildLairGoblinWarTunnel(): ZoneBlueprint {
  return makeMicroLairRoom({
    id: 'lair_goblin_war_tunnel',
    name: 'Goblin War-Tunnel',
    subtitle: 'Smoky Sapper Burrow • Lv. 24–28 Ironfang Bruisers, Sappers & Hex-Shamans',
    w: 22,
    h: 16,
    floorTile: 'path',
    exitFloorTile: 'path',
    parentZoneId: 'goblin_outpost',
    parentLabel: 'Goblin Outpost',
    exitX: 18,
    exitY: 17,
    customize: (tiles) => {
      paintRect(tiles, 6, 4, 15, 11, 'stone');
      tiles[5][5] = 'wall';
      tiles[5][16] = 'wall';
      tiles[10][5] = 'wall';
      tiles[10][16] = 'wall';
    },
    resourceNodes: [
      {
        id: 'campfire_goblin_war_tunnel',
        kind: 'campfire',
        tierId: 'campfire',
        name: 'Sapper Powder Brazier',
        x: 11,
        y: 7,
        reqLevel: 1,
        hp: 1,
        maxHp: 1,
        depletedUntil: 0,
        respawnMs: 0
      },
      {
        id: 'ore_goblin_war_tunnel_iron',
        kind: 'ore_vein',
        tierId: 'iron_vein',
        name: 'Tunnel Iron Seam (Lv.12)',
        x: 4,
        y: 3,
        reqLevel: 12,
        hp: 4,
        maxHp: 4,
        depletedUntil: 0,
        respawnMs: 18_000
      }
    ],
    spawns: [
      { templateId: 'goblin_bruiser', x: 7, y: 9 },
      { templateId: 'goblin_bruiser', x: 14, y: 9 },
      { templateId: 'ironfang_sapper', x: 7, y: 5 },
      { templateId: 'ironfang_sapper', x: 14, y: 5 },
      { templateId: 'goblin_shaman', x: 11, y: 4 },
      { templateId: 'goblin_shaman', x: 11, y: 10 }
    ]
  });
}

function buildLairIronfangMine(): ZoneBlueprint {
  return makeMicroLairRoom({
    id: 'lair_ironfang_mine',
    name: 'Collapsed Ironfang Drift',
    subtitle: 'Reinforced Raider Mine • Lv. 27–32 Sappers, Siegebreakers & Deep-Drift Broodlings',
    w: 22,
    h: 16,
    floorTile: 'floor_crypt',
    exitFloorTile: 'stone',
    parentZoneId: 'ironfang_timberlands',
    parentLabel: 'Ironfang Timberlands',
    exitX: 33,
    exitY: 8,
    customize: (tiles) => {
      paintRect(tiles, 8, 3, 13, 13, 'stone');
      paintRect(tiles, 4, 6, 17, 9, 'stone');
      tiles[5][6] = 'wall';
      tiles[5][15] = 'wall';
      tiles[11][6] = 'wall';
      tiles[11][15] = 'wall';
    },
    resourceNodes: [
      {
        id: 'ore_ironfang_mine_iron',
        kind: 'ore_vein',
        tierId: 'iron_vein',
        name: 'Raider Drift Iron (Lv.12)',
        x: 4,
        y: 4,
        reqLevel: 12,
        hp: 4,
        maxHp: 4,
        depletedUntil: 0,
        respawnMs: 18_000
      },
      {
        id: 'ore_ironfang_mine_mithril',
        kind: 'ore_vein',
        tierId: 'mithril_vein',
        name: 'Deep Drift Mithril (Lv.30)',
        x: 17,
        y: 4,
        reqLevel: 30,
        hp: 5,
        maxHp: 5,
        depletedUntil: 0,
        respawnMs: 24_000
      }
    ],
    spawns: [
      { templateId: 'ironfang_sapper', x: 6, y: 8 },
      { templateId: 'ironfang_sapper', x: 15, y: 8 },
      { templateId: 'ironfang_siegebreaker', x: 11, y: 8 },
      { templateId: 'mine_crawler_hulk', x: 8, y: 4 },
      { templateId: 'mine_crawler_hulk', x: 14, y: 4 },
      { templateId: 'mine_crawler_hulk', x: 11, y: 3 }
    ]
  });
}

function buildLairBoneReliquary(): ZoneBlueprint {
  return makeMicroLairRoom({
    id: 'lair_bone_reliquary',
    name: 'Sealed Bone Reliquary',
    subtitle: 'Subterranean Ossuary Sanctum • Lv. 35–40 Wraiths, Necromancers & Ossuary Reavers',
    w: 22,
    h: 16,
    floorTile: 'floor_crypt',
    exitFloorTile: 'stone',
    parentZoneId: 'sunken_catacombs',
    parentLabel: 'Sunken Catacombs',
    exitX: 14,
    exitY: 4,
    customize: (tiles) => {
      paintRect(tiles, 6, 4, 15, 11, 'floor_sanctum');
      paintRect(tiles, 9, 3, 12, 13, 'stone');
      tiles[5][6] = 'wall';
      tiles[5][15] = 'wall';
      tiles[10][6] = 'wall';
      tiles[10][15] = 'wall';
    },
    resourceNodes: [
      {
        id: 'essence_bone_reliquary',
        kind: 'rune_essence_rock',
        tierId: 'rune_essence_rock',
        name: 'Reliquary Rune Obelisk (Lv.1)',
        x: 4,
        y: 4,
        reqLevel: 1,
        hp: 1,
        maxHp: 1,
        depletedUntil: 0,
        respawnMs: 14_000
      },
      {
        id: 'herb_bone_reliquary_emberroot',
        kind: 'herb_patch',
        tierId: 'emberroot_patch',
        name: 'Reliquary Emberroot (Lv.25)',
        x: 17,
        y: 11,
        reqLevel: 25,
        hp: 1,
        maxHp: 1,
        depletedUntil: 0,
        respawnMs: 20_000
      }
    ],
    spawns: [
      { templateId: 'crypt_wraith', x: 6, y: 8 },
      { templateId: 'crypt_wraith', x: 15, y: 8 },
      { templateId: 'bone_necromancer', x: 8, y: 4 },
      { templateId: 'bone_necromancer', x: 14, y: 4 },
      { templateId: 'ossuary_reaver', x: 11, y: 6 },
      { templateId: 'ossuary_reaver', x: 11, y: 3 }
    ]
  });
}

function buildVanguardCommandHallInterior(): ZoneBlueprint {
  return makeInteriorRoom(
    'vanguard_command_hall',
    'Ashwatch Command Hall & Vault',
    'Era 3 Vanguard Vault & Archive • Speak with Quartermaster Orlov or Archivist Selina',
    18,
    14,
    'stone',
    8,
    8,
    (tiles) => {
      paintRect(tiles, 8, 6, 9, 12, 'bridge');
      paintRect(tiles, 3, 2, 14, 5, 'floor_sanctum');
    },
    [
      {
        id: 'npc_vanguard_banker',
        name: 'Quartermaster Orlov',
        role: 'banker',
        x: 6,
        y: 4,
        sprite: 'npc_banker',
        dialogue:
          'Ashwatch’s reinforced obsidian vault synchronizes straight with Valenhold’s Royal Bank! Stash your Raid Cores, Starlight Ore, and Mithril safely before stepping into the trenches.'
      },
      {
        id: 'npc_vanguard_archivist',
        name: 'Archivist Selina',
        role: 'librarian',
        x: 11,
        y: 4,
        sprite: 'npc_librarian',
        dialogue:
          'These charred tablets come from the First Foundry itself. Consult the Bestiary or ask me about the Third Starloom Anchor hidden beneath Ashen Citadel.'
      }
    ],
    [],
    { zoneId: 'vanguard_camp', label: 'Exit to Ashwatch Vanguard Camp' }
  );
}

function buildVanguardFoundryInterior(): ZoneBlueprint {
  return makeInteriorRoom(
    'vanguard_foundry',
    'Vanguard Crucible Foundry',
    'Era 3 Master Foundry (Tier 3) • Mithril/Starlight Smelting, Raid Cores & Gear Tempering',
    18,
    14,
    'stone',
    18,
    8,
    (tiles) => {
      paintRect(tiles, 8, 8, 9, 12, 'bridge');
      paintRect(tiles, 3, 3, 6, 7, 'path');
      tiles[2][3] = 'lava_crack';
      tiles[2][14] = 'lava_crack';
    },
    [
      {
        id: 'npc_vanguard_smith',
        name: 'Forgemaster Brek',
        role: 'blacksmith',
        x: 5,
        y: 5,
        sprite: 'npc_blacksmith',
        dialogue:
          'Volcanic draft makes the finest temper in all Lutik! Bring me Mithril, Starlight Ore, or Ashen Citadel Raid Cores—my Master Foundry handles every blade and cuirass up to Lv.200!'
      }
    ],
    [
      {
        id: 'anvil_vanguard_foundry',
        kind: 'anvil',
        tierId: 'foundry_t3',
        name: "Brek's Crucible Foundry (Tier 3)",
        x: 11,
        y: 4,
        reqLevel: 1,
        hp: 1,
        maxHp: 1,
        depletedUntil: 0,
        respawnMs: 0
      }
    ],
    { zoneId: 'vanguard_camp', label: 'Exit to Ashwatch Vanguard Camp' }
  );
}

function buildVanguardMessHallInterior(): ZoneBlueprint {
  return makeInteriorRoom(
    'vanguard_mess_hall',
    'Ashwatch Canteen & Provisions',
    'Era 3 Forward Provisioner & Grand Kitchen (Tier 3) • War-Rations, Potions & Feasts',
    18,
    14,
    'stone',
    28,
    8,
    (tiles) => {
      paintRect(tiles, 8, 8, 9, 12, 'bridge');
      paintRect(tiles, 3, 2, 14, 5, 'path');
    },
    [
      {
        id: 'npc_vanguard_chef',
        name: 'Ash-Chef Mirella',
        role: 'merchant',
        x: 5,
        y: 5,
        sprite: 'npc_merchant',
        dialogue:
          'No raider marches into the Ashen Citadel on an empty stomach! Stock up on Greater Potions, Raid supplies, or use my Tier 3 Canteen Kitchen right beside the counter.'
      }
    ],
    [
      {
        id: 'kitchen_vanguard_mess',
        kind: 'campfire',
        tierId: 'kitchen_t3',
        name: "Mirella's Canteen Kitchen (Tier 3)",
        x: 12,
        y: 4,
        reqLevel: 1,
        hp: 1,
        maxHp: 1,
        depletedUntil: 0,
        respawnMs: 0
      }
    ],
    { zoneId: 'vanguard_camp', label: 'Exit to Ashwatch Vanguard Camp' }
  );
}

function buildLairCinderVault(): ZoneBlueprint {
  return makeMicroLairRoom({
    id: 'lair_cinder_vault',
    name: 'Sunken Cinder Vault',
    subtitle: 'Hidden Aqueduct Catacomb • Lv. 44–49 Ashen Raiders, Ash Stalkers & Cinder Pyromancers',
    w: 22,
    h: 16,
    floorTile: 'floor_crypt',
    exitFloorTile: 'stone',
    parentZoneId: 'ruins',
    parentLabel: 'Ashen Ruins',
    exitX: 7,
    exitY: 16,
    customize: (tiles) => {
      paintRect(tiles, 6, 4, 15, 11, 'stone');
      tiles[5][6] = 'wall';
      tiles[5][15] = 'wall';
      tiles[10][6] = 'wall';
      tiles[10][15] = 'wall';
      tiles[7][10] = 'lava_crack';
      tiles[8][12] = 'lava_crack';
    },
    resourceNodes: [
      {
        id: 'ore_cinder_vault_mithril',
        kind: 'ore_vein',
        tierId: 'mithril_vein',
        name: 'Vault Mithril Seam (Lv.30)',
        x: 4,
        y: 4,
        reqLevel: 30,
        hp: 5,
        maxHp: 5,
        depletedUntil: 0,
        respawnMs: 22_000
      },
      {
        id: 'herb_cinder_vault_emberroot',
        kind: 'herb_patch',
        tierId: 'emberroot_patch',
        name: 'Vault Emberroot (Lv.25)',
        x: 17,
        y: 11,
        reqLevel: 25,
        hp: 1,
        maxHp: 1,
        depletedUntil: 0,
        respawnMs: 20_000
      }
    ],
    spawns: [
      { templateId: 'ashen_raider', x: 7, y: 9 },
      { templateId: 'ashen_raider', x: 14, y: 9 },
      { templateId: 'ash_stalker', x: 8, y: 5 },
      { templateId: 'ash_stalker', x: 13, y: 5 },
      { templateId: 'cinder_pyromancer', x: 11, y: 4 },
      { templateId: 'cinder_pyromancer', x: 11, y: 10 }
    ]
  });
}

function buildLairSlagKiln(): ZoneBlueprint {
  return makeMicroLairRoom({
    id: 'lair_slag_kiln',
    name: 'Subterranean Slag Kiln',
    subtitle: 'Hidden Basalt Forge Cavern • Lv. 50–55 Foundry Automatons, Smelter Cultists & Emberblades',
    w: 22,
    h: 16,
    floorTile: 'floor_crypt',
    exitFloorTile: 'stone',
    parentZoneId: 'foundry_approach',
    parentLabel: 'Foundry Viaduct',
    exitX: 31,
    exitY: 16,
    customize: (tiles) => {
      paintRect(tiles, 7, 3, 14, 12, 'stone');
      paintRect(tiles, 4, 6, 17, 9, 'stone');
      tiles[5][6] = 'wall';
      tiles[5][15] = 'wall';
      tiles[10][6] = 'wall';
      tiles[10][15] = 'wall';
      tiles[4][10] = 'lava_crack';
      tiles[4][11] = 'lava_crack';
    },
    resourceNodes: [
      {
        id: 'ore_slag_kiln_mithril',
        kind: 'ore_vein',
        tierId: 'mithril_vein',
        name: 'Kiln Mithril Lode (Lv.30)',
        x: 4,
        y: 4,
        reqLevel: 30,
        hp: 5,
        maxHp: 5,
        depletedUntil: 0,
        respawnMs: 22_000
      },
      {
        id: 'ore_slag_kiln_starlight',
        kind: 'ore_vein',
        tierId: 'starlight_vein',
        name: 'Kiln Starlight Core (Lv.65)',
        x: 17,
        y: 4,
        reqLevel: 65,
        hp: 5,
        maxHp: 5,
        depletedUntil: 0,
        respawnMs: 28_000
      }
    ],
    spawns: [
      { templateId: 'foundry_automaton', x: 7, y: 8 },
      { templateId: 'foundry_automaton', x: 14, y: 8 },
      { templateId: 'smelter_cultist', x: 8, y: 4 },
      { templateId: 'smelter_cultist', x: 13, y: 4 },
      { templateId: 'choir_emberblade', x: 11, y: 6 },
      { templateId: 'choir_emberblade', x: 11, y: 10 }
    ]
  });
}

function buildLairAshReliquary(): ZoneBlueprint {
  return makeMicroLairRoom({
    id: 'lair_ash_reliquary',
    name: 'Sealed Ash Reliquary',
    subtitle: 'Citadel Undercroft Sanctum • Lv. 55–60 Trench Colossi, Ash Reliquary Wraiths & Inquisitors',
    w: 22,
    h: 16,
    floorTile: 'floor_sanctum',
    exitFloorTile: 'stone',
    parentZoneId: 'ashen_citadel',
    parentLabel: 'Ashen Citadel',
    exitX: 4,
    exitY: 8,
    customize: (tiles) => {
      paintRect(tiles, 6, 4, 15, 11, 'stone');
      paintRect(tiles, 9, 3, 12, 13, 'floor_sanctum');
      tiles[5][6] = 'wall';
      tiles[5][15] = 'wall';
      tiles[10][6] = 'wall';
      tiles[10][15] = 'wall';
    },
    resourceNodes: [
      {
        id: 'essence_ash_reliquary_pure',
        kind: 'rune_essence_rock',
        tierId: 'pure_essence_rock',
        name: 'Reliquary Astral Monolith (Lv.60)',
        x: 4,
        y: 4,
        reqLevel: 60,
        hp: 1,
        maxHp: 1,
        depletedUntil: 0,
        respawnMs: 18_000
      },
      {
        id: 'ore_ash_reliquary_starlight',
        kind: 'ore_vein',
        tierId: 'starlight_vein',
        name: 'Reliquary Starlight Vein (Lv.65)',
        x: 17,
        y: 11,
        reqLevel: 65,
        hp: 5,
        maxHp: 5,
        depletedUntil: 0,
        respawnMs: 28_000
      }
    ],
    spawns: [
      { templateId: 'trench_colossus', x: 7, y: 8 },
      { templateId: 'trench_colossus', x: 14, y: 8 },
      { templateId: 'ash_reliquary_wraith', x: 8, y: 4 },
      { templateId: 'ash_reliquary_wraith', x: 13, y: 4 },
      { templateId: 'citadel_inquisitor', x: 11, y: 6 },
      { templateId: 'citadel_inquisitor', x: 11, y: 3 }
    ]
  });
}

function buildOasisCaravanseraiInterior(): ZoneBlueprint {
  return makeInteriorRoom(
    'oasis_caravanserai',
    'Sunspire Caravanserai & Vault',
    'Era 4 Oasis Vault & Starloom Archive • Speak with Vaultkeeper Yasmin or Archivist Samir',
    18,
    14,
    'sand',
    8,
    8,
    (tiles) => {
      paintRect(tiles, 8, 6, 9, 12, 'bridge');
      paintRect(tiles, 3, 2, 14, 5, 'floor_sanctum');
    },
    [
      {
        id: 'npc_oasis_banker',
        name: 'Vaultkeeper Yasmin',
        role: 'banker',
        x: 6,
        y: 4,
        sprite: 'npc_banker',
        dialogue:
          'Sunspire’s cooled sandstone vault connects seamlessly to Valenhold’s Royal Bank! Stash your Sunspire Raid Cores, Saffron, and Starlight Ore before stepping into the red-sand canyons.'
      },
      {
        id: 'npc_oasis_archivist',
        name: 'Archivist Samir',
        role: 'librarian',
        x: 11,
        y: 4,
        sprite: 'npc_librarian',
        dialogue:
          'These gilded papyri chart the Fourth Starloom Anchor beneath the Sunspire Pyramid. Consult the Bestiary or ask me about the ancient desert dynasties.'
      }
    ],
    [],
    { zoneId: 'oasis_haven', label: 'Exit to Sunspire Oasis' }
  );
}

function buildOasisSunforgeInterior(): ZoneBlueprint {
  return makeInteriorRoom(
    'oasis_sunforge',
    'Oasis Sunforge',
    'Era 4 Master Foundry (Tier 3) • Sunsteel Smelting, Raid Masterwork Weapons & Gear Tempering',
    18,
    14,
    'stone',
    18,
    8,
    (tiles) => {
      paintRect(tiles, 8, 8, 9, 12, 'bridge');
      paintRect(tiles, 3, 3, 6, 7, 'sand');
    },
    [
      {
        id: 'npc_oasis_smith',
        name: 'Sun-Smith Khalil',
        role: 'blacksmith',
        x: 5,
        y: 5,
        sprite: 'npc_blacksmith',
        dialogue:
          'Desert sunfire focused through crystal mirrors tempers Sunsteel better than any bellows! Bring me Starlight Ore or Hearts of the Sunspire Archon—my Tier 3 Sunforge forges weapons up to Lv.200.'
      }
    ],
    [
      {
        id: 'anvil_oasis_sunforge',
        kind: 'anvil',
        tierId: 'foundry_t3',
        name: "Khalil's Oasis Sunforge (Tier 3)",
        x: 11,
        y: 4,
        reqLevel: 1,
        hp: 1,
        maxHp: 1,
        depletedUntil: 0,
        respawnMs: 0
      }
    ],
    { zoneId: 'oasis_haven', label: 'Exit to Sunspire Oasis' }
  );
}

function buildOasisSpiceHallInterior(): ZoneBlueprint {
  return makeInteriorRoom(
    'oasis_spice_hall',
    'Oasis Spice Hall & Provisions',
    'Era 4 Grand Kitchen (Tier 3) & Caravan Provisioner • Spiced Tagines, Raid Feasts & Supplies',
    18,
    14,
    'sand',
    28,
    8,
    (tiles) => {
      paintRect(tiles, 8, 8, 9, 12, 'bridge');
      paintRect(tiles, 3, 2, 14, 5, 'stone');
    },
    [
      {
        id: 'npc_oasis_chef',
        name: 'Spice-Chef Layla',
        role: 'merchant',
        x: 5,
        y: 5,
        sprite: 'npc_merchant',
        dialogue:
          'Saffron, roasted oasis koi, and simmering clay-pot tagines! Stock up on caravan potions or cook your Sunspire Raid Feasts at my Tier 3 Spice Hall Kitchen.'
      }
    ],
    [
      {
        id: 'kitchen_oasis_spice_hall',
        kind: 'campfire',
        tierId: 'kitchen_t3',
        name: "Layla's Spice Hall Kitchen (Tier 3)",
        x: 12,
        y: 4,
        reqLevel: 1,
        hp: 1,
        maxHp: 1,
        depletedUntil: 0,
        respawnMs: 0
      }
    ],
    { zoneId: 'oasis_haven', label: 'Exit to Sunspire Oasis' }
  );
}

function buildLairScarabVault(): ZoneBlueprint {
  return makeMicroLairRoom({
    id: 'lair_scarab_vault',
    name: 'Buried Scarab Vault',
    subtitle: 'Hidden Dune Catacomb • Lv. 63–66 Sun Scarabs, Dune Scorpions & Scarab Broodmother',
    w: 22,
    h: 16,
    floorTile: 'sand',
    exitFloorTile: 'stone',
    parentZoneId: 'sunscorched_dunes',
    parentLabel: 'Sunscorched Dunes',
    exitX: 19,
    exitY: 17,
    customize: (tiles) => {
      paintRect(tiles, 6, 4, 15, 11, 'stone');
      tiles[5][6] = 'wall';
      tiles[5][15] = 'wall';
      tiles[10][6] = 'wall';
      tiles[10][15] = 'wall';
    },
    resourceNodes: [
      {
        id: 'ore_scarab_vault_mithril',
        kind: 'ore_vein',
        tierId: 'mithril_vein',
        name: 'Vault Mithril Seam (Lv.30)',
        x: 4,
        y: 4,
        reqLevel: 30,
        hp: 5,
        maxHp: 5,
        depletedUntil: 0,
        respawnMs: 22_000
      },
      {
        id: 'herb_scarab_vault_saffron',
        kind: 'herb_patch',
        tierId: 'saffron_patch',
        name: 'Vault Saffron Bloom (Lv.7)',
        x: 17,
        y: 11,
        reqLevel: 7,
        hp: 1,
        maxHp: 1,
        depletedUntil: 0,
        respawnMs: 22_000
      }
    ],
    spawns: [
      { templateId: 'dune_scorpion', x: 7, y: 9 },
      { templateId: 'dune_scorpion', x: 14, y: 9 },
      { templateId: 'sun_scarab', x: 8, y: 5 },
      { templateId: 'sun_scarab', x: 13, y: 5 },
      { templateId: 'sun_scarab', x: 11, y: 10 },
      { templateId: 'scarab_broodmother', x: 11, y: 4 }
    ]
  });
}

function buildLairMirageCistern(): ZoneBlueprint {
  return makeMicroLairRoom({
    id: 'lair_mirage_cistern',
    name: 'Sunken Mirage Cistern',
    subtitle: 'Hidden Canyon Reservoir • Lv. 72–75 Mirage Sirens, Canyon Wyverns & Cistern Leviathan',
    w: 22,
    h: 16,
    floorTile: 'stone',
    exitFloorTile: 'sand',
    parentZoneId: 'mirage_canyon',
    parentLabel: 'Mirage Canyon',
    exitX: 18,
    exitY: 17,
    customize: (tiles) => {
      paintRect(tiles, 6, 4, 15, 11, 'floor_sanctum');
      tiles[5][6] = 'wall';
      tiles[5][15] = 'wall';
      tiles[10][6] = 'wall';
      tiles[10][15] = 'wall';
    },
    resourceNodes: [
      {
        id: 'ore_mirage_cistern_starlight',
        kind: 'ore_vein',
        tierId: 'starlight_vein',
        name: 'Cistern Starlight Seam (Lv.65)',
        x: 4,
        y: 4,
        reqLevel: 65,
        hp: 5,
        maxHp: 5,
        depletedUntil: 0,
        respawnMs: 28_000
      },
      {
        id: 'essence_mirage_cistern_pure',
        kind: 'rune_essence_rock',
        tierId: 'pure_essence_rock',
        name: 'Cistern Prism Monolith (Lv.60)',
        x: 17,
        y: 11,
        reqLevel: 60,
        hp: 2,
        maxHp: 2,
        depletedUntil: 0,
        respawnMs: 18_000
      }
    ],
    spawns: [
      { templateId: 'canyon_wyvern', x: 7, y: 9 },
      { templateId: 'canyon_wyvern', x: 14, y: 9 },
      { templateId: 'mirage_siren', x: 8, y: 5 },
      { templateId: 'mirage_siren', x: 13, y: 5 },
      { templateId: 'mirage_siren', x: 11, y: 10 },
      { templateId: 'cistern_leviathan', x: 11, y: 4 }
    ]
  });
}

function buildLairSunspireCrypt(): ZoneBlueprint {
  return makeMicroLairRoom({
    id: 'lair_sunspire_crypt',
    name: 'Sunspire Pharaoh Crypt',
    subtitle: 'Hidden Obelisk Undercroft • Lv. 75–78 Obelisk Sentinels, Anubis Guards & Crypt Pharaoh Shade',
    w: 22,
    h: 16,
    floorTile: 'floor_sanctum',
    exitFloorTile: 'stone',
    parentZoneId: 'sunken_obelisk_basin',
    parentLabel: 'Sunken Obelisk Basin',
    exitX: 26,
    exitY: 18,
    customize: (tiles) => {
      paintRect(tiles, 6, 4, 15, 11, 'stone');
      paintRect(tiles, 9, 3, 12, 13, 'floor_sanctum');
      tiles[5][6] = 'wall';
      tiles[5][15] = 'wall';
      tiles[10][6] = 'wall';
      tiles[10][15] = 'wall';
    },
    resourceNodes: [
      {
        id: 'essence_sunspire_crypt_pure',
        kind: 'rune_essence_rock',
        tierId: 'pure_essence_rock',
        name: 'Crypt Astral Monolith (Lv.60)',
        x: 4,
        y: 4,
        reqLevel: 60,
        hp: 2,
        maxHp: 2,
        depletedUntil: 0,
        respawnMs: 18_000
      },
      {
        id: 'ore_sunspire_crypt_starlight',
        kind: 'ore_vein',
        tierId: 'starlight_vein',
        name: 'Crypt Starlight Vein (Lv.65)',
        x: 17,
        y: 11,
        reqLevel: 65,
        hp: 5,
        maxHp: 5,
        depletedUntil: 0,
        respawnMs: 28_000
      }
    ],
    spawns: [
      { templateId: 'obelisk_sentinel', x: 7, y: 9 },
      { templateId: 'obelisk_sentinel', x: 14, y: 9 },
      { templateId: 'sunspire_anubis_guard', x: 8, y: 5 },
      { templateId: 'sunspire_anubis_guard', x: 13, y: 5 },
      { templateId: 'sunspire_anubis_guard', x: 11, y: 10 },
      { templateId: 'crypt_pharaoh_shade', x: 11, y: 4 }
    ]
  });
}

export const TUTORIAL_ISLAND_BLUEPRINT: ZoneBlueprint = /*#__PURE__*/ buildTutorialIsland();
export const TUTORIAL_GROVE_BLUEPRINT: ZoneBlueprint = /*#__PURE__*/ buildTutorialGrove();
export const TUTORIAL_RUINS_BLUEPRINT: ZoneBlueprint = /*#__PURE__*/ buildTutorialRuins();
export const TUTORIAL_HARBOR_BLUEPRINT: ZoneBlueprint = /*#__PURE__*/ buildTutorialHarbor();

export const TUTORIAL_BLUEPRINTS: Record<string, ZoneBlueprint> = {
  [TUTORIAL_ISLAND_ZONE_ID]: TUTORIAL_ISLAND_BLUEPRINT,
  [TUTORIAL_GROVE_ZONE_ID]: TUTORIAL_GROVE_BLUEPRINT,
  [TUTORIAL_RUINS_ZONE_ID]: TUTORIAL_RUINS_BLUEPRINT,
  [TUTORIAL_HARBOR_ZONE_ID]: TUTORIAL_HARBOR_BLUEPRINT
};

export const INTERIOR_BLUEPRINTS: Record<string, ZoneBlueprint> = /*#__PURE__*/ syncBlueprintRecord({
  valenhold_bank: buildValenholdBankInterior(),
  valenhold_forge: buildValenholdForgeInterior(),
  valenhold_pet_sanctuary: buildValenholdPetSanctuaryInterior(),
  valenhold_library: buildValenholdLibraryInterior(),
  valenhold_hall: buildValenholdHallInterior(),
  valenhold_sanctuary: buildValenholdSanctuaryInterior(),
  valenhold_shop: buildValenholdShopInterior(),
  valenhold_salon: buildValenholdSalonInterior(),
  valenhold_bakery: buildValenholdBakeryInterior(),
  valenhold_wizard_tower: buildValenholdWizardTowerInterior(),
  valenhold_knight_fortress: buildValenholdKnightFortressInterior(),
  valenhold_archery_tower: buildValenholdArcheryTowerInterior(),
  mirrorlake_boathouse: buildMirrorlakeBoathouseInterior(),
  meadows_old_mill: buildMeadowsOldMillInterior(),
  briarwood_chapel: buildBriarwoodChapelInterior(),
  frontier_outpost_barracks: buildFrontierOutpostBarracksInterior(),
  frontier_outpost_smithy: buildFrontierOutpostSmithyInterior(),
  frontier_outpost_tavern: buildFrontierOutpostTavernInterior(),
  vanguard_command_hall: buildVanguardCommandHallInterior(),
  vanguard_foundry: buildVanguardFoundryInterior(),
  vanguard_mess_hall: buildVanguardMessHallInterior(),
  oasis_caravanserai: buildOasisCaravanseraiInterior(),
  oasis_sunforge: buildOasisSunforgeInterior(),
  oasis_spice_hall: buildOasisSpiceHallInterior()
});

export const LAIR_BLUEPRINTS: Record<string, ZoneBlueprint> = /*#__PURE__*/ syncBlueprintRecord({
  lair_slime_crack: buildLairSlimeCrack(),
  lair_mill_cellar: buildLairMillCellar(),
  lair_whisper_hollow: buildLairWhisperHollow(),
  lair_prospector_shaft: buildLairProspectorShaft(),
  lair_goblin_hut: buildLairGoblinHut(),
  lair_spider_hollow: buildLairSpiderHollow(),
  lair_blight_burrow: buildLairBlightBurrow(),
  lair_goblin_war_tunnel: buildLairGoblinWarTunnel(),
  lair_ironfang_mine: buildLairIronfangMine(),
  lair_bone_reliquary: buildLairBoneReliquary(),
  lair_cinder_vault: buildLairCinderVault(),
  lair_slag_kiln: buildLairSlagKiln(),
  lair_ash_reliquary: buildLairAshReliquary(),
  lair_scarab_vault: buildLairScarabVault(),
  lair_mirage_cistern: buildLairMirageCistern(),
  lair_sunspire_crypt: buildLairSunspireCrypt()
});

export const OVERWORLD_BLUEPRINTS: Record<string, ZoneBlueprint> = /*#__PURE__*/ syncBlueprintRecord({
  valenhold: buildValenhold(),
  mirrorlake: buildMirrorlake(),
  whisperwood: buildWhisperwood(),
  highland_watch: buildHighlandWatch(),
  ironpeak: buildIronpeak(),
  ironpeak_depths: buildIronpeakDepths(),
  starlight_cove: buildStarlightCove(),
  starlight_shoals: buildStarlightShoals(),
  meadows: buildMeadows(),
  meadows_quarry: buildMeadowsQuarry(),
  sunbrook_crossing: buildSunbrookCrossing(),
  briarwood_thicket: buildBriarwoodThicket(),
  briarwood_chapel_grounds: buildBriarwoodChapelGrounds(),
  blightwood_outskirts: buildBlightwoodOutskirts(),
  blightwood_glade: buildBlightwoodGlade(),
  goblin_outpost: buildGoblinOutpost(),
  frontier_outpost: buildFrontierOutpost(),
  ironfang_timberlands: buildIronfangTimberlands(),
  bonechill_barrows: buildBonechillBarrows(),
  ironfang_fortress: buildIronfangFortress(),
  sunken_catacombs: buildSunkenCatacombs(),
  ruins: buildRuins(),
  vanguard_camp: buildVanguardCamp(),
  cinder_flats: buildCinderFlats(),
  foundry_approach: buildFoundryApproach(),
  slag_trenches: buildSlagTrenches(),
  ashen_citadel: buildAshenCitadel(),
  sunscorched_dunes: buildSunscorchedDunes(),
  oasis_haven: buildOasisHaven(),
  dune_caravan_road: buildDuneCaravanRoad(),
  mirage_canyon: buildMirageCanyon(),
  sunken_obelisk_basin: buildSunkenObeliskBasin(),
  sunspire_approaches: buildSunspireApproaches(),
  frostpeak_summit: buildFrostpeakSummit(),
  glacier_ridge: buildGlacierRidge(),
  obsidian_caldera: buildObsidianCaldera(),
  caldera_core: buildCalderaCore()
});

export function getZoneBlueprintById(zoneId: string): ZoneBlueprint | undefined {
  if (TUTORIAL_BLUEPRINTS[zoneId]) return TUTORIAL_BLUEPRINTS[zoneId];
  return OVERWORLD_BLUEPRINTS[zoneId] ?? INTERIOR_BLUEPRINTS[zoneId] ?? LAIR_BLUEPRINTS[zoneId];
}

export function createPqMapTemplate(templateId: string, instanceId: string): ZoneBlueprint {
  if (templateId === 'pq_sanctum') {
    return buildPqDungeon(instanceId, 'Sunken Sanctum (PQ)', 'floor_sanctum');
  }
  if (templateId === 'pq_ashen_bastion') {
    return buildPqDungeon(instanceId, 'Ashen Bastion (PQ)', 'floor_sanctum');
  }
  if (templateId === 'pq_desert_temple') {
    return buildPqDungeon(instanceId, 'Sunlit Temple (PQ)', 'sand');
  }
  if (templateId === 'pq_glacier_citadel') {
    return buildPqDungeon(instanceId, 'Glacier Citadel (PQ)', 'snow');
  }
  if (templateId === 'pq_obsidian_crucible') {
    return buildPqDungeon(instanceId, 'Obsidian Crucible (PQ)', 'lava_crack');
  }
  return buildPqDungeon(instanceId, 'Moonlit Crypt (PQ)', 'floor_crypt');
}

/**
 * Builds one of the 9 strictly one-way connected chambers of the Lv.10–15 Fractured Belfry PQ.
 * Every stage `0..7` features a sealed North Ascension Portal that unlocks when its puzzle/boss
 * clears and leads forward only (no backtracking to earlier rooms).
 */
export function createBelfryStageMap(
  stageIndex: number,
  zoneId: string,
  nextZoneId: string | null,
  nextRoomLabel?: string
): ZoneBlueprint {
  const makeNorthPortal = (
    x: number,
    targetZoneId: string,
    targetX: number,
    targetY: number,
    lockedHint: string,
    label?: string
  ): PortalState => ({
    id: 'portal_pq_next',
    x,
    y: 1,
    label: label ?? (nextRoomLabel ? `Ascend → ${nextRoomLabel}` : 'Ascend to Next Chamber →'),
    targetZoneId,
    targetX,
    targetY,
    rect: { minX: x - 1.35, maxX: x + 1.35, minY: 0.65, maxY: 2.25 },
    edge: 'north',
    style: 'orb',
    locked: true,
    lockedHint
  });

  const makeExitPortal = (w: number, h: number): PortalState => ({
    id: 'portal_pq_exit',
    x: Math.floor(w / 2),
    y: h - 2,
    label: 'Return to Valenhold',
    targetZoneId: 'valenhold',
    targetX: 21,
    targetY: 7,
    rect: { minX: Math.floor(w / 2) - 1.1, maxX: Math.floor(w / 2) + 1.1, minY: h - 1.9, maxY: h - 0.9 },
    edge: 'south',
    style: 'path'
  });

  // Stage 0: Belfry Vestibule (Pass Hunt)
  if (stageIndex === 0) {
    const w = 24;
    const h = 16;
    const tiles = makeGrid(w, h, 'floor_crypt', 'wall');
    paintRect(tiles, 10, 1, 13, 14, 'stone');
    paintRect(tiles, 3, 3, 8, 12, 'floor_sanctum');
    paintRect(tiles, 15, 3, 20, 12, 'floor_sanctum');
    tiles[5][6] = 'wall';
    tiles[5][17] = 'wall';
    tiles[11][6] = 'wall';
    tiles[11][17] = 'wall';
    return {
      map: {
        id: zoneId,
        name: 'Belfry Vestibule (1/9)',
        subtitle: 'Fractured Belfry PQ • Stage 1',
        width: w,
        height: h,
        isSafeZone: false,
        isInstance: true,
        spawnX: 12,
        spawnY: 13,
        tiles,
        npcs: [],
        portals: [
          makeExitPortal(w, h),
          ...(nextZoneId
            ? [makeNorthPortal(12, nextZoneId, 12, 13, 'Collect 10 Belfry Gear Passes to unseal the North Gate!')]
            : [])
        ],
        obelisks: []
      },
      spawns: []
    };
  }

  // Stage 1: Vault of Cracked Reliquaries (8 Caskets — 5 Passes, 3 Trapped Mimics)
  if (stageIndex === 1) {
    const w = 24;
    const h = 16;
    const tiles = makeGrid(w, h, 'floor_crypt', 'wall');
    paintRect(tiles, 10, 1, 13, 14, 'stone');
    paintRect(tiles, 2, 2, 8, 6, 'floor_sanctum');
    paintRect(tiles, 15, 2, 21, 6, 'floor_sanctum');
    paintRect(tiles, 2, 8, 8, 13, 'floor_sanctum');
    paintRect(tiles, 15, 8, 21, 13, 'floor_sanctum');
    // Alcove divider pillars with generous walkways
    tiles[4][9] = 'wall';
    tiles[5][9] = 'wall';
    tiles[4][14] = 'wall';
    tiles[5][14] = 'wall';
    tiles[10][9] = 'wall';
    tiles[11][9] = 'wall';
    tiles[10][14] = 'wall';
    tiles[11][14] = 'wall';
    return {
      map: {
        id: zoneId,
        name: 'Vault of Cracked Reliquaries (2/9)',
        subtitle: 'Fractured Belfry PQ • Stage 2',
        width: w,
        height: h,
        isSafeZone: false,
        isInstance: true,
        spawnX: 12,
        spawnY: 13,
        tiles,
        npcs: [],
        portals: nextZoneId
          ? [makeNorthPortal(12, nextZoneId, 13, 13, 'Find 5 Gear Passes hidden inside the Reliquary Caskets!')]
          : [],
        obelisks: [
          { id: 'reliquary_1', x: 4, y: 4, activated: false, label: 'Reliquary #1', kind: 'reliquary', badge: '1' },
          { id: 'reliquary_2', x: 7, y: 4, activated: false, label: 'Reliquary #2', kind: 'reliquary', badge: '2' },
          { id: 'reliquary_3', x: 16, y: 4, activated: false, label: 'Reliquary #3', kind: 'reliquary', badge: '3' },
          { id: 'reliquary_4', x: 19, y: 4, activated: false, label: 'Reliquary #4', kind: 'reliquary', badge: '4' },
          { id: 'reliquary_5', x: 4, y: 10, activated: false, label: 'Reliquary #5', kind: 'reliquary', badge: '5' },
          { id: 'reliquary_6', x: 7, y: 10, activated: false, label: 'Reliquary #6', kind: 'reliquary', badge: '6' },
          { id: 'reliquary_7', x: 16, y: 10, activated: false, label: 'Reliquary #7', kind: 'reliquary', badge: '7' },
          { id: 'reliquary_8', x: 19, y: 10, activated: false, label: 'Reliquary #8', kind: 'reliquary', badge: '8' }
        ]
      },
      spawns: []
    };
  }

  // Stage 2: Gallery of the Twin Sentinels (Miniboss #1 + 2 Aegis Pylons)
  if (stageIndex === 2) {
    const w = 26;
    const h = 16;
    const tiles = makeGrid(w, h, 'floor_sanctum', 'wall');
    paintRect(tiles, 10, 1, 15, 14, 'stone');
    paintRect(tiles, 3, 4, 22, 11, 'floor_crypt');
    paintRect(tiles, 10, 3, 15, 11, 'stone');
    tiles[5][7] = 'wall';
    tiles[5][18] = 'wall';
    tiles[11][7] = 'wall';
    tiles[11][18] = 'wall';
    return {
      map: {
        id: zoneId,
        name: 'Gallery of the Twin Sentinels (3/9)',
        subtitle: 'Fractured Belfry PQ • Stage 3 Miniboss',
        width: w,
        height: h,
        isSafeZone: false,
        isInstance: true,
        spawnX: 13,
        spawnY: 13,
        tiles,
        npcs: [],
        portals: nextZoneId
          ? [makeNorthPortal(13, nextZoneId, 13, 13, 'Defeat the Brass Automaton Captain to unseal the North Gate!')]
          : [],
        obelisks: [
          { id: 'pylon_west', x: 4, y: 6, activated: false, label: 'West Aegis Pylon', kind: 'pylon', badge: 'W' },
          { id: 'pylon_east', x: 21, y: 6, activated: false, label: 'East Aegis Pylon', kind: 'pylon', badge: 'E' }
        ]
      },
      spawns: []
    };
  }

  // Stage 3: The Shadowed Passage (Dark Chamber + 3 Brazier Lanterns + 6 Shadow Lurkers)
  if (stageIndex === 3) {
    const w = 26;
    const h = 16;
    const tiles = makeGrid(w, h, 'floor_crypt', 'wall');
    paintRect(tiles, 11, 1, 14, 14, 'stone');
    paintRect(tiles, 3, 5, 22, 8, 'stone');
    // Framing shadow pillars (zero overlap with lantern or lurker spawns)
    tiles[7][6] = 'wall';
    tiles[6][11] = 'wall';
    tiles[6][15] = 'wall';
    tiles[7][20] = 'wall';
    tiles[11][10] = 'wall';
    tiles[11][16] = 'wall';
    return {
      map: {
        id: zoneId,
        name: 'The Shadowed Passage (4/9)',
        subtitle: 'Fractured Belfry PQ • Stage 4 (Darkness)',
        width: w,
        height: h,
        isSafeZone: false,
        isInstance: true,
        isDarkChamber: true,
        spawnX: 13,
        spawnY: 13,
        tiles,
        npcs: [],
        portals: nextZoneId
          ? [makeNorthPortal(13, nextZoneId, 13, 13, 'Ignite all 3 Brazier Lanterns & slay 6 Shadow Lurkers!')]
          : [],
        obelisks: [
          { id: 'lantern_west', x: 4, y: 6, activated: false, label: 'West Brazier Lantern', kind: 'lantern', badge: 'W' },
          { id: 'lantern_north', x: 13, y: 3, activated: false, label: 'North Brazier Lantern', kind: 'lantern', badge: 'N' },
          { id: 'lantern_east', x: 22, y: 6, activated: false, label: 'East Brazier Lantern', kind: 'lantern', badge: 'E' }
        ]
      },
      spawns: []
    };
  }

  // Stage 4: Hall of Echoing Weights (5 Numbered Floor Plates I-V + Central Astrolabe Arbiter)
  if (stageIndex === 4) {
    const w = 26;
    const h = 16;
    const tiles = makeGrid(w, h, 'floor_sanctum', 'wall');
    paintRect(tiles, 4, 3, 21, 12, 'stone');
    paintRect(tiles, 9, 6, 16, 10, 'floor_crypt');
    tiles[3][4] = 'wall';
    tiles[3][21] = 'wall';
    tiles[12][4] = 'wall';
    tiles[12][21] = 'wall';
    return {
      map: {
        id: zoneId,
        name: 'Hall of Echoing Weights (5/9)',
        subtitle: 'Fractured Belfry PQ • Stage 5 Group Puzzle',
        width: w,
        height: h,
        isSafeZone: false,
        isInstance: true,
        spawnX: 13,
        spawnY: 13,
        tiles,
        npcs: [],
        portals: nextZoneId
          ? [makeNorthPortal(13, nextZoneId, 14, 17, 'Align 3 of the 5 Brass Floor Plates and check with the Arbiter!')]
          : [],
        obelisks: [
          { id: 'plate_1', x: 5, y: 9, activated: false, label: 'Brass Plate I', kind: 'weight_plate', badge: 'I', stateTag: 'idle' },
          { id: 'plate_2', x: 8, y: 5, activated: false, label: 'Brass Plate II', kind: 'weight_plate', badge: 'II', stateTag: 'idle' },
          { id: 'plate_3', x: 13, y: 4, activated: false, label: 'Brass Plate III', kind: 'weight_plate', badge: 'III', stateTag: 'idle' },
          { id: 'plate_4', x: 18, y: 5, activated: false, label: 'Brass Plate IV', kind: 'weight_plate', badge: 'IV', stateTag: 'idle' },
          { id: 'plate_5', x: 21, y: 9, activated: false, label: 'Brass Plate V', kind: 'weight_plate', badge: 'V', stateTag: 'idle' },
          { id: 'belfry_arbiter', x: 13, y: 9, activated: false, label: 'Astrolabe Arbiter', kind: 'arbiter', badge: '?' }
        ]
      },
      spawns: []
    };
  }

  // Stage 5: The Ascending Star-Walk (5 Separated Abyss Rows × 3 Stepping Tiles + Summit Ledge)
  if (stageIndex === 5) {
    const w = 28;
    const h = 19;
    const tiles = makeGrid(w, h, 'water', 'wall');
    // Summit Ledge (y = 1..2)
    paintRect(tiles, 5, 1, 22, 2, 'floor_sanctum');
    // 5 Separated Stepping Ledges separated by impassable abyss water rows (y = 3, 6, 9, 12, 15)
    const rowTileYs = [16, 13, 10, 7, 4]; // Row 0 (bottom start) -> Row 4 (top before summit)
    const colXs = [8, 14, 20];
    const starTiles: ObeliskState[] = [];
    for (let r = 0; r < rowTileYs.length; r++) {
      const ty = rowTileYs[r]!;
      paintRect(tiles, 5, ty, 22, ty + 1, r % 2 === 0 ? 'stone' : 'floor_crypt');
      for (let c = 0; c < colXs.length; c++) {
        starTiles.push({
          id: `star_r${r}_c${c}`,
          x: colXs[c]!,
          y: ty,
          activated: false,
          label: `Row ${r + 1} • Tile ${c + 1}`,
          kind: 'star_tile',
          badge: String(c + 1),
          stateTag: 'idle',
          row: r,
          col: c
        });
      }
    }
    return {
      map: {
        id: zoneId,
        name: 'The Ascending Star-Walk (6/9)',
        subtitle: 'Fractured Belfry PQ • Stage 6 Trial Bridge',
        width: w,
        height: h,
        isSafeZone: false,
        isInstance: true,
        spawnX: 14,
        spawnY: 17,
        tiles,
        npcs: [],
        portals: nextZoneId
          ? [makeNorthPortal(14, nextZoneId, 13, 13, 'Reach the Summit Ledge by finding the safe Star Tile on all 5 rows!')]
          : [],
        obelisks: starTiles
      },
      spawns: []
    };
  }

  // Stage 6: Antechamber of the Bell-Ringer (Miniboss #2 + 3 Ordered Bronze Chimes I -> II -> III)
  if (stageIndex === 6) {
    const w = 26;
    const h = 16;
    const tiles = makeGrid(w, h, 'floor_sanctum', 'wall');
    paintRect(tiles, 6, 3, 19, 12, 'stone');
    paintRect(tiles, 10, 4, 15, 9, 'floor_crypt');
    tiles[4][5] = 'wall';
    tiles[4][20] = 'wall';
    tiles[11][5] = 'wall';
    tiles[11][20] = 'wall';
    return {
      map: {
        id: zoneId,
        name: 'Antechamber of the Bell-Ringer (7/9)',
        subtitle: 'Fractured Belfry PQ • Stage 7 Miniboss',
        width: w,
        height: h,
        isSafeZone: false,
        isInstance: true,
        spawnX: 13,
        spawnY: 13,
        tiles,
        npcs: [],
        portals: nextZoneId
          ? [makeNorthPortal(13, nextZoneId, 14, 15, 'Defeat the Belfry Chronomancer to unseal the Shattered Orrery!')]
          : [],
        obelisks: [
          { id: 'chime_1', x: 4, y: 8, activated: false, label: 'Bronze Chime I', kind: 'chime', badge: 'I' },
          { id: 'chime_2', x: 13, y: 3, activated: false, label: 'Bronze Chime II', kind: 'chime', badge: 'II' },
          { id: 'chime_3', x: 21, y: 8, activated: false, label: 'Bronze Chime III', kind: 'chime', badge: 'III' }
        ]
      },
      spawns: []
    };
  }

  // Stage 7: The Shattered Orrery (Final Boss — Horologium, Sovereign of the Fracture)
  if (stageIndex === 7) {
    const w = 28;
    const h = 18;
    const tiles = makeGrid(w, h, 'floor_sanctum', 'wall');
    paintRect(tiles, 4, 3, 23, 14, 'floor_crypt');
    paintRect(tiles, 12, 1, 15, 16, 'stone');
    paintRect(tiles, 4, 7, 23, 10, 'stone');
    tiles[5][7] = 'wall';
    tiles[5][20] = 'wall';
    tiles[12][7] = 'wall';
    tiles[12][20] = 'wall';
    return {
      map: {
        id: zoneId,
        name: 'The Shattered Orrery (8/9)',
        subtitle: 'Fractured Belfry PQ • Final Boss Sanctum',
        width: w,
        height: h,
        isSafeZone: false,
        isInstance: true,
        spawnX: 14,
        spawnY: 15,
        tiles,
        npcs: [],
        portals: nextZoneId
          ? [
              makeNorthPortal(
                14,
                nextZoneId,
                12,
                13,
                'Vanquish Horologium to unlock the 45s Gilded Bell-Vault!',
                'Enter Gilded Bell-Vault (Bonus!)'
              )
            ]
          : [],
        obelisks: []
      },
      spawns: []
    };
  }

  // Stage 8: The Gilded Bell-Vault (45s Bonus Treasure Room — 10 Golden Chests!)
  const w = 24;
  const h = 16;
  const tiles = makeGrid(w, h, 'floor_sanctum', 'wall');
  paintRect(tiles, 10, 2, 13, 14, 'bridge');
  paintRect(tiles, 3, 3, 20, 12, 'stone');
  paintRect(tiles, 10, 2, 13, 14, 'bridge');
  return {
    map: {
      id: zoneId,
      name: 'The Gilded Bell-Vault (9/9)',
      subtitle: 'Fractured Belfry PQ • 45s Bonus Vault',
      width: w,
      height: h,
      isSafeZone: true,
      isInstance: true,
      spawnX: 12,
      spawnY: 13,
      tiles,
      npcs: [],
      portals: [makeExitPortal(w, h)],
      obelisks: []
    },
    spawns: []
  };
}

/**
 * Builds one of the 6 strictly one-way connected chambers of the Era 2 Lv.26–36 Ironfang Warfront PQ.
 * Every stage `0..4` features a sealed North Breach Gate that unlocks upon clearing its objective and
 * leads forward into the next warfront bastion, culminating in the 45s Ironfang Spoils Vault!
 */
export function createWarfrontStageMap(
  stageIndex: number,
  zoneId: string,
  nextZoneId: string | null,
  nextRoomLabel?: string
): ZoneBlueprint {
  const makeNorthPortal = (
    x: number,
    targetZoneId: string,
    targetX: number,
    targetY: number,
    lockedHint: string,
    label?: string
  ): PortalState => ({
    id: 'portal_pq_next',
    x,
    y: 1,
    label: label ?? (nextRoomLabel ? `Advance → ${nextRoomLabel}` : 'Advance to Next Bastion →'),
    targetZoneId,
    targetX,
    targetY,
    rect: { minX: x - 1.35, maxX: x + 1.35, minY: 0.65, maxY: 2.25 },
    edge: 'north',
    style: 'orb',
    locked: true,
    lockedHint
  });

  const makeExitPortal = (w: number, h: number): PortalState => ({
    id: 'portal_pq_exit',
    x: Math.floor(w / 2),
    y: h - 2,
    label: 'Return to Frontier Bastion',
    targetZoneId: 'frontier_outpost',
    targetX: 17,
    targetY: 14,
    rect: { minX: Math.floor(w / 2) - 1.1, maxX: Math.floor(w / 2) + 1.1, minY: h - 1.9, maxY: h - 0.9 },
    edge: 'south',
    style: 'path'
  });

  // Stage 0: Outer Siege Barricade (1/6) — Kill Count Breach
  if (stageIndex === 0) {
    const w = 24;
    const h = 16;
    const tiles = makeGrid(w, h, 'path', 'wall');
    paintRect(tiles, 10, 1, 13, 14, 'stone');
    paintRect(tiles, 3, 4, 8, 11, 'stone');
    paintRect(tiles, 15, 4, 20, 11, 'stone');
    tiles[6][6] = 'wall';
    tiles[6][17] = 'wall';
    tiles[11][6] = 'wall';
    tiles[11][17] = 'wall';
    return {
      map: {
        id: zoneId,
        name: 'Outer Siege Barricade (1/6)',
        subtitle: 'Ironfang Warfront PQ • Stage 1 Breach',
        width: w,
        height: h,
        isSafeZone: false,
        isInstance: true,
        spawnX: 12,
        spawnY: 13,
        tiles,
        npcs: [],
        portals: [
          makeExitPortal(w, h),
          ...(nextZoneId
            ? [makeNorthPortal(12, nextZoneId, 12, 13, 'Defeat 10 Ironfang Barricade Defenders to breach the North Gate!')]
            : [])
        ],
        obelisks: []
      },
      spawns: []
    };
  }

  // Stage 1: Munitions Cache Yard (2/6) — Search 8 Supply Crates (5 Siege Detonators, 3 Rigged Traps)
  if (stageIndex === 1) {
    const w = 24;
    const h = 16;
    const tiles = makeGrid(w, h, 'stone', 'wall');
    paintRect(tiles, 10, 1, 13, 14, 'path');
    paintRect(tiles, 2, 2, 8, 6, 'path');
    paintRect(tiles, 15, 2, 21, 6, 'path');
    paintRect(tiles, 2, 8, 8, 13, 'path');
    paintRect(tiles, 15, 8, 21, 13, 'path');
    tiles[4][9] = 'wall';
    tiles[5][9] = 'wall';
    tiles[4][14] = 'wall';
    tiles[5][14] = 'wall';
    tiles[10][9] = 'wall';
    tiles[11][9] = 'wall';
    tiles[10][14] = 'wall';
    tiles[11][14] = 'wall';
    return {
      map: {
        id: zoneId,
        name: 'Munitions Cache Yard (2/6)',
        subtitle: 'Ironfang Warfront PQ • Stage 2 Sabotage',
        width: w,
        height: h,
        isSafeZone: false,
        isInstance: true,
        spawnX: 12,
        spawnY: 13,
        tiles,
        npcs: [],
        portals: nextZoneId
          ? [makeNorthPortal(12, nextZoneId, 13, 13, 'Recover 5 Siege Detonators from the Ironfang Supply Crates!')]
          : [],
        obelisks: [
          { id: 'reliquary_1', x: 4, y: 4, activated: false, label: 'Munitions Crate #1', kind: 'reliquary', badge: '1' },
          { id: 'reliquary_2', x: 7, y: 4, activated: false, label: 'Munitions Crate #2', kind: 'reliquary', badge: '2' },
          { id: 'reliquary_3', x: 16, y: 4, activated: false, label: 'Munitions Crate #3', kind: 'reliquary', badge: '3' },
          { id: 'reliquary_4', x: 19, y: 4, activated: false, label: 'Munitions Crate #4', kind: 'reliquary', badge: '4' },
          { id: 'reliquary_5', x: 4, y: 10, activated: false, label: 'Munitions Crate #5', kind: 'reliquary', badge: '5' },
          { id: 'reliquary_6', x: 7, y: 10, activated: false, label: 'Munitions Crate #6', kind: 'reliquary', badge: '6' },
          { id: 'reliquary_7', x: 16, y: 10, activated: false, label: 'Munitions Crate #7', kind: 'reliquary', badge: '7' },
          { id: 'reliquary_8', x: 19, y: 10, activated: false, label: 'Munitions Crate #8', kind: 'reliquary', badge: '8' }
        ]
      },
      spawns: []
    };
  }

  // Stage 2: Siege Engine Foundry (3/6) — Miniboss Siege-Captain Grak + Twin Ironfang Shield Pylons
  if (stageIndex === 2) {
    const w = 26;
    const h = 16;
    const tiles = makeGrid(w, h, 'stone', 'wall');
    paintRect(tiles, 10, 1, 15, 14, 'path');
    paintRect(tiles, 3, 4, 22, 11, 'floor_crypt');
    paintRect(tiles, 10, 3, 15, 11, 'stone');
    tiles[5][7] = 'wall';
    tiles[5][18] = 'wall';
    tiles[11][7] = 'wall';
    tiles[11][18] = 'wall';
    return {
      map: {
        id: zoneId,
        name: 'Siege Engine Foundry (3/6)',
        subtitle: 'Ironfang Warfront PQ • Stage 3 Miniboss',
        width: w,
        height: h,
        isSafeZone: false,
        isInstance: true,
        spawnX: 13,
        spawnY: 13,
        tiles,
        npcs: [],
        portals: nextZoneId
          ? [makeNorthPortal(13, nextZoneId, 13, 13, 'Shatter the Shield Pylons & defeat Siege-Captain Grak!')]
          : [],
        obelisks: [
          { id: 'pylon_west', x: 4, y: 6, activated: false, label: 'West Shield Pylon', kind: 'pylon', badge: 'W' },
          { id: 'pylon_east', x: 21, y: 6, activated: false, label: 'East Shield Pylon', kind: 'pylon', badge: 'E' }
        ]
      },
      spawns: []
    };
  }

  // Stage 3: War-Horn Ramparts (4/6) — Silence 3 Goblin War-Beacons while fighting off Shaman reinforcements
  if (stageIndex === 3) {
    const w = 26;
    const h = 16;
    const tiles = makeGrid(w, h, 'path', 'wall');
    paintRect(tiles, 11, 1, 14, 14, 'stone');
    paintRect(tiles, 3, 4, 22, 10, 'stone');
    tiles[6][8] = 'wall';
    tiles[6][17] = 'wall';
    tiles[11][8] = 'wall';
    tiles[11][17] = 'wall';
    return {
      map: {
        id: zoneId,
        name: 'War-Horn Ramparts (4/6)',
        subtitle: 'Ironfang Warfront PQ • Stage 4 Signal Disruption',
        width: w,
        height: h,
        isSafeZone: false,
        isInstance: true,
        spawnX: 13,
        spawnY: 13,
        tiles,
        npcs: [],
        portals: nextZoneId
          ? [makeNorthPortal(13, nextZoneId, 14, 14, 'Silence all 3 Ironfang War-Beacons to breach the Warlord’s Hall!')]
          : [],
        obelisks: [
          { id: 'war_beacon_west', x: 4, y: 6, activated: false, label: 'West War-Beacon', kind: 'obelisk', badge: 'I' },
          { id: 'war_beacon_north', x: 13, y: 4, activated: false, label: 'North War-Beacon', kind: 'obelisk', badge: 'II' },
          { id: 'war_beacon_east', x: 21, y: 6, activated: false, label: 'East War-Beacon', kind: 'obelisk', badge: 'III' }
        ]
      },
      spawns: []
    };
  }

  // Stage 4: Warlord's Bastion Hall (5/6) — Final Boss Overlord Vragh, Siege-Master of Ironfang
  if (stageIndex === 4) {
    const w = 28;
    const h = 18;
    const tiles = makeGrid(w, h, 'floor_crypt', 'wall');
    paintRect(tiles, 11, 1, 16, 16, 'stone');
    paintRect(tiles, 4, 4, 23, 13, 'floor_sanctum');
    paintRect(tiles, 9, 5, 18, 12, 'stone');
    tiles[6][6] = 'wall';
    tiles[6][21] = 'wall';
    tiles[12][6] = 'wall';
    tiles[12][21] = 'wall';
    return {
      map: {
        id: zoneId,
        name: "Warlord's Bastion Hall (5/6)",
        subtitle: 'Ironfang Warfront PQ • Final Boss Arena',
        width: w,
        height: h,
        isSafeZone: false,
        isInstance: true,
        spawnX: 14,
        spawnY: 14,
        tiles,
        npcs: [],
        portals: nextZoneId
          ? [
              makeNorthPortal(
                14,
                nextZoneId,
                12,
                13,
                'Vanquish Overlord Vragh to unlock the 45s Ironfang Spoils Vault!',
                'Enter Ironfang Spoils Vault (Bonus!)'
              )
            ]
          : [],
        obelisks: []
      },
      spawns: []
    };
  }

  // Stage 5: Ironfang Spoils Vault (6/6) — 45s Bonus Treasure Room (10 Golden War-Chests!)
  const w = 24;
  const h = 16;
  const tiles = makeGrid(w, h, 'floor_sanctum', 'wall');
  paintRect(tiles, 10, 2, 13, 14, 'bridge');
  paintRect(tiles, 3, 3, 20, 12, 'stone');
  paintRect(tiles, 10, 2, 13, 14, 'bridge');
  return {
    map: {
      id: zoneId,
      name: 'Ironfang Spoils Vault (6/6)',
      subtitle: 'Ironfang Warfront PQ • 45s Bonus Vault',
      width: w,
      height: h,
      isSafeZone: true,
      isInstance: true,
      spawnX: 12,
      spawnY: 13,
      tiles,
      npcs: [],
      portals: [makeExitPortal(w, h)],
      obelisks: []
    },
    spawns: []
  };
}

/**
 * Builds one of the 6 strictly one-way connected chambers of Lutik's first 8-Player Multi-Party Guild Raid:
 * Ashen Citadel Guild Raid (Lv.55–60). Each stage `0..4` has a sealed North Obsidian Gate that unbars upon
 * clearing its raid encounter, culminating in the 60s Ash-Vault Raid Treasury!
 */
export function createAshenRaidStageMap(
  stageIndex: number,
  zoneId: string,
  nextZoneId: string | null,
  nextRoomLabel?: string
): ZoneBlueprint {
  const makeNorthPortal = (
    x: number,
    targetZoneId: string,
    targetX: number,
    targetY: number,
    lockedHint: string,
    label?: string
  ): PortalState => ({
    id: 'portal_pq_next',
    x,
    y: 1,
    label: label ?? (nextRoomLabel ? `Advance → ${nextRoomLabel}` : 'Advance to Next Raid Chamber →'),
    targetZoneId,
    targetX,
    targetY,
    rect: { minX: x - 1.45, maxX: x + 1.45, minY: 0.65, maxY: 2.25 },
    edge: 'north',
    style: 'orb',
    locked: true,
    lockedHint
  });

  const makeExitPortal = (w: number, h: number): PortalState => ({
    id: 'portal_pq_exit',
    x: Math.floor(w / 2),
    y: h - 2,
    label: 'Return to Ashwatch Vanguard Camp',
    targetZoneId: 'vanguard_camp',
    targetX: 19,
    targetY: 12,
    rect: { minX: Math.floor(w / 2) - 1.2, maxX: Math.floor(w / 2) + 1.2, minY: h - 1.9, maxY: h - 0.9 },
    edge: 'south',
    style: 'path'
  });

  // Stage 0: Outer Ash Gate (1/6) — 8-Player Raid Vanguard Breach
  if (stageIndex === 0) {
    const w = 26;
    const h = 18;
    const tiles = makeGrid(w, h, 'stone', 'wall');
    paintRect(tiles, 10, 1, 15, 16, 'floor_sanctum');
    paintRect(tiles, 3, 4, 9, 13, 'path');
    paintRect(tiles, 16, 4, 22, 13, 'path');
    tiles[6][7] = 'wall';
    tiles[6][18] = 'wall';
    tiles[12][7] = 'wall';
    tiles[12][18] = 'wall';
    return {
      map: {
        id: zoneId,
        name: 'Outer Ash Gate (1/6)',
        subtitle: 'Ashen Citadel Guild Raid (8P) • Chamber 1 Breach',
        width: w,
        height: h,
        isSafeZone: false,
        isInstance: true,
        spawnX: 13,
        spawnY: 15,
        tiles,
        npcs: [],
        portals: [
          makeExitPortal(w, h),
          ...(nextZoneId
            ? [makeNorthPortal(13, nextZoneId, 13, 15, 'Defeat 12 Choir Outer Gate Defenders to unseal the Foundry Reliquaries!')]
            : [])
        ],
        obelisks: []
      },
      spawns: []
    };
  }

  // Stage 1: Foundry Siege Reliquaries (2/6) — Crack 8 Cinder Reliquaries (5 Ignis Seal Keys, 3 Choir Ambush Traps)
  if (stageIndex === 1) {
    const w = 26;
    const h = 18;
    const tiles = makeGrid(w, h, 'floor_crypt', 'wall');
    paintRect(tiles, 10, 1, 15, 16, 'stone');
    paintRect(tiles, 2, 2, 9, 7, 'path');
    paintRect(tiles, 16, 2, 23, 7, 'path');
    paintRect(tiles, 2, 9, 9, 15, 'path');
    paintRect(tiles, 16, 9, 23, 15, 'path');
    tiles[5][9] = 'wall';
    tiles[5][16] = 'wall';
    tiles[11][9] = 'wall';
    tiles[11][16] = 'wall';
    return {
      map: {
        id: zoneId,
        name: 'Foundry Siege Reliquaries (2/6)',
        subtitle: 'Ashen Citadel Guild Raid (8P) • Chamber 2 Seal Hunt',
        width: w,
        height: h,
        isSafeZone: false,
        isInstance: true,
        spawnX: 13,
        spawnY: 15,
        tiles,
        npcs: [],
        portals: nextZoneId
          ? [makeNorthPortal(13, nextZoneId, 14, 15, 'Recover 5 Ignis Seal Keys from the Foundry Reliquaries!')]
          : [],
        obelisks: [
          { id: 'reliquary_1', x: 4, y: 4, activated: false, label: 'Cinder Reliquary #1', kind: 'reliquary', badge: '1' },
          { id: 'reliquary_2', x: 7, y: 4, activated: false, label: 'Cinder Reliquary #2', kind: 'reliquary', badge: '2' },
          { id: 'reliquary_3', x: 18, y: 4, activated: false, label: 'Cinder Reliquary #3', kind: 'reliquary', badge: '3' },
          { id: 'reliquary_4', x: 21, y: 4, activated: false, label: 'Cinder Reliquary #4', kind: 'reliquary', badge: '4' },
          { id: 'reliquary_5', x: 4, y: 12, activated: false, label: 'Cinder Reliquary #5', kind: 'reliquary', badge: '5' },
          { id: 'reliquary_6', x: 7, y: 12, activated: false, label: 'Cinder Reliquary #6', kind: 'reliquary', badge: '6' },
          { id: 'reliquary_7', x: 18, y: 12, activated: false, label: 'Cinder Reliquary #7', kind: 'reliquary', badge: '7' },
          { id: 'reliquary_8', x: 21, y: 12, activated: false, label: 'Cinder Reliquary #8', kind: 'reliquary', badge: '8' }
        ]
      },
      spawns: []
    };
  }

  // Stage 2: Crucible Warden's Gallery (3/6) — Twin Crucible Pylons + Raid Miniboss Crucible Warden Kael-Vorn
  if (stageIndex === 2) {
    const w = 28;
    const h = 18;
    const tiles = makeGrid(w, h, 'floor_crypt', 'wall');
    paintRect(tiles, 11, 1, 16, 16, 'stone');
    paintRect(tiles, 3, 4, 24, 13, 'floor_sanctum');
    paintRect(tiles, 10, 4, 17, 13, 'stone');
    tiles[6][8] = 'wall';
    tiles[6][19] = 'wall';
    tiles[12][8] = 'wall';
    tiles[12][19] = 'wall';
    return {
      map: {
        id: zoneId,
        name: "Crucible Warden's Gallery (3/6)",
        subtitle: 'Ashen Citadel Guild Raid (8P) • Chamber 3 Raid Miniboss',
        width: w,
        height: h,
        isSafeZone: false,
        isInstance: true,
        spawnX: 14,
        spawnY: 15,
        tiles,
        npcs: [],
        portals: nextZoneId
          ? [makeNorthPortal(14, nextZoneId, 14, 15, 'Shatter the Twin Crucible Pylons & defeat Crucible Warden Kael-Vorn!')]
          : [],
        obelisks: [
          { id: 'pylon_west', x: 4, y: 7, activated: false, label: 'West Crucible Pylon', kind: 'pylon', badge: 'W' },
          { id: 'pylon_east', x: 23, y: 7, activated: false, label: 'East Crucible Pylon', kind: 'pylon', badge: 'E' }
        ]
      },
      spawns: []
    };
  }

  // Stage 3: Choir Ritual Sanctum (4/6) — Silence 3 Choir Ritual Obelisks under fire
  if (stageIndex === 3) {
    const w = 28;
    const h = 18;
    const tiles = makeGrid(w, h, 'stone', 'wall');
    paintRect(tiles, 11, 1, 16, 16, 'floor_sanctum');
    paintRect(tiles, 3, 4, 24, 12, 'floor_crypt');
    paintRect(tiles, 11, 4, 16, 12, 'stone');
    tiles[7][9] = 'wall';
    tiles[7][18] = 'wall';
    tiles[12][9] = 'wall';
    tiles[12][18] = 'wall';
    return {
      map: {
        id: zoneId,
        name: 'Choir Ritual Sanctum (4/6)',
        subtitle: 'Ashen Citadel Guild Raid (8P) • Chamber 4 Ritual Disruption',
        width: w,
        height: h,
        isSafeZone: false,
        isInstance: true,
        spawnX: 14,
        spawnY: 15,
        tiles,
        npcs: [],
        portals: nextZoneId
          ? [makeNorthPortal(14, nextZoneId, 15, 17, 'Silence all 3 Choir Ritual Obelisks to unbar Malakor’s Obsidian Throne!')]
          : [],
        obelisks: [
          { id: 'choir_obelisk_west', x: 5, y: 7, activated: false, label: 'West Choir Obelisk', kind: 'obelisk', badge: 'I' },
          { id: 'choir_obelisk_north', x: 14, y: 4, activated: false, label: 'Central Anchor Obelisk', kind: 'obelisk', badge: 'II' },
          { id: 'choir_obelisk_east', x: 22, y: 7, activated: false, label: 'East Choir Obelisk', kind: 'obelisk', badge: 'III' }
        ]
      },
      spawns: []
    };
  }

  // Stage 4: Obsidian Throne of Malakor (5/6) — 8-Player Final Raid Boss: Ignis-Forged Sovereign Malakor
  if (stageIndex === 4) {
    const w = 30;
    const h = 20;
    const tiles = makeGrid(w, h, 'floor_crypt', 'wall');
    paintRect(tiles, 12, 1, 17, 18, 'stone');
    paintRect(tiles, 4, 4, 25, 15, 'floor_sanctum');
    paintRect(tiles, 10, 5, 19, 14, 'stone');
    tiles[6][7] = 'wall';
    tiles[6][22] = 'wall';
    tiles[14][7] = 'wall';
    tiles[14][22] = 'wall';
    return {
      map: {
        id: zoneId,
        name: 'Obsidian Throne of Malakor (5/6)',
        subtitle: 'Ashen Citadel Guild Raid (8P) • Final Raid Boss Arena',
        width: w,
        height: h,
        isSafeZone: false,
        isInstance: true,
        spawnX: 15,
        spawnY: 17,
        tiles,
        npcs: [],
        portals: nextZoneId
          ? [
              makeNorthPortal(
                15,
                nextZoneId,
                13,
                15,
                'Vanquish Ignis-Forged Sovereign Malakor to unlock the 60s Ash-Vault Raid Treasury!',
                'Enter Ash-Vault Raid Treasury (60s Bonus!)'
              )
            ]
          : [],
        obelisks: []
      },
      spawns: []
    };
  }

  // Stage 5: Ash-Vault Raid Treasury (6/6) — 60s Bonus Raid Vault (10 Obsidian Raid Chests!)
  const w = 26;
  const h = 18;
  const tiles = makeGrid(w, h, 'floor_sanctum', 'wall');
  paintRect(tiles, 3, 3, 22, 14, 'stone');
  paintRect(tiles, 11, 2, 14, 16, 'bridge');
  return {
    map: {
      id: zoneId,
      name: 'Ash-Vault Raid Treasury (6/6)',
      subtitle: 'Ashen Citadel Guild Raid (8P) • 60s Raid Bonus Treasury',
      width: w,
      height: h,
      isSafeZone: true,
      isInstance: true,
      spawnX: 13,
      spawnY: 15,
      tiles,
      npcs: [],
      portals: [makeExitPortal(w, h)],
      obelisks: []
    },
    spawns: []
  };
}

/**
 * Builds one of the 6 strictly one-way connected chambers of Lutik's second 8-Player Multi-Party Guild Raid:
 * Sunspire Vault Guild Raid (Lv.75–80). Each stage `0..4` has a sealed North Solar Gate that unbars upon
 * clearing its raid encounter, culminating in the 60s Gilded Sunspire Treasury!
 */
export function createSunspireRaidStageMap(
  stageIndex: number,
  zoneId: string,
  nextZoneId: string | null,
  nextRoomLabel?: string
): ZoneBlueprint {
  const makeNorthPortal = (
    x: number,
    targetZoneId: string,
    targetX: number,
    targetY: number,
    lockedHint: string,
    label?: string
  ): PortalState => ({
    id: 'portal_pq_next',
    x,
    y: 1,
    label: label ?? (nextRoomLabel ? `Advance → ${nextRoomLabel}` : 'Advance to Next Raid Chamber →'),
    targetZoneId,
    targetX,
    targetY,
    rect: { minX: x - 1.45, maxX: x + 1.45, minY: 0.65, maxY: 2.25 },
    edge: 'north',
    style: 'orb',
    locked: true,
    lockedHint
  });

  const makeExitPortal = (w: number, h: number): PortalState => ({
    id: 'portal_pq_exit',
    x: Math.floor(w / 2),
    y: h - 2,
    label: 'Return to Sunspire Oasis',
    targetZoneId: 'oasis_haven',
    targetX: 19,
    targetY: 12,
    rect: { minX: Math.floor(w / 2) - 1.2, maxX: Math.floor(w / 2) + 1.2, minY: h - 1.9, maxY: h - 0.9 },
    edge: 'south',
    style: 'path'
  });

  // Stage 0: Sunspire Outer Colonnade (1/6) — 8-Player Raid Vanguard Breach
  if (stageIndex === 0) {
    const w = 26;
    const h = 18;
    const tiles = makeGrid(w, h, 'sand', 'wall');
    paintRect(tiles, 10, 1, 15, 16, 'floor_sanctum');
    paintRect(tiles, 3, 4, 9, 13, 'stone');
    paintRect(tiles, 16, 4, 22, 13, 'stone');
    tiles[6][7] = 'wall';
    tiles[6][18] = 'wall';
    tiles[12][7] = 'wall';
    tiles[12][18] = 'wall';
    return {
      map: {
        id: zoneId,
        name: 'Sunspire Outer Colonnade (1/6)',
        subtitle: 'Sunspire Vault Guild Raid (8P) • Chamber 1 Breach',
        width: w,
        height: h,
        isSafeZone: false,
        isInstance: true,
        spawnX: 13,
        spawnY: 15,
        tiles,
        npcs: [],
        portals: [
          makeExitPortal(w, h),
          ...(nextZoneId
            ? [makeNorthPortal(13, nextZoneId, 13, 15, 'Defeat 12 Anubis Colonnade Defenders to unseal the Hall of Solar Urns!')]
            : [])
        ],
        obelisks: []
      },
      spawns: []
    };
  }

  // Stage 1: Hall of Solar Urns (2/6) — Crack 8 Solar Urn Reliquaries (5 Solar Seal Keys, 3 Ambush Traps)
  if (stageIndex === 1) {
    const w = 26;
    const h = 18;
    const tiles = makeGrid(w, h, 'stone', 'wall');
    paintRect(tiles, 10, 1, 15, 16, 'floor_sanctum');
    paintRect(tiles, 2, 2, 9, 7, 'sand');
    paintRect(tiles, 16, 2, 23, 7, 'sand');
    paintRect(tiles, 2, 9, 9, 15, 'sand');
    paintRect(tiles, 16, 9, 23, 15, 'sand');
    tiles[5][9] = 'wall';
    tiles[5][16] = 'wall';
    tiles[11][9] = 'wall';
    tiles[11][16] = 'wall';
    return {
      map: {
        id: zoneId,
        name: 'Hall of Solar Urns (2/6)',
        subtitle: 'Sunspire Vault Guild Raid (8P) • Chamber 2 Seal Hunt',
        width: w,
        height: h,
        isSafeZone: false,
        isInstance: true,
        spawnX: 13,
        spawnY: 15,
        tiles,
        npcs: [],
        portals: nextZoneId
          ? [makeNorthPortal(13, nextZoneId, 14, 15, 'Recover 5 Solar Seal Keys from the gilded Solar Urns!')]
          : [],
        obelisks: [
          { id: 'reliquary_1', x: 4, y: 4, activated: false, label: 'Solar Urn #1', kind: 'reliquary', badge: '1' },
          { id: 'reliquary_2', x: 7, y: 4, activated: false, label: 'Solar Urn #2', kind: 'reliquary', badge: '2' },
          { id: 'reliquary_3', x: 18, y: 4, activated: false, label: 'Solar Urn #3', kind: 'reliquary', badge: '3' },
          { id: 'reliquary_4', x: 21, y: 4, activated: false, label: 'Solar Urn #4', kind: 'reliquary', badge: '4' },
          { id: 'reliquary_5', x: 4, y: 12, activated: false, label: 'Solar Urn #5', kind: 'reliquary', badge: '5' },
          { id: 'reliquary_6', x: 7, y: 12, activated: false, label: 'Solar Urn #6', kind: 'reliquary', badge: '6' },
          { id: 'reliquary_7', x: 18, y: 12, activated: false, label: 'Solar Urn #7', kind: 'reliquary', badge: '7' },
          { id: 'reliquary_8', x: 21, y: 12, activated: false, label: 'Solar Urn #8', kind: 'reliquary', badge: '8' }
        ]
      },
      spawns: []
    };
  }

  // Stage 2: Chamber of the Solar Sentinel (3/6) — Twin Solar Prism Pylons + Raid Miniboss Solar Sentinel Khepri
  if (stageIndex === 2) {
    const w = 28;
    const h = 18;
    const tiles = makeGrid(w, h, 'sand', 'wall');
    paintRect(tiles, 11, 1, 16, 16, 'stone');
    paintRect(tiles, 3, 4, 24, 13, 'floor_sanctum');
    paintRect(tiles, 10, 4, 17, 13, 'stone');
    tiles[6][8] = 'wall';
    tiles[6][19] = 'wall';
    tiles[12][8] = 'wall';
    tiles[12][19] = 'wall';
    return {
      map: {
        id: zoneId,
        name: 'Chamber of the Solar Sentinel (3/6)',
        subtitle: 'Sunspire Vault Guild Raid (8P) • Chamber 3 Raid Miniboss',
        width: w,
        height: h,
        isSafeZone: false,
        isInstance: true,
        spawnX: 14,
        spawnY: 15,
        tiles,
        npcs: [],
        portals: nextZoneId
          ? [makeNorthPortal(14, nextZoneId, 14, 15, 'Shatter the Twin Solar Prism Pylons & defeat Solar Sentinel Khepri!')]
          : [],
        obelisks: [
          { id: 'pylon_west', x: 4, y: 7, activated: false, label: 'West Solar Prism Pylon', kind: 'pylon', badge: 'W' },
          { id: 'pylon_east', x: 23, y: 7, activated: false, label: 'East Solar Prism Pylon', kind: 'pylon', badge: 'E' }
        ]
      },
      spawns: []
    };
  }

  // Stage 3: Obelisk Prism Sanctum (4/6) — Align 3 Solar Mirror Obelisks under fire
  if (stageIndex === 3) {
    const w = 28;
    const h = 18;
    const tiles = makeGrid(w, h, 'stone', 'wall');
    paintRect(tiles, 11, 1, 16, 16, 'floor_sanctum');
    paintRect(tiles, 3, 4, 24, 12, 'sand');
    paintRect(tiles, 11, 4, 16, 12, 'stone');
    tiles[7][9] = 'wall';
    tiles[7][18] = 'wall';
    tiles[12][9] = 'wall';
    tiles[12][18] = 'wall';
    return {
      map: {
        id: zoneId,
        name: 'Obelisk Prism Sanctum (4/6)',
        subtitle: 'Sunspire Vault Guild Raid (8P) • Chamber 4 Prism Alignment',
        width: w,
        height: h,
        isSafeZone: false,
        isInstance: true,
        spawnX: 14,
        spawnY: 15,
        tiles,
        npcs: [],
        portals: nextZoneId
          ? [makeNorthPortal(14, nextZoneId, 15, 17, 'Align all 3 Solar Mirror Obelisks to unbar Solarius’s Apex Sanctuary!')]
          : [],
        obelisks: [
          { id: 'sunspire_obelisk_west', x: 5, y: 7, activated: false, label: 'West Mirror Obelisk', kind: 'obelisk', badge: 'I' },
          { id: 'sunspire_obelisk_north', x: 14, y: 4, activated: false, label: 'Zenith Anchor Obelisk', kind: 'obelisk', badge: 'II' },
          { id: 'sunspire_obelisk_east', x: 22, y: 7, activated: false, label: 'East Mirror Obelisk', kind: 'obelisk', badge: 'III' }
        ]
      },
      spawns: []
    };
  }

  // Stage 4: Apex Sanctuary of Solarius (5/6) — 8-Player Final Raid Boss: Sunspire Archon Solarius (3-Phase!)
  if (stageIndex === 4) {
    const w = 30;
    const h = 20;
    const tiles = makeGrid(w, h, 'sand', 'wall');
    paintRect(tiles, 12, 1, 17, 18, 'stone');
    paintRect(tiles, 4, 4, 25, 15, 'floor_sanctum');
    paintRect(tiles, 10, 5, 19, 14, 'stone');
    tiles[6][7] = 'wall';
    tiles[6][22] = 'wall';
    tiles[14][7] = 'wall';
    tiles[14][22] = 'wall';
    return {
      map: {
        id: zoneId,
        name: 'Apex Sanctuary of Solarius (5/6)',
        subtitle: 'Sunspire Vault Guild Raid (8P) • Final Raid Boss Arena',
        width: w,
        height: h,
        isSafeZone: false,
        isInstance: true,
        spawnX: 15,
        spawnY: 17,
        tiles,
        npcs: [],
        portals: nextZoneId
          ? [
              makeNorthPortal(
                15,
                nextZoneId,
                13,
                15,
                'Vanquish Sunspire Archon Solarius to unlock the 60s Gilded Sunspire Treasury!',
                'Enter Gilded Sunspire Treasury (60s Bonus!)'
              )
            ]
          : [],
        obelisks: []
      },
      spawns: []
    };
  }

  // Stage 5: Gilded Sunspire Treasury (6/6) — 60s Bonus Raid Vault (10 Gilded Sunspire Raid Chests!)
  const w = 26;
  const h = 18;
  const tiles = makeGrid(w, h, 'floor_sanctum', 'wall');
  paintRect(tiles, 3, 3, 22, 14, 'stone');
  paintRect(tiles, 11, 2, 14, 16, 'bridge');
  return {
    map: {
      id: zoneId,
      name: 'Gilded Sunspire Treasury (6/6)',
      subtitle: 'Sunspire Vault Guild Raid (8P) • 60s Raid Bonus Treasury',
      width: w,
      height: h,
      isSafeZone: true,
      isInstance: true,
      spawnX: 13,
      spawnY: 15,
      tiles,
      npcs: [],
      portals: [makeExitPortal(w, h)],
      obelisks: []
    },
    spawns: []
  };
}

export function buildGuildHallMap(
  instanceId: string,
  guildName: string,
  hallUpgrades: readonly GuildHallUpgradeId[] = []
): ZoneBlueprint {
  const w = 20;
  const h = 14;
  const upgradeSet = new Set(hallUpgrades);
  const hallNpcs: NpcState[] = [];
  if (upgradeSet.has('master_forge')) {
    hallNpcs.push({
      id: `${instanceId}_forgemaster`,
      name: 'Guild Forgemaster',
      role: 'blacksmith',
      x: 10,
      y: 3,
      sprite: 'npc_blacksmith',
      dialogue: 'Your guild’s Master Forge burns hot! Temper gear (+1..+10) or apply scrolls right from your Guild Hall.'
    });
  }
  const hallNodes: ResourceNodeState[] = [
    {
      id: `${instanceId}_hearth`,
      kind: 'campfire',
      tierId: 'kitchen_t4',
      name: 'Guild Master Kitchen (Tier 4)',
      x: 6,
      y: 6,
      reqLevel: 1,
      hp: 1,
      maxHp: 1,
      depletedUntil: 0,
      respawnMs: 0
    },
    {
      id: `${instanceId}_anvil`,
      kind: 'anvil',
      tierId: 'foundry_t3',
      name: 'Guild Master Foundry (Tier 3)',
      x: 13,
      y: 6,
      reqLevel: 1,
      hp: 1,
      maxHp: 1,
      depletedUntil: 0,
      respawnMs: 0
    }
  ];
  if (upgradeSet.has('alchemy_cauldron')) {
    hallNodes.push({
      id: `${instanceId}_cauldron`,
      kind: 'cauldron',
      tierId: 'cauldron',
      name: 'Guild Alchemy Cauldron (+10% Herblore XP)',
      x: 5,
      y: 9,
      reqLevel: 1,
      hp: 1,
      maxHp: 1,
      depletedUntil: 0,
      respawnMs: 0
    });
  }
  if (upgradeSet.has('runic_altar')) {
    hallNodes.push({
      id: `${instanceId}_altar`,
      kind: 'rune_altar',
      tierId: 'rune_altar',
      name: 'Guild Arcane Altar (+10% Enchanting XP)',
      x: 14,
      y: 9,
      reqLevel: 1,
      hp: 1,
      maxHp: 1,
      depletedUntil: 0,
      respawnMs: 0
    });
  }
  const blueprint = makeInteriorRoom(
    instanceId,
    `${guildName} Guild Hall`,
    'Private Guild Sanctuary • Hearth, Anvil, Sparring Dummy & Unlocked Guild Stations',
    w,
    h,
    'stone',
    26,
    18,
    (tiles) => {
      // Grand central timber carpet & marble sanctuary dais
      paintRect(tiles, 8, 3, 11, 12, 'bridge');
      paintRect(tiles, 4, 4, 15, 7, 'floor_sanctum');
      // Central hearth fountain/brazier centerpiece
      tiles[5][9] = 'fountain';
      tiles[5][10] = 'fountain';
      // Corner banner pillars
      tiles[3][3] = 'wall';
      tiles[3][16] = 'wall';
      tiles[10][3] = 'wall';
      tiles[10][16] = 'wall';
    },
    hallNpcs,
    hallNodes
  );
  blueprint.map.isInstance = true;
  blueprint.spawns = [{ templateId: 'training_dummy', x: 15, y: 11 }];
  return blueprint;
}

/**
 * 1-player Starloom Monolith Mirror Sanctum instance for the Lv.70 3rd Job Awakening Trial.
 * Exit portal begins locked until the player defeats their awakened Class Phantom boss.
 */
export function createThirdJobMirrorTrialMap(
  zoneId: string,
  subClass: SubClassId,
  phantomTemplateId: string,
  thirdJobName: string
): ZoneBlueprint {
  const w = 20;
  const h = 16;
  const tiles = makeGrid(w, h, 'floor_sanctum', 'wall');
  paintRect(tiles, 3, 3, w - 4, h - 4, 'stone');
  paintRect(tiles, 6, 4, 13, 11, 'floor_sanctum');
  paintRect(tiles, 8, 2, 11, 13, 'bridge');
  // Four Starloom Monolith resonance pillars framing the dueling court
  tiles[4][4] = 'wall';
  tiles[4][15] = 'wall';
  tiles[11][4] = 'wall';
  tiles[11][15] = 'wall';

  return {
    map: {
      id: zoneId,
      name: `Mirror Sanctum — ${thirdJobName}`,
      subtitle: 'Lv.70 3rd Job Awakening Trial • Defeat Your Awakened Class Phantom',
      width: w,
      height: h,
      isSafeZone: false,
      isInstance: true,
      spawnX: 10,
      spawnY: 13,
      tiles,
      npcs: [],
      portals: [
        {
          id: `portal_mirror_exit_${subClass}`,
          x: 10,
          y: 1,
          label: 'Return to Sunscorched Dunes (Nomad Sage Zahra)',
          targetZoneId: 'sunscorched_dunes',
          targetX: 8,
          targetY: 8,
          edge: 'north',
          style: 'orb',
          locked: true,
          lockedHint: `Defeat the ${thirdJobName} Phantom to unseal the Starloom Monolith exit!`
        }
      ],
      obelisks: []
    },
    spawns: [{ templateId: phantomTemplateId, x: 10, y: 5 }]
  };
}


