import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  ALL_ARTISAN_RECIPES,
  BOSS_CORE_TEMPLATE_IDS,
  COLLECTION_LOG_CATEGORIES,
  computePlayerStats,
  COOKING_RECIPES,
  FARM_PLOT_CATALOG,
  findPath,
  GameWorld,
  getAvailablePqMilestoneClaims,
  getQuestStatus,
  getTrackedQuestIds,
  HERBLORE_RECIPES,
  INTERIOR_BLUEPRINTS,
  INTERIOR_PARENT_ZONE,
  isBoxWalkable,
  ITEM_TEMPLATES,
  LAIR_BLUEPRINTS,
  LAIR_PARENT_ZONE,
  MemoryCharacterStore,
  MINI_WORLD_EVENTS,
  MONSTER_TEMPLATES,
  MONSTER_WEAKNESS_PROFILES,
  NPC_CHARACTER_SCRIPTS,
  OVERWORLD_BLUEPRINTS,
  PQ_DEFINITIONS,
  PQ_LIST,
  QUEST_CONVERSATION_SCRIPTS,
  QUEST_DEFINITIONS,
  RANCH_PEN_CATALOG,
  RUNE_IMBUE_DEFS,
  RUNECRAFTING_RECIPES,
  SET_BONUS_DEFS,
  SLAYER_TASK_POOL,
  TOWN_QUEST_BOARDS,
  WAYFARING_OBSTACLES,
  WORLD_MAP_EDGES,
  WORLD_MAP_REGION_MAP,
  WORLD_MAP_ZONE_MAP,
  ZONE_DIARIES,
  ZONE_METADATA,
  type ObeliskState,
  type PlayerState,
  type PortalState,
  type ServerMessage,
  type ZoneMapData
} from '@lutik/shared';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const REPO_ROOT = resolve(__dirname, '../../../..');

interface LiveStageRuntime {
  stageIndex: number;
  zoneId: string;
  spawned: boolean;
  cleared: boolean;
  progress: number;
  goal: number;
}

interface LivePqRuntime {
  instanceId: string;
  participantCount: number;
  isMultiZone?: boolean;
  stageZoneIds?: string[];
  stageRuntimes?: LiveStageRuntime[];
  completed: boolean;
  failed: boolean;
  returnAt: number | null;
  bonusRoomActive?: boolean;
}

interface LiveZone {
  id: string;
  map: ZoneMapData;
  monsters: Map<
    string,
    {
      id: string;
      templateId: string;
      isBoss: boolean;
      hp: number;
      maxHp: number;
      x: number;
      y: number;
      bossPhase?: number;
      eliteShieldHp?: number;
    }
  >;
  obelisks: ObeliskState[];
  pqBonusChests: Array<{ id: string; x: number; y: number; opened: boolean; label: string }>;
  pq: LivePqRuntime | null;
}

function getLiveZones(world: GameWorld): Map<string, LiveZone> {
  return (world as unknown as { zones: Map<string, LiveZone> }).zones;
}

function findPortal(zone: LiveZone, id: string): PortalState {
  const p = zone.map.portals.find((pt) => pt.id === id);
  if (!p) throw new Error(`Portal ${id} not found in ${zone.id}`);
  return p;
}

const ERA3_OVERWORLD_ZONES = [
  'ruins',
  'vanguard_camp',
  'cinder_flats',
  'foundry_approach',
  'slag_trenches',
  'ashen_citadel'
] as const;

const ERA3_INTERIORS = ['vanguard_command_hall', 'vanguard_foundry', 'vanguard_mess_hall'] as const;

const ERA3_LAIRS = ['lair_cinder_vault', 'lair_slag_kiln', 'lair_ash_reliquary'] as const;

const ERA3_STORY_QUEST_IDS = [
  'quest_e3_ch1_ashwatch_rally',
  'quest_e3_ch2_foundry_blueprints',
  'quest_e3_ch3_trench_sabotage',
  'quest_e3_ch4_emberforged_crucible',
  'quest_e3_ch5_third_anchor'
] as const;

const ERA3_SIDE_QUEST_IDS = [
  'quest_e3_ruins_aqueduct_sweep',
  'quest_e3_ashwatch_rampart_drill',
  'quest_e3_cinder_vault_delve',
  'quest_e3_mirella_raid_rations',
  'quest_e3_cinder_spring_survey',
  'quest_e3_healer_tessa_ember_balm',
  'quest_e3_brek_crucible_steel',
  'quest_e3_selina_foundry_codex',
  'quest_e3_slag_kiln_breach',
  'quest_e3_viaduct_wyrm_hunt',
  'quest_e3_trench_artillery_check',
  'quest_e3_ash_reliquary_seals',
  'quest_e3_citadel_honor_guard',
  'quest_e3_raid_herald_mustering',
  'quest_e3_sovereign_core_legacy'
] as const;

