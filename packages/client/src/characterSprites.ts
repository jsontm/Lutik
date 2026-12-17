import type { CharacterCosmetics, ClassId, EquipmentMap, EquippedAppearance } from '@lutik/shared';
import { applyPixelOutline, makeCanvas, px } from './pixelArt';

export type CharacterPose =
  | 'idle'
  | 'strideL'
  | 'pass'
  | 'strideR'
  | 'attack'
  | 'block'
  | 'float0'
  | 'float1'
  | 'windup_fore'
  | 'slash_mid_fore'
  | 'slash_fore'
  | 'windup_back'
  | 'slash_mid_back'
  | 'slash_back'
  | 'poke_coil'
  | 'poke_thrust'
  | 'bonk_leap'
  | 'bonk_slam'
  | 'spin_back'
  | 'circle_salute'
  | 'circle_plunge'
  | 'focus_stance'
  | 'bow_draw'
  | 'bow_release'
  | 'mage_cast_l'
  | 'mage_cast_r'
  | 'mage_channel';

const SPRITE_SIZE = 48;

interface PoseMetrics {
  dip: number;
  shiftX: number;
  twist: number;
  capeFlare: number;
  isAttackPose: boolean;
  isWideLunge: boolean;
  isDeepPoke: boolean;
  isCrouch: boolean;
  isKneel: boolean;
  isLeap: boolean;
  isBackView: boolean;
  isTwoHand: boolean;
  armBehind: boolean;
  shieldPos: 'side' | 'front' | 'back';
  weaponAngleDeg: number;
  weaponGlint: boolean;
}

function getPoseMetrics(pose: CharacterPose): PoseMetrics {
  switch (pose) {
    case 'windup_fore':
      return {
        dip: 1,
        shiftX: -2,
        twist: -1,
        capeFlare: 1,
        isAttackPose: true,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: true,
        shieldPos: 'front',
        weaponAngleDeg: -132,
        weaponGlint: true
      };
    case 'slash_mid_fore':
      return {
        dip: 0,
        shiftX: 2,
        twist: 2,
        capeFlare: 5,
        isAttackPose: true,
        isWideLunge: true,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'side',
        weaponAngleDeg: -24,
        weaponGlint: true
      };
    case 'slash_fore':
      return {
        dip: 1,
        shiftX: 2,
        twist: 2,
        capeFlare: 4,
        isAttackPose: true,
        isWideLunge: true,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'side',
        weaponAngleDeg: 32,
        weaponGlint: false
      };
    case 'windup_back':
      return {
        dip: 2,
        shiftX: -2,
        twist: -1,
        capeFlare: 1,
        isAttackPose: true,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: true,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'front',
        weaponAngleDeg: 62,
        weaponGlint: true
      };
    case 'slash_mid_back':
      return {
        dip: 0,
        shiftX: 2,
        twist: 1,
        capeFlare: 5,
        isAttackPose: true,
        isWideLunge: true,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'side',
        weaponAngleDeg: -8,
        weaponGlint: true
      };
    case 'slash_back':
      return {
        dip: -1,
        shiftX: 2,
        twist: -1,
        capeFlare: 4,
        isAttackPose: true,
        isWideLunge: true,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'side',
        weaponAngleDeg: -60,
        weaponGlint: true
      };
    case 'poke_coil':
      return {
        dip: 2,
        shiftX: -2,
        twist: -1,
        capeFlare: 1,
        isAttackPose: true,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: true,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'front',
        weaponAngleDeg: 0,
        weaponGlint: true
      };
    case 'poke_thrust':
      return {
        dip: 2,
        shiftX: 3,
        twist: 2,
        capeFlare: 5,
        isAttackPose: true,
        isWideLunge: false,
        isDeepPoke: true,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'side',
        weaponAngleDeg: 0,
        weaponGlint: true
      };
    case 'bonk_leap':
      return {
        dip: -3,
        shiftX: 0,
        twist: 0,
        capeFlare: 4,
        isAttackPose: true,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: true,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: -120,
        weaponGlint: true
      };
    case 'bonk_slam':
      return {
        dip: 3,
        shiftX: 2,
        twist: 1,
        capeFlare: 5,
        isAttackPose: true,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: true,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 34,
        weaponGlint: true
      };
    case 'spin_back':
      return {
        dip: 1,
        shiftX: 0,
        twist: 0,
        capeFlare: 4,
        isAttackPose: true,
        isWideLunge: true,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: true,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 4,
        weaponGlint: false
      };
    case 'circle_salute':
      return {
        dip: 0,
        shiftX: 0,
        twist: 0,
        capeFlare: 1,
        isAttackPose: true,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: -90,
        weaponGlint: true
      };
    case 'circle_plunge':
      return {
        dip: 3,
        shiftX: 0,
        twist: 0,
        capeFlare: 2,
        isAttackPose: true,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: true,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 90,
        weaponGlint: true
      };
    case 'focus_stance':
      return {
        dip: 3,
        shiftX: 0,
        twist: 0,
        capeFlare: 2,
        isAttackPose: true,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: true,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'side',
        weaponAngleDeg: -20,
        weaponGlint: true
      };
    case 'bow_draw':
      return {
        dip: 1,
        shiftX: -1,
        twist: 0,
        capeFlare: 1,
        isAttackPose: true,
        isWideLunge: true,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'side',
        weaponAngleDeg: 0,
        weaponGlint: true
      };
    case 'bow_release':
      return {
        dip: 0,
        shiftX: 1,
        twist: 1,
        capeFlare: 3,
        isAttackPose: true,
        isWideLunge: true,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'side',
        weaponAngleDeg: 0,
        weaponGlint: false
      };
    case 'mage_cast_l':
      return {
        dip: 0,
        shiftX: 1,
        twist: 1,
        capeFlare: 2,
        isAttackPose: true,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'side',
        weaponAngleDeg: 14,
        weaponGlint: true
      };
    case 'mage_cast_r':
      return {
        dip: -1,
        shiftX: 1,
        twist: -1,
        capeFlare: 2,
        isAttackPose: true,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'side',
        weaponAngleDeg: -36,
        weaponGlint: true
      };
    case 'mage_channel':
      return {
        dip: -2,
        shiftX: 0,
        twist: 0,
        capeFlare: 3,
        isAttackPose: true,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'side',
        weaponAngleDeg: -85,
        weaponGlint: true
      };
    case 'attack':
      return {
        dip: 1,
        shiftX: 1,
        twist: 1,
        capeFlare: 3,
        isAttackPose: true,
        isWideLunge: true,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'side',
        weaponAngleDeg: 4,
        weaponGlint: false
      };
    case 'block':
      return {
        dip: 1,
        shiftX: -1,
        twist: -1,
        capeFlare: 0,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: true,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'front',
        weaponAngleDeg: -68,
        weaponGlint: false
      };
    case 'strideL':
    case 'strideR':
      return {
        dip: 1,
        shiftX: 0,
        twist: 0,
        capeFlare: 2,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'side',
        weaponAngleDeg: -64,
        weaponGlint: false
      };
    default:
      return {
        dip: 0,
        shiftX: 0,
        twist: 0,
        capeFlare: 0,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'side',
        weaponAngleDeg: -66,
        weaponGlint: false
      };
  }
}

export function equipmentMapToAppearance(equipment: EquipmentMap): EquippedAppearance {
  return {
    weapon: equipment.weapon?.templateId,
    offhand: equipment.offhand?.templateId,
    armor: equipment.armor?.templateId,
    helm: equipment.helm?.templateId,
    boots: equipment.boots?.templateId,
    ring: equipment.ring?.templateId,
    cape: equipment.cape?.templateId,
    gloves: equipment.gloves?.templateId,
    amulet: equipment.amulet?.templateId
  };
}

export function getShowcaseAppearance(classId: ClassId): EquippedAppearance {
  if (classId === 'knight') {
    return { weapon: 'iron_runeblade', offhand: 'aegis_kite', armor: 'squire_hauberk', helm: 'iron_coif' };
  }
  if (classId === 'wizard') {
    return { weapon: 'apprentice_staff', armor: 'initiate_robe' };
  }
  return { weapon: 'ashwood_bow', armor: 'scout_jerkin' };
}

function shadeHex(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

/**
 * Painterly block-bit primitive matching Valenhold's 16-bit world art style:
 * uses a rich tinted shadow seam internally (instead of harsh black inner boxes)
 * with top-left daylight highlight & bottom bevel, while applyPixelOutline()
 * wraps the whole hero in one crisp #1c140f outer silhouette!
 */
function box(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  hi: string | null,
  dark: string | null,
  _outline = '#1c140f'
): void {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iw = Math.round(w);
  const ih = Math.round(h);
  const seam = dark ? shadeHex(dark, 0.72) : shadeHex(fill, 0.56);
  px(ctx, ix, iy, seam, iw, ih);
  if (iw > 2 && ih > 2) {
    px(ctx, ix + 1, iy + 1, fill, iw - 2, ih - 2);
    if (hi) px(ctx, ix + 1, iy + 1, hi, Math.max(1, iw - 3), 1);
    if (dark) px(ctx, ix + 1, iy + ih - 2, dark, iw - 2, 1);
  } else if (iw === 2 && ih > 2) {
    px(ctx, ix, iy + 1, fill, 1, ih - 2);
  }
}

function pxLine(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  col: string
): void {
  let ax = Math.round(x0);
  let ay = Math.round(y0);
  const bx = Math.round(x1);
  const by = Math.round(y1);
  const dx = Math.abs(bx - ax);
  const dy = Math.abs(by - ay);
  const sx = ax < bx ? 1 : -1;
  const sy = ay < by ? 1 : -1;
  let err = dx - dy;
  ctx.fillStyle = col;
  while (true) {
    ctx.fillRect(ax, ay, 1, 1);
    if (ax === bx && ay === by) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      ax += sx;
    }
    if (e2 < dx) {
      err += dx;
      ay += sy;
    }
  }
}

interface ArmorStyle {
  armM: string;
  armH: string;
  armD: string;
  armBack: string;
  cuff: string;
  handM: string;
  handH: string;
  handD: string;
  pauldronM?: string;
  pauldronH?: string;
  pauldronD?: string;
  pauldronW?: string;
  pauldronBack?: string;
  outline: string;
}

