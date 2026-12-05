import type { ClassId, TileType } from '@lutik/shared';

type Palette = Record<string, string>;

function bakeSprite(rows: string[], palette: Palette): HTMLCanvasElement {
  const h = rows.length;
  const w = rows[0].length;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  for (let y = 0; y < h; y++) {
    const row = rows[y];
    for (let x = 0; x < w; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return canvas;
}

function makeTile(draw: (ctx: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 16;
  const ctx = c.getContext('2d')!;
  draw(ctx);
  return c;
}

export class SpriteAtlas {
  public readonly tiles = new Map<TileType, HTMLCanvasElement>();
  public readonly classes = new Map<ClassId, HTMLCanvasElement>();
  public readonly classFrames = new Map<ClassId, HTMLCanvasElement[]>();
  public readonly monsters = new Map<string, HTMLCanvasElement>();
  public readonly npcs = new Map<string, HTMLCanvasElement>();
  public readonly objects = new Map<string, HTMLCanvasElement>();

  constructor() {
    this.buildTiles();
    this.buildClasses();
    this.buildMonsters();
    this.buildNpcs();
    this.buildObjects();
  }

  private buildTiles(): void {
    this.tiles.set(
      'grass',
      makeTile((ctx) => {
        ctx.fillStyle = '#365836';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#3f683e';
        ctx.fillRect(2, 3, 2, 1);
        ctx.fillRect(10, 6, 2, 1);
        ctx.fillRect(5, 12, 2, 1);
        ctx.fillStyle = '#2d4b2d';
        ctx.fillRect(12, 12, 2, 2);
        ctx.fillRect(1, 9, 1, 2);
        ctx.fillStyle = '#5c8c4d';
        ctx.fillRect(7, 2, 1, 1);
        ctx.fillRect(13, 4, 1, 1);
      })
    );

    this.tiles.set(
      'path',
      makeTile((ctx) => {
        ctx.fillStyle = '#6f5a40';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#7e684b';
        ctx.fillRect(2, 2, 3, 2);
        ctx.fillRect(10, 8, 3, 2);
        ctx.fillStyle = '#5c4932';
        ctx.fillRect(6, 6, 2, 1);
        ctx.fillRect(12, 13, 2, 1);
        ctx.fillRect(3, 12, 1, 1);
      })
    );

    this.tiles.set(
      'stone',
      makeTile((ctx) => {
        ctx.fillStyle = '#4e4842';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#3a3530';
        ctx.fillRect(0, 7, 16, 1);
        ctx.fillRect(0, 15, 16, 1);
        ctx.fillRect(7, 0, 1, 8);
        ctx.fillRect(13, 8, 1, 8);
        ctx.fillStyle = '#5d564f';
        ctx.fillRect(1, 1, 5, 1);
        ctx.fillRect(9, 1, 5, 1);
        ctx.fillRect(2, 9, 9, 1);
      })
    );

    this.tiles.set(
      'water',
      makeTile((ctx) => {
        ctx.fillStyle = '#244f72';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#2f6591';
        ctx.fillRect(2, 3, 5, 1);
        ctx.fillRect(8, 9, 5, 1);
        ctx.fillStyle = '#5394c4';
        ctx.fillRect(4, 3, 2, 1);
        ctx.fillRect(10, 13, 3, 1);
      })
    );

    this.tiles.set(
      'bridge',
      makeTile((ctx) => {
        ctx.fillStyle = '#6b4728';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#4c311a';
        for (let x = 0; x < 16; x += 4) {
          ctx.fillRect(x, 0, 1, 16);
        }
        ctx.fillStyle = '#855a35';
        ctx.fillRect(0, 1, 16, 2);
        ctx.fillRect(0, 13, 16, 2);
      })
    );

    this.tiles.set(
      'tree',
      makeTile((ctx) => {
        ctx.fillStyle = '#2e4c2e';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#523722';
        ctx.fillRect(6, 11, 4, 5);
        ctx.fillStyle = '#1f4222';
        ctx.fillRect(2, 5, 12, 7);
        ctx.fillStyle = '#2c5c2f';
        ctx.fillRect(3, 2, 10, 7);
        ctx.fillStyle = '#447a3f';
        ctx.fillRect(5, 2, 6, 4);
      })
    );

    this.tiles.set(
      'wall',
      makeTile((ctx) => {
        ctx.fillStyle = '#2b2623';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#3f3833';
        ctx.fillRect(1, 1, 6, 6);
        ctx.fillRect(9, 1, 6, 6);
        ctx.fillRect(0, 9, 3, 6);
        ctx.fillRect(5, 9, 7, 6);
        ctx.fillRect(14, 9, 2, 6);
        ctx.fillStyle = '#524942';
        ctx.fillRect(1, 1, 6, 1);
        ctx.fillRect(9, 1, 6, 1);
        ctx.fillRect(5, 9, 7, 1);
      })
    );

    this.tiles.set(
      'floor_crypt',
      makeTile((ctx) => {
        ctx.fillStyle = '#2a2726';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#35312f';
        ctx.fillRect(1, 1, 6, 6);
        ctx.fillRect(9, 9, 6, 6);
        ctx.fillStyle = '#211e1d';
        ctx.fillRect(0, 8, 16, 1);
        ctx.fillRect(8, 0, 1, 16);
      })
    );

    this.tiles.set(
      'floor_sanctum',
      makeTile((ctx) => {
        ctx.fillStyle = '#222830';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#2c3540';
        ctx.fillRect(1, 1, 14, 14);
        ctx.fillStyle = '#3c4c5c';
        ctx.fillRect(6, 6, 4, 4);
        ctx.fillStyle = '#4fa3d1';
        ctx.fillRect(7, 7, 2, 2);
      })
    );

    this.tiles.set(
      'lava_crack',
      makeTile((ctx) => {
        ctx.fillStyle = '#2a2422';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#b53f20';
        ctx.fillRect(4, 3, 2, 6);
        ctx.fillRect(6, 8, 5, 2);
        ctx.fillRect(10, 10, 2, 4);
        ctx.fillStyle = '#f2a138';
        ctx.fillRect(5, 5, 1, 3);
        ctx.fillRect(7, 8, 3, 1);
      })
    );

    this.tiles.set(
      'fountain',
      makeTile((ctx) => {
        ctx.fillStyle = '#4e4842';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#78716a';
        ctx.fillRect(1, 1, 14, 14);
        ctx.fillStyle = '#3885b8';
        ctx.fillRect(3, 3, 10, 10);
        ctx.fillStyle = '#8ad8ff';
        ctx.fillRect(6, 5, 4, 5);
        ctx.fillStyle = '#e0f7ff';
        ctx.fillRect(7, 4, 2, 3);
      })
    );
  }

  private buildClasses(): void {
    // Knight (20x20): Plumed helm, matching steel armored arms under gold pauldrons,
    // upright gleaming longsword, and gold-rimmed crimson kite shield — boots anchored flush on bottom row 19!
    const knightPalette: Palette = {
      G: '#e5b94c',
      g: '#c99935',
      S: '#dce2ec',
      s: '#c6cedb',
      E: '#9aa7ba',
      W: '#f5f9ff',
      K: '#1f2329',
      B: '#4e6586',
      b: '#445976',
      R: '#b5342e',
      r: '#912621',
      D: '#402f21',
      d: '#36271c'
    };
    const knightIdle = bakeSprite(
      [
        '....................',
        '.................W..',
        '.......GGGGGG....WE.',
        '......GSSSSSSG...WE.',
        '.....SSSSSSSSSS..WE.',
        '.....SSSKSSKSSS..WE.',
        '.....SSSssssSSS..WE.',
        '......SSssssSS...WE.',
        '....GGBBBBBBBBGG.WE.',
        '....SSBBBBBBBBSS.WE.',
        'GGGGGSBBGGGGBBSSGGGG',
        'GRRRGSBBBBBBBBSSSDD.',
        'GRGRGSBBBBBBBB...gG.',
        'GrrrG.bbbbbbbb......',
        '.GrG..BBBBBBBB......',
        '..G....SS..SS.......',
        '.......SS..SS.......',
        '.......SS..SS.......',
        '......DDD..DDD......',
        '......DDD..DDD......'
      ],
      knightPalette
    );
    const knightStrideL = bakeSprite(
      [
        '....................',
        '....................',
        '.................W..',
        '.......GGGGGG....WE.',
        '......GSSSSSSG...WE.',
        '.....SSSSSSSSSS..WE.',
        '.....SSSKSSKSSS..WE.',
        '.....SSSssssSSS..WE.',
        '......SSssssSS...WE.',
        '....GGBBBBBBBBGG.WE.',
        '....SSBBBBBBBBSS.WE.',
        '....SSBBGGGGBBSSGGGG',
        'GGGGGSBBBBBBBBSSSDD.',
        'GRRRGSBBBBBBBB...gG.',
        'GRGRG.bbbbbbbb......',
        'GrrrG.BBBBBBBB......',
        '.GrG..SS...ss.......',
        '..G...SS...ddd......',
        '.....DDD...ddd......',
        '.....DDD............'
      ],
      knightPalette
    );
    const knightPass = bakeSprite(
      [
        '....................',
        '.................W..',
        '.......GGGGGG....WE.',
        '......GSSSSSSG...WE.',
        '.....SSSSSSSSSS..WE.',
        '.....SSSKSSKSSS..WE.',
        '.....SSSssssSSS..WE.',
        '......SSssssSS...WE.',
        '....GGBBBBBBBBGG.WE.',
        '....SSBBBBBBBBSS.WE.',
        'GGGGGSBBGGGGBBSSGGGG',
        'GRRRGSBBBBBBBBSSSDD.',
        'GRGRGSBBBBBBBB...gG.',
        'GrrrG.bbbbbbbb......',
        '.GrG..BBBBBBBB......',
        '..G.....SSss........',
        '........SSss........',
        '........SSss........',
        '.......DDDddd.......',
        '.......DDDddd.......'
      ],
      knightPalette
    );
    const knightStrideR = bakeSprite(
      [
        '....................',
        '....................',
        '....................',
        '.......GGGGGG....W..',
        '......GSSSSSSG...WE.',
        '.....SSSSSSSSSS..WE.',
        '.....SSSKSSKSSS..WE.',
        '.....SSSssssSSS..WE.',
        '......SSssssSS...WE.',
        '....GGBBBBBBBBGG.WE.',
        '....SSBBBBBBBBSS.WE.',
        'GGGGGSBBGGGGBBSS.WE.',
        'GRRRGSBBBBBBBBSSGGGG',
        'GRGRGSBBBBBBBBSSSDD.',
        'GrrrG.bbbbbbbb...gG.',
        '.GrG..BBBBBBBB......',
        '..G....ss...SS......',
        '......ddd...SS......',
        '......ddd...DDD.....',
        '............DDD.....'
      ],
      knightPalette
    );
    this.classes.set('knight', knightIdle);
    this.classFrames.set('knight', [knightStrideL, knightPass, knightStrideR, knightPass]);

    // Wizard: Starlight pointed hat, flowing sapphire robes, crystal staff (levitates above ground!)
    const wizardPalette: Palette = {
      B: '#2f659c',
      G: '#e8c15e',
      F: '#f0cdb0',
      K: '#1e1b18',
      C: '#7de4ff',
      W: '#8c6239',
      L: '#569ad6'
    };
    const wizardIdle = bakeSprite(
      [
        '.......BB.......',
        '......BBBB......',
        '.....BBGBBB.....',
        '...BBBBBBBBBB...',
        '.....FFFFFF.....',
        '.....FKFFKF.....',
        '.....BBBBBB..C..',
        '....BBBBBBBB.W..',
        '....BBGGBBBB.W..',
        '....BBBBBBBB.W..',
        '....BBBBBBBB.W..',
        '....BBGGBBBB.W..',
        '....LBBBBBBL.W..',
        '.....LL..LL.....',
        '................',
        '................'
      ],
      wizardPalette
    );
    this.classes.set('wizard', wizardIdle);
    this.classFrames.set('wizard', [
      bakeSprite(
        [
          '.......BB.......',
          '......BBBB......',
          '.....BBGBBB.....',
          '...BBBBBBBBBB...',
          '.....FFFFFF.....',
          '.....FKFFKF.....',
          '.....BBBBBB..C..',
          '....BBBBBBBB.W..',
          '....BBGGBBBB.W..',
          '....BBBBBBBB.W..',
          '....BBBBBBBB.W..',
          '....BBGGBBBB.W..',
          '...LBBBBBBBL.W..',
          '....LL.LL.......',
          '................',
          '................'
        ],
        wizardPalette
      ),
      bakeSprite(
        [
          '.......BB.......',
          '......BBBB......',
          '.....BBGBBB.....',
          '...BBBBBBBBBB...',
          '.....FFFFFF.....',
          '.....FKFFKF.....',
          '.....BBBBBB..C..',
          '....BBBBBBBB.W..',
          '....BBGGBBBB.W..',
          '....BBBBBBBB.W..',
          '....BBBBBBBB.W..',
          '....BBGGBBBB.W..',
          '....LBBBBBBBLW..',
          '.......LL.LL....',
          '................',
          '................'
        ],
        wizardPalette
      )
    ]);

    // Ranger: Forest hood, emerald cloak, recurve bow — boots anchored flush on bottom row 15!
    const rangerPalette: Palette = {
      G: '#3f7d4c',
      g: '#376f43',
      F: '#ecc7a5',
      K: '#1f1c19',
      B: '#705033',
      b: '#63462c',
      Y: '#d9a441',
      W: '#c29359',
      L: '#544637',
      l: '#4b3e30',
      D: '#3b2c1e',
      d: '#322519'
    };
    const rangerIdle = bakeSprite(
      [
        '................',
        '.....GGGGGG.....',
        '....GGGGGGGG....',
        '....GGFFFFGG....',
        '....GFKFFKFG....',
        '.....gFFFFg.....',
        '....GGGGGGGG.W..',
        '...GGBBBBBBGG.W.',
        '...GGBBYYBBGG.W.',
        '...GGBBBBBBGG.W.',
        '....gbbbbbbg.W..',
        '.....BBBBBB.....',
        '.....LL..LL.....',
        '.....LL..LL.....',
        '....DDD..DDD....',
        '....DDD..DDD....'
      ],
      rangerPalette
    );
    const rangerStrideL = bakeSprite(
      [
        '................',
        '................',
        '.....GGGGGG.....',
        '....GGGGGGGG....',
        '....GGFFFFGG....',
        '....GFKFFKFG....',
        '.....gFFFFg.....',
        '....GGGGGGGG..W.',
        '..GG.BBBBBBGG.W.',
        '..GG.BBYYBBGG.W.',
        '...g.bbbbbbg..W.',
        '.....BBBBBB.....',
        '....LL...ll.....',
        '....LL...ll.....',
        '...DDD...dd.....',
        '...DDD..........'
      ],
      rangerPalette
    );
    const rangerPass = bakeSprite(
      [
        '................',
        '.....GGGGGG.....',
        '....GGGGGGGG....',
        '....GGFFFFGG....',
        '....GFKFFKFG....',
        '.....gFFFFg.....',
        '....GGGGGGGG.W..',
        '...GGBBBBBBGG.W.',
        '...GGBBYYBBGG.W.',
        '...GGBBBBBBGG.W.',
        '....gbbbbbbg.W..',
        '.....BBBBBB.....',
        '......LLll......',
        '......LLll......',
        '.....DDDdd......',
        '.....DDDdd......'
      ],
      rangerPalette
    );
    const rangerStrideR = bakeSprite(
      [
        '................',
        '................',
        '.....GGGGGG.....',
        '....GGGGGGGG....',
        '....GGFFFFGG....',
        '....GFKFFKFG....',
        '.....gFFFFg.....',
        '....GGGGGGGGW...',
        '...GGBBBBBBGGW..',
        '...GGBBYYBBGGW..',
        '....gbbbbbbgW...',
        '.....BBBBBB.....',
        '.....ll...LL....',
        '.....ll...LL....',
        '.....dd...DDD...',
        '..........DDD...'
      ],
      rangerPalette
    );
    this.classes.set('ranger', rangerIdle);
    this.classFrames.set('ranger', [rangerStrideL, rangerPass, rangerStrideR, rangerPass]);
  }

  private buildMonsters(): void {
    this.monsters.set(
      'dummy',
      bakeSprite(
        [
          '......WWWW......',
          '.....WBBBBW.....',
          '.....WBRRBW.....',
          '.....WBBBBW.....',
          '......WWWW......',
          '..WWWWWWWWWWWW..',
          '.....WWTTWW.....',
          '.....WTRRTW.....',
          '.....WWTTWW.....',
          '......WWWW......',
          '......WWWW......',
          '......WWWW......',
          '....SSSSSSSS....',
          '....SSSSSSSS....',
          '................',
          '................'
        ],
        {
          W: '#9c7548',
          B: '#d9c5a0',
          R: '#c9443e',
          T: '#785532',
          S: '#615b54'
        }
      )
    );

    this.monsters.set(
      'slime',
      bakeSprite(
        [
          '................',
          '................',
          '................',
          '......GGGG......',
          '....GGLLLLGG....',
          '...GLLHLLLLGG...',
          '..GLLHLLLLLLGG..',
          '..GLLKLLLLKLLG..',
          '..GLLKLLLLKLLG..',
          '..GLLLLLLLLLLG..',
          '..GGLLLLLLLLGG..',
          '...GGGGGGGGGG...',
          '....DDDDDDDD....',
          '................',
          '................',
          '................'
        ],
        {
          G: '#2e7d47',
          L: '#56c26e',
          H: '#b6f5c2',
          K: '#142619',
          D: '#1d4f2c'
        }
      )
    );

    this.monsters.set(
      'spider',
      bakeSprite(
        [
          '................',
          '..D..........D..',
          '...D..BBBB..D...',
          '....DBBBBBBD....',
          '..D.BBBBBBBB.D..',
          '...DBBRBBRBBD...',
          '....BBBBBBBB....',
          '..D..BBBBBB..D..',
          '.D..DBBBBBBD..D.',
          '....D.BBBB.D....',
          '...D........D...',
          '................',
          '................',
          '................',
          '................',
          '................'
        ],
        {
          B: '#382f35',
          D: '#1e191c',
          R: '#ef5350'
        }
      )
    );

    this.monsters.set(
      'goblin',
      bakeSprite(
        [
          '................',
          '..G..GGGG..G....',
          '...GGGGGGGG.....',
          '....GKGKKGG.....',
          '....GGGGGGG.....',
          '.....BGGGB......',
          '....BBBBBBB.S...',
          '...GBBBBBBBGS...',
          '...GBBYYYBBG....',
          '....BBBBBBB.....',
          '.....BB.BB......',
          '.....GG.GG......',
          '....DD...DD.....',
          '................',
          '................',
          '................'
        ],
        {
          G: '#639e48',
          K: '#e04f43',
          B: '#6b472b',
          Y: '#d9a94e',
          S: '#bfc8d1',
          D: '#38271b'
        }
      )
    );

    this.monsters.set(
      'skeleton',
      bakeSprite(
        [
          '.....WWWWWW.....',
          '....WWWWWWWW....',
          '....WKWWWWKW....',
          '....WWWWWWWW....',
          '.....WWKKWW.....',
          '......WWWW......',
          '...WWWWWWWWWW.S.',
          '...W..WKKW..W.S.',
          '......WWWW....S.',
          '......WKKW......',
          '......WWWW......',
          '.....WW..WW.....',
          '.....WW..WW.....',
          '....DDD..DDD....',
          '................',
          '................'
        ],
        {
          W: '#e3ddd1',
          K: '#262220',
          S: '#9ea8b3',
          D: '#70685e'
        }
      )
    );

    this.monsters.set(
      'imp',
      bakeSprite(
        [
          '...K........K...',
          '...RK..YY..KR...',
          '....RRRRRRRR....',
          '....RYRRRRRY....',
          '.....RRRRRR.....',
          '..K.RRRRRRRR.K..',
          '.KK.RROOOORR.KK.',
          '.K..RRRRRRRR..K.',
          '.....RRRRRR.....',
          '.....RR..RR.....',
          '....KK....KK....',
          '................',
          '................',
          '................',
          '................',
          '................'
        ],
        {
          R: '#c9402e',
          O: '#f28b30',
          Y: '#ffe066',
          K: '#3d1914'
        }
      )
    );

    this.monsters.set(
      'golem',
      bakeSprite(
        [
          '....SSSSSSSS....',
          '...SSSSSSSSSS...',
          '...SSOOSSOOSS...',
          '...SSSSSSSSSS...',
          '..SSDDDDDDDDSS..',
          '.SSDDDOOOODDDSS.',
          '.SSDDDOOOODDDSS.',
          '.SSDDDDDDDDDDSS.',
          '..SSSSSSSSSSSS..',
          '...SSSS..SSSS...',
          '...SSSS..SSSS...',
          '..DDDDD..DDDDD..',
          '..DDDDD..DDDDD..',
          '................',
          '................',
          '................'
        ],
        {
          S: '#69625d',
          D: '#45403c',
          O: '#f59836'
        }
      )
    );

    // Boss 1: Lutik's Crypt Warden (larger crown & heavy armor silhouette)
    this.monsters.set(
      'boss_warden',
      bakeSprite(
        [
          '....G..GG..G....',
          '....GGGGGGGG....',
          '...DDDDDDDDDD...',
          '...DDRRddRRDD...',
          '...DDDDDDDDDD...',
          '..GGDDDDDDDDGG..',
          '.GGDDGGGGGGDDGG.',
          '.GDDDDGGGGDDDDG.',
          '.GDDDDDDDDDDDDG.',
          '..DDDDGGGGDDDD..',
          '...DDDDDDDDDD...',
          '...DDDD..DDDD...',
          '...GGGG..GGGG...',
          '..DDDDD..DDDDD..',
          '................',
          '................'
        ],
        {
          G: '#e5b94c',
          D: '#38343a',
          d: '#575059',
          R: '#ff5252'
        }
      )
    );

    // Boss 2: Abyssal Archlich
    this.monsters.set(
      'boss_lich',
      bakeSprite(
        [
          '...G..GGGG..G...',
          '....GGGGGGGG....',
          '...WWWWWWWWWW...',
          '...WWCCWWCCWW...',
          '....WWKKKKWW....',
          '..CCBBBBBBBBCC..',
          '.CCBBGGGGGGGBCC.',
          '.CBBBGGCCGGGBBC.',
          '..BBBBBBBBBBBB..',
          '...BBBBBBBBBB...',
          '...BB..BB..BB...',
          '....C..BB..C....',
          '.......CC.......',
          '................',
          '................',
          '................'
        ],
        {
          G: '#ffd54f',
          W: '#e8e2d5',
          C: '#5ec8f2',
          K: '#1a1a1f',
          B: '#26384d'
        }
      )
    );
  }

  private buildNpcs(): void {
    this.npcs.set(
      'npc_blacksmith',
      bakeSprite(
        [
          '.....BBBBBB.....',
          '....BFFFFFFB....',
          '....BFKFFKFB....',
          '....BBBBBBBB....',
          '....RRRRRRRR....',
          '...RDDDDDDDDR...',
          '...RDDDDDDDDR...',
          '...RDDDDDDDDR...',
          '....DDDDDDDD....',
          '.....DD..DD.....',
          '....AAA..AAA....',
          '...AAAAAAAAAA...',
          '....AAAAAAAA....',
          '................',
          '................',
          '................'
        ],
        {
          B: '#593b25',
          F: '#edc7a6',
          K: '#1e1916',
          R: '#9c3e2e',
          D: '#3d332c',
          A: '#6c757d'
        }
      )
    );

    this.npcs.set(
      'npc_pq',
      bakeSprite(
        [
          '.....GGGGGG.....',
          '....GCCCCCCGG...',
          '....CFFFFFFC....',
          '....CFKFFKFC....',
          '.....FFFFFF.....',
          '....CCCCCCCC....',
          '...CCGGGGGGCC...',
          '...CCCCCCCCCC...',
          '...CCCCCCCCCC...',
          '....CCCCCCCC....',
          '.....CC..CC.....',
          '.....GG..GG.....',
          '................',
          '................',
          '................',
          '................'
        ],
        {
          G: '#e5b94c',
          C: '#336b87',
          F: '#f0cdb0',
          K: '#1f1c19'
        }
      )
    );

    this.npcs.set(
      'npc_healer',
      bakeSprite(
        [
          '.....WWWWWW.....',
          '....WWWWWWWW....',
          '....WFFFFFFW....',
          '....WFKFFKFW....',
          '.....FFFFFF.....',
          '....WWWWWWWW....',
          '...WWWGGGGWWW...',
          '...WWWWGGWWWW...',
          '...WWWWWWWWWW...',
          '....WWWWWWWW....',
          '.....WW..WW.....',
          '.....GG..GG.....',
          '................',
          '................',
          '................',
          '................'
        ],
        {
          W: '#ebe6dc',
          F: '#f2cfb5',
          K: '#1e1b18',
          G: '#58b873'
        }
      )
    );

    this.npcs.set(
      'npc_merchant',
      bakeSprite(
        [
          '....GGGGGGGG....',
          '...GGGGGGGGGG...',
          '....FFFFFFFF....',
          '....FKFFFFKF....',
          '.....FFFFFF.....',
          '....BBBBBBBB....',
          '...BBBYYYYBBB...',
          '...BBBBBBBBBB...',
          '...BBBBBBBBBB...',
          '....BBBBBBBB....',
          '.....DD..DD.....',
          '....DDD..DDD....',
          '................',
          '................',
          '................',
          '................'
        ],
        {
          G: '#7d5a34',
          F: '#e8c19e',
          K: '#1f1b18',
          B: '#5d4631',
          Y: '#e5b94c',
          D: '#30241a'
        }
      )
    );
  }

  private buildObjects(): void {
    this.objects.set(
      'obelisk_off',
      bakeSprite(
        [
          '.......SS.......',
          '......SSSS......',
          '.....SSSSSS.....',
          '.....SSDDSS.....',
          '.....SSDDSS.....',
          '.....SSSSSS.....',
          '.....SSDDSS.....',
          '.....SSDDSS.....',
          '.....SSSSSS.....',
          '....SSSSSSSS....',
          '...SSSSSSSSSS...',
          '...DDDDDDDDDD...',
          '................',
          '................',
          '................',
          '................'
        ],
        { S: '#686461', D: '#3d3a38' }
      )
    );

    this.objects.set(
      'obelisk_on',
      bakeSprite(
        [
          '.......CC.......',
          '......CCCC......',
          '.....CSSSSC.....',
          '.....CSCCSC.....',
          '.....CSCCSC.....',
          '.....CSSSSC.....',
          '.....CSCCSC.....',
          '.....CSCCSC.....',
          '.....CSSSSC.....',
          '....SSSSSSSS....',
          '...SSSSSSSSSS...',
          '...GGGGGGGGGG...',
          '................',
          '................',
          '................',
          '................'
        ],
        { S: '#62778a', C: '#6fe6ff', G: '#e5b94c' }
      )
    );
  }
}
