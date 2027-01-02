import { ITEM_TEMPLATES } from '@lutik/shared';
import { getForgedItemSpriteCanvas } from './forgedItemSprites';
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

function drawHealthPotion24(tier: 'minor' | 'greater' | 'supreme' = 'minor'): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Stopper / gilded cap
    if (tier === 'supreme') {
      px(ctx, 9, 2, '#eab308', 6, 4);
      px(ctx, 10, 2, '#fef08a', 3, 2);
    } else {
      px(ctx, 10, 3, '#b88454', 4, 3);
      px(ctx, 10, 3, '#d9a773', 2, 2);
    }
    // Glass neck & rim
    px(ctx, 9, 6, '#d9e7f5', 6, 2);
    px(ctx, 10, 7, tier === 'minor' ? '#a8c2db' : '#f5c94c', 4, 2);
    // Flask body
    const bodyDark = tier === 'supreme' ? '#7f1d1d' : tier === 'greater' ? '#991b1b' : '#b82525';
    const bodyMid = tier === 'supreme' ? '#ef4444' : tier === 'greater' ? '#dc2626' : '#e63939';
    const bodyHi = tier === 'supreme' ? '#fde047' : tier === 'greater' ? '#fca5a5' : '#ff7a7a';
    px(ctx, 6, 9, bodyDark, 12, 10);
    px(ctx, 5, 11, bodyDark, 14, 7);
    px(ctx, 7, 19, '#691212', 10, 2);
    // Glowing ruby interior & liquid meniscus
    px(ctx, 7, 11, bodyMid, 10, 7);
    px(ctx, 7, 10, bodyHi, 10, 2);
    px(ctx, 7, 17, '#7f1d1d', 10, 2);
    if (tier !== 'minor') {
      // Gold shoulder collar band
      px(ctx, 8, 9, '#f59e0b', 8, 1);
      px(ctx, 11, 13, '#fef08a', 2, 2);
    }
    if (tier === 'supreme') {
      px(ctx, 18, 6, '#fef08a', 1, 3);
      px(ctx, 17, 7, '#fef08a', 3, 1);
    }
    // Specular glass highlight
    px(ctx, 7, 11, '#ffffff', 2, 3);
    px(ctx, 8, 15, '#ffb3b3', 1, 2);
  });
  return applyPixelOutline(c, '#1c1414');
}

function drawManaPotion24(tier: 'minor' | 'greater' | 'supreme' = 'minor'): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Stopper / astral cap
    if (tier === 'supreme') {
      px(ctx, 9, 2, '#c084fc', 6, 4);
      px(ctx, 10, 2, '#f5d0fe', 3, 2);
    } else {
      px(ctx, 10, 3, '#b88454', 4, 3);
      px(ctx, 10, 3, '#d9a773', 2, 2);
    }
    // Glass neck
    px(ctx, 9, 6, '#d9e7f5', 6, 2);
    px(ctx, 10, 7, tier === 'minor' ? '#a8c2db' : '#e2e8f0', 4, 2);
    // Faceted teardrop sapphire/astral body
    const bodyDark = tier === 'supreme' ? '#312e81' : tier === 'greater' ? '#1e40af' : '#1f64b5';
    const bodyMid = tier === 'supreme' ? '#6366f1' : tier === 'greater' ? '#2563eb' : '#3490e6';
    const bodyHi = tier === 'supreme' ? '#e879f9' : tier === 'greater' ? '#93c5fd' : '#7dd3fc';
    px(ctx, 8, 9, bodyDark, 8, 3);
    px(ctx, 6, 11, bodyDark, 12, 7);
    px(ctx, 5, 13, '#1a3f7a', 14, 4);
    px(ctx, 7, 18, '#133060', 10, 2);
    px(ctx, 9, 20, '#0f2447', 6, 1);
    // Luminous liquid
    px(ctx, 7, 12, bodyMid, 10, 5);
    px(ctx, 7, 11, bodyHi, 10, 2);
    if (tier !== 'minor') {
      px(ctx, 8, 9, '#cbd5e1', 8, 1);
      px(ctx, 11, 14, '#e0f2fe', 2, 2);
    }
    if (tier === 'supreme') {
      px(ctx, 18, 6, '#f0abfc', 1, 3);
      px(ctx, 17, 7, '#f0abfc', 3, 1);
    }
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

function drawSword24(style: 'bronze' | 'bronze_broad' | 'iron' | 'valen' | 'moonlit' | 'heartwood'): HTMLCanvasElement {
  const pal =
    style === 'moonlit'
      ? { edge: '#f5e8ff', mid: '#c084fc', dark: '#6b21a8', guard: '#e9d5ff', guardDark: '#9333ea', grip: '#2e1a47', pommel: '#fde047' }
      : style === 'heartwood'
        ? { edge: '#ecfdf5', mid: '#34d399', dark: '#14532d', guard: '#fbbf24', guardDark: '#92400e', grip: '#3f2e1f', pommel: '#4ade80' }
        : style === 'bronze_broad'
          ? { edge: '#fef3c7', mid: '#ea8a1a', dark: '#92400e', guard: '#fbbf24', guardDark: '#78350f', grip: '#7f1d1d', pommel: '#fde047' }
          : style === 'bronze'
            ? { edge: '#fef3c7', mid: '#d97706', dark: '#92400e', guard: '#f59e0b', guardDark: '#78350f', grip: '#5a361d', pommel: '#fde68a' }
            : style === 'valen'
              ? { edge: '#ffffff', mid: '#93c5fd', dark: '#3b6ca8', guard: '#f7d972', guardDark: '#b88322', grip: '#3b2416', pommel: '#60a5fa' }
              : { edge: '#ffffff', mid: '#dbe4f2', dark: '#8d9cb3', guard: '#f2ca5c', guardDark: '#a6741e', grip: '#4d301d', pommel: '#e8bc4f' };

  const c = makeCanvas(24, 24, (ctx) => {
    // Diagonal blade from top-right (19,3) down-left to (8,14)
    const width = style === 'moonlit' || style === 'bronze_broad' || style === 'heartwood' ? 4 : 3;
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
    if (style === 'moonlit' || style === 'heartwood') {
      // Glowing rune fuller dots
      px(ctx, 15, 7, style === 'heartwood' ? '#fef08a' : '#ffffff', 1, 1);
      px(ctx, 12, 10, style === 'heartwood' ? '#fef08a' : '#ffffff', 1, 1);
    }
    // Crossguard
    px(ctx, 5, 11, pal.guard, 3, 2);
    px(ctx, 7, 13, pal.guard, 3, 2);
    px(ctx, 9, 15, pal.guard, 3, 2);
    px(ctx, 11, 17, pal.guardDark, 2, 2);
    if (style === 'valen' || style === 'moonlit' || style === 'bronze_broad' || style === 'heartwood') {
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

function drawShield24(style: 'buckler' | 'bronze_buckler' | 'aegis'): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    if (style === 'bronze_buckler') {
      // Hammered bronze rim with warm riveted bronze-oak center boss
      px(ctx, 6, 5, '#f59e0b', 12, 14);
      px(ctx, 5, 7, '#d97706', 14, 10);
      px(ctx, 7, 6, '#92400e', 10, 12);
      px(ctx, 6, 8, '#78350f', 12, 8);
      px(ctx, 8, 7, '#d97706', 3, 9);
      px(ctx, 12, 7, '#b45309', 2, 10);
      px(ctx, 10, 10, '#fbbf24', 4, 4);
      px(ctx, 10, 10, '#fef9c3', 2, 2);
      px(ctx, 11, 6, '#fef3c7', 2, 1);
      px(ctx, 11, 17, '#fef3c7', 2, 1);
      px(ctx, 6, 11, '#fef3c7', 1, 2);
      px(ctx, 17, 11, '#fef3c7', 1, 2);
    } else if (style === 'buckler') {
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

function drawStaff24(style: 'bronze' | 'sunleaf' | 'heartwood' | 'apprentice' | 'frostweave' | 'archlich'): HTMLCanvasElement {
  const pal =
    style === 'archlich'
      ? { wood: '#3b2b4a', woodHi: '#62487a', metal: '#f5c94c', orb: '#c084fc', orbHi: '#f5d0fe', orbDark: '#6b21a8' }
      : style === 'bronze'
        ? { wood: '#7c4d24', woodHi: '#b87b42', metal: '#d97706', orb: '#f59e0b', orbHi: '#fef08a', orbDark: '#b45309' }
        : style === 'sunleaf'
          ? { wood: '#624b26', woodHi: '#9a7b42', metal: '#eab308', orb: '#4ade80', orbHi: '#fef08a', orbDark: '#15803d' }
          : style === 'heartwood'
            ? { wood: '#3f2e1f', woodHi: '#785a3a', metal: '#fbbf24', orb: '#10b981', orbHi: '#ecfdf5', orbDark: '#065f46' }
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
    } else if (style === 'sunleaf' || style === 'heartwood') {
      px(ctx, 16, 2, '#fef08a', 2, 2);
      px(ctx, 19, 4, '#4ade80', 2, 2);
    }
    // Butt cap
    px(ctx, 3, 19, pal.metal, 2, 2);
  });
  return applyPixelOutline(c, '#161822');
}

function drawBow24(style: 'oak_bronze' | 'silkstrung' | 'heartwood' | 'ashwood' | 'windrunner' | 'eclipse'): HTMLCanvasElement {
  const pal =
    style === 'eclipse'
      ? { limb: '#45223b', hi: '#c94a59', tip: '#f7d972', str: '#f5d0fe', fletch: '#ff6b6b', head: '#fde047' }
      : style === 'oak_bronze'
        ? { limb: '#9a5e28', hi: '#d9924a', tip: '#f59e0b', str: '#f1e7d2', fletch: '#f59e0b', head: '#fde68a' }
        : style === 'silkstrung'
          ? { limb: '#6b4423', hi: '#b87b42', tip: '#f8fafc', str: '#ffffff', fletch: '#34d399', head: '#f8fafc' }
          : style === 'heartwood'
            ? { limb: '#245233', hi: '#4ade80', tip: '#fbbf24', str: '#fef9c3', fletch: '#10b981', head: '#fde047' }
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

function drawWoodenStick24(tier: 'basic' | 'oak' | 'ironbark' = 'basic'): HTMLCanvasElement {
  const pal =
    tier === 'ironbark'
      ? {
          hi: '#8f725a',
          mid: '#5a4332',
          dark: '#35251a',
          tip: '#bfa386',
          wrap: '#b45309',
          wrapDark: '#78350f'
        }
      : tier === 'oak'
        ? {
            hi: '#cf9149',
            mid: '#8a5524',
            dark: '#522f11',
            tip: '#e6c696',
            wrap: '#92400e',
            wrapDark: '#5c2808'
          }
        : {
            hi: '#be8951',
            mid: '#7f5129',
            dark: '#4d2f16',
            tip: '#e5ca9e',
            wrap: '#c9a675',
            wrapDark: '#8f6b3e'
          };
  const c = makeCanvas(24, 24, (ctx) => {
    // Organic, slightly crooked fallen wooden stick shaft from bottom-left (4,19) to top-right (19,4)
    const pts: Array<[number, number]> = [
      [4, 18],
      [5, 17],
      [6, 16],
      [7, 15],
      [8, 14],
      [9, 13],
      [10, 12],
      [11, 11],
      [12, 10],
      [13, 10],
      [14, 9],
      [15, 8],
      [16, 7],
      [17, 6],
      [18, 5],
      [19, 4]
    ];
    for (let i = 0; i < pts.length; i++) {
      const [bx, by] = pts[i];
      const thickTip = tier !== 'basic' && i >= 11;
      px(ctx, bx, by, pal.hi, 2, 1);
      px(ctx, bx + 1, by + 1, pal.mid, thickTip ? 3 : 2, 2);
      px(ctx, bx + 2, by + 2, pal.dark, thickTip ? 2 : 1, 1);
    }

    // Raw snapped-wood heartwood ends (both top striking tip and butt end)
    px(ctx, 19, 4, pal.tip, 2, 1);
    px(ctx, 20, 5, pal.hi, 1, 1);
    px(ctx, 4, 19, pal.tip, 1, 1);

    // Bark knots & natural wood grain notches along the shaft
    px(ctx, 9, 14, pal.dark, 2, 1);
    px(ctx, 14, 10, pal.dark, 2, 2);
    px(ctx, 15, 9, pal.hi, 1, 1);

    // Short bare broken wooden side-twig stub (no leaves!)
    px(ctx, 11, 9, pal.mid, 2, 2);
    px(ctx, 10, 7, pal.hi, 1, 2);
    px(ctx, 11, 7, pal.mid, 1, 2);
    px(ctx, 10, 6, pal.tip, 1, 1);

    // Tier-specific rustic woodworking details
    if (tier === 'oak') {
      // Extra gnarled lower branch nub & thickened oak burl
      px(ctx, 14, 11, pal.mid, 2, 2);
      px(ctx, 16, 12, pal.dark, 1, 1);
      px(ctx, 16, 11, pal.tip, 1, 1);
      px(ctx, 17, 7, pal.dark, 2, 1);
    } else if (tier === 'ironbark') {
      // Heavy clubbed ironbark knot + rustic iron bands & rivets around the striking end
      px(ctx, 16, 5, pal.dark, 2, 2);
      px(ctx, 15, 7, '#64748b', 3, 2);
      px(ctx, 15, 7, '#cbd5e1', 2, 1);
      px(ctx, 17, 8, '#f8fafc', 1, 1);
      px(ctx, 17, 5, '#64748b', 3, 2);
      px(ctx, 18, 5, '#e2e8f0', 1, 1);
    }

    // Simple rustic cord / leather wrap near the handle
    px(ctx, 5, 17, pal.wrap, 3, 2);
    px(ctx, 6, 18, pal.wrapDark, 2, 1);
    px(ctx, 7, 15, pal.wrap, 2, 2);
    px(ctx, 8, 16, pal.wrapDark, 1, 1);
  });
  return applyPixelOutline(c, '#1c150f');
}

function drawPotLid24(): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Round plank barrel lid with iron rim & wooden knob handle
    px(ctx, 6, 4, '#9a6738', 12, 16);
    px(ctx, 4, 6, '#9a6738', 16, 12);
    px(ctx, 6, 5, '#b8824a', 10, 13);
    px(ctx, 5, 7, '#b8824a', 14, 9);
    // Plank seam lines
    px(ctx, 5, 10, '#6e4521', 14, 1);
    px(ctx, 5, 14, '#6e4521', 14, 1);
    // Iron rivet strap across middle
    px(ctx, 11, 5, '#94a3b8', 2, 14);
    px(ctx, 10, 10, '#cbd5e1', 4, 4);
    px(ctx, 11, 11, '#f8fafc', 2, 2);
  });
  return applyPixelOutline(c, '#1c150f');
}

function drawToyWand24(tier: 'basic' | 'sparkler' | 'moonbeam' = 'basic'): HTMLCanvasElement {
  const pal =
    tier === 'moonbeam'
      ? { wood: '#cbd5e1', woodDark: '#64748b', rib: '#8b5cf6', ribHi: '#c4b5fd', starOut: '#6366f1', starMid: '#a5b4fc', starHi: '#e0e7ff' }
      : tier === 'sparkler'
        ? { wood: '#f59e0b', woodDark: '#b45309', rib: '#ec4899', ribHi: '#f9a8d4', starOut: '#ea580c', starMid: '#fb923c', starHi: '#fef08a' }
        : { wood: '#e0b882', woodDark: '#a67542', rib: '#3b82f6', ribHi: '#60a5fa', starOut: '#f59e0b', starMid: '#fde047', starHi: '#fef08a' };
  const c = makeCanvas(24, 24, (ctx) => {
    for (let i = 0; i < 10; i++) {
      const sx = 5 + i;
      const sy = 18 - i;
      px(ctx, sx, sy, pal.wood, 2, 1);
      px(ctx, sx + 1, sy + 1, pal.woodDark, 2, 1);
    }
    px(ctx, 7, 15, pal.rib, 3, 2);
    px(ctx, 6, 17, pal.ribHi, 2, 2);
    px(ctx, 15, 3, pal.starOut, 2, 9);
    px(ctx, 12, 6, pal.starOut, 8, 3);
    px(ctx, 13, 5, pal.starMid, 6, 5);
    px(ctx, 15, 4, pal.starHi, 2, 6);
    px(ctx, 13, 6, pal.starHi, 6, 2);
    px(ctx, 15, 6, '#ffffff', 2, 2);
    px(ctx, 19, 3, '#ffffff', 1, 1);
    px(ctx, 11, 4, pal.starHi, 1, 1);
    if (tier !== 'basic') {
      px(ctx, 19, 10, pal.starHi, 1, 1);
    }
  });
  return applyPixelOutline(c, '#1b1612');
}

function drawSlingshot24(tier: 'basic' | 'oak' | 'horn' = 'basic'): HTMLCanvasElement {
  const pal =
    tier === 'horn'
      ? { wood: '#e2d6be', hi: '#f8f3e6', dark: '#8c7a5b', grip: '#1e293b', gripHi: '#475569', band: '#22c55e', bandHi: '#86efac', stone: '#38bdf8' }
      : tier === 'oak'
        ? { wood: '#92400e', hi: '#d97706', dark: '#542507', grip: '#14532d', gripHi: '#15803d', band: '#f59e0b', bandHi: '#fde047', stone: '#e2e8f0' }
        : { wood: '#7c4f28', hi: '#b8824a', dark: '#543318', grip: '#9a3412', gripHi: '#c2410c', band: '#dc2626', bandHi: '#f87171', stone: '#cbd5e1' };
  const c = makeCanvas(24, 24, (ctx) => {
    px(ctx, 10, 14, pal.wood, 4, 7);
    px(ctx, 10, 14, pal.hi, 2, 6);
    px(ctx, 13, 15, pal.dark, 1, 6);
    px(ctx, 10, 16, pal.grip, 4, 3);
    px(ctx, 10, 16, pal.gripHi, 2, 2);
    px(ctx, 8, 11, pal.wood, 4, 4);
    px(ctx, 12, 11, pal.wood, 4, 4);
    px(ctx, 6, 7, pal.wood, 3, 5);
    px(ctx, 6, 7, pal.hi, 1, 5);
    px(ctx, 15, 7, pal.wood, 3, 5);
    px(ctx, 15, 7, pal.hi, 1, 5);
    px(ctx, 5, 5, pal.hi, 3, 3);
    px(ctx, 16, 5, pal.hi, 3, 3);
    px(ctx, 7, 6, pal.band, 3, 2);
    px(ctx, 14, 6, pal.band, 3, 2);
    px(ctx, 9, 7, pal.bandHi, 6, 2);
    px(ctx, 10, 6, '#4a3525', 4, 4);
    px(ctx, 10, 5, pal.stone, 4, 3);
    px(ctx, 11, 5, '#ffffff', 2, 1);
  });
  return applyPixelOutline(c, '#1c1510');
}

