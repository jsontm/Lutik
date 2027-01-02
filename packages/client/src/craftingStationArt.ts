export type ForgeStationTheme =
  | 'starfall_quarry'
  | 'ironpeak_forge'
  | 'ironpeak_smelter'
  | 'valenhold_foundry'
  | 'guild_foundry';

export type KitchenStationTheme =
  | 'starfall_hearth'
  | 'valenhold_plaza'
  | 'valenhold_tavern'
  | 'mirrorlake_smokehouse'
  | 'whisperwood_camp'
  | 'starlight_pavilion'
  | 'guild_kitchen'
  | 'wild_frostpeak'
  | 'wild_caldera'
  | 'wild_raider'
  | 'wild_harbor'
  | 'wild_wayfarer';

export type CauldronStationTheme =
  | 'starfall_cauldron'
  | 'valenhold_cauldron'
  | 'dunes_cauldron'
  | 'guild_cauldron';

export type RuneAltarStationTheme =
  | 'starfall_altar'
  | 'valenhold_altar'
  | 'dunes_altar'
  | 'frostpeak_altar'
  | 'guild_altar';

const INK = '#1a1410';

export function resolveForgeStationTheme(
  zoneId: string,
  nodeId: string,
  isIndoor: boolean,
  isSmelter: boolean
): ForgeStationTheme {
  if (zoneId.startsWith('guild_hall') || nodeId.endsWith('_anvil')) return 'guild_foundry';
  if (isIndoor || zoneId === 'valenhold_forge' || nodeId === 'anvil_valenhold_forge') return 'valenhold_foundry';
  if (isSmelter || nodeId === 'smelter_ironpeak') return 'ironpeak_smelter';
  if (zoneId === 'tutorial_grove' || nodeId === 'anvil_tutorial_grove') return 'starfall_quarry';
  return 'ironpeak_forge';
}

export function resolveKitchenStationTheme(
  zoneId: string,
  nodeId: string,
  stationTier: number,
  isIndoor: boolean
): KitchenStationTheme {
  if (zoneId.startsWith('guild_hall') || nodeId.endsWith('_hearth')) return 'guild_kitchen';
  if (isIndoor || zoneId === 'valenhold_hall' || nodeId === 'kitchen_valenhold_tavern') return 'valenhold_tavern';
  if (stationTier >= 2) {
    if (zoneId === 'tutorial_grove' || nodeId === 'campfire_tutorial_grove') return 'starfall_hearth';
    if (zoneId === 'valenhold' || zoneId === 'frontier_outpost' || nodeId === 'campfire_valenhold' || nodeId === 'campfire_frontier_plaza') {
      return 'valenhold_plaza';
    }
    if (zoneId === 'mirrorlake' || nodeId === 'campfire_mirrorlake') return 'mirrorlake_smokehouse';
    if (zoneId === 'whisperwood' || nodeId === 'campfire_whisperwood') return 'whisperwood_camp';
    if (zoneId === 'starlight_cove' || nodeId === 'campfire_starlight_cove') return 'starlight_pavilion';
    return 'starfall_hearth';
  }
  if (zoneId === 'frostpeak_summit' || nodeId === 'campfire_frostpeak') return 'wild_frostpeak';
  if (zoneId === 'obsidian_caldera' || nodeId === 'campfire_caldera') return 'wild_caldera';
  if (
    zoneId === 'goblin_outpost' ||
    zoneId === 'lair_goblin_hut' ||
    nodeId === 'campfire_goblin_outpost' ||
    nodeId === 'campfire_goblin_hut'
  ) {
    return 'wild_raider';
  }
  if (zoneId === 'tutorial_harbor' || nodeId === 'campfire_tutorial_harbor') return 'wild_harbor';
  return 'wild_wayfarer';
}

export function resolveCauldronStationTheme(zoneId: string, nodeId: string): CauldronStationTheme {
  if (zoneId.startsWith('guild_hall') || nodeId.endsWith('_cauldron')) return 'guild_cauldron';
  if (zoneId === 'sunscorched_dunes' || nodeId === 'cauldron_dunes') return 'dunes_cauldron';
  if (zoneId === 'valenhold' || zoneId === 'valenhold_sanctuary' || nodeId === 'cauldron_valenhold') {
    return 'valenhold_cauldron';
  }
  return 'starfall_cauldron';
}

export function resolveRuneAltarStationTheme(zoneId: string, nodeId: string): RuneAltarStationTheme {
  if (zoneId.startsWith('guild_hall') || nodeId.endsWith('_altar')) return 'guild_altar';
  if (zoneId === 'sunscorched_dunes' || nodeId === 'altar_dunes') return 'dunes_altar';
  if (zoneId === 'frostpeak_summit' || nodeId === 'altar_frostpeak') return 'frostpeak_altar';
  if (zoneId === 'valenhold' || zoneId === 'valenhold_wizard_tower' || nodeId === 'altar_valenhold') {
    return 'valenhold_altar';
  }
  return 'starfall_altar';
}

export interface StationPointOffset {
  /** Horizontal offset in tiles relative to station center cx = (node.x + 0.5) * ts */
  x: number;
  /** Height in tiles ABOVE station groundY (positive = upward from base) */
  yAbove: number;
  /** Optional vertical ground offset in tiles (positive = south of node groundY, e.g., indoor front quench barrel) */
  groundDy?: number;
}

export interface ForgeStationAnchors {
  furnace: StationPointOffset;
  mold: StationPointOffset;
  anvil: StationPointOffset;
  armorBench: StationPointOffset;
  grindstone: StationPointOffset;
  quench: StationPointOffset;
  hasSeparateMoldBench: boolean;
  hasCompactArmorStake: boolean;
}

/**
 * Exact 1:1 shared-scale prop anchor coordinates for ALL 5 Forge & Smelter themes.
 * Both station rendering AND hero/tool VFX read from this single source of truth so
 * crucible pours land inside mold cavities, hammers strike dead-center on the anvil steel face,
 * quenches plunge into the water barrel, and grindstones spark off the wheel rim!
 */
export function getForgeStationAnchors(theme: ForgeStationTheme): ForgeStationAnchors {
  if (theme === 'valenhold_foundry' || theme === 'guild_foundry') {
    // Indoor Grand Master Foundry:
    // West Blast Smelter (-1.68t -> firebox -1.77t, mold table -1.09t)
    // Center Furnace & Horned Anvil (anvil steel face +0.31t, 23px above ground)
    // East Armorer's Mandrel Bench (+1.18t, 22px above ground)
    // Far-East Grindstone (+2.26t, wheel rim 24px above ground)
    // Front-East Oak Quench Barrel (+2.42t, groundDy +0.72t, water rim 21px above barrel base)
    return {
      furnace: { x: -1.77, yAbove: 11 / 32 },
      mold: { x: -1.09, yAbove: 17 / 32 },
      anvil: { x: 10 / 32, yAbove: 23 / 32 },
      armorBench: { x: 1.16, yAbove: 22 / 32 },
      grindstone: { x: 2.26, yAbove: 24 / 32 },
      quench: { x: 2.42, yAbove: 21 / 32, groundDy: 0.72 },
      hasSeparateMoldBench: false,
      hasCompactArmorStake: false
    };
  }
  if (theme === 'ironpeak_smelter') {
    // Outdoor Blast Smelter (64x48 smelter_0 centered at cx + East Quench Barrel at +1.44t)
    return {
      furnace: { x: -3 / 32, yAbove: 12 / 32 },
      mold: { x: 19 / 32, yAbove: 17 / 32 },
      anvil: { x: 19 / 32, yAbove: 17 / 32 },
      armorBench: { x: 19 / 32, yAbove: 17 / 32 },
      grindstone: { x: 1.44, yAbove: 21 / 32 },
      quench: { x: 1.44, yAbove: 21 / 32 },
      hasSeparateMoldBench: false,
      hasCompactArmorStake: false
    };
  }
  // Outdoor Quarry Forge & Anvil (starfall_quarry & ironpeak_forge):
  // West Quench Barrel (-1.56t) | Cast-Iron Ingot Mold Bench (-0.96t) | Center Furnace (-0.31t) & Horned Anvil (+0.31t)
  // | Compact Armor Riveting Stake (+0.96t) | East Sandstone Grindstone (+1.56t)
  return {
    furnace: { x: -10 / 32, yAbove: 11 / 32 },
    mold: { x: -0.96, yAbove: 17 / 32 },
    anvil: { x: 10 / 32, yAbove: 23 / 32 },
    armorBench: { x: 0.96, yAbove: 20 / 32 },
    grindstone: { x: 1.56, yAbove: 20 / 32 },
    quench: { x: -1.56, yAbove: 21 / 32 },
    hasSeparateMoldBench: true,
    hasCompactArmorStake: true
  };
}

export interface CauldronStationAnchors {
  mortar: StationPointOffset;
  cauldronRim: StationPointOffset;
  vialRack: StationPointOffset;
}

export function getCauldronStationAnchors(): CauldronStationAnchors {
  return {
    mortar: { x: -0.88, yAbove: 14 / 32 },
    cauldronRim: { x: 0, yAbove: 22 / 32 },
    vialRack: { x: 0.88, yAbove: 16 / 32 }
  };
}

export interface RuneAltarStationAnchors {
  dais: StationPointOffset;
  crystal: StationPointOffset;
  westPillar: StationPointOffset;
  eastPillar: StationPointOffset;
}

export function getRuneAltarStationAnchors(): RuneAltarStationAnchors {
  return {
    dais: { x: 0, yAbove: 16 / 32 },
    crystal: { x: 0, yAbove: 28 / 32 },
    westPillar: { x: -0.44, yAbove: 18 / 32 },
    eastPillar: { x: 0.44, yAbove: 18 / 32 }
  };
}

export function getForgeLabelLiftPx(theme: ForgeStationTheme, ts: number): number {
  switch (theme) {
    case 'starfall_quarry':
      return Math.round(ts * 0.56);
    case 'ironpeak_forge':
      return Math.round(ts * 0.62);
    case 'ironpeak_smelter':
      return Math.round(ts * 0.42);
    case 'valenhold_foundry':
      return Math.round(ts * 0.54);
    case 'guild_foundry':
      return Math.round(ts * 0.58);
  }
}

export function getKitchenLabelLiftPx(theme: KitchenStationTheme, ts: number): number {
  switch (theme) {
    case 'starfall_hearth':
      return Math.round(ts * 0.52);
    case 'valenhold_plaza':
      return Math.round(ts * 0.54);
    case 'valenhold_tavern':
      return Math.round(ts * 0.46);
    case 'mirrorlake_smokehouse':
      return Math.round(ts * 0.52);
    case 'whisperwood_camp':
      return Math.round(ts * 0.50);
    case 'starlight_pavilion':
      return Math.round(ts * 0.56);
    case 'guild_kitchen':
      return Math.round(ts * 0.52);
    default:
      return Math.round(ts * 0.12);
  }
}

function drawSteppedSlab(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  hi: string,
  shade: string
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.max(4, Math.round(w));
  const rh = Math.max(3, Math.round(h));
  ctx.fillStyle = shade;
  ctx.fillRect(rx, ry + 1, rw, rh);
  ctx.fillStyle = fill;
  ctx.fillRect(rx + 1, ry, rw - 2, rh - 1);
  ctx.fillRect(rx, ry + 1, rw, rh - 2);
  ctx.fillStyle = hi;
  ctx.fillRect(rx + 1, ry, Math.max(2, rw - 3), 1);
}

