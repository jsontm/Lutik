import type { PetId } from '@lutik/shared';
import { isConstrainedMobileDevice, lruSetCanvas, trimCanvasMap } from './canvasMemory';
import {
  facing8ToView5,
  resolveFacing8,
  type Facing8,
  type SpriteView5
} from './directionalFacing';
import { applyPixelOutline, bakeSprite, type Palette } from './pixelArt';
import { WEATHERED_STONE, WORLD_INK } from './worldPalette';
import { buildAllPetDiagonalFrames, type DiagonalPetFrames } from './petDiagonalSprites';
import { buildAllPetDirectionalFrames, type DirectionalPetFrames } from './petDirectionalSprites';

export type PetPose = 'idle0' | 'idle1' | 'walk0' | 'walk1' | 'walk2' | 'walk3' | 'sleep';
export type PetFacingDir =
  | 'down'
  | 'down_right'
  | 'right'
  | 'up_right'
  | 'up'
  | 'up_left'
  | 'left'
  | 'down_left';
export type PetSpriteView = SpriteView5;
export type PetLocomotionKind = 'quadruped' | 'biped' | 'hop' | 'bird_wade' | 'bird_fly' | 'float';

export const PET_POSES: readonly PetPose[] = ['idle0', 'idle1', 'walk0', 'walk1', 'walk2', 'walk3', 'sleep'];
export const PET_SPRITE_VIEWS: readonly PetSpriteView[] = ['side', 'down', 'up', 'down_diag', 'up_diag'];
export const PET_FACING_DIRS: readonly PetFacingDir[] = [
  'down',
  'down_right',
  'right',
  'up_right',
  'up',
  'up_left',
  'left',
  'down_left'
];

export interface PetAnimatedSpriteSpec {
  locomotion: PetLocomotionKind;
  palette: Palette;
  frames: Record<PetPose, string[]>;
}

/**
 * Helper to compose a clean 24×20 quadruped frame from upper body rows (0..13) + articulated leg/paw rows (14..18)
 * with grounded soles locked cleanly to row 18 (row 19 reserved for crisp 1px dark outline).
 */
function quadFrame(
  headBody: string[], // 14 rows (0..13), 24 chars each
  legs: string[] // 5 rows (14..18), 24 chars each
): string[] {
  return [...headBody, ...legs, '........................'];
}

/** Shifts a 24-char row horizontally by dx pixels (clamped/padded with '.'). */
function shiftRow(row: string, dx: number): string {
  if (dx === 0) return row;
  if (dx > 0) return '.'.repeat(dx) + row.slice(0, 24 - dx);
  return row.slice(-dx) + '.'.repeat(-dx);
}

/** Shifts a full 20-row frame vertically (dy < 0 moves up, dy > 0 moves down) keeping 24×20 bounds. */
function shiftFrameY(rows: string[], dy: number): string[] {
  const empty = '........................';
  if (dy === 0) return rows;
  if (dy < 0) {
    const n = -dy;
    return [...rows.slice(n), ...Array.from({ length: n }, () => empty)];
  }
  return [...Array.from({ length: dy }, () => empty), ...rows.slice(0, 20 - dy)];
}

/**
 * Generates crisp 4-leg articulated quadruped leg rows (rows 14..18) for a 24×20 side-profile animal facing RIGHT.
 * Back hip anchored around cols 7..9, front shoulder anchored around cols 13..15.
 *   l = main leg color, s = far/shaded leg color, p = paw/mitten color
 */
function makeQuadLegs(
  pose: 'idle' | 'walk0' | 'walk1' | 'walk2' | 'walk3',
  l: string,
  s: string,
  p: string
): string[] {
  const sub = (tpl: string) =>
    tpl.replace(/L/g, l).replace(/S/g, s).replace(/P/g, p);

  switch (pose) {
    case 'idle':
      return [
        sub('.......LL.S...S.LL......'),
        sub('.......LL.S...S.LL......'),
        sub('.......LL.S...S.LL......'),
        sub('.......LL.S...S.LL......'),
        sub('.......PP.P...P.PP......')
      ];
    case 'walk0':
      // Diagonal trot A: front-near reaches forward, back-near stretches back, far legs gather mid
      return [
        sub('......LL.SS..SS..LL.....'),
        sub('.....LL...S..S....LL....'),
        sub('....LL....S..S.....LL...'),
        sub('....LL....P..P.....LL...'),
        sub('....PP.............PP...')
      ];
    case 'walk1':
      // Passing stride A: legs cross under torso cleanly, paws grounded
      return [
        sub('.......S.LL..LL.S.......'),
        sub('.......S.LL..LL.S.......'),
        sub('........SLL..LLS........'),
        sub('........PLL..LLP........'),
        sub('.........PP..PP.........')
      ];
    case 'walk2':
      // Diagonal trot B: far legs extend forward/back, near legs gather mid
      return [
        sub('......SS.LL..LL..SS.....'),
        sub('.....SS...L..L....SS....'),
        sub('....SS....L..L.....SS...'),
        sub('....SS....P..P.....SS...'),
        sub('....PP.............PP...')
      ];
    case 'walk3':
      // Passing stride B: subtle push-off before next reach
      return [
        sub('.......LL.S..S.LL.......'),
        sub('.......LL.S..S.LL.......'),
        sub('.......LL.S..S.LL.......'),
        sub('.......PL.P..P.LP.......'),
        sub('.......PP......PP.......')
      ];
  }
}

// ==================== 1. VALEN PUP (Golden Retriever Puppy — 24×20 side profile) ====================
const VALEN_PUP_HEAD_IDLE0 = [
  '........................',
  '........................',
  '........................',
  '.............gGGgg......',
  '............Ggggggg.....',
  '...........GdgGggkgg....',
  '...gg......Gdgggggggn...',
  '..ggG......ddggggcccn...',
  '...gG.......dgggcccc....',
  '....gG....rrrrrrrr......',
  '.....GgGggggggrrgg......',
  '......Gggggggggggg......',
  '......Gggggggggccg......',
  '.......GGggggggGG.......'
];
const VALEN_PUP_HEAD_IDLE1 = [
  '........................',
  '........................',
  '........................',
  '.............gGGgg......',
  '....gg......Ggggggg.....',
  '...ggG.....GdgGggkgg....',
  '....gG.....Gdgggggggn...',
  '....gG.....ddggggcccn...',
  '....gG......dgggcccc....',
  '....gG....rrrrrrrr......',
  '.....GgGggggggrrgg......',
  '......Gggggggggggg......',
  '......Gggggggggccg......',
  '.......GGggggggGG.......'
];
// Happy trotting head with bouncing ear, wagging trailing tail, and joyful pink tongue!
const VALEN_PUP_HEAD_TROT_A = [
  '........................',
  '........................',
  '........................',
  '..............gGGgg.....',
  '.............Ggggggg....',
  '............GdgGggkgg...',
  '..ggg.......Gdgggggggn..',
  '.gggG.......ddggggcccn..',
  '..ggG........dgggcccp...',
  '....gG.....rrrrrrrrp....',
  '.....GgGgggggggrrg......',
  '......Gggggggggggg......',
  '......Gggggggggccg......',
  '.......GGggggggGG.......'
];
const VALEN_PUP_HEAD_TROT_B = [
  '........................',
  '........................',
  '..............gGGgg.....',
  '.............Ggggggg....',
  '............GdgGggkgg...',
  '...gg.......Gdgggggggn..',
  '..ggG.......ddggggcccn..',
  '...gG........dgggcccc...',
  '....gG.....rrrrrrrr.....',
  '.....GgGggggggrrgg......',
  '......Gggggggggggg......',
  '......Gggggggggccg......',
  '.......GGggggggGG.......',
  '.......GGggggggGG.......'
];
const VALEN_PUP_SLEEP = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........gGGGGggg........',
  '......GggggggggGGg......',
  '.....GggggggggggGdg.....',
  '....Ggggggggggrrgdgg....',
  '....Ggggggggrrrgkkggn...',
  '....gGGgggggggrgccccn...',
  '.....ggGGGGgggggcccc....',
  '......ddGGGGggddccdd....',
  '........................'
];