function buildItemSpriteCanvas(templateId: string): HTMLCanvasElement {
  const forgedSprite = getForgedItemSpriteCanvas(templateId);
  if (forgedSprite) return forgedSprite;

  switch (templateId) {
    case 'gold':
      return drawGoldPile24();
    case 'health_potion':
      return drawHealthPotion24('minor');
    case 'greater_health_potion':
      return drawHealthPotion24('greater');
    case 'supreme_health_potion':
      return drawHealthPotion24('supreme');
    case 'mana_potion':
      return drawManaPotion24('minor');
    case 'greater_mana_potion':
      return drawManaPotion24('greater');
    case 'supreme_mana_potion':
      return drawManaPotion24('supreme');
    case 'starlight_stone':
      return drawStarlightStone24();
    case 'safe_charm':
      return drawSafeCharm24();
    // Beginner Training Weapons & Offhand (Lv.1–9)
    case 'wooden_stick':
      return drawWoodenStick24('basic');
    case 'gnarled_oak_branch':
      return drawWoodenStick24('oak');
    case 'ironbark_stick':
      return drawWoodenStick24('ironbark');
    case 'pot_lid_buckler':
      return drawPotLid24();
    case 'toy_wand':
      return drawToyWand24('basic');
    case 'sparkler_toy_wand':
      return drawToyWand24('sparkler');
    case 'moonbeam_toy_wand':
      return drawToyWand24('moonbeam');
    case 'slingshot':
      return drawSlingshot24('basic');
    case 'oak_slingshot':
      return drawSlingshot24('oak');
    case 'catacomb_slingshot':
      return drawSlingshot24('horn');
    case 'starfall_bronze_sword':
      return drawSword24('bronze');
    case 'forged_bronze_broadsword':
      return drawSword24('bronze_broad');
    case 'heartwood_greatsword':
      return drawSword24('heartwood');
    case 'iron_runeblade':
      return drawSword24('iron');
    case 'valen_greatsword':
      return drawSword24('valen');
    case 'moonlit_claymore':
      return drawSword24('moonlit');
    case 'bronze_traveler_buckler':
      return drawShield24('bronze_buckler');
    case 'oak_buckler':
      return drawShield24('buckler');
    case 'aegis_kite':
      return drawShield24('aegis');
    case 'runic_grimoire':
      return drawGrimoire24();
    case 'gale_quiver':
      return drawQuiver24();
    case 'starfall_bronze_staff':
      return drawStaff24('bronze');
    case 'sunleaf_channeler_staff':
      return drawStaff24('sunleaf');
    case 'heartwood_runestaff':
      return drawStaff24('heartwood');
    case 'apprentice_staff':
      return drawStaff24('apprentice');
    case 'frostweave_spire':
      return drawStaff24('frostweave');
    case 'archlich_scepter':
      return drawStaff24('archlich');
    case 'starfall_oak_shortbow':
      return drawBow24('oak_bronze');
    case 'silkstrung_oak_bow':
      return drawBow24('silkstrung');
    case 'heartwood_warbow':
      return drawBow24('heartwood');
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
    // Fishing Tools (Cast Net, Classic Rods, Fly Rod, Spear, Harpoon)
    case 'starfall_practice_net':
    case 'small_cast_net':
      return drawCastNet24();
    case 'barnaby_driftwood_rod':
      return drawFishingPole24('driftwood');
    case 'wooden_fishing_pole':
      return drawFishingPole24('ash');
    case 'riverwood_rod':
      return drawFishingPole24('riverwood');
    case 'willow_fly_rod':
      return drawFlyRod24('willow');
    case 'barbed_fishing_spear':
      return drawFishingSpear24();
    case 'starlight_rod':
      return drawFishingPole24('starlight');
    case 'starlight_fishing_rod':
      return drawFlyRod24('starlight');
    case 'iron_harpoon':
      return drawHarpoon24('iron');
    case 'obsidian_rod':
      return drawHarpoon24('obsidian');
    // Woodcutting Axes
    case 'starfall_practice_hatchet':
    case 'rowan_field_hatchet':
    case 'iron_hatchet':
      return drawWoodAxe24('iron');
    case 'steel_woodaxe':
      return drawWoodAxe24('steel');
    case 'runic_lumberaxe':
      return drawWoodAxe24('runic');
    // Raw Fish
    case 'raw_perch':
      return drawRawFish24('perch');
    case 'raw_trout':
      return drawRawFish24('trout');
    case 'raw_bass':
      return drawRawFish24('bass');
    case 'raw_golden_carp':
      return drawRawFish24('carp');
    case 'raw_moonfin':
      return drawRawFish24('moonfin');
    case 'raw_starlight_salmon':
      return drawRawFish24('salmon');
    case 'raw_cinderfish':
      return drawRawFish24('cinder');
    // Timber Logs
    case 'oak_log':
      return drawLog24('oak');
    case 'birch_log':
      return drawLog24('birch');
    case 'willow_log':
      return drawLog24('willow');
    case 'elderwood_log':
      return drawLog24('elderwood');
    case 'ashen_log':
      return drawLog24('ashen');
    // Burnt & Cooked Foods & Heartland / Caldera Feasts
    case 'burnt_food':
      return drawCookedFood24('burnt');
    case 'grilled_perch':
      return drawCookedFood24('perch');
    case 'seared_trout':
      return drawCookedFood24('trout');
    case 'smoked_bass':
      return drawCookedFood24('bass');
    case 'golden_carp_feast':
      return drawCookedFood24('carp');
    case 'moonfin_fillet':
      return drawCookedFood24('moonfin');
    case 'starlight_salmon_stew':
      return drawCookedFood24('stew');
    case 'boar_roast_platter':
      return drawCookedFood24('roast');
    case 'angler_herb_skewer':
      return drawCookedFood24('skewer');
    case 'woodsmans_fish_chowder':
      return drawCookedFood24('chowder');
    case 'heartland_banquet':
      return drawCookedFood24('banquet');
    case 'cinderfish_feast':
      return drawCookedFood24('cinder');
    case 'ap_reset_scroll':
      return drawResetScroll24('ap');
    case 'sp_reset_scroll':
      return drawResetScroll24('sp');
    case 'subclass_respec_scroll':
      return drawUpgradeScroll24('10');
    // Upgrade Scrolls
    case 'scroll_100_atk':
      return drawUpgradeScroll24('100');
    case 'scroll_60_atk':
      return drawUpgradeScroll24('60');
    case 'scroll_10_legend':
      return drawUpgradeScroll24('10');
    case 'scroll_60_armor':
      return drawUpgradeScroll24('armor');
    case 'scroll_30_dark':
      return drawUpgradeScroll24('dark');
    // Capes
    case 'traveler_cloak':
      return drawCape24('crimson');
    case 'crypt_warden_cloak':
      return drawCape24('crypt');
    case 'starlight_mantle':
      return drawCape24('starlight');
    case 'angler_cape':
      return drawCape24('gatherer');
    // Gloves
    case 'leather_bracers':
      return drawGloves24('leather');
    case 'crypt_gauntlets':
      return drawGloves24('crypt');
    case 'astral_gloves':
      return drawGloves24('astral');
    case 'woodsman_grips':
      return drawGloves24('gatherer');
    // Amulets
    case 'bronze_talisman':
      return drawAmulet24('bronze');
    case 'starlight_pendant':
      return drawAmulet24('starlight');
    case 'harvesters_charm':
      return drawAmulet24('gatherer');
    // Mining Pickaxes
    case 'starfall_practice_pickaxe':
    case 'torin_prospector_pick':
    case 'bronze_pickaxe':
      return drawPickaxe24('bronze');
    case 'iron_pickaxe':
      return drawPickaxe24('iron');
    case 'mithril_pickaxe':
      return drawPickaxe24('mithril');
    case 'starlight_pickaxe':
      return drawPickaxe24('starlight');
    case 'obsidian_pickaxe':
      return drawPickaxe24('obsidian');
    // Herbalist Shears
    case 'starfall_practice_shears':
    case 'bronze_shears':
      return drawShears24('bronze');
    case 'iron_shears':
      return drawShears24('iron');
    case 'mithril_shears':
      return drawShears24('mithril');
    case 'starlight_shears':
      return drawShears24('starlight');
    case 'obsidian_shears':
      return drawShears24('obsidian');
    // Raw Ores
    case 'copper_ore':
      return drawOre24('copper');
    case 'iron_ore':
      return drawOre24('iron');
    case 'mithril_ore':
      return drawOre24('mithril');
    case 'starlight_ore':
      return drawOre24('starlight');
    case 'magma_ore':
      return drawOre24('magma');
    case 'obsidian_ore':
      return drawOre24('obsidian');
    // Smelted Bars
    case 'bronze_bar':
      return drawIngotBar24('bronze');
    case 'iron_bar':
      return drawIngotBar24('iron');
    case 'mithril_bar':
      return drawIngotBar24('mithril');
    case 'starlight_bar':
      return drawIngotBar24('starlight');
    case 'magma_bar':
      return drawIngotBar24('magma');
    case 'obsidian_bar':
      return drawIngotBar24('obsidian');
    // Crafting Reagents & Boss Cores
    case 'slime_gel_vial':
      return drawSlimeGel24('vial');
    case 'spider_silk_spool':
      return drawSilkSpool24('silk');
    case 'blightwood_heartcore':
      return drawHeartcore24('blightwood');
    // Quest Items (Dedicated Silhouettes)
    case 'quest_brass_lures':
      return drawBrassLures24();
    case 'quest_waxed_twine':
      return drawSilkSpool24('twine');
    case 'quest_hatchet_head':
      return drawToolHead24('hatchet');
    case 'quest_pick_head':
      return drawToolHead24('pick');
    case 'quest_briar_fang':
      return drawBriarFang24();
    case 'quest_citadel_sigil':
      return drawWarSigil24();
    case 'quest_mirage_prism':
      return drawRelicCrystal24('mirage');
    case 'quest_glacier_shard':
      return drawRelicCrystal24('glacier');
    case 'quest_caldera_ember_core':
      return drawHeartcore24('caldera');
    case 'quest_meadow_slime_gel':
      return drawSlimeGel24('core');
    // Wave 1 OSRS Adventure Quest Items & Unique Rewards
    case 'bakers_hearth_mitts':
      return drawGloves24('leather');
    case 'archivist_spectacles':
      return drawEyewear24('gilded');
    case 'bellkeepers_charm':
      return drawAmulet24('bronze');
    case 'wraithbane_pendant':
      return drawAmulet24('starlight');
    case 'quest_item_dyed_scrap':
      return drawCape24('gatherer');
    case 'quest_item_grain_ledger':
      return drawResetScroll24('ap');
    case 'quest_item_cipher_page':
      return drawResetScroll24('sp');
    case 'quest_item_founders_signet':
      return drawWarSigil24();
    case 'quest_item_bell_clapper':
      return drawIngotBar24('bronze');
    case 'quest_item_sunleaf_oil':
      return drawSlimeGel24('vial');
    case 'quest_item_silver_stake':
      return drawSword24('moonlit');
    case 'quest_item_wraith_signet':
      return drawRelicCrystal24('mirage');
    // Smithed Consumable & Craftable Endgame Gear
    case 'sharpening_whetstone':
      return drawWhetstone24();
    case 'mithril_warblade':
      return drawSword24('moonlit');
    case 'starlight_runestaff':
      return drawStaff24('frostweave');
    case 'mithril_recurve_bow':
      return drawBow24('windrunner');
    case 'mithril_bastion_plate':
      return drawArmor24('warden');
    // Zone Diary Capes
    case 'valenhold_diary_cape':
      return drawCape24('crimson');
    case 'mirrorlake_diary_cape':
      return drawCape24('starlight');
    case 'whisperwood_diary_cape':
      return drawCape24('gatherer');
    case 'ironpeak_diary_cape':
      return drawCape24('crypt');
    // Party Quest Drops, Tokens & Shop Exclusives
    case 'pq_coupon':
      return drawPqCoupon24();
    case 'pq_token':
      return drawPqToken24();
    case 'pq_ribbon_cap':
      return drawHelm24('ember_crown');
    case 'pq_guardian_ring':
      return drawRing24();
    case 'pq_wing_cloak':
      return drawCape24('starlight');
    case 'slayer_helm':
      return drawSlayerHelm24();
    case 'imbued_heart_charm':
      return drawImbuedHeart24();
    case 'town_return_scroll':
      return drawResetScroll24('ap');
    // Herblore Herbs
    case 'sunleaf_herb':
      return drawHerb24('#4ade80', '#bbf7d0', '#fde047');
    case 'moonpetal_leaf':
      return drawHerb24('#38bdf8', '#e0f2fe', '#c084fc');
    case 'emberroot':
      return drawHerb24('#ea580c', '#fdba74', '#fef08a');
    case 'desert_saffron':
      return drawHerb24('#d97706', '#fde047', '#fb7185');
    case 'frostbloom':
      return drawHerb24('#22d3ee', '#ecfeff', '#a5b4fc');
    case 'emberbloom_herb':
      return drawHerb24('#dc2626', '#fb923c', '#fef08a');
    // Herblore Elixirs
    case 'elixir_might':
      return drawElixir24('#dc2626', '#fca5a5', '#f59e0b');
    case 'elixir_arcana':
      return drawElixir24('#2563eb', '#93c5fd', '#c084fc');
    case 'elixir_ironbark':
      return drawElixir24('#16a34a', '#86efac', '#eab308');
    case 'elixir_swiftfoot':
      return drawElixir24('#d97706', '#fde047', '#38bdf8');
    case 'elixir_scholar':
      return drawElixir24('#9333ea', '#e9d5ff', '#fde047');
    case 'elixir_frostfury':
      return drawElixir24('#0284c7', '#bae6fd', '#f472b6');
    // Runecrafting Essence & Runes
    case 'rune_essence':
      return drawRuneEssence24();
    case 'waystone_rune':
      return drawRuneStone24('#0284c7', '#7dd3fc', '#ffffff');
    case 'ember_surge_rune':
      return drawRuneStone24('#c2410c', '#fb923c', '#fef08a');
    case 'aegis_ward_rune':
      return drawRuneStone24('#15803d', '#4ade80', '#dcfce7');
    case 'astral_overcharge_rune':
      return drawRuneStone24('#7e22ce', '#d8b4fe', '#fde047');
    case 'hearth_ward_rune':
      return drawRuneStone24('#b45309', '#fbbf24', '#fef9c3');
    case 'frostbite_ward_rune':
      return drawRuneStone24('#0369a1', '#67e8f9', '#ecfeff');
    case 'obsidian_wrath_rune':
      return drawRuneStone24('#7f1d1d', '#fb7185', '#fde047');
    // Desert Oasis Catch & Biome Gear
    case 'raw_oasis_koi':
      return drawRawFish24('koi');
    case 'spiced_oasis_koi':
      return drawCookedFood24('carp');
    case 'scorpion_fang_blade':
      return drawSword24('valen');
    case 'solaris_rod':
      return drawStaff24('archlich');
    case 'dune_recurve':
      return drawBow24('windrunner');
    case 'sunfire_amulet':
      return drawAmulet24('starlight');
    case 'glacier_greatsword':
      return drawSword24('moonlit');
    case 'glacier_longstaff':
      return drawStaff24('frostweave');
    case 'aurora_greatbow':
      return drawBow24('eclipse');
    case 'frostcrown_mantle':
      return drawCape24('starlight');
    case 'ascendant_signet':
      return drawRing24();
    case 'caldera_sunblade':
      return drawSword24('moonlit');
    case 'caldera_emberstaff':
      return drawStaff24('archlich');
    case 'caldera_ashbow':
      return drawBow24('eclipse');
    case 'caldera_obsidian_plate':
      return drawArmor24('warden');
    case 'caldera_magma_band':
      return drawRing24();
    // Fractured Belfry PQ Pass & Multi-Clear Exclusive Eyewear
    case 'belfry_pass':
      return drawBelfryGearPass24();
    case 'belfry_apprentice_monocle':
      return drawEyewear24('monocle');
    case 'cracked_astrolabe_spectacles':
      return drawEyewear24('cracked');
    case 'gilded_astrolabe_spectacles':
      return drawEyewear24('gilded');
    // Era 2 Flagship Ironfang Warfront PQ Multi-Clear Exclusive Eyewear
    case 'ironfang_scout_goggles':
      return drawEyewear24('monocle');
    case 'warfront_tactician_visor':
      return drawEyewear24('cracked');
    case 'sovereign_ironfang_visor':
      return drawEyewear24('gilded');
    // Era 2 Frontier Diary Capes, Warlord Krag Boss Core, Crafted Gear & Set Pieces
    case 'frontier_bastion_diary_cape':
    case 'goblin_outpost_diary_cape':
    case 'timberlands_diary_cape':
      return drawCape24('gatherer');
    case 'bonechill_barrows_diary_cape':
      return drawCape24('crypt');
    case 'ironfang_fortress_diary_cape':
    case 'ashen_ruins_diary_cape':
    case 'cinder_flats_diary_cape':
    case 'slag_trenches_diary_cape':
    case 'emberforged_sovereign_mantle':
      return drawCape24('crimson');
    case 'vanguard_camp_diary_cape':
    case 'foundry_approach_diary_cape':
    case 'ironfang_raider_cloak':
      return drawCape24('gatherer');
    case 'warlord_ironfang_core':
    case 'ashen_citadel_raid_core':
      return drawOre24('magma');
    case 'frontier_artisan_hood':
      return drawHelm24('coif');
    case 'frontier_artisan_coat':
      return drawArmor24('jerkin');
    case 'frontier_prospector_ring':
      return drawRing24();
    case 'ironfang_vanguard_helm':
      return drawHelm24('coif');
    case 'ironfang_vanguard_plate':
      return drawArmor24('warden');
    case 'ironfang_vanguard_greaves':
      return drawBoots24();
    case 'ironfang_vanguard_bulwark':
      return drawShield24('aegis');
    case 'hexweave_hood':
      return drawHelm24('coif');
    case 'hexweave_mantle':
      return drawArmor24('robe');
    case 'hexweave_grasp':
      return drawGloves24('astral');
    case 'hexweave_focus':
      return drawGrimoire24();
    case 'timberland_stalker_cap':
      return drawHelm24('coif');
    case 'timberland_stalker_jerkin':
      return drawArmor24('jerkin');
    case 'timberland_stalker_treads':
      return drawBoots24();
    case 'timberland_stalker_quiver':
      return drawQuiver24();
    case 'siegebreaker_helm':
      return drawHelm24('coif');
    case 'siegebreaker_cuirass':
      return drawArmor24('warden');
    case 'siegebreaker_gauntlets':
      return drawGloves24('crypt');
    case 'siegebreaker_signet':
      return drawRing24();
    case 'barrowbound_mask':
      return drawHelm24('ember_crown');
    case 'barrowbound_shroud':
      return drawArmor24('robe');
    case 'barrowbound_greaves':
      return drawBoots24();
    case 'barrowbound_band':
      return drawRing24();
    case 'warlord_ironfang_crown':
      return drawHelm24('ember_crown');
    case 'warlord_ironfang_warplate':
      return drawArmor24('warden');
    case 'warlord_ironfang_mantle':
      return drawCape24('crimson');
    case 'warlord_ironfang_signet':
      return drawRing24();
    case 'ironfang_warcleaver':
      return drawSword24('valen');
    case 'ironfang_siegebow':
      return drawBow24('eclipse');
    case 'ironfang_hexstaff':
      return drawStaff24('archlich');
    // Era 2 & Era 3 Regional Diary Capes, Boss Cores & Masterworks
    case 'catacombs_diary_cape':
      return drawCape24('crypt');
    case 'citadel_diary_cape':
      return drawCape24('crimson');
    case 'archlich_phylactery_core':
      return drawImbuedHeart24();
    case 'ashen_titan_core':
      return drawOre24('magma');
    case 'phylactery_greatsword':
      return drawSword24('moonlit');
    case 'phylactery_warbow':
      return drawBow24('eclipse');
    case 'phylactery_runestaff':
      return drawStaff24('archlich');
    case 'ashen_sovereign_blade':
      return drawSword24('valen');
    case 'ashen_sovereign_bow':
      return drawBow24('eclipse');
    case 'ashen_sovereign_staff':
      return drawStaff24('archlich');
    // Era 6 Starlight Shoals Weapons & Starlight Sovereign Set
    case 'astral_tideblade':
      return drawSword24('moonlit');
    case 'astral_tidestaff':
      return drawStaff24('frostweave');
    case 'astral_tidebow':
      return drawBow24('eclipse');
    case 'starlight_sovereign_helm':
      return drawHelm24('ember_crown');
    case 'starlight_sovereign_plate':
      return drawArmor24('warden');
    case 'starlight_sovereign_cloak':
      return drawCape24('starlight');
    case 'starlight_sovereign_ring':
      return drawRing24();
    case 'starfall_salvage_goblet':
      return drawSalvageGoblet24();
    // Era 2 Skilling Parity Crafted Gear & Runecrafting Imbue Runes
    case 'frontier_tracker_boots':
      return drawBoots24();
    case 'barrow_silk_gloves':
      return drawGloves24('crypt');
    case 'catacomb_ruby_circlet':
      return drawHelm24('ember_crown');
    case 'ironfang_fury_imbue_rune':
      return drawRuneStone24('#991b1b', '#f87171', '#fde047');
    case 'bastion_bulwark_imbue_rune':
      return drawRuneStone24('#1e3a8a', '#60a5fa', '#e0f2fe');
    case 'catacomb_soul_imbue_rune':
      return drawRuneStone24('#581c87', '#c084fc', '#f3e8ff');
    // Era 3 Artificer, Imbue Runes & 8-Player Ashen Citadel Raid Masterworks
    case 'foundry_artificer_apron':
      return drawArmor24('warden');
    case 'sovereign_ashblade':
      return drawSword24('valen');
    case 'sovereign_cinderstaff':
      return drawStaff24('archlich');
    case 'sovereign_basalt_bow':
      return drawBow24('eclipse');
    case 'emberforged_sovereign_crown':
      return drawHelm24('ember_crown');
    case 'emberforged_sovereign_plate':
      return drawArmor24('warden');
    case 'cinderforge_imbue_rune':
      return drawRuneStone24('#9a3412', '#fb923c', '#fef08a');
    case 'obsidian_raid_imbue_rune':
      return drawRuneStone24('#881337', '#fb7185', '#fde047');
    // Era 4 Sunscorched Desert Parity Gear, 6/6 Diary Capes & 8-Player Sunspire Vault Raid #2
    case 'sunspire_vault_raid_core':
      return drawGem24(true, '#b45309', '#f59e0b', '#fef08a');
    case 'sunspire_solarblade':
      return drawSword24('valen');
    case 'sunspire_prismstaff':
      return drawStaff24('archlich');
    case 'sunspire_miragebow':
      return drawBow24('eclipse');
    case 'sunspire_archon_crown':
    case 'obelisk_warden_crown':
    case 'scarab_carapace_helm':
    case 'oasis_nomad_turban':
    case 'mirage_weaver_veil':
    case 'sandstorm_stalker_hood':
      return drawHelm24('ember_crown');
    case 'sunspire_archon_plate':
    case 'sunspire_templar_plate':
    case 'obelisk_warden_cuirass':
    case 'scarab_carapace_plate':
    case 'oasis_nomad_tunic':
    case 'caravan_outrider_coat':
    case 'mirage_weaver_robe':
    case 'sandstorm_stalker_jerkin':
      return drawArmor24('warden');
    case 'sunspire_archon_mantle':
    case 'dunes_diary_cape':
    case 'oasis_haven_diary_cape':
    case 'caravan_road_diary_cape':
    case 'mirage_canyon_diary_cape':
    case 'obelisk_basin_diary_cape':
    case 'sunspire_approaches_diary_cape':
      return drawCape24('sunspire');
    case 'sunspire_raid_imbue_rune':
      return drawRuneStone24('#b45309', '#facc15', '#67e8f9');
  }

  // Fallback by template icon category
  const icon = ITEM_TEMPLATES[templateId]?.icon ?? templateId;
  switch (icon) {
    case 'goblet':
      return drawSalvageGoblet24();
    case 'herb':
    case 'sunleaf_herb':
      return drawHerb24('#4ade80', '#bbf7d0', '#fde047');
    case 'elixir':
      return drawElixir24('#9333ea', '#e9d5ff', '#fde047');
    case 'rune_essence':
      return drawRuneEssence24();
    case 'rune':
      return drawRuneStone24('#7e22ce', '#d8b4fe', '#ffffff');
    case 'hp_pot':
    case 'potion_hp':
      return drawHealthPotion24('minor');
    case 'mp_pot':
    case 'potion_mp':
      return drawManaPotion24('minor');
    case 'stone':
    case 'starlight_stone':
      return drawStarlightStone24();
    case 'charm':
    case 'safe_charm':
      return drawSafeCharm24();
    case 'scroll_ap':
    case 'scroll_town':
      return drawResetScroll24('ap');
    case 'scroll_sp':
      return drawResetScroll24('sp');
    case 'scroll':
    case 'scroll_100':
      return drawUpgradeScroll24('100');
    case 'scroll_60':
      return drawUpgradeScroll24('60');
    case 'scroll_10':
      return drawUpgradeScroll24('10');
    case 'scroll_armor':
      return drawUpgradeScroll24('armor');
    case 'scroll_dark':
      return drawUpgradeScroll24('dark');
    case 'sword':
      return drawSword24('iron');
    case 'shield':
      return drawShield24('buckler');
    case 'orb':
      return drawGrimoire24();
    case 'quiver':
      return drawQuiver24();
    case 'staff':
      return drawStaff24('apprentice');
    case 'bow':
      return drawBow24('ashwood');
    case 'armor':
      return drawArmor24('hauberk');
    case 'helm':
      return drawHelm24('coif');
    case 'eyewear':
      return drawEyewear24('cracked');
    case 'boots':
      return drawBoots24();
    case 'ring':
      return drawRing24();
    case 'cape':
      return drawCape24('crimson');
    case 'gloves':
      return drawGloves24('leather');
    case 'amulet':
      return drawAmulet24('bronze');
    case 'fishing_pole':
      return drawFishingPole24('ash');
    case 'axe':
      return drawWoodAxe24('iron');
    case 'tool':
    case 'pickaxe':
      return drawPickaxe24('bronze');
    case 'ore':
      return drawOre24('copper');
    case 'bar':
    case 'bronze_bar':
      return drawIngotBar24('bronze');
    case 'iron_bar':
      return drawIngotBar24('iron');
    case 'slime_gel':
      return drawSlimeGel24('vial');
    case 'ancient_seal':
      return drawWarSigil24();
    case 'whetstone':
      return drawWhetstone24();
    case 'coupon':
      return drawPqCoupon24();
    case 'pq_token':
      return drawPqToken24();
    case 'fish':
      return drawRawFish24('perch');
    case 'log':
      return drawLog24('oak');
    case 'food':
      return drawCookedFood24('perch');
    // Wave 1 Skilling Overhaul: Fletching, Arrows, Arrowheads, Staff Blanks & Cross-Class Gear
    case 'feather':
      return drawFletchingFeather24();
    case 'arrow_shaft':
      return drawArrowShaft24();
    case 'bronze_arrowhead':
      return drawArrowhead24('#92400e', '#d97706', '#fde68a');
    case 'iron_arrowhead':
      return drawArrowhead24('#475569', '#94a3b8', '#f1f5f9');
    case 'mithril_arrowhead':
      return drawArrowhead24('#1e40af', '#60a5fa', '#dbeafe');
    case 'starlight_arrowhead':
      return drawArrowhead24('#6d28d9', '#c084fc', '#f5d0fe');
    case 'obsidian_arrowhead':
      return drawArrowhead24('#1f2937', '#dc2626', '#fb923c');
    case 'bronze_arrow':
      return drawArrowBundle24('#92400e', '#d97706', '#fde68a', '#f8fafc');
    case 'iron_arrow':
      return drawArrowBundle24('#475569', '#94a3b8', '#f1f5f9', '#e2e8f0');
    case 'mithril_arrow':
      return drawArrowBundle24('#1e40af', '#60a5fa', '#dbeafe', '#93c5fd');
    case 'starlight_arrow':
      return drawArrowBundle24('#6d28d9', '#c084fc', '#f5d0fe', '#7dd3fc');
    case 'obsidian_arrow':
      return drawArrowBundle24('#1f2937', '#ef4444', '#fb923c', '#fda4af');
    case 'carved_oak_staff_blank':
      return drawStaffBlank24('#78350f', '#b45309', '#f59e0b');
    case 'carved_birch_staff_blank':
      return drawStaffBlank24('#9ca3af', '#e5e7eb', '#ffffff');
    case 'carved_ashwood_staff_blank':
      return drawStaffBlank24('#451a03', '#7c2d12', '#d97706');
    case 'carved_starlight_staff_blank':
      return drawStaffBlank24('#3b0764', '#7e22ce', '#e879f9');
    case 'hardwood_tower_shield':
      return drawWave1Shield24('#92400e', '#d97706', '#94a3b8', '#f1f5f9');
    case 'ashwood_bulwark_shield':
      return drawWave1Shield24('#451a03', '#9a3412', '#3b82f6', '#dbeafe');
    case 'runic_ward_shield':
      return drawWave1Shield24('#334155', '#64748b', '#a855f7', '#e9d5ff');
    case 'carved_oak_war_grip':
      return drawWave1Gloves24('#78350f', '#b45309', '#fef08a');
    case 'heartwood_master_grip':
      return drawWave1Gloves24('#14532d', '#16a34a', '#93c5fd');
    case 'bronze_archer_bracers':
      return drawWave1Gloves24('#92400e', '#d97706', '#fde68a');
    case 'wolfhide_gauntlets':
      return drawWave1Gloves24('#475569', '#94a3b8', '#f8fafc');
    case 'boarhide_warboots':
      return drawWave1Boots24('#713f12', '#a16207', '#fde047');
    case 'mithril_ranger_sabatons':
      return drawWave1Boots24('#1e3a8a', '#3b82f6', '#dbeafe');
    case 'iron_runecirclet':
      return drawWave1Circlet24('#475569', '#cbd5e1', '#38bdf8');
    case 'starlight_spellcrown':
      return drawWave1Circlet24('#6d28d9', '#e879f9', '#fef08a');
    case 'starlight_silk_cloak':
      return drawWave1Cloak24('#4c1d95', '#8b5cf6', '#fde68a');
    // INT-Gated Mage Robes, Pointed Wizard Hats, Gloves & Slippers
    case 'starthread_novice_hat':
      return drawWizardHat24('#1e3a8a', '#3b82f6', '#eab308', '#93c5fd');
    case 'starthread_novice_robe':
      return drawMageRobe24('#1e3a8a', '#3b82f6', '#eab308', '#93c5fd');
    case 'starthread_novice_slippers':
      return drawWave1Boots24('#1e3a8a', '#3b82f6', '#fde047');
    case 'oak_rune_vestment':
      return drawMageRobe24('#3f2e1e', '#6d4c31', '#22c55e', '#fde047');
    case 'leysilk_scholar_hat':
      return drawWizardHat24('#115e59', '#14b8a6', '#e2e8f0', '#5eead4');
    case 'leysilk_scholar_robe':
      return drawMageRobe24('#115e59', '#0d9488', '#cbd5e1', '#5eead4');
    case 'leysilk_scholar_gloves':
      return drawWave1Gloves24('#115e59', '#14b8a6', '#99f6e4');
    case 'leysilk_scholar_slippers':
      return drawWave1Boots24('#115e59', '#0d9488', '#e2e8f0');
    case 'astral_weaver_hat':
      return drawWizardHat24('#4c1d95', '#7c3aed', '#f59e0b', '#fef08a');
    case 'astral_weaver_robe':
      return drawMageRobe24('#3b0764', '#6d28d9', '#f59e0b', '#e9d5ff');
    case 'astral_weaver_wraps':
      return drawWave1Gloves24('#4c1d95', '#7c3aed', '#fde047');
    case 'astral_weaver_boots':
      return drawWave1Boots24('#4c1d95', '#7c3aed', '#fbbf24');
    case 'starlight_arcana_hat':
      return drawWizardHat24('#0c4a6e', '#0284c7', '#e0f2fe', '#67e8f9');
    case 'starlight_arcana_robe':
      return drawMageRobe24('#0c4a6e', '#0284c7', '#bae6fd', '#ffffff');
    case 'archmage_spire_hat':
      return drawWizardHat24('#4c1036', '#9d174d', '#fbbf24', '#67e8f9');
    case 'archmage_spire_robe':
      return drawMageRobe24('#3b0a2a', '#831843', '#f59e0b', '#67e8f9');
    case 'archmage_spire_gloves':
      return drawWave1Gloves24('#4c1036', '#9d174d', '#fde047');
    case 'archmage_spire_boots':
      return drawWave1Boots24('#4c1036', '#9d174d', '#67e8f9');
    // DEX-Gated Ranger Hoods, Jerkins/Brigandines, Bracers & Boots
    case 'meadowscout_hood':
      return drawRangerHood24('#2a3d20', '#4d6b3b', '#c29863', '#e5b94c');
    case 'meadowscout_jerkin':
      return drawRangerJerkin24('#2a3d20', '#4d6b3b', '#8c6239', '#e5b94c');
    case 'meadowscout_treads':
      return drawWave1Boots24('#382515', '#6e4e2e', '#719655');
    case 'briarstalker_hood':
      return drawRangerHood24('#3b2314', '#6b4226', '#cbd5e1', '#f5b041');
    case 'briarstalker_boots':
      return drawWave1Boots24('#3b2314', '#6b4226', '#cbd5e1');
    case 'briarstalker_quiver':
      return drawQuiver24();
    case 'thornwood_ranger_hood':
      return drawRangerHood24('#0a3324', '#165b42', '#94a3b8', '#fbbf24');
    case 'thornwood_ranger_brigandine':
      return drawRangerJerkin24('#0a3324', '#165b42', '#64748b', '#fbbf24');
    case 'thornwood_ranger_bracers':
      return drawWave1Gloves24('#0a3324', '#165b42', '#cbd5e1');
    case 'thornwood_ranger_boots':
      return drawWave1Boots24('#0a3324', '#165b42', '#cbd5e1');
    case 'windrider_marksman_hood':
      return drawRangerHood24('#083344', '#155e75', '#bae6fd', '#67e8f9');
    case 'windrider_marksman_brigandine':
      return drawRangerJerkin24('#083344', '#155e75', '#475569', '#67e8f9');
    case 'windrider_marksman_bracers':
      return drawWave1Gloves24('#083344', '#155e75', '#67e8f9');
    case 'windrider_marksman_boots':
      return drawWave1Boots24('#083344', '#155e75', '#67e8f9');
    case 'cinderstalker_hood':
      return drawRangerHood24('#1c1110', '#452b29', '#c2410c', '#fde047');
    case 'cinderstalker_vest':
      return drawRangerJerkin24('#1c1110', '#452b29', '#9a3412', '#fb923c');
    case 'cinderstalker_treads':
      return drawWave1Boots24('#1c1110', '#452b29', '#fb923c');
    // STR-Gated Knight 2nd-Job Warplate Set (Valiant Bastion)
    case 'valiant_bastion_helm':
      return drawKnightGreathelm24('#172554', '#3b64ad', '#93c5fd', '#fde047');
    case 'valiant_bastion_plate':
      return drawKnightPlate24('#172554', '#2b4c8c', '#93c5fd', '#fde047');
    case 'valiant_bastion_gauntlets':
      return drawWave1Gloves24('#172554', '#3b64ad', '#fde047');
    case 'valiant_bastion_greaves':
      return drawWave1Boots24('#172554', '#3b64ad', '#fde047');
    // Mining Uncut Gems & Crafting Cut Gems
    case 'uncut_sapphire':
      return drawGem24(false, '#1d4ed8', '#3b82f6', '#93c5fd');
    case 'uncut_emerald':
      return drawGem24(false, '#15803d', '#22c55e', '#86efac');
    case 'uncut_ruby':
      return drawGem24(false, '#991b1b', '#ef4444', '#fca5a5');
    case 'uncut_diamond':
      return drawGem24(false, '#64748b', '#e2e8f0', '#ffffff');
    case 'uncut_starlight_opal':
      return drawGem24(false, '#7e22ce', '#c084fc', '#67e8f9');
    case 'uncut_obsidian_heart':
      return drawGem24(false, '#18181b', '#dc2626', '#fb923c');
    case 'cut_sapphire':
      return drawGem24(true, '#1d4ed8', '#3b82f6', '#bfdbfe');
    case 'cut_emerald':
      return drawGem24(true, '#15803d', '#22c55e', '#bbf7d0');
    case 'cut_ruby':
      return drawGem24(true, '#991b1b', '#ef4444', '#fecaca');
    case 'cut_diamond':
      return drawGem24(true, '#94a3b8', '#f1f5f9', '#ffffff');
    case 'cut_starlight_opal':
      return drawGem24(true, '#6d28d9', '#e879f9', '#a5f3fc');
    case 'cut_obsidian_heart':
      return drawGem24(true, '#27272a', '#ef4444', '#fde047');
    // Crafted Gem Rings & Necklaces (All Classes!)
    case 'sapphire_mana_ring':
      return drawGemRing24('#b45309', '#f59e0b', '#2563eb', '#93c5fd');
    case 'emerald_hawkeye_ring':
      return drawGemRing24('#64748b', '#cbd5e1', '#16a34a', '#86efac');
    case 'ruby_vanguard_ring':
      return drawGemRing24('#64748b', '#e2e8f0', '#dc2626', '#fca5a5');
    case 'diamond_bulwark_ring':
      return drawGemRing24('#2563eb', '#93c5fd', '#e2e8f0', '#ffffff');
    case 'starlight_opal_ring':
      return drawGemRing24('#7e22ce', '#e879f9', '#38bdf8', '#f5d0fe');
    case 'obsidian_heart_ring':
      return drawGemRing24('#27272a', '#71717a', '#ef4444', '#fde047');
    case 'windrune_quiver_charm':
      return drawGemRing24('#0f766e', '#2dd4bf', '#a855f7', '#ccfbf1');
    case 'sapphire_channel_amulet':
      return drawGemNecklace24('#b45309', '#fbbf24', '#2563eb', '#93c5fd');
    case 'emerald_artisan_necklace':
      return drawGemNecklace24('#64748b', '#cbd5e1', '#16a34a', '#86efac');
    case 'ruby_valor_amulet':
      return drawGemNecklace24('#92400e', '#f59e0b', '#dc2626', '#fca5a5');
    case 'diamond_sovereign_amulet':
      return drawGemNecklace24('#1d4ed8', '#93c5fd', '#e2e8f0', '#ffffff');
    case 'starlight_opal_necklace':
      return drawGemNecklace24('#6d28d9', '#d8b4fe', '#38bdf8', '#f5d0fe');
    case 'obsidian_heart_amulet':
      return drawGemNecklace24('#27272a', '#a1a1aa', '#ef4444', '#fde047');
    // Runecrafting Spell Runes & Scrolls
    case 'spark_rune':
      return drawSpellRune24('#7c2d12', '#f59e0b', '#fef08a');
    case 'frost_rune':
      return drawSpellRune24('#1e3a8a', '#38bdf8', '#e0f2fe');
    case 'astral_rune':
      return drawSpellRune24('#4c1d95', '#a855f7', '#f3e8ff');
    case 'solar_rune':
      return drawSpellRune24('#9a3412', '#f97316', '#fef08a');
    case 'starlight_rune':
      return drawSpellRune24('#3b0764', '#e879f9', '#67e8f9');
    case 'scroll_60_mag':
      return drawWave1Scroll24('#1d4ed8', '#60a5fa', '#e0f2fe');
    case 'scroll_60_def':
      return drawWave1Scroll24('#15803d', '#4ade80', '#dcfce7');
    // === Wave 2: Wayfaring, Farming, Non-Violent Ranching & Cross-Class Wearables ===
    case 'wayfarer_mark':
      return drawWayfarerMark24();
    case 'wayfarer_stride_boots':
      return drawWave1Boots24('#064e3b', '#10b981', '#fef3c7');
    case 'wayfarer_windstride_tonic':
      return drawWave2Tonic24('#047857', '#34d399', '#fef08a');
    case 'wheat_seed':
      return drawSeedPacket24('#a16207', '#facc15', '#fef08a');
    case 'sunberry_seed':
      return drawSeedPacket24('#9f1239', '#fb7185', '#fde047');
    case 'flax_seed':
      return drawSeedPacket24('#1d4ed8', '#60a5fa', '#dbeafe');
    case 'sunleaf_seed':
      return drawSeedPacket24('#15803d', '#4ade80', '#bbf7d0');
    case 'sweetroot_seed':
      return drawSeedPacket24('#9a3412', '#fb923c', '#fed7aa');
    case 'moonpetal_seed':
      return drawSeedPacket24('#0369a1', '#7dd3fc', '#e0f2fe');
    case 'emberroot_seed':
      return drawSeedPacket24('#991b1b', '#f97316', '#fde047');
    case 'starlight_lotus_seed':
      return drawSeedPacket24('#581c87', '#c084fc', '#67e8f9');
    case 'golden_wheat':
      return drawWave2Harvest24('wheat', '#ca8a04', '#facc15', '#fef08a');
    case 'sunberry_cluster':
      return drawWave2Harvest24('berry', '#be123c', '#fb7185', '#fde047');
    case 'spun_flax':
      return drawWave2Harvest24('flax', '#2563eb', '#93c5fd', '#f8fafc');
    case 'sweetroot_tuber':
      return drawWave2Harvest24('root', '#9a3412', '#fb923c', '#4ade80');
    case 'starlight_lotus':
      return drawWave2Harvest24('lotus', '#6d28d9', '#c084fc', '#67e8f9');
    case 'ranch_feed':
      return drawWave2Ranch24('feed', '#92400e', '#d97706', '#84cc16');
    case 'ranch_egg':
      return drawWave2Ranch24('egg', '#d6d3d1', '#fef9c3', '#ffffff');
    case 'plume_feather':
      return drawWave2Ranch24('feather', '#0284c7', '#7dd3fc', '#ffffff');
    case 'soft_wool':
      return drawWave2Ranch24('wool', '#cbd5e1', '#f8fafc', '#ffffff');
    case 'fresh_milk':
      return drawWave2Ranch24('milk', '#94a3b8', '#f8fafc', '#bae6fd');
    case 'savory_ranch_provisions':
      return drawWave2Ranch24('parcel', '#78350f', '#d97706', '#f87171');
    case 'golden_honeycomb':
      return drawWave2Ranch24('honey', '#b45309', '#f59e0b', '#fef08a');
    case 'prime_ranch_cut':
      return drawWave2Ranch24('roast', '#7f1d1d', '#dc2626', '#fde68a');
    case 'ember_fleece':
      return drawWave2Ranch24('wool', '#9a3412', '#fb923c', '#fef08a');
    case 'starlight_fleece':
      return drawWave2Ranch24('wool', '#581c87', '#c084fc', '#67e8f9');
    case 'royal_ranch_feast_box':
      return drawWave2Ranch24('hamper', '#92400e', '#fbbf24', '#c084fc');
    case 'shepherd_wool_cloak':
      return drawWave1Cloak24('#78716c', '#e7e5e4', '#84cc16');
    case 'emberfleece_mantle':
      return drawWave1Cloak24('#9a3412', '#ea580c', '#fef08a');
    case 'starlight_alpaca_cloak':
      return drawWave1Cloak24('#4c1d95', '#a855f7', '#67e8f9');
    case 'hearth_omelette':
      return drawWave2Meal24('omelette', '#ca8a04', '#facc15', '#22c55e');
    case 'sunberry_tart':
      return drawWave2Meal24('tart', '#b45309', '#fb7185', '#fef3c7');
    case 'hearty_ranch_stew':
      return drawWave2Meal24('stew', '#78350f', '#ea580c', '#fef08a');
    case 'honey_glazed_roast':
      return drawWave2Meal24('roast', '#92400e', '#f59e0b', '#fef08a');
    case 'starlight_feast_platter':
      return drawWave2Meal24('platter', '#581c87', '#fbbf24', '#67e8f9');
    // === Era 1 Skilling Overhaul Items ===
    case 'pine_log':
      return drawLog24('willow');
    case 'quarry_tin_ore':
      return drawOre24('iron');
    case 'pine_longbow':
      return drawBow24('silkstrung');
    case 'tin_riveted_buckler':
      return drawShield24('bronze_buckler');
    case 'golden_wheat_flatbread':
      return drawWave2Meal24('tart', '#b45309', '#facc15', '#fef9c3');
    case 'pine_smoked_perch':
      return drawCookedFood24('perch');
    case 'sunberry_hearth_galette':
      return drawWave2Meal24('tart', '#9f1239', '#fb7185', '#fef08a');
    case 'sweet_milk_berry_custard':
      return drawWave2Meal24('tart', '#d97706', '#fffbeb', '#fb7185');
    case 'hunters_boar_egg_skillet':
      return drawWave2Meal24('omelette', '#991b1b', '#facc15', '#4ade80');
    case 'mirrorlake_trout_pie':
      return drawWave2Meal24('tart', '#0369a1', '#f59e0b', '#e0f2fe');
    case 'shepherds_moonpetal_stew':
      return drawWave2Meal24('stew', '#4c1d95', '#7dd3fc', '#fef08a');
    case 'valenhold_anchor_loaf':
      return drawWave2Meal24('platter', '#92400e', '#f59e0b', '#fef9c3');
    case 'swiftfoot_trail_brew':
      return drawElixir24('#059669', '#6ee7b7', '#fde047');
    case 'stonehide_draught':
      return drawElixir24('#475569', '#cbd5e1', '#fbbf24');
    case 'aldous_scholar_tea':
      return drawElixir24('#b45309', '#fde68a', '#38bdf8');
    case 'anointed_briar_ward_oil':
      return drawElixir24('#7e22ce', '#d8b4fe', '#4ade80');
    case 'heartland_gather_draught':
      return drawElixir24('#15803d', '#86efac', '#7dd3fc');
    case 'hearth_spark_imbue_rune':
      return drawRuneStone24('#b45309', '#f59e0b', '#fef9c3');
    case 'wayfarer_gale_imbue_rune':
      return drawRuneStone24('#047857', '#34d399', '#ecfdf5');
    case 'starloom_ward_imbue_rune':
      return drawRuneStone24('#581c87', '#a855f7', '#e0f2fe');
    default:
      return drawStarlightStone24();
  }
}

