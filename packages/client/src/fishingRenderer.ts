import { getFishingToolStyle } from '@lutik/shared';
import { getFishingHandAnchor, type CharacterPose } from './characterSprites';
import {
  getFishingToolPalette,
  getFishSpeciesProfile,
  type FishingVisualSnapshot
} from './fishingAnimation';
import { getItemSpriteCanvas } from './itemSprites';

export type FishingRenderLayer = 'all' | 'behind' | 'front';

export interface PlayerFishingPassOptions {
  ctx: CanvasRenderingContext2D;
  ts: number;
  px: number;
  py: number;
  spriteDrawSize: number;
  heroSpriteTopY: number;
  facingLeft: boolean;
  pose: CharacterPose;
  now: number;
  fv: FishingVisualSnapshot | null;
  rodId: string;
  pondX: number;
  pondY: number;
  behindHero: boolean;
}

/**
 * Renders the 7-stage pixel-locked fishing choreography on the hero's 1:1 pixel grid.
 *
 * Supports true 2.5D depth layering when casting upward (`behindHero = true`):
 * - `'behind'` (called BEFORE drawing the hero sprite): renders water-surface visuals
 *   (floating open cast net, bobber/dry-fly, ripples, underwater fish shadows, splash spray,
 *   lodged harpoon, upward spear thrust, and cast line/tether extending into water) so the
 *   hero sprite cleanly occludes anything behind their head/body.
 * - `'front'` (called AFTER drawing the hero sprite): renders hero-held foreground tools
 *   (hip satchel, folded cast net in hand, tapered fishing rod + spinning reel, hand clasps,
 *   and lifted caught fish).
 * - `'all'` (used for side/south casts where water is beside or in front of the hero):
 *   renders everything cleanly in one pass after the hero sprite.
 */
