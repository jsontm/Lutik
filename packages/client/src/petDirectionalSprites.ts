import type { PetId } from '@lutik/shared';
import type { PetPose } from './petSprites';

export interface DirectionalPetFrames {
  down: Record<PetPose, string[]>;
  up: Record<PetPose, string[]>;
}

/**
 * Composes a true 3/4 top-down 24×20 quadruped frame:
 * - rows 0..14 (15 rows): head, ears, collar, rounded back/chest & high wagging tail
 * - rows 15..18 (4 rows): compact, grounded quadruped legs & paws locked cleanly to row 18
 * - row 19: reserved empty margin for the crisp 1px dark #140f0c outline
 */
function dirQuadFrame(headBody: string[], legs: string[]): string[] {
  return [...headBody, ...legs, '........................'];
}

/**
 * Compact 4-row front-facing (walking South) quadruped legs (rows 15..18).
 * Short, sturdy paws with hind feet subtly tucked behind/outside read unmistakably as four-legged!
 *   l = main leg color, s = shaded/hind leg color, p = paw/mitten color
 */
function makeFrontQuadLegs(
  pose: 'idle' | 'walk0' | 'walk1' | 'walk2' | 'walk3',
  l: string,
  s: string,
  p: string
): string[] {
  const sub = (tpl: string) => tpl.replace(/L/g, l).replace(/S/g, s).replace(/P/g, p);
  switch (pose) {
    case 'idle':
      return [
        sub('......SSLL....LLSS......'),
        sub('......PSLL....LLSP......'),
        sub('........LL....LL........'),
        sub('.......PPP....PPP.......')
      ];
    case 'walk0':
      // Left front paw reaches forward onto row 18; right front lifts; right hind braces outside
      return [
        sub('.......SLL....LLSS......'),
        sub('........LL....PP.S......'),
        sub('........LL.......P......'),
        sub('.......PPP..............')
      ];
    case 'walk1':
      // Passing stride A: both front paws grounded cleanly on row 18
      return [
        sub('......SSLL....LLSS......'),
        sub('.......SLL....LLS.......'),
        sub('........LL....LL........'),
        sub('........PP....PP........')
      ];
    case 'walk2':
      // Right front paw reaches forward onto row 18; left front lifts; left hind braces outside
      return [
        sub('......SSLL....LLS.......'),
        sub('......S.PP....LL........'),
        sub('......P.......LL........'),
        sub('..............PPP.......')
      ];
    case 'walk3':
      // Passing stride B: balanced grounded stance
      return [
        sub('......SSLL....LLSS......'),
        sub('......PSLL....LLSP......'),
        sub('........LL....LL........'),
        sub('........PP....PP........')
      ];
  }
}

/**
 * Compact 4-row back-facing (walking North) quadruped legs (rows 15..18).
 * Alternating hind paws lift/tuck cleanly showing paw pads while the planted leg anchors on row 18.
 */
function makeBackQuadLegs(
  pose: 'idle' | 'walk0' | 'walk1' | 'walk2' | 'walk3',
  l: string,
  s: string,
  p: string
): string[] {
  const sub = (tpl: string) => tpl.replace(/L/g, l).replace(/S/g, s).replace(/P/g, p);
  switch (pose) {
    case 'idle':
      return [
        sub('......SSLL....LLSS......'),
        sub('......P.LL....LL.P......'),
        sub('........LL....LL........'),
        sub('.......PPP....PPP.......')
      ];
    case 'walk0':
      // Left hind planted firm on row 18; right hind lifts & shows raised paw pad; right front peeks outside
      return [
        sub('.......SLL....LLSS......'),
        sub('........LL....PP.P......'),
        sub('........LL..............'),
        sub('.......PPP..............')
      ];
    case 'walk1':
      // Passing stride A: both hind paws planted on row 18
      return [
        sub('......SSLL....LLSS......'),
        sub('.......SLL....LLS.......'),
        sub('........LL....LL........'),
        sub('........PP....PP........')
      ];
    case 'walk2':
      // Right hind planted firm on row 18; left hind lifts & shows raised paw pad; left front peeks outside
      return [
        sub('......SSLL....LLS.......'),
        sub('......P.PP....LL........'),
        sub('..............LL........'),
        sub('..............PPP.......')
      ];
    case 'walk3':
      // Passing stride B: balanced grounded stance
      return [
        sub('......SSLL....LLSS......'),
        sub('......P.LL....LL.P......'),
        sub('........LL....LL........'),
        sub('........PP....PP........')
      ];
  }
}

function buildQuadDirSet(
  heads: {
    idle0: string[];
    idle1: string[];
    walk0: string[];
    walk1: string[];
    walk2: string[];
    walk3: string[];
  },
  legFn: typeof makeFrontQuadLegs,
  l: string,
  s: string,
  p: string,
  sleepFallback: string[]
): Record<PetPose, string[]> {
  return {
    idle0: dirQuadFrame(heads.idle0, legFn('idle', l, s, p)),
    idle1: dirQuadFrame(heads.idle1, legFn('idle', l, s, p)),
    walk0: dirQuadFrame(heads.walk0, legFn('walk0', l, s, p)),
    walk1: dirQuadFrame(heads.walk1, legFn('walk1', l, s, p)),
    walk2: dirQuadFrame(heads.walk2, legFn('walk2', l, s, p)),
    walk3: dirQuadFrame(heads.walk3, legFn('walk3', l, s, p)),
    sleep: sleepFallback
  };
}

// ====================================================================================================
// 1. VALEN PUP (Golden Retriever Puppy — True 3/4 Top-Down Front & Back 4-Frame Articulated Sprites!)
// Palette: g=gold, G=shaded gold, d=deep chestnut ear shadow, c=cream muzzle/chest/paws,
//          r=red collar, p=happy pink tongue, k=eyes, n=dark button nose
// ====================================================================================================
// Front (South): floppy retriever ears, warm eyes, cream snout & dark nose, bright red collar,
// sturdy low golden chest/shoulders, and fluffy feathered tail waving HIGH behind the back!
const VALEN_PUP_DOWN_IDLE0 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........gGGGGGGg........',
  '.......GggggggggG.......',
  '......GdggggggggdG......',
  '......GdggkggkggdG......',
  '.....GddgggccgggddG.....',
  '.....dddggcnnccgddd.....',
  '......ddggccccggdd......',
  '.......GrrrrrrrrG.......',
  '......GGggccccggGG......',
  '......GggggccggggG......',
  '.......GGggggggGG.......'
];
const VALEN_PUP_DOWN_IDLE1 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........gGGGGGGg........',
  '.......GggggggggG.......',
  '......GdggggggggdG......',
  '......GdggkggkggdG......',
  '.....GddgggccgggddG.....',
  '.....dddggcnnccgddd.....',
  '......ddggcppcggdd......',
  '.......GrrrrrrrrG.......',
  '......GGggccccggGG......',
  '......GggggccggggG......',
  '.......GGggggggGG.......'
];
const VALEN_PUP_DOWN_WALK0 = [
  '........................',
  '........................',
  '........................',
  '........gGGGGGGg........',
  '.......GggggggggG.......',
  '.....GGdggggggggdGG.....',
  '.....GddggkggkggddG.....',
  '.....dddgggccgggddd.....',
  '......ddggcnnccgdd......',
  '.......dggcppcggd.......',
  '.......GrrrrrrrrG.......',
  '......GGggcppcggGG......',
  '......GggggccggggG......',
  '......GggggggggggG......',
  '.......GGggggggGG.......'
];
const VALEN_PUP_DOWN_WALK1 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........gGGGGGGg........',
  '.......GggggggggG.......',
  '......GdggggggggdG......',
  '......GdggkggkggdG......',
  '.....GddgggccgggddG.....',
  '.....dddggcnnccgddd.....',
  '......ddggcppcggdd......',
  '.......GrrrrrrrrG.......',
  '......GGggccccggGG......',
  '......GggggccggggG......',
  '.......GGggggggGG.......'
];
const VALEN_PUP_DOWN_WALK2 = [
  '........................',
  '........................',
  '........................',
  '........gGGGGGGg........',
  '.......GggggggggG.......',
  '.....GGdggggggggdGG.....',
  '.....GddggkggkggddG.....',
  '.....dddgggccgggddd.....',
  '......ddggcnnccgdd......',
  '.......dggcppcggd.......',
  '.......GrrrrrrrrG.......',
  '......GGggcppcggGG......',
  '......GggggccggggG......',
  '......GggggggggggG......',
  '.......GGggggggGG.......'
];
const VALEN_PUP_DOWN_WALK3 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........gGGGGGGg........',
  '.......GggggggggG.......',
  '......GdggggggggdG......',
  '......GdggkggkggdG......',
  '.....GddgggccgggddG.....',
  '.....dddggcnnccgddd.....',
  '......ddggccccggdd......',
  '.......GrrrrrrrrG.......',
  '......GGggccccggGG......',
  '......GggggccggggG......',
  '.......GGggggggGG.......'
];

// Back (North): golden crown & floppy ears, red collar across neck, plump rounded golden back/haunches,
// and an unmistakable feathered Retriever tail wagging boldly left <-> center <-> right!
const VALEN_PUP_UP_IDLE0 = [
  '........................',
  '........................',
  '........................',
  '........gGGGGGGg........',
  '.......GggggggggG.......',
  '......GdggggggggdG......',
  '.....GGdGggggggGdGG.....',
  '.....dddGggggggGddd.....',
  '......ddrrrrrrrrdd......',
  '......GggggggggggG......',
  '....cg.GgggggggggG......',
  '...cgG.GgggggggggG......',
  '....gGGGgggggggggG......',
  '.....GGGggggggggGG......',
  '.......GGggggggGG.......'
];
const VALEN_PUP_UP_IDLE1 = [
  '........................',
  '........................',
  '........................',
  '........gGGGGGGg........',
  '.......GggggggggG.......',
  '......GdggggggggdG......',
  '.....GGdGggggggGdGG.....',
  '.....dddGggggggGddd.....',
  '......ddrrrrrrrrdd......',
  '......GggggggggggG......',
  '......GgggggggggG.gc....',
  '......GgggggggggG.Ggc...',
  '......GgggggggggGGGg....',
  '......GGggggggggGGG.....',
  '.......GGggggggGG.......'
];
const VALEN_PUP_UP_WALK0 = [
  '........................',
  '........................',
  '........gGGGGGGg........',
  '.......GggggggggG.......',
  '.....GGdggggggggdGG.....',
  '.....GddGggggggGddG.....',
  '.....dddGggggggGddd.....',
  '.......drrrrrrrrd.......',
  '......GggggggggggG......',
  '......GggggggggggG.gc...',
  '......GgggggggggG.Ggc...',
  '......GgggggggggGGGg....',
  '......GgggggggggGGG.....',
  '......GGggggggggGG......',
  '.......GGggggggGG.......'
];
const VALEN_PUP_UP_WALK1 = [
  '........................',
  '........................',
  '........................',
  '........gGGGGGGg........',
  '.......GggggggggG.......',
  '......GdggggggggdG......',
  '.....GGdGggggggGdGG.....',
  '.....dddGggggggGddd.....',
  '......ddrrrrrrrrdd......',
  '......GggggggggggG......',
  '......GggggccggggG......',
  '......GgggGccGgggG......',
  '......GgggGggGgggG......',
  '......GGggggggggGG......',
  '.......GGggggggGG.......'
];
const VALEN_PUP_UP_WALK2 = [
  '........................',
  '........................',
  '........gGGGGGGg........',
  '.......GggggggggG.......',
  '.....GGdggggggggdGG.....',
  '.....GddGggggggGddG.....',
  '.....dddGggggggGddd.....',
  '.......drrrrrrrrd.......',
  '......GggggggggggG......',
  '...cg.GggggggggggG......',
  '...cgG.GgggggggggG......',
  '....gGGGgggggggggG......',
  '.....GGGgggggggggG......',
  '......GGggggggggGG......',
  '.......GGggggggGG.......'
];
const VALEN_PUP_UP_WALK3 = VALEN_PUP_UP_WALK1;

