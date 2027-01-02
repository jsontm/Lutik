import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { WebSocketServer, type WebSocket } from 'ws';
import {
  checkCleanName,
  CLASS_DEFS,
  computeTelemetrySummary,
  GameWorld,
  generateId,
  MAX_CHARACTER_SLOTS,
  normalizeMaxLiveEra,
  VALID_REPORT_REASONS,
  type AuthResponse,
  type ClassId,
  type ClientMessage,
  type HiscoreCategory,
  type PlayerReportReason,
  type PlayerReportRecord,
  type ServerMessage,
  type ServerPublicConfig,
  type TelemetryEventName,
  type TelemetryEventRecord,
  type TelemetryMetaValue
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
  verifyAppleIdToken,
  verifyAuthToken,
  verifyGoogleIdToken,
  verifyPassword,
  type AppleTokenVerifier,
  type GoogleTokenVerifier
} from './auth.js';
import { renderLegalPageHtml } from './legalPages.js';
import {
  ensureAppReviewDemoAccount,
  parseReviewDemoEnv,
  type ReviewDemoAccountConfig
} from './reviewDemoSeed.js';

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
  appleClientId?: string;
  serverName?: string;
  accountStore?: AccountStore;
  verifyGoogleToken?: GoogleTokenVerifier;
  verifyAppleToken?: AppleTokenVerifier;
  xpMultiplier?: number;
  skillXpMultiplier?: number;
  maxLiveEra?: number;
  trustProxy?: boolean | number;
  wsAuthTimeoutMs?: number;
  reviewDemoAccount?: ReviewDemoAccountConfig | null;
  moderatorEmails?: string[];
  moderatorCharacterIds?: string[];
}

export const DEFAULT_MODERATOR_EMAILS = ['jasontmichelson@gmail.com'] as const;
/** Immutable character UUID of LeBron Flames on the live realm (prevents name-squatting). */
export const DEFAULT_MODERATOR_CHARACTER_IDS = ['525022f6-5c0d-42f8-9fd8-6620922a2f7b'] as const;

export interface ModeratorConfig {
  emails: Set<string>;
  characterIds: Set<string>;
}

export function parseModeratorConfig(
  env: NodeJS.ProcessEnv = process.env,
  options?: Pick<CreateServerOptions, 'moderatorEmails' | 'moderatorCharacterIds'>
): ModeratorConfig {
  const emails = new Set<string>();
  const characterIds = new Set<string>();

  const seedEmails = options?.moderatorEmails ?? [
    ...DEFAULT_MODERATOR_EMAILS,
    ...(env.LUTIK_MODERATOR_EMAILS ?? '').split(',')
  ];
  for (const raw of seedEmails) {
    const clean = raw.trim().toLowerCase();
    if (clean) emails.add(clean);
  }

  const seedCharIds = options?.moderatorCharacterIds ?? [
    ...DEFAULT_MODERATOR_CHARACTER_IDS,
    ...(env.LUTIK_MODERATOR_CHARACTER_IDS ?? '').split(',')
  ];
  for (const raw of seedCharIds) {
    const clean = raw.trim();
    if (clean) characterIds.add(clean);
  }

  return { emails, characterIds };
}

export function resolveAccountIsModerator(
  account: { email: string } | null | undefined,
  accountCharacters: ReadonlyArray<{ id: string }>,
  config: ModeratorConfig
): boolean {
  if (!account) return false;
  if (config.emails.has(account.email.trim().toLowerCase())) {
    return true;
  }
  return accountCharacters.some((ch) => config.characterIds.has(ch.id));
}

export interface TrustProxyConfig {
  enabled: boolean;
  hops: number;
}

