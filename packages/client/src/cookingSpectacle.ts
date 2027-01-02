import {
  getCookingStationTier,
  isGrandKitchenNode,
  isIndoorCookingStation,
  type CookingStationTier
} from '@lutik/shared';
import type { CharacterPose } from './characterSprites';

export type CookingSpectacleStage =
  | 'prep_setup'
  | 'load_logs'
  | 'prep_chop'
  | 'prep_slice'
  | 'hearth_smoke'
  | 'oven_fire'
  | 'skillet_baste'
  | 'spice_dust'
  | 'cauldron_stir'
  | 'flambe_sear'
  | 'serve_reveal';

export type KitchenWorkstationSlot = 'prep' | 'hearth' | 'range' | 'plate';

export interface DishSpectacleAct {
  stage: CookingSpectacleStage;
  /** Which physical workstation the hero walks to for this act */
  station: KitchenWorkstationSlot;
  /** Normalized cumulative end point (0..1) of this act; last act ends at 1.0 */
  endFrac: number;
  /** Rhythmic cadence in ms between pose frames / audio beats */
  beatMs: number;
  /** Status template for slim HUD pill ({dish} is replaced by dish name) */
  pillTemplate: string;
  /** Bold pixel callout floating over the hero/kitchen at climax beats */
  callout: string;
  /** Compact badge prefix shown on the slim HUD pill */
  badgeLabel: string;
}

export interface DishSpectacleProfile {
  styleId: string;
  /** 4 dish-accurate pixel colors for diced ingredients, basting droplets, or stew bubbles */
  ingredientColors: [string, string, string, string];
  /** 4-tone flame/heat palette [outer, mid, inner, core] */
  flameColors: [string, string, string, string];
  /** Primary rising aroma/smoke color */
  steamColor: string;
  /** Callout & sparkle highlight accent */
  accentColor: string;
  /** Ordered sequence of acts unique to this dish or culinary category */
  acts: DishSpectacleAct[];
}

export interface CookingSpectacleFrame {
  dishId: string | null;
  styleId: string;
  stage: CookingSpectacleStage;
  station: KitchenWorkstationSlot;
  stationTier: CookingStationTier;
  isIndoorKitchen: boolean;
  totalProgress: number; // 0..1 across entire cooking spectacle
  stageProgress: number; // 0..1 within current act
  pose: CharacterPose;
  /** Target workstation position relative to station tile (node.x, node.y) in tiles! */
  stationOffsetX: number;
  stationOffsetY: number;
  /** Which horizontal direction the chef faces at this sub-station */
  facingLeft: boolean;
  /** Dynamic act-specific status text for the slim bottom pill */
  pillText: string;
  /** Compact act badge for the slim bottom pill */
  badgeLabel: string;
  /** Crisp beat callout label for the current culinary act */
  beatCallout: string;
  /** Beat index within rhythmic acts so audio triggers once per crisp beat */
  chopBeatIndex: number;
  /** Dish-accurate color palettes for particles, flames & steam */
  ingredientColors: [string, string, string, string];
  flameColors: [string, string, string, string];
  steamColor: string;
  accentColor: string;
}

const DEFAULT_COOK_SPECTACLE_MS = 7600;

export { isGrandKitchenNode };

/**
 * Maps a semantic culinary workstation ('prep' | 'hearth' | 'range' | 'plate') to crisp
 * tile-space offsets relative to the cooking station (node.x, node.y), standing cleanly
 * ON the front hearth apron or walk-around indoor tavern kitchen aisle (zero overlapping!).
 */
export function getKitchenWorkstationOffset(
  station: KitchenWorkstationSlot,
  nodeId?: string | null,
  tierId?: string | null
): { x: number; y: number; facingLeft: boolean } {
  const tier = getCookingStationTier(nodeId, tierId);
  const indoor = isIndoorCookingStation(nodeId, tierId);

  if (indoor) {
    // Indoor Grand Tavern / Guild Master Kitchen:
    // West Butcher Island board (-1.72t) -> Central Brick Firebox (+0.41t) -> East Copper Cauldron (+1.54t) -> Plating Ledge (+0.91t)!
    switch (station) {
      case 'prep':
        return { x: -2.18, y: 0.08, facingLeft: false };
      case 'hearth':
        return { x: -0.09, y: 0.1, facingLeft: false };
      case 'range':
        return { x: 1.06, y: 0.08, facingLeft: false };
      case 'plate':
        return { x: 0.42, y: 0.14, facingLeft: false };
    }
  }

  if (tier === 1) {
    // Tier 1 Wilderness Campfire Pit:
    // Dedicated Campfire Chopping Block (-0.62t) -> Roaring Fire Ring (0.0t) -> Front Camp Reveal!
    switch (station) {
      case 'prep':
        return { x: -1.06, y: 0.1, facingLeft: false };
      case 'hearth':
        return { x: -0.48, y: 0.1, facingLeft: false };
      case 'range':
        return { x: -0.46, y: 0.1, facingLeft: false };
      case 'plate':
        return { x: -0.26, y: 0.16, facingLeft: false };
    }
  }

  if (tier === 4) {
    // Tier 4 Starlight Master Kitchen (72x48): flush against Left Maple Cutting Board (-0.55t), Brick Firebox (+0.41t), and Plating Ledge (+0.91t)
    switch (station) {
      case 'prep':
        return { x: -1.02, y: 0.08, facingLeft: false };
      case 'hearth':
        return { x: -0.09, y: 0.1, facingLeft: false };
      case 'range':
        return { x: -0.05, y: 0.12, facingLeft: false };
      case 'plate':
        return { x: 0.42, y: 0.14, facingLeft: false };
    }
  }

  // Tier 2 Outdoor Brick Hearth Kitchen (72x48 Grand or 54x44 Compact Field with Side Serving Shelf at +0.94t):
  // Left Maple Cutting Board -> Brick Oven Firebox -> Hearth Sill Range -> Plating Ledge!
  const compact = Boolean(nodeId && !isGrandKitchenNode(nodeId));
  switch (station) {
    case 'prep':
      return { x: compact ? -0.94 : -1.02, y: 0.08, facingLeft: false };
    case 'hearth':
      return { x: compact ? -0.14 : -0.09, y: 0.1, facingLeft: false };
    case 'range':
      return { x: compact ? -0.1 : -0.05, y: 0.12, facingLeft: false };
    case 'plate':
      return { x: compact ? 0.44 : 0.42, y: 0.14, facingLeft: false };
  }
}

/**
 * Maps a cooked dish template ID back to its raw catch/ingredient sprite so the cutting board displays
 * the real raw fish during prep/chopping before transforming into the cooked platter at plating!
 */
export function getRawPrepSpriteId(dishId?: string | null): string | null {
  if (!dishId) return null;
  switch (dishId) {
    case 'grilled_perch':
    case 'angler_herb_skewer':
      return 'raw_perch';
    case 'seared_trout':
    case 'woodsmans_fish_chowder':
      return 'raw_trout';
    case 'boar_roast_platter':
      return 'wild_boar_haunch';
    case 'smoked_bass':
      return 'raw_bass';
    case 'golden_carp_feast':
    case 'heartland_banquet':
      return 'raw_golden_carp';
    case 'moonfin_fillet':
      return 'raw_moonfin';
    case 'spiced_oasis_koi':
      return 'raw_oasis_koi';
    case 'glacial_stew':
      return 'raw_glacial_eel';
    case 'cinderfish_feast':
      return 'raw_cinderfish';
    case 'hearth_omelette':
      return 'ranch_egg';
    case 'sunberry_tart':
      return 'sunberry_cluster';
    case 'hearty_ranch_stew':
      return 'savory_ranch_provisions';
    case 'honey_glazed_roast':
      return 'prime_ranch_cut';
    case 'starlight_feast_platter':
      return 'royal_ranch_feast_box';
    case 'golden_wheat_flatbread':
      return 'golden_wheat';
    case 'pine_smoked_perch':
      return 'raw_perch';
    case 'sunberry_hearth_galette':
      return 'sunberry_cluster';
    case 'sweet_milk_berry_custard':
      return 'fresh_milk';
    case 'hunters_boar_egg_skillet':
      return 'wild_boar_haunch';
    case 'mirrorlake_trout_pie':
      return 'raw_trout';
    case 'shepherds_moonpetal_stew':
      return 'savory_ranch_provisions';
    case 'valenhold_anchor_loaf':
      return 'golden_wheat';
    default:
      return dishId;
  }
}

/**
 * Bespoke Per-Dish Culinary Choreographies!
 * Every dish follows a natural, readable chef workflow:
 *   Walk to Prep Counter -> Walk to Hearth & Load Logs to Fire Up -> Prep/Slice/Season -> Cook/Smoke/Baste/Stir/Flambé -> Plate & Reveal!
 * Big high-stat Tier 3 & Tier 4 dishes scale up with richer multi-station techniques & grander finales!
 */
