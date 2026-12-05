import {
  GameWorld,
  type CharacterStore,
  type ClientMessage,
  type PlayerState,
  type ServerMessage
} from '@lutik/shared';

export type ServerMessageListener = (msg: ServerMessage) => void;

class SlotBackedLocalStore implements CharacterStore {
  constructor(
    private initialState: PlayerState,
    private readonly onSave: (player: PlayerState) => void
  ) {}

  async load(): Promise<PlayerState | null> {
    return structuredClone(this.initialState);
  }

  async save(player: PlayerState): Promise<void> {
    this.initialState = structuredClone(player);
    this.onSave(this.initialState);
  }
}

export class GameNetwork {
  private ws: WebSocket | null = null;
  private localWorld: GameWorld | null = null;
  private localPlayerId: string | null = null;
  private listeners = new Set<ServerMessageListener>();
  private pingTimer: ReturnType<typeof setInterval> | null = null;
  public latencyMs = 0;
  public activeMode: 'local' | 'server' = 'server';

  subscribe(fn: ServerMessageListener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(msg: ServerMessage): void {
    for (const fn of this.listeners) fn(msg);
  }

  async connectOnlineCharacter(options: {
    wsUrl: string;
    token: string;
    characterId: string;
  }): Promise<void> {
    this.disconnect();
    await this.connectWebSocket(options.wsUrl, options.token, options.characterId);
  }

  async connectLocalCharacter(
    characterState: PlayerState,
    onSave: (player: PlayerState) => void
  ): Promise<void> {
    this.disconnect();
    this.activeMode = 'local';
    this.latencyMs = 0;
    const store = new SlotBackedLocalStore(characterState, onSave);
    const world = new GameWorld(store);
    this.localWorld = world;
    world.start(33);
    const player = await world.addLoadedPlayer(structuredClone(characterState), (msg) => {
      queueMicrotask(() => this.emit(msg));
    });
    this.localPlayerId = player.id;
  }

  private connectWebSocket(url: string, token: string, characterId: string): Promise<void> {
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
      }, 6000);

      ws.addEventListener('open', () => {
        this.send({ type: 'auth_token', token, characterId });
        this.pingTimer = setInterval(() => {
          this.send({ type: 'ping', clientTime: Date.now() });
        }, 5000);
      });

      ws.addEventListener('message', (ev) => {
        try {
          const msg = JSON.parse(String(ev.data)) as ServerMessage;
          if (msg.type === 'pong') {
            this.latencyMs = Math.max(1, Date.now() - msg.clientTime);
          }
          if (!settled) {
            if (msg.type === 'welcome') {
              clearTimeout(timeout);
              settled = true;
              resolve();
            } else if (msg.type === 'error') {
              clearTimeout(timeout);
              settled = true;
              reject(new Error(msg.message));
            }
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

      ws.addEventListener('close', (ev) => {
        clearTimeout(timeout);
        if (this.pingTimer) {
          clearInterval(this.pingTimer);
          this.pingTimer = null;
        }
        if (!settled) {
          settled = true;
          reject(new Error(ev.reason || 'Connection closed before character login completed.'));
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
