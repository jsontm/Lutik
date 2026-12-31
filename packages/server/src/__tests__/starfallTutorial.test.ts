import { describe, expect, it } from 'vitest';
import {
  buildNpcDialogue,
  createItemInstance,
  findPath,
  GameWorld,
  getBestiaryEntries,
  getPlayerQuestPoints,
  getQuestStatus,
  getSkillNodesForClass,
  INTERIOR_BLUEPRINTS,
  isBoxWalkable,
  isQuestRetired,
  isTutorialZoneId,
  MemoryCharacterStore,
  MONSTER_TEMPLATES,
  normalizeLoadedPlayer,
  OVERWORLD_BLUEPRINTS,
  QUEST_DEFINITIONS,
  QUEST_LIST,
  resolveBossPhase2AddSpec,
  STARFALL_FINAL_QUEST_ID,
  STARFALL_FIRST_QUEST_ID,
  STARFALL_PRACTICE_TOOL_IDS,
  STARFALL_TUTORIAL_QUEST_ORDER,
  TUTORIAL_BLUEPRINTS,
  TUTORIAL_GROVE_BLUEPRINT,
  TUTORIAL_GROVE_ZONE_ID,
  TUTORIAL_HARBOR_BLUEPRINT,
  TUTORIAL_HARBOR_ZONE_ID,
  TUTORIAL_ISLAND_BLUEPRINT,
  TUTORIAL_ISLAND_ZONE_ID,
  TUTORIAL_RUINS_BLUEPRINT,
  TUTORIAL_RUINS_ZONE_ID,
  VALENHOLD_HARBOR_SPAWN,
  type ServerMessage
} from '@lutik/shared';

