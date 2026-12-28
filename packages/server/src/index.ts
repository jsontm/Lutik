import { randomBytes } from 'node:crypto';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { WebSocketServer, type WebSocket } from 'ws';
import {
  CLASS_DEFS,
  GameWorld,
  MAX_CHARACTER_SLOTS,
  type AuthResponse,
  type ClassId,
  type ClientMessage,
  type HiscoreCategory,
  type ServerMessage,
  type ServerPublicConfig
} from '@lutik/shared';
import {
  FileAccountStore,
  PostgresAccountStore,
  StoreError,
  toAccountProfile,
  toCharacterSummary,
  type AccountStore
} from './accountStore.js';
import {
  hashPassword,
  signAuthToken,
  validateCharacterName,
  validateEmail,
  validatePassword,
  verifyAuthToken,
  verifyGoogleIdToken,
  verifyPassword,
  type GoogleTokenVerifier
} from './auth.js';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const PORT = Number(process.env.PORT ?? 4000);
const SAVE_DIR = process.env.LUTIK_SAVE_DIR ?? join(__dirname, '..', 'data', 'saves');
const CLIENT_DIST_DIR = join(__dirname, '..', '..', 'client', 'dist');

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json'
};

export interface CreateServerOptions {
  port?: number;
  saveDir?: string;
  databaseUrl?: string;
  jwtSecret?: string;
  googleClientId?: string;
  serverName?: string;
  accountStore?: AccountStore;
  verifyGoogleToken?: GoogleTokenVerifier;
  xpMultiplier?: number;
  skillXpMultiplier?: number;
}

function sendJson(res: ServerResponse, statusCode: number, body: unknown): void {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

async function readJsonBody<T extends Record<string, unknown>>(req: IncomingMessage): Promise<T> {
  const chunks: Buffer[] = [];
  let totalBytes = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.length;
    if (totalBytes > 32_768) {
      throw new StoreError(413, 'Request body too large.');
    }
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString('utf-8').trim();
  if (!raw) return {} as T;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new StoreError(400, 'Expected a JSON object body.');
    }
    return parsed as T;
  } catch (err) {
    if (err instanceof StoreError) throw err;
    throw new StoreError(400, 'Malformed JSON payload.');
  }
}

function extractBearerToken(req: IncomingMessage): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match ? match[1].trim() : null;
}

// Alpha testing XP multipliers — flip to 1 / 1 (or set LUTIK_XP_MULT / LUTIK_SKILL_XP_MULT env vars) for public launch.
export const ALPHA_DEFAULT_XP_MULT = 5;
export const ALPHA_DEFAULT_SKILL_XP_MULT = 3;

