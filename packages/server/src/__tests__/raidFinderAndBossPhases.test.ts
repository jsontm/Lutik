import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  GameWorld,
  getIsoUtcWeekKey,
  getNextIsoUtcWeekResetMs,
  isRaidWeeklyCoreClaimed,
  MAX_RAID_PLAYERS,
  MemoryCharacterStore,
  PQ_DEFINITIONS,
  RAID_LIST,
  RAID_SHIELD_BREAK_VULN_MS,
  type PlayerState,
  type PqInstanceInfo,
  type RaidLobbyState,
  type ServerMessage,
  type ZoneMapData
} from '@lutik/shared';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const REPO_ROOT = resolve(__dirname, '../../../..');

interface LiveMonster {
  id: string;
  templateId: string;
  name: string;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  isBoss?: boolean;
  bossPhase?: 1 | 2 | 3;
  eliteShieldHp?: number;
  staggeredUntil?: number;
  vulnerableUntil?: number;
  telegraph?: {
    label?: string;
    interruptible?: boolean;
    triggersAt: number;
  } | null;
}

interface LiveZone {
  id: string;
  map: ZoneMapData;
  monsters: Map<string, LiveMonster>;
  pq: {
    def: { id: string; isRaid?: boolean };
    participantCount: number;
    stageZoneIds?: string[];
    completed: boolean;
    returnAt: number | null;
  } | null;
}

function getLiveZones(world: GameWorld): Map<string, LiveZone> {
  return (world as unknown as { zones: Map<string, LiveZone> }).zones;
}

function countItem(p: PlayerState, tplId: string): number {
  return p.inventory.filter((i) => i.templateId === tplId).reduce((sum, i) => sum + i.quantity, 0);
}

