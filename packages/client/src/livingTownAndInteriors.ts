import type { CharacterCosmetics, ClassId, EquippedAppearance, PetId } from '@lutik/shared';
import type { CharacterPose } from './characterSprites';
import { facing8ToView5, resolveFacing8, type Facing8 } from './directionalFacing';
import type { PetPose, PetSpriteView } from './petSprites';

export type LivingActorKind = 'guard' | 'civilian' | 'worker' | 'patron';

export type LivingActivityKind =
  | 'guard_salute'
  | 'guard_inspect'
  | 'guard_lantern'
  | 'browse_shop'
  | 'chat_fountain'
  | 'read_book'
  | 'carry_cargo'
  | 'bank_ledger'
  | 'bank_queue'
  | 'shop_clerk'
  | 'library_scribe'
  | 'pet_groomer'
  | 'salon_style'
  | 'apothecary_grind'
  | 'tavern_cook'
  | 'tavern_feast'
  | 'forge_apprentice'
  | 'arcane_study'
  | 'knight_drill'
  | 'ranger_aim'
  | 'dock_work';

export interface LivingRouteStop {
  /** World tile coordinates (foot/entity anchor, matching player coordinate system where foot sits near x+0.5, y+0.81). */
  x: number;
  y: number;
  /** How long to pause at this stop in ms (0 = walk smoothly through corner waypoint). */
  dwellMs: number;
  /** Optional facing override while dwelling at this stop. */
  dwellFacing?: Facing8;
  /** Activity performed while dwelling at this stop. */
  activity?: LivingActivityKind;
}

export type DayScheduleBand = 'all_day' | 'daytime_only' | 'day_and_dusk' | 'night_shift';

export interface LivingActorSpec {
  id: string;
  zoneId: string;
  kind: LivingActorKind;
  classId: ClassId;
  equipped: EquippedAppearance;
  cosmetics?: CharacterCosmetics;
  /** Walking speed in tiles per second. */
  speedTilesPerSec: number;
  /** Phase offset in ms so actors start naturally staggered along their loops. */
  phaseOffsetMs: number;
  /** Optional schedule window controlling bustle across Dawn / Day / Dusk / Night. */
  schedule?: DayScheduleBand;
  /** Optional pet companion trotting behind this civilian (e.g. Lina walking her Valen Pup in Valenhold!). */
  companionPet?: PetId;
  /** Ordered closed-loop stops (last stop smoothly returns to first stop). */
  stops: ReadonlyArray<LivingRouteStop>;
}

export interface EvaluatedLivingActor {
  spec: LivingActorSpec;
  x: number;
  y: number;
  facing: Facing8;
  view5: ReturnType<typeof facing8ToView5>;
  pose: CharacterPose;
  isWalking: boolean;
  weaponsSheathed: boolean;
  isAimingWeapon: boolean;
  activity: LivingActivityKind | null;
  activityProgress: number;
  carriesLantern: boolean;
  companionPetState: {
    petId: PetId;
    x: number;
    y: number;
    pose: PetPose;
    view: PetSpriteView;
    flipX: boolean;
  } | null;
}

export interface LivingSanctuaryPetSpec {
  id: string;
  zoneId: string;
  petId: PetId;
  phaseOffsetMs: number;
  speedTilesPerSec: number;
  stops: ReadonlyArray<{ x: number; y: number; dwellMs: number; sleep?: boolean }>;
}

export interface EvaluatedSanctuaryPet {
  spec: LivingSanctuaryPetSpec;
  x: number;
  y: number;
  pose: PetPose;
  view: PetSpriteView;
  flipX: boolean;
  isSleeping: boolean;
}

/**
 * Day-phase bands matching WorldRenderer's 24-minute cycle:
 * - 0.00..0.12 dawn
 * - 0.12..0.58 day
 * - 0.58..0.74 dusk
 * - 0.74..1.00 night
 */
export function isActorActiveForDayPhase(schedule: DayScheduleBand | undefined, dayPhase: number): boolean {
  if (!schedule || schedule === 'all_day') return true;
  const p = ((dayPhase % 1) + 1) % 1;
  if (schedule === 'daytime_only') return p >= 0.04 && p < 0.66;
  if (schedule === 'day_and_dusk') return p >= 0.02 && p < 0.78;
  if (schedule === 'night_shift') return p >= 0.58 || p < 0.14;
  return true;
}

const GUARD_EQUIP: EquippedAppearance = {
  weapon: 'iron_runeblade',
  offhand: 'aegis_kite',
  armor: 'squire_hauberk',
  helm: 'iron_coif',
  cape: 'traveler_cloak',
  boots: 'strider_boots'
};

// Authentic tailored non-armored profession & civilian uniforms (ZERO battle pauldrons, ZERO wizard float!)
const BANK_TELLER_EQUIP: EquippedAppearance = {
  armor: 'npc_uniform_bank_teller'
};

const BANK_ARCHIVIST_EQUIP: EquippedAppearance = {
  armor: 'npc_uniform_bank_archivist'
};

const SHOP_CLERK_EQUIP: EquippedAppearance = {
  armor: 'npc_uniform_shop_clerk'
};

const BAKER_CHEF_EQUIP: EquippedAppearance = {
  armor: 'npc_uniform_baker_chef'
};

const SCHOLAR_VEST_EQUIP: EquippedAppearance = {
  armor: 'npc_uniform_scholar'
};

const APOTHECARY_EQUIP: EquippedAppearance = {
  armor: 'npc_uniform_apothecary'
};

const BOUTIQUE_EQUIP: EquippedAppearance = {
  armor: 'npc_uniform_boutique'
};

const CIVILIAN_GREEN_EQUIP: EquippedAppearance = {
  armor: 'npc_uniform_civilian_green'
};

const CIVILIAN_BURGUNDY_EQUIP: EquippedAppearance = {
  armor: 'npc_uniform_civilian_burgundy'
};

const CIVILIAN_OCHRE_EQUIP: EquippedAppearance = {
  armor: 'npc_uniform_civilian_ochre'
};

const CIVILIAN_SLATE_EQUIP: EquippedAppearance = {
  armor: 'npc_uniform_civilian_slate'
};

const MERCHANT_EQUIP: EquippedAppearance = {
  armor: 'npc_uniform_civilian_ochre'
};

const SCHOLAR_EQUIP: EquippedAppearance = {
  armor: 'initiate_robe',
  cape: 'traveler_cloak',
  boots: 'strider_boots'
};

const TOWN_TUNIC_EQUIP: EquippedAppearance = {
  armor: 'npc_uniform_civilian_green'
};

const NOBLE_EQUIP: EquippedAppearance = {
  armor: 'npc_uniform_civilian_burgundy'
};

const SMITH_APPRENTICE_EQUIP: EquippedAppearance = {
  armor: 'forgehand_apron',
  gloves: 'smelter_gauntlets'
};

const RANGER_SCOUT_EQUIP: EquippedAppearance = {
  weapon: 'ashwood_bow',
  armor: 'scout_jerkin',
  cape: 'traveler_cloak',
  boots: 'strider_boots'
};

const KNIGHT_SQUIRE_EQUIP: EquippedAppearance = {
  weapon: 'iron_runeblade',
  offhand: 'aegis_kite',
  armor: 'squire_hauberk',
  boots: 'strider_boots'
};

/**
 * Road-verified Town Guards (strictly following paved stone avenues & civic squares with daily patrol duties)
 * + Bustling Town Civilians across Valenhold Haven, Starfall Harbor, and Mirrorlake Shores
 * + Working Interior Staff, Clerks, Scholars, Patrons, Cooks, Apprentices & Groomers inside every enterable building!
 */
