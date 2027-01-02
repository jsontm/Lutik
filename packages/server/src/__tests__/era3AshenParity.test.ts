import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  COLLECTION_LOG_CATEGORIES,
  ALL_ARTISAN_RECIPES,
  GameWorld,
  INTERIOR_BLUEPRINTS,
  INTERIOR_PARENT_ZONE,
  ITEM_TEMPLATES,
  LAIR_BLUEPRINTS,
  LAIR_PARENT_ZONE,
  MINI_WORLD_EVENT_BY_ID,
  MONSTER_TEMPLATES,
  MONSTER_WEAKNESS_PROFILES,
  MemoryCharacterStore,
  NPC_CHARACTER_SCRIPTS,
  OVERWORLD_BLUEPRINTS,
  QUEST_CONVERSATION_SCRIPTS,
  QUEST_DEFINITIONS,
  SET_BONUS_DEFS,
  SLAYER_TASK_POOL,
  TOWN_QUEST_BOARDS,
  WORLD_BOSS_BY_TEMPLATE,
  WORLD_MAP_EDGES,
  WORLD_MAP_REGIONS,
  WORLD_MAP_ZONE_MAP,
  WORLD_MAP_ZONES,
  ZONE_DIARIES,
  ZONE_METADATA,
  ZONE_SUB_AREAS,
  computePlayerStats,
  createItemInstance,
  getQuestStatus,
  getTrackedQuestIds,
  getZoneSignpostTheme,
  hasDiaryPerk,
  isBoxWalkable,
  type ServerMessage
} from '@lutik/shared';

const REPO_ROOT = fileURLToPath(new URL('../../../../', import.meta.url));

const ERA3_OVERWORLD_ZONES = [
  'vanguard_base',
  'ruins',
  'cinder_flats',
  'slag_quarry',
  'crucible_approaches',
  'ashen_citadel'
] as const;

const ERA3_INTERIORS = [
  'vanguard_base_command',
  'vanguard_base_foundry',
  'vanguard_base_mess'
] as const;

const ERA3_LAIRS = [
  'lair_ember_foundry_vault',
  'lair_ash_catacomb',
  'lair_crucible_sanctum'
] as const;

const NEW_ERA3_NPCS = [
  'npc_vanguard_healer',
  'npc_vanguard_pq_guide',
  'npc_vanguard_archivist',
  'npc_vanguard_banker',
  'npc_vanguard_commander',
  'npc_vanguard_smith',
  'npc_vanguard_merchant',
  'npc_siege_engineer_brenna',
  'npc_slag_prospector_kor',
  'npc_crucible_warden_lysa',
  'npc_citadel_watcher_drake'
] as const;

const NEW_ERA3_STORY_QUESTS = [
  'quest_e3_ch1_ashen_banner',
  'quest_e3_ch2_cinderstep_sabotage',
  'quest_e3_ch3_blackslag_veins',
  'quest_e3_ch4_crucible_seal',
  'quest_e3_ch5_crucible_reckoning'
] as const;

const NEW_ERA3_SIDE_QUESTS = [
  'quest_e3_vanguard_muster',
  'quest_e3_warhound_packs',
  'quest_e3_ash_foundry_smelt',
  'quest_e3_mess_hall_rations',
  'quest_e3_ember_foundry_vault_lair',
  'quest_e3_cinderstep_artillery',
  'quest_e3_ashen_bastion_pq',
  'quest_e3_blackslag_stalkers',
  'quest_e3_drake_skies',
  'quest_e3_ash_catacomb_lair',
  'quest_e3_caldera_sentinel_core',
  'quest_e3_magma_colossus_bridge',
  'quest_e3_crucible_sanctum_lair',
  'quest_e3_emberforged_titan_slayer'
] as const;

const NEW_ERA3_DIARY_IDS = [
  'diary_vanguard_base',
  'diary_ashen_ruins',
  'diary_cinder_flats',
  'diary_slag_quarry',
  'diary_crucible_approaches'
] as const;

