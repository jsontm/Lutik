import type { EmoteId, MountId } from '@lutik/shared';
import { applyPixelOutline, bakeSprite, type Palette } from './pixelArt';

interface PixelSpriteSpec {
  rows: string[];
  palette: Palette;
}

// 24x18 crisp pixel-art mount sprites (facing RIGHT; mirrored automatically when riding left)
const MOUNT_SPRITE_SPECS: Record<MountId, PixelSpriteSpec> = {
  // 1. Valenhold Meadow Pony — Warm chestnut pony with cream mane, crimson saddle blanket & golden bridle
  meadow_pony: {
    palette: {
      b: '#b97236',
      B: '#8c4f20',
      d: '#593011',
      m: '#f5e2b8',
      M: '#cfb27a',
      r: '#c9382e',
      y: '#f5c64f',
      k: '#1a130e',
      w: '#ffffff'
    },
    rows: [
      '........................',
      '................mM......',
      '...............mbbm.....',
      '...............bbbbB....',
      '..............mbwkbbB...',
      '..............mbbbbby...',
      '.............mMbbbB.....',
      '....mm......mMbbbb......',
      '...mMm.BBBBrrrrrrB......',
      '..mMm.BbbbbrryyrrbbB....',
      '..mM..BbbbbbbbbbbbbB....',
      '......BbbbbbbbbbbbbB....',
      '.......BBbbbbbbbbBB.....',
      '.......BbB......BbB.....',
      '.......BbB......BbB.....',
      '.......ddB......ddB.....',
      '.......kk.......kk......',
      '........................'
    ]
  },

  // 2. Starlight Reef Turtle — Luminous teal-azure giant sea turtle with golden rune shell & glowing crest
  reef_turtle: {
    palette: {
      s: '#0ea5e9',
      S: '#0369a1',
      d: '#0c4a6e',
      g: '#34d399',
      G: '#059669',
      y: '#fde047',
      c: '#bae6fd',
      k: '#0f172a',
      w: '#ffffff'
    },
    rows: [
      '........................',
      '........................',
      '........................',
      '........ssssss..........',
      '......ssSccccSss........',
      '.....sSsySSSSysSs.......',
      '....sSsSSccccSSsSs..ggg.',
      '...sSSsSsySSysSsSSsgwkgg',
      '...dSSsSSSSSSSSsSSgggggg',
      '..ddyyyyyyyyyyyyyyGGggg.',
      '..GGddddddddddddddGGG...',
      '...GGggGG....GGggGG.....',
      '..GGgggG......GgggGG....',
      '..GgggG........GgggG....',
      '...GGG..........GGG.....',
      '........................',
      '........................',
      '........................'
    ]
  },

  // 3. Ironpeak War Ram — Thick wool-armored mountain ram with sweeping golden horns & mithril hooves
  iron_ram: {
    palette: {
      w: '#e2e8f0',
      W: '#cbd5e1',
      s: '#64748b',
      d: '#334155',
      y: '#f59e0b',
      Y: '#b45309',
      o: '#fb923c',
      r: '#dc2626',
      k: '#0f172a'
    },
    rows: [
      '........................',
      '..............yyY.......',
      '.............yY.Yy......',
      '.............y..wyy.....',
      '..............wWwkss....',
      '.............wwWWsss....',
      '............wwwWWss.....',
      '.....WW....wwwWWW.......',
      '....WWWWssrrrrrrWW......',
      '...WWwwwWwrroorrwWW.....',
      '...WwwwwwwwwwwwwwwW.....',
      '....WWwwwwwwwwwwWW......',
      '......ssWWwwwwWWss......',
      '.......ss.......ss......',
      '.......ss.......ss......',
      '.......dd.......dd......',
      '.......oo.......oo......',
      '........................'
    ]
  },

  // 4. Sunrunner Strider — Swift golden-plumed desert ostrich/chocobo-inspired dune runner with scarlet saddle
  sand_strider: {
    palette: {
      y: '#fbbf24',
      Y: '#d97706',
      c: '#fef08a',
      o: '#ea580c',
      r: '#dc2626',
      t: '#14b8a6',
      k: '#1c1917',
      w: '#ffffff'
    },
    rows: [
      '...............cc.......',
      '..............cyyc......',
      '..............ywykooo...',
      '..............yyyyooo...',
      '...............yyY......',
      '...............yyY......',
      '....cc........yyyY......',
      '...cyyY.YYrrrryyy.......',
      '..cyyyYyyrrttrryyY......',
      '...YyyyyyyyyyyyyY.......',
      '....YYyyyyyyyyYY........',
      '......YYYyyYYY..........',
      '........o..o............',
      '........o..o............',
      '.......o....o...........',
      '......oo....oo..........',
      '.....oo......oo.........',
      '........................'
    ]
  },

  // 5. Glacier Frost Stag — Ethereal snow-white & ice-blue royal stag with glowing crystalline antlers
  frost_stag: {
    palette: {
      c: '#bae6fd',
      C: '#38bdf8',
      w: '#f8fafc',
      s: '#cbd5e1',
      b: '#0284c7',
      y: '#fef08a',
      k: '#0f172a'
    },
    rows: [
      '.............c..c.c.....',
      '..............cc.c......',
      '...............cC.......',
      '..............wwcw......',
      '..............wkwws.....',
      '..............wwwww.....',
      '.............Cwwww......',
      '.....w......CCwww.......',
      '....wws.ssbbbbbbw.......',
      '...swwwwwbbCyyCbbw......',
      '....swwwwwwwwwwwws......',
      '.....sswwwwwwwwss.......',
      '.......sw......sw.......',
      '.......sw......sw.......',
      '.......sC......sC.......',
      '.......bb......bb.......',
      '.......CC......CC.......',
      '........................'
    ]
  },

  // 6. Abyssal Rift Drake — Winged obsidian & amethyst astral drake with glowing violet runes & golden eyes
  rift_drake: {
    palette: {
      p: '#a855f7',
      P: '#6b21a8',
      d: '#2e1065',
      l: '#e9d5ff',
      y: '#fde047',
      c: '#38bdf8',
      k: '#090612'
    },
    rows: [
      '......lP................',
      '.....lpPP........lp.....',
      '....lppPPP......lppP....',
      '...lppPPPP......pykpP...',
      '....PPPppPP....dpppppp..',
      '.....PPpppPP..dppPPll...',
      '..l...dPPPPppdpppP......',
      '.lpP..ddPPpccccppP......',
      '..PPdddppppppppppP......',
      '...dPPPPppppppppP.......',
      '.....ddPPppppPPd........',
      '.......dP....dP.........',
      '.......pP....pP.........',
      '......lp......lp........',
      '......ll......ll........',
      '........................',
      '........................',
      '........................'
    ]
  }
};

