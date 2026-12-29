import { getSkillRank } from './skillTree.js';
import type {
  ActiveCombatAction,
  ClassId,
  CombatActionKind,
  CombatFeelMode,
  CombatFeelTuning,
  PlayerState
} from './types.js';

export const COMBAT_COMBO_RESET_MS = 1550;

export const DEFAULT_CLASSIC_COMBAT_FEEL: CombatFeelTuning = {
  mode: 'classic',
  knightMoveMult: 0,
  knightStepIn: true,
  bowmanMoveMult: 0.45,
  mageMoveMult: 0.72,
  dodgeCancelsAction: true
};

export const DEFAULT_WEIGHTY_COMBAT_FEEL: CombatFeelTuning = {
  mode: 'weighty',
  knightMoveMult: 0,
  knightStepIn: true,
  bowmanMoveMult: 0.45,
  mageMoveMult: 0.72,
  dodgeCancelsAction: true
};

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Number(Math.max(min, Math.min(max, val)).toFixed(2));
}

export function normalizeCombatFeelTuning(
  input?: Partial<CombatFeelTuning> | null,
  base: CombatFeelTuning = DEFAULT_CLASSIC_COMBAT_FEEL
): CombatFeelTuning {
  const mode: CombatFeelMode =
    input?.mode === 'weighty' || input?.mode === 'classic' ? input.mode : base.mode;
  return {
    mode,
    knightMoveMult: clampNumber(input?.knightMoveMult, 0, 1, base.knightMoveMult),
    knightStepIn: typeof input?.knightStepIn === 'boolean' ? input.knightStepIn : base.knightStepIn,
    bowmanMoveMult: clampNumber(input?.bowmanMoveMult, 0.15, 1, base.bowmanMoveMult),
    mageMoveMult: clampNumber(input?.mageMoveMult, 0.3, 1, base.mageMoveMult),
    dodgeCancelsAction:
      typeof input?.dodgeCancelsAction === 'boolean' ? input.dodgeCancelsAction : base.dodgeCancelsAction
  };
}

export function getEffectiveCombatFeel(
  player?: Partial<Pick<PlayerState, 'combatFeel'>> | null
): CombatFeelTuning {
  if (!player?.combatFeel) return { ...DEFAULT_CLASSIC_COMBAT_FEEL };
  return normalizeCombatFeelTuning(player.combatFeel, DEFAULT_CLASSIC_COMBAT_FEEL);
}

export interface CombatActionProfile {
  kind: CombatActionKind;
  durationMs: number;
  windupMs: number;
  moveSpeedMult: number;
  /** Small forward step-in distance (in tiles) applied safely on melee swings/slams when enabled */
  stepImpulse: number;
  dodgeCancelable: boolean;
}

