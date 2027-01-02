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
  paintRect(tiles, 21, 5, 22, 31, 'stone');
  paintRect(tiles, 0, 15, 43, 16, 'stone');
  paintRect(tiles, 4, 0, 5, 15, 'stone');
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

  // Ornamental courtyard trees flanking Adventurers' Hall (all other town park trees are choppable!)
  const parkTrees: Array<[number, number]> = [
    [25, 2],
    [26, 2]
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
        },
        makeTreeNode('tree_valenhold_oak_1', 'oak_tree', 2, 6, 'Town Park Oak (Lv.1)'),
        makeTreeNode('tree_valenhold_oak_2', 'oak_tree', 2, 11, 'Town Park Oak (Lv.1)'),
        makeTreeNode('tree_valenhold_oak_3', 'oak_tree', 10, 2, 'North Terrace Oak (Lv.1)'),
        makeTreeNode('tree_valenhold_oak_4', 'oak_tree', 17, 2, 'North Terrace Oak (Lv.1)'),
        makeTreeNode('tree_valenhold_oak_5', 'oak_tree', 41, 2, 'East Garden Oak (Lv.1)'),
        makeTreeNode('tree_valenhold_oak_6', 'oak_tree', 41, 12, 'East Road Oak (Lv.1)'),
        makeTreeNode('tree_valenhold_oak_7', 'oak_tree', 12, 29, 'South Park Oak (Lv.1)'),
        makeTreeNode('tree_valenhold_oak_8', 'oak_tree', 42, 23, 'Barracks Oak (Lv.1)')
      ],
      portals: [
        // 5 Overworld Road Transitions
        {
          id: 'portal_to_mirrorlake',
          x: 1,
          y: 15,
          label: 'Mirrorlake Harbor & Shores (Coastal Pier)',
          targetZoneId: 'mirrorlake',
          targetX: 29,
          targetY: 10,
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
          targetX: 26,
          targetY: 29,
          rect: { minX: 33.9, maxX: 36.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_to_meadows',
          x: 42,
          y: 15,
          label: 'Whispering Meadows (Lv. 1–8 & Runner’s Trail)',
          targetZoneId: 'meadows',
          targetX: 3,
          targetY: 22,
          rect: { minX: 43.1, maxX: 44, minY: 14.9, maxY: 17.1 },
          edge: 'east',
          style: 'path'
        },
        {
          id: 'portal_to_ruins',
          x: 21,
          y: 30,
          label: 'Ashen Ruins (Lv. 41–50)',
          targetZoneId: 'ruins',
          targetX: 11,
          targetY: 2,
          rect: { minX: 20.9, maxX: 23.1, minY: 31.1, maxY: 32 },
          edge: 'south',
          style: 'path',
          minLevel: 35,
          lockedHint: 'Ashen Ruins (Lv.41–50) requires Level 35! Train across the Heartland and Goblin Outpost first.'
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
  const w = 68;
  const h = 46;
  // Natural mossy valley cliffs & sparkling southern creek
  const tiles = makeGrid(w, h, 'grass', 'cliff');
  paintRect(tiles, 1, 45, 53, 45, 'water');
  paintRect(tiles, 58, 45, 66, 45, 'water');

  // ── 1. Carved Hidden Copper Quarry Cove (NW Cliff Amphitheater) & NE Acorn Ridge Bluff ──
  // NW Cliff Amphitheater framing a rugged fractured stone quarry floor (x=3..9, y=2..5)
  paintRect(tiles, 1, 1, 11, 1, 'cliff');
  paintRect(tiles, 1, 2, 2, 5, 'cliff');
  paintRect(tiles, 10, 2, 11, 3, 'cliff');
  paintRect(tiles, 3, 2, 9, 5, 'stone');
  tiles[5][3] = 'grass';
  tiles[5][9] = 'grass';
  paintWindingPath(tiles, [
    [5, 6],
    [6, 8]
  ], 2, 'path');

  // NE Acorn Ridge Rocky Highland Bluff overlooking the untamed birch & boar woods
  paintRect(tiles, 61, 1, 66, 2, 'cliff');
  paintRect(tiles, 64, 3, 66, 4, 'cliff');
  paintRect(tiles, 59, 3, 63, 5, 'stone');
  tiles[5][59] = 'grass';
  tiles[3][59] = 'grass';

  // Scenic corner shoreline bends
  paintRect(tiles, 1, 43, 3, 44, 'water');
  paintRect(tiles, 63, 44, 66, 44, 'water');

  // ── 2. One True Winding King's Road & Two Regional Forks (wild open meadow off-road!) ──
  // Main Valenhold -> Old Mill Crossroads -> Sunlit Brook Bridge -> Briarwood Thicket trade road
  paintWindingPath(tiles, [
    [1, 22],
    [10, 21],
    [18, 22],
    [26, 22],
    [34, 22],
    [43, 22],
    [51, 23],
    [59, 21],
    [66, 22]
  ], 2, 'path');

  // North Regional Fork climbing from Old Mill Crossroads past Watchtower Ruins toward Sunbrook Crossing
  paintWindingPath(tiles, [
    [31, 20],
    [31, 13],
    [30, 6],
    [31, 0]
  ], 2, 'path');

  // Southeast Frontier Trail branching softly off the King's Road toward Blightwood Glade
  paintWindingPath(tiles, [
    [49, 24],
    [53, 30],
    [55, 37],
    [55, 44]
  ], 1, 'path');

  // Subtle short worn footpath touches beside off-road bridges, Runner's Trail & Angler's Jetty (wild grass everywhere else!)
  paintRect(tiles, 35, 10, 39, 10, 'path');
  paintRect(tiles, 37, 35, 40, 35, 'path');
  paintRect(tiles, 14, 16, 20, 16, 'path');
  paintRect(tiles, 20, 13, 20, 16, 'path');
  paintRect(tiles, 14, 13, 20, 13, 'path');
  paintRect(tiles, 14, 13, 14, 16, 'path');

  // ── 3. Central Landmark: Old Millhouse, Country Dirt Crossroads & Ancient Watchtower Ruins ──
  // Warm beaten-earth crossroads clearing (zero random city-brick island in the meadow!)
  paintOrganicEllipse(tiles, 31.5, 22.5, 4.0, 2.8, 'path');
  // Enterable Old Millhouse (3x2 timber granary just west of Old Mill Crossroads) + earthen mill yard
  paintRect(tiles, 23, 20, 28, 21, 'path');
  paintRect(tiles, 24, 18, 26, 19, 'wall');
  // Weathered Watchtower Stone Ruins just north of the crossroads (crumbling stone walls + rocky floor)
  paintOrganicEllipse(tiles, 31.5, 16.0, 3.0, 2.2, 'stone');
  tiles[14][29] = 'wall';
  tiles[14][30] = 'wall';
  tiles[14][33] = 'wall';
  tiles[14][34] = 'wall';
  tiles[15][29] = 'wall';
  tiles[15][34] = 'wall';
  tiles[17][29] = 'wall';
  tiles[17][34] = 'wall';

  // ── 4. Organic Southwest Slime Lagoon, Sandy Cove & Angler's Jetty (Lv.1–2) ──
  paintOrganicEllipse(tiles, 13.5, 34.5, 5.1, 4.3, 'sand');
  paintOrganicEllipse(tiles, 13.5, 34.5, 4.1, 3.5, 'water');
  // Keep Slime Crack lair entry at (12, 29) & north Sunleaf bank crisp on grassy turf
  paintRect(tiles, 8, 28, 16, 30, 'grass');
  // Wooden angler's jetty jutting into Slime Lagoon from the east shore + short bank approach
  tiles[34][17] = 'bridge';
  tiles[34][18] = 'bridge';
  tiles[34][19] = 'path';

  // ── 5. Northern Waterfall Cliff & Meandering Sunlit Brook (Natural Divide: Slimes W vs Boars E) ──
  // Northern rocky cliff shelf immediately north of the plunge pool -> triggers live animated waterfall!
  tiles[1][37] = 'cliff';
  tiles[1][38] = 'cliff';
  // Upper plunge pool & winding upper reach
  paintRect(tiles, 37, 2, 38, 12, 'water');
  paintRect(tiles, 38, 12, 39, 14, 'water');
  // Mid bend curving gracefully east around Old Mill Crossroads
  paintRect(tiles, 38, 14, 40, 15, 'water');
  paintRect(tiles, 39, 15, 40, 29, 'water');
  // Lower bend flowing into the southern meadow creek
  paintRect(tiles, 38, 29, 40, 30, 'water');
  paintRect(tiles, 38, 30, 39, 45, 'water');

  // Three handcrafted wooden bridges crossing Sunlit Brook
  paintRect(tiles, 37, 10, 38, 11, 'bridge'); // North Waterfall Footbridge (Clover Glade <-> Acorn Ridge)
  paintRect(tiles, 39, 22, 40, 23, 'bridge'); // King's Road Main Bridge
  paintRect(tiles, 38, 35, 39, 36, 'bridge'); // South Fisherman's Crossing (Slime Pond <-> Tuskroot Orchard)

  // Mossy old orchard boundary wall ruins in Southeast Tuskroot Orchard (shady wild turf, no brick slab!)
  tiles[31][56] = 'wall';
  tiles[31][57] = 'wall';
  tiles[32][57] = 'wall';

  // ── 6. Open West (Valenhold), East (Briarwood), North (Sunbrook Crossing) & Southeast (Blightwood Glade) Road Mouths ──
  tiles[22][0] = 'path';
  tiles[23][0] = 'path';
  tiles[22][67] = 'path';
  tiles[23][67] = 'path';
  tiles[0][31] = 'path';
  tiles[0][32] = 'path';
  tiles[45][55] = 'path';
  tiles[45][56] = 'path';
  tiles[44][55] = 'path';
  tiles[44][56] = 'path';

  return {
    map: {
      id: 'meadows',
      name: 'Whispering Meadows',
      subtitle: 'Era 1 Heartland Valley • Lv. 1–8 Slime Lagoon, Hidden Copper Quarry, Waterfall Brook & Boar Thickets',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 3,
      spawnY: 22,
      tiles,
      npcs: [
        {
          id: 'npc_miller_tobias',
          name: 'Miller Tobias',
          role: 'explorer',
          x: 33,
          y: 21,
          sprite: 'npc_merchant',
          dialogue:
            'Thank the stars, an adventurer! Gnawers overran the Old Mill Cellar right behind me, and something glittering crawled out of the Slime Crack by the pond!'
        },
        {
          id: 'npc_goblin_snag',
          name: 'Sneaky Snag',
          role: 'explorer',
          x: 23,
          y: 18,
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
          x: 17,
          y: 8,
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
          y: 16,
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
          x: 20,
          y: 16,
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
          x: 17,
          y: 13,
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
          x: 20,
          y: 11,
          reqLevel: 8,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        // ── Ecological Foraging: Sunleaf strictly down by waterbanks & waterfall spray; Moonpetal in shaded ruins! ──
        {
          id: 'herb_sunleaf_meadow_1',
          kind: 'herb_patch',
          tierId: 'sunleaf_patch',
          name: 'Lagoon Bank Sunleaf (Lv.1)',
          x: 9,
          y: 30,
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
          x: 35,
          y: 4,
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
          x: 36,
          y: 33,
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
          x: 28,
          y: 15,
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
          x: 58,
          y: 39,
          reqLevel: 12,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        // ── Hidden Quarry & Ridge Mining: Copper Veins tucked inside carved cliff rockfaces! ──
        {
          id: 'ore_meadow_copper_1',
          kind: 'ore_vein',
          tierId: 'copper_vein',
          name: 'Hidden Quarry Copper Seam (Lv.1)',
          x: 4,
          y: 2,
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
          name: 'Hidden Quarry Copper Seam (Lv.1)',
          x: 8,
          y: 2,
          reqLevel: 1,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 16_000
        },
        {
          id: 'ore_meadow_copper_3',
          kind: 'ore_vein',
          tierId: 'copper_vein',
          name: 'Quarry Wall Copper Vein (Lv.1)',
          x: 3,
          y: 4,
          reqLevel: 1,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 16_000
        },
        {
          id: 'ore_meadow_copper_4',
          kind: 'ore_vein',
          tierId: 'copper_vein',
          name: 'Acorn Bluff Copper Vein (Lv.1)',
          x: 62,
          y: 4,
          reqLevel: 1,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 16_000
        },
        // ── Quiet Fishing Coves ──
        {
          id: 'fish_meadow_pond_1',
          kind: 'fishing_spot',
          tierId: 'net_fish',
          name: 'Slime Lagoon Shoal (Lv.1 • Net)',
          x: 16,
          y: 34,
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
          x: 40,
          y: 27,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        // ── Ecological Woodland Groves: Oaks in sunlit stands & Tuskroot Boar Thicket, Birches on NE Highland Ridge, Willows strictly on Waterbanks! ──
        // West Clover Glade Oak Stand
        makeTreeNode('tree_meadow_oak_1', 'oak_tree', 5, 11, 'Clover Grove Oak (Lv.1)'),
        makeTreeNode('tree_meadow_oak_2', 'oak_tree', 7, 15, 'Clover Grove Oak (Lv.1)'),
        makeTreeNode('tree_meadow_oak_3', 'oak_tree', 12, 14, 'Clover Trail Oak (Lv.1)'),
        makeTreeNode('tree_meadow_oak_4', 'oak_tree', 22, 6, 'Northfield Oak (Lv.1)'),
        makeTreeNode('tree_meadow_oak_5', 'oak_tree', 26, 6, 'Northfield Oak (Lv.1)'),
        makeTreeNode('tree_meadow_oak_6', 'oak_tree', 5, 26, 'Lagoon Edge Oak (Lv.1)'),
        makeTreeNode('tree_meadow_oak_7', 'oak_tree', 25, 29, 'South Clearing Oak (Lv.1)'),
        makeTreeNode('tree_meadow_oak_8', 'oak_tree', 29, 40, 'South Meadow Oak (Lv.1)'),
        // East Tuskroot Acorn Thicket (dense shaded oak grove where Wild Boars forage!)
        makeTreeNode('tree_meadow_oak_9', 'oak_tree', 43, 6, 'Acorn Ridge Oak (Lv.1)'),
        makeTreeNode('tree_meadow_oak_10', 'oak_tree', 48, 17, 'Acorn Thicket Oak (Lv.1)'),
        makeTreeNode('tree_meadow_oak_11', 'oak_tree', 44, 28, 'Tuskroot Oak (Lv.1)'),
        makeTreeNode('tree_meadow_oak_12', 'oak_tree', 50, 32, 'Tuskroot Oak (Lv.1)'),
        makeTreeNode('tree_meadow_oak_13', 'oak_tree', 61, 41, 'Orchard Fringe Oak (Lv.1)'),
        // NE Highland Silver Birch Ridge (clustered along the elevated rocky northeastern hills!)
        makeTreeNode('tree_meadow_birch_1', 'birch_tree', 55, 5, 'Highland Silver Birch (Lv.12)'),
        makeTreeNode('tree_meadow_birch_2', 'birch_tree', 58, 6, 'Acorn Bluff Birch (Lv.12)'),
        makeTreeNode('tree_meadow_birch_3', 'birch_tree', 63, 14, 'East Ridge Birch (Lv.12)'),
        makeTreeNode('tree_meadow_birch_4', 'birch_tree', 62, 26, 'East Slope Birch (Lv.12)'),
        // Shoreline Weeping Willows (exclusively draping over Slime Lagoon & Sunlit Brook waterbanks!)
        makeTreeNode('tree_meadow_willow_1', 'willow_tree', 8, 38, 'Lagoon Bank Willow (Lv.25)'),
        makeTreeNode('tree_meadow_willow_2', 'willow_tree', 35, 31, 'Brookside Willow (Lv.25)'),
        makeTreeNode('tree_meadow_willow_brook', 'willow_tree', 36, 18, 'Sunlit Brook Willow (Lv.25)'),
        makeTreeNode('tree_meadow_willow_4', 'willow_tree', 41, 13, 'Waterfall Reach Willow (Lv.25)'),
        {
          id: 'campfire_meadow_crossroads',
          kind: 'campfire',
          tierId: 'campfire',
          name: 'Wayfarer Campfire',
          x: 29,
          y: 20,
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
          y: 22,
          label: 'Valenhold Haven (Town)',
          targetZoneId: 'valenhold',
          targetX: 41,
          targetY: 15,
          rect: { minX: 0, maxX: 0.9, minY: 21.9, maxY: 24.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_meadows_briarwood',
          x: 66,
          y: 22,
          label: 'Briarwood Thicket (Lv. 9–16)',
          targetZoneId: 'briarwood_thicket',
          targetX: 2,
          targetY: 20,
          rect: { minX: 67.1, maxX: 68, minY: 21.9, maxY: 24.1 },
          edge: 'east',
          style: 'path'
        },
        {
          id: 'portal_meadows_sunbrook',
          x: 31,
          y: 1,
          label: 'Sunbrook Crossing (Lv. 4–10)',
          targetZoneId: 'sunbrook_crossing',
          targetX: 26,
          targetY: 31,
          rect: { minX: 30.9, maxX: 33.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_meadows_blightwood',
          x: 55,
          y: 44,
          label: 'Blightwood Glade (Lv. 13–18)',
          targetZoneId: 'blightwood_glade',
          targetX: 18,
          targetY: 2,
          rect: { minX: 54.9, maxX: 57.1, minY: 45.1, maxY: 46 },
          edge: 'south',
          style: 'path'
        },
        // Enterable Micro-Lair Portals
        {
          id: 'portal_enter_lair_slime_crack',
          x: 12,
          y: 29,
          label: 'Slime Crack (Lv. 2–5 Lair)',
          targetZoneId: 'lair_slime_crack',
          targetX: 10,
          targetY: 12,
          rect: { minX: 11.6, maxX: 13.4, minY: 28.6, maxY: 29.8 },
          style: 'lair'
        },
        {
          id: 'portal_enter_lair_mill_cellar',
          x: 31,
          y: 15,
          label: 'Old Mill Cellar (Lv. 3–5 Lair)',
          targetZoneId: 'lair_mill_cellar',
          targetX: 9,
          targetY: 11,
          rect: { minX: 30.5, maxX: 32.5, minY: 14.5, maxY: 15.7 },
          style: 'lair'
        },
        {
          id: 'portal_enter_meadows_old_mill',
          x: 25,
          y: 20,
          label: 'The Old Millhouse',
          targetZoneId: 'meadows_old_mill',
          targetX: 6.5,
          targetY: 8,
          rect: { minX: 25.0, maxX: 26.0, minY: 19.95, maxY: 20.55 },
          edge: 'north',
          style: 'door'
        }
      ]
    },
    spawns: [
      // Pocket 1 — Slime Pond & Brook Shallows (SW, Lv.1–2 • 5 Emerald Slimes)
      { templateId: 'emerald_slime', x: 8, y: 34 },
      { templateId: 'emerald_slime', x: 11, y: 40 },
      { templateId: 'emerald_slime', x: 15, y: 28 },
      { templateId: 'emerald_slime', x: 21, y: 31 },
      { templateId: 'emerald_slime', x: 24, y: 38 },

      // Pocket 2 — Clover Meadow & Sunlit Glade (NW, Lv.1–3 • 3 Emerald Slimes + 5 Lv.3 Meadow Boarlings)
      { templateId: 'emerald_slime', x: 8, y: 12 },
      { templateId: 'emerald_slime', x: 13, y: 7 },
      { templateId: 'emerald_slime', x: 12, y: 17 },
      { templateId: 'meadow_boarlet', x: 19, y: 13 },
      { templateId: 'meadow_boarlet', x: 24, y: 9 },
      { templateId: 'meadow_boarlet', x: 46, y: 8 },
      { templateId: 'meadow_boarlet', x: 47, y: 15 },
      { templateId: 'meadow_boarlet', x: 46, y: 31 },

      // Pocket 3 — Acorn Ridge (NE across Sunlit Brook, Lv.5–7 • 3 Wild Boars)
      { templateId: 'wild_boar', x: 52, y: 7 },
      { templateId: 'wild_boar', x: 59, y: 13 },
      { templateId: 'wild_boar', x: 61, y: 8 },

      // Pocket 4 — Tuskroot Orchard & Muddy Wallows (SE across Sunlit Brook, Lv.5–8 • 4 Wild Boars)
      { templateId: 'wild_boar', x: 53, y: 29 },
      { templateId: 'wild_boar', x: 50, y: 38 },
      { templateId: 'wild_boar', x: 59, y: 33 },
      { templateId: 'wild_boar', x: 61, y: 38 }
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

  // Open North (Valenhold), East (Sunken Catacombs), and South (Ashen Citadel) gates
  tiles[0][11] = 'stone';
  tiles[0][12] = 'stone';
  tiles[8][25] = 'stone';
  tiles[9][25] = 'stone';
  tiles[10][25] = 'stone';
  tiles[19][11] = 'stone';
  tiles[19][12] = 'stone';

  return {
    map: {
      id: 'ruins',
      name: 'Ashen Ruins',
      subtitle: 'Era 3 Warfront Battlegrounds • Lv. 41–50 Orc Marauders & Ember Imps',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 11,
      spawnY: 2,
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
            'Hold the line, adventurer! The Ashen Ruins are only the outer courtyard—beyond the southern breach lies Ashen Citadel and the Emberforged Titan.'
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
        },
        {
          id: 'ore_mithril_ruins_1',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'Mithril Vein (Lv.5)',
          x: 19,
          y: 15,
          reqLevel: 5,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 22_000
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
  const w = 32;
  const h = 22;
  // Compact, super-lush alpine cove: mossy cliffs North/East + crystal lake opening West/South
  const tiles = makeGrid(w, h, 'grass', 'cliff');
  paintRect(tiles, 0, 1, 0, 21, 'water');
  paintRect(tiles, 0, 21, 25, 21, 'water');

  // Intimate organic crescent coastal harbor bay with sandy beach, willow headlands & western opening to Sapphire Strait
  paintRect(tiles, 3, 4, 21, 17, 'water');
  // Open Sapphire Strait sea channel connecting Mirrorlake Harbor directly to the western sea (Starfall Isle crossing)
  paintRect(tiles, 0, 13, 3, 15, 'water');
  paintRect(tiles, 3, 4, 5, 5, 'grass');
  tiles[6][3] = 'grass';
  paintRect(tiles, 19, 4, 21, 5, 'grass');
  tiles[6][21] = 'grass';
  paintRect(tiles, 3, 16, 6, 17, 'sand');
  paintRect(tiles, 7, 17, 12, 18, 'sand');
  paintRect(tiles, 19, 16, 21, 17, 'grass');
  tiles[15][21] = 'grass';
  paintRect(tiles, 8, 4, 11, 5, 'grass');

  // Natural gently winding lakeside walking trail from Valenhold West Gate to Barnaby's Boathouse,
  // Mirrorlake Harbor Pier, and curving smoothly around the cove (zero rigid 90° box-grid!)
  paintWindingPath(tiles, [
    [31, 10],
    [27, 10],
    [23, 10]
  ], 2, 'path');
  paintWindingPath(tiles, [
    [23, 9],
    [23, 4],
    [18, 2],
    [9, 3]
  ], 1, 'path');
  paintWindingPath(tiles, [
    [23, 12],
    [23, 18],
    [15, 19],
    [9, 18]
  ], 1, 'path');

  // Cozy packed-earth lakeside hearth clearing seamlessly connected to East Pier (no random brick slab!)
  paintOrganicEllipse(tiles, 27.0, 14.5, 2.7, 2.2, 'path');
  paintWindingPath(tiles, [
    [23, 12],
    [26, 14]
  ], 2, 'path');

  // Barnaby's Boathouse (solid 3x2 lakeside cabin tucked right behind Old Barnaby) + cozy earthen porch
  paintRect(tiles, 24, 5, 26, 6, 'wall');
  paintRect(tiles, 23, 7, 27, 8, 'path');

  // Four handcrafted timber piers extending cleanly into Mirrorlake Bay
  // Mirrorlake Harbor Pier (x=15..22, y=10..11) — Starfall Caravel moors broadside north in open water (x=14..19, y=7..9)!
  paintRect(tiles, 15, 10, 22, 11, 'bridge'); // East Harbor & Fishing Pier (Caravel Landing, Rod Pool & Net Shoal)
  paintRect(tiles, 9, 5, 10, 7, 'bridge'); // North Cove Pier (Fly Eddy & Harpoon Deep — clear of Caravel bowsprit)
  paintRect(tiles, 8, 15, 9, 17, 'bridge'); // South Lilypad & Starlight Pier
  paintRect(tiles, 3, 10, 5, 11, 'bridge'); // West Marsh Pier (Spear Dropoff)
  tiles[10][2] = 'path';
  tiles[11][2] = 'path';

  // Open East portal gap returning directly to Valenhold Haven West Gate
  tiles[10][31] = 'path';
  tiles[11][31] = 'path';

  return {
    map: {
      id: 'mirrorlake',
      name: 'Mirrorlake Shores',
      subtitle: "Coastal Harbor & Cove • Caravel Pier, Barnaby's Boathouse & Fishing Piers",
      width: w,
      height: h,
      isSafeZone: true,
      spawnX: 29,
      spawnY: 10,
      tiles,
      npcs: [
        {
          id: 'npc_angler',
          name: 'Old Barnaby the Angler',
          role: 'skilling_vendor',
          x: 24,
          y: 9,
          sprite: 'npc_angler',
          dialogue:
            'Tight lines, traveler! Just off the Starfall Caravel? Follow the road straight east into Valenhold Haven, or cast off all four piers around Mirrorlake Bay!'
        }
      ],
      resourceNodes: [
        {
          id: 'fish_mirror_shallow_1',
          kind: 'fishing_spot',
          tierId: 'shallow_fish',
          name: 'Rod Pool (Lv.1 • Rod)',
          x: 20,
          y: 9,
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
          x: 20,
          y: 12,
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
          x: 8,
          y: 6,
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
          x: 7,
          y: 15,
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
          x: 6,
          y: 10,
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
          x: 9,
          y: 8,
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
          x: 5,
          y: 12,
          reqLevel: 1,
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
          x: 27,
          y: 14,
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
          x: 25,
          y: 18,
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
          x: 4,
          y: 4,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 14_000
        },
        // Lively Shoreline Timber Mix (Oak Lv.1, Silver Birch Lv.12 & Waterside Willows Lv.25 — every tree on dry land!)
        makeTreeNode('tree_mirror_willow_1', 'willow_tree', 20, 17, 'Shoreline Willow (Lv.25)'),
        makeTreeNode('tree_mirror_willow_2', 'willow_tree', 4, 18, 'Cove Willow (Lv.25)'),
        makeTreeNode('tree_mirror_willow_3', 'willow_tree', 20, 4, 'North Point Willow (Lv.25)'),
        makeTreeNode('tree_mirror_willow_4', 'willow_tree', 28, 18, 'South Bank Willow (Lv.25)'),
        makeTreeNode('tree_mirror_oak_1', 'oak_tree', 3, 2, 'Lakeside Oak (Lv.1)'),
        makeTreeNode('tree_mirror_oak_2', 'oak_tree', 18, 1, 'North Ridge Oak (Lv.1)'),
        makeTreeNode('tree_mirror_oak_3', 'oak_tree', 28, 3, 'East Terrace Oak (Lv.1)'),
        makeTreeNode('tree_mirror_oak_4', 'oak_tree', 29, 8, 'Trailhead Oak (Lv.1)'),
        makeTreeNode('tree_mirror_birch_1', 'birch_tree', 29, 4, 'Alpine Silver Birch (Lv.12)'),
        makeTreeNode('tree_mirror_birch_2', 'birch_tree', 15, 20, 'Shore Silver Birch (Lv.12)'),
        {
          id: 'wayfare_mirrorlake_pier',
          kind: 'wayfaring_course',
          tierId: 'wayfaring_course',
          name: 'Mirrorlake Shore Pier Vault (Lv.5)',
          x: 2,
          y: 8,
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
          x: 11,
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
          x: 14,
          y: 18,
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
          x: 30,
          y: 10,
          label: 'Valenhold Haven • West Gate',
          targetZoneId: 'valenhold',
          targetX: 2,
          targetY: 15,
          rect: { minX: 31.1, maxX: 32, minY: 9.9, maxY: 12.1 },
          edge: 'east',
          style: 'path'
        },
        {
          id: 'portal_enter_mirrorlake_boathouse',
          x: 25,
          y: 7,
          label: "Barnaby's Boathouse",
          targetZoneId: 'mirrorlake_boathouse',
          targetX: 7.5,
          targetY: 9,
          rect: { minX: 25.0, maxX: 26.0, minY: 6.95, maxY: 7.55 },
          edge: 'north',
          style: 'door'
        },
        {
          id: 'portal_mirrorlake_starlight',
          x: 8,
          y: 15,
          label: 'Starlight Cove (Quest Zone)',
          targetZoneId: 'starlight_cove',
          targetX: 11,
          targetY: 12,
          rect: { minX: 8.0, maxX: 10.0, minY: 14.8, maxY: 15.7 },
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
  const w = 54;
  const h = 32;
  // Expansive sunlit woodland forest with mossy cliffs, waterfall silver stream & timber camp!
  const tiles = makeGrid(w, h, 'grass', 'cliff');

  // Winding woodland logging road connecting Valenhold (S) -> Rowan's Camp -> Ironpeak Shafts (W) & Sunbrook (E)
  // Deep timberlands remain untamed mossy forest floor instead of an artificial loop highway!
  paintWindingPath(tiles, [
    [26, 31],
    [25, 24],
    [26, 16]
  ], 2, 'path');
  paintWindingPath(tiles, [
    [0, 10],
    [9, 11],
    [18, 12],
    [25, 15]
  ], 2, 'path');
  paintWindingPath(tiles, [
    [26, 16],
    [34, 16],
    [43, 17],
    [53, 16]
  ], 2, 'path');

  // Central Woodcutter Camp packed-earth clearing around Forester Rowan & Hearth + north logging trail through camp archway
  paintOrganicEllipse(tiles, 25.5, 15.6, 4.6, 3.0, 'path');
  paintRect(tiles, 26, 10, 27, 13, 'path');

  // Tranquil NW cliff-fed woodland spring lagoon & northern waterfall pouring into Silver Stream!
  paintRect(tiles, 1, 1, 7, 1, 'cliff');
  paintOrganicEllipse(tiles, 4.5, 3.5, 3.8, 2.3, 'water');
  // Northern Waterfall Cliff feeding the meandering Silver Stream
  tiles[1][33] = 'cliff';
  tiles[1][34] = 'cliff';
  paintRect(tiles, 33, 2, 34, 14, 'water');
  paintRect(tiles, 34, 14, 35, 18, 'water');
  paintRect(tiles, 33, 18, 34, 31, 'water');
  // Three wooden footbridges across Whisperwood Stream (+ tiny worn bank landings on off-road footbridges)
  paintRect(tiles, 32, 6, 35, 6, 'path');
  paintRect(tiles, 32, 24, 35, 24, 'path');
  paintRect(tiles, 33, 6, 34, 7, 'bridge');
  paintRect(tiles, 33, 16, 35, 17, 'bridge');
  paintRect(tiles, 33, 24, 34, 25, 'bridge');

  // Open South (Valenhold), West (Ironpeak Deep Shafts), and East (Sunbrook Crossing) road mouths
  tiles[31][26] = 'path';
  tiles[31][27] = 'path';
  tiles[10][0] = 'path';
  tiles[11][0] = 'path';
  tiles[16][53] = 'path';
  tiles[17][53] = 'path';

  return {
    map: {
      id: 'whisperwood',
      name: 'Whisperwood Grove',
      subtitle: 'Peaceful Forest • Sunlit Timberlands, Silver Stream & Rowan’s Logging Camp',
      width: w,
      height: h,
      isSafeZone: true,
      spawnX: 26,
      spawnY: 29,
      tiles,
      npcs: [
        {
          id: 'npc_woodsman',
          name: 'Forester Rowan',
          role: 'skilling_vendor',
          x: 28,
          y: 14,
          sprite: 'npc_woodsman',
          dialogue:
            'Keep your blade sharp! Fell Oak, Silver Birch, Weeping Willow, and Ancient Elderwood across the stream, or duck into the Mossy Tree Hollow up on the northeast ridge for a quick woodland tussle.'
        }
      ],
      resourceNodes: [
        {
          id: 'farm_whisperwood_glade',
          kind: 'farm_plot',
          tierId: 'farm_plot',
          name: 'Forest Loam Plot (Lv.18)',
          x: 14,
          y: 17,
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
          x: 20,
          y: 17,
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
          x: 26,
          y: 17,
          reqLevel: 18,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        // Era 1 Oak Trees (Lv.1 — West Glade & Sunlit Trails)
        makeTreeNode('tree_oak_1', 'oak_tree', 6, 14, 'Oak Tree (Lv.1)'),
        makeTreeNode('tree_oak_2', 'oak_tree', 15, 13, 'Oak Tree (Lv.1)'),
        makeTreeNode('tree_oak_3', 'oak_tree', 16, 27, 'Oak Tree (Lv.1)'),
        makeTreeNode('tree_oak_4', 'oak_tree', 4, 18, 'West Glade Oak (Lv.1)'),
        makeTreeNode('tree_oak_5', 'oak_tree', 7, 27, 'South Clearing Oak (Lv.1)'),
        makeTreeNode('tree_oak_6', 'oak_tree', 18, 20, 'Camp Trail Oak (Lv.1)'),
        makeTreeNode('tree_oak_7', 'oak_tree', 4, 23, 'Mossy Hollow Oak (Lv.1)'),
        makeTreeNode('tree_oak_8', 'oak_tree', 20, 28, 'South Gate Oak (Lv.1)'),
        // Era 1 Silver Birch (Lv.12 — Central & North Ridges)
        makeTreeNode('tree_birch_1', 'birch_tree', 7, 21, 'Silver Birch (Lv.12)'),
        makeTreeNode('tree_birch_2', 'birch_tree', 22, 7, 'Silver Birch (Lv.12)'),
        makeTreeNode('tree_birch_3', 'birch_tree', 29, 9, 'Silver Birch (Lv.12)'),
        makeTreeNode('tree_birch_4', 'birch_tree', 18, 4, 'North Ridge Birch (Lv.12)'),
        makeTreeNode('tree_birch_5', 'birch_tree', 46, 26, 'East Trail Birch (Lv.12)'),
        makeTreeNode('tree_birch_6', 'birch_tree', 38, 12, 'Stream Bend Birch (Lv.12)'),
        // Era 2 Weeping Willow (Lv.25 — Along the Silver Stream)
        makeTreeNode('tree_willow_1', 'willow_tree', 31, 4, 'Weeping Willow (Lv.25)'),
        makeTreeNode('tree_willow_2', 'willow_tree', 36, 20, 'Weeping Willow (Lv.25)'),
        makeTreeNode('tree_willow_3', 'willow_tree', 36, 11, 'Stream Bank Willow (Lv.25)'),
        makeTreeNode('tree_willow_4', 'willow_tree', 31, 27, 'Lower Stream Willow (Lv.25)'),
        // Era 3 Ancient Elderwood (Lv.55 — East Elderwood Ridge)
        makeTreeNode('tree_elder_1', 'elderwood_tree', 45, 10, 'Ancient Elderwood (Lv.55)'),
        makeTreeNode('tree_elder_2', 'elderwood_tree', 47, 21, 'Ancient Elderwood (Lv.55)'),
        makeTreeNode('tree_elder_3', 'elderwood_tree', 49, 5, 'Deep Grove Elderwood (Lv.55)'),
        makeTreeNode('tree_elder_4', 'elderwood_tree', 48, 27, 'Old Ridge Elderwood (Lv.55)'),
        // Woodcutter Brick Hearth (Tier 2)
        {
          id: 'campfire_whisperwood',
          kind: 'campfire',
          tierId: 'campfire_t2',
          name: 'Woodcutter Hearth',
          x: 24,
          y: 15,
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
          x: 22,
          y: 15,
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
          x: 33,
          y: 12,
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
          x: 15,
          y: 8,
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
          x: 10,
          y: 4,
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
          x: 39,
          y: 27,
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
          x: 26,
          y: 30,
          label: 'Valenhold Haven (Town)',
          targetZoneId: 'valenhold',
          targetX: 34,
          targetY: 2,
          rect: { minX: 25.9, maxX: 28.1, minY: 31.1, maxY: 32 },
          edge: 'south',
          style: 'path'
        },
        {
          id: 'portal_whisperwood_depths',
          x: 1,
          y: 10,
          label: 'Ironpeak Deep Shafts (Lv. 10–15)',
          targetZoneId: 'ironpeak_depths',
          targetX: 41,
          targetY: 22,
          rect: { minX: 0, maxX: 0.9, minY: 9.9, maxY: 12.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_whisperwood_sunbrook',
          x: 52,
          y: 16,
          label: 'Sunbrook Crossing (Lv. 4–10)',
          targetZoneId: 'sunbrook_crossing',
          targetX: 2,
          targetY: 10,
          rect: { minX: 53.1, maxX: 54, minY: 15.9, maxY: 18.1 },
          edge: 'east',
          style: 'path'
        },
        {
          id: 'portal_enter_lair_whisper_hollow',
          x: 44,
          y: 7,
          label: 'Mossy Tree Hollow (Lv. 4–6 Lair)',
          targetZoneId: 'lair_whisper_hollow',
          targetX: 9,
          targetY: 11,
          rect: { minX: 43.6, maxX: 45.4, minY: 6.6, maxY: 7.8 },
          style: 'lair'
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

  // Lush organic crescent sanctuary island surrounded by moonlit waters
  paintOrganicEllipse(tiles, 11.5, 7.5, 8.2, 5.2, 'grass');
  paintRect(tiles, 5, 4, 18, 11, 'grass');

  // Weathered mossy Starlight Shrine dais & gentle curving garden footpaths to piers
  paintOrganicEllipse(tiles, 11.5, 7.0, 2.3, 1.8, 'stone');
  paintWindingPath(tiles, [
    [11, 13],
    [11, 9]
  ], 2, 'path');
  paintWindingPath(tiles, [
    [5, 7],
    [9, 7]
  ], 1, 'path');
  paintWindingPath(tiles, [
    [14, 7],
    [18, 7]
  ], 1, 'path');

  // Arrival South Pier + West & East Deep-Water Fishing Piers + West Shoals Crossing Pier
  paintRect(tiles, 11, 13, 12, 14, 'bridge');
  paintRect(tiles, 2, 7, 4, 7, 'bridge');
  paintRect(tiles, 1, 9, 4, 10, 'bridge');
  paintRect(tiles, 19, 7, 21, 7, 'bridge');
  paintRect(tiles, 11, 2, 12, 3, 'bridge');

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
          name: 'Starlight Deep (Lv.45 • Harpoon)',
          x: 2,
          y: 6,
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
          x: 11,
          y: 1,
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
          x: 21,
          y: 6,
          reqLevel: 10,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        // Rare timber groves (Weeping Willow & Ancient Elderwood)
        makeTreeNode('tree_cove_willow_1', 'willow_tree', 7, 5),
        makeTreeNode('tree_cove_willow_2', 'willow_tree', 16, 5),
        makeTreeNode('tree_cove_elder_1', 'elderwood_tree', 7, 9),
        makeTreeNode('tree_cove_elder_2', 'elderwood_tree', 16, 9),
        makeTreeNode('tree_cove_birch_nw', 'birch_tree', 6, 4),
        makeTreeNode('tree_cove_willow_ne', 'willow_tree', 17, 4),
        makeTreeNode('tree_cove_willow_sw', 'willow_tree', 6, 11),
        makeTreeNode('tree_cove_elder_se', 'elderwood_tree', 17, 11),
        // Sanctuary Starlight Master Kitchen (Tier 4 • 0% Burn!)
        {
          id: 'campfire_starlight_cove',
          kind: 'campfire',
          tierId: 'kitchen_t4',
          name: 'Starlight Kitchen',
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
          targetX: 8,
          targetY: 16,
          rect: { minX: 10.9, maxX: 13.1, minY: 14.1, maxY: 15.0 },
          edge: 'south',
          style: 'path'
        },
        {
          id: 'portal_cove_shoals',
          x: 1,
          y: 9,
          label: 'Starlight Shoals (Lv. 101–120)',
          targetZoneId: 'starlight_shoals',
          targetX: 24,
          targetY: 9,
          rect: { minX: 0.9, maxX: 1.8, minY: 8.8, maxY: 11.0 },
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
  const w = 28;
  const h = 20;
  const tiles = makeGrid(w, h, 'water', 'water');

  // Moonlit coastal reef island surrounded by starlit waters
  paintRect(tiles, 4, 3, 23, 16, 'sand');
  tiles[3][4] = 'water';
  tiles[3][23] = 'water';
  tiles[16][4] = 'water';
  tiles[16][23] = 'water';

  // Elevated moonstone sanctum plateau at center of the reef
  paintRect(tiles, 9, 6, 18, 13, 'floor_sanctum');
  paintRect(tiles, 5, 9, 23, 10, 'stone');

  // East arrival pier (from Starlight Cove) & West deep-water fishing pier
  paintRect(tiles, 23, 9, 26, 10, 'bridge');
  paintRect(tiles, 3, 9, 5, 10, 'bridge');

  return {
    map: {
      id: 'starlight_shoals',
      name: 'Starlight Shoals',
      subtitle: 'Era 6 Astral Reef • Lv. 101–120 Tidal Stalkers, Tidecallers & Astral Leviathan Guards',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 24,
      spawnY: 9,
      tiles,
      npcs: [],
      resourceNodes: [
        {
          id: 'ore_starlight_shoals_1',
          kind: 'ore_vein',
          tierId: 'starlight_vein',
          name: 'Starlight Crystal Vein (Lv.85)',
          x: 6,
          y: 5,
          reqLevel: 85,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 36_000
        },
        makeTreeNode('tree_elderwood_shoals_1', 'elderwood_tree', 21, 5),
        {
          id: 'herb_frostbloom_shoals_1',
          kind: 'herb_patch',
          tierId: 'frostbloom_patch',
          name: 'Frostbloom Blossom (Lv.84)',
          x: 6,
          y: 15,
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
          x: 21,
          y: 15,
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
          x: 2,
          y: 9,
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
          x: 26,
          y: 9,
          label: 'Starlight Cove (Safe Sanctuary)',
          targetZoneId: 'starlight_cove',
          targetX: 3,
          targetY: 9,
          rect: { minX: 25.9, maxX: 26.8, minY: 8.8, maxY: 11.0 },
          edge: 'east',
          style: 'path'
        }
      ]
    },
    spawns: [
      { templateId: 'tidal_stalker', x: 8, y: 6 },
      { templateId: 'tidal_stalker', x: 10, y: 14 },
      { templateId: 'tidal_stalker', x: 17, y: 14 },
      { templateId: 'abyssal_tidecaller', x: 13, y: 5 },
      { templateId: 'abyssal_tidecaller', x: 17, y: 7 },
      { templateId: 'abyssal_tidecaller', x: 11, y: 10 },
      { templateId: 'astral_leviathan_guard', x: 8, y: 10 },
      { templateId: 'astral_leviathan_guard', x: 19, y: 10 }
    ]
  };
}

function buildIronpeak(): ZoneBlueprint {
  const w = 38;
  const h = 18;
  const tiles = makeGrid(w, h, 'stone', 'wall');

  // Spacious expanded Quarry Canyon terraces, northern deep-vein slate ledge, & east mining amphitheater
  paintRect(tiles, 2, 2, 35, 15, 'stone');
  paintRect(tiles, 3, 2, 34, 6, 'floor_crypt');
  // Main Valenhold-to-Frostpeak quarry haulage road
  paintRect(tiles, 10, 7, 15, 16, 'path');
  // Broad east-west minecart corridor linking West Pit -> Central Forge -> East Smelting Yard -> Deep Shafts Tunnel
  paintRect(tiles, 4, 11, 37, 13, 'path');
  // Dedicated East Smelting Foundry Yard slate pad
  paintRect(tiles, 19, 8, 27, 13, 'floor_crypt');
  paintRect(tiles, 20, 9, 26, 12, 'stone');

  // South exit gap returning to Valenhold Haven (preserves classic x=12..13 approach!)
  tiles[17][12] = 'path';
  tiles[17][13] = 'path';

  // East Deep Shafts Mine Tunnel mouth (2 tiles tall right off the minecart haulage line!)
  tiles[11][37] = 'path';
  tiles[12][37] = 'path';
  tiles[13][37] = 'wall';

  // North Alpine Pass ascending to Frostpeak Summit (2 tiles wide)
  tiles[0][12] = 'snow';
  tiles[0][13] = 'snow';
  tiles[1][12] = 'snow';
  tiles[1][13] = 'snow';
  tiles[2][12] = 'snow';
  tiles[2][13] = 'snow';

  // Decorative quarry pillars & glowing lava slag channels flanking the forge & smelting yard
  tiles[7][7] = 'wall';
  tiles[7][18] = 'wall';
  tiles[7][29] = 'wall';
  tiles[10][7] = 'lava_crack';
  tiles[9][19] = 'lava_crack';
  tiles[9][27] = 'lava_crack';

  return {
    map: {
      id: 'ironpeak',
      name: 'Ironpeak Quarry',
      subtitle: 'Peaceful Quarry • Deep Ore Seams, East Blast Smelter & Quarry Forge',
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
          x: 14,
          y: 10,
          sprite: 'npc_miner',
          dialogue:
            "Strike true against the quarry seams! Smelt your ore into gleaming bars at the East Blast Smelter, hammer Tier 1–2 gear at my Quarry Forge, or visit Orin's Grand Smithy in Valenhold for masterwork armor & blades!"
        },
        {
          id: 'npc_prospector_durn',
          name: 'Old Prospector Durn',
          role: 'explorer',
          x: 20,
          y: 5,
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
          x: 14,
          y: 8,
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
          x: 10,
          y: 10,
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
          x: 23,
          y: 10,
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
          x: 16,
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
          x: 4,
          y: 14,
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
          id: 'ore_copper_4',
          kind: 'ore_vein',
          tierId: 'copper_vein',
          name: 'Copper Seam (Lv.1)',
          x: 28,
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
          x: 31,
          y: 14,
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
          x: 33,
          y: 15,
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
          x: 31,
          y: 9,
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
          x: 34,
          y: 9,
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
          y: 4,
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
          x: 27,
          y: 4,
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
          x: 33,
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
          x: 10,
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
          x: 16,
          y: 3,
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
          x: 30,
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
          id: 'essence_ironpeak_3',
          kind: 'rune_essence_rock',
          tierId: 'rune_essence_rock',
          name: 'Rune Essence Monolith (Lv.1)',
          x: 25,
          y: 6,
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
          y: 6,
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
          x: 34,
          y: 15,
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
          x: 11,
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
          label: 'Frostpeak Summit (Lv. 81–90)',
          targetZoneId: 'frostpeak_summit',
          targetX: 6,
          targetY: 17,
          rect: { minX: 11.9, maxX: 14.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path',
          minLevel: 70,
          lockedHint: 'Frostpeak Summit (Lv.81–90) requires Level 70! Brave the outer frontiers before climbing the summit.'
        },
        {
          id: 'portal_ironpeak_depths',
          x: 36,
          y: 11,
          label: 'Ironpeak Deep Shafts (Lv. 10–15)',
          targetZoneId: 'ironpeak_depths',
          targetX: 2,
          targetY: 14,
          rect: { minX: 37.1, maxX: 38, minY: 10.9, maxY: 13.1 },
          edge: 'east',
          style: 'path'
        },
        {
          id: 'portal_enter_lair_prospector_shaft',
          x: 23,
          y: 3,
          label: 'Collapsed Mine Pocket (Lv. 8–11 Lair)',
          targetZoneId: 'lair_prospector_shaft',
          targetX: 10,
          targetY: 12,
          rect: { minX: 22.6, maxX: 24.4, minY: 2.6, maxY: 3.7 },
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

  // Open west canyon (Ashen Citadel) and east pass (Mirage Canyon)
  tiles[8][0] = 'sand';
  tiles[9][0] = 'sand';
  tiles[10][0] = 'sand';
  tiles[9][27] = 'sand';
  tiles[10][27] = 'sand';

  return {
    map: {
      id: 'sunscorched_dunes',
      name: 'Sunscorched Dunes',
      subtitle: 'Era 4 Desert Frontier • Lv. 61–70 Mirage Oasis & Nomad Camp',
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
            'Peace upon your steps, traveler. Brew Desert Saffron at our oasis cauldron—and beware the Sand Djinns beyond the palms!'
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
          id: 'portal_dunes_mirage',
          x: 26,
          y: 9,
          label: 'Mirage Canyon (Lv. 71–80)',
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
      { templateId: 'sand_djinn', x: 23, y: 16 }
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
          label: 'Ironpeak Quarry (Mining)',
          targetZoneId: 'ironpeak',
          targetX: 13,
          targetY: 2,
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
  const w = 56;
  const h = 38;
  // Natural mossy ravine cliffs & organic dark southwest bog water instead of artificial tree walls
  const tiles = makeGrid(w, h, 'grass', 'cliff');
  paintRect(tiles, 0, 35, 18, 37, 'water');
  paintOrganicEllipse(tiles, 8, 36.5, 9.5, 2.4, 'water');
  paintRect(tiles, 1, 1, 3, 2, 'cliff');
  paintRect(tiles, 52, 1, 54, 2, 'cliff');
  paintRect(tiles, 52, 34, 54, 36, 'cliff');

  // Narrow, rugged wilderness ranger tracks linking ONLY the 4 regional exits through Kaelen's Camp
  // (Spider Hollow, Woodland Spring, Wolf Ridge & deep briar groves stay wild untamed forest floor!)
  paintWindingPath(tiles, [
    [0, 20],
    [9, 21],
    [18, 20],
    [25, 20]
  ], 2, 'path'); // West Meadows Trail -> Ranger Kaelen's Frontier Camp
  paintWindingPath(tiles, [
    [0, 8],
    [10, 10],
    [18, 13],
    [24, 19]
  ], 1, 'path'); // Narrow NW Sunbrook Ranger Track
  paintWindingPath(tiles, [
    [0, 31],
    [9, 30],
    [17, 26],
    [24, 21]
  ], 1, 'path'); // Narrow SW Blightwood Hollow Footpath
  paintWindingPath(tiles, [
    [26, 21],
    [32, 24],
    [35, 30],
    [36, 37]
  ], 1, 'path'); // Rugged SE Frontier Track descending toward Goblin Outpost

  // Ranger Kaelen's rustic beaten-earth frontier camp clearing (no random brick square!)
  paintOrganicEllipse(tiles, 25.0, 20.0, 3.3, 2.4, 'path');

  // Briarwood Ruined Chapel (enterable 3x2 overgrown woodland sanctuary north of Ranger Kaelen's camp)
  paintRect(tiles, 21, 9, 25, 10, 'stone');
  paintRect(tiles, 22, 7, 24, 8, 'wall');
  paintWindingPath(tiles, [
    [23, 10],
    [23, 15],
    [24, 19]
  ], 1, 'path');

  // Waterfall-fed Shaded Woodland Spring (west-central tranquil pool crossed by wooden footbridge)
  // Mossy rock ledge north of the plunge pool triggers live animated woodland waterfall!
  tiles[12][18] = 'cliff';
  tiles[12][19] = 'cliff';
  paintOrganicEllipse(tiles, 18.5, 15.0, 2.7, 2.2, 'water');
  paintRect(tiles, 17, 13, 20, 16, 'water');
  // Keep shoreline willow & spider banks crisp dry grass
  tiles[13][14] = 'grass';
  tiles[13][15] = 'grass';
  tiles[16][15] = 'grass';
  tiles[17][21] = 'grass';
  paintRect(tiles, 18, 17, 19, 19, 'bridge'); // Short angler's footbridge on south bank

  // Mossy Ancient Troll Stronghold overgrown stone ruin clearing (organic broken ellipse, ruin stone style!)
  paintOrganicEllipse(tiles, 42.5, 27.5, 4.6, 3.8, 'stone');
  tiles[24][41] = 'wall';
  tiles[24][42] = 'wall';
  tiles[24][45] = 'wall';
  tiles[25][45] = 'wall';
  tiles[30][40] = 'wall';
  tiles[31][40] = 'wall';

  // Carved Rocky Timber Wolf Ridge Highland Outcrop (jagged cliff-hugging rocky ledge — zero box slab!)
  paintOrganicEllipse(tiles, 44.5, 8.2, 4.8, 4.2, 'stone');
  paintRect(tiles, 40, 3, 49, 3, 'cliff');
  paintRect(tiles, 49, 4, 49, 7, 'cliff');

  // Open 4 road mouths cleanly
  tiles[8][0] = 'path';
  tiles[9][0] = 'path';
  tiles[20][0] = 'path';
  tiles[21][0] = 'path';
  tiles[31][0] = 'path';
  tiles[32][0] = 'path';
  tiles[37][36] = 'path';
  tiles[37][37] = 'path';

  return {
    map: {
      id: 'briarwood_thicket',
      name: 'Briarwood Thicket',
      subtitle: 'Era 1 Deep Woodland • Lv. 9–16 Spider Hollow, Wolf Ridge & Moss Troll Stronghold',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 2,
      spawnY: 20,
      tiles,
      npcs: [
        {
          id: 'npc_ranger_kaelen',
          name: 'Ranger Kaelen',
          role: 'explorer',
          x: 25,
          y: 20,
          sprite: 'npc_instructor_ranger',
          dialogue:
            'Keep your eyes on the canopy, traveler. A Broodspinner nested inside Spider Hollow just north of this clearing — clear the hollow before the webs choke the King’s Road.'
        }
      ],
      resourceNodes: [
        {
          id: 'herb_moonpetal_briar_1',
          kind: 'herb_patch',
          tierId: 'moonpetal_patch',
          name: 'Moonpetal Bloom (Lv.3)',
          x: 23,
          y: 12,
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
          x: 8,
          y: 25,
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
          x: 47,
          y: 32,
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
          x: 18,
          y: 16,
          reqLevel: 4,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        // Lively Deep-Woodland Timber Mix (Oak, Birch, Willow & Ancient Elderwood — all choppable!)
        makeTreeNode('tree_briar_oak_1', 'oak_tree', 5, 13, 'Briar Edge Oak (Lv.1)'),
        makeTreeNode('tree_briar_oak_2', 'oak_tree', 8, 12, 'Briar Oak (Lv.1)'),
        makeTreeNode('tree_briar_oak_3', 'oak_tree', 6, 29, 'South Path Oak (Lv.1)'),
        makeTreeNode('tree_briar_birch_1', 'birch_tree', 16, 4, 'North Briar Birch (Lv.3)'),
        makeTreeNode('tree_briar_birch_2', 'birch_tree', 29, 5, 'Hollow Ridge Birch (Lv.3)'),
        makeTreeNode('tree_briar_birch_3', 'birch_tree', 20, 24, 'Spring Trail Birch (Lv.3)'),
        makeTreeNode('tree_briar_birch_4', 'birch_tree', 31, 24, 'Stronghold Birch (Lv.3)'),
        makeTreeNode('tree_briar_birch_5', 'birch_tree', 49, 17, 'Wolf Ridge Birch (Lv.3)'),
        makeTreeNode('tree_briar_willow_1', 'willow_tree', 15, 16, 'Briar Weeping Willow (Lv.5)'),
        makeTreeNode('tree_briar_willow_2', 'willow_tree', 29, 32, 'Briar Weeping Willow (Lv.5)'),
        makeTreeNode('tree_briar_willow_3', 'willow_tree', 14, 13, 'Spring Bank Willow (Lv.5)'),
        makeTreeNode('tree_briar_willow_4', 'willow_tree', 22, 33, 'Bog Margin Willow (Lv.5)'),
        makeTreeNode('tree_briar_willow_5', 'willow_tree', 29, 15, 'Hollow Creek Willow (Lv.5)'),
        makeTreeNode('tree_briar_elder_1', 'elderwood_tree', 33, 5, 'Wild Ancient Elderwood (Lv.7)'),
        makeTreeNode('tree_briar_elder_2', 'elderwood_tree', 48, 23, 'Wild Ancient Elderwood (Lv.7)'),
        makeTreeNode('tree_briar_elder_3', 'elderwood_tree', 51, 9, 'Deep Thicket Elderwood (Lv.7)'),
        makeTreeNode('tree_briar_elder_4', 'elderwood_tree', 49, 30, 'Troll Ruin Elderwood (Lv.7)'),
        makeTreeNode('tree_briar_elder_5', 'elderwood_tree', 26, 35, 'Old Briar Elderwood (Lv.7)'),
        {
          id: 'ore_briar_mithril_1',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'Ridge Mithril Outcrop (Lv.5)',
          x: 46,
          y: 6,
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
          x: 42,
          y: 12,
          reqLevel: 3,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        makeTreeNode('tree_briar_pine_1', 'pine_tree', 5, 2, 'Briar Edge Heartland Pine (Lv.6)'),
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
          id: 'portal_briarwood_meadows',
          x: 1,
          y: 20,
          label: 'Whispering Meadows (Lv. 1–8)',
          targetZoneId: 'meadows',
          targetX: 65,
          targetY: 22,
          rect: { minX: 0, maxX: 0.9, minY: 19.9, maxY: 22.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_briarwood_sunbrook',
          x: 1,
          y: 8,
          label: 'Sunbrook Crossing (Lv. 4–10)',
          targetZoneId: 'sunbrook_crossing',
          targetX: 51,
          targetY: 16,
          rect: { minX: 0, maxX: 0.9, minY: 7.9, maxY: 10.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_briarwood_blightwood',
          x: 1,
          y: 31,
          label: 'Blightwood Glade (Lv. 13–18)',
          targetZoneId: 'blightwood_glade',
          targetX: 35,
          targetY: 14,
          rect: { minX: 0, maxX: 0.9, minY: 30.9, maxY: 33.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_briarwood_goblin',
          x: 36,
          y: 36,
          label: 'Goblin Outpost (Lv. 21–30)',
          targetZoneId: 'goblin_outpost',
          targetX: 13,
          targetY: 2,
          rect: { minX: 35.9, maxX: 38.1, minY: 37.1, maxY: 38 },
          edge: 'south',
          style: 'path'
        },
        {
          id: 'portal_enter_lair_spider_hollow',
          x: 30,
          y: 11,
          label: 'Spider Hollow (Lv. 11–15 Lair)',
          targetZoneId: 'lair_spider_hollow',
          targetX: 11,
          targetY: 14,
          rect: { minX: 29.6, maxX: 31.4, minY: 10.6, maxY: 11.7 },
          style: 'lair'
        },
        {
          id: 'portal_enter_briarwood_chapel',
          x: 23,
          y: 9,
          label: 'Briarwood Ruined Chapel',
          targetZoneId: 'briarwood_chapel',
          targetX: 6.5,
          targetY: 9,
          rect: { minX: 23.0, maxX: 24.0, minY: 8.95, maxY: 9.55 },
          edge: 'north',
          style: 'door'
        }
      ]
    },
    spawns: [
      // Pocket 1 — Spider Hollow (NW tangled web groves, Lv.9 • 5 Briar Spiders)
      { templateId: 'briar_spider', x: 7, y: 6 },
      { templateId: 'briar_spider', x: 11, y: 15 },
      { templateId: 'briar_spider', x: 18, y: 6 },
      { templateId: 'briar_spider', x: 24, y: 5 },
      { templateId: 'briar_spider', x: 9, y: 24 },
      // Pocket 2 — Timber Wolf Ridge (NE rocky clearing & south ridge, Lv.12 • 6 Timber Wolves)
      { templateId: 'timber_wolf', x: 16, y: 26 },
      { templateId: 'timber_wolf', x: 35, y: 6 },
      { templateId: 'timber_wolf', x: 42, y: 7 },
      { templateId: 'timber_wolf', x: 46, y: 10 },
      { templateId: 'timber_wolf', x: 38, y: 14 },
      { templateId: 'timber_wolf', x: 46, y: 15 },
      // Pocket 3 — Moss Troll Stronghold (SE ancient stone ruins, Lv.16 • 5 Moss Trolls)
      { templateId: 'moss_troll', x: 33, y: 26 },
      { templateId: 'moss_troll', x: 41, y: 26 },
      { templateId: 'moss_troll', x: 44, y: 29 },
      { templateId: 'moss_troll', x: 39, y: 33 },
      { templateId: 'moss_troll', x: 28, y: 33 }
    ]
  };
}

function buildIronpeakDepths(): ZoneBlueprint {
  const w = 44;
  const h = 30;
  const tiles = makeGrid(w, h, 'floor_crypt', 'wall');

  // Thick cavern rock ribs dividing West Haulage, Crystal Pool Chamber, and Deep Vein Vault
  paintRect(tiles, 13, 1, 15, 11, 'wall');
  paintRect(tiles, 13, 18, 15, 28, 'wall');
  paintRect(tiles, 28, 1, 30, 9, 'wall');
  paintRect(tiles, 28, 16, 30, 20, 'wall');

  // Minecart haulage lanes & stone floors across all 3 subterranean galleries
  paintRect(tiles, 1, 14, 38, 15, 'path'); // Main East-West Mine Haulage Gallery
  paintRect(tiles, 6, 5, 7, 24, 'path'); // West Ore Loop
  paintRect(tiles, 6, 5, 12, 6, 'stone');
  paintRect(tiles, 6, 23, 12, 24, 'stone');
  paintRect(tiles, 16, 4, 27, 25, 'stone'); // Central Crystal Pool Chamber
  paintRect(tiles, 31, 4, 40, 25, 'stone'); // East Deep Vein Vault
  paintRect(tiles, 34, 22, 43, 23, 'path'); // SE Hillside Exit toward Whisperwood Grove

  // Subterranean Crystal Pool in Central Chamber crossed by sturdy timber mine bridge
  paintRect(tiles, 19, 10, 24, 19, 'water');
  paintRect(tiles, 19, 14, 24, 15, 'bridge');

  // Glowing volcanic slag cracks near the deepest ore veins
  tiles[5][36] = 'lava_crack';
  tiles[7][39] = 'lava_crack';
  tiles[24][34] = 'lava_crack';
  tiles[21][10] = 'lava_crack';

  // Open West tunnel mouth (Ironpeak Quarry) & Southeast hillside cave mouth (Whisperwood Grove)
  tiles[14][0] = 'path';
  tiles[15][0] = 'path';
  tiles[22][43] = 'path';
  tiles[23][43] = 'path';

  return {
    map: {
      id: 'ironpeak_depths',
      name: 'Ironpeak Deep Shafts',
      subtitle: 'Era 1 Wild Cavern • Lv. 10–15 Rich Mithril/Iron Galleries, Crystal Pool & Rune Shafts',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 2,
      spawnY: 14,
      tiles,
      npcs: [],
      resourceNodes: [
        {
          id: 'ore_depths_iron_1',
          kind: 'ore_vein',
          tierId: 'iron_vein',
          name: 'Deep Iron Seam (Lv.3)',
          x: 4,
          y: 6,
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
          x: 10,
          y: 25,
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
          x: 18,
          y: 5,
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
          x: 34,
          y: 5,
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
          x: 39,
          y: 9,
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
          x: 38,
          y: 18,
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
          x: 40,
          y: 4,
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
          x: 25,
          y: 7,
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
          x: 18,
          y: 23,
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
          x: 21,
          y: 13,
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
          x: 33,
          y: 25,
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
          x: 20,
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
          y: 14,
          label: 'Ironpeak Quarry (Smelter & Forge)',
          targetZoneId: 'ironpeak',
          targetX: 35,
          targetY: 11,
          rect: { minX: 0, maxX: 0.9, minY: 13.9, maxY: 16.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_depths_whisperwood',
          x: 42,
          y: 22,
          label: 'Whisperwood Grove (Timberlands)',
          targetZoneId: 'whisperwood',
          targetX: 2,
          targetY: 10,
          rect: { minX: 43.1, maxX: 44, minY: 21.9, maxY: 24.1 },
          edge: 'east',
          style: 'path'
        }
      ]
    },
    spawns: [
      { templateId: 'quarry_bat', x: 5, y: 9 },
      { templateId: 'quarry_bat', x: 9, y: 8 },
      { templateId: 'quarry_bat', x: 8, y: 19 },
      { templateId: 'quarry_bat', x: 5, y: 23 },
      { templateId: 'quarry_bat', x: 11, y: 14 },
      { templateId: 'moss_golem', x: 17, y: 8 },
      { templateId: 'moss_golem', x: 25, y: 11 },
      { templateId: 'moss_golem', x: 17, y: 20 },
      { templateId: 'moss_golem', x: 25, y: 22 },
      { templateId: 'moss_golem', x: 32, y: 23 },
      { templateId: 'deep_crawler', x: 34, y: 9 },
      { templateId: 'deep_crawler', x: 37, y: 14 },
      { templateId: 'deep_crawler', x: 35, y: 20 },
      { templateId: 'deep_crawler', x: 33, y: 15 }
    ]
  };
}

function buildSunbrookCrossing(): ZoneBlueprint {
  const w = 54;
  const h = 34;
  // Natural valley cliffs & Sunbrook River flowing cleanly into the north/south borders
  const tiles = makeGrid(w, h, 'grass', 'cliff');

  // Natural River Crossing Road coming north from Meadows -> Scout Mara's Camp -> West (Whisperwood) & East (Briarwood)
  // West Bank orchards stay lush wild open meadowland instead of a manicured highway loop!
  paintWindingPath(tiles, [
    [26, 33],
    [26, 24],
    [27, 16]
  ], 2, 'path'); // South Meadow River Road -> Scout Mara's Crossing Camp
  paintWindingPath(tiles, [
    [0, 10],
    [10, 11],
    [21, 10],
    [27, 11],
    [27, 15]
  ], 2, 'path'); // West Whisperwood Road across North Bridge
  paintWindingPath(tiles, [
    [27, 16],
    [35, 17],
    [44, 16],
    [53, 16]
  ], 1, 'path'); // Rugged East Ridge Trail -> Briarwood Thicket

  // Northern Waterfall Cliff pouring into S-curving Sunbrook River (triggers live animated waterfall!)
  tiles[1][21] = 'cliff';
  tiles[1][22] = 'cliff';
  paintRect(tiles, 21, 2, 22, 11, 'water');
  paintRect(tiles, 22, 11, 24, 13, 'water');
  paintRect(tiles, 23, 13, 24, 22, 'water');
  paintRect(tiles, 20, 21, 23, 23, 'water');
  paintRect(tiles, 19, 23, 20, 33, 'water');

  // Two handcrafted bridges spanning Sunbrook River (+ tiny worn bank approaches on South Footbridge)
  paintRect(tiles, 18, 24, 21, 24, 'path');
  paintRect(tiles, 21, 10, 22, 11, 'bridge'); // North Stone-and-Timber Crossing
  paintRect(tiles, 19, 24, 20, 25, 'bridge'); // South Orchard Footbridge

  // Central Riverside Crossing beaten-earth camp clearing around Scout Mara & Hearth (no city brick!)
  paintOrganicEllipse(tiles, 27.6, 15.6, 3.1, 2.6, 'path');

  // Carved Cliffside Copper & Iron Bluff Quarry Amphitheater (rugged fractured quarry bedrock + beveled edges)
  paintRect(tiles, 30, 3, 44, 8, 'stone');
  tiles[8][30] = 'grass';
  tiles[8][31] = 'grass';
  tiles[8][44] = 'grass';
  tiles[7][44] = 'grass';
  paintWindingPath(tiles, [
    [36, 9],
    [35, 14]
  ], 1, 'path');
  paintRect(tiles, 29, 2, 45, 2, 'cliff');
  paintRect(tiles, 29, 3, 29, 6, 'cliff');
  paintRect(tiles, 45, 3, 45, 7, 'cliff');

  // Rustic Apple/Acorn Farmstead stone orchard wall ruins (west bank)
  tiles[15][6] = 'wall';
  tiles[15][7] = 'wall';
  tiles[16][6] = 'wall';
  tiles[21][14] = 'wall';
  tiles[21][15] = 'wall';

  // Open 3 road mouths cleanly
  tiles[10][0] = 'path';
  tiles[11][0] = 'path';
  tiles[33][26] = 'path';
  tiles[33][27] = 'path';
  tiles[16][53] = 'path';
  tiles[17][53] = 'path';

  return {
    map: {
      id: 'sunbrook_crossing',
      name: 'Sunbrook Crossing',
      subtitle: 'Era 1 River Valley & Orchards • Lv. 4–10 Multi-Skill Fishing, Ore Bluffs & Timber',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 26,
      spawnY: 31,
      tiles,
      npcs: [
        {
          id: 'npc_scout_mara',
          name: 'Scout Mara',
          role: 'explorer',
          x: 27,
          y: 16,
          sprite: 'npc_instructor_ranger',
          dialogue:
            'Stay sharp on the east ridge — a band of Goblin Looters built a ramshackle hut up past the ore bluff and have been raiding Valenhold supply carts!'
        }
      ],
      resourceNodes: [
        {
          id: 'fish_sunbrook_fly_1',
          kind: 'fishing_spot',
          tierId: 'fly_fish',
          name: 'Sunbrook Fly Eddy (Lv.3 • Fly)',
          x: 24,
          y: 16,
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
          x: 20,
          y: 28,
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
          x: 32,
          y: 4,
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
          x: 36,
          y: 4,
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
          x: 41,
          y: 5,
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
          x: 43,
          y: 7,
          reqLevel: 3,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 20_000
        },
        // Lively River-Valley Timber Mix (Oak, Silver Birch, Riverside Willows & 1 rare Ridge Elderwood!)
        makeTreeNode('tree_sunbrook_oak_1', 'oak_tree', 5, 4, 'Orchard Oak (Lv.1)'),
        makeTreeNode('tree_sunbrook_oak_2', 'oak_tree', 5, 28, 'Flats Oak (Lv.1)'),
        makeTreeNode('tree_sunbrook_oak_3', 'oak_tree', 16, 5, 'North Bank Oak (Lv.1)'),
        makeTreeNode('tree_sunbrook_oak_4', 'oak_tree', 36, 23, 'Meadow Bend Oak (Lv.1)'),
        makeTreeNode('tree_sunbrook_birch_1', 'birch_tree', 14, 14, 'Orchard Silver Birch (Lv.3)'),
        makeTreeNode('tree_sunbrook_birch_2', 'birch_tree', 33, 28, 'Orchard Silver Birch (Lv.3)'),
        makeTreeNode('tree_sunbrook_birch_3', 'birch_tree', 46, 26, 'East Slope Birch (Lv.3)'),
        makeTreeNode('tree_sunbrook_birch_4', 'birch_tree', 48, 6, 'Bluff Silver Birch (Lv.3)'),
        makeTreeNode('tree_sunbrook_willow_1', 'willow_tree', 18, 19, 'Sunbrook Willow (Lv.5)'),
        makeTreeNode('tree_sunbrook_willow_2', 'willow_tree', 26, 6, 'Sunbrook Willow (Lv.5)'),
        makeTreeNode('tree_sunbrook_willow_3', 'willow_tree', 22, 29, 'South Bend Willow (Lv.5)'),
        makeTreeNode('tree_sunbrook_willow_4', 'willow_tree', 25, 20, 'Crossing Bank Willow (Lv.5)'),
        makeTreeNode('tree_sunbrook_elder_1', 'elderwood_tree', 50, 9, 'East Ridge Elderwood (Lv.7)'),
        {
          id: 'herb_moonpetal_sunbrook_1',
          kind: 'herb_patch',
          tierId: 'moonpetal_patch',
          name: 'Riverbank Moonpetal (Lv.3)',
          x: 16,
          y: 29,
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
          x: 28,
          y: 14,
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
          y: 2,
          reqLevel: 6,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 18_000
        }
      ],
      portals: [
        {
          id: 'portal_sunbrook_whisperwood',
          x: 1,
          y: 10,
          label: 'Whisperwood Grove (Safe Timber)',
          targetZoneId: 'whisperwood',
          targetX: 51,
          targetY: 16,
          rect: { minX: 0, maxX: 0.9, minY: 9.9, maxY: 12.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_sunbrook_meadows',
          x: 26,
          y: 32,
          label: 'Whispering Meadows (Lv. 1–8)',
          targetZoneId: 'meadows',
          targetX: 31,
          targetY: 2,
          rect: { minX: 25.9, maxX: 28.1, minY: 33.1, maxY: 34 },
          edge: 'south',
          style: 'path'
        },
        {
          id: 'portal_sunbrook_briarwood',
          x: 52,
          y: 16,
          label: 'Briarwood Thicket (Lv. 9–16)',
          targetZoneId: 'briarwood_thicket',
          targetX: 2,
          targetY: 8,
          rect: { minX: 53.1, maxX: 54, minY: 15.9, maxY: 18.1 },
          edge: 'east',
          style: 'path'
        },
        {
          id: 'portal_enter_lair_goblin_hut',
          x: 43,
          y: 12,
          label: 'Goblin Raider Hut (Lv. 8–11 Lair)',
          targetZoneId: 'lair_goblin_hut',
          targetX: 9,
          targetY: 12,
          rect: { minX: 42.6, maxX: 44.4, minY: 11.6, maxY: 12.7 },
          style: 'lair'
        }
      ]
    },
    spawns: [
      { templateId: 'emerald_slime', x: 7, y: 20 },
      { templateId: 'emerald_slime', x: 13, y: 27 },
      { templateId: 'emerald_slime', x: 8, y: 29 },
      { templateId: 'wild_boar', x: 16, y: 21 },
      { templateId: 'wild_boar', x: 8, y: 7 },
      { templateId: 'wild_boar', x: 14, y: 7 },
      { templateId: 'wild_boar', x: 8, y: 15 },
      { templateId: 'wild_boar', x: 32, y: 11 },
      { templateId: 'wild_boar', x: 36, y: 14 },
      { templateId: 'wild_boar', x: 31, y: 23 },
      { templateId: 'wild_boar', x: 38, y: 27 },
      { templateId: 'wild_boar', x: 41, y: 10 },
      { templateId: 'wild_boar', x: 44, y: 21 },
      { templateId: 'briar_spider', x: 46, y: 12 },
      { templateId: 'briar_spider', x: 49, y: 22 }
    ]
  };
}

function buildBlightwoodGlade(): ZoneBlueprint {
  const w = 38;
  const h = 28;
  const tiles = makeGrid(w, h, 'grass', 'cliff');

  // Murky fen bog water edging the southwest shoreline (natural wilderness boundary)
  paintRect(tiles, 0, 20, 1, 27, 'water');
  paintRect(tiles, 0, 27, 25, 27, 'water');

  // Rugged worn footpaths leading straight from North Meadows & East Briarwood gates to the moat bridges
  // (Outer forest stays untamed overgrown fen grass — zero artificial race-track box!)
  paintWindingPath(tiles, [
    [18, 0],
    [18, 7]
  ], 2, 'path');
  paintWindingPath(tiles, [
    [28, 14],
    [33, 15],
    [37, 14]
  ], 2, 'path');

  // Organic Dark Fen Moat encircling the Ancient Mossy Stone Ring
  paintOrganicEllipse(tiles, 18.5, 13.5, 9.2, 5.8, 'water');
  // Central weathered Ancient Stone Sanctum Island inside the moat (ruin stone style!)
  paintOrganicEllipse(tiles, 18.5, 13.5, 6.5, 4.0, 'stone');
  // Two sturdy timber bridges crossing the curved moat (North & East)
  paintRect(tiles, 18, 7, 19, 10, 'bridge');
  paintRect(tiles, 24, 14, 28, 15, 'bridge');

  // Ruined moss-covered standing stones framing the Ancient Ring rim
  tiles[11][13] = 'wall';
  tiles[11][24] = 'wall';
  tiles[16][13] = 'wall';
  tiles[16][24] = 'wall';

  // Open North (Meadows) & East (Briarwood Thicket) road mouths
  tiles[0][18] = 'path';
  tiles[0][19] = 'path';
  tiles[14][37] = 'path';
  tiles[15][37] = 'path';

  return {
    map: {
      id: 'blightwood_glade',
      name: 'Blightwood Glade',
      subtitle: 'Era 1 Ancient Ruin Hollow • Lv. 15–20 Elderwood Ring, Rune Monoliths & Deep Moat',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 18,
      spawnY: 2,
      tiles,
      npcs: [
        {
          id: 'npc_warden_sylvi',
          name: 'Warden Sylvi',
          role: 'explorer',
          x: 16,
          y: 4,
          sprite: 'npc_healer',
          dialogue:
            'Keep your lantern high, traveler. Spore Wardens have crept out of the Blighted Root Cavern on the east ridge and are choking our ancient elderwoods.'
        }
      ],
      resourceNodes: [
        {
          id: 'tree_blightwood_elder_1',
          kind: 'tree',
          tierId: 'elderwood_tree',
          name: 'Gnarled Ancient Elderwood (Lv.7)',
          x: 8,
          y: 7,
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
          x: 29,
          y: 20,
          reqLevel: 7,
          hp: 5,
          maxHp: 5,
          depletedUntil: 0,
          respawnMs: 26_000
        },
        // Lively choppable glade perimeter trees (Willow, Elderwood & rare Ashen Ironwood)
        makeTreeNode('tree_blightwood_ashen_nw', 'ashen_tree', 3, 3),
        makeTreeNode('tree_blightwood_willow_w1', 'willow_tree', 3, 10),
        makeTreeNode('tree_blightwood_elder_w2', 'elderwood_tree', 3, 17),
        makeTreeNode('tree_blightwood_willow_sw', 'willow_tree', 8, 25),
        makeTreeNode('tree_blightwood_elder_s', 'elderwood_tree', 22, 25),
        makeTreeNode('tree_blightwood_willow_e1', 'willow_tree', 35, 10),
        makeTreeNode('tree_blightwood_elder_e2', 'elderwood_tree', 35, 19),
        makeTreeNode('tree_blightwood_ashen_se', 'ashen_tree', 34, 24),
        {
          id: 'essence_blightwood_1',
          kind: 'rune_essence_rock',
          tierId: 'rune_essence_rock',
          name: 'Ancient Ring Monolith (Lv.1)',
          x: 15,
          y: 12,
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
          x: 22,
          y: 16,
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
          x: 16,
          y: 18,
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
          x: 8,
          y: 20,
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
          name: 'Glade Emberroot (Lv.5)',
          x: 29,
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
          x: 14,
          y: 16,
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
          id: 'portal_blightwood_meadows',
          x: 18,
          y: 1,
          label: 'Whispering Meadows (Lv. 1–8)',
          targetZoneId: 'meadows',
          targetX: 55,
          targetY: 43,
          rect: { minX: 17.9, maxX: 20.1, minY: 0, maxY: 0.9 },
          edge: 'north',
          style: 'path'
        },
        {
          id: 'portal_blightwood_briarwood',
          x: 36,
          y: 14,
          label: 'Briarwood Thicket (Lv. 9–16)',
          targetZoneId: 'briarwood_thicket',
          targetX: 2,
          targetY: 31,
          rect: { minX: 37.1, maxX: 38, minY: 13.9, maxY: 16.1 },
          edge: 'east',
          style: 'path'
        },
        {
          id: 'portal_enter_lair_blight_burrow',
          x: 33,
          y: 6,
          label: 'Blighted Root Cavern (Lv. 15–18)',
          targetZoneId: 'lair_blight_burrow',
          targetX: 10,
          targetY: 12,
          rect: { minX: 32.45, maxX: 33.85, minY: 5.55, maxY: 6.85 },
          style: 'lair'
        }
      ]
    },
    spawns: [
      { templateId: 'moss_troll', x: 10, y: 4 },
      { templateId: 'moss_troll', x: 26, y: 4 },
      { templateId: 'moss_troll', x: 5, y: 14 },
      { templateId: 'moss_troll', x: 12, y: 23 },
      { templateId: 'moss_troll', x: 26, y: 23 },
      { templateId: 'spore_warden', x: 16, y: 13 },
      { templateId: 'spore_warden', x: 21, y: 12 },
      { templateId: 'spore_warden', x: 15, y: 15 },
      { templateId: 'spore_warden', x: 20, y: 11 },
      { templateId: 'elderwood_sentinel', x: 19, y: 15 },
      { templateId: 'elderwood_sentinel', x: 22, y: 14 },
      { templateId: 'elderwood_sentinel', x: 11, y: 18 },
      { templateId: 'elderwood_sentinel', x: 28, y: 11 }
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

  // Open north (Briarwood Thicket), west (Sunken Catacombs), east (Frontier Bastion) & south (Bonechill Barrows) exits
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
        makeTreeNode('tree_goblin_birch_e', 'birch_tree', 25, 11)
      ],
      portals: [
        {
          id: 'portal_goblin_briarwood',
          x: 13,
          y: 1,
          label: 'Briarwood Thicket (Lv. 9–16)',
          targetZoneId: 'briarwood_thicket',
          targetX: 36,
          targetY: 35,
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
      subtitle: 'Era 3 Cursed Sanctum Keep • Lv. 51–60 Crypt Dreadblades & Iron Golems',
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
        },
        {
          id: 'ore_mithril_citadel_1',
          kind: 'ore_vein',
          tierId: 'mithril_vein',
          name: 'Citadel Mithril Seam (Lv.5)',
          x: 22,
          y: 15,
          reqLevel: 5,
          hp: 4,
          maxHp: 4,
          depletedUntil: 0,
          respawnMs: 22_000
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
        }
      ],
      portals: [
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

  // Subtle meandering red-sand canyon trail & organic mirage desert spring (open badlands dunes!)
  paintWindingPath(tiles, [
    [1, 9],
    [8, 10],
    [15, 9],
    [22, 10]
  ], 1, 'path');
  paintOrganicEllipse(tiles, 5.5, 14.0, 2.1, 1.5, 'water'); // Desert mirage spring

  // Sandstone spires
  tiles[5][8] = 'wall';
  tiles[5][19] = 'wall';
  tiles[14][18] = 'wall';
  tiles[14][19] = 'wall';

  // Open west pass back to Sunscorched Dunes
  tiles[9][0] = 'sand';
  tiles[10][0] = 'sand';

  return {
    map: {
      id: 'mirage_canyon',
      name: 'Mirage Canyon',
      subtitle: 'Era 4 Red-Sand Badlands • Lv. 71–80 Mirage Stalkers & Sand Djinns',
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
          tierId: 'saffron_patch',
          name: 'Desert Saffron Blossom (Lv.7)',
          x: 23,
          y: 15,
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
          label: 'Sunscorched Dunes (Lv. 61–70)',
          targetZoneId: 'sunscorched_dunes',
          targetX: 25,
          targetY: 9,
          rect: { minX: 0, maxX: 0.9, minY: 8.9, maxY: 11.1 },
          edge: 'west',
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
    25,
    8,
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
    { zoneId: 'mirrorlake', label: 'Exit to Mirrorlake Shores' }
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
    'Whispering Meadows Granary • Millstone Wheel, Flour Sacks & Creaky Boards',
    15,
    11,
    'path',
    25,
    21,
    (tiles) => {
      // Flagstone millwheel plinth in north center + worn timber runner to doorway
      paintRect(tiles, 5, 2, 9, 5, 'stone');
      paintRect(tiles, 6, 6, 7, 9, 'bridge');
    },
    [],
    [],
    { zoneId: 'meadows', label: 'Exit to Whispering Meadows' }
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
    23,
    10,
    (tiles) => {
      // Moss-cracked flagstone nave aisle leading north to Lord Malrik's altar dais
      paintRect(tiles, 6, 2, 8, 10, 'stone');
      paintRect(tiles, 5, 2, 9, 3, 'stone');
    },
    [],
    [],
    { zoneId: 'briarwood_thicket', label: 'Exit to Briarwood Thicket' }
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
    parentLabel: 'Whispering Meadows',
    exitX: 12.5,
    exitY: 27.6,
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
    parentLabel: 'Whispering Meadows',
    exitX: 31.5,
    exitY: 17.6,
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
    parentLabel: 'Whisperwood Grove',
    exitX: 35.4,
    exitY: 6.2,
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
    parentLabel: 'Ironpeak Quarry',
    exitX: 23,
    exitY: 5,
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
    parentLabel: 'Sunbrook Crossing',
    exitX: 43,
    exitY: 14,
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
    parentZoneId: 'briarwood_thicket',
    parentLabel: 'Briarwood Thicket',
    exitX: 30,
    exitY: 13,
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
    parentLabel: 'Blightwood Glade',
    exitX: 31.5,
    exitY: 6,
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
  frontier_outpost_tavern: buildFrontierOutpostTavernInterior()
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
  lair_bone_reliquary: buildLairBoneReliquary()
});

export const OVERWORLD_BLUEPRINTS: Record<string, ZoneBlueprint> = /*#__PURE__*/ syncBlueprintRecord({
  valenhold: buildValenhold(),
  mirrorlake: buildMirrorlake(),
  whisperwood: buildWhisperwood(),
  ironpeak: buildIronpeak(),
  ironpeak_depths: buildIronpeakDepths(),
  starlight_cove: buildStarlightCove(),
  starlight_shoals: buildStarlightShoals(),
  meadows: buildMeadows(),
  sunbrook_crossing: buildSunbrookCrossing(),
  briarwood_thicket: buildBriarwoodThicket(),
  blightwood_glade: buildBlightwoodGlade(),
  goblin_outpost: buildGoblinOutpost(),
  frontier_outpost: buildFrontierOutpost(),
  ironfang_timberlands: buildIronfangTimberlands(),
  bonechill_barrows: buildBonechillBarrows(),
  ironfang_fortress: buildIronfangFortress(),
  sunken_catacombs: buildSunkenCatacombs(),
  ruins: buildRuins(),
  ashen_citadel: buildAshenCitadel(),
  sunscorched_dunes: buildSunscorchedDunes(),
  mirage_canyon: buildMirageCanyon(),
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