export function createLutikServer(options?: CreateServerOptions) {
  const databaseUrl = options?.databaseUrl ?? process.env.DATABASE_URL;
  const store: AccountStore =
    options?.accountStore ??
    (databaseUrl ? new PostgresAccountStore(databaseUrl) : new FileAccountStore(options?.saveDir ?? SAVE_DIR));

  const jwtSecret =
    options?.jwtSecret ??
    process.env.AUTH_JWT_SECRET ??
    (process.env.NODE_ENV === 'production'
      ? randomBytes(32).toString('hex')
      : 'lutik-dev-jwt-secret-change-in-production');

  const googleClientId = (options?.googleClientId ?? process.env.GOOGLE_CLIENT_ID ?? '').trim();
  const serverName = (options?.serverName ?? process.env.LUTIK_SERVER_NAME ?? 'Lutik Realm 1').trim();
  const verifyGoogle: GoogleTokenVerifier = options?.verifyGoogleToken ?? verifyGoogleIdToken;
  const envXpMult = Number(process.env.LUTIK_XP_MULT);
  const envSkillXpMult = Number(process.env.LUTIK_SKILL_XP_MULT);
  const xpMultiplier =
    options?.xpMultiplier ??
    (Number.isFinite(envXpMult) && envXpMult > 0 ? envXpMult : ALPHA_DEFAULT_XP_MULT);
  const skillXpMultiplier =
    options?.skillXpMultiplier ??
    (Number.isFinite(envSkillXpMult) && envSkillXpMult > 0 ? envSkillXpMult : ALPHA_DEFAULT_SKILL_XP_MULT);

  const world = new GameWorld(store, Math.random, { xpMultiplier, skillXpMultiplier });
  const ready = store.init().then(() => world.init());
  world.start(50);

  async function buildAuthPayload(accountId: string): Promise<AuthResponse> {
    const acc = await store.getAccountById(accountId);
    if (!acc) throw new StoreError(404, 'Account not found.');
    const chars = await store.listCharacters(acc.id);
    const token = signAuthToken({ accountId: acc.id, email: acc.email }, jwtSecret);
    return {
      token,
      account: toAccountProfile(acc),
      characters: chars.map(toCharacterSummary)
    };
  }

  async function requireAuth(req: IncomingMessage) {
    const token = extractBearerToken(req);
    if (!token) throw new StoreError(401, 'Authentication required.');
    const claims = verifyAuthToken(token, jwtSecret);
    if (!claims) throw new StoreError(401, 'Session expired or invalid. Please sign in again.');
    const account = await store.getAccountById(claims.accountId);
    if (!account) throw new StoreError(401, 'Account no longer exists.');
    return account;
  }

  // In-memory IP sliding-window limiters for auth (scrypt) and heavy read endpoints
  const trustProxy = process.env.TRUST_PROXY === '1' || process.env.TRUST_PROXY === 'true';
  function getClientIp(req: IncomingMessage): { ip: string; isDirectLoopback: boolean } {
    const sockIp = req.socket.remoteAddress || 'unknown';
    const isDirectLoopback = sockIp === '127.0.0.1' || sockIp === '::1' || sockIp === '::ffff:127.0.0.1';
    if (trustProxy) {
      const rawFwd = req.headers['x-forwarded-for'];
      const parts = (Array.isArray(rawFwd) ? rawFwd[rawFwd.length - 1] : rawFwd)
        ?.split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const forwardedIp = parts && parts.length > 0 ? parts[parts.length - 1] : null;
      if (forwardedIp) {
        return { ip: forwardedIp, isDirectLoopback: false };
      }
    }
    return { ip: sockIp, isDirectLoopback };
  }

  const authRateMap = new Map<string, number[]>();
  const AUTH_RATE_WINDOW_MS = 60_000;
  const AUTH_RATE_MAX = 30;
  function enforceAuthRateLimit(req: IncomingMessage): void {
    const { ip, isDirectLoopback } = getClientIp(req);
    // Skip loopback rate limiting only for direct local requests (never spoofable via X-Forwarded-For)
    if (isDirectLoopback && !trustProxy) return;
    const now = Date.now();
    const bucket = (authRateMap.get(ip) ?? []).filter((ts) => now - ts < AUTH_RATE_WINDOW_MS);
    if (bucket.length >= AUTH_RATE_MAX) {
      throw new StoreError(429, 'Too many authentication attempts. Please wait a minute and try again.');
    }
    bucket.push(now);
    authRateMap.set(ip, bucket);
    if (authRateMap.size > 2000) {
      for (const [k, v] of authRateMap.entries()) {
        if (v.length === 0 || now - v[v.length - 1] >= AUTH_RATE_WINDOW_MS) authRateMap.delete(k);
      }
    }
  }

  const hiscoreRateMap = new Map<string, number[]>();
  function enforceHiscoreRateLimit(req: IncomingMessage): void {
    const { ip, isDirectLoopback } = getClientIp(req);
    if (isDirectLoopback && !trustProxy) return;
    const now = Date.now();
    const bucket = (hiscoreRateMap.get(ip) ?? []).filter((ts) => now - ts < 60_000);
    if (bucket.length >= 60) {
      throw new StoreError(429, 'Too many hiscores requests. Please wait a moment.');
    }
    bucket.push(now);
    hiscoreRateMap.set(ip, bucket);
    if (hiscoreRateMap.size > 2000) {
      for (const [k, v] of hiscoreRateMap.entries()) {
        if (v.length === 0 || now - v[v.length - 1] >= 60_000) hiscoreRateMap.delete(k);
      }
    }
  }

  const staticGzipCache = new Map<string, { mtimeMs: number; raw: Buffer; gz?: Buffer }>();
  const COMPRESSIBLE_EXTS = new Set(['.html', '.js', '.css', '.json', '.svg', '.webmanifest']);

  const server = createServer(async (req: IncomingMessage, res: ServerResponse) => {
    const urlPath = (req.url ?? '/').split('?')[0];
    const method = (req.method ?? 'GET').toUpperCase();

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    try {
      await ready;

      // Health & Public Config
      if (method === 'GET' && urlPath === '/api/health') {
        sendJson(res, 200, {
          ok: true,
          storageBackend: store.backend,
          xpMultiplier: world.xpMultiplier,
          skillXpMultiplier: world.skillXpMultiplier,
          ...world.getStats()
        });
        return;
      }

      if (method === 'GET' && urlPath === '/api/config') {
        const cfg: ServerPublicConfig = {
          serverName,
          googleClientId: googleClientId || null,
          maxCharacterSlots: MAX_CHARACTER_SLOTS,
          onlinePlayers: world.getStats().onlinePlayers,
          storageBackend: store.backend,
          xpMultiplier: world.xpMultiplier,
          skillXpMultiplier: world.skillXpMultiplier
        };
        sendJson(res, 200, cfg);
        return;
      }

      if (method === 'GET' && urlPath === '/api/hiscores') {
        enforceHiscoreRateLimit(req);
        const parsedUrl = new URL(req.url ?? '/api/hiscores', 'http://localhost');
        const rawCategory = (parsedUrl.searchParams.get('category') ?? 'overall') as HiscoreCategory;
        const snapshot = await world.computeHiscores(rawCategory);
        sendJson(res, 200, snapshot);
        return;
      }

      // 1. Email + Password Registration (no guest accounts)
      if (method === 'POST' && urlPath === '/api/auth/register') {
        enforceAuthRateLimit(req);
        const body = await readJsonBody<{ email?: string; password?: string; displayName?: string }>(req);
        const email = validateEmail(String(body.email ?? ''));
        if (!email) throw new StoreError(400, 'Please enter a valid email address.');
        const pwErr = validatePassword(String(body.password ?? ''));
        if (pwErr) throw new StoreError(400, pwErr);

        const existing = await store.getAccountByEmail(email);
        if (existing) {
          throw new StoreError(409, 'An account with this email already exists. Please sign in.');
        }

        const passwordHash = await hashPassword(String(body.password));
        const fallbackName = email.split('@')[0]?.slice(0, 24) || 'Adventurer';
        const displayName =
          typeof body.displayName === 'string' && body.displayName.trim().length >= 2
            ? body.displayName.trim().slice(0, 32)
            : fallbackName;

        const account = await store.createAccount({ email, displayName, passwordHash });
        const payload = await buildAuthPayload(account.id);
        sendJson(res, 201, payload);
        return;
      }

      // 2. Email + Password Login
      if (method === 'POST' && urlPath === '/api/auth/login') {
        enforceAuthRateLimit(req);
        const body = await readJsonBody<{ email?: string; password?: string }>(req);
        const email = validateEmail(String(body.email ?? ''));
        if (!email || typeof body.password !== 'string' || !body.password) {
          throw new StoreError(400, 'Email and password are required.');
        }

        const account = await store.getAccountByEmail(email);
        if (!account) {
          throw new StoreError(401, 'Invalid email or password.');
        }
        if (!account.passwordHash) {
          throw new StoreError(
            401,
            'This account uses Google Sign-In. Please click "Continue with Google".'
          );
        }
        const ok = await verifyPassword(body.password, account.passwordHash);
        if (!ok) {
          throw new StoreError(401, 'Invalid email or password.');
        }

        await store.touchLogin(account.id);
        const payload = await buildAuthPayload(account.id);
        sendJson(res, 200, payload);
        return;
      }

      // 3. Google Single Sign-In (verifies Google ID token, creates or links account)
      if (method === 'POST' && urlPath === '/api/auth/google') {
        enforceAuthRateLimit(req);
        const body = await readJsonBody<{ idToken?: string }>(req);
        if (!body.idToken || typeof body.idToken !== 'string') {
          throw new StoreError(400, 'Google ID token is required.');
        }
        let profile;
        try {
          profile = await verifyGoogle(body.idToken, googleClientId);
        } catch (err) {
          throw new StoreError(401, err instanceof Error ? err.message : 'Google authentication failed.');
        }

        let account = await store.getAccountByGoogleSub(profile.sub);
        if (!account) {
          const byEmail = await store.getAccountByEmail(profile.email);
          if (byEmail) {
            account = await store.linkGoogleSub(byEmail.id, profile.sub);
          } else {
            account = await store.createAccount({
              email: profile.email,
              displayName: profile.name,
              googleSub: profile.sub
            });
          }
        } else {
          await store.touchLogin(account.id);
        }

        const payload = await buildAuthPayload(account.id);
        sendJson(res, 200, payload);
        return;
      }

      // 4. Authenticated Account & 5-Slot Character Roster
      if (method === 'GET' && urlPath === '/api/account/me') {
        const account = await requireAuth(req);
        const chars = await store.listCharacters(account.id);
        sendJson(res, 200, {
          account: toAccountProfile(account),
          characters: chars.map(toCharacterSummary)
        });
        return;
      }

      if (method === 'POST' && urlPath === '/api/account/characters') {
        const account = await requireAuth(req);
        const body = await readJsonBody<{ name?: string; classId?: string; slotIndex?: number; skipTutorial?: boolean }>(req);
        const nameCheck = validateCharacterName(String(body.name ?? ''));
        if (!nameCheck.ok) throw new StoreError(400, nameCheck.error);

        const classId = body.classId as ClassId;
        if (!CLASS_DEFS[classId]) {
          throw new StoreError(400, 'Invalid class selection. Choose knight, wizard, or ranger.');
        }

        const slotIndex =
          typeof body.slotIndex === 'number' && Number.isInteger(body.slotIndex) ? body.slotIndex : undefined;

        const created = await store.createCharacter({
          accountId: account.id,
          name: nameCheck.name,
          classId,
          slotIndex,
          skipTutorial: Boolean(body.skipTutorial)
        });
        world.registerKnownCharacterName(created.name);
        const chars = await store.listCharacters(account.id);
        sendJson(res, 201, {
          character: toCharacterSummary(created),
          characters: chars.map(toCharacterSummary)
        });
        return;
      }

      const deleteCharMatch = /^\/api\/account\/characters\/([^/]+)$/.exec(urlPath);
      if (method === 'DELETE' && deleteCharMatch) {
        const account = await requireAuth(req);
        const charId = decodeURIComponent(deleteCharMatch[1]);
        const target = await store.getCharacterById(charId);
        if (!target || target.accountId !== account.id) {
          throw new StoreError(404, 'Character not found on your account.');
        }
        // Disconnect character first without re-saving deleted data, then scrub guild/GE/hiscores state
        await world.removePlayer(charId, { skipSave: true });
        world.cleanupDeletedCharacter(charId, target.name);
        await store.deleteCharacter(account.id, charId);
        const chars = await store.listCharacters(account.id);
        sendJson(res, 200, {
          ok: true,
          characters: chars.map(toCharacterSummary)
        });
        return;
      }

      // 5. Account Reset (Testing utility in Character Select Settings)
      if (method === 'POST' && urlPath === '/api/account/reset') {
        const account = await requireAuth(req);
        const body = await readJsonBody<{ confirm?: string }>(req);
        if (String(body.confirm ?? '').trim().toUpperCase() !== 'RESET') {
          throw new StoreError(400, 'Confirmation required: send { "confirm": "RESET" } to reset your account.');
        }
        const existingChars = await store.listCharacters(account.id);
        await world.disconnectAccount(account.id, 'Your account was reset from Settings.', { skipSave: true });
        for (const ch of existingChars) {
          world.cleanupDeletedCharacter(ch.id, ch.name);
        }
        world.evictSharedBank(account.id);
        const { deletedCount } = await store.resetAccount(account.id);
        sendJson(res, 200, {
          ok: true,
          deletedCount,
          account: toAccountProfile(account),
          characters: []
        });
        return;
      }

      if (urlPath.startsWith('/api/')) {
        sendJson(res, 404, { error: 'API route not found.' });
        return;
      }
    } catch (err) {
      if (err instanceof StoreError) {
        sendJson(res, err.statusCode, { error: err.message });
        return;
      }
      console.error('[Lutik Server] Unhandled API error:', err);
      sendJson(res, 500, { error: 'Internal server error.' });
      return;
    }

    // Serve built client static assets when available (with immutable caching + gzip)
    try {
      const safeRel = normalize(urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, ''));
      if (safeRel.startsWith('..')) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      let filePath = join(CLIENT_DIST_DIR, safeRel);
      let fileStat;
      try {
        fileStat = await stat(filePath);
        if (fileStat.isDirectory()) {
          filePath = join(filePath, 'index.html');
          fileStat = await stat(filePath);
        }
      } catch {
        filePath = join(CLIENT_DIST_DIR, 'index.html');
        fileStat = await stat(filePath);
      }
      const ext = extname(filePath);
      const mime = MIME_TYPES[ext] ?? 'application/octet-stream';
      let cached = staticGzipCache.get(filePath);
      if (!cached || cached.mtimeMs !== fileStat.mtimeMs) {
        const raw = await readFile(filePath);
        const gz = COMPRESSIBLE_EXTS.has(ext) && raw.length >= 1024 ? gzipSync(raw, { level: 6 }) : undefined;
        cached = { mtimeMs: fileStat.mtimeMs, raw, gz };
        staticGzipCache.set(filePath, cached);
      }
      const isHashedAsset = urlPath.startsWith('/assets/') && ext !== '.html';
      const headers: Record<string, string> = {
        'Content-Type': mime,
        'Cache-Control': isHashedAsset ? 'public, max-age=31536000, immutable' : 'no-cache',
        Vary: 'Accept-Encoding'
      };
      const acceptEnc = String(req.headers['accept-encoding'] ?? '');
      if (cached.gz && acceptEnc.includes('gzip')) {
        headers['Content-Encoding'] = 'gzip';
        headers['Content-Length'] = String(cached.gz.length);
        res.writeHead(200, headers);
        res.end(cached.gz);
      } else {
        headers['Content-Length'] = String(cached.raw.length);
        res.writeHead(200, headers);
        res.end(cached.raw);
      }
    } catch {
      sendJson(res, 200, {
        name: 'Lutik MMORPG Server',
        wsPath: '/ws',
        health: '/api/health',
        config: '/api/config',
        note: 'Build @lutik/client or connect from GitHub Pages.'
      });
    }
  });

  server.on('connection', (socket) => {
    socket.setNoDelay(true);
  });

  const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 64 * 1024 });
  const wsAlive = new WeakMap<WebSocket, boolean>();
  const accountAuthLocks = new Map<string, Promise<void>>();

  // Detect half-open / dead mobile sockets (e.g. phone sleep or lost cellular signal)
  const heartbeatTimer = setInterval(() => {
    for (const client of wss.clients) {
      if (wsAlive.get(client) === false) {
        client.terminate();
        continue;
      }
      wsAlive.set(client, false);
      try {
        client.ping();
      } catch {
        client.terminate();
      }
    }
  }, 20_000);
  heartbeatTimer.unref?.();

  wss.on('connection', (ws: WebSocket, req) => {
    req?.socket?.setNoDelay?.(true);
    let boundPlayerId: string | null = null;
    let socketClosed = false;
    wsAlive.set(ws, true);
    let msgWindowStart = Date.now();
    let msgWindowCount = 0;
    let lastHeavyQueryAt = 0;

    ws.on('pong', () => {
      wsAlive.set(ws, true);
    });

    const send = (msg: ServerMessage) => {
      if (!socketClosed && ws.readyState === ws.OPEN) {
        ws.send(JSON.stringify(msg));
      }
    };

    const displaceSocket = () => {
      if (ws.readyState === ws.OPEN || ws.readyState === ws.CONNECTING) {
        ws.close(4409, 'Session replaced by a newer connection.');
      }
    };

    ws.on('message', async (raw) => {
      if (socketClosed) return;
      wsAlive.set(ws, true);
      const now = Date.now();
      if (now - msgWindowStart >= 1000) {
        msgWindowStart = now;
        msgWindowCount = 0;
      }
      msgWindowCount += 1;
      if (msgWindowCount > 120) {
        if (msgWindowCount === 121) {
          send({ type: 'toast', text: 'Slow down! Sending too many actions per second.', tone: 'warning' });
        }
        return;
      }

      let msg: ClientMessage;
      try {
        const parsed: unknown = JSON.parse(raw.toString());
        if (!parsed || typeof parsed !== 'object' || typeof (parsed as { type?: unknown }).type !== 'string') {
          send({ type: 'error', message: 'Malformed message payload' });
          return;
        }
        msg = parsed as ClientMessage;
      } catch {
        send({ type: 'error', message: 'Invalid JSON payload' });
        return;
      }

      if (msg.type === 'auth') {
        send({
          type: 'error',
          message: 'Account login required. Guest accounts are disabled — please sign in with Email or Google.'
        });
        ws.close(4401, 'Account authentication required');
        return;
      }

      if (msg.type === 'auth_token') {
        try {
          await ready;
          if (socketClosed || ws.readyState !== ws.OPEN) return;
          if (typeof msg.token !== 'string' || typeof msg.characterId !== 'string') {
            send({ type: 'error', message: 'Invalid authentication payload.' });
            ws.close(4401, 'Invalid auth payload');
            return;
          }
          const claims = verifyAuthToken(msg.token, jwtSecret);
          if (!claims) {
            send({ type: 'error', message: 'Invalid or expired session token. Please sign in again.' });
            ws.close(4401, 'Invalid session token');
            return;
          }
          // Serialize concurrent character logins for the same account to prevent race displacement leaks
          const prevLock = accountAuthLocks.get(claims.accountId) ?? Promise.resolve();
          let releaseLock!: () => void;
          const nextLock = new Promise<void>((resolve) => {
            releaseLock = resolve;
          });
          const chain = prevLock.catch(() => {}).then(() => nextLock);
          accountAuthLocks.set(claims.accountId, chain);
          try {
            await prevLock.catch(() => {});
            if (socketClosed || ws.readyState !== ws.OPEN) return;
            const charRecord = await store.getCharacterById(msg.characterId);
            if (socketClosed || ws.readyState !== ws.OPEN) return;
            if (!charRecord || charRecord.accountId !== claims.accountId) {
              send({ type: 'error', message: 'Character not found on your account.' });
              ws.close(4403, 'Character access denied');
              return;
            }
            if (boundPlayerId && boundPlayerId !== charRecord.id) {
              await world.removePlayer(boundPlayerId, { expectedSend: send });
              boundPlayerId = null;
            }
            const isReturning = charRecord.updatedAt > charRecord.createdAt;
            const player = await world.addLoadedPlayer(charRecord.state, send, {
              isReturning,
              onDisplaced: displaceSocket
            });
            if (socketClosed || ws.readyState !== ws.OPEN) {
              await world.removePlayer(player.id, { expectedSend: send });
              return;
            }
            boundPlayerId = player.id;
            if (world.xpMultiplier > 1 || world.skillXpMultiplier > 1) {
              send({
                type: 'toast',
                text: `Alpha Testing Rates: ${world.xpMultiplier}× Character XP & ${world.skillXpMultiplier}× Skill XP active!`,
                tone: 'info'
              });
            }
          } finally {
            releaseLock();
            if (accountAuthLocks.get(claims.accountId) === chain) {
              accountAuthLocks.delete(claims.accountId);
            }
          }
        } catch (err) {
          console.error('[Lutik Server] WS auth error:', err);
          send({ type: 'error', message: 'Failed to authenticate character session.' });
          ws.close(4500, 'Auth failure');
        }
        return;
      }

      if (!boundPlayerId) {
        send({ type: 'error', message: 'Authenticate with an account first.' });
        return;
      }

      if (msg.type === 'hiscores_query' || msg.type === 'market_query') {
        if (now - lastHeavyQueryAt < 250) return;
        lastHeavyQueryAt = now;
      }

      try {
        world.handleMessage(boundPlayerId, msg);
      } catch (err) {
        console.error(`[Lutik Server] Error handling WS message (${msg.type}):`, err);
        send({ type: 'toast', text: 'Action could not be processed. Please try again.', tone: 'warning' });
      }
    });

    ws.on('close', () => {
      socketClosed = true;
      if (boundPlayerId) {
        const pid = boundPlayerId;
        boundPlayerId = null;
        void world.removePlayer(pid, { expectedSend: send });
      }
    });
  });

  const port = options?.port ?? PORT;

  let shutdownPromise: Promise<void> | null = null;
  async function shutdown(): Promise<void> {
    if (shutdownPromise) return shutdownPromise;
    shutdownPromise = (async () => {
      clearInterval(heartbeatTimer);
      world.stop();
      try {
        await world.flushDirtySaves();
      } catch (err) {
        console.error('[Lutik Server] Error flushing dirty saves during shutdown:', err);
      }
      await new Promise<void>((resolve) => {
        wss.close(() => {
          server.close(() => resolve());
        });
      });
      await store.close();
    })();
    return shutdownPromise;
  }

  return { server, wss, world, store, port, ready, shutdown };
}

// Only auto-start when executed directly
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const lutik = createLutikServer();
  const handleSignal = (sig: NodeJS.Signals) => {
    console.log(`[Lutik Server] Received ${sig}; flushing saves and shutting down cleanly...`);
    void lutik
      .shutdown()
      .then(() => process.exit(0))
      .catch((err) => {
        console.error('[Lutik Server] Clean shutdown error:', err);
        process.exit(1);
      });
  };
  process.once('SIGINT', handleSignal);
  process.once('SIGTERM', handleSignal);

  void lutik.ready.then(() => {
    lutik.server.listen(lutik.port, '0.0.0.0', () => {
      console.log(
        `[Lutik Server] Listening on http://0.0.0.0:${lutik.port} (WS: /ws, Store: ${lutik.store.backend})`
      );
    });
  });
}