export function drawPlayerFishingPass(
  opts: PlayerFishingPassOptions,
  pass: FishingRenderLayer = 'all'
): void {
  const {
    ctx,
    ts,
    px,
    py,
    spriteDrawSize,
    heroSpriteTopY,
    facingLeft,
    pose,
    now,
    fv,
    rodId,
    pondX,
    pondY,
    behindHero
  } = opts;

  const drawWater = pass === 'all' || pass === 'behind';
  const drawHero = pass === 'all' || pass === 'front';

  const phase = fv?.phase ?? 'wait';
  const phaseP = fv?.phaseProgress ?? 0;
  const fishSpriteX = Math.round(px - (spriteDrawSize - ts) / 2);
  const anchor = getFishingHandAnchor(pose);
  const cell = spriteDrawSize / 48; // Exact 1:1 body-pixel size matching hero sprite!
  const pxW = Math.max(2, Math.ceil(cell));
  const mapBodyPt = (bx: number, by: number): { x: number; y: number } => ({
    x: fishSpriteX + ((facingLeft ? 48 - bx : bx) / 48) * spriteDrawSize,
    y: heroSpriteTopY + (by / 48) * spriteDrawSize
  });

  const rodHand = mapBodyPt(anchor.rodHx, anchor.rodHy);
  const offHand = mapBodyPt(anchor.offHx, anchor.offHy);
  const bagPt = mapBodyPt(anchor.bagX, anchor.bagY);
  const dirSign = facingLeft ? -1 : 1;

  const toolStyle = fv?.toolStyle ?? getFishingToolStyle(rodId);
  const fishProf = fv?.fishProfile ?? getFishSpeciesProfile(fv?.fishTemplateId);
  const rodPal = getFishingToolPalette(rodId);

  const isVolcanic = fishProf.fightStyle === 'volcanic_thrasher';
  const outlineCol = '#1c140f';

  // === 1:1 PIXEL-ART PRIMITIVES (matching hero & world tiles seamlessly!) ===
  const drawPxCell = (x: number, y: number, col: string, sizeMul = 1): void => {
    const s = Math.max(1, Math.round(cell * sizeMul));
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x - s * 0.5), Math.round(y - s * 0.5), s, s);
  };

  const drawPxRect = (x: number, y: number, wCells: number, hCells: number, col: string): void => {
    ctx.fillStyle = col;
    ctx.fillRect(
      Math.round(x),
      Math.round(y),
      Math.max(1, Math.round(wCells * cell)),
      Math.max(1, Math.round(hCells * cell))
    );
  };

  const drawPxLine = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    col: string,
    sizeCells = 1,
    outline = false
  ): void => {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist / Math.max(1, cell * 0.85)));
    const coreSz = Math.max(1, Math.round(cell * sizeCells));
    const outSz = coreSz + 2;
    if (outline) {
      ctx.fillStyle = outlineCol;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const sx = Math.round(x0 + (x1 - x0) * t);
        const sy = Math.round(y0 + (y1 - y0) * t);
        ctx.fillRect(Math.round(sx - outSz * 0.5), Math.round(sy - outSz * 0.5), outSz, outSz);
      }
    }
    ctx.fillStyle = col;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sx = Math.round(x0 + (x1 - x0) * t);
      const sy = Math.round(y0 + (y1 - y0) * t);
      ctx.fillRect(Math.round(sx - coreSz * 0.5), Math.round(sy - coreSz * 0.5), coreSz, coreSz);
    }
  };

  const drawPxQuad = (
    x0: number,
    y0: number,
    cx0: number,
    cy0: number,
    x1: number,
    y1: number,
    col: string,
    sizeCells = 1,
    outline = false,
    hiCol?: string
  ): void => {
    const approxLen = Math.hypot(cx0 - x0, cy0 - y0) + Math.hypot(x1 - cx0, y1 - cy0);
    const steps = Math.max(4, Math.ceil(approxLen / Math.max(1, cell * 0.85)));
    const coreSz = Math.max(1, Math.round(cell * sizeCells));
    const outSz = coreSz + 2;
    const sample = (t: number) => {
      const u = 1 - t;
      return {
        x: u * u * x0 + 2 * u * t * cx0 + t * t * x1,
        y: u * u * y0 + 2 * u * t * cy0 + t * t * y1
      };
    };
    if (outline) {
      ctx.fillStyle = outlineCol;
      for (let i = 0; i <= steps; i++) {
        const pt = sample(i / steps);
        ctx.fillRect(Math.round(pt.x - outSz * 0.5), Math.round(pt.y - outSz * 0.5), outSz, outSz);
      }
    }
    ctx.fillStyle = col;
    for (let i = 0; i <= steps; i++) {
      const pt = sample(i / steps);
      ctx.fillRect(Math.round(pt.x - coreSz * 0.5), Math.round(pt.y - coreSz * 0.5), coreSz, coreSz);
    }
    if (hiCol) {
      const hiSz = Math.max(1, Math.round(cell * 0.65));
      ctx.fillStyle = hiCol;
      for (let i = 1; i < steps; i += 2) {
        const pt = sample(i / steps);
        ctx.fillRect(Math.round(pt.x - hiSz * 0.5), Math.round(pt.y - coreSz * 0.5), hiSz, hiSz);
      }
    }
  };

  const drawPxRing = (
    cxR: number,
    cyR: number,
    rxPx: number,
    ryPx: number,
    col: string,
    alpha = 0.85
  ): void => {
    const perim = Math.PI * (rxPx + ryPx);
    const steps = Math.max(12, Math.min(48, Math.round(perim / Math.max(1.5, cell * 1.1))));
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.fillStyle = col;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const rx = Math.round(cxR + Math.cos(a) * rxPx);
      const ry = Math.round(cyR + Math.sin(a) * ryPx);
      ctx.fillRect(rx, ry, pxW, Math.max(1, Math.round(cell * 0.85)));
    }
    ctx.restore();
  };

  const drawPxFishShadow = (
    sx: number,
    sy: number,
    lenPx: number,
    widPx: number,
    col: string,
    alpha: number
  ): void => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    const halfL = Math.max(4, Math.round(lenPx * 0.5));
    const halfW = Math.max(2, Math.round(widPx * 0.5));
    ctx.fillStyle = col;
    ctx.fillRect(
      Math.round(sx - halfL),
      Math.round(sy - halfW * 0.6),
      halfL * 2,
      Math.max(2, Math.round(halfW * 1.3))
    );
    ctx.fillRect(Math.round(sx - halfL * 0.7), Math.round(sy - halfW), Math.round(halfL * 1.4), halfW * 2);
    ctx.fillRect(Math.round(sx - halfL - pxW), Math.round(sy - halfW * 0.9), pxW, pxW);
    ctx.fillRect(Math.round(sx - halfL - pxW), Math.round(sy + halfW * 0.2), pxW, pxW);
    ctx.restore();
  };

  const drawPxHandClasp = (hx: number, hy: number): void => {
    const s = Math.max(2, Math.round(cell * 2.1));
    const rx = Math.round(hx - s * 0.5);
    const ry = Math.round(hy - s * 0.5);
    ctx.fillStyle = outlineCol;
    ctx.fillRect(rx - 1, ry - 1, s + 2, s + 2);
    ctx.fillStyle = '#c8b498';
    ctx.fillRect(rx, ry, s, s);
    ctx.fillStyle = '#efe2cd';
    ctx.fillRect(rx, ry, s, Math.max(1, Math.round(s * 0.45)));
  };

  const drawHipSatchel = (openFrac: number, bouncePx = 0): void => {
    const bw = Math.round(cell * 5);
    const bh = Math.round(cell * 4.5);
    const bx = Math.round(bagPt.x - bw * 0.5);
    const by = Math.round(bagPt.y - bh * 0.5 + bouncePx);
    ctx.fillStyle = outlineCol;
    ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
    ctx.fillStyle = '#7c4a21';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#a46530';
    ctx.fillRect(bx + 1, by + 1, bw - 2, Math.max(2, Math.round(bh * 0.45)));
    if (openFrac > 0.1) {
      const openH = Math.max(2, Math.round(cell * 1.6 * openFrac));
      ctx.fillStyle = '#24160b';
      ctx.fillRect(bx + 1, by, bw - 2, openH);
      ctx.fillStyle = outlineCol;
      ctx.fillRect(bx - 1, by - openH - 1, bw + 2, Math.round(cell * 1.4) + 1);
      ctx.fillStyle = '#b4743c';
      ctx.fillRect(bx, by - openH, bw, Math.max(2, Math.round(cell * 1.2)));
    } else {
      ctx.fillStyle = '#5c3416';
      ctx.fillRect(bx, by + Math.round(bh * 0.44), bw, Math.max(1, Math.round(cell)));
      ctx.fillStyle = '#facc15';
      ctx.fillRect(Math.round(bx + bw * 0.5 - 1), Math.round(by + bh * 0.42), pxW, pxW);
    }
  };

  const drawTaperedRod = (
    gripX: number,
    gripY: number,
    restTipX: number,
    restTipY: number,
    rodOpts: {
      pullTarget?: { x: number; y: number } | null;
      loadFrac?: number;
      tipTwitch?: number;
      whipLagAng?: number;
      crankRad?: number;
      isReeling?: boolean;
      showReel?: boolean;
      slender?: boolean;
      claspHand?: boolean;
      dryRun?: boolean;
    } = {}
  ): { tipX: number; tipY: number } => {
    const dx = restTipX - gripX;
    const dy = restTipY - gripY;
    const len = Math.max(2, Math.hypot(dx, dy));
    const ux0 = dx / len;
    const uy0 = dy / len;
    const angle0 = Math.atan2(dy, dx);
    const loadFrac = Math.max(0, Math.min(1, rodOpts.loadFrac ?? 0));
    const tipTwitch = Math.max(0, Math.min(1, rodOpts.tipTwitch ?? 0));
    const whipLagAng = rodOpts.whipLagAng ?? 0;
    const slender = rodOpts.slender ?? false;
    const showReel = rodOpts.showReel ?? true;
    const claspHand = rodOpts.claspHand ?? true;

    let dAng = 0;
    if (rodOpts.pullTarget && (loadFrac > 0.001 || tipTwitch > 0.001)) {
      const raw = Math.atan2(rodOpts.pullTarget.y - gripY, rodOpts.pullTarget.x - gripX) - angle0;
      let norm = Math.atan2(Math.sin(raw), Math.cos(raw));
      norm = Math.max(-Math.PI * 0.72, Math.min(Math.PI * 0.72, norm));
      dAng = norm;
    }

    const steps = Math.max(16, Math.ceil(len / Math.max(1, cell * 0.55)));
    const ds = len / steps;
    const pts: Array<{ x: number; y: number; s: number; ang: number }> = [
      { x: gripX, y: gripY, s: 0, ang: angle0 }
    ];
    let cxP = gripX;
    let cyP = gripY;
    const bendGain = slender ? 0.94 : 0.82;
    for (let i = 1; i <= steps; i++) {
      const s = i / steps;
      let theta = angle0;
      if (loadFrac > 0.001) {
        theta += dAng * Math.min(0.92, loadFrac * bendGain) * Math.pow(s, 1.55);
      } else if (tipTwitch > 0.001 && s > 0.6) {
        const tipU = (s - 0.6) / 0.4;
        theta += dAng * (0.24 * tipTwitch) * tipU * tipU;
      }
      if (Math.abs(whipLagAng) > 0.001) {
        theta += whipLagAng * Math.pow(s, 1.75);
      }
      cxP += Math.cos(theta) * ds;
      cyP += Math.sin(theta) * ds;
      pts.push({ x: cxP, y: cyP, s, ang: theta });
    }

    if (rodOpts.dryRun) {
      const finalTip = pts[steps];
      return { tipX: finalTip.x, tipY: finalTip.y };
    }

    const getDownPerp = (ang: number): { x: number; y: number } => {
      const px1 = -Math.sin(ang);
      const py1 = Math.cos(ang);
      return py1 >= 0 ? { x: px1, y: py1 } : { x: -px1, y: -py1 };
    };

    const buttLen = cell * 2.4;
    const buttSteps = Math.max(3, Math.ceil(buttLen / Math.max(1, cell * 0.6)));
    const corkSz = Math.max(2, Math.round(cell * (slender ? 1.25 : 1.4)));
    const down0 = getDownPerp(angle0);
    for (let b = buttSteps; b >= 0; b--) {
      const bx = gripX - ux0 * ((b / buttSteps) * buttLen);
      const by = gripY - uy0 * ((b / buttSteps) * buttLen);
      ctx.fillStyle = outlineCol;
      ctx.fillRect(
        Math.round(bx + down0.x * 1 - corkSz * 0.5),
        Math.round(by + down0.y * 1 - corkSz * 0.5),
        corkSz,
        corkSz
      );
      ctx.fillStyle = b === buttSteps ? rodPal.dark : rodPal.cork;
      ctx.fillRect(Math.round(bx - corkSz * 0.5), Math.round(by - corkSz * 0.5), corkSz, corkSz);
    }

    ctx.fillStyle = outlineCol;
    for (let i = 0; i <= steps; i++) {
      const pt = pts[i];
      if (pt.s > 0.55) break;
      const dp = getDownPerp(pt.ang);
      const sz = pt.s <= 0.14 ? corkSz : Math.max(1, Math.round(cell * (slender ? 0.85 : 1.0)));
      ctx.fillRect(Math.round(pt.x + dp.x * 1 - sz * 0.5), Math.round(pt.y + dp.y * 1 - sz * 0.5), sz, sz);
    }

    const lowerSz = Math.max(1, Math.round(cell * (slender ? 0.85 : 1.05)));
    const isStarlight = rodId === 'starlight_rod' || rodId === 'starlight_fishing_rod';
    for (let i = 0; i <= steps; i++) {
      const pt = pts[i];
      if (pt.s <= 0.14) {
        ctx.fillStyle = rodPal.cork;
        ctx.fillRect(Math.round(pt.x - corkSz * 0.5), Math.round(pt.y - corkSz * 0.5), corkSz, corkSz);
      } else if (pt.s <= 0.5) {
        ctx.fillStyle = rodPal.dark;
        ctx.fillRect(Math.round(pt.x - lowerSz * 0.5), Math.round(pt.y - lowerSz * 0.5), lowerSz, lowerSz);
        ctx.fillStyle = rodPal.shaft;
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y - Math.max(0, lowerSz - 1)), 1, 1);
      } else if (pt.s <= 0.78) {
        ctx.fillStyle = i % 4 === 0 ? rodPal.hi : rodPal.shaft;
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 1, 1);
        if (!slender && i % 3 === 0) {
          ctx.fillStyle = rodPal.dark;
          ctx.fillRect(Math.round(pt.x), Math.round(pt.y + 1), 1, 1);
        }
      } else {
        ctx.fillStyle = pt.s > 0.9 || (isStarlight && i % 3 === 0) ? rodPal.hi : rodPal.shaft;
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 1, 1);
      }
    }

    const guideFracs = [0.46, 0.72, 1.0];
    for (const gf of guideFracs) {
      const gp = pts[Math.min(steps, Math.round(gf * steps))];
      const dp = getDownPerp(gp.ang);
      ctx.fillStyle = gf === 1.0 ? rodPal.edge : '#cbd5e1';
      ctx.fillRect(Math.round(gp.x + dp.x * 1), Math.round(gp.y + dp.y * 1), 1, 1);
    }
    if (isStarlight) {
      const starPt = pts[Math.min(steps, Math.round(0.84 * steps))];
      ctx.fillStyle = '#fff6b0';
      ctx.fillRect(Math.round(starPt.x), Math.round(starPt.y - 1), 1, 1);
    }

    if (showReel) {
      const seatPt = pts[Math.min(steps, Math.round(0.15 * steps))];
      const dp = getDownPerp(seatPt.ang);
      const stemLen = Math.max(2, Math.round(cell * 1.45));
      const reelX = Math.round(seatPt.x + dp.x * stemLen);
      const reelY = Math.round(seatPt.y + dp.y * stemLen);
      ctx.fillStyle = outlineCol;
      ctx.fillRect(
        Math.round(seatPt.x + dp.x * (stemLen * 0.5)),
        Math.round(seatPt.y + dp.y * (stemLen * 0.5)),
        1,
        Math.max(2, Math.round(stemLen * 0.7))
      );
      const rw = Math.max(3, Math.round(cell * (slender ? 1.8 : 2.1)));
      const rh = Math.max(2, Math.round(cell * (slender ? 1.4 : 1.6)));
      const rx0 = Math.round(reelX - rw * 0.5);
      const ry0 = Math.round(reelY - rh * 0.5);
      ctx.fillStyle = outlineCol;
      ctx.fillRect(rx0 - 1, ry0 - 1, rw + 2, rh + 2);
      ctx.fillStyle = rodPal.reel;
      ctx.fillRect(rx0, ry0, rw, rh);
      ctx.fillStyle = rodPal.edge;
      ctx.fillRect(rx0, ry0, 1, 1);

      if (rodOpts.isReeling) {
        const crankAng = rodOpts.crankRad ?? 0;
        const cLen = Math.max(2, Math.round(cell * 1.75));
        const crankX = Math.round(reelX + Math.cos(crankAng) * cLen);
        const crankY = Math.round(reelY + Math.sin(crankAng) * cLen);
        drawPxLine(reelX, reelY, crankX, crankY, outlineCol, 0.55, false);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(crankX, crankY, 1, 1);
      }
    }

    if (claspHand) {
      drawPxHandClasp(gripX, gripY);
    }
    const finalTip = pts[steps];
    return { tipX: finalTip.x, tipY: finalTip.y };
  };

  const drawPixelPoleTool = (
    gripX: number,
    gripY: number,
    aimX: number,
    aimY: number,
    backCells: number,
    frontCells: number,
    isHarpoon: boolean,
    claspGrip = true,
    secondHand?: { x: number; y: number }
  ): { tailX: number; tailY: number; headX: number; headY: number } => {
    const dx = aimX - gripX;
    const dy = aimY - gripY;
    const norm = Math.max(0.001, Math.hypot(dx, dy));
    const ux = dx / norm;
    const uy = dy / norm;
    const pxPerpX = -uy;
    const pxPerpY = ux;

    const tailX = gripX - ux * (backCells * cell);
    const tailY = gripY - uy * (backCells * cell);
    const headX = gripX + ux * (frontCells * cell);
    const headY = gripY + uy * (frontCells * cell);

    drawPxLine(tailX, tailY, headX, headY, rodPal.shaft, isHarpoon ? 1.15 : 1.0, true);
    drawPxLine(tailX, tailY - 1, headX, headY - 1, rodPal.hi, 0.6, false);

    if (isHarpoon) {
      const tipX = headX + ux * (cell * 4.5);
      const tipY = headY + uy * (cell * 4.5);
      const barbLX = headX - ux * (cell * 1.4) + pxPerpX * (cell * 2.4);
      const barbLY = headY - uy * (cell * 1.4) + pxPerpY * (cell * 2.4);
      const barbRX = headX - ux * (cell * 1.4) - pxPerpX * (cell * 2.4);
      const barbRY = headY - uy * (cell * 1.4) - pxPerpY * (cell * 2.4);
      drawPxLine(headX, headY, tipX, tipY, rodPal.accent, 1.3, true);
      drawPxLine(tipX - ux * cell, tipY - uy * cell, barbLX, barbLY, rodPal.accent, 0.95, true);
      drawPxLine(tipX - ux * cell, tipY - uy * cell, barbRX, barbRY, rodPal.accent, 0.95, true);
      drawPxCell(tipX, tipY, rodPal.edge, 0.9);
    } else {
      const lashX = headX - ux * (cell * 1.1);
      const lashY = headY - uy * (cell * 1.1);
      drawPxLine(
        lashX + pxPerpX * (cell * 1.5),
        lashY + pxPerpY * (cell * 1.5),
        lashX - pxPerpX * (cell * 1.5),
        lashY - pxPerpY * (cell * 1.5),
        rodPal.lash,
        1.3,
        true
      );
      const crossLX = headX + pxPerpX * (cell * 2.4);
      const crossLY = headY + pxPerpY * (cell * 2.4);
      const crossRX = headX - pxPerpX * (cell * 2.4);
      const crossRY = headY - pxPerpY * (cell * 2.4);
      const midTipX = headX + ux * (cell * 4.8);
      const midTipY = headY + uy * (cell * 4.8);
      const leftTipX = crossLX + ux * (cell * 3.8);
      const leftTipY = crossLY + uy * (cell * 3.8);
      const rightTipX = crossRX + ux * (cell * 3.8);
      const rightTipY = crossRY + uy * (cell * 3.8);
      drawPxLine(crossLX, crossLY, crossRX, crossRY, rodPal.accent, 0.95, true);
      drawPxLine(headX, headY, midTipX, midTipY, '#e2e8f0', 0.95, true);
      drawPxLine(crossLX, crossLY, leftTipX, leftTipY, rodPal.accent, 0.85, true);
      drawPxLine(crossRX, crossRY, rightTipX, rightTipY, rodPal.accent, 0.85, true);
      drawPxCell(midTipX, midTipY, rodPal.edge, 0.85);
    }

    if (claspGrip) {
      drawPxHandClasp(gripX, gripY);
      if (secondHand) {
        const sdx = secondHand.x - gripX;
        const sdy = secondHand.y - gripY;
        const perp = Math.abs(sdx * pxPerpX + sdy * pxPerpY);
        const along = sdx * ux + sdy * uy;
        if (perp <= cell * 1.8 && along >= -backCells * cell && along <= frontCells * cell) {
          drawPxHandClasp(secondHand.x, secondHand.y);
        }
      }
    }
    return { tailX, tailY, headX, headY };
  };

  const drawCastNetPixel = (
    cxN: number,
    cyN: number,
    rxPx: number,
    ryPx: number,
    alpha = 0.92,
    isFolded = false
  ): void => {
    ctx.save();
    ctx.globalAlpha = alpha;
    if (isFolded) {
      const bw = Math.max(7, Math.round(rxPx * 2));
      const bh = Math.max(6, Math.round(ryPx * 2));
      const bx = Math.round(cxN - bw * 0.5);
      const by = Math.round(cyN - bh * 0.5);
      ctx.fillStyle = outlineCol;
      ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      ctx.fillStyle = rodPal.meshDark;
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = rodPal.line;
      ctx.fillRect(bx + 1, by, Math.max(2, bw - 2), Math.max(1, Math.round(cell)));
      ctx.fillStyle = rodPal.hi;
      ctx.fillRect(bx + 2, by, Math.max(1, bw - 4), 1);
      ctx.fillStyle = rodPal.meshLight;
      for (let gx = 0; gx < bw; gx += pxW) {
        for (let gy = Math.max(2, pxW); gy < bh - 1; gy += pxW) {
          if ((Math.floor(gx / pxW) + Math.floor(gy / pxW)) % 2 === 0) {
            ctx.fillRect(bx + gx, by + gy, Math.max(1, pxW - 1), Math.max(1, pxW - 1));
          }
        }
      }
      ctx.fillStyle = rodPal.sinker;
      ctx.fillRect(bx + 1, by + bh - 1, pxW, pxW);
      ctx.fillRect(bx + bw - pxW - 1, by + bh - 1, pxW, pxW);
      ctx.fillStyle = rodPal.edge;
      ctx.fillRect(bx + 1, by + bh - 1, 1, 1);
      ctx.fillRect(bx + bw - pxW - 1, by + bh - 1, 1, 1);
      ctx.restore();
      return;
    }

    const step = Math.max(3, Math.round(cell * 2.4));
    ctx.fillStyle = 'rgba(215, 180, 124, 0.32)';
    for (let dy = -ryPx; dy <= ryPx; dy += pxW) {
      const spanX = rxPx * Math.sqrt(Math.max(0, 1 - (dy * dy) / Math.max(1, ryPx * ryPx)));
      if (spanX >= 1) {
        ctx.fillRect(Math.round(cxN - spanX), Math.round(cyN + dy), Math.round(spanX * 2), pxW);
      }
    }
    for (let dy = -ryPx + step * 0.5; dy < ryPx; dy += step) {
      for (let dx = -rxPx + step * 0.5; dx < rxPx; dx += step) {
        if ((dx * dx) / Math.max(1, rxPx * rxPx) + (dy * dy) / Math.max(1, ryPx * ryPx) < 0.84) {
          const even = (Math.round(dx / step) + Math.round(dy / step)) % 2 === 0;
          ctx.fillStyle = even ? rodPal.meshLight : rodPal.meshDark;
          ctx.fillRect(
            Math.round(cxN + dx),
            Math.round(cyN + dy),
            Math.max(1, Math.round(cell * 0.9)),
            Math.max(1, Math.round(cell * 0.9))
          );
        }
      }
    }
    drawPxRing(cxN, cyN, rxPx + 1, ryPx + 1, outlineCol, 0.9);
    drawPxRing(cxN, cyN, rxPx, ryPx, rodPal.meshLight, 0.95);
    for (let w = 0; w < 6; w++) {
      const a = (w / 6) * Math.PI * 2;
      const wx = Math.round(cxN + Math.cos(a) * rxPx);
      const wy = Math.round(cyN + Math.sin(a) * ryPx);
      ctx.fillStyle = outlineCol;
      ctx.fillRect(wx - 2, wy - 1, pxW + 2, pxW + 1);
      ctx.fillStyle = rodPal.sinker;
      ctx.fillRect(wx - 1, wy, pxW, Math.max(1, pxW - 1));
      ctx.fillStyle = rodPal.edge;
      ctx.fillRect(wx - 1, wy, 1, 1);
    }
    ctx.restore();
  };

  const drawBobber = (bx: number, by: number, submerged = false, isDryFly = false): void => {
    const rx = Math.round(bx);
    const ry = Math.round(by);
    if (isDryFly) {
      ctx.fillStyle = outlineCol;
      ctx.fillRect(rx - 3, ry - 2, 6, 4);
      ctx.fillStyle = rodPal.accent;
      ctx.fillRect(rx - 2, ry - 1, 4, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(rx - 2, ry - 3, 2, 1);
      ctx.fillRect(rx + 1, ry - 3, 2, 1);
      return;
    }
    if (submerged) {
      ctx.fillStyle = 'rgba(224, 242, 254, 0.9)';
      ctx.fillRect(rx - 3, ry - 1, 6, 3);
      ctx.fillStyle = rodPal.accent;
      ctx.fillRect(rx - 1, ry, 3, 2);
      return;
    }
    ctx.fillStyle = outlineCol;
    ctx.fillRect(rx - 3, ry - 3, 6, 6);
    ctx.fillStyle = rodPal.accent;
    ctx.fillRect(rx - 2, ry - 2, 4, 2);
    ctx.fillStyle = '#f4f7fa';
    ctx.fillRect(rx - 2, ry, 4, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(rx - 1, ry - 2, 1, 1);
  };

  const drawWaterSpray = (
    sx: number,
    sy: number,
    intensity: number,
    seed: number,
    tintColor = fishProf.splashColor
  ): void => {
    const dropCount = intensity > 0.7 ? 6 : 4;
    for (let d = 0; d < dropCount; d++) {
      const ph = (now / (intensity > 0.7 ? 240 : 420) + d * 0.23 + seed) % 1;
      const spread = (d % 2 === 0 ? 1 : -1) * (0.26 + (d / dropCount) * 0.75);
      const dx = sx + spread * ts * (0.12 + ph * 0.28 * intensity);
      const dy = sy - Math.sin(ph * Math.PI) * ts * (0.14 + intensity * 0.22);
      ctx.fillStyle = isVolcanic && d % 2 === 1 ? '#fb923c' : d % 2 === 0 ? '#ffffff' : tintColor;
      ctx.globalAlpha = Math.max(0.15, (1 - ph) * 0.9);
      ctx.fillRect(Math.round(dx), Math.round(dy), pxW, pxW);
    }
    ctx.globalAlpha = 1;
  };

  const drawStowToolHold = (): { tipX: number; tipY: number } => {
    if (toolStyle === 'net') {
      drawCastNetPixel(rodHand.x + dirSign * cell * 2, rodHand.y + cell * 2, cell * 2.8, cell * 2.2, 0.95, true);
      drawPxHandClasp(rodHand.x, rodHand.y);
      return { tipX: rodHand.x, tipY: rodHand.y };
    }
    if (toolStyle === 'spear' || toolStyle === 'harpoon') {
      const pole = drawPixelPoleTool(
        rodHand.x,
        rodHand.y,
        rodHand.x + dirSign * cell * 14,
        rodHand.y + cell * 4,
        4,
        13,
        toolStyle === 'harpoon',
        true
      );
      return { tipX: pole.headX, tipY: pole.headY };
    }
    const restTipX = rodHand.x + dirSign * cell * 16.5;
    const restTipY = rodHand.y - cell * 3.5;
    return drawTaperedRod(rodHand.x, rodHand.y, restTipX, restTipY, {
      loadFrac: 0,
      showReel: true,
      slender: toolStyle === 'fly_rod',
      claspHand: true
    });
  };

  ctx.save();

  if (phase === 'draw_rod') {
    if (drawHero) {
      const ease = 1 - Math.pow(1 - phaseP, 2);
      drawHipSatchel(1 - ease * 0.25, 0);
      if (toolStyle === 'net') {
        const netX = bagPt.x + (rodHand.x + dirSign * cell * 2 - bagPt.x) * ease;
        const netY = bagPt.y - cell * 1.5 + (rodHand.y - bagPt.y) * ease;
        drawCastNetPixel(netX, netY, cell * (1.8 + ease * 1.3), cell * (1.5 + ease * 1.0), 0.96, true);
        drawPxHandClasp(rodHand.x, rodHand.y);
      } else if (toolStyle === 'spear' || toolStyle === 'harpoon') {
        const reach = 5 + ease * 10;
        drawPixelPoleTool(
          rodHand.x,
          rodHand.y,
          rodHand.x + dirSign * cell * 11,
          rodHand.y - cell * 9,
          2 + ease * 2,
          reach,
          toolStyle === 'harpoon',
          true
        );
      } else {
        const tipX = rodHand.x + dirSign * cell * (5 + ease * 11.5);
        const tipY = rodHand.y - cell * (4.5 + ease * 8.5);
        const actualTip = drawTaperedRod(rodHand.x, rodHand.y, tipX, tipY, {
          loadFrac: 0,
          showReel: ease > 0.45,
          slender: toolStyle === 'fly_rod',
          claspHand: true
        });
        if (phaseP > 0.62 && phaseP < 0.94) {
          drawPxRect(actualTip.tipX - cell * 1.2, actualTip.tipY, 2.5, 0.8, '#fef08a');
          drawPxRect(actualTip.tipX, actualTip.tipY - cell * 1.2, 0.8, 2.5, '#fef08a');
        }
      }
    }
  } else if (phase === 'bait') {
    if (toolStyle === 'net') {
      if (drawHero) {
        const midX = (rodHand.x + offHand.x) * 0.5 + dirSign * cell * 2;
        const midY = (rodHand.y + offHand.y) * 0.5 + cell * 2 + Math.sin(phaseP * Math.PI * 2) * cell;
        drawCastNetPixel(midX, midY, cell * 3.4, cell * 2.5, 0.96, true);
        drawPxHandClasp(rodHand.x, rodHand.y);
        drawPxHandClasp(offHand.x, offHand.y);
      }
    } else if (toolStyle === 'spear') {
      const spearInWaterPass = behindHero;
      if (spearInWaterPass ? drawWater : drawHero) {
        drawPixelPoleTool(
          rodHand.x,
          rodHand.y,
          pondX,
          pondY + Math.sin(now / 220) * 1.5,
          5.5,
          14.5,
          false,
          !spearInWaterPass,
          offHand
        );
      }
      if (spearInWaterPass && drawHero) {
        drawPxHandClasp(rodHand.x, rodHand.y);
      }
      if (drawWater) {
        drawPxFishShadow(
          pondX + Math.sin(now / 240) * 4,
          pondY + 2,
          10,
          4,
          '#7dd3fc',
          0.35 + 0.15 * Math.sin(now / 160)
        );
      }
    } else if (toolStyle === 'harpoon') {
      if (drawHero) {
        drawPixelPoleTool(
          rodHand.x,
          rodHand.y,
          rodHand.x + dirSign * cell * 11,
          rodHand.y - cell * 10,
          5,
          14,
          true,
          true
        );
        drawPxRing(offHand.x, offHand.y + cell * 2.5, cell * 2.6, cell * 1.8, rodPal.line, 0.95);
        if (phaseP > 0.45) {
          drawPxRing(offHand.x, offHand.y + cell * 2.5, cell * 3.8, cell * 2.5, rodPal.hi, 0.9);
        }
        drawPxHandClasp(offHand.x, offHand.y);
      }
    } else if (toolStyle === 'fly_rod') {
      if (drawHero) {
        drawHipSatchel(phaseP < 0.42 ? 0.85 : 0.12, 0);
        const restTipX = rodHand.x + dirSign * cell * 14.5;
        const restTipY = rodHand.y - cell * 13;
        const actualTip = drawTaperedRod(rodHand.x, rodHand.y, restTipX, restTipY, {
          loadFrac: 0,
          showReel: true,
          slender: true,
          claspHand: true
        });
        const hookX = rodHand.x + dirSign * cell * 7.5;
        const hookY = offHand.y + cell * 1.5;
        drawPxQuad(
          actualTip.tipX,
          actualTip.tipY,
          (actualTip.tipX + hookX) * 0.5 + dirSign * cell * 1.2,
          (actualTip.tipY + hookY) * 0.5 + cell * 2,
          hookX,
          hookY,
          rodPal.line,
          0.65
        );
        const moveT = Math.min(1, phaseP / 0.55);
        const flyX = moveT < 1 ? bagPt.x + (hookX - bagPt.x) * moveT : hookX;
        const flyY = moveT < 1 ? bagPt.y + (hookY - bagPt.y) * moveT - Math.sin(moveT * Math.PI) * cell * 5 : hookY;
        drawBobber(flyX, flyY, false, true);
        if (phaseP >= 0.58) {
          const spAlpha = Math.sin(((phaseP - 0.58) / 0.42) * Math.PI);
          ctx.globalAlpha = Math.max(0, spAlpha);
          drawPxRect(hookX - cell * 1.8, hookY, 3.6, 0.9, '#fef08a');
          drawPxRect(hookX, hookY - cell * 1.8, 0.9, 3.6, '#fef08a');
          ctx.globalAlpha = 1;
        }
      }
    } else if (drawHero) {
      drawHipSatchel(phaseP < 0.45 ? 0.9 : 0.15, 0);
      const restTipX = rodHand.x + dirSign * cell * 13.5;
      const restTipY = rodHand.y - cell * 12.5;
      const actualTip = drawTaperedRod(rodHand.x, rodHand.y, restTipX, restTipY, {
        loadFrac: 0,
        showReel: true,
        slender: false,
        claspHand: true
      });
      const hookX = rodHand.x + dirSign * cell * 7;
      const hookY = offHand.y + cell * 2;
      drawPxLine(actualTip.tipX, actualTip.tipY, hookX, hookY, rodPal.line, 0.65);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(Math.round(hookX), Math.round(hookY), pxW, pxW * 2);
      ctx.fillRect(Math.round(hookX + dirSign * pxW), Math.round(hookY + pxW), pxW, pxW);
      const moveT = Math.min(1, phaseP / 0.58);
      const baitX = moveT < 1 ? bagPt.x + (hookX - bagPt.x) * moveT : hookX + Math.sin(now / 75) * 1.1;
      const baitY =
        moveT < 1 ? bagPt.y + (hookY - bagPt.y) * moveT - Math.sin(moveT * Math.PI) * cell * 5 : hookY + pxW;
      ctx.fillStyle = outlineCol;
      ctx.fillRect(Math.round(baitX - 3), Math.round(baitY - 1), 7, 4);
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(Math.round(baitX - 2), Math.round(baitY), 5, 2);
      ctx.fillStyle = '#fecdd3';
      ctx.fillRect(Math.round(baitX - 1), Math.round(baitY), 2, 1);
      if (phaseP >= 0.6) {
        const spAlpha = Math.sin(((phaseP - 0.6) / 0.4) * Math.PI);
        ctx.globalAlpha = Math.max(0, spAlpha);
        drawPxRect(hookX - cell * 1.8, hookY + cell, 3.6, 0.9, '#fde047');
        drawPxRect(hookX, hookY - cell * 0.8, 0.9, 3.6, '#fde047');
        ctx.globalAlpha = 1;
      }
    }
  } else if (phase === 'cast_back') {
    if (drawHero) {
      const swing = Math.sin(phaseP * Math.PI * 0.5);
      if (toolStyle === 'net') {
        drawPxLine(offHand.x, offHand.y, rodHand.x, rodHand.y, rodPal.line, 0.85);
        drawCastNetPixel(
          rodHand.x - dirSign * cell * (1 + swing * 1.5),
          rodHand.y - cell * 1.5,
          cell * 3.2,
          cell * 2.4,
          0.96,
          true
        );
        drawPxHandClasp(rodHand.x, rodHand.y);
      } else if (toolStyle === 'fly_rod') {
        const osc = Math.sin(phaseP * Math.PI * 2.2);
        const restTipX = rodHand.x - dirSign * cell * (8 - osc * 6);
        const restTipY = rodHand.y - cell * (16 + Math.abs(osc) * 2.5);
        const actualTip = drawTaperedRod(rodHand.x, rodHand.y, restTipX, restTipY, {
          loadFrac: 0,
          whipLagAng: -dirSign * osc * 0.16,
          showReel: true,
          slender: true,
          claspHand: true
        });
        const flyX = actualTip.tipX - dirSign * cell * (6.5 * Math.sign(osc || 1));
        const flyY = actualTip.tipY - cell * 1.2 + Math.cos(phaseP * Math.PI * 2.6) * cell * 2.5;
        drawPxQuad(
          actualTip.tipX,
          actualTip.tipY,
          (actualTip.tipX + flyX) * 0.5,
          actualTip.tipY - cell * 4.5,
          flyX,
          flyY,
          rodPal.line,
          0.65
        );
        drawBobber(flyX, flyY, false, true);
      } else if (toolStyle === 'spear' || toolStyle === 'harpoon') {
        const isHarp = toolStyle === 'harpoon';
        const aimX = rodHand.x + dirSign * cell * 14;
        const aimY = rodHand.y - cell * (isHarp ? 5 : 2) + (pondY > rodHand.y ? cell * 3 : -cell * 2);
        const { tailX, tailY } = drawPixelPoleTool(
          rodHand.x,
          rodHand.y,
          aimX,
          aimY,
          6 + swing * 2,
          13,
          isHarp,
          true
        );
        if (isHarp) {
          drawPxQuad(offHand.x, offHand.y, rodHand.x, rodHand.y + cell * 4, tailX, tailY, rodPal.line, 0.9);
          drawPxHandClasp(offHand.x, offHand.y);
        }
      } else {
        const restTipX = rodHand.x - dirSign * cell * (9.5 + swing * 4.5);
        const restTipY = rodHand.y - cell * (13.5 + swing * 3.5);
        const actualTip = drawTaperedRod(rodHand.x, rodHand.y, restTipX, restTipY, {
          loadFrac: 0,
          whipLagAng: dirSign * 0.12 * swing,
          showReel: true,
          slender: false,
          claspHand: true
        });
        const trailX = actualTip.tipX - dirSign * cell * 3.5;
        const trailY = actualTip.tipY + cell * 5.5;
        drawPxLine(actualTip.tipX, actualTip.tipY, trailX, trailY, rodPal.line, 0.65);
        drawBobber(trailX, trailY);
      }
    }
  } else if (phase === 'cast_fwd') {
    const flyT = Math.min(1, Math.max(0, (phaseP - 0.1) / 0.8));
    if (toolStyle === 'net') {
      const netX = rodHand.x + (pondX - rodHand.x) * flyT;
      const netY = rodHand.y + (pondY - rodHand.y) * flyT - Math.sin(flyT * Math.PI) * ts * 0.56;
      const openR = cell * (3.2 + Math.pow(flyT, 0.75) * 9.5);
      const netInWaterPass = behindHero && flyT >= 0.24;
      if (netInWaterPass ? drawWater : drawHero) {
        drawPxQuad(
          rodHand.x,
          rodHand.y,
          (rodHand.x + netX) * 0.5,
          Math.min(rodHand.y, netY) - cell * 4,
          netX,
          netY,
          rodPal.line,
          0.85
        );
        drawCastNetPixel(netX, netY, openR, openR * 0.54, 0.94, flyT < 0.22);
      }
      if (drawHero) {
        drawPxHandClasp(rodHand.x, rodHand.y);
      }
      if (drawWater && phaseP >= 0.8) {
        const sp = (phaseP - 0.8) / 0.2;
        drawPxRing(pondX, pondY + 2, openR * (0.9 + sp * 0.35), openR * 0.52 * (0.9 + sp * 0.35), '#bae6fd', (1 - sp) * 0.9);
        drawWaterSpray(pondX, pondY, 0.95, 0.25);
      }
    } else if (toolStyle === 'spear') {
      const jabT = Math.min(1, phaseP * 1.55);
      const easeJab = 1 - Math.pow(1 - jabT, 3);
      const aimX = rodHand.x + (pondX - rodHand.x) * (0.45 + easeJab * 0.55);
      const aimY = rodHand.y + (pondY + 3 - rodHand.y) * (0.3 + easeJab * 0.7);
      const backC = 6.5 - easeJab * 3.2;
      const frontC = 14.5 + easeJab * 4.5;
      const spearInWaterPass = behindHero;
      if (spearInWaterPass ? drawWater : drawHero) {
        drawPixelPoleTool(rodHand.x, rodHand.y, aimX, aimY, backC, frontC, false, !spearInWaterPass);
      }
      if (spearInWaterPass && drawHero) {
        drawPxHandClasp(rodHand.x, rodHand.y);
      }
      if (drawWater && phaseP >= 0.58) {
        const sp = (phaseP - 0.58) / 0.42;
        drawPxRing(pondX, pondY + 3, 4 + sp * 14, 2 + sp * 7, '#e0f2fe', (1 - sp) * 0.92);
        drawWaterSpray(pondX, pondY, 1.0, 0.4);
      }
    } else if (toolStyle === 'harpoon') {
      const harpX = rodHand.x + (pondX - rodHand.x) * flyT;
      const harpY = rodHand.y + (pondY - rodHand.y) * flyT - Math.sin(flyT * Math.PI) * ts * 0.6;
      const aimX = pondX;
      const aimY = pondY + (1 - flyT) * ts * 0.1;
      if (drawWater) {
        const { tailX, tailY } = drawPixelPoleTool(harpX, harpY, aimX, aimY, 8, 8, true, false);
        drawPxQuad(
          offHand.x,
          offHand.y,
          (offHand.x + tailX) * 0.5,
          Math.min(offHand.y, tailY) - cell * 5,
          tailX,
          tailY,
          rodPal.line,
          0.95,
          true
        );
        if (phaseP >= 0.78) {
          const sp = (phaseP - 0.78) / 0.22;
          drawPxRing(pondX, pondY + 3, 6 + sp * 18, 3 + sp * 9, '#fef08a', (1 - sp) * 0.9);
          drawWaterSpray(pondX, pondY, 1.1, 0.7);
        }
      }
      if (drawHero) {
        drawPxHandClasp(offHand.x, offHand.y);
      }
    } else {
      const isFly = toolStyle === 'fly_rod';
      const rodWhip = Math.min(1, phaseP * 2.0);
      const easeWhip = 1 - Math.pow(1 - rodWhip, 3);
      const rodLenCells = isFly ? 21 : 19.5;
      const startAng = facingLeft ? -Math.PI * 0.25 : -Math.PI * 0.75;
      const endAng = facingLeft ? -Math.PI * 0.8 : -Math.PI * 0.2;
      const curAng = startAng + (endAng - startAng) * easeWhip;
      const restTipX = rodHand.x + Math.cos(curAng) * cell * rodLenCells;
      const restTipY = rodHand.y + Math.sin(curAng) * cell * rodLenCells;
      const whipImpulse = Math.sin(rodWhip * Math.PI) * (isFly ? 0.18 : 0.13);
      const actualTip = drawTaperedRod(rodHand.x, rodHand.y, restTipX, restTipY, {
        loadFrac: 0,
        whipLagAng: -dirSign * whipImpulse,
        showReel: true,
        slender: isFly,
        claspHand: true,
        dryRun: !drawHero
      });
      if (drawWater) {
        const bobX = actualTip.tipX + (pondX - actualTip.tipX) * flyT;
        const bobY =
          actualTip.tipY + (pondY - actualTip.tipY) * flyT - Math.sin(flyT * Math.PI) * ts * (isFly ? 0.56 : 0.72);
        drawPxQuad(
          actualTip.tipX,
          actualTip.tipY,
          (actualTip.tipX + bobX) * 0.5,
          Math.min(actualTip.tipY, bobY) - cell * 4.5,
          bobX,
          bobY,
          rodPal.line,
          0.65
        );
        drawBobber(bobX, bobY, false, isFly);
        if (phaseP >= 0.82) {
          const sp = (phaseP - 0.82) / 0.18;
          drawPxRing(pondX, pondY + 3, 4 + sp * 13, 2 + sp * 6.5, isFly ? '#fef08a' : '#bae6fd', (1 - sp) * 0.88);
          if (!isFly) drawWaterSpray(pondX, pondY, 0.75, 0.2);
        }
      }
    }
  } else if (phase === 'wait' || phase === 'escaped') {
    const nibble = fv?.teaseNibble ?? 0;
    if (toolStyle === 'net') {
      const driftX = pondX + Math.sin(now / 420) * 1.5;
      const driftY = pondY + Math.cos(now / 360) * 1.2;
      if (drawWater) {
        drawPxQuad(
          rodHand.x,
          rodHand.y,
          (rodHand.x + driftX) * 0.5,
          (rodHand.y + driftY) * 0.5 + cell * 3.5,
          driftX,
          driftY,
          rodPal.line,
          0.85
        );
        drawCastNetPixel(driftX, driftY, cell * (12.5 - nibble * 1.2), cell * 6.8, phase === 'escaped' ? 0.5 : 0.78, false);
        if (nibble > 0.08 && phase !== 'escaped') {
          drawPxFishShadow(driftX + Math.sin(now / 80) * 4, driftY, 10, 4, fishProf.bodyColor, nibble * 0.72);
        }
      }
      if (drawHero) {
        drawPxHandClasp(rodHand.x, rodHand.y);
      }
    } else if (toolStyle === 'spear') {
      const spearInWaterPass = behindHero;
      if (spearInWaterPass ? drawWater : drawHero) {
        drawPixelPoleTool(
          rodHand.x,
          rodHand.y,
          pondX,
          pondY + nibble * 3,
          6,
          15,
          false,
          !spearInWaterPass,
          offHand
        );
      }
      if (spearInWaterPass && drawHero) {
        drawPxHandClasp(rodHand.x, rodHand.y);
      }
      if (drawWater && nibble > 0.08 && phase !== 'escaped') {
        drawPxFishShadow(pondX + Math.sin(now / 110) * 5, pondY + 3, 11, 4, fishProf.bodyColor, nibble * 0.68);
      }
    } else if (toolStyle === 'harpoon') {
      if (drawWater) {
        drawPxQuad(
          rodHand.x,
          rodHand.y,
          (rodHand.x + pondX) * 0.5,
          (rodHand.y + pondY) * 0.5 + cell * 3.5,
          pondX,
          pondY + nibble * 3,
          rodPal.line,
          0.95,
          true
        );
        const ring = (now / 950) % 1;
        drawPxRing(pondX, pondY + 3, 4 + ring * 13, 2 + ring * 6.5, '#bae6fd', (1 - ring) * 0.75);
        if (nibble > 0.08 && phase !== 'escaped') {
          drawPxFishShadow(pondX + Math.sin(now / 120) * 4, pondY + 4, 13, 5, fishProf.bodyColor, nibble * 0.65);
        }
      }
      if (drawHero) {
        drawPxHandClasp(rodHand.x, rodHand.y);
      }
    } else {
      const isFly = toolStyle === 'fly_rod';
      const isNorthSpot = pondY < rodHand.y - ts * 0.45 && Math.abs(pondX - rodHand.x) < ts * 0.9;
      const isSouthSpot = pondY > rodHand.y + ts * 0.45 && Math.abs(pondX - rodHand.x) < ts * 0.9;
      const bobY = pondY + Math.sin(now / (isFly ? 170 : 210)) * 1.2 + nibble * (isFly ? 2.8 : 4.2);
      const bobX = isFly ? pondX + Math.sin(now / 520) * 4 : pondX;
      const reachXCells = isNorthSpot ? 9.5 : isSouthSpot ? 15.5 : isFly ? 18.0 : 16.5;
      const reachYCells = isNorthSpot ? 17.0 : isSouthSpot ? 7.5 : isFly ? 12.0 : 10.5;
      const restTipX = rodHand.x + dirSign * cell * reachXCells;
      const restTipY = rodHand.y - cell * reachYCells + Math.sin(now / 360) * 0.7;
      const actualTip = drawTaperedRod(rodHand.x, rodHand.y, restTipX, restTipY, {
        pullTarget: { x: bobX, y: bobY },
        loadFrac: 0,
        tipTwitch: phase === 'escaped' ? 0 : nibble,
        showReel: true,
        slender: isFly,
        claspHand: true,
        dryRun: !drawHero
      });

      if (drawWater) {
        if (phase === 'escaped') {
          const snapT = 1 - phaseP;
          const snapX = actualTip.tipX + (bobX - actualTip.tipX) * snapT;
          const snapY = actualTip.tipY + (bobY - actualTip.tipY) * snapT - Math.sin(phaseP * Math.PI) * ts * 0.28;
          drawPxLine(actualTip.tipX, actualTip.tipY, snapX, snapY, rodPal.line, 0.65);
          drawBobber(snapX, snapY, false, isFly);
        } else {
          if (nibble > 0.08) {
            drawPxFishShadow(
              bobX + Math.sin(now / 95) * 4,
              bobY + 5,
              Math.max(8, fishProf.lengthPx * 0.75),
              4,
              fishProf.bodyColor,
              nibble * 0.58
            );
          }
          const slackSag = Math.max(1.5, cell * (4.4 - nibble * 2.8));
          drawPxQuad(
            actualTip.tipX,
            actualTip.tipY,
            (actualTip.tipX + bobX) * 0.5,
            (actualTip.tipY + bobY) * 0.5 + slackSag,
            bobX,
            bobY,
            rodPal.line,
            0.65
          );
          const bobRing = (now / (nibble > 0.1 ? 420 : 1050)) % 1;
          drawPxRing(
            bobX,
            bobY + 3,
            4 + bobRing * 11,
            2 + bobRing * 5.5,
            '#8ce8ff',
            (1 - bobRing) * (nibble > 0.1 ? 0.88 : 0.68)
          );
          drawBobber(bobX, bobY, false, isFly);
        }
      }
    }
  } else if (phase === 'bite' || phase === 'reeling') {
    const isBite = phase === 'bite';
    const tension = fv?.tension ?? 0.7;
    const reelSpeed = fv?.reelSpeed ?? 0.6;
    const crankRad = fv?.reelCrankRad ?? now / 120;
    const catchProg = fv?.catchProgress ?? 0.34;
    const fishLat = fv?.fishLateral ?? 0;
    const surging = fv?.fishSurging ?? false;
    const breachArc = fv?.breachArc ?? 0;
    const breachFlip = fv?.breachFlip ?? 1;

    const pullFrac = isBite ? 0 : Math.min(0.62, catchProg * 0.62);
    const shoreTargetX = pondX + (rodHand.x + dirSign * ts * 0.55 - pondX) * pullFrac;
    // When casting upward (behindHero), keep the thrashing fish cleanly in open water instead of pulling it over the hero's head!
    const rawShoreTargetY = pondY + (py + ts * 0.75 - pondY) * pullFrac * 0.52;
    const shoreTargetY = behindHero ? Math.min(rawShoreTargetY, pondY + ts * 0.22) : rawShoreTargetY;

    const freq = fishProf.thrashFreq;
    let motionOffX = fishLat * ts * 0.18 * fishProf.lateralSpan;
    let motionOffY = 0;
    if (fishProf.fightStyle === 'headshaker') {
      motionOffX += Math.sin(now / 36) * (surging ? 6.2 : 3.5);
      motionOffY += Math.cos(now / 52) * 1.8;
    } else if (fishProf.fightStyle === 'sweeper') {
      motionOffX += Math.sin(now / 170) * ts * 0.2;
      motionOffY += Math.cos(now / 170) * ts * 0.1;
    } else if (fishProf.fightStyle === 'spiral_dancer') {
      motionOffX += Math.cos(now / 95) * ts * 0.15;
      motionOffY += Math.sin(now / 95) * ts * 0.11;
    } else if (fishProf.fightStyle === 'lunger' || fishProf.fightStyle === 'volcanic_thrasher') {
      const lungeKick = surging ? Math.sin(now / 30) * 5.2 : Math.sin(now / 85) * 2.2;
      motionOffX += lungeKick;
      motionOffY += Math.cos(now / (surging ? 42 : 95)) * (surging ? 3.5 : 1.5);
    } else {
      motionOffX += Math.sin(now / (78 / freq)) * (surging ? 4.0 : 2.0);
      motionOffY += Math.cos(now / (95 / freq)) * (surging ? 2.4 : 1.3);
    }

    const thrashX = shoreTargetX + motionOffX;
    const thrashY = shoreTargetY + motionOffY;
    const breachLiftPx = breachArc * ts * 0.54 * fishProf.breachHeight;

    if (toolStyle === 'net') {
      const handPull = Math.sin(crankRad * 0.65) * cell * 1.5;
      const ropeTremor = surging ? Math.sin(now / 36) * 2.2 : Math.sin(now / 90) * 1.1;
      if (drawWater) {
        drawPxQuad(
          rodHand.x + handPull,
          rodHand.y,
          (rodHand.x + handPull + thrashX) * 0.5 + ropeTremor,
          (rodHand.y + thrashY) * 0.5 + cell * (surging ? 0.6 : 1.4),
          thrashX,
          thrashY,
          rodPal.line,
          surging ? 0.95 : 0.85,
          false
        );
        const netRadX = Math.max(8, cell * (11.5 - pullFrac * 4.2) + Math.sin(now / 65) * 1.2);
        drawCastNetPixel(thrashX, thrashY, netRadX, netRadX * 0.56, 0.92, false);
      }
      if (drawHero) {
        drawPxHandClasp(rodHand.x, rodHand.y);
      }
    } else if (toolStyle === 'spear') {
      const shake = Math.sin(now / (surging ? 32 : 60)) * (surging ? 2.2 : 1.1) * Math.min(1.2, fishProf.bendMult);
      const spearInWaterPass = behindHero;
      if (spearInWaterPass ? drawWater : drawHero) {
        drawPixelPoleTool(
          rodHand.x,
          rodHand.y,
          thrashX + shake,
          thrashY - breachLiftPx * 0.3,
          5.5,
          16.5,
          false,
          !spearInWaterPass,
          offHand
        );
      }
      if (spearInWaterPass && drawHero) {
        drawPxHandClasp(rodHand.x, rodHand.y);
      }
    } else if (toolStyle === 'harpoon') {
      const heave = Math.sin(crankRad * 0.6) * cell * 1.5;
      const ropeTremor = surging ? Math.sin(now / 26) * 2.5 : Math.sin(now / 65) * 1.0;
      if (drawWater) {
        drawPxQuad(
          rodHand.x + heave,
          rodHand.y,
          (rodHand.x + thrashX) * 0.5,
          (rodHand.y + thrashY) * 0.5 + ropeTremor,
          thrashX,
          thrashY - breachLiftPx * 0.5,
          surging ? '#fde047' : rodPal.line,
          1.0,
          true
        );
        drawPixelPoleTool(
          thrashX - dirSign * cell * 4,
          thrashY - cell * 4 - breachLiftPx * 0.45,
          thrashX + dirSign * cell * 3,
          thrashY + cell * 2 - breachLiftPx * 0.45,
          3,
          5,
          true,
          false
        );
      }
      if (drawHero) {
        drawPxHandClasp(rodHand.x, rodHand.y);
      }
    } else {
      const isFly = toolStyle === 'fly_rod';
      const isNorthSpot = pondY < rodHand.y - ts * 0.45 && Math.abs(pondX - rodHand.x) < ts * 0.9;
      const isSouthSpot = pondY > rodHand.y + ts * 0.45 && Math.abs(pondX - rodHand.x) < ts * 0.9;
      const reachXCells = isNorthSpot ? 13.5 : isSouthSpot ? 13.5 : isFly ? 13.5 : 12.5;
      const reachYCells = isNorthSpot ? 14.5 : isSouthSpot ? 13.0 : isFly ? 17.5 : 16.5;
      const restTipX = rodHand.x + dirSign * cell * reachXCells;
      const restTipY = rodHand.y - cell * reachYCells;
      const loadPulse =
        surging || isBite
          ? Math.sin(now / (32 / Math.max(0.8, freq * 0.85))) * 0.08
          : Math.sin(now / 95) * reelSpeed * 0.04;
      const loadFrac = Math.max(
        0.32,
        Math.min(0.95, (0.38 + tension * 0.42 + (isBite ? 0.14 : 0)) * Math.min(1.25, fishProf.bendMult) + loadPulse)
      );

      const actualTip = drawTaperedRod(rodHand.x, rodHand.y, restTipX, restTipY, {
        pullTarget: { x: thrashX, y: thrashY - breachLiftPx * 0.45 },
        loadFrac,
        crankRad,
        isReeling: !isBite,
        showReel: true,
        slender: isFly,
        claspHand: true,
        dryRun: !drawHero
      });
      if (drawWater) {
        drawPxLine(
          actualTip.tipX,
          actualTip.tipY,
          thrashX,
          thrashY - breachLiftPx,
          surging ? '#fde047' : rodPal.line,
          0.65
        );
        if (breachArc < 0.12) {
          drawBobber(thrashX, thrashY, true, isFly);
        }
      }
    }

    if (drawWater) {
      drawPxFishShadow(
        thrashX,
        thrashY + 3,
        Math.max(10, fishProf.lengthPx * 0.9) + (surging ? 3 : 0),
        Math.max(4, fishProf.widthPx * 0.95),
        fishProf.bodyColor,
        breachArc > 0.15 ? 0.25 : 0.72
      );
      const wakeRing = (now / Math.max(220, 500 - reelSpeed * 160)) % 1;
      drawPxRing(
        thrashX,
        thrashY + 3,
        5 + wakeRing * (13 * Math.min(1.25, fishProf.catchWeight)),
        2.5 + wakeRing * (6.5 * Math.min(1.25, fishProf.catchWeight)),
        surging ? '#fde047' : fishProf.splashColor,
        (1 - wakeRing) * 0.9
      );

      if (breachArc > 0.08) {
        const fishCanvas = getItemSpriteCanvas(fv?.fishTemplateId ?? 'raw_trout');
        const fSz = Math.round(ts * 0.42 * Math.max(0.85, Math.min(1.18, fishProf.catchWeight)));
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.translate(Math.round(thrashX), Math.round(thrashY - breachLiftPx));
        ctx.scale(breachFlip, 1);
        ctx.rotate(-0.4 + (1 - breachArc) * 0.68);
        ctx.drawImage(fishCanvas, Math.round(-fSz / 2), Math.round(-fSz / 2), fSz, fSz);
        ctx.restore();
        drawWaterSpray(thrashX, thrashY, 1.0, 0.88, fishProf.accentColor);
      } else {
        drawWaterSpray(
          thrashX,
          thrashY,
          isBite ? 0.95 : Math.max(0.45, Math.min(1.05, reelSpeed * 0.7 + (surging ? 0.3 : 0))),
          0.6
        );
      }

      if (
        fishProf.fightStyle === 'sweeper' ||
        fishProf.fightStyle === 'radiant_breacher' ||
        fishProf.fightStyle === 'volcanic_thrasher'
      ) {
        const sparkAng = now / 180;
        ctx.fillStyle = fishProf.accentColor;
        ctx.fillRect(
          Math.round(thrashX + Math.cos(sparkAng) * 10),
          Math.round(thrashY - 5 + Math.sin(sparkAng) * 4),
          pxW,
          pxW
        );
        ctx.fillRect(Math.round(thrashX - Math.cos(sparkAng * 1.3) * 8), Math.round(thrashY - 8), pxW, pxW);
      }

      if (isBite) {
        const popY = Math.round(thrashY - ts * 0.52 - Math.sin(phaseP * Math.PI) * 6);
        const popX = Math.round(thrashX);
        ctx.fillStyle = outlineCol;
        ctx.fillRect(popX - 3, popY - 10, 6, 9);
        ctx.fillRect(popX - 3, popY + 1, 6, 5);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(popX - 2, popY - 9, 4, 7);
        ctx.fillRect(popX - 2, popY + 2, 4, 3);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(popX - 1, popY - 8, 2, 5);
      }
    }
  } else if (phase === 'catch_leap') {
    const leapT = Math.min(1, phaseP / 0.65);
    const easeLeap = 1 - Math.pow(1 - leapT, 2);
    const startX = pondX + (rodHand.x - pondX) * 0.55;
    const startY = pondY;
    const arcHeight = ts * (0.76 + fishProf.breachHeight * 0.16);
    const fishX = startX + (offHand.x - startX) * easeLeap;
    const fishY = startY + (offHand.y - startY) * easeLeap - Math.sin(leapT * Math.PI) * arcHeight;

    if (drawWater && leapT < 0.92) {
      drawWaterSpray(startX, startY, 1 - leapT * 0.7, 0.35);
    }

    if (drawHero) {
      const stowTip = drawStowToolHold();
      if (leapT < 0.92 && (toolStyle === 'rod' || toolStyle === 'fly_rod')) {
        drawPxLine(stowTip.tipX, stowTip.tipY, fishX, fishY, rodPal.line, 0.65);
      }

      const fishCanvas = getItemSpriteCanvas(fv?.fishTemplateId ?? 'raw_perch');
      const weightClamp = Math.max(0.85, Math.min(1.16, fishProf.catchWeight));
      const fishSz = Math.round(ts * (0.42 * weightClamp + Math.sin(leapT * Math.PI) * 0.1));
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(Math.round(fishX), Math.round(fishY));
      ctx.rotate((1 - easeLeap) * dirSign * -0.55 + Math.sin(now / 90) * 0.08);
      ctx.drawImage(fishCanvas, Math.round(-fishSz / 2), Math.round(-fishSz / 2), fishSz, fishSz);
      ctx.restore();

      if (phaseP >= 0.62) {
        const gl = Math.sin(((phaseP - 0.62) / 0.38) * Math.PI);
        ctx.globalAlpha = Math.max(0, gl);
        ctx.fillStyle = '#fef08a';
        for (let s = 0; s < 4; s++) {
          const ang = (s * Math.PI) / 2 + now / 220;
          const sx = Math.round(offHand.x + Math.cos(ang) * ts * 0.24);
          const sy = Math.round(offHand.y + Math.sin(ang) * ts * 0.2);
          ctx.fillRect(sx - 2, sy, 4, 2);
          ctx.fillRect(sx, sy - 2, 2, 4);
        }
        ctx.globalAlpha = 1;
      }
    }
  } else if (phase === 'bag_stow') {
    if (drawHero) {
      drawStowToolHold();

      const dropT = Math.min(1, phaseP / 0.7);
      const bagOpen = dropT < 1 ? 1 - Math.max(0, (dropT - 0.75) * 4) : 0;
      const bagBounce = phaseP >= 0.7 ? -Math.sin(((phaseP - 0.7) / 0.3) * Math.PI) * 3.5 : 0;
      drawHipSatchel(bagOpen, bagBounce);

      if (dropT < 1) {
        const startPt = mapBodyPt(getFishingHandAnchor('fish_catch_hold').offHx, getFishingHandAnchor('fish_catch_hold').offHy);
        const easeDrop = dropT * dropT * (3 - 2 * dropT);
        const fx = startPt.x + (bagPt.x - startPt.x) * easeDrop;
        const fy = startPt.y + (bagPt.y - 2 - startPt.y) * easeDrop - Math.sin(dropT * Math.PI) * ts * 0.2;
        const fishCanvas = getItemSpriteCanvas(fv?.fishTemplateId ?? 'raw_perch');
        const weightClamp = Math.max(0.85, Math.min(1.16, fishProf.catchWeight));
        const fishSz = Math.max(8, Math.round(ts * 0.42 * weightClamp * (1 - easeDrop * 0.56)));
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(fishCanvas, Math.round(fx - fishSz / 2), Math.round(fy - fishSz / 2), fishSz, fishSz);
        ctx.restore();
      } else {
        const puff = (phaseP - 0.7) / 0.3;
        ctx.globalAlpha = Math.max(0, 1 - puff);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(Math.round(bagPt.x - 5 - puff * 5), Math.round(bagPt.y - 5 - puff * 4), pxW, pxW);
        ctx.fillRect(Math.round(bagPt.x + 4 + puff * 5), Math.round(bagPt.y - 4 - puff * 5), pxW, pxW);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(bagPt.x - 1), Math.round(bagPt.y - 7 - puff * 6), pxW, pxW);
        ctx.globalAlpha = 1;
      }
    }
  }

  ctx.restore();
}
