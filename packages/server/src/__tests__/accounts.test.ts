import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { AddressInfo } from 'node:net';
import { describe, expect, it } from 'vitest';
import WebSocket from 'ws';
import type { AuthResponse, ServerMessage, ServerPublicConfig } from '@lutik/shared';
import { FileAccountStore, MemoryAccountStore } from '../accountStore.js';
import { createLutikServer } from '../index.js';

async function startTestServer() {
  const store = new MemoryAccountStore();
  const lutik = createLutikServer({
    port: 0,
    accountStore: store,
    jwtSecret: 'test-jwt-secret-key',
    googleClientId: 'test-google-client-id.apps.googleusercontent.com',
    serverName: 'Lutik Test Realm',
    verifyGoogleToken: async (idToken, expectedClientId) => {
      if (expectedClientId !== 'test-google-client-id.apps.googleusercontent.com') {
        throw new Error('Wrong client id');
      }
      if (idToken === 'valid-google-new') {
        return { sub: 'google-sub-101', email: 'googlehero@example.com', name: 'Google Hero' };
      }
      if (idToken === 'valid-google-link') {
        return { sub: 'google-sub-202', email: 'player1@example.com', name: 'Linked Player' };
      }
      throw new Error('Invalid Google ID token');
    }
  });
  await lutik.ready;
  await new Promise<void>((resolve) => lutik.server.listen(0, '127.0.0.1', () => resolve()));
  const addr = lutik.server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  const wsUrl = `ws://127.0.0.1:${addr.port}/ws`;
  return { lutik, store, baseUrl, wsUrl };
}

function connectWs(wsUrl: string): Promise<{
  ws: WebSocket;
  messages: ServerMessage[];
  waitFor: (predicate: (m: ServerMessage) => boolean, timeoutMs?: number) => Promise<ServerMessage>;
  closed: Promise<{ code: number; reason: string }>;
}> {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    const messages: ServerMessage[] = [];
    const waiters: Array<{ pred: (m: ServerMessage) => boolean; fn: (m: ServerMessage) => void }> = [];

    const closed = new Promise<{ code: number; reason: string }>((resClose) => {
      ws.on('close', (code, buf) => resClose({ code, reason: buf.toString() }));
    });

    ws.on('message', (raw) => {
      const msg = JSON.parse(raw.toString()) as ServerMessage;
      messages.push(msg);
      for (let i = waiters.length - 1; i >= 0; i--) {
        if (waiters[i].pred(msg)) {
          const w = waiters.splice(i, 1)[0];
          w.fn(msg);
        }
      }
    });

    const waitFor = (pred: (m: ServerMessage) => boolean, timeoutMs = 3000) => {
      const existing = messages.find(pred);
      if (existing) return Promise.resolve(existing);
      return new Promise<ServerMessage>((resWait, rejWait) => {
        const timer = setTimeout(() => rejWait(new Error('Timed out waiting for WS message')), timeoutMs);
        waiters.push({
          pred,
          fn: (m) => {
            clearTimeout(timer);
            resWait(m);
          }
        });
      });
    };

    ws.once('open', () => resolve({ ws, messages, waitFor, closed }));
    ws.once('error', reject);
  });
}

