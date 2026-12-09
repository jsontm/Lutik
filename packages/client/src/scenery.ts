import { applyPixelOutline, fillPixelEllipse, hash2d, makeCanvas, px } from './pixelArt';

export type BuildingKind =
  | 'cottage_forge'
  | 'cottage_thatch'
  | 'cottage_sanctuary'
  | 'cottage_shop'
  | 'cottage_bank'
  | 'cottage_salon';

export interface WorldBuildingPlacement {
  kind: BuildingKind;
  /** Leftmost tile X of the solid footprint */
  x: number;
  /** Topmost tile Y of the solid footprint */
  y: number;
  /** Width in tiles (3 for cottages, 5 for the Royal Bank) */
  w: number;
  /** Height in tiles of solid footprint (always 2) */
  h: number;
  hasChimneySmoke?: boolean;
}

export type PropKind =
  | 'brazier'
  | 'fence_h'
  | 'fence_post'
  | 'stump'
  | 'rock'
  | 'fern'
  | 'flowers_red'
  | 'flowers_gold'
  | 'flowers_blue'
  // Cozy Interior Furniture Props
  | 'vault_door'
  | 'bank_counter'
  | 'coin_chest'
  | 'bookshelf'
  | 'weapon_rack'
  | 'supply_crates'
  | 'vanity_mirror'
  | 'herb_shelf'
  | 'banquet_table';

export interface WorldPropPlacement {
  kind: PropKind;
  x: number;
  y: number;
  /** If true, renders on ground layer beneath characters; if false, Y-sorts with entities */
  groundLayer?: boolean;
}

export interface SceneryAtlas {
  buildings: Map<BuildingKind, HTMLCanvasElement>;
  brazierFrames: HTMLCanvasElement[];
  props: Map<PropKind, HTMLCanvasElement>;
}

/**
 * Hand-placed Grand Valenhold Haven (44x32) buildings matching their solid 'wall' footprints in maps.ts.
 * Every building has an enterable doorway portal right beneath its arched door!
 */
export const VALENHOLD_BUILDINGS: WorldBuildingPlacement[] = [
  { kind: 'cottage_bank', x: 7, y: 10, w: 5, h: 2 },
  { kind: 'cottage_forge', x: 13, y: 4, w: 3, h: 2, hasChimneySmoke: true },
  { kind: 'cottage_thatch', x: 20, y: 3, w: 3, h: 2 },
  { kind: 'cottage_sanctuary', x: 28, y: 4, w: 3, h: 2 },
  { kind: 'cottage_shop', x: 27, y: 19, w: 3, h: 2 },
  { kind: 'cottage_salon', x: 13, y: 21, w: 3, h: 2 }
];

/**
 * Spacious village props framing Grand Valenhold Haven's 6 buildings, Fountain Plaza,
 * Royal Bank Square, Lakeside Park, Sparring Yard, and Hall of Arms.
 */
export const VALENHOLD_PROPS: WorldPropPlacement[] = [
  // Torch braziers lighting the central Fountain Plaza corners
  { kind: 'brazier', x: 19.0, y: 13.0 },
  { kind: 'brazier', x: 24.0, y: 13.0 },
  { kind: 'brazier', x: 19.0, y: 18.0 },
  { kind: 'brazier', x: 24.0, y: 18.0 },
  // Royal Bank grand marble plaza torches
  { kind: 'brazier', x: 6.1, y: 12.1 },
  { kind: 'brazier', x: 11.9, y: 12.1 },
  // Orin's Forge, Adventurers' Hall & Sanctuary torches
  { kind: 'brazier', x: 12.2, y: 5.7 },
  { kind: 'brazier', x: 15.9, y: 5.7 },
  { kind: 'brazier', x: 19.2, y: 4.8 },
  { kind: 'brazier', x: 23.8, y: 4.8 },
  { kind: 'brazier', x: 27.2, y: 5.7 },
  { kind: 'brazier', x: 30.9, y: 5.7 },
  // Bram's Provisioner Shop, Mira's Boutique, Grand Exchange & Hall of Arms torches
  { kind: 'brazier', x: 26.2, y: 20.8 },
  { kind: 'brazier', x: 30.8, y: 20.8 },
  { kind: 'brazier', x: 12.2, y: 22.8 },
  { kind: 'brazier', x: 16.0, y: 22.8 },
  { kind: 'brazier', x: 22.1, y: 24.2 },
  { kind: 'brazier', x: 26.0, y: 24.2 },
  { kind: 'brazier', x: 34.1, y: 19.1 },
  { kind: 'brazier', x: 41.0, y: 19.1 },
  { kind: 'brazier', x: 36.1, y: 8.1 },

  // Rustic wooden fences framing parks, sparring ring, and gardens
  { kind: 'fence_h', x: 6.0, y: 8.4 },
  { kind: 'fence_h', x: 7.0, y: 8.4 },
  { kind: 'fence_h', x: 12.0, y: 17.0 },
  { kind: 'fence_h', x: 17.0, y: 17.0 },
  { kind: 'fence_h', x: 3.0, y: 23.0 },
  { kind: 'fence_h', x: 4.0, y: 23.0 },
  { kind: 'fence_h', x: 32.0, y: 13.6 },
  { kind: 'fence_h', x: 33.0, y: 13.6 },
  { kind: 'fence_h', x: 37.0, y: 13.6 },
  { kind: 'fence_h', x: 38.0, y: 13.6 },

  // Ancient tree stumps & mossy garden boulders
  { kind: 'stump', x: 3.1, y: 7.4 },
  { kind: 'stump', x: 18.2, y: 9.2 },
  { kind: 'stump', x: 32.4, y: 25.4 },
  { kind: 'stump', x: 10.6, y: 22.4 },
  { kind: 'rock', x: 6.1, y: 4.2 },
  { kind: 'rock', x: 9.2, y: 6.3 },
  { kind: 'rock', x: 3.1, y: 18.2 },
  { kind: 'rock', x: 39.2, y: 6.2 },
  { kind: 'rock', x: 25.8, y: 11.4 },

  // Lush wildflower beds & woodland ferns (ground layer)
  { kind: 'flowers_gold', x: 17.4, y: 13.6, groundLayer: true },
  { kind: 'flowers_red', x: 25.4, y: 13.6, groundLayer: true },
  { kind: 'flowers_blue', x: 17.4, y: 17.4, groundLayer: true },
  { kind: 'flowers_gold', x: 25.4, y: 17.4, groundLayer: true },
  { kind: 'flowers_blue', x: 6.2, y: 6.8, groundLayer: true },
  { kind: 'flowers_red', x: 8.6, y: 4.6, groundLayer: true },
  { kind: 'flowers_gold', x: 16.8, y: 4.8, groundLayer: true },
  { kind: 'flowers_red', x: 26.4, y: 5.0, groundLayer: true },
  { kind: 'flowers_blue', x: 31.8, y: 5.2, groundLayer: true },
  { kind: 'flowers_gold', x: 10.2, y: 26.8, groundLayer: true },
  { kind: 'flowers_red', x: 17.6, y: 26.4, groundLayer: true },
  { kind: 'flowers_blue', x: 27.6, y: 26.2, groundLayer: true },
  { kind: 'flowers_gold', x: 35.2, y: 28.1, groundLayer: true },
  { kind: 'fern', x: 3.2, y: 12.8, groundLayer: true },
  { kind: 'fern', x: 11.2, y: 4.4, groundLayer: true },
  { kind: 'fern', x: 25.2, y: 4.4, groundLayer: true },
  { kind: 'fern', x: 36.8, y: 5.4, groundLayer: true },
  { kind: 'fern', x: 10.2, y: 20.6, groundLayer: true },
  { kind: 'fern', x: 18.6, y: 28.4, groundLayer: true },
  { kind: 'fern', x: 33.4, y: 28.4, groundLayer: true }
];

