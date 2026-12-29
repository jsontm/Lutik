import type { EmoteId, MountId } from '@lutik/shared';
import { isConstrainedMobileDevice, lruSetCanvas, trimCanvasMap } from './canvasMemory';
import type { SpriteView5 } from './directionalFacing';
import { buildDirectionalMountRows, type MountStrideFrame } from './mountDirectionalSprites';
import { applyPixelOutline, bakeSprite, type Palette } from './pixelArt';

export type MountSpriteView = SpriteView5;
export type { MountStrideFrame };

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
  },

  // 7. Gilded Arena Charger — Crimson-and-gold barded colosseum warhorse earned at Endless Trial Wave 10
  arena_charger: {
    palette: {
      w: '#f8fafc',
      s: '#cbd5e1',
      S: '#94a3b8',
      r: '#e11d48',
      R: '#9f1239',
      y: '#fde047',
      Y: '#d97706',
      k: '#181014',
      h: '#ffffff'
    },
    rows: [
      '........................',
      '...............ry.......',
      '..............rryy......',
      '..............wwyyw.....',
      '.............swkhyw.....',
      '............swwwyYww....',
      '...........sSwwrry......',
      '....rr....sSwwwrr.......',
      '...rRr.YYrrrrrrry.......',
      '..rRr.YyyrrrrryywwS.....',
      '..rR..YwwrryyrrwwwS.....',
      '......YwwwwwwwwwwwS.....',
      '.......YYwwwwwwwwSS.....',
      '.......SwS......SwS.....',
      '.......SwS......SwS.....',
      '.......yYS......yYS.....',
      '.......kk.......kk......',
      '........................'
    ]
  },

  // 8. Caldera Magma Drake — Obsidian-plated volcanic dragon with glowing molten magma veins & fiery ember wings
  magma_drake: {
    palette: {
      o: '#f97316',
      O: '#c2410c',
      r: '#ef4444',
      d: '#1c1917',
      D: '#292524',
      s: '#44403c',
      y: '#fde047',
      w: '#fef9c3',
      k: '#0c0a09'
    },
    rows: [
      '......yo................',
      '.....yooO........yy.....',
      '....yoorOO......yoDO....',
      '...yoorOOD......yDkDO...',
      '....OOorOOD....dDDDDDD..',
      '.....OoorOOD..dDDDsyw...',
      '..y...dOODDodDDDDs......',
      '.yoO..ddDDoyyyyDDs......',
      '..OOdddDDDrrroDDDs......',
      '...dOODDDDDoDDDDs.......',
      '.....ddDDDDDDdd.........',
      '.......dD....dD.........',
      '.......oD....oD.........',
      '......yo......yo........',
      '......yy......yy........',
      '........................',
      '........................',
      '........................'
    ]
  }
};

interface EmoteFrameSpec {
  /** Primary silhouette rows (automatically receive a crisp 1px dark outline) */
  rows: string[];
  /** Optional crisp sparkle / tear / wave-arc overlay rows drawn un-outlined on top */
  fxRows?: string[];
}

interface AnimatedEmoteSpriteSpec {
  palette: Palette;
  frames: [EmoteFrameSpec, EmoteFrameSpec];
}