export const LIVING_WORLD_ACTORS: ReadonlyArray<LivingActorSpec> = [
  // =========================================================================
  // 1. VALENHOLD HAVEN — 4 PATH-FOLLOWING ROYAL WATCH GUARDS (STONE AVENUES ONLY)
  // =========================================================================
  {
    id: 'vh_guard_plaza',
    zoneId: 'valenhold',
    kind: 'guard',
    classId: 'knight',
    equipped: GUARD_EQUIP,
    cosmetics: { cloakTint: '#b91c1c', hairStyle: 'classic', hairColor: '#262833' },
    speedTilesPerSec: 1.45,
    phaseOffsetMs: 0,
    schedule: 'all_day',
    stops: [
      { x: 21.0, y: 8.6, dwellMs: 3600, dwellFacing: 'S', activity: 'guard_salute' },
      { x: 21.0, y: 13.0, dwellMs: 0 },
      { x: 22.8, y: 13.0, dwellMs: 3400, dwellFacing: 'E', activity: 'guard_inspect' },
      { x: 22.8, y: 17.0, dwellMs: 2800, dwellFacing: 'S', activity: 'guard_lantern' },
      { x: 19.2, y: 17.0, dwellMs: 0 },
      { x: 19.2, y: 13.0, dwellMs: 3000, dwellFacing: 'W', activity: 'guard_lantern' },
      { x: 21.0, y: 13.0, dwellMs: 0 }
    ]
  },
  {
    id: 'vh_guard_bank_west',
    zoneId: 'valenhold',
    kind: 'guard',
    classId: 'knight',
    equipped: GUARD_EQUIP,
    cosmetics: { cloakTint: '#1d4ed8', hairStyle: 'spiky', hairColor: '#6e4728' },
    speedTilesPerSec: 1.42,
    phaseOffsetMs: 7_200,
    schedule: 'all_day',
    stops: [
      { x: 8.6, y: 12.6, dwellMs: 4200, dwellFacing: 'S', activity: 'guard_salute' },
      { x: 8.6, y: 15.0, dwellMs: 0 },
      { x: 2.2, y: 15.0, dwellMs: 3600, dwellFacing: 'W', activity: 'guard_inspect' },
      { x: 8.6, y: 15.0, dwellMs: 0 },
      { x: 14.0, y: 15.0, dwellMs: 2400, dwellFacing: 'N', activity: 'guard_lantern' },
      { x: 14.0, y: 9.0, dwellMs: 3200, dwellFacing: 'N', activity: 'guard_inspect' },
      { x: 14.0, y: 15.0, dwellMs: 0 },
      { x: 8.6, y: 15.0, dwellMs: 0 }
    ]
  },
  {
    id: 'vh_guard_harbor_south',
    zoneId: 'valenhold',
    kind: 'guard',
    classId: 'knight',
    equipped: GUARD_EQUIP,
    cosmetics: { cloakTint: '#15803d', hairStyle: 'classic', hairColor: '#d7e3f4' },
    speedTilesPerSec: 1.4,
    phaseOffsetMs: 14_500,
    schedule: 'all_day',
    stops: [
      { x: 21.0, y: 21.6, dwellMs: 2600, dwellFacing: 'E', activity: 'guard_inspect' },
      { x: 21.0, y: 25.4, dwellMs: 0 },
      { x: 23.0, y: 25.4, dwellMs: 3200, dwellFacing: 'SE', activity: 'guard_salute' },
      { x: 21.0, y: 25.4, dwellMs: 0 },
      { x: 21.0, y: 23.4, dwellMs: 0 },
      { x: 11.0, y: 23.4, dwellMs: 2400, dwellFacing: 'S', activity: 'guard_lantern' },
      { x: 11.0, y: 27.6, dwellMs: 3800, dwellFacing: 'W', activity: 'guard_inspect' },
      { x: 11.0, y: 23.4, dwellMs: 0 },
      { x: 21.0, y: 23.4, dwellMs: 0 }
    ]
  },
  {
    id: 'vh_guard_east_fortress',
    zoneId: 'valenhold',
    kind: 'guard',
    classId: 'knight',
    equipped: GUARD_EQUIP,
    cosmetics: { cloakTint: '#ca8a04', hairStyle: 'classic', hairColor: '#262833' },
    speedTilesPerSec: 1.45,
    phaseOffsetMs: 21_000,
    schedule: 'all_day',
    stops: [
      { x: 32.0, y: 15.0, dwellMs: 2400, dwellFacing: 'N', activity: 'guard_lantern' },
      { x: 32.0, y: 21.65, dwellMs: 0 },
      { x: 35.4, y: 21.65, dwellMs: 4000, dwellFacing: 'N', activity: 'guard_salute' },
      { x: 32.0, y: 21.65, dwellMs: 0 },
      { x: 32.0, y: 15.0, dwellMs: 0 },
      { x: 39.2, y: 15.0, dwellMs: 3400, dwellFacing: 'E', activity: 'guard_inspect' },
      { x: 34.0, y: 15.0, dwellMs: 0 },
      { x: 34.0, y: 7.4, dwellMs: 3200, dwellFacing: 'E', activity: 'guard_salute' },
      { x: 34.0, y: 15.0, dwellMs: 0 }
    ]
  },

  // =========================================================================
  // 2. VALENHOLD HAVEN — 10 BUSTLING TOWN CIVILIANS ALONG PAVED ROADS
  // =========================================================================
  {
    id: 'vh_civ_market_shopper',
    zoneId: 'valenhold',
    kind: 'civilian',
    classId: 'knight',
    equipped: MERCHANT_EQUIP,
    cosmetics: { hairStyle: 'long', hairColor: '#e2b64c', cloakTint: '#16a34a' },
    speedTilesPerSec: 1.28,
    phaseOffsetMs: 1_500,
    schedule: 'day_and_dusk',
    stops: [
      { x: 27.6, y: 21.5, dwellMs: 3800, dwellFacing: 'S', activity: 'browse_shop' },
      { x: 21.2, y: 21.5, dwellMs: 0 },
      { x: 21.2, y: 25.4, dwellMs: 0 },
      { x: 23.2, y: 25.4, dwellMs: 3400, dwellFacing: 'S', activity: 'browse_shop' },
      { x: 21.2, y: 25.4, dwellMs: 0 },
      { x: 21.2, y: 17.0, dwellMs: 2800, dwellFacing: 'N', activity: 'chat_fountain' },
      { x: 21.2, y: 21.5, dwellMs: 0 }
    ]
  },
  {
    id: 'vh_civ_harbor_porter',
    zoneId: 'valenhold',
    kind: 'civilian',
    classId: 'knight',
    equipped: TOWN_TUNIC_EQUIP,
    cosmetics: { hairStyle: 'spiky', hairColor: '#6e4728' },
    speedTilesPerSec: 1.24,
    phaseOffsetMs: 4_800,
    schedule: 'day_and_dusk',
    stops: [
      { x: 10.6, y: 27.4, dwellMs: 3200, dwellFacing: 'W', activity: 'carry_cargo' },
      { x: 10.6, y: 23.4, dwellMs: 0 },
      { x: 17.6, y: 23.4, dwellMs: 2600, dwellFacing: 'N', activity: 'browse_shop' },
      { x: 21.0, y: 23.4, dwellMs: 0 },
      { x: 21.0, y: 27.0, dwellMs: 2600, dwellFacing: 'E', activity: 'carry_cargo' },
      { x: 21.0, y: 23.4, dwellMs: 0 },
      { x: 10.6, y: 23.4, dwellMs: 0 }
    ]
  },
  {
    id: 'vh_civ_lady_clara',
    zoneId: 'valenhold',
    kind: 'civilian',
    classId: 'wizard',
    equipped: NOBLE_EQUIP,
    cosmetics: { hairStyle: 'long', hairColor: '#b83232', cloakTint: '#9333ea' },
    speedTilesPerSec: 1.18,
    phaseOffsetMs: 9_100,
    schedule: 'daytime_only',
    stops: [
      { x: 9.4, y: 12.6, dwellMs: 3400, dwellFacing: 'N', activity: 'bank_queue' },
      { x: 9.4, y: 15.0, dwellMs: 0 },
      { x: 19.4, y: 15.0, dwellMs: 3200, dwellFacing: 'E', activity: 'chat_fountain' },
      { x: 21.0, y: 17.0, dwellMs: 0 },
      { x: 21.0, y: 23.4, dwellMs: 0 },
      { x: 14.2, y: 23.4, dwellMs: 3800, dwellFacing: 'N', activity: 'browse_shop' },
      { x: 21.0, y: 23.4, dwellMs: 0 },
      { x: 21.0, y: 17.0, dwellMs: 0 },
      { x: 19.4, y: 15.0, dwellMs: 0 },
      { x: 9.4, y: 15.0, dwellMs: 0 }
    ]
  },
  {
    id: 'vh_civ_library_scholar',
    zoneId: 'valenhold',
    kind: 'civilian',
    classId: 'wizard',
    equipped: SCHOLAR_EQUIP,
    cosmetics: { hairStyle: 'classic', hairColor: '#d7e3f4', cloakTint: '#2563eb' },
    speedTilesPerSec: 1.15,
    phaseOffsetMs: 13_400,
    schedule: 'all_day',
    stops: [
      { x: 28.6, y: 28.1, dwellMs: 4200, dwellFacing: 'N', activity: 'read_book' },
      { x: 21.2, y: 28.1, dwellMs: 0 },
      { x: 21.2, y: 21.5, dwellMs: 0 },
      { x: 28.0, y: 21.5, dwellMs: 3000, dwellFacing: 'N', activity: 'browse_shop' },
      { x: 21.2, y: 21.5, dwellMs: 0 },
      { x: 21.2, y: 17.0, dwellMs: 0 },
      { x: 23.0, y: 17.0, dwellMs: 0 },
      { x: 23.0, y: 15.0, dwellMs: 0 },
      { x: 34.0, y: 15.0, dwellMs: 0 },
      { x: 34.0, y: 6.4, dwellMs: 3600, dwellFacing: 'E', activity: 'read_book' },
      { x: 34.0, y: 15.0, dwellMs: 0 },
      { x: 23.0, y: 15.0, dwellMs: 0 },
      { x: 23.0, y: 17.0, dwellMs: 0 },
      { x: 21.2, y: 17.0, dwellMs: 0 },
      { x: 21.2, y: 28.1, dwellMs: 0 }
    ]
  },
  {
    id: 'vh_civ_pet_walker_lina',
    zoneId: 'valenhold',
    kind: 'civilian',
    classId: 'knight',
    equipped: MERCHANT_EQUIP,
    cosmetics: { hairStyle: 'long', hairColor: '#6e4728', cloakTint: '#38bdf8' },
    speedTilesPerSec: 1.22,
    phaseOffsetMs: 6_000,
    schedule: 'day_and_dusk',
    companionPet: 'valen_pup',
    stops: [
      { x: 6.2, y: 21.5, dwellMs: 3400, dwellFacing: 'N', activity: 'pet_groomer' },
      { x: 10.6, y: 21.5, dwellMs: 0 },
      { x: 10.6, y: 23.4, dwellMs: 0 },
      { x: 21.0, y: 23.4, dwellMs: 0 },
      { x: 21.0, y: 17.0, dwellMs: 3600, dwellFacing: 'N', activity: 'chat_fountain' },
      { x: 21.0, y: 23.4, dwellMs: 0 },
      { x: 10.6, y: 23.4, dwellMs: 0 },
      { x: 10.6, y: 21.5, dwellMs: 0 }
    ]
  },
  {
    id: 'vh_civ_smithy_runner',
    zoneId: 'valenhold',
    kind: 'civilian',
    classId: 'knight',
    equipped: SMITH_APPRENTICE_EQUIP,
    cosmetics: { hairStyle: 'spiky', hairColor: '#262833' },
    speedTilesPerSec: 1.38,
    phaseOffsetMs: 17_200,
    schedule: 'daytime_only',
    stops: [
      { x: 13.8, y: 7.4, dwellMs: 3400, dwellFacing: 'N', activity: 'carry_cargo' },
      { x: 13.8, y: 15.0, dwellMs: 0 },
      { x: 19.4, y: 15.0, dwellMs: 0 },
      { x: 19.4, y: 13.0, dwellMs: 2800, dwellFacing: 'E', activity: 'chat_fountain' },
      { x: 22.8, y: 13.0, dwellMs: 0 },
      { x: 22.8, y: 15.0, dwellMs: 0 },
      { x: 32.0, y: 15.0, dwellMs: 0 },
      { x: 32.0, y: 21.65, dwellMs: 3200, dwellFacing: 'E', activity: 'carry_cargo' },
      { x: 32.0, y: 15.0, dwellMs: 0 },
      { x: 22.8, y: 15.0, dwellMs: 0 },
      { x: 22.8, y: 13.0, dwellMs: 0 },
      { x: 19.4, y: 13.0, dwellMs: 0 },
      { x: 19.4, y: 15.0, dwellMs: 0 },
      { x: 13.8, y: 15.0, dwellMs: 0 }
    ]
  },
  {
    id: 'vh_civ_herbalist_nora',
    zoneId: 'valenhold',
    kind: 'civilian',
    classId: 'wizard',
    equipped: MERCHANT_EQUIP,
    cosmetics: { hairStyle: 'long', hairColor: '#22c55e', cloakTint: '#16a34a' },
    speedTilesPerSec: 1.2,
    phaseOffsetMs: 11_000,
    schedule: 'daytime_only',
    stops: [
      { x: 29.0, y: 7.4, dwellMs: 3600, dwellFacing: 'E', activity: 'apothecary_grind' },
      { x: 29.0, y: 15.0, dwellMs: 0 },
      { x: 23.0, y: 15.0, dwellMs: 2800, dwellFacing: 'W', activity: 'chat_fountain' },
      { x: 23.0, y: 17.0, dwellMs: 0 },
      { x: 21.2, y: 17.0, dwellMs: 0 },
      { x: 21.2, y: 21.5, dwellMs: 0 },
      { x: 28.0, y: 21.5, dwellMs: 3200, dwellFacing: 'E', activity: 'browse_shop' },
      { x: 21.2, y: 21.5, dwellMs: 0 },
      { x: 21.2, y: 17.0, dwellMs: 0 },
      { x: 23.0, y: 17.0, dwellMs: 0 },
      { x: 23.0, y: 15.0, dwellMs: 0 },
      { x: 29.0, y: 15.0, dwellMs: 0 }
    ]
  },
  {
    id: 'vh_civ_plaza_stroller_a',
    zoneId: 'valenhold',
    kind: 'civilian',
    classId: 'knight',
    equipped: TOWN_TUNIC_EQUIP,
    cosmetics: { hairStyle: 'classic', hairColor: '#e2b64c' },
    speedTilesPerSec: 1.12,
    phaseOffsetMs: 3_100,
    schedule: 'all_day',
    stops: [
      { x: 19.4, y: 13.8, dwellMs: 4200, dwellFacing: 'E', activity: 'chat_fountain' },
      { x: 19.4, y: 17.0, dwellMs: 0 },
      { x: 23.0, y: 17.0, dwellMs: 3600, dwellFacing: 'N', activity: 'chat_fountain' },
      { x: 23.0, y: 13.2, dwellMs: 2600, dwellFacing: 'E', activity: 'read_book' },
      { x: 19.4, y: 13.2, dwellMs: 0 }
    ]
  },
  {
    id: 'vh_civ_hall_courier',
    zoneId: 'valenhold',
    kind: 'civilian',
    classId: 'knight',
    equipped: NOBLE_EQUIP,
    cosmetics: { hairStyle: 'spiky', hairColor: '#b83232', cloakTint: '#dc2626' },
    speedTilesPerSec: 1.32,
    phaseOffsetMs: 19_500,
    schedule: 'all_day',
    stops: [
      { x: 21.0, y: 6.6, dwellMs: 3200, dwellFacing: 'E', activity: 'chat_fountain' },
      { x: 21.0, y: 13.2, dwellMs: 0 },
      { x: 22.8, y: 13.2, dwellMs: 3200, dwellFacing: 'E', activity: 'read_book' },
      { x: 22.8, y: 17.0, dwellMs: 0 },
      { x: 21.0, y: 17.0, dwellMs: 0 },
      { x: 21.0, y: 25.4, dwellMs: 0 },
      { x: 23.0, y: 25.4, dwellMs: 3400, dwellFacing: 'S', activity: 'browse_shop' },
      { x: 21.0, y: 25.4, dwellMs: 0 },
      { x: 21.0, y: 17.0, dwellMs: 0 },
      { x: 19.4, y: 17.0, dwellMs: 0 },
      { x: 19.4, y: 13.2, dwellMs: 0 },
      { x: 21.0, y: 13.2, dwellMs: 0 }
    ]
  },
  {
    id: 'vh_civ_homestead_tender',
    zoneId: 'valenhold',
    kind: 'civilian',
    classId: 'knight',
    equipped: TOWN_TUNIC_EQUIP,
    cosmetics: { hairStyle: 'classic', hairColor: '#262833', cloakTint: '#16a34a' },
    speedTilesPerSec: 1.12,
    phaseOffsetMs: 8_400,
    schedule: 'all_day',
    stops: [
      { x: 10.6, y: 26.8, dwellMs: 3800, dwellFacing: 'W', activity: 'carry_cargo' },
      { x: 10.6, y: 21.5, dwellMs: 0 },
      { x: 6.4, y: 21.5, dwellMs: 3200, dwellFacing: 'N', activity: 'pet_groomer' },
      { x: 10.6, y: 21.5, dwellMs: 0 }
    ]
  },

  // =========================================================================
  // 3. STARFALL HARBOR & MIRRORLAKE SHORES — TOWN WATCH & DOCKSIDE VILLAGERS
  // =========================================================================
  {
    id: 'sh_guard_quay',
    zoneId: 'tutorial_harbor',
    kind: 'guard',
    classId: 'knight',
    equipped: GUARD_EQUIP,
    cosmetics: { cloakTint: '#1d4ed8', hairStyle: 'classic', hairColor: '#6e4728' },
    speedTilesPerSec: 1.32,
    phaseOffsetMs: 2_000,
    schedule: 'all_day',
    stops: [
      { x: 12.8, y: 13.2, dwellMs: 3400, dwellFacing: 'N', activity: 'guard_salute' },
      { x: 23.6, y: 13.2, dwellMs: 2800, dwellFacing: 'E', activity: 'guard_inspect' },
      { x: 24.4, y: 14.4, dwellMs: 3400, dwellFacing: 'E', activity: 'guard_lantern' },
      { x: 23.6, y: 13.2, dwellMs: 0 },
      { x: 12.8, y: 13.2, dwellMs: 0 }
    ]
  },
  {
    id: 'sh_civ_market_villager',
    zoneId: 'tutorial_harbor',
    kind: 'civilian',
    classId: 'knight',
    equipped: MERCHANT_EQUIP,
    cosmetics: { hairStyle: 'long', hairColor: '#e2b64c', cloakTint: '#16a34a' },
    speedTilesPerSec: 1.15,
    phaseOffsetMs: 5_400,
    schedule: 'day_and_dusk',
    stops: [
      { x: 11.4, y: 16.9, dwellMs: 3800, dwellFacing: 'N', activity: 'browse_shop' },
      { x: 16.0, y: 17.4, dwellMs: 3200, dwellFacing: 'S', activity: 'chat_fountain' },
      { x: 21.8, y: 17.4, dwellMs: 2800, dwellFacing: 'E', activity: 'dock_work' },
      { x: 16.0, y: 17.4, dwellMs: 0 }
    ]
  },
  {
    id: 'ml_civ_angler_walk',
    zoneId: 'mirrorlake',
    kind: 'civilian',
    classId: 'knight',
    equipped: TOWN_TUNIC_EQUIP,
    cosmetics: { hairStyle: 'classic', hairColor: '#6e4728', cloakTint: '#2563eb' },
    speedTilesPerSec: 1.1,
    phaseOffsetMs: 3_000,
    schedule: 'day_and_dusk',
    stops: [
      { x: 24.8, y: 8.6, dwellMs: 3800, dwellFacing: 'N', activity: 'dock_work' },
      { x: 24.8, y: 12.4, dwellMs: 3400, dwellFacing: 'E', activity: 'chat_fountain' },
      { x: 27.6, y: 12.4, dwellMs: 3200, dwellFacing: 'S', activity: 'carry_cargo' },
      { x: 24.8, y: 12.4, dwellMs: 0 }
    ]
  },
  {
    id: 'ml_civ_harbor_sailor',
    zoneId: 'mirrorlake',
    kind: 'civilian',
    classId: 'knight',
    equipped: TOWN_TUNIC_EQUIP,
    cosmetics: { hairStyle: 'classic', hairColor: '#262833', cloakTint: '#2563eb' },
    speedTilesPerSec: 1.12,
    phaseOffsetMs: 6_200,
    schedule: 'all_day',
    stops: [
      { x: 15.8, y: 10.6, dwellMs: 4200, dwellFacing: 'N', activity: 'dock_work' },
      { x: 19.6, y: 10.6, dwellMs: 3000, dwellFacing: 'N', activity: 'dock_work' },
      { x: 21.8, y: 10.6, dwellMs: 2800, dwellFacing: 'E', activity: 'carry_cargo' },
      { x: 19.6, y: 10.6, dwellMs: 0 }
    ]
  },

  // =========================================================================
  // 4. VALENHOLD ROYAL BANK — TAILORED BANK TELLERS AT WORKING STATIONS & QUEUED PATRONS
  // =========================================================================
  {
    id: 'bank_clerk_west',
    zoneId: 'valenhold_bank',
    kind: 'worker',
    classId: 'knight',
    equipped: BANK_TELLER_EQUIP,
    cosmetics: { hairStyle: 'classic', hairColor: '#262833' },
    speedTilesPerSec: 1.05,
    phaseOffsetMs: 0,
    stops: [
      { x: 4.0, y: 4.15, dwellMs: 12400, dwellFacing: 'S', activity: 'bank_ledger' },
      { x: 3.0, y: 3.1, dwellMs: 2200, dwellFacing: 'N', activity: 'carry_cargo' },
      { x: 4.0, y: 4.15, dwellMs: 0 }
    ]
  },
  {
    id: 'bank_clerk_east',
    zoneId: 'valenhold_bank',
    kind: 'worker',
    classId: 'knight',
    equipped: BANK_TELLER_EQUIP,
    cosmetics: { hairStyle: 'long', hairColor: '#6e4728' },
    speedTilesPerSec: 1.05,
    phaseOffsetMs: 1_200,
    stops: [
      { x: 11.0, y: 4.15, dwellMs: 12600, dwellFacing: 'S', activity: 'bank_ledger' },
      { x: 12.0, y: 3.1, dwellMs: 2200, dwellFacing: 'N', activity: 'carry_cargo' },
      { x: 11.0, y: 4.15, dwellMs: 0 }
    ]
  },
  {
    id: 'bank_vault_archivist',
    zoneId: 'valenhold_bank',
    kind: 'worker',
    classId: 'knight',
    equipped: BANK_ARCHIVIST_EQUIP,
    cosmetics: { hairStyle: 'classic', hairColor: '#d7e3f4' },
    speedTilesPerSec: 0.98,
    phaseOffsetMs: 1_900,
    stops: [
      { x: 4.5, y: 2.85, dwellMs: 4800, dwellFacing: 'N', activity: 'bank_ledger' },
      { x: 10.5, y: 2.85, dwellMs: 4800, dwellFacing: 'N', activity: 'bank_ledger' }
    ]
  },
  {
    id: 'bank_patron_west',
    zoneId: 'valenhold_bank',
    kind: 'patron',
    classId: 'knight',
    equipped: CIVILIAN_GREEN_EQUIP,
    cosmetics: { hairStyle: 'long', hairColor: '#e2b64c' },
    speedTilesPerSec: 1.1,
    phaseOffsetMs: 2_600,
    stops: [
      { x: 4.0, y: 5.8, dwellMs: 6200, dwellFacing: 'N', activity: 'bank_queue' },
      { x: 2.3, y: 5.8, dwellMs: 0 },
      { x: 2.3, y: 7.6, dwellMs: 3600, dwellFacing: 'W', activity: 'bank_ledger' },
      { x: 2.3, y: 5.8, dwellMs: 0 }
    ]
  },
  {
    id: 'bank_patron_east',
    zoneId: 'valenhold_bank',
    kind: 'patron',
    classId: 'knight',
    equipped: CIVILIAN_BURGUNDY_EQUIP,
    cosmetics: { hairStyle: 'spiky', hairColor: '#6e4728' },
    speedTilesPerSec: 1.1,
    phaseOffsetMs: 6_900,
    stops: [
      { x: 11.0, y: 5.8, dwellMs: 6400, dwellFacing: 'N', activity: 'bank_queue' },
      { x: 12.2, y: 5.8, dwellMs: 0 },
      { x: 12.2, y: 7.6, dwellMs: 0 },
      { x: 12.4, y: 7.6, dwellMs: 3400, dwellFacing: 'E', activity: 'bank_ledger' },
      { x: 12.2, y: 7.6, dwellMs: 0 },
      { x: 12.2, y: 5.8, dwellMs: 0 }
    ]
  },
  {
    id: 'bank_patron_vip',
    zoneId: 'valenhold_bank',
    kind: 'patron',
    classId: 'knight',
    equipped: CIVILIAN_SLATE_EQUIP,
    cosmetics: { hairStyle: 'classic', hairColor: '#b83232' },
    speedTilesPerSec: 0.95,
    phaseOffsetMs: 1_200,
    stops: [
      { x: 7.0, y: 7.5, dwellMs: 5600, dwellFacing: 'N', activity: 'bank_queue' },
      { x: 7.0, y: 8.6, dwellMs: 3200, dwellFacing: 'N', activity: 'bank_queue' }
    ]
  },

  // =========================================================================
  // 5. BRAM'S PROVISIONER STORE — WORKING SHOP CLERK & BROWSING SHOPPERS
  // =========================================================================
  {
    id: 'shop_clerk_counter',
    zoneId: 'valenhold_shop',
    kind: 'worker',
    classId: 'knight',
    equipped: SHOP_CLERK_EQUIP,
    cosmetics: { hairStyle: 'classic', hairColor: '#6e4728' },
    speedTilesPerSec: 1.08,
    phaseOffsetMs: 0,
    stops: [
      { x: 7.8, y: 3.3, dwellMs: 5200, dwellFacing: 'S', activity: 'shop_clerk' },
      { x: 9.4, y: 3.3, dwellMs: 3000, dwellFacing: 'E', activity: 'bank_ledger' },
      { x: 8.4, y: 2.5, dwellMs: 2800, dwellFacing: 'N', activity: 'carry_cargo' },
      { x: 7.8, y: 3.3, dwellMs: 0 }
    ]
  },
  {
    id: 'shop_customer_west',
    zoneId: 'valenhold_shop',
    kind: 'patron',
    classId: 'knight',
    equipped: CIVILIAN_BURGUNDY_EQUIP,
    cosmetics: { hairStyle: 'long', hairColor: '#b83232' },
    speedTilesPerSec: 1.08,
    phaseOffsetMs: 2_400,
    stops: [
      { x: 2.6, y: 7.2, dwellMs: 3800, dwellFacing: 'N', activity: 'browse_shop' },
      { x: 5.2, y: 7.2, dwellMs: 0 },
      { x: 5.2, y: 5.4, dwellMs: 4200, dwellFacing: 'N', activity: 'bank_queue' },
      { x: 5.2, y: 7.2, dwellMs: 0 },
      { x: 3.6, y: 7.2, dwellMs: 3200, dwellFacing: 'N', activity: 'browse_shop' }
    ]
  },
  {
    id: 'shop_customer_east',
    zoneId: 'valenhold_shop',
    kind: 'patron',
    classId: 'knight',
    equipped: CIVILIAN_SLATE_EQUIP,
    cosmetics: { hairStyle: 'classic', hairColor: '#e2b64c' },
    speedTilesPerSec: 1.05,
    phaseOffsetMs: 5_800,
    stops: [
      { x: 9.8, y: 7.2, dwellMs: 4000, dwellFacing: 'N', activity: 'browse_shop' },
      { x: 7.8, y: 7.2, dwellMs: 0 },
      { x: 7.8, y: 5.4, dwellMs: 3800, dwellFacing: 'N', activity: 'bank_queue' },
      { x: 7.8, y: 7.2, dwellMs: 0 },
      { x: 10.6, y: 7.2, dwellMs: 3400, dwellFacing: 'N', activity: 'browse_shop' }
    ]
  },

  // =========================================================================
  // 6. VALENHOLD GRAND LIBRARY — SCRIBES SHELVING BOOKS & STUDYING SCHOLARS
  // =========================================================================
  {
    id: 'library_scribe_west',
    zoneId: 'valenhold_library',
    kind: 'worker',
    classId: 'knight',
    equipped: SCHOLAR_VEST_EQUIP,
    cosmetics: { hairStyle: 'classic', hairColor: '#d7e3f4' },
    speedTilesPerSec: 1.0,
    phaseOffsetMs: 0,
    stops: [
      { x: 2.6, y: 4.6, dwellMs: 4200, dwellFacing: 'W', activity: 'library_scribe' },
      { x: 3.3, y: 4.1, dwellMs: 4400, dwellFacing: 'N', activity: 'read_book' },
      { x: 2.6, y: 7.4, dwellMs: 3800, dwellFacing: 'W', activity: 'library_scribe' }
    ]
  },
  {
    id: 'library_scholar_west',
    zoneId: 'valenhold_library',
    kind: 'patron',
    classId: 'knight',
    equipped: CIVILIAN_SLATE_EQUIP,
    cosmetics: { hairStyle: 'long', hairColor: '#6e4728' },
    speedTilesPerSec: 0.98,
    phaseOffsetMs: 3_500,
    stops: [
      { x: 3.6, y: 7.3, dwellMs: 6200, dwellFacing: 'N', activity: 'read_book' },
      { x: 5.0, y: 7.3, dwellMs: 0 },
      { x: 5.0, y: 4.8, dwellMs: 0 },
      { x: 4.2, y: 2.6, dwellMs: 3200, dwellFacing: 'N', activity: 'library_scribe' },
      { x: 5.0, y: 4.8, dwellMs: 0 },
      { x: 5.0, y: 7.3, dwellMs: 0 }
    ]
  },
  {
    id: 'library_scholar_east',
    zoneId: 'valenhold_library',
    kind: 'patron',
    classId: 'knight',
    equipped: SCHOLAR_VEST_EQUIP,
    cosmetics: { hairStyle: 'spiky', hairColor: '#262833' },
    speedTilesPerSec: 1.0,
    phaseOffsetMs: 7_200,
    stops: [
      { x: 11.8, y: 7.3, dwellMs: 5800, dwellFacing: 'N', activity: 'read_book' },
      { x: 10.4, y: 7.3, dwellMs: 0 },
      { x: 10.4, y: 4.8, dwellMs: 0 },
      { x: 13.4, y: 4.8, dwellMs: 3600, dwellFacing: 'E', activity: 'library_scribe' },
      { x: 12.6, y: 4.1, dwellMs: 3400, dwellFacing: 'N', activity: 'read_book' },
      { x: 10.4, y: 4.8, dwellMs: 0 },
      { x: 10.4, y: 7.3, dwellMs: 0 }
    ]
  },

  // =========================================================================
  // 7. VALENHOLD PET SANCTUARY — WORKING GROOMER & VISITING PET ADOPTER
  // =========================================================================
  {
    id: 'pet_sanctuary_groomer',
    zoneId: 'valenhold_pet_sanctuary',
    kind: 'worker',
    classId: 'knight',
    equipped: SHOP_CLERK_EQUIP,
    cosmetics: { hairStyle: 'long', hairColor: '#e2b64c' },
    speedTilesPerSec: 1.12,
    phaseOffsetMs: 0,
    stops: [
      { x: 5.4, y: 4.6, dwellMs: 4200, dwellFacing: 'N', activity: 'pet_groomer' },
      { x: 5.2, y: 6.4, dwellMs: 3800, dwellFacing: 'W', activity: 'pet_groomer' },
      { x: 7.5, y: 6.4, dwellMs: 0 },
      { x: 10.0, y: 6.4, dwellMs: 3800, dwellFacing: 'E', activity: 'pet_groomer' },
      { x: 10.2, y: 4.6, dwellMs: 4200, dwellFacing: 'N', activity: 'pet_groomer' },
      { x: 7.5, y: 5.4, dwellMs: 0 }
    ]
  },
  {
    id: 'pet_sanctuary_visitor',
    zoneId: 'valenhold_pet_sanctuary',
    kind: 'patron',
    classId: 'knight',
    equipped: CIVILIAN_OCHRE_EQUIP,
    cosmetics: { hairStyle: 'classic', hairColor: '#b83232' },
    speedTilesPerSec: 1.05,
    phaseOffsetMs: 4_500,
    stops: [
      { x: 3.0, y: 9.7, dwellMs: 4400, dwellFacing: 'N', activity: 'pet_groomer' },
      { x: 7.4, y: 9.7, dwellMs: 0 },
      { x: 12.0, y: 9.7, dwellMs: 4400, dwellFacing: 'N', activity: 'pet_groomer' },
      { x: 7.4, y: 9.7, dwellMs: 0 }
    ]
  },

  // =========================================================================
  // 8. MIRA'S ROYAL BOUTIQUE — STYLIST APPRENTICE & FITTING PATRON
  // =========================================================================
  {
    id: 'salon_stylist_worker',
    zoneId: 'valenhold_salon',
    kind: 'worker',
    classId: 'knight',
    equipped: BOUTIQUE_EQUIP,
    cosmetics: { hairStyle: 'long', hairColor: '#a855f7' },
    speedTilesPerSec: 1.05,
    phaseOffsetMs: 0,
    stops: [
      { x: 4.1, y: 3.3, dwellMs: 4600, dwellFacing: 'W', activity: 'salon_style' },
      { x: 3.2, y: 5.2, dwellMs: 3400, dwellFacing: 'W', activity: 'salon_style' },
      { x: 9.8, y: 5.2, dwellMs: 3600, dwellFacing: 'E', activity: 'salon_style' },
      { x: 8.9, y: 3.3, dwellMs: 4400, dwellFacing: 'E', activity: 'salon_style' }
    ]
  },
  {
    id: 'salon_patron_mirror',
    zoneId: 'valenhold_salon',
    kind: 'patron',
    classId: 'knight',
    equipped: CIVILIAN_BURGUNDY_EQUIP,
    cosmetics: { hairStyle: 'spiky', hairColor: '#e2b64c' },
    speedTilesPerSec: 1.0,
    phaseOffsetMs: 3_200,
    stops: [
      { x: 6.5, y: 2.8, dwellMs: 4800, dwellFacing: 'N', activity: 'salon_style' },
      { x: 6.5, y: 2.8, dwellMs: 2600, dwellFacing: 'W', activity: 'browse_shop' },
      { x: 6.5, y: 2.8, dwellMs: 2600, dwellFacing: 'E', activity: 'browse_shop' }
    ]
  },

  // =========================================================================
  // 9. SANCTUARY APOTHECARY — WORKING HERBALISTS GRINDING REMEDIES
  // =========================================================================
  {
    id: 'sanctuary_novice_west',
    zoneId: 'valenhold_sanctuary',
    kind: 'worker',
    classId: 'knight',
    equipped: APOTHECARY_EQUIP,
    cosmetics: { hairStyle: 'long', hairColor: '#22c55e' },
    speedTilesPerSec: 1.02,
    phaseOffsetMs: 0,
    stops: [
      { x: 2.4, y: 5.5, dwellMs: 5200, dwellFacing: 'N', activity: 'apothecary_grind' },
      { x: 4.1, y: 5.5, dwellMs: 0 },
      { x: 4.1, y: 3.1, dwellMs: 0 },
      { x: 3.2, y: 3.1, dwellMs: 3000, dwellFacing: 'W', activity: 'browse_shop' },
      { x: 4.6, y: 4.5, dwellMs: 3200, dwellFacing: 'E', activity: 'apothecary_grind' },
      { x: 4.1, y: 5.5, dwellMs: 0 }
    ]
  },
  {
    id: 'sanctuary_novice_east',
    zoneId: 'valenhold_sanctuary',
    kind: 'worker',
    classId: 'knight',
    equipped: APOTHECARY_EQUIP,
    cosmetics: { hairStyle: 'classic', hairColor: '#d7e3f4' },
    speedTilesPerSec: 1.02,
    phaseOffsetMs: 4_400,
    stops: [
      { x: 10.6, y: 5.5, dwellMs: 5200, dwellFacing: 'N', activity: 'apothecary_grind' },
      { x: 8.9, y: 5.5, dwellMs: 0 },
      { x: 8.9, y: 3.1, dwellMs: 0 },
      { x: 9.8, y: 3.1, dwellMs: 3000, dwellFacing: 'E', activity: 'browse_shop' },
      { x: 8.4, y: 4.5, dwellMs: 3200, dwellFacing: 'W', activity: 'apothecary_grind' },
      { x: 8.9, y: 5.5, dwellMs: 0 }
    ]
  },

  // =========================================================================
  // 10. ADVENTURERS' HALL & TAVERN — COOKING CHEF & DINING ADVENTURERS
  // =========================================================================
  {
    id: 'hall_tavern_cook',
    zoneId: 'valenhold_hall',
    kind: 'worker',
    classId: 'knight',
    equipped: BAKER_CHEF_EQUIP,
    cosmetics: { hairStyle: 'classic', hairColor: '#6e4728' },
    speedTilesPerSec: 1.12,
    phaseOffsetMs: 0,
    stops: [
      { x: 7.0, y: 4.6, dwellMs: 4400, dwellFacing: 'N', activity: 'tavern_cook' },
      { x: 5.2, y: 4.6, dwellMs: 3200, dwellFacing: 'N', activity: 'tavern_cook' },
      { x: 9.2, y: 4.6, dwellMs: 3800, dwellFacing: 'N', activity: 'tavern_cook' }
    ]
  },
  {
    id: 'hall_patron_west',
    zoneId: 'valenhold_hall',
    kind: 'patron',
    classId: 'knight',
    equipped: CIVILIAN_GREEN_EQUIP,
    cosmetics: { hairStyle: 'spiky', hairColor: '#262833' },
    speedTilesPerSec: 1.05,
    phaseOffsetMs: 2_200,
    stops: [
      { x: 3.4, y: 8.1, dwellMs: 5600, dwellFacing: 'N', activity: 'tavern_feast' },
      { x: 5.0, y: 7.2, dwellMs: 2800, dwellFacing: 'W', activity: 'chat_fountain' }
    ]
  },
  {
    id: 'hall_patron_east',
    zoneId: 'valenhold_hall',
    kind: 'patron',
    classId: 'knight',
    equipped: CIVILIAN_OCHRE_EQUIP,
    cosmetics: { hairStyle: 'long', hairColor: '#e2b64c' },
    speedTilesPerSec: 1.05,
    phaseOffsetMs: 5_000,
    stops: [
      { x: 11.6, y: 8.1, dwellMs: 5600, dwellFacing: 'N', activity: 'tavern_feast' },
      { x: 10.2, y: 7.2, dwellMs: 2800, dwellFacing: 'E', activity: 'chat_fountain' }
    ]
  },

  // =========================================================================
  // 11. ORIN'S FOUNDRY, WIZARD TOWER, KNIGHT FORTRESS, ARCHERY TOWER & BOATHOUSE
  // =========================================================================
  {
    id: 'forge_apprentice_smith',
    zoneId: 'valenhold_forge',
    kind: 'worker',
    classId: 'knight',
    equipped: SMITH_APPRENTICE_EQUIP,
    cosmetics: { hairStyle: 'spiky', hairColor: '#6e4728' },
    speedTilesPerSec: 1.15,
    phaseOffsetMs: 0,
    stops: [
      { x: 7.2, y: 7.8, dwellMs: 4400, dwellFacing: 'W', activity: 'forge_apprentice' },
      { x: 14.0, y: 7.8, dwellMs: 4200, dwellFacing: 'E', activity: 'forge_apprentice' },
      { x: 14.0, y: 6.2, dwellMs: 0 },
      { x: 15.6, y: 6.2, dwellMs: 3000, dwellFacing: 'E', activity: 'carry_cargo' },
      { x: 14.0, y: 6.2, dwellMs: 0 },
      { x: 14.0, y: 7.8, dwellMs: 0 }
    ]
  },
  {
    id: 'wizard_apprentice_west',
    zoneId: 'valenhold_wizard_tower',
    kind: 'worker',
    classId: 'wizard',
    equipped: SCHOLAR_EQUIP,
    cosmetics: { hairStyle: 'hooded', hairColor: '#3b82f6', cloakTint: '#2563eb' },
    speedTilesPerSec: 1.0,
    phaseOffsetMs: 0,
    stops: [
      { x: 3.0, y: 6.2, dwellMs: 5800, dwellFacing: 'N', activity: 'arcane_study' },
      { x: 4.3, y: 6.2, dwellMs: 0 },
      { x: 4.3, y: 3.5, dwellMs: 0 },
      { x: 2.6, y: 3.5, dwellMs: 3400, dwellFacing: 'W', activity: 'library_scribe' },
      { x: 4.3, y: 3.5, dwellMs: 0 },
      { x: 4.3, y: 6.2, dwellMs: 0 }
    ]
  },
  {
    id: 'wizard_apprentice_east',
    zoneId: 'valenhold_wizard_tower',
    kind: 'worker',
    classId: 'wizard',
    equipped: SCHOLAR_EQUIP,
    cosmetics: { hairStyle: 'long', hairColor: '#a855f7', cloakTint: '#9333ea' },
    speedTilesPerSec: 1.0,
    phaseOffsetMs: 3_600,
    stops: [
      { x: 10.0, y: 6.2, dwellMs: 5800, dwellFacing: 'N', activity: 'arcane_study' },
      { x: 8.7, y: 6.2, dwellMs: 0 },
      { x: 8.7, y: 3.5, dwellMs: 0 },
      { x: 10.4, y: 3.5, dwellMs: 3400, dwellFacing: 'E', activity: 'library_scribe' },
      { x: 8.7, y: 3.5, dwellMs: 0 },
      { x: 8.7, y: 6.2, dwellMs: 0 }
    ]
  },
  {
    id: 'knight_squire_west',
    zoneId: 'valenhold_knight_fortress',
    kind: 'worker',
    classId: 'knight',
    equipped: KNIGHT_SQUIRE_EQUIP,
    cosmetics: { hairStyle: 'classic', hairColor: '#262833', cloakTint: '#b91c1c' },
    speedTilesPerSec: 1.15,
    phaseOffsetMs: 0,
    stops: [
      { x: 2.6, y: 6.4, dwellMs: 4600, dwellFacing: 'N', activity: 'knight_drill' },
      { x: 4.4, y: 3.6, dwellMs: 3400, dwellFacing: 'N', activity: 'guard_salute' }
    ]
  },
  {
    id: 'knight_squire_east',
    zoneId: 'valenhold_knight_fortress',
    kind: 'worker',
    classId: 'knight',
    equipped: KNIGHT_SQUIRE_EQUIP,
    cosmetics: { hairStyle: 'spiky', hairColor: '#e2b64c', cloakTint: '#ca8a04' },
    speedTilesPerSec: 1.15,
    phaseOffsetMs: 4_200,
    stops: [
      { x: 12.6, y: 6.4, dwellMs: 4600, dwellFacing: 'N', activity: 'knight_drill' },
      { x: 10.8, y: 3.6, dwellMs: 3400, dwellFacing: 'N', activity: 'guard_inspect' }
    ]
  },
  {
    id: 'archery_scout_west',
    zoneId: 'valenhold_archery_tower',
    kind: 'worker',
    classId: 'ranger',
    equipped: RANGER_SCOUT_EQUIP,
    cosmetics: { hairStyle: 'hooded', hairColor: '#22c55e', cloakTint: '#16a34a' },
    speedTilesPerSec: 1.1,
    phaseOffsetMs: 0,
    stops: [
      { x: 3.2, y: 5.5, dwellMs: 5200, dwellFacing: 'N', activity: 'ranger_aim' },
      { x: 2.6, y: 7.2, dwellMs: 3000, dwellFacing: 'W', activity: 'carry_cargo' }
    ]
  },
  {
    id: 'archery_scout_east',
    zoneId: 'valenhold_archery_tower',
    kind: 'worker',
    classId: 'ranger',
    equipped: RANGER_SCOUT_EQUIP,
    cosmetics: { hairStyle: 'long', hairColor: '#6e4728', cloakTint: '#16a34a' },
    speedTilesPerSec: 1.1,
    phaseOffsetMs: 3_400,
    stops: [
      { x: 9.8, y: 5.5, dwellMs: 5200, dwellFacing: 'N', activity: 'ranger_aim' },
      { x: 10.4, y: 7.2, dwellMs: 3000, dwellFacing: 'E', activity: 'carry_cargo' }
    ]
  },
  {
    id: 'boathouse_hand_east',
    zoneId: 'mirrorlake_boathouse',
    kind: 'worker',
    classId: 'knight',
    equipped: TOWN_TUNIC_EQUIP,
    cosmetics: { hairStyle: 'spiky', hairColor: '#6e4728' },
    speedTilesPerSec: 1.05,
    phaseOffsetMs: 1_200,
    stops: [
      { x: 10.9, y: 6.2, dwellMs: 4400, dwellFacing: 'E', activity: 'dock_work' },
      { x: 10.9, y: 3.1, dwellMs: 0 },
      { x: 12.2, y: 3.1, dwellMs: 3200, dwellFacing: 'N', activity: 'carry_cargo' },
      { x: 10.9, y: 3.1, dwellMs: 0 }
    ]
  },
  // Extra busy specialist worker for Orin's Foundry
  {
    id: 'forge_bellows_hand',
    zoneId: 'valenhold_forge',
    kind: 'worker',
    classId: 'knight',
    equipped: SMITH_APPRENTICE_EQUIP,
    cosmetics: { hairStyle: 'classic', hairColor: '#b83232' },
    speedTilesPerSec: 1.12,
    phaseOffsetMs: 3_100,
    stops: [
      { x: 8.6, y: 4.9, dwellMs: 4600, dwellFacing: 'E', activity: 'forge_apprentice' },
      { x: 8.6, y: 6.4, dwellMs: 0 },
      { x: 10.6, y: 6.4, dwellMs: 3200, dwellFacing: 'N', activity: 'carry_cargo' },
      { x: 8.6, y: 6.4, dwellMs: 0 }
    ]
  },
  // Wave 1 Quest Building Interior Workers & Patrons: Hilda's Bakery & Old Millhouse
  {
    id: 'bakery_apprentice',
    zoneId: 'valenhold_bakery',
    kind: 'worker',
    classId: 'knight',
    equipped: BAKER_CHEF_EQUIP,
    cosmetics: { hairStyle: 'long', hairColor: '#e2b64c' },
    speedTilesPerSec: 1.08,
    phaseOffsetMs: 900,
    stops: [
      { x: 4.3, y: 5.4, dwellMs: 4400, dwellFacing: 'N', activity: 'tavern_cook' },
      { x: 10.6, y: 5.4, dwellMs: 4400, dwellFacing: 'N', activity: 'tavern_cook' },
      { x: 7.5, y: 5.4, dwellMs: 2600, dwellFacing: 'N', activity: 'carry_cargo' }
    ]
  },
  {
    id: 'bakery_patron_morning',
    zoneId: 'valenhold_bakery',
    kind: 'patron',
    classId: 'knight',
    equipped: CIVILIAN_OCHRE_EQUIP,
    cosmetics: { hairStyle: 'classic', hairColor: '#6e4728' },
    speedTilesPerSec: 1.0,
    phaseOffsetMs: 3_600,
    stops: [
      { x: 3.0, y: 8.5, dwellMs: 4600, dwellFacing: 'N', activity: 'browse_shop' },
      { x: 7.5, y: 8.5, dwellMs: 0 },
      { x: 12.0, y: 8.5, dwellMs: 4600, dwellFacing: 'N', activity: 'browse_shop' },
      { x: 7.5, y: 8.5, dwellMs: 0 }
    ]
  },
  {
    id: 'mill_grain_hand',
    zoneId: 'meadows_old_mill',
    kind: 'worker',
    classId: 'knight',
    equipped: BAKER_CHEF_EQUIP,
    cosmetics: { hairStyle: 'spiky', hairColor: '#6e4728' },
    speedTilesPerSec: 1.05,
    phaseOffsetMs: 1_500,
    stops: [
      { x: 5.5, y: 5.8, dwellMs: 3800, dwellFacing: 'N', activity: 'carry_cargo' },
      { x: 8.8, y: 5.8, dwellMs: 3800, dwellFacing: 'N', activity: 'carry_cargo' },
      { x: 7.0, y: 4.3, dwellMs: 3400, dwellFacing: 'N', activity: 'dock_work' }
    ]
  }
];

