import type {
  DialogueBeat,
  DialogueReplyOption,
  NpcDialogueChoice,
  NpcDialoguePayload,
  PlayerState
} from '@lutik/shared';
import { getCharacterSprite } from '../characterSprites';

type HeroEquippedAppearance = NonNullable<Parameters<typeof getCharacterSprite>[2]>;

export interface ActiveWorldDialogueSpeaker {
  npcId: string;
  speaker: 'npc' | 'player';
}

export interface RpgDialogueBarCallbacks {
  getNpcSpriteUrl: (spriteKey: string) => string | null;
  onAction: (
    npcId: string,
    action: 'accept_quest' | 'advance_quest' | 'open_service' | 'close' | 'tutorial_complete' | 'tutorial_skip',
    questId?: string,
    riddleOptionId?: string
  ) => void;
  onMarkNpcMet: (npcId: string) => void;
  onPlayUiTick?: () => void;
}

type DialoguePhase = 'beats' | 'menu';

interface PendingAfterBeats {
  kind: 'to_menu' | 'auto_service' | 'execute_choice';
  choice?: NpcDialogueChoice;
}

const OPEN_INPUT_GUARD_MS = 280;
const BEAT_ADVANCE_GUARD_MS = 140;
const FOOTER_BUTTON_GUARD_MS = 110;
const TYPEWRITER_STEP_MS = 12;
const TYPEWRITER_CHARS_PER_TICK = 2;

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildEquippedAppearance(player: PlayerState): HeroEquippedAppearance {
  const eq = player.equipment;
  return {
    weapon: eq.weapon?.templateId,
    offhand: eq.offhand?.templateId,
    armor: eq.armor?.templateId,
    helm: eq.helm?.templateId,
    boots: eq.boots?.templateId,
    ring: eq.ring?.templateId,
    cape: eq.cape?.templateId,
    gloves: eq.gloves?.templateId,
    amulet: eq.amulet?.templateId
  };
}

function extractNpcShortTag(npcName: string): string {
  return (
    npcName
      .split('(')[0]
      .split(/\s+the\s+/i)[0]
      .replace(
        /^(Sister|Brother|Vaultkeeper|Clerk|Sir|Dame|Lady|Lord|Archmage|Huntmaster|Slayer\s+Master|Master|Captain|Keeper|Stylist|Librarian|Archivist|Angler|Woodsman|Forester|Miner|Quartermaster|Blacksmith|Elder|Old|Apprentice|Mystic|Harbormaster|Dockhand|Prospector|Shopkeeper|Baker|Miller|Scout|Ranger|Warden|Herbalist|Nomad\s+Sage|Frostwarden)\s+/i,
        ''
      )
      .trim()
      .split(/\s+/)[0] || npcName
  );
}

/**
 * Two-sided bottom cinematic RPG conversation bar.
 * Keeps the outer dialogue stage & portraits mounted in place so transitioning between
 * First-Meeting Intros, chained Quest Conversations, and NPC Choices is completely flicker-free,
 * protected against mobile pointerdown->click ghost taps, and naturally paced.
 */
export class RpgDialogueBar {
  private readonly overlayEl: HTMLElement;
  private readonly gameScreenEl: HTMLElement;
  private readonly callbacks: RpgDialogueBarCallbacks;

  private payload: NpcDialoguePayload | null = null;
  private playerSnapshot: PlayerState | null = null;
  private heroPortraitUrl: string | null = null;
  private npcPortraitUrl: string | null = null;

  private phase: DialoguePhase = 'menu';
  private beats: DialogueBeat[] = [];
  private beatIdx = 0;
  private pendingAfterBeats: PendingAfterBeats = { kind: 'to_menu' };
  private activeBadge = '';

  private fullText = '';
  private revealedChars = 0;
  private typeTimer: number | null = null;
  private markedMetThisSession = false;
  private talkedInSession = false;
  private lastReplyTopic: string | null = null;

  private openedAtMs = 0;
  private beatStartedAtMs = 0;
  private typingFinishedAtMs = 0;
  private footerShownAtMs = 0;
  private lastFooterSig = '';
  private acceptOfferConfirmed = false;

