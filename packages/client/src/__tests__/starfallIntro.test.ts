import { afterEach, describe, expect, it, vi } from 'vitest';
import { NPC_CHARACTER_SCRIPTS, type PlayerState } from '@lutik/shared';
import { buildStarfallIntroBeat, StarfallIntroOverlay, type StarfallIntroElements } from '../starfallIntro';
import { renderNpcSprite48 } from '../sprites';

interface FakeElement {
  tagName: string;
  hidden: boolean;
  textContent: string;
  className: string;
  type?: string;
  dataset: Record<string, string>;
  style: Record<string, string>;
  width: number;
  height: number;
  children: FakeElement[];
  classList: {
    add: (...names: string[]) => void;
    remove: (...names: string[]) => void;
    toggle: (name: string, force?: boolean) => boolean;
    contains: (name: string) => boolean;
  };
  addEventListener: (event: string, fn: (ev: unknown) => void) => void;
  dispatch: (event: string, ev?: Record<string, unknown>) => void;
  querySelector: (selector: string) => FakeElement | null;
  replaceChildren: () => void;
  append: (...nodes: FakeElement[]) => void;
  appendChild: (node: FakeElement) => FakeElement;
  getContext: () => Record<string, unknown>;
}

function makeFakeElement(tagName = 'div', childMap: Record<string, FakeElement> = {}): FakeElement {
  const classes = new Set<string>();
  const listeners = new Map<string, Array<(ev: unknown) => void>>();
  const gradientStub = { addColorStop: () => undefined };
  const ctxStub: Record<string, unknown> = {
    imageSmoothingEnabled: true,
    fillStyle: '',
    strokeStyle: '',
    clearRect: () => undefined,
    fillRect: () => undefined,
    drawImage: () => undefined,
    save: () => undefined,
    restore: () => undefined,
    translate: () => undefined,
    createLinearGradient: () => gradientStub,
    createRadialGradient: () => gradientStub
  };

  const el: FakeElement = {
    tagName,
    hidden: false,
    textContent: '',
    className: '',
    dataset: {},
    style: {},
    width: 384,
    height: 180,
    children: [],
    classList: {
      add: (...names: string[]) => names.forEach((n) => classes.add(n)),
      remove: (...names: string[]) => names.forEach((n) => classes.delete(n)),
      toggle: (name: string, force?: boolean) => {
        const next = force ?? !classes.has(name);
        if (next) classes.add(name);
        else classes.delete(name);
        return next;
      },
      contains: (name: string) => classes.has(name)
    },
    addEventListener: (event: string, fn: (ev: unknown) => void) => {
      const list = listeners.get(event) ?? [];
      list.push(fn);
      listeners.set(event, list);
    },
    dispatch: (event: string, ev: Record<string, unknown> = {}) => {
      const payload = { stopPropagation: () => undefined, preventDefault: () => undefined, ...ev };
      for (const fn of listeners.get(event) ?? []) {
        fn(payload);
      }
    },
    querySelector: (selector: string) => childMap[selector] ?? null,
    replaceChildren: () => {
      el.children = [];
    },
    append: (...nodes: FakeElement[]) => {
      el.children.push(...nodes);
    },
    appendChild: (node: FakeElement) => {
      el.children.push(node);
      return node;
    },
    getContext: () => ctxStub
  };
  return el;
}