// ==================== 2. WHEATEN TERRIER (Fluffy Bearded Terrier — 24×20 side profile) ====================
const WHEATEN_HEAD_IDLE0 = [
  '........................',
  '........................',
  '.............ccwwc......',
  '............cwccwwc.....',
  '.....cc....ddwwwwkww....',
  '....cww....dhhwwwkwwc...',
  '.....ww....dhwwwwckc....',
  '.....wh.....hwwwcwwc....',
  '.....wh.....hhccccw.....',
  '.....wh...gggggggg......',
  '.....hwhwwwwwwhggw......',
  '......hwwwwwwwwwww......',
  '......hwwwwwwwwccw......',
  '.......sswwwwwwss.......'
];
const WHEATEN_HEAD_IDLE1 = [
  '........................',
  '........................',
  '.............ccwwc......',
  '......cc....cwccwwc.....',
  '.....cww...ddwwwwkww....',
  '.....wwh...dhhwwwkwwc...',
  '.....wh....dhwwwwckc....',
  '.....wh.....hwwwcwwc....',
  '.....wh.....hhccccw.....',
  '.....wh...gggggggg......',
  '.....hwhwwwwwwhggw......',
  '......hwwwwwwwwwww......',
  '......hwwwwwwwwccw......',
  '.......sswwwwwwss.......'
];
const WHEATEN_HEAD_TROT_A = [
  '........................',
  '........................',
  '..............ccwwc.....',
  '....cc.......cwccwwc....',
  '...cww......ddwwwwkww...',
  '....wwh.....dhhwwwkwwc..',
  '.....wh.....dhwwwwckc...',
  '.....wh......hwwwcwwc...',
  '.....wh......hhccccp....',
  '.....wh....gggggggg.....',
  '.....hwhwwwwwwhggw......',
  '......hwwwwwwwwwww......',
  '......hwwwwwwwwccw......',
  '.......sswwwwwwss.......'
];
const WHEATEN_HEAD_TROT_B = [
  '........................',
  '..............ccwwc.....',
  '.............cwccwwc....',
  '.....cc.....ddwwwwkww...',
  '....cww.....dhhwwwkwwc..',
  '.....wh.....dhwwwwckc...',
  '.....wh......hwwwcwwc...',
  '.....wh......hhccccw....',
  '.....wh....gggggggg.....',
  '.....hwhwwwwwwhggw......',
  '......hwwwwwwwwwww......',
  '......hwwwwwwwwccw......',
  '.......sswwwwwwss.......',
  '.......sswwwwwwss.......'
];
const WHEATEN_SLEEP = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........cwwwwwwc........',
  '......hwwwwwwwwwwh......',
  '.....hwwwwwwwwwwddh.....',
  '....hwwwwwwwwggdhwwc....',
  '....cwwwwwwwggghkkwwc...',
  '....chhwwwwwwwghcccc....',
  '.....sshhwwwwhhwcccc....',
  '......ssshhwwhssssss....',
  '........................'
];

// ==================== 3. BALINESE CAT (Graceful Seal-Point Cat — 24×20 side profile) ====================
const BALINESE_HEAD_IDLE0 = [
  '........................',
  '........................',
  '....dd..................',
  '...dbd........d...d.....',
  '...dbm.......dbd.dbd....',
  '....bm.......dbbbbdb....',
  '....bm......cbbeEbbdc...',
  '.....bm.....cbbddbbbc...',
  '.....bm......ccbbbbcc...',
  '.....bm.....cccccc......',
  '......mmccccccccmc......',
  '......mccccccccccm......',
  '......mccccccccccm......',
  '.......mmccccccmm.......'
];
const BALINESE_HEAD_IDLE1 = [
  '........................',
  '........................',
  '.....dd.................',
  '....dbd.......d...d.....',
  '....dbm......dbd.dbd....',
  '....bm.......dbbbbdb....',
  '....bm......cbbeEbbdc...',
  '.....bm.....cbbddbbbc...',
  '.....bm......ccbbbbcc...',
  '.....bm.....cccccc......',
  '......mmccccccccmc......',
  '......mccccccccccm......',
  '......mccccccccccm......',
  '.......mmccccccmm.......'
];
const BALINESE_HEAD_WALK_A = [
  '........................',
  '........................',
  '........................',
  '..dd...........d...d....',
  '.dbbm.........dbd.dbd...',
  '..bbm.........dbbbbdb...',
  '...bm........cbbeEbbdc..',
  '....bm.......cbbddbbbc..',
  '.....bm.......ccbbbbcc..',
  '.....bm......cccccc.....',
  '......mmccccccccmc......',
  '......mccccccccccm......',
  '......mccccccccccm......',
  '.......mmccccccmm.......'
];
const BALINESE_HEAD_WALK_B = [
  '........................',
  '........................',
  '...dd..........d...d....',
  '..dbm.........dbd.dbd...',
  '...bm.........dbbbbdb...',
  '....bm.......cbbeEbbdc..',
  '.....bm......cbbddbbbc..',
  '.....bm.......ccbbbbcc..',
  '.....bm......cccccc.....',
  '......mmccccccccmc......',
  '......mccccccccccm......',
  '......mccccccccccm......',
  '.......mmccccccmm.......',
  '.......mmccccccmm.......'
];
const BALINESE_SLEEP = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '.........cccccc.........',
  '.......mccccccccm.......',
  '......mccccccccccd......',
  '....ddmcccccccccbbb.....',
  '....dbmccccccccbdkbb....',
  '....dbmccccccccbbbbbc...',
  '.....bmmccccccmmbbbc....',
  '......ddmmmmmmddbbdd....',
  '........................'
];

// ==================== 4. ORANGE CAT (Ginger Marmalade Tabby — 24×20 side profile) ====================
const ORANGE_HEAD_IDLE0 = [
  '........................',
  '........................',
  '....so..................',
  '...soo........o...o.....',
  '...soO.......opo.opo....',
  '....oO.......oossooo....',
  '....oO......ooogkooo....',
  '.....oO.....ooowpwoo....',
  '.....oO......oowwwwo....',
  '.....oO.....oowwwo......',
  '......Oosooosoooww......',
  '......Oosooosoooww......',
  '......Ooooooooooww......',
  '.......OOooooooOO.......'
];
const ORANGE_HEAD_IDLE1 = [
  '........................',
  '........................',
  '.....so.................',
  '....soo.......o...o.....',
  '....soO......opo.opo....',
  '....oO.......oossooo....',
  '....oO......ooogkooo....',
  '.....oO.....ooowpwoo....',
  '.....oO......oowwwwo....',
  '.....oO.....oowwwo......',
  '......Oosooosoooww......',
  '......Oosooosoooww......',
  '......Ooooooooooww......',
  '.......OOooooooOO.......'
];
const ORANGE_HEAD_WALK_A = [
  '........................',
  '........................',
  '........................',
  '..so...........o...o....',
  '.sooO.........opo.opo...',
  '..soO.........oossooo...',
  '...oO........ooogkooo...',
  '....oO.......ooowpwoo...',
  '.....oO.......oowwwwo...',
  '.....oO......oowwwo.....',
  '......Oosooosoooww......',
  '......Oosooosoooww......',
  '......Ooooooooooww......',
  '.......OOooooooOO.......'
];
const ORANGE_HEAD_WALK_B = [
  '........................',
  '........................',
  '...so..........o...o....',
  '..soO.........opo.opo...',
  '...oO.........oossooo...',
  '....oO.......ooogkooo...',
  '.....oO......ooowpwoo...',
  '.....oO.......oowwwwo...',
  '.....oO......oowwwo.....',
  '......Oosooosoooww......',
  '......Oosooosoooww......',
  '......Ooooooooooww......',
  '.......OOooooooOO.......',
  '.......OOooooooOO.......'
];
const ORANGE_SLEEP = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '.........osooos.........',
  '.......OosooosooO.......',
  '......OosooosooooO......',
  '....soOooooooooooOo.....',
  '....soOooooooooookoo....',
  '....soOoooooooowppwo....',
  '.....Ooooooooooowwwo....',
  '......wwOOooooOOwwww....',
  '........................'
];

// ==================== 5. CORNISH REX (Tuxedo Bat-Eared Cat — 24×20 side profile) ====================
const CORNISH_HEAD_IDLE0 = [
  '........................',
  '.............BB..BB.....',
  '....B.......BaB..BaB....',
  '...Bb.......BpaBBapB....',
  '...Bb........bbhbhbb....',
  '....b........bbykbbb....',
  '....b.......bbwwBBwb....',
  '.....b.......bwwwwbb....',
  '.....b.......cwwwwc.....',
  '.....b......bwwwww......',
  '......Bbhbhbhbwwww......',
  '......Bbhbhbhbwwww......',
  '......Bbbbbbbbwwwc......',
  '.......BBbbbbbbBB.......'
];
const CORNISH_HEAD_IDLE1 = [
  '........................',
  '.............BB..BB.....',
  '.....B......BaB..BaB....',
  '....Bb......BpaBBapB....',
  '....Bb.......bbhbhbb....',
  '....b........bbykbbb....',
  '....b.......bbwwBBwb....',
  '.....b.......bwwwwbb....',
  '.....b.......cwwwwc.....',
  '.....b......bwwwww......',
  '......Bbhbhbhbwwww......',
  '......Bbhbhbhbwwww......',
  '......Bbbbbbbbwwwc......',
  '.......BBbbbbbbBB.......'
];
const CORNISH_HEAD_WALK_A = [
  '........................',
  '..............BB..BB....',
  '.............BaB..BaB...',
  '..BB.........BpaBBapB...',
  '.Bbb..........bbhbhbb...',
  '..bb..........bbykbbb...',
  '...b.........bbwwBBwb...',
  '....b.........bwwwwbb...',
  '.....b........cwwwwc....',
  '.....b.......bwwwww.....',
  '......Bbhbhbhbwwww......',
  '......Bbhbhbhbwwww......',
  '......Bbbbbbbbwwwc......',
  '.......BBbbbbbbBB.......'
];
const CORNISH_HEAD_WALK_B = [
  '........................',
  '..............BB..BB....',
  '...B.........BaB..BaB...',
  '..Bb.........BpaBBapB...',
  '...b..........bbhbhbb...',
  '....b.........bbykbbb...',
  '.....b.......bbwwBBwb...',
  '.....b........bwwwwbb...',
  '.....b........cwwwwc....',
  '......Bbhbhbhbwwww......',
  '......Bbhbhbhbwwww......',
  '......Bbbbbbbbwwwc......',
  '.......BBbbbbbbBB.......',
  '.......BBbbbbbbBB.......'
];
const CORNISH_SLEEP = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '.........bhbbhb.........',
  '.......BbhbbbbhbB.......',
  '......BbhbbbbbbbBa......',
  '....BBbhbbbbbbbBBbB.....',
  '....Bbbhbbbbbbbkbbb.....',
  '....bbhbbbbbbbwwwwbb....',
  '.....Bbbbbbbbbwwwwc.....',
  '......wwBBbbbbBBwwww....',
  '........................'
];

