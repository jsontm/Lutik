import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ALL_ARTISAN_RECIPES,
  COOKING_RECIPES,
  createItemInstance,
  FARM_PLOT_CATALOG,
  FLETCHING_RECIPES,
  GameWorld,
  getResourcePouchKindForTemplate,
  getZoneWorldProps,
  HERBLORE_RECIPES,
  INTERIOR_BLUEPRINTS,
  isBoxWalkable,
  isTileWalkable,
  ITEM_TEMPLATES,
  LAIR_BLUEPRINTS,
  MemoryCharacterStore,
  MINING_ORE_TIERS,
  MONSTER_TEMPLATES,
  NPC_CHARACTER_SCRIPTS,
  OVERWORLD_BLUEPRINTS,
  QUEST_CONVERSATION_SCRIPTS,
  QUEST_LIST,
  RANCH_PEN_CATALOG,
  RUNE_IMBUE_DEFS,
  RUNECRAFTING_RECIPES,
  SLAYER_TASK_POOL,
  SMITHING_RECIPES,
  WAYFARING_OBSTACLES,
  WOODCUTTING_TREE_TIERS,
  ZONE_METADATA,
  type ServerMessage
} from '@lutik/shared';

const NEW_ERA1_STORY_IDS = [
  'quest_e1_ch1_landfall_bell',
  'quest_e1_ch2_first_charter',
  'quest_e1_ch4_briar_reckoning',
  'quest_e1_ch5_blighted_root',
  'quest_e1_ch7_road_south'
] as const;

const NEW_ERA1_COOKING_IDS = [
  'cook_golden_flatbread',
  'cook_pine_smoked_perch',
  'cook_sunberry_galette',
  'cook_honey_milk_custard',
  'cook_heartland_egg_skillet',
  'cook_trout_pie',
  'cook_briar_spiced_stew',
  'cook_valenhold_banquet_loaf'
] as const;

const NEW_ERA1_HERBLORE_IDS = [
  'brew_swiftfoot_tonic',
  'brew_stonehide_brew',
  'brew_scholars_tea',
  'brew_anointed_briar_oil',
  'brew_heartland_gather_draught'
] as const;

const NEW_ERA1_IMBUE_IDS = [
  'craft_hearth_spark_imbue',
  'craft_wayfarer_gale_imbue',
  'craft_starloom_ward_imbue'
] as const;

