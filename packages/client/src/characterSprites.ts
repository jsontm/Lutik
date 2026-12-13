import type { CharacterCosmetics, ClassId, EquipmentMap, EquippedAppearance } from '@lutik/shared';
import { applyPixelOutline, makeCanvas, px } from './pixelArt';

export type CharacterPose = 'idle' | 'strideL' | 'pass' | 'strideR' | 'attack' | 'block' | 'float0' | 'float1';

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

function drawLegsAndBoots(
  ctx: CanvasRenderingContext2D,
  classId: ClassId,
  pose: CharacterPose,
  armor: string | undefined,
  boots: string | undefined
): void {
  // Wizard wearing robe levitates cleanly (showing robe hem + optional glowing Strider Boots peeking beneath!)
  if (classId === 'wizard' && armor === 'initiate_robe') {
    const hemShift = pose === 'float1' || pose === 'strideR' ? -1 : 1;
    px(ctx, 8 + hemShift, 26, '#3c7cc7', 16, 2);
    px(ctx, 9 + hemShift, 28, '#66aef5', 5, 1);
    px(ctx, 17 + hemShift, 28, '#66aef5', 5, 1);
    if (boots === 'strider_boots') {
      px(ctx, 11, 28, '#4a6651', 4, 3);
      px(ctx, 11, 28, '#f5d269', 4, 1);
      px(ctx, 17, 28, '#4a6651', 4, 3);
      px(ctx, 17, 28, '#f5d269', 4, 1);
    }
    return;
  }

  // Leg palette follows equipped chest armor
  let leg = '#695b4c';
  let legHi = '#82715f';
  let legMid = '#52463a';
  let legTrail = '#5c5043';
  if (armor === 'squire_hauberk') {
    leg = '#dce3ee';
    legHi = '#f5f9ff';
    legMid = '#b8c4d6';
    legTrail = '#c8d1df';
  } else if (armor === 'warden_plate') {
    leg = '#343847';
    legHi = '#555b70';
    legMid = '#222530';
    legTrail = '#2a2d3a';
  } else if (armor === 'initiate_robe') {
    leg = '#2b5b96';
    legHi = '#4682c9';
    legMid = '#1f4473';
    legTrail = '#244d80';
  } else if (armor === 'scout_jerkin') {
    leg = '#594a3c';
    legHi = '#736150';
    legMid = '#45392e';
    legTrail = '#4e4135';
  }

  // Boot palette follows equipped boots
  const isStrider = boots === 'strider_boots';
  const boot = isStrider ? '#445e4b' : '#4a3322';
  const bootHi = isStrider ? '#f5d269' : '#694a33';
  const bootTrail = isStrider ? '#354a3b' : '#3d2a1c';

  const isAttack = pose === 'attack';
  const isBlock = pose === 'block';

  if (isAttack) {
    // Wide forward combat lunge stance
    px(ctx, 9, 23, legTrail, 4, 4);
    px(ctx, 8, 27, bootTrail, 5, 4);
    px(ctx, 8, 27, bootHi, 4, 1);
    px(ctx, 18, 22, leg, 4, 5);
    px(ctx, 18, 22, legHi, 1, 5);
    px(ctx, 18, 27, boot, 5, 4);
    px(ctx, 18, 27, bootHi, 4, 1);
  } else if (isBlock) {
    // Braced defensive stance
    px(ctx, 10, 23, leg, 4, 4);
    px(ctx, 9, 27, boot, 5, 4);
    px(ctx, 9, 27, bootHi, 4, 1);
    px(ctx, 17, 23, leg, 4, 4);
    px(ctx, 17, 27, boot, 5, 4);
    px(ctx, 17, 27, bootHi, 4, 1);
  } else if (pose === 'idle' || pose === 'float0' || pose === 'float1') {
    px(ctx, 11, 22, leg, 4, 5);
    px(ctx, 11, 22, legHi, 1, 5);
    px(ctx, 14, 22, legMid, 1, 5);
    px(ctx, 10, 27, boot, 5, 4);
    px(ctx, 10, 27, bootHi, 4, 1);

    px(ctx, 17, 22, leg, 4, 5);
    px(ctx, 17, 22, legHi, 1, 5);
    px(ctx, 20, 22, legMid, 1, 5);
    px(ctx, 17, 27, boot, 5, 4);
    px(ctx, 17, 27, bootHi, 4, 1);
  } else if (pose === 'pass') {
    px(ctx, 12, 22, leg, 4, 5);
    px(ctx, 12, 22, legHi, 1, 5);
    px(ctx, 16, 22, legTrail, 4, 5);
    px(ctx, 11, 27, boot, 5, 4);
    px(ctx, 11, 27, bootHi, 4, 1);
    px(ctx, 16, 27, bootTrail, 5, 4);
  } else if (pose === 'strideL') {
    px(ctx, 9, 23, leg, 4, 4);
    px(ctx, 9, 23, legHi, 1, 4);
    px(ctx, 8, 27, boot, 5, 4);
    px(ctx, 8, 27, bootHi, 4, 1);
    px(ctx, 18, 23, legTrail, 4, 3);
    px(ctx, 18, 26, bootTrail, 5, 3);
  } else {
    px(ctx, 10, 23, legTrail, 4, 3);
    px(ctx, 9, 26, bootTrail, 5, 3);
    px(ctx, 19, 23, leg, 4, 4);
    px(ctx, 19, 23, legHi, 1, 4);
    px(ctx, 19, 27, boot, 5, 4);
    px(ctx, 19, 27, bootHi, 4, 1);
  }

  // Gold knee trim for Warden Plate
  if (armor === 'warden_plate' && !isAttack && pose !== 'strideL' && pose !== 'strideR') {
    px(ctx, 11, 24, '#e5b94c', 4, 1);
    px(ctx, 17, 24, '#e5b94c', 4, 1);
  }
}