// ====================================================================================================
// 2. WHEATEN TERRIER (Fluffy Bearded Terrier — True 3/4 Top-Down Front & Back)
// Palette: c=cream, w=wheaten honey, h=warm tan, s=shaded honey, d=dark ear tip, k=nose/eyes, g=green collar, p=tongue
// ====================================================================================================
const WHEATEN_DOWN_IDLE0 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '.......ccwwwwwwcc.......',
  '......cwwwwwwwwwwc......',
  '.....dhwwcwwwwcwwhd.....',
  '.....dhwwkwwwwkwwhd.....',
  '.....ddwwwccccwwwdd.....',
  '......hwwwckkcwwwh......',
  '......hwwccccccwwh......',
  '.......hggggggggh.......',
  '......shwwccccwwhs......',
  '......shwwwccwwwhs......',
  '.......sswwwwwwss.......'
];
const WHEATEN_DOWN_IDLE1 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '.......ccwwwwwwcc.......',
  '......cwwwwwwwwwwc......',
  '.....dhwwcwwwwcwwhd.....',
  '.....dhwwkwwwwkwwhd.....',
  '.....ddwwwccccwwwdd.....',
  '......hwwwckkcwwwh......',
  '......hwwccppccwwh......',
  '.......hggggggggh.......',
  '......shwwccccwwhs......',
  '......shwwwccwwwhs......',
  '.......sswwwwwwss.......'
];
const WHEATEN_DOWN_WALK0 = [
  '........................',
  '........................',
  '........................',
  '.......ccwwwwwwcc.......',
  '......cwwwwwwwwwwc......',
  '....ddhwwcwwwwcwwhdd....',
  '.....dhwwkwwwwkwwhd.....',
  '.....ddwwwccccwwwdd.....',
  '......hwwwckkcwwwh......',
  '......hwwccppccwwh......',
  '.......hggggggggh.......',
  '......shwwcppcwwhs......',
  '......shwwwccwwwhs......',
  '......shwwwwwwwwhs......',
  '.......sswwwwwwss.......'
];
const WHEATEN_DOWN_WALK1 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '.......ccwwwwwwcc.......',
  '......cwwwwwwwwwwc......',
  '.....dhwwcwwwwcwwhd.....',
  '.....dhwwkwwwwkwwhd.....',
  '.....ddwwwccccwwwdd.....',
  '......hwwwckkcwwwh......',
  '......hwwccppccwwh......',
  '.......hggggggggh.......',
  '......shwwccccwwhs......',
  '......shwwwccwwwhs......',
  '.......sswwwwwwss.......'
];
const WHEATEN_DOWN_WALK2 = [
  '........................',
  '........................',
  '........................',
  '.......ccwwwwwwcc.......',
  '......cwwwwwwwwwwc......',
  '....ddhwwcwwwwcwwhdd....',
  '.....dhwwkwwwwkwwhd.....',
  '.....ddwwwccccwwwdd.....',
  '......hwwwckkcwwwh......',
  '......hwwccppccwwh......',
  '.......hggggggggh.......',
  '......shwwcppcwwhs......',
  '......shwwwccwwwhs......',
  '......shwwwwwwwwhs......',
  '.......sswwwwwwss.......'
];
const WHEATEN_DOWN_WALK3 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '.......ccwwwwwwcc.......',
  '......cwwwwwwwwwwc......',
  '.....dhwwcwwwwcwwhd.....',
  '.....dhwwkwwwwkwwhd.....',
  '.....ddwwwccccwwwdd.....',
  '......hwwwckkcwwwh......',
  '......hwwccccccwwh......',
  '.......hggggggggh.......',
  '......shwwccccwwhs......',
  '......shwwwccwwwhs......',
  '.......sswwwwwwss.......'
];

const WHEATEN_UP_IDLE0 = [
  '........................',
  '........................',
  '........................',
  '.......ccwwwwwwcc.......',
  '......cwwwwwwwwwwc......',
  '.....dhwwwwwwwwwwhd.....',
  '.....dhwhwwwwwwhwhd.....',
  '.....ddwhwwwwwwhwdd.....',
  '......hhgggggggghh......',
  '......hwwwwwwwwwwh......',
  '....cc.hwwwwwwwwwh......',
  '....cwshwwwwwwwwwh......',
  '.....sswwwwwwwwwwh......',
  '......shwwwwwwwwhs......',
  '.......sswwwwwwss.......'
];
const WHEATEN_UP_IDLE1 = [
  '........................',
  '........................',
  '........................',
  '.......ccwwwwwwcc.......',
  '......cwwwwwwwwwwc......',
  '.....dhwwwwwwwwwwhd.....',
  '.....dhwhwwwwwwhwhd.....',
  '.....ddwhwwwwwwhwdd.....',
  '......hhgggggggghh......',
  '......hwwwwwwwwwwh......',
  '......hwwwwwwwwwh.cc....',
  '......hwwwwwwwwwhswc....',
  '......hwwwwwwwwwwss.....',
  '......shwwwwwwwwhs......',
  '.......sswwwwwwss.......'
];
const WHEATEN_UP_WALK0 = [
  '........................',
  '........................',
  '.......ccwwwwwwcc.......',
  '......cwwwwwwwwwwc......',
  '....ddhwwwwwwwwwwhdd....',
  '.....dhwhwwwwwwhwhd.....',
  '.....ddwhwwwwwwhwdd.....',
  '......hhgggggggghh......',
  '......hwwwwwwwwwwh......',
  '......hwwwwwwwwwh.cc....',
  '......hwwwwwwwwwhswc....',
  '......hwwwwwwwwwwss.....',
  '......hwwwwwwwwwwh......',
  '......shwwwwwwwwhs......',
  '.......sswwwwwwss.......'
];
const WHEATEN_UP_WALK1 = [
  '........................',
  '........................',
  '........................',
  '.......ccwwwwwwcc.......',
  '......cwwwwwwwwwwc......',
  '.....dhwwwwwwwwwwhd.....',
  '.....dhwhwwwwwwhwhd.....',
  '.....ddwhwwwwwwhwdd.....',
  '......hhgggggggghh......',
  '......hwwwwwwwwwwh......',
  '......hwwsccccswwh......',
  '......hwwwccccwwwh......',
  '......hwwwswwswwwh......',
  '......shwwwwwwwwhs......',
  '.......sswwwwwwss.......'
];
const WHEATEN_UP_WALK2 = [
  '........................',
  '........................',
  '.......ccwwwwwwcc.......',
  '......cwwwwwwwwwwc......',
  '....ddhwwwwwwwwwwhdd....',
  '.....dhwhwwwwwwhwhd.....',
  '.....ddwhwwwwwwhwdd.....',
  '......hhgggggggghh......',
  '......hwwwwwwwwwwh......',
  '....cc.hwwwwwwwwwh......',
  '....cwshwwwwwwwwwh......',
  '.....sswwwwwwwwwwh......',
  '......hwwwwwwwwwwh......',
  '......shwwwwwwwwhs......',
  '.......sswwwwwwss.......'
];
const WHEATEN_UP_WALK3 = WHEATEN_UP_WALK1;

// ====================================================================================================
// 3. BALINESE CAT (Graceful Seal-Point Cat — High Plumed Tail, True 3/4 Top-Down)
// Palette: c=cream, m=warm beige, b=chocolate brown, d=dark seal point, e=blue eye, E=deep blue, k=pupil/nose
// ====================================================================================================
const BALINESE_DOWN_IDLE0 = [
  '........................',
  '.....dd.................',
  '....ddb.................',
  '.....db.dd....dd........',
  '......b.dbd..dbd........',
  '.......mdccccccdm.......',
  '.......ccbbbbbbcc.......',
  '.......cbeEbbEebc.......',
  '......mccbddddbccm......',
  '.......ccbbkkbbcc.......',
  '.......mccccccccm.......',
  '......mmccccccccmm......',
  '......mccccccccccm......',
  '......mmccccccccmm......',
  '.......mmccccccmm.......'
];
const BALINESE_DOWN_IDLE1 = [
  '........................',
  '.................dd.....',
  '.................bdd....',
  '........dd....dd.bd.....',
  '........dbd..dbd.b......',
  '.......mdccccccdm.......',
  '.......ccbbbbbbcc.......',
  '.......cbeEbbEebc.......',
  '......mccbddddbccm......',
  '.......ccbbkkbbcc.......',
  '.......mccccccccm.......',
  '......mmccccccccmm......',
  '......mccccccccccm......',
  '......mmccccccccmm......',
  '.......mmccccccmm.......'
];
const BALINESE_DOWN_WALK0 = [
  '.....dd.................',
  '....ddb.................',
  '.....db.dd....dd........',
  '......b.dbd..dbd........',
  '.......mdccccccdm.......',
  '.......ccbbbbbbcc.......',
  '.......cbeEbbEebc.......',
  '......mccbddddbccm......',
  '.......ccbbkkbbcc.......',
  '.......mccccccccm.......',
  '......mmccccccccmm......',
  '......mccccccccccm......',
  '......mccccccccccm......',
  '......mmccccccccmm......',
  '.......mmccccccmm.......'
];
const BALINESE_DOWN_WALK1 = [
  '........................',
  '........................',
  '........................',
  '........dd....dd........',
  '........dbd..dbd........',
  '.......mdccccccdm.......',
  '.......ccbbbbbbcc.......',
  '.......cbeEbbEebc.......',
  '......mccbddddbccm......',
  '.......ccbbkkbbcc.......',
  '.......mccccccccm.......',
  '......mmccccccccmm......',
  '......mccccccccccm......',
  '......mmccccccccmm......',
  '.......mmccccccmm.......'
];
const BALINESE_DOWN_WALK2 = [
  '.................dd.....',
  '.................bdd....',
  '........dd....dd.bd.....',
  '........dbd..dbd.b......',
  '.......mdccccccdm.......',
  '.......ccbbbbbbcc.......',
  '.......cbeEbbEebc.......',
  '......mccbddddbccm......',
  '.......ccbbkkbbcc.......',
  '.......mccccccccm.......',
  '......mmccccccccmm......',
  '......mccccccccccm......',
  '......mccccccccccm......',
  '......mmccccccccmm......',
  '.......mmccccccmm.......'
];
const BALINESE_DOWN_WALK3 = BALINESE_DOWN_WALK1;

