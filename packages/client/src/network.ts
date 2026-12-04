import {
  GameWorld,
  MemoryCharacterStore,
  normalizeLoadedPlayer,
  type CharacterStore,
  type ClassId,
  type ClientMessage,
  type PlayerState,
  type ServerMessage
} from '@lutik/shared';

export type ServerMessageListener = (msg: ServerMessage) => void;
export type ConnectionMode = 'auto' | 'local' | 'server';

class BrowserLocalStore implements CharacterStore {
  private readonly fallback = new MemoryCharacterStore();

  private storageKey(name: string): string {
    return `lutik_local_hero_${name.toLowerCase().replace(/[^a-z0-9_-]/g, '_')}`;
  }

  async load(name: string): Promise<PlayerState | null> {
    try {
      const raw = window.localStorage.getItem(this.storageKey(name));
      if (!raw) return null;
      return normalizeLoadedPlayer(JSON.parse(raw) as PlayerState);
    } catch {
      return this.fallback.load(name);
    }
  }

  async save(player: PlayerState): Promise<void> {
    const snapshot: PlayerState = {
      ...player,
      targetId: null,
      partyId: null,
      buffs: [],
      isAttacking: false
    };
    try {
      window.localStorage.setItem(this.storageKey(player.name), JSON.stringify(snapshot));
    } catch {
      await this.fallback.save(snapshot);
    }
  }
}

export function shouldDefaultToLocalMode(): boolean {
  if (typeof window === 'undefined') return true;
  const proto = window.location.protocol;
  const host = window.location.hostname;
  if (proto === 'file:' || proto === 'about:' || proto === 'blob:' || !host) {
    return true;
  }
  if (host.endsWith('.github.io') || host === 'github.io') {
    return true;
  }
  return false;
}

export function resolveDefaultWsUrl(customUrl?: string): string {
  const trimmed = customUrl?.trim();
  if (trimmed) return trimmed;
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}/ws`;
}

export class GameNetwork {
  private ws: WebSocket | null = null;
  private localWorld: GameWorld | null = null;
  private localPlayerId: string | null = null;
  private listeners = new Set<ServerMessageListener>();
  private pingTimer: ReturnType<typeof setInterval> | null = null;
  public latencyMs = 0;
  public activeMode: 'local' | 'server' = 'local';

  subscribe(fn: ServerMessageListener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(msg: ServerMessage): void {
    for (const fn of this.listeners) fn(msg);
  }

  async connect(options: {
    mode: ConnectionMode;
    wsUrl?: string;
    name: string;
    classId: ClassId;
  }): Promise<'local' | 'server'> {
    this.disconnect();

    const customWs = options.wsUrl?.trim();
    if (options.mode === 'local' || (options.mode === 'auto' && !customWs && shouldDefaultToLocalMode())) {
      await this.startLocalRealm(options.name, options.classId);
      return 'local';
    }

    const url = resolveDefaultWsUrl(customWs);
    try {
      await this.connectWebSocket(url, options.name, options.classId);
      return 'server';
    } catch (err) {
      if (options.mode === 'auto' && !customWs) {
        // Seamless fallback to in-browser Local Realm if no WebSocket server is listening
        await this.startLocalRealm(options.name, options.classId);
        return 'local';
      }
      throw err;
    }
  }

  private async startLocalRealm(name: string, classId: ClassId): Promise<void> {
    this.activeMode = 'local';
    this.latencyMs = 0;
    const store = new BrowserLocalStore();
    const world = new GameWorld(store);
    this.localWorld = world;
    world.start(100);
    const player = await world.addPlayer(name, classId, (msg) => {
      // Deliver asynchronously so UI transitions cleanly like network packets
      queueMicrotask(() => this.emit(msg));
    });
    this.localPlayerId = player.id;
  }

  private connectWebSocket(url: string, name: string, classId: ClassId): Promise<void> {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(url);
      this.ws = ws;
      this.activeMode = 'server';
      let settled = false;

      const timeout = setTimeout(() => {
        if (!settled) {
          settled = true;
          ws.close();
          reject(new Error(`Timed out connecting to ${url}`));
        }
      }, 3500);

      ws.addEventListener('open', () => {
        clearTimeout(timeout);
        settled = true;
        this.send({ type: 'auth', name, classId });
        this.pingTimer = setInterval(() => {
          this.send({ type: 'ping', clientTime: Date.now() });
        }, 5000);
        resolve();
      });

      ws.addEventListener('message', (ev) => {
        try {
          const msg = JSON.parse(String(ev.data)) as ServerMessage;
          if (msg.type === 'pong') {
            this.latencyMs = Math.max(1, Date.now() - msg.clientTime);
          }
          this.emit(msg);
        } catch {
          // Ignore malformed packet
        }
      });

      ws.addEventListener('error', () => {
        clearTimeout(timeout);
        if (!settled) {
          settled = true;
          reject(new Error(`Could not connect to server at ${url}`));
        }
      });

      ws.addEventListener('close', () => {
        clearTimeout(timeout);
        if (this.pingTimer) {
          clearInterval(this.pingTimer);
          this.pingTimer = null;
        }
        if (!settled) {
          settled = true;
          reject(new Error('Connection closed before authentication completed.'));
        }
      });
    });
  }

  send(msg: ClientMessage): void {
    if (this.activeMode === 'local' && this.localWorld && this.localPlayerId) {
      this.localWorld.handleMessage(this.localPlayerId, msg);
      return;
    }
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg));
    }
  }

  disconnect(): void {
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    if (this.localWorld) {
      if (this.localPlayerId) {
        void this.localWorld.removePlayer(this.localPlayerId);
      }
      this.localWorld.stop();
      this.localWorld = null;
      this.localPlayerId = null;
    }
  }
}
