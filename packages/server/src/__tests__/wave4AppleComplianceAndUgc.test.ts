import { generateKeyPairSync, sign as cryptoSign } from 'node:crypto';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import WebSocket from 'ws';
import {
  censorProfanity,
  checkCleanName,
  containsProfanity,
  createItemInstance,
  GameWorld,
  MemoryCharacterStore,
  type AuthResponse,
  type ServerMessage,
  type ServerPublicConfig
} from '@lutik/shared';
import { FileAccountStore, MemoryAccountStore } from '../accountStore.js';
import { clearAppleJwksCache, verifyAppleIdToken } from '../auth.js';
import { createLutikServer } from '../index.js';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const REPO_ROOT = join(__dirname, '..', '..', '..', '..');

function toBase64Url(input: Buffer | string): string {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf-8') : input;
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function signTestRs256Jwt(
  header: Record<string, unknown>,
  payload: Record<string, unknown>,
  privateKey: ReturnType<typeof generateKeyPairSync>['privateKey']
): string {
  const h = toBase64Url(JSON.stringify(header));
  const p = toBase64Url(JSON.stringify(payload));
  const sig = cryptoSign('sha256', Buffer.from(`${h}.${p}`, 'utf-8'), privateKey);
  return `${h}.${p}.${toBase64Url(sig)}`;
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

afterEach(() => {
  vi.restoreAllMocks();
  clearAppleJwksCache();
});

describe('Wave 4 — Apple App Store Compliance, Auth, Account Deletion & UGC Safety', () => {
  it('cryptographically verifies Sign in with Apple RS256 ID tokens via Apple JWKS and rejects tampered/wrong-aud/expired tokens', async () => {
    const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
    const jwk = { ...(publicKey.export({ format: 'jwk' }) as Record<string, unknown>), kid: 'apple-kid-test-1', alg: 'RS256' };

    const originalFetch = globalThis.fetch;
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (url === 'https://appleid.apple.com/auth/keys') {
        return new Response(JSON.stringify({ keys: [jwk] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      return originalFetch(input, init);
    });

    const nowSec = Math.floor(Date.now() / 1000);
    const validJwt = signTestRs256Jwt(
      { alg: 'RS256', kid: 'apple-kid-test-1', typ: 'JWT' },
      {
        iss: 'https://appleid.apple.com',
        aud: 'com.lutik.ios',
        exp: nowSec + 600,
        iat: nowSec,
        sub: '001234.apple-user-sub.9999',
        email: 'relay123@privaterelay.appleid.com',
        email_verified: 'true',
        is_private_email: 'true'
      },
      privateKey
    );

    const verified = await verifyAppleIdToken(validJwt, ['com.lutik.ios', 'com.lutik.web'], 'Aria Frost');
    expect(verified.sub).toBe('001234.apple-user-sub.9999');
    expect(verified.email).toBe('relay123@privaterelay.appleid.com');
    expect(verified.emailVerified).toBe(true);
    expect(verified.isPrivateEmail).toBe(true);
    expect(verified.name).toBe('Aria Frost');

    // Tampered payload rejected
    const parts = validJwt.split('.');
    const tamperedPayload = toBase64Url(
      JSON.stringify({
        iss: 'https://appleid.apple.com',
        aud: 'com.lutik.ios',
        exp: nowSec + 600,
        sub: 'evil-sub-override'
      })
    );
    await expect(
      verifyAppleIdToken(`${parts[0]}.${tamperedPayload}.${parts[2]}`, ['com.lutik.ios'])
    ).rejects.toThrow(/signature/i);

    // Wrong audience rejected
    await expect(verifyAppleIdToken(validJwt, ['com.other.app'])).rejects.toThrow(/audience/i);

    // Expired token rejected
    const expiredJwt = signTestRs256Jwt(
      { alg: 'RS256', kid: 'apple-kid-test-1' },
      {
        iss: 'https://appleid.apple.com',
        aud: 'com.lutik.ios',
        exp: nowSec - 60,
        sub: '001234.apple-user-sub.9999'
      },
      privateKey
    );
    await expect(verifyAppleIdToken(expiredJwt, ['com.lutik.ios'])).rejects.toThrow(/expired/i);

    // Wrong issuer rejected
    const badIssJwt = signTestRs256Jwt(
      { alg: 'RS256', kid: 'apple-kid-test-1' },
      {
        iss: 'https://evil.example.com',
        aud: 'com.lutik.ios',
        exp: nowSec + 600,
        sub: '001234.apple-user-sub.9999'
      },
      privateKey
    );
    await expect(verifyAppleIdToken(badIssJwt, ['com.lutik.ios'])).rejects.toThrow(/issuer/i);
  });

  it('supports POST /api/auth/apple (Hide My Email, returning login without email, email linking) and exposes Apple + legal URLs in /api/config', async () => {
    const store = new MemoryAccountStore();
    const lutik = createLutikServer({
      port: 0,
      accountStore: store,
      jwtSecret: 'wave4-secret',
      appleClientId: 'com.lutik.ios,com.lutik.web',
      serverName: 'Lutik AppStore Test',
      verifyAppleToken: async (idToken, expectedAudiences, fallbackName) => {
        expect(expectedAudiences).toEqual(['com.lutik.ios', 'com.lutik.web']);
        if (idToken === 'apple-relay-first') {
          return {
            sub: 'apple-sub-relay-1',
            email: 'hidden99@privaterelay.appleid.com',
            emailVerified: true,
            isPrivateEmail: true,
            name: fallbackName || 'Adventurer'
          };
        }
        if (idToken === 'apple-relay-returning') {
          // Apple often omits email on subsequent sign-ins
          return {
            sub: 'apple-sub-relay-1',
            email: null,
            emailVerified: false,
            isPrivateEmail: true,
            name: 'Adventurer'
          };
        }
        if (idToken === 'apple-link-existing') {
          return {
            sub: 'apple-sub-linked-2',
            email: 'dualuser@example.com',
            emailVerified: true,
            isPrivateEmail: false,
            name: 'Dual Hero'
          };
        }
        throw new Error('Invalid Apple token');
      }
    });
    await lutik.ready;
    await new Promise<void>((resolve) => lutik.server.listen(0, '127.0.0.1', () => resolve()));
    const addr = lutik.server.address() as AddressInfo;
    const baseUrl = `http://127.0.0.1:${addr.port}`;

    try {
      const cfg = (await (await fetch(`${baseUrl}/api/config`)).json()) as ServerPublicConfig;
      expect(cfg.appleClientId).toBe('com.lutik.ios');
      expect(cfg.appleSignInEnabled).toBe(true);
      expect(cfg.legalUrls).toEqual({ privacy: '/privacy', terms: '/terms', support: '/support' });

      // 1. First Sign in with Apple (Hide My Email)
      const firstRes = await fetch(`${baseUrl}/api/auth/apple`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: 'apple-relay-first', fullName: 'Starlight' })
      });
      expect(firstRes.status).toBe(200);
      const firstAuth = (await firstRes.json()) as AuthResponse;
      expect(firstAuth.account.email).toBe('hidden99@privaterelay.appleid.com');
      expect(firstAuth.account.displayName).toBe('Starlight');
      expect(firstAuth.account.providers).toEqual(['apple']);

      // Password login on Apple-only account returns helpful Apple provider error
      const pwTry = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'hidden99@privaterelay.appleid.com', password: 'password123' })
      });
      expect(pwTry.status).toBe(401);
      const pwBody = (await pwTry.json()) as { error: string };
      expect(pwBody.error).toMatch(/Sign in with Apple/i);

      // 2. Returning Apple login without email re-authenticates the exact same account
      const returnRes = await fetch(`${baseUrl}/api/auth/apple`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: 'apple-relay-returning' })
      });
      expect(returnRes.status).toBe(200);
      const returnAuth = (await returnRes.json()) as AuthResponse;
      expect(returnAuth.account.id).toBe(firstAuth.account.id);

      // 3. Linking Apple to existing email account
      const regRes = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'dualuser@example.com', password: 'strongpassword', displayName: 'DualUser' })
      });
      expect(regRes.status).toBe(201);
      const regAuth = (await regRes.json()) as AuthResponse;

      const linkRes = await fetch(`${baseUrl}/api/auth/apple`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: 'apple-link-existing' })
      });
      expect(linkRes.status).toBe(200);
      const linkAuth = (await linkRes.json()) as AuthResponse;
      expect(linkAuth.account.id).toBe(regAuth.account.id);
      expect(linkAuth.account.providers).toContain('email');
      expect(linkAuth.account.providers).toContain('apple');
    } finally {
      await lutik.shutdown();
    }
  });

  it('permanently deletes account via DELETE /api/account, disconnects live WS, scrubs all world state, and persists deletion on FileAccountStore', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'lutik-wave4-delete-'));
    const store = new FileAccountStore(dir);
    const lutik = createLutikServer({
      port: 0,
      accountStore: store,
      jwtSecret: 'wave4-del-secret'
    });
    await lutik.ready;
    await new Promise<void>((resolve) => lutik.server.listen(0, '127.0.0.1', () => resolve()));
    const addr = lutik.server.address() as AddressInfo;
    const baseUrl = `http://127.0.0.1:${addr.port}`;
    const wsUrl = `ws://127.0.0.1:${addr.port}/ws`;

    try {
      // Register & create hero
      const reg = (await (
        await fetch(`${baseUrl}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: 'delete-me@example.com', password: 'strongpassword', displayName: 'DeleteHero' })
        })
      ).json()) as AuthResponse;

      const charRes = await fetch(`${baseUrl}/api/account/characters`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${reg.token}`
        },
        body: JSON.stringify({ name: 'DoomedHero', classId: 'knight', skipTutorial: true })
      });
      expect(charRes.status).toBe(201);
      const { character } = (await charRes.json()) as { character: { id: string; name: string } };

      // Seed shared bank + player mail + connect live WS
      await store.saveSharedBank(reg.account.id, [createItemInstance('iron_runeblade', { id: 'shared_bank_sword_1' })]);
      const client = await connectWs(wsUrl);
      client.ws.send(JSON.stringify({ type: 'auth_token', token: reg.token, characterId: character.id }));
      await client.waitFor((m) => m.type === 'welcome');

      // Wrong confirmation rejected
      const badConfirm = await fetch(`${baseUrl}/api/account`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${reg.token}` },
        body: JSON.stringify({ confirm: 'RESET' })
      });
      expect(badConfirm.status).toBe(400);

      // Permanent DELETE succeeds
      const delRes = await fetch(`${baseUrl}/api/account`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${reg.token}` },
        body: JSON.stringify({ confirm: 'DELETE' })
      });
      expect(delRes.status).toBe(200);
      const delBody = (await delRes.json()) as { ok: boolean; deletedCharacters: number };
      expect(delBody.ok).toBe(true);
      expect(delBody.deletedCharacters).toBe(1);

      // Live WS was disconnected
      const closeInfo = await client.closed;
      expect(closeInfo.code).toBeGreaterThanOrEqual(1000);

      // Old JWT is immediately rejected (401)
      const meAfter = await fetch(`${baseUrl}/api/account/me`, {
        headers: { Authorization: `Bearer ${reg.token}` }
      });
      expect(meAfter.status).toBe(401);

      // Login with deleted email fails (401)
      const loginAfter = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'delete-me@example.com', password: 'strongpassword' })
      });
      expect(loginAfter.status).toBe(401);

      // Reload FileAccountStore from disk to confirm durable scrub
      await lutik.shutdown();
      const reloaded = new FileAccountStore(dir);
      await reloaded.init();
      expect(await reloaded.getAccountByEmail('delete-me@example.com')).toBeNull();
      expect(await reloaded.load('DoomedHero')).toBeNull();
      expect(await reloaded.loadSharedBank(reg.account.id)).toEqual([]);
      await reloaded.close();
    } finally {
      await lutik.shutdown().catch(() => {});
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('enforces profanity filter with zero RPG false positives, chat spam throttle, offline mail block fix, and player report persistence', async () => {
    // 1. Profanity filter unit invariants — ZERO RPG false positives
    const cleanRpgTerms = [
      'Knight',
      'Shadow Assassin',
      'Class Master',
      'Compass',
      'Brass Shield',
      'Glass Vial',
      'Green Grass',
      'Secret Passage',
      'Tortoise Shell',
      'Belfry Pass'
    ];
    for (const term of cleanRpgTerms) {
      expect(containsProfanity(term)).toBe(false);
      expect(checkCleanName(term).ok).toBe(true);
      expect(censorProfanity(term)).toEqual({ text: term, censored: false });
    }

    // Catches direct profanity, l33tspeak, repeated chars, spaced letters, punctuated bypasses, and slurs
    expect(containsProfanity('fuck')).toBe(true);
    expect(containsProfanity('sh1t')).toBe(true);
    expect(containsProfanity('fuuuuuck')).toBe(true);
    expect(containsProfanity('f u c k')).toBe(true);
    expect(containsProfanity('f.u.c.k')).toBe(true);
    expect(checkCleanName('BadFuckName').ok).toBe(false);
    const censored = censorProfanity('Hey knight, this bullshit is f.u.c.k bad');
    expect(censored.censored).toBe(true);
    expect(censored.text).toContain('knight');
    expect(censored.text).not.toMatch(/bullshit|f\.u\.c\.k/i);

    // 2. GameWorld UGC moderation, spam throttle, offline mail block fix, and player_report hook
    const store = new MemoryCharacterStore();
    const savedReports: unknown[] = [];
    const world = new GameWorld(store, () => 0.5, {
      onPlayerReport: (r) => {
        savedReports.push(r);
      }
    });
    await world.init();

    const msgsA: ServerMessage[] = [];
    const msgsB: ServerMessage[] = [];
    const alice = await world.addPlayer('AliceSafe', 'knight', (m) => msgsA.push(m));
    const bob = await world.addPlayer('BobSafe', 'ranger', (m) => msgsB.push(m));
    alice.gold = 5000;
    bob.gold = 5000;

    // Profane chat is censored and carries canonical senderName
    world.handleMessage(alice.id, { type: 'chat', channel: 'global', text: 'What the fuck knight' }, 1000);
    const firstChat = msgsB.find((m) => m.type === 'chat' && m.message.channel === 'global');
    expect(firstChat?.type).toBe('chat');
    if (firstChat?.type === 'chat') {
      expect(firstChat.message.senderName).toBe('AliceSafe');
      expect(firstChat.message.text).toContain('knight');
      expect(firstChat.message.text).not.toMatch(/fuck/i);
    }

    // Duplicate message within 1.5s is throttled
    const countBeforeDup = msgsB.filter((m) => m.type === 'chat').length;
    world.handleMessage(alice.id, { type: 'chat', channel: 'global', text: 'What the fuck knight' }, 1400);
    expect(msgsB.filter((m) => m.type === 'chat').length).toBe(countBeforeDup);

    // Chat burst spam throttle (max 5 messages / 8s)
    for (let i = 1; i <= 5; i++) {
      world.handleMessage(alice.id, { type: 'chat', channel: 'global', text: `Unique msg ${i}` }, 2000 + i * 200);
    }
    const spamToast = [...msgsA].reverse().find((m) => m.type === 'toast' && /too quickly/i.test(m.text));
    expect(spamToast).toBeTruthy();

    // Profane whisper censored
    world.handleMessage(alice.id, { type: 'whisper', targetName: 'BobSafe', text: 'stop this shit' }, 15_000);
    const whisperMsg = [...msgsB].reverse().find((m) => m.type === 'chat' && m.message.channel === 'whisper');
    expect(whisperMsg?.type).toBe('chat');
    if (whisperMsg?.type === 'chat') {
      expect(whisperMsg.message.text).not.toMatch(/shit/i);
    }

    // Profane guild name rejected
    world.handleMessage(alice.id, { type: 'guild_create', name: 'Fuck Guild', tag: 'FUK' }, 16_000);
    expect(alice.guildId).toBeNull();

    // Offline Mail Block Bug Fix: Bob blocks Alice while online (Bob is in knownCharacterNames!),
    // Bob goes offline, Alice attempts to mail Bob -> MUST be blocked without deducting gold!
    world.handleMessage(bob.id, { type: 'player_block', targetName: 'AliceSafe' }, 17_000);
    await world.removePlayer(bob.id);
    const goldBeforeBlockedMail = alice.gold;
    world.handleMessage(
      alice.id,
      { type: 'mail_send', recipientName: 'BobSafe', subject: 'Hi', body: 'Blocked mail attempt', gold: 100 },
      18_000
    );
    expect(alice.gold).toBe(goldBeforeBlockedMail);
    const blockedMailToast = [...msgsA]
      .reverse()
      .find((m) => m.type === 'toast' && /not accepting mail from you/i.test(m.text));
    expect(blockedMailToast).toBeTruthy();

    // Player Report via WS persists via onPlayerReport and enforces 10s cooldown
    world.handleMessage(
      alice.id,
      {
        type: 'player_report',
        targetName: 'BobSafe',
        reason: 'harassment',
        details: 'Rude messages in Valenhold',
        chatSnippet: 'Mean message'
      },
      20_000
    );
    expect(savedReports.length).toBe(1);
    expect(world.getRecentPlayerReports().length).toBe(1);
    // Cooldown rejects rapid second report
    world.handleMessage(
      alice.id,
      { type: 'player_report', targetName: 'BobSafe', reason: 'spam' },
      22_000
    );
    expect(savedReports.length).toBe(1);
  });

  it('serves /privacy, /terms, /support HTML pages, rejects profane account/character names, and persists POST /api/reports', async () => {
    const store = new MemoryAccountStore();
    const lutik = createLutikServer({
      port: 0,
      accountStore: store,
      jwtSecret: 'wave4-legal-secret'
    });
    await lutik.ready;
    await new Promise<void>((resolve) => lutik.server.listen(0, '127.0.0.1', () => resolve()));
    const addr = lutik.server.address() as AddressInfo;
    const baseUrl = `http://127.0.0.1:${addr.port}`;

    try {
      for (const path of ['/privacy', '/terms', '/support']) {
        const res = await fetch(`${baseUrl}${path}`);
        expect(res.status).toBe(200);
        expect(res.headers.get('content-type')).toContain('text/html');
        const html = await res.text();
        expect(html).toContain('Lutik');
      }
      const termsHtml = await (await fetch(`${baseUrl}/terms`)).text();
      expect(termsHtml).toMatch(/zero tolerance/i);
      const privacyHtml = await (await fetch(`${baseUrl}/privacy`)).text();
      expect(privacyHtml).toMatch(/Delete Account Permanently/i);

      // Profane displayName rejected at registration
      const badDisplay = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'clean@example.com', password: 'strongpassword', displayName: 'FuckLord' })
      });
      expect(badDisplay.status).toBe(400);

      // Clean registration succeeds
      const okReg = (await (
        await fetch(`${baseUrl}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: 'clean@example.com', password: 'strongpassword', displayName: 'KnightAria' })
        })
      ).json()) as AuthResponse;

      // Profane character name rejected
      const badChar = await fetch(`${baseUrl}/api/account/characters`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${okReg.token}` },
        body: JSON.stringify({ name: 'Sh1tKnight', classId: 'knight' })
      });
      expect(badChar.status).toBe(400);

      // Clean RPG character name accepted (no false positive on Knight / Assassin)
      const okChar = await fetch(`${baseUrl}/api/account/characters`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${okReg.token}` },
        body: JSON.stringify({ name: 'KnightAssassin', classId: 'knight' })
      });
      expect(okChar.status).toBe(201);

      // HTTP POST /api/reports persists into AccountStore
      const rptRes = await fetch(`${baseUrl}/api/reports`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${okReg.token}` },
        body: JSON.stringify({
          targetName: 'BadActor',
          reason: 'spam',
          details: 'Flooding global chat',
          chatSnippet: 'BUY GOLD NOW'
        })
      });
      expect(rptRes.status).toBe(201);
      const storedReports = await store.listPlayerReports(10);
      expect(storedReports.length).toBe(1);
      expect(storedReports[0].targetName).toBe('BadActor');
      expect(storedReports[0].reason).toBe('spam');
    } finally {
      await lutik.shutdown();
    }
  });

  it('satisfies client App Store compliance invariants (no window.confirm, no dev placeholders, EULA, Delete Account, Report & Block UI)', async () => {
    const [indexHtml, mainSrc, modalsSrc, socialSrc] = await Promise.all([
      readFile(join(REPO_ROOT, 'packages/client/index.html'), 'utf-8'),
      readFile(join(REPO_ROOT, 'packages/client/src/main.ts'), 'utf-8'),
      readFile(join(REPO_ROOT, 'packages/client/src/ui/modals.ts'), 'utf-8'),
      readFile(join(REPO_ROOT, 'packages/client/src/ui/modalPanels/socialPanel.ts'), 'utf-8')
    ]);

    for (const src of [indexHtml, mainSrc, modalsSrc, socialSrc]) {
      expect(src).not.toContain('window.confirm(');
      expect(src).not.toContain('window.prompt(');
      expect(src).not.toContain('Reset Account (Testing)');
      expect(src).not.toContain('Set GOOGLE_CLIENT_ID');
    }

    expect(indexHtml).toContain('account-accept-terms');
    expect(indexHtml).toContain('Delete Account Permanently');
    expect(indexHtml).toContain('player-report-backdrop');
    expect(indexHtml).toContain('legal-doc-backdrop');
    expect(mainSrc).toContain('btn-apple-signin');
    expect(mainSrc).toContain('data-popover-action="report"');
    expect(mainSrc).toContain('data-popover-action="block"');
    expect(mainSrc).toContain('data-hud-report-target');
    expect(modalsSrc).toContain('Delete Account Permanently');
    expect(modalsSrc).toContain('data-settings-legal');
    expect(socialSrc).toContain('data-chat-report-target');
    expect(socialSrc).toContain('data-chat-block-target');
  });
});