/**
 * Hand-placed interior furniture & warm sconces for each enterable Valenhold building!
 */
export const INTERIOR_PROPS: Record<string, WorldPropPlacement[]> = {
  valenhold_bank: [
    // Massive gilded steel bank vault door centered on the north stone wall
    { kind: 'vault_door', x: 7.5, y: 0.9 },
    // Mahogany teller counters flanking Vaultkeeper Cedric's teller window
    { kind: 'bank_counter', x: 4.0, y: 5.0 },
    { kind: 'bank_counter', x: 5.0, y: 5.0 },
    { kind: 'bank_counter', x: 6.0, y: 5.0 },
    { kind: 'bank_counter', x: 9.0, y: 5.0 },
    { kind: 'bank_counter', x: 10.0, y: 5.0 },
    { kind: 'bank_counter', x: 11.0, y: 5.0 },
    // Gleaming treasure chests & ledgers behind the counter and along the hall
    { kind: 'coin_chest', x: 2.2, y: 2.2 },
    { kind: 'coin_chest', x: 3.4, y: 2.2 },
    { kind: 'coin_chest', x: 12.4, y: 2.2 },
    { kind: 'coin_chest', x: 13.6, y: 2.2 },
    { kind: 'bookshelf', x: 1.4, y: 7.0 },
    { kind: 'bookshelf', x: 13.6, y: 7.0 },
    // Warm flickering brass braziers lighting the bank foyer
    { kind: 'brazier', x: 5.0, y: 2.0 },
    { kind: 'brazier', x: 10.0, y: 2.0 },
    { kind: 'brazier', x: 5.2, y: 9.0 },
    { kind: 'brazier', x: 9.8, y: 9.0 }
  ],
  valenhold_forge: [
    { kind: 'brazier', x: 3.0, y: 2.0 },
    { kind: 'brazier', x: 10.0, y: 2.0 },
    { kind: 'weapon_rack', x: 2.0, y: 4.5 },
    { kind: 'weapon_rack', x: 11.0, y: 4.5 },
    { kind: 'supply_crates', x: 2.0, y: 7.5 },
    { kind: 'supply_crates', x: 11.0, y: 7.5 }
  ],
  valenhold_hall: [
    { kind: 'banquet_table', x: 4.0, y: 4.0 },
    { kind: 'banquet_table', x: 11.0, y: 4.0 },
    { kind: 'bookshelf', x: 2.0, y: 1.8 },
    { kind: 'bookshelf', x: 13.0, y: 1.8 },
    { kind: 'weapon_rack', x: 7.5, y: 1.5 },
    { kind: 'brazier', x: 5.0, y: 2.0 },
    { kind: 'brazier', x: 10.0, y: 2.0 },
    { kind: 'brazier', x: 5.0, y: 8.8 },
    { kind: 'brazier', x: 10.0, y: 8.8 }
  ],
  valenhold_sanctuary: [
    { kind: 'herb_shelf', x: 2.2, y: 2.0 },
    { kind: 'herb_shelf', x: 10.8, y: 2.0 },
    { kind: 'bookshelf', x: 2.0, y: 6.2 },
    { kind: 'bookshelf', x: 11.0, y: 6.2 },
    { kind: 'brazier', x: 4.5, y: 2.2 },
    { kind: 'brazier', x: 8.5, y: 2.2 }
  ],
  valenhold_shop: [
    { kind: 'supply_crates', x: 2.2, y: 2.2 },
    { kind: 'supply_crates', x: 3.4, y: 2.2 },
    { kind: 'herb_shelf', x: 6.5, y: 1.8 },
    { kind: 'coin_chest', x: 10.5, y: 2.2 },
    { kind: 'bank_counter', x: 4.5, y: 4.8 },
    { kind: 'bank_counter', x: 5.5, y: 4.8 },
    { kind: 'bank_counter', x: 7.5, y: 4.8 },
    { kind: 'bank_counter', x: 8.5, y: 4.8 },
    { kind: 'brazier', x: 2.2, y: 7.8 },
    { kind: 'brazier', x: 10.8, y: 7.8 }
  ],
  valenhold_salon: [
    { kind: 'vanity_mirror', x: 6.5, y: 1.8 },
    { kind: 'vanity_mirror', x: 3.2, y: 2.2 },
    { kind: 'vanity_mirror', x: 9.8, y: 2.2 },
    { kind: 'herb_shelf', x: 2.0, y: 6.2 },
    { kind: 'bookshelf', x: 11.0, y: 6.2 },
    { kind: 'brazier', x: 4.5, y: 8.0 },
    { kind: 'brazier', x: 8.5, y: 8.0 }
  ]
};

