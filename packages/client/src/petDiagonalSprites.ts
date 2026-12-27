import type { PetId } from '@lutik/shared';
import type { PetPose } from './petSprites';

export interface DiagonalPetFrames {
  down_diag: Record<PetPose, string[]>;
  up_diag: Record<PetPose, string[]>;
}

/**
 * Composes a 24x20 3/4-diagonal quadruped frame:
 * - rows 0..14 (15 rows): 3/4 angled head, ears, collar, torso & wagging tail
 * - rows 15..18 (4 rows): staggered 3/4 diagonal 4-leg stride with paws locked cleanly on row 18
 * - row 19: reserved empty row for crisp 1px dark #140f0c outline
 */
function diagQuadFrame(headBody: string[], legs: string[]): string[] {
  return [...headBody, ...legs, '........................'];
}

/**
 * Staggered 3/4 Front-Diagonal (SE / SW when flipped) quadruped legs (rows 15..18).
 * Hind hip sits slightly left-rear (cols 6..10), front chest/shoulder sits right-forward (cols 12..17).
 *   l = main/near leg color, s = shaded/far leg color, p = paw/mitten color
 */
function makeDiagFrontQuadLegs(
  pose: 'idle' | 'walk0' | 'walk1' | 'walk2' | 'walk3',
  l: string,
  s: string,
  p: string
): string[] {
  const sub = (tpl: string) => tpl.replace(/L/g, l).replace(/S/g, s).replace(/P/g, p);
  switch (pose) {
    case 'idle':
      return [
        sub('......SS.LL..LL.SS......'),
        sub('......S..LL..LL..S......'),
        sub('......P..LL..LL..P......'),
        sub('.........PP..PPP........')
      ];
    case 'walk0':
      // Front-near reaches SE onto row 18; hind-far extends back-left; opposite pair lifts mid-trot
      return [
        sub('.....SS..LL..S...LL.....'),
        sub('....SS...PP..S....LL....'),
        sub('....PP.......P....LL....'),
        sub('..................PPP...')
      ];
    case 'walk1':
      // Passing stride A: legs gather cleanly under diagonal chest & belly
      return [
        sub('.......S.LL..LL.S.......'),
        sub('.......S.LL..LL.S.......'),
        sub('.......P.LL..LL.P.......'),
        sub('.........PP..PP.........')
      ];
    case 'walk2':
      // Opposite diagonal trot: front-far plants forward, hind-near braces back-left, front-near lifts
      return [
        sub('.....LL..SS..LL..SS.....'),
        sub('....LL...S...PP...SS....'),
        sub('....LL...P........SS....'),
        sub('....PP............PP....')
      ];
    case 'walk3':
      // Passing stride B: balanced grounded transition
      return [
        sub('......SS.LL..LL.SS......'),
        sub('......S..LL..LL..S......'),
        sub('......P..LL..LL..P......'),
        sub('........PP....PP........')
      ];
  }
}

/**
 * Staggered 3/4 Back-Diagonal (NE / NW when flipped) quadruped legs (rows 15..18).
 * Hind haunches sit closer on rear-left (cols 6..12, row 18); leading front paws step receding up-right (cols 14..18, row 17).
 */
function makeDiagBackQuadLegs(
  pose: 'idle' | 'walk0' | 'walk1' | 'walk2' | 'walk3',
  l: string,
  s: string,
  p: string
): string[] {
  const sub = (tpl: string) => tpl.replace(/L/g, l).replace(/S/g, s).replace(/P/g, p);
  switch (pose) {
    case 'idle':
      return [
        sub('......LL.SS..SS.LL......'),
        sub('......LL..S..S..LL......'),
        sub('......LL..P..P..PP......'),
        sub('......PP................')
      ];
    case 'walk0':
      // Left hind planted firm on row 18; right hind lifts showing paw pad; front-right reaches NE
      return [
        sub('......LL..SS..SS..LL....'),
        sub('......LL..PP...S...PP...'),
        sub('......LL.......P........'),
        sub('......PPP...............')
      ];
    case 'walk1':
      // Passing stride A: hind legs gather neatly under rump
      return [
        sub('.......LL.S..S.LL.......'),
        sub('.......LL.S..S.LL.......'),
        sub('.......LL.P..P.PP.......'),
        sub('.......PP...............')
      ];
    case 'walk2':
      // Right hind planted on row 18; left hind lifts; front-left reaches NE
      return [
        sub('.....SS..LL..LL..SS.....'),
        sub('.....PP..LL..S....PP....'),
        sub('.........LL..P..........'),
        sub('.........PPP............')
      ];
    case 'walk3':
      // Passing stride B: both hind paws grounded cleanly
      return [
        sub('......LL.SS..SS.LL......'),
        sub('......LL..S..S..LL......'),
        sub('......LL..P..P..PP......'),
        sub('......PP..PP............')
      ];
  }
}

function buildQuadDiagSet(
  heads: {
    idle0: string[];
    idle1: string[];
    walk0: string[];
    walk1: string[];
    walk2: string[];
    walk3: string[];
  },
  legFn: typeof makeDiagFrontQuadLegs,
  l: string,
  s: string,
  p: string,
  sleepFallback: string[]
): Record<PetPose, string[]> {
  return {
    idle0: diagQuadFrame(heads.idle0, legFn('idle', l, s, p)),
    idle1: diagQuadFrame(heads.idle1, legFn('idle', l, s, p)),
    walk0: diagQuadFrame(heads.walk0, legFn('walk0', l, s, p)),
    walk1: diagQuadFrame(heads.walk1, legFn('walk1', l, s, p)),
    walk2: diagQuadFrame(heads.walk2, legFn('walk2', l, s, p)),
    walk3: diagQuadFrame(heads.walk3, legFn('walk3', l, s, p)),
    sleep: sleepFallback
  };
}

// ====================================================================================================
// 1. VALEN PUP (Golden Retriever Puppy — Bespoke Hand-Crafted 3/4 Front SE & 3/4 Back NE Sprites!)
// Palette: g=gold, G=shaded gold, d=deep chestnut ear shadow, c=cream muzzle/chest/paws,
//          r=red collar, p=happy pink tongue, k=eyes, n=dark button nose
// ====================================================================================================
const VALEN_PUP_SE_IDLE0 = [
  '........................',
  '........................',
  '........................',
  '............gGGGGgg.....',
  '...........GgggggggG....',
  '....gg....Gdggggggggd...',
  '...ggG....GdggkgggkGd...',
  '....gG....ddggggccggd...',
  '....Ggg...ddgggccnnc....',
  '....GgggG..GGggcccc.....',
  '....GggggGG.GrrrrrrG....',
  '.....GggggggGGgccggG....',
  '.....GGggggggggccggG....',
  '......GGggggggggggG.....',
  '.......GGggggggggG......'
];
const VALEN_PUP_SE_IDLE1 = [
  '........................',
  '........................',
  '........................',
  '............gGGGGgg.....',
  '...gg......GgggggggG....',
  '..ggG.....Gdggggggggd...',
  '...gG.....GdggkgggkGd...',
  '....gG....ddggggccggd...',
  '....Ggg...ddgggccnnc....',
  '....GgggG..GGggccpp.....',
  '....GggggGG.GrrrrrrG....',
  '.....GggggggGGgccggG....',
  '.....GGggggggggccggG....',
  '......GGggggggggggG.....',
  '.......GGggggggggG......'
];
const VALEN_PUP_SE_WALK0 = [
  '........................',
  '........................',
  '........................',
  '.............gGGGGgg....',
  '...gg.......GgggggggG...',
  '..ggG......Gdggggggggd..',
  '...gG......GdggkgggkGd..',
  '....Gg.....ddggggccggd..',
  '....Ggg....ddgggccnnc...',
  '....GgggG...GGggccpp....',
  '.....GggggGG.GrrrrrrG...',
  '.....GgggggggGGgccggG...',
  '......GGggggggggccggG...',
  '.......GGggggggggggG....',
  '........GGggggggggG.....'
];
const VALEN_PUP_SE_WALK1 = [
  '........................',
  '........................',
  '........................',
  '............gGGGGgg.....',
  '....gg.....GgggggggG....',
  '...ggG....Gdggggggggd...',
  '....gG....GdggkgggkGd...',
  '....Ggg...ddggggccggd...',
  '....Gggg..ddgggccnnc....',
  '....Ggggg..GGggcccc.....',
  '.....GggggGG.GrrrrrrG...',
  '.....GggggggGGgccggG....',
  '......GGggggggggccggG...',
  '.......GGggggggggggG....',
  '.......GGggggggggG......'
];
const VALEN_PUP_SE_WALK2 = [
  '........................',
  '........................',
  '........................',
  '.............gGGGGgg....',
  '.....gg.....GgggggggG...',
  '....ggG....Gdggggggggd..',
  '....gG.....GdggkgggkGd..',
  '....Ggg....ddggggccggd..',
  '....Gggg...ddgggccnnc...',
  '....Ggggg...GGggccpp....',
  '.....GggggGG.GrrrrrrG...',
  '.....GgggggggGGgccggG...',
  '......GGggggggggccggG...',
  '.......GGggggggggggG....',
  '........GGggggggggG.....'
];

