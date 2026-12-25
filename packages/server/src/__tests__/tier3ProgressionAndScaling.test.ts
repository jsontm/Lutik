import { describe, expect, it } from 'vitest';
import {
  canAllocateSkillNode,
  computePlayerStats,
  createNewPlayer,
  createPqMapTemplate,
  GameWorld,
  GEAR_TIER_BANDS,
  generateProceduralRift,
  getParagonMaxPoints,
  getParagonPointGate,
  getParagonPointsSpent,
  getSkillBranchesForTier,
  getSkillNodesForClass,
  getTotalEarnedSp,
  getTotalSpentSp,
  getZoneSignpostTheme,
  getZoneWorldProps,
  GUILD_CREATE_COST,
  HERBLORE_RECIPES,
  isBoxWalkable,
  ITEM_TEMPLATES,
  MAX_CHARACTER_LEVEL,
  MAX_RIFT_TIER,
  MINI_WORLD_EVENTS,
  MONSTER_TEMPLATES,
  OVERWORLD_BLUEPRINTS,
  PARAGON_BRANCHES,
  PARAGON_NODES,
  PARAGON_UNLOCK_LEVEL,
  PQ_DEFINITIONS,
  RIFT_TIERS,
  RUNECRAFTING_RECIPES,
  SET_BONUS_DEFS,
  SLAYER_POOL_BY_MONSTER,
  SMITHING_RECIPES,
  WORLD_BOSS_ROTATION,
  WORLD_MAP_EDGES,
  WORLD_MAP_REGIONS,
  WORLD_MAP_ZONE_MAP,
  type CharacterStore,
  type GuildState,
  type JobTier,
  type MarketPersistState,
  type PlayerState,
  type ServerMessage
} from '@lutik/shared';

function maxTierPoints(player: PlayerState, tier: JobTier): void {
  if (!player.skillRanks) player.skillRanks = {};
  const branches = getSkillBranchesForTier(player.classId, tier, player.subClass);
  const allNodes = getSkillNodesForClass(player.classId, player.subClass);
  for (const br of branches) {
    const nodes = allNodes.filter((n) => n.branchId === br.id);
    const chosenGroups = new Set<string>();
    for (const n of nodes) {
      if (n.exclusiveGroup) {
        if (chosenGroups.has(n.exclusiveGroup)) continue;
        chosenGroups.add(n.exclusiveGroup);
      }
      player.skillRanks[n.id] = n.maxRank;
    }
  }
}

class ScalingSpyStore implements CharacterStore {
  private players = new Map<string, PlayerState>();
  private guilds = new Map<string, GuildState>();
  private market: MarketPersistState = {
    listings: [],
    buyOrders: [],
    mailbox: [],
    recentSales: [],
    playerMail: []
  };

  listAllCalls = 0;
  saveGuildsCalls = 0;
  dirtyGuildBatches: Array<{ upsertIds: string[]; deleteIds: string[] }> = [];

  async load(name: string): Promise<PlayerState | null> {
    const found = this.players.get(name.toLowerCase());
    return found ? structuredClone(found) : null;
  }

  async save(player: PlayerState): Promise<void> {
    this.players.set(player.name.toLowerCase(), structuredClone(player));
  }

  async listAllCharacters(): Promise<PlayerState[]> {
    this.listAllCalls += 1;
    return Array.from(this.players.values()).map((p) => structuredClone(p));
  }

  async loadGuilds(): Promise<GuildState[]> {
    return Array.from(this.guilds.values()).map((g) => structuredClone(g));
  }

  async saveGuilds(guilds: GuildState[]): Promise<void> {
    this.saveGuildsCalls += 1;
    this.guilds.clear();
    for (const g of guilds) this.guilds.set(g.id, structuredClone(g));
  }

  async saveDirtyGuilds(upserts: GuildState[], deleteIds: string[]): Promise<void> {
    this.dirtyGuildBatches.push({
      upsertIds: upserts.map((g) => g.id),
      deleteIds: [...deleteIds]
    });
    for (const g of upserts) this.guilds.set(g.id, structuredClone(g));
    for (const id of deleteIds) this.guilds.delete(id);
  }

