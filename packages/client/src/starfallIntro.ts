import type { PlayerState } from '@lutik/shared';
import { audio } from './audio';
import { equipmentMapToAppearance, getCharacterSprite } from './characterSprites';
import { renderNpcSprite48 } from './sprites';

export type IntroSceneMode = 'ship_calm' | 'ship_omen' | 'ship_storm' | 'wreck_interlude' | 'shore_dawn';
export type IntroSpeakerId = 'captain' | 'hero' | 'lyra';
export type IntroBeatId =
  | 'act1_crossing'
  | 'act1_omen'
  | 'act2_squall'
  | 'act3_shore_wake'
  | 'act3_lyra_call'
  | 'act3_lyra_crew';

export interface IntroChoiceDef {
  id: string;
  hotkey: '1' | '2';
  label: string;
}

export interface IntroBeatView {
  id: IntroBeatId;
  sceneMode: IntroSceneMode;
  sceneBadge: string;
  speakerId: IntroSpeakerId;
  speakerName: string;
  speakerRole: string;
  stepLabel: string;
  body: string;
  choices?: IntroChoiceDef[];
  buttonLabel?: string;
}

export interface StarfallIntroElements {
  overlay: HTMLElement;
  canvas: HTMLCanvasElement;
  eyelidTop: HTMLElement;
  eyelidBottom: HTMLElement;
  card: HTMLElement;
  flavorEl: HTMLElement;
  beginBtn: HTMLButtonElement;
  skipBtn: HTMLButtonElement;
}

interface MistWisp {
  xFrac: number;
  yFrac: number;
  speed: number;
  widthFrac: number;
  phase: number;
}

interface DawnSpray {
  xFrac: number;
  yFrac: number;
  speedX: number;
  speedY: number;
  phase: number;
  size: number;
}

interface StarSpec {
  xFrac: number;
  yFrac: number;
  phase: number;
  bright: boolean;
}

interface RainDrop {
  xFrac: number;
  yFrac: number;
  speed: number;
  len: number;
}

const MIST_WISPS: MistWisp[] = Array.from({ length: 7 }, (_, i) => ({
  xFrac: ((i * 19 + 7) % 100) / 100,
  yFrac: 0.14 + (i % 4) * 0.19,
  speed: 0.012 + (i % 3) * 0.006,
  widthFrac: 0.24 + (i % 3) * 0.08,
  phase: i * 1.15
}));

const DAWN_SPRAY: DawnSpray[] = Array.from({ length: 20 }, (_, i) => ({
  xFrac: (((i * 61) % 92) + 4) / 100,
  yFrac: (((i * 37) % 72) + 8) / 100,
  speedX: 0.01 + (i % 4) * 0.004,
  speedY: -0.008 - (i % 3) * 0.004,
  phase: i * 0.84,
  size: i % 3 === 0 ? 3 : 2
}));

const NIGHT_STARS: StarSpec[] = Array.from({ length: 34 }, (_, i) => ({
  xFrac: (((i * 29 + 11) % 96) + 2) / 100,
  yFrac: (((i * 17 + 5) % 86) + 4) / 100,
  phase: i * 0.73,
  bright: i % 5 === 0
}));

const STORM_RAIN: RainDrop[] = Array.from({ length: 58 }, (_, i) => ({
  xFrac: ((i * 37 + 13) % 100) / 100,
  yFrac: ((i * 53 + 7) % 100) / 100,
  speed: 1.5 + (i % 4) * 0.28,
  len: 5 + (i % 3) * 2
}));

const INTERLUDE_DURATION_S = 1.75;

function getClassDisplayTitle(classId: PlayerState['classId']): string {
  if (classId === 'wizard') return 'Apprentice Mage';
  if (classId === 'ranger') return 'Wayfarer Ranger';
  return 'Guild Squire';
}

function getStarterSalvageTool(classId: PlayerState['classId']): string {
  if (classId === 'ranger') return 'salt-worn cedar bow';
  if (classId === 'wizard') return 'weathered ash rod';
  return 'splintered oak spar';
}

function getClassAmbitionChoice(classId: PlayerState['classId']): string {
  if (classId === 'wizard') return "First time—Archmage Selene's Spire is finally taking apprentices.";
  if (classId === 'ranger') return 'First time—heard the Heartland Rangers need sharp eyes past Briarwood.';
  return "First time—I'm swearing into Valenhold's Guild by sunrise.";
}

/**
 * Pure dialogue builder for every beat in "The Wreck of the Dawnrunner" opening sequence.
 * Exported so unit tests can verify class tailoring and branching continuity directly.
 */
export function buildStarfallIntroBeat(
  beatId: IntroBeatId,
  player: Pick<PlayerState, 'name' | 'classId'>,
  state: { act1Choice: 'ambition' | 'observant'; crisisChoice: 'brace' | 'chest' }
): IntroBeatView {
  const heroName = player.name?.trim() || 'Adventurer';
  const classTitle = getClassDisplayTitle(player.classId);
  const starterTool = getStarterSalvageTool(player.classId);

  switch (beatId) {
    case 'act1_crossing':
      return {
        id: 'act1_crossing',
        sceneMode: 'ship_calm',
        sceneBadge: 'Act I • Aboard the Dawnrunner',
        speakerId: 'captain',
        speakerName: 'Captain Marlowe',
        speakerRole: 'Master of the Dawnrunner',
        stepLabel: '1 / 5',
        body: `Steady at the rail, ${heroName}. See that amber gleam past the swell? Valenhold’s harbor beacon—four hours more if the wind holds. First crossing to the mainland?`,
        choices: [
          { id: 'ambition', hotkey: '1', label: getClassAmbitionChoice(player.classId) },
          {
            id: 'observant',
            hotkey: '2',
            label: 'Everything I own is in that sea chest. Wait... what’s glowing on those clouds?'
          }
        ]
      };

    case 'act1_omen':
      return {
        id: 'act1_omen',
        sceneMode: 'ship_omen',
        sceneBadge: 'Act I • Sapphire Strait',
        speakerId: 'captain',
        speakerName: 'Captain Marlowe',
        speakerRole: 'Master of the Dawnrunner',
        stepLabel: '2 / 5',
        body:
          state.act1Choice === 'ambition'
            ? 'Hah—good fire in you! Keep that nerve on Valenhold’s cobbles. Wait... hold fast—why is my compass spinning wild, and what’s turning the eastern clouds VIOLET?!'
            : 'Sharp eyes—that’s no summer squall. My compass needle just spun clean off north... why in the realms is the lightning burning VIOLET?!',
        buttonLabel: 'Look to the Bow →'
      };

    case 'act2_squall':
      return {
        id: 'act2_squall',
        sceneMode: 'ship_storm',
        sceneBadge: 'Act II • The Violet Squall',
        speakerId: 'captain',
        speakerName: 'Captain Marlowe',
        speakerRole: 'Master of the Dawnrunner',
        stepLabel: '3 / 5',
        body: 'HARD TO STARBOARD! THAT’S NO NATURAL STORM—THE WHOLE STRAIT’S BOILING VIOLET! STARFALL REEF DEAD AHEAD—HOLD ON!',
        choices: [
          { id: 'brace', hotkey: '1', label: 'Grab the rigging and brace!' },
          { id: 'chest', hotkey: '2', label: 'Dive to haul my sea chest clear!' }
        ]
      };

    case 'act3_shore_wake':
      return {
        id: 'act3_shore_wake',
        sceneMode: 'shore_dawn',
        sceneBadge: 'Act III • Starfall Landing',
        speakerId: 'hero',
        speakerName: heroName,
        speakerRole: `Shipwrecked ${classTitle}`,
        stepLabel: '4 / 5',
        body:
          state.crisisChoice === 'chest'
            ? `Ugh... that breaker tore the chest straight out of my hands before we hit the reef. Only a ${starterTool} washed ashore beside the hull...`
            : `Ugh... my head. The Dawnrunner split right across the reef—my chest went down with the hold, leaving only a ${starterTool} washed up beside the hull...`,
        buttonLabel: 'Look Up the Cove →'
      };

    case 'act3_lyra_call':
      return {
        id: 'act3_lyra_call',
        sceneMode: 'shore_dawn',
        sceneBadge: 'Act III • Watchhouse Cove',
        speakerId: 'lyra',
        speakerName: 'Elder Lyra',
        speakerRole: 'Starfall Watchhouse Elder',
        stepLabel: '5 / 5',
        body: "HEY—down by the hull! Easy, don't try to stand too fast! Thank the stars someone walked off that reef—come up to the watchhouse fire before this sea wind cuts right through you!",
        choices: [
          { id: 'crew', hotkey: '1', label: 'Did Captain Marlowe and the crew make it off?' },
          { id: 'ashore', hotkey: '2', label: "I'm alright—heading up to the watchhouse now!" }
        ]
      };

    case 'act3_lyra_crew':
      return {
        id: 'act3_lyra_crew',
        sceneMode: 'shore_dawn',
        sceneBadge: 'Act III • Watchhouse Cove',
        speakerId: 'lyra',
        speakerName: 'Elder Lyra',
        speakerRole: 'Starfall Watchhouse Elder',
        stepLabel: '5 / 5',
        body: "Harbormaster Voss already hauled Marlowe and two deckhands off the north rocks to his harbor lodge—battered, not broken! Come warm up by my square and we'll get you fitted for the Valenhold crossing.",
        buttonLabel: 'Head Ashore →'
      };
  }
}

