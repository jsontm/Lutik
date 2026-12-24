import type { TileType, ZoneMapData } from '@lutik/shared';
import type { BuildingKind } from './scenery';
import { hash2d } from './pixelArt';

// Seamless 4x4 macro-tile (256x256) 32-bit pixel-art terrain textures
import tileGrassUrl from './assets/hd/tile_grass.webp';
import tileStoneUrl from './assets/hd/tile_stone.webp';
import tileDirtUrl from './assets/hd/tile_dirt.webp';
import tileSandUrl from './assets/hd/tile_sand.webp';
import tileSnowUrl from './assets/hd/tile_snow.webp';
import tileDungeonUrl from './assets/hd/tile_dungeon.webp';
import tileWaterUrl from './assets/hd/tile_water.webp';
import tileWoodBridgeUrl from './assets/hd/tile_wood_bridge.webp';
import tileCliffUrl from './assets/hd/tile_cliff.webp';

// Hand-crafted orthographic Valenhold buildings
import bldgShopUrl from './assets/hd/bldg_shop.webp';
import bldgForgeUrl from './assets/hd/bldg_forge.webp';
import bldgThatchUrl from './assets/hd/bldg_thatch.webp';
import bldgSanctuaryUrl from './assets/hd/bldg_sanctuary.webp';
import bldgSalonUrl from './assets/hd/bldg_salon.webp';
import bldgPetSanctuaryUrl from './assets/hd/bldg_pet_sanctuary.webp';
import bldgLibraryUrl from './assets/hd/bldg_library.webp';
import bldgBankUrl from './assets/hd/bldg_bank.webp';
import bldgFortressUrl from './assets/hd/bldg_fortress.webp';
import bldgTowerWizardUrl from './assets/hd/bldg_tower_wizard.webp';
import bldgTowerArcheryUrl from './assets/hd/bldg_tower_archery.webp';

// Lush multi-clustered trees & world props
import treeOakUrl from './assets/hd/tree_oak.webp';
import treeBlossomUrl from './assets/hd/tree_blossom.webp';
import treePineUrl from './assets/hd/tree_pine.webp';
import propFountainUrl from './assets/hd/prop_fountain.webp';
import propQuestBoardUrl from './assets/hd/prop_quest_board.webp';
import propSailboatUrl from './assets/hd/prop_sailboat.webp';
import propBrazierUrl from './assets/hd/prop_brazier.webp';
import propStumpUrl from './assets/hd/prop_stump.webp';
import propOreUrl from './assets/hd/prop_ore.webp';
import propDummyUrl from './assets/hd/prop_dummy.webp';
import propFenceUrl from './assets/hd/prop_fence.webp';
import propBushUrl from './assets/hd/prop_bush.webp';
import propSignpostUrl from './assets/hd/prop_signpost.webp';
import propTackleCrateUrl from './assets/hd/prop_tackle_crate.webp';
import propFlowersUrl from './assets/hd/prop_flowers.webp';
import propHerbUrl from './assets/hd/prop_herb.webp';
import propChestUrl from './assets/hd/prop_chest.webp';

// Unified 32-bit Skilling Stations
import stationKitchenUrl from './assets/hd/station_kitchen.webp';
import stationSmithingUrl from './assets/hd/station_smithing.webp';
import stationCauldronUrl from './assets/hd/station_cauldron.webp';
import stationAltarUrl from './assets/hd/station_altar.webp';

// Unified 32-bit Player Heroes
import heroBeginnerUrl from './assets/hd/hero_beginner.webp';
import heroKnightUrl from './assets/hd/hero_knight.webp';
import heroPaladinUrl from './assets/hd/hero_paladin.webp';
import heroBerserkerUrl from './assets/hd/hero_berserker.webp';
import heroWizardUrl from './assets/hd/hero_wizard.webp';
import heroBowmanUrl from './assets/hd/hero_bowman.webp';

