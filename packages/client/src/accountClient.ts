import type {
  AccountProfile,
  AuthResponse,
  CharacterSlotSummary,
  ClassId,
  ServerPublicConfig
} from '@lutik/shared';

export interface ActiveAccountSession {
  token: string;
  account: AccountProfile;
  characters: CharacterSlotSummary[];
  serverBaseUrl: string;
}

const TOKEN_STORAGE_KEY = 'lutik_auth_token_v1';
const SERVER_URL_STORAGE_KEY = 'lutik_server_url_v1';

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

export function getSavedOnlineToken(): string | null {
  return safeStorageGet(TOKEN_STORAGE_KEY);
}

export function saveOnlineToken(token: string | null): void {
  if (token) safeStorageSet(TOKEN_STORAGE_KEY, token);
  else safeStorageRemove(TOKEN_STORAGE_KEY);
}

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
      throw new Error('Server did not respond in time. Please try again in a moment.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchServerConfig(baseUrl: string): Promise<ServerPublicConfig> {
  return apiFetch<ServerPublicConfig>(baseUrl, '/api/config', { timeoutMs: 4000 });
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
    token,
    account: res.account,
    characters: res.characters,
    serverBaseUrl: baseUrl
  };
}

export async function onlineCreateCharacter(
  session: ActiveAccountSession,
  input: { name: string; classId: ClassId; slotIndex?: number; skipTutorial?: boolean }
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
