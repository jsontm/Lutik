import type { MountId } from '@lutik/shared';
import type { SpriteView5 } from './directionalFacing';

export type MountStrideFrame = 0 | 1 | 2 | 3;

function mapTemplate(rows: string[], map: Record<string, string>): string[] {
  return rows.map((row) => {
    let out = '';
    for (let i = 0; i < row.length; i++) {
      const ch = row[i];
      out += map[ch] ?? ch;
    }
    return out.length === 24 ? out : out.padEnd(24, '.').slice(0, 24);
  });
}

// ====================================================================================================
// 1. QUADRUPED STEEDS (meadow_pony, iron_ram, frost_stag, arena_charger) — 24x18 5-View + 4-Frame Gallop!
// Tokens: B=coat, D=shaded coat, M=mane/horn/crest, S=saddle, T=saddle trim, E=eye, H=hoof, W=muzzle/highlight
// ====================================================================================================
const QUAD_MOUNT_TOKENS: Record<
  'meadow_pony' | 'iron_ram' | 'frost_stag' | 'arena_charger',
  Record<string, string>
> = {
  meadow_pony: { B: 'b', D: 'B', M: 'm', S: 'r', T: 'y', E: 'k', H: 'd', W: 'M', K: 'k' },
  iron_ram: { B: 'w', D: 'W', M: 'y', S: 'r', T: 'o', E: 'k', H: 'd', W: 's', K: 'o' },
  frost_stag: { B: 'w', D: 's', M: 'c', S: 'b', T: 'y', E: 'k', H: 'C', W: 'C', K: 'b' },
  arena_charger: { B: 'w', D: 's', M: 'r', S: 'r', T: 'y', E: 'k', H: 'S', W: 'Y', K: 'k' }
};