/**
 * Live frolicking & napping companion pets inside Valenhold Pet Sanctuary's sunlit grass playpens!
 */
export const LIVING_SANCTUARY_PETS: ReadonlyArray<LivingSanctuaryPetSpec> = [
  // West Playpen (x=2..4, y=3..8)
  {
    id: 'pet_sanctuary_pup',
    zoneId: 'valenhold_pet_sanctuary',
    petId: 'valen_pup',
    phaseOffsetMs: 0,
    speedTilesPerSec: 1.25,
    stops: [
      { x: 2.3, y: 3.9, dwellMs: 4200, sleep: true },
      { x: 3.9, y: 5.2, dwellMs: 1800 },
      { x: 2.6, y: 7.2, dwellMs: 2200 },
      { x: 3.8, y: 4.0, dwellMs: 1500 }
    ]
  },
  {
    id: 'pet_sanctuary_terrier',
    zoneId: 'valenhold_pet_sanctuary',
    petId: 'wheaten_terrier',
    phaseOffsetMs: 3_600,
    speedTilesPerSec: 1.32,
    stops: [
      { x: 3.6, y: 7.3, dwellMs: 3600, sleep: true },
      { x: 2.4, y: 6.0, dwellMs: 1800 },
      { x: 3.8, y: 6.6, dwellMs: 2000 }
    ]
  },
  {
    id: 'pet_sanctuary_orange_cat',
    zoneId: 'valenhold_pet_sanctuary',
    petId: 'orange_cat',
    phaseOffsetMs: 7_200,
    speedTilesPerSec: 1.0,
    stops: [
      { x: 2.5, y: 7.5, dwellMs: 4800, sleep: true },
      { x: 3.6, y: 5.6, dwellMs: 2600 },
      { x: 2.4, y: 4.8, dwellMs: 2400 }
    ]
  },
  // East Playpen (x=11..13, y=3..8)
  {
    id: 'pet_sanctuary_balinese_cat',
    zoneId: 'valenhold_pet_sanctuary',
    petId: 'balinese_cat',
    phaseOffsetMs: 1_500,
    speedTilesPerSec: 1.05,
    stops: [
      { x: 11.5, y: 3.9, dwellMs: 4600, sleep: true },
      { x: 12.8, y: 5.4, dwellMs: 2200 },
      { x: 11.4, y: 6.8, dwellMs: 2400 }
    ]
  },
  {
    id: 'pet_sanctuary_hearth_fox',
    zoneId: 'valenhold_pet_sanctuary',
    petId: 'hearth_fox',
    phaseOffsetMs: 5_100,
    speedTilesPerSec: 1.35,
    stops: [
      { x: 12.7, y: 7.3, dwellMs: 3800, sleep: true },
      { x: 11.5, y: 5.5, dwellMs: 1800 },
      { x: 12.9, y: 4.4, dwellMs: 1900 },
      { x: 11.6, y: 7.4, dwellMs: 2000 }
    ]
  },
  {
    id: 'pet_sanctuary_rune_owl',
    zoneId: 'valenhold_pet_sanctuary',
    petId: 'rune_owl',
    phaseOffsetMs: 8_400,
    speedTilesPerSec: 1.15,
    stops: [
      { x: 12.7, y: 4.2, dwellMs: 3400 },
      { x: 11.6, y: 5.8, dwellMs: 2800 },
      { x: 12.6, y: 6.7, dwellMs: 3000 }
    ]
  }
];

