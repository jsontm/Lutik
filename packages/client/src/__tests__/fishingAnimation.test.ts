import {
  FISHING_SPOT_TIERS,
  getFishingToolStyle,
  getZoneBlueprintById,
  ITEM_TEMPLATES,
  rollFishForSpot,
  type FishingToolStyle,
  type ZoneMapData
} from '@lutik/shared';
import { describe, expect, it } from 'vitest';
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
import { isGrandKitchenNode, resolveCookingSpectacle } from '../cookingSpectacle';
import {
  computeAutoReelDurationMs,
  computeDynamicReelFeel,
  FISHING_CATCH_OUTRO_MS,
  FISHING_INTRO_TOTAL_MS,
  FISHING_TIMING,
  FISH_SPECIES_PROFILES,
  getFishingActionButtonLabel,
  getFishingIntroStatusText,
  getFishingToolPalette,
  getFishSpeciesProfile,
  normalizeFishingBiteDelayMs,
  resolveFishingIntroPhase,
  resolveFishingOutroPhase
} from '../fishingAnimation';
import { getLocalPlaytestSession } from '../localPlaytest';
import { isFloatingMonsterSprite } from '../renderer';
import {
  buildZoneWaterFishEcosystem,
  stepWaterFishEcosystem
} from '../waterFishEcosystem';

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
    // 4. All intro status strings fit comfortably in the slim 844x390 landscape pill without ellipsis clipping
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
        expect(getFishingIntroStatusText(ph, s).length, `${s}/${ph} text too long for slim pill`).toBeLessThanOrEqual(26);
      }
    }

    const session = getLocalPlaytestSession();
    expect(session.characters.length).toBe(12);
    expect(session.account.maxCharacterSlots).toBe(15);
    expect(session.account.email).toContain('10× XP');
    const angler = session.characters.find((c) => c.name === 'LakeAngler');
    expect(angler).toBeDefined();
    expect(angler?.slotIndex).toBe(11);
    expect(angler?.zoneId).toBe('mirrorlake');
    expect(angler?.equipped?.weapon).toBe('riverwood_rod');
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
      'skill_chop_windup',
      'skill_chop_hit',
      'skill_mine_raise',
      'skill_mine_strike'
    ];
    const propPoses: CharacterPose[] = [
      'skill_cook_chop_up',
      'skill_cook_chop_down',
      'skill_cook_oven_stoke',
      'skill_cook_a',
      'skill_cook_b',
      'skill_cook_serve',
      'skill_smith_raise',
      'skill_smith_strike',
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
    // Chop hit drives main hand noticeably lower/forward than chop windup
    expect(getSkillingHandAnchor('skill_chop_hit').mainHy).toBeGreaterThan(
      getSkillingHandAnchor('skill_chop_windup').mainHy
    );
    // Mine strike drives main hand noticeably lower/forward than mine raise
    expect(getSkillingHandAnchor('skill_mine_strike').mainHy).toBeGreaterThan(
      getSkillingHandAnchor('skill_mine_raise').mainHy
    );
    // Cleaver chop down drives main hand noticeably lower than cleaver chop up
    expect(getSkillingHandAnchor('skill_cook_chop_down').mainHy).toBeGreaterThan(
      getSkillingHandAnchor('skill_cook_chop_up').mainHy
    );
    // Forage snip lifts offhand herb sprig higher than kneel poise; rune pulse surges palms forward/higher
    expect(getSkillingHandAnchor('skill_forage_snip').offHy).toBeLessThan(
      getSkillingHandAnchor('skill_forage_kneel').offHy
    );
    expect(getSkillingHandAnchor('skill_rune_pulse').mainHy).toBeLessThan(
      getSkillingHandAnchor('skill_rune_channel').mainHy
    );
  });

  it('choreographs the 4-Act Cooking Spectacle across prep chop, brick oven fire, flambé sear, and platter reveal', () => {
    const start = 10000;
    const until = 14400; // 4.4s spectacle

    // Act 1: Prep & Chop at oak butcher counter (-X offset)
    const chopUp = resolveCookingSpectacle(start + 40, start, until, 'Cooking Grilled Silver Perch');
    const chopDown = resolveCookingSpectacle(start + 210, start, until, 'Cooking Grilled Silver Perch');
    expect(chopUp.stage).toBe('prep_chop');
    expect(chopUp.pose).toBe('skill_cook_chop_up');
    expect(chopUp.stationOffsetX).toBeLessThan(0);
    expect(chopUp.pillText).toContain('Prepping & chopping Grilled Silver Perch');
    expect(chopDown.stage).toBe('prep_chop');
    expect(chopDown.pose).toBe('skill_cook_chop_down');

    // Act 2: Firing up the brick oven (shifts smoothly toward +X brick hearth!)
    const oven = resolveCookingSpectacle(start + 2050, start, until, 'Cooking Grilled Silver Perch');
    expect(oven.stage).toBe('oven_fire');
    expect(oven.pose).toBe('skill_cook_oven_stoke');
    expect(oven.stationOffsetX).toBeGreaterThan(0);
    expect(oven.beatCallout).toBe('FWOOSH!');
    expect(oven.pillText).toContain('brick oven');

    // Act 3: Flambé Skillet Sear & Toss alternating skill_cook_a / skill_cook_b
    const searA = resolveCookingSpectacle(start + 2550, start, until, 'Cooking Grilled Silver Perch');
    const searB = resolveCookingSpectacle(start + 2800, start, until, 'Cooking Grilled Silver Perch');
    expect(searA.stage).toBe('flambe_sear');
    expect(searA.pose).toBe('skill_cook_a');
    expect(searB.pose).toBe('skill_cook_b');
    expect(searA.pillText).toContain('Flambé searing Grilled Silver Perch');

    // Act 4: Grand Platter Reveal
    const serve = resolveCookingSpectacle(start + 4100, start, until, 'Cooking Grilled Silver Perch');
    expect(serve.stage).toBe('serve_reveal');
    expect(serve.pose).toBe('skill_cook_serve');
    expect(serve.beatCallout).toBe('SERVED!');
    expect(serve.pillText).toContain('Plating Grilled Silver Perch');

    // Grand Kitchens vs compact Field Kitchens (keeps Alpine/Camp stations clear of adjacent NPCs!)
    expect(isGrandKitchenNode('campfire_valenhold')).toBe(true);
    expect(isGrandKitchenNode('campfire_whisperwood')).toBe(true);
    expect(isGrandKitchenNode('campfire_mirrorlake')).toBe(true);
    expect(isGrandKitchenNode('campfire_starlight_cove')).toBe(true);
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
});
