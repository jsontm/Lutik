import { ITEM_TEMPLATES } from '@lutik/shared';
import { applyPixelOutline, makeCanvas, px } from './pixelArt';

function drawGoldPile24(): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Back coin stack
    px(ctx, 7, 10, '#c28b1f', 7, 3);
    px(ctx, 8, 9, '#f7d668', 5, 2);
    px(ctx, 9, 9, '#fff5b8', 2, 1);
    // Left coin stack
    px(ctx, 4, 14, '#a67216', 7, 4);
    px(ctx, 5, 13, '#e8b53a', 6, 3);
    px(ctx, 6, 13, '#fce37e', 4, 1);
    px(ctx, 5, 16, '#87580d', 6, 2);
    // Right front coins
    px(ctx, 11, 13, '#b57e1b', 8, 5);
    px(ctx, 12, 12, '#f5c94c', 7, 3);
    px(ctx, 13, 12, '#fff5b8', 4, 1);
    px(ctx, 12, 16, '#8f5f10', 7, 2);
    // Center gleaming front coin
    px(ctx, 8, 16, '#d99e26', 7, 4);
    px(ctx, 9, 15, '#ffe073', 5, 3);
    px(ctx, 10, 15, '#ffffff', 2, 1);
    // Crisp star glint
    px(ctx, 17, 7, '#fff7cc', 1, 3);
    px(ctx, 16, 8, '#fff7cc', 3, 1);
  });
  return applyPixelOutline(c, '#1c150f');
}

function drawHealthPotion24(): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Cork stopper
    px(ctx, 10, 3, '#b88454', 4, 3);
    px(ctx, 10, 3, '#d9a773', 2, 2);
    // Glass neck & rim
    px(ctx, 9, 6, '#d9e7f5', 6, 2);
    px(ctx, 10, 7, '#a8c2db', 4, 2);
    // Round crimson flask body
    px(ctx, 6, 9, '#b82525', 12, 10);
    px(ctx, 5, 11, '#b82525', 14, 7);
    px(ctx, 7, 19, '#851616', 10, 2);
    // Glowing ruby interior & liquid meniscus
    px(ctx, 7, 11, '#e63939', 10, 7);
    px(ctx, 7, 10, '#ff7a7a', 10, 2);
    px(ctx, 7, 17, '#991b1b', 10, 2);
    // Specular glass highlight
    px(ctx, 7, 11, '#ffffff', 2, 3);
    px(ctx, 8, 15, '#ffb3b3', 1, 2);
  });
  return applyPixelOutline(c, '#1c1414');
}

function drawManaPotion24(): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Cork stopper
    px(ctx, 10, 3, '#b88454', 4, 3);
    px(ctx, 10, 3, '#d9a773', 2, 2);
    // Glass neck
    px(ctx, 9, 6, '#d9e7f5', 6, 2);
    px(ctx, 10, 7, '#a8c2db', 4, 2);
    // Faceted teardrop sapphire body
    px(ctx, 8, 9, '#1f64b5', 8, 3);
    px(ctx, 6, 11, '#1f64b5', 12, 7);
    px(ctx, 5, 13, '#1a5296', 14, 4);
    px(ctx, 7, 18, '#133a6e', 10, 2);
    px(ctx, 9, 20, '#0f2d57', 6, 1);
    // Luminous cyan-blue liquid
    px(ctx, 7, 12, '#3490e6', 10, 5);
    px(ctx, 7, 11, '#7dd3fc', 10, 2);
    // Glass glint
    px(ctx, 7, 12, '#ffffff', 2, 3);
    px(ctx, 8, 16, '#bae6fd', 1, 1);
  });
  return applyPixelOutline(c, '#121824');
}