interface RouteSegment {
  fromIdx: number;
  toIdx: number;
  dwellMs: number;
  travelMs: number;
  totalMs: number;
}

const routeSegmentsCache = new WeakMap<ReadonlyArray<{ x: number; y: number; dwellMs: number }>, {
  segments: RouteSegment[];
  cycleMs: number;
}>();

function getRouteTimeline(
  stops: ReadonlyArray<{ x: number; y: number; dwellMs: number }>,
  speedTilesPerSec: number
): { segments: RouteSegment[]; cycleMs: number } {
  let cached = routeSegmentsCache.get(stops);
  if (cached) return cached;
  const segments: RouteSegment[] = [];
  let cycleMs = 0;
  const spd = Math.max(0.25, speedTilesPerSec);
  for (let i = 0; i < stops.length; i++) {
    const a = stops[i];
    const b = stops[(i + 1) % stops.length];
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const travelMs = dist > 0.01 ? (dist / spd) * 1000 : 0;
    const dwellMs = Math.max(0, a.dwellMs);
    const totalMs = dwellMs + travelMs;
    segments.push({ fromIdx: i, toIdx: (i + 1) % stops.length, dwellMs, travelMs, totalMs });
    cycleMs += totalMs;
  }
  cached = { segments, cycleMs: Math.max(1000, cycleMs) };
  routeSegmentsCache.set(stops, cached);
  return cached;
}