// ==================== 6. EMBER HEARTH FOX (Fluffy Flame-Tail Fox — 24×20 side profile) ====================
const FOX_HEAD_IDLE0 = [
  '........................',
  '........................',
  '.............ko..ko.....',
  '............oOw..owO....',
  '............oooooooo....',
  '..yy........oookoooo....',
  '.yyyo......ooowwkwwkk...',
  '.yooO.......ooowwwwk....',
  '..oOO........oowwwo.....',
  '...oOO......oowwwo......',
  '....OOoooooooowwwo......',
  '.....Ooooooooowwwo......',
  '......Oooooooowww.......',
  '.......OOooooooOO.......'
];
const FOX_HEAD_IDLE1 = [
  '........................',
  '........................',
  '.............ko..ko.....',
  '...yy.......oOw..owO....',
  '..yyyo......oooooooo....',
  '..yooO......oookoooo....',
  '...oOO.....ooowwkwwkk...',
  '...oOO......ooowwwwk....',
  '....OO.......oowwwo.....',
  '....OO......oowwwo......',
  '.....Ooooooooowwwo......',
  '.....Ooooooooowwwo......',
  '......Oooooooowww.......',
  '.......OOooooooOO.......'
];
const FOX_HEAD_WALK_A = [
  '........................',
  '........................',
  '..............ko..ko....',
  '.............oOw..owO...',
  '.............oooooooo...',
  '.yyy.........oookoooo...',
  'yyooO.......ooowwkwwkk..',
  '.yooO........ooowwwwk...',
  '..oOO.........oowwwo....',
  '...oOO.......oowwwo.....',
  '....OOoooooooowwwo......',
  '.....Ooooooooowwwo......',
  '......Oooooooowww.......',
  '.......OOooooooOO.......'
];
const FOX_HEAD_WALK_B = [
  '........................',
  '..............ko..ko....',
  '.............oOw..owO...',
  '..yy.........oooooooo...',
  '.yyyo........oookoooo...',
  '.yooO.......ooowwkwwkk..',
  '..oOO........ooowwwwk...',
  '...OO.........oowwwo....',
  '....OO.......oowwwo.....',
  '.....Ooooooooowwwo......',
  '.....Ooooooooowwwo......',
  '......Oooooooowww.......',
  '.......OOooooooOO.......',
  '.......OOooooooOO.......'
];
const FOX_SLEEP = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........oooooooo........',
  '......OooooooooooO......',
  '....yyOoooooooooook.....',
  '...yyoOooooooooooowO....',
  '...yooOoooooooookoook...',
  '...yoOOooooooowwwwwkk...',
  '....yOOooooooowwwww.....',
  '.....kkOOooooOOwwkk.....',
  '........................'
];

// ==================== 7. TIMBER BEAVER (Sturdy River Beaver — 24×20 side profile) ====================
const BEAVER_HEAD_IDLE0 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '.............BB..BB.....',
  '............BbbbbbbB....',
  '...........BbbbkbbbbB...',
  '...........Bbbbbbttdd...',
  '...........Bbbbbbttww...',
  '......Bbbbbbbbbbbttww...',
  '..dd.Bbbbbbbbbttttbb....',
  '.dBdBbbbbbbbbbttttbb....',
  '.ddBBbbbbbbbbbbtttbb....',
  '..dd.BBbbbbbbbbbbBB.....'
];
const BEAVER_HEAD_IDLE1 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '.............BB..BB.....',
  '............BbbbbbbB....',
  '...........BbbbkbbbbB...',
  '...........Bbbbbbttdd...',
  '...........Bbbbbbttww...',
  '......Bbbbbbbbbbbttww...',
  '.dd..Bbbbbbbbbttttbb....',
  'dBdBBbbbbbbbbbttttbb....',
  '.ddBBbbbbbbbbbbtttbb....',
  '.....BBbbbbbbbbbbBB.....'
];
const BEAVER_HEAD_WALK_A = [
  '........................',
  '........................',
  '........................',
  '........................',
  '..............BB..BB....',
  '.............BbbbbbbB...',
  '............BbbbkbbbbB..',
  '............Bbbbbbttdd..',
  '............Bbbbbbttww..',
  '......Bbbbbbbbbbbbttww..',
  '.ddd.Bbbbbbbbbttttbb....',
  'dBddBbbbbbbbbbttttbb....',
  '.dddBbbbbbbbbbbtttbb....',
  '.....BBbbbbbbbbbbBB.....'
];
const BEAVER_HEAD_WALK_B = [
  '........................',
  '........................',
  '........................',
  '..............BB..BB....',
  '.............BbbbbbbB...',
  '............BbbbkbbbbB..',
  '............Bbbbbbttdd..',
  '............Bbbbbbttww..',
  '......Bbbbbbbbbbbbttww..',
  '..dd.Bbbbbbbbbttttbb....',
  '.dBdBbbbbbbbbbttttbb....',
  '.ddBBbbbbbbbbbbtttbb....',
  '.....BBbbbbbbbbbbBB.....',
  '.....BBbbbbbbbbbbBB.....'
];
const BEAVER_SLEEP = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........BbbbbbbB........',
  '......BbbbbbbbbbbB......',
  '.....BbbbbbbbbbbbbB.....',
  '..ddBbbbbbbbbbbbbbbB....',
  '.dBdBbbbbbbbbbbbkbbB....',
  '.ddBBbbbbbbbbtttbbdd....',
  '..ddBBbbbbbbbtttttww....',
  '.....ddBBBBbbbbBBdd.....',
  '........................'
];

// ==================== 8. QUARRY GOLEM (Bipedal Ironpeak Rune Golem — 24×20 side profile) ====================
const GOLEM_IDLE0 = [
  '........................',
  '........................',
  '.........sssss..........',
  '........sSSSSSs.........',
  '.......sSSSoyySs........',
  '.......sSSSoooSs........',
  '......ssSSSSSSSss.......',
  '.....sSSsSSooSSsSs......',
  '.....sSSsSSyySSsSs......',
  '.....sSSsSSSSSSsSs......',
  '.....sSSdSSSSSSdSs......',
  '.....dSSdSSSSSSdSd......',
  '......dd.sSSSSs.dd......',
  '.........sSSSSs.........',
  '.........dSS.Sd.........',
  '.........dSS.Sd.........',
  '.........dSS.Sd.........',
  '.........dSS.Sd.........',
  '.........ddd.dd.........',
  '........................'
];
const GOLEM_IDLE1 = [
  '........................',
  '........................',
  '........................',
  '.........sssss..........',
  '........sSSSSSs.........',
  '.......sSSSyyoSs........',
  '.......sSSSoooSs........',
  '......ssSSSSSSSss.......',
  '.....sSSsSSyySSsSs......',
  '.....sSSsSSooSSsSs......',
  '.....sSSsSSSSSSsSs......',
  '.....sSSdSSSSSSdSs......',
  '.....dSSdSSSSSSdSd......',
  '......dd.sSSSSs.dd......',
  '.........sSSSSs.........',
  '.........dSS.Sd.........',
  '.........dSS.Sd.........',
  '.........dSS.Sd.........',
  '.........ddd.dd.........',
  '........................'
];
const GOLEM_WALK0 = [
  '........................',
  '........................',
  '..........sssss.........',
  '.........sSSSSSs........',
  '........sSSSoyySs.......',
  '........sSSSoooSs.......',
  '.......ssSSSSSSSss......',
  '......sSSsSSooSSsSs.....',
  '.....sSS.sSSyySS..sSs...',
  '....sSS..sSSSSSS...sSs..',
  '....dSd..dSSSSSS...dSd..',
  '.........sSSSSs.........',
  '........sSSSSSs.........',
  '.......dSS...SSd........',
  '......dSS.....SSd.......',
  '......dSS......SSd......',
  '.....dSS.......SSd......',
  '.....ddd........ddd.....',
  '.....ddd........ddd.....',
  '........................'
];
const GOLEM_WALK1 = [
  '........................',
  '..........sssss.........',
  '.........sSSSSSs........',
  '........sSSSoyySs.......',
  '........sSSSoooSs.......',
  '.......ssSSSSSSSss......',
  '......sSSsSSooSSsSs.....',
  '......sSSsSSyySSsSs.....',
  '......sSSsSSSSSSsSs.....',
  '......dSSdSSSSSSdSd.....',
  '.......dd.sSSSSs.dd.....',
  '..........sSSSSs........',
  '.........sSSSSSs........',
  '.........dSS.SSd........',
  '.........dSS.SSd........',
  '.........dSS.SSd........',
  '.........dSS.SSd........',
  '.........ddd.ddd........',
  '.........ddd.ddd........',
  '........................'
];
const GOLEM_WALK2 = [
  '........................',
  '........................',
  '..........sssss.........',
  '.........sSSSSSs........',
  '........sSSSoyySs.......',
  '........sSSSoooSs.......',
  '.......ssSSSSSSSss......',
  '......sSSsSSooSSsSs.....',
  '.......sSsSSyySSsSS.....',
  '........dsSSSSSSsSS.....',
  '.........dSSSSSSdSd.....',
  '.........sSSSSs.........',
  '........sSSSSSs.........',
  '.......dSS...SSd........',
  '......dSS.....SSd.......',
  '......dSS......SSd......',
  '.....dSS.......SSd......',
  '.....ddd........ddd.....',
  '.....ddd........ddd.....',
  '........................'
];
const GOLEM_SLEEP = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '.........sssss..........',
  '.......ssSSSSSss........',
  '......sSSSSSSSSSs.......',
  '.....sSSsSSooSSsSs......',
  '....sSSSdSSSSSSdSSs.....',
  '....sSSSdSSooSSdSSs.....',
  '....dSSSdSSSSSSdSSd.....',
  '.....ddddddddddddd......',
  '........................'
];