const BALINESE_UP_IDLE0 = [
  '........................',
  '........................',
  '........................',
  '........dd....dd........',
  '........dbd..dbd........',
  '.......mdccccccdm.......',
  '.......mccccccccm.......',
  '.......mccccccccm.......',
  '.....dd.mccccccm........',
  '....ddb.mccccccm........',
  '.....dbmmcccccccmm......',
  '......dbmccccccccm......',
  '.......bmmccccccmm......',
  '......mmccccccccmm......',
  '.......mmccccccmm.......'
];
const BALINESE_UP_IDLE1 = [
  '........................',
  '........................',
  '........................',
  '........dd....dd........',
  '........dbd..dbd........',
  '.......mdccccccdm.......',
  '.......mccccccccm.......',
  '.......mccccccccm.......',
  '........mccccccm.dd.....',
  '........mccccccm.bdd....',
  '......mmcccccccmmbd.....',
  '......mccccccccmbd......',
  '......mmccccccmmb.......',
  '......mmccccccccmm......',
  '.......mmccccccmm.......'
];
const BALINESE_UP_WALK0 = [
  '........................',
  '........................',
  '........dd....dd........',
  '........dbd..dbd........',
  '.......mdccccccdm.......',
  '.......mccccccccm.......',
  '.......mccccccccm.......',
  '........mccccccm.dd.....',
  '........mccccccm.bdd....',
  '......mmcccccccmmbd.....',
  '......mccccccccmbd......',
  '......mcccccccbmm.......',
  '......mccccccccccm......',
  '......mmccccccccmm......',
  '.......mmccccccmm.......'
];
const BALINESE_UP_WALK1 = [
  '........................',
  '........................',
  '........................',
  '........dd....dd........',
  '........dbd..dbd........',
  '.......mdccccccdm.......',
  '.......mccccccccm.......',
  '.......mccccccccm.......',
  '.......mcccddcccm.......',
  '......mmccddddccmm......',
  '......mcccbbbbcccm......',
  '......mcccbbbbcccm......',
  '......mccccbbccccm......',
  '......mmccccccccmm......',
  '.......mmccccccmm.......'
];
const BALINESE_UP_WALK2 = [
  '........................',
  '........................',
  '........dd....dd........',
  '........dbd..dbd........',
  '.......mdccccccdm.......',
  '.......mccccccccm.......',
  '.......mccccccccm.......',
  '.....dd.mccccccm........',
  '....ddb.mccccccm........',
  '.....dbmmcccccccmm......',
  '......dbmccccccccm......',
  '.......mmbcccccccm......',
  '......mccccccccccm......',
  '......mmccccccccmm......',
  '.......mmccccccmm.......'
];
const BALINESE_UP_WALK3 = BALINESE_UP_WALK1;

// ====================================================================================================
// 4. ORANGE CAT (Ginger Marmalade Tabby — High Swishing Tail, True 3/4 Top-Down)
// Palette: o=ginger, O=deep orange, s=tabby stripe, w=white muzzle/chest/mittens, p=pink ear/nose, g=green eyes, k=pupil
// ====================================================================================================
const ORANGE_DOWN_IDLE0 = [
  '........................',
  '.....ws.................',
  '....oOs.................',
  '.....Oo.OO....OO........',
  '......O.OpO..OpO........',
  '.......OsoossoosO.......',
  '.......OooooooooO.......',
  '.......oogkoogkoo.......',
  '......OoooowwooooO......',
  '.......ooowppwooo.......',
  '.......OoowwwwooO.......',
  '......OOoowwwwooOO......',
  '......OosowwwowsoO......',
  '......OooooooooooO......',
  '.......OOooooooOO.......'
];
const ORANGE_DOWN_IDLE1 = [
  '........................',
  '.................sw.....',
  '.................sOo....',
  '........OO....OO.oO.....',
  '........OpO..OpO.O......',
  '.......OsoossoosO.......',
  '.......OooooooooO.......',
  '.......oogkoogkoo.......',
  '......OoooowwooooO......',
  '.......ooowppwooo.......',
  '.......OoowwwwooO.......',
  '......OOoowwwwooOO......',
  '......OosowwwowsoO......',
  '......OooooooooooO......',
  '.......OOooooooOO.......'
];
const ORANGE_DOWN_WALK0 = [
  '.....ws.................',
  '....oOs.................',
  '.....Oo.OO....OO........',
  '......O.OpO..OpO........',
  '.......OsoossoosO.......',
  '.......OooooooooO.......',
  '.......oogkoogkoo.......',
  '......OoooowwooooO......',
  '.......ooowppwooo.......',
  '.......OoowwwwooO.......',
  '......OOoowwwwooOO......',
  '......OosowwwowsoO......',
  '......OooooooooooO......',
  '......OooooooooooO......',
  '.......OOooooooOO.......'
];
const ORANGE_DOWN_WALK1 = [
  '........................',
  '........................',
  '........................',
  '........OO....OO........',
  '........OpO..OpO........',
  '.......OsoossoosO.......',
  '.......OooooooooO.......',
  '.......oogkoogkoo.......',
  '......OoooowwooooO......',
  '.......ooowppwooo.......',
  '.......OoowwwwooO.......',
  '......OOoowwwwooOO......',
  '......OosowwwowsoO......',
  '......OooooooooooO......',
  '.......OOooooooOO.......'
];
const ORANGE_DOWN_WALK2 = [
  '.................sw.....',
  '.................sOo....',
  '........OO....OO.oO.....',
  '........OpO..OpO.O......',
  '.......OsoossoosO.......',
  '.......OooooooooO.......',
  '.......oogkoogkoo.......',
  '......OoooowwooooO......',
  '.......ooowppwooo.......',
  '.......OoowwwwooO.......',
  '......OOoowwwwooOO......',
  '......OosowwwowsoO......',
  '......OooooooooooO......',
  '......OooooooooooO......',
  '.......OOooooooOO.......'
];
const ORANGE_DOWN_WALK3 = ORANGE_DOWN_WALK1;

const ORANGE_UP_IDLE0 = [
  '........................',
  '........................',
  '........................',
  '........OO....OO........',
  '........OsO..OsO........',
  '.......OsoossoosO.......',
  '.......OooooooooO.......',
  '.......OosooooosO.......',
  '....ww..OooooooO........',
  '...sOo..OosooosO........',
  '....oO.OooooooooOO......',
  '.....OOOosooooosoO......',
  '......OOoooooooooO......',
  '......OOsosooososO......',
  '.......OOooooooOO.......'
];
const ORANGE_UP_IDLE1 = [
  '........................',
  '........................',
  '........................',
  '........OO....OO........',
  '........OsO..OsO........',
  '.......OsoossoosO.......',
  '.......OooooooooO.......',
  '.......OosooooosO.......',
  '........OooooooO..ww....',
  '........OosooosO..oOs...',
  '......OOooooooooO.Oo....',
  '......OosooooosoOOO.....',
  '......OoooooooooOO......',
  '......OsosooososOO......',
  '.......OOooooooOO.......'
];
const ORANGE_UP_WALK0 = [
  '........................',
  '........................',
  '........OO....OO........',
  '........OsO..OsO........',
  '.......OsoossoosO.......',
  '.......OooooooooO.......',
  '.......OosooooosO.......',
  '........OooooooO..ww....',
  '........OosooosO..oOs...',
  '......OOooooooooO.Oo....',
  '......OosooooosoOOO.....',
  '......OoooooooooOO......',
  '......OooooooooooO......',
  '......OOsosooososO......',
  '.......OOooooooOO.......'
];
const ORANGE_UP_WALK1 = [
  '........................',
  '........................',
  '........................',
  '........OO....OO........',
  '........OsO..OsO........',
  '.......OsoossoosO.......',
  '.......OooooooooO.......',
  '.......OosooooosO.......',
  '.......OoswwwwsoO.......',
  '......OOoossssooOO......',
  '......OooooOOooooO......',
  '......OosooOOoosoO......',
  '......OooooooooooO......',
  '......OOsosooososO......',
  '.......OOooooooOO.......'
];
const ORANGE_UP_WALK2 = [
  '........................',
  '........................',
  '........OO....OO........',
  '........OsO..OsO........',
  '.......OsoossoosO.......',
  '.......OooooooooO.......',
  '.......OosooooosO.......',
  '....ww..OooooooO........',
  '...sOo..OosooosO........',
  '....oO.OooooooooOO......',
  '.....OOOosooooosoO......',
  '......OOoooooooooO......',
  '......OooooooooooO......',
  '......OOsosooososO......',
  '.......OOooooooOO.......'
];
const ORANGE_UP_WALK3 = ORANGE_UP_WALK1;

