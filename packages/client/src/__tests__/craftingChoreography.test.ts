import { describe, expect, it } from 'vitest';
import { getSkillingHandAnchor, isPropSkillingPose } from '../characterSprites';
import {
  getCauldronStationAnchors,
  getForgeStationAnchors,
  getRuneAltarStationAnchors,
  type ForgeStationTheme
} from '../craftingStationArt';
import {
  computeCauldronStirGeometry,
  getCauldronWorkstationOffset,
  HERBLORE_SPECTACLE_ACTS,
  HERBLORE_WALK_SPEED,
  resolveHerblorePalette,
  resolveHerbloreSpectacle
} from '../herbloreSpectacle';
import {
  getRuneAltarWorkstationOffset,
  resolveRuneElementPalette,
  resolveRunecraftingSpectacle,
  RUNECRAFTING_SPECTACLE_ACTS,
  RUNECRAFTING_WALK_SPEED
} from '../runecraftingSpectacle';
import {
  getFoundryWorkstationOffset,
  resolveSmithingSpectacle,
  SMITHING_WALK_SPEED_INDOOR,
  SMITHING_WALK_SPEED_OUTDOOR
} from '../smithingSpectacle';
import { getKitchenWorkstationOffset, resolveCookingSpectacle } from '../cookingSpectacle';

/** Converts a hero sprite body X (48x48, facing right) + station offset into tile offset from station center cx. */
function heroToolWorldX(offsetX: number, facingLeft: boolean, bodyX: number): number {
  return offsetX + (facingLeft ? 24 - bodyX : bodyX - 24) / 32;
}

/** Converts a hero sprite body Y (48x48, feet at by=43.5) + station Y offset into pixels ABOVE station groundY. */
function heroToolHeightAboveGroundPx(offsetY: number, bodyY: number): number {
  return 43.5 - bodyY - (offsetY + 0.015) * 32;
}

