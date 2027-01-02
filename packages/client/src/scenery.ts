import {
  INTERIOR_PROPS,
  VALENHOLD_PROPS,
  type PropKind,
  type WorldPropPlacement
} from '@lutik/shared';
import { applyPixelOutline, fillPixelEllipse, hash2d, makeCanvas, px } from './pixelArt';
import { buildUniqueBuildings } from './buildingSprites';
import { registerStorytellingProps } from './storytellingPropSprites';
import { buildPropVariants } from './propVariants';
import { buildLairEntranceSprites } from './lairSprites';
import {
  CANVAS_CLOTH,
  FORGED_STEEL,
  LANTERN_GLOW,
  MOSS_GREEN,
  OAK_WOOD,
  WARM_BRASS,
  WEATHERED_STONE,
  WORLD_INK,
  WROUGHT_IRON
} from './worldPalette';

export { INTERIOR_PROPS, VALENHOLD_PROPS, type PropKind, type WorldPropPlacement };

export type BuildingKind =
  | 'cottage_forge'
  | 'cottage_thatch'
  | 'cottage_watchhouse'
  | 'cottage_sanctuary'
  | 'cottage_shop'
  | 'cottage_bank'
  | 'cottage_salon'
  | 'cottage_pet_sanctuary'
  | 'cottage_library'
  | 'cottage_boathouse'
  | 'tower_wizard'
  | 'fortress_knight'
  | 'tower_archery';

export interface WorldBuildingPlacement {
  kind: BuildingKind;
  /** Leftmost tile X of the solid footprint */
  x: number;
  /** Topmost tile Y of the solid footprint */
  y: number;
  /** Width in tiles (3 for cottages/towers, 4 for Knight's Fortress, 5 for Royal Bank) */
  w: number;
  /** Height in tiles of solid footprint (always 2) */
  h: number;
  hasChimneySmoke?: boolean;
  hasArcaneSparks?: boolean;
}

export interface SceneryAtlas {
  buildings: Map<BuildingKind, HTMLCanvasElement>;
  brazierFrames: HTMLCanvasElement[];
  props: Map<PropKind, HTMLCanvasElement>;
  propVariants: Map<PropKind, HTMLCanvasElement[]>;
  lairEntrances: Map<string, HTMLCanvasElement>;
  meadowRocks: HTMLCanvasElement[];
  coastalRocks: HTMLCanvasElement[];
  boatHull: HTMLCanvasElement;
  boatSail: HTMLCanvasElement;
  boatHullWest: HTMLCanvasElement;
  boatSailWest: HTMLCanvasElement;
  rowboat: HTMLCanvasElement;
}

/**
 * Hand-placed Grand Valenhold Haven (44x32) buildings matching their solid 'wall' footprints in maps.ts.
 * Every building has an enterable doorway portal right beneath its arched door and a themed tappable signpost!
 */
export const VALENHOLD_BUILDINGS: WorldBuildingPlacement[] = [
  { kind: 'cottage_bank', x: 7, y: 10, w: 5, h: 2 },
  { kind: 'cottage_forge', x: 13, y: 4, w: 3, h: 2, hasChimneySmoke: true },
  { kind: 'cottage_thatch', x: 20, y: 3, w: 3, h: 2, hasChimneySmoke: true },
  { kind: 'cottage_sanctuary', x: 28, y: 4, w: 3, h: 2 },
  { kind: 'tower_wizard', x: 37, y: 3, w: 3, h: 2, hasArcaneSparks: true },
  { kind: 'cottage_pet_sanctuary', x: 5, y: 19, w: 3, h: 2 },
  { kind: 'cottage_shop', x: 27, y: 19, w: 3, h: 2, hasChimneySmoke: true },
  { kind: 'cottage_salon', x: 13, y: 21, w: 3, h: 2 },
  { kind: 'cottage_library', x: 28, y: 26, w: 3, h: 2 },
  { kind: 'fortress_knight', x: 34, y: 19, w: 4, h: 2 },
  { kind: 'tower_archery', x: 38, y: 25, w: 3, h: 2 },
  { kind: 'cottage_shop', x: 37, y: 11, w: 3, h: 2, hasChimneySmoke: true }
];

export const MIRRORLAKE_BUILDINGS: WorldBuildingPlacement[] = [
  { kind: 'cottage_boathouse', x: 39, y: 10, w: 3, h: 2, hasChimneySmoke: true },
  { kind: 'cottage_thatch', x: 46, y: 24, w: 3, h: 2, hasChimneySmoke: true }
];

export const MEADOWS_BUILDINGS: WorldBuildingPlacement[] = [
  { kind: 'cottage_thatch', x: 30, y: 23, w: 3, h: 2, hasChimneySmoke: true }
];

export const MEADOWS_QUARRY_BUILDINGS: WorldBuildingPlacement[] = [
  { kind: 'cottage_forge', x: 28, y: 12, w: 3, h: 2, hasChimneySmoke: true }
];

export const SUNBROOK_BUILDINGS: WorldBuildingPlacement[] = [
  { kind: 'cottage_thatch', x: 16, y: 19, w: 3, h: 2, hasChimneySmoke: true }
];

export const HIGHLAND_WATCH_BUILDINGS: WorldBuildingPlacement[] = [
  { kind: 'cottage_watchhouse', x: 27, y: 18, w: 3, h: 2, hasChimneySmoke: true }
];

export const BRIARWOOD_BUILDINGS: WorldBuildingPlacement[] = [];

export const BRIARWOOD_CHAPEL_BUILDINGS: WorldBuildingPlacement[] = [
  { kind: 'cottage_sanctuary', x: 32, y: 12, w: 3, h: 2 }
];

export const STARFALL_LANDING_BUILDINGS: WorldBuildingPlacement[] = [
  { kind: 'cottage_watchhouse', x: 10, y: 7, w: 3, h: 2, hasChimneySmoke: true }
];

export const STARFALL_HARBOR_BUILDINGS: WorldBuildingPlacement[] = [
  { kind: 'cottage_boathouse', x: 22, y: 8, w: 3, h: 2, hasChimneySmoke: true },
  { kind: 'cottage_shop', x: 7, y: 15, w: 3, h: 2, hasChimneySmoke: true },
  { kind: 'cottage_thatch', x: 19, y: 16, w: 3, h: 2, hasChimneySmoke: true }
];

export const FRONTIER_OUTPOST_BUILDINGS: WorldBuildingPlacement[] = [
  { kind: 'fortress_knight', x: 6, y: 4, w: 4, h: 2 },
  { kind: 'cottage_forge', x: 16, y: 4, w: 3, h: 2, hasChimneySmoke: true },
  { kind: 'cottage_shop', x: 25, y: 4, w: 3, h: 2, hasChimneySmoke: true }
];

export const VANGUARD_CAMP_BUILDINGS: WorldBuildingPlacement[] = [
  { kind: 'fortress_knight', x: 6, y: 4, w: 4, h: 2 },
  { kind: 'cottage_forge', x: 17, y: 4, w: 3, h: 2, hasChimneySmoke: true },
  { kind: 'cottage_shop', x: 27, y: 4, w: 3, h: 2, hasChimneySmoke: true }
];

export const OASIS_HAVEN_BUILDINGS: WorldBuildingPlacement[] = [
  { kind: 'fortress_knight', x: 6, y: 4, w: 4, h: 2 },
  { kind: 'cottage_forge', x: 17, y: 4, w: 3, h: 2, hasChimneySmoke: true },
  { kind: 'cottage_shop', x: 27, y: 4, w: 3, h: 2, hasChimneySmoke: true }
];

export function getZoneBuildings(zoneId: string): WorldBuildingPlacement[] {
  switch (zoneId) {
    case 'valenhold':
      return VALENHOLD_BUILDINGS;
    case 'frontier_outpost':
      return FRONTIER_OUTPOST_BUILDINGS;
    case 'vanguard_camp':
      return VANGUARD_CAMP_BUILDINGS;
    case 'oasis_haven':
      return OASIS_HAVEN_BUILDINGS;
    case 'mirrorlake':
      return MIRRORLAKE_BUILDINGS;
    case 'meadows':
      return MEADOWS_BUILDINGS;
    case 'meadows_quarry':
      return MEADOWS_QUARRY_BUILDINGS;
    case 'sunbrook_crossing':
      return SUNBROOK_BUILDINGS;
    case 'highland_watch':
      return HIGHLAND_WATCH_BUILDINGS;
    case 'briarwood_thicket':
      return BRIARWOOD_BUILDINGS;
    case 'briarwood_chapel_grounds':
      return BRIARWOOD_CHAPEL_BUILDINGS;
    case 'tutorial_island':
      return STARFALL_LANDING_BUILDINGS;
    case 'tutorial_harbor':
      return STARFALL_HARBOR_BUILDINGS;
    default:
      return [];
  }
}

function drawCottageWindow(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  style: 'amber' | 'forge' | 'emerald' | 'salon'
): void {
  const O = '#1c140f';
  const glass =
    style === 'forge'
      ? '#f97316'
      : style === 'emerald'
        ? '#34d399'
        : style === 'salon'
          ? '#f5c2d9'
          : '#f5b942';
  const glow =
    style === 'forge'
      ? '#fef08a'
      : style === 'emerald'
        ? '#bbf7d0'
        : style === 'salon'
          ? '#fff1f7'
          : '#fef3c7';
  const shutter =
    style === 'salon'
      ? '#5e2d70'
      : style === 'emerald'
        ? '#265c3a'
        : style === 'forge'
          ? '#523424'
          : '#6b4122';

  // Flanking carved shutters
  px(ctx, wx - 2, wy + 1, O, 3, 10);
  px(ctx, wx - 1, wy + 2, shutter, 1, 8);
  px(ctx, wx + 11, wy + 1, O, 3, 10);
  px(ctx, wx + 12, wy + 2, shutter, 1, 8);

  // Recessed timber window frame & glowing paned glass
  px(ctx, wx, wy, O, 12, 11);
  px(ctx, wx + 1, wy + 1, '#5e381d', 10, 9);
  px(ctx, wx + 2, wy + 2, glass, 8, 7);
  px(ctx, wx + 2, wy + 2, glow, 3, 3);
  px(ctx, wx + 6, wy + 2, glow, 2, 2);
  // Crisp wooden muntins
  px(ctx, wx + 5, wy + 1, '#3b2110', 2, 9);
  px(ctx, wx + 1, wy + 5, '#3b2110', 10, 1);

  // Carved wooden sill + cozy flowerbox or ember grate
  px(ctx, wx - 1, wy + 10, O, 14, 3);
  px(ctx, wx, wy + 10, '#7d4e29', 12, 2);
  px(ctx, wx, wy + 10, '#a66e41', 10, 1);
  if (style === 'emerald' || style === 'salon' || style === 'amber') {
    px(ctx, wx + 1, wy + 9, '#2e6e3e', 10, 2);
    px(ctx, wx + 2, wy + 8, style === 'salon' ? '#f472b6' : '#facc15', 2, 2);
    px(ctx, wx + 6, wy + 8, style === 'emerald' ? '#a7f3d0' : '#fb7185', 2, 2);
    px(ctx, wx + 9, wy + 8, '#fde047', 1, 1);
  }
}

function drawArchedDoorAndPlaque(
  ctx: CanvasRenderingContext2D,
  doorX: number,
  doorY: number,
  signType: 'window' | 'sword' | 'cross' | 'potion' | 'guild' | 'mirror'
): void {
  const O = '#1c140f';
  // Sculpted stone & oak arched doorframe
  px(ctx, doorX - 2, doorY + 4, O, 22, 19);
  px(ctx, doorX, doorY + 1, O, 18, 22);
  px(ctx, doorX - 1, doorY + 4, '#6e4223', 20, 18);
  px(ctx, doorX + 1, doorY + 2, '#6e4223', 16, 20);
  px(ctx, doorX - 1, doorY + 4, '#965f35', 1, 17);
  px(ctx, doorX + 1, doorY + 2, '#965f35', 10, 1);

  // Recessed arched dark-oak door with wood grain planks & wrought-iron strap hinges
  px(ctx, doorX + 1, doorY + 5, O, 16, 17);
  px(ctx, doorX + 3, doorY + 3, O, 12, 19);
  px(ctx, doorX + 2, doorY + 6, '#472a17', 14, 16);
  px(ctx, doorX + 4, doorY + 4, '#472a17', 10, 18);
  px(ctx, doorX + 3, doorY + 6, '#5c371f', 3, 15);
  px(ctx, doorX + 6, doorY + 5, '#29170c', 1, 16);
  px(ctx, doorX + 11, doorY + 5, '#29170c', 1, 16);
  // Wrought-iron strap hinges & gleaming brass ring handle
  px(ctx, doorX + 2, doorY + 9, '#2b3038', 5, 1);
  px(ctx, doorX + 2, doorY + 16, '#2b3038', 5, 1);
  px(ctx, doorX + 12, doorY + 13, '#d99e2b', 3, 2);
  px(ctx, doorX + 13, doorY + 13, '#fef08a', 1, 1);

  // Cozy warm iron lantern sconce mounted just right of the doorway!
  px(ctx, doorX + 20, doorY + 8, O, 4, 6);
  px(ctx, doorX + 21, doorY + 9, '#f59e0b', 2, 4);
  px(ctx, doorX + 21, doorY + 10, '#fef9c3', 1, 2);

  // Beveled stone doorstep apron
  px(ctx, doorX - 3, doorY + 21, O, 24, 3);
  px(ctx, doorX - 2, doorY + 21, '#787168', 22, 2);
  px(ctx, doorX - 1, doorY + 21, '#a39b90', 18, 1);

  // Framed hanging shop crest plaque / attic window directly above arch
  if (signType === 'window') {
    fillPixelEllipse(ctx, doorX + 9, doorY - 5, 7, 6, O);
    fillPixelEllipse(ctx, doorX + 9, doorY - 5, 6, 5, '#734524');
    fillPixelEllipse(ctx, doorX + 9, doorY - 5, 4, 4, '#f5b942');
    px(ctx, doorX + 7, doorY - 7, '#fef3c7', 2, 2);
    px(ctx, doorX + 8, doorY - 9, '#4a2b15', 2, 8);
    px(ctx, doorX + 5, doorY - 6, '#4a2b15', 8, 2);
  } else {
    const frameFill = signType === 'mirror' ? '#d49b28' : signType === 'guild' ? '#7c1d18' : '#c7b08e';
    const frameHi = signType === 'mirror' ? '#fde047' : signType === 'guild' ? '#b91c1c' : '#e6d6bc';
    px(ctx, doorX + 3, doorY - 8, O, 12, 10);
    px(ctx, doorX + 4, doorY - 7, frameFill, 10, 8);
    px(ctx, doorX + 4, doorY - 7, frameHi, 10, 1);
    if (signType === 'sword') {
      px(ctx, doorX + 8, doorY - 6, '#f2f7ff', 2, 4);
      px(ctx, doorX + 6, doorY - 3, '#e5b94c', 6, 1);
      px(ctx, doorX + 8, doorY - 2, '#59341b', 2, 2);
    } else if (signType === 'cross') {
      px(ctx, doorX + 8, doorY - 6, '#2f9952', 2, 6);
      px(ctx, doorX + 6, doorY - 4, '#2f9952', 6, 2);
      px(ctx, doorX + 8, doorY - 4, '#86efac', 2, 2);
    } else if (signType === 'potion') {
      px(ctx, doorX + 8, doorY - 6, '#87542c', 2, 1);
      px(ctx, doorX + 7, doorY - 5, '#e8f4fa', 4, 1);
      px(ctx, doorX + 6, doorY - 4, '#d9362e', 6, 4);
      px(ctx, doorX + 7, doorY - 3, '#ff7369', 2, 2);
    } else if (signType === 'guild') {
      px(ctx, doorX + 8, doorY - 6, '#fde047', 2, 6);
      px(ctx, doorX + 6, doorY - 4, '#fde047', 6, 2);
      px(ctx, doorX + 7, doorY - 5, '#f59e0b', 4, 4);
      px(ctx, doorX + 8, doorY - 4, '#fffbeb', 2, 2);
    } else if (signType === 'mirror') {
      px(ctx, doorX + 5, doorY - 6, '#4c1d63', 8, 6);
      px(ctx, doorX + 6, doorY - 6, '#fde047', 6, 6);
      px(ctx, doorX + 7, doorY - 5, '#f5d0fe', 4, 4);
      px(ctx, doorX + 7, doorY - 5, '#ffffff', 2, 2);
      px(ctx, doorX + 9, doorY - 3, '#d946ef', 2, 2);
    }
  }
}

function drawTimberWallFacade(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  w: number,
  h: number,
  windowStyle: 'amber' | 'forge' | 'emerald' | 'salon' | 'none' = 'amber'
): void {
  const O = '#1c140f';
  // Warm aged wattle-and-daub cream-parchment plaster
  px(ctx, x0, y0, O, w, h);
  px(ctx, x0 + 1, y0 + 1, '#d6c6a9', w - 2, h - 2);
  // Deep overhanging roof eave shadow + gentle lower ground bounce shade
  px(ctx, x0 + 1, y0 + 1, '#8c7a60', w - 2, 4);
  px(ctx, x0 + 1, y0 + 5, '#b8a68a', w - 2, 2);
  px(ctx, x0 + 1, y0 + h - 7, '#bda98c', w - 2, 3);
  // Crisp 1px handcrafted stucco plaster grain (matches hero's crisp pixel density!)
  for (let i = 0; i < 26; i++) {
    const sx = x0 + 3 + (hash2d(i, x0, 611) % (w - 6));
    const sy = y0 + 6 + (hash2d(i, y0, 653) % (h - 12));
    px(ctx, sx, sy, i % 2 === 0 ? '#c2b093' : '#e6d9c1', 1, 1);
  }
  // Sturdy beveled dark-oak vertical corner & bay beams
  const beamXs = [x0 + 1, x0 + 23, x0 + w - 27, x0 + w - 5];
  for (const bx of beamXs) {
    px(ctx, bx, y0, O, 5, h - 4);
    px(ctx, bx + 1, y0, '#613a1e', 3, h - 5);
    px(ctx, bx + 1, y0, '#85532c', 1, h - 6);
  }
  // Horizontal mid-timber stringer & iron bolt accents
  px(ctx, x0 + 1, y0 + 1, O, w - 2, 2);
  px(ctx, x0 + 2, y0 + 1, '#5e381d', w - 4, 1);

  // Cozy paned cottage windows in left & right bays (or subtle diagonal bracing when none)
  if (windowStyle !== 'none') {
    drawCottageWindow(ctx, x0 + 8, y0 + 7, windowStyle);
    drawCottageWindow(ctx, x0 + w - 20, y0 + 7, windowStyle);
  } else {
    for (let i = 0; i < 12; i++) {
      px(ctx, x0 + 6 + i, y0 + 4 + i, '#4a2b15', 2, 2);
      px(ctx, x0 + w - 8 - i, y0 + 4 + i, '#4a2b15', 2, 2);
    }
  }

  // Hand-laid cobblestone masonry foundation skirting along the bottom edge
  px(ctx, x0, y0 + h - 5, O, w, 5);
  for (let sx = x0 + 1; sx < x0 + w - 2; sx += 6) {
    const bw = Math.min(5, x0 + w - 1 - sx);
    const tone = hash2d(sx, y0, 773) % 3;
    const fill = tone === 0 ? '#6e675f' : tone === 1 ? '#5e5850' : '#7d756c';
    px(ctx, sx, y0 + h - 4, fill, bw, 3);
    px(ctx, sx, y0 + h - 4, '#999086', Math.max(1, bw - 1), 1);
  }
}

function drawSculptedShingleRoof(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  w: number,
  h: number,
  pal: {
    outline?: string;
    base: string;
    shingles: [string, string, string];
    hi: string;
    midHi: string;
    shadow: string;
    eaveShadow: string;
    ridge: string;
    ridgeHi: string;
    trimBeam?: string;
    trimHi?: string;
  }
): void {
  const O = pal.outline ?? '#1c140f';
  const taperMax = Math.min(7, Math.floor(w * 0.08));

  // Tapered hipped roof silhouette with crisp 1px dark rim
  for (let row = 0; row < h; row++) {
    const t = row / Math.max(1, h - 1);
    const inset = Math.round((1 - t) * taperMax);
    const left = x0 + inset;
    const rowW = w - inset * 2;
    px(ctx, left - 1, y0 + row, O, rowW + 2, 1);
    px(ctx, left + 1, y0 + row, pal.base, Math.max(1, rowW - 2), 1);
  }
  // Bottom eave cast lip
  px(ctx, x0 - 1, y0 + h, O, w + 2, 2);
  px(ctx, x0 + 1, y0 + h - 1, pal.eaveShadow, w - 2, 1);

  // Hand-crafted scalloped overlapping shingles with organic multi-tone depth
  for (let row = 4; row < h - 3; row += 4) {
    const sy = y0 + row;
    const t = row / Math.max(1, h - 1);
    const inset = Math.round((1 - t) * taperMax);
    const rowLeft = x0 + inset + 2;
    const rowRight = x0 + w - inset - 2;
    const isBottom = row + 4 >= h - 2;
    const isUpper = row <= Math.floor(h * 0.42);
    const shift = ((row - 4) / 4) % 2 === 0 ? 0 : 3;
    for (let sx = rowLeft + shift; sx < rowRight - 4; sx += 6) {
      const tint = hash2d(sx, sy, 709) % 3;
      const body = isBottom ? pal.shadow : pal.shingles[tint];
      const topHi = isBottom ? pal.shingles[0] : isUpper ? pal.hi : pal.midHi;
      px(ctx, sx, sy, body, 5, 3);
      px(ctx, sx + 1, sy + 3, body, 3, 1);
      px(ctx, sx + 1, sy, topHi, 3, 1);
      px(ctx, sx, sy + 3, pal.eaveShadow, 1, 1);
      px(ctx, sx + 4, sy + 3, pal.eaveShadow, 1, 1);
      px(ctx, sx + 1, sy + 4, pal.eaveShadow, 3, 1);
    }
  }

  // Carved ridge cap beam across top crest + subtle gable end-finials
  const topLeft = x0 + taperMax;
  const topW = w - taperMax * 2;
  px(ctx, topLeft - 2, y0 - 1, O, topW + 4, 5);
  px(ctx, topLeft - 1, y0, pal.ridge, topW + 2, 3);
  px(ctx, topLeft, y0, pal.ridgeHi, topW, 1);
  // Decorative corner ridge nubs
  px(ctx, topLeft - 2, y0 - 2, O, 4, 3);
  px(ctx, topLeft - 1, y0 - 1, pal.ridgeHi, 2, 1);
  px(ctx, topLeft + topW - 2, y0 - 2, O, 4, 3);
  px(ctx, topLeft + topW - 1, y0 - 1, pal.ridgeHi, 2, 1);

  // Diagonal timber bargeboards framing left & right roof slopes
  const bCol = pal.trimBeam ?? '#4f2f17';
  const bHi = pal.trimHi ?? '#7d4e29';
  for (let row = 2; row < h; row++) {
    const t = row / Math.max(1, h - 1);
    const inset = Math.round((1 - t) * taperMax);
    px(ctx, x0 + inset, y0 + row, O, 4, 1);
    px(ctx, x0 + inset + 1, y0 + row, bCol, 2, 1);
    px(ctx, x0 + inset + 1, y0 + row, bHi, 1, 1);
    px(ctx, x0 + w - inset - 4, y0 + row, O, 4, 1);
    px(ctx, x0 + w - inset - 3, y0 + row, bCol, 2, 1);
  }
}

function buildCrimsonShingleRoof(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  w: number,
  h: number
): void {
  drawSculptedShingleRoof(ctx, x0, y0, w, h, {
    base: '#6b1c15',
    shingles: ['#a63224', '#94281d', '#b83c2b'],
    hi: '#e37254',
    midHi: '#cc5339',
    shadow: '#7d2017',
    eaveShadow: '#3d0e0a',
    ridge: '#b83c2b',
    ridgeHi: '#eb7f63'
  });
}

function buildGoldenThatchRoof(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  w: number,
  h: number,
  gabledPeak = false
): void {
  const O = '#1c140f';
  const cx = x0 + Math.floor(w / 2);

  if (gabledPeak) {
    // Classic arched fairytale cottage thatched roof with curved dark timber eave beam!
    for (let x = x0; x < x0 + w; x++) {
      const dist = Math.abs(x - cx) / (w / 2);
      const topOff = Math.round(dist * dist * 14);
      const colY = y0 + topOff;
      const colH = h - topOff;
      px(ctx, x, colY - 2, O, 1, colH + 5);
      for (let y = colY; y < colY + colH; y++) {
        const strand = hash2d(x, Math.floor(y / 3), 809) % 4;
        let col = strand === 0 ? '#dfb84b' : strand === 1 ? '#c7972e' : strand === 2 ? '#edd068' : '#ad7d21';
        if (y > colY + colH - 5) col = '#805315';
        else if (x > cx + 4 && strand === 1) col = '#b38322';
        px(ctx, x, y, col);
      }
      px(ctx, x, colY + colH, '#5c361a', 1, 2);
      if (x % 3 === 0) {
        px(ctx, x, colY + colH - 1, '#9c6a1b', 2, 2);
      }
    }
    px(ctx, cx - 2, y0 - 2, O, 5, h + 3);
    px(ctx, cx - 1, y0 - 1, '#c79948', 3, h + 1);
    px(ctx, cx - 1, y0 - 1, '#e8cb78', 1, h);
  } else {
    // Sculpted tapered golden-wheat thatched cottage roof with scalloped straw eaves
    const taperMax = 6;
    for (let row = 0; row < h; row++) {
      const t = row / Math.max(1, h - 1);
      const inset = Math.round((1 - t) * taperMax);
      const left = x0 + inset;
      const rowW = w - inset * 2;
      px(ctx, left - 1, y0 + row, O, rowW + 2, 1);
      for (let x = left + 1; x < left + rowW - 1; x++) {
        const strand = hash2d(x, Math.floor((y0 + row) / 3), 853) % 4;
        let col = strand === 0 ? '#e0ba4c' : strand === 1 ? '#c99930' : strand === 2 ? '#f0d36e' : '#b08022';
        if (row > h - 6) col = '#825517';
        else if (row < 7 && strand !== 3) col = '#f2da7c';
        else if (row % 8 === 7 && strand % 2 === 0) col = '#9c6c1c';
        px(ctx, x, y0 + row, col);
      }
    }
    px(ctx, x0 - 1, y0 + h, O, w + 2, 2);
    for (let x = x0 + 2; x < x0 + w - 3; x += 4) {
      px(ctx, x, y0 + h - 1, '#9e6c1c', 2, 2);
    }
    // Sturdy dark timber ridge beam
    px(ctx, x0 + taperMax - 2, y0 - 1, O, w - taperMax * 2 + 4, 5);
    px(ctx, x0 + taperMax - 1, y0, '#784a26', w - taperMax * 2 + 2, 3);
    px(ctx, x0 + taperMax, y0, '#a66d3e', w - taperMax * 2, 1);
  }
}

