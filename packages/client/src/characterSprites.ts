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
  | 'slash_fore'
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

interface PoseMetrics {
  dip: number;
  shiftX: number;
  isAttackPose: boolean;
  isWideLunge: boolean;
  isCrouch: boolean;
  isKneel: boolean;
  isLeap: boolean;
  isBackView: boolean;
}

function getPoseMetrics(pose: CharacterPose): PoseMetrics {
  switch (pose) {
    case 'windup_fore':
      return { dip: 0, shiftX: -1, isAttackPose: true, isWideLunge: false, isCrouch: false, isKneel: false, isLeap: false, isBackView: false };
    case 'slash_fore':
      return { dip: 1, shiftX: 1, isAttackPose: true, isWideLunge: true, isCrouch: false, isKneel: false, isLeap: false, isBackView: false };
    case 'slash_back':
      return { dip: 0, shiftX: 1, isAttackPose: true, isWideLunge: true, isCrouch: false, isKneel: false, isLeap: false, isBackView: false };
    case 'poke_coil':
      return { dip: 2, shiftX: -2, isAttackPose: true, isWideLunge: false, isCrouch: true, isKneel: false, isLeap: false, isBackView: false };
    case 'poke_thrust':
      return { dip: 1, shiftX: 2, isAttackPose: true, isWideLunge: true, isCrouch: false, isKneel: false, isLeap: false, isBackView: false };
    case 'bonk_leap':
      return { dip: -2, shiftX: 0, isAttackPose: true, isWideLunge: false, isCrouch: false, isKneel: false, isLeap: true, isBackView: false };
    case 'bonk_slam':
      return { dip: 3, shiftX: 1, isAttackPose: true, isWideLunge: true, isCrouch: true, isKneel: false, isLeap: false, isBackView: false };
    case 'spin_back':
      return { dip: 1, shiftX: 0, isAttackPose: true, isWideLunge: true, isCrouch: false, isKneel: false, isLeap: false, isBackView: true };
    case 'circle_salute':
      return { dip: 0, shiftX: 0, isAttackPose: true, isWideLunge: false, isCrouch: false, isKneel: false, isLeap: false, isBackView: false };
    case 'circle_plunge':
      return { dip: 3, shiftX: 0, isAttackPose: true, isWideLunge: false, isCrouch: false, isKneel: true, isLeap: false, isBackView: false };
    case 'focus_stance':
      return { dip: 2, shiftX: 0, isAttackPose: true, isWideLunge: false, isCrouch: true, isKneel: false, isLeap: false, isBackView: false };
    case 'bow_draw':
      return { dip: 1, shiftX: -1, isAttackPose: true, isWideLunge: true, isCrouch: false, isKneel: false, isLeap: false, isBackView: false };
    case 'bow_release':
      return { dip: 0, shiftX: 0, isAttackPose: true, isWideLunge: true, isCrouch: false, isKneel: false, isLeap: false, isBackView: false };
    case 'mage_cast_l':
      return { dip: 1, shiftX: 1, isAttackPose: true, isWideLunge: false, isCrouch: false, isKneel: false, isLeap: false, isBackView: false };
    case 'mage_cast_r':
      return { dip: 0, shiftX: 1, isAttackPose: true, isWideLunge: false, isCrouch: false, isKneel: false, isLeap: false, isBackView: false };
    case 'mage_channel':
      return { dip: -1, shiftX: 0, isAttackPose: true, isWideLunge: false, isCrouch: false, isKneel: false, isLeap: false, isBackView: false };
    case 'attack':
      return { dip: 0, shiftX: 0, isAttackPose: true, isWideLunge: true, isCrouch: false, isKneel: false, isLeap: false, isBackView: false };
    case 'block':
      return { dip: 1, shiftX: 0, isAttackPose: false, isWideLunge: false, isCrouch: false, isKneel: false, isLeap: false, isBackView: false };
    case 'strideL':
    case 'strideR':
      return { dip: 1, shiftX: 0, isAttackPose: false, isWideLunge: false, isCrouch: false, isKneel: false, isLeap: false, isBackView: false };
    default:
      return { dip: 0, shiftX: 0, isAttackPose: false, isWideLunge: false, isCrouch: false, isKneel: false, isLeap: false, isBackView: false };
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

function drawLegsAndBoots(
  ctx: CanvasRenderingContext2D,
  classId: ClassId,
  pose: CharacterPose,
  armor: string | undefined,
  boots: string | undefined
): void {
  const pm = getPoseMetrics(pose);
  // Wizard wearing robe levitates cleanly (showing robe hem + optional glowing Strider Boots peeking beneath!)
  if (classId === 'wizard' && armor === 'initiate_robe') {
    const hemShift =
      pose === 'float1' || pose === 'strideR' || pose === 'mage_cast_r'
        ? -1
        : pose === 'mage_cast_l'
          ? 2
          : 1;
    const hemY = 26 + Math.min(1, pm.dip);
    px(ctx, 8 + hemShift, hemY, '#3c7cc7', 16, 2);
    px(ctx, 9 + hemShift, hemY + 2, '#66aef5', 5, 1);
    px(ctx, 17 + hemShift, hemY + 2, '#66aef5', 5, 1);
    if (boots === 'strider_boots') {
      px(ctx, 11, hemY + 2, '#4a6651', 4, 3);
      px(ctx, 11, hemY + 2, '#f5d269', 4, 1);
      px(ctx, 17, hemY + 2, '#4a6651', 4, 3);
      px(ctx, 17, hemY + 2, '#f5d269', 4, 1);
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

  const isBlock = pose === 'block' || pose === 'circle_salute';

  if (pm.isLeap) {
    // Airborne tucked knees for Bonk leap!
    px(ctx, 10, 20, legTrail, 4, 4);
    px(ctx, 9, 24, bootTrail, 5, 3);
    px(ctx, 9, 24, bootHi, 4, 1);
    px(ctx, 17, 19, leg, 4, 4);
    px(ctx, 17, 19, legHi, 1, 4);
    px(ctx, 17, 23, boot, 5, 4);
    px(ctx, 17, 23, bootHi, 4, 1);
  } else if (pm.isKneel) {
    // Heroic knee-drop stance for Circle of Protection sword plunge!
    px(ctx, 9, 25, legTrail, 5, 3);
    px(ctx, 8, 28, bootTrail, 6, 3);
    px(ctx, 8, 28, bootHi, 4, 1);
    px(ctx, 18, 24, leg, 4, 4);
    px(ctx, 18, 24, legHi, 1, 4);
    px(ctx, 18, 28, boot, 5, 3);
    px(ctx, 18, 28, bootHi, 4, 1);
  } else if (pm.isCrouch) {
    // Grounded low squat for Bonk slam, Poke coil, and Focus crouch
    px(ctx, 8, 24, legTrail, 5, 3);
    px(ctx, 7, 27, bootTrail, 6, 4);
    px(ctx, 7, 27, bootHi, 4, 1);
    px(ctx, 18, 24, leg, 5, 3);
    px(ctx, 18, 24, legHi, 1, 3);
    px(ctx, 18, 27, boot, 6, 4);
    px(ctx, 18, 27, bootHi, 4, 1);
  } else if (pm.isWideLunge) {
    // Wide forward combat lunge stance
    const lx = pm.shiftX;
    px(ctx, 8 + lx, 23, legTrail, 4, 4);
    px(ctx, 7 + lx, 27, bootTrail, 5, 4);
    px(ctx, 7 + lx, 27, bootHi, 4, 1);
    px(ctx, 18 + lx, 22, leg, 4, 5);
    px(ctx, 18 + lx, 22, legHi, 1, 5);
    px(ctx, 18 + lx, 27, boot, 5, 4);
    px(ctx, 18 + lx, 27, bootHi, 4, 1);
  } else if (isBlock || pose === 'windup_fore') {
    // Braced defensive / coiled wind-up stance
    const lx = pm.shiftX;
    px(ctx, 10 + lx, 23, leg, 4, 4);
    px(ctx, 9 + lx, 27, boot, 5, 4);
    px(ctx, 9 + lx, 27, bootHi, 4, 1);
    px(ctx, 17 + lx, 23, leg, 4, 4);
    px(ctx, 17 + lx, 27, boot, 5, 4);
    px(ctx, 17 + lx, 27, bootHi, 4, 1);
  } else if (
    pose === 'idle' ||
    pose === 'float0' ||
    pose === 'float1' ||
    pose === 'mage_cast_l' ||
    pose === 'mage_cast_r' ||
    pose === 'mage_channel'
  ) {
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
  if (armor === 'warden_plate' && !pm.isAttackPose && pose !== 'strideL' && pose !== 'strideR') {
    px(ctx, 11, 24, '#e5b94c', 4, 1);
    px(ctx, 17, 24, '#e5b94c', 4, 1);
  }
}

function drawPoseArms(
  ctx: CanvasRenderingContext2D,
  pose: CharacterPose,
  tx: number,
  ty: number,
  pal: {
    arm: string;
    armHi: string;
    armDark: string;
    hand: string;
    handHi: string;
    pauldron?: string;
    pauldronHi?: string;
    pauldronDark?: string;
    seam: string;
  },
  swordBob: number
): void {
  // Subtle 1px inner dark separation seams along torso flanks so arms read cleanly beneath shoulders
  px(ctx, tx + 9, ty + 2, pal.seam, 1, 6);
  px(ctx, tx + 22, ty + 2, pal.seam, 1, 6);

  const drawPauldrons = (lyOff = 0, ryOff = 0) => {
    if (!pal.pauldron) return;
    px(ctx, tx + 6, ty + lyOff, pal.pauldron, 4, 3);
    px(ctx, tx + 6, ty + lyOff, pal.pauldronHi ?? pal.pauldron, 3, 1);
    px(ctx, tx + 6, ty + lyOff + 2, pal.pauldronDark ?? pal.seam, 4, 1);

    px(ctx, tx + 22, ty + ryOff, pal.pauldron, 4, 3);
    px(ctx, tx + 23, ty + ryOff, pal.pauldronHi ?? pal.pauldron, 3, 1);
    px(ctx, tx + 22, ty + ryOff + 2, pal.pauldronDark ?? pal.seam, 4, 1);
  };

  if (pose === 'windup_fore') {
    // Back arm tucked with shield; weapon arm coiled up-back over shoulder
    px(ctx, tx + 7, ty + 3, pal.arm, 3, 5);
    px(ctx, tx + 7, ty + 3, pal.armHi, 1, 4);
    px(ctx, tx + 22, ty + 1, pal.arm, 3, 4);
    px(ctx, tx + 23, ty - 2, pal.arm, 3, 4);
    px(ctx, tx + 24, ty - 3, pal.hand, 3, 3);
    px(ctx, tx + 24, ty - 3, pal.handHi, 2, 1);
    drawPauldrons(0, -1);
    return;
  }

  if (pose === 'slash_fore') {
    // Sweeping low-forward forehand arm extension
    px(ctx, tx + 6, ty + 3, pal.armDark, 3, 5);
    px(ctx, tx + 22, ty + 3, pal.arm, 4, 3);
    px(ctx, tx + 22, ty + 3, pal.armHi, 3, 1);
    px(ctx, tx + 24, ty + 5, pal.arm, 3, 3);
    px(ctx, tx + 25, ty + 7, pal.hand, 3, 3);
    px(ctx, tx + 25, ty + 7, pal.handHi, 2, 1);
    drawPauldrons(0, 0);
    return;
  }

  if (pose === 'slash_back') {
    // Rising backhand reverse swipe — weapon arm sweeps high-forward!
    px(ctx, tx + 6, ty + 4, pal.armDark, 3, 5);
    px(ctx, tx + 22, ty + 1, pal.arm, 4, 3);
    px(ctx, tx + 22, ty + 1, pal.armHi, 3, 1);
    px(ctx, tx + 24, ty - 1, pal.arm, 3, 3);
    px(ctx, tx + 25, ty - 2, pal.hand, 3, 3);
    px(ctx, tx + 25, ty - 2, pal.handHi, 2, 1);
    drawPauldrons(0, -1);
    return;
  }

  if (pose === 'poke_coil') {
    // Coiled low: shield braced left, sword arm pulled tight back at waist
    px(ctx, tx + 6, ty + 2, pal.arm, 4, 4);
    px(ctx, tx + 21, ty + 3, pal.armDark, 3, 4);
    px(ctx, tx + 19, ty + 5, pal.hand, 3, 3);
    px(ctx, tx + 19, ty + 5, pal.handHi, 2, 1);
    drawPauldrons(0, 0);
    return;
  }

  if (pose === 'poke_thrust') {
    // Full-extension horizontal spear/sword punch straight forward!
    px(ctx, tx + 5, ty + 3, pal.armDark, 4, 4);
    px(ctx, tx + 22, ty + 3, pal.arm, 6, 3);
    px(ctx, tx + 22, ty + 3, pal.armHi, 5, 1);
    px(ctx, tx + 27, ty + 3, pal.hand, 3, 3);
    px(ctx, tx + 27, ty + 3, pal.handHi, 2, 1);
    drawPauldrons(0, 0);
    return;
  }

  if (pose === 'bonk_leap') {
    // Both arms hoisted HIGH overhead for the crashing Bonk wind-up!
    px(ctx, tx + 8, ty - 3, pal.arm, 3, 6);
    px(ctx, tx + 8, ty - 3, pal.armHi, 1, 5);
    px(ctx, tx + 20, ty - 4, pal.arm, 3, 7);
    px(ctx, tx + 20, ty - 4, pal.armHi, 1, 6);
    px(ctx, tx + 11, ty - 5, pal.hand, 3, 3);
    px(ctx, tx + 18, ty - 5, pal.hand, 3, 3);
    px(ctx, tx + 18, ty - 5, pal.handHi, 2, 1);
    drawPauldrons(-1, -1);
    return;
  }

  if (pose === 'bonk_slam') {
    // Both arms hammered down-forward into crushing slam impact!
    px(ctx, tx + 8, ty + 4, pal.armDark, 3, 4);
    px(ctx, tx + 21, ty + 3, pal.arm, 4, 4);
    px(ctx, tx + 22, ty + 3, pal.armHi, 3, 1);
    px(ctx, tx + 23, ty + 6, pal.hand, 4, 3);
    px(ctx, tx + 23, ty + 6, pal.handHi, 2, 1);
    drawPauldrons(0, 1);
    return;
  }

  if (pose === 'circle_salute') {
    // Two-handed central sword salute held proudly in front of chest!
    px(ctx, tx + 8, ty + 3, pal.arm, 4, 3);
    px(ctx, tx + 11, ty + 4, pal.arm, 3, 3);
    px(ctx, tx + 20, ty + 3, pal.arm, 4, 3);
    px(ctx, tx + 18, ty + 4, pal.arm, 3, 3);
    px(ctx, tx + 14, ty + 3, pal.hand, 4, 3);
    px(ctx, tx + 15, ty + 3, pal.handHi, 2, 1);
    drawPauldrons(0, 0);
    return;
  }

  if (pose === 'circle_plunge') {
    // Kneeling two-handed plunge straight down into the earth!
    px(ctx, tx + 8, ty + 3, pal.arm, 4, 4);
    px(ctx, tx + 20, ty + 3, pal.arm, 4, 4);
    px(ctx, tx + 12, ty + 5, pal.arm, 8, 3);
    px(ctx, tx + 14, ty + 5, pal.hand, 4, 3);
    px(ctx, tx + 15, ty + 5, pal.handHi, 2, 1);
    drawPauldrons(0, 0);
    return;
  }

  if (pose === 'spin_back') {
    // Back-view Cleave spin: arms stretched laterally mid-whirl
    px(ctx, tx + 4, ty + 3, pal.armDark, 5, 3);
    px(ctx, tx + 23, ty + 3, pal.arm, 5, 3);
    px(ctx, tx + 23, ty + 3, pal.armHi, 4, 1);
    px(ctx, tx + 27, ty + 3, pal.hand, 3, 3);
    drawPauldrons(0, 0);
    return;
  }

  if (pose === 'bow_draw') {
    // Unmistakable side-profile archery draw: front arm straight to bow, back hand drawn tight to cheek!
    px(ctx, tx + 8, ty + 2, pal.arm, 5, 3);
    px(ctx, tx + 8, ty + 2, pal.armHi, 4, 1);
    px(ctx, tx + 12, ty + 1, pal.hand, 3, 3);
    px(ctx, tx + 12, ty + 1, pal.handHi, 2, 1);
    // Front bow arm extended straight forward
    px(ctx, tx + 21, ty + 2, pal.arm, 6, 3);
    px(ctx, tx + 21, ty + 2, pal.armHi, 5, 1);
    px(ctx, tx + 26, ty + 2, pal.hand, 3, 3);
    px(ctx, tx + 26, ty + 2, pal.handHi, 2, 1);
    drawPauldrons(0, 0);
    return;
  }

  if (pose === 'bow_release') {
    // Crisp bowstring snap follow-through: drawing hand kicked back-up, front arm locked steady
    px(ctx, tx + 5, ty + 1, pal.arm, 5, 3);
    px(ctx, tx + 5, ty + 1, pal.armHi, 4, 1);
    px(ctx, tx + 4, ty, pal.hand, 3, 3);
    px(ctx, tx + 21, ty + 2, pal.arm, 6, 3);
    px(ctx, tx + 21, ty + 2, pal.armHi, 5, 1);
    px(ctx, tx + 26, ty + 2, pal.hand, 3, 3);
    drawPauldrons(0, 0);
    return;
  }

  if (pose === 'focus_stance') {
    // Tense archer / battle focus stance: both arms braced close and poised
    px(ctx, tx + 7, ty + 3, pal.arm, 4, 4);
    px(ctx, tx + 10, ty + 4, pal.hand, 3, 3);
    px(ctx, tx + 21, ty + 3, pal.arm, 4, 4);
    px(ctx, tx + 24, ty + 4, pal.hand, 3, 3);
    px(ctx, tx + 24, ty + 4, pal.handHi, 2, 1);
    drawPauldrons(0, 0);
    return;
  }

  if (pose === 'mage_cast_l') {
    // Low-forward staff flick + poised off-hand
    px(ctx, tx + 6, ty + 2, pal.arm, 4, 4);
    px(ctx, tx + 5, ty + 5, pal.hand, 3, 2);
    px(ctx, tx + 22, ty + 3, pal.arm, 5, 3);
    px(ctx, tx + 22, ty + 3, pal.armHi, 4, 1);
    px(ctx, tx + 26, ty + 4, pal.hand, 3, 2);
    drawPauldrons(0, 0);
    return;
  }

  if (pose === 'mage_cast_r') {
    // High reverse weave: off-hand raised sparking + staff arm high-forward
    px(ctx, tx + 5, ty - 1, pal.arm, 4, 4);
    px(ctx, tx + 4, ty - 2, pal.hand, 3, 2);
    px(ctx, tx + 22, ty + 1, pal.arm, 5, 3);
    px(ctx, tx + 22, ty + 1, pal.armHi, 4, 1);
    px(ctx, tx + 26, ty, pal.hand, 3, 2);
    drawPauldrons(-1, -1);
    return;
  }

  if (pose === 'mage_channel') {
    // Levitating channel: both arms lifted skyward
    px(ctx, tx + 6, ty - 2, pal.arm, 4, 5);
    px(ctx, tx + 5, ty - 4, pal.hand, 3, 3);
    px(ctx, tx + 22, ty - 2, pal.arm, 4, 5);
    px(ctx, tx + 23, ty - 4, pal.hand, 3, 3);
    drawPauldrons(-1, -1);
    return;
  }

  // Standard idle / walk / classic attack / block arms emerging cleanly beneath pauldrons
  const isClassicAttack = pose === 'attack';
  px(ctx, tx + 7, ty + 3, pal.arm, 3, 5);
  px(ctx, tx + 7, ty + 3, pal.armHi, 1, 4);
  px(ctx, tx + 9, ty + 3, pal.armDark, 1, 5);

  px(ctx, tx + 22, ty + 3, pal.arm, 3, 5 + swordBob);
  px(ctx, tx + 22, ty + 3, pal.armHi, 1, 4);
  px(ctx, tx + 24, ty + 3, pal.armDark, 1, 4 + swordBob);
  px(ctx, tx + 24, ty + (isClassicAttack ? 4 : 5) + swordBob, pal.hand, 3, 3);
  px(ctx, tx + 24, ty + (isClassicAttack ? 4 : 5) + swordBob, pal.handHi, 2, 1);
  drawPauldrons(0, 0);
}

function drawTorsoAndArms(
  ctx: CanvasRenderingContext2D,
  classId: ClassId,
  pose: CharacterPose,
  armor: string | undefined,
  weapon: string | undefined
): void {
  const pm = getPoseMetrics(pose);
  const tx = pm.shiftX;
  const ty = 13 + pm.dip;
  const swordBob = pose === 'strideR' ? 1 : 0;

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
    px(ctx, tx + 6, ty - 5, '#8c5a30', 3, 7);
    px(ctx, tx + 5, ty - 7, '#f2ede4', 2, 3);
    px(
      ctx,
      tx + 8,
      ty - 6,
      weapon === 'eclipse_warbow' ? '#ff6b6b' : weapon === 'windrunner_longbow' ? '#7ef5a8' : '#d9534f',
      2,
      2
    );
  }

  if (armor === 'squire_hauberk') {
    const steel = '#dce3ee';
    const steelHi = '#f5f9ff';
    const steelMid = '#b8c4d6';
    px(ctx, tx + 10, ty, '#3f5b85', 12, 10);
    px(ctx, tx + 11, ty, '#5172a3', 9, 6);
    px(ctx, tx + 10, ty + 7, '#31486b', 12, 3);
    if (pm.isBackView) {
      // Back-view steel surcoat & shoulder strap during 360° Cleave spin
      px(ctx, tx + 11, ty + 1, '#31486b', 10, 6);
      px(ctx, tx + 12, ty + 2, '#b8c4d6', 8, 2);
      px(ctx, tx + 10, ty + 6, '#4d3220', 12, 2);
      px(ctx, tx + 11, ty + 9, '#d6a438', 10, 1);
    } else {
      // Gold collar & heraldic chest cross
      px(ctx, tx + 13, ty, '#e8bc4f', 6, 1);
      px(ctx, tx + 13, ty + 3, '#f5d269', 6, 2);
      px(ctx, tx + 15, ty + 2, '#f5d269', 2, 4);
      px(ctx, tx + 13, ty + 5, '#b88627', 6, 1);
      // Belt & tasset trim
      px(ctx, tx + 10, ty + 6, '#4d3220', 12, 2);
      px(ctx, tx + 14, ty + 6, '#f2ca5c', 4, 2);
      px(ctx, tx + 11, ty + 9, '#d6a438', 10, 1);
    }
    drawPoseArms(
      ctx,
      pose,
      tx,
      ty,
      {
        arm: steel,
        armHi: steelHi,
        armDark: steelMid,
        hand: steel,
        handHi: steelHi,
        pauldron: '#d9a434',
        pauldronHi: '#f7d972',
        pauldronDark: '#9e6f1c',
        seam: '#1c2436'
      },
      swordBob
    );
  } else if (armor === 'warden_plate') {
    const obs = '#2b2d38';
    const obsHi = '#4c5269';
    const obsDark = '#1b1d26';
    px(ctx, tx + 9, ty, obs, 14, 10);
    px(ctx, tx + 10, ty, obsHi, 10, 6);
    px(ctx, tx + 9, ty + 7, obsDark, 14, 3);
    if (!pm.isBackView) {
      px(ctx, tx + 12, ty, '#e5b94c', 8, 1);
      px(ctx, tx + 14, ty + 2, '#ff6e30', 4, 4);
      px(ctx, tx + 15, ty + 3, '#fde047', 2, 2);
    }
    px(ctx, tx + 9, ty + 6, '#b88322', 14, 2);
    px(ctx, tx + 14, ty + 6, '#fff099', 4, 2);
    px(ctx, tx + 10, ty + 9, '#e5b94c', 12, 1);
    drawPoseArms(
      ctx,
      pose,
      tx,
      ty,
      {
        arm: obs,
        armHi: obsHi,
        armDark: obsDark,
        hand: obsHi,
        handHi: '#e5b94c',
        pauldron: '#c99328',
        pauldronHi: '#fae084',
        pauldronDark: '#7a5411',
        seam: '#13151d'
      },
      swordBob
    );
  } else if (armor === 'initiate_robe') {
    const rty = classId === 'wizard' ? 16 + pm.dip : ty;
    px(ctx, tx + 9, rty, '#27548a', 14, 11);
    px(ctx, tx + 10, rty, '#356eb3', 10, 9);
    px(ctx, tx + 11, rty + 1, '#4e8ed4', 4, 7);
    if (!pm.isBackView) {
      // Gold vertical embroidery & sapphire belt gem
      px(ctx, tx + 14, rty + 1, '#e8bc4f', 4, 10);
      px(ctx, tx + 15, rty + 1, '#fff099', 2, 9);
      px(ctx, tx + 10, rty + 4, '#c99328', 12, 2);
      px(ctx, tx + 14, rty + 4, '#5ec8f2', 4, 2);
    }
    drawPoseArms(
      ctx,
      pose,
      tx,
      rty - 1,
      {
        arm: '#2b5b96',
        armHi: '#4884c9',
        armDark: '#1c3d66',
        hand: '#f2cca8',
        handHi: '#ffe4c7',
        pauldron: '#356eb3',
        pauldronHi: '#5a9be3',
        pauldronDark: '#e8bc4f',
        seam: '#162c4a'
      },
      swordBob
    );
  } else if (armor === 'scout_jerkin') {
    // Emerald cloak + tan leather jerkin
    px(ctx, tx + 7, ty, '#2b6136', 18, 10);
    px(ctx, tx + 7, ty, '#3f874c', 4, 9);
    px(ctx, tx + 8, ty, '#58ad63', 2, 5);
    px(ctx, tx + 21, ty, '#3a7d46', 4, 9);
    if (!pm.isBackView) {
      px(ctx, tx + 11, ty + 1, '#785031', 10, 9);
      px(ctx, tx + 12, ty + 1, '#946640', 6, 5);
      px(ctx, tx + 11, ty + 1, '#4a2f1a', 2, 2);
      px(ctx, tx + 13, ty + 3, '#4a2f1a', 2, 2);
      px(ctx, tx + 15, ty + 5, '#4a2f1a', 2, 2);
      px(ctx, tx + 11, ty + 6, '#4a2f1a', 10, 2);
      px(ctx, tx + 14, ty + 6, '#f0c654', 4, 2);
    }
    drawPoseArms(
      ctx,
      pose,
      tx,
      ty,
      {
        arm: '#6e4729',
        armHi: '#946640',
        armDark: '#4a2f1a',
        hand: '#f0c8a4',
        handHi: '#ffe2c4',
        pauldron: '#3a7d46',
        pauldronHi: '#58ad63',
        pauldronDark: '#244f2d',
        seam: '#1d3621'
      },
      swordBob
    );
  } else {
    // Unequipped armor: humble cloth adventurer tunic so putting on gear looks dramatic!
    px(ctx, tx + 10, ty, '#8c7a65', 12, 10);
    px(ctx, tx + 11, ty, '#a8947d', 8, 6);
    px(ctx, tx + 10, ty + 7, '#70604e', 12, 3);
    if (!pm.isBackView) {
      px(ctx, tx + 14, ty, '#6b5a48', 4, 2); // collar lace
      px(ctx, tx + 10, ty + 6, '#4d3a2a', 12, 2); // simple leather belt
      px(ctx, tx + 15, ty + 6, '#b09368', 2, 2);
    }
    drawPoseArms(
      ctx,
      pose,
      tx,
      ty,
      {
        arm: '#82715d',
        armHi: '#a8947d',
        armDark: '#5e5040',
        hand: '#ecc39e',
        handHi: '#f7d8bc',
        seam: '#3d3228'
      },
      swordBob
    );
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
  const pm = getPoseMetrics(pose);
  const hx = pm.shiftX;
  const hy = 3 + pm.dip;
  const customStyle = cosmetics?.hairStyle;
  const customColor = cosmetics?.hairColor;

  ctx.save();
  if (hx !== 0) ctx.translate(hx, 0);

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
    if (!pm.isBackView) {
      // Visor slit & eyes
      px(ctx, 11, hy + 5, '#2a303b', 10, 2);
      px(ctx, 12, hy + 5, '#15181f', 2, 2);
      px(ctx, 18, hy + 5, '#15181f', 2, 2);
      px(ctx, 15, hy + 5, steel, 2, 2);
      px(ctx, 12, hy + 5, '#596b85', 1, 1);
      px(ctx, 18, hy + 5, '#596b85', 1, 1);
    } else {
      // Back-view steel ridge + neck guard during 360° Cleave spin
      px(ctx, 15, hy + 2, steelHi, 2, 7);
      px(ctx, 10, hy + 8, '#7b8a9e', 12, 2);
    }
    ctx.restore();
    return;
  }

  // 2. Wizard starter iconic pointed sapphire hat (when wearing Initiate Robe & no helm/custom hair override)
  if (!helm && !customStyle && !customColor && classId === 'wizard' && armor === 'initiate_robe') {
    const sway = pose === 'float1' || pose === 'mage_cast_r' ? 1 : pose === 'mage_cast_l' ? -1 : 0;
    const wy = Math.max(-1, pm.dip);
    px(ctx, 14 + sway, 1 + wy, '#3268ab', 5, 2);
    px(ctx, 16 + sway, 1 + wy, '#589be0', 2, 1);
    px(ctx, 12, 3 + wy, '#2b5b96', 8, 3);
    px(ctx, 13, 3 + wy, '#4c8bd1', 4, 2);
    px(ctx, 10, 6 + wy, '#234c80', 12, 3);
    px(ctx, 11, 6 + wy, '#3b76bd', 6, 2);
    px(ctx, 10, 8 + wy, '#e8bc4f', 12, 2);
    px(ctx, 14, 8 + wy, '#fff099', 4, 2);
    px(ctx, 6, 10 + wy, '#1f4473', 20, 2);
    px(ctx, 7, 10 + wy, '#3a75bd', 16, 1);
    if (!pm.isBackView) {
      // Shaded wizard face & short sage beard
      px(ctx, 11, 12 + wy, '#e6b896', 10, 5);
      px(ctx, 11, 12 + wy, '#c99773', 10, 1);
      px(ctx, 12, 13 + wy, '#f7d4b7', 7, 3);
      px(ctx, 13, 14 + wy, '#1b1817', 2, 2);
      px(ctx, 18, 14 + wy, '#1b1817', 2, 2);
      px(ctx, 13, 14 + wy, '#5ec8f2', 1, 1);
      px(ctx, 18, 14 + wy, '#5ec8f2', 1, 1);
      px(ctx, 13, 16 + wy, '#dbe6f5', 6, 2);
      px(ctx, 14, 17 + wy, '#ffffff', 4, 1);
    } else {
      px(ctx, 11, 12 + wy, '#b8c4d6', 10, 5);
    }
    ctx.restore();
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
    if (!pm.isBackView) {
      px(ctx, 11, hy + 4, '#ecc39e', 10, 6);
      px(ctx, 11, hy + 4, '#cfa27e', 10, 1);
      px(ctx, 12, hy + 5, '#f7d5b5', 7, 4);
      px(ctx, 13, hy + 6, '#1f1b18', 2, 2);
      px(ctx, 18, hy + 6, '#1f1b18', 2, 2);
      px(ctx, 13, hy + 6, '#ffffff', 1, 1);
      px(ctx, 18, hy + 6, '#ffffff', 1, 1);
    }
    px(ctx, 10, hy + 9, hoodDark, 12, 2);
    px(ctx, 15, hy + 9, '#f0c654', 2, 2);
    ctx.restore();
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
  if (!pm.isBackView) {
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
  } else {
    px(ctx, 10, hy + 4, hair.base, 12, 6);
    px(ctx, 10, hy + 8, hair.dark, 12, 2);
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
  ctx.restore();
}

function drawOffhandShield(
  ctx: CanvasRenderingContext2D,
  pose: CharacterPose,
  offhand: string | undefined
): void {
  if (!offhand) return;
  const pm = getPoseMetrics(pose);
  // During two-handed sword salute / plunge / Bonk leap, sling shield cleanly to the left hip/back
  const shieldBob = pose === 'strideL' ? 1 : 0;
  const isBlock = pose === 'block';
  const sx =
    isBlock || pose === 'poke_coil'
      ? 6 + pm.shiftX
      : pose === 'spin_back'
        ? 11
        : pose === 'circle_salute' || pose === 'circle_plunge' || pose === 'bonk_leap'
          ? 2
          : 1 + pm.shiftX;
  const sy =
    16 +
    pm.dip +
    shieldBob -
    (isBlock ? 2 : pose === 'slash_back' ? 1 : pose === 'bonk_leap' ? 2 : 0);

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
  const pm = getPoseMetrics(pose);
  const dip = pm.dip;
  const shiftX = pm.shiftX;
  const swordBob = pose === 'strideR' ? 1 : 0;
  const isAttack = pm.isAttackPose;

  // Ring gleam on weapon hand when Lutik Signet Ring is equipped
  if (ring === 'signet_of_lutik' && !pm.isBackView) {
    px(ctx, 25 + shiftX, 18 + dip, '#fde047', 2, 1);
    px(ctx, 26 + shiftX, 18 + dip, '#5ed17e', 1, 1);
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

    if (pose === 'bonk_leap') {
      // Stick hoisted HIGH overhead two-handed for the leaping BONK wind-up!
      px(ctx, 11, 3, pal.mid, 14, 3);
      px(ctx, 12, 3, pal.hi, 12, 1);
      px(ctx, 14, 5, pal.wrap, 5, 2);
      px(ctx, 8, 1, pal.leaf, 4, 3);
      px(ctx, 9, 1, pal.leafHi, 2, 1);
      px(ctx, 24, 2, pal.mid, 3, 4);
    } else if (pose === 'bonk_slam') {
      // Crushing overhead BONK impact angled straight into the earth!
      px(ctx, 22, 19, pal.wrap, 3, 2);
      px(ctx, 24, 20, pal.mid, 3, 3);
      px(ctx, 25, 22, pal.mid, 3, 4);
      px(ctx, 27, 25, pal.mid, 3, 4);
      px(ctx, 24, 20, pal.hi, 1, 3);
      px(ctx, 26, 23, pal.hi, 1, 3);
      px(ctx, 28, 26, pal.leaf, 3, 3);
      px(ctx, 29, 26, pal.leafHi, 2, 1);
    } else if (pose === 'windup_fore') {
      // Cocked back over right shoulder
      px(ctx, 22, 6, pal.mid, 3, 6);
      px(ctx, 20, 3, pal.mid, 3, 5);
      px(ctx, 21, 3, pal.hi, 1, 6);
      px(ctx, 18, 1, pal.leaf, 4, 3);
      px(ctx, 23, 10, pal.wrap, 3, 2);
    } else if (pose === 'slash_fore') {
      // Sweeping low-forward diagonal smash
      px(ctx, 23, 19, pal.wrap, 3, 2);
      px(ctx, 25, 20, pal.mid, 4, 2);
      px(ctx, 27, 22, pal.mid, 4, 2);
      px(ctx, 26, 20, pal.hi, 3, 1);
      px(ctx, 29, 23, pal.leaf, 3, 2);
    } else if (pose === 'slash_back') {
      // Rising upward backhand club flick!
      px(ctx, 23, 12, pal.wrap, 3, 2);
      px(ctx, 25, 9, pal.mid, 3, 4);
      px(ctx, 27, 6, pal.mid, 3, 4);
      px(ctx, 26, 7, pal.hi, 1, 5);
      px(ctx, 28, 4, pal.leaf, 3, 3);
      px(ctx, 29, 4, pal.leafHi, 2, 1);
    } else if (pose === 'poke_coil') {
      // Drawn back horizontally at waist
      px(ctx, 16, 19, pal.mid, 10, 2);
      px(ctx, 17, 19, pal.hi, 8, 1);
      px(ctx, 18, 20, pal.wrap, 2, 2);
      px(ctx, 25, 18, pal.leaf, 2, 2);
    } else if (pose === 'poke_thrust' || isAttack) {
      // Full-reach horizontal forward poke!
      const px0 = pose === 'poke_thrust' ? 22 : 21;
      px(ctx, px0, 17, pal.mid, 10, 2);
      px(ctx, px0 + 1, 17, pal.hi, 8, 1);
      px(ctx, px0 + 7, 15, pal.leaf, 3, 2);
      px(ctx, px0 + 8, 15, pal.leafHi, 1, 1);
      px(ctx, px0 + 1, 18, pal.wrap, 2, 2);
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
    if (pose === 'mage_cast_r' || pose === 'mage_channel') {
      const sx = pose === 'mage_channel' ? 24 : 26;
      const sy = pose === 'mage_channel' ? 7 : 10;
      px(ctx, sx, sy, pal.dark, 2, 9);
      px(ctx, sx, sy, pal.hi, 1, 8);
      px(ctx, sx, sy + 6, pal.rib, 2, 2);
      px(ctx, sx - 2, sy - 4, pal.starOut, 6, 5);
      px(ctx, sx - 1, sy - 3, pal.starMid, 4, 3);
      px(ctx, sx, sy - 2, '#ffffff', 2, 1);
    } else if (pose === 'mage_cast_l' || isAttack) {
      px(ctx, 22, 18, pal.dark, 7, 2);
      px(ctx, 22, 18, pal.hi, 6, 1);
      px(ctx, 23, 19, pal.rib, 2, 2);
      px(ctx, 28, 16, pal.starOut, 4, 5);
      px(ctx, 29, 17, pal.starMid, 2, 3);
      px(ctx, 29, 18, '#ffffff', 2, 1);
    } else {
      const sx = 27;
      const sy = 15 + dip + swordBob;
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
    if (pose === 'bow_draw') {
      // Dramatic pulled-back slingshot band!
      px(ctx, 26, by + 3, pal.mid, 2, 5);
      px(ctx, 26, by, pal.hi, 2, 4);
      px(ctx, 29, by, pal.mid, 2, 4);
      px(ctx, 16, by + 2, pal.band, 12, 1);
      px(ctx, 16, by + 3, pal.bandHi, 11, 1);
      px(ctx, 14, by + 1, pal.stone, 3, 3);
      px(ctx, 15, by + 1, '#ffffff', 1, 1);
    } else if (pose === 'bow_release' || isAttack) {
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

  // === SWORDS (all knight blades & claymores) ===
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
        ? { edge: '#f5e8ff', mid: '#c084fc', dark: '#6b21a8', guard: '#e9d5ff', guardDark: '#9333ea', pommel: '#fde047' }
        : weapon === 'valen_greatsword' || weapon.includes('frost') || weapon.includes('mithril')
          ? { edge: '#ffffff', mid: '#93c5fd', dark: '#3b6ca8', guard: '#f7d972', guardDark: '#b88322', pommel: '#60a5fa' }
          : weapon.includes('ember') || weapon.includes('crimson') || weapon.includes('caldera')
            ? { edge: '#fffbeb', mid: '#fb923c', dark: '#9a3412', guard: '#facc15', guardDark: '#b45309', pommel: '#ef4444' }
            : { edge: '#ffffff', mid: '#dbe4f2', dark: '#91a1b8', guard: '#f7d972', guardDark: '#c28c25', pommel: '#f5d269' };

    if (pose === 'circle_salute') {
      // Sacred two-handed vertical blade salute right down the center line!
      px(ctx, 15, 1, pal.edge, 2, 14);
      px(ctx, 16, 2, pal.mid, 1, 13);
      px(ctx, 17, 3, pal.dark, 1, 12);
      px(ctx, 15, 1, '#ffffff', 2, 3);
      px(ctx, 12, 15, pal.guard, 8, 2);
      px(ctx, 12, 16, pal.guardDark, 8, 1);
      px(ctx, 15, 17, '#4a2e1b', 2, 3);
      px(ctx, 15, 20, pal.pommel, 2, 2);
    } else if (pose === 'circle_plunge') {
      // Kneeling Knight plunging sword straight DOWN into the earth!
      px(ctx, 15, 16, pal.pommel, 2, 2);
      px(ctx, 15, 18, '#4a2e1b', 2, 3);
      px(ctx, 12, 20, pal.guard, 8, 2);
      px(ctx, 12, 21, pal.guardDark, 8, 1);
      px(ctx, 15, 22, pal.edge, 2, 9);
      px(ctx, 16, 22, pal.mid, 1, 9);
      px(ctx, 17, 22, pal.dark, 1, 8);
      // Golden ground-consecration spark at blade tip!
      px(ctx, 13, 30, '#fef08a', 6, 1);
    } else if (pose === 'windup_fore') {
      // Blade cocked diagonally UP-BACK behind shoulder for readable anticipation!
      px(ctx, 22, 9, pal.guard, 4, 2);
      px(ctx, 23, 11, pal.pommel, 2, 2);
      px(ctx, 21, 7, pal.edge, 3, 2);
      px(ctx, 19, 5, pal.edge, 3, 2);
      px(ctx, 17, 3, pal.edge, 3, 2);
      px(ctx, 15, 1, '#ffffff', 3, 2);
      px(ctx, 22, 7, pal.mid, 2, 2);
      px(ctx, 20, 5, pal.mid, 2, 2);
      px(ctx, 18, 3, pal.dark, 2, 2);
    } else if (pose === 'slash_fore') {
      // Heavy downward-forward diagonal forehand swipe follow-through!
      px(ctx, 22, 19, pal.pommel, 2, 2);
      px(ctx, 24, 19, pal.guard, 2, 4);
      px(ctx, 25, 21, pal.edge, 3, 2);
      px(ctx, 27, 23, pal.edge, 3, 2);
      px(ctx, 29, 25, '#ffffff', 2, 3);
      px(ctx, 26, 22, pal.mid, 3, 2);
      px(ctx, 28, 24, pal.dark, 3, 2);
    } else if (pose === 'slash_back') {
      // Sweeping UPWARD-FORWARD backhand reverse slash!
      px(ctx, 23, 13, pal.pommel, 2, 2);
      px(ctx, 24, 10, pal.guard, 4, 2);
      px(ctx, 26, 8, pal.edge, 3, 2);
      px(ctx, 27, 6, pal.edge, 3, 2);
      px(ctx, 29, 3, '#ffffff', 2, 3);
      px(ctx, 27, 8, pal.mid, 2, 2);
      px(ctx, 28, 6, pal.dark, 2, 2);
    } else if (pose === 'poke_coil') {
      // Coiled low at hip, blade aimed flat forward like a lance
      px(ctx, 15, 19, pal.pommel, 2, 2);
      px(ctx, 17, 18, pal.guard, 2, 4);
      px(ctx, 19, 19, pal.edge, 8, 1);
      px(ctx, 19, 20, pal.mid, 8, 1);
      px(ctx, 26, 19, '#ffffff', 2, 2);
    } else if (pose === 'poke_thrust' || pose === 'spin_back') {
      // Full-reach horizontal piercing thrust / Cleave spin whip!
      px(ctx, 22, 16, pal.pommel, 2, 2);
      px(ctx, 24, 15, pal.guard, 2, 5);
      px(ctx, 26, 16, pal.edge, 5, 1);
      px(ctx, 26, 17, pal.mid, 5, 2);
      px(ctx, 26, 19, pal.dark, 4, 1);
      px(ctx, 30, 17, '#ffffff', 2, 2);
    } else if (pose === 'bonk_leap') {
      // Greatsword raised high horizontally overhead!
      px(ctx, 10, 4, pal.edge, 14, 2);
      px(ctx, 11, 6, pal.mid, 12, 1);
      px(ctx, 8, 4, '#ffffff', 3, 2);
      px(ctx, 22, 3, pal.guard, 2, 5);
      px(ctx, 24, 4, pal.pommel, 2, 2);
    } else if (pose === 'bonk_slam') {
      // Overhead sword smash plunged forward-down!
      px(ctx, 23, 19, pal.guard, 4, 2);
      px(ctx, 25, 21, pal.edge, 2, 4);
      px(ctx, 27, 24, pal.edge, 2, 4);
      px(ctx, 28, 27, '#ffffff', 3, 3);
      px(ctx, 26, 22, pal.mid, 2, 4);
    } else if (isAttack) {
      // Classic forward horizontal sword cleave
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
        ? { shaft: '#3b2b4a', shaftHi: '#62487a', metal: '#f5c94c', orb: '#c084fc', orbHi: '#f5d0fe', orbDark: '#6b21a8' }
        : weapon === 'frostweave_spire' || weapon.includes('frost') || weapon.includes('glacier')
          ? { shaft: '#6c8aa8', shaftHi: '#b4d6f5', metal: '#e2f1ff', orb: '#38bdf8', orbHi: '#ffffff', orbDark: '#0369a1' }
          : weapon.includes('solar') || weapon.includes('ember') || weapon.includes('flame')
            ? { shaft: '#5c2d16', shaftHi: '#9a4822', metal: '#facc15', orb: '#fb923c', orbHi: '#fef08a', orbDark: '#c2410c' }
            : { shaft: '#6b4222', shaftHi: '#9c673b', metal: '#e8bc4f', orb: '#7ae3ff', orbHi: '#ffffff', orbDark: '#2f9ed6' };

    if (pose === 'mage_channel') {
      // Staff hoisted high with radiant arcane crown + twin orb flares!
      const sx = 25;
      const sy = 9;
      px(ctx, sx, sy, pal.shaft, 2, 18);
      px(ctx, sx, sy, pal.shaftHi, 1, 17);
      px(ctx, sx - 2, sy - 2, pal.metal, 6, 2);
      px(ctx, sx - 2, sy - 5, pal.orbDark, 6, 5);
      px(ctx, sx - 1, sy - 6, pal.orbHi, 4, 5);
      px(ctx, sx, sy - 5, '#ffffff', 2, 3);
      // Off-hand arcane spark floating above left palm
      px(ctx, 5, 8, pal.orb, 3, 3);
      px(ctx, 6, 9, '#ffffff', 1, 1);
    } else if (pose === 'mage_cast_l') {
      // Forward angled cast thrust!
      px(ctx, 21, 17, pal.shaft, 8, 2);
      px(ctx, 21, 17, pal.shaftHi, 7, 1);
      px(ctx, 27, 15, pal.metal, 2, 6);
      px(ctx, 28, 16, pal.orbDark, 3, 4);
      px(ctx, 29, 16, pal.orbHi, 2, 3);
      px(ctx, 30, 17, '#ffffff', 2, 2);
    } else if (pose === 'mage_cast_r') {
      // High reverse arcane flourish + glowing left casting palm!
      const sx = 27;
      const sy = 10;
      px(ctx, sx, sy, pal.shaft, 2, 16);
      px(ctx, sx, sy, pal.shaftHi, 1, 15);
      px(ctx, sx - 2, sy - 2, pal.metal, 6, 2);
      px(ctx, sx - 1, sy - 6, pal.orbHi, 4, 5);
      px(ctx, sx, sy - 5, '#ffffff', 2, 2);
      px(ctx, sx - 2, sy - 8, pal.orb, 6, 1);
      px(ctx, 4, 9, pal.orbHi, 3, 3);
      px(ctx, 5, 10, '#ffffff', 1, 1);
    } else {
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
    }
    return;
  }

  // === BOWS (High-Contrast Archery Readability!) ===
  const isBow =
    weapon === 'ashwood_bow' ||
    weapon === 'windrunner_longbow' ||
    weapon === 'eclipse_warbow' ||
    weapon.includes('bow') ||
    weapon.includes('recurve');
  if (isBow) {
    const pal =
      weapon === 'eclipse_warbow' || weapon.includes('eclipse') || weapon.includes('caldera')
        ? { limb: '#45223b', hi: '#e05a6b', tip: '#f7d972', str: '#fae8ff', arrow: '#fde047', fletch: '#f87171' }
        : weapon === 'windrunner_longbow' || weapon.includes('wind') || weapon.includes('aurora')
          ? { limb: '#2b6e48', hi: '#6ee7a0', tip: '#f0fdf4', str: '#ecfdf5', arrow: '#bef264', fletch: '#34d399' }
          : weapon.includes('mithril')
            ? { limb: '#334155', hi: '#93c5fd', tip: '#f8fafc', str: '#e0f2fe', arrow: '#bae6fd', fletch: '#38bdf8' }
            : { limb: '#78441e', hi: '#d9a05b', tip: '#f7d972', str: '#fff8e7', arrow: '#f8fafc', fletch: '#ef4444' };

    const by = 11 + dip;
    const bowShift = pose === 'strideL' ? 1 : 0;

    if (pose === 'bow_draw') {
      // Unmistakable high-contrast full archery draw: curved recurve bow flexed at x=26..29,
      // bright taut `<` bowstring pulled back to drawing hand at x=14, and glowing-fletched arrow across!
      px(ctx, 25, by - 1, pal.tip, 2, 2);
      px(ctx, 27, by, pal.hi, 2, 3);
      px(ctx, 28, by + 3, pal.limb, 2, 6);
      px(ctx, 28, by + 4, pal.hi, 1, 4);
      px(ctx, 27, by + 9, pal.hi, 2, 3);
      px(ctx, 25, by + 11, pal.tip, 2, 2);

      // Stepped bright taut bowstring pulling back to cheek (x=25 -> x=14 -> x=25)
      px(ctx, 24, by + 1, pal.str, 1, 1);
      px(ctx, 22, by + 2, pal.str, 2, 1);
      px(ctx, 19, by + 3, pal.str, 3, 1);
      px(ctx, 16, by + 4, pal.str, 3, 1);
      px(ctx, 14, by + 5, pal.str, 2, 2);
      px(ctx, 16, by + 7, pal.str, 3, 1);
      px(ctx, 19, by + 8, pal.str, 3, 1);
      px(ctx, 22, by + 9, pal.str, 2, 1);
      px(ctx, 24, by + 10, pal.str, 1, 1);

      // Bold nocked arrow spanning from cheek hand straight past the bow riser!
      px(ctx, 13, by + 4, pal.fletch, 3, 3);
      px(ctx, 16, by + 5, '#d6b485', 13, 1);
      px(ctx, 16, by + 6, '#5c3c1e', 12, 1);
      px(ctx, 28, by + 4, pal.arrow, 3, 3);
      px(ctx, 30, by + 5, '#ffffff', 2, 1);
    } else if (pose === 'bow_release') {
      // Snapped vertical bowstring + slight limb recoil after loosing arrow!
      px(ctx, 25, by + 1, pal.str, 1, 11);
      px(ctx, 25, by - 1, pal.tip, 2, 2);
      px(ctx, 27, by, pal.hi, 2, 3);
      px(ctx, 28, by + 3, pal.limb, 2, 6);
      px(ctx, 28, by + 4, pal.hi, 1, 4);
      px(ctx, 27, by + 9, pal.hi, 2, 3);
      px(ctx, 25, by + 11, pal.tip, 2, 2);
      // Bright twang pixel glint off the snapped string
      px(ctx, 26, by + 5, '#ffffff', 2, 1);
    } else if (pose === 'focus_stance') {
      // Crouched Focus stance: bow held ready with radiant emerald-white charged arrow tip!
      px(ctx, 24, by + 1, pal.str, 1, 11);
      px(ctx, 24, by, pal.tip, 2, 2);
      px(ctx, 26, by + 1, pal.hi, 2, 3);
      px(ctx, 27, by + 4, pal.limb, 2, 5);
      px(ctx, 26, by + 9, pal.hi, 2, 3);
      px(ctx, 24, by + 11, pal.tip, 2, 2);
      px(ctx, 20, by + 6, '#4de3c1', 9, 1);
      px(ctx, 28, by + 5, '#ffffff', 3, 3);
    } else if (isAttack) {
      px(ctx, 24, by + 1, pal.str, 1, 4);
      px(ctx, 23, by + 5, pal.str, 1, 3);
      px(ctx, 24, by + 8, pal.str, 1, 4);
      px(ctx, 25, by, pal.tip, 2, 2);
      px(ctx, 27, by + 1, pal.hi, 2, 3);
      px(ctx, 28, by + 4, pal.limb, 2, 5);
      px(ctx, 28, by + 5, pal.hi, 1, 3);
      px(ctx, 27, by + 9, pal.hi, 2, 3);
      px(ctx, 25, by + 11, pal.tip, 2, 2);
      px(ctx, 23, by + 6, pal.arrow, 8, 1);
      px(ctx, 29, by + 5, '#ffffff', 3, 3);
    } else {
      px(ctx, 25 + bowShift, by + 2, pal.str, 1, 12);
      px(ctx, 25 + bowShift, by + 1, pal.tip, 2, 2);
      px(ctx, 27 + bowShift, by + 2, pal.hi, 2, 3);
      px(ctx, 28 + bowShift, by + 5, pal.limb, 2, 6);
      px(ctx, 28 + bowShift, by + 6, pal.hi, 1, 4);
      px(ctx, 27 + bowShift, by + 11, pal.hi, 2, 3);
      px(ctx, 25 + bowShift, by + 13, pal.tip, 2, 2);
      px(ctx, 24 + bowShift, by + 7, '#754e2b', 6, 1);
      px(ctx, 29 + bowShift, by + 6, pal.arrow, 2, 3);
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
  const pm = getPoseMetrics(pose);
  const pal = cloakTint
    ? { dark: shadeHex(cloakTint, 0.65), mid: cloakTint, hi: shadeHex(cloakTint, 1.28), trim: '#facc15' }
    : cape === 'starlight_mantle'
      ? { dark: '#1c2b59', mid: '#3a5ec4', hi: '#7dd3fc', trim: '#fde047' }
      : cape === 'crypt_warden_cloak'
        ? { dark: '#271e2b', mid: '#4b3854', hi: '#8a6899', trim: '#f59e0b' }
        : cape === 'angler_cape'
          ? { dark: '#184a36', mid: '#2f855a', hi: '#68d391', trim: '#f6e05e' }
          : { dark: '#6b1d24', mid: '#a8323e', hi: '#d95763', trim: '#e5b94c' };

  const sway =
    pose === 'poke_thrust' || pose === 'slash_fore' || pose === 'bonk_slam'
      ? -3
      : pose === 'strideL' || pose === 'attack' || pose === 'slash_back'
        ? -2
        : pose === 'strideR' || pose === 'float1' || pose === 'bow_draw'
          ? -1
          : 0;
  const cy = 13 + pm.dip;

  if (pm.isBackView) {
    // Full billowing cape swept across the back during 360° Cleave spin!
    px(ctx, 8, cy, pal.dark, 16, 13);
    px(ctx, 9, cy + 1, pal.mid, 14, 11);
    px(ctx, 11, cy + 1, pal.hi, 5, 9);
    px(ctx, 8, cy + 12, pal.trim, 16, 1);
    return;
  }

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
  const pm = getPoseMetrics(pose);
  if (pm.isBackView) return;
  const dip = pm.dip;
  const shiftX = pm.shiftX;
  if (amulet) {
    const gem =
      amulet === 'starlight_pendant' ? '#7dd3fc' : amulet === 'harvesters_charm' ? '#6ee787' : '#fbbf24';
    px(ctx, 14 + shiftX, 13 + dip, '#e5b94c', 4, 1);
    px(ctx, 15 + shiftX, 14 + dip, gem, 2, 2);
  }
  if (gloves && !pm.isAttackPose) {
    const cuff =
      gloves === 'astral_gloves'
        ? '#7dd3fc'
        : gloves === 'crypt_gauntlets'
          ? '#f59e0b'
          : gloves === 'woodsman_grips'
            ? '#6ee787'
            : '#c99352';
    px(ctx, 21 + shiftX, 18 + dip, cuff, 3, 2);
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
  const key = `${classId}|${pose}|${eq.weapon ?? ''}|${eq.offhand ?? ''}|${eq.armor ?? ''}|${eq.helm ?? ''}|${eq.boots ?? ''}|${eq.ring ?? ''}|${eq.cape ?? ''}|${eq.gloves ?? ''}|${eq.amulet ?? ''}|${cosmetics?.hairStyle ?? ''}|${cosmetics?.hairColor ?? ''}|${cosmetics?.cloakTint ?? ''}`;
  const cached = characterSpriteCache.get(key);
  if (cached) return cached;

  const outlineColor = classId === 'wizard' ? '#161b26' : classId === 'ranger' ? '#181f16' : '#1c1511';
  const canvas = makeCanvas(32, 32, (ctx) => {
    const pm = getPoseMetrics(pose);
    if (!pm.isBackView) {
      drawCapeBehind(ctx, pose, eq.cape, cosmetics?.cloakTint);
    }
    drawLegsAndBoots(ctx, classId, pose, eq.armor, eq.boots);
    drawTorsoAndArms(ctx, classId, pose, eq.armor, eq.weapon);
    drawAmuletAndGlovesAccent(ctx, pose, eq.amulet, eq.gloves);
    drawHeadAndHelm(ctx, classId, pose, eq.armor, eq.helm, cosmetics);
    if (pm.isBackView) {
      // Draw cape & shield over back during 360° Cleave spin frame!
      drawCapeBehind(ctx, pose, eq.cape, cosmetics?.cloakTint);
    }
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