describe('Starfall Dawnrunner multi-act opening sequence', () => {
  const prevWindow = (globalThis as { window?: unknown }).window;
  const prevDocument = (globalThis as { document?: unknown }).document;
  const prevRaf = (globalThis as { requestAnimationFrame?: unknown }).requestAnimationFrame;
  const prevCancelRaf = (globalThis as { cancelAnimationFrame?: unknown }).cancelAnimationFrame;

  afterEach(() => {
    vi.useRealTimers();
    (globalThis as { window?: unknown }).window = prevWindow;
    (globalThis as { document?: unknown }).document = prevDocument;
    (globalThis as { requestAnimationFrame?: unknown }).requestAnimationFrame = prevRaf;
    (globalThis as { cancelAnimationFrame?: unknown }).cancelAnimationFrame = prevCancelRaf;
  });

  it('builds class-tailored Act I ambition dialogue and branching Captain Marlowe reactions', () => {
    const knightAct1 = buildStarfallIntroBeat(
      'act1_crossing',
      { name: 'Alden', classId: 'knight' },
      { act1Choice: 'ambition', crisisChoice: 'brace' }
    );
    const wizardAct1 = buildStarfallIntroBeat(
      'act1_crossing',
      { name: 'Mira', classId: 'wizard' },
      { act1Choice: 'ambition', crisisChoice: 'brace' }
    );
    const rangerAct1 = buildStarfallIntroBeat(
      'act1_crossing',
      { name: 'Rowan', classId: 'ranger' },
      { act1Choice: 'ambition', crisisChoice: 'brace' }
    );

    expect(knightAct1.speakerId).toBe('captain');
    expect(knightAct1.body).toContain('Alden');
    expect(knightAct1.choices?.[0].label).toContain("Valenhold's Guild");
    expect(wizardAct1.choices?.[0].label).toContain("Archmage Selene's Spire");
    expect(rangerAct1.choices?.[0].label).toContain('Heartland Rangers');

    const reactionAmbition = buildStarfallIntroBeat(
      'act1_omen',
      { name: 'Alden', classId: 'knight' },
      { act1Choice: 'ambition', crisisChoice: 'brace' }
    );
    const reactionObservant = buildStarfallIntroBeat(
      'act1_omen',
      { name: 'Alden', classId: 'knight' },
      { act1Choice: 'observant', crisisChoice: 'brace' }
    );

    expect(reactionAmbition.body).toContain('good fire');
    expect(reactionAmbition.body).toContain('VIOLET');
    expect(reactionObservant.body).toContain('Sharp eyes');
    expect(reactionObservant.body).toContain('VIOLET');
  });

  it('carries Act II crisis choice and class starter tool into Act III shore dialogue', () => {
    const braceWizard = buildStarfallIntroBeat(
      'act3_shore_wake',
      { name: 'Mira', classId: 'wizard' },
      { act1Choice: 'ambition', crisisChoice: 'brace' }
    );
    const chestRanger = buildStarfallIntroBeat(
      'act3_shore_wake',
      { name: 'Rowan', classId: 'ranger' },
      { act1Choice: 'observant', crisisChoice: 'chest' }
    );

    expect(braceWizard.sceneMode).toBe('shore_dawn');
    expect(braceWizard.speakerId).toBe('hero');
    expect(braceWizard.body).toContain('Dawnrunner split right across the reef');
    expect(braceWizard.body).toContain('weathered ash rod');

    expect(chestRanger.body).toContain('breaker tore the chest straight out of my hands');
    expect(chestRanger.body).toContain('salt-worn cedar bow');

    const crewBeat = buildStarfallIntroBeat(
      'act3_lyra_crew',
      { name: 'Rowan', classId: 'ranger' },
      { act1Choice: 'observant', crisisChoice: 'chest' }
    );
    expect(crewBeat.speakerId).toBe('lyra');
    expect(crewBeat.body).toContain('Harbormaster Voss');
    expect(crewBeat.body).toContain('Marlowe');
  });

  it('keeps Elder Lyra first-meeting dialogue seamless after the Act III beach call-out', () => {
    const firstText = NPC_CHARACTER_SCRIPTS.npc_tutorial_guide.firstMeeting[0].text;
    expect(firstText).toContain('Dawnrunner');
    expect(firstText).toContain('violet squall');
    expect(firstText).not.toContain('someone actually walked off that reef');
  });

  it('renders Captain Marlowe sea_captain 48x48 sprite cleanly and runs the interactive overlay flow', () => {
    vi.useFakeTimers();

    const bodyEl = makeFakeElement('body');
    const winListeners = new Map<string, Array<(ev: unknown) => void>>();
    (globalThis as { window?: unknown }).window = {
      innerWidth: 844,
      innerHeight: 390,
      addEventListener: (event: string, fn: (ev: unknown) => void) => {
        const list = winListeners.get(event) ?? [];
        list.push(fn);
        winListeners.set(event, list);
      },
      removeEventListener: (event: string, fn: (ev: unknown) => void) => {
        const list = winListeners.get(event) ?? [];
        winListeners.set(
          event,
          list.filter((item) => item !== fn)
        );
      }
    };
    (globalThis as { document?: unknown }).document = {
      body: bodyEl,
      createElement: (tag: string) => makeFakeElement(tag)
    };
    const rafQueue: Array<(ts: number) => void> = [];
    (globalThis as { requestAnimationFrame?: unknown }).requestAnimationFrame = (cb: (ts: number) => void) => {
      rafQueue.push(cb);
      return rafQueue.length;
    };
    (globalThis as { cancelAnimationFrame?: unknown }).cancelAnimationFrame = () => undefined;

    // Verify Captain Marlowe sprite generates at canonical 48x48 dimensions
    const capSprite = renderNpcSprite48('sea_captain', 'idle0');
    expect(capSprite.width).toBe(48);
    expect(capSprite.height).toBe(48);

    const sceneText = makeFakeElement('span');
    const sceneBadge = makeFakeElement('div', { '.starfall-intro-scene-text': sceneText });
    const interlude = makeFakeElement('div');
    const portrait = makeFakeElement('canvas');
    const kicker = makeFakeElement('span');
    const title = makeFakeElement('h2');
    const step = makeFakeElement('span');
    const choices = makeFakeElement('div');
    const actions = makeFakeElement('div');
    const flavor = makeFakeElement('p');
    const beginBtn = makeFakeElement('button');
    const skipBtn = makeFakeElement('button');
    const card = makeFakeElement('div', {
      '.starfall-intro-kicker-text': kicker,
      '.starfall-intro-title': title,
      '.starfall-intro-step': step,
      '#starfall-intro-choices': choices,
      '.starfall-intro-actions': actions,
      '#starfall-intro-portrait': portrait
    });
    const overlay = makeFakeElement('div', {
      '#starfall-intro-scene-badge': sceneBadge,
      '.starfall-intro-scene-text': sceneText,
      '#starfall-intro-interlude': interlude
    });
    const canvas = makeFakeElement('canvas');
    const eyelidTop = makeFakeElement('div');
    const eyelidBottom = makeFakeElement('div');

    let dismissed = false;
    const intro = new StarfallIntroOverlay(
      {
        overlay: overlay as unknown as HTMLElement,
        canvas: canvas as unknown as HTMLCanvasElement,
        eyelidTop: eyelidTop as unknown as HTMLElement,
        eyelidBottom: eyelidBottom as unknown as HTMLElement,
        card: card as unknown as HTMLElement,
        flavorEl: flavor as unknown as HTMLElement,
        beginBtn: beginBtn as unknown as HTMLButtonElement,
        skipBtn: skipBtn as unknown as HTMLButtonElement
      } satisfies StarfallIntroElements,
      () => {
        dismissed = true;
      }
    );

    const mockPlayer = {
      name: 'Kael',
      classId: 'knight',
      equipment: {},
      cosmetics: {}
    } as unknown as PlayerState;

    intro.show(mockPlayer);
    expect(intro.isActive()).toBe(true);
    expect(bodyEl.classList.contains('starfall-intro-active')).toBe(true);
    expect(intro.getCurrentBeatId()).toBe('act1_crossing');
    expect(intro.getSceneMode()).toBe('ship_calm');
    expect(choices.children).toHaveLength(2);
    expect(actions.hidden).toBe(true);

    // Choose observant option in Act I -> Act I omen reaction
    intro.selectChoice('observant');
    expect(intro.getCurrentBeatId()).toBe('act1_omen');
    expect(intro.getSceneMode()).toBe('ship_omen');
    expect(flavor.textContent).toContain('Sharp eyes');
    expect(actions.hidden).toBe(false);

    // Advance into Act II Violet Squall
    intro.handlePrimaryAdvance();
    expect(intro.getCurrentBeatId()).toBe('act2_squall');
    expect(intro.getSceneMode()).toBe('ship_storm');
    expect(choices.children).toHaveLength(2);

    // Choose crisis action -> triggers automated reef impact interlude
    intro.selectChoice('chest');
    expect(intro.getSceneMode()).toBe('wreck_interlude');

    // Clicking Skip anytime immediately cleans up body.starfall-intro-active and dismisses
    skipBtn.dispatch('click');
    expect(bodyEl.classList.contains('starfall-intro-active')).toBe(false);
    vi.advanceTimersByTime(400);
    expect(dismissed).toBe(true);
    expect(intro.isActive()).toBe(false);
  });
});