// ====================================================================================================
// 5. CORNISH REX (Tuxedo Bat-Eared Cat — True 3/4 Top-Down Front & Back)
// Palette: B=deep black, b=charcoal, h=highlight, a=tan inner ear, p=shaded inner ear, y=chartreuse eyes, k=pupil, w=white, c=cream
// ====================================================================================================
const CORNISH_DOWN_IDLE0 = [
  '........................',
  '....B...................',
  '...Bb.BB........BB......',
  '....b.Bab......baB......',
  '.....BBapb....bpaB......',
  '......BbBbbbbbbBbB......',
  '.......bhhbbbbhhb.......',
  '.......bbykbbkybb.......',
  '.......bbbwwwwbbb.......',
  '........bbwkkwbb........',
  '.......BbbwwwwbbB.......',
  '......BBbbwwwwbbBB......',
  '......BbbbwwwwbbbB......',
  '......BbbhwwwwhbbB......',
  '.......BBbbbbbbBB.......'
];
const CORNISH_DOWN_IDLE1 = [
  '........................',
  '...................B....',
  '......BB........BB.bB...',
  '......Bab......baB.b....',
  '......Bapb....bpaBB.....',
  '......BbBbbbbbbBbB......',
  '.......bhhbbbbhhb.......',
  '.......bbykbbkybb.......',
  '.......bbbwwwwbbb.......',
  '........bbwkkwbb........',
  '.......BbbwwwwbbB.......',
  '......BBbbwwwwbbBB......',
  '......BbbbwwwwbbbB......',
  '......BbbhwwwwhbbB......',
  '.......BBbbbbbbBB.......'
];
const CORNISH_DOWN_WALK0 = [
  '....B...................',
  '...Bb.BB........BB......',
  '....b.Bab......baB......',
  '.....BBapb....bpaB......',
  '......BbBbbbbbbBbB......',
  '.......bhhbbbbhhb.......',
  '.......bbykbbkybb.......',
  '.......bbbwwwwbbb.......',
  '........bbwkkwbb........',
  '.......BbbwwwwbbB.......',
  '......BBbbwwwwbbBB......',
  '......BbbbwwwwbbbB......',
  '......BbbbwwwwbbbB......',
  '......BbbhbbbbhbbB......',
  '.......BBbbbbbbBB.......'
];
const CORNISH_DOWN_WALK1 = [
  '........................',
  '........................',
  '......BB........BB......',
  '......Bab......baB......',
  '......Bapb....bpaB......',
  '......BbBbbbbbbBbB......',
  '.......bhhbbbbhhb.......',
  '.......bbykbbkybb.......',
  '.......bbbwwwwbbb.......',
  '........bbwkkwbb........',
  '.......BbbwwwwbbB.......',
  '......BBbbwwwwbbBB......',
  '......BbbbwwwwbbbB......',
  '......BbbhwwwwhbbB......',
  '.......BBbbbbbbBB.......'
];
const CORNISH_DOWN_WALK2 = [
  '...................B....',
  '......BB........BB.bB...',
  '......Bab......baB.b....',
  '......Bapb....bpaBB.....',
  '......BbBbbbbbbBbB......',
  '.......bhhbbbbhhb.......',
  '.......bbykbbkybb.......',
  '.......bbbwwwwbbb.......',
  '........bbwkkwbb........',
  '.......BbbwwwwbbB.......',
  '......BBbbwwwwbbBB......',
  '......BbbbwwwwbbbB......',
  '......BbbbwwwwbbbB......',
  '......BbbhbbbbhbbB......',
  '.......BBbbbbbbBB.......'
];
const CORNISH_DOWN_WALK3 = CORNISH_DOWN_WALK1;

const CORNISH_UP_IDLE0 = [
  '........................',
  '........................',
  '......BB........BB......',
  '......Bbb......bbB......',
  '......Bbhb....bhbB......',
  '......BbBbbbbbbBbB......',
  '.......bhhbbbbhhb.......',
  '.......bbbbbbbbbb.......',
  '....hB..BbbhhbbB........',
  '...hBb..BbbbbbbB........',
  '....bB.BbbbbbbbbbB......',
  '.....BBBbbhbbhbbbB......',
  '......BBbbbbbbbbbB......',
  '......BBbbhbbhbbBB......',
  '.......BBbbbbbbBB.......'
];
const CORNISH_UP_IDLE1 = [
  '........................',
  '........................',
  '......BB........BB......',
  '......Bbb......bbB......',
  '......Bbhb....bhbB......',
  '......BbBbbbbbbBbB......',
  '.......bhhbbbbhhb.......',
  '.......bbbbbbbbbb.......',
  '........BbbhhbbB..Bh....',
  '........BbbbbbbB..bBh...',
  '......BbbbbbbbbbB.Bb....',
  '......BbbbhbbhbbBBB.....',
  '......BbbbbbbbbbBB......',
  '......BBbbhbbhbbBB......',
  '.......BBbbbbbbBB.......'
];
const CORNISH_UP_WALK0 = [
  '........................',
  '......BB........BB......',
  '......Bbb......bbB......',
  '......Bbhb....bhbB......',
  '......BbBbbbbbbBbB......',
  '.......bhhbbbbhhb.......',
  '.......bbbbbbbbbb.......',
  '........BbbhhbbB..Bh....',
  '........BbbbbbbB..bBh...',
  '......BbbbbbbbbbB.Bb....',
  '......BbbbhbbhbbBBB.....',
  '......BbbbbbbbbbBB......',
  '......BbbbbbbbbbbB......',
  '......BBbbhbbhbbBB......',
  '.......BBbbbbbbBB.......'
];
const CORNISH_UP_WALK1 = [
  '........................',
  '........................',
  '......BB........BB......',
  '......Bbb......bbB......',
  '......Bbhb....bhbB......',
  '......BbBbbbbbbBbB......',
  '.......bhhbbbbhhb.......',
  '.......bbbbbbbbbb.......',
  '.......BbbhhhhbbB.......',
  '......BBbbhBBhbbBB......',
  '......BbbbBBBBbbbB......',
  '......BbbbhBBhbbbB......',
  '......BbbbbbbbbbbB......',
  '......BBbbhbbhbbBB......',
  '.......BBbbbbbbBB.......'
];
const CORNISH_UP_WALK2 = [
  '........................',
  '......BB........BB......',
  '......Bbb......bbB......',
  '......Bbhb....bhbB......',
  '......BbBbbbbbbBbB......',
  '.......bhhbbbbhhb.......',
  '.......bbbbbbbbbb.......',
  '....hB..BbbhhbbB........',
  '...hBb..BbbbbbbB........',
  '....bB.BbbbbbbbbbB......',
  '.....BBBbbhbbhbbbB......',
  '......BBbbbbbbbbbB......',
  '......BbbbbbbbbbbB......',
  '......BBbbhbbhbbBB......',
  '.......BBbbbbbbBB.......'
];
const CORNISH_UP_WALK3 = CORNISH_UP_WALK1;

// ====================================================================================================
// 6. EMBER HEARTH FOX (Fluffy Flame-Tail Fox — High Luminous Brush Tail, True 3/4 Top-Down)
// Palette: o=ember orange, O=deep fox orange, y=gold flame tip, w=cream cheeks/chest/tip, k=dark ear tips/eyes/socks
// ====================================================================================================
const FOX_DOWN_IDLE0 = [
  '........................',
  '....wy..................',
  '...yyo.kk......kk.......',
  '...ooO.kOk....kOk.......',
  '....oO.kOooooooOk.......',
  '.....O.OooooooooO.......',
  '......woookookooow......',
  '.....wwoooowwooooww.....',
  '......wwoowkkwooww......',
  '.......OowwwwwwoO.......',
  '.......OowwwwwwoO.......',
  '......OOoowwwwooOO......',
  '......OoooowwooooO......',
  '......OooooooooooO......',
  '.......OOooooooOO.......'
];
const FOX_DOWN_IDLE1 = [
  '........................',
  '..................yw....',
  '.......kk......kk.oyy...',
  '.......kOk....kOk.Ooo...',
  '.......kOooooooOk.Oo....',
  '.......OooooooooO.O.....',
  '......woookookooow......',
  '.....wwoooowwooooww.....',
  '......wwoowkkwooww......',
  '.......OowwwwwwoO.......',
  '.......OowwwwwwoO.......',
  '......OOoowwwwooOO......',
  '......OoooowwooooO......',
  '......OooooooooooO......',
  '.......OOooooooOO.......'
];
const FOX_DOWN_WALK0 = [
  '....wy..................',
  '...yyo.kk......kk.......',
  '...ooO.kOk....kOk.......',
  '....oO.kOooooooOk.......',
  '.....O.OooooooooO.......',
  '......woookookooow......',
  '.....wwoooowwooooww.....',
  '......wwoowkkwooww......',
  '.......OowwwwwwoO.......',
  '.......OowwwwwwoO.......',
  '......OOoowwwwooOO......',
  '......OoooowwooooO......',
  '......OooooooooooO......',
  '......OooooooooooO......',
  '.......OOooooooOO.......'
];
const FOX_DOWN_WALK1 = [
  '........................',
  '........................',
  '.......kk......kk.......',
  '.......kOk....kOk.......',
  '.......kOooooooOk.......',
  '.......OooooooooO.......',
  '......woookookooow......',
  '.....wwoooowwooooww.....',
  '......wwoowkkwooww......',
  '.......OowwwwwwoO.......',
  '.......OowwwwwwoO.......',
  '......OOoowwwwooOO......',
  '......OoooowwooooO......',
  '......OooooooooooO......',
  '.......OOooooooOO.......'
];
const FOX_DOWN_WALK2 = [
  '..................yw....',
  '.......kk......kk.oyy...',
  '.......kOk....kOk.Ooo...',
  '.......kOooooooOk.Oo....',
  '.......OooooooooO.O.....',
  '......woookookooow......',
  '.....wwoooowwooooww.....',
  '......wwoowkkwooww......',
  '.......OowwwwwwoO.......',
  '.......OowwwwwwoO.......',
  '......OOoowwwwooOO......',
  '......OoooowwooooO......',
  '......OooooooooooO......',
  '......OooooooooooO......',
  '.......OOooooooOO.......'
];
const FOX_DOWN_WALK3 = FOX_DOWN_WALK1;

// Back view: HUGE luminous flame-tipped brush tail sweeping proudly left <-> center <-> right!
const FOX_UP_IDLE0 = [
  '........................',
  '........................',
  '.......kk......kk.......',
  '.......kOk....kOk.......',
  '.......kOooooooOk.......',
  '.......OooooooooO.......',
  '.......OooooooooO.......',
  '....wy..OooooooO........',
  '...yyoo.OooooooO........',
  '...ooooOOoooooooO.......',
  '....oooooOooooooO.......',
  '.....OooooOoooooO.......',
  '......OOoooOoooOO.......',
  '......OOooooooooO.......',
  '.......OOooooooOO.......'
];
const FOX_UP_IDLE1 = [
  '........................',
  '........................',
  '.......kk......kk.......',
  '.......kOk....kOk.......',
  '.......kOooooooOk.......',
  '.......OooooooooO.......',
  '.......OooooooooO.......',
  '........OooooooO..yw....',
  '........OooooooO.ooyy...',
  '.......OoooooooOOoooo...',
  '.......OooooooOooooo....',
  '.......OoooooOooooO.....',
  '.......OOoooOoooOO......',
  '.......OooooooooOO......',
  '.......OOooooooOO.......'
];
const FOX_UP_WALK0 = [
  '........................',
  '.......kk......kk.......',
  '.......kOk....kOk.......',
  '.......kOooooooOk.......',
  '.......OooooooooO.......',
  '.......OooooooooO.......',
  '........OooooooO..yw....',
  '........OooooooO.ooyy...',
  '.......OoooooooOOoooo...',
  '.......OooooooOooooo....',
  '.......OoooooOooooO.....',
  '.......OooooooooOO......',
  '......OooooooooooO......',
  '......OOooooooooOO......',
  '.......OOooooooOO.......'
];
const FOX_UP_WALK1 = [
  '........................',
  '........................',
  '.......kk......kk.......',
  '.......kOk....kOk.......',
  '.......kOooooooOk.......',
  '.......OooooooooO.......',
  '.......OooooooooO.......',
  '........OwywwywO........',
  '.......OoyyyyyooO.......',
  '......OOooyyyyooOO......',
  '......OooooooooooO......',
  '......OoooOOOOoooO......',
  '......OooooooooooO......',
  '......OOooooooooOO......',
  '.......OOooooooOO.......'
];
const FOX_UP_WALK2 = [
  '........................',
  '.......kk......kk.......',
  '.......kOk....kOk.......',
  '.......kOooooooOk.......',
  '.......OooooooooO.......',
  '.......OooooooooO.......',
  '....wy..OooooooO........',
  '...yyoo.OooooooO........',
  '...ooooOOoooooooO.......',
  '....oooooOooooooO.......',
  '.....OooooOoooooO.......',
  '......OOooooooooO.......',
  '......OooooooooooO......',
  '......OOooooooooOO......',
  '.......OOooooooOO.......'
];
const FOX_UP_WALK3 = FOX_UP_WALK1;