  async loadMarket(): Promise<MarketPersistState> {
    return structuredClone(this.market);
  }

  async saveMarket(state: MarketPersistState): Promise<void> {
    this.market = structuredClone(state);
  }

  seedMarket(state: MarketPersistState): void {
    this.market = structuredClone(state);
  }
}

describe('Tier 3 Progression, Era 6 Content & Server Scaling', () => {
  it('provides a Lv.40-200 Paragon Mastery sink with strict gating, batch allocation, and full Lv.200 point absorption', async () => {
    expect(PARAGON_UNLOCK_LEVEL).toBe(40);
    expect(PARAGON_BRANCHES).toHaveLength(4);
    expect(PARAGON_NODES).toHaveLength(12);
    expect(getParagonMaxPoints()).toBe(400);

    const store = new ScalingSpyStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('ParagonKnight', 'knight', (m) => msgs.push(m));

    // Gate 1: Lv.39 with 2nd job still blocked by Lv.40 unlock
    hero.level = 39;
    hero.jobTier = 2;
    hero.subClass = 'paladin';
    maxTierPoints(hero, 0);
    maxTierPoints(hero, 1);
    maxTierPoints(hero, 2);
    const tooLow = canAllocateSkillNode(hero, 'pg_warlord_might');
    expect(tooLow.ok).toBe(false);
    expect(tooLow.reason).toContain('Level 40');

    // Gate 2: Lv.40 without 2nd job blocked
    hero.level = 40;
    hero.jobTier = 1;
    hero.subClass = null;
    const noSecondJob = canAllocateSkillNode(hero, 'pg_warlord_might');
    expect(noSecondJob.ok).toBe(false);
    expect(noSecondJob.reason).toContain('2nd Job');

    // Gate 3: Lv.40 + 2nd job with unmaxed 2nd job tree blocked
    hero.jobTier = 2;
    hero.subClass = 'paladin';
    hero.skillRanks = {};
    maxTierPoints(hero, 0);
    maxTierPoints(hero, 1);
    const gateCheck = getParagonPointGate(hero);
    expect(gateCheck.blocked).toBe(true);
    const blockedByPrior = canAllocateSkillNode(hero, 'pg_warlord_might');
    expect(blockedByPrior.ok).toBe(false);

    // Unlock: max 2nd job tree, reach Lv.50 so plenty of points exist
    maxTierPoints(hero, 2);
    hero.level = 50;
    hero.unspentSp = getTotalEarnedSp(hero.level, 2) - getTotalSpentSp(hero);
    expect(hero.unspentSp).toBeGreaterThanOrEqual(20);
    expect(getParagonPointGate(hero).blocked).toBe(false);
    expect(canAllocateSkillNode(hero, 'pg_warlord_might').ok).toBe(true);

    const beforeStats = computePlayerStats(hero);
    world.handleMessage(hero.id, { type: 'allocate_sp', nodeId: 'pg_warlord_might', amount: 5 }, 1000);
    expect(hero.skillRanks['pg_warlord_might']).toBe(5);
    expect(getParagonPointsSpent(hero)).toBe(5);

    const afterStats = computePlayerStats(hero);
    expect(afterStats.attackPower).toBeGreaterThan(beforeStats.attackPower);
    expect(afterStats.magicPower).toBeGreaterThan(beforeStats.magicPower);

    // Prerequisite check: pg_warlord_crit requires 10 ranks in pg_warlord_might
    expect(canAllocateSkillNode(hero, 'pg_warlord_crit').ok).toBe(false);
    world.handleMessage(hero.id, { type: 'allocate_sp', nodeId: 'pg_warlord_might', amount: 5 }, 1100);
    expect(hero.skillRanks['pg_warlord_might']).toBe(10);
    expect(canAllocateSkillNode(hero, 'pg_warlord_crit').ok).toBe(true);

    // Lv.200 absorption check: total capacity across Beginner+1st+2nd+Paragon >= total earned points at Lv.200
    const totalEarnedAt200 = getTotalEarnedSp(MAX_CHARACTER_LEVEL, 2);
    const nonParagonMax = getTotalSpentSp(hero) - getParagonPointsSpent(hero);
    expect(nonParagonMax + getParagonMaxPoints()).toBeGreaterThanOrEqual(totalEarnedAt200);
  });

  it('ships complete Era 6 Starlight Shoals zone, gear set, World Boss, Slayer tasks, Era 3 PQ, Mini Events, Crafting & 14 Rift Tiers', () => {
    // 1. Starlight Shoals zone & bidirectional portal with Starlight Cove
    const shoals = OVERWORLD_BLUEPRINTS.starlight_shoals;
    const cove = OVERWORLD_BLUEPRINTS.starlight_cove;
    expect(shoals).toBeDefined();
    expect(isBoxWalkable(shoals.map, shoals.map.spawnX, shoals.map.spawnY)).toBe(true);
    expect(shoals.spawns.length).toBeGreaterThanOrEqual(6);
    expect((shoals.map.resourceNodes ?? []).length).toBeGreaterThanOrEqual(5);
    expect(getZoneSignpostTheme(shoals.map)).toBe('starlight');
    expect((getZoneWorldProps('starlight_shoals') ?? []).length).toBeGreaterThanOrEqual(8);

    const coveToShoals = cove.map.portals.find((p) => p.targetZoneId === 'starlight_shoals');
    const shoalsToCove = shoals.map.portals.find((p) => p.targetZoneId === 'starlight_cove');
    expect(coveToShoals).toBeDefined();
    expect(shoalsToCove).toBeDefined();
    expect(isBoxWalkable(shoals.map, coveToShoals!.targetX, coveToShoals!.targetY)).toBe(true);
    expect(isBoxWalkable(cove.map, shoalsToCove!.targetX, shoalsToCove!.targetY)).toBe(true);

    // World map region & edge wiring
    expect(WORLD_MAP_ZONE_MAP.starlight_shoals).toBeDefined();
    const seaRegion = WORLD_MAP_REGIONS.find((r) => r.id === 'starlight_sea');
    expect(seaRegion?.zoneIds).toContain('starlight_shoals');
    expect(
      WORLD_MAP_EDGES.some(
        ([a, b]) =>
          (a === 'starlight_cove' && b === 'starlight_shoals') ||
          (a === 'starlight_shoals' && b === 'starlight_cove')
      )
    ).toBe(true);

    // 2. Era 6 gear, set bonus, Gear Tier Bands playable status, World Boss, Slayer
    expect(SET_BONUS_DEFS.starlight_sovereign.pieceIds).toHaveLength(4);
    for (const id of [
      'astral_tideblade',
      'astral_tidestaff',
      'astral_tidebow',
      'starlight_sovereign_helm',
      'starlight_sovereign_plate',
      'starlight_sovereign_cloak',
      'starlight_sovereign_ring'
    ]) {
      expect(ITEM_TEMPLATES[id], `missing ${id}`).toBeDefined();
    }
    const band110 = GEAR_TIER_BANDS.find((b) => b.reqLevel === 110);
    const band120 = GEAR_TIER_BANDS.find((b) => b.reqLevel === 120);
    expect(band110?.status).toBe('playable');
    expect(band120?.status).toBe('playable');

    expect(MONSTER_TEMPLATES.wb_starlight_serpent.level).toBe(118);
    expect(WORLD_BOSS_ROTATION.some((wb) => wb.templateId === 'wb_starlight_serpent')).toBe(true);
    expect(SLAYER_POOL_BY_MONSTER.tidal_stalker).toBeDefined();
    expect(SLAYER_POOL_BY_MONSTER.abyssal_tidecaller).toBeDefined();
    expect(SLAYER_POOL_BY_MONSTER.astral_leviathan_guard).toBeDefined();
    expect(SLAYER_POOL_BY_MONSTER.ashen_warlord_boss?.isBossTask).toBe(true);
    expect(SLAYER_POOL_BY_MONSTER.wb_starlight_serpent?.isBossTask).toBe(true);
    expect(SLAYER_POOL_BY_MONSTER.wb_caldera_wyrm?.isBossTask).toBe(true);

    // 3. Era 3 Ashen Bastion PQ & arena template
    expect(PQ_DEFINITIONS.ashen_bastion.minLevel).toBe(45);
    expect(MONSTER_TEMPLATES.ashen_warlord_boss.isBoss).toBe(true);
    const pqMap = createPqMapTemplate('pq_ashen_bastion', 'pq_test_ashen');
    expect(isBoxWalkable(pqMap.map, pqMap.map.spawnX, pqMap.map.spawnY)).toBe(true);

    // 4. Era 2, 3, and 6 Mini World Events
    const miniIds = new Set(MINI_WORLD_EVENTS.map((e) => e.id));
    expect(miniIds.has('catacomb_eclipse')).toBe(true);
    expect(miniIds.has('ashen_warfront_surge')).toBe(true);
    expect(miniIds.has('starlight_tide_surge')).toBe(true);

    // 5. Era 3, 5, 6 & Apex Lv.155-180 Crafting Parity
    const smithIds = new Set(SMITHING_RECIPES.map((r) => r.id));
    expect(smithIds.has('smith_citadel_broadsword')).toBe(true);
    expect(smithIds.has('smith_glacier_greatsword')).toBe(true);
    expect(smithIds.has('smith_astral_tideblade')).toBe(true);
    expect(smithIds.has('smith_starlight_sovereign_plate')).toBe(true);
    expect(smithIds.has('smith_apex_whetstone_bundle')).toBe(true);
    expect(smithIds.has('smith_sovereign_starlight_stones')).toBe(true);
    expect(HERBLORE_RECIPES.some((r) => r.id === 'brew_apex_caldera_batch')).toBe(true);
    expect(RUNECRAFTING_RECIPES.some((r) => r.id === 'craft_sovereign_wrath_batch')).toBe(true);

    // 6. Rifts extended to Tier 14 (Lv.190) including Tier IX Starlight Shoals Rift
    expect(MAX_RIFT_TIER).toBe(14);
    expect(RIFT_TIERS).toHaveLength(14);
    expect(RIFT_TIERS[8].name).toContain('Starlight');
    expect(RIFT_TIERS[13].recommendedLevel).toBe(190);
    const rift9 = generateProceduralRift('rift_t9_test', 9, 42);
    const rift14 = generateProceduralRift('rift_t14_test', 14, 99);
    expect(isBoxWalkable(rift9.map, rift9.map.spawnX, rift9.map.spawnY)).toBe(true);
    expect(isBoxWalkable(rift14.map, rift14.map.spawnX, rift14.map.spawnY)).toBe(true);
  });

  it('keeps hiscores TTL cache warm across routine saves, flushes only dirty guilds, and prunes claimed mail after 14 days', async () => {
    const store = new ScalingSpyStore();
    const now = 1_750_000_000_000;
    const DAY = 24 * 60 * 60 * 1000;

    // Seed 4 mail entries before world.init()
    store.seedMarket({
      listings: [],
      buyOrders: [],
      mailbox: [],
      recentSales: [],
      playerMail: [
        {
          id: 'mail_claimed_old',
          senderId: 's1',
          senderName: 'Sender',
          recipientName: 'Alpha',
          subject: 'Old Claimed',
          body: 'Should be pruned after 14d',
          sentAt: now - 15 * DAY,
          claimed: true
        },
        {
          id: 'mail_claimed_fresh',
          senderId: 's1',
          senderName: 'Sender',
          recipientName: 'Alpha',
          subject: 'Fresh Claimed',
          body: 'Should survive (<14d)',
          sentAt: now - 5 * DAY,
          claimed: true
        },
        {
          id: 'mail_unclaimed_20d',
          senderId: 's1',
          senderName: 'Sender',
          recipientName: 'Alpha',
          subject: 'Unclaimed 20d',
          body: 'Should survive (<30d)',
          gold: 50,
          sentAt: now - 20 * DAY,
          claimed: false
        },
        {
          id: 'mail_unclaimed_31d',
          senderId: 's1',
          senderName: 'Sender',
          recipientName: 'Alpha',
          subject: 'Ancient Unclaimed',
          body: 'Should be pruned (>30d)',
          gold: 50,
          sentAt: now - 31 * DAY,
          claimed: false
        }
      ]
    });

    const world = new GameWorld(store, () => 0.5);
    await world.init();

    // 1. Mail pruning via world.tick
    world.tick(now);
    const savedMarket = await store.loadMarket();
    const remainingIds = (savedMarket.playerMail ?? []).map((m) => m.id);
    expect(remainingIds).toEqual(['mail_claimed_fresh', 'mail_unclaimed_20d']);

    // 2. Hiscores TTL cache survives routine flushDirtySaves while overlaying live online players
    const alice = await world.addPlayer('Alpha', 'knight', () => {});
    const bob = await world.addPlayer('Beta', 'wizard', () => {});
    alice.gold = GUILD_CREATE_COST + 500;
    bob.gold = GUILD_CREATE_COST + 500;

    const baselineListCalls = store.listAllCalls;
    await world.computeHiscores('combat', alice.id, now);
    expect(store.listAllCalls).toBe(baselineListCalls + 1);

    // Mutate Alice & flush dirty saves — hiscores cache should stay warm inside 15s TTL!
    alice.level = 25;
    await world.flushDirtySaves();
    const hsMid = await world.computeHiscores('combat', alice.id, now + 5_000);
    expect(store.listAllCalls).toBe(baselineListCalls + 1);
    expect(hsMid.entries.find((e) => e.id === alice.id)?.primaryValue).toBe(25);

    // After 15s TTL expires, computeHiscores refreshes from store
    await world.computeHiscores('combat', alice.id, now + 20_000);
    expect(store.listAllCalls).toBe(baselineListCalls + 2);

    // Manual invalidation also forces refresh
    world.invalidateHiscoresCache();
    await world.computeHiscores('combat', alice.id, now + 21_000);
    expect(store.listAllCalls).toBe(baselineListCalls + 3);

    // 3. Incremental dirty-guild flushing (only modified or disbanded guild IDs are written)
    world.handleMessage(alice.id, { type: 'guild_create', name: 'Dawn Watch', tag: 'DAWN' }, now);
    world.handleMessage(bob.id, { type: 'guild_create', name: 'Dusk Order', tag: 'DUSK' }, now);
    await world.flushDirtySaves();
    expect(store.saveGuildsCalls).toBe(0);
    expect(store.dirtyGuildBatches).toHaveLength(1);
    expect(store.dirtyGuildBatches[0].upsertIds).toHaveLength(2);
    const guildBId = bob.guildId!;

    // Mutate ONLY Guild B -> flush writes ONLY Guild B (not Guild A!)
    world.handleMessage(bob.id, { type: 'guild_set_motd', motd: 'Only B changed' }, now + 100);
    await world.flushDirtySaves();
    expect(store.dirtyGuildBatches).toHaveLength(2);
    expect(store.dirtyGuildBatches[1].upsertIds).toEqual([guildBId]);
    expect(store.dirtyGuildBatches[1].deleteIds).toEqual([]);

    // Disband Guild B -> flush sends deleteIds: [guildBId], upsertIds: []
    world.handleMessage(bob.id, { type: 'guild_leave' }, now + 200);
    await world.flushDirtySaves();
    expect(store.dirtyGuildBatches).toHaveLength(3);
    expect(store.dirtyGuildBatches[2].upsertIds).toEqual([]);
    expect(store.dirtyGuildBatches[2].deleteIds).toEqual([guildBId]);

    const persistedGuilds = await store.loadGuilds();
    expect(persistedGuilds).toHaveLength(1);
    expect(persistedGuilds[0].name).toBe('Dawn Watch');
  });
});