// Valen Pup 3/4 Back (NE / NW when flipped): Golden haunches, wagging feathered tail, red collar curve,
// rear of floppy chestnut ears & just a subtle cream muzzle/nose peek on the leading right edge!
const VALEN_PUP_NE_IDLE0 = [
  '........................',
  '........................',
  '........................',
  '...........gGGGGgg......',
  '..........GgggggggG.....',
  '.........GdggggggggG....',
  '.........Gdgggggggggd...',
  '....gg...Gddggggggggcn..',
  '...ggG....ddgggggggGcc..',
  '....gG....GGrrrrrrGG....',
  '....Ggg..GgggggggggG....',
  '.....GgggGgggggggggG....',
  '.....GGggggggggggggG....',
  '......GGggggggggggG.....',
  '.......GGggggggggG......'
];
const VALEN_PUP_NE_IDLE1 = [
  '........................',
  '........................',
  '........................',
  '...........gGGGGgg......',
  '..........GgggggggG.....',
  '.........GdggggggggG....',
  '...gg....Gdgggggggggd...',
  '..ggG....Gddggggggggcn..',
  '...gG.....ddgggggggGcc..',
  '....gG....GGrrrrrrGG....',
  '....Ggg..GgggggggggG....',
  '.....GgggGgggggggggG....',
  '.....GGggggggggggggG....',
  '......GGggggggggggG.....',
  '.......GGggggggggG......'
];
const VALEN_PUP_NE_WALK0 = [
  '........................',
  '........................',
  '........................',
  '............gGGGGgg.....',
  '...........GgggggggG....',
  '..........GdggggggggG...',
  '....gg....Gdgggggggggd..',
  '...ggG....Gddggggggggcn.',
  '....gG.....ddgggggggGcc.',
  '.....Gg....GGrrrrrrGG...',
  '.....Ggg..GgggggggggG...',
  '.....GGgggGgggggggggG...',
  '......GGggggggggggggG...',
  '.......GGggggggggggG....',
  '........GGggggggggG.....'
];
const VALEN_PUP_NE_WALK1 = [
  '........................',
  '........................',
  '........................',
  '...........gGGGGgg......',
  '..........GgggggggG.....',
  '.........GdggggggggG....',
  '.....gg..Gdgggggggggd...',
  '....ggG..Gddggggggggcn..',
  '....gG....ddgggggggGcc..',
  '....Gg....GGrrrrrrGG....',
  '.....Ggg..GgggggggggG...',
  '.....GGgggGgggggggggG...',
  '......GGggggggggggggG...',
  '.......GGggggggggggG....',
  '.......GGggggggggG......'
];
const VALEN_PUP_NE_WALK2 = [
  '........................',
  '........................',
  '........................',
  '............gGGGGgg.....',
  '...........GgggggggG....',
  '..........GdggggggggG...',
  '..gg......Gdgggggggggd..',
  '.ggG......Gddggggggggcn.',
  '..gG.......ddgggggggGcc.',
  '...Gg......GGrrrrrrGG...',
  '....Ggg...GgggggggggG...',
  '.....GGgggGgggggggggG...',
  '......GGggggggggggggG...',
  '.......GGggggggggggG....',
  '........GGggggggggG.....'
];

// ====================================================================================================
// 2. WHEATEN TERRIER (Fluffy shaggy brows/beard, green bandana, stubby wagging tail)
// Palette: c=cream, w=wheat, h=honey, s=shaded, d=dark brown, k=eyes/nose, g=green bandana, p=pink tongue
// ====================================================================================================
const WHEATEN_SE_BASE = [
  '........................',
  '........................',
  '........................',
  '...........ccwwwcc......',
  '..........cwwwwwwwc.....',
  '....ww...shwwcwcwwhs....',
  '...wwc...shwkwwwkwsh....',
  '....wc...swwwwcccwws....',
  '....hww..sswwcckccw.....',
  '....hwwws..hwwcccw......',
  '....hwwwwh.hggggggd.....',
  '.....hwwwwwhhwcccww.....',
  '.....shwwwwwwwcccww.....',
  '......shwwwwwwwwwws.....',
  '.......shwwwwwwwws......'
];
const WHEATEN_SE_ALT = [
  '........................',
  '........................',
  '........................',
  '...........ccwwwcc......',
  '...ww.....cwwwwwwwc.....',
  '..wwc....shwwcwcwwhs....',
  '...wc....shwkwwwkwsh....',
  '....wc...swwwwcccwws....',
  '....hww..sswwcckccw.....',
  '....hwwws..hwwcppw......',
  '....hwwwwh.hggggggd.....',
  '.....hwwwwwhhwcccww.....',
  '.....shwwwwwwwcccww.....',
  '......shwwwwwwwwwws.....',
  '.......shwwwwwwwws......'
];
const WHEATEN_NE_BASE = [
  '........................',
  '........................',
  '........................',
  '...........ccwwwcc......',
  '..........cwwwwwwwc.....',
  '.........shwwwwwwwwh....',
  '....ww...shwwwwwwwwhs...',
  '...wwc...sswwwwwwwwck...',
  '....wc....swwwwwwwwcc...',
  '....hww...hhgggggghh....',
  '....hwww.hwwwwwwwwws....',
  '.....hwwwhwwwwwwwwws....',
  '.....shwwwwwwwwwwwws....',
  '......shwwwwwwwwwws.....',
  '.......shwwwwwwwws......'
];
const WHEATEN_NE_ALT = [
  '........................',
  '........................',
  '........................',
  '...........ccwwwcc......',
  '..........cwwwwwwwc.....',
  '...ww....shwwwwwwwwh....',
  '..wwc....shwwwwwwwwhs...',
  '...wc....sswwwwwwwwck...',
  '....wc....swwwwwwwwcc...',
  '....hww...hhgggggghh....',
  '....hwww.hwwwwwwwwws....',
  '.....hwwwhwwwwwwwwws....',
  '.....shwwwwwwwwwwwws....',
  '......shwwwwwwwwwws.....',
  '.......shwwwwwwwws......'
];