// ====================================================================================================
// 7. TIMBER BEAVER (Sturdy Low-Slung River Beaver — True 3/4 Top-Down Front & Back)
// Palette: b=chestnut, B=dark brown, d=paddle tail/paws, t=tan cheeks/belly, w=white buck teeth, k=eyes/nose, g=leaf collar
// ====================================================================================================
const BEAVER_DOWN_IDLE0 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '.......BB......BB.......',
  '.......BbbbbbbbbB.......',
  '......BbbbbbbbbbbB......',
  '......BbbkbbbbkbbB......',
  '......BbtbbkkbbtbB......',
  '......BtttwwwwtttB......',
  '.......Bttw..wttB.......',
  '......BBggggggggBB......',
  '.....BbbbbttttbbbbB.....',
  '.....BbbbbttttbbbbB.....',
  '......BBbbbbbbbbBB......'
];
const BEAVER_DOWN_IDLE1 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '.......BB......BB.......',
  '.......BbbbbbbbbB.......',
  '......BbbbbbbbbbbB......',
  '......BbbkbbbbkbbB......',
  '......BbtbbkkbbtbB......',
  '......BtttwwwwtttB......',
  '.......BttwwwwttB.......',
  '......BBggggggggBB......',
  '.....BbbbbttttbbbbB.....',
  '.....BbbbbttttbbbbB.....',
  '......BBbbbbbbbbBB......'
];
const BEAVER_DOWN_WALK0 = [
  '........................',
  '........................',
  '........................',
  '.......BB......BB.......',
  '.......BbbbbbbbbB.......',
  '......BbbbbbbbbbbB......',
  '......BbbkbbbbkbbB......',
  '......BbtbbkkbbtbB......',
  '......BtttwwwwtttB......',
  '.......Bttw..wttB.......',
  '......BBggggggggBB......',
  '.....BbbbbttttbbbbB.....',
  '.....BbbbbttttbbbbB.....',
  '.....BbbbbbbbbbbbbB.....',
  '......BBbbbbbbbbBB......'
];
const BEAVER_DOWN_WALK1 = BEAVER_DOWN_IDLE0;
const BEAVER_DOWN_WALK2 = [
  '........................',
  '........................',
  '........................',
  '.......BB......BB.......',
  '.......BbbbbbbbbB.......',
  '......BbbbbbbbbbbB......',
  '......BbbkbbbbkbbB......',
  '......BbtbbkkbbtbB......',
  '......BtttwwwwtttB......',
  '.......BttwwwwttB.......',
  '......BBggggggggBB......',
  '.....BbbbbttttbbbbB.....',
  '.....BbbbbttttbbbbB.....',
  '.....BbbbbbbbbbbbbB.....',
  '......BBbbbbbbbbBB......'
];
const BEAVER_DOWN_WALK3 = BEAVER_DOWN_IDLE0;

// Back view: unmistakable broad crosshatched dark flat paddle tail (`d`/`B`)!
const BEAVER_UP_IDLE0 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '.......BB......BB.......',
  '.......BbbbbbbbbB.......',
  '......BbbbbbbbbbbB......',
  '......BbbBbbbbBbbB......',
  '......BBggggggggBB......',
  '.....BbbbbbbbbbbbbB.....',
  '.....BbbbbddddbbbbB.....',
  '.....BbbbddBdddBbbB.....',
  '......BBddddddddBB......',
  '.......BdddBddddB.......',
  '........dddddddd........'
];
const BEAVER_UP_IDLE1 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '.......BB......BB.......',
  '.......BbbbbbbbbB.......',
  '......BbbbbbbbbbbB......',
  '......BbbBbbbbBbbB......',
  '......BBggggggggBB......',
  '.....BbbbbbbbbbbbbB.....',
  '.....BbbbbddddbbbbB.....',
  '.....BbbbdddBddBbbB.....',
  '......BBddddddddBB......',
  '.......BddddBdddB.......',
  '........dddddddd........'
];
const BEAVER_UP_WALK0 = [
  '........................',
  '........................',
  '........................',
  '.......BB......BB.......',
  '.......BbbbbbbbbB.......',
  '......BbbbbbbbbbbB......',
  '......BbbBbbbbBbbB......',
  '......BBggggggggBB......',
  '.....BbbbbbbbbbbbbB.....',
  '.....BbbbbbdddbbbbB.....',
  '.....BbbbbddBddbbbB.....',
  '.....BbbbdddddddBbB.....',
  '......BBddddddddBB......',
  '.......BdddBddddB.......',
  '........dddddddd........'
];
const BEAVER_UP_WALK1 = BEAVER_UP_IDLE0;
const BEAVER_UP_WALK2 = [
  '........................',
  '........................',
  '........................',
  '.......BB......BB.......',
  '.......BbbbbbbbbB.......',
  '......BbbbbbbbbbbB......',
  '......BbbBbbbbBbbB......',
  '......BBggggggggBB......',
  '.....BbbbbbbbbbbbbB.....',
  '.....BbbbbdddbbbbbB.....',
  '.....BbbbddBddbbbbB.....',
  '.....BbBdddddddbbbB.....',
  '......BBddddddddBB......',
  '.......BddddBdddB.......',
  '........dddddddd........'
];
const BEAVER_UP_WALK3 = BEAVER_UP_IDLE1;

// ====================================================================================================
// 8. QUARRY GOLEM (Bipedal Ironpeak Rune Golem — Front & Back)
// Palette: s=light slate, S=mid slate, d=dark stone, o=amber rune, y=bright rune core, k=shadow
// ====================================================================================================
const GOLEM_DOWN_IDLE0 = [
  '........................',
  '........................',
  '.........ssssss.........',
  '........sSSSSSSs........',
  '.......sSyySSyySs.......',
  '.......sSooSSooSs.......',
  '......ssSSSSSSSSss......',
  '.....sSSsSSooSSsSSs.....',
  '.....sSSsSSyySSsSSs.....',
  '.....sSSsSSSSSSsSSs.....',
  '.....sSSdSSSSSSdSSs.....',
  '.....dSSdSSSSSSdSSd.....',
  '......dd.sSSSSs.dd......',
  '.........sSSSSs.........',
  '........dSS..SSd........',
  '........dSS..SSd........',
  '........dSS..SSd........',
  '........dSS..SSd........',
  '........ddd..ddd........',
  '........................'
];
const GOLEM_DOWN_IDLE1 = [
  '........................',
  '........................',
  '........................',
  '.........ssssss.........',
  '........sSSSSSSs........',
  '.......sSooSSooSs.......',
  '.......sSyySSyySs.......',
  '......ssSSSSSSSSss......',
  '.....sSSsSSyySSsSSs.....',
  '.....sSSsSSooSSsSSs.....',
  '.....sSSdSSSSSSdSSs.....',
  '.....dSSdSSSSSSdSSd.....',
  '......dd.sSSSSs.dd......',
  '.........sSSSSs.........',
  '........dSS..SSd........',
  '........dSS..SSd........',
  '........dSS..SSd........',
  '........dSS..SSd........',
  '........ddd..ddd........',
  '........................'
];
const GOLEM_DOWN_WALK0 = [
  '........................',
  '.........ssssss.........',
  '........sSSSSSSs........',
  '.......sSyySSyySs.......',
  '.......sSooSSooSs.......',
  '......ssSSSSSSSSss......',
  '....sSS.sSSooSSsSSs.....',
  '....sSS.sSSyySSsSSs.....',
  '....dSS.sSSSSSSsSSs.....',
  '.....dd.dSSSSSSdSSs.....',
  '........dSSSSSSdSSd.....',
  '.........sSSSSs.dd......',
  '.........sSSSSs.........',
  '........dSS..SSd........',
  '........dSS..SSd........',
  '........dSS..ddd........',
  '........dSS.............',
  '........ddd.............',
  '.......dddd.............',
  '........................'
];
const GOLEM_DOWN_WALK1 = GOLEM_DOWN_IDLE0;
const GOLEM_DOWN_WALK2 = [
  '........................',
  '.........ssssss.........',
  '........sSSSSSSs........',
  '.......sSyySSyySs.......',
  '.......sSooSSooSs.......',
  '......ssSSSSSSSSss......',
  '.....sSSsSSooSS.SSs.....',
  '.....sSSsSSyySS.SSs.....',
  '.....sSSsSSSSSS.SSd.....',
  '.....sSSdSSSSSS.dd......',
  '.....dSSdSSSSSSd........',
  '......dd.sSSSSs.........',
  '.........sSSSSs.........',
  '........dSS..SSd........',
  '........dSS..SSd........',
  '........ddd..SSd........',
  '.............SSd........',
  '.............ddd........',
  '.............dddd.......',
  '........................'
];
const GOLEM_DOWN_WALK3 = GOLEM_DOWN_IDLE0;

const GOLEM_UP_IDLE0 = [
  '........................',
  '........................',
  '.........ssssss.........',
  '........sSSSSSSs........',
  '.......sSSddddSSs.......',
  '.......sSSSSSSSSs.......',
  '......ssSSSSSSSSss......',
  '.....sSSsSSooSSsSSs.....',
  '.....sSSsSSyySSsSSs.....',
  '.....sSSsSSooSSsSSs.....',
  '.....sSSdSSSSSSdSSs.....',
  '.....dSSdSSSSSSdSSd.....',
  '......dd.sSSSSs.dd......',
  '.........sSSSSs.........',
  '........dSS..SSd........',
  '........dSS..SSd........',
  '........dSS..SSd........',
  '........dSS..SSd........',
  '........ddd..ddd........',
  '........................'
];
const GOLEM_UP_IDLE1 = [
  '........................',
  '........................',
  '........................',
  '.........ssssss.........',
  '........sSSSSSSs........',
  '.......sSSddddSSs.......',
  '.......sSSSSSSSSs.......',
  '......ssSSSSSSSSss......',
  '.....sSSsSSyySSsSSs.....',
  '.....sSSsSSooSSsSSs.....',
  '.....sSSdSSSSSSdSSs.....',
  '.....dSSdSSSSSSdSSd.....',
  '......dd.sSSSSs.dd......',
  '.........sSSSSs.........',
  '........dSS..SSd........',
  '........dSS..SSd........',
  '........dSS..SSd........',
  '........dSS..SSd........',
  '........ddd..ddd........',
  '........................'
];
const GOLEM_UP_WALK0 = [
  '........................',
  '.........ssssss.........',
  '........sSSSSSSs........',
  '.......sSSddddSSs.......',
  '.......sSSSSSSSSs.......',
  '......ssSSSSSSSSss......',
  '....sSS.sSSooSSsSSs.....',
  '....sSS.sSSyySSsSSs.....',
  '....dSS.sSSooSSsSSs.....',
  '.....dd.dSSSSSSdSSs.....',
  '........dSSSSSSdSSd.....',
  '.........sSSSSs.dd......',
  '.........sSSSSs.........',
  '........dSS..SSd........',
  '........dSS..SSd........',
  '........dSS..ddd........',
  '........dSS.............',
  '........ddd.............',
  '.......dddd.............',
  '........................'
];
const GOLEM_UP_WALK1 = GOLEM_UP_IDLE0;
const GOLEM_UP_WALK2 = [
  '........................',
  '.........ssssss.........',
  '........sSSSSSSs........',
  '.......sSSddddSSs.......',
  '.......sSSSSSSSSs.......',
  '......ssSSSSSSSSss......',
  '.....sSSsSSooSS.SSs.....',
  '.....sSSsSSyySS.SSs.....',
  '.....sSSsSSooSS.SSd.....',
  '.....sSSdSSSSSS.dd......',
  '.....dSSdSSSSSSd........',
  '......dd.sSSSSs.........',
  '.........sSSSSs.........',
  '........dSS..SSd........',
  '........dSS..SSd........',
  '........ddd..SSd........',
  '.............SSd........',
  '.............ddd........',
  '.............dddd.......',
  '........................'
];
const GOLEM_UP_WALK3 = GOLEM_UP_IDLE0;

