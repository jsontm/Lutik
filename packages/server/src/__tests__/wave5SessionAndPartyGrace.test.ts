import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  GameWorld,
  MemoryCharacterStore,
  PARTY_RECONNECT_GRACE_MS,
  type AuthResponse,
  type ServerMessage
} from '@lutik/shared';
import { MemoryAccountStore } from '../accountStore.js';
import { createLutikServer } from '../index.js';

describe('Wave 5 — Sliding JWT Session Refresh & 45s Mobile Party Reconnect Grace', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns a fresh sliding JWT token on GET /api/account/me so active mobile players stay signed in', async () => {
    const store = new MemoryAccountStore();
    const { server, ready, shutdown } = createLutikServer({
      accountStore: store,
      jwtSecret: 'wave5-sliding-jwt-test-secret'
    });
    await ready;
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const port = (server.address() as AddressInfo).port;
    const baseUrl = `http://127.0.0.1:${port}`;

    try {
      const regRes = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'ios-session@lutik.test',
          password: 'password123',
          displayName: 'IosHero'
        })
      });
      expect(regRes.status).toBe(201);
      const regData = (await regRes.json()) as AuthResponse;
      expect(typeof regData.token).toBe('string');

      const meRes = await fetch(`${baseUrl}/api/account/me`, {
        headers: { Authorization: `Bearer ${regData.token}` }
      });
      expect(meRes.status).toBe(200);
      const meData = (await meRes.json()) as {
        token?: string;
        account: { email: string };
        characters: unknown[];
      };
      expect(typeof meData.token).toBe('string');
      expect(meData.token!.split('.').length).toBe(3);
      expect(meData.account.email).toBe('ios-session@lutik.test');

      // Refreshed sliding token authenticates subsequent calls cleanly
      const verifyRes = await fetch(`${baseUrl}/api/account/me`, {
        headers: { Authorization: `Bearer ${meData.token}` }
      });
      expect(verifyRes.status).toBe(200);
    } finally {
      await shutdown();
    }
  });

  it('automatically rejoins a player into their active party when reconnecting within PARTY_RECONNECT_GRACE_MS (45s)', async () => {
    expect(PARTY_RECONNECT_GRACE_MS).toBe(45_000);
    const charStore = new MemoryCharacterStore();
    const world = new GameWorld(charStore);
    await world.init();

    const msgsA: ServerMessage[] = [];
    const msgsB: ServerMessage[] = [];

    const pA = await world.addPlayer('AliceHero', 'knight', (m) => msgsA.push(m));
    const pB = await world.addPlayer('BobHero', 'ranger', (m) => msgsB.push(m));

    // Alice creates a party and Bob joins
    world.handleMessage(pA.id, { type: 'party_create', name: 'Belfry Squad' });
    const partyId = world.getPlayer(pA.id)?.partyId;
    expect(partyId).toBeTruthy();

    world.handleMessage(pB.id, { type: 'party_join', partyId: partyId! });
    expect(world.getPlayer(pB.id)?.partyId).toBe(partyId);

    // Bob momentarily backgrounds iOS app and drops WS connection
    const savedBob = structuredClone(world.getPlayer(pB.id)!);
    await world.removePlayer(pB.id);
    expect(world.getPlayer(pB.id)).toBeNull();
    // Alice's party remains alive
    expect(world.getPlayer(pA.id)?.partyId).toBe(partyId);

    // Bob reconnects within 45s grace window
    msgsA.length = 0;
    msgsB.length = 0;
    savedBob.partyId = null;
    const reconnectedBob = await world.addLoadedPlayer(savedBob, (m) => msgsB.push(m), { isReturning: true });
    expect(reconnectedBob.partyId).toBe(partyId);
    expect(world.getPlayer(pB.id)?.partyId).toBe(partyId);

    const bobToast = msgsB.find(
      (m) => m.type === 'toast' && m.text.includes('Rejoined Belfry Squad automatically!')
    );
    expect(bobToast).toBeTruthy();

    const aliceNotice = msgsA.find(
      (m) => m.type === 'toast' && m.text.includes('BobHero reconnected and rejoined the party.')
    );
    expect(aliceNotice).toBeTruthy();
  });

  it('does not auto-rejoin a party after the 45s reconnect grace window expires or after explicit leave', async () => {
    vi.useFakeTimers();
    const baseNow = new Date('2026-12-29T12:00:00Z').getTime();
    vi.setSystemTime(baseNow);

    const charStore = new MemoryCharacterStore();
    const world = new GameWorld(charStore);
    await world.init();

    const pA = await world.addPlayer('LeaderOne', 'knight', () => {});
    const pB = await world.addPlayer('MemberTwo', 'wizard', () => {});

    world.handleMessage(pA.id, { type: 'party_create', name: 'Expire Squad' });
    const partyId = world.getPlayer(pA.id)!.partyId!;
    world.handleMessage(pB.id, { type: 'party_join', partyId });
    expect(world.getPlayer(pB.id)?.partyId).toBe(partyId);

    // Disconnect and let 46 seconds elapse (beyond PARTY_RECONNECT_GRACE_MS)
    const savedBob = structuredClone(world.getPlayer(pB.id)!);
    await world.removePlayer(pB.id);
    vi.setSystemTime(baseNow + PARTY_RECONNECT_GRACE_MS + 1_000);

    savedBob.partyId = null;
    const lateBob = await world.addLoadedPlayer(savedBob, () => {}, { isReturning: true });
    expect(lateBob.partyId).toBeNull();

    // Join again, explicitly leave, then disconnect & reconnect immediately -> should stay solo
    world.handleMessage(pB.id, { type: 'party_join', partyId });
    expect(world.getPlayer(pB.id)?.partyId).toBe(partyId);
    world.handleMessage(pB.id, { type: 'party_leave' });
    expect(world.getPlayer(pB.id)?.partyId).toBeNull();

    const soloBob = structuredClone(world.getPlayer(pB.id)!);
    await world.removePlayer(pB.id);
    const rejoinedSolo = await world.addLoadedPlayer(soloBob, () => {}, { isReturning: true });
    expect(rejoinedSolo.partyId).toBeNull();
  });
});