// ====================================================================================================
// 3a. BALINESE CAT (Seal-Point Longhair — Dark Seal/Black Mask, Sapphire Eyes, Plumed Tail)
// Palette: c=cream, m=warm cream shade, b=seal brown, d=deep seal brown, e=sapphire eye, E=deep iris, k=seal-black nose/mask
// ====================================================================================================
const BALINESE_SE_IDLE0 = [
  '........................',
  '........................',
  '...dd...................',
  '..dbd.......dd....dd....',
  '..dbm......dbd...dbd....',
  '...bm.....mccbdddddbm...',
  '...bm.....ccbdeEddeEb...',
  '....bm....ccbdddkkddb...',
  '....bm.....ccbbddddbc...',
  '....bmm....mcccccccm....',
  '.....mcccm.mcccccccm....',
  '.....mcccccccccccccm....',
  '.....mccccccccccccm.....',
  '......mmccccccccccm.....',
  '.......mmccccccccm......'
];
const BALINESE_SE_IDLE1 = [
  '........................',
  '....dd..................',
  '...dbd..................',
  '...dbm......dd....dd....',
  '...bm......dbd...dbd....',
  '....bm....mccbdddddbm...',
  '....bm....ccbdeEddeEb...',
  '.....bm...ccbdddkkddb...',
  '.....bm....ccbbddddbc...',
  '....bmm....mcccccccm....',
  '.....mcccm.mcccccccm....',
  '.....mcccccccccccccm....',
  '.....mccccccccccccm.....',
  '......mmccccccccccm.....',
  '.......mmccccccccm......'
];
const BALINESE_SE_WALK0 = [
  '........................',
  '........................',
  '..dd....................',
  '..dbd........dd....dd...',
  '..dbm.......dbd...dbd...',
  '...bm......mccbdddddbm..',
  '....bm.....ccbdeEddeEb..',
  '.....bm....ccbdddkkddb..',
  '....bmm.....ccbbddddbc..',
  '.....mcccm..mcccccccm...',
  '.....mcccccm.mccccccm...',
  '......mcccccccccccccm...',
  '......mccccccccccccm....',
  '.......mmccccccccccm....',
  '........mmccccccccm.....'
];
const BALINESE_NE_IDLE0 = [
  '........................',
  '........................',
  '...dd...................',
  '..dbd......dd....dd.....',
  '..dbm.....dbd...dbd.....',
  '...bm.....mccccccccm....',
  '...bm.....mccccccccbd...',
  '....bm....mccccccccdk...',
  '....bm.....mcccccccb....',
  '....bmm...mccccccccm....',
  '.....mccccmccccccccm....',
  '.....mccccccccccccm.....',
  '.....mccccccccccccm.....',
  '......mmccccccccccm.....',
  '.......mmccccccccm......'
];
const BALINESE_NE_IDLE1 = [
  '........................',
  '....dd..................',
  '...dbd..................',
  '...dbm.....dd....dd.....',
  '...bm.....dbd...dbd.....',
  '....bm....mccccccccm....',
  '....bm....mccccccccbd...',
  '.....bm...mccccccccdk...',
  '.....bm....mcccccccb....',
  '....bmm...mccccccccm....',
  '.....mccccmccccccccm....',
  '.....mccccccccccccm.....',
  '.....mccccccccccccm.....',
  '......mmccccccccccm.....',
  '.......mmccccccccm......'
];
const BALINESE_NE_WALK0 = [
  '........................',
  '........................',
  '..dd....................',
  '..dbd.......dd....dd....',
  '..dbm......dbd...dbd....',
  '...bm......mccccccccm...',
  '....bm.....mccccccccbd..',
  '.....bm....mccccccccdk..',
  '....bmm.....mcccccccb...',
  '.....mccccmmccccccccm...',
  '.....mcccccccccccccm....',
  '......mccccccccccccm....',
  '......mccccccccccccm....',
  '.......mmccccccccccm....',
  '........mmccccccccm.....'
];

// ====================================================================================================
// 3b. ORANGE CAT (Ginger Marmalade Tabby — Tabby Stripes, Pink Inner Ears, White Bib & Tail Tip)
// Palette: o=ginger, O=deep orange, s=tabby stripe, w=white muzzle/bib/mittens, p=pink ears/nose, g=green eyes, k=pupil
// ====================================================================================================
const ORANGE_SE_IDLE0 = [
  '........................',
  '........................',
  '...ws...................',
  '..oOs.......OO....OO....',
  '..oOs......OpO...OpO....',
  '...oO.....OosoossoosO...',
  '...oO.....ooogkoogkoo...',
  '....oO....ooowwppwwoo...',
  '....oO.....ooowwwwoo....',
  '....OOo....OowwwwwOo....',
  '.....OosooO.OowwwwOo....',
  '.....OosooosooowwwOo....',
  '.....OosooooooooowOo....',
  '......OOosooooosooO.....',
  '.......OOooooooooO......'
];
const ORANGE_SE_IDLE1 = [
  '........................',
  '....ws..................',
  '...oOs..................',
  '...oOs......OO....OO....',
  '...oO......OpO...OpO....',
  '....oO....OosoossoosO...',
  '....oO....ooogkoogkoo...',
  '.....oO...ooowwppwwoo...',
  '.....oO....ooowwwwoo....',
  '....OOo....OowwwwwOo....',
  '.....OosooO.OowwwwOo....',
  '.....OosooosooowwwOo....',
  '.....OosooooooooowOo....',
  '......OOosooooosooO.....',
  '.......OOooooooooO......'
];
const ORANGE_SE_WALK0 = [
  '........................',
  '........................',
  '..ws....................',
  '..oOs........OO....OO...',
  '..oOs.......OpO...OpO...',
  '...oO......OosoossoosO..',
  '....oO.....ooogkoogkoo..',
  '.....oO....ooowwppwwoo..',
  '....OOo.....ooowwwwoo...',
  '.....OosooO.OowwwwwOo...',
  '.....Oosooos.OowwwwOo...',
  '......OosooosooowwwOo...',
  '......OosooooooooowOo...',
  '.......OOosooooosooO....',
  '........OOooooooooO.....'
];
const ORANGE_NE_IDLE0 = [
  '........................',
  '........................',
  '...ws...................',
  '..oOs......OO....OO.....',
  '..oOs.....OsO...OsO.....',
  '...oO.....OosoossoosO...',
  '...oO.....OoooooooooO...',
  '....oO....Oosoooooswp...',
  '....oO.....Ooooooooow...',
  '....OOo...OosooooosO....',
  '.....OosooOooooooooO....',
  '.....OosooosoooooooO....',
  '.....OooooooooooooO.....',
  '......OOosooooosooO.....',
  '.......OOooooooooO......'
];
const ORANGE_NE_IDLE1 = [
  '........................',
  '....ws..................',
  '...oOs..................',
  '...oOs.....OO....OO.....',
  '...oO.....OsO...OsO.....',
  '....oO....OosoossoosO...',
  '....oO....OoooooooooO...',
  '.....oO...Oosoooooswp...',
  '.....oO....Ooooooooow...',
  '....OOo...OosooooosO....',
  '.....OosooOooooooooO....',
  '.....OosooosoooooooO....',
  '.....OooooooooooooO.....',
  '......OOosooooosooO.....',
  '.......OOooooooooO......'
];
const ORANGE_NE_WALK0 = [
  '........................',
  '........................',
  '..ws....................',
  '..oOs.......OO....OO....',
  '..oOs......OsO...OsO....',
  '...oO......OosoossoosO..',
  '....oO.....OoooooooooO..',
  '.....oO....Oosoooooswp..',
  '....OOo.....Ooooooooow..',
  '.....OosooOosooooosO....',
  '.....OosooosoooooooO....',
  '......OosooosooooooO....',
  '......OooooooooooooO....',
  '.......OOosooooosooO....',
  '........OOooooooooO.....'
];