export function getBasicAttackFeelProfile(
  player: Pick<PlayerState, 'classId'> & Partial<Pick<PlayerState, 'combatFeel' | 'basicAttackId'>>,
  attackMode: 'melee' | 'projectile',
  isHoldingSkillingTool: boolean,
  comboStep: number,
  tuningInput?: CombatFeelTuning,
  basicAttackIdOverride?: string
): CombatActionProfile {
  const tuning = tuningInput ?? getEffectiveCombatFeel(player);
  const atkId = basicAttackIdOverride ?? player.basicAttackId;

  if (isHoldingSkillingTool) {
    return {
      kind: 'swipe_l',
      durationMs: 340,
      windupMs: 95,
      moveSpeedMult: tuning.knightMoveMult,
      stepImpulse: 0,
      dodgeCancelable: true
    };
  }

  // Unarmed Bare-Knuckle 3-Hit Combo (foundation for future Brawler / Pugilist punching class!)
  // Left Jab (snappy) -> Right Cross (torso twist) -> Rising Uppercut (crisp step-in finisher!)
  if (atkId === 'basic_unarmed_punch') {
    const uIdx = ((comboStep % 3) + 3) % 3;
    if (uIdx === 0) {
      return {
        kind: 'punch_jab',
        durationMs: 265,
        windupMs: 62,
        moveSpeedMult: Math.min(0.95, tuning.knightMoveMult + 0.1),
        stepImpulse: tuning.knightStepIn ? 0.18 : 0,
        dodgeCancelable: true
      };
    }
    if (uIdx === 1) {
      return {
        kind: 'punch_cross',
        durationMs: 295,
        windupMs: 74,
        moveSpeedMult: Math.min(0.92, tuning.knightMoveMult + 0.08),
        stepImpulse: tuning.knightStepIn ? 0.24 : 0,
        dodgeCancelable: true
      };
    }
    return {
      kind: 'punch_uppercut',
      durationMs: 365,
      windupMs: 96,
      moveSpeedMult: tuning.knightMoveMult,
      stepImpulse: tuning.knightStepIn ? 0.34 : 0,
      dodgeCancelable: true
    };
  }

  if (attackMode === 'melee') {
    // 2nd Job Paladin "Radiant": Golden Cut -> Shield Bash (shove!) -> Overhead Sun-Chop finisher!
    if (atkId === 'basic_paladin_smite') {
      const pIdx = ((comboStep % 3) + 3) % 3;
      if (pIdx === 0) {
        return {
          kind: 'paladin_cut',
          durationMs: 335,
          windupMs: 88,
          moveSpeedMult: tuning.knightMoveMult,
          stepImpulse: tuning.knightStepIn ? 0.24 : 0,
          dodgeCancelable: true
        };
      }
      if (pIdx === 1) {
        return {
          kind: 'paladin_shield_bash',
          durationMs: 350,
          windupMs: 80,
          moveSpeedMult: tuning.knightMoveMult,
          stepImpulse: tuning.knightStepIn ? 0.36 : 0,
          dodgeCancelable: true
        };
      }
      return {
        kind: 'paladin_sun_chop',
        durationMs: 440,
        windupMs: 135,
        moveSpeedMult: tuning.knightMoveMult,
        stepImpulse: tuning.knightStepIn ? 0.34 : 0,
        dodgeCancelable: true
      };
    }

    // 2nd Job Berserker "Cleave": Ferocious 2-hit heavy Greataxe combo (Wide Crimson Rip -> Brutal Overhead Chop!)
    if (atkId === 'basic_berserker_cleave') {
      const zIdx = ((comboStep % 2) + 2) % 2;
      if (zIdx === 0) {
        return {
          kind: 'zerk_wide_rip',
          durationMs: 390,
          windupMs: 112,
          moveSpeedMult: tuning.knightMoveMult,
          stepImpulse: tuning.knightStepIn ? 0.32 : 0,
          dodgeCancelable: true
        };
      }
      return {
        kind: 'zerk_heavy_chop',
        durationMs: 460,
        windupMs: 145,
        moveSpeedMult: tuning.knightMoveMult,
        stepImpulse: tuning.knightStepIn ? 0.4 : 0,
        dodgeCancelable: true
      };
    }

    // Beginner "Whack" & 1st Job Knight "Slash": crisp disciplined 3-hit Left -> Right -> Piercing Poke!
    const stepIdx = ((comboStep % 3) + 3) % 3;
    if (stepIdx === 0) {
      return {
        kind: 'swipe_l',
        durationMs: 325,
        windupMs: 86,
        moveSpeedMult: tuning.knightMoveMult,
        stepImpulse: tuning.knightStepIn ? 0.22 : 0,
        dodgeCancelable: true
      };
    }
    if (stepIdx === 1) {
      return {
        kind: 'swipe_r',
        durationMs: 325,
        windupMs: 82,
        moveSpeedMult: tuning.knightMoveMult,
        stepImpulse: tuning.knightStepIn ? 0.24 : 0,
        dodgeCancelable: true
      };
    }
    return {
      kind: 'poke',
      durationMs: 410,
      windupMs: 118,
      moveSpeedMult: tuning.knightMoveMult,
      stepImpulse: tuning.knightStepIn ? 0.34 : 0,
      dodgeCancelable: true
    };
  }

  const stepIdx = ((comboStep % 3) + 3) % 3;
  if (player.classId === 'wizard') {
    if (stepIdx === 0) {
      return {
        kind: 'mage_cast_l',
        durationMs: 340,
        windupMs: 92,
        moveSpeedMult: tuning.mageMoveMult,
        stepImpulse: 0,
        dodgeCancelable: true
      };
    }
    if (stepIdx === 1) {
      return {
        kind: 'mage_cast_r',
        durationMs: 340,
        windupMs: 92,
        moveSpeedMult: tuning.mageMoveMult,
        stepImpulse: 0,
        dodgeCancelable: true
      };
    }
    return {
      kind: 'mage_burst',
      durationMs: 390,
      windupMs: 112,
      moveSpeedMult: Math.max(0.45, Number((tuning.mageMoveMult - 0.1).toFixed(2))),
      stepImpulse: 0,
      dodgeCancelable: true
    };
  }

  // Bowman / Ranger (or Beginner Slingshot): deliberate 240ms draw-back + 150ms release snap!
  return {
    kind: 'bow_draw',
    durationMs: 390,
    windupMs: 240,
    moveSpeedMult: tuning.bowmanMoveMult,
    stepImpulse: 0,
    dodgeCancelable: true
  };
}

