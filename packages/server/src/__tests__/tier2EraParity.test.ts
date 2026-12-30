import { describe, expect, it } from 'vitest';
import {
  ALL_ARTISAN_RECIPES,
  BOSS_CORE_TEMPLATE_IDS,
  ITEM_TEMPLATES,
  MONSTER_TEMPLATES,
  NPC_CHARACTER_SCRIPTS,
  OVERWORLD_BLUEPRINTS,
  QUEST_CONVERSATION_SCRIPTS,
  QUEST_DEFINITIONS,
  SMITHING_RECIPES,
  TOWN_BOARD_LIST,
  TOWN_QUEST_BOARDS,
  ZONE_DIARIES,
  ZONE_METADATA,
  getSmithingRecipeStationReq,
  getWorldPropCollider,
  getZoneWorldProps,
  isTileWalkable
} from '@lutik/shared';

const ERA_2_TO_7_ZONES = [
  'goblin_outpost',
  'sunken_catacombs',
  'ruins',
  'ashen_citadel',
  'sunscorched_dunes',
  'mirage_canyon',
  'frostpeak_summit',
  'glacier_ridge',
  'starlight_cove',
  'obsidian_caldera',
  'caldera_core'
] as const;

describe('Tier 2 Era 2-7 World Parity & Content Depth', () => {
  it('populates worldProps across all 11 Era 2-7 zones without overlapping spawns, portals, NPCs, or resource nodes', () => {
    for (const zoneId of ERA_2_TO_7_ZONES) {
      const bp = OVERWORLD_BLUEPRINTS[zoneId];
      expect(bp, `missing blueprint ${zoneId}`).toBeDefined();
      const map = bp.map;
      const props = getZoneWorldProps(zoneId);
      expect(props && props.length >= 6, `expected >= 6 props in ${zoneId}`).toBe(true);

      for (const prop of props!) {
        const cx = Math.floor(prop.x);
        const cy = Math.floor(prop.y);
        expect(cx >= 1 && cx < map.width - 1, `${zoneId} prop ${prop.kind} x out of bounds`).toBe(true);
        expect(cy >= 1 && cy < map.height - 1, `${zoneId} prop ${prop.kind} y out of bounds`).toBe(true);
        expect(isTileWalkable(map, cx, cy), `${zoneId} prop ${prop.kind} at (${prop.x},${prop.y}) not on walkable tile`).toBe(true);

        const col = getWorldPropCollider(prop);
        if (!col) continue;
        expect(
          Math.hypot(prop.x - map.spawnX, prop.y - map.spawnY) >= 2.0,
          `${zoneId} collider ${prop.kind} too close to spawn`
        ).toBe(true);
        for (const portal of map.portals) {
          expect(
            Math.hypot(prop.x - portal.x, prop.y - portal.y) >= 2.0,
            `${zoneId} collider ${prop.kind} too close to portal ${portal.id}`
          ).toBe(true);
        }
        for (const npc of map.npcs) {
          expect(
            Math.hypot(prop.x - npc.x, prop.y - npc.y) >= 1.5,
            `${zoneId} collider ${prop.kind} too close to NPC ${npc.id}`
          ).toBe(true);
        }
        for (const node of map.resourceNodes ?? []) {
          expect(
            Math.hypot(prop.x - node.x, prop.y - node.y) >= 1.5,
            `${zoneId} collider ${prop.kind} too close to node ${node.id}`
          ).toBe(true);
        }
      }
    }
  });

  it('adds living NPCs and Quest Boards in Era 2 (Goblin Outpost), Era 3 (Ashen Ruins), and Era 7 (Obsidian Caldera)', () => {
    const expectedNpcs: Array<{ zoneId: string; npcId: string }> = [
      { zoneId: 'goblin_outpost', npcId: 'npc_dren' },
      { zoneId: 'ruins', npcId: 'npc_kaelen' },
      { zoneId: 'obsidian_caldera', npcId: 'npc_ash_watcher' }
    ];

    for (const { zoneId, npcId } of expectedNpcs) {
      const map = OVERWORLD_BLUEPRINTS[zoneId].map;
      const npc = map.npcs.find((n) => n.id === npcId);
      expect(npc, `${npcId} missing from ${zoneId} map`).toBeDefined();
      expect(isTileWalkable(map, Math.floor(npc!.x), Math.floor(npc!.y))).toBe(true);
      expect(ZONE_METADATA[zoneId].npcs.some((n) => n.id === npcId)).toBe(true);
      expect(NPC_CHARACTER_SCRIPTS[npcId]).toBeDefined();
      expect(NPC_CHARACTER_SCRIPTS[npcId].firstMeeting[0].replies?.length ?? 0).toBeGreaterThanOrEqual(2);
    }

    expect(TOWN_QUEST_BOARDS.board_goblin_outpost).toBeDefined();
    expect(TOWN_QUEST_BOARDS.board_ruins).toBeDefined();
    expect(TOWN_BOARD_LIST.length).toBe(8);
    expect(OVERWORLD_BLUEPRINTS.goblin_outpost.map.npcs.some((n) => n.id === 'board_goblin_outpost')).toBe(true);
    expect(OVERWORLD_BLUEPRINTS.ruins.map.npcs.some((n) => n.id === 'board_ruins')).toBe(true);
  });

  it('upgrades formerly sparse Era 2-5 zones to at least 3 resource nodes each', () => {
    for (const zoneId of ['sunken_catacombs', 'ashen_citadel', 'mirage_canyon', 'glacier_ridge'] as const) {
      const map = OVERWORLD_BLUEPRINTS[zoneId].map;
      const nodes = map.resourceNodes ?? [];
      expect(nodes.length, `expected >= 3 nodes in ${zoneId}`).toBeGreaterThanOrEqual(3);
      for (const node of nodes) {
        expect(
          isTileWalkable(map, Math.floor(node.x), Math.floor(node.y)),
          `${zoneId} node ${node.id} not walkable`
        ).toBe(true);
      }
    }
  });

  it('wires Era 2/3 Zone Diaries, fixes late-era diary level gates, and aligns Heartland diary to Era 1', () => {
    const byId = new Map(ZONE_DIARIES.map((d) => [d.id, d]));

    const heartland = byId.get('diary_heartland')!;
    expect(heartland.tasks.find((t) => t.id === 'hl_level')?.goal).toBe(12);
    expect(heartland.tasks.some((t) => t.label.toLowerCase().includes('goblin'))).toBe(false);

    const catacombs = byId.get('diary_catacombs');
    expect(catacombs).toBeDefined();
    expect(catacombs!.tasks.find((t) => t.id === 'cat_level')?.goal).toBe(26);
    expect(catacombs!.rewardCapeTemplateId).toBe('catacombs_diary_cape');
    expect(ITEM_TEMPLATES.catacombs_diary_cape).toBeDefined();

    const citadel = byId.get('diary_citadel');
    expect(citadel).toBeDefined();
    expect(citadel!.tasks.find((t) => t.id === 'cit_level')?.goal).toBe(46);
    expect(citadel!.rewardCapeTemplateId).toBe('citadel_diary_cape');
    expect(ITEM_TEMPLATES.citadel_diary_cape).toBeDefined();

    const dunes = byId.get('diary_dunes')!;
    expect(dunes.tasks.find((t) => t.id === 'dn_level')?.goal).toBe(65);
    expect(dunes.perkLabel).toContain('+15%');

    const frostpeak = byId.get('diary_frostpeak')!;
    expect(frostpeak.tasks.find((t) => t.id === 'fp_level')?.goal).toBe(85);

    const caldera = byId.get('diary_caldera')!;
    expect(caldera.tasks.find((t) => t.id === 'cal_level')?.goal).toBe(125);
    expect(caldera.tasks.some((t) => t.label.toLowerCase().includes('2nd job'))).toBe(true);
  });

  it('generalizes Boss-Core Masterworks across Era 1, Era 2, and Era 3 at the Tier 3 Master Foundry', () => {
    expect(BOSS_CORE_TEMPLATE_IDS.has('blightwood_heartcore')).toBe(true);
    expect(BOSS_CORE_TEMPLATE_IDS.has('archlich_phylactery_core')).toBe(true);
    expect(BOSS_CORE_TEMPLATE_IDS.has('ashen_titan_core')).toBe(true);

    expect(MONSTER_TEMPLATES.crypt_warden_boss.drops.some((d) => d.templateId === 'archlich_phylactery_core')).toBe(true);
    expect(MONSTER_TEMPLATES.abyssal_archlich_boss.drops.some((d) => d.templateId === 'archlich_phylactery_core')).toBe(true);
    expect(MONSTER_TEMPLATES.wb_ember_titan.drops.some((d) => d.templateId === 'ashen_titan_core')).toBe(true);

    const expectedMasterworkRecipes = [
      'smith_phylactery_greatsword',
      'smith_phylactery_warbow',
      'smith_phylactery_runestaff',
      'smith_ashen_sovereign_blade',
      'smith_ashen_sovereign_bow',
      'smith_ashen_sovereign_staff'
    ];
    for (const recipeId of expectedMasterworkRecipes) {
      const recipe = ALL_ARTISAN_RECIPES.find((r) => r.id === recipeId);
      expect(recipe, `missing recipe ${recipeId}`).toBeDefined();
      expect(ITEM_TEMPLATES[recipe!.outputTemplateId]).toBeDefined();
      const smithRec = SMITHING_RECIPES.find((r) => r.id === recipeId);
      if (smithRec) {
        expect(getSmithingRecipeStationReq(smithRec).minTier).toBe(3);
      }
    }
  });

  it('bridges MSQ Era 3 cleanly and equips Ch. 6.5–10 with multi-choice interactive dialogues', () => {
    const ch6 = QUEST_DEFINITIONS.quest_msq_05_crypt_expedition;
    const vanguard = QUEST_DEFINITIONS.quest_msq_ashen_vanguard;
    expect(vanguard).toBeDefined();
    expect(ch6.nextQuestId).toBe('quest_msq_ashen_vanguard');
    expect(vanguard.nextQuestId).toBe('quest_sands_of_compass');
    expect(vanguard.startNpcId).toBe('npc_kaelen');

    const interactiveScriptKeys = [
      'accept:quest_msq_ashen_vanguard',
      'stage:quest_msq_ashen_vanguard:report_kaelen_vanguard',
      'stage:quest_sands_of_compass:meet_zahra',
      'stage:quest_sands_of_compass:return_zahra',
      'accept:quest_crown_of_frostpeak',
      'stage:quest_crown_of_frostpeak:meet_eirik',
      'stage:quest_crown_of_frostpeak:return_eirik',
      'accept:quest_caldera_reckoning',
      'stage:quest_caldera_reckoning:return_vex_caldera',
      'accept:quest_ignis_reckoning',
      'stage:quest_ignis_reckoning:return_lyra_caldera'
    ];

    for (const key of interactiveScriptKeys) {
      const beats = QUEST_CONVERSATION_SCRIPTS[key];
      expect(beats, `missing dialogue script ${key}`).toBeDefined();
      const hasMultiChoice = beats!.some((b) => (b.replies?.length ?? 0) >= 2);
      expect(hasMultiChoice, `expected >= 2 player reply choices in ${key}`).toBe(true);
    }
  });
});
