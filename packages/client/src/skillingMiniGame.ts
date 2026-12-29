import {
  getFishingToolStyle,
  MAX_INVENTORY_SIZE,
  type ClientMessage,
  type FishingSessionInfo,
  type FishingToolStyle,
  type PlayerState,
  type SkillHaulEvent,
  type WoodcuttingSessionInfo
} from '@lutik/shared';
import { audio } from './audio';
import { resolveCookingSpectacle } from './cookingSpectacle';
import { resolveHerbloreSpectacle } from './herbloreSpectacle';
import { resolveRunecraftingSpectacle } from './runecraftingSpectacle';
import { resolveSmithingSpectacle } from './smithingSpectacle';
import {
  computeAutoReelDurationMs,
  computeDynamicReelFeel,
  FISHING_TIMING,
  getFishingIntroStatusText,
  getFishingMissedStatusText,
  getFishingNibbleStatusText,
  getFishingToolStyleLabel,
  getFishSpeciesProfile,
  normalizeFishingBiteDelayMs,
  resolveFishingIntroPhase,
  resolveFishingOutroPhase,
  type FishingAnimPhase,
  type FishingVisualSnapshot,
  type FishSpeciesVisualProfile
} from './fishingAnimation';
import { getItemSpriteDataUrl } from './itemSprites';
import { SkillingHaulTracker, type SkillingHaulSkill, type SkillingHaulView } from './skillingHaul';

/**
 * Normalizes skilling pill status text so full messages are displayed cleanly
 * without trailing "..." or "…" ellipses that look like truncated UI copy.
 */
export function formatSkillingStatusText(text: string): string {
  return text.trim().replace(/(?:\.{2,}|…+)\s*$/, '');
}

interface FishingRuntime {
  session: FishingSessionInfo;
  toolStyle: FishingToolStyle;
  fishProfile: FishSpeciesVisualProfile;
  effectiveBiteDelayMs: number;
  repeatCast: boolean;
  phase: 'waiting' | 'reeling' | 'resolving' | 'outro' | 'recast_pause';
  outroOutcome?: 'caught' | 'escaped' | 'missed';
  outroStartedAt: number;
  recastAt: number;
  outroFishName?: string;
  outroXp?: number;
  bagFull: boolean;
  spotMoved: boolean;
  bagUsed: number;
  bagMax: number;
  lastIntroStage: 'draw_rod' | 'bait' | 'cast_back' | 'cast_fwd' | 'wait';
  nibbleBannerUntil: number;
  nibbleBannerShowing: boolean;
  bagStowSfxPlayed: boolean;
  startedAt: number;
  reelStartedAt: number;
  reelDurationMs: number;
  escapeThreshold: number;
  fishLateral: number;
  fishSpeedNorm: number;
  progress: number; // 0..1
  lastTickSfxAt: number;
  reelCrankRad: number;
  reelSpeed: number;
  tension: number;
  fishSurging: boolean;
  paceLabel: string;
  breachStartedAt: number;
  breachDurationMs: number;
  breachFlip: number;
  surgeSeed: number;
  targetX?: number;
  targetY?: number;
}

export class SkillingMiniGameController {
  private fishing: FishingRuntime | null = null;
  private woodcut: WoodcuttingSessionInfo | null = null;
  private stationCraftActive = false;
  private lastFishingNodeId: string | null = null;
  private woodcutDrawTimer: ReturnType<typeof setTimeout> | null = null;
  private rafId: number | null = null;
  private lastFrameMs = 0;
  private onFishingVisualChange:
    | ((snapshot: FishingVisualSnapshot | null, sessionActive: boolean) => void)
    | null = null;

  // Ultra-slim continuous auto-fishing pill DOM refs (NO big mini-game popup!)
  private readonly fishPill: HTMLElement | null;
  private readonly fishPillIcon: HTMLImageElement | null;
  private readonly fishPillTool: HTMLElement | null;
  private readonly fishPillText: HTMLElement | null;
  private readonly fishPillBag: HTMLElement | null;
  private readonly fishStopBtn: HTMLButtonElement | null;

  // Ultra-slim gathering & station crafting pill DOM refs (watch your hero work!)
  private readonly wcRoot: HTMLElement | null;
  private readonly wcIcon: HTMLImageElement | null;
  private readonly wcToolBadge: HTMLElement | null;
  private readonly wcTitle: HTMLElement | null;
  private readonly wcHpText: HTMLElement | null;
  private readonly wcCancelBtn: HTMLButtonElement | null;

  // Live Skilling Haul Tray (Filling Pouch/Bag Slots for Gathering & Crafted Showcase for Crafting)
  private readonly haulRoot: HTMLElement | null;
  private readonly haulBadges: HTMLElement | null;
  private readonly haulMeta: HTMLElement | null;
  private readonly haulTrack: HTMLElement | null;
  private readonly haulCloseBtn: HTMLButtonElement | null;
  private readonly haulTracker = new SkillingHaulTracker();
  private haulHideTimer: ReturnType<typeof setTimeout> | null = null;
  private haulFadeTimer: ReturnType<typeof setTimeout> | null = null;
  private lastHaulRenderSig = '';

  constructor(private readonly send: (msg: ClientMessage) => void) {
    this.fishPill = document.getElementById('fishing-status-pill');
    this.fishPillIcon = document.getElementById('fish-pill-icon') as HTMLImageElement | null;
    this.fishPillTool = document.getElementById('fish-pill-tool');
    this.fishPillText = document.getElementById('fish-pill-text');
    this.fishPillBag = document.getElementById('fish-pill-bag');
    this.fishStopBtn = document.getElementById('btn-fish-stop') as HTMLButtonElement | null;

    this.wcRoot = document.getElementById('woodcut-overlay');
    this.wcIcon = document.getElementById('wc-icon') as HTMLImageElement | null;
    this.wcToolBadge = document.getElementById('wc-tool-badge');
    this.wcTitle = document.getElementById('wc-title');
    this.wcHpText = document.getElementById('wc-hp-text');
    this.wcCancelBtn = document.getElementById('btn-wc-cancel') as HTMLButtonElement | null;

    this.haulRoot = document.getElementById('skilling-haul-tray');
    this.haulBadges = document.getElementById('haul-tray-badges');
    this.haulMeta = document.getElementById('haul-tray-meta');
    this.haulTrack = document.getElementById('haul-tray-track');
    this.haulCloseBtn = document.getElementById('btn-haul-close') as HTMLButtonElement | null;

    this.wireEvents();
  }