// ==================== 9. DEWDROP ALCHEMY FROG (4-Frame True Frog Hop Cycle — 24×20 side profile) ====================
const FROG_IDLE0 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '.............gG.........',
  '............ggG.........',
  '...........yg.yg........',
  '..........ykGgyk........',
  '.........gggggggg.......',
  '........gggpgggggg......',
  '.......Gggggggggccg.....',
  '......GGgggggggcccc.....',
  '.....GGggggggggcccc.....',
  '.....dGGggggggGGcc......',
  '.....ddGG....GG..dd.....',
  '....dddd....ddd..ddd....',
  '........................'
];
// Ribbit throat-sac puff!
const FROG_IDLE1 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '.............gG.........',
  '............ggG.........',
  '...........yg.yg........',
  '..........ykGgyk........',
  '.........gggggggg.......',
  '........gggpgggggg......',
  '.......Gggggggggccg.....',
  '......GGgggggggccccc....',
  '.....GGggggggggcccccc...',
  '.....dGGggggggGGcccc....',
  '.....ddGG....GG..dd.....',
  '....dddd....ddd..ddd....',
  '........................'
];
// Hop 0: Coiled crouch preparing to spring
const FROG_HOP0 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '.............gG.........',
  '............ggG.........',
  '...........yg.yg........',
  '..........ykGgyk........',
  '........ggggggggg.......',
  '.......Gggpggggggg......',
  '......GGgggggggcccc.....',
  '.....dGGgggggggcccc.....',
  '....dddGGggggGGdd.......',
  '...ddddddd..ddddddd.....',
  '........................'
];
// Hop 1: Explosive diagonal launch — hind legs stretched far back!
const FROG_HOP1 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '...............gG.......',
  '..............ggG.......',
  '.............yg.yg......',
  '............ykGgyk......',
  '...........gggggggg.....',
  '..........gggpgggggg....',
  '.........Gggggggggccg...',
  '........GGgggggggcccc...',
  '......GGggggggGG...gg...',
  '.....GGgg..........dd...',
  '....dGG.................',
  '...dd...................',
  '..dd....................',
  '........................',
  '........................'
];
// Hop 2: Mid-air frog arch!
const FROG_HOP2 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '..............gG........',
  '.............ggG........',
  '............yg.yg.......',
  '...........ykGgyk.......',
  '..........gggggggg......',
  '.........gggpgggggg.....',
  '........Gggggggggccg....',
  '.......GGgggggggcccc....',
  '......GGggggggGG..gg....',
  '....dGGg...........dd...',
  '...dd...................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................'
];
// Hop 3: Touching down forward-reaching landing
const FROG_HOP3 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '.............gG.........',
  '............ggG.........',
  '...........yg.yg........',
  '..........ykGgyk........',
  '.........gggggggg.......',
  '........gggpgggggg......',
  '.......Gggggggggccg.....',
  '......GGgggggggcccc.....',
  '.....dGGggggggGG.gg.....',
  '....ddG..........dd.....',
  '...ddd...........ddd....',
  '........................'
];
const FROG_SLEEP = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '............gG..........',
  '...........ggG..........',
  '.........ggggggg........',
  '.......Gggkggkggg.......',
  '......GGggpgggpggG......',
  '.....GGgggggccggggG.....',
  '.....dGGgggccccggGd.....',
  '.....ddddGGGGGGdddd.....',
  '........................'
];

// ==================== 10. SILVER HERON (Graceful Wading & Wing-Fluttering Heron — 24×20 side profile) ====================
const HERON_IDLE0 = [
  '........................',
  '...........bB...........',
  '..........bbwww.........',
  '...........wwwkwyyy.....',
  '............wwwwyyyy....',
  '............www.........',
  '............ww..........',
  '...........www..........',
  '........wwwwssw.........',
  '......wwbbssssww........',
  '.....wBbbbssssbww.......',
  '....wBbbbbssssbbw.......',
  '.....wwwwsssswww........',
  '.......ssssssss.........',
  '.........oo.o...........',
  '.........o..o...........',
  '.........o..o...........',
  '.........o..o...........',
  '........oo..oo..........',
  '........................'
];
const HERON_IDLE1 = [
  '........................',
  '..........bB............',
  '.........bbwww..........',
  '..........wwwkwyyy......',
  '...........wwwwyyyy.....',
  '...........www..........',
  '...........ww...........',
  '..........www...........',
  '........wwwwssw.........',
  '......wwbbssssww........',
  '.....wBbbbssssbww.......',
  '....wBbbbbssssbbw.......',
  '.....wwwwsssswww........',
  '.......ssssssss.........',
  '.........oo.o...........',
  '.........o..o...........',
  '.........o..o...........',
  '.........o..o...........',
  '........oo..oo..........',
  '........................'
];
const HERON_WALK0 = [
  '........................',
  '............bB..........',
  '...........bbwww........',
  '............wwwkwyyy....',
  '.............wwwwyyyy...',
  '.............www........',
  '.............ww.........',
  '.......bb...www.........',
  '......wBbbwwwssw........',
  '.....wBbbbssssww........',
  '....wBbbbbssssbww.......',
  '.....wwwwsssssbbw.......',
  '.......wwwwssssw........',
  '........sssssss.........',
  '........o....o..........',
  '.......o......o.........',
  '......o.......o.........',
  '......o........o........',
  '.....oo........oo.......',
  '........................'
];
const HERON_WALK1 = [
  '........................',
  '...........bB...........',
  '..........bbwww.........',
  '...........wwwkwyyy.....',
  '............wwwwyyyy....',
  '............www.........',
  '............ww..........',
  '...........www..........',
  '........wwwwssw.........',
  '......wwbbssssww........',
  '.....wBbbbssssbww.......',
  '....wBbbbbssssbbw.......',
  '.....wwwwsssswww........',
  '.......ssssssss.........',
  '.........o..o...........',
  '.........o.o............',
  '..........oo............',
  '.........o..o...........',
  '........oo..oo..........',
  '........................'
];
const HERON_WALK2 = [
  '........................',
  '............bB..........',
  '...........bbwww........',
  '............wwwkwyyy....',
  '.............wwwwyyyy...',
  '.............www........',
  '......bb.....ww.........',
  '.....wBbb...www.........',
  '....wBbbbbwwwssw........',
  '.....wwbbbssssww........',
  '......wwwwssssbww.......',
  '.......wwwwsssbbw.......',
  '........sssssssw........',
  '.........ssssss.........',
  '........o...o...........',
  '.........o...o..........',
  '........o.....o.........',
  '.......o......o.........',
  '......oo......oo........',
  '........................'
];
const HERON_SLEEP = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '..........bB............',
  '........wwbbww..........',
  '......wwbbssssww........',
  '.....wBbbbsswkwyy.......',
  '....wBbbbbsswwwyy.......',
  '.....wwwwsssswww........',
  '.......ssssssss.........',
  '..........oo............',
  '..........oo............',
  '..........oo............',
  '.........ooo............',
  '........................'
];

// ==================== 11. ASTRAL RUNE OWL (4-Frame Sweeping Wing-Flap Flight + Grounded Perch — 24×20) ====================
const OWL_IDLE0 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........PP....PP........',
  '.......PppPPPPppP.......',
  '.......pppppppppp.......',
  '.......ppckppkcpp.......',
  '.......ppppyypppp.......',
  '......PPppwwwwppPP......',
  '......PpPwwccwwPpP......',
  '......PpPwwwwwwPpP......',
  '......PPppwwwwppPP......',
  '.......PppppppppP.......',
  '........dPppppPd........',
  '.........ddPPdd.........',
  '.........yy..yy.........',
  '........yyy..yyy........',
  '........................'
];
const OWL_IDLE1 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........PP....PP........',
  '.......PppPPPPppP.......',
  '.......pppppppppp.......',
  '.......ppccppccpp.......',
  '.......ppppyypppp.......',
  '......PPppwwwwppPP......',
  '......PpPwwccwwPpP......',
  '......PpPwwwwwwPpP......',
  '......PPppwwwwppPP......',
  '.......PppppppppP.......',
  '........dPppppPd........',
  '.........ddPPdd.........',
  '.........yy..yy.........',
  '........yyy..yyy........',
  '........................'
];
// Flight 0: Wings swept high upstroke
const OWL_FLY0 = [
  '........................',
  '...PP..............PP...',
  '..PppP............PppP..',
  '..PpppP...PP..PP..PpppP.',
  '...PpppP.PppPPppPPpppP..',
  '....PpppPpppppppppppP...',
  '.....PppppckppkcpppP....',
  '......PpppppyyppppP.....',
  '.......PppwwwwppP.......',
  '........PwwccwwP........',
  '........PwwwwwwP........',
  '.........PppppP.........',
  '..........dPPd..........',
  '.........yy..yy.........',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................'
];
// Flight 1: Wings spread level soaring
const OWL_FLY1 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '.........PP..PP.........',
  '........PppPPppP........',
  '..PPPP..pppppppp..PPPP..',
  '.PppppPPpckppkcpPPppppP.',
  '.PppppppPPpyypPPppppppP.',
  '..dPPppppPwwwwPppppPPd..',
  '.....ddPPwwccwwPPdd.....',
  '........PwwwwwwP........',
  '.........PppppP.........',
  '..........dPPd..........',
  '.........yy..yy.........',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................'
];
// Flight 2: Wings swept deep downstroke
const OWL_FLY2 = [
  '........................',
  '........................',
  '........................',
  '.........PP..PP.........',
  '........PppPPppP........',
  '........pppppppp........',
  '.......ppckppkcpp.......',
  '......PPpppyypppPP......',
  '.....PpppPwwwwPpppP.....',
  '....PppppwwccwwppppP....',
  '...PpppP.wwwwww.PpppP...',
  '..PpppP...PppP...PpppP..',
  '..dPPd....dPPd....dPPd..',
  '..........yy.yy.........',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................'
];
// Flight 3: Gliding recovery
const OWL_FLY3 = [
  '........................',
  '........................',
  '........................',
  '.........PP..PP.........',
  '........PppPPppP........',
  '....PP..pppppppp..PP....',
  '...PppPPpckppkcpPPppP...',
  '..PpppppPPpyypPPpppppP..',
  '...dPPpppPwwwwPpppPPd...',
  '......dPPwwccwwPPd......',
  '........PwwwwwwP........',
  '.........PppppP.........',
  '..........dPPd..........',
  '.........yy..yy.........',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................'
];
const OWL_SLEEP = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........PP....PP........',
  '.......PppPPPPppP.......',
  '.......pppppppppp.......',
  '.......ppddppddpp.......',
  '.......ppppyypppp.......',
  '......PPppwwwwppPP......',
  '......PpPwwwwwwPpP......',
  '......PPppwwwwppPP......',
  '.......PppppppppP.......',
  '........dPppppPd........',
  '........yyy..yyy........',
  '........................'
];

