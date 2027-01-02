import {
  createItemInstance,
  GameWorld,
  getPlayerFootBox,
  getResourceNodeCollider,
  getResourceNodeColliders,
  getSolidTileCollider,
  getWorldPropColliders,
  getZoneBlueprintById,
  getZoneWorldProps,
  INTERIOR_BLUEPRINTS,
  isBoxWalkable,
  isPointInPortal,
  MemoryCharacterStore,
  moveContinuous,
  OVERWORLD_BLUEPRINTS,
  rollGatherIntervalJitter,
  rollGatherStrikeOutcome,
  rollNodeToughness,
  type ServerMessage
} from '@lutik/shared';
import { describe, expect, it } from 'vitest';

describe('Foot-Anchored Structure Collision Boxes (Trees, Fountains, Cottages & Borders)', () => {
  it('lets heroes walk cleanly in front of and behind Valenhold park trees while blocking the real trunk & sealing adjacent seams', () => {
    const vh = getZoneBlueprintById('valenhold')!.map;
    // Park trees right beside Adventurers' Hall: [25, 2] and [26, 2] (the exact trees from user screenshot!)
    const leftTree = getSolidTileCollider(vh, 25, 2)!;
    const rightTree = getSolidTileCollider(vh, 26, 2)!;
    expect(leftTree).toEqual({ minX: 25.24, maxX: 26, minY: 2.56, maxY: 2.94 });
    expect(rightTree).toEqual({ minX: 26, maxX: 26.76, minY: 2.56, maxY: 2.94 });

    // 1. Walking RIGHT directly in front of the trees (y = 2.75 -> boots on grass below roots!) has ZERO invisible wall!
    let pos = { x: 24.2, y: 2.75 };
    for (let i = 0; i < 40; i++) {
      pos = moveContinuous(vh, pos.x, pos.y, 1, 0, 0.05);
    }
    expect(pos.x).toBeGreaterThan(27.0);
    expect(pos.y).toBeCloseTo(2.75, 2);

    // Even brushing right against the roots (y = 2.35 -> boots at y=3.31) walks smoothly past!
    expect(isBoxWalkable(vh, 25.2, 2.35)).toBe(true);
    expect(isBoxWalkable(vh, 26.0, 2.35)).toBe(true);

    // 2. Walking directly into the actual tree trunk (y = 2.05 -> boots at 2.71..3.01) stops tightly at the bark!
    let hitTrunk = { x: 24.0, y: 2.05 };
    for (let i = 0; i < 25; i++) {
      hitTrunk = moveContinuous(vh, hitTrunk.x, hitTrunk.y, 1, 0, 0.05);
    }
    expect(hitTrunk.x).toBeGreaterThan(24.35);
    expect(hitTrunk.x).toBeLessThanOrEqual(24.75);

    // 3. Walking cleanly BEHIND the tree trunks under the leafy canopy (y = 1.55 -> boots at 2.21..2.51) works!
    expect(isBoxWalkable(vh, 25.0, 1.55)).toBe(true);
    expect(isBoxWalkable(vh, 26.0, 1.55)).toBe(true);

    // 4. Shared seam between paired trees [25, 2] & [26, 2] is sealed (cannot squeeze vertically between them!)
    expect(isBoxWalkable(vh, 25.5, 2.05)).toBe(false);

    // 5. Outer vertical tree border (x = 0) seals vertically so no one can ever leak off-map!
    expect(isBoxWalkable(vh, 0.0, 5.2)).toBe(false);
    expect(isBoxWalkable(vh, 0.0, 5.5)).toBe(false);
    expect(isBoxWalkable(vh, 0.0, 5.8)).toBe(false);
  });

  it('matches Valenhold Fountain basin rim closely so players walk smoothly around front, back & sides', () => {
    const vh = getZoneBlueprintById('valenhold')!.map;
    // Central Fountain Plaza basin at (21, 15) and (22, 15)
    const fLeft = getSolidTileCollider(vh, 21, 15)!;
    const fRight = getSolidTileCollider(vh, 22, 15)!;
    expect(fLeft).toEqual({ minX: 21.08, maxX: 22, minY: 15.2, maxY: 15.86 });
    expect(fRight).toEqual({ minX: 22, maxX: 22.92, minY: 15.2, maxY: 15.86 });

    // Walking right in front of the fountain (y = 15.25 -> boots at 16.21) glides cleanly across!
    let front = { x: 20.0, y: 15.25 };
    for (let i = 0; i < 40; i++) {
      front = moveContinuous(vh, front.x, front.y, 1, 0, 0.05);
    }
    expect(front.x).toBeGreaterThan(23.0);

    // Walking right behind the fountain (y = 14.20 -> boots at 15.16) glides cleanly behind!
    let back = { x: 20.0, y: 14.2 };
    for (let i = 0; i < 40; i++) {
      back = moveContinuous(vh, back.x, back.y, 1, 0, 0.05);
    }
    expect(back.x).toBeGreaterThan(23.0);

    // Trying to walk straight into the water basin (y = 14.70) is blocked cleanly at the stone lip!
    expect(isBoxWalkable(vh, 21.0, 14.7)).toBe(false);
    expect(isBoxWalkable(vh, 21.5, 14.7)).toBe(false);
    expect(isBoxWalkable(vh, 22.0, 14.7)).toBe(false);
  });

  it('aligns Valenhold cottages & north doors with player boots and keeps 1-tile fishing jetties walkable', () => {
    const vh = getZoneBlueprintById('valenhold')!.map;
    // Adventurers' Hall: x = 20..22, y = 3..4, door portal at x = 21, y = 5
    expect(isBoxWalkable(vh, 21.0, 4.35)).toBe(true); // Boots right on front doorstep!
    expect(isBoxWalkable(vh, 21.0, 2.15)).toBe(true); // Boots tucked cleanly behind thatched roof!
    expect(isBoxWalkable(vh, 21.0, 3.6)).toBe(false); // Inside solid cottage hall blocked!

    const hallDoor = vh.portals.find((p) => p.id === 'portal_enter_valenhold_hall')!;
    expect(isPointInPortal(21.0, 4.35, hallDoor)).toBe(true); // Stepping on doorstep triggers door!
    expect(isPointInPortal(21.0, 6.0, hallDoor)).toBe(false); // Exit landing stays safely outside door!

    // Mirrorlake Harbor Pier (bridge tiles surrounded by water) remains 100% walkable!
    const ml = getZoneBlueprintById('mirrorlake')!.map;
    const foot = getPlayerFootBox(17, 10);
    expect(foot.minX).toBeGreaterThan(17);
    expect(foot.maxX).toBeLessThan(18);
    expect(foot.minY).toBeGreaterThan(10);
    expect(foot.maxY).toBeLessThan(11);
    expect(isBoxWalkable(ml, 17, 10)).toBe(true);
  });

  it('gives harvestable trees, ore rocks, rune spires, altars, anvils, cauldrons & campfires solid foot colliders with zero map overlaps', () => {
    const ww = getZoneBlueprintById('whisperwood')!.map;
    const oak = (ww.resourceNodes ?? []).find((n) => n.kind === 'tree')!;
    expect(getResourceNodeCollider(oak)).not.toBeNull();
    // Standing right on top of the solid tree trunk is blocked, while standing adjacent works!
    expect(isBoxWalkable(ww, oak.x, oak.y)).toBe(false);
    expect(isBoxWalkable(ww, oak.x - 1, oak.y)).toBe(true);

    const quarry = getZoneBlueprintById('ironpeak')!.map;
    const ore = (quarry.resourceNodes ?? []).find((n) => n.kind === 'ore_vein')!;
    const anvil = (quarry.resourceNodes ?? []).find((n) => n.kind === 'anvil')!;
    const spire = (quarry.resourceNodes ?? []).find((n) => n.kind === 'rune_essence_rock')!;
    expect(getResourceNodeCollider(ore)).not.toBeNull();
    expect(getResourceNodeCollider(anvil)).not.toBeNull();
    expect(getResourceNodeCollider(spire)).not.toBeNull();
    expect(isBoxWalkable(quarry, ore.x, ore.y)).toBe(false);
    expect(isBoxWalkable(quarry, anvil.x, anvil.y)).toBe(false);
    expect(isBoxWalkable(quarry, spire.x, spire.y)).toBe(false);

    // Every Valenhold crafting station lives cleanly indoors (Sanctuary Apothecary, Arcane Tower & Tavern/Bakery!)
    const vh = getZoneBlueprintById('valenhold')!.map;
    expect((vh.resourceNodes ?? []).some((n) => n.kind === 'cauldron' || n.kind === 'rune_altar' || n.kind === 'campfire')).toBe(false);
    const cauldron = (INTERIOR_BLUEPRINTS.valenhold_sanctuary.map.resourceNodes ?? []).find((n) => n.kind === 'cauldron')!;
    const altar = (INTERIOR_BLUEPRINTS.valenhold_wizard_tower.map.resourceNodes ?? []).find((n) => n.kind === 'rune_altar')!;
    const campfire = (INTERIOR_BLUEPRINTS.valenhold_bakery.map.resourceNodes ?? []).find((n) => n.kind === 'campfire')!;
    const herb = (vh.resourceNodes ?? []).find((n) => n.kind === 'herb_patch')!;
    expect(getResourceNodeCollider(cauldron)).not.toBeNull();
    expect(getResourceNodeCollider(altar)).not.toBeNull();
    expect(getResourceNodeCollider(campfire)).not.toBeNull();
    // Herb patches & fishing spots remain walkable soft ground nodes
    expect(getResourceNodeCollider(herb)).toBeNull();

    // Every zone spawn point across all overworld & interior maps must stay 100% walkable!
    for (const bp of [...Object.values(OVERWORLD_BLUEPRINTS), ...Object.values(INTERIOR_BLUEPRINTS)]) {
      expect(
        isBoxWalkable(bp.map, bp.map.spawnX, bp.map.spawnY),
        `Zone ${bp.map.id} spawn overlaps a solid node`
      ).toBe(true);
    }

    // Every indoor crafting station must stay completely clear of the building's main entrance walkway
    // (doorway straight north from spawnX for 3+ tiles) and never overlap any solid room prop!
    const stationKinds = new Set(['anvil', 'campfire', 'cauldron', 'rune_altar', 'fletching_bench', 'crafting_bench']);
    for (const bp of Object.values(INTERIOR_BLUEPRINTS)) {
      const map = bp.map;
      const stations = (map.resourceNodes ?? []).filter((n) => stationKinds.has(n.kind));
      if (stations.length === 0) continue;
      const solidProps = (getZoneWorldProps(map.id) ?? []).filter((p) => !p.groundLayer);

      // Walk straight north from entrance spawn (doorway carpet) — no crafting station collider may block entry!
      for (let dy = 0; dy <= 3; dy++) {
        const foot = getPlayerFootBox(map.spawnX, map.spawnY - dy);
        for (const st of stations) {
          for (const box of getResourceNodeColliders(st)) {
            const blocksEntry =
              foot.maxX > box.minX && foot.minX < box.maxX && foot.maxY > box.minY && foot.minY < box.maxY;
            expect(
              blocksEntry,
              `Interior ${map.id} station ${st.id} (${st.x},${st.y}) blocks main entrance walkway at (${map.spawnX}, ${map.spawnY - dy})`
            ).toBe(false);
          }
        }
      }

      // Zero solid interior props may overlap any crafting station collider
      for (const st of stations) {
        for (const stBox of getResourceNodeColliders(st)) {
          for (const prop of solidProps) {
            for (const pBox of getWorldPropColliders(prop)) {
              const overlaps =
                stBox.maxX > pBox.minX && stBox.minX < pBox.maxX && stBox.maxY > pBox.minY && stBox.minY < pBox.maxY;
              expect(
                overlaps,
                `Interior ${map.id} station ${st.id} overlaps prop ${prop.kind} at (${prop.x},${prop.y})`
              ).toBe(false);
            }
          }
        }
      }
    }
  });

  it('drives multi-chop woodcutting with axe auto-swap, multi-step herblore foraging, and timed live station animations', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const messages: ServerMessage[] = [];
    const hero = await world.addPlayer('Skiller', 'knight', (m) => messages.push(m));
    hero.discoveredZones = ['valenhold', 'whisperwood', 'ironpeak'];

    // Equip a fishing rod while carrying iron_hatchet -> interacting with a tree seamlessly swaps to the axe!
    hero.equipment.weapon = createItemInstance('riverwood_rod', { id: 'test_rod', quantity: 1 });
    hero.inventory.push(
      createItemInstance('iron_hatchet', { id: 'test_axe', quantity: 1 }),
      createItemInstance('bronze_shears', { id: 'test_shears', quantity: 1 }),
      createItemInstance('raw_perch', { id: 'test_fish', quantity: 2 }),
      createItemInstance('oak_log', { id: 'test_log', quantity: 2 }),
      createItemInstance('sunleaf_herb', { id: 'test_herb', quantity: 2 }),
      createItemInstance('rune_essence', { id: 'test_ess', quantity: 4 })
    );

    // Test indoor Hilda's Bakery Cooking live animation + station pill label
    const bakeryMap = INTERIOR_BLUEPRINTS.valenhold_bakery.map;
    const campfire = (bakeryMap.resourceNodes ?? []).find((n) => n.kind === 'campfire')!;
    hero.zoneId = 'valenhold_bakery';
    hero.x = campfire.x;
    hero.y = campfire.y + 1;
    world.handleMessage(hero.id, { type: 'cook_recipe', recipeId: 'cook_grilled_perch' }, 1000);
    expect(hero.activeSkill).toBe('cooking');
    expect(hero.skillAnimVariant).toBe('cook');
    expect(hero.skillAnimUntil).toBeGreaterThanOrEqual(3300);
    expect(hero.skillActivityLabel).toContain('Cooking');
    expect(hero.skillActivityIcon).toBe('grilled_perch');

    // Test Valenhold Herb Foraging multi-step live gathering session
    hero.skills.herblore.level = 2;
    hero.skills.runecrafting.level = 2;
    const vhMap = getZoneBlueprintById('valenhold')!.map;
    hero.zoneId = 'valenhold';
    const herb = (vhMap.resourceNodes ?? []).find((n) => n.kind === 'herb_patch')!;
    hero.x = herb.x - 1;
    hero.y = herb.y;
    messages.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: herb.id }, 2000);
    expect(hero.activeSkill).toBe('herblore');
    expect(hero.skillAnimVariant).toBe('forage');
    const herbMsg = messages.find((m) => m.type === 'woodcut_state');
    expect(herbMsg && herbMsg.type === 'woodcut_state' && herbMsg.session?.mode).toBe('herblore');
    expect(herbMsg && herbMsg.type === 'woodcut_state' && (herbMsg.session?.maxHp ?? 0)).toBeGreaterThanOrEqual(2);

    // Test indoor Archmage's Arcane Tower Altar Imbuing live animation + station pill label
    const towerMap = INTERIOR_BLUEPRINTS.valenhold_wizard_tower.map;
    const altar = (towerMap.resourceNodes ?? []).find((n) => n.kind === 'rune_altar')!;
    hero.zoneId = 'valenhold_wizard_tower';
    hero.x = altar.x;
    hero.y = altar.y + 1;
    world.handleMessage(hero.id, { type: 'craft_rune', recipeId: 'craft_waystone_rune' }, 3000);
    expect(hero.activeSkill).toBe('runecrafting');
    expect(hero.skillAnimVariant).toBe('imbue');
    expect(hero.skillAnimUntil).toBeGreaterThanOrEqual(5300);
    expect(hero.skillActivityLabel).toContain('Enchanting');
    expect(hero.skillActivityIcon).toBe('waystone_rune');

    // Fast-travel to Whisperwood Grove and chop an Oak Tree -> auto-uses iron_hatchet straight from bag without overwriting Weapon slot!
    const ww = getZoneBlueprintById('whisperwood')!.map;
    const oak = (ww.resourceNodes ?? []).find((n) => n.kind === 'tree')!;
    world.handleMessage(hero.id, { type: 'fast_travel', targetZoneId: 'whisperwood' }, 4000);
    expect(hero.zoneId).toBe('whisperwood');
    hero.x = oak.x - 1;
    hero.y = oak.y;
    messages.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: oak.id }, 4500);
    expect(hero.equipment.weapon?.templateId).toBe('riverwood_rod');
    expect(hero.skillToolTemplateId).toBe('iron_hatchet');
    expect(hero.skillToolDrawUntil).toBeGreaterThan(4500);
    expect(hero.activeSkill).toBe('woodcutting');
    expect(hero.skillAnimVariant).toBe('chop');
    const wcMsg = messages.find((m) => m.type === 'woodcut_state');
    expect(wcMsg && wcMsg.type === 'woodcut_state' && wcMsg.session?.toolTemplateId).toBe('iron_hatchet');
    expect(wcMsg && wcMsg.type === 'woodcut_state' && wcMsg.session?.fromBag).toBe(true);
  });

  it('varies gathering strike outcomes (glancing 0-dmg blows, solid hits, 2x breakthroughs), swing tempo, and node toughness organically', async () => {
    // 1. Unit checks across all 4 gathering modes
    for (const mode of ['mining', 'woodcutting', 'herblore', 'runecrafting'] as const) {
      const glance = rollGatherStrikeOutcome(mode, 1, 1, 1, () => 0.04);
      const solid = rollGatherStrikeOutcome(mode, 1, 1, 1, () => 0.95);
      const heavy = rollGatherStrikeOutcome(mode, 1, 1, 1, () => 0.98);
      expect(glance.outcome).toBe('glance');
      expect(glance.damage).toBe(0);
      expect(solid.outcome).toBe('hit');
      expect(solid.damage).toBe(1);
      expect(heavy.outcome).toBe('heavy');
      expect(heavy.damage).toBe(2);
    }

    // Higher tool tier & level reduce glancing frequency (at r=0.25, Lv.1 Bronze Pick glances while Lv.10 Tier-4 Pick lands solid!)
    expect(rollGatherStrikeOutcome('mining', 1, 1, 1, () => 0.25).outcome).toBe('glance');
    expect(rollGatherStrikeOutcome('mining', 10, 4, 1, () => 0.25).outcome).toBe('hit');

    // Organic swing interval jitter varies noticeably across RNG draws & outcomes
    const fastSwing = rollGatherIntervalJitter(960, 'glance', () => 0.05);
    const slowSwing = rollGatherIntervalJitter(960, 'heavy', () => 0.95);
    expect(slowSwing).toBeGreaterThan(fastSwing + 300);

    // Varied node toughness spawns softer, standard, and tougher rocks/trees/herbs/monoliths
    expect(rollNodeToughness(3, 'mining', () => 0.1)).toBe(2);
    expect(rollNodeToughness(3, 'mining', () => 0.5)).toBe(3);
    expect(rollNodeToughness(3, 'mining', () => 0.95)).toBe(5);
    expect(rollNodeToughness(2, 'herblore', () => 0.1)).toBe(2);
    expect(rollNodeToughness(2, 'herblore', () => 0.95)).toBe(4);

    // 2. End-to-end live mining: glancing strike swings and emits callout WITHOUT dropping rock HP!
    let nextRng = 0.5;
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => nextRng);
    const messages: ServerMessage[] = [];
    const miner = await world.addPlayer('QuarryMiner', 'knight', (m) => messages.push(m));
    miner.discoveredZones = ['valenhold', 'ironpeak'];
    miner.equipment.weapon = createItemInstance('bronze_pickaxe', { id: 'miner_pick', quantity: 1 });
    world.handleMessage(miner.id, { type: 'fast_travel', targetZoneId: 'ironpeak' }, 1000);

    const quarry = getZoneBlueprintById('ironpeak')!.map;
    const copper = (quarry.resourceNodes ?? []).find((n) => n.kind === 'ore_vein')!;
    miner.x = copper.x - 1;
    miner.y = copper.y;
    world.handleMessage(miner.id, { type: 'interact_node', nodeId: copper.id }, 1200);

    // Force a glancing strike on first auto-swing (deliberate ~1.5s windup -> r = 0.05 -> damage 0, 'TINK!')
    messages.length = 0;
    nextRng = 0.05;
    world.tick(2900);
    const glanceWc = messages.find((m) => m.type === 'woodcut_state');
    expect(glanceWc && glanceWc.type === 'woodcut_state' && glanceWc.session?.lastHitOutcome).toBe('glance');
    expect(glanceWc && glanceWc.type === 'woodcut_state' && glanceWc.session?.hp).toBe(
      glanceWc && glanceWc.type === 'woodcut_state' ? glanceWc.session?.maxHp : -1
    );
    expect(miner.attackAnimUntil).toBeGreaterThan(2900);

    // Next swing lands a 2x breakthrough (r = 0.98 -> VEIN SPLIT! 2x), dropping HP by 2!
    messages.length = 0;
    nextRng = 0.98;
    world.tick(6200);
    const heavyWc = messages.find((m) => m.type === 'woodcut_state');
    expect(heavyWc && heavyWc.type === 'woodcut_state' && heavyWc.session?.lastHitOutcome).toBe('heavy');
    expect(heavyWc && heavyWc.type === 'woodcut_state' && heavyWc.session?.hp).toBe(1);
  });

  it('enforces 4-tier cooking station progression, lets higher tiers cook lower-tier dishes, clears Mirrorlake walkway, and scales dish durations', async () => {
    // 1. Mirrorlake Harbor walkway clearance: kitchen sits east at (42, 26) on the hearth clearing leaving the lakeside path wide open!
    const mirrorlake = getZoneBlueprintById('mirrorlake')!.map;
    const mlKitchen = (mirrorlake.resourceNodes ?? []).find((n) => n.id === 'campfire_mirrorlake')!;
    expect(mlKitchen).toBeDefined();
    expect(mlKitchen.x).toBe(42);
    expect(mlKitchen.y).toBe(26);
    expect(mlKitchen.tierId).toBe('campfire_t2');
    expect(isBoxWalkable(mirrorlake, 38, 26)).toBe(true);
    expect(isBoxWalkable(mirrorlake, 42, 27.12)).toBe(true);

    // 2. Valenhold Adventurers' Hall indoor Tier 3 Grand Tavern Kitchen exists on walkable tiled wing!
    const vhHall = getZoneBlueprintById('valenhold_hall')!.map;
    const tavernKitchen = (vhHall.resourceNodes ?? []).find((n) => n.id === 'kitchen_valenhold_tavern')!;
    expect(tavernKitchen).toBeDefined();
    expect(tavernKitchen.tierId).toBe('kitchen_t3');
    expect(isBoxWalkable(vhHall, tavernKitchen.x, tavernKitchen.y + 1.12)).toBe(true);

    // 3. End-to-end live cooking tier checks + duration scaling across Tier 2, Tier 3 Indoor, and Tier 4 Master stations
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const messages: ServerMessage[] = [];
    const chef = await world.addPlayer('MasterChef', 'knight', (m) => messages.push(m));
    chef.discoveredZones = ['valenhold', 'mirrorlake', 'starlight_cove'];
    chef.skills.cooking = { level: 125, xp: 0, xpToNext: 100 };
    const supply = [
      ['raw_perch', 3],
      ['oak_log', 3],
      ['raw_bass', 2],
      ['birch_log', 2],
      ['raw_moonfin', 2],
      ['willow_log', 2],
      ['raw_cinderfish', 2],
      ['ashen_log', 2]
    ] as const;
    for (const [tpl, qty] of supply) {
      chef.inventory.push(createItemInstance(tpl, { id: `test_${tpl}`, quantity: qty }));
    }

    // Tier 2: Mirrorlake Lakeside Field Kitchen (allows Tier 1 & Tier 2, rejects Tier 3 with clear hint)
    world.handleMessage(chef.id, { type: 'fast_travel', targetZoneId: 'mirrorlake' }, 1000);
    chef.x = mlKitchen.x;
    chef.y = mlKitchen.y + 1.2;
    messages.length = 0;
    world.handleMessage(chef.id, { type: 'interact_node', nodeId: mlKitchen.id }, 1100);
    const mlOpen = messages.find((m) => m.type === 'cooking_open');
    expect(mlOpen && mlOpen.type === 'cooking_open' && mlOpen.stationTier).toBe(2);

    // Tier 1 dish cooks cleanly at Tier 2 kitchen right from where the player stands (no forced push to bottom!)
    chef.x = mlKitchen.x - 1.2;
    chef.y = mlKitchen.y - 0.6;
    messages.length = 0;
    world.handleMessage(chef.id, { type: 'cook_recipe', recipeId: 'cook_grilled_perch', count: 1 }, 1200);
    expect(chef.activeSkill).toBe('cooking');
    expect(chef.skillNodeId).toBe('campfire_mirrorlake');
    expect((chef.skillAnimUntil ?? 0) - 1200).toBeGreaterThanOrEqual(4000);
    expect(chef.x).toBeCloseTo(mlKitchen.x - 1.2, 2);
    expect(chef.y).toBeCloseTo(mlKitchen.y - 0.6, 2);

    // Tier 2 dish cooks cleanly with longer duration
    world.handleMessage(chef.id, { type: 'cook_recipe', recipeId: 'cook_smoked_bass', count: 1 }, 7000);
    expect((chef.skillAnimUntil ?? 0) - 7000).toBeGreaterThanOrEqual(5200);

    // Tier 3 dish politely blocked at Tier 2 kitchen with upgrade hint
    messages.length = 0;
    world.handleMessage(chef.id, { type: 'cook_recipe', recipeId: 'cook_moonfin_fillet', count: 1 }, 14000);
    const blockedT3 = messages.find((m) => m.type === 'toast' && m.tone === 'warning');
    expect(blockedT3 && blockedT3.type === 'toast' && blockedT3.text).toContain('Tavern Kitchen');

    // Tier 3 Indoor: Valenhold Adventurers' Hall Tavern Kitchen (allows Tier 1 & Tier 3, blocks Tier 4)
    chef.zoneId = 'valenhold_hall';
    chef.x = tavernKitchen.x;
    chef.y = tavernKitchen.y + 1.15;
    messages.length = 0;
    world.handleMessage(chef.id, { type: 'interact_node', nodeId: tavernKitchen.id }, 15000);
    const hallOpen = messages.find((m) => m.type === 'cooking_open');
    expect(hallOpen && hallOpen.type === 'cooking_open' && hallOpen.stationTier).toBe(3);

    // Tier 1 dish works at Tier 3 indoor kitchen!
    world.handleMessage(chef.id, { type: 'cook_recipe', recipeId: 'cook_grilled_perch', count: 1 }, 15100);
    expect(chef.skillNodeId).toBe('kitchen_valenhold_tavern');

    // Tier 3 dish works cleanly at Tier 3 indoor kitchen!
    world.handleMessage(chef.id, { type: 'cook_recipe', recipeId: 'cook_moonfin_fillet', count: 1 }, 21000);
    expect((chef.skillAnimUntil ?? 0) - 21000).toBeGreaterThanOrEqual(5600);

    // Tier 4 dish blocked at Tier 3 indoor kitchen!
    messages.length = 0;
    world.handleMessage(chef.id, { type: 'cook_recipe', recipeId: 'cook_cinderfish_feast', count: 1 }, 29500);
    const blockedT4 = messages.find((m) => m.type === 'toast' && m.tone === 'warning');
    expect(blockedT4 && blockedT4.type === 'toast' && blockedT4.text).toContain('Master Kitchen');

    // Tier 4 Master: Starlight Cove Master Kitchen cooks Tier 4 Cinderfish Feast (9.2s grand spectacle!)
    chef.quests = { quest_starlight_cove: { status: 'completed', stage: 3, completedAt: 1 } };
    chef.fastTravelReadyAt = 0;
    world.handleMessage(chef.id, { type: 'fast_travel', targetZoneId: 'starlight_cove' }, 30000);
    const starlight = getZoneBlueprintById('starlight_cove')!.map;
    const starKitchen = (starlight.resourceNodes ?? []).find((n) => n.id === 'campfire_starlight_cove')!;
    expect(starKitchen.tierId).toBe('kitchen_t4');
    chef.x = starKitchen.x;
    chef.y = starKitchen.y + 1.15;
    world.handleMessage(chef.id, { type: 'cook_recipe', recipeId: 'cook_cinderfish_feast', count: 1 }, 30500);
    expect(chef.skillNodeId).toBe('campfire_starlight_cove');
    expect((chef.skillAnimUntil ?? 0) - 30500).toBeGreaterThanOrEqual(9200);
  });

  it('expands Ironpeak Foothills & Valenhold Grand Smithy with Blast Smelter vs Foundry station roles and 7.8s-12s real-life smithing durations', async () => {
    // 1. Expanded Ironpeak Foothills (74x50) has BOTH Quarry Forge & Anvil + dedicated East Blast Smelter + 16+ ore seams!
    const quarry = getZoneBlueprintById('ironpeak')!.map;
    expect(quarry.width).toBe(74);
    expect(quarry.height).toBe(50);
    const smelter = (quarry.resourceNodes ?? []).find((n) => n.id === 'smelter_ironpeak')!;
    const quarryAnvil = (quarry.resourceNodes ?? []).find((n) => n.id === 'anvil_ironpeak')!;
    const oreVeins = (quarry.resourceNodes ?? []).filter((n) => n.kind === 'ore_vein');
    expect(smelter).toBeDefined();
    expect(smelter.tierId).toBe('smelter_t2');
    expect(quarryAnvil).toBeDefined();
    expect(quarryAnvil.tierId).toBe('anvil_t2');
    expect(oreVeins.length).toBeGreaterThanOrEqual(16);
    expect(isBoxWalkable(quarry, smelter.x, smelter.y + 1.18)).toBe(true);
    expect(isBoxWalkable(quarry, quarryAnvil.x, quarryAnvil.y + 1.18)).toBe(true);

    // 2. Expanded Indoor Orin's Grand Smithy & Foundry (20x14) with 6-tile walkable front foundry floor!
    const forgeHall = getZoneBlueprintById('valenhold_forge')!.map;
    expect(forgeHall.width).toBe(20);
    expect(forgeHall.height).toBe(14);
    const masterFoundry = (forgeHall.resourceNodes ?? []).find((n) => n.id === 'anvil_valenhold_forge')!;
    expect(masterFoundry).toBeDefined();
    expect(masterFoundry.tierId).toBe('foundry_t3');
    expect(isBoxWalkable(forgeHall, masterFoundry.x - 2.0, masterFoundry.y + 1.24)).toBe(true);
    expect(isBoxWalkable(forgeHall, masterFoundry.x + 2.0, masterFoundry.y + 1.24)).toBe(true);

    // 3. End-to-end station capability checks & realistic craft durations across Smelter -> Quarry Forge -> Indoor Master Foundry
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const messages: ServerMessage[] = [];
    const smith = await world.addPlayer('MasterSmith', 'knight', (m) => messages.push(m));
    smith.discoveredZones = ['valenhold', 'ironpeak'];
    smith.skills.smithing = { level: 120, xp: 0, xpToNext: 200 };
    for (const [tpl, qty] of [
      ['copper_ore', 4],
      ['iron_ore', 4],
      ['mithril_bar', 8],
      ['magma_bar', 10]
    ] as const) {
      smith.inventory.push(createItemInstance(tpl, { id: `smith_mat_${tpl}`, quantity: qty }));
    }

    // At Ironpeak Blast Smelter: smelting works (~4.2s+ mastered), forging weapons is politely blocked!
    world.handleMessage(smith.id, { type: 'fast_travel', targetZoneId: 'ironpeak' }, 1000);
    smith.x = smelter.x;
    smith.y = smelter.y + 1.2;
    messages.length = 0;
    world.handleMessage(smith.id, { type: 'interact_node', nodeId: smelter.id }, 1100);
    const smelterOpen = messages.find((m) => m.type === 'smithing_open');
    expect(smelterOpen && smelterOpen.type === 'smithing_open' && smelterOpen.stationRole).toBe('smelter');

    world.handleMessage(smith.id, { type: 'smith_recipe', recipeId: 'smelt_bronze_bar', count: 1 }, 1200);
    expect(smith.activeSkill).toBe('smithing');
    expect(smith.skillNodeId).toBe('smelter_ironpeak');
    expect(smith.skillAnimStartedAt).toBe(1200);
    expect((smith.skillAnimUntil ?? 0) - 1200).toBeGreaterThanOrEqual(4000);

    messages.length = 0;
    world.handleMessage(smith.id, { type: 'smith_recipe', recipeId: 'smith_mithril_warblade', count: 1 }, 10000);
    const smelterBlocked = messages.find((m) => m.type === 'toast' && m.tone === 'warning');
    expect(smelterBlocked && smelterBlocked.type === 'toast' && smelterBlocked.text).toContain('Blast Smelter');

    // At Ironpeak Quarry Forge & Anvil (Tier 2): Tier 2 armor forges cleanly (~6.4s+ mastered), Tier 3 Sunsteel blocked with Master Foundry hint!
    smith.x = quarryAnvil.x;
    smith.y = quarryAnvil.y + 1.2;
    world.handleMessage(smith.id, { type: 'smith_recipe', recipeId: 'smith_mithril_bastion_plate', count: 1 }, 11000);
    expect(smith.skillNodeId).toBe('anvil_ironpeak');
    expect((smith.skillAnimUntil ?? 0) - 11000).toBeGreaterThanOrEqual(6000);

    messages.length = 0;
    world.handleMessage(smith.id, { type: 'smith_recipe', recipeId: 'smith_sunsteel_longsword', count: 1 }, 23000);
    const quarryBlocked = messages.find((m) => m.type === 'toast' && m.tone === 'warning');
    expect(quarryBlocked && quarryBlocked.type === 'toast' && quarryBlocked.text).toContain('Master Foundry');

    // Inside Valenhold Orin's Grand Smithy & Foundry (Tier 3): Sunsteel Longsword (11.0s+) & Sunsteel Plate (11.4s+) both succeed!
    smith.zoneId = 'valenhold_forge';
    smith.x = masterFoundry.x;
    smith.y = masterFoundry.y + 1.2;
    messages.length = 0;
    world.handleMessage(smith.id, { type: 'interact_node', nodeId: masterFoundry.id }, 24000);
    const foundryOpen = messages.find((m) => m.type === 'smithing_open');
    expect(foundryOpen && foundryOpen.type === 'smithing_open' && foundryOpen.stationRole).toBe('foundry');
    expect(foundryOpen && foundryOpen.type === 'smithing_open' && foundryOpen.stationTier).toBe(3);

    world.handleMessage(smith.id, { type: 'smith_recipe', recipeId: 'smith_sunsteel_longsword', count: 1 }, 24500);
    expect(smith.skillNodeId).toBe('anvil_valenhold_forge');
    expect((smith.skillAnimUntil ?? 0) - 24500).toBeGreaterThanOrEqual(9800);

    world.handleMessage(smith.id, { type: 'smith_recipe', recipeId: 'smith_sunsteel_plate', count: 1 }, 37000);
    expect((smith.skillAnimUntil ?? 0) - 37000).toBeGreaterThanOrEqual(10200);
  });
});