/**
 * Interactive 3-Act pixel-art opening sequence ("The Wreck of the Dawnrunner"):
 *  - Act I: Calm night crossing aboard the packet sloop Dawnrunner toward Valenhold's beacon
 *  - Act II: The unnatural Violet Squall & Starfall Reef collision (with lightning + crisis choice)
 *  - Act III: Seamless transparent handoff straight onto the LIVE pixel-art Starfall Landing shore
 */
export class StarfallIntroOverlay {
  private readonly els: StarfallIntroElements;
  private readonly onDismiss?: () => void;
  private readonly kickerEl: HTMLElement | null;
  private readonly titleEl: HTMLElement | null;
  private readonly stepEl: HTMLElement | null;
  private readonly sceneBadgeEl: HTMLElement | null;
  private readonly sceneTextEl: HTMLElement | null;
  private readonly interludeEl: HTMLElement | null;
  private readonly choicesEl: HTMLElement | null;
  private readonly actionsEl: HTMLElement | null;
  private readonly portraitCanvas: HTMLCanvasElement | null;

  private active = false;
  private dismissing = false;
  private cardRevealed = false;

  private playerRef: PlayerState | null = null;
  private currentBeatId: IntroBeatId = 'act1_crossing';
  private currentView: IntroBeatView | null = null;
  private sceneMode: IntroSceneMode = 'ship_calm';
  private act1Choice: 'ambition' | 'observant' = 'ambition';
  private crisisChoice: 'brace' | 'chest' = 'brace';

  private startMs = 0;
  private interludeStartedMs = 0;
  private dawnStartedMs = 0;
  private rafId: number | null = null;
  private dismissTimer: ReturnType<typeof setTimeout> | null = null;
  private resizeHandler: (() => void) | null = null;
  private keyHandler: ((ev: KeyboardEvent) => void) | null = null;

  private heroDeckCalmSprite: HTMLCanvasElement | null = null;
  private heroDeckBraceSprite: HTMLCanvasElement | null = null;
  private heroPortraitSprite: HTMLCanvasElement | null = null;
  private captainIdle0: HTMLCanvasElement | null = null;
  private captainIdle1: HTMLCanvasElement | null = null;
  private captainWork0: HTMLCanvasElement | null = null;
  private captainBlink: HTMLCanvasElement | null = null;
  private lyraIdle0: HTMLCanvasElement | null = null;

