/**
 * Shared singleton Web Audio API context for both Zone Music (OST) and Retro SFX.
 *
 * Sharing one AudioContext across music and SFX avoids iOS Safari / mobile WebKit
 * multi-context suspension quirks, and attaching capture-phase gesture listeners
 * ensures buttons/joysticks that call stopPropagation() still unlock audio reliably.
 */

type RunningListener = (ctx: AudioContext) => void;
type StateListener = (state: AudioContextState) => void;

let sharedCtx: AudioContext | null = null;
let silentUnlockPlayed = false;
let listenersBound = false;
let resumeOnForeground = false;

const runningListeners = new Set<RunningListener>();
const stateListeners = new Set<StateListener>();

/**
 * Configures Safari/WKWebView AudioSession to 'ambient' (iOS 17+) so Web Audio
 * respects the iPhone hardware mute switch and mixes cleanly with Spotify/Podcasts.
 */
export function configureAmbientAudioSession(): boolean {
  if (typeof navigator === 'undefined') return false;
  try {
    const nav = navigator as unknown as { audioSession?: { type?: string } };
    if (nav.audioSession) {
      if (nav.audioSession.type !== 'ambient') {
        nav.audioSession.type = 'ambient';
      }
      return true;
    }
  } catch {
    // Ignore unsupported or read-only audioSession implementations
  }
  return false;
}

function notifyState(ctx: AudioContext): void {
  const st = ctx.state;
  for (const cb of stateListeners) {
    try {
      cb(st);
    } catch {
      // Ignore individual listener errors
    }
  }
  if (st === 'running') {
    for (const cb of runningListeners) {
      try {
        cb(ctx);
      } catch {
        // Ignore individual listener errors
      }
    }
  }
}

function playSilentUnlockBuffer(ctx: AudioContext): void {
  if (silentUnlockPlayed && ctx.state === 'running') return;
  try {
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
    if (ctx.state === 'running') {
      silentUnlockPlayed = true;
    }
  } catch {
    // Retry on the next user gesture if audio context is not ready yet
  }
}

function bindGlobalUnlockListeners(): void {
  if (listenersBound || typeof window === 'undefined') return;
  listenersBound = true;
  configureAmbientAudioSession();

  const onUserGesture = (): void => {
    unlockSharedAudioContext(true);
  };

  // Capture phase ensures elements calling ev.stopPropagation() (buttons, joysticks, floating menus)
  // never block Web Audio activation on desktop or iOS Safari.
  const opts: AddEventListenerOptions = { capture: true, passive: true };
  window.addEventListener('pointerdown', onUserGesture, opts);
  window.addEventListener('touchstart', onUserGesture, opts);
  window.addEventListener('touchend', onUserGesture, opts);
  window.addEventListener('click', onUserGesture, opts);
  window.addEventListener('keydown', onUserGesture, opts);

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        suspendSharedAudioContext();
      } else if (document.visibilityState === 'visible' && resumeOnForeground) {
        resumeOnForeground = false;
        unlockSharedAudioContext(false);
      }
    });
  }
}

/**
 * Returns the shared AudioContext (creating it lazily if supported).
 */
export function getSharedAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  bindGlobalUnlockListeners();
  configureAmbientAudioSession();

  if (!sharedCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      sharedCtx = new AudioCtx();
    } catch {
      return null;
    }
    sharedCtx.addEventListener('statechange', () => {
      if (sharedCtx) {
        if (sharedCtx.state === 'running') {
          silentUnlockPlayed = true;
        }
        notifyState(sharedCtx);
      }
    });
    if (sharedCtx.state === 'running') {
      silentUnlockPlayed = true;
      const created = sharedCtx;
      queueMicrotask(() => {
        if (sharedCtx === created && created.state === 'running') {
          notifyState(created);
        }
      });
    }
  }
  return sharedCtx;
}

/**
 * Suspends the shared AudioContext cleanly when the app goes to background on iOS/mobile
 * so music/SFX never leak in the background and iOS does not permanently interrupt the session.
 */