function getArmorStyle(
  classId: ClassId,
  armor: string | undefined,
  gloves: string | undefined,
  outline: string
): ArmorStyle {
  const customCuff =
    gloves === 'astral_gloves'
      ? '#7dd3fc'
      : gloves === 'crypt_gauntlets'
        ? '#f59e0b'
        : gloves === 'woodsman_grips'
          ? '#6ee787'
          : gloves
            ? '#e5b94c'
            : null;

  if (armor === 'squire_hauberk') {
    return {
      armM: '#cfd9e8',
      armH: '#f0f6ff',
      armD: '#8a99b3',
      armBack: '#9baac2',
      cuff: customCuff ?? '#eab844',
      handM: '#e8effa',
      handH: '#ffffff',
      handD: '#8a99b3',
      pauldronM: '#eab844',
      pauldronH: '#fde68a',
      pauldronD: '#9c6e18',
      pauldronW: '#fffbeb',
      pauldronBack: '#c79228',
      outline
    };
  }
  if (armor === 'warden_plate') {
    return {
      armM: '#34384a',
      armH: '#5b637e',
      armD: '#1d202b',
      armBack: '#262936',
      cuff: customCuff ?? '#f5c44d',
      handM: '#4f5770',
      handH: '#fae084',
      handD: '#1d202b',
      pauldronM: '#d49b28',
      pauldronH: '#fae084',
      pauldronD: '#78510f',
      pauldronW: '#fff7cc',
      pauldronBack: '#ab7918',
      outline
    };
  }
  if (armor === 'initiate_robe') {
    return {
      armM: '#2d62a3',
      armH: '#5596e6',
      armD: '#1b3d69',
      armBack: '#224c80',
      cuff: customCuff ?? '#f5d269',
      handM: '#f2cca8',
      handH: '#ffe5cc',
      handD: '#b88560',
      pauldronM: '#356eb3',
      pauldronH: '#64a6f0',
      pauldronD: '#eab844',
      pauldronW: '#fff4c2',
      pauldronBack: '#27548a',
      outline
    };
  }
  if (armor === 'scout_jerkin') {
    return {
      armM: '#855834',
      armH: '#b37d4f',
      armD: '#52331b',
      armBack: '#2d7540',
      cuff: customCuff ?? '#f0c654',
      handM: classId === 'ranger' ? '#fef3c7' : '#f0c8a4',
      handH: '#ffffff',
      handD: '#b5845d',
      pauldronM: '#2d7540',
      pauldronH: '#4da864',
      pauldronD: '#1b4a28',
      pauldronW: '#86efac',
      pauldronBack: '#225930',
      outline
    };
  }
  return {
    armM: '#8c7963',
    armH: '#b5a088',
    armD: '#5c4e3e',
    armBack: '#70604e',
    cuff: customCuff ?? '#b09368',
    handM: '#ecc39e',
    handH: '#ffe3c7',
    handD: '#b5845d',
    outline
  };
}

function drawPauldron(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  style: ArmorStyle,
  front: boolean
): void {
  if (!style.pauldronM) return;
  const m = front ? style.pauldronM : (style.pauldronBack ?? style.pauldronM);
  const h = front ? (style.pauldronH ?? m) : style.pauldronM;
  const d = style.pauldronD ?? style.outline;
  const ix = Math.round(x);
  const iy = Math.round(y);
  px(ctx, ix, iy + 1, style.outline, 6, 4);
  px(ctx, ix + 1, iy, style.outline, 4, 5);
  px(ctx, ix + 1, iy + 1, m, 4, 3);
  px(ctx, ix + 1, iy + 1, h, 3, 1);
  px(ctx, ix + 1, iy + 3, d, 4, 1);
  if (front && style.pauldronW) {
    px(ctx, ix + 2, iy + 2, style.pauldronW, 1, 1);
  }
}

function drawLegsAndBoots(
  ctx: CanvasRenderingContext2D,
  classId: ClassId,
  pose: CharacterPose,
  cx: number,
  cy: number,
  armor: string | undefined,
  boots: string | undefined,
  outline: string
): void {
  const pm = getPoseMetrics(pose);
  const hipY = cy + 12;

  // Wizard wearing robe levitates effortlessly with swaying gold-hemmed skirt + glowing hover motes!
  if (classId === 'wizard' && armor === 'initiate_robe') {
    const sw =
      pose === 'float1' || pose === 'strideR' || pose === 'mage_cast_r'
        ? -1
        : pose === 'mage_cast_l'
          ? 2
          : pose === 'strideL'
            ? 1
            : 0;
    px(ctx, cx - 7, cy + 10, outline, 14, 11);
    px(ctx, cx - 6 + sw, cy + 11, '#2d62a3', 12, 9);
    px(ctx, cx - 5 + sw, cy + 11, '#5596e6', 4, 8);
    px(ctx, cx + 3 + sw, cy + 11, '#1b3d69', 3, 8);
    px(ctx, cx - 6 + sw, cy + 19, '#f5d269', 12, 1);
    // Subtle arcane hover motes beneath hem
    px(ctx, cx - 4 + sw, cy + 22, '#38bdf8', 2, 1);
    px(ctx, cx + 3 + sw, cy + 23, '#fef08a', 2, 1);
    if (boots === 'strider_boots') {
      box(ctx, cx - 5, cy + 20, 4, 4, '#445e4b', '#f5d269', '#2b3d30', outline);
      box(ctx, cx + 1, cy + 20, 4, 4, '#445e4b', '#f5d269', '#2b3d30', outline);
    }
    return;
  }

  // Leg palette follows equipped chest armor
  let legM = '#756453';
  let legH = '#96826d';
  let legD = '#4a3f34';
  let legBack = '#5c4e40';
  let kneeTrim: string | null = null;
  if (armor === 'squire_hauberk') {
    legM = '#cfd9e8';
    legH = '#f0f6ff';
    legD = '#8a99b3';
    legBack = '#9baac2';
    kneeTrim = '#eab844';
  } else if (armor === 'warden_plate') {
    legM = '#34384a';
    legH = '#5b637e';
    legD = '#1d202b';
    legBack = '#262936';
    kneeTrim = '#f5c44d';
  } else if (armor === 'initiate_robe') {
    legM = '#2d62a3';
    legH = '#5596e6';
    legD = '#1b3d69';
    legBack = '#214878';
  } else if (armor === 'scout_jerkin') {
    legM = '#635143';
    legH = '#826b58';
    legD = '#3d3128';
    legBack = '#4a3d33';
  }

  const isStrider = boots === 'strider_boots';
  const bootM = isStrider ? '#45664e' : '#573b26';
  const bootH = isStrider ? '#fde047' : '#80593c';
  const bootD = isStrider ? '#2a4030' : '#301f13';
  const bootCuff = isStrider ? '#fde047' : armor === 'scout_jerkin' ? '#eab844' : null;

  if (pm.isLeap) {
    // Airborne tucked boots for Bonk leap!
    box(ctx, cx - 7, hipY - 1, 5, 5, legBack, null, legD, outline);
    box(ctx, cx - 9, hipY + 3, 6, 4, bootM, bootH, bootD, outline);
    box(ctx, cx + 2, hipY - 2, 5, 5, legM, legH, legD, outline);
    box(ctx, cx + 3, hipY + 2, 6, 4, bootM, bootH, bootD, outline);
  } else if (pm.isKneel) {
    // Grounded heroic knee-drop stance for Circle Plunge, Bonk Slam, & Bowman Focus!
    box(ctx, cx - 9, hipY + 2, 7, 5, legBack, null, legD, outline);
    box(ctx, cx - 11, hipY + 4, 5, 4, bootM, bootH, bootD, outline);
    box(ctx, cx + 3, hipY, 6, 5, legM, legH, legD, outline);
    if (kneeTrim) px(ctx, cx + 5, hipY + 1, kneeTrim, 3, 2);
    box(ctx, cx + 4, hipY + 3, 6, 5, bootM, bootH, bootD, outline);
    if (bootCuff) px(ctx, cx + 5, hipY + 4, bootCuff, 3, 1);
  } else if (pm.isDeepPoke) {
    // Full fencer thrust stance!
    box(ctx, cx - 12, hipY + 2, 7, 5, legBack, null, legD, outline);
    box(ctx, cx - 14, hipY + 5, 6, 4, bootM, bootH, bootD, outline);
    box(ctx, cx + 4, hipY, 6, 6, legM, legH, legD, outline);
    if (kneeTrim) px(ctx, cx + 6, hipY + 2, kneeTrim, 3, 2);
    box(ctx, cx + 6, hipY + 4, 7, 5, bootM, bootH, bootD, outline);
  } else if (pm.isWideLunge) {
    // Wide, steady combat lunge / archery brace stance!
    box(ctx, cx - 9, hipY + 1, 5, 6, legBack, null, legD, outline);
    box(ctx, cx - 10, hipY + 5, 6, 5, bootM, bootH, bootD, outline);
    box(ctx, cx + 3, hipY, 5, 7, legM, legH, legD, outline);
    if (kneeTrim) px(ctx, cx + 4, hipY + 2, kneeTrim, 3, 2);
    box(ctx, cx + 4, hipY + 5, 6, 5, bootM, bootH, bootD, outline);
    if (bootCuff) px(ctx, cx + 5, hipY + 6, bootCuff, 3, 1);
  } else if (pm.isCrouch || pose === 'windup_fore') {
    // Braced coil / defensive block stance
    box(ctx, cx - 7, hipY, 5, 7, legBack, null, legD, outline);
    box(ctx, cx - 8, hipY + 5, 6, 5, bootM, bootH, bootD, outline);
    box(ctx, cx + 2, hipY, 5, 7, legM, legH, legD, outline);
    if (kneeTrim) px(ctx, cx + 3, hipY + 2, kneeTrim, 3, 2);
    box(ctx, cx + 3, hipY + 5, 6, 5, bootM, bootH, bootD, outline);
  } else if (pose === 'strideL') {
    // True alternating gait (Left/far leg forward & planted; Right/near leg pushing back with lifted heel!)
    box(ctx, cx + 2, hipY, 5, 6, legBack, null, legD, outline);
    box(ctx, cx + 2, hipY + 5, 6, 5, bootM, bootH, bootD, outline);
    box(ctx, cx - 5, hipY, 5, 6, legM, legH, legD, outline);
    if (kneeTrim) px(ctx, cx - 4, hipY + 2, kneeTrim, 3, 2);
    box(ctx, cx - 7, hipY + 3, 6, 5, bootM, bootH, bootD, outline);
    if (bootCuff) px(ctx, cx - 6, hipY + 4, bootCuff, 3, 1);
  } else if (pose === 'strideR') {
    // Opposite stride (Right/near leg drives forward & planted; Left/far leg pushing back with lifted heel!)
    box(ctx, cx - 6, hipY, 5, 6, legBack, null, legD, outline);
    box(ctx, cx - 8, hipY + 3, 6, 5, bootM, bootH, bootD, outline);
    box(ctx, cx + 2, hipY, 5, 7, legM, legH, legD, outline);
    if (kneeTrim) px(ctx, cx + 3, hipY + 2, kneeTrim, 3, 2);
    box(ctx, cx + 3, hipY + 5, 6, 5, bootM, bootH, bootD, outline);
    if (bootCuff) px(ctx, cx + 4, hipY + 6, bootCuff, 3, 1);
  } else if (pose === 'pass') {
    // Upright passing beat: standing leg anchored straight beneath hip, passing boot tucked & lifted cleanly!
    box(ctx, cx + 1, hipY, 5, 5, legBack, null, legD, outline);
    box(ctx, cx + 1, hipY + 3, 5, 5, bootM, bootH, bootD, outline);
    box(ctx, cx - 2, hipY, 5, 7, legM, legH, legD, outline);
    if (kneeTrim) px(ctx, cx - 1, hipY + 2, kneeTrim, 3, 2);
    box(ctx, cx - 2, hipY + 5, 6, 5, bootM, bootH, bootD, outline);
    if (bootCuff) px(ctx, cx - 1, hipY + 6, bootCuff, 3, 1);
  } else {
    // Crisp heroic standing idle
    box(ctx, cx - 6, hipY, 5, 7, legBack, null, legD, outline);
    box(ctx, cx - 7, hipY + 5, 6, 5, bootM, bootH, bootD, outline);
    box(ctx, cx + 1, hipY, 5, 7, legM, legH, legD, outline);
    if (kneeTrim) px(ctx, cx + 2, hipY + 2, kneeTrim, 3, 2);
    box(ctx, cx + 1, hipY + 5, 6, 5, bootM, bootH, bootD, outline);
    if (bootCuff) px(ctx, cx + 2, hipY + 6, bootCuff, 3, 1);
  }
}