  constructor(overlayEl: HTMLElement, gameScreenEl: HTMLElement, callbacks: RpgDialogueBarCallbacks) {
    this.overlayEl = overlayEl;
    this.gameScreenEl = gameScreenEl;
    this.callbacks = callbacks;

    // Prevent any touch/click on the dialogue backdrop from leaking through to the world canvas
    this.overlayEl.addEventListener('pointerdown', (ev) => {
      ev.stopPropagation();
    });
  }

  public isOpen(): boolean {
    return this.payload !== null && !this.overlayEl.hidden;
  }

  public isOpenForNpc(npcId: string): boolean {
    return this.isOpen() && this.payload?.npc.id === npcId;
  }

  public getActiveWorldSpeaker(): ActiveWorldDialogueSpeaker | null {
    if (!this.payload || this.overlayEl.hidden) return null;
    if (this.phase === 'beats') {
      const beat = this.beats[this.beatIdx];
      if (!beat) return { npcId: this.payload.npc.id, speaker: 'npc' };
      return { npcId: this.payload.npc.id, speaker: beat.speaker };
    }
    return { npcId: this.payload.npc.id, speaker: 'npc' };
  }

  public open(payload: NpcDialoguePayload, player: PlayerState): void {
    this.clearTypeTimer();
    this.payload = payload;
    this.playerSnapshot = player;
    this.markedMetThisSession = false;
    this.talkedInSession = false;
    this.lastReplyTopic = null;
    this.acceptOfferConfirmed = false;
    this.openedAtMs = performance.now();
    this.beatStartedAtMs = this.openedAtMs;
    this.typingFinishedAtMs = 0;
    this.footerShownAtMs = 0;
    this.lastFooterSig = '';
    this.npcPortraitUrl = this.callbacks.getNpcSpriteUrl(payload.npc.sprite);
    this.heroPortraitUrl = this.renderHeroPortraitUrl(player);

    this.gameScreenEl.classList.add('has-rpg-dialogue');
    this.overlayEl.hidden = false;
    this.mountShell();

    if (payload.introBeats && payload.introBeats.length > 0) {
      this.activeBadge = 'First Meeting';
      this.startBeats(
        payload.introBeats,
        payload.autoOpenService ? { kind: 'auto_service' } : { kind: 'to_menu' }
      );
    } else {
      this.activeBadge = payload.questBadge ?? '';
      this.enterMenuMode();
    }
  }

  public close(): void {
    this.clearTypeTimer();
    this.payload = null;
    this.beats = [];
    this.beatIdx = 0;
    this.activeBadge = '';
    this.lastFooterSig = '';
    this.talkedInSession = false;
    this.lastReplyTopic = null;
    this.acceptOfferConfirmed = false;
    this.overlayEl.hidden = true;
    this.overlayEl.innerHTML = '';
    this.gameScreenEl.classList.remove('has-rpg-dialogue');
  }

  public handleKeyDown(key: string): boolean {
    if (!this.isOpen()) return false;
    if (key === 'Escape') {
      this.dismissCleanly();
      return true;
    }
    if (key === ' ' || key === 'Enter') {
      if (this.phase === 'beats') {
        const now = performance.now();
        if (now - this.openedAtMs < 120) return true;
        const beat = this.beats[this.beatIdx];
        const typingDone = this.revealedChars >= this.fullText.length;
        if (!typingDone) {
          this.finishTypingImmediately();
          return true;
        }
        if (!beat?.replies || beat.replies.length === 0) {
          this.advanceBeat();
          return true;
        }
      }
    }
    return false;
  }

  private renderHeroPortraitUrl(player: PlayerState): string | null {
    try {
      const sprite = getCharacterSprite(
        player.classId,
        'idle',
        buildEquippedAppearance(player),
        player.cosmetics,
        null,
        false,
        false
      );
      return sprite.toDataURL();
    } catch {
      return null;
    }
  }

  private markMetIfNeeded(): void {
    if (!this.payload || !this.payload.isFirstMeeting || this.markedMetThisSession) return;
    this.markedMetThisSession = true;
    this.callbacks.onMarkNpcMet(this.payload.npc.id);
  }