function drawWayfarerMark24(): HTMLCanvasElement {
  return makeCanvas(24, 24, (ctx) => {
    // Octagonal emerald compass medallion with gold rim & winged star
    px(ctx, 7, 3, '#b45309', 10, 18);
    px(ctx, 3, 7, '#b45309', 18, 10);
    px(ctx, 5, 5, '#f59e0b', 14, 14);
    px(ctx, 6, 6, '#047857', 12, 12);
    px(ctx, 7, 7, '#10b981', 10, 10);
    px(ctx, 8, 8, '#34d399', 4, 4);
    // Compass arrow chevron
    px(ctx, 11, 6, '#fef08a', 2, 12);
    px(ctx, 6, 11, '#fef08a', 12, 2);
    px(ctx, 10, 10, '#ffffff', 4, 4);
  });
}

function drawWave2Tonic24(dark: string, mid: string, hi: string): HTMLCanvasElement {
  return makeCanvas(24, 24, (ctx) => {
    px(ctx, 9, 3, '#78350f', 6, 3); // cork
    px(ctx, 8, 6, '#cbd5e1', 8, 3); // neck
    px(ctx, 5, 9, '#1e293b', 14, 12);
    px(ctx, 6, 10, dark, 12, 10);
    px(ctx, 7, 11, mid, 10, 8);
    px(ctx, 8, 12, hi, 4, 3);
    px(ctx, 13, 15, '#ffffff', 2, 2);
  });
}

