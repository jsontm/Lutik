import { afterEach, describe, expect, it, vi } from 'vitest';

interface RecordedListener {
  type: string;
  capture: boolean;
  handler: EventListener;
}

function installFakeWebAudio() {
  const windowListeners: RecordedListener[] = [];
  const docListeners: RecordedListener[] = [];
  const createdContexts: FakeAudioContext[] = [];

  class FakeAudioParam {
    value = 0;
    setValueAtTime(v: number) {
      this.value = v;
    }
    linearRampToValueAtTime(v: number) {
      this.value = v;
    }
    exponentialRampToValueAtTime(v: number) {
      this.value = v;
    }
    setTargetAtTime(v: number) {
      this.value = v;
    }
    cancelScheduledValues() {}
  }

  class FakeAudioNode {
    connect() {}
    disconnect() {}
  }

  class FakeGainNode extends FakeAudioNode {
    gain = new FakeAudioParam();
  }

  class FakeBiquadFilterNode extends FakeAudioNode {
    type: BiquadFilterType = 'lowpass';
    frequency = new FakeAudioParam();
    Q = new FakeAudioParam();
    gain = new FakeAudioParam();
  }

  class FakeDynamicsCompressorNode extends FakeAudioNode {
    threshold = new FakeAudioParam();
    ratio = new FakeAudioParam();
    attack = new FakeAudioParam();
    release = new FakeAudioParam();
  }

  class FakeConvolverNode extends FakeAudioNode {
    buffer: AudioBuffer | null = null;
  }

  class FakeOscillatorNode extends FakeAudioNode {
    type: OscillatorType = 'sine';
    frequency = new FakeAudioParam();
    started = false;
    constructor(private readonly ctx: FakeAudioContext) {
      super();
    }
    start() {
      this.started = true;
      this.ctx.oscillatorsStarted += 1;
    }
    stop() {}
  }

  class FakeBufferSourceNode extends FakeAudioNode {
    buffer: AudioBuffer | null = null;
    loop = false;
    constructor(private readonly ctx: FakeAudioContext) {
      super();
    }
    start() {
      this.ctx.bufferSourcesStarted.push({ loop: this.loop, length: this.buffer?.length ?? 0 });
    }
    stop() {}
  }

  class FakeAudioContext {
    sampleRate = 44100;
    currentTime = 1.0;
    state: string = 'suspended';
    destination = new FakeAudioNode();
    oscillatorsStarted = 0;
    bufferSourcesStarted: Array<{ loop: boolean; length: number }> = [];
    private stateListeners: Array<() => void> = [];

    constructor() {
      createdContexts.push(this);
    }

    addEventListener(type: string, cb: () => void) {
      if (type === 'statechange') this.stateListeners.push(cb);
    }

    setState(next: string) {
      this.state = next;
      for (const cb of this.stateListeners) cb();
    }

    resume(): Promise<void> {
      this.setState('running');
      return Promise.resolve();
    }

    createGain() {
      return new FakeGainNode();
    }
    createBiquadFilter() {
      return new FakeBiquadFilterNode();
    }
    createDynamicsCompressor() {
      return new FakeDynamicsCompressorNode();
    }
    createConvolver() {
      return new FakeConvolverNode();
    }
    createOscillator() {
      return new FakeOscillatorNode(this);
    }
    createBufferSource() {
      return new FakeBufferSourceNode(this);
    }
    createBuffer(channels: number, length: number, sampleRate: number) {
      const channelArrays = Array.from({ length: channels }, () => new Float32Array(length));
      return {
        numberOfChannels: channels,
        length,
        sampleRate,
        getChannelData(idx: number) {
          return channelArrays[idx];
        }
      };
    }
  }

  const storage = new Map<string, string>();
  const fakeWindow = {
    AudioContext: FakeAudioContext,
    localStorage: {
      getItem: (k: string) => storage.get(k) ?? null,
      setItem: (k: string, v: string) => {
        storage.set(k, v);
      }
    },
    addEventListener: (type: string, handler: EventListener, opts?: AddEventListenerOptions | boolean) => {
      windowListeners.push({
        type,
        capture: typeof opts === 'boolean' ? opts : Boolean(opts?.capture),
        handler
      });
    },
    setInterval: (fn: () => void, ms: number) => globalThis.setInterval(fn, ms),
    clearInterval: (id: number) => globalThis.clearInterval(id),
    setTimeout: (fn: () => void, ms: number) => globalThis.setTimeout(fn, ms)
  };
  const fakeDocument = {
    hidden: false,
    addEventListener: (type: string, handler: EventListener) => {
      docListeners.push({ type, capture: false, handler });
    }
  };

  vi.stubGlobal('window', fakeWindow);
  vi.stubGlobal('document', fakeDocument);

  return { createdContexts, windowListeners, docListeners };
}

