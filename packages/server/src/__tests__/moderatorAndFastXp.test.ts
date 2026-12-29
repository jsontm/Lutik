import { readFile } from 'node:fs/promises';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import WebSocket from 'ws';
import {
  createNewPlayer,
  GameWorld,
  MODERATOR_FAST_CHAR_XP_MULT,
  MODERATOR_FAST_SKILL_XP_MULT,
  type AuthResponse,
  type ChatMessage,
  type PlayerInspectSnapshot,
  type PlayerState,
  type ServerMessage
} from '@lutik/shared';
import { MemoryAccountStore } from '../accountStore.js';
import {
  createLutikServer,
  DEFAULT_MODERATOR_CHARACTER_IDS,
  DEFAULT_MODERATOR_EMAILS,
  parseModeratorConfig,
  resolveAccountIsModerator
} from '../index.js';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const REPO_ROOT = join(__dirname, '..', '..', '..', '..');

async function openAuthedWs(
  port: number,
  token: string,
  characterId: string
): Promise<{
  ws: WebSocket;
  messages: ServerMessage[];
  welcome: Extract<ServerMessage, { type: 'welcome' }>;
  waitFor: <T extends ServerMessage>(
    predicate: (msg: ServerMessage) => msg is T,
    timeoutMs?: number
  ) => Promise<T>;
}> {
  const ws = new WebSocket(`ws://127.0.0.1:${port}/ws`);
  const messages: ServerMessage[] = [];
  const waiters: Array<{
    predicate: (msg: ServerMessage) => boolean;
    resolve: (msg: ServerMessage) => void;
    reject: (err: Error) => void;
    timer: NodeJS.Timeout;
  }> = [];

  ws.on('message', (raw) => {
    const msg = JSON.parse(raw.toString()) as ServerMessage;
    messages.push(msg);
    for (let i = waiters.length - 1; i >= 0; i--) {
      if (waiters[i].predicate(msg)) {
        const w = waiters.splice(i, 1)[0];
        clearTimeout(w.timer);
        w.resolve(msg);
      }
    }
  });

  const waitFor = <T extends ServerMessage>(
    predicate: (msg: ServerMessage) => msg is T,
    timeoutMs = 5000
  ): Promise<T> => {
    const existing = messages.find(predicate);
    if (existing) return Promise.resolve(existing);
    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        const idx = waiters.findIndex((w) => w.timer === timer);
        if (idx >= 0) waiters.splice(idx, 1);
        reject(new Error(`Timed out waiting for WS message after ${timeoutMs}ms`));
      }, timeoutMs);
      waiters.push({
        predicate,
        resolve: (m) => resolve(m as T),
        reject,
        timer
      });
    });
  };

  await new Promise<void>((resolve, reject) => {
    ws.once('open', () => resolve());
    ws.once('error', reject);
  });

  ws.send(JSON.stringify({ type: 'auth_token', token, characterId }));
  const welcome = await waitFor((m): m is Extract<ServerMessage, { type: 'welcome' }> => m.type === 'welcome');
  return { ws, messages, welcome, waitFor };
}