function drawTorsoAndArms(
  ctx: CanvasRenderingContext2D,
  classId: ClassId,
  pose: CharacterPose,
  armor: string | undefined,
  weapon: string | undefined
): void {
  const dip = pose === 'strideL' || pose === 'strideR' || pose === 'block' ? 1 : 0;
  const ty = 13 + dip;
  const swordBob = pose === 'strideR' ? 1 : 0;
  const isAttack = pose === 'attack';

  // Feathered arrow quiver peeking over left shoulder when wielding a bow (or 1st Job Bowman without a slingshot)
  const isSlingshot = weapon === 'slingshot' || weapon === 'oak_slingshot' || weapon === 'catacomb_slingshot';
  const hasBow =
    weapon === 'ashwood_bow' ||
    weapon === 'windrunner_longbow' ||
    weapon === 'eclipse_warbow' ||
    weapon === 'mithril_recurve_bow' ||
    weapon === 'dune_recurve' ||
    weapon === 'aurora_greatbow' ||
    weapon === 'caldera_ashbow';
  if (hasBow || (classId === 'ranger' && !isSlingshot)) {
    px(ctx, 6, ty - 5, '#8c5a30', 3, 7);
    px(ctx, 5, ty - 7, '#f2ede4', 2, 3);
    px(ctx, 8, ty - 6, weapon === 'eclipse_warbow' ? '#ff6b6b' : weapon === 'windrunner_longbow' ? '#7ef5a8' : '#d9534f', 2, 2);
  }

  if (armor === 'squire_hauberk') {
    const steel = '#dce3ee';
    const steelHi = '#f5f9ff';
    const steelMid = '#b8c4d6';
    px(ctx, 10, ty, '#3f5b85', 12, 10);
    px(ctx, 11, ty, '#5172a3', 9, 6);
    px(ctx, 10, ty + 7, '#31486b', 12, 3);
    // Gold collar & heraldic chest cross
    px(ctx, 13, ty, '#e8bc4f', 6, 1);
    px(ctx, 13, ty + 3, '#f5d269', 6, 2);
    px(ctx, 15, ty + 2, '#f5d269', 2, 4);
    px(ctx, 13, ty + 5, '#b88627', 6, 1);
    // Belt & tasset trim
    px(ctx, 10, ty + 6, '#4d3220', 12, 2);
    px(ctx, 14, ty + 6, '#f2ca5c', 4, 2);
    px(ctx, 11, ty + 9, '#d6a438', 10, 1);
    // Gold pauldrons + steel arms
    px(ctx, 7, ty, '#d9a434', 4, 3);
    px(ctx, 7, ty, '#f7d972', 3, 1);
    px(ctx, 7, ty + 2, '#9e6f1c', 4, 1);
    px(ctx, 7, ty + 3, steel, 3, 5);
    px(ctx, 7, ty + 3, steelHi, 1, 4);
    px(ctx, 9, ty + 3, steelMid, 1, 5);

    px(ctx, 21, ty, '#d9a434', 4, 3);
    px(ctx, 22, ty, '#f7d972', 3, 1);
    px(ctx, 21, ty + 2, '#9e6f1c', 4, 1);
    px(ctx, 22, ty + 3, steel, 3, 5 + swordBob);
    px(ctx, 22, ty + 3, steelHi, 1, 4);
    px(ctx, 24, ty + 3, steelMid, 1, 4 + swordBob);
    px(ctx, 24, ty + (isAttack ? 4 : 5) + swordBob, steel, 3, 3);
    px(ctx, 24, ty + (isAttack ? 4 : 5) + swordBob, steelHi, 2, 1);
  } else if (armor === 'warden_plate') {
    const obs = '#2b2d38';
    const obsHi = '#4c5269';
    const obsDark = '#1b1d26';
    px(ctx, 9, ty, obs, 14, 10);
    px(ctx, 10, ty, obsHi, 10, 6);
    px(ctx, 9, ty + 7, obsDark, 14, 3);
    // Burnished-gold collar, belt, and glowing ember core rune!
    px(ctx, 12, ty, '#e5b94c', 8, 1);
    px(ctx, 14, ty + 2, '#ff6e30', 4, 4);
    px(ctx, 15, ty + 3, '#fde047', 2, 2);
    px(ctx, 9, ty + 6, '#b88322', 14, 2);
    px(ctx, 14, ty + 6, '#fff099', 4, 2);
    px(ctx, 10, ty + 9, '#e5b94c', 12, 1);
    // Heavy burnished-gold pauldrons & dark-steel arms
    px(ctx, 6, ty - 1, '#c99328', 5, 4);
    px(ctx, 7, ty - 1, '#fae084', 3, 2);
    px(ctx, 7, ty + 3, obs, 3, 5);
    px(ctx, 7, ty + 3, obsHi, 1, 4);

    px(ctx, 21, ty - 1, '#c99328', 5, 4);
    px(ctx, 22, ty - 1, '#fae084', 3, 2);
    px(ctx, 22, ty + 3, obs, 3, 5 + swordBob);
    px(ctx, 22, ty + 3, obsHi, 1, 4);
    px(ctx, 24, ty + (isAttack ? 4 : 5) + swordBob, obsHi, 3, 3);
    px(ctx, 24, ty + (isAttack ? 4 : 5) + swordBob, '#e5b94c', 2, 1);
  } else if (armor === 'initiate_robe') {
    const rty = classId === 'wizard' ? 16 : ty;
    px(ctx, 9, rty, '#27548a', 14, 11);
    px(ctx, 10, rty, '#356eb3', 10, 9);
    px(ctx, 11, rty + 1, '#4e8ed4', 4, 7);
    // Flowing sleeves
    px(ctx, 6, rty + 1, '#2b5b96', 4, 6);
    px(ctx, 6, rty + 1, '#4884c9', 2, 4);
    px(ctx, 6, rty + 6, '#e8bc4f', 4, 1);
    px(ctx, 22, rty + 1, '#2b5b96', 4, 5);
    px(ctx, 22, rty + 1, '#4884c9', 2, 3);
    px(ctx, 22, rty + 5, '#e8bc4f', 4, 1);
    px(ctx, 25, rty + (isAttack ? 2 : 3), '#f2cca8', 2, 2);
    // Gold vertical embroidery & sapphire belt gem
    px(ctx, 14, rty + 1, '#e8bc4f', 4, 10);
    px(ctx, 15, rty + 1, '#fff099', 2, 9);
    px(ctx, 10, rty + 4, '#c99328', 12, 2);
    px(ctx, 14, rty + 4, '#5ec8f2', 4, 2);
  } else if (armor === 'scout_jerkin') {
    // Emerald cloak + tan leather jerkin
    px(ctx, 7, ty, '#2b6136', 18, 10);
    px(ctx, 7, ty, '#3f874c', 4, 9);
    px(ctx, 8, ty, '#58ad63', 2, 5);
    px(ctx, 21, ty, '#3a7d46', 4, 9);
    px(ctx, 11, ty + 1, '#785031', 10, 9);
    px(ctx, 12, ty + 1, '#946640', 6, 5);
    px(ctx, 11, ty + 1, '#4a2f1a', 2, 2);
    px(ctx, 13, ty + 3, '#4a2f1a', 2, 2);
    px(ctx, 15, ty + 5, '#4a2f1a', 2, 2);
    px(ctx, 11, ty + 6, '#4a2f1a', 10, 2);
    px(ctx, 14, ty + 6, '#f0c654', 4, 2);
    px(ctx, 7, ty + 6, '#6e4729', 3, 3);
    px(ctx, 22, ty + 5, '#6e4729', 4, 3);
    px(ctx, 24, ty + (isAttack ? 4 : 5), '#f0c8a4', 2, 2);
  } else {
    // Unequipped armor: humble cloth adventurer tunic so putting on gear looks dramatic!
    px(ctx, 10, ty, '#8c7a65', 12, 10);
    px(ctx, 11, ty, '#a8947d', 8, 6);
    px(ctx, 10, ty + 7, '#70604e', 12, 3);
    px(ctx, 14, ty, '#6b5a48', 4, 2); // collar lace
    px(ctx, 10, ty + 6, '#4d3a2a', 12, 2); // simple leather belt
    px(ctx, 15, ty + 6, '#b09368', 2, 2);
    // Cloth sleeves & bare hands
    px(ctx, 7, ty + 1, '#82715d', 3, 5);
    px(ctx, 7, ty + 6, '#ecc39e', 3, 2);
    px(ctx, 22, ty + 1, '#82715d', 3, 5);
    px(ctx, 24, ty + 5, '#ecc39e', 3, 2);
  }
}

