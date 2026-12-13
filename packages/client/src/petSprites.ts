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