describe('Lutik Account Authentication, 5-Slot Roster & Account Reset', () => {
  it('supports Email/Password registration, login, Google Sign-In & account linking, and exposes /api/config', async () => {
    const { lutik, baseUrl } = await startTestServer();
    try {
      const cfgRes = await fetch(`${baseUrl}/api/config`);
      expect(cfgRes.status).toBe(200);
      const cfg = (await cfgRes.json()) as ServerPublicConfig;
      expect(cfg.maxCharacterSlots).toBe(5);
      expect(cfg.googleClientId).toBe('test-google-client-id.apps.googleusercontent.com');
      expect(cfg.storageBackend).toBe('memory');
      expect(cfg.xpMultiplier).toBe(5);
      expect(cfg.skillXpMultiplier).toBe(3);

      // Short password rejected
      const badPw = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'player1@example.com', password: 'short' })
      });
      expect(badPw.status).toBe(400);

      // Register Email + Password account
      const regRes = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'Player1@Example.com', password: 'supersecret123', displayName: 'Jason' })
      });
      expect(regRes.status).toBe(201);
      const reg = (await regRes.json()) as AuthResponse;
      expect(reg.token).toBeTruthy();
      expect(reg.account.email).toBe('player1@example.com');
      expect(reg.account.providers).toEqual(['email']);
      expect(reg.account.maxCharacterSlots).toBe(5);
      expect(reg.characters).toEqual([]);

      // Duplicate registration rejected
      const dupRes = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'player1@example.com', password: 'supersecret123' })
      });
      expect(dupRes.status).toBe(409);

      // Wrong password rejected
      const wrongRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'player1@example.com', password: 'wrongpassword' })
      });
      expect(wrongRes.status).toBe(401);

      // Valid login succeeds
      const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'player1@example.com', password: 'supersecret123' })
      });
      expect(loginRes.status).toBe(200);
      const login = (await loginRes.json()) as AuthResponse;
      expect(login.account.id).toBe(reg.account.id);

      // Google Sign-In with brand-new email creates a Google account
      const gNewRes = await fetch(`${baseUrl}/api/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: 'valid-google-new' })
      });
      expect(gNewRes.status).toBe(200);
      const gNew = (await gNewRes.json()) as AuthResponse;
      expect(gNew.account.email).toBe('googlehero@example.com');
      expect(gNew.account.providers).toEqual(['google']);

      // Google Sign-In with matching verified email automatically links to existing Email account
      const gLinkRes = await fetch(`${baseUrl}/api/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: 'valid-google-link' })
      });
      expect(gLinkRes.status).toBe(200);
      const gLink = (await gLinkRes.json()) as AuthResponse;
      expect(gLink.account.id).toBe(reg.account.id);
      expect(gLink.account.providers).toContain('email');
      expect(gLink.account.providers).toContain('google');
    } finally {
      await lutik.shutdown();
    }
  });

  it('enforces 5 character slots across classes, globally unique names, deletion, account reset, and authenticated WebSockets (no guests)', async () => {
    const { lutik, store, baseUrl, wsUrl } = await startTestServer();
    try {
      const reg1 = (await (
        await fetch(`${baseUrl}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: 'hero@lutik.gg', password: 'password123' })
        })
      ).json()) as AuthResponse;

      const reg2 = (await (
        await fetch(`${baseUrl}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: 'other@lutik.gg', password: 'password123' })
        })
      ).json()) as AuthResponse;

      const auth1 = { 'Content-Type': 'application/json', Authorization: `Bearer ${reg1.token}` };
      const auth2 = { 'Content-Type': 'application/json', Authorization: `Bearer ${reg2.token}` };

      // Fill all 5 character slots with different classes
      const specs = [
        { name: 'SirArthur', classId: 'knight' },
        { name: 'MerlinArc', classId: 'wizard' },
        { name: 'RobinSwift', classId: 'ranger' },
        { name: 'VanguardK', classId: 'knight' },
        { name: 'FrostMage', classId: 'wizard' }
      ];
      let firstCharId = '';
      for (let i = 0; i < specs.length; i++) {
        const res = await fetch(`${baseUrl}/api/account/characters`, {
          method: 'POST',
          headers: auth1,
          body: JSON.stringify(specs[i])
        });
        expect(res.status).toBe(201);
        const data = (await res.json()) as { character: { id: string; slotIndex: number }; characters: unknown[] };
        expect(data.character.slotIndex).toBe(i);
        expect(data.characters.length).toBe(i + 1);
        if (i === 0) firstCharId = data.character.id;
      }

      // 6th character rejected (max 5 slots!)
      const sixthRes = await fetch(`${baseUrl}/api/account/characters`, {
        method: 'POST',
        headers: auth1,
        body: JSON.stringify({ name: 'ExtraHero', classId: 'ranger' })
      });
      expect(sixthRes.status).toBe(409);

      // Duplicate character name across accounts rejected (case-insensitive)
      const dupNameRes = await fetch(`${baseUrl}/api/account/characters`, {
        method: 'POST',
        headers: auth2,
        body: JSON.stringify({ name: 'sirarthur', classId: 'knight' })
      });
      expect(dupNameRes.status).toBe(409);

      // WebSocket rejects guest/legacy auth (no guest accounts!)
      const guestConn = await connectWs(wsUrl);
      guestConn.ws.send(JSON.stringify({ type: 'auth', name: 'GuestGuy', classId: 'knight' }));
      const guestErr = await guestConn.waitFor((m) => m.type === 'error');
      expect(guestErr.type).toBe('error');
      const guestClose = await guestConn.closed;
      expect(guestClose.code).toBe(4401);

      // WebSocket rejects accessing another account's character
      const stealConn = await connectWs(wsUrl);
      stealConn.ws.send(JSON.stringify({ type: 'auth_token', token: reg2.token, characterId: firstCharId }));
      const stealClose = await stealConn.closed;
      expect(stealClose.code).toBe(4403);

      // Authenticated WebSocket enters realm with Slot 1 Knight
      const playerConn = await connectWs(wsUrl);
      playerConn.ws.send(JSON.stringify({ type: 'auth_token', token: reg1.token, characterId: firstCharId }));
      const welcome = await playerConn.waitFor((m) => m.type === 'welcome');
      expect(welcome.type).toBe('welcome');
      if (welcome.type === 'welcome') {
        expect(welcome.player.name).toBe('SirArthur');
        expect(welcome.player.classId).toBe('knight');
      }

      // Verify state saves on disconnect
      const livePlayer = lutik.world.getPlayer(firstCharId)!;
      livePlayer.gold = 777;
      playerConn.ws.close();
      await playerConn.closed;
      await new Promise((r) => setTimeout(r, 40));
      const savedAfter = await store.getCharacterById(firstCharId);
      expect(savedAfter?.state.gold).toBe(777);

      // Re-connect and test Account Reset while online: must disconnect without re-saving and wipe all 5 slots!
      const liveConn2 = await connectWs(wsUrl);
      liveConn2.ws.send(JSON.stringify({ type: 'auth_token', token: reg1.token, characterId: firstCharId }));
      await liveConn2.waitFor((m) => m.type === 'welcome');

      // Reset without confirmation rejected
      const badReset = await fetch(`${baseUrl}/api/account/reset`, {
        method: 'POST',
        headers: auth1,
        body: JSON.stringify({ confirm: 'nope' })
      });
      expect(badReset.status).toBe(400);

      // Confirmed Account Reset wipes all 5 characters & kicks active session
      const resetRes = await fetch(`${baseUrl}/api/account/reset`, {
        method: 'POST',
        headers: auth1,
        body: JSON.stringify({ confirm: 'RESET' })
      });
      expect(resetRes.status).toBe(200);
      const resetJson = (await resetRes.json()) as { ok: boolean; deletedCount: number; characters: unknown[] };
      expect(resetJson.ok).toBe(true);
      expect(resetJson.deletedCount).toBe(5);
      expect(resetJson.characters).toEqual([]);

      await liveConn2.waitFor((m) => m.type === 'error');
      liveConn2.ws.close();
      await liveConn2.closed;

      // Verify /api/account/me confirms 0 characters remain even after WS close
      const meAfter = (await (await fetch(`${baseUrl}/api/account/me`, { headers: auth1 })).json()) as {
        characters: unknown[];
      };
      expect(meAfter.characters.length).toBe(0);
    } finally {
      await lutik.shutdown();
    }
  });

  it('persists accounts and 5-slot characters cleanly to disk with FileAccountStore', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'lutik-store-test-'));
    try {
      const store1 = new FileAccountStore(dir);
      await store1.init();
      const acc = await store1.createAccount({
        email: 'disk@lutik.gg',
        displayName: 'DiskHero',
        passwordHash: 'scrypt$00$00'
      });
      const ch = await store1.createCharacter({
        accountId: acc.id,
        name: 'SavedRanger',
        classId: 'ranger'
      });
      ch.state.level = 7;
      ch.state.gold = 450;
      await store1.saveCharacterState(ch.state);

      // Reload from disk in fresh instance
      const store2 = new FileAccountStore(dir);
      await store2.init();
      const reloadedAcc = await store2.getAccountByEmail('disk@lutik.gg');
      expect(reloadedAcc?.id).toBe(acc.id);
      const chars = await store2.listCharacters(acc.id);
      expect(chars.length).toBe(1);
      expect(chars[0].name).toBe('SavedRanger');
      expect(chars[0].state.level).toBe(7);
      expect(chars[0].state.gold).toBe(450);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('seamlessly hands over a live character session on reconnect without losing progress or letting the stale zombie close kick the new socket', async () => {
    const { lutik, baseUrl, wsUrl } = await startTestServer();
    try {
      const reg = (await (
        await fetch(`${baseUrl}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: 'resume@lutik.gg', password: 'password123' })
        })
      ).json()) as AuthResponse;

      const authHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${reg.token}` };
      const createRes = await fetch(`${baseUrl}/api/account/characters`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ name: 'ResumeHero', classId: 'wizard' })
      });
      const created = (await createRes.json()) as { character: { id: string } };
      const charId = created.character.id;

      // 1. First socket connects (simulates mobile session before app backgrounding)
      const conn1 = await connectWs(wsUrl);
      conn1.ws.send(JSON.stringify({ type: 'auth_token', token: reg.token, characterId: charId }));
      await conn1.waitFor((m) => m.type === 'welcome');

      // Mutate live in-memory state (not yet persisted to store)
      const liveBefore = lutik.world.getPlayer(charId)!;
      liveBefore.gold = 999;
      liveBefore.x = 13.5;

      // 2. Second socket reconnects for the SAME character BEFORE stale conn1 closes!
      const conn2 = await connectWs(wsUrl);
      conn2.ws.send(JSON.stringify({ type: 'auth_token', token: reg.token, characterId: charId }));
      const welcome2 = await conn2.waitFor((m) => m.type === 'welcome');
      expect(welcome2.type).toBe('welcome');
      if (welcome2.type === 'welcome') {
        expect(welcome2.player.gold).toBe(999);
        expect(welcome2.player.x).toBeCloseTo(13.5, 4);
      }

      // Old zombie socket is cleanly closed with 4409 (superseded)
      const conn1Closed = await conn1.closed;
      expect(conn1Closed.code).toBe(4409);

      // Give close handler a tick and confirm conn2 is STILL active and receiving live snapshots!
      await new Promise((r) => setTimeout(r, 80));
      expect(lutik.world.getPlayer(charId)).toBeTruthy();
      const countBefore = conn2.messages.length;
      conn2.ws.send(JSON.stringify({ type: 'ping', clientTime: Date.now() }));
      const pong = await conn2.waitFor((m) => m.type === 'pong');
      expect(pong.type).toBe('pong');
      expect(conn2.messages.length).toBeGreaterThan(countBefore);

      conn2.ws.close();
      await conn2.closed;
    } finally {
      await lutik.shutdown();
    }
  });

  it('starts newly created online characters on Starfall Isle (Tutorial Island) by default and honors skipTutorial', async () => {
    const { lutik, baseUrl } = await startTestServer();
    try {
      const reg = (await (
        await fetch(`${baseUrl}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: 'tutorial@lutik.gg', password: 'password123' })
        })
      ).json()) as AuthResponse;

      const authHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${reg.token}` };

      // Default creation -> starts on Starfall Isle (tutorial_island) with Beginner starter weapon
      const resDefault = await fetch(`${baseUrl}/api/account/characters`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ name: 'IsleNovice', classId: 'ranger' })
      });
      expect(resDefault.status).toBe(201);
      const dataDefault = (await resDefault.json()) as {
        character: { zoneId: string; zoneName: string; equipped?: { weapon?: string } };
      };
      expect(dataDefault.character.zoneId).toBe('tutorial_island');
      expect(dataDefault.character.zoneName).toBe('Starfall Landing');
      expect(dataDefault.character.equipped?.weapon).toBe('slingshot');

      // Creation with skipTutorial: true -> starts directly in Valenhold Haven
      const resSkip = await fetch(`${baseUrl}/api/account/characters`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ name: 'SkipVeteran', classId: 'knight', skipTutorial: true })
      });
      expect(resSkip.status).toBe(201);
      const dataSkip = (await resSkip.json()) as {
        character: { zoneId: string; zoneName: string; equipped?: { weapon?: string } };
      };
      expect(dataSkip.character.zoneId).toBe('valenhold');
      expect(dataSkip.character.zoneName).toBe('Valenhold Haven');
      expect(dataSkip.character.equipped?.weapon).toBe('wooden_stick');
    } finally {
      await lutik.shutdown();
    }
  });

  it('persists buyOrders, playerMail, and microtask-coalesced character saves across FileAccountStore restarts', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'lutik-wave4-persist-'));
    try {
      const store1 = new FileAccountStore(dir);
      await store1.init();

      const acc = await store1.createAccount({
        email: 'marketpersist@lutik.gg',
        displayName: 'MarketTester',
        passwordHash: 'hash123'
      });
      const ch = await store1.createCharacter({
        accountId: acc.id,
        name: 'OrderKeeper',
        classId: 'knight',
        skipTutorial: true
      });

      const now = Date.now();
      // Burst synchronous character updates + saveMarket with buyOrders & playerMail to test coalesced disk writes
      ch.state.gold = 1234;
      const p1 = store1.saveCharacterState(ch.state);
      ch.state.gold = 4321;
      ch.state.level = 14;
      const p2 = store1.saveCharacterState(ch.state);
      const p3 = store1.saveMarket({
        listings: [],
        mailbox: [],
        recentSales: [],
        buyOrders: [
          {
            id: 'bo_persist_1',
            buyerId: ch.id,
            buyerName: 'OrderKeeper',
            templateId: 'starlight_stone',
            itemName: 'Starlight Stone',
            rarity: 'rare',
            category: 'material',
            quantity: 5,
            filledQuantity: 1,
            maxUnitPrice: 120,
            escrowedGold: 480,
            createdAt: now,
            expiresAt: now + 86_400_000
          }
        ],
        playerMail: [
          {
            id: 'mail_persist_1',
            senderId: 'sender_1',
            senderName: 'Alchemist',
            recipientName: 'OrderKeeper',
            subject: 'Supply Drop',
            body: 'Here is the gold from our dungeon run!',
            gold: 250,
            sentAt: now,
            claimed: false
          }
        ]
      });

      await Promise.all([p1, p2, p3]);
      await store1.close();

      // Reload from disk into a fresh FileAccountStore instance (simulating server restart)
      const store2 = new FileAccountStore(dir);
      await store2.init();

      const reloadedChars = await store2.listCharacters(acc.id);
      expect(reloadedChars).toHaveLength(1);
      expect(reloadedChars[0].state.gold).toBe(4321);
      expect(reloadedChars[0].state.level).toBe(14);

      const reloadedMarket = await store2.loadMarket();
      expect(reloadedMarket.buyOrders).toHaveLength(1);
      expect(reloadedMarket.buyOrders![0].id).toBe('bo_persist_1');
      expect(reloadedMarket.buyOrders![0].escrowedGold).toBe(480);
      expect(reloadedMarket.buyOrders![0].filledQuantity).toBe(1);

      expect(reloadedMarket.playerMail).toHaveLength(1);
      expect(reloadedMarket.playerMail![0].id).toBe('mail_persist_1');
      expect(reloadedMarket.playerMail![0].gold).toBe(250);
      expect(reloadedMarket.playerMail![0].subject).toBe('Supply Drop');

      await store2.close();
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