// ==================== 12. MINI RIFT FIEND (Floating Astral Familiar — 24×20) ====================
const RIFT_FRAME_A = [
  '........................',
  '........yyyyyyyy........',
  '.......y........y.......',
  '........................',
  '........PP....PP........',
  '.......PppPPPPppP.......',
  '.......pppppppppp.......',
  '......PppccppccppP......',
  '......PppcwppcwppP......',
  '.......PppppppppP.......',
  '...PP..PPpddddpPP..PP...',
  '..PppPPppppppppppPPppP..',
  '..PpppPPppppppppPPpppP..',
  '...dPP..PppppppP..PPd...',
  '.........PppppP.........',
  '..........PppP..........',
  '.........p....p.........',
  '........................',
  '........................',
  '........................'
];
const RIFT_FRAME_B = [
  '........................',
  '.......y.yyyyyy.y.......',
  '........................',
  '........PP....PP........',
  '.......PppPPPPppP.......',
  '.......pppppppppp.......',
  '......PppccppccppP......',
  '......PppcwppcwppP......',
  '.......PppppppppP.......',
  '..PP...PPpddddpPP...PP..',
  '.PppP..PppppppppP..PppP.',
  '..PppPPppppppppppPPppP..',
  '...dPP..PppppppP..PPd...',
  '.........PppppP.........',
  '........p..PP..p........',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................'
];
const RIFT_FRAME_C = [
  '........................',
  '........yyyyyyyy........',
  '........................',
  '........................',
  '........PP....PP........',
  '.......PppPPPPppP.......',
  '.......pppppppppp.......',
  '......PppccppccppP......',
  '......PppcwppcwppP......',
  '.......PppppppppP.......',
  '......PPPpddddpPPP......',
  '....PPppppppppppppPP....',
  '...PppPPppppppppPPppP...',
  '..PppP..PppppppP..PppP..',
  '...dd....PppppP....dd...',
  '..........PppP..........',
  '........p......p........',
  '........................',
  '........................',
  '........................'
];

// ==================== 13. CRIMSON SLAYER IMP (Flapping Bat-Winged Imp — 24×20) ====================
const IMP_FRAME_A = [
  '........................',
  '.......w........w.......',
  '.......ww......ww.......',
  '........dRRRRRRd........',
  '.......dRrrrrrrRd.......',
  '..RR...drrkrrkrrd...RR..',
  '.RrrR..drryrryrrd..RrrR.',
  '.RrrrR..dRrrrrRd..RrrrR.',
  '..RrrrRRdRddddRdRRrrrR..',
  '...dRRRdRrrrrrrRdRRRd...',
  '.......dRrrrrrrRd.......',
  '....d...dRrrrrRd........',
  '...dR....dRrrRd.........',
  '....dd..dd....dd........',
  '........kk....kk........',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................'
];
const IMP_FRAME_B = [
  '........................',
  '.......w........w.......',
  '.......ww......ww.......',
  '........dRRRRRRd........',
  '.......dRrrrrrrRd.......',
  '.......drrkrrkrrd.......',
  '.......drryrryrrd.......',
  '........dRrrrrRd........',
  '..RRRRRdRddddddRdRRRRR..',
  '.RrrrrrdRrrrrrrRdrrrrrR.',
  '..dRRRd.dRrrrrRd.dRRRd..',
  '.....d..dRrrrrRd........',
  '....dR...dRrrRd.........',
  '.....d..dd....dd........',
  '........kk....kk........',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................'
];
const IMP_FRAME_C = [
  '........................',
  '.......w........w.......',
  '.......ww......ww.......',
  '........dRRRRRRd........',
  '.......dRrrrrrrRd.......',
  '.......drrkrrkrrd.......',
  '.......drryrryrrd.......',
  '........dRrrrrRd........',
  '......RRdRddddRdRR......',
  '....RRrrdRrrrrRdrrRR....',
  '...RrrrRdRrrrrRdRrrrR...',
  '..RrrR..dRrrrrRd..RrrR..',
  '..dRd....dRrrRd....dRd..',
  '....dR..dd....dd........',
  '........kk....kk........',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................'
];

// ==================== 14. EMBER FORGE SPRITE (Dancing Molten Flame Spirit — 24×20) ====================
const SPRITE_FRAME_A = [
  '........................',
  '...........y............',
  '..........oyo...........',
  '.........ooyoo..........',
  '........royyyor.........',
  '.......rrokykorr........',
  '......drooyyyoord.......',
  '......drrooooorrd.......',
  '.......drroooord........',
  '.......ddrrrrrdd........',
  '........ddddddd.........',
  '......o....d....o.......',
  '..........o.y...........',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................'
];
const SPRITE_FRAME_B = [
  '........................',
  '............y...........',
  '...........oyo..........',
  '.........ooyoo..........',
  '........royyyor.........',
  '.......rrokykorr........',
  '......drooyyyoord.......',
  '......drrooooorrd.......',
  '.......drroooord........',
  '.......ddrrrrrdd........',
  '........ddddddd.........',
  '.......y...o...o........',
  '.........o...y..........',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................'
];
const SPRITE_FRAME_C = [
  '........................',
  '..........y.............',
  '.........oyo............',
  '.........ooyoo..........',
  '........royyyor.........',
  '.......rrokykorr........',
  '......drooyyyoord.......',
  '......drrooooorrd.......',
  '.......drroooord........',
  '.......ddrrrrrdd........',
  '........ddddddd.........',
  '......y....d....y.......',
  '...........o............',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................'
];