function drawStoneChimney(ctx: CanvasRenderingContext2D, x0: number, y0: number, h: number): void {
  px(ctx, x0, y0, '#1c140f', 16, h);
  for (let row = 0; row < h - 4; row += 5) {
    const sy = y0 + 2 + row;
    const off = (row / 5) % 2 === 0 ? 0 : 4;
    px(ctx, x0 + 1, sy, '#6d6b68', 14, 4);
    px(ctx, x0 + 2, sy, '#999691', 6, 2);
    px(ctx, x0 + 10, sy, '#4f4d4a', 5, 4);
    px(ctx, x0 + 6 + off, sy, '#2b2927', 1, 4);
    px(ctx, x0 + 1, sy + 4, '#292725', 14, 1);
  }
  // Chimney rim, iron strap & dark soot flue
  px(ctx, x0 - 1, y0, '#1c140f', 18, 4);
  px(ctx, x0, y0 + 1, '#a8a49e', 16, 2);
  px(ctx, x0 + 3, y0 + 1, '#241f1c', 10, 1);
  px(ctx, x0, y0 + 12, '#2d2b29', 16, 2);
}

const PIXEL_FONT_3X5: Record<string, string[]> = {
  A: ['010', '101', '111', '101', '101'],
  B: ['110', '101', '110', '101', '110'],
  C: ['011', '100', '100', '100', '011'],
  D: ['110', '101', '101', '101', '110'],
  E: ['111', '100', '110', '100', '111'],
  F: ['111', '100', '110', '100', '100'],
  G: ['011', '100', '101', '101', '011'],
  H: ['101', '101', '111', '101', '101'],
  I: ['111', '010', '010', '010', '111'],
  K: ['101', '101', '110', '101', '101'],
  L: ['100', '100', '100', '100', '111'],
  M: ['101', '111', '111', '101', '101'],
  N: ['111', '101', '101', '101', '101'],
  O: ['010', '101', '101', '101', '010'],
  P: ['110', '101', '110', '100', '100'],
  R: ['110', '101', '110', '101', '101'],
  S: ['011', '100', '010', '001', '110'],
  T: ['111', '010', '010', '010', '010'],
  U: ['101', '101', '101', '101', '111'],
  W: ['101', '101', '111', '111', '101'],
  Y: ['101', '101', '010', '010', '010'],
  ' ': ['00', '00', '00', '00', '00']
};

/** Draws an authentic 16-bit framed fascia signboard with crisp 3x5 pixel lettering centered on centerX. */
function drawStorefrontSignboard(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  y: number,
  label: string,
  pal: { bg: string; trim: string; text: string; rivet?: string }
): void {
  const chars = label.toUpperCase().split('');
  let textW = 0;
  for (let i = 0; i < chars.length; i++) {
    const g = PIXEL_FONT_3X5[chars[i]];
    textW += g ? g[0].length : 3;
    if (i < chars.length - 1) textW += 1;
  }
  const boardW = textW + 10;
  const boardH = 9;
  const bx = Math.round(centerX - boardW / 2);
  // Crisp dark border + metallic/wood rim + recessed signboard face
  px(ctx, bx - 1, y - 1, '#140f0c', boardW + 2, boardH + 2);
  px(ctx, bx, y, pal.trim, boardW, boardH);
  px(ctx, bx + 1, y + 1, pal.bg, boardW - 2, boardH - 2);
  // Corner mounting studs/rivets
  const rivet = pal.rivet ?? '#fde047';
  px(ctx, bx + 1, y + 1, rivet, 1, 1);
  px(ctx, bx + boardW - 2, y + 1, rivet, 1, 1);
  px(ctx, bx + 1, y + boardH - 2, rivet, 1, 1);
  px(ctx, bx + boardW - 2, y + boardH - 2, rivet, 1, 1);

  // Render crisp 3x5 pixel letters with subtle 1px drop shadow
  let cx = bx + 5;
  const ty = y + 2;
  for (const ch of chars) {
    const g = PIXEL_FONT_3X5[ch];
    if (!g) {
      cx += 4;
      continue;
    }
    for (let ry = 0; ry < g.length; ry++) {
      for (let rx = 0; rx < g[ry].length; rx++) {
        if (g[ry][rx] === '1') {
          px(ctx, cx + rx, ty + ry + 1, '#140f0c', 1, 1);
        }
      }
    }
    for (let ry = 0; ry < g.length; ry++) {
      for (let rx = 0; rx < g[ry].length; rx++) {
        if (g[ry][rx] === '1') {
          px(ctx, cx + rx, ty + ry, pal.text, 1, 1);
        }
      }
    }
    cx += g[0].length + 1;
  }
}

function buildBuildings(): Map<BuildingKind, HTMLCanvasElement> {
  const map = new Map<BuildingKind, HTMLCanvasElement>();

  // 1. Orin's Forge (96x84): Dressed soot-stone blacksmith masonry, open glowing hearth arch, iron-banded stone chimney & riveted FORGE sign!
  map.set(
    'cottage_forge',
    makeCanvas(96, 84, (ctx) => {
      fillPixelEllipse(ctx, 49, 80, 43, 4, 'rgba(20,14,10,0.38)');
      // Heavy forged-granite masonry smithy wall (distinct dark ashlar stone, NOT plaster!)
      px(ctx, 12, 51, '#1c140f', 76, 29);
      px(ctx, 13, 52, '#57534e', 74, 27);
      px(ctx, 13, 52, '#3d3935', 74, 4);
      for (let ry = 57; ry < 78; ry += 5) {
        const shift = ((ry - 57) / 5) % 2 === 0 ? 0 : 5;
        px(ctx, 13, ry + 4, '#292524', 74, 1);
        for (let rx = 18 + shift; rx < 84; rx += 10) {
          px(ctx, rx, ry, '#292524', 1, 4);
          px(ctx, rx + 2, ry + 1, '#78716c', 4, 1);
        }
      }
      // Left glowing open blacksmith hearth alcove with roaring orange coals & iron grate!
      px(ctx, 17, 58, '#140f0c', 18, 17);
      px(ctx, 19, 59, '#7c2d12', 14, 15);
      px(ctx, 20, 62, '#ea580c', 12, 11);
      px(ctx, 22, 65, '#facc15', 8, 7);
      px(ctx, 24, 67, '#fef9c3', 4, 4);
      px(ctx, 22, 59, '#292524', 1, 14);
      px(ctx, 26, 59, '#292524', 1, 14);
      px(ctx, 30, 59, '#292524', 1, 14);
      // Right hot-iron forge window & hanging steel horseshoe display
      drawCottageWindow(ctx, 68, 59, 'forge');
      // Heavy slate-charcoal iron-riveted smithy roof with ember-red clay ridge
      buildCrimsonShingleRoof(ctx, 10, 12, 80, 41);
      // Broad smoking stone furnace chimney with wrought-iron straps
      drawStoneChimney(ctx, 2, 4, 62);
      drawArchedDoorAndPlaque(ctx, 41, 57, 'sword');
      // Bold riveted iron & blazing gold storefront fascia plaque reading FORGE!
      drawStorefrontSignboard(ctx, 50, 44, 'FORGE', {
        bg: '#261812',
        trim: '#b45309',
        text: '#fef08a',
        rivet: '#fb923c'
      });
    })
  );

  // 2. Valenhold Guild Hall (96x84): Arched golden thatched gable roof, twin crimson guild banners & GUILD signboard!
  map.set(
    'cottage_thatch',
    makeCanvas(96, 84, (ctx) => {
      fillPixelEllipse(ctx, 48, 80, 41, 4, 'rgba(20,14,10,0.34)');
      drawTimberWallFacade(ctx, 10, 50, 76, 30, 'amber');
      buildGoldenThatchRoof(ctx, 6, 8, 84, 44, true);
      px(ctx, 26, 43, '#1c140f', 44, 10);
      px(ctx, 28, 45, '#d6c6a9', 40, 8);
      // Twin hanging crimson & gold Adventurers' Guild pennants flanking the entry bay
      for (const bx of [29, 61]) {
        px(ctx, bx, 56, '#140f0c', 6, 16);
        px(ctx, bx + 1, 57, '#991b1b', 4, 13);
        px(ctx, bx + 2, 58, '#fde047', 2, 6);
        px(ctx, bx + 2, 70, '#991b1b', 2, 2);
      }
      drawArchedDoorAndPlaque(ctx, 39, 57, 'guild');
      drawStorefrontSignboard(ctx, 48, 42, 'GUILD', {
        bg: '#5c1412',
        trim: '#d49b28',
        text: '#fef08a'
      });
    })
  );

  // 3. Sanctuary Apothecary (96x84): Warm terracotta shingles, emerald herb windows, hanging herb bundles & HEAL signboard!
  map.set(
    'cottage_sanctuary',
    makeCanvas(96, 84, (ctx) => {
      fillPixelEllipse(ctx, 48, 80, 41, 4, 'rgba(20,14,10,0.34)');
      drawTimberWallFacade(ctx, 10, 52, 76, 28, 'emerald');
      buildCrimsonShingleRoof(ctx, 6, 13, 84, 41);
      // Hanging emerald herb bunches under the eaves
      for (const hx of [14, 78]) {
        px(ctx, hx, 53, '#14532d', 4, 6);
        px(ctx, hx + 1, 54, '#4ade80', 2, 4);
        px(ctx, hx + 1, 53, '#d97706', 2, 1);
      }
      drawArchedDoorAndPlaque(ctx, 39, 57, 'cross');
      drawStorefrontSignboard(ctx, 48, 44, 'HEAL', {
        bg: '#113b24',
        trim: '#4ade80',
        text: '#ecfdf5',
        rivet: '#fde047'
      });
    })
  );

  // 4. Bram's Provisioner Shop (96x84): Golden thatched roof, bold crimson-cream market awning, potion display & SHOP signboard!
  map.set(
    'cottage_shop',
    makeCanvas(96, 84, (ctx) => {
      fillPixelEllipse(ctx, 48, 80, 41, 4, 'rgba(20,14,10,0.34)');
      drawTimberWallFacade(ctx, 10, 52, 76, 28, 'amber');
      buildGoldenThatchRoof(ctx, 6, 13, 84, 41, false);
      // Bold full-bay crimson-and-cream striped market awnings over left & right stalls
      for (const ax of [14, 62]) {
        px(ctx, ax, 53, '#1c140f', 20, 8);
        for (let sx = 0; sx < 18; sx += 4) {
          px(ctx, ax + 1 + sx, 54, '#c42b23', 2, 6);
          if (sx + 2 < 18) px(ctx, ax + 3 + sx, 54, '#f8eedc', 2, 6);
        }
        px(ctx, ax + 1, 59, '#7f1d1d', 18, 1);
      }
      // Colorful bottled wares displayed along the left shop sill
      px(ctx, 19, 68, '#ef4444', 2, 3);
      px(ctx, 22, 68, '#38bdf8', 2, 3);
      px(ctx, 25, 68, '#22c55e', 2, 3);
      drawArchedDoorAndPlaque(ctx, 39, 57, 'potion');
      drawStorefrontSignboard(ctx, 48, 44, 'SHOP', {
        bg: '#522611',
        trim: '#e0a938',
        text: '#fff7d6'
      });
    })
  );

  // 5. Valenhold Royal Bank (160x88, 5x2 footprint): Grand marble temple treasury, fluted columns, gilded vault doors & unmistakable ROYAL BANK pediment!
  map.set(
    'cottage_bank',
    makeCanvas(160, 88, (ctx) => {
      fillPixelEllipse(ctx, 80, 84, 75, 4, 'rgba(20,14,10,0.38)');
      // Carved cream-marble ashlar treasury facade
      px(ctx, 10, 50, '#1c140f', 140, 34);
      px(ctx, 12, 52, '#ded8ca', 136, 30);
      px(ctx, 12, 52, '#a8a092', 136, 4);
      px(ctx, 12, 79, '#857e71', 136, 3);
      for (let ry = 58; ry < 79; ry += 5) {
        px(ctx, 12, ry, '#c4bdb0', 136, 1);
      }
      // Golden barred vault windows flanking the grand entrance
      for (const wx of [30, 118]) {
        px(ctx, wx, 58, '#140f0c', 12, 14);
        px(ctx, wx + 1, 59, '#1e293b', 10, 12);
        px(ctx, wx + 2, 60, '#f59e0b', 8, 9);
        px(ctx, wx + 3, 61, '#fef08a', 4, 4);
        // Vertical gilded iron vault bars
        px(ctx, wx + 3, 59, '#334155', 1, 12);
        px(ctx, wx + 6, 59, '#334155', 1, 12);
        px(ctx, wx + 9, 59, '#334155', 1, 12);
      }
      // Four grand fluted white-marble columns with gleaming gold capitals
      for (const cx of [16, 46, 104, 134]) {
        px(ctx, cx, 49, '#1c140f', 10, 34);
        px(ctx, cx + 1, 50, '#eee9dc', 8, 32);
        px(ctx, cx + 2, 50, '#ffffff', 3, 30);
        px(ctx, cx + 5, 50, '#ccc5b6', 1, 30);
        px(ctx, cx + 7, 50, '#aba496', 2, 31);
        px(ctx, cx - 1, 49, '#d49b28', 12, 3);
        px(ctx, cx, 49, '#fef08a', 9, 1);
        px(ctx, cx - 1, 80, '#787268', 12, 3);
      }
      // Tapered royal navy-slate scalloped roof with antique gold ridge & twin coin finials!
      drawSculptedShingleRoof(ctx, 4, 12, 152, 40, {
        base: '#192640',
        shingles: ['#273b63', '#223357', '#2f4775'],
        hi: '#5d7db8',
        midHi: '#425e94',
        shadow: '#1a2742',
        eaveShadow: '#11192b',
        ridge: '#d49b28',
        ridgeHi: '#fef08a',
        trimBeam: '#2b3957',
        trimHi: '#536894'
      });
      // Classical triangular golden treasury pediment crown above the lintel
      for (let row = 0; row < 8; row++) {
        const halfW = 14 + row * 4;
        px(ctx, 80 - halfW - 1, 32 + row, '#140f0c', halfW * 2 + 2, 1);
        px(ctx, 80 - halfW, 32 + row, row < 2 ? '#fef08a' : '#d49b28', halfW * 2, 1);
        if (row >= 2 && halfW > 6) {
          px(ctx, 80 - halfW + 4, 32 + row, '#1d2d4f', (halfW - 4) * 2, 1);
        }
      }
      // Gleaming gold treasury coin emblem inside the pediment gable
      fillPixelEllipse(ctx, 80, 36, 4, 3, '#f59e0b');
      px(ctx, 78, 35, '#fef08a', 3, 2);
      // Unmistakable grand royal fascia signboard reading ROYAL BANK!
      drawStorefrontSignboard(ctx, 80, 41, 'ROYAL BANK', {
        bg: '#162442',
        trim: '#eab308',
        text: '#fef08a',
        rivet: '#ffffff'
      });
      // Grand arched steel-and-brass studded double vault doors + marble steps
      px(ctx, 64, 54, '#1c140f', 32, 29);
      px(ctx, 66, 56, '#78461e', 28, 27);
      px(ctx, 68, 58, '#965a28', 11, 24);
      px(ctx, 81, 58, '#965a28', 11, 24);
      px(ctx, 79, 56, '#1c140f', 2, 27);
      // Gilded iron lockplates & twin ring handles
      px(ctx, 68, 63, '#d49b28', 11, 1);
      px(ctx, 81, 63, '#d49b28', 11, 1);
      px(ctx, 74, 68, '#fde047', 4, 4);
      px(ctx, 82, 68, '#fde047', 4, 4);
      px(ctx, 75, 69, '#b45309', 2, 2);
      px(ctx, 83, 69, '#b45309', 2, 2);
      // Wide grand marble steps
      px(ctx, 56, 82, '#1c140f', 48, 4);
      px(ctx, 57, 82, '#bdb6a8', 46, 3);
      px(ctx, 58, 82, '#f5f2ea', 44, 1);
    })
  );

  // 6. Mira's Royal Boutique (96x84): Royal mulberry-plum shingles, scalloped boutique awnings & SALON signboard!
  map.set(
    'cottage_salon',
    makeCanvas(96, 84, (ctx) => {
      fillPixelEllipse(ctx, 48, 80, 41, 4, 'rgba(20,14,10,0.34)');
      drawTimberWallFacade(ctx, 10, 52, 76, 28, 'salon');
      drawSculptedShingleRoof(ctx, 6, 13, 84, 41, {
        base: '#3b194d',
        shingles: ['#5e2a75', '#522466', '#6e3487'],
        hi: '#a86cc2',
        midHi: '#8a4ea6',
        shadow: '#451d57',
        eaveShadow: '#260e33',
        ridge: '#d49b28',
        ridgeHi: '#fef08a',
        trimBeam: '#4f285c',
        trimHi: '#804794'
      });
      // Scalloped plum-and-gold velvet window canopies
      for (const ax of [16, 64]) {
        px(ctx, ax, 54, '#1c140f', 16, 5);
        px(ctx, ax + 1, 55, '#7e22ce', 14, 3);
        px(ctx, ax + 1, 57, '#fde047', 14, 1);
      }
      drawArchedDoorAndPlaque(ctx, 39, 57, 'mirror');
      drawStorefrontSignboard(ctx, 48, 44, 'SALON', {
        bg: '#3f1654',
        trim: '#eab308',
        text: '#fdf2f8'
      });
    })
  );

  // 7. Archmage Selene's Magical Tower (96x116, 3x2 footprint): Starry sapphire spire, glowing rune windows & crescent finial!
  map.set(
    'tower_wizard',
    makeCanvas(96, 116, (ctx) => {
      fillPixelEllipse(ctx, 48, 111, 36, 5, 'rgba(20,14,10,0.36)');
      // Cylindrical carved moonstone-indigo tower shaft (x=20..76, y=52..111)
      px(ctx, 18, 50, '#1c140f', 60, 62);
      px(ctx, 20, 52, '#4c5175', 56, 58);
      px(ctx, 20, 52, '#6f76a6', 14, 58);
      px(ctx, 22, 52, '#8f97cc', 5, 57);
      px(ctx, 60, 52, '#333754', 16, 58);
      px(ctx, 68, 52, '#24273d', 8, 58);
      for (let ry = 55; ry < 109; ry += 6) {
        const shift = ((ry - 55) / 6) % 2 === 0 ? 0 : 6;
        px(ctx, 20, ry + 5, '#292b45', 56, 1);
        for (let rx = 24 + shift; rx < 72; rx += 12) {
          px(ctx, rx, ry, '#292b45', 1, 5);
        }
      }
      px(ctx, 16, 106, '#1c140f', 64, 6);
      px(ctx, 18, 107, '#5e6487', 60, 3);
      px(ctx, 18, 79, '#1c140f', 60, 5);
      px(ctx, 20, 80, '#d4af37', 56, 3);
      px(ctx, 22, 81, '#60a5fa', 4, 1);
      px(ctx, 34, 81, '#c084fc', 4, 1);
      px(ctx, 46, 81, '#fef08a', 4, 1);
      px(ctx, 58, 81, '#c084fc', 4, 1);
      px(ctx, 70, 81, '#60a5fa', 4, 1);

      // Glowing arched sapphire-violet arcane window on upper story
      px(ctx, 41, 58, '#1c140f', 14, 18);
      px(ctx, 43, 56, '#1c140f', 10, 20);
      px(ctx, 43, 59, '#38bdf8', 10, 15);
      px(ctx, 45, 58, '#a855f7', 6, 14);
      px(ctx, 46, 61, '#e0f2fe', 4, 9);
      px(ctx, 47, 59, '#1c140f', 2, 15);
      px(ctx, 43, 66, '#1c140f', 10, 2);
      px(ctx, 27, 63, '#1c140f', 6, 11);
      px(ctx, 28, 64, '#7dd3fc', 4, 9);
      px(ctx, 29, 65, '#e0f2fe', 2, 6);
      px(ctx, 63, 63, '#1c140f', 6, 11);
      px(ctx, 64, 64, '#c084fc', 4, 9);
      px(ctx, 65, 65, '#f3e8ff', 2, 6);

      px(ctx, 14, 47, '#1c140f', 68, 7);
      px(ctx, 16, 48, '#737aa8', 64, 3);
      px(ctx, 16, 51, '#3d4163', 64, 2);

      for (let row = 0; row < 39; row++) {
        const t = row / 38;
        const halfW = Math.round(3 + t * 38);
        const y = 10 + row;
        const left = 48 - halfW;
        const width = halfW * 2;
        px(ctx, left - 2, y, '#1c140f', width + 4, 1);
        px(ctx, left, y, '#21386e', width, 1);
        const hiW = Math.max(1, Math.round(width * 0.36));
        const shW = Math.max(1, Math.round(width * 0.28));
        px(ctx, left, y, '#3458a8', hiW, 1);
        px(ctx, left + 1, y, '#527fd4', Math.max(1, Math.round(hiW * 0.4)), 1);
        px(ctx, left + width - shW, y, '#15254a', shW, 1);
      }
      px(ctx, 8, 46, '#d49b28', 80, 3);
      px(ctx, 9, 46, '#fde047', 78, 1);
      for (const [sx, sy] of [
        [44, 22],
        [53, 27],
        [36, 33],
        [49, 36],
        [60, 39],
        [28, 41]
      ]) {
        px(ctx, sx, sy, '#fde047', 2, 2);
        px(ctx, sx - 1, sy, '#fef08a', 4, 1);
        px(ctx, sx, sy - 1, '#fef08a', 1, 4);
      }
      px(ctx, 47, 5, '#d97706', 2, 6);
      fillPixelEllipse(ctx, 48, 4, 4, 4, '#2563eb');
      fillPixelEllipse(ctx, 48, 4, 3, 3, '#7dd3fc');
      px(ctx, 47, 3, '#ffffff', 2, 2);

      drawArchedDoorAndPlaque(ctx, 39, 89, 'window');
      drawStorefrontSignboard(ctx, 48, 79, 'MAGE', {
        bg: '#1e1b4b',
        trim: '#eab308',
        text: '#bae6fd',
        rivet: '#fde047'
      });
    })
  );

  // 8. Sir Gareth's Tiny Fortress (128x96, 4x2 footprint): Stone keep, twin crenellated turrets, crimson banners & portcullis!
  map.set(
    'fortress_knight',
    makeCanvas(128, 96, (ctx) => {
      fillPixelEllipse(ctx, 64, 91, 58, 5, 'rgba(20,14,10,0.36)');

      px(ctx, 26, 36, '#1c140f', 76, 56);
      px(ctx, 28, 38, '#6e7682', 72, 52);
      px(ctx, 28, 38, '#8a93a1', 72, 5);
      px(ctx, 28, 86, '#4c525c', 72, 4);
      for (let ry = 43; ry < 87; ry += 6) {
        const shift = ((ry - 43) / 6) % 2 === 0 ? 0 : 6;
        px(ctx, 28, ry + 5, '#3b404a', 72, 1);
        for (let rx = 32 + shift; rx < 96; rx += 12) {
          px(ctx, rx, ry, '#3b404a', 1, 5);
        }
      }
      for (let mx = 30; mx <= 88; mx += 14) {
        px(ctx, mx - 1, 29, '#1c140f', 10, 10);
        px(ctx, mx, 30, '#8f98a6', 8, 8);
        px(ctx, mx, 30, '#b5bec9', 8, 2);
      }

      for (const tx of [6, 96]) {
        px(ctx, tx, 18, '#1c140f', 26, 74);
        px(ctx, tx + 2, 20, '#78808c', 22, 70);
        px(ctx, tx + 2, 20, '#9ba4b2', 7, 69);
        px(ctx, tx + 18, 20, '#505661', 6, 69);
        for (let ry = 26; ry < 88; ry += 6) {
          px(ctx, tx + 2, ry + 5, '#3b404a', 22, 1);
          const ox = ((ry - 26) / 6) % 2 === 0 ? 9 : 15;
          px(ctx, tx + ox, ry, '#3b404a', 1, 5);
        }
        for (const mOff of [0, 9, 18]) {
          px(ctx, tx + mOff - 1, 11, '#1c140f', 9, 10);
          px(ctx, tx + mOff, 12, '#9ba4b2', 7, 8);
          px(ctx, tx + mOff, 12, '#c5cdd8', 7, 2);
        }
        px(ctx, tx - 1, 20, '#1c140f', 28, 4);
        px(ctx, tx, 21, '#adb6c4', 26, 2);
        px(ctx, tx + 11, 33, '#1c140f', 4, 13);
        px(ctx, tx + 10, 38, '#1c140f', 6, 3);
        px(ctx, tx + 11, 58, '#1c140f', 4, 12);
        px(ctx, tx + 12, 2, '#cbd5e1', 2, 10);
        px(ctx, tx + 14, 3, '#b91c1c', 10, 5);
        px(ctx, tx + 14, 4, '#ef4444', 8, 2);
        px(ctx, tx + 16, 5, '#fde047', 4, 1);
      }

      for (const bx of [36, 82]) {
        px(ctx, bx - 1, 43, '#1c140f', 12, 26);
        px(ctx, bx, 44, '#991b1b', 10, 22);
        px(ctx, bx + 1, 45, '#c9382e', 8, 19);
        px(ctx, bx + 2, 46, '#f59e0b', 6, 2);
        px(ctx, bx + 4, 49, '#fde047', 2, 10);
        px(ctx, bx + 2, 52, '#fde047', 6, 2);
        px(ctx, bx + 2, 65, '#991b1b', 6, 3);
        px(ctx, bx + 4, 68, '#991b1b', 2, 2);
      }

      px(ctx, 49, 60, '#1c140f', 30, 32);
      px(ctx, 51, 57, '#1c140f', 26, 35);
      px(ctx, 51, 61, '#949dab', 26, 30);
      px(ctx, 53, 59, '#949dab', 22, 32);
      px(ctx, 54, 64, '#1b1410', 20, 27);
      px(ctx, 56, 62, '#1b1410', 16, 29);
      px(ctx, 56, 66, '#362215', 16, 25);
      for (let gx = 56; gx <= 70; gx += 4) {
        px(ctx, gx, 62, '#475569', 2, 12);
        px(ctx, gx, 62, '#94a3b8', 1, 11);
      }
      px(ctx, 55, 67, '#64748b', 18, 2);
      px(ctx, 55, 72, '#475569', 18, 2);
      px(ctx, 48, 89, '#858e9c', 32, 3);
      px(ctx, 50, 89, '#b5bec9', 28, 1);

      px(ctx, 57, 42, '#1c140f', 14, 15);
      px(ctx, 58, 43, '#f59e0b', 12, 11);
      px(ctx, 60, 54, '#f59e0b', 8, 2);
      px(ctx, 59, 44, '#1e3a8a', 10, 9);
      px(ctx, 61, 53, '#1e3a8a', 6, 2);
      px(ctx, 63, 44, '#f8fafc', 2, 10);
      px(ctx, 60, 47, '#fde047', 8, 2);
      drawStorefrontSignboard(ctx, 64, 52, 'KNIGHTS', {
        bg: '#451212',
        trim: '#eab308',
        text: '#fef08a',
        rivet: '#cbd5e1'
      });
    })
  );

  // 9. Huntmaster Cael's Archery Tower (96x112, 3x2 footprint): Stone & timber ranger watchtower, battlements, emerald roof & bow crest!
  map.set(
    'tower_archery',
    makeCanvas(96, 112, (ctx) => {
      fillPixelEllipse(ctx, 48, 107, 38, 5, 'rgba(20,14,10,0.34)');

      px(ctx, 16, 66, '#1c140f', 64, 42);
      px(ctx, 18, 68, '#7a746b', 60, 38);
      px(ctx, 18, 68, '#968f84', 18, 37);
      px(ctx, 60, 68, '#59544d', 18, 37);
      for (let ry = 72; ry < 105; ry += 6) {
        const shift = ((ry - 72) / 6) % 2 === 0 ? 0 : 6;
        px(ctx, 18, ry + 5, '#423e38', 60, 1);
        for (let rx = 24 + shift; rx < 74; rx += 12) {
          px(ctx, rx, ry, '#423e38', 1, 5);
        }
      }
      px(ctx, 18, 68, '#3b2110', 6, 38);
      px(ctx, 19, 68, '#6e4223', 4, 37);
      px(ctx, 72, 68, '#3b2110', 6, 38);
      px(ctx, 73, 68, '#6e4223', 4, 37);
      px(ctx, 29, 80, '#1c140f', 4, 12);
      px(ctx, 63, 80, '#1c140f', 4, 12);

      for (let i = 0; i < 6; i++) {
        px(ctx, 13 + i, 67 + i, '#4a2b15', 3, 2);
        px(ctx, 80 - i, 67 + i, '#4a2b15', 3, 2);
      }
      px(ctx, 10, 38, '#1c140f', 76, 31);
      px(ctx, 12, 40, '#85532c', 72, 27);
      px(ctx, 12, 40, '#a66b3c', 22, 26);
      px(ctx, 62, 40, '#633c1e', 22, 26);
      for (let py = 46; py < 66; py += 5) {
        px(ctx, 12, py, '#4a2b15', 72, 1);
      }
      px(ctx, 10, 56, '#2b180c', 76, 4);
      px(ctx, 12, 57, '#6e4223', 72, 2);
      for (const wx of [19, 41, 63]) {
        px(ctx, wx, 43, '#1c140f', 14, 12);
        px(ctx, wx + 1, 44, '#291c14', 12, 10);
        px(ctx, wx - 1, 54, '#a66b3c', 16, 2);
      }
      for (const bx of [21, 65]) {
        px(ctx, bx, 59, '#1c140f', 10, 18);
        px(ctx, bx + 1, 60, '#1b6e3a', 8, 15);
        px(ctx, bx + 2, 61, '#2d8f52', 6, 12);
        px(ctx, bx + 4, 63, '#fde047', 2, 8);
        px(ctx, bx + 3, 64, '#fde047', 4, 2);
      }

      for (let row = 0; row < 29; row++) {
        const t = row / 28;
        const halfW = Math.round(6 + t * 38);
        const y = 12 + row;
        const left = 48 - halfW;
        const width = halfW * 2;
        px(ctx, left - 2, y, '#1c140f', width + 4, 1);
        px(ctx, left, y, '#215c38', width, 1);
        const hiW = Math.max(1, Math.round(width * 0.35));
        const shW = Math.max(1, Math.round(width * 0.25));
        px(ctx, left, y, '#307d4e', hiW, 1);
        px(ctx, left + width - shW, y, '#143d24', shW, 1);
        if (row % 5 === 4) {
          px(ctx, left + 1, y, '#0f301c', width - 2, 1);
        }
      }
      px(ctx, 41, 11, '#4a2b15', 14, 3);
      px(ctx, 47, 2, '#b08968', 2, 10);
      px(ctx, 49, 3, '#1f7a42', 12, 5);
      px(ctx, 49, 4, '#4ade80', 10, 2);
      px(ctx, 52, 5, '#fde047', 5, 1);

      drawArchedDoorAndPlaque(ctx, 39, 85, 'window');
      drawStorefrontSignboard(ctx, 48, 74, 'BOWS', {
        bg: '#154025',
        trim: '#d49b28',
        text: '#fef08a'
      });
    })
  );

  // 10. Valenhold Pet Sanctuary (96x84, 3x2 footprint): Sculpted woodland-emerald shingled lodge, glowing flowerbox windows & PETS signboard!
  map.set(
    'cottage_pet_sanctuary',
    makeCanvas(96, 84, (ctx) => {
      fillPixelEllipse(ctx, 48, 80, 41, 4, 'rgba(20,14,10,0.34)');
      drawTimberWallFacade(ctx, 10, 52, 76, 28, 'emerald');
      drawSculptedShingleRoof(ctx, 6, 13, 84, 41, {
        base: '#174028',
        shingles: ['#24613d', '#1f5435', '#2c7349'],
        hi: '#59ad77',
        midHi: '#3d8f5d',
        shadow: '#19472c',
        eaveShadow: '#0e2b1a',
        ridge: '#b87d28',
        ridgeHi: '#f5d269',
        trimBeam: '#4f2f17',
        trimHi: '#7d4e29'
      });
      drawArchedDoorAndPlaque(ctx, 39, 57, 'window');
      drawStorefrontSignboard(ctx, 48, 44, 'PETS', {
        bg: '#144527',
        trim: '#e0a938',
        text: '#fef9c3'
      });
    })
  );

  // 11. Valenhold Grand Library (96x84, 3x2 footprint): Tapered Oxford sapphire-slate shingles, warm dressed limestone pilasters, candlelit arched windows & LIBRARY signboard!
  map.set(
    'cottage_library',
    makeCanvas(96, 84, (ctx) => {
      fillPixelEllipse(ctx, 48, 80, 41, 4, 'rgba(20,14,10,0.34)');
      // Dressed warm scholar limestone facade with mortar seams & fluted pilasters
      px(ctx, 10, 52, '#1c140f', 76, 28);
      px(ctx, 11, 53, '#cfc8b8', 74, 26);
      px(ctx, 11, 53, '#969081', 74, 4);
      px(ctx, 11, 75, '#857f71', 74, 4);
      for (let ry = 59; ry < 75; ry += 5) {
        px(ctx, 11, ry, '#b5ae9e', 74, 1);
      }
      for (const cx of [13, 30, 60, 77]) {
        px(ctx, cx, 52, '#1c140f', 6, 27);
        px(ctx, cx + 1, 53, '#e3ded2', 4, 25);
        px(ctx, cx + 1, 53, '#f7f4eb', 2, 24);
        px(ctx, cx, 52, '#d49b28', 6, 2);
      }
      // Tall arched candlelit scholar windows between pilasters
      for (const wx of [21, 68]) {
        px(ctx, wx, 57, '#1c140f', 7, 14);
        px(ctx, wx + 1, 58, '#e89d2c', 5, 12);
        px(ctx, wx + 2, 59, '#fef3c7', 3, 8);
        px(ctx, wx + 1, 64, '#1c140f', 5, 1);
        px(ctx, wx + 3, 58, '#1c140f', 1, 12);
      }
      // Tapered Oxford sapphire-slate scalloped roof (rich medieval tones matching Valenhold!)
      drawSculptedShingleRoof(ctx, 6, 13, 84, 41, {
        base: '#19294d',
        shingles: ['#28427a', '#223869', '#314f8f'],
        hi: '#6489cc',
        midHi: '#4668ab',
        shadow: '#1b2c52',
        eaveShadow: '#101a33',
        ridge: '#d49b28',
        ridgeHi: '#fef08a',
        trimBeam: '#2a3a5e',
        trimHi: '#4f689c'
      });
      drawArchedDoorAndPlaque(ctx, 39, 57, 'window');
      drawStorefrontSignboard(ctx, 48, 44, 'LIBRARY', {
        bg: '#172b54',
        trim: '#eab308',
        text: '#fef9c3'
      });
    })
  );

  // 12. Barnaby's Boathouse (96x84): Weathered lake-slate coastal shingles, warm hearth chimney, lifebuoy & BAIT signboard!
  map.set(
    'cottage_boathouse',
    makeCanvas(96, 84, (ctx) => {
      fillPixelEllipse(ctx, 49, 80, 42, 4, 'rgba(16,24,32,0.34)');
      drawTimberWallFacade(ctx, 12, 52, 76, 28, 'amber');
      drawSculptedShingleRoof(ctx, 8, 13, 84, 41, {
        base: '#16384d',
        shingles: ['#21516e', '#1c4661', '#2a6385'],
        hi: '#5ba0c7',
        midHi: '#3d7fa6',
        shadow: '#15364a',
        eaveShadow: '#0d2230',
        ridge: '#b88b54',
        ridgeHi: '#ebd09d',
        trimBeam: '#4f331c',
        trimHi: '#7d5430'
      });
      drawStoneChimney(ctx, 2, 5, 57);
      // Coiled nautical rope & red-white harbor ring hanging by the east boathouse timber
      fillPixelEllipse(ctx, 78, 70, 4, 4, '#140f0c');
      fillPixelEllipse(ctx, 78, 70, 3, 3, '#ef4444');
      px(ctx, 77, 67, '#f8fafc', 2, 2);
      px(ctx, 77, 71, '#f8fafc', 2, 2);
      px(ctx, 77, 69, '#4f331c', 2, 2);
      drawArchedDoorAndPlaque(ctx, 41, 57, 'window');
      drawStorefrontSignboard(ctx, 50, 44, 'BAIT', {
        bg: '#153a54',
        trim: '#d49b28',
        text: '#fef08a',
        rivet: '#7dd3fc'
      });
    })
  );

  return map;
}

