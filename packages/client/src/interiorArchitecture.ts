import type { TileType, ZoneMapData } from '@lutik/shared';
import { WORLD_INK } from './worldPalette';

export type InteriorArchitecturalTheme =
  | 'bank'
  | 'shop'
  | 'library'
  | 'pet_sanctuary'
  | 'salon'
  | 'sanctuary'
  | 'hall'
  | 'forge'
  | 'bakery'
  | 'millhouse'
  | 'ruined_chapel'
  | 'wizard_tower'
  | 'knight_fortress'
  | 'archery_tower'
  | 'boathouse'
  | 'guild_hall';

export function resolveInteriorArchitectureTheme(zoneId: string): InteriorArchitecturalTheme | null {
  if (zoneId === 'valenhold_bank') return 'bank';
  if (zoneId === 'valenhold_shop') return 'shop';
  if (zoneId === 'valenhold_library') return 'library';
  if (zoneId === 'valenhold_pet_sanctuary') return 'pet_sanctuary';
  if (zoneId === 'valenhold_salon') return 'salon';
  if (zoneId === 'valenhold_sanctuary') return 'sanctuary';
  if (zoneId === 'valenhold_hall') return 'hall';
  if (zoneId === 'valenhold_forge') return 'forge';
  if (zoneId === 'valenhold_bakery') return 'bakery';
  if (zoneId === 'meadows_old_mill') return 'millhouse';
  if (zoneId === 'briarwood_chapel') return 'ruined_chapel';
  if (zoneId === 'valenhold_wizard_tower') return 'wizard_tower';
  if (zoneId === 'valenhold_knight_fortress') return 'knight_fortress';
  if (zoneId === 'valenhold_archery_tower') return 'archery_tower';
  if (zoneId === 'mirrorlake_boathouse') return 'boathouse';
  if (zoneId === 'guild_hall' || zoneId.startsWith('guild_hall_')) return 'guild_hall';
  return null;
}