function drawSeedPacket24(dark: string, mid: string, hi: string): HTMLCanvasElement {
  return makeCanvas(24, 24, (ctx) => {
    // Cozy twine-tied linen seed pouch with colorful emblem
    px(ctx, 8, 3, '#92400e', 8, 3);
    px(ctx, 9, 6, '#78350f', 6, 2); // twine tie
    px(ctx, 5, 8, '#78350f', 14, 13);
    px(ctx, 6, 9, '#d6b48c', 12, 11);
    px(ctx, 7, 10, '#ecd3b1', 10, 9);
    // Colored seed/sprout badge on front
    px(ctx, 8, 11, dark, 8, 7);
    px(ctx, 9, 12, mid, 6, 5);
    px(ctx, 10, 12, hi, 3, 2);
    px(ctx, 11, 10, '#22c55e', 2, 2);
  });
}

function drawWave2Harvest24(
  shape: 'wheat' | 'berry' | 'flax' | 'root' | 'lotus',
  dark: string,
  mid: string,
  hi: string
): HTMLCanvasElement {
  return makeCanvas(24, 24, (ctx) => {
    if (shape === 'wheat') {
      px(ctx, 6, 13, '#854d0e', 12, 3); // binding ribbon
      for (const sx of [7, 11, 15]) {
        px(ctx, sx, 6, dark, 2, 14);
        px(ctx, sx - 1, 4, mid, 4, 6);
        px(ctx, sx, 4, hi, 2, 3);
      }
      return;
    }
    if (shape === 'berry') {
      px(ctx, 8, 4, '#15803d', 8, 4);
      px(ctx, 10, 3, '#4ade80', 4, 2);
      for (const [bx, by] of [
        [7, 9],
        [12, 9],
        [9, 13],
        [13, 14],
        [6, 14]
      ]) {
        px(ctx, bx, by, dark, 5, 5);
        px(ctx, bx + 1, by + 1, mid, 3, 3);
        px(ctx, bx + 1, by + 1, hi, 1, 1);
      }
      return;
    }
    if (shape === 'flax') {
      px(ctx, 6, 7, dark, 12, 11);
      px(ctx, 7, 8, mid, 10, 9);
      px(ctx, 8, 9, hi, 8, 2);
      px(ctx, 8, 13, hi, 8, 2);
      px(ctx, 10, 6, '#fbbf24', 4, 13);
      return;
    }
    if (shape === 'root') {
      px(ctx, 9, 3, '#15803d', 6, 5);
      px(ctx, 10, 3, hi, 4, 3);
      px(ctx, 7, 8, dark, 10, 9);
      px(ctx, 8, 9, mid, 8, 7);
      px(ctx, 9, 17, dark, 6, 4);
      px(ctx, 10, 10, '#fed7aa', 3, 3);
      return;
    }
    // Starlight Lotus blossom
    px(ctx, 6, 14, '#15803d', 12, 4);
    px(ctx, 5, 9, dark, 14, 7);
    px(ctx, 7, 6, mid, 10, 9);
    px(ctx, 9, 4, hi, 6, 8);
    px(ctx, 10, 7, '#ffffff', 4, 4);
  });
}

function drawWave2Ranch24(
  shape: 'feed' | 'egg' | 'feather' | 'wool' | 'milk' | 'parcel' | 'honey' | 'roast' | 'hamper',
  dark: string,
  mid: string,
  hi: string
): HTMLCanvasElement {
  return makeCanvas(24, 24, (ctx) => {
    if (shape === 'egg') {
      px(ctx, 8, 4, dark, 8, 16);
      px(ctx, 6, 7, dark, 12, 11);
      px(ctx, 7, 7, mid, 10, 11);
      px(ctx, 9, 5, mid, 6, 14);
      px(ctx, 9, 7, hi, 3, 5);
      px(ctx, 14, 12, '#d97706', 2, 2);
      return;
    }
    if (shape === 'feather') {
      px(ctx, 5, 16, '#78350f', 4, 4);
      for (let i = 0; i < 11; i++) {
        px(ctx, 7 + i, 15 - i, dark, 4, 4);
        px(ctx, 8 + i, 15 - i, mid, 2, 3);
      }
      px(ctx, 14, 5, hi, 4, 4);
      return;
    }
    if (shape === 'wool') {
      px(ctx, 5, 8, dark, 14, 10);
      px(ctx, 7, 5, dark, 10, 14);
      px(ctx, 6, 8, mid, 12, 9);
      px(ctx, 8, 6, mid, 8, 12);
      px(ctx, 8, 8, hi, 5, 4);
      px(ctx, 13, 11, hi, 3, 3);
      return;
    }
    if (shape === 'milk') {
      px(ctx, 9, 3, '#475569', 6, 3);
      px(ctx, 7, 6, dark, 10, 15);
      px(ctx, 8, 7, mid, 8, 13);
      px(ctx, 8, 10, hi, 8, 4);
      px(ctx, 9, 8, '#ffffff', 2, 10);
      return;
    }
    if (shape === 'honey') {
      px(ctx, 6, 5, dark, 12, 14);
      px(ctx, 7, 6, mid, 10, 12);
      px(ctx, 8, 7, hi, 3, 3);
      px(ctx, 13, 7, hi, 3, 3);
      px(ctx, 10, 11, hi, 4, 3);
      px(ctx, 8, 15, hi, 3, 2);
      return;
    }
    if (shape === 'feed' || shape === 'parcel' || shape === 'hamper') {
      px(ctx, 4, 8, dark, 16, 12);
      px(ctx, 5, 9, mid, 14, 10);
      px(ctx, 10, 8, hi, 4, 12);
      px(ctx, 5, 12, hi, 14, 2);
      px(ctx, 7, 5, hi, 10, 3);
      return;
    }
    // Prime Ranch Cut
    px(ctx, 4, 8, dark, 16, 10);
    px(ctx, 5, 9, mid, 14, 8);
    px(ctx, 7, 10, '#f87171', 8, 5);
    px(ctx, 15, 11, hi, 4, 4);
    px(ctx, 16, 12, '#ffffff', 2, 2);
  });
}

function drawWave2Meal24(
  style: 'omelette' | 'tart' | 'stew' | 'roast' | 'platter',
  dark: string,
  mid: string,
  hi: string
): HTMLCanvasElement {
  return makeCanvas(24, 24, (ctx) => {
    // Serving dish / skillet base
    px(ctx, 3, 13, '#475569', 18, 7);
    px(ctx, 4, 14, '#cbd5e1', 16, 4);
    if (style === 'stew') {
      px(ctx, 5, 9, dark, 14, 9);
      px(ctx, 6, 10, mid, 12, 6);
      px(ctx, 8, 11, hi, 3, 2);
      px(ctx, 13, 11, '#4ade80', 3, 2);
      px(ctx, 9, 5, '#e2e8f0', 2, 4);
      px(ctx, 13, 4, '#e2e8f0', 2, 5);
      return;
    }
    px(ctx, 5, 8, dark, 14, 8);
    px(ctx, 6, 9, mid, 12, 6);
    px(ctx, 8, 7, hi, 8, 3);
    px(ctx, 9, 10, '#ffffff', 3, 2);
  });
}

function drawBelfryGearPass24(): HTMLCanvasElement {
  return makeCanvas(24, 24, (ctx) => {
    // Brass cogwheel teeth
    px(ctx, 10, 3, '#b45309', 4, 18);
    px(ctx, 3, 10, '#b45309', 18, 4);
    px(ctx, 5, 5, '#d97706', 14, 14);
    px(ctx, 6, 6, '#f59e0b', 12, 12);
    px(ctx, 7, 7, '#fde68a', 4, 3);
    // Starlight azure hub core
    px(ctx, 9, 9, '#0284c7', 6, 6);
    px(ctx, 10, 10, '#38bdf8', 4, 4);
    px(ctx, 10, 10, '#ffffff', 2, 2);
  });
}

function drawEyewear24(variant: 'monocle' | 'cracked' | 'gilded'): HTMLCanvasElement {
  return makeCanvas(24, 24, (ctx) => {
    if (variant === 'monocle') {
      // Brass hanging chain
      px(ctx, 16, 13, '#b45309', 2, 6);
      px(ctx, 14, 18, '#f59e0b', 3, 2);
      // Single gilded brass rim
      px(ctx, 6, 6, '#78350f', 11, 11);
      px(ctx, 7, 7, '#f59e0b', 9, 9);
      px(ctx, 8, 8, '#0ea5e9', 7, 7);
      px(ctx, 9, 9, '#bae6fd', 4, 4);
      px(ctx, 9, 9, '#ffffff', 2, 2);
      return;
    }
    const rimDark = variant === 'gilded' ? '#b45309' : '#78350f';
    const rimBright = variant === 'gilded' ? '#fde047' : '#f59e0b';
    const lensLeft = variant === 'gilded' ? '#38bdf8' : '#0ea5e9';
    const lensRight = variant === 'gilded' ? '#c084fc' : '#38bdf8';

    // Temple arms tucked diagonally behind frames
    px(ctx, 3, 7, rimDark, 3, 2);
    px(ctx, 18, 7, rimDark, 3, 2);
    px(ctx, 5, 6, rimBright, 2, 2);
    px(ctx, 17, 6, rimBright, 2, 2);

    // Left frame & lens
    px(ctx, 2, 8, rimDark, 9, 9);
    px(ctx, 3, 9, rimBright, 7, 7);
    px(ctx, 4, 10, lensLeft, 5, 5);
    px(ctx, 5, 11, '#e0f2fe', 2, 2);
    px(ctx, 5, 11, '#ffffff', 1, 1);

    // Ornate nose bridge
    px(ctx, 11, 10, rimDark, 2, 3);
    px(ctx, 11, 11, variant === 'gilded' ? '#ffffff' : rimBright, 2, 1);

    // Right frame & lens (with signature diagonal fracture line on 'cracked'!)
    px(ctx, 13, 8, rimDark, 9, 9);
    px(ctx, 14, 9, rimBright, 7, 7);
    px(ctx, 15, 10, lensRight, 5, 5);
    px(ctx, 16, 11, '#e0f2fe', 2, 2);
    if (variant === 'cracked') {
      // Iconic hairline starlight fracture across the right lens!
      px(ctx, 15, 10, '#fef08a', 1, 1);
      px(ctx, 16, 11, '#ffffff', 1, 1);
      px(ctx, 17, 12, '#fef08a', 1, 1);
      px(ctx, 18, 13, '#ffffff', 1, 1);
      px(ctx, 19, 14, '#fef08a', 1, 1);
      px(ctx, 18, 11, '#bae6fd', 1, 1);
    } else {
      // Mythic star-glint sparks above gilded frames
      px(ctx, 11, 5, '#fef08a', 2, 2);
      px(ctx, 17, 11, '#ffffff', 2, 2);
      px(ctx, 4, 15, '#fde047', 1, 1);
      px(ctx, 19, 15, '#fde047', 1, 1);
    }
  });
}