function buildBrazierFrames(): HTMLCanvasElement[] {
  const frames: HTMLCanvasElement[] = [];
  const O = WORLD_INK.primary;
  const tipShifts = [0, 1, 0, -1];
  const flameHeights = [0, 1, 2, 1];
  for (let f = 0; f < 4; f++) {
    const c = makeCanvas(32, 32, (ctx) => {
      // Sculpted 3/4 octagonal weathered-stone pedestal (shared WEATHERED_STONE ramp)
      px(ctx, 9, 24, O, 14, 7);
      px(ctx, 10, 25, WEATHERED_STONE.dark, 12, 5);
      px(ctx, 10, 25, WEATHERED_STONE.lit, 6, 2);
      px(ctx, 11, 25, WEATHERED_STONE.hi, 3, 1);
      px(ctx, 16, 26, WEATHERED_STONE.deep, 6, 4);
      px(ctx, 11, 18, O, 10, 7);
      px(ctx, 12, 19, WEATHERED_STONE.mid, 8, 5);
      px(ctx, 12, 19, WEATHERED_STONE.lit, 3, 4);
      px(ctx, 17, 19, WEATHERED_STONE.dark, 3, 5);

      // Flared dark wrought-iron fire basket with curved cage bars & warm brass studs
      px(ctx, 8, 13, O, 16, 7);
      px(ctx, 9, 14, WROUGHT_IRON.dark, 14, 5);
      px(ctx, 9, 14, WROUGHT_IRON.lit, 12, 1);
      px(ctx, 10, 18, WROUGHT_IRON.deep, 12, 1);
      px(ctx, 11, 16, WARM_BRASS.lit, 1, 1);
      px(ctx, 15, 16, WARM_BRASS.hi, 2, 1);
      px(ctx, 20, 16, WARM_BRASS.mid, 1, 1);

      // Glowing ember coal bed inside the bowl
      px(ctx, 10, 13, LANTERN_GLOW.deep, 12, 2);
      px(ctx, 11, 13, LANTERN_GLOW.ember, 10, 1);
      px(ctx, 13, 13, LANTERN_GLOW.warm, 6, 1);

      // Smooth 4-frame crisp 1px pixel flame + floating spark ember!
      const ts = tipShifts[f];
      const fh = flameHeights[f];
      px(ctx, 11, 10, O, 10, 5);
      px(ctx, 12, 7 - Math.floor(fh / 2), O, 8, 6);
      px(ctx, 14 + ts, 4 - fh, O, 4, 5 + fh);
      px(ctx, 12, 10, LANTERN_GLOW.ember, 8, 4);
      px(ctx, 13, 8 - Math.floor(fh / 2), LANTERN_GLOW.warm, 6, 6);
      px(ctx, 14 + ts, 5 - fh, LANTERN_GLOW.warm, 3, 4 + fh);
      px(ctx, 14, 9, LANTERN_GLOW.bright, 4, 5);
      px(ctx, 15 + ts, 7 - Math.floor(fh / 2), LANTERN_GLOW.bright, 2, 3);
      px(ctx, 15, 11, LANTERN_GLOW.core, 2, 3);
      // Rising single-pixel fire spark
      px(ctx, 14 + (f % 2 === 0 ? 3 : -2), 3 - f, f % 2 === 0 ? LANTERN_GLOW.bright : LANTERN_GLOW.warm, 1, 1);
    });
    frames.push(c);
  }
  return frames;
}