function buildQuadMountRows(
  mountId: 'meadow_pony' | 'iron_ram' | 'frost_stag' | 'arena_charger',
  view: Exclude<SpriteView5, 'side'>,
  frame: MountStrideFrame
): string[] {
  const stepL = frame === 0;
  const stepR = frame === 2;
  const bob = frame === 1 || frame === 3;
  const hasHorns = mountId === 'iron_ram' || mountId === 'frost_stag';
  const crestDown = hasHorns ? '.......M......M.........' : '.........MMMM...........';
  const crestDown2 = hasHorns ? '......MM.BBBB.MM........' : '........MMBBMM..........';

  let rows: string[];
  if (view === 'down') {
    const legRows = stepL
      ? [
          '........DD..DD..........',
          '........BB..HH..........',
          '........HH..KK..........',
          '........KK..............'
        ]
      : stepR
        ? [
            '........DD..DD..........',
            '........HH..BB..........',
            '........KK..HH..........',
            '............KK..........'
          ]
        : [
            '........DD..DD..........',
            '........BB..BB..........',
            '........HH..HH..........',
            '........KK..KK..........'
          ];
    rows = [
      '........................',
      '........................',
      '........................',
      '........SSSSSS..........',
      '.......SSTTTTSS.........',
      '.......DBBBBBBD.........',
      crestDown,
      crestDown2,
      '.......DBBBBBBD.........',
      '.......BEBBBBED.........',
      '.......DBBBBBBD.........',
      '........BWWWWB..........',
      '........DBBBBD..........',
      ...legRows,
      '........................'
    ];
  } else if (view === 'up') {
    const wag = stepL ? -1 : stepR ? 1 : 0;
    const tailRow1 = wag < 0 ? '.........MMBBBB.........' : wag > 0 ? '..........BBBBMM........' : '.........BBMMBB.........';
    const tailRow2 = wag < 0 ? '........MMMBBBBD........' : wag > 0 ? '........DBBBMMMD........' : '........DBBMMBBD........';
    const legRows = stepL
      ? [
          '........DD..DD..........',
          '........BB..HH..........',
          '........HH..KK..........',
          '........KK..............'
        ]
      : stepR
        ? [
            '........DD..DD..........',
            '........HH..BB..........',
            '........KK..HH..........',
            '............KK..........'
          ]
        : [
            '........DD..DD..........',
            '........BB..BB..........',
            '........HH..HH..........',
            '........KK..KK..........'
          ];
    rows = [
      '........................',
      hasHorns ? '.......M......M.........' : '..........MM............',
      hasHorns ? '......MM.MMMM.MM........' : '.........MMMM...........',
      '........DBBBBD..........',
      '.......DBBBBBBD.........',
      '.......DSSSSSSD.........',
      '......DSSTTTTSSD........',
      '......DBBBBBBBBD........',
      '......DBBBBBBBBD........',
      tailRow1,
      tailRow2,
      '........DDMMDD..........',
      '.........DMMD...........',
      ...legRows,
      '........................'
    ];
  } else if (view === 'down_diag') {
    // 3/4 Front SE/SW: angled equine/ram/stag body with chest & snout turned forward-right!
    const legs = stepL
      ? [
          '.....DD.BB...BB.DD......',
          '....DD..HH....BB.HH.....',
          '....HH..KK....HH..KK....',
          '....KK........KK........'
        ]
      : stepR
        ? [
            '.....BB.DD...DD.BB......',
            '....BB..HH...HH..BB.....',
            '....HH..KK...KK..HH.....',
            '....KK...........KK.....'
          ]
        : [
            '......DD.BB..BB.DD......',
            '......DD.BB..BB.DD......',
            '......HH.HH..HH.HH......',
            '......KK.KK..KK.KK......'
          ];
    rows = [
      '........................',
      hasHorns ? '............M..M........' : '.............MM.........',
      hasHorns ? '...........MMBBMM.......' : '............MBBM........',
      '............BBBBBD......',
      '...........MBEBBED......',
      '...........MBBBBBW......',
      '....MM....MMBBBBW.......',
      '...MMM.DDSSSSSSD........',
      '..MMM.DBBSSTTSSBBD......',
      '.....DBBBBBBBBBBBBD.....',
      '.....DBBBBBBBBBBBBD.....',
      '......DDBBBBBBBBDD......',
      '.......DDBBBBBBDD.......',
      ...legs,
      '........................'
    ];
  } else {
    // 3/4 Back NE/NW: hind rump & tail closer on rear-left, saddle mid, neck & crest receding NE!
    const legs = stepL
      ? [
          '.....BB.DD...DD.BB......',
          '.....BB.HH....DD.HH.....',
          '.....HH.KK....HH........',
          '.....KK.................'
        ]
      : stepR
        ? [
            '.....DD.BB...BB.DD......',
            '.....HH.BB....HH.DD.....',
            '........HH.......HH.....',
            '........KK..............'
          ]
        : [
            '......BB.DD..DD.BB......',
            '......BB.DD..DD.BB......',
            '......HH.HH..HH.HH......',
            '......KK.KK.............'
          ];
    rows = [
      '........................',
      hasHorns ? '............M..M........' : '.............MM.........',
      hasHorns ? '...........MMBBMM.......' : '............MBBM........',
      '...........MBBBBB.......',
      '...........MBBBBBD......',
      '..........MMBBBBBW......',
      '....MM...MMBBBBBD.......',
      '...MMM.DDSSSSSSD........',
      '..MMM.DBBSSTTSSBBD......',
      '..MM..DBBBBBBBBBBBD.....',
      '......DBBBBBBBBBBBD.....',
      '......DDBBBBBBBBDD......',
      '.......DDBBBBBBDD.......',
      ...legs,
      '........................'
    ];
  }

  if (bob) {
    // Subtle 1px gallop compression on mid-passing frames
    rows = ['........................', ...rows.slice(0, 17)];
  }
  return mapTemplate(rows, QUAD_MOUNT_TOKENS[mountId]);
}