// ====================================================================================================
// 9. DEWDROP ALCHEMY FROG (4-Frame Front & Back Hop Cycle!)
// Palette: g=bright emerald, G=forest green, d=deep green, c=cream belly/throat, y=gold eyes, k=pupil, p=rosy cheek
// ====================================================================================================
const FROG_DOWN_IDLE0 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........yy....yy........',
  '.......ykgg..ggky.......',
  '.......gggggggggg.......',
  '......ggpggggggpgg......',
  '......GggggccggggG......',
  '.....GGggccccccggGG.....',
  '.....GGggccccccggGG.....',
  '.....dGgggccccgggGd.....',
  '.....ddGGg....gGGdd.....',
  '....ddG..g....g..Gdd....',
  '....ddd.ddd..ddd.ddd....',
  '........................'
];
const FROG_DOWN_IDLE1 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........yy....yy........',
  '.......ykgg..ggky.......',
  '.......gggggggggg.......',
  '......ggpggggggpgg......',
  '......GggccccccggG......',
  '.....GGgccccccccgGG.....',
  '.....GGgccccccccgGG.....',
  '.....dGggccccccggGd.....',
  '.....ddGGg....gGGdd.....',
  '....ddG..g....g..Gdd....',
  '....ddd.ddd..ddd.ddd....',
  '........................'
];
const FROG_DOWN_HOP0 = [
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
  '........yy....yy........',
  '.......ykgg..ggky.......',
  '......gggggggggggg......',
  '.....GggpggggggpggG.....',
  '....GGggccccccccggGG....',
  '....dGGgccccccccGGGd....',
  '....ddGGggccccggGGdd....',
  '...dddGGg......gGGddd...',
  '...dddddd..dd..dddddd...',
  '........................'
];
const FROG_DOWN_HOP1 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........yy....yy........',
  '.......ykgg..ggky.......',
  '.......gggggggggg.......',
  '......ggpggggggpgg......',
  '......GggccccccggG......',
  '.....GGggccccccggGG.....',
  '.....GggggccccggggG.....',
  '......Ggg......ggG......',
  '......dG........Gd......',
  '.....dd..........dd.....',
  '.....d............d.....',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................'
];
const FROG_DOWN_HOP2 = [
  '........................',
  '........................',
  '........................',
  '........yy....yy........',
  '.......ykgg..ggky.......',
  '.......gggggggggg.......',
  '......ggpggggggpgg......',
  '.....gGggccccccggGg.....',
  '....ggGggccccccggGgg....',
  '....dd.GggccccggG.dd....',
  '.......GGg....gGG.......',
  '......dGG......GGd......',
  '.....ddd........ddd.....',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................'
];
const FROG_DOWN_HOP3 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........yy....yy........',
  '.......ykgg..ggky.......',
  '.......gggggggggg.......',
  '......ggpggggggpgg......',
  '......GggggccggggG......',
  '.....GGggccccccggGG.....',
  '.....dGgggccccgggGd.....',
  '.....ddGG......GGdd.....',
  '......gg........gg......',
  '......gg........gg......',
  '.....ddd........ddd.....',
  '....dddd........dddd....',
  '........................'
];

const FROG_UP_IDLE0 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........yy....yy........',
  '.......gggggggggg.......',
  '......ggggdggdgggg......',
  '......GggggggggggG......',
  '.....GGggGggggGggGG.....',
  '.....GGggggddggggGG.....',
  '.....dGggggggggggGd.....',
  '.....ddGGggggggGGdd.....',
  '....ddGG........GGdd....',
  '....dddG........Gddd....',
  '....dddd........dddd....',
  '........................'
];
const FROG_UP_IDLE1 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........yy....yy........',
  '.......gggggggggg.......',
  '......ggggdggdgggg......',
  '......GggggggggggG......',
  '.....GGggGggggGggGG.....',
  '....GGGggggddggggGGG....',
  '.....dGggggggggggGd.....',
  '.....ddGGggggggGGdd.....',
  '....ddGG........GGdd....',
  '....dddG........Gddd....',
  '....dddd........dddd....',
  '........................'
];
const FROG_UP_HOP0 = [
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
  '........yy....yy........',
  '.......gggggggggg.......',
  '......ggggdggdgggg......',
  '.....GggggggggggggG.....',
  '....GGggGggddggGggGG....',
  '....dGGggggggggggGGd....',
  '....ddGGggggggggGGdd....',
  '...dddGG........GGddd...',
  '...dddddd......dddddd...',
  '........................'
];
const FROG_UP_HOP1 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........yy....yy........',
  '.......gggggggggg.......',
  '......ggggdggdgggg......',
  '......GggggggggggG......',
  '.....GGggGggggGggGG.....',
  '......GggggddggggG......',
  '.......GGggggggGG.......',
  '.......dGG....GGd.......',
  '......dGG......GGd......',
  '.....ddG........Gdd.....',
  '.....dd..........dd.....',
  '....ddd..........ddd....',
  '........................',
  '........................',
  '........................',
  '........................'
];
const FROG_UP_HOP2 = [
  '........................',
  '........................',
  '........................',
  '........yy....yy........',
  '.......gggggggggg.......',
  '......ggggdggdgggg......',
  '......GggggggggggG......',
  '.....GGggGggggGggGG.....',
  '......GggggddggggG......',
  '.......GGggggggGG.......',
  '......dGG......GGd......',
  '.....ddG........Gdd.....',
  '....ddd..........ddd....',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................'
];
const FROG_UP_HOP3 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........yy....yy........',
  '.......gggggggggg.......',
  '......ggggdggdgggg......',
  '......GggggggggggG......',
  '.....GGggGggggGggGG.....',
  '.....GGggggddggggGG.....',
  '.....dGggggggggggGd.....',
  '.....ddGG......GGdd.....',
  '......dG........Gd......',
  '......dG........Gd......',
  '.....ddd........ddd.....',
  '....dddd........dddd....',
  '........................'
];

// ====================================================================================================
// 10. SILVER HERON (Graceful Wading Heron — Front & Back)
// Palette: w=snow white, s=silver gray, b=sky blue, B=cerulean, y=yellow beak, o=orange legs, k=eyes
// ====================================================================================================
const HERON_DOWN_IDLE0 = [
  '........................',
  '...........bB...........',
  '..........bbwb..........',
  '.........wkwkw..........',
  '..........wyyw..........',
  '..........wyyw..........',
  '...........ww...........',
  '..........wwww..........',
  '........wwssssww........',
  '.......wbBssssBbw.......',
  '.......wbBssssBbw.......',
  '.......wbbssssbbw.......',
  '........wwssssww........',
  '.........ssssss.........',
  '..........o..o..........',
  '..........o..o..........',
  '..........o..o..........',
  '..........o..o..........',
  '.........oo..oo.........',
  '........................'
];
const HERON_DOWN_IDLE1 = [
  '........................',
  '..........bB............',
  '..........bbwb..........',
  '.........wkwkw..........',
  '..........wyyw..........',
  '..........wyyw..........',
  '...........ww...........',
  '..........wwww..........',
  '........wwssssww........',
  '.......wbBssssBbw.......',
  '.......wbBssssBbw.......',
  '.......wbbssssbbw.......',
  '........wwssssww........',
  '.........ssssss.........',
  '..........o..o..........',
  '..........o..o..........',
  '..........o..o..........',
  '..........o..o..........',
  '.........oo..oo.........',
  '........................'
];
const HERON_DOWN_WALK0 = [
  '........................',
  '...........bB...........',
  '..........bbwb..........',
  '.........wkwkw..........',
  '..........wyyw..........',
  '..........wyyw..........',
  '...........ww...........',
  '......bb..wwww..bb......',
  '.....wbBwwsssswwBbw.....',
  '.....wBbbssssssbbBw.....',
  '......wwbbssssbbww......',
  '........wwssssww........',
  '.........ssssss.........',
  '..........o..o..........',
  '..........o..o..........',
  '..........o..oo.........',
  '..........o.............',
  '..........o.............',
  '.........oo.............',
  '........................'
];
const HERON_DOWN_WALK1 = HERON_DOWN_IDLE0;
const HERON_DOWN_WALK2 = [
  '........................',
  '...........bB...........',
  '..........bbwb..........',
  '.........wkwkw..........',
  '..........wyyw..........',
  '..........wyyw..........',
  '...........ww...........',
  '......bb..wwww..bb......',
  '.....wbBwwsssswwBbw.....',
  '.....wBbbssssssbbBw.....',
  '......wwbbssssbbww......',
  '........wwssssww........',
  '.........ssssss.........',
  '..........o..o..........',
  '..........o..o..........',
  '.........oo..o..........',
  '.............o..........',
  '.............o..........',
  '.............oo.........',
  '........................'
];
const HERON_DOWN_WALK3 = HERON_DOWN_IDLE1;

