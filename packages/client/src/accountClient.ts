import {
  createNewPlayer,
  generateId,
  MAX_CHARACTER_SLOTS,
  normalizeLoadedPlayer,
  OVERWORLD_BLUEPRINTS,
  type AccountProfile,
  type AuthResponse,
  type CharacterSlotSummary,
  type ClassId,
  type PlayerState,
  type ServerPublicConfig
} from '@lutik/shared';

export type RealmBackendMode = 'online' | 'offline_dev';

export interface ActiveAccountSession {
  mode: RealmBackendMode;
  token: string;
  account: AccountProfile;
  characters: CharacterSlotSummary[];
  serverBaseUrl: string;
}

interface OfflineAccountData {
  id: string;
  email: string;
  displayName: string;
  password: string;
  createdAt: number;
  lastLoginAt: number;
  characters: Array<{
    id: string;
    slotIndex: number;
    state: PlayerState;
    createdAt: number;
    updatedAt: number;
  }>;
}

interface OfflineDbPayload {
  accounts: OfflineAccountData[];
}

const TOKEN_STORAGE_KEY = 'lutik_auth_token_v1';
const MODE_STORAGE_KEY = 'lutik_realm_mode_v1';
const SERVER_URL_STORAGE_KEY = 'lutik_server_url_v1';
const OFFLINE_DB_KEY = 'lutik_offline_accounts_v1';
const OFFLINE_EMAIL_KEY = 'lutik_offline_active_email_v1';

function safeStorageGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeStorageSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore restricted storage environments
  }
}

function safeStorageRemove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore restricted storage environments
  }
}

export function getSavedServerUrl(): string {
  return safeStorageGet(SERVER_URL_STORAGE_KEY) ?? import.meta.env.VITE_SERVER_URL?.trim() ?? '';
}

export function setSavedServerUrl(url: string): void {
  const trimmed = url.trim();
  if (trimmed) safeStorageSet(SERVER_URL_STORAGE_KEY, trimmed);
  else safeStorageRemove(SERVER_URL_STORAGE_KEY);
}

export function resolveHttpBaseUrl(customUrl?: string): string {
  const raw = (customUrl ?? getSavedServerUrl()).trim();
  if (raw) {
    let normalized = raw.replace(/\/+$/, '');
    if (normalized.startsWith('wss://')) normalized = `https://${normalized.slice(6)}`;
    else if (normalized.startsWith('ws://')) normalized = `http://${normalized.slice(5)}`;
    if (normalized.endsWith('/ws')) normalized = normalized.slice(0, -3);
    if (!/^https?:\/\//i.test(normalized)) {
      const proto = window.location.protocol === 'https:' ? 'https://' : 'http://';
      normalized = `${proto}${normalized}`;
    }
    return normalized;
  }
  return window.location.origin;
}

