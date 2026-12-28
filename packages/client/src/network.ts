import type { ClientMessage, ServerMessage } from '@lutik/shared';

export type ServerMessageListener = (msg: ServerMessage) => void;

export type NetworkStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting';

export interface NetworkStatusDetail {
  attempt: number;
  reason?: string;
  fatal?: boolean;
  code?: number;
}

export type NetworkStatusListener = (status: NetworkStatus, detail: NetworkStatusDetail) => void;

interface OnlineSessionCredentials {
  wsUrl: string;
  token: string;
  characterId: string;
}

export interface LocalNetworkTransport {
  start(emit: (msg: ServerMessage) => void): Promise<void>;
  send(msg: ClientMessage): void;
  stop(): void;
}

const PING_INTERVAL_MS = 2500;
const WATCHDOG_INTERVAL_MS = 1500;
const STALE_PROBE_MS = 4500;
const STALE_RECONNECT_MS = 9500;
const WAKE_PROBE_TIMEOUT_MS = 2600;
const CONNECT_TIMEOUT_MS = 8000;
const DROPPED_ACTION_NOTIFY_COOLDOWN_MS = 2500;

const SILENT_DROP_MESSAGE_TYPES = new Set<ClientMessage['type']>([
  'ping',
  'move_vec',
  'auth_token',
  'set_combat_feel'
]);

export type DroppedActionListener = (msg: ClientMessage, status: NetworkStatus) => void;

// Non-recoverable close codes: do not auto-reconnect in a loop
const FATAL_CLOSE_CODES = new Set([4401, 4403, 4409]);

export class GameNetwork {
  private ws: WebSocket | null = null;
  private localTransport: LocalNetworkTransport | null = null;
  private listeners = new Set<ServerMessageListener>();
  private statusListeners = new Set<NetworkStatusListener>();
  private droppedActionListeners = new Set<DroppedActionListener>();
  private pingTimer: ReturnType<typeof setInterval> | null = null;
  private initialPingTimer: ReturnType<typeof setTimeout> | null = null;
  private watchdogTimer: ReturnType<typeof setInterval> | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private probeTimeout: ReturnType<typeof setTimeout> | null = null;
  private session: OnlineSessionCredentials | null = null;
  private manualDisconnect = false;
  private hasConnectedOnce = false;
  private reconnectAttempt = 0;
  private lastMessageAt = 0;
  private lastProbeAt = 0;
  private lastDroppedNotifyAt = 0;
  private lifecycleBound = false;

  public status: NetworkStatus = 'disconnected';
  public latencyMs = 0;
  public smoothedLatencyMs = 0;

  getEstimatedRttMs(): number {
    if (this.localTransport) return 0;
    return this.smoothedLatencyMs > 0 ? this.smoothedLatencyMs : this.latencyMs;
  }

  subscribe(fn: ServerMessageListener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  subscribeStatus(fn: NetworkStatusListener): () => void {
    this.statusListeners.add(fn);
    return () => this.statusListeners.delete(fn);
  }

  subscribeDroppedAction(fn: DroppedActionListener): () => void {
    this.droppedActionListeners.add(fn);
    return () => this.droppedActionListeners.delete(fn);
  }

  private emit(msg: ServerMessage): void {
    for (const fn of this.listeners) fn(msg);
  }

  private setStatus(status: NetworkStatus, detail: Partial<NetworkStatusDetail> = {}): void {
    this.status = status;
    const fullDetail: NetworkStatusDetail = {
      attempt: detail.attempt ?? this.reconnectAttempt,
      reason: detail.reason,
      fatal: detail.fatal,
      code: detail.code
    };
    for (const fn of this.statusListeners) fn(status, fullDetail);
  }

  private ensureLifecycleListeners(): void {
    if (this.lifecycleBound || typeof window === 'undefined') return;
    this.lifecycleBound = true;

    const handleResume = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        this.clearProbeTimeout();
        return;
      }
      this.checkConnectionNow('resume');
    };

