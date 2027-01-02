import { mkdtemp, readFile, rm } from 'node:fs/promises';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import WebSocket from 'ws';
import {
  computeTelemetrySummary,
  createNewPlayer,
  DEFAULT_MAX_LIVE_ERA,
  GameWorld,
  getEraForLevel,
  getMaxLevelForEra,
  getZoneEra,
  grantCharacterXp,
  grantSkillXp,
  isZoneOpenInLiveEra,
  normalizeMaxLiveEra,
  OVERWORLD_BLUEPRINTS,
  xpForNextLevel,
  type AuthResponse,
  type ServerMessage,
  type ServerPublicConfig,
  type TelemetryEventRecord,
  type TelemetrySummary
} from '@lutik/shared';
import { FileAccountStore, MemoryAccountStore } from '../accountStore.js';
import { createLutikServer } from '../index.js';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const REPO_ROOT = join(__dirname, '..', '..', '..', '..');

function waitForWelcome(ws: WebSocket): Promise<Extract<ServerMessage, { type: 'welcome' }>> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Timed out waiting for welcome')), 4000);
    const onMsg = (raw: WebSocket.RawData) => {
      const msg = JSON.parse(raw.toString()) as ServerMessage;
      if (msg.type === 'welcome') {
        clearTimeout(timer);
        ws.off('message', onMsg);
        resolve(msg);
      }
    };
    ws.on('message', onMsg);
    ws.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