  private dismissCleanly(): void {
    this.markMetIfNeeded();
    const npcId = this.payload?.npc.id ?? '';
    this.close();
    if (npcId) {
      this.callbacks.onAction(npcId, 'close');
    }
  }

  private isAwaitingMainlandAcceptDecision(): boolean {
    return (
      this.pendingAfterBeats.kind === 'execute_choice' &&
      this.pendingAfterBeats.choice?.action === 'accept_quest' &&
      !this.pendingAfterBeats.choice.isTutorialChoice &&
      !this.acceptOfferConfirmed
    );
  }

  private makeDeclineReply(): DialogueReplyOption {
    return {
      id: 'decline_quest_offer',
      label: 'Not right now',
      playerLine: "Sounds important—I'll come back once I'm ready.",
      npcReaction: 'No rush—stop back by whenever you have a moment.',
      tone: 'decline',
      declinesChoice: true
    };
  }

  private decorateAcceptQuestBeats(beats: DialogueBeat[]): boolean {
    const pitchIdx = beats.findIndex((b) => b.replies && b.replies.length > 0);
    if (pitchIdx === -1) return false;

    const pitchBeat = beats[pitchIdx];
    const replies = (pitchBeat.replies ?? []).map((r, idx) => {
      if (idx === 0 && !r.declinesChoice && !r.askOnly) {
        return {
          ...r,
          tone: r.tone ?? ('quest' as const),
          badge: r.badge ?? 'Accept'
        };
      }
      if (!r.declinesChoice) {
        return {
          ...r,
          askOnly: r.askOnly ?? true
        };
      }
      return r;
    });

    if (!replies.some((r) => r.declinesChoice)) {
      replies.push(this.makeDeclineReply());
    }

    beats[pitchIdx] = { ...pitchBeat, replies };
    return true;
  }

  private handleSkipButton(): void {
    if (this.phase === 'beats' && this.isAwaitingMainlandAcceptDecision()) {
      const currentBeat = this.beats[this.beatIdx];
      if (currentBeat?.replies && currentBeat.replies.length > 0) {
        this.finishTypingImmediately();
        return;
      }
      const nextDecisionIdx = this.beats.findIndex(
        (b, idx) => idx > this.beatIdx && b.replies && b.replies.length > 0
      );
      if (nextDecisionIdx !== -1) {
        this.beatIdx = nextDecisionIdx;
        this.beginCurrentBeat();
        this.finishTypingImmediately();
        return;
      }
    }
    this.completeBeatSequence();
  }