function drawBackArm(
  ctx: CanvasRenderingContext2D,
  pose: CharacterPose,
  shBX: number,
  shY: number,
  style: ArmorStyle,
  isBowHero: boolean
): void {
  const o = style.outline;
  if (isBowHero && (pose === 'bow_draw' || pose === 'bow_release' || pose === 'focus_stance')) {
    // Drawn on top after bowstring for unmistakable archery silhouette!
    return;
  }
  if (pose === 'bonk_leap') {
    box(ctx, shBX, shY - 6, 4, 7, style.armBack, style.armH, style.armD, o);
    box(ctx, shBX + 1, shY - 10, 5, 5, style.armBack, style.armH, style.armD, o);
    box(ctx, shBX + 3, shY - 11, 4, 4, style.handM, style.handH, style.handD, o);
    return;
  }
  if (pose === 'bonk_slam') {
    box(ctx, shBX + 1, shY + 1, 5, 5, style.armBack, null, style.armD, o);
    box(ctx, shBX + 4, shY + 4, 6, 4, style.armBack, null, style.armD, o);
    return;
  }
  if (pose === 'circle_salute') {
    box(ctx, shBX + 1, shY + 1, 5, 4, style.armBack, style.armH, style.armD, o);
    box(ctx, shBX + 4, shY + 2, 5, 4, style.armM, style.armH, style.armD, o);
    return;
  }
  if (pose === 'circle_plunge') {
    box(ctx, shBX + 1, shY + 2, 5, 5, style.armBack, style.armH, style.armD, o);
    box(ctx, shBX + 4, shY + 5, 5, 4, style.armM, style.armH, style.armD, o);
    return;
  }
  if (pose === 'mage_cast_r' || pose === 'mage_channel') {
    // Raised free casting arm sparkling with arcane energy!
    box(ctx, shBX - 3, shY - 4, 5, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shBX - 5, shY - 7, 4, 4, style.handM, style.handH, style.handD, o);
    px(ctx, shBX - 5, shY - 10, '#7dd3fc', 3, 3);
    px(ctx, shBX - 4, shY - 9, '#ffffff', 1, 1);
    return;
  }
  if (pose === 'spin_back') {
    box(ctx, shBX - 5, shY + 2, 6, 4, style.armBack, null, style.armD, o);
    return;
  }
  // Standard poised rear / shield arm
  box(ctx, shBX - 2, shY + 2, 4, 6, style.armBack, null, style.armD, o);
  box(ctx, shBX - 2, shY + 6, 4, 4, style.handM, style.handH, style.handD, o);
}

function drawFrontWeaponArm(
  ctx: CanvasRenderingContext2D,
  pose: CharacterPose,
  shFX: number,
  shY: number,
  style: ArmorStyle,
  isBowHero: boolean,
  swordBob: number
): { hx: number; hy: number } {
  const o = style.outline;

  // High-contrast straight archery bow-arm for Bowman poses!
  if (isBowHero && (pose === 'bow_draw' || pose === 'bow_release' || pose === 'focus_stance')) {
    box(ctx, shFX - 1, shY, 6, 4, style.pauldronM ?? style.armM, style.pauldronH ?? style.armH, style.armD, o);
    box(ctx, shFX + 3, shY, 6, 4, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 6, shY + 1, style.cuff, 1, 2);
    box(ctx, shFX + 7, shY, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 9, hy: shY + 2 };
  }

  if (pose === 'windup_fore') {
    box(ctx, shFX - 3, shY - 3, 5, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 6, shY - 7, 5, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 7, shY - 9, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX - 5, hy: shY - 7 };
  }
  if (pose === 'slash_mid_fore') {
    box(ctx, shFX, shY - 1, 6, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 5, shY - 2, 6, 4, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 8, shY - 1, style.cuff, 1, 2);
    box(ctx, shFX + 9, shY - 2, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 11, hy: shY };
  }
  if (pose === 'slash_fore') {
    box(ctx, shFX, shY + 1, 6, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 4, shY + 3, 6, 4, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 7, shY + 4, style.cuff, 1, 2);
    box(ctx, shFX + 8, shY + 4, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 10, hy: shY + 6 };
  }
  if (pose === 'windup_back') {
    box(ctx, shFX - 4, shY + 2, 5, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 6, shY + 5, 5, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 3, shY + 6, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX - 1, hy: shY + 8 };
  }
  if (pose === 'slash_mid_back') {
    box(ctx, shFX, shY, 6, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 5, shY - 1, 6, 4, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 8, shY, style.cuff, 1, 2);
    box(ctx, shFX + 9, shY - 1, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 11, hy: shY + 1 };
  }
  if (pose === 'slash_back') {
    box(ctx, shFX, shY - 3, 6, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 4, shY - 6, 5, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 7, shY - 8, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 9, hy: shY - 6 };
  }
  if (pose === 'poke_coil') {
    box(ctx, shFX - 4, shY + 1, 5, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 6, shY + 3, 6, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 2, shY + 3, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX, hy: shY + 5 };
  }
  if (pose === 'poke_thrust' || pose === 'spin_back') {
    box(ctx, shFX, shY + 1, 6, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 5, shY + 1, 6, 4, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 9, shY + 2, style.cuff, 1, 2);
    box(ctx, shFX + 10, shY + 1, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 12, hy: shY + 3 };
  }
  if (pose === 'bonk_leap') {
    box(ctx, shFX - 1, shY - 6, 4, 7, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 3, shY - 10, 5, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 4, shY - 11, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX - 2, hy: shY - 9 };
  }
  if (pose === 'bonk_slam') {
    box(ctx, shFX, shY + 1, 5, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 3, shY + 4, 6, 4, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 6, shY + 5, style.cuff, 1, 2);
    box(ctx, shFX + 7, shY + 5, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 9, hy: shY + 7 };
  }
  if (pose === 'circle_salute') {
    box(ctx, shFX - 3, shY + 1, 5, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 7, shY + 2, 5, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX - 5, hy: shY + 4 };
  }
  if (pose === 'circle_plunge') {
    box(ctx, shFX - 3, shY + 2, 5, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 7, shY + 5, 5, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX - 5, hy: shY + 7 };
  }
  if (pose === 'mage_cast_l') {
    box(ctx, shFX, shY + 1, 6, 4, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 4, shY + 2, style.cuff, 1, 2);
    box(ctx, shFX + 5, shY + 1, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 7, hy: shY + 3 };
  }
  if (pose === 'mage_cast_r' || pose === 'mage_channel') {
    box(ctx, shFX, shY - 4, 6, 4, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 4, shY - 3, style.cuff, 1, 2);
    box(ctx, shFX + 5, shY - 5, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 7, hy: shY - 3 };
  }
  if (pose === 'attack') {
    box(ctx, shFX, shY + 1, 6, 4, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 4, shY + 2, style.cuff, 1, 2);
    box(ctx, shFX + 5, shY + 1, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 7, hy: shY + 3 };
  }

  // Standard heroic medium sculpted guard arm emerging cleanly under front pauldron (with gentle natural walk swing!)
  const swingX = pose === 'strideL' ? 1 : pose === 'strideR' ? -1 : 0;
  box(ctx, shFX - 1 + swingX, shY + 1, 4, 6, style.armM, style.armH, style.armD, o);
  box(ctx, shFX + 1 + swingX, shY + 4 + swordBob, 6, 4, style.armM, style.armH, style.armD, o);
  px(ctx, shFX + 4 + swingX, shY + 5 + swordBob, style.cuff, 1, 2);
  box(ctx, shFX + 5 + swingX, shY + 4 + swordBob, 4, 4, style.handM, style.handH, style.handD, o);
  return { hx: shFX + 7 + swingX, hy: shY + 5 + swordBob };
}

function drawBowDrawingArmForeground(
  ctx: CanvasRenderingContext2D,
  pose: CharacterPose,
  cx: number,
  cy: number,
  style: ArmorStyle
): void {
  const o = style.outline;
  if (pose === 'bow_draw' || pose === 'focus_stance') {
    // High-contrast archer elbow + bright cream shooting glove anchored cleanly on the bowstring!
    box(ctx, cx - 8, cy + 1, 5, 4, style.pauldronM ?? style.armM, style.pauldronH ?? style.armH, style.armD, o);
    box(ctx, cx - 5, cy + 1, 6, 4, style.armM, style.armH, style.armD, o);
    px(ctx, cx - 1, cy + 2, style.cuff, 1, 2);
    box(ctx, cx - 2, cy + 1, 4, 4, '#fef3c7', '#ffffff', '#b5845d', o);
  } else if (pose === 'bow_release') {
    // Crisp release follow-through: shooting hand snaps back behind the hood!
    box(ctx, cx - 8, cy + 1, 6, 4, style.pauldronM ?? style.armM, style.pauldronH ?? style.armH, style.armD, o);
    box(ctx, cx - 11, cy - 2, 5, 4, style.armM, style.armH, style.armD, o);
    box(ctx, cx - 12, cy - 3, 4, 4, '#fef3c7', '#ffffff', '#b5845d', o);
  }
}