export const DISH_SPECTACLE_PROFILES: Record<string, DishSpectacleProfile> = {
  // 1. Lv.1 Grilled Silver Perch (Tier 1 • 4.8s): Set Catch -> Load Oak Logs -> Cleaver Fillet -> Skillet Grill Flip -> Plate!
  grilled_perch: {
    styleId: 'grill_perch',
    ingredientColors: ['#e0f2fe', '#94a3b8', '#22c55e', '#fde047'],
    flameColors: ['#dc2626', '#f97316', '#facc15', '#fef9c3'],
    steamColor: '#f5f5f4',
    accentColor: '#fde047',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.13, beatMs: 9999, pillTemplate: 'Setting out {dish}', callout: 'PREP!', badgeLabel: 'Prep' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.35, beatMs: 260, pillTemplate: 'Loading oak logs into hearth!', callout: 'FIRE UP!', badgeLabel: 'Hearth' },
      { stage: 'prep_chop', station: 'prep', endFrac: 0.59, beatMs: 170, pillTemplate: 'Filleting {dish}', callout: 'CHOP!', badgeLabel: 'Prep' },
      { stage: 'flambe_sear', station: 'range', endFrac: 0.85, beatMs: 245, pillTemplate: 'Grilling {dish}!', callout: 'SIZZLE!', badgeLabel: 'Grill' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Plating {dish}!', callout: 'SERVED!', badgeLabel: 'Plating' }
    ]
  },

  // 2. Lv.2 Seared Brook Trout (Tier 1 • 5.2s): Set Catch -> Load Oak Logs -> Herb Mince -> Copper Skillet Butter-Basting -> Plate!
  seared_trout: {
    styleId: 'pan_sear_trout',
    ingredientColors: ['#fb7185', '#4ade80', '#fde047', '#fef3c7'],
    flameColors: ['#ea580c', '#f59e0b', '#fde047', '#ffffff'],
    steamColor: '#fef9c3',
    accentColor: '#fb7185',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.12, beatMs: 9999, pillTemplate: 'Setting out {dish}', callout: 'PREP!', badgeLabel: 'Prep' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.32, beatMs: 255, pillTemplate: 'Kindling oak hearth!', callout: 'KINDLE!', badgeLabel: 'Hearth' },
      { stage: 'prep_chop', station: 'prep', endFrac: 0.54, beatMs: 160, pillTemplate: 'Mincing herbs for {dish}', callout: 'MINCE!', badgeLabel: 'Prep' },
      { stage: 'skillet_baste', station: 'range', endFrac: 0.85, beatMs: 230, pillTemplate: 'Butter-basting {dish}!', callout: 'BASTE!', badgeLabel: 'Baste' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Plating {dish}!', callout: 'DELICIOUS!', badgeLabel: 'Plating' }
    ]
  },

  // 2b. Lv.2 Herb-Seared Perch Skewer (Tier 1 • 5.6s): Set Perch & Sunleaf -> Kindle Oak -> Skewer & Chop -> Sunleaf Spice Dust -> Flame Sear -> Serve!
  angler_herb_skewer: {
    styleId: 'herb_skewer_perch',
    ingredientColors: ['#86efac', '#e0f2fe', '#4ade80', '#fde047'],
    flameColors: ['#ea580c', '#f59e0b', '#fde047', '#dcfce7'],
    steamColor: '#dcfce7',
    accentColor: '#4ade80',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.11, beatMs: 9999, pillTemplate: 'Skewering {dish}', callout: 'SKEWER!', badgeLabel: 'Prep' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.29, beatMs: 255, pillTemplate: 'Firing oak embers!', callout: 'KINDLE!', badgeLabel: 'Hearth' },
      { stage: 'prep_chop', station: 'prep', endFrac: 0.49, beatMs: 165, pillTemplate: 'Chopping sunleaf herbs', callout: 'HERB CHOP!', badgeLabel: 'Prep' },
      { stage: 'spice_dust', station: 'range', endFrac: 0.67, beatMs: 185, pillTemplate: 'Seasoning {dish} with Sunleaf!', callout: 'SEASON!', badgeLabel: 'Season' },
      { stage: 'flambe_sear', station: 'hearth', endFrac: 0.87, beatMs: 225, pillTemplate: 'Flame-searing {dish}!', callout: 'SEAR!', badgeLabel: 'Grill' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Plating {dish}!', callout: 'ZESTY!', badgeLabel: 'Plating' }
    ]
  },

  // 3. Lv.3 Hearth-Smoked Bass (Tier 2 • 6.4s): Set Catch -> Load Birch Logs -> Score Fillets -> Bellows Birch Smoke -> Honey Glaze -> Plate!
  smoked_bass: {
    styleId: 'hearth_smoke_bass',
    ingredientColors: ['#34d399', '#cbd5e1', '#d97706', '#fef08a'],
    flameColors: ['#b45309', '#f59e0b', '#fcd34d', '#e2e8f0'],
    steamColor: '#cbd5e1',
    accentColor: '#34d399',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.1, beatMs: 9999, pillTemplate: 'Setting out {dish}', callout: 'PREP!', badgeLabel: 'Prep' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.27, beatMs: 260, pillTemplate: 'Stacking birch logs!', callout: 'FIRE UP!', badgeLabel: 'Hearth' },
      { stage: 'prep_slice', station: 'prep', endFrac: 0.45, beatMs: 195, pillTemplate: 'Scoring {dish} fillets', callout: 'SCORE!', badgeLabel: 'Carve' },
      { stage: 'hearth_smoke', station: 'hearth', endFrac: 0.69, beatMs: 260, pillTemplate: 'Birch-smoking {dish}!', callout: 'WHOOSH!', badgeLabel: 'Smoker' },
      { stage: 'skillet_baste', station: 'range', endFrac: 0.87, beatMs: 230, pillTemplate: 'Glazing {dish}!', callout: 'SMOKED!', badgeLabel: 'Glaze' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Plating {dish}!', callout: 'SAVORY!', badgeLabel: 'Plating' }
    ]
  },

  // 3b. Lv.3 Hearty Boar Roast (Tier 2 • 7.2s): Set Boar Haunch -> Load Oak Logs -> Carve & Score -> Brick-Oven Roast -> Herb-Butter Baste -> Savory Platter!
  boar_roast_platter: {
    styleId: 'hearth_roast_boar',
    ingredientColors: ['#dc2626', '#b45309', '#4ade80', '#fde047'],
    flameColors: ['#991b1b', '#ea580c', '#f59e0b', '#fef08a'],
    steamColor: '#fed7aa',
    accentColor: '#fb923c',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.1, beatMs: 9999, pillTemplate: 'Setting out {dish}', callout: 'PREP!', badgeLabel: 'Prep' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.26, beatMs: 255, pillTemplate: 'Stoking oak roasting pit!', callout: 'FIRE UP!', badgeLabel: 'Hearth' },
      { stage: 'prep_slice', station: 'prep', endFrac: 0.45, beatMs: 185, pillTemplate: 'Scoring wild boar haunch', callout: 'CARVE!', badgeLabel: 'Carve' },
      { stage: 'oven_fire', station: 'hearth', endFrac: 0.68, beatMs: 9999, pillTemplate: 'Slow-roasting {dish}!', callout: 'ROAST!', badgeLabel: 'Oven' },
      { stage: 'skillet_baste', station: 'range', endFrac: 0.87, beatMs: 225, pillTemplate: 'Sunleaf-basting {dish}!', callout: 'BASTE!', badgeLabel: 'Baste' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Serving {dish}!', callout: 'HEARTY ROAST!', badgeLabel: 'Plating' }
    ]
  },

  // 4. Lv.4 Golden Carp Feast (Tier 2 • 7.0s): Set Catch -> Load Birch Logs -> Stuff Carp -> Brick-Oven Roast -> Gold Glaze -> Banquet Reveal!
  golden_carp_feast: {
    styleId: 'oven_roast_carp',
    ingredientColors: ['#facc15', '#fde047', '#22c55e', '#fb923c'],
    flameColors: ['#ea580c', '#f59e0b', '#facc15', '#fef9c3'],
    steamColor: '#fef08a',
    accentColor: '#facc15',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.1, beatMs: 9999, pillTemplate: 'Setting out {dish}', callout: 'PREP!', badgeLabel: 'Prep' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.27, beatMs: 260, pillTemplate: 'Firing oven with birch!', callout: 'FIRE UP!', badgeLabel: 'Hearth' },
      { stage: 'prep_chop', station: 'prep', endFrac: 0.46, beatMs: 170, pillTemplate: 'Stuffing {dish}', callout: 'STUFF!', badgeLabel: 'Prep' },
      { stage: 'oven_fire', station: 'hearth', endFrac: 0.68, beatMs: 9999, pillTemplate: 'Brick-oven roasting {dish}!', callout: 'ROAST!', badgeLabel: 'Oven' },
      { stage: 'skillet_baste', station: 'range', endFrac: 0.87, beatMs: 225, pillTemplate: 'Golden-glazing {dish}!', callout: 'GLAZED!', badgeLabel: 'Glaze' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Presenting {dish}!', callout: 'ROYAL FEAST!', badgeLabel: 'Banquet' }
    ]
  },

  // 5. Lv.5 Moonfin Hunter Fillet (Tier 3 Indoor Kitchen • 7.4s): Set Catch -> Load Willow Embers -> Sashimi Slicing -> Lunar Citrus Zest -> Cyan-Violet Torch -> Banquet Pass!
  moonfin_fillet: {
    styleId: 'sashimi_moonfin',
    ingredientColors: ['#38bdf8', '#818cf8', '#e0f2fe', '#c084fc'],
    flameColors: ['#6366f1', '#38bdf8', '#a5f3fc', '#ffffff'],
    steamColor: '#bae6fd',
    accentColor: '#38bdf8',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.1, beatMs: 9999, pillTemplate: 'Laying out {dish}', callout: 'PREP!', badgeLabel: 'Prep' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.26, beatMs: 260, pillTemplate: 'Kindling willow embers!', callout: 'KINDLE!', badgeLabel: 'Hearth' },
      { stage: 'prep_slice', station: 'prep', endFrac: 0.5, beatMs: 155, pillTemplate: 'Sashimi-slicing {dish}!', callout: 'SLICE!', badgeLabel: 'Sashimi' },
      { stage: 'spice_dust', station: 'range', endFrac: 0.7, beatMs: 190, pillTemplate: 'Lunar-zesting {dish}', callout: 'ZEST!', badgeLabel: 'Season' },
      { stage: 'flambe_sear', station: 'hearth', endFrac: 0.87, beatMs: 250, pillTemplate: 'Torch-searing {dish}!', callout: 'TORCH!', badgeLabel: 'Torch' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Plating {dish}!', callout: 'PRISTINE!', badgeLabel: 'Plating' }
    ]
  },

  // 5b. Lv.5 Woodsman's Fish Chowder (Tier 2 • 8.6s): Set Ingredients -> Stack Birch Logs -> Dice Trout & Herbs -> Hearth Boil -> Velvety Cauldron Stir -> Moonpetal Garnish -> Ladle!
  woodsmans_fish_chowder: {
    styleId: 'cauldron_chowder_woodsman',
    ingredientColors: ['#fef3c7', '#fb7185', '#7dd3fc', '#4ade80'],
    flameColors: ['#ea580c', '#f59e0b', '#7dd3fc', '#fef9c3'],
    steamColor: '#e0f2fe',
    accentColor: '#38bdf8',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.09, beatMs: 9999, pillTemplate: 'Preparing {dish}', callout: 'PREP!', badgeLabel: 'Prep' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.24, beatMs: 260, pillTemplate: 'Stacking birch logs!', callout: 'KINDLE!', badgeLabel: 'Hearth' },
      { stage: 'prep_chop', station: 'prep', endFrac: 0.42, beatMs: 165, pillTemplate: 'Dicing trout & moonpetal', callout: 'CHOP!', badgeLabel: 'Prep' },
      { stage: 'oven_fire', station: 'hearth', endFrac: 0.57, beatMs: 9999, pillTemplate: 'Heating chowder broth!', callout: 'SIMMER!', badgeLabel: 'Hearth' },
      { stage: 'cauldron_stir', station: 'range', endFrac: 0.78, beatMs: 250, pillTemplate: 'Thickening {dish}', callout: 'STIR!', badgeLabel: 'Cauldron' },
      { stage: 'spice_dust', station: 'range', endFrac: 0.89, beatMs: 190, pillTemplate: 'Moonpetal-leaf garnish!', callout: 'AROMA!', badgeLabel: 'Season' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Ladling {dish}!', callout: 'TRAILBLAZER!', badgeLabel: 'Plating' }
    ]
  },

  // 6. Lv.6 Spiced Oasis Koi (Tier 3 Indoor Kitchen • 7.8s): Set Catch -> Load Willow Logs -> Dice Chilies -> Saffron Spice Rain -> Triple Wok Flambé -> Banquet Pass!
  spiced_oasis_koi: {
    styleId: 'wok_spice_koi',
    ingredientColors: ['#f97316', '#ef4444', '#facc15', '#22c55e'],
    flameColors: ['#dc2626', '#f97316', '#facc15', '#ffffff'],
    steamColor: '#fed7aa',
    accentColor: '#f97316',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.1, beatMs: 9999, pillTemplate: 'Setting out {dish}', callout: 'PREP!', badgeLabel: 'Prep' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.26, beatMs: 260, pillTemplate: 'Firing wok hearth!', callout: 'FIRE UP!', badgeLabel: 'Hearth' },
      { stage: 'prep_chop', station: 'prep', endFrac: 0.45, beatMs: 155, pillTemplate: 'Dicing chilies for {dish}', callout: 'DICE!', badgeLabel: 'Prep' },
      { stage: 'spice_dust', station: 'range', endFrac: 0.65, beatMs: 185, pillTemplate: 'Dusting saffron on {dish}!', callout: 'SPICE!', badgeLabel: 'Spice' },
      { stage: 'flambe_sear', station: 'hearth', endFrac: 0.87, beatMs: 215, pillTemplate: 'Wok-flambéing {dish}!', callout: 'FLAMBÉ!', badgeLabel: 'Wok' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Plating {dish}!', callout: 'SPICY!', badgeLabel: 'Plating' }
    ]
  },

  // 6b. Lv.7 Heartland Feast Banquet (Tier 3 Indoor Tavern Kitchen • 11.2s): Set Carp & Boar -> Stoke Birch -> Precision Carve -> Oven Roast -> Golden Glaze -> Moonpetal Spice -> Grand Banquet!
  heartland_banquet: {
    styleId: 'grand_banquet_heartland',
    ingredientColors: ['#facc15', '#dc2626', '#4ade80', '#7dd3fc'],
    flameColors: ['#b45309', '#f59e0b', '#facc15', '#fef9c3'],
    steamColor: '#fef08a',
    accentColor: '#facc15',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.08, beatMs: 9999, pillTemplate: 'Laying out {dish}', callout: 'BANQUET!', badgeLabel: 'Prep' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.21, beatMs: 250, pillTemplate: 'Stoking tavern hearth!', callout: 'FIRE UP!', badgeLabel: 'Hearth' },
      { stage: 'prep_slice', station: 'prep', endFrac: 0.38, beatMs: 165, pillTemplate: 'Carving boar & golden carp!', callout: 'CARVE!', badgeLabel: 'Carve' },
      { stage: 'oven_fire', station: 'hearth', endFrac: 0.56, beatMs: 9999, pillTemplate: 'Roasting {dish} in brick oven!', callout: 'ROAST!', badgeLabel: 'Oven' },
      { stage: 'skillet_baste', station: 'range', endFrac: 0.73, beatMs: 215, pillTemplate: 'Glazing {dish} platter!', callout: 'GLAZE!', badgeLabel: 'Baste' },
      { stage: 'spice_dust', station: 'range', endFrac: 0.87, beatMs: 185, pillTemplate: 'Crowning with moonpetal herbs!', callout: 'FINISHING!', badgeLabel: 'Season' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Presenting {dish}!', callout: 'GRAND FEAST!', badgeLabel: 'Banquet' }
    ]
  },

  // 7. Lv.7 Starlight Salmon Stew (Tier 4 Master Kitchen • 8.6s): Set Catch -> Load Elderwood -> Cube Salmon & Roots -> Hearth Boil -> Copper Cauldron Stir -> Spice Garnish -> Reveal!
  starlight_salmon_stew: {
    styleId: 'cauldron_stew_salmon',
    ingredientColors: ['#fb7185', '#c084fc', '#fb923c', '#fde047'],
    flameColors: ['#9333ea', '#c084fc', '#f472b6', '#fef9c3'],
    steamColor: '#e9d5ff',
    accentColor: '#c084fc',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.09, beatMs: 9999, pillTemplate: 'Setting out {dish}', callout: 'PREP!', badgeLabel: 'Prep' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.24, beatMs: 260, pillTemplate: 'Loading elderwood logs!', callout: 'KINDLE!', badgeLabel: 'Hearth' },
      { stage: 'prep_chop', station: 'prep', endFrac: 0.41, beatMs: 170, pillTemplate: 'Cubing roots for {dish}', callout: 'CHOP!', badgeLabel: 'Prep' },
      { stage: 'oven_fire', station: 'hearth', endFrac: 0.57, beatMs: 9999, pillTemplate: 'Bringing hearth to boil!', callout: 'SIMMER!', badgeLabel: 'Hearth' },
      { stage: 'cauldron_stir', station: 'range', endFrac: 0.79, beatMs: 265, pillTemplate: 'Simmering {dish}', callout: 'BUBBLE!', badgeLabel: 'Cauldron' },
      { stage: 'spice_dust', station: 'range', endFrac: 0.89, beatMs: 190, pillTemplate: 'Starlight-herb garnish!', callout: 'GARNISH!', badgeLabel: 'Season' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Ladling {dish}!', callout: 'HEARTY!', badgeLabel: 'Banquet' }
    ]
  },

  // 8. Lv.9 Caldera Cinderfish Feast (Tier 4 Master Kitchen • 9.2s): Set Catch -> Load Ashen Logs -> Bellows Stoke -> Precision Carve -> Caldera INFERNO -> Magma Flambé -> LEGENDARY Banquet!
  cinderfish_feast: {
    styleId: 'volcanic_cinderfish',
    ingredientColors: ['#f97316', '#dc2626', '#fde047', '#ffffff'],
    flameColors: ['#b91c1c', '#ef4444', '#f97316', '#ffffff'],
    steamColor: '#fca5a5',
    accentColor: '#fb923c',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.08, beatMs: 9999, pillTemplate: 'Setting out {dish}', callout: 'PREP!', badgeLabel: 'Prep' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.22, beatMs: 250, pillTemplate: 'Loading ashen ironwood!', callout: 'IGNITE!', badgeLabel: 'Hearth' },
      { stage: 'hearth_smoke', station: 'hearth', endFrac: 0.37, beatMs: 230, pillTemplate: 'Stoking caldera coals!', callout: 'STOKED!', badgeLabel: 'Bellows' },
      { stage: 'prep_slice', station: 'prep', endFrac: 0.52, beatMs: 165, pillTemplate: 'Carving {dish}', callout: 'CARVE!', badgeLabel: 'Carve' },
      { stage: 'oven_fire', station: 'hearth', endFrac: 0.7, beatMs: 9999, pillTemplate: 'Blasting volcanic oven!', callout: 'INFERNO!', badgeLabel: 'Inferno' },
      { stage: 'flambe_sear', station: 'range', endFrac: 0.88, beatMs: 205, pillTemplate: 'Magma-flambéing {dish}!', callout: 'BLAZE!', badgeLabel: 'Flambé' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Crowning {dish}!', callout: 'LEGENDARY!', badgeLabel: 'Banquet' }
    ]
  },

  // Wave 2 Farm & Ranch Gourmet Dishes
  hearth_omelette: {
    styleId: 'farm_omelette',
    ingredientColors: ['#fef08a', '#facc15', '#22c55e', '#ffffff'],
    flameColors: ['#ea580c', '#f59e0b', '#fde047', '#fef9c3'],
    steamColor: '#fef9c3',
    accentColor: '#facc15',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.14, beatMs: 9999, pillTemplate: 'Cracking fresh eggs for {dish}', callout: 'CRACK!', badgeLabel: 'Prep' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.34, beatMs: 260, pillTemplate: 'Warming cast-iron skillet!', callout: 'HEAT!', badgeLabel: 'Hearth' },
      { stage: 'prep_chop', station: 'prep', endFrac: 0.56, beatMs: 170, pillTemplate: 'Whisking wheat & herbs!', callout: 'WHISK!', badgeLabel: 'Prep' },
      { stage: 'skillet_baste', station: 'range', endFrac: 0.85, beatMs: 230, pillTemplate: 'Folding fluffy {dish}!', callout: 'FOLD!', badgeLabel: 'Skillet' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Serving {dish}!', callout: 'GOLDEN!', badgeLabel: 'Plating' }
    ]
  },

  sunberry_tart: {
    styleId: 'orchard_tart',
    ingredientColors: ['#fb7185', '#f43f5e', '#facc15', '#fef3c7'],
    flameColors: ['#d97706', '#f59e0b', '#fde047', '#fffbeb'],
    steamColor: '#ffe4e6',
    accentColor: '#fb7185',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.12, beatMs: 9999, pillTemplate: 'Rolling wheat crust for {dish}', callout: 'DOUGH!', badgeLabel: 'Bake' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.3, beatMs: 260, pillTemplate: 'Preheating hearth oven!', callout: 'FIRE UP!', badgeLabel: 'Hearth' },
      { stage: 'prep_chop', station: 'prep', endFrac: 0.5, beatMs: 180, pillTemplate: 'Glazing berries & cream!', callout: 'GLAZE!', badgeLabel: 'Prep' },
      { stage: 'oven_fire', station: 'hearth', endFrac: 0.76, beatMs: 9999, pillTemplate: 'Baking golden {dish}!', callout: 'BAKE!', badgeLabel: 'Oven' },
      { stage: 'spice_dust', station: 'range', endFrac: 0.88, beatMs: 190, pillTemplate: 'Dusting sweet sugar!', callout: 'SWEET!', badgeLabel: 'Finish' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Plating {dish}!', callout: 'BAKED!', badgeLabel: 'Plating' }
    ]
  },

  hearty_ranch_stew: {
    styleId: 'ranch_kettle_stew',
    ingredientColors: ['#ea580c', '#fb923c', '#f8fafc', '#22c55e'],
    flameColors: ['#dc2626', '#f97316', '#facc15', '#fef9c3'],
    steamColor: '#fed7aa',
    accentColor: '#fb923c',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.11, beatMs: 9999, pillTemplate: 'Setting ranch provisions for {dish}', callout: 'PREP!', badgeLabel: 'Prep' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.27, beatMs: 260, pillTemplate: 'Kindling hearth kettle!', callout: 'FIRE UP!', badgeLabel: 'Hearth' },
      { stage: 'prep_chop', station: 'prep', endFrac: 0.48, beatMs: 175, pillTemplate: 'Dicing sweetroot tubers!', callout: 'CHOP!', badgeLabel: 'Prep' },
      { stage: 'cauldron_stir', station: 'range', endFrac: 0.82, beatMs: 260, pillTemplate: 'Slow-simmering {dish}!', callout: 'SIMMER!', badgeLabel: 'Kettle' },
      { stage: 'spice_dust', station: 'range', endFrac: 0.91, beatMs: 190, pillTemplate: 'Swirling fresh dairy cream!', callout: 'CREAMY!', badgeLabel: 'Season' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Ladling {dish}!', callout: 'HEARTY!', badgeLabel: 'Plating' }
    ]
  },

  honey_glazed_roast: {
    styleId: 'honey_glaze_roast',
    ingredientColors: ['#b91c1c', '#f59e0b', '#fef08a', '#fb923c'],
    flameColors: ['#dc2626', '#f97316', '#fbbf24', '#fef9c3'],
    steamColor: '#fef08a',
    accentColor: '#f59e0b',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.1, beatMs: 9999, pillTemplate: 'Trussing prime roast for {dish}', callout: 'PREP!', badgeLabel: 'Prep' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.25, beatMs: 255, pillTemplate: 'Firing tavern roaster!', callout: 'STOKE!', badgeLabel: 'Hearth' },
      { stage: 'prep_slice', station: 'prep', endFrac: 0.43, beatMs: 185, pillTemplate: 'Scoring roast & sweetroot!', callout: 'SCORE!', badgeLabel: 'Carve' },
      { stage: 'oven_fire', station: 'hearth', endFrac: 0.66, beatMs: 9999, pillTemplate: 'Roasting {dish}!', callout: 'ROAST!', badgeLabel: 'Oven' },
      { stage: 'skillet_baste', station: 'range', endFrac: 0.87, beatMs: 225, pillTemplate: 'Lacquering wildflower honey!', callout: 'GLAZE!', badgeLabel: 'Baste' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Presenting {dish}!', callout: 'SAVORY!', badgeLabel: 'Banquet' }
    ]
  },

  starlight_feast_platter: {
    styleId: 'starlight_harvest_banquet',
    ingredientColors: ['#c084fc', '#67e8f9', '#facc15', '#ffffff'],
    flameColors: ['#7e22ce', '#a855f7', '#38bdf8', '#fef08a'],
    steamColor: '#e9d5ff',
    accentColor: '#c084fc',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.08, beatMs: 9999, pillTemplate: 'Unpacking royal hamper for {dish}', callout: 'BANQUET!', badgeLabel: 'Prep' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.22, beatMs: 250, pillTemplate: 'Igniting master hearth!', callout: 'KINDLE!', badgeLabel: 'Hearth' },
      { stage: 'prep_slice', station: 'prep', endFrac: 0.39, beatMs: 170, pillTemplate: 'Arranging starlight lotus!', callout: 'CARVE!', badgeLabel: 'Prep' },
      { stage: 'oven_fire', station: 'hearth', endFrac: 0.58, beatMs: 9999, pillTemplate: 'Slow-roasting royal centerpiece!', callout: 'ROAST!', badgeLabel: 'Oven' },
      { stage: 'skillet_baste', station: 'range', endFrac: 0.76, beatMs: 220, pillTemplate: 'Honey-glazing {dish}!', callout: 'SHIMMER!', badgeLabel: 'Glaze' },
      { stage: 'spice_dust', station: 'range', endFrac: 0.89, beatMs: 185, pillTemplate: 'Crowning with lotus petals!', callout: 'RADIANT!', badgeLabel: 'Garnish' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Serving {dish}!', callout: 'SOVEREIGN!', badgeLabel: 'Banquet' }
    ]
  },

  // === Era 1 Homestead Buff Meals (8 Bespoke Culinary Choreographies) ===
  golden_wheat_flatbread: {
    styleId: 'flatbread_hearth',
    ingredientColors: ['#fef08a', '#f59e0b', '#fef9c3', '#d97706'],
    flameColors: ['#ea580c', '#f59e0b', '#fde047', '#fef9c3'],
    steamColor: '#fef9c3',
    accentColor: '#facc15',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.12, beatMs: 9999, pillTemplate: 'Kneading dough for {dish}', callout: 'KNEAD!', badgeLabel: 'Prep' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.3, beatMs: 255, pillTemplate: 'Kindling oak hearthstone!', callout: 'FIRE UP!', badgeLabel: 'Hearth' },
      { stage: 'spice_dust', station: 'prep', endFrac: 0.52, beatMs: 185, pillTemplate: 'Dusting golden flour onto {dish}', callout: 'DUST!', badgeLabel: 'Bake' },
      { stage: 'oven_fire', station: 'hearth', endFrac: 0.84, beatMs: 240, pillTemplate: 'Hearth-baking {dish}!', callout: 'CRISP!', badgeLabel: 'Oven' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Serving warm {dish}!', callout: 'WARM!', badgeLabel: 'Plating' }
    ]
  },

  pine_smoked_perch: {
    styleId: 'pine_smoke_perch',
    ingredientColors: ['#e0f2fe', '#34d399', '#94a3b8', '#fde047'],
    flameColors: ['#047857', '#10b981', '#f59e0b', '#fef9c3'],
    steamColor: '#d1fae5',
    accentColor: '#34d399',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.11, beatMs: 9999, pillTemplate: 'Laying out perch for {dish}', callout: 'PREP!', badgeLabel: 'Prep' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.29, beatMs: 255, pillTemplate: 'Stacking fragrant Heartland Pine!', callout: 'PINE FIRE!', badgeLabel: 'Hearth' },
      { stage: 'prep_chop', station: 'prep', endFrac: 0.49, beatMs: 170, pillTemplate: 'Scoring perch fillets', callout: 'SCORE!', badgeLabel: 'Prep' },
      { stage: 'hearth_smoke', station: 'hearth', endFrac: 0.85, beatMs: 255, pillTemplate: 'Pine-smoking {dish}!', callout: 'SMOKED!', badgeLabel: 'Smoker' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Plating aromatic {dish}!', callout: 'SAVORY!', badgeLabel: 'Plating' }
    ]
  },

  sunberry_hearth_galette: {
    styleId: 'orchard_galette',
    ingredientColors: ['#fb7185', '#fef08a', '#f43f5e', '#fef9c3'],
    flameColors: ['#ea580c', '#f59e0b', '#fde047', '#ffe4e6'],
    steamColor: '#ffe4e6',
    accentColor: '#fb7185',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.1, beatMs: 9999, pillTemplate: 'Rolling crust for {dish}', callout: 'ROLL!', badgeLabel: 'Pastry' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.27, beatMs: 255, pillTemplate: 'Firing pine oven embers!', callout: 'FIRE UP!', badgeLabel: 'Hearth' },
      { stage: 'prep_slice', station: 'prep', endFrac: 0.47, beatMs: 180, pillTemplate: 'Slicing fresh Sunberries', callout: 'SLICE!', badgeLabel: 'Orchard' },
      { stage: 'oven_fire', station: 'hearth', endFrac: 0.72, beatMs: 245, pillTemplate: 'Baking golden {dish}!', callout: 'GOLDEN!', badgeLabel: 'Oven' },
      { stage: 'spice_dust', station: 'range', endFrac: 0.88, beatMs: 195, pillTemplate: 'Glazing {dish} with berry syrup!', callout: 'SWEET!', badgeLabel: 'Glaze' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Presenting {dish}!', callout: 'FRESH!', badgeLabel: 'Bakery' }
    ]
  },

  sweet_milk_berry_custard: {
    styleId: 'creamery_custard',
    ingredientColors: ['#fffbeb', '#fde047', '#fb7185', '#e0f2fe'],
    flameColors: ['#d97706', '#f59e0b', '#fef08a', '#ffffff'],
    steamColor: '#fffbeb',
    accentColor: '#fde047',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.1, beatMs: 9999, pillTemplate: 'Whisking cream for {dish}', callout: 'WHISK!', badgeLabel: 'Dairy' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.27, beatMs: 255, pillTemplate: 'Banking gentle pine coals!', callout: 'SIMMER!', badgeLabel: 'Hearth' },
      { stage: 'cauldron_stir', station: 'range', endFrac: 0.62, beatMs: 210, pillTemplate: 'Simmering velvety {dish}!', callout: 'SILKY!', badgeLabel: 'Simmer' },
      { stage: 'spice_dust', station: 'prep', endFrac: 0.86, beatMs: 190, pillTemplate: 'Folding Sunberry glaze into {dish}!', callout: 'FOLD!', badgeLabel: 'Finish' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Serving chilled {dish}!', callout: 'CREAMY!', badgeLabel: 'Plating' }
    ]
  },

  hunters_boar_egg_skillet: {
    styleId: 'boar_egg_skillet',
    ingredientColors: ['#b91c1c', '#fef08a', '#4ade80', '#ffffff'],
    flameColors: ['#dc2626', '#f97316', '#facc15', '#fef9c3'],
    steamColor: '#fef3c7',
    accentColor: '#f97316',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.1, beatMs: 9999, pillTemplate: 'Heating iron skillet for {dish}', callout: 'PREP!', badgeLabel: 'Butcher' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.26, beatMs: 255, pillTemplate: 'Blazing Heartland Pine coals!', callout: 'BLAZE!', badgeLabel: 'Hearth' },
      { stage: 'prep_chop', station: 'prep', endFrac: 0.46, beatMs: 165, pillTemplate: 'Dicing boar & cracking ranch eggs', callout: 'CHOP!', badgeLabel: 'Prep' },
      { stage: 'flambe_sear', station: 'range', endFrac: 0.68, beatMs: 225, pillTemplate: 'Searing cast-iron {dish}!', callout: 'SIZZLE!', badgeLabel: 'Skillet' },
      { stage: 'skillet_baste', station: 'range', endFrac: 0.87, beatMs: 225, pillTemplate: 'Basting {dish} with Sunleaf!', callout: 'HEARTY!', badgeLabel: 'Baste' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Serving sizzling {dish}!', callout: 'SAVORY!', badgeLabel: 'Plating' }
    ]
  },

  mirrorlake_trout_pie: {
    styleId: 'mirrorlake_potpie',
    ingredientColors: ['#38bdf8', '#fef08a', '#fffbeb', '#fb7185'],
    flameColors: ['#ea580c', '#f59e0b', '#fde047', '#e0f2fe'],
    steamColor: '#e0f2fe',
    accentColor: '#38bdf8',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.1, beatMs: 9999, pillTemplate: 'Shaping pastry for {dish}', callout: 'CRUST!', badgeLabel: 'Pastry' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.26, beatMs: 255, pillTemplate: 'Firing oven with pine timber!', callout: 'FIRE UP!', badgeLabel: 'Hearth' },
      { stage: 'prep_slice', station: 'prep', endFrac: 0.44, beatMs: 175, pillTemplate: 'Flaking Mirrorlake Brook Trout', callout: 'FLAKE!', badgeLabel: 'Prep' },
      { stage: 'cauldron_stir', station: 'range', endFrac: 0.64, beatMs: 215, pillTemplate: 'Thickening cream filling!', callout: 'CREAM!', badgeLabel: 'Sauce' },
      { stage: 'oven_fire', station: 'hearth', endFrac: 0.87, beatMs: 245, pillTemplate: 'Oven-browning {dish}!', callout: 'FLAKY!', badgeLabel: 'Oven' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Piping-hot {dish} ready!', callout: 'CATCH!', badgeLabel: 'Bakery' }
    ]
  },

  shepherds_moonpetal_stew: {
    styleId: 'moonpetal_tavern_stew',
    ingredientColors: ['#7dd3fc', '#b91c1c', '#c084fc', '#fef08a'],
    flameColors: ['#4f46e5', '#7c3aed', '#38bdf8', '#e0f2fe'],
    steamColor: '#e0f2fe',
    accentColor: '#a855f7',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.1, beatMs: 9999, pillTemplate: 'Prepping kettle for {dish}', callout: 'KETTLE!', badgeLabel: 'Tavern' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.26, beatMs: 260, pillTemplate: 'Stoking Tavern Birch hearth!', callout: 'STOKE!', badgeLabel: 'Hearth' },
      { stage: 'prep_chop', station: 'prep', endFrac: 0.45, beatMs: 170, pillTemplate: 'Cubing provisions & Moonpetal', callout: 'CUBE!', badgeLabel: 'Prep' },
      { stage: 'cauldron_stir', station: 'range', endFrac: 0.72, beatMs: 210, pillTemplate: 'Slow-simmering {dish}!', callout: 'SIMMER!', badgeLabel: 'Cauldron' },
      { stage: 'spice_dust', station: 'range', endFrac: 0.88, beatMs: 195, pillTemplate: 'Infusing luminous Moonpetal!', callout: 'INFUSE!', badgeLabel: 'Spice' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Ladling steaming {dish}!', callout: 'TAVERN!', badgeLabel: 'Plating' }
    ]
  },

  valenhold_anchor_loaf: {
    styleId: 'valenhold_anchor_feast',
    ingredientColors: ['#facc15', '#b91c1c', '#fb7185', '#fef9c3'],
    flameColors: ['#dc2626', '#f59e0b', '#fde047', '#ffffff'],
    steamColor: '#fef9c3',
    accentColor: '#f59e0b',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.09, beatMs: 9999, pillTemplate: 'Braiding feast loaf for {dish}', callout: 'BRAID!', badgeLabel: 'Banquet' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.24, beatMs: 255, pillTemplate: 'Roaring Silver Birch Tavern oven!', callout: 'ROAR!', badgeLabel: 'Hearth' },
      { stage: 'prep_slice', station: 'prep', endFrac: 0.42, beatMs: 175, pillTemplate: 'Stuffing savory boar & Sunberries', callout: 'STUFF!', badgeLabel: 'Butcher' },
      { stage: 'oven_fire', station: 'hearth', endFrac: 0.68, beatMs: 245, pillTemplate: 'Grand-baking {dish}!', callout: 'RISE!', badgeLabel: 'Oven' },
      { stage: 'skillet_baste', station: 'range', endFrac: 0.87, beatMs: 225, pillTemplate: 'Brushing golden Anchor glaze!', callout: 'GLAZE!', badgeLabel: 'Banquet' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Unveiling First Guild {dish}!', callout: 'BANQUET!', badgeLabel: 'Grand' }
    ]
  },

  // === Era 2 Frontier & Crypts Dishes ===
  ironfang_timber_skillet: {
    styleId: 'ironfang_timber_skillet',
    ingredientColors: ['#92400e', '#f59e0b', '#22c55e', '#fde047'],
    flameColors: ['#dc2626', '#f97316', '#facc15', '#fef3c7'],
    steamColor: '#fef3c7',
    accentColor: '#f59e0b',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.12, beatMs: 9999, pillTemplate: 'Prepping {dish}', callout: 'PREP!', badgeLabel: 'Skillet' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.28, beatMs: 250, pillTemplate: 'Stoking timber coals!', callout: 'FIRE UP!', badgeLabel: 'Hearth' },
      { stage: 'prep_slice', station: 'prep', endFrac: 0.48, beatMs: 185, pillTemplate: 'Dicing timber mushrooms', callout: 'CHOP!', badgeLabel: 'Prep' },
      { stage: 'skillet_baste', station: 'range', endFrac: 0.78, beatMs: 220, pillTemplate: 'Searing {dish}!', callout: 'SIZZLE!', badgeLabel: 'Skillet' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Plating {dish}!', callout: 'HEARTY!', badgeLabel: 'Plating' }
    ]
  },
  bastion_honey_flatbread: {
    styleId: 'bastion_honey_flatbread',
    ingredientColors: ['#fef3c7', '#fbbf24', '#d97706', '#ffffff'],
    flameColors: ['#ea580c', '#f59e0b', '#fde047', '#fef9c3'],
    steamColor: '#fef9c3',
    accentColor: '#fbbf24',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.12, beatMs: 9999, pillTemplate: 'Rolling {dish} dough', callout: 'KNEAD!', badgeLabel: 'Bake' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.28, beatMs: 250, pillTemplate: 'Heating stone hearth!', callout: 'WARM UP!', badgeLabel: 'Hearth' },
      { stage: 'spice_dust', station: 'prep', endFrac: 0.48, beatMs: 190, pillTemplate: 'Brushing wild honey', callout: 'GLAZE!', badgeLabel: 'Honey' },
      { stage: 'oven_fire', station: 'hearth', endFrac: 0.8, beatMs: 9999, pillTemplate: 'Baking crisp {dish}!', callout: 'GOLDEN!', badgeLabel: 'Oven' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Serving warm {dish}!', callout: 'CRISP!', badgeLabel: 'Plating' }
    ]
  },
  catacomb_herb_broth: {
    styleId: 'catacomb_herb_broth',
    ingredientColors: ['#6366f1', '#a855f7', '#4ade80', '#e0e7ff'],
    flameColors: ['#7c3aed', '#a855f7', '#38bdf8', '#f0f9ff'],
    steamColor: '#e9d5ff',
    accentColor: '#a855f7',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.12, beatMs: 9999, pillTemplate: 'Steeping {dish} herbs', callout: 'STEEP!', badgeLabel: 'Brew' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.28, beatMs: 250, pillTemplate: 'Simmering kettle coals!', callout: 'BOIL!', badgeLabel: 'Hearth' },
      { stage: 'spice_dust', station: 'prep', endFrac: 0.48, beatMs: 195, pillTemplate: 'Infusing Moonpetal leaf', callout: 'INFUSE!', badgeLabel: 'Herbs' },
      { stage: 'cauldron_stir', station: 'range', endFrac: 0.82, beatMs: 255, pillTemplate: 'Whisking {dish}!', callout: 'BUBBLE!', badgeLabel: 'Cauldron' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Ladling {dish}!', callout: 'CLARITY!', badgeLabel: 'Plating' }
    ]
  },
  frontier_garrison_roast: {
    styleId: 'frontier_garrison_roast',
    ingredientColors: ['#991b1b', '#f87171', '#d97706', '#fde047'],
    flameColors: ['#b91c1c', '#ea580c', '#f59e0b', '#fef08a'],
    steamColor: '#fed7aa',
    accentColor: '#ea580c',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.12, beatMs: 9999, pillTemplate: 'Trussing {dish}', callout: 'PREP!', badgeLabel: 'Roast' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.28, beatMs: 250, pillTemplate: 'Blazing garrison pit!', callout: 'ROAR!', badgeLabel: 'Hearth' },
      { stage: 'oven_fire', station: 'hearth', endFrac: 0.58, beatMs: 9999, pillTemplate: 'Slow-roasting {dish}!', callout: 'ROAST!', badgeLabel: 'Oven' },
      { stage: 'skillet_baste', station: 'range', endFrac: 0.84, beatMs: 225, pillTemplate: 'Herb-basting {dish}!', callout: 'BASTE!', badgeLabel: 'Baste' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Carving {dish}!', callout: 'FEAST!', badgeLabel: 'Plating' }
    ]
  },

  // === Era 3 Ashen Borderlands Raid Dishes ===
  ashwatch_war_stew: {
    styleId: 'ashwatch_war_stew',
    ingredientColors: ['#dc2626', '#f97316', '#facc15', '#4ade80'],
    flameColors: ['#b91c1c', '#f97316', '#fbbf24', '#fef3c7'],
    steamColor: '#ffedd5',
    accentColor: '#f97316',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.12, beatMs: 9999, pillTemplate: 'Chopping Emberroot for {dish}', callout: 'PREP!', badgeLabel: 'Kettle' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.28, beatMs: 245, pillTemplate: 'Stoking basalt brazier!', callout: 'IGNITE!', badgeLabel: 'Hearth' },
      { stage: 'spice_dust', station: 'prep', endFrac: 0.48, beatMs: 185, pillTemplate: 'Spicing war-kettle', callout: 'SPICE!', badgeLabel: 'Ember' },
      { stage: 'cauldron_stir', station: 'range', endFrac: 0.82, beatMs: 245, pillTemplate: 'Simmering {dish}!', callout: 'ROILING!', badgeLabel: 'Cauldron' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Ladling hot {dish}!', callout: 'VANGUARD!', badgeLabel: 'Plating' }
    ]
  },
  cinder_spring_chowder: {
    styleId: 'cinder_spring_chowder',
    ingredientColors: ['#38bdf8', '#fb923c', '#facc15', '#fef3c7'],
    flameColors: ['#ea580c', '#f97316', '#fbbf24', '#fffbeb'],
    steamColor: '#fde68a',
    accentColor: '#fb923c',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.12, beatMs: 9999, pillTemplate: 'Dicing thermal-spring catch for {dish}', callout: 'DICE!', badgeLabel: 'Prep' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.28, beatMs: 245, pillTemplate: 'Glowing volcanic coals!', callout: 'STOKED!', badgeLabel: 'Hearth' },
      { stage: 'spice_dust', station: 'prep', endFrac: 0.48, beatMs: 185, pillTemplate: 'Whisking cinder-pepper broth', callout: 'SPICE!', badgeLabel: 'Broth' },
      { stage: 'cauldron_stir', station: 'range', endFrac: 0.82, beatMs: 220, pillTemplate: 'Simmering {dish}!', callout: 'SIMMER!', badgeLabel: 'Kettle' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Ladling {dish}!', callout: 'STEAMY!', badgeLabel: 'Plating' }
    ]
  },
  sovereign_raid_feast: {
    styleId: 'sovereign_raid_feast',
    ingredientColors: ['#f43f5e', '#f97316', '#fbbf24', '#fef08a'],
    flameColors: ['#be123c', '#ea580c', '#facc15', '#ffffff'],
    steamColor: '#fef08a',
    accentColor: '#f43f5e',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.1, beatMs: 9999, pillTemplate: 'Laying out 8-Raider {dish}', callout: 'BANQUET!', badgeLabel: 'Raid' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.26, beatMs: 240, pillTemplate: 'Roaring Crucible Hearth!', callout: 'BLAZE!', badgeLabel: 'Hearth' },
      { stage: 'prep_slice', station: 'prep', endFrac: 0.45, beatMs: 180, pillTemplate: 'Carving Sovereign cuts', callout: 'CARVE!', badgeLabel: 'Prep' },
      { stage: 'oven_fire', station: 'hearth', endFrac: 0.68, beatMs: 9999, pillTemplate: 'Flame-roasting {dish}!', callout: 'IGNIS!', badgeLabel: 'Oven' },
      { stage: 'skillet_baste', station: 'range', endFrac: 0.86, beatMs: 215, pillTemplate: 'Glazing raid platter!', callout: 'GLAZE!', badgeLabel: 'Glaze' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Presenting {dish}!', callout: 'SOVEREIGN!', badgeLabel: 'Banquet' }
    ]
  },
  oasis_spiced_tagine: {
    styleId: 'oasis_spiced_tagine',
    ingredientColors: ['#f59e0b', '#fbbf24', '#ea580c', '#fef08a'],
    flameColors: ['#d97706', '#f59e0b', '#fde047', '#fffbeb'],
    steamColor: '#fef3c7',
    accentColor: '#f59e0b',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.12, beatMs: 9999, pillTemplate: 'Setting clay tagine for {dish}', callout: 'TAGINE!', badgeLabel: 'Prep' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.28, beatMs: 245, pillTemplate: 'Banking fragrant date-palm embers!', callout: 'EMBERS!', badgeLabel: 'Hearth' },
      { stage: 'spice_dust', station: 'prep', endFrac: 0.48, beatMs: 185, pillTemplate: 'Grinding desert saffron & cardamom', callout: 'SAFFRON!', badgeLabel: 'Spice' },
      { stage: 'cauldron_stir', station: 'range', endFrac: 0.82, beatMs: 220, pillTemplate: 'Slow-braising {dish}!', callout: 'BRAISE!', badgeLabel: 'Tagine' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Uncovering {dish}!', callout: 'OASIS!', badgeLabel: 'Plating' }
    ]
  },
  sunspire_raid_feast: {
    styleId: 'sunspire_raid_feast',
    ingredientColors: ['#facc15', '#f59e0b', '#2dd4bf', '#fef9c3'],
    flameColors: ['#b45309', '#f59e0b', '#fef08a', '#ffffff'],
    steamColor: '#fef9c3',
    accentColor: '#facc15',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.1, beatMs: 9999, pillTemplate: 'Arranging 8-Raider {dish}', callout: 'SUNSPIRE!', badgeLabel: 'Raid' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.26, beatMs: 240, pillTemplate: 'Stoking Sunforge Spice Hearth!', callout: 'SOLAR!', badgeLabel: 'Hearth' },
      { stage: 'spice_dust', station: 'prep', endFrac: 0.45, beatMs: 180, pillTemplate: 'Infusing golden saffron glaze', callout: 'INFUSE!', badgeLabel: 'Spice' },
      { stage: 'oven_fire', station: 'hearth', endFrac: 0.68, beatMs: 9999, pillTemplate: 'Sun-roasting {dish}!', callout: 'ZENITH!', badgeLabel: 'Oven' },
      { stage: 'skillet_baste', station: 'range', endFrac: 0.86, beatMs: 215, pillTemplate: 'Basting gilded raid platter!', callout: 'GLAZE!', badgeLabel: 'Glaze' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Presenting {dish}!', callout: 'ARCHON!', badgeLabel: 'Banquet' }
    ]
  }
};