export function parseTrustProxyConfig(
  rawTrustProxy?: boolean | number | string,
  rawHops?: number | string
): TrustProxyConfig {
  if (typeof rawTrustProxy === 'number') {
    const hops = Math.floor(rawTrustProxy);
    return hops > 0 ? { enabled: true, hops } : { enabled: false, hops: 0 };
  }
  if (typeof rawTrustProxy === 'boolean') {
    if (!rawTrustProxy) return { enabled: false, hops: 0 };
    const parsedHops = Number(rawHops);
    return { enabled: true, hops: Number.isInteger(parsedHops) && parsedHops > 0 ? parsedHops : 1 };
  }
  const str = String(rawTrustProxy ?? '').trim().toLowerCase();
  if (!str || str === '0' || str === 'false' || str === 'no') {
    return { enabled: false, hops: 0 };
  }
  if (str === 'true' || str === 'yes') {
    const parsedHops = Number(rawHops);
    return { enabled: true, hops: Number.isInteger(parsedHops) && parsedHops > 0 ? parsedHops : 1 };
  }
  const num = Number(str);
  if (Number.isInteger(num) && num > 0) {
    return { enabled: true, hops: num };
  }
  return { enabled: false, hops: 0 };
}

function extractViewerIpFromCloudFrontHeader(rawHeader: string | string[] | undefined): string | null {
  const raw = (Array.isArray(rawHeader) ? rawHeader[0] : rawHeader)?.trim();
  if (!raw) return null;
  // Bracketed IPv6 with port: [2001:db8::1]:54321
  if (raw.startsWith('[')) {
    const closeIdx = raw.indexOf(']');
    if (closeIdx > 1) return raw.slice(1, closeIdx);
    return null;
  }
  // IPv4 with port: 203.0.113.10:54321
  const lastColon = raw.lastIndexOf(':');
  const firstColon = raw.indexOf(':');
  if (lastColon > 0 && lastColon === firstColon) {
    return raw.slice(0, lastColon).trim() || null;
  }
  // Unbracketed IPv6 with trailing :port (e.g. 2001:db8::1:54321) or bare IP
  return raw;
}

/**
 * Unspoofable client IP extractor for direct connections, single-hop ALB (`TRUST_PROXY=1`),
 * and CloudFront -> ALB (`TRUST_PROXY=2` + `CloudFront-Viewer-Address`).
 */
export function resolveClientIp(
  req: Pick<IncomingMessage, 'headers' | 'socket'>,
  trustConfig: TrustProxyConfig
): { ip: string; isDirectLoopback: boolean } {
  const sockIp = req.socket?.remoteAddress || 'unknown';
  const isDirectLoopback = sockIp === '127.0.0.1' || sockIp === '::1' || sockIp === '::ffff:127.0.0.1';
  if (trustConfig.enabled) {
    const cfViewerIp = extractViewerIpFromCloudFrontHeader(req.headers['cloudfront-viewer-address']);
    if (cfViewerIp) {
      return { ip: cfViewerIp, isDirectLoopback: false };
    }
    const rawFwd = req.headers['x-forwarded-for'];
    const joined = Array.isArray(rawFwd) ? rawFwd.join(',') : (rawFwd ?? '');
    const parts = joined
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length > 0) {
      // Walk `hops` entries from the right so spoofed left-side client headers cannot forge a fresh bucket.
      // E.g. CloudFront -> ALB (hops=2): "spoof, realClient, cfEdge" -> picks parts[length - 2] = realClient.
      const idx = Math.max(0, parts.length - Math.max(1, trustConfig.hops));
      const forwardedIp = parts[idx];
      if (forwardedIp) {
        return { ip: forwardedIp, isDirectLoopback: false };
      }
    }
  }
  return { ip: sockIp, isDirectLoopback };
}