const HERON_UP_IDLE0 = [
  '........................',
  '...........bB...........',
  '..........bbBb..........',
  '..........wwww..........',
  '..........wwww..........',
  '...........ww...........',
  '...........ww...........',
  '..........wwww..........',
  '........wwbbbbww........',
  '.......wbBbbbbBbw.......',
  '.......wbBssssBbw.......',
  '.......wbbssssbbw.......',
  '........wwssssww........',
  '.........wwwwww.........',
  '..........o..o..........',
  '..........o..o..........',
  '..........o..o..........',
  '..........o..o..........',
  '.........oo..oo.........',
  '........................'
];
const HERON_UP_IDLE1 = [
  '........................',
  '..........bB............',
  '..........bbBb..........',
  '..........wwww..........',
  '..........wwww..........',
  '...........ww...........',
  '...........ww...........',
  '..........wwww..........',
  '........wwbbbbww........',
  '.......wbBbbbbBbw.......',
  '.......wbBssssBbw.......',
  '.......wbbssssbbw.......',
  '........wwssssww........',
  '.........wwwwww.........',
  '..........o..o..........',
  '..........o..o..........',
  '..........o..o..........',
  '..........o..o..........',
  '.........oo..oo.........',
  '........................'
];
const HERON_UP_WALK0 = [
  '........................',
  '...........bB...........',
  '..........bbBb..........',
  '..........wwww..........',
  '..........wwww..........',
  '...........ww...........',
  '...........ww...........',
  '......bb..wwww..bb......',
  '.....wbBwwbbbbwwBbw.....',
  '.....wBbbbbssbbbbBw.....',
  '......wwbbssssbbww......',
  '........wwssssww........',
  '.........wwwwww.........',
  '..........o..o..........',
  '..........o..o..........',
  '..........o..oo.........',
  '..........o.............',
  '..........o.............',
  '.........oo.............',
  '........................'
];
const HERON_UP_WALK1 = HERON_UP_IDLE0;
const HERON_UP_WALK2 = [
  '........................',
  '...........bB...........',
  '..........bbBb..........',
  '..........wwww..........',
  '..........wwww..........',
  '...........ww...........',
  '...........ww...........',
  '......bb..wwww..bb......',
  '.....wbBwwbbbbwwBbw.....',
  '.....wBbbbbssbbbbBw.....',
  '......wwbbssssbbww......',
  '........wwssssww........',
  '.........wwwwww.........',
  '..........o..o..........',
  '..........o..o..........',
  '.........oo..o..........',
  '.............o..........',
  '.............o..........',
  '.............oo.........',
  '........................'
];
const HERON_UP_WALK3 = HERON_UP_IDLE1;

// ====================================================================================================
// 11..14 BACK VIEWS for Front-Native Flying/Floating Pets (Owl, Rift Fiend, Slayer Imp, Forge Sprite)
// ====================================================================================================
const OWL_UP_IDLE0 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........PP....PP........',
  '.......PppPPPPppP.......',
  '.......pppppppppp.......',
  '.......pPppppppPp.......',
  '.......PPppppppPP.......',
  '......PPppPccPppPP......',
  '......PpPPpwwpPPpP......',
  '......PpPPppppPPpP......',
  '......PPppPddPppPP......',
  '.......PppddddppP.......',
  '........dPddddPd........',
  '.........ddPPdd.........',
  '.........yy..yy.........',
  '........yyy..yyy........',
  '........................'
];
const OWL_UP_IDLE1 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........PP....PP........',
  '.......PppPPPPppP.......',
  '.......pppppppppp.......',
  '.......pPppppppPp.......',
  '.......PPppppppPP.......',
  '......PPppPwwPppPP......',
  '......PpPPpccpPPpP......',
  '......PpPPppppPPpP......',
  '......PPppPddPppPP......',
  '.......PppddddppP.......',
  '........dPddddPd........',
  '.........ddPPdd.........',
  '.........yy..yy.........',
  '........yyy..yyy........',
  '........................'
];
const OWL_UP_FLY0 = [
  '........................',
  '...PP..............PP...',
  '..PppP............PppP..',
  '..PpppP...PP..PP..PpppP.',
  '...PpppP.PppPPppPPpppP..',
  '....PpppPpppppppppppP...',
  '.....PpppPppppppPppP....',
  '......PppPPpccPPppP.....',
  '.......PppPwwPpppP......',
  '........PPppppPP........',
  '........PppddppP........',
  '.........ddPPdd.........',
  '.........dddddd.........',
  '.........yy..yy.........',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................'
];
const OWL_UP_FLY1 = [
  '........................',
  '........................',
  '........................',
  '........................',
  '.........PP..PP.........',
  '........PppPPppP........',
  '..PPPP..pppppppp..PPPP..',
  '.PppppPPpPppppPpPPppppP.',
  '.PppppppPPpccpPPppppppP.',
  '..dPPppppPpwwpPppppPPd..',
  '.....ddPPppppppPPdd.....',
  '........PppddppP........',
  '.........ddPPdd.........',
  '.........dddddd.........',
  '.........yy..yy.........',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................'
];
const OWL_UP_FLY2 = [
  '........................',
  '........................',
  '........................',
  '.........PP..PP.........',
  '........PppPPppP........',
  '........pppppppp........',
  '.......pPppppppPp.......',
  '......PPppPccPppPP......',
  '.....PpppPpwwpPpppP.....',
  '....PppppPppppPppppP....',
  '...PpppP.PddddP.PpppP...',
  '..PpppP...dPPd...PpppP..',
  '..dPPd...dddddd...dPPd..',
  '..........yy.yy.........',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................'
];
const OWL_UP_FLY3 = [
  '........................',
  '........................',
  '........................',
  '.........PP..PP.........',
  '........PppPPppP........',
  '....PP..pppppppp..PP....',
  '...PppPPpPppppPpPPppP...',
  '..PpppppPPpccpPPpppppP..',
  '...dPPpppPpwwpPpppPPd...',
  '......dPPppppppPPd......',
  '........PppddppP........',
  '.........ddPPdd.........',
  '.........dddddd.........',
  '.........yy..yy.........',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................'
];

const RIFT_UP_A = [
  '........................',
  '........yyyyyyyy........',
  '.......y........y.......',
  '........................',
  '........PP....PP........',
  '.......PppPPPPppP.......',
  '.......pPppppppPp.......',
  '......PPpPddddPpPP......',
  '......PPppdwwdppPP......',
  '.......PppdccdppP.......',
  '...PP..PPpddddpPP..PP...',
  '..PppPPppPPddPPppPPppP..',
  '..PpppPPpPddddPpPPpppP..',
  '...dPP..PppddppP..PPd...',
  '.........PppppP.........',
  '..........PppP..........',
  '.........p....p.........',
  '........................',
  '........................',
  '........................'
];
const RIFT_UP_B = [
  '........................',
  '.......y.yyyyyy.y.......',
  '........................',
  '........PP....PP........',
  '.......PppPPPPppP.......',
  '.......pPppppppPp.......',
  '......PPpPddddPpPP......',
  '......PPppdccdppPP......',
  '.......PppdwwdppP.......',
  '..PP...PPpddddpPP...PP..',
  '.PppP..PppPddPppP..PppP.',
  '..PppPPppPddddPppPPppP..',
  '...dPP..PppddppP..PPd...',
  '.........PppppP.........',
  '........p..PP..p........',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................'
];
const RIFT_UP_C = [
  '........................',
  '........yyyyyyyy........',
  '........................',
  '........................',
  '........PP....PP........',
  '.......PppPPPPppP.......',
  '.......pPppppppPp.......',
  '......PPpPddddPpPP......',
  '......PPppdwwdppPP......',
  '.......PppdccdppP.......',
  '......PPPpddddpPPP......',
  '....PPppppPddPppppPP....',
  '...PppPPpPddddPpPPppP...',
  '..PppP..PppddppP..PppP..',
  '...dd....PppppP....dd...',
  '..........PppP..........',
  '........p......p........',
  '........................',
  '........................',
  '........................'
];

const IMP_UP_A = [
  '........................',
  '.......w........w.......',
  '.......ww......ww.......',
  '........dRRRRRRd........',
  '.......dRrrrrrrRd.......',
  '..RR...dRRrrrrRRd...RR..',
  '.RrrR..dRrrrrrrRd..RrrR.',
  '.RrrrR..dRRrrRRd..RrrrR.',
  '..RrrrRRdRddddRdRRrrrR..',
  '...dRRRdRrrrrrrRdRRRd...',
  '.......dRrrddrrRd.......',
  '.......dRrrddrrRd.......',
  '........dRrddrrRd.......',
  '........dd.dR.dd........',
  '........kk..d.kk........',
  '............r...........',
  '...........rr...........',
  '........................',
  '........................',
  '........................'
];
const IMP_UP_B = [
  '........................',
  '.......w........w.......',
  '.......ww......ww.......',
  '........dRRRRRRd........',
  '.......dRrrrrrrRd.......',
  '.......dRRrrrrRRd.......',
  '.......dRrrrrrrRd.......',
  '........dRRrrRRd........',
  '..RRRRRdRddddddRdRRRRR..',
  '.RrrrrrdRrrrrrrRdrrrrrR.',
  '..dRRRd.dRrrddrrRd.dRRRd',
  '........dRrrddrrRd......',
  '........dRrrddrrRd......',
  '........dd..dRdd........',
  '........kk...dkk........',
  '.............r..........',
  '.............rr.........',
  '........................',
  '........................',
  '........................'
];
const IMP_UP_C = [
  '........................',
  '.......w........w.......',
  '.......ww......ww.......',
  '........dRRRRRRd........',
  '.......dRrrrrrrRd.......',
  '.......dRRrrrrRRd.......',
  '.......dRrrrrrrRd.......',
  '........dRRrrRRd........',
  '......RRdRddddRdRR......',
  '....RRrrdRrrrrRdrrRR....',
  '...RrrrRdRrrddrrRdRrrrR.',
  '..RrrR..dRrrddrrRd..RrrR',
  '..dRd....dRddrrRd....dRd',
  '........dd.dR.dd........',
  '........kk.d..kk........',
  '..........r.............',
  '.........rr.............',
  '........................',
  '........................',
  '........................'
];