function drawArchedDoorAndPlaque(
  ctx: CanvasRenderingContext2D,
  doorX: number,
  doorY: number,
  signType: 'window' | 'sword' | 'cross' | 'potion'
): void {
  // Timber doorframe arch
  px(ctx, doorX - 2, doorY + 4, '#2b180d', 22, 19);
  px(ctx, doorX, doorY + 1, '#2b180d', 18, 22);
  px(ctx, doorX - 1, doorY + 4, '#59341b', 20, 18);
  px(ctx, doorX + 1, doorY + 2, '#59341b', 16, 20);
  // Recessed dark arched wooden door interior
  px(ctx, doorX + 1, doorY + 5, '#1d110a', 16, 17);
  px(ctx, doorX + 3, doorY + 3, '#1d110a', 12, 19);
  px(ctx, doorX + 2, doorY + 6, '#382113', 14, 16);
  px(ctx, doorX + 4, doorY + 4, '#382113', 10, 18);
  // Subtle wood planks & iron handle
  px(ctx, doorX + 6, doorY + 5, '#26150b', 1, 16);
  px(ctx, doorX + 11, doorY + 5, '#26150b', 1, 16);
  px(ctx, doorX + 13, doorY + 13, '#d9ad48', 2, 2);
  // Stone threshold step
  px(ctx, doorX - 2, doorY + 21, '#6e665e', 22, 2);
  px(ctx, doorX - 1, doorY + 21, '#8c8379', 20, 1);

  // Shop plaque / gable window directly above the arch
  if (signType === 'window') {
    // Round timber-mullioned attic window
    fillPixelEllipse(ctx, doorX + 9, doorY - 5, 7, 6, '#2b180d');
    fillPixelEllipse(ctx, doorX + 9, doorY - 5, 6, 5, '#6b4122');
    fillPixelEllipse(ctx, doorX + 9, doorY - 5, 4, 4, '#29221d');
    px(ctx, doorX + 7, doorY - 7, '#594c3d', 2, 2);
    px(ctx, doorX + 10, doorY - 7, '#4a3f33', 2, 2);
    px(ctx, doorX + 8, doorY - 9, '#6b4122', 2, 8);
    px(ctx, doorX + 5, doorY - 6, '#6b4122', 8, 2);
  } else {
    // Wooden sign plaque
    px(ctx, doorX + 3, doorY - 8, '#26150b', 12, 10);
    px(ctx, doorX + 4, doorY - 7, '#c7b08e', 10, 8);
    px(ctx, doorX + 4, doorY - 7, '#e3d2b6', 10, 1);
    if (signType === 'sword') {
      // Gleaming pixel sword emblem
      px(ctx, doorX + 8, doorY - 6, '#f2f7ff', 2, 4);
      px(ctx, doorX + 6, doorY - 3, '#e5b94c', 6, 1);
      px(ctx, doorX + 8, doorY - 2, '#59341b', 2, 2);
    } else if (signType === 'cross') {
      // Emerald healing emblem
      px(ctx, doorX + 8, doorY - 6, '#2f9952', 2, 6);
      px(ctx, doorX + 6, doorY - 4, '#2f9952', 6, 2);
      px(ctx, doorX + 8, doorY - 4, '#7bf09c', 2, 2);
    } else if (signType === 'potion') {
      // Bright ruby health potion emblem (just like the bottom-right shop!)
      px(ctx, doorX + 8, doorY - 6, '#87542c', 2, 1);
      px(ctx, doorX + 7, doorY - 5, '#e8f4fa', 4, 1);
      px(ctx, doorX + 6, doorY - 4, '#d9362e', 6, 4);
      px(ctx, doorX + 7, doorY - 3, '#ff7369', 2, 2);
    }
  }
}