function drawStarlightStone24(): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Faceted vertical crystal spire
    px(ctx, 11, 3, '#e0faff', 2, 3);
    px(ctx, 9, 6, '#67e8f9', 6, 4);
    px(ctx, 7, 10, '#22b8cf', 10, 6);
    px(ctx, 8, 16, '#15829c', 8, 3);
    px(ctx, 10, 19, '#0e586e', 4, 2);
    // Bright facets & golden core star
    px(ctx, 9, 7, '#cffafe', 3, 7);
    px(ctx, 11, 10, '#fff7cc', 2, 4);
    px(ctx, 10, 11, '#fde047', 4, 2);
    px(ctx, 11, 11, '#ffffff', 2, 2);
    // Side sparkle
    px(ctx, 17, 6, '#fef08a', 1, 3);
    px(ctx, 16, 7, '#fef08a', 3, 1);
  });
  return applyPixelOutline(c, '#121c24');
}

function drawSafeCharm24(): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Top gold bail ring
    px(ctx, 10, 3, '#f5d269', 4, 3);
    px(ctx, 11, 4, '#241b12', 2, 1);
    // Crimson hanging cord
    px(ctx, 11, 6, '#d9483b', 2, 2);
    // Ornate octagonal warding medallion
    px(ctx, 7, 8, '#e5b94c', 10, 10);
    px(ctx, 6, 10, '#c99328', 12, 6);
    px(ctx, 8, 9, '#1f6e49', 8, 8);
    px(ctx, 9, 10, '#38b573', 6, 5);
    // Glowing emerald rune in center
    px(ctx, 11, 10, '#d9ffe8', 2, 6);
    px(ctx, 9, 12, '#a7f3d0', 6, 2);
    px(ctx, 11, 12, '#ffffff', 2, 2);
    // Silk tassel below
    px(ctx, 10, 18, '#e04f43', 4, 3);
    px(ctx, 11, 19, '#ff8f85', 2, 2);
  });
  return applyPixelOutline(c, '#1a1610');
}

function drawSword24(style: 'iron' | 'valen' | 'moonlit'): HTMLCanvasElement {
  const pal =
    style === 'moonlit'
      ? { edge: '#f5e8ff', mid: '#c084fc', dark: '#6b21a8', guard: '#e9d5ff', guardDark: '#9333ea', grip: '#2e1a47', pommel: '#fde047' }
      : style === 'valen'
        ? { edge: '#ffffff', mid: '#93c5fd', dark: '#3b6ca8', guard: '#f7d972', guardDark: '#b88322', grip: '#3b2416', pommel: '#60a5fa' }
        : { edge: '#ffffff', mid: '#dbe4f2', dark: '#8d9cb3', guard: '#f2ca5c', guardDark: '#a6741e', grip: '#4d301d', pommel: '#e8bc4f' };

  const c = makeCanvas(24, 24, (ctx) => {
    // Diagonal blade from top-right (19,3) down-left to (8,14)
    const width = style === 'moonlit' ? 4 : 3;
    for (let i = 0; i < 12; i++) {
      const bx = 18 - i;
      const by = 4 + i;
      px(ctx, bx, by, pal.edge, 1, 2);
      px(ctx, bx + 1, by, pal.mid, width - 2, 2);
      px(ctx, bx + width - 1, by + 1, pal.dark, 1, 2);
    }
    // Razor tip
    px(ctx, 19, 3, pal.edge, 2, 2);
    px(ctx, 18, 3, pal.edge, 2, 1);
    if (style === 'moonlit') {
      // Glowing lunar fuller dots
      px(ctx, 15, 7, '#ffffff', 1, 1);
      px(ctx, 12, 10, '#ffffff', 1, 1);
    }
    // Crossguard
    px(ctx, 5, 11, pal.guard, 3, 2);
    px(ctx, 7, 13, pal.guard, 3, 2);
    px(ctx, 9, 15, pal.guard, 3, 2);
    px(ctx, 11, 17, pal.guardDark, 2, 2);
    if (style === 'valen' || style === 'moonlit') {
      px(ctx, 4, 10, pal.guard, 2, 2);
      px(ctx, 12, 18, pal.guard, 2, 2);
    }
    // Wrapped leather grip
    px(ctx, 6, 15, pal.grip, 2, 2);
    px(ctx, 5, 16, pal.grip, 2, 2);
    px(ctx, 4, 17, pal.grip, 2, 2);
    // Pommel
    px(ctx, 3, 18, pal.pommel, 3, 3);
    px(ctx, 3, 18, '#ffffff', 1, 1);
  });
  return applyPixelOutline(c, '#1a1512');
}