function shadeHex(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function drawHeadAndHelm(
  ctx: CanvasRenderingContext2D,
  classId: ClassId,
  pose: CharacterPose,
  armor: string | undefined,
  helm: string | undefined,
  cosmetics?: CharacterCosmetics
): void {
  const dip = pose === 'strideL' || pose === 'strideR' || pose === 'block' ? 1 : 0;
  const hy = 3 + dip;
  const customStyle = cosmetics?.hairStyle;
  const customColor = cosmetics?.hairColor;

  // 1. Equipped Traveler Helm (Plumed Polished Steel Greathelm!)
  if (helm === 'iron_coif' && !customStyle) {
    const steel = '#dce3ee';
    const steelHi = '#f5f9ff';
    const steelMid = '#b8c4d6';
    // Flowing golden helm crest plume
    px(ctx, 12, hy, '#d9a434', 8, 3);
    px(ctx, 13, hy - 1, '#f7d972', 6, 2);
    px(ctx, 11, hy + 1, '#b88322', 2, 2);
    px(ctx, 19, hy + 1, '#b88322', 2, 2);
    // Polished steel dome
    px(ctx, 10, hy + 2, steel, 12, 8);
    px(ctx, 9, hy + 4, steel, 14, 5);
    px(ctx, 11, hy + 2, steelHi, 6, 2);
    px(ctx, 10, hy + 4, steelHi, 3, 3);
    px(ctx, 20, hy + 4, steelMid, 3, 5);
    px(ctx, 11, hy + 8, steelMid, 10, 2);
    px(ctx, 12, hy + 9, '#a4b2c7', 8, 1);
    // Visor slit & eyes
    px(ctx, 11, hy + 5, '#2a303b', 10, 2);
    px(ctx, 12, hy + 5, '#15181f', 2, 2);
    px(ctx, 18, hy + 5, '#15181f', 2, 2);
    px(ctx, 15, hy + 5, steel, 2, 2);
    px(ctx, 12, hy + 5, '#596b85', 1, 1);
    px(ctx, 18, hy + 5, '#596b85', 1, 1);
    return;
  }

  // 2. Wizard starter iconic pointed sapphire hat (when wearing Initiate Robe & no helm/custom hair override)
  if (!helm && !customStyle && !customColor && classId === 'wizard' && armor === 'initiate_robe') {
    const sway = pose === 'float1' ? 1 : 0;
    px(ctx, 14 + sway, 1, '#3268ab', 5, 2);
    px(ctx, 16 + sway, 1, '#589be0', 2, 1);
    px(ctx, 12, 3, '#2b5b96', 8, 3);
    px(ctx, 13, 3, '#4c8bd1', 4, 2);
    px(ctx, 10, 6, '#234c80', 12, 3);
    px(ctx, 11, 6, '#3b76bd', 6, 2);
    px(ctx, 10, 8, '#e8bc4f', 12, 2);
    px(ctx, 14, 8, '#fff099', 4, 2);
    px(ctx, 6, 10, '#1f4473', 20, 2);
    px(ctx, 7, 10, '#3a75bd', 16, 1);
    // Shaded wizard face & short sage beard
    px(ctx, 11, 12, '#e6b896', 10, 5);
    px(ctx, 11, 12, '#c99773', 10, 1);
    px(ctx, 12, 13, '#f7d4b7', 7, 3);
    px(ctx, 13, 14, '#1b1817', 2, 2);
    px(ctx, 18, 14, '#1b1817', 2, 2);
    px(ctx, 13, 14, '#5ec8f2', 1, 1);
    px(ctx, 18, 14, '#5ec8f2', 1, 1);
    px(ctx, 13, 16, '#dbe6f5', 6, 2);
    px(ctx, 14, 17, '#ffffff', 4, 1);
    return;
  }

  // 3. Ranger starter iconic forest hood (or custom 'hooded' style with cloak/hair tint!)
  if (
    customStyle === 'hooded' ||
    (!helm && !customStyle && !customColor && classId === 'ranger' && armor === 'scout_jerkin')
  ) {
    const hoodBase = cosmetics?.cloakTint ?? '#3a7d46';
    const hoodHi = shadeHex(hoodBase, 1.28);
    const hoodDark = shadeHex(hoodBase, 0.72);
    px(ctx, 11, hy, hoodDark, 10, 2);
    px(ctx, 12, hy, hoodHi, 6, 1);
    px(ctx, 9, hy + 2, hoodBase, 14, 8);
    px(ctx, 10, hy + 2, hoodHi, 7, 3);
    px(ctx, 20, hy + 3, hoodDark, 3, 6);
    px(ctx, 11, hy + 4, '#ecc39e', 10, 6);
    px(ctx, 11, hy + 4, '#cfa27e', 10, 1);
    px(ctx, 12, hy + 5, '#f7d5b5', 7, 4);
    px(ctx, 13, hy + 6, '#1f1b18', 2, 2);
    px(ctx, 18, hy + 6, '#1f1b18', 2, 2);
    px(ctx, 13, hy + 6, '#ffffff', 1, 1);
    px(ctx, 18, hy + 6, '#ffffff', 1, 1);
    px(ctx, 10, hy + 9, hoodDark, 12, 2);
    px(ctx, 15, hy + 9, '#f0c654', 2, 2);
    return;
  }

  // 4. Bare Head with Class-Styled or Customized Hair (plus optional Crown of Embers!)
  const hair = customColor
    ? { base: customColor, hi: shadeHex(customColor, 1.28), dark: shadeHex(customColor, 0.7) }
    : classId === 'wizard'
      ? { base: '#b8c4d6', hi: '#e6eef8', dark: '#7e8da3' }
      : classId === 'ranger'
        ? { base: '#6e4226', hi: '#945d38', dark: '#4a2a16' }
        : { base: '#8c5d2e', hi: '#ba8447', dark: '#5e3c1b' };

  // Hair crown & style silhouette (classic | spiky | long)
  if (customStyle === 'spiky') {
    px(ctx, 10, hy + 2, hair.base, 12, 4);
    px(ctx, 9, hy + 4, hair.base, 14, 4);
    px(ctx, 10, hy, hair.hi, 2, 3);
    px(ctx, 14, hy - 1, hair.hi, 3, 4);
    px(ctx, 19, hy, hair.base, 3, 3);
    px(ctx, 8, hy + 2, hair.dark, 2, 3);
    px(ctx, 22, hy + 2, hair.dark, 2, 3);
  } else if (customStyle === 'long') {
    px(ctx, 9, hy + 2, hair.base, 14, 5);
    px(ctx, 8, hy + 4, hair.base, 16, 10);
    px(ctx, 11, hy + 2, hair.hi, 7, 2);
    px(ctx, 8, hy + 9, hair.dark, 3, 6);
    px(ctx, 21, hy + 9, hair.dark, 3, 6);
  } else {
    px(ctx, 10, hy + 2, hair.base, 12, 4);
    px(ctx, 9, hy + 4, hair.base, 14, 4);
    px(ctx, 11, hy + 2, hair.hi, 6, 2);
    px(ctx, 20, hy + 4, hair.dark, 3, 4);
  }
  // Warm face
  px(ctx, 11, hy + 4, '#ecc39e', 10, 6);
  px(ctx, 12, hy + 5, '#f7d5b5', 7, 4);
  // Hair bangs
  px(ctx, 11, hy + 4, hair.base, 10, 1);
  px(ctx, 11, hy + 5, hair.dark, 2, 1);
  px(ctx, 19, hy + 5, hair.dark, 2, 1);
  // Expressive eyes
  px(ctx, 13, hy + 6, '#1f1b18', 2, 2);
  px(ctx, 18, hy + 6, '#1f1b18', 2, 2);
  const eyeGlint = classId === 'wizard' ? '#5ec8f2' : '#ffffff';
  px(ctx, 13, hy + 6, eyeGlint, 1, 1);
  px(ctx, 18, hy + 6, eyeGlint, 1, 1);
  if (classId === 'wizard' && !customStyle) {
    px(ctx, 13, hy + 9, '#dbe6f5', 6, 2);
  }

  // Equipped Ashen Circlet (Crown of Embers!) resting boldly over the hero's hair
  if (helm === 'crown_of_embers') {
    px(ctx, 9, hy + 3, '#b87624', 14, 2);
    px(ctx, 10, hy + 3, '#f5c94c', 12, 1);
    px(ctx, 10, hy + 1, '#e5b94c', 2, 3);
    px(ctx, 20, hy + 1, '#e5b94c', 2, 3);
    px(ctx, 14, hy, '#f7d972', 4, 4);
    px(ctx, 15, hy - 1, '#fff099', 2, 2);
    px(ctx, 15, hy + 2, '#e6392e', 2, 3);
    px(ctx, 15, hy + 2, '#ff944d', 1, 2);
    px(ctx, 15, hy + 2, '#fff5b8', 1, 1);
  }
}

function drawOffhandShield(
  ctx: CanvasRenderingContext2D,
  pose: CharacterPose,
  offhand: string | undefined
): void {
  if (!offhand) return;
  const dip = pose === 'strideL' || pose === 'strideR' || pose === 'block' ? 1 : 0;
  const shieldBob = pose === 'strideL' ? 1 : 0;
  const isBlock = pose === 'block';
  const sx = isBlock ? 6 : 1;
  const sy = 16 + dip + shieldBob - (isBlock ? 2 : 0);

  if (offhand === 'pot_lid_buckler') {
    // Round wooden barrel training lid with iron rivet bar
    px(ctx, sx + 1, sy + 1, '#9a6738', 7, 7);
    px(ctx, sx, sy + 2, '#7c4f28', 9, 5);
    px(ctx, sx + 2, sy + 2, '#b8824a', 5, 5);
    px(ctx, sx + 4, sy + 2, '#94a3b8', 1, 5);
    px(ctx, sx + 3, sy + 4, '#e2e8f0', 3, 2);
  } else if (offhand === 'oak_buckler') {
    // Round oak & bronze buckler
    px(ctx, sx + 1, sy + 1, '#d9a441', 7, 8);
    px(ctx, sx, sy + 2, '#c48d2d', 9, 6);
    px(ctx, sx + 2, sy + 2, '#946134', 5, 6);
    px(ctx, sx + 1, sy + 3, '#7a4d26', 7, 4);
    px(ctx, sx + 3, sy + 4, '#f5d269', 3, 2);
    px(ctx, sx + 3, sy + 4, '#fff4b8', 1, 1);
  } else {
    // Tall gold-rimmed crimson Aegis Kite Shield
    px(ctx, sx, sy, '#f5d269', 8, 2);
    px(ctx, sx, sy + 2, '#e3b242', 8, 5);
    px(ctx, sx + 1, sy + 7, '#c99328', 6, 2);
    px(ctx, sx + 2, sy + 9, '#b37e1e', 4, 2);
    px(ctx, sx + 3, sy + 11, '#9e6b16', 2, 1);
    px(ctx, sx + 1, sy + 1, '#c9382e', 6, 6);
    px(ctx, sx + 1, sy + 1, '#e04f43', 3, 2);
    px(ctx, sx + 2, sy + 7, '#99221d', 4, 2);
    px(ctx, sx + 3, sy + 9, '#7d1915', 2, 1);
    px(ctx, sx + 3, sy + 2, '#fae084', 2, 6);
    px(ctx, sx + 2, sy + 4, '#f5d269', 4, 2);
  }
}

function drawWeapon(
  ctx: CanvasRenderingContext2D,
  pose: CharacterPose,
  weapon: string | undefined,
  ring: string | undefined
): void {
  const dip = pose === 'strideL' || pose === 'strideR' || pose === 'block' ? 1 : 0;
  const swordBob = pose === 'strideR' ? 1 : 0;
  const isAttack = pose === 'attack';

  // Ring gleam on weapon hand when Lutik Signet Ring is equipped
  if (ring === 'signet_of_lutik') {
    px(ctx, 25, 18 + dip, '#fde047', 2, 1);
    px(ctx, 26, 18 + dip, '#5ed17e', 1, 1);
  }

  if (!weapon) return;

  // === BEGINNER TRAINING WEAPONS (Lv.1–9 Sticks, Toy Wands & Slingshots) ===
  if (weapon === 'wooden_stick' || weapon === 'gnarled_oak_branch' || weapon === 'ironbark_stick') {
    const pal =
      weapon === 'ironbark_stick'
        ? { mid: '#5a4332', hi: '#8c6d53', leaf: '#38bdf8', leafHi: '#bae6fd', wrap: '#f59e0b' }
        : weapon === 'gnarled_oak_branch'
          ? { mid: '#8a5524', hi: '#c98a42', leaf: '#84cc16', leafHi: '#d9f99d', wrap: '#b45309' }
          : { mid: '#7c4f28', hi: '#b8824a', leaf: '#22c55e', leafHi: '#86efac', wrap: '#d9b37c' };
    if (isAttack) {
      px(ctx, 21, 18, pal.mid, 10, 2);
      px(ctx, 22, 18, pal.hi, 8, 1);
      px(ctx, 29, 16, pal.leaf, 3, 2);
      px(ctx, 30, 16, pal.leafHi, 1, 1);
      px(ctx, 22, 19, pal.wrap, 2, 2);
    } else {
      const wy = 16 + dip + swordBob;
      px(ctx, 27, wy - 10, pal.mid, 2, 14);
      px(ctx, 27, wy - 9, pal.hi, 1, 12);
      px(ctx, 29, wy - 7, pal.mid, 1, 3);
      px(ctx, 26, wy - 11, pal.leaf, 3, 2);
      px(ctx, 27, wy - 12, pal.leafHi, 2, 1);
      px(ctx, 29, wy - 8, pal.leaf, 2, 2);
      px(ctx, 27, wy + 1, pal.wrap, 2, 2);
    }
    return;
  }

  if (weapon === 'toy_wand' || weapon === 'sparkler_toy_wand' || weapon === 'moonbeam_toy_wand') {
    const pal =
      weapon === 'moonbeam_toy_wand'
        ? { dark: '#64748b', hi: '#cbd5e1', rib: '#8b5cf6', starOut: '#6366f1', starMid: '#a5b4fc' }
        : weapon === 'sparkler_toy_wand'
          ? { dark: '#b45309', hi: '#f59e0b', rib: '#ec4899', starOut: '#ea580c', starMid: '#fb923c' }
          : { dark: '#a67542', hi: '#e0b882', rib: '#3b82f6', starOut: '#f59e0b', starMid: '#fde047' };
    const sx = isAttack ? 28 : 27;
    const sy = isAttack ? 14 : 15 + dip + swordBob;
    if (isAttack) {
      px(ctx, 22, 18, pal.dark, 7, 2);
      px(ctx, 22, 18, pal.hi, 6, 1);
      px(ctx, 23, 19, pal.rib, 2, 2);
      px(ctx, 28, 16, pal.starOut, 4, 5);
      px(ctx, 29, 17, pal.starMid, 2, 3);
      px(ctx, 29, 18, '#ffffff', 2, 1);
    } else {
      px(ctx, sx, sy - 6, pal.dark, 2, 10);
      px(ctx, sx, sy - 5, pal.hi, 1, 8);
      px(ctx, sx, sy + 1, pal.rib, 2, 2);
      px(ctx, sx - 1, sy - 9, pal.starOut, 4, 4);
      px(ctx, sx, sy - 10, pal.starMid, 2, 5);
      px(ctx, sx - 1, sy - 8, pal.starMid, 4, 2);
      px(ctx, sx, sy - 8, '#ffffff', 1, 1);
    }
    return;
  }

  if (weapon === 'slingshot' || weapon === 'oak_slingshot' || weapon === 'catacomb_slingshot') {
    const pal =
      weapon === 'catacomb_slingshot'
        ? { mid: '#e2d6be', hi: '#f8f3e6', grip: '#334155', band: '#22c55e', bandHi: '#86efac', stone: '#38bdf8' }
        : weapon === 'oak_slingshot'
          ? { mid: '#92400e', hi: '#d97706', grip: '#15803d', band: '#f59e0b', bandHi: '#fde047', stone: '#e2e8f0' }
          : { mid: '#7c4f28', hi: '#b8824a', grip: '#9a3412', band: '#dc2626', bandHi: '#f87171', stone: '#cbd5e1' };
    const by = 14 + dip + (pose === 'strideL' ? 1 : 0);
    if (isAttack) {
      px(ctx, 25, by + 3, pal.mid, 2, 5);
      px(ctx, 26, by, pal.hi, 2, 4);
      px(ctx, 28, by + 1, pal.mid, 2, 4);
      px(ctx, 22, by + 2, pal.band, 6, 1);
      px(ctx, 23, by + 3, pal.bandHi, 5, 1);
      px(ctx, 29, by + 1, pal.stone, 3, 2);
      px(ctx, 30, by + 1, '#ffffff', 1, 1);
    } else {
      px(ctx, 26, by + 3, pal.mid, 2, 5);
      px(ctx, 26, by + 4, pal.grip, 2, 2);
      px(ctx, 25, by, pal.hi, 2, 4);
      px(ctx, 28, by, pal.mid, 2, 4);
      px(ctx, 26, by + 1, pal.band, 3, 1);
      px(ctx, 26, by, pal.stone, 2, 2);
      px(ctx, 27, by, '#ffffff', 1, 1);
    }
    return;
  }

  // === SWORDS ===
  if (weapon === 'iron_runeblade' || weapon === 'valen_greatsword' || weapon === 'moonlit_claymore') {
    const pal =
      weapon === 'moonlit_claymore'
        ? { edge: '#f5e8ff', mid: '#c084fc', dark: '#6b21a8', guard: '#e9d5ff', guardDark: '#9333ea', pommel: '#fde047' }
        : weapon === 'valen_greatsword'
          ? { edge: '#ffffff', mid: '#93c5fd', dark: '#3b6ca8', guard: '#f7d972', guardDark: '#b88322', pommel: '#60a5fa' }
          : { edge: '#ffffff', mid: '#dbe4f2', dark: '#91a1b8', guard: '#f7d972', guardDark: '#c28c25', pommel: '#f5d269' };

    if (isAttack) {
      // Sweeping forward horizontal sword cleave!
      px(ctx, 22, 17, pal.guard, 2, 5);
      px(ctx, 24, 18, pal.edge, 7, 1);
      px(ctx, 24, 19, pal.mid, 7, 2);
      px(ctx, 24, 21, pal.dark, 6, 1);
      px(ctx, 30, 19, '#ffffff', 2, 2);
      px(ctx, 19, 19, pal.pommel, 2, 2);
    } else {
      const wy = 16 + dip + swordBob;
      const bladeLen = weapon === 'iron_runeblade' ? 14 : 15;
      const tipY = Math.max(1, wy - bladeLen);
      px(ctx, 27, tipY, pal.edge, 1, 2);
      px(ctx, 27, tipY + 2, pal.edge, 1, wy - tipY - 2);
      px(ctx, 28, tipY + 1, pal.mid, 1, wy - tipY - 1);
      px(ctx, 29, tipY + 2, pal.dark, 1, wy - tipY - 2);
      if (weapon === 'moonlit_claymore') {
        px(ctx, 28, tipY + 4, '#ffffff', 1, 2);
        px(ctx, 28, tipY + 8, '#ffffff', 1, 2);
      }
      px(ctx, 25, wy, pal.guard, 6, 2);
      px(ctx, 25, wy + 1, pal.guardDark, 6, 1);
      px(ctx, 27, wy + 2, '#4a2e1b', 2, 3);
      px(ctx, 27, wy + 5, pal.pommel, 2, 2);
    }
    return;
  }

  // === STAVES ===
  if (weapon === 'apprentice_staff' || weapon === 'frostweave_spire' || weapon === 'archlich_scepter') {
    const pal =
      weapon === 'archlich_scepter'
        ? { shaft: '#3b2b4a', shaftHi: '#62487a', metal: '#f5c94c', orb: '#c084fc', orbHi: '#f5d0fe', orbDark: '#6b21a8' }
        : weapon === 'frostweave_spire'
          ? { shaft: '#6c8aa8', shaftHi: '#b4d6f5', metal: '#e2f1ff', orb: '#38bdf8', orbHi: '#ffffff', orbDark: '#0369a1' }
          : { shaft: '#6b4222', shaftHi: '#9c673b', metal: '#e8bc4f', orb: '#7ae3ff', orbHi: '#ffffff', orbDark: '#2f9ed6' };

    const sx = isAttack ? 28 : 27;
    const sy = isAttack ? 11 : 13;
    px(ctx, sx, sy, pal.shaft, 2, 16);
    px(ctx, sx, sy, pal.shaftHi, 1, 15);
    px(ctx, sx - 2, sy - 2, pal.metal, 6, 2);
    px(ctx, sx - 2, sy - 4, pal.metal, 1, 3);
    px(ctx, sx + 3, sy - 4, pal.metal, 1, 3);
    px(ctx, sx - 1, sy - 6, pal.orbDark, 4, 5);
    px(ctx, sx, sy - 7, pose === 'float1' || isAttack ? pal.orbHi : pal.orb, 2, 5);
    px(ctx, sx, sy - 6, '#ffffff', 1, 2);
    if (isAttack) {
      px(ctx, sx - 2, sy - 8, pal.orbHi, 6, 1);
    }
    return;
  }

  // === BOWS ===
  if (weapon === 'ashwood_bow' || weapon === 'windrunner_longbow' || weapon === 'eclipse_warbow') {
    const pal =
      weapon === 'eclipse_warbow'
        ? { limb: '#45223b', hi: '#c94a59', tip: '#f7d972', str: '#f5d0fe', arrow: '#fde047' }
        : weapon === 'windrunner_longbow'
          ? { limb: '#2b6e48', hi: '#5ec985', tip: '#e2f2e9', str: '#e6f7ef', arrow: '#7ef5a8' }
          : { limb: '#8f5b2c', hi: '#c99352', tip: '#c99352', str: '#e6dfd1', arrow: '#e8f0fa' };

    const by = 12 + dip;
    const bowShift = pose === 'strideL' ? 1 : 0;
    if (isAttack) {
      px(ctx, 24, by, pal.str, 1, 4);
      px(ctx, 23, by + 4, pal.str, 1, 3);
      px(ctx, 24, by + 7, pal.str, 1, 4);
      px(ctx, 25, by - 1, pal.tip, 2, 2);
      px(ctx, 27, by, pal.hi, 2, 3);
      px(ctx, 28, by + 3, pal.limb, 2, 5);
      px(ctx, 28, by + 4, pal.hi, 1, 3);
      px(ctx, 27, by + 8, pal.hi, 2, 3);
      px(ctx, 25, by + 10, pal.tip, 2, 2);
      px(ctx, 23, by + 5, pal.arrow, 8, 1);
      px(ctx, 29, by + 4, '#ffffff', 3, 3);
    } else {
      px(ctx, 25 + bowShift, by + 1, pal.str, 1, 12);
      px(ctx, 25 + bowShift, by, pal.tip, 2, 2);
      px(ctx, 27 + bowShift, by + 1, pal.hi, 2, 3);
      px(ctx, 28 + bowShift, by + 4, pal.limb, 2, 6);
      px(ctx, 28 + bowShift, by + 5, pal.hi, 1, 4);
      px(ctx, 27 + bowShift, by + 10, pal.hi, 2, 3);
      px(ctx, 25 + bowShift, by + 12, pal.tip, 2, 2);
      px(ctx, 24 + bowShift, by + 6, '#754e2b', 6, 1);
      px(ctx, 29 + bowShift, by + 5, pal.arrow, 2, 3);
    }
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

    if (isAttack) {
      // Forward whip/bonk with the fishing pole!
      px(ctx, 22, 18, pal.shaft, 9, 2);
      px(ctx, 23, 18, pal.hi, 7, 1);
      px(ctx, 24, 20, pal.reel, 2, 2);
      px(ctx, 30, 19, pal.line, 1, 5);
      px(ctx, 30, 24, pal.bobber, 2, 2);
    } else {
      const ry = 17 + dip + swordBob;
      // Angled cane rod rising up-right with hanging line + bobber
      px(ctx, 25, ry + 1, pal.shaft, 2, 3);
      px(ctx, 26, ry - 2, pal.shaft, 2, 4);
      px(ctx, 27, ry - 6, pal.shaft, 2, 5);
      px(ctx, 28, ry - 10, pal.hi, 1, 5);
      px(ctx, 29, ry - 13, pal.hi, 1, 4);
      px(ctx, 26, ry - 1, pal.reel, 2, 2);
      // Thin fishing line & bobber swaying off tip
      px(ctx, 30, ry - 12, pal.line, 1, 8);
      px(ctx, 29, ry - 4, pal.bobber, 2, 2);
      px(ctx, 29, ry - 5, '#ffffff', 2, 1);
    }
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

    if (isAttack) {
      // Forward woodchop swing!
      px(ctx, 22, 18, pal.haft, 8, 2);
      px(ctx, 27, 15, pal.blade, 4, 4);
      px(ctx, 30, 15, pal.edge, 1, 4);
      px(ctx, 27, 15, pal.dark, 1, 3);
      px(ctx, 26, 17, pal.trim, 2, 3);
    } else {
      const ay = 16 + dip + swordBob;
      px(ctx, 26, ay - 8, pal.haft, 2, 14);
      px(ctx, 26, ay - 7, '#a87544', 1, 11);
      // Curved single-bit axe head
      px(ctx, 27, ay - 9, pal.dark, 4, 5);
      px(ctx, 28, ay - 9, pal.blade, 3, 5);
      px(ctx, 30, ay - 8, pal.edge, 1, 4);
      px(ctx, 26, ay - 8, pal.trim, 2, 2);
    }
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

    if (isAttack) {
      px(ctx, 22, 18, pal.haft, 8, 2);
      px(ctx, 28, 14, pal.head, 2, 9);
      px(ctx, 29, 14, pal.hi, 1, 4);
      px(ctx, 27, 14, pal.dark, 1, 2);
      px(ctx, 27, 21, pal.dark, 1, 2);
    } else {
      const py = 16 + dip + swordBob;
      px(ctx, 27, py - 8, pal.haft, 2, 14);
      // Curved double-pronged pickaxe head
      px(ctx, 24, py - 9, pal.dark, 8, 2);
      px(ctx, 25, py - 9, pal.head, 6, 2);
      px(ctx, 26, py - 9, pal.hi, 4, 1);
      px(ctx, 23, py - 8, pal.head, 2, 2);
      px(ctx, 30, py - 8, pal.head, 2, 2);
    }
  }
}

function drawCapeBehind(
  ctx: CanvasRenderingContext2D,
  pose: CharacterPose,
  cape: string | undefined,
  cloakTint?: string | null
): void {
  if (!cape && !cloakTint) return;
  const pal = cloakTint
    ? { dark: shadeHex(cloakTint, 0.65), mid: cloakTint, hi: shadeHex(cloakTint, 1.28), trim: '#facc15' }
    : cape === 'starlight_mantle'
      ? { dark: '#1c2b59', mid: '#3a5ec4', hi: '#7dd3fc', trim: '#fde047' }
      : cape === 'crypt_warden_cloak'
        ? { dark: '#271e2b', mid: '#4b3854', hi: '#8a6899', trim: '#f59e0b' }
        : cape === 'angler_cape'
          ? { dark: '#184a36', mid: '#2f855a', hi: '#68d391', trim: '#f6e05e' }
          : { dark: '#6b1d24', mid: '#a8323e', hi: '#d95763', trim: '#e5b94c' };

  const sway = pose === 'strideL' || pose === 'attack' ? -2 : pose === 'strideR' || pose === 'float1' ? -1 : 0;
  const dip = pose === 'strideL' || pose === 'strideR' || pose === 'block' ? 1 : 0;
  const cy = 13 + dip;

  // Shoulder mantle & flowing cape tail billowing behind the character's back
  px(ctx, 7 + sway, cy, pal.dark, 7, 12);
  px(ctx, 5 + sway, cy + 3, pal.dark, 6, 11);
  px(ctx, 4 + sway, cy + 7, pal.dark, 5, 8);
  px(ctx, 6 + sway, cy + 2, pal.mid, 5, 11);
  px(ctx, 5 + sway, cy + 6, pal.mid, 4, 8);
  px(ctx, 7 + sway, cy + 2, pal.hi, 2, 9);
  // Gold / luminous hem border
  px(ctx, 4 + sway, cy + 13, pal.trim, 7, 1);
  if (cape === 'starlight_mantle') {
    px(ctx, 6 + sway, cy + 5, '#ffffff', 1, 1);
    px(ctx, 8 + sway, cy + 9, '#fef08a', 1, 1);
  }
}

function drawAmuletAndGlovesAccent(
  ctx: CanvasRenderingContext2D,
  pose: CharacterPose,
  amulet: string | undefined,
  gloves: string | undefined
): void {
  const dip = pose === 'strideL' || pose === 'strideR' || pose === 'block' ? 1 : 0;
  if (amulet) {
    const gem =
      amulet === 'starlight_pendant' ? '#7dd3fc' : amulet === 'harvesters_charm' ? '#6ee787' : '#fbbf24';
    px(ctx, 14, 13 + dip, '#e5b94c', 4, 1);
    px(ctx, 15, 14 + dip, gem, 2, 2);
  }
  if (gloves) {
    const cuff =
      gloves === 'astral_gloves'
        ? '#7dd3fc'
        : gloves === 'crypt_gauntlets'
          ? '#f59e0b'
          : gloves === 'woodsman_grips'
            ? '#6ee787'
            : '#c99352';
    px(ctx, 21, 18 + dip, cuff, 3, 2);
  }
}

const characterSpriteCache = new Map<string, HTMLCanvasElement>();
const MAX_CHARACTER_CACHE = 480;

export function getCharacterSprite(
  classId: ClassId,
  pose: CharacterPose = 'idle',
  equipped?: EquippedAppearance,
  cosmetics?: CharacterCosmetics
): HTMLCanvasElement {
  const eq = equipped ?? getShowcaseAppearance(classId);
  const key = `${classId}|${pose}|${eq.weapon ?? ''}|${eq.offhand ?? ''}|${eq.armor ?? ''}|${eq.helm ?? ''}|${eq.boots ?? ''}|${eq.ring ?? ''}|${eq.cape ?? ''}|${eq.gloves ?? ''}|${eq.amulet ?? ''}|${cosmetics?.hairStyle ?? ''}|${cosmetics?.hairColor ?? ''}|${cosmetics?.cloakTint ?? ''}`;
  const cached = characterSpriteCache.get(key);
  if (cached) return cached;

  const outlineColor = classId === 'wizard' ? '#161b26' : classId === 'ranger' ? '#181f16' : '#1c1511';
  const canvas = makeCanvas(32, 32, (ctx) => {
    drawCapeBehind(ctx, pose, eq.cape, cosmetics?.cloakTint);
    drawLegsAndBoots(ctx, classId, pose, eq.armor, eq.boots);
    drawTorsoAndArms(ctx, classId, pose, eq.armor, eq.weapon);
    drawAmuletAndGlovesAccent(ctx, pose, eq.amulet, eq.gloves);
    drawHeadAndHelm(ctx, classId, pose, eq.armor, eq.helm, cosmetics);
    drawOffhandShield(ctx, pose, eq.offhand);
    drawWeapon(ctx, pose, eq.weapon, eq.ring);
  });

  const outlined = applyPixelOutline(canvas, outlineColor);
  if (characterSpriteCache.size >= MAX_CHARACTER_CACHE) {
    const oldest = characterSpriteCache.keys().next().value;
    if (oldest) characterSpriteCache.delete(oldest);
  }
  characterSpriteCache.set(key, outlined);
  return outlined;
}