function buildProps(): Map<PropKind, HTMLCanvasElement> {
  const props = new Map<PropKind, HTMLCanvasElement>();
  const O = WORLD_INK.primary;

  // Horizontal wooden post-and-rail oak fence (seamless 3/4 oak timbering matching barrels, crates & Watchhouse!)
  props.set(
    'fence_h',
    makeCanvas(32, 32, (ctx) => {
      // Crisp grounded pixel contact shadow under both posts & subtle rail shadow
      px(ctx, 2, 28, 'rgba(28, 20, 15, 0.34)', 9, 2);
      px(ctx, 21, 28, 'rgba(28, 20, 15, 0.34)', 9, 2);
      px(ctx, 0, 28, 'rgba(28, 20, 15, 0.14)', 32, 1);

      // Upper 3/4 split-rail oak crossbeam (open left/right edges so adjacent fence_h tiles join seamlessly!)
      px(ctx, 0, 13, O, 32, 1);
      px(ctx, 0, 14, OAK_WOOD.hi, 32, 1); // sunlit top plane
      px(ctx, 0, 15, OAK_WOOD.lit, 32, 1);
      px(ctx, 0, 16, OAK_WOOD.mid, 32, 1);
      px(ctx, 11, 16, OAK_WOOD.dark, 9, 1); // organic wood-grain knot shade
      px(ctx, 0, 17, OAK_WOOD.dark, 32, 1);
      px(ctx, 0, 18, O, 32, 1);

      // Lower 3/4 split-rail oak crossbeam
      px(ctx, 0, 20, O, 32, 1);
      px(ctx, 0, 21, OAK_WOOD.hi, 32, 1);
      px(ctx, 0, 22, OAK_WOOD.mid, 32, 2);
      px(ctx, 12, 23, OAK_WOOD.dark, 8, 1);
      px(ctx, 0, 24, OAK_WOOD.deep, 32, 1);
      px(ctx, 0, 25, O, 32, 1);

      // Left & right sturdy chamfered 3/4 oak posts with shared OAK_WOOD & WROUGHT_IRON nails
      for (const bx of [3, 22]) {
        // Dark mortise shadow where rails slot into each post
        px(ctx, bx - 1, 14, OAK_WOOD.deep, 1, 4);
        px(ctx, bx + 7, 14, OAK_WOOD.deep, 1, 4);
        px(ctx, bx - 1, 21, OAK_WOOD.deep, 1, 4);
        px(ctx, bx + 7, 21, OAK_WOOD.deep, 1, 4);

        // Post silhouette outline with chamfered 3/4 top cap
        px(ctx, bx + 1, 7, O, 5, 1);
        px(ctx, bx, 8, O, 7, 21);

        // Sunlit 3/4 beveled end-grain post cap
        px(ctx, bx + 1, 8, OAK_WOOD.glint, 5, 1);
        px(ctx, bx + 1, 9, OAK_WOOD.hi, 4, 1);
        px(ctx, bx + 5, 9, OAK_WOOD.mid, 1, 1);
        px(ctx, bx + 1, 10, OAK_WOOD.dark, 5, 1);

        // Vertical 3/4 oak post shaft matching barrels & Watchhouse beams
        px(ctx, bx + 1, 11, OAK_WOOD.lit, 2, 17);
        px(ctx, bx + 3, 11, OAK_WOOD.mid, 2, 17);
        px(ctx, bx + 5, 11, OAK_WOOD.dark, 1, 17);
        // Vertical bark/wood-grain fissures
        px(ctx, bx + 3, 13, OAK_WOOD.deep, 1, 6);
        px(ctx, bx + 4, 20, OAK_WOOD.deep, 1, 7);

        // Forged iron strap nails fastening rails to post
        px(ctx, bx + 2, 15, WROUGHT_IRON.deep, 2, 2);
        px(ctx, bx + 2, 15, WROUGHT_IRON.hi, 1, 1);
        px(ctx, bx + 2, 22, WROUGHT_IRON.deep, 2, 2);
        px(ctx, bx + 2, 22, WROUGHT_IRON.hi, 1, 1);

        // Grounding meadow grass tufts hugging the foot of each post
        px(ctx, bx - 1, 27, MOSS_GREEN.dark, 2, 2);
        px(ctx, bx, 26, MOSS_GREEN.lit, 1, 2);
        px(ctx, bx + 6, 27, MOSS_GREEN.dark, 2, 2);
        px(ctx, bx + 6, 26, MOSS_GREEN.mid, 1, 2);
        px(ctx, bx + 2, 28, MOSS_GREEN.mid, 3, 1);
      }
    })
  );

  // Standalone weathered corner / gate oak fence post
  props.set(
    'fence_post',
    makeCanvas(32, 32, (ctx) => {
      px(ctx, 11, 28, 'rgba(28, 20, 15, 0.36)', 10, 2);
      // Chamfered post outline
      px(ctx, 13, 8, O, 6, 1);
      px(ctx, 12, 9, O, 8, 20);
      // Beveled top cap
      px(ctx, 13, 9, '#c48f5c', 6, 1);
      px(ctx, 13, 10, '#a67141', 5, 1);
      px(ctx, 18, 10, '#784a24', 1, 1);
      px(ctx, 13, 11, '#4f2e15', 6, 1);
      // Wood shaft + grain
      px(ctx, 13, 12, '#9e693c', 2, 16);
      px(ctx, 15, 12, '#7d4e28', 3, 16);
      px(ctx, 18, 12, '#59351a', 1, 16);
      px(ctx, 16, 14, '#5e381b', 1, 11);
      // Forged iron reinforcing band + stud
      px(ctx, 13, 15, '#3b3734', 6, 2);
      px(ctx, 14, 15, '#8c857d', 2, 1);
      px(ctx, 15, 16, O, 1, 1);
      // Hugging meadow grass tufts
      px(ctx, 11, 27, '#386120', 2, 2);
      px(ctx, 12, 26, '#6ca33b', 1, 2);
      px(ctx, 19, 27, '#386120', 2, 2);
      px(ctx, 19, 26, '#5c9436', 1, 2);
    })
  );

  // Ancient gnarled oak stump with crisp cut growth rings & hugging grass
  props.set(
    'stump',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Splayed woody roots gripping the meadow
        px(ctx, 6, 22, '#593419', 20, 6);
        px(ctx, 4, 25, '#4a2912', 5, 4);
        px(ctx, 5, 25, '#734522', 3, 2);
        px(ctx, 23, 25, '#422410', 5, 4);
        px(ctx, 23, 25, '#663c1c', 2, 2);
        px(ctx, 12, 26, '#784824', 8, 4);
        px(ctx, 13, 26, '#9c6336', 4, 2);
        // Cylindrical fissured bark trunk
        px(ctx, 7, 14, '#734522', 18, 13);
        px(ctx, 8, 15, '#9c6336', 6, 11);
        px(ctx, 19, 15, '#543016', 6, 11);
        // Dark vertical bark cracks
        px(ctx, 12, 18, '#3d220e', 1, 7);
        px(ctx, 17, 19, '#3d220e', 1, 6);
        px(ctx, 21, 18, '#331c0c', 1, 6);
        // Subtle moss tuft on shaded root
        px(ctx, 7, 23, '#3d6923', 3, 2);
        px(ctx, 8, 23, '#679e39', 2, 1);
        // Cut heartwood top with dark bark-to-cut rim & concentric growth rings
        fillPixelEllipse(ctx, 16, 14, 9, 5, '#4a2912');
        fillPixelEllipse(ctx, 16, 14, 8, 4, '#c7935b');
        fillPixelEllipse(ctx, 16, 14, 6, 3, '#e0b780');
        fillPixelEllipse(ctx, 16, 14, 4, 2, '#9e6b3b');
        fillPixelEllipse(ctx, 16, 14, 2, 1, '#e0b780');
        // Hugging grass wisps at base
        px(ctx, 9, 28, '#4a7a28', 2, 1);
        px(ctx, 20, 28, '#3d6923', 2, 1);
      }),
      O
    )
  );

  // Sculpted multi-faceted boulder variants (meadow granite + sun-bleached coastal limestone, zero duplicate clones!)
  const defaultRocks = buildBiomeRockVariants(false);
  props.set('rock', defaultRocks[0]);

  // Delicate feathered woodland fern with curved serrated frond tips & sunlit meadow greens
  props.set(
    'fern',
    makeCanvas(32, 32, (ctx) => {
      // Soft grounded dappled shadow under a graceful coastal-meadow fern cluster
      fillPixelEllipse(ctx, 16, 23, 7, 3, 'rgba(20, 38, 15, 0.22)');
      // Lower sweeping feathered left & right fronds with pointed tips
      px(ctx, 7, 20, '#27521d', 7, 3);
      px(ctx, 5, 21, '#3a7328', 4, 2);
      px(ctx, 4, 22, '#5a9938', 2, 1);
      px(ctx, 8, 19, '#5a9938', 4, 2);
      px(ctx, 9, 18, '#85c44e', 2, 1);

      px(ctx, 18, 20, '#27521d', 7, 3);
      px(ctx, 23, 21, '#3a7328', 4, 2);
      px(ctx, 26, 22, '#4e8a32', 2, 1);
      px(ctx, 20, 19, '#5a9938', 4, 2);
      px(ctx, 21, 18, '#7ab846', 2, 1);

      // Arched upper-left & upper-right serrated leafy plumes
      px(ctx, 9, 14, '#2d5c20', 6, 5);
      px(ctx, 8, 13, '#44822e', 5, 4);
      px(ctx, 10, 12, '#6ead3e', 3, 2);
      px(ctx, 9, 11, '#94d15a', 2, 1);

      px(ctx, 17, 15, '#2d5c20', 6, 4);
      px(ctx, 18, 14, '#44822e', 5, 3);
      px(ctx, 19, 13, '#6ead3e', 3, 2);
      px(ctx, 21, 12, '#8ac750', 2, 1);

      // Shaded frond center rib & central curled fiddlehead crown
      px(ctx, 13, 16, '#234a1a', 6, 6);
      px(ctx, 14, 15, '#4c8a30', 4, 5);
      px(ctx, 14, 13, '#73b342', 3, 3);
      px(ctx, 15, 12, '#9ed964', 2, 1);
      // Tiny foreground frond tips grounding the base
      px(ctx, 12, 22, '#2d5c20', 3, 2);
      px(ctx, 17, 22, '#2d5c20', 3, 2);
      px(ctx, 14, 21, '#589434', 3, 2);
    })
  );

  // Delicate handcrafted meadow wildflower sprays with organic leaf rosettes & sunlit cross-petals
  const makeFlowerPatch = (petalDark: string, petal: string, hi: string, center: string) =>
    makeCanvas(32, 32, (ctx) => {
      const spots: Array<[number, number, boolean]> = [
        [8, 15, false],
        [18, 12, false],
        [13, 21, true],
        [23, 20, false]
      ];
      for (const [fx, fy, small] of spots) {
        // Subtle shaded grass shadow & asymmetric leaf rosette
        px(ctx, fx - 1, fy + 2, '#1d3b14', small ? 4 : 5, 2);
        px(ctx, fx - 2, fy + 2, '#2f5e1e', 2, 1);
        px(ctx, fx, fy + 1, '#3f7827', 3, 2);
        px(ctx, fx + 3, fy + 2, '#356921', 2, 1);
        px(ctx, fx + 1, fy + 2, '#67a63c', 1, 1);
        if (small) {
          px(ctx, fx, fy, petalDark, 3, 2);
          px(ctx, fx, fy - 1, petal, 3, 2);
          px(ctx, fx, fy - 1, hi, 1, 1);
          px(ctx, fx + 1, fy, center, 1, 1);
        } else {
          // Sculpted cross-petal blossom with sunlit upper-left petal & bright pollen dot
          px(ctx, fx - 1, fy, petalDark, 5, 1);
          px(ctx, fx, fy + 1, petalDark, 3, 1);
          px(ctx, fx, fy - 1, petal, 3, 2);
          px(ctx, fx - 1, fy, petal, 2, 1);
          px(ctx, fx, fy - 1, hi, 2, 1);
          px(ctx, fx + 1, fy, center, 1, 1);
        }
      }
    });

  props.set('flowers_red', makeFlowerPatch('#a83244', '#d94c60', '#ff9ea9', '#ffe885'));
  props.set('flowers_gold', makeFlowerPatch('#b87518', '#e8a22a', '#ffeb85', '#fffbe0'));
  props.set('flowers_blue', makeFlowerPatch('#356fb0', '#549ce3', '#bae3ff', '#fff4ad'));

  // --- Cozy Enterable Interior Furniture Props ---
  // Grand 64x48 Royal Bank Vault Door (fortified arched steel frame, twin iron hinges, spoked gold wheel & stone lintel)
  props.set(
    'vault_door',
    applyPixelOutline(
      makeCanvas(64, 48, (ctx) => {
        // Carved limestone & brass vault arch surround seated flush on the north bank wall
        px(ctx, 5, 3, '#a89f8f', 54, 43);
        px(ctx, 7, 5, '#d6ccb8', 50, 39);
        px(ctx, 7, 5, '#ede6d6', 50, 3);
        px(ctx, 5, 42, '#7d7567', 54, 4);
        // Gilded royal treasury crown header crest above vault frame
        px(ctx, 21, 2, '#92400e', 22, 7);
        px(ctx, 22, 3, '#d9a441', 20, 5);
        px(ctx, 24, 4, '#fef08a', 16, 2);
        px(ctx, 30, 3, '#b91c1c', 4, 4);
        // Deep recessed vault frame & heavy forged steel door slab
        px(ctx, 11, 9, '#1c1f26', 42, 35);
        px(ctx, 13, 11, '#3b4252', 38, 31);
        px(ctx, 15, 13, '#535d73', 34, 27);
        px(ctx, 15, 13, '#7c879e', 34, 2); // top specular bevel
        px(ctx, 15, 15, '#647087', 12, 24); // left sunlit brushed steel sheen
        px(ctx, 45, 13, '#2d3340', 4, 27); // right deep shade
        // Heavy twin forged iron hinges on the left jamb
        for (const hy of [15, 31]) {
          px(ctx, 10, hy, '#272c36', 8, 6);
          px(ctx, 11, hy + 1, '#64748b', 6, 4);
          px(ctx, 11, hy + 1, '#cbd5e1', 5, 1);
          px(ctx, 15, hy + 2, '#f59e0b', 2, 2);
        }
        // Horizontal steel locking bolts engaging right jamb
        for (const by of [17, 25, 33]) {
          px(ctx, 47, by, '#94a3b8', 5, 3);
          px(ctx, 48, by, '#e2e8f0', 3, 1);
        }
        // Perimeter brass rivets
        for (let rx = 17; rx <= 45; rx += 7) {
          px(ctx, rx, 14, '#fde047', 1, 1);
          px(ctx, rx, 38, '#d97706', 1, 1);
        }
        // Massive circular spoked golden vault combination wheel
        fillPixelEllipse(ctx, 32, 26, 10, 10, '#1c140f');
        fillPixelEllipse(ctx, 32, 26, 9, 9, '#92400e');
        fillPixelEllipse(ctx, 32, 26, 8, 8, '#eab308');
        fillPixelEllipse(ctx, 32, 26, 6, 6, '#3b4252');
        // 4 gleaming spokes + central brass hub
        px(ctx, 31, 18, '#fef08a', 2, 16);
        px(ctx, 24, 25, '#fef08a', 16, 2);
        px(ctx, 27, 21, '#facc15', 2, 2);
        px(ctx, 35, 21, '#facc15', 2, 2);
        px(ctx, 27, 29, '#d97706', 2, 2);
        px(ctx, 35, 29, '#d97706', 2, 2);
        fillPixelEllipse(ctx, 32, 26, 3, 3, '#d97706');
        px(ctx, 31, 25, '#fef9c3', 2, 2);
        // Marble vault sill step
        px(ctx, 9, 43, '#e8dfd0', 46, 3);
        px(ctx, 10, 43, '#faf6ed', 44, 1);
      }),
      '#141218'
    )
  );

  // Polished mahogany bank teller counter with cream marble ledge & wrought brass security grille
  props.set(
    'bank_counter',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Dark mahogany wainscoting body with recessed carved panel & brass kickplate
        px(ctx, 0, 14, '#4f2a14', 32, 16);
        px(ctx, 2, 17, '#33190a', 28, 9);
        px(ctx, 3, 18, '#6e3d1e', 26, 7);
        px(ctx, 3, 18, '#8c522b', 26, 1);
        px(ctx, 0, 28, '#b4781c', 32, 2); // brass toe kickplate
        px(ctx, 0, 28, '#f5d269', 32, 1);
        // Polished cream marble teller countertop overhang
        px(ctx, 0, 10, '#a89a82', 32, 5);
        px(ctx, 0, 10, '#e8dfd0', 32, 3);
        px(ctx, 0, 10, '#faf6ed', 32, 1);
        // Brass filigree teller grille rising cleanly above marble countertop
        px(ctx, 1, 2, '#92400e', 30, 3);
        px(ctx, 1, 2, '#eab308', 30, 2);
        px(ctx, 2, 2, '#fef08a', 28, 1);
        for (let bx = 4; bx <= 26; bx += 5) {
          px(ctx, bx, 4, '#b45309', 2, 7);
          px(ctx, bx, 4, '#fde047', 1, 6);
        }
        // Tiny brass ledger/teller nameplate centered on lower grille rail
        px(ctx, 11, 8, '#78350f', 10, 3);
        px(ctx, 12, 9, '#fef08a', 8, 1);
      }),
      '#1f130b'
    )
  );

  // Overflowing Royal Gold Coin Chest with iron strapping & velvet lining
  props.set(
    'coin_chest',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 5, 13, '#5c2b0e', 22, 15);
        px(ctx, 6, 14, '#8c4b1c', 20, 13);
        px(ctx, 6, 14, '#ab6229', 9, 12);
        px(ctx, 5, 13, '#d97706', 22, 2);
        px(ctx, 5, 25, '#b45309', 22, 2);
        px(ctx, 9, 14, '#475569', 2, 12);
        px(ctx, 21, 14, '#475569', 2, 12);
        px(ctx, 14, 15, '#fde047', 4, 5);
        px(ctx, 15, 17, '#1c140f', 2, 2);
        // Pile of gleaming gold coins & jewels peeking from open lid
        px(ctx, 7, 10, '#d97706', 18, 4);
        px(ctx, 8, 9, '#facc15', 16, 4);
        px(ctx, 10, 8, '#fde047', 12, 3);
        px(ctx, 12, 8, '#fef9c3', 4, 2);
        px(ctx, 19, 10, '#ef4444', 2, 2);
      }),
      '#1f130a'
    )
  );

  // Stacked Royal Gold Bullion Ingots & Velvet Coin Pouches (Royal Bank Vault)
  props.set(
    'gold_bullion_stack',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Low mahogany vault pallet beneath the bullion
        px(ctx, 4, 23, '#4f2a14', 24, 5);
        px(ctx, 5, 23, '#7d4623', 22, 2);
        // Bottom row of gleaming tapered gold bullion bars
        for (const bx of [6, 13, 20]) {
          px(ctx, bx, 18, '#b45309', 6, 5);
          px(ctx, bx + 1, 17, '#eab308', 4, 4);
          px(ctx, bx + 1, 17, '#fef08a', 3, 1);
        }
        // Middle pyramid tier
        for (const bx of [9, 16]) {
          px(ctx, bx, 13, '#b45309', 6, 5);
          px(ctx, bx + 1, 12, '#facc15', 4, 4);
          px(ctx, bx + 1, 12, '#fef9c3', 3, 1);
        }
        // Top crowning gold bar + crimson velvet coin pouch beside pallet
        px(ctx, 13, 9, '#b45309', 6, 4);
        px(ctx, 14, 8, '#fde047', 4, 3);
        px(ctx, 14, 8, '#ffffff', 2, 1);
        // Tied velvet coin bag on front-left
        px(ctx, 5, 21, '#7f1d1d', 5, 6);
        px(ctx, 6, 22, '#b91c1c', 3, 4);
        px(ctx, 6, 20, '#facc15', 3, 1);
      }),
      '#1f130a'
    )
  );

  // Polished Mahogany Banking / Scribe Ledger Desk with Open Ledger, Feathered Quill & Banker's Lamp
  props.set(
    'ledger_desk',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Carved mahogany desk pedestal & drawer fronts
        px(ctx, 3, 15, '#4a2612', 26, 13);
        px(ctx, 4, 16, '#6e3b1c', 10, 10);
        px(ctx, 18, 16, '#6e3b1c', 10, 10);
        px(ctx, 14, 17, '#261308', 4, 10); // kneehole shadow
        px(ctx, 8, 19, '#fde047', 2, 1);
        px(ctx, 8, 23, '#fde047', 2, 1);
        px(ctx, 22, 19, '#fde047', 2, 1);
        px(ctx, 22, 23, '#fde047', 2, 1);
        // Sunlit 3/4 desktop with green felt writing blotter
        px(ctx, 2, 10, '#5c3116', 28, 6);
        px(ctx, 3, 10, '#8f522a', 26, 4);
        px(ctx, 3, 10, '#ba7643', 26, 1);
        px(ctx, 7, 11, '#1e5631', 14, 3); // classic green banker's felt mat
        // Open cream parchment ledger book with ink lines
        px(ctx, 9, 9, '#f5ecd7', 10, 5);
        px(ctx, 14, 9, '#b8a88a', 1, 5);
        px(ctx, 10, 10, '#6b5c47', 3, 1);
        px(ctx, 10, 12, '#6b5c47', 3, 1);
        px(ctx, 16, 10, '#6b5c47', 2, 1);
        // Brass inkwell + white goose-quill feather
        px(ctx, 20, 10, '#1e293b', 2, 2);
        px(ctx, 21, 6, '#f8fafc', 2, 4);
        px(ctx, 22, 5, '#fef9c3', 1, 2);
        // Iconic emerald-glass banker's desk lamp on left corner
        px(ctx, 4, 8, '#b45309', 3, 4);
        px(ctx, 3, 6, '#15803d', 5, 3);
        px(ctx, 4, 6, '#4ade80', 3, 1);
        px(ctx, 4, 9, '#fef08a', 3, 1);
      }),
      '#1b1008'
    )
  );

  // Brass Royal Bank Queue Stanchion with Draped Crimson Velvet Rope
  props.set(
    'velvet_stanchion',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Weighted circular brass floor base
        fillPixelEllipse(ctx, 16, 27, 5, 2, '#92400e');
        fillPixelEllipse(ctx, 16, 26, 4, 2, '#eab308');
        // Fluted brass post + gleaming ball finial
        px(ctx, 15, 11, '#b45309', 2, 15);
        px(ctx, 15, 11, '#fef08a', 1, 14);
        fillPixelEllipse(ctx, 16, 10, 2, 2, '#facc15');
        px(ctx, 15, 9, '#ffffff', 1, 1);
        // Draped crimson velvet ropes sweeping cleanly to both sides
        for (let dx = -11; dx <= 11; dx++) {
          if (Math.abs(dx) < 2) continue;
          const sag = Math.round(Math.sin((Math.abs(dx) / 11) * Math.PI * 0.72) * 5);
          const ry = 13 + sag;
          px(ctx, 16 + dx, ry, '#7f1d1d', 1, 3);
          px(ctx, 16 + dx, ry, '#dc2626', 1, 1);
        }
        // Brass rope clasps
        px(ctx, 13, 13, '#fde047', 2, 2);
        px(ctx, 17, 13, '#fde047', 2, 2);
      }),
      '#1c140f'
    )
  );

  // Warm Carved Oak Provisioner Merchant Sales Counter (No Bank Bars — Cloth Runner & Brass Coin Jar)
  props.set(
    'shop_counter',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Warm slatted oak counter front with dark shadow bevel
        px(ctx, 0, 14, '#6b3e1f', 32, 16);
        px(ctx, 2, 17, '#4f2c14', 28, 10);
        px(ctx, 3, 18, '#854e24', 26, 8);
        px(ctx, 10, 18, '#5c3416', 1, 8);
        px(ctx, 21, 18, '#5c3416', 1, 8);
        // Sunlit thick honey-oak countertop slab
        px(ctx, 0, 9, '#8c5527', 32, 6);
        px(ctx, 0, 9, '#c48a52', 32, 4);
        px(ctx, 0, 9, '#e0b07a', 32, 1);
        // Forest-green stitched merchant cloth scarf draped across center + small brass bell
        px(ctx, 11, 10, '#225938', 10, 8);
        px(ctx, 12, 10, '#2f7a4d', 8, 7);
        px(ctx, 11, 17, '#eab308', 10, 1);
        px(ctx, 4, 8, '#b45309', 4, 3);
        px(ctx, 5, 7, '#fde047', 2, 2);
      }),
      '#1f130b'
    )
  );

  // Stocked General Store Wooden Merchandise Display Rack (Potions, Scrolls, Packs & Lanterns)
  props.set(
    'shop_display_rack',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Warm oak market shelving cabinet
        px(ctx, 3, 4, '#5c3416', 26, 25);
        px(ctx, 4, 5, '#854e24', 24, 23);
        px(ctx, 5, 7, '#2e1a0c', 22, 19);
        // Top shelf: crimson health potions, sapphire mana vials & brass lantern
        px(ctx, 7, 8, '#dc2626', 3, 4);
        px(ctx, 8, 8, '#fca5a5', 1, 2);
        px(ctx, 11, 8, '#dc2626', 3, 4);
        px(ctx, 16, 8, '#2563eb', 3, 4);
        px(ctx, 17, 8, '#93c5fd', 1, 2);
        px(ctx, 21, 7, '#d97706', 4, 5);
        px(ctx, 22, 8, '#fef08a', 2, 3);
        px(ctx, 4, 12, '#a36532', 24, 2);
        // Middle shelf: rolled parchment scrolls, folded emerald cloak & leather satchel
        px(ctx, 7, 15, '#e8dcc0', 6, 3);
        px(ctx, 9, 15, '#b91c1c', 2, 3);
        px(ctx, 15, 14, '#22663a', 5, 4);
        px(ctx, 16, 14, '#4ade80', 3, 1);
        px(ctx, 21, 14, '#784421', 5, 4);
        px(ctx, 23, 15, '#fde047', 1, 2);
        px(ctx, 4, 18, '#a36532', 24, 2);
        // Bottom shelf: bundled adventuring rope, rations & wooden crate
        px(ctx, 7, 21, '#c9ab73', 6, 4);
        px(ctx, 8, 22, '#8f7245', 4, 2);
        px(ctx, 15, 21, '#9c6234', 10, 4);
        px(ctx, 16, 22, '#6e421e', 8, 1);
        px(ctx, 4, 25, '#8c5527', 24, 2);
      }),
      '#1b1008'
    )
  );

  // Quiet Oak Library Study Table with Stacked Leather Tomes, Open Manuscript & Reading Candle
  props.set(
    'study_table',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Sturdy walnut library table legs & apron
        px(ctx, 3, 11, '#543016', 26, 12);
        px(ctx, 4, 11, '#854e24', 24, 9);
        px(ctx, 4, 11, '#ad6d3b', 24, 2);
        px(ctx, 5, 23, '#422410', 3, 6);
        px(ctx, 24, 23, '#422410', 3, 6);
        // Open illuminated manuscript scroll centered on the table
        px(ctx, 11, 12, '#f5ecd7', 10, 6);
        px(ctx, 16, 12, '#b8a88a', 1, 6);
        px(ctx, 12, 13, '#5c4b37', 3, 1);
        px(ctx, 12, 15, '#5c4b37', 3, 1);
        px(ctx, 18, 13, '#1d4ed8', 2, 2);
        // Stack of leather-bound books on left end
        px(ctx, 5, 13, '#7f1d1d', 5, 3);
        px(ctx, 6, 11, '#1e3a6e', 4, 3);
        px(ctx, 6, 11, '#d49b28', 4, 1);
        // Brass candlestick with warm flame on right end
        px(ctx, 23, 14, '#b45309', 3, 3);
        px(ctx, 24, 10, '#fef3c7', 1, 4);
        px(ctx, 24, 8, '#fde047', 2, 2);
      }),
      '#1b1008'
    )
  );

  // Cozy Woven Wicker Pet Nest Cushion with Bone Toy & Water Bowl (Pet Sanctuary Playpens)
  props.set(
    'pet_bed_nest',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Round woven rattan basket rim
        fillPixelEllipse(ctx, 14, 18, 10, 7, '#784e27');
        fillPixelEllipse(ctx, 14, 17, 9, 6, '#b07b46');
        // Plush warm quilted plaid cushion nestled inside
        fillPixelEllipse(ctx, 14, 17, 7, 4, '#b9483b');
        fillPixelEllipse(ctx, 14, 16, 5, 3, '#e07a5f');
        px(ctx, 12, 15, '#fef3c7', 4, 2);
        // Little wooden treat bone resting beside cushion
        px(ctx, 21, 22, '#f5ecd7', 5, 2);
        px(ctx, 20, 21, '#f5ecd7', 2, 4);
        px(ctx, 25, 21, '#f5ecd7', 2, 4);
        // Ceramic sky-blue water bowl on upper-right
        fillPixelEllipse(ctx, 25, 14, 4, 3, '#475569');
        fillPixelEllipse(ctx, 25, 13, 3, 2, '#38bdf8');
        px(ctx, 24, 12, '#e0f2fe', 2, 1);
      }),
      '#1c140f'
    )
  );

  // Companion Grooming & Care Workbench (Brushes, Ribbons, Treat Jar & Hay Basket)
  props.set(
    'pet_grooming_table',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 3, 12, '#5c3619', 26, 12);
        px(ctx, 4, 12, '#966134', 24, 8);
        px(ctx, 4, 12, '#bf844e', 24, 2);
        px(ctx, 5, 24, '#472811', 3, 5);
        px(ctx, 24, 24, '#472811', 3, 5);
        // Soft sage grooming mat
        px(ctx, 6, 13, '#3c7a52', 12, 5);
        px(ctx, 7, 14, '#5fa375', 10, 3);
        // Wooden brush & scarlet collar ribbon
        px(ctx, 9, 14, '#6b3e1f', 4, 2);
        px(ctx, 14, 15, '#dc2626', 3, 2);
        // Glass jar of golden pet treats on right corner
        px(ctx, 20, 10, '#bae6fd', 5, 6);
        px(ctx, 21, 12, '#eab308', 3, 3);
        px(ctx, 20, 9, '#784421', 5, 2);
      }),
      '#1b1008'
    )
  );

  // Royal Boutique Tailor Mannequin Displaying Embroidered Cloak & Velvet Trim
  props.set(
    'tailor_mannequin',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Turned oak tripod base & upright spindle
        px(ctx, 11, 27, '#5c3416', 10, 2);
        px(ctx, 15, 20, '#784621', 2, 8);
        // Cream linen dressmaker bust + draped royal plum & gold cloak
        px(ctx, 12, 8, '#e8dcc8', 8, 12);
        px(ctx, 10, 10, '#6b21a8', 12, 12);
        px(ctx, 11, 10, '#9333ea', 5, 11);
        px(ctx, 15, 10, '#facc15', 2, 11); // vertical gold embroidery trim
        px(ctx, 10, 20, '#eab308', 12, 2);
        // Brass neck finial & gilded sash brooch
        px(ctx, 14, 5, '#d97706', 4, 3);
        px(ctx, 15, 5, '#fef08a', 2, 1);
        px(ctx, 15, 12, '#fef08a', 2, 2);
      }),
      '#1c1026'
    )
  );

  // Sanctuary Apothecary Mortar-and-Pestle Compounding Bench with Glass Alembics & Herbs
  props.set(
    'apothecary_bench',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Pale marble-topped oak herbalist worktable
        px(ctx, 3, 12, '#4f331c', 26, 12);
        px(ctx, 4, 12, '#cfd8cc', 24, 6);
        px(ctx, 4, 12, '#edf2eb', 24, 2);
        px(ctx, 5, 24, '#3d2614', 3, 5);
        px(ctx, 24, 24, '#3d2614', 3, 5);
        // Stone mortar & pestle grinding fresh emerald leaves
        px(ctx, 7, 12, '#64748b', 6, 4);
        px(ctx, 8, 11, '#22c55e', 4, 2);
        px(ctx, 11, 8, '#cbd5e1', 2, 4);
        // Bubbling glass alembic flask & twin remedy vials
        px(ctx, 16, 10, '#7dd3fc', 4, 6);
        px(ctx, 17, 13, '#4ade80', 2, 3);
        px(ctx, 17, 8, '#e0f2fe', 2, 2);
        px(ctx, 22, 11, '#f43f5e', 3, 5);
        px(ctx, 23, 12, '#fecdd3', 1, 2);
      }),
      '#1a1410'
    )
  );

  // Smithing Wall Tool Rack (mounted hammers, forging tongs, chisels & steel files!)
  props.set(
    'smith_tool_rack',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 3, 5, '#4a2912', 26, 20);
        px(ctx, 4, 6, '#754623', 24, 18);
        px(ctx, 4, 6, '#9c6234', 24, 2);
        // Horizontal iron tool peg rail
        px(ctx, 5, 10, '#334155', 22, 2);
        px(ctx, 5, 10, '#94a3b8', 22, 1);
        // Hanging blacksmith hammer (left)
        px(ctx, 7, 11, '#8c5527', 2, 11);
        px(ctx, 5, 11, '#475569', 6, 4);
        px(ctx, 6, 11, '#cbd5e1', 4, 1);
        // Forging tongs (center-left)
        px(ctx, 13, 10, '#64748b', 2, 12);
        px(ctx, 16, 10, '#64748b', 2, 12);
        px(ctx, 14, 13, '#cbd5e1', 3, 2);
        // Cold chisel & tempering ladle (right)
        px(ctx, 21, 11, '#94a3b8', 2, 10);
        px(ctx, 21, 20, '#e2e8f0', 2, 2);
        px(ctx, 24, 11, '#64748b', 2, 9);
        px(ctx, 23, 19, '#f97316', 4, 3);
      }),
      '#1a120c'
    )
  );

  // Roaring Leather Forge Bellows & Hearth Nozzle
  props.set(
    'bellows_hearth',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Timber trestle legs
        px(ctx, 5, 21, '#4a2912', 4, 8);
        px(ctx, 22, 21, '#4a2912', 4, 8);
        // Ribbed stitched leather bellows body tapering toward iron tuyere nozzle
        px(ctx, 4, 10, '#6b3a1c', 16, 13);
        px(ctx, 6, 11, '#9a582b', 13, 10);
        px(ctx, 8, 12, '#b86f39', 10, 2);
        px(ctx, 8, 16, '#522b14', 10, 2);
        px(ctx, 8, 19, '#b86f39', 10, 2);
        // Brass studs & pump lever handle
        px(ctx, 3, 7, '#a16207', 8, 3);
        px(ctx, 6, 12, '#facc15', 2, 2);
        px(ctx, 6, 18, '#facc15', 2, 2);
        // Iron blast nozzle glowing hot at tip
        px(ctx, 20, 14, '#334155', 7, 5);
        px(ctx, 20, 15, '#94a3b8', 5, 2);
        px(ctx, 26, 14, '#f97316', 3, 5);
        px(ctx, 27, 15, '#fef08a', 2, 3);
      }),
      '#1a120c'
    )
  );

  // Armorer's Workbench with Blueprints, Rivet Tray & Calipers
  props.set(
    'workbench_tools',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 2, 12, '#4a2912', 28, 13);
        px(ctx, 3, 12, '#8c5527', 26, 7);
        px(ctx, 3, 12, '#b5743c', 26, 2);
        px(ctx, 4, 24, '#3b210e', 4, 6);
        px(ctx, 24, 24, '#3b210e', 4, 6);
        // Unrolled chalk blueprint scroll (left)
        px(ctx, 5, 13, '#3b82f6', 9, 5);
        px(ctx, 6, 14, '#e0f2fe', 7, 1);
        px(ctx, 6, 16, '#93c5fd', 5, 1);
        // Steel vise & bronze rivets (right)
        px(ctx, 18, 10, '#475569', 6, 6);
        px(ctx, 19, 11, '#cbd5e1', 4, 2);
        px(ctx, 25, 14, '#f59e0b', 3, 3);
        px(ctx, 15, 14, '#94a3b8', 2, 4);
      }),
      '#1a120c'
    )
  );

  // Ornate Gilded Brass Bank Teller Grille (mounted atop mahogany teller counters!)
  props.set(
    'teller_grille',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Horizontal brass cornice & counter sill bar
        px(ctx, 0, 5, '#854d0e', 32, 3);
        px(ctx, 0, 6, '#facc15', 32, 1);
        px(ctx, 0, 17, '#854d0e', 32, 3);
        px(ctx, 0, 18, '#eab308', 32, 1);
        // Vertical gilded security bars with tiny filigree cross-studs
        for (const bx of [2, 8, 15, 22, 28]) {
          px(ctx, bx, 7, '#a16207', 2, 11);
          px(ctx, bx, 7, '#fef08a', 1, 10);
        }
        // Center arched pass-through wicket slot
        px(ctx, 11, 12, '#78350f', 10, 2);
        px(ctx, 12, 12, '#fde047', 8, 1);
      }),
      '#1c140a'
    )
  );

  // Royal Safe Deposit Lockbox Wall (brushed steel & brass numbered vault drawers!)
  props.set(
    'safe_deposit_wall',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 2, 3, '#334155', 28, 24);
        px(ctx, 3, 4, '#475569', 26, 22);
        for (let row = 0; row < 3; row++) {
          for (let col = 0; col < 3; col++) {
            const bx = 4 + col * 8;
            const by = 5 + row * 7;
            px(ctx, bx, by, '#64748b', 7, 6);
            px(ctx, bx, by, '#94a3b8', 7, 1);
            px(ctx, bx + 2, by + 2, '#facc15', 3, 2); // brass lockplate
            px(ctx, bx + 3, by + 3, '#1e293b', 1, 1); // keyhole
          }
        }
      }),
      '#141820'
    )
  );

  // Warm Brick Dome Bakery Hearth Oven with Glowing Loaves
  props.set(
    'bakery_oven',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Stone hearth pedestal
        px(ctx, 3, 17, '#78716c', 26, 12);
        px(ctx, 4, 18, '#a8a29e', 24, 3);
        px(ctx, 10, 22, '#292524', 12, 7); // firewood nook
        px(ctx, 12, 24, '#8c5527', 8, 4);
        // Arched terracotta brick oven dome
        px(ctx, 4, 6, '#9a3412', 24, 12);
        px(ctx, 6, 3, '#b45309', 20, 4);
        px(ctx, 6, 7, '#c2410c', 20, 9);
        px(ctx, 8, 5, '#ea580c', 16, 2);
        // Glowing oven mouth with golden bread loaves inside!
        px(ctx, 9, 10, '#1c140e', 14, 8);
        px(ctx, 10, 12, '#f97316', 12, 6);
        px(ctx, 11, 14, '#fef08a', 10, 4);
        px(ctx, 12, 15, '#d97706', 4, 2);
        px(ctx, 17, 15, '#d97706', 4, 2);
      }),
      '#1c120c'
    )
  );

  // Flour-Dusted Bakery Kneading Table & Fresh Loaves
  props.set(
    'dough_table',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 2, 12, '#5c3416', 28, 12);
        px(ctx, 3, 12, '#b5743c', 26, 7);
        px(ctx, 4, 13, '#f5efe2', 12, 5); // dusted flour patch
        px(ctx, 6, 14, '#fef9c3', 6, 3); // rising dough ball
        // Wooden rolling pin & two golden crusted bread loaves
        px(ctx, 13, 14, '#8c5527', 5, 2);
        px(ctx, 19, 13, '#d97706', 8, 4);
        px(ctx, 20, 13, '#fbbf24', 6, 2);
        px(ctx, 4, 24, '#4a2912', 3, 5);
        px(ctx, 25, 24, '#4a2912', 3, 5);
      }),
      '#1a120c'
    )
  );

  // Massive Carved Granite Millstone Grinding Wheel
  props.set(
    'millstone_wheel',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Oak hopper timber base & flour chute
        px(ctx, 4, 18, '#6b4423', 24, 11);
        px(ctx, 5, 19, '#8c5a2b', 22, 4);
        px(ctx, 8, 25, '#f5efe2', 16, 4); // spilled freshly milled flour!
        // Circular carved granite millstone runner
        px(ctx, 6, 5, '#64748b', 20, 16);
        px(ctx, 8, 3, '#94a3b8', 16, 2);
        px(ctx, 8, 6, '#cbd5e1', 16, 12);
        // Furrowed grinding grooves & iron axle hub
        px(ctx, 13, 10, '#334155', 6, 6);
        px(ctx, 14, 11, '#94a3b8', 4, 4);
        px(ctx, 9, 12, '#64748b', 4, 1);
        px(ctx, 19, 12, '#64748b', 4, 1);
        px(ctx, 15, 6, '#64748b', 2, 4);
        px(ctx, 15, 16, '#64748b', 2, 4);
      }),
      '#18181b'
    )
  );

  // Moss-Worn Oak Chapel Nave Pew
  props.set(
    'chapel_pew',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // High carved dark walnut pew backrest
        px(ctx, 2, 8, '#3b2414', 28, 8);
        px(ctx, 3, 9, '#5c3920', 26, 6);
        px(ctx, 3, 9, '#7a4d2c', 26, 1);
        // Seat bench & weathered end-posts
        px(ctx, 2, 16, '#4a2e19', 28, 7);
        px(ctx, 3, 16, '#6e4526', 26, 3);
        px(ctx, 3, 23, '#2e1b0e', 4, 6);
        px(ctx, 25, 23, '#2e1b0e', 4, 6);
        // Subtle creeping green chapel moss tuft on left corner
        px(ctx, 4, 9, '#3f6212', 4, 2);
        px(ctx, 5, 10, '#65a30d', 2, 1);
      }),
      '#14100d'
    )
  );

  // =========================================================================
  // MODULAR ROYAL BANK QUEUE RAILINGS, TELLER STATIONS & ENRICHED INTERIOR PROPS
  // =========================================================================

  // Standalone Brass Bank Stanchion Finial Post (clasp locked at center y=16 so velvet_rope_h & velvet_rope_v snap seamlessly!)
  props.set(
    'velvet_post',
    makeCanvas(32, 32, (ctx) => {
      // Crisp grounded floor shadow beneath circular brass base
      fillPixelEllipse(ctx, 16, 28, 6, 2, 'rgba(28, 20, 15, 0.34)');
      // Weighted domed brass pedestal base with dark ink outline
      fillPixelEllipse(ctx, 16, 27, 6, 3, O);
      fillPixelEllipse(ctx, 16, 27, 5, 2, '#92400e');
      fillPixelEllipse(ctx, 16, 26, 4, 2, '#eab308');
      px(ctx, 14, 25, '#fef08a', 3, 1);
      // Fluted upright brass column (x=14..17 outline, x=15..16 brass shaft)
      px(ctx, 14, 13, O, 4, 14);
      px(ctx, 15, 13, '#b45309', 2, 14);
      px(ctx, 15, 13, '#fef08a', 1, 13);
      // Brass rope-clasp collar ring centered at (16, 16)
      px(ctx, 13, 14, O, 6, 4);
      px(ctx, 14, 15, '#d97706', 4, 2);
      px(ctx, 14, 15, '#fef08a', 2, 1);
      // Gleaming spherical brass finial crowning post
      px(ctx, 13, 9, O, 6, 5);
      px(ctx, 14, 10, '#ca8a04', 4, 3);
      px(ctx, 14, 10, '#fde047', 3, 2);
      px(ctx, 14, 10, '#ffffff', 1, 1);
    })
  );

  // Seamless Horizontal Crimson Velvet Queue Rope Bay (placed at x+0.5 between two velvet_post tiles!)
  props.set(
    'velvet_rope_h',
    makeCanvas(32, 32, (ctx) => {
      // Soft floor cast shadow tracing the draped velvet cord
      for (let x = 2; x <= 29; x++) {
        const sag = Math.round(Math.sin((x / 31) * Math.PI) * 2);
        px(ctx, x, 27 + Math.min(1, sag), 'rgba(28, 20, 15, 0.16)', 1, 1);
      }
      // Graceful catenary braided crimson velvet cord spanning full tile width x=0..31 (clasp y=16 -> mid y=21)
      for (let x = 0; x < 32; x++) {
        const t = x / 31;
        const ry = 15 + Math.round(Math.sin(t * Math.PI) * 5);
        px(ctx, x, ry - 1, O, 1, 1);
        px(ctx, x, ry, '#ef4444', 1, 1);
        px(ctx, x, ry + 1, '#b91c1c', 1, 1);
        px(ctx, x, ry + 2, '#7f1d1d', 1, 1);
        px(ctx, x, ry + 3, O, 1, 1);
        // Subtle diagonal braided velvet sheen every 4px
        if (x % 4 === 1 && x > 2 && x < 29) {
          px(ctx, x, ry, '#fca5a5', 1, 1);
        }
      }
      // Gleaming brass end-ferrules hooking cleanly into adjacent velvet_post clasps
      px(ctx, 0, 15, '#b45309', 2, 3);
      px(ctx, 0, 15, '#fef08a', 2, 1);
      px(ctx, 30, 15, '#b45309', 2, 3);
      px(ctx, 30, 15, '#fef08a', 2, 1);
    })
  );

  // Seamless Vertical North-South Crimson Velvet Queue Rope Bay (placed at y+0.5 between two velvet_post tiles!)
  props.set(
    'velvet_rope_v',
    makeCanvas(32, 32, (ctx) => {
      // Subtle grounded floor shadow directly beneath the draped crimson cord
      px(ctx, 18, 2, 'rgba(28, 20, 15, 0.20)', 2, 28);
      // Plump braided crimson velvet cord with gentle perspective curve spanning y=0..31
      for (let y = 0; y < 32; y++) {
        const t = y / 31;
        const curve = Math.round(Math.sin(t * Math.PI) * 1.4);
        const rx = 14 + curve;
        const midShade = Math.sin(t * Math.PI);
        px(ctx, rx - 1, y, O, 1, 1);
        px(ctx, rx, y, midShade > 0.65 ? '#ef4444' : '#f87171', 1, 1);
        px(ctx, rx + 1, y, midShade > 0.55 ? '#b91c1c' : '#dc2626', 1, 1);
        px(ctx, rx + 2, y, '#7f1d1d', 1, 1);
        px(ctx, rx + 3, y, O, 1, 1);
        if (y % 4 === 1 && y > 2 && y < 29) {
          px(ctx, rx, y, '#fecaca', 1, 1);
        }
      }
      // Gleaming brass clasp ferrules at top & bottom junctions
      px(ctx, 14, 0, '#b45309', 4, 2);
      px(ctx, 15, 0, '#fef08a', 2, 2);
      px(ctx, 14, 30, '#b45309', 4, 2);
      px(ctx, 15, 30, '#fef08a', 2, 2);
    })
  );

  // Active Bank Teller Workstation Counter (seamless mahogany + cream marble + open brass wicket + green banker lamp + open ledger + brass coin scale!)
  props.set(
    'bank_teller_station',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Matching dark mahogany front panel & brass kickplate (aligns 1:1 with bank_counter!)
        px(ctx, 0, 14, '#4f2a14', 32, 16);
        px(ctx, 2, 17, '#33190a', 28, 9);
        px(ctx, 3, 18, '#6e3d1e', 26, 7);
        px(ctx, 3, 18, '#8c522b', 26, 1);
        // Brass "TELLER" desk nameplate centered on mahogany front
        px(ctx, 10, 20, '#92400e', 12, 4);
        px(ctx, 11, 21, '#facc15', 10, 2);
        px(ctx, 12, 21, '#fef9c3', 6, 1);
        px(ctx, 0, 28, '#b4781c', 32, 2);
        px(ctx, 0, 28, '#f5d269', 32, 1);
        // Polished cream marble teller countertop overhang
        px(ctx, 0, 10, '#a89a82', 32, 5);
        px(ctx, 0, 10, '#e8dfd0', 32, 3);
        px(ctx, 0, 10, '#faf6ed', 32, 1);
        // Brass arched teller window pillars framing left & right edges (open center so teller is clearly visible!)
        px(ctx, 1, 2, '#92400e', 3, 9);
        px(ctx, 2, 2, '#fde047', 1, 8);
        px(ctx, 28, 2, '#92400e', 3, 9);
        px(ctx, 29, 2, '#fde047', 1, 8);
        px(ctx, 1, 2, '#b45309', 30, 2);
        px(ctx, 2, 2, '#fef08a', 28, 1);
        // Glowing emerald-glass banker's lamp on left counter corner
        px(ctx, 5, 7, '#b45309', 2, 4);
        px(ctx, 4, 5, '#15803d', 5, 3);
        px(ctx, 5, 5, '#4ade80', 3, 1);
        px(ctx, 5, 8, '#fef08a', 3, 1);
        // Open cream parchment ledger & ink lines centered on marble desk
        px(ctx, 11, 9, '#f5ecd7', 10, 4);
        px(ctx, 16, 9, '#b8a88a', 1, 4);
        px(ctx, 12, 10, '#5c4b37', 3, 1);
        px(ctx, 18, 10, '#5c4b37', 2, 1);
        // Gleaming brass coin scale & neat gold coin stack on right corner
        px(ctx, 23, 6, '#b45309', 2, 5);
        px(ctx, 21, 6, '#fde047', 6, 1);
        px(ctx, 21, 8, '#eab308', 2, 2);
        px(ctx, 25, 8, '#eab308', 2, 2);
        px(ctx, 22, 10, '#facc15', 4, 2);
      }),
      '#1f130b'
    )
  );

  // Open VIP Royal Bank Service Counter (no tall bars blocking Vaultkeeper Cedric — cream marble + emerald blotter + brass royal crest & coin dish!)
  props.set(
    'bank_service_counter',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Exact matching dark mahogany body & brass kickplate (seals flush with flanking bank_counter!)
        px(ctx, 0, 14, '#4f2a14', 32, 16);
        px(ctx, 2, 17, '#33190a', 28, 9);
        px(ctx, 3, 18, '#6e3d1e', 26, 7);
        px(ctx, 3, 18, '#8c522b', 26, 1);
        // Gilded royal bank crest emblem centered on front panel
        px(ctx, 12, 19, '#92400e', 8, 5);
        px(ctx, 13, 20, '#facc15', 6, 3);
        px(ctx, 14, 20, '#fef9c3', 3, 1);
        px(ctx, 0, 28, '#b4781c', 32, 2);
        px(ctx, 0, 28, '#f5d269', 32, 1);
        // Polished cream marble service slab (open low profile!)
        px(ctx, 0, 10, '#a89a82', 32, 5);
        px(ctx, 0, 10, '#e8dfd0', 32, 3);
        px(ctx, 0, 10, '#faf6ed', 32, 1);
        // Plush emerald-velvet desk blotter + neat brass coin dish & quill
        px(ctx, 6, 11, '#14532d', 14, 3);
        px(ctx, 7, 11, '#166534', 12, 2);
        px(ctx, 9, 10, '#f5ecd7', 7, 3);
        px(ctx, 10, 11, '#6b5c47', 4, 1);
        px(ctx, 22, 10, '#b45309', 5, 3);
        px(ctx, 23, 10, '#facc15', 3, 2);
        px(ctx, 24, 9, '#fef9c3', 2, 1);
      }),
      '#1f130b'
    )
  );

  // Carved Ivory Marble Pedestal Planter with Lush Indoor Parlor Palm / Royal Fern
  props.set(
    'marble_planter',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Fluted carved ivory marble urn pedestal
        px(ctx, 10, 26, '#9c9282', 12, 3);
        px(ctx, 11, 26, '#d9cfc0', 10, 2);
        px(ctx, 11, 18, '#b5aa98', 10, 8);
        px(ctx, 12, 18, '#e8dfd0', 7, 7);
        px(ctx, 9, 16, '#c7bca8', 14, 3);
        px(ctx, 10, 16, '#faf6ed', 12, 1);
        px(ctx, 11, 21, '#d9a441', 10, 2); // subtle gold urn band
        // Rich dark potting soil & cascading emerald palm fronds
        px(ctx, 11, 15, '#422814', 10, 2);
        px(ctx, 12, 8, '#166534', 8, 8);
        px(ctx, 6, 9, '#15803d', 7, 4);
        px(ctx, 19, 9, '#15803d', 7, 4);
        px(ctx, 8, 5, '#22c55e', 6, 5);
        px(ctx, 18, 5, '#22c55e', 6, 5);
        px(ctx, 13, 3, '#22c55e', 6, 7);
        px(ctx, 14, 4, '#86efac', 4, 3);
        px(ctx, 9, 6, '#86efac', 2, 2);
        px(ctx, 21, 6, '#86efac', 2, 2);
      }),
      '#1a1612'
    )
  );

  // Stately Mahogany & Brass Grandfather Standing Clock (Royal Bank, Grand Library & Hall)
  props.set(
    'grandfather_clock',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Wide carved mahogany floor plinth & tall case
        px(ctx, 9, 25, '#3b1e0e', 14, 4);
        px(ctx, 10, 25, '#6e3b1c', 12, 2);
        px(ctx, 10, 6, '#4a2612', 12, 19);
        px(ctx, 11, 7, '#754020', 10, 17);
        // Arched pediment hood & gleaming brass finials
        px(ctx, 9, 4, '#3b1e0e', 14, 4);
        px(ctx, 11, 2, '#6e3b1c', 10, 3);
        px(ctx, 15, 1, '#facc15', 2, 2);
        px(ctx, 9, 3, '#eab308', 2, 2);
        px(ctx, 21, 3, '#eab308', 2, 2);
        // Cream illuminated clock face with minute/hour hands
        px(ctx, 12, 7, '#eab308', 8, 7);
        px(ctx, 13, 8, '#faf6ed', 6, 5);
        px(ctx, 15, 9, '#1c140f', 1, 2);
        px(ctx, 16, 10, '#1c140f', 2, 1);
        // Recessed glass pendulum window with swinging brass bob
        px(ctx, 12, 15, '#1f120a', 8, 9);
        px(ctx, 13, 16, '#332014', 6, 7);
        px(ctx, 16, 16, '#d97706', 1, 5);
        px(ctx, 15, 20, '#facc15', 3, 3);
        px(ctx, 15, 20, '#fef9c3', 1, 1);
      }),
      '#1a1008'
    )
  );

  // Carved Honey-Oak Provisioner Counter Centerpiece with Brass Cash Register, Scales & Receipt Ledger
  props.set(
    'shop_register_counter',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Exact matching honey-oak counter base (seals flush with flanking shop_counter!)
        px(ctx, 0, 14, '#6b3e1f', 32, 16);
        px(ctx, 2, 17, '#4f2c14', 28, 10);
        px(ctx, 3, 18, '#854e24', 26, 8);
        px(ctx, 10, 18, '#5c3416', 1, 8);
        px(ctx, 21, 18, '#5c3416', 1, 8);
        // Sunlit thick honey-oak slab
        px(ctx, 0, 9, '#8c5527', 32, 6);
        px(ctx, 0, 9, '#c48a52', 32, 4);
        px(ctx, 0, 9, '#e0b07a', 32, 1);
        // Ornate brass merchant cash register / till on center-left
        px(ctx, 5, 4, '#92400e', 10, 7);
        px(ctx, 6, 5, '#eab308', 8, 5);
        px(ctx, 7, 5, '#fef08a', 6, 2);
        px(ctx, 7, 8, '#451a03', 6, 2); // brass drawer slot
        px(ctx, 9, 8, '#fef9c3', 2, 1);
        // Open store receipt ledger & ruby potion display bottle on right
        px(ctx, 17, 8, '#f5ecd7', 7, 4);
        px(ctx, 18, 9, '#6b5c47', 4, 1);
        px(ctx, 25, 6, '#dc2626', 4, 5);
        px(ctx, 26, 5, '#cbd5e1', 2, 1);
        px(ctx, 26, 7, '#fca5a5', 1, 2);
      }),
      '#1f130b'
    )
  );

  // Tavern Oak Ale Keg Rack with Twin Banded Casks, Brass Spigots & Pewter Tankards
  props.set(
    'ale_keg_rack',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Sturdy timber barrel cradle & shelf
        px(ctx, 3, 21, '#4a2912', 26, 8);
        px(ctx, 4, 22, '#6e3d1e', 24, 3);
        px(ctx, 5, 25, '#3b210e', 3, 4);
        px(ctx, 24, 25, '#3b210e', 3, 4);
        // Twin horizontal banded oak ale kegs
        for (const kx of [4, 17]) {
          px(ctx, kx, 10, '#6e3d1e', 11, 12);
          px(ctx, kx + 1, 9, '#9c5b2b', 9, 12);
          px(ctx, kx + 2, 10, '#c27b43', 5, 3);
          // Wrought iron barrel hoops
          px(ctx, kx, 12, '#334155', 11, 2);
          px(ctx, kx, 18, '#334155', 11, 2);
          // Gleaming brass tap spigot on front barrel head
          px(ctx, kx + 4, 15, '#ca8a04', 3, 3);
          px(ctx, kx + 5, 15, '#fef08a', 1, 2);
        }
        // Foaming pewter ale tankard resting atop left cask
        px(ctx, 8, 5, '#64748b', 4, 5);
        px(ctx, 9, 6, '#cbd5e1', 2, 3);
        px(ctx, 8, 4, '#fef9c3', 4, 2); // frothy head!
      }),
      '#1a120c'
    )
  );

  // Turned Dark-Oak Round Tavern Stool with Warm Stitched Leather Cushion
  props.set(
    'tavern_stool',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Splayed turned oak legs & rung crossbrace
        px(ctx, 10, 17, '#4a2912', 3, 11);
        px(ctx, 19, 17, '#4a2912', 3, 11);
        px(ctx, 15, 18, '#3b210e', 2, 9);
        px(ctx, 11, 22, '#6e3d1e', 10, 2);
        // Round beveled oak seat + stitched burgundy leather pad
        fillPixelEllipse(ctx, 16, 15, 7, 4, '#6e3d1e');
        fillPixelEllipse(ctx, 16, 14, 7, 3, '#9c5b2b');
        fillPixelEllipse(ctx, 16, 13, 5, 2, '#991b1b');
        px(ctx, 14, 12, '#dc2626', 4, 1);
      }),
      '#1a110b'
    )
  );

  // Honey-Oak Glass Bakery Pastry Display Case (Golden Croissants, Berry Tarts & Crusty Sourdough!)
  props.set(
    'pastry_display_case',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Honey-oak display counter base
        px(ctx, 2, 17, '#6b3e1f', 28, 12);
        px(ctx, 3, 18, '#965d2e', 26, 9);
        px(ctx, 4, 19, '#b8763e', 24, 2);
        // Slanted glass showcase cabinet framed in warm oak
        px(ctx, 3, 6, '#784421', 26, 12);
        px(ctx, 4, 7, '#bae6fd', 24, 10);
        px(ctx, 5, 8, '#e0f2fe', 22, 8);
        // Upper display tray: glazed berry tarts & golden pastries
        px(ctx, 5, 11, '#d97706', 22, 1);
        px(ctx, 7, 8, '#f59e0b', 5, 3);
        px(ctx, 8, 8, '#ef4444', 3, 2); // berry tart!
        px(ctx, 14, 8, '#d97706', 6, 3);
        px(ctx, 15, 8, '#fde047', 4, 1); // croissant!
        px(ctx, 22, 8, '#f59e0b', 4, 3);
        px(ctx, 23, 8, '#a855f7', 2, 2); // plum tart!
        // Lower display tray: golden crusty sourdough loaves
        px(ctx, 6, 13, '#b45309', 8, 3);
        px(ctx, 7, 13, '#fbbf24', 6, 1);
        px(ctx, 16, 13, '#b45309', 9, 3);
        px(ctx, 17, 13, '#fbbf24', 7, 1);
        // Crisp diagonal glass glare highlight
        px(ctx, 6, 7, '#ffffff', 3, 1);
        px(ctx, 5, 8, '#ffffff', 2, 1);
      }),
      '#1c120c'
    )
  );

  // Stacked Burlap Wheat-Flour Sacks with Warm Woven Grain, Rope Ties & Snowy Flour Top (Bakery & Old Mill)
  props.set(
    'flour_sack_stack',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Warm golden-tan burlap sack back-left with stitched seam & rope tie
        px(ctx, 3, 11, '#6e4e2c', 13, 16);
        px(ctx, 4, 12, '#9c7344', 11, 14);
        px(ctx, 5, 13, '#ba8f5c', 6, 10);
        px(ctx, 6, 7, '#7d5932', 6, 5);
        px(ctx, 5, 10, '#4f2c14', 8, 2); // braided hemp tie
        px(ctx, 5, 19, '#7d5932', 9, 1); // burlap crease
        // Front-right plump open burlap sack brimming with crisp white milled flour
        px(ctx, 13, 13, '#6e4e2c', 15, 15);
        px(ctx, 14, 14, '#a67d4b', 13, 13);
        px(ctx, 15, 15, '#c49964', 8, 9);
        px(ctx, 15, 22, '#7d5932', 11, 2);
        // Rolled sack cuff & bright snowy flour mound + wooden scoop!
        px(ctx, 14, 12, '#7d5932', 13, 3);
        px(ctx, 15, 10, '#faf6ed', 11, 4);
        px(ctx, 17, 9, '#ffffff', 7, 2);
        px(ctx, 21, 8, '#784421', 4, 3);
        px(ctx, 22, 8, '#b5743c', 2, 1);
      }),
      '#1c140e'
    )
  );

  // Illuminated Brass Armillary & World Cartography Globe on Walnut Stand (Grand Library & Wizard Tower)
  props.set(
    'brass_globe',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Carved walnut tripod pedestal stand
        px(ctx, 10, 26, '#4a2612', 12, 3);
        px(ctx, 14, 19, '#6e3b1c', 4, 8);
        px(ctx, 11, 18, '#8c522b', 10, 2);
        // Brass meridian ring cradling the cartography sphere
        fillPixelEllipse(ctx, 16, 12, 8, 8, '#b45309');
        fillPixelEllipse(ctx, 16, 12, 7, 7, '#eab308');
        // Parchment-and-sapphire antique world globe with emerald continents
        fillPixelEllipse(ctx, 16, 12, 6, 6, '#1d4ed8');
        fillPixelEllipse(ctx, 15, 11, 5, 5, '#3b82f6');
        px(ctx, 12, 9, '#d9c398', 4, 3);
        px(ctx, 13, 10, '#4ade80', 2, 2);
        px(ctx, 17, 12, '#d9c398', 4, 3);
        px(ctx, 18, 13, '#4ade80', 2, 1);
        // Crisp specular glint & brass polar finial
        px(ctx, 13, 8, '#e0f2fe', 2, 1);
        px(ctx, 15, 3, '#fef08a', 2, 2);
      }),
      '#1a120b'
    )
  );

  // Plush Royal-Plum Velvet Salon Styling Chair with Gilded Frame & Brass Footrest (Mira's Boutique)
  props.set(
    'styling_chair',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Weighted gilded pedestal base & footrest bar
        px(ctx, 10, 26, '#92400e', 12, 3);
        px(ctx, 11, 26, '#facc15', 10, 1);
        px(ctx, 14, 21, '#b45309', 4, 5);
        px(ctx, 9, 23, '#eab308', 14, 2); // footrest
        // Plush velvet seat & gilded scrolled armrests
        px(ctx, 8, 15, '#581c87', 16, 7);
        px(ctx, 9, 16, '#9333ea', 14, 4);
        px(ctx, 7, 13, '#d97706', 3, 7);
        px(ctx, 22, 13, '#d97706', 3, 7);
        px(ctx, 8, 13, '#fef08a', 1, 5);
        px(ctx, 23, 13, '#fef08a', 1, 5);
        // Rounded tufted plum velvet high backrest
        px(ctx, 9, 5, '#581c87', 14, 11);
        px(ctx, 10, 6, '#7e22ce', 12, 9);
        px(ctx, 11, 7, '#a855f7', 10, 4);
        px(ctx, 10, 5, '#eab308', 12, 1); // gold crown trim
        px(ctx, 14, 9, '#f5d0fe', 1, 1);
        px(ctx, 17, 9, '#f5d0fe', 1, 1);
      }),
      '#1c1026'
    )
  );

  // Vertical Tailor Silk & Cloak Fabric Bolt Rack (Crimson, Sapphire, Emerald & Gold Silk Rolls!)
  props.set(
    'fabric_bolt_rack',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Carved rosewood frame & slotted side rails
        px(ctx, 4, 5, '#4a211c', 24, 24);
        px(ctx, 5, 6, '#73342c', 22, 22);
        px(ctx, 7, 7, '#291210', 18, 19);
        // 4 stacked vibrant rolled silk fabric bolts!
        const bolts: Array<[number, string, string]> = [
          [8, '#b91c1c', '#f87171'],
          [13, '#1d4ed8', '#60a5fa'],
          [18, '#15803d', '#4ade80'],
          [22, '#ca8a04', '#fef08a']
        ];
        for (const [by, mid, hi] of bolts) {
          px(ctx, 8, by, mid, 16, 4);
          px(ctx, 8, by, hi, 16, 1);
          px(ctx, 7, by + 1, '#e8dfc8', 1, 2); // bolt spool ends
          px(ctx, 24, by + 1, '#e8dfc8', 1, 2);
        }
      }),
      '#1c1012'
    )
  );

  // Clean Carved-Birch Apothecary Recovery Cot with Turned Bedposts, Plump Pillow & Botanical Sage Quilt
  props.set(
    'apothecary_cot',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Turned oak bedposts & headboard rail
        px(ctx, 4, 4, '#5c361a', 3, 25);
        px(ctx, 25, 4, '#5c361a', 3, 25);
        px(ctx, 5, 4, '#9c6234', 1, 24);
        px(ctx, 26, 4, '#9c6234', 1, 24);
        px(ctx, 6, 5, '#784421', 20, 4);
        px(ctx, 7, 6, '#b07b46', 18, 2);
        // Crisp ivory mattress & plump shaded pillow
        px(ctx, 6, 9, '#d1dfd5', 20, 15);
        px(ctx, 7, 9, '#f7faf7', 18, 14);
        px(ctx, 9, 9, '#ffffff', 14, 5);
        px(ctx, 9, 13, '#b8ccb8', 14, 1);
        // Turned-down white linen sheet edge & folded botanical sage healing quilt with gold leaf stitch
        px(ctx, 7, 15, '#ffffff', 18, 2);
        px(ctx, 7, 17, '#2f6b4a', 18, 7);
        px(ctx, 8, 17, '#4e966c', 16, 2);
        px(ctx, 15, 19, '#fef08a', 2, 2); // botanical cross stitch
        px(ctx, 14, 20, '#fef08a', 4, 1);
        // Footboard rail
        px(ctx, 5, 24, '#6e3d1e', 22, 4);
        px(ctx, 6, 24, '#a66b38', 20, 2);
      }),
      '#1a1612'
    )
  );

  // Weathered Cedar Boathouse Oar, Coiled Rope & Draped Fishing Net Rack (Barnaby's Boathouse)
  props.set(
    'oar_net_rack',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Weathered timber wall-lean rack
        px(ctx, 5, 24, '#4f351e', 22, 5);
        px(ctx, 6, 25, '#785230', 20, 2);
        px(ctx, 7, 6, '#5c3c22', 2, 20);
        px(ctx, 23, 6, '#5c3c22', 2, 20);
        px(ctx, 6, 10, '#785230', 20, 2);
        // Twin upright wooden boat oars with painted azure tips
        for (const ox of [10, 18]) {
          px(ctx, ox + 1, 4, '#a67646', 2, 16);
          px(ctx, ox, 15, '#c2905b', 4, 10);
          px(ctx, ox, 21, '#2563eb', 4, 3); // nautical stripe!
          px(ctx, ox + 1, 16, '#e0b480', 1, 5);
        }
        // Draped woven hemp fishing net & brass floats across upper crossbar
        px(ctx, 7, 9, '#b8a074', 18, 6);
        px(ctx, 9, 10, '#786240', 3, 2);
        px(ctx, 14, 11, '#786240', 3, 2);
        px(ctx, 20, 10, '#786240', 3, 2);
        px(ctx, 8, 9, '#ef4444', 2, 2); // cork net buoy
        px(ctx, 22, 9, '#ef4444', 2, 2);
      }),
      '#1a1410'
    )
  );

  // Slatted Cedar Dock Crate Packed with Crushed Ice & Fresh Silvery Lake Trout (Barnaby's Boathouse)
  props.set(
    'fish_ice_crate',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Slatted weathered cedar fish box
        px(ctx, 3, 14, '#54381e', 26, 15);
        px(ctx, 4, 15, '#855830', 24, 13);
        px(ctx, 4, 19, '#54381e', 24, 1);
        px(ctx, 4, 24, '#54381e', 24, 1);
        px(ctx, 4, 15, '#a67346', 24, 1);
        // Sparkling crushed lake-ice bed on top
        px(ctx, 5, 10, '#bae6fd', 22, 5);
        px(ctx, 6, 9, '#e0f2fe', 20, 4);
        // Trio of fresh silvery-blue lake trout nestled in ice!
        px(ctx, 7, 10, '#64748b', 7, 3);
        px(ctx, 8, 10, '#e2e8f0', 5, 2);
        px(ctx, 15, 11, '#475569', 8, 3);
        px(ctx, 16, 11, '#cbd5e1', 5, 2);
        px(ctx, 19, 9, '#0284c7', 6, 3);
        px(ctx, 20, 9, '#7dd3fc', 4, 1);
      }),
      '#171412'
    )
  );

  // Tall Carved Oak Library / Archive Bookshelf with Rich Leather-Bound Medieval Volumes
  props.set(
    'bookshelf',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Carved crown molding & walnut timber bookcase frame
        px(ctx, 3, 2, '#4a2912', 26, 3);
        px(ctx, 4, 2, '#7d4a26', 24, 1);
        px(ctx, 4, 4, '#5c3416', 24, 25);
        px(ctx, 5, 5, '#784622', 22, 23);
        px(ctx, 6, 6, '#24140a', 20, 20);
        // Cohesive leather-bound medieval book spines (oxblood, navy, forest, ochre, walnut, plum)
        const bookCols = ['#8c2328', '#243c6e', '#265938', '#a67526', '#6b4226', '#5c2c6b'];
        const spineHi = ['#c4454a', '#4a6ba8', '#468a5c', '#d9a441', '#94623e', '#8c4fa3'];
        for (const shelfY of [7, 14, 21]) {
          for (let bx = 7, i = 0; bx < 24; bx += 3, i++) {
            const idx = (i + shelfY) % bookCols.length;
            const h = (i + shelfY) % 3 === 0 ? 4 : 5;
            const yOff = 5 - h;
            px(ctx, bx, shelfY + yOff, bookCols[idx], 2, h);
            px(ctx, bx, shelfY + yOff, spineHi[idx], 1, h);
            if ((i + shelfY) % 2 === 0) {
              px(ctx, bx, shelfY + yOff + 1, '#e0bd6c', 2, 1); // gold gilt spine band
            }
          }
          px(ctx, 5, shelfY + 5, '#8c5527', 22, 2);
          px(ctx, 5, shelfY + 5, '#b5743c', 22, 1);
        }
      }),
      '#1b1008'
    )
  );

  // 3/4 Oak Armory Stand with Shaded Steel Broadsword, Bearded Battle-Axe & Arming Blade
  props.set(
    'weapon_rack',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Heavy 3/4 slatted oak floor trestle base (visible sunlit top shelf + shaded front apron)
        px(ctx, 4, 23, OAK_WOOD.deep, 24, 6);
        px(ctx, 5, 22, OAK_WOOD.mid, 22, 6);
        px(ctx, 5, 22, OAK_WOOD.hi, 22, 2); // sunlit top shelf deck
        px(ctx, 5, 27, OAK_WOOD.deep, 22, 2);
        // Sturdy 3/4 chamfered oak side posts with top caps & iron corner straps
        for (const ux of [4, 24]) {
          px(ctx, ux, 8, OAK_WOOD.dark, 4, 19);
          px(ctx, ux, 8, OAK_WOOD.glint, 4, 1);
          px(ctx, ux + 1, 9, OAK_WOOD.lit, 1, 17);
          px(ctx, ux + 2, 9, OAK_WOOD.mid, 1, 17);
          px(ctx, ux + 3, 9, OAK_WOOD.deep, 1, 17);
        }
        // Upper notched oak support beam + dark mortise slot shadows
        px(ctx, 6, 11, OAK_WOOD.dark, 20, 4);
        px(ctx, 6, 11, OAK_WOOD.hi, 20, 1);
        px(ctx, 6, 12, OAK_WOOD.lit, 20, 1);
        px(ctx, 6, 14, OAK_WOOD.deep, 20, 1);
        px(ctx, 5, 23, WROUGHT_IRON.dark, 2, 3);
        px(ctx, 5, 23, WROUGHT_IRON.lit, 1, 1);
        px(ctx, 25, 23, WROUGHT_IRON.dark, 2, 3);
        px(ctx, 25, 23, WROUGHT_IRON.lit, 1, 1);

        // Weapon 1 (Left): Forged Steel Broadsword (tapered tip, central shaded fuller, brass guard, leather hilt)
        px(ctx, 10, 4, FORGED_STEEL.hi, 1, 1);
        px(ctx, 9, 5, FORGED_STEEL.deep, 3, 13);
        px(ctx, 9, 5, FORGED_STEEL.lit, 2, 13);
        px(ctx, 9, 5, FORGED_STEEL.hi, 1, 8);
        px(ctx, 10, 7, FORGED_STEEL.dark, 1, 9); // steel fuller groove
        px(ctx, 8, 17, WARM_BRASS.dark, 5, 2);
        px(ctx, 8, 17, WARM_BRASS.hi, 3, 1);
        px(ctx, 10, 19, OAK_WOOD.deep, 1, 4);
        px(ctx, 9, 22, WARM_BRASS.mid, 3, 2);

        // Weapon 2 (Center): Bearded Steel Battle-Axe on oak haft
        px(ctx, 15, 5, OAK_WOOD.dark, 2, 19);
        px(ctx, 15, 6, OAK_WOOD.lit, 1, 17);
        // Curved bearded axe head facing right
        px(ctx, 16, 6, FORGED_STEEL.deep, 4, 6);
        px(ctx, 17, 6, FORGED_STEEL.lit, 3, 5);
        px(ctx, 19, 6, FORGED_STEEL.hi, 1, 6); // honed cutting edge glint
        px(ctx, 14, 7, WROUGHT_IRON.dark, 2, 3);

        // Weapon 3 (Right): Knight's Arming Sword
        px(ctx, 21, 5, FORGED_STEEL.hi, 1, 1);
        px(ctx, 20, 6, FORGED_STEEL.deep, 3, 12);
        px(ctx, 20, 6, FORGED_STEEL.mid, 2, 12);
        px(ctx, 20, 6, FORGED_STEEL.hi, 1, 6);
        px(ctx, 19, 17, WARM_BRASS.dark, 5, 2);
        px(ctx, 19, 17, WARM_BRASS.lit, 3, 1);
        px(ctx, 21, 19, '#7f1d1d', 1, 4); // crimson wrapped grip
        px(ctx, 20, 22, WARM_BRASS.mid, 3, 2);
      }),
      O
    )
  );

  // Stacked merchant supply crates & potion barrels
  // 3/4 Top-Down Framed Oak Supply Crates with diagonal timber bracing & coiled hemp rope
  props.set(
    'supply_crates',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Larger rear-right stout cargo crate (x=12..28, y=7..27)
        // Sunlit 3/4 plank top lid
        px(ctx, 12, 7, '#a86e3b', 16, 6);
        px(ctx, 13, 8, '#c98f55', 14, 4);
        px(ctx, 13, 10, '#7a4b24', 14, 1); // lid plank seam
        px(ctx, 12, 7, '#deb078', 16, 1); // sunlit upper rim
        // Shaded front crate face with outer timber frame, horizontal slats & diagonal Z-brace
        px(ctx, 12, 13, '#6b3e1b', 16, 14);
        px(ctx, 14, 15, '#8c5529', 12, 10);
        px(ctx, 14, 18, '#5c3416', 12, 1);
        px(ctx, 14, 21, '#5c3416', 12, 1);
        // Diagonal timber cross-brace across front panel
        for (let d = 0; d < 9; d++) {
          px(ctx, 15 + d, 23 - d, '#a36836', 2, 2);
          px(ctx, 15 + d, 24 - d, '#593215', 2, 1);
        }
        // Shaded right edge & iron corner nails
        px(ctx, 26, 13, '#472710', 2, 14);
        px(ctx, 13, 14, '#94a3b8', 1, 1);
        px(ctx, 26, 14, '#64748b', 1, 1);
        px(ctx, 13, 25, '#94a3b8', 1, 1);
        px(ctx, 26, 25, '#64748b', 1, 1);

        // Smaller front-left cedar supply crate (x=4..18, y=15..29) overlapping rear crate cleanly
        px(ctx, 18, 16, '#2e190a', 1, 11); // cast shadow onto rear crate
        // Top lid
        px(ctx, 4, 15, '#9e6534', 14, 5);
        px(ctx, 5, 16, '#bf854d', 12, 3);
        px(ctx, 5, 17, '#754621', 12, 1);
        px(ctx, 4, 15, '#d6a36b', 14, 1);
        // Front framed face + diagonal strut
        px(ctx, 4, 20, '#5e3617', 14, 9);
        px(ctx, 6, 21, '#824e24', 10, 7);
        px(ctx, 6, 24, '#4d2b12', 10, 1);
        for (let d = 0; d < 6; d++) {
          px(ctx, 7 + d, 26 - d, '#9e6534', 2, 1);
        }
        px(ctx, 16, 20, '#3d210d', 2, 9);
        px(ctx, 5, 21, '#94a3b8', 1, 1);
        px(ctx, 16, 21, '#64748b', 1, 1);

        // Coiled hemp shipping rope resting neatly on top of front crate lid
        px(ctx, 7, 13, '#8f7245', 7, 4);
        px(ctx, 8, 13, '#c9ab73', 5, 3);
        px(ctx, 9, 14, '#6e5632', 3, 1);
        px(ctx, 8, 13, '#e3ca96', 3, 1);
      }),
      '#1c140f'
    )
  );

  // Royal Salon ornate gilt vanity mirror
  props.set(
    'vanity_mirror',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 8, 3, '#d97706', 16, 18);
        px(ctx, 10, 5, '#7dd3fc', 12, 14);
        px(ctx, 11, 6, '#e0f2fe', 4, 9);
        px(ctx, 6, 21, '#7e22ce', 20, 7);
        px(ctx, 7, 22, '#a855f7', 18, 2);
        px(ctx, 10, 23, '#fde047', 12, 1);
      }),
      '#1c1026'
    )
  );

  // Apothecary emerald herb & potion shelf
  props.set(
    'herb_shelf',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 4, 4, '#6b3f1d', 24, 25);
        px(ctx, 6, 6, '#26180c', 20, 21);
        for (const sy of [7, 14, 21]) {
          px(ctx, 7, sy, '#22c55e', 4, 4);
          px(ctx, 13, sy, '#ef4444', 4, 4);
          px(ctx, 19, sy, '#38bdf8', 4, 4);
          px(ctx, 8, sy + 1, '#bbf7d0', 1, 2);
          px(ctx, 14, sy + 1, '#fecaca', 1, 2);
          px(ctx, 20, sy + 1, '#e0f2fe', 1, 2);
          px(ctx, 5, sy + 4, '#925a2b', 22, 2);
        }
      }),
      '#1a1109'
    )
  );

  // Adventurers' Hall oak banquet table with mugs & candles
  props.set(
    'banquet_table',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 3, 10, '#78350f', 26, 14);
        px(ctx, 4, 11, '#b45309', 24, 11);
        px(ctx, 4, 11, '#d97706', 24, 2);
        px(ctx, 5, 24, '#5c2b0e', 4, 5);
        px(ctx, 23, 24, '#5c2b0e', 4, 5);
        // Ale mugs & glowing candle centerpiece
        px(ctx, 8, 12, '#cbd5e1', 3, 4);
        px(ctx, 20, 13, '#cbd5e1', 3, 4);
        px(ctx, 15, 11, '#fef3c7', 2, 5);
        px(ctx, 15, 9, '#fde047', 2, 2);
      }),
      '#1f1209'
    )
  );

  // --- Class Master Hall Props (Arcane Tower, Knight Fortress, Archery Tower) ---

  // Luminous golden-violet inlaid Arcane Floor Circle (64x64 groundLayer)
  props.set(
    'arcane_circle',
    makeCanvas(64, 64, (ctx) => {
      const cx = 32;
      const cy = 32;
      // Outer subtle violet magic aura
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 28, 0, Math.PI * 2);
      ctx.stroke();

      // Inner gilded runic circle
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.stroke();

      // Interlaced 8-point arcane star geometry
      ctx.strokeStyle = 'rgba(96, 165, 250, 0.72)';
      ctx.lineWidth = 1.5;
      for (const rot of [0, Math.PI / 4]) {
        ctx.beginPath();
        for (let i = 0; i <= 4; i++) {
          const a = rot + (i * Math.PI) / 2;
          const x = cx + Math.cos(a) * 22;
          const y = cy + Math.sin(a) * 22;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      // Glowing cardinal rune nodes & central star
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const rx = Math.round(cx + Math.cos(a) * 26);
        const ry = Math.round(cy + Math.sin(a) * 26);
        px(ctx, rx - 1, ry - 1, i % 2 === 0 ? '#fde047' : '#7dd3fc', 3, 3);
      }
      fillPixelEllipse(ctx, cx, cy, 5, 5, 'rgba(168, 85, 247, 0.55)');
      px(ctx, cx - 1, cy - 3, '#fef08a', 2, 6);
      px(ctx, cx - 3, cy - 1, '#fef08a', 6, 2);
    })
  );

  // Floating Sapphire-Amethyst Arcane Crystal Obelisk on a carved plinth
  props.set(
    'arcane_crystal',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Carved indigo stone pedestal
        px(ctx, 10, 24, '#475569', 12, 5);
        px(ctx, 11, 24, '#94a3b8', 8, 2);
        px(ctx, 12, 20, '#334155', 8, 5);
        px(ctx, 11, 20, '#d97706', 10, 2);
        // Hovering faceted arcane crystal
        px(ctx, 14, 4, '#7dd3fc', 4, 3);
        px(ctx, 12, 7, '#38bdf8', 8, 6);
        px(ctx, 13, 7, '#e0f2fe', 3, 5);
        px(ctx, 12, 13, '#8b5cf6', 8, 4);
        px(ctx, 14, 17, '#6d28d9', 4, 2);
        // Tiny orbiting spark pixel
        px(ctx, 8, 9, '#fef08a', 2, 2);
        px(ctx, 22, 11, '#bae6fd', 2, 2);
      }),
      '#151326'
    )
  );

  // Enchanted Open Spellbook Lectern
  props.set(
    'spell_pedestal',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Ornate oak & gold lectern base
        px(ctx, 10, 25, '#5c3419', 12, 4);
        px(ctx, 13, 15, '#784421', 6, 11);
        px(ctx, 14, 16, '#d97706', 4, 2);
        px(ctx, 8, 12, '#6b3b1c', 16, 4);
        // Open glowing parchment spellbook pages
        px(ctx, 7, 7, '#4c1d95', 18, 6);
        px(ctx, 8, 8, '#fef9c3', 7, 4);
        px(ctx, 17, 8, '#fef9c3', 7, 4);
        px(ctx, 15, 8, '#9333ea', 2, 5);
        // Arcane text glints
        px(ctx, 9, 9, '#38bdf8', 5, 1);
        px(ctx, 18, 9, '#a855f7', 5, 1);
        px(ctx, 9, 11, '#6366f1', 4, 1);
        px(ctx, 18, 11, '#38bdf8', 4, 1);
      }),
      '#1a1126'
    )
  );

  // Polished Knight Plate Armor Display Stand
  props.set(
    'knight_armor_stand',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Wooden stand base & pole
        px(ctx, 9, 26, '#6b3e1f', 14, 3);
        px(ctx, 15, 19, '#784421', 2, 8);
        // Crimson plumed knight helm
        px(ctx, 13, 3, '#dc2626', 6, 3);
        px(ctx, 12, 6, '#cbd5e1', 8, 6);
        px(ctx, 13, 6, '#f8fafc', 3, 4);
        px(ctx, 13, 9, '#1e293b', 6, 2);
        // Steel pauldrons & royal-crested breastplate
        px(ctx, 7, 12, '#94a3b8', 5, 6);
        px(ctx, 20, 12, '#94a3b8', 5, 6);
        px(ctx, 11, 12, '#cbd5e1', 10, 10);
        px(ctx, 12, 13, '#f8fafc', 4, 7);
        px(ctx, 15, 14, '#f59e0b', 2, 6);
        px(ctx, 13, 16, '#f59e0b', 6, 2);
        // Armored faulds
        px(ctx, 11, 22, '#64748b', 10, 3);
      }),
      '#181b24'
    )
  );

  // Fortress Strategic War Table with parchment battle map & pawns
  props.set(
    'war_table',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Sturdy fortress oak table
        px(ctx, 3, 9, '#5c3114', 26, 15);
        px(ctx, 4, 10, '#854d0e', 24, 12);
        px(ctx, 5, 24, '#45230d', 4, 5);
        px(ctx, 23, 24, '#45230d', 4, 5);
        // Unrolled Valenhold parchment battle map
        px(ctx, 6, 11, '#f5e6c8', 20, 10);
        px(ctx, 7, 12, '#e3cfa6', 18, 8);
        // Drawn river & terrain ink lines + red/blue tactical pawns
        px(ctx, 10, 13, '#38bdf8', 3, 6);
        px(ctx, 13, 16, '#38bdf8', 6, 2);
        px(ctx, 8, 13, '#dc2626', 2, 2);
        px(ctx, 20, 13, '#2563eb', 2, 2);
        px(ctx, 17, 17, '#dc2626', 2, 2);
        px(ctx, 21, 18, '#f59e0b', 2, 2);
      }),
      '#1e140c'
    )
  );

  // Royal Crimson & Gold Fortress Shield Banner Stand (grounded on carved limestone pedestal!)
  props.set(
    'shield_banner',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Carved limestone plinth base (y=23..30, matches Valenhold stone braziers & curbs)
        px(ctx, 10, 27, '#5c5852', 12, 3);
        px(ctx, 11, 26, '#878178', 10, 2);
        px(ctx, 12, 24, '#a6a095', 8, 3);
        px(ctx, 13, 23, '#c4beb3', 6, 2);
        px(ctx, 11, 29, '#3d3935', 10, 1);
        // Iron banner shaft & finial crossbar
        px(ctx, 15, 2, '#94a3b8', 2, 22);
        px(ctx, 15, 2, '#e2e8f0', 1, 2);
        px(ctx, 7, 4, '#cbd5e1', 18, 2);
        px(ctx, 6, 4, '#facc15', 2, 2);
        px(ctx, 24, 4, '#facc15', 2, 2);
        // Draped crimson war standard (y=6..22, cleanly above pedestal for cloth flutter)
        px(ctx, 9, 6, '#7f1d1d', 14, 14);
        px(ctx, 10, 7, '#dc2626', 12, 12);
        px(ctx, 10, 7, '#f59e0b', 12, 1);
        px(ctx, 11, 20, '#991b1b', 10, 2);
        px(ctx, 13, 22, '#991b1b', 6, 1);
        // Golden lion/sword crest & bright vertical trim
        px(ctx, 15, 9, '#fde047', 2, 9);
        px(ctx, 12, 12, '#fde047', 8, 2);
        px(ctx, 10, 18, '#b91c1c', 12, 1);
      }),
      '#1c1212'
    )
  );

  // Classic 3/4 Woven Straw Bullseye Archery Target on Oak Tripod Easel
  props.set(
    'archery_target',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Rear & splayed front 3/4 OAK_WOOD tripod easel legs + mortised crossbar
        px(ctx, 14, 3, OAK_WOOD.dark, 4, 24);
        px(ctx, 15, 3, OAK_WOOD.lit, 2, 22);
        px(ctx, 7, 21, OAK_WOOD.dark, 4, 8);
        px(ctx, 8, 21, OAK_WOOD.lit, 2, 7);
        px(ctx, 21, 21, OAK_WOOD.deep, 4, 8);
        px(ctx, 21, 21, OAK_WOOD.mid, 2, 7);
        px(ctx, 8, 24, OAK_WOOD.mid, 16, 3);
        px(ctx, 9, 24, OAK_WOOD.hi, 14, 1);
        px(ctx, 8, 26, OAK_WOOD.deep, 16, 1);

        // Thick 3/4 golden coiled-straw bale cylinder rim (gives real 3D drum thickness on right & bottom!)
        fillPixelEllipse(ctx, 17, 15, 10, 10, '#8f6224');
        fillPixelEllipse(ctx, 16, 14, 10, 10, '#c28b34');
        fillPixelEllipse(ctx, 15, 13, 9, 9, '#e0b153');
        // Hemp rope lashings wrapping around the outer straw edge
        px(ctx, 24, 12, OAK_WOOD.dark, 2, 2);
        px(ctx, 24, 17, OAK_WOOD.dark, 2, 2);
        px(ctx, 14, 23, OAK_WOOD.dark, 2, 2);

        // Concentric muted-classic target cloth rings (warm parchment cream, slate blue, heraldic crimson, brass gold)
        fillPixelEllipse(ctx, 15, 14, 8, 8, CANVAS_CLOTH.hi);
        fillPixelEllipse(ctx, 15, 14, 6, 6, '#35608f');
        fillPixelEllipse(ctx, 15, 14, 4, 4, '#b83232');
        fillPixelEllipse(ctx, 15, 14, 2, 2, WARM_BRASS.lit);
        px(ctx, 14, 13, WARM_BRASS.hi, 1, 1);
        // Top-left sunlight shading across upper-left target rim + subtle lower shade
        px(ctx, 11, 8, '#ffffff', 4, 1);
        px(ctx, 11, 20, CANVAS_CLOTH.dark, 7, 1);

        // Two angled oak-shaft arrows with fletched feathers embedded in the bullseye!
        px(ctx, 16, 13, OAK_WOOD.deep, 5, 1);
        px(ctx, 19, 12, OAK_WOOD.lit, 4, 1);
        px(ctx, 22, 10, '#dc2626', 3, 2);
        px(ctx, 23, 10, '#fca5a5', 1, 1);

        px(ctx, 14, 16, OAK_WOOD.deep, 6, 1);
        px(ctx, 18, 17, OAK_WOOD.lit, 4, 1);
        px(ctx, 21, 17, MOSS_GREEN.mid, 3, 2);
        px(ctx, 22, 17, MOSS_GREEN.hi, 1, 1);
      }),
      O
    )
  );

  // 3/4 Oak Ranger Bow Stand & Stitched Leather Arrow Quiver Rack
  props.set(
    'bow_rack',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // 3/4 A-frame oak trestle stand matching barrel & Watchhouse timber
        px(ctx, 4, 24, OAK_WOOD.deep, 24, 5);
        px(ctx, 5, 23, OAK_WOOD.mid, 22, 5);
        px(ctx, 5, 23, OAK_WOOD.hi, 22, 1); // sunlit bottom tray top plane
        px(ctx, 5, 27, OAK_WOOD.deep, 22, 2);
        // Side upright notched oak uprights with visible 3/4 end caps
        for (const ux of [4, 24]) {
          px(ctx, ux, 8, OAK_WOOD.dark, 4, 19);
          px(ctx, ux, 8, OAK_WOOD.glint, 4, 1);
          px(ctx, ux + 1, 9, OAK_WOOD.lit, 1, 17);
          px(ctx, ux + 2, 9, OAK_WOOD.mid, 1, 17);
          px(ctx, ux + 3, 9, OAK_WOOD.deep, 1, 17);
        }
        // Upper notched rack bar & iron corner brackets
        px(ctx, 6, 11, OAK_WOOD.dark, 20, 3);
        px(ctx, 6, 11, OAK_WOOD.hi, 20, 1);
        px(ctx, 5, 24, WROUGHT_IRON.mid, 2, 2);
        px(ctx, 25, 24, WROUGHT_IRON.mid, 2, 2);

        // Two sculpted curved yew/ash recurve bows with taut strings & leather grips!
        for (const bx of [9, 15]) {
          // Curved bow limbs (not straight sticks!)
          px(ctx, bx + 1, 6, OAK_WOOD.dark, 2, 2);
          px(ctx, bx, 8, OAK_WOOD.lit, 2, 5);
          px(ctx, bx, 13, OAK_WOOD.deep, 2, 4); // leather center grip wrap
          px(ctx, bx, 17, OAK_WOOD.lit, 2, 5);
          px(ctx, bx + 1, 22, OAK_WOOD.dark, 2, 2);
          px(ctx, bx, 9, OAK_WOOD.glint, 1, 3); // sunlit upper limb highlight
          // Taut linen bowstring
          px(ctx, bx + 3, 7, CANVAS_CLOTH.hi, 1, 16);
        }

        // Stitched leather quiver leaning on right side bristling with crimson & emerald fletching
        px(ctx, 20, 13, '#4f2912', 5, 11);
        px(ctx, 21, 13, '#7d4420', 3, 10);
        px(ctx, 21, 14, WARM_BRASS.mid, 3, 1); // brass quiver collar band
        px(ctx, 21, 20, WARM_BRASS.dark, 3, 1);
        // Arrow shafts & colorful fletching feathers
        px(ctx, 20, 8, MOSS_GREEN.mid, 2, 5);
        px(ctx, 20, 8, MOSS_GREEN.hi, 1, 2);
        px(ctx, 22, 7, '#dc2626', 2, 6);
        px(ctx, 22, 7, '#fca5a5', 1, 2);
        px(ctx, 24, 9, WARM_BRASS.lit, 1, 4);
      }),
      O
    )
  );

  // Ground-layer Iron & Oak Minecart Haulage Track (tiles seamlessly edge-to-edge!)
  props.set(
    'mine_rail_h',
    makeCanvas(32, 32, (ctx) => {
      // Weathered timber railroad cross-ties seated into gravel
      for (const tx of [2, 8, 14, 20, 26]) {
        px(ctx, tx, 11, '#291a0e', 4, 13);
        px(ctx, tx + 1, 12, '#6b4226', 2, 11);
        px(ctx, tx + 1, 12, '#8c5a33', 1, 9);
      }
      // Twin gleaming iron rails + rivets
      px(ctx, 0, 13, '#334155', 32, 2);
      px(ctx, 0, 13, '#94a3b8', 32, 1);
      px(ctx, 0, 20, '#334155', 32, 2);
      px(ctx, 0, 20, '#94a3b8', 32, 1);
    })
  );

  // Iron-Bound Oak Ore Minecart heaped with shimmering Copper, Iron & Mithril chunks
  props.set(
    'ore_minecart',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Heaped mineral ore mound rising above cart rim
        px(ctx, 7, 10, '#475569', 18, 6);
        px(ctx, 9, 8, '#64748b', 14, 5);
        px(ctx, 10, 9, '#e08245', 4, 3); // copper chunk
        px(ctx, 11, 9, '#fdba74', 2, 1);
        px(ctx, 15, 8, '#38bdf8', 4, 3); // mithril crystal
        px(ctx, 16, 8, '#e0f2fe', 2, 1);
        px(ctx, 19, 10, '#cbd5e1', 4, 3); // iron ore
        // Trapezoidal riveted iron-and-oak cart hopper
        px(ctx, 4, 14, '#5c3419', 24, 10);
        px(ctx, 5, 15, '#7c4824', 22, 8);
        px(ctx, 4, 14, '#334155', 24, 2); // top iron rim
        px(ctx, 5, 14, '#64748b', 22, 1);
        px(ctx, 4, 22, '#334155', 24, 2); // bottom iron frame
        px(ctx, 11, 15, '#334155', 2, 8); // iron vertical straps
        px(ctx, 19, 15, '#334155', 2, 8);
        // Twin spoked cast-iron wheels seated cleanly on rail at row 29
        for (const wx of [9, 22]) {
          fillPixelEllipse(ctx, wx, 26, 3, 3, '#1e293b');
          fillPixelEllipse(ctx, wx, 26, 2, 2, '#64748b');
          px(ctx, wx, 26, '#e2e8f0', 1, 1);
        }
      }),
      '#1a1410'
    )
  );

  // Heavy Stone-Walled Coal & Coke Hopper with glowing ember dust & coal shovel
  props.set(
    'coal_bin',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Dark heaped anthracite coal mound
        px(ctx, 6, 10, '#1c1917', 19, 8);
        px(ctx, 8, 8, '#292524', 15, 6);
        px(ctx, 10, 9, '#44403c', 4, 2);
        px(ctx, 17, 10, '#44403c', 4, 2);
        px(ctx, 14, 12, '#ea580c', 3, 2); // hot ember coal glint
        px(ctx, 15, 12, '#fde047', 1, 1);
        // Stone & timber coal bin trough seated flush at row 29
        px(ctx, 4, 16, '#44403c', 23, 13);
        px(ctx, 5, 16, '#57534e', 21, 3);
        px(ctx, 4, 27, '#292524', 23, 2);
        px(ctx, 5, 21, '#292524', 21, 1);
        px(ctx, 15, 17, '#292524', 1, 11);
        // Leaning iron coal shovel on right side
        px(ctx, 25, 9, '#8c5527', 2, 13);
        px(ctx, 23, 21, '#475569', 6, 6);
        px(ctx, 24, 22, '#94a3b8', 4, 2);
      }),
      '#1a1410'
    )
  );

  // Oak Water & Oil Quenching Barrel with cool shimmering water & perched blacksmith tongs
  props.set(
    'quench_trough',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Iron-hooped oak stave barrel
        px(ctx, 7, 12, '#5c3419', 18, 17);
        px(ctx, 8, 12, '#854d27', 14, 16);
        px(ctx, 7, 16, '#334155', 18, 2); // upper iron hoop
        px(ctx, 7, 24, '#334155', 18, 2); // lower iron hoop
        px(ctx, 7, 27, '#3b200e', 18, 2);
        // Cool quenching water surface inside open rim
        fillPixelEllipse(ctx, 16, 12, 8, 3, '#0284c7');
        fillPixelEllipse(ctx, 16, 12, 6, 2, '#38bdf8');
        px(ctx, 13, 11, '#e0f2fe', 4, 1);
        // Blacksmith tongs resting across top right edge
        px(ctx, 19, 9, '#475569', 7, 2);
        px(ctx, 20, 9, '#94a3b8', 5, 1);
      }),
      '#1a1410'
    )
  );

  // Pedaled Sandstone Blade-Honing Grindstone Wheel in Heavy Oak Frame
  props.set(
    'grindstone',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Oak A-frame stand legs & crossbar
        px(ctx, 7, 16, '#5c3419', 3, 13);
        px(ctx, 22, 16, '#5c3419', 3, 13);
        px(ctx, 7, 24, '#854d27', 18, 3);
        // Heavy circular sandstone sharpening wheel
        fillPixelEllipse(ctx, 16, 15, 8, 8, '#a8a29e');
        fillPixelEllipse(ctx, 16, 15, 7, 7, '#d6d3d1');
        fillPixelEllipse(ctx, 16, 15, 4, 4, '#e7e5e4');
        px(ctx, 15, 14, '#334155', 3, 3); // steel axle hub
        px(ctx, 16, 15, '#94a3b8', 1, 1);
        // Wooden foot treadle lever & water drip tray beneath wheel
        px(ctx, 11, 21, '#0284c7', 10, 2);
        px(ctx, 23, 15, '#94a3b8', 3, 2); // crank handle
      }),
      '#1a1410'
    )
  );

  // Shimmering Pyramid of Freshly Smelted Bronze, Steel & Mithril Ingots on Oak Pallet
  props.set(
    'ingot_stack',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Heavy oak timber pallet base flush at row 29
        px(ctx, 4, 24, '#5c3419', 24, 5);
        px(ctx, 5, 24, '#8c5527', 22, 2);
        px(ctx, 4, 27, '#3b200e', 24, 2);
        // Bottom row: 3 gleaming bronze/iron bars
        for (const bx of [6, 13, 20]) {
          px(ctx, bx, 20, '#b45309', 6, 4);
          px(ctx, bx + 1, 20, '#f59e0b', 4, 2);
          px(ctx, bx + 1, 20, '#fef08a', 2, 1);
        }
        // Middle row: 2 gleaming forged steel bars
        for (const bx of [9, 17]) {
          px(ctx, bx, 16, '#64748b', 6, 4);
          px(ctx, bx + 1, 16, '#cbd5e1', 4, 2);
          px(ctx, bx + 1, 16, '#ffffff', 2, 1);
        }
        // Top crown ingot: luminous azure mithril bar!
        px(ctx, 13, 12, '#0284c7', 6, 4);
        px(ctx, 14, 12, '#38bdf8', 4, 2);
        px(ctx, 14, 12, '#e0f2fe', 2, 1);
      }),
      '#1a1410'
    )
  );

  // Braced Highland Mine-Shaft Timber Arch & Hanging Brass Miner's Lantern
  props.set(
    'mine_timber_arch',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Twin massive oak vertical mine-support posts
        px(ctx, 4, 5, '#4a2811', 5, 24);
        px(ctx, 5, 5, '#7c4824', 3, 23);
        px(ctx, 23, 5, '#4a2811', 5, 24);
        px(ctx, 24, 5, '#7c4824', 3, 23);
        // Heavy cross-beam lintel + diagonal corner braces + iron bolts
        px(ctx, 2, 4, '#5c3419', 28, 5);
        px(ctx, 3, 5, '#8c5527', 26, 2);
        px(ctx, 8, 9, '#6b3e1f', 3, 4);
        px(ctx, 21, 9, '#6b3e1f', 3, 4);
        px(ctx, 5, 6, '#94a3b8', 2, 2);
        px(ctx, 25, 6, '#94a3b8', 2, 2);
        // Warm glowing brass miner's lantern suspended from the arch center!
        px(ctx, 15, 9, '#334155', 2, 3);
        px(ctx, 13, 12, '#d97706', 6, 6);
        px(ctx, 14, 13, '#fde047', 4, 4);
        px(ctx, 15, 14, '#ffffff', 2, 2);
      }),
      '#1a120a'
    )
  );

  registerStorytellingProps(props);

  return props;
}