const ERA3_NEW_NPCS = [
  'npc_vanguard_healer',
  'npc_raid_herald_valen',
  'npc_vanguard_scout_torva',
  'npc_vanguard_banker',
  'npc_vanguard_archivist',
  'npc_vanguard_smith',
  'npc_vanguard_chef',
  'npc_engineer_dain',
  'npc_warden_varek',
  'npc_citadel_raid_herald'
] as const;

const ERA3_DIARY_IDS = [
  'diary_ruins',
  'diary_vanguard_camp',
  'diary_cinder_flats',
  'diary_foundry_approach',
  'diary_slag_trenches',
  'diary_citadel'
] as const;

describe('Era 3 Ashen Borderlands Parity & First 8-Player Guild Raid (#166)', () => {
  it('delivers painted regional parchment map, all 12 playable spaces, walkability, and client wiring', () => {
    // Painted Layer 2 map asset + client wiring
    const mapAssetPath = resolve(REPO_ROOT, 'packages/client/src/assets/region-ashen-borderlands.webp');
    expect(existsSync(mapAssetPath)).toBe(true);

    const worldMapArtSrc = readFileSync(resolve(REPO_ROOT, 'packages/client/src/ui/worldMapArt.ts'), 'utf8');
    expect(worldMapArtSrc).toContain('region-ashen-borderlands.webp');
    expect(worldMapArtSrc).toContain('ashen_borderlands');

    const scenerySrc = readFileSync(resolve(REPO_ROOT, 'packages/client/src/scenery.ts'), 'utf8');
    expect(scenerySrc).toContain('VANGUARD_CAMP_BUILDINGS');

    const musicSrc = readFileSync(resolve(REPO_ROOT, 'packages/client/src/music.ts'), 'utf8');
    expect(musicSrc).toContain('vanguard_camp');
    expect(musicSrc).toContain('pq_ashen_citadel_raid');

    // Region & zone graph
    const region = WORLD_MAP_REGION_MAP.ashen_borderlands;
    expect(region).toBeDefined();
    expect(region.hasCustomArtwork).toBe(true);
    expect(region.cropBox).toBeUndefined();
    for (const zId of ERA3_OVERWORLD_ZONES) {
      expect(region.zoneIds).toContain(zId);
      const zMeta = WORLD_MAP_ZONE_MAP[zId];
      expect(zMeta, `WORLD_MAP_ZONE_MAP.${zId}`).toBeDefined();
      expect(zMeta.regionId).toBe('ashen_borderlands');
      expect(ZONE_METADATA[zId], `ZONE_METADATA.${zId}`).toBeDefined();
    }

    // Verify key inter-zone edges
    const edgeSet = new Set(WORLD_MAP_EDGES.map(([a, b]) => `${a}<->${b}`));
    const hasEdge = (a: string, b: string) => edgeSet.has(`${a}<->${b}`) || edgeSet.has(`${b}<->${a}`);
    expect(hasEdge('ruins', 'vanguard_camp')).toBe(true);
    expect(hasEdge('ruins', 'cinder_flats')).toBe(true);
    expect(hasEdge('cinder_flats', 'foundry_approach')).toBe(true);
    expect(hasEdge('vanguard_camp', 'slag_trenches')).toBe(true);
    expect(hasEdge('foundry_approach', 'ashen_citadel')).toBe(true);
    expect(hasEdge('slag_trenches', 'ashen_citadel')).toBe(true);

    // Safe hub check + preserved legacy portals
    const campBp = OVERWORLD_BLUEPRINTS.vanguard_camp;
    expect(campBp.map.isSafeZone).toBe(true);
    expect(campBp.spawns.length).toBe(0);
    expect(OVERWORLD_BLUEPRINTS.ruins.map.portals.some((p) => p.id === 'portal_ruins_citadel')).toBe(true);
    expect(OVERWORLD_BLUEPRINTS.ashen_citadel.map.portals.some((p) => p.id === 'portal_citadel_ruins')).toBe(true);
    expect(OVERWORLD_BLUEPRINTS.ruins.map.npcs.some((n) => n.id === 'npc_kaelen')).toBe(true);

    // Hub Task Board covering Era 3 zones
    const campBoard = TOWN_QUEST_BOARDS.board_vanguard_camp;
    expect(campBoard).toBeDefined();
    expect(campBoard.zoneId).toBe('vanguard_camp');
    expect(campBoard.contracts.length).toBeGreaterThanOrEqual(8);

    // All 12 playable spaces exist, have walkable spawns, and all portals/NPCs/spawns are reachable
    for (const zId of ERA3_OVERWORLD_ZONES) {
      const bp = OVERWORLD_BLUEPRINTS[zId];
      expect(bp, `OVERWORLD_BLUEPRINTS.${zId}`).toBeDefined();
      expect(isBoxWalkable(bp.map, bp.map.spawnX, bp.map.spawnY)).toBe(true);
      for (const sp of bp.spawns) {
        expect(isBoxWalkable(bp.map, sp.x, sp.y), `${zId} spawn ${sp.templateId}`).toBe(true);
      }
      for (const npc of bp.map.npcs) {
        const path = findPath(bp.map, bp.map.spawnX, bp.map.spawnY, npc.x, npc.y);
        expect(path.length > 0 || (Math.abs(npc.x - bp.map.spawnX) <= 1 && Math.abs(npc.y - bp.map.spawnY) <= 1)).toBe(
          true
        );
      }
    }
    for (const intId of ERA3_INTERIORS) {
      const bp = INTERIOR_BLUEPRINTS[intId];
      expect(bp, `INTERIOR_BLUEPRINTS.${intId}`).toBeDefined();
      expect(INTERIOR_PARENT_ZONE[intId]).toBe('vanguard_camp');
      expect(isBoxWalkable(bp.map, bp.map.spawnX, bp.map.spawnY)).toBe(true);
    }
    for (const lairId of ERA3_LAIRS) {
      const bp = LAIR_BLUEPRINTS[lairId];
      expect(bp, `LAIR_BLUEPRINTS.${lairId}`).toBeDefined();
      expect(ERA3_OVERWORLD_ZONES).toContain(LAIR_PARENT_ZONE[lairId]);
      expect(bp.spawns.length).toBeGreaterThanOrEqual(4);
      expect(isBoxWalkable(bp.map, bp.map.spawnX, bp.map.spawnY)).toBe(true);
    }
  });

  it('delivers 22 Era 3 monsters with weaknesses, 9 gear sets, Raid Masterworks, Era 3 skilling, 10 Slayer tasks & 2 events', () => {
    const era3MonsterIds = [
      'orc_marauder',
      'ember_imp',
      'dread_knight',
      'iron_golem',
      'ashen_warlord_boss',
      'wb_ember_titan',
      'ashen_raider',
      'cinder_hound',
      'cinder_pyromancer',
      'ash_stalker',
      'slag_golem',
      'foundry_automaton',
      'smelter_cultist',
      'basalt_wyrmling',
      'choir_emberblade',
      'siege_bombardier',
      'trench_colossus',
      'citadel_inquisitor',
      'obsidian_vanguard',
      'ash_reliquary_wraith',
      'raid_crucible_warden',
      'raid_ignis_sovereign'
    ] as const;
    expect(era3MonsterIds.length).toBe(22);
    for (const mId of era3MonsterIds) {
      expect(MONSTER_TEMPLATES[mId], `MONSTER_TEMPLATES.${mId}`).toBeDefined();
      expect(MONSTER_WEAKNESS_PROFILES[mId], `MONSTER_WEAKNESS_PROFILES.${mId}`).toBeDefined();
    }
    expect(MONSTER_TEMPLATES.raid_crucible_warden.isBoss).toBe(true);
    expect(MONSTER_TEMPLATES.raid_ignis_sovereign.isBoss).toBe(true);
    expect(MONSTER_TEMPLATES.raid_ignis_sovereign.level).toBe(60);

    // 9 Era 3 gear sets (2 legacy + 7 new)
    const era3Sets = [
      'ashen_raider',
      'emberglass_pyre',
      'vanguard_sentinel',
      'cinderstep_stalker',
      'foundry_artificer',
      'slag_juggernaut',
      'choir_emberweaver',
      'citadel_siegelord',
      'emberforged_sovereign'
    ] as const;
    expect(era3Sets.length).toBe(9);
    for (const sId of era3Sets) {
      expect(SET_BONUS_DEFS[sId], `SET_BONUS_DEFS.${sId}`).toBeDefined();
    }

    // Raid Core & Lv.58 Sovereign Raid Weapons + Masterwork Smithing recipes
    expect(BOSS_CORE_TEMPLATE_IDS.has('ashen_citadel_raid_core')).toBe(true);
    expect(ITEM_TEMPLATES.ashen_citadel_raid_core).toBeDefined();
    for (const wepId of ['sovereign_ashblade', 'sovereign_cinderstaff', 'sovereign_basalt_bow'] as const) {
      expect(ITEM_TEMPLATES[wepId], `ITEM_TEMPLATES.${wepId}`).toBeDefined();
      expect(ITEM_TEMPLATES[wepId].minLevel).toBe(58);
      expect(ALL_ARTISAN_RECIPES.some((r) => r.outputTemplateId === wepId)).toBe(true);
    }

    // Era 3 Cooking, Herblore, Runecrafting Imbues, Wayfaring, Farm, Ranch
    expect(COOKING_RECIPES.some((r) => r.outputTemplateId === 'sovereign_raid_feast')).toBe(true);
    expect(HERBLORE_RECIPES.some((r) => r.outputTemplateId === 'citadel_raid_elixir')).toBe(true);
    expect(RUNE_IMBUE_DEFS.obsidian_raid_imbue_rune).toBeDefined();
    expect(RUNECRAFTING_RECIPES.some((r) => r.outputTemplateId === 'obsidian_raid_imbue_rune')).toBe(true);
    expect(WAYFARING_OBSTACLES.wayfare_ashwatch_1).toBeDefined();
    expect(WAYFARING_OBSTACLES.wayfare_ashwatch_3).toBeDefined();
    expect(WAYFARING_OBSTACLES.wayfare_foundry_gorge).toBeDefined();
    expect(FARM_PLOT_CATALOG.farm_vanguard_terrace).toBeDefined();
    expect(RANCH_PEN_CATALOG.ranch_vanguard_stables).toBeDefined();

    // 10 Era 3 Slayer tasks & 2 Era 3 Mini World Events
    const era3Slayer = SLAYER_TASK_POOL.filter((t) => t.minHeroLevel >= 41 && t.minHeroLevel <= 60);
    expect(era3Slayer.length).toBeGreaterThanOrEqual(10);
    expect(MINI_WORLD_EVENTS.some((e) => e.id === 'foundry_slag_surge')).toBe(true);
    expect(MINI_WORLD_EVENTS.some((e) => e.id === 'cinder_spring_bloom')).toBe(true);
  });

  it('chains Act 2 -> Act 3 Starloom MSQ (5 chapters) + 15 side quests + 10 living NPCs, and runs Ch.1 live', async () => {
    expect(QUEST_DEFINITIONS.quest_e2_ch5_founders_cipher.nextQuestId).toBe('quest_e3_ch1_ashwatch_rally');
    expect(QUEST_DEFINITIONS.quest_e3_ch1_ashwatch_rally.nextQuestId).toBe('quest_e3_ch2_foundry_blueprints');
    expect(QUEST_DEFINITIONS.quest_e3_ch2_foundry_blueprints.nextQuestId).toBe('quest_e3_ch3_trench_sabotage');
    expect(QUEST_DEFINITIONS.quest_e3_ch3_trench_sabotage.nextQuestId).toBe('quest_e3_ch4_emberforged_crucible');
    expect(QUEST_DEFINITIONS.quest_e3_ch4_emberforged_crucible.nextQuestId).toBe('quest_e3_ch5_third_anchor');
    expect(QUEST_DEFINITIONS.quest_e3_ch5_third_anchor.nextQuestId).toBe('quest_sands_of_compass');

    // All 10 new Era 3 NPCs have living dialogue scripts with >=2 choices
    for (const npcId of ERA3_NEW_NPCS) {
      const script = NPC_CHARACTER_SCRIPTS[npcId];
      expect(script, `NPC_CHARACTER_SCRIPTS.${npcId}`).toBeDefined();
      expect(script.firstMeeting[0]?.replies?.length ?? 0).toBeGreaterThanOrEqual(2);
      expect(script.casualChat[0]?.replies?.length ?? 0).toBeGreaterThanOrEqual(2);
    }

    // All 20 new Era 3 quests have accept scripts with >=2 choices
    for (const qId of [...ERA3_STORY_QUEST_IDS, ...ERA3_SIDE_QUEST_IDS]) {
      expect(QUEST_DEFINITIONS[qId], `QUEST_DEFINITIONS.${qId}`).toBeDefined();
      const acceptBeats = QUEST_CONVERSATION_SCRIPTS[`accept:${qId}`];
      expect(acceptBeats, `QUEST_CONVERSATION_SCRIPTS[accept:${qId}]`).toBeDefined();
      expect(acceptBeats[0]?.replies?.length ?? 0).toBeGreaterThanOrEqual(2);
    }

    // Live playthrough of Act 3 Chapter 1 (Ashen Ch. 1: The Ashwatch Rally)
    const world = new GameWorld(new MemoryCharacterStore(), () => 0.42);
    const hero = await world.addPlayer('AshwatchHero', 'knight', () => {}, {
      startOnTutorial: false,
      skipTutorial: true
    });
    hero.level = 42;
    hero.baseStats = { str: 100, dex: 30, int: 15, vit: 150 };
    hero.skills.combat.level = 42;
    hero.skills.defense.level = 42;
    hero.maxHp = 5000;
    hero.hp = 5000;
    hero.zoneId = 'ruins';
    const kaelen = OVERWORLD_BLUEPRINTS.ruins.map.npcs.find((n) => n.id === 'npc_kaelen')!;
    hero.x = kaelen.x;
    hero.y = kaelen.y;

    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_kaelen', action: 'accept_quest', questId: 'quest_e3_ch1_ashwatch_rally' },
      1000
    );
    expect(getQuestStatus(hero, 'quest_e3_ch1_ashwatch_rally')).toBe('in_progress');

    // Stage 1: Slay 6 Ashen Axe-Raiders in Ashen Ruins
    const zones = getLiveZones(world);
    const ruinsZone = zones.get('ruins')!;
    let now = 2000;
    for (let k = 0; k < 6; k++) {
      let raider = Array.from(ruinsZone.monsters.values()).find((m) => m.templateId === 'ashen_raider' && m.hp > 0);
      if (!raider) {
        (world as unknown as { spawnMonsterInZone: (z: LiveZone, t: string, x: number, y: number) => void }).spawnMonsterInZone(
          ruinsZone,
          'ashen_raider',
          10,
          10
        );
        raider = Array.from(ruinsZone.monsters.values()).find((m) => m.templateId === 'ashen_raider' && m.hp > 0)!;
      }
      raider.hp = 1;
      hero.x = raider.x - 1;
      hero.y = raider.y;
      now += 1500;
      world.handleMessage(hero.id, { type: 'target', monsterId: raider.id, hold: false }, now);
      now += 60;
      world.tick(now);
    }

    // Stage 2: Enter Ashwatch Vanguard Camp via north portal
    const northPortal = findPortal(ruinsZone, 'portal_ruins_vanguard');
    hero.x = northPortal.x;
    hero.y = northPortal.y;
    now += 300;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: northPortal.id }, now);
    world.tick(now + 60);
    expect(hero.zoneId).toBe('vanguard_camp');

    // Stage 3: Report to Scout Torva in Ashwatch Vanguard Camp
    const torva = OVERWORLD_BLUEPRINTS.vanguard_camp.map.npcs.find((n) => n.id === 'npc_vanguard_scout_torva')!;
    hero.x = torva.x;
    hero.y = torva.y;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_vanguard_scout_torva', action: 'advance_quest', questId: 'quest_e3_ch1_ashwatch_rally' },
      now + 400
    );

    expect(getQuestStatus(hero, 'quest_e3_ch1_ashwatch_rally')).toBe('completed');
    expect(hero.inventory.some((i) => i.templateId === 'vanguard_sentinel_helm')).toBe(true);
    expect(getTrackedQuestIds(hero)).toContain('quest_e3_ch2_foundry_blueprints');
  });

  it('delivers 6/6 Era 3 Zone Diaries, Epic capes in Collection Log & sprites, and live permanent stat perks', async () => {
    const era3Diaries = ZONE_DIARIES.filter((d) => (ERA3_OVERWORLD_ZONES as readonly string[]).includes(d.zoneId));
    expect(era3Diaries.length).toBe(6);

    const allLogIds = new Set(COLLECTION_LOG_CATEGORIES.flatMap((c) => c.templateIds));
    const charSpriteSrc = readFileSync(resolve(REPO_ROOT, 'packages/client/src/characterSprites.ts'), 'utf8');
    const itemSpriteSrc = readFileSync(resolve(REPO_ROOT, 'packages/client/src/itemSprites.ts'), 'utf8');

    for (const dId of ERA3_DIARY_IDS) {
      const diary = ZONE_DIARIES.find((d) => d.id === dId);
      expect(diary, `ZONE_DIARIES.${dId}`).toBeDefined();
      const cape = ITEM_TEMPLATES[diary!.rewardCapeTemplateId];
      expect(cape, `Cape ${diary!.rewardCapeTemplateId}`).toBeDefined();
      expect(cape.defaultRarity).toBe('epic');
      expect(cape.slot).toBe('cape');
      expect(allLogIds.has(diary!.rewardCapeTemplateId)).toBe(true);
      expect(charSpriteSrc).toContain(diary!.rewardCapeTemplateId);
      expect(itemSpriteSrc).toContain(diary!.rewardCapeTemplateId);
    }

    // Live stat perk verification: ruins_vanguard_grit (+35 Max HP) & trench_siege_resolve (+40 Max HP, +5% Crit Damage)
    const world = new GameWorld(new MemoryCharacterStore(), () => 0.42);
    const hero = await world.addPlayer('DiaryKnight', 'knight', () => {});
    const baseStats = computePlayerStats(hero);
    hero.claimedDiaries = ['diary_ruins', 'diary_slag_trenches'];
    const perkStats = computePlayerStats(hero);
    expect(perkStats.maxHp).toBe(baseStats.maxHp + 75);
    expect(perkStats.critDamageMultiplier).toBeCloseTo(baseStats.critDamageMultiplier + 0.05, 4);
  });

  it('runs Lutik’s first 8-Player Multi-Party Guild Raid (ashen_citadel_raid) end-to-end with 8 guildmates & 7-day weekly Raid Core lockout', async () => {
    const def = PQ_DEFINITIONS.ashen_citadel_raid;
    expect(def).toBeDefined();
    expect(PQ_LIST.some((p) => p.id === 'ashen_citadel_raid')).toBe(true);
    expect(def.isRaid).toBe(true);
    expect(def.maxPlayers).toBe(8);
    expect(def.multiZone).toBe(true);
    expect(def.stages.length).toBe(6);
    expect(def.raidMasterworkCoreTemplateId).toBe('ashen_citadel_raid_core');

    const world = new GameWorld(new MemoryCharacterStore(), () => 0.25);
    const toastsByPlayer = new Map<string, string[]>();
    const raiders: PlayerState[] = [];
    for (let i = 0; i < 8; i++) {
      const name = `Raider${i + 1}`;
      const p = await world.addPlayer(name, i % 3 === 0 ? 'knight' : i % 3 === 1 ? 'wizard' : 'ranger', (m: ServerMessage) => {
        if (m.type === 'toast') {
          const arr = toastsByPlayer.get(name) ?? [];
          arr.push(m.text);
          toastsByPlayer.set(name, arr);
        }
      });
      p.level = 58;
      p.gold = 50000;
      p.zoneId = 'vanguard_camp';
      p.x = 19;
      p.y = 12;
      raiders.push(p);
    }

    // Form a Guild and add all 8 raiders so the raid leader musters the full 8-player Guild Raid!
    const leader = raiders[0]!;
    let now = 10_000;
    world.handleMessage(leader.id, { type: 'guild_create', name: 'Ashwatch Vanguard', tag: 'ASH' }, now);
    expect(leader.guildId).toBeTruthy();
    for (let i = 1; i < 8; i++) {
      now += 100;
      world.handleMessage(leader.id, { type: 'guild_invite', targetName: raiders[i]!.name }, now);
      now += 100;
      world.handleMessage(raiders[i]!.id, { type: 'guild_respond_invite', accept: true, guildId: leader.guildId! }, now);
      expect(raiders[i]!.guildId).toBe(leader.guildId);
    }

    const runFullRaidClear = (startMs: number) => {
      now = startMs;
      // Ensure all 8 raiders are staged in vanguard_camp
      for (const r of raiders) {
        r.zoneId = 'vanguard_camp';
        r.x = 19;
        r.y = 12;
        r.hp = r.maxHp;
      }
      world.handleMessage(leader.id, { type: 'pq_enter', pqId: 'ashen_citadel_raid' }, now);

      const zones = getLiveZones(world);
      const stage0 = zones.get(leader.zoneId)!;
      expect(stage0?.pq?.isMultiZone).toBe(true);
      expect(stage0.pq!.participantCount).toBe(8);
      const stageZoneIds = stage0.pq!.stageZoneIds!;
      expect(stageZoneIds.length).toBe(6);

      // All 8 guildmates entered Chamber 1!
      for (const r of raiders) {
        expect(r.zoneId).toBe(stageZoneIds[0]);
      }

      const advanceAllRaiders = (fromZone: LiveZone) => {
        const portal = findPortal(fromZone, 'portal_pq_next');
        expect(portal.locked).toBe(false);
        now += 1500;
        for (const r of raiders) {
          r.hp = r.maxHp;
          r.x = portal.x;
          r.y = portal.y;
          world.handleMessage(r.id, { type: 'use_portal', portalId: portal.id }, now);
        }
        now += 60;
        world.tick(now);
      };

      // Chamber 1: Defeat 12 Outer Ash Gate Defenders
      const defenders = Array.from(stage0.monsters.values()).slice(0, 12);
      expect(defenders.length).toBe(12);
      for (const m of defenders) {
        m.hp = 1;
        leader.hp = leader.maxHp;
        leader.x = m.x - 1;
        leader.y = m.y;
        now += 1500;
        world.handleMessage(leader.id, { type: 'target', monsterId: m.id, hold: false }, now);
        now += 60;
        world.tick(now);
      }
      expect(stage0.pq!.stageRuntimes![0]!.cleared).toBe(true);
      advanceAllRaiders(stage0);
      expect(leader.zoneId).toBe(stageZoneIds[1]);

      // Chamber 2: Crack Cinder Reliquaries until 5 Ignis Seal Keys found
      const stage1 = zones.get(stageZoneIds[1]!)!;
      const reliquaries = stage1.obelisks.filter((o) => o.kind === 'reliquary');
      expect(reliquaries.length).toBe(8);
      for (const rel of reliquaries) {
        if (stage1.pq!.stageRuntimes![1]!.cleared) break;
        leader.hp = leader.maxHp;
        leader.x = rel.x;
        leader.y = rel.y + 1;
        now += 200;
        world.handleMessage(leader.id, { type: 'interact_obelisk', obeliskId: rel.id }, now);
      }
      expect(stage1.pq!.stageRuntimes![1]!.cleared).toBe(true);
      advanceAllRaiders(stage1);
      expect(leader.zoneId).toBe(stageZoneIds[2]);

      // Chamber 3: Twin Crucible Pylons (-60% shield) + Raid Miniboss Crucible Warden Kael-Vorn
      const stage2 = zones.get(stageZoneIds[2]!)!;
      const warden = Array.from(stage2.monsters.values()).find((m) => m.templateId === 'raid_crucible_warden')!;
      expect(warden).toBeDefined();
      const pylons = stage2.obelisks.filter((o) => o.kind === 'pylon');
      expect(pylons.length).toBe(2);

      const hpShieldedBefore = warden.hp;
      leader.hp = leader.maxHp;
      leader.x = warden.x - 1;
      leader.y = warden.y;
      now += 1500;
      world.handleMessage(leader.id, { type: 'target', monsterId: warden.id, hold: false }, now);
      now += 60;
      world.tick(now);
      const shieldedDmg = hpShieldedBefore - warden.hp;

      for (const py of pylons) {
        raiders[1]!.hp = raiders[1]!.maxHp;
        raiders[1]!.x = py.x;
        raiders[1]!.y = py.y + 1;
        now += 200;
        world.handleMessage(raiders[1]!.id, { type: 'interact_obelisk', obeliskId: py.id }, now);
        expect(py.stateTag).toBe('shattered');
      }

      const hpUnshieldedBefore = warden.hp;
      leader.hp = leader.maxHp;
      leader.x = warden.x - 1;
      leader.y = warden.y;
      now += 1500;
      world.handleMessage(leader.id, { type: 'target', monsterId: warden.id, hold: false }, now);
      now += 60;
      world.tick(now);
      expect(hpUnshieldedBefore - warden.hp).toBeGreaterThan(shieldedDmg * 1.5);

      warden.bossPhase = 2;
      warden.eliteShieldHp = 0;
      warden.hp = 1;
      leader.hp = leader.maxHp;
      leader.x = warden.x - 1;
      leader.y = warden.y;
      now += 1500;
      world.handleMessage(leader.id, { type: 'target', monsterId: warden.id, hold: false }, now);
      now += 60;
      world.tick(now);
      expect(stage2.pq!.stageRuntimes![2]!.cleared).toBe(true);
      advanceAllRaiders(stage2);
      expect(leader.zoneId).toBe(stageZoneIds[3]);

      // Chamber 4: Silence all 3 Choir Ritual Obelisks
      const stage3 = zones.get(stageZoneIds[3]!)!;
      const obelisks = stage3.obelisks.filter((o) => o.kind === 'obelisk');
      expect(obelisks.length).toBe(3);
      for (const ob of obelisks) {
        leader.hp = leader.maxHp;
        leader.x = ob.x;
        leader.y = ob.y + 1;
        now += 200;
        world.handleMessage(leader.id, { type: 'interact_obelisk', obeliskId: ob.id }, now);
        expect(ob.activated).toBe(true);
      }
      expect(stage3.pq!.stageRuntimes![3]!.cleared).toBe(true);
      advanceAllRaiders(stage3);
      expect(leader.zoneId).toBe(stageZoneIds[4]);

      // Chamber 5: Final Raid Boss Ignis-Forged Sovereign Malakor (+ Phase 2)
      const stage4 = zones.get(stageZoneIds[4]!)!;
      const malakor = Array.from(stage4.monsters.values()).find((m) => m.templateId === 'raid_ignis_sovereign')!;
      expect(malakor).toBeDefined();

      malakor.hp = Math.floor(malakor.maxHp * 0.45);
      leader.hp = leader.maxHp;
      leader.x = malakor.x - 1;
      leader.y = malakor.y;
      now += 1500;
      world.handleMessage(leader.id, { type: 'target', monsterId: malakor.id, hold: false }, now);
      now += 60;
      world.tick(now);
      expect(malakor.bossPhase).toBe(2);

      malakor.eliteShieldHp = 0;
      malakor.hp = 1;
      leader.hp = leader.maxHp;
      leader.x = malakor.x - 1;
      leader.y = malakor.y;
      now += 1500;
      world.handleMessage(leader.id, { type: 'target', monsterId: malakor.id, hold: false }, now);
      now += 60;
      world.tick(now);
      expect(stage4.pq!.completed).toBe(true);
      expect(stage4.pq!.bonusRoomActive).toBe(true);

      // Chamber 6: 60s Ash-Vault Raid Treasury (10 Obsidian Raid Chests)
      const vaultZone = zones.get(stageZoneIds[5]!)!;
      expect(vaultZone.pqBonusChests.length).toBe(10);
      expect(vaultZone.pqBonusChests[0]!.label).toContain('Obsidian Raid Chest');
      advanceAllRaiders(stage4);
      expect(leader.zoneId).toBe(stageZoneIds[5]);
      expect(stage4.pq!.returnAt).toBeTruthy();

      // Open 2 raid treasury chests, then let the 60s timer expire to clean up all 6 chambers
      for (let c = 0; c < 2; c++) {
        const ch = vaultZone.pqBonusChests[c]!;
        leader.x = ch.x;
        leader.y = ch.y + 1;
        now += 200;
        world.handleMessage(leader.id, { type: 'pq_open_chest', chestId: ch.id }, now);
        expect(ch.opened).toBe(true);
      }

      const endTime = stage4.pq!.returnAt! + 100;
      world.tick(endTime);
      for (const zId of stageZoneIds) {
        expect(zones.has(zId)).toBe(false);
      }
      return endTime;
    };

    const countItem = (p: PlayerState, tplId: string) =>
      p.inventory.filter((i) => i.templateId === tplId).reduce((acc, i) => acc + i.quantity, 0);

    // Clear #1 (Week 1): ALL 8 guildmates get Weekly Raid Lockout Bonus (1 Raid Core + 20 PQ Tokens)
    const afterClear1 = runFullRaidClear(20_000);
    for (const r of raiders) {
      expect(r.pqClearsById?.ashen_citadel_raid).toBe(1);
      expect(r.raidWeeklyClears?.ashen_citadel_raid).toBeGreaterThan(0);
      expect(countItem(r, 'ashen_citadel_raid_core')).toBe(1);
      expect(countItem(r, 'pq_token')).toBeGreaterThanOrEqual(20); // 12 base + 8 weekly bonus
    }

    // Clear #2 (Practice Run 2 hours later): increments clears & gives base 12 tokens, NO duplicate weekly Raid Core!
    const tokensBeforePractice = countItem(leader, 'pq_token');
    const afterClear2 = runFullRaidClear(afterClear1 + 2 * 60 * 60 * 1000);
    expect(leader.pqClearsById?.ashen_citadel_raid).toBe(2);
    expect(countItem(leader, 'ashen_citadel_raid_core')).toBe(1);
    expect(countItem(leader, 'pq_token')).toBeGreaterThanOrEqual(tokensBeforePractice + 12);
    expect(toastsByPlayer.get(leader.name)!.some((t) => t.includes('practice clear rewards granted'))).toBe(true);

    // Clear #3 (Next Week — 8 days later): Weekly Lockout resets -> awards 2nd guaranteed Raid Core!
    runFullRaidClear(afterClear2 + 8 * 24 * 60 * 60 * 1000);
    expect(leader.pqClearsById?.ashen_citadel_raid).toBe(3);
    expect(countItem(leader, 'ashen_citadel_raid_core')).toBe(2);

    // Raid Milestone claims (3 / repeatable 10 / 25)
    const [m3, m10, m25] = def.milestones!;
    expect(getAvailablePqMilestoneClaims(m3!, 3, 0)).toBe(1);
    world.handleMessage(leader.id, { type: 'pq_claim_milestone', pqId: 'ashen_citadel_raid', milestoneId: m3!.id }, now + 500);
    expect(leader.inventory.some((i) => i.templateId === 'emberforged_sovereign_signet')).toBe(true);

    leader.pqClearsById!.ashen_citadel_raid = 20;
    expect(getAvailablePqMilestoneClaims(m10!, 20, 0)).toBe(2);
    world.handleMessage(leader.id, { type: 'pq_claim_milestone', pqId: 'ashen_citadel_raid', milestoneId: m10!.id }, now + 600);
    expect(leader.inventory.some((i) => i.templateId === 'emberforged_sovereign_mantle')).toBe(true);

    leader.pqClearsById!.ashen_citadel_raid = 25;
    world.handleMessage(leader.id, { type: 'pq_claim_milestone', pqId: 'ashen_citadel_raid', milestoneId: m25!.id }, now + 700);
    expect(leader.inventory.some((i) => i.templateId === 'emberforged_sovereign_crown')).toBe(true);
  });

  it('ships Lv.70 3rd Job Awakening Technical Spec covering all 6 subclasses', () => {
    const specPath = resolve(REPO_ROOT, 'docs/THIRD_JOB_SPEC.md');
    expect(existsSync(specPath)).toBe(true);
    const spec = readFileSync(specPath, 'utf8');
    for (const sub of ['paladin', 'berserker', 'pyromancer', 'cryomancer', 'sniper', 'warden']) {
      expect(spec).toContain(sub);
    }
    for (const job3 of ['templar', 'warlord', 'archmage_fire', 'archmage_ice', 'marksman', 'pathfinder']) {
      expect(spec).toContain(job3);
    }
  });
});