  constructor(els: StarfallIntroElements, onDismiss?: () => void) {
    this.els = els;
    this.onDismiss = onDismiss;
    this.kickerEl = els.card.querySelector('.starfall-intro-kicker-text');
    this.titleEl = els.card.querySelector('.starfall-intro-title');
    this.stepEl = els.card.querySelector('.starfall-intro-step');
    this.sceneBadgeEl = els.overlay.querySelector('#starfall-intro-scene-badge');
    this.sceneTextEl = els.overlay.querySelector('.starfall-intro-scene-text');
    this.interludeEl = els.overlay.querySelector('#starfall-intro-interlude');
    this.choicesEl = els.card.querySelector('#starfall-intro-choices');
    this.actionsEl = els.card.querySelector('.starfall-intro-actions');
    this.portraitCanvas = els.card.querySelector('#starfall-intro-portrait');

    this.els.overlay.addEventListener('pointerdown', (ev) => {
      ev.stopPropagation();
      // Allow impatient players to fast-forward the blackout interlude after impact lands
      if (this.active && this.sceneMode === 'wreck_interlude') {
        const now = performance.now();
        if (now - this.interludeStartedMs >= 650) {
          this.enterActThreeShore(now);
        }
      }
    });

    this.els.beginBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      this.handlePrimaryAdvance();
    });

    this.els.skipBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      this.dismiss();
    });
  }

  public isActive(): boolean {
    return this.active;
  }

  public getCurrentBeatId(): IntroBeatId {
    return this.currentBeatId;
  }

  public getSceneMode(): IntroSceneMode {
    return this.sceneMode;
  }

  public show(player: PlayerState): void {
    this.hideImmediate();

    this.playerRef = player;
    this.act1Choice = 'ambition';
    this.crisisChoice = 'brace';
    this.currentBeatId = 'act1_crossing';
    this.sceneMode = 'ship_calm';

    this.prepareSprites(player);

    this.active = true;
    this.dismissing = false;
    this.cardRevealed = false;
    this.startMs = 0;
    this.interludeStartedMs = 0;
    this.dawnStartedMs = 0;

    document.body.classList.add('starfall-intro-active');
    this.els.overlay.classList.remove('is-fading-out');
    this.els.overlay.dataset.scene = 'ship_calm';
    this.els.card.classList.remove('is-visible', 'is-storm-urgent');
    if (this.interludeEl) {
      this.interludeEl.hidden = true;
      this.interludeEl.classList.remove('is-visible');
    }

    this.els.eyelidTop.style.transition = 'none';
    this.els.eyelidBottom.style.transition = 'none';
    this.els.eyelidTop.style.transform = 'translateY(0%)';
    this.els.eyelidBottom.style.transform = 'translateY(0%)';
    this.els.overlay.hidden = false;

    this.applyBeat('act1_crossing');
    this.syncCanvasSize();
    this.drawShipCrossingScene(0, 'ship_calm', 0);

    this.resizeHandler = () => this.syncCanvasSize();
    window.addEventListener('resize', this.resizeHandler);

    this.keyHandler = (ev: KeyboardEvent) => {
      if (!this.active || this.dismissing) return;
      if (ev.key === 'Escape') {
        ev.preventDefault();
        this.dismiss();
        return;
      }
      if (this.sceneMode === 'wreck_interlude') {
        if ((ev.key === 'Enter' || ev.key === ' ') && performance.now() - this.interludeStartedMs >= 550) {
          ev.preventDefault();
          this.enterActThreeShore(performance.now());
        }
        return;
      }
      if (!this.cardRevealed) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          this.cardRevealed = true;
          this.els.card.classList.add('is-visible');
        }
        return;
      }
      const choices = this.currentView?.choices;
      if (choices && choices.length > 0) {
        if (ev.key === '1' && choices[0]) {
          ev.preventDefault();
          this.selectChoice(choices[0].id);
        } else if (ev.key === '2' && choices[1]) {
          ev.preventDefault();
          this.selectChoice(choices[1].id);
        }
        return;
      }
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        this.handlePrimaryAdvance();
      }
    };
    window.addEventListener('keydown', this.keyHandler);

    requestAnimationFrame(() => {
      if (!this.active) return;
      this.els.eyelidTop.style.transition = 'transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)';
      this.els.eyelidBottom.style.transition = 'transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)';
      this.rafId = requestAnimationFrame((ts) => this.renderLoop(ts));
    });
  }

  private prepareSprites(player: PlayerState): void {
    try {
      const appearance = equipmentMapToAppearance(player.equipment);
      // Hero's gear is locked in the travel sea chest during the crossing — unarmed until after the wreck!
      const deckAppearance = { ...appearance, weapon: undefined, offhand: undefined };
      this.heroDeckCalmSprite = getCharacterSprite(
        player.classId,
        'idle',
        deckAppearance,
        player.cosmetics,
        18,
        false,
        true
      );
      this.heroDeckBraceSprite = getCharacterSprite(
        player.classId,
        'focus_stance',
        deckAppearance,
        player.cosmetics,
        12,
        false,
        true
      );
      this.heroPortraitSprite = getCharacterSprite(
        player.classId,
        'idle',
        appearance,
        player.cosmetics,
        90,
        false,
        true
      );
    } catch {
      this.heroDeckCalmSprite = null;
      this.heroDeckBraceSprite = null;
      this.heroPortraitSprite = null;
    }

    try {
      this.captainIdle0 = renderNpcSprite48('sea_captain', 'idle0');
      this.captainIdle1 = renderNpcSprite48('sea_captain', 'idle1');
      this.captainWork0 = renderNpcSprite48('sea_captain', 'work0');
      this.captainBlink = renderNpcSprite48('sea_captain', 'blink');
      this.lyraIdle0 = renderNpcSprite48('pq', 'idle0');
    } catch {
      this.captainIdle0 = null;
      this.captainIdle1 = null;
      this.captainWork0 = null;
      this.captainBlink = null;
      this.lyraIdle0 = null;
    }
  }

  private applyBeat(beatId: IntroBeatId): void {
    if (!this.playerRef) return;
    this.currentBeatId = beatId;
    const view = buildStarfallIntroBeat(beatId, this.playerRef, {
      act1Choice: this.act1Choice,
      crisisChoice: this.crisisChoice
    });
    this.currentView = view;
    this.sceneMode = view.sceneMode;
    this.els.overlay.dataset.scene = view.sceneMode;

    if (this.sceneTextEl) this.sceneTextEl.textContent = view.sceneBadge;
    if (this.sceneBadgeEl) {
      this.sceneBadgeEl.classList.toggle('is-storm', view.sceneMode === 'ship_storm' || view.sceneMode === 'ship_omen');
      this.sceneBadgeEl.classList.toggle('is-dawn', view.sceneMode === 'shore_dawn');
    }

    if (this.titleEl) this.titleEl.textContent = view.speakerName;
    if (this.kickerEl) this.kickerEl.textContent = view.speakerRole;
    if (this.stepEl) this.stepEl.textContent = view.stepLabel;
    this.els.flavorEl.textContent = view.body;
    this.els.card.classList.toggle('is-storm-urgent', view.sceneMode === 'ship_storm');

    this.renderPortrait(view.speakerId, view.sceneMode);

    if (view.choices && view.choices.length > 0 && this.choicesEl) {
      this.choicesEl.replaceChildren();
      for (const choice of view.choices) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'starfall-intro-choice-btn';
        btn.dataset.choiceId = choice.id;

        const keySpan = document.createElement('span');
        keySpan.className = 'starfall-intro-choice-key';
        keySpan.textContent = choice.hotkey;

        const textSpan = document.createElement('span');
        textSpan.className = 'starfall-intro-choice-label';
        textSpan.textContent = choice.label;

        btn.append(keySpan, textSpan);
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          this.selectChoice(choice.id);
        });
        this.choicesEl.appendChild(btn);
      }
      this.choicesEl.hidden = false;
      if (this.actionsEl) this.actionsEl.hidden = true;
    } else {
      if (this.choicesEl) {
        this.choicesEl.replaceChildren();
        this.choicesEl.hidden = true;
      }
      if (this.actionsEl) this.actionsEl.hidden = false;
      this.els.beginBtn.textContent = view.buttonLabel ?? 'Continue →';
    }

    this.syncCanvasSize();
  }

  public selectChoice(choiceId: string): void {
    if (!this.active || this.dismissing) return;

    if (this.currentBeatId === 'act1_crossing') {
      this.act1Choice = choiceId === 'observant' ? 'observant' : 'ambition';
      try {
        audio.playDialogueBlip(520);
      } catch {
        // ignore audio context errors in headless tests
      }
      this.applyBeat('act1_omen');
      return;
    }

    if (this.currentBeatId === 'act2_squall') {
      this.crisisChoice = choiceId === 'chest' ? 'chest' : 'brace';
      try {
        audio.playThunderCrack(true);
        audio.playSplash();
      } catch {
        // ignore audio errors
      }
      this.startWreckInterlude();
      return;
    }

    if (this.currentBeatId === 'act3_lyra_call') {
      try {
        audio.playDialogueBlip(560);
      } catch {
        // ignore audio errors
      }
      if (choiceId === 'crew') {
        this.applyBeat('act3_lyra_crew');
      } else {
        this.dismiss();
      }
    }
  }

  public handlePrimaryAdvance(): void {
    if (!this.active || this.dismissing) return;
    if (this.sceneMode === 'wreck_interlude') return;

    if (this.currentBeatId === 'act1_omen') {
      try {
        audio.playThunderCrack(false);
      } catch {
        // ignore audio errors
      }
      this.applyBeat('act2_squall');
      return;
    }

    if (this.currentBeatId === 'act3_shore_wake') {
      try {
        audio.playDialogueBlip(540);
      } catch {
        // ignore audio errors
      }
      this.applyBeat('act3_lyra_call');
      return;
    }

    if (this.currentBeatId === 'act3_lyra_crew') {
      this.dismiss();
    }
  }

  private startWreckInterlude(): void {
    const now = performance.now();
    this.sceneMode = 'wreck_interlude';
    this.interludeStartedMs = now;
    this.els.overlay.dataset.scene = 'wreck_interlude';
    this.els.card.classList.remove('is-visible');
    this.cardRevealed = false;
    if (this.sceneTextEl) this.sceneTextEl.textContent = 'Starfall Reef • Impact';
    if (this.sceneBadgeEl) {
      this.sceneBadgeEl.classList.add('is-storm');
      this.sceneBadgeEl.classList.remove('is-dawn');
    }
    this.els.eyelidTop.style.transition = 'transform 0.34s cubic-bezier(0.4, 0, 0.2, 1)';
    this.els.eyelidBottom.style.transition = 'transform 0.34s cubic-bezier(0.4, 0, 0.2, 1)';
  }

  private enterActThreeShore(nowMs: number): void {
    if (!this.active || this.sceneMode === 'shore_dawn') return;
    this.dawnStartedMs = nowMs;
    if (this.interludeEl) {
      this.interludeEl.classList.remove('is-visible');
      this.interludeEl.hidden = true;
    }
    this.applyBeat('act3_shore_wake');
    // Immediately clear canvas so live Starfall Landing world shines cleanly behind parting eyelids
    const ctx = this.els.canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, this.els.canvas.width, this.els.canvas.height);
    }
    this.els.eyelidTop.style.transition = 'transform 0.95s cubic-bezier(0.22, 1, 0.36, 1)';
    this.els.eyelidBottom.style.transition = 'transform 0.95s cubic-bezier(0.22, 1, 0.36, 1)';
    this.els.eyelidTop.style.transform = 'translateY(-118%)';
    this.els.eyelidBottom.style.transform = 'translateY(118%)';
  }

  private renderPortrait(speakerId: IntroSpeakerId, mode: IntroSceneMode): void {
    const canvas = this.portraitCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, W, H);

    // Rich themed backdrop behind the pixel sprite portrait
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    if (speakerId === 'captain') {
      if (mode === 'ship_storm') {
        bg.addColorStop(0, '#2a124a');
        bg.addColorStop(1, '#11162c');
      } else {
        bg.addColorStop(0, '#13274a');
        bg.addColorStop(1, '#0b1428');
      }
    } else if (speakerId === 'lyra') {
      bg.addColorStop(0, '#4c2e16');
      bg.addColorStop(1, '#1f150e');
    } else {
      bg.addColorStop(0, '#362b1c');
      bg.addColorStop(1, '#181410');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle warm/violet rim glow in upper-middle behind the head
    const rim = ctx.createRadialGradient(W * 0.5, H * 0.42, 3, W * 0.5, H * 0.42, W * 0.55);
    if (speakerId === 'captain' && mode === 'ship_storm') {
      rim.addColorStop(0, 'rgba(192, 132, 252, 0.42)');
      rim.addColorStop(1, 'rgba(192, 132, 252, 0)');
    } else if (speakerId === 'lyra') {
      rim.addColorStop(0, 'rgba(251, 191, 36, 0.36)');
      rim.addColorStop(1, 'rgba(251, 191, 36, 0)');
    } else {
      rim.addColorStop(0, 'rgba(253, 224, 71, 0.24)');
      rim.addColorStop(1, 'rgba(253, 224, 71, 0)');
    }
    ctx.fillStyle = rim;
    ctx.fillRect(0, 0, W, H);

    const sprite =
      speakerId === 'captain'
        ? mode === 'ship_omen' || mode === 'ship_storm'
          ? (this.captainWork0 ?? this.captainIdle0)
          : this.captainIdle0
        : speakerId === 'lyra'
          ? this.lyraIdle0
          : this.heroPortraitSprite;

    if (sprite) {
      // Classic RPG bust portrait crop tightly framed on head, cap/hair, expression & shoulders
      const srcX = 11;
      const srcY = speakerId === 'hero' ? 6 : 5;
      const srcSize = 26;
      ctx.drawImage(sprite, srcX, srcY, srcSize, srcSize, 1, 1, W - 2, H - 2);
    }
  }

  public dismiss(): void {
    if (!this.active || this.dismissing) return;
    this.dismissing = true;
    document.body.classList.remove('starfall-intro-active');
    this.els.overlay.classList.add('is-fading-out');
    this.detachListeners();

    this.dismissTimer = setTimeout(() => {
      this.hideImmediate();
      this.onDismiss?.();
    }, 360);
  }

  public hideImmediate(): void {
    this.active = false;
    this.dismissing = false;
    this.cardRevealed = false;
    document.body.classList.remove('starfall-intro-active');
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.dismissTimer !== null) {
      clearTimeout(this.dismissTimer);
      this.dismissTimer = null;
    }
    this.detachListeners();
    this.els.overlay.hidden = true;
    this.els.overlay.classList.remove('is-fading-out');
    this.els.card.classList.remove('is-visible', 'is-storm-urgent');
    if (this.interludeEl) {
      this.interludeEl.hidden = true;
      this.interludeEl.classList.remove('is-visible');
    }
    delete this.els.overlay.dataset.scene;
  }

  private detachListeners(): void {
    if (this.resizeHandler) {
      window.removeEventListener('resize', this.resizeHandler);
      this.resizeHandler = null;
    }
    if (this.keyHandler) {
      window.removeEventListener('keydown', this.keyHandler);
      this.keyHandler = null;
    }
  }

  private syncCanvasSize(): void {
    const vw = Math.max(320, window.innerWidth || 800);
    const vh = Math.max(220, window.innerHeight || 480);
    const isPixelAct = this.sceneMode !== 'shore_dawn';
    this.els.canvas.classList.toggle('is-pixel-scene', isPixelAct);

    let logicalW: number;
    let logicalH: number;
    if (isPixelAct) {
      // Crisp 2x integer-feel pixel-art canvas resolution for Acts I & II
      const scale = vw >= 960 ? 2.2 : 2.1;
      logicalW = Math.max(320, Math.min(540, Math.round(vw / scale)));
      logicalH = Math.max(170, Math.min(340, Math.round(vh / scale)));
    } else {
      logicalW = Math.min(1280, Math.round(vw));
      logicalH = Math.min(760, Math.round(vh));
    }
    if (this.els.canvas.width !== logicalW || this.els.canvas.height !== logicalH) {
      this.els.canvas.width = logicalW;
      this.els.canvas.height = logicalH;
    }
  }

  private renderLoop(ts: number): void {
    if (!this.active) return;
    if (!this.startMs) this.startMs = ts;
    const elapsed = Math.max(0, (ts - this.startMs) / 1000);

    if (this.sceneMode === 'shore_dawn') {
      const dawnElapsed = Math.max(0, (ts - this.dawnStartedMs) / 1000);
      this.drawShoreDawnVeil(dawnElapsed, this.currentBeatId !== 'act3_shore_wake');
      if (dawnElapsed >= 0.42 && !this.cardRevealed) {
        this.cardRevealed = true;
        this.els.card.classList.add('is-visible');
      }
    } else if (this.sceneMode === 'wreck_interlude') {
      const impactElapsed = Math.max(0, (ts - this.interludeStartedMs) / 1000);
      if (impactElapsed < 0.72) {
        this.drawShipCrossingScene(elapsed, 'wreck_interlude', impactElapsed);
      } else {
        const ctx = this.els.canvas.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, this.els.canvas.width, this.els.canvas.height);
      }

      if (impactElapsed >= 0.36) {
        this.els.eyelidTop.style.transform = 'translateY(0%)';
        this.els.eyelidBottom.style.transform = 'translateY(0%)';
      }
      if (impactElapsed >= 0.68 && this.interludeEl && this.interludeEl.hidden) {
        this.interludeEl.hidden = false;
        requestAnimationFrame(() => this.interludeEl?.classList.add('is-visible'));
      }
      if (impactElapsed >= INTERLUDE_DURATION_S) {
        this.enterActThreeShore(ts);
      }
    } else {
      // Acts I & II aboard The Dawnrunner
      this.drawShipCrossingScene(elapsed, this.sceneMode, 0);

      if (elapsed < 0.12) {
        this.els.eyelidTop.style.transform = 'translateY(-15%)';
        this.els.eyelidBottom.style.transform = 'translateY(15%)';
      } else {
        this.els.eyelidTop.style.transform = 'translateY(-118%)';
        this.els.eyelidBottom.style.transform = 'translateY(118%)';
      }

      if (elapsed >= 0.52 && !this.cardRevealed) {
        this.cardRevealed = true;
        this.els.card.classList.add('is-visible');
      }
    }

    this.rafId = requestAnimationFrame((nextTs) => this.renderLoop(nextTs));
  }

  /**
   * Hand-crafted pixel-art maritime crossing aboard the packet sloop Dawnrunner
   * (Acts I & II + reef impact). Uses real 48x48 Lutik character sprites, banded
   * dithered night/violet-storm skies, Valenhold's distant harbor beacon, planked
   * oak decking, rigging, travel sea chest, and dramatic violet arcane lightning.
   */
  private drawShipCrossingScene(t: number, mode: IntroSceneMode, impactElapsed: number): void {
    const ctx = this.els.canvas.getContext('2d');
    if (!ctx) return;

    const W = this.els.canvas.width;
    const H = this.els.canvas.height;
    ctx.imageSmoothingEnabled = false;

    const isOmen = mode === 'ship_omen';
    const isStorm = mode === 'ship_storm' || mode === 'wreck_interlude';
    const isImpact = mode === 'wreck_interlude';

    // Periodic dramatic violet lightning flash timing in Act II & continuous climax on impact
    let flashIntensity = 0;
    if (isImpact) {
      flashIntensity = impactElapsed < 0.22 ? 0.95 : Math.max(0, 0.85 - (impactElapsed - 0.22) * 3.2);
    } else if (isStorm) {
      const cycle = t % 2.4;
      if (cycle < 0.14) flashIntensity = 0.78;
      else if (cycle > 0.2 && cycle < 0.31) flashIntensity = 0.45;
    } else if (isOmen) {
      const cycle = t % 3.1;
      if (cycle < 0.12) flashIntensity = 0.26;
    }

    // Camera jolt during heavy lightning or reef impact
    const shakeAmp = isImpact ? 4.5 : isStorm ? (flashIntensity > 0.4 ? 2.2 : 0.6) : 0;
    const shakeX = shakeAmp > 0 ? Math.round(Math.sin(t * 48) * shakeAmp) : 0;
    const shakeY = shakeAmp > 0 ? Math.round(Math.cos(t * 41) * shakeAmp * 0.7) : 0;

    ctx.save();
    ctx.translate(shakeX, shakeY);

    const horizonY = Math.round(H * 0.35);

    // 1. Banded pixel night / violet-storm sky (zero muddy gradients)
    const skyBands = isStorm
      ? flashIntensity > 0.5
        ? ['#24113d', '#3b1d63', '#532887', '#6d39ab']
        : ['#090616', '#140c29', '#21133e', '#2f1a52']
      : isOmen
        ? ['#090d1f', '#121936', '#1e2348', '#2d2352']
        : ['#070b1a', '#0d1733', '#15254b', '#1d325c'];

    const bandH = Math.ceil((horizonY + 4) / skyBands.length);
    for (let i = 0; i < skyBands.length; i++) {
      const y0 = i * bandH;
      ctx.fillStyle = skyBands[i];
      ctx.fillRect(-6, y0, W + 12, bandH + 2);
      // 2x2 pixel checkerboard dither seam between sky bands
      if (i > 0) {
        ctx.fillStyle = skyBands[i - 1];
        for (let dx = -4; dx < W + 8; dx += 4) {
          ctx.fillRect(dx, y0, 2, 2);
          ctx.fillRect(dx + 2, y0 + 2, 2, 1);
        }
      }
    }

    // 2. Twinkling pixel stars & crescent moon (clear in Act I, shrouded by violet storm in Act II)
    if (!isStorm) {
      for (const s of NIGHT_STARS) {
        if (isOmen && s.xFrac > 0.56) continue; // eastern clouds swallowing eastern stars
        const twinkle = Math.sin(t * 2.4 + s.phase);
        if (twinkle < -0.55) continue;
        ctx.fillStyle = s.bright && twinkle > 0.35 ? '#fef9c3' : '#cbd5e1';
        const sx = Math.round(s.xFrac * W);
        const sy = Math.round(s.yFrac * (horizonY - 8));
        ctx.fillRect(sx, sy, 1, 1);
        if (s.bright && twinkle > 0.55) {
          ctx.fillStyle = 'rgba(254, 249, 195, 0.45)';
          ctx.fillRect(sx - 1, sy, 3, 1);
          ctx.fillRect(sx, sy - 1, 1, 3);
        }
      }

      // Crisp pixel crescent moon gleaming in the open night sky between sail and Valenhold
      const moonX = Math.round(W * 0.56);
      const moonY = Math.round(horizonY * 0.28);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(moonX - 3, moonY - 5, 6, 10);
      ctx.fillRect(moonX - 5, moonY - 3, 10, 6);
      ctx.fillStyle = skyBands[0];
      ctx.fillRect(moonX - 1, moonY - 4, 6, 8);
      ctx.fillRect(moonX + 1, moonY - 5, 5, 10);
    }

    // 3. Sculpted pixel cloudbanks (eastern bank charges with eerie violet glow in Beat 1 & Act II!)
    const cloudDrift = Math.round(t * (isStorm ? 14 : 3.5));
    const drawPixelCloud = (cx: number, cy: number, cw: number, ch: number, violetLit: boolean) => {
      const rx = ((cx - cloudDrift) % (W + cw + 40) + (W + cw + 40)) % (W + cw + 40) - cw - 12;
      ctx.fillStyle = isStorm ? '#120821' : '#111c36';
      ctx.fillRect(Math.round(rx), Math.round(cy), cw, ch);
      ctx.fillRect(Math.round(rx + 6), Math.round(cy - Math.round(ch * 0.45)), Math.max(12, cw - 14), Math.round(ch * 0.6));
      ctx.fillRect(Math.round(rx + Math.round(cw * 0.25)), Math.round(cy - Math.round(ch * 0.72)), Math.max(10, Math.round(cw * 0.48)), Math.round(ch * 0.5));
      // Lit underside / arcane rim
      ctx.fillStyle = violetLit
        ? flashIntensity > 0.35
          ? '#e9d5ff'
          : '#a855f7'
        : '#334c7a';
      ctx.fillRect(Math.round(rx + 4), Math.round(cy + ch - 2), Math.max(8, cw - 8), 2);
      if (violetLit) {
        ctx.fillStyle = 'rgba(168, 85, 247, 0.35)';
        ctx.fillRect(Math.round(rx + 2), Math.round(cy + ch), Math.max(8, cw - 4), 2);
      }
    };

    if (isStorm) {
      // Atmospheric violet arcane glow rolling across the eastern storm horizon
      const stormGlow = ctx.createRadialGradient(
        W * 0.78,
        horizonY * 0.65,
        6,
        W * 0.78,
        horizonY * 0.65,
        Math.round(W * 0.38)
      );
      stormGlow.addColorStop(0, 'rgba(168, 85, 247, 0.32)');
      stormGlow.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.fillStyle = stormGlow;
      ctx.fillRect(0, 0, W, horizonY + 12);

      drawPixelCloud(W * 0.18, horizonY * 0.36, 78, 12, true);
      drawPixelCloud(W * 0.52, horizonY * 0.28, 96, 15, true);
      drawPixelCloud(W * 0.85, horizonY * 0.34, 88, 14, true);
      drawPixelCloud(W * 0.36, horizonY * 0.55, 72, 11, true);
    } else if (isOmen) {
      drawPixelCloud(W * 0.24, horizonY * 0.4, 52, 8, false);
      // Tall brooding eastern violet thunderhead looming over Valenhold
      ctx.fillStyle = '#1b0f33';
      ctx.fillRect(Math.round(W * 0.62), Math.round(horizonY * 0.16), Math.round(W * 0.42), Math.round(horizonY * 0.84));
      ctx.fillStyle = '#2c1752';
      ctx.fillRect(Math.round(W * 0.67), Math.round(horizonY * 0.24), Math.round(W * 0.35), Math.round(horizonY * 0.74));
      // Pulsing violet cloud rim
      const pulse = 0.45 + 0.35 * ((Math.sin(t * 4.5) + 1) * 0.5);
      ctx.fillStyle = `rgba(192, 132, 252, ${pulse.toFixed(2)})`;
      ctx.fillRect(Math.round(W * 0.64), Math.round(horizonY * 0.74), Math.round(W * 0.36), 3);
      ctx.fillRect(Math.round(W * 0.72), Math.round(horizonY * 0.52), Math.round(W * 0.26), 2);
    } else {
      drawPixelCloud(W * 0.22, horizonY * 0.38, 48, 7, false);
      drawPixelCloud(W * 0.62, horizonY * 0.3, 56, 8, false);
    }

    // 4. Jagged Pixel Violet Lightning Forks (Beat 1 flicker + Act II recurring bolts + Impact mast strike!)
    if ((isStorm && flashIntensity > 0.35) || (isOmen && flashIntensity > 0.15)) {
      const boltX = isImpact
        ? Math.round(W * 0.22)
        : isStorm
          ? Math.round(W * (0.72 + Math.sin(Math.floor(t * 2.5)) * 0.12))
          : Math.round(W * 0.84);
      const boltEndY = isImpact ? Math.round(H * 0.54) : horizonY + 4;
      this.drawPixelLightningBolt(ctx, boltX, 2, boltEndY, isImpact ? 3 : 2);
    } else if (isStorm) {
      // Crackling distant sheet-lightning vein threading along the storm thunderhead between main strikes
      const arcX = Math.round(W * (0.68 + Math.sin(t * 1.4) * 0.08));
      this.drawPixelLightningBolt(ctx, arcX, 4, Math.round(horizonY * 0.88), 1);
    }

    // 5. Distant Eastern Coastline: Valenhold Haven + Harbor Beacon (Act I) OR Looming Starfall Reef (Act II)
    const coastBaseX = Math.round(W * 0.73);
    if (!isStorm) {
      // Distant Valenhold headland & castle silhouette
      ctx.fillStyle = '#0c1529';
      ctx.fillRect(coastBaseX, horizonY - 5, Math.round(W * 0.3), 7);
      ctx.fillRect(coastBaseX + 12, horizonY - 10, Math.round(W * 0.22), 6);
      // Valenhold Keep twin towers
      ctx.fillRect(coastBaseX + 34, horizonY - 19, 7, 11);
      ctx.fillRect(coastBaseX + 44, horizonY - 16, 6, 8);
      ctx.fillRect(coastBaseX + 36, horizonY - 22, 3, 3);
      // Warm tiny town window lights
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(coastBaseX + 26, horizonY - 7, 2, 1);
      ctx.fillRect(coastBaseX + 36, horizonY - 13, 1, 2);
      ctx.fillRect(coastBaseX + 46, horizonY - 11, 1, 2);
      ctx.fillRect(coastBaseX + 54, horizonY - 7, 2, 1);

      // Valenhold Harbor Lighthouse Tower & pulsing warm amber beacon!
      const lx = coastBaseX + 16;
      const ly = horizonY - 18;
      ctx.fillStyle = '#18243d';
      ctx.fillRect(lx, ly, 4, 14);
      ctx.fillStyle = '#334155';
      ctx.fillRect(lx + 1, ly + 1, 2, 12);

      const beaconPulse = 0.72 + 0.28 * Math.sin(t * 3.2);
      ctx.fillStyle = `rgba(251, 191, 36, ${(0.24 * beaconPulse).toFixed(2)})`;
      ctx.fillRect(lx - 7, ly - 5, 18, 12);
      ctx.fillStyle = `rgba(253, 224, 71, ${(0.55 * beaconPulse).toFixed(2)})`;
      ctx.fillRect(lx - 3, ly - 3, 10, 7);
      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(lx, ly - 1, 4, 3);
    } else {
      // Jagged basalt Starfall Reef crags dead ahead in the surging breakers!
      const reefShift = isImpact ? -Math.round(impactElapsed * 42) : -Math.round(Math.sin(t * 0.8) * 3);
      const rx = Math.round(W * 0.71) + reefShift;
      ctx.fillStyle = '#0d0919';
      ctx.fillRect(rx, horizonY - 6, 38, 18);
      ctx.fillRect(rx + 6, horizonY - 15, 16, 12);
      ctx.fillRect(rx + 10, horizonY - 21, 7, 7);
      ctx.fillRect(rx + 24, horizonY - 12, 11, 9);
      // Violet lightning edge-glint on wet reef crags
      ctx.fillStyle = flashIntensity > 0.35 ? '#d8b4fe' : '#4c1d95';
      ctx.fillRect(rx + 10, horizonY - 21, 2, 12);
      ctx.fillRect(rx + 6, horizonY - 15, 2, 9);
      ctx.fillRect(rx + 24, horizonY - 12, 2, 7);
      // Violent white-lavender surf smashing against the reef base
      const surfBob = Math.round(Math.sin(t * 11) * 2);
      ctx.fillStyle = flashIntensity > 0.4 ? '#f5d0fe' : '#cbd5e1';
      ctx.fillRect(rx - 4, horizonY + 3 + surfBob, 44, 3);
      ctx.fillRect(rx + 2, horizonY + surfBob, 14, 3);
      ctx.fillRect(rx + 22, horizonY + 1 - surfBob, 16, 2);
    }

    // 6. Rolling Pixel Sapphire Strait Ocean (horizonY .. deck/rail)
    const railYBase = Math.round(H * 0.5);
    const seaBands = isStorm
      ? flashIntensity > 0.45
        ? ['#24194a', '#2e225c', '#3d2c75', '#2a1d54']
        : ['#0b1026', '#111a3b', '#16234f', '#1c2d61']
      : ['#091730', '#0e2245', '#15315e', '#1c4075'];

    const seaHeight = Math.max(24, H - horizonY);
    const seaBandH = Math.ceil(seaHeight / seaBands.length);
    for (let i = 0; i < seaBands.length; i++) {
      ctx.fillStyle = seaBands[i];
      ctx.fillRect(-6, horizonY + i * seaBandH, W + 12, seaBandH + 2);
    }

    // Animated pixel wave ridges & foam flecks
    const waveSpeed = isStorm ? 42 : isOmen ? 18 : 11;
    for (let row = 0; row < 6; row++) {
      const wy = horizonY + 3 + row * 7;
      if (wy > railYBase + 16) break;
      const waveLen = 14 + row * 4;
      const gap = 36 + row * 8;
      const offset = Math.round((t * waveSpeed * (0.7 + row * 0.16) + row * 27) % gap);
      ctx.fillStyle =
        isStorm && flashIntensity > 0.4
          ? '#e9d5ff'
          : row < 2
            ? 'rgba(148, 197, 255, 0.42)'
            : isStorm
              ? 'rgba(226, 232, 240, 0.72)'
              : 'rgba(186, 230, 253, 0.48)';
      for (let wx = -gap; wx < W + gap; wx += gap) {
        const crestY = wy + (isStorm ? Math.round(Math.sin(t * 7 + wx * 0.08 + row) * 2) : 0);
        ctx.fillRect(wx - offset, crestY, waveLen, isStorm && row > 2 ? 2 : 1);
      }
    }

    // Sparkling amber reflection path from Valenhold's harbor beacon across the dark water
    if (!isStorm) {
      const lx = coastBaseX + 18;
      for (let r = 0; r < 5; r++) {
        const ry = horizonY + 3 + r * 5;
        const rw = 5 + r * 2;
        const rx = lx - Math.round(rw * 0.5) + Math.round(Math.sin(t * 3.5 + r * 1.4) * 2);
        ctx.fillStyle = r < 2 ? 'rgba(254, 240, 138, 0.7)' : 'rgba(251, 191, 36, 0.42)';
        ctx.fillRect(rx, ry, rw, 1);
      }
    }

    // 7. THE PACKET SLOOP DAWNRUNNER (Foreground Ship Deck, Mast, Sail, Rail, Props & Characters)
    const shipBobY = isImpact
      ? Math.round(Math.sin(impactElapsed * 38) * 5 + impactElapsed * 8)
      : isStorm
        ? Math.round(Math.sin(t * 4.4) * 3.2)
        : Math.round(Math.sin(t * 1.9) * 1.4);

    const railY = railYBase + shipBobY;
    const deckY = railY + 13;
    const mastX = Math.round(W * 0.16);

    // 7a. Back rope shrouds & ratlines rising from rail to top of mast
    ctx.fillStyle = '#5c4328';
    for (let step = 0; step < 18; step++) {
      const frac = step / 17;
      const sx1 = Math.round(mastX + 1 - frac * 24);
      const sx2 = Math.round(mastX + 3 - frac * 12);
      const sy = Math.round(4 + frac * (railY - 2));
      ctx.fillRect(sx1, sy, 1, 4);
      ctx.fillRect(sx2, sy, 1, 4);
      if (step % 2 === 1) {
        ctx.fillStyle = '#785a3a';
        ctx.fillRect(sx1, sy + 1, Math.max(2, sx2 - sx1 + 1), 1);
        ctx.fillStyle = '#5c4328';
      }
    }

    // 7b. Tall weathered pine mast & yardarm (cracks and leans on reef impact!)
    const mastLean = isImpact ? Math.round(impactElapsed * 24) : 0;
    const mastTopY = 0;
    const mastH = deckY + 10;
    for (let my = mastTopY; my < mastH; my += 4) {
      const leanFrac = Math.max(0, 1 - my / Math.max(1, mastH));
      const mx = mastX + Math.round(mastLean * leanFrac);
      ctx.fillStyle = '#241409';
      ctx.fillRect(mx - 4, my, 9, 5);
      ctx.fillStyle = '#6b4226';
      ctx.fillRect(mx - 3, my, 7, 5);
      ctx.fillStyle = '#8f5d38';
      ctx.fillRect(mx - 2, my, 2, 5);
      ctx.fillStyle = '#472a15';
      ctx.fillRect(mx + 2, my, 2, 5);
    }
    // Iron mast bands
    ctx.fillStyle = '#475569';
    ctx.fillRect(mastX - 4, railY - 22, 9, 2);
    ctx.fillRect(mastX - 4, railY + 2, 9, 2);

    // Cross yardarm & billowing Valenhold-blue & cream striped sail (frames left side cleanly clear of Hero!)
    const yardY = Math.max(8, Math.round(H * 0.08)) + shipBobY;
    const sailW = Math.round(W * 0.21);
    const sailH = Math.max(28, railY - yardY - 18);
    const puff = Math.round(Math.sin(t * (isStorm ? 12 : 2.6)) * (isStorm ? 4 : 1.5));

    // Yardarm spar
    ctx.fillStyle = '#241409';
    ctx.fillRect(mastX - 18, yardY - 2, sailW + 24, 5);
    ctx.fillStyle = '#784c2c';
    ctx.fillRect(mastX - 17, yardY - 1, sailW + 22, 3);
    ctx.fillStyle = '#9c6740';
    ctx.fillRect(mastX - 16, yardY - 1, sailW + 20, 1);

    // Billowing canvas sail strips
    const stripCount = 10;
    for (let s = 0; s < stripCount; s++) {
      const frac = s / (stripCount - 1);
      const sy = yardY + 3 + Math.round(frac * sailH);
      const sh = Math.ceil(sailH / stripCount) + 1;
      const belly = Math.round(Math.sin(frac * Math.PI) * (7 + puff));
      const sx = mastX - 12 + belly;
      const sw = Math.max(18, sailW + Math.round(belly * 0.55));
      const isBlueStripe = s === 3 || s === 4 || s === 7;

      ctx.fillStyle = '#1b1410';
      ctx.fillRect(sx - 1, sy, sw + 2, sh);
      ctx.fillStyle = isBlueStripe
        ? isStorm && flashIntensity > 0.45
          ? '#6d5ba8'
          : '#255282'
        : isStorm && flashIntensity > 0.45
          ? '#ece4f8'
          : '#ded2bc';
      ctx.fillRect(sx, sy, sw, sh);
      // Cloth highlight edge on windward side
      ctx.fillStyle = isBlueStripe ? '#3b73ad' : '#f5efe2';
      ctx.fillRect(sx + 2, sy, Math.max(4, Math.round(sw * 0.32)), sh);
      // Cloth shadow crease
      ctx.fillStyle = isBlueStripe ? '#163557' : '#b8a88e';
      ctx.fillRect(sx + sw - 6, sy, 5, sh);
    }

    // 7c. Swaying Brass Deck Lantern hanging from mast iron bracket
    const lanternSway = Math.round(Math.sin(t * (isStorm ? 7.5 : 2.3)) * (isStorm ? 3.5 : 1.2));
    const lanternX = mastX + 16 + lanternSway;
    const lanternY = railY - 14;
    // Iron arm bracket
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(mastX + 4, railY - 21, 13, 2);
    ctx.fillRect(mastX + 15, railY - 21, 2, 7);
    // Warm amber glow halo around lantern
    const lanternFlicker = 0.85 + 0.15 * Math.sin(t * 14);
    const lGlow = ctx.createRadialGradient(lanternX + 2, lanternY + 3, 2, lanternX + 2, lanternY + 3, 38);
    lGlow.addColorStop(0, `rgba(253, 224, 71, ${(0.34 * lanternFlicker).toFixed(2)})`);
    lGlow.addColorStop(0.5, `rgba(245, 158, 11, ${(0.14 * lanternFlicker).toFixed(2)})`);
    lGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = lGlow;
    ctx.fillRect(lanternX - 36, lanternY - 34, 76, 76);
    // Crisp pixel lantern casing
    ctx.fillStyle = '#1c140f';
    ctx.fillRect(lanternX - 1, lanternY - 1, 8, 10);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(lanternX, lanternY, 6, 2);
    ctx.fillRect(lanternX, lanternY + 7, 6, 1);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(lanternX + 1, lanternY + 2, 4, 5);
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(lanternX + 2, lanternY + 3, 2, 3);

    // 7d. Starboard Wooden Gunwale Rail & Turned Stanchions (ocean visible cleanly between posts!)
    const railEndX = Math.round(W * 0.94);
    // Turned vertical rail posts
    for (let pxPos = 8; pxPos < railEndX; pxPos += 22) {
      ctx.fillStyle = '#241409';
      ctx.fillRect(pxPos, railY + 2, 5, 12);
      ctx.fillStyle = '#633c20';
      ctx.fillRect(pxPos + 1, railY + 2, 3, 11);
      ctx.fillStyle = '#875734';
      ctx.fillRect(pxPos + 1, railY + 2, 1, 11);
    }
    // Lower knee-rail beam
    ctx.fillStyle = '#241409';
    ctx.fillRect(-4, railY + 9, railEndX + 8, 5);
    ctx.fillStyle = '#54331a';
    ctx.fillRect(-4, railY + 10, railEndX + 8, 3);
    // Top gunwale hand-rail cap with warm top bevel
    ctx.fillStyle = '#241409';
    ctx.fillRect(-4, railY - 1, railEndX + 10, 6);
    ctx.fillStyle = '#734828';
    ctx.fillRect(-4, railY, railEndX + 10, 4);
    ctx.fillStyle = '#9e693e';
    ctx.fillRect(-4, railY, railEndX + 10, 1);
    // Rising wooden bow stempost on far right
    ctx.fillStyle = '#241409';
    ctx.fillRect(railEndX - 2, railY - 10, 12, 26);
    ctx.fillStyle = '#694022';
    ctx.fillRect(railEndX, railY - 9, 8, 24);
    ctx.fillStyle = '#8f5b34';
    ctx.fillRect(railEndX + 1, railY - 8, 3, 22);

    // 7e. Planked Weathered-Oak Deck Floor (deckY .. H)
    const plankColors = ['#59361c', '#4f2f18', '#633d20', '#54321a'];
    let rowIdx = 0;
    for (let py = deckY; py < H + 8; py += 6) {
      ctx.fillStyle = plankColors[rowIdx % plankColors.length];
      ctx.fillRect(-6, py, W + 12, 5);
      // Subtle top plank edge highlight
      ctx.fillStyle = 'rgba(196, 149, 98, 0.14)';
      ctx.fillRect(-6, py, W + 12, 1);
      // Dark seam groove between planks
      ctx.fillStyle = '#26150a';
      ctx.fillRect(-6, py + 5, W + 12, 1);
      // Staggered vertical plank butt-joints & iron nails
      const seamStep = 46;
      const offset = (rowIdx * 19) % seamStep;
      for (let sx = offset; sx < W + 8; sx += seamStep) {
        ctx.fillStyle = '#2b180b';
        ctx.fillRect(sx, py, 1, 5);
        ctx.fillStyle = '#1f1209';
        ctx.fillRect(sx - 2, py + 2, 1, 1);
        ctx.fillRect(sx + 2, py + 2, 1, 1);
      }
      rowIdx++;
    }

    // Warm deck light pool from hanging lantern
    const deckGlow = ctx.createRadialGradient(
      lanternX + 16,
      deckY + 12,
      4,
      lanternX + 16,
      deckY + 12,
      Math.round(W * 0.24)
    );
    deckGlow.addColorStop(0, `rgba(251, 191, 36, ${(0.22 * lanternFlicker).toFixed(2)})`);
    deckGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = deckGlow;
    ctx.fillRect(0, deckY, W, H - deckY);

    // 7f. Storytelling Deck Props: Lashed Supply Barrel, Coiled Rope, Hero's Travel Sea Chest & Ship's Helm Wheel!
    // Supply barrel & coiled rope left of mast
    const barrelX = Math.round(W * 0.08);
    const barrelY = deckY - 6;
    ctx.fillStyle = '#1c1108';
    ctx.fillRect(barrelX - 1, barrelY - 1, 16, 19);
    ctx.fillStyle = '#6e4324';
    ctx.fillRect(barrelX, barrelY, 14, 17);
    ctx.fillStyle = '#8f5b34';
    ctx.fillRect(barrelX + 2, barrelY + 1, 4, 15);
    ctx.fillStyle = '#475569';
    ctx.fillRect(barrelX, barrelY + 3, 14, 2);
    ctx.fillRect(barrelX, barrelY + 12, 14, 2);
    // Braided coiled hemp mooring rope stacked by the mast
    const ropeX = Math.round(W * 0.14);
    const ropeY = deckY + 4;
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.fillRect(ropeX - 1, ropeY + 7, 15, 2);
    // Bottom & middle stacked rope coils with dark twine groove
    ctx.fillStyle = '#291a0d';
    ctx.fillRect(ropeX - 1, ropeY + 1, 14, 7);
    ctx.fillRect(ropeX + 1, ropeY - 1, 10, 4);
    ctx.fillStyle = '#a38150';
    ctx.fillRect(ropeX, ropeY + 4, 12, 3);
    ctx.fillStyle = '#c4a26e';
    ctx.fillRect(ropeX, ropeY + 2, 12, 2);
    ctx.fillRect(ropeX + 2, ropeY, 8, 2);
    ctx.fillStyle = '#e0c392';
    ctx.fillRect(ropeX + 3, ropeY, 4, 1);
    ctx.fillRect(ropeX + 1, ropeY + 2, 3, 1);
    ctx.fillRect(ropeX + 7, ropeY + 2, 3, 1);
    // Dark inner coil center & braid ticks
    ctx.fillStyle = '#5c4124';
    ctx.fillRect(ropeX + 4, ropeY + 1, 4, 1);
    ctx.fillRect(ropeX + 4, ropeY + 4, 1, 2);
    ctx.fillRect(ropeX + 8, ropeY + 4, 1, 2);
    // Loose rope tail curving across plank
    ctx.fillStyle = '#a38150';
    ctx.fillRect(ropeX + 12, ropeY + 5, 4, 1);
    ctx.fillRect(ropeX + 15, ropeY + 6, 3, 1);

    // Hero's strapped oak Travel Sea Chest (slides slightly during Act II storm!)
    const chestSlide = isImpact ? Math.round(impactElapsed * 18) : isStorm ? Math.round(Math.sin(t * 5) * 2) : 0;
    const chestX = Math.round(W * 0.31) + chestSlide;
    const chestY = deckY - 3;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(chestX - 1, chestY + 13, 24, 3);
    ctx.fillStyle = '#1c1108';
    ctx.fillRect(chestX - 1, chestY - 1, 22, 15);
    ctx.fillStyle = '#6b4020';
    ctx.fillRect(chestX, chestY, 20, 13);
    ctx.fillStyle = '#8c562c';
    ctx.fillRect(chestX + 1, chestY + 1, 18, 4);
    ctx.fillStyle = '#3d2210';
    ctx.fillRect(chestX, chestY + 5, 20, 1);
    // Brass corner bands & padlock clasp
    ctx.fillStyle = '#d97706';
    ctx.fillRect(chestX + 2, chestY, 2, 13);
    ctx.fillRect(chestX + 16, chestY, 2, 13);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(chestX + 9, chestY + 4, 3, 4);

    // Ship's spoked Helm Wheel & Compass Binnacle near starboard aft
    const helmX = Math.round(W * 0.68);
    const helmY = deckY - 11;
    // Binnacle timber post
    ctx.fillStyle = '#1c1108';
    ctx.fillRect(helmX - 4, helmY + 7, 9, 17);
    ctx.fillStyle = '#5c371c';
    ctx.fillRect(helmX - 3, helmY + 8, 7, 15);
    // Glowing brass compass dome atop binnacle (pulses violet during storm!)
    ctx.fillStyle = isStorm || isOmen ? '#c084fc' : '#fde047';
    ctx.fillRect(helmX - 2, helmY + 5, 5, 3);
    // Wooden helm wheel rim & spokes
    ctx.fillStyle = '#241409';
    ctx.fillRect(helmX - 9, helmY - 5, 19, 19);
    ctx.fillStyle = '#7c4d29';
    ctx.fillRect(helmX - 8, helmY - 4, 17, 17);
    ctx.fillStyle = '#0e2245'; // cutout center showing sea behind spokes
    ctx.fillRect(helmX - 6, helmY - 2, 13, 13);
    // Spokes + brass hub
    ctx.fillStyle = '#8f5b34';
    ctx.fillRect(helmX, helmY - 6, 1, 21);
    ctx.fillRect(helmX - 10, helmY + 4, 21, 1);
    ctx.fillRect(helmX - 6, helmY - 2, 2, 2);
    ctx.fillRect(helmX + 5, helmY - 2, 2, 2);
    ctx.fillRect(helmX - 6, helmY + 9, 2, 2);
    ctx.fillRect(helmX + 5, helmY + 9, 2, 2);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(helmX - 1, helmY + 3, 3, 3);

    // 8. REAL LUTIK CHARACTER SPRITES STANDING ON THE DAWNRUNNER DECK!
    const spriteScale = H >= 230 ? 1.55 : 1.32;
    const drawSize = Math.round(48 * spriteScale);
    const feetY = deckY + 18;

    // 8a. Your Newly-Created Hero (center-left looking east toward Valenhold Haven!)
    const heroSprite = isStorm
      ? (this.heroDeckBraceSprite ?? this.heroDeckCalmSprite)
      : this.heroDeckCalmSprite;
    const heroX = Math.round(W * 0.44);
    const heroIdleBob = isStorm ? Math.round(Math.sin(t * 9) * 1.2) : Math.round(Math.sin(t * 2.2) * 0.6);
    if (heroSprite) {
      // Deck contact shadow under boots
      ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.fillRect(heroX - Math.round(drawSize * 0.24), feetY - 3, Math.round(drawSize * 0.48), 5);
      ctx.drawImage(
        heroSprite,
        Math.round(heroX - drawSize * 0.5),
        Math.round(feetY - drawSize + 4 + heroIdleBob),
        drawSize,
        drawSize
      );
    }

    // 8b. Captain Marlowe standing right beside the rail & helm wheel!
    const captainSprite = isStorm
      ? (this.captainWork0 ?? this.captainIdle0)
      : isOmen
        ? (this.captainWork0 ?? this.captainIdle0)
        : Math.sin(t * 1.1) > 0.92
          ? (this.captainBlink ?? this.captainIdle0)
          : Math.floor(t * 1.8) % 2 === 0
            ? this.captainIdle0
            : (this.captainIdle1 ?? this.captainIdle0);
    const capX = Math.round(W * 0.58);
    const capBob = isStorm ? Math.round(Math.cos(t * 8.5) * 1.2) : 0;
    if (captainSprite) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.fillRect(capX - Math.round(drawSize * 0.24), feetY - 3, Math.round(drawSize * 0.48), 5);
      ctx.drawImage(
        captainSprite,
        Math.round(capX - drawSize * 0.5),
        Math.round(feetY - drawSize + 4 + capBob),
        drawSize,
        drawSize
      );
    }

    // 9. Slanting Pixel Rain & Foaming Storm Spray (light drizzle in Beat 1 omen, roaring sheets in Act II!)
    if (isOmen || isStorm) {
      const dropCount = isStorm ? STORM_RAIN.length : 18;
      ctx.fillStyle =
        flashIntensity > 0.4
          ? 'rgba(243, 232, 255, 0.85)'
          : isStorm
            ? 'rgba(196, 181, 253, 0.52)'
            : 'rgba(186, 230, 253, 0.32)';
      for (let i = 0; i < dropCount; i++) {
        const drop = STORM_RAIN[i];
        const rx = (((drop.xFrac - t * drop.speed * (isStorm ? 0.55 : 0.22)) % 1) + 1) % 1;
        const ry = (((drop.yFrac + t * drop.speed * (isStorm ? 1.15 : 0.65)) % 1) + 1) % 1;
        const pxX = Math.round(rx * W);
        const pxY = Math.round(ry * H);
        // Diagonal 1px stepped rain streak
        for (let seg = 0; seg < drop.len; seg++) {
          ctx.fillRect(pxX - Math.floor(seg * 0.55), pxY + seg, 1, 1);
        }
      }
    }

    // Foaming breaker spray & splinter bursts during Act II storm & reef collision!
    if (isStorm) {
      const sprayCount = isImpact ? 24 : 10;
      for (let i = 0; i < sprayCount; i++) {
        const p = (t * (isImpact ? 2.4 : 1.1) + i * 0.17) % 1;
        const sx = Math.round(W * (0.94 - p * (isImpact ? 0.78 : 0.36)));
        const sy = Math.round(railY + 6 - Math.sin(p * Math.PI) * (isImpact ? 32 : 16) + ((i * 7) % 11) - 5);
        ctx.fillStyle = isImpact && i % 3 === 0 ? '#8f5b34' : '#e0f2fe';
        ctx.fillRect(sx, sy, isImpact && i % 3 === 0 ? 4 : 2, 2);
      }
    }

    // 10. Violet Lightning Screen Illumination & Subtle Bottom Darkening for Dialogue Legibility
    if (flashIntensity > 0.02) {
      ctx.fillStyle = `rgba(216, 180, 254, ${(flashIntensity * 0.42).toFixed(2)})`;
      ctx.fillRect(-6, -6, W + 12, H + 12);
    }

    const bottomGrad = ctx.createLinearGradient(0, Math.round(H * 0.64), 0, H);
    bottomGrad.addColorStop(0, 'rgba(7, 9, 18, 0)');
    bottomGrad.addColorStop(1, 'rgba(7, 9, 18, 0.72)');
    ctx.fillStyle = bottomGrad;
    ctx.fillRect(-6, Math.round(H * 0.64), W + 12, Math.round(H * 0.38));

    ctx.restore();
  }

  /**
   * Renders a crisp stepped pixel-art jagged violet arcane lightning fork.
   */
  private drawPixelLightningBolt(
    ctx: CanvasRenderingContext2D,
    startX: number,
    startY: number,
    endY: number,
    coreWidth: number
  ): void {
    const steps = 11;
    let curX = startX;
    let curY = startY;
    const stepH = Math.max(4, Math.ceil((endY - startY) / steps));
    const offsets = [-6, 8, -10, 7, -8, 11, -7, 5, -9, 6, -4];

    for (let i = 0; i < steps; i++) {
      const nextX = curX + offsets[i % offsets.length];
      const nextY = Math.min(endY, curY + stepH);
      const segSteps = Math.max(4, Math.abs(nextX - curX) + (nextY - curY));
      for (let s = 0; s <= segSteps; s++) {
        const f = s / segSteps;
        const bx = Math.round(curX + (nextX - curX) * f);
        const by = Math.round(curY + (nextY - curY) * f);
        ctx.fillStyle = 'rgba(168, 85, 247, 0.58)';
        ctx.fillRect(bx - coreWidth, by, coreWidth * 2 + 2, 2);
        ctx.fillStyle = '#fae8ff';
        ctx.fillRect(bx, by, coreWidth, 2);
      }
      // Small secondary side fork mid-bolt
      if (i === 4 || i === 7) {
        const dir = i === 4 ? 1 : -1;
        for (let b = 1; b <= 10; b++) {
          ctx.fillStyle = 'rgba(192, 132, 252, 0.72)';
          ctx.fillRect(curX + dir * b * 2, curY + b, 2, 1);
        }
      }
      curX = nextX;
      curY = nextY;
    }
  }

  /**
   * Act III: Translucent coastal dawn atmosphere drawn gently over the REAL live
   * Starfall Landing pixel-art world (showing the smashed Dawnrunner hull, your
   * newly-created hero, and Elder Lyra's watchhouse just to the east).
   */
  private drawShoreDawnVeil(elapsed: number, highlightEastLantern: boolean): void {
    const ctx = this.els.canvas.getContext('2d');
    if (!ctx) return;

    const W = this.els.canvas.width;
    const H = this.els.canvas.height;
    ctx.clearRect(0, 0, W, H);

    const dawnClear = Math.min(1, elapsed / 1.9);

    // 1. Subtle fading post-storm outer vignette framing the live world
    const outerVig = ctx.createRadialGradient(
      W * 0.48,
      H * 0.44,
      Math.min(W, H) * 0.24,
      W * 0.5,
      H * 0.5,
      Math.max(W, H) * 0.74
    );
    outerVig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    outerVig.addColorStop(0.68, `rgba(14, 18, 34, ${(0.2 - dawnClear * 0.08).toFixed(2)})`);
    outerVig.addColorStop(1, `rgba(7, 9, 18, ${(0.58 - dawnClear * 0.16).toFixed(2)})`);
    ctx.fillStyle = outerVig;
    ctx.fillRect(0, 0, W, H);

    // 2. Warm golden sunrise wash streaming gently from Elder Lyra's eastern watchhouse side
    const eastIntensity = highlightEastLantern ? 0.24 + 0.06 * Math.sin(elapsed * 3.4) : 0.17;
    const eastGlow = ctx.createRadialGradient(W * 0.94, H * 0.24, 12, W * 0.94, H * 0.24, Math.max(W, H) * 0.62);
    eastGlow.addColorStop(0, `rgba(254, 240, 138, ${(eastIntensity * dawnClear).toFixed(2)})`);
    eastGlow.addColorStop(0.45, `rgba(251, 191, 36, ${(0.09 * dawnClear).toFixed(2)})`);
    eastGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = eastGlow;
    ctx.fillRect(0, 0, W, H);

    // 3. Soft low-opacity coastal sea-mist wisps drifting inland
    for (const wisp of MIST_WISPS) {
      const x = (((wisp.xFrac + elapsed * wisp.speed) % 1.35) - 0.18) * W;
      const y = wisp.yFrac * H + Math.sin(elapsed * 0.7 + wisp.phase) * 8;
      const rw = wisp.widthFrac * W;
      const rh = Math.max(18, H * 0.055);
      const mistGrad = ctx.createRadialGradient(x, y, 2, x, y, rw * 0.5);
      mistGrad.addColorStop(0, `rgba(226, 232, 240, ${(0.07 - dawnClear * 0.025).toFixed(3)})`);
      mistGrad.addColorStop(1, 'rgba(226, 232, 240, 0)');
      ctx.fillStyle = mistGrad;
      ctx.fillRect(x - rw * 0.5, y - rh, rw, rh * 2);
    }

    // 4. Delicate sunlit sea-spray & morning glints
    for (const p of DAWN_SPRAY) {
      const mx = (((p.xFrac + elapsed * p.speedX) % 1) + 1) % 1;
      const my = (((p.yFrac + elapsed * p.speedY) % 1) + 1) % 1;
      const alpha = (0.14 + 0.32 * ((Math.sin(elapsed * 2.6 + p.phase) + 1) * 0.5)) * dawnClear;
      ctx.fillStyle = `rgba(254, 243, 199, ${alpha.toFixed(2)})`;
      ctx.fillRect(Math.round(mx * W), Math.round(my * H), p.size, p.size);
    }
  }
}
