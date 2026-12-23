import type { GuildHallUpgradeId, NpcState, ResourceNodeState, TileType, ZoneMapData } from './types.js';
import { TUTORIAL_ISLAND_ZONE_ID, VALENHOLD_HARBOR_SPAWN } from './zoneMetadata.js';

export {
  distanceToPortal,
  getPlayerFootBox,
  getPortalRect,
  getPortalSignpostPos,
  getResourceNodeCollider,
  getSolidTileCollider,
  getZoneSignpostTheme,
  isBoxWalkable,
  isPointInPortal,
  isTileWalkable,
  moveContinuous,
  PLAYER_SPEED_TILES_PER_SEC,
  TUTORIAL_ISLAND_ZONE_ID,
  VALENHOLD_HARBOR_SPAWN,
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

  // 7. South-Central Brick Hearth Courtyard & Grand Exchange Market Square (Clerk Aurelia)
  paintRect(tiles, 17, 19, 20, 22, 'stone');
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
          tierId: 'campfire_t2',
          name: 'Valenhold Plaza Kitchen (Tier 2)',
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
          name: 'Village Pond (Lv.1 • Rod)',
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
          label: 'Whispering Meadows (Lv. 1–8)',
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
          label: "Orin's Grand Smithy & Foundry",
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
          label: "Adventurers' Hall & Tavern Kitchen",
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
  const w = 68;
  const h = 46;
  const tiles = makeGrid(w, h, 'grass', 'tree');

  // ── 1. Natural Organic Tree Border Undulation (feels like a real valley, not a flat rectangle) ──
  const borderGroves: Array<[number, number, number, number]> = [
    [1, 1, 5, 3],
    [14, 1, 18, 2],
    [27, 1, 33, 3],
    [43, 1, 47, 2],
    [60, 1, 66, 3],
    [1, 42, 6, 44],
    [17, 43, 24, 44],
    [44, 43, 50, 44],
    [61, 42, 66, 44],
    [1, 13, 2, 18],
    [1, 27, 2, 32],
    [65, 12, 66, 17],
    [65, 28, 66, 33]
  ];
  for (const [x1, y1, x2, y2] of borderGroves) {
    paintRect(tiles, x1, y1, x2, y2, 'tree');
  }

  // ── 2. Heartland King's Road & Branching Exploration Trails ──
  // Main East-West King's Road connecting Valenhold Haven (west) to Briarwood Thicket (east)
  paintRect(tiles, 1, 22, 66, 23, 'path');
  // North-West Clover Glade & Acorn Ridge Upper Loop
  paintRect(tiles, 16, 10, 17, 21, 'path');
  paintRect(tiles, 16, 10, 56, 11, 'path');
  // South-West Slime Pond Loop & Tuskroot Orchard Lower Trail
  paintRect(tiles, 16, 24, 17, 30, 'path');
  paintRect(tiles, 21, 35, 56, 36, 'path');
  paintRect(tiles, 21, 24, 22, 35, 'path');
  // Eastern Frontier Cross-Trail connecting Acorn Ridge, King's Road & Tuskroot Orchard
  paintRect(tiles, 55, 10, 56, 36, 'path');

  // ── 3. Central Landmark: Old Mill Crossroads Plaza & Ruined Watchtower ──
  paintRect(tiles, 28, 20, 35, 25, 'stone');
  // Weathered Watchtower Stone Ruins just north of the crossroads (open walkable interior)
  paintRect(tiles, 29, 14, 34, 18, 'stone');
  tiles[14][29] = 'wall';
  tiles[14][30] = 'wall';
  tiles[14][33] = 'wall';
  tiles[14][34] = 'wall';
  tiles[15][29] = 'wall';
  tiles[15][34] = 'wall';
  tiles[17][29] = 'wall';
  tiles[17][34] = 'wall';
  // Connecting flagstone walk from ruins to crossroads
  paintRect(tiles, 31, 18, 32, 20, 'stone');

  // ── 4. Southwest Slime Pond & Fishing Jetty (Lv.1–2) ──
  paintRect(tiles, 10, 32, 17, 37, 'water');
  paintRect(tiles, 11, 31, 16, 31, 'water');
  paintRect(tiles, 11, 38, 15, 38, 'water');
  // Short wooden angler's jetty jutting into Slime Pond from the east shore
  tiles[34][17] = 'bridge';
  tiles[34][18] = 'bridge';
  paintRect(tiles, 19, 34, 21, 35, 'path');

  // ── 5. Meandering Sunlit Brook (Natural Divide: Western Slime Meadows vs Eastern Boar Woods) ──
  // Upper reach
  paintRect(tiles, 37, 1, 38, 14, 'water');
  // Mid bend (curves east around Old Mill Crossroads)
  paintRect(tiles, 38, 14, 40, 15, 'water');
  paintRect(tiles, 39, 15, 40, 29, 'water');
  // Lower bend
  paintRect(tiles, 38, 29, 40, 30, 'water');
  paintRect(tiles, 38, 30, 39, 44, 'water');

  // Three handcrafted wooden bridges crossing Sunlit Brook
  paintRect(tiles, 37, 10, 38, 11, 'bridge'); // North Footbridge (Clover Glade <-> Acorn Ridge)
  paintRect(tiles, 39, 22, 40, 23, 'bridge'); // King's Road Main Bridge
  paintRect(tiles, 38, 35, 39, 36, 'bridge'); // South Fisherman's Crossing (Slime Pond <-> Tuskroot Orchard)

  // ── 6. Scenic Interior Tree Groves & Orchard Stone Ruins (framing distinct habitats) ──
  const scenicClusters: Array<[number, number]> = [
    // Clover Glade copses (NW)
    [6, 7], [7, 7], [6, 8],
    [14, 14], [15, 14],
    [22, 15], [23, 15], [23, 16],
    [26, 6], [27, 6],
    // Slime Shallows willow/oak framing (SW)
    [6, 27], [7, 27],
    [7, 38], [8, 38],
    [25, 29], [26, 29], [26, 30],
    [28, 39], [29, 39],
    // Acorn Ridge oak thickets (NE)
    [43, 6], [44, 6],
    [50, 13], [51, 13],
    [57, 6], [58, 6],
    [62, 15], [63, 15], [63, 16],
    // Tuskroot Orchard & Boar Wallows framing (SE)
    [44, 27], [45, 27],
    [52, 33], [53, 33],
    [59, 27], [60, 27],
    [47, 41], [48, 41],
    [60, 41], [61, 41]
  ];
  for (const [tx, ty] of scenicClusters) {
    tiles[ty][tx] = 'tree';
  }

  // Mossy old orchard boundary wall fragment in Southeast Tuskroot Orchard (memorable landmark)
  tiles[31][56] = 'wall';
  tiles[31][57] = 'wall';
  tiles[32][57] = 'wall';
  paintRect(tiles, 55, 38, 57, 40, 'stone');

  // ── 7. Open West (Valenhold) & East (Briarwood Thicket) 2-Tile-Wide Road Mouths ──
  tiles[22][0] = 'path';
  tiles[23][0] = 'path';
  tiles[22][67] = 'path';
  tiles[23][67] = 'path';

  return {
    map: {
      id: 'meadows',
      name: 'Whispering Meadows',
      subtitle: 'Era 1 Heartland Valley • Lv. 1–8 Slime Shallows, Old Mill & Boar Wallows',
      width: w,
      height: h,
      isSafeZone: false,
      spawnX: 3,
      spawnY: 22,
      tiles,
      npcs: [],
      resourceNodes: [
        {
          id: 'herb_sunleaf_meadow_1',
          kind: 'herb_patch',
          tierId: 'sunleaf_patch',
          name: 'Sunleaf Herb Patch (Lv.1)',
          x: 8,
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
          name: 'Sunleaf Herb Patch (Lv.1)',
          x: 22,
          y: 7,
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
          x: 47,
          y: 39,
          reqLevel: 3,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'herb_moonpetal_meadow_2',
          kind: 'herb_patch',
          tierId: 'moonpetal_patch',
          name: 'Moonpetal Bloom (Lv.3)',
          x: 60,
          y: 7,
          reqLevel: 3,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 18_000
        },
        {
          id: 'fish_meadow_pond_1',
          kind: 'fishing_spot',
          tierId: 'net_fish',
          name: 'Slime Pond Shoal (Lv.1 • Net)',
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
        {
          id: 'tree_meadow_oak_1',
          kind: 'tree',
          tierId: 'oak_tree',
          name: 'Meadow Oak Tree (Lv.1)',
          x: 10,
          y: 6,
          reqLevel: 1,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 14_000
        },
        {
          id: 'tree_meadow_oak_2',
          kind: 'tree',
          tierId: 'oak_tree',
          name: 'Ridge Oak Tree (Lv.1)',
          x: 50,
          y: 16,
          reqLevel: 1,
          hp: 3,
          maxHp: 3,
          depletedUntil: 0,
          respawnMs: 14_000
        },
        {
          id: 'campfire_meadow_crossroads',
          kind: 'campfire',
          tierId: 'campfire',
          name: "Wayfarer's Campfire Hearth (Tier 1)",
          x: 29,
          y: 20,
          reqLevel: 1,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        }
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
          label: 'Briarwood Thicket (Lv. 9–18)',
          targetZoneId: 'briarwood_thicket',
          targetX: 2,
          targetY: 9,
          rect: { minX: 67.1, maxX: 68, minY: 21.9, maxY: 24.1 },
          edge: 'east',
          style: 'path'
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

      // Pocket 2 — Clover Meadow & Sunlit Glade (NW, Lv.1–3 • 5 Emerald Slimes)
      { templateId: 'emerald_slime', x: 8, y: 12 },
      { templateId: 'emerald_slime', x: 13, y: 7 },
      { templateId: 'emerald_slime', x: 12, y: 17 },
      { templateId: 'emerald_slime', x: 19, y: 13 },
      { templateId: 'emerald_slime', x: 24, y: 9 },

      // Pocket 3 — Acorn Ridge (NE across Sunlit Brook, Lv.5–7 • 5 Wild Boars)
      { templateId: 'wild_boar', x: 46, y: 8 },
      { templateId: 'wild_boar', x: 52, y: 7 },
      { templateId: 'wild_boar', x: 47, y: 15 },
      { templateId: 'wild_boar', x: 59, y: 13 },
      { templateId: 'wild_boar', x: 61, y: 8 },

      // Pocket 4 — Tuskroot Orchard & Muddy Wallows (SE across Sunlit Brook, Lv.5–8 • 5 Wild Boars)
      { templateId: 'wild_boar', x: 46, y: 31 },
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

  // Scenic dirt trails from East entrance (Valenhold) around the shoreline
  paintRect(tiles, 19, 8, 25, 9, 'path');
  paintRect(tiles, 19, 2, 20, 14, 'path');
  paintRect(tiles, 11, 2, 19, 3, 'path');
  paintRect(tiles, 9, 15, 20, 15, 'path');

  // Spacious terracotta-brick culinary terrace set cleanly east of the lakeside walkway
  paintRect(tiles, 21, 10, 24, 13, 'stone');

  // Three timber fishing piers extending cleanly into the lake
  paintRect(tiles, 16, 8, 19, 9, 'bridge'); // East Main Pier
  paintRect(tiles, 11, 4, 12, 6, 'bridge'); // North Cove Pier
  paintRect(tiles, 9, 12, 10, 14, 'bridge'); // South Lilypad Pier

  // Open East portal gap (Valenhold)
  tiles[8][25] = 'path';
  tiles[9][25] = 'path';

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
      subtitle: 'Peaceful Zone • Fishing Piers & Lakeside Brick Kitchen',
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
          dialogue: 'Tight lines, traveler! Grab a stronger Fishing Pole or Axe, cast off the piers, and cook your catch at the lakeside brick kitchen.'
        }
      ],
      resourceNodes: [
        {
          id: 'fish_mirror_shallow_1',
          kind: 'fishing_spot',
          tierId: 'shallow_fish',
          name: 'Rod Pool (Lv.1 • Rod)',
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
          tierId: 'net_fish',
          name: 'Net Shoal (Lv.1 • Net)',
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
          tierId: 'fly_fish',
          name: 'Fly Eddy (Lv.3 • Fly)',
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
          name: 'Lilypad Cove (Lv.3 • Rod)',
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
          tierId: 'spear_fish',
          name: 'Spear Dropoff (Lv.4 • Spear)',
          x: 15,
          y: 8,
          reqLevel: 4,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        },
        {
          id: 'fish_mirror_deep_2',
          kind: 'fishing_spot',
          tierId: 'deep_fish',
          name: 'Harpoon Deep (Lv.5 • Harpoon)',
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
          tierId: 'campfire_t2',
          name: 'Lakeside Field Kitchen (Tier 2)',
          x: 22,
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
          x: 23,
          y: 14,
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
  paintRect(tiles, 2, 9, 23, 10, 'path');
  paintRect(tiles, 12, 2, 13, 16, 'path');
  // Central woodcutter clearing
  paintRect(tiles, 10, 7, 15, 11, 'path');
  paintRect(tiles, 11, 8, 12, 9, 'stone');

  // Small tranquil forest brook in NW corner
  paintRect(tiles, 2, 2, 5, 4, 'water');

  // Open South exit to Valenhold
  tiles[17][12] = 'path';
  tiles[17][13] = 'path';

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
        // Woodcutter Brick Hearth Kitchen (Tier 2)
        {
          id: 'campfire_whisperwood',
          kind: 'campfire',
          tierId: 'campfire_t2',
          name: 'Woodcutter Hearth Kitchen (Tier 2)',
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
          name: 'Starlight Deep (Lv.5 • Harpoon)',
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
          name: 'Starlight Deep (Lv.5 • Harpoon)',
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
          tierId: 'fly_fish',
          name: 'Moonlit Reef (Lv.3 • Fly)',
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
        // Sanctuary Starlight Master Kitchen (Tier 4 • 0% Burn!)
        {
          id: 'campfire_starlight_cove',
          kind: 'campfire',
          tierId: 'kitchen_t4',
          name: 'Starlight Master Kitchen (Tier 4)',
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
  const w = 38;
  const h = 18;
  const tiles = makeGrid(w, h, 'stone', 'wall');

  // Spacious expanded Quarry Canyon terraces, northern deep-vein slate ledge, & east mining amphitheater
  paintRect(tiles, 2, 2, 35, 15, 'stone');
  paintRect(tiles, 3, 2, 34, 6, 'floor_crypt');
  // Main Valenhold-to-Frostpeak quarry haulage road
  paintRect(tiles, 10, 7, 15, 16, 'path');
  // Broad east-west minecart corridor linking West Pit -> Central Forge -> East Smelting Yard -> Far-East Veins
  paintRect(tiles, 4, 11, 33, 13, 'path');
  // Dedicated East Smelting Foundry Yard slate pad
  paintRect(tiles, 19, 8, 27, 13, 'floor_crypt');
  paintRect(tiles, 20, 9, 26, 12, 'stone');

  // South exit gap returning to Valenhold Haven (preserves classic x=12..13 approach!)
  tiles[17][12] = 'path';
  tiles[17][13] = 'path';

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
      subtitle: 'Peaceful Zone • Deep Ore Seams, East Blast Smelting Yard & Quarry Forge',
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
        }
      ],
      resourceNodes: [
        {
          id: 'anvil_ironpeak',
          kind: 'anvil',
          tierId: 'anvil_t2',
          name: 'Ironpeak Quarry Forge & Anvil (Tier 2)',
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
          name: 'Ironpeak Blast Smelter (Ore → Bars)',
          x: 23,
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
          x: 34,
          y: 12,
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

  // Golden desert caravan road
  paintRect(tiles, 1, 8, 25, 10, 'path');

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

  // Walkable frozen alpine glacier lake in the center basin
  paintRect(tiles, 10, 8, 17, 13, 'ice');
  tiles[8][10] = 'snow';
  tiles[8][17] = 'snow';
  tiles[13][10] = 'snow';
  tiles[13][17] = 'snow';

  // Summit Watch Stone Terrace (North Sanctuary overlook)
  paintRect(tiles, 11, 3, 16, 6, 'stone');

  // Snow-dusted stone trail ascending from Ironpeak Quarry (South)
  paintRect(tiles, 5, 14, 7, 18, 'stone');
  paintRect(tiles, 7, 14, 21, 15, 'snow');

  // Alpine crags & pine silhouettes framing the battlefield
  tiles[6][8] = 'wall';
  tiles[6][19] = 'wall';
  tiles[11][5] = 'tree';
  tiles[12][22] = 'tree';
  tiles[4][3] = 'tree';
  tiles[4][24] = 'tree';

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
          id: 'ore_magma_caldera',
          kind: 'ore_vein',
          tierId: 'magma_vein',
          name: 'Magma Ore Vein (Lv.9)',
          x: 4,
          y: 13,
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
          name: 'Thermal Vent (Lv.9 • Harpoon)',
          x: 3,
          y: 16,
          reqLevel: 9,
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
      subtitle: 'Era 1 Thorny Woodland • Lv. 9–18 Briar Spiders, Timber Wolves & Moss Trolls',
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
          label: 'Whispering Meadows (Lv. 1–8)',
          targetZoneId: 'meadows',
          targetX: 65,
          targetY: 22,
          rect: { minX: 0, maxX: 0.9, minY: 8.9, maxY: 11.1 },
          edge: 'west',
          style: 'path'
        },
        {
          id: 'portal_briarwood_goblin',
          x: 13,
          y: 18,
          label: 'Goblin Outpost (Lv. 21–30)',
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
      subtitle: 'Era 2 Raider Stockade • Lv. 21–30 Goblin Footmen & Raiders',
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
          label: 'Briarwood Thicket (Lv. 9–18)',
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
          label: 'Sunken Catacombs (Lv. 31–40)',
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
      subtitle: 'Era 2 Undead Crypts • Lv. 31–40 Skeleton Swordsmen, Crypt Guards & Archers',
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

  paintRect(tiles, 1, 9, 24, 10, 'path');
  paintRect(tiles, 13, 3, 14, 16, 'path');
  paintRect(tiles, 4, 13, 7, 15, 'water'); // Desert mirage spring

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
    "Orin's Grand Smithy & Foundry",
    'Indoor Master Foundry (Tier 3) • Walk-Around Smelter, Horned Anvil, Armor Bench & Gear Enhancing',
    20,
    14,
    'stone',
    14,
    7,
    (tiles) => {
      // Spacious north-center slate foundry wing for the 5-workstation indoor Master Foundry!
      paintRect(tiles, 7, 2, 16, 8, 'floor_crypt');
      // West consultation & enhancement deck beside Orin the Forgemaster
      paintRect(tiles, 3, 3, 6, 7, 'path');
      // Timber carpet runner from entrance doorway up into the Foundry Hall
      paintRect(tiles, 9, 8, 10, 12, 'bridge');
      // Recessed corner slag heat vents
      tiles[2][3] = 'lava_crack';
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
        name: "Orin's Grand Master Foundry (Tier 3)",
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
    [],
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

export const TUTORIAL_ISLAND_BLUEPRINT: ZoneBlueprint = /*#__PURE__*/ buildTutorialIsland();

export const INTERIOR_BLUEPRINTS: Record<string, ZoneBlueprint> = /*#__PURE__*/ (() => ({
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
}))();

export const OVERWORLD_BLUEPRINTS: Record<string, ZoneBlueprint> = /*#__PURE__*/ (() => ({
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
}))();

export function getZoneBlueprintById(zoneId: string): ZoneBlueprint | undefined {
  if (zoneId === TUTORIAL_ISLAND_ZONE_ID) return TUTORIAL_ISLAND_BLUEPRINT;
  return OVERWORLD_BLUEPRINTS[zoneId] ?? INTERIOR_BLUEPRINTS[zoneId];
}

export function createPqMapTemplate(templateId: string, instanceId: string): ZoneBlueprint {
  if (templateId === 'pq_sanctum') {
    return buildPqDungeon(instanceId, 'Sunken Sanctum (PQ)', 'floor_sanctum');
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
      name: 'Guild Runic Altar (+10% Runecrafting XP)',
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

