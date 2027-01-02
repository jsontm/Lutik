import type { CharacterCosmetics, ClassId, EquipmentMap, EquippedAppearance } from '@lutik/shared';
import { isConstrainedMobileDevice, lruSetCanvas, trimCanvasMap } from './canvasMemory';
import { aimDegToView5, type SpriteView5 } from './directionalFacing';
import { getFishingToolPalette } from './fishingAnimation';
import { applyPixelOutline, makeCanvas, px } from './pixelArt';
import { FORGED_STEEL, OAK_WOOD, WARM_BRASS, WORLD_INK } from './worldPalette';

export type CharacterPose =
  | 'idle'
  | 'strideL'
  | 'downL'
  | 'pass'
  | 'passL'
  | 'highL'
  | 'strideR'
  | 'downR'
  | 'passR'
  | 'highR'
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
  | 'punch_windup'
  | 'punch_jab'
  | 'punch_cross'
  | 'punch_uppercut'
  | 'bonk_leap'
  | 'bonk_slam'
  | 'spin_back'
  | 'circle_salute'
  | 'circle_plunge'
  | 'focus_stance'
  | 'bow_draw'
  | 'bow_release'
  | 'mage_gather'
  | 'mage_cast_l'
  | 'mage_cast_r'
  | 'mage_burst_cast'
  | 'mage_channel'
  | 'aegis_draw'
  | 'aegis_release'
  | 'mend_kneel'
  | 'taunt_bang'
  | 'war_cry_roar'
  | 'smite_call'
  | 'smite_strike'
  | 'sanctuary_cross'
  | 'sanctuary_wings'
  | 'purify_lift'
  | 'frenzy_crouch'
  | 'frenzy_roar'
  | 'whirl_spin_a'
  | 'whirl_spin_b'
  | 'rend_heave'
  | 'rend_rip'
  | 'sheath_reach'
  | 'fish_draw_rod'
  | 'fish_bait'
  | 'fish_cast_back'
  | 'fish_cast_fwd'
  | 'fish_wait'
  | 'fish_reel_a'
  | 'fish_reel_b'
  | 'fish_reel_brace'
  | 'fish_catch_hold'
  | 'fish_bag_stow'
  | 'skill_chop_ready'
  | 'skill_chop_windup'
  | 'skill_chop_swing'
  | 'skill_chop_hit'
  | 'skill_mine_ready'
  | 'skill_mine_raise'
  | 'skill_mine_swing'
  | 'skill_mine_strike'
  | 'skill_cook_prep_set'
  | 'skill_cook_logs_a'
  | 'skill_cook_logs_b'
  | 'skill_cook_chop_up'
  | 'skill_cook_chop_down'
  | 'skill_cook_slice_a'
  | 'skill_cook_slice_b'
  | 'skill_cook_bellows_a'
  | 'skill_cook_bellows_b'
  | 'skill_cook_oven_stoke'
  | 'skill_cook_baste_a'
  | 'skill_cook_baste_b'
  | 'skill_cook_spice_a'
  | 'skill_cook_spice_b'
  | 'skill_cook_stew_a'
  | 'skill_cook_stew_b'
  | 'skill_cook_a'
  | 'skill_cook_b'
  | 'skill_cook_serve'
  | 'skill_smith_load_a'
  | 'skill_smith_load_b'
  | 'skill_smith_bellows_a'
  | 'skill_smith_bellows_b'
  | 'skill_smith_pour_a'
  | 'skill_smith_pour_b'
  | 'skill_smith_raise'
  | 'skill_smith_strike'
  | 'skill_smith_rivet_a'
  | 'skill_smith_rivet_b'
  | 'skill_smith_quench_a'
  | 'skill_smith_quench_b'
  | 'skill_smith_grind_a'
  | 'skill_smith_grind_b'
  | 'skill_smith_reveal'
  | 'skill_forage_kneel'
  | 'skill_forage_snip'
  | 'skill_brew_grind_a'
  | 'skill_brew_grind_b'
  | 'skill_brew_infuse'
  | 'skill_brew_stir_a'
  | 'skill_brew_stir_b'
  | 'skill_brew_bottle'
  | 'skill_brew_reveal'
  | 'skill_rune_place'
  | 'skill_rune_inscribe_a'
  | 'skill_rune_inscribe_b'
  | 'skill_rune_channel'
  | 'skill_rune_pulse'
  | 'skill_rune_reveal';

export function isFishingPose(pose: CharacterPose): boolean {
  return pose.startsWith('fish_');
}

export function isSkillingPose(pose: CharacterPose): boolean {
  return pose.startsWith('skill_');
}

/** True for skilling poses where the hero holds a dedicated craft/harvest prop (skillet, cleaver, fillet knife, bellows, basting spoon, spice mortar, cauldron ladle, oven peel, platter, smithing shovel/crucible/tongs/hammer/rivet punch, shears, pestle, vial, runes) instead of their combat weapon. */
export function isPropSkillingPose(pose: CharacterPose): boolean {
  return (
    pose.startsWith('skill_cook_') ||
    pose.startsWith('skill_smith_') ||
    pose.startsWith('skill_brew_') ||
    pose.startsWith('skill_rune_') ||
    pose === 'skill_forage_kneel' ||
    pose === 'skill_forage_snip'
  );
}

export interface SkillingHandAnchor {
  mainHx: number;
  mainHy: number;
  offHx: number;
  offHy: number;
}

export function getSkillingHandAnchor(pose: CharacterPose): SkillingHandAnchor {
  const pm = getBasePoseMetrics(pose);
  const cx = 23 + pm.shiftX;
  const cy = 21 + pm.dip;
  const shFX = cx + 5 + (pm.twist > 0 ? 1 : 0);
  const shBX = cx - 6;
  const shY = cy + 1;
  switch (pose) {
    case 'skill_chop_ready':
      // Sturdy two-handed lumberjack stance holding axe diagonally ready in front of chest
      return { mainHx: shFX + 2, mainHy: shY + 1, offHx: cx + 2, offHy: shY + 5 };
    case 'skill_chop_windup':
      // Coiled lumberjack backswing tucked cleanly behind rear shoulder (armBehind keeps face 100% clear!)
      return { mainHx: shBX - 2, mainHy: shY - 7, offHx: shBX + 1, offHy: shY - 3 };
    case 'skill_chop_swing':
      // Explosive mid-cleave downswing driving hands briskly downward-forward past brow level
      return { mainHx: shFX + 4, mainHy: shY - 4, offHx: shFX + 1, offHy: shY };
    case 'skill_chop_hit':
      // Forceful two-handed diagonal felling cleave buried cleanly into mid-trunk
      return { mainHx: shFX + 6, mainHy: shY + 3, offHx: shFX + 2, offHy: shY + 5 };
    case 'skill_mine_ready':
      // Sturdy two-handed miner's ready grip holding pickaxe diagonally across chest
      return { mainHx: shFX + 2, mainHy: shY + 1, offHx: cx + 2, offHy: shY + 5 };
    case 'skill_mine_raise':
      // Coiled overhead pickaxe hoist tucked cleanly behind rear shoulder (armBehind keeps face 100% clear!)
      return { mainHx: shBX - 1, mainHy: shY - 8, offHx: shBX + 2, offHy: shY - 4 };
    case 'skill_mine_swing':
      // Explosive mid-downswing whipping the pickaxe head downward toward the ore seam
      return { mainHx: shFX + 4, mainHy: shY - 4, offHx: shFX + 1, offHy: shY };
    case 'skill_mine_strike':
      // Heavy overhead pickaxe smash driven squarely into the ore vein face
      return { mainHx: shFX + 6, mainHy: shY + 3, offHx: shFX + 2, offHy: shY + 5 };
    case 'skill_cook_prep_set':
      // Setting fresh catch & garden herbs neatly onto the oak butcher cutting board
      return { mainHx: shFX + 7, mainHy: shY + 3, offHx: shFX + 2, offHy: shY + 4 };
    case 'skill_cook_logs_a':
      // Carrying an armful of split firewood logs up to the brick hearth firebox!
      return { mainHx: shFX + 5, mainHy: shY + 1, offHx: shFX + 1, offHy: shY + 3 };
    case 'skill_cook_logs_b':
      // Stooping forward to feed split logs straight into the glowing brick hearth!
      return { mainHx: shFX + 9, mainHy: shY + 3, offHx: shFX + 4, offHy: shY + 4 };
    case 'skill_cook_chop_up':
      // Chef's cleaver hoisted briskly above butcher cutting board while offhand steadies ingredients
      return { mainHx: shFX + 5, mainHy: shY - 5, offHx: shFX + 2, offHy: shY + 4 };
    case 'skill_cook_chop_down':
      // Crisp downward cleaver chop slamming right onto cutting board
      return { mainHx: shFX + 7, mainHy: shY + 4, offHx: shFX + 2, offHy: shY + 4 };
    case 'skill_cook_slice_a':
      // Sleek curved sashimi / carving blade drawn high-back for precision horizontal fillet glide!
      return { mainHx: shFX + 3, mainHy: shY - 4, offHx: shFX + 2, offHy: shY + 4 };
    case 'skill_cook_slice_b':
      // Razor-smooth forward slicing glide sweeping cleanly across the fillet!
      return { mainHx: shFX + 9, mainHy: shY + 2, offHx: shFX + 1, offHy: shY + 4 };
    case 'skill_cook_bellows_a':
      // Wide-open wooden & leather hearth bellows held ready to pump air into brick firebox!
      return { mainHx: shFX + 6, mainHy: shY - 2, offHx: shFX + 4, offHy: shY + 5 };
    case 'skill_cook_bellows_b':
      // Snapping hearth bellows shut — blasting glowing air into the smoking hearth!
      return { mainHx: shFX + 7, mainHy: shY + 1, offHx: shFX + 5, offHy: shY + 2 };
    case 'skill_cook_oven_stoke':
      // Two-handed wooden baker's oven peel thrusting forward into roaring brick hearth oven
      return { mainHx: shFX + 8, mainHy: shY + 1, offHx: shFX + 2, offHy: shY + 2 };
    case 'skill_cook_baste_a':
      // Dipping brass basting spoon into melted butter/glaze inside cradled copper skillet
      return { mainHx: shFX + 6, mainHy: shY + 3, offHx: shFX + 2, offHy: shY + 4 };
    case 'skill_cook_baste_b':
      // Lifting basting spoon high to drizzle shimmering herb-butter / golden glaze over pan!
      return { mainHx: shFX + 7, mainHy: shY - 4, offHx: shFX + 2, offHy: shY + 4 };
    case 'skill_cook_spice_a':
      // Dramatic high-hand chef's spice flourish lifted above dish while offhand holds mortar bowl!
      return { mainHx: shFX + 6, mainHy: shY - 7, offHx: shFX + 1, offHy: shY + 3 };
    case 'skill_cook_spice_b':
      // Flicking wrist downward to rain aromatic saffron, herbs & citrus zest across the dish!
      return { mainHx: shFX + 8, mainHy: shY - 3, offHx: shFX + 2, offHy: shY + 3 };
    case 'skill_cook_stew_a':
      // Sweeping long wooden stirring ladle deep across simmering copper stew cauldron!
      return { mainHx: shFX + 8, mainHy: shY + 2, offHx: shFX + 2, offHy: shY + 3 };
    case 'skill_cook_stew_b':
      // Swirling cauldron ladle back and lifting a steaming taste spoon high!
      return { mainHx: shFX + 5, mainHy: shY - 3, offHx: shFX + 1, offHy: shY + 3 };
    case 'skill_cook_a':
      // Searing iron skillet held steady over roaring hearth heat
      return { mainHx: shFX + 7, mainHy: shY + 3, offHx: cx + 2, offHy: shY + 5 };
    case 'skill_cook_b':
      // Dramatic high flambé skillet toss flicking wrist upward!
      return { mainHx: shFX + 8, mainHy: shY - 2, offHx: cx + 2, offHy: shY + 4 };
    case 'skill_cook_serve':
      // Proudly hoisting a steaming golden plated feast on a wooden platter!
      return { mainHx: shFX + 6, mainHy: shY - 3, offHx: shFX + 1, offHy: shY - 2 };
    case 'skill_smith_load_a':
      // Scooping raw ore chunks & black anthracite coal on a heavy iron foundry shovel
      return { mainHx: shFX + 5, mainHy: shY + 2, offHx: shFX + 1, offHy: shY + 4 };
    case 'skill_smith_load_b':
      // Thrusting and tipping the ore & coal shovel straight into the roaring blast furnace!
      return { mainHx: shFX + 9, mainHy: shY + 1, offHx: shFX + 4, offHy: shY + 3 };
    case 'skill_smith_bellows_a':
      // Pulling heavy iron-banded forge bellows wide open to gulp air
      return { mainHx: shFX + 6, mainHy: shY - 3, offHx: shFX + 4, offHy: shY + 5 };
    case 'skill_smith_bellows_b':
      // Compressing heavy forge bellows tight — blasting superheated air into furnace coals!
      return { mainHx: shFX + 7, mainHy: shY + 1, offHx: shFX + 5, offHy: shY + 2 };
    case 'skill_smith_pour_a':
      // Gripping glowing crucible steadily right above the cast-iron ingot mold channels
      return { mainHx: shFX + 4, mainHy: shY - 3, offHx: shFX, offHy: shY };
    case 'skill_smith_pour_b':
      // Tilting crucible cleanly forward directly above the cast-iron mold cavity (by=18.5 -> 5px above mold!)
      return { mainHx: shFX + 5, mainHy: shY - 4, offHx: shFX + 1, offHy: shY - 1 };
    case 'skill_smith_raise':
      // Raising blacksmith hammer poised cleanly above the anvil while offhand tongs hold workpiece flat on anvil face (by=19)
      return { mainHx: shFX + 2, mainHy: shY - 8, offHx: shFX + 2, offHy: shY - 3 };
    case 'skill_smith_strike':
      // Driving blacksmith hammer crisp onto glowing workpiece right on TOP of the anvil steel face (by=18.5..19.5!)
      return { mainHx: shFX + 4, mainHy: shY - 3, offHx: shFX + 2, offHy: shY - 4 };
    case 'skill_smith_rivet_a':
      // Lifting chasing hammer above curved armor plate steadied on iron mandrel stake!
      return { mainHx: shFX + 4, mainHy: shY - 7, offHx: shFX + 2, offHy: shY - 2 };
    case 'skill_smith_rivet_b':
      // Crisp armor-planishing & rivet-punch strike straight onto breastplate on armor stake!
      return { mainHx: shFX + 5, mainHy: shY - 3, offHx: shFX + 2, offHy: shY - 2 };
    case 'skill_smith_quench_a':
      // Hoisting glowing steel with long blacksmith tongs cleanly above the quench barrel rim
      return { mainHx: shFX + 5, mainHy: shY - 5, offHx: shFX + 1, offHy: shY - 1 };
    case 'skill_smith_quench_b':
      // Plunging hot steel cleanly INTO the quench barrel water rim — huge steam hiss!
      return { mainHx: shFX + 6, mainHy: shY - 2, offHx: shFX + 2, offHy: shY };
    case 'skill_smith_grind_a':
      // Pressing forged steel edge steadily against the spinning sandstone grindwheel rim
      return { mainHx: shFX + 6, mainHy: shY - 2, offHx: shFX + 2, offHy: shY - 1 };
    case 'skill_smith_grind_b':
      // Drawing blade smoothly across the grindwheel stone as sparks stream off!
      return { mainHx: shFX + 7, mainHy: shY - 3, offHx: shFX + 3, offHy: shY - 2 };
    case 'skill_smith_reveal':
      // Proudly hoisting the freshly forged gleaming bar, sword, or plate armor!
      return { mainHx: shFX + 6, mainHy: shY - 4, offHx: shFX + 1, offHy: shY - 3 };
    case 'skill_forage_kneel':
      // Kneeling low beside herb bush positioning steel shears over stems
      return { mainHx: shFX + 7, mainHy: shY + 6, offHx: shFX + 2, offHy: shY + 5 };
    case 'skill_forage_snip':
      // Snapping steel shears shut while offhand lifts a freshly snipped herb sprig!
      return { mainHx: shFX + 8, mainHy: shY + 4, offHx: shFX + 4, offHy: shY + 1 };
    case 'skill_brew_grind_a':
      // Lifting carved stone pestle cleanly above the apothecary mortar bowl
      return { mainHx: shFX + 5, mainHy: shY - 5, offHx: shFX + 2, offHy: shY + 1 };
    case 'skill_brew_grind_b':
      // Crushing fragrant herbs squarely inside the granite mortar bowl (height ~14.8px above ground!)
      return { mainHx: shFX + 6, mainHy: shY - 2, offHx: shFX + 2, offHy: shY + 1 };
    case 'skill_brew_infuse':
      // Holding crushed botanical herbs cleanly ABOVE the cauldron rim (25px) so herbs rain down inside!
      return { mainHx: shFX + 7, mainHy: shY - 7, offHx: shFX + 2, offHy: shY - 2 };
    case 'skill_brew_stir_a':
      // Two-handed over-the-rim oak ladle grip leaning cleanly above the bubbling cauldron opening
      return { mainHx: shFX + 7, mainHy: shY - 7, offHx: shFX + 3, offHy: shY - 4 };
    case 'skill_brew_stir_b':
      // Returning the upper oak ladle handle across the near side of the open cauldron mouth
      return { mainHx: shFX + 5, mainHy: shY - 6, offHx: shFX + 2, offHy: shY - 3 };
    case 'skill_brew_bottle':
      // Pouring glowing finished elixir cleanly from ABOVE the crystal flasks on the East Vial Rack!
      return { mainHx: shFX + 6, mainHy: shY - 4, offHx: shFX + 2, offHy: shY - 1 };
    case 'skill_brew_reveal':
      // Proudly hoisting the sparkling freshly bottled potion/elixir aloft!
      return { mainHx: shFX + 6, mainHy: shY - 5, offHx: shFX + 1, offHy: shY - 3 };
    case 'skill_rune_place':
      // Setting raw luminous Rune Essence crystal onto the carved temple altar dais!
      return { mainHx: shFX + 7, mainHy: shY, offHx: shFX + 2, offHy: shY + 1 };
    case 'skill_rune_inscribe_a':
      // Tracing glowing elemental sigil high across the altar runestone pillar!
      return { mainHx: shFX + 7, mainHy: shY - 6, offHx: shFX + 2, offHy: shY - 1 };
    case 'skill_rune_inscribe_b':
      // Sweeping glowing runic stroke down-forward across the standing runestone!
      return { mainHx: shFX + 8, mainHy: shY - 1, offHx: shFX + 3, offHy: shY - 2 };
    case 'skill_rune_reveal':
      // Proudly lifting the newly attuned gleaming rune tablet overhead!
      return { mainHx: shFX + 6, mainHy: shY - 5, offHx: shFX + 1, offHy: shY - 4 };
    case 'skill_rune_pulse':
      // Hands surging wide forward as bright arcane essence locks into altar crystal
      return { mainHx: shFX + 8, mainHy: shY - 6, offHx: shFX + 5, offHy: shY - 3 };
    case 'skill_rune_channel':
    default:
      // Raised arcane channeling palms drawing glowing runic energy
      return { mainHx: shFX + 7, mainHy: shY - 4, offHx: shFX + 3, offHy: shY - 1 };
  }
}

export interface FishingHandAnchor {
  /** Main rod-holding hand in 48x48 hero body coordinates (facing right; mirrored cleanly when facing left). */
  rodHx: number;
  rodHy: number;
  /** Offhand coordinate (baiting hook, cranking reel, catching fish, or stowing in satchel). */
  offHx: number;
  offHy: number;
  /** Leather satchel/bag position at the hero's hip in 48x48 body coordinates. */
  bagX: number;
  bagY: number;
}

/** Exact 48x48 pixel anchors shared directly by characterSprites arms & renderer so tools, bait, fish, and hip bag lock 1:1 with hands! */
export function getFishingHandAnchor(pose: CharacterPose): FishingHandAnchor {
  const pm = getBasePoseMetrics(pose);
  const cx = 23 + pm.shiftX;
  const cy = 21 + pm.dip;
  const shFX = cx + 5 + (pm.twist > 0 ? 1 : 0);
  const shBX = cx - 6;
  const shY = cy + 1;
  const bagX = cx - 6;
  const bagY = cy + 9;
  switch (pose) {
    case 'fish_draw_rod':
      // Front hand reaches down to open hip satchel to pull tool cleanly out of bag!
      return { rodHx: bagX + 3, rodHy: bagY - 1, offHx: bagX - 1, offHy: bagY, bagX, bagY };
    case 'fish_bait':
      // Front hand holds tool steady at chest; offhand reaches cleanly in front to hook bait/fly/gather net
      return { rodHx: shFX + 6, rodHy: shY + 2, offHx: shFX + 2, offHy: shY + 3, bagX, bagY };
    case 'fish_cast_back':
      // Front hand coils cleanly behind rear shoulder (clear of face/head!) while offhand balances at chest
      return { rodHx: shBX - 2, rodHy: shY - 5, offHx: cx + 4, offHy: shY + 2, bagX, bagY };
    case 'fish_cast_fwd':
      // Compact forward whip / downward spear plunge; offhand tucked cleanly near front waist (never poking through cape!)
      return { rodHx: shFX + 7, rodHy: shY - 1, offHx: cx + 1, offHy: shY + 3, bagX, bagY };
    case 'fish_wait':
      // Relaxed two-handed grip: rodHand forward, offHand resting right behind grip / reel
      return { rodHx: shFX + 6, rodHy: shY + 2, offHx: shFX + 2, offHy: shY + 4, bagX, bagY };
    case 'fish_reel_a':
      // Active reel crank UP stroke right next to rod grip!
      return { rodHx: shFX + 5, rodHy: shY, offHx: shFX + 3, offHy: shY + 1, bagX, bagY };
    case 'fish_reel_b':
      // Active reel crank DOWN stroke right next to rod grip!
      return { rodHx: shFX + 5, rodHy: shY + 1, offHx: shFX + 2, offHy: shY + 5, bagX, bagY };
    case 'fish_reel_brace':
      // Two-hand lean-back brace against a surging fish
      return { rodHx: shFX + 4, rodHy: shY - 1, offHx: shFX + 1, offHy: shY + 2, bagX, bagY };
    case 'fish_catch_hold':
      // Tool lowers cleanly down at side/hip (zero face clipping!) while offhand proudly presents the caught fish forward!
      return { rodHx: shFX + 1, rodHy: shY + 6, offHx: shFX + 7, offHy: shY - 1, bagX, bagY };
    case 'fish_bag_stow':
      // Tool held calmly aside while offhand tucks caught fish straight into the open hip satchel!
      return { rodHx: shFX + 3, rodHy: shY + 5, offHx: bagX + 1, offHy: bagY - 1, bagX, bagY };
    default:
      return { rodHx: shFX + 6, rodHy: shY + 2, offHx: shFX + 2, offHy: shY + 4, bagX, bagY };
  }
}

const AIM_ANGLE_STEPS = [-90, -68, -45, -22, 0, 22, 45, 68, 90] as const;

/**
 * Quantizes any 360-degree aim vector's right-hemisphere pitch into 9 crisp pixel-art
 * angles (-90..+90 deg; mirrored left for 16 total crisp directions around 360°).
 */
export function quantizeAimDeg(dx: number, dy: number): number {
  const absX = Math.abs(dx);
  if (absX < 0.001 && Math.abs(dy) < 0.001) return 0;
  const raw = (Math.atan2(dy, Math.max(0.0001, absX)) * 180) / Math.PI;
  let best = 0;
  let bestDist = Infinity;
  for (const step of AIM_ANGLE_STEPS) {
    const d = Math.abs(raw - step);
    if (d < bestDist) {
      bestDist = d;
      best = step;
    }
  }
  return best;
}

function computeBowOrbit(cx: number, cy: number, aimDeg: number): { bowX: number; bowY: number; ux: number; uy: number } {
  const rad = (aimDeg * Math.PI) / 180;
  const ux = Math.cos(rad);
  const uy = Math.sin(rad);
  const rx = 12;
  const ry = uy < 0 ? 14 : 10;
  return {
    bowX: Math.round(cx + ux * rx),
    bowY: Math.round(cy + 3 + uy * ry),
    ux,
    uy
  };
}

export const CHARACTER_SPRITE_BODY_SIZE = 48;
export const CHARACTER_SPRITE_PAD = 24;
export const CHARACTER_SPRITE_SIZE = CHARACTER_SPRITE_BODY_SIZE + CHARACTER_SPRITE_PAD * 2;
const SPRITE_MIN_COORD = -CHARACTER_SPRITE_PAD + 2;
const SPRITE_MAX_COORD = CHARACTER_SPRITE_BODY_SIZE + CHARACTER_SPRITE_PAD - 3;

/** Crisp 8-frame articulated hero walk cycle (Contact -> Down -> Pass -> High x Left/Right) with zero horizontal waddle. */
export const PLAYER_WALK_POSES: readonly CharacterPose[] = [
  'strideL',
  'downL',
  'passL',
  'highL',
  'strideR',
  'downR',
  'passR',
  'highR'
];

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
  view?: SpriteView5;
  isBackView: boolean;
  isBackDiag?: boolean;
  isFrontView?: boolean;
  isFrontDiag?: boolean;
  isTwoHand: boolean;
  armBehind: boolean;
  shieldPos: 'side' | 'front' | 'back';
  weaponAngleDeg: number;
  weaponGlint: boolean;
}

function isNonDirectionalSpecialPose(pose: CharacterPose): boolean {
  return (
    isFishingPose(pose) ||
    isSkillingPose(pose) ||
    pose === 'spin_back' ||
    pose === 'circle_salute' ||
    pose === 'circle_plunge' ||
    pose === 'mage_channel' ||
    pose === 'block' ||
    pose === 'mend_kneel' ||
    pose === 'taunt_bang' ||
    pose === 'war_cry_roar' ||
    pose === 'smite_call' ||
    pose === 'sanctuary_cross' ||
    pose === 'sanctuary_wings' ||
    pose === 'purify_lift' ||
    pose === 'frenzy_crouch' ||
    pose === 'frenzy_roar' ||
    pose === 'whirl_spin_a' ||
    pose === 'whirl_spin_b'
  );
}

function getBasePoseMetrics(pose: CharacterPose): PoseMetrics {
  switch (pose) {
    case 'windup_fore':
      return {
        dip: 1,
        shiftX: -2,
        twist: -2,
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
        weaponAngleDeg: -138,
        weaponGlint: true
      };
    case 'slash_mid_fore':
      return {
        dip: 1,
        shiftX: 3,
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
        weaponAngleDeg: -8,
        weaponGlint: true
      };
    case 'slash_fore':
      return {
        dip: 2,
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
        weaponAngleDeg: 44,
        weaponGlint: false
      };
    case 'windup_back':
      return {
        dip: 2,
        shiftX: -1,
        twist: -2,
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
        weaponAngleDeg: 76,
        weaponGlint: true
      };
    case 'slash_mid_back':
      return {
        dip: 0,
        shiftX: 3,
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
        weaponAngleDeg: -4,
        weaponGlint: true
      };
    case 'slash_back':
      return {
        dip: -1,
        shiftX: 2,
        twist: 1,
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
        weaponAngleDeg: -58,
        weaponGlint: true
      };
    case 'poke_coil':
      return {
        dip: 2,
        shiftX: -4,
        twist: -2,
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
        shiftX: 5,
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
    case 'punch_windup':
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
        shieldPos: 'back',
        weaponAngleDeg: 0,
        weaponGlint: false
      };
    case 'punch_jab':
      return {
        dip: 1,
        shiftX: 3,
        twist: -1,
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
        shieldPos: 'back',
        weaponAngleDeg: 0,
        weaponGlint: false
      };
    case 'punch_cross':
      return {
        dip: 2,
        shiftX: 5,
        twist: 2,
        capeFlare: 4,
        isAttackPose: true,
        isWideLunge: false,
        isDeepPoke: true,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 0,
        weaponGlint: false
      };
    case 'punch_uppercut':
      return {
        dip: -2,
        shiftX: 4,
        twist: 2,
        capeFlare: 5,
        isAttackPose: true,
        isWideLunge: true,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: true,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: -65,
        weaponGlint: false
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
        weaponAngleDeg: -112,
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
        weaponAngleDeg: 42,
        weaponGlint: true
      };
    case 'spin_back':
      return {
        dip: 1,
        shiftX: 0,
        twist: 0,
        capeFlare: 5,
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
        capeFlare: 3,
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
        twist: -1,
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
    case 'mage_gather':
      return {
        dip: 0,
        shiftX: -2,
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
        weaponAngleDeg: -116,
        weaponGlint: true
      };
    case 'mage_cast_l':
      return {
        dip: 0,
        shiftX: 2,
        twist: 1,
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
        weaponAngleDeg: -108,
        weaponGlint: true
      };
    case 'mage_cast_r':
      return {
        dip: -1,
        shiftX: 2,
        twist: 2,
        capeFlare: 4,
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
        weaponAngleDeg: -26,
        weaponGlint: true
      };
    case 'mage_burst_cast':
      return {
        dip: -1,
        shiftX: 3,
        twist: 2,
        capeFlare: 5,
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
        weaponAngleDeg: -16,
        weaponGlint: true
      };
    case 'mage_channel':
      return {
        dip: -3,
        shiftX: 0,
        twist: 0,
        capeFlare: 5,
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
        weaponAngleDeg: -86,
        weaponGlint: true
      };
    case 'aegis_draw':
      return {
        dip: 1,
        shiftX: -2,
        twist: -2,
        capeFlare: 2,
        isAttackPose: true,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: true,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: true,
        shieldPos: 'front',
        weaponAngleDeg: -132,
        weaponGlint: true
      };
    case 'aegis_release':
      return {
        dip: 1,
        shiftX: 3,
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
        shieldPos: 'front',
        weaponAngleDeg: 32,
        weaponGlint: true
      };
    case 'mend_kneel':
      return {
        dip: 4,
        shiftX: 0,
        twist: 0,
        capeFlare: 1,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: true,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: -90,
        weaponGlint: true
      };
    case 'taunt_bang':
      return {
        dip: 1,
        shiftX: 2,
        twist: 1,
        capeFlare: 3,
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
        weaponAngleDeg: -145,
        weaponGlint: true
      };
    case 'war_cry_roar':
      return {
        dip: -1,
        shiftX: 1,
        twist: 1,
        capeFlare: 6,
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
        weaponAngleDeg: -80,
        weaponGlint: true
      };
    case 'smite_call':
      return {
        dip: -5,
        shiftX: 0,
        twist: 0,
        capeFlare: 6,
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
        weaponAngleDeg: -90,
        weaponGlint: true
      };
    case 'smite_strike':
      return {
        dip: 2,
        shiftX: 4,
        twist: 2,
        capeFlare: 6,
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
        weaponAngleDeg: 40,
        weaponGlint: true
      };
    case 'sanctuary_cross':
      return {
        dip: 1,
        shiftX: 0,
        twist: 0,
        capeFlare: 2,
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
        weaponAngleDeg: -42,
        weaponGlint: true
      };
    case 'sanctuary_wings':
      return {
        dip: -2,
        shiftX: 0,
        twist: 0,
        capeFlare: 6,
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
        weaponAngleDeg: -36,
        weaponGlint: true
      };
    case 'purify_lift':
      return {
        dip: -1,
        shiftX: 0,
        twist: 0,
        capeFlare: 5,
        isAttackPose: true,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'front',
        weaponAngleDeg: 56,
        weaponGlint: true
      };
    case 'frenzy_crouch':
      return {
        dip: 4,
        shiftX: -1,
        twist: -1,
        capeFlare: 2,
        isAttackPose: true,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: true,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: -166,
        weaponGlint: false
      };
    case 'frenzy_roar':
      return {
        dip: -1,
        shiftX: 1,
        twist: 0,
        capeFlare: 6,
        isAttackPose: true,
        isWideLunge: true,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: -46,
        weaponGlint: true
      };
    case 'whirl_spin_a':
      return {
        dip: 3,
        shiftX: 2,
        twist: 2,
        capeFlare: 6,
        isAttackPose: true,
        isWideLunge: true,
        isDeepPoke: false,
        isCrouch: true,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 4,
        weaponGlint: true
      };
    case 'whirl_spin_b':
      return {
        dip: 3,
        shiftX: -2,
        twist: -2,
        capeFlare: 6,
        isAttackPose: true,
        isWideLunge: true,
        isDeepPoke: false,
        isCrouch: true,
        isKneel: false,
        isLeap: false,
        isBackView: true,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 176,
        weaponGlint: true
      };
    case 'rend_heave':
      return {
        dip: 3,
        shiftX: -3,
        twist: -2,
        capeFlare: 3,
        isAttackPose: true,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: true,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: true,
        shieldPos: 'back',
        weaponAngleDeg: -146,
        weaponGlint: true
      };
    case 'rend_rip':
      return {
        dip: 3,
        shiftX: 4,
        twist: 2,
        capeFlare: 6,
        isAttackPose: true,
        isWideLunge: false,
        isDeepPoke: true,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 38,
        weaponGlint: true
      };
    case 'sheath_reach':
      return {
        dip: 0,
        shiftX: 0,
        twist: -1,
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
        shieldPos: 'back',
        weaponAngleDeg: -135,
        weaponGlint: true
      };
    case 'fish_draw_rod':
      return {
        dip: 0,
        shiftX: 0,
        twist: -1,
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
        shieldPos: 'back',
        weaponAngleDeg: -135,
        weaponGlint: false
      };
    case 'fish_bait':
      return {
        dip: 1,
        shiftX: 1,
        twist: 1,
        capeFlare: 0,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: -40,
        weaponGlint: false
      };
    case 'fish_cast_back':
      return {
        dip: 0,
        shiftX: -1,
        twist: -2,
        capeFlare: 2,
        isAttackPose: true,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: true,
        shieldPos: 'back',
        weaponAngleDeg: -145,
        weaponGlint: false
      };
    case 'fish_cast_fwd':
      return {
        dip: 1,
        shiftX: 2,
        twist: 2,
        capeFlare: 2,
        isAttackPose: true,
        isWideLunge: true,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: -22,
        weaponGlint: false
      };
    case 'fish_wait':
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
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: -35,
        weaponGlint: false
      };
    case 'fish_reel_a':
      return {
        dip: 1,
        shiftX: -1,
        twist: -1,
        capeFlare: 1,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: -50,
        weaponGlint: false
      };
    case 'fish_reel_b':
      return {
        dip: 1,
        shiftX: -1,
        twist: 0,
        capeFlare: 1,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: -42,
        weaponGlint: false
      };
    case 'fish_reel_brace':
      return {
        dip: 2,
        shiftX: -2,
        twist: -2,
        capeFlare: 2,
        isAttackPose: true,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: true,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: -65,
        weaponGlint: false
      };
    case 'fish_catch_hold':
      return {
        dip: -1,
        shiftX: 1,
        twist: 1,
        capeFlare: 1,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: -110,
        weaponGlint: false
      };
    case 'fish_bag_stow':
      return {
        dip: 1,
        shiftX: 0,
        twist: -1,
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
        shieldPos: 'back',
        weaponAngleDeg: -20,
        weaponGlint: false
      };
    case 'skill_chop_ready':
      return {
        dip: 0,
        shiftX: 0,
        twist: 0,
        capeFlare: 0,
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
        weaponAngleDeg: -60,
        weaponGlint: false
      };
    case 'skill_chop_windup':
      return {
        dip: 1,
        shiftX: -2,
        twist: -2,
        capeFlare: 2,
        isAttackPose: true,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: true,
        shieldPos: 'back',
        weaponAngleDeg: -138,
        weaponGlint: false
      };
    case 'skill_chop_swing':
      return {
        dip: 1,
        shiftX: 1,
        twist: 1,
        capeFlare: 3,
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
        weaponAngleDeg: -74,
        weaponGlint: true
      };
    case 'skill_chop_hit':
      return {
        dip: 2,
        shiftX: 3,
        twist: 2,
        capeFlare: 3,
        isAttackPose: true,
        isWideLunge: true,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: -36,
        weaponGlint: true
      };
    case 'skill_mine_ready':
      return {
        dip: 0,
        shiftX: 0,
        twist: 0,
        capeFlare: 0,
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
        weaponAngleDeg: -58,
        weaponGlint: false
      };
    case 'skill_mine_raise':
      return {
        dip: 1,
        shiftX: -2,
        twist: -2,
        capeFlare: 2,
        isAttackPose: true,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: true,
        shieldPos: 'back',
        weaponAngleDeg: -128,
        weaponGlint: false
      };
    case 'skill_mine_swing':
      return {
        dip: 1,
        shiftX: 1,
        twist: 1,
        capeFlare: 3,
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
        weaponAngleDeg: -68,
        weaponGlint: true
      };
    case 'skill_mine_strike':
      return {
        dip: 3,
        shiftX: 2,
        twist: 2,
        capeFlare: 3,
        isAttackPose: true,
        isWideLunge: true,
        isDeepPoke: false,
        isCrouch: true,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: -6,
        weaponGlint: true
      };
    case 'skill_cook_prep_set':
      return {
        dip: 2,
        shiftX: 2,
        twist: 1,
        capeFlare: 0,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: true,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 0,
        weaponGlint: false
      };
    case 'skill_cook_logs_a':
      return {
        dip: 1,
        shiftX: 1,
        twist: 0,
        capeFlare: 1,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 0,
        weaponGlint: false
      };
    case 'skill_cook_logs_b':
      return {
        dip: 3,
        shiftX: 3,
        twist: 2,
        capeFlare: 2,
        isAttackPose: false,
        isWideLunge: true,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 18,
        weaponGlint: true
      };
    case 'skill_cook_chop_up':
      return {
        dip: 1,
        shiftX: 1,
        twist: 0,
        capeFlare: 1,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: -65,
        weaponGlint: false
      };
    case 'skill_cook_chop_down':
      return {
        dip: 3,
        shiftX: 2,
        twist: 2,
        capeFlare: 1,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: true,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 22,
        weaponGlint: true
      };
    case 'skill_cook_slice_a':
      return {
        dip: 1,
        shiftX: 0,
        twist: -1,
        capeFlare: 1,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: -38,
        weaponGlint: false
      };
    case 'skill_cook_slice_b':
      return {
        dip: 2,
        shiftX: 3,
        twist: 3,
        capeFlare: 2,
        isAttackPose: false,
        isWideLunge: true,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 10,
        weaponGlint: true
      };
    case 'skill_cook_bellows_a':
      return {
        dip: 1,
        shiftX: 1,
        twist: 0,
        capeFlare: 1,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 0,
        weaponGlint: false
      };
    case 'skill_cook_bellows_b':
      return {
        dip: 3,
        shiftX: 3,
        twist: 2,
        capeFlare: 3,
        isAttackPose: false,
        isWideLunge: true,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 0,
        weaponGlint: true
      };
    case 'skill_cook_oven_stoke':
      return {
        dip: 2,
        shiftX: 3,
        twist: 2,
        capeFlare: 3,
        isAttackPose: false,
        isWideLunge: true,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 0,
        weaponGlint: true
      };
    case 'skill_cook_baste_a':
      return {
        dip: 2,
        shiftX: 1,
        twist: 1,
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
        shieldPos: 'back',
        weaponAngleDeg: 12,
        weaponGlint: false
      };
    case 'skill_cook_baste_b':
      return {
        dip: 0,
        shiftX: 2,
        twist: 1,
        capeFlare: 1,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: -32,
        weaponGlint: true
      };
    case 'skill_cook_spice_a':
      return {
        dip: -1,
        shiftX: 1,
        twist: 1,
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
        shieldPos: 'back',
        weaponAngleDeg: -50,
        weaponGlint: false
      };
    case 'skill_cook_spice_b':
      return {
        dip: 1,
        shiftX: 2,
        twist: 2,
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
        shieldPos: 'back',
        weaponAngleDeg: -10,
        weaponGlint: true
      };
    case 'skill_cook_stew_a':
      return {
        dip: 2,
        shiftX: 2,
        twist: 2,
        capeFlare: 1,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: true,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 0,
        weaponGlint: false
      };
    case 'skill_cook_stew_b':
      return {
        dip: 0,
        shiftX: 0,
        twist: -1,
        capeFlare: 1,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: -28,
        weaponGlint: true
      };
    case 'skill_cook_a':
      return {
        dip: 3,
        shiftX: 1,
        twist: 1,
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
        shieldPos: 'back',
        weaponAngleDeg: 0,
        weaponGlint: false
      };
    case 'skill_cook_b':
      return {
        dip: 1,
        shiftX: 2,
        twist: 2,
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
        shieldPos: 'back',
        weaponAngleDeg: -22,
        weaponGlint: true
      };
    case 'skill_cook_serve':
      return {
        dip: -1,
        shiftX: 1,
        twist: 0,
        capeFlare: 2,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 0,
        weaponGlint: true
      };
    case 'skill_smith_load_a':
      return {
        dip: 1,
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
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 0,
        weaponGlint: false
      };
    case 'skill_smith_load_b':
      return {
        dip: 2,
        shiftX: 2,
        twist: 2,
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
        weaponAngleDeg: 18,
        weaponGlint: false
      };
    case 'skill_smith_bellows_a':
      return {
        dip: 0,
        shiftX: 0,
        twist: 0,
        capeFlare: 1,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: -10,
        weaponGlint: false
      };
    case 'skill_smith_bellows_b':
      return {
        dip: 2,
        shiftX: 2,
        twist: 1,
        capeFlare: 2,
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
        weaponAngleDeg: 12,
        weaponGlint: false
      };
    case 'skill_smith_pour_a':
      return {
        dip: 0,
        shiftX: 1,
        twist: 0,
        capeFlare: 0,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 0,
        weaponGlint: false
      };
    case 'skill_smith_pour_b':
      return {
        dip: 1,
        shiftX: 2,
        twist: 1,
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
        weaponAngleDeg: 20,
        weaponGlint: true
      };
    case 'skill_smith_raise':
      return {
        dip: 0,
        shiftX: 1,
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
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: -68,
        weaponGlint: false
      };
    case 'skill_smith_strike':
      return {
        dip: 1,
        shiftX: 2,
        twist: 2,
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
        shieldPos: 'back',
        weaponAngleDeg: -8,
        weaponGlint: true
      };
    case 'skill_smith_rivet_a':
      return {
        dip: 0,
        shiftX: 1,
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
        shieldPos: 'back',
        weaponAngleDeg: -45,
        weaponGlint: false
      };
    case 'skill_smith_rivet_b':
      return {
        dip: 1,
        shiftX: 2,
        twist: 1,
        capeFlare: 1,
        isAttackPose: true,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: -6,
        weaponGlint: true
      };
    case 'skill_smith_quench_a':
      return {
        dip: 0,
        shiftX: 1,
        twist: 0,
        capeFlare: 1,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: -20,
        weaponGlint: false
      };
    case 'skill_smith_quench_b':
      return {
        dip: 1,
        shiftX: 2,
        twist: 1,
        capeFlare: 2,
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
        weaponAngleDeg: 32,
        weaponGlint: true
      };
    case 'skill_smith_grind_a':
      return {
        dip: 1,
        shiftX: 1,
        twist: 1,
        capeFlare: 0,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 0,
        weaponGlint: true
      };
    case 'skill_smith_grind_b':
      return {
        dip: 1,
        shiftX: 2,
        twist: 2,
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
        weaponAngleDeg: 4,
        weaponGlint: true
      };
    case 'skill_smith_reveal':
      return {
        dip: -1,
        shiftX: 1,
        twist: 0,
        capeFlare: 2,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 0,
        weaponGlint: true
      };
    case 'skill_forage_kneel':
      return {
        dip: 4,
        shiftX: 2,
        twist: 1,
        capeFlare: 1,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: true,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 20,
        weaponGlint: false
      };
    case 'skill_forage_snip':
      return {
        dip: 3,
        shiftX: 3,
        twist: 2,
        capeFlare: 2,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: true,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 8,
        weaponGlint: true
      };
    case 'skill_brew_grind_a':
      return {
        dip: 1,
        shiftX: 1,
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
        shieldPos: 'back',
        weaponAngleDeg: -32,
        weaponGlint: false
      };
    case 'skill_brew_grind_b':
      return {
        dip: 2,
        shiftX: 2,
        twist: 1,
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
        shieldPos: 'back',
        weaponAngleDeg: 24,
        weaponGlint: true
      };
    case 'skill_brew_infuse':
      return {
        dip: 0,
        shiftX: 2,
        twist: 1,
        capeFlare: 1,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: false,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: -15,
        weaponGlint: true
      };
    case 'skill_brew_stir_a':
      return {
        dip: 0,
        shiftX: 2,
        twist: 1,
        capeFlare: 0,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 18,
        weaponGlint: false
      };
    case 'skill_brew_stir_b':
      return {
        dip: 0,
        shiftX: 1,
        twist: -1,
        capeFlare: 0,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 36,
        weaponGlint: false
      };
    case 'skill_brew_bottle':
      return {
        dip: 1,
        shiftX: 2,
        twist: 1,
        capeFlare: 0,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 12,
        weaponGlint: true
      };
    case 'skill_brew_reveal':
      return {
        dip: -1,
        shiftX: 1,
        twist: 0,
        capeFlare: 2,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 0,
        weaponGlint: true
      };
    case 'skill_rune_place':
      return {
        dip: 1,
        shiftX: 2,
        twist: 1,
        capeFlare: 1,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 10,
        weaponGlint: true
      };
    case 'skill_rune_inscribe_a':
      return {
        dip: 0,
        shiftX: 1,
        twist: 1,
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
        shieldPos: 'back',
        weaponAngleDeg: -38,
        weaponGlint: true
      };
    case 'skill_rune_inscribe_b':
      return {
        dip: 1,
        shiftX: 2,
        twist: 2,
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
        shieldPos: 'back',
        weaponAngleDeg: 12,
        weaponGlint: true
      };
    case 'skill_rune_channel':
      return {
        dip: 0,
        shiftX: 1,
        twist: 0,
        capeFlare: 3,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: -45,
        weaponGlint: true
      };
    case 'skill_rune_pulse':
      return {
        dip: -1,
        shiftX: 2,
        twist: 1,
        capeFlare: 5,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: -55,
        weaponGlint: true
      };
    case 'skill_rune_reveal':
      return {
        dip: -1,
        shiftX: 1,
        twist: 0,
        capeFlare: 4,
        isAttackPose: false,
        isWideLunge: false,
        isDeepPoke: false,
        isCrouch: false,
        isKneel: false,
        isLeap: false,
        isBackView: false,
        isTwoHand: true,
        armBehind: false,
        shieldPos: 'back',
        weaponAngleDeg: 0,
        weaponGlint: true
      };
    case 'attack':
      return {
        dip: 1,
        shiftX: 2,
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
        weaponAngleDeg: -12,
        weaponGlint: true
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
        weaponAngleDeg: -72,
        weaponGlint: false
      };
    case 'strideL':
      return {
        dip: 0,
        shiftX: 0,
        twist: 0,
        capeFlare: 1,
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
        weaponAngleDeg: -68,
        weaponGlint: false
      };
    case 'downL':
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
        weaponAngleDeg: -72,
        weaponGlint: false
      };
    case 'highL':
      return {
        dip: 0,
        shiftX: 0,
        twist: 0,
        capeFlare: 1,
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
        weaponAngleDeg: -61,
        weaponGlint: false
      };
    case 'strideR':
      return {
        dip: 0,
        shiftX: 0,
        twist: 0,
        capeFlare: 1,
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
        weaponAngleDeg: -60,
        weaponGlint: false
      };
    case 'downR':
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
        weaponAngleDeg: -56,
        weaponGlint: false
      };
    case 'highR':
      return {
        dip: 0,
        shiftX: 0,
        twist: 0,
        capeFlare: 1,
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
        weaponAngleDeg: -67,
        weaponGlint: false
      };
    case 'pass':
    case 'passL':
    case 'passR':
      return {
        dip: 0,
        shiftX: 0,
        twist: 0,
        capeFlare: 1,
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

export function getPoseMetrics(pose: CharacterPose, aimDeg: number | null = null, isAimingWeapon = true): PoseMetrics {
  const base = getBasePoseMetrics(pose);
  if (aimDeg === null || isNonDirectionalSpecialPose(pose)) {
    return {
      ...base,
      view: base.isBackView ? 'up' : 'side',
      isFrontView: false,
      isFrontDiag: false,
      isBackDiag: false
    };
  }

  const view = aimDegToView5(aimDeg);
  const isBackNorth = view === 'up';
  const isBackDiag = view === 'up_diag';
  const isFrontSouth = view === 'down';
  const isFrontDiag = view === 'down_diag';

  let weaponAngleDeg = base.weaponAngleDeg;
  if (base.isAttackPose) {
    if (isBackNorth || isFrontSouth) {
      if (pose === 'windup_fore' || pose === 'slash_back' || pose === 'aegis_draw' || pose === 'rend_heave') {
        weaponAngleDeg = aimDeg - 58;
      } else if (
        pose === 'slash_fore' ||
        pose === 'windup_back' ||
        pose === 'aegis_release' ||
        pose === 'rend_rip' ||
        pose === 'bonk_slam' ||
        pose === 'smite_strike'
      ) {
        weaponAngleDeg = aimDeg + 48;
      } else if (pose === 'bonk_leap') {
        weaponAngleDeg = isFrontSouth ? -90 : aimDeg - 30;
      } else if (pose === 'mage_gather') {
        weaponAngleDeg = aimDeg + (aimDeg < 0 ? 16 : -16);
      } else {
        weaponAngleDeg = aimDeg;
      }
    } else if (aimDeg === 0) {
      weaponAngleDeg = base.weaponAngleDeg;
    } else if (
      pose === 'slash_mid_fore' ||
      pose === 'slash_mid_back' ||
      pose === 'poke_coil' ||
      pose === 'poke_thrust' ||
      pose === 'attack' ||
      pose === 'mage_cast_r' ||
      pose === 'mage_burst_cast'
    ) {
      weaponAngleDeg = aimDeg;
    } else {
      weaponAngleDeg = base.weaponAngleDeg + Math.round(aimDeg * 0.65);
    }
  } else if (isAimingWeapon) {
    weaponAngleDeg = aimDeg;
  } else if (isBackNorth || isFrontSouth) {
    // Heroic upright-outward carried melee angle when standing/walking North or South — matches East/West/Diagonal
    // silhouettes seamlessly so blades rise cleanly beside the shoulder instead of hanging down into the boots!
    weaponAngleDeg = base.weaponAngleDeg + (isBackNorth ? -4 : 6);
  } else if (isFrontDiag) {
    weaponAngleDeg = base.weaponAngleDeg + 14;
  } else if (isBackDiag) {
    weaponAngleDeg = base.weaponAngleDeg - 10;
  }

  return {
    ...base,
    view,
    shiftX: isBackNorth || isFrontSouth ? 0 : base.shiftX,
    twist: isBackNorth || isFrontSouth ? 0 : base.twist,
    isBackView: isBackNorth,
    isBackDiag,
    isFrontView: isFrontSouth,
    isFrontDiag,
    armBehind: isBackNorth || isFrontSouth ? false : base.armBehind,
    shieldPos: isBackNorth ? 'back' : base.shieldPos,
    weaponAngleDeg
  };
}

export function equipmentMapToAppearance(equipment: EquipmentMap): EquippedAppearance {
  return {
    weapon: equipment.weapon?.templateId,
    offhand: equipment.offhand?.templateId,
    armor: equipment.armor?.templateId,
    helm: equipment.helm?.templateId,
    eyewear: equipment.eyewear?.templateId,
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
  _outline: string = WORLD_INK.primary
): void {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iw = Math.round(w);
  const ih = Math.round(h);
  const seam = dark ? shadeHex(dark, 0.70) : shadeHex(fill, 0.56);
  px(ctx, ix, iy, seam, iw, ih);
  if (iw > 2 && ih > 2) {
    px(ctx, ix + 1, iy + 1, fill, iw - 2, ih - 2);
    // Directional top-left sunlight bevel matching Lutik's unified world lighting
    if (hi) {
      px(ctx, ix + 1, iy + 1, hi, Math.max(1, iw - 3), 1);
      if (iw >= 4 && ih >= 4) {
        px(ctx, ix + 1, iy + 1, hi, 1, Math.max(1, ih - 3));
      }
    }
    // Warm bottom-right bounce/form shade
    if (dark) {
      px(ctx, ix + 1, iy + ih - 2, dark, iw - 2, 1);
      if (iw >= 5 && ih >= 4) {
        px(ctx, ix + iw - 2, iy + 2, dark, 1, Math.max(1, ih - 3));
      }
    }
  } else if (iw === 2 && ih > 2) {
    px(ctx, ix, iy + 1, fill, 1, ih - 2);
    if (hi) px(ctx, ix, iy + 1, hi, 1, 1);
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

interface ArmorVisualSpec {
  // Torso architecture
  silhouette: 'plate' | 'hauberk' | 'leather' | 'robe' | 'apron' | 'vest';
  bodyM: string;
  bodyH: string;
  bodyD: string;
  yokeM: string;
  yokeH: string;
  emblemA?: string;
  emblemB?: string;
  emblemShape?: 'cross' | 'chevron' | 'diamond' | 'stole' | 'bandolier' | 'slash' | 'chalice' | 'star' | 'apron' | 'cravat';
  beltM: string;
  buckle: string;
  skirtM: string;
  skirtH: string;
  skirtD: string;
  // Arms & pauldrons
  armM: string;
  armH: string;
  armD: string;
  armBack: string;
  defaultCuff: string;
  handM: string;
  handH: string;
  handD: string;
  pauldronM?: string;
  pauldronH?: string;
  pauldronD?: string;
  pauldronW?: string;
  pauldronBack?: string;
  // Legs & knee guards
  legM: string;
  legH: string;
  legD: string;
  legBack: string;
  kneeTrim?: string;
  // Optional mage float hem palette
  robeHemTrim?: string;
  robeMoteA?: string;
  robeMoteB?: string;
}

const ARMOR_VISUAL_SPECS: Record<string, ArmorVisualSpec> = {
  frontier_artisan_coat: {
    silhouette: 'leather',
    bodyM: '#6d4c31',
    bodyH: '#9c714d',
    bodyD: '#3d2817',
    yokeM: '#b45309',
    yokeH: '#f59e0b',
    emblemA: '#451a03',
    emblemB: '#fde68a',
    emblemShape: 'bandolier',
    beltM: '#3b2210',
    buckle: '#fbbf24',
    skirtM: '#573a23',
    skirtH: '#855c3c',
    skirtD: '#2e1e10',
    armM: '#6d4c31',
    armH: '#9c714d',
    armD: '#3d2817',
    armBack: '#4f3520',
    defaultCuff: '#f59e0b',
    handM: '#ecc39e',
    handH: '#ffe3c7',
    handD: '#b5845d',
    pauldronM: '#b45309',
    pauldronH: '#f59e0b',
    pauldronD: '#78350f',
    pauldronBack: '#92400e',
    legM: '#473322',
    legH: '#6b4f36',
    legD: '#291c11',
    legBack: '#382718'
  },
  ironfang_vanguard_plate: {
    silhouette: 'plate',
    bodyM: '#475569',
    bodyH: '#94a3b8',
    bodyD: '#1e293b',
    yokeM: '#991b1b',
    yokeH: '#ef4444',
    emblemA: '#dc2626',
    emblemB: '#fde047',
    emblemShape: 'chevron',
    beltM: '#334155',
    buckle: '#fbbf24',
    skirtM: '#475569',
    skirtH: '#94a3b8',
    skirtD: '#1e293b',
    armM: '#64748b',
    armH: '#cbd5e1',
    armD: '#334155',
    armBack: '#475569',
    defaultCuff: '#dc2626',
    handM: '#64748b',
    handH: '#cbd5e1',
    handD: '#334155',
    pauldronM: '#991b1b',
    pauldronH: '#ef4444',
    pauldronD: '#450a0a',
    pauldronW: '#fbbf24',
    pauldronBack: '#7f1d1d',
    legM: '#334155',
    legH: '#64748b',
    legD: '#1e293b',
    legBack: '#273447',
    kneeTrim: '#ef4444'
  },
  hexweave_mantle: {
    silhouette: 'robe',
    bodyM: '#2d4a22',
    bodyH: '#65a30d',
    bodyD: '#1a2e14',
    yokeM: '#4d7c0f',
    yokeH: '#bef264',
    emblemA: '#a3e635',
    emblemB: '#fef08a',
    emblemShape: 'chevron',
    beltM: '#365314',
    buckle: '#bef264',
    skirtM: '#243d1b',
    skirtH: '#4d7c0f',
    skirtD: '#14240f',
    armM: '#2d4a22',
    armH: '#65a30d',
    armD: '#1a2e14',
    armBack: '#22381a',
    defaultCuff: '#bef264',
    handM: '#ecc39e',
    handH: '#ffe3c7',
    handD: '#b5845d',
    pauldronM: '#4d7c0f',
    pauldronH: '#a3e635',
    pauldronD: '#2d4a22',
    pauldronBack: '#365314',
    legM: '#1a2e14',
    legH: '#365314',
    legD: '#0f1c0b',
    legBack: '#152410'
  },
  timberland_stalker_jerkin: {
    silhouette: 'leather',
    bodyM: '#254a2e',
    bodyH: '#4ade80',
    bodyD: '#142b1a',
    yokeM: '#6e4726',
    yokeH: '#a67042',
    emblemA: '#166534',
    emblemB: '#fef08a',
    emblemShape: 'bandolier',
    beltM: '#422814',
    buckle: '#eab308',
    skirtM: '#1e3d25',
    skirtH: '#3b7548',
    skirtD: '#102414',
    armM: '#254a2e',
    armH: '#4ade80',
    armD: '#142b1a',
    armBack: '#1c3823',
    defaultCuff: '#eab308',
    handM: '#ecc39e',
    handH: '#ffe3c7',
    handD: '#b5845d',
    pauldronM: '#6e4726',
    pauldronH: '#a67042',
    pauldronD: '#402612',
    pauldronBack: '#54351c',
    legM: '#382a1e',
    legH: '#5c4632',
    legD: '#211810',
    legBack: '#2b2016'
  },
  siegebreaker_cuirass: {
    silhouette: 'plate',
    bodyM: '#3f3f46',
    bodyH: '#a1a1aa',
    bodyD: '#18181b',
    yokeM: '#7f1d1d',
    yokeH: '#f87171',
    emblemA: '#ef4444',
    emblemB: '#fef08a',
    emblemShape: 'chevron',
    beltM: '#27272a',
    buckle: '#f97316',
    skirtM: '#3f3f46',
    skirtH: '#71717a',
    skirtD: '#18181b',
    armM: '#52525b',
    armH: '#d4d4d8',
    armD: '#27272a',
    armBack: '#3f3f46',
    defaultCuff: '#f97316',
    handM: '#52525b',
    handH: '#d4d4d8',
    handD: '#27272a',
    pauldronM: '#7f1d1d',
    pauldronH: '#ef4444',
    pauldronD: '#450a0a',
    pauldronW: '#fb923c',
    pauldronBack: '#5c1414',
    legM: '#27272a',
    legH: '#52525b',
    legD: '#18181b',
    legBack: '#202024',
    kneeTrim: '#f97316'
  },
  barrowbound_shroud: {
    silhouette: 'robe',
    bodyM: '#312e59',
    bodyH: '#7c6fb0',
    bodyD: '#1c1836',
    yokeM: '#38bdf8',
    yokeH: '#bae6fd',
    emblemA: '#7dd3fc',
    emblemB: '#e9d5ff',
    emblemShape: 'chevron',
    beltM: '#1e1b4b',
    buckle: '#7dd3fc',
    skirtM: '#28244a',
    skirtH: '#5b528c',
    skirtD: '#141129',
    armM: '#312e59',
    armH: '#7c6fb0',
    armD: '#1c1836',
    armBack: '#242142',
    defaultCuff: '#7dd3fc',
    handM: '#cbd5e1',
    handH: '#f1f5f9',
    handD: '#64748b',
    pauldronM: '#4c1d95',
    pauldronH: '#a855f7',
    pauldronD: '#2e1065',
    pauldronBack: '#3b1575',
    legM: '#1e1b4b',
    legH: '#3730a3',
    legD: '#110f2e',
    legBack: '#17153b'
  },
  warlord_ironfang_warplate: {
    silhouette: 'plate',
    bodyM: '#5c1414',
    bodyH: '#dc2626',
    bodyD: '#2b0909',
    yokeM: '#b45309',
    yokeH: '#fbbf24',
    emblemA: '#fb7185',
    emblemB: '#fef08a',
    emblemShape: 'chevron',
    beltM: '#450a0a',
    buckle: '#fde047',
    skirtM: '#7f1d1d',
    skirtH: '#ef4444',
    skirtD: '#3b0a0a',
    armM: '#52525b',
    armH: '#e4e4e7',
    armD: '#27272a',
    armBack: '#3f3f46',
    defaultCuff: '#fbbf24',
    handM: '#7f1d1d',
    handH: '#f87171',
    handD: '#450a0a',
    pauldronM: '#991b1b',
    pauldronH: '#fb7185',
    pauldronD: '#450a0a',
    pauldronW: '#fde047',
    pauldronBack: '#7f1d1d',
    legM: '#3b0a0a',
    legH: '#7f1d1d',
    legD: '#1f0505',
    legBack: '#2b0808',
    kneeTrim: '#fbbf24'
  },
  // === Era 3 Ashen Borderlands & 8-Player Raid Armor Visuals ===
  vanguard_sentinel_plate: {
    silhouette: 'plate',
    bodyM: '#475569',
    bodyH: '#94a3b8',
    bodyD: '#1e293b',
    yokeM: '#991b1b',
    yokeH: '#ef4444',
    emblemA: '#f59e0b',
    emblemB: '#fef08a',
    emblemShape: 'chevron',
    beltM: '#334155',
    buckle: '#fbbf24',
    skirtM: '#334155',
    skirtH: '#64748b',
    skirtD: '#0f172a',
    armM: '#475569',
    armH: '#cbd5e1',
    armD: '#1e293b',
    armBack: '#334155',
    defaultCuff: '#ef4444',
    handM: '#475569',
    handH: '#94a3b8',
    handD: '#1e293b',
    pauldronM: '#7f1d1d',
    pauldronH: '#f87171',
    pauldronD: '#450a0a',
    pauldronW: '#fbbf24',
    pauldronBack: '#450a0a',
    legM: '#1e293b',
    legH: '#475569',
    legD: '#0f172a',
    legBack: '#1e293b',
    kneeTrim: '#f59e0b'
  },
  cinderstep_jerkin: {
    silhouette: 'leather',
    bodyM: '#44403c',
    bodyH: '#78716c',
    bodyD: '#1c1917',
    yokeM: '#9a3412',
    yokeH: '#fb923c',
    emblemA: '#ea580c',
    emblemB: '#fed7aa',
    emblemShape: 'bandolier',
    beltM: '#292524',
    buckle: '#fb923c',
    skirtM: '#44403c',
    skirtH: '#57534e',
    skirtD: '#1c1917',
    armM: '#57534e',
    armH: '#a8a29e',
    armD: '#292524',
    armBack: '#44403c',
    defaultCuff: '#fb923c',
    handM: '#57534e',
    handH: '#a8a29e',
    handD: '#292524',
    pauldronM: '#7c2d12',
    pauldronH: '#fb923c',
    pauldronD: '#431407',
    pauldronBack: '#7c2d12',
    legM: '#292524',
    legH: '#57534e',
    legD: '#1c1917',
    legBack: '#292524'
  },
  foundry_artificer_apron: {
    silhouette: 'leather',
    bodyM: '#78350f',
    bodyH: '#b45309',
    bodyD: '#451a03',
    yokeM: '#52525b',
    yokeH: '#a1a1aa',
    emblemA: '#f59e0b',
    emblemB: '#fef08a',
    emblemShape: 'apron',
    beltM: '#27272a',
    buckle: '#fbbf24',
    skirtM: '#78350f',
    skirtH: '#d97706',
    skirtD: '#451a03',
    armM: '#52525b',
    armH: '#a1a1aa',
    armD: '#27272a',
    armBack: '#3f3f46',
    defaultCuff: '#f59e0b',
    handM: '#78350f',
    handH: '#d97706',
    handD: '#451a03',
    pauldronM: '#52525b',
    pauldronH: '#d4d4d8',
    pauldronD: '#27272a',
    pauldronBack: '#3f3f46',
    legM: '#27272a',
    legH: '#52525b',
    legD: '#18181b',
    legBack: '#27272a'
  },
  slag_juggernaut_cuirass: {
    silhouette: 'plate',
    bodyM: '#3f3f46',
    bodyH: '#71717a',
    bodyD: '#18181b',
    yokeM: '#9a3412',
    yokeH: '#f97316',
    emblemA: '#f97316',
    emblemB: '#fef08a',
    emblemShape: 'chevron',
    beltM: '#27272a',
    buckle: '#f97316',
    skirtM: '#3f3f46',
    skirtH: '#71717a',
    skirtD: '#18181b',
    armM: '#52525b',
    armH: '#a1a1aa',
    armD: '#27272a',
    armBack: '#3f3f46',
    defaultCuff: '#f97316',
    handM: '#52525b',
    handH: '#a1a1aa',
    handD: '#27272a',
    pauldronM: '#9a3412',
    pauldronH: '#fb923c',
    pauldronD: '#431407',
    pauldronW: '#fef08a',
    pauldronBack: '#7c2d12',
    legM: '#27272a',
    legH: '#52525b',
    legD: '#18181b',
    legBack: '#27272a',
    kneeTrim: '#f97316'
  },
  choir_emberweaver_vestments: {
    silhouette: 'robe',
    bodyM: '#4c1d95',
    bodyH: '#7c3aed',
    bodyD: '#2e1065',
    yokeM: '#991b1b',
    yokeH: '#f97316',
    emblemA: '#e879f9',
    emblemB: '#fef08a',
    emblemShape: 'stole',
    beltM: '#581c87',
    buckle: '#fbbf24',
    skirtM: '#3b0764',
    skirtH: '#6d28d9',
    skirtD: '#1e1b4b',
    armM: '#4c1d95',
    armH: '#8b5cf6',
    armD: '#2e1065',
    armBack: '#3b0764',
    defaultCuff: '#f97316',
    handM: '#581c87',
    handH: '#c084fc',
    handD: '#2e1065',
    pauldronM: '#7f1d1d',
    pauldronH: '#f97316',
    pauldronD: '#450a0a',
    pauldronBack: '#581c87',
    legM: '#2e1065',
    legH: '#4c1d95',
    legD: '#1e1b4b',
    legBack: '#2e1065'
  },
  citadel_siegelord_plate: {
    silhouette: 'plate',
    bodyM: '#27272a',
    bodyH: '#52525b',
    bodyD: '#09090b',
    yokeM: '#991b1b',
    yokeH: '#dc2626',
    emblemA: '#ef4444',
    emblemB: '#fde047',
    emblemShape: 'chevron',
    beltM: '#18181b',
    buckle: '#fbbf24',
    skirtM: '#3f3f46',
    skirtH: '#71717a',
    skirtD: '#18181b',
    armM: '#3f3f46',
    armH: '#a1a1aa',
    armD: '#18181b',
    armBack: '#27272a',
    defaultCuff: '#dc2626',
    handM: '#3f3f46',
    handH: '#71717a',
    handD: '#18181b',
    pauldronM: '#7f1d1d',
    pauldronH: '#ef4444',
    pauldronD: '#450a0a',
    pauldronW: '#fbbf24',
    pauldronBack: '#450a0a',
    legM: '#18181b',
    legH: '#3f3f46',
    legD: '#09090b',
    legBack: '#18181b',
    kneeTrim: '#ef4444'
  },
  emberforged_sovereign_plate: {
    silhouette: 'plate',
    bodyM: '#450a0a',
    bodyH: '#be123c',
    bodyD: '#1f0505',
    yokeM: '#b45309',
    yokeH: '#fde047',
    emblemA: '#fb7185',
    emblemB: '#fef9c3',
    emblemShape: 'chevron',
    beltM: '#27272a',
    buckle: '#fde047',
    skirtM: '#7f1d1d',
    skirtH: '#f43f5e',
    skirtD: '#3b0a0a',
    armM: '#3f3f46',
    armH: '#fb923c',
    armD: '#18181b',
    armBack: '#27272a',
    defaultCuff: '#fde047',
    handM: '#7f1d1d',
    handH: '#fb7185',
    handD: '#450a0a',
    pauldronM: '#9f1239',
    pauldronH: '#fbbf24',
    pauldronD: '#4c0519',
    pauldronW: '#fef08a',
    pauldronBack: '#881337',
    legM: '#3b0a0a',
    legH: '#991b1b',
    legD: '#1f0505',
    legBack: '#2b0808',
    kneeTrim: '#fde047'
  },
  // === Era 4 Sunscorched Desert & Sunspire Vault Raid #2 Armors ===
  oasis_nomad_tunic: {
    silhouette: 'leather',
    bodyM: '#0f766e',
    bodyH: '#2dd4bf',
    bodyD: '#115e59',
    yokeM: '#d97706',
    yokeH: '#fde68a',
    emblemA: '#f59e0b',
    emblemB: '#fef9c3',
    emblemShape: 'chevron',
    beltM: '#78350f',
    buckle: '#facc15',
    skirtM: '#134e4a',
    skirtH: '#14b8a6',
    skirtD: '#042f2e',
    armM: '#d6b685',
    armH: '#f5e1be',
    armD: '#9a7b4f',
    armBack: '#b08e5a',
    defaultCuff: '#f59e0b',
    handM: '#78350f',
    handH: '#b45309',
    handD: '#451a03',
    pauldronM: '#b45309',
    pauldronH: '#fbbf24',
    pauldronD: '#78350f',
    pauldronW: '#fef08a',
    pauldronBack: '#92400e',
    legM: '#78350f',
    legH: '#b45309',
    legD: '#451a03',
    legBack: '#5c280b',
    kneeTrim: '#2dd4bf'
  },
  caravan_outrider_coat: {
    silhouette: 'leather',
    bodyM: '#9a3412',
    bodyH: '#ea580c',
    bodyD: '#431407',
    yokeM: '#b45309',
    yokeH: '#fcd34d',
    emblemA: '#f59e0b',
    emblemB: '#fffbeb',
    emblemShape: 'bandolier',
    beltM: '#451a03',
    buckle: '#fbbf24',
    skirtM: '#7c2d12',
    skirtH: '#f97316',
    skirtD: '#431407',
    armM: '#7c2d12',
    armH: '#fb923c',
    armD: '#431407',
    armBack: '#5c210e',
    defaultCuff: '#fbbf24',
    handM: '#78350f',
    handH: '#d97706',
    handD: '#451a03',
    pauldronM: '#b45309',
    pauldronH: '#f59e0b',
    pauldronD: '#78350f',
    pauldronW: '#fde68a',
    pauldronBack: '#92400e',
    legM: '#451a03',
    legH: '#78350f',
    legD: '#290f02',
    legBack: '#381503',
    kneeTrim: '#f59e0b'
  },
  scarab_carapace_plate: {
    silhouette: 'plate',
    bodyM: '#854d0e',
    bodyH: '#eab308',
    bodyD: '#422006',
    yokeM: '#0f766e',
    yokeH: '#2dd4bf',
    emblemA: '#facc15',
    emblemB: '#fefce8',
    emblemShape: 'chevron',
    beltM: '#422006',
    buckle: '#2dd4bf',
    skirtM: '#713f12',
    skirtH: '#ca8a04',
    skirtD: '#3b1e05',
    armM: '#713f12',
    armH: '#facc15',
    armD: '#422006',
    armBack: '#5c330d',
    defaultCuff: '#2dd4bf',
    handM: '#854d0e',
    handH: '#facc15',
    handD: '#422006',
    pauldronM: '#a16207',
    pauldronH: '#fde047',
    pauldronD: '#422006',
    pauldronW: '#fef9c3',
    pauldronBack: '#713f12',
    legM: '#422006',
    legH: '#854d0e',
    legD: '#291303',
    legBack: '#331904',
    kneeTrim: '#fde047'
  },
  mirage_weaver_robe: {
    silhouette: 'robe',
    bodyM: '#155e75',
    bodyH: '#22d3ee',
    bodyD: '#083344',
    yokeM: '#d97706',
    yokeH: '#fde047',
    emblemA: '#67e8f9',
    emblemB: '#fef9c3',
    emblemShape: 'chevron',
    beltM: '#78350f',
    buckle: '#fde047',
    skirtM: '#0e7490',
    skirtH: '#2dd4bf',
    skirtD: '#083344',
    armM: '#0e7490',
    armH: '#67e8f9',
    armD: '#083344',
    armBack: '#155e75',
    defaultCuff: '#fde047',
    handM: '#155e75',
    handH: '#67e8f9',
    handD: '#083344',
    pauldronM: '#b45309',
    pauldronH: '#fde047',
    pauldronD: '#78350f',
    pauldronW: '#fefce8',
    pauldronBack: '#92400e',
    legM: '#083344',
    legH: '#155e75',
    legD: '#041e29',
    legBack: '#062836',
    kneeTrim: '#67e8f9'
  },
  obelisk_warden_cuirass: {
    silhouette: 'plate',
    bodyM: '#1e3a8a',
    bodyH: '#38bdf8',
    bodyD: '#172554',
    yokeM: '#b45309',
    yokeH: '#facc15',
    emblemA: '#38bdf8',
    emblemB: '#fef08a',
    emblemShape: 'chevron',
    beltM: '#422006',
    buckle: '#38bdf8',
    skirtM: '#1e40af',
    skirtH: '#60a5fa',
    skirtD: '#172554',
    armM: '#334155',
    armH: '#94a3b8',
    armD: '#0f172a',
    armBack: '#1e293b',
    defaultCuff: '#facc15',
    handM: '#1e3a8a',
    handH: '#38bdf8',
    handD: '#172554',
    pauldronM: '#b45309',
    pauldronH: '#fde047',
    pauldronD: '#713f12',
    pauldronW: '#e0f2fe',
    pauldronBack: '#92400e',
    legM: '#172554',
    legH: '#1e40af',
    legD: '#0c1433',
    legBack: '#121d42',
    kneeTrim: '#facc15'
  },
  sandstorm_stalker_jerkin: {
    silhouette: 'leather',
    bodyM: '#7c2d12',
    bodyH: '#f97316',
    bodyD: '#431407',
    yokeM: '#a16207',
    yokeH: '#fde047',
    emblemA: '#fb923c',
    emblemB: '#fef9c3',
    emblemShape: 'bandolier',
    beltM: '#292524',
    buckle: '#facc15',
    skirtM: '#57534e',
    skirtH: '#a8a29e',
    skirtD: '#292524',
    armM: '#78350f',
    armH: '#fb923c',
    armD: '#451a03',
    armBack: '#5c280b',
    defaultCuff: '#fde047',
    handM: '#44403c',
    handH: '#a8a29e',
    handD: '#1c1917',
    pauldronM: '#9a3412',
    pauldronH: '#fb923c',
    pauldronD: '#431407',
    pauldronW: '#fed7aa',
    pauldronBack: '#7c2d12',
    legM: '#292524',
    legH: '#57534e',
    legD: '#1c1917',
    legBack: '#221f1e',
    kneeTrim: '#fb923c'
  },
  sunspire_templar_plate: {
    silhouette: 'plate',
    bodyM: '#92400e',
    bodyH: '#facc15',
    bodyD: '#451a03',
    yokeM: '#f8fafc',
    yokeH: '#ffffff',
    emblemA: '#fde047',
    emblemB: '#ffffff',
    emblemShape: 'chevron',
    beltM: '#713f12',
    buckle: '#ffffff',
    skirtM: '#b45309',
    skirtH: '#fde047',
    skirtD: '#78350f',
    armM: '#cbd5e1',
    armH: '#f8fafc',
    armD: '#64748b',
    armBack: '#94a3b8',
    defaultCuff: '#facc15',
    handM: '#b45309',
    handH: '#fde047',
    handD: '#78350f',
    pauldronM: '#ca8a04',
    pauldronH: '#fef08a',
    pauldronD: '#713f12',
    pauldronW: '#ffffff',
    pauldronBack: '#a16207',
    legM: '#78350f',
    legH: '#d97706',
    legD: '#451a03',
    legBack: '#5c280b',
    kneeTrim: '#fef08a'
  },
  sunspire_archon_plate: {
    silhouette: 'plate',
    bodyM: '#713f12',
    bodyH: '#fde047',
    bodyD: '#3b1e05',
    yokeM: '#0e7490',
    yokeH: '#67e8f9',
    emblemA: '#fef08a',
    emblemB: '#ffffff',
    emblemShape: 'chevron',
    beltM: '#422006',
    buckle: '#67e8f9',
    skirtM: '#92400e',
    skirtH: '#facc15',
    skirtD: '#451a03',
    armM: '#a16207',
    armH: '#fef08a',
    armD: '#422006',
    armBack: '#713f12',
    defaultCuff: '#67e8f9',
    handM: '#b45309',
    handH: '#fde047',
    handD: '#78350f',
    pauldronM: '#ca8a04',
    pauldronH: '#fef9c3',
    pauldronD: '#713f12',
    pauldronW: '#67e8f9',
    pauldronBack: '#854d0e',
    legM: '#451a03',
    legH: '#b45309',
    legD: '#290f02',
    legBack: '#361403',
    kneeTrim: '#67e8f9'
  },
  boarhide_vest: {
    silhouette: 'leather',
    bodyM: '#6e4024',
    bodyH: '#995e38',
    bodyD: '#402312',
    yokeM: '#d6c7b2',
    yokeH: '#f5ece0',
    emblemA: '#4a2914',
    emblemB: '#f5efe6',
    emblemShape: 'bandolier',
    beltM: '#3d2211',
    buckle: '#e2d5c1',
    skirtM: '#5c341c',
    skirtH: '#854e2c',
    skirtD: '#361d0e',
    armM: '#6e4024',
    armH: '#995e38',
    armD: '#402312',
    armBack: '#522e19',
    defaultCuff: '#d6c7b2',
    handM: '#ecc39e',
    handH: '#ffe3c7',
    handD: '#b5845d',
    pauldronM: '#c9b79f',
    pauldronH: '#ede3d5',
    pauldronD: '#7a6852',
    pauldronBack: '#9e8c76',
    legM: '#543b2a',
    legH: '#75543d',
    legD: '#302016',
    legBack: '#422d1f'
  },
  bronze_traveler_cuirass: {
    silhouette: 'hauberk',
    bodyM: '#7d4d27',
    bodyH: '#a36b3b',
    bodyD: '#4f2f18',
    yokeM: '#c96f1d',
    yokeH: '#f5b041',
    emblemA: '#d97706',
    emblemB: '#fde68a',
    emblemShape: 'chevron',
    beltM: '#4f2f18',
    buckle: '#f5b041',
    skirtM: '#a8601c',
    skirtH: '#e69b3a',
    skirtD: '#693a10',
    armM: '#c96f1d',
    armH: '#f5b041',
    armD: '#78350f',
    armBack: '#92400e',
    defaultCuff: '#f5b041',
    handM: '#c96f1d',
    handH: '#fde68a',
    handD: '#78350f',
    pauldronM: '#c96f1d',
    pauldronH: '#f5b041',
    pauldronD: '#78350f',
    pauldronW: '#fde68a',
    pauldronBack: '#92400e',
    legM: '#5c391e',
    legH: '#85532c',
    legD: '#38210f',
    legBack: '#4a2d17',
    kneeTrim: '#f5b041'
  },
  bronze_bulwark_plate: {
    silhouette: 'plate',
    bodyM: '#c96f1d',
    bodyH: '#f5b041',
    bodyD: '#78350f',
    yokeM: '#94a3b8',
    yokeH: '#e2e8f0',
    emblemA: '#64748b',
    emblemB: '#f8fafc',
    emblemShape: 'chevron',
    beltM: '#475569',
    buckle: '#e2e8f0',
    skirtM: '#c96f1d',
    skirtH: '#f5b041',
    skirtD: '#78350f',
    armM: '#c96f1d',
    armH: '#f5b041',
    armD: '#78350f',
    armBack: '#92400e',
    defaultCuff: '#cbd5e1',
    handM: '#d97706',
    handH: '#fde68a',
    handD: '#78350f',
    pauldronM: '#c96f1d',
    pauldronH: '#fde68a',
    pauldronD: '#475569',
    pauldronW: '#e2e8f0',
    pauldronBack: '#92400e',
    legM: '#b45309',
    legH: '#f5b041',
    legD: '#78350f',
    legBack: '#92400e',
    kneeTrim: '#cbd5e1'
  },
  heartland_ward_mail: {
    silhouette: 'hauberk',
    bodyM: '#7c4422',
    bodyH: '#b06c3c',
    bodyD: '#4a2713',
    yokeM: '#c96f1d',
    yokeH: '#f5b041',
    emblemA: '#dbe4ee',
    emblemB: '#ffffff',
    emblemShape: 'diamond',
    beltM: '#4a2713',
    buckle: '#f1f5f9',
    skirtM: '#b45309',
    skirtH: '#f5b041',
    skirtD: '#78350f',
    armM: '#c96f1d',
    armH: '#f5b041',
    armD: '#78350f',
    armBack: '#92400e',
    defaultCuff: '#f1f5f9',
    handM: '#c96f1d',
    handH: '#fde68a',
    handD: '#78350f',
    pauldronM: '#c96f1d',
    pauldronH: '#fde68a',
    pauldronD: '#78350f',
    pauldronW: '#ffffff',
    pauldronBack: '#92400e',
    legM: '#6b3a1d',
    legH: '#9c5a32',
    legD: '#40210f',
    legBack: '#542d16',
    kneeTrim: '#f1f5f9'
  },
  briarstalker_jerkin: {
    silhouette: 'leather',
    bodyM: '#475569',
    bodyH: '#7c8ba1',
    bodyD: '#252e3b',
    yokeM: '#737780',
    yokeH: '#cbd5e1',
    emblemA: '#1e242e',
    emblemB: '#f1f5f9',
    emblemShape: 'bandolier',
    beltM: '#334155',
    buckle: '#f8fafc',
    skirtM: '#3b3d42',
    skirtH: '#737780',
    skirtD: '#1f2126',
    armM: '#475569',
    armH: '#94a3b8',
    armD: '#252e3b',
    armBack: '#334155',
    defaultCuff: '#f1f5f9',
    handM: '#5c6675',
    handH: '#cbd5e1',
    handD: '#252e3b',
    pauldronM: '#737780',
    pauldronH: '#e2e8f0',
    pauldronD: '#3b3d42',
    pauldronW: '#ffffff',
    pauldronBack: '#52565e',
    legM: '#333b47',
    legH: '#576478',
    legD: '#1c2129',
    legBack: '#272d36'
  },
  chef_hearth_apron: {
    silhouette: 'apron',
    bodyM: '#7c2d2d',
    bodyH: '#a64242',
    bodyD: '#4a1818',
    yokeM: '#b91c1c',
    yokeH: '#ef4444',
    emblemA: '#f5f0e6',
    emblemB: '#f59e0b',
    emblemShape: 'apron',
    beltM: '#d6cfc2',
    buckle: '#f59e0b',
    skirtM: '#f5f0e6',
    skirtH: '#ffffff',
    skirtD: '#bfb5a4',
    armM: '#8c3535',
    armH: '#b84b4b',
    armD: '#541e1e',
    armBack: '#6b2727',
    defaultCuff: '#f5f0e6',
    handM: '#ecc39e',
    handH: '#ffe3c7',
    handD: '#b5845d',
    legM: '#4a3b32',
    legH: '#6b5649',
    legD: '#2b221c',
    legBack: '#3b2f28'
  },
  sunsteel_plate: {
    silhouette: 'plate',
    bodyM: '#ea580c',
    bodyH: '#fb923c',
    bodyD: '#9a3412',
    yokeM: '#f97316',
    yokeH: '#fef08a',
    emblemA: '#f59e0b',
    emblemB: '#fef08a',
    emblemShape: 'star',
    beltM: '#9a3412',
    buckle: '#fef08a',
    skirtM: '#ea580c',
    skirtH: '#fb923c',
    skirtD: '#7c2d12',
    armM: '#ea580c',
    armH: '#fb923c',
    armD: '#9a3412',
    armBack: '#c2410c',
    defaultCuff: '#fef08a',
    handM: '#f97316',
    handH: '#fef08a',
    handD: '#9a3412',
    pauldronM: '#f97316',
    pauldronH: '#fef08a',
    pauldronD: '#9a3412',
    pauldronW: '#ffffff',
    pauldronBack: '#c2410c',
    legM: '#c2410c',
    legH: '#f97316',
    legD: '#7c2d12',
    legBack: '#9a3412',
    kneeTrim: '#fef08a'
  },
  mithril_bastion_plate: {
    silhouette: 'plate',
    bodyM: '#4978ad',
    bodyH: '#8fc2f5',
    bodyD: '#254366',
    yokeM: '#9bc8f7',
    yokeH: '#e6f4ff',
    emblemA: '#1e3a8a',
    emblemB: '#e0f2fe',
    emblemShape: 'diamond',
    beltM: '#1e3a8a',
    buckle: '#7dd3fc',
    skirtM: '#6395c9',
    skirtH: '#b8dcff',
    skirtD: '#30507a',
    armM: '#6395c9',
    armH: '#b8dcff',
    armD: '#30507a',
    armBack: '#466f9c',
    defaultCuff: '#7dd3fc',
    handM: '#89b9eb',
    handH: '#e6f4ff',
    handD: '#30507a',
    pauldronM: '#89b9eb',
    pauldronH: '#e6f4ff',
    pauldronD: '#254366',
    pauldronW: '#ffffff',
    pauldronBack: '#5a88b8',
    legM: '#4d7cb0',
    legH: '#8fc2f5',
    legD: '#264469',
    legBack: '#395f8a',
    kneeTrim: '#e0f2fe'
  },
  citadel_breastplate: {
    silhouette: 'plate',
    bodyM: '#475569',
    bodyH: '#94a3b8',
    bodyD: '#1e293b',
    yokeM: '#64748b',
    yokeH: '#e2e8f0',
    emblemA: '#0ea5e9',
    emblemB: '#e0f2fe',
    emblemShape: 'chevron',
    beltM: '#075985',
    buckle: '#7dd3fc',
    skirtM: '#475569',
    skirtH: '#94a3b8',
    skirtD: '#1e293b',
    armM: '#55606e',
    armH: '#94a3b8',
    armD: '#1e293b',
    armBack: '#334155',
    defaultCuff: '#38bdf8',
    handM: '#64748b',
    handH: '#cbd5e1',
    handD: '#1e293b',
    pauldronM: '#0ea5e9',
    pauldronH: '#7dd3fc',
    pauldronD: '#075985',
    pauldronW: '#e0f2fe',
    pauldronBack: '#0284c7',
    legM: '#3b4757',
    legH: '#718299',
    legD: '#1e293b',
    legBack: '#2c3542',
    kneeTrim: '#38bdf8'
  },
  ashen_warplate: {
    silhouette: 'plate',
    bodyM: '#383336',
    bodyH: '#61585d',
    bodyD: '#1c181a',
    yokeM: '#4f474c',
    yokeH: '#877a82',
    emblemA: '#ea580c',
    emblemB: '#fde047',
    emblemShape: 'slash',
    beltM: '#7c2d12',
    buckle: '#fb923c',
    skirtM: '#383336',
    skirtH: '#61585d',
    skirtD: '#1c181a',
    armM: '#403a3e',
    armH: '#6e646a',
    armD: '#1c181a',
    armBack: '#2b272a',
    defaultCuff: '#fb923c',
    handM: '#52494f',
    handH: '#fb923c',
    handD: '#1c181a',
    pauldronM: '#4f474c',
    pauldronH: '#fb923c',
    pauldronD: '#1c181a',
    pauldronW: '#fde047',
    pauldronBack: '#363034',
    legM: '#332e31',
    legH: '#574e53',
    legD: '#171416',
    legBack: '#262224',
    kneeTrim: '#fb923c'
  },
  emberglass_robe: {
    silhouette: 'robe',
    bodyM: '#6b21a8',
    bodyH: '#a855f7',
    bodyD: '#3b0764',
    yokeM: '#9333ea',
    yokeH: '#e9d5ff',
    emblemA: '#38bdf8',
    emblemB: '#fef08a',
    emblemShape: 'stole',
    beltM: '#0284c7',
    buckle: '#fef08a',
    skirtM: '#6b21a8',
    skirtH: '#a855f7',
    skirtD: '#3b0764',
    armM: '#6b21a8',
    armH: '#a855f7',
    armD: '#3b0764',
    armBack: '#581c87',
    defaultCuff: '#38bdf8',
    handM: '#f2cca8',
    handH: '#ffe5cc',
    handD: '#b88560',
    pauldronM: '#7e22ce',
    pauldronH: '#c084fc',
    pauldronD: '#4c1d95',
    pauldronW: '#fef08a',
    pauldronBack: '#581c87',
    legM: '#6b21a8',
    legH: '#a855f7',
    legD: '#3b0764',
    legBack: '#581c87',
    robeHemTrim: '#38bdf8',
    robeMoteA: '#7dd3fc',
    robeMoteB: '#fef08a'
  },
  frostguard_cuirass: {
    silhouette: 'plate',
    bodyM: '#6da8c9',
    bodyH: '#bfeaff',
    bodyD: '#35607d',
    yokeM: '#e2f4fc',
    yokeH: '#ffffff',
    emblemA: '#0891b2',
    emblemB: '#a5f3fc',
    emblemShape: 'diamond',
    beltM: '#264963',
    buckle: '#67e8f9',
    skirtM: '#7db8d6',
    skirtH: '#d8f3ff',
    skirtD: '#3c6c8a',
    armM: '#7db8d6',
    armH: '#d8f3ff',
    armD: '#3c6c8a',
    armBack: '#558aa8',
    defaultCuff: '#67e8f9',
    handM: '#a3d5ed',
    handH: '#ffffff',
    handD: '#3c6c8a',
    pauldronM: '#9333ea',
    pauldronH: '#e9d5ff',
    pauldronD: '#581c87',
    pauldronW: '#67e8f9',
    pauldronBack: '#6b21a8',
    legM: '#5c93b3',
    legH: '#a3d5ed',
    legD: '#2d536b',
    legBack: '#43728f',
    kneeTrim: '#c084fc'
  },
  sanctuary_aegis_plate: {
    silhouette: 'plate',
    bodyM: '#0ea5e9',
    bodyH: '#7dd3fc',
    bodyD: '#075985',
    yokeM: '#9333ea',
    yokeH: '#e9d5ff',
    emblemA: '#f97316',
    emblemB: '#fef08a',
    emblemShape: 'chalice',
    beltM: '#ea580c',
    buckle: '#fef08a',
    skirtM: '#0ea5e9',
    skirtH: '#bae6fd',
    skirtD: '#075985',
    armM: '#38bdf8',
    armH: '#e0f2fe',
    armD: '#075985',
    armBack: '#0284c7',
    defaultCuff: '#f97316',
    handM: '#7dd3fc',
    handH: '#f0f9ff',
    handD: '#075985',
    pauldronM: '#9333ea',
    pauldronH: '#f3e8ff',
    pauldronD: '#581c87',
    pauldronW: '#fef08a',
    pauldronBack: '#6b21a8',
    legM: '#0284c7',
    legH: '#7dd3fc',
    legD: '#075985',
    legBack: '#0369a1',
    kneeTrim: '#f97316'
  },
  starlight_sovereign_plate: {
    silhouette: 'plate',
    bodyM: '#1e2959',
    bodyH: '#4c64b8',
    bodyD: '#0f1533',
    yokeM: '#94a8d9',
    yokeH: '#e6f0ff',
    emblemA: '#7dd3fc',
    emblemB: '#fde047',
    emblemShape: 'star',
    beltM: '#312e81',
    buckle: '#fde047',
    skirtM: '#263570',
    skirtH: '#6380d9',
    skirtD: '#11193d',
    armM: '#263570',
    armH: '#6380d9',
    armD: '#11193d',
    armBack: '#1b2652',
    defaultCuff: '#7dd3fc',
    handM: '#94a8d9',
    handH: '#ffffff',
    handD: '#1e2959',
    pauldronM: '#4c64b8',
    pauldronH: '#bae6fd',
    pauldronD: '#11193d',
    pauldronW: '#fde047',
    pauldronBack: '#31448a',
    legM: '#1e2959',
    legH: '#4c64b8',
    legD: '#0f1533',
    legBack: '#161f45',
    kneeTrim: '#7dd3fc',
    robeHemTrim: '#fde047',
    robeMoteA: '#7dd3fc',
    robeMoteB: '#fde047'
  },
  forgehand_apron: {
    silhouette: 'apron',
    bodyM: '#3b3533',
    bodyH: '#5c5350',
    bodyD: '#1f1b1a',
    yokeM: '#574e4b',
    yokeH: '#857773',
    emblemA: '#7c4724',
    emblemB: '#fb923c',
    emblemShape: 'apron',
    beltM: '#4a2912',
    buckle: '#fb923c',
    skirtM: '#7c4724',
    skirtH: '#a66235',
    skirtD: '#4a2912',
    armM: '#47403e',
    armH: '#6e6360',
    armD: '#24201f',
    armBack: '#332e2c',
    defaultCuff: '#fb923c',
    handM: '#5c3822',
    handH: '#8c5838',
    handD: '#301c0f',
    legM: '#383330',
    legH: '#544d49',
    legD: '#1f1c1a',
    legBack: '#2b2725'
  },
  // Tailored non-armored indoor worker & civilian uniforms (zero battle pauldrons!)
  npc_uniform_bank_teller: {
    silhouette: 'vest',
    bodyM: '#263147',
    bodyH: '#3d4f70',
    bodyD: '#151c29',
    yokeM: '#ebe4d5',
    yokeH: '#ffffff',
    emblemA: '#b91c1c',
    emblemB: '#facc15',
    emblemShape: 'cravat',
    beltM: '#1b2230',
    buckle: '#facc15',
    skirtM: '#20293b',
    skirtH: '#34425e',
    skirtD: '#111621',
    armM: '#e8e0cf',
    armH: '#ffffff',
    armD: '#bfb39b',
    armBack: '#d4cab5',
    defaultCuff: '#263147',
    handM: '#f2caa4',
    handH: '#ffe7ce',
    handD: '#c28c63',
    legM: '#282d38',
    legH: '#404859',
    legD: '#15181f',
    legBack: '#1e222b'
  },
  npc_uniform_bank_archivist: {
    silhouette: 'vest',
    bodyM: '#3d2c22',
    bodyH: '#5e4536',
    bodyD: '#241812',
    yokeM: '#f0e8d8',
    yokeH: '#ffffff',
    emblemA: '#b45309',
    emblemB: '#fef08a',
    emblemShape: 'cravat',
    beltM: '#2b1e16',
    buckle: '#eab308',
    skirtM: '#33241c',
    skirtH: '#523b2e',
    skirtD: '#1c130e',
    armM: '#e6dcc8',
    armH: '#faf6ec',
    armD: '#b8aa91',
    armBack: '#cfc3ac',
    defaultCuff: '#3d2c22',
    handM: '#f2caa4',
    handH: '#ffe7ce',
    handD: '#c28c63',
    legM: '#2e2926',
    legH: '#4a423d',
    legD: '#1a1715',
    legBack: '#24201e'
  },
  npc_uniform_shop_clerk: {
    silhouette: 'apron',
    bodyM: '#3b6641',
    bodyH: '#548c5c',
    bodyD: '#223d26',
    yokeM: '#e8dfc8',
    yokeH: '#ffffff',
    emblemA: '#f2ead8',
    emblemB: '#d99b38',
    emblemShape: 'apron',
    beltM: '#5c361a',
    buckle: '#eab308',
    skirtM: '#e8dfc8',
    skirtH: '#faf6ec',
    skirtD: '#bfb39b',
    armM: '#3b6641',
    armH: '#548c5c',
    armD: '#223d26',
    armBack: '#2e5233',
    defaultCuff: '#e8dfc8',
    handM: '#f2caa4',
    handH: '#ffe7ce',
    handD: '#c28c63',
    legM: '#4f3a29',
    legH: '#70543d',
    legD: '#2e2117',
    legBack: '#3d2c1f'
  },
  npc_uniform_baker_chef: {
    silhouette: 'apron',
    bodyM: '#e6decb',
    bodyH: '#ffffff',
    bodyD: '#bfb49d',
    yokeM: '#b8422a',
    yokeH: '#e06348',
    emblemA: '#faf6ed',
    emblemB: '#d97706',
    emblemShape: 'apron',
    beltM: '#6e4223',
    buckle: '#facc15',
    skirtM: '#f2ece0',
    skirtH: '#ffffff',
    skirtD: '#c9bfa9',
    armM: '#e6decb',
    armH: '#ffffff',
    armD: '#bfb49d',
    armBack: '#d4cab5',
    defaultCuff: '#bfb49d',
    handM: '#f2caa4',
    handH: '#ffe7ce',
    handD: '#c28c63',
    legM: '#4a3a2d',
    legH: '#6b5544',
    legD: '#2b211a',
    legBack: '#3b2e24'
  },
  npc_uniform_scholar: {
    silhouette: 'vest',
    bodyM: '#6b2434',
    bodyH: '#913449',
    bodyD: '#40141e',
    yokeM: '#efe6d5',
    yokeH: '#ffffff',
    emblemA: '#ca8a04',
    emblemB: '#fef08a',
    emblemShape: 'cravat',
    beltM: '#3d2214',
    buckle: '#eab308',
    skirtM: '#5c1e2c',
    skirtH: '#802d40',
    skirtD: '#361019',
    armM: '#e6dcc8',
    armH: '#faf6ec',
    armD: '#b8aa91',
    armBack: '#cfc3ac',
    defaultCuff: '#6b2434',
    handM: '#f2caa4',
    handH: '#ffe7ce',
    handD: '#c28c63',
    legM: '#382c26',
    legH: '#54433a',
    legD: '#1f1815',
    legBack: '#2b221d'
  },
  npc_uniform_apothecary: {
    silhouette: 'apron',
    bodyM: '#4a7a61',
    bodyH: '#68a183',
    bodyD: '#2c4d3c',
    yokeM: '#dce8df',
    yokeH: '#f4faf6',
    emblemA: '#eef5ef',
    emblemB: '#4ade80',
    emblemShape: 'apron',
    beltM: '#365c48',
    buckle: '#cbd5c0',
    skirtM: '#e5efe7',
    skirtH: '#f7fcf8',
    skirtD: '#b6cbb9',
    armM: '#4a7a61',
    armH: '#68a183',
    armD: '#2c4d3c',
    armBack: '#39614c',
    defaultCuff: '#dce8df',
    handM: '#f2caa4',
    handH: '#ffe7ce',
    handD: '#c28c63',
    legM: '#39453e',
    legH: '#53635a',
    legD: '#202623',
    legBack: '#2c3630'
  },
  npc_uniform_boutique: {
    silhouette: 'vest',
    bodyM: '#682475',
    bodyH: '#8e369e',
    bodyD: '#3d1345',
    yokeM: '#f7eef5',
    yokeH: '#ffffff',
    emblemA: '#d97706',
    emblemB: '#fef08a',
    emblemShape: 'cravat',
    beltM: '#3b1542',
    buckle: '#facc15',
    skirtM: '#571d61',
    skirtH: '#7c2e8a',
    skirtD: '#320f38',
    armM: '#f2e6f0',
    armH: '#ffffff',
    armD: '#c9b4c5',
    armBack: '#decedb',
    defaultCuff: '#eab308',
    handM: '#f2caa4',
    handH: '#ffe7ce',
    handD: '#c28c63',
    legM: '#2d2633',
    legH: '#473d52',
    legD: '#17131a',
    legBack: '#221d26'
  },
  npc_uniform_civilian_green: {
    silhouette: 'vest',
    bodyM: '#325e43',
    bodyH: '#49825f',
    bodyD: '#1c3827',
    yokeM: '#ede5d5',
    yokeH: '#ffffff',
    emblemA: '#784824',
    emblemB: '#eab308',
    emblemShape: 'cravat',
    beltM: '#4a2c16',
    buckle: '#d99b38',
    skirtM: '#2a4f38',
    skirtH: '#3e7051',
    skirtD: '#162b1e',
    armM: '#e8dfc8',
    armH: '#faf6ec',
    armD: '#b8aa91',
    armBack: '#cfc3ac',
    defaultCuff: '#8c6239',
    handM: '#f2caa4',
    handH: '#ffe7ce',
    handD: '#c28c63',
    legM: '#453629',
    legH: '#634f3d',
    legD: '#261d16',
    legBack: '#362a20'
  },
  npc_uniform_civilian_burgundy: {
    silhouette: 'vest',
    bodyM: '#7d2932',
    bodyH: '#a63a46',
    bodyD: '#4a161c',
    yokeM: '#f0e8d8',
    yokeH: '#ffffff',
    emblemA: '#3d281c',
    emblemB: '#facc15',
    emblemShape: 'cravat',
    beltM: '#4a2c16',
    buckle: '#d99b38',
    skirtM: '#692129',
    skirtH: '#8f303b',
    skirtD: '#3d1217',
    armM: '#ebe3d3',
    armH: '#ffffff',
    armD: '#bfb39b',
    armBack: '#d4cab5',
    defaultCuff: '#7d2932',
    handM: '#f2caa4',
    handH: '#ffe7ce',
    handD: '#c28c63',
    legM: '#36312e',
    legH: '#524b47',
    legD: '#1f1c1a',
    legBack: '#2b2724'
  },
  npc_uniform_civilian_ochre: {
    silhouette: 'vest',
    bodyM: '#8c5c26',
    bodyH: '#b87c39',
    bodyD: '#543513',
    yokeM: '#f0e8d8',
    yokeH: '#ffffff',
    emblemA: '#2e5233',
    emblemB: '#fde047',
    emblemShape: 'cravat',
    beltM: '#422814',
    buckle: '#eab308',
    skirtM: '#784e1f',
    skirtH: '#9e692e',
    skirtD: '#472c10',
    armM: '#e8dfc8',
    armH: '#faf6ec',
    armD: '#b8aa91',
    armBack: '#cfc3ac',
    defaultCuff: '#784e1f',
    handM: '#f2caa4',
    handH: '#ffe7ce',
    handD: '#c28c63',
    legM: '#3d342b',
    legH: '#5c4e41',
    legD: '#241e19',
    legBack: '#302922'
  },
  npc_uniform_civilian_slate: {
    silhouette: 'vest',
    bodyM: '#425266',
    bodyH: '#5e738f',
    bodyD: '#252f3b',
    yokeM: '#ede6d8',
    yokeH: '#ffffff',
    emblemA: '#991b1b',
    emblemB: '#fde68a',
    emblemShape: 'cravat',
    beltM: '#36271d',
    buckle: '#d49b28',
    skirtM: '#384657',
    skirtH: '#51637a',
    skirtD: '#1e2630',
    armM: '#e6ded0',
    armH: '#faf6ed',
    armD: '#b8ad9b',
    armBack: '#cfc6b6',
    defaultCuff: '#425266',
    handM: '#f2caa4',
    handH: '#ffe7ce',
    handD: '#c28c63',
    legM: '#2d2b2e',
    legH: '#47444a',
    legD: '#18171a',
    legBack: '#232124'
  },
  // === INT-Gated Mage Floating Robe Visuals (Era 1 & Era 2) ===
  starthread_novice_robe: {
    silhouette: 'robe',
    bodyM: '#254f9c',
    bodyH: '#4b83e0',
    bodyD: '#142954',
    yokeM: '#a16207',
    yokeH: '#fde047',
    emblemA: '#ca8a04',
    emblemB: '#fef9c3',
    emblemShape: 'stole',
    beltM: '#854d0e',
    buckle: '#38bdf8',
    skirtM: '#1e3f80',
    skirtH: '#4b83e0',
    skirtD: '#102045',
    armM: '#254f9c',
    armH: '#4b83e0',
    armD: '#142954',
    armBack: '#1c3b78',
    defaultCuff: '#fde047',
    handM: '#f2cca8',
    handH: '#ffe5cc',
    handD: '#b88560',
    pauldronM: '#2f60ba',
    pauldronH: '#60a5fa',
    pauldronD: '#eab308',
    pauldronW: '#fef9c3',
    pauldronBack: '#1f448a',
    legM: '#1a366b',
    legH: '#2f5ba8',
    legD: '#0f2042',
    legBack: '#152b57',
    robeHemTrim: '#eab308',
    robeMoteA: '#60a5fa',
    robeMoteB: '#fde047'
  },
  oak_rune_vestment: {
    silhouette: 'robe',
    bodyM: '#4f3823',
    bodyH: '#7d5b3b',
    bodyD: '#291b10',
    yokeM: '#15803d',
    yokeH: '#4ade80',
    emblemA: '#16a34a',
    emblemB: '#fef08a',
    emblemShape: 'stole',
    beltM: '#3f2814',
    buckle: '#4ade80',
    skirtM: '#3d2b1a',
    skirtH: '#694b2f',
    skirtD: '#1f150c',
    armM: '#4f3823',
    armH: '#7d5b3b',
    armD: '#291b10',
    armBack: '#3b2919',
    defaultCuff: '#4ade80',
    handM: '#f2cca8',
    handH: '#ffe5cc',
    handD: '#b88560',
    pauldronM: '#166534',
    pauldronH: '#4ade80',
    pauldronD: '#0f3f21',
    pauldronW: '#dcfce7',
    pauldronBack: '#14532d',
    legM: '#2e2014',
    legH: '#4f3823',
    legD: '#1a1109',
    legBack: '#24180f',
    robeHemTrim: '#4ade80',
    robeMoteA: '#4ade80',
    robeMoteB: '#fde047'
  },
  leysilk_scholar_robe: {
    silhouette: 'robe',
    bodyM: '#0f766e',
    bodyH: '#2dd4bf',
    bodyD: '#083a36',
    yokeM: '#64748b',
    yokeH: '#e2e8f0',
    emblemA: '#94a3b8',
    emblemB: '#ffffff',
    emblemShape: 'stole',
    beltM: '#115e59',
    buckle: '#5eead4',
    skirtM: '#0d5e58',
    skirtH: '#14b8a6',
    skirtD: '#062c29',
    armM: '#0f766e',
    armH: '#2dd4bf',
    armD: '#083a36',
    armBack: '#0a544f',
    defaultCuff: '#99f6e4',
    handM: '#f2cca8',
    handH: '#ffe5cc',
    handD: '#b88560',
    pauldronM: '#14b8a6',
    pauldronH: '#99f6e4',
    pauldronD: '#0f766e',
    pauldronW: '#ffffff',
    pauldronBack: '#0d9488',
    legM: '#0a4a45',
    legH: '#14b8a6',
    legD: '#052926',
    legBack: '#083834',
    robeHemTrim: '#e2e8f0',
    robeMoteA: '#2dd4bf',
    robeMoteB: '#a7f3d0'
  },
  astral_weaver_robe: {
    silhouette: 'robe',
    bodyM: '#5b21b6',
    bodyH: '#8b5cf6',
    bodyD: '#2e1065',
    yokeM: '#b45309',
    yokeH: '#fde047',
    emblemA: '#d97706',
    emblemB: '#fef9c3',
    emblemShape: 'stole',
    beltM: '#4c1d95',
    buckle: '#facc15',
    skirtM: '#4c1d95',
    skirtH: '#7c3aed',
    skirtD: '#210b4a',
    armM: '#5b21b6',
    armH: '#8b5cf6',
    armD: '#2e1065',
    armBack: '#431787',
    defaultCuff: '#fde047',
    handM: '#f2cca8',
    handH: '#ffe5cc',
    handD: '#b88560',
    pauldronM: '#6d28d9',
    pauldronH: '#c4b5fd',
    pauldronD: '#d97706',
    pauldronW: '#fef08a',
    pauldronBack: '#4c1d95',
    legM: '#3b0764',
    legH: '#6d28d9',
    legD: '#1e0536',
    legBack: '#2b074d',
    robeHemTrim: '#fbbf24',
    robeMoteA: '#c084fc',
    robeMoteB: '#fde047'
  },
  starlight_arcana_robe: {
    silhouette: 'robe',
    bodyM: '#0369a1',
    bodyH: '#38bdf8',
    bodyD: '#082f49',
    yokeM: '#94a3b8',
    yokeH: '#f8fafc',
    emblemA: '#bae6fd',
    emblemB: '#ffffff',
    emblemShape: 'stole',
    beltM: '#075985',
    buckle: '#67e8f9',
    skirtM: '#075985',
    skirtH: '#0ea5e9',
    skirtD: '#052338',
    armM: '#0369a1',
    armH: '#38bdf8',
    armD: '#082f49',
    armBack: '#054f7a',
    defaultCuff: '#bae6fd',
    handM: '#f2cca8',
    handH: '#ffe5cc',
    handD: '#b88560',
    pauldronM: '#0284c7',
    pauldronH: '#7dd3fc',
    pauldronD: '#e2e8f0',
    pauldronW: '#ffffff',
    pauldronBack: '#0369a1',
    legM: '#074066',
    legH: '#0ea5e9',
    legD: '#042238',
    legBack: '#063252',
    robeHemTrim: '#e0f2fe',
    robeMoteA: '#67e8f9',
    robeMoteB: '#ffffff'
  },
  archmage_spire_robe: {
    silhouette: 'robe',
    bodyM: '#7f1d4a',
    bodyH: '#be185d',
    bodyD: '#3b0822',
    yokeM: '#b45309',
    yokeH: '#fde047',
    emblemA: '#d97706',
    emblemB: '#fef9c3',
    emblemShape: 'stole',
    beltM: '#500724',
    buckle: '#38bdf8',
    skirtM: '#66143a',
    skirtH: '#9d174d',
    skirtD: '#2e061a',
    armM: '#7f1d4a',
    armH: '#be185d',
    armD: '#3b0822',
    armBack: '#5e1336',
    defaultCuff: '#fde047',
    handM: '#f2cca8',
    handH: '#ffe5cc',
    handD: '#b88560',
    pauldronM: '#9d174d',
    pauldronH: '#f472b6',
    pauldronD: '#f59e0b',
    pauldronW: '#fef08a',
    pauldronBack: '#70143c',
    legM: '#4c0d2b',
    legH: '#831843',
    legD: '#290517',
    legBack: '#3b0921',
    robeHemTrim: '#fbbf24',
    robeMoteA: '#fb923c',
    robeMoteB: '#67e8f9'
  },
  meadowscout_jerkin: {
    silhouette: 'leather',
    bodyM: '#4d6b3b',
    bodyH: '#719655',
    bodyD: '#2a3d20',
    yokeM: '#8c6239',
    yokeH: '#b88754',
    emblemA: '#78502c',
    emblemB: '#d6b07a',
    emblemShape: 'bandolier',
    beltM: '#5c3a1e',
    buckle: '#e5b94c',
    skirtM: '#3d572e',
    skirtH: '#5b7d45',
    skirtD: '#223318',
    armM: '#6e4e2e',
    armH: '#997046',
    armD: '#3d2916',
    armBack: '#4c351e',
    defaultCuff: '#c29863',
    handM: '#f2cca8',
    handH: '#ffe5cc',
    handD: '#b88560',
    pauldronM: '#7a5632',
    pauldronH: '#a67b4d',
    pauldronD: '#4a311a',
    pauldronW: '#d6b07a',
    pauldronBack: '#593e23',
    legM: '#3d2c1e',
    legH: '#5e4530',
    legD: '#21170f',
    legBack: '#2e2116'
  },
  thornwood_ranger_brigandine: {
    silhouette: 'leather',
    bodyM: '#165b42',
    bodyH: '#278764',
    bodyD: '#0a3324',
    yokeM: '#64748b',
    yokeH: '#cbd5e1',
    emblemA: '#475569',
    emblemB: '#fbbf24',
    emblemShape: 'bandolier',
    beltM: '#3f2e1e',
    buckle: '#fbbf24',
    skirtM: '#114734',
    skirtH: '#1f6e52',
    skirtD: '#08291d',
    armM: '#1d6b4f',
    armH: '#349974',
    armD: '#0d3b2b',
    armBack: '#134d38',
    defaultCuff: '#94a3b8',
    handM: '#f2cca8',
    handH: '#ffe5cc',
    handD: '#b88560',
    pauldronM: '#475569',
    pauldronH: '#94a3b8',
    pauldronD: '#1e293b',
    pauldronW: '#e2e8f0',
    pauldronBack: '#334155',
    legM: '#263830',
    legH: '#3d574b',
    legD: '#131f1a',
    legBack: '#1c2b25'
  },
  windrider_marksman_brigandine: {
    silhouette: 'leather',
    bodyM: '#155e75',
    bodyH: '#22a3bf',
    bodyD: '#083344',
    yokeM: '#475569',
    yokeH: '#bae6fd',
    emblemA: '#0ea5e9',
    emblemB: '#e0f2fe',
    emblemShape: 'bandolier',
    beltM: '#1e293b',
    buckle: '#67e8f9',
    skirtM: '#0e485c',
    skirtH: '#1d7e99',
    skirtD: '#062633',
    armM: '#1a6c85',
    armH: '#38bdf8',
    armD: '#0a3a4a',
    armBack: '#104e61',
    defaultCuff: '#67e8f9',
    handM: '#f2cca8',
    handH: '#ffe5cc',
    handD: '#b88560',
    pauldronM: '#334155',
    pauldronH: '#7dd3fc',
    pauldronD: '#0f172a',
    pauldronW: '#e0f2fe',
    pauldronBack: '#1e293b',
    legM: '#1e3a4c',
    legH: '#335c75',
    legD: '#0f1f29',
    legBack: '#162b38'
  },
  cinderstalker_vest: {
    silhouette: 'leather',
    bodyM: '#382524',
    bodyH: '#5c3c39',
    bodyD: '#1c1110',
    yokeM: '#9a3412',
    yokeH: '#fb923c',
    emblemA: '#c2410c',
    emblemB: '#fde047',
    emblemShape: 'bandolier',
    beltM: '#291a19',
    buckle: '#fb923c',
    skirtM: '#2b1b1a',
    skirtH: '#4a2e2c',
    skirtD: '#140c0c',
    armM: '#452b29',
    armH: '#734540',
    armD: '#211312',
    armBack: '#301d1c',
    defaultCuff: '#fb923c',
    handM: '#f2cca8',
    handH: '#ffe5cc',
    handD: '#b88560',
    pauldronM: '#7c2d12',
    pauldronH: '#fb923c',
    pauldronD: '#431407',
    pauldronW: '#fde047',
    pauldronBack: '#5c210e',
    legM: '#291d1d',
    legH: '#473232',
    legD: '#140e0e',
    legBack: '#1f1515'
  },
  valiant_bastion_plate: {
    silhouette: 'plate',
    bodyM: '#2b4c8c',
    bodyH: '#60a5fa',
    bodyD: '#172554',
    yokeM: '#d97706',
    yokeH: '#fef08a',
    emblemA: '#f59e0b',
    emblemB: '#fef9c3',
    emblemShape: 'chevron',
    beltM: '#1e293b',
    buckle: '#fde047',
    skirtM: '#233f75',
    skirtH: '#4f83d1',
    skirtD: '#131f45',
    armM: '#3b64ad',
    armH: '#93c5fd',
    armD: '#1e3a8a',
    armBack: '#26437a',
    defaultCuff: '#fde047',
    handM: '#60a5fa',
    handH: '#dbeafe',
    handD: '#1e3a8a',
    pauldronM: '#3b64ad',
    pauldronH: '#93c5fd',
    pauldronD: '#d97706',
    pauldronW: '#fef08a',
    pauldronBack: '#26437a',
    legM: '#1e3a6e',
    legH: '#3b64ad',
    legD: '#101d3b',
    legBack: '#172c54'
  }
};

function getGloveCuffColor(gloves: string | undefined): string | null {
  if (!gloves) return null;
  switch (gloves) {
    case 'starfall_training_gloves':
      return '#b47b44';
    case 'leather_bracers':
      return '#854d0e';
    case 'boarhide_bracers':
      return '#d97706';
    case 'woodsman_grips':
      return '#6ee787';
    case 'oak_rune_wraps':
      return '#c084fc';
    case 'wolf_fang_gloves':
      return '#cbd5e1';
    case 'cutthroat_gloves':
      return '#dc2626';
    case 'smelter_gauntlets':
      return '#f97316';
    case 'runescribe_gloves':
      return '#a78bfa';
    case 'crypt_gauntlets':
      return '#f59e0b';
    case 'astral_gloves':
      return '#7dd3fc';
    case 'vanguard_gauntlets':
      return '#fde047';
    case 'dune_gauntlets':
      return '#fbbf24';
    case 'frostguard_gauntlets':
      return '#67e8f9';
    case 'sanctuary_gauntlets':
      return '#38bdf8';
    case 'caldera_cinder_gauntlets':
      return '#fb923c';
    case 'bakers_hearth_mitts':
      return '#f3d8a7';
    case 'carved_oak_war_grip':
      return '#b45309';
    case 'heartwood_master_grip':
      return '#4ade80';
    case 'bronze_archer_bracers':
      return '#d97706';
    case 'wolfhide_gauntlets':
      return '#94a3b8';
    case 'hexweave_grasp':
      return '#a3e635';
    case 'siegebreaker_gauntlets':
      return '#ef4444';
    case 'leysilk_scholar_gloves':
      return '#2dd4bf';
    case 'astral_weaver_wraps':
      return '#a78bfa';
    case 'archmage_spire_gloves':
      return '#f472b6';
    case 'thornwood_ranger_bracers':
      return '#10b981';
    case 'windrider_marksman_bracers':
      return '#67e8f9';
    case 'valiant_bastion_gauntlets':
      return '#fde047';
    case 'barrow_silk_gloves':
      return '#c084fc';
    case 'foundry_artificer_gloves':
      return '#f59e0b';
    case 'slag_juggernaut_gauntlets':
      return '#f97316';
    default:
      return '#e5b94c';
  }
}

function isCalderaArmor(armor: string | undefined): boolean {
  return Boolean(armor && (armor.includes('caldera') || armor.includes('obsidian') || armor.includes('magma')));
}

function isFloatingMageRobe(classId: ClassId, armor: string | undefined): boolean {
  if (classId !== 'wizard' || !armor) return false;
  const spec = ARMOR_VISUAL_SPECS[armor];
  if (spec) {
    // Wizards float in all robes & class-adapted combat armors (everything except civilian vests & chef aprons!)
    return spec.silhouette !== 'apron' && spec.silhouette !== 'vest';
  }
  return Boolean(
    armor === 'initiate_robe' ||
      armor === 'warden_plate' ||
      isCalderaArmor(armor) ||
      armor.includes('robe') ||
      armor.includes('vestment') ||
      armor.includes('mantle') ||
      armor.includes('shroud') ||
      armor.includes('glacier')
  );
}

function getArmorStyle(
  classId: ClassId,
  armor: string | undefined,
  gloves: string | undefined,
  outline: string
): ArmorStyle {
  const customCuff = getGloveCuffColor(gloves);

  if (isCalderaArmor(armor)) {
    if (classId === 'wizard') {
      return {
        armM: '#33253b',
        armH: '#63466e',
        armD: '#1a1121',
        armBack: '#24182b',
        cuff: customCuff ?? '#fb923c',
        handM: '#f2cca8',
        handH: '#ffe5cc',
        handD: '#b88560',
        pauldronM: '#c2410c',
        pauldronH: '#fdba74',
        pauldronD: '#7c2d12',
        pauldronW: '#fef08a',
        pauldronBack: '#9a3412',
        outline
      };
    }
    if (classId === 'ranger') {
      return {
        armM: '#3b2e33',
        armH: '#6b535c',
        armD: '#1f171a',
        armBack: '#2b2024',
        cuff: customCuff ?? '#f59e0b',
        handM: '#fef3c7',
        handH: '#ffffff',
        handD: '#b5845d',
        pauldronM: '#9a3412',
        pauldronH: '#fb923c',
        pauldronD: '#431407',
        pauldronW: '#fde047',
        pauldronBack: '#7c2d12',
        outline
      };
    }
    return {
      armM: '#2d2b38',
      armH: '#545066',
      armD: '#17151f',
      armBack: '#201e29',
      cuff: customCuff ?? '#fb923c',
      handM: '#474357',
      handH: '#fde047',
      handD: '#17151f',
      pauldronM: '#b45309',
      pauldronH: '#fde047',
      pauldronD: '#7c2d12',
      pauldronW: '#fffbeb',
      pauldronBack: '#92400e',
      outline
    };
  }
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
      handM: classId === 'wizard' ? '#f2cca8' : classId === 'ranger' ? '#fef3c7' : '#4f5770',
      handH: classId === 'wizard' ? '#ffe5cc' : classId === 'ranger' ? '#ffffff' : '#fae084',
      handD: classId === 'wizard' || classId === 'ranger' ? '#b88560' : '#1d202b',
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
  const spec = armor ? ARMOR_VISUAL_SPECS[armor] : undefined;
  if (spec) {
    const adaptSharedHands = (spec.silhouette === 'plate' || spec.silhouette === 'hauberk') && classId !== 'knight';
    return {
      armM: adaptSharedHands ? spec.bodyM : spec.armM,
      armH: adaptSharedHands ? spec.bodyH : spec.armH,
      armD: adaptSharedHands ? spec.bodyD : spec.armD,
      armBack: adaptSharedHands ? shadeHex(spec.bodyM, 0.78) : spec.armBack,
      cuff: customCuff ?? spec.defaultCuff,
      handM: adaptSharedHands ? (classId === 'ranger' ? '#fef3c7' : '#f2cca8') : spec.handM,
      handH: adaptSharedHands ? (classId === 'ranger' ? '#ffffff' : '#ffe5cc') : spec.handH,
      handD: adaptSharedHands ? '#b88560' : spec.handD,
      pauldronM: spec.pauldronM,
      pauldronH: spec.pauldronH,
      pauldronD: spec.pauldronD,
      pauldronW: spec.pauldronW,
      pauldronBack: spec.pauldronBack,
      outline
    };
  }
  return {
    armM: '#ded4c0',
    armH: '#f5efe2',
    armD: '#b0a088',
    armBack: '#c7bba3',
    cuff: customCuff ?? '#b0a088',
    handM: '#f2caa4',
    handH: '#ffe7ce',
    handD: '#c28c63',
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
  const d = style.pauldronD ?? shadeHex(m, 0.65);
  const seam = shadeHex(d, 0.72);
  const ix = Math.round(x);
  const iy = Math.round(y);
  // Sculpted rounded dome pauldron with tinted material seam (applyPixelOutline handles outer ink)
  px(ctx, ix, iy + 1, seam, 6, 4);
  px(ctx, ix + 1, iy, seam, 4, 5);
  px(ctx, ix + 1, iy + 1, m, 4, 3);
  px(ctx, ix + 1, iy + 1, h, 3, 1);
  px(ctx, ix + 1, iy + 2, h, 1, 1);
  px(ctx, ix + 4, iy + 2, d, 1, 2);
  px(ctx, ix + 1, iy + 3, d, 4, 1);
  if (front && style.pauldronW) {
    px(ctx, ix + 2, iy + 1, style.pauldronW, 1, 1);
  }
}

/**
 * Draws an athletic, smoothly shaded 2-segment pixel-art leg (4px thigh -> knee -> tapered 3px shin -> fitted boot)
 * whose sole locks flush to `soleY` (grounded baseline = row 43 inside the 48x48 sprite) with top-left world
 * daylight shading and crisp continuous silhouettes during both walking and wide combat stances!
 */
function drawArticulatedLeg(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  kneeX: number,
  kneeY: number,
  bootX: number,
  soleY: number,
  isNear: boolean,
  bootMode: 'flat' | 'pushoff' | 'lifted' | 'front' | 'back',
  pal: {
    legM: string;
    legH: string;
    legD: string;
    legBack: string;
    kneeTrim: string | null;
    bootM: string;
    bootH: string;
    bootD: string;
    bootCuff: string | null;
    outline: string;
  }
): void {
  const fill = isNear ? pal.legM : pal.legBack;
  const hi = isNear ? pal.legH : null;
  const dark = pal.legD;
  const ankleY = soleY - 2;

  // Continuous row-by-row interpolated leg column (4px thigh tapering gently to 3px ankle — outer 1px ink handled by applyPixelOutline!)
  const yStart = Math.round(hipY);
  const yEnd = Math.max(yStart + 2, Math.round(ankleY));
  const yKnee = Math.max(yStart + 1, Math.min(yEnd - 1, Math.round(kneeY)));
  for (let y = yStart; y <= yEnd; y++) {
    let lx: number;
    if (y <= yKnee) {
      const t = (y - yStart) / Math.max(1, yKnee - yStart);
      lx = Math.round(hipX + (kneeX - hipX) * t);
    } else {
      const t = (y - yKnee) / Math.max(1, yEnd - yKnee);
      lx = Math.round(kneeX + (bootX - kneeX) * t);
    }
    const isLowerShin = y > yKnee + 1;
    const legW = isLowerShin ? 3 : 4;
    const drawX = isLowerShin ? lx + 1 : lx;
    px(ctx, drawX, y, fill, legW, 1);
    if (hi && bootMode !== 'back') {
      px(ctx, drawX, y, hi, 1, 1);
    }
    px(ctx, drawX + legW - 1, y, dark, 1, 1);
    // Subtle knee-fold crease just below knee joint on front/side legs
    if (y === yKnee + 1 && bootMode !== 'back') {
      px(ctx, drawX + 1, y, dark, Math.max(1, legW - 2), 1);
    }
  }

  // Crisp metallic/leather knee guard highlight on near leg (front/side views only)
  if (isNear && pal.kneeTrim && bootMode !== 'back') {
    px(ctx, Math.round(kneeX), yKnee, pal.kneeTrim, 3, 2);
    px(ctx, Math.round(kneeX), yKnee, shadeHex(pal.kneeTrim, 1.18), 2, 1);
  }

  // Fitted grounded boot anchored cleanly at soleY (bottom pixel = soleY; sleek silhouette instead of oversized clown shoes!)
  const bFill = isNear ? pal.bootM : shadeHex(pal.bootM, 0.78);
  const bHi = isNear ? pal.bootH : shadeHex(pal.bootH, 0.74);
  const bDark = pal.bootD;
  const bootTopY = soleY - 2;

  if (bootMode === 'front') {
    // Symmetrical South-facing fitted boot with sunlit toe cap & crisp grounded sole
    px(ctx, bootX, bootTopY, bFill, 4, 3);
    px(ctx, bootX, bootTopY, bHi, 2, 1);
    px(ctx, bootX + 3, bootTopY, bDark, 1, 3);
    px(ctx, bootX, soleY, bDark, 4, 1);
    if (pal.bootCuff) {
      px(ctx, bootX, bootTopY, pal.bootCuff, 4, 1);
    }
  } else if (bootMode === 'back') {
    // Symmetrical North-facing rear heel & grounded sole
    px(ctx, bootX, bootTopY, bFill, 4, 3);
    px(ctx, bootX + 3, bootTopY, bDark, 1, 3);
    px(ctx, bootX, soleY - 1, bDark, 4, 2);
    if (pal.bootCuff) {
      px(ctx, bootX, bootTopY, pal.bootCuff, 4, 1);
    }
  } else if (bootMode === 'pushoff') {
    // Trailing push-off boot: heel lifts 1px while front toe presses firmly down onto soleY
    px(ctx, bootX, bootTopY - 1, bFill, 4, 3);
    px(ctx, bootX, bootTopY - 1, bHi, 2, 1);
    px(ctx, bootX + 3, soleY - 1, bFill, 2, 2);
    px(ctx, bootX + 2, soleY, bDark, 3, 1);
    if (isNear && pal.bootCuff) {
      px(ctx, bootX, bootTopY - 1, pal.bootCuff, 3, 1);
    }
  } else if (bootMode === 'lifted') {
    // Mid-swing lifted boot with sleek forward toe & clean air underneath
    px(ctx, bootX, bootTopY, bFill, 4, 2);
    px(ctx, bootX, bootTopY, bHi, 2, 1);
    px(ctx, bootX + 3, bootTopY + 1, bFill, 2, 2);
    px(ctx, bootX + 2, soleY, bDark, 3, 1);
    if (isNear && pal.bootCuff) {
      px(ctx, bootX, bootTopY, pal.bootCuff, 3, 1);
    }
  } else {
    // Flat planted heroic boot with sleek 1px tapered forward toe locked flush onto soleY
    px(ctx, bootX, bootTopY, bFill, 4, 3);
    px(ctx, bootX + 4, bootTopY + 1, bFill, 1, 2);
    px(ctx, bootX, bootTopY, bHi, 2, 1);
    px(ctx, bootX + 4, bootTopY + 1, bHi, 1, 1);
    px(ctx, bootX, soleY, bDark, 5, 1);
    if (isNear && pal.bootCuff) {
      px(ctx, bootX, bootTopY, pal.bootCuff, 4, 1);
    }
  }
}

function resolveBootPalette(
  boots: string | undefined,
  armor: string | undefined
): { bootM: string; bootH: string; bootD: string; bootCuff: string | null } {
  let bootM: string = OAK_WOOD.dark;
  let bootH: string = OAK_WOOD.mid;
  let bootD: string = OAK_WOOD.deep;
  let bootCuff: string | null = armor === 'scout_jerkin' ? '#eab844' : null;
  switch (boots) {
    case 'caldera_magma_greaves':
      bootM = '#36262e';
      bootH = '#fb923c';
      bootD = '#1a1116';
      bootCuff = '#fde047';
      break;
    case 'strider_boots':
      bootM = '#45664e';
      bootH = '#fde047';
      bootD = '#2a4030';
      bootCuff = '#fde047';
      break;
    case 'bronze_traveler_boots':
      bootM = '#8f5929';
      bootH = '#d99552';
      bootD = '#4f2f12';
      bootCuff = '#d99552';
      break;
    case 'bronze_bulwark_greaves':
      bootM = '#c96f1d';
      bootH = '#f5b041';
      bootD = '#78350f';
      bootCuff = '#cbd5e1';
      break;
    case 'heartland_ward_greaves':
      bootM = '#7c4422';
      bootH = '#f5b041';
      bootD = '#4a2713';
      bootCuff = '#f1f5f9';
      break;
    case 'slime_spongy_boots':
      bootM = '#3fa85c';
      bootH = '#86efac';
      bootD = '#1f6332';
      bootCuff = '#bef264';
      break;
    case 'wolf_stride_boots':
      bootM = '#5e564e';
      bootH = '#9e958b';
      bootD = '#332e29';
      bootCuff = '#e2e8f0';
      break;
    case 'briarstalker_boots':
      bootM = '#2b3d2e';
      bootH = '#527357';
      bootD = '#162118';
      bootCuff = '#eab308';
      break;
    case 'vanguard_greaves':
      bootM = '#c7a44a';
      bootH = '#fff3b0';
      bootD = '#755a14';
      bootCuff = '#dc2626';
      break;
    case 'dune_strider_boots':
      bootM = '#b57b3c';
      bootH = '#f5d08a';
      bootD = '#694118';
      bootCuff = '#fef08a';
      break;
    case 'frostguard_boots':
      bootM = '#6ba3c4';
      bootH = '#d8f3ff';
      bootD = '#325a75';
      bootCuff = '#67e8f9';
      break;
    case 'ashen_warboots':
      bootM = '#3b3538';
      bootH = '#786c72';
      bootD = '#1a1618';
      bootCuff = '#fb923c';
      break;
    case 'mithril_ranger_sabatons':
      bootM = '#4f6d9a';
      bootH = '#93c5fd';
      bootD = '#1e3a5f';
      bootCuff = '#cbd5e1';
      break;
    case 'boarhide_warboots':
      bootM = '#7c4a26';
      bootH = '#b87642';
      bootD = '#42230f';
      bootCuff = '#d97706';
      break;
    case 'wayfarer_stride_boots':
      bootM = '#0f766e';
      bootH = '#34d399';
      bootD = '#064e3b';
      bootCuff = '#fef3c7';
      break;
    case 'ironfang_vanguard_greaves':
      bootM = '#475569';
      bootH = '#94a3b8';
      bootD = '#1e293b';
      bootCuff = '#dc2626';
      break;
    case 'timberland_stalker_treads':
      bootM = '#2d4a22';
      bootH = '#65a30d';
      bootD = '#1a2e14';
      bootCuff = '#d97706';
      break;
    case 'barrowbound_greaves':
      bootM = '#3b2e5a';
      bootH = '#7dd3fc';
      bootD = '#1e1633';
      bootCuff = '#7dd3fc';
      break;
    case 'starthread_novice_slippers':
      bootM = '#254f9c';
      bootH = '#60a5fa';
      bootD = '#142954';
      bootCuff = '#fde047';
      break;
    case 'leysilk_scholar_slippers':
      bootM = '#0f766e';
      bootH = '#2dd4bf';
      bootD = '#083a36';
      bootCuff = '#e2e8f0';
      break;
    case 'astral_weaver_boots':
      bootM = '#5b21b6';
      bootH = '#a78bfa';
      bootD = '#2e1065';
      bootCuff = '#fbbf24';
      break;
    case 'archmage_spire_boots':
      bootM = '#7f1d4a';
      bootH = '#f472b6';
      bootD = '#3b0822';
      bootCuff = '#67e8f9';
      break;
    case 'meadowscout_treads':
      bootM = '#6e4e2e';
      bootH = '#a67b4d';
      bootD = '#382515';
      bootCuff = '#719655';
      break;
    case 'thornwood_ranger_boots':
      bootM = '#165b42';
      bootH = '#349974';
      bootD = '#0a2e21';
      bootCuff = '#cbd5e1';
      break;
    case 'windrider_marksman_boots':
      bootM = '#155e75';
      bootH = '#38bdf8';
      bootD = '#083344';
      bootCuff = '#67e8f9';
      break;
    case 'cinderstalker_treads':
      bootM = '#382524';
      bootH = '#7c2d12';
      bootD = '#1c1110';
      bootCuff = '#fb923c';
      break;
    case 'valiant_bastion_greaves':
      bootM = '#2b4c8c';
      bootH = '#93c5fd';
      bootD = '#172554';
      bootCuff = '#fde047';
      break;
    case 'frontier_tracker_boots':
      bootM = '#3f6212';
      bootH = '#84cc16';
      bootD = '#1a2e05';
      bootCuff = '#f59e0b';
      break;
    case 'vanguard_sentinel_greaves':
      bootM = '#334155';
      bootH = '#94a3b8';
      bootD = '#0f172a';
      bootCuff = '#ef4444';
      break;
    case 'cinderstep_boots':
      bootM = '#44403c';
      bootH = '#a8a29e';
      bootD = '#1c1917';
      bootCuff = '#fb923c';
      break;
    default:
      if (boots && (boots.includes('magma') || boots.includes('caldera'))) {
        bootM = '#36262e';
        bootH = '#fb923c';
        bootD = '#1a1116';
        bootCuff = '#fde047';
      }
      break;
  }
  return { bootM, bootH, bootD, bootCuff };
}

/**
 * Draws clean, anatomically natural levitating legs for a Wizard hovering without a robe
 * (e.g., unarmored tunic, civilian vest, or apron). Legs stay anchored to the pelvis so
 * vertical levitation surges (like `mage_channel`) lift the entire body cleanly without stretching!
 */
function drawWizardHoverLegs(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  pose: CharacterPose,
  pm: PoseMetrics,
  pal: {
    legM: string;
    legH: string;
    legD: string;
    legBack: string;
    bootM: string;
    bootH: string;
    bootD: string;
    bootCuff: string | null;
  }
): void {
  const y0 = cy + 11; // Tucked 1px beneath torso hem for zero waist gap
  const isFloatAlt = pose === 'float1' || pose === 'mage_cast_r' || pose === 'mage_burst_cast';
  const drawHoverBoot = (
    bx: number,
    by: number,
    isNear: boolean,
    mode: 'front' | 'back' | 'side'
  ): void => {
    const bFill = isNear ? pal.bootM : shadeHex(pal.bootM, 0.78);
    const bHi = isNear ? pal.bootH : shadeHex(pal.bootH, 0.74);
    const bDark = pal.bootD;
    if (mode === 'side') {
      // Relaxed downward-angled hovering boot with sleek forward toe
      px(ctx, bx, by, bFill, 3, 1);
      if (pal.bootCuff) px(ctx, bx, by, isNear ? pal.bootCuff : shadeHex(pal.bootCuff, 0.78), 3, 1);
      px(ctx, bx, by + 1, bFill, 4, 1);
      px(ctx, bx + 2, by + 1, bHi, 2, 1);
      px(ctx, bx + 1, by + 2, bDark, 3, 1);
    } else {
      // Tapered, gently pointed downward hanging boot for front/back views
      px(ctx, bx, by, bFill, 3, 2);
      if (mode === 'front') px(ctx, bx, by, bHi, 1, 2);
      px(ctx, bx + 2, by, bDark, 1, 2);
      if (pal.bootCuff) px(ctx, bx, by, isNear ? pal.bootCuff : shadeHex(pal.bootCuff, 0.78), 3, 1);
      px(ctx, bx, by + 2, bDark, 3, 1);
    }
  };

  const isFrontHover = Boolean(pm.isFrontView || pm.isBackView || pose === 'mage_channel');
  if (isFrontHover) {
    const mode = pm.isBackView ? 'back' : 'front';
    const showHi = !pm.isBackView;
    // Left hovering leg: smoothly tapered thigh -> calf -> gently extended hanging boot
    for (let i = 0; i < 6; i++) {
      const w = i < 3 ? 4 : 3;
      const x = cx - 4;
      px(ctx, x, y0 + i, pal.legM, w, 1);
      if (showHi) px(ctx, x, y0 + i, pal.legH, 1, 1);
      px(ctx, x + w - 1, y0 + i, pal.legD, 1, 1);
    }
    drawHoverBoot(cx - 4, y0 + 6, true, mode);

    // Right hovering leg: relaxed 1px higher floating tuck for weightless poise
    for (let i = 0; i < 5; i++) {
      const w = i < 3 ? 4 : 3;
      const x = i < 3 ? cx : cx + 1;
      px(ctx, x, y0 + i, pal.legM, w, 1);
      if (showHi) px(ctx, x, y0 + i, pal.legH, 1, 1);
      px(ctx, x + w - 1, y0 + i, pal.legD, 1, 1);
    }
    drawHoverBoot(cx + 1, y0 + 5, true, mode);
  } else if (pm.isFrontDiag || pm.isBackDiag) {
    const mode = pm.isBackDiag ? 'back' : 'side';
    // Far (trailing) leg hanging smoothly beneath far hip
    for (let i = 0; i < 6; i++) {
      const x = cx - 4;
      px(ctx, x, y0 + i, pal.legBack, 3, 1);
      px(ctx, x + 2, y0 + i, pal.legD, 1, 1);
    }
    drawHoverBoot(cx - 4, y0 + 6, false, mode);

    // Near (leading) leg with soft natural forward knee poise & 1px higher hovering boot
    const nearXs = [cx, cx, cx + 1, cx + 1, cx];
    const nearWs = [4, 4, 3, 3, 3];
    for (let i = 0; i < nearXs.length; i++) {
      const x = nearXs[i];
      const w = nearWs[i];
      px(ctx, x, y0 + i, pal.legM, w, 1);
      if (!pm.isBackDiag) px(ctx, x, y0 + i, pal.legH, 1, 1);
      px(ctx, x + w - 1, y0 + i, pal.legD, 1, 1);
    }
    drawHoverBoot(cx, y0 + 5, true, mode);
  } else {
    // True side profile (facing RIGHT +x):
    // Clean separation between softly trailing far leg and naturally forward-bent near hovering leg!
    const farXs = [cx - 4, cx - 4, cx - 4, cx - 5, cx - 5, cx - 5];
    for (let i = 0; i < farXs.length; i++) {
      const x = farXs[i];
      px(ctx, x, y0 + i, pal.legBack, 3, 1);
      px(ctx, x + 2, y0 + i, pal.legD, 1, 1);
    }
    drawHoverBoot(cx - 5, y0 + 6, false, 'side');

    // Near (leading) leg: hip -> natural forward bent knee (+1px) -> clean shin -> hovering boot 1px higher
    const nearXs = [cx - 1, cx - 1, cx, cx, cx - 1];
    const nearWs = [4, 4, 3, 3, 3];
    for (let i = 0; i < nearXs.length; i++) {
      const x = nearXs[i];
      const w = nearWs[i];
      px(ctx, x, y0 + i, pal.legM, w, 1);
      px(ctx, x + w - 1, y0 + i, pal.legH, 1, 1);
      px(ctx, x, y0 + i, pal.legD, 1, 1);
    }
    drawHoverBoot(cx - 1, y0 + 5, true, 'side');
  }

  // Subtle glowing levitation motes pulsing vertically beneath the floating soles (zero left-right drift)
  const moteY = y0 + 11;
  px(ctx, cx - 3, moteY + (isFloatAlt ? 1 : 0), '#38bdf8', 2, 1);
  px(ctx, cx + 2, moteY + (isFloatAlt ? 0 : 1), '#fef08a', 2, 1);
  if (pose === 'mage_channel' || pose === 'mage_burst_cast') {
    px(ctx, cx - 1, moteY, '#ffffff', 2, 1);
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
  outline: string,
  aimDeg: number | null = null,
  isAimingWeapon = true
): void {
  const pm = getPoseMetrics(pose, aimDeg, isAimingWeapon);
  const hipY = cy + 12;
  const GROUND_SOLE_Y = 43;
  const { bootM, bootH, bootD, bootCuff } = resolveBootPalette(boots, armor);

  // Wizard in any mage robe / class-adapted combat armor levitates smoothly with a waist-locked
  // A-line robe skirt, continuous stole embroidery, sleek peeking boot tips & arcane hover motes
  // with ZERO left-right shifting across float, walk, or cast frames!
  if (isFloatingMageRobe(classId, armor)) {
    const volcanic = isCalderaArmor(armor);
    const isWarden = armor === 'warden_plate';
    const isInitiate = armor === 'initiate_robe';
    const spec = armor ? ARMOR_VISUAL_SPECS[armor] : undefined;
    const robeM = volcanic ? '#33253b' : isWarden ? '#2b2e3d' : (spec?.bodyM ?? '#2d62a3');
    const robeH = volcanic ? '#63466e' : isWarden ? '#505875' : (spec?.bodyH ?? '#5596e6');
    const robeD = volcanic ? '#1a1121' : isWarden ? '#191b26' : (spec?.bodyD ?? '#1b3d69');
    const robeEdge = shadeHex(robeM, 0.84);
    const hemTrim = volcanic ? '#fb923c' : isWarden ? '#f5c44d' : (spec?.robeHemTrim ?? spec?.yokeH ?? spec?.buckle ?? '#f5d269');
    const hemGlint = shadeHex(hemTrim, 1.24);
    const moteA = volcanic ? '#fb923c' : isWarden ? '#ea580c' : (spec?.robeMoteA ?? spec?.buckle ?? '#38bdf8');
    const moteB = volcanic ? '#fde047' : isWarden ? '#fde047' : (spec?.robeMoteB ?? spec?.emblemB ?? '#fef08a');
    const stoleA = volcanic
      ? '#c2410c'
      : isWarden
        ? '#b45309'
        : isInitiate
          ? WARM_BRASS.lit
          : (spec?.emblemA ?? spec?.yokeM ?? null);
    const stoleB = volcanic
      ? '#fde047'
      : isWarden
        ? '#fde047'
        : isInitiate
          ? '#fffbeb'
          : (spec?.emblemB ?? spec?.yokeH ?? null);

    const isCardinalFB = Boolean(pm.isFrontView || pm.isBackView || pose === 'mage_channel');
    const isBackFacing = Boolean(pm.isBackView || pm.isBackDiag);
    const isSideProfile =
      !pm.isFrontView &&
      !pm.isBackView &&
      !pm.isFrontDiag &&
      !pm.isBackDiag &&
      !pm.isAttackPose &&
      !isFishingPose(pose) &&
      !isSkillingPose(pose);
    const tw = pm.isFrontDiag ? pm.twist + 1 : isSideProfile ? 2 : pm.twist;

    // Lock the top of the skirt 1:1 to drawSculptedTorsoShell's tapered waist span (zero disconnect, zero L/R shift!)
    const waistX = isSideProfile ? cx - 4 : cx - 5;
    const waistW = isSideProfile ? 8 : 10;
    const isCastSurge = pose === 'mage_channel' || pose === 'mage_burst_cast';
    const isFloatAlt = pose === 'float1' || pose === 'mage_cast_r' || pose === 'mage_burst_cast';

    for (let i = 0; i < 10; i++) {
      const y = cy + 10 + i;
      const aFlare = i < 2 ? 0 : 1;
      const surgeFlare = isCastSurge && i >= 5 ? 1 : 0;
      const rowL = waistX - aFlare - surgeFlare;
      const rowR = waistX + waistW - 1 + aFlare + surgeFlare;
      const rowW = rowR - rowL + 1;

      if (i === 9) {
        // Ornate embroidered hem band with calm centered shimmer (no horizontal drift)
        px(ctx, rowL, y, hemTrim, rowW, 1);
        const glintX = rowL + 2;
        if (glintX + 1 <= rowR - 1) {
          px(ctx, glintX, y, isFloatAlt ? hemGlint : shadeHex(hemTrim, 1.12), 2, 1);
        }
      } else {
        px(ctx, rowL, y, robeM, rowW, 1);
        px(ctx, rowL, y, robeEdge, 1, 1);
        const hiW = Math.max(2, Math.floor(rowW * 0.26));
        px(ctx, rowL + 1, y, robeH, hiW, 1);
        if (i >= 3 && rowW >= 9) {
          // Subtle inner vertical cloth fold pleat
          px(ctx, rowR - 3, y, robeD, 1, 1);
        }
        px(ctx, rowR - 1, y, robeD, 2, 1);

        // Continuous embroidered front stole flowing unbroken from belt down to hem
        if (!isBackFacing && stoleA && stoleB) {
          const stoleW = isSideProfile ? 2 : 3;
          const sx = Math.max(rowL + 1, Math.min(rowR - stoleW, cx - 1 + tw));
          px(ctx, sx, y, stoleA, stoleW, 1);
          const coreX = Math.max(sx, Math.min(sx + stoleW - 1, cx + tw));
          px(ctx, coreX, y, stoleB, 1, 1);
        }
      }
    }

    // Sleek, view-accurate peeking slipper/boot tips for EVERY equipped boot (no blocky detached boxes!)
    if (boots) {
      const tipY = cy + 20;
      const drawSlipperTip = (tx: number, isNear: boolean): void => {
        const fill = isNear ? bootM : shadeHex(bootM, 0.78);
        const hi = isNear ? bootH : shadeHex(bootH, 0.74);
        px(ctx, tx, tipY, fill, 3, 1);
        if (!pm.isBackView) px(ctx, tx, tipY, hi, 1, 1);
        if (bootCuff && isNear) px(ctx, tx + 2, tipY, bootCuff, 1, 1);
        px(ctx, tx, tipY + 1, bootD, 3, 1);
      };
      if (isCardinalFB) {
        drawSlipperTip(cx - 4, true);
        drawSlipperTip(cx + 1, true);
      } else if (pm.isFrontDiag || pm.isBackDiag) {
        drawSlipperTip(cx - 4, false);
        drawSlipperTip(cx, true);
      } else {
        drawSlipperTip(cx - 3, false);
        drawSlipperTip(cx, true);
      }
    }

    // Crisp hover motes pulsing vertically below the hem & boot outline (zero left-right drift)
    const moteY = boots ? cy + 24 : cy + 22;
    px(ctx, cx - 4, moteY + (isFloatAlt ? 1 : 0), moteA, 2, 1);
    px(ctx, cx + 2, moteY + (isFloatAlt ? 0 : 1), moteB, 2, 1);
    if (isCastSurge) {
      px(ctx, cx - 1, moteY, '#ffffff', 2, 1);
    }
    return;
  }

  // Leg palette follows equipped chest armor across all armor tiers (defaults to deep slate-indigo traveler trousers!)
  let legM = '#4e5b70';
  let legH = '#6f809c';
  let legD = '#313a4a';
  let legBack = '#3d4759';
  let kneeTrim: string | null = null;
  if (isCalderaArmor(armor)) {
    legM = '#2d2b38';
    legH = '#545066';
    legD = '#17151f';
    legBack = '#1f1d28';
    kneeTrim = '#fb923c';
  } else if (armor === 'squire_hauberk') {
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
  } else if (armor && ARMOR_VISUAL_SPECS[armor]) {
    const spec = ARMOR_VISUAL_SPECS[armor];
    legM = spec.legM;
    legH = spec.legH;
    legD = spec.legD;
    legBack = spec.legBack;
    kneeTrim = classId === 'ranger' ? null : (spec.kneeTrim ?? null);
  }

  const legPal = { legM, legH, legD, legBack, kneeTrim, bootM, bootH, bootD, bootCuff, outline };

  // Hovering Wizard without a robe (unarmored / vest / apron): render graceful weightless hovering legs
  // anchored to the pelvis instead of stiff ground-planted split legs!
  const isWizardHoverPose =
    classId === 'wizard' &&
    !isFishingPose(pose) &&
    !isSkillingPose(pose) &&
    (pose === 'idle' ||
      pose === 'float0' ||
      pose === 'float1' ||
      pose === 'mage_gather' ||
      pose === 'mage_cast_l' ||
      pose === 'mage_cast_r' ||
      pose === 'mage_burst_cast' ||
      pose === 'mage_channel' ||
      pose === 'sheath_reach');
  if (isWizardHoverPose) {
    drawWizardHoverLegs(ctx, cx, cy, pose, pm, legPal);
    return;
  }

  // Dedicated grounded Front (South) & Back (North) 8-frame walking and combat leg choreography!
  if (pm.isFrontView || pm.isBackView) {
    const fbBoot: 'front' | 'back' = pm.isBackView ? 'back' : 'front';
    if (pm.isLeap) {
      drawArticulatedLeg(ctx, cx - 5, hipY - 1, cx - 6, hipY + 2, cx - 6, hipY + 6, true, fbBoot, legPal);
      drawArticulatedLeg(ctx, cx + 1, hipY - 2, cx + 2, hipY + 1, cx + 2, hipY + 5, true, fbBoot, legPal);
    } else if (pm.isKneel || pm.isDeepPoke || pm.isWideLunge || pm.isCrouch || pose === 'windup_fore') {
      const stagger = pm.isDeepPoke || pm.isWideLunge ? 1 : 0;
      drawArticulatedLeg(ctx, cx - 5, hipY, cx - 6, hipY + 3, cx - 6, GROUND_SOLE_Y - stagger, !pm.isBackView, fbBoot, legPal);
      drawArticulatedLeg(ctx, cx + 1, hipY, cx + 2, hipY + 3, cx + 2, GROUND_SOLE_Y, true, fbBoot, legPal);
    } else if (pose === 'strideL') {
      drawArticulatedLeg(ctx, cx - 5, hipY, cx - 5, hipY + 3, cx - 5, GROUND_SOLE_Y, true, fbBoot, legPal);
      drawArticulatedLeg(ctx, cx + 1, hipY, cx + 1, hipY + 3, cx + 1, GROUND_SOLE_Y - 1, false, fbBoot, legPal);
    } else if (pose === 'downL') {
      drawArticulatedLeg(ctx, cx - 5, hipY, cx - 5, hipY + 3, cx - 5, GROUND_SOLE_Y, true, fbBoot, legPal);
      drawArticulatedLeg(ctx, cx + 1, hipY, cx + 1, hipY + 2, cx + 1, GROUND_SOLE_Y - 2, false, fbBoot, legPal);
    } else if (pose === 'passL' || pose === 'pass') {
      drawArticulatedLeg(ctx, cx - 5, hipY, cx - 5, hipY + 3, cx - 5, GROUND_SOLE_Y, true, fbBoot, legPal);
      drawArticulatedLeg(ctx, cx + 1, hipY, cx + 1, hipY + 3, cx + 1, GROUND_SOLE_Y - 1, false, fbBoot, legPal);
    } else if (pose === 'highL') {
      drawArticulatedLeg(ctx, cx - 5, hipY, cx - 5, hipY + 3, cx - 5, GROUND_SOLE_Y - 1, true, fbBoot, legPal);
      drawArticulatedLeg(ctx, cx + 1, hipY, cx + 1, hipY + 3, cx + 1, GROUND_SOLE_Y, true, fbBoot, legPal);
    } else if (pose === 'strideR') {
      drawArticulatedLeg(ctx, cx - 5, hipY, cx - 5, hipY + 3, cx - 5, GROUND_SOLE_Y - 1, false, fbBoot, legPal);
      drawArticulatedLeg(ctx, cx + 1, hipY, cx + 1, hipY + 3, cx + 1, GROUND_SOLE_Y, true, fbBoot, legPal);
    } else if (pose === 'downR') {
      drawArticulatedLeg(ctx, cx - 5, hipY, cx - 5, hipY + 2, cx - 5, GROUND_SOLE_Y - 2, false, fbBoot, legPal);
      drawArticulatedLeg(ctx, cx + 1, hipY, cx + 1, hipY + 3, cx + 1, GROUND_SOLE_Y, true, fbBoot, legPal);
    } else if (pose === 'passR') {
      drawArticulatedLeg(ctx, cx - 5, hipY, cx - 5, hipY + 3, cx - 5, GROUND_SOLE_Y - 1, false, fbBoot, legPal);
      drawArticulatedLeg(ctx, cx + 1, hipY, cx + 1, hipY + 3, cx + 1, GROUND_SOLE_Y, true, fbBoot, legPal);
    } else if (pose === 'highR') {
      drawArticulatedLeg(ctx, cx - 5, hipY, cx - 5, hipY + 3, cx - 5, GROUND_SOLE_Y, true, fbBoot, legPal);
      drawArticulatedLeg(ctx, cx + 1, hipY, cx + 1, hipY + 3, cx + 1, GROUND_SOLE_Y - 1, true, fbBoot, legPal);
    } else {
      drawArticulatedLeg(ctx, cx - 5, hipY, cx - 5, hipY + 3, cx - 5, GROUND_SOLE_Y, true, fbBoot, legPal);
      drawArticulatedLeg(ctx, cx + 1, hipY, cx + 1, hipY + 3, cx + 1, GROUND_SOLE_Y, true, fbBoot, legPal);
    }
    return;
  }

  // Dedicated 3/4 Diagonal (SE/SW down_diag & NE/NW up_diag) grounded 8-frame walking stride!
  // Keeps left/right hips cleanly separated on the 3/4 pelvis (cx - 4 & cx) with a natural
  // foreshortened depth stride (+/-1px horizontal, 1-2px vertical foot lift) — zero K-slanted splay!
  if (
    (pm.isFrontDiag || pm.isBackDiag) &&
    !pm.isLeap &&
    !pm.isKneel &&
    !pm.isDeepPoke &&
    !pm.isWideLunge &&
    !pm.isCrouch &&
    pose !== 'windup_fore'
  ) {
    const isNE = Boolean(pm.isBackDiag);
    const footStyle: 'front' | 'back' = isNE ? 'back' : 'front';
    const leadY = isNE ? GROUND_SOLE_Y - 1 : GROUND_SOLE_Y;
    const trailY = isNE ? GROUND_SOLE_Y : GROUND_SOLE_Y - 1;
    if (pose === 'strideL') {
      // Far leg steps forward cleanly; near leg trails behind in depth (lifted 1px)
      drawArticulatedLeg(ctx, cx - 4, hipY, cx - 3, hipY + 3, cx - 3, leadY, false, footStyle, legPal);
      drawArticulatedLeg(ctx, cx, hipY, cx, hipY + 3, cx - 1, trailY - 1, true, footStyle, legPal);
    } else if (pose === 'downL') {
      // Far leg plants weight firmly; near leg lifts knee passing upright
      drawArticulatedLeg(ctx, cx - 4, hipY, cx - 4, hipY + 3, cx - 4, leadY, false, footStyle, legPal);
      drawArticulatedLeg(ctx, cx, hipY, cx, hipY + 2, cx, GROUND_SOLE_Y - 2, true, footStyle, legPal);
    } else if (pose === 'passL' || pose === 'pass') {
      drawArticulatedLeg(ctx, cx - 4, hipY, cx - 4, hipY + 3, cx - 4, GROUND_SOLE_Y, false, footStyle, legPal);
      drawArticulatedLeg(ctx, cx, hipY, cx, hipY + 2, cx, GROUND_SOLE_Y - 1, true, footStyle, legPal);
    } else if (pose === 'highL') {
      // Near leg reaches smoothly forward (+1px); far leg begins push-off (-1px)
      drawArticulatedLeg(ctx, cx - 4, hipY, cx - 4, hipY + 3, cx - 5, trailY, false, footStyle, legPal);
      drawArticulatedLeg(ctx, cx, hipY, cx + 1, hipY + 2, cx + 1, leadY - 1, true, footStyle, legPal);
    } else if (pose === 'strideR') {
      // Near leg plants forward (+1px); far leg trails naturally behind (-1px)
      drawArticulatedLeg(ctx, cx - 4, hipY, cx - 4, hipY + 3, cx - 5, trailY - 1, false, footStyle, legPal);
      drawArticulatedLeg(ctx, cx, hipY, cx + 1, hipY + 3, cx + 1, leadY, true, footStyle, legPal);
    } else if (pose === 'downR') {
      // Near leg plants weight firmly; far leg lifts knee passing upright
      drawArticulatedLeg(ctx, cx - 4, hipY, cx - 4, hipY + 2, cx - 4, GROUND_SOLE_Y - 2, false, footStyle, legPal);
      drawArticulatedLeg(ctx, cx, hipY, cx, hipY + 3, cx, leadY, true, footStyle, legPal);
    } else if (pose === 'passR') {
      drawArticulatedLeg(ctx, cx - 4, hipY, cx - 4, hipY + 2, cx - 4, GROUND_SOLE_Y - 1, false, footStyle, legPal);
      drawArticulatedLeg(ctx, cx, hipY, cx, hipY + 3, cx, GROUND_SOLE_Y, true, footStyle, legPal);
    } else if (pose === 'highR') {
      // Far leg reaches smoothly forward (+1px); near leg begins push-off (-1px)
      drawArticulatedLeg(ctx, cx - 4, hipY, cx - 3, hipY + 2, cx - 3, leadY - 1, false, footStyle, legPal);
      drawArticulatedLeg(ctx, cx, hipY, cx, hipY + 3, cx - 1, trailY, true, footStyle, legPal);
    } else {
      // Natural upright 3/4 diagonal standing idle aligned directly beneath the pelvis
      drawArticulatedLeg(ctx, cx - 4, hipY, cx - 4, hipY + 3, cx - 4, trailY, false, footStyle, legPal);
      drawArticulatedLeg(ctx, cx, hipY, cx, hipY + 3, cx, leadY, true, footStyle, legPal);
    }
    return;
  }

  if (pm.isLeap) {
    // Airborne wide tucked knees for Crushing Bonk / Holy Smite leap!
    drawArticulatedLeg(ctx, cx - 6, hipY - 1, cx - 8, hipY + 2, cx - 10, hipY + 7, false, 'lifted', legPal);
    drawArticulatedLeg(ctx, cx + 1, hipY - 2, cx + 5, hipY + 1, cx + 3, hipY + 6, true, 'flat', legPal);
  } else if (pm.isKneel) {
    // Grounded heroic knee-drop stance for Circle Plunge, Bonk Slam, & Bowman Focus!
    drawArticulatedLeg(ctx, cx - 6, hipY + 1, cx - 9, GROUND_SOLE_Y - 2, cx - 13, GROUND_SOLE_Y, false, 'pushoff', legPal);
    drawArticulatedLeg(ctx, cx + 2, hipY, cx + 6, hipY + 2, cx + 6, GROUND_SOLE_Y, true, 'flat', legPal);
  } else if (pm.isDeepPoke) {
    // Full explosive fencer thrust lunge with wide planted warrior base!
    drawArticulatedLeg(ctx, cx - 6, hipY + 1, cx - 10, hipY + 4, cx - 14, GROUND_SOLE_Y, false, 'pushoff', legPal);
    drawArticulatedLeg(ctx, cx + 2, hipY, cx + 6, hipY + 3, cx + 8, GROUND_SOLE_Y, true, 'flat', legPal);
  } else if (pm.isWideLunge) {
    // Wide, steady warrior lunge / sword follow-through / archery brace stance!
    drawArticulatedLeg(ctx, cx - 6, hipY, cx - 9, hipY + 3, cx - 11, GROUND_SOLE_Y, false, 'flat', legPal);
    drawArticulatedLeg(ctx, cx + 1, hipY, cx + 5, hipY + 3, cx + 6, GROUND_SOLE_Y, true, 'flat', legPal);
  } else if (pm.isCrouch || pose === 'windup_fore') {
    // Wide braced coiled combat stance (both knees loaded, sturdy base locked onto the earth!)
    drawArticulatedLeg(ctx, cx - 6, hipY, cx - 8, hipY + 3, cx - 9, GROUND_SOLE_Y, false, 'flat', legPal);
    drawArticulatedLeg(ctx, cx + 1, hipY, cx + 4, hipY + 3, cx + 4, GROUND_SOLE_Y, true, 'flat', legPal);
  } else if (pose === 'strideL') {
    drawArticulatedLeg(ctx, cx - 2, hipY, cx, hipY + 3, cx + 2, GROUND_SOLE_Y, false, 'flat', legPal);
    drawArticulatedLeg(ctx, cx - 2, hipY, cx - 4, hipY + 3, cx - 5, GROUND_SOLE_Y, true, 'pushoff', legPal);
  } else if (pose === 'downL') {
    drawArticulatedLeg(ctx, cx - 2, hipY, cx - 1, hipY + 3, cx + 1, GROUND_SOLE_Y, false, 'flat', legPal);
    drawArticulatedLeg(ctx, cx - 2, hipY, cx - 3, hipY + 2, cx - 4, GROUND_SOLE_Y - 1, true, 'lifted', legPal);
  } else if (pose === 'passL' || pose === 'pass') {
    drawArticulatedLeg(ctx, cx - 2, hipY, cx - 2, hipY + 3, cx - 2, GROUND_SOLE_Y, false, 'flat', legPal);
    drawArticulatedLeg(ctx, cx - 2, hipY, cx - 1, hipY + 2, cx - 3, GROUND_SOLE_Y - 2, true, 'lifted', legPal);
  } else if (pose === 'highL') {
    drawArticulatedLeg(ctx, cx - 2, hipY, cx - 3, hipY + 3, cx - 4, GROUND_SOLE_Y, false, 'pushoff', legPal);
    drawArticulatedLeg(ctx, cx - 2, hipY, cx, hipY + 2, cx + 1, GROUND_SOLE_Y - 1, true, 'lifted', legPal);
  } else if (pose === 'strideR') {
    drawArticulatedLeg(ctx, cx - 2, hipY, cx - 4, hipY + 3, cx - 5, GROUND_SOLE_Y, false, 'pushoff', legPal);
    drawArticulatedLeg(ctx, cx - 2, hipY, cx, hipY + 3, cx + 2, GROUND_SOLE_Y, true, 'flat', legPal);
  } else if (pose === 'downR') {
    drawArticulatedLeg(ctx, cx - 2, hipY, cx - 3, hipY + 2, cx - 4, GROUND_SOLE_Y - 1, false, 'lifted', legPal);
    drawArticulatedLeg(ctx, cx - 2, hipY, cx - 1, hipY + 3, cx + 1, GROUND_SOLE_Y, true, 'flat', legPal);
  } else if (pose === 'passR') {
    drawArticulatedLeg(ctx, cx - 2, hipY, cx - 1, hipY + 2, cx - 3, GROUND_SOLE_Y - 2, false, 'lifted', legPal);
    drawArticulatedLeg(ctx, cx - 2, hipY, cx - 2, hipY + 3, cx - 2, GROUND_SOLE_Y, true, 'flat', legPal);
  } else if (pose === 'highR') {
    drawArticulatedLeg(ctx, cx - 2, hipY, cx, hipY + 2, cx + 1, GROUND_SOLE_Y - 1, false, 'lifted', legPal);
    drawArticulatedLeg(ctx, cx - 2, hipY, cx - 3, hipY + 3, cx - 4, GROUND_SOLE_Y, true, 'pushoff', legPal);
  } else {
    // Natural relaxed side-profile standing stance centered directly beneath the profile pelvis!
    drawArticulatedLeg(ctx, cx - 3, hipY, cx - 2, hipY + 3, cx - 1, GROUND_SOLE_Y - 1, false, 'flat', legPal);
    drawArticulatedLeg(ctx, cx - 3, hipY, cx - 4, hipY + 3, cx - 4, GROUND_SOLE_Y, true, 'flat', legPal);
  }
}

function drawBackArm(
  ctx: CanvasRenderingContext2D,
  pose: CharacterPose,
  shBX: number,
  shY: number,
  style: ArmorStyle,
  isBowHero: boolean,
  magicColor = '#7dd3fc',
  aimDeg: number | null = null,
  isAimingWeapon = true,
  weaponsSheathed = false
): void {
  const o = style.outline;
  if (
    !weaponsSheathed &&
    isBowHero &&
    (pose === 'bow_draw' || pose === 'bow_release' || pose === 'focus_stance' || (isAimingWeapon && aimDeg !== null))
  ) {
    // Drawn on top after bowstring for unmistakable 360-degree archery silhouette!
    return;
  }
  const isFrontSouth = aimDeg !== null && aimDeg >= 60;
  const isCardinalFB = aimDeg !== null && Math.abs(aimDeg) >= 60;

  // Clean, compact, pixel-locked offhand choreography for Fishing (1:1 synced with getFishingHandAnchor!)
  if (isFishingPose(pose)) {
    const a = getFishingHandAnchor(pose);
    const ox = Math.round(a.offHx);
    const oy = Math.round(a.offHy);
    const midX = Math.round((shBX + ox) * 0.5);
    const midY = Math.round((shY + oy) * 0.5 + (pose === 'fish_cast_fwd' || pose === 'fish_bag_stow' ? 1 : 0));
    const armFill = pose === 'fish_cast_back' || pose === 'fish_cast_fwd' ? style.armBack : style.armM;
    box(ctx, shBX - 2, shY - 1, 4, 4, armFill, style.armH, style.armD, o);
    box(ctx, midX - 2, midY - 2, 4, 4, armFill, style.armH, style.armD, o);
    box(ctx, ox - 2, oy - 2, 4, 4, style.handM, style.handH, style.handD, o);
    return;
  }
  if (isSkillingPose(pose)) {
    const a = getSkillingHandAnchor(pose);
    const ox = Math.round(a.offHx);
    const oy = Math.round(a.offHy);
    const midX = Math.round((shBX + ox) * 0.5);
    const midY = Math.round((shY + oy) * 0.5);
    const armFill = pose === 'skill_chop_windup' || pose === 'skill_mine_raise' ? style.armBack : style.armM;
    box(ctx, shBX - 2, shY - 1, 4, 4, armFill, style.armH, style.armD, o);
    box(ctx, midX - 2, midY - 2, 4, 4, armFill, style.armH, style.armD, o);
    box(ctx, ox - 2, oy - 2, 4, 4, style.handM, style.handH, style.handD, o);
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
  // Active counter-balance offhand/shield recoil during sword swings & thrusts!
  if (pose === 'slash_mid_fore' || pose === 'slash_fore' || pose === 'slash_mid_back') {
    box(ctx, shBX - 4, shY + 1, 5, 4, style.armBack, null, style.armD, o);
    box(ctx, shBX - 7, shY + 3, 5, 4, style.armBack, null, style.armD, o);
    box(ctx, shBX - 8, shY + 4, 4, 4, style.handM, style.handH, style.handD, o);
    return;
  }
  if (pose === 'slash_back') {
    box(ctx, shBX - 4, shY + 2, 5, 4, style.armBack, null, style.armD, o);
    box(ctx, shBX - 7, shY + 5, 5, 4, style.armBack, null, style.armD, o);
    box(ctx, shBX - 8, shY + 6, 4, 4, style.handM, style.handH, style.handD, o);
    return;
  }
  if (pose === 'poke_thrust') {
    // Full fencer counter-balance: back arm flung cleanly behind shoulder!
    box(ctx, shBX - 5, shY + 1, 6, 4, style.armBack, null, style.armD, o);
    box(ctx, shBX - 9, shY, 5, 4, style.armBack, null, style.armD, o);
    box(ctx, shBX - 10, shY, 4, 4, style.handM, style.handH, style.handD, o);
    return;
  }
  if (pose === 'punch_windup') {
    // Boxer's coiled guard: lead fist raised up in front of chin!
    box(ctx, shBX + 1, shY, 5, 4, style.armBack, style.armH, style.armD, o);
    box(ctx, shBX + 4, shY - 3, 4, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shBX + 5, shY - 5, 4, 4, style.handM, style.handH, style.handD, o);
    return;
  }
  if (pose === 'punch_jab') {
    // Crisp snapping lead-hand left jab shooting straight forward!
    if (isFrontSouth) {
      box(ctx, shBX - 1, shY + 2, 4, 6, style.armM, style.armH, style.armD, o);
      box(ctx, shBX - 1, shY + 7, 4, 5, style.armM, style.armH, style.armD, o);
      box(ctx, shBX - 1, shY + 10, 4, 4, style.handM, style.handH, style.handD, o);
      px(ctx, shBX, shY + 11, '#fff7ed', 2, 1);
      return;
    }
    box(ctx, shBX + 1, shY - 1, 6, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shBX + 7, shY - 1, 6, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shBX + 12, shY - 2, 5, 5, style.handM, style.handH, style.handD, o);
    px(ctx, shBX + 15, shY - 1, '#fff7ed', 1, 3);
    return;
  }
  if (pose === 'punch_cross' || pose === 'punch_uppercut') {
    // Lead hand snapped back tight to cheek for boxer guard/torque while rear arm throws power shot!
    box(ctx, shBX - 2, shY + 1, 5, 4, style.armBack, null, style.armD, o);
    box(ctx, shBX - 4, shY - 2, 4, 4, style.armBack, style.armH, style.armD, o);
    box(ctx, shBX - 3, shY - 4, 4, 4, style.handM, style.handH, style.handD, o);
    return;
  }
  if (pose === 'windup_fore' || pose === 'windup_back' || pose === 'poke_coil' || pose === 'block') {
    // Offhand/shield arm braced forward across chest for coil or guard!
    box(ctx, shBX - 1, shY + 1, 5, 5, style.armBack, style.armH, style.armD, o);
    box(ctx, shBX + 2, shY + 2, 5, 4, style.armBack, style.armH, style.armD, o);
    return;
  }
  // Expressive two-hand Wizard & Pyromancer spell choreography!
  if (pose === 'mage_gather') {
    // Free hand sweeps inward toward chest gathering a blazing spell core!
    box(ctx, shBX - 2, shY + 1, 5, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shBX + 2, shY + 1, 5, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shBX + 5, shY, 4, 4, style.handM, style.handH, style.handD, o);
    px(ctx, shBX + 7, shY - 1, magicColor, 4, 4);
    px(ctx, shBX + 8, shY, '#ffffff', 2, 2);
    return;
  }
  if (pose === 'mage_cast_l') {
    if (isFrontSouth) {
      box(ctx, shBX - 3, shY + 1, 4, 6, style.armM, style.armH, style.armD, o);
      box(ctx, shBX - 2, shY + 5, 4, 5, style.handM, style.handH, style.handD, o);
      px(ctx, shBX - 2, shY + 9, magicColor, 4, 4);
      px(ctx, shBX - 1, shY + 10, '#ffffff', 2, 2);
      return;
    }
    // Alternating free-hand spell sling: offhand reaches high & forward firing a spark bolt!
    box(ctx, shBX - 2, shY - 3, 5, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shBX + 1, shY - 6, 5, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shBX + 5, shY - 7, 4, 4, style.handM, style.handH, style.handD, o);
    px(ctx, shBX + 8, shY - 8, magicColor, 4, 4);
    px(ctx, shBX + 9, shY - 7, '#ffffff', 2, 2);
    return;
  }
  if (pose === 'mage_cast_r') {
    // Counter-weaving free hand lifted back behind shoulder tracing crackling runes!
    box(ctx, shBX - 4, shY - 3, 5, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shBX - 7, shY - 6, 5, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shBX - 8, shY - 8, 4, 4, style.handM, style.handH, style.handD, o);
    px(ctx, shBX - 9, shY - 10, magicColor, 3, 3);
    px(ctx, shBX - 8, shY - 9, '#ffffff', 1, 1);
    return;
  }
  if (pose === 'mage_burst_cast') {
    if (isFrontSouth) {
      box(ctx, shBX - 3, shY + 1, 4, 6, style.armM, style.armH, style.armD, o);
      box(ctx, shBX - 2, shY + 6, 4, 4, style.handM, style.handH, style.handD, o);
      px(ctx, shBX - 3, shY + 9, magicColor, 5, 5);
      px(ctx, shBX - 2, shY + 10, '#ffffff', 3, 3);
      return;
    }
    // Two-hand spell burst: free hand blasts forward-up with huge glowing arcane/fire flare!
    box(ctx, shBX - 1, shY - 3, 5, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shBX + 3, shY - 5, 6, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shBX + 7, shY - 6, 4, 4, style.handM, style.handH, style.handD, o);
    px(ctx, shBX + 9, shY - 8, magicColor, 5, 5);
    px(ctx, shBX + 10, shY - 7, '#ffffff', 3, 3);
    return;
  }
  if (pose === 'mage_channel') {
    // Commanding V-pose levitation channel: free arm raised straight skyward with blazing orb!
    box(ctx, shBX - 3, shY - 4, 4, 6, style.armM, style.armH, style.armD, o);
    box(ctx, shBX - 5, shY - 9, 4, 6, style.armM, style.armH, style.armD, o);
    box(ctx, shBX - 6, shY - 11, 4, 4, style.handM, style.handH, style.handD, o);
    px(ctx, shBX - 7, shY - 14, magicColor, 5, 4);
    px(ctx, shBX - 6, shY - 13, '#ffffff', 3, 2);
    return;
  }
  if (pose === 'spin_back') {
    box(ctx, shBX - 5, shY + 2, 6, 4, style.armBack, null, style.armD, o);
    return;
  }
  if (pose === 'aegis_draw' || pose === 'aegis_release') {
    // Shield arm locked squarely forward bracing the Aegis rim!
    box(ctx, shBX, shY, 5, 5, style.armBack, style.armH, style.armD, o);
    box(ctx, shBX + 3, shY + 1, 5, 4, style.armM, style.armH, style.armD, o);
    return;
  }
  if (pose === 'mend_kneel') {
    // Reverent healing prayer: free hand pressed gently to heart with warm emerald glow!
    box(ctx, shBX, shY + 2, 5, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shBX + 4, shY + 2, 5, 4, style.handM, style.handH, style.handD, o);
    px(ctx, shBX + 6, shY + 1, '#7be08a', 3, 3);
    px(ctx, shBX + 7, shY + 2, '#ffffff', 1, 1);
    return;
  }
  if (pose === 'taunt_bang') {
    // Shield shoved aggressively high & forward ready to be slammed!
    box(ctx, shBX + 1, shY - 2, 5, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shBX + 4, shY - 2, 5, 4, style.armM, style.armH, style.armD, o);
    return;
  }
  if (pose === 'war_cry_roar') {
    // Rallying back fist thrust back-up for commanding heroic silhouette!
    box(ctx, shBX - 4, shY - 2, 5, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shBX - 7, shY - 5, 4, 4, style.handM, style.handH, style.handD, o);
    return;
  }
  if (pose === 'smite_call') {
    // Both arms hoisted skyward calling heaven's judgment beam!
    box(ctx, shBX, shY - 6, 4, 7, style.armM, style.armH, style.armD, o);
    box(ctx, shBX + 2, shY - 11, 5, 6, style.armM, style.armH, style.armD, o);
    box(ctx, shBX + 4, shY - 12, 4, 4, style.handM, style.handH, style.handD, o);
    return;
  }
  if (pose === 'smite_strike') {
    // Two-handed driving judgment slam down-forward!
    box(ctx, shBX + 2, shY + 1, 5, 5, style.armBack, style.armH, style.armD, o);
    box(ctx, shBX + 6, shY + 4, 6, 4, style.armM, style.armH, style.armD, o);
    return;
  }
  if (pose === 'sanctuary_cross') {
    // Arms crossed solemnly over heart
    box(ctx, shBX + 1, shY + 1, 5, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shBX + 4, shY + 1, 5, 4, style.handM, style.handH, style.handD, o);
    return;
  }
  if (pose === 'sanctuary_wings') {
    // Arms thrown majestically wide open left & right as seraph wings unfurl!
    box(ctx, shBX - 5, shY - 2, 6, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shBX - 10, shY - 4, 6, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shBX - 12, shY - 5, 4, 4, style.handM, style.handH, style.handD, o);
    return;
  }
  if (pose === 'purify_lift') {
    // Left arm lifted straight skyward hoisting the overhead Sun-Mirror Aegis!
    box(ctx, shBX - 1, shY - 6, 4, 7, style.armM, style.armH, style.armD, o);
    box(ctx, shBX, shY - 11, 4, 6, style.armM, style.armH, style.armD, o);
    box(ctx, shBX + 1, shY - 13, 4, 4, style.handM, style.handH, style.handD, o);
    return;
  }
  if (pose === 'frenzy_crouch') {
    // Coiled rage hunch gripping weapon tightly across chest
    box(ctx, shBX + 1, shY + 2, 5, 4, style.armBack, null, style.armD, o);
    box(ctx, shBX + 4, shY + 3, 5, 4, style.handM, style.handH, style.handD, o);
    return;
  }
  if (pose === 'frenzy_roar') {
    // Savage berserker roar: back arm flung wide-high with crimson fist flare!
    box(ctx, shBX - 5, shY - 3, 6, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shBX - 9, shY - 7, 5, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shBX - 11, shY - 9, 4, 4, style.handM, style.handH, style.handD, o);
    px(ctx, shBX - 12, shY - 10, '#ef4444', 3, 3);
    px(ctx, shBX - 11, shY - 9, '#fef08a', 1, 1);
    return;
  }
  if (pose === 'whirl_spin_a') {
    // Counter-weight arm flung straight opposite horizontal for cyclone balance!
    box(ctx, shBX - 6, shY + 1, 7, 4, style.armBack, null, style.armD, o);
    box(ctx, shBX - 11, shY + 1, 5, 4, style.handM, style.handH, style.handD, o);
    return;
  }
  if (pose === 'whirl_spin_b') {
    box(ctx, shBX + 4, shY + 1, 6, 4, style.armBack, null, style.armD, o);
    return;
  }
  if (pose === 'rend_heave') {
    // Two-handed primal heave: offhand reaches high behind shoulder onto the massive grip!
    box(ctx, shBX - 2, shY - 5, 5, 6, style.armBack, style.armH, style.armD, o);
    box(ctx, shBX - 4, shY - 10, 5, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shBX - 3, shY - 12, 4, 4, style.handM, style.handH, style.handD, o);
    return;
  }
  if (pose === 'rend_rip') {
    // Two-handed ground-tearing follow-through driving deep forward-low!
    box(ctx, shBX + 2, shY + 2, 5, 5, style.armBack, null, style.armD, o);
    box(ctx, shBX + 6, shY + 5, 6, 4, style.armM, style.armH, style.armD, o);
    return;
  }

  // Symmetrical North/South walking left-arm swing (8-phase smooth vertical bob opposite left leg!)
  if (isCardinalFB) {
    const walkDy =
      pose === 'strideL' || pose === 'downL'
        ? 1
        : pose === 'strideR' || pose === 'downR'
          ? -1
          : 0;
    px(ctx, shBX - 2, shY + 1 + walkDy, style.armM, 3, 5);
    px(ctx, shBX - 2, shY + 1 + walkDy, style.armH, 1, 4);
    px(ctx, shBX, shY + 1 + walkDy, style.armD, 1, 5);
    px(ctx, shBX - 2, shY + 5 + walkDy, style.cuff, 3, 1);
    px(ctx, shBX - 2, shY + 6 + walkDy, style.handM, 3, 3);
    px(ctx, shBX - 2, shY + 6 + walkDy, style.handH, 1, 2);
    px(ctx, shBX, shY + 7 + walkDy, style.handD, 1, 2);
    return;
  }

  // Contralateral 8-frame anchored pendulum swing on rear arm (upper arm stays pinned at shoulder!)
  const walkBackShift =
    pose === 'downL'
      ? -3
      : pose === 'strideL' || pose === 'highR'
        ? -2
        : pose === 'downR'
          ? 3
          : pose === 'strideR' || pose === 'highL'
            ? 2
            : 0;
  const upperDx = Math.round(walkBackShift * 0.35);
  const handLift = Math.abs(walkBackShift) >= 2 ? -1 : 0;
  px(ctx, shBX - 1 + upperDx, shY + 1, style.armBack, 3, 5);
  px(ctx, shBX + 1 + upperDx, shY + 1, style.armD, 1, 5);
  px(ctx, shBX - 1 + walkBackShift, shY + 6 + handLift, style.handM, 3, 3);
  px(ctx, shBX - 1 + walkBackShift, shY + 6 + handLift, style.handH, 1, 1);
  px(ctx, shBX + 1 + walkBackShift, shY + 7 + handLift, style.handD, 1, 2);
}

function drawFrontWeaponArm(
  ctx: CanvasRenderingContext2D,
  pose: CharacterPose,
  shFX: number,
  shY: number,
  style: ArmorStyle,
  isBowHero: boolean,
  swordBob: number,
  aimDeg: number | null = null,
  cx = shFX - 5,
  cy = shY - 1,
  isAimingWeapon = true,
  weaponsSheathed = false
): { hx: number; hy: number } {
  const o = style.outline;

  // Quick reach behind shoulder while sheathing sword & shield back onto the hero's back!
  if (pose === 'sheath_reach') {
    if (aimDeg !== null && aimDeg <= -60) {
      box(ctx, shFX - 1, shY - 3, 4, 5, style.armM, style.armH, style.armD, o);
      box(ctx, shFX - 3, shY - 7, 4, 5, style.armM, style.armH, style.armD, o);
      box(ctx, shFX - 4, shY - 9, 4, 4, style.handM, style.handH, style.handD, o);
      return { hx: shFX - 2, hy: shY - 7 };
    }
    if (aimDeg !== null && aimDeg >= 60) {
      box(ctx, shFX - 1, shY - 2, 4, 5, style.armM, style.armH, style.armD, o);
      box(ctx, shFX, shY - 6, 4, 5, style.armM, style.armH, style.armD, o);
      box(ctx, shFX, shY - 8, 4, 4, style.handM, style.handH, style.handD, o);
      return { hx: shFX + 2, hy: shY - 6 };
    }
    box(ctx, shFX - 2, shY - 3, 5, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 5, shY - 7, 5, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 7, shY - 9, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX - 5, hy: shY - 7 };
  }

  // Clean, compact, pixel-locked main rod-hand choreography for Fishing (1:1 synced with getFishingHandAnchor!)
  if (isFishingPose(pose)) {
    const a = getFishingHandAnchor(pose);
    const hx = Math.round(a.rodHx);
    const hy = Math.round(a.rodHy);
    const midX = Math.round((shFX + hx) * 0.5);
    const midY = Math.round((shY + hy) * 0.5 + (pose === 'fish_draw_rod' || pose === 'fish_catch_hold' || pose === 'fish_bag_stow' ? 1 : 0));
    box(ctx, shFX - 2, shY - 1, 4, 4, style.armM, style.armH, style.armD, o);
    box(ctx, midX - 2, midY - 2, 4, 4, style.armM, style.armH, style.armD, o);
    box(ctx, hx - 2, hy - 2, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx, hy };
  }
  if (isSkillingPose(pose)) {
    const a = getSkillingHandAnchor(pose);
    const hx = Math.round(a.mainHx);
    const hy = Math.round(a.mainHy);
    const midX = Math.round((shFX + hx) * 0.5);
    const midY = Math.round((shY + hy) * 0.5);
    box(ctx, shFX - 2, shY - 1, 4, 4, style.armM, style.armH, style.armD, o);
    box(ctx, midX - 2, midY - 2, 4, 4, style.armM, style.armH, style.armD, o);
    box(ctx, hx - 2, hy - 2, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx, hy };
  }

  // High-contrast 16-way 360-degree archery bow-arm connecting shoulder directly to bow grip!
  if (
    !weaponsSheathed &&
    isBowHero &&
    (pose === 'bow_draw' ||
      pose === 'bow_release' ||
      pose === 'focus_stance' ||
      (isAimingWeapon && aimDeg !== null && !isNonDirectionalSpecialPose(pose)))
  ) {
    const effDeg = aimDeg ?? 0;
    if (effDeg === 0) {
      box(ctx, shFX - 1, shY, 6, 4, style.pauldronM ?? style.armM, style.pauldronH ?? style.armH, style.armD, o);
      box(ctx, shFX + 3, shY, 6, 4, style.armM, style.armH, style.armD, o);
      px(ctx, shFX + 6, shY + 1, style.cuff, 1, 2);
      box(ctx, shFX + 7, shY, 4, 4, style.handM, style.handH, style.handD, o);
      return { hx: shFX + 9, hy: shY + 2 };
    }
    const { bowX, bowY } = computeBowOrbit(cx, cy, effDeg);
    const midX = Math.round((shFX + bowX) * 0.5);
    const midY = Math.round((shY + bowY) * 0.5);
    box(ctx, shFX - 1, shY - 1, 5, 4, style.pauldronM ?? style.armM, style.pauldronH ?? style.armH, style.armD, o);
    box(ctx, midX - 2, midY - 2, 5, 4, style.armM, style.armH, style.armD, o);
    box(ctx, bowX - 2, bowY - 2, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: bowX, hy: bowY };
  }

  // Relaxed North/South walking & idle right arm:
  // - When weapons are sheathed: hangs mirror-symmetrically outside the right hip.
  // - When a weapon is drawn: bends slightly outward at waist level so the hilt, crossguard & upright blade
  //   sit cleanly clear of the torso, shoulder, and boots!
  if (
    (weaponsSheathed || !isAimingWeapon) &&
    aimDeg !== null &&
    Math.abs(aimDeg) >= 65 &&
    !isNonDirectionalSpecialPose(pose)
  ) {
    const walkDy =
      pose === 'strideL' || pose === 'downL'
        ? -1
        : pose === 'strideR' || pose === 'downR'
          ? 1
          : 0;
    if (!weaponsSheathed) {
      px(ctx, shFX, shY + 1 + walkDy, style.armM, 3, 4);
      px(ctx, shFX, shY + 1 + walkDy, style.armH, 1, 3);
      px(ctx, shFX + 2, shY + 1 + walkDy, style.armD, 1, 4);
      px(ctx, shFX + 1, shY + 4 + walkDy, style.armM, 3, 2);
      px(ctx, shFX + 1, shY + 5 + walkDy, style.cuff, 3, 1);
      px(ctx, shFX + 2, shY + 4 + walkDy, style.handM, 3, 3);
      px(ctx, shFX + 2, shY + 4 + walkDy, style.handH, 1, 2);
      px(ctx, shFX + 4, shY + 5 + walkDy, style.handD, 1, 2);
      return { hx: shFX + 3, hy: shY + 5 + walkDy };
    }
    px(ctx, shFX, shY + 1 + walkDy, style.armM, 3, 5);
    px(ctx, shFX, shY + 1 + walkDy, style.armH, 1, 4);
    px(ctx, shFX + 2, shY + 1 + walkDy, style.armD, 1, 5);
    px(ctx, shFX, shY + 5 + walkDy, style.cuff, 3, 1);
    px(ctx, shFX, shY + 6 + walkDy, style.handM, 3, 3);
    px(ctx, shFX, shY + 6 + walkDy, style.handH, 1, 2);
    px(ctx, shFX + 2, shY + 7 + walkDy, style.handD, 1, 2);
    return { hx: shFX + 1, hy: shY + 7 + walkDy };
  }

  // Relaxed East/West/Diagonal free-hand 8-frame anchored pendulum arm swing while weapons are stowed!
  if (weaponsSheathed && !isNonDirectionalSpecialPose(pose)) {
    const swingX =
      pose === 'downL'
        ? 3
        : pose === 'strideL' || pose === 'highR'
          ? 2
          : pose === 'downR'
            ? -3
            : pose === 'strideR' || pose === 'highL'
              ? -2
              : 0;
    const armLift = Math.abs(swingX) >= 2 ? -1 : 0;
    const upperDx = Math.round(swingX * 0.35);
    const armSeam = shadeHex(style.armD, 0.72);
    // Subtle dark-tinted sleeve edge separates arm cleanly from chest on side profile
    px(ctx, shFX - 2 + upperDx, shY + 1, armSeam, 1, 5);
    px(ctx, shFX - 1 + upperDx, shY + 1, style.armM, 3, 5);
    px(ctx, shFX - 1 + upperDx, shY + 1, style.armH, 1, 4);
    px(ctx, shFX + 1 + upperDx, shY + 1, style.armD, 1, 5);
    px(ctx, shFX - 1 + Math.round(swingX * 0.7), shY + 5 + armLift, style.cuff, 3, 1);
    px(ctx, shFX - 1 + swingX, shY + 6 + armLift, style.handM, 3, 3);
    px(ctx, shFX - 1 + swingX, shY + 6 + armLift, style.handH, 1, 2);
    px(ctx, shFX + 1 + swingX, shY + 7 + armLift, style.handD, 1, 2);
    return { hx: shFX + swingX, hy: shY + 8 + armLift };
  }

  // Straight/steep North (back-turned) directional melee & magic arm kinematics!
  if (isAimingWeapon && aimDeg !== null && aimDeg <= -60 && !isNonDirectionalSpecialPose(pose)) {
    if (pose === 'windup_fore' || pose === 'slash_back' || pose === 'aegis_draw' || pose === 'rend_heave') {
      box(ctx, cx - 7, shY - 4, 5, 5, style.armM, style.armH, style.armD, o);
      box(ctx, cx - 10, shY - 8, 4, 4, style.handM, style.handH, style.handD, o);
      return { hx: cx - 8, hy: shY - 6 };
    }
    if (
      pose === 'slash_fore' ||
      pose === 'windup_back' ||
      pose === 'aegis_release' ||
      pose === 'rend_rip' ||
      pose === 'bonk_slam' ||
      pose === 'smite_strike'
    ) {
      box(ctx, shFX, shY - 4, 5, 5, style.armM, style.armH, style.armD, o);
      box(ctx, shFX + 3, shY - 8, 4, 4, style.handM, style.handH, style.handD, o);
      return { hx: shFX + 5, hy: shY - 6 };
    }
    if (pose === 'bonk_leap') {
      box(ctx, shFX - 2, shY - 6, 4, 6, style.armM, style.armH, style.armD, o);
      box(ctx, cx - 2, shY - 11, 4, 4, style.handM, style.handH, style.handD, o);
      return { hx: cx, hy: shY - 9 };
    }
    if (pose === 'poke_coil') {
      // Deep coiled draw back by hip before shooting north!
      box(ctx, shFX - 1, shY + 1, 5, 5, style.armM, style.armH, style.armD, o);
      box(ctx, shFX - 1, shY + 2, 4, 4, style.handM, style.handH, style.handD, o);
      return { hx: shFX + 1, hy: shY + 2 };
    }
    if (pose === 'mage_gather') {
      box(ctx, shFX - 1, shY - 1, 5, 5, style.armM, style.armH, style.armD, o);
      box(ctx, shFX, shY - 3, 4, 4, style.handM, style.handH, style.handD, o);
      return { hx: shFX + 2, hy: shY - 1 };
    }
    if (pose === 'poke_thrust' || pose === 'punch_cross' || pose === 'punch_uppercut') {
      // Explosive deep north piercing lunge or bare-knuckle punch!
      const nx = aimDeg === -68 ? cx + 6 : cx + 2;
      box(ctx, shFX - 1, shY - 6, 4, 7, style.armM, style.armH, style.armD, o);
      box(ctx, Math.round((shFX + nx) * 0.5) - 2, shY - 11, 4, 6, style.armM, style.armH, style.armD, o);
      box(ctx, nx - 2, shY - 13, 4, 4, style.handM, style.handH, style.handD, o);
      return { hx: nx, hy: shY - 10 };
    }
    // Northward mid-cut / staff aim (tracks -68 and -90 smoothly!)
    const nx = aimDeg === -68 ? cx + 5 : cx + 2;
    box(ctx, shFX - 1, shY - 5, 4, 6, style.armM, style.armH, style.armD, o);
    box(ctx, Math.round((shFX + nx) * 0.5) - 2, shY - 9, 4, 5, style.armM, style.armH, style.armD, o);
    box(ctx, nx - 2, shY - 10, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: nx, hy: shY - 7 };
  }

  // Straight/steep South (front-facing) directional melee & magic arm kinematics!
  if (isAimingWeapon && aimDeg !== null && aimDeg >= 60 && !isNonDirectionalSpecialPose(pose)) {
    if (pose === 'windup_fore' || pose === 'slash_back' || pose === 'aegis_draw' || pose === 'rend_heave') {
      box(ctx, shFX, shY + 2, 5, 5, style.armM, style.armH, style.armD, o);
      box(ctx, shFX + 3, shY + 5, 4, 4, style.handM, style.handH, style.handD, o);
      return { hx: shFX + 5, hy: shY + 7 };
    }
    if (
      pose === 'slash_fore' ||
      pose === 'windup_back' ||
      pose === 'aegis_release' ||
      pose === 'rend_rip' ||
      pose === 'bonk_slam' ||
      pose === 'smite_strike'
    ) {
      box(ctx, cx - 7, shY + 2, 5, 5, style.armM, style.armH, style.armD, o);
      box(ctx, cx - 9, shY + 5, 4, 4, style.handM, style.handH, style.handD, o);
      return { hx: cx - 7, hy: shY + 7 };
    }
    if (pose === 'bonk_leap') {
      box(ctx, shFX - 1, shY - 6, 4, 7, style.armM, style.armH, style.armD, o);
      box(ctx, cx - 1, shY - 11, 4, 4, style.handM, style.handH, style.handD, o);
      return { hx: cx + 1, hy: shY - 9 };
    }
    if (pose === 'poke_coil' || pose === 'punch_windup' || pose === 'punch_jab') {
      // High coiled chest tuck / boxer guard ready to explode South!
      box(ctx, shFX - 2, shY - 1, 5, 5, style.armM, style.armH, style.armD, o);
      box(ctx, cx + 1, shY, 4, 4, style.handM, style.handH, style.handD, o);
      return { hx: cx + 2, hy: shY + 1 };
    }
    if (pose === 'mage_gather') {
      box(ctx, shFX - 2, shY + 1, 5, 5, style.armM, style.armH, style.armD, o);
      box(ctx, cx + 1, shY + 2, 4, 4, style.handM, style.handH, style.handD, o);
      return { hx: cx + 3, hy: shY + 4 };
    }
    if (pose === 'poke_thrust' || pose === 'punch_cross' || pose === 'punch_uppercut') {
      // Explosive deep south piercing lunge or power punch!
      const sx = aimDeg === 68 ? cx + 5 : cx + 1;
      box(ctx, shFX - 1, shY + 2, 4, 6, style.armM, style.armH, style.armD, o);
      box(ctx, Math.round((shFX + sx) * 0.5) - 2, shY + 7, 4, 6, style.armM, style.armH, style.armD, o);
      box(ctx, sx - 2, shY + 10, 4, 4, style.handM, style.handH, style.handD, o);
      return { hx: sx, hy: shY + 11 };
    }
    // Southward mid-cut / staff aim (tracks +68 and +90 smoothly!)
    const sx = aimDeg === 68 ? cx + 4 : cx + 1;
    box(ctx, shFX - 1, shY + 1, 4, 6, style.armM, style.armH, style.armD, o);
    box(ctx, Math.round((shFX + sx) * 0.5) - 2, shY + 5, 4, 6, style.armM, style.armH, style.armD, o);
    box(ctx, sx - 2, shY + 7, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: sx, hy: shY + 8 };
  }

  // Smooth vertical reach shift across -45, -22, 0, +22, +45 melee & magic attacks!
  const diagDy = aimDeg !== null ? Math.round(Math.sin((aimDeg * Math.PI) / 180) * 6) : 0;

  if (pose === 'punch_windup') {
    // Coiled rear fist chambered tight near cheek/ribs ready to explode forward!
    box(ctx, shFX - 3, shY + 1, 5, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 4, shY - 1, 5, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 2, shY - 3, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX, hy: shY - 1 };
  }
  if (pose === 'punch_jab') {
    // Rear fist held tight guarding chin while back/lead arm snaps the fast jab!
    box(ctx, shFX - 2, shY + 1, 5, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 1, shY - 2, 4, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shFX, shY - 4, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 2, hy: shY - 2 };
  }
  if (pose === 'punch_cross') {
    // Full torso-twisting straight rear-hand power cross punched out to maximum reach!
    box(ctx, shFX, shY + Math.round(diagDy * 0.4), 6, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 6, shY + diagDy, 7, 4, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 10, shY + 1 + diagDy, style.cuff, 1, 2);
    box(ctx, shFX + 12, shY - 1 + diagDy, 5, 5, style.handM, style.handH, style.handD, o);
    px(ctx, shFX + 16, shY + diagDy, '#fff7ed', 1, 3);
    return { hx: shFX + 14, hy: shY + 1 + diagDy };
  }
  if (pose === 'punch_uppercut') {
    // Explosive rising uppercut hook driving forward & upward past chin height!
    box(ctx, shFX + 1, shY + 1 + Math.round(diagDy * 0.3), 5, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 5, shY - 4 + Math.round(diagDy * 0.5), 5, 6, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 6, shY - 3 + Math.round(diagDy * 0.5), style.cuff, 2, 1);
    box(ctx, shFX + 7, shY - 9 + Math.round(diagDy * 0.6), 5, 5, style.handM, style.handH, style.handD, o);
    px(ctx, shFX + 8, shY - 9 + Math.round(diagDy * 0.6), '#fef08a', 3, 1);
    return { hx: shFX + 9, hy: shY - 7 + Math.round(diagDy * 0.6) };
  }

  if (pose === 'windup_fore') {
    // High behind-head coil with crisp bent elbow!
    box(ctx, shFX - 3, shY - 3, 5, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 6, shY - 7, 5, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 8, shY - 10, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX - 6, hy: shY - 8 };
  }
  if (pose === 'slash_mid_fore') {
    // Explosive full-reach horizontal/diagonal mid-cut extension!
    box(ctx, shFX, shY - 1 + Math.round(diagDy * 0.4), 6, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 5, shY - 2 + diagDy, 7, 4, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 9, shY - 1 + diagDy, style.cuff, 1, 2);
    box(ctx, shFX + 10, shY - 2 + diagDy, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 12, hy: shY + diagDy };
  }
  if (pose === 'slash_fore') {
    // Deep downward follow-through across the front knee!
    box(ctx, shFX, shY + 1 + Math.round(diagDy * 0.4), 6, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 4, shY + 4 + Math.round(diagDy * 0.6), 6, 4, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 7, shY + 5 + Math.round(diagDy * 0.6), style.cuff, 1, 2);
    box(ctx, shFX + 8, shY + 5 + Math.round(diagDy * 0.6), 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 10, hy: shY + 7 + Math.round(diagDy * 0.6) };
  }
  if (pose === 'windup_back') {
    // Clean low front-hip coil tucked ready to whip upward-forward! (No backward awkward bend!)
    box(ctx, shFX - 1, shY + 2, 4, 6, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 1, shY + 5, 5, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX, shY + 6, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 2, hy: shY + 8 };
  }
  if (pose === 'slash_mid_back') {
    // Snappy rising backhand full extension!
    box(ctx, shFX, shY + Math.round(diagDy * 0.4), 6, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 5, shY - 2 + diagDy, 7, 4, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 9, shY - 1 + diagDy, style.cuff, 1, 2);
    box(ctx, shFX + 10, shY - 2 + diagDy, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 12, hy: shY + diagDy };
  }
  if (pose === 'slash_back') {
    // High rising finish with sword lifted cleanly forward-up!
    box(ctx, shFX, shY - 3 + Math.round(diagDy * 0.4), 6, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 4, shY - 7 + Math.round(diagDy * 0.6), 5, 5, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 6, shY - 6 + Math.round(diagDy * 0.6), style.cuff, 1, 2);
    box(ctx, shFX + 7, shY - 9 + Math.round(diagDy * 0.6), 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 9, hy: shY - 7 + Math.round(diagDy * 0.6) };
  }
  if (pose === 'poke_coil') {
    // Deep spring-loaded fencer coil: elbow cocked far back behind ribs, hilt tucked tight to chest!
    box(ctx, shFX - 6, shY + 1, 5, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 8, shY + 3, 6, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 5, shY + 3, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX - 3, hy: shY + 5 };
  }
  if (pose === 'poke_thrust' || pose === 'spin_back') {
    // Ramrod-straight maximum-reach piercing lance extension!
    box(ctx, shFX, shY + 1 + Math.round(diagDy * 0.4), 6, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 6, shY + 1 + diagDy, 7, 4, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 10, shY + 2 + diagDy, style.cuff, 1, 2);
    box(ctx, shFX + 12, shY + 1 + diagDy, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 14, hy: shY + 3 + diagDy };
  }
  if (pose === 'bonk_leap') {
    box(ctx, shFX - 1, shY - 6, 4, 7, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 3, shY - 10, 5, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 4, shY - 11, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX - 2, hy: shY - 9 };
  }
  if (pose === 'bonk_slam') {
    box(ctx, shFX, shY + 1 + Math.round(diagDy * 0.4), 5, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 3, shY + 4 + Math.round(diagDy * 0.6), 6, 4, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 6, shY + 5 + Math.round(diagDy * 0.6), style.cuff, 1, 2);
    box(ctx, shFX + 7, shY + 5 + Math.round(diagDy * 0.6), 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 9, hy: shY + 7 + Math.round(diagDy * 0.6) };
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
  if (pose === 'mage_gather') {
    // Staff arm pulls diagonally back & tight, drawing arcane power inward!
    box(ctx, shFX - 2, shY + 1, 5, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 1, shY + 3, 5, 4, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 4, shY + 4, style.cuff, 1, 2);
    box(ctx, shFX + 4, shY + 2, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 6, hy: shY + 4 };
  }
  if (pose === 'mage_cast_l') {
    // Staff arm anchors back-low while free hand flings the spell forward!
    box(ctx, shFX - 2, shY + 2, 5, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 1, shY + 4, 5, 4, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 4, shY + 5, style.cuff, 1, 2);
    box(ctx, shFX + 5, shY + 4, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 7, hy: shY + 6 };
  }
  if (pose === 'mage_cast_r' || pose === 'mage_burst_cast') {
    // Full-reach dramatic staff thrust straight toward the enemy!
    box(ctx, shFX, shY - 1 + Math.round(diagDy * 0.4), 6, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 5, shY - 2 + diagDy, 6, 4, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 8, shY - 1 + diagDy, style.cuff, 1, 2);
    box(ctx, shFX + 9, shY - 2 + diagDy, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 11, hy: shY + diagDy };
  }
  if (pose === 'mage_channel') {
    // Commanding skyward lift hoisting the glowing staff overhead!
    box(ctx, shFX, shY - 4, 4, 6, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 2, shY - 8, 5, 5, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 4, shY - 7, style.cuff, 2, 1);
    box(ctx, shFX + 4, shY - 10, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 6, hy: shY - 8 };
  }
  if (pose === 'aegis_draw') {
    // Sword drawn high & back behind shoulder while shield stays braced forward!
    box(ctx, shFX - 3, shY - 2, 5, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 6, shY - 6, 5, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 8, shY - 8, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX - 6, hy: shY - 6 };
  }
  if (pose === 'aegis_release') {
    // Sweeping noble follow-through across the braced shield firing the golden wave!
    box(ctx, shFX, shY + 1 + Math.round(diagDy * 0.4), 6, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 5, shY + 3 + Math.round(diagDy * 0.6), 7, 4, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 9, shY + 4 + Math.round(diagDy * 0.6), style.cuff, 1, 2);
    box(ctx, shFX + 10, shY + 3 + Math.round(diagDy * 0.6), 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 12, hy: shY + 5 + Math.round(diagDy * 0.6) };
  }
  if (pose === 'mend_kneel') {
    // Right arm rests blade upright beside kneeling knee
    box(ctx, shFX - 1, shY + 2, 4, 6, style.armM, style.armH, style.armD, o);
    box(ctx, shFX, shY + 7, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 2, hy: shY + 9 };
  }
  if (pose === 'taunt_bang') {
    // Sword arm swings across body slamming blade flat onto the raised front shield!
    box(ctx, shFX - 2, shY, 5, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 6, shY + 1, 5, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 8, shY, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX - 6, hy: shY + 2 };
  }
  if (pose === 'war_cry_roar') {
    // Proud rallying sword hoist straight skyward!
    box(ctx, shFX, shY - 4, 4, 6, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 2, shY - 9, 4, 6, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 3, shY - 8, style.cuff, 2, 1);
    box(ctx, shFX + 2, shY - 12, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 4, hy: shY - 10 };
  }
  if (pose === 'smite_call') {
    // Both hands locked high above helm calling heavenly beam straight down!
    box(ctx, shFX - 1, shY - 6, 4, 7, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 3, shY - 11, 5, 6, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 4, shY - 12, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX - 2, hy: shY - 10 };
  }
  if (pose === 'smite_strike') {
    // Two-handed heavy downward divine judgment slam!
    box(ctx, shFX, shY + 1 + Math.round(diagDy * 0.4), 6, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 4, shY + 4 + Math.round(diagDy * 0.6), 6, 4, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 7, shY + 5 + Math.round(diagDy * 0.6), style.cuff, 1, 2);
    box(ctx, shFX + 8, shY + 5 + Math.round(diagDy * 0.6), 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 10, hy: shY + 7 + Math.round(diagDy * 0.6) };
  }
  if (pose === 'sanctuary_cross') {
    // Right arm crossed diagonally over heart beside shield
    box(ctx, shFX - 3, shY + 1, 5, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 6, shY + 2, 5, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX - 4, hy: shY + 4 };
  }
  if (pose === 'sanctuary_wings') {
    // Right arm flung majestically wide outward-up as golden seraph wings unfurl!
    box(ctx, shFX, shY - 2, 6, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 5, shY - 4, 6, 4, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 8, shY - 3, style.cuff, 1, 2);
    box(ctx, shFX + 9, shY - 5, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 11, hy: shY - 3 };
  }
  if (pose === 'purify_lift') {
    // Left arm lifts the overhead Sun-Mirror shield while right arm braces the sword cleanly down-side!
    box(ctx, shFX, shY + 1, 4, 6, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 2, shY + 4, 5, 4, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 4, shY + 5, style.cuff, 1, 2);
    box(ctx, shFX + 4, shY + 4, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 6, hy: shY + 6 };
  }
  if (pose === 'frenzy_crouch') {
    // Coiled hunched chest-grip before rage explodes!
    box(ctx, shFX - 2, shY + 2, 5, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 5, shY + 4, 5, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX - 3, hy: shY + 6 };
  }
  if (pose === 'frenzy_roar') {
    // Savage weapon arm flung wide-high in berserk bloodlust howl!
    box(ctx, shFX, shY - 3, 6, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 4, shY - 7, 5, 5, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 6, shY - 6, style.cuff, 1, 2);
    box(ctx, shFX + 7, shY - 9, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 9, hy: shY - 7 };
  }
  if (pose === 'whirl_spin_a') {
    // Full-reach crouched horizontal cyclone weapon arm (right sweep!)
    box(ctx, shFX, shY + 1, 6, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 5, shY + 1, 7, 4, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 9, shY + 2, style.cuff, 1, 2);
    box(ctx, shFX + 11, shY + 1, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 13, hy: shY + 3 };
  }
  if (pose === 'whirl_spin_b') {
    // Counter-phase horizontal cyclone sweep left!
    box(ctx, shFX - 8, shY + 1, 6, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 14, shY + 1, 7, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 17, shY + 1, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX - 15, hy: shY + 3 };
  }
  if (pose === 'rend_heave') {
    // Feral two-handed overhead rear-shoulder heave coiled to tear the earth!
    box(ctx, shFX - 3, shY - 4, 5, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 7, shY - 9, 5, 5, style.armM, style.armH, style.armD, o);
    box(ctx, shFX - 9, shY - 12, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX - 7, hy: shY - 10 };
  }
  if (pose === 'rend_rip') {
    // Brutal tearing downward ground-cleave driving full reach forward-low!
    box(ctx, shFX, shY + 1 + Math.round(diagDy * 0.4), 6, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 5, shY + 4 + Math.round(diagDy * 0.6), 7, 4, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 9, shY + 5 + Math.round(diagDy * 0.6), style.cuff, 1, 2);
    box(ctx, shFX + 10, shY + 5 + Math.round(diagDy * 0.6), 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 12, hy: shY + 7 + Math.round(diagDy * 0.6) };
  }
  if (pose === 'attack') {
    box(ctx, shFX, shY + Math.round(diagDy * 0.4), 6, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 4, shY + diagDy, 6, 4, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 7, shY + 1 + diagDy, style.cuff, 1, 2);
    box(ctx, shFX + 8, shY + diagDy, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 10, hy: shY + 2 + diagDy };
  }

  // Continuous ready-aim stance while holding manual stick or spell aim (Knight / Mage stay aimed between shots!)
  if (isAimingWeapon && aimDeg !== null && !isNonDirectionalSpecialPose(pose)) {
    box(ctx, shFX, shY + Math.round(diagDy * 0.4), 5, 4, style.armM, style.armH, style.armD, o);
    box(ctx, shFX + 3, shY + 1 + diagDy, 6, 4, style.armM, style.armH, style.armD, o);
    px(ctx, shFX + 6, shY + 2 + diagDy, style.cuff, 1, 2);
    box(ctx, shFX + 7, shY + 1 + diagDy, 4, 4, style.handM, style.handH, style.handD, o);
    return { hx: shFX + 9, hy: shY + 3 + diagDy };
  }

  // Contralateral 8-frame heroic walk swing on front weapon arm (sleek 3px sleeve + compact 3x3 hand!)
  const swingX =
    pose === 'downL'
      ? 3
      : pose === 'strideL' || pose === 'highR'
        ? 2
        : pose === 'downR'
          ? -3
          : pose === 'strideR' || pose === 'highL'
            ? -2
            : 0;
  const elbowX = shFX - 1 + Math.round(swingX * 0.5);
  px(ctx, elbowX, shY + 1, style.armM, 3, 5);
  px(ctx, elbowX, shY + 1, style.armH, 1, 4);
  px(ctx, elbowX + 2, shY + 1, style.armD, 1, 5);
  px(ctx, shFX + 1 + swingX, shY + 4 + swordBob, style.armM, 5, 3);
  px(ctx, shFX + 1 + swingX, shY + 4 + swordBob, style.armH, 4, 1);
  px(ctx, shFX + 1 + swingX, shY + 6 + swordBob, style.armD, 5, 1);
  px(ctx, shFX + 4 + swingX, shY + 4 + swordBob, style.cuff, 1, 3);
  px(ctx, shFX + 5 + swingX, shY + 4 + swordBob, style.handM, 3, 3);
  px(ctx, shFX + 5 + swingX, shY + 4 + swordBob, style.handH, 2, 1);
  px(ctx, shFX + 7 + swingX, shY + 5 + swordBob, style.handD, 1, 2);
  return { hx: shFX + 7 + swingX, hy: shY + 5 + swordBob };
}

function drawBowDrawingArmForeground(
  ctx: CanvasRenderingContext2D,
  pose: CharacterPose,
  cx: number,
  cy: number,
  style: ArmorStyle,
  aimDeg: number | null = null
): void {
  const o = style.outline;
  const effDeg = aimDeg ?? 0;
  if (effDeg === 0) {
    if (pose === 'bow_draw' || pose === 'focus_stance') {
      box(ctx, cx - 9, cy + 1, 5, 4, style.pauldronM ?? style.armM, style.pauldronH ?? style.armH, style.armD, o);
      box(ctx, cx - 5, cy + 1, 6, 4, style.armM, style.armH, style.armD, o);
      px(ctx, cx - 1, cy + 2, style.cuff, 1, 2);
      box(ctx, cx - 2, cy + 1, 4, 4, '#fef3c7', '#ffffff', '#b5845d', o);
    } else if (pose === 'bow_release') {
      box(ctx, cx - 9, cy + 1, 6, 4, style.pauldronM ?? style.armM, style.pauldronH ?? style.armH, style.armD, o);
      box(ctx, cx - 12, cy - 2, 5, 4, style.armM, style.armH, style.armD, o);
      box(ctx, cx - 13, cy - 3, 4, 4, '#fef3c7', '#ffffff', '#b5845d', o);
    } else {
      // Continuous ready-aim hold between shots (cream glove resting on bowstring!)
      box(ctx, cx - 8, cy + 1, 5, 4, style.pauldronM ?? style.armM, style.pauldronH ?? style.armH, style.armD, o);
      box(ctx, cx - 3, cy + 1, 6, 4, style.armM, style.armH, style.armD, o);
      box(ctx, cx + 2, cy + 1, 4, 4, '#fef3c7', '#ffffff', '#b5845d', o);
    }
    return;
  }

  // Dynamic 16-way 360-degree drawing arm anchoring cream shooting glove directly onto the flexed bowstring!
  const { bowX, bowY, ux, uy } = computeBowOrbit(cx, cy, effDeg);
  const shX = cx - 7;
  const shY = cy + (uy < -0.5 ? -2 : 1);
  const isFullDraw = pose === 'bow_draw' || pose === 'focus_stance';
  const isRelease = pose === 'bow_release';
  const pullDist = isFullDraw ? 11 : isRelease ? 15 : 5;
  const handX = Math.max(SPRITE_MIN_COORD + 2, Math.min(SPRITE_MAX_COORD - 2, Math.round(bowX - ux * pullDist)));
  const handY = Math.max(SPRITE_MIN_COORD + 2, Math.min(SPRITE_MAX_COORD - 2, Math.round(bowY - uy * pullDist)));
  const midX = Math.round((shX + handX) * 0.5);
  const midY = Math.round((shY + handY) * 0.5);

  box(ctx, shX - 1, shY - 1, 5, 4, style.pauldronM ?? style.armM, style.pauldronH ?? style.armH, style.armD, o);
  box(ctx, midX - 2, midY - 2, 5, 4, style.armM, style.armH, style.armD, o);
  box(ctx, handX - 2, handY - 2, 4, 4, '#fef3c7', '#ffffff', '#b5845d', o);
}

/**
 * Paints an athletic sculpted 3/4 pixel-art torso shell with sloped shoulders,
 * a natural shoulder-to-waist taper, directional top-left daylight volume,
 * right-flank form shade, and subtle under-chin collar shadow.
 */
function drawSculptedTorsoShell(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  mid: string,
  hi: string,
  dark: string
): void {
  const chestH = Math.min(6, Math.max(4, Math.floor(h * 0.52)));
  const waistH = Math.max(2, h - chestH);
  // Sloped upper shoulders (1px inward on top row, full width across chest)
  px(ctx, x + 1, y, mid, w - 2, 1);
  px(ctx, x, y + 1, mid, w, chestH - 1);
  // Athletic waist taper (narrows 1px inward on both flanks below chest so torso isn't a brick!)
  px(ctx, x + 1, y + chestH, mid, Math.max(4, w - 2), waistH);
  // Top-left sunlight sweep across upper-left chest & shoulder
  px(ctx, x + 1, y, hi, Math.max(2, Math.floor((w - 2) * 0.5)), 1);
  px(ctx, x, y + 1, hi, Math.max(2, Math.floor(w * 0.42)), Math.max(3, chestH - 1));
  px(ctx, x + 1, y + 1, shadeHex(hi, 1.08), Math.max(1, Math.floor(w * 0.22)), 2);
  px(ctx, x + 1, y + chestH, hi, Math.max(1, Math.floor((w - 2) * 0.3)), Math.max(1, waistH - 1));
  // Warm shaded right flank following the shoulder-to-waist taper
  px(ctx, x + w - 2, y + 1, dark, 2, chestH - 1);
  px(ctx, x + w - 3, y + chestH, dark, 2, waistH);
  px(ctx, x + 1, y + h - 1, dark, Math.max(4, w - 2), 1);
  // Subtle under-chin neck cast shadow anchoring the sculpted neck into the collar
  px(ctx, x + Math.floor(w / 2) - 2, y, dark, 4, 1);
}

/**
 * Paints twin tapered armored fauld/tasset plates over the hips with a tinted seam,
 * top-left bevel gleam, and center split instead of a harsh black rectangle cutting the waist.
 */
function drawSculptedSplitTassets(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  mid: string,
  hi: string,
  dark: string,
  isSideProfile: boolean
): void {
  const seam = shadeHex(dark, 0.72);
  const spec = shadeHex(hi, 1.12);
  // Subtle belt-overlap top bevel + full mid plate body + chamfered lower corners
  px(ctx, x, y, mid, w, 2);
  px(ctx, x + 1, y + 2, mid, Math.max(4, w - 2), 1);
  // Top-left sunlit metal rim on left tasset and upper edge of right tasset
  px(ctx, x, y, hi, Math.max(2, Math.floor(w * 0.45)), 1);
  px(ctx, x, y, spec, 2, 1);
  px(ctx, x, y + 1, hi, 1, 1);
  // Shaded right flank & lower rim bevel
  px(ctx, x + w - 2, y, dark, 2, 2);
  px(ctx, x + 1, y + 2, dark, Math.max(4, w - 2), 1);
  px(ctx, x + 2, y + 2, seam, Math.max(2, w - 4), 1);
  if (!isSideProfile) {
    // Crisp 1px vertical tasset split seam + secondary specular glint on right hip plate
    const splitX = x + Math.floor(w / 2);
    px(ctx, splitX, y, seam, 1, 3);
    if (splitX + 1 < x + w - 2) {
      px(ctx, splitX + 1, y, hi, Math.min(2, x + w - splitX - 2), 1);
    }
  }
}

/**
 * Paints a sculpted tailored collar mantle or tunic skirt hem with tapered corners
 * and tinted drapery shade so collars/hems flow organically into the armor silhouette.
 */
function drawSculptedClothTrim(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  mid: string,
  hi: string,
  dark: string,
  kind: 'collar' | 'hem',
  isSideProfile: boolean
): void {
  const seam = shadeHex(dark, 0.72);
  if (kind === 'collar') {
    // Draped shoulder mantle hugging neck & upper collarbone
    px(ctx, x + 1, y, mid, Math.max(4, w - 2), 1);
    px(ctx, x, y + 1, mid, w, 1);
    px(ctx, x + 1, y + 2, dark, Math.max(4, w - 2), 1);
    px(ctx, x + 1, y, hi, Math.max(2, Math.floor((w - 2) * 0.5)), 1);
    px(ctx, x, y + 1, hi, Math.max(2, Math.floor(w * 0.35)), 1);
    px(ctx, x + w - 2, y + 1, dark, 2, 1);
    px(ctx, x + 2, y + 2, seam, Math.max(2, w - 4), 1);
  } else {
    // Tapered hip tunic skirt / apron hem with soft fabric fold and subtle center split
    px(ctx, x, y, mid, w, 2);
    px(ctx, x + 1, y + 2, dark, Math.max(4, w - 2), 1);
    px(ctx, x, y, hi, Math.max(2, Math.floor(w * 0.45)), 1);
    px(ctx, x + 1, y + 1, hi, Math.max(1, Math.floor(w * 0.25)), 1);
    px(ctx, x + w - 2, y, dark, 2, 2);
    px(ctx, x + 1, y + 2, seam, Math.max(2, w - 2), 1);
    if (!isSideProfile) {
      const splitX = x + Math.floor(w / 2);
      px(ctx, splitX, y + 1, seam, 1, 2);
    }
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
  _outline: string,
  aimDeg: number | null = null
): void {
  const pm = getPoseMetrics(pose, aimDeg);
  const isBackFacing = pm.isBackView || Boolean(pm.isBackDiag);
  const isSideProfile =
    !pm.isFrontView &&
    !pm.isBackView &&
    !pm.isFrontDiag &&
    !pm.isBackDiag &&
    !pm.isAttackPose &&
    !isFishingPose(pose) &&
    !isSkillingPose(pose);
  const tx0 = isSideProfile ? cx - 5 : cx - 6;
  const twFull = isSideProfile ? 10 : 12;
  const twIn = twFull - 2;
  const tw = pm.isFrontDiag ? pm.twist + 1 : isSideProfile ? 2 : pm.twist;

  if (isCalderaArmor(armor)) {
    if (classId === 'wizard') {
      // Volcanic Obsidian Archmage Robe with ember-gold stole & molten heart gem!
      drawSculptedTorsoShell(ctx, tx0, cy, twFull, 11, '#33253b', '#63466e', '#1a1121');
      // Sculpted ember-trimmed mantle lapels along upper collar
      px(ctx, tx0 + 1, cy, '#7c2d12', twIn, 1);
      px(ctx, tx0 + 2, cy, '#fb923c', Math.min(4, twIn - 2), 1);
      if (!isBackFacing) {
        px(ctx, cx - 1 + tw, cy + 1, '#c2410c', isSideProfile ? 2 : 3, 9);
        px(ctx, cx + tw, cy + 1, '#fde047', 1, 9);
      } else if (pm.isBackDiag) {
        px(ctx, cx + 3, cy + 1, '#4c3657', 2, 8);
      }
      px(ctx, tx0 + 1, cy + 7, '#b45309', twIn, 2);
      px(ctx, tx0 + 1, cy + 7, '#f59e0b', Math.max(2, Math.floor(twIn * 0.4)), 1);
      if (!isBackFacing) {
        px(ctx, cx - 1 + tw, cy + 6, '#fb923c', isSideProfile ? 2 : 3, 3);
        px(ctx, cx + tw, cy + 7, '#ffffff', 1, 1);
      }
    } else if (classId === 'ranger') {
      // Obsidian Shadow-Scale Jerkin with crimson-ember collar & diagonal bandolier!
      const rx0 = cx - 5;
      const rw = isSideProfile ? 9 : 10;
      drawSculptedTorsoShell(ctx, rx0, cy, rw, 12, '#3b2e33', '#6b535c', '#1f171a');
      if (!isBackFacing) {
        pxLine(ctx, rx0 + 1, cy + 1, rx0 + rw - 2, cy + 8, '#7c2d12');
        px(ctx, cx - 1 + tw, cy + 4, '#fde047', 2, 2);
        px(ctx, cx - 1 + tw, cy + 4, '#ffffff', 1, 1);
      }
      px(ctx, rx0 + 1, cy + 9, '#431407', rw - 2, 2);
      if (!isBackFacing) {
        px(ctx, cx - 1 + tw, cy + 9, '#fb923c', isSideProfile ? 2 : 3, 2);
        px(ctx, cx - 1 + tw, cy + 9, '#fef08a', 1, 1);
      }
      drawSculptedClothTrim(ctx, rx0, cy + 11, rw, '#7c2d12', '#fb923c', '#431407', 'hem', isSideProfile);
      drawSculptedClothTrim(ctx, tx0, cy - 1, twFull, '#7c2d12', '#fb923c', '#431407', 'collar', isSideProfile);
      if (!isBackFacing) px(ctx, cx + 1 + (pm.isFrontDiag || isSideProfile ? 1 : 0), cy, '#fde047', 2, 2);
    } else {
      // Volcanic Caldera Obsidian Plate with molten gold yoke, blazing chest sigil & sculpted tassets!
      drawSculptedTorsoShell(ctx, tx0, cy, twFull, 12, '#262330', '#4d485e', '#17151f');
      px(ctx, tx0 + 1, cy + 1, '#b45309', twIn, 2);
      px(ctx, tx0 + 2, cy + 1, '#fde047', Math.min(6, twIn - 2), 1);
      px(ctx, tx0 + 1, cy + 3, '#17151f', twIn, 1);
      if (!isBackFacing) {
        px(ctx, cx - 2 + tw, cy + 4, '#ea580c', isSideProfile ? 3 : 5, 1);
        px(ctx, cx + tw, cy + 3, '#fb923c', 1, 5);
        px(ctx, cx - 1 + tw, cy + 5, '#fef08a', isSideProfile ? 2 : 3, 2);
        px(ctx, cx + tw, cy + 5, '#ffffff', 1, 1);
      } else if (pm.isBackDiag) {
        px(ctx, cx + 3, cy + 3, '#474357', 2, 6);
      }
      px(ctx, tx0 + 1, cy + 9, '#7c2d12', twIn, 2);
      px(ctx, tx0 + 1, cy + 9, '#c2410c', Math.max(2, Math.floor(twIn * 0.4)), 1);
      if (!isBackFacing) {
        px(ctx, cx - 1 + tw, cy + 9, '#fde047', isSideProfile ? 2 : 3, 2);
        px(ctx, cx - 1 + tw, cy + 9, '#ffffff', 1, 1);
      }
      drawSculptedSplitTassets(ctx, tx0, cy + 11, twFull, '#2d2b38', '#fb923c', '#17151f', isSideProfile);
    }
  } else if (armor === 'squire_hauberk') {
    // Sculpted Knight steel breastplate yoke, royal-blue tabard, gold heraldic cross & segmented tassets!
    drawSculptedTorsoShell(ctx, tx0, cy, twFull, 12, '#3b5c8c', '#5e8ac7', '#233a5c');
    px(ctx, tx0 + 1, cy + 1, FORGED_STEEL.lit, twIn, 3);
    px(ctx, tx0 + 2, cy + 1, FORGED_STEEL.hi, Math.min(6, twIn - 2), 1);
    px(ctx, tx0 + 2, cy + 1, '#ffffff', 2, 1);
    px(ctx, tx0 + 1, cy + 3, FORGED_STEEL.dark, twIn, 1);
    if (!isBackFacing) {
      px(ctx, cx - 2 + tw, cy + 5, WARM_BRASS.hi, isSideProfile ? 3 : 5, 1);
      px(ctx, cx + tw, cy + 4, WARM_BRASS.lit, 1, 4);
      px(ctx, cx + tw, cy + 5, '#fffbeb', 1, 1);
    } else if (pm.isBackDiag) {
      px(ctx, cx + 3, cy + 4, '#5e8ac7', 2, 5);
    }
    px(ctx, tx0 + 1, cy + 9, OAK_WOOD.dark, twIn, 2);
    px(ctx, tx0 + 1, cy + 9, OAK_WOOD.mid, Math.max(2, Math.floor(twIn * 0.4)), 1);
    if (!isBackFacing) {
      px(ctx, cx - 1 + tw, cy + 9, WARM_BRASS.lit, isSideProfile ? 2 : 3, 2);
      px(ctx, cx - 1 + tw, cy + 9, WARM_BRASS.hi, 1, 1);
    }
    drawSculptedSplitTassets(
      ctx,
      tx0,
      cy + 11,
      twFull,
      FORGED_STEEL.lit,
      FORGED_STEEL.hi,
      FORGED_STEEL.dark,
      isSideProfile
    );
  } else if (armor === 'warden_plate') {
    if (classId === 'wizard') {
      // Class-adapted Crypt Warden Battlemage Vestments: obsidian-indigo robe, gilded ember stole & blazing core gem!
      drawSculptedTorsoShell(ctx, tx0, cy, twFull, 11, '#2b2e3d', '#505875', '#191b26');
      px(ctx, tx0 + 1, cy, '#191b26', twIn, 1);
      px(ctx, tx0 + 2, cy, WARM_BRASS.hi, Math.min(4, twIn - 2), 1);
      if (!isBackFacing) {
        px(ctx, cx - 1 + tw, cy + 1, '#b45309', isSideProfile ? 2 : 3, 9);
        px(ctx, cx + tw, cy + 1, '#fde047', 1, 9);
      } else if (pm.isBackDiag) {
        px(ctx, cx + 3, cy + 1, '#505875', 2, 7);
      }
      px(ctx, tx0 + 1, cy + 7, WARM_BRASS.dark, twIn, 2);
      if (!isBackFacing) {
        px(ctx, cx - 1 + tw, cy + 6, '#ea580c', isSideProfile ? 2 : 3, 3);
        px(ctx, cx + tw, cy + 7, '#ffffff', 1, 1);
      }
    } else if (classId === 'ranger') {
      // Class-adapted Crypt Stalker Brigandine: slim dark-steel leather jerkin, gold bandolier & ember clasp!
      const rx0 = cx - 5;
      const rw = isSideProfile ? 9 : 10;
      drawSculptedTorsoShell(ctx, rx0, cy, rw, 12, '#2b2e3d', '#505875', '#191b26');
      if (!isBackFacing) {
        pxLine(ctx, rx0 + 1, cy + 1, rx0 + rw - 2, cy + 8, WARM_BRASS.dark);
        px(ctx, cx - 1 + tw, cy + 4, '#ea580c', 2, 2);
        px(ctx, cx - 1 + tw, cy + 4, '#fde047', 1, 1);
      }
      px(ctx, rx0 + 1, cy + 9, WARM_BRASS.dark, rw - 2, 2);
      if (!isBackFacing) {
        px(ctx, cx - 1 + tw, cy + 9, WARM_BRASS.hi, isSideProfile ? 2 : 3, 2);
      }
      drawSculptedClothTrim(ctx, rx0, cy + 11, rw, '#34384a', WARM_BRASS.lit, '#1d202b', 'hem', isSideProfile);
      drawSculptedClothTrim(ctx, tx0, cy - 1, twFull, WARM_BRASS.mid, WARM_BRASS.hi, '#191b26', 'collar', isSideProfile);
    } else {
      // Obsidian dark-steel layered breastplate with glowing ember core & burnished gold tassets!
      drawSculptedTorsoShell(ctx, tx0, cy, twFull, 12, '#2b2e3d', '#505875', '#191b26');
      px(ctx, tx0 + 1, cy + 1, WARM_BRASS.mid, twIn, 2);
      px(ctx, tx0 + 2, cy + 1, WARM_BRASS.hi, Math.min(6, twIn - 2), 1);
      px(ctx, tx0 + 1, cy + 3, '#191b26', twIn, 1);
      if (!isBackFacing) {
        px(ctx, cx - 2 + tw, cy + 4, '#ea580c', isSideProfile ? 3 : 4, 4);
        px(ctx, cx - 1 + tw, cy + 5, '#fde047', 2, 2);
        px(ctx, cx - 1 + tw, cy + 5, '#ffffff', 1, 1);
      } else if (pm.isBackDiag) {
        px(ctx, cx + 3, cy + 3, '#505875', 2, 6);
      }
      px(ctx, tx0 + 1, cy + 9, WARM_BRASS.dark, twIn, 2);
      if (!isBackFacing) {
        px(ctx, cx - 1 + tw, cy + 9, WARM_BRASS.hi, isSideProfile ? 2 : 3, 2);
        px(ctx, cx - 1 + tw, cy + 9, '#fffbeb', 1, 1);
      }
      drawSculptedSplitTassets(ctx, tx0, cy + 11, twFull, '#34384a', WARM_BRASS.lit, '#1d202b', isSideProfile);
    }
  } else if (armor === 'initiate_robe') {
    // Layered Astral Robe with gold vertical stole, sapphire belt clasp & mantle collar!
    drawSculptedTorsoShell(ctx, tx0, cy, twFull, 11, '#2d62a3', '#5a9be8', '#1b3d69');
    px(ctx, tx0 + 1, cy, '#1b3d69', twIn, 1);
    px(ctx, tx0 + 2, cy, WARM_BRASS.lit, Math.min(4, twIn - 2), 1);
    if (!isBackFacing) {
      px(ctx, cx - 1 + tw, cy + 1, WARM_BRASS.lit, isSideProfile ? 2 : 3, 9);
      px(ctx, cx + tw, cy + 1, '#fffbeb', 1, 9);
    } else if (pm.isBackDiag) {
      px(ctx, cx + 3, cy + 1, '#5a9be8', 2, 6);
    }
    px(ctx, tx0 + 1, cy + 7, WARM_BRASS.dark, twIn, 2);
    px(ctx, tx0 + 1, cy + 7, WARM_BRASS.mid, Math.max(2, Math.floor(twIn * 0.4)), 1);
    if (!isBackFacing) {
      px(ctx, cx - 1 + tw, cy + 6, '#38bdf8', isSideProfile ? 2 : 3, 3);
      px(ctx, cx + tw, cy + 7, '#ffffff', 1, 1);
    }
  } else if (armor === 'scout_jerkin') {
    // Stitched leather ranger jerkin + diagonal bandolier strap with brass clasp + emerald tunic hem!
    const rx0 = cx - 5;
    const rw = isSideProfile ? 9 : 10;
    drawSculptedTorsoShell(ctx, rx0, cy, rw, 12, OAK_WOOD.mid, OAK_WOOD.lit, OAK_WOOD.dark);
    if (!isBackFacing) {
      pxLine(ctx, rx0 + 1, cy + 1, rx0 + rw - 2, cy + 8, OAK_WOOD.deep);
      pxLine(ctx, rx0 + 1, cy + 2, rx0 + rw - 2, cy + 9, shadeHex(OAK_WOOD.deep, 0.72));
      px(ctx, cx - 1 + (pm.isFrontDiag || isSideProfile ? 1 : 0), cy + 4, WARM_BRASS.hi, 2, 2);
    }
    px(ctx, rx0 + 1, cy + 9, OAK_WOOD.deep, rw - 2, 2);
    if (!isBackFacing) {
      px(ctx, cx - 1 + (pm.isFrontDiag || isSideProfile ? 1 : 0), cy + 9, WARM_BRASS.lit, isSideProfile ? 2 : 3, 2);
      px(ctx, cx - 1 + (pm.isFrontDiag || isSideProfile ? 1 : 0), cy + 9, WARM_BRASS.hi, 1, 1);
    }
    drawSculptedClothTrim(ctx, rx0, cy + 11, rw, '#2d7540', '#4da864', '#1b4a28', 'hem', isSideProfile);
    // Emerald mantle collar & gold clasp
    drawSculptedClothTrim(ctx, tx0, cy - 1, twFull, '#2d7540', '#4da864', '#1b4a28', 'collar', isSideProfile);
    if (!isBackFacing) px(ctx, cx + 1 + (pm.isFrontDiag || isSideProfile ? 1 : 0), cy, WARM_BRASS.hi, 2, 2);
  } else if (armor && ARMOR_VISUAL_SPECS[armor]) {
    const spec = ARMOR_VISUAL_SPECS[armor];
    const isSharedPlateOrHauberk = spec.silhouette === 'plate' || spec.silhouette === 'hauberk';
    const effectiveSilhouette =
      isSharedPlateOrHauberk && classId === 'wizard'
        ? 'robe'
        : isSharedPlateOrHauberk && classId === 'ranger'
          ? 'leather'
          : spec.silhouette;
    if (effectiveSilhouette === 'leather') {
      // Tapered hunter/brigandine leather jerkin with plush collar, diagonal strap & hunter hem
      const rx0 = cx - 5;
      const rw = isSideProfile ? 9 : 10;
      const strapA = spec.emblemA ?? spec.beltM;
      const strapB = spec.emblemB ?? spec.buckle;
      drawSculptedTorsoShell(ctx, rx0, cy, rw, 12, spec.bodyM, spec.bodyH, spec.bodyD);
      if (!isBackFacing && strapA && strapB) {
        pxLine(ctx, rx0 + 1, cy + 1, rx0 + rw - 2, cy + 8, strapA);
        pxLine(ctx, rx0 + 1, cy + 2, rx0 + rw - 2, cy + 9, shadeHex(spec.bodyD, 0.7));
        px(ctx, cx - 1 + (pm.isFrontDiag || isSideProfile ? 1 : 0), cy + 4, strapB, 2, 2);
      } else if (pm.isBackDiag) {
        px(ctx, cx + 2, cy + 3, spec.bodyH, 2, 5);
      }
      px(ctx, rx0 + 1, cy + 9, spec.beltM, rw - 2, 2);
      if (!isBackFacing) {
        px(ctx, cx - 1 + (pm.isFrontDiag || isSideProfile ? 1 : 0), cy + 9, spec.buckle, isSideProfile ? 2 : 3, 2);
      }
      drawSculptedClothTrim(ctx, rx0, cy + 11, rw, spec.skirtM, spec.skirtH, spec.skirtD, 'hem', isSideProfile);
      drawSculptedClothTrim(ctx, tx0, cy - 1, twFull, spec.yokeM, spec.yokeH, spec.bodyD, 'collar', isSideProfile);
      if (!isBackFacing && strapB) {
        px(ctx, cx + 1 + (pm.isFrontDiag || isSideProfile ? 1 : 0), cy, strapB, 2, 2);
      }
    } else if (effectiveSilhouette === 'robe') {
      // Layered archmage / class-adapted battlemage vestments with vertical embroidered stole & glowing belt gem
      const stoleA = spec.emblemA ?? spec.yokeM;
      const stoleB = spec.emblemB ?? spec.yokeH;
      drawSculptedTorsoShell(ctx, tx0, cy, twFull, 11, spec.bodyM, spec.bodyH, spec.bodyD);
      px(ctx, tx0 + 1, cy, spec.bodyD, twIn, 1);
      px(ctx, tx0 + 2, cy, spec.yokeH, Math.min(4, twIn - 2), 1);
      if (!isBackFacing && stoleA && stoleB) {
        px(ctx, cx - 1 + tw, cy + 1, stoleA, isSideProfile ? 2 : 3, 9);
        px(ctx, cx + tw, cy + 1, stoleB, 1, 9);
      } else if (pm.isBackDiag) {
        px(ctx, cx + 3, cy + 1, spec.bodyH, 2, 7);
      }
      px(ctx, tx0 + 1, cy + 7, spec.beltM, twIn, 2);
      if (!isBackFacing) {
        px(ctx, cx - 1 + tw, cy + 6, spec.buckle, isSideProfile ? 2 : 3, 3);
        px(ctx, cx + tw, cy + 7, '#ffffff', 1, 1);
      }
    } else if (effectiveSilhouette === 'apron') {
      // Hearthstone Chef tunic with crisp ivory bib apron, neckerchief & brass waist buckle
      drawSculptedTorsoShell(ctx, tx0, cy, twFull, 12, spec.bodyM, spec.bodyH, spec.bodyD);
      px(ctx, tx0 + 1, cy + 1, spec.yokeM, twIn, 2);
      px(ctx, tx0 + 2, cy + 1, spec.yokeH, Math.min(5, twIn - 2), 1);
      if (!isBackFacing) {
        const bibW = isSideProfile ? 5 : 6;
        const bibX = cx - Math.floor(bibW / 2) + (isSideProfile ? 2 : pm.isFrontDiag ? 1 : 0);
        px(ctx, bibX, cy + 3, spec.emblemA ?? '#f5f0e6', bibW, 6);
        px(ctx, bibX + 1, cy + 3, '#ffffff', Math.max(2, bibW - 2), 2);
      }
      px(ctx, tx0 + 1, cy + 9, spec.beltM, twIn, 2);
      if (!isBackFacing) {
        px(ctx, cx - 1 + tw, cy + 9, spec.buckle, isSideProfile ? 2 : 3, 2);
      }
      drawSculptedClothTrim(ctx, tx0 + 1, cy + 11, twIn, spec.skirtM, spec.skirtH, spec.skirtD, 'hem', isSideProfile);
    } else if (effectiveSilhouette === 'vest') {
      // Tailored civilian / Royal Bank teller waistcoat with crisp collared dress shirt, silk cravat & brass buttons!
      drawSculptedTorsoShell(ctx, tx0, cy, twFull, 12, spec.bodyM, spec.bodyH, spec.bodyD);
      if (!isBackFacing) {
        const vx = cx + (isSideProfile ? 1 : tw);
        // Crisp collared V-neck linen shirt peeking above waistcoat lapels
        px(ctx, vx - 2, cy + 1, spec.yokeM, isSideProfile ? 4 : 5, 2);
        px(ctx, vx - 1, cy + 1, spec.yokeH, isSideProfile ? 2 : 3, 2);
        px(ctx, vx - 1, cy + 3, spec.yokeM, isSideProfile ? 2 : 3, 2);
        // Silk cravat / tie & brass pin + subtle brass waistcoat buttons
        if (spec.emblemA) {
          px(ctx, vx, cy + 1, spec.emblemA, 2, 4);
        }
        if (spec.emblemB) {
          px(ctx, vx, cy + 3, spec.emblemB, 1, 1);
          px(ctx, vx, cy + 6, spec.emblemB, 1, 1);
          px(ctx, vx, cy + 8, spec.emblemB, 1, 1);
        }
      } else if (pm.isBackDiag) {
        px(ctx, cx + 2, cy + 2, spec.bodyH, 2, 6);
      }
      // Clean tailored waist seam & subtle pocket-watch brass clasp
      px(ctx, tx0 + 1, cy + 9, spec.beltM, twIn, 2);
      if (!isBackFacing) {
        px(ctx, cx + tw, cy + 9, spec.buckle, 2, 1);
      }
      drawSculptedClothTrim(ctx, tx0 + 1, cy + 11, twIn, spec.skirtM, spec.skirtH, spec.skirtD, 'hem', isSideProfile);
    } else {
      // Sculpted Plate Cuirass or Forged Mail Hauberk with yoke, chest heraldry, belt & sculpted tassets!
      drawSculptedTorsoShell(ctx, tx0, cy, twFull, 12, spec.bodyM, spec.bodyH, spec.bodyD);
      const yokeH = spec.silhouette === 'hauberk' ? 3 : 2;
      px(ctx, tx0 + 1, cy + 1, spec.yokeM, twIn, yokeH);
      px(ctx, tx0 + 2, cy + 1, spec.yokeH, Math.min(6, twIn - 2), 1);
      px(ctx, tx0 + 1, cy + 1 + yokeH, spec.bodyD, twIn, 1);
      if (!isBackFacing && spec.emblemA && spec.emblemB) {
        if (spec.emblemShape === 'cross') {
          px(ctx, cx - 2 + tw, cy + 5, spec.emblemA, isSideProfile ? 3 : 5, 1);
          px(ctx, cx + tw, cy + 3, spec.emblemA, 1, 5);
          px(ctx, cx + tw, cy + 5, spec.emblemB, 1, 1);
        } else if (spec.emblemShape === 'chevron') {
          px(ctx, cx - 2 + tw, cy + 4, spec.emblemA, isSideProfile ? 3 : 5, 2);
          px(ctx, cx - 1 + tw, cy + 6, spec.emblemA, isSideProfile ? 2 : 3, 2);
          px(ctx, cx + tw, cy + 5, spec.emblemB, 1, 2);
        } else if (spec.emblemShape === 'slash') {
          pxLine(ctx, cx - 2 + tw, cy + 3, cx + 2 + Math.min(1, tw), cy + 7, spec.emblemA);
          px(ctx, cx + tw, cy + 5, spec.emblemB, 2, 2);
        } else if (spec.emblemShape === 'chalice') {
          px(ctx, cx - 2 + tw, cy + 4, spec.emblemA, isSideProfile ? 3 : 5, 2);
          px(ctx, cx - 1 + tw, cy + 6, spec.emblemA, 2, 2);
          px(ctx, cx - 1 + tw, cy + 4, spec.emblemB, 2, 2);
        } else if (spec.emblemShape === 'star') {
          px(ctx, cx - 2 + tw, cy + 5, spec.emblemA, isSideProfile ? 3 : 5, 1);
          px(ctx, cx + tw, cy + 3, spec.emblemA, 1, 5);
          px(ctx, cx - 1 + tw, cy + 4, spec.emblemB, 2, 3);
        } else {
          // Diamond crest (Heartland / Mithril / Frostguard)
          px(ctx, cx - 2 + tw, cy + 4, spec.emblemA, isSideProfile ? 3 : 4, 4);
          px(ctx, cx - 1 + tw, cy + 5, spec.emblemB, 2, 2);
        }
      } else if (pm.isBackDiag) {
        px(ctx, cx + 3, cy + 4, spec.bodyH, 2, 5);
      }
      px(ctx, tx0 + 1, cy + 9, spec.beltM, twIn, 2);
      if (!isBackFacing) {
        px(ctx, cx - 1 + tw, cy + 9, spec.buckle, isSideProfile ? 2 : 3, 2);
        px(ctx, cx - 1 + tw, cy + 9, '#fffbeb', 1, 1);
      }
      drawSculptedSplitTassets(ctx, tx0, cy + 11, twFull, spec.skirtM, spec.skirtH, spec.skirtD, isSideProfile);
    }
  } else {
    // Authentic unarmored Lv.1 traveler outfit: sunlit cream-linen V-neck tunic, warm leather travel belt & split hip hem!
    drawSculptedTorsoShell(ctx, tx0, cy, twFull, 11, '#ded4c0', '#f5efe2', '#b0a088');
    if (!isBackFacing) {
      // Open V-neck collarbone revealing warm throat skin beneath the sculpted neck + rolled linen lapels
      const neckX = cx - 1 + Math.min(1, tw);
      px(ctx, neckX - 1, cy, '#c28c63', isSideProfile ? 2 : 3, 1);
      px(ctx, neckX, cy + 1, '#f2caa4', isSideProfile ? 1 : 2, 1);
      px(ctx, neckX - 2, cy + 1, '#f5efe2', 1, 2);
      if (!isSideProfile) px(ctx, neckX + 2, cy + 1, '#b0a088', 1, 2);
      // Subtle linen placket & stitched chest fold
      px(ctx, cx + tw, cy + 3, '#b0a088', 1, 5);
    } else if (pm.isBackDiag) {
      px(ctx, cx + 3, cy + 2, '#f5efe2', 2, 5);
    }
    // Worn chestnut leather travel belt cinched cleanly around the tapered waist
    px(ctx, tx0 + 1, cy + 8, OAK_WOOD.dark, twIn, 2);
    px(ctx, tx0 + 1, cy + 8, OAK_WOOD.mid, Math.max(2, Math.floor(twIn * 0.45)), 1);
    if (!isBackFacing) {
      px(ctx, cx - 1 + tw, cy + 8, WARM_BRASS.lit, isSideProfile ? 2 : 3, 2);
      px(ctx, cx - 1 + tw, cy + 8, WARM_BRASS.hi, 1, 1);
    }
    // Tailored split tunic hem flaring softly over the hips so dark slate trousers emerge cleanly
    const hemY = cy + 10;
    const hemW = twIn;
    px(ctx, tx0 + 1, hemY, '#c9bda6', hemW, 2);
    px(ctx, tx0 + 1, hemY, '#e8e0cf', Math.max(2, Math.floor(hemW * 0.45)), 1);
    px(ctx, tx0 + hemW - 1, hemY, '#998971', 2, 2);
    if (!isSideProfile) {
      // Clean 1px center split seam between left & right tunic tails
      px(ctx, cx, hemY + 1, '#786956', 1, 1);
    }
  }

  // Amulet pendant resting cleanly at the collar
  if (amulet && !isBackFacing) {
    const gem =
      amulet === 'caldera_heart_amulet'
        ? '#fb923c'
        : amulet === 'starlight_pendant'
          ? '#7dd3fc'
          : amulet === 'frostheart_amulet'
            ? '#67e8f9'
            : amulet === 'imbued_heart_charm'
              ? '#f43f5e'
              : amulet === 'oak_focus_charm' || amulet === 'harvesters_charm'
                ? '#4ade80'
                : amulet === 'boar_tusk_amulet'
                  ? '#f5efe6'
                  : amulet === 'chef_spice_amulet'
                    ? '#f87171'
                    : '#fbbf24';
    const ax = isSideProfile ? 2 : pm.isFrontDiag ? 1 : 0;
    px(ctx, cx - 2 + ax, cy + 1, '#eab844', isSideProfile ? 3 : 4, 1);
    px(ctx, cx - 1 + ax, cy + 2, gem, 2, 2);
    px(ctx, cx - 1 + ax, cy + 2, '#ffffff', 1, 1);
  }
}

interface PointedWizardHatPalette {
  hatM: string;
  hatH: string;
  hatHi: string;
  hatD: string;
  bandD: string;
  bandH: string;
  gemM: string;
  gemHi: string;
  eyeTop: string;
  eyeBot: string;
  beardD: string;
  beardH: string;
}

const WIZARD_HAT_PALETTES: Record<string, PointedWizardHatPalette> = {
  starthread_novice_hat: {
    hatM: '#254f9c',
    hatH: '#4b83e0',
    hatHi: '#93c5fd',
    hatD: '#142954',
    bandD: '#a16207',
    bandH: '#eab308',
    gemM: '#38bdf8',
    gemHi: '#e0f2fe',
    eyeTop: '#1e4a7a',
    eyeBot: '#38bdf8',
    beardD: '#cbd5e1',
    beardH: '#f8fafc'
  },
  leysilk_scholar_hat: {
    hatM: '#0f766e',
    hatH: '#2dd4bf',
    hatHi: '#99f6e4',
    hatD: '#083a36',
    bandD: '#64748b',
    bandH: '#e2e8f0',
    gemM: '#10b981',
    gemHi: '#d1fae5',
    eyeTop: '#065f46',
    eyeBot: '#5eead4',
    beardD: '#cbd5e1',
    beardH: '#f1f5f9'
  },
  astral_weaver_hat: {
    hatM: '#5b21b6',
    hatH: '#8b5cf6',
    hatHi: '#ddd6fe',
    hatD: '#2e1065',
    bandD: '#b45309',
    bandH: '#fbbf24',
    gemM: '#facc15',
    gemHi: '#fef9c3',
    eyeTop: '#4c1d95',
    eyeBot: '#c084fc',
    beardD: '#d8b4fe',
    beardH: '#faf5ff'
  },
  starlight_arcana_hat: {
    hatM: '#0369a1',
    hatH: '#38bdf8',
    hatHi: '#e0f2fe',
    hatD: '#082f49',
    bandD: '#94a3b8',
    bandH: '#f8fafc',
    gemM: '#67e8f9',
    gemHi: '#ffffff',
    eyeTop: '#075985',
    eyeBot: '#67e8f9',
    beardD: '#e2e8f0',
    beardH: '#ffffff'
  },
  archmage_spire_hat: {
    hatM: '#7f1d4a',
    hatH: '#be185d',
    hatHi: '#f9a8d4',
    hatD: '#3b0822',
    bandD: '#b45309',
    bandH: '#fde047',
    gemM: '#38bdf8',
    gemHi: '#fef08a',
    eyeTop: '#9a3412',
    eyeBot: '#fde047',
    beardD: '#e2e8f0',
    beardH: '#ffffff'
  }
};

function drawPointedWizardHat(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  pose: CharacterPose,
  isFront: boolean,
  isFrontDiag: boolean,
  isBack: boolean,
  isBackDiag: boolean,
  pal: PointedWizardHatPalette
): void {
  const isPureSide = !isFront && !isFrontDiag && !isBack && !isBackDiag;
  const sway =
    isFront || isBack
      ? 0
      : pose === 'float1' || pose === 'mage_cast_r' || pose === 'mage_burst_cast'
        ? 1
        : pose === 'mage_cast_l'
          ? -1
          : 0;
  const hatSeam = shadeHex(pal.hatD, 0.78);
  // Curved pointed wizard spire with animated cast/float sway
  px(ctx, hx + 5 + sway, hy - 6, hatSeam, 3, 2);
  px(ctx, hx + 6 + sway, hy - 5, pal.hatH, 2, 1);
  px(ctx, hx + 4 + sway, hy - 4, hatSeam, 4, 2);
  px(ctx, hx + 5 + sway, hy - 4, pal.hatM, 2, 2);
  px(ctx, hx + 3, hy - 2, hatSeam, 6, 4);
  px(ctx, hx + 2, hy, hatSeam, 8, 3);
  px(ctx, hx + 3, hy - 1, pal.hatM, 6, 3);
  px(ctx, hx + 4, hy - 1, pal.hatH, 3, 2);
  px(ctx, hx + 4, hy - 2, pal.hatHi, 2, 1);
  // Ornate hatband & luminous clasp
  px(ctx, hx + 1, hy + 2, pal.bandD, 10, 2);
  px(ctx, hx + 2, hy + 2, pal.bandH, 7, 1);
  if (!isBack && !isBackDiag) {
    const bx = hx + (isFront ? 5 : isFrontDiag ? 6 : 7);
    px(ctx, bx - 1, hy + 1, pal.gemM, 3, 3);
    px(ctx, bx, hy + 1, pal.gemHi, 1, 2);
    px(ctx, bx, hy + 1, '#ffffff', 1, 1);
  }
  // Sculpted curved brim with upturned outer wing tips
  px(ctx, hx - 2, hy + 4, hatSeam, 16, 2);
  px(ctx, hx - 1, hy + 3, hatSeam, 2, 1);
  px(ctx, hx + 11, hy + 3, hatSeam, 2, 1);
  px(ctx, hx - 1, hy + 4, pal.hatM, 14, 1);
  px(ctx, hx, hy + 4, pal.hatH, 8, 1);
  px(ctx, hx + 1, hy + 4, pal.hatHi, 4, 1);
  if (isBack) {
    px(ctx, hx + 2, hy + 6, pal.beardD, 8, 4);
    px(ctx, hx + 4, hy + 10, '#c7936c', 4, 1);
  } else if (isBackDiag) {
    px(ctx, hx + 2, hy + 6, pal.beardD, 7, 4);
    px(ctx, hx + 9, hy + 6, '#d9aa82', 1, 3);
    px(ctx, hx + 8, hy + 9, pal.beardH, 2, 1);
  } else if (isPureSide) {
    px(ctx, hx + 2, hy + 6, pal.beardD, 3, 3);
    px(ctx, hx + 5, hy + 6, '#c7936c', 5, 3);
    px(ctx, hx + 6, hy + 6, '#f2caa4', 4, 3);
    px(ctx, hx + 8, hy + 6, pal.eyeTop, 1, 1);
    px(ctx, hx + 8, hy + 7, pal.eyeBot, 1, 1);
    px(ctx, hx + 5, hy + 9, pal.beardD, 5, 2);
    px(ctx, hx + 6, hy + 10, pal.beardH, 3, 1);
  } else {
    const fx = isFront ? hx + 2 : hx + 3;
    const fw = isFront ? 8 : 7;
    px(ctx, fx, hy + 6, '#c7936c', fw, 3);
    px(ctx, fx, hy + 6, '#f2caa4', fw, 3);
    px(ctx, fx + 1, hy + 6, '#ffe5cc', fw - 2, 2);
    const eL = isFront ? hx + 4 : hx + 5;
    const eR = isFront ? hx + 7 : hx + 8;
    px(ctx, eL, hy + 6, pal.eyeTop, 1, 1);
    px(ctx, eL, hy + 7, pal.eyeBot, 1, 1);
    px(ctx, eR, hy + 6, pal.eyeTop, 1, 1);
    px(ctx, eR, hy + 7, pal.eyeBot, 1, 1);
    px(ctx, isFront ? hx + 3 : hx + 4, hy + 9, pal.beardD, 6, 2);
    px(ctx, isFront ? hx + 4 : hx + 5, hy + 10, pal.beardH, 4, 1);
  }
}

function drawClassScoutHood(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  pose: CharacterPose,
  isFront: boolean,
  isFrontDiag: boolean,
  isBack: boolean,
  isBackDiag: boolean,
  hoodM: string,
  hoodH: string,
  hoodD: string,
  trimCol: string,
  eyeHi: string
): void {
  const isPureSide = !isFront && !isFrontDiag && !isBack && !isBackDiag;
  const hoodSeam = shadeHex(hoodD, 0.72);
  if (!isFront && !isBack) {
    const tailW = isFrontDiag ? 3 : 4;
    px(ctx, hx - (tailW - 1), hy + 3, hoodSeam, tailW, 5);
    px(ctx, hx - (tailW - 2), hy + 4, hoodD, tailW - 1, 3);
    px(ctx, hx - (tailW - 2), hy + 4, hoodM, Math.max(1, tailW - 2), 1);
  }
  px(ctx, hx + 2, hy, hoodSeam, 8, 10);
  px(ctx, hx + 1, hy + 1, hoodSeam, 10, 8);
  px(ctx, hx + 1, hy + 1, hoodM, 10, 8);
  px(ctx, hx + 2, hy + 1, hoodH, 6, 2);
  px(ctx, hx + 2, hy + 2, trimCol, 8, 1);
  if (isBack) {
    px(ctx, hx + 2, hy + 6, hoodD, 8, 4);
    px(ctx, hx + 5, hy + 6, trimCol, 2, 3);
  } else if (isBackDiag) {
    px(ctx, hx + 2, hy + 5, hoodD, 7, 5);
    px(ctx, hx + 9, hy + 5, '#c7936c', 1, 3);
  } else if (isPureSide) {
    px(ctx, hx + 5, hy + 3, hoodD, 5, 6);
    px(ctx, hx + 6, hy + 4, '#c7936c', 4, 5);
    px(ctx, hx + 7, hy + 5, '#f2caa4', 3, 3);
    px(ctx, hx + 4, hy + 9, '#c7936c', 3, 2);
    px(ctx, hx + 8, hy + 5, pose === 'focus_stance' ? '#0f766e' : WORLD_INK.primary, 1, 1);
    px(ctx, hx + 8, hy + 6, pose === 'focus_stance' ? '#2dd4bf' : eyeHi, 1, 1);
  } else {
    const fx = isFront ? hx + 2 : hx + 3;
    const fw = isFront ? 8 : 7;
    px(ctx, fx, hy + 4, '#c7936c', fw, 5);
    px(ctx, fx, hy + 5, '#f2caa4', fw, 3);
    px(ctx, fx + 1, hy + 5, '#ffe5cc', fw - 2, 2);
    px(ctx, fx + 1, hy + 8, '#e3b58e', fw - 2, 1);
    px(ctx, hx + 4, hy + 9, '#c7936c', 4, 2);
    const eL = isFront ? hx + 4 : hx + 5;
    const eR = isFront ? hx + 7 : hx + 8;
    const eTop = pose === 'focus_stance' ? '#0f766e' : WORLD_INK.primary;
    const eBot = pose === 'focus_stance' ? '#2dd4bf' : eyeHi;
    px(ctx, eL, hy + 5, eTop, 1, 1);
    px(ctx, eL, hy + 6, eBot, 1, 1);
    px(ctx, eR, hy + 5, eTop, 1, 1);
    px(ctx, eR, hy + 6, eBot, 1, 1);
  }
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
  outline: string,
  aimDeg: number | null = null
): void {
  const pm = getPoseMetrics(pose, aimDeg);
  const hx = cx - 6 + (pm.twist > 0 ? 1 : 0);
  const hy = cy - 11 + (pose === 'bonk_slam' ? 1 : 0);
  const customStyle = cosmetics?.hairStyle;
  const customColor = cosmetics?.hairColor;
  const isFront = Boolean(pm.isFrontView);
  const isFrontDiag = Boolean(pm.isFrontDiag);
  const isBack = pm.isBackView;
  const isBackDiag = Boolean(pm.isBackDiag);

  // 0a. Bespoke INT-Gated Pointed Wizard Hats (Starthread, Leysilk, Astral Weaver, Starlight Arcana, Archmage Spire)
  if (helm && WIZARD_HAT_PALETTES[helm] && !customStyle) {
    drawPointedWizardHat(ctx, hx, hy, pose, isFront, isFrontDiag, isBack, isBackDiag, WIZARD_HAT_PALETTES[helm]);
    return;
  }

  // 0b. Bespoke DEX-Gated Ranger Hoods (Meadowscout, Thornwood, Windrider Marksman, Cinderstalker)
  const rangerHoodPalettes: Record<string, [string, string, string, string, string]> = {
    meadowscout_hood: ['#4d6b3b', '#719655', '#2a3d20', '#c29863', '#4ade80'],
    thornwood_ranger_hood: ['#165b42', '#278764', '#0a3324', '#cbd5e1', '#34d399'],
    windrider_marksman_hood: ['#155e75', '#22a3bf', '#083344', '#67e8f9', '#38bdf8'],
    cinderstalker_hood: ['#382524', '#5c3c39', '#1c1110', '#fb923c', '#fde047']
  };
  if (helm && rangerHoodPalettes[helm] && !customStyle) {
    const [hoodM, hoodH, hoodD, trimCol, eyeHi] = rangerHoodPalettes[helm];
    drawClassScoutHood(ctx, hx, hy, pose, isFront, isFrontDiag, isBack, isBackDiag, hoodM, hoodH, hoodD, trimCol, eyeHi);
    if (helm === 'windrider_marksman_hood') {
      // Swept cyan gale feather plume on the Ranger Marksman cowl
      px(ctx, hx + (isFront || isBack ? 9 : 2), hy - 2, '#0284c7', 3, 2);
      px(ctx, hx + (isFront || isBack ? 10 : 1), hy - 3, '#67e8f9', 2, 2);
    } else if (helm === 'cinderstalker_hood' && !isBack && !isBackDiag) {
      // Glowing amber scouting goggles along brow
      px(ctx, hx + (isFront ? 3 : 4), hy + 3, '#9a3412', 6, 2);
      px(ctx, hx + (isFront ? 4 : 5), hy + 3, '#fde047', 1, 1);
      px(ctx, hx + (isFront ? 7 : 8), hy + 3, '#fde047', 1, 1);
    }
    return;
  }

  // 0c. Bespoke STR-Gated 2nd-Job Knight Greathelm (Valiant Bastion)
  if (helm === 'valiant_bastion_helm' && !customStyle) {
    const isPureSideBastion = !isFront && !isFrontDiag && !isBack && !isBackDiag;
    // Gilded crest plume atop royal cobalt-mithril greathelm
    px(ctx, hx + 4, hy - 3, '#b45309', 4, 2);
    px(ctx, hx + 5, hy - 4, '#fde047', 3, 2);
    px(ctx, hx + 1, hy, '#172554', 10, 10);
    px(ctx, hx + 2, hy - 1, '#2b4c8c', 8, 10);
    px(ctx, hx + 2, hy, '#60a5fa', 5, 3);
    px(ctx, hx + 3, hy, '#dbeafe', 3, 1);
    // Gold brow crown band
    px(ctx, hx + 1, hy + 2, '#d97706', 10, 2);
    px(ctx, hx + 2, hy + 2, '#fef08a', 6, 1);
    if (isBack || isBackDiag) {
      px(ctx, hx + 2, hy + 5, '#1e3a8a', 8, 4);
      px(ctx, hx + 5, hy + 4, '#fde047', 2, 5);
    } else if (isPureSideBastion) {
      px(ctx, hx + 6, hy + 5, '#0f172a', 5, 2);
      px(ctx, hx + 8, hy + 5, '#fef08a', 2, 1);
      px(ctx, hx + 4, hy + 7, '#2b4c8c', 6, 3);
      px(ctx, hx + 7, hy + 8, '#93c5fd', 3, 1);
    } else {
      const vx = isFront ? hx + 2 : hx + 3;
      const vw = isFront ? 8 : 7;
      px(ctx, vx, hy + 5, '#0f172a', vw, 2);
      px(ctx, vx + 1, hy + 5, '#fef08a', 2, 1);
      px(ctx, vx + vw - 3, hy + 5, '#fef08a', 2, 1);
      px(ctx, hx + 5, hy + 4, '#fde047', 2, 5);
    }
    return;
  }

  // 0. Caldera Obsidian Helm — class-adapted endgame silhouette!
  if (helm && (helm.includes('caldera') || helm.includes('obsidian')) && !customStyle) {
    const isPureSideCaldera = !isFront && !isFrontDiag && !isBack && !isBackDiag;
    if (classId === 'wizard') {
      // Sculpted Pointed Volcanic Archmage Hat with curved tip, molten gold band & crisp 1x2 ember eyes!
      const sway = isFront || isBack ? 0 : pose === 'float1' || pose === 'mage_cast_r' || pose === 'mage_burst_cast' ? 1 : pose === 'mage_cast_l' ? -1 : 0;
      const hatSeam = '#170f1f';
      // Organic curved witch/archmage spire (2px curved tip -> 4px -> 6px -> 8px crown)
      px(ctx, hx + 5 + sway, hy - 6, hatSeam, 3, 2);
      px(ctx, hx + 6 + sway, hy - 5, '#4c3657', 2, 1);
      px(ctx, hx + 4 + sway, hy - 4, hatSeam, 4, 2);
      px(ctx, hx + 5 + sway, hy - 4, '#33253b', 2, 2);
      px(ctx, hx + 3, hy - 2, hatSeam, 6, 4);
      px(ctx, hx + 2, hy, hatSeam, 8, 3);
      px(ctx, hx + 3, hy - 1, '#33253b', 6, 3);
      px(ctx, hx + 4, hy - 1, '#63466e', 3, 2);
      px(ctx, hx + 4, hy - 2, '#7d5b8a', 2, 1);
      // Molten gold hatband + glowing solar clasp
      px(ctx, hx + 1, hy + 2, '#c2410c', 10, 2);
      px(ctx, hx + 2, hy + 2, '#fb923c', 7, 1);
      if (!isBack && !isBackDiag) {
        const bx = hx + (isFront ? 5 : isFrontDiag ? 6 : 7);
        px(ctx, bx - 1, hy + 1, '#ea580c', 3, 3);
        px(ctx, bx, hy + 1, '#fef08a', 1, 2);
        px(ctx, bx, hy + 1, '#ffffff', 1, 1);
      }
      // Sculpted curved brim with upturned outer tips & sunlit highlight edge
      px(ctx, hx - 2, hy + 4, hatSeam, 16, 2);
      px(ctx, hx - 1, hy + 3, hatSeam, 2, 1);
      px(ctx, hx + 11, hy + 3, hatSeam, 2, 1);
      px(ctx, hx - 1, hy + 4, '#c2410c', 14, 1);
      px(ctx, hx, hy + 4, '#fb923c', 7, 1);
      if (isBack) {
        px(ctx, hx + 2, hy + 6, '#473652', 8, 4);
        px(ctx, hx + 4, hy + 10, '#c28c63', 4, 1);
      } else if (isBackDiag) {
        px(ctx, hx + 2, hy + 6, '#473652', 7, 4);
        px(ctx, hx + 9, hy + 6, '#d9aa82', 1, 3);
        px(ctx, hx + 8, hy + 9, '#cbd5e1', 2, 1);
      } else if (isPureSideCaldera) {
        // True side profile: clean 1x2 glowing ember eye + silver wizard beard
        px(ctx, hx + 2, hy + 6, '#473652', 3, 3);
        px(ctx, hx + 5, hy + 6, '#c28c63', 5, 3);
        px(ctx, hx + 6, hy + 6, '#f2cca8', 4, 3);
        px(ctx, hx + 8, hy + 6, '#c2410c', 1, 1);
        px(ctx, hx + 8, hy + 7, '#fde047', 1, 1);
        px(ctx, hx + 5, hy + 9, '#cbd5e1', 5, 2);
        px(ctx, hx + 6, hy + 10, '#f8fafc', 3, 1);
      } else {
        const fx = isFront ? hx + 2 : hx + 3;
        const fw = isFront ? 8 : 7;
        px(ctx, fx, hy + 6, '#c28c63', fw, 3);
        px(ctx, fx, hy + 6, '#f2cca8', fw, 3);
        px(ctx, fx + 1, hy + 6, '#ffe5cc', fw - 2, 2);
        const eL = isFront ? hx + 4 : hx + 5;
        const eR = isFront ? hx + 7 : hx + 8;
        px(ctx, eL, hy + 6, '#c2410c', 1, 1);
        px(ctx, eL, hy + 7, '#fde047', 1, 1);
        px(ctx, eR, hy + 6, '#c2410c', 1, 1);
        px(ctx, eR, hy + 7, '#fde047', 1, 1);
        px(ctx, isFront ? hx + 3 : hx + 4, hy + 9, '#cbd5e1', 6, 2);
        px(ctx, isFront ? hx + 4 : hx + 5, hy + 10, '#f8fafc', 4, 1);
      }
      return;
    }
    if (classId === 'ranger') {
      // Sculpted Volcanic Shadow Cowl with rounded dome, crimson-gold trim & crisp 1x2 hunter eyes!
      const cowlSeam = '#170f12';
      if (!isFront && !isBack) {
        const tailW = isFrontDiag ? 3 : 4;
        px(ctx, hx - (tailW - 1), hy + 3, cowlSeam, tailW, 5);
        px(ctx, hx - (tailW - 2), hy + 4, '#431407', tailW - 1, 3);
        px(ctx, hx - (tailW - 2), hy + 4, '#7c2d12', Math.max(1, tailW - 2), 1);
      }
      px(ctx, hx + 2, hy, cowlSeam, 8, 10);
      px(ctx, hx + 1, hy + 1, cowlSeam, 10, 8);
      px(ctx, hx + 1, hy + 1, '#3b2e33', 10, 8);
      px(ctx, hx + 2, hy + 1, '#6b535c', 6, 2);
      px(ctx, hx + 2, hy + 2, '#9a3412', 8, 1);
      px(ctx, hx + 3, hy + 2, '#fb923c', 4, 1);
      if (isBack) {
        px(ctx, hx + 2, hy + 6, '#1f171a', 8, 4);
        px(ctx, hx + 4, hy + 6, '#431407', 4, 4);
        px(ctx, hx + 5, hy + 6, '#c2410c', 2, 3);
      } else if (isBackDiag) {
        px(ctx, hx + 2, hy + 5, '#1f171a', 7, 5);
        px(ctx, hx + 3, hy + 6, '#431407', 4, 4);
        px(ctx, hx + 9, hy + 5, '#c28c63', 1, 3);
      } else if (isPureSideCaldera) {
        // True side profile cowl opening with crisp 1x2 hunter eye & tapered chin
        px(ctx, hx + 5, hy + 3, '#1f171a', 5, 6);
        px(ctx, hx + 6, hy + 4, '#c28c63', 4, 5);
        px(ctx, hx + 7, hy + 5, '#f2cca8', 3, 3);
        px(ctx, hx + 4, hy + 9, '#c28c63', 3, 2);
        const eyeTop = pose === 'focus_stance' ? '#0f766e' : '#9a3412';
        const eyeBot = pose === 'focus_stance' ? '#2dd4bf' : '#fbbf24';
        px(ctx, hx + 8, hy + 5, eyeTop, 1, 1);
        px(ctx, hx + 8, hy + 6, eyeBot, 1, 1);
      } else {
        const fx = isFront ? hx + 2 : hx + 3;
        const fw = isFront ? 8 : 7;
        px(ctx, fx, hy + 4, '#c28c63', fw, 5);
        px(ctx, fx, hy + 5, '#f2cca8', fw, 3);
        px(ctx, fx + 1, hy + 5, '#ffe5cc', fw - 2, 2);
        px(ctx, fx + 1, hy + 8, '#e0b189', fw - 2, 1);
        px(ctx, hx + 4, hy + 9, '#c28c63', 4, 2);
        const eyeTop = pose === 'focus_stance' ? '#0f766e' : '#9a3412';
        const eyeBot = pose === 'focus_stance' ? '#2dd4bf' : '#fbbf24';
        const eL = isFront ? hx + 4 : hx + 5;
        const eR = isFront ? hx + 7 : hx + 8;
        px(ctx, eL, hy + 5, eyeTop, 1, 1);
        px(ctx, eL, hy + 6, eyeBot, 1, 1);
        px(ctx, eR, hy + 5, eyeTop, 1, 1);
        px(ctx, eR, hy + 6, eyeBot, 1, 1);
      }
      return;
    }
    // Sculpted Horned Volcanic Paladin Greathelm with curved magma-gold horns, rounded dome & glowing visor!
    const calderaSeam = '#12101a';
    // Outward-sweeping tapered curved horns (base 2px -> curved mid -> 1px sharp tip)
    px(ctx, hx - 1, hy - 1, calderaSeam, 3, 3);
    px(ctx, hx - 2, hy - 3, calderaSeam, 3, 3);
    px(ctx, hx - 1, hy - 3, '#fde047', 1, 2);
    px(ctx, hx, hy - 1, '#fb923c', 2, 2);
    px(ctx, hx + 10, hy - 1, calderaSeam, 3, 3);
    px(ctx, hx + 11, hy - 3, calderaSeam, 3, 3);
    px(ctx, hx + 12, hy - 3, '#fef08a', 1, 2);
    px(ctx, hx + 10, hy - 1, '#fb923c', 2, 2);
    // Tapered central magma crest plume
    px(ctx, hx + 4, hy - 3, '#9a3412', 4, 2);
    px(ctx, hx + 3, hy - 2, '#ea580c', 6, 2);
    px(ctx, hx + 4, hy - 2, '#fef08a', 3, 1);
    // Rounded sculpted obsidian steel dome (chamfered crown & tapered gorget chin)
    px(ctx, hx + 2, hy, calderaSeam, 8, 11);
    px(ctx, hx + 1, hy + 1, calderaSeam, 10, 9);
    px(ctx, hx + 1, hy + 1, '#2d2b38', 10, 8);
    px(ctx, hx + 2, hy + 9, '#17151f', 8, 1);
    px(ctx, hx + 2, hy + 1, '#58536b', 5, 3);
    px(ctx, hx + 3, hy + 1, '#847d9c', 2, 1);
    px(ctx, hx + 8, hy + 2, '#17151f', 3, 7);
    px(ctx, hx + 1, hy + 2, '#c2410c', 10, 1);
    px(ctx, hx + 2, hy + 2, '#fb923c', 5, 1);
    if (isBack) {
      px(ctx, hx + 5, hy + 1, '#fb923c', 2, 8);
      px(ctx, hx + 5, hy + 1, '#fef08a', 1, 4);
      px(ctx, hx + 2, hy + 8, '#17151f', 8, 2);
    } else if (isBackDiag) {
      px(ctx, hx + 4, hy + 1, '#fb923c', 2, 8);
      px(ctx, hx + 2, hy + 8, '#17151f', 8, 2);
      px(ctx, hx + 9, hy + 4, calderaSeam, 2, 2);
      px(ctx, hx + 10, hy + 4, '#fde047', 1, 1);
    } else if (isFront) {
      px(ctx, hx + 2, hy + 4, calderaSeam, 8, 2);
      px(ctx, hx + 5, hy + 3, '#fb923c', 2, 4);
      px(ctx, hx + 5, hy + 3, '#fef08a', 1, 2);
      px(ctx, hx + 3, hy + 4, '#fde047', 2, 1);
      px(ctx, hx + 7, hy + 4, '#fde047', 2, 1);
      px(ctx, hx + 4, hy + 7, '#474357', 4, 2);
    } else if (isFrontDiag) {
      px(ctx, hx + 2, hy + 4, calderaSeam, 9, 2);
      px(ctx, hx + 6, hy + 3, '#fb923c', 2, 4);
      px(ctx, hx + 6, hy + 3, '#fef08a', 1, 2);
      px(ctx, hx + 3, hy + 4, '#fde047', 2, 1);
      px(ctx, hx + 8, hy + 4, '#fde047', 2, 1);
      px(ctx, hx + 5, hy + 7, '#474357', 4, 2);
    } else {
      px(ctx, hx + 4, hy + 4, calderaSeam, 7, 2);
      px(ctx, hx + 6, hy + 3, '#fb923c', 2, 4);
      px(ctx, hx + 8, hy + 4, '#fde047', 2, 1);
      px(ctx, hx + 6, hy + 7, '#474357', 3, 2);
    }
    return;
  }

  // 1. Equipped Full Greathelms, Warhelms, Nasal Helms & Woodland Hoods (all 5 directional views!)
  const isPureSideHelm = !isFront && !isFrontDiag && !isBack && !isBackDiag;

  if (
    (helm === 'iron_coif' ||
      helm === 'vanguard_helm' ||
      helm === 'ironfang_vanguard_helm' ||
      helm === 'siegebreaker_helm') &&
    !customStyle
  ) {
    const isVanguard =
      helm === 'vanguard_helm' || helm === 'ironfang_vanguard_helm' || helm === 'siegebreaker_helm';
    const isSiegebreaker = helm === 'siegebreaker_helm';
    const domeM = isSiegebreaker ? '#52525b' : isVanguard ? '#dce6f5' : FORGED_STEEL.lit;
    const domeH = isSiegebreaker ? '#a1a1aa' : isVanguard ? '#ffffff' : FORGED_STEEL.hi;
    const domeD = isSiegebreaker ? '#27272a' : isVanguard ? '#7c8ea8' : FORGED_STEEL.dark;
    const steelSeam = shadeHex(domeD, 0.65);
    const plumeM = isSiegebreaker ? '#991b1b' : isVanguard ? '#dc2626' : '#c9382e';
    const plumeH = isVanguard ? WARM_BRASS.hi : WARM_BRASS.lit;
    if (classId === 'wizard') {
      drawPointedWizardHat(ctx, hx, hy, pose, isFront, isFrontDiag, isBack, isBackDiag, {
        hatM: isSiegebreaker ? '#3f3f46' : isVanguard ? '#334155' : '#475569',
        hatH: domeH,
        hatHi: '#f8fafc',
        hatD: domeD,
        bandD: plumeM,
        bandH: plumeH,
        gemM: isVanguard ? '#facc15' : '#38bdf8',
        gemHi: '#fef9c3',
        eyeTop: '#1e3a8a',
        eyeBot: isVanguard ? '#fde047' : '#38bdf8',
        beardD: '#cbd5e1',
        beardH: '#f8fafc'
      });
      return;
    }
    if (classId === 'ranger') {
      drawClassScoutHood(
        ctx,
        hx,
        hy,
        pose,
        isFront,
        isFrontDiag,
        isBack,
        isBackDiag,
        isSiegebreaker ? '#3f3f46' : isVanguard ? '#3b4a61' : '#475569',
        domeM,
        domeD,
        plumeM,
        '#fde047'
      );
      return;
    }
    if (isFront || isBack) {
      px(ctx, hx + 4, hy - (isVanguard ? 4 : 3), shadeHex(plumeM, 0.55), 4, isVanguard ? 5 : 4);
      px(ctx, hx + 5, hy - (isVanguard ? 3 : 2), plumeH, 2, isVanguard ? 3 : 2);
      px(ctx, hx + 5, hy - (isVanguard ? 3 : 2), '#fffbeb', 1, 1);
      px(ctx, hx + 4, hy - 1, plumeM, 4, 2);
      if (isVanguard) {
        px(ctx, hx - 1, hy + 1, WARM_BRASS.deep, 2, 4);
        px(ctx, hx + 11, hy + 1, WARM_BRASS.deep, 2, 4);
        px(ctx, hx, hy + 2, WARM_BRASS.hi, 1, 2);
        px(ctx, hx + 11, hy + 2, WARM_BRASS.hi, 1, 2);
      }
    } else if (isFrontDiag || isBackDiag) {
      px(ctx, hx, hy - 2, shadeHex(plumeM, 0.55), 7, 3);
      px(ctx, hx + 1, hy - 1, plumeM, 5, 2);
      px(ctx, hx + 2, hy - 3, shadeHex(plumeM, 0.55), 6, 3);
      px(ctx, hx + 3, hy - 2, plumeH, 4, 2);
      px(ctx, hx + 4, hy - 2, '#fffbeb', 2, 1);
    } else {
      px(ctx, hx - 2, hy - 2, shadeHex(plumeM, 0.55), 8, 3);
      px(ctx, hx - 1, hy - 1, plumeM, 6, 2);
      px(ctx, hx + 1, hy - 3, shadeHex(plumeM, 0.55), 7, 3);
      px(ctx, hx + 2, hy - 2, plumeH, 5, 2);
      px(ctx, hx + 3, hy - 2, '#fffbeb', 3, 1);
    }
    // Rounded sculpted steel dome with top-left specular gleam & tapered lower chin bevel
    px(ctx, hx + 2, hy, steelSeam, 8, 11);
    px(ctx, hx + 1, hy + 1, steelSeam, 10, 9);
    px(ctx, hx + 1, hy + 1, domeM, 10, 8);
    px(ctx, hx + 2, hy + 9, domeD, 8, 1);
    px(ctx, hx + 2, hy + 1, domeH, 5, 3);
    px(ctx, hx + 3, hy + 1, '#ffffff', 2, 1);
    px(ctx, hx + 8, hy + 2, domeD, 3, 7);
    if (isVanguard) {
      px(ctx, hx + 1, hy + 2, WARM_BRASS.lit, 10, 1);
    }
    if (isBack) {
      px(ctx, hx + 4, hy + 1, plumeM, 4, 4);
      px(ctx, hx + 5, hy + 1, plumeH, 2, 3);
      px(ctx, hx + 5, hy + 5, domeH, 2, 4);
      px(ctx, hx + 1, hy + 8, '#6c7a91', 10, 2);
    } else if (isBackDiag) {
      px(ctx, hx + 2, hy + 1, plumeM, 4, 4);
      px(ctx, hx + 3, hy + 1, plumeH, 2, 3);
      px(ctx, hx + 4, hy + 5, domeH, 2, 4);
      px(ctx, hx + 1, hy + 8, '#6c7a91', 9, 2);
      px(ctx, hx + 9, hy + 4, outline, 2, 2);
      px(ctx, hx + 10, hy + 4, isVanguard ? '#fde047' : '#bae6fd', 1, 1);
    } else if (isFront) {
      px(ctx, hx + 2, hy + 4, outline, 8, 2);
      px(ctx, hx + 5, hy + 4, isVanguard ? '#fde047' : domeH, 2, 3);
      px(ctx, hx + 3, hy + 4, isVanguard ? '#fef08a' : '#bae6fd', 2, 1);
      px(ctx, hx + 7, hy + 4, isVanguard ? '#fef08a' : '#bae6fd', 2, 1);
    } else if (isFrontDiag) {
      px(ctx, hx + 2, hy + 4, outline, 9, 2);
      px(ctx, hx + 6, hy + 4, isVanguard ? '#fde047' : domeH, 2, 3);
      px(ctx, hx + 3, hy + 4, isVanguard ? '#fef08a' : '#bae6fd', 2, 1);
      px(ctx, hx + 8, hy + 4, isVanguard ? '#fef08a' : '#bae6fd', 2, 1);
    } else {
      px(ctx, hx + 4, hy + 4, outline, 7, 2);
      px(ctx, hx + 6, hy + 4, isVanguard ? '#fde047' : domeH, 2, 3);
      px(ctx, hx + 8, hy + 4, isVanguard ? '#fef08a' : '#bae6fd', 2, 1);
    }
    return;
  }

  // 1b. Menacing Horned Slayer Warhelms (Black / Imbued Violet / Obsidian Magma)
  if (
    (helm === 'slayer_helm' || helm === 'slayer_helm_imbued' || helm === 'slayer_helm_obsidian') &&
    !customStyle
  ) {
    const isImbued = helm === 'slayer_helm_imbued';
    const isObsidian = helm === 'slayer_helm_obsidian';
    const eyeCol = isObsidian ? '#fb923c' : isImbued ? '#c084fc' : '#ef4444';
    const eyeHi = isObsidian ? '#fef08a' : isImbued ? '#f3e8ff' : '#fecaca';
    const hornM = isObsidian ? '#ea580c' : isImbued ? '#9333ea' : '#d6cfc2';
    const hornH = isObsidian ? '#fde047' : isImbued ? '#e9d5ff' : '#ffffff';
    const slayerSeam = '#121017';
    // Twin curved sweeping warhelm horns tapering to sharp 1px tips
    px(ctx, hx - 1, hy - 1, slayerSeam, 3, 3);
    px(ctx, hx - 2, hy - 3, slayerSeam, 3, 3);
    px(ctx, hx - 1, hy - 3, hornH, 1, 2);
    px(ctx, hx, hy - 1, hornM, 2, 2);
    px(ctx, hx + 10, hy - 1, slayerSeam, 3, 3);
    px(ctx, hx + 11, hy - 3, slayerSeam, 3, 3);
    px(ctx, hx + 12, hy - 3, hornH, 1, 2);
    px(ctx, hx + 10, hy - 1, hornM, 2, 2);
    // Rounded dark charcoal skull-plate dome with beveled top-left specular gleam
    px(ctx, hx + 2, hy, slayerSeam, 8, 11);
    px(ctx, hx + 1, hy + 1, slayerSeam, 10, 9);
    px(ctx, hx + 1, hy + 1, '#222029', 10, 8);
    px(ctx, hx + 2, hy + 9, '#141218', 8, 1);
    px(ctx, hx + 2, hy + 1, '#494559', 5, 3);
    px(ctx, hx + 3, hy + 1, '#6b6680', 2, 1);
    px(ctx, hx + 8, hy + 2, '#141218', 3, 7);
    if (isBack) {
      px(ctx, hx + 5, hy + 1, eyeCol, 2, 7);
      px(ctx, hx + 5, hy + 1, eyeHi, 1, 3);
      px(ctx, hx + 2, hy + 8, '#141218', 8, 2);
    } else if (isBackDiag) {
      px(ctx, hx + 4, hy + 1, eyeCol, 2, 7);
      px(ctx, hx + 2, hy + 8, '#141218', 8, 2);
      px(ctx, hx + 9, hy + 4, eyeCol, 2, 1);
    } else {
      // Sculpted breather jaw grille + fierce glowing predator eye slits
      const gx = isFront ? hx + 3 : isFrontDiag ? hx + 4 : hx + 6;
      const gw = isPureSideHelm ? 4 : 6;
      px(ctx, gx, hy + 7, '#575366', gw, 2);
      px(ctx, gx + 1, hy + 7, '#76718a', Math.max(2, gw - 2), 1);
      px(ctx, gx + 1, hy + 8, '#141218', Math.max(2, gw - 2), 1);
      if (isFront) {
        px(ctx, hx + 2, hy + 4, slayerSeam, 8, 2);
        px(ctx, hx + 3, hy + 4, eyeCol, 2, 1);
        px(ctx, hx + 7, hy + 4, eyeCol, 2, 1);
        px(ctx, hx + 4, hy + 4, eyeHi, 1, 1);
        px(ctx, hx + 7, hy + 4, eyeHi, 1, 1);
      } else if (isFrontDiag) {
        px(ctx, hx + 2, hy + 4, slayerSeam, 9, 2);
        px(ctx, hx + 4, hy + 4, eyeCol, 2, 1);
        px(ctx, hx + 8, hy + 4, eyeCol, 2, 1);
        px(ctx, hx + 5, hy + 4, eyeHi, 1, 1);
        px(ctx, hx + 8, hy + 4, eyeHi, 1, 1);
      } else {
        px(ctx, hx + 5, hy + 4, slayerSeam, 6, 2);
        px(ctx, hx + 7, hy + 4, eyeCol, 2, 1);
        px(ctx, hx + 8, hy + 4, eyeHi, 1, 1);
      }
    }
    return;
  }

  // 1c. Open-Face Forged Nasal / Barbute Helms (Bronze Pioneer, Bronze Bulwark, Heartland Forged) — class-adapted!
  if (
    (helm === 'bronze_traveler_helm' || helm === 'bronze_bulwark_helm' || helm === 'heartland_ward_helm') &&
    !customStyle
  ) {
    const isHeartland = helm === 'heartland_ward_helm';
    const isBulwark = helm === 'bronze_bulwark_helm';
    const mCol = '#c96f1d';
    const hCol = isBulwark ? '#fde68a' : '#f5b041';
    const dCol = isHeartland ? '#7c4422' : '#78350f';
    const bandCol = isHeartland ? '#e2e8f0' : isBulwark ? '#94a3b8' : '#854d1b';
    if (classId === 'wizard') {
      // Class-adapted Bronze/Heartland Battlemage Pointed Hat with bronze-trimmed band & arcane focus clasp!
      drawPointedWizardHat(ctx, hx, hy, pose, isFront, isFrontDiag, isBack, isBackDiag, {
        hatM: isHeartland ? '#28527a' : isBulwark ? '#1e3a5f' : '#3a4b63',
        hatH: isHeartland ? '#4b86b4' : isBulwark ? '#3b6ea5' : '#5e738f',
        hatHi: '#bae6fd',
        hatD: '#172538',
        bandD: dCol,
        bandH: hCol,
        gemM: mCol,
        gemHi: '#fef08a',
        eyeTop: '#1e4a7a',
        eyeBot: '#38bdf8',
        beardD: '#cbd5e1',
        beardH: '#f8fafc'
      });
      return;
    }
    if (classId === 'ranger') {
      // Class-adapted Bronze/Heartland Scout Hood with hammered bronze brow-guard!
      drawClassScoutHood(
        ctx,
        hx,
        hy,
        pose,
        isFront,
        isFrontDiag,
        isBack,
        isBackDiag,
        isHeartland ? '#2c4f38' : isBulwark ? '#4a3520' : '#5c3f24',
        isHeartland ? '#4d825e' : '#855834',
        isHeartland ? '#172b1e' : '#2e1e10',
        hCol,
        '#fde68a'
      );
      return;
    }
    const helmSeam = shadeHex(dCol, 0.65);
    if (isBulwark) {
      px(ctx, hx + 4, hy - 2, helmSeam, 4, 3);
      px(ctx, hx + 5, hy - 1, '#cbd5e1', 2, 2);
    } else if (isHeartland) {
      px(ctx, hx + 4, hy - 1, helmSeam, 4, 2);
      px(ctx, hx + 5, hy - 1, '#f1f5f9', 2, 1);
    }
    px(ctx, hx + 2, hy, helmSeam, isPureSideHelm ? 7 : 8, 10);
    px(ctx, hx + 1, hy + 1, helmSeam, isPureSideHelm ? 9 : 10, 8);
    px(ctx, hx + 1, hy + 1, mCol, isPureSideHelm ? 9 : 10, 8);
    px(ctx, hx + 2, hy + 1, hCol, isPureSideHelm ? 5 : 6, 2);
    px(ctx, hx + 1, hy + 3, bandCol, isPureSideHelm ? 9 : 10, 1);
    if (isBack) {
      px(ctx, hx + 1, hy + 7, dCol, 10, 2);
      px(ctx, hx + 5, hy + 1, hCol, 2, 6);
      px(ctx, hx + 4, hy + 9, '#c7936c', 4, 2);
    } else if (isBackDiag) {
      px(ctx, hx + 1, hy + 7, dCol, 9, 2);
      px(ctx, hx + 4, hy + 1, hCol, 2, 6);
      px(ctx, hx + 9, hy + 6, '#d9aa82', 1, 2);
      px(ctx, hx + 4, hy + 9, '#c7936c', 4, 2);
    } else if (isPureSideHelm) {
      // Clean side profile face tucked under nasal helm brow with crisp 1x2 eye & neck
      px(ctx, hx + 5, hy + 4, '#c7936c', 5, 5);
      px(ctx, hx + 6, hy + 5, '#f2caa4', 4, 3);
      px(ctx, hx + 6, hy + 8, '#e3b58e', 3, 1);
      px(ctx, hx + 4, hy + 9, '#c7936c', 3, 2);
      px(ctx, hx + 8, hy + 5, WORLD_INK.primary, 1, 1);
      px(ctx, hx + 8, hy + 6, '#4a3326', 1, 1);
      px(ctx, hx + 1, hy + 4, mCol, 4, 5);
      px(ctx, hx + 1, hy + 7, dCol, 4, 2);
    } else {
      const fx = isFront ? hx + 2 : hx + 3;
      const fw = isFront ? 8 : 7;
      px(ctx, fx, hy + 4, '#c7936c', fw, 5);
      px(ctx, fx, hy + 5, '#f2caa4', fw, 3);
      px(ctx, fx + 1, hy + 8, '#e3b58e', fw - 2, 1);
      px(ctx, hx + 4, hy + 9, '#c7936c', 4, 2);
      const eL = isFront ? hx + 4 : hx + 5;
      const eR = isFront ? hx + 7 : hx + 8;
      px(ctx, eL, hy + 5, WORLD_INK.primary, 1, 1);
      px(ctx, eL, hy + 6, '#4a3326', 1, 1);
      px(ctx, eR, hy + 5, WORLD_INK.primary, 1, 1);
      px(ctx, eR, hy + 6, '#4a3326', 1, 1);
      // Forged nasal guard bar down bridge of nose
      px(ctx, isFront ? hx + 5 : hx + 6, hy + 4, hCol, 2, 3);
      px(ctx, hx + 1, hy + 4, dCol, 1, 5);
      if (isFront) px(ctx, hx + 10, hy + 4, dCol, 1, 5);
    }
    return;
  }

  // 1d. Endgame & Specialty Full Greathelms (Dune Sunhelm, Frostguard, Ashen Warhelm, Sanctuary Crown-Helm) — class-adapted!
  if (
    (helm === 'dune_sunhelm' ||
      helm === 'frostguard_helm' ||
      helm === 'ashen_warhelm' ||
      helm === 'sanctuary_helm') &&
    !customStyle
  ) {
    const isDune = helm === 'dune_sunhelm';
    const isFrost = helm === 'frostguard_helm';
    const isAshen = helm === 'ashen_warhelm';
    const domeM = isDune ? '#e5b94c' : isFrost ? '#9333ea' : isAshen ? '#383336' : '#0ea5e9';
    const domeH = isDune ? '#fff7cc' : isFrost ? '#e9d5ff' : isAshen ? '#6e646a' : '#bae6fd';
    const domeD = isDune ? '#9c6e18' : isFrost ? '#581c87' : isAshen ? '#1c181a' : '#075985';
    const trimCol = isDune ? '#f8fafc' : isFrost ? '#f97316' : isAshen ? '#fb923c' : '#f97316';
    const eyeCol = isDune ? '#fef08a' : isFrost ? '#67e8f9' : isAshen ? '#fb923c' : '#f3e8ff';
    if (classId === 'wizard') {
      drawPointedWizardHat(ctx, hx, hy, pose, isFront, isFrontDiag, isBack, isBackDiag, {
        hatM: domeM,
        hatH: domeH,
        hatHi: '#ffffff',
        hatD: domeD,
        bandD: shadeHex(trimCol, 0.72),
        bandH: trimCol,
        gemM: eyeCol,
        gemHi: '#ffffff',
        eyeTop: domeD,
        eyeBot: eyeCol,
        beardD: '#cbd5e1',
        beardH: '#f8fafc'
      });
      return;
    }
    if (classId === 'ranger') {
      drawClassScoutHood(
        ctx,
        hx,
        hy,
        pose,
        isFront,
        isFrontDiag,
        isBack,
        isBackDiag,
        domeM,
        domeH,
        domeD,
        trimCol,
        eyeCol
      );
      return;
    }
    const helmSeam = shadeHex(domeD, 0.62);
    if (isFrost || isAshen) {
      // Swept curved frost-crystal / forged-iron horns tapering to sharp tips
      const hMid = isFrost ? '#bae6fd' : '#a8a29e';
      const hTip = isFrost ? '#ffffff' : '#e7e5e4';
      px(ctx, hx - 1, hy - 1, helmSeam, 3, 3);
      px(ctx, hx - 2, hy - 3, helmSeam, 3, 3);
      px(ctx, hx - 1, hy - 3, hTip, 1, 2);
      px(ctx, hx, hy - 1, hMid, 2, 2);
      px(ctx, hx + 10, hy - 1, helmSeam, 3, 3);
      px(ctx, hx + 11, hy - 3, helmSeam, 3, 3);
      px(ctx, hx + 12, hy - 3, hTip, 1, 2);
      px(ctx, hx + 10, hy - 1, hMid, 2, 2);
    } else if (isDune) {
      // Sculpted sunburst spire & flowing desert keffiyeh neck-drape
      px(ctx, hx + 5, hy - 4, helmSeam, 2, 2);
      px(ctx, hx + 4, hy - 2, helmSeam, 4, 3);
      px(ctx, hx + 5, hy - 3, '#fef08a', 2, 3);
      px(ctx, hx + 5, hy - 3, '#ffffff', 1, 1);
      px(ctx, hx - 1, hy + 6, '#94a3b8', 3, 5);
      px(ctx, hx, hy + 6, '#f8fafc', 2, 4);
    } else {
      // Sanctuary tri-alloy Starlight violet crest & Magma-gold feathered cheek-wings
      px(ctx, hx + 4, hy - 3, '#581c87', 4, 2);
      px(ctx, hx + 3, hy - 2, '#581c87', 6, 3);
      px(ctx, hx + 4, hy - 2, '#a855f7', 4, 2);
      px(ctx, hx + 5, hy - 2, '#f3e8ff', 2, 2);
      px(ctx, hx + 5, hy - 2, '#ffffff', 1, 1);
      px(ctx, hx - 1, hy, '#9a3412', 2, 4);
      px(ctx, hx - 1, hy + 1, '#fef08a', 1, 2);
      px(ctx, hx + 11, hy, '#9a3412', 2, 4);
      px(ctx, hx + 11, hy + 1, '#fef08a', 1, 2);
    }
    // Rounded sculpted dome with top-left glint & tapered chin bevel
    px(ctx, hx + 2, hy, helmSeam, 8, 11);
    px(ctx, hx + 1, hy + 1, helmSeam, 10, 9);
    px(ctx, hx + 1, hy + 1, domeM, 10, 8);
    px(ctx, hx + 2, hy + 9, domeD, 8, 1);
    px(ctx, hx + 2, hy + 1, domeH, 5, 3);
    px(ctx, hx + 3, hy + 1, '#ffffff', 2, 1);
    px(ctx, hx + 8, hy + 2, domeD, 3, 7);
    px(ctx, hx + 1, hy + 2, trimCol, 10, 1);
    if (isBack) {
      px(ctx, hx + 5, hy + 1, trimCol, 2, 8);
      px(ctx, hx + 2, hy + 8, isDune ? '#f8fafc' : domeD, 8, 2);
    } else if (isBackDiag) {
      px(ctx, hx + 4, hy + 1, trimCol, 2, 8);
      px(ctx, hx + 2, hy + 8, isDune ? '#f8fafc' : domeD, 8, 2);
      px(ctx, hx + 9, hy + 4, eyeCol, 2, 1);
    } else if (isFront) {
      px(ctx, hx + 2, hy + 4, helmSeam, 8, 2);
      px(ctx, hx + 5, hy + 3, trimCol, 2, 4);
      px(ctx, hx + 3, hy + 4, eyeCol, 2, 1);
      px(ctx, hx + 7, hy + 4, eyeCol, 2, 1);
    } else if (isFrontDiag) {
      px(ctx, hx + 2, hy + 4, helmSeam, 9, 2);
      px(ctx, hx + 6, hy + 3, trimCol, 2, 4);
      px(ctx, hx + 3, hy + 4, eyeCol, 2, 1);
      px(ctx, hx + 8, hy + 4, eyeCol, 2, 1);
    } else {
      px(ctx, hx + 4, hy + 4, helmSeam, 7, 2);
      px(ctx, hx + 6, hy + 3, trimCol, 2, 4);
      px(ctx, hx + 8, hy + 4, eyeCol, 2, 1);
    }
    return;
  }

  // 1e. Woodland Hoods, Runewoven Cowls, Herbalist Hood & Era 2 Frontier Hoods
  if (
    (helm === 'briarstalker_hood' ||
      helm === 'oak_runecowl' ||
      helm === 'herbalist_hood' ||
      helm === 'frontier_artisan_hood' ||
      helm === 'hexweave_hood' ||
      helm === 'timberland_stalker_cap') &&
    !customStyle
  ) {
    const isOak = helm === 'oak_runecowl' || helm === 'frontier_artisan_hood';
    const isHerbalist = helm === 'herbalist_hood' || helm === 'timberland_stalker_cap';
    const isHexweave = helm === 'hexweave_hood';
    const hoodM = isHexweave ? '#2d4a22' : isOak ? '#5c3d24' : isHerbalist ? '#3a6e4c' : '#25422c';
    const hoodH = isHexweave ? '#65a30d' : isOak ? '#8c5f3a' : isHerbalist ? '#62a878' : '#3d6e48';
    const hoodD = isHexweave ? '#1a2e14' : isOak ? '#362212' : isHerbalist ? '#21422c' : '#142618';
    const trimCol = isHexweave ? '#bef264' : isOak ? '#f59e0b' : isHerbalist ? '#fde047' : '#eab308';
    const hoodSeam = shadeHex(hoodD, 0.72);
    if (!isFront && !isBack) {
      const tailW = isFrontDiag ? 3 : 4;
      px(ctx, hx - (tailW - 1), hy + 3, hoodSeam, tailW, 5);
      px(ctx, hx - (tailW - 2), hy + 4, hoodD, tailW - 1, 3);
    }
    px(ctx, hx + 2, hy, hoodSeam, 8, 10);
    px(ctx, hx + 1, hy + 1, hoodSeam, 10, 8);
    px(ctx, hx + 1, hy + 1, hoodM, 10, 8);
    px(ctx, hx + 2, hy + 1, hoodH, 6, 3);
    px(ctx, hx + 2, hy + 2, trimCol, 8, 1);
    if (isHerbalist) {
      // Tiny golden sunleaf blossom sprig tucked at crown of Herbalist Hood
      px(ctx, hx + 8, hy, '#4ade80', 2, 2);
      px(ctx, hx + 9, hy - 1, '#fef08a', 2, 2);
    }
    if (isBack) {
      px(ctx, hx + 2, hy + 6, hoodD, 8, 4);
      px(ctx, hx + 5, hy + 6, trimCol, 2, 3);
    } else if (isBackDiag) {
      px(ctx, hx + 2, hy + 5, hoodD, 7, 5);
      px(ctx, hx + 9, hy + 5, '#c7936c', 1, 3);
    } else if (isPureSideHelm) {
      px(ctx, hx + 5, hy + 3, hoodD, 5, 6);
      px(ctx, hx + 6, hy + 4, '#c7936c', 4, 5);
      px(ctx, hx + 7, hy + 5, '#f2caa4', 3, 3);
      px(ctx, hx + 4, hy + 9, '#c7936c', 3, 2);
      px(ctx, hx + 8, hy + 5, isOak ? '#166534' : WORLD_INK.primary, 1, 1);
      px(ctx, hx + 8, hy + 6, isOak ? '#34d399' : '#4a3326', 1, 1);
    } else {
      const fx = isFront ? hx + 2 : hx + 3;
      const fw = isFront ? 8 : 7;
      px(ctx, fx, hy + 4, '#c7936c', fw, 5);
      px(ctx, fx, hy + 5, '#f2caa4', fw, 3);
      px(ctx, fx + 1, hy + 8, '#e3b58e', fw - 2, 1);
      px(ctx, hx + 4, hy + 9, '#c7936c', 4, 2);
      if (isOak) px(ctx, isFront ? hx + 5 : hx + 6, hy + 2, '#86efac', 2, 2);
      const eyeTop = isOak ? '#166534' : WORLD_INK.primary;
      const eyeBot = isOak ? '#34d399' : '#4a3326';
      const eL = isFront ? hx + 4 : hx + 5;
      const eR = isFront ? hx + 7 : hx + 8;
      px(ctx, eL, hy + 5, eyeTop, 1, 1);
      px(ctx, eL, hy + 6, eyeBot, 1, 1);
      px(ctx, eR, hy + 5, eyeTop, 1, 1);
      px(ctx, eR, hy + 6, eyeBot, 1, 1);
    }
    return;
  }

  // 1f. Prospector's Miner Helm (brushed brass-iron dome with glowing headlamp crystal!)
  if (helm === 'prospector_helm' && !customStyle) {
    const minerSeam = '#4a3014';
    px(ctx, hx + 2, hy, minerSeam, isPureSideHelm ? 7 : 8, 5);
    px(ctx, hx + 1, hy + 1, minerSeam, isPureSideHelm ? 9 : 10, 4);
    px(ctx, hx + 1, hy + 1, '#a17335', isPureSideHelm ? 9 : 10, 3);
    px(ctx, hx + 2, hy + 1, '#e0b35e', isPureSideHelm ? 5 : 6, 2);
    px(ctx, hx + (isPureSideHelm ? 1 : 0), hy + 4, '#6b4719', isPureSideHelm ? 10 : 12, 1);
    if (!isBack && !isBackDiag) {
      // Glowing warm lantern headlamp mounted on the miner's brow
      const lx = isFront ? hx + 4 : isFrontDiag ? hx + 5 : hx + 7;
      px(ctx, lx, hy + 1, minerSeam, 4, 3);
      px(ctx, lx + 1, hy + 1, '#fde047', 2, 2);
      px(ctx, lx + 1, hy + 1, '#ffffff', 1, 1);
    }
    if (isBack) {
      px(ctx, hx + 1, hy + 5, '#593818', 10, 4);
      px(ctx, hx + 4, hy + 9, '#c7936c', 4, 2);
    } else if (isBackDiag) {
      px(ctx, hx + 1, hy + 5, '#593818', 8, 4);
      px(ctx, hx + 9, hy + 6, '#d9aa82', 1, 2);
      px(ctx, hx + 4, hy + 9, '#c7936c', 4, 2);
    } else if (isPureSideHelm) {
      px(ctx, hx + 1, hy + 5, '#593818', 4, 4);
      px(ctx, hx + 5, hy + 5, '#c7936c', 5, 4);
      px(ctx, hx + 6, hy + 5, '#f2caa4', 4, 3);
      px(ctx, hx + 4, hy + 9, '#c7936c', 3, 2);
      px(ctx, hx + 8, hy + 5, WORLD_INK.primary, 1, 1);
      px(ctx, hx + 8, hy + 6, '#4a3326', 1, 1);
    } else {
      const fx = isFront ? hx + 2 : hx + 3;
      const fw = isFront ? 8 : 7;
      px(ctx, fx, hy + 5, '#f2caa4', fw, 3);
      px(ctx, fx + 1, hy + 8, '#e3b58e', fw - 2, 1);
      px(ctx, hx + 4, hy + 9, '#c7936c', 4, 2);
      const eL = isFront ? hx + 4 : hx + 5;
      const eR = isFront ? hx + 7 : hx + 8;
      px(ctx, eL, hy + 5, WORLD_INK.primary, 1, 1);
      px(ctx, eL, hy + 6, '#4a3326', 1, 1);
      px(ctx, eR, hy + 5, WORLD_INK.primary, 1, 1);
      px(ctx, eR, hy + 6, '#4a3326', 1, 1);
    }
    return;
  }

  // 1g. Archivist's Reading Spectacles (scholar brass frames with pale sky lens glint, showing full hair!)
  if (helm === 'archivist_spectacles' && !customStyle) {
    // Neat dark-walnut scholar hair crown with soft forehead bangs
    px(ctx, hx + 2, hy + 1, '#3b281c', isPureSideHelm ? 7 : 8, 4);
    px(ctx, hx + 1, hy + 2, '#5c3f2b', isPureSideHelm ? 8 : 10, 3);
    px(ctx, hx + 3, hy + 1, '#7a563d', isPureSideHelm ? 4 : 5, 1);
    if (isBack) {
      px(ctx, hx + 1, hy + 4, '#3b281c', 10, 5);
      px(ctx, hx + 4, hy + 9, '#c7936c', 4, 2);
    } else if (isBackDiag) {
      px(ctx, hx + 1, hy + 4, '#3b281c', 8, 5);
      px(ctx, hx + 9, hy + 6, '#d9aa82', 1, 2);
      px(ctx, hx + 4, hy + 9, '#c7936c', 4, 2);
    } else if (isPureSideHelm) {
      px(ctx, hx + 1, hy + 4, '#3b281c', 4, 5);
      px(ctx, hx + 5, hy + 5, '#c7936c', 5, 4);
      px(ctx, hx + 6, hy + 5, '#f2caa4', 4, 3);
      px(ctx, hx + 4, hy + 9, '#c7936c', 3, 2);
      // Side brass temple arm + lens rim
      px(ctx, hx + 5, hy + 5, '#d4a028', 2, 1);
      px(ctx, hx + 7, hy + 4, '#d4a028', 3, 3);
      px(ctx, hx + 8, hy + 5, '#bae6fd', 1, 1);
      px(ctx, hx + 8, hy + 6, '#1e293b', 1, 1);
    } else {
      const fx = isFront ? hx + 2 : hx + 3;
      const fw = isFront ? 8 : 7;
      px(ctx, fx, hy + 5, '#f2caa4', fw, 3);
      px(ctx, fx + 1, hy + 8, '#e3b58e', fw - 2, 1);
      px(ctx, hx + 4, hy + 9, '#c7936c', 4, 2);
      const eL = isFront ? hx + 3 : hx + 4;
      const eR = isFront ? hx + 7 : hx + 8;
      // Twin round brass spectacle frames + bridge + crisp lens glint
      px(ctx, eL, hy + 4, '#d4a028', 3, 3);
      px(ctx, eR, hy + 4, '#d4a028', 3, 3);
      px(ctx, eL + 3, hy + 5, '#facc15', eR - (eL + 3), 1);
      px(ctx, eL + 1, hy + 5, '#e0f2fe', 1, 1);
      px(ctx, eR + 1, hy + 5, '#e0f2fe', 1, 1);
      px(ctx, eL + 1, hy + 6, '#1e293b', 1, 1);
      px(ctx, eR + 1, hy + 6, '#1e293b', 1, 1);
    }
    return;
  }

  // 2. Wizard Iconic Pointed Sapphire Hat (Initiate Robe + no helm/custom hair override)
  if (!helm && !customStyle && !customColor && classId === 'wizard' && armor === 'initiate_robe') {
    const sway = isFront || isBack ? 0 : pose === 'float1' || pose === 'mage_cast_r' || pose === 'mage_burst_cast' ? 1 : pose === 'mage_cast_l' ? -1 : 0;
    const hatSeam = '#162d4f';
    // Organic curved pointed wizard spire (tapered tip curling slightly with cast/float sway)
    px(ctx, hx + 5 + sway, hy - 6, hatSeam, 3, 2);
    px(ctx, hx + 6 + sway, hy - 5, '#5596e6', 2, 1);
    px(ctx, hx + 4 + sway, hy - 4, hatSeam, 4, 2);
    px(ctx, hx + 5 + sway, hy - 4, '#2d62a3', 2, 2);
    px(ctx, hx + 3, hy - 2, hatSeam, 6, 4);
    px(ctx, hx + 2, hy, hatSeam, 8, 3);
    px(ctx, hx + 3, hy - 1, '#2d62a3', 6, 3);
    px(ctx, hx + 4, hy - 1, '#5596e6', 3, 2);
    px(ctx, hx + 4, hy - 2, '#93c5fd', 2, 1);
    // Warm gold hatband & gleaming sapphire-gold buckle
    px(ctx, hx + 1, hy + 2, '#c79228', 10, 2);
    px(ctx, hx + 2, hy + 2, '#eab844', 7, 1);
    if (!isBack && !isBackDiag) {
      const bx = hx + (isFront ? 5 : isFrontDiag ? 6 : 7);
      px(ctx, bx - 1, hy + 1, '#eab844', 3, 3);
      px(ctx, bx, hy + 1, '#fffbeb', 1, 2);
      px(ctx, bx, hy + 1, '#ffffff', 1, 1);
    }
    // Sculpted curved brim with upturned wing tips & sunlit ridge
    px(ctx, hx - 2, hy + 4, hatSeam, 16, 2);
    px(ctx, hx - 1, hy + 3, hatSeam, 2, 1);
    px(ctx, hx + 11, hy + 3, hatSeam, 2, 1);
    px(ctx, hx - 1, hy + 4, '#2d62a3', 14, 1);
    px(ctx, hx, hy + 4, '#5596e6', 8, 1);
    px(ctx, hx + 1, hy + 4, '#93c5fd', 4, 1);
    if (isBack) {
      px(ctx, hx + 2, hy + 6, '#cbd5e1', 8, 4);
      px(ctx, hx + 4, hy + 10, '#c7936c', 4, 1);
    } else if (isBackDiag) {
      px(ctx, hx + 2, hy + 6, '#cbd5e1', 7, 4);
      px(ctx, hx + 9, hy + 6, '#d9aa82', 1, 3);
      px(ctx, hx + 8, hy + 9, '#e2e8f0', 2, 1);
    } else if (!isFront && !isFrontDiag) {
      // Clean side profile face beneath Wizard brim (1 crisp 1x2 arcane eye + beard!)
      px(ctx, hx + 2, hy + 6, '#94a3b8', 3, 3);
      px(ctx, hx + 5, hy + 6, '#c7936c', 5, 3);
      px(ctx, hx + 6, hy + 6, '#f2caa4', 4, 3);
      px(ctx, hx + 8, hy + 6, '#1e4a7a', 1, 1);
      px(ctx, hx + 8, hy + 7, '#38bdf8', 1, 1);
      px(ctx, hx + 5, hy + 9, '#e2e8f0', 5, 2);
      px(ctx, hx + 6, hy + 10, '#ffffff', 3, 1);
    } else {
      const fx = isFront ? hx + 2 : hx + 3;
      const fw = isFront ? 8 : 7;
      px(ctx, fx, hy + 6, '#c7936c', fw, 3);
      px(ctx, fx, hy + 6, '#f2caa4', fw, 3);
      const eL = isFront ? hx + 4 : hx + 5;
      const eR = isFront ? hx + 7 : hx + 8;
      px(ctx, eL, hy + 6, '#1e4a7a', 1, 1);
      px(ctx, eL, hy + 7, '#38bdf8', 1, 1);
      px(ctx, eR, hy + 6, '#1e4a7a', 1, 1);
      px(ctx, eR, hy + 7, '#38bdf8', 1, 1);
      px(ctx, isFront ? hx + 3 : hx + 4, hy + 9, '#e2e8f0', 6, 2);
      px(ctx, isFront ? hx + 4 : hx + 5, hy + 10, '#ffffff', 4, 1);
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
    const hoodSeam = shadeHex(hoodD, 0.72);
    if (!isFront && !isBack) {
      const tailW = isFrontDiag ? 3 : 4;
      px(ctx, hx - (tailW - 1), hy + 3, hoodSeam, tailW, 5);
      px(ctx, hx - (tailW - 2), hy + 4, hoodD, tailW - 1, 3);
    }
    // Sculpted rounded hood dome
    px(ctx, hx + 2, hy, hoodSeam, 8, 10);
    px(ctx, hx + 1, hy + 1, hoodSeam, 10, 8);
    px(ctx, hx + 1, hy + 1, hoodM, 10, 8);
    px(ctx, hx + 2, hy + 1, hoodH, 6, 3);
    px(ctx, hx + 3, hy + 1, hoodW, 3, 1);
    if (isBack) {
      px(ctx, hx + 2, hy + 6, hoodD, 8, 4);
      px(ctx, hx + 4, hy + 6, hoodSeam, 4, 4);
      px(ctx, hx + 5, hy + 6, hoodD, 2, 3);
    } else if (isBackDiag) {
      px(ctx, hx + 2, hy + 5, hoodD, 7, 5);
      px(ctx, hx + 3, hy + 6, hoodSeam, 3, 4);
      px(ctx, hx + 4, hy + 6, hoodD, 2, 3);
      px(ctx, hx + 9, hy + 5, '#c7936c', 1, 3);
    } else if (!isFront && !isFrontDiag) {
      // True Side Profile hood opening: shadowed cowl rim + clean 1x2 profile eye!
      px(ctx, hx + 5, hy + 3, hoodD, 5, 6);
      px(ctx, hx + 6, hy + 4, '#c7936c', 4, 5);
      px(ctx, hx + 7, hy + 5, '#f2caa4', 3, 3);
      px(ctx, hx + 7, hy + 5, '#ffe5cc', 2, 2);
      px(ctx, hx + 4, hy + 9, '#c7936c', 3, 2);
      px(ctx, hx + 8, hy + 5, pose === 'focus_stance' ? '#0f766e' : WORLD_INK.primary, 1, 1);
      px(ctx, hx + 8, hy + 6, pose === 'focus_stance' ? '#2dd4bf' : '#4a3326', 1, 1);
    } else {
      const fx = isFront ? hx + 2 : hx + 3;
      const fw = isFront ? 8 : 7;
      px(ctx, fx, hy + 4, '#c7936c', fw, 5);
      px(ctx, fx, hy + 5, '#f2caa4', fw, 3);
      px(ctx, fx + 1, hy + 5, '#ffe5cc', fw - 2, 2);
      px(ctx, fx + 1, hy + 8, '#e3b58e', fw - 2, 1);
      px(ctx, hx + 4, hy + 9, '#c7936c', 4, 2);
      const eyeTop = pose === 'focus_stance' ? '#0f766e' : WORLD_INK.primary;
      const eyeBot = pose === 'focus_stance' ? '#2dd4bf' : '#4a3326';
      const eL = isFront ? hx + 4 : hx + 5;
      const eR = isFront ? hx + 7 : hx + 8;
      px(ctx, eL, hy + 5, eyeTop, 1, 1);
      px(ctx, eL, hy + 6, eyeBot, 1, 1);
      px(ctx, eR, hy + 5, eyeTop, 1, 1);
      px(ctx, eR, hy + 6, eyeBot, 1, 1);
    }
    return;
  }

  // 4. Sculpted Bare Head — Organic Hair Crown, Tapered Jawline, Visible Neck & Clean 1x2 16-bit Eyes!
  const hair = customColor
    ? { base: customColor, hi: shadeHex(customColor, 1.28), dark: shadeHex(customColor, 0.68) }
    : classId === 'wizard'
      ? { base: '#b8c4d6', hi: '#edf4ff', dark: '#7b8ca3' }
      : classId === 'ranger'
        ? { base: OAK_WOOD.dark, hi: OAK_WOOD.lit, dark: OAK_WOOD.deep }
        : { base: OAK_WOOD.mid, hi: OAK_WOOD.hi, dark: OAK_WOOD.dark };

  const isPureSide = !isFront && !isFrontDiag && !isBack && !isBackDiag;
  const hairSeam = shadeHex(hair.dark, 0.72);
  const hairHi2 = shadeHex(hair.hi, 1.12);
  const skinH = '#ffe7ce';
  const skinM = '#f2caa4';
  const skinMidD = '#e0b189';
  const skinD = '#c28c63';
  const neckD = '#aa7650';
  const cheekWarm = '#e8a892';
  const eyeTop = classId === 'wizard' ? '#1e4a7a' : WORLD_INK.primary;
  const eyeIris = classId === 'wizard' ? '#38bdf8' : '#4a3326';

  // Organic rounded hair silhouette (soft lofted crown at hy-1 so head never reads as a flat square Lego brick!)
  if (isPureSide) {
    px(ctx, hx + 3, hy - 1, hair.base, 5, 1);
    px(ctx, hx + 4, hy - 1, hair.hi, 3, 1);
    px(ctx, hx + 2, hy, hair.base, 7, 4);
    px(ctx, hx + 1, hy + 1, hair.base, 8, 4);
    px(ctx, hx + 2, hy, hair.hi, 4, 2);
    px(ctx, hx + 3, hy, hairHi2, 2, 1);
    px(ctx, hx + 1, hy + 3, hair.dark, 4, 3);
  } else {
    px(ctx, hx + 3, hy - 1, hair.base, 6, 1);
    px(ctx, hx + 4, hy - 1, hair.hi, 3, 1);
    px(ctx, hx + 2, hy, hair.base, 8, 4);
    px(ctx, hx + 1, hy + 1, hair.base, 10, 4);
    px(ctx, hx + 2, hy, hair.hi, 4, 2);
    px(ctx, hx + 3, hy, hairHi2, 2, 1);
    px(ctx, hx + 8, hy + 1, hair.dark, 3, 3);
    px(ctx, hx + 6, hy + 1, hair.dark, 1, 2); // subtle natural hair part crease
  }

  // Optional cosmetic hair styles layered organically onto the rounded crown
  if (customStyle === 'spiky') {
    px(ctx, hx + 1, hy - 2, hair.base, 3, 3);
    px(ctx, hx + 5, hy - 3, hair.hi, 3, 4);
    px(ctx, hx + 8, hy - 2, hair.dark, 3, 3);
    px(ctx, hx + 2, hy - 2, hair.hi, 2, 2);
    px(ctx, hx + 6, hy - 3, hairHi2, 1, 2);
  } else if (customStyle === 'long') {
    px(ctx, hx, hy + 4, hairSeam, 2, 7);
    px(ctx, hx, hy + 4, hair.dark, 2, 6);
    px(ctx, hx, hy + 4, hair.base, 1, 4);
    if (!isPureSide) {
      px(ctx, hx + 10, hy + 4, hairSeam, 2, 7);
      px(ctx, hx + 10, hy + 4, hair.dark, 2, 6);
    }
  }

  if (isBack) {
    // Rounded back-of-head hair tapering naturally into the nape & shaded neck
    px(ctx, hx + 1, hy + 4, hair.base, 10, 4);
    px(ctx, hx + 2, hy + 4, hair.hi, 4, 2);
    px(ctx, hx + 8, hy + 4, hair.dark, 3, 4);
    px(ctx, hx + 2, hy + 7, hair.dark, 8, 2);
    px(ctx, hx + 3, hy + 8, hairSeam, 6, 1);
    // Slender shaded nape & neck bridging cleanly to collar
    px(ctx, hx + 4, hy + 9, neckD, 4, 1);
    px(ctx, hx + 4, hy + 10, skinD, 4, 1);
  } else if (isBackDiag) {
    // 3/4 Back: layered rear hair curving smoothly into nape + subtle 1px ear/jaw peek & neck
    px(ctx, hx + 1, hy + 4, hair.base, 8, 4);
    px(ctx, hx + 2, hy + 4, hair.hi, 3, 2);
    px(ctx, hx + 2, hy + 7, hair.dark, 7, 2);
    px(ctx, hx + 9, hy + 5, skinM, 1, 3);
    px(ctx, hx + 9, hy + 4, hair.dark, 1, 1);
    px(ctx, hx + 4, hy + 9, neckD, 4, 1);
    px(ctx, hx + 4, hy + 10, skinD, 4, 1);
    if (classId === 'wizard' && !customStyle) {
      px(ctx, hx + 8, hy + 8, '#e2e8f0', 2, 1);
    }
  } else if (isFront) {
    // Sculpted Front Face: brow shadow -> clean 1x2 eyes -> warm sunlit cheeks -> tapered 6px chin -> 4px neck!
    px(ctx, hx + 2, hy + 4, skinD, 8, 4);
    px(ctx, hx + 2, hy + 5, skinM, 8, 3);
    px(ctx, hx + 2, hy + 5, skinH, 5, 2); // top-left sunlit cheek & nose bridge
    px(ctx, hx + 9, hy + 5, skinMidD, 1, 3); // subtle right contour shade
    // Tapered rounded jawline/chin (6px wide instead of flat 10px brick!)
    px(ctx, hx + 3, hy + 8, skinMidD, 6, 1);
    px(ctx, hx + 4, hy + 8, skinM, 3, 1);
    // Visible slender neck connecting jaw cleanly into V-collar
    px(ctx, hx + 4, hy + 9, neckD, 4, 1);
    px(ctx, hx + 4, hy + 10, skinD, 4, 1);
    px(ctx, hx + 5, hy + 10, skinM, 2, 1);
    // Natural parted bangs & soft temple locks framing the cheeks
    px(ctx, hx + 1, hy + 3, hair.base, 10, 1);
    px(ctx, hx + 2, hy + 3, hair.hi, 3, 1);
    px(ctx, hx + 6, hy + 3, skinD, 1, 1); // subtle hair part peek
    px(ctx, hx + 2, hy + 4, hair.dark, 1, 1);
    px(ctx, hx + 5, hy + 4, hair.base, 1, 1); // parted bang strand
    px(ctx, hx + 9, hy + 4, hair.dark, 1, 1);
    px(ctx, hx + 1, hy + 4, hair.dark, 1, 3);
    px(ctx, hx + 10, hy + 4, hair.dark, 1, 3);
    // Crisp 1x2 non-buggy 16-bit eyes (2px sunlit bridge between them, 2px warm cheeks outside!)
    px(ctx, hx + 4, hy + 5, eyeTop, 1, 1);
    px(ctx, hx + 4, hy + 6, eyeIris, 1, 1);
    px(ctx, hx + 7, hy + 5, eyeTop, 1, 1);
    px(ctx, hx + 7, hy + 6, eyeIris, 1, 1);
    // Soft cheek warmth
    px(ctx, hx + 2, hy + 7, cheekWarm, 1, 1);
    px(ctx, hx + 9, hy + 7, cheekWarm, 1, 1);
    if (classId === 'wizard' && !customStyle) {
      px(ctx, hx + 3, hy + 8, '#e2e8f0', 6, 2);
      px(ctx, hx + 4, hy + 8, '#ffffff', 3, 1);
    }
  } else if (isFrontDiag) {
    // Sculpted 3/4 Front Face: rounded near cheek, crisp 1x2 inset eyes, tapered chin & neck!
    px(ctx, hx + 3, hy + 4, skinD, 7, 4);
    px(ctx, hx + 3, hy + 5, skinM, 7, 3);
    px(ctx, hx + 3, hy + 5, skinH, 4, 2);
    px(ctx, hx + 9, hy + 5, skinMidD, 1, 3);
    // Tapered 3/4 jawline + visible neck
    px(ctx, hx + 4, hy + 8, skinMidD, 5, 1);
    px(ctx, hx + 5, hy + 8, skinM, 3, 1);
    px(ctx, hx + 4, hy + 9, neckD, 4, 1);
    px(ctx, hx + 4, hy + 10, skinD, 4, 1);
    px(ctx, hx + 5, hy + 10, skinM, 2, 1);
    // Swept 3/4 hair fringe + rear temple hair & subtle ear peek
    px(ctx, hx + 1, hy + 3, hair.base, 9, 1);
    px(ctx, hx + 2, hy + 3, hair.hi, 4, 1);
    px(ctx, hx + 1, hy + 4, hair.dark, 2, 3);
    px(ctx, hx + 2, hy + 6, skinM, 1, 1); // subtle ear peek
    px(ctx, hx + 6, hy + 4, hair.base, 1, 1); // swept forelock
    px(ctx, hx + 9, hy + 4, hair.dark, 1, 1);
    // Clean 1x2 inset eyes (near eye at hx+5, far eye at hx+8)
    px(ctx, hx + 5, hy + 5, eyeTop, 1, 1);
    px(ctx, hx + 5, hy + 6, eyeIris, 1, 1);
    px(ctx, hx + 8, hy + 5, eyeTop, 1, 1);
    px(ctx, hx + 8, hy + 6, eyeIris, 1, 1);
    px(ctx, hx + 3, hy + 7, cheekWarm, 1, 1);
    if (classId === 'wizard' && !customStyle) {
      px(ctx, hx + 4, hy + 8, '#e2e8f0', 5, 2);
      px(ctx, hx + 5, hy + 8, '#ffffff', 3, 1);
    }
  } else {
    // True Side Profile: rounded cranium curving smoothly into nape, sculpted ear, nose contour, ONE crisp 1x2 eye & slender neck!
    // Organic back-of-head hair curve (tapers inward at nape instead of flat brown brick!)
    px(ctx, hx + 1, hy + 3, hair.base, 5, 3);
    px(ctx, hx + 2, hy + 3, hair.hi, 2, 2);
    px(ctx, hx + 2, hy + 6, hair.dark, 3, 2);
    px(ctx, hx + 3, hy + 7, hairSeam, 2, 1);
    // Swept forward forelock over brow
    px(ctx, hx + 6, hy + 3, hair.base, 4, 1);
    px(ctx, hx + 7, hy + 3, hair.hi, 2, 1);
    px(ctx, hx + 5, hy + 4, hair.dark, 1, 2); // temple sideburn
    // Profile face with gentle sunlit cheek, brow shade, subtle 1px nose silhouette & tapered chin
    px(ctx, hx + 6, hy + 4, skinD, 4, 4);
    px(ctx, hx + 6, hy + 5, skinM, 4, 3);
    px(ctx, hx + 6, hy + 5, skinH, 3, 2);
    px(ctx, hx + 10, hy + 6, skinH, 1, 1); // subtle human nose profile contour!
    px(ctx, hx + 5, hy + 6, skinMidD, 1, 2); // sculpted ear tucked behind sideburn
    px(ctx, hx + 6, hy + 8, skinMidD, 3, 1); // tapered profile chin
    px(ctx, hx + 7, hy + 8, skinM, 2, 1);
    // Visible slender shaded neck connecting jaw cleanly onto collarbone
    px(ctx, hx + 4, hy + 9, neckD, 3, 1);
    px(ctx, hx + 4, hy + 10, skinD, 3, 1);
    px(ctx, hx + 5, hy + 10, skinM, 2, 1);
    // ONE crisp 1x2 expressive profile eye + soft cheek warmth
    px(ctx, hx + 8, hy + 5, eyeTop, 1, 1);
    px(ctx, hx + 8, hy + 6, eyeIris, 1, 1);
    px(ctx, hx + 7, hy + 7, cheekWarm, 1, 1);
    if (classId === 'wizard' && !customStyle) {
      px(ctx, hx + 6, hy + 8, '#e2e8f0', 4, 2);
      px(ctx, hx + 7, hy + 8, '#ffffff', 2, 1);
    }
  }

  // Over-hair Circlets, Sovereign Crowns, Roguish Bandanas & Ribbon Caps!
  if (
    helm === 'crown_of_embers' ||
    helm === 'emberglass_diadem' ||
    helm === 'starlight_sovereign_helm' ||
    helm === 'iron_runecirclet' ||
    helm === 'starlight_spellcrown' ||
    helm === 'barrowbound_mask' ||
    helm === 'warlord_ironfang_crown'
  ) {
    const isStarlight = helm === 'starlight_sovereign_helm' || helm === 'starlight_spellcrown';
    const isEmberglass = helm === 'emberglass_diadem' || helm === 'barrowbound_mask';
    const isIronCirclet = helm === 'iron_runecirclet';
    const isWarlord = helm === 'warlord_ironfang_crown';
    const bandM = isWarlord ? '#b91c1c' : isStarlight ? '#94a8d9' : isEmberglass ? '#9333ea' : isIronCirclet ? '#94a3b8' : '#f5c94c';
    const bandSeam = isWarlord ? '#450a0a' : isStarlight ? '#364573' : isEmberglass ? '#4c1d95' : isIronCirclet ? '#334155' : '#854d0e';
    const spikeM = isWarlord ? '#fbbf24' : isStarlight ? '#e0f2fe' : isEmberglass ? '#e9d5ff' : isIronCirclet ? '#cbd5e1' : '#e5b94c';
    const gemCol = isWarlord ? '#fb7185' : isStarlight ? '#7dd3fc' : isEmberglass ? '#38bdf8' : isIronCirclet ? '#38bdf8' : '#ef4444';
    const gemHi = isStarlight || isIronCirclet ? '#ffffff' : '#fef08a';
    const cw = isPureSide ? 10 : 12;
    const cx0 = hx + (isPureSide ? 1 : 0);
    // Delicate filigree crown band hugging the brow with tapered side spikes
    px(ctx, cx0 + 1, hy + 2, bandSeam, cw - 2, 2);
    px(ctx, cx0, hy + 3, bandSeam, cw, 1);
    px(ctx, cx0 + 1, hy + 2, bandM, cw - 2, 1);
    px(ctx, cx0 + 1, hy + 2, spikeM, Math.max(3, Math.floor((cw - 2) * 0.45)), 1);
    px(ctx, cx0 + 1, hy + 1, spikeM, 1, 2);
    px(ctx, cx0 + cw - 2, hy + 1, spikeM, 1, 2);
    if (isStarlight) {
      // Tapered 3-point celestial sovereign spire
      px(ctx, hx + (isPureSide ? 4 : 5), hy - 2, bandSeam, 2, 4);
      px(ctx, hx + (isPureSide ? 4 : 5), hy - 2, '#fde047', 1, 3);
      px(ctx, hx + (isPureSide ? 5 : 6), hy - 1, '#fef08a', 1, 2);
    }
    if (!isBack && !isBackDiag) {
      const gx = isFront ? 5 : isFrontDiag ? 6 : 7;
      px(ctx, hx + gx - 1, hy + 1, bandSeam, 3, 3);
      px(ctx, hx + gx - 1, hy, isStarlight ? '#bae6fd' : '#fde68a', 3, 2);
      px(ctx, hx + gx, hy + 1, gemCol, 1, 2);
      px(ctx, hx + gx, hy + 1, gemHi, 1, 1);
    }
  } else if (helm === 'cutthroat_bandana') {
    // Roguish crimson cloth bandana wrapped tight across brow with tapered fluttering knot tails!
    const bandSeam = '#5c0e0e';
    const cw = isPureSide ? 10 : 12;
    const cx0 = hx + (isPureSide ? 1 : 0);
    px(ctx, cx0 + 1, hy + 1, bandSeam, cw - 2, 3);
    px(ctx, cx0, hy + 2, bandSeam, cw, 2);
    px(ctx, cx0 + 1, hy + 2, '#b91c1c', cw - 2, 2);
    px(ctx, cx0 + 1, hy + 2, '#ef4444', Math.max(4, Math.floor((cw - 2) * 0.55)), 1);
    if (isBack || isBackDiag) {
      px(ctx, hx + (isBack ? 5 : 3), hy + 3, '#fde047', 2, 2);
      px(ctx, hx + (isBack ? 4 : 2), hy + 5, '#991b1b', 2, 4);
      px(ctx, hx + (isBack ? 6 : 4), hy + 5, '#dc2626', 2, 3);
      px(ctx, hx + (isBack ? 4 : 2), hy + 8, '#5c0e0e', 1, 1);
    } else if (!isFront) {
      // Tapered dual bandana tails fluttering behind rear of head
      px(ctx, hx - 2, hy + 3, bandSeam, 3, 3);
      px(ctx, hx - 1, hy + 3, '#dc2626', 2, 2);
      px(ctx, hx - 3, hy + 5, '#991b1b', 2, 2);
    }
  } else if (helm === 'pq_ribbon_cap') {
    // Jaunty tilted royal-indigo Vault adventurer beret with rounded crown, gold band & flowing ribbon!
    const capSeam = '#1e2759';
    const bw = isPureSide ? 10 : 12;
    px(ctx, hx + 2, hy - 2, capSeam, bw - 4, 2);
    px(ctx, hx + 1, hy - 1, capSeam, bw - 2, 4);
    px(ctx, hx, hy, capSeam, bw, 3);
    px(ctx, hx + 2, hy - 1, '#6378e0', bw - 5, 2);
    px(ctx, hx + 3, hy - 1, '#93a5f5', Math.max(2, bw - 8), 1);
    px(ctx, hx + 1, hy, '#3b4ca8', bw - 2, 2);
    px(ctx, hx + 1, hy + 2, '#eab308', bw - 2, 1);
    px(ctx, hx + 2, hy + 2, '#fef08a', Math.max(2, Math.floor((bw - 2) * 0.4)), 1);
    if (!isFront) {
      px(ctx, hx - 2, hy + 2, '#a16207', 2, 4);
      px(ctx, hx - 1, hy + 2, '#fde047', 1, 3);
    }
  }
}

function drawEyewearOverlay(
  ctx: CanvasRenderingContext2D,
  pose: CharacterPose,
  cx: number,
  cy: number,
  eyewear: string | undefined,
  aimDeg: number | null = null
): void {
  if (!eyewear) return;
  const pm = getPoseMetrics(pose, aimDeg);
  if (pm.isBackView || pm.isBackDiag) return;
  const hx = cx - 6 + (pm.twist > 0 ? 1 : 0);
  const hy = cy - 11 + (pose === 'bonk_slam' ? 1 : 0);
  const isFront = Boolean(pm.isFrontView);
  const isPureSide = !isFront && !pm.isFrontDiag;
  const exLeft = isFront ? hx + 3 : hx + 4;
  const exRight = isPureSide ? hx + 7 : isFront ? hx + 7 : hx + 8;
  const ey = hy + 5;

  if (eyewear === 'belfry_apprentice_monocle' || eyewear === 'ironfang_scout_goggles') {
    const isWarfront = eyewear === 'ironfang_scout_goggles';
    px(ctx, exRight - 1, ey - 1, isWarfront ? '#7f1d1d' : '#b45309', 4, 4);
    px(ctx, exRight, ey, isWarfront ? '#f97316' : '#38bdf8', 2, 2);
    px(ctx, exRight, ey, '#ffffff', 1, 1);
    px(ctx, exRight + 2, ey + 2, isWarfront ? '#fb7185' : '#f59e0b', 1, 2);
    return;
  }

  const isGilded = eyewear === 'gilded_astrolabe_spectacles' || eyewear === 'sovereign_ironfang_visor';
  const isWarfrontVisor = eyewear === 'warfront_tactician_visor' || eyewear === 'sovereign_ironfang_visor';
  const rim = isWarfrontVisor ? (isGilded ? '#fde047' : '#ef4444') : isGilded ? '#fde047' : '#f59e0b';
  const rimShadow = isWarfrontVisor ? '#450a0a' : isGilded ? '#b45309' : '#78350f';
  const leftLens = isWarfrontVisor ? (isGilded ? '#fb7185' : '#f97316') : isGilded ? '#38bdf8' : '#0ea5e9';
  const rightLens = isWarfrontVisor ? (isGilded ? '#fde047' : '#fb7185') : isGilded ? '#c084fc' : '#38bdf8';

  if (isPureSide) {
    px(ctx, hx + 5, ey, rimShadow, 2, 1);
    px(ctx, exRight - 1, ey - 1, rimShadow, 4, 4);
    px(ctx, exRight, ey - 1, rim, 2, 1);
    px(ctx, exRight, ey, rightLens, 2, 2);
    px(ctx, exRight, ey, isGilded ? '#ffffff' : '#fef08a', 1, 1);
    return;
  }

  // Frame outlines & nose bridge spanning across both eyes
  px(ctx, exLeft - 1, ey - 1, rimShadow, 4, 4);
  px(ctx, exRight - 1, ey - 1, rimShadow, 4, 4);
  px(ctx, exLeft, ey - 1, rim, 2, 1);
  px(ctx, exRight, ey - 1, rim, 2, 1);
  px(ctx, exLeft + 2, ey, rim, exRight - (exLeft + 2), 1);

  // Starlight lenses + iconic hairline gleam on cracked spectacles
  px(ctx, exLeft, ey, leftLens, 2, 2);
  px(ctx, exLeft, ey, '#e0f2fe', 1, 1);
  px(ctx, exRight, ey, rightLens, 2, 2);
  px(ctx, exRight, ey, isGilded ? '#ffffff' : '#fef08a', 1, 1);
  if (!isGilded) {
    // Diagonal hairline starlight crack across right lens
    px(ctx, exRight + 1, ey + 1, '#ffffff', 1, 1);
  }
}

function drawOffhandShield(
  ctx: CanvasRenderingContext2D,
  pose: CharacterPose,
  cx: number,
  cy: number,
  offhand: string | undefined,
  _outline: string,
  backPass: boolean,
  aimDeg: number | null = null,
  weaponsSheathed = false
): void {
  if (!offhand) return;
  // Quivers are drawn on the hero's back by drawCapeAndQuiverBehind — never render them as a knight shield!
  if (offhand.includes('quiver')) return;

  // Floating Wizard Grimoire / Tome hovers beside the caster's offhand & flares bright when casting!
  if (offhand.includes('grimoire') || offhand.includes('tome') || offhand.includes('orb')) {
    if (backPass) return;
    if (weaponsSheathed || isFishingPose(pose) || isSkillingPose(pose)) return;
    const isCasting =
      pose === 'mage_gather' ||
      pose === 'mage_cast_l' ||
      pose === 'mage_cast_r' ||
      pose === 'mage_burst_cast' ||
      pose === 'mage_channel';
    const gx = cx - 12 + (pose === 'mage_cast_l' || pose === 'mage_burst_cast' ? 3 : 0);
    const gy = cy + (isCasting ? -2 : 4) + (pose === 'float1' ? -1 : 0);
    const coverCol = offhand.includes('obsidian') ? '#2d2336' : '#3b2566';
    const coverSeam = shadeHex(coverCol, 0.55);
    const runeCol = offhand.includes('obsidian') ? '#fb923c' : '#38bdf8';
    const runeHi = offhand.includes('obsidian') ? '#fef08a' : '#e0f2fe';
    // Chamfered open leather-bound tome with arched parchment pages & gold corner clasps
    px(ctx, gx, gy - 1, coverSeam, 8, 8);
    px(ctx, gx - 1, gy, coverSeam, 10, 6);
    px(ctx, gx, gy, coverCol, 8, 6);
    px(ctx, gx, gy, '#eab844', 1, 1);
    px(ctx, gx + 7, gy, '#eab844', 1, 1);
    px(ctx, gx, gy + 5, '#b45309', 1, 1);
    px(ctx, gx + 7, gy + 5, '#b45309', 1, 1);
    // Twin open cream parchment pages curving gently down to the spine
    px(ctx, gx + 1, gy + 1, '#fef3c7', 2, 4);
    px(ctx, gx + 1, gy + 1, '#ffffff', 1, 2);
    px(ctx, gx + 5, gy + 1, '#f5e1b8', 2, 4);
    px(ctx, gx + 3, gy + 1, '#92400e', 2, 4);
    px(ctx, gx + 4, gy + 1, '#b45309', 1, 4);
    // Glowing arcane glyphs inscribed on the pages
    px(ctx, gx + 1, gy + 2, runeCol, 2, 1);
    px(ctx, gx + 5, gy + 3, runeCol, 2, 1);
    if (isCasting) {
      // Rising diamond spell flare above the open grimoire
      px(ctx, gx + 3, gy - 4, runeCol, 2, 1);
      px(ctx, gx + 2, gy - 3, runeCol, 4, 2);
      px(ctx, gx + 3, gy - 3, runeHi, 2, 1);
      px(ctx, gx + 3, gy - 2, '#ffffff', 2, 1);
    }
    return;
  }

  const pm = getPoseMetrics(pose, aimDeg);
  const isSlungBack = weaponsSheathed || pm.shieldPos === 'back';
  if (backPass !== isSlungBack) return;

  if (isSlungBack) {
    // Shield strapped cleanly on the hero's back (out-of-combat sheath, two-handed swings, or North view!)
    const isBronzeBulwark = offhand === 'bronze_bulwark_shield';
    const isGlacialAegis = offhand === 'glacial_aegis';
    const isCalderaShield =
      !isBronzeBulwark && (offhand.includes('caldera') || offhand.includes('bulwark') || offhand.includes('obsidian'));
    const isBronzeBuckler = offhand === 'bronze_traveler_buckler';
    const isOak = offhand === 'oak_buckler';
    const isPotLid = offhand === 'pot_lid_buckler';
    const isRoundBuckler = isOak || isPotLid || isBronzeBuckler;
    const rimCol = isBronzeBulwark
      ? '#94a3b8'
      : isGlacialAegis
        ? '#a855f7'
        : isCalderaShield
          ? '#fb923c'
          : isBronzeBuckler
            ? '#f59e0b'
            : isPotLid
              ? '#94a3b8'
              : '#eab844';
    const rimHi = isBronzeBulwark
      ? '#f8fafc'
      : isGlacialAegis
        ? '#f3e8ff'
        : isCalderaShield
          ? '#fef08a'
          : isBronzeBuckler
            ? '#fde68a'
            : isPotLid
              ? '#e2e8f0'
              : '#fef08a';
    const rimDark = shadeHex(rimCol, 0.52);
    const faceCol = isBronzeBulwark
      ? '#c96f1d'
      : isGlacialAegis
        ? '#4e3361'
        : isCalderaShield
          ? '#262330'
          : isBronzeBuckler
            ? '#92400e'
            : isOak
              ? '#8a5930'
              : isPotLid
                ? '#9a6738'
                : '#c9382e';
    const hiCol = isBronzeBulwark
      ? '#f5b041'
      : isGlacialAegis
        ? '#7e5a9b'
        : isCalderaShield
          ? '#474357'
          : isBronzeBuckler
            ? '#d97706'
            : isOak
              ? '#b37a47'
              : isPotLid
                ? '#c28b52'
                : '#e65549';
    const emblemCol = isBronzeBulwark
      ? '#e2e8f0'
      : isGlacialAegis
        ? '#7dd3fc'
        : isCalderaShield
          ? '#fde047'
          : isBronzeBuckler
            ? '#fef3c7'
            : isPotLid
              ? '#f1f5f9'
              : '#fde68a';
    const shieldSeam = shadeHex(faceCol, 0.48);

    if (pm.isBackView || pm.isBackDiag) {
      const bw = pm.isBackDiag ? 8 : 10;
      const bx = pm.isBackDiag ? cx - 6 : cx - 5;
      const by = cy;
      if (isRoundBuckler) {
        // True circular chamfered buckler strapped across the back!
        px(ctx, bx + 2, by + 1, shieldSeam, bw - 4, 10);
        px(ctx, bx + 1, by + 2, shieldSeam, bw - 2, 8);
        px(ctx, bx, by + 3, shieldSeam, bw, 6);
        px(ctx, bx + 2, by + 2, rimCol, bw - 4, 8);
        px(ctx, bx + 1, by + 3, rimCol, bw - 2, 6);
        px(ctx, bx + 2, by + 2, rimHi, Math.max(2, Math.floor((bw - 4) * 0.55)), 1);
        px(ctx, bx + 2, by + 9, rimDark, bw - 4, 1);
        px(ctx, bx + 2, by + 3, faceCol, bw - 4, 6);
        px(ctx, bx + 2, by + 3, hiCol, Math.max(2, Math.floor((bw - 4) * 0.5)), 3);
        const emCx = bx + Math.floor(bw / 2);
        px(ctx, emCx - 2, by + 5, emblemCol, Math.min(4, bw - 4), 2);
        px(ctx, emCx - 1, by + 5, '#ffffff', 1, 1);
        px(ctx, bx + 1, by, '#5a3a22', 2, 1);
        return;
      }
      // Sculpted arched-top heraldic Kite / Bulwark shield strapped across back
      px(ctx, bx + 1, by, shieldSeam, bw - 2, 1);
      px(ctx, bx, by + 1, shieldSeam, bw, 10);
      px(ctx, bx + 1, by + 11, shieldSeam, bw - 2, 2);
      px(ctx, bx + 2, by + 13, shieldSeam, bw - 4, 1);
      px(ctx, bx + 1, by + 1, rimCol, bw - 2, 9);
      px(ctx, bx + 1, by + 1, rimHi, Math.max(2, Math.floor((bw - 2) * 0.5)), 1);
      px(ctx, bx + 1, by + 2, rimHi, 1, 5);
      px(ctx, bx + 2, by + 10, rimDark, bw - 4, 2);
      px(ctx, bx + 2, by + 2, faceCol, bw - 4, 7);
      px(ctx, bx + 2, by + 2, hiCol, 2, 3);
      const emCx = bx + Math.floor(bw / 2);
      px(ctx, emCx - 1, by + 3, emblemCol, 2, 6);
      px(ctx, emCx - 2, by + 5, emblemCol, Math.min(4, bw - 4), 1);
      px(ctx, emCx - 1, by + 5, '#ffffff', 1, 1);
      px(ctx, bx + 1, by - 1, '#5a3a22', 2, 1);
      return;
    }

    if (pm.isFrontView || pm.isFrontDiag) {
      // Sculpted shield rim peeking behind left shoulder when facing South or SE/SW!
      const bx = cx - 10;
      const by = cy + 1;
      px(ctx, bx + 1, by, shieldSeam, 4, 1);
      px(ctx, bx, by + 1, shieldSeam, 5, 9);
      px(ctx, bx + 1, by + 10, shieldSeam, 4, 1);
      px(ctx, bx + 1, by + 1, rimCol, 3, 9);
      px(ctx, bx + 1, by + 1, rimHi, 1, 4);
      px(ctx, bx + 2, by + 2, faceCol, 2, 7);
      px(ctx, bx + 1, by + 4, emblemCol, 1, 2);
      return;
    }

    // East / West 3/4 side profile: sculpted shield curve strapped neatly along the hero's back!
    const bx = cx - 10;
    const by = cy;
    px(ctx, bx + 1, by, shieldSeam, 4, 1);
    px(ctx, bx, by + 1, shieldSeam, 6, 10);
    px(ctx, bx + 1, by + 11, shieldSeam, 4, 2);
    px(ctx, bx + 2, by + 13, shieldSeam, 2, 1);
    px(ctx, bx + 1, by + 1, rimCol, 4, 10);
    px(ctx, bx + 1, by + 1, rimHi, 2, 2);
    px(ctx, bx + 2, by + 11, rimDark, 2, 1);
    px(ctx, bx + 2, by + 2, faceCol, 2, 8);
    px(ctx, bx + 2, by + 2, hiCol, 1, 3);
    px(ctx, bx + 2, by + 5, emblemCol, 2, 2);
    return;
  }

  // Sync shield smoothly with the back arm's 8-frame walk counter-swing AND sword-swing recoil!
  const walkBackShift = pm.isFrontView
    ? 0
    : pose === 'downL'
      ? -3
      : pose === 'strideL' || pose === 'highR'
        ? -2
        : pose === 'downR'
          ? 3
          : pose === 'strideR' || pose === 'highL'
            ? 2
            : 0;
  const frontWalkDy = pm.isFrontView
    ? pose === 'strideL' || pose === 'downL'
      ? 1
      : pose === 'strideR' || pose === 'downR'
        ? -1
        : 0
    : 0;
  const swingRecoilShift = pm.isFrontView
    ? 0
    : pose === 'poke_thrust'
      ? -4
      : pose === 'slash_mid_fore' || pose === 'slash_fore' || pose === 'slash_mid_back' || pose === 'slash_back'
        ? -3
        : 0;
  const isFront = pm.shieldPos === 'front';

  // Paladin Lv.34 Purify: shield hoisted flat horizontally overhead like a blazing sun-mirror!
  if (pose === 'purify_lift') {
    const ox = cx;
    const oy = cy - 14;
    px(ctx, ox - 7, oy - 3, '#713f12', 14, 6);
    px(ctx, ox - 8, oy - 2, '#713f12', 16, 4);
    px(ctx, ox - 7, oy - 2, '#facc15', 14, 4);
    px(ctx, ox - 5, oy - 1, '#fef9c3', 10, 2);
    px(ctx, ox - 3, oy - 1, '#ffffff', 6, 2);
    // Blazing solar cross rays radiating from the lifted Aegis
    px(ctx, ox - 11, oy, '#fef08a', 3, 1);
    px(ctx, ox + 8, oy, '#fef08a', 3, 1);
    px(ctx, ox, oy - 6, '#ffffff', 1, 3);
    px(ctx, ox - 1, oy - 5, '#fef08a', 3, 2);
    return;
  }

  let sx = cx - 7 + (isFront ? 4 : pm.isFrontView ? -2 : -1) + (isFront ? 0 : walkBackShift + swingRecoilShift);
  let sy = cy + 6 + frontWalkDy - (pose === 'block' ? 2 : 0) + (pose === 'slash_back' ? 1 : 0);
  if (pose === 'taunt_bang') {
    sx = cx - 1;
    sy = cy + 3;
  } else if (pose === 'sanctuary_wings') {
    sx = cx - 15;
    sy = cy - 1;
  } else if (pose === 'sanctuary_cross') {
    sx = cx - 2;
    sy = cy + 5;
  } else if (pose === 'aegis_draw' || pose === 'aegis_release') {
    sx = cx - 2;
    sy = cy + 4;
  }

  const drawRoundBuckler = (
    rimM: string,
    rimH: string,
    rimD: string,
    faceM: string,
    faceH: string,
    bossM: string,
    hasIronBand = false
  ): void => {
    const w = isFront ? 10 : 8;
    const lx = Math.round(sx - w / 2);
    const seam = shadeHex(faceM, 0.42);
    // Chamfered 16-bit circular silhouette (inset 2px at top/bottom, 1px at shoulders)
    px(ctx, lx + 2, sy - 5, seam, w - 4, 10);
    px(ctx, lx + 1, sy - 4, seam, w - 2, 8);
    px(ctx, lx, sy - 3, seam, w, 6);
    // Beveled circular rim with bright top-left specular arc & warm lower shadow
    px(ctx, lx + 2, sy - 4, rimM, w - 4, 8);
    px(ctx, lx + 1, sy - 3, rimM, w - 2, 6);
    px(ctx, lx + 2, sy - 4, rimH, Math.max(2, Math.floor((w - 4) * 0.65)), 1);
    px(ctx, lx + 1, sy - 3, rimH, 1, 3);
    px(ctx, lx + 2, sy + 3, rimD, w - 4, 1);
    px(ctx, lx + w - 2, sy, rimD, 1, 3);
    // Inner face wood/bronze planks with directional top-left sheen
    px(ctx, lx + 2, sy - 3, faceM, w - 4, 6);
    px(ctx, lx + 2, sy - 3, faceH, Math.max(2, Math.floor((w - 4) * 0.55)), 3);
    if (hasIronBand) {
      px(ctx, Math.round(sx) - 1, sy - 3, '#94a3b8', 2, 6);
      px(ctx, Math.round(sx) - 1, sy - 3, '#cbd5e1', 1, 3);
    }
    // Domed central metal boss with crisp specular pinpoint
    px(ctx, Math.round(sx) - 2, sy - 1, bossM, 4, 3);
    px(ctx, Math.round(sx) - 1, sy - 1, '#ffffff', 2, 1);
    px(ctx, Math.round(sx) - 1, sy + 1, rimD, 3, 1);
  };

  if (offhand === 'pot_lid_buckler') {
    drawRoundBuckler('#94a3b8', '#e2e8f0', '#475569', '#9a6738', '#c28b52', '#f1f5f9', true);
  } else if (offhand === 'bronze_traveler_buckler') {
    // Round hammered-bronze buckler with warm oak-backed face, bright bronze rim & gleaming central boss!
    drawRoundBuckler('#f59e0b', '#fef08a', '#92400e', '#92400e', '#d97706', '#fde68a', false);
  } else if (offhand === 'oak_buckler') {
    drawRoundBuckler('#eab844', '#fef08a', '#926018', '#8a5930', '#b87c49', '#fde68a', false);
  } else if (offhand === 'bronze_bulwark_shield') {
    // Hammered Bronze Bulwark Tower Shield framed and cross-braced in riveted Iron!
    const w = isFront ? 10 : 8;
    const lx = Math.round(sx - w / 2);
    const seam = '#3a220c';
    px(ctx, lx, sy - 6, seam, w, 13);
    px(ctx, lx + 1, sy - 5, '#94a3b8', w - 2, 11);
    px(ctx, lx + 1, sy - 5, '#f8fafc', Math.max(2, Math.floor((w - 2) * 0.55)), 1);
    px(ctx, lx + 1, sy + 5, '#475569', w - 2, 1);
    px(ctx, lx + 2, sy - 4, '#c96f1d', w - 4, 9);
    px(ctx, lx + 2, sy - 4, '#f5b041', Math.max(2, Math.floor((w - 4) * 0.55)), 4);
    px(ctx, Math.round(sx) - 1, sy - 4, '#cbd5e1', 2, 9);
    px(ctx, lx + 2, sy, '#cbd5e1', w - 4, 1);
    px(ctx, Math.round(sx) - 1, sy - 1, '#ffffff', 2, 2);
  } else if (offhand === 'glacial_aegis') {
    // Glacial Starlight Aegis: Elderwood plum core + Starlight amethyst beveled rim + icy cyan star!
    const w = isFront ? 10 : 8;
    const lx = Math.round(sx - w / 2);
    const seam = '#241436';
    px(ctx, lx + 1, sy - 6, seam, w - 2, 1);
    px(ctx, lx, sy - 5, seam, w, 10);
    px(ctx, lx + 1, sy + 5, seam, w - 2, 2);
    px(ctx, lx + 2, sy + 7, seam, Math.max(2, w - 4), 2);
    px(ctx, lx + 1, sy - 5, '#a855f7', w - 2, 9);
    px(ctx, lx + 1, sy - 5, '#f3e8ff', Math.max(2, Math.floor((w - 2) * 0.55)), 1);
    px(ctx, lx + 2, sy + 4, '#581c87', w - 4, 2);
    px(ctx, lx + 2, sy - 4, '#4e3361', w - 4, 7);
    px(ctx, lx + 2, sy - 4, '#7e5a9b', Math.max(2, Math.floor((w - 4) * 0.55)), 3);
    px(ctx, Math.round(sx) - 1, sy - 3, '#38bdf8', 2, 5);
    px(ctx, Math.round(sx) - 2, sy - 1, '#7dd3fc', 4, 1);
    px(ctx, Math.round(sx) - 1, sy - 1, '#ffffff', 1, 1);
  } else if (offhand.includes('caldera') || offhand.includes('bulwark') || offhand.includes('obsidian')) {
    // Sculpted Molten Obsidian Bulwark tower shield with arched brow, glowing beveled rim & blazing cross!
    const w = isFront ? 10 : 8;
    const lx = Math.round(sx - w / 2);
    const seam = '#14121c';
    px(ctx, lx + 1, sy - 6, seam, w - 2, 1);
    px(ctx, lx, sy - 5, seam, w, 11);
    px(ctx, lx + 1, sy + 6, seam, w - 2, 2);
    px(ctx, lx + 2, sy + 8, seam, Math.max(2, w - 4), 2);
    px(ctx, lx + 1, sy - 5, '#fb923c', w - 2, 10);
    px(ctx, lx + 1, sy - 5, '#fef08a', Math.max(2, Math.floor((w - 2) * 0.55)), 1);
    px(ctx, lx + 1, sy - 4, '#fed7aa', 1, 5);
    px(ctx, lx + 2, sy + 5, '#c2410c', w - 4, 2);
    px(ctx, lx + 2, sy - 4, '#262330', w - 4, 8);
    px(ctx, lx + 2, sy - 4, '#4c475e', Math.max(2, Math.floor((w - 4) * 0.55)), 3);
    px(ctx, Math.round(sx) - 1, sy - 3, '#fde047', 2, 6);
    px(ctx, Math.round(sx) - 2, sy - 1, '#fb923c', 4, 1);
    px(ctx, Math.round(sx) - 1, sy - 1, '#ffffff', 2, 1);
  } else {
    // Sculpted gold-rimmed crimson Aegis Kite Shield with arched brow & beveled heraldic cross!
    const w = isFront ? 10 : 8;
    const lx = Math.round(sx - w / 2);
    const seam = '#4f1210';
    px(ctx, lx + 1, sy - 6, seam, w - 2, 1);
    px(ctx, lx, sy - 5, seam, w, 10);
    px(ctx, lx + 1, sy + 5, seam, w - 2, 2);
    px(ctx, lx + 2, sy + 7, seam, Math.max(2, w - 4), 2);
    px(ctx, lx + 1, sy - 5, '#eab844', w - 2, 9);
    px(ctx, lx + 1, sy - 5, '#fef08a', Math.max(2, Math.floor((w - 2) * 0.55)), 1);
    px(ctx, lx + 1, sy - 4, '#fef08a', 1, 5);
    px(ctx, lx + 2, sy + 4, '#b8831f', w - 4, 2);
    px(ctx, lx + 2, sy - 4, '#c9382e', w - 4, 7);
    px(ctx, lx + 2, sy - 4, '#eb6357', Math.max(2, Math.floor((w - 4) * 0.55)), 3);
    px(ctx, Math.round(sx) - 1, sy - 3, '#fde68a', 2, 5);
    px(ctx, Math.round(sx) - 2, sy - 1, '#fde68a', 4, 1);
    px(ctx, Math.round(sx) - 1, sy - 1, '#ffffff', 1, 1);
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
  const isBroad = bladeLen >= 18;
  const guardSpan = isBroad ? 3.5 : 3;

  // Crisp 1px dark outline pass around blade + swept crossguard + hilt
  for (const [ox, oy] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1]
  ]) {
    pxLine(ctx, hx - cos * 3.5 + ox, hy - sin * 3.5 + oy, hx + cos * bladeLen + ox, hy + sin * bladeLen + oy, outline);
    pxLine(
      ctx,
      hx + cos * 0.5 - perpX * guardSpan + ox,
      hy + sin * 0.5 - perpY * guardSpan + oy,
      hx + cos * 0.5 + perpX * guardSpan + ox,
      hy + sin * 0.5 + perpY * guardSpan + oy,
      outline
    );
  }
  // Wrapped leather grip & faceted gem pommel with crisp glint
  pxLine(ctx, hx - cos * 4, hy - sin * 4, hx, hy, '#4a301e');
  px(ctx, Math.round(hx - cos * 2), Math.round(hy - sin * 2), '#6b462c', 1, 1);
  const pmX = Math.round(hx - cos * 4.5);
  const pmY = Math.round(hy - sin * 4.5);
  px(ctx, pmX - 1, pmY - 1, pal.pommel, 2, 2);
  px(ctx, pmX - 1, pmY - 1, '#ffffff', 1, 1);
  // Sculpted beveled crossguard with gently swept forward wing tips
  pxLine(ctx, hx - perpX * guardSpan, hy - perpY * guardSpan, hx + perpX * guardSpan, hy + perpY * guardSpan, pal.guardDark);
  pxLine(
    ctx,
    hx + cos - perpX * guardSpan,
    hy + sin - perpY * guardSpan,
    hx + cos + perpX * guardSpan,
    hy + sin + perpY * guardSpan,
    pal.guard
  );
  px(ctx, Math.round(hx + cos * 1.4 - perpX * guardSpan), Math.round(hy + sin * 1.4 - perpY * guardSpan), '#ffffff', 1, 1);
  px(ctx, Math.round(hx + cos * 1.4 + perpX * guardSpan), Math.round(hy + sin * 1.4 + perpY * guardSpan), pal.guard, 1, 1);
  // Three-tone beveled pixel blade (dark back, forged steel core, gleaming razor edge)
  pxLine(
    ctx,
    hx + cos * 2 + perpX * 0.9,
    hy + sin * 2 + perpY * 0.9,
    hx + cos * (bladeLen - 1.5) + perpX * 0.9,
    hy + sin * (bladeLen - 1.5) + perpY * 0.9,
    pal.dark
  );
  if (isBroad) {
    // Broad greatsword fuller spine near hilt tapering cleanly toward point
    pxLine(
      ctx,
      hx + cos * 2.5 + perpX * 1.4,
      hy + sin * 2.5 + perpY * 1.4,
      hx + cos * (bladeLen - 6) + perpX * 1.1,
      hy + sin * (bladeLen - 6) + perpY * 1.1,
      pal.dark
    );
  }
  pxLine(ctx, hx + cos * 2, hy + sin * 2, hx + cos * bladeLen, hy + sin * bladeLen, pal.mid);
  pxLine(
    ctx,
    hx + cos * 2 - perpX * 0.9,
    hy + sin * 2 - perpY * 0.9,
    hx + cos * (bladeLen - 1) - perpX * 0.9,
    hy + sin * (bladeLen - 1) - perpY * 0.9,
    pal.edge
  );
  // Engraved fuller rune glow & polished tip sheen
  px(ctx, Math.round(hx + cos * 5.5), Math.round(hy + sin * 5.5), pal.rune, 1, 1);
  px(ctx, Math.round(hx + cos * 9.5), Math.round(hy + sin * 9.5), pal.edge, 1, 1);
  px(ctx, Math.round(hx + cos * (bladeLen - 3)), Math.round(hy + sin * (bladeLen - 3)), '#ffffff', 1, 1);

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
  charged: boolean,
  angleDeg = 0
): void {
  const rad = (angleDeg * Math.PI) / 180;
  const ux = Math.cos(rad);
  const uy = Math.sin(rad);
  const perpX = -uy;
  const perpY = ux;
  const clampPx = (v: number) => Math.max(SPRITE_MIN_COORD, Math.min(SPRITE_MAX_COORD, Math.round(v)));

  const flex = drawAmt * 3;
  const halfSpan = 10 - drawAmt;
  const gripX = clampPx(bx + ux * 2);
  const gripY = clampPx(by + uy * 2);
  const gripTopX = clampPx(gripX - perpX * 3);
  const gripTopY = clampPx(gripY - perpY * 3);
  const gripBotX = clampPx(gripX + perpX * 3);
  const gripBotY = clampPx(gripY + perpY * 3);
  const topX = clampPx(bx - ux * (2 + flex) - perpX * halfSpan);
  const topY = clampPx(by - uy * (2 + flex) - perpY * halfSpan);
  const botX = clampPx(bx - ux * (2 + flex) + perpX * halfSpan);
  const botY = clampPx(by - uy * (2 + flex) + perpY * halfSpan);
  const limbDark = shadeHex(pal.limb, 0.7);

  // Dark outline pass so bow limbs NEVER blend into backgrounds!
  for (const [ox, oy] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1]
  ]) {
    pxLine(ctx, topX + ox, topY + oy, gripTopX + ox, gripTopY + oy, outline);
    pxLine(ctx, gripTopX + ox, gripTopY + oy, gripBotX + ox, gripBotY + oy, outline);
    pxLine(ctx, gripBotX + ox, gripBotY + oy, botX + ox, botY + oy, outline);
  }
  // Sculpted beveled recurve limbs + leather/gold grip wrap + gleaming horn nocks!
  const hiOffX = Math.round(ux);
  const hiOffY = Math.round(uy);
  pxLine(ctx, topX - hiOffX, topY - hiOffY, gripTopX - hiOffX, gripTopY - hiOffY, limbDark);
  pxLine(ctx, topX, topY, gripTopX, gripTopY, pal.limb);
  pxLine(ctx, topX + hiOffX, topY + hiOffY, gripTopX + hiOffX, gripTopY + hiOffY, pal.hi);
  pxLine(ctx, gripTopX, gripTopY, gripBotX, gripBotY, '#4a301e');
  px(ctx, gripX - 1, gripY - 1, '#eab844', 3, 3);
  px(ctx, gripX - 1, gripY - 1, '#fef08a', 1, 1);
  pxLine(ctx, gripBotX - hiOffX, gripBotY - hiOffY, botX - hiOffX, botY - hiOffY, limbDark);
  pxLine(ctx, gripBotX, gripBotY, botX, botY, pal.limb);
  pxLine(ctx, gripBotX + hiOffX, gripBotY + hiOffY, botX + hiOffX, botY + hiOffY, pal.hi);
  px(ctx, topX - 1, topY - 1, pal.tip, 2, 2);
  px(ctx, topX, topY - 1, '#ffffff', 1, 1);
  px(ctx, botX - 1, botY - 1, pal.tip, 2, 2);
  px(ctx, botX, botY - 1, '#ffffff', 1, 1);

  // Crisp bright bowstring flexing into a readable `<` triangle along the aim axis!
  const pullDist = 2 + drawAmt * 9;
  const strX = clampPx(bx - ux * pullDist);
  const strY = clampPx(by - uy * pullDist);
  pxLine(ctx, topX, topY, strX, strY, pal.str);
  pxLine(ctx, strX, strY, botX, botY, pal.str);

  // Bold crimson-fletched nocked arrow pointing dead-along the aim vector!
  if (drawAmt > 0.05) {
    const tipX = clampPx(gripX + ux * 6.5);
    const tipY = clampPx(gripY + uy * 6.5);
    pxLine(ctx, strX + Math.round(perpX), strY + Math.round(perpY), tipX + Math.round(perpX), tipY + Math.round(perpY), outline);
    pxLine(ctx, strX, strY, tipX, tipY, '#fef3c7');
    // Fletching feathers perpendicular to shaft tail
    px(ctx, clampPx(strX - perpX * 2) - 1, clampPx(strY - perpY * 2) - 1, pal.fletch, 2, 2);
    px(ctx, clampPx(strX + perpX * 2) - 1, clampPx(strY + perpY * 2) - 1, shadeHex(pal.fletch, 0.78), 2, 2);
    const headCol = charged ? '#5eead4' : pal.arrow;
    px(ctx, tipX - 1, tipY - 1, headCol, 3, 3);
    px(ctx, clampPx(tipX + ux * 1.5), clampPx(tipY + uy * 1.5), '#ffffff', 1, 1);
    if (glint) {
      px(ctx, tipX - 2, tipY, '#ffffff', 5, 1);
      px(ctx, tipX, tipY - 2, '#ffffff', 1, 5);
    }
  } else {
    // Twang pixel flash on bow release
    if (glint) {
      const fx = clampPx(gripX + ux * 2);
      const fy = clampPx(gripY + uy * 2);
      px(ctx, fx - 1, fy - 1, '#ffffff', 3, 3);
    }
  }
}

/**
 * Draws a sculpted chamfered warhammer head oriented cleanly across the haft
 * with forged striking faces, top crown spike, and central runic jewel.
 */
function drawSculptedWarhammerHead(
  ctx: CanvasRenderingContext2D,
  headX: number,
  headY: number,
  cos: number,
  sin: number,
  perpX: number,
  perpY: number,
  pal: { head: string; hi: string; dark: string; gem: string },
  outline: string
): void {
  const seam = shadeHex(pal.dark, 0.52);
  // Wide striking block spanning perpendicular to the haft
  const lX = headX - perpX * 3.8;
  const lY = headY - perpY * 3.8;
  const rX = headX + perpX * 3.8;
  const rY = headY + perpY * 3.8;
  for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    pxLine(ctx, lX - cos * 1.4 + ox, lY - sin * 1.4 + oy, rX - cos * 1.4 + ox, rY - sin * 1.4 + oy, seam);
    pxLine(ctx, lX + cos * 1.4 + ox, lY + sin * 1.4 + oy, rX + cos * 1.4 + ox, rY + sin * 1.4 + oy, seam);
    pxLine(ctx, lX + ox, lY + oy, rX + ox, rY + oy, outline);
  }
  // Shaded rear bevel, warm golden core, and bright sunlit striking brow
  pxLine(ctx, lX - cos * 1.3, lY - sin * 1.3, rX - cos * 1.3, rY - sin * 1.3, pal.dark);
  pxLine(ctx, lX, lY, rX, rY, pal.head);
  pxLine(ctx, lX + cos * 1.1, lY + sin * 1.1, rX + cos * 1.1, rY + sin * 1.1, pal.hi);
  // Chamfered flared hammer-face endcaps
  px(ctx, Math.round(lX) - 1, Math.round(lY) - 1, pal.hi, 2, 2);
  px(ctx, Math.round(rX) - 1, Math.round(rY) - 1, pal.dark, 2, 2);
  // Top crown spike extending past the head along the haft
  const tipX = Math.round(headX + cos * 2.8);
  const tipY = Math.round(headY + sin * 2.8);
  px(ctx, tipX - 1, tipY - 1, seam, 2, 2);
  px(ctx, tipX, tipY, pal.hi, 1, 1);
  // Inset central jewel socket
  px(ctx, headX - 1, headY - 1, pal.dark, 3, 3);
  px(ctx, headX, headY, pal.gem, 2, 2);
  px(ctx, headX, headY, '#ffffff', 1, 1);
}

/**
 * Draws a twin-bladed crescent greataxe head flaring organically from the haft
 * with curved honed blades and a central gilded collar.
 */
function drawSculptedGreataxeHead(
  ctx: CanvasRenderingContext2D,
  headX: number,
  headY: number,
  cos: number,
  sin: number,
  perpX: number,
  perpY: number,
  pal: { head: string; hi: string; dark: string; gem: string },
  outline: string
): void {
  const seam = shadeHex(pal.dark, 0.5);
  for (const side of [-1, 1]) {
    const innerX = headX + perpX * side * 1.4;
    const innerY = headY + perpY * side * 1.4;
    const midX = headX + perpX * side * 3.6;
    const midY = headY + perpY * side * 3.6;
    const foreX = headX + perpX * side * 4.5 + cos * 2.4;
    const foreY = headY + perpY * side * 4.5 + sin * 2.4;
    const backX = headX + perpX * side * 4.2 - cos * 2.4;
    const backY = headY + perpY * side * 4.2 - sin * 2.4;
    for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      pxLine(ctx, foreX + ox, foreY + oy, midX + ox, midY + oy, outline);
      pxLine(ctx, midX + ox, midY + oy, backX + ox, backY + oy, outline);
      pxLine(ctx, innerX + ox, innerY + oy, midX + ox, midY + oy, seam);
    }
    // Swept dark blade belly -> rich crimson core -> gleaming crescent cutting edge
    pxLine(ctx, innerX - cos * 0.9, innerY - sin * 0.9, backX, backY, pal.dark);
    pxLine(ctx, innerX, innerY, midX, midY, pal.head);
    pxLine(ctx, innerX + cos * 0.9, innerY + sin * 0.9, foreX, foreY, pal.head);
    pxLine(ctx, foreX, foreY, midX + perpX * side * 0.8, midY + perpY * side * 0.8, pal.hi);
    pxLine(ctx, midX + perpX * side * 0.8, midY + perpY * side * 0.8, backX, backY, pal.hi);
    px(ctx, Math.round(foreX), Math.round(foreY), '#ffffff', 1, 1);
  }
  // Central gilded axe socket & spear-point finial
  px(ctx, headX - 1, headY - 1, seam, 3, 3);
  px(ctx, headX - 1, headY - 1, pal.gem, 2, 2);
  px(ctx, headX, headY, '#ffffff', 1, 1);
  px(ctx, Math.round(headX + cos * 2.6), Math.round(headY + sin * 2.6), pal.hi, 1, 1);
}

/**
 * Draws a faceted octagonal/diamond crystal staff finial cradled in twin metallic prongs.
 */
function drawSculptedStaffHead(
  ctx: CanvasRenderingContext2D,
  tipX: number,
  tipY: number,
  cos: number,
  sin: number,
  perpX: number,
  perpY: number,
  pal: { metal: string; orb: string; orbHi: string; orbDark: string }
): void {
  const orbSeam = shadeHex(pal.orbDark, 0.52);
  const metalDark = shadeHex(pal.metal, 0.6);
  // Sculpted metallic collar & twin curved cradling prongs hugging the crystal base
  const collarX = Math.round(tipX - cos * 3.2);
  const collarY = Math.round(tipY - sin * 3.2);
  px(ctx, collarX - 1, collarY - 1, metalDark, 3, 3);
  px(ctx, collarX - 1, collarY - 1, pal.metal, 2, 2);
  for (const side of [-1, 1]) {
    const pBaseX = tipX - cos * 2.5 + perpX * side * 2.1;
    const pBaseY = tipY - sin * 2.5 + perpY * side * 2.1;
    const pTipX = tipX + cos * 0.8 + perpX * side * 2.8;
    const pTipY = tipY + sin * 0.8 + perpY * side * 2.8;
    pxLine(ctx, pBaseX, pBaseY, pTipX, pTipY, metalDark);
    px(ctx, Math.round(pTipX), Math.round(pTipY), pal.metal, 1, 1);
  }
  // Faceted chamfered crystal orb (octagonal silhouette — no blocky square corners!)
  px(ctx, tipX - 1, tipY - 3, orbSeam, 3, 7);
  px(ctx, tipX - 3, tipY - 1, orbSeam, 7, 3);
  px(ctx, tipX - 2, tipY - 2, orbSeam, 5, 5);
  px(ctx, tipX - 1, tipY - 2, pal.orb, 3, 5);
  px(ctx, tipX - 2, tipY - 1, pal.orb, 5, 3);
  // Lower-right crystalline shadow facet + upper-left luminous facet + white pinpoint
  px(ctx, tipX, tipY + 1, pal.orbDark, 2, 1);
  px(ctx, tipX + 1, tipY, pal.orbDark, 1, 2);
  px(ctx, tipX - 1, tipY - 2, pal.orbHi, 2, 2);
  px(ctx, tipX - 2, tipY - 1, pal.orbHi, 2, 1);
  px(ctx, tipX - 1, tipY - 1, '#ffffff', 2, 1);
  px(ctx, tipX - 1, tipY - 2, '#ffffff', 1, 1);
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
  outline: string,
  aimDeg: number | null = null,
  isAimingWeapon = true
): void {
  const pm = getPoseMetrics(pose, aimDeg, isAimingWeapon);

  // Ring gleam on weapon hand when Lutik Signet Ring is equipped
  if (ring === 'signet_of_lutik' && !pm.isBackView) {
    px(ctx, hx, hy, '#fde047', 2, 1);
    px(ctx, hx + 1, hy, '#5ed17e', 1, 1);
  }

  if (!weapon) return;

  // === BEGINNER STICKS (Natural bare wooden sticks — no leaves/orbs so they never resemble wands) ===
  if (weapon === 'wooden_stick' || weapon === 'gnarled_oak_branch' || weapon === 'ironbark_stick') {
    const pal =
      weapon === 'ironbark_stick'
        ? { mid: '#5c4433', hi: '#94755b', dark: '#36261b', tip: '#bfa386', wrap: '#b45309' }
        : weapon === 'gnarled_oak_branch'
          ? { mid: '#8c5725', hi: '#cf9048', dark: '#522f11', tip: '#e6c696', wrap: '#92400e' }
          : { mid: '#80532c', hi: '#c28b52', dark: '#4d3017', tip: '#e5ca9e', wrap: '#c9a675' };

    const rad = (pm.weaponAngleDeg * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const perpX = -sin;
    const perpY = cos;
    const len = weapon === 'wooden_stick' ? 16 : 17;

    // Subtle natural crook mid-shaft + bare broken side-twig stub (strictly wood tones)
    const p0x = hx - cos * 3;
    const p0y = hy - sin * 3;
    const midDist = len * 0.56;
    const bend = weapon === 'gnarled_oak_branch' ? 1.25 : 0.85;
    const pmx = hx + cos * midDist + perpX * bend;
    const pmy = hy + sin * midDist + perpY * bend;
    const p1x = hx + cos * len - perpX * 0.45;
    const p1y = hy + sin * len - perpY * 0.45;

    // Short snapped wooden side-twig jutting outward near middle of stick
    const stubDirX = cos * 0.62 + perpX * 0.78;
    const stubDirY = sin * 0.62 + perpY * 0.78;
    const stubLen = weapon === 'gnarled_oak_branch' ? 3.8 : 3.0;
    const stx = pmx + stubDirX * stubLen;
    const sty = pmy + stubDirY * stubLen;

    // Crisp 1px outline around full crooked stick (2-3px chunky wood silhouette) + bare twig stub
    for (const [ox, oy] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1]
    ]) {
      pxLine(ctx, p0x + ox, p0y + oy, pmx + ox, pmy + oy, outline);
      pxLine(ctx, pmx + ox, pmy + oy, p1x + ox, p1y + oy, outline);
      pxLine(ctx, p0x + perpX * 0.9 + ox, p0y + perpY * 0.9 + oy, pmx + perpX * 0.9 + ox, pmy + perpY * 0.9 + oy, outline);
      pxLine(ctx, pmx + perpX * 0.9 + ox, pmy + perpY * 0.9 + oy, p1x + perpX * 0.9 + ox, p1y + perpY * 0.9 + oy, outline);
      pxLine(ctx, pmx + ox, pmy + oy, stx + ox, sty + oy, outline);
    }

    // Bark shadow underside, midtone core, and sunlit highlight ridge
    pxLine(ctx, p0x + perpX * 0.9, p0y + perpY * 0.9, pmx + perpX * 0.9, pmy + perpY * 0.9, pal.dark);
    pxLine(ctx, pmx + perpX * 0.9, pmy + perpY * 0.9, p1x + perpX * 0.9, p1y + perpY * 0.9, pal.dark);
    pxLine(ctx, p0x, p0y, pmx, pmy, pal.mid);
    pxLine(ctx, pmx, pmy, p1x, p1y, pal.mid);
    pxLine(ctx, p0x - perpX * 0.75, p0y - perpY * 0.75, pmx - perpX * 0.75, pmy - perpY * 0.75, pal.hi);
    pxLine(ctx, pmx - perpX * 0.75, pmy - perpY * 0.75, p1x - perpX * 0.75, p1y - perpY * 0.75, pal.hi);

    // Bare wooden side-twig stub + pale snapped heartwood tip
    pxLine(ctx, pmx, pmy, stx, sty, pal.mid);
    px(ctx, Math.round(stx), Math.round(sty), pal.tip, 1, 1);

    // Natural dark bark knot speck & pale snapped-wood end tip (no leaves!)
    px(ctx, Math.round(hx + cos * (len * 0.34)), Math.round(hy + sin * (len * 0.34)), pal.dark, 1, 1);
    px(ctx, Math.round(p1x), Math.round(p1y), pal.tip, 2, 1);

    // Handle twine / leather grip wrap
    px(ctx, Math.round(hx - cos * 0.6), Math.round(hy - sin * 0.6), pal.wrap, 2, 2);

    // Tier details: oak burl on gnarled_oak_branch; hammered iron band on ironbark_stick
    if (weapon === 'gnarled_oak_branch') {
      const bx = Math.round(hx + cos * (len * 0.76) - perpX * 1.1);
      const by = Math.round(hy + sin * (len * 0.76) - perpY * 1.1);
      px(ctx, bx, by, pal.dark, 2, 2);
      px(ctx, bx, by, pal.mid, 1, 1);
    } else if (weapon === 'ironbark_stick') {
      const ix = Math.round(hx + cos * (len * 0.78));
      const iy = Math.round(hy + sin * (len * 0.78));
      px(ctx, ix - 1, iy - 1, '#64748b', 3, 2);
      px(ctx, ix, iy - 1, '#e2e8f0', 1, 1);
    }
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
    const rad = ((pm.isAttackPose || (isAimingWeapon && aimDeg !== null) ? pm.weaponAngleDeg : -72) * Math.PI) / 180;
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

  // === BEGINNER SLINGSHOTS (Continuous 16-way 360-degree aim!) ===
  if (weapon === 'slingshot' || weapon === 'oak_slingshot' || weapon === 'catacomb_slingshot') {
    const pal =
      weapon === 'catacomb_slingshot'
        ? { mid: '#e2d6be', hi: '#f8f3e6', grip: '#334155', band: '#22c55e', bandHi: '#86efac', stone: '#38bdf8' }
        : weapon === 'oak_slingshot'
          ? { mid: '#92400e', hi: '#d97706', grip: '#15803d', band: '#f59e0b', bandHi: '#fde047', stone: '#e2e8f0' }
          : { mid: '#7c4f28', hi: '#b8824a', grip: '#9a3412', band: '#dc2626', bandHi: '#f87171', stone: '#cbd5e1' };
    const sx = hx;
    const sy = isAimingWeapon && aimDeg !== null && aimDeg <= -60 ? hy - 1 : isAimingWeapon && aimDeg !== null && aimDeg >= 60 ? hy + 1 : hy - 2;
    const angDeg = isAimingWeapon ? (aimDeg ?? 0) : 0;
    const rad = (angDeg * Math.PI) / 180;
    const ux = Math.cos(rad);
    const uy = Math.sin(rad);
    box(ctx, sx - 1, sy + 2, 4, 5, pal.mid, pal.hi, pal.grip, outline);
    box(ctx, sx - 2, sy - 3, 3, 6, pal.mid, pal.hi, pal.grip, outline);
    box(ctx, sx + 1, sy - 3, 3, 6, pal.mid, pal.hi, pal.grip, outline);
    if (pose === 'bow_draw' || pose === 'focus_stance' || (isAimingWeapon && aimDeg !== null && pose !== 'bow_release')) {
      const pull = pose === 'bow_draw' || pose === 'focus_stance' ? 8 : 4;
      const pullX = Math.round(sx - ux * pull);
      const pullY = Math.round(sy - uy * pull);
      pxLine(ctx, sx - 1, sy - 1, pullX, pullY, pal.band);
      pxLine(ctx, sx + 2, sy - 1, pullX, pullY + 1, pal.bandHi);
      box(ctx, pullX - 2, pullY - 2, 4, 4, pal.stone, '#ffffff', '#64748b', outline);
    } else {
      px(ctx, sx - 1, sy - 1, pal.band, 4, 1);
      px(ctx, sx, sy - 2, pal.stone, 2, 2);
      px(ctx, sx, sy - 2, '#ffffff', 1, 1);
    }
    return;
  }

  // === SWORDS (All Knight Runeblades, Bronze Blades, Greatswords & Claymores!) ===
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
      weapon === 'caldera_sunblade'
        ? {
            edge: '#fef08a',
            mid: '#4c1d95',
            dark: '#181326',
            guard: '#f97316',
            guardDark: '#9a3412',
            pommel: '#f97316',
            rune: '#fef08a'
          }
        : weapon === 'sunsteel_longsword'
          ? {
              edge: '#fef08a',
              mid: '#ea580c',
              dark: '#9a3412',
              guard: '#f97316',
              guardDark: '#7c2d12',
              pommel: '#fef08a',
              rune: '#ffffff'
            }
          : weapon === 'phylactery_greatsword'
            ? {
                edge: '#e0f2fe',
                mid: '#0ea5e9',
                dark: '#075985',
                guard: '#7e5a9b',
                guardDark: '#2e1e38',
                pommel: '#e879f9',
                rune: '#f0abfc'
              }
            : weapon === 'ashen_sovereign_blade'
              ? {
                  edge: '#fef08a',
                  mid: '#0ea5e9',
                  dark: '#075985',
                  guard: '#a855f7',
                  guardDark: '#581c87',
                  pommel: '#fb923c',
                  rune: '#f97316'
                }
              : weapon === 'citadel_broadsword'
                ? {
                    edge: '#e0f2fe',
                    mid: '#94a3b8',
                    dark: '#475569',
                    guard: '#38bdf8',
                    guardDark: '#075985',
                    pommel: '#38bdf8',
                    rune: '#7dd3fc'
                  }
                : weapon === 'tempered_iron_blade'
                  ? {
                      edge: '#f8fafc',
                      mid: '#94a3b8',
                      dark: '#475569',
                      guard: '#cbd5e1',
                      guardDark: '#475569',
                      pommel: '#7c4422',
                      rune: '#e2e8f0'
                    }
                  : weapon === 'moonlit_claymore' || weapon.includes('moon') || weapon.includes('astral')
                    ? {
                        edge: '#faf5ff',
                        mid: '#c084fc',
                        dark: '#6b21a8',
                        guard: '#f3e8ff',
                        guardDark: '#9333ea',
                        pommel: '#fde047',
                        rune: '#ffffff'
                      }
                    : weapon === 'heartwood_greatsword'
                      ? {
                          edge: '#ecfdf5',
                          mid: '#34d399',
                          dark: '#14532d',
                          guard: '#fbbf24',
                          guardDark: '#92400e',
                          pommel: '#4ade80',
                          rune: '#fef08a'
                        }
                      : weapon === 'starfall_bronze_sword' || weapon === 'forged_bronze_broadsword' || weapon.includes('bronze')
                        ? {
                            edge: '#fef3c7',
                            mid: weapon === 'forged_bronze_broadsword' ? '#ea8a1a' : '#d97706',
                            dark: '#92400e',
                            guard: '#fbbf24',
                            guardDark: '#78350f',
                            pommel: weapon === 'forged_bronze_broadsword' ? '#7c4422' : '#fde68a',
                            rune: '#fef08a'
                          }
                        : weapon === 'mithril_warblade' || weapon === 'glacier_greatsword' || weapon === 'valen_greatsword' || weapon.includes('frost') || weapon.includes('mithril')
                          ? {
                              edge: '#f0f9ff',
                              mid: '#38bdf8',
                              dark: '#075985',
                              guard: weapon === 'glacier_greatsword' ? '#c084fc' : '#7dd3fc',
                              guardDark: weapon === 'glacier_greatsword' ? '#581c87' : '#075985',
                              pommel: '#bae6fd',
                              rune: '#ffffff'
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
    } else if (pose === 'mend_kneel') {
      // Blade resting upright hilt-up beside the kneeling knight with gentle emerald light!
      drawSwordBlade(ctx, hx, hy + 1, -90, pal, outline, false, 14);
      px(ctx, hx - 2, hy - 14, '#7be08a', 5, 1);
      px(ctx, hx, hy - 16, '#ffffff', 1, 5);
    } else if (pose === 'taunt_bang') {
      // Sword flat banging squarely across the raised shield with bright golden-orange clash sparks!
      drawSwordBlade(ctx, hx, hy, -145, pal, outline, false, 15);
      px(ctx, cx - 3, cy + 1, '#f97316', 5, 5);
      px(ctx, cx - 2, cy + 2, '#fde047', 3, 3);
      px(ctx, cx - 1, cy + 3, '#ffffff', 1, 1);
      px(ctx, cx - 6, cy - 1, '#fef08a', 2, 1);
      px(ctx, cx + 3, cy + 5, '#fef08a', 2, 1);
    } else if (pose === 'smite_call') {
      // Heaven-calling cathedral sword glowing white-gold straight skyward!
      drawSwordBlade(ctx, cx, cy - 10, -90, pal, outline, true, 20);
      px(ctx, cx - 3, cy - 22, '#fef08a', 7, 2);
      px(ctx, cx - 1, cy - 28, '#ffffff', 3, 14);
    } else {
      const baseBladeLen =
        pose === 'rend_heave' || pose === 'rend_rip' || pose === 'whirl_spin_a' || pose === 'whirl_spin_b'
          ? 20
          : weapon === 'starfall_bronze_sword'
            ? 15
            : weapon === 'iron_runeblade'
              ? 16
              : weapon === 'heartwood_greatsword'
                ? 19
                : 18;
      const bladeLen =
        pose === 'poke_thrust'
          ? baseBladeLen + 3
          : pose === 'slash_mid_fore' || pose === 'slash_mid_back'
            ? baseBladeLen + 1
            : baseBladeLen;
      drawSwordBlade(ctx, hx, hy, pm.weaponAngleDeg, pal, outline, pm.weaponGlint, bladeLen);
      const rad = (pm.weaponAngleDeg * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const perpX = -sin;
      const perpY = cos;
      if (pose === 'poke_thrust') {
        // Razor-sharp piercing lance tip spark straight ahead of blade point!
        const tx = Math.round(hx + cos * (bladeLen + 2));
        const ty = Math.round(hy + sin * (bladeLen + 2));
        px(ctx, tx - 2, ty, '#ffffff', 5, 1);
        px(ctx, tx, ty - 2, '#ffffff', 1, 5);
        px(ctx, Math.round(hx + cos * (bladeLen - 2)), Math.round(hy + sin * (bladeLen - 2)), pal.rune, 2, 2);
      } else if (pose === 'slash_mid_fore' || pose === 'slash_mid_back') {
        // Crisp directional trailing pixel motion-arc right behind blade tip (forehand trails up, backhand trails down!)
        const trailSide = pose === 'slash_mid_fore' ? -1 : 1;
        const t1x = Math.round(hx + cos * (bladeLen - 1) + perpX * trailSide * 2.4);
        const t1y = Math.round(hy + sin * (bladeLen - 1) + perpY * trailSide * 2.4);
        const t2x = Math.round(hx + cos * (bladeLen - 5) + perpX * trailSide * 3.8);
        const t2y = Math.round(hy + sin * (bladeLen - 5) + perpY * trailSide * 3.8);
        pxLine(ctx, t1x, t1y, t2x, t2y, pal.edge);
        px(ctx, t1x, t1y, '#ffffff', 2, 2);
      } else if (pose === 'rend_heave' || pose === 'rend_rip' || pose === 'frenzy_roar') {
        const tx = Math.round(hx + cos * bladeLen);
        const ty = Math.round(hy + sin * bladeLen);
        px(ctx, tx - 3, ty - 1, '#ef4444', 7, 3);
        px(ctx, tx - 1, ty - 3, '#fb7185', 3, 7);
        px(ctx, tx, ty, '#ffffff', 1, 1);
      }
    }
    return;
  }

  // === WARHAMMERS & GREATAXES (Paladin Dawnbreaker & Berserker Bloodreaver!) ===
  if (weapon.includes('hammer') || weapon.includes('maul') || weapon.includes('greataxe') || weapon.includes('battleaxe')) {
    const isHammer = weapon.includes('hammer') || weapon.includes('maul');
    const pal = isHammer
      ? { haft: '#6b4222', head: '#facc15', hi: '#fffbeb', dark: '#a16207', gem: '#38bdf8' }
      : { haft: '#3b242a', head: '#dc2626', hi: '#fca5a5', dark: '#7f1d1d', gem: '#fde047' };
    const rad = ((pose === 'circle_salute' || pose === 'smite_call' ? -90 : pose === 'circle_plunge' ? 90 : pm.weaponAngleDeg) * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const perpX = -sin;
    const perpY = cos;
    const baseHx = pose === 'circle_salute' || pose === 'circle_plunge' || pose === 'smite_call' ? cx : hx;
    const baseHy = pose === 'circle_salute' ? cy + 5 : pose === 'circle_plunge' ? cy + 8 : pose === 'smite_call' ? cy - 10 : hy;
    const len =
      pose === 'rend_heave' || pose === 'rend_rip' || pose === 'whirl_spin_a' || pose === 'whirl_spin_b'
        ? 18
        : pose === 'poke_thrust'
          ? 17
          : 15;
    for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      pxLine(ctx, baseHx - cos * 4 + ox, baseHy - sin * 4 + oy, baseHx + cos * len + ox, baseHy + sin * len + oy, outline);
    }
    pxLine(ctx, baseHx - cos * 4, baseHy - sin * 4, baseHx + cos * len, baseHy + sin * len, pal.haft);
    const headX = Math.round(baseHx + cos * (len - 2));
    const headY = Math.round(baseHy + sin * (len - 2));
    if (isHammer) {
      drawSculptedWarhammerHead(ctx, headX, headY, cos, sin, perpX, perpY, pal, outline);
    } else {
      drawSculptedGreataxeHead(ctx, headX, headY, cos, sin, perpX, perpY, pal, outline);
    }
    if (pose === 'slash_mid_fore' || pose === 'slash_mid_back') {
      const trailSide = pose === 'slash_mid_fore' ? -1 : 1;
      const t1x = Math.round(baseHx + cos * (len - 1) + perpX * trailSide * 3.5);
      const t1y = Math.round(baseHy + sin * (len - 1) + perpY * trailSide * 3.5);
      const t2x = Math.round(baseHx + cos * (len - 5) + perpX * trailSide * 5);
      const t2y = Math.round(baseHy + sin * (len - 5) + perpY * trailSide * 5);
      pxLine(ctx, t1x, t1y, t2x, t2y, pal.hi);
    }
    if (pm.weaponGlint) {
      const gx = Math.round(baseHx + cos * (len + 1));
      const gy = Math.round(baseHy + sin * (len + 1));
      const flareCol =
        pose === 'rend_heave' || pose === 'rend_rip' || pose === 'frenzy_roar' ? '#ef4444' : '#fde047';
      px(ctx, gx - 3, gy, '#ffffff', 7, 1);
      px(ctx, gx, gy - 3, '#ffffff', 1, 7);
      px(ctx, gx - 1, gy - 1, flareCol, 3, 3);
    }
    if (pose === 'taunt_bang') {
      px(ctx, cx - 3, cy + 1, '#f97316', 5, 5);
      px(ctx, cx - 2, cy + 2, '#fde047', 3, 3);
      px(ctx, cx - 1, cy + 3, '#ffffff', 1, 1);
    }
    return;
  }

  // === STAVES (Articulated tilting staves that aim & thrust dynamically toward spells!) ===
  const isStaff =
    weapon === 'apprentice_staff' ||
    weapon === 'frostweave_spire' ||
    weapon === 'archlich_scepter' ||
    weapon === 'solaris_rod' ||
    weapon.includes('staff') ||
    weapon.includes('spire') ||
    weapon.includes('scepter') ||
    weapon.includes('wand');
  if (isStaff) {
    const pal =
      weapon === 'caldera_emberstaff'
        ? { shaft: '#3b3330', shaftHi: '#574c47', metal: '#5b21b6', orb: '#f97316', orbHi: '#fef08a', orbDark: '#9a3412' }
        : weapon === 'sunsteel_staff'
          ? { shaft: '#9a3412', shaftHi: '#ea580c', metal: '#f97316', orb: '#fbbf24', orbHi: '#fef08a', orbDark: '#b45309' }
          : weapon === 'ironbound_arcane_staff'
            ? { shaft: '#dcd7cc', shaftHi: '#ffffff', metal: '#94a3b8', orb: '#a78bfa', orbHi: '#f5d0fe', orbDark: '#6d28d9' }
            : weapon === 'starlight_runestaff'
              ? { shaft: '#075985', shaftHi: '#38bdf8', metal: '#bae6fd', orb: '#38bdf8', orbHi: '#ffffff', orbDark: '#0369a1' }
              : weapon === 'citadel_spellstaff'
                ? { shaft: '#63734f', shaftHi: '#85996c', metal: '#38bdf8', orb: '#38bdf8', orbHi: '#e0f2fe', orbDark: '#075985' }
                : weapon === 'phylactery_runestaff'
                  ? { shaft: '#4e3361', shaftHi: '#7e5a9b', metal: '#38bdf8', orb: '#e879f9', orbHi: '#fae8ff', orbDark: '#581c87' }
                  : weapon === 'ashen_sovereign_staff'
                    ? { shaft: '#0ea5e9', shaftHi: '#7dd3fc', metal: '#a855f7', orb: '#fb923c', orbHi: '#fef08a', orbDark: '#7f1d1d' }
                    : weapon === 'glacier_longstaff' || weapon === 'astral_tidestaff'
                      ? { shaft: '#4e3361', shaftHi: '#7e5a9b', metal: '#c084fc', orb: '#38bdf8', orbHi: '#fef08a', orbDark: '#0284c7' }
                      : weapon === 'archlich_scepter' || weapon.includes('lich') || weapon.includes('void')
                        ? { shaft: '#433054', shaftHi: '#785a94', metal: '#f5c94c', orb: '#c084fc', orbHi: '#fae8ff', orbDark: '#6b21a8' }
                        : weapon === 'starfall_bronze_staff'
                          ? { shaft: '#7c4d24', shaftHi: '#b87b42', metal: '#d97706', orb: '#f59e0b', orbHi: '#fef08a', orbDark: '#b45309' }
                          : weapon === 'sunleaf_channeler_staff'
                            ? { shaft: '#624b26', shaftHi: '#9a7b42', metal: '#a78bfa', orb: '#4ade80', orbHi: '#fef08a', orbDark: '#15803d' }
                            : weapon === 'heartwood_runestaff'
                              ? { shaft: '#dcd7cc', shaftHi: '#ffffff', metal: '#f59e0b', orb: '#10b981', orbHi: '#ecfdf5', orbDark: '#065f46' }
                              : weapon === 'frostweave_spire' || weapon.includes('frost') || weapon.includes('glacier') || weapon.includes('permafrost')
                                ? { shaft: '#6c8aa8', shaftHi: '#c4e1fc', metal: '#e2f1ff', orb: '#38bdf8', orbHi: '#ffffff', orbDark: '#0369a1' }
                                : weapon.includes('solar') || weapon.includes('ember') || weapon.includes('flame') || weapon.includes('cinder') || weapon.includes('caldera')
                                  ? { shaft: '#522619', shaftHi: '#a65126', metal: '#facc15', orb: '#fb923c', orbHi: '#fef08a', orbDark: '#c2410c' }
                                  : { shaft: '#784c27', shaftHi: '#b37a47', metal: '#eab844', orb: '#38bdf8', orbHi: '#bae6fd', orbDark: '#0284c7' };

    const staffAngDeg =
      pm.isAttackPose || (isAimingWeapon && aimDeg !== null)
        ? pm.weaponAngleDeg
        : pose === 'strideL'
          ? -80
          : pose === 'strideR'
            ? -90
            : -84;
    const rad = (staffAngDeg * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const perpX = -sin;
    const perpY = cos;
    const botX = Math.round(hx - cos * 9);
    const botY = Math.round(hy - sin * 9);
    const tipX = Math.round(hx + cos * 11);
    const tipY = Math.round(hy + sin * 11);

    for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      pxLine(ctx, botX + ox, botY + oy, tipX + ox, tipY + oy, outline);
    }
    pxLine(ctx, botX, botY, tipX, tipY, pal.shaft);
    pxLine(
      ctx,
      Math.round(botX - perpX * 0.8),
      Math.round(botY - perpY * 0.8),
      Math.round(tipX - perpX * 0.8),
      Math.round(tipY - perpY * 0.8),
      pal.shaftHi
    );
    // Metallic collar, cradling prongs & faceted glowing crystal orb at the staff head!
    drawSculptedStaffHead(ctx, tipX, tipY, cos, sin, perpX, perpY, pal);

    if (
      pose === 'mage_channel' ||
      pose === 'mage_cast_r' ||
      pose === 'mage_burst_cast' ||
      pose === 'mage_gather' ||
      pose === 'attack'
    ) {
      const flareR = pose === 'mage_burst_cast' || pose === 'mage_channel' ? 5 : 4;
      px(ctx, tipX - flareR, tipY, pal.orbHi, flareR * 2 + 1, 1);
      px(ctx, tipX, tipY - flareR, pal.orbHi, 1, flareR * 2 + 1);
      px(ctx, tipX - 1, tipY - 1, '#ffffff', 3, 3);
    }
    return;
  }

  // === BOWS (High-Contrast 16-Way 360-Degree Recurve Archery!) ===
  const isBow =
    weapon === 'ashwood_bow' ||
    weapon === 'windrunner_longbow' ||
    weapon === 'eclipse_warbow' ||
    weapon.includes('bow') ||
    weapon.includes('recurve');
  if (isBow) {
    const pal =
      weapon === 'caldera_ashbow'
        ? { limb: '#3b2d5e', hi: '#6d28d9', tip: '#fb923c', str: '#fde047', arrow: '#ddd6fe', fletch: '#f97316' }
        : weapon === 'sunsteel_longbow'
          ? { limb: '#ea580c', hi: '#f97316', tip: '#fef08a', str: '#fef08a', arrow: '#fef08a', fletch: '#f97316' }
          : weapon === 'birchwood_hunter_bow'
            ? { limb: '#dcd7cc', hi: '#ffffff', tip: '#94a3b8', str: '#ffffff', arrow: '#f8fafc', fletch: '#cbd5e1' }
            : weapon === 'citadel_recurve'
              ? { limb: '#63734f', hi: '#85996c', tip: '#38bdf8', str: '#e2e8f0', arrow: '#f8fafc', fletch: '#38bdf8' }
              : weapon === 'phylactery_warbow'
                ? { limb: '#4e3361', hi: '#7e5a9b', tip: '#38bdf8', str: '#fae8ff', arrow: '#e879f9', fletch: '#a855f7' }
                : weapon === 'ashen_sovereign_bow'
                  ? { limb: '#4e3361', hi: '#7e5a9b', tip: '#f97316', str: '#fef08a', arrow: '#fef08a', fletch: '#ef4444' }
                  : weapon === 'aurora_greatbow' || weapon === 'astral_tidebow'
                    ? { limb: '#6b21a8', hi: '#c084fc', tip: '#bae6fd', str: '#7dd3fc', arrow: '#fef08a', fletch: '#38bdf8' }
                    : weapon === 'mithril_recurve_bow' || weapon.includes('mithril')
                      ? { limb: '#0ea5e9', hi: '#bae6fd', tip: '#f0f9ff', str: '#e0f2fe', arrow: '#ffffff', fletch: '#38bdf8' }
                      : weapon === 'eclipse_warbow' || weapon.includes('eclipse') || weapon.includes('caldera')
                        ? { limb: '#572848', hi: '#e85d70', tip: '#fef08a', str: '#fae8ff', arrow: '#fde047', fletch: '#f87171' }
                        : weapon === 'starfall_oak_shortbow'
                          ? { limb: '#9a5e28', hi: '#d9924a', tip: '#f59e0b', str: '#f1e7d2', arrow: '#fde68a', fletch: '#f59e0b' }
                          : weapon === 'silkstrung_oak_bow'
                            ? { limb: '#6b4423', hi: '#b87b42', tip: '#f8fafc', str: '#ffffff', arrow: '#f8fafc', fletch: '#e2e8f0' }
                            : weapon === 'heartwood_warbow'
                              ? { limb: '#dcd7cc', hi: '#4ade80', tip: '#cbd5e1', str: '#bbf7d0', arrow: '#bbf7d0', fletch: '#16a34a' }
                              : weapon === 'windrunner_longbow' || weapon.includes('wind')
                                ? { limb: '#2b6e48', hi: '#6ee7a0', tip: '#f0fdf4', str: '#ecfdf5', arrow: '#bef264', fletch: '#34d399' }
                                : { limb: '#c27d32', hi: '#f2b866', tip: '#f8fafc', str: '#f8fafc', arrow: '#ffffff', fletch: '#ef4444' };

    const isBowAction = pose === 'bow_draw' || pose === 'bow_release' || pose === 'focus_stance';
    const isBowAiming = isBowAction || pose === 'attack' || (isAimingWeapon && aimDeg !== null);
    const effBowDeg = aimDeg ?? 0;
    const orbit = computeBowOrbit(cx, cy, effBowDeg);
    const bowX = isBowAiming ? orbit.bowX : hx + 2;
    const bowY = isBowAiming ? orbit.bowY : hy;
    const bowAngDeg = isBowAiming ? effBowDeg : 0;
    const drawAmt =
      pose === 'bow_draw' || pose === 'focus_stance'
        ? 1.0
        : pose === 'attack'
          ? 0.85
          : isAimingWeapon && aimDeg !== null && pose !== 'bow_release'
            ? 0.35
            : 0;
    const glint = pose === 'bow_draw' || pose === 'focus_stance' || pose === 'bow_release';
    drawRecurveBow(ctx, bowX, bowY, drawAmt, pal, outline, glint, pose === 'focus_stance', bowAngDeg);
    return;
  }

  // === FISHING TOOLS (1:1 matched to itemSprites.ts via getFishingToolPalette!) ===
  if (
    weapon === 'barnaby_driftwood_rod' ||
    weapon === 'wooden_fishing_pole' ||
    weapon === 'riverwood_rod' ||
    weapon === 'willow_fly_rod' ||
    weapon === 'starlight_rod' ||
    weapon === 'starlight_fishing_rod'
  ) {
    const pal = getFishingToolPalette(weapon);
    const tipX = pm.isAttackPose ? hx + 13 : hx + 7;
    const tipY = pm.isAttackPose ? hy - 3 : hy - 18;
    const midX = Math.round((hx + tipX) * 0.5);
    const midY = Math.round((hy + tipY) * 0.5);
    // Sleek tapered straight pole: cork butt -> darker lower blank -> razor-thin upper tip!
    pxLine(ctx, hx - 1, hy + 2, midX, midY + 1, outline);
    pxLine(ctx, hx - 1, hy + 1, hx + 1, hy - 1, pal.cork);
    pxLine(ctx, hx, hy, midX, midY, pal.dark);
    pxLine(ctx, midX, midY, tipX, tipY, pal.shaft);
    px(ctx, midX, midY - 1, pal.hi, 1, 1);
    px(ctx, hx + 1, hy + 1, pal.reel, 2, 2);
    pxLine(ctx, tipX, tipY, tipX, tipY + 9, pal.line);
    px(ctx, tipX - 1, tipY + 8, pal.accent, 2, 2);
    px(ctx, tipX - 1, tipY + 10, '#f4f7fa', 2, 1);
    return;
  }

  if (weapon === 'small_cast_net' || weapon === 'starfall_practice_net') {
    const pal = getFishingToolPalette(weapon);
    // Compact woven pixel cast net matching drawCastNet24() 1:1!
    px(ctx, hx - 2, hy - 2, outline, 7, 7);
    px(ctx, hx - 1, hy - 1, pal.meshDark, 5, 5);
    px(ctx, hx - 1, hy - 1, pal.meshLight, 1, 1);
    px(ctx, hx + 1, hy - 1, pal.meshLight, 1, 1);
    px(ctx, hx + 3, hy - 1, pal.meshLight, 1, 1);
    px(ctx, hx, hy, pal.meshLight, 1, 1);
    px(ctx, hx + 2, hy, pal.meshLight, 1, 1);
    px(ctx, hx - 1, hy + 1, pal.meshLight, 1, 1);
    px(ctx, hx + 1, hy + 1, pal.meshLight, 1, 1);
    px(ctx, hx + 3, hy + 1, pal.meshLight, 1, 1);
    px(ctx, hx - 1, hy + 3, pal.sinker, 2, 2);
    px(ctx, hx + 2, hy + 3, pal.sinker, 2, 2);
    px(ctx, hx - 1, hy + 3, pal.edge, 1, 1);
    px(ctx, hx + 2, hy + 3, pal.edge, 1, 1);
    return;
  }

  if (weapon === 'barbed_fishing_spear' || weapon === 'iron_harpoon' || weapon === 'obsidian_rod') {
    const pal = getFishingToolPalette(weapon);
    const isHarp = weapon === 'iron_harpoon' || weapon === 'obsidian_rod';
    const buttX = hx - 2;
    const buttY = hy + 6;
    const headX = pm.isAttackPose ? hx + 12 : hx + 4;
    const headY = pm.isAttackPose ? hy - 3 : hy - 15;
    pxLine(ctx, buttX - 1, buttY + 1, headX - 1, headY + 1, outline);
    pxLine(ctx, buttX, buttY, headX, headY, pal.shaft);
    pxLine(ctx, buttX, buttY - 1, headX, headY - 1, pal.hi);
    if (isHarp) {
      // Barbed forged iron / obsidian harpoon tip matching itemSprites.ts 1:1
      px(ctx, headX - 2, headY - 4, outline, 5, 6);
      px(ctx, headX - 1, headY - 3, pal.accent, 3, 4);
      px(ctx, headX, headY - 5, pal.edge, 1, 3);
      px(ctx, headX - 2, headY, pal.accent, 1, 2);
      px(ctx, headX + 2, headY, pal.accent, 1, 2);
    } else {
      // Rope lash collar + crisp 3-prong steel trident matching drawFishingSpear24() 1:1
      px(ctx, headX - 1, headY, pal.lash, 3, 2);
      px(ctx, headX - 3, headY - 2, outline, 7, 3);
      px(ctx, headX - 2, headY - 1, pal.accent, 5, 1);
      px(ctx, headX - 2, headY - 5, '#e2e8f0', 1, 4);
      px(ctx, headX, headY - 6, pal.edge, 1, 5);
      px(ctx, headX + 2, headY - 5, '#e2e8f0', 1, 4);
    }
    return;
  }

  // === WOODCUTTING AXES (sculpted 16-bit bearded felling axe with forged poll, tapered cheek & curved cutting edge!) ===
  if (
    weapon === 'starfall_practice_hatchet' ||
    weapon === 'rowan_field_hatchet' ||
    weapon === 'iron_hatchet' ||
    weapon === 'steel_woodaxe' ||
    weapon === 'runic_lumberaxe' ||
    weapon === 'starlight_axe' ||
    weapon === 'obsidian_axe'
  ) {
    const pal = getWoodaxePalette(weapon);
    const rad = ((pm.isAttackPose ? pm.weaponAngleDeg : -84) * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const perpX = -sin;
    const perpY = cos;
    const isWoodcutPose =
      pose === 'skill_chop_ready' ||
      pose === 'skill_chop_windup' ||
      pose === 'skill_chop_swing' ||
      pose === 'skill_chop_hit';
    const backLen = isWoodcutPose ? 6.5 : 3.5;
    const len = 15;
    // Sturdy ash/hickory wooden haft passing cleanly through both hands with pommel nub
    pxLine(ctx, hx - cos * backLen, hy - sin * backLen + 1, hx + cos * len, hy + sin * len + 1, outline);
    pxLine(ctx, hx - cos * backLen, hy - sin * backLen, hx + cos * len, hy + sin * len, pal.haft);
    pxLine(ctx, hx - cos * (backLen - 1), hy - sin * (backLen - 1) - 1, hx + cos * (len - 2), hy + sin * (len - 2) - 1, pal.haftHi);
    px(ctx, Math.round(hx - cos * backLen - 1), Math.round(hy - sin * backLen - 1), pal.trim, 2, 2);

    // Forged steel axe poll / eye socket wrapping behind the haft
    const collarX = hx + cos * (len - 2.2);
    const collarY = hy + sin * (len - 2.2);
    pxLine(
      ctx,
      collarX - perpX * 1.6 - cos * 1.4,
      collarY - perpY * 1.6 - sin * 1.4,
      collarX - perpX * 1.6 + cos * 1.5,
      collarY - perpY * 1.6 + sin * 1.5,
      pal.dark
    );
    pxLine(
      ctx,
      collarX - perpX * 0.6 - cos * 1.5,
      collarY - perpY * 0.6 - sin * 1.5,
      collarX - perpX * 0.6 + cos * 1.6,
      collarY - perpY * 0.6 + sin * 1.6,
      pal.trim
    );

    // Tapered bearded felling-axe head flaring smoothly from neck into a curved crescent cutting edge!
    const bladeSlices: Array<{ d: number; beardBack: number; toeFwd: number; col: string }> = [
      { d: 1, beardBack: 1.8, toeFwd: 1.8, col: pal.dark },
      { d: 2, beardBack: 2.4, toeFwd: 2.1, col: pal.dark },
      { d: 3, beardBack: 3.2, toeFwd: 2.5, col: pal.blade },
      { d: 4, beardBack: 4.0, toeFwd: 2.9, col: pal.blade },
      { d: 5, beardBack: 4.4, toeFwd: 3.1, col: pal.edge },
      { d: 6, beardBack: 3.6, toeFwd: 2.5, col: pal.edge }
    ];
    for (const s of bladeSlices) {
      pxLine(
        ctx,
        collarX + perpX * s.d - cos * s.beardBack,
        collarY + perpY * s.d - sin * s.beardBack,
        collarX + perpX * s.d + cos * s.toeFwd,
        collarY + perpY * s.d + sin * s.toeFwd,
        s.col
      );
    }
    // Iron collar wedge rivet at haft eye
    px(ctx, Math.round(collarX - 0.5), Math.round(collarY - 0.5), pal.trim, 2, 2);
    if (pm.weaponGlint) {
      px(ctx, Math.round(collarX + perpX * 6.2), Math.round(collarY + perpY * 6.2), '#ffffff', 2, 2);
    }
    return;
  }

  // === MINING PICKAXES (directional curved twin-pointed pick head rotating cleanly with strike!) ===
  if (
    weapon === 'starfall_practice_pickaxe' ||
    weapon === 'torin_prospector_pick' ||
    weapon === 'bronze_pickaxe' ||
    weapon === 'iron_pickaxe' ||
    weapon === 'mithril_pickaxe' ||
    weapon === 'starlight_pickaxe' ||
    weapon === 'obsidian_pickaxe'
  ) {
    const pal = getPickaxePalette(weapon);
    const rad = ((pm.isAttackPose ? pm.weaponAngleDeg : -84) * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const perpX = -sin;
    const perpY = cos;
    const isMiningPose =
      pose === 'skill_mine_ready' ||
      pose === 'skill_mine_raise' ||
      pose === 'skill_mine_swing' ||
      pose === 'skill_mine_strike';
    const backLen = isMiningPose ? 6 : 3;
    const len = 15;
    pxLine(ctx, hx - cos * backLen, hy - sin * backLen + 1, hx + cos * len, hy + sin * len + 1, outline);
    pxLine(ctx, hx - cos * backLen, hy - sin * backLen, hx + cos * len, hy + sin * len, pal.haft);
    pxLine(ctx, hx - cos * (backLen - 1), hy - sin * (backLen - 1) - 1, hx + cos * (len - 2), hy + sin * (len - 2) - 1, pal.haftHi);
    const pxTip = hx + cos * (len - 1);
    const pyTip = hy + sin * (len - 1);
    // Gently arched miner's pickaxe head tapering to sharp twin points
    pxLine(ctx, pxTip - cos * 1.5 - perpX * 6, pyTip - sin * 1.5 - perpY * 6, pxTip - perpX * 2, pyTip - perpY * 2, pal.dark);
    pxLine(ctx, pxTip - perpX * 2, pyTip - perpY * 2, pxTip + perpX * 2, pyTip + perpY * 2, pal.dark);
    pxLine(ctx, pxTip + perpX * 2, pyTip + perpY * 2, pxTip - cos * 1.5 + perpX * 6, pyTip - sin * 1.5 + perpY * 6, pal.dark);
    pxLine(ctx, pxTip - cos * 0.6 - perpX * 5.5, pyTip - sin * 0.6 - perpY * 5.5, pxTip + cos - perpX * 1.5, pyTip + sin - perpY * 1.5, pal.head);
    pxLine(ctx, pxTip + cos - perpX * 1.5, pyTip + sin - perpY * 1.5, pxTip + cos + perpX * 1.5, pyTip + sin + perpY * 1.5, pal.head);
    pxLine(ctx, pxTip + cos + perpX * 1.5, pyTip + sin + perpY * 1.5, pxTip - cos * 0.6 + perpX * 5.5, pyTip - sin * 0.6 + perpY * 5.5, pal.head);
    px(ctx, Math.round(pxTip - cos * 1.5 + perpX * 6), Math.round(pyTip - sin * 1.5 + perpY * 6), pal.hi, 2, 2);
    px(ctx, Math.round(pxTip + cos), Math.round(pyTip + sin), pal.hi, 2, 2);
    return;
  }

  // === HERBALIST SHEARS (if ever held directly in weapon hand) ===
  if (
    weapon === 'starfall_practice_shears' ||
    weapon === 'bronze_shears' ||
    weapon === 'iron_shears' ||
    weapon === 'mithril_shears' ||
    weapon === 'starlight_shears' ||
    weapon === 'obsidian_shears'
  ) {
    const pal = getShearsPalette(weapon);
    px(ctx, hx - 2, hy - 1, pal.grip, 3, 3);
    px(ctx, hx + 1, hy - 1, pal.pivot, 2, 2);
    pxLine(ctx, hx + 2, hy - 1, hx + 8, hy - 4, pal.bladeMid);
    pxLine(ctx, hx + 2, hy, hx + 8, hy + 2, pal.bladeDark);
    px(ctx, hx + 6, hy - 3, pal.bladeHi, 2, 1);
    px(ctx, hx + 6, hy + 1, pal.bladeHi, 2, 1);
  }
}

export function getShearsPalette(weapon?: string): {
  grip: string;
  bladeDark: string;
  bladeMid: string;
  bladeHi: string;
  pivot: string;
} {
  if (weapon === 'obsidian_shears') {
    return { grip: '#292524', bladeDark: '#3b0764', bladeMid: '#6b21a8', bladeHi: '#fb923c', pivot: '#f97316' };
  }
  if (weapon === 'starlight_shears') {
    return { grip: '#3b1d5e', bladeDark: '#7e22ce', bladeMid: '#c084fc', bladeHi: '#fae8ff', pivot: '#fde047' };
  }
  if (weapon === 'mithril_shears') {
    return { grip: '#5a3a22', bladeDark: '#0369a1', bladeMid: '#38bdf8', bladeHi: '#e0f2fe', pivot: '#e5b84b' };
  }
  if (weapon === 'iron_shears') {
    return { grip: '#5c3419', bladeDark: '#475569', bladeMid: '#cbd5e1', bladeHi: '#ffffff', pivot: '#e5b84b' };
  }
  return { grip: '#6b4222', bladeDark: '#9a4d1e', bladeMid: '#d97736', bladeHi: '#fed7aa', pivot: '#e5b84b' };
}

export function getWoodaxePalette(weapon: string): {
  haft: string;
  haftHi: string;
  blade: string;
  edge: string;
  dark: string;
  trim: string;
} {
  if (weapon === 'obsidian_axe') {
    return { haft: '#262330', haftHi: '#524963', blade: '#474357', edge: '#fde047', dark: '#17151f', trim: '#fb923c' };
  }
  if (weapon === 'starlight_axe') {
    return { haft: '#2e1065', haftHi: '#6d28d9', blade: '#c084fc', edge: '#fae8ff', dark: '#581c87', trim: '#fde047' };
  }
  if (weapon === 'runic_lumberaxe') {
    return { haft: '#4b2d5e', haftHi: '#7c5396', blade: '#93c5fd', edge: '#f0f9ff', dark: '#1d4ed8', trim: '#fde047' };
  }
  if (weapon === 'steel_woodaxe') {
    return { haft: '#6b4222', haftHi: '#a46a3b', blade: '#cbd5e1', edge: '#ffffff', dark: '#475569', trim: '#e5b94c' };
  }
  if (weapon === 'rowan_field_hatchet') {
    return { haft: '#6e4c2a', haftHi: '#a87d4e', blade: '#94a3b8', edge: '#e2e8f0', dark: '#475569', trim: '#3f6212' };
  }
  if (weapon === 'starfall_practice_hatchet') {
    return { haft: '#8c6239', haftHi: '#c49664', blade: '#8b95a5', edge: '#dce4f0', dark: '#4b5563', trim: '#b45309' };
  }
  return { haft: '#7a4f2b', haftHi: '#b8824a', blade: '#9ca3af', edge: '#f3f4f6', dark: '#4b5563', trim: '#92400e' };
}

export function getPickaxePalette(weapon: string): {
  haft: string;
  haftHi: string;
  head: string;
  hi: string;
  dark: string;
} {
  if (weapon === 'obsidian_pickaxe') {
    return { haft: '#262330', haftHi: '#524963', head: '#fb923c', hi: '#fef08a', dark: '#7c2d12' };
  }
  if (weapon === 'starlight_pickaxe') {
    return { haft: '#3b2454', haftHi: '#7e52b0', head: '#a855f7', hi: '#f5d0fe', dark: '#581c87' };
  }
  if (weapon === 'mithril_pickaxe') {
    return { haft: '#5a3a22', haftHi: '#8f603a', head: '#38bdf8', hi: '#e0f2fe', dark: '#0369a1' };
  }
  if (weapon === 'iron_pickaxe') {
    return { haft: '#6b4222', haftHi: '#a46a3b', head: '#cbd5e1', hi: '#ffffff', dark: '#475569' };
  }
  if (weapon === 'torin_prospector_pick') {
    return { haft: '#684426', haftHi: '#a37146', head: '#cd7f32', hi: '#fde68a', dark: '#78350f' };
  }
  return { haft: '#7a4f2b', haftHi: '#b8824a', head: '#d97706', hi: '#fde68a', dark: '#92400e' };
}

/**
 * Draws crisp 1:1 pixel-art life-skill tools & craft props directly into the hero's hands
 * (iron skillet, blacksmith hammer, botanical shears, cauldron ladle, or arcane rune glow)
 * before the unified #1c140f outline pass!
 */
function drawSkillingProp(
  ctx: CanvasRenderingContext2D,
  pose: CharacterPose,
  hx: number,
  hy: number,
  offHx: number,
  offHy: number,
  outline: string,
  activeToolId?: string
): void {
  if (pose === 'skill_cook_prep_set') {
    // Gently laying fresh silvery catch & emerald herbs onto the oak butcher cutting board
    px(ctx, offHx, offHy - 1, '#94a3b8', 7, 2);
    px(ctx, offHx + 1, offHy - 1, '#e0f2fe', 5, 1);
    px(ctx, offHx + 5, offHy - 2, '#22c55e', 2, 2);
    px(ctx, hx, hy - 1, '#cbd5e1', 3, 2);
    return;
  }

  if (pose === 'skill_cook_logs_a' || pose === 'skill_cook_logs_b') {
    if (pose === 'skill_cook_logs_a') {
      // Cradling 3 split timber firewood logs in both arms with warm bark & golden split end-grain!
      px(ctx, offHx - 1, offHy - 3, '#5c361a', 9, 3);
      px(ctx, offHx, offHy - 3, '#8a5628', 7, 1);
      px(ctx, offHx + 7, offHy - 3, '#e8c493', 2, 2); // split wood grain end
      px(ctx, offHx, offHy - 5, '#4a2b13', 8, 2);
      px(ctx, offHx + 1, offHy - 5, '#a46a35', 5, 1);
      px(ctx, offHx + 6, offHy - 5, '#d6a36b', 2, 2);
    } else {
      // Pitching split firewood logs straight into the brick hearth firebox with kindling ember glow!
      px(ctx, hx - 1, hy - 2, '#5c361a', 9, 3);
      px(ctx, hx, hy - 2, '#a46a35', 7, 1);
      px(ctx, hx + 7, hy - 2, '#e8c493', 2, 2);
      px(ctx, hx + 2, hy - 4, '#6b401b', 7, 2);
      px(ctx, hx + 8, hy - 4, '#f97316', 2, 2); // catching hearth ember glow!
      px(ctx, hx + 10, hy - 5, '#fde047', 2, 1);
    }
    return;
  }

  if (pose === 'skill_cook_chop_up' || pose === 'skill_cook_chop_down') {
    // Offhand steadying fresh fish fillet & herbs on the butcher counter
    px(ctx, offHx, offHy - 1, '#94a3b8', 5, 2);
    px(ctx, offHx + 1, offHy - 1, '#e0f2fe', 3, 1);
    px(ctx, offHx + 4, offHy - 2, '#22c55e', 2, 2);
    // Broad gleaming steel chef's cleaver!
    if (pose === 'skill_cook_chop_up') {
      px(ctx, hx - 1, hy - 1, '#4a301e', 4, 2);
      px(ctx, hx + 2, hy - 5, '#64748b', 6, 5);
      px(ctx, hx + 3, hy - 5, '#e2e8f0', 4, 4);
      px(ctx, hx + 3, hy - 1, '#ffffff', 5, 1);
    } else {
      // Crisp downward chop with bright white blade slash motion trail!
      px(ctx, hx - 1, hy - 1, '#4a301e', 4, 2);
      px(ctx, hx + 2, hy - 2, '#64748b', 6, 4);
      px(ctx, hx + 3, hy - 2, '#e2e8f0', 4, 3);
      px(ctx, hx + 3, hy + 1, '#ffffff', 5, 1);
      px(ctx, hx + 4, hy - 5, '#ffffff', 1, 3); // vertical chop smear glint
      px(ctx, hx + 6, hy - 4, '#fef08a', 1, 2);
    }
    return;
  }

  if (pose === 'skill_cook_slice_a' || pose === 'skill_cook_slice_b') {
    // Offhand bracing fillet/roast cleanly on cutting board
    px(ctx, offHx, offHy - 1, '#64748b', 6, 2);
    px(ctx, offHx + 1, offHy - 1, '#e0f2fe', 4, 1);
    // Sleek long curved sashimi / carving knife (black lacquered hilt + gleaming razor blade!)
    if (pose === 'skill_cook_slice_a') {
      px(ctx, hx - 2, hy - 1, '#1e293b', 4, 2);
      px(ctx, hx + 1, hy - 1, '#eab308', 1, 2); // brass bolster
      pxLine(ctx, hx + 2, hy - 1, hx + 11, hy - 5, '#94a3b8');
      pxLine(ctx, hx + 2, hy - 2, hx + 10, hy - 6, '#f8fafc');
    } else {
      // Razor horizontal carving glide with crisp cyan-white crescent slash!
      px(ctx, hx - 2, hy - 1, '#1e293b', 4, 2);
      px(ctx, hx + 1, hy - 1, '#eab308', 1, 2);
      px(ctx, hx + 2, hy - 1, '#cbd5e1', 10, 2);
      px(ctx, hx + 3, hy - 1, '#ffffff', 8, 1);
      px(ctx, hx - 1, hy - 4, '#38bdf8', 7, 1);
      px(ctx, hx + 4, hy - 3, '#e0f2fe', 7, 1);
    }
    return;
  }

  if (pose === 'skill_cook_bellows_a' || pose === 'skill_cook_bellows_b') {
    const open = pose === 'skill_cook_bellows_a';
    // Two-handed medieval oak & pleated crimson-leather hearth bellows + gleaming brass nozzle!
    if (open) {
      // Wide-open wooden paddles & expanded pleated leather chamber
      pxLine(ctx, hx - 1, hy, hx + 8, hy + 2, '#6b401b');
      pxLine(ctx, hx - 1, hy - 1, hx + 7, hy + 1, '#a46a35');
      pxLine(ctx, offHx - 1, offHy, hx + 8, hy + 4, '#543218');
      px(ctx, hx + 1, hy + 1, '#7f1d1d', 6, 4);
      px(ctx, hx + 2, hy + 1, '#b91c1c', 4, 2);
      px(ctx, hx + 4, hy + 2, '#450a0a', 1, 3);
      // Tapered brass nozzle tip
      px(ctx, hx + 8, hy + 2, '#ca8a04', 4, 2);
      px(ctx, hx + 9, hy + 2, '#fef08a', 2, 1);
    } else {
      // Snapped shut — compact squeezed leather + crisp air-jet puff blasting from brass nozzle!
      px(ctx, hx - 1, hy - 1, '#8a5628', 9, 3);
      px(ctx, hx, hy - 1, '#c99254', 7, 1);
      px(ctx, hx + 1, hy, '#991b1b', 6, 2);
      px(ctx, hx + 8, hy, '#ca8a04', 4, 2);
      px(ctx, hx + 9, hy, '#fef08a', 2, 1);
      // Air-blast gust pixels shooting out of nozzle
      px(ctx, hx + 12, hy - 1, '#e2e8f0', 2, 1);
      px(ctx, hx + 13, hy + 1, '#fde047', 2, 1);
    }
    return;
  }

  if (pose === 'skill_cook_oven_stoke') {
    // Long carved oak baker's oven peel thrusting straight into the glowing brick hearth!
    pxLine(ctx, offHx - 1, offHy, hx + 8, hy - 1, '#6b401b');
    pxLine(ctx, offHx - 1, offHy - 1, hx + 7, hy - 2, '#a46a35');
    // Broad wooden oven paddle + sizzling golden dish riding on top + ember reflection!
    px(ctx, hx + 6, hy - 2, '#8a5628', 8, 3);
    px(ctx, hx + 7, hy - 2, '#c99254', 6, 1);
    px(ctx, hx + 8, hy - 4, '#ea580c', 5, 2);
    px(ctx, hx + 9, hy - 4, '#fde047', 3, 1);
    return;
  }

  if (pose === 'skill_cook_baste_a' || pose === 'skill_cook_baste_b') {
    // Offhand cradling a gleaming hammered copper skillet with seared cut sizzling inside!
    px(ctx, offHx - 1, offHy - 1, '#7c2d12', 5, 2);
    px(ctx, offHx + 3, offHy - 2, '#9a3412', 9, 4);
    px(ctx, offHx + 4, offHy - 1, '#ea580c', 7, 2);
    px(ctx, offHx + 5, offHy - 3, '#f59e0b', 5, 2);
    px(ctx, offHx + 6, offHy - 3, '#fef08a', 3, 1);
    // Main hand brass basting spoon dipping or high-arc drizzling melted butter/glaze!
    if (pose === 'skill_cook_baste_a') {
      pxLine(ctx, hx - 1, hy - 1, offHx + 7, offHy - 2, '#ca8a04');
      px(ctx, offHx + 6, offHy - 3, '#fde047', 3, 2);
    } else {
      pxLine(ctx, hx - 1, hy - 1, hx + 5, hy + 2, '#ca8a04');
      px(ctx, hx + 4, hy + 1, '#eab308', 3, 2);
      // Shimmering golden butter/glaze stream pouring down into copper pan!
      px(ctx, hx + 5, hy + 3, '#fef08a', 1, 2);
      px(ctx, hx + 6, hy + 5, '#fde047', 1, 2);
    }
    return;
  }

  if (pose === 'skill_cook_spice_a' || pose === 'skill_cook_spice_b') {
    // Offhand holding carved stone spice mortar brimming with vibrant crimson & saffron spices
    px(ctx, offHx - 1, offHy - 2, '#57534e', 7, 4);
    px(ctx, offHx, offHy - 2, '#a8a29e', 5, 2);
    px(ctx, offHx + 1, offHy - 3, '#ef4444', 2, 1);
    px(ctx, offHx + 3, offHy - 3, '#facc15', 2, 1);
    // Main hand brass spice tin / chef's high-altitude pinch flourish!
    if (pose === 'skill_cook_spice_a') {
      px(ctx, hx - 1, hy - 3, '#ca8a04', 4, 4);
      px(ctx, hx, hy - 3, '#fef08a', 2, 2);
    } else {
      px(ctx, hx - 1, hy - 2, '#ca8a04', 4, 3);
      px(ctx, hx, hy - 2, '#fef08a', 2, 1);
      // Sparkling spice grains raining downward from hand!
      px(ctx, hx + 1, hy + 2, '#ef4444', 1, 1);
      px(ctx, hx + 3, hy + 3, '#facc15', 1, 1);
      px(ctx, hx, hy + 4, '#22c55e', 1, 1);
      px(ctx, hx + 2, hy + 5, '#fb923c', 1, 1);
    }
    return;
  }

  if (pose === 'skill_cook_stew_a' || pose === 'skill_cook_stew_b') {
    // Riveted copper stew cauldron brimming with rich bubbling broth in front of hero!
    const potX = offHx + 2;
    const potY = offHy - 1;
    px(ctx, potX, potY, '#7c2d12', 10, 6);
    px(ctx, potX + 1, potY + 1, '#c2410c', 8, 4);
    px(ctx, potX + 2, potY + 1, '#fb923c', 3, 2); // copper highlight
    px(ctx, potX - 1, potY, '#475569', 12, 1); // iron rim
    px(ctx, potX + 1, potY - 1, '#c084fc', 8, 2); // bubbling stew surface
    px(ctx, potX + 3, potY - 1, '#fde047', 2, 1);
    // Long carved oak stirring ladle sweeping through pot or lifted high to taste!
    if (pose === 'skill_cook_stew_a') {
      pxLine(ctx, hx - 2, hy - 1, potX + 7, potY, '#6b401b');
      pxLine(ctx, hx - 2, hy - 2, potX + 6, potY - 1, '#a46a35');
      px(ctx, potX + 6, potY - 1, '#fde047', 2, 1);
    } else {
      pxLine(ctx, hx - 1, hy, hx + 6, hy - 4, '#6b401b');
      pxLine(ctx, hx - 1, hy - 1, hx + 5, hy - 5, '#a46a35');
      px(ctx, hx + 5, hy - 5, '#8a5628', 4, 2); // lifted tasting ladle cup
      px(ctx, hx + 6, hy - 6, '#e9d5ff', 2, 1); // steaming broth drop
    }
    return;
  }

  if (pose === 'skill_cook_a' || pose === 'skill_cook_b') {
    const lift = pose === 'skill_cook_b' ? -1 : 0;
    // Cast-iron frying skillet held out over roaring hearth flames
    px(ctx, hx - 1, hy - 1, '#334155', 7, 2);
    px(ctx, hx + 4, hy - 2 + lift, '#1e293b', 9, 4);
    px(ctx, hx + 5, hy - 1 + lift, '#475569', 7, 2);
    if (pose === 'skill_cook_b') {
      // Dramatic FLAMBÉ flame tongue erupting out of the skillet + high-flying golden seared fillet!
      px(ctx, hx + 5, hy - 6, '#ef4444', 7, 4);
      px(ctx, hx + 6, hy - 8, '#f97316', 5, 5);
      px(ctx, hx + 7, hy - 6, '#fde047', 3, 3);
      px(ctx, hx + 6, hy - 10, '#d97706', 5, 2);
      px(ctx, hx + 7, hy - 10, '#fef08a', 3, 1);
    } else {
      // Sizzling golden fillet browning inside the pan
      px(ctx, hx + 6, hy - 3, '#d97706', 5, 2);
      px(ctx, hx + 7, hy - 3, '#fde68a', 3, 1);
    }
    return;
  }

  if (pose === 'skill_cook_serve') {
    // Proud elevated oak serving platter crowned with a gleaming golden roasted feast & green herb garnish!
    px(ctx, offHx - 1, offHy - 1, '#7a4b26', 12, 3);
    px(ctx, offHx, offHy - 1, '#c99254', 10, 1);
    px(ctx, offHx + 1, offHy - 4, '#b45309', 8, 3);
    px(ctx, offHx + 2, offHy - 5, '#f59e0b', 6, 3);
    px(ctx, offHx + 3, offHy - 5, '#fef08a', 3, 1);
    px(ctx, offHx + 7, offHy - 4, '#22c55e', 2, 2); // emerald herb garnish
    px(ctx, offHx + 4, offHy - 8, '#ffffff', 1, 2); // tiny sparkle glint
    return;
  }

  if (pose === 'skill_smith_load_a' || pose === 'skill_smith_load_b') {
    // Heavy iron foundry ore & coal shovel scooping & dumping mineral ore into the blast furnace!
    const tipX = pose === 'skill_smith_load_a' ? hx + 7 : hx + 10;
    const tipY = pose === 'skill_smith_load_a' ? hy + 2 : hy + 4;
    pxLine(ctx, offHx - 1, offHy, tipX - 3, tipY - 1, '#7a4b26');
    pxLine(ctx, offHx, offHy - 1, tipX - 3, tipY - 2, '#a86b3a');
    // Broad steel shovel blade
    px(ctx, tipX - 3, tipY - 2, '#334155', 7, 4);
    px(ctx, tipX - 2, tipY - 2, '#64748b', 5, 2);
    // Heaped coal & glistening ore nuggets on shovel blade
    px(ctx, tipX - 2, tipY - 4, '#1c1917', 5, 2);
    px(ctx, tipX - 1, tipY - 5, '#e08245', 2, 2);
    px(ctx, tipX + 1, tipY - 4, '#38bdf8', 2, 2);
    if (pose === 'skill_smith_load_b') {
      // Tumbling ore & ember bits falling forward into firebox!
      px(ctx, tipX + 4, tipY - 1, '#e08245', 2, 2);
      px(ctx, tipX + 6, tipY + 1, '#f97316', 2, 2);
    }
    return;
  }

  if (pose === 'skill_smith_bellows_a' || pose === 'skill_smith_bellows_b') {
    // Heavy iron-bound oak blacksmith forge bellows!
    const open = pose === 'skill_smith_bellows_a';
    px(ctx, offHx - 1, hy + (open ? -4 : -1), '#6b4222', 9, 2);
    px(ctx, offHx - 1, hy + (open ? 4 : 2), '#6b4222', 9, 2);
    px(ctx, offHx + 1, hy + (open ? -2 : 0), '#7c2d12', 7, open ? 6 : 3);
    px(ctx, offHx + 2, hy + (open ? -1 : 0), '#b45309', 5, open ? 4 : 2);
    // Steel banding + long forged iron air nozzle
    px(ctx, offHx + 5, hy + (open ? -3 : -1), '#475569', 2, open ? 8 : 4);
    px(ctx, offHx + 8, hy, '#64748b', 6, 2);
    px(ctx, offHx + 10, hy, '#cbd5e1', 4, 1);
    return;
  }

  if (pose === 'skill_smith_pour_a' || pose === 'skill_smith_pour_b') {
    // Long forged iron crucible tongs cradling a glowing graphite smelting crucible directly above the mold!
    const pouring = pose === 'skill_smith_pour_b';
    pxLine(ctx, offHx, offHy, hx + 2, hy + (pouring ? 1 : 0), '#475569');
    pxLine(ctx, offHx, offHy + 1, hx + 2, hy + (pouring ? 2 : 1), '#94a3b8');
    // Glowing clay-iron crucible pot (spout lip at hx + 8 -> bx=44, by=18.5; renderer pours liquid stream straight into mold!)
    const cx0 = hx + 2;
    const cy0 = hy - 2;
    px(ctx, cx0, cy0, '#334155', 6, 6);
    px(ctx, cx0 + 1, cy0 + 1, '#64748b', 4, 4);
    px(ctx, cx0 + 1, cy0, '#f97316', 4, 2);
    px(ctx, cx0 + 2, cy0, '#fef08a', 2, 1);
    if (pouring) {
      // Tilted glowing crucible pouring lip (exact metal-colored stream drawn from lip straight into mold cavity by renderer!)
      px(ctx, cx0 + 5, cy0 + 1, '#fb923c', 2, 2);
      px(ctx, cx0 + 6, cy0 + 1, '#fef9c3', 1, 2);
    }
    return;
  }

  if (pose === 'skill_smith_raise' || pose === 'skill_smith_strike') {
    // Offhand forged iron tongs gripping workpiece squarely on TOP of the horned anvil face!
    px(ctx, offHx + 1, offHy - 1, '#475569', 7, 2);
    px(ctx, offHx + 2, offHy - 1, '#94a3b8', 5, 1);
    px(ctx, offHx + 7, offHy - 1, '#f97316', 2, 2);
    // Main hand heavy blacksmith forging hammer (-68 deg poised cleanly above anvil; -8 deg slamming flat onto anvil face!)
    const rad = ((pose === 'skill_smith_raise' ? -68 : -8) * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const perpX = -sin;
    const perpY = cos;
    const len = 8.5;
    pxLine(ctx, hx - cos * 2, hy - sin * 2, hx + cos * len, hy + sin * len, '#6b4222');
    const tx = hx + cos * len;
    const ty = hy + sin * len;
    pxLine(ctx, tx - perpX * 3.5, ty - perpY * 3.5, tx + perpX * 3.5, ty + perpY * 3.5, '#334155');
    pxLine(ctx, tx - cos - perpX * 3.5, ty - sin - perpY * 3.5, tx - cos + perpX * 3.5, ty - sin + perpY * 3.5, '#64748b');
    pxLine(ctx, tx + cos - perpX * 3, ty + sin - perpY * 3, tx + cos + perpX * 3, ty + sin + perpY * 3, '#cbd5e1');
    return;
  }

  if (pose === 'skill_smith_rivet_a' || pose === 'skill_smith_rivet_b') {
    // Armor-crafting technique: Offhand holds curved steel breastplate/pauldron panel over iron stake,
    // while main hand taps rivets & curves plates with a fine ball-peen armorer's chasing hammer!
    px(ctx, offHx + 1, offHy - 3, '#334155', 8, 5);
    px(ctx, offHx + 2, offHy - 2, '#94a3b8', 6, 3);
    px(ctx, offHx + 3, offHy - 2, '#e2e8f0', 4, 1);
    px(ctx, offHx + 4, offHy - 1, '#fde047', 1, 1); // brass rivet stud
    px(ctx, offHx + 7, offHy - 1, '#fde047', 1, 1);
    const strike = pose === 'skill_smith_rivet_b';
    const rad = ((strike ? -6 : -48) * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const perpX = -sin;
    const perpY = cos;
    const len = 8;
    pxLine(ctx, hx - cos, hy - sin, hx + cos * len, hy + sin * len, '#8c5527');
    const tx = hx + cos * len;
    const ty = hy + sin * len;
    pxLine(ctx, tx - perpX * 2.5, ty - perpY * 2.5, tx + perpX * 2.5, ty + perpY * 2.5, '#475569');
    px(ctx, Math.round(tx), Math.round(ty), '#e2e8f0', 2, 2);
    return;
  }

  if (pose === 'skill_smith_quench_a' || pose === 'skill_smith_quench_b') {
    // Long blacksmith quenching tongs dipping glowing steel blade/ingot cleanly into the quench water barrel!
    const dipped = pose === 'skill_smith_quench_b';
    const tipX = hx + (dipped ? 6 : 7);
    const tipY = hy + (dipped ? 4 : -1);
    pxLine(ctx, offHx, offHy, tipX, tipY - 1, '#334155');
    pxLine(ctx, hx, hy, tipX, tipY - 1, '#64748b');
    // Glowing steel billet / blade at the tip of the tongs
    px(ctx, tipX - 1, tipY - 1, dipped ? '#fb923c' : '#f97316', 3, 5);
    px(ctx, tipX, tipY, dipped ? '#e0f2fe' : '#fef08a', 1, 4);
    return;
  }

  if (pose === 'skill_smith_grind_a' || pose === 'skill_smith_grind_b') {
    // Holding freshly forged steel blade flat against spinning sandstone grindstone wheel rim!
    const push = pose === 'skill_smith_grind_b' ? 2 : 0;
    px(ctx, offHx + 1, offHy - 1, '#6b4222', 4, 2); // leather grip
    px(ctx, offHx + 4, offHy - 2, '#f59e0b', 2, 4); // brass crossguard
    px(ctx, offHx + 6, offHy - 1, '#94a3b8', 8 + push, 2); // steel blade
    px(ctx, offHx + 7, offHy - 1, '#ffffff', 7 + push, 1); // razor edge gleam
    return;
  }

  if (pose === 'skill_smith_reveal') {
    // Proud blacksmith presentation cradle (renderer draws the real gleaming crafted item sprite right above!)
    px(ctx, offHx - 1, offHy - 1, '#5c3419', 11, 3);
    px(ctx, offHx, offHy - 1, '#a66533', 9, 1);
    px(ctx, offHx + 3, offHy - 4, '#fde047', 3, 2);
    px(ctx, offHx + 4, offHy - 6, '#ffffff', 1, 2);
    return;
  }

  if (pose === 'skill_forage_kneel' || pose === 'skill_forage_snip') {
    const pal = getShearsPalette(activeToolId);
    if (pose === 'skill_forage_snip') {
      // Snapped-shut tier-tinted herb shears + crisp metallic snip glint + lifted fresh herb sprig with blossom!
      px(ctx, hx - 1, hy - 1, pal.grip, 2, 2);
      px(ctx, hx + 1, hy - 1, pal.pivot, 2, 2);
      px(ctx, hx + 3, hy - 1, pal.bladeMid, 5, 2);
      px(ctx, hx + 5, hy - 2, pal.bladeHi, 3, 1);
      px(ctx, offHx - 1, offHy - 4, '#15803d', 3, 5);
      px(ctx, offHx, offHy - 5, '#4ade80', 3, 3);
      px(ctx, offHx + 1, offHy - 6, '#fde047', 2, 2);
    } else {
      // Open V-bladed tier-tinted shears poised low beside the herb bush
      px(ctx, hx - 1, hy - 1, pal.grip, 2, 2);
      px(ctx, hx + 1, hy - 1, pal.pivot, 2, 2);
      px(ctx, hx + 3, hy - 3, pal.bladeHi, 4, 1);
      px(ctx, hx + 3, hy - 2, pal.bladeMid, 3, 1);
      px(ctx, hx + 3, hy + 1, pal.bladeDark, 4, 1);
      px(ctx, hx + 4, hy, pal.bladeMid, 2, 1);
      px(ctx, offHx - 1, offHy - 2, '#16a34a', 3, 3);
      px(ctx, offHx, offHy - 3, '#86efac', 2, 2);
    }
    return;
  }

  if (pose === 'skill_brew_grind_a' || pose === 'skill_brew_grind_b') {
    // Carved granite apothecary pestle crushing fresh herbs squarely inside the stone mortar bowl!
    const down = pose === 'skill_brew_grind_b';
    pxLine(ctx, hx, hy - 2, hx + (down ? 4 : 3), hy + (down ? 3 : 1), '#64748b');
    pxLine(ctx, hx + 1, hy - 2, hx + (down ? 5 : 4), hy + (down ? 2 : 0), '#cbd5e1');
    px(ctx, hx + (down ? 3 : 2), hy + (down ? 2 : 0), '#94a3b8', 3, 2);
    // Offhand steadying fresh green herbs beside the mortar rim
    px(ctx, offHx + 1, offHy - 1, '#22c55e', 3, 2);
    px(ctx, offHx + 2, offHy - 2, '#86efac', 2, 1);
    return;
  }

  if (pose === 'skill_brew_infuse') {
    // Pinching & dropping shimmering botanical herb dust cleanly down from above the cauldron rim!
    px(ctx, offHx, offHy - 1, '#64748b', 5, 3); // small herb dish
    px(ctx, offHx + 1, offHy - 1, '#4ade80', 3, 1);
    px(ctx, hx + 1, hy, '#86efac', 3, 2);
    px(ctx, hx + 2, hy + 2, '#fef08a', 2, 2);
    return;
  }

  if (pose === 'skill_brew_stir_a' || pose === 'skill_brew_stir_b') {
    // The live continuous circular oak stirring ladle is rendered in renderer.ts locked directly
    // from the hero's gripping hand right down into the active cauldron's glowing rim (tinted to the exact potion)!
    return;
  }

  if (pose === 'skill_brew_bottle') {
    // Brass alchemy funnel & clear crystal glass flask filling cleanly at the East Vial Rack!
    pxLine(ctx, hx - 1, hy - 2, hx + 5, hy + 1, '#b45309');
    px(ctx, hx + 4, hy, '#f59e0b', 3, 2);
    px(ctx, offHx + 3, offHy - 1, '#e0f2fe', 3, 5);
    px(ctx, offHx + 3, offHy + 1, '#bae6fd', 3, 3);
    px(ctx, offHx + 4, offHy - 2, '#b8864d', 1, 1);
    return;
  }

  if (pose === 'skill_brew_reveal') {
    // Proud apothecary presentation cradle (renderer draws the real brewed potion/elixir sprite aloft!)
    px(ctx, offHx, offHy - 1, '#78350f', 9, 2);
    px(ctx, offHx + 1, offHy - 1, '#b45309', 7, 1);
    px(ctx, offHx + 4, offHy - 4, '#ffffff', 1, 2);
    return;
  }

  if (pose === 'skill_rune_place') {
    // Setting a glowing raw crystalline Rune Essence shard onto the carved altar dais!
    px(ctx, hx + 1, hy - 2, '#6d28d9', 5, 5);
    px(ctx, hx + 2, hy - 1, '#c084fc', 3, 3);
    px(ctx, hx + 3, hy, '#ffffff', 1, 1);
    return;
  }

  if (pose === 'skill_rune_inscribe_a' || pose === 'skill_rune_inscribe_b') {
    // Glowing arcane stylus / luminous fingertip tracing elemental sigils on the standing runestone!
    const low = pose === 'skill_rune_inscribe_b';
    px(ctx, hx, hy - 1, '#7e22ce', 4, 4);
    px(ctx, hx + 1, hy, '#e879f9', 2, 2);
    px(ctx, hx + 2, hy + (low ? 1 : -1), '#ffffff', 2, 2);
    px(ctx, offHx, offHy, '#38bdf8', 3, 2);
    return;
  }

  if (pose === 'skill_rune_reveal') {
    // Twin radiant palms cradling the freshly bound rune tablet overhead!
    px(ctx, offHx + 1, offHy - 1, '#c084fc', 7, 2);
    px(ctx, offHx + 3, offHy - 3, '#ffffff', 3, 2);
    return;
  }

  if (pose === 'skill_rune_channel' || pose === 'skill_rune_pulse') {
    if (pose === 'skill_rune_pulse') {
      // Flared bright amethyst-white & cyan arcane surge orbs pulsing from wide palms!
      px(ctx, hx - 2, hy - 3, '#7e22ce', 7, 7);
      px(ctx, hx - 1, hy - 2, '#e879f9', 5, 5);
      px(ctx, hx, hy - 1, '#ffffff', 3, 3);
      px(ctx, hx + 1, hy - 4, '#f0abfc', 1, 9);
      px(ctx, hx - 3, hy, '#f0abfc', 9, 1);
      px(ctx, offHx - 2, offHy - 2, '#0284c7', 6, 6);
      px(ctx, offHx - 1, offHy - 1, '#7dd3fc', 4, 4);
      px(ctx, offHx, offHy, '#ffffff', 2, 2);
    } else {
      // Glowing amethyst & sapphire arcane energy spheres hovering right inside both raised palms!
      px(ctx, hx - 1, hy - 2, '#7e22ce', 5, 5);
      px(ctx, hx, hy - 1, '#c084fc', 3, 3);
      px(ctx, hx + 1, hy, '#ffffff', 1, 1);
      px(ctx, offHx - 1, offHy - 1, '#0284c7', 4, 4);
      px(ctx, offHx, offHy, '#7dd3fc', 2, 2);
    }
    void outline;
  }
}

interface CapePalette {
  dark: string;
  mid: string;
  hi: string;
  trim: string;
  accent?: 'stars' | 'embers' | 'fur' | 'herald' | 'wings';
}

const CAPE_VISUAL_PALETTES: Record<string, CapePalette> = {
  starfall_novice_cape: { dark: '#1e3a5f', mid: '#2f659c', hi: '#60a5fa', trim: '#fde047' },
  traveler_cloak: { dark: '#7a1919', mid: '#c4322d', hi: '#f05d54', trim: '#eab844' },
  wolf_pelt_cloak: { dark: '#3b3733', mid: '#635d56', hi: '#9e978e', trim: '#e2e8f0', accent: 'fur' },
  valenhold_diary_cape: { dark: '#172554', mid: '#25489c', hi: '#60a5fa', trim: '#facc15', accent: 'herald' },
  mirrorlake_diary_cape: { dark: '#114a5c', mid: '#1d7a94', hi: '#67e8f9', trim: '#e0f2fe' },
  whisperwood_diary_cape: { dark: '#144225', mid: '#236e3d', hi: '#4ade80', trim: '#fde047' },
  ironpeak_diary_cape: { dark: '#2e2a2d', mid: '#524b50', hi: '#8c8189', trim: '#fb923c', accent: 'embers' },
  meadows_diary_cape: { dark: '#35521d', mid: '#56852f', hi: '#a3e635', trim: '#fef08a' },
  sunbrook_diary_cape: { dark: '#784414', mid: '#b86d1f', hi: '#fbbf24', trim: '#7dd3fc' },
  ironpeak_depths_diary_cape: { dark: '#242938', mid: '#424c66', hi: '#7b8cb5', trim: '#f59e0b' },
  blightwood_diary_cape: { dark: '#2b1b3d', mid: '#4e316e', hi: '#8a5ec2', trim: '#a3e635' },
  heartland_diary_cape: { dark: '#19472c', mid: '#2c7548', hi: '#5ec282', trim: '#f59e0b', accent: 'herald' },
  angler_cape: { dark: '#184a36', mid: '#2f855a', hi: '#68d391', trim: '#f6e05e' },
  pq_wing_cloak: { dark: '#242b6b', mid: '#4353bd', hi: '#7dd3fc', trim: '#fef08a', accent: 'wings' },
  vanguard_cloak: { dark: '#7f1d1d', mid: '#b91c1c', hi: '#f87171', trim: '#fde047', accent: 'herald' },
  crypt_warden_cloak: { dark: '#271e2b', mid: '#4b3854', hi: '#8a6899', trim: '#f59e0b' },
  catacombs_diary_cape: { dark: '#252130', mid: '#463f5c', hi: '#7f74a3', trim: '#e2d5c1' },
  citadel_diary_cape: { dark: '#2c2529', mid: '#5c262e', hi: '#a34350', trim: '#d1d5db', accent: 'herald' },
  dunes_diary_cape: { dark: '#7c3614', mid: '#c45b23', hi: '#f59e0b', trim: '#fef08a' },
  frostcrown_mantle: { dark: '#244e6b', mid: '#488ab5', hi: '#a5e3ff', trim: '#ffffff', accent: 'fur' },
  frostpeak_diary_cape: { dark: '#1f425e', mid: '#3b7aa6', hi: '#93d5fa', trim: '#e0f2fe', accent: 'fur' },
  starlight_mantle: { dark: '#1c2b59', mid: '#3a5ec4', hi: '#7dd3fc', trim: '#fde047', accent: 'stars' },
  starlight_silk_cloak: { dark: '#232056', mid: '#4c3f99', hi: '#a5b4fc', trim: '#7dd3fc', accent: 'stars' },
  starlight_sovereign_cloak: { dark: '#121940', mid: '#273885', hi: '#7dd3fc', trim: '#fef08a', accent: 'stars' },
  sanctuary_mantle: { dark: '#581c87', mid: '#9333ea', hi: '#d8b4fe', trim: '#f97316', accent: 'herald' },
  heartwood_sovereign_mantle: { dark: '#1b3d24', mid: '#306e3f', hi: '#6ee787', trim: '#fbbf24', accent: 'herald' },
  caldera_ash_mantle: { dark: '#1c1924', mid: '#3a2433', hi: '#7c2d12', trim: '#fb923c', accent: 'embers' },
  caldera_diary_cape: { dark: '#241417', mid: '#592020', hi: '#b91c1c', trim: '#fde047', accent: 'embers' },
  alchemist_satchel: { dark: '#1c3d35', mid: '#2f6e5e', hi: '#5ec4a8', trim: '#f59e0b' },
  shepherd_wool_cloak: { dark: '#57534e', mid: '#d6d3d1', hi: '#fafaf9', trim: '#84cc16', accent: 'fur' },
  emberfleece_mantle: { dark: '#7c2d12', mid: '#ea580c', hi: '#fdba74', trim: '#fef08a', accent: 'embers' },
  starlight_alpaca_cloak: { dark: '#3b0764', mid: '#7e22ce', hi: '#e9d5ff', trim: '#67e8f9', accent: 'stars' },
  frontier_bastion_diary_cape: { dark: '#274018', mid: '#4d7c0f', hi: '#a3e635', trim: '#f59e0b', accent: 'herald' },
  goblin_outpost_diary_cape: { dark: '#3a2b14', mid: '#6b4c1e', hi: '#a3e635', trim: '#eab308', accent: 'herald' },
  timberlands_diary_cape: { dark: '#143b24', mid: '#1f663c', hi: '#4ade80', trim: '#94a3b8', accent: 'fur' },
  bonechill_barrows_diary_cape: { dark: '#1f1b38', mid: '#433878', hi: '#a78bfa', trim: '#e2e8f0', accent: 'stars' },
  ironfang_fortress_diary_cape: { dark: '#291217', mid: '#7f1d1d', hi: '#f43f5e', trim: '#fbbf24', accent: 'embers' },
  warlord_ironfang_mantle: { dark: '#450a0a', mid: '#991b1b', hi: '#ef4444', trim: '#fbbf24', accent: 'embers' },
  ironfang_raider_cloak: { dark: '#3b2416', mid: '#6b3e26', hi: '#b45309', trim: '#cbd5e1', accent: 'fur' },
  ashen_ruins_diary_cape: { dark: '#3f1212', mid: '#991b1b', hi: '#f87171', trim: '#fbbf24', accent: 'embers' },
  vanguard_camp_diary_cape: { dark: '#2c220c', mid: '#92400e', hi: '#facc15', trim: '#f8fafc', accent: 'herald' },
  cinder_flats_diary_cape: { dark: '#431407', mid: '#c2410c', hi: '#fb923c', trim: '#fde68a', accent: 'embers' },
  foundry_approach_diary_cape: { dark: '#3b1d0b', mid: '#b45309', hi: '#f59e0b', trim: '#38bdf8', accent: 'herald' },
  slag_trenches_diary_cape: { dark: '#2e1065', mid: '#7e22ce', hi: '#e879f9', trim: '#fb923c', accent: 'embers' },
  emberforged_sovereign_mantle: { dark: '#27090d', mid: '#9f1239', hi: '#f43f5e', trim: '#fde047', accent: 'embers' },
  oasis_haven_diary_cape: { dark: '#042f2e', mid: '#0f766e', hi: '#2dd4bf', trim: '#fde047', accent: 'herald' },
  caravan_road_diary_cape: { dark: '#431407', mid: '#c2410c', hi: '#fb923c', trim: '#facc15', accent: 'herald' },
  mirage_canyon_diary_cape: { dark: '#083344', mid: '#0e7490', hi: '#67e8f9', trim: '#fde047', accent: 'stars' },
  obelisk_basin_diary_cape: { dark: '#172554', mid: '#1d4ed8', hi: '#38bdf8', trim: '#fde047', accent: 'stars' },
  sunspire_approaches_diary_cape: { dark: '#422006', mid: '#b45309', hi: '#facc15', trim: '#fef9c3', accent: 'herald' },
  sunspire_archon_mantle: { dark: '#422006', mid: '#ca8a04', hi: '#fde047', trim: '#67e8f9', accent: 'stars' }
};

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
  _outline: string,
  backPass: boolean,
  aimDeg: number | null = null
): void {
  const pm = getPoseMetrics(pose, aimDeg);
  const fl = pm.capeFlare;

  // Flowing cloak (either equipped cape, custom cloakTint, OR Bowman's iconic emerald ranger cloak!)
  const hasRangerCloak = !cape && !cloakTint && (armor === 'scout_jerkin' || armor === 'briarstalker_jerkin');
  const isRearCapeLayer = pm.isBackView || Boolean(pm.isBackDiag);
  if ((cape || cloakTint || hasRangerCloak) && backPass === isRearCapeLayer) {
    const pal: CapePalette = cloakTint
      ? { dark: shadeHex(cloakTint, 0.65), mid: cloakTint, hi: shadeHex(cloakTint, 1.3), trim: '#facc15' }
      : hasRangerCloak
        ? armor === 'briarstalker_jerkin'
          ? { dark: '#142919', mid: '#1f5e36', hi: '#4ade80', trim: '#eab308' }
          : { dark: '#1b4a28', mid: '#2d7540', hi: '#4da864', trim: '#eab844' }
        : (cape && CAPE_VISUAL_PALETTES[cape]) || {
            dark: '#7a1919',
            mid: '#c4322d',
            hi: '#f05d54',
            trim: '#eab844'
          };
    const seam = shadeHex(pal.dark, 0.58);
    const hi2 = shadeHex(pal.hi, 1.15);
    const trimHi = shadeHex(pal.trim, 1.18);

    if (pm.isBackView) {
      // Sculpted draped cloak with tapered shoulders, vertical cloth pleat folds & beveled hem trim!
      px(ctx, cx - 5, cy, seam, 10, 1);
      px(ctx, cx - 6, cy + 1, seam, 12, 3);
      px(ctx, cx - 7, cy + 4, seam, 14, 10);
      px(ctx, cx - 6, cy + 14, seam, 12, 1);
      px(ctx, cx - 5, cy + 1, pal.mid, 10, 4);
      px(ctx, cx - 6, cy + 4, pal.mid, 12, 10);
      // Sculpted vertical cloth drapery folds (lit ridges + recessed shadow pleats)
      px(ctx, cx - 5, cy + 2, pal.hi, 3, 11);
      px(ctx, cx - 4, cy + 2, hi2, 1, 7);
      px(ctx, cx - 2, cy + 4, pal.dark, 1, 9);
      px(ctx, cx, cy + 3, pal.hi, 2, 10);
      px(ctx, cx + 2, cy + 4, pal.dark, 1, 9);
      px(ctx, cx + 4, cy + 3, pal.dark, 2, 10);
      // Hem border with sunlit left shine
      px(ctx, cx - 6, cy + 13, pal.trim, 12, 1);
      px(ctx, cx - 5, cy + 13, trimHi, 5, 1);
      if (pal.accent === 'fur') {
        px(ctx, cx - 5, cy + 1, pal.trim, 10, 2);
        px(ctx, cx - 4, cy + 1, '#ffffff', 4, 1);
        px(ctx, cx - 3, cy + 3, pal.trim, 2, 1);
        px(ctx, cx + 1, cy + 3, pal.trim, 2, 1);
      } else if (pal.accent === 'herald') {
        px(ctx, cx - 1, cy + 3, pal.trim, 2, 9);
        px(ctx, cx - 1, cy + 3, trimHi, 1, 5);
      } else if (pal.accent === 'wings') {
        px(ctx, cx - 5, cy + 5, '#e0f2fe', 2, 5);
        px(ctx, cx - 5, cy + 5, '#ffffff', 1, 3);
        px(ctx, cx + 3, cy + 5, '#e0f2fe', 2, 5);
      } else if (pal.accent === 'stars') {
        px(ctx, cx - 3, cy + 5, '#ffffff', 1, 1);
        px(ctx, cx + 2, cy + 8, '#fef08a', 1, 1);
        px(ctx, cx - 1, cy + 10, '#7dd3fc', 1, 1);
      } else if (pal.accent === 'embers') {
        px(ctx, cx - 3, cy + 8, '#fb923c', 1, 1);
        px(ctx, cx + 2, cy + 10, '#fde047', 1, 1);
      }
    } else if (pm.isBackDiag) {
      // Graceful tapered 3/4-back cloak flowing rear-left with sculpted fabric pleats!
      const dFl = Math.min(2, fl);
      px(ctx, cx - 6, cy, seam, 8, 1);
      px(ctx, cx - 7, cy + 1, seam, 10, 3);
      px(ctx, cx - 8 - dFl, cy + 4, seam, 10 + dFl, 10);
      px(ctx, cx - 7 - dFl, cy + 14, seam, 8 + dFl, 1);
      px(ctx, cx - 6, cy + 1, pal.mid, 8, 4);
      px(ctx, cx - 7 - dFl, cy + 4, pal.mid, 8 + dFl, 10);
      // Vertical drapery ridges & shadow crease
      px(ctx, cx - 6 - Math.floor(dFl / 2), cy + 2, pal.hi, 3, 11);
      px(ctx, cx - 5 - Math.floor(dFl / 2), cy + 2, hi2, 1, 6);
      px(ctx, cx - 3, cy + 4, pal.dark, 1, 9);
      px(ctx, cx - 1, cy + 3, pal.dark, 2, 10);
      px(ctx, cx - 7 - dFl, cy + 13, pal.trim, 8 + dFl, 1);
      px(ctx, cx - 6 - dFl, cy + 13, trimHi, 4, 1);
      if (pal.accent === 'fur') {
        px(ctx, cx - 6, cy + 1, pal.trim, 8, 2);
        px(ctx, cx - 5, cy + 1, '#ffffff', 3, 1);
      } else if (pal.accent === 'herald') {
        px(ctx, cx - 4 - Math.floor(dFl / 2), cy + 4, pal.trim, 2, 8);
        px(ctx, cx - 4 - Math.floor(dFl / 2), cy + 4, trimHi, 1, 4);
      } else if (pal.accent === 'stars') {
        px(ctx, cx - 5 - dFl, cy + 6, '#ffffff', 1, 1);
        px(ctx, cx - 2, cy + 9, '#fef08a', 1, 1);
      } else if (pal.accent === 'embers') {
        px(ctx, cx - 5 - dFl, cy + 9, '#fb923c', 1, 1);
      }
    } else if (pm.isFrontView) {
      // Symmetrical draped cape peeking neatly behind both shoulders & flanks when facing South!
      px(ctx, cx - 6, cy + 1, seam, 12, 1);
      px(ctx, cx - 7, cy + 2, seam, 14, 12);
      px(ctx, cx - 6, cy + 14, seam, 12, 1);
      px(ctx, cx - 6, cy + 3, pal.mid, 12, 11);
      px(ctx, cx - 6, cy + 3, pal.hi, 2, 9);
      px(ctx, cx + 4, cy + 4, pal.dark, 2, 10);
      px(ctx, cx - 6, cy + 13, pal.trim, 12, 1);
      px(ctx, cx - 6, cy + 13, trimHi, 4, 1);
      if (pal.accent === 'fur') {
        px(ctx, cx - 7, cy + 1, pal.trim, 14, 2);
        px(ctx, cx - 6, cy + 1, '#ffffff', 5, 1);
      }
    } else if (pm.isFrontDiag) {
      // 3/4 Front cape flowing behind back-left shoulder with soft cloth fold & hem glint
      const dFl = Math.min(2, fl);
      px(ctx, cx - 7 - dFl, cy + 1, seam, 10 + dFl, 1);
      px(ctx, cx - 8 - dFl, cy + 2, seam, 12 + dFl, 12);
      px(ctx, cx - 7 - dFl, cy + 14, seam, 10 + dFl, 1);
      px(ctx, cx - 7 - dFl, cy + 3, pal.mid, 10 + dFl, 11);
      px(ctx, cx - 6 - Math.floor(dFl / 2), cy + 3, pal.hi, 2, 10);
      px(ctx, cx - 6 - Math.floor(dFl / 2), cy + 3, hi2, 1, 5);
      px(ctx, cx - 4 - Math.floor(dFl / 2), cy + 5, pal.dark, 1, 8);
      px(ctx, cx - 7 - dFl, cy + 13, pal.trim, 10 + dFl, 1);
      px(ctx, cx - 7 - dFl, cy + 13, trimHi, 4, 1);
      if (pal.accent === 'fur') {
        px(ctx, cx - 7, cy + 1, pal.trim, 10, 2);
        px(ctx, cx - 6, cy + 1, '#ffffff', 4, 1);
      }
    } else {
      // Flowing tapered side-profile cloak billowing smoothly off the back shoulder
      const sFl = Math.min(3, fl);
      px(ctx, cx - 6 - sFl, cy + 1, seam, 4 + sFl, 2);
      px(ctx, cx - 7 - sFl, cy + 2, seam, 5 + sFl, 12);
      px(ctx, cx - 9 - sFl, cy + 5, seam, 5 + sFl, 9);
      px(ctx, cx - 8 - sFl, cy + 14, seam, 6 + sFl, 1);
      px(ctx, cx - 6 - sFl, cy + 2, pal.mid, 4 + sFl, 12);
      px(ctx, cx - 8 - sFl, cy + 6, pal.mid, 3, 8);
      px(ctx, cx - 5 - Math.floor(sFl / 2), cy + 2, pal.hi, 2, 10);
      px(ctx, cx - 5 - Math.floor(sFl / 2), cy + 2, hi2, 1, 5);
      px(ctx, cx - 7 - sFl, cy + 6, pal.dark, 1, 8);
      px(ctx, cx - 8 - sFl, cy + 13, pal.trim, 6 + sFl, 1);
      px(ctx, cx - 7 - sFl, cy + 13, trimHi, 3, 1);
      if (pal.accent === 'fur') {
        px(ctx, cx - 7 - sFl, cy + 1, pal.trim, 5, 2);
        px(ctx, cx - 6 - sFl, cy + 1, '#ffffff', 3, 1);
      } else if (pal.accent === 'stars') {
        px(ctx, cx - 6 - sFl, cy + 6, '#ffffff', 1, 1);
        px(ctx, cx - 4 - sFl, cy + 10, '#fef08a', 1, 1);
      } else if (pal.accent === 'embers') {
        px(ctx, cx - 6 - sFl, cy + 8, '#fb923c', 1, 1);
        px(ctx, cx - 4 - sFl, cy + 11, '#fde047', 1, 1);
      } else if (pal.accent === 'wings') {
        px(ctx, cx - 7 - sFl, cy + 5, '#e0f2fe', 2, 5);
        px(ctx, cx - 7 - sFl, cy + 5, '#ffffff', 1, 3);
      }
    }
  }

  // Angled leather arrow quiver with brass collar & crisp fletched arrows (side shoulder OR back-slung!)
  const isSlingshot = weapon === 'slingshot' || weapon === 'oak_slingshot' || weapon === 'catacomb_slingshot';
  const hasBow = Boolean(weapon && (weapon.includes('bow') || weapon.includes('recurve')));
  if (hasBow || (classId === 'ranger' && !isSlingshot)) {
    const fletchCol =
      weapon === 'windrunner_longbow'
        ? '#6ee7a0'
        : weapon === 'eclipse_warbow' || weapon?.includes('caldera')
          ? '#fb7185'
          : '#ef4444';
    const quiverSeam = '#361f0e';
    if (!backPass && !isRearCapeLayer) {
      const qx = pm.isFrontView || pm.isFrontDiag ? cx - 8 : cx - 9;
      px(ctx, qx, cy - 5, quiverSeam, 5, 10);
      px(ctx, qx + 1, cy - 4, '#855834', 3, 8);
      px(ctx, qx + 1, cy - 4, '#b88251', 1, 7);
      px(ctx, qx + 1, cy - 4, '#eab844', 3, 1);
      px(ctx, qx, cy - 7, '#f8fafc', 2, 3);
      px(ctx, qx + 2, cy - 8, fletchCol, 2, 3);
      px(ctx, qx + 2, cy - 8, '#ffffff', 1, 1);
    } else if (backPass && isRearCapeLayer) {
      const qx = pm.isBackDiag ? cx - 6 : cx - 4;
      px(ctx, qx, cy + 1, quiverSeam, 5, 10);
      px(ctx, qx + 1, cy + 2, '#855834', 3, 8);
      px(ctx, qx + 1, cy + 2, '#b88251', 1, 7);
      px(ctx, qx + 1, cy + 2, '#eab844', 3, 1);
      px(ctx, qx, cy - 1, '#f8fafc', 2, 2);
      px(ctx, qx + 2, cy - 2, fletchCol, 2, 3);
      px(ctx, qx + 2, cy - 2, '#ffffff', 1, 1);
    }
  }
}

function drawSheathedBackWeapon(
  ctx: CanvasRenderingContext2D,
  pose: CharacterPose,
  cx: number,
  cy: number,
  weapon: string | undefined,
  outline: string,
  aimDeg: number | null = null
): void {
  if (!weapon) return;
  const pm = getPoseMetrics(pose, aimDeg, false);
  const isSheathGlint = pose === 'sheath_reach';

  // Diagonal endpoints across back tailored cleanly to each viewing angle:
  // - North / South: hilt/head peeks over right shoulder, tip peeks below left hip
  // - NE / NW (3/4 Back): hilt peeks up-left/center-right across the 3/4 back
  // - East / West / SE / SW: hilt/head rises up-back behind rear shoulder, scabbard tip peeks below back hip
  const useCrossBack = pm.isBackView || pm.isFrontView;
  const topX = useCrossBack ? cx + 8 : pm.isBackDiag ? cx + 4 : cx - 10;
  const topY = useCrossBack ? cy - 7 : cy - 8;
  const midX = useCrossBack ? cx + 5 : pm.isBackDiag ? cx + 1 : cx - 7;
  const midY = useCrossBack ? cy - 3 : cy - 4;
  const botX = useCrossBack ? cx - 7 : pm.isBackDiag ? cx - 7 : cx - 3;
  const botY = useCrossBack ? cy + 14 : cy + 14;
  const dx = botX - topX;
  const dy = botY - topY;
  const dLen = Math.max(1, Math.hypot(dx, dy));
  const ux = dx / dLen;
  const uy = dy / dLen;
  const perpX = -uy;
  const perpY = ux;

  const drawHiltGlint = (gx: number, gy: number) => {
    if (!isSheathGlint) return;
    px(ctx, Math.round(gx) - 3, Math.round(gy), '#fef08a', 7, 1);
    px(ctx, Math.round(gx), Math.round(gy) - 3, '#fef08a', 1, 7);
    px(ctx, Math.round(gx) - 1, Math.round(gy) - 1, '#ffffff', 3, 3);
  };

  // === SWORDS (Runeblades, Greatswords, Claymores, Halberds) ===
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
      weapon === 'caldera_sunblade'
        ? { scabbard: '#181326', scabbardHi: '#4c1d95', trim: '#f97316', guard: '#f97316', guardDark: '#9a3412', pommel: '#fef08a' }
        : weapon === 'sunsteel_longsword'
          ? { scabbard: '#7c2d12', scabbardHi: '#ea580c', trim: '#fef08a', guard: '#f97316', guardDark: '#9a3412', pommel: '#fef08a' }
          : weapon === 'phylactery_greatsword'
            ? { scabbard: '#2e1e38', scabbardHi: '#4e3361', trim: '#e879f9', guard: '#38bdf8', guardDark: '#075985', pommel: '#e879f9' }
            : weapon === 'ashen_sovereign_blade'
              ? { scabbard: '#075985', scabbardHi: '#38bdf8', trim: '#f97316', guard: '#a855f7', guardDark: '#581c87', pommel: '#fb923c' }
              : weapon === 'citadel_broadsword'
                ? { scabbard: '#334155', scabbardHi: '#64748b', trim: '#38bdf8', guard: '#38bdf8', guardDark: '#075985', pommel: '#7dd3fc' }
                : weapon === 'tempered_iron_blade'
                  ? { scabbard: '#4a2713', scabbardHi: '#7c4422', trim: '#cbd5e1', guard: '#cbd5e1', guardDark: '#475569', pommel: '#7c4422' }
                  : weapon === 'moonlit_claymore' || weapon.includes('moon') || weapon.includes('astral')
                    ? { scabbard: '#3b1c5c', scabbardHi: '#6b21a8', trim: '#f3e8ff', guard: '#f3e8ff', guardDark: '#9333ea', pommel: '#fde047' }
                    : weapon === 'heartwood_greatsword'
                      ? { scabbard: '#1c3b28', scabbardHi: '#2f6342', trim: '#fbbf24', guard: '#fbbf24', guardDark: '#92400e', pommel: '#4ade80' }
                      : weapon === 'starfall_bronze_sword' || weapon === 'forged_bronze_broadsword' || weapon.includes('bronze')
                        ? {
                            scabbard: weapon === 'forged_bronze_broadsword' ? '#5c3118' : '#57361d',
                            scabbardHi: weapon === 'forged_bronze_broadsword' ? '#8c522a' : '#8c5a32',
                            trim: '#f59e0b',
                            guard: '#fbbf24',
                            guardDark: '#78350f',
                            pommel: weapon === 'forged_bronze_broadsword' ? '#7c4422' : '#fde68a'
                          }
                        : weapon === 'mithril_warblade' || weapon === 'glacier_greatsword' || weapon === 'valen_greatsword' || weapon.includes('frost') || weapon.includes('mithril')
                          ? { scabbard: '#075985', scabbardHi: '#0ea5e9', trim: '#bae6fd', guard: weapon === 'glacier_greatsword' ? '#c084fc' : '#7dd3fc', guardDark: '#075985', pommel: '#e0f2fe' }
                          : weapon.includes('ember') || weapon.includes('crimson') || weapon.includes('caldera')
                            ? { scabbard: '#3d1912', scabbardHi: '#7c2d12', trim: '#facc15', guard: '#facc15', guardDark: '#b45309', pommel: '#ef4444' }
                            : { scabbard: '#4a301e', scabbardHi: '#7a5233', trim: '#eab844', guard: '#fde68a', guardDark: '#9c6e18', pommel: '#eab844' };

    // Crisp 1px outline around full diagonal scabbard & hilt
    for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      pxLine(ctx, topX + ox, topY + oy, botX + ox, botY + oy, outline);
      pxLine(ctx, midX - perpX * 3 + ox, midY - perpY * 3 + oy, midX + perpX * 3 + ox, midY + perpY * 3 + oy, outline);
    }
    // Wrapped leather scabbard + metallic tip chape
    pxLine(ctx, midX, midY, botX, botY, pal.scabbard);
    pxLine(ctx, midX - perpX * 0.8, midY - perpY * 0.8, botX - perpX * 0.8, botY - perpY * 0.8, pal.scabbardHi);
    px(ctx, Math.round(midX + ux * 1.4) - 1, Math.round(midY + uy * 1.4) - 1, pal.trim, 2, 2);
    px(ctx, Math.round(botX) - 1, Math.round(botY) - 1, pal.trim, 3, 2);
    px(ctx, Math.round(botX) - 1, Math.round(botY) - 1, '#ffffff', 1, 1);
    // Leather grip + gleaming gem pommel + sculpted gold crossguard peeking over shoulder!
    pxLine(ctx, topX, topY, midX, midY, '#4a301e');
    pxLine(ctx, midX - perpX * 3.2, midY - perpY * 3.2, midX + perpX * 3.2, midY + perpY * 3.2, pal.guardDark);
    pxLine(ctx, midX - ux - perpX * 3.2, midY - uy - perpY * 3.2, midX - ux + perpX * 3.2, midY - uy + perpY * 3.2, pal.guard);
    px(ctx, Math.round(midX - ux - perpX * 3.2), Math.round(midY - uy - perpY * 3.2), '#ffffff', 1, 1);
    px(ctx, Math.round(topX) - 1, Math.round(topY) - 1, pal.pommel, 2, 2);
    px(ctx, Math.round(topX), Math.round(topY) - 1, '#ffffff', 1, 1);
    drawHiltGlint(midX, midY);
    return;
  }

  // === WARHAMMERS & GREATAXES ===
  if (weapon.includes('hammer') || weapon.includes('maul') || weapon.includes('greataxe') || weapon.includes('battleaxe')) {
    const isHammer = weapon.includes('hammer') || weapon.includes('maul');
    const pal = isHammer
      ? { haft: '#6b4222', head: '#facc15', hi: '#fffbeb', dark: '#a16207', gem: '#38bdf8' }
      : { haft: '#3b242a', head: '#dc2626', hi: '#fca5a5', dark: '#7f1d1d', gem: '#fde047' };
    for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      pxLine(ctx, topX + ox, topY + oy, botX + ox, botY + oy, outline);
    }
    pxLine(ctx, topX, topY, botX, botY, pal.haft);
    const hx0 = Math.round(topX + ux * 2);
    const hy0 = Math.round(topY + uy * 2);
    if (isHammer) {
      drawSculptedWarhammerHead(ctx, hx0, hy0, -ux, -uy, perpX, perpY, pal, outline);
    } else {
      drawSculptedGreataxeHead(ctx, hx0, hy0, -ux, -uy, perpX, perpY, pal, outline);
    }
    drawHiltGlint(hx0, hy0);
    return;
  }

  // === BEGINNER STICKS (Bare rustic wooden sticks strapped across back — no leaves or wand-like glint) ===
  if (weapon === 'wooden_stick' || weapon === 'gnarled_oak_branch' || weapon === 'ironbark_stick') {
    const pal =
      weapon === 'ironbark_stick'
        ? { mid: '#5c4433', hi: '#94755b', dark: '#36261b', tip: '#bfa386' }
        : weapon === 'gnarled_oak_branch'
          ? { mid: '#8c5725', hi: '#cf9048', dark: '#522f11', tip: '#e6c696' }
          : { mid: '#80532c', hi: '#c28b52', dark: '#4d3017', tip: '#e5ca9e' };
    const bend = weapon === 'gnarled_oak_branch' ? 1.2 : 0.85;
    const midBx = (topX + botX) * 0.5 + perpX * bend;
    const midBy = (topY + botY) * 0.5 + perpY * bend;
    // Short bare wooden side-twig near upper third
    const stubBaseX = topX + (midBx - topX) * 0.65;
    const stubBaseY = topY + (midBy - topY) * 0.65;
    const stubTipX = stubBaseX - ux * 1.6 + perpX * 2.6;
    const stubTipY = stubBaseY - uy * 1.6 + perpY * 2.6;

    for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      pxLine(ctx, topX + ox, topY + oy, midBx + ox, midBy + oy, outline);
      pxLine(ctx, midBx + ox, midBy + oy, botX + ox, botY + oy, outline);
      pxLine(ctx, topX + perpX * 0.85 + ox, topY + perpY * 0.85 + oy, midBx + perpX * 0.85 + ox, midBy + perpY * 0.85 + oy, outline);
      pxLine(ctx, midBx + perpX * 0.85 + ox, midBy + perpY * 0.85 + oy, botX + perpX * 0.85 + ox, botY + perpY * 0.85 + oy, outline);
      pxLine(ctx, stubBaseX + ox, stubBaseY + oy, stubTipX + ox, stubTipY + oy, outline);
    }
    pxLine(ctx, topX + perpX * 0.85, topY + perpY * 0.85, midBx + perpX * 0.85, midBy + perpY * 0.85, pal.dark);
    pxLine(ctx, midBx + perpX * 0.85, midBy + perpY * 0.85, botX + perpX * 0.85, botY + perpY * 0.85, pal.dark);
    pxLine(ctx, topX, topY, midBx, midBy, pal.mid);
    pxLine(ctx, midBx, midBy, botX, botY, pal.mid);
    pxLine(ctx, topX - perpX * 0.75, topY - perpY * 0.75, midBx - perpX * 0.75, midBy - perpY * 0.75, pal.hi);
    pxLine(ctx, midBx - perpX * 0.75, midBy - perpY * 0.75, botX - perpX * 0.75, botY - perpY * 0.75, pal.hi);
    pxLine(ctx, stubBaseX, stubBaseY, stubTipX, stubTipY, pal.mid);
    px(ctx, Math.round(stubTipX), Math.round(stubTipY), pal.tip, 1, 1);
    px(ctx, Math.round(topX), Math.round(topY), pal.tip, 2, 1);
    if (weapon === 'ironbark_stick') {
      const bandX = Math.round(topX + ux * 2.5);
      const bandY = Math.round(topY + uy * 2.5);
      px(ctx, bandX - 1, bandY - 1, '#64748b', 3, 2);
      px(ctx, bandX, bandY - 1, '#e2e8f0', 1, 1);
    }
    return;
  }

  // === STAVES & TOY WANDS ===
  const isStaff =
    weapon === 'apprentice_staff' ||
    weapon === 'frostweave_spire' ||
    weapon === 'archlich_scepter' ||
    weapon === 'solaris_rod' ||
    weapon.includes('staff') ||
    weapon.includes('spire') ||
    weapon.includes('scepter') ||
    weapon.includes('wand');
  if (isStaff) {
    const pal =
      weapon === 'caldera_emberstaff'
        ? { shaft: '#3b3330', metal: '#5b21b6', orb: '#f97316', orbHi: '#fef08a', orbDark: '#9a3412' }
        : weapon === 'sunsteel_staff'
          ? { shaft: '#9a3412', metal: '#f97316', orb: '#fbbf24', orbHi: '#fef08a', orbDark: '#b45309' }
          : weapon === 'ironbound_arcane_staff'
            ? { shaft: '#dcd7cc', metal: '#94a3b8', orb: '#a78bfa', orbHi: '#f5d0fe', orbDark: '#6d28d9' }
            : weapon === 'starlight_runestaff'
              ? { shaft: '#075985', metal: '#bae6fd', orb: '#38bdf8', orbHi: '#ffffff', orbDark: '#0369a1' }
              : weapon === 'citadel_spellstaff'
                ? { shaft: '#63734f', metal: '#38bdf8', orb: '#38bdf8', orbHi: '#e0f2fe', orbDark: '#075985' }
                : weapon === 'phylactery_runestaff'
                  ? { shaft: '#4e3361', metal: '#38bdf8', orb: '#e879f9', orbHi: '#fae8ff', orbDark: '#581c87' }
                  : weapon === 'ashen_sovereign_staff'
                    ? { shaft: '#0ea5e9', metal: '#a855f7', orb: '#fb923c', orbHi: '#fef08a', orbDark: '#7f1d1d' }
                    : weapon === 'glacier_longstaff' || weapon === 'astral_tidestaff'
                      ? { shaft: '#4e3361', metal: '#c084fc', orb: '#38bdf8', orbHi: '#fef08a', orbDark: '#0284c7' }
                      : weapon === 'archlich_scepter' || weapon.includes('lich') || weapon.includes('void')
                        ? { shaft: '#433054', metal: '#f5c94c', orb: '#c084fc', orbHi: '#fae8ff', orbDark: '#6b21a8' }
                        : weapon === 'starfall_bronze_staff'
                          ? { shaft: '#7c4d24', metal: '#d97706', orb: '#f59e0b', orbHi: '#fef08a', orbDark: '#b45309' }
                          : weapon === 'sunleaf_channeler_staff'
                            ? { shaft: '#624b26', metal: '#a78bfa', orb: '#4ade80', orbHi: '#fef08a', orbDark: '#15803d' }
                            : weapon === 'heartwood_runestaff'
                              ? { shaft: '#dcd7cc', metal: '#f59e0b', orb: '#10b981', orbHi: '#ecfdf5', orbDark: '#065f46' }
                              : weapon === 'frostweave_spire' || weapon.includes('frost') || weapon.includes('glacier') || weapon.includes('permafrost')
                                ? { shaft: '#6c8aa8', metal: '#e2f1ff', orb: '#38bdf8', orbHi: '#ffffff', orbDark: '#0369a1' }
                                : weapon.includes('solar') || weapon.includes('ember') || weapon.includes('flame') || weapon.includes('cinder') || weapon.includes('caldera')
                                  ? { shaft: '#522619', metal: '#facc15', orb: '#fb923c', orbHi: '#fef08a', orbDark: '#c2410c' }
                                  : { shaft: '#784c27', metal: '#eab844', orb: '#38bdf8', orbHi: '#bae6fd', orbDark: '#0284c7' };
    for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      pxLine(ctx, topX + ox, topY + oy, botX + ox, botY + oy, outline);
    }
    pxLine(ctx, topX, topY, botX, botY, pal.shaft);
    pxLine(ctx, topX - perpX * 0.7, topY - perpY * 0.7, botX - perpX * 0.7, botY - perpY * 0.7, shadeHex(pal.shaft, 1.35));
    drawSculptedStaffHead(ctx, Math.round(topX), Math.round(topY), -ux, -uy, perpX, perpY, pal);
    drawHiltGlint(topX, topY);
    return;
  }

  // === BOWS ===
  if (weapon.includes('bow') || weapon.includes('recurve')) {
    const pal =
      weapon === 'caldera_ashbow'
        ? { limb: '#3b2d5e', hi: '#6d28d9', tip: '#fb923c', str: '#fde047' }
        : weapon === 'sunsteel_longbow'
          ? { limb: '#ea580c', hi: '#f97316', tip: '#fef08a', str: '#fef08a' }
          : weapon === 'birchwood_hunter_bow'
            ? { limb: '#dcd7cc', hi: '#ffffff', tip: '#94a3b8', str: '#ffffff' }
            : weapon === 'citadel_recurve'
              ? { limb: '#63734f', hi: '#85996c', tip: '#38bdf8', str: '#e2e8f0' }
              : weapon === 'phylactery_warbow'
                ? { limb: '#4e3361', hi: '#7e5a9b', tip: '#38bdf8', str: '#fae8ff' }
                : weapon === 'ashen_sovereign_bow'
                  ? { limb: '#4e3361', hi: '#7e5a9b', tip: '#f97316', str: '#fef08a' }
                  : weapon === 'aurora_greatbow' || weapon === 'astral_tidebow'
                    ? { limb: '#6b21a8', hi: '#c084fc', tip: '#bae6fd', str: '#7dd3fc' }
                    : weapon === 'mithril_recurve_bow' || weapon.includes('mithril')
                      ? { limb: '#0ea5e9', hi: '#bae6fd', tip: '#f0f9ff', str: '#e0f2fe' }
                      : weapon === 'eclipse_warbow' || weapon.includes('eclipse') || weapon.includes('caldera')
                        ? { limb: '#572848', hi: '#e85d70', tip: '#fef08a', str: '#fae8ff' }
                        : weapon === 'starfall_oak_shortbow'
                          ? { limb: '#9a5e28', hi: '#d9924a', tip: '#f59e0b', str: '#f1e7d2' }
                          : weapon === 'silkstrung_oak_bow'
                            ? { limb: '#6b4423', hi: '#b87b42', tip: '#f8fafc', str: '#ffffff' }
                            : weapon === 'heartwood_warbow'
                              ? { limb: '#dcd7cc', hi: '#4ade80', tip: '#cbd5e1', str: '#bbf7d0' }
                              : weapon === 'windrunner_longbow' || weapon.includes('wind')
                                ? { limb: '#2b6e48', hi: '#6ee7a0', tip: '#f0fdf4', str: '#ecfdf5' }
                                : { limb: '#c27d32', hi: '#f2b866', tip: '#f8fafc', str: '#f8fafc' };
    const curveX = Math.round((topX + botX) * 0.5 - perpX * 4);
    const curveY = Math.round((topY + botY) * 0.5 - perpY * 4);
    for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      pxLine(ctx, topX + ox, topY + oy, curveX + ox, curveY + oy, outline);
      pxLine(ctx, curveX + ox, curveY + oy, botX + ox, botY + oy, outline);
    }
    pxLine(ctx, topX, topY, curveX, curveY, pal.limb);
    pxLine(ctx, curveX, curveY, botX, botY, pal.limb);
    pxLine(ctx, topX - perpX, topY - perpY, curveX - perpX, curveY - perpY, pal.hi);
    pxLine(ctx, curveX - perpX, curveY - perpY, botX - perpX, botY - perpY, pal.hi);
    px(ctx, curveX - 1, curveY - 1, '#eab844', 3, 2);
    pxLine(ctx, topX, topY, botX, botY, pal.str);
    px(ctx, Math.round(topX) - 1, Math.round(topY) - 1, pal.tip, 2, 2);
    px(ctx, Math.round(topX), Math.round(topY) - 1, '#ffffff', 1, 1);
    px(ctx, Math.round(botX) - 1, Math.round(botY) - 1, pal.tip, 2, 2);
    drawHiltGlint(topX, topY);
    return;
  }

  // === FISHING TOOLS (realistic compact proportions, 1:1 matched to equipped icon palette!) ===
  if (weapon === 'small_cast_net' || weapon === 'starfall_practice_net') {
    const pal = getFishingToolPalette(weapon);
    const nx = pm.isBackView || pm.isFrontView ? cx + 1 : cx - 6;
    const ny = cy + 2;
    if (pm.isBackView) {
      // Diagonal rope shoulder sling across hero's back holding the folded net pouch!
      pxLine(ctx, cx - 5, cy - 1, nx - 1, ny + 1, outline);
      pxLine(ctx, cx - 5, cy - 2, nx - 1, ny, '#8b6844');
    }
    box(ctx, nx - 3, ny - 3, 7, 7, pal.meshLight, pal.hi, pal.meshDark, outline);
    px(ctx, nx - 2, ny - 1, pal.meshDark, 1, 1);
    px(ctx, nx, ny - 1, pal.meshDark, 1, 1);
    px(ctx, nx - 1, ny + 1, pal.meshDark, 1, 1);
    px(ctx, nx + 1, ny + 1, pal.meshDark, 1, 1);
    px(ctx, nx - 2, ny + 4, pal.sinker, 2, 1);
    px(ctx, nx + 1, ny + 4, pal.sinker, 2, 1);
    drawHiltGlint(nx, ny);
    return;
  }
  if (weapon === 'barbed_fishing_spear' || weapon === 'iron_harpoon' || weapon === 'obsidian_rod') {
    const pal = getFishingToolPalette(weapon);
    const isSpear = weapon === 'barbed_fishing_spear';
    const sTopX = pm.isBackView ? cx + 6 : pm.isFrontView ? cx + 7 : cx - 9;
    const sTopY = pm.isBackView || pm.isFrontView ? cy - 6 : cy - 7;
    const sBotX = pm.isBackView || pm.isFrontView ? cx - 5 : cx - 3;
    const sBotY = cy + 10;
    const sDx = sBotX - sTopX;
    const sDy = sBotY - sTopY;
    const sLen = Math.max(1, Math.hypot(sDx, sDy));
    const sPerpX = -sDy / sLen;
    const sPerpY = sDx / sLen;

    for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      pxLine(ctx, sTopX + ox, sTopY + oy, sBotX + ox, sBotY + oy, outline);
    }
    pxLine(ctx, sTopX, sTopY, sBotX, sBotY, pal.shaft);
    pxLine(ctx, sTopX - sPerpX, sTopY - sPerpY, sBotX - sPerpX, sBotY - sPerpY, pal.hi);
    const tx = Math.round(sTopX);
    const ty = Math.round(sTopY);
    if (isSpear) {
      // Outlined 3-prong barbed fishing spear head
      px(ctx, tx - 3, ty - 5, outline, 7, 5);
      px(ctx, tx - 1, ty - 6, outline, 3, 2);
      px(ctx, tx - 1, ty, pal.lash, 3, 2);
      px(ctx, tx - 2, ty - 2, pal.accent, 5, 1);
      px(ctx, tx - 2, ty - 4, pal.accent, 1, 2);
      px(ctx, tx, ty - 5, pal.edge, 1, 3);
      px(ctx, tx + 2, ty - 4, pal.accent, 1, 2);
    } else {
      // Outlined hooked steel / obsidian harpoon fluke head
      px(ctx, tx - 3, ty - 5, outline, 6, 6);
      px(ctx, tx - 2, ty - 3, pal.accent, 4, 4);
      px(ctx, tx, ty - 4, pal.edge, 2, 2);
      px(ctx, tx - 2, ty, pal.lash, 2, 1);
    }
    drawHiltGlint(tx, ty);
    return;
  }
  if (
    weapon === 'barnaby_driftwood_rod' ||
    weapon === 'wooden_fishing_pole' ||
    weapon === 'riverwood_rod' ||
    weapon === 'willow_fly_rod' ||
    weapon === 'starlight_rod' ||
    weapon === 'starlight_fishing_rod'
  ) {
    const pal = getFishingToolPalette(weapon);
    // Clean, compact tapered fishing rod slung across back (cork grip at hip, slim tip rising over shoulder)
    const rTopX = pm.isBackView ? cx + 6 : pm.isFrontView ? cx + 7 : cx - 9;
    const rTopY = pm.isBackView || pm.isFrontView ? cy - 6 : cy - 7;
    const rBotX = pm.isBackView || pm.isFrontView ? cx - 5 : cx - 3;
    const rBotY = cy + 10;
    const rMidX = Math.round((rTopX + rBotX) * 0.5);
    const rMidY = Math.round((rTopY + rBotY) * 0.5);
    for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      pxLine(ctx, rTopX + ox, rTopY + oy, rBotX + ox, rBotY + oy, outline);
    }
    pxLine(ctx, rTopX, rTopY, rBotX, rBotY, pal.shaft);
    pxLine(ctx, rMidX, rMidY, rBotX, rBotY, pal.dark);
    px(ctx, Math.round(rBotX) - 1, Math.round(rBotY) - 2, pal.cork, 2, 3);
    px(ctx, rMidX - 1, rMidY + 2, outline, 4, 4);
    px(ctx, rMidX, rMidY + 3, pal.reel, 2, 2);
    px(ctx, Math.round(rTopX), Math.round(rTopY), pal.hi, 1, 1);
    drawHiltGlint(rTopX, rTopY);
    return;
  }

  // === MINING PICKAXES (compact ~15px sturdy wood haft + bold arched twin-pointed forged head!) ===
  if (weapon.includes('pickaxe') || weapon === 'torin_prospector_pick') {
    const pal = getPickaxePalette(weapon);
    const geom = getBackToolGeometry(pm.isBackView, pm.isFrontView, cx, cy);
    const { tTopX, tTopY, tBotX, tBotY, tx, ty, nx, ny } = geom;
    // Center eye collar sits slightly below tip so a 1.3px wooden wedge peeks cleanly through the top!
    const colX = tTopX - tx * 1.3;
    const colY = tTopY - ty * 1.3;

    const drawArchedPickHead = (ox: number, oy: number, darkCol: string, bodyCol: string, hiCol: string) => {
      // Gentle, realistic medieval miner's pickaxe arch (~13px tip-to-tip span, clean symmetric taper!)
      // Inner shadow edge curving softly back toward the haft
      pxLine(ctx, colX - nx * 6.3 - tx * 1.9 + ox, colY - ny * 6.3 - ty * 1.9 + oy, colX - nx * 2.5 - tx * 0.4 + ox, colY - ny * 2.5 - ty * 0.4 + oy, darkCol);
      pxLine(ctx, colX - nx * 2.5 - tx * 0.4 + ox, colY - ny * 2.5 - ty * 0.4 + oy, colX + nx * 2.5 - tx * 0.4 + ox, colY + ny * 2.5 - ty * 0.4 + oy, darkCol);
      pxLine(ctx, colX + nx * 2.5 - tx * 0.4 + ox, colY + ny * 2.5 - ty * 0.4 + oy, colX + nx * 6.3 - tx * 1.9 + ox, colY + ny * 6.3 - ty * 1.9 + oy, darkCol);
      // Thick central forged metal body & sturdy socket collar
      pxLine(ctx, colX - nx * 6.0 - tx * 1.2 + ox, colY - ny * 6.0 - ty * 1.2 + oy, colX - nx * 2.2 + tx * 0.4 + ox, colY - ny * 2.2 + ty * 0.4 + oy, bodyCol);
      pxLine(ctx, colX - nx * 2.2 + tx * 0.4 + ox, colY - ny * 2.2 + ty * 0.4 + oy, colX + nx * 2.2 + tx * 0.4 + ox, colY + ny * 2.2 + ty * 0.4 + oy, bodyCol);
      pxLine(ctx, colX + nx * 2.2 + tx * 0.4 + ox, colY + ny * 2.2 + ty * 0.4 + oy, colX + nx * 6.0 - tx * 1.2 + ox, colY + ny * 6.0 - ty * 1.2 + oy, bodyCol);
      px(ctx, Math.round(colX - 1 + ox), Math.round(colY - 1 + oy), bodyCol, 3, 3);
      // Gleaming top forged ridge crest
      pxLine(ctx, colX - nx * 4.6 - tx * 0.4 + ox, colY - ny * 4.6 - ty * 0.4 + oy, colX - nx * 1.5 + tx * 1.2 + ox, colY - ny * 1.5 + ty * 1.2 + oy, hiCol);
      pxLine(ctx, colX - nx * 1.5 + tx * 1.2 + ox, colY - ny * 1.5 + ty * 1.2 + oy, colX + nx * 1.5 + tx * 1.2 + ox, colY + ny * 1.5 + ty * 1.2 + oy, hiCol);
      pxLine(ctx, colX + nx * 1.5 + tx * 1.2 + ox, colY + ny * 1.5 + ty * 1.2 + oy, colX + nx * 4.6 - tx * 0.4 + ox, colY + ny * 4.6 - ty * 0.4 + oy, hiCol);
    };

    // 1. Full crisp 1px dark outline around BOTH the wooden haft AND the arched forged pickaxe head
    for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      pxLine(ctx, tBotX + ox, tBotY + oy, tTopX + ox, tTopY + oy, outline);
      pxLine(ctx, tBotX + nx * 0.8 + ox, tBotY + ny * 0.8 + oy, tTopX + nx * 0.8 + ox, tTopY + ny * 0.8 + oy, outline);
      drawArchedPickHead(ox, oy, outline, outline, outline);
    }

    // 2. Sturdy 2px wood haft with highlight grain + wrapped leather butt grip
    pxLine(ctx, tBotX, tBotY, tTopX, tTopY, pal.haft);
    pxLine(ctx, tBotX + nx * 0.8, tBotY + ny * 0.8, tTopX + nx * 0.8, tTopY + ny * 0.8, pal.haftHi);
    pxLine(ctx, tBotX, tBotY, tBotX + tx * 3, tBotY + ty * 3, '#4a301e');

    // 3. Subtle leather strap & brass buckle loop across mid-back on North view
    if (pm.isBackView) {
      const strapX = Math.round((tBotX + tTopX) * 0.5);
      const strapY = Math.round((tBotY + tTopY) * 0.5);
      px(ctx, strapX - 2, strapY - 1, outline, 5, 3);
      px(ctx, strapX - 1, strapY, '#6b4222', 3, 1);
      px(ctx, strapX, strapY, '#eab844', 1, 1);
    }

    // 4. Sculpted arched metal pickaxe head + tiny protruding wood wedge at top of collar
    drawArchedPickHead(0, 0, pal.dark, pal.head, pal.hi);
    px(ctx, Math.round(tTopX), Math.round(tTopY), pal.haftHi, 1, 1);
    px(ctx, Math.round(colX - nx * 6.1 - tx * 1.5), Math.round(colY - ny * 6.1 - ty * 1.5), pal.hi, 1, 1);
    px(ctx, Math.round(colX + nx * 6.1 - tx * 1.5), Math.round(colY + ny * 6.1 - ty * 1.5), pal.hi, 1, 1);
    drawHiltGlint(colX, colY);
    return;
  }

  // === WOODCUTTING AXES & HATCHETS (compact ~15px wood haft + sweeping curved bearded axe blade!) ===
  if (weapon.includes('axe') || weapon.includes('hatchet')) {
    const pal = getWoodaxePalette(weapon);
    const geom = getBackToolGeometry(pm.isBackView, pm.isFrontView, cx, cy);
    const { tTopX, tTopY, tBotX, tBotY, tx, ty, nx, ny } = geom;
    const colX = tTopX - tx * 1.8;
    const colY = tTopY - ty * 1.8;
    // Blade flares cleanly outward away from the hero's neck/head
    const bladeSide = pm.isBackView || pm.isFrontView ? 1 : -1;

    const drawBeardedAxeHead = (ox: number, oy: number, darkCol: string, bladeCol: string, edgeCol: string) => {
      // Squared forged iron poll butt behind collar
      pxLine(
        ctx,
        colX - nx * bladeSide * 1.6 - tx * 1.4 + ox,
        colY - ny * bladeSide * 1.6 - ty * 1.4 + oy,
        colX - nx * bladeSide * 1.6 + tx * 1.4 + ox,
        colY - ny * bladeSide * 1.6 + ty * 1.4 + oy,
        darkCol
      );
      // Sweeping bearded axe bit flaring outward from collar into curved cutting bit
      for (let d = 0; d <= 5; d++) {
        const halfSpread = d <= 1 ? 1.8 : d === 2 ? 2.4 : d === 3 ? 3.1 : 3.6;
        const c = d >= 4 ? edgeCol : d === 0 ? darkCol : bladeCol;
        pxLine(
          ctx,
          colX + nx * bladeSide * d - tx * (halfSpread + (d >= 3 ? 0.8 : 0)) + ox,
          colY + ny * bladeSide * d - ty * (halfSpread + (d >= 3 ? 0.8 : 0)) + oy,
          colX + nx * bladeSide * d + tx * halfSpread + ox,
          colY + ny * bladeSide * d + ty * halfSpread + oy,
          c
        );
      }
    };

    // 1. Full crisp 1px dark outline around haft & bearded axe blade
    for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      pxLine(ctx, tBotX + ox, tBotY + oy, tTopX + ox, tTopY + oy, outline);
      pxLine(ctx, tBotX + nx * 0.8 + ox, tBotY + ny * 0.8 + oy, tTopX + nx * 0.8 + ox, tTopY + ny * 0.8 + oy, outline);
      drawBeardedAxeHead(ox, oy, outline, outline, outline);
    }

    // 2. Sturdy 2px wooden haft + leather grip wrap
    pxLine(ctx, tBotX, tBotY, tTopX, tTopY, pal.haft);
    pxLine(ctx, tBotX + nx * 0.8, tBotY + ny * 0.8, tTopX + nx * 0.8, tTopY + ny * 0.8, pal.haftHi);
    pxLine(ctx, tBotX, tBotY, tBotX + tx * 3, tBotY + ty * 3, '#4a301e');

    if (pm.isBackView) {
      const strapX = Math.round((tBotX + tTopX) * 0.5);
      const strapY = Math.round((tBotY + tTopY) * 0.5);
      px(ctx, strapX - 2, strapY - 1, outline, 5, 3);
      px(ctx, strapX - 1, strapY, '#6b4222', 3, 1);
      px(ctx, strapX, strapY, '#eab844', 1, 1);
    }

    // 3. Sculpted bearded axe blade + collar trim band
    drawBeardedAxeHead(0, 0, pal.dark, pal.blade, pal.edge);
    px(ctx, Math.round(colX - 1), Math.round(colY - 1), pal.trim, 2, 2);
    drawHiltGlint(colX + nx * bladeSide * 3, colY + ny * bladeSide * 3);
    return;
  }

  // === SLINGSHOTS (compact Y-fork tucked cleanly at belt/back!) ===
  if (weapon.includes('slingshot')) {
    const sx = pm.isBackView || pm.isFrontView ? cx + 3 : cx - 6;
    const sy = cy + 6;
    for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      pxLine(ctx, sx + ox, sy + 4 + oy, sx + ox, sy + oy, outline);
      pxLine(ctx, sx + ox, sy + oy, sx - 3 + ox, sy - 4 + oy, outline);
      pxLine(ctx, sx + ox, sy + oy, sx + 3 + ox, sy - 4 + oy, outline);
    }
    pxLine(ctx, sx, sy + 4, sx, sy, '#7a4f2b');
    pxLine(ctx, sx, sy, sx - 3, sy - 4, '#9a683a');
    pxLine(ctx, sx, sy, sx + 3, sy - 4, '#9a683a');
    pxLine(ctx, sx - 3, sy - 3, sx + 3, sy - 3, '#d97706');
    drawHiltGlint(sx, sy - 2);
    return;
  }

  // === FALLBACK COMPACT TOOL ===
  const fb = getBackToolGeometry(pm.isBackView, pm.isFrontView, cx, cy);
  for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    pxLine(ctx, fb.tBotX + ox, fb.tBotY + oy, fb.tTopX + ox, fb.tTopY + oy, outline);
  }
  pxLine(ctx, fb.tBotX, fb.tBotY, fb.tTopX, fb.tTopY, '#7a4f2b');
  drawHiltGlint(fb.tTopX, fb.tTopY);
}

/**
 * Compact, realistic torso-proportioned diagonal geometry for back-strapped hand tools
 * (Mining Pickaxes & Woodcutting Axes): ~13-16px haft from belt hip up to the shoulder edge.
 */
export function getBackToolGeometry(
  isBackView: boolean,
  isFrontView: boolean | undefined,
  cx: number,
  cy: number
): {
  tTopX: number;
  tTopY: number;
  tBotX: number;
  tBotY: number;
  haftLen: number;
  tx: number;
  ty: number;
  nx: number;
  ny: number;
} {
  const tTopX = isBackView ? cx + 6 : isFrontView ? cx + 7 : cx - 8;
  const tTopY = isBackView ? cy - 5 : isFrontView ? cy - 6 : cy - 5;
  const tBotX = isBackView ? cx - 4 : isFrontView ? cx - 4 : cx - 3;
  const tBotY = cy + 7;
  const dx = tTopX - tBotX;
  const dy = tTopY - tBotY;
  const haftLen = Math.max(1, Math.hypot(dx, dy));
  const tx = dx / haftLen;
  const ty = dy / haftLen;
  const nx = -ty;
  const ny = tx;
  return { tTopX, tTopY, tBotX, tBotY, haftLen, tx, ty, nx, ny };
}

const characterSpriteCache = new Map<string, HTMLCanvasElement>();
const characterPortraitCache = new Map<string, HTMLCanvasElement>();
const MAX_CHARACTER_CACHE = isConstrainedMobileDevice() ? 420 : 2400;
const MAX_PORTRAIT_CACHE = isConstrainedMobileDevice() ? 160 : 600;

export function trimCharacterSpriteCaches(spriteTarget = 128, portraitTarget = 48): number {
  return (
    trimCanvasMap(characterSpriteCache, spriteTarget) +
    trimCanvasMap(characterPortraitCache, portraitTarget)
  );
}

/**
 * Renders the hero on a padded 96x96 canvas (48x48 body box + 24px margin on all four sides)
 * so extended greatswords, thrusts, overhead leaps, bows, and staves NEVER get clipped on any frame.
 */
export function getFullCharacterSprite(
  classId: ClassId,
  pose: CharacterPose = 'idle',
  equipped?: EquippedAppearance,
  cosmetics?: CharacterCosmetics,
  aimDeg: number | null = null,
  isAimingWeapon = true,
  weaponsSheathed = false
): HTMLCanvasElement {
  const eq = equipped ?? getShowcaseAppearance(classId);
  const effAimDeg: number | null = aimDeg !== null && !isNonDirectionalSpecialPose(pose) ? aimDeg : null;
  const effAiming = effAimDeg !== null ? isAimingWeapon : false;
  const pm = getPoseMetrics(pose, effAimDeg, effAiming);
  const isFishing = isFishingPose(pose);
  const isSkilling = isSkillingPose(pose);
  const isPropSkilling = isPropSkillingPose(pose);
  const isHoldingFishingPoleInSlot = Boolean(
    eq.weapon &&
      (eq.weapon.includes('rod') ||
        eq.weapon.includes('pole') ||
        eq.weapon.includes('net') ||
        eq.weapon.includes('spear') ||
        eq.weapon.includes('harpoon'))
  );
  const isBackGearSheathed =
    pose === 'sheath_reach' ||
    isPropSkilling ||
    (isFishing && !isHoldingFishingPoleInSlot) ||
    (!isFishing && !isSkilling && weaponsSheathed && !pm.isAttackPose && pose !== 'block' && !effAiming);
  const key = `v35|${classId}|${pose}|${effAimDeg ?? 'none'}|${effAiming ? 1 : 0}|${isBackGearSheathed ? 1 : 0}|${eq.weapon ?? ''}|${eq.offhand ?? ''}|${eq.armor ?? ''}|${eq.helm ?? ''}|${eq.eyewear ?? ''}|${eq.boots ?? ''}|${eq.ring ?? ''}|${eq.cape ?? ''}|${eq.gloves ?? ''}|${eq.amulet ?? ''}|${cosmetics?.hairStyle ?? ''}|${cosmetics?.hairColor ?? ''}|${cosmetics?.cloakTint ?? ''}`;
  const cached = characterSpriteCache.get(key);
  if (cached) {
    // True LRU promotion so hot directional walk frames stay resident on mobile RAM budgets
    characterSpriteCache.delete(key);
    characterSpriteCache.set(key, cached);
    return cached;
  }

  // Match Valenhold's warm dark-brown pixel outline (#1c140f) so heroes blend seamlessly with the world
  const outlineColor = WORLD_INK.primary;
  const isMageRobe = isFloatingMageRobe(classId, eq.armor);
  const isBowHero = Boolean(
    !isFishing &&
      !isSkilling &&
      ((eq.weapon && (eq.weapon.includes('bow') || eq.weapon.includes('recurve'))) ||
        (classId === 'ranger' && (!eq.weapon || eq.weapon.includes('slingshot'))))
  );
  const style = getArmorStyle(classId, eq.armor, eq.gloves, outlineColor);
  const magicColor =
    eq.weapon && (eq.weapon.includes('ember') || eq.weapon.includes('flame') || eq.weapon.includes('cinder') || eq.weapon.includes('caldera') || eq.weapon.includes('solar'))
      ? '#fb923c'
      : eq.weapon && (eq.weapon.includes('lich') || eq.weapon.includes('void'))
        ? '#c084fc'
        : '#7dd3fc';
  const isRearBackPass = pm.isBackView || Boolean(pm.isBackDiag);
  const isForegroundMageCastArm =
    !pm.isBackView &&
    (pose === 'mage_gather' ||
      pose === 'mage_cast_l' ||
      pose === 'mage_burst_cast' ||
      pose === 'fish_draw_rod' ||
      pose === 'fish_bait' ||
      pose === 'fish_wait' ||
      pose === 'fish_reel_a' ||
      pose === 'fish_reel_b' ||
      pose === 'fish_reel_brace' ||
      pose === 'fish_catch_hold' ||
      pose === 'fish_bag_stow' ||
      pose === 'skill_chop_ready' ||
      pose === 'skill_chop_swing' ||
      pose === 'skill_chop_hit' ||
      pose === 'skill_mine_ready' ||
      pose === 'skill_mine_swing' ||
      pose === 'skill_mine_strike' ||
      pose.startsWith('skill_cook_') ||
      pose.startsWith('skill_smith_') ||
      pose.startsWith('skill_brew_') ||
      pose.startsWith('skill_rune_') ||
      pose === 'skill_forage_kneel' ||
      pose === 'skill_forage_snip');

  const canvas = makeCanvas(CHARACTER_SPRITE_SIZE, CHARACTER_SPRITE_SIZE, (ctx) => {
    ctx.save();
    ctx.translate(CHARACTER_SPRITE_PAD, CHARACTER_SPRITE_PAD);

    const cx = 23 + pm.shiftX;
    const cy = (isMageRobe ? 20 : 21) + pm.dip;
    const isCleanSideProfile =
      !pm.isFrontView &&
      !pm.isBackView &&
      !pm.isFrontDiag &&
      !pm.isBackDiag &&
      !pm.isAttackPose &&
      !isFishing &&
      !isSkilling &&
      !effAiming &&
      pose !== 'block';
    const isDiagWalkIdle =
      Boolean(pm.isFrontDiag || pm.isBackDiag) &&
      !pm.isAttackPose &&
      !isFishing &&
      !isSkilling &&
      !effAiming &&
      pose !== 'block';
    const shFX = isCleanSideProfile
      ? cx
      : isDiagWalkIdle
        ? cx + 4
        : cx + 5 + (pm.twist > 0 ? 1 : 0);
    const shBX = isCleanSideProfile ? cx + 2 : isDiagWalkIdle ? cx - 5 : cx - 6;
    const shY = cy + 1;
    const swordBob =
      pose === 'strideL' || pose === 'downL'
        ? -1
        : pose === 'strideR' || pose === 'downR'
          ? 1
          : 0;

    // 0. Paladin Lv.30 Divine Sanctuary — Unfurled Golden Seraph Wings behind shoulders!
    if (pose === 'sanctuary_wings') {
      for (const side of [-1, 1]) {
        const wx = cx + side * 6;
        // Upper sweeping gold wing arch
        px(ctx, wx + (side < 0 ? -16 : 0), cy - 11, '#eab308', 16, 4);
        px(ctx, wx + (side < 0 ? -15 : 1), cy - 10, '#fef08a', 14, 2);
        px(ctx, wx + (side < 0 ? -18 : 2), cy - 13, '#ffffff', 11, 2);
        // Mid feather pinion tier
        px(ctx, wx + (side < 0 ? -14 : 0), cy - 7, '#f59e0b', 14, 4);
        px(ctx, wx + (side < 0 ? -13 : 1), cy - 6, '#fef9c3', 12, 2);
        // Lower trailing golden plumes
        px(ctx, wx + (side < 0 ? -10 : 0), cy - 3, '#d97706', 10, 4);
        px(ctx, wx + (side < 0 ? -9 : 1), cy - 2, '#fde68a', 8, 2);
        px(ctx, wx + (side < 0 ? -7 : 1), cy + 1, '#fef08a', 6, 2);
      }
    }

    // 0b. Berserker Lv.30 Frenzy — Flaring crimson-ember rage wisps behind shoulders!
    if (pose === 'frenzy_roar') {
      px(ctx, cx - 14, cy - 8, '#b91c1c', 4, 12);
      px(ctx, cx + 10, cy - 8, '#b91c1c', 4, 12);
      px(ctx, cx - 12, cy - 11, '#ef4444', 3, 9);
      px(ctx, cx + 9, cy - 11, '#ef4444', 3, 9);
      px(ctx, cx - 11, cy - 13, '#f97316', 2, 5);
      px(ctx, cx + 9, cy - 13, '#f97316', 2, 5);
      px(ctx, cx - 1, cy - 17, '#ef4444', 3, 5);
      px(ctx, cx, cy - 19, '#fde047', 1, 4);
    }

    // 1. Cape & Arrow Quiver behind body (front/side/SE/SW views)
    drawCapeAndQuiverBehind(ctx, classId, pose, cx, cy, eq.cape, eq.armor, eq.weapon, cosmetics?.cloakTint, outlineColor, false, effAimDeg);

    // 1b. Back-sheathed weapon behind torso/shoulders (East/West, SE/SW, and South views!)
    if (isBackGearSheathed && !isRearBackPass) {
      drawSheathedBackWeapon(ctx, pose, cx, cy, eq.weapon, outlineColor, effAimDeg);
    }

    // 2. Shield slung on back (when viewing from front/side/SE/SW)
    if (!isRearBackPass) {
      drawOffhandShield(ctx, pose, cx, cy, eq.offhand, outlineColor, true, effAimDeg, isBackGearSheathed);
    }

    // 3. Back arm behind torso (for walks, sword recoil, and sky-channeling)
    if (!isForegroundMageCastArm) {
      drawBackArm(ctx, pose, shBX, shY, style, isBowHero, magicColor, effAimDeg, effAiming, isBackGearSheathed);
    }

    // 4. Optional behind-torso weapon arm (for Forehand Wind-Up & Aegis Draw coil!)
    let hand = { hx: shFX + 7, hy: shY + 5 };
    if (pm.armBehind && !isBackGearSheathed) {
      hand = drawFrontWeaponArm(ctx, pose, shFX, shY, style, isBowHero, swordBob, effAimDeg, cx, cy, effAiming, false);
      if (!isFishing && !isPropSkilling) {
        drawWeapon(ctx, pose, hand.hx, hand.hy, cx, cy, eq.weapon, eq.ring, outlineColor, effAimDeg, effAiming);
      }
    }

    // 5. Defined Articulated Legs & Boots (or floating Mage Robe hem)
    drawLegsAndBoots(ctx, classId, pose, cx, cy, eq.armor, eq.boots, outlineColor, effAimDeg, effAiming);

    // 6. Sculpted Torso + Belt + Tassets + Amulet
    drawTorso(ctx, classId, pose, cx, cy, eq.armor, eq.amulet, outlineColor, effAimDeg);

    // 7. Back Pauldron over rear shoulder joint (omitted in pure side profile; drawn after cape on North view for left/right symmetry!)
    if (!isCleanSideProfile && !pm.isBackView) {
      drawPauldron(ctx, pm.isFrontView ? shBX - 3 : shBX - 2, shY - 2, style, false);
    }

    // 8. Defined Head / Helm / Hat / Hood / Hair + Eyewear Overlay
    drawHeadAndHelm(ctx, classId, pose, cx, cy, eq.armor, eq.helm, cosmetics, outlineColor, effAimDeg);
    drawEyewearOverlay(ctx, pose, cx, cy, eq.eyewear, effAimDeg);

    // 9. Back-view & 3/4-Back Cape & Quiver (North & NE/NW walking & attacks!)
    if (isRearBackPass) {
      drawCapeAndQuiverBehind(ctx, classId, pose, cx, cy, eq.cape, eq.armor, eq.weapon, cosmetics?.cloakTint, outlineColor, true, effAimDeg);
    }

    // 10. Offhand Shield or Floating Grimoire in front/side guard (hidden automatically when sheathed on back!)
    drawOffhandShield(ctx, pose, cx, cy, eq.offhand, outlineColor, false, effAimDeg, isBackGearSheathed);

    // 10a. Paladin Lv.34 Purify fallback Sun-Mirror Disc when no offhand shield is equipped!
    if (pose === 'purify_lift' && !eq.offhand) {
      const ox = cx;
      const oy = cy - 14;
      px(ctx, ox - 8, oy - 3, outlineColor, 16, 6);
      px(ctx, ox - 7, oy - 2, '#facc15', 14, 4);
      px(ctx, ox - 5, oy - 1, '#fef9c3', 10, 2);
      px(ctx, ox - 3, oy - 1, '#ffffff', 6, 2);
      px(ctx, ox - 11, oy, '#fef08a', 3, 1);
      px(ctx, ox + 8, oy, '#fef08a', 3, 1);
      px(ctx, ox, oy - 6, '#ffffff', 1, 3);
    }

    // 10b. Foreground spell-weaving, two-hand fishing, or skilling offhand arm (drawn over chest/shoulder!)
    if (isForegroundMageCastArm) {
      drawBackArm(ctx, pose, shBX, shY, style, isBowHero, magicColor, effAimDeg, effAiming, isBackGearSheathed);
    }

    // 11. Front Weapon Arm + Weapon or Skilling Prop
    if (!pm.armBehind || isBackGearSheathed) {
      hand = drawFrontWeaponArm(ctx, pose, shFX, shY, style, isBowHero, swordBob, effAimDeg, cx, cy, effAiming, isBackGearSheathed);
      if (!isBackGearSheathed && !isFishing && !isPropSkilling) {
        drawWeapon(ctx, pose, hand.hx, hand.hy, cx, cy, eq.weapon, eq.ring, outlineColor, effAimDeg, effAiming);
      }
      if (isPropSkilling) {
        const skA = getSkillingHandAnchor(pose);
        drawSkillingProp(ctx, pose, hand.hx, hand.hy, Math.round(skA.offHx), Math.round(skA.offHy), outlineColor, eq.weapon);
      }
    }

    // 12. Bowman Foreground Drawing Arm (on top of bowstring so 360° draw, hold & release pop!)
    if (
      !isBackGearSheathed &&
      isBowHero &&
      (pose === 'bow_draw' || pose === 'bow_release' || pose === 'focus_stance' || (effAiming && effAimDeg !== null))
    ) {
      drawBowDrawingArmForeground(ctx, pose, cx, cy, style, effAimDeg);
    }

    // 13. Front Pauldron (+ symmetrical left pauldron on North view) capping shoulders cleanly!
    if (pm.isBackView) {
      drawPauldron(ctx, shBX - 3, shY - 2, style, true);
    }
    const frontPauldronX =
      isCleanSideProfile || pm.isFrontView || pm.isBackView ? shFX - 3 : shFX - 2;
    drawPauldron(ctx, frontPauldronX, shY - 2, style, true);

    // 13b. Back-view & 3/4-Back Sheathed Weapon/Tool & Heraldic Shield layered cleanly OVER the back!
    if (isRearBackPass) {
      if (isBackGearSheathed) {
        drawSheathedBackWeapon(ctx, pose, cx, cy, eq.weapon, outlineColor, effAimDeg);
      }
      drawOffhandShield(ctx, pose, cx, cy, eq.offhand, outlineColor, true, effAimDeg, isBackGearSheathed);
    }

    ctx.restore();
  });

  const outlined = applyPixelOutline(canvas, outlineColor);
  lruSetCanvas(characterSpriteCache, key, outlined, MAX_CHARACTER_CACHE);
  return outlined;
}

/**
 * Returns the standard 48x48 cropped center sprite for static UI cards, cutscenes, and town guards.
 */
export function getCharacterSprite(
  classId: ClassId,
  pose: CharacterPose = 'idle',
  equipped?: EquippedAppearance,
  cosmetics?: CharacterCosmetics,
  aimDeg: number | null = null,
  isAimingWeapon = true,
  weaponsSheathed = false
): HTMLCanvasElement {
  const eq = equipped ?? getShowcaseAppearance(classId);
  const effAimDeg: number | null = aimDeg !== null && !isNonDirectionalSpecialPose(pose) ? aimDeg : null;
  const effAiming = effAimDeg !== null ? isAimingWeapon : false;
  const key = `v20c|${classId}|${pose}|${effAimDeg ?? 'none'}|${effAiming ? 1 : 0}|${weaponsSheathed ? 1 : 0}|${eq.weapon ?? ''}|${eq.offhand ?? ''}|${eq.armor ?? ''}|${eq.helm ?? ''}|${eq.boots ?? ''}|${eq.ring ?? ''}|${eq.cape ?? ''}|${eq.gloves ?? ''}|${eq.amulet ?? ''}|${cosmetics?.hairStyle ?? ''}|${cosmetics?.hairColor ?? ''}|${cosmetics?.cloakTint ?? ''}`;
  const cached = characterPortraitCache.get(key);
  if (cached) {
    characterPortraitCache.delete(key);
    characterPortraitCache.set(key, cached);
    return cached;
  }

  const full = getFullCharacterSprite(classId, pose, equipped, cosmetics, aimDeg, isAimingWeapon, weaponsSheathed);
  const cropped = makeCanvas(CHARACTER_SPRITE_BODY_SIZE, CHARACTER_SPRITE_BODY_SIZE, (ctx) => {
    ctx.drawImage(
      full,
      CHARACTER_SPRITE_PAD,
      CHARACTER_SPRITE_PAD,
      CHARACTER_SPRITE_BODY_SIZE,
      CHARACTER_SPRITE_BODY_SIZE,
      0,
      0,
      CHARACTER_SPRITE_BODY_SIZE,
      CHARACTER_SPRITE_BODY_SIZE
    );
  });
  lruSetCanvas(characterPortraitCache, key, cropped, MAX_PORTRAIT_CACHE);
  return cropped;
}

const DEDICATED_HELM_VISUALS = new Set<string>([
  'iron_coif',
  'crown_of_embers',
  'pq_ribbon_cap',
  'slayer_helm',
  'vanguard_helm',
  'dune_sunhelm',
  'frostguard_helm',
  'caldera_obsidian_helm',
  'briarstalker_hood',
  'slayer_helm_imbued',
  'slayer_helm_obsidian',
  'oak_runecowl',
  'bronze_bulwark_helm',
  'cutthroat_bandana',
  'ashen_warhelm',
  'emberglass_diadem',
  'sanctuary_helm',
  'bronze_traveler_helm',
  'heartland_ward_helm',
  'starlight_sovereign_helm',
  'prospector_helm',
  'herbalist_hood',
  'archivist_spectacles',
  'iron_runecirclet',
  'starlight_spellcrown',
  'frontier_artisan_hood',
  'ironfang_vanguard_helm',
  'hexweave_hood',
  'timberland_stalker_cap',
  'siegebreaker_helm',
  'barrowbound_mask',
  'warlord_ironfang_crown',
  'starthread_novice_hat',
  'leysilk_scholar_hat',
  'astral_weaver_hat',
  'starlight_arcana_hat',
  'archmage_spire_hat',
  'meadowscout_hood',
  'thornwood_ranger_hood',
  'windrider_marksman_hood',
  'cinderstalker_hood',
  'valiant_bastion_helm',
  'catacomb_ruby_circlet',
  'vanguard_sentinel_helm',
  'cinderstep_hood',
  'foundry_artificer_visor',
  'slag_juggernaut_helm',
  'choir_emberweaver_crown',
  'citadel_siegelord_helm',
  'emberforged_sovereign_crown',
  'oasis_nomad_turban',
  'scarab_carapace_helm',
  'mirage_weaver_veil',
  'obelisk_warden_crown',
  'sandstorm_stalker_hood',
  'sunspire_archon_crown'
]);

const DEDICATED_BOOT_VISUALS = new Set<string>([
  'strider_boots',
  'vanguard_greaves',
  'dune_strider_boots',
  'frostguard_boots',
  'caldera_magma_greaves',
  'briarstalker_boots',
  'slime_spongy_boots',
  'wolf_stride_boots',
  'bronze_bulwark_greaves',
  'ashen_warboots',
  'bronze_traveler_boots',
  'heartland_ward_greaves',
  'mithril_ranger_sabatons',
  'boarhide_warboots',
  'wayfarer_stride_boots',
  'ironfang_vanguard_greaves',
  'timberland_stalker_treads',
  'barrowbound_greaves',
  'starthread_novice_slippers',
  'leysilk_scholar_slippers',
  'astral_weaver_boots',
  'archmage_spire_boots',
  'meadowscout_treads',
  'thornwood_ranger_boots',
  'windrider_marksman_boots',
  'cinderstalker_treads',
  'valiant_bastion_greaves',
  'frontier_tracker_boots',
  'vanguard_sentinel_greaves',
  'cinderstep_boots',
  'oasis_nomad_sandals',
  'scarab_carapace_greaves',
  'sandstorm_stalker_boots'
]);

const DEDICATED_GLOVE_VISUALS = new Set<string>([
  'starfall_training_gloves',
  'leather_bracers',
  'crypt_gauntlets',
  'astral_gloves',
  'woodsman_grips',
  'vanguard_gauntlets',
  'frostguard_gauntlets',
  'caldera_cinder_gauntlets',
  'dune_gauntlets',
  'boarhide_bracers',
  'oak_rune_wraps',
  'wolf_fang_gloves',
  'cutthroat_gloves',
  'sanctuary_gauntlets',
  'smelter_gauntlets',
  'runescribe_gloves',
  'bakers_hearth_mitts',
  'carved_oak_war_grip',
  'heartwood_master_grip',
  'bronze_archer_bracers',
  'wolfhide_gauntlets',
  'hexweave_grasp',
  'siegebreaker_gauntlets',
  'leysilk_scholar_gloves',
  'astral_weaver_wraps',
  'archmage_spire_gloves',
  'thornwood_ranger_bracers',
  'windrider_marksman_bracers',
  'valiant_bastion_gauntlets',
  'barrow_silk_gloves',
  'foundry_artificer_gloves',
  'slag_juggernaut_gauntlets',
  'caravan_outrider_gloves',
  'mirage_weaver_wrists',
  'sunspire_templar_gauntlets'
]);

const CORE_ARMOR_VISUALS = new Set<string>([
  'squire_hauberk',
  'initiate_robe',
  'scout_jerkin',
  'warden_plate',
  'caldera_obsidian_plate'
]);

/** Returns true when a wearable item template has a bespoke native 48px visual in characterSprites. */
export function hasDedicatedGearVisual(
  slot: 'armor' | 'helm' | 'cape' | 'boots' | 'gloves',
  templateId: string
): boolean {
  if (slot === 'armor') {
    return CORE_ARMOR_VISUALS.has(templateId) || Boolean(ARMOR_VISUAL_SPECS[templateId]) || isCalderaArmor(templateId);
  }
  if (slot === 'helm') return DEDICATED_HELM_VISUALS.has(templateId);
  if (slot === 'cape') return Boolean(CAPE_VISUAL_PALETTES[templateId]);
  if (slot === 'boots') return DEDICATED_BOOT_VISUALS.has(templateId);
  if (slot === 'gloves') return DEDICATED_GLOVE_VISUALS.has(templateId);
  return false;
}