function sendJson(res: ServerResponse, statusCode: number, body: unknown): void {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

function sendHtml(res: ServerResponse, statusCode: number, html: string): void {
  res.writeHead(statusCode, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'public, max-age=300'
  });
  res.end(html);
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

// Production launch XP rates (override via LUTIK_XP_MULT / LUTIK_SKILL_XP_MULT env vars for bonus events).
export const DEFAULT_XP_MULT = 1;
export const DEFAULT_SKILL_XP_MULT = 1;
export const ALPHA_DEFAULT_XP_MULT = DEFAULT_XP_MULT;
export const ALPHA_DEFAULT_SKILL_XP_MULT = DEFAULT_SKILL_XP_MULT;
export const WS_UNAUTHENTICATED_TIMEOUT_MS = 15_000;

export function createLutikServer(options?: CreateServerOptions) {
  const databaseUrl = options?.databaseUrl ?? process.env.DATABASE_URL;
  const store: AccountStore =
    options?.accountStore ??
    (databaseUrl ? new PostgresAccountStore(databaseUrl) : new FileAccountStore(options?.saveDir ?? SAVE_DIR));

  const configuredJwtSecret = (options?.jwtSecret ?? process.env.AUTH_JWT_SECRET ?? '').trim();
  if (process.env.NODE_ENV === 'production' && configuredJwtSecret.length < 16) {
    throw new Error(
      'AUTH_JWT_SECRET must be configured (minimum 16 characters) when NODE_ENV=production.'
    );
  }
  const jwtSecret = configuredJwtSecret || 'lutik-dev-jwt-secret-change-in-production';

  const googleClientId = (options?.googleClientId ?? process.env.GOOGLE_CLIENT_ID ?? '').trim();
  const rawAppleClientIds = (
    options?.appleClientId ??
    process.env.APPLE_CLIENT_IDS ??
    process.env.APPLE_CLIENT_ID ??
    ''
  ).trim();
  const appleClientIds = rawAppleClientIds
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);
  const appleClientId = appleClientIds[0] ?? '';
  const serverName = (options?.serverName ?? process.env.LUTIK_SERVER_NAME ?? 'Lutik Realm 1').trim();
  const verifyGoogle: GoogleTokenVerifier = options?.verifyGoogleToken ?? verifyGoogleIdToken;
  const verifyApple: AppleTokenVerifier = options?.verifyAppleToken ?? verifyAppleIdToken;
  const envXpMult = Number(process.env.LUTIK_XP_MULT);
  const envSkillXpMult = Number(process.env.LUTIK_SKILL_XP_MULT);
  const xpMultiplier =
    options?.xpMultiplier ??
    (Number.isFinite(envXpMult) && envXpMult > 0 ? envXpMult : DEFAULT_XP_MULT);
  const skillXpMultiplier =
    options?.skillXpMultiplier ??
    (Number.isFinite(envSkillXpMult) && envSkillXpMult > 0 ? envSkillXpMult : DEFAULT_SKILL_XP_MULT);
  const maxLiveEra = normalizeMaxLiveEra(options?.maxLiveEra ?? process.env.LUTIK_MAX_LIVE_ERA);
  const wsAuthTimeoutMs =
    typeof options?.wsAuthTimeoutMs === 'number' && options.wsAuthTimeoutMs > 0
      ? options.wsAuthTimeoutMs
      : WS_UNAUTHENTICATED_TIMEOUT_MS;
  const reviewDemoConfig =
    options?.reviewDemoAccount !== undefined ? options.reviewDemoAccount : parseReviewDemoEnv(process.env);
  const moderatorConfig = parseModeratorConfig(process.env, options);

  const recordServerTelemetry = (
    event: TelemetryEventName,
    fields?: {
      accountId?: string | null;
      characterId?: string | null;
      level?: number | null;
      zoneId?: string | null;
      meta?: Record<string, TelemetryMetaValue>;
    }
  ) => {
    const rec: TelemetryEventRecord = {
      id: `tel_${generateId().slice(0, 12)}`,
      event,
      accountId: fields?.accountId ?? null,
      characterId: fields?.characterId ?? null,
      level: typeof fields?.level === 'number' ? fields.level : null,
      zoneId: fields?.zoneId ?? null,
      meta: fields?.meta,
      createdAt: Date.now()
    };
    void store.saveTelemetryEvent(rec).catch(() => {});
  };

  const world = new GameWorld(store, Math.random, {
    xpMultiplier,
    skillXpMultiplier,
    maxLiveEra,
    onPlayerReport: (report) => store.savePlayerReport(report),
    onTelemetryEvent: (ev) => store.saveTelemetryEvent(ev)
  });
  const ready = store
    .init()
    .then(async () => {
      if (reviewDemoConfig) {
        await ensureAppReviewDemoAccount(store, reviewDemoConfig);
      }
      await world.init();
    });
  world.start(50);

  async function buildAuthPayload(accountId: string): Promise<AuthResponse> {
    const acc = await store.getAccountById(accountId);
    if (!acc) throw new StoreError(404, 'Account not found.');
    const chars = await store.listCharacters(acc.id);
    const isMod = resolveAccountIsModerator(acc, chars, moderatorConfig);
    const token = signAuthToken({ accountId: acc.id, email: acc.email }, jwtSecret);
    return {
      token,
      account: toAccountProfile(acc, isMod),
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
  const trustProxyConfig = parseTrustProxyConfig(
    options?.trustProxy ?? process.env.TRUST_PROXY,
    process.env.TRUST_PROXY_HOPS
  );
  const trustProxy = trustProxyConfig.enabled;
  function getClientIp(req: IncomingMessage): { ip: string; isDirectLoopback: boolean } {
    return resolveClientIp(req, trustProxyConfig);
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

  const httpReportRateMap = new Map<string, number[]>();
  function enforceHttpReportRateLimit(accountId: string): void {
    const now = Date.now();
    const bucket = (httpReportRateMap.get(accountId) ?? []).filter((ts) => now - ts < 3_600_000);
    const last = bucket[bucket.length - 1] ?? 0;
    if (last && now - last < 10_000) {
      throw new StoreError(429, 'Please wait a few seconds before submitting another report.');
    }
    if (bucket.length >= 10) {
      throw new StoreError(429, 'You have reached the hourly report limit. Please try again later.');
    }
    bucket.push(now);
    httpReportRateMap.set(accountId, bucket);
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

    // Legal & Support pages (App Store Privacy Policy, Terms / EULA, Support URL)
    if (method === 'GET' && (urlPath === '/privacy' || urlPath === '/terms' || urlPath === '/support')) {
      const docType = urlPath.slice(1) as 'privacy' | 'terms' | 'support';
      sendHtml(res, 200, renderLegalPageHtml(docType, serverName));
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
          appleClientId: appleClientId || null,
          appleSignInEnabled: appleClientIds.length > 0,
          legalUrls: {
            privacy: '/privacy',
            terms: '/terms',
            support: '/support'
          },
          maxCharacterSlots: MAX_CHARACTER_SLOTS,
          onlinePlayers: world.getStats().onlinePlayers,
          storageBackend: store.backend,
          xpMultiplier: world.xpMultiplier,
          skillXpMultiplier: world.skillXpMultiplier,
          maxLiveEra: world.maxLiveEra,
          maxLiveLevel: world.maxLiveLevel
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

        const fallbackName = email.split('@')[0]?.slice(0, 24) || 'Adventurer';
        const hasCustomDisplay = typeof body.displayName === 'string' && body.displayName.trim().length >= 2;
        const displayName = hasCustomDisplay ? body.displayName!.trim().slice(0, 32) : fallbackName;
        if (hasCustomDisplay) {
          const displayCheck = checkCleanName(displayName);
          if (!displayCheck.ok) throw new StoreError(400, displayCheck.reason);
        }
        const safeDisplayName = checkCleanName(displayName).ok ? displayName : 'Adventurer';

        const passwordHash = await hashPassword(String(body.password));
        const account = await store.createAccount({ email, displayName: safeDisplayName, passwordHash });
        recordServerTelemetry('account_created', { accountId: account.id, meta: { provider: 'email' } });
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
          const providerHint =
            account.appleSub && account.googleSub
              ? 'Sign in with Apple or Google'
              : account.appleSub
                ? 'Sign in with Apple'
                : 'Google Sign-In';
          throw new StoreError(
            401,
            `This account uses ${providerHint}. Please sign in with that provider instead.`
          );
        }
        const ok = await verifyPassword(body.password, account.passwordHash);
        if (!ok) {
          throw new StoreError(401, 'Invalid email or password.');
        }

        await store.touchLogin(account.id);
        recordServerTelemetry('login_success', { accountId: account.id, meta: { provider: 'email' } });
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
        let isNewGoogleAccount = false;
        if (!account) {
          const byEmail = await store.getAccountByEmail(profile.email);
          if (byEmail) {
            account = await store.linkGoogleSub(byEmail.id, profile.sub);
          } else {
            const safeName = checkCleanName(profile.name).ok ? profile.name : 'Adventurer';
            account = await store.createAccount({
              email: profile.email,
              displayName: safeName,
              googleSub: profile.sub
            });
            isNewGoogleAccount = true;
          }
        } else {
          await store.touchLogin(account.id);
        }

        recordServerTelemetry(isNewGoogleAccount ? 'account_created' : 'login_success', {
          accountId: account.id,
          meta: { provider: 'google' }
        });
        const payload = await buildAuthPayload(account.id);
        sendJson(res, 200, payload);
        return;
      }

      // 3b. Sign in with Apple (verifies RS256 Apple ID token via Apple JWKS, creates or links account)
      if (method === 'POST' && urlPath === '/api/auth/apple') {
        enforceAuthRateLimit(req);
        const body = await readJsonBody<{ idToken?: string; fullName?: string }>(req);
        if (!body.idToken || typeof body.idToken !== 'string') {
          throw new StoreError(400, 'Apple identity token is required.');
        }
        let profile;
        try {
          profile = await verifyApple(body.idToken, appleClientIds, body.fullName);
        } catch (err) {
          throw new StoreError(401, err instanceof Error ? err.message : 'Sign in with Apple failed.');
        }

        let account = await store.getAccountByAppleSub(profile.sub);
        let isNewAppleAccount = false;
        if (!account) {
          const byEmail =
            profile.email && profile.emailVerified
              ? await store.getAccountByEmail(profile.email)
              : null;
          if (byEmail) {
            account = await store.linkAppleSub(byEmail.id, profile.sub);
          } else {
            const fallbackEmailSlug = profile.sub.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 24) || generateId().slice(0, 12);
            const email = profile.email ?? `${fallbackEmailSlug}@privaterelay.appleid.com`;
            const safeName = checkCleanName(profile.name).ok ? profile.name : 'Adventurer';
            account = await store.createAccount({
              email,
              displayName: safeName,
              appleSub: profile.sub
            });
            isNewAppleAccount = true;
          }
        } else {
          await store.touchLogin(account.id);
        }

        recordServerTelemetry(isNewAppleAccount ? 'account_created' : 'login_success', {
          accountId: account.id,
          meta: { provider: 'apple' }
        });
        const payload = await buildAuthPayload(account.id);
        sendJson(res, 200, payload);
        return;
      }

      // 4. Authenticated Account & 5-Slot Character Roster (with sliding session token refresh)
      if (method === 'GET' && urlPath === '/api/account/me') {
        const account = await requireAuth(req);
        const chars = await store.listCharacters(account.id);
        const isMod = resolveAccountIsModerator(account, chars, moderatorConfig);
        const refreshedToken = signAuthToken({ accountId: account.id, email: account.email }, jwtSecret);
        sendJson(res, 200, {
          token: refreshedToken,
          account: toAccountProfile(account, isMod),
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
        recordServerTelemetry('character_created', {
          accountId: account.id,
          characterId: created.id,
          level: created.state.level,
          zoneId: created.state.zoneId,
          meta: { classId, skipTutorial: Boolean(body.skipTutorial) }
        });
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

      // 5. Full Permanent Account Deletion (App Store Guideline 5.1.1(v))
      if (method === 'DELETE' && urlPath === '/api/account') {
        const account = await requireAuth(req);
        const body = await readJsonBody<{ confirm?: string }>(req);
        if (String(body.confirm ?? '').trim().toUpperCase() !== 'DELETE') {
          throw new StoreError(400, 'Confirmation required: send { "confirm": "DELETE" } to permanently delete your account.');
        }
        const existingChars = await store.listCharacters(account.id);
        await world.disconnectAccount(
          account.id,
          'Your account has been permanently deleted.',
          { skipSave: true }
        );
        for (const ch of existingChars) {
          world.cleanupDeletedCharacter(ch.id, ch.name);
        }
        world.evictSharedBank(account.id);
        const { deletedCharacters } = await store.deleteAccount(account.id);
        sendJson(res, 200, {
          ok: true,
          deletedCharacters
        });
        return;
      }

      // 5b. Account Character Wipe (retained for automated tests)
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
        const isMod = resolveAccountIsModerator(account, [], moderatorConfig);
        sendJson(res, 200, {
          ok: true,
          deletedCount,
          account: toAccountProfile(account, isMod),
          characters: []
        });
        return;
      }

      // 6. Player Moderation Report HTTP Endpoint (fallback alongside WS player_report)
      if (method === 'POST' && urlPath === '/api/reports') {
        const account = await requireAuth(req);
        enforceHttpReportRateLimit(account.id);
        const body = await readJsonBody<{
          targetName?: string;
          reason?: string;
          details?: string;
          chatSnippet?: string;
          reporterCharId?: string;
          reporterName?: string;
          zoneId?: string;
        }>(req);
        const cleanedTarget = String(body.targetName ?? '').replace(/[^a-zA-Z0-9 _-]/g, '').trim().slice(0, 18);
        if (cleanedTarget.length < 2) {
          throw new StoreError(400, 'A valid target hero name is required.');
        }
        const reason = String(body.reason ?? '') as PlayerReportReason;
        if (!VALID_REPORT_REASONS.has(reason)) {
          throw new StoreError(400, 'Please choose a valid report reason.');
        }
        const chars = await store.listCharacters(account.id);
        const matchingChar = chars.find((c) => c.id === body.reporterCharId) ?? chars[0];
        const record: PlayerReportRecord = {
          id: `rpt_${generateId().slice(0, 12)}`,
          reporterAccountId: account.id,
          reporterCharId: matchingChar?.id ?? account.id,
          reporterName: matchingChar?.name ?? account.displayName,
          targetName: cleanedTarget,
          targetCharId: null,
          reason,
          details: String(body.details ?? '').trim().slice(0, 320),
          chatSnippet: String(body.chatSnippet ?? '').trim().slice(0, 220),
          zoneId: String(body.zoneId ?? matchingChar?.state.zoneId ?? '').slice(0, 48),
          createdAt: Date.now()
        };
        await store.savePlayerReport(record);
        sendJson(res, 201, { ok: true, reportId: record.id });
        return;
      }

      // 7. Moderator-Only Funnel & Retention Telemetry Summary (zero-PII first-party metrics)
      if (method === 'GET' && urlPath === '/api/telemetry/summary') {
        const account = await requireAuth(req);
        const chars = await store.listCharacters(account.id);
        const isMod = resolveAccountIsModerator(account, chars, moderatorConfig);
        if (!isMod) {
          throw new StoreError(403, 'Moderator access required.');
        }
        const parsedUrl = new URL(req.url ?? '/api/telemetry/summary', 'http://localhost');
        const rawDays = Number(parsedUrl.searchParams.get('days') ?? 30);
        const windowDays = Number.isFinite(rawDays) ? Math.max(1, Math.min(365, Math.floor(rawDays))) : 30;
        const nowMs = Date.now();
        const lookbackDays = Math.max(windowDays, 30);
        const sinceMs = nowMs - lookbackDays * 24 * 60 * 60 * 1000;
        const events = await store.listTelemetryEvents({ sinceMs, limit: 50_000 });
        const summary = computeTelemetrySummary(events, { nowMs, windowDays });
        sendJson(res, 200, {
          maxLiveEra: world.maxLiveEra,
          maxLiveLevel: world.maxLiveLevel,
          ...summary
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
    let boundAccountId: string | null = null;
    let sessionStartedAt = 0;
    let socketClosed = false;
    wsAlive.set(ws, true);
    let msgWindowStart = Date.now();
    let msgWindowCount = 0;
    let lastHeavyQueryAt = 0;

    const send = (msg: ServerMessage) => {
      if (!socketClosed && ws.readyState === ws.OPEN) {
        ws.send(JSON.stringify(msg));
      }
    };

    // Close idle unauthenticated sockets promptly to protect against connection-flood DoS
    let unauthTimer: ReturnType<typeof setTimeout> | null = setTimeout(() => {
      unauthTimer = null;
      if (!socketClosed && !boundPlayerId && (ws.readyState === ws.OPEN || ws.readyState === ws.CONNECTING)) {
        send({ type: 'error', message: 'Authentication timeout. Please reconnect.' });
        ws.close(4408, 'Auth timeout');
      }
    }, wsAuthTimeoutMs);
    unauthTimer.unref?.();

    const clearUnauthTimer = () => {
      if (unauthTimer !== null) {
        clearTimeout(unauthTimer);
        unauthTimer = null;
      }
    };

    ws.on('pong', () => {
      wsAlive.set(ws, true);
    });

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
          message: 'Account login required. Guest accounts are disabled — please sign in with Email, Apple, or Google.'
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
              const prevDurationSec = sessionStartedAt > 0 ? Math.max(0, Math.round((Date.now() - sessionStartedAt) / 1000)) : 0;
              recordServerTelemetry('session_end', {
                accountId: boundAccountId,
                characterId: boundPlayerId,
                meta: { durationSec: prevDurationSec, reason: 'switch_character' }
              });
              await world.removePlayer(boundPlayerId, { expectedSend: send });
              boundPlayerId = null;
              sessionStartedAt = 0;
            }
            const [account, accountChars] = await Promise.all([
              store.getAccountById(claims.accountId),
              store.listCharacters(claims.accountId)
            ]);
            if (socketClosed || ws.readyState !== ws.OPEN) return;
            const isMod = resolveAccountIsModerator(account, accountChars, moderatorConfig);
            charRecord.state.isModerator = isMod;
            if (!isMod) {
              charRecord.state.fastXpEnabled = false;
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
            boundAccountId = claims.accountId;
            sessionStartedAt = Date.now();
            clearUnauthTimer();
            recordServerTelemetry('session_start', {
              accountId: claims.accountId,
              characterId: player.id,
              level: player.level,
              zoneId: player.zoneId,
              meta: { isReturning }
            });
            if (world.xpMultiplier > 1 || world.skillXpMultiplier > 1) {
              send({
                type: 'toast',
                text: `Bonus Realm Rates: ${world.xpMultiplier}× Character XP & ${world.skillXpMultiplier}× Skill XP active!`,
                tone: 'info'
              });
            } else if (player.isModerator && player.fastXpEnabled) {
              send({
                type: 'toast',
                text: 'Moderator Fast XP active (personal): 5× Character XP & 3× Skill XP.',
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
      clearUnauthTimer();
      if (boundPlayerId) {
        const pid = boundPlayerId;
        const accId = boundAccountId;
        const durationSec = sessionStartedAt > 0 ? Math.max(0, Math.round((Date.now() - sessionStartedAt) / 1000)) : 0;
        boundPlayerId = null;
        boundAccountId = null;
        sessionStartedAt = 0;
        recordServerTelemetry('session_end', {
          accountId: accId,
          characterId: pid,
          meta: { durationSec }
        });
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
        for (const client of wss.clients) {
          try {
            client.terminate();
          } catch {
            // Ignore already-closed sockets
          }
        }
        wss.close(() => {
          server.close(() => resolve());
          server.closeAllConnections?.();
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
