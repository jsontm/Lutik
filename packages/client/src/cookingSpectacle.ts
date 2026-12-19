import type { CharacterPose } from './characterSprites';

export type CookingSpectacleStage =
  | 'prep_chop'
  | 'prep_slice'
  | 'hearth_smoke'
  | 'oven_fire'
  | 'skillet_baste'
  | 'spice_dust'
  | 'cauldron_stir'
  | 'flambe_sear'
  | 'serve_reveal';

export interface DishSpectacleAct {
  stage: CookingSpectacleStage;
  /** Normalized cumulative end point (0..1) of this act; last act ends at 1.0 */
  endFrac: number;
  /** Horizontal counter offset in tiles (-X butcher board, +X brick hearth oven) */
  offsetX: number;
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
  totalProgress: number; // 0..1 across entire cooking spectacle
  stageProgress: number; // 0..1 within current act
  pose: CharacterPose;
  /** Smooth horizontal lean/step in tiles toward butcher prep board (-X) or brick oven (+X) */
  stationOffsetX: number;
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

const DEFAULT_COOK_SPECTACLE_MS = 4400;

/**
 * Resolves whether a cooking station renders as a full Grand Chef's Hearth Kitchen (72x48)
 * or the compact Field Kitchen (54x44) for tighter alpine/camp/outpost layouts.
 */
export function isGrandKitchenNode(nodeId: string): boolean {
  return (
    nodeId === 'campfire_valenhold' ||
    nodeId === 'campfire_whisperwood' ||
    nodeId === 'campfire_mirrorlake' ||
    nodeId === 'campfire_starlight_cove' ||
    nodeId.endsWith('_hearth')
  );
}

/**
 * Bespoke Per-Dish Culinary Choreographies!
 * Every single dish in Lutik has its own distinct cooking sequence, hand tools,
 * station choreography, flame palette, ingredient specks, callouts, and audio rhythm.
 */
export const DISH_SPECTACLE_PROFILES: Record<string, DishSpectacleProfile> = {
  // 1. Lv.1 Grilled Silver Perch: Classic Butcher Fillet -> Brick Hearth Fire -> Crisp Skillet Flip -> Platter
  grilled_perch: {
    styleId: 'grill_perch',
    ingredientColors: ['#e0f2fe', '#94a3b8', '#22c55e', '#fde047'],
    flameColors: ['#dc2626', '#f97316', '#facc15', '#fef9c3'],
    steamColor: '#f5f5f4',
    accentColor: '#fde047',
    acts: [
      {
        stage: 'prep_chop',
        endFrac: 0.3,
        offsetX: -0.25,
        beatMs: 170,
        pillTemplate: 'Filleting {dish}...',
        callout: 'CHOP!',
        badgeLabel: 'Prep'
      },
      {
        stage: 'oven_fire',
        endFrac: 0.56,
        offsetX: 0.25,
        beatMs: 9999,
        pillTemplate: 'Firing hearth grill!',
        callout: 'FWOOSH!',
        badgeLabel: 'Hearth'
      },
      {
        stage: 'flambe_sear',
        endFrac: 0.84,
        offsetX: 0.18,
        beatMs: 250,
        pillTemplate: 'Grilling {dish}!',
        callout: 'SIZZLE!',
        badgeLabel: 'Grill'
      },
      {
        stage: 'serve_reveal',
        endFrac: 1.0,
        offsetX: 0.08,
        beatMs: 9999,
        pillTemplate: 'Plating {dish}!',
        callout: 'SERVED!',
        badgeLabel: 'Plating'
      }
    ]
  },

  // 2. Lv.2 Seared Brook Trout: Herb Mincing -> Hot Copper Pan Butter-Basting -> Golden Sear Flash -> Platter
  seared_trout: {
    styleId: 'pan_sear_trout',
    ingredientColors: ['#fb7185', '#4ade80', '#fde047', '#fef3c7'],
    flameColors: ['#ea580c', '#f59e0b', '#fde047', '#ffffff'],
    steamColor: '#fef9c3',
    accentColor: '#fb7185',
    acts: [
      {
        stage: 'prep_chop',
        endFrac: 0.27,
        offsetX: -0.26,
        beatMs: 155,
        pillTemplate: 'Mincing herbs for {dish}...',
        callout: 'MINCE!',
        badgeLabel: 'Prep'
      },
      {
        stage: 'skillet_baste',
        endFrac: 0.6,
        offsetX: 0.06,
        beatMs: 230,
        pillTemplate: 'Butter-basting {dish}!',
        callout: 'BASTE!',
        badgeLabel: 'Baste'
      },
      {
        stage: 'flambe_sear',
        endFrac: 0.84,
        offsetX: 0.2,
        beatMs: 240,
        pillTemplate: 'Searing {dish}!',
        callout: 'SEARED!',
        badgeLabel: 'Sear'
      },
      {
        stage: 'serve_reveal',
        endFrac: 1.0,
        offsetX: 0.08,
        beatMs: 9999,
        pillTemplate: 'Plating {dish}!',
        callout: 'DELICIOUS!',
        badgeLabel: 'Plating'
      }
    ]
  },

  // 3. Lv.3 Smoked River Bass: Fillet Scoring -> Leather Hearth Bellows Smoke-Out -> Birch-Honey Glaze -> Cedar Plank
  smoked_bass: {
    styleId: 'hearth_smoke_bass',
    ingredientColors: ['#34d399', '#cbd5e1', '#d97706', '#fef08a'],
    flameColors: ['#b45309', '#f59e0b', '#fcd34d', '#e2e8f0'],
    steamColor: '#cbd5e1',
    accentColor: '#34d399',
    acts: [
      {
        stage: 'prep_slice',
        endFrac: 0.26,
        offsetX: -0.26,
        beatMs: 210,
        pillTemplate: 'Scoring {dish} fillets...',
        callout: 'SCORE!',
        badgeLabel: 'Carve'
      },
      {
        stage: 'hearth_smoke',
        endFrac: 0.6,
        offsetX: 0.26,
        beatMs: 270,
        pillTemplate: 'Birch-smoking {dish}!',
        callout: 'WHOOSH!',
        badgeLabel: 'Smoker'
      },
      {
        stage: 'skillet_baste',
        endFrac: 0.84,
        offsetX: 0.14,
        beatMs: 240,
        pillTemplate: 'Glazing {dish}!',
        callout: 'SMOKED!',
        badgeLabel: 'Glaze'
      },
      {
        stage: 'serve_reveal',
        endFrac: 1.0,
        offsetX: 0.08,
        beatMs: 9999,
        pillTemplate: 'Plating {dish}!',
        callout: 'SAVORY!',
        badgeLabel: 'Plating'
      }
    ]
  },

  // 4. Lv.4 Golden Carp Feast: Stuffing & Trussing -> Royal Brick Oven Roast -> Shimmering Gold Honey Glaze -> Banquet!
  golden_carp_feast: {
    styleId: 'oven_roast_carp',
    ingredientColors: ['#facc15', '#fde047', '#22c55e', '#fb923c'],
    flameColors: ['#ea580c', '#f59e0b', '#facc15', '#fef9c3'],
    steamColor: '#fef08a',
    accentColor: '#facc15',
    acts: [
      {
        stage: 'prep_chop',
        endFrac: 0.26,
        offsetX: -0.25,
        beatMs: 175,
        pillTemplate: 'Stuffing {dish}...',
        callout: 'PREP!',
        badgeLabel: 'Prep'
      },
      {
        stage: 'oven_fire',
        endFrac: 0.56,
        offsetX: 0.26,
        beatMs: 9999,
        pillTemplate: 'Brick-oven roasting {dish}!',
        callout: 'ROAST!',
        badgeLabel: 'Oven'
      },
      {
        stage: 'skillet_baste',
        endFrac: 0.83,
        offsetX: 0.12,
        beatMs: 230,
        pillTemplate: 'Golden-glazing {dish}!',
        callout: 'GLAZED!',
        badgeLabel: 'Glaze'
      },
      {
        stage: 'serve_reveal',
        endFrac: 1.0,
        offsetX: 0.08,
        beatMs: 9999,
        pillTemplate: 'Presenting {dish}!',
        callout: 'ROYAL FEAST!',
        badgeLabel: 'Banquet'
      }
    ]
  },

  // 5. Lv.5 Moonfin Fillet: Whirlwind Precision Sashimi Slicing -> Lunar Citrus Mist -> Cyan-Violet Torch Sear -> Pristine Reveal!
  moonfin_fillet: {
    styleId: 'sashimi_moonfin',
    ingredientColors: ['#38bdf8', '#818cf8', '#e0f2fe', '#c084fc'],
    flameColors: ['#6366f1', '#38bdf8', '#a5f3fc', '#ffffff'],
    steamColor: '#bae6fd',
    accentColor: '#38bdf8',
    acts: [
      {
        stage: 'prep_slice',
        endFrac: 0.36,
        offsetX: -0.26,
        beatMs: 155,
        pillTemplate: 'Sashimi-slicing {dish}!',
        callout: 'SLICE!',
        badgeLabel: 'Sashimi'
      },
      {
        stage: 'spice_dust',
        endFrac: 0.62,
        offsetX: -0.06,
        beatMs: 195,
        pillTemplate: 'Lunar-zesting {dish}...',
        callout: 'ZEST!',
        badgeLabel: 'Season'
      },
      {
        stage: 'flambe_sear',
        endFrac: 0.84,
        offsetX: 0.18,
        beatMs: 260,
        pillTemplate: 'Torch-searing {dish}!',
        callout: 'TORCH!',
        badgeLabel: 'Torch'
      },
      {
        stage: 'serve_reveal',
        endFrac: 1.0,
        offsetX: 0.08,
        beatMs: 9999,
        pillTemplate: 'Plating {dish}!',
        callout: 'PRISTINE!',
        badgeLabel: 'Plating'
      }
    ]
  },

  // 6. Lv.6 Spiced Oasis Koi: Chili Dicing -> High-Altitude Saffron & Paprika Rain -> Blazing Wok Flambé Toss -> Spicy Reveal!
  spiced_oasis_koi: {
    styleId: 'wok_spice_koi',
    ingredientColors: ['#f97316', '#ef4444', '#facc15', '#22c55e'],
    flameColors: ['#dc2626', '#f97316', '#facc15', '#ffffff'],
    steamColor: '#fed7aa',
    accentColor: '#f97316',
    acts: [
      {
        stage: 'prep_chop',
        endFrac: 0.24,
        offsetX: -0.26,
        beatMs: 155,
        pillTemplate: 'Dicing chilies for {dish}...',
        callout: 'DICE!',
        badgeLabel: 'Prep'
      },
      {
        stage: 'spice_dust',
        endFrac: 0.54,
        offsetX: -0.04,
        beatMs: 185,
        pillTemplate: 'Dusting saffron on {dish}!',
        callout: 'SPICE!',
        badgeLabel: 'Spice'
      },
      {
        stage: 'flambe_sear',
        endFrac: 0.84,
        offsetX: 0.2,
        beatMs: 215,
        pillTemplate: 'Wok-flambéing {dish}!',
        callout: 'FLAMBÉ!',
        badgeLabel: 'Wok'
      },
      {
        stage: 'serve_reveal',
        endFrac: 1.0,
        offsetX: 0.08,
        beatMs: 9999,
        pillTemplate: 'Plating {dish}!',
        callout: 'SPICY!',
        badgeLabel: 'Plating'
      }
    ]
  },

  // 7. Lv.7 Starlight Salmon Stew: Root & Salmon Cubing -> Elderwood Hearth Fire -> Bubbling Copper Cauldron Ladle-Stir -> Hearty Stew!
  starlight_salmon_stew: {
    styleId: 'cauldron_stew_salmon',
    ingredientColors: ['#fb7185', '#c084fc', '#fb923c', '#fde047'],
    flameColors: ['#9333ea', '#c084fc', '#f472b6', '#fef9c3'],
    steamColor: '#e9d5ff',
    accentColor: '#c084fc',
    acts: [
      {
        stage: 'prep_chop',
        endFrac: 0.25,
        offsetX: -0.25,
        beatMs: 175,
        pillTemplate: 'Cubing roots for {dish}...',
        callout: 'CHOP!',
        badgeLabel: 'Prep'
      },
      {
        stage: 'oven_fire',
        endFrac: 0.48,
        offsetX: 0.24,
        beatMs: 9999,
        pillTemplate: 'Kindling stew hearth!',
        callout: 'SIMMER!',
        badgeLabel: 'Hearth'
      },
      {
        stage: 'cauldron_stir',
        endFrac: 0.84,
        offsetX: 0.14,
        beatMs: 270,
        pillTemplate: 'Simmering {dish}...',
        callout: 'BUBBLE!',
        badgeLabel: 'Cauldron'
      },
      {
        stage: 'serve_reveal',
        endFrac: 1.0,
        offsetX: 0.08,
        beatMs: 9999,
        pillTemplate: 'Ladling {dish}!',
        callout: 'HEARTY!',
        badgeLabel: 'Plating'
      }
    ]
  },

  // 8. Lv.9 Cinderfish Feast: Volcanic Bellows Stoke -> Caldera Inferno Oven Blast -> Magma Flambé Eruption -> Legendary Feast!
  cinderfish_feast: {
    styleId: 'volcanic_cinderfish',
    ingredientColors: ['#f97316', '#dc2626', '#fde047', '#ffffff'],
    flameColors: ['#b91c1c', '#ef4444', '#f97316', '#ffffff'],
    steamColor: '#fca5a5',
    accentColor: '#fb923c',
    acts: [
      {
        stage: 'hearth_smoke',
        endFrac: 0.28,
        offsetX: 0.24,
        beatMs: 230,
        pillTemplate: 'Stoking caldera coals!',
        callout: 'STOKED!',
        badgeLabel: 'Bellows'
      },
      {
        stage: 'oven_fire',
        endFrac: 0.56,
        offsetX: 0.27,
        beatMs: 9999,
        pillTemplate: 'Blasting volcanic oven!',
        callout: 'INFERNO!',
        badgeLabel: 'Inferno'
      },
      {
        stage: 'flambe_sear',
        endFrac: 0.84,
        offsetX: 0.2,
        beatMs: 205,
        pillTemplate: 'Magma-flambéing {dish}!',
        callout: 'BLAZE!',
        badgeLabel: 'Flambé'
      },
      {
        stage: 'serve_reveal',
        endFrac: 1.0,
        offsetX: 0.08,
        beatMs: 9999,
        pillTemplate: 'Crowning {dish}!',
        callout: 'LEGENDARY!',
        badgeLabel: 'Banquet'
      }
    ]
  }
};

/**
 * Future-proof culinary category choreography presets for upcoming farm animals
 * (poultry, beef, pork, mutton), bakery (bread, pies, pastries), stews, and smoked meats!
 */
export const FUTURE_DISH_CATEGORY_PROFILES: Record<string, DishSpectacleProfile> = {
  // Future Farm Stews, Soups & Chowders (e.g. mutton_stew, chicken_soup, beef_chili)
  farm_stew: {
    styleId: 'farm_stew',
    ingredientColors: ['#d97706', '#22c55e', '#fb923c', '#fef08a'],
    flameColors: ['#dc2626', '#f97316', '#facc15', '#fef9c3'],
    steamColor: '#fef3c7',
    accentColor: '#fb923c',
    acts: [
      { stage: 'prep_chop', endFrac: 0.26, offsetX: -0.25, beatMs: 170, pillTemplate: 'Dicing {dish}...', callout: 'CHOP!', badgeLabel: 'Prep' },
      { stage: 'oven_fire', endFrac: 0.48, offsetX: 0.24, beatMs: 9999, pillTemplate: 'Heating stew hearth!', callout: 'SIMMER!', badgeLabel: 'Hearth' },
      { stage: 'cauldron_stir', endFrac: 0.84, offsetX: 0.14, beatMs: 265, pillTemplate: 'Simmering {dish}...', callout: 'BUBBLE!', badgeLabel: 'Cauldron' },
      { stage: 'serve_reveal', endFrac: 1.0, offsetX: 0.08, beatMs: 9999, pillTemplate: 'Ladling {dish}!', callout: 'HEARTY!', badgeLabel: 'Plating' }
    ]
  },

  // Future Farm Roasts & Steaks (e.g. roast_chicken, ribeye_steak, pork_chops, venison_roast, lamb_rack)
  butcher_roast: {
    styleId: 'butcher_roast',
    ingredientColors: ['#b91c1c', '#f87171', '#22c55e', '#fde047'],
    flameColors: ['#dc2626', '#f97316', '#facc15', '#fef9c3'],
    steamColor: '#fef3c7',
    accentColor: '#f59e0b',
    acts: [
      { stage: 'prep_slice', endFrac: 0.26, offsetX: -0.26, beatMs: 195, pillTemplate: 'Carving {dish}...', callout: 'CARVE!', badgeLabel: 'Butcher' },
      { stage: 'oven_fire', endFrac: 0.56, offsetX: 0.26, beatMs: 9999, pillTemplate: 'Oven-roasting {dish}!', callout: 'ROAST!', badgeLabel: 'Oven' },
      { stage: 'skillet_baste', endFrac: 0.84, offsetX: 0.12, beatMs: 230, pillTemplate: 'Herb-basting {dish}!', callout: 'BASTE!', badgeLabel: 'Baste' },
      { stage: 'serve_reveal', endFrac: 1.0, offsetX: 0.08, beatMs: 9999, pillTemplate: 'Plating {dish}!', callout: 'SAVORY!', badgeLabel: 'Plating' }
    ]
  },

  // Future Smoked Farm Meats (e.g. smoked_ham, crispy_bacon, venison_jerky, smoked_ribs)
  smoked_meat: {
    styleId: 'smoked_meat',
    ingredientColors: ['#b91c1c', '#d97706', '#fca5a5', '#fef08a'],
    flameColors: ['#b45309', '#f59e0b', '#fcd34d', '#e2e8f0'],
    steamColor: '#d6d3d1',
    accentColor: '#f59e0b',
    acts: [
      { stage: 'prep_slice', endFrac: 0.25, offsetX: -0.26, beatMs: 200, pillTemplate: 'Trimming {dish}...', callout: 'TRIM!', badgeLabel: 'Butcher' },
      { stage: 'hearth_smoke', endFrac: 0.6, offsetX: 0.26, beatMs: 265, pillTemplate: 'Hearth-smoking {dish}!', callout: 'SMOKED!', badgeLabel: 'Smoker' },
      { stage: 'skillet_baste', endFrac: 0.84, offsetX: 0.14, beatMs: 235, pillTemplate: 'Glazing {dish}!', callout: 'GLAZE!', badgeLabel: 'Glaze' },
      { stage: 'serve_reveal', endFrac: 1.0, offsetX: 0.08, beatMs: 9999, pillTemplate: 'Plating {dish}!', callout: 'SAVORY!', badgeLabel: 'Plating' }
    ]
  },

  // Future Bakery, Pies & Pastries (e.g. hearth_bread, berry_pie, apple_tart, honey_bun)
  hearth_bake: {
    styleId: 'hearth_bake',
    ingredientColors: ['#fef3c7', '#f59e0b', '#fb7185', '#ffffff'],
    flameColors: ['#ea580c', '#f59e0b', '#fde047', '#fef9c3'],
    steamColor: '#fef9c3',
    accentColor: '#fde047',
    acts: [
      { stage: 'spice_dust', endFrac: 0.28, offsetX: -0.24, beatMs: 190, pillTemplate: 'Flour-dusting {dish}...', callout: 'DUST!', badgeLabel: 'Bake' },
      { stage: 'oven_fire', endFrac: 0.62, offsetX: 0.26, beatMs: 9999, pillTemplate: 'Brick-oven baking {dish}!', callout: 'BAKE!', badgeLabel: 'Oven' },
      { stage: 'skillet_baste', endFrac: 0.84, offsetX: 0.1, beatMs: 240, pillTemplate: 'Butter-brushing {dish}!', callout: 'GLAZE!', badgeLabel: 'Glaze' },
      { stage: 'serve_reveal', endFrac: 1.0, offsetX: 0.08, beatMs: 9999, pillTemplate: 'Serving fresh {dish}!', callout: 'FRESH!', badgeLabel: 'Bakery' }
    ]
  }
};

/**
 * Resolves the exact dish-specific choreography profile for any recipe output ID,
 * with future-proof category inference for upcoming farm animal, bakery, and stew dishes.
 */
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
 * Pure Per-Dish 4-Act Cooking Spectacle Resolver!
 * Computes exact pose, smooth counter movement, dish-colored VFX palettes, and dynamic HUD text.
 */
export function resolveCookingSpectacle(
  nowMs: number,
  startedAt: number | undefined,
  untilMs: number | undefined,
  dishLabel?: string | null,
  dishId?: string | null
): CookingSpectacleFrame {
  const cleanDish = (dishLabel ?? '')
    .replace(/^Cooking\s+/i, '')
    .replace(/^\d+×\s*/i, '')
    .trim();
  const dishShort = cleanDish || 'Feast';
  const profile = getDishSpectacleProfile(dishId, dishLabel);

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
  const prevOffset = actIdx > 0 ? profile.acts[actIdx - 1].offsetX : act.offsetX;
  const span = Math.max(0.001, act.endFrac - prevEnd);
  const stageProgress = Math.max(0, Math.min(1, (totalProgress - prevEnd) / span));
  const blend = Math.min(1, stageProgress * 2.8);
  const stationOffsetX = prevOffset + (act.offsetX - prevOffset) * blend;

  const actElapsedMs = Math.max(0, elapsed - duration * prevEnd);
  const chopBeatIndex = act.beatMs < 5000 ? Math.floor(actElapsedMs / act.beatMs) : -1;
  const pose = resolveStagePose(act.stage, Math.max(0, chopBeatIndex));

  return {
    dishId: dishId ?? null,
    styleId: profile.styleId,
    stage: act.stage,
    totalProgress,
    stageProgress,
    pose,
    stationOffsetX,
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