/**
 * Future-proof culinary category choreography presets for upcoming farm animals
 * (poultry, beef, pork, mutton), bakery (bread, pies, pastries), stews, and smoked meats!
 */
export const FUTURE_DISH_CATEGORY_PROFILES: Record<string, DishSpectacleProfile> = {
  farm_stew: {
    styleId: 'farm_stew',
    ingredientColors: ['#d97706', '#22c55e', '#fb923c', '#fef08a'],
    flameColors: ['#dc2626', '#f97316', '#facc15', '#fef9c3'],
    steamColor: '#fef3c7',
    accentColor: '#fb923c',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.1, beatMs: 9999, pillTemplate: 'Setting out {dish}', callout: 'PREP!', badgeLabel: 'Prep' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.25, beatMs: 260, pillTemplate: 'Loading hearth logs!', callout: 'FIRE UP!', badgeLabel: 'Hearth' },
      { stage: 'prep_chop', station: 'prep', endFrac: 0.45, beatMs: 170, pillTemplate: 'Dicing {dish}', callout: 'CHOP!', badgeLabel: 'Prep' },
      { stage: 'cauldron_stir', station: 'range', endFrac: 0.86, beatMs: 265, pillTemplate: 'Simmering {dish}', callout: 'BUBBLE!', badgeLabel: 'Cauldron' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Ladling {dish}!', callout: 'HEARTY!', badgeLabel: 'Plating' }
    ]
  },

  butcher_roast: {
    styleId: 'butcher_roast',
    ingredientColors: ['#b91c1c', '#f87171', '#22c55e', '#fde047'],
    flameColors: ['#dc2626', '#f97316', '#facc15', '#fef9c3'],
    steamColor: '#fef3c7',
    accentColor: '#f59e0b',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.1, beatMs: 9999, pillTemplate: 'Setting out {dish}', callout: 'PREP!', badgeLabel: 'Butcher' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.26, beatMs: 260, pillTemplate: 'Firing brick roaster!', callout: 'FIRE UP!', badgeLabel: 'Hearth' },
      { stage: 'prep_slice', station: 'prep', endFrac: 0.45, beatMs: 190, pillTemplate: 'Carving {dish}', callout: 'CARVE!', badgeLabel: 'Butcher' },
      { stage: 'oven_fire', station: 'hearth', endFrac: 0.67, beatMs: 9999, pillTemplate: 'Oven-roasting {dish}!', callout: 'ROAST!', badgeLabel: 'Oven' },
      { stage: 'skillet_baste', station: 'range', endFrac: 0.87, beatMs: 230, pillTemplate: 'Herb-basting {dish}!', callout: 'BASTE!', badgeLabel: 'Baste' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Plating {dish}!', callout: 'SAVORY!', badgeLabel: 'Plating' }
    ]
  },

  smoked_meat: {
    styleId: 'smoked_meat',
    ingredientColors: ['#b91c1c', '#d97706', '#fca5a5', '#fef08a'],
    flameColors: ['#b45309', '#f59e0b', '#fcd34d', '#e2e8f0'],
    steamColor: '#d6d3d1',
    accentColor: '#f59e0b',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.1, beatMs: 9999, pillTemplate: 'Setting out {dish}', callout: 'PREP!', badgeLabel: 'Butcher' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.26, beatMs: 260, pillTemplate: 'Stacking smoker logs!', callout: 'KINDLE!', badgeLabel: 'Hearth' },
      { stage: 'prep_slice', station: 'prep', endFrac: 0.44, beatMs: 195, pillTemplate: 'Trimming {dish}', callout: 'TRIM!', badgeLabel: 'Butcher' },
      { stage: 'hearth_smoke', station: 'hearth', endFrac: 0.7, beatMs: 265, pillTemplate: 'Hearth-smoking {dish}!', callout: 'SMOKED!', badgeLabel: 'Smoker' },
      { stage: 'skillet_baste', station: 'range', endFrac: 0.87, beatMs: 235, pillTemplate: 'Glazing {dish}!', callout: 'GLAZE!', badgeLabel: 'Glaze' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Plating {dish}!', callout: 'SAVORY!', badgeLabel: 'Plating' }
    ]
  },

  hearth_bake: {
    styleId: 'hearth_bake',
    ingredientColors: ['#fef3c7', '#f59e0b', '#fb7185', '#ffffff'],
    flameColors: ['#ea580c', '#f59e0b', '#fde047', '#fef9c3'],
    steamColor: '#fef9c3',
    accentColor: '#fde047',
    acts: [
      { stage: 'prep_setup', station: 'prep', endFrac: 0.1, beatMs: 9999, pillTemplate: 'Preparing dough for {dish}', callout: 'PREP!', badgeLabel: 'Bake' },
      { stage: 'load_logs', station: 'hearth', endFrac: 0.26, beatMs: 260, pillTemplate: 'Heating brick oven!', callout: 'FIRE UP!', badgeLabel: 'Hearth' },
      { stage: 'spice_dust', station: 'prep', endFrac: 0.46, beatMs: 190, pillTemplate: 'Flour-dusting {dish}', callout: 'DUST!', badgeLabel: 'Bake' },
      { stage: 'oven_fire', station: 'hearth', endFrac: 0.72, beatMs: 9999, pillTemplate: 'Brick-oven baking {dish}!', callout: 'BAKE!', badgeLabel: 'Oven' },
      { stage: 'skillet_baste', station: 'range', endFrac: 0.88, beatMs: 235, pillTemplate: 'Butter-brushing {dish}!', callout: 'GLAZE!', badgeLabel: 'Glaze' },
      { stage: 'serve_reveal', station: 'plate', endFrac: 1.0, beatMs: 9999, pillTemplate: 'Serving fresh {dish}!', callout: 'FRESH!', badgeLabel: 'Bakery' }
    ]
  }
};