function drawEmberGrate(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy: number,
  gw: number,
  gh: number,
  pulse: number,
  emberRgb = '249, 115, 22'
): void {
  const x = Math.round(gx);
  const y = Math.round(gy);
  const w = Math.max(8, Math.round(gw));
  const h = Math.max(4, Math.round(gh));
  ctx.fillStyle = INK;
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = `rgba(${emberRgb}, ${(0.56 * pulse).toFixed(2)})`;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = `rgba(254, 240, 138, ${(0.32 * pulse).toFixed(2)})`;
  ctx.fillRect(x + 2, y + 1, Math.max(2, w - 4), Math.max(1, h - 2));
  ctx.fillStyle = '#27272a';
  for (let bar = 2; bar < w - 1; bar += 4) {
    ctx.fillRect(x + bar, y, 2, h);
  }
}

/**
 * Ground-layer biome-integrated pad for ALL Forge & Smelter stations.
 * Completely retires the jarring pasted-on rectangular brick box in favor of
 * organic quarry flagstones, scorched foundry sand, molten casting troughs,
 * and flush inset cast-iron/granite indoor work floors.
 */
export function drawForgeGround(
  ctx: CanvasRenderingContext2D,
  theme: ForgeStationTheme,
  cx: number,
  nodeX: number,
  nodeY: number,
  ts: number,
  now: number,
  activeSmithing: boolean
): void {
  ctx.save();
  const pulse = (activeSmithing ? 0.85 : 0.62) + 0.28 * Math.sin(now / (activeSmithing ? 140 : 260) + nodeX);
  const cy = Math.round((nodeY + 0.78) * ts);

  if (theme === 'starfall_quarry') {
    // Organic soot-dusted cliff quarry floor blending straight into the surrounding gray rock!
    ctx.fillStyle = 'rgba(28, 25, 23, 0.24)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + ts * 0.04, ts * 2.15, ts * 0.88, 0, 0, Math.PI * 2);
    ctx.fill();

    // Inner charred bloomery hearth ash & cinder scatter
    ctx.fillStyle = 'rgba(20, 17, 15, 0.34)';
    ctx.beginPath();
    ctx.ellipse(cx - ts * 0.12, cy + ts * 0.06, ts * 1.45, ts * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hand-hewn irregular coastal slate flagstones seated organically around the quench, forge & grindstone
    const slabs: Array<[number, number, number, number, number]> = [
      [-1.78, -0.36, 0.84, 0.44, 0],
      [-0.86, -0.44, 0.96, 0.48, 1],
      [0.18, -0.42, 0.92, 0.46, 2],
      [1.16, -0.34, 0.82, 0.44, 0],
      [-1.58, 0.14, 0.78, 0.40, 2],
      [-0.72, 0.16, 0.88, 0.42, 0],
      [0.24, 0.14, 0.94, 0.42, 1],
      [1.24, 0.16, 0.74, 0.38, 2],
      [-0.45, 0.56, 0.96, 0.32, 1],
      [0.58, 0.54, 0.82, 0.30, 0]
    ];
    const fills = ['#6b6863', '#5f5c57', '#736f68'];
    const his = ['#8c8880', '#7c7870', '#969188'];
    const shades = ['#3a3734', '#33302d', '#423e3a'];
    for (const [ox, oy, sw, sh, pal] of slabs) {
      drawSteppedSlab(ctx, cx + ox * ts, cy + oy * ts, sw * ts, sh * ts, fills[pal], his[pal], shades[pal]);
    }

    // Recessed forge ash-grate right beneath the hearth opening
    drawEmberGrate(ctx, cx - ts * 0.54, (nodeY + 0.95) * ts, ts * 0.52, ts * 0.15, pulse);

    // Scattered raw copper nuggets, fallen charcoal & orange sparks on the cliff slate
    const nuggets: Array<[number, number, boolean]> = [
      [-1.92, 0.48, true],
      [-1.68, 0.58, false],
      [0.92, 0.58, true],
      [1.76, 0.42, true],
      [-0.96, 0.62, false],
      [0.08, 0.66, false]
    ];
    for (const [nx, ny, isCopper] of nuggets) {
      const px = Math.round(cx + nx * ts);
      const py = Math.round(cy + ny * ts);
      ctx.fillStyle = INK;
      ctx.fillRect(px - 1, py - 1, 5, 4);
      ctx.fillStyle = isCopper ? '#d97706' : '#3f3f46';
      ctx.fillRect(px, py, 3, 2);
      if (isCopper) {
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(px, py, 2, 1);
      }
    }
  } else if (theme === 'ironpeak_forge') {
    // Highland dark basalt quarry floor with carved stone slabs & twin magma-heat grates
    ctx.fillStyle = 'rgba(18, 17, 20, 0.32)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + ts * 0.04, ts * 2.25, ts * 0.92, 0, 0, Math.PI * 2);
    ctx.fill();

    const slabs: Array<[number, number, number, number, number]> = [
      [-1.88, -0.38, 0.92, 0.46, 0],
      [-0.88, -0.44, 0.98, 0.48, 1],
      [0.18, -0.44, 0.98, 0.48, 2],
      [1.22, -0.36, 0.86, 0.44, 0],
      [-1.62, 0.16, 0.84, 0.42, 1],
      [-0.72, 0.18, 0.94, 0.42, 2],
      [0.28, 0.18, 0.92, 0.42, 0],
      [1.26, 0.18, 0.78, 0.40, 1],
      [-0.58, 0.58, 1.16, 0.32, 2]
    ];
    const fills = ['#4b4d54', '#3f424a', '#555861'];
    const his = ['#717580', '#60646e', '#7e838f'];
    const shades = ['#23252a', '#1d1f24', '#2a2c33'];
    for (const [ox, oy, sw, sh, pal] of slabs) {
      drawSteppedSlab(ctx, cx + ox * ts, cy + oy * ts, sw * ts, sh * ts, fills[pal], his[pal], shades[pal]);
    }
    drawEmberGrate(ctx, cx - ts * 0.62, (nodeY + 0.95) * ts, ts * 0.56, ts * 0.15, pulse);
    drawEmberGrate(ctx, cx + ts * 0.24, (nodeY + 0.95) * ts, ts * 0.44, ts * 0.14, pulse * 0.85);
  } else if (theme === 'ironpeak_smelter') {
    // Scorched highland basalt foundry pit + GLOWING MOLTEN POUR RUNNELS flowing into sand-cast ingot molds!
    ctx.fillStyle = 'rgba(20, 14, 12, 0.38)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + ts * 0.08, ts * 2.18, ts * 0.92, 0, 0, Math.PI * 2);
    ctx.fill();

    // Casting foundry sand bed right in front of the blast kiln
    ctx.fillStyle = '#3a302b';
    ctx.beginPath();
    ctx.ellipse(cx + ts * 0.06, cy + ts * 0.28, ts * 1.48, ts * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();

    // Basalt curb slabs framing the west bellows & east quench
    drawSteppedSlab(ctx, cx - ts * 1.82, cy - ts * 0.26, ts * 0.88, ts * 0.52, '#454346', '#676469', '#222024');
    drawSteppedSlab(ctx, cx + ts * 0.98, cy - ts * 0.24, ts * 0.92, ts * 0.52, '#454346', '#676469', '#222024');

    // Molten orange metal channel cut into foundry sand feeding 3 glowing ingot casting molds!
    const chanY = Math.round((nodeY + 0.96) * ts);
    const chanX = Math.round(cx - ts * 0.52);
    const chanW = Math.round(ts * 1.06);
    ctx.fillStyle = INK;
    ctx.fillRect(chanX - 1, chanY - 1, chanW + 2, 7);
    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(chanX, chanY, chanW, 5);
    ctx.fillStyle = `rgba(251, 146, 60, ${(0.72 * pulse).toFixed(2)})`;
    ctx.fillRect(chanX + 2, chanY + 1, chanW - 4, 3);
    ctx.fillStyle = `rgba(254, 240, 138, ${(0.62 * pulse).toFixed(2)})`;
    const flowOff = Math.round(((now / 180) % 1) * (chanW - 10));
    ctx.fillRect(chanX + 2 + flowOff, chanY + 1, 6, 2);

    // Three glowing sand-cast ingot molds aligned beneath the pour channel
    for (let m = 0; m < 3; m++) {
      const mx = Math.round(cx - ts * 0.44 + m * ts * 0.36);
      const my = chanY + 7;
      ctx.fillStyle = INK;
      ctx.fillRect(mx - 1, my - 1, Math.round(ts * 0.26) + 2, 6);
      ctx.fillStyle = '#44403c';
      ctx.fillRect(mx, my, Math.round(ts * 0.26), 4);
      const moldGlow = Math.max(0.35, pulse - m * 0.12);
      ctx.fillStyle = `rgba(249, 115, 22, ${moldGlow.toFixed(2)})`;
      ctx.fillRect(mx + 2, my + 1, Math.round(ts * 0.26) - 4, 2);
    }
  } else if (theme === 'valenhold_foundry') {
    // Indoor Orin's Master Foundry: Flush dark slate & hammered cast-iron work floor with brass inlay strips (NO clunky red brick!)
    const padW = Math.round(ts * 6.0);
    const padH = Math.round(ts * 1.72);
    const padX = Math.round(cx - padW / 2);
    const padY = Math.round((nodeY - 0.04) * ts);

    // Flush recessed dark mortar seam (blends directly into the hall's stone floor)
    ctx.fillStyle = 'rgba(18, 20, 24, 0.46)';
    ctx.fillRect(padX, padY, padW, padH);

    // Large honed charcoal-slate flagstones (subtle tone variance, crisp flush joints)
    const tileW = Math.max(10, Math.round(ts * 0.56));
    const tileH = Math.max(8, Math.round(ts * 0.42));
    const rows = Math.ceil((padH - 4) / tileH);
    const cols = Math.ceil((padW - 4) / tileW);
    const slatePal = ['#353a42', '#3d434d', '#31363e', '#434a54'];
    for (let r = 0; r < rows; r++) {
      const sy = padY + 2 + r * tileH;
      const sh = Math.min(tileH - 1, padY + padH - 2 - sy);
      if (sh <= 0) continue;
      for (let c = 0; c < cols; c++) {
        const sx = padX + 2 + c * tileW;
        const sw = Math.min(tileW - 1, padX + padW - 2 - sx);
        if (sw <= 1) continue;
        ctx.fillStyle = slatePal[(r * 3 + c * 5) % slatePal.length];
        ctx.fillRect(sx, sy, sw, sh);
        ctx.fillStyle = 'rgba(203, 213, 225, 0.08)';
        ctx.fillRect(sx, sy, sw, 1);
      }
    }

    // Flush inlaid warm brass trim strips framing the master forge bay
    ctx.fillStyle = 'rgba(180, 134, 58, 0.72)';
    ctx.fillRect(padX + 2, padY + 1, padW - 4, 2);
    ctx.fillRect(padX + 2, padY + padH - 3, padW - 4, 2);
    ctx.fillStyle = 'rgba(253, 224, 71, 0.35)';
    ctx.fillRect(padX + 4, padY + 1, padW - 8, 1);

    // Twin recessed foundry heat grates under West Blast Smelter & Center Anvil
    drawEmberGrate(ctx, cx - ts * 1.98, (nodeY + 0.96) * ts, ts * 0.62, ts * 0.16, pulse);
    drawEmberGrate(ctx, cx - ts * 0.3, (nodeY + 0.96) * ts, ts * 0.6, ts * 0.16, pulse * 0.9);
  } else {
    // Guild Master Foundry: Flush octagonal carved granite & gilded bronze medallion
    const padW = Math.round(ts * 5.9);
    const padH = Math.round(ts * 1.72);
    const padX = Math.round(cx - padW / 2);
    const padY = Math.round((nodeY - 0.04) * ts);
    const cut = Math.round(ts * 0.32);

    ctx.fillStyle = 'rgba(18, 20, 26, 0.5)';
    ctx.beginPath();
    ctx.moveTo(padX + cut, padY);
    ctx.lineTo(padX + padW - cut, padY);
    ctx.lineTo(padX + padW, padY + cut);
    ctx.lineTo(padX + padW, padY + padH - cut);
    ctx.lineTo(padX + padW - cut, padY + padH);
    ctx.lineTo(padX + cut, padY + padH);
    ctx.lineTo(padX, padY + padH - cut);
    ctx.lineTo(padX, padY + cut);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#383e4a';
    ctx.beginPath();
    ctx.moveTo(padX + cut + 2, padY + 2);
    ctx.lineTo(padX + padW - cut - 2, padY + 2);
    ctx.lineTo(padX + padW - 2, padY + cut + 2);
    ctx.lineTo(padX + padW - 2, padY + padH - cut - 2);
    ctx.lineTo(padX + padW - cut - 2, padY + padH - 2);
    ctx.lineTo(padX + cut + 2, padY + padH - 2);
    ctx.lineTo(padX + 2, padY + padH - cut - 2);
    ctx.lineTo(padX + 2, padY + cut + 2);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(217, 173, 66, 0.72)';
    ctx.lineWidth = 2;
    ctx.stroke();

    drawEmberGrate(ctx, cx - ts * 1.95, (nodeY + 0.96) * ts, ts * 0.6, ts * 0.16, pulse);
    drawEmberGrate(ctx, cx - ts * 0.28, (nodeY + 0.96) * ts, ts * 0.56, ts * 0.16, pulse * 0.92);
  }

  ctx.restore();
}

/**
 * Unique rear/overhead smithy workshop architecture per forge theme.
 * Rendered cleanly behind the furnace/anvil (`sortY = (node.y + 0.30) * ts`) so
 * every forge looks like an imaginative, bespoke landmark without obscuring the hero.
 */
export function drawForgeArchitecture(
  ctx: CanvasRenderingContext2D,
  theme: ForgeStationTheme,
  cx: number,
  groundY: number,
  topY: number,
  ts: number,
  now: number,
  activeSmithing: boolean
): void {
  ctx.save();

  if (theme === 'starfall_quarry') {
    // Coastal Cliff Quarry Driftwood Lean-To Forge Canopy + Hanging Tongs & Swaying Quarry Lantern!
    const postW = Math.max(5, Math.round(ts * 0.18));
    const leftPostX = Math.round(cx - ts * 1.96);
    const rightPostX = Math.round(cx + ts * 1.82);
    const roofY = Math.round(topY - ts * 0.44);
    const postBaseY = Math.round(groundY - ts * 0.24);
    const postH = Math.max(12, postBaseY - roofY + 4);

    // Rear timber upright posts planted into stone quarry sockets
    for (const px of [leftPostX, rightPostX]) {
      ctx.fillStyle = 'rgba(18, 14, 10, 0.34)';
      ctx.fillRect(px - 2, postBaseY - 2, postW + 4, 6);
      ctx.fillStyle = INK;
      ctx.fillRect(px - 1, roofY + 2, postW + 2, postH);
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(px, roofY + 3, postW, postH - 2);
      ctx.fillStyle = '#855834';
      ctx.fillRect(px, roofY + 3, Math.max(2, Math.floor(postW * 0.42)), postH - 2);
      // Stone collar footing
      ctx.fillStyle = '#57534e';
      ctx.fillRect(px - 2, postBaseY - 4, postW + 4, 5);
      ctx.fillStyle = '#8c867e';
      ctx.fillRect(px - 1, postBaseY - 4, postW + 2, 2);
    }

    // Diagonal timber knee braces under the canopy eaves
    ctx.fillStyle = '#472c18';
    ctx.fillRect(leftPostX + postW, roofY + Math.round(ts * 0.22), Math.round(ts * 0.24), 4);
    ctx.fillRect(rightPostX - Math.round(ts * 0.24), roofY + Math.round(ts * 0.22), Math.round(ts * 0.24), 4);

    // Slanted coastal cedar-plank & weathered copper-riveted lean-to shelter roof
    const roofX = leftPostX - Math.round(ts * 0.22);
    const roofW = rightPostX - leftPostX + postW + Math.round(ts * 0.44);
    const roofH = Math.max(10, Math.round(ts * 0.36));
    ctx.fillStyle = INK;
    ctx.fillRect(roofX - 1, roofY - 1, roofW + 2, roofH + 2);
    ctx.fillStyle = '#4a311e';
    ctx.fillRect(roofX, roofY, roofW, roofH);
    // Cedar roof shingles / planks
    const plankStep = Math.max(6, Math.round(ts * 0.26));
    for (let sx = roofX + 2; sx < roofX + roofW - 3; sx += plankStep) {
      const pw = Math.min(plankStep - 1, roofX + roofW - 1 - sx);
      ctx.fillStyle = (Math.floor(sx / plankStep) % 2 === 0) ? '#734b2d' : '#633f24';
      ctx.fillRect(sx, roofY + 1, pw, roofH - 4);
      ctx.fillStyle = '#9c6b43';
      ctx.fillRect(sx, roofY + 1, pw, 2);
    }
    // Weathered copper ridge cap & rivets along front eave beam
    ctx.fillStyle = '#b45309';
    ctx.fillRect(roofX, roofY, roofW, 3);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(roofX + 2, roofY, roofW - 4, 1);
    ctx.fillStyle = '#332012';
    ctx.fillRect(roofX, roofY + roofH - 3, roofW, 3);

    // Hanging bronze smithing tongs & spare hammer suspended on the right under-beam
    const rackX = Math.round(cx + ts * 0.72);
    const rackY = roofY + roofH;
    ctx.fillStyle = INK;
    ctx.fillRect(rackX, rackY, 3, Math.round(ts * 0.28));
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(rackX + 1, rackY + 1, 1, Math.round(ts * 0.24));
    ctx.fillStyle = '#d97706';
    ctx.fillRect(rackX + 8, rackY, 2, Math.round(ts * 0.24));
    ctx.fillStyle = '#64748b';
    ctx.fillRect(rackX + 6, rackY + Math.round(ts * 0.2), 6, 3);

    // Gently swaying warm amber quarry lantern hung beneath the left eave
    const sway = Math.round(Math.sin(now / 620) * 1.5);
    const lanX = leftPostX + postW + Math.round(ts * 0.16) + sway;
    const lanY = roofY + roofH + 2;
    ctx.fillStyle = INK;
    ctx.fillRect(lanX + 2, roofY + roofH - 1, 1, 4);
    ctx.fillRect(lanX - 1, lanY + 2, 7, 8);
    ctx.fillStyle = activeSmithing ? '#fef08a' : '#fbbf24';
    ctx.fillRect(lanX, lanY + 3, 5, 6);
    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(lanX + 1, lanY + 4, 3, 3);
  } else if (theme === 'ironpeak_forge') {
    // Highland Iron A-Frame Overhead Crucible Hoist Crane!
    const postW = Math.max(5, Math.round(ts * 0.18));
    const leftX = Math.round(cx - ts * 1.98);
    const rightX = Math.round(cx + ts * 1.84);
    const beamY = Math.round(topY - ts * 0.48);
    const baseY = Math.round(groundY - ts * 0.24);
    const h = Math.max(14, baseY - beamY);

    for (const px of [leftX, rightX]) {
      ctx.fillStyle = INK;
      ctx.fillRect(px - 1, beamY, postW + 2, h);
      ctx.fillStyle = '#334155';
      ctx.fillRect(px, beamY + 1, postW, h - 2);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(px, beamY + 1, 2, h - 2);
      // Rivets
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(px + 2, beamY + 6, 1, 1);
      ctx.fillRect(px + 2, baseY - 8, 1, 1);
    }

    // Heavy riveted overhead gantry I-beam
    const beamX = leftX - 4;
    const beamW = rightX - leftX + postW + 8;
    const beamH = Math.max(7, Math.round(ts * 0.24));
    ctx.fillStyle = INK;
    ctx.fillRect(beamX - 1, beamY - 1, beamW + 2, beamH + 2);
    ctx.fillStyle = '#334155';
    ctx.fillRect(beamX, beamY, beamW, beamH);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(beamX, beamY, beamW, 2);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(beamX, beamY + beamH - 2, beamW, 2);

    // Pulley wheel & gently bobbing glowing molten iron crucible suspended from chain!
    const bob = Math.round(Math.sin(now / (activeSmithing ? 320 : 780)) * 2);
    const crucX = Math.round(cx + ts * 0.56);
    const chainTop = beamY + beamH;
    const chainLen = Math.round(ts * 0.24) + bob;
    ctx.fillStyle = '#475569';
    ctx.fillRect(crucX - 2, beamY + 1, 5, beamH - 2);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(crucX, chainTop, 2, chainLen);
    const potY = chainTop + chainLen;
    ctx.fillStyle = INK;
    ctx.fillRect(crucX - 6, potY - 1, 14, 10);
    ctx.fillStyle = '#3f3f46';
    ctx.fillRect(crucX - 5, potY, 12, 8);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(crucX - 4, potY, 10, 3);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(crucX - 2, potY, 6, 2);
  } else if (theme === 'ironpeak_smelter') {
    // Industrial Iron Exhaust Hood & Riveted Flue Braces rising behind the Blast Smelter
    const hoodW = Math.round(ts * 1.48);
    const hoodX = Math.round(cx - hoodW / 2);
    const hoodY = Math.round(topY - ts * 0.34);
    const hoodH = Math.max(8, Math.round(ts * 0.32));
    // Side iron tie-rods anchoring the hood down to the stone plinths
    ctx.fillStyle = '#334155';
    ctx.fillRect(hoodX + 2, hoodY + hoodH, 3, Math.round(ts * 0.92));
    ctx.fillRect(hoodX + hoodW - 5, hoodY + hoodH, 3, Math.round(ts * 0.92));
    // Tapered exhaust hood
    ctx.fillStyle = INK;
    ctx.fillRect(hoodX - 1, hoodY - 1, hoodW + 2, hoodH + 2);
    ctx.fillStyle = '#3f3f46';
    ctx.fillRect(hoodX, hoodY, hoodW, hoodH);
    ctx.fillStyle = '#71717a';
    ctx.fillRect(hoodX + 1, hoodY + 1, hoodW - 2, 2);
    // Warm ember glow reflected on underside of the iron hood
    ctx.fillStyle = activeSmithing ? 'rgba(251, 146, 60, 0.52)' : 'rgba(249, 115, 22, 0.28)';
    ctx.fillRect(hoodX + 3, hoodY + hoodH - 3, hoodW - 6, 2);
  } else if (theme === 'valenhold_foundry' || theme === 'guild_foundry') {
    // Royal / Guild Master Wrought-Iron Overhead Armory Beam spanning behind Orin's / Guild Foundry!
    const isGuild = theme === 'guild_foundry';
    const leftX = Math.round(cx - ts * 2.58);
    const rightX = Math.round(cx + ts * 2.42);
    const postW = Math.max(5, Math.round(ts * 0.16));
    const beamY = Math.round(topY - ts * 0.42);
    const baseY = Math.round(groundY - ts * 0.22);
    const postH = Math.max(12, baseY - beamY);

    for (const px of [leftX, rightX]) {
      ctx.fillStyle = INK;
      ctx.fillRect(px - 1, beamY, postW + 2, postH);
      ctx.fillStyle = isGuild ? '#4338ca' : '#334155';
      ctx.fillRect(px, beamY + 1, postW, postH - 2);
      ctx.fillStyle = isGuild ? '#eab308' : '#b45309';
      ctx.fillRect(px, beamY + 1, postW, 4);
      ctx.fillRect(px, baseY - 5, postW, 4);
    }

    const beamX = leftX - 4;
    const beamW = rightX - leftX + postW + 8;
    const beamH = Math.max(7, Math.round(ts * 0.22));
    ctx.fillStyle = INK;
    ctx.fillRect(beamX - 1, beamY - 1, beamW + 2, beamH + 2);
    ctx.fillStyle = '#272b33';
    ctx.fillRect(beamX, beamY, beamW, beamH);
    ctx.fillStyle = isGuild ? '#facc15' : '#d97706';
    ctx.fillRect(beamX + 2, beamY + 1, beamW - 4, 2);

    // Center heraldic shield crest mounted on the overhead master beam
    const crestX = Math.round(cx - 7);
    const crestY = beamY - 2;
    ctx.fillStyle = INK;
    ctx.fillRect(crestX - 1, crestY - 1, 16, 14);
    ctx.fillStyle = isGuild ? '#1d4ed8' : '#991b1b';
    ctx.fillRect(crestX, crestY, 14, 12);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(crestX + 6, crestY + 1, 2, 10);
    ctx.fillRect(crestX + 2, crestY + 5, 10, 2);

    // Hanging forged masterwork sword silhouette & warm brass sconces flanking the crest
    for (const sx of [Math.round(cx - ts * 1.15), Math.round(cx + ts * 1.05)]) {
      ctx.fillStyle = INK;
      ctx.fillRect(sx - 2, beamY + beamH, 7, 7);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(sx - 1, beamY + beamH + 1, 5, 5);
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(sx, beamY + beamH + 2, 3, 2);
    }
  }

  ctx.restore();
}

/**
 * Ground-layer biome-integrated pad for ALL Kitchen & Campfire stations.
 * Completely eliminates the uniform terracotta brick box in favor of organic
 * earth/pebble/driftwood hearths, flush Valenhold limestone medallions,
 * dock planks, pine mulch, moonstone inlays & biome-specific wilderness fire rings!
 */
export function drawKitchenGround(
  ctx: CanvasRenderingContext2D,
  theme: KitchenStationTheme,
  cx: number,
  nodeX: number,
  nodeY: number,
  groundY: number,
  ts: number,
  now: number
): void {
  ctx.save();
  const cy = Math.round((nodeY + 0.72) * ts);

  if (theme === 'starfall_hearth') {
    // Organic tamped-earth camp clearing, mossy river-cobble hearth ring & woven reed mat (ZERO brick box!)
    ctx.fillStyle = 'rgba(72, 54, 34, 0.36)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + ts * 0.08, ts * 1.65, ts * 0.76, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(110, 82, 50, 0.34)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + ts * 0.04, ts * 1.28, ts * 0.54, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cozy woven coastal reed prep mat on the left side where the cook chops & seasons!
    const matX = Math.round(cx - ts * 1.24);
    const matY = Math.round(cy + ts * 0.08);
    const matW = Math.round(ts * 0.88);
    const matH = Math.round(ts * 0.44);
    ctx.fillStyle = '#6b4c28';
    ctx.fillRect(matX - 1, matY - 1, matW + 2, matH + 2);
    ctx.fillStyle = '#b88c52';
    ctx.fillRect(matX, matY, matW, matH);
    ctx.fillStyle = '#d4aa6e';
    for (let r = 2; r < matH - 1; r += 4) {
      ctx.fillRect(matX + 2, matY + r, matW - 4, 2);
    }

    // Ring of smooth coastal river cobbles edging the front & sides of the hearth
    const stones: Array<[number, number]> = [
      [-1.36, -0.14], [-1.42, 0.24], [-0.95, 0.56], [-0.22, 0.62],
      [0.48, 0.58], [1.14, 0.44], [1.42, 0.10], [1.26, -0.22]
    ];
    for (let i = 0; i < stones.length; i++) {
      const [ox, oy] = stones[i];
      drawSteppedSlab(
        ctx,
        cx + ox * ts - 4,
        cy + oy * ts - 2,
        i % 2 === 0 ? 10 : 8,
        6,
        i % 3 === 0 ? '#78716c' : '#8c857d',
        '#b5aea5',
        '#44403c'
      );
    }
  } else if (theme === 'valenhold_plaza') {
    // Flush circular carved Valenhold limestone & pale cobblestone hearth medallion (fits city stone seamlessly!)
    ctx.fillStyle = 'rgba(34, 30, 26, 0.24)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + ts * 0.08, ts * 1.66, ts * 0.78, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#a8a093';
    ctx.beginPath();
    ctx.ellipse(cx, cy + ts * 0.06, ts * 1.56, ts * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#8b8377';
    ctx.beginPath();
    ctx.ellipse(cx, cy + ts * 0.06, ts * 1.32, ts * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle radial limestone paver lines & golden plaza trim ring
    ctx.strokeStyle = 'rgba(217, 179, 98, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy + ts * 0.06, ts * 1.34, ts * 0.59, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(54, 48, 42, 0.32)';
    for (let a = 0; a < 8; a++) {
      const ang = (a / 8) * Math.PI * 2;
      const sx = Math.round(cx + Math.cos(ang) * ts * 1.44);
      const sy = Math.round(cy + ts * 0.06 + Math.sin(ang) * ts * 0.65);
      ctx.fillRect(sx - 1, sy - 1, 3, 2);
    }
  } else if (theme === 'valenhold_tavern' || theme === 'guild_kitchen') {
    // Indoor Tavern / Guild Hall Kitchen: Flush honed slate & warm hearthstone runner inlaid seamlessly in the hall floor!
    const isGuild = theme === 'guild_kitchen';
    const padW = Math.round(ts * 5.25);
    const padH = Math.round(ts * 1.56);
    const padX = Math.round(cx - padW / 2);
    const padY = Math.round((nodeY - 0.02) * ts);

    // Flush mortar recess
    ctx.fillStyle = 'rgba(24, 18, 14, 0.38)';
    ctx.fillRect(padX, padY, padW, padH);

    // Clean warm sandstone & honed dark-slate flush hearthstones (zero bright red checkerboard!)
    const tileW = Math.max(10, Math.round(ts * 0.52));
    const tileH = Math.max(8, Math.round(ts * 0.38));
    const rows = Math.ceil((padH - 4) / tileH);
    const cols = Math.ceil((padW - 4) / tileW);
    const pal = isGuild
      ? ['#474d59', '#6e6558', '#3e4450', '#7a7062']
      : ['#5b554e', '#4b4743', '#665f56', '#524d47'];
    for (let r = 0; r < rows; r++) {
      const sy = padY + 2 + r * tileH;
      const sh = Math.min(tileH - 1, padY + padH - 2 - sy);
      if (sh <= 0) continue;
      for (let c = 0; c < cols; c++) {
        const sx = padX + 2 + c * tileW;
        const sw = Math.min(tileW - 1, padX + padW - 2 - sx);
        if (sw <= 1) continue;
        ctx.fillStyle = pal[(r + c) % pal.length];
        ctx.fillRect(sx, sy, sw, sh);
        ctx.fillStyle = 'rgba(255, 240, 220, 0.08)';
        ctx.fillRect(sx, sy, sw, 1);
      }
    }

    // Subtle flush wood/gold floor transition strip (no boxy raised curb!)
    ctx.fillStyle = isGuild ? 'rgba(217, 173, 66, 0.72)' : 'rgba(138, 96, 56, 0.58)';
    ctx.fillRect(padX + 1, padY + 1, padW - 2, 2);
    ctx.fillRect(padX + 1, padY + padH - 3, padW - 2, 2);
  } else if (theme === 'mirrorlake_smokehouse') {
    // Organic weathered cedar dock-planks & smooth river-pebble shore hearth bed!
    ctx.fillStyle = 'rgba(32, 26, 20, 0.3)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + ts * 0.08, ts * 1.62, ts * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();

    // Weathered lakeside cedar planks stepping irregularly into the grass & pebble shore
    const plankOffsets: Array<[number, number, number]> = [
      [-1.38, -0.26, 2.72],
      [-1.48, -0.02, 2.94],
      [-1.42, 0.22, 2.82],
      [-1.24, 0.44, 2.44]
    ];
    for (let i = 0; i < plankOffsets.length; i++) {
      const [ox, oy, pw] = plankOffsets[i];
      drawSteppedSlab(
        ctx,
        cx + ox * ts,
        cy + oy * ts,
        pw * ts,
        ts * 0.21,
        i % 2 === 0 ? '#78573a' : '#6b4c32',
        '#9c7752',
        '#3b2718'
      );
    }
    // Smooth wet lake-edge hearth pebbles in front of the fire mouth
    drawSteppedSlab(ctx, cx - ts * 0.36, cy + ts * 0.42, ts * 0.72, ts * 0.22, '#64748b', '#94a3b8', '#334155');
  } else if (theme === 'whisperwood_camp') {
    // Organic pine-needle earth, golden woodchip mulch & split-oak log border!
    ctx.fillStyle = 'rgba(54, 38, 22, 0.4)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + ts * 0.08, ts * 1.62, ts * 0.76, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(133, 92, 46, 0.34)';
    ctx.beginPath();
    ctx.ellipse(cx - ts * 0.14, cy + ts * 0.12, ts * 1.15, ts * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    // Scattered fresh pale woodchips around the forester camp
    for (let c = 0; c < 10; c++) {
      const ang = (c * 2.399) + nodeX;
      const rad = 0.7 + (c % 3) * 0.28;
      const wx = Math.round(cx + Math.cos(ang) * ts * rad);
      const wy = Math.round(cy + ts * 0.14 + Math.sin(ang) * ts * rad * 0.42);
      ctx.fillStyle = c % 2 === 0 ? '#d6b27c' : '#a67c46';
      ctx.fillRect(wx, wy, 3, 2);
    }
    // Split oak border logs edging the front camp clearing
    drawSteppedSlab(ctx, cx - ts * 1.25, cy + ts * 0.56, ts * 0.85, ts * 0.16, '#6b4226', '#94613b', '#382010');
    drawSteppedSlab(ctx, cx + ts * 0.38, cy + ts * 0.54, ts * 0.82, ts * 0.16, '#6b4226', '#94613b', '#382010');
  } else if (theme === 'starlight_pavilion') {
    // Luminous pale moonstone & pearl-sand crescent floor inlay studded with tide-glass gems!
    const shimmer = 0.55 + 0.3 * Math.sin(now / 420 + nodeX);
    ctx.fillStyle = 'rgba(30, 41, 59, 0.28)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + ts * 0.08, ts * 1.78, ts * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.ellipse(cx, cy + ts * 0.05, ts * 1.62, ts * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.ellipse(cx, cy + ts * 0.05, ts * 1.32, ts * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `rgba(125, 211, 252, ${shimmer.toFixed(2)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy + ts * 0.05, ts * 1.46, ts * 0.64, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Glowing tide-glass accents embedded around the moonstone ring
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + 0.3;
      const gx = Math.round(cx + Math.cos(ang) * ts * 1.46);
      const gy = Math.round(cy + ts * 0.05 + Math.sin(ang) * ts * 0.64);
      ctx.fillStyle = i % 2 === 0 ? '#7dd3fc' : '#e0f2fe';
      ctx.fillRect(gx - 1, gy - 1, 3, 3);
    }
  } else if (theme === 'wild_frostpeak') {
    // Snow-melted warm dark gravel patch surrounded by frosted granite windbreak stones
    ctx.fillStyle = 'rgba(42, 46, 54, 0.52)';
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 2, ts * 0.78, ts * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      drawSteppedSlab(
        ctx,
        cx + Math.cos(ang) * ts * 0.64 - 4,
        groundY - 4 + Math.sin(ang) * ts * 0.28,
        8,
        5,
        '#94a3b8',
        '#f1f5f9',
        '#475569'
      );
    }
  } else if (theme === 'wild_caldera') {
    // Cracked volcanic obsidian ring with faint magma-orange ember seams
    const glow = 0.5 + 0.3 * Math.sin(now / 260 + nodeX);
    ctx.fillStyle = 'rgba(24, 16, 16, 0.62)';
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 2, ts * 0.76, ts * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(249, 115, 22, ${glow.toFixed(2)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 2, ts * 0.56, ts * 0.26, 0, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + 0.2;
      drawSteppedSlab(
        ctx,
        cx + Math.cos(ang) * ts * 0.64 - 4,
        groundY - 4 + Math.sin(ang) * ts * 0.28,
        8,
        5,
        '#292524',
        '#57534e',
        '#0c0a09'
      );
    }
  } else if (theme === 'wild_raider') {
    // Scorched goblin ash pit & charred ring
    ctx.fillStyle = 'rgba(26, 20, 16, 0.55)';
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 2, ts * 0.76, ts * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d6d3d1';
    ctx.fillRect(Math.round(cx - ts * 0.58), Math.round(groundY + 2), 6, 2);
    ctx.fillRect(Math.round(cx + ts * 0.44), Math.round(groundY + 1), 5, 2);
  } else if (theme === 'wild_harbor') {
    // Coastal stone harbor fire-ring + coiled dock rope
    ctx.fillStyle = 'rgba(46, 36, 26, 0.44)';
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 2, ts * 0.72, ts * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();
    // Coiled mooring rope to the right of the fire
    const rx = Math.round(cx + ts * 0.64);
    const ry = Math.round(groundY - 3);
    ctx.fillStyle = INK;
    ctx.fillRect(rx - 5, ry - 3, 10, 6);
    ctx.fillStyle = '#c9a063';
    ctx.fillRect(rx - 4, ry - 2, 8, 4);
    ctx.fillStyle = '#855c2c';
    ctx.fillRect(rx - 2, ry - 1, 4, 2);
  } else {
    // Wayfarer Meadow/Trail Campfire: cozy tamped dirt, mossy river-stone ring & wooden sitting log!
    ctx.fillStyle = 'rgba(54, 39, 24, 0.44)';
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 2, ts * 0.72, ts * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();
    // Cozy fallen sitting log right beside the trail campfire
    drawSteppedSlab(ctx, cx - ts * 0.94, groundY - 1, ts * 0.52, ts * 0.16, '#6b4226', '#94613b', '#331d0e');
  }

  ctx.restore();
}

/**
 * Unique rear/overhead culinary workshop architecture per kitchen theme!
 * Drawn cleanly behind the range/hearth (`sortY = (node.y + 0.28) * ts`) so
 * every town & camp kitchen feels handcrafted and unmistakably belongs to its biome.
 */
export function drawKitchenArchitecture(
  ctx: CanvasRenderingContext2D,
  theme: KitchenStationTheme,
  cx: number,
  groundY: number,
  topY: number,
  ts: number,
  now: number,
  isActive: boolean
): void {
  ctx.save();

  if (theme === 'starfall_hearth') {
    // Coastal Driftwood Camp Pergola hung with drying smoked fish, Sunleaf herbs & warm brass camp lantern!
    const postW = Math.max(4, Math.round(ts * 0.15));
    const leftX = Math.round(cx - ts * 1.24);
    const rightX = Math.round(cx + ts * 1.1);
    const beamY = Math.round(topY - ts * 0.38);
    const baseY = Math.round(groundY - ts * 0.22);
    const postH = Math.max(12, baseY - beamY);

    for (const px of [leftX, rightX]) {
      ctx.fillStyle = INK;
      ctx.fillRect(px - 1, beamY, postW + 2, postH);
      ctx.fillStyle = '#785a3d';
      ctx.fillRect(px, beamY + 1, postW, postH - 2);
      ctx.fillStyle = '#a88762';
      ctx.fillRect(px, beamY + 1, Math.max(2, Math.floor(postW * 0.4)), postH - 2);
    }

    // Driftwood cross-pole lashed with sailor rope
    const poleX = leftX - 6;
    const poleW = rightX - leftX + postW + 12;
    ctx.fillStyle = INK;
    ctx.fillRect(poleX - 1, beamY - 1, poleW + 2, 7);
    ctx.fillStyle = '#8a6948';
    ctx.fillRect(poleX, beamY, poleW, 5);
    ctx.fillStyle = '#bfa07a';
    ctx.fillRect(poleX + 1, beamY, poleW - 2, 2);
    // Rope lashings at joints
    ctx.fillStyle = '#e6c58b';
    ctx.fillRect(leftX - 1, beamY - 1, postW + 2, 7);
    ctx.fillRect(rightX - 1, beamY - 1, postW + 2, 7);

    // Hanging smoked coastal fish & fragrant Sunleaf herb bundles gently swaying on the pole!
    const sway = Math.round(Math.sin(now / 740) * 1.2);
    const fishPositions = [Math.round(cx - ts * 0.62), Math.round(cx - ts * 0.24)];
    for (let i = 0; i < fishPositions.length; i++) {
      const fx = fishPositions[i] + sway;
      const fy = beamY + 5;
      ctx.fillStyle = '#d6c39c';
      ctx.fillRect(fx + 2, fy, 1, 4);
      ctx.fillStyle = INK;
      ctx.fillRect(fx - 1, fy + 3, 7, 10);
      ctx.fillStyle = i === 0 ? '#93c5fd' : '#cbd5e1';
      ctx.fillRect(fx, fy + 4, 5, 7);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(fx + 1, fy + 5, 2, 4);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(fx + 1, fy + 11, 3, 2);
    }
    // Hanging green Sunleaf herb bundle on the right
    const hx = Math.round(cx + ts * 0.42) - sway;
    ctx.fillStyle = '#d6c39c';
    ctx.fillRect(hx + 2, beamY + 5, 1, 4);
    ctx.fillStyle = INK;
    ctx.fillRect(hx - 1, beamY + 8, 7, 9);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(hx, beamY + 9, 5, 7);
    ctx.fillStyle = '#86efac';
    ctx.fillRect(hx + 1, beamY + 10, 2, 4);

    // Warm camp lantern dangling from the right lashing
    const lx = rightX - 6 + sway;
    ctx.fillStyle = INK;
    ctx.fillRect(lx, beamY + 5, 6, 8);
    ctx.fillStyle = isActive ? '#fef08a' : '#fbbf24';
    ctx.fillRect(lx + 1, beamY + 6, 4, 6);
  } else if (theme === 'valenhold_plaza') {
    // Valenhold Market Bakery Scalloped Crimson-and-Cream Striped Awning!
    const postW = Math.max(4, Math.round(ts * 0.14));
    const leftX = Math.round(cx - ts * 1.32);
    const rightX = Math.round(cx + ts * 1.18);
    const roofY = Math.round(topY - ts * 0.44);
    const baseY = Math.round(groundY - ts * 0.22);
    const postH = Math.max(12, baseY - roofY);

    // Slender wrought-iron capital market posts with brass finials
    for (const px of [leftX, rightX]) {
      ctx.fillStyle = INK;
      ctx.fillRect(px - 1, roofY + 2, postW + 2, postH);
      ctx.fillStyle = '#334155';
      ctx.fillRect(px, roofY + 3, postW, postH - 2);
      ctx.fillStyle = '#eab308';
      ctx.fillRect(px - 1, roofY - 2, postW + 2, 4);
    }

    // Striped red & cream bakery canopy eaves
    const awX = leftX - 6;
    const awW = rightX - leftX + postW + 12;
    const awH = Math.max(10, Math.round(ts * 0.34));
    ctx.fillStyle = INK;
    ctx.fillRect(awX - 1, roofY - 1, awW + 2, awH + 2);
    const stripeW = Math.max(5, Math.round(ts * 0.22));
    let idx = 0;
    for (let sx = awX; sx < awX + awW; sx += stripeW) {
      const w = Math.min(stripeW, awX + awW - sx);
      const isRed = idx % 2 === 0;
      ctx.fillStyle = isRed ? '#b91c1c' : '#fef3c7';
      ctx.fillRect(sx, roofY, w, awH);
      ctx.fillStyle = isRed ? '#ef4444' : '#ffffff';
      ctx.fillRect(sx, roofY, w, 2);
      // Scallop drop fringe along bottom edge
      ctx.fillStyle = isRed ? '#991b1b' : '#fde68a';
      ctx.fillRect(sx + 1, roofY + awH, Math.max(2, w - 2), 3);
      idx++;
    }
    // Gold trim valance line
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(awX, roofY + awH - 2, awW, 2);
  } else if (theme === 'valenhold_tavern' || theme === 'guild_kitchen') {
    // Indoor Grand Tavern / Guild Master Overhead Copper Pot-and-Ladle Hanging Rack!
    const isGuild = theme === 'guild_kitchen';
    const leftX = Math.round(cx - ts * 2.15);
    const rightX = Math.round(cx + ts * 2.02);
    const postW = Math.max(4, Math.round(ts * 0.14));
    const beamY = Math.round(topY - ts * 0.36);
    const baseY = Math.round(groundY - ts * 0.22);
    const postH = Math.max(12, baseY - beamY);

    for (const px of [leftX, rightX]) {
      ctx.fillStyle = INK;
      ctx.fillRect(px - 1, beamY, postW + 2, postH);
      ctx.fillStyle = isGuild ? '#3b4252' : '#5c361a';
      ctx.fillRect(px, beamY + 1, postW, postH - 2);
      if (isGuild) {
        ctx.fillStyle = '#eab308';
        ctx.fillRect(px, beamY + 1, postW, 4);
      }
    }

    const beamX = leftX - 4;
    const beamW = rightX - leftX + postW + 8;
    ctx.fillStyle = INK;
    ctx.fillRect(beamX - 1, beamY - 1, beamW + 2, 8);
    ctx.fillStyle = isGuild ? '#1e3a8a' : '#6b3e1f';
    ctx.fillRect(beamX, beamY, beamW, 6);
    ctx.fillStyle = isGuild ? '#facc15' : '#b45309';
    ctx.fillRect(beamX + 1, beamY + 1, beamW - 2, 2);

    // Gleaming hammered copper skillets & soup ladles dangling along the overhead tavern rack
    const hooks = [-1.45, -0.78, 0.72, 1.38];
    for (let i = 0; i < hooks.length; i++) {
      const hx = Math.round(cx + hooks[i] * ts);
      const hy = beamY + 6;
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(hx, hy, 2, 5);
      if (i % 2 === 0) {
        // Copper frying skillet
        ctx.fillStyle = INK;
        ctx.fillRect(hx - 4, hy + 4, 10, 9);
        ctx.fillStyle = '#c2410c';
        ctx.fillRect(hx - 3, hy + 5, 8, 7);
        ctx.fillStyle = '#fb923c';
        ctx.fillRect(hx - 2, hy + 6, 4, 3);
      } else {
        // Brass ladle / garlic braid
        ctx.fillStyle = INK;
        ctx.fillRect(hx - 2, hy + 4, 6, 8);
        ctx.fillStyle = i === 1 ? '#fef3c7' : '#f59e0b';
        ctx.fillRect(hx - 1, hy + 5, 4, 6);
      }
    }
  } else if (theme === 'mirrorlake_smokehouse') {
    // Angler's Cedar Fish-Drying & Smokehouse Frame + Woven Creel Basket!
    const postW = Math.max(4, Math.round(ts * 0.16));
    const leftX = Math.round(cx - ts * 1.28);
    const rightX = Math.round(cx + ts * 1.12);
    const beamY = Math.round(topY - ts * 0.4);
    const baseY = Math.round(groundY - ts * 0.22);
    const postH = Math.max(12, baseY - beamY);

    for (const px of [leftX, rightX]) {
      ctx.fillStyle = INK;
      ctx.fillRect(px - 1, beamY, postW + 2, postH);
      ctx.fillStyle = '#6b4428';
      ctx.fillRect(px, beamY + 1, postW, postH - 2);
      ctx.fillStyle = '#94633e';
      ctx.fillRect(px, beamY + 1, 2, postH - 2);
    }

    // Small cedar smoke-eave gable cap + hanging perch drying rail
    const capX = leftX - 5;
    const capW = rightX - leftX + postW + 10;
    ctx.fillStyle = INK;
    ctx.fillRect(capX - 1, beamY - 3, capW + 2, 10);
    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(capX, beamY - 2, capW, 8);
    ctx.fillStyle = '#855834';
    ctx.fillRect(capX + 1, beamY - 2, capW - 2, 3);

    // Three freshly caught silver & golden lake perch drying on the cedar bar!
    const sway = Math.round(Math.sin(now / 680) * 1.2);
    for (let f = 0; f < 3; f++) {
      const fx = Math.round(cx - ts * 0.56 + f * ts * 0.46) + sway;
      const fy = beamY + 6;
      ctx.fillStyle = '#d6c39c';
      ctx.fillRect(fx + 2, fy, 1, 3);
      ctx.fillStyle = INK;
      ctx.fillRect(fx - 1, fy + 2, 7, 10);
      ctx.fillStyle = f === 1 ? '#fbbf24' : '#7dd3fc';
      ctx.fillRect(fx, fy + 3, 5, 7);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(fx + 1, fy + 4, 2, 4);
    }
  } else if (theme === 'whisperwood_camp') {
    // Forester's Pine-Bough Shelter Frame + Chopping Stump with Embedded Hatchet!
    const postW = Math.max(5, Math.round(ts * 0.16));
    const leftX = Math.round(cx - ts * 1.26);
    const rightX = Math.round(cx + ts * 1.12);
    const beamY = Math.round(topY - ts * 0.36);
    const baseY = Math.round(groundY - ts * 0.22);
    const postH = Math.max(12, baseY - beamY);

    for (const px of [leftX, rightX]) {
      ctx.fillStyle = INK;
      ctx.fillRect(px - 1, beamY, postW + 2, postH);
      ctx.fillStyle = '#4a311e';
      ctx.fillRect(px, beamY + 1, postW, postH - 2);
      ctx.fillStyle = '#734d30';
      ctx.fillRect(px, beamY + 1, 2, postH - 2);
    }

    // Mossy pine-shake roof strip over the rear frame
    const roofX = leftX - 6;
    const roofW = rightX - leftX + postW + 12;
    ctx.fillStyle = INK;
    ctx.fillRect(roofX - 1, beamY - 4, roofW + 2, 11);
    ctx.fillStyle = '#3f5a2a';
    ctx.fillRect(roofX, beamY - 3, roofW, 5);
    ctx.fillStyle = '#658f3d';
    ctx.fillRect(roofX + 2, beamY - 3, roofW - 4, 2);
    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(roofX, beamY + 2, roofW, 4);

    // Dedicated Pine Chopping Stump + Embedded Woodcutter's Hatchet right beside the left post!
    const stX = Math.round(leftX - ts * 0.34);
    const stY = Math.round(baseY - ts * 0.22);
    ctx.fillStyle = INK;
    ctx.fillRect(stX - 1, stY - 1, 14, 12);
    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(stX, stY + 3, 12, 7);
    ctx.fillStyle = '#d6b27c';
    ctx.fillRect(stX, stY, 12, 4);
    // Embedded steel hatchet head + oak handle angled up-left
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(stX + 4, stY - 3, 5, 4);
    ctx.fillStyle = '#a16207';
    ctx.fillRect(stX + 2, stY - 8, 2, 7);
  } else if (theme === 'starlight_pavilion') {
    // Pale Driftwood & Sapphire Sea-Crystal Seaside Pavilion with fluttering starlight pennants!
    const postW = Math.max(4, Math.round(ts * 0.15));
    const leftX = Math.round(cx - ts * 1.45);
    const rightX = Math.round(cx + ts * 1.32);
    const beamY = Math.round(topY - ts * 0.44);
    const baseY = Math.round(groundY - ts * 0.22);
    const postH = Math.max(12, baseY - beamY);

    for (const px of [leftX, rightX]) {
      ctx.fillStyle = INK;
      ctx.fillRect(px - 1, beamY, postW + 2, postH);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(px, beamY + 1, postW, postH - 2);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(px, beamY + 1, 2, postH - 2);
      // Glowing sapphire sea-crystal finial on top of each post
      ctx.fillStyle = INK;
      ctx.fillRect(px - 1, beamY - 6, postW + 2, 7);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(px, beamY - 5, postW, 5);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(px + 1, beamY - 4, 2, 2);
    }

    // Pale carved celestial crossbeam with shimmering sapphire garlands
    const beamX = leftX - 4;
    const beamW = rightX - leftX + postW + 8;
    ctx.fillStyle = INK;
    ctx.fillRect(beamX - 1, beamY - 1, beamW + 2, 8);
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(beamX, beamY, beamW, 6);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(beamX + 2, beamY + 1, beamW - 4, 2);

    // Fluttering celestial silk star-pennants
    const wave = Math.round(Math.sin(now / 360) * 1.5);
    for (let p = 0; p < 4; p++) {
      const px = Math.round(cx - ts * 0.92 + p * ts * 0.6) + wave;
      ctx.fillStyle = INK;
      ctx.fillRect(px - 1, beamY + 6, 8, 9);
      ctx.fillStyle = p % 2 === 0 ? '#38bdf8' : '#818cf8';
      ctx.fillRect(px, beamY + 7, 6, 7);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(px + 2, beamY + 9, 2, 2);
    }
  } else if (theme === 'wild_raider') {
    // Wooden goblin roast-spit poles framing the Tier 1 raider pit
    const leftX = Math.round(cx - ts * 0.44);
    const rightX = Math.round(cx + ts * 0.4);
    const topBarY = Math.round(topY + ts * 0.08);
    ctx.fillStyle = INK;
    ctx.fillRect(leftX - 1, topBarY, 4, Math.round(ts * 0.62));
    ctx.fillRect(rightX - 1, topBarY, 4, Math.round(ts * 0.62));
    ctx.fillStyle = '#6b4226';
    ctx.fillRect(leftX, topBarY + 1, 2, Math.round(ts * 0.58));
    ctx.fillRect(rightX, topBarY + 1, 2, Math.round(ts * 0.58));
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(leftX - 2, topBarY + 3, rightX - leftX + 6, 2);
  }

  ctx.restore();
}

export interface ActiveCauldronOverlayState {
  stage: 'herb_grind' | 'cauldron_infuse' | 'cauldron_stir' | 'vial_bottle' | 'brew_reveal';
  stageProgress: number;
  brewColor: string;
  brewHi: string;
  herbColor: string;
}

export interface ActiveRuneAltarOverlayState {
  stage: 'place_essence' | 'inscribe_west' | 'inscribe_east' | 'channel_surge' | 'bind_rune' | 'rune_reveal';
  stageProgress: number;
  primaryColor: string;
  glowColor: string;
  coreColor: string;
}

/**
 * Biome-integrated ground medallion & unified 3-workstation side props
 * (West Stone Mortar & Pestle + Center Cauldron + East Glass Vial Rack) for EVERY Alchemy Cauldron!
 */
export function drawCauldronGroundAndProps(
  ctx: CanvasRenderingContext2D,
  theme: CauldronStationTheme,
  cx: number,
  groundY: number,
  ts: number,
  now: number,
  activeBrew?: ActiveCauldronOverlayState | null
): void {
  ctx.save();
  const pulse = (activeBrew ? 0.82 : 0.55) + 0.25 * Math.sin(now / (activeBrew ? 240 : 420));
  const ringCol = activeBrew ? activeBrew.brewColor : '#4ade80';

  if (theme === 'starfall_cauldron') {
    // Mossy stone glade clearing
    ctx.fillStyle = 'rgba(42, 54, 34, 0.36)';
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 2, ts * 1.18, ts * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + 0.4;
      drawSteppedSlab(
        ctx,
        cx + Math.cos(ang) * ts * 0.88 - 4,
        groundY - 4 + Math.sin(ang) * ts * 0.32,
        8,
        5,
        i % 2 === 0 ? '#6b7265' : '#78716c',
        '#9ca38f',
        '#3a3f36'
      );
    }
  } else if (theme === 'valenhold_cauldron') {
    // Flush Valenhold carved limestone apothecary rosette
    ctx.fillStyle = 'rgba(28, 32, 28, 0.25)';
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 2, ts * 1.2, ts * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9e978b';
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 2, ts * 1.08, ts * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ringCol;
    ctx.globalAlpha = 0.58 * pulse;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 2, ts * 0.9, ts * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  } else if (theme === 'dunes_cauldron') {
    // Nomad oasis saffron woven rug border & fringe tassels
    ctx.fillStyle = 'rgba(120, 62, 24, 0.38)';
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 2, ts * 1.2, ts * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    const rx = Math.round(cx - ts * 1.06);
    const ry = Math.round(groundY - ts * 0.24);
    const rw = Math.round(ts * 2.12);
    const rh = Math.round(ts * 0.44);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(rx, ry, rw, rh);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(rx + 2, ry + 2, rw - 4, rh - 4);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(rx + 5, ry + 4, rw - 10, Math.max(4, rh - 8));
    ctx.fillStyle = '#fef3c7';
    for (let f = 1; f < rh - 1; f += 3) {
      ctx.fillRect(rx - 2, ry + f, 2, 1);
      ctx.fillRect(rx + rw, ry + f, 2, 1);
    }
  } else {
    // Guild Hall gilded emerald alchemical circle inlay
    ctx.fillStyle = 'rgba(20, 32, 28, 0.46)';
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 2, ts * 1.2, ts * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 2, ts * 1.1, ts * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = ringCol;
    ctx.globalAlpha = 0.72 * pulse;
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 2, ts * 0.86, ts * 0.33, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Unified West Stone Mortar & Pestle Pedestal (x = cx - 0.88*ts, top surface at groundY - 14/32*ts)
  const anchors = getCauldronStationAnchors();
  const mx = Math.round(cx + anchors.mortar.x * ts);
  const mTopY = Math.round(groundY - anchors.mortar.yAbove * ts);
  const pedW = Math.max(10, Math.round(ts * 0.42));
  const pedH = Math.max(8, Math.round(groundY - mTopY));
  const pedFill = theme === 'dunes_cauldron' ? '#b45309' : theme === 'guild_cauldron' ? '#3b4252' : '#5c3a21';
  const pedHi = theme === 'dunes_cauldron' ? '#f59e0b' : theme === 'guild_cauldron' ? '#64748b' : '#8a5a32';
  // Contact shadow
  ctx.fillStyle = 'rgba(18, 14, 10, 0.32)';
  ctx.fillRect(mx - Math.round(pedW / 2) - 1, Math.round(groundY - 2), pedW + 2, 4);
  // Stump / apothecary pedestal
  ctx.fillStyle = INK;
  ctx.fillRect(mx - Math.round(pedW / 2) - 1, mTopY + 1, pedW + 2, pedH);
  ctx.fillStyle = pedFill;
  ctx.fillRect(mx - Math.round(pedW / 2), mTopY + 2, pedW, Math.max(4, pedH - 2));
  ctx.fillStyle = pedHi;
  ctx.fillRect(mx - Math.round(pedW / 2), mTopY + 2, pedW, 2);
  // Carved granite mortar bowl seated flush on top!
  ctx.fillStyle = INK;
  ctx.fillRect(mx - 6, mTopY - 4, 12, 7);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(mx - 5, mTopY - 3, 10, 5);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(mx - 4, mTopY - 3, 8, 2);
  // Crushed herbs inside mortar bowl (brightens & shifts to active herb color during herb_grind!)
  const herbCol = activeBrew ? activeBrew.herbColor : '#4ade80';
  ctx.fillStyle = herbCol;
  ctx.fillRect(mx - 3, mTopY - 3, 6, 2);
  if (activeBrew?.stage === 'herb_grind') {
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(mx - 2, mTopY - 4, 4, 1);
  } else {
    // Resting stone pestle angled out when idle
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(mx + 2, mTopY - 7, 2, 4);
  }

  // Unified East Apothecary Potion Vial Rack (x = cx + 0.88*ts, top surface at groundY - 16/32*ts)
  const vx = Math.round(cx + anchors.vialRack.x * ts);
  const vTopY = Math.round(groundY - anchors.vialRack.yAbove * ts);
  const rackW = Math.max(12, Math.round(ts * 0.46));
  const rackH = Math.max(10, Math.round(groundY - vTopY));
  const rackFill = theme === 'dunes_cauldron' ? '#92400e' : theme === 'guild_cauldron' ? '#334155' : '#6b4226';
  const rackTrim = theme === 'guild_cauldron' || theme === 'dunes_cauldron' ? '#eab308' : '#a66b38';
  ctx.fillStyle = 'rgba(18, 14, 10, 0.32)';
  ctx.fillRect(vx - Math.round(rackW / 2) - 1, Math.round(groundY - 2), rackW + 2, 4);
  ctx.fillStyle = INK;
  ctx.fillRect(vx - Math.round(rackW / 2) - 1, vTopY - 1, rackW + 2, rackH + 2);
  ctx.fillStyle = rackFill;
  ctx.fillRect(vx - Math.round(rackW / 2), vTopY, rackW, rackH);
  ctx.fillStyle = rackTrim;
  ctx.fillRect(vx - Math.round(rackW / 2), vTopY, rackW, 2);
  ctx.fillRect(vx - Math.round(rackW / 2) + 1, vTopY + Math.round(rackH * 0.55), rackW - 2, 2);
  // Three glass potion phials seated on the rack (center flask visibly fills during vial_bottle!)
  const isBottling = activeBrew?.stage === 'vial_bottle';
  const fillCol = activeBrew ? activeBrew.brewColor : '#22c55e';
  const hiCol = activeBrew ? activeBrew.brewHi : '#bbf7d0';
  const phialCols = [
    isBottling ? fillCol : '#ef4444',
    isBottling ? fillCol : '#38bdf8',
    isBottling ? hiCol : '#22c55e'
  ];
  for (let p = 0; p < 3; p++) {
    const px0 = vx - 5 + p * 4;
    const py0 = vTopY - 4;
    ctx.fillStyle = INK;
    ctx.fillRect(px0 - 1, py0 - 1, 4, 6);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(px0, py0, 2, 4);
    const fillH = isBottling && p === 1 ? Math.max(1, Math.round(4 * activeBrew!.stageProgress)) : 3;
    ctx.fillStyle = phialCols[p];
    ctx.fillRect(px0, py0 + (4 - fillH), 2, fillH);
    ctx.fillStyle = '#b8864d';
    ctx.fillRect(px0, py0 - 1, 2, 1); // cork
  }

  ctx.restore();
}

/**
 * Biome-integrated ground rune ring & sanctuary stones for every Runic Altar,
 * dynamically illuminating in the active rune's elemental palette while attuning!
 */
export function drawRuneAltarGroundAndProps(
  ctx: CanvasRenderingContext2D,
  theme: RuneAltarStationTheme,
  cx: number,
  groundY: number,
  ts: number,
  now: number,
  activeRune?: ActiveRuneAltarOverlayState | null
): void {
  ctx.save();
  const pulse = (activeRune ? 0.78 : 0.52) + 0.24 * Math.sin(now / (activeRune ? 200 : 380));
  const ringCol = activeRune ? activeRune.primaryColor : null;

  if (theme === 'starfall_altar') {
    // Ancient mossy standing-stone rune slabs embedded into the forest glade
    ctx.fillStyle = 'rgba(30, 27, 46, 0.34)';
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 2, ts * 1.04, ts * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ringCol ?? '#c084fc';
    ctx.globalAlpha = pulse;
    ctx.lineWidth = activeRune ? 2.0 : 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 2, ts * 0.84, ts * 0.38, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const sx = cx + Math.cos(ang) * ts * 0.86 - 4;
      const sy = groundY - 4 + Math.sin(ang) * ts * 0.38;
      drawSteppedSlab(ctx, sx, sy, 8, 5, '#6b6878', '#a5a0b8', '#33303d');
      ctx.fillStyle = ringCol ?? '#c084fc';
      ctx.globalAlpha = pulse;
      ctx.fillRect(Math.round(sx + 3), Math.round(sy + 1), 2, 2);
      ctx.globalAlpha = 1;
    }
  } else if (theme === 'valenhold_altar') {
    // Flush Valenhold marble & sapphire arcane compass-rose inlay with brass meridian ticks!
    ctx.fillStyle = 'rgba(28, 32, 46, 0.28)';
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 2, ts * 1.04, ts * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c4bfb4';
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 2, ts * 0.92, ts * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ringCol ?? '#60a5fa';
    ctx.globalAlpha = pulse;
    ctx.lineWidth = activeRune ? 2.0 : 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 2, ts * 0.76, ts * 0.36, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#d97706';
    ctx.fillRect(Math.round(cx - ts * 0.88), Math.round(groundY - 3), 5, 2);
    ctx.fillRect(Math.round(cx + ts * 0.88 - 5), Math.round(groundY - 3), 5, 2);
    ctx.fillRect(Math.round(cx - 1), Math.round(groundY - ts * 0.42), 2, 4);
    ctx.fillRect(Math.round(cx - 1), Math.round(groundY + ts * 0.34), 2, 4);
  } else if (theme === 'dunes_altar') {
    // Sun-carved sandstone solar dial & golden sunfire glyph ring
    ctx.fillStyle = 'rgba(120, 74, 24, 0.34)';
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 2, ts * 1.04, ts * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d4a362';
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 2, ts * 0.88, ts * 0.41, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ringCol ?? '#facc15';
    ctx.globalAlpha = pulse;
    ctx.lineWidth = activeRune ? 2.0 : 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 2, ts * 0.72, ts * 0.33, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  } else if (theme === 'frostpeak_altar') {
    // Glacial azure ice-crystal rune circle & frosted crystal shards
    ctx.fillStyle = 'rgba(24, 48, 72, 0.34)';
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 2, ts * 1.04, ts * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ringCol ?? '#67e8f9';
    ctx.globalAlpha = pulse;
    ctx.lineWidth = activeRune ? 2.0 : 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 2, ts * 0.82, ts * 0.38, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    for (const side of [-1, 1]) {
      const ix = Math.round(cx + side * ts * 0.76);
      const iy = Math.round(groundY - 11);
      ctx.fillStyle = INK;
      ctx.fillRect(ix - 2, iy - 1, 6, 11);
      ctx.fillStyle = ringCol ?? '#38bdf8';
      ctx.fillRect(ix - 1, iy, 4, 9);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(ix, iy + 1, 2, 5);
    }
  } else {
    // Guild Hall royal obsidian-and-gold master sigil ring
    ctx.fillStyle = 'rgba(24, 20, 38, 0.5)';
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 2, ts * 1.04, ts * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 2, ts * 0.9, ts * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = ringCol ?? '#a78bfa';
    ctx.globalAlpha = pulse;
    ctx.lineWidth = activeRune ? 2.0 : 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 2, ts * 0.7, ts * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Active elemental resonance expansion ring pulsing across the ground sigil during attunement!
  if (activeRune) {
    const wave = (now / 750) % 1;
    ctx.strokeStyle = activeRune.glowColor;
    ctx.globalAlpha = (1 - wave) * 0.65;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 2, ts * (0.42 + wave * 0.56), ts * (0.2 + wave * 0.24), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}

/**
 * Cast-Iron Ingot Mold Bench for Outdoor Quarry Forges (`starfall_quarry`, `ironpeak_forge`):
 * Heavy iron-bound oak casting stand with dual recessed cast-iron ingot channels seated at
 * exact height `groundY - 17/32 * ts` so molten crucible pours land directly INSIDE the molds!
 */
export function drawQuarryIngotMoldBench(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  groundY: number,
  ts: number,
  moltenColors: [string, string, string, string] | null,
  fillFrac: number,
  now: number
): void {
  ctx.save();
  const topY = Math.round(groundY - (17 / 32) * ts);
  const benchW = Math.max(18, Math.round(ts * 0.66));
  const benchH = Math.max(12, Math.round(groundY - topY));
  const bx = Math.round(centerX - benchW / 2);

  // Ground contact shadow
  ctx.fillStyle = 'rgba(18, 14, 10, 0.34)';
  ctx.beginPath();
  ctx.ellipse(centerX, groundY, benchW * 0.56, Math.max(3, ts * 0.12), 0, 0, Math.PI * 2);
  ctx.fill();

  // Dark ink frame + iron-banded oak support legs & lower cooling shelf
  ctx.fillStyle = INK;
  ctx.fillRect(bx - 1, topY - 1, benchW + 2, benchH + 2);
  ctx.fillStyle = '#4a2b16';
  ctx.fillRect(bx + 1, topY + 4, benchW - 2, Math.max(4, benchH - 4));
  ctx.fillStyle = '#6e4223';
  ctx.fillRect(bx + 2, topY + 5, 3, Math.max(3, benchH - 6));
  ctx.fillRect(bx + benchW - 5, topY + 5, 3, Math.max(3, benchH - 6));
  // Recessed interior shadow + cooled bronze bar resting on lower shelf
  ctx.fillStyle = '#29170b';
  ctx.fillRect(bx + 5, topY + 6, Math.max(4, benchW - 10), Math.max(3, benchH - 9));
  ctx.fillStyle = '#cd7f32';
  ctx.fillRect(bx + 6, groundY - 4, Math.max(4, Math.round(benchW * 0.34)), 2);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(bx + 6, groundY - 4, Math.max(3, Math.round(benchW * 0.24)), 1);

  // Heavy cast-iron casting slab top
  ctx.fillStyle = '#334155';
  ctx.fillRect(bx, topY, benchW, 5);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(bx + 1, topY, benchW - 2, 2);

  // Twin recessed cast-iron ingot mold channels
  const slotW = Math.max(5, Math.round((benchW - 7) / 2));
  const leftSlotX = bx + 2;
  const rightSlotX = bx + benchW - 2 - slotW;
  for (let s = 0; s < 2; s++) {
    const sx = s === 0 ? leftSlotX : rightSlotX;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(sx, topY + 1, slotW, 3);
    if (moltenColors && fillFrac > 0.02) {
      const slotFill = s === 0 ? Math.min(1, fillFrac * 1.35) : Math.max(0, Math.min(1, (fillFrac - 0.28) * 1.45));
      if (slotFill > 0.04) {
        const fw = Math.max(2, Math.round((slotW - 2) * slotFill));
        ctx.fillStyle = moltenColors[1];
        ctx.fillRect(sx + 1, topY + 1, fw, 2);
        ctx.fillStyle = Math.floor(now / 120 + s) % 2 === 0 ? moltenColors[3] : moltenColors[2];
        ctx.fillRect(sx + 1, topY + 1, Math.max(1, fw - 1), 1);
      }
    } else {
      // Subtle residual warm ember tint in resting iron channel
      ctx.fillStyle = '#334155';
      ctx.fillRect(sx + 1, topY + 2, slotW - 2, 1);
    }
  }

  ctx.restore();
}

/**
 * Live molten liquid fill & radiant shimmer overlay drawn directly inside any station's
 * cast-iron ingot mold cavities during `smelt_pour` (Blast Smelter & Indoor Grand Foundry).
 */
export function drawMoltenMoldGlowOverlay(
  ctx: CanvasRenderingContext2D,
  moldX: number,
  moldY: number,
  ts: number,
  moltenColors: [string, string, string, string],
  fillFrac: number,
  now: number
): void {
  if (fillFrac <= 0.02) return;
  ctx.save();
  const [mOut, mMid, mIn, mCore] = moltenColors;
  const w = Math.max(12, Math.round(ts * 0.44));
  const h = Math.max(3, Math.round(ts * 0.11));
  const pulse = 0.72 + 0.28 * Math.sin(now / 95);

  // Radiant pool halo right around the mold channels
  ctx.globalAlpha = 0.34 * Math.min(1, fillFrac * 1.4) * pulse;
  ctx.fillStyle = mMid;
  ctx.beginPath();
  ctx.ellipse(moldX, moldY, w * 0.75, h * 1.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Two bright glowing liquid ingot channels filling left-to-right!
  ctx.globalAlpha = 0.96;
  const slotW = Math.max(4, Math.round((w - 4) / 2));
  const fw1 = Math.max(2, Math.round(slotW * Math.min(1, fillFrac * 1.3)));
  const fw2 = Math.max(0, Math.round(slotW * Math.max(0, Math.min(1, (fillFrac - 0.3) * 1.45))));
  const lx = Math.round(moldX - w / 2 + 1);
  const rx = Math.round(moldX + 1);
  const sy = Math.round(moldY - h / 2);

  ctx.fillStyle = mOut;
  ctx.fillRect(lx, sy, fw1, h);
  ctx.fillStyle = mIn;
  ctx.fillRect(lx, sy, Math.max(1, fw1 - 1), Math.max(2, h - 1));
  ctx.fillStyle = mCore;
  ctx.fillRect(lx + 1, sy, Math.max(1, fw1 - 2), 1);

  if (fw2 > 0) {
    ctx.fillStyle = mOut;
    ctx.fillRect(rx, sy, fw2, h);
    ctx.fillStyle = mIn;
    ctx.fillRect(rx, sy, Math.max(1, fw2 - 1), Math.max(2, h - 1));
    ctx.fillStyle = mCore;
    ctx.fillRect(rx + 1, sy, Math.max(1, fw2 - 2), 1);
  }
  ctx.restore();
}

/**
 * Compact Armorer's Iron Riveting Stake / Mandrel Post for Outdoor Quarry Forges
 * (`starfall_quarry`, `ironpeak_forge`) seated at `cx + 0.96*ts`, top at `groundY - 20/32*ts`.
 */
export function drawQuarryArmorStake(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  groundY: number,
  ts: number,
  activePlateColor: string | null
): void {
  ctx.save();
  const topY = Math.round(groundY - (20 / 32) * ts);
  const stumpW = Math.max(10, Math.round(ts * 0.36));
  const stumpTopY = Math.round(groundY - (12 / 32) * ts);
  const stumpH = Math.max(8, Math.round(groundY - stumpTopY));
  const sx = Math.round(centerX - stumpW / 2);

  // Ground contact shadow
  ctx.fillStyle = 'rgba(18, 14, 10, 0.34)';
  ctx.beginPath();
  ctx.ellipse(centerX, groundY, stumpW * 0.62, Math.max(3, ts * 0.11), 0, 0, Math.PI * 2);
  ctx.fill();

  // Oak mandrel stump with forged iron hoop
  ctx.fillStyle = INK;
  ctx.fillRect(sx - 1, stumpTopY - 1, stumpW + 2, stumpH + 2);
  ctx.fillStyle = '#5c3419';
  ctx.fillRect(sx, stumpTopY, stumpW, stumpH);
  ctx.fillStyle = '#85542d';
  ctx.fillRect(sx + 1, stumpTopY + 1, Math.max(3, Math.round(stumpW * 0.55)), stumpH - 2);
  ctx.fillStyle = '#334155';
  ctx.fillRect(sx, stumpTopY + Math.round(stumpH * 0.45), stumpW, 2);

  // Forged iron T-shaped armorer's horn stake rising from center of stump
  const stemH = Math.max(4, stumpTopY - topY);
  ctx.fillStyle = INK;
  ctx.fillRect(Math.round(centerX - 3), topY + 2, 6, stemH);
  ctx.fillStyle = '#475569';
  ctx.fillRect(Math.round(centerX - 2), topY + 2, 4, stemH);
  // Curved steel stake arms
  ctx.fillStyle = INK;
  ctx.fillRect(Math.round(centerX - 8), topY - 1, 16, 5);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(Math.round(centerX - 7), topY, 14, 3);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(Math.round(centerX - 6), topY, 12, 1);

  // Curved metal armor plate draped on the mandrel when actively riveting!
  if (activePlateColor) {
    ctx.fillStyle = INK;
    ctx.fillRect(Math.round(centerX - 7), topY - 4, 14, 6);
    ctx.fillStyle = activePlateColor;
    ctx.fillRect(Math.round(centerX - 6), topY - 3, 12, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(centerX - 4), topY - 3, 6, 1);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(Math.round(centerX - 4), topY - 1, 2, 1);
    ctx.fillRect(Math.round(centerX + 2), topY - 1, 2, 1);
  }
  ctx.restore();
}

/**
 * Live Discipline-Shaped Glowing Workpiece drawn squarely ON TOP OF the horned anvil steel face
 * (`anvilX, anvilFaceY`) during `forge_hammer` / `armor_shape`, glowing white-hot on every strike!
 */
export function drawAnvilWorkpieceOverlay(
  ctx: CanvasRenderingContext2D,
  anvilX: number,
  anvilFaceY: number,
  ts: number,
  discipline: 'smelt' | 'blade' | 'armor' | 'bow_staff' | 'utility',
  moltenColors: [string, string, string, string],
  sheenColor: string,
  isStrike: boolean,
  now: number
): void {
  ctx.save();
  const [mOut, mMid, mIn, mCore] = moltenColors;
  const flicker = isStrike || Math.floor(now / 140) % 2 === 0;
  const ax = Math.round(anvilX);
  const ay = Math.round(anvilFaceY);

  // Soft radiant heat glow hugging the anvil top face
  ctx.globalAlpha = isStrike ? 0.52 : 0.3;
  ctx.fillStyle = mMid;
  ctx.beginPath();
  ctx.ellipse(ax, ay - 1, ts * 0.28, ts * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  if (discipline === 'blade') {
    // Tapered glowing forged blade blank resting horizontally across the anvil face
    ctx.fillStyle = INK;
    ctx.fillRect(ax - 8, ay - 4, 16, 5);
    ctx.fillStyle = mOut;
    ctx.fillRect(ax - 7, ay - 3, 14, 3);
    ctx.fillStyle = flicker ? mIn : mMid;
    ctx.fillRect(ax - 6, ay - 3, 11, 2);
    ctx.fillStyle = isStrike ? '#ffffff' : mCore;
    ctx.fillRect(ax - 4, ay - 3, 7, 1);
    // Pointed tip gleam on right edge
    ctx.fillStyle = sheenColor;
    ctx.fillRect(ax + 5, ay - 2, 2, 1);
  } else if (discipline === 'armor') {
    // Broad arched glowing breastplate / helm plate dished across the anvil face
    ctx.fillStyle = INK;
    ctx.fillRect(ax - 7, ay - 6, 14, 7);
    ctx.fillStyle = mOut;
    ctx.fillRect(ax - 6, ay - 5, 12, 5);
    ctx.fillStyle = flicker ? mIn : mMid;
    ctx.fillRect(ax - 5, ay - 5, 10, 3);
    ctx.fillStyle = isStrike ? '#ffffff' : mCore;
    ctx.fillRect(ax - 3, ay - 5, 6, 1);
  } else if (discipline === 'bow_staff') {
    // Long slender filigree metallic stave/limb band
    ctx.fillStyle = INK;
    ctx.fillRect(ax - 8, ay - 3, 16, 4);
    ctx.fillStyle = sheenColor;
    ctx.fillRect(ax - 7, ay - 2, 14, 2);
    ctx.fillStyle = flicker ? mCore : mIn;
    ctx.fillRect(ax - 5, ay - 2, 10, 1);
  } else {
    // Glowing beveled whetstone / rune charm / ingot billet
    ctx.fillStyle = INK;
    ctx.fillRect(ax - 6, ay - 5, 12, 6);
    ctx.fillStyle = mOut;
    ctx.fillRect(ax - 5, ay - 4, 10, 4);
    ctx.fillStyle = flicker ? mIn : mMid;
    ctx.fillRect(ax - 4, ay - 4, 8, 2);
    ctx.fillStyle = isStrike ? '#ffffff' : mCore;
    ctx.fillRect(ax - 2, ay - 4, 4, 1);
  }
  ctx.restore();
}

/**
 * Campfire Chopping Block / Prep Stump seated neatly beside every Tier 1 Wilderness Campfire
 * (`cx - 0.62*ts`) so raw fish prep, chopping, and slicing happen on real wood — never empty dirt!
 */
export function drawCampfirePrepBlock(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  groundY: number,
  ts: number,
  theme: KitchenStationTheme
): void {
  ctx.save();
  const w = Math.max(12, Math.round(ts * 0.44));
  const h = Math.max(8, Math.round(ts * 0.34));
  const bx = Math.round(centerX - w / 2);
  const by = Math.round(groundY - h);
  const barkDark = theme === 'wild_frostpeak' ? '#475569' : theme === 'wild_caldera' ? '#292524' : '#543218';
  const barkMid = theme === 'wild_frostpeak' ? '#64748b' : theme === 'wild_caldera' ? '#44403c' : '#7a4b26';
  const cutTop = theme === 'wild_frostpeak' ? '#cbd5e1' : theme === 'wild_caldera' ? '#78716c' : '#e6c38d';

  ctx.fillStyle = 'rgba(18, 14, 10, 0.34)';
  ctx.beginPath();
  ctx.ellipse(centerX, groundY, w * 0.56, Math.max(2, ts * 0.1), 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = INK;
  ctx.fillRect(bx - 1, by - 1, w + 2, h + 2);
  ctx.fillStyle = barkDark;
  ctx.fillRect(bx, by + 3, w, h - 3);
  ctx.fillStyle = barkMid;
  ctx.fillRect(bx + 1, by + 3, Math.max(3, Math.round(w * 0.55)), h - 4);
  // Smooth pale chopped top surface
  ctx.fillStyle = cutTop;
  ctx.fillRect(bx, by, w, 4);
  ctx.fillStyle = '#ffffff';
  ctx.globalAlpha = 0.28;
  ctx.fillRect(bx + 1, by, w - 2, 1);
  ctx.restore();
}

/**
 * Compact Side Serving Shelf attached to the right flank (`cx + 0.94*ts`) of compact Field Kitchens
 * (`field_kitchen`) so final plating reveals rest cleanly over real oak & ceramic platter!
 */
export function drawCompactKitchenServingShelf(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  groundY: number,
  ts: number
): void {
  ctx.save();
  const topY = Math.round(groundY - (18 / 32) * ts);
  const w = Math.max(12, Math.round(ts * 0.42));
  const h = Math.max(12, Math.round(groundY - topY));
  const sx = Math.round(centerX - w / 2);

  ctx.fillStyle = 'rgba(18, 14, 10, 0.3)';
  ctx.beginPath();
  ctx.ellipse(centerX, groundY, w * 0.56, Math.max(2, ts * 0.1), 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = INK;
  ctx.fillRect(sx - 1, topY - 1, w + 2, h + 2);
  ctx.fillStyle = '#5c361a';
  ctx.fillRect(sx, topY + 4, w, Math.max(4, h - 4));
  ctx.fillStyle = '#7a4b26';
  ctx.fillRect(sx + 1, topY + 5, w - 2, Math.max(3, h - 7));
  // Oak serving ledge top
  ctx.fillStyle = '#c99254';
  ctx.fillRect(sx, topY, w, 4);
  ctx.fillStyle = '#e2b67d';
  ctx.fillRect(sx + 1, topY, w - 2, 1);
  // Clean ceramic serving platter + tiny brass service bell
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(sx + 2, topY - 2, Math.max(4, w - 6), 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(sx + 3, topY - 2, Math.max(2, w - 8), 1);
  ctx.fillStyle = '#eab308';
  ctx.fillRect(sx + w - 3, topY - 3, 2, 3);
  ctx.restore();
}