function drawShield24(style: 'buckler' | 'aegis'): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    if (style === 'buckler') {
      // Round oak & bronze buckler
      px(ctx, 6, 5, '#d9a441', 12, 14);
      px(ctx, 5, 7, '#c48d2d', 14, 10);
      px(ctx, 7, 6, '#946134', 10, 12);
      px(ctx, 6, 8, '#7a4d26', 12, 8);
      // Wood plank grain highlights
      px(ctx, 8, 7, '#b37a46', 2, 10);
      px(ctx, 12, 7, '#a8703e', 2, 10);
      // Central bronze boss & rivets
      px(ctx, 10, 10, '#f5d269', 4, 4);
      px(ctx, 10, 10, '#fff4b8', 2, 2);
      px(ctx, 11, 6, '#fce38a', 2, 1);
      px(ctx, 11, 17, '#fce38a', 2, 1);
      px(ctx, 6, 11, '#fce38a', 1, 2);
      px(ctx, 17, 11, '#fce38a', 1, 2);
    } else {
      // Tall gold-rimmed crimson Aegis Kite Shield
      px(ctx, 5, 4, '#f7d972', 14, 3);
      px(ctx, 5, 7, '#e3b242', 14, 7);
      px(ctx, 6, 14, '#c99328', 12, 3);
      px(ctx, 8, 17, '#b37e1e', 8, 2);
      px(ctx, 10, 19, '#946414', 4, 2);
      // Crimson field
      px(ctx, 7, 6, '#cc352b', 10, 8);
      px(ctx, 7, 6, '#eb5449', 4, 3);
      px(ctx, 8, 14, '#99201b', 8, 3);
      px(ctx, 10, 17, '#7a1714', 4, 2);
      // Embossed golden heraldic cross
      px(ctx, 11, 7, '#fff099', 2, 10);
      px(ctx, 8, 10, '#f7d972', 8, 2);
    }
  });
  return applyPixelOutline(c, '#1c1510');
}

function drawStaff24(style: 'apprentice' | 'frostweave' | 'archlich'): HTMLCanvasElement {
  const pal =
    style === 'archlich'
      ? { wood: '#3b2b4a', woodHi: '#62487a', metal: '#f5c94c', orb: '#c084fc', orbHi: '#f5d0fe', orbDark: '#6b21a8' }
      : style === 'frostweave'
        ? { wood: '#6c8aa8', woodHi: '#b4d6f5', metal: '#e2f1ff', orb: '#38bdf8', orbHi: '#ffffff', orbDark: '#0369a1' }
        : { wood: '#704524', woodHi: '#a66e40', metal: '#e8bc4f', orb: '#4dd6f7', orbHi: '#d9fbff', orbDark: '#1c7ea8' };

  const c = makeCanvas(24, 24, (ctx) => {
    // Diagonal shaft from bottom-left (4,20) to upper-right (15,9)
    for (let i = 0; i < 12; i++) {
      const sx = 4 + i;
      const sy = 19 - i;
      px(ctx, sx, sy, pal.woodHi, 2, 1);
      px(ctx, sx + 1, sy + 1, pal.wood, 2, 1);
    }
    // Ornate cradle head at top-right
    px(ctx, 13, 6, pal.metal, 6, 2);
    px(ctx, 14, 9, pal.metal, 5, 2);
    px(ctx, 13, 4, pal.metal, 2, 4);
    px(ctx, 18, 5, pal.metal, 2, 5);
    // Glowing arcane crystal/orb
    px(ctx, 15, 4, pal.orbDark, 4, 5);
    px(ctx, 15, 4, pal.orb, 3, 4);
    px(ctx, 16, 5, pal.orbHi, 2, 2);
    if (style === 'archlich') {
      // Astral crown spikes
      px(ctx, 16, 2, '#fde047', 2, 2);
      px(ctx, 19, 3, '#e9d5ff', 2, 2);
    } else if (style === 'frostweave') {
      px(ctx, 16, 2, '#e0f2fe', 2, 2);
      px(ctx, 19, 6, '#bae6fd', 2, 1);
    }
    // Butt cap
    px(ctx, 3, 19, pal.metal, 2, 2);
  });
  return applyPixelOutline(c, '#161822');
}