// Unified 32-bit Townsfolk & Quest NPCs (100% of all 17 unique NPC sprites!)
import npcMerchantUrl from './assets/hd/npc_merchant.webp';
import npcStylistUrl from './assets/hd/npc_stylist.webp';
import npcExchangeUrl from './assets/hd/npc_exchange.webp';
import npcPqUrl from './assets/hd/npc_pq.webp';
import npcHealerUrl from './assets/hd/npc_healer.webp';
import npcSlayerUrl from './assets/hd/npc_slayer.webp';
import npcInstructorKnightUrl from './assets/hd/npc_instructor_knight.webp';
import npcInstructorWizardUrl from './assets/hd/npc_instructor_wizard.webp';
import npcInstructorRangerUrl from './assets/hd/npc_instructor_ranger.webp';
import npcBlacksmithUrl from './assets/hd/npc_blacksmith.webp';
import npcAnglerUrl from './assets/hd/npc_angler.webp';
import npcMinerUrl from './assets/hd/npc_miner.webp';
import npcBankerUrl from './assets/hd/npc_banker.webp';
import npcPetKeeperUrl from './assets/hd/npc_pet_keeper.webp';
import npcLibrarianUrl from './assets/hd/npc_librarian.webp';
import npcZahraUrl from './assets/hd/npc_zahra.webp';
import npcEirikUrl from './assets/hd/npc_eirik.webp';

// Unified 32-bit Monsters & Zone Bosses
import monSlimeUrl from './assets/hd/mon_slime.webp';
import monSlimeCrystalUrl from './assets/hd/mon_slime_crystal.webp';
import monSandCrabUrl from './assets/hd/mon_sand_crab.webp';
import monKingCrabUrl from './assets/hd/mon_king_crab.webp';
import monBeetleUrl from './assets/hd/mon_beetle.webp';
import monBoarUrl from './assets/hd/mon_boar.webp';
import monWolfUrl from './assets/hd/mon_wolf.webp';
import monSpiderUrl from './assets/hd/mon_spider.webp';
import monGoblinUrl from './assets/hd/mon_goblin.webp';
import monGoblinMeleeUrl from './assets/hd/mon_goblin_melee.webp';
import monBriarBruteUrl from './assets/hd/mon_briar_brute.webp';
import monSkeletonUrl from './assets/hd/mon_skeleton.webp';
import monSkeletonArcherUrl from './assets/hd/mon_skeleton_archer.webp';
import monOrcMarauderUrl from './assets/hd/mon_orc_marauder.webp';
import monDreadKnightUrl from './assets/hd/mon_dread_knight.webp';
import monImpUrl from './assets/hd/mon_imp.webp';
import monGolemUrl from './assets/hd/mon_golem.webp';
import monBossWardenUrl from './assets/hd/mon_boss_warden.webp';
import monBossLichUrl from './assets/hd/mon_boss_lich.webp';
import monSlimeKingUrl from './assets/hd/mon_slime_king.webp';

export type HdTerrainKey =
  | 'grass'
  | 'stone'
  | 'dirt'
  | 'sand'
  | 'snow'
  | 'dungeon'
  | 'water'
  | 'wood_bridge'
  | 'cliff';

export type HdPropKey =
  | 'fountain'
  | 'quest_board'
  | 'sailboat'
  | 'brazier'
  | 'stump'
  | 'ore'
  | 'dummy'
  | 'fence'
  | 'bush'
  | 'signpost'
  | 'tackle_crate'
  | 'flowers'
  | 'herb'
  | 'chest';

export type HdTreeKey = 'oak' | 'blossom' | 'pine';
export type HdStationKey = 'kitchen' | 'smithing' | 'cauldron' | 'altar';
export type HdHeroKey = 'beginner' | 'knight' | 'paladin' | 'berserker' | 'wizard' | 'bowman';

export function resolveHdHeroKey(
  classId: string,
  jobTier?: number | null,
  subClass?: string | null
): HdHeroKey {
  if (jobTier === 0) return 'beginner';
  if (subClass === 'paladin') return 'paladin';
  if (subClass === 'berserker') return 'berserker';
  if (classId === 'knight') return 'knight';
  if (classId === 'wizard') return 'wizard';
  if (classId === 'ranger') return 'bowman';
  return 'beginner';
}

class HdArtPackStore {
  private terrains = new Map<HdTerrainKey, HTMLImageElement>();
  private buildings = new Map<BuildingKind, HTMLImageElement>();
  private trees = new Map<HdTreeKey, HTMLImageElement>();
  private props = new Map<HdPropKey, HTMLImageElement>();
  private stations = new Map<HdStationKey, HTMLImageElement>();
  private heroes = new Map<HdHeroKey, HTMLImageElement>();
  private npcs = new Map<string, HTMLImageElement>();
  private monsters = new Map<string, HTMLImageElement>();
  private loadedCount = 0;
  private totalCount = 0;
  private started = false;
  private listeners = new Set<() => void>();
  public version = 0;