function drawTimberWallFacade(ctx: CanvasRenderingContext2D, x0: number, y0: number, w: number, h: number): void {
  // Base warm cream wattle-and-daub plaster
  px(ctx, x0, y0, '#26160c', w, h);
  px(ctx, x0 + 2, y0 + 1, '#cfc0a5', w - 4, h - 2);
  // Soft eave shadow at top & ground shade at bottom
  px(ctx, x0 + 2, y0 + 1, '#9c8a70', w - 4, 4);
  px(ctx, x0 + 2, y0 + h - 4, '#ab987d', w - 4, 3);
  // Subtle plaster texture speckles
  for (let i = 0; i < 16; i++) {
    const sx = x0 + 4 + (hash2d(i, x0, 611) % (w - 8));
    const sy = y0 + 5 + (hash2d(i, y0, 653) % (h - 9));
    px(ctx, sx, sy, i % 2 === 0 ? '#bfb095' : '#dfd2ba', 2, 1);
  }
  // Sturdy oak vertical corner posts & mid beams
  const beamXs = [x0 + 1, x0 + 20, x0 + w - 24, x0 + w - 5];
  for (const bx of beamXs) {
    px(ctx, bx, y0, '#301b0e', 5, h);
    px(ctx, bx + 1, y0, '#613a1e', 3, h - 1);
    px(ctx, bx + 1, y0, '#7a4b28', 1, h - 2);
  }
  // Diagonal medieval timber bracing on left & right wings
  for (let i = 0; i < 12; i++) {
    px(ctx, x0 + 5 + i, y0 + 4 + i, '#4a2b15', 3, 2);
    px(ctx, x0 + w - 8 - i, y0 + 4 + i, '#4a2b15', 3, 2);
  }
  // Heavy stone foundation plinth
  px(ctx, x0, y0 + h - 3, '#47413c', w, 3);
  px(ctx, x0 + 1, y0 + h - 3, '#696159', w - 2, 1);
}

function buildCrimsonShingleRoof(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  w: number,
  h: number
): void {
  // Heavy timber gable border & underside shadow
  px(ctx, x0 - 2, y0 + 2, '#21110b', w + 4, h + 1);
  px(ctx, x0, y0, '#21110b', w, h + 2);
  // Deep crimson roof base
  px(ctx, x0 + 2, y0 + 3, '#691712', w - 4, h - 4);

  // Hand-drawn overlapping rounded terracotta shingles with vertical slope shading!
  for (let row = 0; row < h - 7; row += 5) {
    const sy = y0 + 5 + row;
    const isBottomRow = row + 5 >= h - 7;
    const isMidBright = row >= 5 && row <= h - 18;
    const offset = (row / 5) % 2 === 0 ? 0 : 3;
    for (let x = x0 + 3 + offset; x < x0 + w - 6; x += 6) {
      const tint = hash2d(x, sy, 701) % 3;
      const body = isBottomRow
        ? '#8c2219'
        : tint === 0
          ? '#b33224'
          : tint === 1
            ? '#9c281d'
            : '#c43e2d';
      const hi = isBottomRow ? '#b53928' : isMidBright ? '#eb6c4e' : '#d6513a';
      // Scalloped curved shingle lip
      px(ctx, x, sy, body, 5, 3);
      px(ctx, x + 1, sy + 3, body, 3, 1);
      px(ctx, x + 1, sy, hi, 3, 1);
      px(ctx, x, sy + 3, '#420f0b', 1, 1);
      px(ctx, x + 4, sy + 3, '#420f0b', 1, 1);
      px(ctx, x + 1, sy + 4, '#3d0d0a', 3, 1);
    }
  }

  // Thick carved red-terracotta ridge cap beam across top peak
  px(ctx, x0 - 1, y0 + 1, '#290d0a', w + 2, 5);
  px(ctx, x0, y0 + 2, '#c94532', w, 3);
  px(ctx, x0 + 1, y0 + 2, '#eb785b', w - 2, 1);

  // Heavy oak gable beams along left & right eaves
  px(ctx, x0, y0 + 5, '#3b2110', 4, h - 4);
  px(ctx, x0 + 1, y0 + 5, '#6e4223', 2, h - 5);
  px(ctx, x0 + w - 4, y0 + 5, '#3b2110', 4, h - 4);
  px(ctx, x0 + w - 3, y0 + 5, '#6e4223', 2, h - 5);
}