/**
 * Ground-layer moored Valenhold Coastal Caravel hull (192x124, facing east; mirrored for Valenhold west berth).
 * Floats cleanly in open harbor water immediately NORTH of the wooden pier, with sculpted 3/4 planked hull sides,
 * brass portholes, raised stern quarterdeck & helm wheel, tapered prow & gilded bowsprit, iron anchor, cargo crates,
 * a recessed iron-banded mast socket at (86, 44), twin hemp mooring lines tied to pier bollards, and a slatted boarding gangplank!
 */
function mirrorCanvasX(src: HTMLCanvasElement): HTMLCanvasElement {
  return makeCanvas(src.width, src.height, (ctx) => {
    ctx.save();
    ctx.translate(src.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(src, 0, 0);
    ctx.restore();
  });
}

function drawPixelLine(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: string,
  thickness = 1
): void {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  ctx.fillStyle = color;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    ctx.fillRect(x, y, thickness, thickness);
  }
}

function buildBoatHull(): HTMLCanvasElement {
  return makeCanvas(192, 124, (ctx) => {
    const O = '#1c140f';
    const deckCy = 44;

    // True medieval caravel beam curve (squared transom stern at x=18 -> full midship waist -> tapered pointed prow at x=156)
    const halfBeam = (x: number): number => {
      if (x < 18 || x > 156) return 0;
      if (x < 40) {
        const t = (x - 18) / 22;
        return Math.round(16 + Math.sin(t * Math.PI * 0.5) * 7);
      }
      if (x <= 108) {
        return 23;
      }
      const t = (x - 108) / 48;
      return Math.max(2, Math.round(23 * Math.pow(1 - t, 1.45)));
    };

    const freeboardDepth = (x: number): number => {
      if (x < 44) return 18; // Tall stern quarterdeck freeboard
      if (x <= 116) return 15;
      const t = (x - 116) / 40;
      return Math.max(8, Math.round(15 - t * 5));
    };

    // 1. Soft dark ocean reflection + shimmering coastal seafoam hugging the hull waterline
    for (let x = 14; x <= 162; x++) {
      const hb = halfBeam(Math.max(18, Math.min(156, x)));
      const fb = freeboardDepth(Math.max(18, Math.min(156, x)));
      const waterY = deckCy + hb + fb;
      const topW = deckCy - hb;
      // Subtle northern waterline ripple halo
      if (x >= 18 && x <= 156) {
        px(ctx, x, topW - 3, 'rgba(186, 230, 253, 0.28)', 1, 2);
      }
      // Deep hull reflection shadow in blue harbor water beneath keel
      px(ctx, x, waterY + 1, 'rgba(8, 26, 46, 0.44)', 1, 5);
      px(ctx, x, waterY + 6, 'rgba(8, 26, 46, 0.22)', 1, 3);
      // Crisp broken seafoam flecks hugging waterline edge
      if (((x + 3) % 7) < 4) {
        px(ctx, x, waterY + 1, 'rgba(224, 242, 254, 0.62)', 1, 2);
      } else if (((x + 1) % 5) === 0) {
        px(ctx, x, waterY + 3, 'rgba(125, 211, 252, 0.42)', 1, 1);
      }
    }

    // 2. Sculpted outer hull outline, curved 3/4 wooden freeboard side wall & recessed main deck!
    for (let x = 18; x <= 156; x++) {
      const hb = halfBeam(x);
      const fb = freeboardDepth(x);
      const topY = deckCy - hb;
      const botY = deckCy + hb;
      const waterY = botY + fb;

      // Dark ink hull border (top gunwale to bottom waterline)
      px(ctx, x, topY - 2, O, 1, waterY - topY + 4);

      // Visible 3/4 South Wooden Freeboard Wall (planked cedar hull strakes + rub-rail + waterline)
      for (let fy = 0; fy < fb; fy++) {
        const py = botY + fy;
        let col = '#663819';
        if (fy === 0) col = '#c98d4a'; // Sunlit upper oak wale trim
        else if (fy === 1) col = '#a1622d';
        else if (fy === 2) col = '#3b1f0d'; // Shadow seam under rub-rail
        else if (fy === 6 || fy === 10) col = '#3d200e'; // Horizontal cedar strake plank seams
        else if (fy >= fb - 3) col = '#331b0c'; // Wet darkened waterline planks
        else if (fy < 6) col = '#7a4521';
        else col = '#5d3216';
        // Subtle stern shadow & sunlit bow side lighting
        if (x < 30 && fy > 2 && fy < fb - 2) col = '#4a2610';
        px(ctx, x, py, col, 1, 1);
      }

      // Vertical hull rib timber rivets along freeboard
      if (x > 24 && x < 142 && x % 14 === 0) {
        px(ctx, x, botY + 3, '#301809', 1, Math.max(4, fb - 6));
        px(ctx, x, botY + 1, '#e8be74', 1, 1);
      }

      // Outer thick oak gunwale rail (north & south)
      px(ctx, x, topY, '#995d2d', 1, 4);
      px(ctx, x, topY, '#c78a4b', 1, 1);
      px(ctx, x, topY + 3, '#472711', 1, 1);

      px(ctx, x, botY - 3, '#8c5327', 1, 3);
      px(ctx, x, botY - 3, '#c78a4b', 1, 1);

      // Recessed honey-oak planked ship deck inside gunwales
      const innerTop = topY + 4;
      const innerBot = botY - 4;
      if (innerBot > innerTop) {
        for (let py = innerTop; py <= innerBot; py++) {
          const isPlankSeam = (py - deckCy) % 4 === 0;
          const isRaisedQuarterdeck = x <= 46;
          const isRaisedForecastle = x >= 122;
          let deckCol = isRaisedQuarterdeck ? '#c99055' : isRaisedForecastle ? '#c2884d' : '#b87e45';
          if (!isPlankSeam && ((py - deckCy + 40) % 8) < 4) {
            deckCol = isRaisedQuarterdeck ? '#d49d62' : isRaisedForecastle ? '#cc9459' : '#c48b51';
          }
          if (isPlankSeam) deckCol = '#7d4d25';
          // Subtle inner wall shadow beneath north gunwale
          if (py <= innerTop + 1) deckCol = '#6e421d';
          px(ctx, x, py, deckCol, 1, 1);
        }
        // Staggered vertical deck plank butt joints & wooden pegs
        if (x > 22 && x < 148 && x % 13 === 0) {
          for (let py = innerTop + 2; py < innerBot; py += 8) {
            px(ctx, x, py, '#754620', 1, 4);
          }
        }
      }
    }

    // Crisp dark vertical borders at squared stern transom & pointed bow stempost
    px(ctx, 16, deckCy - 17, O, 2, 54);
    px(ctx, 156, deckCy - 3, O, 3, 18);

    // 3. Three Recessed Brass Hull Portholes along the south freeboard wall!
    for (const portX of [56, 86, 114]) {
      const portY = deckCy + halfBeam(portX) + 7;
      px(ctx, portX - 3, portY - 3, O, 7, 7);
      px(ctx, portX - 2, portY - 2, '#c89128', 5, 5);
      px(ctx, portX - 1, portY - 1, '#13263d', 3, 3);
      px(ctx, portX - 1, portY - 1, '#60a5fa', 1, 1);
      px(ctx, portX - 2, portY - 2, '#fde047', 2, 1);
    }

    // 4. Raised Aft Captain's Quarterdeck (x=18..48): timber rail, steps, helm wheel, brass lantern & red-gold ensign
    // Quarterdeck step bulkhead & twin companionway stairs
    px(ctx, 46, deckCy - 19, O, 3, 38);
    px(ctx, 47, deckCy - 18, '#6e401d', 2, 36);
    for (const stairY of [deckCy - 12, deckCy + 6]) {
      px(ctx, 48, stairY, O, 7, 8);
      px(ctx, 49, stairY + 1, '#a66c38', 5, 6);
      px(ctx, 51, stairY + 1, '#5e3618', 1, 6);
      px(ctx, 53, stairY + 1, '#5e3618', 1, 6);
    }
    // Carved aft balustrade & corner posts
    for (const ry of [deckCy - 15, deckCy - 5, deckCy + 5, deckCy + 14]) {
      px(ctx, 18, ry, O, 4, 4);
      px(ctx, 19, ry + 1, '#d99e38', 2, 2);
    }
    // Spoked Wooden Ship's Helm Wheel & Compass Binnacle (x=32, y=44)
    px(ctx, 30, deckCy - 7, O, 6, 14);
    px(ctx, 31, deckCy - 6, '#5c3417', 4, 12);
    px(ctx, 32, deckCy - 5, '#b87639', 2, 10);
    px(ctx, 32, deckCy - 1, '#fde047', 2, 2); // Brass hub
    px(ctx, 37, deckCy - 4, O, 5, 8);
    px(ctx, 38, deckCy - 3, '#6e401d', 3, 6);
    px(ctx, 39, deckCy - 1, '#38bdf8', 1, 2); // Glowing compass dial
    // Warm Glowing Brass Stern Cabin Lantern hanging off stern rail (left rear)
    px(ctx, 10, deckCy - 12, O, 8, 9);
    px(ctx, 11, deckCy - 11, '#854d1b', 6, 2);
    px(ctx, 11, deckCy - 9, '#f59e0b', 6, 4);
    px(ctx, 12, deckCy - 8, '#fef9c3', 4, 2);
    px(ctx, 11, deckCy - 5, '#5c3417', 6, 1);
    // Stern mini crimson-and-gold ensign flag
    px(ctx, 14, deckCy + 4, O, 3, 12);
    px(ctx, 4, deckCy + 6, O, 11, 7);
    px(ctx, 5, deckCy + 7, '#b91c1c', 9, 5);
    px(ctx, 5, deckCy + 8, '#ef4444', 8, 2);
    px(ctx, 7, deckCy + 9, '#fde047', 4, 1);

    // 5. Midship Deck Details: Iron-Banded Mast Socket at (86, 44), Cargo Hatch, Trade Crates & Coiled Rope!
    // Heavy timber mast partners & iron-bolted mast collar right at (86, 44) — exact lock point for buildBoatSail()!
    px(ctx, 78, deckCy - 7, O, 16, 14);
    px(ctx, 79, deckCy - 6, '#6e401d', 14, 12);
    px(ctx, 80, deckCy - 5, '#8f592c', 12, 10);
    px(ctx, 81, deckCy - 4, O, 10, 8);
    px(ctx, 82, deckCy - 3, '#475569', 8, 6); // Iron mast collar ring
    px(ctx, 83, deckCy - 2, '#1f1209', 6, 4); // Socket opening

    // Slatted Cargo Hold Grate Hatch (x=98..116, y=38..50)
    px(ctx, 98, deckCy - 7, O, 18, 14);
    px(ctx, 99, deckCy - 6, '#7a4923', 16, 12);
    px(ctx, 101, deckCy - 4, '#24140a', 12, 8);
    for (let hx = 103; hx <= 111; hx += 3) {
      px(ctx, hx, deckCy - 4, '#8c562b', 1, 8);
    }
    px(ctx, 101, deckCy - 1, '#8c562b', 12, 1);

    // Strapped Trade Crates & Sea Barrel on North Midship Deck
    px(ctx, 54, deckCy - 16, O, 11, 10);
    px(ctx, 55, deckCy - 15, '#9c6332', 9, 8);
    px(ctx, 55, deckCy - 15, '#c78c52', 9, 2);
    px(ctx, 59, deckCy - 15, '#593316', 1, 8);
    px(ctx, 66, deckCy - 15, O, 9, 9);
    px(ctx, 67, deckCy - 14, '#7d4922', 7, 7);
    px(ctx, 67, deckCy - 12, '#475569', 7, 1);
    px(ctx, 67, deckCy - 9, '#475569', 7, 1);

    // Coiled Golden Hemp Rope on Fore-Starboard Deck
    fillPixelEllipse(ctx, 115, deckCy + 11, 5, 4, O);
    fillPixelEllipse(ctx, 115, deckCy + 11, 4, 3, '#d9a441');
    fillPixelEllipse(ctx, 115, deckCy + 11, 2, 1, '#8f5b22');

    // 6. Raised Forecastle, Hanging Iron Anchor & Angled Gilded Bowsprit Prow (x=122..188)!
    px(ctx, 122, deckCy - 16, O, 2, 32);
    // Capstan windlass on foredeck
    px(ctx, 128, deckCy - 4, O, 8, 8);
    px(ctx, 129, deckCy - 3, '#8c562b', 6, 6);
    px(ctx, 130, deckCy - 2, '#d49a5a', 4, 2);
    // Heavy iron anchor hanging over the south bow cathead
    px(ctx, 134, deckCy + 15, O, 4, 12);
    px(ctx, 135, deckCy + 16, '#64748b', 2, 10);
    px(ctx, 132, deckCy + 23, O, 8, 4);
    px(ctx, 133, deckCy + 24, '#94a3b8', 6, 2);
    px(ctx, 134, deckCy + 14, '#cbd5e1', 4, 2);
    // Sturdy Angled Oak Bowsprit Timber + Golden Valenhold Star Figurehead extending east over water
    drawPixelLine(ctx, 145, deckCy, 185, deckCy - 6, O, 7);
    drawPixelLine(ctx, 146, deckCy + 1, 184, deckCy - 5, '#784421', 5);
    drawPixelLine(ctx, 147, deckCy + 1, 184, deckCy - 5, '#b8763e', 2);
    // Iron bowsprit collars
    px(ctx, 158, deckCy - 2, '#475569', 2, 6);
    px(ctx, 171, deckCy - 4, '#475569', 2, 6);
    // Golden figurehead prow crest
    px(ctx, 182, deckCy - 8, O, 7, 7);
    px(ctx, 183, deckCy - 7, '#f59e0b', 5, 5);
    px(ctx, 184, deckCy - 6, '#fef08a', 3, 3);

    // 7. South Dockside Waist Boarding Cutout + Slatted Oak Boarding Gangplank bridging across water onto the pier!
    // Cut open the south gunwale rim at x=68..90 so the gangplank connects cleanly onto the deck!
    px(ctx, 68, deckCy + 20, '#b87e45', 22, 4);
    px(ctx, 68, deckCy + 21, '#7d4d25', 22, 1);

    // Dark plank shadow cast onto the harbor water beneath the gangplank
    px(ctx, 70, 84, 'rgba(7, 22, 38, 0.38)', 22, 24);

    // Wide Slatted Timber Boarding Gangplank (x=66..92, y=64..116)
    px(ctx, 66, 64, O, 26, 52);
    px(ctx, 68, 65, '#8c562b', 22, 50);
    // Left & right raised oak edge stringers
    px(ctx, 68, 65, '#b8783e', 3, 50);
    px(ctx, 87, 65, '#6b3e1c', 3, 50);
    // Individual horizontal cross-slats with sunlit bevels
    for (let gy = 68; gy <= 111; gy += 5) {
      px(ctx, 71, gy, '#4f2c13', 16, 1);
      px(ctx, 71, gy + 1, '#c78c52', 16, 2);
      px(ctx, 71, gy + 3, '#a66b38', 16, 2);
    }
    // 4 Vertical Stanchion Posts & Twin Hemp Hand-Ropes flanking the gangplank
    for (const sx of [66, 90]) {
      drawPixelLine(ctx, sx, 64, sx, 111, '#d9bc86', 2);
      for (const sy of [64, 86, 108]) {
        px(ctx, sx - 1, sy - 3, O, 4, 7);
        px(ctx, sx, sy - 2, '#7d4922', 2, 5);
        px(ctx, sx, sy - 2, '#eab308', 2, 1);
      }
    }

    // 8. Twin Heavy Timber Pier Mooring Bollards + Taut Braided Hemp Mooring Lines tying Bow & Stern to the Pier!
    // Left (Aft) Mooring Line: ship aft cleat (36, 67) -> pier bollard (28, 108)
    drawPixelLine(ctx, 36, 68, 28, 109, O, 4);
    drawPixelLine(ctx, 36, 68, 28, 108, '#d4b078', 2);
    drawPixelLine(ctx, 37, 69, 29, 109, '#9c7844', 1);
    // Right (Fore) Mooring Line: ship fore cleat (124, 65) -> pier bollard (134, 108)
    drawPixelLine(ctx, 124, 66, 134, 109, O, 4);
    drawPixelLine(ctx, 124, 66, 134, 108, '#d4b078', 2);
    drawPixelLine(ctx, 125, 67, 135, 109, '#9c7844', 1);

    // Brass shipboard mooring cleats
    for (const [cx, cy] of [
      [34, 64],
      [122, 62]
    ] as const) {
      px(ctx, cx, cy, O, 6, 4);
      px(ctx, cx + 1, cy + 1, '#fde047', 4, 2);
    }

    // Heavy Timber Pier Mooring Bollards wrapped in coiled hemp rope (planted right on the pier edge!)
    for (const [bx, by] of [
      [23, 104],
      [129, 104]
    ] as const) {
      px(ctx, bx - 1, by + 9, 'rgba(15, 10, 6, 0.45)', 12, 4);
      px(ctx, bx, by, O, 10, 12);
      px(ctx, bx + 1, by + 1, '#5c3518', 8, 10);
      px(ctx, bx + 2, by + 1, '#8c562b', 4, 9);
      // Rounded iron cap atop bollard
      px(ctx, bx + 1, by, '#a16b3b', 8, 2);
      // Coiled rope wraps around bollard waist
      px(ctx, bx, by + 5, O, 10, 5);
      px(ctx, bx + 1, by + 6, '#d9b578', 8, 3);
      px(ctx, bx + 1, by + 7, '#a88248', 8, 1);
    }
  });
}

