import type { BuildingKind } from './scenery';
import { fillPixelEllipse, hash2d, makeCanvas, px } from './pixelArt';
import {
  AGED_WOOD,
  CANVAS_CLOTH,
  DARK_SLATE_STONE,
  FORGED_STEEL,
  GOLDEN_THATCH,
  LANTERN_GLOW,
  MOSS_GREEN,
  OAK_WOOD,
  ROYAL_LIMESTONE,
  SEA_SLATE_ROOF,
  TERRACOTTA_ROOF,
  WARM_BRASS,
  WARM_STUCCO,
  WEATHERED_STONE,
  WORLD_INK,
  WORLD_TEXEL_PER_TILE,
  WROUGHT_IRON
} from './worldPalette';

const O = WORLD_INK.primary;

/** Unified eave overhang padding in tiles on each horizontal side (8px at 32px/tile). */
export const BUILDING_EAVE_PAD_TILES = 0.25;
/** Unified bottom contact-shadow padding below every building's flush foundation plinth (4px at 32px/tile). */
export const BUILDING_BASE_PAD_PX = 4;

export type BuildingEmblemKind =
  | 'bank_vault'
  | 'forge_anvil'
  | 'shop_pouch'
  | 'mage_hat'
  | 'pet_paw'
  | 'guild_crest'
  | 'sanctuary_potion'
  | 'salon_scissors'
  | 'library_book'
  | 'knight_helm'
  | 'archery_bow'
  | 'boathouse_fish'
  | 'watchhouse_compass';

type EmblemFrameShape = 'plaque' | 'shield' | 'medallion';

interface EmblemFramePalette {
  bg: string;
  bgInner?: string;
  trim: string;
  trimHi?: string;
  rivet?: string;
}

interface EmblemSpec {
  shape: EmblemFrameShape;
  padX: number;
  padTop: number;
  padBottom: number;
  frame: EmblemFramePalette;
  rows: string[];
  palette: Record<string, string>;
}

export const BUILDING_EMBLEM_BY_KIND: Record<BuildingKind, BuildingEmblemKind> = {
  cottage_bank: 'bank_vault',
  cottage_forge: 'forge_anvil',
  cottage_shop: 'shop_pouch',
  tower_wizard: 'mage_hat',
  cottage_pet_sanctuary: 'pet_paw',
  cottage_thatch: 'guild_crest',
  cottage_sanctuary: 'sanctuary_potion',
  cottage_salon: 'salon_scissors',
  cottage_library: 'library_book',
  fortress_knight: 'knight_helm',
  tower_archery: 'archery_bow',
  cottage_boathouse: 'boathouse_fish',
  cottage_watchhouse: 'watchhouse_compass'
};

export const BUILDING_EMBLEMS: Record<BuildingEmblemKind, EmblemSpec> = {
  // Valenhold Royal Bank: stacked gleaming gold coins & ornate golden treasury vault key
  bank_vault: {
    shape: 'plaque',
    padX: 3,
    padTop: 2,
    padBottom: 2,
    frame: {
      bg: '#18294a',
      bgInner: '#1f3661',
      trim: WARM_BRASS.lit,
      trimHi: WARM_BRASS.hi,
      rivet: WARM_BRASS.hi
    },
    rows: [
      '..YYYY.....YYYY.....',
      '.YyyyyY...Y....Y....',
      '.dYYYYd...Y.yy.YYYYY',
      '.YyyyyY...Y....Y.Y.Y',
      '.dYYYYd....YYYY..Y.Y',
      '.dmmmmd.............',
      '..dddd..............'
    ],
    palette: {
      y: WARM_BRASS.hi,
      Y: WARM_BRASS.lit,
      m: WARM_BRASS.mid,
      d: WARM_BRASS.deep
    }
  },

  // Ironhearth Forge: forged steel blacksmith anvil & poised smithing hammer with ember sparks
  forge_anvil: {
    shape: 'plaque',
    padX: 2,
    padTop: 2,
    padBottom: 2,
    frame: {
      bg: '#231612',
      bgInner: '#301d17',
      trim: WARM_BRASS.mid,
      trimHi: WARM_BRASS.lit,
      rivet: LANTERN_GLOW.ember
    },
    rows: [
      '.......HHHHH......',
      '.......HSSShww....',
      '.....e.hhhhh.ww...',
      '...E..........ww..',
      '..HHHHHHHHHHH.....',
      'hHSSSSSSSSSSSH....',
      '..ddddSSSSSSd.....',
      '.....dSSSSd.......',
      '....ddSSSSdd......',
      '...dSSSSSSSSd.....',
      '..dddddddddddd....'
    ],
    palette: {
      H: FORGED_STEEL.hi,
      S: FORGED_STEEL.lit,
      h: FORGED_STEEL.mid,
      d: FORGED_STEEL.deep,
      w: OAK_WOOD.lit,
      e: LANTERN_GLOW.ember,
      E: LANTERN_GLOW.bright
    }
  },

  // Bram's Provisioner Shop: tied leather merchant coin pouch & stacked trade coins
  shop_pouch: {
    shape: 'plaque',
    padX: 2,
    padTop: 2,
    padBottom: 2,
    frame: {
      bg: '#591614',
      bgInner: '#731e1b',
      trim: WARM_BRASS.lit,
      trimHi: WARM_BRASS.hi,
      rivet: WARM_BRASS.hi
    },
    rows: [
      '.....kllk.........',
      '....klLLlk........',
      '.....rrrr.........',
      '....kLLLLk........',
      '...kLLYYLLk.......',
      '..kLLYyyYLLk......',
      '..kLLYYYYLLk.YYYY.',
      '..kLLlYYlLLkYyyyyY',
      '...kLLLLLLk.dYYYYd',
      '....kmmmmk..YyyyyY',
      '.....kkkk....dddd.'
    ],
    palette: {
      k: OAK_WOOD.deep,
      m: OAK_WOOD.mid,
      l: OAK_WOOD.lit,
      L: OAK_WOOD.glint,
      r: '#dc2626',
      y: WARM_BRASS.hi,
      Y: WARM_BRASS.lit,
      d: WARM_BRASS.deep
    }
  },

  // Arcane Wizard Spire: pointed starry indigo wizard hat & sparkling cyan arcane star
  mage_hat: {
    shape: 'shield',
    padX: 2,
    padTop: 2,
    padBottom: 2,
    frame: {
      bg: '#19143b',
      bgInner: '#241e54',
      trim: '#7dd3fc',
      trimHi: '#e0f2fe',
      rivet: WARM_BRASS.hi
    },
    rows: [
      '........bbb.....',
      '.......bBBbb....',
      '..c...bBBBBb....',
      '.cCc..bBBhBb....',
      '..c..bBBBBb.....',
      '.....bBBBBb.....',
      '....bBBBBBBb....',
      '....bYYYYYYb....',
      '...bBYYyyYYBb...',
      '..bBBBBBBBBBBb..',
      '.bBBBBBBBBBBBBb.',
      '..bbbbbbbbbbbb..'
    ],
    palette: {
      b: '#243063',
      B: '#4f65c4',
      h: '#818cf8',
      Y: WARM_BRASS.lit,
      y: WARM_BRASS.hi,
      c: '#38bdf8',
      C: '#e0f2fe'
    }
  },

  // Valenhold Pet Sanctuary Barn: carved golden animal paw print medallion
  pet_paw: {
    shape: 'medallion',
    padX: 2,
    padTop: 2,
    padBottom: 2,
    frame: {
      bg: '#174024',
      bgInner: '#215732',
      trim: WARM_BRASS.lit,
      trimHi: WARM_BRASS.hi
    },
    rows: [
      '.....YY..YY.....',
      '....YyyYYyyY....',
      '..YY.YY..YY.YY..',
      '.YyyY......YyyY.',
      '..YY..YYYY..YY..',
      '.....YyyyyY.....',
      '....YyyyyyyY....',
      '....YyyYYyyY....',
      '....YYd..dYY....',
      '.....d....d.....'
    ],
    palette: {
      y: WARM_BRASS.hi,
      Y: WARM_BRASS.lit,
      d: WARM_BRASS.dark
    }
  },

  // Adventurers' Guild Hall: crossed steel broadswords & golden guild star crest
  guild_crest: {
    shape: 'shield',
    padX: 2,
    padTop: 2,
    padBottom: 2,
    frame: {
      bg: '#52110f',
      bgInner: '#6e1916',
      trim: WARM_BRASS.lit,
      trimHi: WARM_BRASS.hi
    },
    rows: [
      '.HH..........HH.',
      '.HSS........SSH.',
      '..HSS......SSH..',
      '...HSS.yy.SSH...',
      '....SSYyyYSS....',
      '.....SYYYYYS....',
      '....SSYyyYSS....',
      '...YSS.yy.SSY...',
      '..YYwY....YwYY..',
      '.Y.w........w.Y.',
      '..Y..........Y..'
    ],
    palette: {
      H: FORGED_STEEL.hi,
      S: FORGED_STEEL.mid,
      Y: WARM_BRASS.lit,
      y: WARM_BRASS.hi,
      w: OAK_WOOD.mid
    }
  },

  // Sanctuary Chapel & Apothecary: corked glowing emerald healing potion flask
  sanctuary_potion: {
    shape: 'medallion',
    padX: 2,
    padTop: 2,
    padBottom: 2,
    frame: {
      bg: '#0f3623',
      bgInner: '#174d32',
      trim: '#4ade80',
      trimHi: '#bbf7d0'
    },
    rows: [
      '......cccc......',
      '.....gwwwwg.....',
      '......g..g......',
      '.....gg..gg.....',
      '....gGGGGGGg....',
      '...gGllGGwGGg...',
      '...gGlGGwwwGg...',
      '...gGGGGGwGGg...',
      '...gGeeeeeeGg...',
      '....gGeeeeGg....',
      '.....gggggg.....'
    ],
    palette: {
      c: OAK_WOOD.lit,
      w: '#f0fdf4',
      g: '#bbf7d0',
      l: '#a7f3d0',
      G: '#34d399',
      e: '#059669'
    }
  },

  // Mira's Royal Salon & Boutique: open gleaming steel & gold salon scissors with pink sparkle
  salon_scissors: {
    shape: 'medallion',
    padX: 2,
    padTop: 2,
    padBottom: 2,
    frame: {
      bg: '#42143a',
      bgInner: '#591c4f',
      trim: '#f9a8d4',
      trimHi: '#fff1f7'
    },
    rows: [
      '..H....p.....H..',
      '..HS..pWp...SH..',
      '...HS..p...SH...',
      '....HS....SH....',
      '.....HS..SH.....',
      '......HYYH......',
      '.....dY..Yd.....',
      '...YYd....dYY...',
      '..Y..Y....Y..Y..',
      '..Y..Y....Y..Y..',
      '...YY......YY...'
    ],
    palette: {
      H: FORGED_STEEL.hi,
      S: FORGED_STEEL.mid,
      Y: WARM_BRASS.lit,
      d: WARM_BRASS.dark,
      p: '#f472b6',
      W: '#ffffff'
    }
  },

  // Valenhold Grand Library: open illuminated hardcover tome with ribbon bookmark
  library_book: {
    shape: 'plaque',
    padX: 2,
    padTop: 2,
    padBottom: 2,
    frame: {
      bg: '#16323d',
      bgInner: '#1f4554',
      trim: WARM_BRASS.lit,
      trimHi: WARM_BRASS.hi,
      rivet: WARM_BRASS.hi
    },
    rows: [
      '..pppppp....pppppp..',
      '.rPpppppP..PpppppPr.',
      '.rPpiiipP..PpiiipPr.',
      '.rPpppppP..PpppppPr.',
      '.rPpiippP..PpiippPr.',
      '.rPpppppP..PpppppPr.',
      '.rPpiiipP..PpiiipPr.',
      '.rPppppppddppppppPr.',
      '.rrrrrrrrddrrrrrrrr.',
      '..dddddddrrydddddd..',
      '.........rr.........'
    ],
    palette: {
      P: WARM_STUCCO.hi,
      p: WARM_STUCCO.lit,
      i: '#7c6548',
      d: '#4f3a24',
      r: '#b91c1c',
      y: WARM_BRASS.hi
    }
  },

  // Knights' Vanguard Bastion: polished steel visored knight's greathelm with crimson plume
  knight_helm: {
    shape: 'shield',
    padX: 2,
    padTop: 2,
    padBottom: 2,
    frame: {
      bg: '#1b2638',
      bgInner: '#25354f',
      trim: WARM_BRASS.lit,
      trimHi: WARM_BRASS.hi
    },
    rows: [
      '.......rrrr.......',
      '......rRRRRr......',
      '.....rRRrrRRr.....',
      '......YYYYYY......',
      '....HHSSSSSSdd....',
      '...HHSSSSSSSSdd...',
      '...HSSYYYYYYSSd...',
      '...HS.kkkkkk.Sd...',
      '...HSSSYkkYSSSd...',
      '...HSS.SkkS.SSd...',
      '....HSSSkkSSSd....',
      '.....HSSSSSSd.....',
      '......dddddd......'
    ],
    palette: {
      r: '#991b1b',
      R: '#ef4444',
      Y: WARM_BRASS.lit,
      H: FORGED_STEEL.hi,
      S: FORGED_STEEL.lit,
      d: FORGED_STEEL.dark,
      k: '#0f172a'
    }
  },

  // Rangers' Archery Watchtower: curved sunlit oak recurve bow & nocked emerald-fletched arrow
  archery_bow: {
    shape: 'shield',
    padX: 2,
    padTop: 2,
    padBottom: 2,
    frame: {
      bg: '#13361f',
      bgInner: '#1b4a2b',
      trim: WARM_BRASS.lit,
      trimHi: WARM_BRASS.hi
    },
    rows: [
      '.......WWW........',
      '......s..WW.......',
      '......s...WW......',
      '......s....WW..S..',
      '..GG..s....WW.HSS.',
      '.gggwwwwwwwwwwHSSS',
      '..GG..s....WW.HSS.',
      '......s....WW..S..',
      '......s...WW......',
      '......s..WW.......',
      '.......WWW........'
    ],
    palette: {
      W: OAK_WOOD.hi,
      w: OAK_WOOD.lit,
      s: CANVAS_CLOTH.hi,
      G: '#4ade80',
      g: '#22c55e',
      H: FORGED_STEEL.hi,
      S: FORGED_STEEL.mid
    }
  },

  // Barnaby's Lakeside Boathouse: leaping silver-teal fish with dorsal fin & forked tail
  boathouse_fish: {
    shape: 'plaque',
    padX: 2,
    padTop: 2,
    padBottom: 2,
    frame: {
      bg: '#12324a',
      bgInner: '#1a4563',
      trim: WARM_BRASS.lit,
      trimHi: WARM_BRASS.hi,
      rivet: '#7dd3fc'
    },
    rows: [
      '........ttt.......',
      '.tt...ttTTTtt.....',
      '.tTt.tTTSSSSSt....',
      '..tTttTSSSSkSSt...',
      '..tTTTTSSSSSSStt..',
      '..tTttTTSSSSSSt...',
      '.tTt.tTTtSSSSt....',
      '.tt...tt..ttt.....',
      '..........tt......'
    ],
    palette: {
      t: '#0284c7',
      T: '#38bdf8',
      S: '#e0f2fe',
      k: '#0f172a'
    }
  },

  // Starfall Coastal Watchhouse: radiant golden Starfall compass rose beacon star
  watchhouse_compass: {
    shape: 'medallion',
    padX: 2,
    padTop: 2,
    padBottom: 2,
    frame: {
      bg: '#10273d',
      bgInner: '#173857',
      trim: WARM_BRASS.lit,
      trimHi: WARM_BRASS.hi
    },
    rows: [
      '.......yy.......',
      '.......YY.......',
      '...c..yYYy..c...',
      '....ccYYYYcc....',
      '.....cYwwYc.....',
      '.yyYYYYwwYYYYyy.',
      '.yyYYYYwwYYYYyy.',
      '.....cYwwYc.....',
      '....ccYYYYcc....',
      '...c..yYYy..c...',
      '.......YY.......',
      '.......yy.......'
    ],
    palette: {
      w: LANTERN_GLOW.core,
      y: WARM_BRASS.hi,
      Y: WARM_BRASS.lit,
      c: '#7dd3fc'
    }
  }
};