function drawUpgradeScroll24(variant: '100' | '60' | '10' | 'armor' | 'dark'): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    const pal =
      variant === 'dark'
        ? { paper: '#3b2e47', hi: '#5a446e', rib: '#9333ea', gem: '#f43f5e', roller: '#1f1629' }
        : variant === '10'
          ? { paper: '#f5e0a3', hi: '#fff4cc', rib: '#f59e0b', gem: '#fef08a', roller: '#78350f' }
          : variant === '60'
            ? { paper: '#f2e2bf', hi: '#fff8e1', rib: '#2563eb', gem: '#93c5fd', roller: '#6b3e1f' }
            : variant === 'armor'
              ? { paper: '#e6e8dc', hi: '#f7fae8', rib: '#16a34a', gem: '#86efac', roller: '#593b21' }
              : { paper: '#ebd7b2', hi: '#faf0dc', rib: '#b45309', gem: '#fde68a', roller: '#6b3e1f' };
    px(ctx, 4, 4, pal.roller, 16, 3);
    px(ctx, 4, 17, pal.roller, 16, 3);
    px(ctx, 3, 4, '#eab308', 2, 3);
    px(ctx, 19, 4, '#eab308', 2, 3);
    px(ctx, 3, 17, '#eab308', 2, 3);
    px(ctx, 19, 17, '#eab308', 2, 3);
    px(ctx, 6, 7, pal.paper, 12, 10);
    px(ctx, 7, 7, pal.hi, 10, 4);
    px(ctx, 6, 11, pal.rib, 12, 2);
    px(ctx, 10, 9, pal.rib, 4, 6);
    px(ctx, 11, 10, pal.gem, 2, 4);
    if (variant === '10' || variant === 'dark') {
      px(ctx, 17, 6, pal.gem, 1, 3);
      px(ctx, 16, 7, pal.gem, 3, 1);
    }
  });
  return applyPixelOutline(c, '#16110c');
}

function drawCape24(variant: 'crimson' | 'crypt' | 'starlight' | 'gatherer' | 'sunspire'): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    const pal =
      variant === 'starlight'
        ? { dark: '#1a2752', mid: '#3b64cc', hi: '#7dd3fc', trim: '#fde047' }
        : variant === 'sunspire'
          ? { dark: '#422006', mid: '#ca8a04', hi: '#fde047', trim: '#67e8f9' }
          : variant === 'crypt'
            ? { dark: '#271e2b', mid: '#4b3854', hi: '#8a6899', trim: '#f59e0b' }
            : variant === 'gatherer'
              ? { dark: '#164532', mid: '#2f855a', hi: '#68d391', trim: '#facc15' }
              : { dark: '#6b1d24', mid: '#b0303b', hi: '#e05865', trim: '#e5b94c' };
    // Cloak collar & golden clasp
    px(ctx, 7, 4, pal.trim, 10, 2);
    px(ctx, 10, 5, '#fff5b8', 4, 2);
    // Broad billowing fabric silhouette
    px(ctx, 6, 6, pal.dark, 12, 5);
    px(ctx, 5, 11, pal.dark, 14, 6);
    px(ctx, 4, 17, pal.dark, 16, 4);
    px(ctx, 7, 7, pal.mid, 10, 12);
    px(ctx, 6, 12, pal.mid, 12, 7);
    // Vertical drapery highlights
    px(ctx, 8, 7, pal.hi, 2, 11);
    px(ctx, 13, 8, pal.hi, 2, 10);
    // Ornate hem trim
    px(ctx, 5, 19, pal.trim, 14, 2);
    if (variant === 'starlight') {
      px(ctx, 11, 10, '#ffffff', 1, 1);
      px(ctx, 15, 14, '#fef08a', 1, 1);
    }
  });
  return applyPixelOutline(c, '#16110c');
}

function drawGloves24(variant: 'leather' | 'crypt' | 'astral' | 'gatherer'): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    const pal =
      variant === 'astral'
        ? { dark: '#1e3a6e', mid: '#3b82f6', hi: '#93c5fd', trim: '#fde047' }
        : variant === 'crypt'
          ? { dark: '#2d3140', mid: '#586075', hi: '#9ba6bf', trim: '#f59e0b' }
          : variant === 'gatherer'
            ? { dark: '#1e4d33', mid: '#388e5c', hi: '#7be0a0', trim: '#d9a441' }
            : { dark: '#57361e', mid: '#8f5b34', hi: '#c78c5a', trim: '#d9a441' };
    // Gauntlet cuff + plated hand & articulated fingers
    px(ctx, 5, 15, pal.trim, 12, 5);
    px(ctx, 6, 16, pal.dark, 10, 3);
    px(ctx, 6, 8, pal.dark, 11, 8);
    px(ctx, 7, 9, pal.mid, 9, 6);
    px(ctx, 8, 9, pal.hi, 3, 5);
    // Thumb & armored fingertips
    px(ctx, 16, 11, pal.mid, 3, 4);
    px(ctx, 7, 5, pal.mid, 2, 4);
    px(ctx, 10, 4, pal.hi, 2, 5);
    px(ctx, 13, 5, pal.mid, 2, 4);
  });
  return applyPixelOutline(c, '#16110c');
}

function drawAmulet24(variant: 'bronze' | 'starlight' | 'gatherer'): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    const pal =
      variant === 'starlight'
        ? { chain: '#cbd5e1', rim: '#facc15', gemDark: '#0284c7', gemMid: '#38bdf8', gemHi: '#e0f2fe' }
        : variant === 'gatherer'
          ? { chain: '#d9a441', rim: '#eab308', gemDark: '#15803d', gemMid: '#4ade80', gemHi: '#dcfce7' }
          : { chain: '#b47b38', rim: '#d9994a', gemDark: '#9a3412', gemMid: '#f97316', gemHi: '#ffedd5' };
    // Hanging chain arc
    px(ctx, 8, 4, pal.chain, 8, 1);
    px(ctx, 6, 5, pal.chain, 2, 4);
    px(ctx, 16, 5, pal.chain, 2, 4);
    px(ctx, 8, 9, pal.chain, 2, 3);
    px(ctx, 14, 9, pal.chain, 2, 3);
    // Ornate diamond/teardrop pendant setting
    px(ctx, 8, 11, pal.rim, 8, 8);
    px(ctx, 10, 10, pal.rim, 4, 11);
    px(ctx, 9, 12, pal.gemDark, 6, 6);
    px(ctx, 10, 12, pal.gemMid, 4, 5);
    px(ctx, 10, 12, pal.gemHi, 2, 2);
  });
  return applyPixelOutline(c, '#16110c');
}

function drawResetScroll24(variant: 'ap' | 'sp'): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    const ribbonDark = variant === 'ap' ? '#1c4d8c' : '#5b218a';
    const ribbonMid = variant === 'ap' ? '#3b82f6' : '#a855f7';
    const ribbonHi = variant === 'ap' ? '#93c5fd' : '#e9d5ff';
    // Wooden scroll rollers (top & bottom)
    px(ctx, 4, 4, '#6b3e1f', 16, 3);
    px(ctx, 5, 4, '#a66838', 14, 1);
    px(ctx, 4, 17, '#6b3e1f', 16, 3);
    px(ctx, 5, 18, '#8c5328', 14, 1);
    // Golden end caps
    px(ctx, 3, 4, '#eab308', 2, 3);
    px(ctx, 19, 4, '#eab308', 2, 3);
    px(ctx, 3, 17, '#eab308', 2, 3);
    px(ctx, 19, 17, '#eab308', 2, 3);
    // Warm parchment body
    px(ctx, 6, 7, '#d9c296', 12, 10);
    px(ctx, 7, 7, '#f5e6c4', 10, 9);
    px(ctx, 8, 8, '#fff7e0', 6, 2);
    // Arcane rune lines
    px(ctx, 8, 10, '#a88a5e', 8, 1);
    px(ctx, 8, 13, '#a88a5e', 8, 1);
    // Colored center ribbon & glowing wax crest
    px(ctx, 6, 11, ribbonDark, 12, 2);
    px(ctx, 7, 11, ribbonMid, 10, 1);
    px(ctx, 10, 9, ribbonDark, 4, 6);
    px(ctx, 11, 10, ribbonMid, 2, 4);
    px(ctx, 11, 11, ribbonHi, 2, 2);
  });
  return applyPixelOutline(c, '#16110c');
}

function drawFishingPole24(variant: 'driftwood' | 'ash' | 'riverwood' | 'starlight'): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    const rodDark =
      variant === 'starlight'
        ? '#1f4d78'
        : variant === 'riverwood'
          ? '#4a2b17'
          : variant === 'driftwood'
            ? '#75583c'
            : '#633c1e';
    const rodMid =
      variant === 'starlight'
        ? '#3d8fd6'
        : variant === 'riverwood'
          ? '#7a4926'
          : variant === 'driftwood'
            ? '#b08b63'
            : '#966237';
    const rodHi =
      variant === 'starlight'
        ? '#a6e6ff'
        : variant === 'riverwood'
          ? '#b37644'
          : variant === 'driftwood'
            ? '#dec29e'
            : '#c9935d';
    const reel =
      variant === 'starlight'
        ? '#ffd54f'
        : variant === 'riverwood' || variant === 'driftwood'
          ? '#d9a441'
          : '#8c8378';
    const line = variant === 'starlight' ? '#b8f4ff' : '#dce8f0';

    // Curved diagonal rod from bottom-left (4,20) to upper-right (16,4)
    const pts: Array<[number, number]> = [
      [4, 20], [5, 19], [6, 18], [7, 17], [8, 15], [9, 14], [10, 12],
      [11, 10], [12, 8], [13, 7], [14, 5], [15, 4], [16, 4]
    ];
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i];
      px(ctx, x, y, i < 4 ? rodDark : rodMid, i < 4 ? 2 : 1, i < 4 ? 2 : 1);
      if (i >= 2 && i < 11) px(ctx, x, y - 1, rodHi, 1, 1);
    }
    // Cork grip + brass/gold reel
    px(ctx, 4, 19, '#b8864d', 3, 2);
    px(ctx, 7, 17, reel, 3, 3);
    px(ctx, 8, 18, '#fff2b2', 1, 1);

    // Fishing line hanging down from tip (17,5) to bobber (17,15)
    px(ctx, 17, 5, line, 1, 10);
    // Bobber + curved steel hook
    const bobTop = variant === 'starlight' ? '#6fe6ff' : '#e03c31';
    px(ctx, 16, 14, bobTop, 3, 2);
    px(ctx, 16, 16, '#f4f7fa', 3, 2);
    px(ctx, 17, 18, '#c7d2de', 1, 2);
    px(ctx, 18, 19, '#c7d2de', 2, 1);
    px(ctx, 19, 18, '#ffffff', 1, 1);
    if (variant === 'starlight') {
      px(ctx, 15, 3, '#fff6b0', 1, 1);
      px(ctx, 19, 12, '#9cecff', 1, 1);
    }
  });
  return applyPixelOutline(c, '#16110c');
}

function drawCastNet24(): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Coiled rope grip at top-left
    px(ctx, 9, 4, '#a67b4b', 5, 2);
    px(ctx, 10, 5, '#e2be8a', 3, 1);
    // Expanding woven mesh net dome fanning down-right
    const rows: Array<[number, number, number]> = [
      [8, 6, 7],
      [7, 8, 9],
      [6, 10, 11],
      [5, 12, 13],
      [4, 14, 15],
      [4, 16, 15]
    ];
    for (let r = 0; r < rows.length; r++) {
      const [sx, sy, w] = rows[r];
      for (let x = sx; x < sx + w; x++) {
        const isGrid = (x + r) % 2 === 0;
        px(ctx, x, sy, isGrid ? '#d7b47c' : '#7a5a33', 1, 2);
      }
    }
    // Lead sinker beads along bottom rim of net!
    for (let x = 4; x <= 18; x += 3) {
      px(ctx, x, 18, '#64748b', 2, 2);
      px(ctx, x, 18, '#cbd5e1', 1, 1);
    }
  });
  return applyPixelOutline(c, '#16110c');
}

function drawFlyRod24(variant: 'willow' | 'starlight'): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    const shaft = variant === 'starlight' ? '#38bdf8' : '#65a30d';
    const hi = variant === 'starlight' ? '#e0f2fe' : '#bef264';
    const line = variant === 'starlight' ? '#f0abfc' : '#fef08a';
    const fly = variant === 'starlight' ? '#fde047' : '#fb7185';
    // Whippy ultra-slender diagonal fly rod
    for (let i = 0; i < 14; i++) {
      const x = 4 + Math.round(i * 0.85);
      const y = 20 - i;
      px(ctx, x, y, shaft, 1, 1);
      if (i % 3 === 1) px(ctx, x, y - 1, hi, 1, 1);
    }
    // Cork grip & sleek gold fly reel
    px(ctx, 4, 19, '#c69358', 3, 2);
    px(ctx, 6, 17, '#eab308', 2, 2);
    // Sweeping figure-8 silk fly line ribbon
    px(ctx, 16, 6, line, 2, 1);
    px(ctx, 18, 7, line, 2, 1);
    px(ctx, 19, 8, line, 1, 3);
    px(ctx, 17, 11, line, 2, 1);
    px(ctx, 16, 12, line, 1, 3);
    px(ctx, 17, 15, line, 2, 2);
    // Feathered bright dry-fly lure!
    px(ctx, 18, 17, fly, 3, 2);
    px(ctx, 19, 16, '#ffffff', 2, 1);
  });
  return applyPixelOutline(c, '#16110c');
}

function drawFishingSpear24(): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Long wooden spear shaft diagonal
    for (let i = 0; i < 14; i++) {
      const x = 4 + i;
      const y = 20 - i;
      px(ctx, x, y, '#6b4222', 2, 2);
      px(ctx, x, y, '#a46a3b', 1, 1);
    }
    // Rope lash collar
    px(ctx, 13, 9, '#d6b174', 3, 3);
    // Three-pronged barbed steel fishing trident head
    px(ctx, 16, 6, '#94a3b8', 3, 3);
    px(ctx, 18, 4, '#e2e8f0', 2, 2);
    px(ctx, 15, 4, '#cbd5e1', 2, 3);
    px(ctx, 18, 7, '#cbd5e1', 3, 2);
    px(ctx, 19, 3, '#ffffff', 1, 1);
  });
  return applyPixelOutline(c, '#16110c');
}

function drawHarpoon24(variant: 'iron' | 'obsidian'): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    const shaft = variant === 'obsidian' ? '#312e45' : '#475569';
    const blade = variant === 'obsidian' ? '#f97316' : '#cbd5e1';
    const edge = variant === 'obsidian' ? '#fef08a' : '#ffffff';
    const rope = variant === 'obsidian' ? '#fb923c' : '#c89b63';
    // Heavy forged iron/obsidian harpoon shaft
    for (let i = 0; i < 13; i++) {
      const x = 4 + i;
      const y = 20 - i;
      px(ctx, x, y, shaft, 2, 2);
    }
    // Wide wicked barbed harpoon tip
    px(ctx, 15, 5, blade, 5, 5);
    px(ctx, 17, 4, edge, 3, 2);
    px(ctx, 18, 6, edge, 2, 2);
    // Rear anchor barb
    px(ctx, 13, 6, blade, 2, 2);
    px(ctx, 16, 10, blade, 2, 2);
    // Coiled heavy tether rope attached to shaft
    px(ctx, 5, 13, rope, 4, 2);
    px(ctx, 4, 15, rope, 2, 4);
    px(ctx, 6, 17, rope, 4, 2);
    px(ctx, 9, 14, rope, 2, 3);
  });
  return applyPixelOutline(c, '#16110c');
}

function drawWoodAxe24(variant: 'iron' | 'steel' | 'runic'): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    const haftDark = variant === 'runic' ? '#2c1e38' : variant === 'steel' ? '#57281c' : '#5e391c';
    const haftMid = variant === 'runic' ? '#4d3663' : variant === 'steel' ? '#8c4529' : '#945f32';
    const bladeDark = variant === 'runic' ? '#1c4257' : variant === 'steel' ? '#525e6e' : '#575c66';
    const bladeMid = variant === 'runic' ? '#2c8fa8' : variant === 'steel' ? '#95a5b8' : '#8d96a3';
    const edge = variant === 'runic' ? '#8ff6ff' : variant === 'steel' ? '#f0f7ff' : '#dce4f0';

    // Diagonal wooden handle from bottom-left (5,20) to top-right (16,7)
    for (let i = 0; i < 13; i++) {
      const x = 5 + Math.round(i * 0.85);
      const y = 19 - i;
      px(ctx, x, y, haftDark, 2, 2);
      px(ctx, x, y, haftMid, 1, 1);
    }
    // Leather/gold pommel wrap
    px(ctx, 4, 19, variant === 'runic' ? '#e5b84b' : '#3a2214', 3, 2);

    // Curved axe blade head mounted near upper handle (11..19, 4..13)
    px(ctx, 12, 5, bladeDark, 5, 6);
    px(ctx, 13, 6, bladeMid, 5, 6);
    px(ctx, 15, 7, bladeMid, 4, 6);
    // Gleaming curved cutting edge
    px(ctx, 18, 7, edge, 2, 5);
    px(ctx, 17, 12, edge, 2, 2);
    px(ctx, 16, 6, edge, 2, 1);
    if (variant === 'steel') {
      // Crimson collar band
      px(ctx, 11, 8, '#c93b2b', 3, 2);
    } else if (variant === 'runic') {
      // Glowing golden collar + cyan rune inlay
      px(ctx, 11, 8, '#ffd54f', 3, 2);
      px(ctx, 15, 9, '#b8fbff', 2, 2);
    }
  });
  return applyPixelOutline(c, '#16110c');
}

function drawRawFish24(
  variant: 'perch' | 'trout' | 'bass' | 'carp' | 'moonfin' | 'salmon' | 'koi' | 'cinder'
): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    const palettes: Record<
      typeof variant,
      { back: string; body: string; belly: string; fin: string; stripe?: string; glint?: string }
    > = {
      perch: { back: '#496e87', body: '#8cb3cc', belly: '#dceaf2', fin: '#618299', stripe: '#385469' },
      trout: { back: '#566b4e', body: '#9bb39c', belly: '#e8d7ce', fin: '#7a8f6f', stripe: '#e07a84', glint: '#c93838' },
      bass: { back: '#285936', body: '#4c9459', belly: '#cce6be', fin: '#326e41', stripe: '#1e4228' },
      carp: { back: '#c97814', body: '#f5b82e', belly: '#fff0a6', fin: '#e85826', glint: '#fff9d6' },
      moonfin: { back: '#2b245e', body: '#5f52b8', belly: '#b9b4f2', fin: '#9c7dff', glint: '#e4deff' },
      salmon: { back: '#9e2a5c', body: '#eb6585', belly: '#ffd1cc', fin: '#52d6f5', glint: '#fff4a3' },
      koi: { back: '#0d9488', body: '#38d9c0', belly: '#fef3c7', fin: '#f59e0b', stripe: '#f97316', glint: '#ffffff' },
      cinder: { back: '#451a03', body: '#b91c1c', belly: '#fb923c', fin: '#f97316', stripe: '#fde047', glint: '#fef08a' }
    };
    const pal = palettes[variant];

    // Tail fin (left side, x=3..6)
    px(ctx, 3, 8, pal.fin, 2, 3);
    px(ctx, 3, 13, pal.fin, 2, 3);
    px(ctx, 5, 10, pal.fin, 2, 4);

    // Dorsal & ventral fins
    px(ctx, 10, 6, pal.fin, 5, 2);
    px(ctx, 11, 16, pal.fin, 4, 2);

    // Plump fish torso (x=6..19, y=8..16)
    px(ctx, 7, 9, pal.body, 12, 6);
    px(ctx, 9, 8, pal.back, 8, 2);
    px(ctx, 9, 14, pal.belly, 8, 2);
    px(ctx, 19, 10, pal.body, 2, 4);
    // Highlight scales
    px(ctx, 10, 10, pal.belly, 5, 1);

    if (pal.stripe) {
      if (variant === 'trout') {
        px(ctx, 9, 11, pal.stripe, 7, 1);
        px(ctx, 10, 9, pal.glint!, 1, 1);
        px(ctx, 13, 10, pal.glint!, 1, 1);
        px(ctx, 15, 9, pal.glint!, 1, 1);
      } else if (variant === 'koi') {
        px(ctx, 9, 9, pal.stripe, 3, 3);
        px(ctx, 14, 11, pal.stripe, 2, 3);
      } else {
        px(ctx, 10, 9, pal.stripe, 1, 4);
        px(ctx, 13, 9, pal.stripe, 1, 4);
        px(ctx, 16, 9, pal.stripe, 1, 3);
      }
    }
    if (variant === 'carp' || variant === 'moonfin' || variant === 'salmon' || variant === 'koi' || variant === 'cinder') {
      px(ctx, 12, 10, pal.glint ?? '#ffffff', 2, 1);
      px(ctx, 18, 6, pal.glint ?? '#ffffff', 1, 1);
    }

    // Gill & expressive pixel eye
    px(ctx, 16, 10, pal.back, 1, 4);
    px(ctx, 18, 10, '#16110c', 2, 2);
    px(ctx, 18, 10, '#ffffff', 1, 1);
  });
  return applyPixelOutline(c, '#16110c');
}