export function resolveWsEndpoint(httpBaseUrl: string): string {
  const cleaned = httpBaseUrl.replace(/\/+$/, '');
  if (cleaned.startsWith('https://')) return `wss://${cleaned.slice(8)}/ws`;
  if (cleaned.startsWith('http://')) return `ws://${cleaned.slice(7)}/ws`;
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}/ws`;
}

export function getSavedModePreference(): RealmBackendMode | null {
  const raw = safeStorageGet(MODE_STORAGE_KEY);
  return raw === 'online' || raw === 'offline_dev' ? raw : null;
}

export function saveModePreference(mode: RealmBackendMode): void {
  safeStorageSet(MODE_STORAGE_KEY, mode);
}

export function getSavedOnlineToken(): string | null {
  return safeStorageGet(TOKEN_STORAGE_KEY);
}

export function saveOnlineToken(token: string | null): void {
  if (token) safeStorageSet(TOKEN_STORAGE_KEY, token);
  else safeStorageRemove(TOKEN_STORAGE_KEY);
}

// =============================================================================
// ONLINE SERVER REST API CLIENT
// =============================================================================
async function apiFetch<T>(
  baseUrl: string,
  path: string,
  options?: { method?: string; token?: string; body?: unknown; timeoutMs?: number }
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options?.timeoutMs ?? 8000);
  const headers: Record<string, string> = {};
  if (options?.body !== undefined) headers['Content-Type'] = 'application/json';
  if (options?.token) headers.Authorization = `Bearer ${options.token}`;

  try {
    const res = await fetch(`${baseUrl}${path}`, {
      method: options?.method ?? 'GET',
      headers,
      body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal
    });
    const text = await res.text();
    let data: Record<string, unknown> = {};
    if (text) {
      try {
        data = JSON.parse(text) as Record<string, unknown>;
      } catch {
        data = { error: text };
      }
    }
    if (!res.ok) {
      throw new Error(typeof data.error === 'string' ? data.error : `Server error (${res.status})`);
    }
    return data as T;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Server did not respond in time. Check your server URL or switch to Offline Dev mode.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchServerConfig(baseUrl: string): Promise<ServerPublicConfig> {
  return apiFetch<ServerPublicConfig>(baseUrl, '/api/config', { timeoutMs: 3200 });
}

export async function onlineRegister(
  baseUrl: string,
  email: string,
  password: string,
  displayName?: string
): Promise<ActiveAccountSession> {
  const res = await apiFetch<AuthResponse>(baseUrl, '/api/auth/register', {
    method: 'POST',
    body: { email, password, displayName }
  });
  saveOnlineToken(res.token);
  return {
    mode: 'online',
    token: res.token,
    account: res.account,
    characters: res.characters,
    serverBaseUrl: baseUrl
  };
}

export async function onlineLogin(
  baseUrl: string,
  email: string,
  password: string
): Promise<ActiveAccountSession> {
  const res = await apiFetch<AuthResponse>(baseUrl, '/api/auth/login', {
    method: 'POST',
    body: { email, password }
  });
  saveOnlineToken(res.token);
  return {
    mode: 'online',
    token: res.token,
    account: res.account,
    characters: res.characters,
    serverBaseUrl: baseUrl
  };
}

export async function onlineGoogleLogin(
  baseUrl: string,
  idToken: string
): Promise<ActiveAccountSession> {
  const res = await apiFetch<AuthResponse>(baseUrl, '/api/auth/google', {
    method: 'POST',
    body: { idToken }
  });
  saveOnlineToken(res.token);
  return {
    mode: 'online',
    token: res.token,
    account: res.account,
    characters: res.characters,
    serverBaseUrl: baseUrl
  };
}

export async function onlineRestoreSession(
  baseUrl: string,
  token: string
): Promise<ActiveAccountSession> {
  const res = await apiFetch<{ account: AccountProfile; characters: CharacterSlotSummary[] }>(
    baseUrl,
    '/api/account/me',
    { token }
  );
  return {
    mode: 'online',
    token,
    account: res.account,
    characters: res.characters,
    serverBaseUrl: baseUrl
  };
}

export async function onlineCreateCharacter(
  session: ActiveAccountSession,
  input: { name: string; classId: ClassId; slotIndex?: number }
): Promise<{ character: CharacterSlotSummary; characters: CharacterSlotSummary[] }> {
  return apiFetch(session.serverBaseUrl, '/api/account/characters', {
    method: 'POST',
    token: session.token,
    body: input
  });
}

export async function onlineDeleteCharacter(
  session: ActiveAccountSession,
  characterId: string
): Promise<{ ok: boolean; characters: CharacterSlotSummary[] }> {
  return apiFetch(session.serverBaseUrl, `/api/account/characters/${encodeURIComponent(characterId)}`, {
    method: 'DELETE',
    token: session.token
  });
}

export async function onlineResetAccount(
  session: ActiveAccountSession
): Promise<{ ok: boolean; deletedCount: number; account: AccountProfile; characters: CharacterSlotSummary[] }> {
  return apiFetch(session.serverBaseUrl, '/api/account/reset', {
    method: 'POST',
    token: session.token,
    body: { confirm: 'RESET' }
  });
}

// =============================================================================
// TEMPORARY OFFLINE DEV ACCOUNT STORE (To be removed once AWS server is live — #17)
// Still enforces account login (no guests!) + 5 character slots + Account Reset!
// =============================================================================
function readOfflineDb(): OfflineDbPayload {
  const raw = safeStorageGet(OFFLINE_DB_KEY);
  if (!raw) return { accounts: [] };
  try {
    const parsed = JSON.parse(raw) as Partial<OfflineDbPayload>;
    return { accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [] };
  } catch {
    return { accounts: [] };
  }
}

function writeOfflineDb(db: OfflineDbPayload): void {
  safeStorageSet(OFFLINE_DB_KEY, JSON.stringify(db));
}

function offlineToSession(acc: OfflineAccountData): ActiveAccountSession {
  const account: AccountProfile = {
    id: acc.id,
    email: acc.email,
    displayName: acc.displayName,
    providers: ['email'],
    maxCharacterSlots: MAX_CHARACTER_SLOTS,
    createdAt: acc.createdAt,
    lastLoginAt: acc.lastLoginAt
  };
  const characters: CharacterSlotSummary[] = [...acc.characters]
    .sort((a, b) => a.slotIndex - b.slotIndex)
    .map((ch) => {
      const zoneMeta = OVERWORLD_BLUEPRINTS[ch.state.zoneId];
      return {
        id: ch.id,
        slotIndex: ch.slotIndex,
        name: ch.state.name,
        classId: ch.state.classId,
        level: ch.state.level,
        zoneId: ch.state.zoneId,
        zoneName: zoneMeta?.map.name ?? 'Valenhold Haven',
        gold: ch.state.gold,
        weaponUpgrade: ch.state.equipment.weapon?.upgradeLevel ?? 0,
        updatedAt: ch.updatedAt
      };
    });
  return {
    mode: 'offline_dev',
    token: `offline:${acc.email}`,
    account,
    characters,
    serverBaseUrl: ''
  };
}

export function offlineRegister(emailRaw: string, password: string, displayName?: string): ActiveAccountSession {
  const email = emailRaw.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Please enter a valid email address.');
  if (password.length < 8) throw new Error('Password must be at least 8 characters.');
  const db = readOfflineDb();
  if (db.accounts.some((a) => a.email === email)) {
    throw new Error('An offline dev account with this email already exists. Please sign in.');
  }
  const now = Date.now();
  const acc: OfflineAccountData = {
    id: `off_${generateId().slice(0, 10)}`,
    email,
    displayName: (displayName?.trim() || email.split('@')[0]).slice(0, 32),
    password,
    createdAt: now,
    lastLoginAt: now,
    characters: []
  };
  db.accounts.push(acc);
  writeOfflineDb(db);
  safeStorageSet(OFFLINE_EMAIL_KEY, email);
  return offlineToSession(acc);
}

export function offlineLogin(emailRaw: string, password: string): ActiveAccountSession {
  const email = emailRaw.trim().toLowerCase();
  const db = readOfflineDb();
  const acc = db.accounts.find((a) => a.email === email);
  if (!acc || acc.password !== password) {
    throw new Error('Invalid email or password.');
  }
  acc.lastLoginAt = Date.now();
  writeOfflineDb(db);
  safeStorageSet(OFFLINE_EMAIL_KEY, email);
  return offlineToSession(acc);
}

export function offlineRestoreSession(): ActiveAccountSession | null {
  const email = safeStorageGet(OFFLINE_EMAIL_KEY);
  if (!email) return null;
  const db = readOfflineDb();
  const acc = db.accounts.find((a) => a.email === email);
  return acc ? offlineToSession(acc) : null;
}

export function offlineSignOut(): void {
  safeStorageRemove(OFFLINE_EMAIL_KEY);
}

export function offlineCreateCharacter(
  accountId: string,
  input: { name: string; classId: ClassId; slotIndex?: number }
): { character: CharacterSlotSummary; characters: CharacterSlotSummary[] } {
  const trimmed = input.name.trim().replace(/\s+/g, ' ');
  if (trimmed.length < 2 || trimmed.length > 18 || !/^[a-zA-Z0-9 _-]+$/.test(trimmed)) {
    throw new Error('Character name must be 2–18 letters, numbers, spaces, hyphens, or underscores.');
  }
  const db = readOfflineDb();
  const acc = db.accounts.find((a) => a.id === accountId);
  if (!acc) throw new Error('Account not found.');

  const lower = trimmed.toLowerCase();
  for (const a of db.accounts) {
    if (a.characters.some((c) => c.state.name.toLowerCase() === lower)) {
      throw new Error('That character name is already taken.');
    }
  }

  const occupied = new Set(acc.characters.map((c) => c.slotIndex));
  let slotIndex = input.slotIndex;
  if (slotIndex === undefined) {
    slotIndex = -1;
    for (let i = 0; i < MAX_CHARACTER_SLOTS; i++) {
      if (!occupied.has(i)) {
        slotIndex = i;
        break;
      }
    }
  }
  if (slotIndex < 0 || slotIndex >= MAX_CHARACTER_SLOTS || occupied.has(slotIndex)) {
    throw new Error(`All ${MAX_CHARACTER_SLOTS} character slots are full.`);
  }

  const now = Date.now();
  const state = createNewPlayer(trimmed, input.classId);
  state.accountId = acc.id;
  state.slotIndex = slotIndex;
  acc.characters.push({
    id: state.id,
    slotIndex,
    state,
    createdAt: now,
    updatedAt: now
  });
  writeOfflineDb(db);
  const session = offlineToSession(acc);
  const created = session.characters.find((c) => c.id === state.id)!;
  return { character: created, characters: session.characters };
}

export function offlineLoadCharacterState(accountId: string, characterId: string): PlayerState | null {
  const db = readOfflineDb();
  const acc = db.accounts.find((a) => a.id === accountId);
  const found = acc?.characters.find((c) => c.id === characterId);
  return found ? normalizeLoadedPlayer(structuredClone(found.state)) : null;
}

export function offlineSaveCharacterState(accountId: string, player: PlayerState): void {
  const db = readOfflineDb();
  const acc = db.accounts.find((a) => a.id === accountId);
  const found = acc?.characters.find((c) => c.id === player.id);
  if (!found) return;
  found.state = {
    ...structuredClone(player),
    targetId: null,
    partyId: null,
    buffs: [],
    isAttacking: false,
    spellCooldowns: {}
  };
  found.updatedAt = Date.now();
  writeOfflineDb(db);
}

export function offlineDeleteCharacter(accountId: string, characterId: string): CharacterSlotSummary[] {
  const db = readOfflineDb();
  const acc = db.accounts.find((a) => a.id === accountId);
  if (!acc) return [];
  acc.characters = acc.characters.filter((c) => c.id !== characterId);
  writeOfflineDb(db);
  return offlineToSession(acc).characters;
}

export function offlineResetAccount(accountId: string): { deletedCount: number; characters: CharacterSlotSummary[] } {
  const db = readOfflineDb();
  const acc = db.accounts.find((a) => a.id === accountId);
  if (!acc) return { deletedCount: 0, characters: [] };
  const deletedCount = acc.characters.length;
  acc.characters = [];
  writeOfflineDb(db);
  return { deletedCount, characters: [] };
}

// =============================================================================
// GOOGLE IDENTITY SERVICES (GIS) LOADER
// =============================================================================
declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (cfg: {
            client_id: string;
            callback: (res: { credential?: string }) => void;
            auto_select?: boolean;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: 'outline' | 'filled_blue' | 'filled_black';
              size?: 'large' | 'medium' | 'small';
              shape?: 'rectangular' | 'pill';
              text?: 'signin_with' | 'signup_with' | 'continue_with';
              width?: number;
            }
          ) => void;
        };
      };
    };
  }
}

let gisLoadPromise: Promise<void> | null = null;

function ensureGoogleScriptLoaded(): Promise<void> {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (gisLoadPromise) return gisLoadPromise;
  gisLoadPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Could not load Google Sign-In script.'));
    document.head.appendChild(script);
  });
  return gisLoadPromise;
}

export async function mountGoogleSignInButton(
  container: HTMLElement,
  clientId: string,
  onCredential: (idToken: string) => void
): Promise<boolean> {
  try {
    await ensureGoogleScriptLoaded();
    const gsi = window.google?.accounts?.id;
    if (!gsi) return false;
    container.innerHTML = '';
    gsi.initialize({
      client_id: clientId,
      callback: (res) => {
        if (res.credential) onCredential(res.credential);
      },
      auto_select: false
    });
    const width = Math.min(360, Math.max(240, Math.floor(container.clientWidth || 300)));
    gsi.renderButton(container, {
      theme: 'filled_black',
      size: 'large',
      shape: 'rectangular',
      text: 'continue_with',
      width
    });
    return true;
  } catch {
    return false;
  }
}