function drawPixelIcon(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  rows: string[],
  palette: Record<string, string>
): void {
  for (let ry = 0; ry < rows.length; ry++) {
    const row = rows[ry];
    for (let rx = 0; rx < row.length; rx++) {
      const ch = row[rx];
      if (ch === '.' || ch === ' ') continue;
      const col = palette[ch];
      if (col) px(ctx, x0 + rx, y0 + ry, col, 1, 1);
    }
  }
}

/**
 * Renders a sculpted 32px/tile architectural logo emblem (plaque, heraldic shield, or medallion)
 * with crisp 1px world ink, beveled trim, and a handcrafted pixel-art themed icon — zero text banners.
 */
function drawThemedLogo(ctx: CanvasRenderingContext2D, centerX: number, topY: number, kind: BuildingEmblemKind): void {
  const spec = BUILDING_EMBLEMS[kind];
  const iconH = spec.rows.length;
  const iconW = spec.rows[0]?.length ?? 12;
  const boardW = iconW + spec.padX * 2;
  const boardH = iconH + spec.padTop + spec.padBottom;
  const bx = Math.round(centerX - boardW / 2);
  const by = Math.round(topY);
  const { frame } = spec;
  const trimHi = frame.trimHi ?? frame.trim;

  if (spec.shape === 'shield') {
    // Heraldic crest shield with straight crest crown and gently tapered lower point
    const taperRows = 4;
    for (let r = 0; r < boardH; r++) {
      const distFromBottom = boardH - 1 - r;
      const inset = distFromBottom < taperRows ? taperRows - distFromBottom : 0;
      const rx = bx + inset;
      const rw = boardW - inset * 2;
      const y = by + r;
      px(ctx, rx - 1, y, O, rw + 2, 1);
      if (r === 0) px(ctx, rx, y - 1, O, rw, 1);
      if (r === boardH - 1) {
        px(ctx, rx, y + 1, O, rw, 1);
        px(ctx, rx, y + 2, 'rgba(18, 13, 10, 0.30)', rw, 1);
      }
      px(ctx, rx, y, frame.trim, rw, 1);
      if (r === 0) px(ctx, rx + 1, y, trimHi, Math.max(1, rw - 2), 1);
      if (r > 0 && r < boardH - 1 && rw > 2) {
        px(ctx, rx + 1, y, r < Math.floor(boardH * 0.5) && frame.bgInner ? frame.bgInner : frame.bg, rw - 2, 1);
      }
    }
    px(ctx, bx + 1, by + 1, 'rgba(10, 8, 6, 0.28)', boardW - 2, 1);
  } else if (spec.shape === 'medallion') {
    // Rounded architectural medallion with chamfered 2px corners & recessed jewel well
    for (let r = 0; r < boardH; r++) {
      const inset =
        r === 0 || r === boardH - 1 ? 3 : r === 1 || r === boardH - 2 ? 1 : 0;
      const rx = bx + inset;
      const rw = boardW - inset * 2;
      const y = by + r;
      px(ctx, rx - 1, y, O, rw + 2, 1);
      if (r === 0) px(ctx, rx, y - 1, O, rw, 1);
      if (r === boardH - 1) {
        px(ctx, rx, y + 1, O, rw, 1);
        px(ctx, rx, y + 2, 'rgba(18, 13, 10, 0.30)', rw, 1);
      }
      px(ctx, rx, y, frame.trim, rw, 1);
      if (r === 0) px(ctx, rx + 1, y, trimHi, Math.max(1, rw - 2), 1);
      if (r > 0 && r < boardH - 1 && rw > 2) {
        px(ctx, rx + 1, y, r < Math.floor(boardH * 0.45) && frame.bgInner ? frame.bgInner : frame.bg, rw - 2, 1);
      }
    }
    px(ctx, bx + 2, by + 1, 'rgba(10, 8, 6, 0.25)', boardW - 4, 1);
  } else {
    // Chamfered riveted fascia plaque (matches forged iron / oak / marble storefronts)
    px(ctx, bx, by + boardH + 1, 'rgba(18, 13, 10, 0.34)', boardW + 1, 1);
    px(ctx, bx - 1, by, O, boardW + 2, boardH);
    px(ctx, bx, by - 1, O, boardW, boardH + 2);
    px(ctx, bx, by, frame.trim, boardW, boardH);
    px(ctx, bx + 1, by + 1, frame.bg, boardW - 2, boardH - 2);
    if (frame.bgInner) {
      px(ctx, bx + 1, by + 2, frame.bgInner, boardW - 2, Math.max(1, Math.floor((boardH - 4) * 0.5)));
    }
    px(ctx, bx + 1, by, trimHi, boardW - 2, 1);
    px(ctx, bx + 1, by + 1, 'rgba(10, 8, 6, 0.28)', boardW - 2, 1);
    const rv = frame.rivet ?? frame.trim;
    px(ctx, bx + 1, by + 1, rv, 1, 1);
    px(ctx, bx + boardW - 2, by + 1, rv, 1, 1);
    px(ctx, bx + 1, by + boardH - 2, rv, 1, 1);
    px(ctx, bx + boardW - 2, by + boardH - 2, rv, 1, 1);
  }

  drawPixelIcon(ctx, bx + spec.padX, by + spec.padTop, spec.rows, spec.palette);
}

/**
 * Tight, grounded architectural contact shadow + subtle directional south-east cast shadow
 * hugging straight along a building's flush foundation line (y = canvasH - BUILDING_BASE_PAD_PX).
 */
function drawBaseShadow(ctx: CanvasRenderingContext2D, cx: number, y: number, rx: number): void {
  const left = Math.round(cx - rx + 1);
  const w = Math.max(8, Math.round(rx * 2 - 2));
  px(ctx, left, y - 1, 'rgba(18, 13, 10, 0.36)', w, 2);
  px(ctx, left + 2, y + 1, 'rgba(18, 13, 10, 0.22)', w, 1);
  px(ctx, left + 4, y + 2, 'rgba(18, 13, 10, 0.11)', Math.max(4, w - 2), 1);
}

/** Paint hand-cut staggered ashlar stone courses with top-left sunlit bevels, cool right shade, and optional mortar moss. */
function fillAshlarWall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  pal: { base: string; lit: string; dark: string; mortar: string; hi?: string },
  courseH = 5,
  blockW = 10,
  mossy = false
): void {
  px(ctx, x, y, pal.base, w, h);
  // Under-eave contact shadow
  px(ctx, x, y, pal.dark, w, Math.min(3, h));
  // Subtle directional top-left daylight across facade
  px(ctx, x, y + 3, 'rgba(255, 248, 228, 0.09)', Math.floor(w * 0.35), Math.max(0, h - 3));
  px(ctx, x + Math.floor(w * 0.74), y + 3, 'rgba(18, 13, 10, 0.14)', Math.ceil(w * 0.26), Math.max(0, h - 3));

  for (let cy = y + courseH; cy < y + h; cy += courseH) {
    px(ctx, x, cy, pal.mortar, w, 1);
    const rowIdx = Math.floor((cy - y) / courseH);
    const offset = (rowIdx % 2) * Math.floor(blockW / 2);
    for (let cx = x + offset; cx < x + w; cx += blockW) {
      if (cx > x && cx < x + w - 1) {
        px(ctx, cx, cy - courseH + 1, pal.mortar, 1, courseH - 1);
      }
      const tone = hash2d(cx, cy, 41) % 4;
      const bw = Math.min(blockW - 2, x + w - cx - 1);
      if (bw > 2) {
        if (tone === 0) {
          px(ctx, cx + 1, cy - courseH + 1, pal.lit, bw, 1);
          if (pal.hi && cx < x + w * 0.45) px(ctx, cx + 1, cy - courseH + 1, pal.hi, Math.max(1, bw - 3), 1);
        } else if (tone === 2) {
          px(ctx, cx + 1, cy - 1, pal.dark, bw, 1);
        } else if (tone === 3 && courseH >= 5) {
          // Subtle individual stone value shift so walls feel hand-dressed rather than flat wallpaper
          px(ctx, cx + 1, cy - courseH + 2, pal.dark, bw, Math.max(1, courseH - 3));
        }
        if (mossy && cy >= y + h - courseH * 2 && hash2d(cx, cy, 97) % 5 === 0) {
          px(ctx, cx + 1, cy, MOSS_GREEN.dark, Math.min(4, bw), 1);
          px(ctx, cx + 2, cy - 1, MOSS_GREEN.mid, Math.min(2, bw - 1), 1);
        }
      }
    }
  }
}

/** Paint sun-warmed wattle-and-daub plaster with directional top-left warmth, subtle aged mottling, and eave shadow. */
function fillPlasterWall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  pal: { deep: string; dark: string; mid: string; lit: string; hi: string } = WARM_STUCCO
): void {
  px(ctx, x, y, pal.mid, w, h);
  px(ctx, x, y, pal.lit, Math.floor(w * 0.36), h);
  px(ctx, x + Math.floor(w * 0.74), y, pal.dark, Math.ceil(w * 0.26), h);
  // Eave overhang cast shadow band
  px(ctx, x, y, pal.deep, w, Math.min(2, h));
  px(ctx, x, y + 2, pal.dark, w, Math.min(3, Math.max(0, h - 2)));
  // Handcrafted tactile plaster freckles
  for (let i = 0; i < 18; i++) {
    const sx = x + 2 + (hash2d(i, x, 311) % Math.max(1, w - 5));
    const sy = y + 5 + (hash2d(i, y, 353) % Math.max(1, h - 8));
    const sw = 2 + (hash2d(i, sx, 389) % 4);
    const col = sx < x + w * 0.45 ? pal.hi : pal.dark;
    px(ctx, sx, sy, col, Math.min(sw, x + w - sx - 1), 1);
  }
}

/** Draw an organic multi-puff 32px/tile garden shrub blending building corners straight into meadow grass. */
function drawClusteredShrub(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  bloomA?: string,
  bloomB?: string
): void {
  px(ctx, cx - 6, baseY - 1, 'rgba(18, 13, 10, 0.28)', 12, 2);
  // Sculpted 3-lobe pixel bush silhouette with 1px foliage ink
  fillPixelEllipse(ctx, cx - 3, baseY - 3, 4, 3, WORLD_INK.foliage);
  fillPixelEllipse(ctx, cx + 3, baseY - 3, 4, 3, WORLD_INK.foliage);
  fillPixelEllipse(ctx, cx, baseY - 4, 5, 4, WORLD_INK.foliage);
  fillPixelEllipse(ctx, cx - 3, baseY - 3, 3, 2, MOSS_GREEN.dark);
  fillPixelEllipse(ctx, cx + 3, baseY - 3, 3, 2, MOSS_GREEN.deep);
  fillPixelEllipse(ctx, cx, baseY - 4, 4, 3, MOSS_GREEN.mid);
  px(ctx, cx - 3, baseY - 6, MOSS_GREEN.lit, 4, 2);
  px(ctx, cx - 2, baseY - 7, MOSS_GREEN.hi, 2, 1);
  px(ctx, cx + 2, baseY - 5, MOSS_GREEN.lit, 2, 1);
  if (bloomA) px(ctx, cx - 3, baseY - 5, bloomA, 2, 1);
  if (bloomB) px(ctx, cx + 2, baseY - 4, bloomB, 2, 1);
}

/** Draw a detailed 32px/tile mullioned glass window with warm glow, shutters, and optional flowerbox. */
function drawDetailWindow(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  w: number,
  h: number,
  pal: { glass: string; glow: string; frame: string; shutter?: string; flowers?: string[] }
): void {
  px(ctx, wx, wy + h + 1, 'rgba(18, 13, 10, 0.24)', w + 1, 2);
  if (pal.shutter) {
    px(ctx, wx - 4, wy + 1, O, 4, h - 2);
    px(ctx, wx - 3, wy + 2, pal.shutter, 2, h - 4);
    px(ctx, wx - 3, wy + 2, 'rgba(255,255,255,0.16)', 1, h - 4);
    px(ctx, wx + w, wy + 1, O, 4, h - 2);
    px(ctx, wx + w + 1, wy + 2, pal.shutter, 2, h - 4);
    px(ctx, wx + w + 2, wy + 2, 'rgba(12,10,8,0.22)', 1, h - 4);
  }
  px(ctx, wx, wy, O, w, h);
  px(ctx, wx + 1, wy + 1, pal.frame, w - 2, h - 2);
  px(ctx, wx + 2, wy + 2, pal.glass, w - 4, h - 4);
  // Top-left warm specular highlight & hearth glow
  px(
    ctx,
    wx + 2,
    wy + 2,
    pal.glow,
    Math.max(2, Math.floor((w - 4) * 0.48)),
    Math.max(2, Math.floor((h - 4) * 0.48))
  );
  // Crisp 1px wooden cross muntins
  px(ctx, wx + Math.floor(w / 2), wy + 1, pal.frame, 1, h - 2);
  px(ctx, wx + 1, wy + Math.floor(h / 2), pal.frame, w - 2, 1);
  // Carved timber sill
  px(ctx, wx - 1, wy + h - 1, O, w + 2, 3);
  px(ctx, wx, wy + h, OAK_WOOD.lit, w, 1);
  if (pal.flowers && pal.flowers.length > 0) {
    px(ctx, wx - 1, wy + h - 2, MOSS_GREEN.dark, w + 2, 2);
    px(ctx, wx, wy + h - 3, MOSS_GREEN.mid, w, 2);
    for (let i = 0; i < pal.flowers.length; i++) {
      const fx = wx + 1 + Math.floor((i * Math.max(1, w - 3)) / Math.max(1, pal.flowers.length - 1));
      px(ctx, fx, wy + h - 3, pal.flowers[i], 2, 1);
    }
  }
}