function drawBow24(style: 'ashwood' | 'windrunner' | 'eclipse'): HTMLCanvasElement {
  const pal =
    style === 'eclipse'
      ? { limb: '#45223b', hi: '#c94a59', tip: '#f7d972', str: '#f5d0fe', fletch: '#ff6b6b', head: '#fde047' }
      : style === 'windrunner'
        ? { limb: '#2b6e48', hi: '#5ec985', tip: '#e2f2e9', str: '#e6f7ef', fletch: '#7ef5a8', head: '#ffffff' }
        : { limb: '#8f5b2c', hi: '#c99352', tip: '#e8d5b5', str: '#e6dfd1', fletch: '#f2ede4', head: '#dbe4f2' };

  const c = makeCanvas(24, 24, (ctx) => {
    // Curved bow limbs
    px(ctx, 6, 4, pal.tip, 3, 2);
    px(ctx, 9, 5, pal.hi, 3, 2);
    px(ctx, 12, 6, pal.limb, 3, 3);
    px(ctx, 14, 9, pal.limb, 3, 6);
    px(ctx, 14, 10, pal.hi, 1, 4);
    px(ctx, 12, 15, pal.limb, 3, 3);
    px(ctx, 9, 17, pal.hi, 3, 2);
    px(ctx, 6, 18, pal.tip, 3, 2);
    // Bowstring
    px(ctx, 7, 6, pal.str, 1, 12);
    // Knocked arrow across center
    px(ctx, 5, 11, pal.fletch, 3, 3);
    px(ctx, 8, 12, '#8c6239', 10, 1);
    px(ctx, 17, 11, pal.head, 3, 3);
    px(ctx, 19, 12, '#ffffff', 1, 1);
  });
  return applyPixelOutline(c, '#1a1914');
}

function drawArmor24(style: 'hauberk' | 'robe' | 'jerkin' | 'warden'): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    if (style === 'hauberk') {
      // Steel-blue surcoat & gold pauldrons
      px(ctx, 4, 6, '#d9a434', 4, 4);
      px(ctx, 4, 6, '#f7d972', 3, 1);
      px(ctx, 16, 6, '#d9a434', 4, 4);
      px(ctx, 17, 6, '#f7d972', 3, 1);
      px(ctx, 7, 6, '#3f5b85', 10, 13);
      px(ctx, 8, 6, '#5578ad', 6, 8);
      px(ctx, 10, 6, '#241c16', 4, 2); // collar opening
      // Gold heraldic cross & belt
      px(ctx, 11, 9, '#f7d972', 2, 5);
      px(ctx, 9, 11, '#f7d972', 6, 2);
      px(ctx, 7, 15, '#4d3220', 10, 2);
      px(ctx, 10, 15, '#f5d269', 4, 2);
    } else if (style === 'robe') {
      // Layered sapphire arcane robe with wide sleeves & gold stole
      px(ctx, 3, 7, '#27548a', 5, 7);
      px(ctx, 16, 7, '#27548a', 5, 7);
      px(ctx, 3, 13, '#e8bc4f', 4, 1);
      px(ctx, 17, 13, '#e8bc4f', 4, 1);
      px(ctx, 7, 5, '#2b5b96', 10, 15);
      px(ctx, 8, 6, '#3e7cc7', 6, 13);
      px(ctx, 10, 5, '#1b161c', 4, 2);
      px(ctx, 11, 7, '#f5d269', 2, 13);
      px(ctx, 7, 13, '#c99328', 10, 2);
      px(ctx, 10, 13, '#5ec8f2', 4, 2);
    } else if (style === 'jerkin') {
      // Emerald cloak shoulders over stitched tan leather jerkin
      px(ctx, 4, 5, '#2b6136', 16, 6);
      px(ctx, 5, 5, '#489957', 5, 4);
      px(ctx, 7, 7, '#785031', 10, 12);
      px(ctx, 8, 8, '#966842', 6, 7);
      px(ctx, 10, 5, '#1d291e', 4, 2);
      // Diagonal belt strap & gold buckle
      px(ctx, 8, 8, '#4a2f1a', 2, 2);
      px(ctx, 10, 10, '#4a2f1a', 2, 2);
      px(ctx, 12, 12, '#4a2f1a', 2, 2);
      px(ctx, 7, 15, '#4a2f1a', 10, 2);
      px(ctx, 10, 15, '#f0c654', 4, 2);
    } else {
      // Obsidian-steel & burnished-gold Crypt Warden Cuirass with ember core rune!
      px(ctx, 3, 5, '#c99328', 5, 5);
      px(ctx, 4, 5, '#fae084', 3, 2);
      px(ctx, 16, 5, '#c99328', 5, 5);
      px(ctx, 17, 5, '#fae084', 3, 2);
      px(ctx, 7, 6, '#2b2d38', 10, 14);
      px(ctx, 8, 7, '#434759', 6, 9);
      px(ctx, 10, 6, '#14151c', 4, 2);
      // Gold ribbed trim & glowing ember heart crystal
      px(ctx, 7, 15, '#c99328', 10, 2);
      px(ctx, 10, 9, '#ff6e30', 4, 4);
      px(ctx, 11, 10, '#fde047', 2, 2);
      px(ctx, 8, 18, '#e5b94c', 8, 2);
    }
  });
  return applyPixelOutline(c, '#1a1512');
}