describe('Cross-Party 8-Player Raid Finder, ISO UTC Weekly Reset & 3-Phase Raid Boss Mechanics', () => {
  it('computes deterministic Monday 00:00 UTC ISO-8601 week keys & reset boundaries across year rollovers', () => {
    const sunBeforeMidnight = Date.UTC(2027, 0, 3, 23, 55, 0); // Sun Jan 3, 2027 (ISO 2026-W53)
    const monAfterMidnight = Date.UTC(2027, 0, 4, 0, 5, 0); // Mon Jan 4, 2027 (ISO 2027-W01)
    const expectedMonReset = Date.UTC(2027, 0, 4, 0, 0, 0);

    expect(getIsoUtcWeekKey(sunBeforeMidnight)).toBe('2026-W53');
    expect(getIsoUtcWeekKey(monAfterMidnight)).toBe('2027-W01');
    expect(getNextIsoUtcWeekResetMs(sunBeforeMidnight)).toBe(expectedMonReset);
    expect(getNextIsoUtcWeekResetMs(monAfterMidnight)).toBe(Date.UTC(2027, 0, 11, 0, 0, 0));

    const clears = { ashen_citadel_raid: sunBeforeMidnight };
    expect(isRaidWeeklyCoreClaimed(clears, 'ashen_citadel_raid', sunBeforeMidnight + 180_000)).toBe(true);
    expect(isRaidWeeklyCoreClaimed(clears, 'ashen_citadel_raid', monAfterMidnight)).toBe(false);
    expect(RAID_LIST.some((r) => r.id === 'ashen_citadel_raid')).toBe(true);
  });

  it('enforces Frontier Gate, Guild-Only access, strict 8-player cross-party cap, Ready Check, kick & leader transfer', async () => {
    // 1) Frontier Gate at maxLiveEra = 2 seals Era 3 Raid Lobby creation
    const gatedWorld = new GameWorld(new MemoryCharacterStore(), () => 0.42, { maxLiveEra: 2 });
    const gatedToasts: string[] = [];
    const gatedHero = await gatedWorld.addPlayer('GatedRaider', 'knight', (m: ServerMessage) => {
      if (m.type === 'toast') gatedToasts.push(m.text);
    });
    gatedHero.level = 58;
    gatedHero.zoneId = 'valenhold';
    gatedWorld.handleMessage(gatedHero.id, { type: 'raid_create', pqId: 'ashen_citadel_raid' }, 10_000);
    expect(gatedToasts.some((t) => t.includes('Sealed Until Era 3'))).toBe(true);

    // 2) Open realm: 9 heroes across 2 guilds, multiple parties, and multiple zones
    const world = new GameWorld(new MemoryCharacterStore(), () => 0.42, { maxLiveEra: 10 });
    const toastsByPlayer = new Map<string, string[]>();
    const lobbyByPlayer = new Map<string, RaidLobbyState | null>();
    const listByPlayer = new Map<string, RaidLobbyState[]>();
    const heroes: PlayerState[] = [];

    const startZones = ['valenhold', 'frontier_bastion', 'vanguard_camp'];
    for (let i = 0; i < 9; i++) {
      const name = `CrossHero${i + 1}`;
      const p = await world.addPlayer(name, i % 3 === 0 ? 'knight' : i % 3 === 1 ? 'wizard' : 'ranger', (m: ServerMessage) => {
        if (m.type === 'toast') {
          const arr = toastsByPlayer.get(name) ?? [];
          arr.push(m.text);
          toastsByPlayer.set(name, arr);
        } else if (m.type === 'raid_lobby_state') {
          lobbyByPlayer.set(name, m.lobby);
        } else if (m.type === 'raid_list_state') {
          listByPlayer.set(name, m.lobbies);
        }
      });
      p.level = 58;
      p.gold = 50_000;
      p.zoneId = startZones[i % startZones.length]!;
      p.x = 12;
      p.y = 12;
      heroes.push(p);
    }

    let now = 20_000;
    // Put heroes into two separate guilds & two separate 4-player parties + solo players
    world.handleMessage(heroes[0]!.id, { type: 'guild_create', name: 'Crimson Watch', tag: 'CRW' }, now);
    now += 100;
    world.handleMessage(heroes[4]!.id, { type: 'guild_create', name: 'Azure Dawn', tag: 'AZD' }, now);
    now += 100;
    world.handleMessage(heroes[0]!.id, { type: 'guild_invite', targetName: heroes[1]!.name }, now);
    now += 100;
    world.handleMessage(heroes[1]!.id, { type: 'guild_respond_invite', accept: true, guildId: heroes[0]!.guildId! }, now);
    now += 100;
    // Party A (heroes 0 & 1) and Party B (heroes 2 & 3)
    world.handleMessage(heroes[0]!.id, { type: 'party_create' }, now);
    world.handleMessage(heroes[2]!.id, { type: 'party_create' }, now);
    expect(heroes[0]!.partyId).toBeTruthy();
    expect(heroes[2]!.partyId).toBeTruthy();
    expect(heroes[0]!.partyId).not.toBe(heroes[2]!.partyId);

    // Guild-Only lobby test: hero 0 hosts [CRW] Guild-Only -> hero 4 ([AZD]) rejected, hero 1 ([CRW]) accepted!
    now += 100;
    world.handleMessage(heroes[0]!.id, { type: 'raid_create', pqId: 'ashen_citadel_raid', guildOnly: true, note: 'Guild run' }, now);
    const guildLobby = lobbyByPlayer.get(heroes[0]!.name)!;
    expect(guildLobby).toBeTruthy();
    expect(guildLobby.guildOnly).toBe(true);
    expect(guildLobby.guildTag).toBe('CRW');
    // Outsider does not see guild-only lobby in raid_list_state and cannot join even by lobbyId
    expect((listByPlayer.get(heroes[4]!.name) ?? []).some((l) => l.id === guildLobby.id)).toBe(false);
    world.handleMessage(heroes[4]!.id, { type: 'raid_join', lobbyId: guildLobby.id }, now + 50);
    expect(lobbyByPlayer.get(heroes[4]!.name)).toBeFalsy();
    expect(toastsByPlayer.get(heroes[4]!.name)!.some((t) => t.includes('restricted to members of guild [CRW]'))).toBe(true);
    // Guildmate joins cleanly
    world.handleMessage(heroes[1]!.id, { type: 'raid_join', lobbyId: guildLobby.id }, now + 100);
    expect(lobbyByPlayer.get(heroes[1]!.name)?.members.length).toBe(2);
    // Disband guild-only lobby via both leaving
    world.handleMessage(heroes[0]!.id, { type: 'raid_leave' }, now + 150);
    // Leadership auto-transfers to hero 1!
    expect(lobbyByPlayer.get(heroes[1]!.name)?.leaderId).toBe(heroes[1]!.id);
    world.handleMessage(heroes[1]!.id, { type: 'raid_leave' }, now + 200);
    expect(lobbyByPlayer.get(heroes[1]!.name)).toBeNull();

    // Cross-Party Public 8-Player Lobby test
    now += 500;
    world.handleMessage(
      heroes[0]!.id,
      { type: 'raid_create', pqId: 'ashen_citadel_raid', guildOnly: false, note: 'Cross-party weekly clear!' },
      now
    );
    const pubLobby = lobbyByPlayer.get(heroes[0]!.name)!;
    expect(pubLobby).toBeTruthy();
    expect(pubLobby.guildOnly).toBe(false);
    expect(pubLobby.maxPlayers).toBe(MAX_RAID_PLAYERS);

    // Join heroes 1..7 (reaching 8/8 across distinct parties, guilds & zones)
    for (let i = 1; i < 8; i++) {
      now += 50;
      world.handleMessage(heroes[i]!.id, { type: 'raid_join', lobbyId: pubLobby.id }, now);
    }
    expect(lobbyByPlayer.get(heroes[0]!.name)?.members.length).toBe(8);

    // 9th player MUST be cleanly rejected!
    now += 50;
    world.handleMessage(heroes[8]!.id, { type: 'raid_join', lobbyId: pubLobby.id }, now);
    expect(lobbyByPlayer.get(heroes[8]!.name)).toBeFalsy();
    expect(toastsByPlayer.get(heroes[8]!.name)!.some((t) => t.includes('Raid Lobby is full (8/8 raiders)'))).toBe(true);

    // Launching while members are not ready MUST fail with Ready Check toast
    now += 50;
    world.handleMessage(heroes[0]!.id, { type: 'raid_launch' }, now);
    expect(heroes[0]!.zoneId).toBe('valenhold');
    expect(toastsByPlayer.get(heroes[0]!.name)!.some((t) => t.includes('Waiting for Ready Check'))).toBe(true);

    // Leader kicks hero 7 -> hero 8 takes the open 8th slot!
    now += 50;
    world.handleMessage(heroes[0]!.id, { type: 'raid_kick', memberId: heroes[7]!.id }, now);
    expect(lobbyByPlayer.get(heroes[7]!.name)).toBeNull();
    expect(lobbyByPlayer.get(heroes[0]!.name)?.members.length).toBe(7);

    now += 50;
    world.handleMessage(heroes[8]!.id, { type: 'raid_join', lobbyId: pubLobby.id }, now);
    expect(lobbyByPlayer.get(heroes[0]!.name)?.members.length).toBe(8);

    // All 8 active lobby raiders ready up -> Launch teleports ALL 8 across zones into Chamber 1!
    const activeRaiders = [heroes[0]!, heroes[1]!, heroes[2]!, heroes[3]!, heroes[4]!, heroes[5]!, heroes[6]!, heroes[8]!];
    for (const r of activeRaiders) {
      now += 20;
      world.handleMessage(r.id, { type: 'raid_ready', ready: true }, now);
    }
    now += 50;
    world.handleMessage(heroes[0]!.id, { type: 'raid_launch' }, now);

    const chamber0ZoneId = heroes[0]!.zoneId;
    expect(chamber0ZoneId.startsWith('pq_ashen_citadel_raid_')).toBe(true);
    for (const r of activeRaiders) {
      expect(r.zoneId).toBe(chamber0ZoneId);
      expect(lobbyByPlayer.get(r.name)).toBeNull();
    }
    // Kicked hero 7 remained outside
    expect(heroes[7]!.zoneId).not.toBe(chamber0ZoneId);
  });

  it('runs 3-Phase Malakor + Crucible Ward Shield-Break Stagger + Raid HUD + Monday 00:00 UTC Weekly Rollover', async () => {
    const world = new GameWorld(new MemoryCharacterStore(), () => 0.42, { maxLiveEra: 10 });
    const toasts: string[] = [];
    let latestPqInfo: PqInstanceInfo | null = null;
    const hero = await world.addPlayer('ArchonSlayer', 'knight', (m: ServerMessage) => {
      if (m.type === 'toast') toasts.push(m.text);
      if (m.type === 'state' && m.snapshot.pq !== undefined) latestPqInfo = m.snapshot.pq;
    });
    hero.level = 60;
    hero.subClass = 'paladin';
    hero.zoneId = 'vanguard_camp';
    hero.x = 18;
    hero.y = 12;
    hero.maxHp = 15_000;
    hero.hp = 15_000;
    hero.maxMp = 500;
    hero.mp = 500;

    // Launch solo via Cross-Party Raid Lobby right before Sunday midnight UTC!
    let now = Date.UTC(2027, 0, 3, 23, 55, 0); // Sun Jan 3, 2027 23:55 UTC (ISO 2026-W53)
    const launchAndFightChamber5 = (startMs: number, verifyPhases: boolean) => {
      now = startMs;
      hero.zoneId = 'vanguard_camp';
      hero.x = 18;
      hero.y = 12;
      hero.hp = hero.maxHp;
      hero.mp = hero.maxMp;
      hero.spellCooldowns = {};

      world.handleMessage(hero.id, { type: 'raid_create', pqId: 'ashen_citadel_raid', guildOnly: false }, now);
      now += 50;
      world.handleMessage(hero.id, { type: 'raid_launch' }, now);
      world.tick(now + 50);

      const zones = getLiveZones(world);
      const stage0 = zones.get(hero.zoneId)!;
      expect(stage0?.pq?.def.id).toBe('ashen_citadel_raid');
      const stageZoneIds = stage0.pq!.stageZoneIds!;
      expect(stageZoneIds.length).toBe(6);

      // Verify Raid HUD metadata in snapshot
      expect(latestPqInfo?.isRaid).toBe(true);
      expect(latestPqInfo?.maxPlayers).toBe(8);
      expect(latestPqInfo?.weeklyWeekKey).toBe(getIsoUtcWeekKey(now));

      // Jump straight to Chamber 5 (Obsidian Throne of Malakor) and spawn its boss cleanly
      const stage4ZoneId = stageZoneIds[4]!;
      const stage4 = zones.get(stage4ZoneId)!;
      hero.zoneId = stage4ZoneId;
      hero.x = 15;
      hero.y = 12;
      // Trigger lazy spawn by stepping through portal logic or checking if spawned; spawn via stage4 def if needed
      if (stage4.monsters.size === 0) {
        const def = PQ_DEFINITIONS.ashen_citadel_raid!;
        for (const sp of def.stages[4]!.spawns) {
          (
            world as unknown as {
              spawnMonsterInZone: (z: LiveZone, tpl: string, x: number, y: number) => void;
            }
          ).spawnMonsterInZone(stage4, sp.templateId, sp.x, sp.y);
        }
      }

      const malakor = Array.from(stage4.monsters.values()).find((m) => m.templateId === 'raid_ignis_sovereign')!;
      expect(malakor).toBeDefined();

      if (verifyPhases) {
        world.tick(now + 100);
        expect(latestPqInfo?.bossName).toBe('Ignis-Forged Sovereign Malakor');
        expect(latestPqInfo?.bossPhase).toBe(1);
        expect(latestPqInfo?.bossMaxPhases).toBe(3);

        // Phase 1 -> Phase 2 @ <= 50% HP (Crucible Ward + Ash Crucible Nova ring telegraph + adds)
        malakor.hp = Math.floor(malakor.maxHp * 0.45);
        hero.x = malakor.x - 1;
        hero.y = malakor.y;
        now += 1500;
        world.handleMessage(hero.id, { type: 'target', monsterId: malakor.id, hold: false }, now);
        now += 60;
        world.tick(now);
        expect(malakor.bossPhase).toBe(2);
        expect(malakor.eliteShieldHp).toBeGreaterThan(0);
        expect(malakor.telegraph?.label).toBe('Ash Crucible Nova');
        expect(malakor.telegraph?.interruptible).toBe(true);
        expect(latestPqInfo?.bossPhase).toBe(2);
        expect(latestPqInfo?.bossShieldHp).toBeGreaterThan(0);

        // Break Crucible Ward Shield -> triggers Ward Shield-Break Stagger + 8s Vulnerable & clears telegraph!
        malakor.eliteShieldHp = 5;
        now += 1500;
        world.handleMessage(hero.id, { type: 'target', monsterId: malakor.id, hold: false }, now);
        now += 60;
        world.tick(now);
        expect(malakor.eliteShieldHp ?? 0).toBe(0);
        expect(malakor.staggeredUntil ?? 0).toBeGreaterThan(now);
        expect(malakor.vulnerableUntil ?? 0).toBeGreaterThanOrEqual(now + RAID_SHIELD_BREAK_VULN_MS - 200);
        expect(malakor.telegraph).toBeNull();
        expect(toasts.some((t) => t.includes('Crucible Ward SHATTERED'))).toBe(true);

        // Phase 2 -> Phase 3 ENRAGE @ <= 25% HP (secondary Ward + Cataclysmic Meltdown + adds!)
        malakor.hp = Math.floor(malakor.maxHp * 0.22);
        now += 1500;
        world.handleMessage(hero.id, { type: 'target', monsterId: malakor.id, hold: false }, now);
        now += 60;
        world.tick(now);
        expect(malakor.bossPhase).toBe(3);
        expect(malakor.eliteShieldHp).toBeGreaterThan(0);
        expect(malakor.telegraph?.label).toBe('Cataclysmic Meltdown');
        expect(malakor.telegraph?.interruptible).toBe(true);
        expect(latestPqInfo?.bossPhase).toBe(3);
        expect(toasts.some((t) => t.includes('PHASE 3 ENRAGE'))).toBe(true);

        // Interrupt Phase 3 Cataclysmic Meltdown with Bash (beginner_wild_swing)!
        hero.skillRanks = { ...hero.skillRanks, bg_bash_mastery: 1 };
        hero.actionBars = [['beginner_wild_swing', '', '', '', '']];
        hero.spellCooldowns = {};
        now += 400;
        world.handleMessage(hero.id, { type: 'cast_spell', spellId: 'beginner_wild_swing', aimX: 1, aimY: 0 }, now);
        now += 60;
        world.tick(now);
        expect(malakor.telegraph).toBeNull();
        expect(toasts.some((t) => t.includes("interrupted Ignis-Forged Sovereign Malakor's Cataclysmic Meltdown"))).toBe(true);
      }

      // Finish Malakor -> triggers Raid completion + Weekly Core check!
      malakor.eliteShieldHp = 0;
      malakor.hp = 1;
      hero.x = malakor.x - 1;
      hero.y = malakor.y;
      now += 1500;
      world.handleMessage(hero.id, { type: 'target', monsterId: malakor.id, hold: false }, now);
      now += 60;
      world.tick(now);
      expect(stage4.pq!.completed).toBe(true);
      expect(latestPqInfo?.stageTitle).toBe('Raid Cleared!');

      // Leave Raid cleanly via raid_leave -> teleports back to Ashwatch Vanguard Camp!
      world.handleMessage(hero.id, { type: 'raid_leave' }, now + 50);
      expect(hero.zoneId).toBe('vanguard_camp');
    };

    // Clear #1: Sun Jan 3, 2027 23:55 UTC (ISO 2026-W53) -> Guaranteed Raid Core #1!
    launchAndFightChamber5(Date.UTC(2027, 0, 3, 23, 55, 0), true);
    expect(hero.pqClearsById?.ashen_citadel_raid).toBe(1);
    expect(countItem(hero, 'ashen_citadel_raid_core')).toBe(1);

    // Clear #2: 3 minutes later Sun 23:58 UTC (STILL 2026-W53) -> Practice Clear, NO duplicate Core!
    launchAndFightChamber5(Date.UTC(2027, 0, 3, 23, 58, 0), false);
    expect(hero.pqClearsById?.ashen_citadel_raid).toBe(2);
    expect(countItem(hero, 'ashen_citadel_raid_core')).toBe(1);

    // Clear #3: 7 minutes later Mon Jan 4, 2027 00:05 UTC (NEW ISO week 2027-W01!) -> Guaranteed Raid Core #2!
    launchAndFightChamber5(Date.UTC(2027, 0, 4, 0, 5, 0), false);
    expect(hero.pqClearsById?.ashen_citadel_raid).toBe(3);
    expect(countItem(hero, 'ashen_citadel_raid_core')).toBe(2);
  });

  it('syncs LAUNCH_ROADMAP.md with #163 closure and Cross-Party 8-Player Raid Finder upgrade', () => {
    const roadmap = readFileSync(resolve(REPO_ROOT, 'docs/LAUNCH_ROADMAP.md'), 'utf8');
    expect(roadmap).toContain('#163');
    expect(roadmap).toContain('32px-2×');
    expect(roadmap).toContain('Cross-Party 8-Player Raid Finder');
    expect(roadmap).toContain('Monday 00:00 UTC');
  });
});