  ensureLoaded(): void {
    if (this.started || typeof Image === 'undefined') return;
    this.started = true;

    const terrainEntries: Array<[HdTerrainKey, string]> = [
      ['grass', tileGrassUrl],
      ['stone', tileStoneUrl],
      ['dirt', tileDirtUrl],
      ['sand', tileSandUrl],
      ['snow', tileSnowUrl],
      ['dungeon', tileDungeonUrl],
      ['water', tileWaterUrl],
      ['wood_bridge', tileWoodBridgeUrl],
      ['cliff', tileCliffUrl]
    ];

    const buildingEntries: Array<[BuildingKind, string]> = [
      ['cottage_shop', bldgShopUrl],
      ['cottage_forge', bldgForgeUrl],
      ['cottage_thatch', bldgThatchUrl],
      ['cottage_sanctuary', bldgSanctuaryUrl],
      ['cottage_salon', bldgSalonUrl],
      ['cottage_pet_sanctuary', bldgPetSanctuaryUrl],
      ['cottage_library', bldgLibraryUrl],
      ['cottage_bank', bldgBankUrl],
      ['fortress_knight', bldgFortressUrl],
      ['tower_wizard', bldgTowerWizardUrl],
      ['tower_archery', bldgTowerArcheryUrl]
    ];

    const treeEntries: Array<[HdTreeKey, string]> = [
      ['oak', treeOakUrl],
      ['blossom', treeBlossomUrl],
      ['pine', treePineUrl]
    ];

    const propEntries: Array<[HdPropKey, string]> = [
      ['fountain', propFountainUrl],
      ['quest_board', propQuestBoardUrl],
      ['sailboat', propSailboatUrl],
      ['brazier', propBrazierUrl],
      ['stump', propStumpUrl],
      ['ore', propOreUrl],
      ['dummy', propDummyUrl],
      ['fence', propFenceUrl],
      ['bush', propBushUrl],
      ['signpost', propSignpostUrl],
      ['tackle_crate', propTackleCrateUrl],
      ['flowers', propFlowersUrl],
      ['herb', propHerbUrl],
      ['chest', propChestUrl]
    ];

    const stationEntries: Array<[HdStationKey, string]> = [
      ['kitchen', stationKitchenUrl],
      ['smithing', stationSmithingUrl],
      ['cauldron', stationCauldronUrl],
      ['altar', stationAltarUrl]
    ];

    const heroEntries: Array<[HdHeroKey, string]> = [
      ['beginner', heroBeginnerUrl],
      ['knight', heroKnightUrl],
      ['paladin', heroPaladinUrl],
      ['berserker', heroBerserkerUrl],
      ['wizard', heroWizardUrl],
      ['bowman', heroBowmanUrl]
    ];

    const npcEntries: Array<[string, string]> = [
      ['npc_merchant', npcMerchantUrl],
      ['npc_stylist', npcStylistUrl],
      ['npc_exchange', npcExchangeUrl],
      ['npc_pq', npcPqUrl],
      ['npc_healer', npcHealerUrl],
      ['npc_slayer', npcSlayerUrl],
      ['npc_instructor_knight', npcInstructorKnightUrl],
      ['npc_instructor_wizard', npcInstructorWizardUrl],
      ['npc_instructor_ranger', npcInstructorRangerUrl],
      ['npc_blacksmith', npcBlacksmithUrl],
      ['npc_angler', npcAnglerUrl],
      ['npc_miner', npcMinerUrl],
      ['npc_banker', npcBankerUrl],
      ['npc_pet_keeper', npcPetKeeperUrl],
      ['npc_librarian', npcLibrarianUrl],
      ['npc_zahra', npcZahraUrl],
      ['npc_eirik', npcEirikUrl]
    ];

    const monsterEntries: Array<[string, string]> = [
      ['slime', monSlimeUrl],
      ['slime_crystal', monSlimeCrystalUrl],
      ['sand_crab', monSandCrabUrl],
      ['king_crab', monKingCrabUrl],
      ['beetle', monBeetleUrl],
      ['boar', monBoarUrl],
      ['wolf', monWolfUrl],
      ['spider', monSpiderUrl],
      ['goblin', monGoblinUrl],
      ['goblin_melee', monGoblinMeleeUrl],
      ['briar_brute', monBriarBruteUrl],
      ['skeleton', monSkeletonUrl],
      ['skeleton_sword', monSkeletonUrl],
      ['skeleton_archer', monSkeletonArcherUrl],
      ['orc_marauder', monOrcMarauderUrl],
      ['dread_knight', monDreadKnightUrl],
      ['imp', monImpUrl],
      ['golem', monGolemUrl],
      ['boss_warden', monBossWardenUrl],
      ['boss_lich', monBossLichUrl],
      ['slime_king', monSlimeKingUrl]
    ];

    this.totalCount =
      terrainEntries.length +
      buildingEntries.length +
      treeEntries.length +
      propEntries.length +
      stationEntries.length +
      heroEntries.length +
      npcEntries.length +
      monsterEntries.length;

    const queue: Array<() => void> = [];
    const MAX_CONCURRENT = 8;
    let inFlight = 0;

    const pumpQueue = () => {
      while (inFlight < MAX_CONCURRENT && queue.length > 0) {
        const next = queue.shift();
        if (next) next();
      }
    };

    const enqueueLoad = <K>(target: Map<K, HTMLImageElement>, key: K, url: string) => {
      const attemptLoad = (attempt: number) => {
        inFlight++;
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          inFlight = Math.max(0, inFlight - 1);
          target.set(key, img);
          this.loadedCount++;
          this.version++;
          for (const fn of this.listeners) fn();
          pumpQueue();
        };
        img.onerror = () => {
          inFlight = Math.max(0, inFlight - 1);
          if (attempt < 2) {
            const delayMs = attempt === 0 ? 350 : 900;
            setTimeout(() => {
              queue.push(() => attemptLoad(attempt + 1));
              pumpQueue();
            }, delayMs);
          } else {
            this.loadedCount++;
          }
          pumpQueue();
        };
        img.src = url;
      };
      queue.push(() => attemptLoad(0));
    };