// ====================================================================================================
// 3c. CORNISH REX (Tuxedo Bat-Eared Cat — Tall Bat Ears, Chartreuse Eyes, Crisp White Tuxedo Bib)
// Palette: B=deep black, b=charcoal, h=fur highlight, a=tan inner ear, p=shaded inner ear, y=chartreuse eyes, k=pupil, w=white, c=cream
// ====================================================================================================
const CORNISH_SE_IDLE0 = [
  '........................',
  '...........BB.....BB....',
  '...B.......BaB...BaB....',
  '..Bb......BapB..BpaB....',
  '..Bb......BbhhbbbhhB....',
  '...b......bbbykbbykb....',
  '...b......bbbwwkkwwb....',
  '....b......bbwwwwbb.....',
  '....b......BbcwwwcB.....',
  '....Bb.....BbwwwwwB.....',
  '.....Bbhbhb.BbwwwwB.....',
  '.....BbhbhbhbbwwwwB.....',
  '.....BbbbbbbbbwwwcB.....',
  '......BBbhbbbhbbbbB.....',
  '.......BBbbbbbbbbB......'
];
const CORNISH_SE_IDLE1 = [
  '........................',
  '....B......BB.....BB....',
  '...Bb......BaB...BaB....',
  '...b......BapB..BpaB....',
  '...b......BbhhbbbhhB....',
  '....b.....bbbykbbykb....',
  '....b.....bbbwwkkwwb....',
  '.....b.....bbwwwwbb.....',
  '.....b.....BbcwwwcB.....',
  '....Bb.....BbwwwwwB.....',
  '.....Bbhbhb.BbwwwwB.....',
  '.....BbhbhbhbbwwwwB.....',
  '.....BbbbbbbbbwwwcB.....',
  '......BBbhbbbhbbbbB.....',
  '.......BBbbbbbbbbB......'
];
const CORNISH_SE_WALK0 = [
  '........................',
  '............BB.....BB...',
  '..B.........BaB...BaB...',
  '..Bb.......BapB..BpaB...',
  '...b.......BbhhbbbhhB...',
  '...b.......bbbykbbykb...',
  '....b......bbbwwkkwwb...',
  '.....b......bbwwwwbb....',
  '....Bb......BbcwwwcB....',
  '.....Bbhbhb.BbwwwwwB....',
  '.....Bbhbhbh.BbwwwwB....',
  '......BbhbhbhbbwwwwB....',
  '......BbbbbbbbbwwwcB....',
  '.......BBbhbbbhbbbbB....',
  '........BBbbbbbbbbB.....'
];
const CORNISH_NE_IDLE0 = [
  '........................',
  '..........BB.....BB.....',
  '...B......BaB...BaB.....',
  '..Bb.....BpbB..BbpB.....',
  '..Bb.....BbhhbbbhhB.....',
  '...b.....BbbbbbbbbB.....',
  '...b.....Bbbhbbbbbw.....',
  '....b....Bbbbbbbbbwk....',
  '....b.....Bbbbbbbwc.....',
  '....Bb...BbhbhbbbbB.....',
  '.....BbhbhbbbbbbbbB.....',
  '.....BbhbhbhbbbbbbB.....',
  '.....BbbbbbbbbbbbbB.....',
  '......BBbhbbbhbbbbB.....',
  '.......BBbbbbbbbbB......'
];
const CORNISH_NE_IDLE1 = [
  '........................',
  '....B.....BB.....BB.....',
  '...Bb.....BaB...BaB.....',
  '...b.....BpbB..BbpB.....',
  '...b.....BbhhbbbhhB.....',
  '....b....BbbbbbbbbB.....',
  '....b....Bbbhbbbbbw.....',
  '.....b...Bbbbbbbbbwk....',
  '.....b....Bbbbbbbwc.....',
  '....Bb...BbhbhbbbbB.....',
  '.....BbhbhbbbbbbbbB.....',
  '.....BbhbhbhbbbbbbB.....',
  '.....BbbbbbbbbbbbbB.....',
  '......BBbhbbbhbbbbB.....',
  '.......BBbbbbbbbbB......'
];
const CORNISH_NE_WALK0 = [
  '........................',
  '...........BB.....BB....',
  '..B........BaB...BaB....',
  '..Bb......BpbB..BbpB....',
  '...b......BbhhbbbhhB....',
  '...b......BbbbbbbbbB....',
  '....b.....Bbbhbbbbbw....',
  '.....b....Bbbbbbbbbwk...',
  '....Bb.....Bbbbbbbwc....',
  '.....BbhbhbbhbhbbbbB....',
  '.....BbhbhbhbbbbbbbB....',
  '......BbhbhbhbbbbbbB....',
  '......BbbbbbbbbbbbbB....',
  '.......BBbhbbbhbbbbB....',
  '........BBbbbbbbbbB.....'
];

// ====================================================================================================
// 4. HEARTH FOX (Pointed ears, cream cheek ruff, huge white-tipped brush tail!)
// Palette: o=orange, O=deep orange, y=gold eye, w=cream/white, k=dark ears/nose/paws
// ====================================================================================================
const FOX_SE_IDLE0 = [
  '........................',
  '........................',
  '...........kk....kk.....',
  '...ww.....koOk..koOk....',
  '..wwwo....OooooooooO....',
  '..wwooo...Oooyoooyoo....',
  '...oooo...Owwwoowwwo....',
  '...Ooooo...wwwookww.....',
  '....Ooooo...Oowwwo......',
  '....OoooooO..OwwwO......',
  '.....OoooooOOowwwO......',
  '.....OOooooooooowO......',
  '......OOoooooooooO......',
  '.......OOoooooooO.......',
  '........OOoooooO........'
];
const FOX_SE_IDLE1 = [
  '........................',
  '........................',
  '..ww.......kk....kk.....',
  '.wwwo.....koOk..koOk....',
  '..wwooo...OooooooooO....',
  '...oooo...Oooyoooyoo....',
  '...Ooooo..Owwwoowwwo....',
  '....Ooooo..wwwookww.....',
  '....Ooooo...Oowwwo......',
  '....OoooooO..OwwwO......',
  '.....OoooooOOowwwO......',
  '.....OOooooooooowO......',
  '......OOoooooooooO......',
  '.......OOoooooooO.......',
  '........OOoooooO........'
];
const FOX_NE_IDLE0 = [
  '........................',
  '........................',
  '...........kk....kk.....',
  '..........koOk..koOk....',
  '...ww.....OooooooooO....',
  '..wwwo....Oooooooooo....',
  '..wwooo...OooooooooWk...',
  '...oooo....OOooooooO....',
  '...Ooooo..OooooooooO....',
  '....OooooOoooooooooO....',
  '.....OoooooooooooooO....',
  '.....OOooooooooooooO....',
  '......OOooooooooooO.....',
  '.......OOooooooooO......',
  '........OOoooooO........'
].map((r) => r.replace(/W/g, 'w'));
const FOX_NE_IDLE1 = [
  '........................',
  '........................',
  '...........kk....kk.....',
  '..ww......koOk..koOk....',
  '.wwwo.....OooooooooO....',
  '..wwooo...Oooooooooo....',
  '...oooo...Ooooooooowk...',
  '...Ooooo...OOooooooO....',
  '....Ooooo.OooooooooO....',
  '.....OoooOoooooooooO....',
  '.....OoooooooooooooO....',
  '.....OOooooooooooooO....',
  '......OOooooooooooO.....',
  '.......OOooooooooO......',
  '........OOoooooO........'
];

