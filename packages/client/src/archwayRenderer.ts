import type { ArchwayGeometry, ArchwayPropKind, TileType, WorldPropPlacement } from '@lutik/shared';

export interface ArchwayGlowPoint {
  wx: number;
  wy: number;
  radius: number;
  colorKind: 'warm' | 'arcane' | 'ember' | 'frost';
}

export interface ArchwayRenderHelpers {
  drawContactShadow: (cx: number, groundY: number, halfW: number) => void;
  drawGroundEmbedding: (cx: number, groundY: number, halfW: number, tile: TileType | undefined, seed: number) => void;
  getTileAt: (x: number, y: number) => TileType | undefined;
}

const INK = '#1a1410';

interface ArchStylePalette {
  plinthDark: string;
  plinthMid: string;
  plinthLight: string;
  pillarDark: string;
  pillarMid: string;
  pillarLight: string;
  beamDark: string;
  beamMid: string;
  beamLight: string;
  trimDark: string;
  trimMid: string;
  trimLight: string;
  accent: string;
  accentBright: string;
}

function getArchPalette(kind: ArchwayPropKind, zoneId: string): ArchStylePalette {
  switch (kind) {
    case 'mine_timber_arch':
      return {
        plinthDark: '#3f3d39',
        plinthMid: '#68645c',
        plinthLight: '#948f85',
        pillarDark: '#3d210e',
        pillarMid: '#6b3e1f',
        pillarLight: '#965d32',
        beamDark: '#381e0c',
        beamMid: '#5e3519',
        beamLight: '#8c542b',
        trimDark: '#272c35',
        trimMid: '#5a6575',
        trimLight: '#9aa7b8',
        accent: '#d97706',
        accentBright: '#fde047'
      };
    case 'ruin_arch':
      return {
        plinthDark: '#3d3a34',
        plinthMid: '#666158',
        plinthLight: '#8f897e',
        pillarDark: '#47443d',
        pillarMid: '#746f65',
        pillarLight: '#a19b8e',
        beamDark: '#413e38',
        beamMid: '#6d685e',
        beamLight: '#9c9689',
        trimDark: '#244d22',
        trimMid: '#3b7a30',
        trimLight: '#65b34c',
        accent: '#60a5fa',
        accentBright: '#bae6fd'
      };
    case 'town_stone_arch':
      return {
        plinthDark: '#4a4640',
        plinthMid: '#7d776c',
        plinthLight: '#b3aba0',
        pillarDark: '#59544c',
        pillarMid: '#918a7e',
        pillarLight: '#c4bdb0',
        beamDark: '#353c48',
        beamMid: '#525d6e',
        beamLight: '#7b899e',
        trimDark: '#7f1d1d',
        trimMid: '#b91c1c',
        trimLight: '#f59e0b',
        accent: '#d97706',
        accentBright: '#fef08a'
      };
    case 'grove_arbor_arch':
      return {
        plinthDark: '#4a4740',
        plinthMid: '#736f66',
        plinthLight: '#9c968b',
        pillarDark: '#422511',
        pillarMid: '#734422',
        pillarLight: '#9e6437',
        beamDark: '#3b210f',
        beamMid: '#6b3e1d',
        beamLight: '#945d32',
        trimDark: '#215423',
        trimMid: '#388235',
        trimLight: '#68b84e',
        accent: '#f59e0b',
        accentBright: '#fef08a'
      };
    case 'harbor_pier_arch':
      return {
        plinthDark: '#3a322a',
        plinthMid: '#594c3f',
        plinthLight: '#806e5c',
        pillarDark: '#47392d',
        pillarMid: '#735f4d',
        pillarLight: '#9c8570',
        beamDark: '#3e3228',
        beamMid: '#695645',
        beamLight: '#947e69',
        trimDark: '#785a2d',
        trimMid: '#b58d4e',
        trimLight: '#e0bf80',
        accent: '#d97706',
        accentBright: '#fef08a'
      };
    case 'interior_beam_arch': {
      const isForge = zoneId.includes('forge');
      const isWizard = zoneId.includes('wizard');
      const isBank = zoneId.includes('bank');
      const isLibrary = zoneId.includes('library');
      return {
        plinthDark: isBank ? '#6b6154' : '#383430',
        plinthMid: isBank ? '#9e917f' : '#5e5850',
        plinthLight: isBank ? '#d4c9b6' : '#8a8277',
        pillarDark: isBank ? '#a89c88' : isForge ? '#2b2c32' : '#3d2210',
        pillarMid: isBank ? '#d9cfbe' : isForge ? '#4b4f59' : '#693c1e',
        pillarLight: isBank ? '#f5efe2' : isForge ? '#737987' : '#945a31',
        beamDark: isBank ? '#8f816d' : isForge ? '#23252b' : isLibrary ? '#291a0f' : '#361d0d',
        beamMid: isBank ? '#cfc4b0' : isForge ? '#414652' : isLibrary ? '#4f2f19' : '#5e3519',
        beamLight: isBank ? '#f2ebdc' : isForge ? '#676e7d' : isLibrary ? '#754727' : '#87512b',
        trimDark: isWizard ? '#1e3a8a' : isBank ? '#92400e' : isLibrary ? '#1e3a6e' : '#78350f',
        trimMid: isWizard ? '#3b82f6' : isBank ? '#d9a441' : isLibrary ? '#d49b28' : '#b45309',
        trimLight: isWizard ? '#93c5fd' : '#fef08a',
        accent: isWizard ? '#38bdf8' : isBank ? '#b91c1c' : '#f59e0b',
        accentBright: isWizard ? '#e0f2fe' : '#fef08a'
      };
    }
    case 'desert_sandstone_arch':
      return {
        plinthDark: '#7a5228',
        plinthMid: '#b58245',
        plinthLight: '#deb16f',
        pillarDark: '#8c6030',
        pillarMid: '#c9934f',
        pillarLight: '#ebd08d',
        beamDark: '#7d5429',
        beamMid: '#bf8947',
        beamLight: '#e6c27a',
        trimDark: '#0f5c63',
        trimMid: '#14b8a6',
        trimLight: '#5eead4',
        accent: '#b91c1c',
        accentBright: '#fde047'
      };
    case 'frost_timber_arch':
      return {
        plinthDark: '#475569',
        plinthMid: '#71849c',
        plinthLight: '#a3b6cc',
        pillarDark: '#2b211a',
        pillarMid: '#4f3a2c',
        pillarLight: '#755843',
        beamDark: '#241b15',
        beamMid: '#473427',
        beamLight: '#6e523e',
        trimDark: '#94a3b8',
        trimMid: '#cbd5e1',
        trimLight: '#f8fafc',
        accent: '#38bdf8',
        accentBright: '#e0f2fe'
      };
    case 'obsidian_gate_arch':
      return {
        plinthDark: '#17151a',
        plinthMid: '#2e2933',
        plinthLight: '#4e4757',
        pillarDark: '#1b1820',
        pillarMid: '#352f3d',
        pillarLight: '#595066',
        beamDark: '#16131a',
        beamMid: '#2c2733',
        beamLight: '#4a4254',
        trimDark: '#7c2d12',
        trimMid: '#ea580c',
        trimLight: '#fde047',
        accent: '#f97316',
        accentBright: '#fef08a'
      };
  }
}

