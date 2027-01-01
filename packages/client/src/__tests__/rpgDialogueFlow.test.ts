import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  buildNpcDialogue,
  createNewPlayer,
  OVERWORLD_BLUEPRINTS,
  type NpcDialoguePayload
} from '@lutik/shared';
import { RpgDialogueBar } from '../ui/rpgDialogueBar';

interface StubEl {
  id: string;
  tagName: string;
  hidden: boolean;
  textContent: string;
  dataset: Record<string, string>;
  classes: Set<string>;
  classList: {
    add: (...names: string[]) => void;
    remove: (...names: string[]) => void;
    toggle: (name: string, force?: boolean) => boolean;
    contains: (name: string) => boolean;
  };
  listeners: Map<string, Array<(ev: unknown) => void>>;
  addEventListener: (event: string, fn: (ev: unknown) => void) => void;
  dispatch: (event: string, ev?: Record<string, unknown>) => void;
  closest: (selector: string) => StubEl | null;
  querySelector: <T = StubEl>(selector: string) => T | null;
  querySelectorAll: <T = StubEl>(selector: string) => T[];
  innerHTML: string;
}

function makeStub(id = '', tagName = 'div'): StubEl {
  const classes = new Set<string>();
  const listeners = new Map<string, Array<(ev: unknown) => void>>();
  let rawHtml = '';
  let childButtons: StubEl[] = [];
  const childById = new Map<string, StubEl>();

  const el: StubEl = {
    id,
    tagName,
    hidden: false,
    textContent: '',
    dataset: {},
    classes,
    classList: {
      add: (...names) => names.forEach((n) => classes.add(n)),
      remove: (...names) => names.forEach((n) => classes.delete(n)),
      toggle: (name, force) => {
        const next = force ?? !classes.has(name);
        if (next) classes.add(name);
        else classes.delete(name);
        return next;
      },
      contains: (name) => classes.has(name)
    },
    listeners,
    addEventListener: (event, fn) => {
      const list = listeners.get(event) ?? [];
      list.push(fn);
      listeners.set(event, list);
    },
    dispatch: (event, ev = {}) => {
      const payload = { stopPropagation: () => undefined, target: el, ...ev };
      for (const fn of listeners.get(event) ?? []) fn(payload);
    },
    closest: (selector) => (selector === 'button' && tagName === 'button' ? el : null),
    querySelector: <T = StubEl>(selector: string): T | null => {
      if (selector.startsWith('#')) {
        return (childById.get(selector.slice(1)) ?? null) as T | null;
      }
      return null;
    },
    querySelectorAll: <T = StubEl>(selector: string): T[] => {
      if (selector === '[data-rpg-reply-idx]') {
        return childButtons.filter((b) => 'rpgReplyIdx' in b.dataset) as T[];
      }
      if (selector === '[data-rpg-choice-idx]') {
        return childButtons.filter((b) => 'rpgChoiceIdx' in b.dataset) as T[];
      }
      return [];
    },
    get innerHTML() {
      return rawHtml;
    },
    set innerHTML(val: string) {
      rawHtml = val;
      if (id === 'overlay') {
        childById.clear();
        if (val.includes('rpg-dlg-card')) {
          for (const cid of [
            'rpg-dlg-card',
            'rpg-dlg-center',
            'rpg-dlg-portrait-npc',
            'rpg-dlg-portrait-player',
            'rpg-dlg-speaker',
            'rpg-dlg-badge',
            'rpg-dlg-step',
            'btn-rpg-dlg-skip',
            'btn-rpg-dlg-close',
            'rpg-dlg-text',
            'rpg-dlg-footer'
          ]) {
            const sub = makeStub(cid, cid.startsWith('btn-') ? 'button' : 'div');
            childById.set(cid, sub);
          }
        }
      } else if (id === 'rpg-dlg-footer') {
        const decodeEntities = (s: string) =>
          s
            .replace(/&#39;/g, "'")
            .replace(/&quot;/g, '"')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&amp;/g, '&');
        childButtons = [];
        const replyMatches = [...val.matchAll(/<button[^>]*class="([^"]*)"[^>]*data-rpg-reply-idx="(\d+)"[^>]*>([\s\S]*?)<\/button>/g)];
        for (const m of replyMatches) {
          const btn = makeStub(`reply_${m[2]}`, 'button');
          m[1].split(/\s+/).filter(Boolean).forEach((c) => btn.classList.add(c));
          btn.dataset.rpgReplyIdx = m[2];
          btn.textContent = decodeEntities(m[3].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
          childButtons.push(btn);
        }
        const choiceMatches = [...val.matchAll(/<button[\s\S]*?data-rpg-choice-idx="(\d+)"[\s\S]*?>([\s\S]*?)<\/button>/g)];
        for (const m of choiceMatches) {
          const btn = makeStub(`choice_${m[1]}`, 'button');
          btn.dataset.rpgChoiceIdx = m[1];
          btn.textContent = decodeEntities(m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
          childButtons.push(btn);
        }
      }
    }
  };

  return el;
}

describe('RpgDialogueBar first-meeting speaker attribution and Accept / Ask / Decline flow', () => {
  let fakeNow = 1000;
  let activeInterval: (() => void) | null = null;
  let origWindow: unknown;
  let origPerf: unknown;

  beforeEach(() => {
    fakeNow = 1000;
    activeInterval = null;
    origWindow = (globalThis as Record<string, unknown>).window;
    origPerf = globalThis.performance;
    (globalThis as Record<string, unknown>).window = {
      setInterval: (fn: () => void) => {
        activeInterval = fn;
        return 1;
      },
      clearInterval: () => {
        activeInterval = null;
      }
    };
    vi.spyOn(performance, 'now').mockImplementation(() => fakeNow);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    (globalThis as Record<string, unknown>).window = origWindow;
    if (origPerf) {
      globalThis.performance = origPerf as Performance;
    }
  });

  function flushTypewriter(): void {
    for (let i = 0; i < 600 && activeInterval; i++) {
      activeInterval();
    }
    fakeNow += 400;
  }

  function advancePastBeat(bar: RpgDialogueBar): void {
    flushTypewriter();
    bar.handleKeyDown('Enter');
    fakeNow += 250;
  }

  it('keeps Sister Elara as speaker during first meeting, plays WizzyMindBomb intro bridge, and supports Decline, Ask, and Accept', () => {
    const hero = createNewPlayer('WizzyMindBomb', 'wizard', { startOnTutorial: true, skipTutorial: true });
    hero.level = 5;
    hero.metNpcIds = [];

    const elara = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'npc_healer')!;
    const payload: NpcDialoguePayload = buildNpcDialogue(hero, elara)!;
    expect(payload).not.toBeNull();

    const overlay = makeStub('overlay');
    const gameScreen = makeStub('gameScreen');
    const actions: Array<{ npcId: string; action: string; questId?: string }> = [];
    const metIds: string[] = [];

    const bar = new RpgDialogueBar(
      overlay as unknown as HTMLElement,
      gameScreen as unknown as HTMLElement,
      {
        getNpcSpriteUrl: () => null,
        onAction: (npcId, action, questId) => actions.push({ npcId, action, questId }),
        onMarkNpcMet: (npcId) => metIds.push(npcId)
      }
    );

    bar.open(payload, hero);
    flushTypewriter();

    // 1. While Sister Elara's first-meeting text and reply options are shown, Sister Elara stays the active speaker!
    const speakerEl = overlay.querySelector('#rpg-dlg-speaker')!;
    const npcPortraitEl = overlay.querySelector('#rpg-dlg-portrait-npc')!;
    const heroPortraitEl = overlay.querySelector('#rpg-dlg-portrait-player')!;
    const footerEl = overlay.querySelector('#rpg-dlg-footer')!;

    expect(speakerEl.textContent).toBe(elara.name);
    expect(speakerEl.textContent).not.toContain('Reply');
    expect(npcPortraitEl.classList.contains('is-speaking')).toBe(true);
    expect(heroPortraitEl.classList.contains('is-listening')).toBe(true);
    expect(bar.getActiveWorldSpeaker()).toEqual({ npcId: 'npc_healer', speaker: 'npc' });

    const introReplyBtns = footerEl.querySelectorAll('[data-rpg-reply-idx]');
    expect(introReplyBtns.length).toBeGreaterThanOrEqual(2);
    expect(introReplyBtns[0].textContent).toContain('Ask about: Crystals of Slime Crack');
    expect(introReplyBtns[0].textContent).not.toContain('Accept:');

    // 2. Clicking the gold quest reply plays WizzyMindBomb's intro bridge beat first!
    introReplyBtns[0].dispatch('click');
    flushTypewriter();
    expect(metIds).toContain('npc_healer');
    expect(speakerEl.textContent).toBe('WizzyMindBomb');
    expect(heroPortraitEl.classList.contains('is-speaking')).toBe(true);
    expect(overlay.querySelector('#rpg-dlg-text')!.textContent).toContain('WizzyMindBomb');
    expect(bar.getActiveWorldSpeaker()).toEqual({ npcId: 'npc_healer', speaker: 'player' });

    // 3. Advancing moves to Sister Elara's Slime Crack pitch with [Accept], [Question], and [Not right now]
    bar.handleKeyDown('Enter');
    fakeNow += 300;
    flushTypewriter();
    expect(speakerEl.textContent).toBe(elara.name);
    expect(npcPortraitEl.classList.contains('is-speaking')).toBe(true);
    expect(overlay.querySelector('#rpg-dlg-text')!.textContent).toContain('Slime Crack');
    expect(overlay.querySelector('#btn-rpg-dlg-skip')!.hidden).toBe(true);

    const pitchReplies = footerEl.querySelectorAll('[data-rpg-reply-idx]');
    expect(pitchReplies.length).toBe(3);
    expect(pitchReplies[0].textContent).toContain('Accept');
    expect(pitchReplies[1].textContent).toContain("Prospector's Fortune Tonic");
    expect(pitchReplies[2].textContent).toContain('Not right now');

    // 4. Clicking "Not right now" declines cleanly and returns to the NPC menu WITHOUT accepting!
    pitchReplies[2].dispatch('click');
    advancePastBeat(bar); // Hero decline line
    advancePastBeat(bar); // Elara polite reaction -> returns to menu
    expect(actions.filter((a) => a.action === 'accept_quest')).toHaveLength(0);

    const menuChoices = footerEl.querySelectorAll('[data-rpg-choice-idx]');
    const askSlimeChoice = menuChoices.find((b) => b.textContent.includes('Ask about: Crystals of Slime Crack'));
    expect(askSlimeChoice).toBeDefined();

    // 5. Re-opening the pitch from the menu and clicking the info question does NOT force-accept!
    askSlimeChoice!.dispatch('click');
    flushTypewriter();
    const pitchAgain = footerEl.querySelectorAll('[data-rpg-reply-idx]');
    pitchAgain[1].dispatch('click'); // "What does a Prospector's Fortune Tonic do?"
    advancePastBeat(bar); // Hero question
    flushTypewriter(); // Elara answers tonic perks & presents Accept / Not right now!
    expect(actions.filter((a) => a.action === 'accept_quest')).toHaveLength(0);
    expect(overlay.querySelector('#rpg-dlg-text')!.textContent).toContain('Double Harvest');

    const followUpReplies = footerEl.querySelectorAll('[data-rpg-reply-idx]');
    expect(followUpReplies.length).toBe(2);
    expect(followUpReplies[0].textContent).toContain('Accept');
    expect(followUpReplies[1].textContent).toContain('Not right now');

    // 6. Now clicking [Accept] plays the accept exchange and fires accept_quest!
    followUpReplies[0].dispatch('click');
    advancePastBeat(bar); // Hero accept line
    advancePastBeat(bar); // Elara directions -> completes and accepts!
    expect(actions).toContainEqual({
      npcId: 'npc_healer',
      action: 'accept_quest',
      questId: 'quest_era1_slime_crack_delve'
    });
  });
});