// 20x20 crisp 16-bit shaded & outlined 2-frame animated pixel-art emotes
const EMOTE_SPRITE_SPECS: Record<EmoteId, AnimatedEmoteSpriteSpec> = {
  wave: {
    palette: {
      h: '#fef9c3',
      y: '#facc15',
      Y: '#eab308',
      o: '#b45309',
      b: '#2563eb',
      B: '#1e40af',
      g: '#fde047',
      c: '#38bdf8',
      w: '#ffffff'
    },
    frames: [
      {
        rows: [
          '....................',
          '....................',
          '........hh..hh......',
          '......hhhyhhyy......',
          '.....hyhyhyhyyh.....',
          '.....hyhyhyhyyy.....',
          '.....hyyhyyyhyy.....',
          '...hhhyyyyyyyyy.....',
          '..hyyhyyyyyyyyy.....',
          '..hyyyyyyYyyyyY.....',
          '...hyyyyyYyyyY......',
          '....yyyyyyyyY.......',
          '....yyyyyyyY........',
          '.....yyyyyY.........',
          '......yyyyo.........',
          '.....bbbbbbB........',
          '.....bbgbbbB........',
          '......BBBBBB........',
          '....................',
          '....................'
        ],
        fxRows: [
          '....................',
          '...c................',
          '..w.................',
          '..c.............w...',
          '................c...',
          '.................c..',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................'
        ]
      },
      {
        rows: [
          '....................',
          '.........hh..hh.....',
          '.......hhhyhhyy.....',
          '......hyhyhyhyyh....',
          '......hyhyhyhyyy....',
          '......hyyhyyyhyy....',
          '....hhhyyyyyyyyy....',
          '...hyyhyyyyyyyyy....',
          '...hyyyyyyYyyyyY....',
          '....hyyyyyYyyyY.....',
          '.....yyyyyyyyY......',
          '.....yyyyyyyY.......',
          '......yyyyyY........',
          '......yyyyo.........',
          '.....bbbbbbB........',
          '.....bbgbbbB........',
          '......BBBBBB........',
          '....................',
          '....................',
          '....................'
        ],
        fxRows: [
          '....................',
          '....c...............',
          '...w................',
          '..c...............w.',
          '..c..............c..',
          '.................c..',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................'
        ]
      }
    ]
  },
  cheer: {
    palette: {
      h: '#fef08a',
      y: '#facc15',
      Y: '#eab308',
      o: '#ca8a04',
      k: '#1c1917',
      p: '#fb7185',
      r: '#e11d48',
      w: '#ffffff',
      c: '#38bdf8',
      g: '#4ade80',
      m: '#c084fc'
    },
    frames: [
      {
        rows: [
          '....................',
          '....................',
          '....................',
          '.......hhhhhh.......',
          '.....hhyyyyyyY......',
          '....hyyyyyyyyyY.....',
          '..hhhyykkyykkyYhhh..',
          '..hyyykyykyykyyyyY..',
          '...hyyyyyyyyyyyyY...',
          '....yppyyyyyyppY....',
          '....yyykkkkkkyyY....',
          '....yyykwwwwkyyY....',
          '.....yykrrrrkyY.....',
          '......yykkkkyY......',
          '.......YYYYYY.......',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................'
        ],
        fxRows: [
          '...c.....w.....g....',
          '....c.........g.....',
          '..p.............m...',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '..g.............c...',
          '....................',
          '....m.........p.....',
          '....................',
          '....................',
          '....................',
          '....................'
        ]
      },
      {
        rows: [
          '....................',
          '....................',
          '.......hhhhhh.......',
          '.....hhyyyyyyY......',
          '..hhhhyyyyyyyyYhhh..',
          '..hyyyykkyykkyyyyY..',
          '...hyykyykyykyyyY...',
          '....hyyyyyyyyyyY....',
          '....yppyyyyyyppY....',
          '....yyykkkkkkyyY....',
          '....yyykwwwwkyyY....',
          '.....yykrrrrkyY.....',
          '......yykkkkyY......',
          '.......YYYYYY.......',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................'
        ],
        fxRows: [
          '.....m.......p......',
          '..w.............w...',
          '....g.........c.....',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '..c.............g...',
          '....................',
          '...p.....w.....m....',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................'
        ]
      }
    ]
  },
  heart: {
    palette: {
      w: '#ffffff',
      l: '#fecdd3',
      p: '#fb7185',
      r: '#f43f5e',
      R: '#e11d48',
      d: '#9f1239',
      g: '#fde047'
    },
    frames: [
      {
        rows: [
          '....................',
          '....................',
          '....................',
          '....pppp....rrrr....',
          '...plllpp..rrrrRR...',
          '..plwwllprrrrrrrRd..',
          '..plwllprrrrrrrrrd..',
          '..ppllrrrrrrrrrrRd..',
          '..rrrrrrrrrrrrrrRd..',
          '...rrrrrrrrrrrrRd...',
          '....rrrrrrrrrrRd....',
          '.....rrrrrrrrRd.....',
          '......rrrrrrRd......',
          '.......rrrrRd.......',
          '........rrRd........',
          '.........dd.........',
          '....................',
          '....................',
          '....................',
          '....................'
        ],
        fxRows: [
          '....................',
          '...............w....',
          '..............wgw...',
          '...............w....',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '...p................',
          '..pwp...............',
          '...p................',
          '....................',
          '....................',
          '....................',
          '....................'
        ]
      },
      {
        rows: [
          '....................',
          '....................',
          '...ppppp....rrrrr...',
          '..pllllpp..rrrrrRR..',
          '.plwwlllprrrrrrrrRd.',
          '.plwlllprrrrrrrrrRd.',
          '.pplllrrrrrrrrrrrRd.',
          '.rrrrrrrrrrrrrrrrRd.',
          '..rrrrrrrrrrrrrrRd..',
          '...rrrrrrrrrrrrRd...',
          '....rrrrrrrrrrRd....',
          '.....rrrrrrrrRd.....',
          '......rrrrrrRd......',
          '.......rrrrRd.......',
          '........rrRd........',
          '.........dd.........',
          '....................',
          '....................',
          '....................',
          '....................'
        ],
        fxRows: [
          '..p.p..........p.p..',
          '..ppp..........ppp..',
          '...p............p...',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....w..........w....',
          '...wgw........wgw...',
          '....w..........w....',
          '....................',
          '....................',
          '....................'
        ]
      }
    ]
  },
  laugh: {
    palette: {
      h: '#fef08a',
      y: '#facc15',
      Y: '#eab308',
      o: '#ca8a04',
      k: '#1c1917',
      w: '#ffffff',
      r: '#e11d48',
      p: '#fb7185',
      c: '#38bdf8',
      l: '#bae6fd'
    },
    frames: [
      {
        rows: [
          '....................',
          '....................',
          '......hhhhhhhh......',
          '....hhyyyyyyyyY.....',
          '...hyyyyyyyyyyyY....',
          '..hyykyyyyyyykyyY...',
          '..hyyykyyyyykyyyY...',
          '..hyykyyyyyyykyyY...',
          '..yppyyyyyyyyyppY...',
          '..yyykkkkkkkkkyyY...',
          '..yyykwwwwwwwkyyY...',
          '...yykrrrrrrrkyY....',
          '...yyykpppppkyyY....',
          '....yyykkkkkyyY.....',
          '.....YYYYYYYYY......',
          '.......ooooo........',
          '....................',
          '....................',
          '....................',
          '....................'
        ],
        fxRows: [
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '.c................c.',
          'lc................cl',
          '.c................c.',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................'
        ]
      },
      {
        rows: [
          '....................',
          '......hhhhhhhh......',
          '....hhyyyyyyyyY.....',
          '...hyyyyyyyyyyyY....',
          '..hyykyyyyyyykyyY...',
          '..hyyykyyyyykyyyY...',
          '..hyykyyyyyyykyyY...',
          '..yppyyyyyyyyyppY...',
          '..yykkkkkkkkkkkyY...',
          '..yykwwwwwwwwwkyY...',
          '..yykrrrrrrrrrkyY...',
          '...yykpppppppkyY....',
          '....yykkkkkkkyY.....',
          '.....YYYYYYYYY......',
          '.......ooooo........',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................'
        ],
        fxRows: [
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '.l................l.',
          'cw................wc',
          'c..................c',
          '.c................c.',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................'
        ]
      }
    ]
  },
  sweat: {
    palette: {
      h: '#fef08a',
      y: '#facc15',
      Y: '#eab308',
      o: '#ca8a04',
      k: '#1c1917',
      p: '#fda4af',
      w: '#ffffff',
      l: '#bae6fd',
      c: '#38bdf8',
      C: '#0284c7'
    },
    frames: [
      {
        rows: [
          '....................',
          '..............c.....',
          '......hhhhhh.clc....',
          '....hhyyyyyy.cwcC...',
          '...hyyyyyyyyycccC...',
          '..hyyyyyyyyyycccC...',
          '..hyyykkyyykkYCC....',
          '..hyyykkyyykkyyY....',
          '..hyyyyyyyyyyyyY....',
          '..yppyyyyyyyyppY....',
          '..yyyyykkkkkkyyY....',
          '...yyyyyyyyyyyY.....',
          '....yyyyyyyyyY......',
          '.....YYYYYYYY.......',
          '.......oooo.........',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................'
        ],
        fxRows: [
          '....................',
          '....................',
          '....................',
          '..............w.....',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................'
        ]
      },
      {
        rows: [
          '....................',
          '....................',
          '......hhhhhh........',
          '....hhyyyyyyY.c.....',
          '...hyyyyyyyyyclc....',
          '..hyyyyyyyyyycwcC...',
          '..hyyykkyyykkcccC...',
          '..hyyykkyyykkcccC...',
          '..hyyyyyyyyyyYCC....',
          '..yppyyyyyyyyppY....',
          '..yyyyykkkkkkyyY....',
          '...yyyyyyyyyyyY.....',
          '....yyyyyyyyyY......',
          '.....YYYYYYYY.......',
          '.......oooo.........',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................'
        ],
        fxRows: [
          '....................',
          '....................',
          '..............l.....',
          '....................',
          '....................',
          '..............w.....',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................'
        ]
      }
    ]
  },
  gg: {
    palette: {
      w: '#ffffff',
      h: '#fef9c3',
      y: '#facc15',
      Y: '#f59e0b',
      o: '#b45309',
      r: '#b91c1c',
      R: '#7f1d1d',
      c: '#38bdf8'
    },
    frames: [
      {
        rows: [
          '....................',
          '....................',
          '....................',
          '...rrrrrrrrrrrrrr...',
          '..rRRRRRRRRRRRRRRr..',
          '..rRhhhhhRhhhhhRRr..',
          '..rRhwyYYRhhyYYRRr..',
          '..rRhyRRRrhyRRRRRr..',
          '..rRhyRyyRhyRyyRRr..',
          '..rRhyRYYRhyRYYRRr..',
          '..rRyyyyYRyyyyYRRr..',
          '..rRoooooRoooooRRr..',
          '..rRRRRRRRRRRRRRRr..',
          '...rrrrrrrrrrrrrr...',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................'
        ],
        fxRows: [
          '....................',
          '....w...............',
          '...whw..............',
          '....w...............',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '...............w....',
          '..............whw...',
          '...............w....',
          '....................',
          '....................',
          '....................',
          '....................'
        ]
      },
      {
        rows: [
          '....................',
          '....................',
          '....................',
          '...rrrrrrrrrrrrrr...',
          '..rRRRRRRRRRRRRRRr..',
          '..rRhhhhhRhhhhhRRr..',
          '..rRhhyYYRhwyYYRRr..',
          '..rRhyRRRrhyRRRRRr..',
          '..rRhyRyyRhyRyyRRr..',
          '..rRhyRYYRhyRYYRRr..',
          '..rRyyyyYRyyyyYRRr..',
          '..rRoooooRoooooRRr..',
          '..rRRRRRRRRRRRRRRr..',
          '...rrrrrrrrrrrrrr...',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................'
        ],
        fxRows: [
          '....................',
          '...............w....',
          '..............wcw...',
          '...............w....',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....w...............',
          '...wcw..............',
          '....w...............',
          '....................',
          '....................',
          '....................',
          '....................'
        ]
      }
    ]
  },
  skull: {
    palette: {
      w: '#ffffff',
      i: '#f1f5f9',
      s: '#cbd5e1',
      d: '#64748b',
      k: '#0f172a',
      v: '#c084fc',
      c: '#38bdf8'
    },
    frames: [
      {
        rows: [
          '....................',
          '....................',
          '......wwwwww........',
          '....wwiiiiiiis......',
          '...wiiiiiiiiiiis....',
          '..wiiiiiiiiiiiiis...',
          '..wiiikkiiikkiiis...',
          '..wiikvkikvkiiiis...',
          '..wiiikkiiikkiiis...',
          '..wiiiiiiiiiiiiis...',
          '...siiiiikkiiiis....',
          '....siiiiiiiiiis....',
          '.....siikikikis.....',
          '.....siikikikis.....',
          '......ssssssss......',
          '.......dddddd.......',
          '....................',
          '....................',
          '....................',
          '....................'
        ],
        fxRows: [
          '....................',
          '..v.................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '.................c..',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................'
        ]
      },
      {
        rows: [
          '....................',
          '......wwwwww........',
          '....wwiiiiiiis......',
          '...wiiiiiiiiiiis....',
          '..wiiiiiiiiiiiiis...',
          '..wiiikkiiikkiiis...',
          '..wiikckikckiiiis...',
          '..wiiikkiiikkiiis...',
          '..wiiiiiiiiiiiiis...',
          '...siiiiikkiiiis....',
          '....siiiiiiiiiis....',
          '.....siikikikis.....',
          '.....siikikikis.....',
          '......ssssssss......',
          '.......dddddd.......',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................'
        ],
        fxRows: [
          '..c.................',
          '.vc.................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '.................v..',
          '................vc..',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................'
        ]
      }
    ]
  },
  star: {
    palette: {
      w: '#ffffff',
      h: '#fef9c3',
      y: '#fde047',
      Y: '#f59e0b',
      o: '#d97706',
      p: '#e879f9',
      c: '#38bdf8'
    },
    frames: [
      {
        rows: [
          '....................',
          '.........hh.........',
          '........hwhh........',
          '........hyyh........',
          '.......hyyyYh.......',
          '.......hyyyY........',
          '..hhhhhyyyyyYhhhh...',
          '...hhyyywyyyyyyyY...',
          '....hyyywwyyyyyY....',
          '.....yyyyyyyyyY.....',
          '......yyyyyyyY......',
          '.....yyyyyyyyY......',
          '.....yyyyYyyyy......',
          '....yyyY...Yyyy.....',
          '...yyYo.....oYyy....',
          '...oo.........oo....',
          '....................',
          '....................',
          '....................',
          '....................'
        ],
        fxRows: [
          '....................',
          '...w................',
          '..wpw...............',
          '...w................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '................w...',
          '...............wcw..',
          '................w...',
          '....................',
          '....................',
          '....................',
          '....................'
        ]
      },
      {
        rows: [
          '....................',
          '.........ww.........',
          '........hwhh........',
          '........hwyh........',
          '.......hywyYh.......',
          '.......hyyyY........',
          '..hhhhhyyyyyYhhhh...',
          '...hhyywwwyyyyyyY...',
          '....hyyywwyyyyyY....',
          '.....yyyyyyyyyY.....',
          '......yyyyyyyY......',
          '.....yyyyyyyyY......',
          '.....yyyyYyyyy......',
          '....yyyY...Yyyy.....',
          '...yyYo.....oYyy....',
          '...oo.........oo....',
          '....................',
          '....................',
          '....................',
          '....................'
        ],
        fxRows: [
          '....................',
          '................w...',
          '...............wpw..',
          '................w...',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '....................',
          '...w................',
          '..wcw...............',
          '...w................',
          '....................',
          '....................',
          '....................',
          '....................'
        ]
      }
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
  /** When true, draw the seated hero in front of the mount body (North / NE / NW back views & South front view) */
  riderInFront?: boolean;
}

const MOUNT_SEAT_LAYOUTS: Record<MountId, MountSeatLayout> = {
  meadow_pony: { seatBackFrac: 0.06, seatRowFrac: 0.47, scale: 1.44 },
  reef_turtle: { seatBackFrac: 0.06, seatRowFrac: 0.25, scale: 1.44 },
  iron_ram: { seatBackFrac: 0.08, seatRowFrac: 0.47, scale: 1.44 },
  sand_strider: { seatBackFrac: 0.06, seatRowFrac: 0.43, scale: 1.44 },
  frost_stag: { seatBackFrac: 0.08, seatRowFrac: 0.47, scale: 1.44 },
  rift_drake: { seatBackFrac: 0.01, seatRowFrac: 0.38, scale: 1.48 },
  arena_charger: { seatBackFrac: 0.06, seatRowFrac: 0.47, scale: 1.46 },
  magma_drake: { seatBackFrac: 0.01, seatRowFrac: 0.38, scale: 1.52 }
};

export function getMountSeatLayout(mountId: MountId, view: MountSpriteView = 'side'): MountSeatLayout {
  const base = MOUNT_SEAT_LAYOUTS[mountId] ?? MOUNT_SEAT_LAYOUTS.meadow_pony;
  if (view === 'side') {
    return { ...base, riderInFront: false };
  }
  if (view === 'up') {
    return {
      seatBackFrac: 0,
      seatRowFrac: Math.max(0.2, base.seatRowFrac - 0.06),
      scale: base.scale * 0.96,
      riderInFront: true
    };
  }
  if (view === 'up_diag') {
    return {
      seatBackFrac: base.seatBackFrac * 0.65,
      seatRowFrac: Math.max(0.2, base.seatRowFrac - 0.04),
      scale: base.scale * 0.98,
      riderInFront: true
    };
  }
  if (view === 'down') {
    return {
      seatBackFrac: 0,
      seatRowFrac: Math.max(0.18, base.seatRowFrac - 0.14),
      scale: base.scale * 0.96,
      riderInFront: false
    };
  }
  // down_diag (3/4 front)
  return {
    seatBackFrac: base.seatBackFrac * 0.72,
    seatRowFrac: Math.max(0.22, base.seatRowFrac - 0.03),
    scale: base.scale * 0.98,
    riderInFront: false
  };
}

const MAX_MOUNT_CACHE = isConstrainedMobileDevice() ? 120 : 320;
const MAX_EMOTE_CACHE = isConstrainedMobileDevice() ? 64 : 160;
const mountCanvasCache = new Map<string, HTMLCanvasElement>();
const mountUrlCache = new Map<MountId, string>();
const emoteCanvasCache = new Map<string, HTMLCanvasElement>();
const emoteUrlCache = new Map<string, string>();

export function trimMountSpriteCaches(mountTarget = 48, emoteTarget = 32): number {
  return (
    trimCanvasMap(mountCanvasCache, mountTarget) +
    trimCanvasMap(emoteCanvasCache, emoteTarget)
  );
}

function buildMountStrideRows(mountId: MountId, rows: string[], frame: MountStrideFrame): string[] {
  const h = rows.length;
  const w = rows[0]?.length ?? 24;
  if (frame === 0) return rows;
  const grid = rows.map((r) => r.split(''));

  const shiftRowSegment = (rowIdx: number, colStart: number, colEnd: number, dx: number) => {
    if (rowIdx < 0 || rowIdx >= h || dx === 0) return;
    const orig = grid[rowIdx].slice();
    for (let c = colStart; c <= colEnd && c < w; c++) {
      grid[rowIdx][c] = '.';
    }
    for (let c = colStart; c <= colEnd && c < w; c++) {
      const ch = orig[c];
      if (ch === '.') continue;
      const nc = c + dx;
      if (nc >= 0 && nc < w) grid[rowIdx][nc] = ch;
    }
  };

  if (mountId === 'rift_drake' || mountId === 'magma_drake') {
    // 4-frame wingbeat: frame 0=high, 1=mid-down, 2=full-down, 3=mid-up
    const dropExtra = frame === 2 ? 2 : 1;
    const next = rows.map((r) => r.split(''));
    for (let r = 0; r <= 5 && r < h; r++) {
      for (let c = 0; c <= 13 && c < w; c++) {
        next[r][c] = '.';
      }
    }
    for (let r = 0; r <= 5 && r < h; r++) {
      for (let c = 0; c <= 13 && c < w; c++) {
        const ch = grid[r][c];
        if (ch === '.') continue;
        const nr = Math.min(h - 2, r + (c < 7 ? dropExtra : 1));
        if (next[nr][c] === '.') next[nr][c] = ch;
      }
    }
    for (let r = 11; r <= 14 && r < h; r++) {
      const orig = next[r].slice();
      for (let c = 5; c <= 15 && c < w; c++) next[r][c] = '.';
      for (let c = 5; c <= 10 && c < w; c++) if (orig[c] !== '.') next[r][Math.max(0, c - 1)] = orig[c];
      for (let c = 11; c <= 15 && c < w; c++) if (orig[c] !== '.') next[r][Math.min(w - 1, c + 1)] = orig[c];
    }
    return next.map((r) => r.join(''));
  }

  if (mountId === 'reef_turtle') {
    const dir = frame === 2 ? -1 : 1;
    for (let r = 11; r <= 14 && r < h; r++) {
      shiftRowSegment(r, 1, 10, dir);
      shiftRowSegment(r, 12, 22, -dir);
    }
    return grid.map((r) => r.join(''));
  }

  if (mountId === 'sand_strider') {
    const d1 = frame === 1 ? 2 : frame === 2 ? -1 : 1;
    const d2 = frame === 1 ? -1 : frame === 2 ? 2 : -1;
    for (let r = 12; r <= 16 && r < h; r++) {
      shiftRowSegment(r, 3, 9, d1);
      shiftRowSegment(r, 10, 17, d2);
    }
    return grid.map((r) => r.join(''));
  }

  // Quadruped 4-frame gallop cycle (extend -> gather -> reverse-extend -> pushoff)
  const dir = frame === 2 ? -1 : 1;
  const amp = frame === 3 ? 1 : 2;
  for (let r = 13; r <= 16 && r < h; r++) {
    const step = r >= 15 ? amp * dir : dir;
    shiftRowSegment(r, 4, 11, -step);
    shiftRowSegment(r, 12, 21, step);
  }
  return grid.map((r) => r.join(''));
}

export function getMountFrameRows(
  mountId: MountId,
  frame: MountStrideFrame = 0,
  view: MountSpriteView = 'side'
): string[] {
  const spec = MOUNT_SPRITE_SPECS[mountId] ?? MOUNT_SPRITE_SPECS.meadow_pony;
  if (view === 'side') {
    return buildMountStrideRows(mountId, spec.rows, frame);
  }
  return buildDirectionalMountRows(mountId, view, frame);
}

export function getMountSpriteCanvas(
  mountId: MountId,
  frame: MountStrideFrame = 0,
  view: MountSpriteView = 'side'
): HTMLCanvasElement {
  const frameIdx: MountStrideFrame = ((frame % 4 + 4) % 4) as MountStrideFrame;
  const key = `${mountId}:${view}:${frameIdx}`;
  const existing = mountCanvasCache.get(key);
  if (existing) {
    mountCanvasCache.delete(key);
    mountCanvasCache.set(key, existing);
    return existing;
  }
  const spec = MOUNT_SPRITE_SPECS[mountId] ?? MOUNT_SPRITE_SPECS.meadow_pony;
  const rows = getMountFrameRows(mountId, frameIdx, view);
  const canvas = bakeSprite(rows, spec.palette);
  applyPixelOutline(canvas, '#140f0c');
  lruSetCanvas(mountCanvasCache, key, canvas, MAX_MOUNT_CACHE);
  return canvas;
}

export function getMountSpriteDataUrl(mountId: MountId): string {
  const existing = mountUrlCache.get(mountId);
  if (existing) return existing;
  const url = getMountSpriteCanvas(mountId, 0).toDataURL('image/png');
  mountUrlCache.set(mountId, url);
  return url;
}

export function getEmoteSpriteCanvas(emoteId: EmoteId, frame = 0): HTMLCanvasElement {
  const frameIdx: 0 | 1 = frame % 2 === 1 ? 1 : 0;
  const key = `${emoteId}:${frameIdx}`;
  const existing = emoteCanvasCache.get(key);
  if (existing) {
    emoteCanvasCache.delete(key);
    emoteCanvasCache.set(key, existing);
    return existing;
  }
  const spec = EMOTE_SPRITE_SPECS[emoteId] ?? EMOTE_SPRITE_SPECS.wave;
  const frameSpec = spec.frames[frameIdx];
  const canvas = bakeSprite(frameSpec.rows, spec.palette);
  applyPixelOutline(canvas, '#1a110d');
  if (frameSpec.fxRows) {
    const fxCanvas = bakeSprite(frameSpec.fxRows, spec.palette);
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(fxCanvas, 0, 0);
    }
  }
  lruSetCanvas(emoteCanvasCache, key, canvas, MAX_EMOTE_CACHE);
  return canvas;
}

export function getEmoteSpriteDataUrl(emoteId: EmoteId, frame = 0): string {
  const frameIdx: 0 | 1 = frame % 2 === 1 ? 1 : 0;
  const key = `${emoteId}:${frameIdx}`;
  const existing = emoteUrlCache.get(key);
  if (existing) return existing;
  const url = getEmoteSpriteCanvas(emoteId, frameIdx).toDataURL('image/png');
  emoteUrlCache.set(key, url);
  return url;
}
