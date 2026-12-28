import { afterEach, describe, expect, it } from 'vitest';
import {
  ARCHWAY_PROP_KINDS,
  OVERWORLD_BLUEPRINTS,
  getArchwayGeometry,
  getWorldPropCollider,
  getWorldPropColliders,
  getZoneSubAreaName,
  getZoneWorldProps,
  isBoxWalkable,
  type ArchwayPropKind,
  type PropKind
} from '@lutik/shared';
import { drawArchwayOverhead, drawArchwayPillars } from '../archwayRenderer';
import {
  drawCauldronGroundAndProps,
  drawForgeArchitecture,
  drawForgeGround,
  drawKitchenArchitecture,
  drawKitchenGround,
  drawRuneAltarGroundAndProps,
  resolveCauldronStationTheme,
  resolveForgeStationTheme,
  resolveKitchenStationTheme,
  resolveRuneAltarStationTheme,
  type CauldronStationTheme,
  type ForgeStationTheme,
  type KitchenStationTheme,
  type RuneAltarStationTheme
} from '../craftingStationArt';
import {
  BUILDING_EAVE_PAD_TILES,
  BUILDING_EMBLEMS,
  BUILDING_EMBLEM_BY_KIND,
  buildUniqueBuildings
} from '../buildingSprites';
import { WORLD_TEXEL_PER_TILE } from '../worldPalette';
import { registerStorytellingProps } from '../storytellingPropSprites';
import { STARFALL_LANDING_BUILDINGS, buildSceneryAtlas, type BuildingKind } from '../scenery';
import { buildTileAtlas, type EdgeOverlaySet } from '../tiles';

interface RecordedCanvas {
  width: number;
  height: number;
  ops: string[];
  getContext: () => Record<string, unknown>;
}

function installRecordingCanvasStub(): () => void {
  const prevDoc = (globalThis as { document?: unknown }).document;
  (globalThis as { document?: unknown }).document = {
    createElement: (tag: string): RecordedCanvas => {
      if (tag !== 'canvas') {
        throw new Error(`Unexpected element tag: ${tag}`);
      }
      const ops: string[] = [];
      let fillStyle: unknown = '';
      let strokeStyle: unknown = '';
      let lineWidth = 1;
      let globalAlpha = 1;
      const ctx = {
        get fillStyle() {
          return fillStyle;
        },
        set fillStyle(v: unknown) {
          fillStyle = v;
        },
        get strokeStyle() {
          return strokeStyle;
        },
        set strokeStyle(v: unknown) {
          strokeStyle = v;
        },
        get lineWidth() {
          return lineWidth;
        },
        set lineWidth(v: number) {
          lineWidth = v;
        },
        get globalAlpha() {
          return globalAlpha;
        },
        set globalAlpha(v: number) {
          globalAlpha = v;
        },
        imageSmoothingEnabled: false,
        save: () => ops.push('save'),
        restore: () => ops.push('restore'),
        beginPath: () => ops.push('bp'),
        closePath: () => ops.push('cp'),
        moveTo: (x: number, y: number) => ops.push(`m:${x.toFixed(1)},${y.toFixed(1)}`),
        lineTo: (x: number, y: number) => ops.push(`l:${x.toFixed(1)},${y.toFixed(1)}`),
        quadraticCurveTo: (cx: number, cy: number, x: number, y: number) =>
          ops.push(`q:${cx.toFixed(1)},${cy.toFixed(1)},${x.toFixed(1)},${y.toFixed(1)}`),
        bezierCurveTo: (c1x: number, c1y: number, c2x: number, c2y: number, x: number, y: number) =>
          ops.push(`b:${c1x.toFixed(1)},${c1y.toFixed(1)},${c2x.toFixed(1)},${c2y.toFixed(1)},${x.toFixed(1)},${y.toFixed(1)}`),
        arc: (x: number, y: number, r: number) => ops.push(`a:${x.toFixed(1)},${y.toFixed(1)},${r.toFixed(1)}`),
        ellipse: (x: number, y: number, rx: number, ry: number) =>
          ops.push(`e:${x.toFixed(1)},${y.toFixed(1)},${rx.toFixed(1)},${ry.toFixed(1)}`),
        fillRect: (x: number, y: number, w: number, h: number) =>
          ops.push(`fr:${String(fillStyle)}:${x},${y},${w},${h}`),
        strokeRect: (x: number, y: number, w: number, h: number) =>
          ops.push(`sr:${String(strokeStyle)}:${x},${y},${w},${h}`),
        clearRect: (x: number, y: number, w: number, h: number) => ops.push(`cr:${x},${y},${w},${h}`),
        fill: () => ops.push(`f:${String(fillStyle)}`),
        stroke: () => ops.push(`s:${String(strokeStyle)}:${lineWidth}`),
        translate: (x: number, y: number) => ops.push(`tr:${x},${y}`),
        scale: (x: number, y: number) => ops.push(`sc:${x},${y}`),
        rotate: (a: number) => ops.push(`rot:${a.toFixed(2)}`),
        drawImage: () => ops.push('img'),
        getImageData: (_x: number, _y: number, w: number, h: number) => ({
          width: w,
          height: h,
          data: new Uint8ClampedArray(Math.max(0, w * h * 4))
        }),
        putImageData: () => ops.push('putImageData'),
        createLinearGradient: (x0: number, y0: number, x1: number, y1: number) => {
          const stops: string[] = [];
          return {
            addColorStop: (o: number, c: string) => stops.push(`${o}:${c}`),
            toString: () => `lg(${x0},${y0},${x1},${y1}|${stops.join(',')})`
          };
        },
        createRadialGradient: (x0: number, y0: number, r0: number, x1: number, y1: number, r1: number) => {
          const stops: string[] = [];
          return {
            addColorStop: (o: number, c: string) => stops.push(`${o}:${c}`),
            toString: () => `rg(${x0},${y0},${r0},${x1},${y1},${r1}|${stops.join(',')})`
          };
        }
      };
      return {
        width: 0,
        height: 0,
        ops,
        getContext: () => ctx
      };
    }
  };
  return () => {
    if (prevDoc === undefined) {
      delete (globalThis as { document?: unknown }).document;
    } else {
      (globalThis as { document?: unknown }).document = prevDoc;
    }
  };
}

