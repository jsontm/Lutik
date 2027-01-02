import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildCharacterSlotSummary,
  createItemInstance,
  createNewPlayer,
  type CharacterSlotSummary
} from '@lutik/shared';
import {
  computeAdaptiveStageHeight,
  computeFallbackSlotStats,
  getHeroFlourishPose,
  getHeroIdlePose,
  getStageBiomeMood,
  resolveStageSelectionAfterRosterChange,
  STAGE_LOGICAL_HEIGHT,
  STAGE_MAX_LOGICAL_HEIGHT,
  STAGE_MIN_LOGICAL_HEIGHT,
  stepSlotSelection
} from '../ui/lobbyCharacterStage';

function installSimpleWebAudio() {
  const startedBuffers: Array<{ loop: boolean }> = [];
  let oscillatorsStarted = 0;

  class MockParam {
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

  class MockNode {
    connect() {}
    disconnect() {}
  }

  class MockGain extends MockNode {
    gain = new MockParam();
  }

  class MockBiquad extends MockNode {
    type: BiquadFilterType = 'lowpass';
    frequency = new MockParam();
    Q = new MockParam();
    gain = new MockParam();
  }

  class MockOsc extends MockNode {
    type: OscillatorType = 'sine';
    frequency = new MockParam();
    start() {
      oscillatorsStarted += 1;
    }
    stop() {}
  }

  class MockBufSrc extends MockNode {
    buffer: AudioBuffer | null = null;
    loop = false;
    playbackRate = new MockParam();
    start() {
      startedBuffers.push({ loop: this.loop });
    }
    stop() {}
  }

  class MockAudioContext {
    sampleRate = 44100;
    currentTime = 1.0;
    state = 'running';
    destination = new MockNode();
    addEventListener() {}
    resume() {
      return Promise.resolve();
    }
    createGain() {
      return new MockGain();
    }
    createBiquadFilter() {
      return new MockBiquad();
    }
    createOscillator() {
      return new MockOsc();
    }
    createBufferSource() {
      return new MockBufSrc();
    }
    createBuffer(channels: number, length: number, sampleRate: number) {
      const chs = Array.from({ length: channels }, () => new Float32Array(length));
      return {
        numberOfChannels: channels,
        length,
        sampleRate,
        duration: length / sampleRate,
        getChannelData: (idx: number) => chs[idx]
      };
    }
  }

  vi.stubGlobal('window', {
    AudioContext: MockAudioContext,
    localStorage: {
      getItem: () => null,
      setItem: () => {}
    },
    addEventListener: () => {}
  });
  vi.stubGlobal('document', { hidden: false, addEventListener: () => {} });

  return {
    startedBuffers,
    getOscillatorsStarted: () => oscillatorsStarted
  };
}

describe('OSMS UI & Menu SFX Suite + MapleStory-Style Character Select Stage', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('plays crisp non-looping menu open/close, tab switch, button click, character select, and enter-world SFX', async () => {
    const env = installSimpleWebAudio();
    const { audio } = await import('../audio');

    const oscBefore = env.getOscillatorsStarted();
    audio.playMenuOpen('window');
    audio.playMenuOpen('dock');
    audio.playMenuOpen('map');
    audio.playMenuClose('window');
    audio.playMenuClose('dock');
    audio.playUiTab();
    audio.playUiClick('soft');
    audio.playUiClick('confirm');
    audio.playUiClick('cancel');
    audio.playCharSelect(0);
    audio.playCharSelect(2);
    audio.playEnterWorld();

    expect(env.getOscillatorsStarted()).toBeGreaterThan(oscBefore + 12);
    expect(env.startedBuffers.length).toBeGreaterThan(0);
    expect(env.startedBuffers.every((b) => b.loop === false)).toBe(true);
  });

  it('builds rich CharacterSlotSummary snapshots with derived combat stats, cosmetics, full gear, title, guild, and pet', () => {
    const hero = createNewPlayer('Aldric', 'knight', { skipTutorial: true });
    hero.level = 24;
    hero.jobTier = 1;
    hero.gold = 4850;
    hero.guildTag = 'SUN';
    hero.guildName = 'Sunspire Guard';
    hero.activePetId = 'valen_pup';
    hero.cosmetics = { hairStyle: 'spiky', hairColor: '#d4a353', titleId: 'valenhold_hero' };
    const blade = createItemInstance('ironbark_stick', { id: 'w1', rarity: 'rare', upgradeLevel: 6 });
    hero.equipment.weapon = blade;
    hero.equipment.armor = createItemInstance('warden_plate', { id: 'a1', rarity: 'uncommon' });
    hero.equipment.cape = createItemInstance('traveler_cloak', { id: 'c1', rarity: 'common' });

    const summary = buildCharacterSlotSummary(hero, 1, 1_700_000_000_000);
    expect(summary.slotIndex).toBe(1);
    expect(summary.name).toBe('Aldric');
    expect(summary.weaponUpgrade).toBe(6);
    expect(summary.equipped?.weapon).toBe('ironbark_stick');
    expect(summary.equipped?.cape).toBe('traveler_cloak');
    expect(summary.equippedNames?.weapon).toContain('+6');
    expect(summary.cosmetics?.hairStyle).toBe('spiky');
    expect(summary.activePetId).toBe('valen_pup');
    expect(summary.guildTag).toBe('SUN');
    expect(summary.stats).toBeDefined();
    expect(summary.stats!.maxHp).toBeGreaterThan(150);
    expect(summary.stats!.attackPower).toBeGreaterThan(20);
    expect(summary.stats!.powerLevel).toBeGreaterThan(100);
    expect(summary.stats!.totalSkillLevel).toBeGreaterThanOrEqual(10);
  });

  it('selects most recently played hero by default, toggles smoothly across characters/slots, and resolves biome moods & flourish poses', () => {
    const mk = (slotIndex: number, name: string, classId: 'knight' | 'wizard' | 'ranger', updatedAt: number): CharacterSlotSummary => ({
      id: `c_${slotIndex}`,
      slotIndex,
      name,
      classId,
      jobTier: 1,
      subClass: null,
      level: 15 + slotIndex * 5,
      zoneId: 'valenhold',
      zoneName: 'Valenhold Haven',
      gold: 500,
      weaponUpgrade: 3,
      updatedAt
    });

    const roster = [mk(0, 'Aldric', 'knight', 100), mk(2, 'Lyra', 'wizard', 500), mk(4, 'Kael', 'ranger', 300)];

    // Defaults to most recently played character (slot 2)
    expect(resolveStageSelectionAfterRosterChange(roster, 5, null)).toBe(2);
    // Preserves explicit selection (occupied OR empty slot so players can create a hero there)
    expect(resolveStageSelectionAfterRosterChange(roster, 5, 4)).toBe(4);
    expect(resolveStageSelectionAfterRosterChange(roster, 5, 1)).toBe(1);
    // Out-of-range previous slot snaps back to most recently played hero
    expect(resolveStageSelectionAfterRosterChange(roster, 5, 9)).toBe(2);
    // Empty roster selects slot 0
    expect(resolveStageSelectionAfterRosterChange([], 5, null)).toBe(0);

    // Occupied-only toggling hops cleanly 2 -> 4 -> 0 -> 2 and backwards 2 -> 0 -> 4
    expect(stepSlotSelection(2, 1, 5, roster, true)).toBe(4);
    expect(stepSlotSelection(4, 1, 5, roster, true)).toBe(0);
    expect(stepSlotSelection(2, -1, 5, roster, true)).toBe(0);
    expect(stepSlotSelection(0, -1, 5, roster, true)).toBe(4);

    // Fallback stats estimator handles summaries without precomputed server stats
    const est = computeFallbackSlotStats(roster[1]);
    expect(est.maxHp).toBeGreaterThan(0);
    expect(est.magicPower).toBeGreaterThan(0);
    expect(est.powerLevel).toBeGreaterThan(50);

    // Biome moods & class flourish poses
    expect(getStageBiomeMood('valenhold')).toBe('dawn');
    expect(getStageBiomeMood('whisperwood')).toBe('forest');
    expect(getStageBiomeMood('frostpeak_summit')).toBe('frost');
    expect(getStageBiomeMood('vanguard_camp')).toBe('ashen');
    expect(getStageBiomeMood('sunken_catacombs')).toBe('twilight');
    expect(getStageBiomeMood('cinder_flats')).toBe('ashen');
    expect(getStageBiomeMood('sunscorched_dunes')).toBe('desert');

    expect(getHeroFlourishPose({ classId: 'wizard', jobTier: 1, subClass: null }, 0.5)).toBe('mage_burst_cast');
    expect(getHeroFlourishPose({ classId: 'ranger', jobTier: 1, subClass: null }, 0.3)).toBe('bow_draw');
    expect(getHeroFlourishPose({ classId: 'knight', jobTier: 2, subClass: 'paladin' }, 0.6)).toBe('sanctuary_wings');
    expect(getHeroIdlePose({ classId: 'wizard' }, 0, 0)).toBe('float0');

    // Adaptive stage height keeps all 5 pedestals unclipped horizontally while expanding sky on taller viewports
    expect(computeAdaptiveStageHeight(0, 300)).toBe(STAGE_LOGICAL_HEIGHT);
    expect(computeAdaptiveStageHeight(620, 336)).toBe(336);
    expect(computeAdaptiveStageHeight(492, 312)).toBe(393); // iPhone 15/16 Pro landscape stage box
    expect(computeAdaptiveStageHeight(360, 300)).toBe(STAGE_MAX_LOGICAL_HEIGHT); // Clamped on narrow/tall box
    expect(computeAdaptiveStageHeight(800, 300)).toBe(STAGE_MIN_LOGICAL_HEIGHT); // Clamped on ultrawide box
  });

  it('renders custom 16x16 pixel-art icons for Enter Realm, Delete, Stage Arrows, Music, and Create Hero without stock emojis', async () => {
    const { readFileSync } = await import('node:fs');
    const { resolve } = await import('node:path');

    let drawnRects = 0;
    const makeMockCanvas = () => {
      const data = new Uint8ClampedArray(16 * 16 * 4);
      const ctx = {
        fillStyle: '#000',
        imageSmoothingEnabled: false,
        fillRect(x: number, y: number, w: number, h: number) {
          drawnRects += 1;
          for (let py = Math.max(0, Math.floor(y)); py < Math.min(16, Math.ceil(y + h)); py++) {
            for (let px = Math.max(0, Math.floor(x)); px < Math.min(16, Math.ceil(x + w)); px++) {
              data[(py * 16 + px) * 4 + 3] = 255;
            }
          }
        },
        drawImage() {},
        getImageData: () => ({ data }),
        putImageData() {}
      };
      return {
        width: 16,
        height: 16,
        getContext: () => ctx,
        toDataURL: () => 'data:image/png;base64,MOCK'
      };
    };

    vi.stubGlobal('document', { createElement: () => makeMockCanvas() });
    const { getPixelIconCanvas, pixelIconHtml } = await import('../ui/pixelIcons');
    const keys = ['play_crest', 'delete_cross', 'arrow_left', 'arrow_right', 'music_note', 'plus_crest'] as const;

    for (const key of keys) {
      const before = drawnRects;
      const canvas = getPixelIconCanvas(key);
      expect(canvas.width).toBe(16);
      expect(canvas.height).toBe(16);
      expect(drawnRects).toBeGreaterThan(before);
      expect(pixelIconHtml(key, 'px-icon-sm')).toContain('data:image/png;base64,MOCK');
    }

    const indexHtml = readFileSync(resolve(__dirname, '../../index.html'), 'utf8');
    const mainTs = readFileSync(resolve(__dirname, '../main.ts'), 'utf8');
    expect(mainTs).not.toContain('🗑');
    expect(mainTs).not.toContain('▶ Enter Realm');
    expect(indexHtml).toContain('data-px-icon="arrow_left"');
    expect(indexHtml).toContain('data-px-icon="arrow_right"');
    expect(indexHtml).toContain('data-px-icon="music_note"');
    expect(indexHtml).toContain('id="delete-char-backdrop"');
  });
});