    // Priority order: terrain & heroes first, then props/trees/stations/buildings, then NPCs & monsters
    for (const [k, u] of terrainEntries) enqueueLoad(this.terrains, k, u);
    for (const [k, u] of heroEntries) enqueueLoad(this.heroes, k, u);
    for (const [k, u] of treeEntries) enqueueLoad(this.trees, k, u);
    for (const [k, u] of propEntries) enqueueLoad(this.props, k, u);
    for (const [k, u] of stationEntries) enqueueLoad(this.stations, k, u);
    for (const [k, u] of buildingEntries) enqueueLoad(this.buildings, k, u);
    for (const [k, u] of npcEntries) enqueueLoad(this.npcs, k, u);
    for (const [k, u] of monsterEntries) enqueueLoad(this.monsters, k, u);
    pumpQueue();
  }

  onUpdate(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  getTerrain(key: HdTerrainKey): HTMLImageElement | null {
    this.ensureLoaded();
    return this.terrains.get(key) ?? null;
  }

  getBuilding(kind: BuildingKind): HTMLImageElement | null {
    this.ensureLoaded();
    return this.buildings.get(kind) ?? null;
  }

  getTree(key: HdTreeKey): HTMLImageElement | null {
    this.ensureLoaded();
    return this.trees.get(key) ?? null;
  }

  getProp(key: HdPropKey): HTMLImageElement | null {
    this.ensureLoaded();
    return this.props.get(key) ?? null;
  }

  getStation(key: HdStationKey): HTMLImageElement | null {
    this.ensureLoaded();
    return this.stations.get(key) ?? null;
  }

  getHero(key: HdHeroKey): HTMLImageElement | null {
    this.ensureLoaded();
    return this.heroes.get(key) ?? null;
  }

  getNpc(spriteKey: string): HTMLImageElement | null {
    this.ensureLoaded();
    return this.npcs.get(spriteKey) ?? null;
  }

  getMonster(spriteKey: string, isBoss = false): HTMLImageElement | null {
    this.ensureLoaded();
    if (spriteKey === 'slime' && isBoss) {
      const king = this.monsters.get('slime_king');
      if (king) return king;
    }
    return this.monsters.get(spriteKey) ?? null;
  }

  getReadyRatio(): number {
    return this.totalCount > 0 ? this.loadedCount / this.totalCount : 0;
  }
}

export const hdArtPack = new HdArtPackStore();

const hdWhiteSilhouetteCache = new WeakMap<HTMLImageElement, HTMLCanvasElement>();