function drawHelm24(style: 'coif' | 'ember_crown'): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    if (style === 'coif') {
      // Plumed steel traveler greathelm
      px(ctx, 9, 4, '#d9a434', 6, 3);
      px(ctx, 10, 3, '#f7d972', 4, 2);
      px(ctx, 6, 7, '#dce3ee', 12, 11);
      px(ctx, 5, 9, '#dce3ee', 14, 7);
      px(ctx, 7, 7, '#ffffff', 5, 3);
      px(ctx, 15, 9, '#a4b2c7', 4, 8);
      px(ctx, 7, 16, '#96a5bd', 10, 2);
      // Visor & nasal guard
      px(ctx, 7, 11, '#202630', 10, 3);
      px(ctx, 11, 10, '#dce3ee', 2, 5);
    } else {
      // Ornate burnished-gold & ember crown circlet
      px(ctx, 5, 13, '#b87624', 14, 5);
      px(ctx, 6, 13, '#f5c94c', 12, 3);
      // Crown spires
      px(ctx, 5, 9, '#d9982b', 3, 5);
      px(ctx, 16, 9, '#d9982b', 3, 5);
      px(ctx, 10, 6, '#f5c94c', 4, 8);
      px(ctx, 11, 5, '#fff099', 2, 3);
      // Blazing ember ruby in center
      px(ctx, 10, 11, '#e6392e', 4, 5);
      px(ctx, 11, 12, '#ff944d', 2, 3);
      px(ctx, 11, 12, '#fff5b8', 1, 1);
      // Side gems
      px(ctx, 6, 14, '#ff6b3d', 2, 2);
      px(ctx, 16, 14, '#ff6b3d', 2, 2);
    }
  });
  return applyPixelOutline(c, '#1c1510');
}

function drawBoots24(): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Left Strider boot (slightly behind)
    px(ctx, 4, 7, '#3f5745', 6, 10);
    px(ctx, 5, 7, '#5a7a62', 3, 7);
    px(ctx, 3, 15, '#2f3d32', 8, 4);
    px(ctx, 4, 7, '#e5be6a', 6, 2); // gold cuff
    // Right Strider boot (front, cuffed with bronze wing buckle)
    px(ctx, 12, 8, '#4a6651', 6, 10);
    px(ctx, 13, 8, '#6b8f74', 3, 7);
    px(ctx, 12, 16, '#364a3b', 9, 4);
    px(ctx, 12, 16, '#56735d', 7, 1);
    px(ctx, 12, 8, '#f5d269', 6, 2); // gold cuff
    px(ctx, 17, 11, '#fde68a', 2, 2); // wing clasp
  });
  return applyPixelOutline(c, '#161b16');
}

