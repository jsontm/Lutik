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

const runningListeners = new Set<RunningListener>();
const stateListeners = new Set<StateListener>();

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
}

/**
 * Returns the shared AudioContext (creating it lazily if supported).
 */
export function getSharedAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  bindGlobalUnlockListeners();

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
  }
  return sharedCtx;
}

/**
 * Ensures the shared AudioContext exists and resumes it if suspended or interrupted
 * (including iOS Safari's non-standard 'interrupted' state).
 */
export function unlockSharedAudioContext(fromGesture = false): AudioContext | null {
  const ctx = getSharedAudioContext();
  if (!ctx) return null;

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