export const PET_SPRITE_SPECS: Record<PetId, PetAnimatedSpriteSpec> = {
  // 1. Valen Pup — Golden Retriever Puppy (4-leg articulated trot, tail-wag idle, curled sleep)
  valen_pup: {
    locomotion: 'quadruped',
    palette: {
      g: '#f5be5b',
      G: '#d48d30',
      d: '#8c5519',
      c: '#fff2cc',
      r: '#d9483b',
      p: '#f27988',
      k: WORLD_INK.primary,
      n: '#2b1d14'
    },
    frames: {
      idle0: quadFrame(VALEN_PUP_HEAD_IDLE0, makeQuadLegs('idle', 'g', 'G', 'c')),
      idle1: quadFrame(VALEN_PUP_HEAD_IDLE1, makeQuadLegs('idle', 'g', 'G', 'c')),
      walk0: quadFrame(VALEN_PUP_HEAD_TROT_A, makeQuadLegs('walk0', 'g', 'G', 'c')),
      walk1: quadFrame(VALEN_PUP_HEAD_TROT_B, makeQuadLegs('walk1', 'g', 'G', 'c')),
      walk2: quadFrame(VALEN_PUP_HEAD_TROT_A, makeQuadLegs('walk2', 'g', 'G', 'c')),
      walk3: quadFrame(VALEN_PUP_HEAD_TROT_B, makeQuadLegs('walk3', 'g', 'G', 'c')),
      sleep: VALEN_PUP_SLEEP
    }
  },

  // 1b. Wheaten Terrier — Fluffy honey-cream Soft Coated Wheaten Terrier
  wheaten_terrier: {
    locomotion: 'quadruped',
    palette: {
      c: '#fff7e2',
      w: '#f0d8a5',
      h: '#d8b474',
      s: '#b0884a',
      d: '#86622e',
      k: WORLD_INK.primary,
      g: '#38a154',
      p: '#f27988'
    },
    frames: {
      idle0: quadFrame(WHEATEN_HEAD_IDLE0, makeQuadLegs('idle', 'w', 'h', 'c')),
      idle1: quadFrame(WHEATEN_HEAD_IDLE1, makeQuadLegs('idle', 'w', 'h', 'c')),
      walk0: quadFrame(WHEATEN_HEAD_TROT_A, makeQuadLegs('walk0', 'w', 'h', 'c')),
      walk1: quadFrame(WHEATEN_HEAD_TROT_B, makeQuadLegs('walk1', 'w', 'h', 'c')),
      walk2: quadFrame(WHEATEN_HEAD_TROT_A, makeQuadLegs('walk2', 'w', 'h', 'c')),
      walk3: quadFrame(WHEATEN_HEAD_TROT_B, makeQuadLegs('walk3', 'w', 'h', 'c')),
      sleep: WHEATEN_SLEEP
    }
  },

  // 1c. Balinese Cat — Graceful seal-point longhair with chocolate stockings & plumed tail
  balinese_cat: {
    locomotion: 'quadruped',
    palette: {
      c: '#fdf6e7',
      m: '#e5d4b8',
      b: '#73503b',
      d: '#493022',
      e: '#4bb8e8',
      E: '#1e4e8c',
      k: WORLD_INK.primary
    },
    frames: {
      idle0: quadFrame(BALINESE_HEAD_IDLE0, makeQuadLegs('idle', 'c', 'm', 'd')),
      idle1: quadFrame(BALINESE_HEAD_IDLE1, makeQuadLegs('idle', 'c', 'm', 'd')),
      walk0: quadFrame(BALINESE_HEAD_WALK_A, makeQuadLegs('walk0', 'c', 'm', 'd')),
      walk1: quadFrame(BALINESE_HEAD_WALK_B, makeQuadLegs('walk1', 'c', 'm', 'd')),
      walk2: quadFrame(BALINESE_HEAD_WALK_A, makeQuadLegs('walk2', 'c', 'm', 'd')),
      walk3: quadFrame(BALINESE_HEAD_WALK_B, makeQuadLegs('walk3', 'c', 'm', 'd')),
      sleep: BALINESE_SLEEP
    }
  },

  // 1d. Orange Cat — Cheerful ginger marmalade tabby with white mittens
  orange_cat: {
    locomotion: 'quadruped',
    palette: {
      o: '#f59233',
      O: '#cf6818',
      s: '#a6470c',
      w: '#fff3dc',
      p: '#f4a3a8',
      g: '#7ec437',
      k: WORLD_INK.primary
    },
    frames: {
      idle0: quadFrame(ORANGE_HEAD_IDLE0, makeQuadLegs('idle', 'o', 'O', 'w')),
      idle1: quadFrame(ORANGE_HEAD_IDLE1, makeQuadLegs('idle', 'o', 'O', 'w')),
      walk0: quadFrame(ORANGE_HEAD_WALK_A, makeQuadLegs('walk0', 'o', 'O', 'w')),
      walk1: quadFrame(ORANGE_HEAD_WALK_B, makeQuadLegs('walk1', 'o', 'O', 'w')),
      walk2: quadFrame(ORANGE_HEAD_WALK_A, makeQuadLegs('walk2', 'o', 'O', 'w')),
      walk3: quadFrame(ORANGE_HEAD_WALK_B, makeQuadLegs('walk3', 'o', 'O', 'w')),
      sleep: ORANGE_SLEEP
    }
  },

  // 1e. Cornish Rex — Tuxedo bat-eared cat with nimble stride
  cornish_rex: {
    locomotion: 'quadruped',
    palette: {
      B: '#211b19',
      b: '#362e2c',
      h: '#574d4a',
      a: '#b68d58',
      p: '#8c663c',
      y: '#c8da52',
      k: WORLD_INK.primary,
      w: '#faf7f2',
      c: '#dfd9cf'
    },
    frames: {
      idle0: quadFrame(CORNISH_HEAD_IDLE0, makeQuadLegs('idle', 'b', 'B', 'w')),
      idle1: quadFrame(CORNISH_HEAD_IDLE1, makeQuadLegs('idle', 'b', 'B', 'w')),
      walk0: quadFrame(CORNISH_HEAD_WALK_A, makeQuadLegs('walk0', 'b', 'B', 'w')),
      walk1: quadFrame(CORNISH_HEAD_WALK_B, makeQuadLegs('walk1', 'b', 'B', 'w')),
      walk2: quadFrame(CORNISH_HEAD_WALK_A, makeQuadLegs('walk2', 'b', 'B', 'w')),
      walk3: quadFrame(CORNISH_HEAD_WALK_B, makeQuadLegs('walk3', 'b', 'B', 'w')),
      sleep: CORNISH_SLEEP
    }
  },

  // 2. Silver Heron — Graceful lakeside wading heron with wing-flutter catch-up stride
  silver_heron: {
    locomotion: 'bird_wade',
    palette: {
      w: '#f4f2ec',
      s: '#cbd1d6',
      b: '#4ab0de',
      B: '#1e78a8',
      y: '#f2c744',
      o: '#d96226',
      k: WORLD_INK.primary
    },
    frames: {
      idle0: HERON_IDLE0,
      idle1: HERON_IDLE1,
      walk0: HERON_WALK0,
      walk1: HERON_WALK1,
      walk2: HERON_WALK2,
      walk3: HERON_WALK1,
      sleep: HERON_SLEEP
    }
  },

  // 3. Timber Beaver — Sturdy river beaver with buck teeth & flat paddle tail
  timber_beaver: {
    locomotion: 'quadruped',
    palette: {
      b: '#9a5b2c',
      B: '#6e3c19',
      d: '#47250e',
      t: '#d6a465',
      w: '#faf4e6',
      k: WORLD_INK.primary,
      g: '#58b868'
    },
    frames: {
      idle0: quadFrame(BEAVER_HEAD_IDLE0, makeQuadLegs('idle', 'b', 'B', 'd')),
      idle1: quadFrame(BEAVER_HEAD_IDLE1, makeQuadLegs('idle', 'b', 'B', 'd')),
      walk0: quadFrame(BEAVER_HEAD_WALK_A, makeQuadLegs('walk0', 'b', 'B', 'd')),
      walk1: quadFrame(BEAVER_HEAD_WALK_B, makeQuadLegs('walk1', 'b', 'B', 'd')),
      walk2: quadFrame(BEAVER_HEAD_WALK_A, makeQuadLegs('walk2', 'b', 'B', 'd')),
      walk3: quadFrame(BEAVER_HEAD_WALK_B, makeQuadLegs('walk3', 'b', 'B', 'd')),
      sleep: BEAVER_SLEEP
    }
  },

  // 4. Quarry Pebble Golem — Bipedal stomping Ironpeak stone companion
  quarry_golem: {
    locomotion: 'biped',
    palette: {
      s: WEATHERED_STONE.hi,
      S: WEATHERED_STONE.mid,
      d: WEATHERED_STONE.deep,
      o: '#f28c38',
      y: '#ffe066',
      k: WORLD_INK.primary
    },
    frames: {
      idle0: GOLEM_IDLE0,
      idle1: GOLEM_IDLE1,
      walk0: GOLEM_WALK0,
      walk1: GOLEM_WALK1,
      walk2: GOLEM_WALK2,
      walk3: GOLEM_WALK1,
      sleep: GOLEM_SLEEP
    }
  },

  // 5. Ember Hearth Fox — Lithe ember fox with glowing flame-tipped brush tail
  hearth_fox: {
    locomotion: 'quadruped',
    palette: {
      o: '#f57342',
      O: '#c9451c',
      y: '#fce056',
      w: '#fff6e6',
      k: WORLD_INK.primary
    },
    frames: {
      idle0: quadFrame(FOX_HEAD_IDLE0, makeQuadLegs('idle', 'o', 'O', 'k')),
      idle1: quadFrame(FOX_HEAD_IDLE1, makeQuadLegs('idle', 'o', 'O', 'k')),
      walk0: quadFrame(FOX_HEAD_WALK_A, makeQuadLegs('walk0', 'o', 'O', 'k')),
      walk1: quadFrame(FOX_HEAD_WALK_B, makeQuadLegs('walk1', 'o', 'O', 'k')),
      walk2: quadFrame(FOX_HEAD_WALK_A, makeQuadLegs('walk2', 'o', 'O', 'k')),
      walk3: quadFrame(FOX_HEAD_WALK_B, makeQuadLegs('walk3', 'o', 'O', 'k')),
      sleep: FOX_SLEEP
    }
  },

  // 6. Mini Rift Fiend — Hovering violet-starlight astral familiar
  mini_rift_fiend: {
    locomotion: 'float',
    palette: {
      p: '#c084fc',
      P: '#7e22ce',
      d: '#3b0764',
      c: '#4bb8e8',
      w: '#fcfaff',
      y: '#fce056'
    },
    frames: {
      idle0: RIFT_FRAME_A,
      idle1: RIFT_FRAME_B,
      walk0: RIFT_FRAME_B,
      walk1: RIFT_FRAME_A,
      walk2: RIFT_FRAME_C,
      walk3: RIFT_FRAME_A,
      sleep: shiftFrameY(RIFT_FRAME_A, 1)
    }
  },

  // 7. Crimson Slayer Imp — Bat-winged hunter familiar with real wing flaps
  slayer_imp: {
    locomotion: 'float',
    palette: {
      r: '#e6495c',
      R: '#9c1c36',
      d: '#2b1c1f',
      w: '#efe8db',
      y: '#fce056',
      k: WORLD_INK.primary
    },
    frames: {
      idle0: IMP_FRAME_B,
      idle1: IMP_FRAME_A,
      walk0: IMP_FRAME_A,
      walk1: IMP_FRAME_B,
      walk2: IMP_FRAME_C,
      walk3: IMP_FRAME_B,
      sleep: shiftFrameY(IMP_FRAME_B, 1)
    }
  },

  // 8. Ember Forge Sprite — Dancing molten hearth flame spirit
  forge_sprite: {
    locomotion: 'float',
    palette: {
      y: '#fef08a',
      o: '#fb923c',
      r: '#e35519',
      d: '#7c2d12',
      k: WORLD_INK.primary
    },
    frames: {
      idle0: SPRITE_FRAME_A,
      idle1: SPRITE_FRAME_B,
      walk0: SPRITE_FRAME_B,
      walk1: SPRITE_FRAME_C,
      walk2: SPRITE_FRAME_A,
      walk3: SPRITE_FRAME_B,
      sleep: shiftFrameY(SPRITE_FRAME_C, 1)
    }
  },

  // 9. Dewdrop Alchemy Frog — True 4-frame frog hop cycle + throat-puff ribbit idle
  dewdrop_frog: {
    locomotion: 'hop',
    palette: {
      g: '#58c973',
      G: '#25914a',
      d: '#18542f',
      c: '#e2f7e5',
      y: '#f7dc5c',
      k: WORLD_INK.primary,
      p: '#f07aa6'
    },
    frames: {
      idle0: FROG_IDLE0,
      idle1: FROG_IDLE1,
      walk0: FROG_HOP0,
      walk1: FROG_HOP1,
      walk2: FROG_HOP2,
      walk3: FROG_HOP3,
      sleep: FROG_SLEEP
    }
  },

  // 10. Astral Rune Owl — Grounded perched idle + sweeping 4-frame wing-flap flight
  rune_owl: {
    locomotion: 'bird_fly',
    palette: {
      p: '#a78bfa',
      P: '#6d28d9',
      d: '#3b0764',
      c: '#4bb8e8',
      w: '#e8ecff',
      y: '#f2c744',
      k: WORLD_INK.primary
    },
    frames: {
      idle0: OWL_IDLE0,
      idle1: OWL_IDLE1,
      walk0: OWL_FLY0,
      walk1: OWL_FLY1,
      walk2: OWL_FLY2,
      walk3: OWL_FLY3,
      sleep: OWL_SLEEP
    }
  }
};