/**
 * Grounded foreground caravel mast, crow's nest, ratline shrouds, stays & billowing Valenhold-crested mainsail (192x136).
 * Pixel (86, 128) aligns EXACTLY with the iron-banded mast collar at (86, 44) on buildBoatHull() — zero floating gap!
 */
function buildBoatSail(): HTMLCanvasElement {
  return makeCanvas(192, 136, (ctx) => {
    const O = '#1c140f';
    const mastX = 86;

    // 1. Anchored Fore-Stay (masthead -> bowsprit tip), Back-Stay (masthead -> stern rail) & Ratline Shrouds (mast -> gunwales!)
    drawPixelLine(ctx, mastX + 1, 18, 178, 122, 'rgba(42, 28, 16, 0.72)', 2);
    drawPixelLine(ctx, mastX + 1, 18, 178, 121, 'rgba(220, 198, 158, 0.78)', 1);
    drawPixelLine(ctx, mastX - 1, 20, 24, 114, 'rgba(42, 28, 16, 0.72)', 2);
    drawPixelLine(ctx, mastX - 1, 20, 24, 113, 'rgba(220, 198, 158, 0.78)', 1);

    // Port & Starboard Ratline Shroud Ladders descending from crow's nest right onto the deck gunwales!
    drawPixelLine(ctx, mastX - 5, 32, 54, 124, '#3b2414', 2);
    drawPixelLine(ctx, mastX - 2, 32, 66, 124, '#5e3c22', 1);
    drawPixelLine(ctx, mastX + 5, 32, 118, 124, '#3b2414', 2);
    drawPixelLine(ctx, mastX + 2, 32, 106, 124, '#5e3c22', 1);
    for (let rung = 0; rung < 9; rung++) {
      const t = (rung + 1) / 10;
      const ry = Math.round(34 + t * 86);
      const lx1 = Math.round(mastX - 5 + (54 - (mastX - 5)) * t);
      const lx2 = Math.round(mastX - 2 + (66 - (mastX - 2)) * t);
      px(ctx, lx1, ry, '#8f6942', Math.max(2, lx2 - lx1 + 1), 1);
      const rx1 = Math.round(mastX + 2 + (106 - (mastX + 2)) * t);
      const rx2 = Math.round(mastX + 5 + (118 - (mastX + 5)) * t);
      px(ctx, rx1, ry, '#8f6942', Math.max(2, rx2 - rx1 + 1), 1);
    }

    // 2. Sturdy Central Weathered Pine Mast seated FIRMLY down into pixel (86, 128)!
    px(ctx, mastX - 4, 10, O, 9, 120);
    px(ctx, mastX - 3, 11, '#6e401d', 7, 118);
    px(ctx, mastX - 2, 11, '#9c6234', 3, 117);
    px(ctx, mastX + 2, 11, '#4a2811', 2, 117);
    // Iron mast bands & belaying collar near deck
    for (const bandY of [40, 96, 114, 123]) {
      px(ctx, mastX - 4, bandY, '#1f2937', 9, 3);
      px(ctx, mastX - 3, bandY + 1, '#64748b', 7, 1);
    }

    // 3. Wooden Upper Yardarm Spar (y=34) & Lookout Crow's Nest Basket (y=24..32)
    px(ctx, 42, 34, O, 88, 6);
    px(ctx, 43, 35, '#784421', 86, 4);
    px(ctx, 43, 35, '#b8763e', 86, 1);
    // Yardarm iron end-caps
    px(ctx, 42, 34, '#475569', 3, 6);
    px(ctx, 127, 34, '#475569', 3, 6);

    // Crow's Nest Basket
    px(ctx, mastX - 10, 24, O, 21, 9);
    px(ctx, mastX - 9, 25, '#8c562b', 19, 7);
    px(ctx, mastX - 9, 25, '#c78c52', 19, 2);
    px(ctx, mastX - 8, 29, '#593316', 17, 2);
    for (let cx = mastX - 6; cx <= mastX + 6; cx += 4) {
      px(ctx, cx, 26, '#4a2811', 1, 5);
    }

    // 4. Billowing Stitched Cream & Royal-Blue Valenhold Mainsail (y=39..96, softly puffing east)
    const sailRows = 56;
    for (let row = 0; row < sailRows; row++) {
      const t = row / (sailRows - 1);
      const belly = Math.sin(t * Math.PI) * 14;
      const y = 39 + row;
      const left = Math.round(46 + belly * 0.35);
      const right = Math.round(124 + belly);
      const w = right - left;

      // Crisp dark outline around sail cloth
      px(ctx, left - 2, y, O, w + 4, 1);
      // Royal blue maritime stripes near top & bottom borders (matching Dawnrunner & Valenhold heraldry!)
      const isBlueBand = (row >= 5 && row <= 9) || (row >= 46 && row <= 50);
      const baseCol = isBlueBand ? '#1e4b85' : '#efe3c6';
      const shadeCol = isBlueBand ? '#15345e' : '#c9b68e';
      const hiCol = isBlueBand ? '#2f6bb5' : '#fffaf0';
      px(ctx, left, y, baseCol, w, 1);
      px(ctx, left, y, shadeCol, Math.max(5, Math.round(w * 0.2)), 1);
      px(ctx, left + Math.round(w * 0.44), y, hiCol, Math.max(8, Math.round(w * 0.3)), 1);

      // Subtle horizontal canvas seam stitches
      if (row === 19 || row === 37) {
        px(ctx, left + 1, y, '#bda982', w - 2, 1);
      }
    }

    // Lower wooden boom holding the sail foot + clew sheet ropes tied down toward midship deck!
    px(ctx, 45, 95, O, 82, 5);
    px(ctx, 46, 96, '#784421', 80, 3);
    px(ctx, 46, 96, '#a66836', 80, 1);
    drawPixelLine(ctx, 49, 99, 64, 121, '#c9ad78', 1);
    drawPixelLine(ctx, 123, 99, 108, 121, '#c9ad78', 1);

    // 5. Crisp Royal Blue & Golden Valenhold Sun-Star Crest painted on the center of the mainsail!
    const ex = 94;
    const ey = 66;
    fillPixelEllipse(ctx, ex, ey, 12, 12, O);
    fillPixelEllipse(ctx, ex, ey, 10, 10, '#1e3a8a');
    fillPixelEllipse(ctx, ex, ey, 8, 8, '#2563eb');
    px(ctx, ex - 2, ey - 7, '#fde047', 4, 14);
    px(ctx, ex - 7, ey - 2, '#fde047', 14, 4);
    px(ctx, ex - 4, ey - 4, '#f59e0b', 8, 8);
    px(ctx, ex - 2, ey - 2, '#fef9c3', 4, 4);

    // 6. Fluttering Crimson-and-Gold Valenhold Masthead Pennant atop the mast!
    px(ctx, mastX - 2, 6, O, 5, 5);
    px(ctx, mastX - 1, 7, '#fde047', 3, 3);
    px(ctx, mastX + 3, 7, O, 28, 9);
    px(ctx, mastX + 4, 8, '#b91c1c', 25, 7);
    px(ctx, mastX + 4, 9, '#ef4444', 22, 3);
    px(ctx, mastX + 8, 10, '#fde047', 12, 2);
    // Swallow-tail pennant tip notch
    ctx.clearRect(mastX + 27, 10, 4, 3);
  });
}

