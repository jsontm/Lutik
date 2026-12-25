import { describe, expect, it } from 'vitest';
import {
  applyQuestEvent,
  buildNpcDialogue,
  createItemInstance,
  GameWorld,
  generateId,
  getNextMainStoryQuest,
  getNpcQuestMarkerDetail,
  getOwnedQuestOrBagItemCount,
  getQuestProgress,
  getQuestStatus,
  INTERIOR_BLUEPRINTS,
  MemoryCharacterStore,
  OVERWORLD_BLUEPRINTS,
  QUEST_DEFINITIONS,
  STARTER_MAIN_STORY_QUEST_ID,
  type ServerMessage
} from '@lutik/shared';

describe('Era 1 Main Story Campaign & High-Kill Grinding Side Quests', () => {
  it('auto-starts and pins Ch. 1 when skipping Tutorial Island or skipping at character creation', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.1);
    const msgs: ServerMessage[] = [];

    // 1. Mid-tutorial skip from Starfall Isle -> lands in Valenhold with Ch. 1 active & pinned
    const skipHero = await world.addPlayer('SkipStory', 'knight', (m) => msgs.push(m), { startOnTutorial: true });
    expect(getQuestStatus(skipHero, STARTER_MAIN_STORY_QUEST_ID)).toBe('not_started');

    world.handleMessage(skipHero.id, { type: 'tutorial_skip' }, 1000);
    expect(skipHero.zoneId).toBe('valenhold');
    expect(getQuestStatus(skipHero, STARTER_MAIN_STORY_QUEST_ID)).toBe('in_progress');
    expect(getQuestProgress(skipHero, STARTER_MAIN_STORY_QUEST_ID).stage).toBe(0);
    expect(skipHero.pinnedQuestId).toBe(STARTER_MAIN_STORY_QUEST_ID);
    expect(getNextMainStoryQuest(skipHero)?.id).toBe(STARTER_MAIN_STORY_QUEST_ID);

    // Bram's dialogue offers Ch. 1 Main Story step cleanly (bulk Hunt Quests moved to Valenhold Quest Board!)
    const bram = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'npc_merchant')!;
    const dlg = buildNpcDialogue(skipHero, bram);
    expect(dlg).not.toBeNull();
    expect(dlg!.questBadge).toContain('Main Story');
    expect(dlg!.choices.some((c) => c.action === 'advance_quest' && c.questId === STARTER_MAIN_STORY_QUEST_ID)).toBe(true);
    expect(dlg!.choices.some((c) => c.questId === 'quest_side_meadow_slime_cull')).toBe(false);

    // 2. Creation-time skipTutorial -> also starts & pins Ch. 1 automatically
    const createdSkipped = await world.addPlayer('InstantHero', 'ranger', () => {}, {
      startOnTutorial: true,
      skipTutorial: true
    });
    expect(createdSkipped.zoneId).toBe('valenhold');
    expect(getQuestStatus(createdSkipped, STARTER_MAIN_STORY_QUEST_ID)).toBe('in_progress');
    expect(createdSkipped.pinnedQuestId).toBe(STARTER_MAIN_STORY_QUEST_ID);
  });

  it('runs the full 5-Chapter Era 1 Main Story (Bram -> Elara -> Skilling Masters -> Orin Forge +1 -> Briarwood -> Goblin Outpost -> Moonlit Crypt PQ -> 1st Job handoff)', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.1);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('CampaignHero', 'knight', (m) => msgs.push(m), {
      startOnTutorial: true,
      skipTutorial: true
    });
    hero.gold = 2000;
    hero.inventory.push(createItemInstance('starlight_stone', { id: generateId(), quantity: 10 }));

    let t = 2000;
    const talkTo = (npcId: string, action: 'accept_quest' | 'advance_quest', questId: string, zoneId: string) => {
      const bp = OVERWORLD_BLUEPRINTS[zoneId] ?? INTERIOR_BLUEPRINTS[zoneId];
      const npc = bp.map.npcs.find((n) => n.id === npcId)!;
      expect(npc, `Missing NPC ${npcId} in ${zoneId}`).toBeTruthy();
      hero.zoneId = zoneId;
      hero.x = npc.x;
      hero.y = npc.y + 1;
      t += 100;
      world.handleMessage(hero.id, { type: 'quest_dialogue_action', npcId, action, questId }, t);
    };

    // === CHAPTER 1: Welcome to Valenhold (Bram -> Royal Bank -> Grand Exchange -> Orin's Smithy -> Slimes -> Elara) ===
    talkTo('npc_merchant', 'advance_quest', 'quest_msq_01_valenhold_call', 'valenhold');
    expect(getQuestProgress(hero, 'quest_msq_01_valenhold_call').stage).toBe(1);

    // Meet Vaultkeeper Cedric inside Valenhold Royal Bank
    talkTo('npc_banker', 'advance_quest', 'quest_msq_01_valenhold_call', 'valenhold_bank');
    expect(getQuestProgress(hero, 'quest_msq_01_valenhold_call').stage).toBe(2);

    // Meet Clerk Aurelia at the Grand Exchange
    talkTo('npc_exchange', 'advance_quest', 'quest_msq_01_valenhold_call', 'valenhold');
    expect(getQuestProgress(hero, 'quest_msq_01_valenhold_call').stage).toBe(3);

    // Meet Orin inside Orin's Smithy -> tutorial-skipper still carrying starter stick receives starter Copper + Oak to forge Bronze weapon!
    talkTo('npc_blacksmith', 'advance_quest', 'quest_msq_01_valenhold_call', 'valenhold_forge');
    expect(getQuestProgress(hero, 'quest_msq_01_valenhold_call').stage).toBe(4);
    expect(getOwnedQuestOrBagItemCount(hero, 'copper_ore')).toBeGreaterThanOrEqual(4);
    expect(getOwnedQuestOrBagItemCount(hero, 'oak_log')).toBeGreaterThanOrEqual(2);

    // Slay 15 Emerald Slimes in meadows & gather 6 Meadow Slime Cores
    for (let i = 0; i < 15; i++) {
      applyQuestEvent(hero, { kind: 'monster_kill', monsterTemplateId: 'emerald_slime', zoneId: 'meadows' });
    }
    expect(getQuestProgress(hero, 'quest_msq_01_valenhold_call').stage).toBe(5);
    hero.questItems = [
      ...(hero.questItems ?? []),
      {
        id: 'quest_meadow_slime_gel',
        templateId: 'quest_meadow_slime_gel',
        questId: 'quest_msq_01_valenhold_call',
        name: 'Meadow Slime Core',
        description: 'Core',
        icon: 'slime_gel',
        quantity: 6
      }
    ];

    talkTo('npc_healer', 'advance_quest', 'quest_msq_01_valenhold_call', 'valenhold');
    expect(getQuestStatus(hero, 'quest_msq_01_valenhold_call')).toBe('completed');
    expect(hero.inventory.some((i) => i.templateId === 'traveler_cloak')).toBe(true);
    // Auto-pins Chapter 2!
    expect(hero.pinnedQuestId).toBe('quest_msq_02_tools_of_trade');
    expect(getNextMainStoryQuest(hero)?.id).toBe('quest_msq_02_tools_of_trade');

    // === CHAPTER 2: Tools of the Realm (Hands-on Boathouse, Fishing, Woodcutting & Mining Investigation) ===
    hero.level = Math.max(hero.level, 2);
    talkTo('npc_healer', 'accept_quest', 'quest_msq_02_tools_of_trade', 'valenhold');
    expect(getQuestStatus(hero, 'quest_msq_02_tools_of_trade')).toBe('in_progress');
    // 1. Barnaby on Mirrorlake Pier -> sends hero into Barnaby's Boathouse to meet Dockhand Finn
    talkTo('npc_angler', 'advance_quest', 'quest_msq_02_tools_of_trade', 'mirrorlake');
    // 2. Dockhand Finn inside Barnaby's Boathouse -> clips Barnaby's Driftwood Rod onto Tool Belt!
    talkTo('npc_finn_boathouse', 'advance_quest', 'quest_msq_02_tools_of_trade', 'mirrorlake_boathouse');
    expect(hero.toolBelt?.fish_rod?.templateId).toBe('barnaby_driftwood_rod');
    // 3. Catch 1 live fish off Mirrorlake Pier -> report back to Barnaby
    applyQuestEvent(hero, { kind: 'fish_caught', fishTemplateId: 'raw_perch', zoneId: 'mirrorlake' });
    talkTo('npc_angler', 'advance_quest', 'quest_msq_02_tools_of_trade', 'mirrorlake');
    // 4. Forester Rowan in Whisperwood -> clips Rowan's Field Hatchet -> chop 2 Oak Logs -> report back
    talkTo('npc_woodsman', 'advance_quest', 'quest_msq_02_tools_of_trade', 'whisperwood');
    expect(hero.toolBelt?.axe?.templateId).toBe('rowan_field_hatchet');
    applyQuestEvent(hero, { kind: 'tree_chopped', logTemplateId: 'oak_log', zoneId: 'whisperwood' });
    applyQuestEvent(hero, { kind: 'tree_chopped', logTemplateId: 'oak_log', zoneId: 'whisperwood' });
    talkTo('npc_woodsman', 'advance_quest', 'quest_msq_02_tools_of_trade', 'whisperwood');
    // 5. Master Miner Torin in Ironpeak Quarry -> clips Torin's Prospector Pick -> mine 2 Copper Ore -> receive Ore Sample
    talkTo('npc_miner', 'advance_quest', 'quest_msq_02_tools_of_trade', 'ironpeak');
    expect(hero.toolBelt?.pickaxe?.templateId).toBe('torin_prospector_pick');
    applyQuestEvent(hero, { kind: 'ore_mined', oreTemplateId: 'copper_ore', zoneId: 'ironpeak' });
    applyQuestEvent(hero, { kind: 'ore_mined', oreTemplateId: 'copper_ore', zoneId: 'ironpeak' });
    talkTo('npc_miner', 'advance_quest', 'quest_msq_02_tools_of_trade', 'ironpeak');
    expect(getOwnedQuestOrBagItemCount(hero, 'quest_quarry_sample')).toBe(1);
    // 6. Test the violet-veined ore in Orin's Furnace -> completes Ch. 2 & auto-pins Ch. 3!
    talkTo('npc_blacksmith', 'advance_quest', 'quest_msq_02_tools_of_trade', 'valenhold_forge');
    expect(getQuestStatus(hero, 'quest_msq_02_tools_of_trade')).toBe('completed');
    expect(hero.pinnedQuestId).toBe('quest_msq_03_forge_and_fang');

    // === CHAPTER 3: Tempered Steel & Briar Fangs (now unlocks earlier at Lv. 6 to close the Era 1 progression lull!) ===
    hero.level = Math.max(hero.level, 6);
    talkTo('npc_blacksmith', 'accept_quest', 'quest_msq_03_forge_and_fang', 'valenhold_forge');
    expect(getQuestProgress(hero, 'quest_msq_03_forge_and_fang').stage).toBe(0);

    // Upgrade equipped weapon at Orin's Forge -> advances stage 0 ('temper_gear') to stage 1 ('enter_briarwood')!
    const weaponId = hero.equipment.weapon!.id;
    t += 100;
    world.handleMessage(hero.id, { type: 'upgrade_item', itemId: weaponId, useSafeCharm: false }, t);
    expect(hero.equipment.weapon!.upgradeLevel).toBe(1);
    expect(getQuestProgress(hero, 'quest_msq_03_forge_and_fang').stage).toBe(1);

    // Enter Briarwood Thicket & defeat 25 monsters
    applyQuestEvent(hero, { kind: 'zone_entered', zoneId: 'briarwood_thicket' });
    expect(getQuestProgress(hero, 'quest_msq_03_forge_and_fang').stage).toBe(2);
    for (let i = 0; i < 25; i++) {
      applyQuestEvent(hero, { kind: 'monster_kill', monsterTemplateId: 'timber_wolf', zoneId: 'briarwood_thicket' });
    }
    expect(getQuestProgress(hero, 'quest_msq_03_forge_and_fang').stage).toBe(3);

    talkTo('npc_slayer', 'advance_quest', 'quest_msq_03_forge_and_fang', 'valenhold');
    expect(getQuestStatus(hero, 'quest_msq_03_forge_and_fang')).toBe('completed');
    // Ch. 3 (Lv.8) hands off to Ch. 4: First Job Trial (Lv.8) before Era 2 Lv.20!
    expect(hero.pinnedQuestId).toBe('quest_first_job_trial');

    // === CHAPTER 5 (Era 2 Opening): Breaking the Goblin Warband ===
    hero.level = Math.max(hero.level, 20);
    talkTo('npc_slayer', 'accept_quest', 'quest_msq_04_goblin_front', 'valenhold');
    for (let i = 0; i < 35; i++) {
      applyQuestEvent(hero, { kind: 'monster_kill', monsterTemplateId: 'goblin_raider', zoneId: 'goblin_outpost' });
    }
    expect(getQuestProgress(hero, 'quest_msq_04_goblin_front').stage).toBe(1);
    hero.questItems = [
      ...(hero.questItems ?? []),
      {
        id: 'quest_stolen_supply_crate',
        templateId: 'quest_stolen_supply_crate',
        questId: 'quest_msq_04_goblin_front',
        name: 'Valenhold Supply Crate',
        description: 'Crate',
        icon: 'log',
        quantity: 6
      }
    ];
    talkTo('npc_merchant', 'advance_quest', 'quest_msq_04_goblin_front', 'valenhold');
    expect(getQuestStatus(hero, 'quest_msq_04_goblin_front')).toBe('completed');
    expect(hero.pinnedQuestId).toBe('quest_msq_05_crypt_expedition');

    // === CHAPTER 6 (Era 2 Finale): Trial of the Sunken Sanctum (Lv.28 -> Ch. 7 Lv.60) ===
    hero.level = Math.max(hero.level, 28);
    talkTo('npc_pq', 'accept_quest', 'quest_msq_05_crypt_expedition', 'valenhold');
    for (let i = 0; i < 30; i++) {
      applyQuestEvent(hero, { kind: 'monster_kill', monsterTemplateId: 'skeleton_swordsman', zoneId: 'sunken_catacombs' });
    }
    expect(getQuestProgress(hero, 'quest_msq_05_crypt_expedition').stage).toBe(1);

    // Wrong PQ does not complete Sunken Sanctum objective; right PQ ('sunken_sanctum') advances to stage 2!
    applyQuestEvent(hero, { kind: 'pq_completed', pqId: 'sunlit_temple' });
    expect(getQuestProgress(hero, 'quest_msq_05_crypt_expedition').stage).toBe(1);
    applyQuestEvent(hero, { kind: 'pq_completed', pqId: 'sunken_sanctum' });
    expect(getQuestProgress(hero, 'quest_msq_05_crypt_expedition').stage).toBe(2);

    talkTo('npc_pq', 'advance_quest', 'quest_msq_05_crypt_expedition', 'valenhold');
    expect(getQuestStatus(hero, 'quest_msq_05_crypt_expedition')).toBe('completed');
    expect(hero.inventory.some((i) => i.templateId === 'pq_guardian_ring')).toBe(true);
    // Hands off cleanly forward to Era 3 Ch. 6.5 (March of the Ashen Vanguard, never backwards to Lv.8 First Job Trial!)
    expect(hero.pinnedQuestId).toBe('quest_msq_ashen_vanguard');
  });

  it('tracks high-kill MMO grinding side quests (25-60 kills) hosted on Town Quest Boards and pays out full hunting rewards', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.1);
    const hero = await world.addPlayer('GrindHero', 'ranger', () => {});

    const board = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'board_valenhold')!;
    hero.x = board.x;
    hero.y = board.y + 1;

    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'board_valenhold', action: 'accept_quest', questId: 'quest_side_meadow_slime_cull' },
      1000
    );
    expect(getQuestStatus(hero, 'quest_side_meadow_slime_cull')).toBe('in_progress');
    expect(QUEST_DEFINITIONS.quest_side_meadow_slime_cull.isGrindHunt).toBe(true);

    // 24 kills keeps stage 0 active
    for (let i = 0; i < 24; i++) {
      applyQuestEvent(hero, { kind: 'monster_kill', monsterTemplateId: 'emerald_slime', zoneId: 'meadows' });
    }
    expect(getQuestProgress(hero, 'quest_side_meadow_slime_cull').stage).toBe(0);
    expect(getQuestProgress(hero, 'quest_side_meadow_slime_cull').counters?.cull_20_slimes).toBe(24);

    // 25th kill advances to turn-in stage
    applyQuestEvent(hero, { kind: 'monster_kill', monsterTemplateId: 'emerald_slime', zoneId: 'meadows' });
    expect(getQuestProgress(hero, 'quest_side_meadow_slime_cull').stage).toBe(1);

    const goldBefore = hero.gold;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'board_valenhold', action: 'advance_quest', questId: 'quest_side_meadow_slime_cull' },
      1200
    );
    expect(getQuestStatus(hero, 'quest_side_meadow_slime_cull')).toBe('completed');
    expect(hero.gold).toBe(goldBefore + (QUEST_DEFINITIONS.quest_side_meadow_slime_cull.rewards.gold ?? 0));
  });

  it('prioritizes Main Story markers on NPCs and Hunt Bounty markers on Town Quest Boards in getNpcQuestMarkerDetail', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.1);
    const hero = await world.addPlayer('MarkerHero', 'knight', () => {}, {
      startOnTutorial: true,
      skipTutorial: true
    });

    // Bram has Ch. 1 Main Story turnin (stage 0 talk) -> Main Story turnin!
    expect(getNpcQuestMarkerDetail(hero, 'npc_merchant')).toEqual({
      kind: 'turnin',
      storyLine: 'main',
      questId: 'quest_msq_01_valenhold_call'
    });

    // Valenhold Quest Board carries the standing Lv.1 Hunt: Slime Tide Cleanup -> 'hunt' available!
    expect(getNpcQuestMarkerDetail(hero, 'board_valenhold')).toEqual({
      kind: 'available',
      storyLine: 'hunt',
      questId: 'quest_side_meadow_slime_cull'
    });

    // Once Ch. 1 advances past Bram to slimes, Bram is clean (no hunt clutter on NPCs!)
    const bram = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'npc_merchant')!;
    hero.x = bram.x;
    hero.y = bram.y + 1;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_merchant', action: 'advance_quest', questId: 'quest_msq_01_valenhold_call' },
      1000
    );
    expect(getNpcQuestMarkerDetail(hero, 'npc_merchant')).toEqual({
      kind: 'available',
      storyLine: 'side',
      questId: 'quest_herbalist_mortar'
    });

    // Old Barnaby offers standard side skilling quest Line & Lure -> 'side' available!
    expect(getNpcQuestMarkerDetail(hero, 'npc_angler')).toEqual({
      kind: 'available',
      storyLine: 'side',
      questId: 'quest_line_and_lure'
    });
  });
});
