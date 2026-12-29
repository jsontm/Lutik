import { describe, expect, it } from 'vitest';
import {
  computePlayerStats,
  createItemInstance,
  createNewPlayer,
  ensureDailyBountiesState,
  GameWorld,
  getPlayerXpMultiplier,
  getSkillGuide,
  MemoryCharacterStore,
  MINI_WORLD_EVENTS,
  normalizeLoadedPlayer,
  QUEST_DEFINITIONS,
  SLAYER_UNLOCK_DEFS,
  type PlayerState,
  type ServerMessage
} from '@lutik/shared';

describe('Tier 1 Server, Shared & Economy Bug Fixes', () => {
  it('applies Guild Hall upgrade combat bonuses (+ATK/+MAG) to computePlayerStats and clears them on leave', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    await world.init();

    const msgs: ServerMessage[] = [];
    const leader = await world.addPlayer('HallLeader', 'knight', (m) => msgs.push(m));
    leader.gold = 50000;
    const baseStats = computePlayerStats(leader, 1000);

    world.handleMessage(leader.id, { type: 'guild_create', name: 'Iron Bastion', tag: 'IRON' }, 1100);
    expect(leader.guildId).toBeTruthy();

    // Level up guild & seed treasury so all three stat upgrades are affordable
    const guildMap = (world as unknown as { guilds: Map<string, any> }).guilds;
    const guild = guildMap.get(leader.guildId!)!;
    guild.level = 5;
    guild.treasuryGold = 50000;
    leader.guildLevel = 5;

    const preUpgradeStats = computePlayerStats(leader, 1200);
    world.handleMessage(leader.id, { type: 'guild_hall_upgrade', upgradeId: 'master_forge' }, 1300);
    world.handleMessage(leader.id, { type: 'guild_hall_upgrade', upgradeId: 'runic_altar' }, 1310);
    world.handleMessage(leader.id, { type: 'guild_hall_upgrade', upgradeId: 'war_banner' }, 1320);

    expect(leader.guildHallUpgrades).toEqual(expect.arrayContaining(['master_forge', 'runic_altar', 'war_banner']));
    const upgradedStats = computePlayerStats(leader, 1400);
    // master_forge (+8 ATK) + war_banner (+6 ATK) = +14 ATK; runic_altar (+8 MAG) + war_banner (+6 MAG) = +14 MAG
    expect(upgradedStats.attackPower - preUpgradeStats.attackPower).toBe(14);
    expect(upgradedStats.magicPower - preUpgradeStats.magicPower).toBe(14);

    // Leaving the guild clears guildHallUpgrades immediately
    world.handleMessage(leader.id, { type: 'guild_leave' }, 1500);
    expect(leader.guildHallUpgrades).toEqual([]);
    const afterLeaveStats = computePlayerStats(leader, 1600);
    expect(afterLeaveStats.attackPower).toBe(baseStats.attackPower);
    expect(afterLeaveStats.magicPower).toBe(baseStats.magicPower);
  });

  it('grants +10% Character XP from diary_caldera in getPlayerXpMultiplier', () => {
    const hero = createNewPlayer('CalderaHero', 'wizard');
    const baseMult = getPlayerXpMultiplier(hero, 1000);
    hero.claimedDiaries = ['diary_caldera'];
    const boostedMult = getPlayerXpMultiplier(hero, 1000);
    expect(boostedMult - baseMult).toBeCloseTo(0.1, 6);
  });

  it('preserves unexpired buffs and spell cooldowns across normalizeLoadedPlayer while pruning expired ones', () => {
    const hero = createNewPlayer('RelogHero', 'ranger');
    const now = Date.now();
    hero.buffs = [
      { id: 'expired_food', name: 'Expired Roast', expiresAt: now - 5000, attackBonus: 10 },
      { id: 'active_food', name: 'Active Roast', expiresAt: now + 60_000, attackBonus: 12 }
    ];
    hero.spellCooldowns = {
      expired_spell: now - 2000,
      active_spell: now + 45_000
    };

    const normalized = normalizeLoadedPlayer(hero);
    expect(normalized.buffs.map((b) => b.id)).toEqual(['active_food']);
    expect(normalized.spellCooldowns.expired_spell).toBeUndefined();
    expect(normalized.spellCooldowns.active_spell).toBe(now + 45_000);
  });

  it('rejects offline player mail to a misspelled non-existent hero without deducting gold or items', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    await world.init();

    const msgs: ServerMessage[] = [];
    const alice = await world.addPlayer('AliceMail', 'knight', (m) => msgs.push(m));
    alice.gold = 500;
    const sword = createItemInstance('iron_runeblade', { id: 'mail_sword_1' });
    alice.inventory.push(sword);

    world.handleMessage(
      alice.id,
      {
        type: 'mail_send',
        recipientName: 'TotallyFakeHero',
        subject: 'Misspelled',
        body: 'Do not void my sword!',
        gold: 200,
        itemId: sword.id
      },
      2000
    );

    // Allow the async store.load verification promise to settle
    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(alice.gold).toBe(500);
    expect(alice.inventory.some((it) => it.id === sword.id)).toBe(true);
    const warnToast = [...msgs]
      .reverse()
      .find((m) => m.type === 'toast' && m.text.includes('was not found'));
    expect(warnToast).toBeTruthy();
  });

  it('cleans up guild leadership, empty guilds, GE listings, and buy orders when a character is deleted', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    await world.init();

    const leader = await world.addPlayer('DoomedLeader', 'knight', () => {});
    const member = await world.addPlayer('LoyalMember', 'wizard', () => {});
    leader.gold = 20000;
    member.gold = 5000;

    // Leader creates guild, invites member, member accepts
    world.handleMessage(leader.id, { type: 'guild_create', name: 'Phoenix Guard', tag: 'PHX' }, 1000);
    world.handleMessage(leader.id, { type: 'guild_invite', targetName: member.name }, 1050);
    world.handleMessage(member.id, { type: 'guild_respond_invite', guildId: leader.guildId!, accept: true }, 1100);

    // Leader posts a GE listing and a buy order
    const helm = createItemInstance('iron_coif', { id: 'ge_helm_1' });
    leader.inventory.push(helm);
    world.handleMessage(leader.id, { type: 'market_list_item', itemId: helm.id, priceGold: 150 }, 1200);
    world.handleMessage(
      leader.id,
      { type: 'market_place_buy_order', templateId: 'health_potion', quantity: 5, maxUnitPrice: 20 },
      1300
    );

    const internal = world as unknown as {
      guilds: Map<string, any>;
      marketListings: any[];
      marketBuyOrders: any[];
    };
    expect(internal.marketListings.some((l) => l.sellerId === leader.id)).toBe(true);
    expect(internal.marketBuyOrders.some((o) => o.buyerId === leader.id)).toBe(true);

    // Disconnect & cleanup deleted leader -> member promoted, GE listings & buy orders scrubbed
    const guildId = leader.guildId!;
    await world.removePlayer(leader.id, { skipSave: true });
    world.cleanupDeletedCharacter(leader.id, leader.name);

    const survivingGuild = internal.guilds.get(guildId);
    expect(survivingGuild).toBeTruthy();
    expect(survivingGuild.leaderId).toBe(member.id);
    expect(survivingGuild.members.length).toBe(1);
    expect(survivingGuild.members[0].rank).toBe('leader');
    expect(internal.marketListings.some((l) => l.sellerId === leader.id)).toBe(false);
    expect(internal.marketBuyOrders.some((o) => o.buyerId === leader.id)).toBe(false);

    // Deleting the last remaining member disbands the guild cleanly
    await world.removePlayer(member.id, { skipSave: true });
    world.cleanupDeletedCharacter(member.id, member.name);
    expect(internal.guilds.has(guildId)).toBe(false);
  });

  it('removes disconnecting players from active map BEFORE async store.save completes', async () => {
    let releaseSave: (() => void) | undefined;
    let delaySaves = false;
    const baseStore = new MemoryCharacterStore();
    const slowStore: MemoryCharacterStore = Object.assign(Object.create(Object.getPrototypeOf(baseStore)), baseStore, {
      save: async (state: PlayerState) => {
        if (delaySaves) {
          await new Promise<void>((resolve) => {
            releaseSave = resolve;
          });
        }
        await baseStore.save(state);
      }
    });

    const world = new GameWorld(slowStore, () => 0.5);
    await world.init();
    const hero = await world.addPlayer('SlowSaveHero', 'ranger', () => {});
    expect(world.getPlayer(hero.id)).toBeTruthy();

    delaySaves = true;
    const removePromise = world.removePlayer(hero.id);
    // Synchronously evicted before slow DB write finishes!
    expect(world.getPlayer(hero.id)).toBeNull();

    releaseSave?.();
    await removePromise;
  });

  it('omits unchanged resourceNodes from 20Hz snapshot deltas', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    await world.init();

    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('DeltaHero', 'knight', (m) => msgs.push(m));
    const initialState = [...msgs].reverse().find((m) => m.type === 'state');
    expect(initialState && initialState.type === 'state' && Array.isArray(initialState.snapshot.resourceNodes)).toBe(true);

    msgs.length = 0;
    world.tick(Date.now() + 100);
    const deltaState = [...msgs].reverse().find((m) => m.type === 'state');
    expect(deltaState && deltaState.type === 'state').toBe(true);
    if (deltaState && deltaState.type === 'state') {
      expect(deltaState.snapshotDelta).toBe(true);
      expect(deltaState.snapshot.resourceNodes).toBeUndefined();
    }
    expect(hero.id).toBeTruthy();
  });

  it('counts goblin_outpost kills toward slay_frontier daily bounty and keeps guide/event/MSQ data consistent', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    await world.init();

    const hero = await world.addPlayer('FrontierHero', 'knight', () => {});
    hero.zoneId = 'goblin_outpost';
    const now = Date.now();
    // Seed daily bounties with a slay_frontier task explicitly so the test is date-independent
    hero.dailyBounties = ensureDailyBountiesState(hero.dailyBounties, now);
    hero.dailyBounties.tasks[0] = {
      id: 'combat_frontier_4',
      category: 'combat',
      metric: 'slay_frontier',
      title: 'Frontier Vanguard',
      description: 'Slay 4 frontier monsters.',
      target: 4,
      progress: 0,
      rewardGold: 150,
      rewardXp: 180,
      claimed: false
    };

    const outpostZone = (world as unknown as { zones: Map<string, any> }).zones.get('goblin_outpost')!;
    const mon = Array.from(outpostZone.monsters.values())[0] as any;
    expect(mon).toBeTruthy();

    const sp = (world as unknown as { players: Map<string, any> }).players.get(hero.id)!;
    (world as unknown as { handleMonsterDeath: Function }).handleMonsterDeath(sp, outpostZone, mon, now);
    const afterFrontier = hero.dailyBounties.tasks.find((b) => b.metric === 'slay_frontier')?.progress ?? 0;
    expect(afterFrontier).toBe(1);

    // Slayer guide matches SLAYER_UNLOCK_DEFS constants
    const slayerGuide = getSkillGuide('slayer');
    const superiorDef = SLAYER_UNLOCK_DEFS.superior_foes;
    const helmDef = SLAYER_UNLOCK_DEFS.slayer_helm;
    const slayerGuideText = JSON.stringify(slayerGuide);
    expect(slayerGuideText).toContain(`${superiorDef.cost} Slayer Points`);
    expect(slayerGuideText).toContain(`${helmDef.cost} Slayer Points`);

    // Mini events use real zone names (no stale Ironpeak Foothills / Whisperwood Forest)
    const eventText = JSON.stringify(MINI_WORLD_EVENTS);
    expect(eventText).not.toContain('Ironpeak Foothills');
    expect(eventText).not.toContain('Whisperwood Forest');

    // Main Story progression chain is strictly monotonic in order, level, and nextQuestId linkage
    const chainIds = [
      'quest_msq_01_valenhold_call',
      'quest_msq_02_tools_of_trade',
      'quest_msq_03_forge_and_fang',
      'quest_first_job_trial',
      'quest_msq_04b_belfry_echoes',
      'quest_msq_04_goblin_front',
      'quest_msq_05_crypt_expedition',
      'quest_msq_ashen_vanguard',
      'quest_sands_of_compass'
    ];
    const chain = chainIds.map((id) => QUEST_DEFINITIONS[id]!);
    for (let i = 1; i < chain.length; i++) {
      expect(chain[i]).toBeDefined();
      expect(chain[i - 1].nextQuestId).toBe(chain[i].id);
      expect(chain[i].order).toBeGreaterThan(chain[i - 1].order);
      expect(chain[i].requirements.minLevel ?? 1).toBeGreaterThanOrEqual(chain[i - 1].requirements.minLevel ?? 1);
    }
  });
});