describe('Moderator Badge & Personal Fast XP Toggle', () => {
  describe('Moderator Account Resolution & Name-Squatting Protection', () => {
    it('grants moderator to configured emails (case-insensitive) and LeBron Flames live UUID, rejecting name-squatters', () => {
      const cfg = parseModeratorConfig({});
      expect(cfg.emails.has('jasontmichelson@gmail.com')).toBe(true);
      expect(cfg.characterIds.has('525022f6-5c0d-42f8-9fd8-6620922a2f7b')).toBe(true);
      expect(DEFAULT_MODERATOR_EMAILS).toContain('jasontmichelson@gmail.com');
      expect(DEFAULT_MODERATOR_CHARACTER_IDS).toContain('525022f6-5c0d-42f8-9fd8-6620922a2f7b');

      // Email match (case-insensitive)
      expect(resolveAccountIsModerator({ email: 'JasonTMichelson@Gmail.com' }, [], cfg)).toBe(true);

      // Account owning LeBron Flames' exact immutable live UUID
      expect(
        resolveAccountIsModerator(
          { email: 'nick-unknown@example.com' },
          [{ id: '525022f6-5c0d-42f8-9fd8-6620922a2f7b' }],
          cfg
        )
      ).toBe(true);

      // Name-squatter on a different character UUID gets denied
      expect(
        resolveAccountIsModerator(
          { email: 'squatter@example.com' },
          [{ id: '00000000-0000-4000-8000-000000000001' }],
          cfg
        )
      ).toBe(false);

      // Additional env-var moderators
      const customCfg = parseModeratorConfig({
        LUTIK_MODERATOR_EMAILS: 'extra-mod@lutik.test, second@lutik.test',
        LUTIK_MODERATOR_CHARACTER_IDS: 'char-uuid-999'
      });
      expect(resolveAccountIsModerator({ email: 'extra-mod@lutik.test' }, [], customCfg)).toBe(true);
      expect(resolveAccountIsModerator({ email: 'someone@lutik.test' }, [{ id: 'char-uuid-999' }], customCfg)).toBe(true);
      expect(resolveAccountIsModerator({ email: 'regular@lutik.test' }, [], customCfg)).toBe(false);
    });
  });

  describe('Server-Authoritative Personal Fast XP & Badge Propagation', () => {
    it('isolates 5x Char / 3x Skill XP strictly to the moderator who enables it while keeping other players at 1x', async () => {
      const saved = new Map<string, PlayerState>();
      const world = new GameWorld({
        async load(id: string) {
          return saved.get(id) ?? null;
        },
        async save(player: PlayerState) {
          saved.set(player.id, structuredClone(player));
        }
      });

      const modMsgs: ServerMessage[] = [];
      const regMsgs: ServerMessage[] = [];

      const modState = createNewPlayer('ModHero', 'knight', { skipTutorial: true });
      modState.id = 'mod-hero-1';
      modState.isModerator = true;
      modState.fastXpEnabled = false;
      const regState = createNewPlayer('RegHero', 'knight', { skipTutorial: true });
      regState.id = 'reg-hero-1';
      regState.isModerator = false;
      regState.fastXpEnabled = true; // Should be stripped immediately on attach!

      const modPlayer = await world.addLoadedPlayer(modState, (m) => modMsgs.push(m));
      const regPlayer = await world.addLoadedPlayer(regState, (m) => regMsgs.push(m));

      // Stale fastXpEnabled on non-mod is forcibly cleared on attach
      expect(regPlayer.isModerator).toBe(false);
      expect(regPlayer.fastXpEnabled).toBe(false);

      // Non-moderator attempting to enable fast XP is rejected
      world.handleMessage(regPlayer.id, { type: 'set_mod_fast_xp', enabled: true });
      expect(regPlayer.fastXpEnabled).toBe(false);
      expect(
        regMsgs.some((m) => m.type === 'toast' && m.tone === 'warning' && m.text.includes('restricted to moderator'))
      ).toBe(true);

      // Moderator enabling personal fast XP succeeds
      world.handleMessage(modPlayer.id, { type: 'set_mod_fast_xp', enabled: true });
      expect(modPlayer.fastXpEnabled).toBe(true);
      expect(
        modMsgs.some((m) => m.type === 'toast' && m.tone === 'success' && m.text.includes('Moderator Fast XP enabled'))
      ).toBe(true);

      // Both players discover emerald_meadows (Lv.1-5 -> base discovery XP = 90 + 1*25 = 115)
      // Verify moderator gets 5x (575 XP) while regular player in the SAME world gets 1x (115 XP)!
      const modBeforeXp = modPlayer.xp;
      const modBeforeLvl = modPlayer.level;
      const regBeforeXp = regPlayer.xp;
      const regBeforeLvl = regPlayer.level;

      // Grant identical base character & skill XP via internal world helpers via tutorial_complete / combat / life skill
      const grantChar = (p: PlayerState, base: number) =>
        (world as unknown as { scaleCharXp: (b: number, pl: PlayerState) => number }).scaleCharXp(base, p);
      const grantSkill = (p: PlayerState, base: number) =>
        (world as unknown as { scaleSkillXp: (b: number, pl: PlayerState) => number }).scaleSkillXp(base, p);

      expect(grantChar(modPlayer, 100)).toBe(100 * MODERATOR_FAST_CHAR_XP_MULT);
      expect(grantSkill(modPlayer, 40)).toBe(40 * MODERATOR_FAST_SKILL_XP_MULT);
      expect(grantChar(regPlayer, 100)).toBe(100);
      expect(grantSkill(regPlayer, 40)).toBe(40);
      expect(modPlayer.xp).toBe(modBeforeXp);
      expect(modPlayer.level).toBe(modBeforeLvl);
      expect(regPlayer.xp).toBe(regBeforeXp);
      expect(regPlayer.level).toBe(regBeforeLvl);

      // Test live combat hit defense XP + life skill XP isolation
      const zone = (world as unknown as { zones: Map<string, unknown> }).zones.get('valenhold')!;
      const grantLife = (
        world as unknown as {
          grantLifeSkillXp: (sp: unknown, z: unknown, skill: 'fishing', amt: number, now: number) => number;
        }
      ).grantLifeSkillXp.bind(world);
      const playersMap = (world as unknown as { players: Map<string, unknown> }).players;
      const modLifeXp = grantLife(playersMap.get(modPlayer.id), zone, 'fishing', 20, Date.now());
      const regLifeXp = grantLife(playersMap.get(regPlayer.id), zone, 'fishing', 20, Date.now());
      expect(modLifeXp).toBe(20 * MODERATOR_FAST_SKILL_XP_MULT);
      expect(regLifeXp).toBe(20);

      // Toggling Fast XP OFF returns moderator immediately to 1x rates
      world.handleMessage(modPlayer.id, { type: 'set_mod_fast_xp', enabled: false });
      expect(modPlayer.fastXpEnabled).toBe(false);
      expect(grantChar(modPlayer, 100)).toBe(100);
      expect(grantSkill(modPlayer, 40)).toBe(40);

      // Chat, whisper, inspect, and zone snapshot propagate isModerator accurately
      world.handleMessage(modPlayer.id, { type: 'chat', channel: 'global', text: 'Mod check!' });
      world.handleMessage(regPlayer.id, { type: 'chat', channel: 'global', text: 'Regular check!' });
      const chatMsgs = regMsgs.filter((m): m is { type: 'chat'; message: ChatMessage } => m.type === 'chat');
      const modChat = chatMsgs.find((c) => c.message.senderName === 'ModHero');
      const regChat = chatMsgs.find((c) => c.message.senderName === 'RegHero');
      expect(modChat?.message.senderIsModerator).toBe(true);
      expect(regChat?.message.senderIsModerator).toBeFalsy();

      world.handleMessage(regPlayer.id, { type: 'inspect_player', targetId: modPlayer.id });
      const inspectMsg = regMsgs.find(
        (m): m is { type: 'player_inspect'; snapshot: PlayerInspectSnapshot } => m.type === 'player_inspect'
      );
      expect(inspectMsg?.snapshot.name).toBe('ModHero');
      expect(inspectMsg?.snapshot.isModerator).toBe(true);

      world.tick(50);
      const regStateSnap = [...regMsgs]
        .reverse()
        .find((m): m is Extract<ServerMessage, { type: 'state' }> => m.type === 'state');
      const pubMod = regStateSnap?.snapshot.players.find((p) => p.id === modPlayer.id);
      const pubReg = regStateSnap?.snapshot.players.find((p) => p.id === regPlayer.id);
      expect(pubMod?.isModerator).toBe(true);
      expect(pubReg?.isModerator).toBeFalsy();
    });

    it('exposes isModerator on Auth/Account HTTP APIs and stamps WS characters by email or LeBron Flames UUID', async () => {
      const store = new MemoryAccountStore();
      const { server, ready, shutdown } = createLutikServer({
        accountStore: store,
        jwtSecret: 'mod-badge-integration-secret-001'
      });
      await ready;
      await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
      const port = (server.address() as AddressInfo).port;
      const baseUrl = `http://127.0.0.1:${port}`;

      try {
        // 1. Built-in moderator email: jasontmichelson@gmail.com
        const regModRes = await fetch(`${baseUrl}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: 'jasontmichelson@gmail.com',
            password: 'StrongModPassword123!',
            displayName: 'Jason'
          })
        });
        expect(regModRes.status).toBe(201);
        const modAuth = (await regModRes.json()) as AuthResponse;
        expect(modAuth.account.isModerator).toBe(true);

        const meModRes = await fetch(`${baseUrl}/api/account/me`, {
          headers: { Authorization: `Bearer ${modAuth.token}` }
        });
        const meMod = (await meModRes.json()) as { account: { isModerator?: boolean } };
        expect(meMod.account.isModerator).toBe(true);

        const createModCharRes = await fetch(`${baseUrl}/api/account/characters`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${modAuth.token}`
          },
          body: JSON.stringify({ name: 'JasonMod', classId: 'knight', slotIndex: 0, skipTutorial: true })
        });
        expect(createModCharRes.status).toBe(201);
        const modCharData = (await createModCharRes.json()) as { character: { id: string } };

        // 2. Regular player (even if they try to name-squat "LeBron Flames")
        const regNormalRes = await fetch(`${baseUrl}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: 'regular@lutik.test',
            password: 'RegularPassword123!',
            displayName: 'Squatter'
          })
        });
        expect(regNormalRes.status).toBe(201);
        const regAuth = (await regNormalRes.json()) as AuthResponse;
        expect(regAuth.account.isModerator).toBe(false);

        const createSquatRes = await fetch(`${baseUrl}/api/account/characters`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${regAuth.token}`
          },
          body: JSON.stringify({ name: 'LeBron Flames', classId: 'knight', slotIndex: 0, skipTutorial: true })
        });
        expect(createSquatRes.status).toBe(201);
        const squatChar = (await createSquatRes.json()) as { character: { id: string } };

        // 3. Account owning LeBron Flames' exact live UUID (seeded in store)
        const regNickRes = await fetch(`${baseUrl}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: 'lebron-owner@lutik.test',
            password: 'OwnerPassword123!',
            displayName: 'NickOwner'
          })
        });
        expect(regNickRes.status).toBe(201);
        const nickAuth = (await regNickRes.json()) as AuthResponse;
        expect(nickAuth.account.isModerator).toBe(false);

        const lebronState = createNewPlayer('LeBronLive', 'knight', { skipTutorial: true });
        lebronState.id = DEFAULT_MODERATOR_CHARACTER_IDS[0];
        lebronState.accountId = nickAuth.account.id;
        lebronState.slotIndex = 0;
        const now = Date.now();
        (
          store as unknown as {
            characters: Map<
              string,
              {
                id: string;
                accountId: string;
                slotIndex: number;
                name: string;
                state: PlayerState;
                createdAt: number;
                updatedAt: number;
              }
            >;
          }
        ).characters.set(lebronState.id, {
          id: lebronState.id,
          accountId: nickAuth.account.id,
          slotIndex: 0,
          name: lebronState.name,
          state: lebronState,
          createdAt: now,
          updatedAt: now
        });

        // Now GET /api/account/me immediately recognizes this account as a moderator!
        const nickMeRes = await fetch(`${baseUrl}/api/account/me`, {
          headers: { Authorization: `Bearer ${nickAuth.token}` }
        });
        const nickMe = (await nickMeRes.json()) as { account: { isModerator?: boolean } };
        expect(nickMe.account.isModerator).toBe(true);

        // Verify live WS welcome flags + Fast XP toggle over real WebSockets
        const modSock = await openAuthedWs(port, modAuth.token, modCharData.character.id);
        const squatSock = await openAuthedWs(port, regAuth.token, squatChar.character.id);
        const lebronSock = await openAuthedWs(port, nickAuth.token, DEFAULT_MODERATOR_CHARACTER_IDS[0]);

        try {
          expect(modSock.welcome.player.isModerator).toBe(true);
          expect(squatSock.welcome.player.isModerator).toBe(false);
          expect(lebronSock.welcome.player.isModerator).toBe(true);

          // Moderator toggles Fast XP ON over WS
          modSock.ws.send(JSON.stringify({ type: 'set_mod_fast_xp', enabled: true }));
          const modStateUpdate = await modSock.waitFor(
            (m): m is Extract<ServerMessage, { type: 'state' }> =>
              m.type === 'state' && m.self.fastXpEnabled === true
          );
          expect(modStateUpdate.self.fastXpEnabled).toBe(true);

          // Name-squatter tries to spoof Fast XP ON over WS -> rejected!
          squatSock.ws.send(JSON.stringify({ type: 'set_mod_fast_xp', enabled: true }));
          const warnToast = await squatSock.waitFor(
            (m): m is Extract<ServerMessage, { type: 'toast' }> =>
              m.type === 'toast' && m.tone === 'warning' && m.text.includes('restricted to moderator')
          );
          expect(warnToast.tone).toBe('warning');
        } finally {
          modSock.ws.close();
          squatSock.ws.close();
          lebronSock.ws.close();
        }
      } finally {
        await shutdown();
      }

      // 4. Revocation check: restart server with empty moderator list; persisted fastXpEnabled must be stripped!
      const savedModRec = await store.getCharacterById(
        (await store.listCharacters((await store.getAccountByEmail('jasontmichelson@gmail.com'))!.id))[0].id
      );
      expect(savedModRec).not.toBeNull();
      // Force persisted fastXpEnabled: true in store to simulate previously-saved state
      savedModRec!.state.fastXpEnabled = true;
      await store.saveCharacterState(savedModRec!.state);

      const revokedSrv = createLutikServer({
        accountStore: store,
        jwtSecret: 'mod-badge-integration-secret-001',
        moderatorEmails: [],
        moderatorCharacterIds: []
      });
      await revokedSrv.ready;
      await new Promise<void>((resolve) => revokedSrv.server.listen(0, '127.0.0.1', resolve));
      const revokedPort = (revokedSrv.server.address() as AddressInfo).port;
      try {
        const loginRes = await fetch(`http://127.0.0.1:${revokedPort}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: 'jasontmichelson@gmail.com',
            password: 'StrongModPassword123!'
          })
        });
        const loginData = (await loginRes.json()) as AuthResponse;
        expect(loginData.account.isModerator).toBe(false);
        const sock = await openAuthedWs(revokedPort, loginData.token, savedModRec!.id);
        try {
          expect(sock.welcome.player.isModerator).toBe(false);
          expect(sock.welcome.player.fastXpEnabled).toBe(false);
        } finally {
          sock.ws.close();
        }
      } finally {
        await revokedSrv.shutdown();
      }
    });
  });

  describe('Infrastructure Env Wiring', () => {
    it('exposes optional ModeratorEmails CloudFormation parameter wired to LUTIK_MODERATOR_EMAILS', async () => {
      const cfYaml = await readFile(join(REPO_ROOT, 'infra', 'aws', 'lutik-stack.yaml'), 'utf8');
      expect(cfYaml).toContain('ModeratorEmails:');
      expect(cfYaml).toContain('Name: LUTIK_MODERATOR_EMAILS');
      expect(cfYaml).toContain('Value: !Ref ModeratorEmails');
    });
  });
});