describe('Era 1 Narrative Bible, 7-Chapter Starloom Storyline & Skilling Depth Overhaul', () => {
  const allBlueprints = [
    ...Object.values(OVERWORLD_BLUEPRINTS),
    ...Object.values(LAIR_BLUEPRINTS),
    ...Object.values(INTERIOR_BLUEPRINTS)
  ];

  const allNpcIds = new Set<string>();
  for (const bp of allBlueprints) {
    for (const npc of bp.map.npcs) allNpcIds.add(npc.id);
  }

  it('ships docs/NARRATIVE_BIBLE.md, places Vesper cleanly in Valenhold Library, and disambiguates Chef Aldric', () => {
    const biblePath = path.resolve(process.cwd(), 'docs/NARRATIVE_BIBLE.md');
    expect(fs.existsSync(biblePath), 'docs/NARRATIVE_BIBLE.md must exist').toBe(true);
    const bible = fs.readFileSync(biblePath, 'utf8');
    for (const token of [
      'Starloom',
      'Vesper',
      'Hollow Weaver',
      'The Silenced Bell',
      'The Broken Crypt Seal',
      'Cinders of the First Foundry',
      'The Sunfire Compass',
      'The Frozen Harmonic',
      'The Astral Astrolabe',
      'The Sovereign Rift',
      'Beneath the Loom',
      "The Founders' Skybridge",
      'Reweaving the Starloom'
    ]) {
      expect(bible).toContain(token);
    }

    const libraryBp = INTERIOR_BLUEPRINTS.valenhold_library;
    const vesper = libraryBp.map.npcs.find((n) => n.id === 'npc_vesper_cartographer');
    expect(vesper, 'Vesper must exist in valenhold_library').toBeDefined();
    expect(isTileWalkable(libraryBp.map, vesper!.x, vesper!.y)).toBe(true);
    for (const prop of getZoneWorldProps('valenhold_library') ?? []) {
      expect(Math.hypot(prop.x - vesper!.x, prop.y - vesper!.y)).toBeGreaterThanOrEqual(1.2);
    }
    expect(ZONE_METADATA.valenhold_library.npcs.some((n) => n.id === 'npc_vesper_cartographer')).toBe(true);
    const vesperScript = NPC_CHARACTER_SCRIPTS.npc_vesper_cartographer;
    expect(vesperScript, 'NPC_CHARACTER_SCRIPTS.npc_vesper_cartographer').toBeDefined();
    expect(vesperScript!.firstMeeting[0]?.replies?.length ?? 0).toBeGreaterThanOrEqual(2);
    expect(vesperScript!.casualChat.length).toBeGreaterThanOrEqual(1);

    // Chef Aldric disambiguated cleanly without breaking NPC id
    const hallNpc = INTERIOR_BLUEPRINTS.valenhold_hall.map.npcs.find((n) => n.id === 'npc_tavern_chef_garrick');
    expect(hallNpc?.name).toBe('Chef Aldric');
    const hallMeta = ZONE_METADATA.valenhold_hall.npcs.find((n) => n.id === 'npc_tavern_chef_garrick');
    expect(hallMeta?.name).toBe('Chef Aldric');
  });

  it('weaves all 5 new Era 1 Starloom Main Story chapters with valid NPCs, complete dialogues, and live progression', async () => {
    for (const qId of NEW_ERA1_STORY_IDS) {
      const q = QUEST_LIST.find((x) => x.id === qId);
      expect(q, `Missing quest ${qId}`).toBeDefined();
      expect(q!.category).toBe('story');
      expect(allNpcIds.has(q!.startNpcId), `Unknown startNpcId ${q!.startNpcId} for ${qId}`).toBe(true);
      expect(QUEST_CONVERSATION_SCRIPTS[`accept:${qId}`], `Missing accept dialogue for ${qId}`).toBeDefined();
      for (const st of q!.stages) {
        if (st.objective.kind === 'talk_npc' || st.objective.kind === 'deliver_item') {
          expect(allNpcIds.has(st.objective.npcId), `Unknown npc ${st.objective.npcId} in ${qId}:${st.id}`).toBe(true);
          expect(
            QUEST_CONVERSATION_SCRIPTS[`stage:${qId}:${st.id}`],
            `Missing stage dialogue for ${qId}:${st.id}`
          ).toBeDefined();
        }
      }
    }

    // Verify Chapter 1 (Landfall Bell) live progression in GameWorld: Barnaby -> Finn (Boathouse) -> Lyra
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('LyraScout', 'ranger', (m) => msgs.push(m), { skipTutorial: true });
    const toMirrorlake = OVERWORLD_BLUEPRINTS.valenhold.map.portals.find((p) => p.id === 'portal_to_mirrorlake')!;
    const barnaby = OVERWORLD_BLUEPRINTS.mirrorlake.map.npcs.find((n) => n.id === 'npc_angler')!;
    const toBoathouse = OVERWORLD_BLUEPRINTS.mirrorlake.map.portals.find((p) => p.targetZoneId === 'mirrorlake_boathouse')!;
    const finn = INTERIOR_BLUEPRINTS.mirrorlake_boathouse.map.npcs.find((n) => n.id === 'npc_finn_boathouse')!;
    const exitBoathouse = INTERIOR_BLUEPRINTS.mirrorlake_boathouse.map.portals.find((p) => p.targetZoneId === 'mirrorlake')!;
    const toValenhold = OVERWORLD_BLUEPRINTS.mirrorlake.map.portals.find((p) => p.targetZoneId === 'valenhold')!;
    const lyra = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'npc_pq')!;

    hero.x = toMirrorlake.x;
    hero.y = toMirrorlake.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: toMirrorlake.id }, 500);
    hero.x = barnaby.x;
    hero.y = barnaby.y + 1;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: barnaby.id, action: 'accept_quest', questId: 'quest_e1_ch1_landfall_bell' },
      1000
    );
    expect(hero.quests?.quest_e1_ch1_landfall_bell?.status).toBe('in_progress');

    hero.x = toBoathouse.x;
    hero.y = toBoathouse.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: toBoathouse.id }, 1500);
    hero.x = finn.x;
    hero.y = finn.y + 1;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: finn.id, action: 'advance_quest', questId: 'quest_e1_ch1_landfall_bell' },
      2000
    );
    expect(hero.quests?.quest_e1_ch1_landfall_bell?.stage).toBe(1);

    hero.x = exitBoathouse.x;
    hero.y = exitBoathouse.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: exitBoathouse.id }, 2500);
    hero.x = toValenhold.x;
    hero.y = toValenhold.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: toValenhold.id }, 2800);
    hero.x = lyra.x;
    hero.y = lyra.y + 1;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: lyra.id, action: 'advance_quest', questId: 'quest_e1_ch1_landfall_bell' },
      3000
    );
    expect(hero.quests?.quest_e1_ch1_landfall_bell?.status).toBe('completed');
  });

  it('adds Lv.6 Heartland Pine & Tin-Silver tiers, pouch support, Lv.6 recipes, and Bird’s Nest / Cracked Geode rare procs', async () => {
    expect(WOODCUTTING_TREE_TIERS.pine_tree.reqLevel).toBe(6);
    expect(WOODCUTTING_TREE_TIERS.pine_tree.logTemplateId).toBe('pine_log');
    expect(MINING_ORE_TIERS.silver_vein.reqLevel).toBe(6);
    expect(MINING_ORE_TIERS.silver_vein.oreTemplateId).toBe('quarry_tin_ore');
    expect(getResourcePouchKindForTemplate('pine_log')).toBe('log');
    expect(getResourcePouchKindForTemplate('quarry_tin_ore')).toBe('ore');

    expect(SMITHING_RECIPES.some((r) => r.id === 'smelt_tin_bronze_bar' && r.reqLevel === 6)).toBe(true);
    expect(SMITHING_RECIPES.some((r) => r.id === 'forge_tin_riveted_buckler' && r.reqLevel === 6)).toBe(true);
    expect(FLETCHING_RECIPES.some((r) => r.id === 'fletch_pine_longbow' && r.reqLevel === 6)).toBe(true);
    expect(FLETCHING_RECIPES.some((r) => r.id === 'fletch_pine_arrows' && r.reqLevel === 6)).toBe(true);

    // Verify pine_tree and silver_vein nodes exist across Era 1 zones
    const pineNodes = allBlueprints.flatMap((bp) => (bp.map.resourceNodes ?? []).filter((n) => n.tierId === 'pine_tree'));
    const silverNodes = allBlueprints.flatMap((bp) => (bp.map.resourceNodes ?? []).filter((n) => n.tierId === 'silver_vein'));
    expect(pineNodes.length).toBeGreaterThanOrEqual(8);
    expect(silverNodes.length).toBeGreaterThanOrEqual(5);

    // Deterministic low-rng GameWorld check for Bird's Nest (woodcutting) & Cracked Geode (mining)
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.05);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('Forester', 'knight', (m) => msgs.push(m), { skipTutorial: true });
    hero.skills.woodcutting.level = 10;
    hero.skills.mining.level = 10;
    hero.inventory = [];
    hero.resourcePouches = {};
    hero.toolBelt = {
      axe: createItemInstance('iron_hatchet', { id: 'axe_1', quantity: 1 }),
      pickaxe: createItemInstance('bronze_pickaxe', { id: 'pick_1', quantity: 1 })
    };

    // Travel to meadows and fell a Lv.1 Oak Tree (maxHp: 1)
    const toMeadows = OVERWORLD_BLUEPRINTS.valenhold.map.portals.find((p) => p.id === 'portal_to_meadows')!;
    hero.x = toMeadows.x;
    hero.y = toMeadows.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: toMeadows.id }, 1000);
    const oakNode = OVERWORLD_BLUEPRINTS.meadows.map.resourceNodes!.find((n) => n.tierId === 'oak_tree')!;
    hero.x = oakNode.x;
    hero.y = oakNode.y + 1;
    let t = 5000;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: oakNode.id }, t);
    for (let step = 0; step < 180; step++) {
      t += 250;
      world.tick(t);
      if (msgs.some((m) => m.type === 'toast' && m.text.includes("BIRD'S NEST"))) break;
    }

    expect(
      msgs.some((m) => m.type === 'toast' && m.text.includes("BIRD'S NEST")),
      'Expected Bird’s Nest toast on low rng tree fell'
    ).toBe(true);
    expect(hero.inventory.some((it) => it.templateId === 'plume_feather')).toBe(true);

    // Return to Valenhold -> Whisperwood -> Highland Watch -> Ironpeak and mine a Lv.6 Tin-Silver Seam
    msgs.length = 0;
    const meadowsToTown = OVERWORLD_BLUEPRINTS.meadows.map.portals.find((p) => p.targetZoneId === 'valenhold')!;
    hero.x = meadowsToTown.x;
    hero.y = meadowsToTown.y;
    t += 500;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: meadowsToTown.id }, t);
    for (const [fromZone, portalId] of [
      ['valenhold', 'portal_to_whisperwood'],
      ['whisperwood', 'portal_whisperwood_highland'],
      ['highland_watch', 'portal_highland_ironpeak']
    ] as const) {
      const p = OVERWORLD_BLUEPRINTS[fromZone].map.portals.find((pt) => pt.id === portalId)!;
      hero.x = p.x;
      hero.y = p.y;
      t += 500;
      world.handleMessage(hero.id, { type: 'use_portal', portalId: p.id }, t);
    }
    const silverNode = OVERWORLD_BLUEPRINTS.ironpeak.map.resourceNodes!.find((n) => n.tierId === 'silver_vein')!;
    hero.x = silverNode.x;
    hero.y = silverNode.y + 1;
    t += 4000;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: silverNode.id }, t);
    for (let step = 0; step < 240; step++) {
      t += 250;
      world.tick(t);
      if (msgs.some((m) => m.type === 'toast' && m.text.includes('CRACKED GEODE'))) break;
    }

    expect(
      msgs.some((m) => m.type === 'toast' && m.text.includes('CRACKED GEODE')),
      'Expected Cracked Geode toast on low rng mining completion'
    ).toBe(true);
    expect(hero.inventory.some((it) => it.templateId === 'uncut_sapphire')).toBe(true);
  });

  it('registers all 8 Era 1 Cooking meals, 5 Herblore brews, and 3 Runecrafting gear imbues cleanly', () => {
    for (const id of NEW_ERA1_COOKING_IDS) {
      const rec = COOKING_RECIPES.find((r) => r.id === id);
      expect(rec, `Missing cooking recipe ${id}`).toBeDefined();
      const out = ITEM_TEMPLATES[rec!.outputTemplateId];
      expect(out?.foodBuff, `Cooking output ${rec!.outputTemplateId} should grant a foodBuff`).toBeDefined();
      for (const ing of rec!.ingredients) {
        expect(ITEM_TEMPLATES[ing.templateId], `Missing cooking ingredient ${ing.templateId}`).toBeDefined();
      }
    }

    for (const id of NEW_ERA1_HERBLORE_IDS) {
      const rec = HERBLORE_RECIPES.find((r) => r.id === id);
      expect(rec, `Missing herblore recipe ${id}`).toBeDefined();
      const out = ITEM_TEMPLATES[rec!.outputTemplateId];
      expect(out?.foodBuff, `Herblore output ${rec!.outputTemplateId} should grant a foodBuff`).toBeDefined();
      for (const ing of rec!.ingredients) {
        expect(ITEM_TEMPLATES[ing.templateId], `Missing herblore ingredient ${ing.templateId}`).toBeDefined();
      }
    }

    for (const id of NEW_ERA1_IMBUE_IDS) {
      const rec = RUNECRAFTING_RECIPES.find((r) => r.id === id);
      expect(rec, `Missing runecrafting imbue recipe ${id}`).toBeDefined();
      expect(ITEM_TEMPLATES[rec!.outputTemplateId], `Missing imbue item ${rec!.outputTemplateId}`).toBeDefined();
      expect(RUNE_IMBUE_DEFS[rec!.outputTemplateId], `Missing RUNE_IMBUE_DEFS ${rec!.outputTemplateId}`).toBeDefined();
    }

    for (const rid of ['smelt_tin_bronze_bar', 'forge_tin_riveted_buckler', 'fletch_pine_longbow', ...NEW_ERA1_IMBUE_IDS]) {
      expect(ALL_ARTISAN_RECIPES.some((r) => r.id === rid), `Missing ${rid} in ALL_ARTISAN_RECIPES`).toBe(true);
    }
  });

  it('places all new Field Stations, Farm Plots, Ranch Pens, Wayfaring Circuit/Shortcuts, and expands Era 1 Slayer to 13 tasks', async () => {
    const expectedStations: Array<[string, string, string]> = [
      ['whisperwood', 'cauldron_whisperwood', 'cauldron'],
      ['briarwood_thicket', 'cauldron_briarwood', 'cauldron'],
      ['frontier_outpost', 'cauldron_frontier_outpost', 'cauldron'],
      ['mirrorlake', 'altar_mirrorlake', 'rune_altar'],
      ['blightwood_glade', 'altar_blightwood', 'rune_altar'],
      ['bonechill_barrows', 'altar_bonechill', 'rune_altar']
    ];
    for (const [zoneId, nodeId, kind] of expectedStations) {
      const bp = OVERWORLD_BLUEPRINTS[zoneId];
      const node = bp.map.resourceNodes?.find((n) => n.id === nodeId && n.kind === kind);
      expect(node, `Missing ${kind} ${nodeId} in ${zoneId}`).toBeDefined();
      expect(isTileWalkable(bp.map, node!.x, node!.y)).toBe(true);
    }

    for (const plotId of ['farm_sunbrook_terrace', 'farm_mirrorlake_garden', 'farm_frontier_allotment']) {
      expect(FARM_PLOT_CATALOG[plotId]).toBeDefined();
    }
    for (const penId of ['ranch_sunbrook_coop', 'ranch_briarwood_glade', 'ranch_frontier_corral']) {
      expect(RANCH_PEN_CATALOG[penId]).toBeDefined();
    }

    for (const wfId of [
      'wayfare_mirrorlake_pier',
      'wayfare_ironpeak_handhold',
      'wayfare_whisper_1',
      'wayfare_whisper_2',
      'wayfare_whisper_3',
      'wayfare_briarwood_vine',
      'wayfare_timberlands_river'
    ]) {
      const obs = WAYFARING_OBSTACLES[wfId];
      expect(obs, `Missing Wayfaring obstacle ${wfId}`).toBeDefined();
      const bp = OVERWORLD_BLUEPRINTS[obs.zoneId];
      expect(isBoxWalkable(bp.map, obs.destX, obs.destY), `${wfId} dest walkable`).toBe(true);
    }

    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.99);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('CanopyRunner', 'ranger', (m) => msgs.push(m), { skipTutorial: true });
    hero.skills.wayfaring.level = 20;
    hero.zoneId = 'whisperwood';

    const posts = ['wayfare_whisper_1', 'wayfare_whisper_2', 'wayfare_whisper_3'] as const;
    for (let i = 0; i < posts.length; i++) {
      const node = OVERWORLD_BLUEPRINTS.whisperwood.map.resourceNodes!.find((n) => n.id === posts[i])!;
      hero.x = node.x;
      hero.y = node.y + 1;
      world.handleMessage(hero.id, { type: 'interact_node', nodeId: node.id }, 10_000 + i * 8_000);
      expect(hero.x).toBe(WAYFARING_OBSTACLES[posts[i]].destX);
      expect(hero.y).toBe(WAYFARING_OBSTACLES[posts[i]].destY);
    }
    expect(hero.wayfaringCircuitStep).toBe(0);
    expect(hero.inventory.some((it) => it.templateId === 'wayfarer_mark')).toBe(true);

    // Era 1 Slayer pool expanded from 7 -> 13 valid tasks
    const era1Slayer = SLAYER_TASK_POOL.filter((t) => t.minHeroLevel <= 20);
    expect(era1Slayer.length).toBe(13);
    const bpById = new Map(allBlueprints.map((bp) => [bp.map.id, bp]));
    for (const task of era1Slayer) {
      expect(MONSTER_TEMPLATES[task.monsterTemplateId], `Missing monster ${task.monsterTemplateId}`).toBeDefined();
      const bp = bpById.get(task.zoneId);
      expect(bp, `Missing zone ${task.zoneId} for Slayer task ${task.monsterTemplateId}`).toBeDefined();
      expect(
        bp!.spawns.some((s) => s.templateId === task.monsterTemplateId),
        `${task.monsterTemplateId} does not spawn in ${task.zoneId}`
      ).toBe(true);
    }
  });
});