function drawLog24(variant: 'oak' | 'birch' | 'willow' | 'elderwood' | 'ashen'): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    const barkDark =
      variant === 'birch'
        ? '#b8b2a6'
        : variant === 'willow'
          ? '#424d36'
          : variant === 'elderwood'
            ? '#2e1e38'
            : variant === 'ashen'
              ? '#1c1917'
              : '#4f2f18';
    const barkMid =
      variant === 'birch'
        ? '#e3dfd5'
        : variant === 'willow'
          ? '#63734f'
          : variant === 'elderwood'
            ? '#4e3361'
            : variant === 'ashen'
              ? '#3b3330'
              : '#7d4d27';
    const barkHi =
      variant === 'birch'
        ? '#f7f5f0'
        : variant === 'willow'
          ? '#85996c'
          : variant === 'elderwood'
            ? '#704d8a'
            : variant === 'ashen'
              ? '#574c47'
              : '#a36b3b';
    const cutOuter = variant === 'elderwood' ? '#c97828' : variant === 'ashen' ? '#9a3412' : '#d9b077';
    const cutInner = variant === 'elderwood' ? '#ffd54f' : variant === 'ashen' ? '#fb923c' : '#f2d9a8';

    // Angled cylindrical timber log
    px(ctx, 4, 12, barkDark, 14, 6);
    px(ctx, 5, 10, barkMid, 13, 6);
    px(ctx, 6, 9, barkHi, 11, 2);
    // Subtle wood grain & bark marks
    if (variant === 'birch') {
      px(ctx, 7, 11, '#3b3732', 3, 1);
      px(ctx, 12, 13, '#3b3732', 3, 1);
      px(ctx, 8, 15, '#3b3732', 2, 1);
    } else if (variant === 'willow') {
      px(ctx, 7, 12, '#3d8c4f', 2, 4);
      px(ctx, 12, 10, '#5cd675', 2, 3);
    } else if (variant === 'elderwood') {
      px(ctx, 8, 11, '#ffb84d', 3, 1);
      px(ctx, 11, 14, '#ff8f3b', 3, 1);
    } else if (variant === 'ashen') {
      px(ctx, 7, 12, '#f97316', 3, 1);
      px(ctx, 11, 14, '#ef4444', 4, 1);
      px(ctx, 12, 11, '#fde047', 2, 1);
    } else {
      px(ctx, 7, 12, barkDark, 5, 1);
      px(ctx, 10, 14, barkDark, 5, 1);
    }
    // Cut end-grain face on right (x=16..20, y=10..17)
    px(ctx, 16, 10, cutOuter, 4, 7);
    px(ctx, 17, 11, cutInner, 2, 5);
    px(ctx, 18, 13, barkDark, 1, 1);
    // Small twig knot on top
    px(ctx, 10, 7, barkMid, 2, 3);
    px(ctx, 11, 7, barkHi, 1, 2);
  });
  return applyPixelOutline(c, '#16110c');
}

function drawCookedFood24(
  variant:
    | 'burnt'
    | 'perch'
    | 'trout'
    | 'bass'
    | 'carp'
    | 'moonfin'
    | 'stew'
    | 'roast'
    | 'skewer'
    | 'chowder'
    | 'banquet'
    | 'cinder'
): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    if (variant === 'burnt') {
      // Scorched wooden trencher
      px(ctx, 3, 14, '#241b16', 18, 5);
      px(ctx, 4, 15, '#3b2d26', 16, 3);
      px(ctx, 5, 18, '#1a1310', 14, 2);
      // Blackened charred fish/fillet body with ashy crisp crust
      px(ctx, 5, 10, '#111318', 14, 6);
      px(ctx, 6, 9, '#1e222b', 12, 6);
      px(ctx, 7, 10, '#333a47', 8, 2);
      // Charred scorch cracks & tiny smoldering ember fleck
      px(ctx, 8, 11, '#090a0d', 1, 4);
      px(ctx, 11, 10, '#090a0d', 1, 5);
      px(ctx, 14, 11, '#090a0d', 1, 4);
      px(ctx, 13, 12, '#f97316', 2, 1);
      px(ctx, 14, 11, '#ef4444', 1, 1);
      // Curling gray smoke wisps rising from the burned dish
      px(ctx, 7, 6, '#94a3b8', 2, 2);
      px(ctx, 8, 4, '#cbd5e1', 2, 2);
      px(ctx, 13, 5, '#64748b', 2, 3);
      px(ctx, 14, 3, '#94a3b8', 2, 2);
      px(ctx, 17, 6, '#64748b', 1, 2);
      return;
    }

    if (variant === 'stew' || variant === 'chowder') {
      const isChowder = variant === 'chowder';
      // Steaming cast-iron cauldron / timber bowl brimming with hearty stew or chowder
      px(ctx, 4, 12, isChowder ? '#6b3e1f' : '#2d313b', 16, 7);
      px(ctx, 6, 19, isChowder ? '#4d2b15' : '#23262e', 12, 2);
      px(ctx, 5, 13, isChowder ? '#9c6035' : '#474e5e', 3, 5);
      // Rich broth surface
      px(ctx, 5, 10, isChowder ? '#eab676' : '#d95338', 14, 4);
      px(ctx, 6, 11, isChowder ? '#fef3c7' : '#f58c42', 12, 2);
      // Chunks & herb garnish
      px(ctx, 7, 10, isChowder ? '#f8fafc' : '#ff9eb0', 3, 2);
      px(ctx, 13, 10, isChowder ? '#fb923c' : '#ff9eb0', 3, 2);
      px(ctx, 11, 11, '#4ade80', 2, 1);
      // Rising steam wisps
      px(ctx, 8, 6, isChowder ? '#e2e8f0' : '#b8f4ff', 1, 3);
      px(ctx, 12, 4, isChowder ? '#f8fafc' : '#ffe885', 1, 4);
      px(ctx, 16, 6, isChowder ? '#e2e8f0' : '#b8f4ff', 1, 3);
      if (!isChowder) px(ctx, 11, 5, '#ffffff', 1, 1);
      return;
    }

    if (variant === 'skewer') {
      // Diagonal bamboo skewer threaded with seared fish chunks & emerald herbs
      for (let i = 0; i < 16; i++) {
        px(ctx, 4 + i, 19 - i, '#d4a36a', 1, 1);
      }
      // Three sizzling glazed medallions + bright herb/pepper accents
      px(ctx, 6, 14, '#c2410c', 4, 4);
      px(ctx, 7, 14, '#fb923c', 2, 2);
      px(ctx, 10, 10, '#16a34a', 3, 3);
      px(ctx, 11, 10, '#86efac', 1, 1);
      px(ctx, 13, 7, '#b45309', 4, 4);
      px(ctx, 14, 7, '#facc15', 2, 2);
      px(ctx, 17, 4, '#ef4444', 2, 2);
      return;
    }

    if (variant === 'roast' || variant === 'banquet') {
      const isBanquet = variant === 'banquet';
      // Broad golden or oak platter with glazed haunch roast & garnishes
      px(ctx, 2, 14, isBanquet ? '#a16207' : '#5e3a1e', 20, 6);
      px(ctx, 3, 15, isBanquet ? '#facc15' : '#966135', 18, 4);
      px(ctx, 5, 19, isBanquet ? '#854d0e' : '#4a2b14', 14, 2);
      // Glazed boar roast haunch
      px(ctx, 5, 8, '#7c2d12', 11, 8);
      px(ctx, 6, 7, '#b45309', 9, 7);
      px(ctx, 7, 8, '#ea580c', 6, 4);
      px(ctx, 8, 8, '#fdba74', 4, 2);
      // Protruding bone end
      px(ctx, 16, 10, '#e2e8f0', 4, 3);
      px(ctx, 19, 9, '#f8fafc', 2, 5);
      // Roast veggies & golden crown steam for Banquet
      px(ctx, 4, 14, '#4ade80', 3, 2);
      px(ctx, 15, 14, '#f59e0b', 3, 2);
      if (isBanquet) {
        px(ctx, 9, 4, '#fde047', 1, 3);
        px(ctx, 13, 3, '#fde047', 1, 4);
        px(ctx, 11, 14, '#ef4444', 3, 2);
      }
      return;
    }

    // Wooden trencher / banquet plate underneath
    const plateDark =
      variant === 'carp' || variant === 'cinder' ? '#a67521' : variant === 'moonfin' ? '#3a3554' : '#5e3a1e';
    const plateMid =
      variant === 'carp' || variant === 'cinder' ? '#e8bd4a' : variant === 'moonfin' ? '#635c8a' : '#8f5d32';
    px(ctx, 3, 14, plateDark, 18, 5);
    px(ctx, 4, 15, plateMid, 16, 3);
    px(ctx, 5, 18, plateDark, 14, 2);

    // Seared / smoked / gilded / cinder fish fillet on top of plate
    const roastDark =
      variant === 'cinder'
        ? '#7f1d1d'
        : variant === 'moonfin'
          ? '#4b3380'
          : variant === 'carp'
            ? '#b86814'
            : variant === 'bass'
              ? '#6e3b1d'
              : variant === 'trout'
                ? '#b85c35'
                : '#8c5324';
    const roastMid =
      variant === 'cinder'
        ? '#dc2626'
        : variant === 'moonfin'
          ? '#8a68db'
          : variant === 'carp'
            ? '#f5ba38'
            : variant === 'bass'
              ? '#a85f2c'
              : variant === 'trout'
                ? '#e88b54'
                : '#c78342';
    const roastHi =
      variant === 'cinder'
        ? '#fb923c'
        : variant === 'moonfin'
          ? '#d6c2ff'
          : variant === 'carp'
            ? '#fff2a6'
            : variant === 'bass'
              ? '#e09b58'
              : variant === 'trout'
                ? '#ffc499'
                : '#f0ba78';

    px(ctx, 5, 10, roastDark, 14, 6);
    px(ctx, 6, 9, roastMid, 12, 6);
    px(ctx, 7, 10, roastHi, 9, 2);
    // Crisp charcoal sear grill marks
    px(ctx, 8, 10, roastDark, 1, 4);
    px(ctx, 11, 10, roastDark, 1, 4);
    px(ctx, 14, 10, roastDark, 1, 4);

    // Garnishes & rising aroma steam
    if (variant === 'perch') {
      // Bright lemon wedge
      px(ctx, 16, 12, '#ffe047', 3, 3);
      px(ctx, 17, 13, '#fff7b2', 1, 1);
    } else if (variant === 'trout') {
      // Fresh green herb sprig
      px(ctx, 15, 10, '#4ed978', 3, 2);
      px(ctx, 16, 9, '#9bf5b6', 2, 1);
    } else if (variant === 'bass') {
      // Savory smoke curls
      px(ctx, 9, 5, '#d6cfc2', 1, 3);
      px(ctx, 14, 4, '#d6cfc2', 1, 4);
    } else if (variant === 'carp') {
      // Royal herb garnish + golden aura steam
      px(ctx, 6, 13, '#52d976', 2, 2);
      px(ctx, 16, 13, '#52d976', 2, 2);
      px(ctx, 10, 5, '#ffe885', 1, 3);
      px(ctx, 14, 4, '#ffe885', 1, 4);
    } else if (variant === 'moonfin') {
      // Starry garnish + violet-cyan steam
      px(ctx, 16, 10, '#8fe8ff', 2, 2);
      px(ctx, 9, 5, '#c7b0ff', 1, 3);
      px(ctx, 13, 4, '#8fe8ff', 1, 4);
    } else if (variant === 'cinder') {
      // Blazing ember wisps & gold pepper glaze
      px(ctx, 8, 5, '#fb923c', 1, 3);
      px(ctx, 12, 4, '#fde047', 1, 4);
      px(ctx, 16, 5, '#ef4444', 1, 3);
    }
  });
  return applyPixelOutline(c, '#16110c');
}

function drawPickaxe24(tier: 'bronze' | 'iron' | 'mithril' | 'starlight' | 'obsidian'): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    const headDark =
      tier === 'obsidian'
        ? '#1e1b2e'
        : tier === 'starlight'
          ? '#7e22ce'
          : tier === 'mithril'
            ? '#0369a1'
            : tier === 'iron'
              ? '#475569'
              : '#9a4d1e';
    const headMid =
      tier === 'obsidian'
        ? '#4c1d95'
        : tier === 'starlight'
          ? '#c084fc'
          : tier === 'mithril'
            ? '#38bdf8'
            : tier === 'iron'
              ? '#94a3b8'
              : '#d97736';
    const headHi =
      tier === 'obsidian'
        ? '#fb923c'
        : tier === 'starlight'
          ? '#f3e8ff'
          : tier === 'mithril'
            ? '#bae6fd'
            : tier === 'iron'
              ? '#e2e8f0'
              : '#fdba74';

    // Diagonal hardwood handle
    for (let i = 0; i < 13; i++) {
      px(ctx, 5 + i, 18 - i, tier === 'obsidian' ? '#292524' : '#6b4226', 2, 2);
      px(ctx, 5 + i, 18 - i, tier === 'obsidian' ? '#57534e' : '#9a633b', 1, 1);
    }
    // Curved double-tipped pickaxe head
    px(ctx, 9, 4, headDark, 10, 3);
    px(ctx, 10, 4, headMid, 8, 2);
    px(ctx, 12, 4, headHi, 4, 1);
    px(ctx, 7, 6, headMid, 3, 2);
    px(ctx, 6, 7, headHi, 2, 2);
    px(ctx, 17, 6, headMid, 3, 3);
    px(ctx, 18, 8, headHi, 2, 2);
    // Socket collar
    px(ctx, 14, 6, tier === 'obsidian' ? '#f97316' : '#e5b84b', 3, 3);
  });
  return applyPixelOutline(c, '#17120e');
}

function drawShears24(tier: 'bronze' | 'iron' | 'mithril' | 'starlight' | 'obsidian'): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    const bladeDark =
      tier === 'obsidian'
        ? '#2e1065'
        : tier === 'starlight'
          ? '#7e22ce'
          : tier === 'mithril'
            ? '#0369a1'
            : tier === 'iron'
              ? '#475569'
              : '#9a4d1e';
    const bladeMid =
      tier === 'obsidian'
        ? '#581c87'
        : tier === 'starlight'
          ? '#c084fc'
          : tier === 'mithril'
            ? '#38bdf8'
            : tier === 'iron'
              ? '#94a3b8'
              : '#d97736';
    const bladeHi =
      tier === 'obsidian'
        ? '#fb923c'
        : tier === 'starlight'
          ? '#f3e8ff'
          : tier === 'mithril'
            ? '#e0f2fe'
            : tier === 'iron'
              ? '#f1f5f9'
              : '#fed7aa';
    const gripDark = tier === 'obsidian' ? '#292524' : tier === 'starlight' ? '#3b1d5e' : '#5c3419';
    const gripMid = tier === 'obsidian' ? '#57534e' : tier === 'starlight' ? '#6d28d9' : '#8c5328';
    const gripHi = tier === 'obsidian' ? '#a8a29e' : tier === 'starlight' ? '#a855f7' : '#c08450';
    const pivotColor = tier === 'obsidian' ? '#f97316' : '#e5b84b';
    const pivotHi = tier === 'obsidian' ? '#fde047' : '#fef9c3';

    // Upper-left twin finger-loop handle (clean hollow ring)
    px(ctx, 4, 12, gripMid, 3, 1);
    px(ctx, 4, 16, gripDark, 3, 1);
    px(ctx, 3, 13, gripMid, 1, 3);
    px(ctx, 7, 13, gripDark, 1, 3);
    px(ctx, 4, 12, gripHi, 2, 1);
    // Lower-right twin finger-loop handle (clean hollow ring)
    px(ctx, 9, 16, gripMid, 3, 1);
    px(ctx, 9, 20, gripDark, 3, 1);
    px(ctx, 8, 17, gripMid, 1, 3);
    px(ctx, 12, 17, gripDark, 1, 3);
    px(ctx, 9, 16, gripHi, 2, 1);

    // Forged shanks joining handles into central pivot
    px(ctx, 7, 13, gripDark, 2, 2);
    px(ctx, 8, 12, bladeDark, 3, 2);
    px(ctx, 9, 12, bladeMid, 2, 1);
    px(ctx, 10, 15, gripDark, 2, 2);
    px(ctx, 10, 13, bladeDark, 2, 3);
    px(ctx, 11, 13, bladeMid, 1, 2);

    // Upper open pruning blade (sweeping NNE from pivot to tip)
    for (let i = 0; i < 8; i++) {
      const bx = 11 + Math.round(i * 0.55);
      const by = 11 - i;
      const w = i < 5 ? 3 : i < 7 ? 2 : 1;
      px(ctx, bx, by, bladeDark, w, 1);
      px(ctx, bx, by, bladeMid, Math.max(1, w - 1), 1);
      if (i >= 1) {
        px(ctx, bx + Math.max(0, w - 1), by, bladeHi, 1, 1);
      }
    }

    // Lower open pruning blade (sweeping ENE from pivot to tip)
    for (let i = 0; i < 8; i++) {
      const bx = 12 + i;
      const by = 12 - Math.round(i * 0.55);
      const h = i < 5 ? 3 : i < 7 ? 2 : 1;
      px(ctx, bx, by, bladeDark, 1, h);
      px(ctx, bx, by, bladeMid, 1, Math.max(1, h - 1));
      if (i >= 1) {
        px(ctx, bx, by, bladeHi, 1, 1);
      }
    }

    // Brass / Molten central pivot rivet
    px(ctx, 10, 11, pivotColor, 3, 3);
    px(ctx, 11, 11, pivotHi, 1, 1);
    // Tiny emerald herb leaf glint near blade notch so it screams Herblore
    px(ctx, 15, 7, '#22c55e', 1, 1);
    px(ctx, 16, 6, '#86efac', 1, 1);
  });
  return applyPixelOutline(c, '#17120e');
}

