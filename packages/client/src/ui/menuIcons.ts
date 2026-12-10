import { applyPixelOutline, bakeSprite, type Palette } from '../pixelArt';

export type MenuIconKey =
  | 'character'
  | 'inventory'
  | 'talents'
  | 'spells'
  | 'skills'
  | 'slayer'
  | 'world_map'
  | 'pets'
  | 'mount'
  | 'quests'
  | 'forge'
  | 'bank'
  | 'party'
  | 'guild'
  | 'friends'
  | 'trade'
  | 'inspect'
  | 'codex'
  | 'chat'
  | 'settings'
  | 'heroes';

interface SpriteSpec {
  rows: string[];
  palette: Palette;
}

const MENU_ICON_SPECS: Record<MenuIconKey, SpriteSpec> = {
  // 1. Character — Knight Helmet with Crimson Plume & Gold Visor (OSRS Worn Equipment feel)
  character: {
    palette: {
      r: '#e04f44',
      R: '#9e2620',
      s: '#d8e0ea',
      S: '#9aa7b8',
      d: '#5c6675',
      g: '#f5c85c',
      G: '#b38226',
      k: '#1c1510'
    },
    rows: [
      '......rrR.......',
      '.....rrrRR......',
      '....rrRssS......',
      '.....ssssSS.....',
      '....ssgSSSdS....',
      '...sssgSSSSdd...',
      '...sSSgSSSddd...',
      '...sggggggGdd...',
      '...skkkGkkkdd...',
      '...sSSkGkSSdd...',
      '....SSkGkSdd....',
      '....SSSGSSdd....',
      '...gSSSSSSddg...',
      '..ggGSSSSddGgg..',
      '....gggggggg....',
      '................'
    ]
  },

  // 2. Bag — Classic OSRS Brown Leather Adventurer Backpack with Brass Clasp
  inventory: {
    palette: {
      l: '#c48446',
      L: '#9a5d29',
      d: '#693c17',
      D: '#46260d',
      g: '#f5cc62',
      G: '#b58424',
      t: '#e6b272'
    },
    rows: [
      '................',
      '.....LLLLLL.....',
      '....LLddddLL....',
      '...lLL....LLd...',
      '...llllllllLd...',
      '..ltlllllllLLd..',
      '..ltllllllllLd..',
      '..lLLLLLLLLLLd..',
      '..lLddddddddLd..',
      '..lLLlggGllLLd..',
      '..lLLlggGllLLd..',
      '..lLLllllllLLd..',
      '..lLLllllllLLd..',
      '...DLLLLLLLLD...',
      '....DDDDDDDD....',
      '................'
    ]
  },

  // 3. Talents — Radiant Golden RPG Star Crest
  talents: {
    palette: {
      w: '#fff9d6',
      y: '#ffd954',
      g: '#f0ab2e',
      G: '#b87214',
      r: '#ff6b4a'
    },
    rows: [
      '................',
      '.......y........',
      '......wyy.......',
      '......wyG.......',
      '.....wwygG......',
      '..yyyywyyggGG...',
      '...yywwrrygG....',
      '....yyrrygG.....',
      '.....yyygG......',
      '....yyygGGg.....',
      '....yygG.gG.....',
      '...yygG...gG....',
      '...yG......G....',
      '................',
      '................',
      '................'
    ]
  },

  // 4. Abilities — Royal Purple & Gold-Clasped Arcane Spellbook
  spells: {
    palette: {
      p: '#a864e8',
      P: '#7436b5',
      d: '#491d7a',
      g: '#f7cf63',
      G: '#b88422',
      c: '#72f0ff',
      w: '#e8feff',
      e: '#f2e6cc'
    },
    rows: [
      '................',
      '....ggggggggg...',
      '...gPPPPPPPPP...',
      '...gPpppppPPd...',
      '...gPppwppPPd...',
      '...gPpwcwpPPd...',
      '...gPppwppPPd...',
      '...gPpppppPPd...',
      '...gPPPPPPggd...',
      '...gPPpppPggd...',
      '...gPPPPPPPPd...',
      '...gddddddddG...',
      '...geeeeeeeeG...',
      '....ggggggggG...',
      '................',
      '................'
    ]
  },

  // 5. Skills — OSRS-Style Emerald/Gold/Crimson Stat Bars
  skills: {
    palette: {
      g: '#63e688',
      G: '#2ea353',
      y: '#ffd559',
      Y: '#c78c1e',
      r: '#ff7066',
      R: '#ba3229',
      s: '#c9bfa8',
      d: '#635a4b'
    },
    rows: [
      '................',
      '...........yy...',
      '...........yY...',
      '...........yY...',
      '...........yY...',
      '.......gg..yY...',
      '.......gG..yY...',
      '.......gG..yY...',
      '...rr..gG..yY...',
      '...rR..gG..yY...',
      '...rR..gG..yY...',
      '...rR..gG..yY...',
      '..ssssssssssss..',
      '..dddddddddddd..',
      '................',
      '................'
    ]
  },

  // 6. Quests — Iconic OSRS Blue & Gold 4-Point Quest Compass Star!
  quests: {
    palette: {
      b: '#5cd6ff',
      B: '#2898e0',
      d: '#155c9c',
      w: '#ebfbff',
      g: '#ffd863',
      G: '#b8821d'
    },
    rows: [
      '.......b........',
      '......wbB.......',
      '......wbB.......',
      '.....wwbBd......',
      '....gwwbBdg.....',
      '...gG.wbB.Gg....',
      '..wbbbwgBbBdd...',
      '.wwwbbbggBBddd..',
      '..wbbbwgBbBdd...',
      '...gG.bBB.Gg....',
      '....g.bBB.g.....',
      '......bBd.......',
      '......bBd.......',
      '......bBd.......',
      '.......d........',
      '................'
    ]
  },

  // 7. Forge — Blacksmith Iron Anvil & Glowing Ember Spark
  forge: {
    palette: {
      s: '#c9d2de',
      S: '#8894a6',
      d: '#4d5563',
      f: '#ff9638',
      y: '#ffe26a',
      h: '#a66832'
    },
    rows: [
      '................',
      '........y.......',
      '.......yfy..sS..',
      '........f..ssSS.',
      '..........h.SSd.',
      '.........hh.....',
      '..sssssssssss...',
      '.ssSSSSSSSSSSss.',
      '..ddSSSSSSSSdd..',
      '....ddSSSSdd....',
      '.....dSSSSd.....',
      '....ddSSSSdd....',
      '...ssssssssss...',
      '..dddddddddddd..',
      '................',
      '................'
    ]
  },

  // 8. Bank — Gold-Banded Oak Treasure Chest
  bank: {
    palette: {
      w: '#b87439',
      W: '#854d20',
      d: '#542d10',
      g: '#ffe066',
      G: '#c98e20',
      y: '#fff4b0'
    },
    rows: [
      '................',
      '................',
      '...gggggggggg...',
      '..gwwgwwwwgwwg..',
      '..gWWgWWWWgWWg..',
      '..gWWgWWWWgWWg..',
      '..gggggyyggggg..',
      '..gWWdgGGgdWWg..',
      '..gWWdggggdWWg..',
      '..gWWgWWWWgWWg..',
      '..gWWgWWWWgWWg..',
      '..gddgddddgddg..',
      '..GGGGGGGGGGGG..',
      '................',
      '................',
      '................'
    ]
  },

  // 9. Party — Crossed Steel Swords with Golden Crossguards
  party: {
    palette: {
      w: '#f0f6ff',
      s: '#b6c7db',
      S: '#6c7e96',
      g: '#ffd85c',
      G: '#b87f1e',
      b: '#4b9cff'
    },
    rows: [
      '................',
      '..ww........ww..',
      '..wsw......wsw..',
      '...wsw....wsw...',
      '....wsw..wsw....',
      '.....wsw.sw.....',
      '......wsww......',
      '.....swsws......',
      '....wsw.wsw.....',
      '...gsw...wsg....',
      '..gGg.....gGg...',
      '..bg.......gb...',
      '.bG.........Gb..',
      '................',
      '................',
      '................'
    ]
  },

  // 10. Guild — Royal Heraldic Crown Shield
  guild: {
    palette: {
      g: '#ffd860',
      G: '#b87f1c',
      r: '#d94862',
      R: '#8f243b',
      w: '#fff3c4'
    },
    rows: [
      '................',
      '....gggggggg....',
      '..ggRRRRRRRRgg..',
      '..gRrrRRRRrrRg..',
      '..gRrgrgrgrrRg..',
      '..gRrgggggrrRg..',
      '..gRrrwwwrrrRg..',
      '..gRrrrrrrrrRg..',
      '...gRrrrrrrRg...',
      '...gRRRRRRRRg...',
      '....gRRRRRRg....',
      '.....gRRRRg.....',
      '......gRRg......',
      '.......gg.......',
      '................',
      '................'
    ]
  },

  // 11. Drops — Faceted Sparkling Loot Diamond / Emerald
  codex: {
    palette: {
      w: '#e8fffb',
      c: '#63f5d4',
      C: '#25bd9f',
      d: '#137867',
      y: '#fff28a'
    },
    rows: [
      '................',
      '...........y....',
      '....cccccccc....',
      '...cwwccccCCc...',
      '..cwwccccccCCc..',
      '.ccccccccccccCd.',
      '.cCCCwwwwCCCCdd.',
      '..cCCCccCCCCdd..',
      '...cCCccCCCdd...',
      '....cCccCCdd....',
      '.....cccCdd.....',
      '......ccdd......',
      '.......dd.......',
      '................',
      '................',
      '................'
    ]
  },

  // 12. Chat — Parchment Speech Scroll with Ink & Crimson Seal
  chat: {
    palette: {
      p: '#f5e7c6',
      P: '#d9c393',
      d: '#9c8356',
      i: '#52402c',
      r: '#e04f44'
    },
    rows: [
      '................',
      '................',
      '..pppppppppppp..',
      '.ppPPPPPPPPPPpp.',
      '.pPPiiiiiiiiPPp.',
      '.pPPPPPPPPPPPPp.',
      '.pPPiiiiiiPPrrp.',
      '.pPPPPPPPPPPrrp.',
      '.pPPiiiiPPPPPPp.',
      '..ddddPPdddddd..',
      '.....pPP........',
      '....pPd.........',
      '...pd...........',
      '................',
      '................',
      '................'
    ]
  },

  // 13. Settings — Classic OSRS Silver Wrench & Brass Cog
  settings: {
    palette: {
      s: '#e2eaf2',
      S: '#99a8ba',
      d: '#586475',
      g: '#f5c85c',
      G: '#ab7a1d'
    },
    rows: [
      '................',
      '.......gg.......',
      '.....gGggGg.....',
      '....gGg..gGg....',
      '....gg.ss.gg....',
      '...gG.sSSs.Gg...',
      '....gg.ss.gg....',
      '....gGg..gGg....',
      '.....gGssGg.....',
      '......ssSd......',
      '.....ssSd.......',
      '....ssSd........',
      '...ssSd.........',
      '...sdd..........',
      '................',
      '................'
    ]
  },

  // 14. Heroes — Classic OSRS Oak Tavern Door & Crimson Exit/Switch Arrow
  heroes: {
    palette: {
      w: '#b8763e',
      W: '#854f22',
      d: '#543011',
      g: '#ffd860',
      r: '#ff6659',
      R: '#b82a20'
    },
    rows: [
      '................',
      '..dddddddd......',
      '..dwwwwWWd......',
      '..dwWWWWWd......',
      '..dwWWWWWd..r...',
      '..dwWWWWWd..rr..',
      '..dwWWgWWdrrrrr.',
      '..dwWWWWWdrrrrRr',
      '..dwWWWWWd..RR..',
      '..dwWWWWWd..R...',
      '..dwWWWWWd......',
      '..dwWWWWWd......',
      '..dWWWWWWd......',
      '..dddddddd......',
      '................',
      '................'
    ]
  },

  // 15. Slayer — Iconic OSRS Bone Skull pierced by a Crimson-Runed Slayer Blade
  slayer: {
    palette: {
      w: '#f5f2eb',
      b: '#d6cfc2',
      d: '#8c8376',
      k: '#1c1414',
      r: '#f43f5e',
      R: '#be123c',
      s: '#cbd5e1',
      g: '#facc15'
    },
    rows: [
      '.............ss.',
      '....wwwww...ss..',
      '...wwwwbbb.sr...',
      '..wwwwbbbbds....',
      '..wwkkwbbkkd....',
      '..wwkRwbbkRd....',
      '..wwwbbbbbb.....',
      '...wwbbkbbd.....',
      '....wbbbbd......',
      '...s.wkwk.......',
      '..gs..bdb.......',
      '.gRg............',
      '..g.............',
      '................',
      '................',
      '................'
    ]
  },

  // 16. World Map — Folded Parchment Realm Atlas with Emerald Lands, Azure Water & Red Waystone Pin
  world_map: {
    palette: {
      p: '#f2dfb3',
      P: '#d9bc7e',
      d: '#8c6b3b',
      g: '#59b859',
      G: '#35823d',
      b: '#38bdf8',
      r: '#ef4444',
      y: '#fde047'
    },
    rows: [
      '................',
      '.......rr.......',
      '......ryyr......',
      '..pppP.rr.Ppp...',
      '.pggPPd..dPggp..',
      '.pgGppdPPdpgGp..',
      '.pbbppdPPdppgp..',
      '.pbbppdggdppPp..',
      '.pPppPdGGdppPp..',
      '.pPggPdPPdbbpP..',
      '.pPGgPdPPdbbpP..',
      '.pPppPdPPdpppP..',
      '..ddddddddddd...',
      '................',
      '................',
      '................'
    ]
  },

  // 17. Follower Pets — Warm Golden Companion Paw Emblem
  pets: {
    palette: {
      y: '#fde68a',
      g: '#f5b041',
      G: '#c97b24',
      d: '#784212',
      r: '#fb7185'
    },
    rows: [
      '................',
      '................',
      '....gg....gg....',
      '...gygG..gygG...',
      '...gGGd..gGGd...',
      '.gg.dd....dd.gg.',
      'gygG........gygG',
      'gGGd..gggg..gGGd',
      '.dd..gyyygG..dd.',
      '....gyyrrggG....',
      '....gyrrrrgG....',
      '...gyyrrrrggG...',
      '...gGGGGGGGGd...',
      '....dddddddd....',
      '................',
      '................'
    ]
  },

  // 18. Friends — Twin Golden & Emerald Companion Silhouettes
  friends: {
    palette: {
      y: '#fef08a',
      g: '#facc15',
      G: '#ca8a04',
      d: '#713f12',
      e: '#6ee7b7',
      E: '#10b981',
      D: '#065f46'
    },
    rows: [
      '................',
      '................',
      '....gggg........',
      '...gyyyyg..eee..',
      '...gyyyyg.eEEee.',
      '....gggg..eEEEe.',
      '..gggggggg.eee..',
      '.gGGGGGGGGg.....',
      '.gGggGGggGgeee..',
      '.gGggggggGeEEEe.',
      '.gGGGGGGGGeeEEe.',
      '..dddddddd.DDD..',
      '................',
      '................',
      '................',
      '................'
    ]
  },

  // 19. Trade — Golden Balanced Merchant Scales
  trade: {
    palette: {
      y: '#fef9c3',
      g: '#facc15',
      G: '#ca8a04',
      d: '#78350f'
    },
    rows: [
      '................',
      '.......gg.......',
      '......gyyg......',
      '..gggggggggggg..',
      '..g..d.gg.d..g..',
      '.d...d.gg.d...d.',
      '.d..d..gg..d..d.',
      'gggggg.gg.gggggg',
      '.gGGg..gg..gGGg.',
      '..dd...gg...dd..',
      '.......gg.......',
      '......gGGg......',
      '....ggGGGGgg....',
      '...dddddddddd...',
      '................',
      '................'
    ]
  },

  // 20. Inspect — Sapphire-Lens Golden Magnifying Glass
  inspect: {
    palette: {
      w: '#f0f9ff',
      b: '#7dd3fc',
      B: '#0284c7',
      g: '#facc15',
      G: '#b45309',
      d: '#78350f'
    },
    rows: [
      '................',
      '....gggggg......',
      '...gbbwwbbg.....',
      '..gbwwbbbbbg....',
      '..gbwbbbbBBg....',
      '..gbbbbBBBBg....',
      '..gbbBBBBBBg....',
      '...gBBBBBBg.....',
      '....ggggggG.....',
      '.........gGG....',
      '..........gGG...',
      '...........gGG..',
      '............dd..',
      '................',
      '................',
      '................'
    ]
  },

  // 21. Mount — Chestnut Steed with Crimson Bridle & Golden Stirrup Crest
  mount: {
    palette: {
      c: '#d98a4a',
      C: '#a65d28',
      d: '#6b3612',
      m: '#3d1e0a',
      r: '#e04f44',
      g: '#facc15',
      w: '#fef9c3',
      k: '#1c1510'
    },
    rows: [
      '................',
      '.......mm.......',
      '......mCmm......',
      '.....mCCCm......',
      '....mCwkCCm.....',
      '...cCCCCrCm.....',
      '..ccCCCrggm.....',
      '..ccCCrrCCm.....',
      '....drCCCGm.....',
      '.....cCCCCm.....',
      '....cCCCCCCm....',
      '...cCCggggCCm...',
      '...cCCrrrrCCm...',
      '...CCdddddCC....',
      '....ddddddd.....',
      '................'
    ]
  }
};

const iconUrlCache = new Map<MenuIconKey, string>();

/**
 * Returns a crisp 16×16 pixel-art PNG data URL with a dark 1px RPG outline,
 * matching the exact 16-bit pixel art style of Lutik's sprites and tiles.
 */
export function getMenuIconDataUrl(key: MenuIconKey): string {
  const cached = iconUrlCache.get(key);
  if (cached) return cached;
  const spec = MENU_ICON_SPECS[key];
  const canvas = bakeSprite(spec.rows, spec.palette);
  applyPixelOutline(canvas, '#140f0a');
  const url = canvas.toDataURL('image/png');
  iconUrlCache.set(key, url);
  return url;
}