describe('v0.1 Frontier Border Gate & Funnel Telemetry (#155, #156)', () => {
  describe('Shared Era Gate & Uncapped XP Helpers', () => {
    it('normalizes maxLiveEra safely and resolves Era numbers for overworld, interior, lair, and tutorial zones', () => {
      expect(normalizeMaxLiveEra(undefined)).toBe(DEFAULT_MAX_LIVE_ERA);
      expect(normalizeMaxLiveEra('')).toBe(DEFAULT_MAX_LIVE_ERA);
      expect(normalizeMaxLiveEra('1')).toBe(1);
      expect(normalizeMaxLiveEra(2)).toBe(2);
      expect(normalizeMaxLiveEra(0)).toBe(1);
      expect(normalizeMaxLiveEra(99)).toBe(10);
      expect(getMaxLevelForEra(1)).toBe(200);
      expect(getMaxLevelForEra(2)).toBe(200);
      expect(getEraForLevel(1)).toBe(1);
      expect(getEraForLevel(20)).toBe(1);
      expect(getEraForLevel(21)).toBe(2);
      expect(getEraForLevel(140)).toBe(7);

      expect(getZoneEra('valenhold')).toBe(1);
      expect(getZoneEra('valenhold_forge')).toBe(1);
      expect(getZoneEra('lair_slime_crack')).toBe(1);
      expect(getZoneEra('tutorial_island')).toBe(1);
      expect(getZoneEra('goblin_outpost')).toBe(2);
      expect(getZoneEra('ruins')).toBe(3);
      expect(getZoneEra('obsidian_caldera')).toBe(7);

      expect(isZoneOpenInLiveEra('briarwood_thicket', 1)).toBe(true);
      expect(isZoneOpenInLiveEra('goblin_outpost', 1)).toBe(false);
      expect(isZoneOpenInLiveEra('goblin_outpost', 2)).toBe(true);
      expect(isZoneOpenInLiveEra('ruins', 2)).toBe(false);
    });

    it('never artificially caps grantCharacterXp or grantSkillXp at Lv.20 (progresses freely past Era 1 up to Lv.200)', () => {
      const hero = createNewPlayer('UncappedTester', 'knight', { skipTutorial: true });
      const res = grantCharacterXp(hero, 5_000_000);
      expect(res.leveledUp).toBe(true);
      expect(hero.level).toBeGreaterThan(20);
      expect(hero.level).toBeLessThanOrEqual(200);

      // Skills also progress freely past Lv.20 without any Era cap
      const leveledSkill = grantSkillXp(hero.skills.mining, 500_000);
      expect(leveledSkill).toBe(true);
      expect(hero.skills.mining.level).toBeGreaterThan(20);
      expect(hero.skills.mining.level).toBeLessThanOrEqual(200);
    });
  });

  describe('GameWorld Frontier Border Gate Enforcement (maxLiveEra = 1, Uncapped Levels)', () => {
    it('seals Era 2+ portals, fast travel, PQs, Rifts, World Bosses, Mini Events, and relocates sealed-zone logins without capping player levels', async () => {
      const store = new MemoryAccountStore();
      const recorded: TelemetryEventRecord[] = [];
      const world = new GameWorld(store, () => 0.5, {
        maxLiveEra: 1,
        onTelemetryEvent: (ev) => {
          recorded.push(ev);
        }
      });
      await world.init();

      expect(world.maxLiveEra).toBe(1);
      expect(world.maxLiveLevel).toBe(200);
      expect(world.getStats().maxLiveEra).toBe(1);
      expect(world.getStats().maxLiveLevel).toBe(200);

      // World Boss rotation must only pick Era 1 (Elder Blightwood in Whispering Meadows)
      for (let i = 0; i < 6; i++) {
        world.triggerWorldBoss(Date.now(), i, 0);
        const wb = world.getWorldBossStatus();
        expect(wb.zoneId).toBe('meadows');
        expect(wb.bossName).toBe('Elder Blightwood');
      }

      // Mini World Events must only rotate across Era 1 zones
      for (let i = 0; i < 8; i++) {
        const ev = world.triggerMiniWorldEvent(Date.now(), i);
        expect(getZoneEra(ev.zoneId)).toBe(1);
      }

      // Hero saved inside Era 2 (goblin_outpost) is safely relocated to Valenhold on login
      const hero = createNewPlayer('FrontierScout', 'knight', { skipTutorial: true });
      hero.accountId = 'acc_gate_1';
      hero.level = 18;
      hero.zoneId = 'goblin_outpost';
      hero.discoveredZones = ['valenhold', 'briarwood_thicket', 'goblin_outpost'];

      const msgs: ServerMessage[] = [];
      await world.addLoadedPlayer(hero, (m) => msgs.push(m));
      const welcome = msgs.find((m) => m.type === 'welcome');
      expect(welcome && welcome.type === 'welcome' && welcome.player.zoneId).toBe('valenhold');
      expect(welcome && welcome.type === 'welcome' && welcome.maxLiveEra).toBe(1);
      expect(welcome && welcome.type === 'welcome' && welcome.maxLiveLevel).toBe(200);

      // Waystone fast travel to Era 2 (goblin_outpost) is blocked and emits era_gate_hit telemetry
      msgs.length = 0;
      world.handleMessage(hero.id, { type: 'fast_travel', targetZoneId: 'goblin_outpost' });
      expect(msgs.some((m) => m.type === 'toast' && /Frontier Gate Sealed/i.test(m.text))).toBe(true);
      expect(recorded.some((r) => r.event === 'era_gate_hit' && r.meta?.via === 'fast_travel')).toBe(true);

      // Entering Era 2 PQ (sunken_sanctum, Lv.28+) is blocked
      msgs.length = 0;
      world.handleMessage(hero.id, { type: 'pq_enter', pqId: 'sunken_sanctum' });
      expect(msgs.some((m) => m.type === 'toast' && /Sealed Until Era 2/i.test(m.text))).toBe(true);
      expect(recorded.some((r) => r.event === 'era_gate_hit' && r.meta?.via === 'pq')).toBe(true);

      // Entering Era 2 Rift (Tier 2, Lv.25) is blocked while Era 1 Rift (Tier 1, Lv.12) is allowed
      msgs.length = 0;
      world.handleMessage(hero.id, { type: 'rift_enter', tier: 2 });
      expect(msgs.some((m) => m.type === 'toast' && /Sealed Until Era 2/i.test(m.text))).toBe(true);
      expect(recorded.some((r) => r.event === 'era_gate_hit' && r.meta?.via === 'rift')).toBe(true);

      // Entering Era 2 Guarded Frontier Gate portal (briarwood_chapel_grounds -> goblin_outpost) is sealed
      msgs.length = 0;
      const valenholdPortals = (welcome as Extract<ServerMessage, { type: 'welcome' }>).map.portals;
      hero.zoneId = 'briarwood_chapel_grounds';
      const frontierPortal = OVERWORLD_BLUEPRINTS.briarwood_chapel_grounds.map.portals.find(
        (p) => p.targetZoneId === 'goblin_outpost'
      );
      expect(frontierPortal).toBeDefined();
      hero.x = frontierPortal!.x;
      hero.y = frontierPortal!.y;
      world.handleMessage(hero.id, { type: 'use_portal', portalId: frontierPortal!.id });
      expect(msgs.some((m) => m.type === 'toast' && /Frontier Gate Sealed/i.test(m.text))).toBe(true);
      expect(recorded.some((r) => r.event === 'era_gate_hit' && r.meta?.via === 'portal')).toBe(true);
      hero.zoneId = 'valenhold';

      // Even with maxLiveEra = 1, a Lv.20 player earning XP in-world advances past Lv.20 with no Era level cap
      const meadowsPortal = valenholdPortals.find((p) => p.targetZoneId === 'meadows');
      expect(meadowsPortal).toBeDefined();
      const veteran = createNewPlayer('UncappedHero', 'knight', { skipTutorial: true });
      veteran.accountId = 'acc_gate_2';
      veteran.level = 20;
      veteran.xpToNext = xpForNextLevel(20);
      veteran.xp = veteran.xpToNext - 1;
      veteran.zoneId = 'valenhold';
      veteran.x = meadowsPortal!.x;
      veteran.y = meadowsPortal!.y;
      veteran.discoveredZones = ['valenhold'];
      const vetMsgs: ServerMessage[] = [];
      await world.addLoadedPlayer(veteran, (m) => vetMsgs.push(m));
      vetMsgs.length = 0;
      world.handleMessage(veteran.id, { type: 'use_portal', portalId: meadowsPortal!.id });
      expect(veteran.zoneId).toBe('meadows');
      expect(veteran.level).toBe(21);
      expect(vetMsgs.some((m) => m.type === 'toast' && /Level Up! Now Level 21!/i.test(m.text))).toBe(true);
      expect(vetMsgs.some((m) => m.type === 'toast' && /Mastery Cap/i.test(m.text))).toBe(false);
    });
  });

  describe('Telemetry Cohort Retention Aggregator, File Persistence & Moderator Summary API', () => {
    it('computes DAU/WAU/MAU, D1/D7 cohort retention, Starfall funnel, PQ clear rate, and Era Gate hits accurately', () => {
      const now = Date.UTC(2027, 0, 15, 12, 0, 0);
      const day = 24 * 60 * 60 * 1000;
      const events: TelemetryEventRecord[] = [
        // Account A signed up 8 days ago, came back on D1 and D7, completed Starfall, hit Lv.10 & Lv.20
        { id: '1', event: 'account_created', accountId: 'a1', characterId: null, level: null, zoneId: null, createdAt: now - 8 * day },
        { id: '2', event: 'character_created', accountId: 'a1', characterId: 'c1', level: 1, zoneId: 'tutorial_island', createdAt: now - 8 * day + 1000 },
        { id: '3', event: 'starfall_completed', accountId: 'a1', characterId: 'c1', level: 3, zoneId: 'mirrorlake', createdAt: now - 8 * day + 600_000 },
        { id: '4', event: 'session_start', accountId: 'a1', characterId: 'c1', level: 5, zoneId: 'valenhold', createdAt: now - 7 * day + 1_000_000 },
        { id: '5', event: 'session_end', accountId: 'a1', characterId: 'c1', level: 10, zoneId: 'valenhold', meta: { durationSec: 1200 }, createdAt: now - 7 * day + 2_200_000 },
        { id: '6', event: 'level_milestone', accountId: 'a1', characterId: 'c1', level: 10, zoneId: 'meadows', meta: { milestone: 10 }, createdAt: now - 7 * day + 2_000_000 },
        { id: '7', event: 'first_job_unlocked', accountId: 'a1', characterId: 'c1', level: 10, zoneId: 'valenhold', createdAt: now - 7 * day + 2_100_000 },
        { id: '8', event: 'session_start', accountId: 'a1', characterId: 'c1', level: 18, zoneId: 'briarwood_thicket', createdAt: now - 1 * day + 3_600_000 },
        { id: '9', event: 'level_milestone', accountId: 'a1', characterId: 'c1', level: 20, zoneId: 'blightwood_glade', meta: { milestone: 20 }, createdAt: now - 1 * day + 7_200_000 },
        { id: '10', event: 'pq_started', accountId: 'a1', characterId: 'c1', level: 12, zoneId: 'valenhold', meta: { pqId: 'fractured_belfry' }, createdAt: now - 3 * day },
        { id: '11', event: 'pq_completed', accountId: 'a1', characterId: 'c1', level: 12, zoneId: 'valenhold', meta: { pqId: 'fractured_belfry' }, createdAt: now - 3 * day + 600_000 },
        { id: '12', event: 'era_gate_hit', accountId: 'a1', characterId: 'c1', level: 20, zoneId: 'briarwood_thicket', meta: { targetZoneId: 'goblin_outpost' }, createdAt: now - 3_600_000 },

        // Account B signed up 8 days ago, skipped Starfall, never returned after day 0
        { id: '13', event: 'account_created', accountId: 'a2', characterId: null, level: null, zoneId: null, createdAt: now - 8 * day },
        { id: '14', event: 'character_created', accountId: 'a2', characterId: 'c2', level: 1, zoneId: 'valenhold', createdAt: now - 8 * day + 5000 },
        { id: '15', event: 'starfall_skipped', accountId: 'a2', characterId: 'c2', level: 1, zoneId: 'valenhold', createdAt: now - 8 * day + 10_000 },
        { id: '16', event: 'session_end', accountId: 'a2', characterId: 'c2', level: 2, zoneId: 'meadows', meta: { durationSec: 600 }, createdAt: now - 8 * day + 610_000 },
        { id: '17', event: 'pq_started', accountId: 'a2', characterId: 'c2', level: 6, zoneId: 'valenhold', meta: { pqId: 'moonlit_crypt' }, createdAt: now - 8 * day + 500_000 }
      ];

      const summary = computeTelemetrySummary(events, { nowMs: now, windowDays: 30 });
      expect(summary.activeAccounts.dau).toBe(1);
      expect(summary.activeAccounts.wau).toBe(1);
      expect(summary.activeAccounts.mau).toBe(2);
      expect(summary.retention.d1Eligible).toBe(2);
      expect(summary.retention.d1Retained).toBe(1);
      expect(summary.retention.d1RatePct).toBe(50);
      expect(summary.retention.d7Eligible).toBe(2);
      expect(summary.retention.d7Retained).toBe(1);
      expect(summary.retention.d7RatePct).toBe(50);
      expect(summary.onboardingFunnel.accountsCreated).toBe(2);
      expect(summary.onboardingFunnel.starfallCompleted).toBe(1);
      expect(summary.onboardingFunnel.starfallSkipped).toBe(1);
      expect(summary.onboardingFunnel.starfallCompletionRatePct).toBe(50);
      expect(summary.onboardingFunnel.reachedLv10).toBe(1);
      expect(summary.onboardingFunnel.reachedLv20).toBe(1);
      expect(summary.onboardingFunnel.firstJobUnlocked).toBe(1);
      expect(summary.engagement.avgSessionDurationSec).toBe(900);
      expect(summary.engagement.pqsStarted).toBe(2);
      expect(summary.engagement.pqsCompleted).toBe(1);
      expect(summary.engagement.pqClearRatePct).toBe(50);
      expect(summary.engagement.eraGateHits).toBe(1);
    });

    it('persists telemetry in FileAccountStore, guards GET /api/telemetry/summary to moderators, and scrubs telemetry on account deletion', async () => {
      const dir = await mkdtemp(join(tmpdir(), 'lutik-v0-tel-'));
      try {
        const fileStore = new FileAccountStore(dir);
        const { server, ready, shutdown } = createLutikServer({
          accountStore: fileStore,
          jwtSecret: 'v0-telemetry-integration-secret-99',
          maxLiveEra: 1,
          moderatorEmails: ['mod@lutik.test']
        });
        await ready;
        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        const port = (server.address() as AddressInfo).port;
        const baseUrl = `http://127.0.0.1:${port}`;

        try {
          // 1. /api/config & /api/health expose maxLiveEra = 1 and uncapped maxLiveLevel = 200
          const cfg = (await (await fetch(`${baseUrl}/api/config`)).json()) as ServerPublicConfig;
          expect(cfg.maxLiveEra).toBe(1);
          expect(cfg.maxLiveLevel).toBe(200);

          const health = (await (await fetch(`${baseUrl}/api/health`)).json()) as {
            ok: boolean;
            maxLiveEra: number;
            maxLiveLevel: number;
          };
          expect(health.ok).toBe(true);
          expect(health.maxLiveEra).toBe(1);
          expect(health.maxLiveLevel).toBe(200);

          // 2. Register moderator & regular player
          const modAuth = (await (
            await fetch(`${baseUrl}/api/auth/register`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ email: 'mod@lutik.test', password: 'Password123!', displayName: 'RealmMod' })
            })
          ).json()) as AuthResponse;

          const playerAuth = (await (
            await fetch(`${baseUrl}/api/auth/register`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ email: 'hero@lutik.test', password: 'Password123!', displayName: 'HeroOne' })
            })
          ).json()) as AuthResponse;

          // Non-moderator gets 403 on telemetry summary
          const forbidden = await fetch(`${baseUrl}/api/telemetry/summary`, {
            headers: { Authorization: `Bearer ${playerAuth.token}` }
          });
          expect(forbidden.status).toBe(403);

          // Create character & connect WS session, then disconnect
          const charRes = (await (
            await fetch(`${baseUrl}/api/account/characters`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${playerAuth.token}`
              },
              body: JSON.stringify({ name: 'TelTester', classId: 'knight', skipTutorial: true })
            })
          ).json()) as { character: { id: string } };

          const ws = new WebSocket(`ws://127.0.0.1:${port}/ws`);
          await new Promise<void>((resolve, reject) => {
            ws.once('open', resolve);
            ws.once('error', reject);
          });
          ws.send(JSON.stringify({ type: 'auth_token', token: playerAuth.token, characterId: charRes.character.id }));
          const welcome = await waitForWelcome(ws);
          expect(welcome.maxLiveEra).toBe(1);
          expect(welcome.maxLiveLevel).toBe(200);
          ws.close();
          await new Promise((r) => setTimeout(r, 80));

          // Moderator reads live summary
          const summaryRes = await fetch(`${baseUrl}/api/telemetry/summary?days=7`, {
            headers: { Authorization: `Bearer ${modAuth.token}` }
          });
          expect(summaryRes.status).toBe(200);
          const summary = (await summaryRes.json()) as TelemetrySummary & {
            maxLiveEra: number;
            maxLiveLevel: number;
          };
          expect(summary.maxLiveEra).toBe(1);
          expect(summary.maxLiveLevel).toBe(200);
          expect(summary.onboardingFunnel.accountsCreated).toBe(2);
          expect(summary.onboardingFunnel.charactersCreated).toBe(1);
          expect(summary.engagement.sessionsStarted).toBe(1);
          expect(summary.engagement.sessionsEnded).toBe(1);

          // Permanent account deletion scrubs that account's telemetry events
          const delRes = await fetch(`${baseUrl}/api/account`, {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${playerAuth.token}`
            },
            body: JSON.stringify({ confirm: 'DELETE' })
          });
          expect(delRes.status).toBe(200);

          const remaining = await fileStore.listTelemetryEvents();
          expect(remaining.some((ev) => ev.accountId === playerAuth.account.id)).toBe(false);
          expect(remaining.some((ev) => ev.accountId === modAuth.account.id)).toBe(true);
        } finally {
          await shutdown();
        }

        // Verify FileAccountStore reload retains remaining telemetry on disk
        const reloaded = new FileAccountStore(dir);
        await reloaded.init();
        const persisted = await reloaded.listTelemetryEvents();
        expect(persisted.length).toBeGreaterThanOrEqual(1);
      } finally {
        await rm(dir, { recursive: true, force: true });
      }
    });

    it('declares MaxLiveEra CloudFormation parameter and LUTIK_MAX_LIVE_ERA ECS env var', async () => {
      const cfn = await readFile(join(REPO_ROOT, 'infra', 'aws', 'lutik-stack.yaml'), 'utf-8');
      expect(cfn).toContain('MaxLiveEra:');
      expect(cfn).toContain('Name: LUTIK_MAX_LIVE_ERA');
      expect(cfn).toContain('Value: !Ref MaxLiveEra');
    });
  });
});