// 16x16 crisp pixel-art emote icons for overhead bubbles & picker buttons
const EMOTE_SPRITE_SPECS: Record<EmoteId, PixelSpriteSpec> = {
  wave: {
    palette: {
      y: '#fde047',
      Y: '#eab308',
      o: '#ca8a04',
      w: '#ffffff',
      c: '#38bdf8'
    },
    rows: [
      '................',
      '..c....yy..yy...',
      '.c...yyyyyyyy...',
      '....yyyyyyyyy...',
      '...yyyyyYyyyy...',
      '...yyyyyYyyyy...',
      '...yyyyyyyyyy...',
      '..yyyyyyyyyyy...',
      '..yyyyyyyyyyY...',
      '...yyyyyyyyY....',
      '....yyyyyyY.....',
      '.....yyyyY......',
      '......ooY.......',
      '................',
      '................',
      '................'
    ]
  },
  cheer: {
    palette: {
      g: '#4ade80',
      G: '#16a34a',
      y: '#fde047',
      r: '#fb7185',
      c: '#38bdf8',
      w: '#ffffff'
    },
    rows: [
      '................',
      '..y....r....c...',
      '....w.....w.....',
      '..g...yyy...g...',
      '.....yyyyy......',
      '....yywyywy.....',
      '....yyyyyyy.....',
      '...ryyyyyyyr....',
      '....yyyyyyy.....',
      '....yGyyyGy.....',
      '.....yGGGy......',
      '......yyy.......',
      '..c.........r...',
      '................',
      '................',
      '................'
    ]
  },
  heart: {
    palette: {
      r: '#f43f5e',
      R: '#be123c',
      p: '#fda4af',
      w: '#ffffff'
    },
    rows: [
      '................',
      '................',
      '...rrr....rrr...',
      '..rpppr..rrrrr..',
      '.rpwppprrrrrrrR.',
      '.rppprrrrrrrrrR.',
      '.rrrrrrrrrrrrrR.',
      '..rrrrrrrrrrrR..',
      '...rrrrrrrrrR...',
      '....rrrrrrrR....',
      '.....rrrrrR.....',
      '......rrrR......',
      '.......rR.......',
      '................',
      '................',
      '................'
    ]
  },
  laugh: {
    palette: {
      y: '#facc15',
      Y: '#ca8a04',
      k: '#1c1917',
      w: '#ffffff',
      r: '#ef4444',
      c: '#38bdf8'
    },
    rows: [
      '................',
      '.....yyyyyy.....',
      '...yyyyyyyyyy...',
      '..yyyyyyyyyyyy..',
      '..yykkyyyykkcy..',
      '.yyykkyyyykccyy.',
      '.yyyyyyyyyyyyyy.',
      '.yyykkkkkkkkkyy.',
      '.yyykwwwwwwwkyy.',
      '..yyykrrrrrkyy..',
      '..yyyykkkkkyyy..',
      '...yyyyyyyyyy...',
      '.....YYYYYY.....',
      '................',
      '................',
      '................'
    ]
  },
  sweat: {
    palette: {
      c: '#38bdf8',
      C: '#0284c7',
      l: '#bae6fd',
      w: '#ffffff',
      y: '#fde047',
      k: '#1e293b'
    },
    rows: [
      '................',
      '.......c........',
      '......ccc.......',
      '.....clwcc......',
      '.....clccc......',
      '....clccccC.....',
      '....clccccC.....',
      '...clccccccC....',
      '...clccccccC....',
      '...ccccccccC....',
      '....ccccccC.....',
      '.....cCCCC......',
      '................',
      '................',
      '................',
      '................'
    ]
  },
  gg: {
    palette: {
      y: '#fde047',
      Y: '#f59e0b',
      o: '#b45309',
      w: '#ffffff'
    },
    rows: [
      '................',
      '................',
      '................',
      '..yyyy....yyyy..',
      '.ywyyY...ywyyY..',
      '.yy......yy.....',
      '.yy.yyy..yy.yyy.',
      '.yy..yy..yy..yy.',
      '.yyyyyY..yyyyyY.',
      '..yyyy....yyyy..',
      '..oooo....oooo..',
      '................',
      '................',
      '................',
      '................',
      '................'
    ]
  },
  skull: {
    palette: {
      w: '#f8fafc',
      s: '#cbd5e1',
      d: '#64748b',
      k: '#0f172a'
    },
    rows: [
      '................',
      '.....wwwwww.....',
      '...wwwwwwwwww...',
      '..wwwwwwwwwwws..',
      '..wwwkkwwkkwws..',
      '..wwwkkwwkkwws..',
      '..wwwwwwwwwwws..',
      '...wwwwkkwwws...',
      '....wwwwwwws....',
      '....wkwkwkws....',
      '....wkwkwkws....',
      '.....sssssd.....',
      '................',
      '................',
      '................',
      '................'
    ]
  },
  star: {
    palette: {
      y: '#fef08a',
      Y: '#facc15',
      p: '#c084fc',
      w: '#ffffff'
    },
    rows: [
      '................',
      '.......y........',
      '......ywy.......',
      '......yyy.......',
      '.....yyyyy......',
      '.pyyyyyyyyyyyyp.',
      '..yyyywyyyyyyy..',
      '...yyyyyyyyyy...',
      '....yyyyyyyy....',
      '....yyyyyyyy....',
      '...yyyy..yyyy...',
      '..yyyY....Yyyy..',
      '..pp........pp..',
      '................',
      '................',
      '................'
    ]
  }
};

