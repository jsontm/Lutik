import {
  createHmac,
  createPublicKey,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
  verify as verifySignature,
  type JsonWebKey
} from 'node:crypto';
import { promisify } from 'node:util';
import { checkCleanName } from '@lutik/shared';

const scrypt = promisify(scryptCallback);

const SCRYPT_KEY_LEN = 64;
const DEFAULT_JWT_TTL_SEC = 60 * 60 * 24 * 7; // 7 days

export interface AuthTokenClaims {
  accountId: string;
  email: string;
  iat: number;
  exp: number;
}

export interface VerifiedGoogleProfile {
  sub: string;
  email: string;
  name: string;
}

export type GoogleTokenVerifier = (
  idToken: string,
  expectedClientId: string
) => Promise<VerifiedGoogleProfile>;

export interface VerifiedAppleProfile {
  sub: string;
  email: string | null;
  emailVerified: boolean;
  isPrivateEmail: boolean;
  name: string;
}

export type AppleTokenVerifier = (
  idToken: string,
  expectedAudiences: string[],
  fallbackName?: string
) => Promise<VerifiedAppleProfile>;

interface AppleJwk extends JsonWebKey {
  kid?: string;
  alg?: string;
  kty?: string;
}

const APPLE_JWKS_URL = 'https://appleid.apple.com/auth/keys';
const APPLE_ISSUER = 'https://appleid.apple.com';
const APPLE_JWKS_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

let cachedAppleJwks: { keys: AppleJwk[]; fetchedAt: number } | null = null;

export function clearAppleJwksCache(): void {
  cachedAppleJwks = null;
}

function toBase64Url(input: Buffer | string): string {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf-8') : input;
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(str: string): Buffer {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (str.length % 4)) % 4);
  return Buffer.from(padded, 'base64');
}

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function validateEmail(raw: string): string | null {
  const email = normalizeEmail(raw);
  if (email.length < 5 || email.length > 120) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return email;
}

export function validatePassword(raw: string): string | null {
  if (typeof raw !== 'string') return 'Password is required.';
  if (raw.length < 8) return 'Password must be at least 8 characters.';
  if (raw.length > 128) return 'Password must be 128 characters or fewer.';
  return null;
}

export function validateCharacterName(raw: string): { ok: true; name: string } | { ok: false; error: string } {
  if (typeof raw !== 'string') {
    return { ok: false, error: 'Character name is required.' };
  }
  const trimmed = raw.trim().replace(/\s+/g, ' ');
  if (trimmed.length < 2 || trimmed.length > 18) {
    return { ok: false, error: 'Character name must be 2 to 18 characters.' };
  }
  if (!/^[a-zA-Z0-9 _-]+$/.test(trimmed)) {
    return { ok: false, error: 'Character name may only contain letters, numbers, spaces, hyphens, and underscores.' };
  }
  const profanityCheck = checkCleanName(trimmed);
  if (!profanityCheck.ok) {
    return { ok: false, error: profanityCheck.reason };
  }
  return { ok: true, name: trimmed };
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const derived = (await scrypt(password, salt, SCRYPT_KEY_LEN)) as Buffer;
  return `scrypt$${salt}$${derived.toString('hex')}`;
}

export async function verifyPassword(password: string, storedHash: string | null): Promise<boolean> {
  if (!storedHash) return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  const derived = (await scrypt(password, salt, expectedBuf.length)) as Buffer;
  if (derived.length !== expectedBuf.length) return false;
  return timingSafeEqual(derived, expectedBuf);
}

export function signAuthToken(
  payload: { accountId: string; email: string },
  secret: string,
  ttlSeconds = DEFAULT_JWT_TTL_SEC
): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const headerB64 = toBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const bodyB64 = toBase64Url(
    JSON.stringify({
      sub: payload.accountId,
      accountId: payload.accountId,
      email: payload.email,
      iat: nowSec,
      exp: nowSec + ttlSeconds
    })
  );
  const signingInput = `${headerB64}.${bodyB64}`;
  const sig = createHmac('sha256', secret).update(signingInput).digest();
  return `${signingInput}.${toBase64Url(sig)}`;
}

export function verifyAuthToken(token: string, secret: string): AuthTokenClaims | null {
  if (typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerB64, bodyB64, sigB64] = parts;
  if (!headerB64 || !bodyB64 || !sigB64) return null;

  const signingInput = `${headerB64}.${bodyB64}`;
  const expectedSig = createHmac('sha256', secret).update(signingInput).digest();
  let providedSig: Buffer;
  try {
    providedSig = fromBase64Url(sigB64);
  } catch {
    return null;
  }
  if (providedSig.length !== expectedSig.length || !timingSafeEqual(providedSig, expectedSig)) {
    return null;
  }

  try {
    const parsed = JSON.parse(fromBase64Url(bodyB64).toString('utf-8')) as Partial<AuthTokenClaims>;
    if (!parsed.accountId || !parsed.email || typeof parsed.exp !== 'number') {
      return null;
    }
    const nowSec = Math.floor(Date.now() / 1000);
    if (nowSec >= parsed.exp) return null;
    return {
      accountId: parsed.accountId,
      email: parsed.email,
      iat: typeof parsed.iat === 'number' ? parsed.iat : nowSec,
      exp: parsed.exp
    };
  } catch {
    return null;
  }
}

/**
 * Verifies a Google Identity Services ID token against Google's tokeninfo endpoint.
 * Ensures the token's audience (`aud`) matches our configured Google OAuth Client ID
 * and that the user's Google email is verified.
 */