// ====================================================================================================
// 5. TIMBER BEAVER (Stout body, buck teeth, wide flat scaly paddle tail!)
// Palette: b=brown, B=dark brown, d=deep tail/shadow, t=tan chest/snout, w=buck teeth, k=eyes/nose, g=leaf
// ====================================================================================================
const BEAVER_SE_IDLE0 = [
  '........................',
  '........................',
  '........................',
  '...........BB...BB......',
  '..........BbbbbbbbB.....',
  '.........BbbbbbbbbbB....',
  '.........BbbkbbbkbbB....',
  '.........BbbbtttbbbB....',
  '..ddd....Bbbbttktbb.....',
  '.ddBdd...BBbbtwwtb......',
  '.ddBddd.Bbbbbttttbb.....',
  '..ddBddBbbbbbbtttbbB....',
  '...dddBbbbbbbbbbbbbB....',
  '.....BBbbbbbbbbbbbbB....',
  '......BBbbbbbbbbbbB.....'
];
const BEAVER_SE_IDLE1 = [
  '........................',
  '........................',
  '........................',
  '...........BB...BB......',
  '..........BbbbbbbbB.....',
  '.........BbbbbbbbbbB....',
  '.........BbbkbbbkbbB....',
  '..ddd....BbbbtttbbbB....',
  '.ddBdd...Bbbbttktbbg....',
  '.ddBddd..BBbbtwwtbg.....',
  '..ddBdd.Bbbbbttttbb.....',
  '...ddd.BbbbbbbtttbbB....',
  '.....BBbbbbbbbbbbbbB....',
  '.....BBbbbbbbbbbbbbB....',
  '......BBbbbbbbbbbbB.....'
];
const BEAVER_NE_IDLE0 = [
  '........................',
  '........................',
  '........................',
  '...........BB...BB......',
  '..........BbbbbbbbB.....',
  '.........BbbbbbbbbbB....',
  '.........Bbbbbbbbbbb....',
  '..ddd....Bbbbbbbbbtk....',
  '.ddBdd....BBbbbbbbB.....',
  '.ddBddd..BbbbbbbbbbB....',
  '..ddBdd.BbbbbbbbbbbB....',
  '...ddd.BbbbbbbbbbbbB....',
  '.....BBbbbbbbbbbbbbB....',
  '......BBbbbbbbbbbbB.....',
  '.......BBbbbbbbbbB......'
];
const BEAVER_NE_IDLE1 = [
  '........................',
  '........................',
  '........................',
  '...........BB...BB......',
  '..........BbbbbbbbB.....',
  '.........BbbbbbbbbbB....',
  '.ddd.....Bbbbbbbbbbb....',
  'ddBdd....Bbbbbbbbbtk....',
  'ddBddd....BBbbbbbbB.....',
  '.ddBdd...BbbbbbbbbbB....',
  '..ddd...BbbbbbbbbbbB....',
  '....BB.BbbbbbbbbbbbB....',
  '.....BBbbbbbbbbbbbbB....',
  '......BBbbbbbbbbbbB.....',
  '.......BBbbbbbbbbB......'
];

// ====================================================================================================
// 6. SILVER HERON (Graceful 3/4 Wading Bird — grounded feet on row 18!)
// Palette: w=white, s=silver, b=sky plume, B=deep blue, y=golden beak/legs, o=orange beak tip, k=eye
// ====================================================================================================
function makeHeronDiag(isBack: boolean, legPose: 'idle0' | 'idle1' | 'walk0' | 'walk1' | 'walk2' | 'walk3'): string[] {
  const headSE =
    legPose === 'idle1' || legPose === 'walk0' || legPose === 'walk2'
      ? [
          '...........bB...........',
          '..........bwwb..........',
          '..........wwkwyyo.......',
          '...........wwwww........',
          '...........sww..........',
          '..........sww...........',
          '.........swww...........',
          '.......sswwwww..........',
          '......swwwwwwww.........',
          '.....Bbbwwwwwwws........',
          '.....bBwwwwwwwws........',
          '......swwwwwwws.........',
          '.......sssssss..........'
        ]
      : [
          '..........bB............',
          '.........bwwb...........',
          '.........wwkwyyoo.......',
          '..........wwwww.........',
          '..........sww...........',
          '.........sww............',
          '........swww............',
          '.......sswwwww..........',
          '......swwwwwwww.........',
          '.....Bbbwwwwwwws........',
          '.....bBwwwwwwwws........',
          '......swwwwwwws.........',
          '.......sssssss..........'
        ];
  const headNE =
    legPose === 'idle1' || legPose === 'walk0' || legPose === 'walk2'
      ? [
          '............bB..........',
          '...........bwwb.........',
          '...........wwwwyyo......',
          '............www.........',
          '...........sww..........',
          '..........sww...........',
          '.........swww...........',
          '.......sswwwww..........',
          '......swwwwwwww.........',
          '.....Bbbwwwwwwws........',
          '.....bBbbbbwwwws........',
          '......sbbwwwwws.........',
          '.......sssssss..........'
        ]
      : [
          '...........bB...........',
          '..........bwwb..........',
          '..........wwwwyyoo......',
          '...........www..........',
          '..........sww...........',
          '.........sww............',
          '........swww............',
          '.......sswwwww..........',
          '......swwwwwwww.........',
          '.....Bbbwwwwwwws........',
          '.....bBbbbbwwwws........',
          '......sbbwwwwws.........',
          '.......sssssss..........'
        ];

  const legsByPose: Record<typeof legPose, string[]> = {
    idle0: [
      '.........y...y..........',
      '.........y...y..........',
      '.........y...y..........',
      '.........y...y..........',
      '.........y...y..........',
      '........yy...yy.........'
    ],
    idle1: [
      '.........y...y..........',
      '.........y...y..........',
      '.........y...y..........',
      '.........y..yy..........',
      '.........y..............',
      '........yy..............'
    ],
    walk0: [
      '........y....y..........',
      '.......y......y.........',
      '......y........y........',
      '......y........y........',
      '.....yy........y........',
      '...............yy.......'
    ],
    walk1: [
      '.........y..y...........',
      '.........y..y...........',
      '.........y...y..........',
      '.........y..............',
      '.........y..............',
      '........yy..............'
    ],
    walk2: [
      '........y....y..........',
      '.......y......y.........',
      '.......y.......y........',
      '.......y.......y........',
      '.......y.......yy.......',
      '......yy................'
    ],
    walk3: [
      '.........y..y...........',
      '.........y..y...........',
      '.........y..y...........',
      '.........y..y...........',
      '.........y..y...........',
      '........yy..yy..........'
    ]
  };
  return [...(isBack ? headNE : headSE), ...legsByPose[legPose], '........................'];
}