/** Builds and caches a crisp solid-white hit-flash silhouette matching any 32-bit HD sprite's alpha. */
export function getHdWhiteSilhouette(img: HTMLImageElement): HTMLCanvasElement | null {
  if (typeof document === 'undefined' || !img.complete || img.naturalWidth <= 0) return null;
  const cached = hdWhiteSilhouetteCache.get(img);
  if (cached) return cached;
  const out = document.createElement('canvas');
  out.width = img.naturalWidth;
  out.height = img.naturalHeight;
  const ctx = out.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, out.width, out.height);
  hdWhiteSilhouetteCache.set(img, out);
  return out;
}

/** Maps a game TileType to our high-craft seamless 4x4 macro-tile terrain texture key. */
export function resolveHdTerrainKey(tile: TileType): HdTerrainKey | null {
  switch (tile) {
    case 'grass':
    case 'tree':
      return 'grass';
    case 'path':
      return 'dirt';
    case 'stone':
    case 'fountain':
      return 'stone';
    case 'sand':
      return 'sand';
    case 'snow':
      return 'snow';
    case 'floor_crypt':
    case 'floor_sanctum':
      return 'dungeon';
    case 'bridge':
      return 'wood_bridge';
    case 'cliff':
    case 'wall':
      return 'cliff';
    case 'water':
      return 'water';
    default:
      return null;
  }
}

/**
 * Draws a single tile slice from a seamless 256x256 (4x4 macro-tile) pixel-art texture
 * anchored to world coordinates (x % 4, y % 4) so large areas NEVER show a 1-tile grid repeat.
 */
export function drawHdMacroTile(
  ctx: CanvasRenderingContext2D,
  tex: HTMLImageElement,
  gx: number,
  gy: number,
  dx: number,
  dy: number,
  ts: number
): void {
  const cellW = tex.naturalWidth / 4;
  const cellH = tex.naturalHeight / 4;
  const mx = ((gx % 4) + 4) % 4;
  const my = ((gy % 4) + 4) % 4;
  ctx.drawImage(tex, mx * cellW, my * cellH, cellW, cellH, dx, dy, ts + 0.5, ts + 0.5);
}

/**
 * Paints rich organic curved biome transitions directly using the actual neighboring macro-tile
 * texture (clipped to smooth scalloped organic curves + grounded contact edge lip), eliminating
 * rigid square tile borders across meadows, cobblestone plazas, dirt roads, beaches & snowfields!
 */