describe('Pixel-aligned multi-station crafting choreography (Smithing, Cooking, Herblore, Runecrafting)', () => {
  it('aligns crucible pour spout directly above the cast-iron mold across ALL 5 forge themes', () => {
    const cases: Array<{ theme: ForgeStationTheme; nodeId: string; tierId?: string }> = [
      { theme: 'starfall_quarry', nodeId: 'anvil_tutorial_grove' },
      { theme: 'ironpeak_forge', nodeId: 'anvil_ironpeak' },
      { theme: 'ironpeak_smelter', nodeId: 'smelter_ironpeak', tierId: 'smelter_t1' },
      { theme: 'valenhold_foundry', nodeId: 'anvil_valenhold_forge', tierId: 'foundry_t3' },
      { theme: 'guild_foundry', nodeId: 'guild_anvil', tierId: 'foundry_t3' }
    ];

    const pourHand = getSkillingHandAnchor('skill_smith_pour_b');
    // Crucible spout lip sits 8px forward of main hand and ~0.5px above hand center
    const spoutBodyX = pourHand.mainHx + 8;
    const spoutBodyY = pourHand.mainHy - 0.5;

    for (const c of cases) {
      const anchors = getForgeStationAnchors(c.theme);
      const stand = getFoundryWorkstationOffset('mold', c.nodeId, c.tierId);
      const spoutX = heroToolWorldX(stand.x, stand.facingLeft, spoutBodyX);
      const spoutHeightPx = heroToolHeightAboveGroundPx(stand.y, spoutBodyY);
      const moldTopPx = anchors.mold.yAbove * 32;

      // Horizontally dead-center over the mold channels (within 2px = 0.0625 tiles)
      expect(Math.abs(spoutX - anchors.mold.x) * 32).toBeLessThanOrEqual(2.5);
      // Crucible spout stays 3..7px cleanly ABOVE the mold channels so molten metal pours straight down into the mold
      expect(spoutHeightPx - moldTopPx).toBeGreaterThanOrEqual(2.5);
      expect(spoutHeightPx - moldTopPx).toBeLessThanOrEqual(7.5);
    }
  });

  it('aligns blacksmith hammer strike directly ON TOP of the horned anvil steel face across Quarry & Master Foundries', () => {
    const anvilThemes: Array<{ theme: ForgeStationTheme; nodeId: string; tierId?: string }> = [
      { theme: 'starfall_quarry', nodeId: 'anvil_tutorial_grove' },
      { theme: 'ironpeak_forge', nodeId: 'anvil_ironpeak' },
      { theme: 'valenhold_foundry', nodeId: 'anvil_valenhold_forge', tierId: 'foundry_t3' },
      { theme: 'guild_foundry', nodeId: 'guild_anvil', tierId: 'foundry_t3' }
    ];

    const strikeHand = getSkillingHandAnchor('skill_smith_strike');
    // Hammer head extends ~9.5px forward along -8 deg strike angle -> dy ≈ -1.3px
    const hammerHeadX = strikeHand.mainHx + 9.4;
    const hammerHeadY = strikeHand.mainHy - 1.3;

    for (const c of anvilThemes) {
      const anchors = getForgeStationAnchors(c.theme);
      const stand = getFoundryWorkstationOffset('anvil', c.nodeId, c.tierId);
      const hitX = heroToolWorldX(stand.x, stand.facingLeft, hammerHeadX);
      const hitHeightPx = heroToolHeightAboveGroundPx(stand.y, hammerHeadY);
      const anvilTopPx = anchors.anvil.yAbove * 32;

      // Dead-on anvil face horizontally & vertically (within 2.5px — never hitting the oak stump below!)
      expect(Math.abs(hitX - anchors.anvil.x) * 32).toBeLessThanOrEqual(2.5);
      expect(Math.abs(hitHeightPx - anvilTopPx)).toBeLessThanOrEqual(2.5);
    }
  });

  it('aligns Quarry & Master Foundry armor stake, grindstone wheel, and quench barrel contacts', () => {
    const quarryAnchors = getForgeStationAnchors('starfall_quarry');
    expect(quarryAnchors.hasSeparateMoldBench).toBe(true);
    expect(quarryAnchors.hasCompactArmorStake).toBe(true);

    // Quarry Forge facingLeft keeps the hero standing on the quarry stonework while working West Mold & Quench Barrel
    const quarryMold = getFoundryWorkstationOffset('mold', 'anvil_tutorial_grove');
    const quarryQuench = getFoundryWorkstationOffset('quench', 'anvil_tutorial_grove');
    expect(quarryMold.facingLeft).toBe(true);
    expect(quarryQuench.facingLeft).toBe(true);

    const quenchHand = getSkillingHandAnchor('skill_smith_quench_b');
    const quenchTipX = heroToolWorldX(quarryQuench.x, quarryQuench.facingLeft, quenchHand.mainHx + 6);
    expect(Math.abs(quenchTipX - quarryAnchors.quench.x) * 32).toBeLessThanOrEqual(3);

    const grindStand = getFoundryWorkstationOffset('grindstone', 'anvil_tutorial_grove');
    const grindHand = getSkillingHandAnchor('skill_smith_grind_b');
    const grindTipX = heroToolWorldX(grindStand.x, grindStand.facingLeft, grindHand.mainHx + 6);
    expect(Math.abs(grindTipX - quarryAnchors.grindstone.x) * 32).toBeLessThanOrEqual(3);

    const armorStand = getFoundryWorkstationOffset('armor_bench', 'anvil_tutorial_grove');
    const rivetHand = getSkillingHandAnchor('skill_smith_rivet_b');
    const rivetTipX = heroToolWorldX(armorStand.x, armorStand.facingLeft, rivetHand.mainHx + 6);
    expect(Math.abs(rivetTipX - quarryAnchors.armorBench.x) * 32).toBeLessThanOrEqual(3);

    // Smelting Bronze Bar at Quarry Forge transitions cleanly to the facingLeft Cast-Iron Mold Bench during smelt_pour
    const smeltPourFrame = resolveSmithingSpectacle(
      6200,
      1000,
      11000,
      'Smelting Bronze Bar',
      'bronze_bar',
      'anvil_tutorial_grove'
    );
    expect(smeltPourFrame.stage).toBe('smelt_pour');
    expect(smeltPourFrame.station).toBe('mold');
    expect(smeltPourFrame.facingLeft).toBe(true);
  });

  it('aligns Tier 1 campfire chopping stump and compact Field Kitchen side serving shelf', () => {
    const campPrep = getKitchenWorkstationOffset('prep', 'campfire_frostpeak', 'campfire_t1');
    const campHearth = getKitchenWorkstationOffset('hearth', 'campfire_frostpeak', 'campfire_t1');
    // Campfire prep block stands distinct from the roaring fire ring
    expect(campPrep.x).toBeLessThan(campHearth.x - 0.4);

    const fieldPlate = getKitchenWorkstationOffset('plate', 'campfire_tutorial_grove', 'kitchen_t2');
    const fieldHearth = getKitchenWorkstationOffset('hearth', 'campfire_tutorial_grove', 'kitchen_t2');
    // Field Kitchen plating steps cleanly over to the East oak serving shelf
    expect(fieldPlate.x).toBeGreaterThan(fieldHearth.x + 0.4);

    const cookServe = resolveCookingSpectacle(
      9600,
      1000,
      10000,
      'Cooking Grilled Perch',
      'grilled_perch',
      'campfire_tutorial_grove',
      'kitchen_t2'
    );
    expect(cookServe.stage).toBe('serve_reveal');
    expect(cookServe.facingLeft).toBe(false);
  });

  it('walks through all 5 Herblore Alchemy stages aligned to Mortar, Cauldron, and Vial Rack with recipe palettes', () => {
    const anchors = getCauldronStationAnchors();
    const t0 = 1000;
    const dur = 10000;
    const sampleFracs = [0.08, 0.32, 0.55, 0.80, 0.94];
    const frames = sampleFracs.map((f) =>
      resolveHerbloreSpectacle(t0 + dur * f, t0, t0 + dur, 'Brewing Greater Crimson Potion', 'greater_health_potion')
    );

    expect(frames.map((f) => f.stage)).toEqual(HERBLORE_SPECTACLE_ACTS.map((a) => a.stage));
    expect(frames.every((f) => isPropSkillingPose(f.pose))).toBe(true);

    // Mortar faces left toward West Mortar (-0.88t); Cauldron & Vial Rack face right toward Center (0) & East (+0.88t)
    const mortarStand = getCauldronWorkstationOffset('mortar');
    const cauldronStand = getCauldronWorkstationOffset('cauldron');
    const vialStand = getCauldronWorkstationOffset('vial_rack');
    expect(mortarStand.facingLeft).toBe(true);
    expect(cauldronStand.facingLeft).toBe(false);
    expect(vialStand.facingLeft).toBe(false);

    const grindHand = getSkillingHandAnchor('skill_brew_grind_b');
    const pestleX = heroToolWorldX(mortarStand.x, mortarStand.facingLeft, grindHand.mainHx + 4);
    const pestleHeightPx = heroToolHeightAboveGroundPx(mortarStand.y, grindHand.mainHy + 3);
    expect(Math.abs(pestleX - anchors.mortar.x) * 32).toBeLessThanOrEqual(3);
    // Pestle tip lands squarely inside the granite mortar bowl (14px top surface), not down on the wooden stump!
    expect(pestleHeightPx).toBeGreaterThanOrEqual(13);
    expect(pestleHeightPx).toBeLessThanOrEqual(17.5);

    // Infuse hand stays cleanly ABOVE the cauldron rim (22px) so herbs rain down into the opening
    const infuseHand = getSkillingHandAnchor('skill_brew_infuse');
    expect(heroToolHeightAboveGroundPx(cauldronStand.y, infuseHand.mainHy)).toBeGreaterThan(
      anchors.cauldronRim.yAbove * 32
    );

    // Live continuous cauldron stirring ladle sweeps 360° strictly inside the open cauldron rim (never missing the pot!)
    const ts = 32;
    const rimX = 160;
    const rimY = 190 - anchors.cauldronRim.yAbove * ts;
    const stirHand = getSkillingHandAnchor('skill_brew_stir_a');
    const stirHandWorldX = rimX + heroToolWorldX(cauldronStand.x, cauldronStand.facingLeft, stirHand.mainHx) * ts;
    const stirHandWorldY = 190 - heroToolHeightAboveGroundPx(cauldronStand.y, stirHand.mainHy);
    expect(stirHandWorldY).toBeLessThan(rimY); // Hand sits cleanly above the cauldron rim
    for (let step = 0; step < 8; step++) {
      const stir = computeCauldronStirGeometry(rimX, rimY, stirHandWorldX, stirHandWorldY, ts, step * 165);
      expect(Math.abs(stir.tipX - rimX)).toBeLessThanOrEqual(ts * 0.16);
      expect(Math.abs(stir.tipY - rimY)).toBeLessThanOrEqual(ts * 0.06);
      expect(stir.gripY).toBeLessThan(rimY - ts * 0.05);
      expect(stir.handleTopY).toBeLessThan(stir.gripY);
    }

    const bottleHand = getSkillingHandAnchor('skill_brew_bottle');
    const flaskX = heroToolWorldX(vialStand.x, vialStand.facingLeft, bottleHand.mainHx + 4);
    expect(Math.abs(flaskX - anchors.vialRack.x) * 32).toBeLessThanOrEqual(3.5);
    expect(heroToolHeightAboveGroundPx(vialStand.y, bottleHand.mainHy)).toBeGreaterThan(
      anchors.vialRack.yAbove * 32 + 2
    );

    // Distinct authentic brew palettes per potion family (including Sapphire Potion by label or templateId!)
    expect(resolveHerblorePalette('greater_health_potion').paletteId).toBe('crimson_vitality');
    expect(resolveHerblorePalette('elixir_arcana').paletteId).toBe('azure_arcana');
    expect(resolveHerblorePalette(null, 'Brewing Sapphire Potion').paletteId).toBe('azure_arcana');
    expect(resolveHerblorePalette('cleanse_draught').paletteId).toBe('glacial_purity');
    expect(resolveHerblorePalette('elixir_might').paletteId).toBe('amber_vigor');
    expect(resolveHerblorePalette('elixir_ironbark').paletteId).toBe('emerald_ward');

    // Calm, natural artisan walking speeds across potion making, forging, and runecrafting
    expect(HERBLORE_WALK_SPEED).toBeGreaterThanOrEqual(1.2);
    expect(HERBLORE_WALK_SPEED).toBeLessThanOrEqual(1.75);
    expect(SMITHING_WALK_SPEED_OUTDOOR).toBeGreaterThanOrEqual(1.4);
    expect(SMITHING_WALK_SPEED_OUTDOOR).toBeLessThanOrEqual(2.0);
    expect(SMITHING_WALK_SPEED_INDOOR).toBeGreaterThanOrEqual(1.8);
    expect(SMITHING_WALK_SPEED_INDOOR).toBeLessThanOrEqual(2.35);
    expect(RUNECRAFTING_WALK_SPEED).toBeGreaterThanOrEqual(1.4);
    expect(RUNECRAFTING_WALK_SPEED).toBeLessThanOrEqual(1.9);
  });

  it('walks through all 6 Runecrafting Altar acts aligned to Dais and West/East Runestones with elemental palettes', () => {
    const anchors = getRuneAltarStationAnchors();
    const t0 = 2000;
    const dur = 10000;
    const sampleFracs = [0.08, 0.25, 0.42, 0.62, 0.80, 0.94];
    const frames = sampleFracs.map((f) =>
      resolveRunecraftingSpectacle(t0 + dur * f, t0, t0 + dur, 'Attuning Ember Surge Rune', 'ember_surge_rune')
    );

    expect(frames.map((f) => f.stage)).toEqual(RUNECRAFTING_SPECTACLE_ACTS.map((a) => a.stage));
    expect(frames.every((f) => isPropSkillingPose(f.pose))).toBe(true);

    // Hero faces right at West Pillar and faces left at East Pillar!
    const westStand = getRuneAltarWorkstationOffset('west_pillar');
    const eastStand = getRuneAltarWorkstationOffset('east_pillar');
    expect(westStand.facingLeft).toBe(false);
    expect(eastStand.facingLeft).toBe(true);
    expect(anchors.westPillar.x).toBeLessThan(0);
    expect(anchors.eastPillar.x).toBeGreaterThan(0);

    // Distinct elemental rune palettes
    expect(resolveRuneElementPalette('ember_surge_rune').elementId).toBe('solar_ember');
    expect(resolveRuneElementPalette('frostbite_ward_rune').elementId).toBe('cryo_frost');
    expect(resolveRuneElementPalette('aegis_ward_rune').elementId).toBe('sanctum_gold');
    expect(resolveRuneElementPalette('astral_overcharge_rune').elementId).toBe('astral_star');
    expect(resolveRuneElementPalette('waystone_rune').elementId).toBe('waystone_arcane');
  });
});
