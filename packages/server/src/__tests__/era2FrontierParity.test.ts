import { describe, expect, it } from 'vitest';
import {
  ALL_ARTISAN_RECIPES,
  BOSS_CORE_TEMPLATE_IDS,
  findPath,
  GameWorld,
  getAvailablePqMilestoneClaims,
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
  PQ_SHOP_STOCK,
  QUEST_CONVERSATION_SCRIPTS,
  QUEST_LIST,
  SET_BONUS_DEFS,
  SLAYER_TASK_POOL,
  TOWN_BOARD_LIST,
  TOWN_QUEST_BOARDS,
  WORLD_BOSS_ROTATION,
  WORLD_MAP_EDGES,
  WORLD_MAP_REGION_MAP,
  WORLD_MAP_ZONE_MAP,
  ZONE_DIARIES,
  ZONE_METADATA,
  type ObeliskState,
  type PortalState,
  type ServerMessage,
  type ZoneMapData
} from '@lutik/shared';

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
  isMultiZone?: boolean;
  stageIndex?: number;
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
  pqBonusChests: Array<{ id: string; x: number; y: number; opened: boolean }>;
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

const ERA2_OVERWORLD_ZONES = [
  'goblin_outpost',
  'frontier_outpost',
  'ironfang_timberlands',
  'sunken_catacombs',
  'bonechill_barrows',
  'ironfang_fortress'
] as const;

const ERA2_INTERIORS = [
  'frontier_outpost_barracks',
  'frontier_outpost_smithy',
  'frontier_outpost_tavern'
] as const;

const ERA2_LAIRS = [
  'lair_goblin_war_tunnel',
  'lair_ironfang_mine',
  'lair_bone_reliquary'
] as const;

const ERA2_NEW_QUEST_IDS = [
  'quest_e2_bastion_arrival',
  'quest_e2_timberland_scouts',
  'quest_e2_war_tunnel_sabotage',
  'quest_e2_foundry_requisition',
  'quest_e2_hex_totems',
  'quest_e2_ironfang_warfront_pq',
  'quest_e2_ironfang_mine_lair',
  'quest_e2_quartermaster_feast',
  'quest_e2_siegebreaker_wall',
  'quest_e2_barrow_vigil',
  'quest_e2_necromancer_grimoire',
  'quest_e2_sunken_sanctum_trial',
  'quest_e2_bone_reliquary_lair',
  'quest_e2_fortress_assault',
  'quest_e2_warlord_crown',
  'quest_e2_frontier_masterwork'
] as const;

const ERA2_NEW_NPCS = [
  'npc_frontier_healer',
  'npc_frontier_pq_guide',
  'npc_frontier_archivist',
  'npc_tracker_halen',
  'npc_gravewarden_orla',
  'npc_siegebreaker_garrik',
  'npc_frontier_banker',
  'npc_marshal_vance',
  'npc_frontier_smith',
  'npc_frontier_merchant'
] as const;