function sampleLoopPosition(
  stops: ReadonlyArray<{ x: number; y: number; dwellMs: number }>,
  speedTilesPerSec: number,
  nowMs: number,
  phaseOffsetMs: number
): {
  x: number;
  y: number;
  dx: number;
  dy: number;
  isWalking: boolean;
  stopIdx: number;
  dwellProgress: number;
} {
  if (stops.length === 0) {
    return { x: 0, y: 0, dx: 0, dy: 1, isWalking: false, stopIdx: 0, dwellProgress: 0 };
  }
  if (stops.length === 1) {
    return { x: stops[0].x, y: stops[0].y, dx: 0, dy: 1, isWalking: false, stopIdx: 0, dwellProgress: 0.5 };
  }
  const { segments, cycleMs } = getRouteTimeline(stops, speedTilesPerSec);
  let t = ((nowMs + phaseOffsetMs) % cycleMs + cycleMs) % cycleMs;
  for (const seg of segments) {
    if (t <= seg.totalMs || seg === segments[segments.length - 1]) {
      const a = stops[seg.fromIdx];
      const b = stops[seg.toIdx];
      if (t < seg.dwellMs && seg.dwellMs > 0) {
        return {
          x: a.x,
          y: a.y,
          dx: b.x - a.x,
          dy: b.y - a.y,
          isWalking: false,
          stopIdx: seg.fromIdx,
          dwellProgress: t / seg.dwellMs
        };
      }
      const moveElapsed = Math.max(0, t - seg.dwellMs);
      const frac = seg.travelMs > 1 ? Math.min(1, moveElapsed / seg.travelMs) : 1;
      return {
        x: a.x + (b.x - a.x) * frac,
        y: a.y + (b.y - a.y) * frac,
        dx: b.x - a.x,
        dy: b.y - a.y,
        isWalking: seg.travelMs > 1 && frac < 0.999,
        stopIdx: seg.fromIdx,
        dwellProgress: 0
      };
    }
    t -= seg.totalMs;
  }
  return { x: stops[0].x, y: stops[0].y, dx: 0, dy: 1, isWalking: false, stopIdx: 0, dwellProgress: 0 };
}