export function getDishSpectacleProfile(
  dishId?: string | null,
  dishLabel?: string | null
): DishSpectacleProfile {
  if (dishId && DISH_SPECTACLE_PROFILES[dishId]) {
    return DISH_SPECTACLE_PROFILES[dishId];
  }
  const probe = `${dishId ?? ''} ${dishLabel ?? ''}`.toLowerCase();
  if (/\b(stew|soup|chowder|broth|chili|gumbo)\b/.test(probe)) {
    return FUTURE_DISH_CATEGORY_PROFILES.farm_stew;
  }
  if (/\b(smoked|smoke|bacon|ham|jerky|brisket)\b/.test(probe)) {
    return FUTURE_DISH_CATEGORY_PROFILES.smoked_meat;
  }
  if (/\b(pie|bread|loaf|cake|tart|pastry|bun|biscuit|scone|bake)\b/.test(probe)) {
    return FUTURE_DISH_CATEGORY_PROFILES.hearth_bake;
  }
  if (/\b(steak|beef|pork|chicken|poultry|turkey|lamb|mutton|venison|boar|rib|ribs|chop|roast)\b/.test(probe)) {
    return FUTURE_DISH_CATEGORY_PROFILES.butcher_roast;
  }
  if (/\b(sashimi|sushi|tartare|fillet)\b/.test(probe)) {
    return DISH_SPECTACLE_PROFILES.moonfin_fillet;
  }
  if (/\b(spiced|spice|curry|wok|fry|omelette|egg)\b/.test(probe)) {
    return DISH_SPECTACLE_PROFILES.spiced_oasis_koi;
  }
  return DISH_SPECTACLE_PROFILES.grilled_perch;
}