  private mountShell(): void {
    const payload = this.payload;
    const player = this.playerSnapshot;
    if (!payload || !player) return;

    const npcName = payload.npc.name;
    const heroName = player.name || 'You';
    const npcShortTag = extractNpcShortTag(npcName);

    this.overlayEl.innerHTML = `
      <div class="rpg-dlg-stage" role="dialog" aria-label="Conversation with ${esc(npcName)}">
        <div class="rpg-dlg-card" id="rpg-dlg-card">
          <div class="rpg-dlg-portrait is-npc is-speaking" id="rpg-dlg-portrait-npc">
            ${
              this.npcPortraitUrl
                ? `<img src="${this.npcPortraitUrl}" alt="${esc(npcName)}" class="rpg-dlg-sprite" draggable="false" />`
                : `<span class="rpg-dlg-fallback">NPC</span>`
            }
            <span class="rpg-dlg-portrait-tag">${esc(npcShortTag)}</span>
          </div>

          <div class="rpg-dlg-center" id="rpg-dlg-center">
            <div class="rpg-dlg-topbar">
              <div class="rpg-dlg-speaker-wrap">
                <strong class="rpg-dlg-speaker" id="rpg-dlg-speaker">${esc(npcName)}</strong>
                <span class="rpg-dlg-badge" id="rpg-dlg-badge" hidden></span>
                <span class="rpg-dlg-step" id="rpg-dlg-step" hidden></span>
              </div>
              <div class="rpg-dlg-controls">
                <button type="button" class="rpg-dlg-skip-btn" id="btn-rpg-dlg-skip" hidden>Skip »</button>
                <button type="button" class="rpg-dlg-close-btn" id="btn-rpg-dlg-close" aria-label="Close conversation">✕</button>
              </div>
            </div>

            <div class="rpg-dlg-text-wrap" id="rpg-dlg-text-wrap">
              <p class="rpg-dlg-text" id="rpg-dlg-text"></p>
            </div>

            <div class="rpg-dlg-footer" id="rpg-dlg-footer"></div>
          </div>

          <div class="rpg-dlg-portrait is-player is-listening" id="rpg-dlg-portrait-player">
            ${
              this.heroPortraitUrl
                ? `<img src="${this.heroPortraitUrl}" alt="${esc(heroName)}" class="rpg-dlg-sprite is-hero-sprite" draggable="false" />`
                : `<span class="rpg-dlg-fallback">YOU</span>`
            }
            <span class="rpg-dlg-portrait-tag is-hero">${esc(heroName)}</span>
          </div>
        </div>
      </div>
    `;

    const closeBtn = this.overlayEl.querySelector<HTMLButtonElement>('#btn-rpg-dlg-close');
    closeBtn?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (performance.now() - this.openedAtMs < OPEN_INPUT_GUARD_MS) return;
      this.dismissCleanly();
    });

    const skipBtn = this.overlayEl.querySelector<HTMLButtonElement>('#btn-rpg-dlg-skip');
    skipBtn?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (performance.now() - this.openedAtMs < OPEN_INPUT_GUARD_MS) return;
      this.handleSkipButton();
    });

    const cardEl = this.overlayEl.querySelector<HTMLElement>('#rpg-dlg-card');
    cardEl?.addEventListener('click', (ev) => {
      const target = ev.target as HTMLElement | null;
      if (target?.closest('button')) return;
      if (this.phase !== 'beats') return;

      const now = performance.now();
      if (now - this.openedAtMs < OPEN_INPUT_GUARD_MS) return;

      const beat = this.beats[this.beatIdx];
      const typingDone = this.revealedChars >= this.fullText.length;
      if (!typingDone) {
        if (now - this.beatStartedAtMs < 90) return;
        this.finishTypingImmediately();
        return;
      }
      if (!beat?.replies || beat.replies.length === 0) {
        if (now - this.typingFinishedAtMs < BEAT_ADVANCE_GUARD_MS) return;
        this.advanceBeat();
      }
    });
  }

  private startBeats(rawBeats: DialogueBeat[], after: PendingAfterBeats): void {
    this.clearTypeTimer();
    this.phase = 'beats';
    const clonedBeats = rawBeats.map((b) => ({
      ...b,
      replies: b.replies ? b.replies.map((r) => ({ ...r })) : undefined
    }));
    const isMainlandQuestOffer =
      after.kind === 'execute_choice' &&
      after.choice?.action === 'accept_quest' &&
      !after.choice.isTutorialChoice;

    if (isMainlandQuestOffer) {
      const hasDecision = this.decorateAcceptQuestBeats(clonedBeats);
      this.acceptOfferConfirmed = !hasDecision;
    } else {
      this.acceptOfferConfirmed = true;
    }

    this.beats = clonedBeats;
    this.beatIdx = 0;
    this.pendingAfterBeats = after;
    this.beginCurrentBeat();
  }

  private beginCurrentBeat(): void {
    this.clearTypeTimer();
    const beat = this.beats[this.beatIdx];
    if (!beat) {
      this.completeBeatSequence();
      return;
    }
    this.fullText = beat.text;
    this.revealedChars = 0;
    this.beatStartedAtMs = performance.now();
    this.typingFinishedAtMs = 0;
    this.syncView();
    this.startTypewriter();
  }

  private startTypewriter(): void {
    this.clearTypeTimer();
    this.typeTimer = window.setInterval(() => {
      this.revealedChars = Math.min(this.fullText.length, this.revealedChars + TYPEWRITER_CHARS_PER_TICK);
      const textEl = this.overlayEl.querySelector<HTMLElement>('#rpg-dlg-text');
      if (textEl) {
        textEl.textContent = this.fullText.slice(0, this.revealedChars);
      }
      if (this.revealedChars >= this.fullText.length) {
        this.clearTypeTimer();
        this.typingFinishedAtMs = performance.now();
        this.syncView();
      }
    }, TYPEWRITER_STEP_MS);
  }

  private finishTypingImmediately(): void {
    this.clearTypeTimer();
    this.revealedChars = this.fullText.length;
    this.typingFinishedAtMs = performance.now();
    this.syncView();
  }

  private clearTypeTimer(): void {
    if (this.typeTimer !== null) {
      window.clearInterval(this.typeTimer);
      this.typeTimer = null;
    }
  }

  private resolveChoiceConversation(choice: NpcDialogueChoice): DialogueBeat[] | undefined {
    if (this.talkedInSession) {
      if (this.lastReplyTopic && choice.topicContinuations?.[this.lastReplyTopic]?.length) {
        return choice.topicContinuations[this.lastReplyTopic];
      }
      if (choice.continuationConversation && choice.continuationConversation.length > 0) {
        return choice.continuationConversation;
      }
    }
    return choice.conversation;
  }

  private getCurrentMenuGreeting(): string {
    if (!this.payload) return '';
    if (this.talkedInSession && this.payload.afterIntroGreeting) {
      return this.payload.afterIntroGreeting;
    }
    return this.payload.greeting;
  }

  private selectReply(reply: DialogueReplyOption): void {
    this.talkedInSession = true;
    if (reply.topic) {
      this.lastReplyTopic = reply.topic;
    }

    // Seamless First-Meeting -> Active Quest chaining inside the exact same dialogue bar!
    if (reply.followUpChoiceId && this.payload) {
      const targetChoice = this.payload.choices.find((c) => c.id === reply.followUpChoiceId);
      if (targetChoice && !targetChoice.disabled) {
        this.markMetIfNeeded();
        this.callbacks.onPlayUiTick?.();
        const script = this.resolveChoiceConversation(targetChoice);
        if (script && script.length > 0) {
          const bridgeText = reply.playerLine.trim();
          const chainedBeats: DialogueBeat[] =
            bridgeText && script[0]?.speaker !== 'player'
              ? [{ speaker: 'player', mood: 'greet', text: bridgeText }, ...script]
              : script;
          this.activeBadge = targetChoice.badge ?? this.payload.questBadge ?? '';
          this.startBeats(chainedBeats, { kind: 'execute_choice', choice: targetChoice });
          return;
        }
        if (targetChoice.action === 'chat') {
          this.activeBadge = this.payload.questBadge ?? '';
          this.enterMenuMode();
          return;
        }
        const npcId = this.payload.npc.id;
        this.close();
        this.callbacks.onAction(npcId, targetChoice.action, targetChoice.questId, targetChoice.riddleOptionId);
        return;
      }
    }

    const currentBeat = this.beats[this.beatIdx];
    const isPendingMainlandAccept =
      this.pendingAfterBeats.kind === 'execute_choice' &&
      this.pendingAfterBeats.choice?.action === 'accept_quest' &&
      !this.pendingAfterBeats.choice.isTutorialChoice;

    if (reply.declinesChoice) {
      this.pendingAfterBeats = { kind: 'to_menu' };
      this.acceptOfferConfirmed = false;
    } else if (isPendingMainlandAccept && !reply.askOnly) {
      this.acceptOfferConfirmed = true;
    }

    const inserted: DialogueBeat[] = [
      { speaker: 'player', mood: 'greet', text: reply.playerLine },
      { speaker: 'npc', mood: 'warm', text: reply.npcReaction }
    ];
    if (reply.npcFollowUp) {
      inserted.push({ speaker: 'npc', mood: 'warm', text: reply.npcFollowUp });
    }

    // When the player asks an informational question during a mainland quest pitch,
    // let the NPC answer and then offer Accept / remaining questions / Not right now
    // instead of trapping the player into accepting!
    if (reply.askOnly && isPendingMainlandAccept) {
      const siblingReplies = currentBeat?.replies ?? [];
      const primaryAccept =
        siblingReplies.find((r) => !r.askOnly && !r.declinesChoice) ?? {
          id: 'confirm_quest_accept',
          label: "Count me in—I'll handle it!",
          playerLine: "Sounds good—count me in!",
          npcReaction: "Wonderful—I knew I could count on you!",
          tone: 'quest' as const,
          badge: 'Accept'
        };
      const otherQuestions = siblingReplies
        .filter((r) => r.askOnly && r.id !== reply.id)
        .map((r) => ({ ...r }));
      const declineReply = siblingReplies.find((r) => r.declinesChoice) ?? this.makeDeclineReply();
      inserted[inserted.length - 1] = {
        ...inserted[inserted.length - 1],
        replies: [{ ...primaryAccept, tone: 'quest', badge: primaryAccept.badge ?? 'Accept' }, ...otherQuestions, { ...declineReply }]
      };
    }

    this.beats.splice(this.beatIdx + 1, 0, ...inserted);
    this.beatIdx += 1;
    this.callbacks.onPlayUiTick?.();
    this.beginCurrentBeat();
  }

  private advanceBeat(): void {
    this.callbacks.onPlayUiTick?.();
    this.beatIdx += 1;
    if (this.beatIdx >= this.beats.length) {
      this.completeBeatSequence();
    } else {
      this.beginCurrentBeat();
    }
  }

  private completeBeatSequence(): void {
    this.clearTypeTimer();
    const after = this.pendingAfterBeats;
    const payload = this.payload;
    if (!payload) return;

    this.talkedInSession = true;
    this.markMetIfNeeded();

    if (after.kind === 'auto_service') {
      const npcId = payload.npc.id;
      this.close();
      this.callbacks.onAction(npcId, 'open_service');
      return;
    }
    if (after.kind === 'execute_choice' && after.choice) {
      const choice = after.choice;
      const npcId = payload.npc.id;
      if (choice.action === 'chat') {
        this.activeBadge = payload.questBadge ?? '';
        this.enterMenuMode();
        return;
      }
      this.close();
      this.callbacks.onAction(npcId, choice.action, choice.questId, choice.riddleOptionId);
      return;
    }

    // If this was a standalone intro with no non-close choices (e.g. Healer after blessing), close smoothly
    if (payload.choices.length > 0 && payload.choices.every((c) => c.action === 'close')) {
      this.dismissCleanly();
      return;
    }

    this.activeBadge = payload.questBadge ?? '';
    this.enterMenuMode();
  }

  private enterMenuMode(): void {
    this.clearTypeTimer();
    this.phase = 'menu';
    this.fullText = this.getCurrentMenuGreeting();
    this.revealedChars = this.fullText.length;
    this.beatStartedAtMs = performance.now();
    this.typingFinishedAtMs = this.beatStartedAtMs;
    this.syncView();
  }

  private syncView(): void {
    const payload = this.payload;
    const player = this.playerSnapshot;
    if (!payload || !player) return;

    const npcName = payload.npc.name;
    const heroName = player.name || 'You';

    let activeSpeaker: 'npc' | 'player' = 'npc';
    let isChoosingReply = false;
    let bodyText = this.fullText.slice(0, this.revealedChars);
    let showSkip = false;
    let footerHtml = '';
    let footerSig = '';
    let beatCounterText = '';

    if (this.phase === 'beats') {
      const beat = this.beats[this.beatIdx];
      const typingDone = this.revealedChars >= this.fullText.length;
      activeSpeaker = beat?.speaker ?? 'npc';
      showSkip = true;
      beatCounterText = `${Math.min(this.beatIdx + 1, this.beats.length)}/${this.beats.length}`;

      if (beat?.replies && beat.replies.length > 0 && typingDone) {
        isChoosingReply = true;
        if (this.isAwaitingMainlandAcceptDecision()) {
          showSkip = false;
        }
        footerSig = `replies:${this.beatIdx}:${beat.replies.map((r) => r.id).join(',')}`;
        footerHtml = `
          <div class="rpg-dlg-replies is-smooth-in">
            ${beat.replies
              .map((r, idx) => {
                const toneCls =
                  r.tone === 'turnin'
                    ? ' tone-turnin'
                    : r.tone === 'quest'
                      ? ' tone-quest'
                      : r.tone === 'decline' || r.declinesChoice
                        ? ' tone-decline'
                        : '';
                const glyph =
                  r.tone === 'turnin' || r.tone === 'quest'
                    ? '★'
                    : r.tone === 'decline' || r.declinesChoice
                      ? '↩'
                      : '▸';
                const badgeHtml = r.badge ? `<span class="rpg-dlg-reply-tag">${esc(r.badge)}</span>` : '';
                return `
                  <button type="button" class="rpg-dlg-reply-btn${toneCls}" data-rpg-reply-idx="${idx}">
                    <span class="rpg-dlg-reply-glyph">${glyph}</span>
                    ${badgeHtml}
                    <span>${esc(r.label)}</span>
                  </button>`;
              })
              .join('')}
          </div>`;
      } else {
        let endHint = 'Tap to continue ▸';
        if (this.beatIdx >= this.beats.length - 1) {
          endHint = 'Tap to finish ▸';
          if (this.pendingAfterBeats.kind === 'execute_choice') {
            if (this.pendingAfterBeats.choice?.action === 'accept_quest') {
              endHint = 'Tap to accept quest ▸';
            } else if (this.pendingAfterBeats.choice?.action === 'advance_quest') {
              endHint = 'Tap to complete step ▸';
            }
          } else if (this.pendingAfterBeats.kind === 'auto_service') {
            endHint = 'Tap to open ▸';
          } else if (payload.choices.some((c) => c.action !== 'close')) {
            endHint = 'Tap for options ▸';
          }
        }
        const hintLabel = typingDone ? endHint : 'Tap to reveal…';
        footerSig = `hint:${this.beatIdx}:${typingDone ? '1' : '0'}:${hintLabel}`;
        footerHtml = `
          <div class="rpg-dlg-continue-row">
            <span class="rpg-dlg-hint">${hintLabel}</span>
          </div>`;
      }
    } else {
      bodyText = this.getCurrentMenuGreeting();
      footerSig = `menu:${payload.npc.id}:${this.talkedInSession ? '1' : '0'}:${payload.choices.map((c) => `${c.id}:${c.disabled ? 1 : 0}`).join(',')}`;
      footerHtml = `
        <div class="rpg-dlg-choices is-smooth-in">
          ${payload.choices
            .map((ch, idx) => {
              const toneCls =
                ch.tone === 'turnin'
                  ? 'tone-turnin'
                  : ch.tone === 'quest'
                    ? 'tone-quest'
                    : ch.tone === 'primary'
                      ? 'tone-primary'
                      : 'tone-secondary';
              const showHint = ch.action !== 'accept_quest' && Boolean(ch.hint);
              return `
                <button
                  type="button"
                  class="rpg-dlg-choice-btn ${toneCls}"
                  data-rpg-choice-idx="${idx}"
                  data-choice-action="${esc(ch.action)}"
                  ${ch.disabled ? 'disabled' : ''}
                  ${showHint && ch.hint ? `title="${esc(ch.hint)}"` : ''}
                >
                  <span class="rpg-dlg-choice-label">${esc(ch.label)}</span>
                  ${showHint && ch.hint ? `<span class="rpg-dlg-choice-hint">${esc(ch.hint)}</span>` : ''}
                </button>`;
            })
            .join('')}
        </div>`;
    }

    const npcLit = activeSpeaker === 'npc';
    const heroLit = activeSpeaker === 'player';
    const speakerLabel = activeSpeaker === 'player' ? heroName : npcName;

    const cardEl = this.overlayEl.querySelector<HTMLElement>('#rpg-dlg-card');
    const centerEl = this.overlayEl.querySelector<HTMLElement>('#rpg-dlg-center');
    const npcPortraitEl = this.overlayEl.querySelector<HTMLElement>('#rpg-dlg-portrait-npc');
    const playerPortraitEl = this.overlayEl.querySelector<HTMLElement>('#rpg-dlg-portrait-player');
    const speakerEl = this.overlayEl.querySelector<HTMLElement>('#rpg-dlg-speaker');
    const badgeEl = this.overlayEl.querySelector<HTMLElement>('#rpg-dlg-badge');
    const stepEl = this.overlayEl.querySelector<HTMLElement>('#rpg-dlg-step');
    const skipBtn = this.overlayEl.querySelector<HTMLButtonElement>('#btn-rpg-dlg-skip');
    const textEl = this.overlayEl.querySelector<HTMLElement>('#rpg-dlg-text');
    const footerEl = this.overlayEl.querySelector<HTMLElement>('#rpg-dlg-footer');

    const tapAdvance = this.phase === 'beats' && !isChoosingReply;
    cardEl?.classList.toggle('is-tap-advance', tapAdvance);
    centerEl?.classList.toggle('is-tap-advance', tapAdvance);

    npcPortraitEl?.classList.toggle('is-speaking', npcLit);
    npcPortraitEl?.classList.toggle('is-listening', !npcLit);
    playerPortraitEl?.classList.toggle('is-speaking', heroLit);
    playerPortraitEl?.classList.toggle('is-listening', !heroLit);

    if (speakerEl) {
      speakerEl.textContent = speakerLabel;
      speakerEl.classList.toggle('is-hero', heroLit);
    }
    if (badgeEl) {
      badgeEl.textContent = this.activeBadge;
      badgeEl.hidden = !this.activeBadge;
    }
    if (stepEl) {
      stepEl.textContent = beatCounterText;
      stepEl.hidden = !beatCounterText;
    }
    if (skipBtn) {
      skipBtn.hidden = !showSkip;
    }
    if (textEl) {
      textEl.textContent = bodyText;
      textEl.classList.toggle('is-hero-quote', activeSpeaker === 'player');
    }

    if (footerEl && footerSig !== this.lastFooterSig) {
      this.lastFooterSig = footerSig;
      this.footerShownAtMs = performance.now();
      footerEl.innerHTML = footerHtml;
      this.bindFooterEvents(footerEl);
    }
  }

  private bindFooterEvents(footerEl: HTMLElement): void {
    if (this.phase === 'beats') {
      const beat = this.beats[this.beatIdx];
      footerEl.querySelectorAll<HTMLButtonElement>('[data-rpg-reply-idx]').forEach((btn) => {
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const now = performance.now();
          if (now - this.openedAtMs < OPEN_INPUT_GUARD_MS || now - this.footerShownAtMs < FOOTER_BUTTON_GUARD_MS) {
            return;
          }
          const idx = Number(btn.dataset.rpgReplyIdx);
          const reply = beat?.replies?.[idx];
          if (reply) this.selectReply(reply);
        });
      });
    } else if (this.payload) {
      const payload = this.payload;
      footerEl.querySelectorAll<HTMLButtonElement>('[data-rpg-choice-idx]').forEach((btn) => {
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const now = performance.now();
          if (now - this.openedAtMs < OPEN_INPUT_GUARD_MS || now - this.footerShownAtMs < FOOTER_BUTTON_GUARD_MS) {
            return;
          }
          const idx = Number(btn.dataset.rpgChoiceIdx);
          const choice = payload.choices[idx];
          if (!choice || choice.disabled) return;
          if (choice.action === 'close') {
            this.dismissCleanly();
            return;
          }
          if (choice.action === 'chat') {
            const chatScript = this.resolveChoiceConversation(choice) ?? payload.chatBeats;
            if (chatScript && chatScript.length > 0) {
              this.callbacks.onPlayUiTick?.();
              this.activeBadge = choice.badge ?? 'Conversation';
              this.startBeats(chatScript, { kind: 'to_menu' });
            }
            return;
          }
          const choiceScript = this.resolveChoiceConversation(choice);
          if (choiceScript && choiceScript.length > 0) {
            this.callbacks.onPlayUiTick?.();
            this.activeBadge = choice.badge ?? payload.questBadge ?? '';
            this.startBeats(choiceScript, { kind: 'execute_choice', choice });
            return;
          }
          this.markMetIfNeeded();
          const npcId = payload.npc.id;
          this.close();
          this.callbacks.onAction(npcId, choice.action, choice.questId, choice.riddleOptionId);
        });
      });
    }
  }
}