export interface MountSeatLayout {
  /** Fraction of mount width to shift rider back toward the saddle (away from mount head) */
  seatBackFrac: number;
  /** Fraction of mount height where the rider's hips meet the saddle */
  seatRowFrac: number;
  /** Mount draw width as a multiple of tile size */
  scale: number;
}

const MOUNT_SEAT_LAYOUTS: Record<MountId, MountSeatLayout> = {
  meadow_pony: { seatBackFrac: 0.06, seatRowFrac: 0.47, scale: 1.44 },
  reef_turtle: { seatBackFrac: 0.06, seatRowFrac: 0.25, scale: 1.44 },
  iron_ram: { seatBackFrac: 0.08, seatRowFrac: 0.47, scale: 1.44 },
  sand_strider: { seatBackFrac: 0.06, seatRowFrac: 0.43, scale: 1.44 },
  frost_stag: { seatBackFrac: 0.08, seatRowFrac: 0.47, scale: 1.44 },
  rift_drake: { seatBackFrac: 0.01, seatRowFrac: 0.38, scale: 1.48 }
};

export function getMountSeatLayout(mountId: MountId): MountSeatLayout {
  return MOUNT_SEAT_LAYOUTS[mountId] ?? MOUNT_SEAT_LAYOUTS.meadow_pony;
}