/** Draw an arched lancet stained-glass window (Bank, Wizard Spire, Chapel, Library, Salon). */
function drawArchedWindow(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  w: number,
  h: number,
  colors: [string, string, string],
  frame: string = WEATHERED_STONE.dark
): void {
  px(ctx, wx + 2, wy, O, w - 4, 1);
  px(ctx, wx + 1, wy + 1, O, w - 2, 2);
  px(ctx, wx, wy + 2, O, w, h - 2);
  px(ctx, wx + 2, wy + 1, frame, w - 4, 2);
  px(ctx, wx + 1, wy + 2, frame, w - 2, h - 3);
  const iw = Math.max(2, w - 4);
  const ih = Math.max(2, h - 4);
  px(ctx, wx + 2, wy + 2, colors[0], iw, ih);
  px(ctx, wx + 2, wy + 2, colors[1], Math.max(2, Math.floor(iw * 0.55)), Math.max(2, Math.floor(ih * 0.52)));
  px(ctx, wx + Math.floor(w / 2), wy + Math.floor(h * 0.45), colors[2], Math.max(1, Math.floor(iw * 0.45)), Math.max(2, Math.floor(ih * 0.38)));
  // Crisp lead lattice
  px(ctx, wx + Math.floor(w / 2), wy + 2, O, 1, ih);
  px(ctx, wx + 2, wy + Math.floor(h * 0.55), O, iw, 1);
  px(ctx, wx - 1, wy + h - 1, O, w + 2, 2);
  px(ctx, wx, wy + h - 1, WEATHERED_STONE.lit, w, 1);
}

/** Draw a sturdy 32px/tile arched medieval wooden/bronze entrance door with recessed porch & stone threshold flush at baseY. */
function drawEntranceDoor(
  ctx: CanvasRenderingContext2D,
  dx: number,
  dy: number,
  w: number,
  h: number,
  pal: { frame: string; wood: string; woodLit: string; woodDark: string; metal: string },
  doubleDoor = false
): void {
  px(ctx, dx + 2, dy, O, w - 4, 1);
  px(ctx, dx + 1, dy + 1, O, w - 2, 2);
  px(ctx, dx, dy + 2, O, w, h - 2);
  px(ctx, dx + 1, dy + 2, pal.frame, w - 2, h - 3);
  px(ctx, dx + 2, dy + 1, pal.frame, w - 4, 2);
  // Recessed inner porch arch shadow for 3/4 depth
  px(ctx, dx + 2, dy + 2, '#17100b', w - 4, 2);
  px(ctx, dx + 3, dy + 4, pal.wood, w - 6, h - 5);
  px(ctx, dx + 3, dy + 4, pal.woodLit, 2, h - 6);
  px(ctx, dx + 3, dy + 4, 'rgba(14, 10, 7, 0.28)', w - 6, 2);
  // Vertical plank grooves
  for (let gx = dx + 6; gx < dx + w - 4; gx += 3) {
    px(ctx, gx, dy + 4, pal.woodDark, 1, h - 5);
  }
  if (doubleDoor) {
    px(ctx, dx + Math.floor(w / 2), dy + 4, O, 1, h - 5);
    px(ctx, dx + Math.floor(w / 2) - 3, dy + Math.floor(h * 0.58), pal.metal, 2, 2);
    px(ctx, dx + Math.floor(w / 2) + 2, dy + Math.floor(h * 0.58), pal.metal, 2, 2);
  } else {
    px(ctx, dx + w - 6, dy + Math.floor(h * 0.56), pal.metal, 2, 2);
  }
  // Forged hinge straps
  px(ctx, dx + 3, dy + Math.floor(h * 0.34), pal.metal, 4, 1);
  px(ctx, dx + 3, dy + Math.floor(h * 0.72), pal.metal, 4, 1);
  if (doubleDoor) {
    px(ctx, dx + w - 7, dy + Math.floor(h * 0.34), pal.metal, 4, 1);
    px(ctx, dx + w - 7, dy + Math.floor(h * 0.72), pal.metal, 4, 1);
  }
  // Grounded cut-stone threshold apron matching WEATHERED_STONE stepping stones
  px(ctx, dx - 2, dy + h - 2, O, w + 4, 3);
  px(ctx, dx - 1, dy + h - 1, WEATHERED_STONE.hi, w + 2, 1);
  px(ctx, dx - 1, dy + h, WEATHERED_STONE.mid, w + 2, 1);
}

/**
 * Paint a hand-sculpted 32px/tile sloped shingle/slate/thatch roof with crisp 1px world ink,
 * top-left directional daylight, staggered individual shingle bevels, timber ridge, and exposed rafter tails.
 */
function drawSlopedRoof(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  w: number,
  h: number,
  taper: number,
  pal: { base: string; lit: string; dark: string; ridge: string; eave: string; hi?: string },
  options?: { rafterColor?: string; mossAccents?: boolean }
): void {
  // Grounded under-eave cast shadow onto the facade below
  px(ctx, x0 + 3, y0 + h + 1, 'rgba(18, 13, 10, 0.36)', Math.max(4, w - 6), 3);
  px(ctx, x0 + 5, y0 + h + 4, 'rgba(18, 13, 10, 0.16)', Math.max(4, w - 10), 2);

  for (let row = 0; row < h; row++) {
    const frac = 1 - row / Math.max(1, h - 1);
    const inset = Math.round(taper * frac);
    const rx = x0 + inset;
    const rw = w - inset * 2;
    const ry = y0 + row;
    // Crisp 1px world ink outline matching all 32px/tile world props
    px(ctx, rx - 1, ry, O, rw + 2, 1);
    if (row === 0 || row === h - 1) continue;
    const baseCol = row < 4 ? pal.lit : row > h - 5 ? pal.dark : pal.base;
    px(ctx, rx, ry, baseCol, rw, 1);
    // Directional top-left sunlit slope & cool shaded right slope
    px(ctx, rx, ry, 'rgba(255, 250, 228, 0.12)', Math.max(2, Math.floor(rw * 0.36)), 1);
    px(ctx, rx + Math.floor(rw * 0.72), ry, 'rgba(14, 18, 26, 0.18)', Math.max(2, Math.ceil(rw * 0.28)), 1);
    // Hand-sculpted staggered shingle courses every 4px
    if (row % 4 === 0 && row > 2 && row < h - 2) {
      px(ctx, rx + 1, ry, pal.dark, rw - 2, 1);
      const shift = (Math.floor(row / 4) % 2) * 3;
      for (let sx = rx + 2 + shift; sx < rx + rw - 3; sx += 6) {
        const hiCol = sx < x0 + w * 0.5 && pal.hi ? pal.hi : pal.lit;
        px(ctx, sx, ry - 2, hiCol, 3, 1);
        px(ctx, sx + 3, ry - 2, pal.dark, 1, 2);
        if (options?.mossAccents && hash2d(sx, ry, 71) % 13 === 0) {
          px(ctx, sx + 1, ry - 1, MOSS_GREEN.mid, 2, 1);
        }
      }
    }
  }

  // Carved ridge cap beam
  const topW = w - taper * 2;
  px(ctx, x0 + taper - 2, y0 - 1, O, topW + 4, 4);
  px(ctx, x0 + taper - 1, y0, pal.ridge, topW + 2, 2);
  px(ctx, x0 + taper - 1, y0, 'rgba(255, 250, 224, 0.24)', topW + 2, 1);

  // Overhanging timber eave fascia + exposed rafter tails
  px(ctx, x0 - 1, y0 + h - 1, O, w + 2, 4);
  px(ctx, x0, y0 + h, pal.eave, w, 2);
  px(ctx, x0, y0 + h, 'rgba(255, 248, 224, 0.20)', w, 1);
  if (options?.rafterColor) {
    for (let rx = x0 + 6; rx < x0 + w - 6; rx += 12) {
      px(ctx, rx, y0 + h + 2, O, 3, 2);
      px(ctx, rx + 1, y0 + h + 2, options.rafterColor, 1, 1);
    }
  }
}

/** Draw a scalloped striped cloth market awning with warm highlight and cast shadow. */
function drawStripedAwning(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  w: number,
  h: number,
  colA: string,
  colB: string
): void {
  px(ctx, ax, ay + h + 2, 'rgba(18, 13, 10, 0.28)', w, 2);
  px(ctx, ax - 1, ay - 1, O, w + 2, h + 2);
  const stripeW = 4;
  for (let sx = 0; sx < w; sx++) {
    const isA = Math.floor(sx / stripeW) % 2 === 0;
    const col = isA ? colA : colB;
    px(ctx, ax + sx, ay, col, 1, h);
    if (isA) px(ctx, ax + sx, ay, 'rgba(255,255,255,0.22)', 1, 2);
    px(ctx, ax + sx, ay + h - 2, 'rgba(20,12,8,0.28)', 1, 2);
  }
  for (let sx = 0; sx < w; sx += stripeW) {
    px(ctx, ax + sx + 1, ay + h + 1, O, stripeW - 2, 2);
    px(ctx, ax + sx + 1, ay + h, Math.floor(sx / stripeW) % 2 === 0 ? colA : colB, stripeW - 2, 2);
  }
}

/**
 * Builds all 13 genuinely unique, non-clone architectural town & landmark buildings
 * locked natively to WORLD_TEXEL_PER_TILE (32px/tile) using the shared Lutik World Material Palette.
 *
 * Exact horizontal footprint math (with BUILDING_EAVE_PAD_TILES = 0.25 = 8px each side):
 * - 3x2 cottages & towers -> 112px wide (3.5 * 32)
 * - 4x2 fortress_knight   -> 144px wide (4.5 * 32)
 * - 5x2 cottage_bank      -> 176px wide (5.5 * 32)
 * Every building seats its solid stone/timber foundation flush at y = height - BUILDING_BASE_PAD_PX (4px).
 */