describe('Shared Web Audio Unlock, Zone Music Playback & Wind Ambience Removal', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('shares one AudioContext between SFX and Music, unlocks in capture phase across touch/click/key events, recovers from iOS interrupted state, and never spawns looping wind/weather noise', async () => {
    const env = installFakeWebAudio();

    const { audio } = await import('../audio');
    const { music } = await import('../music');

    // Global unlock listeners must use capture: true across mouse, touch, and keyboard gestures
    // so stopPropagation() on HUD buttons/joysticks can never block Web Audio unlock.
    for (const evtName of ['pointerdown', 'touchstart', 'touchend', 'click', 'keydown']) {
      expect(
        env.windowListeners.some((l) => l.type === evtName && l.capture === true),
        `Missing capture-phase unlock listener for ${evtName}`
      ).toBe(true);
    }

    // Triggering SFX unlocks the single shared AudioContext and automatically starts Zone Music!
    music.setZone('valenhold');
    audio.playLoot();
    await Promise.resolve();

    expect(env.createdContexts).toHaveLength(1);
    const ctx = env.createdContexts[0];
    expect(ctx.state).toBe('running');
    expect(music.getDebugState().isPlaying).toBe(true);
    expect(music.getDebugState().trackId).toBe('valenhold');
    expect(ctx.oscillatorsStarted).toBeGreaterThan(0);

    // Crossing through wind/water/desert/cave zones must NEVER create looping noise ambience beds
    for (const zoneId of [
      'tutorial_island',
      'meadows',
      'mirrorlake',
      'frostpeak_summit',
      'sunscorched_dunes',
      'obsidian_caldera',
      'ruins',
      'sunken_sanctum'
    ]) {
      music.setZone(zoneId);
      audio.playZoneTransition();
    }
    const loopingNoiseBeds = ctx.bufferSourcesStarted.filter((b) => b.loop);
    expect(loopingNoiseBeds).toHaveLength(0);

    // Simulate iOS Safari 'interrupted' state (e.g. backgrounding/Control Center) -> recovers cleanly!
    ctx.setState('interrupted');
    expect(music.getDebugState().isPlaying).toBe(false);

    // Next user gesture (e.g. touchend in capture phase) resumes the context and restarts music
    const touchendListener = env.windowListeners.find((l) => l.type === 'touchend')!;
    touchendListener.handler(new Event('touchend'));
    await Promise.resolve();

    expect(ctx.state).toBe('running');
    expect(music.getDebugState().isPlaying).toBe(true);

    // Cleanly stop timers before exiting test
    music.setEnabled(false);
    expect(music.getDebugState().isPlaying).toBe(false);
  });

  it('routes Caldera and Briarwood zones to dedicated tracks and applies cozy indoor acoustics inside buildings', async () => {
    installFakeWebAudio();

    const { music, resolveZoneTrackId } = await import('../music');

    expect(resolveZoneTrackId('obsidian_caldera')).toBe('caldera');
    expect(resolveZoneTrackId('caldera_core')).toBe('caldera');
    expect(resolveZoneTrackId('ashen_citadel')).toBe('caldera');
    expect(resolveZoneTrackId('briarwood_thicket')).toBe('briarwood');
    expect(resolveZoneTrackId('goblin_outpost')).toBe('briarwood');

    music.setZone('obsidian_caldera', false);
    expect(music.getDebugState().trackId).toBe('caldera');
    expect(music.isInteriorAcousticsActive()).toBe(false);

    music.setZone('briarwood_thicket', false);
    expect(music.getDebugState().trackId).toBe('briarwood');
    expect(music.isInteriorAcousticsActive()).toBe(false);

    // Stepping into a Valenhold building enables the cozy indoor low-pass acoustic filter
    music.setZone('valenhold_bank', true);
    expect(music.getDebugState().trackId).toBe('valenhold');
    expect(music.isInteriorAcousticsActive()).toBe(true);

    // Stepping back outside restores crisp outdoor clarity
    music.setZone('valenhold', false);
    expect(music.isInteriorAcousticsActive()).toBe(false);

    music.setEnabled(false);
  });
});