export async function verifyGoogleIdToken(
  idToken: string,
  expectedClientId: string
): Promise<VerifiedGoogleProfile> {
  if (!idToken || typeof idToken !== 'string') {
    throw new Error('Missing Google ID token.');
  }
  if (!expectedClientId) {
    throw new Error('Google Sign-In is not configured on this server yet.');
  }

  const url = `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Invalid or expired Google sign-in token.');
  }

  const data = (await res.json()) as {
    sub?: string;
    email?: string;
    email_verified?: string | boolean;
    aud?: string;
    name?: string;
    exp?: string;
  };

  if (data.aud !== expectedClientId) {
    throw new Error('Google token audience mismatch.');
  }
  const verified = data.email_verified === true || data.email_verified === 'true';
  if (!verified || !data.email || !data.sub) {
    throw new Error('Google account email must be verified.');
  }
  if (data.exp && Number(data.exp) <= Math.floor(Date.now() / 1000)) {
    throw new Error('Google sign-in token has expired.');
  }

  const email = normalizeEmail(data.email);
  const fallbackName = email.split('@')[0]?.slice(0, 24) || 'Adventurer';
  return {
    sub: data.sub,
    email,
    name: (data.name ?? fallbackName).trim().slice(0, 32) || fallbackName
  };
}

async function fetchAppleJwks(forceRefresh = false): Promise<AppleJwk[]> {
  const now = Date.now();
  if (!forceRefresh && cachedAppleJwks && now - cachedAppleJwks.fetchedAt < APPLE_JWKS_TTL_MS) {
    return cachedAppleJwks.keys;
  }
  const res = await fetch(APPLE_JWKS_URL);
  if (!res.ok) {
    throw new Error('Unable to fetch Apple signing keys.');
  }
  const data = (await res.json()) as { keys?: AppleJwk[] };
  if (!Array.isArray(data.keys) || data.keys.length === 0) {
    throw new Error('Apple signing keys response was empty.');
  }
  cachedAppleJwks = { keys: data.keys, fetchedAt: now };
  return data.keys;
}

/**
 * Cryptographically verifies a Sign in with Apple identity JWT (RS256)
 * against Apple's published JWKS endpoint (https://appleid.apple.com/auth/keys),
 * validating issuer, audience (iOS bundle ID or Web Services ID), signature, and expiry.
 */
export async function verifyAppleIdToken(
  idToken: string,
  expectedAudiences: string[],
  fallbackName?: string
): Promise<VerifiedAppleProfile> {
  if (!idToken || typeof idToken !== 'string') {
    throw new Error('Missing Apple identity token.');
  }
  const audiences = expectedAudiences.map((a) => a.trim()).filter(Boolean);
  if (audiences.length === 0) {
    throw new Error('Sign in with Apple is not configured on this server yet.');
  }

  const parts = idToken.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed Apple identity token.');
  }
  const [headerB64, bodyB64, sigB64] = parts;
  if (!headerB64 || !bodyB64 || !sigB64) {
    throw new Error('Malformed Apple identity token.');
  }

  let header: { alg?: string; kid?: string };
  let payload: {
    iss?: string;
    aud?: string | string[];
    exp?: number;
    iat?: number;
    sub?: string;
    email?: string;
    email_verified?: boolean | string;
    is_private_email?: boolean | string;
  };
  try {
    header = JSON.parse(fromBase64Url(headerB64).toString('utf-8')) as typeof header;
    payload = JSON.parse(fromBase64Url(bodyB64).toString('utf-8')) as typeof payload;
  } catch {
    throw new Error('Could not decode Apple identity token.');
  }

  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Unsupported Apple identity token signing algorithm.');
  }

  let keys = await fetchAppleJwks(false);
  let jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) {
    keys = await fetchAppleJwks(true);
    jwk = keys.find((k) => k.kid === header.kid);
  }
  if (!jwk) {
    throw new Error('Apple signing key not found for token.');
  }

  let sigBuf: Buffer;
  try {
    sigBuf = fromBase64Url(sigB64);
  } catch {
    throw new Error('Invalid Apple token signature encoding.');
  }

  const publicKey = createPublicKey({ key: jwk, format: 'jwk' });
  const signingInput = Buffer.from(`${headerB64}.${bodyB64}`, 'utf-8');
  const sigValid = verifySignature('sha256', signingInput, publicKey, sigBuf);
  if (!sigValid) {
    throw new Error('Invalid Apple identity token signature.');
  }

  if (payload.iss !== APPLE_ISSUER) {
    throw new Error('Invalid Apple token issuer.');
  }
  const tokenAudiences = Array.isArray(payload.aud)
    ? payload.aud
    : typeof payload.aud === 'string'
      ? [payload.aud]
      : [];
  const audMatches = tokenAudiences.some((a) => audiences.includes(a));
  if (!audMatches) {
    throw new Error('Apple token audience mismatch.');
  }
  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) {
    throw new Error('Apple sign-in token has expired.');
  }
  if (!payload.sub || typeof payload.sub !== 'string') {
    throw new Error('Apple identity token is missing subject identifier.');
  }

  const email = typeof payload.email === 'string' && payload.email.trim() ? normalizeEmail(payload.email) : null;
  const emailVerified = payload.email_verified === true || payload.email_verified === 'true';
  const isPrivateEmail = payload.is_private_email === true || payload.is_private_email === 'true';
  const cleanFallback = typeof fallbackName === 'string' ? fallbackName.trim().slice(0, 32) : '';
  const defaultName =
    cleanFallback ||
    (email && !isPrivateEmail ? email.split('@')[0]?.slice(0, 24) : '') ||
    'Adventurer';

  return {
    sub: payload.sub,
    email,
    emailVerified,
    isPrivateEmail,
    name: defaultName
  };
}