function resolveStagePose(stage: CookingSpectacleStage, beatIdx: number): CharacterPose {
  const even = beatIdx % 2 === 0;
  switch (stage) {
    case 'prep_setup':
      return 'skill_cook_prep_set';
    case 'load_logs':
      return even ? 'skill_cook_logs_a' : 'skill_cook_logs_b';
    case 'prep_chop':
      return even ? 'skill_cook_chop_up' : 'skill_cook_chop_down';
    case 'prep_slice':
      return even ? 'skill_cook_slice_a' : 'skill_cook_slice_b';
    case 'hearth_smoke':
      return even ? 'skill_cook_bellows_a' : 'skill_cook_bellows_b';
    case 'oven_fire':
      return 'skill_cook_oven_stoke';
    case 'skillet_baste':
      return even ? 'skill_cook_baste_a' : 'skill_cook_baste_b';
    case 'spice_dust':
      return even ? 'skill_cook_spice_a' : 'skill_cook_spice_b';
    case 'cauldron_stir':
      return even ? 'skill_cook_stew_a' : 'skill_cook_stew_b';
    case 'flambe_sear':
      return even ? 'skill_cook_a' : 'skill_cook_b';
    case 'serve_reveal':
      return 'skill_cook_serve';
  }
}

/**
 * Pure Per-Dish & Station-Aware Cooking Spectacle Resolver!
 * Computes exact workstation coordinates, pose, dish-colored VFX palettes, and dynamic HUD text.
 */