// ====================================================================================================
// 2. SUNRUNNER STRIDER (Avian Biped Desert Mount) — 24x18 5-View + 4-Frame Sprint!
// Palette: y=gold, Y=amber, c=cream plume, o=orange beak/legs, r=scarlet saddle, t=teal trim, k=eye, w=white
// ====================================================================================================
function buildStriderMountRows(view: Exclude<SpriteView5, 'side'>, frame: MountStrideFrame): string[] {
  const stepL = frame === 0;
  const stepR = frame === 2;
  const legs =
    view === 'down' || view === 'up'
      ? stepL
        ? [
            '.........o....o.........',
            '.........o....oo........',
            '.........o..............',
            '........oo..............'
          ]
        : stepR
          ? [
              '.........o....o.........',
              '........oo....o.........',
              '..............o.........',
              '..............oo........'
            ]
          : [
              '.........o....o.........',
              '.........o....o.........',
              '........oo....oo........',
              '........oo....oo........'
            ]
      : stepL
        ? [
            '........o.....o.........',
            '.......o.......o........',
            '......oo.......oo.......',
            '.....oo........oo.......'
          ]
        : stepR
          ? [
              '.........o...o..........',
              '.........o...o..........',
              '........oo...oo.........',
              '.......oo.....oo........'
            ]
          : [
              '........o....o..........',
              '........o....o..........',
              '.......oo....oo.........',
              '......oo......oo........'
            ];

  if (view === 'down') {
    return [
      '........................',
      '..........cc............',
      '.........cyyc...........',
      '........ykyyky..........',
      '.........yooY...........',
      '.........oooo...........',
      '........YyyyyY..........',
      '.......YrtttrrY.........',
      '......YyyyyyyyyY........',
      '......YyyyyyyyyY........',
      '.......YYyyyyYY.........',
      '........YYYyyY..........',
      '.........o..o...........',
      ...legs,
      '........................'
    ];
  }
  if (view === 'up') {
    return [
      '........................',
      '..........cc............',
      '.........cyyc...........',
      '.........yyyy...........',
      '.........YyyY...........',
      '........YrrrrY..........',
      '.......YrtttrrY.........',
      '......YyyyyyyyyY........',
      '......cyyyyyyyyc........',
      '.....ccyyyyyyyycc.......',
      '......cYYyyyyYYc........',
      '........YYYyyY..........',
      '.........o..o...........',
      ...legs,
      '........................'
    ];
  }
  if (view === 'down_diag') {
    return [
      '........................',
      '.............cc.........',
      '............cyyc........',
      '............ykyyko......',
      '............yyyyooo.....',
      '.............yyY........',
      '....cc......yyyyY.......',
      '...cyyY.YYrrrryyy.......',
      '..cyyyYyyrrttrryyY......',
      '...YyyyyyyyyyyyyY.......',
      '....YYyyyyyyyyYY........',
      '......YYYyyYYY..........',
      '........o..o............',
      ...legs,
      '........................'
    ];
  }
  // up_diag
  return [
    '........................',
    '.............cc.........',
    '............cyyc........',
    '............yyyyoo......',
    '.............yyY........',
    '....cc.......yyY........',
    '...cyyY.....yyyyY.......',
    '..cyyyY.YYrrrryyy.......',
    '..cyyyYyyrrttrryyY......',
    '...YyyyyyyyyyyyyY.......',
    '....YYyyyyyyyyYY........',
    '......YYYyyYYY..........',
    '........o..o............',
    ...legs,
    '........................'
  ];
}

// ====================================================================================================
// 3. STARLIGHT REEF TURTLE (Giant Sea Turtle Mount) — 24x18 5-View + 4-Frame Flipper Glide!
// Palette: s=sky, S=deep blue, d=navy, g=emerald skin, G=dark green, y=gold rim, c=cyan rune, k=eye, w=glint
// ====================================================================================================
function buildTurtleMountRows(view: Exclude<SpriteView5, 'side'>, frame: MountStrideFrame): string[] {
  const stroke = frame === 0 || frame === 2;
  if (view === 'down') {
    return [
      '........................',
      '........................',
      '........................',
      '........ssssss..........',
      '......ssSccccSss........',
      '.....sSsySSSSysSs.......',
      '....sSsSSccccSSsSs......',
      '...sSSsSsySSysSsSSs.....',
      '...ddyyyyyyyyyyyydd.....',
      stroke ? '..GGgddddggggddddgGG....' : '...GGddddggggddddGG.....',
      stroke ? '.GGggGgggkggkgggGggGG...' : '..GGggGggkggkggGggGG....',
      '..GGG..gggggggg..GGG....',
      '........GGggGG..........',
      '.........GGGG...........',
      '........................',
      '........................',
      '........................',
      '........................'
    ];
  }
  if (view === 'up') {
    return [
      '........................',
      '........................',
      '..........gggg..........',
      '........ssssss..........',
      '......ssSccccSss........',
      '.....sSsySSSSysSs.......',
      '....sSsSSccccSSsSs......',
      '...sSSsSsySSysSsSSs.....',
      '...dSSsSSSSSSSSsSSd.....',
      stroke ? '..GGgyyyyyyyyyyyygGG....' : '...GGyyyyyyyyyyyyGG.....',
      stroke ? '.GGggddddddddddddggGG...' : '..GGgddddddddddddgGG....',
      '..GGG....GGGG....GGG....',
      '..........GG............',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................'
    ];
  }
  if (view === 'down_diag') {
    return [
      '........................',
      '........................',
      '........................',
      '........ssssss..........',
      '......ssSccccSss........',
      '.....sSsySSSSysSs.......',
      '....sSsSSccccSSsSs.ggg..',
      '...sSSsSsySSysSsSSgkggk.',
      '...dSSsSSSSSSSSsSSggggg.',
      '..ddyyyyyyyyyyyyyyGGgg..',
      '..GGddddddddddddddGGG...',
      stroke ? '..GGgggGG...GGgggGG.....' : '...GGggGG....GGggGG.....',
      stroke ? '.GGgggG......GgggGG.....' : '..GGgggG......GgggGG....',
      '..GGG..........GGG......',
      '........................',
      '........................',
      '........................',
      '........................'
    ];
  }
  // up_diag
  return [
    '........................',
    '........................',
    '.................ggg....',
    '........ssssss..gggg....',
    '......ssSccccSssgggg....',
    '.....sSsySSSSysSsGG.....',
    '....sSsSSccccSSsSs......',
    '...sSSsSsySSysSsSSs.....',
    '...dSSsSSSSSSSSsSSd.....',
    '..ddyyyyyyyyyyyyyyd.....',
    '..GGddddddddddddddGG....',
    stroke ? '..GGgggGG...GGgggGG.....' : '...GGggGG....GGggGG.....',
    stroke ? '.GGgggG......GgggGG.....' : '..GGgggG......GgggGG....',
    '..GGG..........GGG......',
    '........................',
    '........................',
    '........................',
    '........................'
  ];
}