function buildRowboat(): HTMLCanvasElement {
  // Crisp native 48x24 pixel-art clinker wooden lake skiff (tapered bow, cedar thwarts, coiled bow rope & resting oar)
  return applyPixelOutline(
    makeCanvas(48, 24, (ctx) => {
      // Tapered clinker-plank hull silhouette (bow on left x=2, squared transom stern on right x=45)
      const hullRows: Array<[number, number, number]> = [
        [6, 12, 43],
        [7, 9, 44],
        [8, 6, 44],
        [9, 4, 44],
        [10, 3, 45],
        [11, 3, 45],
        [12, 4, 44],
        [13, 5, 44],
        [14, 7, 43],
        [15, 9, 42],
        [16, 12, 41],
        [17, 15, 39],
        [18, 19, 36]
      ];
      for (const [y, x0, x1] of hullRows) {
        const w = x1 - x0;
        const tone = y <= 8 ? '#a86c3b' : y <= 13 ? '#875026' : y <= 16 ? '#6b3d1c' : '#522c12';
        px(ctx, x0, y, tone, w, 1);
      }

      // Clinker plank overlap seams & sunlit cedar strake highlights on the outer lower hull
      px(ctx, 8, 13, '#573116', 35, 1);
      px(ctx, 11, 15, '#47260f', 30, 1);
      px(ctx, 7, 12, '#9e6233', 36, 1);
      px(ctx, 10, 14, '#7d4a22', 31, 1);

      // Deep recessed inner boat floor & curved dark oak hull ribs
      const innerRows: Array<[number, number, number]> = [
        [8, 11, 42],
        [9, 8, 42],
        [10, 7, 42],
        [11, 8, 42],
        [12, 11, 41]
      ];
      for (const [y, x0, x1] of innerRows) {
        px(ctx, x0, y, y <= 9 ? '#382111' : '#4a2b16', x1 - x0, 1);
      }
      for (const rx of [14, 21, 28, 35]) {
        px(ctx, rx, 8, '#2b180b', 1, 5);
      }

      // Sunlit upper gunwale rim along top & bottom edges of cockpit
      px(ctx, 11, 7, '#c4864f', 32, 1);
      px(ctx, 7, 8, '#b57843', 5, 1);
      px(ctx, 10, 12, '#b57843', 32, 1);
      // Squared oak transom stern cap & iron oarlock pins
      px(ctx, 42, 7, '#6e401e', 2, 7);
      px(ctx, 43, 8, '#9e6233', 1, 5);
      px(ctx, 24, 7, '#94a3b8', 2, 1);
      px(ctx, 24, 12, '#94a3b8', 2, 1);

      // Two warm cedar cross-thwart benches
      px(ctx, 17, 8, '#a67140', 4, 5);
      px(ctx, 18, 8, '#d49d66', 2, 4);
      px(ctx, 31, 8, '#a67140', 4, 5);
      px(ctx, 32, 8, '#d49d66', 2, 4);

      // Coiled hemp mooring rope nestled at the bow deck
      px(ctx, 6, 9, '#a68c5e', 4, 3);
      px(ctx, 7, 9, '#deca9e', 2, 2);
      px(ctx, 5, 10, '#c7b082', 2, 1);

      // Resting wooden oar laid neatly across the thwarts (handle near stern, paddle blade near bow)
      px(ctx, 14, 10, '#e3c08d', 23, 1);
      px(ctx, 14, 11, '#b88c56', 22, 1);
      px(ctx, 10, 9, '#d1a46b', 5, 3);
      px(ctx, 11, 10, '#ebd0a4', 3, 1);
    }),
    '#1c140f'
  );
}