function drawRing24(): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Golden band loop
    px(ctx, 7, 10, '#c99328', 10, 10);
    px(ctx, 6, 12, '#e8bc4f', 12, 6);
    px(ctx, 9, 12, '#000000', 6, 6);
    // Punch hollow center back to transparent
    ctx.clearRect(9, 12, 6, 6);
    // Gold specular shine
    px(ctx, 7, 11, '#fff099', 3, 2);
    px(ctx, 14, 17, '#fae084', 2, 2);
    // Crown emerald signet setting
    px(ctx, 9, 5, '#f5d269', 6, 6);
    px(ctx, 10, 6, '#22c55e', 4, 4);
    px(ctx, 10, 6, '#bbf7d0', 2, 2);
    px(ctx, 10, 6, '#ffffff', 1, 1);
  });
  return applyPixelOutline(c, '#1c150f');
}

function buildItemSpriteCanvas(templateId: string): HTMLCanvasElement {
  switch (templateId) {
    case 'gold':
      return drawGoldPile24();
    case 'health_potion':
      return drawHealthPotion24();
    case 'mana_potion':
      return drawManaPotion24();
    case 'starlight_stone':
      return drawStarlightStone24();
    case 'safe_charm':
      return drawSafeCharm24();
    case 'iron_runeblade':
      return drawSword24('iron');
    case 'valen_greatsword':
      return drawSword24('valen');
    case 'moonlit_claymore':
      return drawSword24('moonlit');
    case 'oak_buckler':
      return drawShield24('buckler');
    case 'aegis_kite':
      return drawShield24('aegis');
    case 'apprentice_staff':
      return drawStaff24('apprentice');
    case 'frostweave_spire':
      return drawStaff24('frostweave');
    case 'archlich_scepter':
      return drawStaff24('archlich');
    case 'ashwood_bow':
      return drawBow24('ashwood');
    case 'windrunner_longbow':
      return drawBow24('windrunner');
    case 'eclipse_warbow':
      return drawBow24('eclipse');
    case 'squire_hauberk':
      return drawArmor24('hauberk');
    case 'initiate_robe':
      return drawArmor24('robe');
    case 'scout_jerkin':
      return drawArmor24('jerkin');
    case 'warden_plate':
      return drawArmor24('warden');
    case 'iron_coif':
      return drawHelm24('coif');
    case 'crown_of_embers':
      return drawHelm24('ember_crown');
    case 'strider_boots':
      return drawBoots24();
    case 'signet_of_lutik':
      return drawRing24();
  }

  // Fallback by template icon category
  const icon = ITEM_TEMPLATES[templateId]?.icon ?? templateId;
  switch (icon) {
    case 'hp_pot':
      return drawHealthPotion24();
    case 'mp_pot':
      return drawManaPotion24();
    case 'stone':
      return drawStarlightStone24();
    case 'charm':
      return drawSafeCharm24();
    case 'sword':
      return drawSword24('iron');
    case 'shield':
      return drawShield24('buckler');
    case 'staff':
      return drawStaff24('apprentice');
    case 'bow':
      return drawBow24('ashwood');
    case 'armor':
      return drawArmor24('hauberk');
    case 'helm':
      return drawHelm24('coif');
    case 'boots':
      return drawBoots24();
    case 'ring':
      return drawRing24();
    default:
      return drawStarlightStone24();
  }
}

const itemCanvasCache = new Map<string, HTMLCanvasElement>();
const itemDataUrlCache = new Map<string, string>();

export function getItemSpriteCanvas(templateId: string): HTMLCanvasElement {
  let cached = itemCanvasCache.get(templateId);
  if (!cached) {
    cached = buildItemSpriteCanvas(templateId);
    itemCanvasCache.set(templateId, cached);
  }
  return cached;
}

export function getItemSpriteDataUrl(templateId: string): string {
  let url = itemDataUrlCache.get(templateId);
  if (!url) {
    url = getItemSpriteCanvas(templateId).toDataURL();
    itemDataUrlCache.set(templateId, url);
  }
  return url;
}
