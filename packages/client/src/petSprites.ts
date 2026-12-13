import type { PetId } from '@lutik/shared';
import { applyPixelOutline, bakeSprite, type Palette } from './pixelArt';

interface PetSpriteSpec {
  rows: string[];
  palette: Palette;
}

const PET_SPRITE_SPECS: Record<PetId, PetSpriteSpec> = {
  // 1. Valen Pup — Adorable golden village retriever pup with red neckerchief & wagging tail
  valen_pup: {
    palette: {
      g: '#f5be5b',
      G: '#d48d30',
      d: '#8c5519',
      c: '#fff2cc',
      r: '#e0483e',
      k: '#1c1510',
      n: '#2b1d14'
    },
    rows: [
      '................',
      '................',
      '................',
      '....GG....GG....',
      '...GggGggGggG...',
      '...dggggggggd...',
      '...ggkggggkgg...',
      '...gggcnncggg...',
      '....ggccccgg....',
      '....rrrrrrrr....',
      '..g.gggggggg....',
      '.ggGggggggggG...',
      '..Ggggggggggg...',
      '...gGgg..gGgg...',
      '...dd....dd.....',
      '................'
    ]
  },

  // 1b. Wheaten Terrier — Fluffy honey-cream Soft Coated Wheaten Terrier with bearded muzzle, floppy ears & jaunty upright tail
  wheaten_terrier: {
    palette: {
      c: '#fff7e2',
      w: '#f0d8a5',
      h: '#d8b474',
      s: '#b0884a',
      d: '#86622e',
      k: '#1e1612',
      g: '#22c55e'
    },
    rows: [
      '................',
      '................',
      '.....ccwcc......',
      '...ddwwcwwdd....',
      '..dhhcwwwchhd...',
      '..dhwkwcwkwhd...',
      '...hwwckcwwh....',
      '...hccwwwcch....',
      '....hhccchh.....',
      '.cc..ggggg......',
      '.wwhwwwwwwh.....',
      '..hwwwwwwwwh....',
      '...hwwhhwwh.....',
      '...hhw..whh.....',
      '...ss....ss.....',
      '................'
    ]
  },

  // 1c. Balinese Cat — Graceful seal-point longhair with ivory coat, chocolate mask/points, sapphire eyes & plumed tail
  balinese_cat: {
    palette: {
      c: '#fdf6e7',
      m: '#e5d4b8',
      b: '#73503b',
      d: '#493022',
      e: '#38bdf8',
      E: '#1e40af'
    },
    rows: [
      '................',
      '................',
      '...dd......dd...',
      '...dbd....dbd...',
      '...cdbbbbbbdc...',
      '...cbeEddEebc...',
      '....cbddddbc....',
      '....ccbbbbcc....',
      '.dd..cccccc.....',
      '.dbb.cmccmc.....',
      '.dbmccccccmc....',
      '..bmccccccccm...',
      '...mccccccccm...',
      '....mm....mm....',
      '....dd....dd....',
      '................'
    ]
  },

  // 1d. Orange Cat — Cheerful ginger marmalade tabby with tabby forehead stripes, emerald eyes, pink nose & white mittens
  orange_cat: {
    palette: {
      o: '#f59233',
      O: '#cf6818',
      s: '#a6470c',
      w: '#fff3dc',
      p: '#f4a3a8',
      g: '#84cc16',
      k: '#1c140e'
    },
    rows: [
      '................',
      '................',
      '....o......o....',
      '...opo....opo...',
      '...oossoossoo...',
      '...oogkookgoo...',
      '...ooowppwooo...',
      '....oowwwwoo....',
      '..s..oowwoo.....',
      '.oo.OowwwwoO....',
      '.soOosooowwoO...',
      '..oOosooosooO...',
      '...OooooooooO...',
      '....oo....oo....',
      '....ww....ww....',
      '................'
    ]
  },

  // 1e. Cornish Rex — Tuxedo black-and-white curly coat, oversized wide-set bat ears, yellow-green eyes & white bib
  cornish_rex: {
    palette: {
      B: '#161416',
      b: '#2c282b',
      h: '#4e484d',
      a: '#b68d58',
      p: '#8c663c',
      y: '#c8da52',
      k: '#0c0b0c',
      w: '#faf7f2',
      c: '#dfd9cf'
    },
    rows: [
      '................',
      '..BB........BB..',
      '..BaB......BaB..',
      '..BpaBbbbbBapB..',
      '...BBbhbbhbBB...',
      '...bbykbbkybb...',
      '...bbwwBBwwbb...',
      '....bwwbbwwb....',
      '.B...cwwwwc.....',
      '.b..bwwwwwwb....',
      '.b.BbhwwwwhbB...',
      '..bBbhbcwbhbB...',
      '...BbhbbbbhbB...',
      '....bb....bb....',
      '....ww....ww....',
      '................'
    ]
  },

  // 2. Silver Heron — Graceful lakeside azure-white heron with golden beak & crest
  silver_heron: {
    palette: {
      w: '#f1f5f9',
      s: '#cbd5e1',
      b: '#38bdf8',
      B: '#0284c7',
      y: '#facc15',
      o: '#ea580c',
      k: '#0f172a'
    },
    rows: [
      '................',
      '.......bB.......',
      '......wwwb......',
      '......wkwwyy....',
      '.......wwwyy....',
      '.......ww.......',
      '......www.......',
      '....wwssww......',
      '...wbbssbww.....',
      '..wBbbssbbw.....',
      '...wwwwwww......',
      '.....ssss.......',
      '......oo........',
      '.....o..o.......',
      '....oo..oo......',
      '................'
    ]
  },

  // 3. Timber Beaver — Plucky forest beaver with buck teeth & flat crosshatched tail
  timber_beaver: {
    palette: {
      b: '#9a5b2c',
      B: '#6e3c19',
      d: '#47250e',
      t: '#d6a465',
      w: '#ffffff',
      k: '#1c140e',
      g: '#4ade80'
    },
    rows: [
      '................',
      '................',
      '................',
      '.....BB..BB.....',
      '....BbbbbbbB....',
      '....bbkbbkbb....',
      '....bbtddtbb....',
      '....bbtwwtbb....',
      '...BbbbbbbbbB...',
      '.ddBbbttttbbB...',
      'dBddbbttttbbb...',
      '.ddBbbbbbbbbB...',
      '...BBbb..bbBB...',
      '...dd......dd...',
      '................',
      '................'
    ]
  },

  // 4. Pebble Golem — Tiny living Ironpeak runestone companion with glowing orange eyes
  quarry_golem: {
    palette: {
      s: '#94a3b8',
      S: '#64748b',
      d: '#334155',
      o: '#fb923c',
      y: '#fde047',
      k: '#0f172a'
    },
    rows: [
      '................',
      '................',
      '.....sssss......',
      '....sSSSSSs.....',
      '...sSSooSSSs....',
      '...SSoyySoSS....',
      '..ssSSSSSSSss...',
      '..sSsdSSdsSSs...',
      '..sSsSSSSsSSs...',
      '..ddSsoosSdd....',
      '....sSSSSSs.....',
      '....sSSdSSs.....',
      '....dSS.SSd.....',
      '....ddd.ddd.....',
      '................',
      '................'
    ]
  },

  // 5. Ember Hearth Fox — Warm russet-orange ember fox with fluffy flame-tipped tail
  hearth_fox: {
    palette: {
      o: '#ff7043',
      O: '#d84315',
      y: '#fde047',
      w: '#fff7ed',
      k: '#1c1410'
    },
    rows: [
      '................',
      '................',
      '....oo....oo....',
      '...oOwo..owOo...',
      '...oooooooooo...',
      '...ookoookooo...',
      '...oowwkkwwoo...',
      '....ooowwooo....',
      '.yy..oooooo.....',
      'yooOooooowwo....',
      '.yOOooooowwo....',
      '..Oooooooooo....',
      '...oOo..oOo.....',
      '...kk....kk.....',
      '................',
      '................'
    ]
  },

  // 6. Mini Rift Fiend — Floating violet-starlight astral familiar with radiant halo
  mini_rift_fiend: {
    palette: {
      p: '#c084fc',
      P: '#7e22ce',
      d: '#3b0764',
      c: '#38bdf8',
      w: '#ffffff',
      y: '#fde047'
    },
    rows: [
      '.....yyyyyy.....',
      '................',
      '....PP....PP....',
      '...PppPPPPppP...',
      '...pppppppppp...',
      '..PppccppccppP..',
      '..PppcwppcwppP..',
      '...PppppppppP...',
      '..PPppddddppPP..',
      '.PppPppppppPppP.',
      '..PP.PppppP.PP..',
      '......PppP......',
      '.......PP.......',
      '......p..p......',
      '................',
      '................'
    ]
  },

  // 7. Crimson Slayer Imp — Horned obsidian-crimson hunter familiar with glowing eyes
  slayer_imp: {
    palette: {
      r: '#f43f5e',
      R: '#9f1239',
      d: '#18181b',
      w: '#e7e5e4',
      y: '#fde047',
      k: '#09090b'
    },
    rows: [
      '................',
      '...w........w...',
      '...ww......ww...',
      '....dRRRRRRd....',
      '...dRrrrrrrRd...',
      '...drrkrrkrrd...',
      '...drryrryrrd...',
      '....dRrrrrRd....',
      '..RRdRddddRdRR..',
      '.RrrdRrrrrRdrrR.',
      '..RR.dRrrRd.RR..',
      '.....dRrrRd.....',
      '....dd....dd....',
      '....kk....kk....',
      '................',
      '................'
    ]
  },

  // 8. Ember Forge Sprite — Glowing molten hearth flame spirit hovering with sparks
  forge_sprite: {
    palette: {
      y: '#fef08a',
      o: '#fb923c',
      r: '#ea580c',
      d: '#7c2d12',
      k: '#1c100a'
    },
    rows: [
      '................',
      '.......y........',
      '......oyo.......',
      '.....ooyoo......',
      '....royyyor.....',
      '....rokykor.....',
      '...drooyoord....',
      '...drrooorrd....',
      '....drroord.....',
      '....ddrrrdd.....',
      '.....ddddd......',
      '....o..d..o.....',
      '.......o........',
      '................',
      '................',
      '................'
    ]
  },

  // 9. Dewdrop Alchemy Frog — Cheerful emerald apothecary frog with a leaf sprout crown
  dewdrop_frog: {
    palette: {
      g: '#4ade80',
      G: '#16a34a',
      d: '#14532d',
      c: '#dcfce7',
      y: '#fde047',
      k: '#0f172a',
      p: '#f472b6'
    },
    rows: [
      '................',
      '................',
      '......gG........',
      '.....ggG........',
      '....yg..gy......',
      '...ykGggGky.....',
      '...gggggggg.....',
      '...gpggggpg.....',
      '...GggccggG.....',
      '..GGgccccgGG....',
      '..gGgccccgGg....',
      '...GGggggGG.....',
      '...Ggg..ggG.....',
      '..ddd....ddd....',
      '................',
      '................'
    ]
  },

  // 10. Astral Rune Owl — Velvet violet owl with glowing cyan rune eyes & starry belly
  rune_owl: {
    palette: {
      p: '#a78bfa',
      P: '#6d28d9',
      d: '#3b0764',
      c: '#38bdf8',
      w: '#e0e7ff',
      y: '#facc15',
      k: '#0f172a'
    },
    rows: [
      '................',
      '................',
      '...PP....PP.....',
      '...PppPPppP.....',
      '...pppppppp.....',
      '...pckppkcp.....',
      '...pppyyppp.....',
      '..PPppwwppPP....',
      '..PpPwwwwPpP....',
      '..PpPwcpwPpP....',
      '..PPppwwppPP....',
      '...PppppppP.....',
      '....dPppPd......',
      '....yy..yy......',
      '................',
      '................'
    ]
  }
};

const petCanvasCache = new Map<PetId, HTMLCanvasElement>();
const petUrlCache = new Map<PetId, string>();

export function getPetSpriteCanvas(petId: PetId): HTMLCanvasElement {
  let cached = petCanvasCache.get(petId);
  if (!cached) {
    const spec = PET_SPRITE_SPECS[petId] ?? PET_SPRITE_SPECS.valen_pup;
    cached = bakeSprite(spec.rows, spec.palette);
    applyPixelOutline(cached, '#140f0c');
    petCanvasCache.set(petId, cached);
  }
  return cached;
}

export function getPetSpriteDataUrl(petId: PetId): string {
  let cached = petUrlCache.get(petId);
  if (!cached) {
    cached = getPetSpriteCanvas(petId).toDataURL('image/png');
    petUrlCache.set(petId, cached);
  }
  return cached;
}