describe('Era 2 Frontier & Crypts Content Parity (#159, #160, #161)', () => {
  it('delivers all 6 Era 2 overworld zones, 3 Frontier Bastion interiors, and 3 hidden lairs with synced metadata and reachable portals (#159)', () => {
    const region = WORLD_MAP_REGION_MAP.frontier_crypts;
    expect(region).toBeDefined();
    expect(region.zoneIds.length).toBe(6);

    for (const zId of ERA2_OVERWORLD_ZONES) {
      expect(region.zoneIds).toContain(zId);
      const bp = OVERWORLD_BLUEPRINTS[zId];
      expect(bp, `OVERWORLD_BLUEPRINTS.${zId}`).toBeDefined();
      expect(ZONE_METADATA[zId], `ZONE_METADATA.${zId}`).toBeDefined();
      expect(ZONE_METADATA[zId]!.name).toBe(bp.map.name);
      expect(WORLD_MAP_ZONE_MAP[zId], `WORLD_MAP_ZONE_MAP.${zId}`).toBeDefined();
      expect(WORLD_MAP_ZONE_MAP[zId]!.regionId).toBe('frontier_crypts');
      expect(isBoxWalkable(bp.map, bp.map.spawnX, bp.map.spawnY), `${zId} spawn walkable`).toBe(true);
    }

    // Frontier Bastion is a safe hub with 3 enterable interiors
    const bastion = OVERWORLD_BLUEPRINTS.frontier_outpost;
    expect(bastion.map.isSafeZone).toBe(true);
    expect(bastion.spawns.length).toBe(0);

    for (const intId of ERA2_INTERIORS) {
      const ibp = INTERIOR_BLUEPRINTS[intId];
      expect(ibp, `INTERIOR_BLUEPRINTS.${intId}`).toBeDefined();
      expect(ibp.map.isInterior).toBe(true);
      expect(ibp.map.isSafeZone).toBe(true);
      expect(INTERIOR_PARENT_ZONE[intId]).toBe('frontier_outpost');
      expect(ZONE_METADATA[intId], `ZONE_METADATA.${intId}`).toBeDefined();

      const door = bastion.map.portals.find((p) => p.targetZoneId === intId);
      expect(door, `Frontier Bastion doorway -> ${intId}`).toBeDefined();
      expect(findPath(bastion.map, bastion.map.spawnX, bastion.map.spawnY, door!.x, door!.y).length).toBeGreaterThan(0);
      expect(isBoxWalkable(ibp.map, door!.targetX, door!.targetY)).toBe(true);
    }

    // All 3 Era 2 hidden lairs map cleanly to Era 2 parent zones
    for (const lairId of ERA2_LAIRS) {
      expect(LAIR_BLUEPRINTS[lairId], `LAIR_BLUEPRINTS.${lairId}`).toBeDefined();
      expect(ERA2_OVERWORLD_ZONES).toContain(LAIR_PARENT_ZONE[lairId]);
      expect(ZONE_METADATA[lairId], `ZONE_METADATA.${lairId}`).toBeDefined();
    }

    // Verify new World Map edges connect Frontier Bastion, Timberlands, Barrows, and Fortress
    const hasEdge = (a: string, b: string) =>
      WORLD_MAP_EDGES.some(([u, v]) => (u === a && v === b) || (u === b && v === a));
    expect(hasEdge('goblin_outpost', 'frontier_outpost')).toBe(true);
    expect(hasEdge('frontier_outpost', 'ironfang_timberlands')).toBe(true);
    expect(hasEdge('goblin_outpost', 'bonechill_barrows')).toBe(true);
    expect(hasEdge('sunken_catacombs', 'bonechill_barrows')).toBe(true);
    expect(hasEdge('ironfang_timberlands', 'ironfang_fortress')).toBe(true);
    expect(hasEdge('bonechill_barrows', 'ironfang_fortress')).toBe(true);
  });

  it('delivers 24+ Era 2 monsters, World Boss Warlord Krag, 9 Era 2 gear sets, 8 new crafting recipes, 5 slayer tasks, and 2 mini world events (#160)', () => {
    const era2ZoneTagSet = new Set<string>([
      ...ERA2_OVERWORLD_ZONES,
      ...ERA2_LAIRS,
      'pq_warfront',
      'pq_sanctum'
    ]);
    const era2Monsters = Object.values(MONSTER_TEMPLATES).filter((m) =>
      (m.zoneTags ?? []).some((t) => era2ZoneTagSet.has(t))
    );
    expect(era2Monsters.length).toBeGreaterThanOrEqual(24);
    for (const m of era2Monsters) {
      expect(MONSTER_WEAKNESS_PROFILES[m.id], `weakness profile for ${m.id}`).toBeDefined();
    }

    // Missing Era 2 World Boss closed: Warlord Krag in Ironfang Fortress
    const kragRot = WORLD_BOSS_ROTATION.find((e) => e.templateId === 'wb_goblin_warlord');
    expect(kragRot).toBeDefined();
    expect(kragRot!.zoneId).toBe('ironfang_fortress');
    expect(kragRot!.spawnX).toBe(19);
    expect(kragRot!.spawnY).toBe(13);
    expect(isBoxWalkable(OVERWORLD_BLUEPRINTS.ironfang_fortress.map, kragRot!.spawnX, kragRot!.spawnY)).toBe(true);
    expect(MONSTER_TEMPLATES.wb_goblin_warlord.drops.some((d) => d.templateId === 'warlord_ironfang_core' && d.chance >= 1)).toBe(true);
    expect(BOSS_CORE_TEMPLATE_IDS.has('warlord_ironfang_core')).toBe(true);

    // 9 Era 2 gear sets
    const era2Sets = [
      'goblin_cutthroat',
      'crypt_warden',
      'frontier_artisan',
      'ironfang_vanguard',
      'shamanic_hexweave',
      'timberland_stalker',
      'warfront_siegebreaker',
      'barrowbound_revenant',
      'warlord_ironfang'
    ] as const;
    for (const setId of era2Sets) {
      expect(SET_BONUS_DEFS[setId], `SET_BONUS_DEFS.${setId}`).toBeDefined();
      const pieces = Object.values(ITEM_TEMPLATES).filter((it) => it.setId === setId);
      expect(pieces.length, `${setId} has >= 2 pieces`).toBeGreaterThanOrEqual(2);
    }

    // Masterwork & Frontier Artisan recipes
    const newRecipeOutputs = [
      'frontier_artisan_hood',
      'frontier_artisan_coat',
      'frontier_prospector_ring',
      'ironfang_warcleaver',
      'ironfang_siegebow',
      'ironfang_hexstaff',
      'warlord_ironfang_crown',
      'warlord_ironfang_warplate'
    ];
    for (const outId of newRecipeOutputs) {
      expect(ITEM_TEMPLATES[outId], `ITEM_TEMPLATES.${outId}`).toBeDefined();
      expect(ALL_ARTISAN_RECIPES.some((r) => r.outputTemplateId === outId), `crafting recipe for ${outId}`).toBe(true);
    }

    // 5 new Era 2 Slayer tasks & 2 new Era 2 Mini World Events
    const newSlayerIds = ['goblin_bruiser', 'goblin_shaman', 'ironfang_siegebreaker', 'barrow_ghoul', 'ossuary_reaver'];
    for (const mId of newSlayerIds) {
      expect(SLAYER_TASK_POOL.some((t) => t.monsterTemplateId === mId), `slayer task for ${mId}`).toBe(true);
    }
    expect(MINI_WORLD_EVENTS.some((e) => e.id === 'ironfang_warfront_surge')).toBe(true);
    expect(MINI_WORLD_EVENTS.some((e) => e.id === 'timberland_iron_boom')).toBe(true);
  });

  it('delivers 16 multi-stage Era 2 quests, 10 living NPCs, 2nd Era 2 Zone Diary, and expanded Era 2 Hub Board (#160)', () => {
    // 10 new living NPCs with rich first-meeting choices
    const allNpcIds = new Set<string>();
    for (const bp of [...Object.values(OVERWORLD_BLUEPRINTS), ...Object.values(INTERIOR_BLUEPRINTS)]) {
      for (const npc of bp.map.npcs) allNpcIds.add(npc.id);
    }
    for (const npcId of ERA2_NEW_NPCS) {
      expect(allNpcIds.has(npcId), `${npcId} placed in world`).toBe(true);
      const script = NPC_CHARACTER_SCRIPTS[npcId];
      expect(script, `NPC_CHARACTER_SCRIPTS.${npcId}`).toBeDefined();
      expect(script!.firstMeeting[0]?.replies?.length ?? 0).toBeGreaterThanOrEqual(2);
      expect(script!.casualChat.length).toBeGreaterThanOrEqual(1);
    }

    // 16 new Era 2 quests with accept + turn-in dialogue scripts
    for (const qId of ERA2_NEW_QUEST_IDS) {
      const q = QUEST_LIST.find((x) => x.id === qId);
      expect(q, `QUEST_LIST.${qId}`).toBeDefined();
      expect(allNpcIds.has(q!.startNpcId), `${qId} startNpc exists`).toBe(true);
      expect(QUEST_CONVERSATION_SCRIPTS[`accept:${qId}`], `accept script for ${qId}`).toBeDefined();
      for (const st of q!.stages) {
        if (st.objective.kind === 'talk_npc' || st.objective.kind === 'deliver_item') {
          expect(allNpcIds.has(st.objective.npcId), `${qId}:${st.id} npc exists`).toBe(true);
          expect(
            QUEST_CONVERSATION_SCRIPTS[`stage:${qId}:${st.id}`],
            `stage script for ${qId}:${st.id}`
          ).toBeDefined();
        }
      }
    }

    // 2nd Era 2 Zone Diary
    const frontierDiary = ZONE_DIARIES.find((d) => d.id === 'diary_frontier_bastion');
    expect(frontierDiary).toBeDefined();
    expect(frontierDiary!.perkId).toBe('frontier_bastion_valor');
    expect(ITEM_TEMPLATES[frontierDiary!.rewardCapeTemplateId]).toBeDefined();

    // Expanded Era 2 Hub Task Board while preserving 7 regional boards invariant
    expect(TOWN_BOARD_LIST.length).toBe(9);
    const e2Board = TOWN_QUEST_BOARDS.board_goblin_outpost;
    expect(e2Board.contracts.length).toBe(12);
    expect((e2Board.localRequests ?? []).length).toBe(14);
  });

  it('runs a party through all 6 chambers of the flagship Ironfang Warfront Multi-Zone PQ and enforces 3/10/25 Eyewear milestones (#161)', async () => {
    // Fractured Belfry remains first; Ironfang Warfront is registered as a 6-stage multi-zone PQ
    expect(PQ_LIST[0]?.id).toBe('fractured_belfry');
    const def = PQ_DEFINITIONS.ironfang_warfront;
    expect(def).toBeDefined();
    expect(def.minLevel).toBe(26);
    expect(def.multiZone).toBe(true);
    expect(def.stages.length).toBe(6);
    expect(def.milestones?.length).toBe(3);

    // Exclusive eyewear rewards are NOT purchasable with generic PQ tokens
    const shopIds = new Set(PQ_SHOP_STOCK.map((o) => o.templateId));
    for (const m of def.milestones!) {
      expect(shopIds.has(m.templateId)).toBe(false);
      expect(ITEM_TEMPLATES[m.templateId]?.slot).toBe('eyewear');
    }

    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.35);
    const msgs: ServerMessage[] = [];
    const p1 = await world.addPlayer('WarfrontLead', 'knight', (m) => msgs.push(m));
    const p2 = await world.addPlayer('WarfrontSage', 'wizard', () => {});

    // Level gate: Lv.25 rejected
    p1.level = 25;
    world.handleMessage(p1.id, { type: 'pq_enter', pqId: 'ironfang_warfront' }, 500);
    expect(p1.zoneId).not.toContain('ironfang_warfront');

    // Raise party to Lv.32 & form party
    for (const hero of [p1, p2]) {
      hero.level = 32;
      hero.baseStats = { str: 80, dex: 50, int: 60, vit: 65 };
      hero.hp = hero.maxHp;
      hero.mp = hero.maxMp;
    }
    world.handleMessage(p1.id, { type: 'party_create' }, 700);
    world.handleMessage(p2.id, { type: 'party_join', partyId: p1.partyId! }, 750);

    let now = 1000;
    world.handleMessage(p1.id, { type: 'pq_enter', pqId: 'ironfang_warfront' }, now);
    now += 60;
    world.tick(now);

    const zones = getLiveZones(world);
    const stage0 = zones.get(p1.zoneId)!;
    expect(stage0.pq?.isMultiZone).toBe(true);
    const stageZoneIds = stage0.pq!.stageZoneIds!;
    expect(stageZoneIds.length).toBe(6);
    expect(world.getStats().activePqInstances).toBe(1);

    // Strictly one-way forward portals across Chambers 1..5
    for (let idx = 0; idx < 5; idx++) {
      const z = zones.get(stageZoneIds[idx]!)!;
      const nextPortal = findPortal(z, 'portal_pq_next');
      expect(nextPortal.targetZoneId).toBe(stageZoneIds[idx + 1]);
      expect(nextPortal.locked).toBe(true);
    }

    const walkPartyNext = (fromZone: LiveZone) => {
      const portal = findPortal(fromZone, 'portal_pq_next');
      expect(portal.locked).toBe(false);
      now += 1500;
      for (const hero of [p1, p2]) {
        hero.x = portal.x;
        hero.y = portal.y;
        world.handleMessage(hero.id, { type: 'use_portal', portalId: portal.id }, now);
      }
      now += 60;
      world.tick(now);
    };

    // Stage 1: Outer Siege Barricade (kill_count 10)
    const s1Mobs = Array.from(stage0.monsters.values());
    expect(s1Mobs.length).toBeGreaterThanOrEqual(10);
    for (let i = 0; i < 10; i++) {
      const m = s1Mobs[i]!;
      m.hp = 1;
      p1.x = m.x - 1;
      p1.y = m.y;
      now += 1500;
      world.handleMessage(p1.id, { type: 'target', monsterId: m.id, hold: false }, now);
      now += 60;
      world.tick(now);
    }
    expect(stage0.pq!.stageRuntimes![0]!.cleared).toBe(true);
    walkPartyNext(stage0);
    expect(p1.zoneId).toBe(stageZoneIds[1]);

    // Stage 2: Munitions Cache Yard (search_reliquaries: 5 Siege Detonators, traps spawn warfront_sapper)
    const stage1 = zones.get(stageZoneIds[1]!)!;
    expect(stage1.obelisks.filter((o) => o.kind === 'reliquary').length).toBe(8);
    for (const crate of stage1.obelisks) {
      if (stage1.pq!.stageRuntimes![1]!.cleared) break;
      p1.x = crate.x;
      p1.y = crate.y + 1;
      now += 200;
      world.handleMessage(p1.id, { type: 'interact_obelisk', obeliskId: crate.id }, now);
    }
    expect(stage1.pq!.stageRuntimes![1]!.cleared).toBe(true);
    walkPartyNext(stage1);
    expect(p1.zoneId).toBe(stageZoneIds[2]);

    // Stage 3: Twin-Pylon Rampart (2 Shield Pylons + ironfang_siege_captain)
    const stage2 = zones.get(stageZoneIds[2]!)!;
    const captain = Array.from(stage2.monsters.values()).find((m) => m.templateId === 'ironfang_siege_captain')!;
    expect(captain).toBeDefined();
    const pylons = stage2.obelisks.filter((o) => o.kind === 'pylon');
    expect(pylons.length).toBe(2);

    const hpShieldedBefore = captain.hp;
    p1.x = captain.x - 1;
    p1.y = captain.y;
    now += 1500;
    world.handleMessage(p1.id, { type: 'target', monsterId: captain.id, hold: false }, now);
    now += 60;
    world.tick(now);
    const shieldedDmg = hpShieldedBefore - captain.hp;

    for (const py of pylons) {
      p2.x = py.x;
      p2.y = py.y + 1;
      now += 200;
      world.handleMessage(p2.id, { type: 'interact_obelisk', obeliskId: py.id }, now);
      expect(py.stateTag).toBe('shattered');
    }

    const hpUnshieldedBefore = captain.hp;
    now += 1500;
    world.handleMessage(p1.id, { type: 'target', monsterId: captain.id, hold: false }, now);
    now += 60;
    world.tick(now);
    expect(hpUnshieldedBefore - captain.hp).toBeGreaterThan(shieldedDmg * 1.5);

    captain.hp = 1;
    now += 1500;
    world.handleMessage(p1.id, { type: 'target', monsterId: captain.id, hold: false }, now);
    now += 60;
    world.tick(now);
    expect(stage2.pq!.stageRuntimes![2]!.cleared).toBe(true);
    walkPartyNext(stage2);
    expect(p1.zoneId).toBe(stageZoneIds[3]);

    // Stage 4: War-Horn Signal Gallery (activate_obelisks: 3 War-Horn Beacons)
    const stage3 = zones.get(stageZoneIds[3]!)!;
    const beacons = stage3.obelisks.filter((o) => o.kind === 'obelisk');
    expect(beacons.length).toBe(3);
    for (const b of beacons) {
      p1.x = b.x;
      p1.y = b.y + 1;
      now += 200;
      world.handleMessage(p1.id, { type: 'interact_obelisk', obeliskId: b.id }, now);
      expect(b.activated).toBe(true);
    }
    expect(stage3.pq!.stageRuntimes![3]!.cleared).toBe(true);
    walkPartyNext(stage3);
    expect(p1.zoneId).toBe(stageZoneIds[4]);

    // Stage 5: Overlord's Siege Deck (Final Boss Overlord Vragh + Phase 2 adds)
    const stage4 = zones.get(stageZoneIds[4]!)!;
    const boss = Array.from(stage4.monsters.values()).find((m) => m.templateId === 'overlord_vragh_boss')!;
    expect(boss).toBeDefined();

    boss.hp = Math.floor(boss.maxHp * 0.45);
    p1.x = boss.x - 1;
    p1.y = boss.y;
    now += 1500;
    world.handleMessage(p1.id, { type: 'target', monsterId: boss.id, hold: false }, now);
    now += 60;
    world.tick(now);
    expect(boss.bossPhase).toBe(2);

    boss.eliteShieldHp = 0;
    boss.hp = 1;
    now += 1500;
    world.handleMessage(p1.id, { type: 'target', monsterId: boss.id, hold: false }, now);
    now += 60;
    world.tick(now);
    expect(stage4.pq!.completed).toBe(true);
    expect(stage4.pq!.bonusRoomActive).toBe(true);
    expect(p1.pqClearsById?.ironfang_warfront).toBe(1);
    expect(p2.pqClearsById?.ironfang_warfront).toBe(1);

    // Stage 6: Ironfang Spoils Vault (10 treasure chests + cleanup)
    const vaultZone = zones.get(stageZoneIds[5]!)!;
    expect(vaultZone.pqBonusChests.length).toBe(10);
    walkPartyNext(stage4);
    expect(p1.zoneId).toBe(stageZoneIds[5]);

    const goldBefore = p1.gold;
    for (let i = 0; i < 3; i++) {
      const ch = vaultZone.pqBonusChests[i]!;
      p1.x = ch.x;
      p1.y = ch.y + 1;
      now += 200;
      world.handleMessage(p1.id, { type: 'pq_open_chest', chestId: ch.id }, now);
      expect(ch.opened).toBe(true);
    }
    expect(p1.gold).toBeGreaterThan(goldBefore);

    world.tick(stage4.pq!.returnAt! + 100);
    for (const zId of stageZoneIds) {
      expect(zones.has(zId)).toBe(false);
    }
    expect(world.getStats().activePqInstances).toBe(0);

    // Multi-clear exclusive Eyewear milestone claims (3, repeatable 10, 25)
    const [m3, m10, m25] = def.milestones!;
    p1.pqClearsById = { ironfang_warfront: 3 };
    expect(getAvailablePqMilestoneClaims(m3!, 3, 0)).toBe(1);
    world.handleMessage(p1.id, { type: 'pq_claim_milestone', pqId: 'ironfang_warfront', milestoneId: m3!.id }, now + 500);
    expect(p1.inventory.some((i) => i.templateId === 'ironfang_scout_goggles')).toBe(true);

    p1.pqClearsById.ironfang_warfront = 20;
    expect(getAvailablePqMilestoneClaims(m10!, 20, 0)).toBe(2);
    world.handleMessage(p1.id, { type: 'pq_claim_milestone', pqId: 'ironfang_warfront', milestoneId: m10!.id }, now + 600);
    world.handleMessage(p1.id, { type: 'pq_claim_milestone', pqId: 'ironfang_warfront', milestoneId: m10!.id }, now + 700);
    expect(p1.inventory.filter((i) => i.templateId === 'warfront_tactician_visor').length).toBe(2);

    p1.pqClearsById.ironfang_warfront = 25;
    world.handleMessage(p1.id, { type: 'pq_claim_milestone', pqId: 'ironfang_warfront', milestoneId: m25!.id }, now + 800);
    expect(p1.inventory.some((i) => i.templateId === 'sovereign_ironfang_visor')).toBe(true);
  });
});
