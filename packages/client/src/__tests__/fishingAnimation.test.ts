import {
  COOKING_RECIPES,
  FISHING_SPOT_TIERS,
  getCookingStationTier,
  getFishingToolStyle,
  getZoneBlueprintById,
  isIndoorCookingStation,
  ITEM_TEMPLATES,
  rollFishForSpot,
  type FishingToolStyle,
  type ZoneMapData
} from '@lutik/shared';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { formatSkillingStatusText } from '../skillingMiniGame';
import {
  getBackToolGeometry,
  getFishingHandAnchor,
  getPickaxePalette,
  getSkillingHandAnchor,
  getWoodaxePalette,
  isFishingPose,
  isPropSkillingPose,
  isSkillingPose,
  type CharacterPose
} from '../characterSprites';
import {
  DISH_SPECTACLE_PROFILES,
  getDishSpectacleProfile,
  getKitchenWorkstationOffset,
  isGrandKitchenNode,
  resolveCookingSpectacle
} from '../cookingSpectacle';
import {
  getFoundryWorkstationOffset,
  resolveMetalPalette,
  resolveSmithingSpectacle,
  SMITHING_DISCIPLINE_PROFILES
} from '../smithingSpectacle';
import {
  computeAutoReelDurationMs,
  computeDynamicReelFeel,
  FISHING_CATCH_OUTRO_MS,
  FISHING_INTRO_TOTAL_MS,
  FISHING_TIMING,
  FISH_SPECIES_PROFILES,
  getFishingActionButtonLabel,
  getFishingIntroStatusText,
  getFishingMissedStatusText,
  getFishingNibbleStatusText,
  getFishingToolPalette,
  getFishSpeciesProfile,
  normalizeFishingBiteDelayMs,
  resolveFishingIntroPhase,
  resolveFishingOutroPhase,
  resolveFishingWaterVisualTarget,
  shouldShowFishingSpotLabel
} from '../fishingAnimation';
import { drawPlayerFishingPass } from '../fishingRenderer';
import { getLocalPlaytestSession } from '../localPlaytest';
import { isFloatingMonsterSprite } from '../renderer';
import {
  buildZoneWaterFishEcosystem,
  stepWaterFishEcosystem
} from '../waterFishEcosystem';
import {
  resolveGatherSwingVisual,
  resolveWoodcutSwingVisual,
  WOODCUT_ATTACK_WINDOW_MS
} from '../woodcutAnimation';

