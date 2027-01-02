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

const ERA4_OVERWORLD_ZONES = [
  'sunscorched_dunes',
  'oasis_haven',
  'dune_caravan_road',
  'mirage_canyon',
  'sunken_obelisk_basin',
  'sunspire_approaches'
] as const;

const ERA4_INTERIORS = ['oasis_caravanserai', 'oasis_sunforge', 'oasis_spice_hall'] as const;

const ERA4_LAIRS = ['lair_scarab_vault', 'lair_mirage_cistern', 'lair_sunspire_crypt'] as const;

const ERA4_STORY_QUEST_IDS = [
  'quest_e4_ch1_oasis_sanctuary',
  'quest_e4_ch2_caravan_ambush',
  'quest_e4_ch3_mirage_lenses',
  'quest_e4_ch4_sunken_obelisks',
  'quest_e4_ch5_fourth_anchor'
] as const;

const ERA4_SIDE_QUEST_IDS = [
  'quest_e4_scarab_vault_delve',
  'quest_e4_oasis_palm_circuit',
  'quest_e4_amara_sun_salve',
  'quest_e4_chef_spice_feast',
  'quest_e4_smith_sunsteel_temper',
  'quest_e4_rashid_aqueduct_toll',
  'quest_e4_leila_mirage_cistern',
  'quest_e4_farid_obelisk_glyphs',
  'quest_e4_sunspire_crypt_seals',
  'quest_e4_archivist_starloom_scrolls',
  'quest_e4_tariq_raid_muster',
  'quest_e4_archon_core_legacy'
] as const;

const ERA4_NEW_NPCS = [
  'npc_oasis_healer',
  'npc_oasis_raid_herald',
  'npc_oasis_scout_nadia',
  'npc_oasis_banker',
  'npc_oasis_archivist',
  'npc_oasis_smith',
  'npc_oasis_chef',
  'npc_caravan_master_rashid',
  'npc_mirage_surveyor_leila',
  'npc_obelisk_scholar_farid',
  'npc_sunspire_raid_herald'
] as const;

const ERA4_DIARY_IDS = [
  'diary_dunes',
  'diary_oasis_haven',
  'diary_dune_caravan_road',
  'diary_mirage_canyon',
  'diary_sunken_obelisk_basin',
  'diary_sunspire_approaches'
] as const;