export function resolveCookingSpectacle(
  nowMs: number,
  startedAt: number | undefined,
  untilMs: number | undefined,
  dishLabel?: string | null,
  dishId?: string | null,
  nodeId?: string | null,
  tierId?: string | null
): CookingSpectacleFrame {
  const cleanDish = (dishLabel ?? '')
    .replace(/^Cooking\s+/i, '')
    .replace(/^\d+×\s*/i, '')
    .trim();
  const dishShort = cleanDish || 'Feast';
  const profile = getDishSpectacleProfile(dishId, dishLabel);
  const stationTier = getCookingStationTier(nodeId, tierId);
  const indoor = isIndoorCookingStation(nodeId, tierId);

  const duration =
    typeof startedAt === 'number' && typeof untilMs === 'number' && untilMs > startedAt
      ? untilMs - startedAt
      : DEFAULT_COOK_SPECTACLE_MS;
  const elapsed =
    typeof startedAt === 'number'
      ? Math.max(0, nowMs - startedAt)
      : typeof untilMs === 'number'
        ? Math.max(0, duration - Math.max(0, untilMs - nowMs))
        : 0;
  const totalProgress = Math.max(0, Math.min(1, elapsed / Math.max(1, duration)));

  let actIdx = profile.acts.length - 1;
  let prevEnd = 0;
  for (let i = 0; i < profile.acts.length; i++) {
    if (totalProgress < profile.acts[i].endFrac || i === profile.acts.length - 1) {
      actIdx = i;
      break;
    }
    prevEnd = profile.acts[i].endFrac;
  }

  const act = profile.acts[actIdx];
  const span = Math.max(0.001, act.endFrac - prevEnd);
  const stageProgress = Math.max(0, Math.min(1, (totalProgress - prevEnd) / span));
  const workPos = getKitchenWorkstationOffset(act.station, nodeId, tierId);

  const actElapsedMs = Math.max(0, elapsed - duration * prevEnd);
  const chopBeatIndex = act.beatMs < 5000 ? Math.floor(actElapsedMs / act.beatMs) : -1;
  const pose = resolveStagePose(act.stage, Math.max(0, chopBeatIndex));

  return {
    dishId: dishId ?? null,
    styleId: profile.styleId,
    stage: act.stage,
    station: act.station,
    stationTier,
    isIndoorKitchen: indoor,
    totalProgress,
    stageProgress,
    pose,
    stationOffsetX: workPos.x,
    stationOffsetY: workPos.y,
    facingLeft: workPos.facingLeft,
    pillText: act.pillTemplate.replace('{dish}', dishShort),
    badgeLabel: act.badgeLabel,
    beatCallout: act.callout,
    chopBeatIndex,
    ingredientColors: profile.ingredientColors,
    flameColors: profile.flameColors,
    steamColor: profile.steamColor,
    accentColor: profile.accentColor
  };
}
