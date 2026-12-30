import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import type { IncomingMessage } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import WebSocket from 'ws';
import type { AuthResponse, ServerMessage, ServerPublicConfig } from '@lutik/shared';
import { MemoryAccountStore, resolvePostgresSslConfig } from '../accountStore.js';
import {
  createLutikServer,
  DEFAULT_SKILL_XP_MULT,
  DEFAULT_XP_MULT,
  parseTrustProxyConfig,
  resolveClientIp
} from '../index.js';
import { ensureAppReviewDemoAccount } from '../reviewDemoSeed.js';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const REPO_ROOT = join(__dirname, '..', '..', '..', '..');

function makeFakeReq(
  remoteAddress: string,
  headers: Record<string, string | string[] | undefined> = {}
): Pick<IncomingMessage, 'headers' | 'socket'> {
  return {
    headers,
    socket: { remoteAddress } as IncomingMessage['socket']
  };
}

describe('Wave 6 — AWS Production Hardening, 1x Launch Rates & App Review Demo Account', () => {
  const origNodeEnv = process.env.NODE_ENV;
  const origJwtSecret = process.env.AUTH_JWT_SECRET;

  afterEach(() => {
    if (origNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = origNodeEnv;
    if (origJwtSecret === undefined) delete process.env.AUTH_JWT_SECRET;
    else process.env.AUTH_JWT_SECRET = origJwtSecret;
  });

  describe('CloudFront + ALB Real Client IP Resolution (TRUST_PROXY)', () => {
    it('parses TRUST_PROXY boolean, numeric hops, and disabled states cleanly', () => {
      expect(parseTrustProxyConfig(undefined)).toEqual({ enabled: false, hops: 0 });
      expect(parseTrustProxyConfig('false')).toEqual({ enabled: false, hops: 0 });
      expect(parseTrustProxyConfig('0')).toEqual({ enabled: false, hops: 0 });
      expect(parseTrustProxyConfig('1')).toEqual({ enabled: true, hops: 1 });
      expect(parseTrustProxyConfig('2')).toEqual({ enabled: true, hops: 2 });
      expect(parseTrustProxyConfig('true', '2')).toEqual({ enabled: true, hops: 2 });
      expect(parseTrustProxyConfig(2)).toEqual({ enabled: true, hops: 2 });
    });

    it('extracts unspoofable real client IP behind CloudFront -> ALB via CloudFront-Viewer-Address or TRUST_PROXY=2', () => {
      const direct = parseTrustProxyConfig(false);
      expect(
        resolveClientIp(
          makeFakeReq('10.0.1.15', {
            'x-forwarded-for': '1.2.3.4, 203.0.113.42, 130.176.0.10',
            'cloudfront-viewer-address': '198.51.100.77:54321'
          }),
          direct
        )
      ).toEqual({ ip: '10.0.1.15', isDirectLoopback: false });

      // CloudFront + ALB with TRUST_PROXY=2: ignores attacker left-side spoof (1.2.3.4) and shared CF edge (130.176.0.10)
      const cfAlb = parseTrustProxyConfig(2);
      expect(
        resolveClientIp(
          makeFakeReq('10.0.1.15', {
            'x-forwarded-for': '1.2.3.4, 203.0.113.42, 130.176.0.10'
          }),
          cfAlb
        )
      ).toEqual({ ip: '203.0.113.42', isDirectLoopback: false });

      // CloudFront-Viewer-Address takes precedence for both IPv4:port and [IPv6]:port
      expect(
        resolveClientIp(
          makeFakeReq('10.0.1.15', {
            'cloudfront-viewer-address': '198.51.100.77:54321',
            'x-forwarded-for': '1.2.3.4, 130.176.0.10'
          }),
          cfAlb
        )
      ).toEqual({ ip: '198.51.100.77', isDirectLoopback: false });

      expect(
        resolveClientIp(
          makeFakeReq('10.0.1.15', {
            'cloudfront-viewer-address': '[2001:db8::5]:44321'
          }),
          cfAlb
        )
      ).toEqual({ ip: '2001:db8::5', isDirectLoopback: false });
    });

    it('isolates auth rate-limit buckets per real viewer IP behind CloudFront -> ALB', async () => {
      const store = new MemoryAccountStore();
      const { server, ready, shutdown } = createLutikServer({
        accountStore: store,
        jwtSecret: 'wave6-rate-limit-test-secret-01',
        trustProxy: 2
      });
      await ready;
      await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
      const port = (server.address() as AddressInfo).port;
      const baseUrl = `http://127.0.0.1:${port}`;

      try {
        // Exhaust player A's 30 req/min auth bucket from shared CF edge 130.176.0.9
        for (let i = 0; i < 30; i++) {
          const r = await fetch(`${baseUrl}/api/auth/login`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Forwarded-For': '203.0.113.10, 130.176.0.9'
            },
            body: JSON.stringify({ email: 'nobody@lutik.test', password: 'wrongpassword' })
          });
          expect(r.status).toBe(401);
        }
        const blockedA = await fetch(`${baseUrl}/api/auth/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Forwarded-For': '203.0.113.10, 130.176.0.9'
          },
          body: JSON.stringify({ email: 'nobody@lutik.test', password: 'wrongpassword' })
        });
        expect(blockedA.status).toBe(429);

        // Player B behind the SAME CloudFront POP edge IP is NOT rate-limited!
        const allowedB = await fetch(`${baseUrl}/api/auth/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Forwarded-For': '203.0.113.99, 130.176.0.9'
          },
          body: JSON.stringify({ email: 'nobody@lutik.test', password: 'wrongpassword' })
        });
        expect(allowedB.status).toBe(401);
      } finally {
        await shutdown();
      }
    });
  });

  describe('Production Fail-Fast Secrets, RDS TLS Pinning & Unauthenticated WS Timeout', () => {
    it('fails fast on missing or short AUTH_JWT_SECRET when NODE_ENV=production', () => {
      process.env.NODE_ENV = 'production';
      delete process.env.AUTH_JWT_SECRET;
      expect(() =>
        createLutikServer({
          accountStore: new MemoryAccountStore()
        })
      ).toThrow(/AUTH_JWT_SECRET must be configured/i);

      process.env.AUTH_JWT_SECRET = 'too-short';
      expect(() =>
        createLutikServer({
          accountStore: new MemoryAccountStore()
        })
      ).toThrow(/AUTH_JWT_SECRET must be configured/i);
    });

    it('resolves strict PostgreSQL TLS with pinned RDS CA cert when PGSSLROOTCERT exists', async () => {
      expect(resolvePostgresSslConfig('postgres://user:pw@localhost:5432/lutik', {})).toBeUndefined();
      expect(
        resolvePostgresSslConfig('postgres://user:pw@rds.amazonaws.com:5432/lutik', { PGSSLMODE: 'disable' })
      ).toBeUndefined();
      expect(
        resolvePostgresSslConfig('postgres://user:pw@rds.amazonaws.com:5432/lutik', { PGSSLMODE: 'no-verify' })
      ).toEqual({ rejectUnauthorized: false });
      expect(
        resolvePostgresSslConfig('postgres://user:pw@rds.amazonaws.com:5432/lutik', { NODE_ENV: 'production' })
      ).toEqual({ rejectUnauthorized: true });

      const dir = await mkdtemp(join(tmpdir(), 'lutik-ca-test-'));
      const fakePem = join(dir, 'rds-ca.pem');
      await writeFile(fakePem, '-----BEGIN CERTIFICATE-----\nTEST\n-----END CERTIFICATE-----\n', 'utf-8');
      try {
        const ssl = resolvePostgresSslConfig('postgres://user:pw@rds.amazonaws.com:5432/lutik', {
          PGSSLROOTCERT: fakePem
        });
        expect(ssl).toEqual({
          rejectUnauthorized: true,
          ca: '-----BEGIN CERTIFICATE-----\nTEST\n-----END CERTIFICATE-----\n'
        });

        expect(() =>
          resolvePostgresSslConfig('postgres://user:pw@rds.amazonaws.com:5432/lutik', {
            PGSSLROOTCERT: join(dir, 'does-not-exist.pem')
          })
        ).toThrow(/PGSSLROOTCERT file not found/i);
      } finally {
        await rm(dir, { recursive: true, force: true });
      }
    });

    it('closes idle unauthenticated WebSockets with code 4408 after wsAuthTimeoutMs', async () => {
      const store = new MemoryAccountStore();
      const { server, ready, shutdown } = createLutikServer({
        accountStore: store,
        jwtSecret: 'wave6-ws-timeout-secret-1234',
        wsAuthTimeoutMs: 120
      });
      await ready;
      await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
      const port = (server.address() as AddressInfo).port;

      try {
        const ws = new WebSocket(`ws://127.0.0.1:${port}/ws`);
        const msgs: ServerMessage[] = [];
        ws.on('message', (raw) => msgs.push(JSON.parse(raw.toString()) as ServerMessage));
        const closed = await new Promise<{ code: number; reason: string }>((resolve, reject) => {
          const guard = setTimeout(() => reject(new Error('Expected idle WS to time out')), 2000);
          ws.on('close', (code, buf) => {
            clearTimeout(guard);
            resolve({ code, reason: buf.toString() });
          });
          ws.on('error', reject);
        });
        expect(closed.code).toBe(4408);
        expect(msgs.some((m) => m.type === 'error' && /Authentication timeout/i.test(m.message))).toBe(true);
      } finally {
        await shutdown();
      }
    });
  });

  describe('1x Production Default XP Rates & Idempotent App Review Demo Account', () => {
    it('defaults to 1x Character XP and 1x Skill XP and provisions the 3-hero App Review demo account on startup', async () => {
      expect(DEFAULT_XP_MULT).toBe(1);
      expect(DEFAULT_SKILL_XP_MULT).toBe(1);

      const store = new MemoryAccountStore();
      const { server, ready, shutdown } = createLutikServer({
        accountStore: store,
        jwtSecret: 'wave6-review-demo-secret-1234',
        reviewDemoAccount: {
          email: 'reviewer@lutik.app',
          password: 'ReviewPass2026!',
          displayName: 'Apple Reviewer'
        }
      });
      await ready;
      await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
      const port = (server.address() as AddressInfo).port;
      const baseUrl = `http://127.0.0.1:${port}`;

      try {
        // Verify 1x/1x production defaults on /api/config and /api/health
        const cfg = (await (await fetch(`${baseUrl}/api/config`)).json()) as ServerPublicConfig;
        expect(cfg.xpMultiplier).toBe(1);
        expect(cfg.skillXpMultiplier).toBe(1);

        const health = (await (await fetch(`${baseUrl}/api/health`)).json()) as {
          ok: boolean;
          xpMultiplier: number;
          skillXpMultiplier: number;
        };
        expect(health.ok).toBe(true);
        expect(health.xpMultiplier).toBe(1);
        expect(health.skillXpMultiplier).toBe(1);

        // Reviewer can immediately sign in and see all 3 pre-built heroes
        const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: 'reviewer@lutik.app', password: 'ReviewPass2026!' })
        });
        expect(loginRes.status).toBe(200);
        const auth = (await loginRes.json()) as AuthResponse;
        expect(auth.characters).toHaveLength(3);

        const scout = auth.characters.find((c) => c.slotIndex === 0)!;
        const guard = auth.characters.find((c) => c.slotIndex === 1)!;
        const mage = auth.characters.find((c) => c.slotIndex === 2)!;
        expect(scout.name).toBe('StarfallScout');
        expect(scout.level).toBe(1);
        expect(guard.name).toBe('ValenGuard');
        expect(guard.level).toBe(12);
        expect(guard.zoneId).toBe('valenhold');
        expect(mage.name).toBe('ArcaneLumina');
        expect(mage.level).toBe(11);
        expect(mage.zoneId).toBe('valenhold');

        // Re-running seeder is idempotent and does not duplicate or overwrite played characters
        const secondRun = await ensureAppReviewDemoAccount(store, {
          email: 'reviewer@lutik.app',
          password: 'ReviewPass2026!'
        });
        expect(secondRun.createdAccount).toBe(false);
        expect(secondRun.seededCharacters).toEqual([]);
        expect(secondRun.existingCharacters).toHaveLength(3);

        // Reset mode cleanly recreates pristine 3-hero roster
        const resetRun = await ensureAppReviewDemoAccount(
          store,
          { email: 'reviewer@lutik.app', password: 'ReviewPass2026!' },
          { reset: true }
        );
        expect(resetRun.seededCharacters).toEqual(['StarfallScout', 'ValenGuard', 'ArcaneLumina']);

        // Shared bank was pre-populated for immediate cross-character banking verification
        const bank = await store.loadSharedBank(auth.account.id);
        expect(bank.length).toBeGreaterThanOrEqual(2);
      } finally {
        await shutdown();
      }
    });
  });

  describe('AWS CloudFormation, Dockerfile & ECS Deploy Safety Invariants', () => {
    it('enforces single-task ECS cutovers, RDS protection, CloudFront viewer IP headers, and pinned RDS CA in Dockerfile', async () => {
      const stack = await readFile(join(REPO_ROOT, 'infra/aws/lutik-stack.yaml'), 'utf-8');
      expect(stack).toContain("Name: TRUST_PROXY");
      expect(stack).toContain("Value: '2'");
      expect(stack).toContain('Name: PGSSLROOTCERT');
      expect(stack).toContain('Name: APPLE_CLIENT_IDS');
      expect(stack).toContain('DbDeletionProtection:');
      expect(stack).toContain('DeletionPolicy: Snapshot');
      expect(stack).toContain('UpdateReplacePolicy: Snapshot');
      expect(stack).toContain('EcsDesiredCount:');
      expect(stack).toContain('DesiredCount: !Ref EcsDesiredCount');
      expect(stack).toContain('AvailabilityZoneRebalancing: DISABLED');
      expect(stack).toContain('MinimumHealthyPercent: 0');
      expect(stack).toContain('MaximumPercent: 100');
      expect(stack).toContain('DeploymentCircuitBreaker:');
      expect(stack).toContain('deregistration_delay.timeout_seconds');
      expect(stack).toContain('33f36d7e-f396-46d9-90e0-52428a34d9dc');
      expect(stack).toContain('Name: LUTIK_XP_MULT');
      expect(stack).toContain('Name: LUTIK_SKILL_XP_MULT');

      const dockerfile = await readFile(join(REPO_ROOT, 'Dockerfile'), 'utf-8');
      expect(dockerfile).toContain('aws-rds-global-bundle.pem');
      expect(dockerfile).toContain('ENV PGSSLROOTCERT=/etc/ssl/certs/aws-rds-global-bundle.pem');

      const deployWorkflow = await readFile(join(REPO_ROOT, '.github/workflows/deploy-server.yml'), 'utf-8');
      expect(deployWorkflow).toContain("'!packages/server/src/__tests__/**'");
      expect(deployWorkflow).toContain("'!packages/shared/src/__tests__/**'");
      expect(deployWorkflow).toContain("'!**/*.test.ts'");
      expect(deployWorkflow).toContain('--availability-zone-rebalancing DISABLED');
      expect(deployWorkflow).toContain('--deployment-configuration "minimumHealthyPercent=0,maximumPercent=100"');
    });
  });
});