/**
 * Returns the effective basic-attack cooldown in ms.
 * Classic mode stays 100% unchanged; New Combat Feel chains Hit 1 -> Hit 2 -> Hit 3 with a rhythmic,
 * deliberate cadence where every windup, extension, and follow-through reads cleanly to the eye.
 */
export function getEffectiveAttackCooldownMs(
  player: Pick<PlayerState, 'classId'> & Partial<Pick<PlayerState, 'combatFeel' | 'basicAttackId'>>,
  baseCooldownMs: number,
  lastComboIdx: number
): number {
  const tuning = getEffectiveCombatFeel(player);
  if (tuning.mode !== 'weighty') return baseCooldownMs;
  if (player.classId === 'knight') {
    if (player.basicAttackId === 'basic_berserker_cleave') {
      const mult = lastComboIdx === 1 ? 1.06 : 0.92;
      return Math.max(480, Math.round(baseCooldownMs * mult));
    }
    const mult = lastComboIdx === 2 ? 0.96 : 0.78;
    return Math.max(430, Math.round(baseCooldownMs * mult));
  }
  return baseCooldownMs;
}

export function getSpellFeelProfile(
  spellId: string,
  player: Pick<PlayerState, 'classId'> & Partial<Pick<PlayerState, 'skillRanks' | 'combatFeel'>>,
  tuningInput?: CombatFeelTuning
): CombatActionProfile | null {
  const tuning = tuningInput ?? getEffectiveCombatFeel(player);

  // Mobility skills cancel combat lock rather than creating one
  if (
    spellId === 'beginner_nimble_step' ||
    spellId === 'ranger_dodge_roll' ||
    spellId === 'wizard_blink'
  ) {
    return null;
  }

  // Beginner Bash -> Crushing Bonk / Spin showcase!
  if (spellId === 'beginner_wild_swing') {
    const hasBonkRune = getSkillRank(player as PlayerState, 'bg_mut_bash_crushing') > 0;
    if (hasBonkRune) {
      return {
        kind: 'bonk',
        durationMs: 580,
        windupMs: 195,
        moveSpeedMult: Math.min(tuning.knightMoveMult, 0.1),
        stepImpulse: tuning.knightStepIn ? 0.36 : 0.16,
        dodgeCancelable: true
      };
    }
    const hasSpinRune = getSkillRank(player as PlayerState, 'bg_mut_bash_wide') > 0;
    if (hasSpinRune) {
      return {
        kind: 'bash_spin',
        durationMs: 490,
        windupMs: 115,
        moveSpeedMult: Math.min(0.32, Math.max(tuning.knightMoveMult, 0.18)),
        stepImpulse: tuning.knightStepIn ? 0.22 : 0,
        dodgeCancelable: true
      };
    }
    return {
      kind: 'bash',
      durationMs: 440,
      windupMs: 120,
      moveSpeedMult: tuning.knightMoveMult,
      stepImpulse: tuning.knightStepIn ? 0.26 : 0,
      dodgeCancelable: true
    };
  }

  // Knight Spammable Skills: Lv.12 Lance Flurry (snappy rapid thrust) & Lv.16 Crushing Breaker (weighty overhead earth-slam!)
  if (spellId === 'knight_lance_flurry') {
    return {
      kind: 'lance_flurry',
      durationMs: 280,
      windupMs: 65,
      moveSpeedMult: Math.min(0.25, Math.max(tuning.knightMoveMult, 0.14)),
      stepImpulse: tuning.knightStepIn ? 0.24 : 0,
      dodgeCancelable: true
    };
  }
  if (spellId === 'knight_crushing_breaker') {
    return {
      kind: 'crushing_breaker',
      durationMs: 520,
      windupMs: 165,
      moveSpeedMult: Math.min(tuning.knightMoveMult, 0.08),
      stepImpulse: tuning.knightStepIn ? 0.38 : 0.14,
      dodgeCancelable: true
    };
  }

  // Knight Lv.14 Cleave (disciplined golden horizon sweep) vs Berserker Lv.30 Whirl (double-rotation crimson cyclone!)
  if (spellId === 'knight_radiant_cleave') {
    return {
      kind: 'cleave',
      durationMs: 510,
      windupMs: 115,
      moveSpeedMult: Math.min(0.36, Math.max(tuning.knightMoveMult, 0.2)),
      stepImpulse: tuning.knightStepIn ? 0.3 : 0,
      dodgeCancelable: true
    };
  }
  if (spellId === 'berserker_whirlwind') {
    return {
      kind: 'berserker_whirl',
      durationMs: 600,
      windupMs: 90,
      moveSpeedMult: Math.max(0.42, Math.min(0.52, Math.max(tuning.knightMoveMult, 0.44))),
      stepImpulse: 0,
      dodgeCancelable: true
    };
  }

  // Knight Lv.17 Circle vs Paladin Lv.30 Sanctuary (winged cathedral bastion!) vs Paladin Lv.34 Purify (sun-mirror lift!)
  if (spellId === 'knight_circle_of_protection') {
    return {
      kind: 'circle',
      durationMs: 680,
      windupMs: 230,
      moveSpeedMult: 0,
      stepImpulse: 0,
      dodgeCancelable: true
    };
  }
  if (spellId === 'paladin_divine_aegis') {
    return {
      kind: 'divine_sanctuary',
      durationMs: 740,
      windupMs: 240,
      moveSpeedMult: 0,
      stepImpulse: 0,
      dodgeCancelable: true
    };
  }
  if (spellId === 'paladin_aegis_consecration') {
    return {
      kind: 'paladin_purify',
      durationMs: 600,
      windupMs: 200,
      moveSpeedMult: 0.15,
      stepImpulse: 0,
      dodgeCancelable: true
    };
  }

  // Bowman Focus (ranger_shadowstep) showcase!
  if (spellId === 'ranger_shadowstep') {
    return {
      kind: 'focus',
      durationMs: 520,
      windupMs: 145,
      moveSpeedMult: Math.min(tuning.bowmanMoveMult, 0.34),
      stepImpulse: 0,
      dodgeCancelable: true
    };
  }

  // Knight Lv.10 Aegis (shield-braced golden beam draw) vs Berserker Lv.34 Rend (feral two-handed overhead ground-rip!)
  if (spellId === 'knight_aegis_strike') {
    return {
      kind: 'aegis_strike',
      durationMs: 450,
      windupMs: 135,
      moveSpeedMult: tuning.knightMoveMult,
      stepImpulse: tuning.knightStepIn ? 0.22 : 0,
      dodgeCancelable: true
    };
  }
  if (spellId === 'berserker_crimson_rend') {
    return {
      kind: 'crimson_rend',
      durationMs: 530,
      windupMs: 175,
      moveSpeedMult: tuning.knightMoveMult,
      stepImpulse: tuning.knightStepIn ? 0.46 : 0.18,
      dodgeCancelable: true
    };
  }

  // Paladin Lv.30 Holy Smite (heaven-calling judgment cleave!)
  if (spellId === 'paladin_holy_smite') {
    return {
      kind: 'holy_smite',
      durationMs: 660,
      windupMs: 235,
      moveSpeedMult: Math.min(tuning.knightMoveMult, 0.08),
      stepImpulse: tuning.knightStepIn ? 0.24 : 0,
      dodgeCancelable: true
    };
  }

  // Knight Block, Mend (kneeling hearth prayer), Taunt (double shield-bang), War Cry (skyward banner hoist), Berserker Frenzy (rage eruption!)
  if (spellId === 'knight_shield_block') {
    return {
      kind: 'block',
      durationMs: 500,
      windupMs: 75,
      moveSpeedMult: 0.4,
      stepImpulse: 0,
      dodgeCancelable: true
    };
  }
  if (spellId === 'knight_sanctuary_mend') {
    return {
      kind: 'mend_kneel',
      durationMs: 580,
      windupMs: 180,
      moveSpeedMult: 0.12,
      stepImpulse: 0,
      dodgeCancelable: true
    };
  }
  if (spellId === 'knight_mystic_taunt') {
    return {
      kind: 'taunt_bash',
      durationMs: 540,
      windupMs: 155,
      moveSpeedMult: 0.22,
      stepImpulse: 0,
      dodgeCancelable: true
    };
  }
  if (spellId === 'knight_war_cry') {
    return {
      kind: 'war_cry',
      durationMs: 600,
      windupMs: 175,
      moveSpeedMult: 0.25,
      stepImpulse: 0,
      dodgeCancelable: true
    };
  }
  if (spellId === 'berserker_bloodlust') {
    return {
      kind: 'berserker_frenzy',
      durationMs: 620,
      windupMs: 195,
      moveSpeedMult: 0.2,
      stepImpulse: 0,
      dodgeCancelable: true
    };
  }

  // Bowman active shots & buffs
  if (
    spellId === 'ranger_piercing_shot' ||
    spellId === 'sniper_deadeye_shot' ||
    spellId === 'sniper_marked_barrage'
  ) {
    return {
      kind: 'bow_pierce',
      durationMs: 490,
      windupMs: 175,
      moveSpeedMult: Math.min(tuning.bowmanMoveMult, 0.3),
      stepImpulse: 0,
      dodgeCancelable: true
    };
  }
  if (spellId === 'ranger_volley' || spellId === 'ranger_thorn_rain' || spellId === 'warden_venom_barrage') {
    return {
      kind: 'bow_volley',
      durationMs: 500,
      windupMs: 160,
      moveSpeedMult: Math.min(tuning.bowmanMoveMult, 0.35),
      stepImpulse: 0,
      dodgeCancelable: true
    };
  }
  if (
    spellId === 'ranger_natures_mend' ||
    spellId === 'ranger_wind_haste' ||
    spellId === 'sniper_eagle_eye' ||
    spellId === 'warden_shadow_veil' ||
    spellId === 'warden_eclipse_snare'
  ) {
    return {
      kind: 'focus',
      durationMs: 520,
      windupMs: 145,
      moveSpeedMult: Math.min(tuning.bowmanMoveMult, 0.42),
      stepImpulse: 0,
      dodgeCancelable: true
    };
  }

  // Mage spells & channels
  if (
    spellId === 'wizard_starfall' ||
    spellId === 'wizard_mana_well' ||
    spellId === 'wizard_mana_barrier' ||
    spellId === 'wizard_arcane_brilliance' ||
    spellId === 'pyro_inferno_meteor' ||
    spellId === 'pyro_flame_aura' ||
    spellId === 'cryo_glacial_blizzard' ||
    spellId === 'cryo_frost_armor'
  ) {
    return {
      kind: 'mage_channel',
      durationMs: 640,
      windupMs: 195,
      moveSpeedMult: Math.min(tuning.mageMoveMult, 0.52),
      stepImpulse: 0,
      dodgeCancelable: true
    };
  }
  if (
    spellId === 'wizard_arcane_bolt' ||
    spellId === 'wizard_frost_nova' ||
    spellId === 'pyro_cinder_nova' ||
    spellId === 'cryo_shatter_lance'
  ) {
    return {
      kind: 'mage_burst',
      durationMs: 430,
      windupMs: 125,
      moveSpeedMult: tuning.mageMoveMult,
      stepImpulse: 0,
      dodgeCancelable: true
    };
  }

  // Beginner Pebble / Patch fallbacks
  if (spellId === 'beginner_pebble_toss') {
    return {
      kind: 'bow_draw',
      durationMs: 350,
      windupMs: 105,
      moveSpeedMult: tuning.bowmanMoveMult,
      stepImpulse: 0,
      dodgeCancelable: true
    };
  }
  if (spellId === 'beginner_quick_patch') {
    return {
      kind: 'focus',
      durationMs: 460,
      windupMs: 125,
      moveSpeedMult: 0.45,
      stepImpulse: 0,
      dodgeCancelable: true
    };
  }

  // Generic class fallback
  const fallbackKind: Record<ClassId, CombatActionKind> = {
    knight: 'swipe_l',
    ranger: 'bow_draw',
    wizard: 'mage_burst'
  };
  return {
    kind: fallbackKind[player.classId] ?? 'swipe_l',
    durationMs: 420,
    windupMs: 120,
    moveSpeedMult:
      player.classId === 'wizard'
        ? tuning.mageMoveMult
        : player.classId === 'ranger'
          ? tuning.bowmanMoveMult
          : tuning.knightMoveMult,
    stepImpulse: 0,
    dodgeCancelable: true
  };
}

export function buildActiveCombatAction(
  profile: CombatActionProfile,
  dirX: number,
  dirY: number,
  nowMs: number,
  extra?: { comboStep?: number; spellId?: string; mutatorId?: string }
): ActiveCombatAction {
  const mag = Math.hypot(dirX, dirY);
  const nx = mag > 0.001 ? Number((dirX / mag).toFixed(3)) : 1;
  const ny = mag > 0.001 ? Number((dirY / mag).toFixed(3)) : 0;
  return {
    kind: profile.kind,
    startedAt: nowMs,
    endsAt: nowMs + profile.durationMs,
    windupMs: profile.windupMs,
    moveSpeedMult: profile.moveSpeedMult,
    comboStep: extra?.comboStep,
    spellId: extra?.spellId,
    mutatorId: extra?.mutatorId,
    dirX: nx,
    dirY: ny,
    dodgeCancelable: profile.dodgeCancelable
  };
}