describe('7-Stage Fishing Choreography, 5 Tool Styles, Fish-Specific Motion & Living Water Schools', () => {
  it('progresses deterministically through draw_rod, bait, cast_back, cast_fwd, and species-flavored wait nibbles', () => {
    const biteDelayMs = 4500;
    const p1 = resolveFishingIntroPhase(120, biteDelayMs, 'raw_perch');
    expect(p1.phase).toBe('draw_rod');
    expect(getFishingIntroStatusText(p1.phase, 'rod')).toContain('fishing rod');

    // Consecutive auto-recasts skip draw_rod and jump straight into baiting!
    const repeatP1 = resolveFishingIntroPhase(120, biteDelayMs, 'raw_perch', true);
    expect(repeatP1.phase).toBe('bait');

    const p2 = resolveFishingIntroPhase(FISHING_TIMING.drawRodMs + 250, biteDelayMs, 'raw_perch');
    expect(p2.phase).toBe('bait');
    expect(getFishingIntroStatusText(p2.phase, 'rod')).toContain('bait');

    const p3 = resolveFishingIntroPhase(FISHING_TIMING.drawRodMs + FISHING_TIMING.baitMs + 100, biteDelayMs, 'raw_perch');
    expect(p3.phase).toBe('cast_back');

    const p4 = resolveFishingIntroPhase(
      FISHING_TIMING.drawRodMs + FISHING_TIMING.baitMs + FISHING_TIMING.castBackMs + 150,
      biteDelayMs,
      'raw_perch'
    );
    expect(p4.phase).toBe('cast_fwd');
    expect(getFishingIntroStatusText(p4.phase, 'rod')).toContain('Casting');

    const waitSpan = biteDelayMs - FISHING_INTRO_TOTAL_MS;
    // Heavy predator (1 slow deep tug at ~56%) vs quick nibbler (2 taps at ~36% & ~64%)
    const pikeWait = resolveFishingIntroPhase(FISHING_INTRO_TOTAL_MS + waitSpan * 0.56, biteDelayMs, 'raw_moonfin');
    expect(pikeWait.phase).toBe('wait');
    expect(pikeWait.teaseNibble).toBeGreaterThan(0.5);
    const perchTap1 = resolveFishingIntroPhase(FISHING_INTRO_TOTAL_MS + waitSpan * 0.36, biteDelayMs, 'raw_perch');
    const perchTap2 = resolveFishingIntroPhase(FISHING_INTRO_TOTAL_MS + waitSpan * 0.64, biteDelayMs, 'raw_perch');
    expect(perchTap1.teaseNibble).toBeGreaterThan(0.5);
    expect(perchTap2.teaseNibble).toBeGreaterThan(0.5);

    expect(normalizeFishingBiteDelayMs({ biteDelayMs: 900 })).toBeGreaterThanOrEqual(
      FISHING_INTRO_TOTAL_MS + 650
    );
    expect(normalizeFishingBiteDelayMs({ biteDelayMs: 5200 })).toBe(5200);

    // Higher difficulty fights take longer to reel in; higher poleTier/level reels faster
    const easyReelMs = computeAutoReelDurationMs(0.25, 2, 5);
    const hardReelMs = computeAutoReelDurationMs(0.75, 2, 5);
    const masterReelMs = computeAutoReelDurationMs(0.75, 4, 10);
    expect(hardReelMs).toBeGreaterThan(easyReelMs + 500);
    expect(masterReelMs).toBeLessThan(hardReelMs);
  });

  it('supports all 5 fishing tool styles, enforces Main + Rare 2-fish pools per spot, and keeps raw fish OSRS unstacked', () => {
    const toolMap: Array<[string, FishingToolStyle]> = [
      ['small_cast_net', 'net'],
      ['wooden_fishing_pole', 'rod'],
      ['riverwood_rod', 'rod'],
      ['willow_fly_rod', 'fly_rod'],
      ['barbed_fishing_spear', 'spear'],
      ['iron_harpoon', 'harpoon']
    ];
    const seenActionLabels = new Set<string>();
    const seenCastTexts = new Set<string>();
    for (const [tplId, style] of toolMap) {
      expect(ITEM_TEMPLATES[tplId]).toBeDefined();
      expect(ITEM_TEMPLATES[tplId]?.toolKind).toBe('fishing_pole');
      expect(getFishingToolStyle(tplId)).toBe(style);
      seenActionLabels.add(getFishingActionButtonLabel(style));
      seenCastTexts.add(getFishingIntroStatusText('cast_fwd', style));
    }
    expect(seenActionLabels.size).toBe(5);
    expect(seenCastTexts.size).toBe(5);

    // Every fishing spot tier has a required tool style and exactly 2 fish (1 Main + 1 Rare)
    const spotTiers = Object.entries(FISHING_SPOT_TIERS);
    expect(spotTiers.length).toBe(8);
    const coveredStyles = new Set<FishingToolStyle>();
    for (const [tierId, spot] of spotTiers) {
      coveredStyles.add(spot.requiredToolStyle);
      expect(spot.catches.length, `${tierId} should have exactly 1 Main + 1 Rare fish`).toBe(2);
      expect(spot.catches[0].weight).toBeGreaterThan(spot.catches[1].weight);
      for (const c of spot.catches) {
        expect(ITEM_TEMPLATES[c.templateId]?.stackable, `${c.templateId} should be OSRS non-stackable`).toBe(false);
      }
    }
    expect(coveredStyles).toEqual(new Set(['net', 'rod', 'fly_rod', 'spear', 'harpoon']));

    // Deterministic roll sweep on shallow_fish (Rod Pool) returns Main (raw_perch) more often than Rare (raw_trout)
    let mainCount = 0;
    let rareCount = 0;
    for (let i = 0; i < 100; i++) {
      const r = (i + 0.5) / 100;
      const caught = rollFishForSpot('shallow_fish', 5, 2, () => r, 0, 'rod').templateId;
      if (caught === 'raw_perch') mainCount++;
      else if (caught === 'raw_trout') rareCount++;
    }
    expect(mainCount + rareCount).toBe(100);
    expect(mainCount).toBeGreaterThan(rareCount);
  });

  it('gives distinct fight styles, rod bends, and breach tendencies per fish species even on the same rod', () => {
    const perch = getFishSpeciesProfile('raw_perch');
    const trout = getFishSpeciesProfile('raw_trout');
    const bass = getFishSpeciesProfile('raw_bass');
    const carp = getFishSpeciesProfile('raw_golden_carp');
    const pike = getFishSpeciesProfile('raw_moonfin');
    const salmon = getFishSpeciesProfile('raw_starlight_salmon');

    const fightStyles = new Set([
      perch.fightStyle,
      trout.fightStyle,
      bass.fightStyle,
      carp.fightStyle,
      pike.fightStyle,
      salmon.fightStyle
    ]);
    expect(fightStyles.size).toBe(6);

    // Same rod, different fish -> visibly different rod bend tension & jump profiles!
    expect(pike.bendMult).toBeGreaterThan(perch.bendMult + 0.5);
    expect(trout.breachChancePerSec).toBeGreaterThan(perch.breachChancePerSec * 3);
    expect(carp.lateralSpan).toBeGreaterThan(bass.lateralSpan + 0.4);

    // Every fish in every fishing spot has a dedicated visual/motion profile
    for (const spot of Object.values(FISHING_SPOT_TIERS)) {
      for (const c of spot.catches) {
        expect(FISH_SPECIES_PROFILES[c.templateId]).toBeDefined();
      }
    }

    const fastHaul = computeDynamicReelFeel({
      holding: true,
      inZone: true,
      fishSpeedNorm: 0.4,
      progress: 0.75,
      difficulty: 0.45,
      wavePhase: Math.PI / 2,
      toolStyle: 'rod',
      fishTemplateId: 'raw_bass'
    });
    const steadyFeather = computeDynamicReelFeel({
      holding: false,
      inZone: true,
      fishSpeedNorm: 0.35,
      progress: 0.4,
      difficulty: 0.45,
      wavePhase: 0,
      toolStyle: 'rod',
      fishTemplateId: 'raw_perch'
    });
    const surgingPull = computeDynamicReelFeel({
      holding: true,
      inZone: false,
      fishSpeedNorm: 0.85,
      progress: 0.5,
      difficulty: 0.7,
      wavePhase: Math.PI / 2,
      toolStyle: 'harpoon',
      fishTemplateId: 'raw_moonfin'
    });

    expect(fastHaul.reelSpeed).toBeGreaterThan(steadyFeather.reelSpeed + 0.4);
    expect(fastHaul.paceLabel).toBe('Reeling Fast!');
    expect(steadyFeather.paceLabel).toBe('Reeling Steady');
    expect(surgingPull.fishSurging).toBe(true);
    expect(surgingPull.tension).toBeGreaterThan(steadyFeather.tension + 0.3);
    expect(surgingPull.paceLabel).toBe('Ambush Lunge!');
  });

  it('runs catch_leap into bag_stow after catching a fish, and handles escaped cleanly', () => {
    const leap = resolveFishingOutroPhase(200, 'caught');
    expect(leap.phase).toBe('catch_leap');
    expect(leap.done).toBe(false);

    const stow = resolveFishingOutroPhase(FISHING_TIMING.catchLeapMs + 250, 'caught');
    expect(stow.phase).toBe('bag_stow');
    expect(stow.done).toBe(false);

    const done = resolveFishingOutroPhase(FISHING_CATCH_OUTRO_MS + 10, 'caught');
    expect(done.phase).toBe('bag_stow');
    expect(done.done).toBe(true);

    const escMid = resolveFishingOutroPhase(150, 'escaped');
    expect(escMid.phase).toBe('escaped');
    expect(escMid.done).toBe(false);
    expect(resolveFishingOutroPhase(FISHING_TIMING.escapedMs + 5, 'escaped').done).toBe(true);
  });

  it('populates living water fish schools matching every species in each body of water and keeps all fish off land', () => {
    // 1. Multi-spot, multi-level Mirrorlake Shores -> ALL 6 species from shallow + cove + deep spots swim in the lake!
    const mirrorlake = getZoneBlueprintById('mirrorlake')!.map;
    const lakeEco = buildZoneWaterFishEcosystem(mirrorlake);
    expect(lakeEco.bodies.length).toBeGreaterThanOrEqual(1);
    const lakeSpecies = new Set(lakeEco.fish.map((f) => f.speciesId));
    expect(lakeSpecies).toEqual(
      new Set([
        'raw_perch',
        'raw_trout',
        'raw_bass',
        'raw_golden_carp',
        'raw_moonfin',
        'raw_starlight_salmon'
      ])
    );
    expect(lakeEco.fish.length).toBeGreaterThanOrEqual(20);

    // Step 60 frames & verify every fish remains strictly in water/under-bridge tiles (never onto grass/dirt!)
    for (let step = 0; step < 60; step++) {
      stepWaterFishEcosystem(lakeEco, mirrorlake, 0.05, 1000 + step * 50, {
        x: 15.5,
        y: 8.5,
        mode: step % 2 === 0 ? 'attract' : 'scatter'
      });
    }
    for (const f of lakeEco.fish) {
      const tile = mirrorlake.tiles[Math.floor(f.y)]?.[Math.floor(f.x)];
      expect(tile === 'water' || tile === 'bridge').toBe(true);
    }

    // 2. Single-spot Valenhold Village Pond -> ONLY shallow_fish species (raw_perch & raw_trout), never deep lake species!
    const valenhold = getZoneBlueprintById('valenhold')!.map;
    const pondEco = buildZoneWaterFishEcosystem(valenhold);
    const pondSpecies = new Set(pondEco.fish.map((f) => f.speciesId));
    expect(pondSpecies).toEqual(new Set(['raw_perch', 'raw_trout']));
    expect(pondSpecies.has('raw_moonfin')).toBe(false);

    // 3. Isolated synthetic pond with no fishing spots -> 0 fish; with caldera_fish -> ONLY caldera species!
    const syntheticMap: ZoneMapData = {
      id: 'test_pond',
      name: 'Test Pond',
      subtitle: 'Test',
      width: 10,
      height: 10,
      isSafeZone: true,
      spawnX: 1,
      spawnY: 1,
      tiles: Array.from({ length: 10 }, (_, y) =>
        Array.from({ length: 10 }, (_, x) => (x >= 3 && x <= 6 && y >= 3 && y <= 6 ? 'water' : 'grass'))
      ),
      npcs: [],
      portals: [],
      resourceNodes: [
        {
          id: 'test_caldera_spot',
          kind: 'fishing_spot',
          tierId: 'caldera_fish',
          name: 'Thermal Vent',
          x: 4,
          y: 4,
          reqLevel: 9,
          hp: 1,
          maxHp: 1,
          depletedUntil: 0,
          respawnMs: 0
        }
      ]
    };
    const synthEco = buildZoneWaterFishEcosystem(syntheticMap);
    expect(new Set(synthEco.fish.map((f) => f.speciesId))).toEqual(
      new Set(['raw_starlight_salmon', 'raw_cinderfish'])
    );
  });

  it('defines pixel-aligned hand & satchel anchors for every fishing pose and hydrates LakeAngler with all 5 tool styles', () => {
    const fishingPoses: CharacterPose[] = [
      'fish_draw_rod',
      'fish_bait',
      'fish_cast_back',
      'fish_cast_fwd',
      'fish_wait',
      'fish_reel_a',
      'fish_reel_b',
      'fish_reel_brace',
      'fish_catch_hold',
      'fish_bag_stow'
    ];
    for (const p of fishingPoses) {
      expect(isFishingPose(p)).toBe(true);
      const a = getFishingHandAnchor(p);
      expect(Number.isFinite(a.rodHx) && Number.isFinite(a.rodHy)).toBe(true);
      expect(Number.isFinite(a.offHx) && Number.isFinite(a.offHy)).toBe(true);
      expect(Number.isFinite(a.bagX) && Number.isFinite(a.bagY)).toBe(true);
    }
    expect(isFishingPose('idle')).toBe(false);
    expect(getFishingHandAnchor('fish_reel_a').offHy).toBeLessThan(getFishingHandAnchor('fish_reel_b').offHy);

    // Round 35 Clean Animation Invariants:
    // 1. draw_rod reaches directly to the hip bag to pull the tool out cleanly
    const drawA = getFishingHandAnchor('fish_draw_rod');
    expect(Math.hypot(drawA.rodHx - drawA.bagX, drawA.rodHy - drawA.bagY)).toBeLessThanOrEqual(4);
    // 2. cast_back coils cleanly behind the rear shoulder (never slicing across face)
    const backA = getFishingHandAnchor('fish_cast_back');
    expect(backA.rodHx).toBeLessThan(18);
    // 3. catch_hold lowers the tool hand down to waist/hip while offhand holds fish cleanly forward (zero face clipping!)
    const catchA = getFishingHandAnchor('fish_catch_hold');
    expect(catchA.rodHy).toBeGreaterThan(catchA.offHy + 4);
    // 4. All intro status strings are complete phrases with zero trailing ellipsis clipping
    const styles: FishingToolStyle[] = ['net', 'rod', 'fly_rod', 'spear', 'harpoon'];
    const phases: Array<'draw_rod' | 'bait' | 'cast_back' | 'cast_fwd' | 'wait'> = [
      'draw_rod',
      'bait',
      'cast_back',
      'cast_fwd',
      'wait'
    ];
    for (const s of styles) {
      for (const ph of phases) {
        const text = getFishingIntroStatusText(ph, s);
        const bagText = getFishingIntroStatusText(ph, s, true);
        expect(text, `${s}/${ph} must not contain ellipsis`).not.toMatch(/\.{2,}|…/);
        expect(bagText, `${s}/${ph} fromBag must not contain ellipsis`).not.toMatch(/\.{2,}|…/);
        expect(text.length, `${s}/${ph} text unexpectedly verbose`).toBeLessThanOrEqual(34);
        expect(bagText.length, `${s}/${ph} fromBag text unexpectedly verbose`).toBeLessThanOrEqual(34);
      }
    }
    expect(getFishingIntroStatusText('wait', 'net')).toBe('Waiting for a school of fish');

    const session = getLocalPlaytestSession();
    expect(session.characters.length).toBe(14);
    expect(session.characters.some((c) => c.id === 'pt_starfall_brew')).toBe(true);
    expect(session.account.maxCharacterSlots).toBe(15);
    expect(session.account.email).toContain('10× XP');
    const angler = session.characters.find((c) => c.name === 'LakeAngler');
    expect(angler).toBeDefined();
    expect(angler?.slotIndex).toBe(11);
    expect(angler?.zoneId).toBe('mirrorlake');
    expect(angler?.equipped?.weapon).toBe('iron_runeblade');
  });

  it('matches every equipped fishing tool 1:1 to its canonical itemSprites.ts color palette', () => {
    const ash = getFishingToolPalette('wooden_fishing_pole');
    expect(ash.shaft).toBe('#966237');
    expect(ash.reel).toBe('#8c8378');
    expect(ash.accent).toBe('#e03c31');

    const riverwood = getFishingToolPalette('riverwood_rod');
    expect(riverwood.shaft).toBe('#7a4926');
    expect(riverwood.reel).toBe('#d9a441');
    expect(riverwood.accent).toBe('#e03c31');

    // Starlight Rod & Starlight Fly Rod must be sapphire/cyan blue matching itemSprites.ts (never random purple!)
    const starlightRod = getFishingToolPalette('starlight_rod');
    expect(starlightRod.shaft).toBe('#3d8fd6');
    expect(starlightRod.dark).toBe('#1f4d78');
    expect(starlightRod.accent).toBe('#6fe6ff');

    const willowFly = getFishingToolPalette('willow_fly_rod');
    expect(willowFly.shaft).toBe('#65a30d');
    expect(willowFly.accent).toBe('#fb7185');

    const starlightFly = getFishingToolPalette('starlight_fishing_rod');
    expect(starlightFly.shaft).toBe('#38bdf8');
    expect(starlightFly.line).toBe('#f0abfc');
    expect(starlightFly.accent).toBe('#fde047');

    // Cast Net, Spear, and Harpoons match their woven/lash/magma icon palettes 1:1
    const net = getFishingToolPalette('small_cast_net');
    expect(net.meshLight).toBe('#d7b47c');
    expect(net.meshDark).toBe('#7a5a33');
    expect(net.sinker).toBe('#64748b');

    const spear = getFishingToolPalette('barbed_fishing_spear');
    expect(spear.shaft).toBe('#6b4222');
    expect(spear.lash).toBe('#d6b174');
    expect(spear.accent).toBe('#cbd5e1');

    const ironHarp = getFishingToolPalette('iron_harpoon');
    expect(ironHarp.shaft).toBe('#475569');
    expect(ironHarp.line).toBe('#c89b63');

    const obsHarp = getFishingToolPalette('obsidian_rod');
    expect(obsHarp.shaft).toBe('#312e45');
    expect(obsHarp.accent).toBe('#f97316');
    expect(obsHarp.line).toBe('#fb923c');
  });

  it('defines articulated poses and finite hand anchors for every non-fishing life skill', () => {
    const toolSwingPoses: CharacterPose[] = [
      'skill_chop_ready',
      'skill_chop_windup',
      'skill_chop_swing',
      'skill_chop_hit',
      'skill_mine_ready',
      'skill_mine_raise',
      'skill_mine_swing',
      'skill_mine_strike'
    ];
    const propPoses: CharacterPose[] = [
      'skill_cook_prep_set',
      'skill_cook_logs_a',
      'skill_cook_logs_b',
      'skill_cook_chop_up',
      'skill_cook_chop_down',
      'skill_cook_slice_a',
      'skill_cook_slice_b',
      'skill_cook_bellows_a',
      'skill_cook_bellows_b',
      'skill_cook_oven_stoke',
      'skill_cook_baste_a',
      'skill_cook_baste_b',
      'skill_cook_spice_a',
      'skill_cook_spice_b',
      'skill_cook_stew_a',
      'skill_cook_stew_b',
      'skill_cook_a',
      'skill_cook_b',
      'skill_cook_serve',
      'skill_smith_load_a',
      'skill_smith_load_b',
      'skill_smith_bellows_a',
      'skill_smith_bellows_b',
      'skill_smith_pour_a',
      'skill_smith_pour_b',
      'skill_smith_raise',
      'skill_smith_strike',
      'skill_smith_rivet_a',
      'skill_smith_rivet_b',
      'skill_smith_quench_a',
      'skill_smith_quench_b',
      'skill_smith_grind_a',
      'skill_smith_grind_b',
      'skill_smith_reveal',
      'skill_forage_kneel',
      'skill_forage_snip',
      'skill_brew_stir_a',
      'skill_brew_stir_b',
      'skill_rune_channel',
      'skill_rune_pulse'
    ];
    for (const p of toolSwingPoses) {
      expect(isSkillingPose(p)).toBe(true);
      expect(isPropSkillingPose(p)).toBe(false);
      const a = getSkillingHandAnchor(p);
      expect(Number.isFinite(a.mainHx) && Number.isFinite(a.mainHy)).toBe(true);
      expect(Number.isFinite(a.offHx) && Number.isFinite(a.offHy)).toBe(true);
    }
    for (const p of propPoses) {
      expect(isSkillingPose(p)).toBe(true);
      expect(isPropSkillingPose(p)).toBe(true);
      const a = getSkillingHandAnchor(p);
      expect(Number.isFinite(a.mainHx) && Number.isFinite(a.mainHy)).toBe(true);
      expect(Number.isFinite(a.offHx) && Number.isFinite(a.offHy)).toBe(true);
    }
    expect(isSkillingPose('idle')).toBe(false);
    expect(isSkillingPose('fish_wait')).toBe(false);
    // Chop hit drives main hand noticeably lower/forward than chop windup, with swing sweeping between them!
    expect(getSkillingHandAnchor('skill_chop_swing').mainHy).toBeGreaterThan(
      getSkillingHandAnchor('skill_chop_windup').mainHy
    );
    expect(getSkillingHandAnchor('skill_chop_hit').mainHy).toBeGreaterThan(
      getSkillingHandAnchor('skill_chop_swing').mainHy
    );
    // 4-phase Woodcutting choreography: ready -> windup -> swing (with cleave arc) -> hit (with impact burst & forward lean) -> ready -> windup
    const initReady = resolveWoodcutSwingVisual({ serverNow: 1000, sessionElapsedMs: 100 });
    expect(initReady.pose).toBe('skill_chop_ready');
    const initWindup = resolveWoodcutSwingVisual({ serverNow: 1400, sessionElapsedMs: 500 });
    expect(initWindup.pose).toBe('skill_chop_windup');
    expect(initWindup.leanTowardTrunkPx).toBeLessThan(0);

    const strikeUntil = 2000 + WOODCUT_ATTACK_WINDOW_MS;
    const midSwing = resolveWoodcutSwingVisual({ serverNow: 2040, attackAnimUntil: strikeUntil, sessionElapsedMs: 1000 });
    expect(midSwing.pose).toBe('skill_chop_swing');
    expect(midSwing.cleaveArcAlpha).toBeGreaterThan(0.5);
    expect(midSwing.leanTowardTrunkPx).toBeGreaterThan(0);

    const trunkHit = resolveWoodcutSwingVisual({ serverNow: 2150, attackAnimUntil: strikeUntil, sessionElapsedMs: 1110 });
    expect(trunkHit.pose).toBe('skill_chop_hit');
    expect(trunkHit.isImpacting).toBe(true);
    expect(trunkHit.impactProgress).toBeGreaterThan(0);
    expect(trunkHit.leanTowardTrunkPx).toBeGreaterThan(midSwing.leanTowardTrunkPx);

    const pullBack = resolveWoodcutSwingVisual({ serverNow: strikeUntil + 120, attackAnimUntil: strikeUntil, sessionElapsedMs: 1500 });
    expect(pullBack.pose).toBe('skill_chop_ready');

    const nextWindup = resolveWoodcutSwingVisual({ serverNow: strikeUntil + 400, attackAnimUntil: strikeUntil, sessionElapsedMs: 2000 });
    expect(nextWindup.pose).toBe('skill_chop_windup');
    expect(nextWindup.leanTowardTrunkPx).toBeLessThan(0);

    // 4-phase Mining choreography: ready -> raise (unobstructed rear hoist) -> swing (arc) -> strike (sparks) -> ready -> raise
    expect(getSkillingHandAnchor('skill_mine_swing').mainHy).toBeGreaterThan(
      getSkillingHandAnchor('skill_mine_raise').mainHy
    );
    expect(getSkillingHandAnchor('skill_mine_strike').mainHy).toBeGreaterThan(
      getSkillingHandAnchor('skill_mine_swing').mainHy
    );
    const mineInitReady = resolveGatherSwingVisual('mining', { serverNow: 1000, sessionElapsedMs: 90 });
    expect(mineInitReady.pose).toBe('skill_mine_ready');
    const mineInitRaise = resolveGatherSwingVisual('mining', { serverNow: 1300, sessionElapsedMs: 320 });
    expect(mineInitRaise.pose).toBe('skill_mine_raise');
    expect(mineInitRaise.leanTowardTrunkPx).toBeLessThan(0);
    const mineSwing = resolveGatherSwingVisual('mining', { serverNow: 2040, attackAnimUntil: strikeUntil, sessionElapsedMs: 1000 });
    expect(mineSwing.pose).toBe('skill_mine_swing');
    expect(mineSwing.cleaveArcAlpha).toBeGreaterThan(0.5);
    const mineStrike = resolveGatherSwingVisual('mining', { serverNow: 2150, attackAnimUntil: strikeUntil, sessionElapsedMs: 1110 });
    expect(mineStrike.pose).toBe('skill_mine_strike');
    expect(mineStrike.isImpacting).toBe(true);
    expect(mineStrike.impactProgress).toBeGreaterThan(0);
    const minePullBack = resolveGatherSwingVisual('mining', { serverNow: strikeUntil + 120, attackAnimUntil: strikeUntil, sessionElapsedMs: 1500 });
    expect(minePullBack.pose).toBe('skill_mine_ready');
    const mineNextRaise = resolveGatherSwingVisual('mining', { serverNow: strikeUntil + 380, attackAnimUntil: strikeUntil, sessionElapsedMs: 1850 });
    expect(mineNextRaise.pose).toBe('skill_mine_raise');
    // Cleaver chop down drives main hand noticeably lower than cleaver chop up
    expect(getSkillingHandAnchor('skill_cook_chop_down').mainHy).toBeGreaterThan(
      getSkillingHandAnchor('skill_cook_chop_up').mainHy
    );
    // Sashimi slice B sweeps forward well ahead of slice A windup
    expect(getSkillingHandAnchor('skill_cook_slice_b').mainHx).toBeGreaterThan(
      getSkillingHandAnchor('skill_cook_slice_a').mainHx
    );
    // Basting lift B raises spoon noticeably above pan dip A
    expect(getSkillingHandAnchor('skill_cook_baste_b').mainHy).toBeLessThan(
      getSkillingHandAnchor('skill_cook_baste_a').mainHy
    );
    // Forage snip lifts offhand herb sprig higher than kneel poise; rune pulse surges palms forward/higher
    expect(getSkillingHandAnchor('skill_forage_snip').offHy).toBeLessThan(
      getSkillingHandAnchor('skill_forage_kneel').offHy
    );
    expect(getSkillingHandAnchor('skill_rune_pulse').mainHy).toBeLessThan(
      getSkillingHandAnchor('skill_rune_channel').mainHy
    );
  });

  it('gives every single cooking recipe its own unique walk-around dish choreography, log-loading act, station tiers, and farm/bakery presets', () => {
    const start = 10000;
    const until = 20000; // 10.0s normalized timeline for crisp fraction checks

    // 1. Every single dish in COOKING_RECIPES has a dedicated styleId, starts with prep_setup -> load_logs, ends with serve_reveal, and scales duration with station tier!
    const styleIds = new Set<string>();
    for (const rec of COOKING_RECIPES) {
      const profile = DISH_SPECTACLE_PROFILES[rec.outputTemplateId];
      expect(profile, `Missing dedicated spectacle profile for ${rec.outputTemplateId}`).toBeDefined();
      styleIds.add(profile.styleId);
      expect(profile.acts.length).toBeGreaterThanOrEqual(5);
      expect(profile.acts[0].stage).toBe('prep_setup');
      expect(profile.acts[1].stage).toBe('load_logs');
      expect(profile.acts[profile.acts.length - 1].stage).toBe('serve_reveal');
      if (rec.reqStationTier === 1) expect(rec.cookDurationMs).toBeGreaterThanOrEqual(4800);
      if (rec.reqStationTier === 2) expect(rec.cookDurationMs).toBeGreaterThanOrEqual(5600);
      if (rec.reqStationTier === 3) expect(rec.cookDurationMs).toBeGreaterThanOrEqual(6800);
      if (rec.reqStationTier === 4) expect(rec.cookDurationMs).toBeGreaterThanOrEqual(8000);
    }
    expect(styleIds.size).toBe(COOKING_RECIPES.length);

    // 2. Spot-check the full natural workflow + dramatically different per-dish choreographies!
    // Grilled Silver Perch: Set Catch at Prep -> Load Logs at Hearth -> Cleaver Fillet -> Grill Flip -> Plate!
    const perchSetup = resolveCookingSpectacle(start + 600, start, until, 'Cooking Grilled Silver Perch', 'grilled_perch', 'campfire_mirrorlake');
    const perchLogs = resolveCookingSpectacle(start + 2200, start, until, 'Cooking Grilled Silver Perch', 'grilled_perch', 'campfire_mirrorlake');
    const perchChop = resolveCookingSpectacle(start + 4500, start, until, 'Cooking Grilled Silver Perch', 'grilled_perch', 'campfire_mirrorlake');
    const perchGrill = resolveCookingSpectacle(start + 7200, start, until, 'Cooking Grilled Silver Perch', 'grilled_perch', 'campfire_mirrorlake');
    expect(perchSetup.stage).toBe('prep_setup');
    expect(perchSetup.station).toBe('prep');
    expect(perchSetup.pose).toBe('skill_cook_prep_set');
    expect(perchLogs.stage).toBe('load_logs');
    expect(perchLogs.station).toBe('hearth');
    expect(['skill_cook_logs_a', 'skill_cook_logs_b']).toContain(perchLogs.pose);
    expect(perchLogs.beatCallout).toBe('FIRE UP!');
    expect(perchChop.stage).toBe('prep_chop');
    expect(perchGrill.stage).toBe('flambe_sear');

    // Seared Brook Trout: Herb Mince -> Copper Skillet Butter-Basting!
    const troutBaste = resolveCookingSpectacle(start + 7000, start, until, 'Cooking Seared Brook Trout', 'seared_trout');
    expect(troutBaste.stage).toBe('skillet_baste');
    expect(['skill_cook_baste_a', 'skill_cook_baste_b']).toContain(troutBaste.pose);
    expect(troutBaste.badgeLabel).toBe('Baste');

    // Smoked River Bass: Load Birch Logs -> Score Fillets -> Leather Hearth Bellows Smoke-Out!
    const bassSlice = resolveCookingSpectacle(start + 3600, start, until, 'Cooking Smoked River Bass', 'smoked_bass');
    const bassSmoke = resolveCookingSpectacle(start + 5600, start, until, 'Cooking Smoked River Bass', 'smoked_bass');
    expect(bassSlice.stage).toBe('prep_slice');
    expect(bassSmoke.stage).toBe('hearth_smoke');
    expect(['skill_cook_bellows_a', 'skill_cook_bellows_b']).toContain(bassSmoke.pose);

    // Moonfin Fillet (Tier 3 Indoor Tavern Kitchen): Sashimi Slicing -> Lunar Citrus Zest -> Cyan-Violet Torch Sear!
    const moonSlice = resolveCookingSpectacle(start + 3800, start, until, 'Cooking Moonfin Fillet', 'moonfin_fillet', 'kitchen_valenhold_tavern');
    const moonSpice = resolveCookingSpectacle(start + 6000, start, until, 'Cooking Moonfin Fillet', 'moonfin_fillet', 'kitchen_valenhold_tavern');
    const moonTorch = resolveCookingSpectacle(start + 7800, start, until, 'Cooking Moonfin Fillet', 'moonfin_fillet', 'kitchen_valenhold_tavern');
    expect(moonSlice.stage).toBe('prep_slice');
    expect(moonSlice.isIndoorKitchen).toBe(true);
    expect(moonSlice.stationTier).toBe(3);
    expect(moonSpice.stage).toBe('spice_dust');
    expect(moonTorch.stage).toBe('flambe_sear');
    expect(moonTorch.flameColors[1]).toBe('#38bdf8'); // lunar cyan torch flame!

    // Spiced Oasis Koi: Chili Dice -> High-Altitude Saffron Rain -> Blazing Wok Flambé!
    const koiSpice = resolveCookingSpectacle(start + 5500, start, until, 'Cooking Spiced Oasis Koi', 'spiced_oasis_koi');
    expect(koiSpice.stage).toBe('spice_dust');
    expect(['skill_cook_spice_a', 'skill_cook_spice_b']).toContain(koiSpice.pose);

    // Starlight Salmon Stew (Tier 4 Master Kitchen): Elderwood -> Roots -> Hearth Boil -> Copper Cauldron Ladle-Stir!
    const stewStir = resolveCookingSpectacle(start + 6800, start, until, 'Cooking Starlight Salmon Stew', 'starlight_salmon_stew', 'campfire_starlight_cove');
    expect(stewStir.stage).toBe('cauldron_stir');
    expect(stewStir.stationTier).toBe(4);
    expect(['skill_cook_stew_a', 'skill_cook_stew_b']).toContain(stewStir.pose);
    expect(stewStir.badgeLabel).toBe('Cauldron');

    // Cinderfish Feast (Tier 4 Master Kitchen): Ashen Logs -> Volcanic Bellows -> Carve -> Caldera INFERNO! -> Magma Flambé -> LEGENDARY!
    const cinderLogs = resolveCookingSpectacle(start + 1500, start, until, 'Cooking Cinderfish Feast', 'cinderfish_feast');
    const cinderBellows = resolveCookingSpectacle(start + 3000, start, until, 'Cooking Cinderfish Feast', 'cinderfish_feast');
    const cinderInferno = resolveCookingSpectacle(start + 6200, start, until, 'Cooking Cinderfish Feast', 'cinderfish_feast');
    const cinderServe = resolveCookingSpectacle(start + 9400, start, until, 'Cooking Cinderfish Feast', 'cinderfish_feast');
    expect(cinderLogs.stage).toBe('load_logs');
    expect(cinderLogs.beatCallout).toBe('IGNITE!');
    expect(cinderBellows.stage).toBe('hearth_smoke');
    expect(cinderInferno.stage).toBe('oven_fire');
    expect(cinderInferno.beatCallout).toBe('INFERNO!');
    expect(cinderServe.beatCallout).toBe('LEGENDARY!');
    expect(cinderServe.dishId).toBe('cinderfish_feast');

    // 3. Station tier classification + spacious walk-around workstation coordinates (indoor vs outdoor brick apron)!
    expect(getCookingStationTier('tutorial_campfire_1')).toBe(1);
    expect(isIndoorCookingStation('tutorial_campfire_1')).toBe(false);
    expect(getCookingStationTier('campfire_mirrorlake')).toBe(2);
    expect(getCookingStationTier('kitchen_valenhold_tavern')).toBe(3);
    expect(isIndoorCookingStation('kitchen_valenhold_tavern')).toBe(true);
    expect(getCookingStationTier('campfire_starlight_cove')).toBe(4);
    expect(getCookingStationTier('guild_1_hearth')).toBe(4);
    expect(isIndoorCookingStation('guild_1_hearth')).toBe(true);

    const indoorPrep = getKitchenWorkstationOffset('prep', 'kitchen_valenhold_tavern');
    const indoorRange = getKitchenWorkstationOffset('range', 'kitchen_valenhold_tavern');
    const indoorPlate = getKitchenWorkstationOffset('plate', 'kitchen_valenhold_tavern');
    expect(indoorPrep.x).toBeLessThanOrEqual(-1.8);
    expect(indoorRange.x).toBeGreaterThanOrEqual(1.0);
    expect(indoorPrep.y).toBeGreaterThanOrEqual(0.05);
    expect(indoorPrep.y).toBeLessThanOrEqual(0.2);
    expect(indoorPlate.y).toBeGreaterThanOrEqual(0.05);
    expect(indoorPlate.y).toBeLessThanOrEqual(0.25);

    const outdoorPrep = getKitchenWorkstationOffset('prep', 'campfire_mirrorlake');
    const outdoorHearth = getKitchenWorkstationOffset('hearth', 'campfire_mirrorlake');
    const outdoorPlate = getKitchenWorkstationOffset('plate', 'campfire_mirrorlake');
    expect(outdoorPrep.x).toBeLessThan(-0.7);
    expect(outdoorHearth.x).toBeGreaterThan(outdoorPrep.x);
    expect(outdoorPlate.x).toBeGreaterThan(outdoorHearth.x);
    expect(outdoorPrep.y).toBeGreaterThanOrEqual(0.05);
    expect(outdoorPrep.y).toBeLessThanOrEqual(0.2);
    expect(outdoorHearth.y).toBeGreaterThanOrEqual(0.05);
    expect(outdoorHearth.y).toBeLessThanOrEqual(0.2);

    // 4. Future-proof category inference for farm animals, stews, smoked meats, and bakery dishes!
    expect(getDishSpectacleProfile('roast_chicken', 'Roast Chicken').styleId).toBe('butcher_roast');
    expect(getDishSpectacleProfile('ribeye_steak', 'Ribeye Steak').styleId).toBe('butcher_roast');
    expect(getDishSpectacleProfile('mutton_stew', 'Hearty Mutton Stew').styleId).toBe('farm_stew');
    expect(getDishSpectacleProfile('smoked_ham', 'Smoked Farm Ham').styleId).toBe('smoked_meat');
    expect(getDishSpectacleProfile('berry_pie', 'Wild Berry Pie').styleId).toBe('hearth_bake');

    // 5. Grand Kitchens vs compact Field Kitchens (keeps Alpine/Camp stations clear of adjacent NPCs!)
    expect(isGrandKitchenNode('campfire_valenhold')).toBe(true);
    expect(isGrandKitchenNode('campfire_whisperwood')).toBe(true);
    expect(isGrandKitchenNode('campfire_mirrorlake')).toBe(true);
    expect(isGrandKitchenNode('campfire_starlight_cove')).toBe(true);
    expect(isGrandKitchenNode('kitchen_valenhold_tavern')).toBe(true);
    expect(isGrandKitchenNode('guild_hall_hearth')).toBe(true);
    expect(isGrandKitchenNode('campfire_frostpeak')).toBe(false);
    expect(isGrandKitchenNode('campfire_goblin_outpost')).toBe(false);
    expect(isGrandKitchenNode('tutorial_campfire_1')).toBe(false);
  });

  it('classifies only genuinely flying or levitating monsters as floating while keeping all other monsters grounded', () => {
    for (const flyer of ['imp', 'djinn', 'wyrm', 'boss_lich', 'wb_glacier_leviathan', 'wb_caldera_wyrm', 'imp_attack']) {
      expect(isFloatingMonsterSprite(flyer), `${flyer} should float`).toBe(true);
    }
    for (const grounded of [
      'slime',
      'slime_crawl_1',
      'wolf',
      'boar',
      'boar_charge',
      'spider',
      'goblin',
      'skeleton',
      'golem',
      'golem_slam',
      'stalker',
      'yeti',
      'rime_knight',
      'boss_warden'
    ]) {
      expect(isFloatingMonsterSprite(grounded), `${grounded} must stay planted on ground`).toBe(false);
    }
  });

  it('keeps back-strapped pickaxes and woodcutting axes realistically proportioned and matched to every tool tier palette', () => {
    const back = getBackToolGeometry(true, false, 23, 21);
    const front = getBackToolGeometry(false, true, 23, 21);
    const side = getBackToolGeometry(false, false, 23, 21);

    // Compact sturdy 12..18px wood haft (never a 26px broomstick dangling by the hero's knees!)
    for (const g of [back, front, side]) {
      expect(g.haftLen).toBeGreaterThanOrEqual(12);
      expect(g.haftLen).toBeLessThanOrEqual(18);
      expect(g.tBotY).toBeLessThanOrEqual(29); // Rests cleanly above belt/hip (never dangling by knees!)
      expect(g.tTopY).toBeGreaterThanOrEqual(15); // Clears shoulder edge cleanly
    }

    // Distinct forged metal palettes for every Pickaxe and Woodcutting Axe tier
    const pickHeads = new Set(
      ['bronze_pickaxe', 'iron_pickaxe', 'mithril_pickaxe', 'starlight_pickaxe', 'obsidian_pickaxe'].map(
        (id) => getPickaxePalette(id).head
      )
    );
    expect(pickHeads.size).toBe(5);

    const axeBlades = new Set(
      ['iron_hatchet', 'steel_woodaxe', 'runic_lumberaxe', 'starlight_axe', 'obsidian_axe'].map(
        (id) => getWoodaxePalette(id).blade
      )
    );
    expect(axeBlades.size).toBe(5);
  });

  it('gives smithing distinct multi-station choreographies for smelting, blades, armor, bows/staves, and charms plus ForgeSmith preset', () => {
    const start = 10000;
    const until = 20000; // 10.0s normalized timeline

    // 1. All 5 smithing disciplines have distinct styleIds, 5 real-life acts, and end with smith_reveal
    const styleIds = new Set<string>();
    for (const prof of Object.values(SMITHING_DISCIPLINE_PROFILES)) {
      styleIds.add(prof.styleId);
      expect(prof.acts.length).toBe(5);
      expect(prof.acts[prof.acts.length - 1].stage).toBe('smith_reveal');
    }
    expect(styleIds.size).toBe(5);

    // 2. Smelting Ore -> Bars at Ironpeak Blast Smelter: Load Ore -> Bellows -> Molten Pour -> Quench Steam -> Ingot Cast!
    const smeltLoad = resolveSmithingSpectacle(start + 1000, start, until, 'Smelting Mithril Bar', 'mithril_bar', 'smelter_ironpeak');
    const smeltPour = resolveSmithingSpectacle(start + 5500, start, until, 'Smelting Mithril Bar', 'mithril_bar', 'smelter_ironpeak');
    const smeltQuench = resolveSmithingSpectacle(start + 7800, start, until, 'Smelting Mithril Bar', 'mithril_bar', 'smelter_ironpeak');
    const smeltReveal = resolveSmithingSpectacle(start + 9400, start, until, 'Smelting Mithril Bar', 'mithril_bar', 'smelter_ironpeak');
    expect(smeltLoad.stage).toBe('smelt_load');
    expect(smeltLoad.stationRole).toBe('smelter');
    expect(smeltPour.stage).toBe('smelt_pour');
    expect(smeltPour.beatCallout).toBe('MOLTEN POUR!');
    expect(smeltPour.sheenColor).toBe('#38bdf8'); // azure mithril molten palette!
    expect(smeltQuench.stage).toBe('forge_quench');
    expect(smeltReveal.stage).toBe('smith_reveal');
    expect(smeltReveal.itemId).toBe('mithril_bar');

    // 3. Forging Blades (Sunsteel Longsword) at Orin's Indoor Grand Master Foundry: Heat -> Anvil Hammer -> Quench -> Grindstone -> Reveal!
    const bladeHammer = resolveSmithingSpectacle(start + 3500, start, until, 'Forging Sunsteel Longsword', 'sunsteel_longsword', 'anvil_valenhold_forge');
    const bladeGrind = resolveSmithingSpectacle(start + 7600, start, until, 'Forging Sunsteel Longsword', 'sunsteel_longsword', 'anvil_valenhold_forge');
    expect(bladeHammer.stage).toBe('forge_hammer');
    expect(bladeHammer.isIndoorFoundry).toBe(true);
    expect(bladeHammer.beatCallout).toBe('CLANG!');
    expect(bladeGrind.stage).toBe('forge_grind');
    expect(bladeGrind.station).toBe('grindstone');
    expect(bladeGrind.beatCallout).toBe('KEEN EDGE!');

    // 4. Forging Plate Armor (Mithril Bastion Plate): Heat -> Anvil Horn Shape -> Armor Bench Rivet -> Oil Quench -> Aegis Forged!
    const armorShape = resolveSmithingSpectacle(start + 3000, start, until, 'Forging Mithril Bastion Plate', 'mithril_bastion_plate', 'anvil_valenhold_forge');
    const armorRivet = resolveSmithingSpectacle(start + 5800, start, until, 'Forging Mithril Bastion Plate', 'mithril_bastion_plate', 'anvil_valenhold_forge');
    const armorReveal = resolveSmithingSpectacle(start + 9400, start, until, 'Forging Mithril Bastion Plate', 'mithril_bastion_plate', 'anvil_valenhold_forge');
    expect(armorShape.stage).toBe('armor_shape');
    expect(armorRivet.stage).toBe('armor_rivet');
    expect(armorRivet.station).toBe('armor_bench');
    expect(armorRivet.beatCallout).toBe('RIVET!');
    expect(armorReveal.beatCallout).toBe('AEGIS FORGED!');

    // 5. Distinct metal palettes + spacious Indoor Grand Foundry walk-around workstation layout
    expect(resolveMetalPalette('bronze_bar').metalId).toBe('bronze');
    expect(resolveMetalPalette('obsidian_bar').metalId).toBe('obsidian');
    expect(resolveMetalPalette('starlight_runestaff').metalId).toBe('starlight');
    const indoorFurnace = getFoundryWorkstationOffset('furnace', 'anvil_valenhold_forge');
    const indoorArmor = getFoundryWorkstationOffset('armor_bench', 'anvil_valenhold_forge');
    const indoorGrind = getFoundryWorkstationOffset('grindstone', 'anvil_valenhold_forge');
    const outdoorAnvil = getFoundryWorkstationOffset('anvil', 'anvil_ironpeak');
    expect(indoorFurnace.x).toBeLessThanOrEqual(-2.0);
    expect(indoorArmor.x).toBeGreaterThanOrEqual(0.5);
    expect(indoorGrind.x).toBeGreaterThanOrEqual(1.6);
    expect(indoorFurnace.y).toBeGreaterThanOrEqual(0.08);
    expect(indoorFurnace.y).toBeLessThanOrEqual(0.2);
    expect(outdoorAnvil.y).toBeGreaterThanOrEqual(0.08);
    expect(outdoorAnvil.y).toBeLessThanOrEqual(0.2);

    // 6. ForgeSmith showcase hero hydrates cleanly in Ironpeak Foothills with ores, bars & pickaxes
    const session = getLocalPlaytestSession();
    const forgeSmith = session.characters.find((c) => c.name === 'ForgeSmith');
    expect(forgeSmith).toBeDefined();
    expect(forgeSmith?.zoneName).toBe('Ironpeak Foothills');
  });

  it('hides fishing spot world nameplates throughout active fishing (including brief recast pauses) and restores them when idle', () => {
    // Idle or doing another non-fishing skill: fishing spot labels stay visible
    expect(shouldShowFishingSpotLabel({ selfActiveSkill: null, hasSelfFishingVisual: false, selfFishingSessionActive: false })).toBe(true);
    expect(shouldShowFishingSpotLabel({ selfActiveSkill: 'cooking', hasSelfFishingVisual: false, selfFishingSessionActive: false })).toBe(true);

    // Actively fishing (server activeSkill, client visual frame, OR auto-recast pause): labels hide cleanly!
    expect(shouldShowFishingSpotLabel({ selfActiveSkill: 'fishing', hasSelfFishingVisual: true, selfFishingSessionActive: true })).toBe(false);
    expect(shouldShowFishingSpotLabel({ selfActiveSkill: 'fishing', hasSelfFishingVisual: false, selfFishingSessionActive: false })).toBe(false);
    expect(shouldShowFishingSpotLabel({ selfActiveSkill: null, hasSelfFishingVisual: true, selfFishingSessionActive: true })).toBe(false);
    // Brief auto-recast pause between catches: snapshot is null, sessionActive stays true -> zero label flicker!
    expect(shouldShowFishingSpotLabel({ selfActiveSkill: null, hasSelfFishingVisual: false, selfFishingSessionActive: true })).toBe(false);
  });

  it('adds multi-nibble long-wait suspense, compact tool-specific nibble/missed status copy, missed outro, and strong Novice-to-Master reel progression', () => {
    // 1. Long Novice wait (biteDelayMs = 9500 -> waitSpan > 4200ms): 3 quick taps for perch, 2 deep tugs for moonfin
    const longDelayMs = 9500;
    const waitSpan = longDelayMs - FISHING_INTRO_TOTAL_MS;
    expect(waitSpan).toBeGreaterThan(4200);
    for (const frac of [0.28, 0.56, 0.8]) {
      const res = resolveFishingIntroPhase(FISHING_INTRO_TOTAL_MS + waitSpan * frac, longDelayMs, 'raw_perch');
      expect(res.phase).toBe('wait');
      expect(res.teaseNibble).toBeGreaterThan(0.7);
    }
    for (const frac of [0.4, 0.74]) {
      const res = resolveFishingIntroPhase(FISHING_INTRO_TOTAL_MS + waitSpan * frac, longDelayMs, 'raw_moonfin');
      expect(res.phase).toBe('wait');
      expect(res.teaseNibble).toBeGreaterThan(0.7);
    }

    // 2. All 5 fishing tool styles have unique, complete nibble & missed status messages with zero trailing ellipses
    const styles: FishingToolStyle[] = ['net', 'rod', 'fly_rod', 'spear', 'harpoon'];
    const nibbleSet = new Set<string>();
    const missedSet = new Set<string>();
    for (const style of styles) {
      const nibble = getFishingNibbleStatusText(style);
      const missed = getFishingMissedStatusText(style);
      expect(nibble.length).toBeGreaterThan(5);
      expect(nibble).not.toMatch(/\.{2,}|…/);
      expect(missed.length).toBeGreaterThan(5);
      expect(missed).not.toMatch(/\.{2,}|…/);
      nibbleSet.add(nibble);
      missedSet.add(missed);
    }
    expect(nibbleSet.size).toBe(5);
    expect(missedSet.size).toBe(5);

    // 3. Missed-snag outro maps cleanly to the settle visual and finishes slightly brisker than a mid-fight escape
    const missedMid = resolveFishingOutroPhase(120, 'missed');
    expect(missedMid.phase).toBe('escaped');
    expect(missedMid.done).toBe(false);
    expect(resolveFishingOutroPhase(FISHING_TIMING.escapedMs, 'missed').done).toBe(true);

    // 4. Novice (Lv.1 T1) reel fights feel substantially longer and tenser than Master (Lv.22 T1)
    const noviceReelMs = computeAutoReelDurationMs(0.35, 1, 1, 1);
    const masterReelMs = computeAutoReelDurationMs(0.35, 1, 22, 1);
    expect(noviceReelMs).toBeGreaterThanOrEqual(3500);
    expect(masterReelMs).toBeLessThan(noviceReelMs * 0.5);
  });

  it('never truncates skilling status pills with CSS ellipsis or trailing dots', () => {
    expect(formatSkillingStatusText('Waiting for a school...')).toBe('Waiting for a school');
    expect(formatSkillingStatusText('Channeling arcane ley stream…')).toBe('Channeling arcane ley stream');
    expect(formatSkillingStatusText('Waiting for a school of fish')).toBe('Waiting for a school of fish');

    const css = readFileSync(resolve(__dirname, '../style.css'), 'utf8');
    const pillTextBlock = css.match(/\.fish-pill-text\s*\{[^}]*\}/)?.[0] ?? '';
    expect(pillTextBlock).toContain('white-space: normal');
    expect(pillTextBlock).not.toContain('text-overflow: ellipsis');
    expect(pillTextBlock).not.toContain('overflow: hidden');

    const haulNoteBlock = css.match(/\.haul-last-note\s*\{[^}]*\}/)?.[0] ?? '';
    expect(haulNoteBlock).not.toContain('text-overflow: ellipsis');
    expect(haulNoteBlock).not.toContain('overflow: hidden');

    // Crafting spectacle pill templates never end with trailing ellipses
    for (const profile of Object.values(DISH_SPECTACLE_PROFILES)) {
      for (const act of profile.acts) {
        expect(act.pillTemplate, `cooking act "${act.pillTemplate}" must not end in ellipsis`).not.toMatch(/\.{2,}|…/);
      }
    }
    for (const profile of Object.values(SMITHING_DISCIPLINE_PROFILES)) {
      for (const act of profile.acts) {
        expect(act.pillTemplate, `smithing act "${act.pillTemplate}" must not end in ellipsis`).not.toMatch(/\.{2,}|…/);
      }
    }
  });

  it('nudges upward fishing visual landing targets off the hero head onto open liquid and enables behind-hero 2.5D layering', () => {
    const ts = 32;
    const groveMap = getZoneBlueprintById('tutorial_grove')!.map;
    const isGroveLiquid = (tx: number, ty: number) => {
      const tile = groveMap.tiles[ty]?.[tx];
      return tile === 'water' || tile === 'lava_crack';
    };

    // 1. Exact Waterfall Pond upward-cast bug: hero at (15, 31), spot at (15, 30), bridge north at (15, 29), open water west at (14, 30), grass east at (16, 30)
    const groveUp = resolveFishingWaterVisualTarget(15, 31, 15, 30, ts, isGroveLiquid);
    expect(groveUp.nudged).toBe(true);
    expect(groveUp.behindHero).toBe(true);
    const landedCol = Math.floor(groveUp.pondX / ts);
    const landedRow = Math.floor(groveUp.pondY / ts);
    expect(groveMap.tiles[landedRow]?.[landedCol]).toBe('water');
    // Must stay off the pier (15, 29) and off hero's head center (15.5 * ts)
    expect(landedCol).toBe(14);
    expect(Math.abs(groveUp.pondX - 15.5 * ts)).toBeGreaterThanOrEqual(ts * 0.78);

    // 2. South-only bank (open water north at (10, 10), land on left/right/south): casts cleanly past hero head onto (10, 10)
    const southOnlyLiquid = (tx: number, ty: number) => tx === 10 && ty <= 11;
    const northReach = resolveFishingWaterVisualTarget(10, 12, 10, 11, ts, southOnlyLiquid);
    expect(northReach.nudged).toBe(true);
    expect(northReach.behindHero).toBe(true);
    expect(Math.floor(northReach.pondX / ts)).toBe(10);
    expect(Math.floor(northReach.pondY / ts)).toBe(10);
    expect(northReach.pondY).toBeLessThan((12 + 0.96) * ts - ts * 1.66);

    // 3. Normal side cast from right bank (16, 30) into (15, 30) stays un-nudged and in front pass
    const sideCast = resolveFishingWaterVisualTarget(16, 30, 15, 30, ts, isGroveLiquid);
    expect(sideCast.nudged).toBe(false);
    expect(sideCast.behindHero).toBe(false);
    expect(sideCast.pondX).toBe(15.5 * ts);

    // 4. Downward cast from north pier (15, 29) into (15, 30) stays un-nudged and in front pass
    const pierDown = resolveFishingWaterVisualTarget(15, 29, 15, 30, ts, isGroveLiquid);
    expect(pierDown.nudged).toBe(false);
    expect(pierDown.behindHero).toBe(false);

    // 5. Lower-diagonal cast (16, 31) into (15, 30): clear of head (no nudge) yet still behind-hero layered!
    const diagUp = resolveFishingWaterVisualTarget(16, 31, 15, 30, ts, isGroveLiquid);
    expect(diagUp.nudged).toBe(false);
    expect(diagUp.behindHero).toBe(true);
  });

  it('cleanly separates behind-hero water visuals from front hero-held fishing tools in drawPlayerFishingPass', () => {
    const makeMockCtx = () => {
      const fillRectYs: number[] = [];
      const strokeCount = { count: 0 };
      const ctx = {
        save() {},
        restore() {},
        beginPath() {},
        closePath() {},
        moveTo() {},
        lineTo() {},
        quadraticCurveTo() {},
        arc() {},
        ellipse() {},
        fill() {},
        stroke() {
          strokeCount.count++;
        },
        fillRect(_x: number, y: number) {
          fillRectYs.push(y);
        },
        drawImage() {},
        fillStyle: '',
        strokeStyle: '',
        lineWidth: 1,
        globalAlpha: 1,
        lineCap: 'butt',
        lineJoin: 'miter'
      } as unknown as CanvasRenderingContext2D;
      return { ctx, fillRectYs, strokeCount };
    };

    const ts = 32;
    const px = 10 * ts;
    const py = 12 * ts;
    const spriteDrawSize = ts * 1.5;
    const heroSpriteTopY = py + ts * 0.975 - spriteDrawSize * (43.5 / 48);
    const pondX = 10.5 * ts;
    const pondY = 10.52 * ts; // North of hero (behindHero = true)

    // Cast net waiting on water behind hero
    const behindNet = makeMockCtx();
    const frontNet = makeMockCtx();
    const netOpts = {
      ts,
      px,
      py,
      spriteDrawSize,
      heroSpriteTopY,
      facingLeft: false,
      pose: 'fish_wait' as CharacterPose,
      now: 1200,
      fv: {
        sessionId: 'sess_test_upward',
        nodeId: 'spot_test_upward',
        phase: 'wait' as const,
        phaseProgress: 0.4,
        catchProgress: 0,
        reelSpeed: 0,
        reelCrankRad: 0,
        tension: 0.2,
        holding: false,
        inZone: false,
        fishSurging: false,
        fishLateral: 0,
        breachArc: 0,
        breachFlip: 1,
        fishTemplateId: 'raw_shrimp',
        fishName: 'Raw Shrimp',
        fishProfile: getFishSpeciesProfile('raw_shrimp'),
        toolStyle: 'net' as FishingToolStyle,
        toolTemplateId: 'small_cast_net',
        poleTier: 1,
        targetX: 10,
        targetY: 11,
        teaseNibble: 0.2,
        reelPaceLabel: 'Waiting for a school of fish'
      },
      rodId: 'small_cast_net',
      pondX,
      pondY,
      behindHero: true
    };
    drawPlayerFishingPass({ ...netOpts, ctx: behindNet.ctx }, 'behind');
    drawPlayerFishingPass({ ...netOpts, ctx: frontNet.ctx }, 'front');

    // Behind pass draws the floating cast net and water line near pondY (north of hero)
    expect(behindNet.fillRectYs.length).toBeGreaterThan(20);
    expect(behindNet.fillRectYs.some((y) => Math.abs(y - pondY) < ts * 0.6)).toBe(true);
    // Front pass draws ONLY hero-held hip satchel & hand clasp (never redraws floating net out on pondY!)
    expect(frontNet.fillRectYs.length).toBeGreaterThan(0);
    expect(frontNet.fillRectYs.every((y) => y > pondY + ts * 0.7)).toBe(true);

    // Fishing rod reeling upward: behind pass draws bobber/splash/line; front pass draws rod/reel/hands
    const behindRod = makeMockCtx();
    const frontRod = makeMockCtx();
    const rodOpts = {
      ...netOpts,
      pose: 'fish_reel' as CharacterPose,
      rodId: 'wooden_fishing_pole',
      fv: {
        ...netOpts.fv,
        phase: 'reeling' as const,
        catchProgress: 0.6,
        reelSpeed: 0.9,
        reelCrankRad: 1.8,
        tension: 0.7,
        holding: true,
        inZone: true,
        toolTemplateId: 'wooden_fishing_pole',
        toolStyle: 'rod' as FishingToolStyle,
        fishTemplateId: 'raw_perch',
        fishName: 'Raw Perch',
        fishProfile: getFishSpeciesProfile('raw_perch'),
        reelPaceLabel: 'Reeling Steady'
      }
    };
    drawPlayerFishingPass({ ...rodOpts, ctx: behindRod.ctx }, 'behind');
    drawPlayerFishingPass({ ...rodOpts, ctx: frontRod.ctx }, 'front');
    expect(behindRod.fillRectYs.length).toBeGreaterThan(15);
    expect(frontRod.fillRectYs.length).toBeGreaterThan(15);
  });
});