const WALK_CYCLE_POSES: readonly CharacterPose[] = ['strideL', 'passL', 'strideR', 'passR'];

function resolveActivityPose(
  activity: LivingActivityKind | null,
  progress: number,
  nowMs: number,
  seed: number
): { pose: CharacterPose; weaponsSheathed: boolean; isAimingWeapon: boolean } {
  if (!activity) return { pose: 'idle', weaponsSheathed: true, isAimingWeapon: false };
  const pulse = Math.floor((nowMs + seed * 173) / 680) % 2 === 0;
  switch (activity) {
    case 'guard_salute':
      return {
        pose: progress > 0.2 && progress < 0.72 ? 'block' : 'idle',
        weaponsSheathed: false,
        isAimingWeapon: true
      };
    case 'guard_inspect':
    case 'guard_lantern':
      return { pose: 'idle', weaponsSheathed: true, isAimingWeapon: false };
    case 'ranger_aim':
      return {
        pose: progress > 0.25 && progress < 0.78 ? 'bow_draw' : 'idle',
        weaponsSheathed: false,
        isAimingWeapon: true
      };
    case 'knight_drill':
      return {
        pose: progress > 0.3 && progress < 0.65 ? 'circle_salute' : 'idle',
        weaponsSheathed: false,
        isAimingWeapon: true
      };
    case 'arcane_study':
      return {
        pose: pulse ? 'mage_gather' : 'idle',
        weaponsSheathed: true,
        isAimingWeapon: false
      };
    case 'forge_apprentice':
      return {
        pose: pulse ? 'focus_stance' : 'idle',
        weaponsSheathed: true,
        isAimingWeapon: false
      };
    default:
      return { pose: 'idle', weaponsSheathed: true, isAimingWeapon: false };
  }
}