let restoreDocument: (() => void) | null = null;

afterEach(() => {
  if (restoreDocument) {
    restoreDocument();
    restoreDocument = null;
  }
});

describe('Unique Architectural Buildings, High-Craft Storytelling Props & Era 1 World Craft', () => {
  it('builds all 13 bespoke non-clone buildings locked to 32px/tile world texel density with distinct silhouettes and draw signatures', () => {
    restoreDocument = installRecordingCanvasStub();
    const buildings = buildUniqueBuildings();

    const expectedKinds: BuildingKind[] = [
      'cottage_bank',
      'cottage_forge',
      'cottage_shop',
      'tower_wizard',
      'cottage_pet_sanctuary',
      'cottage_thatch',
      'cottage_watchhouse',
      'cottage_sanctuary',
      'cottage_salon',
      'cottage_library',
      'fortress_knight',
      'tower_archery',
      'cottage_boathouse'
    ];

    expect([...buildings.keys()].sort()).toEqual([...expectedKinds].sort());
    expect(STARFALL_LANDING_BUILDINGS[0]?.kind).toBe('cottage_watchhouse');

    const signatures = new Set<string>();
    for (const kind of expectedKinds) {
      const canvas = buildings.get(kind) as unknown as RecordedCanvas;
      expect(canvas, `Missing building ${kind}`).toBeDefined();
      const footprintTilesW = kind === 'cottage_bank' ? 5 : kind === 'fortress_knight' ? 4 : 3;
      const expectedPxW = Math.round((footprintTilesW + BUILDING_EAVE_PAD_TILES * 2) * WORLD_TEXEL_PER_TILE);
      expect(canvas.width, `${kind} width must lock to exact 32px/tile (${expectedPxW}px)`).toBe(expectedPxW);
      expect(canvas.height, `${kind} height must be >= 116px at 32px/tile`).toBeGreaterThanOrEqual(116);
      expect(canvas.ops.length, `${kind} must render rich multi-part pixel architecture`).toBeGreaterThanOrEqual(40);
      signatures.add(`${canvas.width}x${canvas.height}:${canvas.ops.join('|')}`);
    }

    // Zero clones: all 13 architectural sprites must be strictly unique
    expect(signatures.size).toBe(expectedKinds.length);

    // Verify iconic hero silhouettes locked at 32px/tile (5.5*32=176, 4.5*32=144, 3.5*32=112)
    expect(buildings.get('cottage_bank')!.width).toBe(176);
    expect(buildings.get('fortress_knight')!.width).toBe(144);
    expect(buildings.get('cottage_watchhouse')!.width).toBe(112);
    expect(buildings.get('tower_wizard')!.height).toBeGreaterThan(buildings.get('cottage_shop')!.height);
    expect(buildings.get('tower_archery')!.height).toBeGreaterThan(buildings.get('cottage_pet_sanctuary')!.height);
  });

  it('builds complete organic biome transition overlays with rounded concave inner corners and varied ground tiles', () => {
    restoreDocument = installRecordingCanvasStub();
    const atlas = buildTileAtlas();

    expect(atlas.variants.get('grass')?.length).toBe(6);
    expect(atlas.variants.get('path')?.length).toBe(6);
    expect(atlas.variants.get('sand')?.length).toBe(6);

    const edgeSets: Array<[string, EdgeOverlaySet]> = [
      ['grassOverDirt', atlas.grassOverDirt],
      ['grassOverStone', atlas.grassOverStone],
      ['grassOverSand', atlas.grassOverSand],
      ['dirtOverStone', atlas.dirtOverStone],
      ['dirtOverSand', atlas.dirtOverSand],
      ['sandOverDirt', atlas.sandOverDirt],
      ['sandOverStone', atlas.sandOverStone],
      ['sandOverWater', atlas.sandOverWater],
      ['stoneOverWater', atlas.stoneOverWater],
      ['bankOverWater', atlas.bankOverWater],
      ['snowOverGrass', atlas.snowOverGrass],
      ['snowOverDirt', atlas.snowOverDirt],
      ['snowOverStone', atlas.snowOverStone],
      ['snowOverIce', atlas.snowOverIce]
    ];

    const keys: Array<keyof EdgeOverlaySet> = [
      'n',
      's',
      'e',
      'w',
      'nw',
      'ne',
      'sw',
      'se',
      'inNW',
      'inNE',
      'inSW',
      'inSE'
    ];

    for (const [name, set] of edgeSets) {
      for (const k of keys) {
        const canvas = set[k] as unknown as RecordedCanvas;
        expect(canvas, `${name}.${k} must exist`).toBeDefined();
        expect(canvas.width, `${name}.${k} width`).toBe(32);
        expect(canvas.height, `${name}.${k} height`).toBe(32);
        expect(canvas.ops.length, `${name}.${k} must paint organic pixels`).toBeGreaterThan(10);
      }
    }
  });

  it('registers all 11 civic and wilderness storytelling props with truthful grounded or walkable colliders', () => {
    restoreDocument = installRecordingCanvasStub();
    const propMap = new Map<PropKind, HTMLCanvasElement>();
    registerStorytellingProps(propMap);

    const storytellingKinds: PropKind[] = [
      'street_lamp',
      'market_stall',
      'flower_planter',
      'town_bench',
      'barrel_cluster',
      'ruin_arch',
      'ruin_pillar',
      'waymarker',
      'fallen_log',
      'hunter_tent',
      'lily_pads',
      'shipwreck_hull',
      'wreck_debris'
    ];

    const signatures = new Set<string>();
    for (const kind of storytellingKinds) {
      const canvas = propMap.get(kind) as unknown as RecordedCanvas;
      expect(canvas, `Missing storytelling prop sprite for ${kind}`).toBeDefined();
      expect(canvas.width).toBeGreaterThanOrEqual(32);
      expect(canvas.height).toBeGreaterThanOrEqual(30);
      expect(canvas.ops.length).toBeGreaterThanOrEqual(12);
      signatures.add(`${canvas.width}x${canvas.height}:${canvas.ops.join('|')}`);

      const collider = getWorldPropCollider({ kind, x: 10, y: 10 });
      if (kind === 'ruin_arch' || kind === 'lily_pads' || kind === 'wreck_debris') {
        expect(collider, `${kind} must stay walkable`).toBeNull();
      } else {
        expect(collider, `${kind} must have a grounded solid footprint`).not.toBeNull();
        expect(collider!.maxX).toBeGreaterThan(collider!.minX);
        expect(collider!.maxY).toBeGreaterThan(collider!.minY);
      }
    }
    expect(signatures.size).toBe(storytellingKinds.length);
  });

  it('carves cliff-fed waterfalls, hidden quarries, ecological habitats, and civic vignettes across Era 1 zones', () => {
    const countCliffWaterfalls = (tiles: string[][]): number => {
      let count = 0;
      for (let y = 1; y < tiles.length; y++) {
        for (let x = 0; x < tiles[y].length; x++) {
          if (tiles[y][x] === 'water' && tiles[y - 1][x] === 'cliff') {
            count++;
          }
        }
      }
      return count;
    };

    // Whispering Meadows: Hidden Copper Quarry Cove + Northern Waterfall Cliff + Ecological resources
    const meadows = OVERWORLD_BLUEPRINTS.meadows.map;
    expect(countCliffWaterfalls(meadows.tiles)).toBeGreaterThanOrEqual(2);
    expect(getZoneSubAreaName('meadows', 6, 4)).toBe('Hidden Copper Quarry');
    expect(meadows.tiles[1][4]).toBe('cliff');
    expect(meadows.tiles[2][4]).toBe('stone');
    const quarryCopper = (meadows.resourceNodes ?? []).filter(
      (n) => n.tierId === 'copper_vein' && n.x <= 9 && n.y <= 5
    );
    expect(quarryCopper.length).toBe(3);

    // All 3 other Era 1 outdoor adventure maps also feature live cliff-fed waterfalls
    expect(countCliffWaterfalls(OVERWORLD_BLUEPRINTS.whisperwood.map.tiles)).toBeGreaterThanOrEqual(2);
    expect(countCliffWaterfalls(OVERWORLD_BLUEPRINTS.sunbrook_crossing.map.tiles)).toBeGreaterThanOrEqual(2);
    expect(countCliffWaterfalls(OVERWORLD_BLUEPRINTS.briarwood_thicket.map.tiles)).toBeGreaterThanOrEqual(2);

    // Sunbrook Crossing Copper & Iron Bluff quarry amphitheater is framed by cliffs
    const sunbrook = OVERWORLD_BLUEPRINTS.sunbrook_crossing.map;
    expect(sunbrook.tiles[2][36]).toBe('cliff');
    expect(sunbrook.tiles[4][36]).toBe('stone');

    // Valenhold Haven uses our civic street lamps, planters, benches, market stalls & barrels
    const valProps = new Set((getZoneWorldProps('valenhold') ?? []).map((p) => p.kind));
    for (const expected of ['street_lamp', 'flower_planter', 'town_bench', 'market_stall', 'barrel_cluster'] as const) {
      expect(valProps.has(expected), `Valenhold missing civic prop ${expected}`).toBe(true);
    }

    // Starfall Landing features the beached Dawnrunner shipwreck hull & debris beside spawn
    const landingProps = new Set((getZoneWorldProps('tutorial_island') ?? []).map((p) => p.kind));
    expect(landingProps.has('shipwreck_hull')).toBe(true);
    expect(landingProps.has('wreck_debris')).toBe(true);

    // Walkable ruin archway into Meadows Watchtower Ruins keeps the approach completely unobstructed
    expect(isBoxWalkable(meadows, 31, 18)).toBe(true);
    expect(isBoxWalkable(meadows, 31, 16)).toBe(true);
  });

  it('provides strictly unique multi-variant sprites across trees, rocks, logs, stumps, driftwood, foliage, and cargo props', () => {
    restoreDocument = installRecordingCanvasStub();
    const tileAtlas = buildTileAtlas();
    const sceneryAtlas = buildSceneryAtlas();

    const uniqueSignatures = (canvases: HTMLCanvasElement[]): number => {
      const sigs = new Set<string>();
      for (const c of canvases) {
        const rec = c as unknown as RecordedCanvas;
        sigs.add(`${rec.width}x${rec.height}:${rec.ops.join('|')}`);
      }
      return sigs.size;
    };

    // 8 distinct tree species & silhouettes
    expect(tileAtlas.treeCanopies.length).toBe(8);
    expect(uniqueSignatures(tileAtlas.treeCanopies)).toBe(8);

    // 6 distinct boulder/pebble formations for both meadow granite and coastal limestone
    expect(sceneryAtlas.meadowRocks.length).toBe(6);
    expect(sceneryAtlas.coastalRocks.length).toBe(6);
    expect(uniqueSignatures(sceneryAtlas.meadowRocks)).toBe(6);
    expect(uniqueSignatures(sceneryAtlas.coastalRocks)).toBe(6);

    // Every repeating natural & world prop ships strictly distinct variants
    const expectedMinCounts: Array<[PropKind, number]> = [
      ['fallen_log', 4],
      ['stump', 4],
      ['wreck_debris', 4],
      ['fern', 4],
      ['flowers_gold', 4],
      ['flowers_blue', 4],
      ['flowers_red', 4],
      ['barrel_cluster', 3],
      ['supply_crates', 3],
      ['lily_pads', 3],
      ['ruin_pillar', 3],
      ['waymarker', 2],
      ['flower_planter', 3]
    ];
    for (const [kind, minCount] of expectedMinCounts) {
      const list = sceneryAtlas.propVariants.get(kind);
      expect(list, `Missing propVariants for ${kind}`).toBeDefined();
      expect(list!.length, `${kind} variant count`).toBeGreaterThanOrEqual(minCount);
      expect(uniqueSignatures(list!), `${kind} must have strictly unique variants`).toBe(list!.length);
    }

    // All 7 micro-lair entrances are handcrafted 56x48 (32px/tile) pixel-art sprites (zero vector polygons)
    const expectedLairs = [
      'lair_slime_crack',
      'lair_mill_cellar',
      'lair_whisper_hollow',
      'lair_prospector_shaft',
      'lair_goblin_hut',
      'lair_spider_hollow',
      'lair_blight_burrow'
    ];
    const lairCanvases: HTMLCanvasElement[] = [];
    for (const lairId of expectedLairs) {
      const sprite = sceneryAtlas.lairEntrances.get(lairId);
      expect(sprite, `Missing pixel-art lair sprite for ${lairId}`).toBeDefined();
      expect(sprite!.width).toBe(56);
      expect(sprite!.height).toBe(48);
      lairCanvases.push(sprite!);
    }
    expect(uniqueSignatures(lairCanvases)).toBe(expectedLairs.length);
  });

  it('replaces building text banners with 13 distinct, well-formed pixel-art themed logo emblems', () => {
    const buildingKinds = Object.keys(BUILDING_EMBLEM_BY_KIND) as BuildingKind[];
    expect(buildingKinds.length).toBe(13);

    const emblemKinds = new Set(Object.values(BUILDING_EMBLEM_BY_KIND));
    expect(emblemKinds.size).toBe(13);
    expect(BUILDING_EMBLEM_BY_KIND.cottage_forge).toBe('forge_anvil');

    const iconSignatures = new Set<string>();
    for (const kind of buildingKinds) {
      const emblemKind = BUILDING_EMBLEM_BY_KIND[kind];
      const spec = BUILDING_EMBLEMS[emblemKind];
      expect(spec, `Missing emblem spec for ${kind} (${emblemKind})`).toBeDefined();
      expect(spec.rows.length, `${emblemKind} must have >= 7 pixel rows`).toBeGreaterThanOrEqual(7);
      const width = spec.rows[0]!.length;
      expect(width, `${emblemKind} must have >= 16 pixel cols`).toBeGreaterThanOrEqual(16);

      let litPixels = 0;
      for (const row of spec.rows) {
        expect(row.length, `${emblemKind} row width mismatch`).toBe(width);
        for (const ch of row) {
          if (ch === '.' || ch === ' ') continue;
          expect(spec.palette[ch], `${emblemKind} missing palette color for '${ch}'`).toBeDefined();
          litPixels++;
        }
      }
      expect(litPixels, `${emblemKind} must paint a readable multi-pixel silhouette`).toBeGreaterThanOrEqual(45);
      iconSignatures.add(`${spec.shape}:${spec.rows.join('|')}`);
    }

    expect(iconSignatures.size).toBe(13);
  });

  it('renders all 9 grand walk-under entryway archways with twin solid pillars and distinct overhead silhouettes', () => {
    restoreDocument = installRecordingCanvasStub();
    const kinds = Array.from(ARCHWAY_PROP_KINDS) as ArchwayPropKind[];
    expect(kinds.length).toBe(9);

    const pillarSigs = new Set<string>();
    const overheadSigs = new Set<string>();
    for (const kind of kinds) {
      const prop = { kind, x: 10.5, y: 8.6, spanTiles: 3.4 };
      const geom = getArchwayGeometry(prop);
      expect(getWorldPropColliders(prop).length).toBe(2);

      const pCanvas = document.createElement('canvas') as unknown as RecordedCanvas;
      const pCtx = pCanvas.getContext() as unknown as CanvasRenderingContext2D;
      drawArchwayPillars(pCtx, prop, geom, 32, 'valenhold', {
        drawContactShadow: () => undefined,
        drawGroundEmbedding: () => undefined,
        getTileAt: () => 'stone'
      });
      expect(pCanvas.ops.length, `${kind} pillars should paint detailed pixel geometry`).toBeGreaterThan(20);
      pillarSigs.add(pCanvas.ops.join('|'));

      const oCanvas = document.createElement('canvas') as unknown as RecordedCanvas;
      const oCtx = oCanvas.getContext() as unknown as CanvasRenderingContext2D;
      const glows = drawArchwayOverhead(oCtx, prop, geom, 32, 1200, 'valenhold');
      expect(oCanvas.ops.length, `${kind} overhead lintel should paint detailed pixel geometry`).toBeGreaterThan(20);
      expect(Array.isArray(glows)).toBe(true);
      overheadSigs.add(oCanvas.ops.join('|'));
    }

    expect(pillarSigs.size).toBe(kinds.length);
    expect(overheadSigs.size).toBe(kinds.length);
  });

  it('assigns distinct biome-integrated themes and unique art to every forge, kitchen, cauldron, and runic altar', () => {
    restoreDocument = installRecordingCanvasStub();

    // 1. All 5 Forge themes are distinct and paint unique organic quarry/foundry grounds + bespoke workshop canopies
    const forgeCases: Array<[string, string, boolean, boolean, ForgeStationTheme]> = [
      ['tutorial_grove', 'anvil_tutorial_grove', false, false, 'starfall_quarry'],
      ['ironpeak', 'anvil_ironpeak', false, false, 'ironpeak_forge'],
      ['ironpeak', 'smelter_ironpeak', false, true, 'ironpeak_smelter'],
      ['valenhold_forge', 'anvil_valenhold_forge', true, false, 'valenhold_foundry'],
      ['guild_hall_demo', 'guild_hall_demo_anvil', true, false, 'guild_foundry']
    ];
    const forgeSigs = new Set<string>();
    for (const [zoneId, nodeId, isIndoor, isSmelter, expected] of forgeCases) {
      const theme = resolveForgeStationTheme(zoneId, nodeId, isIndoor, isSmelter);
      expect(theme).toBe(expected);
      const canvas = document.createElement('canvas') as unknown as RecordedCanvas;
      const ctx = canvas.getContext() as unknown as CanvasRenderingContext2D;
      drawForgeGround(ctx, theme, 320, 10, 5, 32, 1000, false);
      drawForgeArchitecture(ctx, theme, 320, 190, 140, 32, 1000, false);
      expect(canvas.ops.length).toBeGreaterThan(25);
      forgeSigs.add(canvas.ops.join('|'));
    }
    expect(forgeSigs.size).toBe(forgeCases.length);

    // 2. All 12 Kitchen & Wilderness Hearth themes resolve cleanly and paint distinct biome art
    const kitchenCases: Array<[string, string, number, boolean, KitchenStationTheme]> = [
      ['tutorial_grove', 'campfire_tutorial_grove', 2, false, 'starfall_hearth'],
      ['valenhold', 'campfire_valenhold', 2, false, 'valenhold_plaza'],
      ['valenhold_hall', 'kitchen_valenhold_tavern', 3, true, 'valenhold_tavern'],
      ['mirrorlake', 'campfire_mirrorlake', 2, false, 'mirrorlake_smokehouse'],
      ['whisperwood', 'campfire_whisperwood', 2, false, 'whisperwood_camp'],
      ['starlight_cove', 'campfire_starlight_cove', 4, false, 'starlight_pavilion'],
      ['guild_hall_demo', 'guild_hall_demo_hearth', 4, true, 'guild_kitchen'],
      ['frostpeak_summit', 'campfire_frostpeak', 1, false, 'wild_frostpeak'],
      ['obsidian_caldera', 'campfire_caldera', 1, false, 'wild_caldera'],
      ['goblin_outpost', 'campfire_goblin_outpost', 1, false, 'wild_raider'],
      ['tutorial_harbor', 'campfire_tutorial_harbor', 1, false, 'wild_harbor'],
      ['meadows', 'campfire_meadow_crossroads', 1, false, 'wild_wayfarer']
    ];
    const kitchenSigs = new Set<string>();
    for (const [zoneId, nodeId, tier, isIndoor, expected] of kitchenCases) {
      const theme = resolveKitchenStationTheme(zoneId, nodeId, tier, isIndoor);
      expect(theme).toBe(expected);
      const canvas = document.createElement('canvas') as unknown as RecordedCanvas;
      const ctx = canvas.getContext() as unknown as CanvasRenderingContext2D;
      drawKitchenGround(ctx, theme, 320, 10, 5, 190, 32, 1000);
      drawKitchenArchitecture(ctx, theme, 320, 190, 140, 32, 1000, false);
      expect(canvas.ops.length).toBeGreaterThan(8);
      kitchenSigs.add(canvas.ops.join('|'));
    }
    expect(kitchenSigs.size).toBe(kitchenCases.length);

    // 3. All 4 Cauldron themes & all 5 Runic Altar themes resolve uniquely and paint bespoke biome details
    const cauldronCases: Array<[string, string, CauldronStationTheme]> = [
      ['tutorial_ruins', 'tut_cauldron_1', 'starfall_cauldron'],
      ['valenhold', 'cauldron_valenhold', 'valenhold_cauldron'],
      ['sunscorched_dunes', 'cauldron_dunes', 'dunes_cauldron'],
      ['guild_hall_demo', 'guild_hall_demo_cauldron', 'guild_cauldron']
    ];
    const cauldronSigs = new Set<string>();
    for (const [zoneId, nodeId, expected] of cauldronCases) {
      const theme = resolveCauldronStationTheme(zoneId, nodeId);
      expect(theme).toBe(expected);
      const canvas = document.createElement('canvas') as unknown as RecordedCanvas;
      const ctx = canvas.getContext() as unknown as CanvasRenderingContext2D;
      drawCauldronGroundAndProps(ctx, theme, 320, 190, 32, 1000);
      expect(canvas.ops.length).toBeGreaterThan(10);
      cauldronSigs.add(canvas.ops.join('|'));
    }
    expect(cauldronSigs.size).toBe(cauldronCases.length);

    const altarCases: Array<[string, string, RuneAltarStationTheme]> = [
      ['tutorial_ruins', 'tut_altar_1', 'starfall_altar'],
      ['valenhold', 'altar_valenhold', 'valenhold_altar'],
      ['sunscorched_dunes', 'altar_dunes', 'dunes_altar'],
      ['frostpeak_summit', 'altar_frostpeak', 'frostpeak_altar'],
      ['guild_hall_demo', 'guild_hall_demo_altar', 'guild_altar']
    ];
    const altarSigs = new Set<string>();
    for (const [zoneId, nodeId, expected] of altarCases) {
      const theme = resolveRuneAltarStationTheme(zoneId, nodeId);
      expect(theme).toBe(expected);
      const canvas = document.createElement('canvas') as unknown as RecordedCanvas;
      const ctx = canvas.getContext() as unknown as CanvasRenderingContext2D;
      drawRuneAltarGroundAndProps(ctx, theme, 320, 190, 32, 1000);
      expect(canvas.ops.length).toBeGreaterThan(10);
      altarSigs.add(canvas.ops.join('|'));
    }
    expect(altarSigs.size).toBe(altarCases.length);
  });
});