function drawTorso(
  ctx: CanvasRenderingContext2D,
  classId: ClassId,
  pose: CharacterPose,
  cx: number,
  cy: number,
  armor: string | undefined,
  amulet: string | undefined,
  outline: string
): void {
  const pm = getPoseMetrics(pose);
  const tw = pm.twist;

  if (armor === 'squire_hauberk') {
    // Sculpted Knight steel breastplate yoke, royal-blue tabard, gold heraldic cross & segmented tassets!
    px(ctx, cx - 6, cy, outline, 12, 12);
    px(ctx, cx - 5, cy + 1, '#3b5c8c', 10, 10);
    px(ctx, cx - 4, cy + 1, '#5882bd', 5, 6);
    px(ctx, cx - 5, cy + 1, '#cfd9e8', 10, 3);
    px(ctx, cx - 4, cy + 1, '#f0f6ff', 6, 1);
    if (!pm.isBackView) {
      px(ctx, cx - 2 + tw, cy + 5, '#fde68a', 5, 1);
      px(ctx, cx + tw, cy + 3, '#fde68a', 1, 5);
    }
    px(ctx, cx - 5, cy + 9, '#4a301e', 10, 2);
    if (!pm.isBackView) px(ctx, cx - 1 + tw, cy + 9, '#eab844', 3, 2);
    box(ctx, cx - 6, cy + 11, 6, 3, '#cfd9e8', '#f0f6ff', '#8a99b3', outline);
    box(ctx, cx, cy + 11, 6, 3, '#cfd9e8', '#f0f6ff', '#8a99b3', outline);
  } else if (armor === 'warden_plate') {
    // Obsidian dark-steel layered breastplate with glowing ember core & burnished gold tassets!
    px(ctx, cx - 6, cy, outline, 12, 12);
    px(ctx, cx - 5, cy + 1, '#2b2e3d', 10, 10);
    px(ctx, cx - 4, cy + 1, '#4c536e', 5, 6);
    px(ctx, cx - 5, cy + 1, '#d49b28', 10, 2);
    px(ctx, cx - 4, cy + 1, '#fae084', 6, 1);
    if (!pm.isBackView) {
      px(ctx, cx - 2 + tw, cy + 4, '#ea580c', 4, 4);
      px(ctx, cx - 1 + tw, cy + 5, '#fde047', 2, 2);
    }
    px(ctx, cx - 5, cy + 9, '#a16f14', 10, 2);
    if (!pm.isBackView) px(ctx, cx - 1 + tw, cy + 9, '#fff099', 3, 2);
    box(ctx, cx - 6, cy + 11, 6, 3, '#34384a', '#d49b28', '#1d202b', outline);
    box(ctx, cx, cy + 11, 6, 3, '#34384a', '#d49b28', '#1d202b', outline);
  } else if (armor === 'initiate_robe') {
    // Layered Astral Robe with gold vertical stole, sapphire belt clasp & mantle collar!
    px(ctx, cx - 6, cy, outline, 12, 11);
    px(ctx, cx - 5, cy + 1, '#2d62a3', 10, 9);
    px(ctx, cx - 4, cy + 1, '#5596e6', 4, 8);
    if (!pm.isBackView) {
      px(ctx, cx - 1 + tw, cy + 1, '#eab844', 3, 9);
      px(ctx, cx + tw, cy + 1, '#fffbeb', 1, 9);
    }
    px(ctx, cx - 5, cy + 7, '#9c6e18', 10, 2);
    if (!pm.isBackView) {
      px(ctx, cx - 1 + tw, cy + 6, '#38bdf8', 3, 3);
      px(ctx, cx + tw, cy + 7, '#ffffff', 1, 1);
    }
  } else if (armor === 'scout_jerkin') {
    // Stitched leather ranger jerkin + diagonal bandolier strap with brass clasp + emerald tunic hem!
    px(ctx, cx - 5, cy, outline, 10, 12);
    px(ctx, cx - 4, cy + 1, '#855834', 8, 10);
    px(ctx, cx - 3, cy + 1, '#b37d4f', 4, 6);
    px(ctx, cx + 2, cy + 1, '#52331b', 2, 10);
    if (!pm.isBackView) {
      pxLine(ctx, cx - 4, cy + 1, cx + 3, cy + 8, '#4a301e');
      pxLine(ctx, cx - 4, cy + 2, cx + 3, cy + 9, outline);
      px(ctx, cx - 1, cy + 4, '#fde68a', 2, 2);
    }
    px(ctx, cx - 5, cy + 9, '#4a301e', 10, 2);
    if (!pm.isBackView) px(ctx, cx - 1, cy + 9, '#eab844', 3, 2);
    box(ctx, cx - 5, cy + 11, 10, 3, '#2d7540', '#4da864', '#1b4a28', outline);
    // Emerald mantle collar & gold clasp
    box(ctx, cx - 6, cy - 1, 12, 3, '#2d7540', '#4da864', '#1b4a28', outline);
    if (!pm.isBackView) px(ctx, cx + 1, cy, '#fde68a', 2, 2);
  } else {
    // Crisp defined starter cloth adventurer tunic with laced collar & buckled belt!
    px(ctx, cx - 6, cy, outline, 12, 12);
    px(ctx, cx - 5, cy + 1, '#8f7d67', 10, 10);
    px(ctx, cx - 4, cy + 1, '#b5a088', 5, 6);
    px(ctx, cx + 2, cy + 1, '#635443', 3, 10);
    if (!pm.isBackView) {
      px(ctx, cx - 2, cy + 1, '#5c4b3a', 4, 2);
      px(ctx, cx - 1, cy + 2, '#e6d7c3', 2, 1);
    }
    px(ctx, cx - 5, cy + 9, '#4a3524', 10, 2);
    if (!pm.isBackView) px(ctx, cx - 1, cy + 9, '#d6a955', 3, 2);
    box(ctx, cx - 5, cy + 11, 10, 3, '#7a6955', '#9e8a73', '#544638', outline);
  }

  // Amulet pendant resting cleanly at the collar
  if (amulet && !pm.isBackView) {
    const gem =
      amulet === 'starlight_pendant' ? '#7dd3fc' : amulet === 'harvesters_charm' ? '#6ee787' : '#fbbf24';
    px(ctx, cx - 2, cy + 1, '#eab844', 4, 1);
    px(ctx, cx - 1, cy + 2, gem, 2, 2);
    px(ctx, cx - 1, cy + 2, '#ffffff', 1, 1);
  }
  void classId;
}