function buildGoldenThatchRoof(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  w: number,
  h: number,
  gabledPeak = false
): void {
  const cx = x0 + Math.floor(w / 2);

  if (gabledPeak) {
    // Classic arched fairytale cottage thatched roof with curved dark timber eave beam!
    for (let x = x0; x < x0 + w; x++) {
      const dist = Math.abs(x - cx) / (w / 2);
      const topOff = Math.round(dist * dist * 14);
      const colY = y0 + topOff;
      const colH = h - topOff;
      px(ctx, x, colY - 2, '#24140a', 1, colH + 5);
      for (let y = colY; y < colY + colH; y++) {
        const strand = hash2d(x, Math.floor(y / 3), 809) % 4;
        let col = strand === 0 ? '#e8c24f' : strand === 1 ? '#d4a335' : strand === 2 ? '#f5da6e' : '#bd8a26';
        // Warm shadow near bottom eave & right slope
        if (y > colY + colH - 5) col = '#8c5d19';
        else if (x > cx + 4 && strand === 1) col = '#bf8e28';
        px(ctx, x, y, col);
      }
      // Sculpted dark oak bargeboard along curved eave underside
      px(ctx, x, colY + colH, '#5c361a', 1, 2);
      if (x % 3 === 0) {
        px(ctx, x, colY + colH - 1, '#a6721f', 2, 2);
      }
    }
    // Central vertical oak ridge pole
    px(ctx, cx - 2, y0 - 2, '#24140a', 5, h + 3);
    px(ctx, cx - 1, y0 - 1, '#cfa04e', 3, h + 1);
    px(ctx, cx - 1, y0 - 1, '#ebd07f', 1, h);
  } else {
    // Broad cozy horizontal thatched cottage roof (like the bottom-right potion shop!)
    px(ctx, x0 - 1, y0 + 1, '#26180b', w + 2, h + 1);
    for (let x = x0 + 2; x < x0 + w - 2; x++) {
      for (let y = y0 + 3; y < y0 + h - 1; y++) {
        const strand = hash2d(x, Math.floor(y / 4), 853) % 4;
        let col = strand === 0 ? '#ebca59' : strand === 1 ? '#d6a638' : strand === 2 ? '#f7df79' : '#bf8c28';
        if (y > y0 + h - 6) col = '#8f5f1a';
        else if (y < y0 + 8 && strand !== 3) col = '#f7e07c';
        px(ctx, x, y, col);
      }
      if (x % 4 === 0) {
        px(ctx, x, y0 + h - 1, '#a87420', 2, 2);
      }
    }
    // Sturdy dark timber ridge & side beams
    px(ctx, x0, y0 + 1, '#331d0e', w, 4);
    px(ctx, x0 + 1, y0 + 2, '#7d4e29', w - 2, 2);
    px(ctx, x0, y0 + 3, '#331d0e', 4, h - 2);
    px(ctx, x0 + 1, y0 + 4, '#6b4120', 2, h - 4);
    px(ctx, x0 + w - 4, y0 + 3, '#331d0e', 4, h - 2);
    px(ctx, x0 + w - 3, y0 + 4, '#6b4120', 2, h - 4);
  }
}

function drawStoneChimney(ctx: CanvasRenderingContext2D, x0: number, y0: number, h: number): void {
  px(ctx, x0, y0, '#1e1d1c', 16, h);
  for (let row = 0; row < h - 4; row += 5) {
    const sy = y0 + 2 + row;
    const off = (row / 5) % 2 === 0 ? 0 : 4;
    px(ctx, x0 + 1, sy, '#6d737a', 14, 4);
    px(ctx, x0 + 2, sy, '#9aa1a8', 6, 2);
    px(ctx, x0 + 10, sy, '#52575e', 5, 4);
    px(ctx, x0 + 6 + off, sy, '#2e3136', 1, 4);
    px(ctx, x0 + 1, sy + 4, '#2a2d30', 14, 1);
  }
  // Chimney rim & dark flue
  px(ctx, x0 - 1, y0, '#1e1d1c', 18, 4);
  px(ctx, x0, y0 + 1, '#adb4bc', 16, 2);
  px(ctx, x0 + 3, y0 + 1, '#262321', 10, 1);
}