describe('Starfall Archipelago 4-Map Tutorial & Full-Control Valenhold Handoff', () => {
  it('validates layout, walkability, A* connectivity, and Bestiary isolation across all 4 Starfall maps', async () => {
    const blueprints = [
      TUTORIAL_ISLAND_BLUEPRINT,
      TUTORIAL_GROVE_BLUEPRINT,
      TUTORIAL_RUINS_BLUEPRINT,
      TUTORIAL_HARBOR_BLUEPRINT
    ];
    expect(Object.keys(TUTORIAL_BLUEPRINTS)).toHaveLength(4);

    for (const bp of blueprints) {
      const { map, spawns } = bp;
      expect(isTutorialZoneId(map.id)).toBe(true);
      expect(isBoxWalkable(map, map.spawnX, map.spawnY), `${map.id} spawn should be walkable`).toBe(true);

      // Every portal should be reachable from map spawn via A* pathfinding
      for (const portal of map.portals) {
        const path = findPath(map, map.spawnX, map.spawnY, portal.x, portal.y);
        expect(path.length, `${map.id} should have a path from spawn to portal ${portal.id}`).toBeGreaterThan(0);
      }

      // Every NPC should be reachable from map spawn (stand 1 tile adjacent if NPC tile is near wall/prop)
      for (const npc of map.npcs) {
        const targetY = isBoxWalkable(map, npc.x, npc.y + 1) ? npc.y + 1 : npc.y;
        const path = findPath(map, map.spawnX, map.spawnY, npc.x, targetY);
        expect(path.length, `${map.id} should have a path from spawn to NPC ${npc.id}`).toBeGreaterThan(0);
      }

      // Every monster spawn should stand on a walkable tile
      for (const sp of spawns) {
        expect(isBoxWalkable(map, sp.x, sp.y), `${map.id} spawn ${sp.templateId} at (${sp.x},${sp.y})`).toBe(true);
      }
    }

    // None of the Starfall tutorial creatures should pollute the permanent Bestiary
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.25);
    const hero = await world.addPlayer('BestiaryCheck', 'knight', () => {}, { startOnTutorial: true });
    const bestiaryIds = new Set(getBestiaryEntries(hero).map((e) => e.templateId));
    for (const tutMob of [
      'tutorial_dummy',
      'tutorial_slime',
      'tutorial_crab',
      'tutorial_beetle',
      'tutorial_wisp',
      'tutorial_crab_boss'
    ]) {
      expect(bestiaryIds.has(tutMob), `${tutMob} must not appear in Bestiary`).toBe(false);
    }

    // All 6 Starfall tutorial quests are flagged isTutorialQuest and award 0 permanent QP
    expect(STARFALL_TUTORIAL_QUEST_ORDER).toHaveLength(6);
    for (const qid of STARFALL_TUTORIAL_QUEST_ORDER) {
      const def = QUEST_DEFINITIONS[qid];
      expect(def, `Missing quest ${qid}`).toBeTruthy();
      expect(def.isTutorialQuest).toBe(true);
      expect(def.questPoints).toBe(0);
    }
  });

  it('plays through all 6 Starfall Archipelago quests across all 4 maps and hands off cleanly to Valenhold Haven', async () => {
    const store = new MemoryCharacterStore();
    // Mid-range deterministic roll (0.65) stays above glancing-strike thresholds for clean mining/woodcutting swings
    const world = new GameWorld(store, () => 0.65);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('StarfallHero', 'knight', (m) => msgs.push(m), { startOnTutorial: true });

    type InternalZone = {
      monsters: Map<
        string,
        {
          id: string;
          templateId: string;
          name: string;
          level: number;
          x: number;
          y: number;
          hp: number;
          maxHp: number;
          alive: boolean;
          bossPhase?: number;
          eliteShieldHp?: number;
        }
      >;
    };
    const getZone = (zoneId: string): InternalZone =>
      (world as unknown as { zones: Map<string, InternalZone> }).zones.get(zoneId)!;

    let t = 1000;
    const tickFor = (steps: number, dt = 100) => {
      for (let i = 0; i < steps; i++) {
        t += dt;
        world.tick(t);
      }
    };
    const talkAndAdvance = (npcId: string, questId: string, action: 'accept_quest' | 'advance_quest') => {
      t += 150;
      world.handleMessage(hero.id, { type: 'quest_dialogue_action', npcId, action, questId }, t);
    };

    // ==================== CHAPTER 1: Waking on the Shore (Starfall Landing) ====================
    expect(hero.zoneId).toBe(TUTORIAL_ISLAND_ZONE_ID);
    expect(hero.level).toBe(1);
    expect(hero.equipment.armor).toBeUndefined();
    expect(hero.inventory.some((i) => i.templateId === 'health_potion' || i.templateId === 'mana_potion')).toBe(false);
    expect(hero.quickConsumables).toEqual(['', '']);
    expect(hero.tutorial?.completed).toBe(false);
    expect(getQuestStatus(hero, STARFALL_FIRST_QUEST_ID)).toBe('in_progress');
    expect(hero.pinnedQuestId).toBe(STARFALL_FIRST_QUEST_ID);

    // Meet Elder Lyra -> receives Starfall Novice Cape
    const lyra = TUTORIAL_ISLAND_BLUEPRINT.map.npcs.find((n) => n.id === 'npc_tutorial_guide')!;
    hero.x = lyra.x;
    hero.y = lyra.y + 1;
    talkAndAdvance(lyra.id, 'quest_tut_01_awakening', 'advance_quest');
    const capeItem = hero.inventory.find((i) => i.templateId === 'starfall_novice_cape');
    expect(capeItem).toBeTruthy();

    // Equip Starfall Novice Cape -> advances to inspect_quest_journal
    t += 100;
    world.handleMessage(hero.id, { type: 'equip_item', itemId: capeItem!.id }, t);
    expect(hero.equipment.cape?.templateId).toBe('starfall_novice_cape');
    expect(hero.quests?.['quest_tut_01_awakening']?.stage).toBe(2);

    // Open Quests (J) & inspect a quest -> advances to report_lyra_gear
    t += 100;
    world.handleMessage(hero.id, { type: 'tutorial_quest_journal_opened' }, t);
    expect(hero.quests?.['quest_tut_01_awakening']?.stage).toBe(3);

    // Report back to Elder Lyra -> Ch. 1 complete & instant Level Up to Lv. 2 (+5 Stat Points, +1 Ability Point)!
    talkAndAdvance(lyra.id, 'quest_tut_01_awakening', 'advance_quest');
    expect(getQuestStatus(hero, 'quest_tut_01_awakening')).toBe('completed');
    expect(hero.level).toBeGreaterThanOrEqual(2);
    expect(hero.unspentAp).toBeGreaterThanOrEqual(5);
    expect(hero.unspentSp).toBeGreaterThanOrEqual(1);

    // ==================== CHAPTER 2: Blade, Spell & Step (Starfall Landing) ====================
    const garrick = TUTORIAL_ISLAND_BLUEPRINT.map.npcs.find((n) => n.id === 'npc_tut_captain')!;
    hero.x = garrick.x;
    hero.y = garrick.y + 1;
    talkAndAdvance(garrick.id, 'quest_tut_02_training_yard', 'accept_quest');
    expect(getQuestStatus(hero, 'quest_tut_02_training_yard')).toBe('in_progress');

    // Stage 1: 4 basic attacks on Straw Practice Dummy
    const landingZone = getZone(TUTORIAL_ISLAND_ZONE_ID);
    const dummy = Array.from(landingZone.monsters.values()).find((m) => m.templateId === 'tutorial_dummy')!;
    hero.x = dummy.x - 1.2;
    hero.y = dummy.y;
    for (let hit = 0; hit < 4; hit++) {
      t += 1200;
      world.handleMessage(hero.id, { type: 'target', monsterId: dummy.id, hold: false }, t);
      tickFor(5, 50);
    }
    expect(hero.quests?.['quest_tut_02_training_yard']?.stage).toBe(1);

    // Stage 2: Cast Step dodge ability (beginner_nimble_step)
    t += 800;
    world.handleMessage(hero.id, { type: 'cast_spell', spellId: 'beginner_nimble_step', aimX: 0, aimY: 1 }, t);
    tickFor(4, 50);
    expect(hero.quests?.['quest_tut_02_training_yard']?.stage).toBe(2);

    // Stage 3: Land 3 aimed hits with Pebble Toss on the Training Dummy
    hero.x = dummy.x - 1.8;
    hero.y = dummy.y;
    for (let cast = 0; cast < 3; cast++) {
      hero.mp = hero.maxMp;
      t += 3500;
      world.handleMessage(hero.id, { type: 'cast_spell', spellId: 'beginner_pebble_toss', aimX: 1, aimY: 0 }, t);
      tickFor(8, 50);
    }
    expect(hero.quests?.['quest_tut_02_training_yard']?.stage).toBe(3);

    // Stage 4: Spend 1 Ability Point in the Knight Beginner tree
    const starterNode = getSkillNodesForClass('knight').find((n) => n.tier === 0)!;
    t += 100;
    world.handleMessage(hero.id, { type: 'allocate_sp', nodeId: starterNode.id }, t);
    expect(hero.quests?.['quest_tut_02_training_yard']?.stage).toBe(4);

    // Stage 5: Spend Stat Points
    t += 100;
    world.handleMessage(hero.id, { type: 'allocate_ap', stat: 'str', amount: 3 }, t);
    expect(hero.quests?.['quest_tut_02_training_yard']?.stage).toBe(5);

    // Stage 6: Defeat 6 Tidepool Slimes or Sand Crabs on southern Tidepool Cove
    const tidepoolMobs = Array.from(landingZone.monsters.values()).filter(
      (m) => m.templateId === 'tutorial_slime' || m.templateId === 'tutorial_crab'
    );
    expect(tidepoolMobs.length).toBeGreaterThanOrEqual(6);
    for (let i = 0; i < 6; i++) {
      const mob = tidepoolMobs[i];
      mob.hp = 1;
      hero.x = mob.x - 1.1;
      hero.y = mob.y;
      t += 1400;
      world.handleMessage(hero.id, { type: 'target', monsterId: mob.id, hold: false }, t);
      tickFor(6, 50);
    }
    expect(hero.quests?.['quest_tut_02_training_yard']?.stage).toBe(6);

    // Stage 7: Report back to Captain Garrick -> receives Starter Chest Armor + Starfall Training Gloves
    hero.x = garrick.x;
    hero.y = garrick.y + 1;
    talkAndAdvance(garrick.id, 'quest_tut_02_training_yard', 'advance_quest');
    expect(getQuestStatus(hero, 'quest_tut_02_training_yard')).toBe('completed');
    expect(hero.inventory.some((i) => i.templateId === 'starfall_training_gloves')).toBe(true);
    expect(hero.inventory.some((i) => i.templateId === 'squire_hauberk')).toBe(true);

    // ==================== PORTAL 1 -> 2: Starfall Landing -> Starfall Grove ====================
    const toGrove = TUTORIAL_ISLAND_BLUEPRINT.map.portals.find((p) => p.id === 'portal_tut_landing_to_grove')!;
    hero.x = toGrove.x;
    hero.y = toGrove.y;
    t += 900;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: toGrove.id }, t);
    expect(hero.zoneId).toBe(TUTORIAL_GROVE_ZONE_ID);

    // ==================== CHAPTER 3: Shore, Timber & Hearth (Expanded 52x36 Starfall Grove) ====================
    expect(TUTORIAL_GROVE_BLUEPRINT.map.width).toBeGreaterThanOrEqual(52);
    expect(TUTORIAL_GROVE_BLUEPRINT.map.height).toBeGreaterThanOrEqual(36);
    const reed = TUTORIAL_GROVE_BLUEPRINT.map.npcs.find((n) => n.id === 'npc_tut_angler')!;
    const callum = TUTORIAL_GROVE_BLUEPRINT.map.npcs.find((n) => n.id === 'npc_tut_woodsman')!;
    const pip = TUTORIAL_GROVE_BLUEPRINT.map.npcs.find((n) => n.id === 'npc_tut_pip')!;
    const taggart = TUTORIAL_GROVE_BLUEPRINT.map.npcs.find((n) => n.id === 'npc_tut_miner')!;
    const bramwell = TUTORIAL_GROVE_BLUEPRINT.map.npcs.find((n) => n.id === 'npc_tut_smith')!;
    expect(reed.sprite).toBe('npc_angler');
    expect(callum.sprite).toBe('npc_woodsman');
    expect(callum.role).toBe('woodsman');
    expect(pip.sprite).toBe('npc_cook');
    expect(pip.role).toBe('cook');
    expect(taggart.sprite).toBe('npc_miner');
    expect(bramwell.sprite).toBe('npc_blacksmith');
    expect(bramwell.role).toBe('blacksmith');
    // Confirm specialists are generously spread across distinct biome pockets!
    expect(Math.hypot(reed.x - pip.x, reed.y - pip.y)).toBeGreaterThanOrEqual(12);
    expect(Math.hypot(reed.x - callum.x, reed.y - callum.y)).toBeGreaterThanOrEqual(14);
    expect(Math.hypot(taggart.x - bramwell.x, taggart.y - bramwell.y)).toBeGreaterThanOrEqual(12);

    // 3a. Meet Old Reed at Waterfall Pond Pier -> receives ONLY loaned Practice Net (not Hatchet!)
    hero.x = reed.x;
    hero.y = reed.y + 1;
    talkAndAdvance(reed.id, 'quest_tut_03_grove_survival', 'accept_quest');
    expect(getQuestStatus(hero, 'quest_tut_03_grove_survival')).toBe('in_progress');
    expect(hero.toolBelt?.fish_net).toBeUndefined();
    const reedNet = hero.inventory.find((i) => i.templateId === 'starfall_practice_net');
    expect(reedNet).toBeTruthy();
    expect(hero.inventory.some((i) => i.templateId === 'starfall_practice_hatchet')).toBe(false);

    // Stage 0 -> 1: Clip Old Reed's Practice Net onto the Tool Belt from Bag (Cast Net slot)
    t += 100;
    world.handleMessage(hero.id, { type: 'tool_belt_stow', itemId: reedNet!.id }, t);
    expect(hero.toolBelt?.fish_net?.templateId).toBe('starfall_practice_net');
    expect(hero.quests?.['quest_tut_03_grove_survival']?.stage).toBe(1);

    // Stage 1 -> 2: First-time Tool Belt feature inspection (Character -> Belt)
    t += 100;
    world.handleMessage(hero.id, { type: 'tutorial_tool_belt_opened' }, t);
    expect(hero.quests?.['quest_tut_03_grove_survival']?.stage).toBe(2);

    // Stage 2 -> 3: Catch 4 fish off Old Reed's Waterfall Pond Pier
    const fishNode = TUTORIAL_GROVE_BLUEPRINT.map.resourceNodes!.find((n) => n.id === 'tut_fish_net_1')!;
    hero.x = fishNode.x + 1;
    hero.y = fishNode.y;
    for (let catchIdx = 0; catchIdx < 4; catchIdx++) {
      msgs.length = 0;
      t += 200;
      world.handleMessage(hero.id, { type: 'interact_node', nodeId: fishNode.id }, t);
      const startMsg = msgs.find((m): m is Extract<ServerMessage, { type: 'fishing_start' }> => m.type === 'fishing_start');
      expect(startMsg, `Expected fishing_start on catch ${catchIdx + 1}`).toBeTruthy();
      t += 2500;
      world.handleMessage(
        hero.id,
        { type: 'fishing_resolve', sessionId: startMsg!.session.sessionId, success: true, perfect: true },
        t
      );
      tickFor(3, 50);
    }
    expect(hero.quests?.['quest_tut_03_grove_survival']?.stage).toBe(3);

    // Stage 3 -> 4: Hike north to Whispering Timber Copse & speak with Forester Callum -> receives Practice Hatchet!
    hero.x = callum.x;
    hero.y = callum.y + 1;
    talkAndAdvance(callum.id, 'quest_tut_03_grove_survival', 'advance_quest');
    expect(hero.quests?.['quest_tut_03_grove_survival']?.stage).toBe(4);
    const callumHatchet = hero.inventory.find((i) => i.templateId === 'starfall_practice_hatchet');
    expect(callumHatchet).toBeTruthy();

    // Stage 4 -> 5: Clip Callum's Practice Hatchet straight from Bag -> moves directly to chopping (no second Tool Belt tour!)
    t += 100;
    world.handleMessage(hero.id, { type: 'tool_belt_stow', itemId: callumHatchet!.id }, t);
    expect(hero.toolBelt?.axe?.templateId).toBe('starfall_practice_hatchet');
    expect(hero.quests?.['quest_tut_03_grove_survival']?.stage).toBe(5);

    // Stage 5 -> 6: Chop 4 Oak Logs in Forester Callum's Whispering Timber Copse
    const groveOaks = TUTORIAL_GROVE_BLUEPRINT.map.resourceNodes!.filter((n) => n.kind === 'tree').slice(0, 4);
    expect(groveOaks.length).toBe(4);
    for (const oak of groveOaks) {
      hero.x = oak.x - 1;
      hero.y = oak.y;
      t += 200;
      world.handleMessage(hero.id, { type: 'interact_node', nodeId: oak.id }, t);
      for (let step = 0; step < 80 && hero.activeSkill === 'woodcutting'; step++) {
        t += 500;
        world.tick(t);
      }
    }
    expect(hero.quests?.['quest_tut_03_grove_survival']?.stage).toBe(6);

    // Stage 6 -> 7: Open Bag → Pouches to inspect auto-packed Fish & Oak Logs
    t += 100;
    world.handleMessage(hero.id, { type: 'tutorial_pouch_tab_opened' }, t);
    expect(hero.quests?.['quest_tut_03_grove_survival']?.stage).toBe(7);

    // Stage 7 -> 8: Cross southeast to Pip's Lakeside Hearth Camp & speak with Pip the Camp Cook
    hero.x = pip.x;
    hero.y = pip.y + 1;
    talkAndAdvance(pip.id, 'quest_tut_03_grove_survival', 'advance_quest');
    expect(hero.quests?.['quest_tut_03_grove_survival']?.stage).toBe(8);

    // Stage 8 -> 9: Cook 2 Grilled Perch at Pip's Hearthside Kitchen (timed AFK batch!)
    const hearth = TUTORIAL_GROVE_BLUEPRINT.map.resourceNodes!.find((n) => n.id === 'campfire_tutorial_grove')!;
    hero.x = hearth.x;
    hero.y = hearth.y + 1;
    t += 200;
    world.handleMessage(hero.id, { type: 'cook_recipe', recipeId: 'cook_grilled_perch', count: 2 }, t);
    expect(hero.activeSkill).toBe('cooking');
    expect(hero.skillBatchTotal).toBe(2);
    for (let step = 0; step < 10 && hero.activeSkill === 'cooking' && typeof hero.skillAnimUntil === 'number'; step++) {
      t = hero.skillAnimUntil + 20;
      world.tick(t);
    }
    expect(hero.quests?.['quest_tut_03_grove_survival']?.stage).toBe(9);

    // Stage 9 -> 10: Bind Grilled Perch to Food Quickslot Q (MP Quickslot E stays empty until Ch. 5!)
    t += 100;
    world.handleMessage(hero.id, { type: 'set_quick_consumables', slots: ['grilled_perch', ''] }, t);
    expect(hero.quickConsumables).toEqual(['grilled_perch', '']);
    expect(hero.quests?.['quest_tut_03_grove_survival']?.stage).toBe(10);

    // Stage 10 -> complete: Report back to Pip
    hero.x = pip.x;
    hero.y = pip.y + 1;
    talkAndAdvance(pip.id, 'quest_tut_03_grove_survival', 'advance_quest');
    expect(getQuestStatus(hero, 'quest_tut_03_grove_survival')).toBe('completed');

    // ==================== CHAPTER 4: Quarry & Bronze Anvil (Taggart -> Bramwell) ====================
    hero.x = taggart.x;
    hero.y = taggart.y + 1;
    talkAndAdvance(taggart.id, 'quest_tut_04_copper_and_anvil', 'accept_quest');
    expect(getQuestStatus(hero, 'quest_tut_04_copper_and_anvil')).toBe('in_progress');
    expect(hero.toolBelt?.pickaxe).toBeUndefined();
    const taggartPick = hero.inventory.find((i) => i.templateId === 'starfall_practice_pickaxe');
    expect(taggartPick).toBeTruthy();

    // Stage 0 -> 1: Clip Taggart's Pickaxe onto the Tool Belt
    t += 100;
    world.handleMessage(hero.id, { type: 'tool_belt_stow', itemId: taggartPick!.id }, t);
    expect(hero.toolBelt?.pickaxe?.templateId).toBe('starfall_practice_pickaxe');
    expect(hero.quests?.['quest_tut_04_copper_and_anvil']?.stage).toBe(1);

    // Stage 1 -> 2: Mine 6 Copper Ore in Copper Cut Quarry
    const copperNodes = TUTORIAL_GROVE_BLUEPRINT.map.resourceNodes!.filter((n) => n.kind === 'ore_vein');
    for (let idx = 0; idx < copperNodes.length && (hero.quests?.['quest_tut_04_copper_and_anvil']?.stage ?? 0) < 2; idx++) {
      const ore = copperNodes[idx];
      hero.x = ore.x - 1;
      hero.y = ore.y;
      t += 200;
      world.handleMessage(hero.id, { type: 'interact_node', nodeId: ore.id }, t);
      for (let step = 0; step < 140 && hero.activeSkill === 'mining'; step++) {
        t += 500;
        world.tick(t);
      }
    }
    expect(hero.quests?.['quest_tut_04_copper_and_anvil']?.stage).toBe(2);

    // Stage 2 -> 3: Carry mined copper east along the quarry ridge to Apprentice Bramwell
    hero.x = bramwell.x;
    hero.y = bramwell.y + 1;
    talkAndAdvance(bramwell.id, 'quest_tut_04_copper_and_anvil', 'advance_quest');
    expect(hero.quests?.['quest_tut_04_copper_and_anvil']?.stage).toBe(3);

    // Stage 3 -> 4: Smelt 2 Bronze Bars at Copper Bluff Quarry Forge (timed AFK batch!)
    const forge = TUTORIAL_GROVE_BLUEPRINT.map.resourceNodes!.find((n) => n.id === 'anvil_tutorial_grove')!;
    hero.x = forge.x;
    hero.y = forge.y + 1;
    t += 200;
    world.handleMessage(hero.id, { type: 'smith_recipe', recipeId: 'smelt_bronze_bar', count: 2 }, t);
    for (let step = 0; step < 10 && hero.activeSkill === 'smithing' && typeof hero.skillAnimUntil === 'number'; step++) {
      t = hero.skillAnimUntil + 20;
      world.tick(t);
    }
    expect(hero.quests?.['quest_tut_04_copper_and_anvil']?.stage).toBe(4);

    // Stage 4 -> 5: Forge your real Bronze Starter Weapon (Bronze Shortsword for Knight!)
    t += 200;
    world.handleMessage(hero.id, { type: 'smith_recipe', recipeId: 'smith_starfall_bronze_sword', count: 1 }, t);
    for (let step = 0; step < 10 && hero.activeSkill === 'smithing' && typeof hero.skillAnimUntil === 'number'; step++) {
      t = hero.skillAnimUntil + 20;
      world.tick(t);
    }
    expect(hero.quests?.['quest_tut_04_copper_and_anvil']?.stage).toBe(5);
    const bronzeSword = hero.inventory.find((i) => i.templateId === 'starfall_bronze_sword');
    expect(bronzeSword).toBeTruthy();

    // Stage 5 -> 6: Equip the newly forged Bronze Shortsword
    t += 150;
    world.handleMessage(hero.id, { type: 'equip_item', itemId: bronzeSword!.id }, t);
    expect(hero.equipment.weapon?.templateId).toBe('starfall_bronze_sword');
    expect(hero.quests?.['quest_tut_04_copper_and_anvil']?.stage).toBe(6);

    // Stage 6 -> 7: Open Skills Unlock Guide
    t += 100;
    world.handleMessage(hero.id, { type: 'tutorial_skill_guide_opened' }, t);
    expect(hero.quests?.['quest_tut_04_copper_and_anvil']?.stage).toBe(7);

    // Stage 7 -> complete: Report back to Apprentice Bramwell -> receives Starfall Bronze Ring + Smithing Lv.2+
    hero.x = bramwell.x;
    hero.y = bramwell.y + 1;
    talkAndAdvance(bramwell.id, 'quest_tut_04_copper_and_anvil', 'advance_quest');
    expect(getQuestStatus(hero, 'quest_tut_04_copper_and_anvil')).toBe('completed');
    expect(hero.inventory.some((i) => i.templateId === 'starfall_bronze_ring')).toBe(true);
    expect(hero.skills.smithing.level).toBeGreaterThanOrEqual(2);

    // ==================== PORTAL 2 -> 3: Starfall Grove -> Starfall Ruin Glade ====================
    const toRuins = TUTORIAL_GROVE_BLUEPRINT.map.portals.find((p) => p.id === 'portal_tut_grove_to_ruins')!;
    hero.x = toRuins.x;
    hero.y = toRuins.y;
    t += 900;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: toRuins.id }, t);
    expect(hero.zoneId).toBe(TUTORIAL_RUINS_ZONE_ID);

    // ==================== CHAPTER 5: Herbs, Potions & Ruin Trial (Starfall Ruin Glade) ====================
    // Starfall Ruin Glade brings Mystic Talia's Alchemy Cauldron & Sunleaf Herb patches onto Tutorial Island!
    const cauldron = TUTORIAL_RUINS_BLUEPRINT.map.resourceNodes!.find((n) => n.kind === 'cauldron')!;
    expect(cauldron).toBeTruthy();
    const herbPatches = TUTORIAL_RUINS_BLUEPRINT.map.resourceNodes!.filter((n) => n.kind === 'herb_patch');
    expect(herbPatches.length).toBeGreaterThanOrEqual(4);

    const talia = TUTORIAL_RUINS_BLUEPRINT.map.npcs.find((n) => n.id === 'npc_tut_mystic')!;
    hero.x = talia.x;
    hero.y = talia.y + 1;
    talkAndAdvance(talia.id, 'quest_tut_05_herbs_and_runes', 'accept_quest');
    expect(getQuestStatus(hero, 'quest_tut_05_herbs_and_runes')).toBe('in_progress');
    const taliaShears = hero.inventory.find((i) => i.templateId === 'starfall_practice_shears');
    expect(taliaShears).toBeTruthy();

    // Verify mid-quest safety net: if a live player lost/didn't have shears on Ch.5, talking to Talia hands them back!
    hero.inventory = hero.inventory.filter((i) => i.templateId !== 'starfall_practice_shears');
    t += 120;
    world.handleMessage(hero.id, { type: 'interact_npc', npcId: talia.id }, t);
    const recoveredShears = hero.inventory.find((i) => i.templateId === 'starfall_practice_shears');
    expect(recoveredShears).toBeTruthy();
    t += 120;
    world.handleMessage(hero.id, { type: 'tool_belt_stow', itemId: recoveredShears!.id }, t);
    expect(hero.toolBelt?.shears?.templateId).toBe('starfall_practice_shears');

    // Stage 0 -> 1: Forage 4 Sunleaf Herbs around Talia's sanctuary
    for (let i = 0; i < 4; i++) {
      const patch = herbPatches[i % herbPatches.length];
      hero.x = patch.x - 0.8;
      hero.y = patch.y;
      t += 200;
      world.handleMessage(hero.id, { type: 'interact_node', nodeId: patch.id }, t);
      for (let step = 0; step < 24 && hero.activeSkill === 'herblore'; step++) {
        t += 650;
        world.tick(t);
      }
    }
    expect(hero.quests?.['quest_tut_05_herbs_and_runes']?.stage).toBe(1);

    // Stage 1 -> 2: Brew Sapphire Mana Potions (Herblore Lv.1!) at the Starfall Alchemy Cauldron
    hero.x = cauldron.x;
    hero.y = cauldron.y + 1.1;
    t += 200;
    world.handleMessage(hero.id, { type: 'brew_elixir', recipeId: 'brew_mana_potion', count: 1 }, t);
    for (let step = 0; step < 12 && hero.activeSkill === 'herblore' && typeof hero.skillAnimUntil === 'number'; step++) {
      t = hero.skillAnimUntil + 20;
      world.tick(t);
    }
    expect(hero.quests?.['quest_tut_05_herbs_and_runes']?.stage).toBe(2);
    expect(hero.inventory.some((i) => i.templateId === 'mana_potion')).toBe(true);

    // Stage 2 -> 3: Bind crafted Sapphire Potion into MP Quickslot (E) while preserving Grilled Perch in Food Quickslot (Q)
    t += 150;
    world.handleMessage(hero.id, { type: 'set_quick_consumables', slots: ['grilled_perch', 'mana_potion'] }, t);
    expect(hero.quickConsumables).toEqual(['grilled_perch', 'mana_potion']);
    expect(hero.quests?.['quest_tut_05_herbs_and_runes']?.stage).toBe(3);

    // Stage 3 -> 4: Brew stat-buff Elixir of Might at the Starfall Alchemy Cauldron
    t += 200;
    world.handleMessage(hero.id, { type: 'brew_elixir', recipeId: 'brew_elixir_might', count: 1 }, t);
    for (let step = 0; step < 12 && hero.activeSkill === 'herblore' && typeof hero.skillAnimUntil === 'number'; step++) {
      t = hero.skillAnimUntil + 20;
      world.tick(t);
    }
    expect(hero.quests?.['quest_tut_05_herbs_and_runes']?.stage).toBe(4);
    const mightElixir = hero.inventory.find((i) => i.templateId === 'elixir_might')!;
    expect(mightElixir).toBeTruthy();

    // Stat-buff Elixirs cannot be slotted to Q or E — they are drunk straight from Inventory!
    t += 100;
    world.handleMessage(hero.id, { type: 'set_quick_consumables', slots: ['elixir_might', 'elixir_might'] }, t);
    expect(hero.quickConsumables).toEqual(['grilled_perch', 'mana_potion']);

    // Stage 4 -> 5: Drink Elixir of Might straight from Bag!
    t += 100;
    world.handleMessage(hero.id, { type: 'use_item', itemId: mightElixir.id }, t);
    expect(hero.buffs.some((b) => b.name === 'Elixir of Might')).toBe(true);
    expect(hero.quests?.['quest_tut_05_herbs_and_runes']?.stage).toBe(5);

    // Stage 5 -> 6: Defeat 4 armored Starfall Beetles with newly forged Bronze weapon + Elixir buff
    const ruinsZone = getZone(TUTORIAL_RUINS_ZONE_ID);
    const beetles = Array.from(ruinsZone.monsters.values()).filter((m) => m.templateId === 'tutorial_beetle');
    expect(beetles.length).toBeGreaterThanOrEqual(4);
    for (let i = 0; i < 4; i++) {
      const mob = beetles[i];
      mob.hp = 1;
      hero.x = mob.x - 1.1;
      hero.y = mob.y;
      t += 1400;
      world.handleMessage(hero.id, { type: 'target', monsterId: mob.id, hold: false }, t);
      tickFor(6, 50);
    }
    expect(hero.quests?.['quest_tut_05_herbs_and_runes']?.stage).toBe(6);

    // Stage 6 -> 7: Defeat 3 Moss Wisps in the northern arches
    const wisps = Array.from(ruinsZone.monsters.values()).filter((m) => m.templateId === 'tutorial_wisp');
    expect(wisps.length).toBeGreaterThanOrEqual(3);
    for (let i = 0; i < 3; i++) {
      const mob = wisps[i];
      mob.hp = 1;
      hero.x = mob.x - 1.1;
      hero.y = mob.y;
      t += 1400;
      world.handleMessage(hero.id, { type: 'target', monsterId: mob.id, hold: false }, t);
      tickFor(6, 50);
    }
    expect(hero.quests?.['quest_tut_05_herbs_and_runes']?.stage).toBe(7);

    // Stage 7 -> complete: Report back to Mystic Talia
    hero.x = talia.x;
    hero.y = talia.y + 1;
    talkAndAdvance(talia.id, 'quest_tut_05_herbs_and_runes', 'advance_quest');
    expect(getQuestStatus(hero, 'quest_tut_05_herbs_and_runes')).toBe('completed');

    // ==================== PORTAL 3 -> 4: Starfall Ruin Glade -> Starfall Harbor ====================
    const toHarbor = TUTORIAL_RUINS_BLUEPRINT.map.portals.find((p) => p.id === 'portal_tut_ruins_to_harbor')!;
    hero.x = toHarbor.x;
    hero.y = toHarbor.y;
    t += 900;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: toHarbor.id }, t);
    expect(hero.zoneId).toBe(TUTORIAL_HARBOR_ZONE_ID);

    // Premature Sailboat boarding must be blocked before completing Harbormaster Voss's Harbor Trial
    const sailboat = TUTORIAL_HARBOR_BLUEPRINT.map.portals.find((p) => p.id === 'portal_tutorial_to_valenhold')!;
    hero.x = sailboat.x;
    hero.y = sailboat.y;
    t += 900;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: sailboat.id }, t);
    expect(hero.zoneId).toBe(TUTORIAL_HARBOR_ZONE_ID);

    // ==================== CHAPTER 6: Harbor Town & Pinch Cove (Starfall Harbor) ====================
    const voss = TUTORIAL_HARBOR_BLUEPRINT.map.npcs.find((n) => n.id === 'npc_tut_harbormaster')!;
    const maren = TUTORIAL_HARBOR_BLUEPRINT.map.npcs.find((n) => n.id === 'npc_tut_merchant')!;
    expect(maren).toBeTruthy();
    expect(maren.role).toBe('merchant');
    hero.x = voss.x;
    hero.y = voss.y + 1;
    talkAndAdvance(voss.id, STARFALL_FINAL_QUEST_ID, 'accept_quest');
    expect(getQuestStatus(hero, STARFALL_FINAL_QUEST_ID)).toBe('in_progress');

    // Stage 0 -> 1: Open the World Map to chart Valenhold
    t += 100;
    world.handleMessage(hero.id, { type: 'tutorial_visit_menu', menuId: 'world_map' }, t);
    expect(hero.quests?.[STARFALL_FINAL_QUEST_ID]?.stage).toBe(1);

    // Stage 1 -> 2: Visit Shopkeeper Maren in Harbor Town Square -> grants Reef-Washed Silver Goblet
    hero.x = maren.x;
    hero.y = maren.y + 1;
    talkAndAdvance(maren.id, STARFALL_FINAL_QUEST_ID, 'advance_quest');
    expect(hero.quests?.[STARFALL_FINAL_QUEST_ID]?.stage).toBe(2);
    const salvageGoblet = hero.inventory.find((i) => i.templateId === 'starfall_salvage_goblet');
    expect(salvageGoblet).toBeTruthy();

    // Stage 2 -> 3: Sell the Salvage Goblet at Maren's Town Shop for 35g
    const goldBeforeSell = hero.gold;
    t += 200;
    world.handleMessage(hero.id, { type: 'sell_item', itemId: salvageGoblet!.id }, t);
    expect(hero.gold).toBeGreaterThanOrEqual(goldBeforeSell + 35);
    expect(hero.quests?.[STARFALL_FINAL_QUEST_ID]?.stage).toBe(3);

    // Stage 3 -> 4: Buy a Town Return Scroll (35g) from Shopkeeper Maren
    t += 200;
    world.handleMessage(hero.id, { type: 'buy_item', templateId: 'town_return_scroll' }, t);
    expect(hero.inventory.some((i) => i.templateId === 'town_return_scroll')).toBe(true);
    expect(hero.quests?.[STARFALL_FINAL_QUEST_ID]?.stage).toBe(4);

    // Stage 4 -> 5: Pick up BOTH Starfall Harbor Task Board requests (Patrol + Delivery)!
    const harborBoard = TUTORIAL_HARBOR_BLUEPRINT.map.npcs.find((n) => n.id === 'board_starfall_harbor')!;
    expect(harborBoard).toBeTruthy();
    expect(harborBoard.role).toBe('quest_board');
    hero.x = harborBoard.x;
    hero.y = harborBoard.y + 1;
    t += 200;
    world.handleMessage(
      hero.id,
      { type: 'board_accept_contract', boardId: 'board_starfall_harbor', contractId: 'sf_req_pinch_crabs' },
      t
    );
    expect(hero.townBoard?.activeContracts.some((c) => c.templateId === 'sf_req_pinch_crabs' && c.isLocalRequest)).toBe(true);
    // Must NOT advance after only 1 of the 2 Harbor tasks!
    expect(hero.quests?.[STARFALL_FINAL_QUEST_ID]?.stage).toBe(4);

    t += 200;
    world.handleMessage(
      hero.id,
      { type: 'board_accept_contract', boardId: 'board_starfall_harbor', contractId: 'sf_req_galley_perch' },
      t
    );
    expect(hero.townBoard?.activeContracts.some((c) => c.templateId === 'sf_req_galley_perch' && c.isLocalRequest)).toBe(true);
    expect(hero.quests?.[STARFALL_FINAL_QUEST_ID]?.stage).toBe(5);

    // Stage 5 -> 6: Battle King Pinch (Lv.4 Mini-Boss) — verify non-lethal 20% HP floor, Phase 2 Reef Hatchling adds (NO wolves!), then defeat a Hatchling + King Pinch!
    const harborZone = getZone(TUTORIAL_HARBOR_ZONE_ID);
    const kingPinch = Array.from(harborZone.monsters.values()).find((m) => m.templateId === 'tutorial_crab_boss')!;
    expect(kingPinch).toBeTruthy();
    hero.hp = 4;
    (world as unknown as { applyMonsterHitToPlayer: (...args: unknown[]) => void }).applyMonsterHitToPlayer(
      kingPinch,
      999,
      (world as unknown as { players: Map<string, unknown> }).players.get(hero.id),
      harborZone,
      t + 50
    );
    expect(hero.hp).toBeGreaterThanOrEqual(Math.ceil(hero.maxHp * 0.2));

    // Trigger Phase 2 (< 50% HP) with a real attack -> verify scaled Lv.1 Reef Hatchling adds (NEVER Lv.12 Timber Wolves!)
    kingPinch.hp = Math.floor(kingPinch.maxHp * 0.5) + 2;
    hero.x = kingPinch.x - 1.1;
    hero.y = kingPinch.y;
    t += 1400;
    world.handleMessage(hero.id, { type: 'target', monsterId: kingPinch.id, hold: false }, t);
    tickFor(6, 50);
    expect(kingPinch.bossPhase).toBe(2);
    const harborMonstersAfterP2 = Array.from(harborZone.monsters.values());
    expect(harborMonstersAfterP2.some((m) => m.templateId === 'timber_wolf')).toBe(false);
    const hatchlings = harborMonstersAfterP2.filter(
      (m) => m.templateId === 'tutorial_crab' && m.name === 'Reef Hatchling'
    );
    expect(hatchlings.length).toBeGreaterThanOrEqual(1);
    for (const add of hatchlings) {
      expect(add.level).toBe(1);
      expect(add.maxHp).toBeLessThanOrEqual(Math.round(kingPinch.maxHp * 0.25) + 5);
      expect(add.maxHp).toBeLessThan(100);
    }

    // Defeat one Reef Hatchling + King Pinch -> completes sf_req_pinch_crabs (2/2) AND advances Ch. 6 to Stage 6 (claim_harbor_board)!
    hatchlings[0].hp = 1;
    hero.x = hatchlings[0].x - 1.1;
    hero.y = hatchlings[0].y;
    t += 1400;
    world.handleMessage(hero.id, { type: 'target', monsterId: hatchlings[0].id, hold: false }, t);
    tickFor(6, 50);

    kingPinch.eliteShieldHp = 0;
    kingPinch.hp = 1;
    hero.x = kingPinch.x - 1.1;
    hero.y = kingPinch.y;
    t += 1400;
    world.handleMessage(hero.id, { type: 'target', monsterId: kingPinch.id, hold: false }, t);
    tickFor(6, 50);
    expect(hero.quests?.[STARFALL_FINAL_QUEST_ID]?.stage).toBe(6);

    // Stage 6 -> 7: Turn in BOTH Harbor Task Board requests (Patrol + Delivery) before Voss stamps the Passage Charter!
    hero.x = harborBoard.x;
    hero.y = harborBoard.y + 1;
    const goldBeforeBoardClaim = hero.gold;
    t += 200;
    world.handleMessage(
      hero.id,
      { type: 'board_claim_contract', boardId: 'board_starfall_harbor', contractId: 'sf_req_pinch_crabs' },
      t
    );
    expect(hero.gold).toBeGreaterThan(goldBeforeBoardClaim);
    expect(hero.townBoard?.completedLocalIds).toContain('sf_req_pinch_crabs');
    // Turning in only the 1st task MUST keep Ch. 6 on Stage 6 (cannot sail away without delivering the 2nd task!)
    expect(hero.quests?.[STARFALL_FINAL_QUEST_ID]?.stage).toBe(6);

    const perchBeforeDelivery = hero.inventory
      .filter((i) => i.templateId === 'grilled_perch')
      .reduce((sum, i) => sum + (i.quantity || 1), 0);
    expect(perchBeforeDelivery).toBeGreaterThanOrEqual(2);
    const goldAfterFirstClaim = hero.gold;
    t += 200;
    world.handleMessage(
      hero.id,
      { type: 'board_claim_contract', boardId: 'board_starfall_harbor', contractId: 'sf_req_galley_perch' },
      t
    );
    expect(hero.gold).toBeGreaterThan(goldAfterFirstClaim);
    expect(hero.townBoard?.completedLocalIds).toContain('sf_req_galley_perch');
    const perchAfterDelivery = hero.inventory
      .filter((i) => i.templateId === 'grilled_perch')
      .reduce((sum, i) => sum + (i.quantity || 1), 0);
    expect(perchAfterDelivery).toBe(perchBeforeDelivery - 2);
    expect(hero.quests?.[STARFALL_FINAL_QUEST_ID]?.stage).toBe(7);

    // Stage 7 -> completed: Report back to Harbormaster Voss -> Passage Charter stamped & Sailboat unlocked!
    hero.x = voss.x;
    hero.y = voss.y + 1;
    talkAndAdvance(voss.id, STARFALL_FINAL_QUEST_ID, 'advance_quest');
    expect(getQuestStatus(hero, STARFALL_FINAL_QUEST_ID)).toBe('completed');
    expect(hero.tutorial?.step).toBe('depart');

    // ==================== SAIL TO MIRRORLAKE HARBOR PIER & VERIFY OPEN ARRIVAL ====================
    hero.x = sailboat.x;
    hero.y = sailboat.y;
    t += 900;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: sailboat.id }, t);

    expect(hero.zoneId).toBe('mirrorlake');
    expect(Math.hypot(hero.x - VALENHOLD_HARBOR_SPAWN.x, hero.y - VALENHOLD_HARBOR_SPAWN.y)).toBeLessThan(1.5);
    expect(hero.discoveredZones).toContain('mirrorlake');
    expect(hero.discoveredZones).toContain('valenhold');
    expect(hero.tutorial?.completed).toBe(true);
    expect(hero.tutorial?.skipped).toBe(false);

    // Pass 1A Open Mainland Arrival: zero forced arrival tour or retired MSQ auto-pinned!
    expect(getQuestStatus(hero, 'quest_msq_01_valenhold_call')).toBe('not_started');
    expect(hero.pinnedQuestId).toBeNull();

    // All loaned Starfall Practice Tools cleanly returned to the harbor crew
    expect(hero.toolBelt?.fish_net).toBeUndefined();
    expect(hero.toolBelt?.axe).toBeUndefined();
    expect(hero.toolBelt?.pickaxe).toBeUndefined();
    expect(hero.inventory.some((i) => STARFALL_PRACTICE_TOOL_IDS.has(i.templateId))).toBe(false);

    // Earned Starfall keepsake gear AND self-forged Bronze Shortsword stay equipped on arrival!
    expect(hero.equipment.weapon?.templateId).toBe('starfall_bronze_sword');
    expect(hero.equipment.cape?.templateId).toBe('starfall_novice_cape');
    expect(hero.inventory.some((i) => i.templateId === 'starfall_training_gloves')).toBe(true);
    expect(hero.inventory.some((i) => i.templateId === 'starfall_bronze_ring')).toBe(true);

    // Strict 1-way lockout across all 4 Starfall zones
    for (const tutZoneId of Object.keys(TUTORIAL_BLUEPRINTS)) {
      world.handleMessage(hero.id, { type: 'fast_travel', targetZoneId: tutZoneId }, t + 200);
      expect(hero.zoneId).toBe('mirrorlake');
      const reloaded = normalizeLoadedPlayer({ ...structuredClone(hero), zoneId: tutZoneId });
      expect(reloaded.zoneId).toBe('valenhold');
    }
  });

  it('lets Wizard craft wooden Runed Oak Staff at Crafting Bench and Bowman fletch Cured Oak Shortbow at Fletching Bench to advance Ch. 4 cleanly', async () => {
    const forgeStageIdx = QUEST_DEFINITIONS.quest_tut_04_copper_and_anvil.stages.findIndex(
      (s) => s.id === 'forge_bronze_weapon'
    );
    const equipStageIdx = QUEST_DEFINITIONS.quest_tut_04_copper_and_anvil.stages.findIndex(
      (s) => s.id === 'equip_bronze_weapon'
    );
    const guideStageIdx = QUEST_DEFINITIONS.quest_tut_04_copper_and_anvil.stages.findIndex(
      (s) => s.id === 'inspect_skills_guide'
    );
    const cases = [
      {
        classId: 'wizard' as const,
        stationId: 'crafting_bench_tutorial_grove',
        msgType: 'craft_item_recipe' as const,
        skill: 'crafting' as const,
        recipeId: 'smith_starfall_bronze_staff',
        itemId: 'starfall_bronze_staff'
      },
      {
        classId: 'ranger' as const,
        stationId: 'fletching_bench_tutorial_grove',
        msgType: 'fletch_recipe' as const,
        skill: 'fletching' as const,
        recipeId: 'smith_starfall_oak_shortbow',
        itemId: 'starfall_oak_shortbow'
      }
    ];
    for (const c of cases) {
      const store = new MemoryCharacterStore();
      const world = new GameWorld(store, () => 0.5);
      const hero = await world.addPlayer(`Star_${c.classId}`, c.classId, () => {}, { startOnTutorial: true });
      hero.level = 2;
      hero.zoneId = TUTORIAL_GROVE_ZONE_ID;
      const station = TUTORIAL_GROVE_BLUEPRINT.map.resourceNodes!.find((n) => n.id === c.stationId)!;
      expect(station, `Missing ${c.stationId} in Starfall Grove`).toBeTruthy();
      hero.x = station.x;
      hero.y = station.y + 1;
      hero.quests = {
        quest_tut_01_awakening: { status: 'completed', stage: 3 },
        quest_tut_02_training_yard: { status: 'completed', stage: 7 },
        quest_tut_03_grove_survival: { status: 'completed', stage: 8 },
        quest_tut_04_copper_and_anvil: { status: 'in_progress', stage: forgeStageIdx, counters: {} }
      };
      hero.inventory.push(createItemInstance('bronze_bar', { id: `test_bar_${c.classId}`, quantity: 2 }));
      hero.resourcePouches = {
        ...hero.resourcePouches,
        log: { oak_log: 4 }
      };
      world.handleMessage(hero.id, { type: c.msgType, recipeId: c.recipeId, count: 1 }, 1000);
      let forgeT = 1000;
      for (let step = 0; step < 10 && hero.activeSkill === c.skill && typeof hero.skillAnimUntil === 'number'; step++) {
        forgeT = hero.skillAnimUntil + 20;
        world.tick(forgeT);
      }
      expect(hero.quests.quest_tut_04_copper_and_anvil.stage).toBe(equipStageIdx);
      const forged = hero.inventory.find((i) => i.templateId === c.itemId);
      expect(forged, `${c.classId} should craft ${c.itemId}`).toBeTruthy();

      world.handleMessage(hero.id, { type: 'equip_item', itemId: forged!.id }, forgeT + 200);
      expect(hero.equipment.weapon?.templateId).toBe(c.itemId);
      expect(hero.quests.quest_tut_04_copper_and_anvil.stage).toBe(guideStageIdx);
    }
  });

  it('cleanly strips loaned Starfall practice tools (both belted and in Backpack) when skipping mid-tutorial from Starfall Grove', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.25);
    const hero = await world.addPlayer('MidSkipHero', 'ranger', () => {}, { startOnTutorial: true });

    let t = 1000;
    // Fast-forward prerequisite quests so Reed loans the Starfall Practice Net into Backpack
    hero.quests = {
      quest_tut_01_awakening: { status: 'completed', stage: 3 },
      quest_tut_02_training_yard: { status: 'completed', stage: 7 }
    };
    const toGrove = TUTORIAL_ISLAND_BLUEPRINT.map.portals.find((p) => p.id === 'portal_tut_landing_to_grove')!;
    hero.x = toGrove.x;
    hero.y = toGrove.y;
    t += 900;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: toGrove.id }, t);
    expect(hero.zoneId).toBe(TUTORIAL_GROVE_ZONE_ID);

    const reed = TUTORIAL_GROVE_BLUEPRINT.map.npcs.find((n) => n.id === 'npc_tut_angler')!;
    hero.x = reed.x;
    hero.y = reed.y + 1;
    t += 200;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: reed.id, action: 'accept_quest', questId: 'quest_tut_03_grove_survival' },
      t
    );
    const netItem = hero.inventory.find((i) => i.templateId === 'starfall_practice_net');
    expect(netItem).toBeTruthy();
    // Belt the net while also stashing a loaned hatchet in Backpack so skip verifies BOTH are stripped!
    t += 100;
    world.handleMessage(hero.id, { type: 'tool_belt_stow', itemId: netItem!.id }, t);
    expect(hero.toolBelt?.fish_net?.templateId).toBe('starfall_practice_net');
    hero.inventory.push(createItemInstance('starfall_practice_hatchet', { id: 'skip_hatchet' }));

    // Tap Skip to Valenhold -> immediate full open control, loaned tools removed, zero forced quest pinned
    t += 200;
    world.handleMessage(hero.id, { type: 'tutorial_skip' }, t);
    expect(hero.zoneId).toBe('valenhold');
    expect(hero.tutorial?.completed).toBe(true);
    expect(hero.tutorial?.skipped).toBe(true);
    expect(hero.toolBelt?.fish_net).toBeUndefined();
    expect(hero.toolBelt?.axe).toBeUndefined();
    expect(hero.inventory.some((i) => STARFALL_PRACTICE_TOOL_IDS.has(i.templateId))).toBe(false);
    expect(getQuestStatus(hero, 'quest_msq_01_valenhold_call')).toBe('not_started');
    expect(hero.pinnedQuestId).toBeNull();
  });

  it('allows stowing a tool from weapon hand directly onto Tool Belt and auto-satisfies pre-belted / pre-bound stages without soft-locks', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const hero = await world.addPlayer('BeltSafeHero', 'knight', () => {}, { startOnTutorial: true });
    hero.zoneId = TUTORIAL_GROVE_ZONE_ID;
    hero.quests = {
      quest_tut_01_awakening: { status: 'completed', stage: 3 },
      quest_tut_02_training_yard: { status: 'completed', stage: 7 }
    };
    const reed = TUTORIAL_GROVE_BLUEPRINT.map.npcs.find((n) => n.id === 'npc_tut_angler')!;
    hero.x = reed.x;
    hero.y = reed.y + 1;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: reed.id, action: 'accept_quest', questId: 'quest_tut_03_grove_survival' },
      1000
    );
    const net = hero.inventory.find((i) => i.templateId === 'starfall_practice_net')!;
    // Even if player equips Net in their weapon hand first (Hold in Hand), it must NOT falsely clear requireToolBelt,
    // and clicking Equip Net in Character -> Belt (tool_belt_stow) must move it cleanly from weapon hand onto Tool Belt!
    world.handleMessage(hero.id, { type: 'equip_item', itemId: net.id }, 1100);
    expect(hero.equipment.weapon?.templateId).toBe('starfall_practice_net');
    expect(hero.quests.quest_tut_03_grove_survival.stage).toBe(0);

    world.handleMessage(hero.id, { type: 'tool_belt_stow', itemId: net.id }, 1200);
    expect(hero.equipment.weapon).toBeUndefined();
    expect(hero.toolBelt?.fish_net?.templateId).toBe('starfall_practice_net');
    expect(hero.quests.quest_tut_03_grove_survival.stage).toBe(1);
  });

  it('retires the legacy Welcome to Valenhold tour quest off QUEST_LIST and Lyra dialogue for open Valenhold arrival', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.25);
    const hero = await world.addPlayer('OpenArrivalHero', 'wizard', () => {}, { startOnTutorial: true, skipTutorial: true });
    expect(hero.zoneId).toBe('valenhold');
    expect(hero.tutorial?.completed).toBe(true);
    expect(isQuestRetired('quest_valenhold_grand_tour')).toBe(true);
    expect(QUEST_LIST.some((q) => q.id === 'quest_valenhold_grand_tour')).toBe(false);

    // Lyra the Gatekeeper does not clutter Valenhold arrival with the retired tour quest
    const lyraPlaza = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'npc_pq')!;
    const lyraDlg = buildNpcDialogue(hero, lyraPlaza);
    expect(lyraDlg?.choices.some((c) => c.questId === 'quest_valenhold_grand_tour') ?? false).toBe(false);
    expect(getPlayerQuestPoints(hero).earned).toBe(0);
  });

  it('prevents Starfall Ch. 4 oak soft-traps, lets Lv. 1 skippers forge & equip Orin starter bronze gear, and emits zero stale Skip prompts', async () => {
    // 1. Even with 0 oak logs left after cooking all Ch. 3 fish, Prospector Taggart loans the Pickaxe and Apprentice Bramwell grants 2 seasoned Oak Logs at the forge handoff!
    const store1 = new MemoryCharacterStore();
    const world1 = new GameWorld(store1, () => 0.5);
    const msgs1: ServerMessage[] = [];
    const tutHero = await world1.addPlayer('OakSafeHero', 'ranger', (m) => msgs1.push(m), { startOnTutorial: true });
    tutHero.zoneId = TUTORIAL_GROVE_ZONE_ID;
    tutHero.quests = {
      quest_tut_01_awakening: { status: 'completed', stage: 3 },
      quest_tut_02_training_yard: { status: 'completed', stage: 7 },
      quest_tut_03_grove_survival: { status: 'completed', stage: 10 }
    };
    tutHero.resourcePouches = { fish: {}, log: {}, ore: {} };
    const taggart = TUTORIAL_GROVE_BLUEPRINT.map.npcs.find((n) => n.id === 'npc_tut_miner')!;
    tutHero.x = taggart.x;
    tutHero.y = taggart.y + 1;
    world1.handleMessage(
      tutHero.id,
      { type: 'quest_dialogue_action', npcId: taggart.id, action: 'accept_quest', questId: 'quest_tut_04_copper_and_anvil' },
      1000
    );
    expect(tutHero.inventory.some((i) => i.templateId === 'starfall_practice_pickaxe')).toBe(true);

    // Advance to Bramwell's forge handoff stage and verify he drops 2 seasoned Oak Logs into the pouch!
    const meetBramwellIdx = QUEST_DEFINITIONS.quest_tut_04_copper_and_anvil.stages.findIndex(
      (s) => s.id === 'meet_smith_bramwell'
    );
    tutHero.quests.quest_tut_04_copper_and_anvil.stage = meetBramwellIdx;
    const bramwell = TUTORIAL_GROVE_BLUEPRINT.map.npcs.find((n) => n.id === 'npc_tut_smith')!;
    tutHero.x = bramwell.x;
    tutHero.y = bramwell.y + 1;
    world1.handleMessage(
      tutHero.id,
      { type: 'quest_dialogue_action', npcId: bramwell.id, action: 'advance_quest', questId: 'quest_tut_04_copper_and_anvil' },
      1100
    );
    const oakOwned =
      (tutHero.resourcePouches?.log?.oak_log ?? 0) +
      tutHero.inventory.filter((i) => i.templateId === 'oak_log').reduce((sum, i) => sum + i.quantity, 0);
    expect(oakOwned).toBeGreaterThanOrEqual(2);

    // 2. Zero stale "tap Skip" prompts when using Home Teleport, Waystones, or blocked Harbor Sailboat on Starfall
    msgs1.length = 0;
    world1.handleMessage(tutHero.id, { type: 'home_teleport' }, 1200);
    world1.handleMessage(tutHero.id, { type: 'fast_travel', targetZoneId: 'valenhold' }, 1400);
    tutHero.zoneId = TUTORIAL_HARBOR_ZONE_ID;
    const sailboat = TUTORIAL_HARBOR_BLUEPRINT.map.portals.find((p) => p.id === 'portal_tutorial_to_valenhold')!;
    tutHero.x = sailboat.x;
    tutHero.y = sailboat.y;
    world1.handleMessage(tutHero.id, { type: 'use_portal', portalId: sailboat.id }, 2200);
    const toastTexts = msgs1
      .filter((m): m is Extract<ServerMessage, { type: 'toast' }> => m.type === 'toast')
      .map((m) => m.text);
    expect(toastTexts.length).toBeGreaterThanOrEqual(3);
    for (const txt of toastTexts) {
      expect(txt.toLowerCase()).not.toContain('tap skip');
    }

    // 3. Tutorial skipper at Lv. 1 gets 4 Copper Ore + 2 Oak Logs from Orin during Ch. 1, smelts, forges, and immediately equips at Lv. 1!
    const store2 = new MemoryCharacterStore();
    const world2 = new GameWorld(store2, () => 0.5);
    const skipper = await world2.addPlayer('SkipSmith', 'knight', () => {}, { startOnTutorial: true, skipTutorial: true });
    expect(skipper.level).toBe(1);
    skipper.quests = {
      quest_msq_01_valenhold_call: { status: 'in_progress', stage: 3, counters: {} } // meet_orin_smithy
    };
    const forgeDoor = OVERWORLD_BLUEPRINTS.valenhold.map.portals.find((p) => p.targetZoneId === 'valenhold_forge')!;
    skipper.x = forgeDoor.x;
    skipper.y = forgeDoor.y;
    world2.handleMessage(skipper.id, { type: 'use_portal', portalId: forgeDoor.id }, 1000);
    const orin = INTERIOR_BLUEPRINTS.valenhold_forge.map.npcs.find((n) => n.id === 'npc_blacksmith')!;
    skipper.x = orin.x;
    skipper.y = orin.y + 1;
    world2.handleMessage(
      skipper.id,
      { type: 'quest_dialogue_action', npcId: orin.id, action: 'advance_quest', questId: 'quest_msq_01_valenhold_call' },
      1200
    );
    const anvil = INTERIOR_BLUEPRINTS.valenhold_forge.map.resourceNodes!.find((n) => n.kind === 'anvil')!;
    skipper.x = anvil.x;
    skipper.y = anvil.y + 1;
    let skipT = 1400;
    world2.handleMessage(skipper.id, { type: 'smith_recipe', recipeId: 'smelt_bronze_bar', count: 2 }, skipT);
    for (let step = 0; step < 10 && skipper.activeSkill === 'smithing' && typeof skipper.skillAnimUntil === 'number'; step++) {
      skipT = skipper.skillAnimUntil + 20;
      world2.tick(skipT);
    }
    skipT += 200;
    world2.handleMessage(skipper.id, { type: 'smith_recipe', recipeId: 'smith_starfall_bronze_sword', count: 1 }, skipT);
    for (let step = 0; step < 10 && skipper.activeSkill === 'smithing' && typeof skipper.skillAnimUntil === 'number'; step++) {
      skipT = skipper.skillAnimUntil + 20;
      world2.tick(skipT);
    }
    const forgedSword = skipper.inventory.find((i) => i.templateId === 'starfall_bronze_sword');
    expect(forgedSword).toBeTruthy();
    world2.handleMessage(skipper.id, { type: 'equip_item', itemId: forgedSword!.id }, skipT + 200);
    expect(skipper.equipment.weapon?.templateId).toBe('starfall_bronze_sword');
  });

  it('scales Phase 2 summoned adds appropriately below every boss template across Lutik', () => {
    const bossTemplates = Object.values(MONSTER_TEMPLATES).filter((m) => m.isBoss || m.id.startsWith('wb_'));
    expect(bossTemplates.length).toBeGreaterThan(0);

    for (const boss of bossTemplates) {
      const spec = resolveBossPhase2AddSpec({
        templateId: boss.id,
        level: boss.level,
        maxHp: boss.maxHp,
        attack: boss.attack
      });
      const addTpl = MONSTER_TEMPLATES[spec.templateId];
      expect(addTpl, `Boss ${boss.id} Phase 2 add template ${spec.templateId} must exist`).toBeTruthy();

      // Add level must stay strictly below the boss level (except Lv.1 floor)
      expect(spec.level, `Boss ${boss.id} add level`).toBeLessThanOrEqual(Math.max(1, boss.level - 1));
      expect(spec.level, `Boss ${boss.id} add level >= 1`).toBeGreaterThanOrEqual(1);

      // Scaled add HP must stay strictly capped well below the boss's own maxHp
      const scaledAddHp = Math.max(20, Math.round(addTpl.maxHp * spec.hpScale));
      expect(scaledAddHp, `Boss ${boss.id} scaled add HP (${scaledAddHp} vs boss ${boss.maxHp})`).toBeLessThanOrEqual(
        Math.max(30, Math.round(boss.maxHp * 0.28))
      );

      // Scaled add ATK must stay strictly below boss ATK
      const scaledAddAtk = Math.max(2, Math.round(addTpl.attack * spec.atkScale));
      expect(scaledAddAtk, `Boss ${boss.id} scaled add ATK (${scaledAddAtk} vs boss ${boss.attack})`).toBeLessThanOrEqual(
        Math.max(4, Math.round(boss.attack * 0.7))
      );
    }

    // Specific guardrail: King Pinch summons Reef Hatchling Sand Crabs, never Timber Wolves
    const pinchBoss = MONSTER_TEMPLATES.tutorial_crab_boss;
    const pinchAdd = resolveBossPhase2AddSpec({
      templateId: pinchBoss.id,
      level: pinchBoss.level,
      maxHp: pinchBoss.maxHp,
      attack: pinchBoss.attack
    });
    expect(pinchAdd.templateId).toBe('tutorial_crab');
    expect(pinchAdd.customName).toBe('Reef Hatchling');
    expect(pinchAdd.level).toBe(1);
  });

  it('suppresses random rare pet and boss mount drops across Tutorial Island while keeping main-world drops active', async () => {
    // Use an ultra-lucky RNG that would trigger every pet/mount drop if unguarded!
    const world = new GameWorld(new MemoryCharacterStore(), () => 0.0001);
    const hero = await world.addPlayer('PetGuardTester', 'knight', () => {}, {
      startOnTutorial: true
    });

    // 1. Cooking on Starfall Grove (Tutorial Island) must NOT drop Hearth Fox
    hero.zoneId = TUTORIAL_GROVE_ZONE_ID;
    const hearth = TUTORIAL_GROVE_BLUEPRINT.map.resourceNodes!.find((n) => n.id === 'campfire_tutorial_grove')!;
    hero.x = hearth.x;
    hero.y = hearth.y + 1;
    hero.skills.cooking.level = 25; // 0% burn so cook succeeds cleanly in both Tutorial & Mirrorlake
    hero.inventory.push(
      createItemInstance('raw_perch', { id: 'tut_perch_1', quantity: 3 }),
      createItemInstance('oak_log', { id: 'tut_log_1', quantity: 3 })
    );
    world.handleMessage(hero.id, { type: 'cook_recipe', recipeId: 'cook_grilled_perch', count: 1 }, 1000);
    expect(hero.activeSkill).toBe('cooking');
    const tutDone = (hero.skillAnimUntil ?? 12_000) + 50;
    world.tick(tutDone);
    expect(hero.inventory.some((i) => i.templateId === 'grilled_perch')).toBe(true);
    expect(hero.ownedPets ?? []).toEqual([]);
    expect(hero.activePetId).toBeNull();

    // 2. Defeating King Pinch (boss) on Starfall Harbor (Tutorial Island) must NOT drop Mini Rift Fiend or Frost Stag
    hero.zoneId = TUTORIAL_HARBOR_ZONE_ID;
    const harborZone = (world as unknown as { zones: Map<string, any> }).zones.get(TUTORIAL_HARBOR_ZONE_ID)!;
    const crabBoss = Array.from(harborZone.monsters.values()).find((m: any) => m.isBoss) as any;
    expect(crabBoss).toBeDefined();
    crabBoss.hp = 1;
    hero.x = crabBoss.x - 1;
    hero.y = crabBoss.y;
    world.handleMessage(hero.id, { type: 'target', monsterId: crabBoss.id, hold: false }, tutDone + 1000);
    for (let i = 1; i <= 6; i++) {
      world.tick(tutDone + 1000 + i * 100);
    }
    expect(hero.ownedPets ?? []).toEqual([]);
    expect(hero.ownedMounts ?? []).toEqual([]);

    // 3. Same lucky cook in the main world (Mirrorlake Shores) DOES still roll the Hearth Fox pet cleanly!
    hero.zoneId = 'mirrorlake';
    const mlFire = OVERWORLD_BLUEPRINTS.mirrorlake.map.resourceNodes!.find((n) => n.kind === 'campfire')!;
    hero.x = mlFire.x;
    hero.y = mlFire.y + 1;
    world.handleMessage(hero.id, { type: 'cook_recipe', recipeId: 'cook_grilled_perch', count: 1 }, tutDone + 3000);
    expect(hero.activeSkill).toBe('cooking');
    const mlDone = (hero.skillAnimUntil ?? tutDone + 15_000) + 50;
    world.tick(mlDone);
    expect(hero.ownedPets).toContain('hearth_fox');
  });

  it('reconciles early Starfall Harbor delivery turn-ins cleanly so delivering Grilled Perch before King Pinch never soft-locks Ch. 6', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const hero = await world.addPlayer('EarlyDeliverer', 'knight', () => undefined);
    hero.zoneId = TUTORIAL_HARBOR_ZONE_ID;
    hero.quests = {
      quest_tut_01_awakening: { status: 'completed', stage: 2 },
      quest_tut_02_training_yard: { status: 'completed', stage: 6 },
      quest_tut_03_grove_survival: { status: 'completed', stage: 12 },
      quest_tut_04_copper_and_anvil: { status: 'completed', stage: 9 },
      quest_tut_05_herbs_and_runes: { status: 'completed', stage: 8 },
      quest_tut_06_harbor_trial: { status: 'in_progress', stage: 4 }
    };
    hero.inventory.push(createItemInstance('grilled_perch', { id: 'early_perch_1', quantity: 3 }));

    const harborBoard = TUTORIAL_HARBOR_BLUEPRINT.map.npcs.find((n) => n.id === 'board_starfall_harbor')!;
    hero.x = harborBoard.x;
    hero.y = harborBoard.y + 1;
    let t = 5_000;

    // Accept both tasks -> advances Stage 4 -> Stage 5 (defeat_king_pinch)
    world.handleMessage(hero.id, { type: 'board_accept_contract', boardId: 'board_starfall_harbor', contractId: 'sf_req_galley_perch' }, t);
    expect(hero.quests[STARFALL_FINAL_QUEST_ID].stage).toBe(4);
    t += 200;
    world.handleMessage(hero.id, { type: 'board_accept_contract', boardId: 'board_starfall_harbor', contractId: 'sf_req_pinch_crabs' }, t);
    expect(hero.quests[STARFALL_FINAL_QUEST_ID].stage).toBe(5);

    // Immediately deliver Ferry Galley Fish Order BEFORE fighting King Pinch!
    t += 200;
    world.handleMessage(hero.id, { type: 'board_claim_contract', boardId: 'board_starfall_harbor', contractId: 'sf_req_galley_perch' }, t);
    expect(hero.townBoard?.completedLocalIds).toContain('sf_req_galley_perch');
    expect(hero.quests[STARFALL_FINAL_QUEST_ID].stage).toBe(5);

    // Now defeat a crab + King Pinch -> advances Stage 5 -> Stage 6 with 1/2 already credited!
    const harborZone = (world as unknown as { zones: Map<string, any> }).zones.get(TUTORIAL_HARBOR_ZONE_ID)!;
    const regularCrab = Array.from(harborZone.monsters.values()).find((m: any) => !m.isBoss && m.templateId === 'tutorial_crab') as any;
    const crabBoss = Array.from(harborZone.monsters.values()).find((m: any) => m.isBoss) as any;
    regularCrab.hp = 1;
    hero.x = regularCrab.x - 1;
    hero.y = regularCrab.y;
    t += 1_500;
    world.handleMessage(hero.id, { type: 'target', monsterId: regularCrab.id, hold: false }, t);
    for (let i = 1; i <= 6; i++) world.tick(t + i * 50);

    crabBoss.eliteShieldHp = 0;
    crabBoss.hp = 1;
    hero.x = crabBoss.x - 1;
    hero.y = crabBoss.y;
    t += 1_500;
    world.handleMessage(hero.id, { type: 'target', monsterId: crabBoss.id, hold: false }, t);
    for (let i = 1; i <= 6; i++) world.tick(t + i * 50);
    expect(hero.quests[STARFALL_FINAL_QUEST_ID].stage).toBe(6);

    // Turning in Pinch Cove Crab Patrol completes the 2nd of 2 Harbor tasks -> cleanly advances Stage 6 -> Stage 7!
    hero.x = harborBoard.x;
    hero.y = harborBoard.y + 1;
    t += 300;
    world.handleMessage(hero.id, { type: 'board_claim_contract', boardId: 'board_starfall_harbor', contractId: 'sf_req_pinch_crabs' }, t);
    expect(hero.townBoard?.completedLocalIds).toContain('sf_req_pinch_crabs');
    expect(hero.quests[STARFALL_FINAL_QUEST_ID].stage).toBe(7);
  });
});