// ====================================================================================================
// 7. QUARRY GOLEM (Stout mossy stone baby golem — grounded feet on row 18!)
// Palette: s=stone, S=shaded stone, d=dark slate, o=orange rune, y=yellow core, k=dark eye cavity
// ====================================================================================================
function makeGolemDiag(isBack: boolean, pose: 'idle0' | 'idle1' | 'walk0' | 'walk1' | 'walk2' | 'walk3'): string[] {
  const glow = pose === 'idle1' || pose === 'walk0' || pose === 'walk2';
  const r = glow ? 'y' : 'o';
  const armL = pose === 'walk0' ? -1 : pose === 'walk2' ? 1 : 0;
  const headSE = [
    '........................',
    '........................',
    '........dsssssd.........',
    '.......dsssssssd........',
    '.......dsSkSsSks........',
    `.......dsS${r}ssS${r}s........`,
    '.......dSSSSSSSd........',
    '......dsssssssssd.......',
    armL < 0 ? '.....dsSsssssssSsdd.....' : '....ddsSsssssssSsd......',
    `....dsSsSs${r}o${r}sSsSsd.....`,
    `....dsSsSso${r}osSsSsd.....`,
    '....dSSsSSSSSSSsSSd.....',
    '.....ddSSSSSSSSSdd......',
    '.......dSSSSSSSd........',
    '.......dSSSSSSSd........'
  ];
  const headNE = [
    '........................',
    '........................',
    '........dsssssd.........',
    '.......dsssssssd........',
    '.......dssssSSsd........',
    '.......dsssSSSsd........',
    '.......dSSSSSSSd........',
    '......dsssssssssd.......',
    armL < 0 ? '.....dsSsssssssSsdd.....' : '....ddsSsssssssSsd......',
    `....dsSsSss${r}ssSsSsd.....`,
    '....dsSsSsssssSsSsd.....',
    '....dSSsSSSSSSSsSSd.....',
    '.....ddSSSSSSSSSdd......',
    '.......dSSSSSSSd........',
    '.......dSSSSSSSd........'
  ];
  const legsByPose: Record<typeof pose, string[]> = {
    idle0: [
      '.......dSS..SSd.........',
      '.......dSS..SSd.........',
      '.......dSd..dSd.........',
      '......dddd..dddd........'
    ],
    idle1: [
      '.......dSS..SSd.........',
      '.......dSS..SSd.........',
      '.......dSd..dSd.........',
      '......dddd..dddd........'
    ],
    walk0: [
      '......dSS....SSd........',
      '.....dSS......SSd.......',
      '.....ddd......dSd.......',
      '..............dddd......'
    ],
    walk1: [
      '........dSS.SSd.........',
      '........dSS.SSd.........',
      '........dSd.dSd.........',
      '.......dddd.ddd.........'
    ],
    walk2: [
      '......dSS....SSd........',
      '......dSS....SSd........',
      '......dSd....ddd........',
      '.....dddd...............'
    ],
    walk3: [
      '.......dSS..SSd.........',
      '.......dSS..SSd.........',
      '.......dSd..dSd.........',
      '......dddd..dddd........'
    ]
  };
  return [...(isBack ? headNE : headSE), ...legsByPose[pose], '........................'];
}

// ====================================================================================================
// 8. DEWDROP FROG (3/4 Hopping Frog — crouch -> launch -> mid-air -> land!)
// Palette: g=bright green, G=mid green, d=deep green, c=cream belly, y=gold eyes, k=pupils, p=pink sac
// ====================================================================================================
function makeFrogDiag(isBack: boolean, pose: 'idle0' | 'idle1' | 'walk0' | 'walk1' | 'walk2' | 'walk3'): string[] {
  if (!isBack) {
    if (pose === 'walk2') {
      // Mid-air 3/4 SE leap: body extended diagonally forward-right, hind webbed legs kicked back-left!
      return [
        '........................',
        '........................',
        '........................',
        '.............yy..yy.....',
        '............ykgyykgy....',
        '...........ggggggggg....',
        '..........Gggggggggcg...',
        '.........GGggggggccgg...',
        '........dGGgggggcccc....',
        '.......dGGgggggGGgg.....',
        '......ddGggggGG..gg.....',
        '.....ddG..GG.....G......',
        '....dd...........d......',
        '...dd...................',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................'
      ];
    }
    if (pose === 'walk1') {
      // Launch push-off SE
      return [
        '........................',
        '........................',
        '........................',
        '........................',
        '............yy..yy......',
        '...........ykgyykgy.....',
        '..........ggggggggg.....',
        '.........Gggggggggcg....',
        '........GGggggggccgg....',
        '.......dGGgggggcccc.....',
        '......dGGgggggGGggg.....',
        '......dGG....GG..gg.....',
        '.....ddG.....G...G......',
        '....dd......dd..........',
        '...dd...................',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................'
      ];
    }
    // Grounded sit / ribbit / crouch / land SE
    const throat = pose === 'idle1' ? 'pppc' : 'cccc';
    const crouchDrop = pose === 'walk0' ? 1 : 0;
    const base = [
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '...........yy..yy.......',
      '..........ykgyykgy......',
      '.........ggggggggg......',
      '........GgggggggggG.....',
      `.......GGggggg${throat}G.....`,
      '......dGGggggccccgG.....',
      '......dGGgggGccccGG.....',
      '......dGGggGGggggGG.....',
      '.....ddGG..GG....GG.....',
      '.....dGG...G......G.....',
      '....ddd...dd......dd....',
      '....dd....dd......dd....',
      '....ddd...dd......ddd...',
      '........................'
    ];
    return crouchDrop ? ['........................', ...base.slice(0, 18), '........................'] : base;
  }

  // 3/4 Back (NE / NW) frog: emerald spotted back facing camera, golden eye rims peeking top-right!
  if (pose === 'walk2') {
    return [
      '........................',
      '........................',
      '........................',
      '.............yy.yy......',
      '............ggggggg.....',
      '...........GgggggggG....',
      '..........GGgdggdgGG....',
      '.........dGGggggggGG....',
      '........dGGggggggGG.....',
      '.......ddGggggggGG......',
      '......ddG..GGGG.........',
      '.....ddG................',
      '....dd..................',
      '...dd...................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................'
    ];
  }
  if (pose === 'walk1') {
    return [
      '........................',
      '........................',
      '........................',
      '........................',
      '............yy.yy.......',
      '...........ggggggg......',
      '..........GgggggggG.....',
      '.........GGgdggdgGG.....',
      '........dGGggggggGG.....',
      '.......dGGggggggGG......',
      '......dGGggggggGG.......',
      '......dGG...GGGG........',
      '.....ddG.....GG.........',
      '....dd.......dd.........',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................'
    ];
  }
  const spots = pose === 'idle1' ? 'gdgggdgg' : 'ggdggdgg';
  return [
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '...........yy.yy........',
    '..........ggggggg.......',
    '.........GgggggggG......',
    `........GG${spots}GG....`,
    '.......dGGggggggggG.....',
    '......dGGggdggggdgG.....',
    '......dGGggggggggGG.....',
    '......dGGggGGGGggGG.....',
    '.....ddGG..GG....GG.....',
    '.....dGG...GG....GG.....',
    '....ddd....dd....dd.....',
    '....dd.....dd....dd.....',
    '....ddd....ddd...dd.....',
    '........................'
  ];
}