export const PET_DIRECTIONAL_FRAMES: Record<PetId, DirectionalPetFrames> =
  buildAllPetDirectionalFrames(PET_SPRITE_SPECS);

export const PET_DIAGONAL_FRAMES: Record<PetId, DiagonalPetFrames> =
  buildAllPetDiagonalFrames(PET_SPRITE_SPECS);

export function getPetLocomotionKind(petId: PetId): PetLocomotionKind {
  return (PET_SPRITE_SPECS[petId] ?? PET_SPRITE_SPECS.valen_pup).locomotion;
}

export function getPetFrameRows(
  petId: PetId,
  pose: PetPose = 'idle0',
  view: PetSpriteView = 'side'
): string[] {
  const spec = PET_SPRITE_SPECS[petId] ?? PET_SPRITE_SPECS.valen_pup;
  if (pose === 'sleep' || view === 'side') {
    return spec.frames[pose] ?? spec.frames.idle0;
  }
  if (view === 'down_diag' || view === 'up_diag') {
    const diagSet = PET_DIAGONAL_FRAMES[petId] ?? PET_DIAGONAL_FRAMES.valen_pup;
    const viewFrames = view === 'up_diag' ? diagSet.up_diag : diagSet.down_diag;
    return viewFrames[pose] ?? viewFrames.idle0;
  }
  const dirSet = PET_DIRECTIONAL_FRAMES[petId] ?? PET_DIRECTIONAL_FRAMES.valen_pup;
  const viewFrames = view === 'up' ? dirSet.up : dirSet.down;
  return viewFrames[pose] ?? viewFrames.idle0;
}

/**
 * Applies warm top-left daylight rim lifting and warm bottom-right form shade across
 * every baked companion pet sprite so fur, feathers, stone, and wings share the exact
 * sunlit 16-bit volume of heroes, NPCs, and monsters while keeping dark eyes/noses crisp.
 */
function shadePetCanvasTopLeft(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx || typeof ctx.getImageData !== 'function') return;
  const w = canvas.width;
  const h = canvas.height;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const alphaMask = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    alphaMask[i] = d[i * 4 + 3] > 20 ? 1 : 0;
  }
  const isOpaque = (x: number, y: number): boolean =>
    x >= 0 && y >= 0 && x < w && y < h && alphaMask[y * w + x] === 1;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!isOpaque(x, y)) continue;
      const idx = (y * w + x) * 4;
      const r = d[idx];
      const g = d[idx + 1];
      const b = d[idx + 2];
      // Preserve crisp dark eyes, noses, and dark markings untouched
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      if (luma < 56) continue;

      const topExposed = !isOpaque(x, y - 1);
      const leftExposed = !isOpaque(x - 1, y);
      const botExposed = !isOpaque(x, y + 1);
      const rightExposed = !isOpaque(x + 1, y);

      let lift = 0;
      let shade = 0;
      if (topExposed && !botExposed) {
        lift = 0.17;
      } else if (leftExposed && !rightExposed && !botExposed) {
        lift = 0.09;
      }
      if (botExposed && !topExposed) {
        shade = 0.18;
      } else if (rightExposed && !leftExposed && !topExposed) {
        shade = 0.08;
      } else if (!botExposed && !isOpaque(x, y + 2) && y > h * 0.55) {
        // Gentle underside curve shadow just above the belly/paw base
        shade = 0.07;
      }

      if (lift > 0) {
        d[idx] = Math.min(255, Math.round(r + (255 - r) * lift));
        d[idx + 1] = Math.min(255, Math.round(g + (245 - g) * lift));
        d[idx + 2] = Math.min(255, Math.round(b + (223 - b) * lift));
      } else if (shade > 0) {
        d[idx] = Math.max(0, Math.round(r + (43 - r) * shade));
        d[idx + 1] = Math.max(0, Math.round(g + (29 - g) * shade));
        d[idx + 2] = Math.max(0, Math.round(b + (20 - b) * shade));
      }
    }
  }
  ctx.putImageData(img, 0, 0);
}

const MAX_PET_CACHE = isConstrainedMobileDevice() ? 180 : 500;
const petCanvasCache = new Map<string, HTMLCanvasElement>();
const petUrlCache = new Map<PetId, string>();

export function trimPetSpriteCache(targetSize = 64): number {
  return trimCanvasMap(petCanvasCache, targetSize);
}

export function getPetSpriteCanvas(
  petId: PetId,
  pose: PetPose = 'idle0',
  view: PetSpriteView = 'side'
): HTMLCanvasElement {
  const effectiveView: PetSpriteView = pose === 'sleep' ? 'side' : view;
  const key = `${petId}:${effectiveView}:${pose}`;
  let cached = petCanvasCache.get(key);
  if (cached) {
    petCanvasCache.delete(key);
    petCanvasCache.set(key, cached);
    return cached;
  }
  const spec = PET_SPRITE_SPECS[petId] ?? PET_SPRITE_SPECS.valen_pup;
  const rawRows = getPetFrameRows(petId, pose, effectiveView);
  // Guarantee exact 24-char row cleanliness
  const cleanRows = rawRows.map((r) => (r.length === 24 ? r : r.padEnd(24, '.').slice(0, 24)));
  cached = bakeSprite(cleanRows, spec.palette);
  shadePetCanvasTopLeft(cached);
  applyPixelOutline(cached, WORLD_INK.primary);
  lruSetCanvas(petCanvasCache, key, cached, MAX_PET_CACHE);
  return cached;
}

export function getPetSpriteDataUrl(petId: PetId): string {
  let cached = petUrlCache.get(petId);
  if (!cached) {
    cached = getPetSpriteCanvas(petId, 'idle0', 'side').toDataURL('image/png');
    petUrlCache.set(petId, cached);
  }
  return cached;
}

export interface PetTrailState {
  x: number;
  y: number;
  dir: PetFacingDir;
  faceLeft: boolean;
  walkDist: number;
  moving: boolean;
  heelSide: -1 | 1;
  followDir?: PetFacingDir;
}

export interface PetRenderPoseResult {
  pose: PetPose;
  /** Vertical pixel lift above ground plane (0 for grounded walking/idle quadrupeds, bipeds & wading birds!). */
  liftPx: number;
  /** Ground shadow scale multiplier (shrinks slightly when a frog leaps or owl flies aloft). */
  shadowScale: number;
}

function petDirToFacing8(dir: PetFacingDir): Facing8 {
  switch (dir) {
    case 'right':
      return 'E';
    case 'down_right':
      return 'SE';
    case 'down':
      return 'S';
    case 'down_left':
      return 'SW';
    case 'left':
      return 'W';
    case 'up_left':
      return 'NW';
    case 'up':
      return 'N';
    case 'up_right':
      return 'NE';
  }
}

function facing8ToPetDir(f: Facing8): PetFacingDir {
  switch (f) {
    case 'E':
      return 'right';
    case 'SE':
      return 'down_right';
    case 'S':
      return 'down';
    case 'SW':
      return 'down_left';
    case 'W':
      return 'left';
    case 'NW':
      return 'up_left';
    case 'N':
      return 'up';
    case 'NE':
      return 'up_right';
  }
}

/**
 * Resolves a pet's 8-directional facing into its 5-view sprite perspective and horizontal mirror flag.
 */
export function resolvePetSpriteView(
  dir: PetFacingDir,
  isNapping: boolean,
  fallbackFaceLeft: boolean
): { view: PetSpriteView; flipX: boolean } {
  if (isNapping) {
    return { view: 'side', flipX: fallbackFaceLeft };
  }
  const resolved = facing8ToView5(petDirToFacing8(dir));
  return { view: resolved.view, flipX: resolved.flipX };
}