function buildBuildings(): Map<BuildingKind, HTMLCanvasElement> {
  const map = new Map<BuildingKind, HTMLCanvasElement>();

  // 1. Orin's Forge (96x84): Crimson clay shingles, tall stone chimney on left, sword sign!
  map.set(
    'cottage_forge',
    makeCanvas(96, 84, (ctx) => {
      // Soft ground contact shadow
      px(ctx, 8, 79, 'rgba(0,0,0,0.28)', 82, 5);
      drawTimberWallFacade(ctx, 12, 52, 76, 28);
      buildCrimsonShingleRoof(ctx, 10, 12, 80, 44);
      drawStoneChimney(ctx, 2, 4, 58);
      drawArchedDoorAndPlaque(ctx, 41, 57, 'sword');
    })
  );

  // 2. Valenhold Guild Hall (96x84): Curved golden thatched gable roof + round attic window!
  map.set(
    'cottage_thatch',
    makeCanvas(96, 84, (ctx) => {
      px(ctx, 8, 79, 'rgba(0,0,0,0.28)', 80, 5);
      drawTimberWallFacade(ctx, 10, 50, 76, 30);
      buildGoldenThatchRoof(ctx, 6, 8, 84, 46, true);
      // Curved timber gable arch under the thatched peak
      px(ctx, 26, 44, '#361f0f', 44, 10);
      px(ctx, 28, 46, '#d4c4a8', 40, 8);
      drawArchedDoorAndPlaque(ctx, 39, 57, 'window');
    })
  );

  // 3. Sanctuary Apothecary (96x84): Crimson clay shingles + emerald healing cross plaque!
  map.set(
    'cottage_sanctuary',
    makeCanvas(96, 84, (ctx) => {
      px(ctx, 8, 79, 'rgba(0,0,0,0.28)', 80, 5);
      drawTimberWallFacade(ctx, 10, 52, 76, 28);
      buildCrimsonShingleRoof(ctx, 6, 14, 84, 42);
      drawArchedDoorAndPlaque(ctx, 39, 57, 'cross');
    })
  );

  // 4. Bram's Provisioner Shop (96x84): Broad golden thatched roof + red potion bottle sign!
  map.set(
    'cottage_shop',
    makeCanvas(96, 84, (ctx) => {
      px(ctx, 8, 79, 'rgba(0,0,0,0.28)', 80, 5);
      drawTimberWallFacade(ctx, 10, 52, 76, 28);
      buildGoldenThatchRoof(ctx, 6, 14, 84, 42, false);
      drawArchedDoorAndPlaque(ctx, 39, 57, 'potion');
    })
  );

  // 5. Valenhold Royal Bank (160x88, 5x2 footprint): Stately marble columns, sapphire-slate roof, golden vault plaque & double brass doors!
  map.set(
    'cottage_bank',
    makeCanvas(160, 88, (ctx) => {
      // Ground shadow
      px(ctx, 6, 83, 'rgba(0,0,0,0.32)', 148, 5);
      // Carved stone/marble facade wall
      px(ctx, 10, 50, '#242936', 140, 34);
      px(ctx, 12, 52, '#d6d1c4', 136, 30);
      px(ctx, 12, 52, '#aba496', 136, 4);
      px(ctx, 12, 79, '#918a7c', 136, 3);
      // Four grand fluted marble columns framing the entrance
      for (const cx of [18, 44, 106, 132]) {
        px(ctx, cx, 49, '#242936', 10, 34);
        px(ctx, cx + 1, 50, '#e8e4d8', 8, 32);
        px(ctx, cx + 2, 50, '#f7f5ee', 3, 30);
        px(ctx, cx + 7, 50, '#b8b1a3', 2, 31);
        // Gold capital & plinth
        px(ctx, cx - 1, 49, '#d9a441', 12, 3);
        px(ctx, cx - 1, 80, '#807a70', 12, 3);
      }
      // Royal navy-slate shingle roof with gold pediment trim!
      px(ctx, 4, 12, '#151b2b', 152, 41);
      px(ctx, 6, 14, '#243454', 148, 37);
      for (let ry = 16; ry < 49; ry += 5) {
        for (let rx = 8; rx < 150; rx += 8) {
          const shift = (ry / 5) % 2 === 0 ? 0 : 4;
          const sx = rx + shift;
          if (sx + 6 >= 152) continue;
          px(ctx, sx, ry, '#2f4570', 6, 4);
          px(ctx, sx, ry, '#456199', 6, 1);
          px(ctx, sx, ry + 4, '#18233b', 6, 1);
        }
      }
      // Golden roof ridge & classical triangular pediment over the doorway
      px(ctx, 6, 13, '#f5c542', 148, 3);
      px(ctx, 6, 13, '#fef08a', 148, 1);
      px(ctx, 50, 44, '#1b1d26', 60, 10);
      px(ctx, 52, 45, '#d4af37', 56, 8);
      px(ctx, 56, 46, '#23304f', 48, 6);
      // Gleaming gold coin vault emblem centered on pediment
      px(ctx, 74, 46, '#fde047', 12, 6);
      px(ctx, 76, 47, '#fef9c3', 8, 4);
      px(ctx, 79, 48, '#b45309', 2, 2);
      // Grand arched brass-bound double vault doors at center (x=66..94)
      px(ctx, 65, 55, '#2b1b0f', 30, 28);
      px(ctx, 67, 57, '#70441f', 26, 26);
      px(ctx, 69, 59, '#8c5527', 10, 23);
      px(ctx, 81, 59, '#8c5527', 10, 23);
      px(ctx, 79, 57, '#2b1b0f', 2, 26);
      // Golden door knockers & marble entry steps
      px(ctx, 75, 69, '#fde047', 3, 3);
      px(ctx, 82, 69, '#fde047', 3, 3);
      px(ctx, 60, 82, '#9e978b', 40, 3);
      px(ctx, 62, 82, '#d6d1c4', 36, 1);
    })
  );

  // 6. Mira's Royal Boutique (96x84): Plush royal plum shingles + golden mirror crest!
  map.set(
    'cottage_salon',
    makeCanvas(96, 84, (ctx) => {
      px(ctx, 8, 79, 'rgba(0,0,0,0.28)', 80, 5);
      drawTimberWallFacade(ctx, 10, 52, 76, 28);
      // Plum-violet royal shingle roof
      px(ctx, 5, 13, '#1f1029', 86, 43);
      px(ctx, 7, 15, '#5b2178', 82, 39);
      for (let ry = 17; ry < 51; ry += 5) {
        for (let rx = 9; rx < 85; rx += 8) {
          const shift = (ry / 5) % 2 === 0 ? 0 : 4;
          const sx = rx + shift;
          if (sx + 6 >= 87) continue;
          px(ctx, sx, ry, '#7e30a3', 6, 4);
          px(ctx, sx, ry, '#a855f7', 6, 1);
          px(ctx, sx, ry + 4, '#3b154f', 6, 1);
        }
      }
      px(ctx, 7, 14, '#f5c542', 82, 2);
      drawArchedDoorAndPlaque(ctx, 39, 57, 'window');
      // Subtle gold & plum ribbon sign above arch
      px(ctx, 43, 50, '#d97706', 10, 5);
      px(ctx, 44, 51, '#e879f9', 8, 3);
      px(ctx, 46, 51, '#fef08a', 4, 1);
    })
  );

  return map;
}