// ====================================================================================================
// 9. ASTRAL RUNE OWL (3/4 Horned Owl — perched idle vs sweeping 4-frame wing-beat flight!)
// Palette: p=lavender, P=violet, d=deep indigo, c=cyan rune, w=cream chest, y=gold eyes/beak/talons, k=pupil
// ====================================================================================================
function makeOwlDiag(isBack: boolean, pose: 'idle0' | 'idle1' | 'walk0' | 'walk1' | 'walk2' | 'walk3'): string[] {
  const isFlying = pose.startsWith('walk');
  if (!isFlying) {
    const blink = pose === 'idle1';
    if (!isBack) {
      return [
        '........................',
        '........................',
        '........................',
        '.........dd....dd.......',
        '........dPPddddPPd......',
        '........PppppppppP......',
        blink ? '.......PppPppppPppP.....' : '.......PpykpppykppP.....',
        '.......PppppyyppppP.....',
        '.......PpppwwwwpppP.....',
        '......dPPpwwcwwwpPPd....',
        '......dPPpwwwwwwpPPd....',
        '......dPPppwwwwppPPd....',
        '.......dPPppppppPPd.....',
        '........dPPPPPPPPd......',
        '.........dPP..PPd.......',
        '..........y....y........',
        '.........yy....yy.......',
        '.........y......y.......',
        '........yy......yy......',
        '........................'
      ];
    }
    return [
      '........................',
      '........................',
      '........................',
      '.........dd....dd.......',
      '........dPPddddPPd......',
      '........PppppppppP......',
      '.......PppPppppPppP.....',
      '.......PpppcPPcpppP.....',
      '......dPPppppppppPPd....',
      blink ? '......dPPpPcwwcPpPPd....' : '......dPPpPccccPpPPd....',
      '......dPPppppppppPPd....',
      '......dPPpPPPPPPpPPd....',
      '.......dPPppppppPPd.....',
      '.......ddPPPPPPPPd......',
      '........ddPP..PPd.......',
      '.........y.....y........',
      '........yy....yy........',
      '........y......y........',
      '.......yy......yy.......',
      '........................'
    ];
  }

  // 4-frame wing-beat flight in 3/4 SE or 3/4 NE!
  const upWing = pose === 'walk0';
  const downWing = pose === 'walk2';
  const eyeRow = isBack ? '........PppppppppP......' : '........PpykpppykP......';
  const chestRow = isBack ? '......dPPpPccccPpPPd....' : '......dPPpwwcwwwpPPd....';
  if (upWing) {
    return [
      '........................',
      '...dPP............PPd...',
      '..dPppP..........PppPd..',
      '..dPpppP.dd..dd.PpppPd..',
      '...dPpppPPPddPPPpppPd...',
      '....dPppPppppppPppPd....',
      eyeRow,
      '........PpppyypppP......',
      chestRow,
      '.......dPPpwwwwpPPd.....',
      '........dPPPPPPPPd......',
      '.........ddP..Pdd.......',
      '..........y....y........',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................'
    ];
  }
  if (downWing) {
    return [
      '........................',
      '........................',
      '........................',
      '.........dd..dd.........',
      '........dPPddPPd........',
      '........PppppppP........',
      eyeRow,
      '......dPPpppyyppPPd.....',
      chestRow,
      '...dPPpPppwwwwppPpPPd...',
      '..dPppPPppppppppPPppPd..',
      '..dPPd..dPPPPPPd..dPPd..',
      '..dd.....ddP..Pdd...dd..',
      '..........y....y........',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................'
    ];
  }
  // Mid-wing glide (walk1 / walk3)
  return [
    '........................',
    '........................',
    '........................',
    '.........dd..dd.........',
    '........dPPddPPd........',
    '....dPP.PppppppP.PPd....',
    '..dPpppPP' + (isBack ? 'pppppp' : 'ykppyk') + 'PPpppPd..',
    '..dPpppPPpppyyppPPpppPd.',
    '...dPPdPP' + (isBack ? 'PccccP' : 'wwcwww') + 'PPdPPd...',
    '.......dPPpwwwwpPPd.....',
    '........dPPPPPPPPd......',
    '.........ddP..Pdd.......',
    '..........y....y........',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................'
  ];
}

// ====================================================================================================
// 10. FLOATING FAMILIARS (mini_rift_fiend, slayer_imp, forge_sprite) — 3/4 SE & 3/4 NE!
// ====================================================================================================
function makeRiftFiendDiag(isBack: boolean, pose: 'idle0' | 'idle1' | 'walk0' | 'walk1' | 'walk2' | 'walk3'): string[] {
  const pulse = pose === 'idle1' || pose === 'walk0' || pose === 'walk2';
  const wingUp = pose === 'walk0' || pose === 'walk3';
  const w1 = wingUp ? '...dP..............Pd...' : '........................';
  const w2 = wingUp ? '..dPpP...dd..dd...PpPd..' : '....dP...dd..dd...Pd....';
  const faceRow = isBack ? '.......dPppppppPd.......' : `.......dPp${pulse ? 'c' : 'y'}pp${pulse ? 'c' : 'y'}pPd.......`;
  const eyeRow2 = isBack ? '.......dPpPddPpPd.......' : '.......dPpwppwpPd.......';
  return [
    '........................',
    w1,
    w2,
    '...dPpP..dPddPd..PpPd...',
    '....dPpPdPppppPdPpPd....',
    '......dPPppppppPPd......',
    faceRow,
    eyeRow2,
    '.......dPPpccppPPd......',
    '.......dPPpcwcpPPd......',
    '........dPPppppPPd......',
    '.........dPPPPPPd.......',
    pulse ? '..........dPppPd........' : '.........dPppPd.........',
    pulse ? '...........dPpd.........' : '..........dPpd..........',
    '...........c..c.........',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................'
  ];
}

function makeSlayerImpDiag(isBack: boolean, pose: 'idle0' | 'idle1' | 'walk0' | 'walk1' | 'walk2' | 'walk3'): string[] {
  const flap = pose === 'walk0' || pose === 'walk2' || pose === 'idle1';
  const faceRow = isBack ? '.......dRrrrrrrRd.......' : '.......dRryrryrrRd......';
  const grinRow = isBack ? '.......dRRRRRRRRd.......' : '.......dRrrwwrrrRd......';
  return [
    '........................',
    '........w......w........',
    '.......wd......dw.......',
    flap ? '..ddR...dRrrrrRd...Rdd..' : '........dRrrrrRd........',
    flap ? '.dRRrR..drrrrrrd..RrRRd.' : '...ddR..drrrrrrd..Rdd...',
    '..dRRrRdRrrrrrrRdRrRRd..',
    faceRow,
    grinRow,
    '.......dRRrrrrRRd.......',
    '........dRRrrRRd........',
    '........dRrrrrRd........',
    '.........dRRRRd.........',
    flap ? '......dR..d..d..........' : '.......dR.d..d..........',
    flap ? '.....d....d..d..........' : '......d...d..d..........',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................'
  ];
}

function makeForgeSpriteDiag(isBack: boolean, pose: 'idle0' | 'idle1' | 'walk0' | 'walk1' | 'walk2' | 'walk3'): string[] {
  const flicker = pose === 'idle1' || pose === 'walk0' || pose === 'walk2';
  const sway = pose === 'walk0' ? 1 : pose === 'walk2' ? -1 : 0;
  const shift = (row: string) =>
    sway === 0 ? row : sway > 0 ? '.' + row.slice(0, 23) : row.slice(1) + '.';
  const faceRow = isBack
    ? '.......drooyyooord......'
    : '.......drokookyord......';
  return [
    '........................',
    shift(flicker ? '...........y............' : '..........y.............'),
    shift(flicker ? '..........yoy...........' : '...........yo...........'),
    shift('.........yooyy..........'),
    '........rooyyoor........',
    '.......drooyyoord.......',
    faceRow,
    isBack ? '.......droooooord.......' : '.......drooyyyord.......',
    '.......drrooooorrd......',
    '........drrroorrd.......',
    '.........drrrrrd........',
    flicker ? '..........drord.........' : '.........drord..........',
    flicker ? '...........y.o..........' : '..........o.y...........',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................'
  ];
}

function shiftRowsX(rows: string[], dx: number): string[] {
  if (dx === 0) return rows;
  return rows.map((r) => (dx > 0 ? '.'.repeat(dx) + r.slice(0, 24 - dx) : r.slice(-dx) + '.'.repeat(-dx)));
}

/**
 * Builds crisp 24x20 3/4-Front (down_diag: SE/SW) and 3/4-Back (up_diag: NE/NW) articulated frames
 * for all 14 companion pets in Lutik, guaranteeing valid palettes and grounded paws on row 18.
 */
