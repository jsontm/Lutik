import { describe, expect, it } from 'vitest';
import {
  buildNpcDialogue,
  buildQuestProgressConversation,
  FISHING_SPOT_TIERS,
  getZoneWorldProps,
  HERB_PATCH_TIERS,
  INTERIOR_BLUEPRINTS,
  LAIR_BLUEPRINTS,
  MINING_ORE_TIERS,
  MONSTER_TEMPLATES,
  OVERWORLD_BLUEPRINTS,
  QUEST_DEFINITIONS,
  RUNE_ESSENCE_TIERS,
  TOWN_BOARD_LIST,
  WOODCUTTING_TREE_TIERS,
  type PlayerState,
  type ZoneBlueprint
} from '@lutik/shared';

function makeFreshPlayer(): PlayerState {
  return {
    id: 'p_integrity_1',
    name: 'Helios',
    classId: 'knight',
    level: 5,
    xp: 0,
    xpToNext: 200,
    hp: 140,
    maxHp: 140,
    mp: 60,
    maxMp: 60,
    gold: 100,
    zoneId: 'valenhold',
    x: 20,
    y: 16,
    dir: 'down',
    targetId: null,
    isAttacking: false,
    autoAttack: false,
    attackAnimUntil: 0,
    skills: {
      fishing: { level: 1, xp: 0, xpToNext: 100 },
      woodcutting: { level: 1, xp: 0, xpToNext: 100 },
      cooking: { level: 1, xp: 0, xpToNext: 100 },
      mining: { level: 1, xp: 0, xpToNext: 100 },
      smithing: { level: 1, xp: 0, xpToNext: 100 },
      herblore: { level: 1, xp: 0, xpToNext: 100 },
      runecrafting: { level: 1, xp: 0, xpToNext: 100 }
    },
    inventory: [],
    questItems: [],
    bank: [],
    equipment: {
      weapon: null,
      offhand: null,
      armor: null,
      helm: null,
      boots: null,
      ring: null,
      amulet: null,
      cape: null
    },
    toolBelt: {},
    pouches: {},
    actionBar: [null, null, null, null, null, null],
    cooldowns: {},
    activeBuffs: {},
    quests: {},
    bestiary: {},
    unlockedPets: [],
    activePetId: null,
    unlockedMounts: [],
    activeMountId: null,
    mounted: false,
    stats: { str: 8, dex: 8, int: 8, vit: 8 },
    statPoints: 0,
    skillPoints: 0,
    slayerPoints: 0,
    slayerStreak: 0,
    slayerTask: null
  } as unknown as PlayerState;
}