function buildBrazierFrames(): HTMLCanvasElement[] {
  const frames: HTMLCanvasElement[] = [];
  for (let f = 0; f < 2; f++) {
    const c = makeCanvas(32, 32, (ctx) => {
      // Carved stone pedestal base
      px(ctx, 11, 25, '#59524c', 10, 5);
      px(ctx, 12, 25, '#7a726a', 6, 2);
      px(ctx, 13, 19, '#69615a', 6, 6);
      px(ctx, 14, 19, '#8c837a', 2, 5);
      // Flared iron fire bowl
      px(ctx, 10, 16, '#423c38', 12, 4);
      px(ctx, 11, 17, '#5e5650', 10, 2);
      // Blazing animated pixel flame!
      const tipShift = f === 0 ? 0 : 1;
      px(ctx, 12, 12, '#d9541e', 8, 5);
      px(ctx, 13, 9, '#f28b24', 6, 7);
      px(ctx, 14 + tipShift, 6, '#f28b24', 3, 4);
      px(ctx, 14, 10, '#ffd447', 4, 6);
      px(ctx, 15 + tipShift, 8, '#ffd447', 2, 3);
      px(ctx, 15, 12, '#fff8bd', 2, 3);
    });
    applyPixelOutline(c, '#1f1610');
    frames.push(c);
  }
  return frames;
}