function drawHeadAndHelm(
  ctx: CanvasRenderingContext2D,
  classId: ClassId,
  pose: CharacterPose,
  cx: number,
  cy: number,
  armor: string | undefined,
  helm: string | undefined,
  cosmetics: CharacterCosmetics | undefined,
  outline: string
): void {
  const pm = getPoseMetrics(pose);
  const hx = cx - 6 + (pm.twist > 0 ? 1 : 0);
  const hy = cy - 11 + (pose === 'bonk_slam' ? 1 : 0);
  const customStyle = cosmetics?.hairStyle;
  const customColor = cosmetics?.hairColor;

  // 1. Equipped Plumed Steel Greathelm (iron_coif)
  if (helm === 'iron_coif' && !customStyle) {
    // Flowing crimson & gold helm crest plume
    px(ctx, hx - 2, hy - 2, outline, 8, 3);
    px(ctx, hx - 1, hy - 1, '#c9382e', 6, 2);
    px(ctx, hx + 1, hy - 3, outline, 7, 3);
    px(ctx, hx + 2, hy - 2, '#eab844', 5, 2);
    px(ctx, hx + 3, hy - 2, '#fffbeb', 3, 1);
    // Polished steel dome with internal dark border
    px(ctx, hx + 1, hy, outline, 10, 11);
    px(ctx, hx, hy + 2, outline, 12, 8);
    px(ctx, hx + 1, hy + 1, '#cfd9e8', 10, 9);
    px(ctx, hx + 2, hy + 1, '#f0f6ff', 5, 3);
    px(ctx, hx + 8, hy + 3, '#8a99b3', 3, 6);
    if (!pm.isBackView) {
      // Crisp visor slit, central nasal guard & subtle steel eye glint!
      px(ctx, hx + 3, hy + 4, outline, 8, 2);
      px(ctx, hx + 6, hy + 4, '#f0f6ff', 2, 3);
      px(ctx, hx + 4, hy + 4, '#bae6fd', 2, 1);
      px(ctx, hx + 9, hy + 4, '#bae6fd', 1, 1);
    } else {
      // Back-view steel ridge + neck aventail during 360° Cleave spin
      px(ctx, hx + 5, hy + 1, '#f0f6ff', 2, 8);
      px(ctx, hx + 1, hy + 8, '#6c7a91', 10, 2);
    }
    return;
  }

  // 2. Wizard Iconic Pointed Sapphire Hat (Initiate Robe + no helm/custom hair override)
  if (!helm && !customStyle && !customColor && classId === 'wizard' && armor === 'initiate_robe') {
    const sway = pose === 'float1' || pose === 'mage_cast_r' ? 1 : pose === 'mage_cast_l' ? -1 : 0;
    px(ctx, hx + 4 + sway, hy - 5, outline, 4, 4);
    px(ctx, hx + 5 + sway, hy - 4, '#2d62a3', 2, 3);
    px(ctx, hx + 2, hy - 2, outline, 8, 5);
    px(ctx, hx + 3, hy - 1, '#2d62a3', 6, 4);
    px(ctx, hx + 4, hy - 1, '#5596e6', 3, 3);
    px(ctx, hx + 1, hy + 2, '#eab844', 10, 2);
    px(ctx, hx + 5, hy + 1, '#fffbeb', 3, 3);
    px(ctx, hx - 2, hy + 4, outline, 16, 3);
    px(ctx, hx - 1, hy + 5, '#5596e6', 14, 1);
    if (!pm.isBackView) {
      px(ctx, hx + 3, hy + 6, '#c4926c', 7, 5);
      px(ctx, hx + 4, hy + 7, '#f2cca8', 6, 3);
      px(ctx, hx + 5, hy + 7, '#38bdf8', 2, 2);
      px(ctx, hx + 8, hy + 7, '#38bdf8', 2, 2);
      px(ctx, hx + 5, hy + 7, '#ffffff', 1, 1);
      px(ctx, hx + 8, hy + 7, '#ffffff', 1, 1);
      px(ctx, hx + 4, hy + 10, '#e2e8f0', 6, 2);
      px(ctx, hx + 5, hy + 11, '#ffffff', 4, 1);
    } else {
      px(ctx, hx + 2, hy + 7, '#cbd5e1', 8, 4);
    }
    return;
  }

  // 3. Ranger Iconic Pointed Forest Hood (or custom 'hooded' style!)
  if (
    customStyle === 'hooded' ||
    (!helm && !customStyle && !customColor && classId === 'ranger' && armor === 'scout_jerkin')
  ) {
    const hoodM = cosmetics?.cloakTint ?? '#2d7540';
    const hoodH = shadeHex(hoodM, 1.32);
    const hoodW = shadeHex(hoodM, 1.55);
    const hoodD = shadeHex(hoodM, 0.68);
    // Pointed hood tail behind neck
    px(ctx, hx - 3, hy + 3, outline, 4, 5);
    px(ctx, hx - 2, hy + 4, hoodD, 3, 3);
    // Sculpted hood dome
    px(ctx, hx + 1, hy, outline, 10, 11);
    px(ctx, hx, hy + 2, outline, 12, 8);
    px(ctx, hx + 1, hy + 1, hoodM, 10, 9);
    px(ctx, hx + 2, hy + 1, hoodH, 6, 3);
    px(ctx, hx + 3, hy + 1, hoodW, 3, 1);
    if (!pm.isBackView) {
      px(ctx, hx + 3, hy + 3, '#c4926c', 8, 6);
      px(ctx, hx + 4, hy + 4, '#f2cca8', 7, 5);
      px(ctx, hx + 5, hy + 4, '#ffe5cc', 4, 3);
      const eyeCol = pose === 'focus_stance' ? '#2dd4bf' : '#18141c';
      px(ctx, hx + 5, hy + 5, eyeCol, 2, 2);
      px(ctx, hx + 9, hy + 5, eyeCol, 2, 2);
      px(ctx, hx + 5, hy + 5, '#ffffff', 1, 1);
      px(ctx, hx + 9, hy + 5, '#ffffff', 1, 1);
    } else {
      px(ctx, hx + 2, hy + 6, hoodD, 8, 4);
    }
    return;
  }

  // 4. Bare Head with Defined Hair Styles (classic | spiky | long) + Optional Crown of Embers!
  const hair = customColor
    ? { base: customColor, hi: shadeHex(customColor, 1.28), dark: shadeHex(customColor, 0.68) }
    : classId === 'wizard'
      ? { base: '#b8c4d6', hi: '#edf4ff', dark: '#7b8ca3' }
      : classId === 'ranger'
        ? { base: '#6e4226', hi: '#9c623a', dark: '#472814' }
        : { base: '#8c5d2e', hi: '#c28a4c', dark: '#593818' };

  // Crisp outlined head shell
  px(ctx, hx + 1, hy, outline, 10, 11);
  px(ctx, hx, hy + 2, outline, 12, 8);
  if (customStyle === 'spiky') {
    px(ctx, hx + 1, hy - 2, outline, 3, 4);
    px(ctx, hx + 5, hy - 3, outline, 3, 5);
    px(ctx, hx + 8, hy - 2, outline, 3, 4);
    px(ctx, hx + 2, hy - 1, hair.hi, 2, 3);
    px(ctx, hx + 6, hy - 2, hair.hi, 2, 4);
    px(ctx, hx + 9, hy - 1, hair.base, 2, 3);
  } else if (customStyle === 'long') {
    px(ctx, hx - 1, hy + 4, outline, 3, 9);
    px(ctx, hx + 10, hy + 4, outline, 3, 9);
    px(ctx, hx, hy + 5, hair.dark, 2, 7);
    px(ctx, hx + 10, hy + 5, hair.dark, 2, 7);
  }
  px(ctx, hx + 1, hy + 1, hair.base, 10, 5);
  px(ctx, hx + 2, hy + 1, hair.hi, 6, 2);
  px(ctx, hx + 9, hy + 3, hair.dark, 2, 4);

  if (!pm.isBackView) {
    px(ctx, hx + 2, hy + 4, '#c4926c', 9, 6);
    px(ctx, hx + 3, hy + 5, '#f2cca8', 8, 5);
    px(ctx, hx + 4, hy + 5, '#ffe5cc', 5, 3);
    // Hair bangs
    px(ctx, hx + 2, hy + 4, hair.base, 9, 1);
    px(ctx, hx + 2, hy + 5, hair.dark, 2, 1);
    // Expressive eyes
    const eyeCol = classId === 'wizard' ? '#38bdf8' : '#18141c';
    px(ctx, hx + 4, hy + 6, eyeCol, 2, 2);
    px(ctx, hx + 8, hy + 6, eyeCol, 2, 2);
    px(ctx, hx + 4, hy + 6, '#ffffff', 1, 1);
    px(ctx, hx + 8, hy + 6, '#ffffff', 1, 1);
    if (classId === 'wizard' && !customStyle) {
      px(ctx, hx + 4, hy + 9, '#e2e8f0', 6, 2);
    }
  } else {
    px(ctx, hx + 1, hy + 4, hair.base, 10, 6);
    px(ctx, hx + 1, hy + 8, hair.dark, 10, 2);
  }

  // Crown of Embers circlet resting boldly across the brow!
  if (helm === 'crown_of_embers') {
    px(ctx, hx, hy + 2, outline, 12, 3);
    px(ctx, hx + 1, hy + 3, '#f5c94c', 10, 1);
    px(ctx, hx + 1, hy + 1, '#e5b94c', 2, 3);
    px(ctx, hx + 9, hy + 1, '#e5b94c', 2, 3);
    px(ctx, hx + 5, hy, '#fde68a', 3, 4);
    px(ctx, hx + 6, hy + 1, '#ef4444', 1, 2);
    px(ctx, hx + 6, hy + 1, '#fff5b8', 1, 1);
  }
}

function drawOffhandShield(
  ctx: CanvasRenderingContext2D,
  pose: CharacterPose,
  cx: number,
  cy: number,
  offhand: string | undefined,
  outline: string,
  backPass: boolean
): void {
  if (!offhand) return;
  const pm = getPoseMetrics(pose);
  const isSlungBack = pm.shieldPos === 'back';
  if (backPass !== isSlungBack) return;

  if (isSlungBack) {
    // Shield slung cleanly on back during two-handed Bonk / Circle / Cleave spin!
    const bx = pose === 'spin_back' ? cx - 4 : cx - 10;
    const by = cy;
    const bw = pose === 'spin_back' ? 9 : 5;
    px(ctx, bx, by, outline, bw, 12);
    px(ctx, bx + 1, by + 1, '#eab844', bw - 2, 10);
    if (bw >= 5) px(ctx, bx + 2, by + 2, offhand === 'pot_lid_buckler' ? '#9a6738' : '#b8322a', bw - 4, 8);
    return;
  }

  const shieldBob = pose === 'strideL' ? 1 : 0;
  const isFront = pm.shieldPos === 'front';
  const sx = cx - 7 + (isFront ? 4 : -1);
  const sy = cy + 6 + shieldBob - (pose === 'block' ? 2 : 0);

  if (offhand === 'pot_lid_buckler') {
    const w = isFront ? 10 : 8;
    px(ctx, sx - w / 2, sy - 5, outline, w, 10);
    px(ctx, sx - w / 2 + 1, sy - 4, '#9a6738', w - 2, 8);
    px(ctx, sx - w / 2 + 2, sy - 3, '#c28b52', w - 4, 6);
    px(ctx, sx - 1, sy - 4, '#94a3b8', 2, 8);
    px(ctx, sx - 2, sy - 1, '#f1f5f9', 4, 2);
  } else if (offhand === 'oak_buckler') {
    const w = isFront ? 10 : 8;
    px(ctx, sx - w / 2, sy - 5, outline, w, 10);
    px(ctx, sx - w / 2 + 1, sy - 4, '#eab844', w - 2, 8);
    px(ctx, sx - w / 2 + 2, sy - 3, '#8a5930', w - 4, 6);
    px(ctx, sx - 2, sy - 1, '#fde68a', 4, 2);
    px(ctx, sx - 1, sy - 1, '#ffffff', 1, 1);
  } else {
    // Tall gold-rimmed crimson Aegis Kite Shield with bold heraldic cross!
    const w = isFront ? 10 : 8;
    const lx = Math.round(sx - w / 2);
    px(ctx, lx, sy - 6, outline, w, 11);
    px(ctx, lx + 1, sy + 5, outline, w - 2, 2);
    px(ctx, lx + 2, sy + 7, outline, Math.max(2, w - 4), 2);
    px(ctx, lx + 1, sy - 5, '#eab844', w - 2, 9);
    px(ctx, lx + 2, sy + 4, '#c79228', w - 4, 2);
    px(ctx, lx + 2, sy - 4, '#c9382e', w - 4, 7);
    px(ctx, lx + 2, sy - 4, '#e65549', Math.max(1, Math.floor((w - 4) / 2)), 3);
    px(ctx, Math.round(sx) - 1, sy - 3, '#fde68a', 2, 5);
    px(ctx, Math.round(sx) - 2, sy - 1, '#fde68a', 4, 1);
  }
}

function drawSwordBlade(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  angDeg: number,
  pal: { edge: string; mid: string; dark: string; guard: string; guardDark: string; pommel: string; rune: string },
  outline: string,
  glint: boolean,
  bladeLen = 17
): void {
  const rad = (angDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const perpX = -sin;
  const perpY = cos;

  // Crisp 1px dark outline pass around blade + hilt
  for (const [ox, oy] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1]
  ]) {
    pxLine(ctx, hx - cos * 3 + ox, hy - sin * 3 + oy, hx + cos * bladeLen + ox, hy + sin * bladeLen + oy, outline);
  }
  // Leather grip & pommel
  pxLine(ctx, hx - cos * 4, hy - sin * 4, hx, hy, '#4a301e');
  px(ctx, Math.round(hx - cos * 4.5) - 1, Math.round(hy - sin * 4.5) - 1, pal.pommel, 2, 2);
  // Sculpted crossguard
  pxLine(ctx, hx - perpX * 3, hy - perpY * 3, hx + perpX * 3, hy + perpY * 3, pal.guardDark);
  pxLine(ctx, hx + cos - perpX * 3, hy + sin - perpY * 3, hx + cos + perpX * 3, hy + sin + perpY * 3, pal.guard);
  // Three-tone beveled pixel blade (dark back, steel core, gleaming edge)
  pxLine(
    ctx,
    hx + cos * 2 + perpX * 0.85,
    hy + sin * 2 + perpY * 0.85,
    hx + cos * (bladeLen - 1) + perpX * 0.85,
    hy + sin * (bladeLen - 1) + perpY * 0.85,
    pal.dark
  );
  pxLine(ctx, hx + cos * 2, hy + sin * 2, hx + cos * bladeLen, hy + sin * bladeLen, pal.mid);
  pxLine(
    ctx,
    hx + cos * 2 - perpX * 0.85,
    hy + sin * 2 - perpY * 0.85,
    hx + cos * (bladeLen - 1) - perpX * 0.85,
    hy + sin * (bladeLen - 1) - perpY * 0.85,
    pal.edge
  );
  // Subtle runic fuller glint
  px(ctx, Math.round(hx + cos * 6), Math.round(hy + sin * 6), pal.rune, 1, 1);
  px(ctx, Math.round(hx + cos * 10), Math.round(hy + sin * 10), '#ffffff', 1, 1);

  if (glint) {
    const tx = Math.round(hx + cos * bladeLen);
    const ty = Math.round(hy + sin * bladeLen);
    px(ctx, tx - 3, ty, '#ffffff', 7, 1);
    px(ctx, tx, ty - 3, '#ffffff', 1, 7);
    px(ctx, tx - 1, ty - 1, '#fde047', 3, 3);
  }
}