export function suspendSharedAudioContext(): void {
  if (!sharedCtx || sharedCtx.state === 'closed') return;
  if (sharedCtx.state === 'running') {
    resumeOnForeground = true;
    void sharedCtx.suspend().catch(() => {
      // Ignore suspend errors during teardown
    });
  }
}

/**
 * Ensures the shared AudioContext exists and resumes it if suspended or interrupted
 * (including iOS Safari's non-standard 'interrupted' state).
 */
export function unlockSharedAudioContext(fromGesture = false): AudioContext | null {
  const ctx = getSharedAudioContext();
  if (!ctx) return null;
  resumeOnForeground = false;

  if (ctx.state === 'closed') {
    sharedCtx = null;
    silentUnlockPlayed = false;
    return getSharedAudioContext();
  }

  if (fromGesture || ctx.state !== 'running') {
    playSilentUnlockBuffer(ctx);
  }

  if (ctx.state !== 'running') {
    void ctx
      .resume()
      .then(() => {
        if (ctx.state === 'running') {
          silentUnlockPlayed = true;
          notifyState(ctx);
        }
      })
      .catch(() => {
        // Still waiting for an eligible user gesture
      });
  } else {
    notifyState(ctx);
  }
  return ctx;
}

/**
 * Invokes `cb` whenever the shared AudioContext transitions to (or is already in) 'running'.
 */
export function onSharedAudioRunning(cb: RunningListener): () => void {
  bindGlobalUnlockListeners();
  runningListeners.add(cb);
  if (sharedCtx && sharedCtx.state === 'running') {
    cb(sharedCtx);
  }
  return () => {
    runningListeners.delete(cb);
  };
}

/**
 * Invokes `cb` whenever the shared AudioContext changes state (e.g. 'suspended' / 'interrupted' / 'running').
 */
export function onSharedAudioStateChange(cb: StateListener): () => void {
  bindGlobalUnlockListeners();
  stateListeners.add(cb);
  return () => {
    stateListeners.delete(cb);
  };
}

export interface MusicDuckOptions {
  /** Target BGM multiplier while fanfare plays (default 0.28). */
  depth?: number;
  /** Hold duration in milliseconds before smoothly swelling BGM back (default 1200). */
  holdMs?: number;
  /** Smooth ramp-down duration in milliseconds (default 350). */
  attackMs?: number;
  /** Smooth ramp-up recovery duration in milliseconds (default 350). */
  releaseMs?: number;
}

type MusicDuckHandler = (opts: MusicDuckOptions) => void;
type MusicQualityProvider = () => 'studio' | 'synth';

let musicDuckHandler: MusicDuckHandler | null = null;
let musicQualityProvider: MusicQualityProvider | null = null;

/**
 * Registers the ZoneMusicEngine's smooth BGM ducking handler without creating a circular
 * import between SFX (`audio.ts`) and the OST coordinator (`music.ts`).
 */
export function registerMusicDuckHandler(handler: MusicDuckHandler | null): void {
  musicDuckHandler = handler;
}

/**
 * Smoothly ducks live BGM during major orchestral SFX fanfares (350ms attack/release).
 */
export function requestMusicDuck(opts: MusicDuckOptions = {}): void {
  if (!musicDuckHandler) return;
  try {
    musicDuckHandler(opts);
  } catch {
    // Ducking failures must never interrupt SFX playback
  }
}

export function registerMusicQualityProvider(provider: MusicQualityProvider | null): void {
  musicQualityProvider = provider;
}

export function getMusicQualityPreference(): 'studio' | 'synth' {
  if (musicQualityProvider) {
    try {
      return musicQualityProvider();
    } catch {
      return 'studio';
    }
  }
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = window.localStorage.getItem('lutik_music_quality');
      if (saved === 'synth') return 'synth';
    }
  } catch {
    // Ignore storage errors
  }
  return 'studio';
}