const mountCanvasCache = new Map<MountId, HTMLCanvasElement>();
const mountUrlCache = new Map<MountId, string>();
const emoteCanvasCache = new Map<EmoteId, HTMLCanvasElement>();
const emoteUrlCache = new Map<EmoteId, string>();

export function getMountSpriteCanvas(mountId: MountId): HTMLCanvasElement {
  const existing = mountCanvasCache.get(mountId);
  if (existing) return existing;
  const spec = MOUNT_SPRITE_SPECS[mountId] ?? MOUNT_SPRITE_SPECS.meadow_pony;
  const canvas = bakeSprite(spec.rows, spec.palette);
  applyPixelOutline(canvas, '#140f0c');
  mountCanvasCache.set(mountId, canvas);
  return canvas;
}

export function getMountSpriteDataUrl(mountId: MountId): string {
  const existing = mountUrlCache.get(mountId);
  if (existing) return existing;
  const url = getMountSpriteCanvas(mountId).toDataURL('image/png');
  mountUrlCache.set(mountId, url);
  return url;
}

export function getEmoteSpriteCanvas(emoteId: EmoteId): HTMLCanvasElement {
  const existing = emoteCanvasCache.get(emoteId);
  if (existing) return existing;
  const spec = EMOTE_SPRITE_SPECS[emoteId] ?? EMOTE_SPRITE_SPECS.wave;
  const canvas = bakeSprite(spec.rows, spec.palette);
  applyPixelOutline(canvas, '#140f0c');
  emoteCanvasCache.set(emoteId, canvas);
  return canvas;
}

export function getEmoteSpriteDataUrl(emoteId: EmoteId): string {
  const existing = emoteUrlCache.get(emoteId);
  if (existing) return existing;
  const url = getEmoteSpriteCanvas(emoteId).toDataURL('image/png');
  emoteUrlCache.set(emoteId, url);
  return url;
}