export function paintHdOrganicBiomeTransitions(
  ctx: CanvasRenderingContext2D,
  map: ZoneMapData,
  ts: number,
  isValenhold: boolean
): void {
  const tileAt = (gx: number, gy: number): TileType | null => {
    if (gy < 0 || gy >= map.height || gx < 0 || gx >= map.width) return null;
    const raw = map.tiles[gy][gx];
    return isValenhold && raw === 'wall' ? 'grass' : raw;
  };

  // Biome overlap priority: higher priority gently overhangs lower priority with natural scalloped edge
  const priority = (t: TileType | null): number => {
    switch (t) {
      case 'snow':
        return 60;
      case 'grass':
      case 'tree':
        return 50;
      case 'path':
        return 40;
      case 'sand':
        return 30;
      case 'stone':
      case 'fountain':
        return 20;
      case 'floor_crypt':
      case 'floor_sanctum':
        return 15;
      default:
        return 0;
    }
  };

  const overhangShadow = (t: TileType): string => {
    if (t === 'snow') return 'rgba(54, 96, 146, 0.28)';
    if (t === 'grass' || t === 'tree') return 'rgba(18, 38, 14, 0.34)';
    if (t === 'path') return 'rgba(54, 32, 14, 0.28)';
    return 'rgba(84, 56, 24, 0.24)';
  };

  const edgeReach = Math.max(4, Math.round(ts * 0.16));
  const outerCornerReach = Math.max(5, Math.round(ts * 0.2));

  const traceScallopedEdge = (
    dir: 'n' | 's' | 'w' | 'e',
    dx: number,
    dy: number,
    seed: number,
    reach: number
  ) => {
    const segs = 5;
    ctx.beginPath();
    if (dir === 'n') {
      ctx.moveTo(dx - 0.5, dy - 0.5);
      ctx.lineTo(dx + ts + 0.5, dy - 0.5);
      ctx.lineTo(dx + ts + 0.5, dy + reach * 0.65);
      for (let i = segs; i >= 1; i--) {
        const x1 = dx + (i / segs) * ts;
        const x0 = dx + ((i - 1) / segs) * ts;
        const xm = (x0 + x1) * 0.5;
        const bulge = reach * (0.7 + ((hash2d(seed, i, 41) % 50) / 100));
        ctx.quadraticCurveTo(xm, dy + bulge, x0, dy + reach * 0.55);
      }
      ctx.closePath();
    } else if (dir === 's') {
      ctx.moveTo(dx - 0.5, dy + ts + 0.5);
      ctx.lineTo(dx + ts + 0.5, dy + ts + 0.5);
      ctx.lineTo(dx + ts + 0.5, dy + ts - reach * 0.65);
      for (let i = segs; i >= 1; i--) {
        const x1 = dx + (i / segs) * ts;
        const x0 = dx + ((i - 1) / segs) * ts;
        const xm = (x0 + x1) * 0.5;
        const bulge = reach * (0.7 + ((hash2d(seed, i, 59) % 50) / 100));
        ctx.quadraticCurveTo(xm, dy + ts - bulge, x0, dy + ts - reach * 0.55);
      }
      ctx.closePath();
    } else if (dir === 'w') {
      ctx.moveTo(dx - 0.5, dy - 0.5);
      ctx.lineTo(dx - 0.5, dy + ts + 0.5);
      ctx.lineTo(dx + reach * 0.65, dy + ts + 0.5);
      for (let i = segs; i >= 1; i--) {
        const y1 = dy + (i / segs) * ts;
        const y0 = dy + ((i - 1) / segs) * ts;
        const ym = (y0 + y1) * 0.5;
        const bulge = reach * (0.7 + ((hash2d(seed, i, 73) % 50) / 100));
        ctx.quadraticCurveTo(dx + bulge, ym, dx + reach * 0.55, y0);
      }
      ctx.closePath();
    } else {
      ctx.moveTo(dx + ts + 0.5, dy - 0.5);
      ctx.lineTo(dx + ts + 0.5, dy + ts + 0.5);
      ctx.lineTo(dx + ts - reach * 0.65, dy + ts + 0.5);
      for (let i = segs; i >= 1; i--) {
        const y1 = dy + (i / segs) * ts;
        const y0 = dy + ((i - 1) / segs) * ts;
        const ym = (y0 + y1) * 0.5;
        const bulge = reach * (0.7 + ((hash2d(seed, i, 89) % 50) / 100));
        ctx.quadraticCurveTo(dx + ts - bulge, ym, dx + ts - reach * 0.55, y0);
      }
      ctx.closePath();
    }
  };

  for (let y = 0; y < map.height; y++) {
    for (let x = 0; x < map.width; x++) {
      const cur = tileAt(x, y);
      if (!cur || cur === 'water' || cur === 'bridge' || cur === 'cliff' || cur === 'wall') continue;
      const curP = priority(cur);
      if (curP <= 0) continue;

      const dx = x * ts;
      const dy = y * ts;
      const dirs: Array<['n' | 's' | 'w' | 'e', number, number]> = [
        ['n', x, y - 1],
        ['s', x, y + 1],
        ['w', x - 1, y],
        ['e', x + 1, y]
      ];

      // Clip ALL transitions for this tile strictly inside (dx, dy, ts, ts) so zero shadow or arc ever leaks onto neighbor tiles!
      ctx.save();
      ctx.beginPath();
      ctx.rect(dx, dy, ts + 0.5, ts + 0.5);
      ctx.clip();

      // 1. Cardinal organic scalloped turf/road overhangs
      const drawnSides = new Map<'n' | 's' | 'w' | 'e', TileType>();
      for (const [dir, nx, ny] of dirs) {
        const nb = tileAt(nx, ny);
        if (!nb || priority(nb) <= curP) continue;
        const nbKey = resolveHdTerrainKey(nb);
        if (!nbKey) continue;
        const nbTex = hdArtPack.getTerrain(nbKey);
        if (!nbTex) continue;
        drawnSides.set(dir, nb);

        // Soft cast contact lip beneath overhanging turf/dirt
        ctx.save();
        traceScallopedEdge(dir, dx, dy, x * 31 + y * 17, edgeReach + 1.8);
        ctx.fillStyle = overhangShadow(nb);
        ctx.fill();
        ctx.restore();

        // Actual neighboring pixel-art texture clipped cleanly into the organic curve!
        ctx.save();
        traceScallopedEdge(dir, dx, dy, x * 31 + y * 17, edgeReach);
        ctx.clip();
        drawHdMacroTile(ctx, nbTex, x, y, dx, dy, ts);
        ctx.restore();
      }

      // 2. Clean tile-clipped corner transitions:
      //    - Inner concave fillet when BOTH adjacent cardinal sides overhang (rounds sharp 90° road/courtyard corners!)
      //    - Subtle outer corner patch ONLY when NEITHER adjacent cardinal side overhangs (diagonal corner touch)
      const cornerPairs: Array<['n' | 's', 'w' | 'e', number, number, number, number]> = [
        ['n', 'w', dx, dy, x - 1, y - 1],
        ['n', 'e', dx + ts, dy, x + 1, y - 1],
        ['s', 'w', dx, dy + ts, x - 1, y + 1],
        ['s', 'e', dx + ts, dy + ts, x + 1, y + 1]
      ];
      for (const [vDir, hDir, cx, cy, diagX, diagY] of cornerPairs) {
        const vNb = drawnSides.get(vDir);
        const hNb = drawnSides.get(hDir);
        const bothSides = Boolean(vNb && hNb);
        const neitherSide = !vNb && !hNb;
        if (!bothSides && !neitherSide) continue;

        const targetTile = bothSides ? vNb! : tileAt(diagX, diagY);
        if (!targetTile || priority(targetTile) <= curP) continue;
        const tKey = resolveHdTerrainKey(targetTile);
        if (!tKey) continue;
        const tTex = hdArtPack.getTerrain(tKey);
        if (!tTex) continue;

        const r = bothSides ? ts * 0.34 : outerCornerReach;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r + 1.6, 0, Math.PI * 2);
        ctx.fillStyle = overhangShadow(targetTile);
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.clip();
        drawHdMacroTile(ctx, tTex, x, y, dx, dy, ts);
        ctx.restore();
      }

      ctx.restore();
    }
  }

  // 3. Broad subtle world-space dappled meadow/stone color modulation so huge maps feel painterly & non-repetitive!
  ctx.save();
  for (let y = 0; y < map.height; y += 3) {
    for (let x = 0; x < map.width; x += 3) {
      const t = tileAt(x, y);
      if (t !== 'grass' && t !== 'path' && t !== 'sand' && t !== 'stone') continue;
      const roll = hash2d(x, y, 509) % 100;
      if (roll > 42) continue;
      const warm = roll < 22;
      const cx = (x + 1.5) * ts;
      const cy = (y + 1.5) * ts;
      const rad = ts * (2.2 + (roll % 3) * 0.55);
      const grad = ctx.createRadialGradient(cx, cy, ts * 0.2, cx, cy, rad);
      if (warm) {
        grad.addColorStop(0, 'rgba(255, 240, 168, 0.065)');
        grad.addColorStop(1, 'rgba(255, 240, 168, 0)');
      } else {
        grad.addColorStop(0, 'rgba(18, 48, 56, 0.065)');
        grad.addColorStop(1, 'rgba(18, 48, 56, 0)');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
    }
  }
  ctx.restore();
}