function hashCell(x: number, y: number, salt: number): number {
  let h = Math.imul(x + 374761393, 668265263) ^ Math.imul(y + 1274126177, 2246822519) ^ Math.imul(salt, 3266489917);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

function isPerimeterWall(map: ZoneMapData, x: number, y: number): boolean {
  return x === 0 || y === 0 || x === map.width - 1 || y === map.height - 1;
}

function drawPlankTile(
  ctx: CanvasRenderingContext2D,
  dx: number,
  dy: number,
  ts: number,
  x: number,
  y: number,
  tones: [string, string, string],
  seam: string,
  nail: string,
  vertical = false
): void {
  const strips = 4;
  const step = ts / strips;
  for (let i = 0; i < strips; i++) {
    const h = hashCell(x * 7 + i, y * 13 + i, 19);
    const col = tones[h % tones.length];
    ctx.fillStyle = col;
    if (vertical) {
      ctx.fillRect(dx + i * step, dy, step + 0.5, ts + 0.5);
      ctx.fillStyle = seam;
      ctx.fillRect(dx + i * step, dy, 1, ts);
      const joinY = ((h >> 3) % (ts - 8)) + 4;
      ctx.fillRect(dx + i * step, dy + joinY, step, 1);
      ctx.fillStyle = nail;
      ctx.fillRect(dx + i * step + 2, dy + joinY - 2, 1, 1);
      ctx.fillRect(dx + i * step + step - 3, dy + joinY + 2, 1, 1);
    } else {
      ctx.fillRect(dx, dy + i * step, ts + 0.5, step + 0.5);
      ctx.fillStyle = seam;
      ctx.fillRect(dx, dy + i * step, ts, 1);
      const joinX = ((h >> 3) % (ts - 8)) + 4;
      ctx.fillRect(dx + joinX, dy + i * step, 1, step);
      ctx.fillStyle = nail;
      ctx.fillRect(dx + joinX - 2, dy + i * step + 2, 1, 1);
      ctx.fillRect(dx + joinX + 2, dy + i * step + step - 3, 1, 1);
    }
  }
}

function drawMarbleTile(
  ctx: CanvasRenderingContext2D,
  dx: number,
  dy: number,
  ts: number,
  x: number,
  y: number,
  lightA: string,
  lightB: string,
  vein: string,
  grout: string,
  highlight: string
): void {
  const checker = ((x + y) & 1) === 0;
  ctx.fillStyle = checker ? lightA : lightB;
  ctx.fillRect(dx, dy, ts + 0.5, ts + 0.5);
  // Subtle bevel highlight along top-left & crisp grout seam
  ctx.fillStyle = highlight;
  ctx.fillRect(dx + 1, dy + 1, ts - 2, 1);
  ctx.fillRect(dx + 1, dy + 1, 1, ts - 2);
  ctx.fillStyle = grout;
  ctx.fillRect(dx, dy + ts - 1, ts, 1);
  ctx.fillRect(dx + ts - 1, dy, 1, ts);
  // Organic diagonal marble mineral vein
  const h = hashCell(x, y, 71);
  ctx.fillStyle = vein;
  const vx = 4 + (h % 14);
  const vy = 5 + ((h >> 4) % 12);
  ctx.fillRect(dx + vx, dy + vy, 6, 1);
  ctx.fillRect(dx + vx + 4, dy + vy + 1, 5, 1);
  if ((h & 3) === 0) {
    ctx.fillRect(dx + ((vx + 10) % 22) + 3, dy + ((vy + 9) % 20) + 4, 4, 1);
  }
}

function drawFlagstoneTile(
  ctx: CanvasRenderingContext2D,
  dx: number,
  dy: number,
  ts: number,
  x: number,
  y: number,
  tones: [string, string, string],
  hi: string,
  mortar: string
): void {
  ctx.fillStyle = mortar;
  ctx.fillRect(dx, dy, ts + 0.5, ts + 0.5);
  const half = Math.floor(ts / 2);
  const stagger = (y & 1) === 0 ? 0 : Math.floor(half * 0.5);
  const blocks: Array<[number, number, number, number]> = [
    [1, 1, half - 2 + (stagger ? 4 : 0), half - 2],
    [half + (stagger ? 4 : 0), 1, ts - half - 1 - (stagger ? 4 : 0), half - 2],
    [1, half + 1, half - 2 - (stagger ? 3 : 0), ts - half - 2],
    [half - (stagger ? 3 : 0), half + 1, ts - half - 1 + (stagger ? 3 : 0), ts - half - 2]
  ];
  for (let i = 0; i < blocks.length; i++) {
    const [bx, by, bw, bh] = blocks[i];
    if (bw <= 1 || bh <= 1) continue;
    const h = hashCell(x * 5 + i, y * 11 + i, 43);
    ctx.fillStyle = tones[h % tones.length];
    ctx.fillRect(dx + bx, dy + by, bw, bh);
    ctx.fillStyle = hi;
    ctx.fillRect(dx + bx, dy + by, bw, 1);
  }
}

function drawCarpetRunnerTile(
  ctx: CanvasRenderingContext2D,
  map: ZoneMapData,
  dx: number,
  dy: number,
  ts: number,
  x: number,
  y: number,
  palette: {
    base: string;
    weave: string;
    borderOuter: string;
    borderInner: string;
    fringe: string;
    motif: string;
  }
): void {
  const isRunner = (tx: number, ty: number): boolean =>
    ty >= 0 && ty < map.height && tx >= 0 && tx < map.width && map.tiles[ty][tx] === 'bridge';
  const n = isRunner(x, y - 1);
  const s = isRunner(x, y + 1);
  const w = isRunner(x - 1, y);
  const e = isRunner(x + 1, y);

  ctx.fillStyle = palette.base;
  ctx.fillRect(dx, dy, ts + 0.5, ts + 0.5);

  // Subtle woven diamond damask pattern
  ctx.fillStyle = palette.weave;
  for (let py = 4; py < ts - 3; py += 8) {
    for (let px = 4; px < ts - 3; px += 8) {
      ctx.fillRect(dx + px, dy + py, 2, 2);
      ctx.fillRect(dx + px + 3, dy + py + 3, 2, 2);
    }
  }
  // Tiny embroidered center crest dot
  ctx.fillStyle = palette.motif;
  ctx.fillRect(dx + Math.floor(ts / 2) - 1, dy + Math.floor(ts / 2) - 1, 2, 2);

  // Crisp gold-trimmed edges wherever carpet meets bare floor
  if (!w) {
    ctx.fillStyle = palette.borderOuter;
    ctx.fillRect(dx, dy, 2, ts);
    ctx.fillStyle = palette.borderInner;
    ctx.fillRect(dx + 3, dy, 1, ts);
  }
  if (!e) {
    ctx.fillStyle = palette.borderOuter;
    ctx.fillRect(dx + ts - 2, dy, 2, ts);
    ctx.fillStyle = palette.borderInner;
    ctx.fillRect(dx + ts - 4, dy, 1, ts);
  }
  if (!n) {
    ctx.fillStyle = palette.fringe;
    for (let fx = 1; fx < ts - 1; fx += 3) {
      ctx.fillRect(dx + fx, dy, 2, 2);
    }
    ctx.fillStyle = palette.borderOuter;
    ctx.fillRect(dx, dy + 2, ts, 2);
    ctx.fillStyle = palette.borderInner;
    ctx.fillRect(dx, dy + 5, ts, 1);
  }
  if (!s) {
    ctx.fillStyle = palette.fringe;
    for (let fx = 1; fx < ts - 1; fx += 3) {
      ctx.fillRect(dx + fx, dy + ts - 2, 2, 2);
    }
    ctx.fillStyle = palette.borderOuter;
    ctx.fillRect(dx, dy + ts - 4, ts, 2);
    ctx.fillStyle = palette.borderInner;
    ctx.fillRect(dx, dy + ts - 6, ts, 1);
  }
}

function drawInteriorWallSegment(
  ctx: CanvasRenderingContext2D,
  map: ZoneMapData,
  dx: number,
  dy: number,
  ts: number,
  x: number,
  y: number,
  theme: InteriorArchitecturalTheme
): void {
  const isTop = y === 0;
  const isSide = x === 0 || x === map.width - 1;
  const isBottom = y === map.height - 1;

  // Palette per building type
  const wallSpec: Record<
    InteriorArchitecturalTheme,
    {
      cap: string;
      upper: string;
      upperLine: string;
      wainscot: string;
      wainscotHi: string;
      trim: string;
      baseboard: string;
      windowGlass: string;
      windowHi: string;
      windowWarm: string;
    }
  > = {
    bank: {
      cap: '#2e2723',
      upper: '#d4cab6',
      upperLine: '#b5aa94',
      wainscot: '#5c3319',
      wainscotHi: '#854c27',
      trim: '#d9a441',
      baseboard: '#3a1f0f',
      windowGlass: '#3b82f6',
      windowHi: '#fef08a',
      windowWarm: 'rgba(255, 228, 152, 0.22)'
    },
    shop: {
      cap: '#362112',
      upper: '#e3d5ba',
      upperLine: '#c4b393',
      wainscot: '#754623',
      wainscotHi: '#9c6234',
      trim: '#4a2b14',
      baseboard: '#3d2210',
      windowGlass: '#7dd3fc',
      windowHi: '#fef9c3',
      windowWarm: 'rgba(255, 236, 178, 0.20)'
    },
    library: {
      cap: '#1d2842',
      upper: '#c9bfab',
      upperLine: '#aba08b',
      wainscot: '#4f2d16',
      wainscotHi: '#754422',
      trim: '#d49b28',
      baseboard: '#301a0c',
      windowGlass: '#60a5fa',
      windowHi: '#fef08a',
      windowWarm: 'rgba(254, 234, 168, 0.20)'
    },
    pet_sanctuary: {
      cap: '#223828',
      upper: '#e5dbc4',
      upperLine: '#c9bca0',
      wainscot: '#7a4d28',
      wainscotHi: '#a36b3b',
      trim: '#3a7a48',
      baseboard: '#4a2d15',
      windowGlass: '#86efac',
      windowHi: '#fef9c3',
      windowWarm: 'rgba(220, 252, 200, 0.20)'
    },
    salon: {
      cap: '#341942',
      upper: '#ede0e8',
      upperLine: '#cfb8c8',
      wainscot: '#6b2a7d',
      wainscotHi: '#9342a8',
      trim: '#eab308',
      baseboard: '#3d1547',
      windowGlass: '#e9d5ff',
      windowHi: '#fffbeb',
      windowWarm: 'rgba(250, 232, 255, 0.20)'
    },
    sanctuary: {
      cap: '#24362e',
      upper: '#d9dfd4',
      upperLine: '#b7c2b0',
      wainscot: '#4c6e58',
      wainscotHi: '#6b9479',
      trim: '#cbd5c0',
      baseboard: '#2e4536',
      windowGlass: '#a7f3d0',
      windowHi: '#ecfdf5',
      windowWarm: 'rgba(187, 247, 208, 0.20)'
    },
    hall: {
      cap: '#331e10',
      upper: '#d6c5a7',
      upperLine: '#b8a584',
      wainscot: '#6b3b1c',
      wainscotHi: '#8f5229',
      trim: '#b8762c',
      baseboard: '#3d200d',
      windowGlass: '#fbbf24',
      windowHi: '#fef3c7',
      windowWarm: 'rgba(255, 214, 138, 0.22)'
    },
    forge: {
      cap: '#242224',
      upper: '#6e6865',
      upperLine: '#4f4a48',
      wainscot: '#4a362c',
      wainscotHi: '#694d3f',
      trim: '#877d75',
      baseboard: '#2b2421',
      windowGlass: '#fb923c',
      windowHi: '#fef08a',
      windowWarm: 'rgba(251, 146, 60, 0.16)'
    },
    bakery: {
      cap: '#3a2214',
      upper: '#efe2c8',
      upperLine: '#d6c3a1',
      wainscot: '#8a522a',
      wainscotHi: '#b06d3c',
      trim: '#d99b38',
      baseboard: '#4a2a14',
      windowGlass: '#fbbf24',
      windowHi: '#fef9c3',
      windowWarm: 'rgba(254, 215, 138, 0.24)'
    },
    millhouse: {
      cap: '#332417',
      upper: '#cbb99a',
      upperLine: '#ab9879',
      wainscot: '#6b4728',
      wainscotHi: '#8a5e38',
      trim: '#4d321c',
      baseboard: '#382212',
      windowGlass: '#fde68a',
      windowHi: '#fffbeb',
      windowWarm: 'rgba(254, 240, 180, 0.18)'
    },
    ruined_chapel: {
      cap: '#1d1c26',
      upper: '#5e6369',
      upperLine: '#43484f',
      wainscot: '#3f4742',
      wainscotHi: '#56635b',
      trim: '#6e5c82',
      baseboard: '#26292e',
      windowGlass: '#a855f7',
      windowHi: '#e9d5ff',
      windowWarm: 'rgba(168, 85, 247, 0.16)'
    },
    wizard_tower: {
      cap: '#191a36',
      upper: '#4b517a',
      upperLine: '#343859',
      wainscot: '#292d52',
      wainscotHi: '#3d4478',
      trim: '#60a5fa',
      baseboard: '#1a1c38',
      windowGlass: '#38bdf8',
      windowHi: '#e0f2fe',
      windowWarm: 'rgba(125, 211, 252, 0.22)'
    },
    knight_fortress: {
      cap: '#21252e',
      upper: '#7c8491',
      upperLine: '#5c6370',
      wainscot: '#4e5563',
      wainscotHi: '#697282',
      trim: '#b91c1c',
      baseboard: '#323740',
      windowGlass: '#93c5fd',
      windowHi: '#e0f2fe',
      windowWarm: 'rgba(226, 232, 240, 0.14)'
    },
    archery_tower: {
      cap: '#1f2e22',
      upper: '#8a8275',
      upperLine: '#696256',
      wainscot: '#664123',
      wainscotHi: '#8a5931',
      trim: '#2f854d',
      baseboard: '#3b2412',
      windowGlass: '#bae6fd',
      windowHi: '#fef9c3',
      windowWarm: 'rgba(254, 249, 195, 0.18)'
    },
    boathouse: {
      cap: '#1a2b38',
      upper: '#8f6944',
      upperLine: '#6b4d30',
      wainscot: '#593d24',
      wainscotHi: '#785432',
      trim: '#b5945b',
      baseboard: '#362314',
      windowGlass: '#7dd3fc',
      windowHi: '#e0f2fe',
      windowWarm: 'rgba(186, 230, 253, 0.18)'
    },
    guild_hall: {
      cap: '#241c17',
      upper: '#cfc3ae',
      upperLine: '#afa28c',
      wainscot: '#5e3418',
      wainscotHi: '#824a24',
      trim: '#d9a441',
      baseboard: '#361d0c',
      windowGlass: '#60a5fa',
      windowHi: '#fef08a',
      windowWarm: 'rgba(255, 224, 146, 0.20)'
    }
  };
  const s = wallSpec[theme];

  if (isTop && !isSide) {
    // Architectural interior north elevation: cornice cap + dressed plaster/stone + wood wainscot + baseboard
    ctx.fillStyle = s.cap;
    ctx.fillRect(dx, dy, ts + 0.5, 4);
    ctx.fillStyle = s.trim;
    ctx.fillRect(dx, dy + 4, ts + 0.5, 2);
    ctx.fillStyle = s.upper;
    ctx.fillRect(dx, dy + 6, ts + 0.5, 13);
    ctx.fillStyle = s.upperLine;
    ctx.fillRect(dx, dy + 11, ts + 0.5, 1);
    ctx.fillRect(dx, dy + 16, ts + 0.5, 1);
    // Pilaster / half-timber vertical molding on regular rhythm
    if (x % 3 === 0) {
      ctx.fillStyle = s.wainscot;
      ctx.fillRect(dx + 13, dy + 6, 6, 14);
      ctx.fillStyle = s.wainscotHi;
      ctx.fillRect(dx + 14, dy + 6, 2, 13);
      ctx.fillStyle = s.trim;
      ctx.fillRect(dx + 12, dy + 6, 8, 2);
    }
    // Lower mahogany / timber wainscoting & baseboard
    ctx.fillStyle = s.trim;
    ctx.fillRect(dx, dy + 19, ts + 0.5, 1);
    ctx.fillStyle = s.wainscot;
    ctx.fillRect(dx, dy + 20, ts + 0.5, 9);
    ctx.fillStyle = s.wainscotHi;
    ctx.fillRect(dx + 3, dy + 22, ts - 6, 5);
    ctx.fillStyle = s.wainscot;
    ctx.fillRect(dx + 4, dy + 23, ts - 8, 3);
    ctx.fillStyle = s.baseboard;
    ctx.fillRect(dx, dy + 29, ts + 0.5, 3);
    ctx.fillStyle = WORLD_INK.primary;
    ctx.fillRect(dx, dy + 31, ts + 0.5, 1);

    // Arched sunlit windows along north wall (avoiding center vault/dais tiles!)
    const midX = Math.floor(map.width / 2);
    const isWindowTile =
      (x === 3 || x === map.width - 4) &&
      Math.abs(x - midX) >= 3 &&
      theme !== 'forge';
    if (isWindowTile) {
      // Recessed gothic/arched window frame with glowing daylight panes
      ctx.fillStyle = WORLD_INK.primary;
      ctx.fillRect(dx + 8, dy + 7, 16, 14);
      ctx.fillStyle = s.trim;
      ctx.fillRect(dx + 9, dy + 8, 14, 12);
      ctx.fillStyle = s.windowGlass;
      ctx.fillRect(dx + 11, dy + 9, 10, 10);
      ctx.fillStyle = s.windowHi;
      ctx.fillRect(dx + 12, dy + 10, 4, 7);
      ctx.fillRect(dx + 17, dy + 10, 3, 4);
      // Mullion crossbars
      ctx.fillStyle = WORLD_INK.primary;
      ctx.fillRect(dx + 15, dy + 9, 2, 10);
      ctx.fillRect(dx + 11, dy + 13, 10, 1);
      // Window sill
      ctx.fillStyle = s.upper;
      ctx.fillRect(dx + 7, dy + 20, 18, 2);
      // Soft daylight sunbeam cast onto the floor tile just below
      ctx.fillStyle = s.windowWarm;
      ctx.fillRect(dx + 6, dy + ts, 20, 18);
      ctx.fillRect(dx + 9, dy + ts + 18, 14, 10);
    }
    return;
  }

  if (isSide || isBottom) {
    // Crisp cutaway wall top cap with subtle inner bevel & gold/timber lip
    ctx.fillStyle = s.cap;
    ctx.fillRect(dx, dy, ts + 0.5, ts + 0.5);
    if (x === 0) {
      ctx.fillStyle = s.wainscot;
      ctx.fillRect(dx + ts - 7, dy, 5, ts + 0.5);
      ctx.fillStyle = s.trim;
      ctx.fillRect(dx + ts - 2, dy, 2, ts + 0.5);
    } else if (x === map.width - 1) {
      ctx.fillStyle = s.wainscot;
      ctx.fillRect(dx + 2, dy, 5, ts + 0.5);
      ctx.fillStyle = s.trim;
      ctx.fillRect(dx, dy, 2, ts + 0.5);
    }
    if (isBottom) {
      ctx.fillStyle = s.wainscot;
      ctx.fillRect(dx, dy + 2, ts + 0.5, 5);
      ctx.fillStyle = s.trim;
      ctx.fillRect(dx, dy, ts + 0.5, 2);
    }
    return;
  }

  // Interior free-standing pillar (e.g. Knight's Fortress columns)
  ctx.fillStyle = s.upper;
  ctx.fillRect(dx + 4, dy + 2, ts - 8, ts - 4);
  ctx.fillStyle = s.wainscotHi;
  ctx.fillRect(dx + 6, dy + 4, 4, ts - 8);
  ctx.fillStyle = s.trim;
  ctx.fillRect(dx + 3, dy + 2, ts - 6, 3);
  ctx.fillRect(dx + 3, dy + ts - 5, ts - 6, 3);
  ctx.fillStyle = WORLD_INK.primary;
  ctx.fillRect(dx + 3, dy + ts - 2, ts - 6, 2);
}

/**
 * Renders bespoke 16-bit architectural flooring, woven carpets/runners, wainscoted walls,
 * arched windows, and floor inlays for every enterable Lutik building interior.
 * Returns true if the interior was handled (building interiors), or false for micro-lairs.
 */
export function renderBuildingInteriorArchitecture(
  ctx: CanvasRenderingContext2D,
  map: ZoneMapData,
  ts: number,
  recordAnimatedTile: (x: number, y: number, tile: TileType) => void
): boolean {
  const theme = resolveInteriorArchitectureTheme(map.id);
  if (!theme) return false;

  const runnerPaletteByTheme: Record<
    InteriorArchitecturalTheme,
    { base: string; weave: string; borderOuter: string; borderInner: string; fringe: string; motif: string }
  > = {
    bank: {
      base: '#7d1b24',
      weave: '#96232e',
      borderOuter: '#d9a441',
      borderInner: '#fef08a',
      fringe: '#e5be63',
      motif: '#facc15'
    },
    shop: {
      base: '#2b5e3b',
      weave: '#377349',
      borderOuter: '#d99b38',
      borderInner: '#fde68a',
      fringe: '#deb978',
      motif: '#fde047'
    },
    library: {
      base: '#1e3a6e',
      weave: '#294d8c',
      borderOuter: '#d49b28',
      borderInner: '#fef08a',
      fringe: '#e0bd6c',
      motif: '#facc15'
    },
    pet_sanctuary: {
      base: '#2f6b48',
      weave: '#3e855c',
      borderOuter: '#e3c07b',
      borderInner: '#fef3c7',
      fringe: '#e8d5a8',
      motif: '#fde68a'
    },
    salon: {
      base: '#612170',
      weave: '#7a2c8c',
      borderOuter: '#eab308',
      borderInner: '#fef08a',
      fringe: '#f5d0fe',
      motif: '#fde047'
    },
    sanctuary: {
      base: '#25614a',
      weave: '#31785c',
      borderOuter: '#cbd5c0',
      borderInner: '#ecfdf5',
      fringe: '#d9e3d0',
      motif: '#86efac'
    },
    hall: {
      base: '#872920',
      weave: '#a33529',
      borderOuter: '#d99b38',
      borderInner: '#fde68a',
      fringe: '#e3c07b',
      motif: '#fbbf24'
    },
    forge: {
      base: '#3b3736',
      weave: '#4d4745',
      borderOuter: '#8c694a',
      borderInner: '#c9975b',
      fringe: '#756b65',
      motif: '#fb923c'
    },
    bakery: {
      base: '#9c3626',
      weave: '#b84432',
      borderOuter: '#e0a943',
      borderInner: '#fef3c7',
      fringe: '#ebd29d',
      motif: '#fde047'
    },
    millhouse: {
      base: '#7a5c3a',
      weave: '#8f6d46',
      borderOuter: '#c29b5e',
      borderInner: '#ebd29d',
      fringe: '#c9b48d',
      motif: '#fde68a'
    },
    ruined_chapel: {
      base: '#3d2452',
      weave: '#4f3069',
      borderOuter: '#7c658f',
      borderInner: '#c4b5fd',
      fringe: '#8b7999',
      motif: '#c084fc'
    },
    wizard_tower: {
      base: '#1e2c6b',
      weave: '#2c4094',
      borderOuter: '#60a5fa',
      borderInner: '#bae6fd',
      fringe: '#93c5fd',
      motif: '#fef08a'
    },
    knight_fortress: {
      base: '#8c1d24',
      weave: '#a8272f',
      borderOuter: '#d49b28',
      borderInner: '#fef08a',
      fringe: '#e0bd6c',
      motif: '#fde047'
    },
    archery_tower: {
      base: '#215938',
      weave: '#2c7349',
      borderOuter: '#c99342',
      borderInner: '#fde68a',
      fringe: '#d9b578',
      motif: '#fde047'
    },
    boathouse: {
      base: '#224b6b',
      weave: '#2d5f85',
      borderOuter: '#c29b5e',
      borderInner: '#ebd29d',
      fringe: '#d9be8b',
      motif: '#bae6fd'
    },
    guild_hall: {
      base: '#7a1c26',
      weave: '#942531',
      borderOuter: '#d9a441',
      borderInner: '#fef08a',
      fringe: '#e5be63',
      motif: '#fde047'
    }
  };

  const drawFloorForTheme = (dx: number, dy: number, x: number, y: number, tile: TileType): void => {
    if (tile === 'water') {
      recordAnimatedTile(x, y, 'water');
      return;
    }
    if (tile === 'lava_crack') {
      drawFlagstoneTile(ctx, dx, dy, ts, x, y, ['#3b3634', '#47413f', '#332e2c'], '#5c5552', '#1f1b1a');
      ctx.fillStyle = '#c2410c';
      ctx.fillRect(dx + 5, dy + 11, ts - 10, 4);
      ctx.fillRect(dx + 12, dy + 6, 4, ts - 12);
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(dx + 7, dy + 12, ts - 14, 2);
      recordAnimatedTile(x, y, 'lava_crack');
      return;
    }

    if (theme === 'bank') {
      if (y <= 4) {
        // Deeper slate-and-gold vault floor behind the teller counters
        drawMarbleTile(ctx, dx, dy, ts, x, y, '#696e7a', '#5b606b', '#4d525c', '#3d414a', '#858b99');
      } else {
        // Polished ivory & champagne checkerboard royal banking hall marble
        drawMarbleTile(ctx, dx, dy, ts, x, y, '#e8dfd0', '#d6c9b4', '#c2b39b', '#a89a82', '#f7f2e6');
      }
      return;
    }

    if (theme === 'shop') {
      drawPlankTile(ctx, dx, dy, ts, x, y, ['#b8834d', '#ad7742', '#c48f58'], '#6e4522', '#4a2e16', false);
      return;
    }

    if (theme === 'library') {
      if (tile === 'path') {
        // Warm dressed parchment-limestone scholar dais around Archivist Aldous
        drawMarbleTile(ctx, dx, dy, ts, x, y, '#dfd4bf', '#d2c4ab', '#bfb096', '#9e8f76', '#f2ead9');
      } else {
        // Polished walnut library parquet floorboards
        drawPlankTile(ctx, dx, dy, ts, x, y, ['#7a4d2b', '#6e4323', '#875732'], '#472a14', '#331c0c', true);
      }
      return;
    }

    if (theme === 'pet_sanctuary') {
      if (tile === 'grass') {
        // Sunlit indoor conservatory grass playpen with soft meadow blades & wood-curb border
        const h = hashCell(x, y, 53);
        ctx.fillStyle = (h & 1) === 0 ? '#6ca844' : '#639e3d';
        ctx.fillRect(dx, dy, ts + 0.5, ts + 0.5);
        ctx.fillStyle = '#84c257';
        ctx.fillRect(dx + 4 + (h % 9), dy + 5 + ((h >> 3) % 8), 3, 2);
        ctx.fillRect(dx + 18 + ((h >> 5) % 8), dy + 17 + ((h >> 7) % 8), 3, 2);
        ctx.fillStyle = '#4e822e';
        ctx.fillRect(dx + 10 + ((h >> 2) % 10), dy + 22 + ((h >> 6) % 5), 2, 2);
        // Clean cedar planter curb framing the playpen edges where grass meets lodge floor
        const isGrass = (gx: number, gy: number) => map.tiles[gy]?.[gx] === 'grass';
        ctx.fillStyle = '#6e4522';
        if (!isGrass(x, y - 1)) ctx.fillRect(dx, dy, ts, 3);
        if (!isGrass(x, y + 1)) ctx.fillRect(dx, dy + ts - 3, ts, 3);
        if (!isGrass(x - 1, y)) ctx.fillRect(dx, dy, 3, ts);
        if (!isGrass(x + 1, y)) ctx.fillRect(dx + ts - 3, dy, 3, ts);
        ctx.fillStyle = '#a36b3b';
        if (!isGrass(x, y - 1)) ctx.fillRect(dx, dy, ts, 1);
        if (!isGrass(x - 1, y)) ctx.fillRect(dx, dy, 1, ts);
      } else {
        drawPlankTile(ctx, dx, dy, ts, x, y, ['#c4925e', '#b88552', '#cf9e69'], '#784e29', '#4f3218', false);
      }
      return;
    }

    if (theme === 'salon') {
      drawMarbleTile(ctx, dx, dy, ts, x, y, '#efe2e8', '#e2cfd9', '#cfb7c4', '#b89eab', '#fcf7fa');
      return;
    }

    if (theme === 'sanctuary') {
      drawMarbleTile(ctx, dx, dy, ts, x, y, '#d5dfd2', '#c5d3c2', '#aebfa9', '#94a88f', '#ebf2e9');
      return;
    }

    if (theme === 'hall') {
      if (tile === 'stone') {
        // Warm terracotta & cream hearthstone kitchen floor tiles
        drawMarbleTile(ctx, dx, dy, ts, x, y, '#cbb59c', '#ba9f82', '#a68b6e', '#856c52', '#e0ccb6');
      } else {
        drawPlankTile(ctx, dx, dy, ts, x, y, ['#a16b3b', '#946032', '#ad7644'], '#5c381a', '#3d240f', false);
      }
      return;
    }

    if (theme === 'forge') {
      if (tile === 'path') {
        drawPlankTile(ctx, dx, dy, ts, x, y, ['#99683b', '#8c5d33', '#a67344'], '#543419', '#382210', false);
      } else if (tile === 'floor_crypt') {
        drawFlagstoneTile(ctx, dx, dy, ts, x, y, ['#474342', '#3d3938', '#524d4b'], '#696260', '#24201f');
      } else {
        drawFlagstoneTile(ctx, dx, dy, ts, x, y, ['#736d68', '#66605b', '#7d7771'], '#948d87', '#423e3b');
      }
      return;
    }

    if (theme === 'bakery') {
      if (tile === 'stone') {
        // Warm terracotta & cream hearthstone tiles near Hilda's brick ovens
        drawMarbleTile(ctx, dx, dy, ts, x, y, '#dbc3a2', '#ccb08d', '#b89b78', '#967c5c', '#f0dec2');
      } else {
        drawPlankTile(ctx, dx, dy, ts, x, y, ['#bd8953', '#b07d48', '#c9955f'], '#704824', '#4d2f16', false);
      }
      return;
    }

    if (theme === 'millhouse') {
      if (tile === 'stone') {
        // Flour-dusted grey granite millwheel foundation
        drawFlagstoneTile(ctx, dx, dy, ts, x, y, ['#8e8c87', '#82807a', '#9c9a93'], '#b8b5ad', '#54524d');
      } else {
        drawPlankTile(ctx, dx, dy, ts, x, y, ['#9c7449', '#8f683e', '#a87f52'], '#593d21', '#3b2714', false);
      }
      return;
    }

    if (theme === 'ruined_chapel') {
      if (tile === 'stone') {
        // Weathered nave flagstones with soft moss crevices
        drawFlagstoneTile(ctx, dx, dy, ts, x, y, ['#696f6b', '#5d6360', '#757a76'], '#8c948e', '#383d3a');
      } else {
        // Shadowed mossy chapel stonework
        drawFlagstoneTile(ctx, dx, dy, ts, x, y, ['#454a4a', '#3d4242', '#4f5452'], '#626966', '#252929');
      }
      return;
    }

    if (theme === 'wizard_tower') {
      if (tile === 'stone') {
        drawMarbleTile(ctx, dx, dy, ts, x, y, '#9ca8c9', '#8a96ba', '#737fa6', '#59648a', '#bec8e3');
      } else {
        drawMarbleTile(ctx, dx, dy, ts, x, y, '#292f54', '#222747', '#353d6b', '#171b33', '#3e477a');
        if (hashCell(x, y, 89) % 4 === 0) {
          ctx.fillStyle = '#fde68a';
          ctx.fillRect(dx + 14, dy + 14, 2, 2);
        }
      }
      return;
    }

    if (theme === 'knight_fortress') {
      drawFlagstoneTile(ctx, dx, dy, ts, x, y, ['#8c939e', '#7e8591', '#969da8'], '#b2b9c4', '#505661');
      return;
    }

    if (theme === 'archery_tower') {
      if (tile === 'stone') {
        drawFlagstoneTile(ctx, dx, dy, ts, x, y, ['#8c877c', '#7d786e', '#969185'], '#b0aa9d', '#545049');
      } else {
        drawPlankTile(ctx, dx, dy, ts, x, y, ['#a87848', '#9c6d3e', '#b58453'], '#614021', '#402914', true);
      }
      return;
    }

    if (theme === 'boathouse') {
      if (tile === 'stone') {
        drawFlagstoneTile(ctx, dx, dy, ts, x, y, ['#78838a', '#6b767d', '#848f96'], '#9ca7ad', '#485157');
      } else {
        drawPlankTile(ctx, dx, dy, ts, x, y, ['#99744d', '#8c6843', '#a68058'], '#543c24', '#382717', false);
      }
      return;
    }

    // guild_hall
    drawMarbleTile(ctx, dx, dy, ts, x, y, '#d9ccb8', '#cabba4', '#b5a68f', '#948671', '#ebe0cf');
  };

  // Pass 1: Draw all floor tiles & woven carpet runners
  for (let y = 0; y < map.height; y++) {
    for (let x = 0; x < map.width; x++) {
      const tile = map.tiles[y][x];
      const dx = x * ts;
      const dy = y * ts;

      if (tile === 'wall') {
        // Inside valenhold_bank, row y=5 x=4..6,9..11 are solid counter backing tiles — paint marble beneath so counters sit flush!
        if (theme === 'bank' && !isPerimeterWall(map, x, y)) {
          drawFloorForTheme(dx, dy, x, y, 'stone');
        } else if (!isPerimeterWall(map, x, y)) {
          // Paint floor underneath freestanding columns (Knight's Fortress) before drawing the column
          drawFloorForTheme(dx, dy, x, y, 'stone');
        }
        continue;
      }

      if (tile === 'bridge') {
        drawCarpetRunnerTile(ctx, map, dx, dy, ts, x, y, runnerPaletteByTheme[theme]);
      } else {
        drawFloorForTheme(dx, dy, x, y, tile);
      }
    }
  }

  // Pass 2: Room-specific inlaid floor details (Bank brass lobby inlay + vault medallion, Library study rugs, Sanctuary basin ring!)
  if (theme === 'bank') {
    // Double gilded brass inlay framing the public banking lobby
    ctx.strokeStyle = '#c4902c';
    ctx.lineWidth = 2;
    ctx.strokeRect(1.3 * ts, 5.45 * ts, (map.width - 2.6) * ts, (map.height - 6.75) * ts);
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.55)';
    ctx.lineWidth = 1;
    ctx.strokeRect(1.42 * ts, 5.57 * ts, (map.width - 2.84) * ts, (map.height - 6.99) * ts);
    // Subtle flush-inlaid muted brass octagonal floor medallion before the north vault door
    const vx = 8 * ts;
    const vy = 2.65 * ts;
    ctx.fillStyle = 'rgba(180, 142, 68, 0.14)';
    ctx.fillRect(Math.round(vx - ts * 1.1), Math.round(vy - ts * 0.45), Math.round(ts * 2.2), Math.round(ts * 0.9));
    ctx.strokeStyle = 'rgba(196, 152, 68, 0.48)';
    ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(vx - ts * 1.1) + 0.5, Math.round(vy - ts * 0.45) + 0.5, Math.round(ts * 2.2) - 1, Math.round(ts * 0.9) - 1);
    ctx.strokeStyle = 'rgba(235, 206, 128, 0.34)';
    ctx.strokeRect(Math.round(vx - ts * 0.9) + 0.5, Math.round(vy - ts * 0.32) + 0.5, Math.round(ts * 1.8) - 1, Math.round(ts * 0.64) - 1);
  } else if (theme === 'library') {
    // Cozy crimson-and-gold woven reading rugs centered neatly under west (x=3.6) & east (x=11.8) study tables
    for (const rx of [2.6, 10.8]) {
      const px = Math.round(rx * ts);
      const py = Math.round(5.6 * ts);
      const rw = Math.round(3.0 * ts);
      const rh = Math.round(2.5 * ts);
      ctx.fillStyle = '#6e1d26';
      ctx.fillRect(px, py, rw, rh);
      ctx.strokeStyle = '#d49b28';
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 3, py + 3, rw - 6, rh - 6);
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 6, py + 6, rw - 12, rh - 12);
    }
  } else if (theme === 'sanctuary') {
    // Botanical mosaic halo surrounding the central restoration basin
    ctx.strokeStyle = '#5c8a6c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse((map.width / 2) * ts, 4.5 * ts, ts * 1.9, ts * 1.3, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (theme === 'archery_tower') {
    // Painted brass shooting-line strip separating range targets from the archer stand
    ctx.fillStyle = '#c99342';
    ctx.fillRect(2 * ts, 5 * ts - 2, (map.width - 4) * ts, 3);
  } else if (theme === 'boathouse') {
    // Weathered cedar timber dock-slip curb & corner iron mooring bollards framing the indoor skiff slip (x=2..4, y=6..8)
    const sx = 2 * ts;
    const sy = 6 * ts;
    const sw = 3 * ts;
    const sh = 3 * ts;
    ctx.strokeStyle = '#3b2412';
    ctx.lineWidth = 6;
    ctx.strokeRect(sx - 2, sy - 2, sw + 4, sh + 4);
    ctx.strokeStyle = '#8c5e34';
    ctx.lineWidth = 3;
    ctx.strokeRect(sx - 2, sy - 2, sw + 4, sh + 4);
    // Corner iron mooring bollards
    for (const [bx, by] of [
      [sx - 4, sy - 4],
      [sx + sw - 2, sy - 4],
      [sx - 4, sy + sh - 2],
      [sx + sw - 2, sy + sh - 2]
    ]) {
      ctx.fillStyle = '#1c140f';
      ctx.fillRect(bx, by, 6, 6);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(bx + 1, by + 1, 4, 4);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(bx + 1, by + 1, 2, 1);
    }
  }

  // Pass 3: Architectural walls, wainscot, arched sunlit windows & soft interior ambient occlusion drop shadow
  for (let y = 0; y < map.height; y++) {
    for (let x = 0; x < map.width; x++) {
      if (map.tiles[y][x] !== 'wall') continue;
      if (theme === 'bank' && !isPerimeterWall(map, x, y)) continue;
      drawInteriorWallSegment(ctx, map, x * ts, y * ts, ts, x, y, theme);
    }
  }

  // Subtle ambient-occlusion shadow directly beneath the north interior wall
  ctx.fillStyle = 'rgba(20, 14, 10, 0.20)';
  ctx.fillRect(ts, ts, (map.width - 2) * ts, 6);
  ctx.fillStyle = 'rgba(20, 14, 10, 0.09)';
  ctx.fillRect(ts, ts + 6, (map.width - 2) * ts, 5);

  return true;
}