const SPRITE_UP_A = [
  '........................',
  '...........y............',
  '..........oyo...........',
  '.........ooyoo..........',
  '........royyyor.........',
  '.......rrooyyoor........',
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
const SPRITE_UP_B = [
  '........................',
  '............y...........',
  '...........oyo..........',
  '.........ooyoo..........',
  '........royyyor.........',
  '.......rrooyyoor........',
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
const SPRITE_UP_C = [
  '........................',
  '..........y.............',
  '.........oyo............',
  '.........ooyoo..........',
  '........royyyor.........',
  '.......rrooyyoor........',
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

/** Builds directional front (down) and back (up) frame sets for all 14 companion pets. */
export function buildAllPetDirectionalFrames(
  sideSpecs: Record<PetId, { frames: Record<PetPose, string[]> }>
): Record<PetId, DirectionalPetFrames> {
  return {
    valen_pup: {
      down: buildQuadDirSet(
        {
          idle0: VALEN_PUP_DOWN_IDLE0,
          idle1: VALEN_PUP_DOWN_IDLE1,
          walk0: VALEN_PUP_DOWN_WALK0,
          walk1: VALEN_PUP_DOWN_WALK1,
          walk2: VALEN_PUP_DOWN_WALK2,
          walk3: VALEN_PUP_DOWN_WALK3
        },
        makeFrontQuadLegs,
        'g',
        'G',
        'c',
        sideSpecs.valen_pup.frames.sleep
      ),
      up: buildQuadDirSet(
        {
          idle0: VALEN_PUP_UP_IDLE0,
          idle1: VALEN_PUP_UP_IDLE1,
          walk0: VALEN_PUP_UP_WALK0,
          walk1: VALEN_PUP_UP_WALK1,
          walk2: VALEN_PUP_UP_WALK2,
          walk3: VALEN_PUP_UP_WALK3
        },
        makeBackQuadLegs,
        'g',
        'G',
        'c',
        sideSpecs.valen_pup.frames.sleep
      )
    },

    wheaten_terrier: {
      down: buildQuadDirSet(
        {
          idle0: WHEATEN_DOWN_IDLE0,
          idle1: WHEATEN_DOWN_IDLE1,
          walk0: WHEATEN_DOWN_WALK0,
          walk1: WHEATEN_DOWN_WALK1,
          walk2: WHEATEN_DOWN_WALK2,
          walk3: WHEATEN_DOWN_WALK3
        },
        makeFrontQuadLegs,
        'w',
        'h',
        'c',
        sideSpecs.wheaten_terrier.frames.sleep
      ),
      up: buildQuadDirSet(
        {
          idle0: WHEATEN_UP_IDLE0,
          idle1: WHEATEN_UP_IDLE1,
          walk0: WHEATEN_UP_WALK0,
          walk1: WHEATEN_UP_WALK1,
          walk2: WHEATEN_UP_WALK2,
          walk3: WHEATEN_UP_WALK3
        },
        makeBackQuadLegs,
        'w',
        'h',
        'c',
        sideSpecs.wheaten_terrier.frames.sleep
      )
    },

    balinese_cat: {
      down: buildQuadDirSet(
        {
          idle0: BALINESE_DOWN_IDLE0,
          idle1: BALINESE_DOWN_IDLE1,
          walk0: BALINESE_DOWN_WALK0,
          walk1: BALINESE_DOWN_WALK1,
          walk2: BALINESE_DOWN_WALK2,
          walk3: BALINESE_DOWN_WALK3
        },
        makeFrontQuadLegs,
        'c',
        'm',
        'd',
        sideSpecs.balinese_cat.frames.sleep
      ),
      up: buildQuadDirSet(
        {
          idle0: BALINESE_UP_IDLE0,
          idle1: BALINESE_UP_IDLE1,
          walk0: BALINESE_UP_WALK0,
          walk1: BALINESE_UP_WALK1,
          walk2: BALINESE_UP_WALK2,
          walk3: BALINESE_UP_WALK3
        },
        makeBackQuadLegs,
        'c',
        'm',
        'd',
        sideSpecs.balinese_cat.frames.sleep
      )
    },

    orange_cat: {
      down: buildQuadDirSet(
        {
          idle0: ORANGE_DOWN_IDLE0,
          idle1: ORANGE_DOWN_IDLE1,
          walk0: ORANGE_DOWN_WALK0,
          walk1: ORANGE_DOWN_WALK1,
          walk2: ORANGE_DOWN_WALK2,
          walk3: ORANGE_DOWN_WALK3
        },
        makeFrontQuadLegs,
        'o',
        'O',
        'w',
        sideSpecs.orange_cat.frames.sleep
      ),
      up: buildQuadDirSet(
        {
          idle0: ORANGE_UP_IDLE0,
          idle1: ORANGE_UP_IDLE1,
          walk0: ORANGE_UP_WALK0,
          walk1: ORANGE_UP_WALK1,
          walk2: ORANGE_UP_WALK2,
          walk3: ORANGE_UP_WALK3
        },
        makeBackQuadLegs,
        'o',
        'O',
        'w',
        sideSpecs.orange_cat.frames.sleep
      )
    },

    cornish_rex: {
      down: buildQuadDirSet(
        {
          idle0: CORNISH_DOWN_IDLE0,
          idle1: CORNISH_DOWN_IDLE1,
          walk0: CORNISH_DOWN_WALK0,
          walk1: CORNISH_DOWN_WALK1,
          walk2: CORNISH_DOWN_WALK2,
          walk3: CORNISH_DOWN_WALK3
        },
        makeFrontQuadLegs,
        'b',
        'B',
        'w',
        sideSpecs.cornish_rex.frames.sleep
      ),
      up: buildQuadDirSet(
        {
          idle0: CORNISH_UP_IDLE0,
          idle1: CORNISH_UP_IDLE1,
          walk0: CORNISH_UP_WALK0,
          walk1: CORNISH_UP_WALK1,
          walk2: CORNISH_UP_WALK2,
          walk3: CORNISH_UP_WALK3
        },
        makeBackQuadLegs,
        'b',
        'B',
        'w',
        sideSpecs.cornish_rex.frames.sleep
      )
    },

    hearth_fox: {
      down: buildQuadDirSet(
        {
          idle0: FOX_DOWN_IDLE0,
          idle1: FOX_DOWN_IDLE1,
          walk0: FOX_DOWN_WALK0,
          walk1: FOX_DOWN_WALK1,
          walk2: FOX_DOWN_WALK2,
          walk3: FOX_DOWN_WALK3
        },
        makeFrontQuadLegs,
        'o',
        'O',
        'k',
        sideSpecs.hearth_fox.frames.sleep
      ),
      up: buildQuadDirSet(
        {
          idle0: FOX_UP_IDLE0,
          idle1: FOX_UP_IDLE1,
          walk0: FOX_UP_WALK0,
          walk1: FOX_UP_WALK1,
          walk2: FOX_UP_WALK2,
          walk3: FOX_UP_WALK3
        },
        makeBackQuadLegs,
        'o',
        'O',
        'k',
        sideSpecs.hearth_fox.frames.sleep
      )
    },

    timber_beaver: {
      down: buildQuadDirSet(
        {
          idle0: BEAVER_DOWN_IDLE0,
          idle1: BEAVER_DOWN_IDLE1,
          walk0: BEAVER_DOWN_WALK0,
          walk1: BEAVER_DOWN_WALK1,
          walk2: BEAVER_DOWN_WALK2,
          walk3: BEAVER_DOWN_WALK3
        },
        makeFrontQuadLegs,
        'b',
        'B',
        'd',
        sideSpecs.timber_beaver.frames.sleep
      ),
      up: buildQuadDirSet(
        {
          idle0: BEAVER_UP_IDLE0,
          idle1: BEAVER_UP_IDLE1,
          walk0: BEAVER_UP_WALK0,
          walk1: BEAVER_UP_WALK1,
          walk2: BEAVER_UP_WALK2,
          walk3: BEAVER_UP_WALK3
        },
        makeBackQuadLegs,
        'b',
        'B',
        'd',
        sideSpecs.timber_beaver.frames.sleep
      )
    },

    quarry_golem: {
      down: {
        idle0: GOLEM_DOWN_IDLE0,
        idle1: GOLEM_DOWN_IDLE1,
        walk0: GOLEM_DOWN_WALK0,
        walk1: GOLEM_DOWN_WALK1,
        walk2: GOLEM_DOWN_WALK2,
        walk3: GOLEM_DOWN_WALK3,
        sleep: sideSpecs.quarry_golem.frames.sleep
      },
      up: {
        idle0: GOLEM_UP_IDLE0,
        idle1: GOLEM_UP_IDLE1,
        walk0: GOLEM_UP_WALK0,
        walk1: GOLEM_UP_WALK1,
        walk2: GOLEM_UP_WALK2,
        walk3: GOLEM_UP_WALK3,
        sleep: sideSpecs.quarry_golem.frames.sleep
      }
    },

    dewdrop_frog: {
      down: {
        idle0: FROG_DOWN_IDLE0,
        idle1: FROG_DOWN_IDLE1,
        walk0: FROG_DOWN_HOP0,
        walk1: FROG_DOWN_HOP1,
        walk2: FROG_DOWN_HOP2,
        walk3: FROG_DOWN_HOP3,
        sleep: sideSpecs.dewdrop_frog.frames.sleep
      },
      up: {
        idle0: FROG_UP_IDLE0,
        idle1: FROG_UP_IDLE1,
        walk0: FROG_UP_HOP0,
        walk1: FROG_UP_HOP1,
        walk2: FROG_UP_HOP2,
        walk3: FROG_UP_HOP3,
        sleep: sideSpecs.dewdrop_frog.frames.sleep
      }
    },

    silver_heron: {
      down: {
        idle0: HERON_DOWN_IDLE0,
        idle1: HERON_DOWN_IDLE1,
        walk0: HERON_DOWN_WALK0,
        walk1: HERON_DOWN_WALK1,
        walk2: HERON_DOWN_WALK2,
        walk3: HERON_DOWN_WALK3,
        sleep: sideSpecs.silver_heron.frames.sleep
      },
      up: {
        idle0: HERON_UP_IDLE0,
        idle1: HERON_UP_IDLE1,
        walk0: HERON_UP_WALK0,
        walk1: HERON_UP_WALK1,
        walk2: HERON_UP_WALK2,
        walk3: HERON_UP_WALK3,
        sleep: sideSpecs.silver_heron.frames.sleep
      }
    },

    rune_owl: {
      down: sideSpecs.rune_owl.frames,
      up: {
        idle0: OWL_UP_IDLE0,
        idle1: OWL_UP_IDLE1,
        walk0: OWL_UP_FLY0,
        walk1: OWL_UP_FLY1,
        walk2: OWL_UP_FLY2,
        walk3: OWL_UP_FLY3,
        sleep: sideSpecs.rune_owl.frames.sleep
      }
    },

    mini_rift_fiend: {
      down: sideSpecs.mini_rift_fiend.frames,
      up: {
        idle0: RIFT_UP_A,
        idle1: RIFT_UP_B,
        walk0: RIFT_UP_B,
        walk1: RIFT_UP_A,
        walk2: RIFT_UP_C,
        walk3: RIFT_UP_A,
        sleep: sideSpecs.mini_rift_fiend.frames.sleep
      }
    },

    slayer_imp: {
      down: sideSpecs.slayer_imp.frames,
      up: {
        idle0: IMP_UP_B,
        idle1: IMP_UP_A,
        walk0: IMP_UP_A,
        walk1: IMP_UP_B,
        walk2: IMP_UP_C,
        walk3: IMP_UP_B,
        sleep: sideSpecs.slayer_imp.frames.sleep
      }
    },

    forge_sprite: {
      down: sideSpecs.forge_sprite.frames,
      up: {
        idle0: SPRITE_UP_A,
        idle1: SPRITE_UP_B,
        walk0: SPRITE_UP_B,
        walk1: SPRITE_UP_C,
        walk2: SPRITE_UP_A,
        walk3: SPRITE_UP_B,
        sleep: sideSpecs.forge_sprite.frames.sleep
      }
    }
  };
}