// ====================================================================================================
// 4. WINGED DRAKES (rift_drake & magma_drake) — 24x18 5-View + 4-Frame Wingbeat Flight!
// Tokens: P=primary scale, D=dark scale, L=bright accent, R=glowing rune/vein, E=eye, K=pupil, S=saddle
// ====================================================================================================
const DRAKE_TOKENS: Record<'rift_drake' | 'magma_drake', Record<string, string>> = {
  rift_drake: { P: 'p', D: 'd', M: 'P', L: 'l', R: 'y', E: 'y', K: 'k', S: 'c' },
  magma_drake: { P: 'D', D: 'd', M: 'O', L: 'y', R: 'o', E: 'y', K: 'k', S: 'r' }
};

function buildDrakeMountRows(
  mountId: 'rift_drake' | 'magma_drake',
  view: Exclude<SpriteView5, 'side'>,
  frame: MountStrideFrame
): string[] {
  const wingDown = frame === 1 || frame === 2;
  let rows: string[];
  if (view === 'down') {
    rows = wingDown
      ? [
          '........................',
          '........L....L..........',
          '.......LPP..PPL.........',
          '........PPPPPP..........',
          '........PEKKEP..........',
          '....DD..PPSSPP..DD......',
          '..DDPPMMPPRRPPMPPDD.....',
          '.DPPPPMMPPPPPPMMPPPD....',
          '..DDPP..PPRRPP..PPDD....',
          '...DD...DPPPPD...DD.....',
          '........DP..PD..........',
          '........LP..PL..........',
          '........LL..LL..........',
          '........................',
          '........................',
          '........................',
          '........................',
          '........................'
        ]
      : [
          '..LL..............LL....',
          '.LPPP...L....L...PPPL...',
          '..LPPP.LPP..PPL.PPPL....',
          '...DPPMMPPPPPPMMPPD.....',
          '....DDPPPEKKEPPPDD......',
          '........PPSSPP..........',
          '.......PPPRRPPP.........',
          '.......PPPPPPPP.........',
          '........PPRRPP..........',
          '........DPPPPD..........',
          '........DP..PD..........',
          '........LP..PL..........',
          '........LL..LL..........',
          '........................',
          '........................',
          '........................',
          '........................',
          '........................'
        ];
  } else if (view === 'up') {
    rows = wingDown
      ? [
          '........................',
          '........L....L..........',
          '.......LPP..PPL.........',
          '........PPPPPP..........',
          '.......DPPSSRPD.........',
          '...DD..DPPRRPPD..DD.....',
          '..DPPMMPPPPPPPPMMPPD....',
          '.DPPPPMMPPRRPPMMPPPPD...',
          '..DDPP..DPPPPD..PPDD....',
          '........DDPPDD..........',
          '.........DPPD...........',
          '..........LR............',
          '..........LL............',
          '........................',
          '........................',
          '........................',
          '........................',
          '........................'
        ]
      : [
          '..LL..............LL....',
          '.LPPP...L....L...PPPL...',
          '..LPPP.LPP..PPL.PPPL....',
          '...DPPMMPPPPPPMMPPD.....',
          '....DDPPPSSSSPPPDD......',
          '.......DPPRRPPD.........',
          '.......PPPPPPPP.........',
          '........PPRRPP..........',
          '........DPPPPD..........',
          '.........DPPD...........',
          '.........DRRD...........',
          '..........LR............',
          '..........LL............',
          '........................',
          '........................',
          '........................',
          '........................',
          '........................'
        ];
  } else if (view === 'down_diag') {
    rows = wingDown
      ? [
          '........................',
          '................LL......',
          '...............LPPP.....',
          '....LPP........PEKPP....',
          '...LPPPMM.....DPPPPPP...',
          '..LPPPPMMM...DPPPPRL....',
          '..L..DPPMMPPDPPPP.......',
          '.LPM..DDPPSSSSPPP.......',
          '..MMDDDDPPPPPPPPP.......',
          '...DMMMMRPPPPPPP........',
          '.....DDMMPPPPDD.........',
          '.......DP...DP..........',
          '.......LP...LP..........',
          '.......LL...LL..........',
          '........................',
          '........................',
          '........................',
          '........................'
        ]
      : [
          '.....LM.................',
          '....LPMM........LL......',
          '...LPPMMM......LPPP.....',
          '..LPPMMMM......PEKPP....',
          '...MMMPPMM....DPPPPPP...',
          '....MMPPPPM..DPPPPRL....',
          '..L..DPPMMPPDPPPP.......',
          '.LPM..DDPPSSSSPPP.......',
          '..MMDDDDPPPPPPPPP.......',
          '...DMMMMRPPPPPPP........',
          '.....DDMMPPPPDD.........',
          '.......DP...DP..........',
          '.......LP...LP..........',
          '.......LL...LL..........',
          '........................',
          '........................',
          '........................',
          '........................'
        ];
  } else {
    // up_diag
    rows = wingDown
      ? [
          '........................',
          '...............LL.......',
          '..............LPPP......',
          '....LPP.......PPPPPP....',
          '...LPPPMM....DPPPPRL....',
          '..LPPPPMMM..DPPPP.......',
          '..L..DPPMMPPDPPPP.......',
          '.LPM..DDPPSSSSPPP.......',
          '..MMDDDDPPPPPPPPP.......',
          '...DMMMMRPPPPPPP........',
          '.....DDMMPPPPDD.........',
          '.......DP...DP..........',
          '.......LP...LP..........',
          '.......LL...LL..........',
          '........................',
          '........................',
          '........................',
          '........................'
        ]
      : [
          '.....LM.................',
          '....LPMM.......LL.......',
          '...LPPMMM.....LPPP......',
          '..LPPMMMM.....PPPPPP....',
          '...MMMPPMM...DPPPPRL....',
          '....MMPPPPM.DPPPP.......',
          '..L..DPPMMPPDPPPP.......',
          '.LPM..DDPPSSSSPPP.......',
          '..MMDDDDPPPPPPPPP.......',
          '...DMMMMRPPPPPPP........',
          '.....DDMMPPPPDD.........',
          '.......DP...DP..........',
          '.......LP...LP..........',
          '.......LL...LL..........',
          '........................',
          '........................',
          '........................',
          '........................'
        ];
  }
  return mapTemplate(rows, DRAKE_TOKENS[mountId]);
}

/**
 * Generates crisp 24x18 pixel-art rows for any non-side view ('down', 'down_diag', 'up_diag', 'up')
 * and 4-frame gallop/flight/glide stride for all 8 mounts.
 */
export function buildDirectionalMountRows(
  mountId: MountId,
  view: Exclude<SpriteView5, 'side'>,
  frame: MountStrideFrame
): string[] {
  if (mountId === 'reef_turtle') {
    return buildTurtleMountRows(view, frame);
  }
  if (mountId === 'sand_strider') {
    return buildStriderMountRows(view, frame);
  }
  if (mountId === 'rift_drake' || mountId === 'magma_drake') {
    return buildDrakeMountRows(mountId, view, frame);
  }
  return buildQuadMountRows(mountId, view, frame);
}