describe('Era 4 Sunscorched Desert Parity & Second 8-Player Guild Raid (Sunspire Vault)', () => {
  it('delivers painted regional parchment map, all 12 playable spaces, walkability, and client wiring', () => {
    // Painted Layer 2 map asset + client wiring
    const mapAssetPath = resolve(REPO_ROOT, 'packages/client/src/assets/region-sunscorched-desert.webp');
    expect(existsSync(mapAssetPath)).toBe(true);

    const worldMapArtSrc = readFileSync(resolve(REPO_ROOT, 'packages/client/src/ui/worldMapArt.ts'), 'utf8');
    expect(worldMapArtSrc).toContain('region-sunscorched-desert.webp');
    expect(worldMapArtSrc).toContain('sunscorched_desert');

    const scenerySrc = readFileSync(resolve(REPO_ROOT, 'packages/client/src/scenery.ts'), 'utf8');
    expect(scenerySrc).toContain('OASIS_HAVEN_BUILDINGS');

    const musicSrc = readFileSync(resolve(REPO_ROOT, 'packages/client/src/music.ts'), 'utf8');
    expect(musicSrc).toContain('oasis_haven');
    expect(musicSrc).toContain('pq_sunspire_vault_raid');

    // Region & zone graph
    const region = WORLD_MAP_REGION_MAP.sunscorched_desert;
    expect(region).toBeDefined();
    expect(region.hasCustomArtwork).toBe(true);
    expect(region.cropBox).toBeUndefined();
    for (const zId of ERA4_OVERWORLD_ZONES) {
      expect(region.zoneIds).toContain(zId);
      const zMeta = WORLD_MAP_ZONE_MAP[zId];
      expect(zMeta, `WORLD_MAP_ZONE_MAP.${zId}`).toBeDefined();
      expect(zMeta.regionId).toBe('sunscorched_desert');
      expect(ZONE_METADATA[zId], `ZONE_METADATA.${zId}`).toBeDefined();
    }

    // Verify 2x3 desert opposite-edge graph
    const edgeSet = new Set(WORLD_MAP_EDGES.map(([a, b]) => `${a}<->${b}`));
    const hasEdge = (a: string, b: string) => edgeSet.has(`${a}<->${b}`) || edgeSet.has(`${b}<->${a}`);
    expect(hasEdge('sunscorched_dunes', 'oasis_haven')).toBe(true);
    expect(hasEdge('sunscorched_dunes', 'mirage_canyon')).toBe(true);
    expect(hasEdge('oasis_haven', 'dune_caravan_road')).toBe(true);
    expect(hasEdge('dune_caravan_road', 'mirage_canyon')).toBe(true);
    expect(hasEdge('dune_caravan_road', 'sunken_obelisk_basin')).toBe(true);
    expect(hasEdge('mirage_canyon', 'sunspire_approaches')).toBe(true);
    expect(hasEdge('sunken_obelisk_basin', 'sunspire_approaches')).toBe(true);

    // Safe hub check + preserved legacy portals & NPCs
    const oasisBp = OVERWORLD_BLUEPRINTS.oasis_haven;
    expect(oasisBp.map.isSafeZone).toBe(true);
    expect(oasisBp.spawns.length).toBe(0);
    expect(OVERWORLD_BLUEPRINTS.sunscorched_dunes.map.portals.some((p) => p.id === 'portal_dunes_mirage')).toBe(true);
    expect(OVERWORLD_BLUEPRINTS.sunscorched_dunes.map.portals.some((p) => p.id === 'portal_dunes_citadel')).toBe(true);
    expect(OVERWORLD_BLUEPRINTS.sunscorched_dunes.map.portals.some((p) => p.id === 'portal_dunes_oasis')).toBe(true);
    expect(OVERWORLD_BLUEPRINTS.mirage_canyon.map.portals.some((p) => p.id === 'portal_mirage_dunes')).toBe(true);
    expect(OVERWORLD_BLUEPRINTS.sunscorched_dunes.map.npcs.some((n) => n.id === 'npc_zahra')).toBe(true);

    // Hub Task Board covering Era 4 zones
    const oasisBoard = TOWN_QUEST_BOARDS.board_oasis_haven;
    expect(oasisBoard).toBeDefined();
    expect(oasisBoard.zoneId).toBe('oasis_haven');
    expect(oasisBoard.contracts.length).toBeGreaterThanOrEqual(8);

    // All 12 playable spaces exist, have walkable spawns, and all portals/NPCs/spawns are reachable
    for (const zId of ERA4_OVERWORLD_ZONES) {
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
    for (const intId of ERA4_INTERIORS) {
      const bp = INTERIOR_BLUEPRINTS[intId];
      expect(bp, `INTERIOR_BLUEPRINTS.${intId}`).toBeDefined();
      expect(INTERIOR_PARENT_ZONE[intId]).toBe('oasis_haven');
      expect(isBoxWalkable(bp.map, bp.map.spawnX, bp.map.spawnY)).toBe(true);
    }
    for (const lairId of ERA4_LAIRS) {
      const bp = LAIR_BLUEPRINTS[lairId];
      expect(bp, `LAIR_BLUEPRINTS.${lairId}`).toBeDefined();
      expect(ERA4_OVERWORLD_ZONES).toContain(LAIR_PARENT_ZONE[lairId]);
      expect(bp.spawns.length).toBeGreaterThanOrEqual(4);
      expect(isBoxWalkable(bp.map, bp.map.spawnX, bp.map.spawnY)).toBe(true);
    }
  });

  it('delivers 22 Era 4 monsters with weaknesses, 9 gear sets, Tier-3 Raid Masterworks, Era 4 skilling, 12 Slayer tasks & 2 events', () => {
    const era4MonsterIds = [
      'dune_scorpion',
      'desert_raider',
      'sand_djinn',
      'mirage_stalker',
      'wb_dune_colossus',
      'dune_hyena',
      'sun_scarab',
      'scarab_broodmother',
      'caravan_brigand',
      'sandstone_automaton',
      'dune_flameweaver',
      'canyon_wyvern',
      'mirage_siren',
      'cistern_leviathan',
      'obelisk_sentinel',
      'solar_acolyte',
      'sandstorm_elemental',
      'sunspire_anubis_guard',
      'crypt_pharaoh_shade',
      'sunspire_pyromancer',
      'raid_solar_sentinel',
      'raid_sunspire_archon'
    ] as const;
    expect(era4MonsterIds.length).toBe(22);
    for (const mId of era4MonsterIds) {
      expect(MONSTER_TEMPLATES[mId], `MONSTER_TEMPLATES.${mId}`).toBeDefined();
      expect(MONSTER_WEAKNESS_PROFILES[mId], `MONSTER_WEAKNESS_PROFILES.${mId}`).toBeDefined();
    }
    expect(MONSTER_TEMPLATES.raid_solar_sentinel.isBoss).toBe(true);
    expect(MONSTER_TEMPLATES.raid_sunspire_archon.isBoss).toBe(true);
    expect(MONSTER_TEMPLATES.raid_sunspire_archon.level).toBe(80);

    // 9 Era 4 gear sets (1 legacy + 8 new)
    const era4Sets = [
      'sunscorched_nomad',
      'oasis_nomad',
      'caravan_outrider',
      'scarab_carapace',
      'mirage_weaver',
      'obelisk_warden',
      'sandstorm_stalker',
      'sunspire_templar',
      'sunspire_archon'
    ] as const;
    expect(era4Sets.length).toBe(9);
    for (const sId of era4Sets) {
      expect(SET_BONUS_DEFS[sId], `SET_BONUS_DEFS.${sId}`).toBeDefined();
    }

    // Raid Core & Lv.78 Tier-3 Sunspire Raid Weapons + Masterwork Smithing recipes
    expect(BOSS_CORE_TEMPLATE_IDS.has('sunspire_vault_raid_core')).toBe(true);
    expect(ITEM_TEMPLATES.sunspire_vault_raid_core).toBeDefined();
    for (const wepId of ['sunspire_solarblade', 'sunspire_prismstaff', 'sunspire_miragebow'] as const) {
      expect(ITEM_TEMPLATES[wepId], `ITEM_TEMPLATES.${wepId}`).toBeDefined();
      expect(ITEM_TEMPLATES[wepId].minLevel).toBe(78);
      expect(ITEM_TEMPLATES[wepId].requiredJobTier).toBe(3);
      expect(ALL_ARTISAN_RECIPES.some((r) => r.outputTemplateId === wepId)).toBe(true);
    }

    // Era 4 Cooking, Herblore, Runecrafting Imbues, Wayfaring, Farm, Ranch
    expect(COOKING_RECIPES.some((r) => r.outputTemplateId === 'oasis_spiced_tagine')).toBe(true);
    expect(COOKING_RECIPES.some((r) => r.outputTemplateId === 'sunspire_raid_feast')).toBe(true);
    expect(HERBLORE_RECIPES.some((r) => r.outputTemplateId === 'oasis_mirage_tonic')).toBe(true);
    expect(HERBLORE_RECIPES.some((r) => r.outputTemplateId === 'sunspire_raid_elixir')).toBe(true);
    expect(RUNE_IMBUE_DEFS.sunspire_raid_imbue_rune).toBeDefined();
    expect(RUNECRAFTING_RECIPES.some((r) => r.outputTemplateId === 'sunspire_raid_imbue_rune')).toBe(true);
    expect(WAYFARING_OBSTACLES.wayfare_oasis_1).toBeDefined();
    expect(WAYFARING_OBSTACLES.wayfare_oasis_3).toBeDefined();
    expect(WAYFARING_OBSTACLES.wayfare_aqueduct_span).toBeDefined();
    expect(FARM_PLOT_CATALOG.farm_oasis_terrace).toBeDefined();
    expect(RANCH_PEN_CATALOG.ranch_oasis_stables).toBeDefined();

    // >=12 Era 4 Slayer tasks & 2 Era 4 Mini World Events
    const era4Slayer = SLAYER_TASK_POOL.filter((t) => t.minHeroLevel >= 61 && t.minHeroLevel <= 80);
    expect(era4Slayer.length).toBeGreaterThanOrEqual(12);
    expect(MINI_WORLD_EVENTS.some((e) => e.id === 'caravan_spice_surge')).toBe(true);
    expect(MINI_WORLD_EVENTS.some((e) => e.id === 'sunspire_solar_eclipse')).toBe(true);
  });

  it('chains Act 3 -> Act 4 Starloom MSQ (5 chapters) + 12 side quests + 11 living NPCs, and runs Ch.1 live', async () => {
    expect(QUEST_DEFINITIONS.quest_sands_of_compass.nextQuestId).toBe('quest_e4_ch1_oasis_sanctuary');
    expect(QUEST_DEFINITIONS.quest_e4_ch1_oasis_sanctuary.nextQuestId).toBe('quest_e4_ch2_caravan_ambush');
    expect(QUEST_DEFINITIONS.quest_e4_ch2_caravan_ambush.nextQuestId).toBe('quest_e4_ch3_mirage_lenses');
    expect(QUEST_DEFINITIONS.quest_e4_ch3_mirage_lenses.nextQuestId).toBe('quest_e4_ch4_sunken_obelisks');
    expect(QUEST_DEFINITIONS.quest_e4_ch4_sunken_obelisks.nextQuestId).toBe('quest_e4_ch5_fourth_anchor');
    expect(QUEST_DEFINITIONS.quest_e4_ch5_fourth_anchor.nextQuestId).toBe('quest_crown_of_frostpeak');

    // All 11 new Era 4 NPCs have living dialogue scripts with >=2 choices
    for (const npcId of ERA4_NEW_NPCS) {
      const script = NPC_CHARACTER_SCRIPTS[npcId];
      expect(script, `NPC_CHARACTER_SCRIPTS.${npcId}`).toBeDefined();
      expect(script.firstMeeting[0]?.replies?.length ?? 0).toBeGreaterThanOrEqual(2);
      expect(script.casualChat[0]?.replies?.length ?? 0).toBeGreaterThanOrEqual(2);
    }

    // All 17 new Era 4 quests have accept scripts with >=2 choices
    for (const qId of [...ERA4_STORY_QUEST_IDS, ...ERA4_SIDE_QUEST_IDS]) {
      expect(QUEST_DEFINITIONS[qId], `QUEST_DEFINITIONS.${qId}`).toBeDefined();
      const acceptBeats = QUEST_CONVERSATION_SCRIPTS[`accept:${qId}`];
      expect(acceptBeats, `QUEST_CONVERSATION_SCRIPTS[accept:${qId}]`).toBeDefined();
      expect(acceptBeats[0]?.replies?.length ?? 0).toBeGreaterThanOrEqual(2);
    }

    // Live playthrough of Act 4 Chapter 1 (Sunscorched Ch. 1: Sanctuary of the Sunspire Palms)
    const world = new GameWorld(new MemoryCharacterStore(), () => 0.42);
    const hero = await world.addPlayer('OasisHero', 'knight', () => {}, {
      startOnTutorial: false,
      skipTutorial: true
    });
    hero.level = 63;
    hero.baseStats = { str: 140, dex: 45, int: 20, vit: 200 };
    hero.skills.combat.level = 63;
    hero.skills.defense.level = 63;
    hero.maxHp = 8000;
    hero.hp = 8000;
    hero.quests = {
      ...hero.quests,
      quest_sands_of_compass: { status: 'completed', stage: 0, completedAt: 500 }
    };
    hero.zoneId = 'sunscorched_dunes';
    const zahra = OVERWORLD_BLUEPRINTS.sunscorched_dunes.map.npcs.find((n) => n.id === 'npc_zahra')!;
    hero.x = zahra.x;
    hero.y = zahra.y;

    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_zahra', action: 'accept_quest', questId: 'quest_e4_ch1_oasis_sanctuary' },
      1000
    );
    expect(getQuestStatus(hero, 'quest_e4_ch1_oasis_sanctuary')).toBe('in_progress');

    // Travel north from Sunscorched Dunes into Sunspire Oasis
    const zones = getLiveZones(world);
    const dunesZone = zones.get('sunscorched_dunes')!;
    const oasisPortal = findPortal(dunesZone, 'portal_dunes_oasis');
    hero.x = oasisPortal.x;
    hero.y = oasisPortal.y;
    let now = 2000;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: oasisPortal.id }, now);
    world.tick(now + 60);
    expect(hero.zoneId).toBe('oasis_haven');

    // Stage 1: Speak with Dune Scout Nadia in Sunspire Oasis
    const nadia = OVERWORLD_BLUEPRINTS.oasis_haven.map.npcs.find((n) => n.id === 'npc_oasis_scout_nadia')!;
    hero.x = nadia.x;
    hero.y = nadia.y;
    now += 400;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_oasis_scout_nadia', action: 'advance_quest', questId: 'quest_e4_ch1_oasis_sanctuary' },
      now
    );

    // Return south to Sunscorched Dunes and slay 6 Dune Hyenas
    const oasisZone = zones.get('oasis_haven')!;
    const southPortal = findPortal(oasisZone, 'portal_oasis_dunes');
    hero.x = southPortal.x;
    hero.y = southPortal.y;
    now += 400;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: southPortal.id }, now);
    world.tick(now + 60);
    expect(hero.zoneId).toBe('sunscorched_dunes');

    for (let k = 0; k < 6; k++) {
      let hyena = Array.from(dunesZone.monsters.values()).find((m) => m.templateId === 'dune_hyena' && m.hp > 0);
      if (!hyena) {
        (world as unknown as { spawnMonsterInZone: (z: LiveZone, t: string, x: number, y: number) => void }).spawnMonsterInZone(
          dunesZone,
          'dune_hyena',
          12,
          10
        );
        hyena = Array.from(dunesZone.monsters.values()).find((m) => m.templateId === 'dune_hyena' && m.hp > 0)!;
      }
      hyena.hp = 1;
      hero.x = hyena.x - 1;
      hero.y = hyena.y;
      now += 1500;
      world.handleMessage(hero.id, { type: 'target', monsterId: hyena.id, hold: false }, now);
      now += 60;
      world.tick(now);
    }

    // Stage 3: Return to Sunspire Oasis and report to Sun-Herald Tariq
    hero.x = oasisPortal.x;
    hero.y = oasisPortal.y;
    now += 400;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: oasisPortal.id }, now);
    world.tick(now + 60);
    expect(hero.zoneId).toBe('oasis_haven');

    const tariq = OVERWORLD_BLUEPRINTS.oasis_haven.map.npcs.find((n) => n.id === 'npc_oasis_raid_herald')!;
    hero.x = tariq.x;
    hero.y = tariq.y;
    now += 400;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_oasis_raid_herald', action: 'advance_quest', questId: 'quest_e4_ch1_oasis_sanctuary' },
      now
    );

    expect(getQuestStatus(hero, 'quest_e4_ch1_oasis_sanctuary')).toBe('completed');
    expect(hero.inventory.some((i) => i.templateId === 'oasis_nomad_tunic')).toBe(true);
    expect(getTrackedQuestIds(hero)).toContain('quest_e4_ch2_caravan_ambush');
  });

  it('delivers 6/6 Era 4 Zone Diaries, Epic capes in Collection Log & sprites, and live permanent stat perks', async () => {
    const era4Diaries = ZONE_DIARIES.filter((d) => (ERA4_OVERWORLD_ZONES as readonly string[]).includes(d.zoneId));
    expect(era4Diaries.length).toBe(6);

    const allLogIds = new Set(COLLECTION_LOG_CATEGORIES.flatMap((c) => c.templateIds));
    const charSpriteSrc = readFileSync(resolve(REPO_ROOT, 'packages/client/src/characterSprites.ts'), 'utf8');
    const itemSpriteSrc = readFileSync(resolve(REPO_ROOT, 'packages/client/src/itemSprites.ts'), 'utf8');

    for (const dId of ERA4_DIARY_IDS) {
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

    // Live stat perk verification across all 5 new Era 4 Diaries
    const world = new GameWorld(new MemoryCharacterStore(), () => 0.42);
    const hero = await world.addPlayer('DesertDiaryHero', 'wizard', () => {});
    const baseStats = computePlayerStats(hero);
    hero.claimedDiaries = [
      'diary_oasis_haven',
      'diary_dune_caravan_road',
      'diary_mirage_canyon',
      'diary_sunken_obelisk_basin',
      'diary_sunspire_approaches'
    ];
    const perkStats = computePlayerStats(hero);
    // oasis_sanctuary_vigor (+45 HP, +35 MP) + obelisk_resonance (+45 MP, +6 ATK/MAG) + sunspire_radiance (+55 HP, +6% Crit Dmg)
    // + mirage_focus (+3% Crit, +4% Crit Dmg) + caravan_stride (+4% Move Speed)
    expect(perkStats.maxHp).toBe(baseStats.maxHp + 100);
    expect(perkStats.maxMp).toBe(baseStats.maxMp + 80);
    expect(perkStats.attackPower).toBe(baseStats.attackPower + 6);
    expect(perkStats.magicPower).toBe(baseStats.magicPower + 6);
    expect(perkStats.critChance).toBeCloseTo(baseStats.critChance + 3, 4);
    expect(perkStats.critDamageMultiplier).toBeCloseTo(baseStats.critDamageMultiplier + 0.1, 4);
    expect(perkStats.moveSpeedBonus).toBeCloseTo(baseStats.moveSpeedBonus + 0.04, 4);
  });

  it('runs Lutik’s second 8-Player Multi-Party Guild Raid (sunspire_vault_raid) end-to-end with 8 guildmates, 3-Phase Archon Solarius & 7-day weekly lockout', async () => {
    const def = PQ_DEFINITIONS.sunspire_vault_raid;
    expect(def).toBeDefined();
    expect(PQ_LIST.some((p) => p.id === 'sunspire_vault_raid')).toBe(true);
    expect(def.isRaid).toBe(true);
    expect(def.maxPlayers).toBe(8);
    expect(def.multiZone).toBe(true);
    expect(def.stages.length).toBe(6);
    expect(def.raidMasterworkCoreTemplateId).toBe('sunspire_vault_raid_core');

    const world = new GameWorld(new MemoryCharacterStore(), () => 0.25);
    const toastsByPlayer = new Map<string, string[]>();
    const raiders: PlayerState[] = [];
    for (let i = 0; i < 8; i++) {
      const name = `SunRaider${i + 1}`;
      const p = await world.addPlayer(name, i % 3 === 0 ? 'knight' : i % 3 === 1 ? 'wizard' : 'ranger', (m: ServerMessage) => {
        if (m.type === 'toast') {
          const arr = toastsByPlayer.get(name) ?? [];
          arr.push(m.text);
          toastsByPlayer.set(name, arr);
        }
      });
      p.level = 78;
      p.baseStats = { str: 180, dex: 75, int: 60, vit: 280 };
      p.skills.combat.level = 78;
      p.skills.defense.level = 78;
      p.maxHp = 15000;
      p.hp = 15000;
      p.gold = 75000;
      p.zoneId = 'oasis_haven';
      p.x = 19;
      p.y = 13;
      raiders.push(p);
    }

    // Form a Guild and invite all 8 raiders
    const leader = raiders[0]!;
    let now = 10_000;
    world.handleMessage(leader.id, { type: 'guild_create', name: 'Sunspire Stewards', tag: 'SUN' }, now);
    expect(leader.guildId).toBeTruthy();
    for (let i = 1; i < 8; i++) {
      now += 100;
      world.handleMessage(leader.id, { type: 'guild_invite', targetName: raiders[i]!.name }, now);
      now += 100;
      world.handleMessage(raiders[i]!.id, { type: 'guild_respond_invite', accept: true, guildId: leader.guildId! }, now);
      expect(raiders[i]!.guildId).toBe(leader.guildId);
    }

    const runFullSunspireRaid = (startMs: number) => {
      now = startMs;
      for (const r of raiders) {
        r.zoneId = 'oasis_haven';
        r.x = 19;
        r.y = 13;
        r.hp = r.maxHp;
      }
      world.handleMessage(leader.id, { type: 'pq_enter', pqId: 'sunspire_vault_raid' }, now);

      const zones = getLiveZones(world);
      const stage0 = zones.get(leader.zoneId)!;
      expect(stage0?.pq?.isMultiZone).toBe(true);
      expect(stage0.pq!.participantCount).toBe(8);
      const stageZoneIds = stage0.pq!.stageZoneIds!;
      expect(stageZoneIds.length).toBe(6);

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

      // Chamber 1: Defeat 12 Sunspire Outer Colonnade Defenders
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

      // Chamber 2: Unseal Solar Urns until 5 Solar Seal Keys found
      const stage1 = zones.get(stageZoneIds[1]!)!;
      const urns = stage1.obelisks.filter((o) => o.kind === 'reliquary');
      expect(urns.length).toBe(8);
      for (const urn of urns) {
        if (stage1.pq!.stageRuntimes![1]!.cleared) break;
        leader.hp = leader.maxHp;
        leader.x = urn.x;
        leader.y = urn.y + 1;
        now += 200;
        world.handleMessage(leader.id, { type: 'interact_obelisk', obeliskId: urn.id }, now);
      }
      expect(stage1.pq!.stageRuntimes![1]!.cleared).toBe(true);
      advanceAllRaiders(stage1);
      expect(leader.zoneId).toBe(stageZoneIds[2]);

      // Chamber 3: Twin Solar Prism Pylons (-60% shield) + Solar Sentinel Khepri
      const stage2 = zones.get(stageZoneIds[2]!)!;
      const sentinel = Array.from(stage2.monsters.values()).find((m) => m.templateId === 'raid_solar_sentinel')!;
      expect(sentinel).toBeDefined();
      const pylons = stage2.obelisks.filter((o) => o.kind === 'pylon');
      expect(pylons.length).toBe(2);

      const hpShieldedBefore = sentinel.hp;
      leader.hp = leader.maxHp;
      leader.x = sentinel.x - 1;
      leader.y = sentinel.y;
      now += 1500;
      world.handleMessage(leader.id, { type: 'target', monsterId: sentinel.id, hold: false }, now);
      now += 60;
      world.tick(now);
      const shieldedDmg = hpShieldedBefore - sentinel.hp;

      for (const py of pylons) {
        raiders[1]!.hp = raiders[1]!.maxHp;
        raiders[1]!.x = py.x;
        raiders[1]!.y = py.y + 1;
        now += 200;
        world.handleMessage(raiders[1]!.id, { type: 'interact_obelisk', obeliskId: py.id }, now);
        expect(py.stateTag).toBe('shattered');
      }

      const hpUnshieldedBefore = sentinel.hp;
      leader.hp = leader.maxHp;
      leader.x = sentinel.x - 1;
      leader.y = sentinel.y;
      now += 1500;
      world.handleMessage(leader.id, { type: 'target', monsterId: sentinel.id, hold: false }, now);
      now += 60;
      world.tick(now);
      expect(hpUnshieldedBefore - sentinel.hp).toBeGreaterThan(shieldedDmg * 1.5);

      sentinel.bossPhase = 2;
      sentinel.eliteShieldHp = 0;
      sentinel.hp = 1;
      leader.hp = leader.maxHp;
      leader.x = sentinel.x - 1;
      leader.y = sentinel.y;
      now += 1500;
      world.handleMessage(leader.id, { type: 'target', monsterId: sentinel.id, hold: false }, now);
      now += 60;
      world.tick(now);
      expect(stage2.pq!.stageRuntimes![2]!.cleared).toBe(true);
      advanceAllRaiders(stage2);
      expect(leader.zoneId).toBe(stageZoneIds[3]);

      // Chamber 4: Align all 3 Solar Mirror Obelisks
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

      // Chamber 5: Final Raid Boss Sunspire Archon Solarius (Phase 1 -> Phase 2 -> Phase 3 Zenith -> Defeat!)
      const stage4 = zones.get(stageZoneIds[4]!)!;
      const solarius = Array.from(stage4.monsters.values()).find((m) => m.templateId === 'raid_sunspire_archon')!;
      expect(solarius).toBeDefined();

      // Trigger Phase 2 (<=50% HP)
      solarius.hp = Math.floor(solarius.maxHp * 0.45);
      leader.hp = leader.maxHp;
      leader.x = solarius.x - 1;
      leader.y = solarius.y;
      now += 1500;
      world.handleMessage(leader.id, { type: 'target', monsterId: solarius.id, hold: false }, now);
      now += 60;
      world.tick(now);
      expect(solarius.bossPhase).toBe(2);

      // Trigger Phase 3 Zenith Solar Supernova (<=25% HP)
      solarius.eliteShieldHp = 0;
      solarius.hp = Math.floor(solarius.maxHp * 0.22);
      leader.hp = leader.maxHp;
      leader.x = solarius.x - 1;
      leader.y = solarius.y;
      now += 1500;
      world.handleMessage(leader.id, { type: 'target', monsterId: solarius.id, hold: false }, now);
      now += 60;
      world.tick(now);
      expect(solarius.bossPhase).toBe(3);

      // Finish Archon Solarius
      solarius.eliteShieldHp = 0;
      solarius.hp = 1;
      leader.hp = leader.maxHp;
      leader.x = solarius.x - 1;
      leader.y = solarius.y;
      now += 1500;
      world.handleMessage(leader.id, { type: 'target', monsterId: solarius.id, hold: false }, now);
      now += 60;
      world.tick(now);
      expect(stage4.pq!.completed).toBe(true);
      expect(stage4.pq!.bonusRoomActive).toBe(true);

      // Chamber 6: 60s Gilded Sunspire Treasury (10 Gilded Sunspire Raid Chests)
      const vaultZone = zones.get(stageZoneIds[5]!)!;
      expect(vaultZone.pqBonusChests.length).toBe(10);
      expect(vaultZone.pqBonusChests[0]!.label).toContain('Gilded Sunspire Raid Chest');
      advanceAllRaiders(stage4);
      expect(leader.zoneId).toBe(stageZoneIds[5]);
      expect(stage4.pq!.returnAt).toBeTruthy();

      for (let c = 0; c < 2; c++) {
        const ch = vaultZone.pqBonusChests[c]!;
        leader.x = ch.x;
        leader.y = ch.y + 1;
        now += 200;
        world.handleMessage(leader.id, { type: 'pq_open_chest', chestId: ch.id }, now);
        expect(ch.opened).toBe(true);
      }

      // Let 60s treasury timer expire -> clean up all 6 chambers & return to Sunspire Oasis
      const endTime = stage4.pq!.returnAt! + 100;
      world.tick(endTime);
      for (const zId of stageZoneIds) {
        expect(zones.has(zId)).toBe(false);
      }
      expect(leader.zoneId).toBe('oasis_haven');
      return endTime;
    };

    const countItem = (p: PlayerState, tplId: string) =>
      p.inventory.filter((i) => i.templateId === tplId).reduce((acc, i) => acc + i.quantity, 0);

    // Clear #1 (Week 1): ALL 8 guildmates get Weekly Raid Lockout Bonus (1 Raid Core + 26 PQ Tokens: 16 base + 10 weekly)
    const afterClear1 = runFullSunspireRaid(20_000);
    for (const r of raiders) {
      expect(r.pqClearsById?.sunspire_vault_raid).toBe(1);
      expect(r.raidWeeklyClears?.sunspire_vault_raid).toBeGreaterThan(0);
      expect(countItem(r, 'sunspire_vault_raid_core')).toBe(1);
      expect(countItem(r, 'pq_token')).toBeGreaterThanOrEqual(26);
    }

    // Clear #2 (Practice Run 2 hours later): increments clears & grants base 16 tokens, NO duplicate weekly Raid Core!
    const tokensBeforePractice = countItem(leader, 'pq_token');
    const afterClear2 = runFullSunspireRaid(afterClear1 + 2 * 60 * 60 * 1000);
    expect(leader.pqClearsById?.sunspire_vault_raid).toBe(2);
    expect(countItem(leader, 'sunspire_vault_raid_core')).toBe(1);
    expect(countItem(leader, 'pq_token')).toBeGreaterThanOrEqual(tokensBeforePractice + 16);
    expect(toastsByPlayer.get(leader.name)!.some((t) => t.includes('practice clear rewards granted'))).toBe(true);

    // Clear #3 (Next Week — 8 days later): Weekly Lockout resets -> awards 2nd guaranteed Raid Core!
    runFullSunspireRaid(afterClear2 + 8 * 24 * 60 * 60 * 1000);
    expect(leader.pqClearsById?.sunspire_vault_raid).toBe(3);
    expect(countItem(leader, 'sunspire_vault_raid_core')).toBe(2);

    // Raid Milestone claims (3 / repeatable 10 / 25)
    const [m3, m10, m25] = def.milestones!;
    expect(getAvailablePqMilestoneClaims(m3!, 3, 0)).toBe(1);
    world.handleMessage(leader.id, { type: 'pq_claim_milestone', pqId: 'sunspire_vault_raid', milestoneId: m3!.id }, now + 500);
    expect(leader.inventory.some((i) => i.templateId === 'sunspire_archon_signet')).toBe(true);

    leader.pqClearsById!.sunspire_vault_raid = 20;
    expect(getAvailablePqMilestoneClaims(m10!, 20, 0)).toBe(2);
    world.handleMessage(leader.id, { type: 'pq_claim_milestone', pqId: 'sunspire_vault_raid', milestoneId: m10!.id }, now + 600);
    expect(leader.inventory.some((i) => i.templateId === 'sunspire_archon_mantle')).toBe(true);

    leader.pqClearsById!.sunspire_vault_raid = 25;
    world.handleMessage(leader.id, { type: 'pq_claim_milestone', pqId: 'sunspire_vault_raid', milestoneId: m25!.id }, now + 700);
    expect(leader.inventory.some((i) => i.templateId === 'sunspire_archon_crown')).toBe(true);
  });
});