function buildProps(): Map<PropKind, HTMLCanvasElement> {
  const props = new Map<PropKind, HTMLCanvasElement>();

  // Horizontal wooden post-and-rail fence
  props.set(
    'fence_h',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Horizontal cedar rails
        px(ctx, 0, 14, '#8f6943', 32, 4);
        px(ctx, 0, 14, '#b3895d', 32, 1);
        px(ctx, 0, 17, '#614429', 32, 1);
        px(ctx, 0, 21, '#825e3b', 32, 4);
        px(ctx, 0, 21, '#a67d53', 32, 1);
        px(ctx, 0, 24, '#593d23', 32, 1);
        // Left & right chunky fence posts
        for (const bx of [2, 23]) {
          px(ctx, bx, 10, '#87623d', 7, 19);
          px(ctx, bx + 1, 10, '#b58e62', 4, 3);
          px(ctx, bx + 1, 13, '#9e764d', 2, 15);
          px(ctx, bx + 5, 11, '#5e4126', 2, 18);
        }
      }),
      '#24170c'
    )
  );

  // Standalone weathered fence post
  props.set(
    'fence_post',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 12, 11, '#87623d', 8, 19);
        px(ctx, 13, 11, '#b89165', 5, 3);
        px(ctx, 13, 14, '#9e764d', 3, 15);
        px(ctx, 17, 12, '#5e4126', 3, 18);
      }),
      '#24170c'
    )
  );

  // Ancient gnarled tree stump with cut growth rings
  props.set(
    'stump',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Splayed woody roots
        px(ctx, 5, 22, '#693d1e', 22, 6);
        px(ctx, 4, 25, '#542f16', 5, 4);
        px(ctx, 23, 25, '#4a2812', 5, 4);
        px(ctx, 12, 26, '#7d4b26', 8, 4);
        // Cylindrical bark trunk
        px(ctx, 7, 14, '#7d4a25', 18, 13);
        px(ctx, 8, 15, '#9e6234', 6, 11);
        px(ctx, 19, 15, '#593217', 6, 11);
        // Freshly cut golden-brown top surface with concentric tree rings
        fillPixelEllipse(ctx, 16, 14, 9, 5, '#b8824d');
        fillPixelEllipse(ctx, 16, 14, 7, 4, '#cfa06b');
        fillPixelEllipse(ctx, 16, 14, 5, 2, '#9e6a3b');
        fillPixelEllipse(ctx, 16, 14, 3, 1, '#cfa06b');
      }),
      '#21120a'
    )
  );

  // Mossy meadow boulder
  props.set(
    'rock',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        fillPixelEllipse(ctx, 16, 21, 10, 7, '#4d4c49');
        fillPixelEllipse(ctx, 15, 19, 9, 6, '#6e6d68');
        fillPixelEllipse(ctx, 13, 17, 6, 4, '#8f8e88');
        px(ctx, 10, 15, '#b0afa9', 4, 2);
        // Moss cap patch
        px(ctx, 17, 16, '#467d29', 5, 3);
        px(ctx, 18, 16, '#6cb03a', 3, 1);
      }),
      '#1e1c1a'
    )
  );

  // Lush woodland fern
  props.set(
    'fern',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 12, 22, '#244a16', 8, 4);
        // Radiating arched fern fronds
        px(ctx, 7, 18, '#366e22', 6, 4);
        px(ctx, 19, 18, '#366e22', 6, 4);
        px(ctx, 10, 13, '#49912c', 12, 8);
        px(ctx, 13, 10, '#5fb035', 6, 7);
        px(ctx, 8, 17, '#75c742', 3, 2);
        px(ctx, 21, 17, '#75c742', 3, 2);
        px(ctx, 14, 11, '#8ee055', 4, 2);
      }),
      '#162e0e'
    )
  );

  // Vibrant wildflower clusters (red, gold, blue)
  const makeFlowerPatch = (petal: string, hi: string, center: string) =>
    makeCanvas(32, 32, (ctx) => {
      const spots: Array<[number, number]> = [
        [7, 14],
        [17, 11],
        [13, 20],
        [22, 19]
      ];
      for (const [fx, fy] of spots) {
        px(ctx, fx - 1, fy + 2, '#254714', 5, 3);
        px(ctx, fx, fy + 1, '#3b6e20', 3, 3);
        px(ctx, fx - 1, fy, petal, 5, 3);
        px(ctx, fx, fy - 1, petal, 3, 5);
        px(ctx, fx, fy, hi, 2, 1);
        px(ctx, fx + 1, fy + 1, center, 1, 1);
      }
    });

  props.set('flowers_red', makeFlowerPatch('#d9485b', '#ff99a6', '#ffe478'));
  props.set('flowers_gold', makeFlowerPatch('#e89e24', '#ffe875', '#fff8d4'));
  props.set('flowers_blue', makeFlowerPatch('#4f9be8', '#b8e2ff', '#fff4a8'));

  // --- Cozy Enterable Interior Furniture Props ---
  // Massive gilded iron Royal Bank Vault Door
  props.set(
    'vault_door',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 3, 2, '#475569', 26, 28);
        px(ctx, 5, 4, '#64748b', 22, 24);
        px(ctx, 6, 5, '#94a3b8', 20, 2);
        // Gold circular locking wheel
        fillPixelEllipse(ctx, 16, 16, 8, 8, '#b45309');
        fillPixelEllipse(ctx, 16, 16, 6, 6, '#facc15');
        fillPixelEllipse(ctx, 16, 16, 3, 3, '#475569');
        px(ctx, 15, 9, '#fef08a', 2, 14);
        px(ctx, 9, 15, '#fef08a', 14, 2);
        // Heavy corner bolts
        for (const [bx, by] of [
          [7, 7],
          [23, 7],
          [7, 23],
          [23, 23]
        ]) {
          px(ctx, bx, by, '#fde047', 2, 2);
        }
      }),
      '#141218'
    )
  );

  // Polished mahogany bank teller counter with brass bars
  props.set(
    'bank_counter',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 0, 12, '#6b3e1f', 32, 17);
        px(ctx, 0, 11, '#a66838', 32, 4);
        px(ctx, 0, 11, '#cfa06e', 32, 1);
        px(ctx, 2, 16, '#4a2912', 28, 10);
        px(ctx, 3, 17, '#7d4a26', 26, 8);
        // Vertical brass teller grille bars rising above counter
        for (let bx = 4; bx <= 26; bx += 6) {
          px(ctx, bx, 4, '#d97706', 2, 8);
          px(ctx, bx, 4, '#fde047', 1, 7);
        }
        px(ctx, 1, 3, '#f59e0b', 30, 2);
      }),
      '#1f130b'
    )
  );

  // Overflowing Royal Gold Coin Chest
  props.set(
    'coin_chest',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 5, 13, '#78350f', 22, 15);
        px(ctx, 6, 14, '#a16207', 20, 13);
        px(ctx, 5, 13, '#f59e0b', 22, 2);
        px(ctx, 5, 25, '#f59e0b', 22, 2);
        px(ctx, 14, 15, '#fde047', 4, 5);
        // Pile of gleaming gold coins peeking from lid
        px(ctx, 7, 10, '#facc15', 18, 4);
        px(ctx, 9, 8, '#fde047', 14, 3);
        px(ctx, 11, 9, '#fef9c3', 4, 2);
      }),
      '#1f130a'
    )
  );

  // Tall oak library / ledger bookshelf
  props.set(
    'bookshelf',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 4, 3, '#6b3f1d', 24, 26);
        px(ctx, 6, 5, '#2b190d', 20, 21);
        const bookCols = ['#dc2626', '#2563eb', '#16a34a', '#d97706', '#9333ea', '#0284c7'];
        for (const shelfY of [6, 13, 20]) {
          for (let bx = 7, i = 0; bx < 24; bx += 3, i++) {
            px(ctx, bx, shelfY, bookCols[(i + shelfY) % bookCols.length], 2, 5);
          }
          px(ctx, 5, shelfY + 5, '#8c5527', 22, 2);
        }
      }),
      '#1b1008'
    )
  );

  // Blacksmith & Guild Hall steel weapon rack
  props.set(
    'weapon_rack',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 5, 8, '#78350f', 3, 20);
        px(ctx, 24, 8, '#78350f', 3, 20);
        px(ctx, 5, 11, '#a16207', 22, 3);
        px(ctx, 5, 22, '#a16207', 22, 3);
        // Three gleaming forged swords upright on rack
        for (const sx of [10, 15, 20]) {
          px(ctx, sx, 4, '#e2e8f0', 2, 16);
          px(ctx, sx, 4, '#ffffff', 1, 14);
          px(ctx, sx - 1, 19, '#f59e0b', 4, 2);
          px(ctx, sx, 21, '#573216', 2, 4);
        }
      }),
      '#1a120c'
    )
  );

  // Stacked merchant supply crates & potion barrels
  props.set(
    'supply_crates',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 4, 14, '#854d0e', 13, 14);
        px(ctx, 5, 15, '#b45309', 11, 12);
        px(ctx, 5, 20, '#78350f', 11, 2);
        px(ctx, 16, 12, '#7c2d12', 12, 16);
        px(ctx, 17, 13, '#9a3412', 10, 14);
        px(ctx, 16, 16, '#94a3b8', 12, 2);
        px(ctx, 16, 23, '#94a3b8', 12, 2);
        // Tiny red potion bottle perched on top
        px(ctx, 8, 9, '#ef4444', 4, 5);
        px(ctx, 9, 8, '#e2e8f0', 2, 1);
      }),
      '#1e120a'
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

  return props;
}

export function buildSceneryAtlas(): SceneryAtlas {
  return {
    buildings: buildBuildings(),
    brazierFrames: buildBrazierFrames(),
    props: buildProps()
  };
}