export function getLivingActorsForZone(
  zoneId: string,
  nowMs: number,
  dayPhase: number,
  nightWeight: number
): EvaluatedLivingActor[] {
  const out: EvaluatedLivingActor[] = [];
  for (let idx = 0; idx < LIVING_WORLD_ACTORS.length; idx++) {
    const spec = LIVING_WORLD_ACTORS[idx];
    if (spec.zoneId !== zoneId) continue;
    if (!isActorActiveForDayPhase(spec.schedule, dayPhase)) continue;

    // Guards walk slightly slower and carry lanterns during dusk/night watch shifts!
    const isNightWatch = spec.kind === 'guard' && nightWeight > 0.14;
    const effectiveSpeed = isNightWatch ? spec.speedTilesPerSec * 0.86 : spec.speedTilesPerSec;
    const sample = sampleLoopPosition(spec.stops, effectiveSpeed, nowMs, spec.phaseOffsetMs);
    const stop = spec.stops[sample.stopIdx];

    let facing: Facing8;
    if (sample.isWalking) {
      facing = resolveFacing8(sample.dx, sample.dy, 'S');
    } else if (stop.dwellFacing) {
      // Subtle scanning glance left/right during guard_inspect!
      if (stop.activity === 'guard_inspect' && sample.dwellProgress > 0.45 && sample.dwellProgress < 0.78) {
        facing = stop.dwellFacing === 'N' ? 'NE' : stop.dwellFacing === 'S' ? 'SW' : stop.dwellFacing === 'E' ? 'SE' : 'NW';
      } else {
        facing = stop.dwellFacing;
      }
    } else {
      facing = resolveFacing8(sample.dx, sample.dy, 'S');
    }

    const view5 = facing8ToView5(facing);
    const activeActivity = sample.isWalking ? null : (stop.activity ?? null);
    let pose: CharacterPose;
    let weaponsSheathed = true;
    let isAimingWeapon = false;
    if (sample.isWalking) {
      pose = WALK_CYCLE_POSES[Math.floor(nowMs / 175 + idx * 3) % WALK_CYCLE_POSES.length];
    } else {
      const act = resolveActivityPose(activeActivity, sample.dwellProgress, nowMs, idx + 1);
      pose = act.pose;
      weaponsSheathed = act.weaponsSheathed;
      isAimingWeapon = act.isAimingWeapon;
    }

    let companionPetState: EvaluatedLivingActor['companionPetState'] = null;
    if (spec.companionPet) {
      // Sample the exact same paved stone path ~720ms behind Lina so her puppy stays 100% on the stone avenue!
      const petSample = sampleLoopPosition(spec.stops, effectiveSpeed, nowMs - 720, spec.phaseOffsetMs);
      const petFacing = resolveFacing8(petSample.dx, petSample.dy, facing);
      const petView: PetSpriteView =
        petFacing === 'N' || petFacing === 'NE' || petFacing === 'NW'
          ? 'up'
          : petFacing === 'S' || petFacing === 'SE' || petFacing === 'SW'
            ? 'down'
            : 'side';
      const petFlipX = petFacing === 'W' || petFacing === 'NW' || petFacing === 'SW';
      const petWalkPoses: readonly PetPose[] = ['walk0', 'walk1', 'walk2', 'walk3'];
      const petPose: PetPose = petSample.isWalking
        ? petWalkPoses[Math.floor(nowMs / 145) % 4]
        : Math.floor(nowMs / 460) % 2 === 0
          ? 'idle0'
          : 'idle1';
      companionPetState = {
        petId: spec.companionPet,
        x: petSample.x,
        y: petSample.y,
        pose: petPose,
        view: petView,
        flipX: petFlipX
      };
    }

    out.push({
      spec,
      x: sample.x,
      y: sample.y,
      facing,
      view5,
      pose,
      isWalking: sample.isWalking,
      weaponsSheathed,
      isAimingWeapon,
      activity: activeActivity,
      activityProgress: sample.dwellProgress,
      carriesLantern: isNightWatch,
      companionPetState
    });
  }
  return out;
}