const NEW_ERA3_MONSTERS = [
  'ashen_scout',
  'cinder_hound',
  'ashen_berserker',
  'siege_pyromancer',
  'ember_sapper',
  'foundry_juggernaut',
  'slag_stalker',
  'cinder_drake',
  'obsidian_sentinel',
  'ash_revenant',
  'ember_necrolord',
  'crucible_vanguard',
  'ash_spellweaver',
  'magma_colossus',
  'citadel_executioner',
  'crucible_archwarden'
] as const;

const NEW_ERA3_SETS = [
  'vanguard_artisan',
  'cinderstep_ranger',
  'blackslag_bulwark',
  'crucible_conduit',
  'citadel_dreadblade',
  'ashen_titan_masterwork'
] as const;

describe('Era 3 Ashen Borderlands 100% Launch Parity (Wave A)', () => {
  it('delivers all 12 playable Era 3 spaces (6 overworld + 3 interiors + 3 lairs) with walkable spawns & valid portals', () => {
    for (const zId of ERA3_OVERWORLD_ZONES) {
      const bp = OVERWORLD_BLUEPRINTS[zId];
      expect(bp, `OVERWORLD_BLUEPRINTS.${zId}`).toBeDefined();
      expect(isBoxWalkable(bp.map, bp.map.spawnX, bp.map.spawnY), `${zId} spawn walkable`).toBe(true);
      expect(ZONE_METADATA[zId], `ZONE_METADATA.${zId}`).toBeDefined();
      expect(WORLD_MAP_ZONE_MAP[zId], `WORLD_MAP_ZONE_MAP.${zId}`).toBeDefined();
    }

    // Vanguard Base is safe hub with no hostile spawns
    expect(OVERWORLD_BLUEPRINTS.vanguard_base.spawns.length).toBe(0);
    // Preserve bone signpost theme on Ashen Ruins
    expect(getZoneSignpostTheme(OVERWORLD_BLUEPRINTS.ruins.map)).toBe('bone');

    for (const intId of ERA3_INTERIORS) {
      const bp = INTERIOR_BLUEPRINTS[intId];
      expect(bp, `INTERIOR_BLUEPRINTS.${intId}`).toBeDefined();
      expect(INTERIOR_PARENT_ZONE[intId]).toBe('vanguard_base');
      expect(isBoxWalkable(bp.map, bp.map.spawnX, bp.map.spawnY), `${intId} spawn walkable`).toBe(true);
      expect(ZONE_METADATA[intId], `ZONE_METADATA.${intId}`).toBeDefined();
      expect(bp.map.portals.some((p) => p.targetZoneId === 'vanguard_base')).toBe(true);
    }

    for (const lairId of ERA3_LAIRS) {
      const bp = LAIR_BLUEPRINTS[lairId];
      expect(bp, `LAIR_BLUEPRINTS.${lairId}`).toBeDefined();
      expect(LAIR_PARENT_ZONE[lairId]).toBeTruthy();
      expect(isBoxWalkable(bp.map, bp.map.spawnX, bp.map.spawnY), `${lairId} spawn walkable`).toBe(true);
      expect(bp.spawns.length, `${lairId} spawns`).toBeGreaterThanOrEqual(4);
      expect(ZONE_METADATA[lairId], `ZONE_METADATA.${lairId}`).toBeDefined();
    }

    // Verify all portals in Era 3 maps land on walkable destination tiles
    const allMaps: Record<string, (typeof OVERWORLD_BLUEPRINTS)[string]> = {
      ...OVERWORLD_BLUEPRINTS,
      ...INTERIOR_BLUEPRINTS,
      ...LAIR_BLUEPRINTS
    };
    for (const zId of [...ERA3_OVERWORLD_ZONES, ...ERA3_INTERIORS, ...ERA3_LAIRS]) {
      const bp = allMaps[zId]!;
      for (const p of bp.map.portals) {
        const dest = allMaps[p.targetZoneId];
        expect(dest, `${zId} portal ${p.id} -> ${p.targetZoneId} exists`).toBeDefined();
        expect(
          isBoxWalkable(dest!.map, p.targetX, p.targetY),
          `${zId} portal ${p.id} target (${p.targetX},${p.targetY}) in ${p.targetZoneId} walkable`
        ).toBe(true);
      }
    }
  });

  it('registers bespoke painted Layer 2 Ashen Borderlands map with clean spacing and zero collisions', () => {
    const webpPath = resolve(REPO_ROOT, 'packages/client/src/assets/region-ashen-borderlands.webp');
    expect(existsSync(webpPath), 'region-ashen-borderlands.webp exists').toBe(true);
    expect(statSync(webpPath).size).toBeGreaterThan(25_000);

    const worldMapArtSource = readFileSync(resolve(REPO_ROOT, 'packages/client/src/ui/worldMapArt.ts'), 'utf8');
    expect(worldMapArtSource).toContain('region-ashen-borderlands.webp');
    expect(worldMapArtSource).toContain('ashen_borderlands: ashenRegionParchmentUrl');

    const region = WORLD_MAP_REGIONS.find((r) => r.id === 'ashen_borderlands');
    expect(region).toBeDefined();
    expect(region!.hasCustomArtwork).toBe(true);
    expect(region!.cropBox).toBeUndefined();
    expect(region!.zoneIds.length).toBe(6);
    for (const zId of ERA3_OVERWORLD_ZONES) {
      expect(region!.zoneIds).toContain(zId);
    }

    // All 6 pins in Ashen Borderlands are well spaced (>= 140px apart on 1312x720)
    const era3Zones = WORLD_MAP_ZONES.filter((z) => region!.zoneIds.includes(z.id));
    expect(era3Zones.length).toBe(6);
    for (let i = 0; i < era3Zones.length; i++) {
      for (let j = i + 1; j < era3Zones.length; j++) {
        const a = era3Zones[i]!;
        const b = era3Zones[j]!;
        const dist = Math.hypot(((a.regionX - b.regionX) / 100) * 1312, ((a.regionY - b.regionY) / 100) * 720);
        expect(dist, `${a.id} vs ${b.id} regional spacing`).toBeGreaterThanOrEqual(140);
      }
    }

    // Road edges connect the whole Era 3 region graph
    const edgeSet = new Set(WORLD_MAP_EDGES.flatMap(([a, b]) => [`${a}->${b}`, `${b}->${a}`]));
    expect(edgeSet.has('vanguard_base->ruins')).toBe(true);
    expect(edgeSet.has('vanguard_base->cinder_flats')).toBe(true);
    expect(edgeSet.has('ruins->slag_quarry')).toBe(true);
    expect(edgeSet.has('slag_quarry->crucible_approaches')).toBe(true);
    expect(edgeSet.has('crucible_approaches->ashen_citadel')).toBe(true);
    expect(
      ZONE_SUB_AREAS.filter((s) => (ERA3_OVERWORLD_ZONES as readonly string[]).includes(s.zoneId)).length
    ).toBeGreaterThanOrEqual(10);
  });

  it('delivers 22+ Era 3 monsters, weakness profiles, 8 gear sets, Emberforged Titan masterworks, 9 Slayer tasks & 2 Mini Events', () => {
    for (const mId of NEW_ERA3_MONSTERS) {
      expect(MONSTER_TEMPLATES[mId], `MONSTER_TEMPLATES.${mId}`).toBeDefined();
      expect(MONSTER_WEAKNESS_PROFILES[mId], `MONSTER_WEAKNESS_PROFILES.${mId}`).toBeDefined();
    }
    expect(MONSTER_WEAKNESS_PROFILES.ashen_warlord_boss).toBeDefined();

    // Emberforged Titan signature drops include Titan Core + Regalia
    const wb = WORLD_BOSS_BY_TEMPLATE.wb_ember_titan;
    expect(wb).toBeDefined();
    expect(wb!.signatureDropIds).toContain('ashen_titan_core');
    expect(wb!.signatureDropIds).toContain('ashen_titan_warplate');

    // 6 new Era 3 gear sets (+ 2 existing = 8 total Era 3 sets)
    for (const setId of NEW_ERA3_SETS) {
      expect(SET_BONUS_DEFS[setId], `SET_BONUS_DEFS.${setId}`).toBeDefined();
      const setItems = Object.values(ITEM_TEMPLATES).filter((it) => it.setId === setId);
      expect(setItems.length, `Items for set ${setId}`).toBeGreaterThanOrEqual(3);
    }

    // Crafting recipes for Vanguard Quartermaster & Emberforged Titan Masterworks
    const recipeIds = new Set(ALL_ARTISAN_RECIPES.map((r) => r.id));
    for (const rid of [
      'craft_vanguard_artisan_hood',
      'craft_vanguard_artisan_coat',
      'craft_vanguard_artisan_band',
      'smith_ashen_titan_crown',
      'smith_ashen_titan_warplate',
      'smith_ashen_titan_mantle'
    ]) {
      expect(recipeIds.has(rid), `Crafting recipe ${rid}`).toBe(true);
    }

    // Slayer pool has all 5 new Era 3 Slayer tasks
    const slayerIds = new Set(SLAYER_TASK_POOL.map((t) => t.monsterTemplateId));
    for (const mid of ['ashen_berserker', 'siege_pyromancer', 'cinder_drake', 'ash_revenant', 'citadel_executioner']) {
      expect(slayerIds.has(mid), `Slayer task for ${mid}`).toBe(true);
    }

    // 2 new Era 3 Mini World Events
    expect(MINI_WORLD_EVENT_BY_ID.cinderstep_siege_surge).toBeDefined();
    expect(MINI_WORLD_EVENT_BY_ID.blackslag_mithril_eruption).toBeDefined();
  });

  it('delivers 11 living Era 3 NPCs, Act 3 5-chapter storyline + 14 side quests, 26-entry Hub Board, and playable Ch. 1 flow', async () => {
    for (const npcId of NEW_ERA3_NPCS) {
      const script = NPC_CHARACTER_SCRIPTS[npcId];
      expect(script, `NPC_CHARACTER_SCRIPTS.${npcId}`).toBeDefined();
      expect(script!.firstMeeting.length).toBeGreaterThanOrEqual(1);
      expect(script!.firstMeeting[0]!.replies?.length ?? 0).toBeGreaterThanOrEqual(2);
      expect(script!.casualChat.length).toBeGreaterThanOrEqual(1);
    }

    // Chained cleanly from Era 2 Ch. 5 -> Era 3 Ch. 1 -> ... -> Ch. 5 -> Era 4 Sage Zahra
    expect(QUEST_DEFINITIONS.quest_e2_ch5_founders_cipher.nextQuestId).toBe('quest_e3_ch1_ashen_banner');
    for (let i = 0; i < NEW_ERA3_STORY_QUESTS.length - 1; i++) {
      expect(QUEST_DEFINITIONS[NEW_ERA3_STORY_QUESTS[i]!]?.nextQuestId).toBe(NEW_ERA3_STORY_QUESTS[i + 1]);
    }
    const ch5 = QUEST_DEFINITIONS.quest_e3_ch5_crucible_reckoning;
    expect(ch5.stages[ch5.stages.length - 1]!.objective.kind).toBe('talk_npc');

    const allNewEra3Quests = [...NEW_ERA3_STORY_QUESTS, ...NEW_ERA3_SIDE_QUESTS];
    expect(allNewEra3Quests.length).toBe(19);
    for (const qid of allNewEra3Quests) {
      const q = QUEST_DEFINITIONS[qid];
      expect(q, `QUEST_DEFINITIONS.${qid}`).toBeDefined();
      expect(QUEST_CONVERSATION_SCRIPTS[`accept:${qid}`], `accept:${qid} script`).toBeDefined();
      for (const stage of q!.stages) {
        if (stage.objective.kind === 'talk_npc') {
          expect(
            QUEST_CONVERSATION_SCRIPTS[`stage:${qid}:${stage.id}`],
            `stage:${qid}:${stage.id} script`
          ).toBeDefined();
        }
      }
    }

    // Expanded Era 3 Hub Board (12 daily + 14 local = 26 entries)
    const ruinsBoard = TOWN_QUEST_BOARDS.board_ruins;
    expect(ruinsBoard).toBeDefined();
    expect(ruinsBoard!.contracts.length).toBe(12);
    expect((ruinsBoard!.localRequests ?? []).length).toBe(14);

    // Live GameWorld playthrough of Act 3 Chapter 1 (accept -> slay 6 Skirmishers -> enter Vanguard Base -> brief Marshal Valen)
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('AshenSteward', 'knight', (m) => msgs.push(m));
    hero.level = 42;
    hero.quests = {
      ...(hero.quests ?? {}),
      quest_e2_ch5_founders_cipher: { status: 'completed', stage: 2, completedAt: 1000 }
    };

    const worldAny = world as any;
    const sp = worldAny.players.get(hero.id);
    const kaelen = OVERWORLD_BLUEPRINTS.ruins.map.npcs.find((n) => n.id === 'npc_kaelen')!;
    worldAny.teleportPlayer(sp, 'ruins', kaelen.x, kaelen.y + 1, 1500);

    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_kaelen', action: 'accept_quest', questId: 'quest_e3_ch1_ashen_banner' },
      1600
    );
    expect(getQuestStatus(hero, 'quest_e3_ch1_ashen_banner')).toBe('in_progress');

    const ruinsZone = worldAny.zones.get('ruins')!;
    for (let k = 0; k < 6; k++) {
      worldAny.dispatchQuestEvent(
        sp,
        ruinsZone,
        { kind: 'monster_kill', monsterTemplateId: 'ashen_scout', zoneId: 'ruins' },
        1700 + k * 50
      );
    }
    expect(hero.quests?.quest_e3_ch1_ashen_banner?.stage).toBe(1);

    // Enter Vanguard Base -> advances stage 1 -> stage 2
    worldAny.teleportPlayer(
      sp,
      'vanguard_base',
      OVERWORLD_BLUEPRINTS.vanguard_base.map.spawnX,
      OVERWORLD_BLUEPRINTS.vanguard_base.map.spawnY,
      2200
    );
    expect(hero.quests?.quest_e3_ch1_ashen_banner?.stage).toBe(2);

    // Enter Command Tent & brief Raid Marshal Valen
    const valen = INTERIOR_BLUEPRINTS.vanguard_base_command.map.npcs.find((n) => n.id === 'npc_vanguard_commander')!;
    worldAny.teleportPlayer(sp, 'vanguard_base_command', valen.x, valen.y + 1, 2600);
    const goldBefore = hero.gold;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_vanguard_commander', action: 'advance_quest', questId: 'quest_e3_ch1_ashen_banner' },
      2700
    );
    expect(getQuestStatus(hero, 'quest_e3_ch1_ashen_banner')).toBe('completed');
    expect(hero.gold).toBeGreaterThanOrEqual(goldBefore + 1800);
    expect(getTrackedQuestIds(hero)).toContain('quest_e3_ch2_cinderstep_sabotage');
  });

  it('delivers 6/6 Era 3 Zone Diaries, Epic capes in Collection Log & sprites, and live permanent combat/skill perks', async () => {
    expect(ZONE_DIARIES.length).toBe(24);

    const era3Diaries = ZONE_DIARIES.filter((d) =>
      (ERA3_OVERWORLD_ZONES as readonly string[]).includes(d.zoneId)
    );
    expect(era3Diaries.length).toBe(6);

    const allCollectionIds = new Set(COLLECTION_LOG_CATEGORIES.flatMap((c) => c.templateIds));
    const charSpriteSource = readFileSync(resolve(REPO_ROOT, 'packages/client/src/characterSprites.ts'), 'utf8');
    const itemSpriteSource = readFileSync(resolve(REPO_ROOT, 'packages/client/src/itemSprites.ts'), 'utf8');

    for (const dId of NEW_ERA3_DIARY_IDS) {
      const d = ZONE_DIARIES.find((x) => x.id === dId);
      expect(d, `ZONE_DIARIES.${dId}`).toBeDefined();
      const cape = ITEM_TEMPLATES[d!.rewardCapeTemplateId];
      expect(cape, `Cape template ${d!.rewardCapeTemplateId}`).toBeDefined();
      expect(cape.defaultRarity).toBe('epic');
      expect(cape.slot).toBe('cape');
      expect(allCollectionIds.has(d!.rewardCapeTemplateId), `${d!.rewardCapeTemplateId} in Collection Log`).toBe(true);
      expect(charSpriteSource).toContain(d!.rewardCapeTemplateId);
      expect(itemSpriteSource).toContain(d!.rewardCapeTemplateId);
    }

    // Verify live combat stat perks & skill XP multipliers in GameWorld
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const hero = await world.addPlayer('Era3DiaryKnight', 'knight', () => {});
    hero.level = 50;
    hero.claimedDiaries = [];

    const baseStats = computePlayerStats(hero, 1000);
    hero.claimedDiaries = ['diary_vanguard_base', 'diary_slag_quarry', 'diary_crucible_approaches'];
    const diaryStats = computePlayerStats(hero, 1000);
    expect(hasDiaryPerk(hero, 'vanguard_base_discipline')).toBe(true);
    expect(hasDiaryPerk(hero, 'blackslag_forge_focus')).toBe(true);
    expect(hasDiaryPerk(hero, 'crucible_ley_mastery')).toBe(true);
    expect(diaryStats.maxHp).toBe(baseStats.maxHp + 35);
    expect(diaryStats.defense).toBe(baseStats.defense + 8);
    expect(diaryStats.critDamageMultiplier).toBeCloseTo(baseStats.critDamageMultiplier + 0.04, 4);

    // Verify skill XP bonus perks via grantLifeSkillXp
    const worldAny = world as unknown as {
      players: Map<string, unknown>;
      zones: Map<string, unknown>;
      grantLifeSkillXp: (sp: unknown, zone: unknown, skillKey: string, amount: number, nowMs: number) => number;
    };
    const sp = worldAny.players.get(hero.id)!;
    const vanguardZone = worldAny.zones.get('vanguard_base')!;
    hero.claimedDiaries = [];
    const baseSmithXp = worldAny.grantLifeSkillXp(sp, vanguardZone, 'smithing', 100, 3000);
    hero.claimedDiaries = ['diary_vanguard_base', 'diary_slag_quarry'];
    const boostedSmithXp = worldAny.grantLifeSkillXp(sp, vanguardZone, 'smithing', 100, 3100);
    expect(boostedSmithXp).toBeGreaterThan(baseSmithXp);

    // Verify 3rd Job Awakening spec exists on disk
    const specPath = resolve(REPO_ROOT, 'docs/THIRD_JOB_AWAKENING_SPEC.md');
    expect(existsSync(specPath)).toBe(true);
    const specText = readFileSync(specPath, 'utf8');
    expect(specText).toContain('paladin_solar_verdict');
    expect(specText).toContain('warden_nightfall_tempest');

    // Equip 3-piece Emberforged Titan Masterwork to verify SetBonus activates
    hero.equipment.helm = createItemInstance('ashen_titan_crown', { id: 'e3_test_crown', rarity: 'epic' });
    hero.equipment.armor = createItemInstance('ashen_titan_warplate', { id: 'e3_test_plate', rarity: 'epic' });
    hero.equipment.cape = createItemInstance('ashen_titan_mantle', { id: 'e3_test_mantle', rarity: 'epic' });
    const titanStats = computePlayerStats(hero, 3200);
    expect(titanStats.attackPower).toBeGreaterThan(diaryStats.attackPower);
    expect(titanStats.maxHp).toBeGreaterThan(diaryStats.maxHp);
  });
});