describe('Era 1 Polish, World Integrity & Level 1–200 Skilling Rescaling', () => {
  const allBlueprints: ZoneBlueprint[] = [
    ...Object.values(OVERWORLD_BLUEPRINTS),
    ...Object.values(LAIR_BLUEPRINTS),
    ...Object.values(INTERIOR_BLUEPRINTS)
  ];
  const blueprintById = new Map(allBlueprints.map((bp) => [bp.map.id, bp]));

  it('places ZERO land resources on water/cliff/wall and EVERY fishing spot on water across all 39 maps', () => {
    const blocked = new Set(['water', 'cliff', 'wall']);
    const violations: string[] = [];

    for (const bp of allBlueprints) {
      const m = bp.map;
      for (const node of m.resourceNodes ?? []) {
        const ix = Math.floor(node.x);
        const iy = Math.floor(node.y);
        const tile =
          ix < 0 || iy < 0 || ix >= m.width || iy >= m.height ? 'OOB' : m.tiles[iy][ix];
        if (node.kind === 'fishing_spot') {
          if (tile !== 'water') {
            violations.push(`FISH_NOT_WATER ${m.id}:${node.id} (${node.x},${node.y})=${tile}`);
          }
        } else if (blocked.has(tile) || tile === 'OOB') {
          violations.push(`LAND_NODE_BLOCKED ${m.id}:${node.id} (${node.x},${node.y})=${tile}`);
        }
      }
      for (const prop of getZoneWorldProps(m.id) ?? []) {
        if (prop.kind === 'vault_door' || prop.kind === 'bank_counter') continue;
        const ix = Math.floor(prop.x);
        const iy = Math.floor(prop.y);
        const tile =
          ix < 0 || iy < 0 || ix >= m.width || iy >= m.height ? 'OOB' : m.tiles[iy][ix];
        if (blocked.has(tile) || tile === 'OOB') {
          violations.push(`PROP_BLOCKED ${m.id}:${prop.kind} (${prop.x},${prop.y})=${tile}`);
        }
      }
      for (const portal of m.portals ?? []) {
        const target = blueprintById.get(portal.targetZoneId);
        if (!target) continue;
        const tm = target.map;
        const ix = Math.floor(portal.targetX);
        const iy = Math.floor(portal.targetY);
        const tile =
          ix < 0 || iy < 0 || ix >= tm.width || iy >= tm.height ? 'OOB' : tm.tiles[iy][ix];
        if (blocked.has(tile) || tile === 'OOB') {
          violations.push(
            `PORTAL_TARGET_BLOCKED ${m.id}->${portal.targetZoneId} (${portal.targetX},${portal.targetY})=${tile}`
          );
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('scales skilling ladders across the Level 1–200 Era curve and syncs all map nodes canonically', () => {
    expect(FISHING_SPOT_TIERS.shallow_fish.reqLevel).toBe(1);
    expect(FISHING_SPOT_TIERS.fly_fish.reqLevel).toBe(10);
    expect(FISHING_SPOT_TIERS.cove_fish.reqLevel).toBe(15);
    expect(FISHING_SPOT_TIERS.spear_fish.reqLevel).toBe(28);
    expect(FISHING_SPOT_TIERS.deep_fish.reqLevel).toBe(45);
    expect(FISHING_SPOT_TIERS.oasis_fish.reqLevel).toBe(65);
    expect(FISHING_SPOT_TIERS.caldera_fish.reqLevel).toBe(120);

    expect(WOODCUTTING_TREE_TIERS.oak_tree.reqLevel).toBe(1);
    expect(WOODCUTTING_TREE_TIERS.birch_tree.reqLevel).toBe(12);
    expect(WOODCUTTING_TREE_TIERS.willow_tree.reqLevel).toBe(25);
    expect(WOODCUTTING_TREE_TIERS.elderwood_tree.reqLevel).toBe(55);
    expect(WOODCUTTING_TREE_TIERS.ashen_tree.reqLevel).toBe(105);

    expect(MINING_ORE_TIERS.copper_vein.reqLevel).toBe(1);
    expect(MINING_ORE_TIERS.iron_vein.reqLevel).toBe(12);
    expect(MINING_ORE_TIERS.mithril_vein.reqLevel).toBe(30);
    expect(MINING_ORE_TIERS.starlight_vein.reqLevel).toBe(65);
    expect(MINING_ORE_TIERS.magma_vein.reqLevel).toBe(110);
    expect(MINING_ORE_TIERS.obsidian_vein.reqLevel).toBe(130);

    expect(HERB_PATCH_TIERS.sunleaf_patch.reqLevel).toBe(1);
    expect(HERB_PATCH_TIERS.moonpetal_patch.reqLevel).toBe(12);
    expect(HERB_PATCH_TIERS.emberroot_patch.reqLevel).toBe(25);
    expect(RUNE_ESSENCE_TIERS.pure_essence_rock.reqLevel).toBe(60);

    // Every resource node on every map matches its canonical tier reqLevel
    for (const bp of allBlueprints) {
      for (const node of bp.map.resourceNodes ?? []) {
        if (node.kind === 'tree') {
          expect(node.reqLevel).toBe(WOODCUTTING_TREE_TIERS[node.tierId].reqLevel);
        } else if (node.kind === 'fishing_spot') {
          expect(node.reqLevel).toBe(FISHING_SPOT_TIERS[node.tierId].reqLevel);
        } else if (node.kind === 'ore_vein') {
          expect(node.reqLevel).toBe(MINING_ORE_TIERS[node.tierId].reqLevel);
        } else if (node.kind === 'herb_patch') {
          expect(node.reqLevel).toBe(HERB_PATCH_TIERS[node.tierId].reqLevel);
        }
      }
    }
  });

  it('connects artisan quests to real monster resource chains and scaled MMO combat counts', () => {
    const woodsmanQ = QUEST_DEFINITIONS.quest_woodsmans_edge;
    const silkStage = woodsmanQ.stages.find((s) => s.objective.kind === 'deliver_item');
    expect(silkStage?.objective).toMatchObject({
      kind: 'deliver_item',
      itemTemplateId: 'spider_silk_spool',
      count: 6,
      consume: true,
      npcId: 'npc_woodsman'
    });
    expect(
      MONSTER_TEMPLATES.briar_spider.drops.find((d) => d.templateId === 'spider_silk_spool')?.chance
    ).toBeGreaterThanOrEqual(0.55);

    const pickQ = QUEST_DEFINITIONS.quest_pick_and_spark;
    const peltStage = pickQ.stages.find((s) => s.objective.kind === 'deliver_item');
    expect(peltStage?.objective).toMatchObject({
      kind: 'deliver_item',
      itemTemplateId: 'timberwolf_pelt',
      count: 5,
      consume: true,
      npcId: 'npc_miner'
    });
    expect(
      MONSTER_TEMPLATES.timber_wolf.drops.find((d) => d.templateId === 'timberwolf_pelt')?.chance
    ).toBeGreaterThanOrEqual(0.55);

    // Early MMO combat counts are substantially higher than old 4–6 demo counts
    const ch1SlimesStage = QUEST_DEFINITIONS.quest_msq_01_valenhold_call.stages.find((s) => s.id === 'meadow_slimes');
    expect(ch1SlimesStage?.objective).toMatchObject({
      kind: 'kill_monster',
      count: 15
    });
    expect(QUEST_DEFINITIONS.quest_side_meadow_slime_cull.stages[0].objective).toMatchObject({
      kind: 'kill_monster',
      count: 25
    });
  });

  it('never leaks first-person hero journal text into NPC speech and gives helpful past-ally check-ins', () => {
    const player = makeFreshPlayer();
    const quests = (player.quests = player.quests ?? {});
    // Active Missing Grain Ledger at stage 2 (already spoke to Bram in stage 1, now investigating the Old Mill)
    quests.quest_osrs_missing_grain_ledger = {
      status: 'in_progress',
      stage: 2
    };

    const hildaNpc = INTERIOR_BLUEPRINTS.valenhold_bakery.map.npcs.find((n) => n.id === 'npc_baker_hilda')!;
    const hildaDialogue = buildNpcDialogue(player, hildaNpc);
    expect(hildaDialogue).not.toBeNull();
    const hildaText = [
      hildaDialogue!.greeting,
      ...hildaDialogue!.choices.flatMap((c) => c.conversation?.map((b) => b.text) ?? [])
    ].join(' ');
    expect(hildaText).not.toMatch(/\bI met\b|\bI picked up\b|\bI should\b|\bI need to\b/i);

    // Also audit buildQuestProgressConversation for both giver and past_ally modes across active quests
    const activeQuest = QUEST_DEFINITIONS.quest_osrs_missing_grain_ledger;
    for (const mode of ['giver', 'past_ally'] as const) {
      const beats = buildQuestProgressConversation(
        player,
        activeQuest,
        activeQuest.stages[0],
        ' (1/3)',
        mode
      );
      const joined = beats.map((b) => b.text).join(' ');
      expect(joined).not.toMatch(/\bI found\b|\bI met\b|\bI need to\b|\bI should\b/i);
    }
  });

  it('uses smart Era 1 zone sizing, bespoke Forester Rowan sprite, stone Valenhold streets, and Era 1 Task Boards across every settlement', () => {
    // Exploration-scale Era 1 maps: Mirrorlake Harbor, Whisperwood Edge, West Meadows, and Briarwood Gate
    expect(OVERWORLD_BLUEPRINTS.mirrorlake.map.width).toBe(58);
    expect(OVERWORLD_BLUEPRINTS.mirrorlake.map.height).toBe(40);
    expect(OVERWORLD_BLUEPRINTS.whisperwood.map.width).toBe(68);
    expect(OVERWORLD_BLUEPRINTS.meadows.map.width).toBe(82);
    expect(OVERWORLD_BLUEPRINTS.briarwood_thicket.map.width).toBe(78);

    // Forester Rowan holds his own woodsman axe sprite (no longer angler rod!)
    const rowan = OVERWORLD_BLUEPRINTS.whisperwood.map.npcs.find((n) => n.id === 'npc_woodsman');
    expect(rowan?.sprite).toBe('npc_woodsman');

    // Pass 1A.1: Era 1 consolidates all regional orders onto Valenhold's single Hub Task Board (zero satellite boards in outer Era 1 zones)
    expect(OVERWORLD_BLUEPRINTS.valenhold.map.npcs.filter((n) => n.role === 'quest_board')).toHaveLength(1);
    for (const zoneId of ['meadows', 'mirrorlake', 'whisperwood', 'ironpeak', 'briarwood_thicket'] as const) {
      const boards = OVERWORLD_BLUEPRINTS[zoneId].map.npcs.filter((n) => n.role === 'quest_board');
      expect(boards, `${zoneId} should not host a satellite Task Board`).toHaveLength(0);
    }
    expect(TOWN_BOARD_LIST.map((b) => b.id).sort()).toEqual([
      'board_caldera',
      'board_frostpeak',
      'board_goblin_outpost',
      'board_oasis_haven',
      'board_ruins',
      'board_starfall_harbor',
      'board_sunscorched_dunes',
      'board_valenhold',
      'board_vanguard_camp'
    ]);

    // Valenhold Haven central city avenue is paved in stone rather than dirt
    const valTiles = OVERWORLD_BLUEPRINTS.valenhold.map.tiles;
    expect(valTiles[15][20]).toBe('stone');
    expect(valTiles[12][9]).toBe('stone');
  });
});