export function getLivingSanctuaryPetsForZone(zoneId: string, nowMs: number): EvaluatedSanctuaryPet[] {
  const out: EvaluatedSanctuaryPet[] = [];
  for (let idx = 0; idx < LIVING_SANCTUARY_PETS.length; idx++) {
    const spec = LIVING_SANCTUARY_PETS[idx];
    if (spec.zoneId !== zoneId) continue;
    const sample = sampleLoopPosition(spec.stops, spec.speedTilesPerSec, nowMs, spec.phaseOffsetMs);
    const stop = spec.stops[sample.stopIdx];
    const isSleeping = !sample.isWalking && Boolean(stop.sleep) && sample.dwellProgress > 0.15;
    const facing = resolveFacing8(sample.dx, sample.dy, 'S');
    const view: PetSpriteView = isSleeping
      ? 'side'
      : facing === 'N' || facing === 'NE' || facing === 'NW'
        ? 'up'
        : facing === 'S' || facing === 'SE' || facing === 'SW'
          ? 'down'
          : 'side';
    const flipX = facing === 'W' || facing === 'NW' || facing === 'SW';
    const walkPoses: readonly PetPose[] = ['walk0', 'walk1', 'walk2', 'walk3'];
    const pose: PetPose = isSleeping
      ? 'sleep'
      : sample.isWalking
        ? walkPoses[Math.floor(nowMs / 150 + idx) % 4]
        : Math.floor(nowMs / 520 + idx) % 2 === 0
          ? 'idle0'
          : 'idle1';
    out.push({
      spec,
      x: sample.x,
      y: sample.y,
      pose,
      view,
      flipX,
      isSleeping
    });
  }
  return out;
}

/**
 * Draws subtle, handcrafted 16-bit micro-FX for living workers, guards, and bustling citizens
 * (coin glint at teller windows, parchment page shimmer in the library, tiny hearts when grooming pets,
 * green botanical motes at apothecary mortars, anvil sparks, steam over the tavern kitchen, chat dots).
 */
export function drawLivingActivityMicroFx(
  ctx: CanvasRenderingContext2D,
  actor: EvaluatedLivingActor,
  cx: number,
  topY: number,
  ts: number,
  nowMs: number
): void {
  const act = actor.activity;
  if (!act) return;

  ctx.save();
  if (act === 'bank_ledger' || act === 'bank_queue' || act === 'shop_clerk') {
    // Crisp golden coin / brass scale glint right beside hands
    const ph = (nowMs / 680 + actor.spec.phaseOffsetMs * 0.001) % 1;
    if (ph < 0.65) {
      const a = Math.sin((ph / 0.65) * Math.PI);
      const sx = Math.round(cx + (actor.view5.flipX ? -7 : 7));
      const sy = Math.round(topY + ts * 0.48 - ph * 8);
      ctx.globalAlpha = a * 0.9;
      ctx.fillStyle = '#eab308';
      ctx.fillRect(sx, sy, 3, 3);
      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(sx, sy, 2, 1);
    }
  } else if (act === 'library_scribe' || act === 'read_book') {
    // Soft ivory parchment flutter & scholarly gold speck
    const ph = (nowMs / 960 + actor.spec.phaseOffsetMs * 0.001) % 1;
    if (ph < 0.7) {
      const a = Math.sin((ph / 0.7) * Math.PI);
      const sx = Math.round(cx + Math.sin(ph * 5) * 4);
      const sy = Math.round(topY + ts * 0.36 - ph * 7);
      ctx.globalAlpha = a * 0.82;
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(sx, sy, 3, 2);
      ctx.fillStyle = '#d49b28';
      ctx.fillRect(sx + 1, sy + 1, 1, 1);
    }
  } else if (act === 'pet_groomer') {
    // Adorable tiny rising pink heart over tended companions
    const ph = (nowMs / 1150 + actor.spec.phaseOffsetMs * 0.001) % 1;
    if (ph < 0.65) {
      const a = Math.sin((ph / 0.65) * Math.PI);
      const hx = Math.round(cx + (actor.view5.flipX ? -8 : 8));
      const hy = Math.round(topY + ts * 0.14 - ph * 11);
      ctx.globalAlpha = a * 0.92;
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(hx - 2, hy, 2, 2);
      ctx.fillRect(hx + 1, hy, 2, 2);
      ctx.fillRect(hx - 1, hy + 1, 3, 2);
      ctx.fillRect(hx, hy + 3, 1, 1);
    }
  } else if (act === 'apothecary_grind') {
    // Drifting emerald botanical motes above herbalist mortar
    for (let i = 0; i < 2; i++) {
      const ph = (nowMs / 900 + i * 0.5) % 1;
      const sx = Math.round(cx + Math.sin(ph * 6 + i * 2) * 5);
      const sy = Math.round(topY + ts * 0.42 - ph * 12);
      ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.84;
      ctx.fillStyle = i === 0 ? '#4ade80' : '#bbf7d0';
      ctx.fillRect(sx, sy, 2, 2);
    }
  } else if (act === 'tavern_cook') {
    // Warm rising kitchen steam puffs
    for (let i = 0; i < 2; i++) {
      const ph = (nowMs / 1050 + i * 0.5) % 1;
      const sx = Math.round(cx + (i === 0 ? -3 : 3) + Math.sin(ph * 4) * 2);
      const sy = Math.round(topY + ts * 0.25 - ph * 12);
      ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.62;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(sx, sy, 3, 2);
    }
  } else if (act === 'forge_apprentice') {
    // Crisp orange grindstone & steel sparks
    for (let i = 0; i < 3; i++) {
      const ph = (nowMs / 460 + i * 0.33) % 1;
      const sx = Math.round(cx + (actor.view5.flipX ? -6 : 6) + (i - 1) * 4);
      const sy = Math.round(topY + ts * 0.45 - Math.sin(ph * Math.PI) * 9);
      ctx.globalAlpha = (1 - ph) * 0.9;
      ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#fb923c';
      ctx.fillRect(sx, sy, 2, 2);
    }
  } else if (act === 'arcane_study') {
    // Orbiting sapphire arcane spark
    const ang = nowMs * 0.0055 + actor.spec.phaseOffsetMs;
    const sx = Math.round(cx + Math.cos(ang) * 9);
    const sy = Math.round(topY + ts * 0.28 + Math.sin(ang) * 4);
    ctx.globalAlpha = 0.88;
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(sx, sy, 3, 3);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(sx + 1, sy + 1, 1, 1);
  } else if (act === 'salon_style') {
    // Tiny boutique shimmer star
    const ph = (nowMs / 820 + actor.spec.phaseOffsetMs * 0.001) % 1;
    if (ph < 0.6) {
      const sx = Math.round(cx + 6);
      const sy = Math.round(topY + ts * 0.2 - ph * 8);
      ctx.globalAlpha = Math.sin((ph / 0.6) * Math.PI) * 0.9;
      ctx.fillStyle = '#f5d0fe';
      ctx.fillRect(sx, sy, 3, 1);
      ctx.fillRect(sx + 1, sy - 1, 1, 3);
    }
  } else if (act === 'chat_fountain' || act === 'tavern_feast') {
    // Subtle tiny 3-dot conversation pill (no text spam, reads immediately as lively chatter!)
    const ph = (nowMs / 2400 + actor.spec.phaseOffsetMs * 0.001) % 1;
    if (ph < 0.42) {
      const bx = Math.round(cx - 7);
      const by = Math.round(topY - 4);
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = '#1c140f';
      ctx.fillRect(bx - 1, by - 1, 16, 8);
      ctx.fillStyle = '#fdf8eb';
      ctx.fillRect(bx, by, 14, 6);
      const dotCount = 1 + (Math.floor(nowMs / 320) % 3);
      ctx.fillStyle = '#5c4b37';
      for (let d = 0; d < dotCount; d++) {
        ctx.fillRect(bx + 3 + d * 4, by + 2, 2, 2);
      }
    }
  }
  ctx.restore();
}