// ==================== ZERO-OVERHEAD CACHED AAA PIXEL-ART SPRITE SHADER ====================
// Applies authentic Sea-of-Stars / Chrono Trigger / Minish Cap "Sel-Out" (hue-shifted tinted
// outlines replacing harsh flat black borders) + NW sunlit rim highlight + cool SE shading bounce
// to any cached Hero, NPC, or Monster sprite canvas — preserving 100% of dynamic gear & 100+ animations!

const hdSpriteShaderCache = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();

export function getHdEnhancedSprite(src: HTMLCanvasElement): HTMLCanvasElement {
  if (typeof document === 'undefined') return src;
  const cached = hdSpriteShaderCache.get(src);
  if (cached) return cached;

  const w = src.width;
  const h = src.height;
  if (w <= 0 || h <= 0) return src;

  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d');
  if (!ctx) return src;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, 0, 0);

  let imgData: ImageData;
  try {
    imgData = ctx.getImageData(0, 0, w, h);
  } catch {
    return src;
  }
  const d = imgData.data;
  // Snapshot original pixels so neighbors are read cleanly without feedback
  const orig = new Uint8ClampedArray(d);

  const idxOf = (x: number, y: number) => (y * w + x) * 4;
  const isOpaqueOrig = (x: number, y: number): boolean => {
    if (x < 0 || y < 0 || x >= w || y >= h) return false;
    return orig[idxOf(x, y) + 3] > 28;
  };
  const isDarkOutlineOrig = (x: number, y: number): boolean => {
    if (!isOpaqueOrig(x, y)) return false;
    const i = idxOf(x, y);
    return orig[i] <= 46 && orig[i + 1] <= 38 && orig[i + 2] <= 36;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = idxOf(x, y);
      const a = orig[i + 3];
      if (a <= 28) continue;

      const r = orig[i];
      const g = orig[i + 1];
      const b = orig[i + 2];

      // 1. Hue-shifted Selective Outlining (Sel-Out): replace harsh flat dark outline pixels
      // with a rich dark hue-shifted version of the adjacent interior body/armor/hair color!
      if (r <= 46 && g <= 38 && b <= 36) {
        let bestR = 0;
        let bestG = 0;
        let bestB = 0;
        let bestLuma = -1;
        const dirs = [
          [x, y + 1],
          [x + 1, y],
          [x, y - 1],
          [x - 1, y]
        ];
        for (const [nx, ny] of dirs) {
          if (!isOpaqueOrig(nx, ny) || isDarkOutlineOrig(nx, ny)) continue;
          const ni = idxOf(nx, ny);
          const nr = orig[ni];
          const ng = orig[ni + 1];
          const nb = orig[ni + 2];
          const luma = nr * 0.299 + ng * 0.587 + nb * 0.114;
          if (luma > bestLuma) {
            bestLuma = luma;
            bestR = nr;
            bestG = ng;
            bestB = nb;
          }
        }
        if (bestLuma > 38) {
          // Top-left sunlit outline edges get slightly warmer/softer ink; bottom-right stays deeper indigo-umber
          const isTopLeftOutline = !isOpaqueOrig(x, y - 1) || !isOpaqueOrig(x - 1, y);
          const factor = isTopLeftOutline ? 0.34 : 0.24;
          d[i] = Math.min(255, Math.round(bestR * factor + (isTopLeftOutline ? 16 : 8)));
          d[i + 1] = Math.min(255, Math.round(bestG * factor + (isTopLeftOutline ? 11 : 6)));
          d[i + 2] = Math.min(255, Math.round(bestB * factor + (isTopLeftOutline ? 10 : 14)));
        }
        continue;
      }

      // 2. Crisp NW sunlit rim highlight on top-left interior silhouette edges (gives instant 3D pixel volume!)
      const aboveEdge = isDarkOutlineOrig(x, y - 1) || !isOpaqueOrig(x, y - 1);
      const leftEdge = isDarkOutlineOrig(x - 1, y) || !isOpaqueOrig(x - 1, y);
      const belowEdge = isDarkOutlineOrig(x, y + 1) || !isOpaqueOrig(x, y + 1);
      const rightEdge = isDarkOutlineOrig(x + 1, y) || !isOpaqueOrig(x + 1, y);

      if ((aboveEdge || leftEdge) && !belowEdge) {
        // Warm golden top-left rim light
        const lift = aboveEdge && leftEdge ? 22 : 13;
        d[i] = Math.min(255, r + lift + 4);
        d[i + 1] = Math.min(255, g + lift + 1);
        d[i + 2] = Math.min(255, b + Math.round(lift * 0.6));
      } else if (belowEdge && rightEdge) {
        // Cool indigo-violet underside bounce shade
        d[i] = Math.max(0, Math.round(r * 0.86));
        d[i + 1] = Math.max(0, Math.round(g * 0.88));
        d[i + 2] = Math.min(255, Math.round(b * 0.96 + 6));
      } else {
        // Gentle saturation/warmth harmony with our lush HD-2D sunlit world
        const avg = (r + g + b) / 3;
        d[i] = Math.min(255, Math.max(0, Math.round(avg + (r - avg) * 1.08 + 2)));
        d[i + 1] = Math.min(255, Math.max(0, Math.round(avg + (g - avg) * 1.06 + 1)));
        d[i + 2] = Math.min(255, Math.max(0, Math.round(avg + (b - avg) * 1.07)));
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  hdSpriteShaderCache.set(src, out);
  return out;
}