export function buildAllPetDiagonalFrames(
  specs: Record<PetId, { frames: Record<PetPose, string[]> }>
): Record<PetId, DiagonalPetFrames> {
  const makeBespokeQuadDiag = (
    petId: PetId,
    se: { idle0: string[]; idle1: string[]; walk0: string[] },
    ne: { idle0: string[]; idle1: string[]; walk0: string[] },
    l: string,
    s: string,
    p: string
  ): DiagonalPetFrames => {
    const sleep = specs[petId].frames.sleep;
    return {
      down_diag: buildQuadDiagSet(
        { idle0: se.idle0, idle1: se.idle1, walk0: se.walk0, walk1: se.idle0, walk2: se.idle1, walk3: se.idle0 },
        makeDiagFrontQuadLegs,
        l,
        s,
        p,
        sleep
      ),
      up_diag: buildQuadDiagSet(
        { idle0: ne.idle0, idle1: ne.idle1, walk0: ne.walk0, walk1: ne.idle0, walk2: ne.idle1, walk3: ne.idle0 },
        makeDiagBackQuadLegs,
        l,
        s,
        p,
        sleep
      )
    };
  };

  const makeProceduralDiag = (
    petId: PetId,
    fn: (isBack: boolean, pose: 'idle0' | 'idle1' | 'walk0' | 'walk1' | 'walk2' | 'walk3') => string[]
  ): DiagonalPetFrames => {
    const sleep = specs[petId].frames.sleep;
    return {
      down_diag: {
        idle0: fn(false, 'idle0'),
        idle1: fn(false, 'idle1'),
        walk0: fn(false, 'walk0'),
        walk1: fn(false, 'walk1'),
        walk2: fn(false, 'walk2'),
        walk3: fn(false, 'walk3'),
        sleep
      },
      up_diag: {
        idle0: fn(true, 'idle0'),
        idle1: fn(true, 'idle1'),
        walk0: fn(true, 'walk0'),
        walk1: fn(true, 'walk1'),
        walk2: fn(true, 'walk2'),
        walk3: fn(true, 'walk3'),
        sleep
      }
    };
  };

  return {
    valen_pup: {
      down_diag: buildQuadDiagSet(
        {
          idle0: VALEN_PUP_SE_IDLE0,
          idle1: VALEN_PUP_SE_IDLE1,
          walk0: VALEN_PUP_SE_WALK0,
          walk1: VALEN_PUP_SE_WALK1,
          walk2: VALEN_PUP_SE_WALK2,
          walk3: VALEN_PUP_SE_WALK1
        },
        makeDiagFrontQuadLegs,
        'g',
        'G',
        'c',
        specs.valen_pup.frames.sleep
      ),
      up_diag: buildQuadDiagSet(
        {
          idle0: VALEN_PUP_NE_IDLE0,
          idle1: VALEN_PUP_NE_IDLE1,
          walk0: VALEN_PUP_NE_WALK0,
          walk1: VALEN_PUP_NE_WALK1,
          walk2: VALEN_PUP_NE_WALK2,
          walk3: VALEN_PUP_NE_WALK1
        },
        makeDiagBackQuadLegs,
        'g',
        'G',
        'c',
        specs.valen_pup.frames.sleep
      )
    },

    wheaten_terrier: {
      down_diag: buildQuadDiagSet(
        {
          idle0: WHEATEN_SE_BASE,
          idle1: WHEATEN_SE_ALT,
          walk0: shiftRowsX(WHEATEN_SE_ALT, 1),
          walk1: WHEATEN_SE_BASE,
          walk2: shiftRowsX(WHEATEN_SE_ALT, 1),
          walk3: WHEATEN_SE_BASE
        },
        makeDiagFrontQuadLegs,
        'w',
        'h',
        'c',
        specs.wheaten_terrier.frames.sleep
      ),
      up_diag: buildQuadDiagSet(
        {
          idle0: WHEATEN_NE_BASE,
          idle1: WHEATEN_NE_ALT,
          walk0: shiftRowsX(WHEATEN_NE_ALT, 1),
          walk1: WHEATEN_NE_BASE,
          walk2: shiftRowsX(WHEATEN_NE_ALT, 1),
          walk3: WHEATEN_NE_BASE
        },
        makeDiagBackQuadLegs,
        'w',
        'h',
        'c',
        specs.wheaten_terrier.frames.sleep
      )
    },

    balinese_cat: makeBespokeQuadDiag(
      'balinese_cat',
      { idle0: BALINESE_SE_IDLE0, idle1: BALINESE_SE_IDLE1, walk0: BALINESE_SE_WALK0 },
      { idle0: BALINESE_NE_IDLE0, idle1: BALINESE_NE_IDLE1, walk0: BALINESE_NE_WALK0 },
      'c',
      'm',
      'd'
    ),

    orange_cat: makeBespokeQuadDiag(
      'orange_cat',
      { idle0: ORANGE_SE_IDLE0, idle1: ORANGE_SE_IDLE1, walk0: ORANGE_SE_WALK0 },
      { idle0: ORANGE_NE_IDLE0, idle1: ORANGE_NE_IDLE1, walk0: ORANGE_NE_WALK0 },
      'o',
      'O',
      'w'
    ),

    cornish_rex: makeBespokeQuadDiag(
      'cornish_rex',
      { idle0: CORNISH_SE_IDLE0, idle1: CORNISH_SE_IDLE1, walk0: CORNISH_SE_WALK0 },
      { idle0: CORNISH_NE_IDLE0, idle1: CORNISH_NE_IDLE1, walk0: CORNISH_NE_WALK0 },
      'b',
      'B',
      'w'
    ),

    hearth_fox: {
      down_diag: buildQuadDiagSet(
        {
          idle0: FOX_SE_IDLE0,
          idle1: FOX_SE_IDLE1,
          walk0: shiftRowsX(FOX_SE_IDLE1, 1),
          walk1: FOX_SE_IDLE0,
          walk2: shiftRowsX(FOX_SE_IDLE1, 1),
          walk3: FOX_SE_IDLE0
        },
        makeDiagFrontQuadLegs,
        'o',
        'O',
        'k',
        specs.hearth_fox.frames.sleep
      ),
      up_diag: buildQuadDiagSet(
        {
          idle0: FOX_NE_IDLE0,
          idle1: FOX_NE_IDLE1,
          walk0: shiftRowsX(FOX_NE_IDLE1, 1),
          walk1: FOX_NE_IDLE0,
          walk2: shiftRowsX(FOX_NE_IDLE1, 1),
          walk3: FOX_NE_IDLE0
        },
        makeDiagBackQuadLegs,
        'o',
        'O',
        'k',
        specs.hearth_fox.frames.sleep
      )
    },

    timber_beaver: {
      down_diag: buildQuadDiagSet(
        {
          idle0: BEAVER_SE_IDLE0,
          idle1: BEAVER_SE_IDLE1,
          walk0: shiftRowsX(BEAVER_SE_IDLE1, 1),
          walk1: BEAVER_SE_IDLE0,
          walk2: shiftRowsX(BEAVER_SE_IDLE1, 1),
          walk3: BEAVER_SE_IDLE0
        },
        makeDiagFrontQuadLegs,
        'b',
        'B',
        'd',
        specs.timber_beaver.frames.sleep
      ),
      up_diag: buildQuadDiagSet(
        {
          idle0: BEAVER_NE_IDLE0,
          idle1: BEAVER_NE_IDLE1,
          walk0: shiftRowsX(BEAVER_NE_IDLE1, 1),
          walk1: BEAVER_NE_IDLE0,
          walk2: shiftRowsX(BEAVER_NE_IDLE1, 1),
          walk3: BEAVER_NE_IDLE0
        },
        makeDiagBackQuadLegs,
        'b',
        'B',
        'd',
        specs.timber_beaver.frames.sleep
      )
    },

    silver_heron: makeProceduralDiag('silver_heron', makeHeronDiag),
    quarry_golem: makeProceduralDiag('quarry_golem', makeGolemDiag),
    dewdrop_frog: makeProceduralDiag('dewdrop_frog', makeFrogDiag),
    rune_owl: makeProceduralDiag('rune_owl', makeOwlDiag),
    mini_rift_fiend: makeProceduralDiag('mini_rift_fiend', makeRiftFiendDiag),
    slayer_imp: makeProceduralDiag('slayer_imp', makeSlayerImpDiag),
    forge_sprite: makeProceduralDiag('forge_sprite', makeForgeSpriteDiag)
  };
}