    document.addEventListener('visibilitychange', handleResume);
    window.addEventListener('pageshow', () => this.checkConnectionNow('pageshow'));
    window.addEventListener('focus', () => this.checkConnectionNow('focus'));
    window.addEventListener('online', () => {
      if (!this.session || this.manualDisconnect) return;
      this.reconnectAttempt = 0;
      this.checkConnectionNow('online');
    });
    window.addEventListener('offline', () => {
      if (!this.session || this.manualDisconnect || !this.hasConnectedOnce) return;
      this.forceReconnect('Waiting for network…');
    });
  }

  async connectOnlineCharacter(options: OnlineSessionCredentials): Promise<void> {
    this.disconnect();
    this.ensureLifecycleListeners();
    this.session = { ...options };
    this.manualDisconnect = false;
    this.hasConnectedOnce = false;
    this.reconnectAttempt = 0;
    this.setStatus('connecting', { attempt: 0 });

    try {
      await this.openSocket(options, false);
    } catch (err) {
      this.session = null;
      this.setStatus('disconnected', {
        reason: err instanceof Error ? err.message : 'Failed to connect.'
      });
      throw err;
    }
  }

  async connectLocalTransport(transport: LocalNetworkTransport): Promise<void> {
    this.disconnect();
    this.localTransport = transport;
    this.manualDisconnect = false;
    this.hasConnectedOnce = false;
    this.reconnectAttempt = 0;
    this.setStatus('connecting', { attempt: 0 });

    try {
      await transport.start((msg) => {
        if (this.localTransport !== transport) return;
        this.lastMessageAt = Date.now();
        if (msg.type === 'pong') {
          this.latencyMs = 1;
          this.smoothedLatencyMs = 0;
        }
        if (msg.type === 'welcome' && !this.hasConnectedOnce) {
          this.hasConnectedOnce = true;
          this.latencyMs = 1;
          this.smoothedLatencyMs = 0;
          this.setStatus('connected', { attempt: 0, reason: 'connected' });
        }
        this.emit(msg);
      });
    } catch (err) {
      if (this.localTransport === transport) {
        this.localTransport = null;
      }
      this.setStatus('disconnected', {
        reason: err instanceof Error ? err.message : 'Failed to start local playtest.'
      });
      throw err;
    }
  }

  /**
   * Checks whether the current socket is alive (e.g., when returning from iOS PWA backgrounding
   * or desktop tab sleep). If the socket is dead or fails to respond to a quick probe ping,
   * automatically tears down the zombie connection and reconnects seamlessly.
   */
  public checkConnectionNow(trigger: 'resume' | 'pageshow' | 'focus' | 'online' | 'manual' = 'manual'): void {
    if (!this.session || this.manualDisconnect || !this.hasConnectedOnce) return;

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      if (this.status !== 'reconnecting') {
        this.forceReconnect('Waiting for network…');
      }
      return;
    }

    // Already waiting to reconnect -> retry immediately on wake/online/manual retry
    if (this.status === 'reconnecting') {
      if (!this.ws || this.ws.readyState !== WebSocket.CONNECTING) {
        this.clearReconnectTimer();
        this.attemptReconnectNow();
      }
      return;
    }

    // Socket already closed or missing -> reconnect right away
    if (!this.ws || this.ws.readyState === WebSocket.CLOSED || this.ws.readyState === WebSocket.CLOSING) {
      this.forceReconnect('Connection lost after backgrounding.');
      return;
    }

    if (this.ws.readyState === WebSocket.CONNECTING) {
      return;
    }

    // Socket still reports OPEN — send an immediate wake-up probe to catch iOS/mobile zombie sockets
    const now = Date.now();
    // Avoid overlapping probes on rapid focus+visibilitychange bursts
    if (trigger !== 'manual' && this.probeTimeout !== null && now - this.lastProbeAt < 500) {
      return;
    }

    this.lastProbeAt = now;
    try {
      this.ws.send(JSON.stringify({ type: 'ping', clientTime: now }));
    } catch {
      this.forceReconnect('Socket unresponsive after resume.');
      return;
    }

    this.clearProbeTimeout();
    const probeSentAt = now;
    this.probeTimeout = setTimeout(() => {
      this.probeTimeout = null;
      if (!this.session || this.manualDisconnect) return;
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      if (this.lastMessageAt < probeSentAt) {
        this.forceReconnect('Server heartbeat timed out.');
      }
    }, WAKE_PROBE_TIMEOUT_MS);
  }

  public retryNow(): void {
    if (!this.session || this.manualDisconnect) return;
    this.reconnectAttempt = 0;
    if (this.status === 'reconnecting') {
      this.clearReconnectTimer();
      this.attemptReconnectNow();
    } else {
      this.checkConnectionNow('manual');
    }
  }

  private openSocket(creds: OnlineSessionCredentials, isReconnect: boolean): Promise<void> {
    this.clearActiveTimers();
    this.closeCurrentSocketQuietly();

    return new Promise((resolve, reject) => {
      let ws: WebSocket;
      try {
        ws = new WebSocket(creds.wsUrl);
      } catch (err) {
        reject(err instanceof Error ? err : new Error(`Could not open WebSocket to ${creds.wsUrl}`));
        return;
      }

      this.ws = ws;
      let settled = false;

      const connectTimeout = setTimeout(() => {
        if (this.ws !== ws) return;
        if (!settled) {
          settled = true;
          this.ws = null;
          try {
            ws.close();
          } catch {
            // Ignore close errors on stalled socket
          }
          reject(new Error(`Timed out connecting to ${creds.wsUrl}`));
        }
      }, CONNECT_TIMEOUT_MS);

      ws.addEventListener('open', () => {
        if (this.ws !== ws) return;
        this.lastMessageAt = Date.now();
        this.send({ type: 'auth_token', token: creds.token, characterId: creds.characterId });
      });

      ws.addEventListener('message', (ev) => {
        if (this.ws !== ws) return;
        this.lastMessageAt = Date.now();
        this.clearProbeTimeout();

        try {
          const msg = JSON.parse(String(ev.data)) as ServerMessage;
          if (msg.type === 'pong') {
            const sample = Math.max(1, Date.now() - msg.clientTime);
            this.latencyMs = sample;
            const clampedSample = Math.min(1200, sample);
            if (this.smoothedLatencyMs <= 0) {
              this.smoothedLatencyMs = clampedSample;
            } else {
              const isSpike = clampedSample > this.smoothedLatencyMs * 1.8 && clampedSample - this.smoothedLatencyMs > 80;
              const weight = isSpike ? 0.12 : clampedSample < this.smoothedLatencyMs ? 0.45 : 0.25;
              this.smoothedLatencyMs = Math.round(
                this.smoothedLatencyMs * (1 - weight) + clampedSample * weight
              );
            }
          }

          if (!settled) {
            if (msg.type === 'welcome') {
              clearTimeout(connectTimeout);
              settled = true;
              this.hasConnectedOnce = true;
              this.reconnectAttempt = 0;
              this.startHeartbeatTimers(ws);
              this.setStatus('connected', {
                attempt: 0,
                reason: isReconnect ? 'reconnected' : 'connected'
              });
              resolve();
            } else if (msg.type === 'error') {
              clearTimeout(connectTimeout);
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
        if (this.ws !== ws) return;
        clearTimeout(connectTimeout);
        if (!settled) {
          settled = true;
          reject(new Error(`Could not connect to server at ${creds.wsUrl}`));
        }
      });

      ws.addEventListener('close', (ev) => {
        if (this.ws !== ws) return;
        clearTimeout(connectTimeout);
        this.clearActiveTimers();
        this.ws = null;

        if (!settled) {
          settled = true;
          if (FATAL_CLOSE_CODES.has(ev.code)) {
            this.session = null;
            this.setStatus('disconnected', {
              fatal: true,
              code: ev.code,
              reason: ev.reason || 'Session ended.'
            });
          }
          reject(new Error(ev.reason || 'Connection closed before character login completed.'));
          return;
        }

        if (this.manualDisconnect || !this.session) {
          this.setStatus('disconnected');
          return;
        }

        if (FATAL_CLOSE_CODES.has(ev.code)) {
          this.session = null;
          this.setStatus('disconnected', {
            fatal: true,
            code: ev.code,
            reason:
              ev.code === 4409
                ? 'Your character signed in from another window or device.'
                : ev.reason || 'Your session expired. Please sign in again.'
          });
          return;
        }

        this.scheduleReconnect(ev.reason || 'Connection lost.');
      });
    });
  }

  private startHeartbeatTimers(ws: WebSocket): void {
    this.clearActiveTimers();

    // Send an immediate ping plus a fast 600ms follow-up so baseline RTT settles past initial auth/TLS burst
    this.send({ type: 'ping', clientTime: Date.now() });
    this.initialPingTimer = setTimeout(() => {
      this.initialPingTimer = null;
      if (this.ws !== ws || ws.readyState !== WebSocket.OPEN) return;
      this.send({ type: 'ping', clientTime: Date.now() });
    }, 600);

    this.pingTimer = setInterval(() => {
      if (this.ws !== ws || ws.readyState !== WebSocket.OPEN) return;
      this.send({ type: 'ping', clientTime: Date.now() });
    }, PING_INTERVAL_MS);

    this.watchdogTimer = setInterval(() => {
      if (this.ws !== ws || !this.session || this.manualDisconnect) return;
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;

      if (ws.readyState !== WebSocket.OPEN) {
        this.forceReconnect('Connection closed.');
        return;
      }

      const silentMs = Date.now() - this.lastMessageAt;
      if (silentMs >= STALE_RECONNECT_MS) {
        this.forceReconnect('Connection timed out.');
      } else if (silentMs >= STALE_PROBE_MS && Date.now() - this.lastProbeAt >= 2000) {
        this.lastProbeAt = Date.now();
        try {
          ws.send(JSON.stringify({ type: 'ping', clientTime: this.lastProbeAt }));
        } catch {
          this.forceReconnect('Socket write failed.');
        }
      }
    }, WATCHDOG_INTERVAL_MS);
  }

  private forceReconnect(reason: string): void {
    if (!this.session || this.manualDisconnect || !this.hasConnectedOnce) return;
    this.clearActiveTimers();
    this.closeCurrentSocketQuietly();
    this.scheduleReconnect(reason);
  }

  private scheduleReconnect(reason: string): void {
    if (!this.session || this.manualDisconnect) return;
    this.clearReconnectTimer();

    const attempt = this.reconnectAttempt + 1;
    this.reconnectAttempt = attempt;
    this.setStatus('reconnecting', { attempt, reason });

    // Pause retry timers while tab/PWA is hidden; visibilitychange/pageshow will retry immediately on resume
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
      return;
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return;
    }

    const delayMs = attempt === 1 ? 300 : Math.min(5000, Math.round(600 * Math.pow(1.6, attempt - 2)));
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.attemptReconnectNow();
    }, delayMs);
  }

  private attemptReconnectNow(): void {
    if (!this.session || this.manualDisconnect) return;
    if (this.ws && this.ws.readyState === WebSocket.CONNECTING) return;

    const creds = this.session;
    this.setStatus('reconnecting', { attempt: Math.max(1, this.reconnectAttempt), reason: 'Reconnecting…' });

    void this.openSocket(creds, true).catch(() => {
      // Only reschedule if session wasn't cleared by manual disconnect or a fatal auth code (4401/4403/4409)
      if (this.session && !this.manualDisconnect && this.status !== 'connected') {
        this.scheduleReconnect('Retrying connection…');
      }
    });
  }

  private closeCurrentSocketQuietly(): void {
    if (!this.ws) return;
    const old = this.ws;
    this.ws = null;
    try {
      old.close();
    } catch {
      // Ignore already-closed sockets
    }
  }

  private clearProbeTimeout(): void {
    if (this.probeTimeout) {
      clearTimeout(this.probeTimeout);
      this.probeTimeout = null;
    }
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private clearActiveTimers(): void {
    if (this.initialPingTimer) {
      clearTimeout(this.initialPingTimer);
      this.initialPingTimer = null;
    }
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
    if (this.watchdogTimer) {
      clearInterval(this.watchdogTimer);
      this.watchdogTimer = null;
    }
    this.clearProbeTimeout();
  }

  send(msg: ClientMessage): void {
    if (this.localTransport) {
      this.localTransport.send(msg);
      return;
    }
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      try {
        this.ws.send(JSON.stringify(msg));
      } catch {
        if (this.session && !this.manualDisconnect && this.hasConnectedOnce) {
          this.forceReconnect('Connection interrupted.');
        }
      }
      return;
    }
    if (
      !SILENT_DROP_MESSAGE_TYPES.has(msg.type) &&
      (this.status === 'reconnecting' || this.status === 'connecting')
    ) {
      const now = Date.now();
      if (now - this.lastDroppedNotifyAt >= DROPPED_ACTION_NOTIFY_COOLDOWN_MS) {
        this.lastDroppedNotifyAt = now;
        for (const fn of this.droppedActionListeners) {
          fn(msg, this.status);
        }
      }
    }
  }

  disconnect(): void {
    this.manualDisconnect = true;
    this.session = null;
    this.hasConnectedOnce = false;
    this.reconnectAttempt = 0;
    this.latencyMs = 0;
    this.smoothedLatencyMs = 0;
    this.clearReconnectTimer();
    this.clearActiveTimers();
    if (this.localTransport) {
      const transport = this.localTransport;
      this.localTransport = null;
      transport.stop();
    }
    this.closeCurrentSocketQuietly();
    this.setStatus('disconnected');
  }
}
