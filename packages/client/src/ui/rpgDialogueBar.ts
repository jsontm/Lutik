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
    questId?: string
  ) => void;
  onMarkNpcMet: (npcId: string) => void;
  onPlayUiTick?: () => void;
}

type DialoguePhase = 'beats' | 'menu';

interface PendingAfterBeats {
  kind: 'to_menu' | 'auto_service' | 'execute_choice';
  choice?: NpcDialogueChoice;
}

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

/**
 * Two-sided bottom cinematic RPG conversation bar.
 * Shows the NPC portrait on the left and the player's ACTUAL live geared hero on the right,
 * with typewriter beats, interactive player reply choices, and zero-friction Skip / Menu handoff.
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

  private fullText = '';
  private revealedChars = 0;
  private typeTimer: number | null = null;
  private markedMetThisSession = false;

  constructor(overlayEl: HTMLElement, gameScreenEl: HTMLElement, callbacks: RpgDialogueBarCallbacks) {
    this.overlayEl = overlayEl;
    this.gameScreenEl = gameScreenEl;
    this.callbacks = callbacks;
  }

  public isOpen(): boolean {
    return this.payload !== null && !this.overlayEl.hidden;
  }

  public getActiveWorldSpeaker(): ActiveWorldDialogueSpeaker | null {
    if (!this.payload || this.overlayEl.hidden) return null;
    if (this.phase === 'beats') {
      const beat = this.beats[this.beatIdx];
      if (!beat) return { npcId: this.payload.npc.id, speaker: 'npc' };
      // While waiting for the player to pick a reply, highlight player if typing is finished
      const isDoneTyping = this.revealedChars >= this.fullText.length;
      if (beat.speaker === 'npc' && beat.replies && beat.replies.length > 0 && isDoneTyping) {
        return { npcId: this.payload.npc.id, speaker: 'player' };
      }
      return { npcId: this.payload.npc.id, speaker: beat.speaker };
    }
    return { npcId: this.payload.npc.id, speaker: 'npc' };
  }

  public open(payload: NpcDialoguePayload, player: PlayerState): void {
    this.clearTypeTimer();
    this.payload = payload;
    this.playerSnapshot = player;
    this.markedMetThisSession = false;
    this.npcPortraitUrl = this.callbacks.getNpcSpriteUrl(payload.npc.sprite);
    this.heroPortraitUrl = this.renderHeroPortraitUrl(player);

    this.gameScreenEl.classList.add('has-rpg-dialogue');
    this.overlayEl.hidden = false;

    if (payload.introBeats && payload.introBeats.length > 0) {
      this.startBeats(
        payload.introBeats,
        payload.autoOpenService ? { kind: 'auto_service' } : { kind: 'to_menu' }
      );
    } else {
      this.enterMenuMode();
    }
  }

  public close(): void {
    this.clearTypeTimer();
    this.payload = null;
    this.beats = [];
    this.beatIdx = 0;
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

  private startBeats(rawBeats: DialogueBeat[], after: PendingAfterBeats): void {
    this.clearTypeTimer();
    this.phase = 'beats';
    this.beats = rawBeats.map((b) => ({ ...b }));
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
    this.render();
    this.startTypewriter();
  }

  private startTypewriter(): void {
    this.clearTypeTimer();
    const stepMs = 18;
    const charsPerTick = 2;
    this.typeTimer = window.setInterval(() => {
      this.revealedChars = Math.min(this.fullText.length, this.revealedChars + charsPerTick);
      const textEl = this.overlayEl.querySelector<HTMLElement>('#rpg-dlg-text');
      if (textEl) {
        textEl.textContent = this.fullText.slice(0, this.revealedChars);
      }
      if (this.revealedChars >= this.fullText.length) {
        this.clearTypeTimer();
        // Re-render once typing finishes so reply buttons / continue prompt & speaker glow update cleanly
        this.render();
      }
    }, stepMs);
  }

  private finishTypingImmediately(): void {
    this.clearTypeTimer();
    this.revealedChars = this.fullText.length;
    this.render();
  }

  private clearTypeTimer(): void {
    if (this.typeTimer !== null) {
      window.clearInterval(this.typeTimer);
      this.typeTimer = null;
    }
  }

  private selectReply(reply: DialogueReplyOption): void {
    const inserted: DialogueBeat[] = [
      { speaker: 'player', mood: 'greet', text: reply.playerLine },
      { speaker: 'npc', mood: 'warm', text: reply.npcReaction }
    ];
    if (reply.npcFollowUp) {
      inserted.push({ speaker: 'npc', mood: 'warm', text: reply.npcFollowUp });
    }
    // Remove replies on current beat so revisiting isn't possible, splice hero+reaction beats right after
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
        this.enterMenuMode();
        return;
      }
      this.close();
      this.callbacks.onAction(npcId, choice.action, choice.questId);
      return;
    }
    this.enterMenuMode();
  }

  private enterMenuMode(): void {
    this.clearTypeTimer();
    this.phase = 'menu';
    this.fullText = this.payload?.greeting ?? '';
    this.revealedChars = this.fullText.length;
    this.render();
  }

  private render(): void {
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
    let beatCounterText = '';

    if (this.phase === 'beats') {
      const beat = this.beats[this.beatIdx];
      const typingDone = this.revealedChars >= this.fullText.length;
      activeSpeaker = beat?.speaker ?? 'npc';
      showSkip = true;
      beatCounterText = `${Math.min(this.beatIdx + 1, this.beats.length)}/${this.beats.length}`;

      if (beat?.replies && beat.replies.length > 0 && typingDone) {
        isChoosingReply = true;
        footerHtml = `
          <div class="rpg-dlg-replies">
            ${beat.replies
              .map(
                (r, idx) => `
                  <button type="button" class="rpg-dlg-reply-btn" data-rpg-reply-idx="${idx}">
                    <span class="rpg-dlg-reply-glyph">▸</span>
                    <span>${esc(r.label)}</span>
                  </button>`
              )
              .join('')}
          </div>`;
      } else {
        let endHint = 'Tap to finish ▸';
        if (this.pendingAfterBeats.kind === 'execute_choice') {
          if (this.pendingAfterBeats.choice?.action === 'accept_quest') {
            endHint = 'Tap to accept quest ▸';
          } else if (this.pendingAfterBeats.choice?.action === 'advance_quest') {
            endHint = 'Tap to complete step ▸';
          }
        } else if (this.pendingAfterBeats.kind === 'auto_service') {
          endHint = 'Tap to open ▸';
        }
        footerHtml = `
          <div class="rpg-dlg-continue-row">
            <span class="rpg-dlg-hint">${typingDone ? (this.beatIdx >= this.beats.length - 1 ? endHint : 'Tap to continue ▸') : 'Tap to reveal…'}</span>
          </div>`;
      }
    } else {
      bodyText = payload.greeting;
      footerHtml = `
        <div class="rpg-dlg-choices">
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
              return `
                <button
                  type="button"
                  class="rpg-dlg-choice-btn ${toneCls}"
                  data-rpg-choice-idx="${idx}"
                  ${ch.disabled ? 'disabled' : ''}
                  ${ch.hint ? `title="${esc(ch.hint)}"` : ''}
                >
                  <span class="rpg-dlg-choice-label">${esc(ch.label)}</span>
                  ${ch.hint ? `<span class="rpg-dlg-choice-hint">${esc(ch.hint)}</span>` : ''}
                </button>`;
            })
            .join('')}
        </div>`;
    }

    const npcLit = activeSpeaker === 'npc' && !isChoosingReply;
    const heroLit = activeSpeaker === 'player' || isChoosingReply;
    const speakerLabel = isChoosingReply
      ? `${heroName} — Reply`
      : activeSpeaker === 'player'
        ? heroName
        : npcName;

    const npcShortTag = npcName
      .split('(')[0]
      .split(/\s+the\s+/i)[0]
      .replace(
        /^(Sister|Brother|Vaultkeeper|Clerk|Sir|Dame|Lady|Lord|Archmage|Huntmaster|Slayer\s+Master|Master|Captain|Keeper|Stylist|Librarian|Angler|Woodsman|Miner|Quartermaster|Blacksmith|Elder|Old)\s+/i,
        ''
      )
      .trim()
      .split(/\s+/)[0] || npcName;

    this.overlayEl.innerHTML = `
      <div class="rpg-dlg-stage" role="dialog" aria-label="Conversation with ${esc(npcName)}">
        <div class="rpg-dlg-card${this.phase === 'beats' && !isChoosingReply ? ' is-tap-advance' : ''}" id="rpg-dlg-card">
          <div class="rpg-dlg-portrait is-npc${npcLit ? ' is-speaking' : ' is-listening'}">
            ${
              this.npcPortraitUrl
                ? `<img src="${this.npcPortraitUrl}" alt="${esc(npcName)}" class="rpg-dlg-sprite" draggable="false" />`
                : `<span class="rpg-dlg-fallback">NPC</span>`
            }
            <span class="rpg-dlg-portrait-tag">${esc(npcShortTag)}</span>
          </div>

          <div class="rpg-dlg-center${this.phase === 'beats' && !isChoosingReply ? ' is-tap-advance' : ''}" id="rpg-dlg-center">
            <div class="rpg-dlg-topbar">
              <div class="rpg-dlg-speaker-wrap">
                <strong class="rpg-dlg-speaker${heroLit ? ' is-hero' : ''}">${esc(speakerLabel)}</strong>
                ${payload.questBadge ? `<span class="rpg-dlg-badge">${esc(payload.questBadge)}</span>` : ''}
                ${beatCounterText ? `<span class="rpg-dlg-step">${esc(beatCounterText)}</span>` : ''}
              </div>
              <div class="rpg-dlg-controls">
                ${showSkip ? `<button type="button" class="rpg-dlg-skip-btn" id="btn-rpg-dlg-skip">Skip »</button>` : ''}
                <button type="button" class="rpg-dlg-close-btn" id="btn-rpg-dlg-close" aria-label="Close conversation">✕</button>
              </div>
            </div>

            <div class="rpg-dlg-text-wrap" id="rpg-dlg-text-wrap">
              <p class="rpg-dlg-text${activeSpeaker === 'player' ? ' is-hero-quote' : ''}" id="rpg-dlg-text">${esc(bodyText)}</p>
            </div>

            ${footerHtml}
          </div>

          <div class="rpg-dlg-portrait is-player${heroLit ? ' is-speaking' : ' is-listening'}">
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

    this.bindEvents();
  }

  private bindEvents(): void {
    const closeBtn = this.overlayEl.querySelector<HTMLButtonElement>('#btn-rpg-dlg-close');
    closeBtn?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      this.dismissCleanly();
    });

    const skipBtn = this.overlayEl.querySelector<HTMLButtonElement>('#btn-rpg-dlg-skip');
    skipBtn?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      this.completeBeatSequence();
    });

    if (this.phase === 'beats') {
      const beat = this.beats[this.beatIdx];
      const cardEl = this.overlayEl.querySelector<HTMLElement>('#rpg-dlg-card');
      cardEl?.addEventListener('click', (ev) => {
        const target = ev.target as HTMLElement | null;
        if (target?.closest('button')) return;
        const typingDone = this.revealedChars >= this.fullText.length;
        if (!typingDone) {
          this.finishTypingImmediately();
          return;
        }
        if (!beat?.replies || beat.replies.length === 0) {
          this.advanceBeat();
        }
      });

      this.overlayEl.querySelectorAll<HTMLButtonElement>('[data-rpg-reply-idx]').forEach((btn) => {
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const idx = Number(btn.dataset.rpgReplyIdx);
          const reply = beat?.replies?.[idx];
          if (reply) this.selectReply(reply);
        });
      });
    } else if (this.payload) {
      const payload = this.payload;
      this.overlayEl.querySelectorAll<HTMLButtonElement>('[data-rpg-choice-idx]').forEach((btn) => {
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const idx = Number(btn.dataset.rpgChoiceIdx);
          const choice = payload.choices[idx];
          if (!choice || choice.disabled) return;
          if (choice.action === 'close') {
            this.dismissCleanly();
            return;
          }
          if (choice.action === 'chat') {
            const chatScript = choice.conversation ?? payload.chatBeats;
            if (chatScript && chatScript.length > 0) {
              this.callbacks.onPlayUiTick?.();
              this.startBeats(chatScript, { kind: 'to_menu' });
            }
            return;
          }
          if (choice.conversation && choice.conversation.length > 0) {
            this.callbacks.onPlayUiTick?.();
            this.startBeats(choice.conversation, { kind: 'execute_choice', choice });
            return;
          }
          this.markMetIfNeeded();
          const npcId = payload.npc.id;
          this.close();
          this.callbacks.onAction(npcId, choice.action, choice.questId);
        });
      });
    }
  }
}