function drawOre24(tier: 'copper' | 'iron' | 'mithril' | 'starlight' | 'magma' | 'obsidian'): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    const vein =
      tier === 'starlight'
        ? '#c084fc'
        : tier === 'mithril'
          ? '#38bdf8'
          : tier === 'iron'
            ? '#cbd5e1'
            : tier === 'magma'
              ? '#f97316'
              : tier === 'obsidian'
                ? '#7c3aed'
                : '#e08245';
    const shine =
      tier === 'starlight'
        ? '#f5d0fe'
        : tier === 'mithril'
          ? '#e0f2fe'
          : tier === 'iron'
            ? '#f8fafc'
            : tier === 'magma'
              ? '#fef08a'
              : tier === 'obsidian'
                ? '#ddd6fe'
                : '#fed7aa';
    const rockDark = tier === 'obsidian' ? '#181326' : tier === 'magma' ? '#291d1a' : '#44403c';
    const rockMid = tier === 'obsidian' ? '#261f3d' : tier === 'magma' ? '#3d2c27' : '#57534e';
    const rockLow = tier === 'obsidian' ? '#120e1c' : tier === 'magma' ? '#211715' : '#3a3633';
    const rockHi = tier === 'obsidian' ? '#433863' : tier === 'magma' ? '#5c433b' : '#78716c';

    // Chunky quarry rock silhouette
    px(ctx, 5, 9, rockDark, 14, 10);
    px(ctx, 7, 6, rockMid, 10, 13);
    px(ctx, 4, 12, rockLow, 16, 6);
    px(ctx, 8, 7, rockHi, 8, 3);
    // Glowing mineral crystal seams embedded in stone
    px(ctx, 7, 10, vein, 4, 3);
    px(ctx, 8, 10, shine, 2, 1);
    px(ctx, 13, 8, vein, 4, 4);
    px(ctx, 14, 9, shine, 2, 1);
    px(ctx, 11, 14, vein, 5, 3);
    px(ctx, 12, 14, shine, 2, 1);
  });
  return applyPixelOutline(c, '#171412');
}

function drawIngotBar24(tier: 'bronze' | 'iron' | 'mithril' | 'starlight' | 'magma' | 'obsidian'): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    const dark =
      tier === 'obsidian'
        ? '#1e1b2e'
        : tier === 'magma'
          ? '#9a3412'
          : tier === 'starlight'
            ? '#6b21a8'
            : tier === 'mithril'
              ? '#075985'
              : tier === 'iron'
                ? '#475569'
                : '#92400e';
    const mid =
      tier === 'obsidian'
        ? '#5b21b6'
        : tier === 'magma'
          ? '#ea580c'
          : tier === 'starlight'
            ? '#a855f7'
            : tier === 'mithril'
              ? '#38bdf8'
              : tier === 'iron'
                ? '#94a3b8'
                : '#d97706';
    const hi =
      tier === 'obsidian'
        ? '#ddd6fe'
        : tier === 'magma'
          ? '#fef08a'
          : tier === 'starlight'
            ? '#f3e8ff'
            : tier === 'mithril'
              ? '#e0f2fe'
              : tier === 'iron'
                ? '#f1f5f9'
                : '#fde68a';

    // Trapezoidal smelted metal bullion ingot
    px(ctx, 4, 12, dark, 16, 6);
    px(ctx, 6, 8, mid, 12, 6);
    px(ctx, 8, 7, hi, 8, 2);
    px(ctx, 6, 12, mid, 12, 3);
    px(ctx, 7, 10, hi, 4, 1);
    px(ctx, 14, 13, dark, 5, 4);
  });
  return applyPixelOutline(c, '#171310');
}

function drawWhetstone24(): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Slanted blue-slate honing stone with glowing rune spark
    for (let i = 0; i < 8; i++) {
      px(ctx, 5 + i, 14 - Math.floor(i / 2), '#475569', 7, 5);
      px(ctx, 6 + i, 13 - Math.floor(i / 2), '#64748b', 5, 3);
    }
    px(ctx, 9, 10, '#94a3b8', 6, 2);
    // Glowing arcane sharpening rune
    px(ctx, 11, 11, '#38bdf8', 3, 2);
    px(ctx, 15, 6, '#fde047', 2, 2);
    px(ctx, 16, 4, '#ffffff', 1, 2);
  });
  return applyPixelOutline(c, '#15181e');
}

function drawPqCoupon24(): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Classic golden notched Party Quest pass ticket
    px(ctx, 4, 7, '#b45309', 16, 10);
    px(ctx, 5, 8, '#f59e0b', 14, 8);
    px(ctx, 6, 9, '#fef08a', 12, 6);
    // Ticket notches
    ctx.clearRect(4, 11, 2, 2);
    ctx.clearRect(18, 11, 2, 2);
    // Crimson seal star inside coupon
    px(ctx, 10, 10, '#dc2626', 4, 4);
    px(ctx, 11, 11, '#fde047', 2, 2);
  });
  return applyPixelOutline(c, '#1f150c');
}

function drawPqToken24(): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Gleaming azure-and-gold PQ Commendation Medallion
    px(ctx, 7, 4, '#d97706', 10, 16);
    px(ctx, 5, 6, '#f59e0b', 14, 12);
    px(ctx, 6, 6, '#fde047', 12, 10);
    px(ctx, 8, 8, '#0284c7', 8, 8);
    px(ctx, 9, 9, '#38bdf8', 6, 6);
    // Inner golden star emblem
    px(ctx, 11, 9, '#fef08a', 2, 6);
    px(ctx, 9, 11, '#fef08a', 6, 2);
    px(ctx, 11, 11, '#ffffff', 2, 2);
  });
  return applyPixelOutline(c, '#181410');
}

function drawSlayerHelm24(): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Black Slayer Helmet with curved bone horns, spiked obsidian faceplate & crimson visor
    // Curved ivory horns
    px(ctx, 3, 4, '#e7e5e4', 3, 4);
    px(ctx, 4, 3, '#ffffff', 2, 2);
    px(ctx, 18, 4, '#e7e5e4', 3, 4);
    px(ctx, 18, 3, '#ffffff', 2, 2);
    // Dark obsidian helm dome
    px(ctx, 6, 5, '#18181b', 12, 13);
    px(ctx, 7, 4, '#27272a', 10, 12);
    px(ctx, 8, 5, '#3f3f46', 4, 4); // highlight
    // Crimson slayer crest stripe
    px(ctx, 11, 3, '#dc2626', 2, 7);
    px(ctx, 11, 4, '#f87171', 1, 4);
    // Glowing crimson visor eyes
    px(ctx, 7, 10, '#09090b', 10, 3);
    px(ctx, 8, 11, '#f43f5e', 3, 2);
    px(ctx, 13, 11, '#f43f5e', 3, 2);
    px(ctx, 9, 11, '#fecdd3', 1, 1);
    px(ctx, 14, 11, '#fecdd3', 1, 1);
    // Spiked jaw guard & face mask grille
    px(ctx, 7, 14, '#52525b', 10, 5);
    px(ctx, 8, 15, '#18181b', 2, 3);
    px(ctx, 11, 15, '#18181b', 2, 3);
    px(ctx, 14, 15, '#18181b', 2, 3);
    px(ctx, 9, 19, '#a1a1aa', 6, 1);
  });
  return applyPixelOutline(c, '#0c0a0d');
}

function drawImbuedHeart24(): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Mythic Imbued Heart — pulsing arcane magenta-violet crystalline heart
    px(ctx, 5, 7, '#581c87', 14, 7);
    px(ctx, 6, 5, '#7e22ce', 5, 5);
    px(ctx, 13, 5, '#7e22ce', 5, 5);
    px(ctx, 6, 8, '#a855f7', 12, 7);
    px(ctx, 8, 14, '#9333ea', 8, 4);
    px(ctx, 10, 17, '#7e22ce', 4, 3);
    px(ctx, 11, 19, '#581c87', 2, 2);
    // Radiant pulsing inner core
    px(ctx, 7, 7, '#e879f9', 4, 4);
    px(ctx, 13, 7, '#d946ef', 4, 4);
    px(ctx, 9, 10, '#f5d0fe', 6, 4);
    px(ctx, 10, 11, '#ffffff', 3, 2);
    // Arcane energy sparkles
    px(ctx, 4, 4, '#f0abfc', 1, 1);
    px(ctx, 19, 5, '#e879f9', 1, 1);
    px(ctx, 18, 16, '#f5d0fe', 1, 1);
  });
  return applyPixelOutline(c, '#1c0829');
}

function drawHerb24(leafColor: string, highlight: string, blossom: string): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Twined stem & triple herbal leaf sprig with glowing blossom tip
    px(ctx, 11, 13, '#166534', 2, 8);
    px(ctx, 10, 19, '#15803d', 4, 2);
    // Left leaf
    px(ctx, 5, 10, leafColor, 6, 4);
    px(ctx, 6, 9, highlight, 4, 2);
    px(ctx, 7, 13, '#166534', 4, 2);
    // Right leaf
    px(ctx, 13, 10, leafColor, 6, 4);
    px(ctx, 14, 9, highlight, 4, 2);
    px(ctx, 13, 13, '#166534', 4, 2);
    // Center crown leaf & luminous blossom
    px(ctx, 9, 5, leafColor, 6, 7);
    px(ctx, 10, 5, highlight, 3, 4);
    px(ctx, 10, 4, blossom, 4, 3);
    px(ctx, 11, 3, '#ffffff', 2, 2);
  });
  return applyPixelOutline(c, '#121c14');
}

function drawElixir24(liquid: string, glow: string, trim: string): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Gold-capped alchemical stopper & slender glass neck
    px(ctx, 10, 3, trim, 4, 3);
    px(ctx, 11, 3, '#fef9c3', 2, 1);
    px(ctx, 9, 6, '#e2e8f0', 6, 2);
    px(ctx, 10, 8, '#cbd5e1', 4, 2);
    // Flared alchemist decanter body
    px(ctx, 7, 10, liquid, 10, 9);
    px(ctx, 5, 13, liquid, 14, 5);
    px(ctx, 7, 19, '#1e1b24', 10, 2);
    // Swirl glow & gold collar band
    px(ctx, 9, 9, trim, 6, 2);
    px(ctx, 7, 11, glow, 10, 2);
    px(ctx, 7, 13, '#ffffff', 2, 4);
    px(ctx, 14, 15, glow, 2, 2);
    // Starlight sparkle beside flask
    px(ctx, 18, 6, glow, 1, 3);
    px(ctx, 17, 7, glow, 3, 1);
  });
  return applyPixelOutline(c, '#15121d');
}

function drawRuneEssence24(): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Faceted runic alabaster-violet stone chunk
    px(ctx, 7, 5, '#cbd5e1', 10, 14);
    px(ctx, 5, 8, '#94a3b8', 14, 9);
    px(ctx, 8, 4, '#f8fafc', 7, 5);
    px(ctx, 6, 15, '#64748b', 12, 4);
    // Glowing violet arcane fissures
    px(ctx, 10, 7, '#a78bfa', 3, 9);
    px(ctx, 8, 11, '#c084fc', 8, 2);
    px(ctx, 11, 10, '#ffffff', 2, 3);
  });
  return applyPixelOutline(c, '#191624');
}

function drawRuneStone24(rim: string, sigil: string, core: string): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Smooth oval carved rune tablet
    px(ctx, 6, 4, '#475569', 12, 16);
    px(ctx, 5, 6, '#334155', 14, 12);
    px(ctx, 7, 5, '#64748b', 10, 14);
    px(ctx, 8, 5, '#94a3b8', 6, 2);
    // Carved luminous rune glyph
    px(ctx, 9, 7, rim, 6, 10);
    px(ctx, 10, 8, sigil, 4, 8);
    px(ctx, 8, 11, sigil, 8, 2);
    px(ctx, 11, 10, core, 2, 4);
    px(ctx, 11, 11, '#ffffff', 2, 2);
  });
  return applyPixelOutline(c, '#14151e');
}

function drawGrimoire24(): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Ornate cobalt leather spellbook cover with gold corners & glowing starlight crest
    px(ctx, 5, 4, '#1e3a8a', 14, 16);
    px(ctx, 6, 5, '#2563eb', 12, 14);
    // Book spine & gold clasps
    px(ctx, 5, 4, '#172554', 3, 16);
    px(ctx, 7, 4, '#f59e0b', 1, 16);
    px(ctx, 5, 4, '#fde047', 3, 2);
    px(ctx, 17, 4, '#fde047', 2, 2);
    px(ctx, 5, 18, '#fde047', 3, 2);
    px(ctx, 17, 18, '#fde047', 2, 2);
    // Cream parchment page edges on right & bottom
    px(ctx, 18, 6, '#f5e6c4', 2, 12);
    px(ctx, 8, 19, '#e7d2a4', 11, 1);
    // Glowing arcane star rune on cover
    px(ctx, 12, 8, '#7dd3fc', 2, 8);
    px(ctx, 9, 11, '#7dd3fc', 8, 2);
    px(ctx, 12, 11, '#ffffff', 2, 2);
  });
  return applyPixelOutline(c, '#101628');
}

function drawQuiver24(): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Fletched emerald & gold arrows poking out the top-right mouth
    px(ctx, 13, 3, '#4ade80', 3, 3);
    px(ctx, 16, 4, '#facc15', 3, 3);
    px(ctx, 11, 4, '#86efac', 2, 3);
    px(ctx, 12, 6, '#a16207', 2, 3);
    px(ctx, 15, 6, '#a16207', 2, 3);
    // Diagonal stitched leather quiver body
    for (let i = 0; i < 10; i++) {
      const qx = 12 - Math.floor(i * 0.7);
      const qy = 8 + i;
      px(ctx, qx, qy, '#78350f', 6, 3);
      px(ctx, qx + 1, qy, '#b45309', 4, 2);
    }
    // Gold lip trim & forest wind-charm strap
    px(ctx, 11, 8, '#eab308', 7, 2);
    px(ctx, 7, 13, '#22c55e', 6, 2);
    px(ctx, 5, 18, '#eab308', 5, 2);
  });
  return applyPixelOutline(c, '#1a130c');
}

function drawSlimeGel24(variant: 'vial' | 'core' = 'vial'): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    if (variant === 'core') {
      // Shimmering concentrated emerald slime core glob
      px(ctx, 6, 9, '#15803d', 12, 10);
      px(ctx, 5, 12, '#166534', 14, 6);
      px(ctx, 8, 6, '#22c55e', 8, 12);
      px(ctx, 7, 10, '#4ade80', 10, 7);
      px(ctx, 9, 8, '#bbf7d0', 4, 4);
      px(ctx, 10, 9, '#ffffff', 2, 2);
      px(ctx, 15, 13, '#86efac', 2, 2);
      return;
    }
    // Corked glass reagent jar filled with vibrant emerald slime gel
    px(ctx, 9, 3, '#b88454', 6, 3);
    px(ctx, 8, 6, '#cbd5e1', 8, 2);
    px(ctx, 6, 8, '#94a3b8', 12, 12);
    px(ctx, 7, 9, '#16a34a', 10, 10);
    px(ctx, 7, 10, '#4ade80', 10, 5);
    px(ctx, 8, 11, '#bbf7d0', 3, 3);
    px(ctx, 8, 11, '#ffffff', 2, 1);
    px(ctx, 13, 14, '#86efac', 2, 2);
  });
  return applyPixelOutline(c, '#0e1f14');
}

function drawSilkSpool24(variant: 'silk' | 'twine' = 'silk'): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    const threadDark = variant === 'twine' ? '#a16207' : '#94a3b8';
    const threadMid = variant === 'twine' ? '#eab308' : '#e2e8f0';
    const threadHi = variant === 'twine' ? '#fef08a' : '#ffffff';
    // Wooden top and bottom spool flanges
    px(ctx, 5, 4, '#7c4a21', 14, 3);
    px(ctx, 6, 4, '#b87a42', 12, 1);
    px(ctx, 5, 17, '#7c4a21', 14, 3);
    px(ctx, 6, 17, '#b87a42', 12, 1);
    // Wound thread cylinder with diagonal sheen
    px(ctx, 7, 7, threadDark, 10, 10);
    px(ctx, 8, 7, threadMid, 8, 10);
    px(ctx, 8, 9, threadHi, 7, 2);
    px(ctx, 8, 13, threadHi, 7, 2);
    // Loose trailing strand
    px(ctx, 17, 11, threadHi, 2, 1);
    px(ctx, 18, 12, threadMid, 2, 3);
  });
  return applyPixelOutline(c, '#1c1510');
}

function drawHeartcore24(variant: 'blightwood' | 'caldera' = 'blightwood'): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    const outer = variant === 'caldera' ? '#7f1d1d' : '#14532d';
    const mid = variant === 'caldera' ? '#ea580c' : '#16a34a';
    const hi = variant === 'caldera' ? '#fde047' : '#86efac';
    const bark = variant === 'caldera' ? '#292524' : '#5c3a21';
    // Encasing ancient roots / obsidian ribs
    px(ctx, 6, 4, bark, 12, 16);
    px(ctx, 4, 7, bark, 16, 10);
    // Pulsing organic elemental core crystal inside
    px(ctx, 7, 6, outer, 10, 12);
    px(ctx, 6, 8, mid, 12, 8);
    px(ctx, 8, 7, mid, 8, 10);
    px(ctx, 9, 9, hi, 6, 6);
    px(ctx, 11, 10, '#ffffff', 2, 3);
    // Ambient spark motes
    px(ctx, 4, 4, hi, 1, 2);
    px(ctx, 19, 17, hi, 2, 1);
  });
  return applyPixelOutline(c, '#16110e');
}

function drawBrassLures24(): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Gleaming brass spinner fishing lure with crimson feather & treble hook
    px(ctx, 10, 3, '#fde047', 4, 2);
    px(ctx, 9, 5, '#d97706', 6, 8);
    px(ctx, 10, 6, '#facc15', 4, 6);
    px(ctx, 10, 6, '#fef9c3', 2, 3);
    // Crimson feather tuft
    px(ctx, 9, 13, '#dc2626', 6, 3);
    px(ctx, 10, 14, '#f87171', 4, 2);
    // Curved treble steel hooks
    px(ctx, 11, 16, '#cbd5e1', 2, 4);
    px(ctx, 8, 17, '#e2e8f0', 3, 2);
    px(ctx, 13, 17, '#e2e8f0', 3, 2);
    px(ctx, 7, 16, '#ffffff', 1, 1);
    px(ctx, 16, 16, '#ffffff', 1, 1);
  });
  return applyPixelOutline(c, '#1c150f');
}

function drawToolHead24(kind: 'hatchet' | 'pick'): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    if (kind === 'hatchet') {
      // Forged iron hatchet head with eye socket & gleaming blade bevel
      px(ctx, 6, 6, '#475569', 6, 12);
      px(ctx, 7, 8, '#1e293b', 3, 5); // haft eye socket
      px(ctx, 11, 5, '#64748b', 6, 14);
      px(ctx, 13, 6, '#94a3b8', 5, 12);
      px(ctx, 17, 6, '#f8fafc', 2, 12); // razor edge
    } else {
      // Quenched bronze pickaxe head (curved arc with central haft socket)
      px(ctx, 9, 8, '#9a4d1e', 6, 6);
      px(ctx, 11, 9, '#3b2416', 2, 4); // socket eye
      px(ctx, 4, 10, '#d97736', 16, 3);
      px(ctx, 6, 9, '#f59e0b', 12, 2);
      px(ctx, 3, 12, '#fdba74', 4, 3);
      px(ctx, 17, 12, '#fdba74', 4, 3);
      px(ctx, 3, 14, '#fef3c7', 2, 1);
      px(ctx, 19, 14, '#fef3c7', 2, 1);
    }
  });
  return applyPixelOutline(c, '#16120e');
}