  setFishingVisualListener(
    cb: ((snapshot: FishingVisualSnapshot | null, sessionActive: boolean) => void) | null
  ): void {
    this.onFishingVisualChange = cb;
  }

  private emitFishingVisual(snapshot: FishingVisualSnapshot | null): void {
    this.onFishingVisualChange?.(snapshot, this.fishing !== null);
  }

  private wireEvents(): void {
    this.fishStopBtn?.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      this.cancelFishing();
    });

    this.wcCancelBtn?.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      this.woodcut = null;
      this.stationCraftActive = false;
      if (this.wcRoot) this.wcRoot.hidden = true;
      this.syncHaulDockPosition();
      this.scheduleHaulAutoHide();
      this.send({ type: 'woodcut_cancel' });
      this.stopLoopIfIdle();
    });

    this.haulCloseBtn?.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      this.dismissHaulTray();
    });

    this.haulBadges?.addEventListener('pointerdown', (ev) => {
      const target = ev.target as HTMLElement | null;
      const toggleBtn = target?.closest<HTMLElement>('[data-haul-toggle-pouch]');
      if (toggleBtn) {
        ev.preventDefault();
        ev.stopPropagation();
        const nextView = this.haulTracker.togglePouchPeek();
        if (nextView) this.renderHaulTray(nextView);
        return;
      }
      const bagBtn = target?.closest<HTMLElement>('[data-haul-show-bag]');
      if (bagBtn) {
        ev.preventDefault();
        ev.stopPropagation();
        const nextView = this.haulTracker.setPouchPeek(false);
        if (nextView) this.renderHaulTray(nextView);
      }
    });
  }

  private clearHaulTimers(): void {
    if (this.haulHideTimer) {
      clearTimeout(this.haulHideTimer);
      this.haulHideTimer = null;
    }
    if (this.haulFadeTimer) {
      clearTimeout(this.haulFadeTimer);
      this.haulFadeTimer = null;
    }
  }

  private hasActiveBottomPill(): boolean {
    return Boolean(
      (this.fishPill && !this.fishPill.hidden) || (this.wcRoot && !this.wcRoot.hidden)
    );
  }

  private syncHaulDockPosition(): void {
    if (!this.haulRoot) return;
    const activePill =
      this.fishPill && !this.fishPill.hidden
        ? this.fishPill
        : this.wcRoot && !this.wcRoot.hidden
          ? this.wcRoot
          : null;
    const active = activePill !== null;
    this.haulRoot.classList.toggle('has-active-pill', active);
    if (activePill) {
      const measuredH = Math.max(32, Math.round(activePill.offsetHeight || 32));
      this.haulRoot.style.setProperty('--haul-pill-clearance', `${measuredH + 6}px`);
    } else {
      this.haulRoot.style.removeProperty('--haul-pill-clearance');
    }
  }

  public beginHaulSession(
    skill: SkillingHaulSkill,
    mode: 'gather' | 'craft',
    player?: PlayerState | null,
    mastery?: { band: 'novice' | 'learning' | 'skilled' | 'master'; label: string; successPct: number } | null
  ): void {
    this.clearHaulTimers();
    this.haulTracker.beginSession(skill, mode, player, mastery);
    const view = this.haulTracker.buildView();
    if (view && (view.kind === 'pouch_slots' || view.entries.length > 0)) {
      this.renderHaulTray(view, false);
    }
  }

  public recordHaul(haul: SkillHaulEvent, player?: PlayerState | null): SkillingHaulView {
    this.clearHaulTimers();
    const view = this.haulTracker.recordHaul(haul, player);
    this.renderHaulTray(view, true);
    this.scheduleHaulAutoHide();
    return view;
  }

  public syncHaulFromPlayer(player: PlayerState): void {
    if (!this.haulTracker.activeSkill) return;
    this.haulTracker.syncFromPlayer(player);
    if (this.haulRoot && !this.haulRoot.hidden) {
      const view = this.haulTracker.buildView();
      if (view && (view.kind === 'pouch_slots' || view.entries.length > 0)) {
        this.renderHaulTray(view, false);
      }
    }
  }

  public dismissHaulTray(): void {
    this.clearHaulTimers();
    this.haulTracker.clear();
    this.lastHaulRenderSig = '';
    if (this.haulRoot) {
      this.haulRoot.hidden = true;
      this.haulRoot.classList.remove('is-fading');
    }
  }

  public scheduleHaulAutoHide(delayMs = 5200): void {
    this.clearHaulTimers();
    if (!this.haulRoot || this.haulRoot.hidden) return;
    this.haulHideTimer = setTimeout(() => {
      this.haulHideTimer = null;
      if (this.fishing !== null || this.woodcut !== null || this.stationCraftActive) {
        this.scheduleHaulAutoHide(delayMs);
        return;
      }
      if (!this.haulRoot) return;
      this.haulRoot.classList.add('is-fading');
      this.haulFadeTimer = setTimeout(() => {
        this.haulFadeTimer = null;
        this.lastHaulRenderSig = '';
        if (this.haulRoot) {
          this.haulRoot.hidden = true;
          this.haulRoot.classList.remove('is-fading');
        }
        this.haulTracker.clear();
      }, 240);
    }, delayMs);
  }

  private computeHaulRenderSig(view: SkillingHaulView): string {
    const masteryBit = view.mastery
      ? `${view.mastery.band}:${view.mastery.label}:${view.mastery.successPct}`
      : '';
    if (view.kind === 'pouch_slots') {
      const itemsBit = view.peekingPouch
        ? view.pouchSummary.map((e) => `${e.templateId}:${e.quantity}:${e.rarity}`).join(',')
        : view.slots.map((c) => (c.item ? `${c.item.templateId}:${c.item.rarity}` : '_')).join(',');
      return `p|${view.skill}|${view.stage}|${view.peekingPouch ? 1 : 0}|${view.pouchUsed}/${view.pouchCap}|${view.bagUsed}/${view.bagMax}|${view.sessionXp}|${view.pageLabel ?? ''}|${view.earlierBagCount}|${masteryBit}|${itemsBit}`;
    }
    const entriesBit = view.entries
      .map((e) => `${e.templateId}:${e.quantity}:${e.burntQuantity}:${e.rarity}`)
      .join(',');
    return `s|${view.skill}|${view.bagUsed}/${view.bagMax}|${view.sessionXp}|${masteryBit}|${entriesBit}`;
  }

  private renderHaulTray(view: SkillingHaulView, animateNew = false): void {
    if (!this.haulRoot || !this.haulBadges || !this.haulMeta || !this.haulTrack) return;

    const sig = this.computeHaulRenderSig(view);
    if (!animateNew && !this.haulRoot.hidden && sig === this.lastHaulRenderSig) {
      this.syncHaulDockPosition();
      return;
    }
    this.lastHaulRenderSig = sig;

    this.haulRoot.hidden = false;
    this.haulRoot.classList.remove('is-fading');
    this.haulRoot.className = `skilling-haul-tray is-${view.skill}${this.hasActiveBottomPill() ? ' has-active-pill' : ''}`;

    const bagPct = view.bagMax > 0 ? Math.min(100, Math.round((view.bagUsed / view.bagMax) * 100)) : 0;
    const bagToneClass = view.bagFull ? 'is-full' : bagPct >= 80 ? 'is-warn' : '';
    const masteryChipHtml = view.mastery
      ? `<span class="haul-mastery-chip band-${view.mastery.band}">${view.mastery.band === 'master' ? 'Master ★' : `${view.mastery.label} ${view.mastery.successPct}%`}</span>`
      : '';

    if (view.kind === 'pouch_slots') {
      const isOverflow = view.stage === 'bag_overflow';
      this.haulRoot.classList.toggle('is-bag-overflow', isOverflow);
      this.haulRoot.classList.toggle('is-bag-full', view.bagFull);

      // Header left badges: tappable Creel/Pouch pill (and Bag pill during overflow) so players can peek at pouch species live!
      const skillBadgeClass = view.skill === 'fishing' ? '' : ` is-skill-${view.skill}`;
      if (isOverflow) {
        const bagLabel = view.bagFull ? `Bag FULL ${view.bagUsed}/${view.bagMax}` : `Bag ${view.bagUsed}/${view.bagMax}`;
        this.haulBadges.innerHTML =
          `<button type="button" class="haul-pill-badge is-pouch-full is-tappable${view.peekingPouch ? ' is-peek-active' : ''}" data-haul-toggle-pouch="1" title="Tap to view items inside ${view.pouchShortName}">${view.pouchShortName} ${view.pouchUsed}/${view.pouchCap} ✓ ${view.peekingPouch ? '▴' : '▾'}</button>` +
          `<span class="haul-handoff-arrow">▸</span>` +
          `<button type="button" class="haul-pill-badge ${view.bagFull ? 'is-bag-full' : 'is-bag-active'} is-tappable${!view.peekingPouch ? ' is-peek-active' : ''}" data-haul-show-bag="1">${bagLabel}</button>`;
      } else {
        const pouchLabel = view.pouchFull
          ? `${view.pouchShortName} FULL ${view.pouchUsed}/${view.pouchCap} ✓`
          : `${view.pouchShortName} ${view.pouchUsed}/${view.pouchCap}`;
        const pageTag = !view.peekingPouch && view.pageLabel ? `<span class="haul-page-tag">${view.pageLabel}</span>` : '';
        const peekChev = view.pouchUsed > 0 ? (view.peekingPouch ? ' ▴' : ' ▾') : '';
        this.haulBadges.innerHTML =
          `<button type="button" class="haul-pill-badge${view.pouchFull ? ' is-pouch-full' : skillBadgeClass} is-tappable${view.peekingPouch ? ' is-peek-active' : ''}" data-haul-toggle-pouch="1" title="Tap to view grouped items in ${view.pouchShortName}">${pouchLabel}${peekChev}</button>${pageTag}${masteryChipHtml}`;
      }

      // Header right meta: compact Bag fill bar, or live mastery chip + XP during overflow
      if (isOverflow) {
        const xpBit = view.sessionXp > 0 ? `<span class="haul-xp-chip">+${view.sessionXp} XP</span>` : '';
        this.haulMeta.innerHTML = `${masteryChipHtml}${xpBit}`;
      } else {
        this.haulMeta.innerHTML =
          `<span class="haul-bag-mini ${bagToneClass}">Bag ${view.bagUsed}/${view.bagMax}<span class="haul-bag-bar"><span class="haul-bag-bar-fill" style="width:${bagPct}%"></span></span></span>`;
      }

      // Bottom track: either Grouped Species Pouch Peek OR Slot-by-slot live filling track!
      const parts: string[] = [];
      if (view.peekingPouch && view.pouchSummary.length > 0) {
        const visibleSpecies = view.pouchSummary.slice(0, 7);
        const hiddenSpeciesCount = Math.max(0, view.pouchSummary.length - visibleSpecies.length);
        for (const entry of visibleSpecies) {
          const src = getItemSpriteDataUrl(entry.templateId);
          const rarCls = entry.rarity !== 'common' ? ` rarity-${entry.rarity}` : '';
          const newCls = animateNew && entry.isNew ? ' is-new' : '';
          parts.push(
            `<span class="haul-slot is-filled is-grouped${rarCls}${newCls}" title="${entry.name} ×${entry.quantity}"><img src="${src}" alt="${entry.name}" draggable="false" /><span class="haul-slot-qty">×${entry.quantity}</span></span>`
          );
        }
        if (hiddenSpeciesCount > 0) {
          parts.push(`<span class="haul-earlier-chip">+${hiddenSpeciesCount}</span>`);
        }
      } else {
        if (isOverflow && view.earlierBagCount > 0) {
          parts.push(`<span class="haul-earlier-chip">+${view.earlierBagCount}</span>`);
        }
        for (const cell of view.slots) {
          const bagCls = isOverflow ? ' is-bag-slot' : '';
          if (cell.item) {
            const src = getItemSpriteDataUrl(cell.item.templateId);
            const rarCls = cell.item.rarity !== 'common' ? ` rarity-${cell.item.rarity}` : '';
            const newCls = animateNew && cell.isNew ? ' is-new' : '';
            parts.push(
              `<span class="haul-slot is-filled${bagCls}${rarCls}${newCls}" title="${cell.item.name}"><img src="${src}" alt="${cell.item.name}" draggable="false" /></span>`
            );
          } else {
            parts.push(`<span class="haul-slot${bagCls}"></span>`);
          }
        }
      }
      this.haulTrack.innerHTML = parts.join('');
    } else {
      // Crafted / Non-Pouch Showcase Mode (Cooking, Smithing, Herblore, Runecrafting)
      this.haulRoot.classList.toggle('is-bag-full', view.bagFull);
      this.haulBadges.innerHTML = `<span class="haul-pill-badge is-skill-${view.skill}">${view.title}</span>${masteryChipHtml}`;
      const xpBit = view.sessionXp > 0 ? `<span class="haul-xp-chip">+${view.sessionXp} XP</span>` : '';
      this.haulMeta.innerHTML =
        `${xpBit}<span class="haul-bag-mini ${bagToneClass}">Bag ${view.bagUsed}/${view.bagMax}</span>`;

      const chips: string[] = [];
      for (const entry of view.entries) {
        const src = getItemSpriteDataUrl(entry.templateId);
        const rarCls = entry.rarity !== 'common' ? ` rarity-${entry.rarity}` : '';
        const newCls = animateNew && entry.lastSeq === view.latestSeq ? ' is-new' : '';
        if (entry.quantity > 0) {
          const showName = view.entries.length <= 2 ? `<span class="haul-showcase-name">${entry.name}</span>` : '';
          chips.push(
            `<span class="haul-showcase-chip${rarCls}${newCls}" title="${entry.name}"><img src="${src}" alt="${entry.name}" draggable="false" />${showName}<span class="haul-showcase-qty">×${entry.quantity}</span></span>`
          );
        }
        if (entry.burntQuantity > 0) {
          const burntSrc = getItemSpriteDataUrl('burnt_food');
          chips.push(
            `<span class="haul-showcase-chip is-burnt${animateNew && entry.quantity === 0 ? newCls : ''}" title="Burnt ${entry.name} (Charred Food)"><img src="${burntSrc}" alt="Charred Food" draggable="false" /><span class="haul-showcase-name">Burnt</span><span class="haul-showcase-qty">×${entry.burntQuantity}</span></span>`
          );
        }
      }
      this.haulTrack.innerHTML = chips.join('');
    }
  }

  isFishingActive(): boolean {
    return this.fishing !== null;
  }

  private isFishingLoopNeeded(): boolean {
    return this.fishing !== null;
  }

  isWoodcuttingActive(): boolean {
    return this.woodcut !== null;
  }

  handleSpaceDown(): boolean {
    return false;
  }

  handleSpaceUp(): boolean {
    return false;
  }

  handleEscape(): boolean {
    if (this.fishing) {
      this.cancelFishing();
      return true;
    }
    if (this.woodcut || this.stationCraftActive) {
      this.woodcut = null;
      this.stationCraftActive = false;
      if (this.wcRoot) this.wcRoot.hidden = true;
      this.send({ type: 'woodcut_cancel' });
      this.stopLoopIfIdle();
      return true;
    }
    return false;
  }

  startFishing(
    session: FishingSessionInfo,
    targetPos?: { x: number; y: number },
    bagInfo?: { used: number; max: number }
  ): void {
    this.woodcut = null;
    this.stationCraftActive = false;
    if (this.wcRoot) this.wcRoot.hidden = true;

    const repeatCast = this.fishing !== null && this.lastFishingNodeId === session.nodeId;
    this.lastFishingNodeId = session.nodeId;

    const toolStyle: FishingToolStyle = session.toolStyle ?? getFishingToolStyle(session.toolTemplateId);
    const fishProfile = getFishSpeciesProfile(session.fishTemplateId);
    const now = performance.now();
    const effectiveBiteDelayMs = normalizeFishingBiteDelayMs(session);
    const reelDurationMs = computeAutoReelDurationMs(
      session.difficulty,
      session.poleTier,
      session.fishingLevel,
      session.spotReqLevel ?? 1
    );

    this.fishing = {
      session,
      toolStyle,
      fishProfile,
      effectiveBiteDelayMs,
      repeatCast,
      phase: 'waiting',
      outroStartedAt: 0,
      recastAt: 0,
      bagFull: false,
      spotMoved: false,
      bagUsed: bagInfo?.used ?? 0,
      bagMax: bagInfo?.max ?? MAX_INVENTORY_SIZE,
      lastIntroStage: 'draw_rod',
      nibbleBannerUntil: 0,
      nibbleBannerShowing: false,
      bagStowSfxPlayed: false,
      startedAt: now,
      reelStartedAt: 0,
      reelDurationMs,
      escapeThreshold: 0.56 + Math.random() * 0.3,
      fishLateral: 0,
      fishSpeedNorm: 0.35,
      progress: 0,
      lastTickSfxAt: 0,
      reelCrankRad: 0,
      reelSpeed: 0,
      tension: 0.15,
      fishSurging: false,
      paceLabel: '',
      breachStartedAt: 0,
      breachDurationMs: 540,
      breachFlip: 1,
      surgeSeed: Math.random() * Math.PI * 2,
      targetX: targetPos?.x,
      targetY: targetPos?.y
    };

    if (!repeatCast) {
      audio.playRodDraw();
    }

    if (this.fishPillIcon) {
      this.fishPillIcon.src = getItemSpriteDataUrl(session.toolTemplateId ?? 'riverwood_rod');
    }
    if (this.fishPillTool) {
      this.fishPillTool.textContent = getFishingToolStyleLabel(toolStyle);
    }
    this.setPillText(
      getFishingIntroStatusText(repeatCast ? 'bait' : 'draw_rod', toolStyle, Boolean(session.fromBag)),
      'waiting'
    );
    this.updatePillBag(this.fishing.bagUsed, this.fishing.bagMax);
    if (this.fishPill) {
      this.fishPill.hidden = false;
    }
    this.syncHaulDockPosition();

    this.emitFishingVisual(this.buildVisualSnapshot(this.fishing, 'draw_rod', 0, 0, now));
    this.ensureLoop();
  }

  endFishing(
    reason: 'caught' | 'escaped' | 'missed' | 'moved' | 'canceled',
    fishName?: string,
    xp?: number,
    bagInfo?: { bagFull?: boolean; bagUsed?: number; bagMax?: number; spotMoved?: boolean }
  ): void {
    if (reason === 'canceled') {
      this.hideFishing();
      return;
    }
    if (reason === 'moved') {
      audio.playSplash();
      this.hideFishing();
      return;
    }
    if (!this.fishing) return;
    const f = this.fishing;
    f.phase = 'outro';
    f.outroOutcome = reason;
    f.outroStartedAt = performance.now();
    f.outroFishName = fishName ?? f.session.fishName;
    f.outroXp = xp ?? 0;
    f.bagStowSfxPlayed = false;
    f.breachStartedAt = 0;
    if (typeof bagInfo?.bagFull === 'boolean') f.bagFull = bagInfo.bagFull;
    if (typeof bagInfo?.spotMoved === 'boolean') f.spotMoved = bagInfo.spotMoved;
    if (typeof bagInfo?.bagUsed === 'number') f.bagUsed = bagInfo.bagUsed;
    if (typeof bagInfo?.bagMax === 'number') f.bagMax = bagInfo.bagMax;
    this.updatePillBag(f.bagUsed, f.bagMax);

    if (reason === 'caught') {
      if (this.fishPillIcon) {
        this.fishPillIcon.src = getItemSpriteDataUrl(f.session.fishTemplateId);
      }
      this.setPillText(`Caught ${f.outroFishName}! Putting in bag`, 'caught');
      audio.playSplash();
      this.emitFishingVisual(this.buildVisualSnapshot(f, 'catch_leap', 0, 0, f.outroStartedAt));
    } else if (reason === 'missed') {
      const xpNote = f.outroXp && f.outroXp > 0 ? ` (+${f.outroXp} XP)` : '';
      this.setPillText(`${getFishingMissedStatusText(f.toolStyle)}${xpNote}`, 'escaped');
      audio.playSplash();
      this.emitFishingVisual(this.buildVisualSnapshot(f, 'escaped', 0, 0, f.outroStartedAt));
    } else {
      const xpNote = f.outroXp && f.outroXp > 0 ? ` (+${f.outroXp} XP)` : '';
      const escBase =
        f.toolStyle === 'net'
          ? 'Slipped out of net!'
          : f.toolStyle === 'harpoon'
            ? 'Tore off harpoon!'
            : f.toolStyle === 'spear'
              ? 'Twisted off spear!'
              : 'Slipped away!';
      this.setPillText(`${escBase}${xpNote}`, 'escaped');
      audio.playSplash();
      this.emitFishingVisual(this.buildVisualSnapshot(f, 'escaped', 0, 0, f.outroStartedAt));
    }
    this.ensureLoop();
  }

  updateBagCounter(used: number, max: number): void {
    if (!this.fishing) return;
    this.fishing.bagUsed = used;
    this.fishing.bagMax = max;
    this.updatePillBag(used, max);
  }

  private updatePillBag(used: number, max: number): void {
    if (!this.fishPillBag) return;
    this.fishPillBag.textContent = `${used}/${max}`;
    this.fishPillBag.classList.toggle('is-full', used >= max);
  }

  private setPillText(text: string, tone: 'waiting' | 'reeling' | 'fast-reel' | 'surging' | 'caught' | 'escaped'): void {
    if (!this.fishPillText) return;
    this.fishPillText.textContent = formatSkillingStatusText(text);
    this.fishPillText.className = `fish-pill-text ${tone}`;
    this.syncHaulDockPosition();
  }

  hideFishing(): void {
    this.fishing = null;
    this.lastFishingNodeId = null;
    if (this.fishPill) {
      this.fishPill.hidden = true;
    }
    this.syncHaulDockPosition();
    this.scheduleHaulAutoHide();
    this.emitFishingVisual(null);
    this.stopLoopIfIdle();
  }

  cancelFishing(): void {
    const active = this.fishing !== null;
    const serverNeedsCancel =
      this.fishing !== null &&
      (this.fishing.phase === 'waiting' || this.fishing.phase === 'reeling' || this.fishing.phase === 'resolving');
    this.hideFishing();
    if (active && serverNeedsCancel) {
      this.send({ type: 'fishing_cancel' });
    }
  }

  setWoodcutState(session: WoodcuttingSessionInfo | null): void {
    if (this.woodcutDrawTimer) {
      clearTimeout(this.woodcutDrawTimer);
      this.woodcutDrawTimer = null;
    }
    if (!session) {
      this.woodcut = null;
      if (!this.stationCraftActive && this.wcRoot) this.wcRoot.hidden = true;
      this.syncHaulDockPosition();
      this.scheduleHaulAutoHide();
      this.stopLoopIfIdle();
      return;
    }
    const isFreshNode = !this.woodcut || this.woodcut.nodeId !== session.nodeId;
    this.stationCraftActive = false;
    this.hideFishing();
    this.woodcut = session;
    const isMining = session.mode === 'mining';
    const isHerblore = session.mode === 'herblore';
    const isRunecrafting = session.mode === 'runecrafting';
    if (this.wcIcon) {
      this.wcIcon.src = getItemSpriteDataUrl(
        isHerblore || isRunecrafting
          ? session.logTemplateId
          : session.toolTemplateId ?? (isMining ? 'bronze_pickaxe' : 'iron_hatchet')
      );
    }
    if (this.wcToolBadge) {
      this.wcToolBadge.textContent = isMining
        ? 'Pickaxe'
        : isHerblore
          ? 'Herblore'
          : isRunecrafting
            ? 'Runecraft'
            : 'Axe';
    }
    const baseTitle = isMining
      ? `Mining ${session.treeName}`
      : isHerblore
        ? `Foraging ${session.treeName}`
        : isRunecrafting
          ? `Siphoning ${session.treeName}`
          : `Chopping ${session.treeName}`;
    const drawBeatMs = isFreshNode && session.fromBag && (session.toolDrawMs ?? 0) > 0 ? session.toolDrawMs! : 0;
    const isWoodcutting = !isMining && !isHerblore && !isRunecrafting;
    if (this.wcTitle) {
      const showActionHint =
        (session.lastHitOutcome === 'glance' ||
          session.lastHitOutcome === 'heavy' ||
          (isWoodcutting && session.lastHitOutcome === 'hit')) &&
        Boolean(session.lastActionText);
      if (drawBeatMs > 0) {
        const shortTool = session.toolName ?? (isMining ? 'Pickaxe' : 'Axe');
        this.wcTitle.textContent = `Taking ${shortTool} from bag`;
        this.wcTitle.classList.remove('is-glance', 'is-heavy');
        audio.playRodDraw();
        const capturedNodeId = session.nodeId;
        this.woodcutDrawTimer = setTimeout(() => {
          this.woodcutDrawTimer = null;
          if (this.woodcut && this.woodcut.nodeId === capturedNodeId && this.wcTitle) {
            this.wcTitle.textContent = formatSkillingStatusText(baseTitle);
            this.syncHaulDockPosition();
          }
        }, drawBeatMs);
      } else {
        this.wcTitle.textContent = formatSkillingStatusText(showActionHint ? session.lastActionText! : baseTitle);
        this.wcTitle.classList.toggle('is-glance', session.lastHitOutcome === 'glance');
        this.wcTitle.classList.toggle(
          'is-heavy',
          session.lastHitOutcome === 'heavy' || (isWoodcutting && session.lastHitOutcome === 'hit')
        );
      }
    }
    if (this.wcHpText) {
      this.wcHpText.textContent = isWoodcutting
        ? `${session.hp}/${session.maxHp} ${session.maxHp === 1 ? 'log' : 'logs'}`
        : `${session.hp}/${session.maxHp}`;
    }
    if (this.wcRoot) {
      this.wcRoot.classList.toggle('is-mining', isMining);
      this.wcRoot.classList.toggle('is-herblore', isHerblore);
      this.wcRoot.classList.toggle('is-runecrafting', isRunecrafting);
      this.wcRoot.classList.remove('is-cooking');
      this.wcRoot.hidden = false;
    }
    this.syncHaulDockPosition();
  }

  syncStationCraftPill(player: PlayerState, serverNow: number): void {
    if (this.fishing || this.woodcut) {
      this.stationCraftActive = false;
      return;
    }
    const remainingMs =
      player.activeSkill && typeof player.skillAnimUntil === 'number'
        ? player.skillAnimUntil - serverNow
        : 0;
    if (!player.activeSkill || remainingMs <= 0 || !player.skillActivityLabel) {
      if (this.stationCraftActive) {
        this.stationCraftActive = false;
        if (this.wcRoot) {
          this.wcRoot.hidden = true;
          this.wcRoot.classList.remove('has-craft-progress');
          this.wcRoot.style.removeProperty('--craft-progress');
        }
        this.syncHaulDockPosition();
        this.scheduleHaulAutoHide();
      }
      return;
    }

    this.stationCraftActive = true;
    const isCooking = player.activeSkill === 'cooking';
    const isSmithing = player.activeSkill === 'smithing';
    const isHerblore = player.activeSkill === 'herblore';
    const isRunecrafting = player.activeSkill === 'runecrafting';

    if (this.wcIcon) {
      this.wcIcon.src = getItemSpriteDataUrl(
        player.skillActivityIcon ??
          (isCooking
            ? 'grilled_perch'
            : isSmithing
              ? 'bronze_bar'
              : isHerblore
                ? 'elixir_might'
                : 'waystone_rune')
      );
    }
    const cookSpec = isCooking
      ? resolveCookingSpectacle(
          serverNow,
          player.skillAnimStartedAt,
          player.skillAnimUntil,
          player.skillActivityLabel,
          player.skillActivityIcon,
          player.skillNodeId
        )
      : null;
    const smithSpec = isSmithing
      ? resolveSmithingSpectacle(
          serverNow,
          player.skillAnimStartedAt,
          player.skillAnimUntil,
          player.skillActivityLabel,
          player.skillActivityIcon,
          player.skillNodeId
        )
      : null;
    const herbSpec = isHerblore
      ? resolveHerbloreSpectacle(
          serverNow,
          player.skillAnimStartedAt,
          player.skillAnimUntil,
          player.skillActivityLabel,
          player.skillActivityIcon
        )
      : null;
    const runeSpec = isRunecrafting
      ? resolveRunecraftingSpectacle(
          serverNow,
          player.skillAnimStartedAt,
          player.skillAnimUntil,
          player.skillActivityLabel,
          player.skillActivityIcon
        )
      : null;

    if (this.wcToolBadge) {
      this.wcToolBadge.textContent = isCooking
        ? cookSpec?.badgeLabel ?? 'Kitchen'
        : isSmithing
          ? smithSpec?.badgeLabel ?? 'Foundry'
          : isHerblore
            ? herbSpec?.badgeLabel ?? 'Brewing'
            : runeSpec?.badgeLabel ?? 'Altar';
    }
    if (this.wcTitle) {
      const rawCraftText = cookSpec
        ? cookSpec.pillText
        : smithSpec
          ? smithSpec.pillText
          : herbSpec
            ? herbSpec.pillText
            : runeSpec
              ? runeSpec.pillText
              : player.skillActivityLabel;
      this.wcTitle.textContent = formatSkillingStatusText(rawCraftText);
      this.wcTitle.classList.remove('is-glance');
      this.wcTitle.classList.toggle(
        'is-heavy',
        Boolean(
          (cookSpec &&
            (cookSpec.stage === 'load_logs' ||
              cookSpec.stage === 'oven_fire' ||
              cookSpec.stage === 'flambe_sear' ||
              cookSpec.stage === 'hearth_smoke' ||
              cookSpec.stage === 'serve_reveal')) ||
            (smithSpec &&
              (smithSpec.stage === 'smelt_pour' ||
                smithSpec.stage === 'forge_hammer' ||
                smithSpec.stage === 'armor_rivet' ||
                smithSpec.stage === 'forge_quench' ||
                smithSpec.stage === 'forge_grind' ||
                smithSpec.stage === 'smith_reveal')) ||
            (herbSpec &&
              (herbSpec.stage === 'cauldron_infuse' ||
                herbSpec.stage === 'cauldron_stir' ||
                herbSpec.stage === 'vial_bottle' ||
                herbSpec.stage === 'brew_reveal')) ||
            (runeSpec &&
              (runeSpec.stage === 'channel_surge' ||
                runeSpec.stage === 'bind_rune' ||
                runeSpec.stage === 'rune_reveal'))
        )
      );
    }
    const secLeft = Math.max(1, Math.ceil(remainingMs / 1000));
    const batchIdx = typeof player.skillBatchIndex === 'number' ? player.skillBatchIndex : 0;
    const batchTotal = typeof player.skillBatchTotal === 'number' ? player.skillBatchTotal : 0;
    if (this.wcHpText) {
      this.wcHpText.textContent = batchTotal > 1 && batchIdx > 0 ? `${batchIdx}/${batchTotal} • ${secLeft}s` : `${secLeft}s`;
    }
    if (this.wcRoot) {
      const totalSpanMs =
        typeof player.skillAnimStartedAt === 'number' && typeof player.skillAnimUntil === 'number'
          ? Math.max(1, player.skillAnimUntil - player.skillAnimStartedAt)
          : 0;
      const pct =
        totalSpanMs > 0
          ? Math.max(0, Math.min(100, Math.round(((serverNow - player.skillAnimStartedAt!) / totalSpanMs) * 100)))
          : 0;
      this.wcRoot.style.setProperty('--craft-progress', `${pct}%`);
      this.wcRoot.classList.toggle('has-craft-progress', totalSpanMs > 0);
      this.wcRoot.classList.toggle('is-mining', isSmithing);
      this.wcRoot.classList.toggle('is-herblore', isHerblore);
      this.wcRoot.classList.toggle('is-runecrafting', isRunecrafting);
      this.wcRoot.classList.toggle('is-cooking', isCooking);
      this.wcRoot.hidden = false;
    }
    this.syncHaulDockPosition();
  }

  private buildVisualSnapshot(
    f: FishingRuntime,
    phase: FishingAnimPhase,
    phaseProgress: number,
    teaseNibble: number,
    nowMs: number
  ): FishingVisualSnapshot {
    let breachArc = 0;
    if (phase === 'reeling' && f.breachStartedAt > 0) {
      const bt = (nowMs - f.breachStartedAt) / Math.max(1, f.breachDurationMs);
      if (bt >= 0 && bt < 1) {
        breachArc = Math.sin(bt * Math.PI);
      } else {
        f.breachStartedAt = 0;
      }
    }
    return {
      sessionId: f.session.sessionId,
      nodeId: f.session.nodeId,
      phase,
      phaseProgress: Math.max(0, Math.min(1, phaseProgress)),
      catchProgress: f.progress,
      reelSpeed: f.reelSpeed,
      reelCrankRad: f.reelCrankRad,
      tension: f.tension,
      holding: !f.fishSurging,
      inZone: !f.fishSurging,
      fishSurging: f.fishSurging,
      fishLateral: f.fishLateral,
      breachArc,
      breachFlip: f.breachFlip,
      fishTemplateId: f.session.fishTemplateId,
      fishName: f.outroFishName ?? f.session.fishName,
      fishProfile: f.fishProfile,
      toolStyle: f.toolStyle,
      toolTemplateId: f.session.toolTemplateId,
      toolName: f.session.toolName,
      toolMatched: true,
      poleTier: f.session.poleTier,
      targetX: f.targetX,
      targetY: f.targetY,
      teaseNibble,
      reelPaceLabel: f.paceLabel
    };
  }

  private ensureLoop(): void {
    if (this.rafId !== null) return;
    this.lastFrameMs = performance.now();
    const step = (now: number) => {
      const dtSec = Math.min(0.05, Math.max(0.004, (now - this.lastFrameMs) / 1000));
      this.lastFrameMs = now;
      this.tick(now, dtSec);
      if (this.isFishingLoopNeeded()) {
        this.rafId = requestAnimationFrame(step);
      } else {
        this.rafId = null;
      }
    };
    this.rafId = requestAnimationFrame(step);
  }

  private stopLoopIfIdle(): void {
    if (!this.isFishingLoopNeeded() && this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private tick(now: number, dtSec: number): void {
    if (this.fishing) {
      const f = this.fishing;
      if (f.phase === 'waiting') {
        const elapsed = now - f.startedAt;
        if (elapsed >= f.effectiveBiteDelayMs) {
          if (f.session.willMissBite) {
            // Stage 1 missed snag: line/net comes up empty after suspenseful wait & tease nibbles!
            f.phase = 'resolving';
            this.emitFishingVisual(this.buildVisualSnapshot(f, 'wait', 1, 0, now));
            this.send({
              type: 'fishing_resolve',
              sessionId: f.session.sessionId,
              success: false,
              perfect: false,
              autoRoll: true
            });
          } else {
            f.phase = 'reeling';
            f.reelStartedAt = now;
            f.progress = 0.08;
            f.tension = 0.85;
            f.reelSpeed = 0.65;
            const strikeText =
              f.toolStyle === 'net'
                ? '! Fish in net!'
                : f.toolStyle === 'spear'
                  ? '! Speared one!'
                  : f.toolStyle === 'harpoon'
                    ? '! Harpoon hit!'
                    : f.toolStyle === 'fly_rod'
                      ? '! Surface strike!'
                      : '! Bite on the line!';
            this.setPillText(strikeText, 'reeling');
            audio.playFishBite();
            this.emitFishingVisual(this.buildVisualSnapshot(f, 'bite', 0, 0, now));
          }
        } else {
          const intro = resolveFishingIntroPhase(
            elapsed,
            f.effectiveBiteDelayMs,
            f.session.fishTemplateId,
            f.repeatCast
          );
          if (intro.phase !== f.lastIntroStage) {
            f.lastIntroStage = intro.phase;
            f.nibbleBannerShowing = false;
            f.nibbleBannerUntil = 0;
            this.setPillText(getFishingIntroStatusText(intro.phase, f.toolStyle, Boolean(f.session.fromBag)), 'waiting');
            if (intro.phase === 'bait') {
              audio.playBaitHook();
            } else if (intro.phase === 'cast_back' && f.toolStyle === 'fly_rod') {
              audio.playFlyWhip();
            } else if (intro.phase === 'cast_fwd') {
              if (f.toolStyle === 'net') audio.playNetThrow();
              else if (f.toolStyle === 'fly_rod') audio.playFlyWhip();
              else if (f.toolStyle === 'spear') audio.playSpearPlunge();
              else if (f.toolStyle === 'harpoon') audio.playHarpoonLaunch();
              else audio.playRodCast();
            } else if (intro.phase === 'wait') {
              audio.playSplash();
            }
          } else if (intro.phase === 'wait') {
            if (intro.teaseNibble >= 0.65 && now >= f.nibbleBannerUntil) {
              f.nibbleBannerUntil = now + 950;
              f.nibbleBannerShowing = true;
              this.setPillText(getFishingNibbleStatusText(f.toolStyle), 'surging');
              audio.playFishNibble();
            } else if (f.nibbleBannerShowing && now >= f.nibbleBannerUntil) {
              f.nibbleBannerShowing = false;
              this.setPillText(getFishingIntroStatusText('wait', f.toolStyle, Boolean(f.session.fromBag)), 'waiting');
            }
          }
          this.emitFishingVisual(
            this.buildVisualSnapshot(f, intro.phase, intro.phaseProgress, intro.teaseNibble, now)
          );
        }
      } else if (f.phase === 'reeling') {
        const diff = f.session.difficulty;
        const reelElapsed = now - f.reelStartedAt;
        const prof = f.fishProfile;
        const tNorm = Math.min(1, reelElapsed / Math.max(1, f.reelDurationMs));

        // Organic varying-speed fight waves: hero alternates smoothly between fast hauls & heavy fish surges!
        const fightWave = Math.sin(reelElapsed / (340 / Math.max(0.75, prof.thrashFreq * 0.75)) + f.surgeSeed);
        const surgeWindow = fightWave > (0.58 - diff * 0.24) && tNorm > 0.14 && tNorm < 0.88;
        const fastHaulWindow = !surgeWindow && fightWave < 0.18;
        f.fishLateral = Math.sin(reelElapsed / (210 / Math.max(0.75, prof.thrashFreq)) + f.surgeSeed) * (surgeWindow ? 0.95 : 0.55);
        f.fishSpeedNorm = surgeWindow ? 0.84 : fastHaulWindow ? 0.34 : 0.56;

        // Live mid-reel acrobatic breach jumps for Brook Trout, Starlight Salmon, Oasis Koi & Cinderfish!
        if (
          reelElapsed > 420 &&
          tNorm < 0.82 &&
          f.breachStartedAt === 0 &&
          prof.breachChancePerSec > 0 &&
          Math.random() < prof.breachChancePerSec * dtSec * 1.35
        ) {
          f.breachStartedAt = now;
          f.breachDurationMs = 500 + Math.round(prof.breachHeight * 130);
          f.breachFlip = Math.random() < 0.5 ? 1 : -1;
          audio.playFishBreach();
        }

        const reelFeel = computeDynamicReelFeel({
          holding: fastHaulWindow || surgeWindow,
          inZone: !surgeWindow,
          fishSpeedNorm: f.fishSpeedNorm,
          progress: f.progress,
          difficulty: diff,
          wavePhase: reelElapsed / 380 + f.surgeSeed,
          toolStyle: f.toolStyle,
          fishTemplateId: f.session.fishTemplateId
        });
        f.reelSpeed = reelFeel.reelSpeed;
        f.tension = reelFeel.tension;
        f.fishSurging = reelFeel.fishSurging;
        f.paceLabel = reelFeel.paceLabel;
        f.reelCrankRad += f.reelSpeed * dtSec * 14.5;

        // Advance catch progress organically faster during fast hauls and stall much harder on Novice surges!
        const band = f.session.masteryBand;
        const isNovice = band === 'novice';
        const isLearning = band === 'learning';
        const baseRate = 1 / Math.max(1.2, f.reelDurationMs / 1000);
        const surgeSpeedMod = isNovice ? 0.12 : isLearning ? 0.26 : 0.48;
        const fastHaulMod = isNovice ? 1.24 : isLearning ? 1.4 : 1.54;
        const steadyMod = isNovice ? 0.84 : 0.94;
        const speedMod = surgeWindow ? surgeSpeedMod : fastHaulWindow ? fastHaulMod : steadyMod;
        f.progress = Math.min(1, f.progress + baseRate * speedMod * dtSec);

        const tickIntervalMs = Math.max(95, Math.round(290 - f.reelSpeed * 135));
        if (now - f.lastTickSfxAt >= tickIntervalMs) {
          f.lastTickSfxAt = now;
          audio.playReelTick(f.progress, f.reelSpeed);
        }

        const isBiteJolt = reelElapsed < FISHING_TIMING.biteJoltMs;
        const warnAt = Math.max(0.4, f.escapeThreshold - 0.14);
        const escapingNow = Boolean(f.session.willEscape) && f.progress >= warnAt;
        if (escapingNow) {
          f.fishSurging = true;
          f.tension = Math.min(1, f.tension + 0.25);
        }
        if (!isBiteJolt) {
          const tone = f.fishSurging ? 'surging' : f.reelSpeed >= 1.0 ? 'fast-reel' : 'reeling';
          const escapingText =
            f.toolStyle === 'net'
              ? 'Thrashing out of net!'
              : f.toolStyle === 'harpoon'
                ? 'Pulling off harpoon!'
                : f.toolStyle === 'spear'
                  ? 'Twisting off spear!'
                  : 'Fish fighting free!';
          this.setPillText(escapingNow ? escapingText : f.paceLabel, tone);
        }

        this.emitFishingVisual(
          this.buildVisualSnapshot(
            f,
            isBiteJolt ? 'bite' : 'reeling',
            isBiteJolt ? reelElapsed / FISHING_TIMING.biteJoltMs : f.progress,
            0,
            now
          )
        );

        const escapeTrigger = Boolean(f.session.willEscape) && f.progress >= f.escapeThreshold;
        if (escapeTrigger || f.progress >= 1) {
          f.phase = 'resolving';
          if (!escapeTrigger) {
            audio.playCatch();
          }
          this.send({
            type: 'fishing_resolve',
            sessionId: f.session.sessionId,
            success: !escapeTrigger,
            perfect: false,
            autoRoll: true
          });
        }
      } else if (f.phase === 'outro' && f.outroOutcome) {
        const outro = resolveFishingOutroPhase(now - f.outroStartedAt, f.outroOutcome);
        if (outro.phase === 'bag_stow' && !f.bagStowSfxPlayed) {
          f.bagStowSfxPlayed = true;
          audio.playBagStow();
        }
        if (outro.done) {
          if (f.bagFull || f.spotMoved) {
            // Both Angler's Creel & Backpack are full or the shoal shifted elsewhere in the pond! Cleanly end continuous auto-fishing!
            this.hideFishing();
          } else {
            // Keep chill auto-fishing continuously! Cozy natural breath before next cast!
            f.phase = 'recast_pause';
            f.recastAt = now + 850;
            const recastText =
              f.toolStyle === 'net'
                ? 'Gathering net for next cast'
                : f.toolStyle === 'spear'
                  ? 'Readying next spear thrust'
                  : f.toolStyle === 'harpoon'
                    ? 'Coiling harpoon tether line'
                    : 'Casting next fishing line';
            this.setPillText(recastText, 'waiting');
            this.emitFishingVisual(null);
          }
        } else {
          this.emitFishingVisual(this.buildVisualSnapshot(f, outro.phase, outro.phaseProgress, 0, now));
        }
      } else if (f.phase === 'recast_pause') {
        if (f.recastAt > 0 && now >= f.recastAt) {
          const nodeId = f.session.nodeId;
          // Negative recastAt stores -(timeout timestamp) so if the server rejects recast we hide cleanly
          f.recastAt = -(now + 1600);
          this.send({ type: 'interact_node', nodeId });
        } else if (f.recastAt < 0 && now >= -f.recastAt) {
          this.hideFishing();
        }
      }
    }
  }
}
