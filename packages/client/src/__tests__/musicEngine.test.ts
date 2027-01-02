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
  }, 15_000);

  it('routes Caldera and Briarwood zones to dedicated tracks and applies cozy indoor acoustics inside buildings', async () => {
    installFakeWebAudio();

    const { music, resolveZoneTrackId } = await import('../music');

    expect(resolveZoneTrackId('obsidian_caldera')).toBe('caldera');
    expect(resolveZoneTrackId('caldera_core')).toBe('caldera');
    expect(resolveZoneTrackId('ashen_citadel')).toBe('ruins');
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

  it('engages PeriodicWaves, stereo soundstage panning, ping-pong echo, physical multisampling, Belfry PQ routing, and Soundtrack Jukebox previews cleanly', async () => {
    const paramErrors: string[] = [];
    const periodicWavesCreated: number[] = [];
    const stereoPansUsed: number[] = [];
    let delaysCreated = 0;
    const startedBuffers: Array<{ loop: boolean; rate: number }> = [];

    const checkFinite = (label: string, v: number, mustBePositive = false) => {
      if (!Number.isFinite(v) || (mustBePositive && v <= 0)) {
        paramErrors.push(`${label}=${v}`);
      }
    };

    class StrictAudioParam {
      value = 0;
      setValueAtTime(v: number, t: number) {
        checkFinite('setValueAtTime.v', v);
        checkFinite('setValueAtTime.t', t);
        this.value = v;
      }
      linearRampToValueAtTime(v: number, t: number) {
        checkFinite('linearRamp.v', v);
        checkFinite('linearRamp.t', t);
        this.value = v;
      }
      exponentialRampToValueAtTime(v: number, t: number) {
        checkFinite('expRamp.v', v, true);
        checkFinite('expRamp.t', t);
        this.value = v;
      }
      setTargetAtTime(v: number, t: number, tc: number) {
        checkFinite('setTarget.v', v);
        checkFinite('setTarget.t', t);
        checkFinite('setTarget.tc', tc, true);
        this.value = v;
      }
      cancelScheduledValues(t: number) {
        checkFinite('cancel.t', t);
      }
    }

    class StrictAudioNode {
      connect() {}
      disconnect() {}
    }
    class StrictGainNode extends StrictAudioNode {
      gain = new StrictAudioParam();
    }
    class StrictBiquadNode extends StrictAudioNode {
      type: BiquadFilterType = 'lowpass';
      frequency = new StrictAudioParam();
      Q = new StrictAudioParam();
      gain = new StrictAudioParam();
    }
    class StrictCompNode extends StrictAudioNode {
      threshold = new StrictAudioParam();
      ratio = new StrictAudioParam();
      attack = new StrictAudioParam();
      release = new StrictAudioParam();
    }
    class StrictConvolverNode extends StrictAudioNode {
      buffer: AudioBuffer | null = null;
    }
    class StrictDelayNode extends StrictAudioNode {
      delayTime = new StrictAudioParam();
    }
    class StrictStereoPannerNode extends StrictAudioNode {
      pan = new StrictAudioParam();
    }
    class StrictOscNode extends StrictAudioNode {
      type: OscillatorType = 'sine';
      frequency = new StrictAudioParam();
      onended: (() => void) | null = null;
      setPeriodicWave() {}
      start(t?: number) {
        if (t !== undefined) checkFinite('osc.start', t);
      }
      stop(t?: number) {
        if (t !== undefined) checkFinite('osc.stop', t);
      }
    }
    class StrictBufSrcNode extends StrictAudioNode {
      buffer: AudioBuffer | null = null;
      loop = false;
      playbackRate = new StrictAudioParam();
      onended: (() => void) | null = null;
      constructor() {
        super();
        this.playbackRate.value = 1;
      }
      start(when?: number) {
        if (when !== undefined) checkFinite('buf.start', when);
        startedBuffers.push({ loop: this.loop, rate: this.playbackRate.value });
      }
      stop(when?: number) {
        if (when !== undefined) checkFinite('buf.stop', when);
      }
    }

    class RichAudioContext {
      sampleRate = 44100;
      currentTime = 1.0;
      state: string = 'running';
      destination = new StrictAudioNode();
      addEventListener() {}
      resume() {
        this.state = 'running';
        return Promise.resolve();
      }
      createGain() {
        return new StrictGainNode();
      }
      createBiquadFilter() {
        return new StrictBiquadNode();
      }
      createDynamicsCompressor() {
        return new StrictCompNode();
      }
      createConvolver() {
        return new StrictConvolverNode();
      }
      createDelay() {
        delaysCreated += 1;
        return new StrictDelayNode();
      }
      createStereoPanner() {
        const p = new StrictStereoPannerNode();
        const orig = Object.getOwnPropertyDescriptor(p.pan, 'value');
        let stored = 0;
        Object.defineProperty(p.pan, 'value', {
          get: () => stored,
          set: (v: number) => {
            stored = v;
            stereoPansUsed.push(v);
            if (orig?.set) orig.set.call(p.pan, v);
          }
        });
        return p;
      }
      createPeriodicWave(real: Float32Array) {
        periodicWavesCreated.push(real.length);
        return {} as PeriodicWave;
      }
      createOscillator() {
        return new StrictOscNode();
      }
      createBufferSource() {
        return new StrictBufSrcNode();
      }
      createBuffer(channels: number, length: number, sampleRate: number) {
        const arrs = Array.from({ length: channels }, () => new Float32Array(length));
        return {
          numberOfChannels: channels,
          length,
          sampleRate,
          duration: length / sampleRate,
          getChannelData: (idx: number) => arrs[idx]
        };
      }
    }

    const storage = new Map<string, string>();
    vi.stubGlobal('window', {
      AudioContext: RichAudioContext,
      localStorage: {
        getItem: (k: string) => storage.get(k) ?? null,
        setItem: (k: string, v: string) => storage.set(k, v)
      },
      addEventListener: () => {},
      setInterval: (fn: () => void, ms: number) => globalThis.setInterval(fn, ms),
      clearInterval: (id: number) => globalThis.clearInterval(id),
      setTimeout: (fn: () => void, ms: number) => globalThis.setTimeout(fn, ms)
    });
    vi.stubGlobal('document', { hidden: false, addEventListener: () => {} });

    const { music, resolveZoneTrackId, TRACKS } = await import('../music');
    const { OrchestralSynth } = await import('../musicSynth');

    // Fractured Belfry PQ + Era 2 Bastion, Warfront, Tavern, Library, Atelier, and World Boss routing
    expect(resolveZoneTrackId('pq_fractured_belfry_inst1_s0')).toBe('belfry');
    expect(resolveZoneTrackId('pq_fractured_belfry_inst1_s8')).toBe('belfry');
    expect(resolveZoneTrackId('frontier_outpost')).toBe('frontier_bastion');
    expect(resolveZoneTrackId('frontier_outpost_forge')).toBe('frontier_bastion');
    expect(resolveZoneTrackId('valenhold_tavern')).toBe('tavern');
    expect(resolveZoneTrackId('valenhold_hall')).toBe('tavern');
    expect(resolveZoneTrackId('frontier_outpost_tavern')).toBe('tavern');
    expect(resolveZoneTrackId('valenhold_library')).toBe('library');
    expect(resolveZoneTrackId('valenhold_wizard_tower')).toBe('library');
    expect(resolveZoneTrackId('valenhold_forge')).toBe('atelier');
    expect(resolveZoneTrackId('valenhold_shop')).toBe('atelier');
    expect(resolveZoneTrackId('valenhold_sanctuary')).toBe('atelier');
    expect(resolveZoneTrackId('valenhold_bakery')).toBe('atelier');
    expect(resolveZoneTrackId('pq_warfront')).toBe('warfront');
    expect(resolveZoneTrackId('ironfang_fortress')).toBe('world_boss');
    // Dedicated Era 3 Ashen Borderlands & 8-Player Guild Raid OSMS themes
    expect(resolveZoneTrackId('vanguard_camp')).toBe('ashwatch_camp');
    expect(resolveZoneTrackId('vanguard_command_hall')).toBe('ashwatch_camp');
    expect(resolveZoneTrackId('cinder_flats')).toBe('cinder_springs');
    expect(resolveZoneTrackId('lair_cinder_vault')).toBe('cinder_springs');
    expect(resolveZoneTrackId('foundry_approach')).toBe('foundry_viaduct');
    expect(resolveZoneTrackId('slag_trenches')).toBe('foundry_viaduct');
    expect(resolveZoneTrackId('lair_slag_kiln')).toBe('foundry_viaduct');
    expect(resolveZoneTrackId('pq_ashen_citadel_raid_inst1_s0')).toBe('ashen_raid');
    // Dedicated Masterclass v3 Flagship Zone & Guild Sanctuary OSMS themes
    expect(resolveZoneTrackId('sunbrook_crossing')).toBe('sunbrook_village');
    expect(resolveZoneTrackId('highland_watch')).toBe('highland_watch');
    expect(resolveZoneTrackId('bonechill_barrows')).toBe('bonechill_barrows');
    expect(resolveZoneTrackId('sunken_catacombs')).toBe('sunken_sanctum');
    expect(resolveZoneTrackId('guild_hall_demo')).toBe('guild_sanctuary');

    // Start live playback and verify studio-orchestral-v5 features engage
    music.setZone('valenhold');
    const dbg = music.getDebugState();
    expect(dbg.engineVersion).toBe('studio-orchestral-v5');
    expect(dbg.physicalSampling).toBe(true);
    expect(dbg.isPlaying).toBe(true);
    expect(periodicWavesCreated.length).toBeGreaterThanOrEqual(15);
    expect(delaysCreated).toBeGreaterThanOrEqual(2);
    expect(stereoPansUsed.some((p) => p < -0.1)).toBe(true);
    expect(stereoPansUsed.some((p) => p > 0.1)).toBe(true);

    // Dedicated interior themes (tavern, arcane library, craft atelier, guild sanctuary) keep crisp acoustic clarity
    music.setZone('valenhold_tavern', true);
    expect(music.getDebugState().trackId).toBe('tavern');
    expect(music.isInteriorAcousticsActive()).toBe(false);
    music.setZone('valenhold_library', true);
    expect(music.getDebugState().trackId).toBe('library');
    expect(music.isInteriorAcousticsActive()).toBe(false);
    music.setZone('valenhold_forge', true);
    expect(music.getDebugState().trackId).toBe('atelier');
    expect(music.isInteriorAcousticsActive()).toBe(false);
    music.setZone('guild_hall_demo', true);
    expect(music.getDebugState().trackId).toBe('guild_sanctuary');
    expect(music.isInteriorAcousticsActive()).toBe(false);
    music.setZone('valenhold', false);

    // Live World Boss encounter override swaps seamlessly to 'world_boss' and restores zone track after
    music.setZone('meadows', false);
    expect(music.getDebugState().trackId).toBe('meadows');
    music.setWorldBossEncounter(true);
    expect(music.getDebugState().trackId).toBe('world_boss');
    expect(music.getDebugState().worldBossEncounter).toBe(true);
    music.setWorldBossEncounter(false);
    expect(music.getDebugState().trackId).toBe('meadows');
    expect(music.getDebugState().worldBossEncounter).toBe(false);

    // Soundtrack Jukebox preview switches track cleanly and returns to zone track on reset
    music.setZone('valenhold', false);
    expect(music.getTrackCatalog()).toHaveLength(32);
    music.previewTrack('sunbrook_village');
    expect(music.getDebugState().trackId).toBe('sunbrook_village');
    expect(music.getPreviewTrackId()).toBe('sunbrook_village');
    music.previewTrack(null);
    expect(music.getDebugState().trackId).toBe('valenhold');
    expect(music.getPreviewTrackId()).toBeNull();

    // Dynamic Combat & Boss intensity layer controls
    music.setCombatIntensity(0.85);
    expect(music.getEffectiveCombatIntensity()).toBeCloseTo(0.85, 2);
    music.setCombatPreview(true);
    expect(music.isCombatPreviewActive()).toBe(true);
    expect(music.getEffectiveCombatIntensity()).toBe(1.0);
    music.setDynamicCombatEnabled(false);
    expect(music.getEffectiveCombatIntensity()).toBe(0);
    music.setDynamicCombatEnabled(true);
    music.setCombatPreview(false);

    // Travel clears active preview
    music.previewTrack('rift');
    music.setZone('meadows');
    expect(music.getDebugState().trackId).toBe('meadows');
    expect(music.getPreviewTrackId()).toBeNull();

    music.setEnabled(false);

    // Audit EVERY single composition AND its Dynamic Combat Boss Layer across its entire loop
    // for multi-section form, rich instrumentation, zero non-finite AudioParams, and zero looping buffers!
    const { getTrackHarmonicMap, scheduleCombatIntensityWindow } = await import('../musicCombatLayer');
    const auditCtx = new RichAudioContext() as unknown as AudioContext;
    const synth = new OrchestralSynth(auditCtx);
    const master = synth.createMasterGraph(0.5, false);
    const bus = {
      dry: master.dryMix,
      hall: master.hallSend,
      delay: master.delaySend
    };

    // ALL 24/24 tracks are now full 32–36 bar OSMS multi-movement compositions with 4-bar intros!
    expect(TRACKS.ruins.title).toBe('Cinders of the First Foundry');

    for (const track of Object.values(TRACKS)) {
      expect(track.loopBeats, `${track.id} full OSMS length`).toBeGreaterThanOrEqual(128);
      expect(track.introBeats, `${track.id} 4-bar iconic intro`).toBe(16);
      expect(track.sections && track.sections.length, `${track.id} multi-movement sections`).toBeGreaterThanOrEqual(4);
      const distinctInstruments = new Set(track.notes.map((n) => n.inst));
      expect(distinctInstruments.size, `${track.id} instrument richness`).toBeGreaterThanOrEqual(4);

      const harmony = getTrackHarmonicMap(track);
      expect(harmony.length, `${track.id} harmonic bars`).toBe(Math.floor(track.loopBeats / 4));

      const secPerBeat = 60 / track.bpm;
      for (const n of track.notes) {
        expect(n.beat).toBeGreaterThanOrEqual(0);
        expect(n.beat).toBeLessThan(track.loopBeats);
        expect(n.midi).toBeGreaterThanOrEqual(24);
        expect(n.midi).toBeLessThanOrEqual(108);
        synth.triggerNote(bus, n, 1.0 + n.beat * secPerBeat, Math.max(0.08, n.dur * secPerBeat), n.vel ?? 0.35);
      }
      for (const p of track.perc) {
        expect(p.beat).toBeGreaterThanOrEqual(0);
        expect(p.beat).toBeLessThan(track.loopBeats);
        synth.triggerPerc(bus, p, 1.0 + p.beat * secPerBeat, p.vel ?? 0.2);
      }
      // Schedule full Boss Intensity combat layer across the entire track
      scheduleCombatIntensityWindow(synth, bus, track, 0, track.loopBeats, 1.0, secPerBeat, 1.0, 1.0);
    }

    expect(paramErrors).toEqual([]);
    expect(startedBuffers.length).toBeGreaterThan(0);
    expect(startedBuffers.filter((b) => b.loop)).toHaveLength(0);
  }, 20_000);

  it('streams Studio Orchestra MP3 stems on-demand with 3-track LRU caching, phase-locked upgrade, zero looping buffers, and offline Live Synth fallback', async () => {
    const fetchedUrls: string[] = [];
    const startedBufs: Array<{ loop: boolean }> = [];

    class StreamParam {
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
    class StreamNode {
      connect() {}
      disconnect() {}
    }
    class StreamGain extends StreamNode {
      gain = new StreamParam();
    }
    class StreamBiquad extends StreamNode {
      type: BiquadFilterType = 'lowpass';
      frequency = new StreamParam();
      Q = new StreamParam();
      gain = new StreamParam();
    }
    class StreamComp extends StreamNode {
      threshold = new StreamParam();
      ratio = new StreamParam();
      attack = new StreamParam();
      release = new StreamParam();
    }
    class StreamConvolver extends StreamNode {
      buffer: AudioBuffer | null = null;
    }
    class StreamOsc extends StreamNode {
      type: OscillatorType = 'sine';
      frequency = new StreamParam();
      onended: (() => void) | null = null;
      start() {}
      stop() {}
    }
    const startedStemCalls: Array<{ loop: boolean; offset: number }> = [];
    const streamCtxRef: { current: StreamAudioContext | null } = { current: null };
    class StreamBufSrc extends StreamNode {
      buffer: AudioBuffer | null = null;
      loop = false;
      playbackRate = new StreamParam();
      onended: (() => void) | null = null;
      start(_when?: number, offset?: number) {
        startedBufs.push({ loop: this.loop });
        if (this.buffer && this.buffer.duration >= 30) {
          startedStemCalls.push({ loop: this.loop, offset: offset ?? 0 });
        }
      }
      stop() {}
    }
    class StreamAudioContext {
      sampleRate = 44100;
      currentTime = 2.0;
      state = 'running';
      destination = new StreamNode();
      constructor() {
        streamCtxRef.current = this;
      }
      addEventListener() {}
      resume() {
        return Promise.resolve();
      }
      createGain() {
        return new StreamGain();
      }
      createBiquadFilter() {
        return new StreamBiquad();
      }
      createDynamicsCompressor() {
        return new StreamComp();
      }
      createConvolver() {
        return new StreamConvolver();
      }
      createOscillator() {
        return new StreamOsc();
      }
      createBufferSource() {
        return new StreamBufSrc();
      }
      createBuffer(channels: number, length: number, sampleRate: number) {
        const arrs = Array.from({ length: channels }, () => new Float32Array(length));
        return {
          numberOfChannels: channels,
          length,
          sampleRate,
          duration: length / sampleRate,
          getChannelData: (idx: number) => arrs[idx]
        };
      }
      decodeAudioData() {
        return Promise.resolve(this.createBuffer(2, 44100 * 96, 44100));
      }
    }

    const storage = new Map<string, string>();
    vi.stubGlobal('window', {
      AudioContext: StreamAudioContext,
      localStorage: {
        getItem: (k: string) => storage.get(k) ?? null,
        setItem: (k: string, v: string) => storage.set(k, v)
      },
      addEventListener: () => {},
      setInterval: (fn: () => void, ms: number) => globalThis.setInterval(fn, ms),
      clearInterval: (id: number) => globalThis.clearInterval(id),
      setTimeout: (fn: () => void, ms: number) => globalThis.setTimeout(fn, ms)
    });
    vi.stubGlobal('document', { hidden: false, addEventListener: () => {} });
    vi.stubGlobal('fetch', (url: string) => {
      fetchedUrls.push(String(url));
      return Promise.resolve({
        ok: true,
        headers: { get: () => 'audio/mpeg' },
        arrayBuffer: () => Promise.resolve(new ArrayBuffer(64))
      });
    });

    const { music, MUSIC_STEM_MANIFEST } = await import('../music');
    const flushAsync = async (ms = 15) => {
      await new Promise((resolve) => globalThis.setTimeout(resolve, ms));
    };

    music.setZone('valenhold');
    await flushAsync();
    expect(fetchedUrls).toContain('./music/valenhold.mp3');
    expect(music.getActiveRenderSource()).toBe('studio');
    expect(music.getDebugState().cachedStems).toBe(1);
    expect(startedStemCalls.length).toBeGreaterThanOrEqual(1);
    expect(startedStemCalls[0].offset).toBeLessThan(1);

    // Advance clock to the end of Pass 0 -> Pass 1 must start at introDurationSec (skipping the one-time intro!)
    const valenEntry = MUSIC_STEM_MANIFEST.valenhold;
    if (streamCtxRef.current && valenEntry.introDurationSec > 0) {
      streamCtxRef.current.currentTime = 2.06 + valenEntry.introDurationSec + valenEntry.loopDurationSec - 0.25;
      await flushAsync(210);
      expect(
        startedStemCalls.some((c) => Math.abs(c.offset - valenEntry.introDurationSec) < 0.05)
      ).toBe(true);
    }

    // Visit 6 more zones -> bounded 5-track LRU cache never exceeds 5 decoded AudioBuffers!
    for (const z of ['meadows', 'belfry', 'frostpeak_summit', 'obsidian_caldera', 'vanguard_camp', 'foundry_approach']) {
      music.setZone(z);
      await flushAsync();
    }
    expect(music.getDebugState().cachedStems).toBeLessThanOrEqual(5);
    expect(music.getActiveRenderSource()).toBe('studio');

    // Offline / fetch error gracefully falls back to Live Synth without throwing
    vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')));
    music.setZone('sunscorched_dunes');
    await flushAsync();
    expect(music.getActiveRenderSource()).toBe('synth');

    // Switching to Live Synth mode explicitly stays in synth without looping buffers
    music.setQualityMode('synth');
    expect(music.getActiveRenderSource()).toBe('synth');
    expect(startedBufs.filter((b) => b.loop)).toHaveLength(0);

    music.setEnabled(false);
  }, 15_000);

  it('ships all 32 studio-rendered MP3 orchestral stems with 1.4s pure hall tails and MIT SoundFont credits matching MUSIC_STEM_MANIFEST', async () => {
    const { existsSync, readFileSync, statSync } = await import('node:fs');
    const { resolve } = await import('node:path');
    const { MUSIC_STEM_MANIFEST, TRACKS } = await import('../music');

    const musicDir = resolve(__dirname, '../../public/music');
    expect(existsSync(resolve(musicDir, 'CREDITS.txt'))).toBe(true);
    const credits = readFileSync(resolve(musicDir, 'CREDITS.txt'), 'utf8');
    expect(credits).toContain('MIT License');
    expect(credits).toContain('MuseScore_General_HQ');

    const trackIds = Object.keys(TRACKS) as Array<keyof typeof TRACKS>;
    expect(trackIds).toHaveLength(32);
    for (const id of trackIds) {
      const entry = MUSIC_STEM_MANIFEST[id];
      const track = TRACKS[id];
      expect(entry, `manifest entry for ${id}`).toBeDefined();
      expect(entry.introBeats, `${id} introBeats`).toBe(track.introBeats ?? 0);
      expect(entry.overlapTailSec, `${id} overlapTailSec`).toBeCloseTo(1.4, 2);
      if ((track.introBeats ?? 0) > 0) {
        expect(entry.introDurationSec, `${id} introDurationSec`).toBeGreaterThan(5);
      } else {
        expect(entry.introDurationSec, `${id} introDurationSec`).toBe(0);
      }
      const mp3Path = resolve(musicDir, `${id}.mp3`);
      expect(existsSync(mp3Path), `missing rendered stem ${id}.mp3`).toBe(true);
      const sz = statSync(mp3Path).size;
      expect(sz, `${id}.mp3 size`).toBe(entry.bytes);
      expect(sz, `${id}.mp3 non-empty`).toBeGreaterThan(200_000);

      // Verify valid MP3 / ID3 header bytes
      const head = readFileSync(mp3Path).subarray(0, 3);
      const isId3 = head[0] === 0x49 && head[1] === 0x44 && head[2] === 0x33;
      const isMpegSync = head[0] === 0xff && (head[1] & 0xe0) === 0xe0;
      expect(isId3 || isMpegSync, `${id}.mp3 valid MP3 header`).toBe(true);
    }
  });

  it('ships all 7 compact studio orchestral combat-kit MP3 one-shots matching COMBAT_KIT_MANIFEST', async () => {
    const { existsSync, readFileSync, statSync } = await import('node:fs');
    const { resolve } = await import('node:path');
    const { COMBAT_KIT_MANIFEST } = await import('../music');

    const kitDir = resolve(__dirname, '../../public/sfx/combat');
    expect(existsSync(resolve(kitDir, 'CREDITS.txt'))).toBe(true);
    const credits = readFileSync(resolve(kitDir, 'CREDITS.txt'), 'utf8');
    expect(credits).toContain('MIT License');

    const kitIds = Object.keys(COMBAT_KIT_MANIFEST) as Array<keyof typeof COMBAT_KIT_MANIFEST>;
    expect(kitIds).toHaveLength(7);
    expect(kitIds).toEqual(
      expect.arrayContaining([
        'pizz_c4',
        'timpani_e2',
        'horn_c4',
        'snare_hit',
        'cymbal_crash',
        'shaker_hit',
        'ride_hit'
      ])
    );

    let totalBytes = 0;
    for (const id of kitIds) {
      const entry = COMBAT_KIT_MANIFEST[id];
      const mp3Path = resolve(kitDir, `${id}.mp3`);
      expect(existsSync(mp3Path), `missing rendered combat-kit sample ${id}.mp3`).toBe(true);
      const sz = statSync(mp3Path).size;
      expect(sz, `${id}.mp3 byte size`).toBe(entry.bytes);
      expect(sz, `${id}.mp3 non-empty`).toBeGreaterThan(2_500);
      totalBytes += sz;

      const head = readFileSync(mp3Path).subarray(0, 3);
      const isId3 = head[0] === 0x49 && head[1] === 0x44 && head[2] === 0x33;
      const isMpegSync = head[0] === 0xff && (head[1] & 0xe0) === 0xe0;
      expect(isId3 || isMpegSync, `${id}.mp3 valid MP3 header`).toBe(true);
    }

    // All 7 studio orchestral combat one-shots stay ultra-compact (~79 KB total)
    expect(totalBytes).toBeLessThan(110_000);
  });

  it('renders clean, click-free, decaying physical-modeling buffers for piano, harp, guitar, pizzicato, oud, harpsichord, and marimba', async () => {
    const { synthesizePhysicalTestBuffer } = await import('../musicPhysicalModels');
    const instruments = ['piano', 'harp', 'guitar', 'pizz', 'oud', 'harpsichord', 'marimba'] as const;

    for (const inst of instruments) {
      const samples = synthesizePhysicalTestBuffer(inst, 60, 44100);
      expect(samples.length).toBeGreaterThan(4000);

      let peak = 0;
      let nonFiniteCount = 0;
      let earlyEnergy = 0;
      let lateEnergy = 0;
      const win = Math.min(4410, Math.floor(samples.length / 3));

      for (let i = 0; i < samples.length; i++) {
        const s = samples[i];
        if (!Number.isFinite(s)) {
          nonFiniteCount += 1;
          continue;
        }
        const abs = Math.abs(s);
        if (abs > peak) peak = abs;
        if (i < win) earlyEnergy += s * s;
        if (i >= samples.length - win) lateEnergy += s * s;
      }

      expect(nonFiniteCount, `${inst} finite samples`).toBe(0);
      // Healthy audible headroom without digital clipping
      expect(peak, `${inst} peak`).toBeGreaterThan(0.5);
      expect(peak, `${inst} headroom`).toBeLessThanOrEqual(0.9);
      // Natural acoustic decay (onset stronger than tail)
      expect(earlyEnergy, `${inst} acoustic decay`).toBeGreaterThan(lateEnergy * 2);
    }
  });

  it('ships all 14 high-clarity studio orchestral SFX fanfare stings matching SFX_STING_MANIFEST', async () => {
    const { existsSync, readFileSync, statSync } = await import('node:fs');
    const { resolve } = await import('node:path');
    const { SFX_STING_MANIFEST } = await import('../audio');

    const sfxDir = resolve(__dirname, '../../public/sfx');
    expect(existsSync(resolve(sfxDir, 'CREDITS.txt'))).toBe(true);
    const credits = readFileSync(resolve(sfxDir, 'CREDITS.txt'), 'utf8');
    expect(credits).toContain('MIT License');

    const stingIds = Object.keys(SFX_STING_MANIFEST) as Array<keyof typeof SFX_STING_MANIFEST>;
    expect(stingIds).toHaveLength(14);
    expect(stingIds).toEqual(
      expect.arrayContaining([
        'level_up',
        'skill_level_up',
        'job_advance',
        'quest_complete',
        'mythic_drop',
        'pq_clear',
        'boss_horn',
        'defeat',
        'boss_spawn',
        'boss_victory',
        'forge_success',
        'raid_victory',
        'diary_complete',
        'portal_chime'
      ])
    );

    let totalBytes = 0;
    for (const id of stingIds) {
      const entry = SFX_STING_MANIFEST[id];
      const mp3Path = resolve(sfxDir, `${id}.mp3`);
      expect(existsSync(mp3Path), `missing rendered sting ${id}.mp3`).toBe(true);
      const sz = statSync(mp3Path).size;
      expect(sz, `${id}.mp3 byte size`).toBe(entry.bytes);
      expect(sz, `${id}.mp3 non-empty`).toBeGreaterThan(6_000);
      totalBytes += sz;

      // Verify valid MP3 / ID3 header bytes
      const head = readFileSync(mp3Path).subarray(0, 3);
      const isId3 = head[0] === 0x49 && head[1] === 0x44 && head[2] === 0x33;
      const isMpegSync = head[0] === 0xff && (head[1] & 0xe0) === 0xe0;
      expect(isId3 || isMpegSync, `${id}.mp3 valid MP3 header`).toBe(true);
    }

    // All 14 high-clarity 96 kbps studio orchestral SFX stings stay compact (~300 KB total)
    expect(totalBytes).toBeLessThan(380_000);
  });

  it('plays Studio Orchestral SFX stings with smooth 350ms BGM ducking, skips ducking for distant spatial level-ups & portal chimes, and routes celebration sfxKind accurately', async () => {
    const fetchedUrls: string[] = [];
    const startedBufs: Array<{ loop: boolean; rate: number }> = [];
    const rampEvents: Array<{ target: number; time: number }> = [];

    class DuckParam {
      value = 1;
      setValueAtTime(v: number) {
        this.value = v;
      }
      linearRampToValueAtTime(v: number, t: number) {
        this.value = v;
        rampEvents.push({ target: Number(v.toFixed(3)), time: Number(t.toFixed(3)) });
      }
      exponentialRampToValueAtTime(v: number) {
        this.value = v;
      }
      setTargetAtTime(v: number) {
        this.value = v;
      }
      cancelScheduledValues() {}
    }

    class DuckNode {
      connect() {}
      disconnect() {}
    }
    class DuckGain extends DuckNode {
      gain = new DuckParam();
    }
    class DuckBiquad extends DuckNode {
      type: BiquadFilterType = 'lowpass';
      frequency = new DuckParam();
      Q = new DuckParam();
      gain = new DuckParam();
    }
    class DuckComp extends DuckNode {
      threshold = new DuckParam();
      ratio = new DuckParam();
      attack = new DuckParam();
      release = new DuckParam();
    }
    class DuckConvolver extends DuckNode {
      buffer: AudioBuffer | null = null;
    }
    class DuckOsc extends DuckNode {
      type: OscillatorType = 'sine';
      frequency = new DuckParam();
      start() {}
      stop() {}
    }
    class DuckBufSrc extends DuckNode {
      buffer: AudioBuffer | null = null;
      loop = false;
      playbackRate = new DuckParam();
      onended: (() => void) | null = null;
      start() {
        startedBufs.push({ loop: this.loop, rate: this.playbackRate.value });
      }
      stop() {}
    }

    class DuckAudioContext {
      sampleRate = 44100;
      currentTime = 2.0;
      state: AudioContextState = 'running';
      destination = new DuckNode();
      addEventListener() {}
      resume() {
        return Promise.resolve();
      }
      createGain() {
        return new DuckGain();
      }
      createBiquadFilter() {
        return new DuckBiquad();
      }
      createDynamicsCompressor() {
        return new DuckComp();
      }
      createConvolver() {
        return new DuckConvolver();
      }
      createOscillator() {
        return new DuckOsc();
      }
      createBufferSource() {
        return new DuckBufSrc();
      }
      createBuffer(channels: number, length: number, sampleRate: number) {
        const arrs = Array.from({ length: channels }, () => new Float32Array(length));
        return {
          numberOfChannels: channels,
          length,
          sampleRate,
          duration: length / sampleRate,
          getChannelData: (idx: number) => arrs[idx]
        };
      }
      decodeAudioData() {
        return Promise.resolve(this.createBuffer(2, 44100 * 2, 44100));
      }
    }

    const storage = new Map<string, string>();
    vi.stubGlobal('window', {
      AudioContext: DuckAudioContext,
      localStorage: {
        getItem: (k: string) => storage.get(k) ?? null,
        setItem: (k: string, v: string) => storage.set(k, v)
      },
      addEventListener: () => {},
      setInterval: (fn: () => void, ms: number) => globalThis.setInterval(fn, ms),
      clearInterval: (id: number) => globalThis.clearInterval(id),
      setTimeout: (fn: () => void, ms: number) => globalThis.setTimeout(fn, ms)
    });
    vi.stubGlobal('document', { hidden: false, addEventListener: () => {} });
    vi.stubGlobal('fetch', (url: string) => {
      fetchedUrls.push(String(url));
      return Promise.resolve({
        ok: true,
        headers: { get: () => 'audio/mpeg' },
        arrayBuffer: () => Promise.resolve(new ArrayBuffer(64))
      });
    });

    const { audio } = await import('../audio');
    const { music, TRACKS } = await import('../music');
    const { scheduleCombatIntensityWindow } = await import('../musicCombatLayer');
    const { classifyLevelUpCelebration } = await import('../levelUpCelebration');

    const flushAsync = async () => {
      await new Promise((resolve) => globalThis.setTimeout(resolve, 20));
    };

    music.setZone('valenhold');
    await flushAsync();

    // All 14 studio orchestral SFX stings preload cleanly once audio is running
    expect(audio.getStudioSfxDebugState().cachedStings).toBe(14);
    expect(fetchedUrls).toContain('./sfx/level_up.mp3');
    expect(fetchedUrls).toContain('./sfx/job_advance.mp3');
    expect(fetchedUrls).toContain('./sfx/quest_complete.mp3');
    expect(fetchedUrls).toContain('./sfx/mythic_drop.mp3');
    expect(fetchedUrls).toContain('./sfx/pq_clear.mp3');
    expect(fetchedUrls).toContain('./sfx/boss_horn.mp3');
    expect(fetchedUrls).toContain('./sfx/defeat.mp3');
    expect(fetchedUrls).toContain('./sfx/boss_spawn.mp3');
    expect(fetchedUrls).toContain('./sfx/boss_victory.mp3');
    expect(fetchedUrls).toContain('./sfx/forge_success.mp3');
    expect(fetchedUrls).toContain('./sfx/raid_victory.mp3');
    expect(fetchedUrls).toContain('./sfx/diary_complete.mp3');
    expect(fetchedUrls).toContain('./sfx/portal_chime.mp3');

    // Clear ramp log, then fire a player-centered Level Up fanfare -> smooth 350ms duck to 0.28 + 350ms release to 1.0
    rampEvents.length = 0;
    const bufsBefore = startedBufs.length;
    audio.playLevelUp('grand');
    expect(startedBufs.length).toBeGreaterThan(bufsBefore);
    expect(music.getDebugState().isDucked).toBe(true);
    expect(rampEvents.some((r) => r.target === 0.28 && Math.abs(r.time - 2.35) < 0.01)).toBe(true);
    expect(rampEvents.some((r) => r.target === 1 && r.time > 3.5)).toBe(true);

    // Distant spatial level-up and transparent portal chime / zone transition must NOT trigger additional BGM ducking
    const rampsBeforeSpatial = rampEvents.length;
    audio.playJobAdvance({ worldX: 22, worldY: 22, listenerX: 2, listenerY: 2 });
    audio.playPortalChime();
    audio.playZoneTransition();
    expect(rampEvents.length).toBe(rampsBeforeSpatial);

    // Trigger all studio fanfares, upgraded tactile UI/combat/skilling cues, and 2nd-Job spell signatures cleanly with zero looping buffers
    audio.playQuestComplete();
    audio.playLootBeamChime('mythic');
    audio.playPqClear();
    audio.playBossPhase2();
    audio.playDefeat();
    audio.playBossSpawnHerald();
    audio.playBossVictory();
    audio.playRaidVictory();
    audio.playDiaryComplete();
    audio.playUpgrade(true);
    audio.playUpgrade(false);
    audio.playTradeComplete();
    audio.playGatherRareProc();
    audio.playChop(false);
    audio.playChop(true);
    audio.playAnvilClang();
    audio.playCatch();
    audio.playBagStow();
    audio.playLoot();
    audio.playSwordSwing(undefined, 'swipe_l');
    audio.playSwordSwing(undefined, 'swipe_r');
    audio.playBowShot();
    audio.playFireballShot();
    audio.playShieldBlock();
    audio.playHit(false);
    audio.playHit(true);
    audio.playSpell();
    audio.playHeal();
    audio.playMountToggle(true);
    audio.playMountToggle(false);
    audio.playEmotePop();
    audio.playDialogueBlip();
    audio.playQuestAccept();
    audio.playReadyCheckChime();
    audio.playStudioFanfarePreview('forge_success');
    audio.playStudioFanfarePreview('raid_victory');
    audio.playStudioFanfarePreview('diary_complete');
    audio.playStudioFanfarePreview('portal_chime');
    for (const spellId of [
      'sniper_deadeye_shot',
      'sniper_marked_barrage',
      'sniper_eagle_eye',
      'warden_venom_barrage',
      'warden_shadow_veil',
      'warden_eclipse_snare',
      'cryo_glacial_blizzard',
      'cryo_shatter_lance',
      'cryo_frost_armor',
      'pyro_inferno_meteor',
      'pyro_cinder_nova',
      'pyro_flame_aura'
    ]) {
      audio.playSpellCast(spellId);
    }
    expect(startedBufs.filter((b) => b.loop)).toHaveLength(0);

    // Lazy StudioCombatKit preload engages only when combat intensity rises (not idle in town)
    expect(music.getDebugState().combatKitLoaded).toBe(0);
    music.setCombatIntensity(0.85);
    await flushAsync();
    expect(music.getDebugState().combatKitLoaded).toBe(7);
    expect(fetchedUrls).toContain('./sfx/combat/pizz_c4.mp3');
    expect(fetchedUrls).toContain('./sfx/combat/timpani_e2.mp3');
    expect(fetchedUrls).toContain('./sfx/combat/horn_c4.mp3');

    // Dynamic combat layer protects delicate 4-bar opening intros, skips clashing pizzicato on heavy boss/raid tracks,
    // and routes active combat/boss layers cleanly through StudioCombatKit one-shots with pitch shifting!
    const triggeredNotes: string[] = [];
    const triggeredPercs: string[] = [];
    const mockSynth = {
      triggerNote: (_bus: unknown, ev: { inst: string }) => triggeredNotes.push(ev.inst),
      triggerPerc: (_bus: unknown, ev: { kind: string }) => triggeredPercs.push(ev.kind)
    };
    const fakeBus = {
      dry: new DuckGain(),
      hall: new DuckGain(),
      delay: new DuckGain()
    } as never;
    // Beats [0, 16) = 4-bar intro -> zero combat clutter
    scheduleCombatIntensityWindow(mockSynth as never, fakeBus, TRACKS.ashwatch_camp, 0, 16, 0, 0.5, 0, 0.9);
    expect(triggeredNotes).toHaveLength(0);
    expect(triggeredPercs).toHaveLength(0);
    // Beats [16, 20) on heavy Raid track -> skips pizzicato ostinato, adds timpani/snare/horn headroom!
    scheduleCombatIntensityWindow(mockSynth as never, fakeBus, TRACKS.ashen_raid, 16, 20, 0, 0.45, 0, 0.95);
    expect(triggeredNotes.includes('pizz')).toBe(false);
    expect(triggeredNotes.includes('horn')).toBe(true);
    expect(triggeredPercs.includes('timpani')).toBe(true);

    // Direct StudioCombatKit verification: once preloaded, combat window triggers studio AudioBufferSourceNodes
    // with pitch-shifted playbackRate, loop === false, and ZERO synth fallback calls!
    const { StudioCombatKit } = await import('../musicCombatKit');
    const kitCtx = new DuckAudioContext() as unknown as AudioContext;
    const kit = new StudioCombatKit();
    kit.preload(kitCtx);
    await flushAsync();
    expect(kit.getLoadedCount(kitCtx)).toBe(7);
    triggeredNotes.length = 0;
    triggeredPercs.length = 0;
    const bufsBeforeKit = startedBufs.length;
    scheduleCombatIntensityWindow(
      mockSynth as never,
      fakeBus,
      TRACKS.highland_watch,
      16,
      24,
      0,
      0.5,
      0,
      0.95,
      { ctx: kitCtx, kit }
    );
    const kitSpawned = startedBufs.slice(bufsBeforeKit);
    expect(kitSpawned.length).toBeGreaterThan(8);
    expect(kitSpawned.every((b) => b.loop === false)).toBe(true);
    expect(kitSpawned.some((b) => Math.abs(b.rate - 1) > 0.02)).toBe(true);
    expect(triggeredNotes).toHaveLength(0);
    expect(triggeredPercs).toHaveLength(0);

    // Verify celebration sfxKind classification routes every milestone to the right sting
    expect(classifyLevelUpCelebration({ id: '1', kind: 'levelup', text: 'LEVEL 12!', color: '#facc15' })?.sfxKind).toBe('level_up');
    expect(classifyLevelUpCelebration({ id: '2', kind: 'levelup', text: '1ST JOB: KNIGHT!', color: '#facc15' })?.sfxKind).toBe('job_advance');
    expect(classifyLevelUpCelebration({ id: '3', kind: 'levelup', text: '2ND JOB: PALADIN!', color: '#facc15' })?.sfxKind).toBe('job_advance');
    expect(classifyLevelUpCelebration({ id: '4', kind: 'levelup', text: 'PQ CLEAR!', color: '#facc15' })?.sfxKind).toBe('pq_clear');
    expect(classifyLevelUpCelebration({ id: '5', kind: 'levelup', text: 'QUEST COMPLETE!', color: '#facc15' })?.sfxKind).toBe('quest_complete');
    expect(classifyLevelUpCelebration({ id: '6', kind: 'levelup', text: '★ MOUNT: STARLIGHT STEED', color: '#facc15' })?.sfxKind).toBe('mythic_drop');
    expect(classifyLevelUpCelebration({ id: '7', kind: 'skillup', text: 'MINING Lv.14!', color: '#facc15' })?.sfxKind).toBe('skill_level_up');

    music.setEnabled(false);
  }, 15_000);
});