/**
 * Builds 4 genuinely distinct, angular 16-bit boulder formations for a given biome palette:
 * - Meadow (`coastal = false`): cool-warm weathered granite with subtle mossy shoulder pockets
 * - Coastal (`coastal = true`): warm sun-bleached seaside limestone with zero meadow grass on beach sand
 */
function buildBiomeRockVariants(coastal: boolean): HTMLCanvasElement[] {
  const O = '#1c140f';
  const pal = coastal
    ? {
        hi: '#e0d6c0',
        lit: '#c2b59b',
        mid: '#998d76',
        shade: '#736855',
        deep: '#4f4638'
      }
    : {
        hi: '#bdb6a8',
        lit: '#948d80',
        mid: '#706a60',
        shade: '#4f4a42',
        deep: '#36322c'
      };

  const paintMoss = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => {
    if (coastal) {
      // Subtle sun-bleached shell/mineral strata fleck on coastal limestone instead of meadow moss!
      px(ctx, x, y, pal.hi, Math.max(2, w - 1), 1);
      return;
    }
    px(ctx, x, y, '#345e20', w, h);
    px(ctx, x + 1, y, '#538a32', Math.max(1, w - 2), Math.max(1, h - 1));
    px(ctx, x + 1, y, '#73ad42', Math.max(1, w - 3), 1);
  };

  // Variant 0: Angular layered crag boulder + nested companion stone on right
  const v0 = applyPixelOutline(
    makeCanvas(32, 32, (ctx) => {
      // Main craggy granite body
      px(ctx, 5, 22, pal.deep, 19, 6);
      px(ctx, 5, 19, pal.shade, 19, 7);
      px(ctx, 6, 15, pal.mid, 16, 8);
      px(ctx, 8, 12, pal.lit, 11, 6);
      px(ctx, 9, 12, pal.hi, 6, 2);
      px(ctx, 6, 16, pal.lit, 6, 4);
      // Angular fracture shelf
      px(ctx, 13, 17, pal.deep, 3, 1);
      px(ctx, 15, 18, pal.deep, 1, 5);
      px(ctx, 9, 23, pal.deep, 5, 1);
      paintMoss(ctx, 15, 13, 6, 3);
      // Nested lower companion stone on bottom-right
      px(ctx, 21, 23, pal.shade, 7, 5);
      px(ctx, 22, 22, pal.mid, 5, 4);
      px(ctx, 22, 22, pal.lit, 3, 2);
      px(ctx, 21, 26, pal.deep, 7, 2);
    }),
    O
  );

  // Variant 1: Low wide stepped limestone outcrop slab
  const v1 = applyPixelOutline(
    makeCanvas(32, 32, (ctx) => {
      // Broad flat lower geological terrace
      px(ctx, 4, 21, pal.shade, 24, 7);
      px(ctx, 4, 25, pal.deep, 24, 3);
      px(ctx, 5, 19, pal.mid, 22, 5);
      px(ctx, 5, 19, pal.lit, 11, 2);
      // Raised upper-left stepped ledge
      px(ctx, 8, 15, pal.mid, 14, 5);
      px(ctx, 9, 14, pal.lit, 10, 3);
      px(ctx, 10, 14, pal.hi, 6, 1);
      // Horizontal sedimentary cleavage line
      px(ctx, 8, 20, pal.deep, 14, 1);
      px(ctx, 20, 21, pal.deep, 1, 4);
      paintMoss(ctx, 17, 16, 5, 3);
    }),
    O
  );

  // Variant 2: Tall leaning peaked boulder + tucked cobble
  const v2 = applyPixelOutline(
    makeCanvas(32, 32, (ctx) => {
      // Leaning angular stone spire
      px(ctx, 6, 22, pal.deep, 16, 6);
      px(ctx, 6, 17, pal.shade, 16, 8);
      px(ctx, 7, 13, pal.mid, 13, 9);
      px(ctx, 9, 10, pal.lit, 8, 5);
      px(ctx, 10, 10, pal.hi, 4, 2);
      px(ctx, 7, 15, pal.lit, 5, 6);
      // Diagonal shadow fracture
      px(ctx, 14, 14, pal.deep, 2, 1);
      px(ctx, 15, 15, pal.deep, 1, 6);
      px(ctx, 16, 20, pal.deep, 3, 1);
      paintMoss(ctx, 14, 11, 5, 3);
      // Small weathered side cobble hugging the shaded base
      px(ctx, 20, 23, pal.shade, 7, 5);
      px(ctx, 21, 22, pal.mid, 5, 3);
      px(ctx, 21, 22, pal.hi, 2, 1);
      px(ctx, 20, 26, pal.deep, 7, 2);
    }),
    O
  );

  // Variant 3: Twin nested weathered beach/meadow boulders with organic stepped crowns
  const v3 = applyPixelOutline(
    makeCanvas(32, 32, (ctx) => {
      // Left broad domed crag stone (stepped natural peak, never flat-sided)
      px(ctx, 4, 24, pal.deep, 15, 4);
      px(ctx, 5, 20, pal.shade, 14, 7);
      px(ctx, 6, 17, pal.mid, 11, 8);
      px(ctx, 8, 14, pal.lit, 7, 5);
      px(ctx, 9, 13, pal.hi, 4, 2);
      px(ctx, 6, 18, pal.lit, 4, 3);
      // Right nested smaller angled boulder overlapping cleanly
      px(ctx, 16, 24, pal.deep, 12, 4);
      px(ctx, 17, 21, pal.shade, 11, 6);
      px(ctx, 18, 18, pal.mid, 8, 7);
      px(ctx, 20, 17, pal.lit, 4, 3);
      px(ctx, 21, 17, pal.hi, 2, 1);
      // Natural angled shadow crease between the two stones
      px(ctx, 16, 20, pal.deep, 1, 7);
      px(ctx, 17, 23, pal.deep, 2, 1);
      paintMoss(ctx, 11, 16, 5, 2);
    }),
    O
  );

  // Variant 4: Scattered low weathered cobble & pebble cluster (breaks up large single-boulder rhythm!)
  const v4 = applyPixelOutline(
    makeCanvas(32, 32, (ctx) => {
      // Rear-left flat stepping stone
      px(ctx, 5, 20, pal.shade, 11, 6);
      px(ctx, 6, 19, pal.mid, 9, 4);
      px(ctx, 7, 19, pal.lit, 5, 2);
      px(ctx, 5, 24, pal.deep, 11, 2);
      // Center-right chunky cobble stone
      px(ctx, 15, 21, pal.shade, 12, 7);
      px(ctx, 16, 18, pal.mid, 10, 7);
      px(ctx, 17, 18, pal.lit, 6, 3);
      px(ctx, 18, 18, pal.hi, 3, 1);
      px(ctx, 15, 26, pal.deep, 12, 2);
      paintMoss(ctx, 20, 19, 4, 2);
      // Small front-left nestled pebble
      px(ctx, 8, 25, pal.mid, 6, 3);
      px(ctx, 9, 25, pal.hi, 3, 1);
      px(ctx, 8, 27, pal.deep, 6, 1);
    }),
    O
  );

  // Variant 5: Asymmetric jagged crag boulder with sloping right shoulder & foreground stone
  const v5 = applyPixelOutline(
    makeCanvas(32, 32, (ctx) => {
      // Broad uneven lower rock base hugging the ground
      px(ctx, 4, 22, pal.deep, 23, 6);
      px(ctx, 4, 19, pal.shade, 22, 7);
      // Tall left-of-center asymmetric jagged peak
      px(ctx, 6, 15, pal.mid, 14, 9);
      px(ctx, 8, 12, pal.lit, 9, 6);
      px(ctx, 10, 10, pal.lit, 5, 3);
      px(ctx, 11, 10, pal.hi, 3, 2);
      px(ctx, 7, 15, pal.lit, 5, 4);
      // Diagonal fracture plane cutting down-right into the lower shelf
      px(ctx, 15, 14, pal.shade, 4, 9);
      px(ctx, 14, 16, pal.deep, 2, 1);
      px(ctx, 16, 17, pal.deep, 1, 5);
      px(ctx, 17, 21, pal.deep, 4, 1);
      // Sloping low weathered stone ledge trailing off to the right
      px(ctx, 19, 20, pal.mid, 7, 6);
      px(ctx, 20, 20, pal.lit, 4, 2);
      px(ctx, 25, 23, pal.shade, 4, 5);
      px(ctx, 25, 26, pal.deep, 4, 2);
      // Tiny nestled pebble tucked in front-left
      px(ctx, 7, 25, pal.mid, 5, 3);
      px(ctx, 8, 25, pal.hi, 2, 1);
      px(ctx, 7, 27, pal.deep, 5, 1);
      paintMoss(ctx, 13, 13, 5, 2);
    }),
    O
  );

  return [v0, v1, v2, v3, v4, v5];
}

export function buildSceneryAtlas(): SceneryAtlas {
  const props = buildProps();
  const propVariants = buildPropVariants(props);
  const lairEntrances = buildLairEntranceSprites();
  const meadowRocks = buildBiomeRockVariants(false);
  const coastalRocks = buildBiomeRockVariants(true);
  const boatHull = buildBoatHull();
  const boatSail = buildBoatSail();
  return {
    buildings: buildUniqueBuildings(),
    brazierFrames: buildBrazierFrames(),
    props,
    propVariants,
    lairEntrances,
    meadowRocks,
    coastalRocks,
    boatHull,
    boatSail,
    boatHullWest: mirrorCanvasX(boatHull),
    boatSailWest: mirrorCanvasX(boatSail),
    rowboat: buildRowboat()
  };
}