export function buildUniqueBuildings(): Map<BuildingKind, HTMLCanvasElement> {
  const map = new Map<BuildingKind, HTMLCanvasElement>();
  const T = WORLD_TEXEL_PER_TILE; // 32

  // ═══════════════════════════════════════════════════════════════════════
  // 1. VALENHOLD ROYAL BANK (176x116, 5x2 footprint -> 5.5 * 32px = 176px)
  //    Classical limestone treasury: fluted Ionic columns, triangular pediment
  //    with gold coin medallion, slate hipped roof + ribbed copper-slate dome,
  //    double bronze-oak vault doors, tiered marble steps & carved stone urns.
  // ═══════════════════════════════════════════════════════════════════════
  map.set(
    'cottage_bank',
    makeCanvas(Math.round(5.5 * T), 116, (ctx) => {
      const baseY = 112;
      drawBaseShadow(ctx, 88, baseY, 81);

      // Wide dressed limestone masonry body
      px(ctx, 10, 54, O, 156, 58);
      fillAshlarWall(
        ctx,
        11,
        55,
        154,
        56,
        {
          base: ROYAL_LIMESTONE.mid,
          lit: ROYAL_LIMESTONE.lit,
          hi: ROYAL_LIMESTONE.hi,
          dark: ROYAL_LIMESTONE.dark,
          mortar: ROYAL_LIMESTONE.deep
        },
        7,
        14
      );

      // Sculpted limestone plinth base
      px(ctx, 9, 104, O, 158, 8);
      px(ctx, 10, 105, ROYAL_LIMESTONE.dark, 156, 6);
      px(ctx, 10, 105, ROYAL_LIMESTONE.lit, 156, 2);

      // Tall arched side treasury windows (left & right wings)
      drawArchedWindow(ctx, 19, 68, 13, 22, ['#223c6b', '#4b78c2', LANTERN_GLOW.bright], ROYAL_LIMESTONE.deep);
      drawArchedWindow(ctx, 37, 68, 13, 22, ['#223c6b', '#4b78c2', LANTERN_GLOW.bright], ROYAL_LIMESTONE.deep);
      drawArchedWindow(ctx, 126, 68, 13, 22, ['#223c6b', '#4b78c2', LANTERN_GLOW.bright], ROYAL_LIMESTONE.deep);
      drawArchedWindow(ctx, 144, 68, 13, 22, ['#223c6b', '#4b78c2', LANTERN_GLOW.bright], ROYAL_LIMESTONE.deep);

      // Hipped royal-slate main roof
      drawSlopedRoof(ctx, 7, 26, 162, 30, 20, {
        base: '#2b446e',
        lit: '#486aa1',
        hi: '#698ec7',
        dark: '#192a47',
        ridge: WARM_BRASS.mid,
        eave: ROYAL_LIMESTONE.mid
      });

      // Ornate slate-and-brass ribbed dome cupola crowning the treasury
      px(ctx, 66, 20, O, 44, 10);
      px(ctx, 67, 21, ROYAL_LIMESTONE.lit, 42, 8);
      for (let cx = 71; cx <= 101; cx += 7) {
        px(ctx, cx, 22, '#284068', 3, 6);
      }
      for (let dy = 0; dy < 14; dy++) {
        const hw = Math.round(Math.sqrt(Math.max(0, 1 - (dy / 14) * (dy / 14))) * 21);
        const y = 20 - dy;
        px(ctx, 88 - hw - 1, y, O, hw * 2 + 2, 1);
        px(ctx, 88 - hw, y, dy > 7 ? '#4d77ad' : '#2d4b78', hw * 2, 1);
        px(ctx, 88 - Math.round(hw * 0.55), y, WARM_BRASS.lit, 1, 1);
        px(ctx, 88 + Math.round(hw * 0.55), y, WARM_BRASS.dark, 1, 1);
        px(ctx, 87, y, WARM_BRASS.hi, 2, 1);
      }
      // Golden dome spire finial
      px(ctx, 86, 2, O, 4, 6);
      px(ctx, 87, 3, WARM_BRASS.lit, 2, 4);
      px(ctx, 87, 1, WARM_BRASS.hi, 2, 2);

      // Projecting Central Classical Portico (triangular pediment + coin medallion)
      for (let py = 0; py < 18; py++) {
        const half = Math.round(5 + py * 2.05);
        const y = 36 + py;
        px(ctx, 88 - half - 1, y, O, half * 2 + 2, 1);
        px(ctx, 88 - half, y, py < 3 ? ROYAL_LIMESTONE.hi : ROYAL_LIMESTONE.mid, half * 2, 1);
        if (py > 3 && py < 16) {
          const inner = Math.max(0, half - 4);
          px(ctx, 88 - inner, y, '#243a61', inner * 2, 1);
        }
      }
      // Royal Golden Crown ornament inside the classical pediment
      drawPixelIcon(
        ctx,
        83,
        43,
        [
          '..y..y..y..',
          '.yY.yYy.Yy.',
          '.YYYYYYYYY.',
          '.YYrYYYRY..',
          '.YyyyyyyyY.',
          '..ddddddd..'
        ],
        {
          y: WARM_BRASS.hi,
          Y: WARM_BRASS.lit,
          d: WARM_BRASS.deep,
          r: '#ef4444',
          R: '#38bdf8'
        }
      );

      // Entablature frieze beam bearing stacked gold coins & vault key emblem
      px(ctx, 47, 53, O, 82, 11);
      px(ctx, 48, 54, ROYAL_LIMESTONE.lit, 80, 9);
      drawThemedLogo(ctx, 88, 53, 'bank_vault');

      // Recessed shadowy portico porch + ornate double bronze-oak vault doors
      px(ctx, 55, 64, '#362e27', 66, 44);
      drawEntranceDoor(
        ctx,
        71,
        72,
        34,
        36,
        {
          frame: WARM_BRASS.dark,
          wood: OAK_WOOD.dark,
          woodLit: OAK_WOOD.lit,
          woodDark: OAK_WOOD.deep,
          metal: WARM_BRASS.lit
        },
        true
      );

      // 4 Tall Fluted Limestone Columns framing the grand vault portico
      for (const colX of [53, 63, 106, 116]) {
        px(ctx, colX - 1, 63, O, 9, 46);
        px(ctx, colX, 64, ROYAL_LIMESTONE.lit, 7, 44);
        px(ctx, colX + 2, 66, ROYAL_LIMESTONE.dark, 1, 40);
        px(ctx, colX + 4, 66, ROYAL_LIMESTONE.dark, 1, 40);
        px(ctx, colX + 6, 65, ROYAL_LIMESTONE.deep, 1, 42);
        // Ionic capital & base
        px(ctx, colX - 2, 63, O, 11, 3);
        px(ctx, colX - 1, 64, ROYAL_LIMESTONE.hi, 9, 1);
        px(ctx, colX - 2, 106, O, 11, 3);
        px(ctx, colX - 1, 107, ROYAL_LIMESTONE.mid, 9, 1);
      }

      // Tiered Marble Entrance Steps ending flush at baseY = 112
      px(ctx, 62, 107, O, 52, 6);
      px(ctx, 63, 108, ROYAL_LIMESTONE.hi, 50, 1);
      px(ctx, 60, 109, O, 56, 4);
      px(ctx, 61, 110, ROYAL_LIMESTONE.mid, 54, 1);
      px(ctx, 59, 111, ROYAL_LIMESTONE.dark, 58, 1);

      // Carved Stone Flower Planters flanking the wings
      for (const urnX of [17, 147]) {
        px(ctx, urnX, 99, O, 12, 10);
        px(ctx, urnX + 1, 100, ROYAL_LIMESTONE.dark, 10, 8);
        px(ctx, urnX + 1, 100, ROYAL_LIMESTONE.lit, 10, 2);
        px(ctx, urnX + 1, 96, MOSS_GREEN.dark, 10, 4);
        px(ctx, urnX + 2, 95, MOSS_GREEN.lit, 8, 3);
        px(ctx, urnX + 2, 94, LANTERN_GLOW.bright, 2, 2);
        px(ctx, urnX + 7, 95, '#f43f5e', 2, 2);
      }
    })
  );

  // ═══════════════════════════════════════════════════════════════════════
  // 2. IRONHEARTH FORGE (112x118, 3x2 footprint -> 3.5 * 32px = 112px)
  //    Asymmetrical dark-slate smithy: massive buttressed blast-furnace
  //    chimney on left (x ~ 0.12), charcoal-slate workshop roof, AND an open
  //    oak-beamed lean-to forge porch on right with roaring brick furnace,
  //    forged steel anvil on oak block & banded quenching barrel!
  // ═══════════════════════════════════════════════════════════════════════
  map.set(
    'cottage_forge',
    makeCanvas(Math.round(3.5 * T), 118, (ctx) => {
      const baseY = 114;
      drawBaseShadow(ctx, 56, baseY, 51);

      // Main Dark Granite Smithy Hall (Left/Center: x=10..74)
      px(ctx, 10, 52, O, 64, 62);
      fillAshlarWall(
        ctx,
        11,
        53,
        62,
        60,
        {
          base: DARK_SLATE_STONE.mid,
          lit: DARK_SLATE_STONE.lit,
          hi: DARK_SLATE_STONE.hi,
          dark: DARK_SLATE_STONE.dark,
          mortar: DARK_SLATE_STONE.deep
        },
        6,
        11
      );

      // Heavy charcoal-slate steeply pitched workshop roof
      drawSlopedRoof(
        ctx,
        7,
        22,
        70,
        32,
        12,
        {
          base: WROUGHT_IRON.mid,
          lit: WROUGHT_IRON.lit,
          hi: WROUGHT_IRON.hi,
          dark: WROUGHT_IRON.dark,
          ridge: WARM_BRASS.dark,
          eave: DARK_SLATE_STONE.deep
        },
        { rafterColor: OAK_WOOD.dark }
      );

      // Massive Buttressed Stone Blast-Furnace Chimney Tower (Left: x=4..23, center ~13.5 = 0.12*112!)
      px(ctx, 3, 66, O, 21, 48);
      fillAshlarWall(
        ctx,
        4,
        67,
        19,
        46,
        {
          base: DARK_SLATE_STONE.dark,
          lit: DARK_SLATE_STONE.mid,
          dark: DARK_SLATE_STONE.deep,
          mortar: WORLD_INK.iron
        },
        6,
        9
      );
      px(ctx, 5, 8, O, 17, 60);
      fillAshlarWall(
        ctx,
        6,
        9,
        15,
        58,
        {
          base: DARK_SLATE_STONE.mid,
          lit: DARK_SLATE_STONE.lit,
          dark: DARK_SLATE_STONE.dark,
          mortar: DARK_SLATE_STONE.deep
        },
        5,
        8
      );
      // Riveted wrought-iron chimney reinforcing bands & glowing ember flue crown
      for (const by of [20, 42, 64]) {
        px(ctx, 4, by, O, 19, 3);
        px(ctx, 5, by + 1, WROUGHT_IRON.dark, 17, 1);
        px(ctx, 8, by + 1, FORGED_STEEL.lit, 1, 1);
        px(ctx, 17, by + 1, FORGED_STEEL.lit, 1, 1);
      }
      px(ctx, 3, 4, O, 21, 5);
      px(ctx, 4, 5, DARK_SLATE_STONE.lit, 19, 3);
      px(ctx, 7, 4, LANTERN_GLOW.ember, 12, 2);
      px(ctx, 9, 4, LANTERN_GLOW.warm, 8, 1);

      // Open Timber Lean-To Smithy Porch (Right: x=73..107, y=62..114)
      px(ctx, 73, 62, O, 33, 52);
      fillAshlarWall(
        ctx,
        74,
        63,
        31,
        50,
        {
          base: WEATHERED_STONE.dark,
          lit: WEATHERED_STONE.mid,
          dark: WEATHERED_STONE.deep,
          mortar: WORLD_INK.stone
        },
        5,
        10
      );

      // Roaring Vaulted Brick Hearth inside open lean-to (aligns with renderer molten glow 0.71..0.87!)
      px(ctx, 78, 70, O, 22, 26);
      px(ctx, 79, 71, TERRACOTTA_ROOF.dark, 20, 24);
      px(ctx, 81, 74, '#140c0a', 16, 18);
      px(ctx, 82, 77, LANTERN_GLOW.deep, 14, 14);
      px(ctx, 83, 80, LANTERN_GLOW.ember, 12, 10);
      px(ctx, 85, 83, LANTERN_GLOW.bright, 8, 6);
      px(ctx, 87, 85, LANTERN_GLOW.core, 4, 3);
      // Wrought iron hearth bars
      px(ctx, 85, 75, WROUGHT_IRON.deep, 1, 15);
      px(ctx, 91, 75, WROUGHT_IRON.deep, 1, 15);

      // Sloped Wooden Plank Lean-To Canopy & Sturdy Oak Support Post
      for (let row = 0; row < 15; row++) {
        const y = 52 + row;
        px(ctx, 70, y, O, 38 + Math.floor(row / 3), 1);
        px(ctx, 71, y, row % 3 === 0 ? OAK_WOOD.dark : OAK_WOOD.mid, 36 + Math.floor(row / 3), 1);
      }
      px(ctx, 70, 66, O, 40, 3);
      px(ctx, 71, 67, OAK_WOOD.lit, 38, 1);
      // Right corner oak support post
      px(ctx, 102, 68, O, 6, 46);
      px(ctx, 103, 69, OAK_WOOD.mid, 4, 44);
      px(ctx, 103, 69, OAK_WOOD.lit, 2, 44);

      // Grounded flagstone hearth apron under open forge lean-to
      px(ctx, 73, 111, O, 35, 3);
      px(ctx, 74, 112, WEATHERED_STONE.lit, 33, 1);
      px(ctx, 74, 113, WEATHERED_STONE.dark, 33, 1);

      // Outdoor Forged Steel Anvil on Oak Block + Quenching Barrel under the porch
      px(ctx, 88, 103, O, 10, 10);
      px(ctx, 89, 104, OAK_WOOD.mid, 8, 8);
      px(ctx, 89, 104, OAK_WOOD.lit, 3, 8);
      px(ctx, 86, 98, O, 14, 6);
      px(ctx, 87, 99, FORGED_STEEL.dark, 12, 3);
      px(ctx, 88, 99, FORGED_STEEL.lit, 8, 1);
      px(ctx, 91, 102, FORGED_STEEL.deep, 5, 1);
      // Water quench barrel
      px(ctx, 75, 99, O, 10, 14);
      px(ctx, 76, 100, OAK_WOOD.mid, 8, 12);
      px(ctx, 76, 100, OAK_WOOD.lit, 3, 12);
      px(ctx, 76, 101, '#38bdf8', 8, 2);
      px(ctx, 76, 104, WROUGHT_IRON.dark, 8, 1);
      px(ctx, 76, 109, WROUGHT_IRON.dark, 8, 1);

      // Forge Main Iron-Banded Oak Door & Glowing Ember Window
      drawEntranceDoor(ctx, 39, 77, 24, 37, {
        frame: DARK_SLATE_STONE.deep,
        wood: OAK_WOOD.dark,
        woodLit: OAK_WOOD.mid,
        woodDark: OAK_WOOD.deep,
        metal: FORGED_STEEL.mid
      });
      drawDetailWindow(ctx, 25, 78, 11, 13, {
        glass: LANTERN_GLOW.ember,
        glow: LANTERN_GLOW.bright,
        frame: WROUGHT_IRON.deep
      });

      // Riveted wrought-iron anvil & smithing hammer logo centered above the forge entrance
      drawThemedLogo(ctx, 51, 57, 'forge_anvil');
    })
  );

  // ═══════════════════════════════════════════════════════════════════════
  // 3. BRAM'S PROVISIONER SHOP (112x122, 3x2 footprint)
  //    Two-story overhanging half-timbered Tudor outfitter: weathered stone
  //    ground floor, jettied upper stucco + oak timber floor, terracotta roof
  //    with central dormer & left chimney, striped market awning & stocked crates!
  // ═══════════════════════════════════════════════════════════════════════
  map.set(
    'cottage_shop',
    makeCanvas(Math.round(3.5 * T), 122, (ctx) => {
      const baseY = 118;
      drawBaseShadow(ctx, 56, baseY, 50);

      // Ground Floor Weathered Stone Base (y=74..118)
      px(ctx, 11, 74, O, 90, 44);
      fillAshlarWall(
        ctx,
        12,
        75,
        88,
        42,
        {
          base: WEATHERED_STONE.lit,
          lit: WEATHERED_STONE.hi,
          dark: WEATHERED_STONE.mid,
          mortar: WEATHERED_STONE.dark
        },
        6,
        12
      );

      // Overhanging Jettied Second Story (Half-Timbered Tudor Plaster: y=50..76)
      px(ctx, 8, 50, O, 96, 26);
      fillPlasterWall(ctx, 9, 51, 94, 24, WARM_STUCCO);
      // Oak sill beam, posts & diagonal Tudor braces
      px(ctx, 9, 72, OAK_WOOD.dark, 94, 3);
      px(ctx, 9, 72, OAK_WOOD.lit, 94, 1);
      for (const tx of [9, 36, 72, 99]) {
        px(ctx, tx, 51, OAK_WOOD.dark, 4, 24);
        px(ctx, tx + 1, 51, OAK_WOOD.mid, 1, 24);
      }
      for (let d = 0; d < 12; d++) {
        px(ctx, 13 + d, 54 + d, OAK_WOOD.dark, 2, 2);
        px(ctx, 97 - d, 54 + d, OAK_WOOD.dark, 2, 2);
      }
      // Upper-story cozy leaded windows with blooming flower boxes
      drawDetailWindow(ctx, 17, 56, 14, 12, {
        glass: LANTERN_GLOW.warm,
        glow: LANTERN_GLOW.core,
        frame: OAK_WOOD.deep,
        flowers: ['#f43f5e', LANTERN_GLOW.bright, '#f43f5e']
      });
      drawDetailWindow(ctx, 79, 56, 14, 12, {
        glass: LANTERN_GLOW.warm,
        glow: LANTERN_GLOW.core,
        frame: OAK_WOOD.deep,
        flowers: ['#38bdf8', LANTERN_GLOW.bright, '#38bdf8']
      });

      // Warm Terracotta Shingle Roof + Left Stone Chimney + Central Gabled Dormer
      drawSlopedRoof(
        ctx,
        5,
        18,
        102,
        34,
        15,
        {
          base: TERRACOTTA_ROOF.mid,
          lit: TERRACOTTA_ROOF.lit,
          hi: TERRACOTTA_ROOF.hi,
          dark: TERRACOTTA_ROOF.dark,
          ridge: WARM_BRASS.lit,
          eave: OAK_WOOD.dark
        },
        { rafterColor: OAK_WOOD.mid }
      );
      // Chimney centered near x=21 (0.19*112)
      px(ctx, 15, 7, O, 13, 22);
      fillAshlarWall(
        ctx,
        16,
        8,
        11,
        20,
        {
          base: WEATHERED_STONE.mid,
          lit: WEATHERED_STONE.lit,
          dark: WEATHERED_STONE.dark,
          mortar: WEATHERED_STONE.deep
        },
        5,
        6
      );
      px(ctx, 14, 5, O, 15, 4);
      px(ctx, 15, 6, WEATHERED_STONE.lit, 13, 2);

      // Projecting Central Gabled Dormer Window
      for (let gy = 0; gy < 12; gy++) {
        const hw = Math.round(2 + gy * 1.1);
        px(ctx, 56 - hw - 1, 17 + gy, O, hw * 2 + 2, 1);
        px(ctx, 56 - hw, 17 + gy, gy < 3 ? TERRACOTTA_ROOF.lit : TERRACOTTA_ROOF.dark, hw * 2, 1);
      }
      px(ctx, 45, 28, O, 22, 19);
      fillPlasterWall(ctx, 46, 29, 20, 17, WARM_STUCCO);
      drawDetailWindow(ctx, 50, 32, 12, 11, {
        glass: LANTERN_GLOW.warm,
        glow: LANTERN_GLOW.core,
        frame: OAK_WOOD.deep
      });

      // Striped Crimson-and-Cream Market Awning over left display counter
      drawStripedAwning(ctx, 11, 75, 33, 9, '#c42b2b', CANVAS_CLOTH.hi);
      // Stocked oak merchant display counter + potion vials & produce
      px(ctx, 13, 92, O, 29, 25);
      px(ctx, 14, 93, OAK_WOOD.mid, 27, 23);
      px(ctx, 14, 93, OAK_WOOD.hi, 27, 4);
      px(ctx, 16, 89, '#ef4444', 4, 4);
      px(ctx, 22, 89, '#22c55e', 4, 4);
      px(ctx, 28, 89, '#3b82f6', 4, 4);
      px(ctx, 34, 90, LANTERN_GLOW.bright, 5, 3);

      // Oak trade barrel beside right shop corner (matches Pass 1 barrels!)
      px(ctx, 89, 102, O, 11, 15);
      px(ctx, 90, 103, OAK_WOOD.mid, 9, 13);
      px(ctx, 90, 103, OAK_WOOD.hi, 3, 13);
      px(ctx, 90, 106, WROUGHT_IRON.dark, 9, 1);
      px(ctx, 90, 112, WROUGHT_IRON.dark, 9, 1);

      // Right shop window & Arched Shopkeeper Entrance
      drawDetailWindow(ctx, 75, 82, 13, 14, {
        glass: LANTERN_GLOW.warm,
        glow: LANTERN_GLOW.core,
        frame: OAK_WOOD.deep
      });
      drawEntranceDoor(ctx, 46, 81, 24, 37, {
        frame: OAK_WOOD.dark,
        wood: OAK_WOOD.mid,
        woodLit: OAK_WOOD.hi,
        woodDark: OAK_WOOD.deep,
        metal: WARM_BRASS.lit
      });

      // Wrought-iron hanging signboard on right eave + central merchant coin-pouch emblem
      px(ctx, 99, 69, O, 10, 2);
      px(ctx, 102, 71, O, 7, 8);
      px(ctx, 103, 72, OAK_WOOD.mid, 5, 6);
      px(ctx, 104, 74, WARM_BRASS.lit, 3, 2);

      drawThemedLogo(ctx, 56, 54, 'shop_pouch');
    })
  );

  // ═══════════════════════════════════════════════════════════════════════
  // 4. ARCANE WIZARD SPIRE (112x144, 3x2 footprint — tallest landmark!)
  //    Tall circular moonstone turret: curved masonry drum, exterior spiral
  //    stone buttress, flared observatory gallery, glowing stained-glass
  //    lancets, hanging crystal lanterns, conical indigo spire & astrolabe!
  // ═══════════════════════════════════════════════════════════════════════
  map.set(
    'tower_wizard',
    makeCanvas(Math.round(3.5 * T), 144, (ctx) => {
      const baseY = 140;
      drawBaseShadow(ctx, 56, baseY, 44);

      // Cylindrical Carved Moonstone Tower Drum (x=25..87, y=58..140)
      px(ctx, 25, 58, O, 62, 82);
      for (let x = 26; x < 86; x++) {
        const u = (x - 56) / 30;
        const col = u < -0.52 ? '#b8b4c9' : u < 0.08 ? '#9490ab' : u < 0.55 ? '#6f6b85' : '#4f4b63';
        px(ctx, x, 59, col, 1, 80);
      }
      // Curved horizontal stone block rings
      for (let y = 66; y < 136; y += 7) {
        px(ctx, 26, y, '#3e3b4f', 60, 1);
        const shift = (Math.floor(y / 7) % 2) * 6;
        for (let bx = 30 + shift; bx < 82; bx += 12) {
          px(ctx, bx, y - 6, '#3e3b4f', 1, 6);
        }
      }

      // Exterior Spiraling Stone Buttress Band wrapping the turret
      for (let i = 0; i < 52; i++) {
        const bx = 23 + i;
        const by = 120 - Math.round(i * 0.42);
        px(ctx, bx, by, O, 5, 8);
        px(ctx, bx + 1, by + 1, '#c8c4d9', 3, 2);
        px(ctx, bx + 1, by + 3, '#7d7991', 3, 4);
      }

      // Upper Arcane Observatory Gallery Ring
      px(ctx, 19, 49, O, 74, 15);
      px(ctx, 20, 50, '#5a5473', 72, 13);
      px(ctx, 20, 50, WARM_BRASS.lit, 72, 2);
      px(ctx, 20, 61, '#39344d', 72, 2);
      drawArchedWindow(ctx, 26, 53, 11, 9, ['#38bdf8', '#c084fc', LANTERN_GLOW.bright], '#352f47');
      drawArchedWindow(ctx, 50, 53, 12, 9, ['#c084fc', '#38bdf8', LANTERN_GLOW.bright], '#352f47');
      drawArchedWindow(ctx, 75, 53, 11, 9, ['#38bdf8', '#f472b6', LANTERN_GLOW.bright], '#352f47');

      // Mid-Tower Stained-Glass Lancet Windows
      drawArchedWindow(ctx, 32, 76, 12, 20, ['#4f46e5', '#38bdf8', LANTERN_GLOW.bright], '#3e3b4f');
      drawArchedWindow(ctx, 68, 76, 12, 20, ['#7c3aed', '#c084fc', LANTERN_GLOW.bright], '#3e3b4f');

      // Hanging Crystal Lanterns under the gallery overhang
      for (const lx of [22, 88]) {
        px(ctx, lx, 64, O, 2, 5);
        px(ctx, lx - 1, 69, O, 4, 6);
        px(ctx, lx, 70, '#38bdf8', 2, 4);
        px(ctx, lx, 71, '#e0f2fe', 1, 2);
      }

      // Swooping Conical Indigo Tile Spire (y=14..50)
      for (let row = 0; row < 36; row++) {
        const f = row / 35;
        const hw = Math.round(2 + Math.pow(f, 1.15) * 41);
        const y = 14 + row;
        px(ctx, 56 - hw - 1, y, O, hw * 2 + 2, 1);
        px(ctx, 56 - hw, y, '#29376e', hw * 2, 1);
        px(ctx, 56 - hw, y, '#475fa8', Math.max(2, Math.round(hw * 0.62)), 1);
        px(ctx, 56 + Math.round(hw * 0.3), y, '#192247', Math.max(2, Math.round(hw * 0.7)), 1);
        if (row % 5 === 0 && row > 5) {
          px(ctx, 56 - hw + 1, y, '#141b38', hw * 2 - 2, 1);
        }
      }
      // Gold brim band + twinkling stars on spire
      px(ctx, 13, 49, O, 86, 3);
      px(ctx, 14, 50, WARM_BRASS.lit, 84, 1);
      px(ctx, 49, 27, WARM_BRASS.hi, 2, 2);
      px(ctx, 64, 35, '#7dd3fc', 2, 2);
      px(ctx, 42, 40, WARM_BRASS.hi, 2, 2);

      // Mini Side Turret Pinnacle on Upper-Left of Spire
      for (let r = 0; r < 14; r++) {
        const hw = Math.round(1 + (r / 13) * 7);
        px(ctx, 29 - hw - 1, 24 + r, O, hw * 2 + 2, 1);
        px(ctx, 29 - hw, 24 + r, '#3b4e91', hw * 2, 1);
      }
      px(ctx, 24, 38, O, 11, 11);
      px(ctx, 25, 39, '#9490ab', 9, 9);
      px(ctx, 28, 41, '#7dd3fc', 3, 5);

      // Gleaming Golden Brass Astrolabe Finial at Peak (y=2..15)
      px(ctx, 55, 10, O, 2, 5);
      fillPixelEllipse(ctx, 56, 7, 6, 6, O);
      fillPixelEllipse(ctx, 56, 7, 5, 5, WARM_BRASS.lit);
      fillPixelEllipse(ctx, 56, 7, 3, 3, '#29376e');
      px(ctx, 50, 6, WARM_BRASS.hi, 12, 2);
      px(ctx, 55, 2, WARM_BRASS.hi, 2, 11);
      px(ctx, 55, 6, '#7dd3fc', 2, 2);

      // Arched Oak-and-Rune Tower Door & Starry Wizard Hat Crest
      drawEntranceDoor(ctx, 44, 103, 24, 37, {
        frame: '#4f4b63',
        wood: '#3a2a54',
        woodLit: '#5b4380',
        woodDark: '#231836',
        metal: '#7dd3fc'
      });
      drawThemedLogo(ctx, 56, 69, 'mage_hat');
    })
  );

  // ═══════════════════════════════════════════════════════════════════════
  // 5. PET SANCTUARY BARN (112x116, 3x2 footprint)
  //    Warm gambrel-roofed oak barn: dual-slope terracotta-cedar roof,
  //    projecting hay-loft dormer bursting with golden straw, carved paw
  //    medallion over double cross-braced barn doors & thatched side stall!
  // ═══════════════════════════════════════════════════════════════════════
  map.set(
    'cottage_pet_sanctuary',
    makeCanvas(Math.round(3.5 * T), 116, (ctx) => {
      const baseY = 112;
      drawBaseShadow(ctx, 56, baseY, 51);

      // Warm Vertical Oak Barn Walls (x=9..84, y=56..112)
      px(ctx, 9, 56, O, 75, 56);
      px(ctx, 10, 57, OAK_WOOD.mid, 73, 54);
      px(ctx, 10, 57, OAK_WOOD.dark, 73, 4);
      for (let bx = 15; bx < 82; bx += 6) {
        px(ctx, bx, 57, OAK_WOOD.dark, 1, 54);
        px(ctx, bx + 2, 60, OAK_WOOD.lit, 2, 46);
      }
      // Weathered stone foundation plinth
      px(ctx, 9, 105, O, 75, 7);
      px(ctx, 10, 106, WEATHERED_STONE.mid, 73, 5);
      px(ctx, 10, 106, WEATHERED_STONE.lit, 73, 1);

      // Authentic Gambrel Barn Roof (Steep lower slope + gentler upper pitch)
      for (let row = 0; row < 38; row++) {
        const y = 20 + row;
        const inset = row < 14 ? Math.round(22 - row * 1.15) : Math.round(6 - (row - 14) * 0.25);
        const rx = 6 + inset;
        const rw = 81 - inset * 2;
        px(ctx, rx - 1, y, O, rw + 2, 1);
        const col = row < 14 ? TERRACOTTA_ROOF.lit : TERRACOTTA_ROOF.mid;
        px(ctx, rx, y, col, rw, 1);
        px(ctx, rx, y, 'rgba(255, 248, 224, 0.10)', Math.max(2, Math.floor(rw * 0.35)), 1);
        if (row % 4 === 0 && row > 2) px(ctx, rx + 1, y, TERRACOTTA_ROOF.dark, rw - 2, 1);
      }
      px(ctx, 26, 18, O, 41, 3);
      px(ctx, 27, 19, WARM_BRASS.lit, 39, 1);

      // Projecting Hay-Loft Dormer Window with Golden Straw Bales
      for (let gy = 0; gy < 10; gy++) {
        const hw = Math.round(3 + gy * 1.2);
        px(ctx, 47 - hw - 1, 26 + gy, O, hw * 2 + 2, 1);
        px(ctx, 47 - hw, 26 + gy, TERRACOTTA_ROOF.dark, hw * 2, 1);
      }
      px(ctx, 34, 36, O, 26, 20);
      px(ctx, 35, 37, OAK_WOOD.dark, 24, 18);
      px(ctx, 38, 40, O, 18, 13);
      px(ctx, 39, 41, '#261409', 16, 11);
      px(ctx, 40, 46, GOLDEN_THATCH.mid, 14, 6);
      px(ctx, 42, 44, GOLDEN_THATCH.hi, 10, 3);
      px(ctx, 39, 50, GOLDEN_THATCH.dark, 16, 2);

      // Side Thatched Paddock Shelter Lean-To (Right: x=82..108, y=64..112)
      for (let r = 0; r < 14; r++) {
        const y = 63 + r;
        const w = 22 + Math.round(r * 0.4);
        px(ctx, 82, y, O, w + 1, 1);
        px(ctx, 83, y, r % 3 === 0 ? GOLDEN_THATCH.dark : GOLDEN_THATCH.lit, w - 1, 1);
      }
      // Shelter timber post & strapped golden hay bale
      px(ctx, 101, 77, O, 5, 35);
      px(ctx, 102, 78, OAK_WOOD.mid, 3, 33);
      px(ctx, 85, 98, O, 16, 13);
      px(ctx, 86, 99, GOLDEN_THATCH.mid, 14, 11);
      px(ctx, 86, 99, GOLDEN_THATCH.hi, 14, 4);
      px(ctx, 90, 99, OAK_WOOD.dark, 1, 11);
      px(ctx, 96, 99, OAK_WOOD.dark, 1, 11);

      // Cross-Braced Double Barn Doors + Carved Wooden Paw Crest
      drawEntranceDoor(
        ctx,
        30,
        76,
        34,
        36,
        {
          frame: OAK_WOOD.deep,
          wood: OAK_WOOD.mid,
          woodLit: OAK_WOOD.hi,
          woodDark: OAK_WOOD.dark,
          metal: WARM_BRASS.lit
        },
        true
      );
      for (let d = 0; d < 12; d++) {
        px(ctx, 34 + d, 84 + d, OAK_WOOD.deep, 1, 2);
        px(ctx, 45 - d, 84 + d, OAK_WOOD.deep, 1, 2);
        px(ctx, 49 + d, 84 + d, OAK_WOOD.deep, 1, 2);
        px(ctx, 60 - d, 84 + d, OAK_WOOD.deep, 1, 2);
      }
      // Carved Golden Paw Print Medallion centered cleanly above the double barn doors
      drawThemedLogo(ctx, 47, 59, 'pet_paw');

      // Cozy barn window
      drawDetailWindow(ctx, 14, 78, 12, 12, {
        glass: '#4ade80',
        glow: '#dcfce7',
        frame: OAK_WOOD.deep
      });
    })
  );

  // ═══════════════════════════════════════════════════════════════════════
  // 6. ADVENTURERS' GUILD HALL (112x122, 3x2 footprint)
  //    Proud Stepped-Gable Guild Lodge: golden woven thatch with timber
  //    ridge horns, stout right hearth chimney (x ~ 0.84), twin crimson-gold
  //    guild banners, wide oak double doors & leaded amber tavern windows!
  // ═══════════════════════════════════════════════════════════════════════
  map.set(
    'cottage_thatch',
    makeCanvas(Math.round(3.5 * T), 122, (ctx) => {
      const baseY = 118;
      drawBaseShadow(ctx, 56, baseY, 50);

      // Sun-Warmed Plaster & Oak Timber Hall Walls
      px(ctx, 10, 60, O, 92, 58);
      fillPlasterWall(ctx, 11, 61, 90, 56, WARM_STUCCO);
      // Weathered stone wainscot skirt flush to baseY = 118
      fillAshlarWall(
        ctx,
        11,
        101,
        90,
        16,
        {
          base: WEATHERED_STONE.mid,
          lit: WEATHERED_STONE.lit,
          dark: WEATHERED_STONE.dark,
          mortar: WEATHERED_STONE.deep
        },
        5,
        12
      );
      // Structural oak timber posts
      for (const tx of [11, 33, 75, 97]) {
        px(ctx, tx, 61, OAK_WOOD.dark, 4, 56);
        px(ctx, tx + 1, 61, OAK_WOOD.mid, 1, 56);
      }

      // Lush Woven Golden Thatch Roof with Central Timber Gable Peak
      drawSlopedRoof(ctx, 5, 24, 102, 38, 14, {
        base: GOLDEN_THATCH.mid,
        lit: GOLDEN_THATCH.lit,
        hi: GOLDEN_THATCH.hi,
        dark: GOLDEN_THATCH.dark,
        ridge: OAK_WOOD.dark,
        eave: GOLDEN_THATCH.dark
      });
      // Thatch straw vertical texture streaks
      for (let sx = 14; sx < 98; sx += 4) {
        const hLen = 8 + (hash2d(sx, 7, 19) % 10);
        px(ctx, sx, 34, GOLDEN_THATCH.hi, 1, hLen);
        px(ctx, sx + 2, 38, GOLDEN_THATCH.deep, 1, hLen);
      }
      // Central timber-framed guild gable peak with crossed ridge horns
      for (let gy = 0; gy < 22; gy++) {
        const hw = Math.round(2 + gy * 1.15);
        px(ctx, 56 - hw - 1, 11 + gy, O, hw * 2 + 2, 1);
        px(ctx, 56 - hw, 11 + gy, gy < 4 ? OAK_WOOD.dark : GOLDEN_THATCH.mid, hw * 2, 1);
        if (gy > 5) {
          const ihw = Math.max(0, hw - 5);
          px(ctx, 56 - ihw, 11 + gy, WARM_STUCCO.mid, ihw * 2, 1);
        }
      }
      px(ctx, 50, 6, O, 4, 7);
      px(ctx, 58, 6, O, 4, 7);
      px(ctx, 51, 7, OAK_WOOD.lit, 2, 5);
      px(ctx, 59, 7, OAK_WOOD.lit, 2, 5);

      // Stout Fieldstone Hearth Chimney on right (centered at x=94 = 0.84*112)
      px(ctx, 87, 9, O, 14, 29);
      fillAshlarWall(
        ctx,
        88,
        10,
        12,
        27,
        {
          base: WEATHERED_STONE.mid,
          lit: WEATHERED_STONE.lit,
          dark: WEATHERED_STONE.dark,
          mortar: WEATHERED_STONE.deep
        },
        5,
        7
      );
      px(ctx, 85, 7, O, 18, 4);
      px(ctx, 86, 8, WEATHERED_STONE.lit, 16, 2);

      // Warm Tavern Windows & Twin Hanging Crimson-and-Gold Guild Banners
      drawDetailWindow(ctx, 17, 72, 13, 14, {
        glass: LANTERN_GLOW.warm,
        glow: LANTERN_GLOW.core,
        frame: OAK_WOOD.deep,
        shutter: TERRACOTTA_ROOF.dark
      });
      drawDetailWindow(ctx, 82, 72, 13, 14, {
        glass: LANTERN_GLOW.warm,
        glow: LANTERN_GLOW.core,
        frame: OAK_WOOD.deep,
        shutter: TERRACOTTA_ROOF.dark
      });
      for (const bx of [37, 68]) {
        px(ctx, bx, 70, O, 7, 22);
        px(ctx, bx + 1, 71, '#991b1b', 5, 19);
        px(ctx, bx + 3, 74, WARM_BRASS.lit, 1, 10);
        px(ctx, bx + 2, 77, WARM_BRASS.lit, 3, 2);
        px(ctx, bx + 2, 89, '#991b1b', 3, 2);
      }

      // Grand Double Guild Doors & Crossed-Swords Guild Crest
      drawEntranceDoor(
        ctx,
        44,
        80,
        24,
        38,
        {
          frame: OAK_WOOD.deep,
          wood: OAK_WOOD.dark,
          woodLit: OAK_WOOD.lit,
          woodDark: OAK_WOOD.deep,
          metal: WARM_BRASS.lit
        },
        true
      );
      drawThemedLogo(ctx, 56, 59, 'guild_crest');
    })
  );

  // ═══════════════════════════════════════════════════════════════════════
  // 7. SANCTUARY CHAPEL & APOTHECARY (112x128, 3x2 footprint)
  //    Serene Limestone Chapel: sage-emerald slate roof, carved stone peak
  //    bellcote belfry with brass bell, emerald rose stained-glass window,
  //    climbing flowering ivy vines & grounded sanctuary doorway!
  // ═══════════════════════════════════════════════════════════════════════
  map.set(
    'cottage_sanctuary',
    makeCanvas(Math.round(3.5 * T), 128, (ctx) => {
      const baseY = 124;
      drawBaseShadow(ctx, 56, baseY, 48);

      // Ivory Limestone Chapel Nave Walls
      px(ctx, 12, 62, O, 88, 62);
      fillAshlarWall(
        ctx,
        13,
        63,
        86,
        60,
        {
          base: ROYAL_LIMESTONE.lit,
          lit: ROYAL_LIMESTONE.hi,
          dark: ROYAL_LIMESTONE.mid,
          mortar: ROYAL_LIMESTONE.deep
        },
        6,
        12
      );

      // Sage-Emerald Mossy Slate Chapel Roof
      drawSlopedRoof(
        ctx,
        8,
        32,
        96,
        32,
        18,
        {
          base: '#2b6b4f',
          lit: '#479470',
          hi: '#6bb893',
          dark: '#194532',
          ridge: WARM_BRASS.lit,
          eave: ROYAL_LIMESTONE.mid
        },
        { mossAccents: true }
      );

      // Carved Stone Peak Bellcote Belfry with Gleaming Brass Bell (y=5..34)
      px(ctx, 42, 11, O, 28, 24);
      px(ctx, 43, 12, ROYAL_LIMESTONE.lit, 26, 22);
      for (let ry = 0; ry < 8; ry++) {
        const hw = Math.round(2 + ry * 1.9);
        px(ctx, 56 - hw - 1, 5 + ry, O, hw * 2 + 2, 1);
        px(ctx, 56 - hw, 5 + ry, '#2b6b4f', hw * 2, 1);
      }
      px(ctx, 55, 2, WARM_BRASS.lit, 2, 5);
      px(ctx, 54, 3, WARM_BRASS.lit, 4, 2);
      // Bell arch opening + brass bell
      px(ctx, 49, 17, O, 14, 15);
      px(ctx, 50, 18, '#241f1c', 12, 13);
      px(ctx, 54, 21, WARM_BRASS.mid, 4, 6);
      px(ctx, 52, 26, WARM_BRASS.lit, 8, 2);
      px(ctx, 55, 28, WARM_BRASS.hi, 2, 2);

      // Projecting Central Chapel Gable with Emerald Rose Stained-Glass Window
      for (let gy = 0; gy < 19; gy++) {
        const hw = Math.round(3 + gy * 1.15);
        px(ctx, 56 - hw - 1, 35 + gy, O, hw * 2 + 2, 1);
        px(ctx, 56 - hw, 35 + gy, gy < 3 ? '#479470' : ROYAL_LIMESTONE.lit, hw * 2, 1);
      }
      fillPixelEllipse(ctx, 56, 51, 8, 8, O);
      fillPixelEllipse(ctx, 56, 51, 7, 7, '#10b981');
      fillPixelEllipse(ctx, 56, 51, 4, 4, '#a7f3d0');
      px(ctx, 55, 44, '#1f3b2e', 2, 14);
      px(ctx, 49, 50, '#1f3b2e', 14, 2);
      px(ctx, 55, 50, LANTERN_GLOW.bright, 2, 2);

      // Emerald Apothecary Arched Side Windows
      drawArchedWindow(ctx, 20, 78, 14, 21, ['#059669', '#34d399', LANTERN_GLOW.bright], WEATHERED_STONE.dark);
      drawArchedWindow(ctx, 78, 78, 14, 21, ['#059669', '#34d399', LANTERN_GLOW.bright], WEATHERED_STONE.dark);

      // Climbing Flowering Ivy Vines on Chapel Stone Corners
      for (const vx of [13, 93]) {
        for (let vy = 68; vy < 118; vy += 5) {
          px(ctx, vx + ((vy / 5) % 2) * 2, vy, MOSS_GREEN.dark, 4, 3);
          px(ctx, vx + 1, vy + 1, MOSS_GREEN.lit, 2, 2);
          if (vy % 10 === 0) px(ctx, vx + 1, vy + 1, '#f9a8d4', 2, 1);
        }
      }

      // Sanctuary Arched Door & Glowing Emerald Potion Emblem
      drawEntranceDoor(ctx, 44, 86, 24, 38, {
        frame: WEATHERED_STONE.dark,
        wood: '#335c45',
        woodLit: '#4b8262',
        woodDark: '#1e3a2b',
        metal: WARM_BRASS.lit
      });
      drawThemedLogo(ctx, 56, 66, 'sanctuary_potion');
      drawClusteredShrub(ctx, 13, baseY, '#f9a8d4', '#a7f3d0');
      drawClusteredShrub(ctx, 99, baseY, '#a7f3d0', '#f9a8d4');
    })
  );

  // ═══════════════════════════════════════════════════════════════════════
  // 8. MIRA'S ROYAL SALON & BOUTIQUE (112x120, 3x2 footprint)
  //    Ornate Pastel-Plaster Boutique: French mansard plum-slate roof with
  //    gold cresting rail, twin gold-trimmed dormer skylights, blush-cream
  //    striped awning & blooming rose window boxes!
  // ═══════════════════════════════════════════════════════════════════════
  map.set(
    'cottage_salon',
    makeCanvas(Math.round(3.5 * T), 120, (ctx) => {
      const baseY = 116;
      drawBaseShadow(ctx, 56, baseY, 50);

      // Warm Ivory-Blush Stucco Walls with Carved Limestone Corner Quoins
      px(ctx, 11, 58, O, 90, 58);
      px(ctx, 12, 59, '#f7e6eb', 88, 56);
      px(ctx, 12, 59, '#dec5cf', 88, 4);
      for (let qy = 61; qy < 112; qy += 6) {
        px(ctx, 12, qy, ROYAL_LIMESTONE.lit, 5, 4);
        px(ctx, 95, qy, ROYAL_LIMESTONE.dark, 5, 4);
      }

      // Sculpted French Mansard Plum-Slate Roof with Gold Cresting Rail
      drawSlopedRoof(ctx, 8, 21, 96, 38, 12, {
        base: '#6d3166',
        lit: '#944b8a',
        hi: '#b56ba8',
        dark: '#471c42',
        ridge: WARM_BRASS.lit,
        eave: ROYAL_LIMESTONE.lit
      });
      for (let rx = 22; rx <= 88; rx += 6) {
        px(ctx, rx, 16, O, 3, 5);
        px(ctx, rx + 1, 17, WARM_BRASS.lit, 1, 3);
      }
      px(ctx, 20, 18, WARM_BRASS.mid, 72, 1);

      // Twin Arched Gold-Trimmed Skylight Dormers
      for (const dx of [28, 70]) {
        px(ctx, dx - 1, 28, O, 14, 17);
        px(ctx, dx, 29, ROYAL_LIMESTONE.lit, 12, 15);
        drawArchedWindow(ctx, dx + 1, 30, 10, 13, ['#f472b6', '#fbcfe8', '#ffffff'], WARM_BRASS.deep);
      }

      // Full-Width Blush-and-Cream Striped Boutique Awning
      drawStripedAwning(ctx, 12, 69, 88, 10, '#be185d', '#fff1f5');

      // Glowing Boutique Display Windows with Rose Planter Boxes
      drawDetailWindow(ctx, 18, 83, 18, 17, {
        glass: '#f9a8d4',
        glow: '#fff1f7',
        frame: '#6d3166',
        flowers: ['#f43f5e', '#fb7185', LANTERN_GLOW.bright]
      });
      drawDetailWindow(ctx, 76, 83, 18, 17, {
        glass: '#f9a8d4',
        glow: '#fff1f7',
        frame: '#6d3166',
        flowers: ['#fb7185', '#f43f5e', LANTERN_GLOW.bright]
      });

      // Elegant Arched Boutique Entrance & Open Salon Scissors Emblem
      drawEntranceDoor(ctx, 44, 82, 24, 34, {
        frame: WARM_BRASS.deep,
        wood: '#702459',
        woodLit: '#9e3b80',
        woodDark: '#471538',
        metal: WARM_BRASS.hi
      });
      drawThemedLogo(ctx, 56, 52, 'salon_scissors');
    })
  );

  // ═══════════════════════════════════════════════════════════════════════
  // 9. VALENHOLD GRAND LIBRARY (112x126, 3x2 footprint)
  //    Scholarly Sandstone Hall: oxidized copper-teal roof with bronze
  //    finials, stepped central clock-and-tome pediment, tall cathedral-arch
  //    candlelit windows & mahogany double doors!
  // ═══════════════════════════════════════════════════════════════════════
  map.set(
    'cottage_library',
    makeCanvas(Math.round(3.5 * T), 126, (ctx) => {
      const baseY = 122;
      drawBaseShadow(ctx, 56, baseY, 50);

      // Warm Honey-Sandstone Ashlar Hall
      px(ctx, 11, 61, O, 90, 61);
      fillAshlarWall(
        ctx,
        12,
        62,
        88,
        59,
        {
          base: '#d9c5a0',
          lit: '#f0e1c2',
          hi: WARM_STUCCO.hi,
          dark: '#b39d76',
          mortar: '#877453'
        },
        6,
        12
      );
      // Grounded dressed sandstone plinth base flush to baseY = 122
      px(ctx, 10, 115, O, 92, 7);
      px(ctx, 11, 116, WEATHERED_STONE.mid, 90, 5);
      px(ctx, 11, 116, WEATHERED_STONE.hi, 90, 1);

      // Oxidized Copper-Teal Patina Roof with Twin Brass Finials
      drawSlopedRoof(ctx, 8, 27, 96, 35, 16, {
        base: '#2b6b6e',
        lit: '#479496',
        hi: '#6db8b8',
        dark: '#1a4547',
        ridge: WARM_BRASS.mid,
        eave: WARM_STUCCO.dark
      });
      for (const fx of [25, 86]) {
        px(ctx, fx - 1, 16, O, 3, 11);
        px(ctx, fx, 17, WARM_BRASS.lit, 1, 9);
      }

      // Stepped-Gable Scholar Clock Pediment Centerpiece
      px(ctx, 37, 19, O, 38, 43);
      px(ctx, 38, 20, '#e3d0ad', 36, 41);
      px(ctx, 43, 13, O, 26, 9);
      px(ctx, 44, 14, '#efe0c2', 24, 7);
      px(ctx, 49, 8, O, 14, 7);
      px(ctx, 50, 9, WARM_STUCCO.hi, 12, 5);
      // Circular Golden Scholar Clock Dial
      fillPixelEllipse(ctx, 56, 34, 9, 9, O);
      fillPixelEllipse(ctx, 56, 34, 8, 8, '#1e3a5f');
      fillPixelEllipse(ctx, 56, 34, 6, 6, LANTERN_GLOW.core);
      px(ctx, 55, 29, O, 2, 6);
      px(ctx, 56, 33, WARM_BRASS.dark, 4, 2);

      // Tall Candlelit Cathedral-Arch Library Windows
      drawArchedWindow(ctx, 18, 74, 16, 27, [WARM_BRASS.dark, LANTERN_GLOW.bright, LANTERN_GLOW.core], '#6e5c42');
      drawArchedWindow(ctx, 78, 74, 16, 27, [WARM_BRASS.dark, LANTERN_GLOW.bright, LANTERN_GLOW.core], '#6e5c42');

      // Carved Mahogany Double Library Doors & Open Tome Emblem
      drawEntranceDoor(
        ctx,
        43,
        83,
        26,
        39,
        {
          frame: '#6e5a40',
          wood: '#5e2c1d',
          woodLit: '#8a4530',
          woodDark: '#3b1910',
          metal: WARM_BRASS.lit
        },
        true
      );
      drawThemedLogo(ctx, 56, 62, 'library_book');
    })
  );

  // ═══════════════════════════════════════════════════════════════════════
  // 10. KNIGHTS' VANGUARD BASTION (144x126, 4x2 footprint -> 4.5 * 32px = 144px)
  //     Authentic Crenellated Medieval Stone Keep: twin taller flanking
  //     battlement watch turrets with flying crimson pennants, recessed iron
  //     portcullis archway, arrow-slits & azure-gold heraldic banners!
  // ═══════════════════════════════════════════════════════════════════════
  map.set(
    'fortress_knight',
    makeCanvas(Math.round(4.5 * T), 126, (ctx) => {
      const baseY = 122;
      drawBaseShadow(ctx, 72, baseY, 66);

      // Central Keep Curtain Wall (x=31..113, y=43..122)
      px(ctx, 30, 42, O, 84, 80);
      fillAshlarWall(
        ctx,
        31,
        43,
        82,
        78,
        {
          base: DARK_SLATE_STONE.lit,
          lit: DARK_SLATE_STONE.hi,
          dark: DARK_SLATE_STONE.mid,
          mortar: DARK_SLATE_STONE.deep
        },
        7,
        12
      );

      // Central Keep Crenellations (Battlement Merlons)
      for (let mx = 34; mx < 108; mx += 12) {
        px(ctx, mx, 34, O, 9, 9);
        px(ctx, mx + 1, 35, DARK_SLATE_STONE.hi, 7, 7);
        px(ctx, mx + 1, 35, FORGED_STEEL.lit, 7, 2);
      }

      // Twin Taller Flanking Battlement Watch Turrets (Left: x=7..37, Right: x=107..137)
      for (const tx of [7, 107]) {
        px(ctx, tx, 22, O, 30, 100);
        fillAshlarWall(
          ctx,
          tx + 1,
          23,
          28,
          98,
          {
            base: DARK_SLATE_STONE.mid,
            lit: DARK_SLATE_STONE.lit,
            hi: DARK_SLATE_STONE.hi,
            dark: DARK_SLATE_STONE.dark,
            mortar: DARK_SLATE_STONE.deep
          },
          7,
          9
        );
        // Flared turret crown & notched battlements
        px(ctx, tx - 2, 19, O, 34, 9);
        px(ctx, tx - 1, 20, DARK_SLATE_STONE.hi, 32, 7);
        for (let b = 0; b < 3; b++) {
          const bx = tx - 1 + b * 12;
          px(ctx, bx, 12, O, 8, 8);
          px(ctx, bx + 1, 13, FORGED_STEEL.mid, 6, 6);
          px(ctx, bx + 1, 13, FORGED_STEEL.hi, 6, 2);
        }
        // Dark arrow-slit embrasures
        px(ctx, tx + 13, 44, O, 4, 14);
        px(ctx, tx + 11, 50, O, 8, 2);
        px(ctx, tx + 13, 79, O, 4, 14);
        px(ctx, tx + 11, 85, O, 8, 2);

        // Flying Royal Crimson Pennant Flag atop each turret
        px(ctx, tx + 14, 2, O, 2, 11);
        px(ctx, tx + 16, 3, O, 12, 7);
        px(ctx, tx + 16, 4, '#b91c1c', 10, 5);
        px(ctx, tx + 18, 5, WARM_BRASS.lit, 6, 2);
      }

      // Tall Azure-and-Gold Heraldic Keep Banners flanking the gate
      for (const bx of [41, 94]) {
        px(ctx, bx, 53, O, 9, 26);
        px(ctx, bx + 1, 54, '#1d4ed8', 7, 23);
        px(ctx, bx + 4, 57, WARM_BRASS.lit, 1, 12);
        px(ctx, bx + 2, 61, WARM_BRASS.lit, 5, 2);
        px(ctx, bx + 2, 76, '#1d4ed8', 5, 3);
      }

      // Recessed Stone Gatehouse Archway + Raised Iron Portcullis + Heavy Oak Gates
      px(ctx, 53, 75, O, 38, 47);
      px(ctx, 55, 77, DARK_SLATE_STONE.dark, 34, 44);
      drawEntranceDoor(
        ctx,
        57,
        83,
        30,
        39,
        {
          frame: DARK_SLATE_STONE.deep,
          wood: OAK_WOOD.dark,
          woodLit: OAK_WOOD.mid,
          woodDark: OAK_WOOD.deep,
          metal: FORGED_STEEL.lit
        },
        true
      );
      // Iron portcullis teeth overhanging top of archway
      for (let gx = 59; gx <= 84; gx += 5) {
        px(ctx, gx, 77, WROUGHT_IRON.deep, 2, 11);
        px(ctx, gx, 87, FORGED_STEEL.mid, 2, 2);
      }
      px(ctx, 57, 81, WROUGHT_IRON.dark, 30, 2);

      drawThemedLogo(ctx, 72, 51, 'knight_helm');
    })
  );

  // ═══════════════════════════════════════════════════════════════════════
  // 11. RANGERS' ARCHERY WATCHTOWER (112x136, 3x2 footprint)
  //     Elevated Woodland Lookout: sturdy mossy weathered-stone base
  //     supporting cantilevered covered oak archer's gallery with parapets,
  //     bulls-eye emblem, steep forest-pine pyramidal roof & stag-antler finial!
  // ═══════════════════════════════════════════════════════════════════════
  map.set(
    'tower_archery',
    makeCanvas(Math.round(3.5 * T), 136, (ctx) => {
      const baseY = 132;
      drawBaseShadow(ctx, 56, baseY, 45);

      // Sturdy Mossy Cobblestone Tower Base (x=20..92, y=73..132)
      px(ctx, 20, 73, O, 72, 59);
      fillAshlarWall(
        ctx,
        21,
        74,
        70,
        57,
        {
          base: WEATHERED_STONE.mid,
          lit: WEATHERED_STONE.lit,
          hi: WEATHERED_STONE.hi,
          dark: WEATHERED_STONE.dark,
          mortar: WEATHERED_STONE.deep
        },
        6,
        11,
        true
      );

      // Angled Oak Corbel Struts supporting the cantilevered gallery
      for (const sx of [20, 42, 66, 87]) {
        px(ctx, sx, 70, O, 5, 13);
        px(ctx, sx + 1, 71, OAK_WOOD.dark, 3, 11);
        px(ctx, sx + 1, 71, OAK_WOOD.lit, 1, 10);
      }
      // Cantilevered outer knee brackets
      px(ctx, 15, 73, O, 6, 4);
      px(ctx, 16, 73, OAK_WOOD.mid, 4, 2);
      px(ctx, 91, 73, O, 6, 4);
      px(ctx, 92, 73, OAK_WOOD.dark, 4, 2);

      // Cantilevered Covered Wooden Archer's Lookout Gallery (x=13..99, y=43..73)
      px(ctx, 13, 43, O, 86, 30);
      px(ctx, 14, 44, OAK_WOOD.mid, 84, 28);
      for (let gx = 19; gx < 96; gx += 6) {
        px(ctx, gx, 44, OAK_WOOD.dark, 1, 28);
        px(ctx, gx + 2, 46, OAK_WOOD.lit, 2, 24);
      }
      // Open darkened lookout window gallery with timber parapet posts
      px(ctx, 19, 49, O, 74, 13);
      px(ctx, 20, 50, '#24170e', 72, 11);
      for (const px0 of [35, 55, 75]) {
        px(ctx, px0, 49, OAK_WOOD.mid, 3, 13);
      }
      // Hanging bullseye archery target emblem on gallery parapet
      fillPixelEllipse(ctx, 27, 66, 5, 5, O);
      fillPixelEllipse(ctx, 27, 66, 4, 4, CANVAS_CLOTH.hi);
      fillPixelEllipse(ctx, 27, 66, 2, 2, '#dc2626');
      px(ctx, 27, 66, WARM_BRASS.lit, 1, 1);

      // Steep Pyramidal Forest-Pine Shingle Watch Roof (y=7..44)
      for (let row = 0; row < 37; row++) {
        const hw = Math.round(3 + (row / 36) * 45);
        const y = 7 + row;
        px(ctx, 56 - hw - 1, y, O, hw * 2 + 2, 1);
        px(ctx, 56 - hw, y, '#245435', hw * 2, 1);
        px(ctx, 56 - hw, y, '#3f8a57', Math.max(2, Math.round(hw * 0.56)), 1);
        px(ctx, 56 - hw, y, '#59ab70', Math.max(1, Math.round(hw * 0.24)), 1);
        if (row % 5 === 0 && row > 5) px(ctx, 56 - hw + 1, y, '#173822', hw * 2 - 2, 1);
      }
      // Carved Golden Stag-Antler Weather Finial atop roof
      px(ctx, 55, 2, WARM_BRASS.lit, 2, 6);
      px(ctx, 50, 3, WARM_BRASS.hi, 5, 1);
      px(ctx, 57, 3, WARM_BRASS.hi, 5, 1);
      px(ctx, 49, 1, WARM_BRASS.hi, 2, 3);
      px(ctx, 61, 1, WARM_BRASS.hi, 2, 3);

      // Arched Ranger Lodge Door, Bow & Arrow Emblem & Grounded Woodland Shrubs
      drawEntranceDoor(ctx, 44, 95, 24, 37, {
        frame: OAK_WOOD.deep,
        wood: OAK_WOOD.dark,
        woodLit: OAK_WOOD.lit,
        woodDark: OAK_WOOD.deep,
        metal: '#4ade80'
      });
      drawThemedLogo(ctx, 56, 76, 'archery_bow');
      drawClusteredShrub(ctx, 21, baseY, LANTERN_GLOW.bright);
      drawClusteredShrub(ctx, 91, baseY, '#93c5fd');
    })
  );

  // ═══════════════════════════════════════════════════════════════════════
  // 12. BARNABY'S LAKESIDE BOATHOUSE (112x118, 3x2 footprint)
  //     Weathered Coastal Cedar & Driftwood Lodge: mossy dock pilings,
  //     slanted sea-slate roof with cedar repair planks, side bait porch
  //     with traps & beacon lantern, draped fishing net & harbor lifebuoy!
  // ═══════════════════════════════════════════════════════════════════════
  map.set(
    'cottage_boathouse',
    makeCanvas(Math.round(3.5 * T), 118, (ctx) => {
      const baseY = 114;
      drawBaseShadow(ctx, 56, baseY, 51);

      // Barnacle-Ringed Driftwood Pier Pilings & Dock Deck Foundation (y=101..114)
      for (const px0 of [12, 34, 56, 78, 97]) {
        px(ctx, px0, 102, O, 6, 12);
        px(ctx, px0 + 1, 103, AGED_WOOD.dark, 4, 10);
        px(ctx, px0 + 1, 103, AGED_WOOD.mid, 2, 7);
        px(ctx, px0 + 1, 110, MOSS_GREEN.dark, 4, 2);
      }
      px(ctx, 8, 100, O, 96, 6);
      px(ctx, 9, 101, AGED_WOOD.mid, 94, 4);
      px(ctx, 9, 101, AGED_WOOD.hi, 94, 1);

      // Weathered Coastal Plank Boathouse Walls (x=11..85, y=56..101)
      px(ctx, 11, 56, O, 74, 45);
      px(ctx, 12, 57, '#6d7b85', 72, 43);
      for (let py = 62; py < 98; py += 5) {
        px(ctx, 12, py, '#4a555e', 72, 1);
        px(ctx, 13, py - 3, '#8897a3', 70, 1);
      }
      px(ctx, 12, 57, AGED_WOOD.dark, 4, 43);
      px(ctx, 80, 57, AGED_WOOD.dark, 4, 43);

      // Slanted Patchwork Driftwood & Sea-Slate Roof
      drawSlopedRoof(
        ctx,
        6,
        22,
        84,
        36,
        12,
        {
          base: SEA_SLATE_ROOF.mid,
          lit: SEA_SLATE_ROOF.lit,
          hi: SEA_SLATE_ROOF.hi,
          dark: SEA_SLATE_ROOF.dark,
          ridge: AGED_WOOD.lit,
          eave: AGED_WOOD.dark
        },
        { rafterColor: AGED_WOOD.mid, mossAccents: true }
      );
      // Driftwood repair planks patched onto slate roof
      px(ctx, 22, 35, AGED_WOOD.mid, 15, 7);
      px(ctx, 23, 36, AGED_WOOD.hi, 13, 2);
      px(ctx, 57, 41, AGED_WOOD.dark, 14, 7);
      // Warm stove chimney centered near x=21 (0.19*112)
      px(ctx, 15, 9, O, 11, 20);
      px(ctx, 16, 10, WEATHERED_STONE.dark, 9, 18);
      px(ctx, 16, 10, WEATHERED_STONE.mid, 4, 18);
      px(ctx, 14, 7, O, 13, 3);
      px(ctx, 15, 8, WEATHERED_STONE.lit, 11, 1);

      // Covered Side Bait-Porch Lean-To (Right: x=83..107, y=62..101)
      for (let r = 0; r < 11; r++) {
        px(ctx, 83, 61 + r, O, 23 + Math.floor(r / 3), 1);
        px(ctx, 84, 62 + r, r % 3 === 0 ? AGED_WOOD.dark : AGED_WOOD.mid, 21 + Math.floor(r / 3), 1);
      }
      px(ctx, 101, 72, O, 5, 29);
      px(ctx, 102, 73, AGED_WOOD.mid, 3, 27);
      // Stacked wooden crab/bait trap under porch
      px(ctx, 87, 88, O, 13, 12);
      px(ctx, 88, 89, OAK_WOOD.mid, 11, 10);
      px(ctx, 90, 91, OAK_WOOD.deep, 7, 6);
      px(ctx, 93, 91, OAK_WOOD.hi, 1, 6);
      // Glowing Brass Harbor Beacon Lantern hanging from right eave
      px(ctx, 99, 73, O, 5, 7);
      px(ctx, 100, 74, LANTERN_GLOW.bright, 3, 5);
      px(ctx, 101, 75, LANTERN_GLOW.core, 1, 2);

      // Draped Woven Drying Fishing Net across left boathouse wall
      for (let ny = 64; ny < 93; ny += 3) {
        for (let nx = 17; nx < 34; nx += 3) {
          px(ctx, nx, ny, CANVAS_CLOTH.lit, 2, 1);
          px(ctx, nx + 1, ny + 1, CANVAS_CLOTH.dark, 1, 1);
        }
      }
      // Classic Red-and-White Harbor Lifebuoy Ring
      fillPixelEllipse(ctx, 73, 78, 6, 6, O);
      fillPixelEllipse(ctx, 73, 78, 5, 5, '#f8fafc');
      px(ctx, 72, 73, '#dc2626', 3, 2);
      px(ctx, 72, 81, '#dc2626', 3, 2);
      px(ctx, 68, 77, '#dc2626', 2, 3);
      px(ctx, 76, 77, '#dc2626', 2, 3);
      fillPixelEllipse(ctx, 73, 78, 2, 2, '#6d7b85');

      // Boathouse Arched Cedar Door & Leaping Fish Emblem
      drawEntranceDoor(ctx, 37, 68, 24, 33, {
        frame: AGED_WOOD.deep,
        wood: OAK_WOOD.mid,
        woodLit: OAK_WOOD.hi,
        woodDark: OAK_WOOD.dark,
        metal: '#7dd3fc'
      });
      drawThemedLogo(ctx, 49, 52, 'boathouse_fish');
    })
  );

  // ═══════════════════════════════════════════════════════════════════════
  // 13. STARFALL COASTAL WATCHHOUSE (112x124, 3x2 footprint -> 3.5 * 32px)
  //     Hero Starfall Landing Landmark at exact 32px/tile pixel parity with
  //     Pass 1 props and Pass 2 terrain: hand-scalloped sea-slate shingled
  //     roof with timber rafter tails, glowing harbor beacon cupola, right
  //     fieldstone hearth chimney (x ~ 0.84), sun-warmed stucco & driftwood
  //     half-timber facade, mossy weathered-stone plinth flush into meadow
  //     turf, crisp WATCH signboard, Starfall pennants, coiled rope & shrubs!
  // ═══════════════════════════════════════════════════════════════════════
  map.set(
    'cottage_watchhouse',
    makeCanvas(Math.round(3.5 * T), 124, (ctx) => {
      const baseY = 120;
      drawBaseShadow(ctx, 56, baseY, 47);

      // Sun-Warmed Coastal Stucco & Driftwood Half-Timber Facade (x=10..102, y=66..120)
      px(ctx, 10, 66, O, 92, 54);
      fillPlasterWall(ctx, 11, 67, 90, 36, WARM_STUCCO);

      // Rugged Mossy Coastal Fieldstone Foundation Plinth (y=103..119 — flush at baseY=120!)
      fillAshlarWall(
        ctx,
        11,
        103,
        90,
        16,
        {
          base: WEATHERED_STONE.mid,
          lit: WEATHERED_STONE.lit,
          hi: WEATHERED_STONE.hi,
          dark: WEATHERED_STONE.dark,
          mortar: WEATHERED_STONE.deep
        },
        5,
        12,
        true
      );
      // Subtle grounded base contact seam right above the grass edge
      px(ctx, 11, 117, 'rgba(20, 16, 12, 0.28)', 90, 2);

      // Stout 4px Weathered Driftwood Half-Timber Corner & Bay Posts (world-matched 32px/tile craft)
      for (const tx of [11, 34, 74, 97]) {
        if (tx < 95) px(ctx, tx + 4, 68, 'rgba(28, 20, 15, 0.22)', 1, 34);
        px(ctx, tx, 67, AGED_WOOD.deep, 4, 52);
        px(ctx, tx + 1, 68, AGED_WOOD.mid, 2, 50);
        px(ctx, tx + 1, 68, AGED_WOOD.lit, 1, 50);
      }
      // Horizontal driftwood belt beam separating stucco wall & stone plinth
      px(ctx, 11, 100, O, 90, 4);
      px(ctx, 11, 101, AGED_WOOD.dark, 90, 2);
      px(ctx, 11, 101, AGED_WOOD.lit, 90, 1);

      // Generous 3/4 Top-Down Sea-Weathered Slate Shingled Roof (y=23..67 — 44px deep pitch!)
      drawSlopedRoof(
        ctx,
        4,
        23,
        104,
        44,
        15,
        {
          base: SEA_SLATE_ROOF.mid,
          lit: SEA_SLATE_ROOF.lit,
          hi: SEA_SLATE_ROOF.hi,
          dark: SEA_SLATE_ROOF.dark,
          ridge: AGED_WOOD.lit,
          eave: AGED_WOOD.dark
        },
        { rafterColor: AGED_WOOD.mid, mossAccents: true }
      );

      // Stout Fieldstone Hearth Chimney on right roof (centered at x=94 = 0.84*112)
      px(ctx, 86, 11, O, 15, 30);
      fillAshlarWall(
        ctx,
        87,
        12,
        13,
        28,
        {
          base: WEATHERED_STONE.mid,
          lit: WEATHERED_STONE.lit,
          hi: WEATHERED_STONE.hi,
          dark: WEATHERED_STONE.dark,
          mortar: WEATHERED_STONE.deep
        },
        5,
        7
      );
      px(ctx, 84, 9, O, 19, 4);
      px(ctx, 85, 10, WEATHERED_STONE.lit, 17, 2);
      px(ctx, 85, 10, WEATHERED_STONE.hi, 8, 1);

      // Glowing Harbor Beacon Watch Cupola nestled into the central roof ridge
      px(ctx, 44, 13, O, 24, 18);
      px(ctx, 45, 14, AGED_WOOD.dark, 22, 16);
      px(ctx, 47, 16, LANTERN_GLOW.warm, 18, 11);
      px(ctx, 48, 17, LANTERN_GLOW.bright, 16, 9);
      px(ctx, 50, 18, LANTERN_GLOW.core, 9, 5);
      // Cupola timber mullions
      px(ctx, 52, 15, AGED_WOOD.deep, 1, 13);
      px(ctx, 59, 15, AGED_WOOD.deep, 1, 13);
      px(ctx, 46, 21, AGED_WOOD.deep, 20, 1);
      // Weathered verdigris-copper mini hip roof + brass compass spire finial
      for (let ry = 0; ry < 9; ry++) {
        const hw = Math.round(3 + ry * 1.4);
        px(ctx, 56 - hw - 1, 5 + ry, O, hw * 2 + 2, 1);
        px(ctx, 56 - hw, 5 + ry, ry < 3 ? '#5fa89f' : ry < 6 ? '#3d7d78' : '#265956', hw * 2, 1);
        px(ctx, 56 - hw, 5 + ry, 'rgba(255,255,255,0.16)', Math.max(2, Math.floor(hw * 0.55)), 1);
      }
      px(ctx, 55, 1, O, 2, 5);
      px(ctx, 55, 1, WARM_BRASS.hi, 2, 2);

      // Warm Amber Watchhouse Windows with Sea-Blue Shutters & Blooming Coastal Windowboxes
      drawDetailWindow(ctx, 18, 76, 12, 12, {
        glass: LANTERN_GLOW.warm,
        glow: LANTERN_GLOW.core,
        frame: OAK_WOOD.deep,
        shutter: SEA_SLATE_ROOF.dark
      });
      drawDetailWindow(ctx, 82, 76, 12, 12, {
        glass: LANTERN_GLOW.warm,
        glow: LANTERN_GLOW.core,
        frame: OAK_WOOD.deep,
        shutter: SEA_SLATE_ROOF.dark
      });
      for (const wx of [16, 80]) {
        px(ctx, wx, 88, O, 16, 6);
        px(ctx, wx + 1, 89, OAK_WOOD.mid, 14, 4);
        px(ctx, wx + 1, 89, OAK_WOOD.lit, 14, 1);
        px(ctx, wx + 2, 87, MOSS_GREEN.dark, 12, 3);
        px(ctx, wx + 3, 86, LANTERN_GLOW.bright, 2, 2);
        px(ctx, wx + 7, 86, '#7dd3fc', 2, 2);
        px(ctx, wx + 11, 87, LANTERN_GLOW.core, 2, 1);
      }

      // Twin Azure-and-Gold Starfall Watch Pennants flanking the arched doorway
      for (const bx of [39, 67]) {
        px(ctx, bx, 75, O, 6, 19);
        px(ctx, bx + 1, 76, '#1b4970', 4, 16);
        px(ctx, bx + 2, 77, '#2b6b9e', 2, 12);
        px(ctx, bx + 2, 79, WARM_BRASS.hi, 2, 5);
        px(ctx, bx + 1, 81, WARM_BRASS.hi, 4, 1);
        px(ctx, bx + 2, 91, '#1b4970', 2, 2);
      }

      // Coiled nautical mooring rope resting on ground against left stone plinth
      px(ctx, 20, 110, O, 11, 9);
      px(ctx, 21, 111, CANVAS_CLOTH.mid, 9, 7);
      px(ctx, 22, 112, CANVAS_CLOTH.hi, 7, 1);
      px(ctx, 22, 114, CANVAS_CLOTH.deep, 7, 1);
      px(ctx, 22, 116, CANVAS_CLOTH.lit, 7, 1);

      // Glowing brass entrance lantern bracket beside the right door frame
      px(ctx, 70, 96, O, 5, 7);
      px(ctx, 71, 97, LANTERN_GLOW.bright, 3, 5);
      px(ctx, 72, 98, LANTERN_GLOW.core, 1, 2);

      // Sturdy Arched Oak Watchhouse Double Doors flush on ground plinth (y=84..120)
      drawEntranceDoor(
        ctx,
        44,
        84,
        24,
        36,
        {
          frame: OAK_WOOD.deep,
          wood: OAK_WOOD.mid,
          woodLit: OAK_WOOD.hi,
          woodDark: OAK_WOOD.dark,
          metal: WARM_BRASS.lit
        },
        true
      );

      // Golden Starfall compass rose medallion centered on the central eave header
      drawThemedLogo(ctx, 56, 62, 'watchhouse_compass');

      // Hand-clustered coastal garden shrubs hugging left & right stone plinth corners into meadow turf
      drawClusteredShrub(ctx, 11, baseY, LANTERN_GLOW.bright, '#93c5fd');
      drawClusteredShrub(ctx, 101, baseY, '#93c5fd', LANTERN_GLOW.bright);
    })
  );

  return map;
}