function drawRecurveBow(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  drawAmt: number,
  pal: { limb: string; hi: string; tip: string; str: string; arrow: string; fletch: string },
  outline: string,
  glint: boolean,
  charged: boolean
): void {
  const flex = Math.round(drawAmt * 3);
  const topX = bx - 2 - flex;
  const topY = by - 10 + Math.round(drawAmt);
  const botX = bx - 2 - flex;
  const botY = by + 10 - Math.round(drawAmt);
  const gripX = bx + 2;
  const gripY = by;

  // Dark outline pass so bow limbs NEVER blend into backgrounds!
  for (const [ox, oy] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1]
  ]) {
    pxLine(ctx, topX + ox, topY + oy, gripX + ox, gripY - 3 + oy, outline);
    pxLine(ctx, gripX + ox, gripY - 3 + oy, gripX + ox, gripY + 3 + oy, outline);
    pxLine(ctx, gripX + ox, gripY + 3 + oy, botX + ox, botY + oy, outline);
  }
  // Sculpted bow limbs + gold grip wrap + ivory horn tips!
  pxLine(ctx, topX, topY, gripX, gripY - 3, pal.limb);
  pxLine(ctx, topX + 1, topY, gripX + 1, gripY - 3, pal.hi);
  pxLine(ctx, gripX, gripY - 3, gripX, gripY + 3, '#4a301e');
  px(ctx, gripX, gripY - 1, '#eab844', 2, 3);
  pxLine(ctx, gripX, gripY + 3, botX, botY, pal.limb);
  pxLine(ctx, gripX + 1, gripY + 3, botX + 1, botY, pal.hi);
  px(ctx, topX - 1, topY - 1, pal.tip, 2, 2);
  px(ctx, botX - 1, botY, pal.tip, 2, 2);

  // Crisp bright bowstring flexing into a readable `<` triangle!
  const strX = bx - 2 - Math.round(drawAmt * 9);
  const strY = by;
  pxLine(ctx, topX, topY, strX, strY, pal.str);
  pxLine(ctx, strX, strY, botX, botY, pal.str);

  // Bold crimson-fletched nocked arrow!
  if (drawAmt > 0.05) {
    const tipX = Math.min(44, gripX + 7);
    pxLine(ctx, strX, strY + 1, tipX, strY + 1, outline);
    pxLine(ctx, strX, strY, tipX, strY, '#fef3c7');
    px(ctx, strX - 1, strY - 2, pal.fletch, 3, 2);
    px(ctx, strX - 1, strY + 1, shadeHex(pal.fletch, 0.78), 3, 2);
    const headCol = charged ? '#5eead4' : pal.arrow;
    px(ctx, tipX - 1, strY - 1, headCol, 3, 3);
    px(ctx, tipX + 2, strY, '#ffffff', 2, 1);
    if (glint) {
      px(ctx, tipX - 1, strY, '#ffffff', 5, 1);
      px(ctx, tipX + 1, strY - 2, '#ffffff', 1, 5);
    }
  } else {
    // Twang pixel flash on bow release
    if (glint) {
      px(ctx, gripX + 2, by, '#ffffff', 3, 1);
    }
  }
}