function getArchMetrics(prop: WorldPropPlacement, geom: ArchwayGeometry, ts: number) {
  const u = Math.max(1, Math.round(ts / 32));
  const groundY = Math.round((prop.y + 0.96) * ts);
  const leftX = Math.round(geom.leftMinX * ts);
  const pillarW = Math.max(10, Math.round(geom.pillarW * ts));
  const rightX = Math.round(geom.rightMinX * ts);
  const pillarH = Math.round(ts * (prop.kind === 'town_stone_arch' || prop.kind === 'obsidian_gate_arch' ? 1.98 : 1.84));
  const topY = groundY - pillarH;
  const spanLeft = leftX - u * 4;
  const spanRight = rightX + pillarW + u * 4;
  const spanW = spanRight - spanLeft;
  const centerX = Math.round(geom.centerX * ts);
  return { u, groundY, leftX, rightX, pillarW, pillarH, topY, spanLeft, spanRight, spanW, centerX };
}

function drawOutlinedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  outline = INK,
  u = 1
): void {
  ctx.fillStyle = outline;
  ctx.fillRect(x - u, y - u, w + u * 2, h + u * 2);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

/**
 * Pass 1 (Y-sorted with characters at groundY = prop.y + 0.96):
 * Renders the twin grounded SOLID flanking pillars framing the pathway curbs, leaving the center road clear.
 */
export function drawArchwayPillars(
  ctx: CanvasRenderingContext2D,
  prop: WorldPropPlacement,
  geom: ArchwayGeometry,
  ts: number,
  zoneId: string,
  helpers: ArchwayRenderHelpers
): void {
  const kind = prop.kind as ArchwayPropKind;
  const pal = getArchPalette(kind, zoneId);
  const m = getArchMetrics(prop, geom, ts);
  const { u, groundY, leftX, rightX, pillarW, pillarH, topY } = m;

  // Twin separate contact shadows under left & right solid pillar bases (center walkway remains clean!)
  helpers.drawContactShadow(leftX + pillarW * 0.5, groundY, pillarW * 0.62);
  helpers.drawContactShadow(rightX + pillarW * 0.5, groundY, pillarW * 0.62);

  ctx.save();

  const drawSinglePillar = (px: number, side: 'left' | 'right') => {
    const plinthH = Math.max(5, Math.round(ts * 0.28));
    const plinthY = groundY - plinthH;
    const shaftY = topY + Math.round(ts * 0.14);
    const shaftH = plinthY - shaftY + u * 2;
    const shaftPad = u * 2;
    const shaftX = px + shaftPad;
    const shaftW = Math.max(6, pillarW - shaftPad * 2);

    // 1. Main vertical pillar shaft with sunlit NW highlight & shaded SE bevel
    drawOutlinedRect(ctx, shaftX, shaftY, shaftW, shaftH, pal.pillarMid, INK, u);
    ctx.fillStyle = pal.pillarLight;
    ctx.fillRect(shaftX, shaftY, Math.max(2, Math.round(shaftW * 0.34)), shaftH);
    ctx.fillStyle = pal.pillarDark;
    ctx.fillRect(shaftX + shaftW - Math.max(2, Math.round(shaftW * 0.28)), shaftY, Math.max(2, Math.round(shaftW * 0.28)), shaftH);

    // Architectural surface craft per archway kind
    if (kind === 'mine_timber_arch' || kind === 'grove_arbor_arch' || kind === 'frost_timber_arch' || kind === 'interior_beam_arch') {
      // Vertical timber grain lines & bolted iron collar bands
      ctx.fillStyle = pal.pillarDark;
      ctx.fillRect(shaftX + Math.round(shaftW * 0.5), shaftY + u * 2, u, shaftH - u * 4);
      const bandPositions = [0.22, 0.56, 0.82];
      for (const frac of bandPositions) {
        const by = shaftY + Math.round(shaftH * frac);
        ctx.fillStyle = pal.trimDark;
        ctx.fillRect(shaftX - u, by, shaftW + u * 2, u * 3);
        ctx.fillStyle = pal.trimMid;
        ctx.fillRect(shaftX, by, shaftW, u * 2);
        // Iron rivet pips
        ctx.fillStyle = pal.trimLight;
        ctx.fillRect(shaftX + u, by, u, u);
        ctx.fillRect(shaftX + shaftW - u * 2, by, u, u);
      }
      if (kind === 'grove_arbor_arch') {
        // Twining leafy vine climbing the inner pillar face
        const vx = side === 'left' ? shaftX + shaftW - u * 3 : shaftX;
        for (let vy = shaftY + u * 6; vy < plinthY - u * 4; vy += u * 7) {
          ctx.fillStyle = pal.trimDark;
          ctx.fillRect(vx, vy, u * 3, u * 4);
          ctx.fillStyle = pal.trimLight;
          ctx.fillRect(vx + u, vy + u, u * 2, u * 2);
        }
      }
    } else if (kind === 'harbor_pier_arch') {
      // Coiled nautical hemp rope lashings wrapped tightly around the weathered mooring pilings!
      for (let r = 0; r < 3; r++) {
        const ry = shaftY + Math.round(shaftH * (0.28 + r * 0.08));
        ctx.fillStyle = pal.trimDark;
        ctx.fillRect(shaftX - u, ry, shaftW + u * 2, u * 3);
        ctx.fillStyle = pal.trimMid;
        ctx.fillRect(shaftX - u, ry, shaftW + u * 2, u * 2);
        ctx.fillStyle = pal.trimLight;
        ctx.fillRect(shaftX, ry, Math.round(shaftW * 0.45), u);
      }
    } else {
      // Dressed ashlar / sandstone / volcanic stone masonry courses!
      const courseStep = Math.max(6, Math.round(ts * 0.24));
      for (let cy = shaftY + courseStep; cy < plinthY - u * 2; cy += courseStep) {
        ctx.fillStyle = INK;
        ctx.fillRect(shaftX, cy, shaftW, u);
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.fillRect(shaftX, cy + u, shaftW, u);
      }
      if (kind === 'ruin_arch') {
        // Climbing emerald moss patches clinging to the weathered stone shaft
        const mx = side === 'left' ? shaftX + u : shaftX + shaftW - u * 5;
        ctx.fillStyle = pal.trimDark;
        ctx.fillRect(mx, shaftY + Math.round(shaftH * 0.34), u * 4, u * 7);
        ctx.fillStyle = pal.trimLight;
        ctx.fillRect(mx + u, shaftY + Math.round(shaftH * 0.34), u * 2, u * 4);
      } else if (kind === 'desert_sandstone_arch') {
        // Turquoise mosaic inlay strip down pillar center
        const tx = shaftX + Math.round(shaftW * 0.5) - u;
        ctx.fillStyle = pal.trimDark;
        ctx.fillRect(tx - u, shaftY + u * 6, u * 4, shaftH - u * 12);
        ctx.fillStyle = pal.trimMid;
        ctx.fillRect(tx, shaftY + u * 7, u * 2, shaftH - u * 14);
      } else if (kind === 'obsidian_gate_arch') {
        // Glowing magma rune slit inlaid into the dark basalt pillar
        const rx = shaftX + Math.round(shaftW * 0.5) - u;
        ctx.fillStyle = pal.trimDark;
        ctx.fillRect(rx - u, shaftY + Math.round(shaftH * 0.25), u * 4, Math.round(shaftH * 0.48));
        ctx.fillStyle = pal.trimMid;
        ctx.fillRect(rx, shaftY + Math.round(shaftH * 0.28), u * 2, Math.round(shaftH * 0.42));
      }
    }

    // 2. Stepped wide stone/timber base plinth anchored solidly into the ground!
    drawOutlinedRect(ctx, px, plinthY, pillarW, plinthH, pal.plinthMid, INK, u);
    ctx.fillStyle = pal.plinthLight;
    ctx.fillRect(px, plinthY, pillarW, Math.max(2, Math.round(plinthH * 0.32)));
    ctx.fillStyle = pal.plinthDark;
    ctx.fillRect(px, groundY - Math.max(2, Math.round(plinthH * 0.28)), pillarW, Math.max(2, Math.round(plinthH * 0.28)));
    if (kind === 'frost_timber_arch') {
      // Snow drift tucked around the pillar base
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(px + u, plinthY - u, pillarW - u * 2, u * 2);
    }

    // 3. Upper capital ledge where the overhead arch/beam lands
    const capH = Math.max(4, Math.round(ts * 0.16));
    drawOutlinedRect(ctx, px - u, shaftY - capH + u * 2, pillarW + u * 2, capH, pal.plinthMid, INK, u);
    ctx.fillStyle = pal.plinthLight;
    ctx.fillRect(px - u, shaftY - capH + u * 2, pillarW + u * 2, Math.max(2, u * 2));
  };

  drawSinglePillar(leftX, 'left');
  drawSinglePillar(rightX, 'right');

  // Ground-embedding details (grass tufts, pebbles, moss, sand) hugging both pillar plinths
  const tileL = helpers.getTileAt(geom.leftMinX + geom.pillarW * 0.5, prop.y + 0.92);
  const tileR = helpers.getTileAt(geom.rightMinX + geom.pillarW * 0.5, prop.y + 0.92);
  helpers.drawGroundEmbedding(leftX + pillarW * 0.5, groundY, pillarW * 0.52, tileL, prop.x * 13 + prop.y * 7);
  helpers.drawGroundEmbedding(rightX + pillarW * 0.5, groundY, pillarW * 0.52, tileR, prop.x * 17 + prop.y * 11);

  ctx.restore();
}

/**
 * Pass 2 (Foreground overhead layer, sorted ABOVE heroes walking through the gateway):
 * Draws the spanning overhead beam/stone vault, angled braces, banners/ivy, and gently swaying lanterns!
 * Returns world-space glow anchor coordinates for the renderer's deferred additive lighting pass.
 */
export function drawArchwayOverhead(
  ctx: CanvasRenderingContext2D,
  prop: WorldPropPlacement,
  geom: ArchwayGeometry,
  ts: number,
  now: number,
  zoneId: string
): ArchwayGlowPoint[] {
  const kind = prop.kind as ArchwayPropKind;
  const pal = getArchPalette(kind, zoneId);
  const m = getArchMetrics(prop, geom, ts);
  const { u, leftX, rightX, pillarW, topY, spanLeft, spanW, centerX } = m;
  const glows: ArchwayGlowPoint[] = [];

  ctx.save();

  const innerLeft = leftX + pillarW;
  const innerRight = rightX;
  const innerSpan = Math.max(12, innerRight - innerLeft);
  const beamH = Math.max(8, Math.round(ts * 0.34));
  const beamY = topY - Math.round(beamH * 0.25);

  const drawHangingLantern = (lx: number, anchorY: number, chainLen: number, phaseOffset: number, colorKind: ArchwayGlowPoint['colorKind']) => {
    const swayPx = Math.round(Math.sin(now / 480 + prop.x * 1.9 + phaseOffset) * (u * 1.35));
    const headX = lx + swayPx;
    const headY = anchorY + chainLen;
    // Iron suspension chain
    ctx.fillStyle = INK;
    ctx.fillRect(lx - u, anchorY, u * 2, chainLen);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(lx, anchorY + u, u, Math.max(1, chainLen - u));
    // Lantern cap & base frame
    const lw = Math.max(6, u * 6);
    const lh = Math.max(7, u * 7);
    drawOutlinedRect(ctx, headX - Math.round(lw / 2), headY, lw, lh, '#272c35', INK, u);
    ctx.fillStyle = colorKind === 'arcane' ? '#38bdf8' : colorKind === 'ember' ? '#f97316' : '#f59e0b';
    ctx.fillRect(headX - Math.round(lw / 2) + u, headY + u * 2, lw - u * 2, lh - u * 3);
    ctx.fillStyle = colorKind === 'arcane' ? '#e0f2fe' : '#fef9c3';
    ctx.fillRect(headX - u, headY + u * 2, u * 2, Math.max(2, lh - u * 4));
    // Lantern roof finial
    ctx.fillStyle = '#475569';
    ctx.fillRect(headX - Math.round(lw / 2) - u, headY - u, lw + u * 2, u * 2);

    glows.push({
      wx: headX,
      wy: headY + lh * 0.5,
      radius: ts * 0.72,
      colorKind
    });
  };

  if (kind === 'mine_timber_arch') {
    // Angled heavy oak diagonal knee braces tucked into upper inside corners
    const braceSteps = 5;
    const braceLen = Math.round(ts * 0.42);
    for (let i = 0; i < braceSteps; i++) {
      const t = i / (braceSteps - 1);
      const bxL = innerLeft + Math.round(t * braceLen);
      const bxR = innerRight - u * 4 - Math.round(t * braceLen);
      const by = beamY + beamH + Math.round((1 - t) * braceLen) - u * 2;
      drawOutlinedRect(ctx, bxL, by, u * 4, u * 4, pal.pillarMid, INK, u);
      drawOutlinedRect(ctx, bxR, by, u * 4, u * 4, pal.pillarMid, INK, u);
    }
    // Massive double-layered horizontal timber lintel beam + iron bolt plates
    drawOutlinedRect(ctx, spanLeft, beamY, spanW, beamH, pal.beamMid, INK, u);
    ctx.fillStyle = pal.beamLight;
    ctx.fillRect(spanLeft, beamY, spanW, Math.max(2, Math.round(beamH * 0.32)));
    ctx.fillStyle = pal.beamDark;
    ctx.fillRect(spanLeft, beamY + beamH - Math.max(2, Math.round(beamH * 0.28)), spanW, Math.max(2, Math.round(beamH * 0.28)));
    // Weathered timber plank awning cap along the top edge
    drawOutlinedRect(ctx, spanLeft - u * 2, beamY - u * 4, spanW + u * 4, u * 4, pal.pillarDark, INK, u);
    ctx.fillStyle = pal.pillarLight;
    ctx.fillRect(spanLeft - u, beamY - u * 4, spanW + u * 2, u * 2);
    // Heavy riveted iron tie-brackets over both pillar junctions
    for (const jx of [leftX + u, rightX + u]) {
      drawOutlinedRect(ctx, jx, beamY - u, pillarW - u * 2, beamH + u * 2, pal.trimMid, INK, u);
      ctx.fillStyle = pal.trimLight;
      ctx.fillRect(jx + u, beamY + u, u * 2, u * 2);
      ctx.fillRect(jx + pillarW - u * 5, beamY + u, u * 2, u * 2);
    }
    // Central carved wooden mine emblem plaque + hanging warm glowing brass miner's lantern!
    drawOutlinedRect(ctx, centerX - u * 8, beamY - u * 2, u * 16, beamH + u * 4, pal.pillarDark, INK, u);
    ctx.fillStyle = pal.trimLight;
    ctx.fillRect(centerX - u * 4, beamY + u * 2, u * 8, u * 2);
    ctx.fillRect(centerX - u, beamY + u * 2, u * 2, u * 6);
    drawHangingLantern(centerX, beamY + beamH + u * 2, Math.round(ts * 0.16), 0, 'warm');
  } else if (kind === 'ruin_arch') {
    // Sculpted semicircular ancient stone keystone vault!
    const archCenterX = centerX;
    const archHalfW = Math.round((rightX + pillarW - leftX) * 0.5);
    const archThick = Math.max(8, Math.round(ts * 0.34));
    const archRise = Math.round(ts * 0.44);
    const baseArchY = beamY + Math.round(ts * 0.24);
    for (let x = leftX; x <= rightX + pillarW; x += u) {
      const nx = (x - archCenterX) / Math.max(1, archHalfW);
      const curve = Math.max(0, 1 - nx * nx);
      const outerY = Math.round(baseArchY - curve * archRise - archThick);
      const innerY = Math.round(baseArchY - curve * (archRise * 0.82));
      const h = Math.max(u * 4, innerY - outerY);
      ctx.fillStyle = INK;
      ctx.fillRect(x, outerY - u, u, h + u * 2);
      ctx.fillStyle = pal.beamMid;
      ctx.fillRect(x, outerY, u, h);
      ctx.fillStyle = pal.beamLight;
      ctx.fillRect(x, outerY, u, u * 2);
      ctx.fillStyle = pal.beamDark;
      ctx.fillRect(x, outerY + h - u * 2, u, u * 2);
    }
    // Prominent carved central keystone with faintly glowing ancient rune
    const ksW = u * 8;
    const ksH = archThick + u * 6;
    const ksY = baseArchY - archRise - archThick - u * 3;
    drawOutlinedRect(ctx, centerX - Math.round(ksW / 2), ksY, ksW, ksH, pal.beamLight, INK, u);
    const runePulse = 0.65 + 0.35 * Math.sin(now / 520 + prop.x);
    ctx.fillStyle = `rgba(125, 211, 252, ${runePulse.toFixed(2)})`;
    ctx.fillRect(centerX - u, ksY + u * 3, u * 2, ksH - u * 6);
    glows.push({ wx: centerX, wy: ksY + ksH * 0.5, radius: ts * 0.55, colorKind: 'arcane' });

    // Hanging emerald ivy drapes gently swaying in the wind
    const ivyAnchors = [
      { frac: 0.22, len: 10 },
      { frac: 0.34, len: 14 },
      { frac: 0.68, len: 13 },
      { frac: 0.80, len: 9 }
    ];
    for (const iv of ivyAnchors) {
      const ix = leftX + Math.round((rightX + pillarW - leftX) * iv.frac);
      const sway = Math.round(Math.sin(now / 620 + iv.frac * 10 + prop.x) * u);
      const nx = (ix - archCenterX) / Math.max(1, archHalfW);
      const iy = Math.round(baseArchY - Math.max(0, 1 - nx * nx) * archRise - archThick);
      ctx.fillStyle = pal.trimDark;
      ctx.fillRect(ix - u * 2, iy - u, u * 6, u * 4);
      ctx.fillStyle = pal.trimLight;
      ctx.fillRect(ix - u, iy - u, u * 4, u * 2);
      ctx.fillStyle = pal.trimMid;
      ctx.fillRect(ix + sway, iy + u * 3, u * 3, u * iv.len);
      ctx.fillStyle = pal.trimLight;
      ctx.fillRect(ix + sway + u, iy + u * 4, u, u * Math.max(2, iv.len - 2));
    }
  } else if (kind === 'town_stone_arch') {
    // Valenhold Grand Dressed-Limestone Archway with Pitched Slate Cornice, Crest Shield & Fluttering Crimson Banners!
    drawOutlinedRect(ctx, spanLeft, beamY, spanW, beamH + u * 2, pal.pillarMid, INK, u);
    ctx.fillStyle = pal.pillarLight;
    ctx.fillRect(spanLeft, beamY, spanW, u * 3);
    ctx.fillStyle = pal.pillarDark;
    ctx.fillRect(spanLeft, beamY + beamH - u, spanW, u * 3);
    // Pitched slate cornice roof capping the limestone lintel
    const capH = u * 6;
    drawOutlinedRect(ctx, spanLeft - u * 3, beamY - capH, spanW + u * 6, capH, pal.beamMid, INK, u);
    ctx.fillStyle = pal.beamLight;
    ctx.fillRect(spanLeft - u * 2, beamY - capH, spanW + u * 4, u * 2);
    // Gilded central crest pediment + crimson heraldic shield
    drawOutlinedRect(ctx, centerX - u * 10, beamY - capH - u * 5, u * 20, capH + beamH + u * 5, pal.pillarLight, INK, u);
    drawOutlinedRect(ctx, centerX - u * 6, beamY - u * 3, u * 12, beamH + u * 2, pal.trimMid, INK, u);
    ctx.fillStyle = pal.trimLight;
    ctx.fillRect(centerX - u * 2, beamY - u, u * 4, beamH - u * 2);
    ctx.fillRect(centerX - u * 4, beamY + u * 2, u * 8, u * 2);
    // Twin fluttering crimson-and-gold heraldic pennants flanking the inner gate opening
    for (const bx of [innerLeft + u * 5, innerRight - u * 11]) {
      const flutter = Math.round(Math.sin(now / 420 + bx * 0.1) * u);
      drawOutlinedRect(ctx, bx, beamY + beamH + u * 2, u * 6, u * 11, pal.trimMid, INK, u);
      ctx.fillStyle = pal.trimLight;
      ctx.fillRect(bx + u * 2 + flutter, beamY + beamH + u * 4, u * 2, u * 6);
    }
    // Twin warm wrought-iron town lanterns beneath the inner shoulders
    drawHangingLantern(innerLeft + Math.round(innerSpan * 0.24), beamY + beamH + u * 2, Math.round(ts * 0.12), 0.4, 'warm');
    drawHangingLantern(innerRight - Math.round(innerSpan * 0.24), beamY + beamH + u * 2, Math.round(ts * 0.12), 2.1, 'warm');
  } else if (kind === 'grove_arbor_arch') {
    // Rustic Cedar Garden & Camp Arbor with Arched Timber Lattice, Wildflower Garland & Hanging Trail Lantern!
    const archRise = Math.round(ts * 0.28);
    const archHalfW = Math.max(12, spanW * 0.5);
    for (let x = spanLeft; x <= spanLeft + spanW; x += u) {
      const nx = (x - centerX) / archHalfW;
      const curve = Math.max(0, 1 - nx * nx);
      const yTop = Math.round(beamY - curve * archRise);
      ctx.fillStyle = INK;
      ctx.fillRect(x, yTop - u, u, beamH + u * 2);
      ctx.fillStyle = pal.beamMid;
      ctx.fillRect(x, yTop, u, beamH);
      ctx.fillStyle = pal.beamLight;
      ctx.fillRect(x, yTop, u, u * 2);
    }
    // Leafy emerald garland woven across the arched top with gold & crimson blossoms
    const blossomCols = ['#fde047', '#f43f5e', '#fbbf24', '#fef08a'];
    for (let i = 0; i <= 10; i++) {
      const f = i / 10;
      const gx = spanLeft + Math.round(f * spanW);
      const nx = (gx - centerX) / archHalfW;
      const gy = Math.round(beamY - Math.max(0, 1 - nx * nx) * archRise) - u * 2;
      ctx.fillStyle = pal.trimDark;
      ctx.fillRect(gx - u * 3, gy - u, u * 6, u * 5);
      ctx.fillStyle = pal.trimLight;
      ctx.fillRect(gx - u * 2, gy, u * 4, u * 3);
      if (i % 2 === 1) {
        ctx.fillStyle = blossomCols[i % blossomCols.length];
        ctx.fillRect(gx - u, gy + u, u * 2, u * 2);
      }
    }
    // Center swaying warm trail lantern
    drawHangingLantern(centerX, beamY - Math.round(archRise * 0.35) + beamH, Math.round(ts * 0.15), 1.1, 'warm');
  } else if (kind === 'harbor_pier_arch') {
    // Nautical Weathered Oak & Rope Harbor Gate with Anchor Medallion & Brass Ship's Lantern!
    drawOutlinedRect(ctx, spanLeft, beamY, spanW, beamH, pal.beamMid, INK, u);
    ctx.fillStyle = pal.beamLight;
    ctx.fillRect(spanLeft, beamY, spanW, u * 3);
    ctx.fillStyle = pal.beamDark;
    ctx.fillRect(spanLeft, beamY + beamH - u * 2, spanW, u * 2);
    // Rope cross-lashings binding the horizontal crossbeam to both pilings
    for (const lx of [leftX + u, rightX + u]) {
      ctx.fillStyle = pal.trimDark;
      ctx.fillRect(lx, beamY - u, pillarW - u * 2, beamH + u * 2);
      ctx.fillStyle = pal.trimMid;
      ctx.fillRect(lx + u, beamY, pillarW - u * 4, beamH);
      ctx.fillStyle = pal.trimLight;
      ctx.fillRect(lx + u, beamY + u, pillarW - u * 4, u * 2);
    }
    // Draped harbor rope swag curving gently beneath the crossbeam + central wooden anchor crest
    for (let x = innerLeft; x <= innerRight; x += u * 2) {
      const f = (x - innerLeft) / innerSpan;
      const sag = Math.round(Math.sin(f * Math.PI) * (ts * 0.18));
      ctx.fillStyle = pal.trimDark;
      ctx.fillRect(x, beamY + beamH + sag, u * 2, u * 2);
      ctx.fillStyle = pal.trimLight;
      ctx.fillRect(x, beamY + beamH + sag, u * 2, u);
    }
    drawOutlinedRect(ctx, centerX - u * 7, beamY - u * 3, u * 14, beamH + u * 5, pal.pillarDark, INK, u);
    // Crisp iron anchor silhouette inside plaque
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(centerX - u, beamY, u * 2, beamH - u);
    ctx.fillRect(centerX - u * 4, beamY + u * 2, u * 8, u * 2);
    ctx.fillRect(centerX - u * 4, beamY + beamH - u * 3, u * 8, u * 2);
    drawHangingLantern(centerX, beamY + beamH + u * 3, Math.round(ts * 0.16), 0.7, 'warm');
  } else if (kind === 'interior_beam_arch') {
    // Grand Indoor Architectural Hallway Beam with Carved Corbel Brackets, Medallion & Warm Sconces!
    // Carved stepped corbel brackets in left & right upper corners
    for (let s = 0; s < 3; s++) {
      const w = (3 - s) * u * 4;
      const y = beamY + beamH + s * u * 3;
      drawOutlinedRect(ctx, innerLeft, y, w, u * 3, pal.beamDark, INK, u);
      drawOutlinedRect(ctx, innerRight - w, y, w, u * 3, pal.beamDark, INK, u);
    }
    drawOutlinedRect(ctx, spanLeft, beamY - u * 2, spanW, beamH + u * 2, pal.beamMid, INK, u);
    ctx.fillStyle = pal.beamLight;
    ctx.fillRect(spanLeft, beamY - u * 2, spanW, u * 3);
    // Ornamental trim strip along beam face
    ctx.fillStyle = pal.trimMid;
    ctx.fillRect(spanLeft + u * 4, beamY + Math.round(beamH * 0.42), spanW - u * 8, u * 2);
    // Central carved hall emblem medallion
    drawOutlinedRect(ctx, centerX - u * 8, beamY - u * 4, u * 16, beamH + u * 6, pal.trimDark, INK, u);
    ctx.fillStyle = pal.trimLight;
    ctx.fillRect(centerX - u * 5, beamY - u, u * 10, beamH);
    ctx.fillStyle = pal.accent;
    ctx.fillRect(centerX - u * 2, beamY + u, u * 4, beamH - u * 4);
    const glowKind = zoneId.includes('wizard') ? 'arcane' : 'warm';
    drawHangingLantern(innerLeft + Math.round(innerSpan * 0.25), beamY + beamH + u, Math.round(ts * 0.13), 0.2, glowKind);
    drawHangingLantern(innerRight - Math.round(innerSpan * 0.25), beamY + beamH + u, Math.round(ts * 0.13), 1.9, glowKind);
  } else if (kind === 'desert_sandstone_arch') {
    // Sun-Carved Sandstone Oasis Arch with Turquoise Mosaic Band, Draped Silk & Brass Oil Lantern!
    drawOutlinedRect(ctx, spanLeft, beamY - u * 2, spanW, beamH + u * 4, pal.beamMid, INK, u);
    ctx.fillStyle = pal.beamLight;
    ctx.fillRect(spanLeft, beamY - u * 2, spanW, u * 3);
    // Stepped desert battlements along the top
    for (let sx = spanLeft + u * 2; sx < spanLeft + spanW - u * 6; sx += u * 10) {
      drawOutlinedRect(ctx, sx, beamY - u * 6, u * 6, u * 4, pal.beamLight, INK, u);
    }
    // Turquoise ceramic mosaic band across lintel
    ctx.fillStyle = pal.trimDark;
    ctx.fillRect(spanLeft + u * 3, beamY + u * 3, spanW - u * 6, u * 4);
    for (let mx = spanLeft + u * 5; mx < spanLeft + spanW - u * 6; mx += u * 6) {
      ctx.fillStyle = pal.trimLight;
      ctx.fillRect(mx, beamY + u * 4, u * 3, u * 2);
    }
    // Draped crimson & gold oasis pennant + swaying brass oil lamp
    const sway = Math.round(Math.sin(now / 500 + prop.x) * u);
    drawOutlinedRect(ctx, centerX - u * 9 + sway, beamY + beamH + u * 2, u * 18, u * 5, pal.accent, INK, u);
    ctx.fillStyle = pal.accentBright;
    ctx.fillRect(centerX - u * 7 + sway, beamY + beamH + u * 4, u * 14, u);
    drawHangingLantern(centerX, beamY + beamH + u * 6, Math.round(ts * 0.12), 0.6, 'warm');
  } else if (kind === 'frost_timber_arch') {
    // Snow-Capped Nordic Carved Pine Gabled Watch Gate with Icicles & Amber Watch Lanterns!
    const peakRise = Math.round(ts * 0.34);
    const halfW = spanW * 0.5;
    for (let x = spanLeft; x <= spanLeft + spanW; x += u) {
      const dist = Math.abs(x - centerX) / Math.max(1, halfW);
      const yTop = Math.round(beamY - (1 - dist) * peakRise);
      ctx.fillStyle = INK;
      ctx.fillRect(x, yTop - u, u, beamH + u * 2);
      ctx.fillStyle = pal.beamMid;
      ctx.fillRect(x, yTop, u, beamH);
      // Crisp snowpack crowning the gable roof
      ctx.fillStyle = pal.trimLight;
      ctx.fillRect(x, yTop - u * 2, u, u * 4);
    }
    // Hanging crystalline icicles along the lower eaves
    for (let ix = innerLeft + u * 4; ix < innerRight - u * 4; ix += u * 8) {
      const icLen = ((ix / u) % 3 === 0 ? 5 : 3) * u;
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(ix, beamY + beamH, u * 2, icLen);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ix, beamY + beamH, u, Math.max(1, icLen - u));
    }
    drawHangingLantern(innerLeft + Math.round(innerSpan * 0.25), beamY + beamH, Math.round(ts * 0.14), 0.3, 'warm');
    drawHangingLantern(innerRight - Math.round(innerSpan * 0.25), beamY + beamH, Math.round(ts * 0.14), 2.4, 'warm');
  } else if (kind === 'obsidian_gate_arch') {
    // Jagged Volcanic Basalt & Spiked Forged-Iron Citadel Gate with Pulsing Magma Keystone & Ember Censers!
    drawOutlinedRect(ctx, spanLeft, beamY - u * 2, spanW, beamH + u * 3, pal.beamMid, INK, u);
    ctx.fillStyle = pal.beamLight;
    ctx.fillRect(spanLeft, beamY - u * 2, spanW, u * 2);
    // Jagged forged-iron spikes crowning the citadel lintel
    for (let sx = spanLeft + u * 4; sx < spanLeft + spanW - u * 6; sx += u * 9) {
      drawOutlinedRect(ctx, sx, beamY - u * 8, u * 4, u * 6, pal.pillarLight, INK, u);
      ctx.fillStyle = pal.trimMid;
      ctx.fillRect(sx + u, beamY - u * 7, u * 2, u * 3);
    }
    // Central pulsing magma rune keystone
    const pulse = 0.72 + 0.28 * Math.sin(now / 260 + prop.x);
    drawOutlinedRect(ctx, centerX - u * 7, beamY - u * 4, u * 14, beamH + u * 7, pal.pillarDark, INK, u);
    ctx.fillStyle = `rgba(249, 115, 22, ${pulse.toFixed(2)})`;
    ctx.fillRect(centerX - u * 3, beamY - u, u * 6, beamH + u);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(centerX - u, beamY + u, u * 2, beamH - u * 3);
    glows.push({ wx: centerX, wy: beamY + beamH * 0.5, radius: ts * 0.75, colorKind: 'ember' });
    drawHangingLantern(innerLeft + Math.round(innerSpan * 0.25), beamY + beamH + u, Math.round(ts * 0.14), 0.5, 'ember');
    drawHangingLantern(innerRight - Math.round(innerSpan * 0.25), beamY + beamH + u, Math.round(ts * 0.14), 2.2, 'ember');
  }

  ctx.restore();
  return glows;
}