function getHeelOffset(dir: PetFacingDir, heelSide: -1 | 1): { ox: number; oy: number } {
  switch (dir) {
    case 'up':
      return { ox: heelSide * 0.44, oy: 0.78 };
    case 'down':
      return { ox: heelSide * 0.58, oy: -0.58 };
    case 'left':
      return { ox: 0.86, oy: 0.14 };
    case 'right':
      return { ox: -0.86, oy: 0.14 };
    case 'up_right':
      return { ox: -0.66, oy: 0.62 };
    case 'up_left':
      return { ox: 0.66, oy: 0.62 };
    case 'down_right':
      return { ox: -0.68, oy: -0.46 };
    case 'down_left':
      return { ox: 0.68, oy: -0.46 };
  }
}

function resolveFacingFromVector(
  dx: number,
  dy: number,
  prevDir: PetFacingDir
): PetFacingDir {
  if (Math.hypot(dx, dy) < 0.025) return prevDir;
  const next8 = resolveFacing8(dx, dy, petDirToFacing8(prevDir), 7);
  return facing8ToPetDir(next8);
}

/**
 * Advances a follower pet with natural 8-directional heel-follow steering:
 * - Never whips across the hero when the hero merely pivots in place
 * - Trails naturally behind the hero in all 8 compass directions (N, NE, E, SE, S, SW, W, NW)
 * - Faces its true 8-way movement vector with smooth angular hysteresis
 * - Plants paws firmly on the ground when stopped
 */
export function stepPetTrailState(
  prev: PetTrailState | undefined,
  ownerX: number,
  ownerY: number,
  ownerDir: PetFacingDir,
  dtSec: number
): PetTrailState {
  const isLeftHalf = ownerDir === 'left' || ownerDir === 'up_left' || ownerDir === 'down_left';
  const defaultSide: -1 | 1 = isLeftHalf ? 1 : -1;

  if (!prev || Math.hypot(ownerX - prev.x, ownerY - prev.y) > 6.0) {
    const off = getHeelOffset(ownerDir, defaultSide);
    return {
      x: ownerX + off.ox,
      y: ownerY + off.oy,
      dir: ownerDir,
      faceLeft: isLeftHalf,
      walkDist: 0,
      moving: false,
      heelSide: defaultSide,
      followDir: ownerDir
    };
  }

  const dxOwner = ownerX - prev.x;
  const dyOwner = ownerY - prev.y;
  const distOwner = Math.hypot(dxOwner, dyOwner);

  // Hysteresis so pets stay calmly planted while the player turns or gathers nearby,
  // then smoothly trot to catch up once the player walks away.
  const startFollowDist = 1.1;
  const stopHeelDist = 0.12;

  let heelSide: -1 | 1 = prev.heelSide;
  let followDir: PetFacingDir = prev.followDir ?? prev.dir;

  if (distOwner > startFollowDist) {
    const absDx = Math.abs(dxOwner);
    const absDy = Math.abs(dyOwner);
    if (absDx > 0.35 && absDx >= absDy * 0.65) {
      heelSide = dxOwner > 0 ? -1 : 1;
    }
    const nextFollow8 = resolveFacing8(dxOwner, dyOwner, petDirToFacing8(followDir), 8);
    followDir = facing8ToPetDir(nextFollow8);
  }

  const off = getHeelOffset(followDir, heelSide);
  const targetX = ownerX + off.ox;
  const targetY = ownerY + off.oy;
  const dxTarget = targetX - prev.x;
  const dyTarget = targetY - prev.y;
  const distTarget = Math.hypot(dxTarget, dyTarget);

  const shouldMove = prev.moving
    ? distTarget > stopHeelDist
    : distOwner > startFollowDist || distTarget > 1.35;

  if (!shouldMove || dtSec <= 0) {
    return {
      ...prev,
      moving: false,
      heelSide,
      followDir
    };
  }

  const speed = Math.max(2.0, Math.min(6.4, 2.0 + distTarget * 2.5));
  const step = Math.min(distTarget, speed * dtSec);
  const nx = prev.x + (dxTarget / Math.max(0.0001, distTarget)) * step;
  const ny = prev.y + (dyTarget / Math.max(0.0001, distTarget)) * step;
  // Lock facing cleanly during the final 0.24-tile settling step so pets don't twitch right as they stop
  const nextDir = distTarget >= 0.24 ? resolveFacingFromVector(dxTarget, dyTarget, prev.dir) : prev.dir;
  const nextFaceLeft =
    nextDir === 'left' || nextDir === 'up_left' || nextDir === 'down_left'
      ? true
      : nextDir === 'right' || nextDir === 'up_right' || nextDir === 'down_right'
        ? false
        : Math.abs(dxTarget) > 0.06
          ? dxTarget < 0
          : prev.faceLeft;

  return {
    x: nx,
    y: ny,
    dir: nextDir,
    faceLeft: nextFaceLeft,
    walkDist: prev.walkDist + step,
    moving: step > 0.002 && distTarget - step > stopHeelDist * 0.5,
    heelSide,
    followDir
  };
}

/**
 * Resolves species-accurate animation pose & vertical lift:
 * - Quadrupeds (dogs, cats, fox, beaver), bipeds (golem), and wading birds (heron) NEVER bounce on sine waves;
 *   they use grounded 4-frame stride animations locked to actual tiles walked, tail-wag idles, and curled sleep poses!
 * - Frogs use a 4-frame crouch -> launch -> mid-air -> land hop cycle synced to distance traveled.
 * - Owls flap wings aloft while following and perch calmly when stopped.
 * - Floating familiars hover smoothly with 4-frame wing/flame animation.
 */
export function resolvePetRenderState(
  petId: PetId,
  trail: PetTrailState,
  nowMs: number,
  options: { isPlayerIdleLong: boolean; isExcited: boolean; excitedElapsedMs?: number }
): PetRenderPoseResult {
  const locomotion = getPetLocomotionKind(petId);
  const walkFrames: readonly PetPose[] = ['walk0', 'walk1', 'walk2', 'walk3'];

  if (options.isExcited) {
    const el = options.excitedElapsedMs ?? 0;
    const excitedLift =
      locomotion === 'float'
        ? 5 + Math.sin(el / 120) * 3.5
        : Math.abs(Math.sin(el / 105)) * 5.0;
    const pose: PetPose =
      locomotion === 'float' || locomotion === 'bird_fly'
        ? walkFrames[Math.floor(el / 90) % 4]
        : Math.floor(el / 140) % 2 === 0
          ? 'idle1'
          : 'walk0';
    return { pose, liftPx: excitedLift, shadowScale: Math.max(0.75, 1 - excitedLift * 0.03) };
  }

  if (locomotion === 'float') {
    const frameIdx = Math.floor(nowMs / 150) % 4;
    const hover = 4 + Math.sin(nowMs / 230 + trail.x * 1.3) * 2.6;
    return {
      pose: walkFrames[frameIdx],
      liftPx: hover,
      shadowScale: Math.max(0.72, 0.92 - Math.sin(nowMs / 230 + trail.x * 1.3) * 0.08)
    };
  }

  if (options.isPlayerIdleLong && !trail.moving) {
    return { pose: 'sleep', liftPx: 0, shadowScale: 1.08 };
  }

  if (locomotion === 'bird_fly') {
    if (trail.moving) {
      const flapIdx = Math.floor(nowMs / 105) % 4;
      const lift = 6 + Math.sin(nowMs / 145) * 2.2;
      return { pose: walkFrames[flapIdx], liftPx: lift, shadowScale: 0.78 };
    }
    const idleIdx = Math.floor(nowMs / 900) % 2;
    return { pose: idleIdx === 0 ? 'idle0' : 'idle1', liftPx: 0, shadowScale: 1 };
  }

  if (locomotion === 'hop') {
    if (trail.moving) {
      const phase = (trail.walkDist * 2.2) % 1;
      const idx = Math.min(3, Math.floor(phase * 4));
      // Subtle physical arc matched to the frog's launch/mid-air frames
      const lift = idx === 1 ? 3.5 : idx === 2 ? 5.5 : idx === 3 ? 1.5 : 0;
      return { pose: walkFrames[idx], liftPx: lift, shadowScale: Math.max(0.74, 1 - lift * 0.04) };
    }
    // Occasional cute ribbit throat-sac puff while sitting still
    const ribbitCycle = (nowMs % 2800) > 2200;
    return { pose: ribbitCycle ? 'idle1' : 'idle0', liftPx: 0, shadowScale: 1 };
  }

  // Grounded walkers: quadruped (Valen Pup, Wheaten Terrier, Cats, Fox, Beaver), biped (Golem), bird_wade (Heron)
  if (trail.moving) {
    const strideRate = locomotion === 'biped' ? 3.2 : locomotion === 'bird_wade' ? 3.4 : 4.6;
    const frameIdx = Math.floor(trail.walkDist * strideRate) % 4;
    return { pose: walkFrames[frameIdx], liftPx: 0, shadowScale: 1 };
  }

  // Calm grounded idle with natural tail-wag / breathing / rune-pulse cadence (ZERO vertical bounce!)
  const idlePeriodMs = locomotion === 'quadruped' ? 420 : 680;
  const idlePose: PetPose = Math.floor(nowMs / idlePeriodMs) % 2 === 0 ? 'idle0' : 'idle1';
  return { pose: idlePose, liftPx: 0, shadowScale: 1 };
}

// Keep shiftRow exported for future species animation tools
export { shiftRow };