function drawWeapon(
  ctx: CanvasRenderingContext2D,
  pose: CharacterPose,
  hx: number,
  hy: number,
  cx: number,
  cy: number,
  weapon: string | undefined,
  ring: string | undefined,
  outline: string
): void {
  const pm = getPoseMetrics(pose);

  // Ring gleam on weapon hand when Lutik Signet Ring is equipped
  if (ring === 'signet_of_lutik' && !pm.isBackView) {
    px(ctx, hx, hy, '#fde047', 2, 1);
    px(ctx, hx + 1, hy, '#5ed17e', 1, 1);
  }

  if (!weapon) return;

  // === BEGINNER STICKS ===
  if (weapon === 'wooden_stick' || weapon === 'gnarled_oak_branch' || weapon === 'ironbark_stick') {
    const pal =
      weapon === 'ironbark_stick'
        ? { mid: '#634a37', hi: '#9c7b5e', dark: '#3d2c20', leaf: '#38bdf8', leafHi: '#e0f2fe', wrap: '#f59e0b' }
        : weapon === 'gnarled_oak_branch'
          ? { mid: '#8f5a27', hi: '#d4944a', dark: '#543214', leaf: '#84cc16', leafHi: '#ecfccb', wrap: '#b45309' }
          : { mid: '#80532c', hi: '#c28b52', dark: '#4d3017', leaf: '#22c55e', leafHi: '#bbf7d0', wrap: '#d9b37c' };

    const rad = (pm.weaponAngleDeg * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const perpX = -sin;
    const perpY = cos;
    const len = 15;
    for (const [ox, oy] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1]
    ]) {
      pxLine(ctx, hx - cos * 3 + ox, hy - sin * 3 + oy, hx + cos * len + ox, hy + sin * len + oy, outline);
    }
    pxLine(ctx, hx - cos * 3, hy - sin * 3, hx + cos * len, hy + sin * len, pal.mid);
    pxLine(
      ctx,
      hx - cos * 2 - perpX * 0.8,
      hy - sin * 2 - perpY * 0.8,
      hx + cos * (len - 1) - perpX * 0.8,
      hy + sin * (len - 1) - perpY * 0.8,
      pal.hi
    );
    px(ctx, Math.round(hx - cos), Math.round(hy - sin), pal.wrap, 2, 2);
    // Crisp leaf cluster near branch tip!
    const lx = Math.round(hx + cos * (len - 2));
    const ly = Math.round(hy + sin * (len - 2));
    px(ctx, lx - 1, ly - 2, pal.leaf, 4, 3);
    px(ctx, lx, ly - 2, pal.leafHi, 2, 1);
    return;
  }

  // === BEGINNER TOY WANDS ===
  if (weapon === 'toy_wand' || weapon === 'sparkler_toy_wand' || weapon === 'moonbeam_toy_wand') {
    const pal =
      weapon === 'moonbeam_toy_wand'
        ? { dark: '#64748b', hi: '#e2e8f0', rib: '#8b5cf6', starOut: '#6366f1', starMid: '#c7d2fe' }
        : weapon === 'sparkler_toy_wand'
          ? { dark: '#b45309', hi: '#fbbf24', rib: '#ec4899', starOut: '#ea580c', starMid: '#fed7aa' }
          : { dark: '#a67542', hi: '#e8c493', rib: '#3b82f6', starOut: '#f59e0b', starMid: '#fef08a' };
    const rad = ((pm.isAttackPose ? pm.weaponAngleDeg : -72) * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const len = 11;
    for (const [ox, oy] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1]
    ]) {
      pxLine(ctx, hx - cos * 2 + ox, hy - sin * 2 + oy, hx + cos * len + ox, hy + sin * len + oy, outline);
    }
    pxLine(ctx, hx - cos * 2, hy - sin * 2, hx + cos * len, hy + sin * len, pal.dark);
    pxLine(ctx, hx, hy, hx + cos * (len - 1), hy + sin * (len - 1), pal.hi);
    px(ctx, hx, hy, pal.rib, 2, 2);
    const sx = Math.round(hx + cos * (len + 1));
    const sy = Math.round(hy + sin * (len + 1));
    px(ctx, sx - 2, sy - 2, pal.starOut, 5, 5);
    px(ctx, sx - 1, sy - 1, pal.starMid, 3, 3);
    px(ctx, sx, sy, '#ffffff', 1, 1);
    return;
  }

  // === BEGINNER SLINGSHOTS ===
  if (weapon === 'slingshot' || weapon === 'oak_slingshot' || weapon === 'catacomb_slingshot') {
    const pal =
      weapon === 'catacomb_slingshot'
        ? { mid: '#e2d6be', hi: '#f8f3e6', grip: '#334155', band: '#22c55e', bandHi: '#86efac', stone: '#38bdf8' }
        : weapon === 'oak_slingshot'
          ? { mid: '#92400e', hi: '#d97706', grip: '#15803d', band: '#f59e0b', bandHi: '#fde047', stone: '#e2e8f0' }
          : { mid: '#7c4f28', hi: '#b8824a', grip: '#9a3412', band: '#dc2626', bandHi: '#f87171', stone: '#cbd5e1' };
    const sx = hx;
    const sy = hy - 2;
    box(ctx, sx - 1, sy + 2, 4, 5, pal.mid, pal.hi, pal.grip, outline);
    box(ctx, sx - 2, sy - 3, 3, 6, pal.mid, pal.hi, pal.grip, outline);
    box(ctx, sx + 1, sy - 3, 3, 6, pal.mid, pal.hi, pal.grip, outline);
    if (pose === 'bow_draw' || pose === 'focus_stance') {
      pxLine(ctx, sx - 1, sy - 1, sx - 9, sy, pal.band);
      pxLine(ctx, sx + 2, sy - 1, sx - 9, sy + 1, pal.bandHi);
      box(ctx, sx - 11, sy - 1, 4, 4, pal.stone, '#ffffff', '#64748b', outline);
    } else {
      px(ctx, sx - 1, sy - 1, pal.band, 4, 1);
      px(ctx, sx, sy - 2, pal.stone, 2, 2);
      px(ctx, sx, sy - 2, '#ffffff', 1, 1);
    }
    return;
  }

  // === SWORDS (All Knight Runeblades, Greatswords & Claymores!) ===
  const isSword =
    weapon === 'iron_runeblade' ||
    weapon === 'valen_greatsword' ||
    weapon === 'moonlit_claymore' ||
    weapon.includes('sword') ||
    weapon.includes('blade') ||
    weapon.includes('claymore') ||
    weapon.includes('halberd');
  if (isSword) {
    const pal =
      weapon === 'moonlit_claymore' || weapon.includes('moon') || weapon.includes('astral')
        ? {
            edge: '#faf5ff',
            mid: '#c084fc',
            dark: '#6b21a8',
            guard: '#f3e8ff',
            guardDark: '#9333ea',
            pommel: '#fde047',
            rune: '#ffffff'
          }
        : weapon === 'valen_greatsword' || weapon.includes('frost') || weapon.includes('mithril')
          ? {
              edge: '#ffffff',
              mid: '#93c5fd',
              dark: '#3b6ca8',
              guard: '#fde68a',
              guardDark: '#b88322',
              pommel: '#60a5fa',
              rune: '#e0f2fe'
            }
          : weapon.includes('ember') || weapon.includes('crimson') || weapon.includes('caldera')
            ? {
                edge: '#fffbeb',
                mid: '#fb923c',
                dark: '#9a3412',
                guard: '#facc15',
                guardDark: '#b45309',
                pommel: '#ef4444',
                rune: '#fef08a'
              }
            : {
                edge: '#ffffff',
                mid: '#cfd9e8',
                dark: '#8a99b3',
                guard: '#fde68a',
                guardDark: '#9c6e18',
                pommel: '#eab844',
                rune: '#38bdf8'
              };

    if (pose === 'circle_salute') {
      drawSwordBlade(ctx, cx, cy + 5, -90, pal, outline, true, 18);
    } else if (pose === 'circle_plunge') {
      drawSwordBlade(ctx, cx, cy + 8, 90, pal, outline, false, 15);
      // Golden ground consecration glint at blade tip!
      px(ctx, cx - 4, cy + 23, '#fef08a', 9, 2);
      px(ctx, cx - 2, cy + 23, '#ffffff', 5, 1);
    } else {
      const bladeLen = weapon === 'iron_runeblade' ? 16 : 18;
      drawSwordBlade(ctx, hx, hy, pm.weaponAngleDeg, pal, outline, pm.weaponGlint, bladeLen);
    }
    return;
  }

  // === STAVES ===
  const isStaff =
    weapon === 'apprentice_staff' ||
    weapon === 'frostweave_spire' ||
    weapon === 'archlich_scepter' ||
    weapon.includes('staff') ||
    weapon.includes('spire') ||
    weapon.includes('scepter') ||
    weapon.includes('wand');
  if (isStaff) {
    const pal =
      weapon === 'archlich_scepter' || weapon.includes('lich') || weapon.includes('void')
        ? { shaft: '#433054', shaftHi: '#785a94', metal: '#f5c94c', orb: '#c084fc', orbHi: '#fae8ff', orbDark: '#6b21a8' }
        : weapon === 'frostweave_spire' || weapon.includes('frost') || weapon.includes('glacier')
          ? { shaft: '#6c8aa8', shaftHi: '#c4e1fc', metal: '#e2f1ff', orb: '#38bdf8', orbHi: '#ffffff', orbDark: '#0369a1' }
          : weapon.includes('solar') || weapon.includes('ember') || weapon.includes('flame')
            ? { shaft: '#633118', shaftHi: '#a65126', metal: '#facc15', orb: '#fb923c', orbHi: '#fef08a', orbDark: '#c2410c' }
            : { shaft: '#784c27', shaftHi: '#b37a47', metal: '#eab844', orb: '#38bdf8', orbHi: '#bae6fd', orbDark: '#0284c7' };

    const staffX = pose === 'mage_cast_l' ? hx + 1 : hx;
    const staffY = pose === 'mage_channel' ? hy - 1 : hy;
    const topY = Math.max(4, staffY - 12);
    const botY = Math.min(44, staffY + 12);
    for (const [ox] of [[-1], [1]]) {
      pxLine(ctx, staffX + ox, topY + 3, staffX + ox, botY, outline);
    }
    pxLine(ctx, staffX, topY + 3, staffX, botY, pal.shaft);
    pxLine(ctx, staffX - 1, topY + 3, staffX - 1, botY - 1, pal.shaftHi);
    // Sculpted metallic crown prongs + glowing crystalline orb!
    box(ctx, staffX - 3, topY - 2, 6, 6, pal.orb, pal.orbHi, pal.orbDark, outline);
    px(ctx, staffX - 1, topY - 1, '#ffffff', 2, 2);
    px(ctx, staffX - 2, topY + 3, pal.metal, 4, 2);
    if (pose === 'mage_channel' || pose === 'mage_cast_r' || pose === 'mage_cast_l' || pose === 'attack') {
      px(ctx, staffX - 5, topY + 1, '#ffffff', 11, 1);
      px(ctx, staffX, topY - 4, '#ffffff', 1, 11);
    }
    return;
  }

  // === BOWS (High-Contrast Recurve Archery!) ===
  const isBow =
    weapon === 'ashwood_bow' ||
    weapon === 'windrunner_longbow' ||
    weapon === 'eclipse_warbow' ||
    weapon.includes('bow') ||
    weapon.includes('recurve');
  if (isBow) {
    const pal =
      weapon === 'eclipse_warbow' || weapon.includes('eclipse') || weapon.includes('caldera')
        ? { limb: '#572848', hi: '#e85d70', tip: '#fef08a', str: '#fae8ff', arrow: '#fde047', fletch: '#f87171' }
        : weapon === 'windrunner_longbow' || weapon.includes('wind') || weapon.includes('aurora')
          ? { limb: '#2b6e48', hi: '#6ee7a0', tip: '#f0fdf4', str: '#ecfdf5', arrow: '#bef264', fletch: '#34d399' }
          : weapon.includes('mithril')
            ? { limb: '#334155', hi: '#93c5fd', tip: '#f8fafc', str: '#e0f2fe', arrow: '#bae6fd', fletch: '#38bdf8' }
            : { limb: '#c27d32', hi: '#f2b866', tip: '#f8fafc', str: '#f8fafc', arrow: '#ffffff', fletch: '#ef4444' };

    const bowX = pose === 'bow_draw' || pose === 'bow_release' || pose === 'focus_stance' ? cx + 12 : hx + 2;
    const bowY = pose === 'bow_draw' || pose === 'bow_release' || pose === 'focus_stance' ? cy + 3 : hy;
    const drawAmt =
      pose === 'bow_draw' || pose === 'focus_stance' ? 1.0 : pose === 'attack' ? 0.85 : 0;
    const glint = pose === 'bow_draw' || pose === 'focus_stance' || pose === 'bow_release';
    drawRecurveBow(ctx, bowX, bowY, drawAmt, pal, outline, glint, pose === 'focus_stance');
    return;
  }

  // === FISHING POLES ===
  if (
    weapon === 'wooden_fishing_pole' ||
    weapon === 'riverwood_rod' ||
    weapon === 'starlight_rod' ||
    weapon === 'starlight_fishing_rod'
  ) {
    const pal =
      weapon === 'starlight_fishing_rod'
        ? { shaft: '#2e1065', hi: '#f0abfc', reel: '#fef08a', line: '#e0f2fe', bobber: '#fbbf24' }
        : weapon === 'starlight_rod'
          ? { shaft: '#4b3b75', hi: '#c084fc', reel: '#fde047', line: '#bae6fd', bobber: '#38bdf8' }
          : weapon === 'riverwood_rod'
            ? { shaft: '#6e4526', hi: '#c48a47', reel: '#e2e8f0', line: '#e0f2fe', bobber: '#fb7185' }
            : { shaft: '#7c4f28', hi: '#b8824a', reel: '#d9a441', line: '#e2e8f0', bobber: '#ef4444' };
    const tipX = pm.isAttackPose ? Math.min(45, hx + 14) : Math.min(44, hx + 7);
    const tipY = pm.isAttackPose ? hy - 1 : Math.max(4, hy - 19);
    pxLine(ctx, hx - 1, hy + 1, tipX - 1, tipY + 1, outline);
    pxLine(ctx, hx, hy, tipX, tipY, pal.shaft);
    pxLine(ctx, hx, hy - 1, tipX, tipY - 1, pal.hi);
    px(ctx, hx + 1, hy, pal.reel, 3, 3);
    pxLine(ctx, tipX, tipY, tipX, Math.min(42, tipY + 13), pal.line);
    px(ctx, tipX - 1, Math.min(42, tipY + 12), pal.bobber, 3, 3);
    px(ctx, tipX - 1, Math.min(42, tipY + 11), '#ffffff', 2, 1);
    return;
  }

  // === WOODCUTTING AXES ===
  if (
    weapon === 'iron_hatchet' ||
    weapon === 'steel_woodaxe' ||
    weapon === 'runic_lumberaxe' ||
    weapon === 'starlight_axe'
  ) {
    const pal =
      weapon === 'starlight_axe'
        ? { haft: '#2e1065', blade: '#c084fc', edge: '#fae8ff', dark: '#581c87', trim: '#fde047' }
        : weapon === 'runic_lumberaxe'
          ? { haft: '#4b2d5e', blade: '#93c5fd', edge: '#f0f9ff', dark: '#1d4ed8', trim: '#fde047' }
          : weapon === 'steel_woodaxe'
            ? { haft: '#6b4222', blade: '#cbd5e1', edge: '#ffffff', dark: '#475569', trim: '#e5b94c' }
            : { haft: '#7a4f2b', blade: '#9ca3af', edge: '#e5e7eb', dark: '#4b5563', trim: '#92400e' };
    const rad = ((pm.isAttackPose ? pm.weaponAngleDeg : -84) * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const len = 14;
    pxLine(ctx, hx - cos * 3, hy - sin * 3, hx + cos * len, hy + sin * len, pal.haft);
    const ax = Math.round(hx + cos * (len - 2));
    const ay = Math.round(hy + sin * (len - 2));
    box(ctx, ax - 1, ay - 3, 6, 7, pal.blade, pal.edge, pal.dark, outline);
    px(ctx, ax - 1, ay - 1, pal.trim, 2, 2);
    return;
  }

  // === MINING PICKAXES ===
  if (
    weapon === 'bronze_pickaxe' ||
    weapon === 'iron_pickaxe' ||
    weapon === 'mithril_pickaxe' ||
    weapon === 'starlight_pickaxe'
  ) {
    const pal =
      weapon === 'starlight_pickaxe'
        ? { haft: '#3b2454', head: '#a855f7', hi: '#f5d0fe', dark: '#581c87' }
        : weapon === 'mithril_pickaxe'
          ? { haft: '#5a3a22', head: '#38bdf8', hi: '#e0f2fe', dark: '#0369a1' }
          : weapon === 'iron_pickaxe'
            ? { haft: '#6b4222', head: '#cbd5e1', hi: '#ffffff', dark: '#475569' }
            : { haft: '#7a4f2b', head: '#d97706', hi: '#fde68a', dark: '#92400e' };
    const rad = ((pm.isAttackPose ? pm.weaponAngleDeg : -84) * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const perpX = -sin;
    const perpY = cos;
    const len = 14;
    pxLine(ctx, hx - cos * 3, hy - sin * 3, hx + cos * len, hy + sin * len, pal.haft);
    const pxTip = hx + cos * (len - 1);
    const pyTip = hy + sin * (len - 1);
    pxLine(ctx, pxTip - perpX * 5, pyTip - perpY * 5, pxTip + perpX * 5, pyTip + perpY * 5, pal.dark);
    pxLine(ctx, pxTip + cos - perpX * 4, pyTip + sin - perpY * 4, pxTip + cos + perpX * 4, pyTip + sin + perpY * 4, pal.head);
    px(ctx, Math.round(pxTip + cos), Math.round(pyTip + sin), pal.hi, 2, 2);
  }
}

function drawCapeAndQuiverBehind(
  ctx: CanvasRenderingContext2D,
  classId: ClassId,
  pose: CharacterPose,
  cx: number,
  cy: number,
  cape: string | undefined,
  armor: string | undefined,
  weapon: string | undefined,
  cloakTint: string | null | undefined,
  outline: string,
  backPass: boolean
): void {
  const pm = getPoseMetrics(pose);
  const fl = pm.capeFlare;

  // Flowing cloak (either equipped cape, custom cloakTint, OR Bowman's iconic emerald ranger cloak!)
  const hasRangerCloak = !cape && !cloakTint && armor === 'scout_jerkin';
  if ((cape || cloakTint || hasRangerCloak) && backPass === pm.isBackView) {
    const pal = cloakTint
      ? { dark: shadeHex(cloakTint, 0.65), mid: cloakTint, hi: shadeHex(cloakTint, 1.3), trim: '#facc15' }
      : hasRangerCloak
        ? { dark: '#1b4a28', mid: '#2d7540', hi: '#4da864', trim: '#eab844' }
        : cape === 'starlight_mantle'
          ? { dark: '#1c2b59', mid: '#3a5ec4', hi: '#7dd3fc', trim: '#fde047' }
          : cape === 'crypt_warden_cloak'
            ? { dark: '#271e2b', mid: '#4b3854', hi: '#8a6899', trim: '#f59e0b' }
            : cape === 'angler_cape'
              ? { dark: '#184a36', mid: '#2f855a', hi: '#68d391', trim: '#f6e05e' }
              : { dark: '#7a1919', mid: '#c4322d', hi: '#f05d54', trim: '#eab844' };

    if (pm.isBackView) {
      // Full dramatic cape sweeping across the hero's back during 360° Cleave spin!
      px(ctx, cx - 8, cy, outline, 16, 15);
      px(ctx, cx - 7, cy + 1, pal.mid, 14, 13);
      px(ctx, cx - 5, cy + 1, pal.hi, 5, 11);
      px(ctx, cx - 7, cy + 13, pal.trim, 14, 1);
    } else {
      px(ctx, cx - 8 - fl, cy + 1, pal.dark, 7 + fl, 14);
      px(ctx, cx - 10 - fl, cy + 5, pal.dark, 6 + fl, 10);
      px(ctx, cx - 7 - fl, cy + 2, pal.mid, 5 + fl, 12);
      px(ctx, cx - 6 - Math.floor(fl / 2), cy + 2, pal.hi, 2, 10);
      px(ctx, cx - 10 - fl, cy + 14, pal.trim, 8 + fl, 1);
      if (cape === 'starlight_mantle') {
        px(ctx, cx - 7 - fl, cy + 6, '#ffffff', 1, 1);
        px(ctx, cx - 5 - fl, cy + 10, '#fef08a', 1, 1);
      }
    }
  }

  // Angled leather arrow quiver with crimson-fletched arrows peeking clearly over back shoulder!
  if (!backPass) {
    const isSlingshot = weapon === 'slingshot' || weapon === 'oak_slingshot' || weapon === 'catacomb_slingshot';
    const hasBow = Boolean(weapon && (weapon.includes('bow') || weapon.includes('recurve')));
    if (hasBow || (classId === 'ranger' && !isSlingshot)) {
      px(ctx, cx - 9, cy - 5, outline, 5, 10);
      px(ctx, cx - 8, cy - 4, '#855834', 3, 8);
      px(ctx, cx - 8, cy - 4, '#b37d4f', 1, 7);
      px(ctx, cx - 9, cy - 7, '#f8fafc', 2, 3);
      px(
        ctx,
        cx - 7,
        cy - 7,
        weapon === 'windrunner_longbow' ? '#6ee7a0' : weapon === 'eclipse_warbow' ? '#fb7185' : '#ef4444',
        2,
        3
      );
    }
  }
}

const characterSpriteCache = new Map<string, HTMLCanvasElement>();
const MAX_CHARACTER_CACHE = 1200;

export function getCharacterSprite(
  classId: ClassId,
  pose: CharacterPose = 'idle',
  equipped?: EquippedAppearance,
  cosmetics?: CharacterCosmetics
): HTMLCanvasElement {
  const eq = equipped ?? getShowcaseAppearance(classId);
  const key = `v4|${classId}|${pose}|${eq.weapon ?? ''}|${eq.offhand ?? ''}|${eq.armor ?? ''}|${eq.helm ?? ''}|${eq.boots ?? ''}|${eq.ring ?? ''}|${eq.cape ?? ''}|${eq.gloves ?? ''}|${eq.amulet ?? ''}|${cosmetics?.hairStyle ?? ''}|${cosmetics?.hairColor ?? ''}|${cosmetics?.cloakTint ?? ''}`;
  const cached = characterSpriteCache.get(key);
  if (cached) return cached;

  // Match Valenhold's warm dark-brown pixel outline (#1c140f) so heroes blend seamlessly with the world
  const outlineColor = '#1c140f';
  const pm = getPoseMetrics(pose);
  const isMageRobe = classId === 'wizard' && eq.armor === 'initiate_robe';
  const isBowHero = Boolean(
    (eq.weapon && (eq.weapon.includes('bow') || eq.weapon.includes('recurve'))) ||
      (classId === 'ranger' && (!eq.weapon || eq.weapon.includes('slingshot')))
  );
  const style = getArmorStyle(classId, eq.armor, eq.gloves, outlineColor);

  const canvas = makeCanvas(SPRITE_SIZE, SPRITE_SIZE, (ctx) => {
    const cx = 23 + pm.shiftX;
    const cy = (isMageRobe ? 20 : 21) + pm.dip;
    const shFX = cx + 5 + (pm.twist > 0 ? 1 : 0);
    const shBX = cx - 6;
    const shY = cy + 1;
    const swordBob = pose === 'strideR' ? 1 : 0;

    // 1. Cape & Arrow Quiver behind body
    drawCapeAndQuiverBehind(ctx, classId, pose, cx, cy, eq.cape, eq.armor, eq.weapon, cosmetics?.cloakTint, outlineColor, false);

    // 2. Shield slung on back (for two-handed Bonk / Circle / Back-spin)
    drawOffhandShield(ctx, pose, cx, cy, eq.offhand, outlineColor, true);

    // 3. Back arm (emerges cleanly behind torso)
    drawBackArm(ctx, pose, shBX, shY, style, isBowHero);

    // 4. Optional behind-torso weapon arm (for Forehand Wind-Up coil!)
    let hand = { hx: shFX + 7, hy: shY + 5 };
    if (pm.armBehind) {
      hand = drawFrontWeaponArm(ctx, pose, shFX, shY, style, isBowHero, swordBob);
      drawWeapon(ctx, pose, hand.hx, hand.hy, cx, cy, eq.weapon, eq.ring, outlineColor);
    }

    // 5. Defined Legs & Boots (or floating Mage Robe hem)
    drawLegsAndBoots(ctx, classId, pose, cx, cy, eq.armor, eq.boots, outlineColor);

    // 6. Sculpted Torso + Belt + Tassets + Amulet
    drawTorso(ctx, classId, pose, cx, cy, eq.armor, eq.amulet, outlineColor);

    // 7. Back Pauldron over rear shoulder joint
    drawPauldron(ctx, shBX - 2, shY - 2, style, false);

    // 8. Defined Head / Helm / Hat / Hood / Hair
    drawHeadAndHelm(ctx, classId, pose, cx, cy, eq.armor, eq.helm, cosmetics, outlineColor);

    // 9. Back-view Cape & Shield during 360° Cleave Spin
    if (pm.isBackView) {
      drawCapeAndQuiverBehind(ctx, classId, pose, cx, cy, eq.cape, eq.armor, eq.weapon, cosmetics?.cloakTint, outlineColor, true);
      drawOffhandShield(ctx, pose, cx, cy, eq.offhand, outlineColor, true);
    }

    // 10. Offhand Shield in front/side guard
    drawOffhandShield(ctx, pose, cx, cy, eq.offhand, outlineColor, false);

    // 11. Front Weapon Arm + Weapon (emerging naturally beneath front pauldron!)
    if (!pm.armBehind) {
      hand = drawFrontWeaponArm(ctx, pose, shFX, shY, style, isBowHero, swordBob);
      drawWeapon(ctx, pose, hand.hx, hand.hy, cx, cy, eq.weapon, eq.ring, outlineColor);
    }

    // 12. Bowman Foreground Drawing Arm (on top of bowstring so the draw & release snap pop!)
    if (isBowHero && (pose === 'bow_draw' || pose === 'bow_release' || pose === 'focus_stance')) {
      drawBowDrawingArmForeground(ctx, pose, cx, cy, style);
    }

    // 13. Front Pauldron capping the weapon shoulder cleanly!
    drawPauldron(ctx, shFX - 2, shY - 2, style, true);
  });

  const outlined = applyPixelOutline(canvas, outlineColor);
  if (characterSpriteCache.size >= MAX_CHARACTER_CACHE) {
    const oldest = characterSpriteCache.keys().next().value;
    if (oldest) characterSpriteCache.delete(oldest);
  }
  characterSpriteCache.set(key, outlined);
  return outlined;
}