function drawBriarFang24(): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Curved ivory spider fang dripping with bright emerald venom
    px(ctx, 6, 4, '#a8a29e', 5, 4);
    px(ctx, 7, 4, '#f5f5f4', 4, 3);
    px(ctx, 8, 7, '#d6d3d1', 5, 4);
    px(ctx, 9, 7, '#ffffff', 3, 3);
    px(ctx, 10, 10, '#e7e5e4', 5, 4);
    px(ctx, 12, 13, '#4ade80', 5, 4);
    px(ctx, 14, 16, '#22c55e', 4, 3);
    px(ctx, 16, 18, '#bbf7d0', 2, 2);
    // Venom droplet
    px(ctx, 17, 13, '#4ade80', 2, 2);
  });
  return applyPixelOutline(c, '#141a14');
}

function drawWarSigil24(): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Charred iron citadel war-standard with crimson crest & molten emblem
    px(ctx, 4, 4, '#94a3b8', 16, 2);
    px(ctx, 11, 3, '#fde047', 2, 3);
    px(ctx, 6, 6, '#7f1d1d', 12, 11);
    px(ctx, 7, 7, '#dc2626', 10, 9);
    px(ctx, 8, 16, '#7f1d1d', 8, 3);
    px(ctx, 10, 19, '#991b1b', 4, 2);
    // Iron-and-gold war sigil diamond
    px(ctx, 11, 8, '#facc15', 2, 7);
    px(ctx, 9, 10, '#facc15', 6, 3);
    px(ctx, 11, 10, '#fef9c3', 2, 2);
  });
  return applyPixelOutline(c, '#1a0e0e');
}

function drawRelicCrystal24(variant: 'mirage' | 'glacier'): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    const isMirage = variant === 'mirage';
    const dark = isMirage ? '#b45309' : '#0369a1';
    const mid = isMirage ? '#f59e0b' : '#38bdf8';
    const hi = isMirage ? '#fef08a' : '#e0f2fe';
    // Faceted prism / glacier shard
    px(ctx, 10, 3, hi, 4, 3);
    px(ctx, 8, 6, mid, 8, 5);
    px(ctx, 6, 10, dark, 12, 6);
    px(ctx, 7, 10, mid, 10, 5);
    px(ctx, 9, 16, dark, 6, 4);
    // Crisp specular prism planes
    px(ctx, 9, 6, hi, 3, 9);
    px(ctx, 11, 9, '#ffffff', 2, 4);
    if (isMirage) {
      // Sunburst side gleams
      px(ctx, 17, 6, '#fde047', 2, 2);
      px(ctx, 5, 16, '#fb923c', 2, 2);
    } else {
      // Rime frost crystals
      px(ctx, 4, 8, '#bae6fd', 2, 2);
      px(ctx, 18, 12, '#e0f2fe', 2, 2);
    }
  });
  return applyPixelOutline(c, '#141926');
}

function drawSalvageGoblet24(): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Gleaming tarnished-silver chalice with burnished gold rim & sapphire gem medallion
    // Cup rim (warm gold filigree lip)
    px(ctx, 6, 4, '#eab308', 12, 2);
    px(ctx, 7, 4, '#fef08a', 5, 1);
    // Silver chalice bowl
    px(ctx, 7, 6, '#94a3b8', 10, 6);
    px(ctx, 8, 6, '#cbd5e1', 5, 5);
    px(ctx, 9, 7, '#f8fafc', 2, 3);
    px(ctx, 14, 7, '#64748b', 2, 4);
    // Tapered lower cup & gold band
    px(ctx, 8, 12, '#64748b', 8, 2);
    px(ctx, 9, 12, '#eab308', 6, 1);
    // Blue sea-jewel inset on cup belly
    px(ctx, 11, 8, '#0284c7', 2, 2);
    px(ctx, 11, 8, '#7dd3fc', 1, 1);
    // Slender fluted stem & collar knot
    px(ctx, 10, 14, '#94a3b8', 4, 2);
    px(ctx, 11, 15, '#cbd5e1', 2, 3);
    px(ctx, 10, 16, '#eab308', 4, 1);
    // Flared base pedestal
    px(ctx, 7, 18, '#64748b', 10, 2);
    px(ctx, 8, 18, '#cbd5e1', 5, 1);
    px(ctx, 6, 20, '#475569', 12, 1);
    // Crisp specular gleam
    px(ctx, 17, 5, '#fef08a', 2, 2);
  });
  return applyPixelOutline(c, '#141926');
}

function drawFletchingFeather24(): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    px(ctx, 5, 18, '#d6cbb5', 2, 2);
    px(ctx, 7, 16, '#e7e0d0', 2, 2);
    px(ctx, 9, 13, '#f8fafc', 3, 3);
    px(ctx, 11, 10, '#f8fafc', 4, 4);
    px(ctx, 13, 7, '#e2e8f0', 4, 4);
    px(ctx, 15, 5, '#cbd5e1', 4, 3);
    px(ctx, 11, 12, '#94a3b8', 1, 2);
    px(ctx, 14, 9, '#94a3b8', 1, 2);
    px(ctx, 16, 6, '#ffffff', 2, 2);
  });
  return applyPixelOutline(c, '#141926');
}

function drawArrowShaft24(): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    for (let i = 0; i < 14; i++) {
      px(ctx, 4 + i, 18 - i, '#a16207', 2, 2);
      px(ctx, 4 + i, 17 - i, '#d97706', 1, 1);
      px(ctx, 7 + i, 19 - i, '#78350f', 2, 2);
    }
    px(ctx, 10, 12, '#991b1b', 3, 2);
  });
  return applyPixelOutline(c, '#141926');
}

function drawArrowhead24(dark: string, mid: string, light: string): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    px(ctx, 10, 4, light, 4, 3);
    px(ctx, 8, 7, mid, 8, 4);
    px(ctx, 9, 7, light, 3, 3);
    px(ctx, 6, 11, dark, 12, 4);
    px(ctx, 8, 11, mid, 6, 3);
    px(ctx, 10, 15, dark, 4, 4);
    px(ctx, 11, 15, mid, 2, 3);
  });
  return applyPixelOutline(c, '#141926');
}

function drawArrowBundle24(tipDark: string, tipMid: string, tipLight: string, fletch: string): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    for (const off of [-2, 1]) {
      for (let i = 0; i < 11; i++) {
        px(ctx, 6 + off + i, 17 - i, '#92400e', 2, 2);
        px(ctx, 6 + off + i, 16 - i, '#d97706', 1, 1);
      }
      // Feathered tail
      px(ctx, 4 + off, 17, fletch, 3, 2);
      px(ctx, 5 + off, 19, '#cbd5e1', 3, 2);
      // Metal arrowhead tip
      px(ctx, 15 + off, 5, tipDark, 4, 4);
      px(ctx, 16 + off, 5, tipMid, 3, 3);
      px(ctx, 17 + off, 5, tipLight, 2, 2);
    }
  });
  return applyPixelOutline(c, '#141926');
}

function drawStaffBlank24(dark: string, mid: string, light: string): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    for (let i = 0; i < 15; i++) {
      px(ctx, 4 + i, 18 - i, dark, 3, 3);
      px(ctx, 4 + i, 18 - i, mid, 2, 2);
      if (i % 3 === 0) px(ctx, 5 + i, 18 - i, light, 1, 1);
    }
    // Carved top cradle
    px(ctx, 16, 4, light, 4, 4);
    px(ctx, 17, 5, mid, 2, 2);
  });
  return applyPixelOutline(c, '#141926');
}

function drawWave1Shield24(bodyDark: string, bodyMid: string, rim: string, gleam: string): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    px(ctx, 5, 4, rim, 14, 11);
    px(ctx, 6, 15, rim, 12, 3);
    px(ctx, 8, 18, rim, 8, 2);
    px(ctx, 10, 20, rim, 4, 1);
    px(ctx, 7, 6, bodyDark, 10, 9);
    px(ctx, 8, 6, bodyMid, 6, 8);
    px(ctx, 8, 15, bodyDark, 8, 2);
    px(ctx, 10, 9, gleam, 4, 4);
    px(ctx, 11, 10, rim, 2, 2);
    px(ctx, 6, 5, gleam, 4, 1);
  });
  return applyPixelOutline(c, '#141926');
}

function drawWave1Gloves24(dark: string, mid: string, trim: string): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    px(ctx, 5, 7, dark, 13, 11);
    px(ctx, 6, 8, mid, 10, 8);
    px(ctx, 6, 5, mid, 3, 4);
    px(ctx, 10, 4, mid, 3, 5);
    px(ctx, 14, 5, mid, 3, 4);
    px(ctx, 4, 11, dark, 3, 4);
    px(ctx, 6, 16, trim, 11, 3);
    px(ctx, 7, 16, '#ffffff', 4, 1);
  });
  return applyPixelOutline(c, '#141926');
}

function drawWave1Boots24(dark: string, mid: string, trim: string): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    px(ctx, 6, 5, dark, 7, 11);
    px(ctx, 7, 6, mid, 5, 9);
    px(ctx, 6, 14, dark, 13, 5);
    px(ctx, 7, 15, mid, 10, 3);
    px(ctx, 6, 5, trim, 7, 2);
    px(ctx, 14, 15, trim, 4, 2);
    px(ctx, 6, 19, '#1f2937', 13, 2);
  });
  return applyPixelOutline(c, '#141926');
}

function drawWave1Circlet24(dark: string, mid: string, gem: string): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    px(ctx, 4, 11, dark, 16, 4);
    px(ctx, 5, 11, mid, 14, 2);
    px(ctx, 6, 8, dark, 12, 3);
    px(ctx, 8, 6, mid, 8, 3);
    px(ctx, 10, 7, gem, 4, 4);
    px(ctx, 11, 8, '#ffffff', 2, 1);
    px(ctx, 6, 12, gem, 2, 2);
    px(ctx, 16, 12, gem, 2, 2);
  });
  return applyPixelOutline(c, '#141926');
}

function drawWave1Cloak24(dark: string, mid: string, trim: string): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    px(ctx, 7, 4, trim, 10, 3);
    px(ctx, 6, 7, dark, 12, 12);
    px(ctx, 5, 13, dark, 14, 7);
    px(ctx, 8, 7, mid, 8, 11);
    px(ctx, 7, 13, mid, 9, 5);
    px(ctx, 5, 19, trim, 14, 2);
    px(ctx, 11, 5, '#ffffff', 2, 2);
  });
  return applyPixelOutline(c, '#141926');
}

function drawWizardHat24(dark: string, mid: string, band: string, gem: string): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Curved pointed wizard spire
    px(ctx, 13, 3, dark, 4, 2);
    px(ctx, 11, 5, dark, 5, 3);
    px(ctx, 12, 5, mid, 3, 2);
    px(ctx, 9, 8, dark, 7, 4);
    px(ctx, 10, 8, mid, 4, 4);
    px(ctx, 7, 12, dark, 10, 4);
    px(ctx, 8, 12, mid, 6, 4);
    // Hatband + glowing clasp gem
    px(ctx, 6, 15, band, 12, 2);
    px(ctx, 10, 14, gem, 4, 3);
    px(ctx, 11, 14, '#ffffff', 2, 1);
    // Wide curved wizard brim
    px(ctx, 3, 17, dark, 18, 3);
    px(ctx, 4, 17, mid, 14, 2);
    px(ctx, 5, 17, band, 5, 1);
  });
  return applyPixelOutline(c, '#141926');
}

function drawMageRobe24(dark: string, mid: string, trim: string, gem: string): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Wide flaring sleeves + upper vestments
    px(ctx, 4, 6, dark, 16, 6);
    px(ctx, 5, 7, mid, 14, 4);
    px(ctx, 4, 10, trim, 3, 2);
    px(ctx, 17, 10, trim, 3, 2);
    // Flowing full-length robe skirt
    px(ctx, 7, 5, dark, 10, 15);
    px(ctx, 6, 13, dark, 12, 7);
    px(ctx, 8, 6, mid, 8, 13);
    px(ctx, 7, 14, mid, 10, 5);
    // Vertical embroidered stole + belt gem + trim hem
    px(ctx, 10, 5, trim, 4, 14);
    px(ctx, 11, 6, '#fffbeb', 2, 12);
    px(ctx, 7, 12, trim, 10, 2);
    px(ctx, 10, 11, gem, 4, 3);
    px(ctx, 11, 11, '#ffffff', 2, 1);
    px(ctx, 6, 19, trim, 12, 2);
  });
  return applyPixelOutline(c, '#141926');
}

function drawRangerHood24(dark: string, mid: string, trim: string, clasp: string): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Swept pointed scout cowl + mantlet shoulders
    px(ctx, 7, 4, dark, 10, 4);
    px(ctx, 5, 7, dark, 14, 11);
    px(ctx, 4, 15, dark, 16, 4);
    px(ctx, 8, 5, mid, 8, 3);
    px(ctx, 6, 8, mid, 12, 9);
    px(ctx, 5, 16, mid, 14, 2);
    // Shadowed face opening + trim hem & clasp
    px(ctx, 9, 9, '#0f172a', 6, 6);
    px(ctx, 8, 8, trim, 8, 1);
    px(ctx, 5, 17, trim, 14, 1);
    px(ctx, 11, 15, clasp, 2, 3);
    px(ctx, 11, 15, '#fffbeb', 1, 1);
  });
  return applyPixelOutline(c, '#141926');
}

function drawRangerJerkin24(dark: string, mid: string, strap: string, buckle: string): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Slim tapered scout brigandine with short sleeves
    px(ctx, 4, 6, dark, 16, 5);
    px(ctx, 6, 5, dark, 12, 14);
    px(ctx, 5, 7, mid, 14, 3);
    px(ctx, 7, 6, mid, 10, 12);
    // Diagonal archer quiver bandolier + belt & gold buckle
    for (let i = 0; i < 8; i++) {
      px(ctx, 7 + i, 6 + i, strap, 2, 2);
    }
    px(ctx, 6, 13, '#1e1b18', 12, 2);
    px(ctx, 10, 13, buckle, 4, 2);
    px(ctx, 11, 13, '#fffbeb', 2, 1);
    px(ctx, 7, 17, strap, 10, 2);
  });
  return applyPixelOutline(c, '#141926');
}

function drawKnightGreathelm24(dark: string, mid: string, hi: string, gold: string): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Crested warplate greathelm with gold crown plume & T-visor
    px(ctx, 9, 3, gold, 6, 3);
    px(ctx, 10, 2, '#fffbeb', 4, 2);
    px(ctx, 6, 6, dark, 12, 13);
    px(ctx, 7, 7, mid, 10, 11);
    px(ctx, 8, 7, hi, 4, 4);
    px(ctx, 6, 9, gold, 12, 2);
    // T-visor slit
    px(ctx, 8, 12, '#0f172a', 8, 2);
    px(ctx, 11, 12, '#0f172a', 2, 6);
    px(ctx, 9, 12, gold, 2, 1);
    px(ctx, 13, 12, gold, 2, 1);
  });
  return applyPixelOutline(c, '#141926');
}

function drawKnightPlate24(dark: string, mid: string, hi: string, gold: string): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Heavy sculpted pauldrons & breastplate cuirass
    px(ctx, 3, 5, dark, 18, 6);
    px(ctx, 4, 6, mid, 16, 4);
    px(ctx, 4, 6, hi, 5, 2);
    px(ctx, 15, 6, hi, 5, 2);
    px(ctx, 6, 6, dark, 12, 13);
    px(ctx, 7, 7, mid, 10, 11);
    px(ctx, 8, 7, hi, 4, 4);
    // Gilded crest emblem & armored belt
    px(ctx, 10, 8, gold, 4, 4);
    px(ctx, 11, 9, '#fffbeb', 2, 2);
    px(ctx, 6, 14, dark, 12, 2);
    px(ctx, 10, 14, gold, 4, 2);
    px(ctx, 6, 17, gold, 12, 2);
  });
  return applyPixelOutline(c, '#141926');
}

function drawGem24(cut: boolean, dark: string, mid: string, light: string): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    if (!cut) {
      // Rough faceted raw crystal lump
      px(ctx, 7, 5, dark, 10, 14);
      px(ctx, 5, 8, dark, 14, 9);
      px(ctx, 8, 6, mid, 8, 11);
      px(ctx, 7, 9, mid, 10, 6);
      px(ctx, 8, 7, light, 4, 4);
      px(ctx, 13, 12, dark, 3, 4);
    } else {
      // Brilliantly cut octagonal jewel
      px(ctx, 9, 4, light, 6, 2);
      px(ctx, 7, 6, mid, 10, 3);
      px(ctx, 5, 9, dark, 14, 6);
      px(ctx, 7, 15, dark, 10, 3);
      px(ctx, 9, 18, dark, 6, 2);
      px(ctx, 7, 8, mid, 10, 7);
      px(ctx, 9, 6, light, 5, 6);
      px(ctx, 10, 7, '#ffffff', 2, 2);
      px(ctx, 16, 6, '#ffffff', 1, 1);
    }
  });
  return applyPixelOutline(c, '#141926');
}

function drawGemRing24(bandDark: string, bandLight: string, gemMid: string, gemLight: string): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Circular metallic band
    px(ctx, 6, 9, bandDark, 12, 10);
    px(ctx, 7, 10, bandLight, 10, 8);
    px(ctx, 9, 12, '#000000', 6, 4);
    ctx.clearRect(9, 12, 6, 4);
    // Crown jewel setting
    px(ctx, 9, 5, bandDark, 6, 5);
    px(ctx, 10, 5, gemMid, 4, 4);
    px(ctx, 10, 5, gemLight, 2, 2);
    px(ctx, 11, 5, '#ffffff', 1, 1);
  });
  return applyPixelOutline(c, '#141926');
}

function drawGemNecklace24(chainDark: string, chainLight: string, gemMid: string, gemLight: string): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Necklace chain arc
    px(ctx, 7, 4, chainDark, 10, 2);
    px(ctx, 6, 6, chainLight, 2, 5);
    px(ctx, 16, 6, chainDark, 2, 5);
    px(ctx, 8, 10, chainLight, 2, 3);
    px(ctx, 14, 10, chainDark, 2, 3);
    // Medallion setting & faceted gem pendant
    px(ctx, 8, 12, chainDark, 8, 8);
    px(ctx, 9, 13, chainLight, 6, 6);
    px(ctx, 10, 14, gemMid, 4, 4);
    px(ctx, 10, 14, gemLight, 2, 2);
    px(ctx, 11, 14, '#ffffff', 1, 1);
  });
  return applyPixelOutline(c, '#141926');
}

function drawSpellRune24(stoneDark: string, glowMid: string, glowBright: string): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    // Carved oval runestone slab
    px(ctx, 6, 4, '#334155', 12, 16);
    px(ctx, 5, 6, '#334155', 14, 12);
    px(ctx, 7, 5, stoneDark, 10, 14);
    px(ctx, 6, 7, '#475569', 12, 10);
    // Glowing arcane sigil in center
    px(ctx, 10, 7, glowMid, 4, 10);
    px(ctx, 8, 10, glowMid, 8, 4);
    px(ctx, 11, 8, glowBright, 2, 8);
    px(ctx, 9, 11, glowBright, 6, 2);
    px(ctx, 11, 11, '#ffffff', 2, 2);
  });
  return applyPixelOutline(c, '#141926');
}

function drawWave1Scroll24(ribbonDark: string, ribbonMid: string, glow: string): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    px(ctx, 5, 4, '#b45309', 14, 3);
    px(ctx, 5, 17, '#b45309', 14, 3);
    px(ctx, 6, 6, '#fef3c7', 12, 12);
    px(ctx, 7, 7, '#fffbeb', 9, 10);
    px(ctx, 8, 9, ribbonDark, 8, 2);
    px(ctx, 8, 12, ribbonMid, 8, 2);
    px(ctx, 10, 10, glow, 4, 3);
  });
  return applyPixelOutline(c, '#141926');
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
