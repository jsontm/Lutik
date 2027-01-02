import './style.css';
import {
  canFitItemInInventory,
  checkSpellWeaponRequirement,
  chebyshevDistance,
  CLASS_DEFS,
  CLASS_LIST,
  DEFAULT_MAX_LIVE_ERA,
  DEFAULT_WEIGHTY_COMBAT_FEEL,
  normalizeMaxLiveEra,
  EMOTE_LIST,
  findBestResourceGatherSpot,
  findPath,
  FIRST_JOB_UNLOCK_LEVEL,
  FISHING_SPOT_TIERS,
  getActiveSpellMutatorId,
  getClaimableDailyBountyCount,
  getConsumableQuantity,
  getEffectiveBasicAttack,
  getEffectiveMainSpell,
  getIsoUtcWeekKey,
  getMonsterAggroBadge,
  getNextIsoUtcWeekResetMs,
  getNextTutorialQuest,
  getNpcQuestMarker,
  getPartyXpBonusPct,
  getPlayerJobBadge,
  getPlayerJobDisplayName,
  getPlayerJobTier,
  getQuestProgress,
  getQuestStatus,
  getQuickConsumableSlots,
  getResourceNodeInteractRange,
  getStageProgressCounts,
  getTownBoardReadyCount,
  getTrackedQuestIds,
  getTutorialTownGuideByModal,
  getZoneSignpostTheme,
  hasQuestUnlock,
  isAimableMovementSpell,
  isAimableSpell,
  isAtCleanResourceGatherSpot,
  isBoxWalkable,
  isCloseGatherNodeKind,
  isPlayerUnarmed,
  isTileWalkable,
  isTutorialStepReadyToAck,
  isTutorialZoneId,
  isValenholdTutorialStep,
  isValidTutorialMenuId,
  ITEM_TEMPLATES,
  MAX_CHARACTER_SLOTS,
  MAX_INVENTORY_SIZE,
  MONSTER_TEMPLATES,
  MOUNT_DEFS,
  MOVEMENT_PULL_MIN_RATIO,
  normalizeCombatFeelTuning,
  PET_DEFS,
  PLAYER_REPORT_REASONS,
  QUEST_DEFINITIONS,
  skillXpForNext,
  SPELLS,
  STARFALL_CHAPTER_BY_QUEST_ID,
  STARFALL_CHAPTER_META,
  STARFALL_FINAL_QUEST_ID,
  SUBCLASS_DEFS,
  SUBCLASS_UNLOCK_LEVEL,
  THIRD_JOB_DEFS,
  TOWN_QUEST_BOARDS,
  TUTORIAL_ATTACK_GOAL,
  TUTORIAL_COMBAT_ABILITY_GOAL,
  TUTORIAL_ISLAND_ZONE_ID,
  TUTORIAL_MOVE_DIRECTIONS,
  TUTORIAL_STEP_ORDER,
  TUTORIAL_STEP_REQUIREMENTS,
  TUTORIAL_TOWN_STOP_BY_STEP,
  TUTORIAL_ZONE_IDS,
  WORLD_MAP_ZONE_MAP,
  ensureTownBoardState,
  xpForNextLevel,
  ZONE_METADATA,
  type ActiveBuff,
  type CharacterSlotSummary,
  type ChatMessage,
  type ClassId,
  type CombatEffectEvent,
  type CombatFeelTuning,
  type DuelRules,
  type EmoteId,
  type FriendStatusEntry,
  type GuildState,
  type GuildSummary,
  type HiscoreCategory,
  type HiscoresSnapshot,
  type MarketSnapshot,
  type MiniWorldEventId,
  type MonsterState,
  type NpcDialoguePayload,
  type NpcState,
  type PartyState,
  type PendingGuildInvite,
  type PendingPartyInvite,
  type PendingTradeInvite,
  type PlayerInspectSnapshot,
  type PlayerMailEntry,
  type PlayerReportReason,
  type PlayerState,
  type PortalState,
  type PublicPlayer,
  type QuestCompleteEvent,
  type RaidLobbyState,
  type ResourceNodeState,
  type ScrollResult,
  type ServerMessage,
  type ServerPublicConfig,
  type SignpostTheme,
  type TradeSessionState,
  type TutorialDockEntryId,
  type TutorialMenuId,
  type TutorialStepId,
  type UpgradeResult,
  type ZoneMapData,
  type ZoneSnapshot
} from '@lutik/shared';
import { Capacitor } from '@capacitor/core';
import { classifyLevelUpCelebration } from './levelUpCelebration';
import {
  ApiError,
  fetchServerConfig,
  getSavedOnlineToken,
  getSavedServerUrl,
  hasBakedProductionServerUrl,
  isNativeIosWebView,
  mountGoogleSignInButton,
  onlineAppleLogin,
  onlineCreateCharacter,
  onlineDeleteAccount,
  onlineDeleteCharacter,
  onlineGoogleLogin,
  onlineLogin,
  onlineRegister,
  onlineRestoreSession,
  onlineSubmitReport,
  resolveHttpBaseUrl,
  resolveWsEndpoint,
  saveOnlineToken,
  setSavedServerUrl,
  triggerAppleSignIn,
  type ActiveAccountSession
} from './accountClient';
import { audio } from './audio';
import { suspendSharedAudioContext, unlockSharedAudioContext } from './audioContext';
import { getCharacterSprite } from './characterSprites';
import { bindNativeAppLifecycle, hapticNotify, hapticTap, initNativeChrome } from './haptics';
import { getItemSpriteDataUrl } from './itemSprites';
import { DynamicJoystick } from './joystick';
import {
  computeCenteredTopHudLane,
  computeClampedFloatingBox,
  computeFixedMinimapBox,
  computeXpGainDelta,
  encodeFloatingBoxAnchor,
  projectFloatingBoxFromAnchor,
  readDeviceEnvSnapshot,
  repositionFloatingBoxOnSizeChange,
  resolveLayoutMode,
  type FloatingBoxAnchor,
  type HudLayoutPref,
  type SafeViewportInsets
} from './layoutMode';
import { initMobileViewportController } from './mobileViewport';
import { getEmoteSpriteDataUrl, getMountSpriteDataUrl } from './mountSprites';
import { music, type MusicTrackId } from './music';
import { GameNetwork } from './network';
import { WorldRenderer } from './renderer';
import { SkillingMiniGameController } from './skillingMiniGame';
import { SpriteAtlas } from './sprites';
import { StarfallIntroOverlay } from './starfallIntro';
import { StarfallSailCutsceneOverlay } from './starfallSailCutscene';
import {
  getAbilityVisual,
  getBasicAttackVisual,
  getClassBasicAttackIcon,
  getConsumableTheme,
  getPlayerActionBars,
  getPotionQuantity,
  getStatusEffectVisual,
  sortActiveBuffsStably,
  SVG_ICONS
} from './ui/abilityVisuals';
import { getMenuIconDataUrl, type MenuIconKey } from './ui/menuIcons';
import { getNpcRoleIconKey, getPixelIconDataUrl, pixelIconHtml, type PixelIconKey } from './ui/pixelIcons';
import { buildTrackedHudEntries, renderTrackedHudHtml } from './ui/questTracker';
import {
  renderStarfallCoachOverlay,
  resolveStarfallCoachTarget,
  STARFALL_MENU_TOURS
} from './ui/tutorialCoach';
import {
  clearBankMultiSelection,
  DEFAULT_KEYBINDS,
  dismissEquipTooltip,
  focusWorldMapCurrentZone,
  focusWorldMapZone,
  getModalTitle,
  isEquipTooltipOpen,
  modalUiState,
  prefetchHeavyModalPanels,
  renderModalContent,
  replaceEmojisWithPixelIcons,
  resetWorldMapViewOnClose,
  showEquipErrorPopup,
  type AbilitiesTabMode,
  type BankFilterMode,
  type BankVaultTabMode,
  type CombatLogEntry,
  type KeybindActionId,
  type ModalContext,
  type ModalId,
  type PetsTabMode,
  type QuestFilterMode,
  type SkillsTabMode
} from './ui/modals';
import { RpgDialogueBar } from './ui/rpgDialogueBar';
import {
  computeFallbackSlotStats,
  CreateHeroPreviewStage,
  LobbyLoginDiorama,
  MapleCharacterStage,
  resolveStageSelectionAfterRosterChange,
  STAGE_SLOTS_PER_PAGE,
  stepSlotSelection
} from './ui/lobbyCharacterStage';

// Prevent unhandled Vite chunk-preload errors after a fresh deploy from crashing the tab;
// renderLazyPanel catches the rejected import and presents a safe Close / Retry / Refresh UI.
if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (ev) => {
    ev.preventDefault();
  });
}

const atlas = new SpriteAtlas();
const network = new GameNetwork();
const skillingUi = new SkillingMiniGameController((msg) => network.send(msg));

// Lobby / Account / Character Select DOM references
const authScreen = document.getElementById('auth-screen')!;
const authCard = authScreen.querySelector<HTMLElement>('.auth-card')!;
const authSubtitle = document.getElementById('auth-subtitle')!;
const viewLogin = document.getElementById('view-login')!;
const viewCharacters = document.getElementById('view-characters')!;
const viewCreateCharacter = document.getElementById('view-create-character')!;
const loginDioramaCanvas = document.getElementById('login-diorama-canvas') as HTMLCanvasElement | null;

const tabSignIn = document.getElementById('tab-signin') as HTMLButtonElement;
const tabRegister = document.getElementById('tab-register') as HTMLButtonElement;
const loginForm = document.getElementById('login-form') as HTMLFormElement;
const displayNameGroup = document.getElementById('display-name-group')!;
const accountDisplayNameInput = document.getElementById('account-display-name') as HTMLInputElement;
const accountEmailInput = document.getElementById('account-email') as HTMLInputElement;
const accountPasswordInput = document.getElementById('account-password') as HTMLInputElement;
const termsConsentGroup = document.getElementById('terms-consent-group')!;
const accountAcceptTerms = document.getElementById('account-accept-terms') as HTMLInputElement;
const authSubmitBtn = document.getElementById('auth-submit-btn') as HTMLButtonElement;
const socialAuthSection = document.getElementById('social-auth-section')!;
const appleSignInSlot = document.getElementById('apple-signin-slot')!;
const googleSignInSlot = document.getElementById('google-signin-slot')!;
const serverOptions = document.getElementById('server-options') as HTMLDetailsElement;
const serverUrlInput = document.getElementById('server-url') as HTMLInputElement;
const btnTestServer = document.getElementById('btn-test-server') as HTMLButtonElement;
const serverStatusLine = document.getElementById('server-status-line')!;
const authError = document.getElementById('auth-error')!;
const authNotice = document.getElementById('auth-notice')!;

const lobbyAccountEmail = document.getElementById('lobby-account-email')!;
const lobbyModBadge = document.getElementById('lobby-mod-badge');
const lobbyRealmBadge = document.getElementById('lobby-realm-badge')!;
const lobbyProviderBadge = document.getElementById('lobby-provider-badge')!;
const lobbySlotCount = document.getElementById('lobby-slot-count')!;
const btnAccountSettings = document.getElementById('btn-account-settings') as HTMLButtonElement;
const btnSignOut = document.getElementById('btn-sign-out') as HTMLButtonElement;
const characterStageCanvas = document.getElementById('character-stage-canvas') as HTMLCanvasElement | null;
const btnStagePrev = document.getElementById('btn-stage-prev') as HTMLButtonElement | null;
const btnStageNext = document.getElementById('btn-stage-next') as HTMLButtonElement | null;
const charStagePager = document.getElementById('char-stage-pager');
const btnStagePagePrev = document.getElementById('btn-stage-page-prev') as HTMLButtonElement | null;
const btnStagePageNext = document.getElementById('btn-stage-page-next') as HTMLButtonElement | null;
const charStagePageLabel = document.getElementById('char-stage-page-label');
const charInspectorCard = document.getElementById('char-inspector-card');
const charDockActions = document.getElementById('char-dock-actions');
const btnCharMusicToggle = document.getElementById('btn-char-music-toggle') as HTMLButtonElement | null;
const charMusicLabel = document.getElementById('char-music-label');
const characterSlotsGrid = document.getElementById('character-slots-grid')!;
const rosterError = document.getElementById('roster-error')!;
const rosterNotice = document.getElementById('roster-notice')!;

const btnBackToRoster = document.getElementById('btn-back-to-roster') as HTMLButtonElement;
const createSlotLabel = document.getElementById('create-slot-label')!;
const createCharForm = document.getElementById('create-char-form') as HTMLFormElement;
const createHeroPreviewCanvas = document.getElementById('create-hero-preview-canvas') as HTMLCanvasElement | null;
const createHeroClassSummary = document.getElementById('create-hero-class-summary');
const heroNameInput = document.getElementById('hero-name') as HTMLInputElement;
const classGrid = document.getElementById('class-grid')!;
const createSkipTutorial = document.getElementById('create-skip-tutorial') as HTMLInputElement;
const createCharSubmit = document.getElementById('create-char-submit') as HTMLButtonElement;
const createCharError = document.getElementById('create-char-error')!;

const accountSettingsBackdrop = document.getElementById('account-settings-backdrop')!;
const settingsModalClose = document.getElementById('settings-modal-close') as HTMLButtonElement;
const deleteCharBackdrop = document.getElementById('delete-char-backdrop')!;
const deleteCharClose = document.getElementById('delete-char-close') as HTMLButtonElement;
const deleteCharName = document.getElementById('delete-char-name')!;
const deleteCharMeta = document.getElementById('delete-char-meta')!;
const btnDeleteCharCancel = document.getElementById('btn-delete-char-cancel') as HTMLButtonElement;
const btnDeleteCharConfirm = document.getElementById('btn-delete-char-confirm') as HTMLButtonElement;
const settingsEmail = document.getElementById('settings-email')!;
const settingsProviders = document.getElementById('settings-providers')!;
const settingsRealmMode = document.getElementById('settings-realm-mode')!;
const settingsSlotsUsed = document.getElementById('settings-slots-used')!;
const lobbyDangerTitle = document.getElementById('lobby-danger-title')!;
const lobbyDangerDesc = document.getElementById('lobby-danger-desc')!;
const deleteAccountConfirmLabel = document.getElementById('delete-account-confirm-label')!;
const deleteAccountConfirmInput = document.getElementById('delete-account-confirm-input') as HTMLInputElement;
const btnConfirmDeleteAccount = document.getElementById('btn-confirm-delete-account') as HTMLButtonElement;
const settingsError = document.getElementById('settings-error')!;
const lobbyToggleMinimap = document.getElementById('lobby-toggle-minimap') as HTMLInputElement;
const lobbyMinimapSizeRow = document.getElementById('lobby-minimap-size-row')!;
const lobbyMinimapSizeValue = document.getElementById('lobby-minimap-size-value')!;
const lobbyMinimapSizeSlider = document.getElementById('lobby-minimap-size-slider') as HTMLInputElement;
const lobbyMinimapPresetBtns = Array.from(
  document.querySelectorAll<HTMLButtonElement>('[data-lobby-minimap-scale]')
);

// Legal Document & Player Report Modals
const legalDocBackdrop = document.getElementById('legal-doc-backdrop')!;
const legalDocTitle = document.getElementById('legal-doc-title')!;
const legalDocClose = document.getElementById('legal-doc-close') as HTMLButtonElement;
const legalDocContent = document.getElementById('legal-doc-content')!;
const legalDocOpenPage = document.getElementById('legal-doc-open-page') as HTMLAnchorElement;
const legalDocTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-legal-tab]'));

const playerReportBackdrop = document.getElementById('player-report-backdrop')!;
const playerReportClose = document.getElementById('player-report-close') as HTMLButtonElement;
const playerReportForm = document.getElementById('player-report-form') as HTMLFormElement;
const playerReportTargetName = document.getElementById('player-report-target-name')!;
const playerReportSnippetWrap = document.getElementById('player-report-snippet-wrap')!;
const playerReportSnippetText = document.getElementById('player-report-snippet-text')!;
const playerReportReasonsEl = document.getElementById('player-report-reasons')!;
const playerReportDetails = document.getElementById('player-report-details') as HTMLTextAreaElement;
const playerReportAlsoBlock = document.getElementById('player-report-also-block') as HTMLInputElement;
const playerReportError = document.getElementById('player-report-error')!;
const playerReportCancel = document.getElementById('player-report-cancel') as HTMLButtonElement;
const playerReportSubmit = document.getElementById('player-report-submit') as HTMLButtonElement;

// Live Game DOM references
const gameScreen = document.getElementById('game-screen')!;
const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const renderer = new WorldRenderer(canvas, atlas);
skillingUi.setFishingVisualListener((snap, sessionActive) =>
  renderer.setFishingVisualState(snap, sessionActive)
);

const rpgDialogueOverlay = document.getElementById('rpg-dialogue-overlay')!;
let pendingFirstMeetingServiceNpc: NpcState | null = null;

function openNpcServiceModal(npc: NpcState): void {
  if (npc.role === 'blacksmith') openGameModal('forge', true);
  else if (npc.role === 'pq_guide') openGameModal('party', true);
  else if (npc.role === 'merchant') openGameModal('merchant', true);
  else if (npc.role === 'skilling_vendor' || npc.role === 'miner') openGameModal('skilling_vendor', true);
  else if (npc.role === 'banker') openGameModal('bank', true);
  else if (npc.role === 'exchange_clerk') openGameModal('market', true);
  else if (npc.role === 'pet_keeper') openGameModal('pets', true);
  else if (npc.role === 'librarian') openGameModal('codex', true);
  else if (npc.role === 'slayer_master') openGameModal('slayer', true);
  else if (npc.role === 'apothecary') {
    herbloreCauldronName = `${npc.name}'s Alchemy Cauldron`;
    openGameModal('herblore', true);
  } else if (npc.role === 'explorer') {
    runecraftingAltarName = `${npc.name}'s Arcane Altar`;
    openGameModal('runecrafting', true);
  } else if (npc.role === 'job_instructor') {
    activeJobInstructor = npc;
    openGameModal('jobs', true);
  } else if (npc.role === 'stylist') {
    characterSubTab = 'style';
    openGameModal('character', true);
  } else if (npc.role === 'quest_board') {
    activeQuestBoardNpc = npc;
    openGameModal('quest_board', true);
  }
}

const rpgDialogueBar = new RpgDialogueBar(rpgDialogueOverlay, gameScreen, {
  getNpcSpriteUrl: (spriteKey) => getNpcSpriteUrl(spriteKey),
  onMarkNpcMet: (npcId) => {
    network.send({ type: 'mark_npc_met', npcId });
  },
  onPlayUiTick: () => {
    hapticTap(false);
  },
  onAction: (npcId, action, questId, riddleOptionId) => {
    renderer.setActiveDialogueSpeaker(null);
    if (action === 'close') {
      pendingFirstMeetingServiceNpc = null;
      closeGameWindow('dialogue');
      return;
    }
    if (action === 'tutorial_complete') {
      pendingFirstMeetingServiceNpc = null;
      hapticTap(true);
      network.send({ type: 'tutorial_complete' });
      closeGameWindow('dialogue');
      return;
    }
    if (action === 'tutorial_skip') {
      pendingFirstMeetingServiceNpc = null;
      hapticTap(false);
      network.send({ type: 'tutorial_skip' });
      closeGameWindow('dialogue');
      return;
    }
    if (action === 'open_service' && pendingFirstMeetingServiceNpc && pendingFirstMeetingServiceNpc.id === npcId) {
      const targetNpc = pendingFirstMeetingServiceNpc;
      pendingFirstMeetingServiceNpc = null;
      openNpcServiceModal(targetNpc);
      return;
    }
    pendingFirstMeetingServiceNpc = null;
    if (action === 'accept_quest') {
      audio.playQuestAccept();
    } else {
      hapticTap(false);
    }
    network.send({ type: 'quest_dialogue_action', npcId, action, questId, ...(riddleOptionId ? { riddleOptionId } : {}) });
    closeGameWindow('dialogue');
  }
});

const SHOW_MINIMAP_STORAGE_KEY = 'lutik.settings.showMinimap';
const MINIMAP_SCALE_STORAGE_KEY = 'lutik.settings.minimapScale';
const HUD_LAYOUT_STORAGE_KEY = 'lutik.settings.hudLayout';

function readHudLayoutPref(): HudLayoutPref {
  try {
    const raw = window.localStorage.getItem(HUD_LAYOUT_STORAGE_KEY);
    if (raw === 'compact' || raw === 'desktop' || raw === 'auto') return raw;
  } catch {
    // ignore storage errors in restricted contexts
  }
  return 'auto';
}

let hudLayoutPref: HudLayoutPref = readHudLayoutPref();

function clampMinimapScale(scale: number): number {
  if (!Number.isFinite(scale)) return 1.0;
  return Math.round(Math.max(0.6, Math.min(1.8, scale)) * 20) / 20;
}

function readShowMinimapPref(): boolean {
  try {
    const raw = window.localStorage.getItem(SHOW_MINIMAP_STORAGE_KEY);
    if (raw === 'false' || raw === '0') return false;
  } catch {
    // ignore storage errors in restricted contexts
  }
  return true;
}

function readMinimapScalePref(): number {
  try {
    const raw = window.localStorage.getItem(MINIMAP_SCALE_STORAGE_KEY);
    if (raw !== null) return clampMinimapScale(Number(raw));
  } catch {
    // ignore storage errors in restricted contexts
  }
  return 1.0;
}

function syncLobbyMinimapControls(): void {
  const enabled = renderer.showMinimap;
  const scale = renderer.minimapScale;
  const pct = Math.round(scale * 100);
  lobbyToggleMinimap.checked = enabled;
  lobbyMinimapSizeValue.textContent = `${pct}%`;
  lobbyMinimapSizeSlider.value = String(pct);
  lobbyMinimapSizeSlider.disabled = !enabled;
  lobbyMinimapSizeRow.classList.toggle('settings-row-disabled', !enabled);
  lobbyMinimapPresetBtns.forEach((btn) => {
    const s = Number(btn.dataset.lobbyMinimapScale);
    btn.classList.toggle('active', Math.abs(scale - s) < 0.03);
    btn.disabled = !enabled;
  });
}

function setShowMinimapPref(enabled: boolean): void {
  renderer.showMinimap = enabled;
  syncLobbyMinimapControls();
  syncHudCenterStackLayout();
  try {
    window.localStorage.setItem(SHOW_MINIMAP_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

function setMinimapScalePref(scale: number): void {
  const clamped = clampMinimapScale(scale);
  renderer.minimapScale = clamped;
  syncLobbyMinimapControls();
  syncHudCenterStackLayout();
  try {
    window.localStorage.setItem(MINIMAP_SCALE_STORAGE_KEY, String(clamped));
  } catch {
    // ignore storage errors
  }
}

const SHOW_WEATHER_STORAGE_KEY = 'lutik.settings.showWeather';

function readShowWeatherPref(): boolean {
  try {
    return window.localStorage.getItem(SHOW_WEATHER_STORAGE_KEY) !== 'false';
  } catch {
    return true;
  }
}

function setShowWeatherPref(enabled: boolean): void {
  renderer.showWeather = enabled;
  try {
    window.localStorage.setItem(SHOW_WEATHER_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

const SHOW_THIRD_JOB_AURA_STORAGE_KEY = 'lutik.settings.showThirdJobAura';

function readShowThirdJobAuraPref(): boolean {
  try {
    return window.localStorage.getItem(SHOW_THIRD_JOB_AURA_STORAGE_KEY) !== 'false';
  } catch {
    return true;
  }
}

function setShowThirdJobAuraPref(enabled: boolean): void {
  renderer.showThirdJobAura = enabled;
  try {
    window.localStorage.setItem(SHOW_THIRD_JOB_AURA_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

const SHOW_PROXIMITY_SIGNS_STORAGE_KEY = 'lutik.settings.showProximitySigns';

function readShowProximitySignsPref(): boolean {
  try {
    return window.localStorage.getItem(SHOW_PROXIMITY_SIGNS_STORAGE_KEY) !== 'false';
  } catch {
    return true;
  }
}

function setShowProximitySignsPref(enabled: boolean): void {
  renderer.showProximitySigns = enabled;
  try {
    window.localStorage.setItem(SHOW_PROXIMITY_SIGNS_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

const REDUCED_SHAKE_STORAGE_KEY = 'lutik.settings.reducedShake';
const DMG_TEXT_SCALE_STORAGE_KEY = 'lutik.settings.damageTextScale';
const COLORBLIND_STORAGE_KEY = 'lutik.settings.colorblindMode';
const LEFT_HANDED_STORAGE_KEY = 'lutik.settings.leftHandedHud';
const ACTION_BAR_NAMES_STORAGE_KEY = 'lutik.hud.actionBarNames';

function readReducedShakePref(): boolean {
  try {
    return window.localStorage.getItem(REDUCED_SHAKE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function readDamageTextScalePref(): 'compact' | 'normal' | 'large' {
  try {
    const raw = window.localStorage.getItem(DMG_TEXT_SCALE_STORAGE_KEY);
    return raw === 'compact' || raw === 'large' ? raw : 'normal';
  } catch {
    return 'normal';
  }
}

function readColorblindPref(): boolean {
  try {
    return window.localStorage.getItem(COLORBLIND_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function readLeftHandedPref(): boolean {
  try {
    return window.localStorage.getItem(LEFT_HANDED_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function readActionBarNamesPref(): string[] {
  try {
    const raw = window.localStorage.getItem(ACTION_BAR_NAMES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((v) => String(v ?? '').slice(0, 12)) : [];
  } catch {
    return [];
  }
}

const KEYBINDS_STORAGE_KEY = 'lutik.settings.keybinds.v1';

function readCustomKeybinds(): Record<KeybindActionId, string> {
  const base: Record<KeybindActionId, string> = { ...DEFAULT_KEYBINDS };
  try {
    const raw = window.localStorage.getItem(KEYBINDS_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<Record<KeybindActionId, unknown>>;
    if (parsed && typeof parsed === 'object') {
      for (const action of Object.keys(DEFAULT_KEYBINDS) as KeybindActionId[]) {
        const val = parsed[action];
        if (typeof val === 'string' && val.trim().length > 0 && val.length <= 16) {
          base[action] = val.toLowerCase();
        }
      }
    }
  } catch {
    // ignore storage errors
  }
  return base;
}

function saveCustomKeybinds(binds: Record<KeybindActionId, string>): void {
  try {
    window.localStorage.setItem(KEYBINDS_STORAGE_KEY, JSON.stringify(binds));
  } catch {
    // ignore storage errors
  }
}

let customKeybinds: Record<KeybindActionId, string> = readCustomKeybinds();

const MAX_COMBAT_LOG_ENTRIES = 120;
const combatLog: CombatLogEntry[] = [];
let combatLogSeq = 0;

function recordCombatLogEntries(events: CombatEffectEvent[]): boolean {
  if (!selfPlayer || events.length === 0) return false;
  const selfId = selfPlayer.id;
  const now = Date.now();
  let added = false;

  const pushEntry = (category: CombatLogEntry['category'], text: string, color: string) => {
    combatLog.push({
      id: `cl_${++combatLogSeq}`,
      category,
      text,
      color,
      timestamp: now
    });
    if (combatLog.length > MAX_COMBAT_LOG_ENTRIES) {
      combatLog.shift();
    }
    added = true;
  };

  for (const ev of events) {
    const label = ev.text?.trim() ?? '';
    if (ev.kind === 'crit' || ev.kind === 'damage') {
      if (ev.sourcePlayerId === selfId) {
        const amt = ev.value ?? (label ? Number.parseInt(label.replace(/[^\d]/g, ''), 10) : 0);
        const abilityPart = ev.sourceLabel ? ` (${ev.sourceLabel})` : '';
        const text =
          ev.kind === 'crit'
            ? `CRIT hit for ${amt > 0 ? amt : label || 'damage'}${abilityPart}!`
            : `Hit for ${amt > 0 ? amt : label || 'damage'}${abilityPart}.`;
        pushEntry('outgoing', text, ev.kind === 'crit' ? '#fde047' : '#e2e8f0');
      } else if (ev.targetPlayerId === selfId) {
        const amt = ev.value ?? (label ? Number.parseInt(label.replace(/[^\d]/g, ''), 10) : 0);
        const srcPart = ev.sourceLabel ? ` from ${ev.sourceLabel}` : '';
        pushEntry(
          'incoming',
          `Took ${amt > 0 ? amt : label || 'damage'} damage${srcPart}${ev.kind === 'crit' ? ' (CRIT)' : ''}.`,
          '#fca5a5'
        );
      }
    } else if (ev.kind === 'heal' && (ev.targetPlayerId === selfId || ev.sourcePlayerId === selfId)) {
      const amt = ev.value ?? (label ? Number.parseInt(label.replace(/[^\d]/g, ''), 10) : 0);
      if (amt > 0 || label) {
        pushEntry('incoming', `Healed +${amt > 0 ? amt : label}.`, '#86efac');
      }
    } else if (ev.kind === 'block' && ev.targetPlayerId === selfId) {
      pushEntry('incoming', label || 'Blocked incoming attack.', '#93c5fd');
    } else if (ev.kind === 'loot' || ev.kind === 'gold_pickup') {
      if (!ev.targetPlayerId || ev.targetPlayerId === selfId) {
        pushEntry('loot', label || (ev.kind === 'gold_pickup' ? 'Picked up gold.' : 'Looted item.'), '#fcd34d');
      }
    } else if (ev.kind === 'levelup' || ev.kind === 'skillup') {
      if (!ev.targetPlayerId || ev.targetPlayerId === selfId) {
        pushEntry('xp', label || (ev.kind === 'levelup' ? 'Leveled up!' : 'Skill leveled up!'), '#c4b5fd');
      }
    }
  }
  return added;
}

const hudTextCache = new WeakMap<HTMLElement, string>();
function setTextIfChanged(el: HTMLElement | null | undefined, value: string): void {
  if (!el) return;
  if (hudTextCache.get(el) === value) return;
  hudTextCache.set(el, value);
  el.textContent = value;
}

const hudWidthCache = new WeakMap<HTMLElement, string>();
function setStyleWidthIfChanged(el: HTMLElement | null | undefined, value: string): void {
  if (!el) return;
  if (hudWidthCache.get(el) === value) return;
  hudWidthCache.set(el, value);
  el.style.width = value;
}

function setTitleIfChanged(el: HTMLElement | null | undefined, value: string): void {
  if (!el || el.title === value) return;
  el.title = value;
}

let actionBarNames: string[] = readActionBarNamesPref();
let leftHandedHud = readLeftHandedPref();

function setReducedShakePref(enabled: boolean): void {
  renderer.reducedScreenShake = enabled;
  try {
    window.localStorage.setItem(REDUCED_SHAKE_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

function setDamageTextScalePref(scale: 'compact' | 'normal' | 'large'): void {
  renderer.damageTextScale = scale;
  try {
    window.localStorage.setItem(DMG_TEXT_SCALE_STORAGE_KEY, scale);
  } catch {
    // ignore storage errors
  }
}

function setColorblindPref(enabled: boolean): void {
  renderer.colorblindMode = enabled;
  gameScreen.classList.toggle('is-colorblind', enabled);
  try {
    window.localStorage.setItem(COLORBLIND_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

function setLeftHandedPref(enabled: boolean): void {
  leftHandedHud = enabled;
  gameScreen.classList.toggle('is-left-handed', enabled);
  joystick.setLeftHanded(enabled);
  try {
    window.localStorage.setItem(LEFT_HANDED_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

function setActionBarName(barIdx: number, name: string): void {
  const clean = name.trim().slice(0, 12);
  while (actionBarNames.length <= barIdx) actionBarNames.push('');
  actionBarNames[barIdx] = clean;
  try {
    window.localStorage.setItem(ACTION_BAR_NAMES_STORAGE_KEY, JSON.stringify(actionBarNames));
  } catch {
    // ignore storage errors
  }
}

const DAY_NIGHT_STORAGE_KEY = 'lutik.settings.dayNightCycle';
const UI_FONT_SCALE_STORAGE_KEY = 'lutik.settings.uiFontScale';

function readDayNightPref(): boolean {
  try {
    return window.localStorage.getItem(DAY_NIGHT_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function setDayNightPref(enabled: boolean): void {
  renderer.dayNightCycle = enabled;
  try {
    window.localStorage.setItem(DAY_NIGHT_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

function readUiFontScalePref(): 1 | 1.15 | 1.3 {
  try {
    const raw = Number(window.localStorage.getItem(UI_FONT_SCALE_STORAGE_KEY));
    if (raw === 1.3) return 1.3;
    if (raw === 1.15) return 1.15;
  } catch {
    // ignore storage errors
  }
  return 1;
}

let uiFontScale: 1 | 1.15 | 1.3 = readUiFontScalePref();

function applyUiFontScale(scale: 1 | 1.15 | 1.3): void {
  uiFontScale = scale;
  document.documentElement.style.setProperty('--ui-font-scale', String(scale));
  document.documentElement.style.fontSize = scale === 1 ? '' : `${(16 * scale).toFixed(1)}px`;
  try {
    window.localStorage.setItem(UI_FONT_SCALE_STORAGE_KEY, String(scale));
  } catch {
    // ignore storage errors
  }
}

renderer.showMinimap = readShowMinimapPref();
renderer.showWeather = readShowWeatherPref();
renderer.showThirdJobAura = readShowThirdJobAuraPref();
renderer.showProximitySigns = readShowProximitySignsPref();
renderer.dayNightCycle = readDayNightPref();
renderer.minimapScale = readMinimapScalePref();
renderer.reducedScreenShake = readReducedShakePref();
renderer.damageTextScale = readDamageTextScalePref();
renderer.colorblindMode = readColorblindPref();
applyUiFontScale(uiFontScale);
gameScreen.classList.toggle('is-colorblind', renderer.colorblindMode);
gameScreen.classList.toggle('is-left-handed', leftHandedHud);
syncLobbyMinimapControls();

lobbyToggleMinimap.addEventListener('change', () => {
  setShowMinimapPref(lobbyToggleMinimap.checked);
});

lobbyMinimapSizeSlider.addEventListener('input', () => {
  setMinimapScalePref(Number(lobbyMinimapSizeSlider.value) / 100);
});

lobbyMinimapPresetBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    setMinimapScalePref(Number(btn.dataset.lobbyMinimapScale));
  });
});

const hudClassBadge = document.getElementById('hud-class-badge')!;
const hudModBadge = document.getElementById('hud-mod-badge');
const hudName = document.getElementById('hud-name')!;
const hudLevel = document.getElementById('hud-level')!;
const hudFastXpPill = document.getElementById('hud-fast-xp-pill');
const hudZone = document.getElementById('hud-zone')!;
const hudGold = document.getElementById('hud-gold')!;
const hudSkillOffense = document.getElementById('hud-skill-offense')!;
const hudSkillDefense = document.getElementById('hud-skill-defense')!;
const hudPing = document.getElementById('hud-ping')!;
const reconnectBanner = document.getElementById('reconnect-banner')!;
const reconnectStatusText = document.getElementById('reconnect-status-text')!;
const btnReconnectNow = document.getElementById('btn-reconnect-now') as HTMLButtonElement;
const btnReconnectLobby = document.getElementById('btn-reconnect-lobby') as HTMLButtonElement | null;
const btnLeavePq = document.getElementById('btn-leave-pq') as HTMLButtonElement;
const btnZoom = document.getElementById('btn-zoom') as HTMLButtonElement;
const btnSound = document.getElementById('btn-sound') as HTMLButtonElement;
const btnHudUnmount = document.getElementById('btn-hud-unmount') as HTMLButtonElement;
const hudUnmountIcon = document.getElementById('hud-unmount-icon') as HTMLImageElement;
const dockHeroZone = document.getElementById('dock-hero-zone')!;
const dockGold = document.getElementById('dock-gold')!;
const dockPing = document.getElementById('dock-ping')!;
const dockSkillOffense = document.getElementById('dock-skill-offense')!;
const dockSkillDefense = document.getElementById('dock-skill-defense')!;
const dockZoom = document.getElementById('dock-zoom') as HTMLButtonElement;
const dockMusic = document.getElementById('dock-music') as HTMLButtonElement;
const dockMusicTrack = document.getElementById('dock-music-track')!;
const dockSound = document.getElementById('dock-sound') as HTMLButtonElement;
const joystickBase = document.getElementById('joystick-base')!;
const joystickKnob = document.getElementById('joystick-knob')!;
const joystickHint = document.getElementById('joystick-hint')!;

const barHpFill = document.getElementById('bar-hp-fill')!;
const barHpShield = document.getElementById('bar-hp-shield');
const barHpText = document.getElementById('bar-hp-text')!;
const barMpFill = document.getElementById('bar-mp-fill')!;
const barMpText = document.getElementById('bar-mp-text')!;
const barXpWrap = document.getElementById('bar-xp-wrap')!;
const barXpFill = document.getElementById('bar-xp-fill')!;
const barXpText = document.getElementById('bar-xp-text')!;
const charXpPopAnchor = document.getElementById('char-xp-pop-anchor')!;
const hudSkillingBarWrap = document.getElementById('hud-skilling-bar-wrap')!;
const hudSkillingBar = document.getElementById('hud-skilling-bar') as HTMLButtonElement;
const hudSkillingIcon = document.getElementById('hud-skilling-icon') as HTMLImageElement;
const hudSkillingTrack = document.getElementById('hud-skilling-track')!;
const hudSkillingFill = document.getElementById('hud-skilling-fill')!;
const hudSkillingPopAnchor = document.getElementById('hud-skilling-pop-anchor')!;
const hudSkillingTooltip = document.getElementById('hud-skilling-tooltip')!;

const targetFrame = document.getElementById('target-frame')!;
const targetName = document.getElementById('target-name')!;
const targetAggroTag = document.getElementById('target-aggro-tag')!;
const targetLevel = document.getElementById('target-level')!;
const targetHpFill = document.getElementById('target-hp-fill')!;
const targetHpText = document.getElementById('target-hp-text')!;
const targetCastWrap = document.getElementById('target-cast-wrap')!;
const targetCastFill = document.getElementById('target-cast-fill')!;
const targetCastText = document.getElementById('target-cast-text')!;
const targetStatusWrap = document.getElementById('target-status-wrap')!;
const targetStatusStrip = document.getElementById('target-status-strip')!;
const targetStatusPopover = document.getElementById('target-status-popover')!;
let inspectedTargetStatusId: string | null = null;
let lastTargetStatusSig = '';

const INTERRUPT_SPELL_IDS = new Set<string>([
  'beginner_wild_swing',
  'knight_mystic_taunt',
  'knight_aegis_strike',
  'wizard_frost_nova',
  'ranger_piercing_shot',
  'paladin_holy_smite'
]);

targetStatusStrip.addEventListener('click', (ev) => {
  const btn = (ev.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-target-status-id]');
  if (!btn) return;
  ev.stopPropagation();
  const id = btn.dataset.targetStatusId ?? null;
  inspectedTargetStatusId = inspectedTargetStatusId === id ? null : id;
  hapticTap(false);
  lastTargetStatusSig = '';
  updateHud();
});

targetStatusPopover.addEventListener('click', (ev) => {
  ev.stopPropagation();
  const closeBtn = (ev.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-close-target-status-pop]');
  if (closeBtn) {
    inspectedTargetStatusId = null;
    lastTargetStatusSig = '';
    targetStatusPopover.hidden = true;
    targetStatusPopover.innerHTML = '';
  }
});

function formatKeyHint(key: string): string {
  if (key === ' ') return 'SPC';
  return key.length <= 3 ? key.toUpperCase() : key.slice(0, 3).toUpperCase();
}

function syncKeybindHudHints(): void {
  const k = customKeybinds;
  const setPillKey = (btnId: string, keyVal: string) => {
    const el = document.querySelector<HTMLElement>(`#${btnId} .loot-pill-key`);
    if (el) el.textContent = formatKeyHint(keyVal);
  };
  setPillKey('btn-loot-nearby', k.loot);
  setPillKey('btn-skill-nearby', k.interact_node);
  setPillKey('btn-npc-nearby', k.interact_npc);

  const setTitle = (id: string, title: string) => {
    const el = document.getElementById(id);
    if (el) el.title = title;
  };
  setTitle('dock-character', `Character & Worn Equipment (${formatKeyHint(k.character)})`);
  setTitle('dock-inventory', `Backpack (${formatKeyHint(k.inventory)})`);
  setTitle('dock-talents', `Character Stats (${formatKeyHint(k.talents)})`);
  setTitle('dock-spells', `Abilities (${formatKeyHint(k.abilities)})`);
  setTitle('dock-skills', `Skills, Collection Log & Diaries (${formatKeyHint(k.skills)})`);
  setTitle('dock-world-map', `Interactive World Map & Fast Travel (${formatKeyHint(k.world_map)})`);
  setTitle('dock-quests', `Quest List, Journal & Daily Bounties (${formatKeyHint(k.quests)})`);
  setTitle('dock-close-menu', `Hide Menu (${formatKeyHint(k.menu)})`);
  setTitle('btn-menu-toggle', `Menu (${formatKeyHint(k.menu)})`);
}
syncKeybindHudHints();

const hudDpsWrap = document.getElementById('hud-dps-wrap')!;
const btnHudDps = document.getElementById('btn-hud-dps') as HTMLButtonElement;
const hudDpsSummary = document.getElementById('hud-dps-summary')!;
const hudDpsPopover = document.getElementById('hud-dps-popover')!;

const SHOW_COMBAT_METER_KEY = 'lutik_show_combat_meter';
let showCombatMeter = (() => {
  try {
    return window.localStorage.getItem(SHOW_COMBAT_METER_KEY) === 'true';
  } catch {
    return false;
  }
})();
let dpsPopoverOpen = false;
interface CombatMeterEntry {
  at: number;
  amount: number;
  kind: 'dmg' | 'heal';
  isCrit: boolean;
  source: string;
}
let combatMeterLog: CombatMeterEntry[] = [];
let combatMeterPeak = 0;
let combatMeterLastAt = 0;

function resetCombatMeter(): void {
  combatMeterLog = [];
  combatMeterPeak = 0;
  combatMeterLastAt = 0;
  refreshCombatMeterUi();
}

function recordCombatMeterEvents(events: CombatEffectEvent[]): void {
  if (!selfPlayer) return;
  const now = performance.now();
  let changed = false;
  for (const e of events) {
    if (e.sourcePlayerId !== selfPlayer.id) continue;
    const val = typeof e.value === 'number' && e.value > 0 ? e.value : 0;
    if (val <= 0) continue;
    if (e.kind === 'damage' || e.kind === 'crit' || (e.kind === 'aoe' && e.sourceLabel)) {
      if (now - combatMeterLastAt > 12_000) {
        combatMeterLog = [];
        combatMeterPeak = 0;
      }
      combatMeterLog.push({
        at: now,
        amount: val,
        kind: 'dmg',
        isCrit: e.kind === 'crit',
        source: e.sourceLabel || 'Attack'
      });
      if (val > combatMeterPeak) combatMeterPeak = val;
      combatMeterLastAt = now;
      changed = true;
    } else if (e.kind === 'heal') {
      if (now - combatMeterLastAt > 12_000) {
        combatMeterLog = [];
        combatMeterPeak = 0;
      }
      combatMeterLog.push({
        at: now,
        amount: val,
        kind: 'heal',
        isCrit: false,
        source: e.sourceLabel || 'Heal'
      });
      combatMeterLastAt = now;
      changed = true;
    }
  }
  if (changed) refreshCombatMeterUi();
}

function refreshCombatMeterUi(): void {
  const now = performance.now();
  const isActive = now - combatMeterLastAt <= 10_000 && combatMeterLog.length > 0;
  if (!showCombatMeter || !isActive || isTutorialZoneId(selfPlayer?.zoneId)) {
    hudDpsWrap.hidden = true;
    if (!isActive) {
      dpsPopoverOpen = false;
      hudDpsPopover.hidden = true;
    }
    return;
  }
  // Rolling 10s parse window
  combatMeterLog = combatMeterLog.filter((e) => now - e.at <= 10_000);
  if (combatMeterLog.length === 0) {
    hudDpsWrap.hidden = true;
    hudDpsPopover.hidden = true;
    return;
  }
  const spanSec = Math.max(1.0, (now - combatMeterLog[0].at) / 1000);
  let totalDmg = 0;
  let totalHeal = 0;
  let hits = 0;
  let crits = 0;
  const bySource = new Map<string, number>();
  for (const entry of combatMeterLog) {
    if (entry.kind === 'dmg') {
      totalDmg += entry.amount;
      hits += 1;
      if (entry.isCrit) crits += 1;
      bySource.set(entry.source, (bySource.get(entry.source) ?? 0) + entry.amount);
    } else {
      totalHeal += entry.amount;
    }
  }
  const dps = Math.round(totalDmg / spanSec);
  const hps = Math.round(totalHeal / spanSec);
  const critPct = hits > 0 ? Math.round((crits / hits) * 100) : 0;

  hudDpsWrap.hidden = false;
  hudDpsSummary.textContent =
    hps > 0 ? `DPS ${dps} · HPS ${hps} · Crit ${critPct}%` : `DPS ${dps} · Crit ${critPct}% · Peak ${combatMeterPeak}`;

  hudDpsPopover.hidden = !dpsPopoverOpen;
  if (!dpsPopoverOpen) return;

  const topSources = Array.from(bySource.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const barsHtml = topSources
    .map(([label, dmg]) => {
      const pct = totalDmg > 0 ? Math.round((dmg / totalDmg) * 100) : 0;
      return `
        <div class="dps-bar-row">
          <div class="dps-bar-label">
            <span>${escapeHudHtml(label)}</span>
            <strong>${dmg.toLocaleString()} (${pct}%)</strong>
          </div>
          <div class="dps-bar-track"><div class="dps-bar-fill" style="width:${pct}%"></div></div>
        </div>`;
    })
    .join('');

  hudDpsPopover.innerHTML = `
    <div class="dps-pop-head">
      <span>Combat Breakdown (10s)</span>
      <button type="button" class="btn-secondary btn-xs" id="btn-dps-reset">Reset</button>
    </div>
    <div class="dps-stat-grid">
      <div class="dps-stat-cell"><span>DPS</span><strong>${dps}</strong></div>
      <div class="dps-stat-cell"><span>HPS</span><strong style="color:#6ee787;">${hps}</strong></div>
      <div class="dps-stat-cell"><span>Peak / Crit</span><strong style="color:#fde047;">${combatMeterPeak} (${critPct}%)</strong></div>
    </div>
    ${barsHtml || '<div style="color:#b5aea0;">Deal damage to inspect per-ability shares.</div>'}
  `;
  hudDpsPopover.querySelector('#btn-dps-reset')?.addEventListener('click', (ev) => {
    ev.stopPropagation();
    resetCombatMeter();
  });
}

btnHudDps.addEventListener('click', (ev) => {
  ev.stopPropagation();
  dpsPopoverOpen = !dpsPopoverOpen;
  refreshCombatMeterUi();
});

const pqBanner = document.getElementById('pq-banner')!;
const pqStageTitle = document.getElementById('pq-stage-title')!;
const pqTimer = document.getElementById('pq-timer')!;
const pqObjective = document.getElementById('pq-objective')!;
const pqProgressFill = document.getElementById('pq-progress-fill')!;
const pqProgressText = document.getElementById('pq-progress-text')!;
let lastTrialTitleSig = '';

const realmEventsWrap = document.getElementById('realm-events-wrap')!;
const btnRealmWb = document.getElementById('btn-realm-wb') as HTMLButtonElement;
const realmWbIcon = document.getElementById('realm-wb-icon') as HTMLImageElement;
const btnRealmBuff = document.getElementById('btn-realm-buff') as HTMLButtonElement;
const realmBuffIcon = document.getElementById('realm-buff-icon') as HTMLImageElement;
const btnRealmMarket = document.getElementById('btn-realm-market') as HTMLButtonElement;
const realmMarketBadge = document.getElementById('realm-market-badge')!;
const realmEventPopover = document.getElementById('realm-event-popover')!;

const deathRecapOverlay = document.getElementById('death-recap-overlay')!;
const deathRecapSub = document.getElementById('death-recap-sub')!;
const deathRecapHits = document.getElementById('death-recap-hits')!;
const deathRecapGraceNote = document.getElementById('death-recap-grace-note')!;
const btnDeathRevivePq = document.getElementById('btn-death-revive-pq') as HTMLButtonElement;
const btnDeathRevive = document.getElementById('btn-death-revive') as HTMLButtonElement;

const partySidebar = document.getElementById('party-sidebar')!;
const hudBuffs = document.getElementById('hud-buffs')!;
const buffPopover = document.getElementById('buff-popover')!;
const hudTop = document.getElementById('hud-top')!;
const hudTopRow = hudTop.querySelector<HTMLElement>('.hud-top-row')!;
const hudCenterStack = hudTop.querySelector<HTMLElement>('.hud-center-stack')!;

function readSafeViewportInsets(): SafeViewportInsets {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { top: 0, right: 0, bottom: 0, left: 0 };
  }
  try {
    const cs = window.getComputedStyle(document.documentElement);
    const parseInset = (prop: string): number => {
      const v = parseFloat(cs.getPropertyValue(prop).trim());
      return Number.isFinite(v) && v > 0 ? v : 0;
    };
    return {
      top: parseInset('--safe-top'),
      right: parseInset('--safe-right'),
      bottom: parseInset('--safe-bottom'),
      left: parseInset('--safe-left')
    };
  } catch {
    return { top: 0, right: 0, bottom: 0, left: 0 };
  }
}

function syncHudCenterStackLayout(): void {
  if (!hudTopRow || !hudCenterStack || gameScreen.hidden) return;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const isPortraitPhone = vw <= 520 && vh > vw;
  if (isPortraitPhone) {
    hudCenterStack.style.removeProperty('--hud-center-x');
    hudCenterStack.style.removeProperty('--hud-center-max-w');
    return;
  }

  const insets = readSafeViewportInsets();
  let leftObstructionRight = 0;
  for (const child of Array.from(hudTopRow.children)) {
    const el = child as HTMLElement;
    if (el.hidden) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.right > leftObstructionRight) {
      leftObstructionRight = r.right;
    }
  }
  if (leftObstructionRight <= 0) {
    leftObstructionRight = (vh <= 500 ? 248 : 302) + insets.left;
  }

  const isCompactLandscape = vh <= 500;
  const isTablet = vw >= 768 && !isCompactLandscape;
  const pad = isTablet ? 14 : 8;
  let rightObstructionLeft = vw - insets.right - pad;
  if (renderer.showMinimap) {
    const radarBox = computeFixedMinimapBox(vw, vh, renderer.minimapScale);
    const hasSideGutter = !isTablet || (vw - 680) / 2 >= radarBox.width + pad + 6;
    if (hasSideGutter) {
      const minimapX0 = isTablet
        ? Math.max(pad, vw - radarBox.width - pad)
        : Math.max(pad, vw - radarBox.width - (insets.right + pad));
      rightObstructionLeft = minimapX0 - 3;
    }
  }

  const preferredWidth = lastCompactPhoneMode ? 276 : 304;
  const lane = computeCenteredTopHudLane({
    viewW: vw,
    leftObstructionRight,
    rightObstructionLeft,
    preferredWidth,
    gapPx: 8
  });
  hudCenterStack.style.setProperty('--hud-center-x', `${lane.centerX}px`);
  hudCenterStack.style.setProperty('--hud-center-max-w', `${lane.maxWidth}px`);
}
const inviteBanner = document.getElementById('invite-banner')!;
const readyCheckBanner = document.getElementById('ready-check-banner')!;
const duelBanner = document.getElementById('duel-banner')!;
const toolSwapPill = document.getElementById('tool-swap-pill')!;
const tutorialTracker = document.getElementById('tutorial-tracker')!;
const zoneTransitionOverlay = document.getElementById('zone-transition-overlay')!;
const zoneTransitionTitle = document.getElementById('zone-transition-title')!;
const zoneTransitionSub = document.getElementById('zone-transition-sub')!;
const tutorialArrowLayer = document.getElementById('tutorial-arrow-layer')!;
const toastStack = document.getElementById('toast-stack')!;

const STARFALL_INTRO_SEEN_STORAGE_KEY = 'lutik_starfall_intro_seen_v1';

function readSeenStarfallIntroIds(): Set<string> {
  try {
    const raw = window.localStorage.getItem(STARFALL_INTRO_SEEN_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((v): v is string => typeof v === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

function hasSeenStarfallIntro(charId: string): boolean {
  return readSeenStarfallIntroIds().has(charId);
}

function markStarfallIntroSeen(charId: string): void {
  try {
    const ids = readSeenStarfallIntroIds();
    ids.add(charId);
    const trimmed = Array.from(ids).slice(-40);
    window.localStorage.setItem(STARFALL_INTRO_SEEN_STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // ignore storage quota/privacy failures
  }
}

let starfallIntroInstance: StarfallIntroOverlay | null = null;
const starfallIntro = {
  show(player: PlayerState): void {
    if (!starfallIntroInstance) {
      starfallIntroInstance = new StarfallIntroOverlay({
        overlay: document.getElementById('starfall-intro-overlay')!,
        canvas: document.getElementById('starfall-intro-canvas') as HTMLCanvasElement,
        eyelidTop: document.getElementById('starfall-eyelid-top')!,
        eyelidBottom: document.getElementById('starfall-eyelid-bottom')!,
        card: document.getElementById('starfall-intro-card')!,
        flavorEl: document.getElementById('starfall-intro-flavor')!,
        beginBtn: document.getElementById('btn-starfall-intro-begin') as HTMLButtonElement,
        skipBtn: document.getElementById('btn-starfall-intro-skip') as HTMLButtonElement
      });
    }
    markStarfallIntroSeen(player.id);
    starfallIntroInstance.show(player);
  },
  hideImmediate(): void {
    starfallIntroInstance?.hideImmediate();
  },
  isActive(): boolean {
    return starfallIntroInstance?.isActive() ?? false;
  }
};

let starfallSailInstance: StarfallSailCutsceneOverlay | null = null;
const deferredSailToasts: Array<{ text: string; tone: 'info' | 'success' | 'warning' | 'danger' }> = [];
const starfallSailCutscene = {
  show(player: PlayerState): void {
    deferredSailToasts.length = 0;
    if (!starfallSailInstance) {
      starfallSailInstance = new StarfallSailCutsceneOverlay(
        {
          overlay: document.getElementById('starfall-sail-overlay')!,
          canvas: document.getElementById('starfall-sail-canvas') as HTMLCanvasElement,
          card: document.getElementById('starfall-sail-card')!,
          kickerEl: document.getElementById('starfall-sail-kicker')!,
          titleEl: document.getElementById('starfall-sail-title')!,
          subEl: document.getElementById('starfall-sail-sub')!,
          nextBtn: document.getElementById('btn-starfall-sail-next') as HTMLButtonElement,
          skipBtn: document.getElementById('btn-starfall-sail-skip') as HTMLButtonElement
        },
        () => {
          if (currentMap?.id === 'valenhold') {
            triggerZoneTransition(currentMap.name, currentMap.subtitle, currentMap.id);
          }
          const queued = deferredSailToasts.splice(0, deferredSailToasts.length);
          if (queued.length > 0) {
            for (const item of queued) {
              showToast(item.text, item.tone);
            }
          } else if (currentMap?.id === 'valenhold') {
            showToast('Welcome ashore at Valenhold Haven Harbor!', 'success');
          }
          scheduleTutorialArrowSync();
        }
      );
    }
    starfallSailInstance.show(player);
  },
  hideImmediate(): void {
    deferredSailToasts.length = 0;
    starfallSailInstance?.hideImmediate();
  },
  isActive(): boolean {
    return starfallSailInstance?.isActive() ?? false;
  }
};

interface PendingToolSwapPrompt {
  nodeId: string;
  nodeName: string;
  skillLabel: 'Fishing' | 'Woodcutting' | 'Mining';
  actionLabel: string;
  toolItemId: string;
  toolTemplateId: string;
  toolName: string;
  expiresAt: number;
}
let activeToolSwapPrompt: PendingToolSwapPrompt | null = null;
let lastCombatWeaponId: string | null = null;
let prevObservedWeaponId: string | null = null;
let prevObservedWeaponKind: string | null = null;
let weaponSwapBackDismissedForToolId: string | null = null;
let lastToolSwapSig = '';
let lastReadyCheckSig = '';
let lastTutorialTrackerSig = '';
let lastTutorialTrackerStep: TutorialStepId | '' = '';
let savedTutorialListScrollTop = 0;
let lastTutorialDockSig = '';
let tutorialTrackerCollapsed = false;
let tutorialTrackerHintOpen = false;
let tutorialTrackerDragPos: { left: number; top: number } | null = null;
let tutorialTrackerDragState: {
  pointerId: number;
  startX: number;
  startY: number;
  offsetX: number;
  offsetY: number;
  initialLeft: number;
  initialTop: number;
  active: boolean;
} | null = null;
let hoveredDockTutorialEntry: TutorialDockEntryId | null = null;
let pinnedTutorialArrowMenu: TutorialDockEntryId | null = null;
let tutorialAbilitiesInspected = false;
let lastChimingReadyCheckId: string | null = null;
let zoneFadeHideTimer: number | null = null;
let pendingStarfallIntroCharId: string | null = null;

function isOnTutorialIsland(): boolean {
  return Boolean(isTutorialZoneId(selfPlayer?.zoneId) || isTutorialZoneId(currentMap?.id));
}

function isOnActiveTutorial(): boolean {
  if (!selfPlayer?.tutorial || selfPlayer.tutorial.completed) return false;
  return isTutorialZoneId(selfPlayer.zoneId);
}

function clampTutorialTrackerPosition(): void {
  if (!tutorialTrackerDragPos || tutorialTracker.hidden) return;
  const rect = tutorialTracker.getBoundingClientRect();
  const w = Math.max(160, rect.width || 302);
  const h = Math.max(40, rect.height || 80);
  const maxLeft = Math.max(6, window.innerWidth - w - 6);
  const maxTop = Math.max(6, window.innerHeight - h - 6);
  tutorialTrackerDragPos.left = Math.round(Math.max(6, Math.min(maxLeft, tutorialTrackerDragPos.left)));
  tutorialTrackerDragPos.top = Math.round(Math.max(6, Math.min(maxTop, tutorialTrackerDragPos.top)));
  tutorialTracker.style.left = `${tutorialTrackerDragPos.left}px`;
  tutorialTracker.style.top = `${tutorialTrackerDragPos.top}px`;
}

function resetTutorialTrackerPosition(): void {
  tutorialTrackerDragPos = null;
  tutorialTrackerDragState = null;
  tutorialTracker.classList.remove('is-dragged', 'is-dragging');
  tutorialTracker.style.left = '';
  tutorialTracker.style.top = '';
  if (tutorialTracker.parentElement !== hudCenterStack) {
    // Re-dock cleanly inside .hud-center-stack right after #ready-check-banner
    readyCheckBanner.insertAdjacentElement('afterend', tutorialTracker);
  }
}

const dismissedStarfallMenuTours = new Set<string>();
const starfallMenuTourSteps = new Map<string, number>();
let tutorialArrowRafId: number | null = null;
let tutorialArrowFollowupTimer: number | null = null;

function renderTutorialGuideArrows(): void {
  if (!isOnActiveTutorial() || !isOnTutorialIsland() || !selfPlayer?.tutorial) {
    renderStarfallCoachOverlay(tutorialArrowLayer, null);
    return;
  }
  const topOpenWindowId = getTopmostWindowId();
  const topOpenWindowEl = topOpenWindowId ? openWindows.get(topOpenWindowId)?.el ?? null : null;
  const target = resolveStarfallCoachTarget({
    player: selfPlayer,
    currentZoneId: currentMap?.id ?? selfPlayer.zoneId,
    isMenuDockOpen,
    hoveredDockEntry: hoveredDockTutorialEntry,
    topOpenWindowId,
    topOpenWindowEl,
    openWindowIds: new Set(openWindows.keys()),
    getWindowEl: (id) => openWindows.get(id as ModalId)?.el ?? null,
    dismissedMenuTours: dismissedStarfallMenuTours,
    menuTourSteps: starfallMenuTourSteps,
    isDialogueOpen: !rpgDialogueOverlay.hidden,
    activeDialogueNpcId: rpgDialogueBar.getActiveWorldSpeaker()?.npcId ?? null,
    isCutsceneActive: starfallIntro.isActive() || starfallSailCutscene.isActive(),
    nearestNpcId: nearestNpc?.id ?? null,
    nearestSkillNodeKind: nearestSkillNode?.kind ?? null
  });
  renderStarfallCoachOverlay(tutorialArrowLayer, target);
}

function scheduleTutorialArrowSync(withPopFollowup = false): void {
  if (tutorialArrowRafId !== null) {
    window.cancelAnimationFrame(tutorialArrowRafId);
  }
  tutorialArrowRafId = window.requestAnimationFrame(() => {
    tutorialArrowRafId = null;
    renderTutorialGuideArrows();
  });
  if (withPopFollowup) {
    if (tutorialArrowFollowupTimer !== null) {
      window.clearTimeout(tutorialArrowFollowupTimer);
    }
    tutorialArrowFollowupTimer = window.setTimeout(() => {
      tutorialArrowFollowupTimer = null;
      renderTutorialGuideArrows();
    }, 110);
  }
}

tutorialArrowLayer.addEventListener('click', (ev) => {
  const target = ev.target as HTMLElement | null;
  if (!target) return;
  const nextBtn = target.closest<HTMLElement>('[data-coach-next]');
  if (nextBtn?.dataset.coachNext) {
    ev.stopPropagation();
    const menuId = nextBtn.dataset.coachNext;
    const steps = STARFALL_MENU_TOURS[menuId];
    const cur = starfallMenuTourSteps.get(menuId) ?? 0;
    if (steps && cur + 1 < steps.length) {
      starfallMenuTourSteps.set(menuId, cur + 1);
    } else {
      dismissedStarfallMenuTours.add(menuId);
    }
    hapticTap(false);
    renderTutorialGuideArrows();
    return;
  }
  const dismissBtn = target.closest<HTMLElement>('[data-coach-dismiss]');
  if (dismissBtn?.dataset.coachDismiss) {
    ev.stopPropagation();
    dismissedStarfallMenuTours.add(dismissBtn.dataset.coachDismiss);
    hapticTap(false);
    renderTutorialGuideArrows();
  }
});

// Keep pulsing arrows & pointing tooltips synced with dynamic HUD pills (#btn-npc-nearby, #btn-skill-nearby),
// dialogue reply beats, and item/ability inspect popovers while on Starfall Island.
window.setInterval(() => {
  if (isOnActiveTutorial() && isOnTutorialIsland() && selfPlayer?.tutorial) {
    renderTutorialGuideArrows();
  }
}, 240);

tutorialTracker.addEventListener(
  'scroll',
  (ev) => {
    const t = ev.target as HTMLElement | null;
    if (t && t.classList.contains('tutorial-menu-list')) {
      savedTutorialListScrollTop = t.scrollTop;
    }
  },
  true
);

tutorialTracker.addEventListener('pointerdown', (ev) => {
  ev.stopPropagation();
  const target = ev.target as HTMLElement | null;
  if (!target || target.closest('button')) return;
  if (!target.closest('[data-tutorial-drag-handle]')) return;

  const rect = tutorialTracker.getBoundingClientRect();
  tutorialTrackerDragState = {
    pointerId: ev.pointerId,
    startX: ev.clientX,
    startY: ev.clientY,
    offsetX: ev.clientX - rect.left,
    offsetY: ev.clientY - rect.top,
    initialLeft: Math.round(rect.left),
    initialTop: Math.round(rect.top),
    active: false
  };
});

window.addEventListener('pointermove', (ev) => {
  if (!tutorialTrackerDragState || ev.pointerId !== tutorialTrackerDragState.pointerId) return;
  if (!tutorialTrackerDragState.active) {
    const movedDist = Math.hypot(
      ev.clientX - tutorialTrackerDragState.startX,
      ev.clientY - tutorialTrackerDragState.startY
    );
    if (movedDist < 4) return;
    tutorialTrackerDragState.active = true;
    if (tutorialTracker.parentElement !== hudTop) {
      // Move directly inside #hud-top (z-index: 20, no CSS transform) so position:fixed
      // maps 1:1 to viewport coords while remaining strictly behind #window-layer (z-index: 60).
      hudTop.appendChild(tutorialTracker);
    }
    tutorialTrackerDragPos = {
      left: tutorialTrackerDragState.initialLeft,
      top: tutorialTrackerDragState.initialTop
    };
    tutorialTracker.classList.add('is-dragged', 'is-dragging');
  }
  const rect = tutorialTracker.getBoundingClientRect();
  const maxLeft = Math.max(6, window.innerWidth - rect.width - 6);
  const maxTop = Math.max(6, window.innerHeight - rect.height - 6);
  const nextLeft = Math.round(Math.max(6, Math.min(maxLeft, ev.clientX - tutorialTrackerDragState.offsetX)));
  const nextTop = Math.round(Math.max(6, Math.min(maxTop, ev.clientY - tutorialTrackerDragState.offsetY)));
  tutorialTrackerDragPos = { left: nextLeft, top: nextTop };
  tutorialTracker.style.left = `${nextLeft}px`;
  tutorialTracker.style.top = `${nextTop}px`;
  scheduleTutorialArrowSync();
});

const finishTutorialTrackerDrag = (ev: PointerEvent): void => {
  if (!tutorialTrackerDragState || ev.pointerId !== tutorialTrackerDragState.pointerId) return;
  tutorialTrackerDragState = null;
  tutorialTracker.classList.remove('is-dragging');
  scheduleTutorialArrowSync();
};
window.addEventListener('pointerup', finishTutorialTrackerDrag);
window.addEventListener('pointercancel', finishTutorialTrackerDrag);

tutorialTracker.addEventListener('dblclick', (ev) => {
  const target = ev.target as HTMLElement | null;
  if (!target || target.closest('button')) return;
  if (target.closest('[data-tutorial-drag-handle]') && tutorialTrackerDragPos) {
    ev.stopPropagation();
    resetTutorialTrackerPosition();
    scheduleTutorialArrowSync();
  }
});

window.addEventListener('resize', () => {
  clampTutorialTrackerPosition();
  scheduleTutorialArrowSync();
});

tutorialTracker.addEventListener('click', (ev) => {
  const target = ev.target as HTMLElement | null;
  if (!target) return;
  if (target.closest('[data-tutorial-collapse]')) {
    tutorialTrackerCollapsed = !tutorialTrackerCollapsed;
    if (tutorialTrackerCollapsed) tutorialTrackerHintOpen = false;
    lastTutorialTrackerSig = '';
    hapticTap(false);
    updateTutorialTracker();
    return;
  }
  if (target.closest('[data-tutorial-hint-toggle]')) {
    tutorialTrackerHintOpen = !tutorialTrackerHintOpen;
    if (tutorialTrackerHintOpen) tutorialTrackerCollapsed = false;
    lastTutorialTrackerSig = '';
    hapticTap(false);
    updateTutorialTracker();
    return;
  }
});

function getActiveStarfallSpotlightMenus(): Set<string> {
  const out = new Set<string>();
  if (!isOnActiveTutorial() || !selfPlayer) return out;
  const activeQuest = getNextTutorialQuest(selfPlayer);
  if (!activeQuest) return out;
  const rec = getQuestProgress(selfPlayer, activeQuest.id);
  if (rec.status !== 'in_progress') return out;
  const stage = activeQuest.stages[rec.stage];
  const meta = STARFALL_CHAPTER_BY_QUEST_ID[activeQuest.id];
  const menus = stage && meta?.stageMenuSpotlights?.[stage.id];
  if (menus) {
    for (const m of menus) out.add(m);
  }
  return out;
}

function renderTutorialWindowGuide(entry: FloatingWindowEntry): void {
  // Always keep the legacy top-of-window banner slot hidden so 100% of the real menu is visible!
  // Contextual explanations now float as pointing tooltips anchored directly to controls inside the menu.
  if (!entry.tutorialGuideEl.hidden || entry.tutorialGuideEl.innerHTML) {
    entry.tutorialGuideEl.hidden = true;
    entry.tutorialGuideEl.innerHTML = '';
  }
  const hasTour = Boolean(STARFALL_MENU_TOURS[entry.id]);
  entry.tutorialHelpBtn.hidden = !(isOnActiveTutorial() && isOnTutorialIsland() && Boolean(selfPlayer?.tutorial) && hasTour);
}

function refreshAllTutorialWindowGuides(): void {
  for (const win of openWindows.values()) {
    renderTutorialWindowGuide(win);
  }
}

function syncTutorialMenuDockUi(force = false): void {
  const active = isOnTutorialIsland() && isOnActiveTutorial() && Boolean(selfPlayer?.tutorial);
  const spotlightSet = active ? getActiveStarfallSpotlightMenus() : new Set<string>();
  const spotlightKey = Array.from(spotlightSet).join(',');
  const sig = `${active ? '1' : '0'}|${isMenuDockOpen ? '1' : '0'}|${hoveredDockTutorialEntry ?? ''}|${spotlightKey}`;
  if (!force && sig === lastTutorialDockSig) {
    return;
  }
  lastTutorialDockSig = sig;

  const needsMenuAttention = active && spotlightSet.size > 0;
  btnMenuToggle.classList.toggle('tutorial-dock-target', needsMenuAttention && !isMenuDockOpen);

  menuDock.querySelectorAll<HTMLButtonElement>('.dock-btn[data-modal]').forEach((btn) => {
    const mId = btn.dataset.modal ?? '';
    btn.classList.toggle('tutorial-dock-target', active && spotlightSet.has(mId));
    btn.classList.remove('is-tutorial-visited');
  });
  const chatPopoutTargetBtn = document.getElementById('btn-hud-chat-popout');
  if (chatPopoutTargetBtn) {
    chatPopoutTargetBtn.classList.remove('tutorial-dock-target');
  }
  const heroesBtn = document.getElementById('dock-switch-char');
  if (heroesBtn) {
    heroesBtn.classList.remove('tutorial-dock-target');
  }

  // Always keep the old top-of-dock tip bar hidden — dock previews now float as pointing tooltips.
  if (!dockTutorialTip.hidden || dockTutorialTip.innerHTML) {
    dockTutorialTip.hidden = true;
    dockTutorialTip.innerHTML = '';
  }
  scheduleTutorialArrowSync();
}

function updateTutorialTracker(): void {
  if (!isOnActiveTutorial() || !selfPlayer?.tutorial) {
    if (!tutorialTracker.hidden) {
      tutorialTracker.hidden = true;
      tutorialTracker.innerHTML = '';
      lastTutorialTrackerSig = '';
      lastTutorialTrackerStep = '';
      savedTutorialListScrollTop = 0;
      pinnedTutorialArrowMenu = null;
      resetTutorialTrackerPosition();
      refreshAllTutorialWindowGuides();
    }
    syncTutorialMenuDockUi();
    return;
  }

  const curZoneId = currentMap?.id ?? selfPlayer.zoneId;
  const nextQuest = getNextTutorialQuest(selfPlayer);
  const completedChapters = STARFALL_CHAPTER_META.filter(
    (c) => getQuestStatus(selfPlayer!, c.questId) === 'completed'
  ).length;
  const charterReady =
    !nextQuest ||
    getQuestStatus(selfPlayer, STARFALL_FINAL_QUEST_ID) === 'completed' ||
    selfPlayer.tutorial.step === 'depart';

  let chapterPill = 'Sail!';
  let chapterTitle = 'Board the Valenhold Sailboat';
  let directionLine =
    curZoneId === 'tutorial_harbor'
      ? 'Passage Charter stamped — board the Valenhold Sailboat at the east pier!'
      : 'Passage Charter stamped — head east to Starfall Harbor & board the Sailboat!';
  let controlHint = 'Arrival grants immediate full control in Valenhold Haven + Main Story Ch. 1.';
  let activeChapterIdx = STARFALL_CHAPTER_META.length;
  let stageSig = 'depart';

  if (!charterReady && nextQuest) {
    const meta = STARFALL_CHAPTER_BY_QUEST_ID[nextQuest.id] ?? STARFALL_CHAPTER_META[0];
    activeChapterIdx = meta.chapter - 1;
    chapterPill = `${meta.chapter}/${STARFALL_CHAPTER_META.length}`;
    chapterTitle = meta.shortTitle;
    controlHint = meta.controlTip;

    const rec = getQuestProgress(selfPlayer, nextQuest.id);
    if (curZoneId !== meta.zoneId) {
      const zoneOrder = Array.from(TUTORIAL_ZONE_IDS);
      const curIdx = zoneOrder.indexOf(curZoneId);
      const targetIdx = zoneOrder.indexOf(meta.zoneId);
      const dirWord = targetIdx > curIdx ? 'east' : 'west';
      directionLine = `Follow the ${dirWord} road to ${meta.zoneName} and speak with ${meta.npcName}.`;
      stageSig = `${nextQuest.id}:travel:${meta.zoneId}`;
    } else if (rec.status === 'not_started') {
      directionLine = `Speak with ${meta.npcName} to begin ${meta.shortTitle}.`;
      stageSig = `${nextQuest.id}:start`;
    } else {
      const stage = nextQuest.stages[rec.stage];
      const counts = stage ? getStageProgressCounts(selfPlayer, nextQuest, rec.stage) : null;
      const countSuffix = counts && counts.target > 1 ? ` (${counts.current}/${counts.target})` : '';
      directionLine = stage ? `${stage.objectiveLabel}${countSuffix}` : `Report back to ${meta.npcName}.`;
      stageSig = `${nextQuest.id}:${rec.stage}:${counts ? `${counts.current}/${counts.target}` : ''}`;
    }
  }

  const sig = `${curZoneId}|${completedChapters}|${stageSig}|${tutorialTrackerCollapsed ? '1' : '0'}|${tutorialTrackerHintOpen ? '1' : '0'}`;
  if (sig === lastTutorialTrackerSig) return;
  lastTutorialTrackerSig = sig;

  const dotsHtml = STARFALL_CHAPTER_META.map((c, idx) => {
    const isDone = getQuestStatus(selfPlayer!, c.questId) === 'completed';
    const clsName = isDone ? 'is-done' : idx === activeChapterIdx ? 'is-active' : '';
    return `<span class="tutorial-dot ${clsName}" title="Ch. ${c.chapter}: ${escapeHudHtml(c.shortTitle)} (${escapeHudHtml(c.zoneName)})"></span>`;
  }).join('');

  const dragGripHtml =
    '<span class="tutorial-drag-dots" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span></span>';

  tutorialTracker.hidden = false;
  tutorialTracker.classList.toggle('is-collapsed', tutorialTrackerCollapsed);
  tutorialTracker.innerHTML = `
    <div class="tutorial-tracker-head tutorial-drag-handle" data-tutorial-drag-handle title="Drag to move (double-click to reset position)">
      <div class="tutorial-tracker-title-row">
        ${dragGripHtml}
        <span class="tutorial-step-pill">${escapeHudHtml(chapterPill)}</span>
        <span class="tutorial-step-title">${escapeHudHtml(chapterTitle)}</span>
      </div>
      <div class="tutorial-head-controls">
        <button type="button" class="tutorial-collapse-btn ${tutorialTrackerHintOpen ? 'is-active' : ''}" data-tutorial-hint-toggle title="${tutorialTrackerHintOpen ? 'Hide control tip' : 'Show control tip'}" aria-label="Toggle Control Tip">?</button>
        <button type="button" class="tutorial-collapse-btn" data-tutorial-collapse title="${tutorialTrackerCollapsed ? 'Expand guide' : 'Minimize guide'}" aria-label="Toggle Starfall Guide">${tutorialTrackerCollapsed ? '▸' : '▾'}</button>
      </div>
    </div>
    <div class="tutorial-dots-row" aria-hidden="true">${dotsHtml}</div>
    ${
      tutorialTrackerCollapsed
        ? ''
        : `<div class="tutorial-tracker-body"><span class="tutorial-tracker-desc" title="${escapeHudHtml(directionLine)}">${escapeHudHtml(directionLine)}</span></div>${
            tutorialTrackerHintOpen
              ? `<div class="tutorial-tracker-hint">${escapeHudHtml(controlHint)}</div>`
              : ''
          }`
    }
  `;

  clampTutorialTrackerPosition();
  refreshAllTutorialWindowGuides();
  syncTutorialMenuDockUi();
}
let characterSubTab: 'gear' | 'belt' | 'style' = 'gear';
let currentPlayerMail: PlayerMailEntry[] = [];
let pendingDuelInvite: {
  requesterId: string;
  requesterName: string;
  requesterLevel: number;
  requesterClassId: ClassId;
  rules?: DuelRules;
} | null = null;
let activeDuelHud: {
  opponentName: string;
  phase: 'countdown' | 'fighting';
  countdownSec: number;
  rules?: DuelRules;
} | null = null;

function formatDuelRulesTags(rules?: DuelRules): string {
  if (!rules) return '';
  const bits: string[] = [];
  if (rules.noPotions) bits.push('No Potions');
  if (rules.equalized) bits.push('Equalized');
  if (rules.wagerGold && rules.wagerGold > 0) bits.push(`${rules.wagerGold.toLocaleString()}g Wager`);
  return bits.length > 0 ? ` <span class="item-rarity-pill" style="color:#fde68a; border-color:rgba(250,204,21,0.45);">${bits.join(' • ')}</span>` : '';
}

function updateDuelBanner(): void {
  if (isOnTutorialIsland()) {
    duelBanner.hidden = true;
    duelBanner.innerHTML = '';
    return;
  }
  const swordIcon = pixelIconHtml('sword_cross', 'px-icon-sm');
  if (pendingDuelInvite) {
    const inv = pendingDuelInvite;
    duelBanner.hidden = false;
    duelBanner.innerHTML = `
      <div class="ready-check-head">
        <strong>${swordIcon} Duel Challenge: ${escapeHudHtml(inv.requesterName)} (Lv.${inv.requesterLevel})${formatDuelRulesTags(inv.rules)}</strong>
      </div>
      <div class="ready-check-actions">
        <button type="button" class="btn-primary btn-xs" id="btn-duel-accept">✓ Accept</button>
        <button type="button" class="btn-danger btn-xs" id="btn-duel-decline">✕ Decline</button>
      </div>
    `;
    duelBanner.querySelector<HTMLButtonElement>('#btn-duel-accept')?.addEventListener('click', () => {
      network.send({ type: 'duel_respond', requesterId: inv.requesterId, accept: true });
      pendingDuelInvite = null;
      updateDuelBanner();
    });
    duelBanner.querySelector<HTMLButtonElement>('#btn-duel-decline')?.addEventListener('click', () => {
      network.send({ type: 'duel_respond', requesterId: inv.requesterId, accept: false });
      pendingDuelInvite = null;
      updateDuelBanner();
    });
    return;
  }
  if (activeDuelHud) {
    const d = activeDuelHud;
    duelBanner.hidden = false;
    const oppEsc = escapeHudHtml(d.opponentName);
    const rulesHtml = formatDuelRulesTags(d.rules);
    const statusHtml =
      d.phase === 'countdown'
        ? `${swordIcon} Duel vs ${oppEsc} — Starting in ${d.countdownSec}s...${rulesHtml}`
        : `${swordIcon} DUELING ${oppEsc}! (Non-lethal — ends at 1 HP)${rulesHtml}`;
    duelBanner.innerHTML = `
      <div class="ready-check-head">
        <strong>${statusHtml}</strong>
        <button type="button" class="btn-danger btn-xs" id="btn-duel-forfeit">Forfeit</button>
      </div>
    `;
    duelBanner.querySelector<HTMLButtonElement>('#btn-duel-forfeit')?.addEventListener('click', () => {
      network.send({ type: 'duel_forfeit' });
    });
    return;
  }
  duelBanner.hidden = true;
  duelBanner.innerHTML = '';
}

function triggerZoneTransition(zoneName: string, subtitle?: string, zoneId?: string): void {
  if (zoneFadeHideTimer !== null) {
    window.clearTimeout(zoneFadeHideTimer);
    zoneFadeHideTimer = null;
  }
  const tintMap: Record<string, string> = {
    tutorial_island: 'radial-gradient(circle at 50% 45%, rgba(30, 68, 92, 0.44), rgba(10, 18, 28, 0.84))',
    tutorial_grove: 'radial-gradient(circle at 50% 45%, rgba(24, 66, 44, 0.44), rgba(8, 18, 14, 0.84))',
    tutorial_ruins: 'radial-gradient(circle at 50% 45%, rgba(44, 34, 72, 0.48), rgba(10, 10, 22, 0.86))',
    tutorial_harbor: 'radial-gradient(circle at 50% 45%, rgba(24, 62, 92, 0.46), rgba(8, 16, 26, 0.85))',
    valenhold: 'radial-gradient(circle at 50% 45%, rgba(42, 34, 18, 0.44), rgba(10, 10, 14, 0.84))',
    valenhold_bank: 'radial-gradient(circle at 50% 45%, rgba(56, 42, 22, 0.54), rgba(12, 9, 6, 0.9))',
    valenhold_forge: 'radial-gradient(circle at 50% 45%, rgba(72, 34, 16, 0.54), rgba(14, 8, 6, 0.9))',
    valenhold_pet_sanctuary: 'radial-gradient(circle at 50% 45%, rgba(22, 62, 34, 0.54), rgba(8, 16, 10, 0.9))',
    valenhold_library: 'radial-gradient(circle at 50% 45%, rgba(26, 42, 86, 0.56), rgba(8, 11, 24, 0.92))',
    valenhold_hall: 'radial-gradient(circle at 50% 45%, rgba(54, 38, 22, 0.52), rgba(12, 9, 7, 0.9))',
    valenhold_sanctuary: 'radial-gradient(circle at 50% 45%, rgba(22, 54, 42, 0.52), rgba(8, 14, 12, 0.9))',
    valenhold_shop: 'radial-gradient(circle at 50% 45%, rgba(58, 36, 20, 0.52), rgba(12, 9, 6, 0.9))',
    valenhold_salon: 'radial-gradient(circle at 50% 45%, rgba(54, 24, 68, 0.52), rgba(12, 7, 16, 0.9))',
    valenhold_bakery: 'radial-gradient(circle at 50% 45%, rgba(76, 44, 18, 0.52), rgba(16, 10, 6, 0.9))',
    meadows_old_mill: 'radial-gradient(circle at 50% 45%, rgba(62, 46, 26, 0.52), rgba(14, 10, 7, 0.9))',
    briarwood_chapel: 'radial-gradient(circle at 50% 45%, rgba(44, 26, 66, 0.56), rgba(10, 8, 16, 0.92))',
    valenhold_wizard_tower: 'radial-gradient(circle at 50% 45%, rgba(46, 32, 96, 0.56), rgba(10, 9, 24, 0.92))',
    valenhold_knight_fortress: 'radial-gradient(circle at 50% 45%, rgba(68, 24, 24, 0.54), rgba(12, 13, 18, 0.92))',
    valenhold_archery_tower: 'radial-gradient(circle at 50% 45%, rgba(22, 58, 36, 0.54), rgba(9, 16, 12, 0.92))',
    meadows: 'radial-gradient(circle at 50% 45%, rgba(22, 48, 30, 0.44), rgba(8, 14, 10, 0.84))',
    meadows_quarry: 'radial-gradient(circle at 50% 45%, rgba(62, 44, 24, 0.46), rgba(14, 11, 8, 0.86))',
    sunbrook_crossing: 'radial-gradient(circle at 50% 45%, rgba(22, 54, 42, 0.44), rgba(8, 15, 13, 0.84))',
    briarwood_thicket: 'radial-gradient(circle at 50% 45%, rgba(18, 44, 24, 0.48), rgba(7, 13, 9, 0.86))',
    briarwood_chapel_grounds: 'radial-gradient(circle at 50% 45%, rgba(26, 40, 34, 0.5), rgba(8, 12, 11, 0.88))',
    blightwood_outskirts: 'radial-gradient(circle at 50% 45%, rgba(42, 24, 58, 0.5), rgba(10, 8, 16, 0.88))',
    blightwood_glade: 'radial-gradient(circle at 50% 45%, rgba(48, 22, 68, 0.52), rgba(10, 7, 18, 0.9))',
    goblin_outpost: 'radial-gradient(circle at 50% 45%, rgba(44, 46, 18, 0.48), rgba(11, 12, 7, 0.86))',
    frontier_outpost: 'radial-gradient(circle at 50% 45%, rgba(56, 40, 22, 0.46), rgba(12, 10, 8, 0.86))',
    frontier_outpost_barracks: 'radial-gradient(circle at 50% 45%, rgba(62, 32, 24, 0.54), rgba(12, 10, 12, 0.92))',
    frontier_outpost_smithy: 'radial-gradient(circle at 50% 45%, rgba(76, 36, 16, 0.54), rgba(14, 8, 6, 0.92))',
    frontier_outpost_tavern: 'radial-gradient(circle at 50% 45%, rgba(64, 42, 20, 0.52), rgba(14, 10, 7, 0.9))',
    ironfang_timberlands: 'radial-gradient(circle at 50% 45%, rgba(28, 48, 26, 0.48), rgba(8, 13, 9, 0.88))',
    sunken_catacombs: 'radial-gradient(circle at 50% 45%, rgba(46, 36, 54, 0.52), rgba(10, 8, 14, 0.9))',
    bonechill_barrows: 'radial-gradient(circle at 50% 45%, rgba(34, 46, 66, 0.52), rgba(8, 11, 18, 0.9))',
    ironfang_fortress: 'radial-gradient(circle at 50% 45%, rgba(74, 24, 20, 0.54), rgba(14, 8, 8, 0.9))',
    whisperwood: 'radial-gradient(circle at 50% 45%, rgba(18, 46, 28, 0.46), rgba(7, 14, 10, 0.86))',
    highland_watch: 'radial-gradient(circle at 50% 45%, rgba(30, 48, 36, 0.46), rgba(9, 14, 12, 0.86))',
    mirrorlake: 'radial-gradient(circle at 50% 45%, rgba(16, 46, 66, 0.46), rgba(7, 13, 20, 0.86))',
    mirrorlake_boathouse: 'radial-gradient(circle at 50% 45%, rgba(20, 56, 74, 0.54), rgba(7, 14, 20, 0.92))',
    starlight_cove: 'radial-gradient(circle at 50% 45%, rgba(44, 24, 72, 0.48), rgba(9, 7, 20, 0.88))',
    starlight_shoals: 'radial-gradient(circle at 50% 45%, rgba(56, 28, 92, 0.52), rgba(10, 7, 24, 0.9))',
    ironpeak: 'radial-gradient(circle at 50% 45%, rgba(56, 36, 24, 0.46), rgba(12, 10, 9, 0.86))',
    ironpeak_depths: 'radial-gradient(circle at 50% 45%, rgba(48, 32, 30, 0.52), rgba(11, 8, 9, 0.9))',
    ruins: 'radial-gradient(circle at 50% 45%, rgba(54, 18, 18, 0.5), rgba(12, 7, 8, 0.88))',
    ashen_citadel: 'radial-gradient(circle at 50% 45%, rgba(58, 22, 44, 0.52), rgba(12, 7, 12, 0.9))',
    sunscorched_dunes: 'radial-gradient(circle at 50% 45%, rgba(66, 44, 16, 0.46), rgba(16, 11, 6, 0.85))',
    mirage_canyon: 'radial-gradient(circle at 50% 45%, rgba(78, 38, 16, 0.48), rgba(18, 10, 6, 0.87))',
    frostpeak_summit: 'radial-gradient(circle at 50% 45%, rgba(22, 52, 78, 0.46), rgba(8, 16, 26, 0.86))',
    glacier_ridge: 'radial-gradient(circle at 50% 45%, rgba(18, 46, 82, 0.5), rgba(7, 14, 28, 0.88))',
    obsidian_caldera: 'radial-gradient(circle at 50% 45%, rgba(92, 22, 16, 0.54), rgba(16, 6, 6, 0.9))',
    caldera_core: 'radial-gradient(circle at 50% 45%, rgba(112, 20, 12, 0.58), rgba(18, 5, 5, 0.92))'
  };
  zoneTransitionOverlay.style.background =
    (zoneId && tintMap[zoneId]) || 'radial-gradient(circle at 50% 45%, rgba(20, 22, 32, 0.46), rgba(7, 9, 14, 0.86))';
  zoneTransitionTitle.textContent = zoneName;
  zoneTransitionSub.textContent = subtitle ?? '';
  zoneTransitionOverlay.classList.add('is-active');
  zoneFadeHideTimer = window.setTimeout(() => {
    zoneTransitionOverlay.classList.remove('is-active');
    zoneFadeHideTimer = null;
  }, 420);
}

function updateToolSwapPill(): void {
  if (!selfPlayer) {
    toolSwapPill.hidden = true;
    lastToolSwapSig = '';
    return;
  }

  const held = selfPlayer.equipment.weapon;
  const heldId = held?.id ?? null;
  const heldKind = held?.kind ?? null;
  // Automatically remember the combat weapon swapped out whenever equipping a skilling tool
  if (heldId !== prevObservedWeaponId) {
    if (heldKind === 'tool' && prevObservedWeaponKind === 'equipment' && prevObservedWeaponId) {
      lastCombatWeaponId = prevObservedWeaponId;
      weaponSwapBackDismissedForToolId = null;
    } else if (heldKind === 'equipment') {
      weaponSwapBackDismissedForToolId = null;
    }
    prevObservedWeaponId = heldId;
    prevObservedWeaponKind = heldKind;
  }

  const now = Date.now();
  if (activeToolSwapPrompt) {
    const stillInBag = selfPlayer.inventory.some((i) => i.id === activeToolSwapPrompt!.toolItemId);
    if (now >= activeToolSwapPrompt.expiresAt || !stillInBag) {
      activeToolSwapPrompt = null;
    }
  }

  if (activeToolSwapPrompt) {
    const p = activeToolSwapPrompt;
    const sig = `prompt|${p.toolItemId}|${p.nodeId}`;
    toolSwapPill.hidden = false;
    toolSwapPill.classList.remove('is-weapon-return');
    if (sig !== lastToolSwapSig) {
      lastToolSwapSig = sig;
      const iconUrl = getItemSpriteDataUrl(p.toolTemplateId);
      toolSwapPill.innerHTML = `
        <button type="button" class="tool-swap-action" data-tool-swap-go="1">
          <img src="${iconUrl}" alt="" class="tool-swap-icon" draggable="false" />
          <span>Equip ${escapeHudHtml(p.toolName)} &amp; ${escapeHudHtml(p.actionLabel)}</span>
        </button>
        <button type="button" class="tool-swap-dismiss" data-tool-swap-close="1" aria-label="Dismiss">✕</button>`;
    }
    return;
  }

  // Quick 1-tap swap-back chip while holding a skilling tool if previous combat weapon is in the Bag
  if (held && held.kind === 'tool' && lastCombatWeaponId && weaponSwapBackDismissedForToolId !== held.id) {
    const prevWeapon = selfPlayer.inventory.find((i) => i.id === lastCombatWeaponId && i.kind === 'equipment');
    if (prevWeapon) {
      const sig = `return|${held.id}|${prevWeapon.id}`;
      toolSwapPill.hidden = false;
      toolSwapPill.classList.add('is-weapon-return');
      if (sig !== lastToolSwapSig) {
        lastToolSwapSig = sig;
        const iconUrl = getItemSpriteDataUrl(prevWeapon.templateId);
        toolSwapPill.innerHTML = `
          <button type="button" class="tool-swap-action" data-weapon-swap-back="${prevWeapon.id}">
            <img src="${iconUrl}" alt="" class="tool-swap-icon" draggable="false" />
            <span>Swap back: ${escapeHudHtml(prevWeapon.name)}</span>
          </button>
          <button type="button" class="tool-swap-dismiss" data-tool-swap-close="1" aria-label="Dismiss">✕</button>`;
      }
      return;
    }
  }

  toolSwapPill.hidden = true;
  lastToolSwapSig = '';
}

toolSwapPill.addEventListener('click', (ev) => {
  const target = ev.target as HTMLElement | null;
  if (!target) return;
  if (target.closest('[data-tool-swap-close]')) {
    if (activeToolSwapPrompt) {
      activeToolSwapPrompt = null;
    } else if (selfPlayer?.equipment.weapon?.kind === 'tool') {
      weaponSwapBackDismissedForToolId = selfPlayer.equipment.weapon.id;
    }
    updateToolSwapPill();
    return;
  }
  if (target.closest('[data-tool-swap-go]') && activeToolSwapPrompt) {
    const prompt = activeToolSwapPrompt;
    if (selfPlayer?.equipment.weapon && selfPlayer.equipment.weapon.kind === 'equipment') {
      lastCombatWeaponId = selfPlayer.equipment.weapon.id;
      weaponSwapBackDismissedForToolId = null;
    }
    activeToolSwapPrompt = null;
    network.send({ type: 'equip_tool_and_interact', toolItemId: prompt.toolItemId, nodeId: prompt.nodeId });
    updateToolSwapPill();
    return;
  }
  const backBtn = target.closest<HTMLButtonElement>('[data-weapon-swap-back]');
  if (backBtn?.dataset.weaponSwapBack) {
    network.send({ type: 'equip_item', itemId: backBtn.dataset.weaponSwapBack });
    weaponSwapBackDismissedForToolId = null;
    updateToolSwapPill();
  }
});

readyCheckBanner.addEventListener('click', (ev) => {
  const target = ev.target as HTMLElement | null;
  if (!target) return;
  const btn = target.closest<HTMLButtonElement>('[data-rc-respond]');
  if (!btn) return;
  network.send({ type: 'party_ready_check_respond', ready: btn.dataset.rcRespond === '1' });
});
const spellSlotsContainer = document.getElementById('spell-slots')!;
const movementSlotsContainer = document.getElementById('movement-slots')!;
const btnMenuToggle = document.getElementById('btn-menu-toggle') as HTMLButtonElement;
const menuToggleIcon = document.getElementById('menu-toggle-icon')!;
const menuDock = document.getElementById('menu-dock')!;
const menuDockHeader = document.getElementById('menu-dock-header')!;
const dockCloseMenu = document.getElementById('dock-close-menu') as HTMLButtonElement;
const dockCloseAll = document.getElementById('dock-close-all') as HTMLButtonElement;
const dockTutorialTip = document.getElementById('dock-tutorial-tip')!;

menuDock.addEventListener('pointerover', (ev) => {
  if (!isOnActiveTutorial()) return;
  const btn = (ev.target as HTMLElement | null)?.closest<HTMLButtonElement>('.dock-btn');
  if (!btn) return;
  const entryId: TutorialDockEntryId | null =
    btn.id === 'dock-switch-char'
      ? 'heroes'
      : btn.dataset.modal && isValidTutorialMenuId(btn.dataset.modal)
        ? btn.dataset.modal
        : null;
  if (entryId && hoveredDockTutorialEntry !== entryId) {
    hoveredDockTutorialEntry = entryId;
    syncTutorialMenuDockUi();
  }
});
menuDock.addEventListener('pointerleave', () => {
  if (hoveredDockTutorialEntry !== null) {
    hoveredDockTutorialEntry = null;
    syncTutorialMenuDockUi();
  }
});
const lobbyMusicBtn = document.getElementById('lobby-music-btn') as HTMLButtonElement | null;
const lobbyMusicLabel = document.getElementById('lobby-music-label');
const btnHpPot = document.getElementById('btn-hp-pot') as HTMLButtonElement;
const btnMpPot = document.getElementById('btn-mp-pot') as HTMLButtonElement;
const hpPotIcon = document.getElementById('hp-pot-icon')!;
const mpPotIcon = document.getElementById('mp-pot-icon')!;
const btnSkillNearby = document.getElementById('btn-skill-nearby') as HTMLButtonElement;
const skillNearbyLabel = document.getElementById('skill-nearby-label')!;
const btnNpcNearby = document.getElementById('btn-npc-nearby') as HTMLButtonElement;
const npcNearbyBadge = document.getElementById('npc-nearby-badge')!;
const npcNearbyLabel = document.getElementById('npc-nearby-label')!;
const btnLootNearby = document.getElementById('btn-loot-nearby') as HTMLButtonElement;
const btnBarSwap = document.getElementById('btn-bar-swap') as HTMLButtonElement;
const barSwapCount = document.getElementById('bar-swap-count')!;
const btnAutoAttack = document.getElementById('btn-auto-attack') as HTMLButtonElement;
const attackStickKnob = document.getElementById('attack-stick-knob')!;
const autoAttackIcon = document.getElementById('auto-attack-icon')!;
const hpPotCount = document.getElementById('hp-pot-count')!;
const mpPotCount = document.getElementById('mp-pot-count')!;
const pinnedQuestHud = document.getElementById('pinned-quest-hud')!;
const hudChatBox = document.getElementById('hud-chat-box')!;
const hudChatHeader = hudChatBox.querySelector<HTMLElement>('.hud-chat-header')!;
const hudChatDragHandle = document.getElementById('hud-chat-drag-handle');
const btnHudChatToggle = document.getElementById('btn-hud-chat-toggle') as HTMLButtonElement;
const btnHudChatPopout = document.getElementById('btn-hud-chat-popout') as HTMLButtonElement;
const hudChatUnreadEl = document.getElementById('hud-chat-unread')!;
const hudChatChevron = document.getElementById('hud-chat-chevron')!;
const hudChatBody = document.getElementById('hud-chat-body')!;
const hudChatMessages = document.getElementById('hud-chat-messages')!;
const hudChatEmoteTray = document.getElementById('hud-chat-emote-tray') as HTMLDivElement;
const hudChatForm = document.getElementById('hud-chat-form') as HTMLFormElement;
const btnHudChatChannel = document.getElementById('btn-hud-chat-channel') as HTMLButtonElement;
const hudChatInput = document.getElementById('hud-chat-input') as HTMLInputElement;
const btnHudChatEmotes = document.getElementById('btn-hud-chat-emotes') as HTMLButtonElement;
const hudChatEmoteIcon = document.getElementById('hud-chat-emote-icon') as HTMLImageElement;

const HUD_CHAT_COLLAPSED_STORAGE_KEY = 'lutik.hud.chatCollapsed';
const HUD_CHAT_POS_STORAGE_KEY = 'lutik.hud.chatPos';
const HUD_QUEST_TRACKER_COLLAPSED_STORAGE_KEY = 'lutik.hud.questTrackerCollapsed';
let lastPinnedQuestSig = '';
let questTrackerCollapsed = (() => {
  try {
    return window.localStorage.getItem(HUD_QUEST_TRACKER_COLLAPSED_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
})();
const lastTrackedProgressCounts = new Map<string, number>();
let lastDamageSkinSig = '';
let lastKnownMountId: string | null = null;
let hudChatCollapsed = (() => {
  try {
    const saved = window.localStorage.getItem(HUD_CHAT_COLLAPSED_STORAGE_KEY);
    if (saved !== null) return saved === 'true';
    if (typeof window !== 'undefined' && window.innerWidth <= 520 && window.innerHeight > window.innerWidth) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
})();
let hudChatUnread = 0;
let hudChatChannel: 'global' | 'party' | 'guild' = 'global';
let hudChatEmoteOpen = false;
let lastHudChatSig = '';

function readSavedHudChatAnchor(): FloatingBoxAnchor | null {
  try {
    const raw = window.localStorage.getItem(HUD_CHAT_POS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<FloatingBoxAnchor> | null;
    if (
      !parsed ||
      typeof parsed.xRatio !== 'number' ||
      !Number.isFinite(parsed.xRatio) ||
      typeof parsed.yRatio !== 'number' ||
      !Number.isFinite(parsed.yRatio)
    ) {
      return null;
    }
    return {
      xRatio: Math.max(0, Math.min(1, parsed.xRatio)),
      yRatio: Math.max(0, Math.min(1, parsed.yRatio)),
      anchorX: parsed.anchorX === 'right' ? 'right' : 'left',
      anchorY: parsed.anchorY === 'top' ? 'top' : 'bottom'
    };
  } catch {
    return null;
  }
}

function writeSavedHudChatAnchor(anchor: FloatingBoxAnchor | null): void {
  try {
    if (!anchor) {
      window.localStorage.removeItem(HUD_CHAT_POS_STORAGE_KEY);
    } else {
      window.localStorage.setItem(HUD_CHAT_POS_STORAGE_KEY, JSON.stringify(anchor));
    }
  } catch {
    // ignore storage errors
  }
}

let hudChatAnchor: FloatingBoxAnchor | null = readSavedHudChatAnchor();
let hudChatDragState: {
  pointerId: number;
  startX: number;
  startY: number;
  offsetX: number;
  offsetY: number;
  initialLeft: number;
  initialTop: number;
  startedOnHandle: boolean;
  active: boolean;
} | null = null;
let suppressHudChatToggleClickUntil = 0;
let lastHudChatHandleTapAt = 0;

function syncHudChatEmoteDirection(): void {
  if (gameScreen.hidden) return;
  const rect = hudChatBox.getBoundingClientRect();
  hudChatBox.classList.toggle('is-emote-below', rect.top > 0 && rect.top < 168);
}

function applyHudChatPosition(left: number, top: number, persist: boolean): void {
  hudChatBox.classList.add('is-dragged');
  const rect = hudChatBox.getBoundingClientRect();
  const w = Math.max(96, rect.width || (hudChatCollapsed ? 116 : 272));
  const h = Math.max(24, rect.height || (hudChatCollapsed ? 28 : 132));
  const insets = readSafeViewportInsets();
  const clamped = computeClampedFloatingBox({
    left,
    top,
    width: w,
    height: h,
    viewW: window.innerWidth,
    viewH: window.innerHeight,
    insets,
    padPx: 6
  });
  hudChatBox.style.left = `${clamped.left}px`;
  hudChatBox.style.top = `${clamped.top}px`;
  syncHudChatEmoteDirection();
  if (persist) {
    hudChatAnchor = encodeFloatingBoxAnchor({
      left: clamped.left,
      top: clamped.top,
      width: w,
      height: h,
      viewW: window.innerWidth,
      viewH: window.innerHeight,
      insets,
      padPx: 6
    });
    writeSavedHudChatAnchor(hudChatAnchor);
  }
}

function clampHudChatBoxToViewport(): void {
  if (!hudChatAnchor || gameScreen.hidden) return;
  hudChatBox.classList.add('is-dragged');
  const rect = hudChatBox.getBoundingClientRect();
  const w = Math.max(96, rect.width || (hudChatCollapsed ? 116 : 272));
  const h = Math.max(24, rect.height || (hudChatCollapsed ? 28 : 132));
  const pos = projectFloatingBoxFromAnchor({
    anchor: hudChatAnchor,
    width: w,
    height: h,
    viewW: window.innerWidth,
    viewH: window.innerHeight,
    insets: readSafeViewportInsets(),
    padPx: 6
  });
  hudChatBox.style.left = `${pos.left}px`;
  hudChatBox.style.top = `${pos.top}px`;
  syncHudChatEmoteDirection();
}

function resetHudChatPosition(withFeedback = true): void {
  hudChatAnchor = null;
  hudChatDragState = null;
  hudChatBox.classList.remove('is-dragged', 'is-dragging', 'is-emote-below');
  hudChatBox.style.left = '';
  hudChatBox.style.top = '';
  writeSavedHudChatAnchor(null);
  if (withFeedback) {
    hapticTap(false);
    showToast('Chat box reset to default position.', 'info');
  }
}

hudChatEmoteIcon.src = getEmoteSpriteDataUrl('cheer', 0);

function setHudChatEmoteOpen(open: boolean): void {
  hudChatEmoteOpen = open;
  if (open) {
    syncHudChatEmoteDirection();
  }
  hudChatEmoteTray.hidden = !open;
  btnHudChatEmotes.setAttribute('aria-expanded', String(open));
  btnHudChatEmotes.classList.toggle('is-active', open);
}

function reanchorHudChatAfterSizeChange(
  prevRect: DOMRect,
  prevAnchor: FloatingBoxAnchor
): void {
  if (gameScreen.hidden || prevRect.width <= 0) return;
  const nextRect = hudChatBox.getBoundingClientRect();
  const nextW = Math.max(96, nextRect.width || (hudChatCollapsed ? 116 : 272));
  const nextH = Math.max(24, nextRect.height || (hudChatCollapsed ? 28 : 132));
  const insets = readSafeViewportInsets();
  const nextPos = repositionFloatingBoxOnSizeChange({
    prevLeft: prevRect.left,
    prevTop: prevRect.top,
    prevWidth: prevRect.width,
    prevHeight: prevRect.height,
    nextWidth: nextW,
    nextHeight: nextH,
    anchorX: prevAnchor.anchorX,
    anchorY: prevAnchor.anchorY,
    viewW: window.innerWidth,
    viewH: window.innerHeight,
    insets,
    padPx: 6
  });
  hudChatBox.classList.add('is-dragged');
  hudChatBox.style.left = `${nextPos.left}px`;
  hudChatBox.style.top = `${nextPos.top}px`;
  const encoded = encodeFloatingBoxAnchor({
    left: nextPos.left,
    top: nextPos.top,
    width: nextW,
    height: nextH,
    viewW: window.innerWidth,
    viewH: window.innerHeight,
    insets,
    padPx: 6
  });
  hudChatAnchor = {
    xRatio: encoded.xRatio,
    yRatio: encoded.yRatio,
    anchorX: prevAnchor.anchorX,
    anchorY: prevAnchor.anchorY
  };
  writeSavedHudChatAnchor(hudChatAnchor);
  syncHudChatEmoteDirection();
}

function setHudChatCollapsed(collapsed: boolean): void {
  const prevRect =
    hudChatAnchor && !gameScreen.hidden ? hudChatBox.getBoundingClientRect() : null;
  const prevAnchor = hudChatAnchor;
  hudChatCollapsed = collapsed;
  if (!collapsed) {
    hudChatUnread = 0;
  } else if (hudChatEmoteOpen) {
    setHudChatEmoteOpen(false);
  }
  try {
    window.localStorage.setItem(HUD_CHAT_COLLAPSED_STORAGE_KEY, collapsed ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
  renderHudChatBox(true, true);
  if (prevAnchor && prevRect) {
    reanchorHudChatAfterSizeChange(prevRect, prevAnchor);
  }
}

function getAvailableHudChatChannels(): Array<'global' | 'party' | 'guild'> {
  const list: Array<'global' | 'party' | 'guild'> = ['global'];
  if (selfPlayer?.partyId) list.push('party');
  if (selfPlayer?.guildId) list.push('guild');
  return list;
}

function syncHudChatChannelBtn(): void {
  const available = getAvailableHudChatChannels();
  if (!available.includes(hudChatChannel)) {
    hudChatChannel = 'global';
  }
  const meta: Record<'global' | 'party' | 'guild', { short: string; label: string; cls: string }> = {
    global: { short: 'G', label: 'Global', cls: 'chan-global' },
    party: { short: 'P', label: 'Party', cls: 'chan-party' },
    guild: { short: 'Gu', label: 'Guild', cls: 'chan-guild' }
  };
  const info = meta[hudChatChannel];
  btnHudChatChannel.textContent = info.short;
  btnHudChatChannel.className = `hud-chat-channel-btn ${info.cls}`;
  btnHudChatChannel.title = `Channel: ${info.label} (click to switch)`;
}

function renderHudChatEmoteTray(): void {
  hudChatEmoteTray.innerHTML = EMOTE_LIST.map((em) => {
    const f0 = getEmoteSpriteDataUrl(em.id, 0);
    const f1 = getEmoteSpriteDataUrl(em.id, 1);
    return `
      <button
        type="button"
        class="hud-emote-mini-btn"
        style="--emote-accent:${em.accentColor};"
        data-hud-emote="${em.id}"
        title="${em.label} (${em.slashAliases[0]})"
      >
        <img src="${f0}" data-frame-0="${f0}" data-frame-1="${f1}" alt="${em.label}" class="hud-emote-mini-img" draggable="false" />
        <span>${em.label}</span>
      </button>`;
  }).join('');
  hudChatEmoteTray.querySelectorAll<HTMLButtonElement>('[data-hud-emote]').forEach((btn) => {
    const img = btn.querySelector<HTMLImageElement>('.hud-emote-mini-img');
    btn.addEventListener('pointerenter', () => {
      if (img?.dataset.frame1) img.src = img.dataset.frame1;
    });
    btn.addEventListener('pointerleave', () => {
      if (img?.dataset.frame0) img.src = img.dataset.frame0;
    });
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const emoteId = btn.dataset.hudEmote as EmoteId | undefined;
      if (emoteId && selfPlayer) {
        network.send({ type: 'emote', emoteId });
        hapticTap(false);
      }
      setHudChatEmoteOpen(false);
    });
  });
}

function getCanonicalChatSender(msg: ChatMessage): string {
  return (msg.senderName ?? msg.sender.replace(/^\[[^\]]+\]\s*/, '')).trim();
}

function isSenderBlockedLocally(senderName: string): boolean {
  if (!selfPlayer?.blockedNames || selfPlayer.blockedNames.length === 0) return false;
  const needle = senderName.trim().toLowerCase();
  if (!needle) return false;
  return selfPlayer.blockedNames.some((n) => n.trim().toLowerCase() === needle);
}

function purgeBlockedMessagesFromChat(explicitName?: string): void {
  const blocked = new Set<string>();
  if (explicitName && explicitName.trim()) {
    blocked.add(explicitName.trim().toLowerCase());
  }
  for (const name of selfPlayer?.blockedNames ?? []) {
    if (name && name.trim()) blocked.add(name.trim().toLowerCase());
  }
  if (blocked.size === 0) return;

  let removed = false;
  for (let i = chatLog.length - 1; i >= 0; i--) {
    const m = chatLog[i];
    if (m.channel === 'system') continue;
    const sender = getCanonicalChatSender(m).toLowerCase();
    if (sender && blocked.has(sender)) {
      chatLog.splice(i, 1);
      removed = true;
    }
  }
  if (removed) {
    renderHudChatBox(true);
    if (openWindows.has('chat')) renderGameWindow('chat');
  }
}

function blockPlayerAndPurge(targetName: string): void {
  const cleaned = targetName.trim();
  if (!cleaned) return;
  if (selfPlayer && cleaned.toLowerCase() === selfPlayer.name.toLowerCase()) {
    showToast('You cannot block yourself.', 'warning');
    return;
  }
  purgeBlockedMessagesFromChat(cleaned);
  network.send({ type: 'player_block', targetName: cleaned });
}

function renderHudChatBox(force = false, skipReanchor = false): void {
  syncHudChatChannelBtn();
  const recent = chatLog.slice(-5);
  const sig = `${hudChatCollapsed ? '1' : '0'}|${hudChatUnread}|${hudChatChannel}|${recent.map((m) => m.id).join(',')}`;
  if (!force && sig === lastHudChatSig) return;
  lastHudChatSig = sig;

  const shouldReanchor =
    !skipReanchor &&
    Boolean(hudChatAnchor) &&
    !gameScreen.hidden &&
    !hudChatCollapsed &&
    !hudChatDragState?.active;
  const prevRect = shouldReanchor ? hudChatBox.getBoundingClientRect() : null;
  const prevAnchor = shouldReanchor ? hudChatAnchor : null;

  hudChatBox.classList.toggle('is-collapsed', hudChatCollapsed);
  hudChatBody.hidden = hudChatCollapsed;
  btnHudChatToggle.setAttribute('aria-expanded', String(!hudChatCollapsed));
  btnHudChatToggle.title = hudChatCollapsed
    ? 'Expand chat (drag bar to move)'
    : 'Minimize chat (drag bar to move)';
  hudChatChevron.textContent = hudChatCollapsed ? '▸' : '▾';
  hudChatUnreadEl.hidden = !hudChatCollapsed || hudChatUnread <= 0;
  if (hudChatUnread > 0) {
    hudChatUnreadEl.textContent = hudChatUnread > 9 ? '9+' : String(hudChatUnread);
  }

  if (hudChatCollapsed) return;

  if (recent.length === 0) {
    hudChatMessages.innerHTML =
      '<div class="hud-chat-empty">Realm chat ready — type below or tap an emote!</div>';
    if (prevRect && prevAnchor) {
      reanchorHudChatAfterSizeChange(prevRect, prevAnchor);
    }
    return;
  }

  hudChatMessages.innerHTML = recent
    .map((m) => {
      const canonicalSender = getCanonicalChatSender(m);
      const isSelf = Boolean(
        selfPlayer &&
          ((m.senderId && m.senderId === selfPlayer.id) ||
            canonicalSender.toLowerCase() === selfPlayer.name.toLowerCase())
      );
      const canModerate = m.channel !== 'system' && !isSelf && canonicalSender.length >= 2;
      const modActions = canModerate
        ? `<span class="chat-mod-actions"><button type="button" class="chat-mod-btn" data-hud-report-target="${escapeHudHtml(canonicalSender)}" data-hud-report-snippet="${escapeHudHtml(m.text.slice(0, 180))}" title="Report ${escapeHudHtml(canonicalSender)}">Report</button><button type="button" class="chat-mod-btn is-block" data-hud-block-target="${escapeHudHtml(canonicalSender)}" title="Block ${escapeHudHtml(canonicalSender)}">Block</button></span>`
        : '';

      const modBadgeHtml = m.senderIsModerator
        ? `<span class="mod-name-badge" title="Lutik Moderator">${pixelIconHtml('mod_badge', 'px-icon-xs')}</span>`
        : '';

      if (m.channel === 'whisper') {
        const isOutgoing = selfPlayer && m.senderId === selfPlayer.id;
        const otherName = isOutgoing ? (m.targetName ?? 'Hero') : canonicalSender;
        const label = isOutgoing ? `To ${otherName}` : `From ${m.sender}`;
        return `<div class="hud-chat-line chat-line-whisper"><span class="chat-line-body"><button type="button" class="chat-whisper-reply-btn" data-hud-reply="${escapeHudHtml(otherName)}"><strong>${!isOutgoing ? modBadgeHtml : ''}[${escapeHudHtml(label)}]:</strong></button> ${replaceEmojisWithPixelIcons(escapeHudHtml(m.text))}</span>${modActions}</div>`;
      }
      const cls =
        m.channel === 'system'
          ? 'chat-line-system'
          : m.channel === 'party'
            ? 'chat-line-party'
            : m.channel === 'guild'
              ? 'chat-line-guild'
              : '';
      const prefix =
        m.channel === 'party'
          ? '[P] '
          : m.channel === 'guild'
            ? '[G] '
            : m.channel === 'system'
              ? '[Realm] '
              : '';
      return `<div class="hud-chat-line ${cls}"><span class="chat-line-body"><strong>${prefix}${modBadgeHtml}${escapeHudHtml(m.sender)}:</strong> ${replaceEmojisWithPixelIcons(escapeHudHtml(m.text))}</span>${modActions}</div>`;
    })
    .join('');

  hudChatMessages.scrollTop = hudChatMessages.scrollHeight;
  if (prevRect && prevAnchor) {
    reanchorHudChatAfterSizeChange(prevRect, prevAnchor);
  }
  hudChatMessages.querySelectorAll<HTMLButtonElement>('[data-hud-reply]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const who = btn.dataset.hudReply;
      if (!who) return;
      const prefix = who.includes(' ') ? `/w "${who}" ` : `/w ${who} `;
      hudChatInput.value = prefix;
      hudChatInput.focus();
      hudChatInput.setSelectionRange(hudChatInput.value.length, hudChatInput.value.length);
    });
  });
  hudChatMessages.querySelectorAll<HTMLButtonElement>('[data-hud-report-target]').forEach((btn) => {
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const target = btn.dataset.hudReportTarget;
      const snippet = btn.dataset.hudReportSnippet ?? '';
      if (target) openPlayerReportModal(target, snippet);
    });
  });
  hudChatMessages.querySelectorAll<HTMLButtonElement>('[data-hud-block-target]').forEach((btn) => {
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const target = btn.dataset.hudBlockTarget;
      if (target) blockPlayerAndPurge(target);
    });
  });
}

renderHudChatEmoteTray();

function triggerQuickMountToggle(): void {
  if (!selfPlayer) return;
  const ownedMounts = selfPlayer.ownedMounts ?? [];
  if (ownedMounts.length === 0) {
    showToast('No mount owned yet! Visit Keeper Willow inside Valenhold Pet Sanctuary to adopt a steed.', 'warning');
    return;
  }
  network.send({ type: 'mount_toggle' });
  hapticTap(false);
}

btnHudUnmount.addEventListener('click', (ev) => {
  ev.stopPropagation();
  if (!selfPlayer?.activeMountId) return;
  network.send({ type: 'mount_toggle', mountId: null });
  hapticTap(false);
});

hudChatBox.addEventListener('pointerdown', (ev) => {
  ev.stopPropagation();
});

hudChatHeader.addEventListener('pointerdown', (ev) => {
  ev.stopPropagation();
  if (ev.pointerType === 'mouse' && ev.button !== 0) return;
  const target = ev.target as HTMLElement | null;
  if (!target || target.closest('#btn-hud-chat-popout')) return;

  const rect = hudChatBox.getBoundingClientRect();
  hudChatDragState = {
    pointerId: ev.pointerId,
    startX: ev.clientX,
    startY: ev.clientY,
    offsetX: ev.clientX - rect.left,
    offsetY: ev.clientY - rect.top,
    initialLeft: Math.round(rect.left),
    initialTop: Math.round(rect.top),
    startedOnHandle: Boolean(target.closest('[data-hud-chat-drag-handle]')),
    active: false
  };
});

window.addEventListener('pointermove', (ev) => {
  if (!hudChatDragState || ev.pointerId !== hudChatDragState.pointerId) return;
  if (!hudChatDragState.active) {
    const movedDist = Math.hypot(
      ev.clientX - hudChatDragState.startX,
      ev.clientY - hudChatDragState.startY
    );
    if (movedDist < 6) return;
    hudChatDragState.active = true;
    hudChatBox.classList.add('is-dragged', 'is-dragging');
    hudChatBox.style.left = `${hudChatDragState.initialLeft}px`;
    hudChatBox.style.top = `${hudChatDragState.initialTop}px`;
    try {
      hudChatHeader.setPointerCapture?.(ev.pointerId);
    } catch {
      // Ignore synthetic pointer events without capture support
    }
  }
  applyHudChatPosition(
    ev.clientX - hudChatDragState.offsetX,
    ev.clientY - hudChatDragState.offsetY,
    false
  );
});

const finishHudChatDrag = (ev: PointerEvent): void => {
  if (!hudChatDragState || ev.pointerId !== hudChatDragState.pointerId) return;
  const state = hudChatDragState;
  hudChatDragState = null;
  if (state.active) {
    hudChatBox.classList.remove('is-dragging');
    suppressHudChatToggleClickUntil = performance.now() + 260;
    const rect = hudChatBox.getBoundingClientRect();
    applyHudChatPosition(rect.left, rect.top, true);
    try {
      if (hudChatHeader.hasPointerCapture?.(ev.pointerId)) {
        hudChatHeader.releasePointerCapture(ev.pointerId);
      }
    } catch {
      // Ignore
    }
    return;
  }
  // Support quick touch/pen double-tap on the 6-dot grip to snap chat back to default dock
  if (state.startedOnHandle && ev.pointerType !== 'mouse') {
    const now = performance.now();
    if (now - lastHudChatHandleTapAt <= 360 && hudChatAnchor) {
      lastHudChatHandleTapAt = 0;
      resetHudChatPosition(true);
    } else {
      lastHudChatHandleTapAt = now;
    }
  }
};
window.addEventListener('pointerup', finishHudChatDrag);
window.addEventListener('pointercancel', finishHudChatDrag);

hudChatHeader.addEventListener('dblclick', (ev) => {
  const target = ev.target as HTMLElement | null;
  if (!target || !target.closest('[data-hud-chat-drag-handle]')) return;
  if (!hudChatAnchor) return;
  ev.stopPropagation();
  resetHudChatPosition(true);
});

hudChatDragHandle?.addEventListener('keydown', (ev) => {
  if ((ev.key === 'Enter' || ev.key === ' ') && hudChatAnchor) {
    ev.preventDefault();
    ev.stopPropagation();
    resetHudChatPosition(true);
  }
});

btnHudChatToggle.addEventListener('click', (ev) => {
  ev.stopPropagation();
  if (performance.now() < suppressHudChatToggleClickUntil) {
    ev.preventDefault();
    return;
  }
  setHudChatCollapsed(!hudChatCollapsed);
  hapticTap(false);
});

btnHudChatPopout.addEventListener('click', (ev) => {
  ev.stopPropagation();
  openGameModal('chat');
  hapticTap(false);
});

btnHudChatChannel.addEventListener('click', (ev) => {
  ev.stopPropagation();
  const available = getAvailableHudChatChannels();
  const idx = available.indexOf(hudChatChannel);
  hudChatChannel = available[(idx + 1) % available.length] ?? 'global';
  renderHudChatBox(true);
  hapticTap(false);
});

btnHudChatEmotes.addEventListener('click', (ev) => {
  ev.stopPropagation();
  setHudChatEmoteOpen(!hudChatEmoteOpen);
  hapticTap(false);
});

hudChatInput.addEventListener('focus', () => {
  if (heldMoveKeys.size > 0) {
    heldMoveKeys.clear();
    syncKeyboardMoveVector();
  }
});

hudChatInput.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') {
    ev.stopPropagation();
    setHudChatEmoteOpen(false);
    hudChatInput.blur();
  }
});

hudChatForm.addEventListener('submit', (ev) => {
  ev.preventDefault();
  if (!selfPlayer) return;
  const text = hudChatInput.value.trim();
  if (!text) {
    hudChatInput.blur();
    return;
  }
  syncHudChatChannelBtn();
  network.send({ type: 'chat', channel: hudChatChannel, text });
  hudChatInput.value = '';
  setHudChatEmoteOpen(false);
  hudChatInput.blur();
});

document.addEventListener('pointerdown', (ev) => {
  if (!hudChatEmoteOpen) return;
  const target = ev.target as Node | null;
  if (target && (hudChatEmoteTray.contains(target) || btnHudChatEmotes.contains(target))) return;
  setHudChatEmoteOpen(false);
});

function syncQuestTrackerLayoutOffset(): void {
  if (pinnedQuestHud.hidden) {
    gameScreen.style.setProperty('--quest-tracker-h', '0px');
    gameScreen.classList.remove('has-tall-quest-tracker');
    return;
  }
  const h = Math.ceil(pinnedQuestHud.getBoundingClientRect().height);
  gameScreen.style.setProperty('--quest-tracker-h', `${h > 0 ? h + 6 : 0}px`);
  const rowCount = Number(pinnedQuestHud.dataset.count ?? '0');
  gameScreen.classList.toggle('has-tall-quest-tracker', !questTrackerCollapsed && rowCount >= 2);
}

pinnedQuestHud.addEventListener('click', (ev) => {
  const target = ev.target as HTMLElement | null;
  if (!target) return;

  const toggleBtn = target.closest<HTMLButtonElement>('[data-pq-toggle-collapse]');
  if (toggleBtn) {
    ev.stopPropagation();
    questTrackerCollapsed = !questTrackerCollapsed;
    try {
      window.localStorage.setItem(HUD_QUEST_TRACKER_COLLAPSED_STORAGE_KEY, String(questTrackerCollapsed));
    } catch {
      // ignore storage failures
    }
    lastPinnedQuestSig = '';
    if (selfPlayer) {
      updateHud();
    }
    return;
  }

  const unpinBtn = target.closest<HTMLButtonElement>('[data-pq-unpin]');
  if (unpinBtn) {
    ev.stopPropagation();
    const tid = unpinBtn.dataset.pqUnpin;
    if (tid) {
      network.send({ type: 'pin_quest', questId: tid, action: 'unpin' });
    }
    return;
  }

  const focusBtn = target.closest<HTMLButtonElement>('[data-pq-focus]');
  if (focusBtn) {
    ev.stopPropagation();
    const tid = focusBtn.dataset.pqFocus;
    if (tid) {
      network.send({ type: 'pin_quest', questId: tid, action: 'focus' });
    }
    return;
  }

  const openBtn = target.closest<HTMLButtonElement>('[data-pq-open-modal]');
  if (openBtn) {
    const modal = openBtn.dataset.pqOpenModal;
    if (modal === 'slayer') {
      openGameModal('slayer');
      return;
    }
    if (modal === 'quests') {
      const tab = openBtn.dataset.pqOpenTab;
      const qid = openBtn.dataset.pqOpenQuest;
      if (tab === 'bounties') {
        questsTab = 'bounties';
        selectedQuestId = null;
      } else {
        questsTab = 'quests';
        selectedQuestId = qid || null;
      }
      openGameModal('quests');
    }
  }
});

const windowLayer = document.getElementById('window-layer')!;

function isTabletTouchLayout(): boolean {
  return resolveLayoutMode(readDeviceEnvSnapshot(), hudLayoutPref).tabletTouch;
}

function isCompactPhoneLayout(): boolean {
  return resolveLayoutMode(readDeviceEnvSnapshot(), hudLayoutPref).compactPhone;
}

function isPhoneLandscapeLayout(): boolean {
  return window.innerHeight <= 500 && window.innerWidth > window.innerHeight;
}

function setHudLayoutPref(pref: HudLayoutPref): void {
  hudLayoutPref = pref;
  try {
    window.localStorage.setItem(HUD_LAYOUT_STORAGE_KEY, pref);
  } catch {
    // ignore storage errors
  }
  syncCompactPhoneMode();
  clampAllFloatingSurfacesToViewport();
  renderOpenModal(true);
}

// Hydrate crisp 16×16 pixel-art icons inside the OSRS-inspired game menu grid
document.querySelectorAll<HTMLImageElement>('[data-menu-icon]').forEach((img) => {
  const key = img.dataset.menuIcon as MenuIconKey | undefined;
  if (key) {
    img.src = getMenuIconDataUrl(key);
  }
});

// Hydrate custom 16×16 pixel-art UI icons across static HUD & Lobby chrome (replacing OS emojis)
document.querySelectorAll<HTMLImageElement>('[data-px-icon]').forEach((img) => {
  const key = img.dataset.pxIcon as PixelIconKey | undefined;
  if (key) {
    img.src = getPixelIconDataUrl(key);
  }
});

interface FloatingWindowEntry {
  id: ModalId;
  el: HTMLElement;
  headerEl: HTMLElement;
  titleEl: HTMLElement;
  scrollEl: HTMLElement;
  tutorialGuideEl: HTMLElement;
  tutorialGuideCollapsed: boolean;
  tutorialHelpBtn: HTMLButtonElement;
  bodyEl: HTMLElement;
  companionBtn: HTMLButtonElement;
  zIndex: number;
  x: number;
  y: number;
  width: number;
  customMoved: boolean;
}

// App & Account State
let selectedClass: ClassId = 'knight';
let authTabMode: 'signin' | 'register' = 'signin';
let activeSession: ActiveAccountSession | null = null;
let pendingCreateSlotIndex = 0;
let serverPublicConfig: ServerPublicConfig | null = null;
let liveRealmMaxEra = DEFAULT_MAX_LIVE_ERA;

let selfPlayer: PlayerState | null = null;
let currentMap: ZoneMapData | null = null;
let currentSnapshot: ZoneSnapshot | null = null;
let currentParties: PartyState[] = [];
let currentRaidLobbies: RaidLobbyState[] = [];
let activeRaidLobby: RaidLobbyState | null = null;
let currentRaidWeekKey = getIsoUtcWeekKey(Date.now());
let currentRaidNextResetMs = getNextIsoUtcWeekResetMs(Date.now());
let currentGuild: GuildState | null = null;
let currentGuildDirectory: GuildSummary[] = [];
let pendingPartyInvites: PendingPartyInvite[] = [];
let pendingGuildInvites: PendingGuildInvite[] = [];
let currentFriends: FriendStatusEntry[] = [];
let pendingTradeInvites: PendingTradeInvite[] = [];
let activeTrade: TradeSessionState | null = null;
let inspectedPlayerSnapshot: PlayerInspectSnapshot | null = null;
let currentMarket: MarketSnapshot | null = null;
let currentHiscores: HiscoresSnapshot | null = null;
let hiscoresCategory: HiscoreCategory = 'overall';
let chatPrefillText = '';

const monsterSpriteDataUrlCache = new Map<string, string>();
function getMonsterSpriteDataUrl(spriteKey: string): string {
  const cached = monsterSpriteDataUrlCache.get(spriteKey);
  if (cached) return cached;
  const spriteCanvas = atlas.monsters.get(spriteKey) ?? atlas.monsters.get('slime');
  const url = spriteCanvas ? spriteCanvas.toDataURL() : '';
  if (url) monsterSpriteDataUrlCache.set(spriteKey, url);
  return url;
}

const MINI_EVENT_ITEM_ICON: Record<MiniWorldEventId, string> = {
  ancient_timberfall: 'oak_log',
  meteor_vein: 'mithril_ore',
  golden_shoal: 'raw_golden_carp',
  wild_herb_bloom: 'sunleaf_herb',
  leyline_surge: 'rune_essence',
  desert_oasis_bloom: 'raw_frostfin',
  obsidian_vein_eruption: 'obsidian_ore',
  frontier_bounty_surge: 'caldera_sunblade',
  catacomb_eclipse: 'starlight_stone',
  ashen_warfront_surge: 'citadel_broadsword',
  starlight_tide_surge: 'astral_tideblade',
  ironfang_warfront_surge: 'ironfang_warcleaver',
  timberland_iron_boom: 'iron_ore',
  foundry_slag_surge: 'sovereign_ashblade',
  cinder_spring_bloom: 'emberroot',
  caravan_spice_surge: 'desert_saffron',
  sunspire_solar_eclipse: 'sunspire_solarblade'
};

let inspectedRealmEvent: 'wb' | 'buff' | 'market' | null = null;
let lastRealmPopoverSig = '';
let lastMarketSaleSummary = '';
let bankVaultTab: BankVaultTabMode = 'personal';
const TAP_GROUND_WALK_KEY = 'lutik.tapGroundToWalk';
let tapGroundToWalk = (() => {
  try {
    return window.localStorage.getItem(TAP_GROUND_WALK_KEY) === '1';
  } catch {
    return false;
  }
})();

function setTapGroundToWalkPref(enabled: boolean): void {
  tapGroundToWalk = enabled;
  try {
    window.localStorage.setItem(TAP_GROUND_WALK_KEY, enabled ? '1' : '0');
  } catch {
    // Ignore storage errors
  }
  if (!enabled) cancelAutoApproach(false);
}

// #3: ~220ms Ability Input Buffer so pressing an ability just before cooldown clears queues it cleanly
interface BufferedSpellEntry {
  entryId: string;
  aimX?: number;
  aimY?: number;
  distanceRatio?: number;
  expiresAt: number;
}
let bufferedSpell: BufferedSpellEntry | null = null;

// #5: Smooth Tap-to-Approach & Optional Tap-Ground-to-Walk auto-steering
interface AutoApproachGoal {
  path: Array<{ x: number; y: number }>;
  targetX: number;
  targetY: number;
  interactRange: number;
  onArrive?: () => void;
  startedAt: number;
}
let autoApproach: AutoApproachGoal | null = null;
let autoApproachMoving = false;
let autoApproachLastVx = 0;
let autoApproachLastVy = 0;
let currentZoneEpoch = 0;

function sendMoveStick(vx: number, vy: number): void {
  const seq = renderer.recordNetworkMoveStick(vx, vy);
  network.send({
    type: 'move_stick',
    vx,
    vy,
    seq,
    ...(currentZoneEpoch > 0 ? { zoneEpoch: currentZoneEpoch } : {})
  });
}

function tryPredictAttackAgainstMonster(mon: { x: number; y: number; hp: number }): void {
  if (!selfPlayer || selfPlayer.deathRecap || mon.hp <= 0) return;
  const pos = renderer.getSelfRenderPos() ?? { x: selfPlayer.x, y: selfPlayer.y };
  const clsRange = isPlayerUnarmed(selfPlayer)
    ? 1.45
    : getPlayerJobTier(selfPlayer) === 0
      ? CLASS_DEFS[selfPlayer.classId].beginnerAttackRange
      : CLASS_DEFS[selfPlayer.classId].attackRange;
  const mainSpell = getEffectiveMainSpell(selfPlayer);
  const effRange =
    mainSpell && (mainSpell.range > 0 || mainSpell.aoeRadius > 0)
      ? Math.max(clsRange, mainSpell.range > 0 ? mainSpell.range : mainSpell.aoeRadius)
      : clsRange;
  const dx = mon.x - pos.x;
  const dy = mon.y - pos.y;
  if (Math.hypot(dx, dy) <= effRange + 0.15) {
    renderer.predictBasicAttack(dx, dy);
  }
}

function cancelAutoApproach(sendZero = true): void {
  if (!autoApproach && !autoApproachMoving) return;
  autoApproach = null;
  autoApproachLastVx = 0;
  autoApproachLastVy = 0;
  if (autoApproachMoving) {
    autoApproachMoving = false;
    if (sendZero) {
      sendMoveStick(0, 0);
    } else {
      renderer.setLocalStick(0, 0);
    }
  }
}

function startAutoApproach(
  targetX: number,
  targetY: number,
  interactRange: number,
  onArrive?: () => void
): boolean {
  if (!selfPlayer || !currentMap || selfPlayer.deathRecap) return false;
  const distNow = Math.hypot(selfPlayer.x - targetX, selfPlayer.y - targetY);
  if (distNow <= interactRange) {
    cancelAutoApproach(true);
    onArrive?.();
    return true;
  }
  if (skillingUi.isFishingActive()) {
    skillingUi.cancelFishing();
  }
  const startTileX = Math.round(selfPlayer.x);
  const startTileY = Math.round(selfPlayer.y);
  let goalTileX = Math.round(targetX);
  let goalTileY = Math.round(targetY);

  // If the target tile itself is solid (e.g. tree / ore vein / wall-side NPC), pick nearest adjacent walkable tile
  if (!isBoxWalkable(currentMap, goalTileX, goalTileY)) {
    let bestTile: { x: number; y: number } | null = null;
    let bestDist = Infinity;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const cx = goalTileX + dx;
        const cy = goalTileY + dy;
        if (!isBoxWalkable(currentMap, cx, cy)) continue;
        const d = Math.hypot(cx - selfPlayer.x, cy - selfPlayer.y);
        if (d < bestDist) {
          bestDist = d;
          bestTile = { x: cx, y: cy };
        }
      }
    }
    if (!bestTile) return false;
    goalTileX = bestTile.x;
    goalTileY = bestTile.y;
  }

  const path = findPath(currentMap, startTileX, startTileY, goalTileX, goalTileY, 360);
  if (path.length === 0 && (goalTileX !== startTileX || goalTileY !== startTileY)) {
    return false;
  }
  autoApproach = {
    path,
    targetX,
    targetY,
    interactRange,
    onArrive,
    startedAt: Date.now()
  };
  return true;
}

function interactWithResourceNode(node: ResourceNodeState): void {
  if (!selfPlayer || !currentMap) {
    network.send({ type: 'interact_node', nodeId: node.id });
    return;
  }
  const dist = Math.hypot(selfPlayer.x - node.x, selfPlayer.y - node.y);
  const maxRange = getResourceNodeInteractRange(node.kind);

  if (isCloseGatherNodeKind(node.kind)) {
    if (dist > maxRange) {
      const spot = findBestResourceGatherSpot(currentMap, node, selfPlayer.x, selfPlayer.y);
      if (
        spot &&
        startAutoApproach(spot.x, spot.y, 0.2, () => {
          renderer.facePoint(node.x, node.y);
          network.send({ type: 'interact_node', nodeId: node.id });
        })
      ) {
        return;
      }
    }
    renderer.facePoint(node.x, node.y);
    network.send({ type: 'interact_node', nodeId: node.id });
    return;
  }

  if (node.kind === 'fishing_spot') {
    if (!isAtCleanResourceGatherSpot(currentMap, node, selfPlayer.x, selfPlayer.y)) {
      const spot = findBestResourceGatherSpot(currentMap, node, selfPlayer.x, selfPlayer.y);
      if (
        spot &&
        startAutoApproach(spot.x, spot.y, 0.25, () => {
          renderer.facePoint(node.x, node.y);
          network.send({ type: 'interact_node', nodeId: node.id });
        })
      ) {
        return;
      }
    }
  }

  const approachRange = Math.max(0.9, maxRange - 0.12);
  if (
    dist > maxRange &&
    startAutoApproach(node.x, node.y, approachRange, () => {
      renderer.facePoint(node.x, node.y);
      network.send({ type: 'interact_node', nodeId: node.id });
    })
  ) {
    return;
  }
  renderer.facePoint(node.x, node.y);
  network.send({ type: 'interact_node', nodeId: node.id });
}

function stepAutoApproachAndBuffer(): void {
  const now = Date.now();
  if (bufferedSpell) {
    if (!selfPlayer || selfPlayer.deathRecap || now > bufferedSpell.expiresAt) {
      bufferedSpell = null;
    } else if (SPELLS[bufferedSpell.entryId]) {
      const serverNow = currentSnapshot?.serverTime ?? now;
      const readyAt = selfPlayer.spellCooldowns[bufferedSpell.entryId] ?? 0;
      if (serverNow >= readyAt) {
        const queued = bufferedSpell;
        bufferedSpell = null;
        if (typeof queued.aimX === 'number' && typeof queued.aimY === 'number') {
          triggerSpell(queued.entryId, queued.aimX, queued.aimY, queued.distanceRatio);
        } else {
          triggerActionEntry(queued.entryId);
        }
      }
    } else {
      bufferedSpell = null;
    }
  }

  // Keep held attacks & right-stick aim predicting seamlessly on cooldown across high ping
  if (selfPlayer && !selfPlayer.deathRecap && !hasBlockingModal()) {
    if (attackAimActive && Math.hypot(lastSentAttackAimX, lastSentAttackAimY) >= 0.05) {
      renderer.predictBasicAttack(lastSentAttackAimX, lastSentAttackAimY);
    } else if (isAnyAttackInputHeld() && currentSnapshot) {
      const targetId = selfPlayer.targetId ?? lastAutoHoldTargetId;
      if (targetId) {
        const mon = currentSnapshot.monsters.find((m) => m.id === targetId && m.hp > 0);
        if (mon) {
          tryPredictAttackAgainstMonster(mon);
        }
      }
    }
  }

  if (!autoApproach) return;
  if (!selfPlayer || !currentMap || selfPlayer.deathRecap || now - autoApproach.startedAt > 12_000) {
    cancelAutoApproach(true);
    return;
  }

  const pos = renderer.getSelfRenderPos() ?? { x: selfPlayer.x, y: selfPlayer.y };
  const distToTarget = Math.hypot(pos.x - autoApproach.targetX, pos.y - autoApproach.targetY);
  const authDistToTarget = Math.hypot(selfPlayer.x - autoApproach.targetX, selfPlayer.y - autoApproach.targetY);
  if (distToTarget <= autoApproach.interactRange && authDistToTarget <= autoApproach.interactRange + 0.55) {
    const arriveCb = autoApproach.onArrive;
    cancelAutoApproach(true);
    arriveCb?.();
    return;
  }

  while (
    autoApproach.path.length > 0 &&
    Math.hypot(autoApproach.path[0].x - pos.x, autoApproach.path[0].y - pos.y) <= 0.36
  ) {
    autoApproach.path.shift();
  }

  const nextWp = autoApproach.path[0] ?? { x: autoApproach.targetX, y: autoApproach.targetY };
  const dx = nextWp.x - pos.x;
  const dy = nextWp.y - pos.y;
  const len = Math.hypot(dx, dy);
  if (len <= 0.16) {
    const arriveCb = autoApproach.onArrive;
    cancelAutoApproach(true);
    arriveCb?.();
    return;
  }
  const vx = dx / len;
  const vy = dy / len;
  const vectorChanged =
    !autoApproachMoving || Math.hypot(vx - autoApproachLastVx, vy - autoApproachLastVy) >= 0.04;
  autoApproachMoving = true;
  if (vectorChanged) {
    autoApproachLastVx = vx;
    autoApproachLastVy = vy;
    sendMoveStick(vx, vy);
  }
}

window.setInterval(stepAutoApproachAndBuffer, 50);

// #3: Quick Target-Cycle Key (R) — cycles living nearby monsters sorted by distance
function cycleNearbyTarget(): void {
  if (!selfPlayer || !currentSnapshot || selfPlayer.deathRecap) return;
  const living = currentSnapshot.monsters
    .filter((m) => m.hp > 0 && Math.hypot(m.x - selfPlayer!.x, m.y - selfPlayer!.y) <= 11.5)
    .sort((a, b) => {
      const da = Math.hypot(a.x - selfPlayer!.x, a.y - selfPlayer!.y);
      const db = Math.hypot(b.x - selfPlayer!.x, b.y - selfPlayer!.y);
      return da - db;
    });
  if (living.length === 0) return;
  const nonDummies = living.filter((m) => !m.isTrainingDummy);
  const pool = nonDummies.length > 0 ? nonDummies : living;
  const curIdx = pool.findIndex((m) => m.id === selfPlayer!.targetId);
  const nextMon = pool[(curIdx + 1) % pool.length];
  if (!nextMon) return;
  hapticTap(false);
  renderer.facePoint(nextMon.x, nextMon.y);
  network.send({ type: 'target', monsterId: nextMon.id, hold: false });
}

// #4: Death Recap Card Overlay
let lastDeathRecapSig = '';
function updateDeathRecapOverlay(): void {
  const recap = selfPlayer?.deathRecap ?? null;
  if (!recap) {
    if (!deathRecapOverlay.hidden) {
      deathRecapOverlay.hidden = true;
      lastDeathRecapSig = '';
    }
    return;
  }
  cancelAutoApproach(false);
  bufferedSpell = null;
  const sig = `${recap.diedAt}|${recap.killerName}|${recap.recentHits.length}|${recap.canRespawnInInstance ? 1 : 0}`;
  const wasHidden = deathRecapOverlay.hidden;
  if (wasHidden || sig !== lastDeathRecapSig) {
    lastDeathRecapSig = sig;
    deathRecapOverlay.hidden = false;
    if (wasHidden) {
      audio.playDefeat();
      music.setCombatIntensity(0);
    }
    deathRecapSub.textContent = `Slain by ${recap.killerName} in ${recap.zoneName}`;
    if (recap.canRespawnInInstance) {
      deathRecapGraceNote.textContent =
        'Respawn at the chamber entrance with full HP/MP and 5s of Sanctuary Grace to keep your Party Quest run alive!';
      btnDeathRevivePq.hidden = false;
      btnDeathRevive.textContent = 'Leave PQ & Revive in Valenhold';
      btnDeathRevive.classList.remove('btn-primary');
      btnDeathRevive.classList.add('btn-secondary');
    } else {
      deathRecapGraceNote.textContent =
        'Reviving restores full HP/MP and grants 5s of Sanctuary Grace protection.';
      btnDeathRevivePq.hidden = true;
      btnDeathRevive.textContent = 'Revive in Valenhold Sanctuary';
      btnDeathRevive.classList.remove('btn-secondary');
      btnDeathRevive.classList.add('btn-primary');
    }
    if (recap.recentHits.length === 0) {
      deathRecapHits.innerHTML =
        '<div class="death-recap-hit-row"><span class="death-recap-hit-src">Overwhelming blow</span><span class="death-recap-hit-dmg">FATAL</span></div>';
    } else {
      deathRecapHits.innerHTML = recap.recentHits
        .map(
          (h) => `
          <div class="death-recap-hit-row">
            <span><span class="death-recap-hit-src">${escapeHudHtml(h.sourceName)}</span><span class="death-recap-hit-kind">${escapeHudHtml(h.kind)}</span></span>
            <span class="death-recap-hit-dmg">-${h.amount}</span>
          </div>`
        )
        .join('');
    }
  }
}

btnDeathRevivePq.addEventListener('click', () => {
  if (!selfPlayer?.deathRecap?.canRespawnInInstance) return;
  hapticTap(true);
  network.send({ type: 'revive_in_pq' });
});

btnDeathRevive.addEventListener('click', () => {
  if (!selfPlayer?.deathRecap) return;
  hapticTap(true);
  network.send({ type: 'revive_in_town' });
});

function closeRealmEventPopover(): void {
  if (!inspectedRealmEvent && realmEventPopover.hidden) return;
  inspectedRealmEvent = null;
  lastRealmPopoverSig = '';
  realmEventPopover.hidden = true;
  realmEventPopover.innerHTML = '';
  btnRealmWb.classList.remove('is-open');
  btnRealmWb.setAttribute('aria-expanded', 'false');
  btnRealmBuff.classList.remove('is-open');
  btnRealmBuff.setAttribute('aria-expanded', 'false');
  btnRealmMarket.classList.remove('is-open');
  btnRealmMarket.setAttribute('aria-expanded', 'false');
}

btnRealmWb.addEventListener('click', (ev) => {
  ev.stopPropagation();
  inspectedRealmEvent = inspectedRealmEvent === 'wb' ? null : 'wb';
  lastRealmPopoverSig = '';
  hapticTap(false);
  updateHud();
});

btnRealmBuff.addEventListener('click', (ev) => {
  ev.stopPropagation();
  inspectedRealmEvent = inspectedRealmEvent === 'buff' ? null : 'buff';
  lastRealmPopoverSig = '';
  hapticTap(false);
  updateHud();
});

btnRealmMarket.addEventListener('click', (ev) => {
  ev.stopPropagation();
  inspectedRealmEvent = inspectedRealmEvent === 'market' ? null : 'market';
  lastRealmPopoverSig = '';
  hapticTap(false);
  updateHud();
});

realmEventPopover.addEventListener('click', (ev) => {
  ev.stopPropagation();
  const target = ev.target as HTMLElement | null;
  if (target?.closest('[data-close-realm-pop]')) {
    closeRealmEventPopover();
    return;
  }
  const mapBtn = target?.closest<HTMLButtonElement>('[data-open-realm-map]');
  if (mapBtn) {
    const zoneId = mapBtn.dataset.zoneId;
    if (zoneId) focusWorldMapZone(zoneId);
    closeRealmEventPopover();
    openGameModal('world_map');
  }
});

let actionPopoverPlayer: PublicPlayer | null = null;
let inspectedBuffId: string | null = null;
const chatLog: ChatMessage[] = [];
const openWindows = new Map<ModalId, FloatingWindowEntry>();
let topWindowZ = 40;
let activeSurface: ModalId | 'menu' | null = null;
let lastFocusedWindowId: ModalId | null = null;
let isMenuDockOpen = false;
let menuDockZ = 40;
let menuDockCustomPos: { x: number; y: number } | null = null;
let selectedForgeItemId: string | null = null;
let selectedActionBarIdx = 0;
let selectedActionSlotIdx = 0;
let selectedQuestId: string | null = null;
let questsTab: 'quests' | 'bounties' = 'quests';
let questFilter: QuestFilterMode = 'all';
let questSearch = '';
let abilitiesTab: AbilitiesTabMode = 'bars';
let activeJobInstructor: NpcState | null = null;
let activeQuestBoardNpc: NpcState | null = null;
let skillsTab: SkillsTabMode = 'skills';
let petsTab: PetsTabMode = 'pets';
let bankFilter: BankFilterMode = 'all';
const dockInventoryBtn = document.getElementById('dock-inventory') as HTMLButtonElement | null;
const dockTalentsBtn = document.getElementById('dock-talents') as HTMLButtonElement | null;
const dockSpellsBtn = document.getElementById('dock-spells') as HTMLButtonElement | null;
const dockGuildBtn = document.getElementById('dock-guild') as HTMLButtonElement | null;
const dockPartyBtn = document.getElementById('dock-party') as HTMLButtonElement | null;
const dockFriendsBtn = document.getElementById('dock-friends') as HTMLButtonElement | null;
const dockSlayerBtn = document.getElementById('dock-slayer') as HTMLButtonElement | null;
const dockBadgeInventory = document.getElementById('dock-badge-inventory');
const dockBadgeTalents = document.getElementById('dock-badge-talents');
const dockBadgeSpells = document.getElementById('dock-badge-spells');
const dockBadgeParty = document.getElementById('dock-badge-party');
const dockBadgeGuild = document.getElementById('dock-badge-guild');
const dockBadgeFriends = document.getElementById('dock-badge-friends');
const dockBadgeSlayer = document.getElementById('dock-badge-slayer');
const dockMountBtn = document.getElementById('dock-mount') as HTMLButtonElement | null;
const dockBadgeQuests = document.getElementById('dock-badge-quests');
const playerActionPopover = document.getElementById('player-action-popover') as HTMLDivElement;
const signpostPopover = document.getElementById('signpost-popover') as HTMLDivElement;
let activeSignpostPortal: PortalState | null = null;
let activeDialogue: NpcDialoguePayload | null = null;
let questCompleteEvent: QuestCompleteEvent | null = null;
const npcSpriteUrlCache = new Map<string, string>();
let useSafeCharm = false;
let lastUpgradeResult: UpgradeResult | null = null;
let lastScrollResult: ScrollResult | null = null;
let cookingCampfireName = 'Campfire Hearth';
let cookingStationTier: 1 | 2 | 3 | 4 = 2;
let smithingAnvilName = 'Ironpeak Quarry Forge & Anvil';
let smithingStationRole: 'smelter' | 'anvil' | 'foundry' = 'anvil';
let smithingStationTier: 1 | 2 | 3 = 2;
let smithingStationNodeId = '';
let herbloreCauldronName = 'Alchemy Cauldron';
let runecraftingAltarName = 'Arcane Altar';
let fletchingBenchName = 'Fletching Bench';
let craftingBenchName = 'Jeweler & Crafting Bench';
let farmingPlotId = 'farm_valenhold_garden';
let farmingPlotName = 'Valenhold North Garden Plot';
let ranchPenId = 'ranch_valenhold_west';
let ranchPenName = 'Valenhold West Pasture';
let nearestSkillNode: ResourceNodeState | null = null;
let nearestNpc: NpcState | null = null;
let partySidebarCollapsed = false;
let lastPartySidebarSig = '';
let lastCompactPhoneMode = isCompactPhoneLayout();
let lastTabletTouchMode = isTabletTouchLayout();
let lastPhoneLandscapeMode = isPhoneLandscapeLayout();
gameScreen.classList.toggle('is-phone-compact', lastCompactPhoneMode);
gameScreen.classList.toggle('is-tablet-touch', lastTabletTouchMode);
gameScreen.classList.toggle('is-phone-landscape', lastPhoneLandscapeMode);
let lastQuickSlotSig = '';
let lastBuffSig = '';
let lastBuffOrderKey = '';
const buffMaxDurationMs = new Map<string, number>();
let lastInviteBannerSig = '';
let lastModalRenderSig = '';
let lastSpellBarSig = '';
let lastRenderedBarIdx = -1;

function getNpcSpriteUrl(spriteKey: string): string | null {
  const cached = npcSpriteUrlCache.get(spriteKey);
  if (cached) return cached;
  const canvas = atlas.npcs.get(spriteKey);
  if (!canvas) return null;
  const url = canvas.toDataURL();
  npcSpriteUrlCache.set(spriteKey, url);
  return url;
}
type RadialSlotRef = {
  entryId: string;
  btn: HTMLButtonElement;
  cd: HTMLSpanElement;
  costBadge: HTMLSpanElement | null;
  wasOnCooldown: boolean;
};
const spellSlotRefs: RadialSlotRef[] = [];

const IS_LOCAL_PLAYTEST_MODE = import.meta.env.VITE_PLAYTEST_MODE === '1';
type LocalPlaytestModule = typeof import('./localPlaytest');
let cachedPlaytestModule: LocalPlaytestModule | null = null;

async function loadPlaytestModule(): Promise<LocalPlaytestModule> {
  if (!cachedPlaytestModule) {
    cachedPlaytestModule = await import('./localPlaytest');
  }
  return cachedPlaytestModule;
}

let lobbyActiveView: 'login' | 'characters' | 'create' = 'login';
let selectedRosterSlotIndex: number | null = null;
let loginDioramaStage: LobbyLoginDiorama | null = null;
let mapleCharStage: MapleCharacterStage | null = null;
let createHeroPreviewStage: CreateHeroPreviewStage | null = null;
let uiSfxInstalled = false;

function stopAllLobbyStages(): void {
  loginDioramaStage?.stop();
  mapleCharStage?.stop();
  createHeroPreviewStage?.stop();
}

function openCreateHeroForSlot(slot: number): void {
  if (!activeSession) return;
  const maxSlots = activeSession.account.maxCharacterSlots || MAX_CHARACTER_SLOTS;
  clearLobbyMessages();
  pendingDeleteCharId = null;
  pendingCreateSlotIndex = slot;
  createSlotLabel.textContent = `New Character • Slot ${slot + 1} of ${maxSlots}`;
  heroNameInput.value = '';
  createSkipTutorial.checked = false;
  createCharSubmit.textContent = 'Create Character & Sail to Starfall Isle';
  audio.playMenuOpen('window');
  showLobbyView('create');
  syncClassCardSelection();
  heroNameInput.focus();
}

function ensureLobbyStages(): void {
  if (!loginDioramaStage && loginDioramaCanvas) {
    loginDioramaStage = new LobbyLoginDiorama(loginDioramaCanvas, (idx) => {
      audio.playCharSelect(idx);
      hapticTap(false);
    });
  }
  if (!mapleCharStage && characterStageCanvas) {
    mapleCharStage = new MapleCharacterStage(characterStageCanvas, {
      onSelectSlot: (slotIdx, _isOccupied, clickedAlreadySelected) => {
        selectedRosterSlotIndex = slotIdx;
        if (!clickedAlreadySelected) {
          pendingDeleteCharId = null;
        }
        audio.playCharSelect(slotIdx);
        hapticTap(false);
        renderCharacterSelect();
      },
      onEnterCharacter: (ch) => {
        pendingDeleteCharId = null;
        pendingStarfallIntroCharId = null;
        audio.playEnterWorld();
        hapticTap(true);
        void enterWorldWithCharacter(ch).catch((err) => {
          showRosterError(err instanceof Error ? err.message : 'Unable to enter realm.');
        });
      },
      onCreateInSlot: (slotIdx) => {
        openCreateHeroForSlot(slotIdx);
      }
    });
  }
  if (!createHeroPreviewStage && createHeroPreviewCanvas) {
    createHeroPreviewStage = new CreateHeroPreviewStage(createHeroPreviewCanvas);
  }
}

function installUiFeedbackSfx(): void {
  if (uiSfxInstalled) return;
  uiSfxInstalled = true;

  const handleUiTapSound = (ev: Event): void => {
    const target = ev.target as HTMLElement | null;
    if (!target) return;
    const ctrl = target.closest<HTMLElement>('button, summary, [role="tab"]');
    if (!ctrl) return;
    if (ctrl instanceof HTMLButtonElement && ctrl.disabled) return;
    if (
      ctrl.matches(
        '.window-x-btn, .modal-close, .rpg-window-menu-back, #btn-menu-toggle, #lobby-music-btn, #btn-char-music-toggle, .char-stage-nav, .char-stage-page-btn, .char-strip-pill, .char-insp-enter-btn, #create-char-submit, .class-card, [data-preview-sting], [data-fanfare-preview], [data-modal]'
      )
    ) {
      return;
    }
    if (
      ctrl.matches(
        '[role="tab"], .auth-tab, .talents-tab-btn, .bag-inv-tab-btn, .skills-tab-btn, .quests-tab-btn, .social-tab-btn, .codex-tab-btn, .diary-tab-btn, .map-layer-tab, [data-char-subtab], [data-bag-subtab], [data-abilities-tab], [data-quests-tab], [data-merchant-tab], [data-shop-sell-subtab], [data-chat-modal-tab], [data-legal-tab], [data-bank-tab], [data-guild-tab], [data-party-tab], [data-friends-tab], [data-settings-tab]'
      )
    ) {
      audio.playUiTab();
      return;
    }
    if (ctrl.matches('#btn-back-to-roster, #btn-sign-out, .btn-danger')) {
      audio.playUiClick('cancel');
      return;
    }
    if (ctrl.matches('.btn-primary')) {
      audio.playUiClick('confirm');
      return;
    }
    audio.playUiClick('soft');
  };

  windowLayer.addEventListener('click', handleUiTapSound);
  menuDock.addEventListener('click', handleUiTapSound);
  authScreen.addEventListener('click', handleUiTapSound);
  legalDocBackdrop.addEventListener('click', handleUiTapSound);
  playerReportBackdrop.addEventListener('click', handleUiTapSound);
}

void initNativeChrome();
initMobileViewportController();
if ((Capacitor.isNativePlatform() || isNativeIosWebView()) && hasBakedProductionServerUrl()) {
  serverOptions.hidden = true;
}
ensureLobbyStages();
installUiFeedbackSfx();
buildClassPicker();
setupLobbyEvents();
void bootstrapLobby();

function showLobbyView(view: 'login' | 'characters' | 'create'): void {
  lobbyActiveView = view;
  viewLogin.hidden = view !== 'login';
  viewCharacters.hidden = view !== 'characters';
  viewCreateCharacter.hidden = view !== 'create';
  if (view !== 'characters') {
    closeDeleteCharacterModal(true);
  }
  authScreen.classList.toggle('is-char-select-screen', view === 'characters');
  authCard.classList.toggle('is-char-select', view === 'characters');
  authCard.classList.toggle('is-create-char', view === 'create');
  ensureLobbyStages();
  stopAllLobbyStages();
  if (!authScreen.hidden) {
    if (view === 'login') {
      loginDioramaStage?.start();
    } else if (view === 'characters') {
      mapleCharStage?.start();
    } else {
      createHeroPreviewStage?.setClass(selectedClass);
      createHeroPreviewStage?.start();
    }
  }
  if (view === 'login') {
    authSubtitle.textContent = 'Retro 2D Action MMORPG • Sign In to Enter Valenhold';
  } else if (view === 'characters') {
    authSubtitle.textContent = IS_LOCAL_PLAYTEST_MODE
      ? 'Choose a Hero on Valenhold Hilltop or Forge a New One'
      : 'Click a Hero on the Hilltop • Double-Click or Press Enter to Play';
  } else {
    authSubtitle.textContent = 'Forge a New Hero for Your Account Roster';
  }
}

function clearLobbyMessages(): void {
  authError.hidden = true;
  authNotice.hidden = true;
  rosterError.hidden = true;
  rosterNotice.hidden = true;
  createCharError.hidden = true;
  settingsError.hidden = true;
}

function showAuthError(msg: string): void {
  authNotice.hidden = true;
  authError.textContent = msg;
  authError.hidden = false;
}

function showAuthNotice(msg: string): void {
  authError.hidden = true;
  authNotice.textContent = msg;
  authNotice.hidden = false;
}

function showRosterError(msg: string): void {
  rosterNotice.hidden = true;
  rosterError.textContent = msg;
  rosterError.hidden = false;
}

function showRosterNotice(msg: string): void {
  rosterError.hidden = true;
  rosterNotice.textContent = msg;
  rosterNotice.hidden = false;
}

async function bootstrapLobby(): Promise<void> {
  if (IS_LOCAL_PLAYTEST_MODE) {
    const playtest = await loadPlaytestModule();
    serverPublicConfig = {
      serverName: 'Combat Feel Test Sandbox',
      googleClientId: null,
      maxCharacterSlots: MAX_CHARACTER_SLOTS,
      onlinePlayers: 1,
      storageBackend: 'memory'
    };
    activeSession = playtest.getLocalPlaytestSession();
    btnSignOut.textContent = 'Reset Heroes';
    renderCharacterSelect();
    showLobbyView('characters');
    showRosterNotice(
      'Standalone Combat Feel Test — pick any hero to test right beside the Training Golems! Your main Lutik game is completely untouched.'
    );
    return;
  }

  serverUrlInput.value = getSavedServerUrl();
  await refreshServerConfigAndGoogleUi();

  // Restore saved online account session straight into 5-Slot Character Select
  const token = getSavedOnlineToken();
  if (token) {
    try {
      const baseUrl = resolveHttpBaseUrl(serverUrlInput.value);
      activeSession = await onlineRestoreSession(baseUrl, token);
      renderCharacterSelect();
      showLobbyView('characters');
      return;
    } catch (err) {
      const isAuthRejected = err instanceof ApiError && (err.status === 401 || err.status === 403);
      if (isAuthRejected) {
        saveOnlineToken(null);
      } else {
        showLobbyView('login');
        showAuthNotice(
          'Server took too long to respond — your saved sign-in is still intact. Tap Check Server or try again in a moment.'
        );
        return;
      }
    }
  }

  showLobbyView('login');
}

type LegalDocType = 'terms' | 'privacy' | 'support';

const LEGAL_DOC_META: Record<LegalDocType, { title: string; path: string; html: string }> = {
  terms: {
    title: 'Terms & Community Guidelines',
    path: '/terms',
    html: `
      <h3>1. Acceptance of Terms</h3>
      <p>By creating a Lutik account or playing, you agree to these Terms of Service and our zero-tolerance Community Guidelines.</p>
      <h3>2. Zero-Tolerance Community Guidelines</h3>
      <p>Lutik is a shared multiplayer world. We maintain <strong>zero tolerance</strong> for objectionable content or abusive players, including:</p>
      <ul>
        <li>Harassment, bullying, hate speech, slurs, threats, or discriminatory attacks.</li>
        <li>Offensive character names, display names, guild names, tags, messages of the day, chat messages, whispers, or player mail.</li>
        <li>Chat spam, scam links, impersonation, real-money trading, or deceptive trades.</li>
        <li>Cheating, automation/botting, or exploiting bugs.</li>
      </ul>
      <h3>3. Immediate Blocking &amp; Reporting</h3>
      <p>You can immediately <strong>Block</strong> any player from any chat line or player menu to hide all chat, whispers, mail, and invites from them, and submit a <strong>Report</strong> for moderation review.</p>
      <h3>4. Account Ownership &amp; Deletion</h3>
      <p>You may permanently delete your account and all associated characters at any time in-app via Account Settings or In-Game Settings.</p>
    `
  },
  privacy: {
    title: 'Privacy Policy',
    path: '/privacy',
    html: `
      <h3>1. Information We Collect</h3>
      <p>When you sign in with Email, Sign in with Apple, or Google Sign-In, we store only what is required to run your account and save game progress:</p>
      <ul>
        <li><strong>Account info:</strong> Email address (including Apple Hide My Email relay addresses), display name, and sign-in provider identifier.</li>
        <li><strong>Game progress:</strong> Characters, levels, items, shared bank, quests, guilds, friends/block lists, market listings, and mail.</li>
        <li><strong>Safety reports:</strong> Player reports you submit (and optional chat context) for moderation review.</li>
      </ul>
      <h3>2. How We Use Your Data</h3>
      <p>Your data is used solely to operate Lutik, sync your characters across devices, keep the community safe, and respond to support requests. We never sell personal data.</p>
      <h3>3. Permanent Account Deletion</h3>
      <p>You can permanently delete your account at any time from <strong>Account Settings</strong> or in-game <strong>Settings &rarr; Delete Account Permanently</strong>. Deletion removes your account, all characters, shared bank, guild memberships, market listings, and player mail.</p>
    `
  },
  support: {
    title: 'Lutik Support & Safety',
    path: '/support',
    html: `
      <h3>Contact Support</h3>
      <p>Need help with your account, a gameplay issue, or a safety report? Contact us at <strong>support@lutik.game</strong>.</p>
      <h3>Reporting Abusive Players</h3>
      <p>Tap <strong>Report</strong> or <strong>Block</strong> directly on any player's chat line or character menu for immediate protection and moderation review.</p>
      <h3>Deleting Your Account</h3>
      <p>Open <strong>Settings &rarr; Delete Account Permanently</strong> from either Character Select or In-Game Settings, type <code>DELETE</code>, and confirm to permanently erase your account and data.</p>
    `
  }
};

let activeLegalDoc: LegalDocType = 'terms';
let pendingDeleteCharId: string | null = null;
let pendingDeleteChar: CharacterSlotSummary | null = null;
let pendingPlaytestResetConfirm = false;
let playtestResetConfirmTimer: number | null = null;
let reportModalTargetName = '';
let reportModalChatSnippet = '';

function renderLegalDocContent(doc: LegalDocType): void {
  activeLegalDoc = doc;
  const meta = LEGAL_DOC_META[doc];
  legalDocTitle.textContent = meta.title;
  legalDocContent.innerHTML = meta.html;
  const baseUrl = resolveHttpBaseUrl(serverUrlInput.value);
  legalDocOpenPage.href = `${baseUrl}${meta.path}`;
  legalDocTabs.forEach((tab) => {
    const active = tab.dataset.legalTab === doc;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', String(active));
  });
}

function openLegalDocModal(doc: LegalDocType): void {
  renderLegalDocContent(doc);
  if (legalDocBackdrop.hidden) audio.playMenuOpen('window');
  legalDocBackdrop.hidden = false;
  legalDocBackdrop.style.zIndex = String(++topWindowZ + 20);
}

function closeLegalDocModal(): void {
  if (!legalDocBackdrop.hidden) audio.playMenuClose('window');
  legalDocBackdrop.hidden = true;
}

function renderReportReasonOptions(): void {
  playerReportReasonsEl.innerHTML = PLAYER_REPORT_REASONS.map(
    (r, idx) => `
      <label class="report-reason-option">
        <input type="radio" name="report-reason" value="${r.id}" ${idx === 0 ? 'checked' : ''} />
        <span class="report-reason-copy">
          <strong>${escapeHudHtml(r.label)}</strong>
          <span>${escapeHudHtml(r.description)}</span>
        </span>
      </label>
    `
  ).join('');
}

function openPlayerReportModal(targetName: string, chatSnippet = ''): void {
  const cleaned = targetName.trim();
  if (!cleaned) return;
  if (selfPlayer && cleaned.toLowerCase() === selfPlayer.name.toLowerCase()) {
    showToast('You cannot report yourself.', 'warning');
    return;
  }
  reportModalTargetName = cleaned;
  reportModalChatSnippet = chatSnippet.trim().slice(0, 220);
  playerReportTargetName.textContent = cleaned;
  if (reportModalChatSnippet) {
    playerReportSnippetText.textContent = `"${reportModalChatSnippet}"`;
    playerReportSnippetWrap.hidden = false;
  } else {
    playerReportSnippetText.textContent = '';
    playerReportSnippetWrap.hidden = true;
  }
  renderReportReasonOptions();
  playerReportDetails.value = '';
  playerReportAlsoBlock.checked = true;
  playerReportError.hidden = true;
  playerReportSubmit.disabled = false;
  playerReportSubmit.textContent = 'Submit Report';
  if (playerReportBackdrop.hidden) audio.playMenuOpen('window');
  playerReportBackdrop.hidden = false;
  playerReportBackdrop.style.zIndex = String(++topWindowZ + 20);
}

function closePlayerReportModal(): void {
  if (!playerReportBackdrop.hidden) audio.playMenuClose('window');
  playerReportBackdrop.hidden = true;
  reportModalTargetName = '';
  reportModalChatSnippet = '';
}

function syncAuthTabUi(): void {
  const isRegister = authTabMode === 'register';
  tabSignIn.classList.toggle('active', !isRegister);
  tabSignIn.setAttribute('aria-selected', String(!isRegister));
  tabRegister.classList.toggle('active', isRegister);
  tabRegister.setAttribute('aria-selected', String(isRegister));
  displayNameGroup.hidden = !isRegister;
  termsConsentGroup.hidden = !isRegister;
  if (!isRegister) accountAcceptTerms.checked = false;
  accountPasswordInput.autocomplete = isRegister ? 'new-password' : 'current-password';
  authSubmitBtn.textContent = isRegister ? 'Create Account' : 'Sign In';
}

function renderAppleSignInButton(appleClientId: string): void {
  appleSignInSlot.innerHTML = `
    <button type="button" id="btn-apple-signin" class="btn-apple-signin">
      <svg width="16" height="19" viewBox="0 0 170 170" fill="currentColor" aria-hidden="true">
        <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.13-1.9-14.34-6.08-3.69-3.03-7.61-7.82-11.77-14.37-5.93-9.27-10.72-19.99-14.38-32.16-3.66-12.17-5.49-23.86-5.49-35.06 0-13.09 3.29-24.08 9.88-32.94 6.58-8.87 14.87-13.45 24.85-13.75 4.89 0 10.48 1.51 16.79 4.52 6.3 3.01 10.35 4.54 12.14 4.59 1.34 0 5.88-1.78 13.62-5.33 7.73-3.55 14.26-5.02 19.58-4.42 14.48 1.17 25.35 6.89 32.61 17.16-12.95 7.86-19.32 18.87-19.12 33.04.2 11.02 4.19 20.19 11.98 27.49 3.55 3.38 7.66 6.02 12.34 7.91-.99 2.91-2.06 5.71-3.22 8.44zM119.22 31.02c0 8.59-3.14 16.61-9.41 24.04-7.55 8.83-16.69 13.94-26.6 13.13-.13-1.05-.2-2.16-.2-3.32 0-8.24 3.58-17.07 10.74-25.21 3.42-3.93 7.78-7.2 13.08-9.81 5.3-2.61 10.31-4.05 15.04-4.31.19 1.84.29 3.67.29 5.48z"/>
      </svg>
      <span>Continue with Apple</span>
    </button>
  `;
  appleSignInSlot.hidden = false;
  const appleBtn = appleSignInSlot.querySelector<HTMLButtonElement>('#btn-apple-signin');
  appleBtn?.addEventListener('click', () => {
    void handleAppleSignInClick(appleClientId, appleBtn);
  });
}

async function handleAppleSignInClick(appleClientId: string, btn: HTMLButtonElement): Promise<void> {
  clearLobbyMessages();
  btn.disabled = true;
  try {
    const { idToken, fullName } = await triggerAppleSignIn(appleClientId);
    const baseUrl = resolveHttpBaseUrl(serverUrlInput.value);
    activeSession = await onlineAppleLogin(baseUrl, idToken, fullName);
    renderCharacterSelect();
    showLobbyView('characters');
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Sign in with Apple failed.';
    // Ignore user-cancelled popup errors gracefully
    if (!/cancel|popup_closed/i.test(msg)) {
      showAuthError(msg);
    }
  } finally {
    btn.disabled = false;
  }
}

async function refreshServerConfigAndGoogleUi(): Promise<void> {
  const baseUrl = resolveHttpBaseUrl(serverUrlInput.value);
  serverStatusLine.textContent = `Connecting to ${baseUrl}...`;
  appleSignInSlot.hidden = true;
  appleSignInSlot.innerHTML = '';
  googleSignInSlot.hidden = true;
  googleSignInSlot.innerHTML = '';
  socialAuthSection.hidden = true;

  try {
    const cfg = await fetchServerConfig(baseUrl);
    serverPublicConfig = cfg;
    liveRealmMaxEra = normalizeMaxLiveEra(cfg.maxLiveEra);
    const eraTag = liveRealmMaxEra < DEFAULT_MAX_LIVE_ERA ? ` • Era ${liveRealmMaxEra}` : '';
    serverStatusLine.textContent = `Connected: ${cfg.serverName} (${cfg.onlinePlayers} online${eraTag})`;

    let anySocialEnabled = false;
    const appleClientId = cfg.appleSignInEnabled && cfg.appleClientId ? cfg.appleClientId.trim() : '';
    if (appleClientId) {
      renderAppleSignInButton(appleClientId);
      anySocialEnabled = true;
    }

    // Hide Google GIS web sign-in inside iOS WKWebView (Guideline 4.8: iOS uses Sign in with Apple + Email)
    const googleClientId = !isNativeIosWebView()
      ? cfg.googleClientId || import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() || ''
      : '';
    if (googleClientId) {
      googleSignInSlot.hidden = false;
      const mounted = await mountGoogleSignInButton(googleSignInSlot, googleClientId, (idToken) => {
        void handleGoogleCredential(idToken);
      });
      if (mounted) {
        anySocialEnabled = true;
      } else {
        googleSignInSlot.hidden = true;
        googleSignInSlot.innerHTML = '';
      }
    }

    socialAuthSection.hidden = !anySocialEnabled;
  } catch {
    serverPublicConfig = null;
    serverStatusLine.textContent = `Could not reach Lutik server at ${baseUrl}. Check Server URL or retry shortly.`;
    serverOptions.open = true;
  }
}

async function handleGoogleCredential(idToken: string): Promise<void> {
  clearLobbyMessages();
  try {
    const baseUrl = resolveHttpBaseUrl(serverUrlInput.value);
    activeSession = await onlineGoogleLogin(baseUrl, idToken);
    renderCharacterSelect();
    showLobbyView('characters');
  } catch (err) {
    showAuthError(err instanceof Error ? err.message : 'Google Sign-In failed.');
  }
}

let accountDeletionInProgress = false;

async function performPermanentAccountDeletion(): Promise<void> {
  if (!activeSession || IS_LOCAL_PLAYTEST_MODE || accountDeletionInProgress) return;
  const session = activeSession;
  accountDeletionInProgress = true;
  try {
    await onlineDeleteAccount(session);
    saveOnlineToken(null);
    activeSession = null;
    pendingDeleteCharId = null;
    closeAccountSettingsModal();
    closePlayerReportModal();
    closeLegalDocModal();
    if (!gameScreen.hidden) {
      await returnToCharacterSelect();
    } else {
      showLobbyView('login');
    }
    showAuthNotice('Your account and all associated characters have been permanently deleted.');
  } finally {
    accountDeletionInProgress = false;
  }
}

function formatProviderLabel(p: string): string {
  if (p === 'apple') return 'Sign in with Apple';
  if (p === 'google') return 'Google';
  return 'Email & Password';
}

function setupLobbyEvents(): void {
  tabSignIn.addEventListener('click', () => {
    clearLobbyMessages();
    authTabMode = 'signin';
    syncAuthTabUi();
  });

  tabRegister.addEventListener('click', () => {
    clearLobbyMessages();
    authTabMode = 'register';
    syncAuthTabUi();
  });

  btnTestServer.addEventListener('click', () => {
    setSavedServerUrl(serverUrlInput.value);
    void refreshServerConfigAndGoogleUi();
  });

  serverUrlInput.addEventListener('change', () => {
    setSavedServerUrl(serverUrlInput.value);
    void refreshServerConfigAndGoogleUi();
  });

  // Legal document triggers across Lobby footer, EULA checkbox, and Account Settings
  document.querySelectorAll<HTMLButtonElement>('[data-legal-doc]').forEach((btn) => {
    btn.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const doc = btn.dataset.legalDoc as LegalDocType | undefined;
      if (doc) openLegalDocModal(doc);
    });
  });

  legalDocTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const doc = tab.dataset.legalTab as LegalDocType | undefined;
      if (doc) renderLegalDocContent(doc);
    });
  });

  legalDocClose.addEventListener('click', () => closeLegalDocModal());
  legalDocBackdrop.addEventListener('pointerdown', (ev) => {
    if (ev.target === legalDocBackdrop) {
      ev.preventDefault();
      closeLegalDocModal();
    }
  });

  // Player Report Modal events
  playerReportClose.addEventListener('click', () => closePlayerReportModal());
  playerReportCancel.addEventListener('click', () => closePlayerReportModal());
  playerReportBackdrop.addEventListener('pointerdown', (ev) => {
    if (ev.target === playerReportBackdrop) {
      ev.preventDefault();
      closePlayerReportModal();
    }
  });

  playerReportForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if (!reportModalTargetName) return;
    playerReportError.hidden = true;
    const selectedRadio = playerReportForm.querySelector<HTMLInputElement>('input[name="report-reason"]:checked');
    const reason = (selectedRadio?.value ?? 'harassment') as PlayerReportReason;
    const details = playerReportDetails.value.trim().slice(0, 320);
    const shouldBlock = playerReportAlsoBlock.checked;
    const targetName = reportModalTargetName;
    const chatSnippet = reportModalChatSnippet;

    playerReportSubmit.disabled = true;
    playerReportSubmit.textContent = 'Submitting...';
    try {
      if (selfPlayer && renderer.connected) {
        network.send({
          type: 'player_report',
          targetName,
          reason,
          details: details || undefined,
          chatSnippet: chatSnippet || undefined
        });
      } else if (activeSession && !IS_LOCAL_PLAYTEST_MODE) {
        await onlineSubmitReport(activeSession, {
          targetName,
          reason,
          details: details || undefined,
          chatSnippet: chatSnippet || undefined,
          reporterCharId: selfPlayer?.id,
          zoneId: selfPlayer?.zoneId
        });
        showToast(`Report submitted against ${targetName}. Thank you for keeping Lutik safe.`, 'success');
      } else {
        showToast(`Report logged against ${targetName}.`, 'info');
      }
      if (shouldBlock) {
        blockPlayerAndPurge(targetName);
      }
      closePlayerReportModal();
    } catch (err) {
      playerReportError.textContent = err instanceof Error ? err.message : 'Unable to submit report right now.';
      playerReportError.hidden = false;
      playerReportSubmit.disabled = false;
      playerReportSubmit.textContent = 'Submit Report';
    }
  });

  loginForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    clearLobbyMessages();
    const email = accountEmailInput.value.trim();
    const password = accountPasswordInput.value;
    const displayName = accountDisplayNameInput.value.trim();

    if (!email || !password) {
      showAuthError('Please enter both your email and password.');
      return;
    }
    if (authTabMode === 'register' && !accountAcceptTerms.checked) {
      showAuthError('Please agree to the Terms & Community Guidelines and Privacy Policy to create an account.');
      return;
    }

    authSubmitBtn.disabled = true;
    authSubmitBtn.textContent = authTabMode === 'register' ? 'Creating Account...' : 'Signing In...';

    try {
      setSavedServerUrl(serverUrlInput.value);
      const baseUrl = resolveHttpBaseUrl(serverUrlInput.value);
      activeSession =
        authTabMode === 'register'
          ? await onlineRegister(baseUrl, email, password, displayName || undefined)
          : await onlineLogin(baseUrl, email, password);
      accountPasswordInput.value = '';
      renderCharacterSelect();
      showLobbyView('characters');
    } catch (err) {
      showAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      authSubmitBtn.disabled = false;
      syncAuthTabUi();
    }
  });

  btnSignOut.addEventListener('click', () => {
    clearLobbyMessages();
    if (IS_LOCAL_PLAYTEST_MODE) {
      if (!pendingPlaytestResetConfirm) {
        pendingPlaytestResetConfirm = true;
        btnSignOut.textContent = 'Confirm Reset?';
        if (playtestResetConfirmTimer !== null) window.clearTimeout(playtestResetConfirmTimer);
        playtestResetConfirmTimer = window.setTimeout(() => {
          pendingPlaytestResetConfirm = false;
          btnSignOut.textContent = 'Reset Heroes';
        }, 4000);
        return;
      }
      pendingPlaytestResetConfirm = false;
      if (playtestResetConfirmTimer !== null) {
        window.clearTimeout(playtestResetConfirmTimer);
        playtestResetConfirmTimer = null;
      }
      btnSignOut.textContent = 'Reset Heroes';
      void loadPlaytestModule().then((playtest) => {
        const res = playtest.resetLocalPlaytestRoster();
        if (activeSession) {
          activeSession.characters = res.characters;
        }
        renderCharacterSelect();
        showRosterNotice('Showcase heroes reset and ready beside the Valenhold Training Golems!');
      });
      return;
    }
    saveOnlineToken(null);
    activeSession = null;
    pendingDeleteCharId = null;
    showLobbyView('login');
    showAuthNotice('You signed out cleanly.');
  });

  btnAccountSettings.addEventListener('click', () => {
    openAccountSettingsModal();
  });

  settingsModalClose.addEventListener('click', () => {
    closeAccountSettingsModal();
  });

  accountSettingsBackdrop.addEventListener('pointerdown', (ev) => {
    if (ev.target === accountSettingsBackdrop) {
      ev.preventDefault();
      closeAccountSettingsModal();
    }
  });

  deleteCharClose.addEventListener('click', () => {
    closeDeleteCharacterModal();
  });

  btnDeleteCharCancel.addEventListener('click', () => {
    closeDeleteCharacterModal();
  });

  deleteCharBackdrop.addEventListener('pointerdown', (ev) => {
    if (ev.target === deleteCharBackdrop) {
      ev.preventDefault();
      closeDeleteCharacterModal();
    }
  });

  btnDeleteCharConfirm.addEventListener('click', () => {
    const ch = pendingDeleteChar;
    if (!ch) {
      closeDeleteCharacterModal(true);
      return;
    }
    btnDeleteCharConfirm.disabled = true;
    const labelSpan = btnDeleteCharConfirm.querySelector('span');
    if (labelSpan) labelSpan.textContent = 'Deleting...';
    void handleDeleteCharacter(ch).finally(() => {
      closeDeleteCharacterModal(true);
    });
  });

  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      if (!playerReportBackdrop.hidden) {
        closePlayerReportModal();
        return;
      }
      if (!legalDocBackdrop.hidden) {
        closeLegalDocModal();
        return;
      }
      if (!deleteCharBackdrop.hidden) {
        closeDeleteCharacterModal();
        return;
      }
      if (!accountSettingsBackdrop.hidden) {
        closeAccountSettingsModal();
      }
    }
  });

  const requiredConfirmWord = (): string => (IS_LOCAL_PLAYTEST_MODE ? 'RESET' : 'DELETE');

  deleteAccountConfirmInput.addEventListener('input', () => {
    btnConfirmDeleteAccount.disabled = deleteAccountConfirmInput.value.trim().toUpperCase() !== requiredConfirmWord();
    settingsError.hidden = true;
  });

  btnConfirmDeleteAccount.addEventListener('click', async () => {
    if (!activeSession) return;
    if (deleteAccountConfirmInput.value.trim().toUpperCase() !== requiredConfirmWord()) return;
    settingsError.hidden = true;
    btnConfirmDeleteAccount.disabled = true;
    btnConfirmDeleteAccount.textContent = IS_LOCAL_PLAYTEST_MODE ? 'Resetting Showcase...' : 'Deleting Account...';

    try {
      if (IS_LOCAL_PLAYTEST_MODE) {
        const res = (await loadPlaytestModule()).resetLocalPlaytestRoster();
        activeSession.characters = res.characters;
        closeAccountSettingsModal();
        renderCharacterSelect();
        showRosterNotice(
          'Playtest roster reset — all 4 showcase heroes are back beside the Valenhold Training Golems!'
        );
      } else {
        await performPermanentAccountDeletion();
      }
    } catch (err) {
      settingsError.textContent = err instanceof Error ? err.message : 'Failed to delete account.';
      settingsError.hidden = false;
    } finally {
      btnConfirmDeleteAccount.textContent = IS_LOCAL_PLAYTEST_MODE
        ? 'Reset Playtest Showcase'
        : 'Delete Account Permanently';
      btnConfirmDeleteAccount.disabled =
        deleteAccountConfirmInput.value.trim().toUpperCase() !== requiredConfirmWord();
    }
  });

  btnBackToRoster.addEventListener('click', () => {
    clearLobbyMessages();
    pendingDeleteCharId = null;
    renderCharacterSelect();
    showLobbyView('characters');
  });

  const stepSelectedRosterSlot = (delta: -1 | 1): void => {
    if (!activeSession) return;
    const maxSlots = activeSession.account.maxCharacterSlots || MAX_CHARACTER_SLOTS;
    const current = resolveStageSelectionAfterRosterChange(
      activeSession.characters,
      maxSlots,
      selectedRosterSlotIndex
    );
    const occupiedOnly = activeSession.characters.length >= 2;
    const nextSlot = stepSlotSelection(current, delta, maxSlots, activeSession.characters, occupiedOnly);
    selectedRosterSlotIndex = nextSlot;
    pendingDeleteCharId = null;
    audio.playCharSelect(nextSlot);
    hapticTap(false);
    renderCharacterSelect();
  };

  btnStagePrev?.addEventListener('click', () => stepSelectedRosterSlot(-1));
  btnStageNext?.addEventListener('click', () => stepSelectedRosterSlot(1));

  const stepRosterPage = (delta: -1 | 1): void => {
    if (!activeSession) return;
    const maxSlots = activeSession.account.maxCharacterSlots || MAX_CHARACTER_SLOTS;
    const totalPages = Math.max(1, Math.ceil(maxSlots / STAGE_SLOTS_PER_PAGE));
    if (totalPages <= 1) return;
    const curSlot = resolveStageSelectionAfterRosterChange(
      activeSession.characters,
      maxSlots,
      selectedRosterSlotIndex
    );
    const curPage = Math.floor(curSlot / STAGE_SLOTS_PER_PAGE);
    const nextPage = (curPage + delta + totalPages) % totalPages;
    const pageStart = nextPage * STAGE_SLOTS_PER_PAGE;
    const pageEnd = Math.min(maxSlots, pageStart + STAGE_SLOTS_PER_PAGE);
    const firstHeroOnPage = activeSession.characters.find(
      (c) => c.slotIndex >= pageStart && c.slotIndex < pageEnd
    );
    selectedRosterSlotIndex = firstHeroOnPage ? firstHeroOnPage.slotIndex : pageStart;
    pendingDeleteCharId = null;
    audio.playUiTab();
    hapticTap(false);
    renderCharacterSelect();
  };

  btnStagePagePrev?.addEventListener('click', () => stepRosterPage(-1));
  btnStagePageNext?.addEventListener('click', () => stepRosterPage(1));

  window.addEventListener('keydown', (ev) => {
    if (
      authScreen.hidden ||
      lobbyActiveView !== 'characters' ||
      !accountSettingsBackdrop.hidden ||
      !deleteCharBackdrop.hidden ||
      !legalDocBackdrop.hidden ||
      !activeSession
    ) {
      return;
    }
    const tag = (document.activeElement as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (ev.key === 'ArrowLeft') {
      ev.preventDefault();
      stepSelectedRosterSlot(-1);
    } else if (ev.key === 'ArrowRight') {
      ev.preventDefault();
      stepSelectedRosterSlot(1);
    } else if (ev.key === 'Enter' && pendingDeleteCharId === null) {
      const maxSlots = activeSession.account.maxCharacterSlots || MAX_CHARACTER_SLOTS;
      const curSlot = resolveStageSelectionAfterRosterChange(
        activeSession.characters,
        maxSlots,
        selectedRosterSlotIndex
      );
      const ch = activeSession.characters.find((c) => c.slotIndex === curSlot);
      if (ch) {
        ev.preventDefault();
        pendingStarfallIntroCharId = null;
        audio.playEnterWorld();
        void enterWorldWithCharacter(ch).catch((err) => {
          showRosterError(err instanceof Error ? err.message : 'Unable to enter realm.');
        });
      } else {
        ev.preventDefault();
        openCreateHeroForSlot(curSlot);
      }
    }
  });

  const syncCreateSubmitLabel = (): void => {
    createCharSubmit.textContent = createSkipTutorial.checked
      ? 'Create Character & Enter Valenhold'
      : 'Create Character & Sail to Starfall Isle';
  };
  createSkipTutorial.addEventListener('change', syncCreateSubmitLabel);
  syncCreateSubmitLabel();

  createCharForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if (!activeSession) return;
    createCharError.hidden = true;

    const name = heroNameInput.value.trim();
    if (name.length < 2) {
      createCharError.textContent = 'Please enter a character name (2–18 characters).';
      createCharError.hidden = false;
      return;
    }

    createCharSubmit.disabled = true;
    createCharSubmit.textContent = 'Forging Character...';

    try {
      const res = IS_LOCAL_PLAYTEST_MODE
        ? (await loadPlaytestModule()).createLocalPlaytestCharacter({
            name,
            classId: selectedClass,
            slotIndex: pendingCreateSlotIndex,
            skipTutorial: createSkipTutorial.checked
          })
        : await onlineCreateCharacter(activeSession, {
            name,
            classId: selectedClass,
            slotIndex: pendingCreateSlotIndex,
            skipTutorial: createSkipTutorial.checked
          });
      activeSession.characters = res.characters;
      selectedRosterSlotIndex = res.character.slotIndex;
      heroNameInput.value = '';
      pendingStarfallIntroCharId = createSkipTutorial.checked ? null : res.character.id;
      audio.playEnterWorld();
      await enterWorldWithCharacter(res.character);
    } catch (err) {
      pendingStarfallIntroCharId = null;
      createCharError.textContent = err instanceof Error ? err.message : 'Unable to create character.';
      createCharError.hidden = false;
    } finally {
      createCharSubmit.disabled = false;
      syncCreateSubmitLabel();
    }
  });

  syncAuthTabUi();
}

function openAccountSettingsModal(): void {
  if (!activeSession) return;
  settingsEmail.textContent = activeSession.account.email;
  settingsProviders.textContent = activeSession.account.providers.map(formatProviderLabel).join(' + ');
  settingsRealmMode.textContent = serverPublicConfig?.serverName ?? 'Lutik Online';
  settingsSlotsUsed.textContent = `${activeSession.characters.length} / ${activeSession.account.maxCharacterSlots}`;
  syncLobbyMinimapControls();
  if (IS_LOCAL_PLAYTEST_MODE) {
    lobbyDangerTitle.textContent = 'Reset Playtest Showcase';
    lobbyDangerDesc.textContent = 'Restores all 4 local showcase heroes back to Valenhold Sparring Yard.';
    deleteAccountConfirmLabel.textContent = 'Type RESET to confirm';
    deleteAccountConfirmInput.placeholder = 'Type RESET';
    btnConfirmDeleteAccount.textContent = 'Reset Playtest Showcase';
  } else {
    lobbyDangerTitle.textContent = 'Delete Account Permanently';
    lobbyDangerDesc.innerHTML =
      'Permanently deletes <strong>your account, all characters, shared bank items, guild memberships, market listings, and player mail</strong>. This action cannot be undone.';
    deleteAccountConfirmLabel.textContent = 'Type DELETE to confirm';
    deleteAccountConfirmInput.placeholder = 'Type DELETE';
    btnConfirmDeleteAccount.textContent = 'Delete Account Permanently';
  }
  deleteAccountConfirmInput.value = '';
  btnConfirmDeleteAccount.disabled = true;
  settingsError.hidden = true;
  if (accountSettingsBackdrop.hidden) {
    audio.playMenuOpen('window');
  }
  accountSettingsBackdrop.hidden = false;
}

function closeAccountSettingsModal(): void {
  if (!accountSettingsBackdrop.hidden) {
    audio.playMenuClose('window');
  }
  accountSettingsBackdrop.hidden = true;
  deleteAccountConfirmInput.value = '';
  btnConfirmDeleteAccount.disabled = true;
}

function openDeleteCharacterModal(ch: CharacterSlotSummary): void {
  pendingDeleteChar = ch;
  pendingDeleteCharId = ch.id;
  const cls = CLASS_DEFS[ch.classId] ?? CLASS_DEFS.knight;
  const jobLabel = getPlayerJobDisplayName({
    classId: ch.classId,
    jobTier: ch.jobTier,
    subClass: ch.subClass ?? null
  });
  const jobDisplay = (ch.jobTier ?? 0) === 0 ? `${jobLabel} (${cls.name})` : jobLabel;
  deleteCharName.textContent = ch.guildTag ? `${ch.name} [${ch.guildTag}]` : ch.name;
  deleteCharMeta.textContent = `Lv.${ch.level} ${jobDisplay} • Slot #${ch.slotIndex + 1} • ${ch.zoneName}`;
  btnDeleteCharConfirm.disabled = false;
  const labelSpan = btnDeleteCharConfirm.querySelector('span');
  if (labelSpan) labelSpan.textContent = 'Delete Hero';
  if (deleteCharBackdrop.hidden) {
    audio.playMenuOpen('window');
  }
  deleteCharBackdrop.hidden = false;
}

function closeDeleteCharacterModal(silent = false): void {
  if (!silent && !deleteCharBackdrop.hidden) {
    audio.playMenuClose('window');
  }
  deleteCharBackdrop.hidden = true;
  pendingDeleteChar = null;
  pendingDeleteCharId = null;
  btnDeleteCharConfirm.disabled = false;
  const labelSpan = btnDeleteCharConfirm.querySelector('span');
  if (labelSpan) labelSpan.textContent = 'Delete Hero';
}

function renderCharacterSelect(): void {
  if (!activeSession) return;
  ensureLobbyStages();
  const maxSlots = activeSession.account.maxCharacterSlots || MAX_CHARACTER_SLOTS;

  lobbyAccountEmail.textContent = activeSession.account.email;
  if (lobbyModBadge) {
    lobbyModBadge.hidden = !activeSession.account.isModerator;
  }
  lobbyRealmBadge.textContent = serverPublicConfig?.serverName ?? 'Online MMO';
  lobbyProviderBadge.textContent = IS_LOCAL_PLAYTEST_MODE
    ? 'Phone Test Build'
    : activeSession.account.providers.includes('apple')
      ? 'Apple'
      : activeSession.account.providers.includes('google')
        ? 'Google'
        : 'Email';
  lobbySlotCount.textContent = `${activeSession.characters.length} / ${maxSlots} Slots`;

  const bySlot = new Map<number, CharacterSlotSummary>();
  for (const ch of activeSession.characters) {
    bySlot.set(ch.slotIndex, ch);
  }

  selectedRosterSlotIndex = resolveStageSelectionAfterRosterChange(
    activeSession.characters,
    maxSlots,
    selectedRosterSlotIndex
  );
  const selectedSlot = selectedRosterSlotIndex;
  const currentPage = Math.floor(selectedSlot / STAGE_SLOTS_PER_PAGE);
  const totalPages = Math.max(1, Math.ceil(maxSlots / STAGE_SLOTS_PER_PAGE));

  mapleCharStage?.setData(activeSession.characters, maxSlots, selectedSlot);

  if (charStagePager && charStagePageLabel) {
    charStagePager.hidden = totalPages <= 1;
    charStagePageLabel.textContent = `Page ${currentPage + 1} / ${totalPages}`;
  }
  if (btnStagePrev && btnStageNext) {
    const canToggle = activeSession.characters.length > 1 || maxSlots > 1;
    btnStagePrev.hidden = !canToggle;
    btnStageNext.hidden = !canToggle;
  }

  // 1. Render compact 5-slot quick-toggle strip directly beneath the living hilltop canvas
  characterSlotsGrid.innerHTML = '';
  const pageStart = currentPage * STAGE_SLOTS_PER_PAGE;
  const pageEnd = Math.min(maxSlots, pageStart + STAGE_SLOTS_PER_PAGE);
  for (let slot = pageStart; slot < pageEnd; slot++) {
    const ch = bySlot.get(slot);
    const isSel = slot === selectedSlot;
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = `char-strip-pill${isSel ? ' is-selected' : ''}${ch ? '' : ' is-empty'}`;
    pill.dataset.slotIndex = String(slot);
    pill.setAttribute('role', 'option');
    pill.setAttribute('aria-selected', String(isSel));

    if (ch) {
      const cls = CLASS_DEFS[ch.classId] ?? CLASS_DEFS.knight;
      const jobShort = getPlayerJobDisplayName({
        classId: ch.classId,
        jobTier: ch.jobTier,
        subClass: ch.subClass ?? null,
        thirdJob: ch.thirdJob ?? null
      });
      pill.innerHTML = `
        <span class="char-strip-pill-name">${escapeHudHtml(ch.name)}</span>
        <span class="char-strip-pill-sub">Lv.${ch.level} ${escapeHudHtml((ch.jobTier ?? 0) === 0 ? cls.name : jobShort)}</span>
      `;
      pill.addEventListener('click', () => {
        if (selectedRosterSlotIndex === slot) {
          mapleCharStage?.triggerFlourish(slot);
          audio.playCharSelect(slot);
          return;
        }
        selectedRosterSlotIndex = slot;
        pendingDeleteCharId = null;
        audio.playCharSelect(slot);
        hapticTap(false);
        renderCharacterSelect();
      });
    } else {
      pill.innerHTML = `
        <span class="char-strip-pill-name">+ Slot #${slot + 1}</span>
        <span class="char-strip-pill-sub">New Hero</span>
      `;
      pill.addEventListener('click', () => {
        if (selectedRosterSlotIndex === slot) {
          openCreateHeroForSlot(slot);
          return;
        }
        selectedRosterSlotIndex = slot;
        pendingDeleteCharId = null;
        audio.playCharSelect(slot);
        hapticTap(false);
        renderCharacterSelect();
      });
    }
    characterSlotsGrid.appendChild(pill);
  }

  // 2. Render frosted MapleStory-style Character Stats Scroll + docked bottom actions
  if (!charInspectorCard) return;
  charInspectorCard.innerHTML = '';
  if (charDockActions) charDockActions.innerHTML = '';
  const selectedChar = bySlot.get(selectedSlot);

  if (!selectedChar) {
    const emptyWrap = document.createElement('div');
    emptyWrap.className = 'char-insp-empty';
    emptyWrap.innerHTML = `
      <span class="stat-tag">Slot #${selectedSlot + 1} of ${maxSlots}</span>
      <h3>Empty Pedestal</h3>
      <p>Forge a new Knight, Wizard, or Bowman to stand on Valenhold Hilltop and set sail for Starfall Isle.</p>
    `;
    charInspectorCard.appendChild(emptyWrap);

    const createBtn = document.createElement('button');
    createBtn.type = 'button';
    createBtn.className = 'btn-primary char-insp-enter-btn';
    createBtn.innerHTML = `${pixelIconHtml('plus_crest', 'px-icon-sm')}<span>Create Hero (Slot #${selectedSlot + 1})</span>`;
    createBtn.addEventListener('click', () => openCreateHeroForSlot(selectedSlot));
    if (charDockActions) {
      charDockActions.appendChild(createBtn);
    } else {
      emptyWrap.appendChild(createBtn);
    }
    return;
  }

  const cls = CLASS_DEFS[selectedChar.classId] ?? CLASS_DEFS.knight;
  const stats = selectedChar.stats ?? computeFallbackSlotStats(selectedChar);
  const jobLabel = getPlayerJobDisplayName({
    classId: selectedChar.classId,
    jobTier: selectedChar.jobTier,
    subClass: selectedChar.subClass ?? null
  });
  const jobDisplay = (selectedChar.jobTier ?? 0) === 0 ? `${jobLabel} (${cls.name})` : jobLabel;
  const xpPct =
    stats.xpToNext > 0 ? Math.max(0, Math.min(100, Math.round((stats.xp / stats.xpToNext) * 100))) : 100;
  const isMage = selectedChar.classId === 'wizard';
  const primaryLabel = isMage ? 'MAG' : 'ATK';
  const primaryVal = isMage ? stats.magicPower : stats.attackPower;

  const headEl = document.createElement('div');
  headEl.className = 'char-insp-head';
  const guildHtml = selectedChar.guildTag
    ? `<span class="stat-tag">[${escapeHudHtml(selectedChar.guildTag)}]</span>`
    : '';
  const titleHtml = selectedChar.titleText
    ? `<div class="char-insp-title">«${escapeHudHtml(selectedChar.titleText)}»</div>`
    : '';
  headEl.innerHTML = `
    <div class="char-insp-identity">
      <div class="char-insp-name-row">
        <h3 class="char-insp-name">${escapeHudHtml(selectedChar.name)}</h3>
        ${guildHtml}
      </div>
      ${titleHtml}
      <div class="char-insp-job">Lv.${selectedChar.level} ${escapeHudHtml(jobDisplay)}</div>
      <div class="char-insp-zone">${escapeHudHtml(selectedChar.zoneName)}</div>
    </div>
    <div class="char-insp-pwr" title="Combat Power Rating">
      <span class="char-insp-pwr-lbl">PWR</span>
      <span class="char-insp-pwr-val">${stats.powerLevel.toLocaleString()}</span>
    </div>
  `;

  const xpWrap = document.createElement('div');
  xpWrap.className = 'char-insp-xp-wrap';
  xpWrap.innerHTML = `
    <div class="char-insp-xp-top">
      <span>EXP</span>
      <span>${stats.xpToNext > 0 ? `${stats.xp.toLocaleString()} / ${stats.xpToNext.toLocaleString()} (${xpPct}%)` : 'MAX LEVEL'}</span>
    </div>
    <div class="char-insp-xp-bar"><div class="char-insp-xp-fill" style="width:${xpPct}%"></div></div>
  `;

  const statsGrid = document.createElement('div');
  statsGrid.className = 'char-insp-stats-grid';
  statsGrid.innerHTML = `
    <div class="char-stat-box"><span class="char-stat-k">HP</span><span class="char-stat-v is-hp">${stats.maxHp.toLocaleString()}</span></div>
    <div class="char-stat-box"><span class="char-stat-k">MP</span><span class="char-stat-v is-mp">${stats.maxMp.toLocaleString()}</span></div>
    <div class="char-stat-box"><span class="char-stat-k">${primaryLabel}</span><span class="char-stat-v is-atk">${primaryVal}</span></div>
    <div class="char-stat-box"><span class="char-stat-k">DEF</span><span class="char-stat-v is-def">${stats.defense}</span></div>
  `;

  const coreRow = document.createElement('div');
  coreRow.className = 'char-insp-core-row';
  coreRow.innerHTML = `
    <div class="char-core-chip"><span>STR</span><strong>${stats.coreStats.str}</strong></div>
    <div class="char-core-chip"><span>DEX</span><strong>${stats.coreStats.dex}</strong></div>
    <div class="char-core-chip"><span>INT</span><strong>${stats.coreStats.int}</strong></div>
    <div class="char-core-chip"><span>VIT</span><strong>${stats.coreStats.vit}</strong></div>
  `;

  const gearList = document.createElement('div');
  gearList.className = 'char-insp-gear-list';
  const weaponName =
    selectedChar.equippedNames?.weapon ??
    (selectedChar.equipped?.weapon
      ? `${ITEM_TEMPLATES[selectedChar.equipped.weapon]?.name ?? 'Weapon'}${selectedChar.weaponUpgrade > 0 ? ` +${selectedChar.weaponUpgrade}` : ''}`
      : 'Unarmed');
  const armorName =
    selectedChar.equippedNames?.armor ??
    (selectedChar.equipped?.armor ? ITEM_TEMPLATES[selectedChar.equipped.armor]?.name : undefined);
  const offhandName =
    selectedChar.equippedNames?.offhand ??
    (selectedChar.equipped?.offhand ? ITEM_TEMPLATES[selectedChar.equipped.offhand]?.name : undefined);
  const petName = selectedChar.activePetId ? PET_DEFS[selectedChar.activePetId]?.name : undefined;

  const pillsHtml: string[] = [
    `<span class="char-gear-pill is-weapon" title="Equipped Weapon">${escapeHudHtml(weaponName)}</span>`
  ];
  if (armorName) {
    pillsHtml.push(`<span class="char-gear-pill is-armor" title="Equipped Armor">${escapeHudHtml(armorName)}</span>`);
  }
  if (offhandName) {
    pillsHtml.push(`<span class="char-gear-pill is-offhand" title="Equipped Offhand">${escapeHudHtml(offhandName)}</span>`);
  }
  if (petName) {
    pillsHtml.push(`<span class="char-gear-pill is-pet" title="Active Companion Pet">Pet: ${escapeHudHtml(petName)}</span>`);
  }
  gearList.innerHTML = pillsHtml.join('');

  const metaRow = document.createElement('div');
  metaRow.className = 'char-insp-meta-row';
  const metaChips = [
    `Crit ${stats.critChance}%`,
    `Skills ${stats.totalSkillLevel}`,
    `${selectedChar.gold.toLocaleString()}g`
  ];
  if (stats.questsCompleted > 0) metaChips.push(`${stats.questsCompleted} Quests`);
  metaRow.innerHTML = metaChips.map((txt) => `<span class="stat-tag">${escapeHudHtml(txt)}</span>`).join('');

  charInspectorCard.append(headEl, xpWrap, statsGrid, coreRow, gearList, metaRow);

  // 3. Docked bottom-right primary Enter Realm + custom pixel-art Delete Hero trigger
  const dockHost = charDockActions ?? charInspectorCard;
  const playIconHtml = pixelIconHtml('play_crest', 'px-icon-sm');
  const playBtn = document.createElement('button');
  playBtn.type = 'button';
  playBtn.className = 'btn-primary char-insp-enter-btn';
  playBtn.innerHTML = `${playIconHtml}<span>Enter Realm</span>`;
  playBtn.addEventListener('click', () => {
    closeDeleteCharacterModal(true);
    pendingStarfallIntroCharId = null;
    playBtn.disabled = true;
    playBtn.innerHTML = `${playIconHtml}<span>Entering Realm...</span>`;
    audio.playEnterWorld();
    hapticTap(true);
    void enterWorldWithCharacter(selectedChar).catch((err) => {
      showRosterError(err instanceof Error ? err.message : 'Unable to enter realm.');
      playBtn.disabled = false;
      playBtn.innerHTML = `${playIconHtml}<span>Enter Realm</span>`;
    });
  });

  const delBtn = document.createElement('button');
  delBtn.type = 'button';
  delBtn.className = 'btn-danger char-dock-delete-btn';
  delBtn.title = `Delete ${selectedChar.name}`;
  delBtn.setAttribute('aria-label', `Delete ${selectedChar.name}`);
  delBtn.innerHTML = pixelIconHtml('delete_cross', 'px-icon-sm');
  delBtn.addEventListener('click', () => {
    openDeleteCharacterModal(selectedChar);
  });

  dockHost.append(playBtn, delBtn);
}

async function handleDeleteCharacter(ch: CharacterSlotSummary): Promise<void> {
  if (!activeSession) return;
  clearLobbyMessages();
  pendingDeleteCharId = null;
  try {
    const res = IS_LOCAL_PLAYTEST_MODE
      ? (await loadPlaytestModule()).deleteLocalPlaytestCharacter(ch.id)
      : await onlineDeleteCharacter(activeSession, ch.id);
    activeSession.characters = res.characters;
    selectedRosterSlotIndex = null;
    renderCharacterSelect();
    showRosterNotice(`Deleted ${ch.name}. Slot ${ch.slotIndex + 1} is now open.`);
  } catch (err) {
    renderCharacterSelect();
    showRosterError(err instanceof Error ? err.message : 'Failed to delete character.');
  }
}

async function enterWorldWithCharacter(ch: CharacterSlotSummary): Promise<void> {
  if (!activeSession) return;
  clearLobbyMessages();
  if (IS_LOCAL_PLAYTEST_MODE) {
    const playtest = await loadPlaytestModule();
    await network.connectLocalTransport(playtest.createLocalPlaytestTransport(ch.id));
    return;
  }
  const wsUrl = resolveWsEndpoint(activeSession.serverBaseUrl);
  await network.connectOnlineCharacter({
    wsUrl,
    token: activeSession.token,
    characterId: ch.id
  });
}

async function returnToCharacterSelect(): Promise<void> {
  closeGameModal();
  setMenuDockOpen(false, true);
  joystick.releaseStick();
  releaseAllAttackInputs(false);
  audio.setFloatingActive(false);
  reconnectBanner.hidden = true;
  hudPing.classList.remove('skill-chip-warn');
  dockPing.classList.remove('skill-chip-warn');
  renderer.connected = true;
  renderer.stop();
  network.disconnect();

  selfPlayer = null;
  currentMap = null;
  currentSnapshot = null;
  lastSpellBarSig = '';
  lastRenderedBarIdx = -1;
  selectedActionBarIdx = 0;
  selectedActionSlotIdx = 0;

  gameScreen.hidden = true;
  authScreen.hidden = false;
  activeToolSwapPrompt = null;
  lastCombatWeaponId = null;
  prevObservedWeaponId = null;
  prevObservedWeaponKind = null;
  weaponSwapBackDismissedForToolId = null;
  toolSwapPill.hidden = true;
  readyCheckBanner.hidden = true;
  tutorialTracker.hidden = true;
  tutorialTracker.innerHTML = '';
  resetTutorialTrackerPosition();
  starfallIntro.hideImmediate();
  starfallSailCutscene.hideImmediate();
  pendingStarfallIntroCharId = null;
  resetXpHudTracking(null);
  lastToolSwapSig = '';
  lastReadyCheckSig = '';
  lastTutorialTrackerSig = '';
  lastTutorialTrackerStep = '';
  savedTutorialListScrollTop = 0;
  lastTutorialDockSig = '';
  tutorialTrackerCollapsed = false;
  tutorialTrackerHintOpen = false;
  hoveredDockTutorialEntry = null;
  pinnedTutorialArrowMenu = null;
  tutorialAbilitiesInspected = false;
  dismissedStarfallMenuTours.clear();
  starfallMenuTourSteps.clear();
  renderStarfallCoachOverlay(tutorialArrowLayer, null);
  syncTutorialMenuDockUi(true);
  music.setZone('lobby');
  syncMusicUi();

  if (IS_LOCAL_PLAYTEST_MODE) {
    const playtest = await loadPlaytestModule();
    activeSession = playtest.getLocalPlaytestSession();
    renderCharacterSelect();
    showLobbyView('characters');
    return;
  }

  const sessionSnapshot = activeSession;
  if (sessionSnapshot) {
    try {
      const refreshed = await onlineRestoreSession(sessionSnapshot.serverBaseUrl, sessionSnapshot.token);
      if (!activeSession || activeSession.token !== sessionSnapshot.token) {
        showLobbyView('login');
        return;
      }
      activeSession = refreshed;
    } catch (err) {
      if (!activeSession) {
        showLobbyView('login');
        return;
      }
      const msg = err instanceof Error ? err.message : '';
      if (/no longer exists|expired|invalid|authentication required|401/i.test(msg)) {
        saveOnlineToken(null);
        activeSession = null;
        showLobbyView('login');
        return;
      }
      // Keep last known roster if refresh fails briefly due to transient network error
    }
    renderCharacterSelect();
    showLobbyView('characters');
  } else {
    showLobbyView('login');
  }
}

function buildClassPicker(): void {
  classGrid.innerHTML = '';
  for (let idx = 0; idx < CLASS_LIST.length; idx++) {
    const cls = CLASS_LIST[idx];
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `class-card${cls.id === selectedClass ? ' selected' : ''}`;
    card.dataset.classId = cls.id;
    card.setAttribute('role', 'radio');
    card.setAttribute('aria-checked', String(cls.id === selectedClass));

    // Render fresh Lv.1 Beginner preview in unarmored traveler tunic holding their training weapon
    const sprite = getCharacterSprite(cls.id, 'idle', {
      weapon: cls.beginnerWeaponId
    });
    const preview = document.createElement('canvas');
    preview.width = sprite.width;
    preview.height = sprite.height;
    preview.className = 'class-preview-canvas';
    const pctx = preview.getContext('2d')!;
    pctx.imageSmoothingEnabled = false;
    pctx.drawImage(sprite, 0, 0);

    const top = document.createElement('div');
    top.className = 'class-card-top';
    top.appendChild(preview);

    const begWeaponName = ITEM_TEMPLATES[cls.beginnerWeaponId]?.name ?? 'Training Weapon';
    const begWeaponIcon = getItemSpriteDataUrl(cls.beginnerWeaponId);
    const titleWrap = document.createElement('div');
    titleWrap.innerHTML = `
      <div class="class-card-name">${cls.name}</div>
      <div class="class-card-role">Beginner → 1st Job Lv.${FIRST_JOB_UNLOCK_LEVEL}</div>
    `;
    top.appendChild(titleWrap);

    const desc = document.createElement('div');
    desc.className = 'class-card-desc';
    desc.textContent = cls.description;

    const stats = document.createElement('div');
    stats.className = 'class-card-stats';
    stats.innerHTML = `
      <span class="stat-tag stat-tag-weapon"><img src="${begWeaponIcon}" alt="" class="stat-tag-weapon-icon" />${begWeaponName}</span>
      <span class="stat-tag">HP ${cls.baseHp}</span>
      <span class="stat-tag">RNG ${cls.attackRange}</span>
    `;

    card.append(top, desc, stats);
    card.addEventListener('click', () => {
      selectedClass = cls.id;
      syncClassCardSelection();
      audio.playCharSelect(idx);
      hapticTap(false);
    });
    classGrid.appendChild(card);
  }
  syncClassCardSelection();
}

function syncClassCardSelection(): void {
  classGrid.querySelectorAll<HTMLButtonElement>('.class-card').forEach((card) => {
    const isSel = card.dataset.classId === selectedClass;
    card.classList.toggle('selected', isSel);
    card.setAttribute('aria-checked', String(isSel));
  });
  createHeroPreviewStage?.setClass(selectedClass);
  if (createHeroClassSummary) {
    const cls = CLASS_DEFS[selectedClass] ?? CLASS_DEFS.knight;
    const begWeaponName = ITEM_TEMPLATES[cls.beginnerWeaponId]?.name ?? 'Training Weapon';
    createHeroClassSummary.innerHTML = `
      <strong>${escapeHudHtml(cls.name)} Path</strong> — ${escapeHudHtml(cls.description)}<br />
      <span>Starts with <strong>${escapeHudHtml(begWeaponName)}</strong> • HP ${cls.baseHp} • MP ${cls.baseMp} • Range ${cls.attackRange}</span>
    `;
  }
}

// Connection health & automatic mobile/PWA resume reconciliation
let wasReconnecting = false;
let reconnectLobbyTimer: number | null = null;
function clearReconnectLobbyTimer(): void {
  if (reconnectLobbyTimer !== null) {
    window.clearTimeout(reconnectLobbyTimer);
    reconnectLobbyTimer = null;
  }
  if (btnReconnectLobby) btnReconnectLobby.hidden = true;
}

network.subscribeDroppedAction((_msg, status) => {
  showToast(
    status === 'reconnecting'
      ? 'Reconnecting to Lutik… action paused until connection resumes.'
      : 'Connecting to Lutik… please wait a moment.',
    'info'
  );
});

network.subscribeStatus((status, detail) => {
  if (status === 'reconnecting') {
    const firstDrop = !wasReconnecting;
    wasReconnecting = true;
    renderer.connected = false;
    joystick.releaseStick();
    releaseAllAttackInputs(false);
    if (heldMoveKeys.size > 0) {
      heldMoveKeys.clear();
      renderer.setLocalStick(0, 0);
    }
    reconnectBanner.hidden = false;
    if (btnReconnectLobby) {
      if (detail.attempt >= 3) {
        btnReconnectLobby.hidden = false;
      } else if (firstDrop && reconnectLobbyTimer === null) {
        btnReconnectLobby.hidden = true;
        reconnectLobbyTimer = window.setTimeout(() => {
          reconnectLobbyTimer = null;
          if (wasReconnecting && !reconnectBanner.hidden && btnReconnectLobby) {
            btnReconnectLobby.hidden = false;
          }
        }, 8000);
      }
    }
    reconnectStatusText.textContent =
      detail.reason && detail.reason.toLowerCase().includes('network')
        ? detail.reason
        : detail.attempt > 1
          ? `Connection lost — Reconnecting (attempt ${detail.attempt})…`
          : 'Connection lost — Reconnecting…';
    hudPing.textContent = 'Reconnecting…';
    hudPing.classList.add('skill-chip-warn');
    dockPing.textContent = 'Reconnecting…';
    dockPing.classList.add('skill-chip-warn');
    return;
  }

  if (status === 'connected') {
    clearReconnectLobbyTimer();
    renderer.connected = true;
    reconnectBanner.hidden = true;
    const pingText = network.latencyMs > 0 ? `${network.latencyMs}ms` : 'Online';
    hudPing.classList.remove('skill-chip-warn');
    hudPing.textContent = pingText;
    dockPing.classList.remove('skill-chip-warn');
    dockPing.textContent = pingText;
    if (wasReconnecting) {
      wasReconnecting = false;
      showToast('Reconnected to Lutik Online!', 'success');
    }
    return;
  }

  if (status === 'disconnected') {
    clearReconnectLobbyTimer();
    wasReconnecting = false;
    renderer.connected = true;
    reconnectBanner.hidden = true;
    hudPing.classList.remove('skill-chip-warn');
    dockPing.classList.remove('skill-chip-warn');
    if (detail.fatal && !gameScreen.hidden && !accountDeletionInProgress) {
      showToast(detail.reason || 'Disconnected from server.', 'warning');
      if (detail.code === 4401) {
        activeSession = null;
        saveOnlineToken(null);
      }
      void returnToCharacterSelect();
    }
  }
});

// Network message handling
network.subscribe((msg: ServerMessage) => {
  switch (msg.type) {
    case 'welcome': {
      const isLiveResume = !gameScreen.hidden;
      selfPlayer = msg.player;
      currentMap = msg.map;
      currentZoneEpoch = typeof msg.zoneEpoch === 'number' ? msg.zoneEpoch : 0;
      if (typeof msg.maxLiveEra === 'number') {
        liveRealmMaxEra = normalizeMaxLiveEra(msg.maxLiveEra);
      }
      currentParties = msg.parties;
      currentRaidLobbies = [];
      activeRaidLobby = null;
      currentGuild = msg.guild ?? null;
      currentGuildDirectory = msg.guildDirectory ?? [];
      pendingPartyInvites = msg.pendingPartyInvites ?? [];
      pendingGuildInvites = msg.pendingGuildInvites ?? [];
      currentFriends = msg.friends ?? [];
      pendingTradeInvites = msg.pendingTradeInvites ?? [];
      activeTrade = msg.activeTrade ?? null;
      renderer.self = msg.player;
      renderer.map = msg.map;
      renderer.connected = true;
      renderer.setEstimatedRttMs(network.getEstimatedRttMs());
      msg.player.combatFeel = { ...combatFeelTuning };
      syncCombatFeelToServer();
      renderer.resetCamera(msg.player.x, msg.player.y);
      if (isLiveResume) {
        joystick.resyncAfterZoneChange();
        if (heldMoveKeys.size > 0) {
          syncKeyboardMoveVector();
        }
      } else {
        joystick.releaseStick();
      }
      authScreen.hidden = true;
      stopAllLobbyStages();
      gameScreen.hidden = false;
      atlas.ensureLoaded();
      renderer.resize();
      renderer.start();
      music.setZone(msg.map.id, Boolean(msg.map.isInterior));
      syncMusicUi();
      cancelAutoApproach(false);
      bufferedSpell = null;
      skillingUi.hideFishing();
      skillingUi.setWoodcutState(null);
      hidePlayerActionPopover();
      hideSignpostPopover();
      activeToolSwapPrompt = null;
      pendingDuelInvite = null;
      if (!msg.player.activeDuelOpponentId) {
        activeDuelHud = null;
        duelBanner.hidden = true;
        duelBanner.innerHTML = '';
      }
      prefetchHeavyModalPanels();
      resetXpHudTracking(msg.player);
      updateHud();
      syncHudCenterStackLayout();
      clampHudChatBoxToViewport();
      window.requestAnimationFrame(() => {
        syncHudCenterStackLayout();
        clampHudChatBoxToViewport();
      });
      updateDeathRecapOverlay();
      const isUntouchedStarfallHero =
        msg.map.id === TUTORIAL_ISLAND_ZONE_ID &&
        !hasSeenStarfallIntro(msg.player.id) &&
        msg.player.tutorial?.completed === false &&
        msg.player.tutorial.step === 'move' &&
        (msg.player.tutorial.movedTiles ?? 0) < 0.5 &&
        (msg.player.metNpcIds?.length ?? 0) === 0;
      const shouldPlayStarfallIntro =
        !isLiveResume &&
        msg.map.id === TUTORIAL_ISLAND_ZONE_ID &&
        (pendingStarfallIntroCharId === msg.player.id || isUntouchedStarfallHero);
      pendingStarfallIntroCharId = null;
      if (shouldPlayStarfallIntro) {
        starfallIntro.show(msg.player);
      } else if (!isLiveResume && !isTutorialZoneId(msg.map.id)) {
        showToast(
          IS_LOCAL_PLAYTEST_MODE
            ? 'Combat Feel Test Sandbox — Training Golems are right to your left! Tap ⚔ New Feel at the top to toggle New vs Classic.'
            : 'Connected to Lutik Online — tap/hold ATK or enemies to fight, drag bottom-left to dodge!',
          'info'
        );
      }
      break;
    }

    case 'zone_change': {
      const prevZoneId = currentMap?.id ?? selfPlayer?.zoneId ?? null;
      const sailedFromTutorial =
        isTutorialZoneId(prevZoneId) &&
        (msg.map.id === 'mirrorlake' || msg.map.id === 'valenhold') &&
        !msg.player.tutorial?.skipped;
      cancelAutoApproach(false);
      bufferedSpell = null;
      skillingUi.hideFishing();
      skillingUi.setWoodcutState(null);
      hidePlayerActionPopover();
      hideSignpostPopover();
      rpgDialogueBar.close();
      renderer.setActiveDialogueSpeaker(null);
      activeToolSwapPrompt = null;
      if (sailedFromTutorial) {
        starfallIntro.hideImmediate();
        closeGameModal();
        closeAllNpcServiceWindows();
        tutorialTrackerCollapsed = false;
        tutorialTrackerHintOpen = false;
      } else {
        closeAllNpcServiceWindows();
      }
      selfPlayer = msg.player;
      currentMap = msg.map;
      currentZoneEpoch = typeof msg.zoneEpoch === 'number' ? msg.zoneEpoch : currentZoneEpoch + 1;
      renderer.self = msg.player;
      renderer.map = msg.map;
      renderer.setEstimatedRttMs(network.getEstimatedRttMs());
      renderer.resetCamera(msg.player.x, msg.player.y);
      if (sailedFromTutorial) {
        joystick.releaseStick();
        heldMoveKeys.clear();
      } else {
        joystick.resyncAfterZoneChange();
        if (heldMoveKeys.size > 0) {
          syncKeyboardMoveVector();
        }
      }
      music.setZone(msg.map.id, Boolean(msg.map.isInterior));
      audio.playZoneTransition();
      if (sailedFromTutorial) {
        starfallSailCutscene.show(msg.player);
      } else {
        triggerZoneTransition(msg.map.name, msg.map.subtitle, msg.map.id);
      }
      syncMusicUi();
      updateHud();
      updateDeathRecapOverlay();
      if (!sailedFromTutorial) {
        showToast(`Entered ${msg.map.name}`, 'info');
      }
      break;
    }

    case 'state': {
      if (currentMap && msg.snapshot.zoneId && msg.snapshot.zoneId !== currentMap.id) {
        break;
      }
      const prevTradeId = activeTrade?.id ?? null;
      const mergedSelf: PlayerState =
        msg.selfDelta && selfPlayer && selfPlayer.id === msg.self.id
          ? {
              ...selfPlayer,
              ...msg.self
            }
          : msg.self;
      if (!mergedSelf.combatFeel) {
        mergedSelf.combatFeel = { ...combatFeelTuning };
      }
      const mergedSnapshot: ZoneSnapshot =
        msg.snapshotDelta && currentSnapshot && currentSnapshot.zoneId === msg.snapshot.zoneId
          ? {
              ...currentSnapshot,
              ...msg.snapshot
            }
          : {
              ...msg.snapshot,
              zoneName: msg.snapshot.zoneName ?? currentMap?.name ?? '',
              zoneSubtitle: msg.snapshot.zoneSubtitle ?? currentMap?.subtitle ?? '',
              isSafeZone: msg.snapshot.isSafeZone ?? currentMap?.isSafeZone ?? false,
              npcs: msg.snapshot.npcs ?? currentMap?.npcs ?? [],
              portals: msg.snapshot.portals ?? currentMap?.portals ?? [],
              resourceNodes: msg.snapshot.resourceNodes ?? currentSnapshot?.resourceNodes ?? currentMap?.resourceNodes ?? []
            };
      selfPlayer = mergedSelf;
      currentSnapshot = mergedSnapshot;
      if (msg.snapshot.portals && currentMap && currentMap.id === mergedSnapshot.zoneId) {
        currentMap.portals = msg.snapshot.portals;
      }
      if (msg.snapshot.resourceNodes && currentMap && currentMap.id === mergedSnapshot.zoneId) {
        currentMap.resourceNodes = msg.snapshot.resourceNodes;
      }
      if (msg.parties !== undefined) currentParties = msg.parties;
      if (msg.guild !== undefined) currentGuild = msg.guild;
      if (msg.guildDirectory !== undefined) currentGuildDirectory = msg.guildDirectory;
      if (msg.pendingPartyInvites !== undefined) pendingPartyInvites = msg.pendingPartyInvites;
      if (msg.pendingGuildInvites !== undefined) pendingGuildInvites = msg.pendingGuildInvites;
      if (msg.friends !== undefined) currentFriends = msg.friends;
      if (msg.pendingTradeInvites !== undefined) pendingTradeInvites = msg.pendingTradeInvites;
      if (msg.activeTrade !== undefined) activeTrade = msg.activeTrade;
      const nextTradeId = activeTrade?.id ?? null;
      enforceOpenNpcServiceProximity();
      if (actionPopoverPlayer && !mergedSnapshot.players.some((p) => p.id === actionPopoverPlayer?.id)) {
        hidePlayerActionPopover();
      }
      renderer.setEstimatedRttMs(network.getEstimatedRttMs());
      renderer.setServerAckMoveSeq(msg.ackMoveSeq, msg.ackMoveElapsedMs);
      renderer.setSnapshot(mergedSelf, mergedSnapshot);
      if (activeSignpostPortal && !mergedSnapshot.portals.some((p) => p.id === activeSignpostPortal?.id)) {
        hideSignpostPopover();
      }
      updateHud();
      if (!prevTradeId && nextTradeId) {
        hidePlayerActionPopover();
        openGameModal('trade');
      } else if (prevTradeId && !nextTradeId && openWindows.has('trade')) {
        closeGameWindow('trade', true);
      }
      refreshOpenModalIfChanged();
      break;
    }

    case 'player_inspect':
      inspectedPlayerSnapshot = msg.snapshot;
      openGameModal('inspect');
      break;

    case 'market_state':
      currentMarket = msg.market;
      if (openWindows.has('market')) renderGameWindow('market');
      if (openWindows.has('bank')) renderGameWindow('bank');
      break;

    case 'mail_inbox':
      currentPlayerMail = msg.inbox;
      if (selfPlayer) {
        selfPlayer.unreadPlayerMailCount = msg.inbox.filter((m) => !m.claimed).length;
      }
      if (openWindows.has('friends')) renderGameWindow('friends');
      updateHud();
      break;

    case 'hiscores_data':
      currentHiscores = msg.snapshot;
      if (openWindows.has('skills') && skillsTab === 'hiscores') renderGameWindow('skills');
      break;

    case 'raid_list_state':
      currentRaidLobbies = msg.lobbies;
      currentRaidWeekKey = msg.weekKey;
      currentRaidNextResetMs = msg.nextResetMs;
      if (openWindows.has('party')) renderGameWindow('party');
      break;

    case 'raid_lobby_state':
      activeRaidLobby = msg.lobby;
      currentRaidWeekKey = msg.weekKey;
      currentRaidNextResetMs = msg.nextResetMs;
      if (openWindows.has('party')) renderGameWindow('party');
      break;

    case 'effects':
      renderer.pushEffects(msg.events);
      recordCombatMeterEvents(msg.events);
      if (recordCombatLogEntries(msg.events) && openWindows.has('chat') && modalUiState.chatModalTab === 'combat') {
        renderGameWindow('chat');
      }
      for (const e of msg.events) {
        const spatial = selfPlayer
          ? { worldX: e.toX, worldY: e.toY, listenerX: selfPlayer.x, listenerY: selfPlayer.y }
          : undefined;
        const celSpec = classifyLevelUpCelebration(e);
        if (celSpec) {
          const isNearOrSelf =
            !selfPlayer || Math.hypot(e.toX - selfPlayer.x, e.toY - selfPlayer.y) <= 2.2;
          const celSpatial = isNearOrSelf ? undefined : spatial;
          if (isNearOrSelf || spatial) {
            switch (celSpec.sfxKind) {
              case 'job_advance':
                audio.playJobAdvance(celSpatial);
                break;
              case 'pq_clear':
                audio.playPqClear(celSpatial);
                break;
              case 'quest_complete':
                audio.playQuestComplete(celSpatial);
                break;
              case 'mythic_drop':
                if (isNearOrSelf) {
                  audio.playLootBeamChime('mythic');
                } else {
                  audio.playLevelUp('grand', celSpatial);
                }
                break;
              case 'skill_level_up':
                audio.playLevelUp('skill', celSpatial);
                break;
              default:
                audio.playLevelUp('grand', celSpatial);
                break;
            }
            if (isNearOrSelf) {
              hapticNotify(celSpec.tier === 'grand');
            }
          }
        } else if (e.kind === 'levelup') {
          audio.playLevelUp('skill', spatial);
          hapticNotify(true);
        } else if (e.kind === 'skillup') {
          if (e.color === '#a78bfa' && e.text?.startsWith('+')) {
            audio.playRuneAttune(spatial);
          } else {
            audio.playLoot(spatial);
          }
        } else if (e.kind === 'miss') {
          audio.playMiss(spatial);
        } else if (e.kind === 'crit') {
          audio.playHit(true, spatial);
          hapticTap(true);
        } else if (e.kind === 'damage') {
          if (e.text?.startsWith('GLANCE')) {
            audio.playGlance(spatial);
          } else {
            audio.playHit(false, spatial);
          }
        } else if (e.kind === 'block') {
          if (e.spellId && e.sourcePlayerId === selfPlayer?.id) {
            // Already played immediately in triggerSpell with mutator sound!
          } else if (e.spellId) {
            audio.playSpellCast(e.spellId, e.mutatorId, spatial);
          } else {
            audio.playShieldBlock(spatial);
          }
          hapticTap(false);
        } else if (e.kind === 'dodge') {
          if (!renderer.shouldSuppressServerMobilitySfx('dodge')) {
            audio.playDodgeRoll();
          }
        } else if (e.kind === 'blink') {
          if (!renderer.shouldSuppressServerMobilitySfx('blink')) {
            audio.playBlink();
          }
        } else if (e.kind === 'heal') {
          if (!(e.spellId && e.sourcePlayerId === selfPlayer?.id)) {
            audio.playHeal(spatial);
          }
        } else if (e.kind === 'slash' && e.spellId === 'basic_unarmed_punch') {
          audio.playPunch(e.comboStep ?? 1, spatial);
        } else if (
          (e.kind === 'aoe' || e.kind === 'slash') &&
          e.spellId &&
          (e.sourcePlayerId !== selfPlayer?.id || selfPlayer?.basicAttackId === e.spellId)
        ) {
          const isAlreadyPlayedMainSpell =
            e.sourcePlayerId === selfPlayer?.id &&
            selfPlayer?.basicAttackId === e.spellId &&
            renderer.shouldSuppressServerMainSpellSfx(e.spellId);
          if (!isAlreadyPlayedMainSpell) {
            audio.playSpellCast(e.spellId, e.mutatorId, spatial);
          }
        } else if (e.kind === 'loot' || e.kind === 'gold_pickup') {
          if (
            e.kind === 'loot' &&
            /BIRD'S NEST|CRACKED GEODE|UNCUT |MASTERWORK|✦/i.test(e.text ?? '')
          ) {
            audio.playGatherRareProc(spatial);
          } else {
            audio.playLoot(spatial);
          }
          if (e.kind === 'gold_pickup' && (!e.targetPlayerId || e.targetPlayerId === selfPlayer?.id)) {
            const glintEls = [
              document.getElementById('dock-inventory'),
              document.getElementById('dock-gold')
            ];
            for (const el of glintEls) {
              if (!el) continue;
              el.classList.remove('is-gold-glint');
              void el.offsetWidth;
              el.classList.add('is-gold-glint');
            }
          }
        } else if (e.kind === 'chop') {
          const txt = (e.text ?? '').toUpperCase();
          const isHeavy = txt.includes('CRIT') || txt.includes('2×');
          const isHerb =
            txt.includes('SNIP') ||
            txt.includes('CLIP') ||
            txt.includes('PLUCK') ||
            txt.includes('ROOT') ||
            txt.includes('TUG') ||
            txt.includes('STEM') ||
            txt.includes('RUSTLE');
          const isRune =
            txt.includes('SIPHON') ||
            txt.includes('DRAW') ||
            txt.includes('PULSE') ||
            txt.includes('SURGE') ||
            txt.includes('HUM') ||
            txt.includes('RESIST') ||
            txt.includes('STATIC');
          const isRockGlance =
            txt.includes('TINK') || txt.includes('HARD ROCK') || (txt.includes('GLANCE') && e.color === '#94a3b8');
          const isWoodGlance =
            txt.includes('THUD') ||
            txt.includes('KNOT') ||
            txt.includes('BARK') ||
            (txt.includes('GLANCE') && e.color !== '#94a3b8');
          if (isHerb) {
            audio.playHerbSnip(isHeavy, spatial);
          } else if (isRune) {
            audio.playRuneSiphon(isHeavy, spatial);
          } else if (isRockGlance || isWoodGlance) {
            audio.playGatherGlance(isRockGlance, spatial);
          } else {
            audio.playChop(isHeavy, spatial);
          }
        } else if (e.kind === 'splash') {
          audio.playSplash(spatial);
        } else if (e.kind === 'cook') {
          if (e.color === '#f472b6') {
            audio.playAnvilClang(spatial);
          } else if (e.color === '#4ade80') {
            audio.playAlchemyBrew(spatial);
          } else {
            audio.playCook(spatial);
          }
        } else if (e.kind === 'warning') {
          if (/INTERRUPTED/i.test(e.text ?? '')) {
            audio.playInterrupt(spatial);
            hapticNotify(true);
          } else if (/PHASE 2/i.test(e.text ?? '')) {
            audio.playBossPhase2();
            hapticNotify(true);
          } else {
            const isBossTelegraph =
              (e.radius !== undefined && e.radius >= 2.2) ||
              /boss|slam|enrage|meteor|nova|breath|cataclysm|phase/i.test(e.text ?? '');
            if (isBossTelegraph) {
              audio.playBossWarning(spatial);
              hapticNotify(true);
            } else {
              audio.playWarning(spatial);
              hapticNotify(false);
            }
          }
        }
      }
      break;

    case 'chat': {
      const canonicalSender = getCanonicalChatSender(msg.message);
      if (msg.message.channel !== 'system' && canonicalSender && isSenderBlockedLocally(canonicalSender)) {
        break;
      }
      if (msg.message.channel === 'system' && msg.message.sender === 'World Boss') {
        if (/WORLD BOSS SPAWNED/i.test(msg.message.text)) {
          audio.playBossSpawnHerald();
        } else if (/was defeated in/i.test(msg.message.text)) {
          audio.playBossVictory();
        }
      }
      chatLog.push(msg.message);
      if (chatLog.length > 100) chatLog.shift();
      if (hudChatCollapsed) {
        hudChatUnread = Math.min(99, hudChatUnread + 1);
      }
      renderer.pushChatBubble(msg.message);
      renderHudChatBox(true);
      if (openWindows.has('chat')) renderGameWindow('chat');
      break;
    }

    case 'player_emote':
      renderer.pushEmote(msg.playerId, msg.emoteId);
      break;

    case 'upgrade_result':
      lastUpgradeResult = msg.result;
      audio.playUpgrade(msg.result.success);
      hapticNotify(msg.result.success);
      showToast(msg.result.message, msg.result.success ? 'success' : 'warning');
      if (openWindows.has('forge')) renderGameWindow('forge');
      break;

    case 'scroll_result':
      lastScrollResult = msg.result;
      audio.playUpgrade(msg.result.success);
      hapticNotify(msg.result.success);
      if (openWindows.has('forge')) renderGameWindow('forge');
      break;

    case 'npc_open':
      if (msg.firstMeetingDialogue && selfPlayer) {
        if (rpgDialogueBar.isOpenForNpc(msg.npc.id)) break;
        activeDialogue = msg.firstMeetingDialogue;
        pendingFirstMeetingServiceNpc = msg.npc;
        cancelAutoApproach(true);
        joystick.releaseStick();
        releaseAllAttackInputs(true);
        audio.setFloatingActive(false);
        if (openWindows.size > 0) closeGameModal();
        rpgDialogueBar.open(msg.firstMeetingDialogue, selfPlayer);
        renderer.setActiveDialogueSpeaker(rpgDialogueBar.getActiveWorldSpeaker());
      } else {
        openNpcServiceModal(msg.npc);
      }
      break;

    case 'npc_dialogue':
      if (rpgDialogueBar.isOpenForNpc(msg.payload.npc.id)) break;
      activeDialogue = msg.payload;
      pendingFirstMeetingServiceNpc = null;
      if (selfPlayer) {
        cancelAutoApproach(true);
        joystick.releaseStick();
        releaseAllAttackInputs(true);
        audio.setFloatingActive(false);
        if (openWindows.size > 0) closeGameModal();
        rpgDialogueBar.open(msg.payload, selfPlayer);
        renderer.setActiveDialogueSpeaker(rpgDialogueBar.getActiveWorldSpeaker());
      } else {
        openGameModal('dialogue');
      }
      break;

    case 'quest_complete':
      questCompleteEvent = msg.event;
      audio.playQuestComplete();
      hapticNotify(true);
      openGameModal('quest_complete');
      break;

    case 'fishing_start': {
      if (openWindows.size > 0) closeGameModal();
      activeToolSwapPrompt = null;
      updateToolSwapPill();
      const fishNode =
        renderer.snapshot?.resourceNodes?.find((n) => n.id === msg.session.nodeId) ??
        renderer.map?.resourceNodes?.find((n) => n.id === msg.session.nodeId);
      const targetPos = fishNode
        ? { x: fishNode.x, y: fishNode.y }
        : typeof selfPlayer?.skillTargetX === 'number' && typeof selfPlayer?.skillTargetY === 'number'
          ? { x: selfPlayer.skillTargetX, y: selfPlayer.skillTargetY }
          : undefined;
      skillingUi.startFishing(msg.session, targetPos, {
        used: selfPlayer?.inventory.length ?? 0,
        max: MAX_INVENTORY_SIZE
      });
      const fishMastery =
        msg.session.masteryBand && msg.session.masteryLabel
          ? {
              band: msg.session.masteryBand,
              label: msg.session.masteryLabel,
              successPct: msg.session.catchChancePct ?? 100
            }
          : null;
      skillingUi.beginHaulSession('fishing', 'gather', selfPlayer, fishMastery);
      showActiveSkillingBar('fishing');
      break;
    }

    case 'fishing_end':
      skillingUi.endFishing(msg.reason, msg.fishName, msg.xp, {
        bagFull: msg.bagFull,
        bagUsed: msg.bagUsed,
        bagMax: msg.bagMax,
        spotMoved: msg.spotMoved
      });
      if (msg.reason === 'canceled' || msg.reason === 'moved' || msg.spotMoved) {
        skillingUi.scheduleHaulAutoHide(2600);
      }
      scheduleSkillingBarAutoHide();
      break;

    case 'woodcut_state':
      if (msg.session) {
        activeToolSwapPrompt = null;
        updateToolSwapPill();
      }
      skillingUi.setWoodcutState(msg.session);
      if (msg.session) {
        const gatherSkill = msg.session.mode ?? 'woodcutting';
        const gatherMastery =
          msg.session.masteryBand && msg.session.masteryLabel
            ? {
                band: msg.session.masteryBand,
                label: msg.session.masteryLabel,
                successPct: msg.session.cleanHitPct ?? 100
              }
            : null;
        skillingUi.beginHaulSession(gatherSkill, 'gather', selfPlayer, gatherMastery);
        showActiveSkillingBar(gatherSkill);
      } else {
        skillingUi.scheduleHaulAutoHide();
        scheduleSkillingBarAutoHide();
      }
      break;

    case 'skill_haul': {
      skillingUi.recordHaul(msg.haul, selfPlayer);
      const destTag =
        (msg.haul.storedInBag ?? 0) > 0 && msg.haul.pouchKind
          ? 'bag'
          : (msg.haul.storedInPouch ?? 0) > 0
            ? 'pouch'
            : undefined;
      renderer.pushSkillingItemPop({
        templateId: msg.haul.templateId,
        itemName: msg.haul.itemName,
        rarity: msg.haul.rarity,
        quantity: msg.haul.quantity,
        burntQuantity: msg.haul.burntQuantity,
        destTag
      });
      showActiveSkillingBar(msg.haul.skill);
      break;
    }

    case 'cooking_open':
      cookingCampfireName = msg.campfireName;
      cookingStationTier = msg.stationTier ?? 2;
      modalUiState.cookingAutoFocusPending = true;
      openGameModal('cooking');
      break;

    case 'smithing_open':
      smithingAnvilName = msg.anvilName;
      smithingStationRole = msg.stationRole ?? 'anvil';
      smithingStationTier = msg.stationTier ?? 2;
      smithingStationNodeId = msg.stationNodeId ?? '';
      modalUiState.smithingAutoFocusPending = true;
      modalUiState.smithingSlotFilter = 'all';
      openGameModal('smithing');
      break;

    case 'herblore_open':
      herbloreCauldronName = msg.cauldronName;
      modalUiState.herbloreAutoFocusPending = true;
      openGameModal('herblore');
      break;

    case 'runecrafting_open':
      runecraftingAltarName = msg.altarName;
      modalUiState.runecraftingAutoFocusPending = true;
      openGameModal('runecrafting');
      break;

    case 'fletching_open':
      fletchingBenchName = msg.benchName;
      modalUiState.fletchingAutoFocusPending = true;
      openGameModal('fletching');
      break;

    case 'crafting_open':
      craftingBenchName = msg.benchName;
      modalUiState.craftingAutoFocusPending = true;
      openGameModal('crafting');
      break;

    case 'farming_open':
      farmingPlotId = msg.plotId;
      farmingPlotName = msg.plotName;
      openGameModal('farming');
      break;

    case 'ranching_open':
      ranchPenId = msg.penId;
      ranchPenName = msg.penName;
      openGameModal('ranching');
      break;

    case 'tool_swap_prompt':
      activeToolSwapPrompt = {
        nodeId: msg.nodeId,
        nodeName: msg.nodeName,
        skillLabel: msg.skillLabel,
        actionLabel: msg.actionLabel,
        toolItemId: msg.toolItemId,
        toolTemplateId: msg.toolTemplateId,
        toolName: msg.toolName,
        expiresAt: Date.now() + 9500
      };
      updateToolSwapPill();
      break;

    case 'duel_invite':
      pendingDuelInvite = {
        requesterId: msg.requesterId,
        requesterName: msg.requesterName,
        requesterLevel: msg.requesterLevel,
        requesterClassId: msg.requesterClassId,
        rules: msg.rules
      };
      audio.playReadyCheckChime();
      updateDuelBanner();
      break;

    case 'duel_state':
      pendingDuelInvite = null;
      if (msg.active) {
        activeDuelHud = {
          opponentName: msg.opponentName ?? 'Opponent',
          phase: msg.phase ?? 'countdown',
          countdownSec: msg.countdownSec ?? 0,
          rules: msg.rules
        };
      } else {
        activeDuelHud = null;
      }
      updateDuelBanner();
      break;

    case 'friend_online':
      audio.playReadyCheckChime();
      showToast(
        `${msg.friendName} (Lv.${msg.level}) came online in ${msg.zoneName}!`,
        'info'
      );
      break;

    case 'market_sale_alert':
      lastMarketSaleSummary =
        msg.netGold > 0
          ? `${msg.itemName} sold (+${msg.netGold}g ready to claim)`
          : `${msg.itemName} ready in Grand Exchange Mailbox`;
      if (selfPlayer) {
        selfPlayer.unreadMarketMailCount = msg.unreadCount;
      }
      audio.playLoot();
      updateHud();
      break;

    case 'toast':
      if (msg.tone === 'warning' && msg.text.startsWith('Cannot equip ')) {
        const colonIdx = msg.text.indexOf(':');
        const detail = colonIdx >= 0 ? msg.text.slice(colonIdx + 1).trim() : msg.text;
        showEquipErrorPopup(null, [detail]);
      } else {
        if (/^Trade complete with /i.test(msg.text)) {
          audio.playTradeComplete();
        }
        showToast(msg.text, msg.tone);
      }
      break;

    case 'pong':
      renderer.setEstimatedRttMs(network.getEstimatedRttMs());
      break;

    case 'error':
      showToast(msg.message, 'danger');
      break;
  }
});

// Tap-once vs Hold-to-Keep-Attacking & Right-Stick Analog Attack Aim state
let attackBtnPointerId: number | null = null;
let attackStickOriginX = 0;
let attackStickOriginY = 0;
let attackAimActive = false;
let lastAttackAimNetAt = 0;
let lastSentAttackAimX = 0;
let lastSentAttackAimY = 0;
let spaceAttackHeld = false;
let canvasMonsterHeld = false;
let lastAutoHoldTargetId: string | null = null;

function isAttackButtonHeld(): boolean {
  return attackBtnPointerId !== null || spaceAttackHeld;
}

function isAnyAttackInputHeld(): boolean {
  return attackBtnPointerId !== null || spaceAttackHeld || canvasMonsterHeld;
}

interface ActiveAbilityAim {
  pointerId: number;
  spellId: string;
  btn: HTMLButtonElement;
  knob: HTMLSpanElement;
  originX: number;
  originY: number;
  hasDraggedOut: boolean;
  canceling: boolean;
  aimX: number;
  aimY: number;
  distanceRatio: number;
}
let activeAbilityAim: ActiveAbilityAim | null = null;

function cancelActiveAbilityAim(): void {
  if (!activeAbilityAim) return;
  const { btn, knob } = activeAbilityAim;
  activeAbilityAim = null;
  btn.classList.remove('is-holding', 'is-aiming', 'is-canceling');
  knob.style.transform = '';
  renderer.clearSpellAimPreview();
}

function resetAttackStickVisual(): void {
  attackAimActive = false;
  btnAutoAttack.classList.remove('is-aiming');
  attackStickKnob.style.transform = '';
  renderer.clearAttackAim();
  if (!activeAbilityAim) {
    renderer.clearSpellAimPreview();
  }
}

function releaseAllAttackInputs(notifyServer = true): void {
  const wasHeld = isAnyAttackInputHeld() || attackAimActive;
  attackBtnPointerId = null;
  spaceAttackHeld = false;
  canvasMonsterHeld = false;
  lastAutoHoldTargetId = null;
  btnAutoAttack.classList.remove('is-pressed');
  resetAttackStickVisual();
  cancelActiveAbilityAim();
  if (notifyServer && wasHeld) {
    network.send({ type: 'attack_release' });
  }
}

// Brawl Stars-style Dynamic Analog Stick (bottom-left corner) + Click/Hold-to-Attack & Tap-to-Approach
const joystick = new DynamicJoystick({
  canvas,
  baseEl: joystickBase,
  knobEl: joystickKnob,
  hintEl: joystickHint,
  isBlocked: () => hasBlockingModal() || !selfPlayer || Boolean(selfPlayer.deathRecap),
  pickEntity: (clientX, clientY) => renderer.pickAtScreen(clientX, clientY),
  onStickActivate: () => {
    cancelAutoApproach(false);
    hapticTap(false);
  },
  onStickInput: ({ vx, vy }) => {
    if (Math.abs(vx) > 0.01 || Math.abs(vy) > 0.01) {
      cancelAutoApproach(false);
    }
    if (Math.hypot(vx, vy) > 0.12 && skillingUi.isFishingActive()) {
      skillingUi.cancelFishing();
    }
    renderer.setLocalStick(vx, vy);
  },
  onStickNetwork: ({ vx, vy }) => {
    sendMoveStick(vx, vy);
  },
  onMonsterPressStart: (monster) => {
    cancelAutoApproach(true);
    if (skillingUi.isFishingActive()) skillingUi.cancelFishing();
    hapticTap(true);
    canvasMonsterHeld = true;
    renderer.facePoint(monster.x, monster.y);
    tryPredictAttackAgainstMonster(monster);
    network.send({ type: 'target', monsterId: monster.id, hold: true });
  },
  onMonsterPressEnd: () => {
    if (!canvasMonsterHeld) return;
    canvasMonsterHeld = false;
    if (!isAnyAttackInputHeld()) {
      network.send({ type: 'attack_release' });
    }
  },
  onMonsterTapOnce: (monster) => {
    cancelAutoApproach(true);
    if (skillingUi.isFishingActive()) skillingUi.cancelFishing();
    hapticTap(true);
    renderer.facePoint(monster.x, monster.y);
    tryPredictAttackAgainstMonster(monster);
    network.send({ type: 'target', monsterId: monster.id, hold: false });
  },
  onEntityTap: (hit) => {
    hapticTap(hit.kind === 'monster');
    if (hit.kind !== 'player') hidePlayerActionPopover();
    if (hit.kind !== 'signpost') hideSignpostPopover();
    switch (hit.kind) {
      case 'minimap':
        if (openWindows.has('world_map')) {
          closeGameWindow('world_map');
        } else {
          if (selfPlayer) focusWorldMapCurrentZone(selfPlayer.zoneId);
          openGameModal('world_map');
        }
        break;
      case 'monster':
        cancelAutoApproach(true);
        renderer.facePoint(hit.monster.x, hit.monster.y);
        network.send({ type: 'target', monsterId: hit.monster.id, hold: false });
        break;
      case 'npc':
        if (
          selfPlayer &&
          Math.hypot(selfPlayer.x - hit.npc.x, selfPlayer.y - hit.npc.y) > 2.35 &&
          startAutoApproach(hit.npc.x, hit.npc.y, 2.2, () => {
            network.send({ type: 'interact_npc', npcId: hit.npc.id });
          })
        ) {
          break;
        }
        network.send({ type: 'interact_npc', npcId: hit.npc.id });
        break;
      case 'pet':
        renderer.triggerPetHeart(hit.ownerId, hit.petId);
        audio.playPetChime();
        break;
      case 'player':
        showPlayerActionPopover(hit.player);
        break;
      case 'obelisk':
        if (
          selfPlayer &&
          hit.obelisk.kind !== 'arbiter' &&
          Math.hypot(selfPlayer.x - hit.obelisk.x, selfPlayer.y - hit.obelisk.y) > 2.1 &&
          startAutoApproach(hit.obelisk.x, hit.obelisk.y, 1.9, () => {
            network.send({ type: 'interact_obelisk', obeliskId: hit.obelisk.id });
          })
        ) {
          break;
        }
        network.send({ type: 'interact_obelisk', obeliskId: hit.obelisk.id });
        break;
      case 'shrine':
        if (
          selfPlayer &&
          Math.hypot(selfPlayer.x - hit.shrine.x, selfPlayer.y - hit.shrine.y) > 2.1 &&
          startAutoApproach(hit.shrine.x, hit.shrine.y, 1.9, () => {
            network.send({ type: 'interact_shrine', shrineId: hit.shrine.id });
          })
        ) {
          break;
        }
        network.send({ type: 'interact_shrine', shrineId: hit.shrine.id });
        break;
      case 'quest_prop':
        if (
          selfPlayer &&
          Math.hypot(selfPlayer.x - hit.prop.x, selfPlayer.y - hit.prop.y) > 2.3 &&
          startAutoApproach(hit.prop.x, hit.prop.y, 1.95, () => {
            network.send({ type: 'interact_quest_prop', propId: hit.prop.id });
          })
        ) {
          break;
        }
        network.send({ type: 'interact_quest_prop', propId: hit.prop.id });
        break;
      case 'pq_chest':
        if (
          selfPlayer &&
          Math.hypot(selfPlayer.x - hit.chest.x, selfPlayer.y - hit.chest.y) > 2.1 &&
          startAutoApproach(hit.chest.x, hit.chest.y, 1.85, () => {
            network.send({ type: 'pq_open_chest', chestId: hit.chest.id });
          })
        ) {
          break;
        }
        network.send({ type: 'pq_open_chest', chestId: hit.chest.id });
        break;
      case 'node':
        interactWithResourceNode(hit.node);
        break;
      case 'signpost':
        showSignpostPopover(hit.portal);
        break;
      case 'portal':
        network.send({ type: 'use_portal', portalId: hit.portal.id });
        break;
      case 'loot':
        if (
          selfPlayer &&
          Math.hypot(selfPlayer.x - hit.loot.x, selfPlayer.y - hit.loot.y) > 2.1 &&
          startAutoApproach(hit.loot.x, hit.loot.y, 1.8, () => {
            network.send({ type: 'pickup_loot', lootId: hit.loot.id });
          })
        ) {
          break;
        }
        network.send({ type: 'pickup_loot', lootId: hit.loot.id });
        break;
    }
  },
  onGroundTap: (tile) => {
    if (activeSignpostPortal) {
      hideSignpostPopover();
      return true;
    }
    if (actionPopoverPlayer) {
      hidePlayerActionPopover();
      return true;
    }
    if (tapGroundToWalk && tile && currentMap && isTileWalkable(currentMap, tile.x, tile.y)) {
      if (startAutoApproach(tile.x, tile.y, 0.25)) {
        return true;
      }
    }
    if (selfPlayer?.targetId) {
      network.send({ type: 'target', monsterId: null });
      return true;
    }
    return false;
  }
});
joystick.setLeftHanded(leftHandedHud);

function startWhisperTo(targetName: string): void {
  const clean = targetName.trim();
  if (!clean) return;
  chatPrefillText = clean.includes(' ') ? `/w "${clean}" ` : `/w ${clean} `;
  openGameModal('chat');
}

let signpostPopW = 248;
let signpostPopH = 104;
let signpostPopPlacement: 'above' | 'below' = 'above';
let signpostLastX = Number.NaN;
let signpostLastY = Number.NaN;

function hideSignpostPopover(): void {
  activeSignpostPortal = null;
  signpostLastX = Number.NaN;
  signpostLastY = Number.NaN;
  renderer.setSelectedSignpostPortalId(null);
  if (signpostPopover) {
    signpostPopover.hidden = true;
    signpostPopover.innerHTML = '';
  }
}

function measureSignpostPopoverSize(): void {
  if (!signpostPopover || signpostPopover.hidden) return;
  signpostPopW = signpostPopover.offsetWidth || 248;
  signpostPopH = signpostPopover.offsetHeight || 104;
}

function positionSignpostPopover(force = false): void {
  if (!activeSignpostPortal || !signpostPopover || signpostPopover.hidden) return;
  const pt = renderer.getSignpostScreenPos(activeSignpostPortal.id);
  const viewW = window.innerWidth;
  const viewH = window.innerHeight;
  if (!pt || pt.x < -36 || pt.x > viewW + 36 || pt.y < -36 || pt.y > viewH + 36) {
    hideSignpostPopover();
    return;
  }
  const margin = 12;
  const left = Math.max(margin, Math.min(viewW - signpostPopW - margin, pt.x - signpostPopW * 0.5));
  const aboveTop = pt.y - signpostPopH - 12;
  const belowTop = pt.y + 42;
  // Use a 20px hysteresis band so walking near the top HUD bar never flickers above <-> below
  if (signpostPopPlacement === 'above') {
    if (aboveTop < 56 && belowTop + signpostPopH <= viewH - 12) {
      signpostPopPlacement = 'below';
    }
  } else if (aboveTop >= 76) {
    signpostPopPlacement = 'above';
  }
  const rawTop = signpostPopPlacement === 'above' ? aboveTop : belowTop;
  const top = Math.max(58, Math.min(viewH - signpostPopH - 16, rawTop));

  if (!force && Math.abs(left - signpostLastX) < 0.05 && Math.abs(top - signpostLastY) < 0.05) {
    return;
  }
  signpostLastX = left;
  signpostLastY = top;
  signpostPopover.style.transform = `translate3d(${left.toFixed(2)}px, ${top.toFixed(2)}px, 0)`;
}

renderer.setOnFrameRendered(() => {
  if (activeSignpostPortal) {
    positionSignpostPopover(false);
  }
  renderer.setActiveDialogueSpeaker(rpgDialogueBar.getActiveWorldSpeaker());
});

window.addEventListener('resize', () => {
  if (activeSignpostPortal && signpostPopover && !signpostPopover.hidden) {
    measureSignpostPopoverSize();
    positionSignpostPopover(true);
  }
});

function showSignpostPopover(portal: PortalState): void {
  if (!signpostPopover) return;
  if (activeSignpostPortal?.id === portal.id) {
    hideSignpostPopover();
    return;
  }
  hidePlayerActionPopover();
  activeSignpostPortal = portal;
  renderer.setSelectedSignpostPortalId(portal.id);

  if (portal.style === 'door') {
    const BUILDING_SIGN_META: Record<
      string,
      {
        theme: string;
        accent: string;
        icon: PixelIconKey;
        kicker: string;
        service: string;
        desc: string;
      }
    > = {
      valenhold_bank: {
        theme: 'bank',
        accent: '#f5c542',
        icon: 'npc_banker',
        kicker: 'Royal Treasury',
        service: 'Vault Storage',
        desc: 'Store items & gold safely across adventures inside the Royal Vault.'
      },
      valenhold_forge: {
        theme: 'forge',
        accent: '#fb923c',
        icon: 'npc_blacksmith',
        kicker: 'Blacksmith & Forge',
        service: 'Upgrades & Crafting',
        desc: 'Upgrade gear, smelt bars, and craft weapons at the anvil.'
      },
      valenhold_hall: {
        theme: 'wood',
        accent: '#fde68a',
        icon: 'npc_pq_guide',
        kicker: 'Guild & Quests',
        service: 'Bounties & Slayer',
        desc: 'Meet guild officers, Slayer trainers, and Party Quest guides.'
      },
      valenhold_sanctuary: {
        theme: 'sanctuary',
        accent: '#6ee787',
        icon: 'npc_healer',
        kicker: 'Healer & Alchemy',
        service: 'Healing & Potions',
        desc: 'Restore your health and brew restorative elixirs & herbs.'
      },
      valenhold_wizard_tower: {
        theme: 'starlight',
        accent: '#a78bfa',
        icon: 'sparkle',
        kicker: 'Wizard Job Hall',
        service: 'Arcane Mastery',
        desc: 'Consult Archmage Selene for 1st & 2nd Job Wizard advancement.'
      },
      valenhold_pet_sanctuary: {
        theme: 'pets',
        accent: '#86efac',
        icon: 'npc_pet_keeper',
        kicker: 'Companion Care',
        service: 'Follower Pets',
        desc: 'Adopt, rename, and care for loyal companion pets.'
      },
      mirrorlake_boathouse: {
        theme: 'water',
        accent: '#7dd3fc',
        icon: 'node_fish',
        kicker: 'Lakeside Tackle Cabin',
        service: 'Dockhand Finn & Gear',
        desc: "Old Barnaby's weathered tackle shed, spare casting rods, and lakeside specimen bench."
      },
      valenhold_shop: {
        theme: 'wood',
        accent: '#fbbf24',
        icon: 'npc_merchant',
        kicker: 'General Goods',
        service: 'Potions & Tools',
        desc: 'Buy potions, gathering tools, and sell extra adventure loot.'
      },
      valenhold_salon: {
        theme: 'salon',
        accent: '#f472b6',
        icon: 'npc_stylist',
        kicker: 'Wardrobe & Style',
        service: 'Appearances',
        desc: 'Customize your hairstyle, cosmetics, and royal outfits.'
      },
      valenhold_library: {
        theme: 'library',
        accent: '#7dd3fc',
        icon: 'npc_librarian',
        kicker: 'Archives & Lore',
        service: 'Bestiary & Drops',
        desc: 'Inspect monster codex entries, drop rates, and realm lore.'
      },
      valenhold_knight_fortress: {
        theme: 'fortress',
        accent: '#f87171',
        icon: 'shield',
        kicker: 'Knight Job Hall',
        service: 'Martial Mastery',
        desc: 'Train with Sir Aldric for 1st & 2nd Job Knight advancement.'
      },
      valenhold_archery_tower: {
        theme: 'archery',
        accent: '#4ade80',
        icon: 'target',
        kicker: 'Bowman Job Hall',
        service: 'Ranger Mastery',
        desc: 'Train with Ranger Lyra for 1st & 2nd Job Bowman advancement.'
      }
    };

    const meta = BUILDING_SIGN_META[portal.targetZoneId] ?? {
      theme: 'wood',
      accent: '#facc15',
      icon: 'door_enter' as PixelIconKey,
      kicker: 'Town Building',
      service: 'Interior',
      desc: 'Step through the doorway to explore inside.'
    };
    const interiorMeta = ZONE_METADATA[portal.targetZoneId];
    const buildingName = interiorMeta?.name ?? portal.label;
    const npcNames = (interiorMeta?.npcs ?? []).map((n) => n.name).slice(0, 3);
    const residentsLine = npcNames.length > 0 ? `Inside: ${npcNames.join(', ')}` : '';

    signpostPopover.dataset.signTheme = meta.theme;
    signpostPopover.style.setProperty('--sign-accent', meta.accent);
    signpostPopover.innerHTML = `
      <div class="signpost-pop-head">
        <div class="signpost-pop-title-col">
          <span class="signpost-pop-kicker">${pixelIconHtml(meta.icon, 'px-icon-xs')} ${escapeHudHtml(meta.kicker)}</span>
          <strong class="signpost-pop-name">${escapeHudHtml(buildingName)}</strong>
        </div>
        <button type="button" class="signpost-pop-close" data-signpost-close="1" aria-label="Close">✕</button>
      </div>
      <div class="signpost-pop-badges">
        <span class="signpost-level-pill">${pixelIconHtml('door_enter', 'px-icon-xs')} ${escapeHudHtml(meta.service)}</span>
        <span class="signpost-kind-pill">Walk In</span>
      </div>
      <div class="signpost-pop-sub">${escapeHudHtml(meta.desc)}</div>
      ${residentsLine ? `<div class="signpost-pop-sub" style="opacity:0.86;">${escapeHudHtml(residentsLine)}</div>` : ''}
    `;
    signpostPopover.hidden = false;
    signpostPopover.style.zIndex = String(++topWindowZ);
    measureSignpostPopoverSize();
    const initialPt = renderer.getSignpostScreenPos(portal.id);
    signpostPopPlacement = initialPt && initialPt.y - signpostPopH - 12 < 64 ? 'below' : 'above';
    positionSignpostPopover(true);
    return;
  }

  const zoneDef = WORLD_MAP_ZONE_MAP[portal.targetZoneId];
  const isQuestLocked = Boolean(
    portal.requiredQuestUnlock && selfPlayer && !hasQuestUnlock(selfPlayer, portal.requiredQuestUnlock)
  );
  const accent = isQuestLocked ? '#f59e0b' : (zoneDef?.accentColor ?? '#facc15');
  const zoneName = zoneDef?.name ?? portal.label;
  const dir = portal.edge ?? 'east';
  const dirLabel =
    dir === 'east'
      ? 'East Path →'
      : dir === 'west'
        ? '← West Path'
        : dir === 'north'
          ? '↑ North Path'
          : '↓ South Path';

  let levelBadgeHtml = 'All Levels';
  let kindBadge = '';
  if (zoneDef) {
    if (zoneDef.kind === 'combat') {
      const range = zoneDef.levelLabel.replace(/^Combat\s+/i, '');
      levelBadgeHtml = `${pixelIconHtml('sword_cross', 'px-icon-xs')} Est. ${escapeHudHtml(range)}`;
      kindBadge = 'Combat Zone';
    } else if (zoneDef.kind === 'town') {
      levelBadgeHtml = `${pixelIconHtml('shield', 'px-icon-xs')} Safe • All Levels`;
      kindBadge = 'Safe Capital';
    } else {
      levelBadgeHtml = `${pixelIconHtml('sparkle', 'px-icon-xs')} ${escapeHudHtml(zoneDef.levelLabel)}`;
      kindBadge = 'Safe Zone';
    }
  } else {
    const lvMatch = portal.label.match(/Lv\.?\s*[\d–-]+/i);
    levelBadgeHtml = lvMatch
      ? `${pixelIconHtml('sword_cross', 'px-icon-xs')} Est. ${escapeHudHtml(lvMatch[0])}`
      : 'Zone Transition';
  }

  const subtitle = zoneDef?.subtitle ?? '';
  const lockHtml =
    isQuestLocked && portal.lockedHint
      ? `<div class="signpost-pop-lock">${pixelIconHtml('lock', 'px-icon-xs')} ${escapeHudHtml(portal.lockedHint)}</div>`
      : '';
  const signTheme: SignpostTheme = currentMap ? getZoneSignpostTheme(currentMap) : 'wood';
  const themeIconKey: Record<SignpostTheme, PixelIconKey> = {
    wood: 'signpost',
    driftwood: 'biome_anchor',
    bone: 'biome_skull',
    ice: 'biome_ice',
    stone: 'node_pickaxe',
    sandstone: 'biome_desert',
    starlight: 'sparkle',
    obsidian: 'biome_volcano'
  };

  signpostPopover.dataset.signTheme = signTheme;
  signpostPopover.style.setProperty('--sign-accent', accent);
  signpostPopover.innerHTML = `
    <div class="signpost-pop-head">
      <div class="signpost-pop-title-col">
        <span class="signpost-pop-kicker">${pixelIconHtml(themeIconKey[signTheme], 'px-icon-xs')} ${escapeHudHtml(dirLabel)}</span>
        <strong class="signpost-pop-name">${escapeHudHtml(zoneName)}</strong>
      </div>
      <button type="button" class="signpost-pop-close" data-signpost-close="1" aria-label="Close">✕</button>
    </div>
    <div class="signpost-pop-badges">
      <span class="signpost-level-pill">${levelBadgeHtml}</span>
      ${kindBadge ? `<span class="signpost-kind-pill">${escapeHudHtml(kindBadge)}</span>` : ''}
    </div>
    ${subtitle ? `<div class="signpost-pop-sub">${escapeHudHtml(subtitle)}</div>` : ''}
    ${lockHtml}
  `;
  signpostPopover.hidden = false;
  signpostPopover.style.zIndex = String(++topWindowZ);
  measureSignpostPopoverSize();
  const initialPt = renderer.getSignpostScreenPos(portal.id);
  signpostPopPlacement = initialPt && initialPt.y - signpostPopH - 12 < 64 ? 'below' : 'above';
  positionSignpostPopover(true);
}

signpostPopover?.addEventListener('click', (ev) => {
  const btn = (ev.target as HTMLElement | null)?.closest<HTMLButtonElement>('button');
  if (!btn) return;
  if (btn.dataset.signpostClose) {
    hapticTap(false);
    hideSignpostPopover();
  }
});

function hidePlayerActionPopover(): void {
  actionPopoverPlayer = null;
  if (playerActionPopover) {
    playerActionPopover.hidden = true;
    playerActionPopover.innerHTML = '';
  }
}

function showPlayerActionPopover(target: PublicPlayer): void {
  hideSignpostPopover();
  actionPopoverPlayer = target;
  const cls = CLASS_DEFS[target.classId];
  const sub = target.subClass ? SUBCLASS_DEFS[target.subClass] : null;
  const third = target.thirdJob ? THIRD_JOB_DEFS[target.thirdJob] : null;
  const popoverJobColor = third ? third.color : sub ? sub.color : (target.jobTier ?? 0) === 0 ? '#d6cbb5' : cls.accentColor;
  const isFriend = currentFriends.some((f) => f.name.toLowerCase() === target.name.toLowerCase());
  const guildTag = target.guildTag
    ? `<span class="popover-guild-tag" style="color:${escapeHudHtml(target.guildColor ?? '#f5c85c')}">[${escapeHudHtml(target.guildTag)}]</span> `
    : '';
  const modIcon = target.isModerator
    ? `<span class="mod-name-badge" title="Lutik Moderator">${pixelIconHtml('mod_badge', 'px-icon-xs')}</span>`
    : '';
  const modPill = target.isModerator ? ' <span class="mod-pill" title="Lutik Moderator">MOD</span>' : '';
  playerActionPopover.innerHTML = `
    <div class="player-popover-head">
      <div class="player-popover-identity">
        <div class="player-popover-name">${modIcon}${guildTag}<strong>${escapeHudHtml(target.name)}</strong>${modPill} <span class="lvl-tag">Lv.${target.level}</span></div>
        <div class="player-popover-class" style="color:${popoverJobColor}">${third ? `${escapeHudHtml(third.crestGlyph)} ` : ''}${escapeHudHtml(getPlayerJobDisplayName(target))}</div>
      </div>
      <button type="button" class="window-x-btn" data-popover-close="1" aria-label="Close">✕</button>
    </div>
    <div class="player-popover-actions">
      <button type="button" class="btn-secondary btn-xs" data-popover-action="inspect">Inspect</button>
      <button type="button" class="btn-primary btn-xs" data-popover-action="trade">Trade</button>
      <button type="button" class="btn-secondary btn-xs" data-popover-action="whisper">Whisper</button>
      <button type="button" class="btn-secondary btn-xs" data-popover-action="friend">${isFriend ? '✓ Friend' : '+Friend'}</button>
      <button type="button" class="btn-secondary btn-xs" data-popover-action="party">Party</button>
      <button type="button" class="btn-secondary btn-xs btn-popover-danger" data-popover-action="block">Block</button>
      <button type="button" class="btn-secondary btn-xs btn-popover-danger" data-popover-action="report">Report</button>
    </div>
  `;
  playerActionPopover.hidden = false;
  playerActionPopover.style.zIndex = String(++topWindowZ);
}

playerActionPopover?.addEventListener('click', (ev) => {
  const btn = (ev.target as HTMLElement | null)?.closest<HTMLButtonElement>('button');
  if (!btn) return;
  if (btn.dataset.popoverClose) {
    hidePlayerActionPopover();
    return;
  }
  const target = actionPopoverPlayer;
  if (!target) return;
  const action = btn.dataset.popoverAction;
  hapticTap(false);
  if (action === 'inspect') {
    network.send({ type: 'inspect_player', targetId: target.id });
    hidePlayerActionPopover();
  } else if (action === 'trade') {
    network.send({ type: 'trade_request', targetPlayerId: target.id });
    hidePlayerActionPopover();
  } else if (action === 'whisper') {
    const name = target.name;
    hidePlayerActionPopover();
    startWhisperTo(name);
  } else if (action === 'friend') {
    const isFriend = currentFriends.some((f) => f.name.toLowerCase() === target.name.toLowerCase());
    network.send({ type: isFriend ? 'friend_remove' : 'friend_add', targetName: target.name });
    hidePlayerActionPopover();
  } else if (action === 'party') {
    network.send({ type: 'party_invite', targetName: target.name });
    hidePlayerActionPopover();
  } else if (action === 'block') {
    const name = target.name;
    hidePlayerActionPopover();
    blockPlayerAndPurge(name);
  } else if (action === 'report') {
    const name = target.name;
    hidePlayerActionPopover();
    openPlayerReportModal(name);
  }
});

// Smooth continuous WASD / Arrow keyboard movement + spell/potion hotkeys for desktop & iPad Magic Keyboard
const heldMoveKeys = new Set<string>();
const MOVE_KEY_MAP: Record<string, { dx: number; dy: number }> = {
  w: { dx: 0, dy: -1 },
  arrowup: { dx: 0, dy: -1 },
  s: { dx: 0, dy: 1 },
  arrowdown: { dx: 0, dy: 1 },
  a: { dx: -1, dy: 0 },
  arrowleft: { dx: -1, dy: 0 },
  d: { dx: 1, dy: 0 },
  arrowright: { dx: 1, dy: 0 }
};

function syncKeyboardMoveVector(): void {
  let vx = 0;
  let vy = 0;
  for (const k of heldMoveKeys) {
    const v = MOVE_KEY_MAP[k];
    if (v) {
      vx += v.dx;
      vy += v.dy;
    }
  }
  const mag = Math.hypot(vx, vy);
  if (mag > 0) {
    vx /= mag;
    vy /= mag;
    if (skillingUi.isFishingActive()) {
      skillingUi.cancelFishing();
    }
  }
  sendMoveStick(vx, vy);
}

const buttonUseTimers = new WeakMap<HTMLElement, number>();
function flashButtonUse(el: HTMLElement | null | undefined, durationMs = 260): void {
  if (!el) return;
  const prev = buttonUseTimers.get(el);
  if (prev !== undefined) {
    window.clearTimeout(prev);
  }
  el.classList.add('is-using');
  const id = window.setTimeout(() => {
    el.classList.remove('is-using');
    buttonUseTimers.delete(el);
  }, durationMs);
  buttonUseTimers.set(el, id);
}

function useQuickConsumable(slotIndex: 0 | 1): void {
  if (!selfPlayer) return;
  const slots = getQuickConsumableSlots(selfPlayer);
  const templateId = slots[slotIndex];
  const btn = slotIndex === 0 ? btnHpPot : btnMpPot;
  if (!templateId) {
    flashButtonUse(btn, 140);
    showToast(
      slotIndex === 0
        ? 'Food Quickslot (Q) is empty — cook fish and bind Food in your Bag!'
        : 'MP Quickslot (E) is empty — brew Sapphire Potions at an Alchemy Cauldron and bind in your Bag!',
      'info'
    );
    return;
  }
  flashButtonUse(btn);
  network.send({ type: 'use_item', itemId: templateId });
}

const RESERVED_KEYBIND_KEYS = new Set([
  'w',
  'a',
  's',
  'd',
  'arrowup',
  'arrowdown',
  'arrowleft',
  'arrowright',
  '1',
  '2',
  '3',
  'q',
  'e',
  ' ',
  'tab',
  'enter',
  'shift',
  'control',
  'alt',
  'meta'
]);

window.addEventListener('keydown', (ev) => {
  if (!selfPlayer || starfallIntro.isActive() || starfallSailCutscene.isActive()) return;

  if (rpgDialogueBar.isOpen()) {
    if (rpgDialogueBar.handleKeyDown(ev.key)) {
      ev.preventDefault();
    }
    return;
  }

  const activeEl = document.activeElement as HTMLElement | null;
  if (
    activeEl?.tagName === 'INPUT' ||
    activeEl?.tagName === 'SELECT' ||
    activeEl?.tagName === 'TEXTAREA' ||
    activeEl?.isContentEditable
  ) {
    return;
  }

  const key = ev.key.toLowerCase();

  // Keybind rebinding capture inside Settings modal
  if (modalUiState.capturingKeybindAction) {
    if (!openWindows.has('settings')) {
      modalUiState.capturingKeybindAction = null;
    } else {
      ev.preventDefault();
      if (key === 'escape') {
        modalUiState.capturingKeybindAction = null;
        renderGameWindow('settings');
        return;
      }
      if (RESERVED_KEYBIND_KEYS.has(key) || key.length > 16) {
        if (!['shift', 'control', 'alt', 'meta'].includes(key)) {
          showToast('That key is reserved for movement or combat controls.', 'warning');
        }
        return;
      }
      const action = modalUiState.capturingKeybindAction;
      const nextBinds: Record<KeybindActionId, string> = { ...customKeybinds };
      // Swap out any duplicate action sharing the chosen key
      const prevKeyForAction = nextBinds[action];
      for (const other of Object.keys(nextBinds) as KeybindActionId[]) {
        if (other !== action && nextBinds[other] === key) {
          nextBinds[other] = prevKeyForAction;
        }
      }
      nextBinds[action] = key;
      customKeybinds = nextBinds;
      saveCustomKeybinds(customKeybinds);
      syncKeybindHudHints();
      modalUiState.capturingKeybindAction = null;
      renderGameWindow('settings');
      showToast(`Shortcut updated to [${key.toUpperCase()}].`, 'success');
      return;
    }
  }

  if (selfPlayer.deathRecap) {
    if ((key === 'enter' || key === ' ') && !ev.repeat) {
      ev.preventDefault();
      network.send({
        type: selfPlayer.deathRecap.canRespawnInInstance ? 'revive_in_pq' : 'revive_in_town'
      });
    }
    return;
  }
  if (MOVE_KEY_MAP[key]) {
    ev.preventDefault();
    cancelAutoApproach(false);
    if (!heldMoveKeys.has(key)) {
      heldMoveKeys.add(key);
      syncKeyboardMoveVector();
    }
    return;
  }
  if (key === ' ') {
    ev.preventDefault();
    cancelAutoApproach(true);
    if (!hasBlockingModal() && skillingUi.handleSpaceDown()) {
      return;
    }
    if (ev.repeat || spaceAttackHeld || hasBlockingModal()) return;
    spaceAttackHeld = true;
    btnAutoAttack.classList.add('is-pressed');
    startButtonAttack();
    return;
  }
  if (key === '1' || key === '2' || key === '3' || key === '4' || key === '5' || key === 'shift') {
    if (hasBlockingModal()) return;
    if ((key === 'shift' || key === '4' || key === '5') && ev.repeat) return;
    const slotIdx = key === 'shift' ? 3 : Number(key) - 1;
    const bars = getPlayerActionBars(selfPlayer);
    const activeIdx = Math.max(0, Math.min(bars.length - 1, selfPlayer.activeActionBar ?? 0));
    const entryId = bars[activeIdx]?.[slotIdx] ?? '';
    if (entryId) {
      flashButtonUse(spellSlotRefs[slotIdx]?.btn);
      triggerActionEntry(entryId);
    }
    return;
  }
  if (key === 'tab') {
    ev.preventDefault();
    if (!ev.repeat && !hasBlockingModal()) {
      cycleActionBar();
    }
    return;
  }
  if (key === 'q') {
    useQuickConsumable(0);
    return;
  }
  if (key === 'e') {
    useQuickConsumable(1);
    return;
  }

  // Customizable shortcuts (Settings -> Keyboard Shortcuts)
  if (!ev.ctrlKey && !ev.metaKey && !ev.altKey) {
    if (key === customKeybinds.target) {
      if (!ev.repeat && !hasBlockingModal()) {
        cycleNearbyTarget();
      }
      return;
    }
    if (key === customKeybinds.interact_node) {
      if (!hasBlockingModal() && nearestSkillNode) {
        flashButtonUse(btnSkillNearby);
        interactWithResourceNode(nearestSkillNode);
      }
      return;
    }
    if (key === customKeybinds.interact_npc) {
      if (!hasBlockingModal() && nearestNpc) {
        flashButtonUse(btnNpcNearby);
        network.send({ type: 'interact_npc', npcId: nearestNpc.id });
      }
      return;
    }
    if (key === customKeybinds.loot) {
      flashButtonUse(btnLootNearby);
      if (!btnLootNearby.hidden && btnLootNearby.classList.contains('loot-pill-full')) {
        openGameModal('inventory');
        return;
      }
      network.send({ type: 'pickup_loot' });
      return;
    }
    if (key === customKeybinds.world_map) {
      toggleGameWindow('world_map');
      return;
    }
    if (key === customKeybinds.skills) {
      toggleGameWindow('skills');
      return;
    }
    if (key === customKeybinds.abilities) {
      toggleGameWindow('spells');
      return;
    }
    if (key === customKeybinds.pets) {
      toggleGameWindow('pets');
      return;
    }
    if (key === customKeybinds.inventory) {
      toggleGameWindow('inventory');
      return;
    }
    if (key === customKeybinds.character) {
      toggleGameWindow('character');
      return;
    }
    if (key === customKeybinds.quests) {
      toggleGameWindow('quests');
      return;
    }
    if (key === customKeybinds.talents) {
      toggleGameWindow('talents');
      return;
    }
    if (key === customKeybinds.menu) {
      toggleOrFocusMenuDock();
      return;
    }
    if (key === customKeybinds.mount) {
      triggerQuickMountToggle();
      return;
    }
  }

  if (key === 'enter' && !hasBlockingModal()) {
    ev.preventDefault();
    if (hudChatCollapsed) setHudChatCollapsed(false);
    hudChatInput.focus();
    return;
  }
  if (key === 'y') {
    if (hudChatCollapsed) setHudChatCollapsed(false);
    setHudChatEmoteOpen(!hudChatEmoteOpen);
    return;
  }
  if (key === 'escape') {
    if (hudChatEmoteOpen) {
      setHudChatEmoteOpen(false);
      return;
    }
    if (isEquipTooltipOpen()) {
      dismissEquipTooltip();
      return;
    }
    if (activeSignpostPortal) {
      hideSignpostPopover();
      return;
    }
    if (actionPopoverPlayer) {
      hidePlayerActionPopover();
      return;
    }
    if (activeSurface === 'menu' && isMenuDockOpen) {
      setMenuDockOpen(false);
    } else if (openWindows.size > 0) {
      closeTopmostGameWindow();
    } else if (skillingUi.handleEscape()) {
      return;
    } else if (isMenuDockOpen) {
      setMenuDockOpen(false);
    }
  }
});

window.addEventListener('keyup', (ev) => {
  const key = ev.key.toLowerCase();
  if (heldMoveKeys.delete(key)) {
    syncKeyboardMoveVector();
  }
  if (key === ' ') {
    if (skillingUi.handleSpaceUp()) {
      return;
    }
    if (spaceAttackHeld) {
      spaceAttackHeld = false;
      lastAutoHoldTargetId = null;
      if (attackBtnPointerId === null) {
        btnAutoAttack.classList.remove('is-pressed');
      }
      if (!isAnyAttackInputHeld()) {
        network.send({ type: 'attack_release' });
      }
    }
  }
});

window.addEventListener('blur', () => {
  audio.setFloatingActive(false);
  releaseAllAttackInputs(true);
  if (heldMoveKeys.size > 0) {
    heldMoveKeys.clear();
    syncKeyboardMoveVector();
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    audio.setFloatingActive(false);
    releaseAllAttackInputs(true);
  } else {
    renderer.resize(true);
  }
});

window.addEventListener('pageshow', () => {
  renderer.resize(true);
});

function syncCompactPhoneMode(): void {
  const nextCompact = isCompactPhoneLayout();
  const nextTablet = isTabletTouchLayout();
  const nextPhoneLandscape = isPhoneLandscapeLayout();
  if (
    nextCompact !== lastCompactPhoneMode ||
    nextTablet !== lastTabletTouchMode ||
    nextPhoneLandscape !== lastPhoneLandscapeMode
  ) {
    lastCompactPhoneMode = nextCompact;
    lastTabletTouchMode = nextTablet;
    lastPhoneLandscapeMode = nextPhoneLandscape;
    gameScreen.classList.toggle('is-phone-compact', nextCompact);
    gameScreen.classList.toggle('is-tablet-touch', nextTablet);
    gameScreen.classList.toggle('is-phone-landscape', nextPhoneLandscape);
    if (nextPhoneLandscape) {
      menuDockCustomPos = null;
      menuDock.style.left = '';
      menuDock.style.top = '';
    }
    lastPartySidebarSig = '';
    if (openWindows.size > 0 && selfPlayer) {
      renderOpenModal(true);
    }
    if (selfPlayer) {
      updateHud();
    }
    syncQuestTrackerLayoutOffset();
    syncHudCenterStackLayout();
    clampHudChatBoxToViewport();
  }
}

const handleOrientationChange = () => {
  joystick.releaseStick();
  releaseAllAttackInputs(true);
  cancelActiveAbilityAim();
  renderer.resize(true);
  syncCompactPhoneMode();
  clampAllFloatingSurfacesToViewport();
};

window.addEventListener('orientationchange', handleOrientationChange);
window.addEventListener('resize', () => {
  syncCompactPhoneMode();
  clampAllFloatingSurfacesToViewport();
});
window.screen?.orientation?.addEventListener?.('change', handleOrientationChange);

function hasBlockingModal(): boolean {
  return rpgDialogueBar.isOpen() || openWindows.has('dialogue') || openWindows.has('quest_complete');
}

function syncActiveSurfaceVisuals(): void {
  menuDock.classList.toggle('is-focused', isMenuDockOpen && activeSurface === 'menu');
  for (const win of openWindows.values()) {
    win.el.classList.toggle('is-focused', activeSurface === win.id);
  }
  scheduleTutorialArrowSync();
}

function bringMenuDockToFront(): void {
  if (!isMenuDockOpen) return;
  menuDockZ = ++topWindowZ;
  menuDock.style.zIndex = String(menuDockZ);
  activeSurface = 'menu';
  syncActiveSurfaceVisuals();
}

function setMenuDockOpen(open: boolean, silent = false): void {
  const changed = isMenuDockOpen !== open;
  isMenuDockOpen = open;
  menuDock.hidden = !open;
  btnMenuToggle.classList.toggle('active', open);
  btnMenuToggle.setAttribute('aria-expanded', String(open));
  menuToggleIcon.textContent = open ? '✕' : '☰';
  gameScreen.classList.toggle('menu-open', open);
  if (changed && !silent) {
    if (open) audio.playMenuOpen('dock');
    else audio.playMenuClose('dock');
  }
  if (open) {
    if (menuDockCustomPos) {
      applyClampedMenuDockPos(menuDockCustomPos.x, menuDockCustomPos.y);
    }
    bringMenuDockToFront();
  } else if (activeSurface === 'menu') {
    activeSurface = getTopmostWindowId();
    syncActiveSurfaceVisuals();
  }
  updateTutorialTracker();
  syncTutorialMenuDockUi();
  scheduleTutorialArrowSync(open);
}

function toggleOrFocusMenuDock(): void {
  if (!isMenuDockOpen) {
    setMenuDockOpen(true);
    return;
  }
  // If menu is behind floating windows, tapping ☰ brings it right back to the foreground!
  if (activeSurface !== 'menu' && openWindows.size > 0) {
    audio.playMenuOpen('dock');
    bringMenuDockToFront();
    return;
  }
  setMenuDockOpen(false);
}

function applyClampedMenuDockPos(x: number, y: number): void {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const rect = menuDock.getBoundingClientRect();
  const w = rect.width || Math.min(460, vw - 20);
  const clampedX = Math.max(6, Math.min(vw - Math.min(w, 120), Math.round(x)));
  const clampedY = Math.max(46, Math.min(vh - 70, Math.round(y)));
  menuDock.style.left = `${clampedX}px`;
  menuDock.style.top = `${clampedY}px`;
  menuDockCustomPos = { x: clampedX, y: clampedY };
  scheduleTutorialArrowSync();
}

function attachDragBehavior(
  targetEl: HTMLElement,
  handleEl: HTMLElement,
  onStart: () => void,
  onMove: (x: number, y: number) => void
): void {
  let dragPointerId: number | null = null;
  let offsetX = 0;
  let offsetY = 0;

  handleEl.addEventListener('pointerdown', (ev) => {
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    if ((ev.target as HTMLElement | null)?.closest('button, input, select, textarea')) return;
    ev.preventDefault();
    ev.stopPropagation();
    dismissEquipTooltip();
    onStart();
    const rect = targetEl.getBoundingClientRect();
    dragPointerId = ev.pointerId;
    offsetX = ev.clientX - rect.left;
    offsetY = ev.clientY - rect.top;
    targetEl.classList.add('is-dragging');
    try {
      handleEl.setPointerCapture(ev.pointerId);
    } catch {
      // Ignore synthetic events
    }
  });

  handleEl.addEventListener('pointermove', (ev) => {
    if (dragPointerId === null || ev.pointerId !== dragPointerId) return;
    ev.preventDefault();
    onMove(ev.clientX - offsetX, ev.clientY - offsetY);
  });

  const endDrag = (ev: PointerEvent) => {
    if (dragPointerId === null || ev.pointerId !== dragPointerId) return;
    dragPointerId = null;
    targetEl.classList.remove('is-dragging');
  };
  handleEl.addEventListener('pointerup', endDrag);
  handleEl.addEventListener('pointercancel', endDrag);
  handleEl.addEventListener('lostpointercapture', endDrag);
}

// Clicking ANYWHERE on #menu-dock (except a modal tile/close button) brings it smoothly back to the foreground!
menuDock.addEventListener(
  'pointerdown',
  (ev) => {
    if (!isMenuDockOpen || activeSurface === 'menu') return;
    const target = ev.target as HTMLElement | null;
    if (target?.closest('.dock-btn[data-modal], #dock-close-menu, #dock-close-all, #dock-switch-char')) {
      return;
    }
    bringMenuDockToFront();
  },
  true
);

attachDragBehavior(menuDock, menuDockHeader, bringMenuDockToFront, (x, y) => {
  applyClampedMenuDockPos(x, y);
});

function onInstantTap(el: HTMLElement, handler: (ev: PointerEvent) => void): void {
  el.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    handler(ev);
  });
}

function syncZoomLabels(label: string): void {
  btnZoom.textContent = label;
  dockZoom.textContent = label;
}

function syncSoundButtons(): void {
  const label = audio.enabled ? 'SFX' : 'MUTE';
  btnSound.classList.toggle('active', audio.enabled);
  btnSound.textContent = label;
  dockSound.classList.toggle('active', audio.enabled);
  dockSound.textContent = label;
}

function syncMusicUi(): void {
  const track = music.getCurrentTrack();
  dockMusic.classList.toggle('active', music.enabled);
  dockMusic.textContent = music.enabled ? '♪ ON' : '♪ OFF';
  dockMusicTrack.textContent = music.enabled ? `♪ ${track.title}` : `♪ Muted (${track.title})`;
  dockMusicTrack.title = `${track.title} — ${track.vibe}`;
  dockMusicTrack.classList.toggle('is-muted', !music.enabled);
  if (lobbyMusicBtn) {
    lobbyMusicBtn.classList.toggle('active', music.enabled);
  }
  if (lobbyMusicLabel) {
    lobbyMusicLabel.textContent = music.enabled ? track.title : 'Music Off';
  }
  if (btnCharMusicToggle) {
    btnCharMusicToggle.classList.toggle('active', music.enabled);
    btnCharMusicToggle.title = music.enabled
      ? `Now Playing: ${track.title} (Click to Mute)`
      : 'Music Off (Click to Unmute)';
  }
  if (charMusicLabel) {
    charMusicLabel.textContent = music.enabled ? track.title : 'Music Off';
  }
}

// HUD button wiring
onInstantTap(btnZoom, () => {
  syncZoomLabels(renderer.cycleZoom());
  hapticTap(false);
});

onInstantTap(dockZoom, () => {
  syncZoomLabels(renderer.cycleZoom());
  hapticTap(false);
});

syncSoundButtons();
syncMusicUi();
onInstantTap(btnSound, () => {
  audio.setEnabled(!audio.enabled);
  syncSoundButtons();
});

onInstantTap(dockSound, () => {
  audio.setEnabled(!audio.enabled);
  syncSoundButtons();
});

onInstantTap(dockMusic, () => {
  music.setEnabled(!music.enabled);
  syncMusicUi();
  hapticTap(false);
});

if (lobbyMusicBtn) {
  lobbyMusicBtn.addEventListener('click', () => {
    music.setEnabled(!music.enabled);
    syncMusicUi();
    hapticTap(false);
  });
}

if (btnCharMusicToggle) {
  btnCharMusicToggle.addEventListener('click', () => {
    music.setEnabled(!music.enabled);
    syncMusicUi();
    hapticTap(false);
  });
}

onInstantTap(dockCloseMenu, () => {
  hapticTap(false);
  setMenuDockOpen(false);
});

onInstantTap(dockCloseAll, () => {
  hapticTap(false);
  closeGameModal();
});

onInstantTap(btnLeavePq, () => {
  if (currentSnapshot?.trial) {
    network.send({ type: 'trial_leave' });
  } else if (currentSnapshot?.rift) {
    network.send({ type: 'rift_leave' });
  } else {
    network.send({ type: 'pq_leave' });
  }
});

onInstantTap(btnReconnectNow, () => {
  hapticTap(false);
  network.retryNow();
});

if (btnReconnectLobby) {
  onInstantTap(btnReconnectLobby, () => {
    hapticTap(false);
    clearReconnectLobbyTimer();
    void returnToCharacterSelect();
  });
}

onInstantTap(btnMenuToggle, () => {
  hapticTap(false);
  toggleOrFocusMenuDock();
});

onInstantTap(btnHpPot, () => {
  hapticTap(false);
  useQuickConsumable(0);
});

onInstantTap(btnMpPot, () => {
  hapticTap(false);
  useQuickConsumable(1);
});

onInstantTap(btnSkillNearby, () => {
  if (!nearestSkillNode) return;
  hapticTap(false);
  flashButtonUse(btnSkillNearby);
  interactWithResourceNode(nearestSkillNode);
});

onInstantTap(btnNpcNearby, () => {
  if (!nearestNpc || hasBlockingModal()) return;
  hapticTap(false);
  flashButtonUse(btnNpcNearby);
  network.send({ type: 'interact_npc', npcId: nearestNpc.id });
});

partySidebar.addEventListener('click', (ev) => {
  const toggleBtn = (ev.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-toggle-party-sidebar]');
  if (!toggleBtn) return;
  ev.stopPropagation();
  partySidebarCollapsed = !partySidebarCollapsed;
  lastPartySidebarSig = '';
  hapticTap(false);
  if (selfPlayer) updateHud();
});

onInstantTap(btnLootNearby, () => {
  hapticTap(false);
  flashButtonUse(btnLootNearby);
  if (btnLootNearby.classList.contains('loot-pill-full')) {
    openGameModal('inventory');
    return;
  }
  network.send({ type: 'pickup_loot' });
});

onInstantTap(btnBarSwap, () => {
  if (hasBlockingModal()) return;
  cycleActionBar();
});

const ATTACK_STICK_DEADZONE_PX = 11;
const ATTACK_AIM_NET_THROTTLE_MS = 32;

function getAttackStickMaxRadius(): number {
  return window.innerWidth >= 768 ? 38 : 32;
}

btnAutoAttack.addEventListener('pointerdown', (ev) => {
  if (!selfPlayer || hasBlockingModal()) return;
  if (ev.pointerType === 'mouse' && ev.button !== 0) return;
  ev.preventDefault();
  ev.stopPropagation();
  attackBtnPointerId = ev.pointerId;
  attackStickOriginX = ev.clientX;
  attackStickOriginY = ev.clientY;
  attackAimActive = false;
  lastAttackAimNetAt = 0;
  btnAutoAttack.classList.add('is-pressed');
  try {
    btnAutoAttack.setPointerCapture(ev.pointerId);
  } catch {
    // Ignore synthetic events without pointer capture support
  }
  startButtonAttack();
});

const handleAttackBtnMove = (ev: PointerEvent) => {
  if (attackBtnPointerId === null || ev.pointerId !== attackBtnPointerId) return;
  if (!selfPlayer || hasBlockingModal()) return;

  const dx = ev.clientX - attackStickOriginX;
  const dy = ev.clientY - attackStickOriginY;
  const dist = Math.hypot(dx, dy);

  if (!attackAimActive) {
    if (dist < ATTACK_STICK_DEADZONE_PX) return;
    attackAimActive = true;
    lastAutoHoldTargetId = null;
    btnAutoAttack.classList.remove('no-target-pulse');
    btnAutoAttack.classList.add('is-aiming');
    hapticTap(false);
  }

  const maxR = getAttackStickMaxRadius();
  const clamped = Math.min(dist, maxR);
  const kx = dist > 0.001 ? (dx / dist) * clamped : 0;
  const ky = dist > 0.001 ? (dy / dist) * clamped : 0;
  attackStickKnob.style.transform = `translate(${kx.toFixed(1)}px, ${ky.toFixed(1)}px)`;

  if (dist >= 8) {
    const nx = dx / dist;
    const ny = dy / dist;
    renderer.setAttackAim(nx, ny);
    const mainSpell = getEffectiveMainSpell(selfPlayer);
    if (mainSpell && isAimableSpell(mainSpell)) {
      const snapNow = currentSnapshot?.serverTime ?? Date.now();
      const cdLeft = Math.max(0, (selfPlayer.spellCooldowns[mainSpell.id] ?? 0) - snapNow);
      const hasMp = selfPlayer.mp >= mainSpell.mpCost;
      if (hasMp && (cdLeft <= 0 || mainSpell.isSpammable)) {
        renderer.setSpellAimPreview(mainSpell.id, nx, ny, false);
      } else if (!activeAbilityAim) {
        renderer.clearSpellAimPreview();
      }
    } else if (!activeAbilityAim) {
      renderer.clearSpellAimPreview();
    }

    const now = performance.now();
    const angleDelta = Math.hypot(nx - lastSentAttackAimX, ny - lastSentAttackAimY);
    if (lastAttackAimNetAt === 0 || now - lastAttackAimNetAt >= ATTACK_AIM_NET_THROTTLE_MS || angleDelta >= 0.08) {
      lastAttackAimNetAt = now;
      lastSentAttackAimX = nx;
      lastSentAttackAimY = ny;
      renderer.predictBasicAttack(nx, ny);
      network.send({ type: 'attack_aim', aimX: nx, aimY: ny, active: true });
    }
  }
};
window.addEventListener('pointermove', handleAttackBtnMove);

const handleAttackBtnEnd = (ev: PointerEvent) => {
  if (attackBtnPointerId === null || ev.pointerId !== attackBtnPointerId) return;
  attackBtnPointerId = null;
  lastAutoHoldTargetId = null;
  resetAttackStickVisual();
  if (!spaceAttackHeld) {
    btnAutoAttack.classList.remove('is-pressed');
  }
  if (!isAnyAttackInputHeld()) {
    network.send({ type: 'attack_release' });
  }
};
window.addEventListener('pointerup', handleAttackBtnEnd);
window.addEventListener('pointercancel', handleAttackBtnEnd);
btnAutoAttack.addEventListener('lostpointercapture', handleAttackBtnEnd);

renderer.onFacingCandidateChange = (candidate) => {
  btnAutoAttack.classList.toggle('has-target', Boolean(candidate));
  syncHeldButtonTarget(candidate);
};

function startButtonAttack(): void {
  const candidate = renderer.getFacingCandidate();
  if (!candidate) {
    btnAutoAttack.classList.remove('no-target-pulse');
    void btnAutoAttack.offsetWidth;
    btnAutoAttack.classList.add('no-target-pulse');
    hapticTap(false);
    return;
  }
  lastAutoHoldTargetId = candidate.id;
  renderer.facePoint(candidate.x, candidate.y);
  tryPredictAttackAgainstMonster(candidate);
  network.send({ type: 'target', monsterId: candidate.id, hold: true });
  hapticTap(true);
}

function syncHeldButtonTarget(candidate = renderer.getFacingCandidate()): void {
  if (!isAttackButtonHeld() || attackAimActive || !selfPlayer || hasBlockingModal()) return;
  if (!candidate) {
    lastAutoHoldTargetId = null;
    return;
  }
  const clsRange = isPlayerUnarmed(selfPlayer)
    ? 1.45
    : getPlayerJobTier(selfPlayer) === 0
      ? CLASS_DEFS[selfPlayer.classId].beginnerAttackRange
      : CLASS_DEFS[selfPlayer.classId].attackRange;
  const mainSpell = getEffectiveMainSpell(selfPlayer);
  const effRange = mainSpell && mainSpell.range > 0 ? Math.max(clsRange, mainSpell.range) : clsRange;
  const candidateInRange = Math.hypot(candidate.x - selfPlayer.x, candidate.y - selfPlayer.y) <= effRange;
  const needsNewLock =
    !selfPlayer.targetId ||
    (!selfPlayer.isAttacking && candidate.id !== selfPlayer.targetId && candidateInRange);
  if (needsNewLock && lastAutoHoldTargetId !== candidate.id) {
    lastAutoHoldTargetId = candidate.id;
    renderer.facePoint(candidate.x, candidate.y);
    network.send({ type: 'target', monsterId: candidate.id, hold: true });
  }
}

// Clicking a menu icon opens that window in the foreground while #menu-dock stays open in the background!
document.querySelectorAll<HTMLButtonElement>('.dock-btn[data-modal]').forEach((btn) => {
  onInstantTap(btn, () => {
    hapticTap(false);
    const m = btn.dataset.modal as ModalId;
    if (m === 'spells' && selfPlayer) {
      const bars = getPlayerActionBars(selfPlayer);
      selectedActionBarIdx = Math.max(0, Math.min(bars.length - 1, selfPlayer.activeActionBar ?? 0));
    }
    if (openWindows.has(m)) {
      // Bring buried window forward; if it was already the frontmost game window, toggle it closed
      if (lastFocusedWindowId === m && activeSurface === m) {
        closeGameWindow(m);
      } else {
        focusWindow(m);
      }
    } else {
      openGameModal(m);
    }
  });
});

const dockSwitchChar = document.getElementById('dock-switch-char');
if (dockSwitchChar) {
  onInstantTap(dockSwitchChar, () => {
    hapticTap(false);
    setMenuDockOpen(false);
    void returnToCharacterSelect();
  });
}

if (dockMountBtn) {
  onInstantTap(dockMountBtn, () => {
    triggerQuickMountToggle();
  });
}

const ABILITY_STICK_DEADZONE_PX = 11;

function getAbilityStickMaxRadius(isMovement = false): number {
  const isCompactPhone = window.innerWidth < 768 || window.innerHeight <= 500;
  if (isMovement) {
    return isCompactPhone ? 26 : 34;
  }
  return isCompactPhone ? 28 : 32;
}

function computeMovementPullRatio(distPx: number, maxR: number): number {
  const span = Math.max(12, maxR - ABILITY_STICK_DEADZONE_PX);
  const t = Math.max(0, Math.min(1, (distPx - ABILITY_STICK_DEADZONE_PX) / span));
  return MOVEMENT_PULL_MIN_RATIO + (1 - MOVEMENT_PULL_MIN_RATIO) * t;
}

function getAbilityTapAimVector(spellId: string): { aimX: number; aimY: number } {
  const sp = SPELLS[spellId];
  if (isAimableMovementSpell(sp)) {
    return renderer.getMoveVector();
  }
  if (selfPlayer) {
    const candidate = renderer.getFacingCandidate();
    if (candidate) {
      const dx = candidate.x - selfPlayer.x;
      const dy = candidate.y - selfPlayer.y;
      const dist = Math.hypot(dx, dy);
      if (dist >= 0.05) {
        return { aimX: dx / dist, aimY: dy / dist };
      }
    }
  }
  return renderer.getAimVector();
}

function startAbilityAim(ev: PointerEvent, spellId: string, btn: HTMLButtonElement, knob: HTMLSpanElement): void {
  if (!selfPlayer || hasBlockingModal() || activeAbilityAim !== null) return;
  if (ev.pointerType === 'mouse' && ev.button !== 0) return;
  const sp = SPELLS[spellId];
  if (!sp) return;

  ev.preventDefault();
  ev.stopPropagation();

  const now = currentSnapshot?.serverTime ?? Date.now();
  const readyAt = selfPlayer.spellCooldowns[spellId] ?? 0;
  if (now < readyAt) {
    const remMs = readyAt - now;
    if (remMs <= 260) {
      const bufferedAim = getAbilityTapAimVector(spellId);
      bufferedSpell = {
        entryId: spellId,
        aimX: bufferedAim.aimX,
        aimY: bufferedAim.aimY,
        expiresAt: Date.now() + 260
      };
    }
    hapticTap(false);
    return;
  }
  if (selfPlayer.mp < sp.mpCost) {
    hapticTap(false);
    showToast('Not enough Mana! Use a Sapphire Potion.', 'warning');
    return;
  }
  const wpnCheck = checkSpellWeaponRequirement(selfPlayer, sp);
  if (!wpnCheck.ok) {
    hapticTap(false);
    audio.playWarning();
    showToast(wpnCheck.missingHint ?? `${sp.name} requires a matching weapon equipped!`, 'warning');
    return;
  }

  const initAim = getAbilityTapAimVector(spellId);
  activeAbilityAim = {
    pointerId: ev.pointerId,
    spellId,
    btn,
    knob,
    originX: ev.clientX,
    originY: ev.clientY,
    hasDraggedOut: false,
    canceling: false,
    aimX: initAim.aimX,
    aimY: initAim.aimY,
    distanceRatio: 1
  };

  btn.classList.add('is-holding');
  renderer.setSpellAimPreview(spellId, initAim.aimX, initAim.aimY, false, 1);
  hapticTap(false);
  try {
    btn.setPointerCapture(ev.pointerId);
  } catch {
    // Ignore synthetic events without pointer capture support
  }
}

window.addEventListener('pointermove', (ev) => {
  if (!activeAbilityAim || ev.pointerId !== activeAbilityAim.pointerId) return;
  if (!selfPlayer || hasBlockingModal()) {
    cancelActiveAbilityAim();
    return;
  }

  const dx = ev.clientX - activeAbilityAim.originX;
  const dy = ev.clientY - activeAbilityAim.originY;
  const dist = Math.hypot(dx, dy);

  if (!activeAbilityAim.hasDraggedOut) {
    if (dist < ABILITY_STICK_DEADZONE_PX) return;
    activeAbilityAim.hasDraggedOut = true;
    activeAbilityAim.btn.classList.add('is-aiming');
    hapticTap(false);
  }

  if (dist < ABILITY_STICK_DEADZONE_PX) {
    if (!activeAbilityAim.canceling) {
      activeAbilityAim.canceling = true;
      activeAbilityAim.btn.classList.add('is-canceling');
    }
    activeAbilityAim.knob.style.transform = `translate(${(dx * 0.35).toFixed(1)}px, ${(dy * 0.35).toFixed(1)}px)`;
    renderer.setSpellAimPreview(
      activeAbilityAim.spellId,
      activeAbilityAim.aimX,
      activeAbilityAim.aimY,
      true,
      activeAbilityAim.distanceRatio
    );
    return;
  }

  if (activeAbilityAim.canceling) {
    activeAbilityAim.canceling = false;
    activeAbilityAim.btn.classList.remove('is-canceling');
  }

  const isMovement = isAimableMovementSpell(SPELLS[activeAbilityAim.spellId]);
  const maxR = getAbilityStickMaxRadius(isMovement);
  const clamped = Math.min(dist, maxR);
  const nx = dx / dist;
  const ny = dy / dist;
  const pullRatio = isMovement ? computeMovementPullRatio(dist, maxR) : 1;
  activeAbilityAim.aimX = nx;
  activeAbilityAim.aimY = ny;
  activeAbilityAim.distanceRatio = pullRatio;
  activeAbilityAim.knob.style.transform = `translate(${(nx * clamped).toFixed(1)}px, ${(ny * clamped).toFixed(1)}px)`;
  renderer.setSpellAimPreview(activeAbilityAim.spellId, nx, ny, false, pullRatio);
});

window.addEventListener('pointerup', (ev) => {
  if (!activeAbilityAim || ev.pointerId !== activeAbilityAim.pointerId) return;
  const { btn, spellId, hasDraggedOut, canceling, aimX, aimY, distanceRatio } = activeAbilityAim;
  cancelActiveAbilityAim();

  if (canceling || !selfPlayer || hasBlockingModal()) {
    hapticTap(false);
    return;
  }

  flashButtonUse(btn);
  const finalAim = hasDraggedOut ? { aimX, aimY } : getAbilityTapAimVector(spellId);
  const finalRatio = hasDraggedOut && isAimableMovementSpell(SPELLS[spellId]) ? distanceRatio : undefined;
  triggerSpell(spellId, finalAim.aimX, finalAim.aimY, finalRatio);
});

window.addEventListener('pointercancel', (ev) => {
  if (!activeAbilityAim || ev.pointerId !== activeAbilityAim.pointerId) return;
  cancelActiveAbilityAim();
});

function cycleActionBar(): void {
  if (!selfPlayer) return;
  const bars = getPlayerActionBars(selfPlayer);
  if (bars.length <= 1) return;
  cancelActiveAbilityAim();
  const cur = Math.max(0, Math.min(bars.length - 1, selfPlayer.activeActionBar ?? 0));
  const next = (cur + 1) % bars.length;
  hapticTap(false);
  flashButtonUse(btnBarSwap);
  selfPlayer.activeActionBar = next;
  updateHud();
  network.send({ type: 'set_active_action_bar', index: next });
}

function triggerActionEntry(entryId: string): void {
  if (!entryId || selfPlayer?.deathRecap) return;
  if (entryId.startsWith('item:')) {
    const templateId = entryId.slice('item:'.length);
    if (templateId) {
      hapticTap(false);
      network.send({ type: 'use_item', itemId: templateId });
    }
    return;
  }
  if (SPELLS[entryId]) {
    const sp = SPELLS[entryId];
    if (selfPlayer) {
      const wpnCheck = checkSpellWeaponRequirement(selfPlayer, sp);
      if (!wpnCheck.ok) {
        hapticTap(false);
        audio.playWarning();
        showToast(wpnCheck.missingHint ?? `${sp.name} requires a matching weapon equipped!`, 'warning');
        return;
      }
      const serverNow = currentSnapshot?.serverTime ?? Date.now();
      const readyAt = selfPlayer.spellCooldowns[entryId] ?? 0;
      if (serverNow < readyAt) {
        const remMs = readyAt - serverNow;
        if (remMs <= 260) {
          const aim = isAimableSpell(sp) ? getAbilityTapAimVector(entryId) : null;
          bufferedSpell = {
            entryId,
            aimX: aim?.aimX,
            aimY: aim?.aimY,
            expiresAt: Date.now() + 260
          };
        }
        return;
      }
    }
    cancelAutoApproach(true);
    if (isAimableSpell(sp)) {
      const aim = getAbilityTapAimVector(entryId);
      triggerSpell(entryId, aim.aimX, aim.aimY);
    } else {
      triggerSpell(entryId);
    }
  }
}

function triggerSpell(
  spellId: string,
  aimXOverride?: number,
  aimYOverride?: number,
  distanceRatio?: number
): void {
  const spell = SPELLS[spellId];
  const fallbackAim = renderer.getAimVector();
  const aimX = typeof aimXOverride === 'number' ? aimXOverride : fallbackAim.aimX;
  const aimY = typeof aimYOverride === 'number' ? aimYOverride : fallbackAim.aimY;
  renderer.predictSpellCast(spellId, aimX, aimY, distanceRatio);
  if (spell?.kind === 'blink') {
    audio.playBlink();
  } else if (spell?.kind === 'dodge_roll') {
    audio.playDodgeRoll();
  } else {
    const activeMutatorId = selfPlayer ? getActiveSpellMutatorId(selfPlayer, spellId) : undefined;
    audio.playSpellCast(spellId, activeMutatorId);
  }
  hapticTap(true);
  network.send({
    type: 'cast_spell',
    spellId,
    aimX,
    aimY,
    ...(typeof distanceRatio === 'number' ? { distanceRatio } : {})
  });
}

function getModalIconKey(id: ModalId): MenuIconKey {
  switch (id) {
    case 'character':
      return 'character';
    case 'inventory':
      return 'inventory';
    case 'talents':
    case 'jobs':
      return 'talents';
    case 'spells':
      return 'spells';
    case 'skills':
    case 'cooking':
    case 'fletching':
    case 'crafting':
    case 'herblore':
    case 'runecrafting':
    case 'farming':
    case 'ranching':
    case 'skilling_vendor':
      return 'skills';
    case 'slayer':
      return 'slayer';
    case 'world_map':
      return 'world_map';
    case 'pets':
      return 'pets';
    case 'quests':
    case 'quest_board':
    case 'dialogue':
    case 'quest_complete':
      return 'quests';
    case 'forge':
    case 'smithing':
      return 'forge';
    case 'bank':
    case 'market':
    case 'merchant':
      return 'bank';
    case 'party':
      return 'party';
    case 'guild':
      return 'guild';
    case 'friends':
      return 'friends';
    case 'inspect':
      return 'inspect';
    case 'trade':
      return 'trade';
    case 'codex':
      return 'codex';
    case 'chat':
      return 'chat';
    case 'settings':
      return 'settings';
  }
}

function getTopmostWindowId(): ModalId | null {
  let topId: ModalId | null = null;
  let maxZ = -1;
  for (const win of openWindows.values()) {
    if (win.zIndex > maxZ) {
      maxZ = win.zIndex;
      topId = win.id;
    }
  }
  return topId;
}

function syncDockActiveStates(): void {
  document.querySelectorAll<HTMLButtonElement>('.dock-btn[data-modal]').forEach((b) => {
    const m = b.dataset.modal as ModalId;
    const isOpen = openWindows.has(m);
    const isFocused = activeSurface === m;
    b.classList.toggle('is-open', isOpen);
    b.classList.toggle('active', isOpen);
    b.classList.toggle('is-focused-tile', isFocused);
  });

  dockCloseAll.hidden = openWindows.size < 2;
  if (openWindows.size >= 2) {
    dockCloseAll.textContent = `Close All (${openWindows.size})`;
  }

  const charWin = openWindows.get('character');
  if (charWin) {
    charWin.companionBtn.hidden = openWindows.has('inventory');
  }
  const bagWin = openWindows.get('inventory');
  if (bagWin) {
    bagWin.companionBtn.hidden = openWindows.has('character') || openWindows.has('bank');
  }
  const bankWin = openWindows.get('bank');
  if (bankWin) {
    bankWin.companionBtn.hidden = openWindows.has('inventory');
  }
  syncActiveSurfaceVisuals();
}

function getPreferredWindowWidth(id: ModalId, vw: number): number {
  const vh = window.innerHeight;
  const atlasRatio = 1312 / 720;
  if (isPhoneLandscapeLayout()) {
    // Keep opened menu windows compact and thumb-friendly (anchored to the phone's portrait width,
    // e.g. ~367-429px on an iPhone) so they sit cleanly beside #menu-dock without stretching edge-to-edge.
    // World Map gets an aspect-matched showcase folio centered proudly across the screen!
    const portraitBase = Math.min(vw, vh);
    switch (id) {
      case 'character':
        return Math.max(320, Math.min(Math.round(portraitBase * 0.94), Math.floor(vw * 0.48)));
      case 'inventory':
        return Math.max(330, Math.min(Math.round(portraitBase * 0.96), Math.floor(vw * 0.49)));
      case 'world_map': {
        const availMapH = Math.max(210, vh - 96);
        return Math.max(460, Math.min(vw - 24, Math.round(availMapH * atlasRatio) + 16));
      }
      case 'trade':
        return Math.min(Math.round(portraitBase * 1.24), vw - 24);
      case 'smithing':
      case 'fletching':
      case 'crafting':
      case 'cooking':
      case 'herblore':
      case 'runecrafting':
      case 'farming':
      case 'ranching':
        return Math.min(Math.round(portraitBase * 1.38), Math.floor(vw * 0.68), vw - 24);
      default:
        return Math.min(Math.round(portraitBase * 1.1), vw - 24);
    }
  }
  if (vw <= 680) {
    if (id === 'world_map') {
      return Math.min(vw - 10, 660);
    }
    return Math.min(vw - 12, 460);
  }
  if (isTabletTouchLayout()) {
    // Match horizontal iPhone's spacious single-column proportions scaled comfortably for iPad,
    // while allowing Character + Bag to sit cleanly side-by-side on landscape iPad viewports.
    switch (id) {
      case 'character':
        return Math.min(392, vw - 24);
      case 'inventory':
        return Math.min(404, vw - 24);
      case 'world_map': {
        const availMapH = Math.max(300, vh - 110);
        return Math.min(980, vw - 28, Math.round(availMapH * atlasRatio) + 22);
      }
      case 'trade':
      case 'quest_board':
        return Math.min(540, vw - 24);
      case 'smithing':
      case 'fletching':
      case 'crafting':
      case 'cooking':
      case 'herblore':
      case 'runecrafting':
      case 'farming':
      case 'ranching':
        return Math.min(600, vw - 24);
      case 'spells':
      case 'jobs':
        return Math.min(480, vw - 20);
      case 'dialogue':
      case 'quest_complete':
        return Math.min(480, vw - 28);
      default:
        return Math.min(448, vw - 24);
    }
  }
  switch (id) {
    case 'character':
      return Math.min(410, Math.max(320, Math.floor(vw * 0.43)));
    case 'inventory':
      return Math.min(436, Math.max(330, Math.floor(vw * 0.45)));
    case 'chat':
    case 'settings':
      return Math.min(450, vw - 36);
    case 'world_map': {
      const availMapH = Math.max(360, vh - 116);
      return Math.min(1120, vw - 40, Math.round(availMapH * atlasRatio) + 22);
    }
    case 'quest_board':
      return Math.min(620, vw - 24);
    case 'smithing':
    case 'fletching':
    case 'crafting':
    case 'cooking':
    case 'herblore':
    case 'runecrafting':
    case 'farming':
    case 'ranching':
      return Math.min(660, vw - 32);
    case 'spells':
    case 'jobs':
    case 'trade':
      return Math.min(560, vw - 24);
    case 'dialogue':
    case 'quest_complete':
      return Math.min(540, vw - 28);
    default:
      return Math.min(510, vw - 36);
  }
}

function applyClampedWindowPos(win: FloatingWindowEntry, x: number, y: number, markMoved = false): void {
  if (win.id === 'world_map') {
    win.x = 0;
    win.y = 0;
    win.el.style.left = '';
    win.el.style.top = '';
    scheduleTutorialArrowSync();
    return;
  }
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const minY = 46;
  const maxX = markMoved
    ? Math.max(6, vw - Math.min(win.width, 130))
    : Math.max(6, vw - win.width - 6);
  const clampedX = Math.max(6, Math.min(maxX, Math.round(x)));
  const clampedY = Math.max(minY, Math.min(Math.max(minY, vh - 84), Math.round(y)));
  win.x = clampedX;
  win.y = clampedY;
  win.el.style.left = `${clampedX}px`;
  win.el.style.top = `${clampedY}px`;
  if (markMoved) {
    win.customMoved = true;
  }
  scheduleTutorialArrowSync();
}

function arrangeBankAndBagSideBySide(force = false): void {
  const bankWin = openWindows.get('bank');
  const bagWin = openWindows.get('inventory');
  if (!bankWin || !bagWin) return;
  if (!force && (bankWin.customMoved || bagWin.customMoved)) return;

  const vw = window.innerWidth;
  const vh = window.innerHeight;

  // On portrait phones (<540px), stack Bank on top and Backpack below at full usable width
  if (vw < 540) {
    const padX = 6;
    const topY = 48;
    const stackGap = 6;
    const bottomReserve = 14;
    const fullW = Math.max(260, vw - padX * 2);
    const eachMaxH = Math.max(175, Math.floor((vh - topY - bottomReserve - stackGap) / 2));

    bankWin.width = fullW;
    bagWin.width = fullW;
    bankWin.el.style.width = `${fullW}px`;
    bagWin.el.style.width = `${fullW}px`;
    bankWin.el.style.maxHeight = `${eachMaxH}px`;
    bagWin.el.style.maxHeight = `${eachMaxH}px`;
    bankWin.el.classList.add('is-bank-paired', 'is-bank-stacked');
    bagWin.el.classList.add('is-bank-paired', 'is-bank-stacked');
    bagWin.companionBtn.hidden = true;
    bankWin.companionBtn.hidden = true;

    bankWin.customMoved = false;
    bagWin.customMoved = false;
    const startX = Math.max(padX, Math.round((vw - fullW) / 2));
    applyClampedWindowPos(bankWin, startX, topY, false);
    applyClampedWindowPos(bagWin, startX, topY + eachMaxH + stackGap, false);
    return;
  }

  bankWin.el.style.maxHeight = '';
  bagWin.el.style.maxHeight = '';
  bankWin.el.classList.remove('is-bank-stacked');
  bagWin.el.classList.remove('is-bank-stacked');

  const phoneLand = isPhoneLandscapeLayout();
  const isNarrow = vw <= 680;
  const gap = phoneLand ? 8 : isNarrow ? 6 : vw < 920 ? 8 : 10;
  const padX = phoneLand ? 8 : isNarrow ? 6 : vw < 920 ? 8 : 14;
  const minLeft = !phoneLand && !isNarrow && isMenuDockOpen && vw >= 1080 ? 114 : padX;
  const avail = Math.max(300, vw - minLeft - padX);
  const eachW = phoneLand
    ? Math.min(390, Math.max(240, Math.floor((avail - gap) / 2)))
    : isNarrow
      ? Math.max(150, Math.floor((avail - gap) / 2))
      : Math.min(460, Math.max(260, Math.floor((avail - gap) / 2)));
  const totalW = eachW * 2 + gap;
  const startX = phoneLand || isNarrow
    ? Math.max(padX, Math.round((vw - totalW) / 2))
    : Math.max(minLeft, Math.min(vw - totalW - padX, Math.round((vw - totalW) / 2)));
  const topY = phoneLand ? 50 : isNarrow ? 48 : 52;

  if (phoneLand && isMenuDockOpen) {
    setMenuDockOpen(false);
  }

  bankWin.width = eachW;
  bankWin.el.style.width = `${eachW}px`;
  bagWin.width = eachW;
  bagWin.el.style.width = `${eachW}px`;
  bankWin.el.classList.add('is-bank-paired');
  bagWin.el.classList.add('is-bank-paired');
  bagWin.companionBtn.hidden = true;
  bankWin.companionBtn.hidden = true;

  bankWin.customMoved = false;
  bagWin.customMoved = false;
  applyClampedWindowPos(bankWin, startX, topY, false);
  applyClampedWindowPos(bagWin, startX + eachW + gap, topY, false);
}

function arrangeCharAndBagPhoneLandscape(): void {
  const charWin = openWindows.get('character');
  const bagWin = openWindows.get('inventory');
  if (!charWin || !bagWin) return;
  const vw = window.innerWidth;
  const padX = 8;
  const gap = 8;
  const avail = Math.max(320, vw - padX * 2 - gap);
  let charW = getPreferredWindowWidth('character', vw);
  let bagW = getPreferredWindowWidth('inventory', vw);
  if (charW + bagW > avail) {
    const scale = avail / (charW + bagW);
    charW = Math.max(240, Math.floor(charW * scale));
    bagW = Math.max(240, Math.floor(bagW * scale));
  }
  const totalW = charW + bagW + gap;
  const startX = Math.max(padX, Math.round((vw - totalW) / 2));
  if (isMenuDockOpen) {
    setMenuDockOpen(false);
  }
  charWin.width = charW;
  bagWin.width = bagW;
  charWin.el.style.width = `${charW}px`;
  bagWin.el.style.width = `${bagW}px`;
  charWin.el.classList.add('is-char-paired');
  bagWin.el.classList.add('is-char-paired');
  charWin.customMoved = false;
  bagWin.customMoved = false;
  applyClampedWindowPos(charWin, startX, 50, false);
  applyClampedWindowPos(bagWin, startX + charW + gap, 50, false);
}

function clampAllFloatingSurfacesToViewport(): void {
  syncHudCenterStackLayout();
  clampHudChatBoxToViewport();
  if (isMenuDockOpen && menuDockCustomPos) {
    applyClampedMenuDockPos(menuDockCustomPos.x, menuDockCustomPos.y);
  }
  const vw = window.innerWidth;
  const phoneLand = isPhoneLandscapeLayout();
  const bankPaired = openWindows.has('bank') && openWindows.has('inventory');
  const charPaired = phoneLand && openWindows.has('character') && openWindows.has('inventory');
  for (const win of openWindows.values()) {
    if (win.id === 'world_map') {
      win.width = vw;
      win.x = 0;
      win.y = 0;
      win.el.style.width = '';
      win.el.style.left = '';
      win.el.style.top = '';
      continue;
    }
    if (bankPaired && (win.id === 'bank' || win.id === 'inventory')) continue;
    if (charPaired && (win.id === 'character' || win.id === 'inventory')) continue;
    win.el.classList.remove('is-char-paired');
    const preferredW = getPreferredWindowWidth(win.id, vw);
    const fittedW = Math.min(preferredW, Math.max(260, vw - 12));
    if (fittedW !== win.width) {
      win.width = fittedW;
      win.el.style.width = `${fittedW}px`;
    }
    if (phoneLand && !win.customMoved) {
      const rightX = Math.max(10, vw - fittedW - 10);
      applyClampedWindowPos(win, rightX, 50, false);
    } else {
      applyClampedWindowPos(win, win.x, win.y, false);
    }
  }
  if (bankPaired) {
    arrangeBankAndBagSideBySide(false);
  } else if (charPaired) {
    arrangeCharAndBagPhoneLandscape();
  }
  scheduleTutorialArrowSync();
}

function computeInitialWindowRect(id: ModalId): { x: number; y: number; width: number } {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let width = getPreferredWindowWidth(id, vw);

  if (id === 'world_map') {
    if (isMenuDockOpen) {
      setMenuDockOpen(false);
    }
    return {
      width: vw,
      x: 0,
      y: 0
    };
  }

  if (id === 'dialogue' || id === 'quest_complete') {
    return {
      width,
      x: Math.max(6, Math.round((vw - width) / 2)),
      y: Math.max(50, Math.round(vh * 0.12))
    };
  }

  // Compact Mobile Landscape Floating Window: docks cleanly on the right beside #menu-dock
  // below the top HUD bar, or snaps Character + Bag side-by-side at compact widths.
  if (isPhoneLandscapeLayout()) {
    if (id === 'inventory' && openWindows.has('character')) {
      const charWin = openWindows.get('character')!;
      const padX = 8;
      const gap = 8;
      const avail = Math.max(320, vw - padX * 2 - gap);
      let charW = getPreferredWindowWidth('character', vw);
      let bagW = width;
      if (charW + bagW > avail) {
        const scale = avail / (charW + bagW);
        charW = Math.max(240, Math.floor(charW * scale));
        bagW = Math.max(240, Math.floor(bagW * scale));
      }
      const startX = Math.max(padX, Math.round((vw - (charW + bagW + gap)) / 2));
      if (isMenuDockOpen) {
        setMenuDockOpen(false);
      }
      charWin.width = charW;
      charWin.el.style.width = `${charW}px`;
      charWin.el.classList.add('is-char-paired');
      applyClampedWindowPos(charWin, startX, 50, false);
      return { width: bagW, x: startX + charW + gap, y: 50 };
    }
    if (id === 'character' && openWindows.has('inventory')) {
      const bagWin = openWindows.get('inventory')!;
      const padX = 8;
      const gap = 8;
      const avail = Math.max(320, vw - padX * 2 - gap);
      let charW = width;
      let bagW = getPreferredWindowWidth('inventory', vw);
      if (charW + bagW > avail) {
        const scale = avail / (charW + bagW);
        charW = Math.max(240, Math.floor(charW * scale));
        bagW = Math.max(240, Math.floor(bagW * scale));
      }
      const startX = Math.max(padX, Math.round((vw - (charW + bagW + gap)) / 2));
      if (isMenuDockOpen) {
        setMenuDockOpen(false);
      }
      bagWin.width = bagW;
      bagWin.el.style.width = `${bagW}px`;
      bagWin.el.classList.add('is-char-paired');
      applyClampedWindowPos(bagWin, startX + charW + gap, 50, false);
      return { width: charW, x: startX, y: 50 };
    }
    return {
      width,
      x: Math.max(10, vw - width - 10),
      y: 50
    };
  }

  if (vw <= 680) {
    const idx = openWindows.size % 4;
    return {
      width,
      x: Math.max(6, Math.round((vw - width) / 2)),
      y: 50 + idx * 12
    };
  }

  // Smart side-by-side auto-arrangement when opening Character + Bag together
  const gap = 10;
  const minLeftPeek = isMenuDockOpen && vw >= 920 ? 114 : 16;

  if (id === 'inventory' && openWindows.has('character')) {
    const charWin = openWindows.get('character')!;
    if (!charWin.customMoved) {
      const avail = vw - minLeftPeek - 14;
      let charW = charWin.width;
      if (charW + width + gap > avail) {
        const scale = avail / (charW + width + gap);
        charW = Math.max(290, Math.floor(charW * scale));
        width = Math.max(300, Math.floor(width * scale));
        charWin.width = charW;
        charWin.el.style.width = `${charW}px`;
      }
      const charX = Math.max(minLeftPeek, vw - (charW + width + gap) - 14);
      applyClampedWindowPos(charWin, charX, 54, false);
      return { width, x: charWin.x + charW + gap, y: charWin.y };
    }
    const rightCandidate = charWin.x + charWin.width + gap;
    if (rightCandidate + width <= vw - 8) {
      return { width, x: rightCandidate, y: charWin.y };
    }
    return { width, x: Math.max(8, charWin.x - width - gap), y: charWin.y };
  }

  if (id === 'character' && openWindows.has('inventory')) {
    const bagWin = openWindows.get('inventory')!;
    if (!bagWin.customMoved) {
      const avail = vw - minLeftPeek - 14;
      let bagW = bagWin.width;
      if (width + bagW + gap > avail) {
        const scale = avail / (width + bagW + gap);
        width = Math.max(290, Math.floor(width * scale));
        bagW = Math.max(300, Math.floor(bagW * scale));
        bagWin.width = bagW;
        bagWin.el.style.width = `${bagW}px`;
      }
      const charX = Math.max(minLeftPeek, vw - (width + bagW + gap) - 14);
      applyClampedWindowPos(bagWin, charX + width + gap, 54, false);
      return { width, x: charX, y: 54 };
    }
    const leftCandidate = bagWin.x - width - gap;
    if (leftCandidate >= 8) {
      return { width, x: leftCandidate, y: bagWin.y };
    }
    return { width, x: Math.min(vw - width - 10, bagWin.x + bagWin.width + gap), y: bagWin.y };
  }

  // Cascade on the right/center so #menu-dock stays visible & clickable on the left
  const count = openWindows.size;
  const baseRightX = Math.max(minLeftPeek, vw - width - 16);
  const cascadeShiftX = (count % 4) * 34;
  const cascadeShiftY = (count % 4) * 24;
  const x = Math.max(minLeftPeek, baseRightX - cascadeShiftX);
  const y = Math.min(Math.max(54, vh - 260), 54 + cascadeShiftY);
  return { width, x, y };
}

function focusWindow(id: ModalId): void {
  const win = openWindows.get(id);
  if (!win) return;
  win.zIndex = ++topWindowZ;
  win.el.style.zIndex = String(win.zIndex);
  activeSurface = id;
  lastFocusedWindowId = id;
  syncDockActiveStates();
  if (isOnActiveTutorial()) {
    scheduleTutorialArrowSync();
  }
}

const NPC_MODAL_REQUIRED_ROLE: Partial<Record<ModalId, { role: NpcState['role']; placeLabel: string }>> = {
  bank: { role: 'banker', placeLabel: 'Vaultkeeper Cedric inside Valenhold Royal Bank' },
  forge: { role: 'blacksmith', placeLabel: "Orin the Forgemaster inside Orin's Smithy (Forge)" },
  pets: { role: 'pet_keeper', placeLabel: 'Keeper Willow inside Valenhold Pet Sanctuary' },
  codex: { role: 'librarian', placeLabel: 'Archivist Aldous inside Valenhold Grand Library' },
  market: { role: 'exchange_clerk', placeLabel: 'Clerk Aurelia at the Grand Exchange' },
  jobs: { role: 'job_instructor', placeLabel: 'your Class Master in Valenhold Haven' }
};

const NPC_ZONE_CLOSE_MODALS: ModalId[] = [
  'bank',
  'forge',
  'pets',
  'codex',
  'market',
  'jobs',
  'quest_board',
  'merchant',
  'skilling_vendor',
  'dialogue',
  'quest_complete',
  'smithing',
  'fletching',
  'crafting',
  'cooking',
  'herblore',
  'runecrafting',
  'farming',
  'ranching'
];

let slayerNpcSessionActive = false;

function isNearNpcRole(role: NpcState['role'], maxDist = 5.2): boolean {
  if (!selfPlayer) return false;
  const npcs = currentSnapshot?.npcs ?? currentMap?.npcs ?? [];
  for (const npc of npcs) {
    if (npc.role !== role) continue;
    if (Math.hypot(npc.x - selfPlayer.x, npc.y - selfPlayer.y) <= maxDist) {
      return true;
    }
  }
  return false;
}

function closeAllNpcServiceWindows(): void {
  const hadSlayerNpcSession = slayerNpcSessionActive;
  slayerNpcSessionActive = false;
  for (const modalId of NPC_ZONE_CLOSE_MODALS) {
    if (openWindows.has(modalId)) {
      closeGameWindow(modalId, true);
    }
  }
  if (hadSlayerNpcSession && openWindows.has('slayer')) {
    renderGameWindow('slayer');
  }
}

function enforceOpenNpcServiceProximity(): void {
  if (!selfPlayer || !currentSnapshot) return;
  for (const [winId, req] of Object.entries(NPC_MODAL_REQUIRED_ROLE) as Array<
    [ModalId, { role: NpcState['role']; placeLabel: string }]
  >) {
    if (openWindows.has(winId) && !isNearNpcRole(req.role, 5.6)) {
      closeGameWindow(winId, true);
    }
  }
  if (slayerNpcSessionActive && !isNearNpcRole('slayer_master', 5.6)) {
    slayerNpcSessionActive = false;
    if (openWindows.has('slayer')) {
      renderGameWindow('slayer');
    }
  }
}

function openGameModal(id: ModalId, fromNpc = false): void {
  const npcReq = NPC_MODAL_REQUIRED_ROLE[id];
  if (npcReq && !fromNpc && !isNearNpcRole(npcReq.role, 5.2)) {
    showToast(`Visit ${npcReq.placeLabel} to use this service.`, 'warning');
    return;
  }
  if (id === 'slayer') {
    slayerNpcSessionActive = fromNpc && isNearNpcRole('slayer_master', 5.6);
  }
  if (id === 'dialogue' || id === 'quest_complete') {
    joystick.releaseStick();
    releaseAllAttackInputs(true);
    audio.setFloatingActive(false);
  }
  if (id === 'market') {
    if (openWindows.has('bank')) closeGameWindow('bank', true);
    network.send({ type: 'market_query' });
  } else if (id === 'bank') {
    if (openWindows.has('market')) closeGameWindow('market', true);
    if (openWindows.has('character')) closeGameWindow('character', true);
  } else if (id === 'skills' && skillsTab === 'hiscores') {
    network.send({ type: 'hiscores_query', category: hiscoresCategory });
  } else if (id === 'friends') {
    network.send({ type: 'mail_query' });
  } else if (id === 'party' || id === 'guild') {
    network.send({ type: 'raid_list' });
  }
  if (isOnActiveTutorial() && isValidTutorialMenuId(id)) {
    if (pinnedTutorialArrowMenu === id) {
      pinnedTutorialArrowMenu = null;
    }
    network.send({ type: 'tutorial_visit_menu', menuId: id });
    scheduleTutorialArrowSync();
  }

  if (isPhoneLandscapeLayout()) {
    const keepPaired = (other: ModalId): boolean =>
      other === id ||
      (id === 'inventory' && (other === 'character' || other === 'bank')) ||
      ((id === 'character' || id === 'bank') && other === 'inventory');
    for (const openId of [...openWindows.keys()]) {
      if (!keepPaired(openId)) {
        closeGameWindow(openId, true);
      }
    }
  }

  const existing = openWindows.get(id);
  if (existing) {
    existing.titleEl.textContent = getModalTitle(id);
    focusWindow(id);
    renderGameWindow(id);
    if (id === 'bank') {
      if (!openWindows.has('inventory')) {
        openGameModal('inventory', true);
      } else {
        arrangeBankAndBagSideBySide(true);
        renderGameWindow('inventory');
      }
    } else if (id === 'inventory' && openWindows.has('bank')) {
      arrangeBankAndBagSideBySide(true);
    } else if (isPhoneLandscapeLayout() && ((id === 'inventory' && openWindows.has('character')) || (id === 'character' && openWindows.has('inventory')))) {
      arrangeCharAndBagPhoneLandscape();
    }
    return;
  }

  const el = document.createElement('section');
  el.className = `rpg-window rpg-window-${id}`;
  el.dataset.windowId = id;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', getModalTitle(id));

  const headerEl = document.createElement('header');
  headerEl.className = 'rpg-window-header';
  headerEl.title = 'Drag to move window • Click to bring forward';

  const titleGroup = document.createElement('div');
  titleGroup.className = 'rpg-window-title-group';

  const menuBackBtn = document.createElement('button');
  menuBackBtn.type = 'button';
  menuBackBtn.className = 'rpg-window-menu-back';
  menuBackBtn.textContent = '◀ Menu';
  menuBackBtn.title = 'Back to Game Menu';
  menuBackBtn.setAttribute('aria-label', 'Back to Game Menu');

  const iconImg = document.createElement('img');
  iconImg.className = 'rpg-window-icon';
  iconImg.src = getMenuIconDataUrl(getModalIconKey(id));
  iconImg.alt = '';
  iconImg.draggable = false;

  const titleEl = document.createElement('h2');
  titleEl.className = 'rpg-window-title';
  titleEl.textContent = getModalTitle(id);

  titleGroup.append(menuBackBtn, iconImg, titleEl);

  const actionsEl = document.createElement('div');
  actionsEl.className = 'rpg-window-actions';

  const companionBtn = document.createElement('button');
  companionBtn.type = 'button';
  companionBtn.className = 'rpg-window-companion-btn';
  if (id === 'character' || id === 'bank') {
    companionBtn.textContent = '+ Bag';
    companionBtn.title = id === 'bank' ? 'Open Backpack alongside Bank (I / B)' : 'Open Backpack alongside Character (I / B)';
  } else if (id === 'inventory') {
    companionBtn.textContent = '+ Character';
    companionBtn.title = 'Open Character alongside Backpack (C)';
  } else {
    companionBtn.hidden = true;
  }

  const helpBtn = document.createElement('button');
  helpBtn.type = 'button';
  helpBtn.className = 'window-help-btn';
  helpBtn.setAttribute('aria-label', `Show ${getModalTitle(id)} menu tips`);
  helpBtn.title = 'Show pointing menu tips';
  helpBtn.textContent = '?';
  helpBtn.hidden = true;

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'window-x-btn';
  closeBtn.setAttribute('aria-label', `Close ${getModalTitle(id)}`);
  closeBtn.title = 'Close Window';
  closeBtn.textContent = '✕';

  actionsEl.append(companionBtn, helpBtn, closeBtn);
  headerEl.append(titleGroup, actionsEl);

  const scrollEl = document.createElement('div');
  scrollEl.className = 'rpg-window-scroll';
  scrollEl.addEventListener(
    'scroll',
    () => {
      dismissEquipTooltip(id);
      if (isOnActiveTutorial()) {
        scheduleTutorialArrowSync();
      }
    },
    { passive: true }
  );

  const tutorialGuideEl = document.createElement('div');
  tutorialGuideEl.className = 'tutorial-window-guide-slot';
  tutorialGuideEl.hidden = true;

  const bodyEl = document.createElement('div');
  bodyEl.className = 'rpg-window-body modal-body';

  scrollEl.append(tutorialGuideEl, bodyEl);
  el.append(headerEl, scrollEl);

  const rect = computeInitialWindowRect(id);
  if (id !== 'world_map') {
    el.style.width = `${rect.width}px`;
  }
  if (
    isPhoneLandscapeLayout() &&
    ((id === 'inventory' && openWindows.has('character')) || (id === 'character' && openWindows.has('inventory')))
  ) {
    el.classList.add('is-char-paired');
  }

  const entry: FloatingWindowEntry = {
    id,
    el,
    headerEl,
    titleEl,
    scrollEl,
    tutorialGuideEl,
    tutorialGuideCollapsed: false,
    tutorialHelpBtn: helpBtn,
    bodyEl,
    companionBtn,
    zIndex: ++topWindowZ,
    x: rect.x,
    y: rect.y,
    width: rect.width,
    customMoved: false
  };

  if (id === 'skills') {
    bodyEl.addEventListener('click', (ev) => {
      if (!isOnActiveTutorial()) return;
      const btn = (ev.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-open-skill-guide]');
      if (btn?.dataset.openSkillGuide) {
        network.send({ type: 'tutorial_skill_guide_opened' });
        scheduleTutorialArrowSync(true);
      }
    });
  } else if (id === 'spells') {
    bodyEl.addEventListener('click', (ev) => {
      if (!isOnActiveTutorial()) return;
      const target = ev.target as HTMLElement | null;
      if (target?.closest('[data-tree-node], [data-abilities-tab]')) {
        scheduleTutorialArrowSync(true);
      }
      if (!tutorialAbilitiesInspected) {
        const card = target?.closest<HTMLElement>('.ab-palette-card, [data-inspect-spell]');
        if (card) {
          tutorialAbilitiesInspected = true;
          scheduleTutorialArrowSync();
        }
      }
    });
  } else if (id === 'inventory') {
    bodyEl.addEventListener('click', (ev) => {
      if (!isOnActiveTutorial()) return;
      const target = ev.target as HTMLElement | null;
      const subtabBtn = target?.closest<HTMLButtonElement>('[data-bag-subtab]');
      if (subtabBtn?.dataset.bagSubtab === 'pouches') {
        network.send({ type: 'tutorial_pouch_tab_opened' });
        scheduleTutorialArrowSync(true);
      } else if (target?.closest('[data-inspect-bag], [data-inspect-ghost-quick], [data-bag-subtab], [data-equip], [data-stow-tool], [data-bind-quick], [data-unbind-quick], [data-use]')) {
        scheduleTutorialArrowSync(true);
      }
    });
  } else if (id === 'character' || id === 'talents') {
    bodyEl.addEventListener('click', (ev) => {
      if (!isOnActiveTutorial()) return;
      const target = ev.target as HTMLElement | null;
      if (target?.closest('[data-char-subtab], [data-belt-stow-item], [data-belt-remove], [data-alloc-ap]')) {
        scheduleTutorialArrowSync(true);
      }
    });
  } else if (id === 'quests') {
    bodyEl.addEventListener('click', (ev) => {
      if (!isOnActiveTutorial()) return;
      const target = ev.target as HTMLElement | null;
      if (target?.closest('[data-quest-id], #btn-quest-back, [data-pin-quest]')) {
        network.send({ type: 'tutorial_quest_journal_opened' });
        scheduleTutorialArrowSync(true);
      } else if (target?.closest('[data-quests-tab], [data-quest-filter], #btn-quest-search-toggle')) {
        scheduleTutorialArrowSync(true);
      }
    });
  } else if (id === 'smithing' || id === 'fletching' || id === 'crafting' || id === 'cooking' || id === 'herblore' || id === 'runecrafting') {
    bodyEl.addEventListener('click', (ev) => {
      if (!isOnActiveTutorial()) return;
      const target = ev.target as HTMLElement | null;
      if (target?.closest('[data-smith-tier], [data-smith-slot], [data-select-recipe], [data-herb-cat], [data-fl-cat], [data-cr-cat], [data-rc-cat], [data-craft-bind], [data-cook-bind], #btn-craftable-only, #btn-smith-my-class')) {
        scheduleTutorialArrowSync(true);
      }
    });
  } else if (id === 'merchant') {
    bodyEl.addEventListener('click', (ev) => {
      if (!isOnActiveTutorial()) return;
      const target = ev.target as HTMLElement | null;
      if (target?.closest('[data-merchant-tab], [data-shop-sell-subtab], [data-inspect-shop], [data-inspect-shop-sell], [data-inspect-shop-pouch], [data-shop-sell], [data-buy], [data-shop-buyback]')) {
        scheduleTutorialArrowSync(true);
      }
    });
  }

  el.style.zIndex = String(entry.zIndex);
  applyClampedWindowPos(entry, rect.x, rect.y, false);

  el.addEventListener(
    'pointerdown',
    (ev) => {
      if ((ev.target as HTMLElement | null)?.closest('.window-x-btn, .window-help-btn, .rpg-window-menu-back')) return;
      if (activeSurface !== id) {
        focusWindow(id);
      }
    },
    true
  );

  if (id !== 'world_map') {
    attachDragBehavior(
      el,
      headerEl,
      () => focusWindow(id),
      (nx, ny) => applyClampedWindowPos(entry, nx, ny, true)
    );
  }

  onInstantTap(menuBackBtn, () => {
    hapticTap(false);
    for (const openId of [...openWindows.keys()]) {
      closeGameWindow(openId, true);
    }
    setMenuDockOpen(true);
  });

  onInstantTap(helpBtn, () => {
    hapticTap(false);
    focusWindow(id);
    dismissEquipTooltip(id);
    dismissedStarfallMenuTours.delete(id);
    starfallMenuTourSteps.set(id, 0);
    scheduleTutorialArrowSync();
  });

  onInstantTap(closeBtn, () => {
    hapticTap(false);
    closeGameWindow(id);
  });

  if (id === 'character' || id === 'inventory' || id === 'bank') {
    onInstantTap(companionBtn, () => {
      hapticTap(false);
      openGameModal(id === 'inventory' ? 'character' : 'inventory');
    });
  }

  if (openWindows.size === 0) {
    const active = document.activeElement as HTMLElement | null;
    preModalFocusEl = active && active !== document.body && !windowLayer.contains(active) ? active : null;
  }
  el.tabIndex = -1;
  openWindows.set(id, entry);
  windowLayer.appendChild(el);
  if (id !== 'quest_complete') {
    audio.playMenuOpen(id === 'world_map' ? 'map' : 'window');
  }
  activeSurface = id;
  lastFocusedWindowId = id;
  lastModalRenderSig = '';
  syncDockActiveStates();
  if (id === 'world_map') {
    renderer.setRenderPaused(true);
  }
  renderGameWindow(id);
  const activeNow = document.activeElement as HTMLElement | null;
  if (!activeNow || !el.contains(activeNow)) {
    el.focus({ preventScroll: true });
  }
  if (id === 'bank') {
    clearBankMultiSelection();
    if (!openWindows.has('inventory')) {
      openGameModal('inventory', true);
    } else {
      arrangeBankAndBagSideBySide(true);
      renderGameWindow('inventory');
    }
    focusWindow('bank');
  } else if (id === 'inventory' && openWindows.has('bank')) {
    arrangeBankAndBagSideBySide(true);
    renderGameWindow('inventory');
  }
  if (isOnActiveTutorial()) {
    syncTutorialMenuDockUi();
    if (id === 'skills') updateTutorialTracker();
    if (id === 'character' && characterSubTab === 'belt') {
      network.send({ type: 'tutorial_tool_belt_opened' });
      scheduleTutorialArrowSync(true);
    }
  }
}

let preModalFocusEl: HTMLElement | null = null;

function toggleGameWindow(id: ModalId): void {
  if (openWindows.has(id)) {
    if (activeSurface === id) {
      closeGameWindow(id);
    } else {
      focusWindow(id);
    }
    return;
  }
  openGameModal(id);
}

function closeGameWindow(id: ModalId, fromServer = false): void {
  const win = openWindows.get(id);
  if (!win) return;
  if (!fromServer) {
    audio.playMenuClose('window');
  }
  if (id === 'slayer') {
    slayerNpcSessionActive = false;
  }
  if (id === 'jobs') {
    activeJobInstructor = null;
  }
  if (id === 'quest_board') {
    activeQuestBoardNpc = null;
  }
  dismissEquipTooltip(id);
  if (id === 'bank') {
    clearBankMultiSelection();
  }
  if (id === 'settings') {
    modalUiState.capturingKeybindAction = null;
  }
  if (id === 'world_map') {
    resetWorldMapViewOnClose();
    renderer.setRenderPaused(false);
  }
  if (!fromServer && id === 'trade' && activeTrade) {
    network.send({ type: 'trade_cancel' });
  }
  win.el.remove();
  openWindows.delete(id);

  if (id === 'bank') {
    const bagWin = openWindows.get('inventory');
    if (bagWin) {
      bagWin.el.classList.remove('is-bank-paired', 'is-bank-stacked');
      bagWin.el.style.maxHeight = '';
      bagWin.companionBtn.hidden = false;
      const vw = window.innerWidth;
      const fittedW = Math.min(getPreferredWindowWidth('inventory', vw), Math.max(260, vw - 12));
      bagWin.width = fittedW;
      bagWin.el.style.width = `${fittedW}px`;
      applyClampedWindowPos(bagWin, isPhoneLandscapeLayout() ? Math.max(10, vw - fittedW - 10) : bagWin.x, isPhoneLandscapeLayout() ? 50 : bagWin.y, false);
      renderGameWindow('inventory');
    }
  } else if (id === 'inventory') {
    const bankWin = openWindows.get('bank');
    if (bankWin) {
      bankWin.el.classList.remove('is-bank-paired', 'is-bank-stacked');
      bankWin.el.style.maxHeight = '';
      bankWin.companionBtn.hidden = false;
    }
    const charWin = openWindows.get('character');
    if (charWin && charWin.el.classList.contains('is-char-paired')) {
      charWin.el.classList.remove('is-char-paired');
      charWin.companionBtn.hidden = false;
      const vw = window.innerWidth;
      const fittedW = Math.min(getPreferredWindowWidth('character', vw), Math.max(260, vw - 12));
      charWin.width = fittedW;
      charWin.el.style.width = `${fittedW}px`;
      applyClampedWindowPos(charWin, isPhoneLandscapeLayout() ? Math.max(10, vw - fittedW - 10) : charWin.x, isPhoneLandscapeLayout() ? 50 : charWin.y, false);
      renderGameWindow('character');
    }
  } else if (id === 'character') {
    const bagWin = openWindows.get('inventory');
    if (bagWin && bagWin.el.classList.contains('is-char-paired')) {
      bagWin.el.classList.remove('is-char-paired');
      bagWin.companionBtn.hidden = false;
      const vw = window.innerWidth;
      const fittedW = Math.min(getPreferredWindowWidth('inventory', vw), Math.max(260, vw - 12));
      bagWin.width = fittedW;
      bagWin.el.style.width = `${fittedW}px`;
      applyClampedWindowPos(bagWin, isPhoneLandscapeLayout() ? Math.max(10, vw - fittedW - 10) : bagWin.x, isPhoneLandscapeLayout() ? 50 : bagWin.y, false);
      renderGameWindow('inventory');
    }
  }

  const nextTopId = getTopmostWindowId();
  lastFocusedWindowId = nextTopId;
  const nextTopWin = nextTopId ? openWindows.get(nextTopId) : null;
  if (isMenuDockOpen && (!nextTopWin || menuDockZ > nextTopWin.zIndex)) {
    activeSurface = 'menu';
  } else {
    activeSurface = nextTopId;
  }
  if (nextTopWin) {
    nextTopWin.el.focus({ preventScroll: true });
  } else if (openWindows.size === 0 && preModalFocusEl) {
    if (preModalFocusEl.isConnected && !preModalFocusEl.hidden) {
      preModalFocusEl.focus({ preventScroll: true });
    }
    preModalFocusEl = null;
  }
  syncDockActiveStates();
  if (isOnActiveTutorial()) {
    syncTutorialMenuDockUi();
    if (id === 'skills') updateTutorialTracker();
  }
}

function closeTopmostGameWindow(): void {
  const topId = getTopmostWindowId();
  if (topId) {
    closeGameWindow(topId);
  }
}

function closeGameModal(): void {
  slayerNpcSessionActive = false;
  activeJobInstructor = null;
  activeQuestBoardNpc = null;
  clearBankMultiSelection();
  dismissEquipTooltip();
  if (openWindows.has('world_map')) {
    resetWorldMapViewOnClose();
  }
  renderer.setRenderPaused(false);
  if (openWindows.has('trade') && activeTrade) {
    network.send({ type: 'trade_cancel' });
  }
  for (const win of openWindows.values()) {
    win.el.remove();
  }
  openWindows.clear();
  lastFocusedWindowId = null;
  activeSurface = isMenuDockOpen ? 'menu' : null;
  syncDockActiveStates();
}

const STATIC_LIVE_SKIP_WINDOWS = new Set<ModalId>(['chat', 'codex', 'settings', 'dialogue', 'quest_complete', 'market']);

function refreshOpenModalIfChanged(): void {
  if (openWindows.size === 0 || !selfPlayer) return;

  if (openWindows.has('settings')) {
    const skinSig = `${selfPlayer.damageSkin ?? 'classic'}|${selfPlayer.level}|${Object.keys(selfPlayer.quests ?? {}).length}|${Object.keys(selfPlayer.collectionLog ?? {}).length}|${selfPlayer.claimedDiaries?.length ?? 0}|${selfPlayer.bestTrialWave ?? 0}|${selfPlayer.isModerator ? 1 : 0}|${selfPlayer.fastXpEnabled ? 1 : 0}`;
    if (skinSig !== lastDamageSkinSig) {
      lastDamageSkinSig = skinSig;
      renderGameWindow('settings');
    }
  }

  let hasLiveWindow = false;
  for (const id of openWindows.keys()) {
    if (!STATIC_LIVE_SKIP_WINDOWS.has(id)) {
      hasLiveWindow = true;
      break;
    }
  }
  if (!hasLiveWindow) return;

  const openIds = Array.from(openWindows.keys()).sort();
  const has = (id: ModalId): boolean => openWindows.has(id);
  const nowServer = currentSnapshot?.serverTime ?? Date.now();
  const parts: string[] = [
    openIds.join(','),
    `${selfPlayer.level}|${selfPlayer.gold}|${selfPlayer.zoneId}|${selfPlayer.jobTier}|${selfPlayer.subClass ?? ''}`
  ];

  const sigItems = (items: PlayerState['inventory']): string => {
    let s = String(items.length);
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      s += `|${it.id}:${it.quantity}:${it.upgradeLevel}:${it.locked ? 1 : 0}:${it.imbuedRune?.id ?? ''}:${Object.values(it.bonusStats ?? {}).join('.')}`;
    }
    return s;
  };

  if (
    has('character') ||
    has('inventory') ||
    has('forge') ||
    has('merchant') ||
    has('skilling_vendor') ||
    has('bank') ||
    has('market') ||
    has('cooking') ||
    has('smithing') ||
    has('fletching') ||
    has('crafting') ||
    has('herblore') ||
    has('runecrafting') ||
    has('farming') ||
    has('ranching') ||
    has('trade')
  ) {
    parts.push('inv:' + sigItems(selfPlayer.inventory));
    parts.push('rp:' + JSON.stringify(selfPlayer.resourcePouches ?? {}));
  }
  if (has('farming') || has('ranching')) {
    parts.push('w2:' + Math.floor(nowServer / 1000) + ':' + JSON.stringify(selfPlayer.farmPlots ?? {}) + ':' + JSON.stringify(selfPlayer.ranchPens ?? {}));
  }
  if (has('character') || has('inventory') || has('forge') || has('merchant') || has('skilling_vendor') || has('market')) {
    const eq = selfPlayer.equipment;
    parts.push(
      'eq:' +
        [eq.weapon, eq.offhand, eq.ammo, eq.armor, eq.helm, eq.boots, eq.ring, eq.cape, eq.gloves, eq.amulet]
          .map((it) => (it ? `${it.id}:${it.upgradeLevel}:${it.quantity}` : ''))
          .join(',')
    );
    parts.push('tb:' + JSON.stringify(selfPlayer.toolBelt ?? {}));
    parts.push('qc:' + JSON.stringify(selfPlayer.quickConsumables ?? {}));
    parts.push(
      'ld:' +
        (selfPlayer.loadouts?.length ?? 0) +
        ':' +
        (selfPlayer.loadouts ?? []).map((l) => (l ? l.name : '')).join(',')
    );
    parts.push('cos:' + JSON.stringify(selfPlayer.cosmetics ?? null));
    parts.push('sub:' + characterSubTab);
  }
  if (has('bank') || has('inventory')) {
    parts.push('bnk:' + bankFilter + ':' + bankVaultTab + ':' + sigItems(selfPlayer.bank ?? []) + ':' + sigItems(selfPlayer.sharedBank ?? []));
    parts.push('qi:' + (selfPlayer.questItems ?? []).map((q) => `${q.id}:${q.quantity}`).join(','));
  }
  if (has('merchant')) {
    parts.push('bb:' + (selfPlayer.buybackItems ?? []).map((e) => `${e.item.id}:${e.soldPrice}`).join(','));
  }
  if (has('settings')) {
    parts.push(`set:${tapGroundToWalk ? 1 : 0}:${showCombatMeter ? 1 : 0}`);
  }
  if (has('forge')) {
    parts.push(
      `frg:${selectedForgeItemId ?? ''}:${useSafeCharm ? 1 : 0}:${JSON.stringify(lastUpgradeResult)}:${JSON.stringify(lastScrollResult)}`
    );
  }
  if (has('quests') || has('quest_board')) {
    const questsMap = selfPlayer.quests ?? {};
    const qKeys = Object.keys(questsMap).sort();
    parts.push(
      'q:' +
        questsTab +
        ':' +
        questFilter +
        ':' +
        questSearch +
        ':' +
        (selectedQuestId ?? '') +
        ':' +
        getTrackedQuestIds(selfPlayer).join('|') +
        ':' +
        (activeQuestBoardNpc?.id ?? '') +
        ':' +
        qKeys
          .map((k) => {
            const q = questsMap[k];
            const cnt = q?.counters ? Object.values(q.counters).join('.') : '';
            return q ? `${k}:${q.status}:${q.stage}:${cnt}` : k;
          })
          .join(',')
    );
    parts.push('qi:' + (selfPlayer.questItems ?? []).map((q) => `${q.id}:${q.quantity}`).join(','));
    parts.push('bnt:' + JSON.stringify(selfPlayer.dailyBounties ?? null));
    parts.push('tqb:' + JSON.stringify(selfPlayer.townBoard ?? null));
  }
  if (has('slayer')) {
    const sl = selfPlayer.slayerTask;
    parts.push(
      `sl:${sl ? `${sl.monsterTemplateId}:${sl.killed}/${sl.required}:${sl.extended ? 1 : 0}` : 'none'}:${selfPlayer.slayerPoints ?? 0}:${selfPlayer.slayerStreak ?? 0}:${(selfPlayer.slayerBlockedMonsters ?? []).join(',')}:${(selfPlayer.slayerUnlocks ?? []).join(',')}:${getTrackedQuestIds(selfPlayer).join('|')}`
    );
  }
  if (has('world_map')) {
    const wb = currentSnapshot?.worldBoss;
    const me = currentSnapshot?.miniEvent;
    const meTick = me
      ? Math.floor(((me.state === 'active' ? me.endsAt : me.nextStartsAt) - nowServer) / 5000)
      : 0;
    const homeCd = Math.max(0, Math.ceil(((selfPlayer.homeTeleportReadyAt ?? 0) - nowServer) / 1000));
    const ftCd = Math.max(0, Math.ceil(((selfPlayer.fastTravelReadyAt ?? 0) - nowServer) / 1000));
    const selfTileSig =
      modalUiState.worldMapLayer === 'zone' ? `${Math.round(selfPlayer.x)},${Math.round(selfPlayer.y)}` : '';
    const onlineFriendsSig = currentFriends
      .filter((f) => f.online)
      .map((f) => `${f.name}:${f.zoneId ?? ''}:${f.x ?? ''},${f.y ?? ''}`)
      .join(',');
    parts.push(
      `map:${(selfPlayer.discoveredZones ?? []).length}:${homeCd}:${ftCd}:${selfTileSig}:${onlineFriendsSig}:${wb ? `${wb.state}:${wb.zoneId}:${Math.round((wb.hp / Math.max(1, wb.maxHp)) * 20)}` : ''}:${me ? `${me.state}:${me.id}:${me.zoneId}:${meTick}` : ''}`
    );
  }
  if (has('talents') || has('spells') || has('jobs')) {
    const bs = selfPlayer.baseStats;
    parts.push(
      `ab:${abilitiesTab}:${activeJobInstructor?.id ?? ''}:${selfPlayer.unspentAp}:${selfPlayer.unspentSp}:${Math.round(selfPlayer.shieldHp ?? 0)}:${bs ? `${bs.str},${bs.dex},${bs.int},${bs.vit}` : ''}:${selfPlayer.basicAttackId ?? ''}:${selfPlayer.activeActionBar ?? 0}:${selectedActionBarIdx}:${selectedActionSlotIdx}`
    );
    parts.push('sr:' + Object.entries(selfPlayer.skillRanks ?? {}).map(([k, v]) => `${k}=${v}`).join(','));
    parts.push('bars:' + (selfPlayer.actionBars ?? []).map((b) => b.join(',')).join('/'));
    parts.push('bn:' + actionBarNames.join(','));
  }
  if (
    has('skills') ||
    has('cooking') ||
    has('smithing') ||
    has('fletching') ||
    has('crafting') ||
    has('herblore') ||
    has('runecrafting') ||
    has('farming') ||
    has('ranching') ||
    has('codex')
  ) {
    parts.push(
      'sk:' +
        skillsTab +
        ':' +
        Object.entries(selfPlayer.skills ?? {})
          .map(([k, v]) => `${k}:${v.level}:${v.xp}`)
          .join(',')
    );
    parts.push('cl:' + Object.keys(selfPlayer.collectionLog ?? {}).length);
    parts.push('di:' + (selfPlayer.claimedDiaries ?? []).length + ':' + JSON.stringify(selfPlayer.diaryStats ?? {}));
  }
  if (has('pets')) {
    parts.push(
      `pet:${petsTab}:${(selfPlayer.ownedPets ?? []).length}:${selfPlayer.activePetId ?? ''}:${selfPlayer.petAutoLoot !== false ? 1 : 0}:${selfPlayer.petAutoFeedThreshold ?? 35}:${(selfPlayer.ownedMounts ?? []).length}:${selfPlayer.selectedMountId ?? ''}:${selfPlayer.activeMountId ?? ''}`
    );
  }
  if (has('party')) {
    const raidLobbySig = currentRaidLobbies
      .map((l) => `${l.id}:${l.members.map((m) => `${m.playerId}:${m.ready ? 1 : 0}`).join('.')}`)
      .join(',');
    const activeRaidSig = activeRaidLobby
      ? `${activeRaidLobby.id}:${activeRaidLobby.leaderId}:${activeRaidLobby.members.map((m) => `${m.playerId}:${m.ready ? 1 : 0}`).join('.')}`
      : 'none';
    parts.push(
      `pty:${selfPlayer.partyId ?? ''}:${selfPlayer.bestTrialWave ?? 0}:${JSON.stringify(selfPlayer.pqClearsById ?? {})}:${JSON.stringify(selfPlayer.pqMilestoneClaims ?? {})}:${JSON.stringify(selfPlayer.raidWeeklyClears ?? {})}:${currentParties.map((p) => `${p.id}:${p.members.length}:${p.readyCheck?.expiresAt ?? 0}:${p.lfg ? `${p.lfg.activity}:${p.lfg.minLevel}:${p.lfg.postedAt}` : ''}`).join(',')}:${raidLobbySig}:${activeRaidSig}:${pendingPartyInvites.length}:${(currentSnapshot?.players ?? []).map((p) => p.id).join(',')}`
    );
  }
  if (has('guild')) {
    parts.push(
      `gld:${currentGuild ? `${currentGuild.id}:${currentGuild.level}:${currentGuild.xp}:${currentGuild.members.length}:${currentGuild.motd}:${currentGuild.bannerBuffReadyAt ?? 0}:${currentGuild.treasuryGold ?? 0}:${(currentGuild.bank ?? []).map((b) => `${b.id}:${b.quantity}`).join(',')}:${currentGuild.lastBrazierAt ?? 0}:${(currentGuild.weeklyBounties?.bounties ?? []).map((b) => `${b.progress}:${b.claimed ? 1 : 0}`).join(',')}` : 'none'}:${currentGuildDirectory.length}:${pendingGuildInvites.length}:${(currentSnapshot?.players ?? []).map((p) => `${p.id}:${p.guildTag ?? ''}`).join(',')}`
    );
  }
  if (has('friends')) {
    parts.push(
      'frd:' +
        currentFriends.map((f) => `${f.name}:${f.online ? 1 : 0}:${f.zoneId ?? ''}:${f.level ?? 0}`).join(',') +
        ':' +
        pendingTradeInvites.length +
        ':' +
        (selfPlayer.blockedNames ?? []).join(',') +
        ':' +
        currentPlayerMail.map((m) => `${m.id}:${m.claimed ? 1 : 0}`).join(',')
    );
  }
  if (has('trade')) {
    parts.push(
      activeTrade
        ? `trd:${activeTrade.id}:${activeTrade.revision}:${activeTrade.self.gold}:${activeTrade.partner.gold}:${activeTrade.self.locked ? 1 : 0}:${activeTrade.self.confirmed ? 1 : 0}:${activeTrade.partner.locked ? 1 : 0}:${activeTrade.partner.confirmed ? 1 : 0}:${activeTrade.self.items.length}:${activeTrade.partner.items.length}`
        : 'trd:none'
    );
  }
  if (has('inspect')) {
    parts.push('insp:' + (inspectedPlayerSnapshot?.id ?? '') + ':' + (selfPlayer.blockedNames ?? []).join(','));
  }

  const sig = parts.join('\n');
  if (sig !== lastModalRenderSig) {
    lastModalRenderSig = sig;
    renderOpenModal(false);
  }
}

function buildModalContext(winId: ModalId): ModalContext {
  const track = music.getCurrentTrack();
  return {
    player: selfPlayer!,
    compactPhone: isCompactPhoneLayout(),
    parties: currentParties,
    raidLobbies: currentRaidLobbies,
    activeRaidLobby,
    raidWeekKey: currentRaidWeekKey,
    raidNextResetMs: currentRaidNextResetMs,
    guild: currentGuild,
    guildDirectory: currentGuildDirectory,
    pendingPartyInvites,
    pendingGuildInvites,
    friends: currentFriends,
    playerMail: currentPlayerMail,
    pendingTradeInvites,
    activeTrade,
    inspectedPlayer: inspectedPlayerSnapshot,
    market: currentMarket,
    hiscores: currentHiscores,
    hiscoresCategory,
    worldBoss: currentSnapshot?.worldBoss ?? null,
    miniEvent: currentSnapshot?.miniEvent ?? null,
    maxLiveEra: liveRealmMaxEra,
    chatPrefillText,
    nearbyPlayers: currentSnapshot?.players ?? [],
    serverNow: currentSnapshot?.serverTime ?? Date.now(),
    chatLog,
    combatLog,
    keybinds: customKeybinds,
    selectedForgeItemId,
    selectedActionBarIdx,
    selectedActionSlotIdx,
    selectedQuestId,
    questsTab,
    questFilter,
    questSearch,
    abilitiesTab,
    activeJobInstructor,
    activeQuestBoardNpc,
    skillsTab,
    petsTab,
    bankFilter,
    bankVaultTab,
    isBankOpen: openWindows.has('bank'),
    activeDialogue,
    questCompleteEvent,
    useSafeCharm,
    lastUpgradeResult,
    lastScrollResult,
    cookingCampfireName,
    cookingStationTier,
    smithingAnvilName,
    smithingStationRole,
    smithingStationTier,
    smithingStationNodeId,
    herbloreCauldronName,
    runecraftingAltarName,
    fletchingBenchName,
    craftingBenchName,
    farmingPlotId,
    farmingPlotName,
    ranchPenId,
    ranchPenName,
    showMinimap: renderer.showMinimap,
    minimapScale: renderer.minimapScale,
    soundEnabled: audio.enabled,
    sfxVolume: audio.volume,
    musicEnabled: music.enabled,
    musicVolume: music.volume,
    currentTrackTitle: track.title,
    currentTrackVibe: track.vibe,
    musicCatalog: music.getTrackCatalog(),
    previewTrackId: music.getPreviewTrackId(),
    musicQualityMode: music.qualityMode,
    musicRenderSource: music.getActiveRenderSource(),
    dynamicCombatMusic: music.dynamicCombatEnabled,
    combatPreviewActive: music.isCombatPreviewActive(),
    zoomLabel: btnZoom.textContent || '100%',
    hudLayoutPref,
    showWeather: renderer.showWeather,
    showThirdJobAura: renderer.showThirdJobAura,
    showProximitySigns: renderer.showProximitySigns,
    dayNightCycle: renderer.dayNightCycle,
    reducedScreenShake: renderer.reducedScreenShake,
    damageTextScale: renderer.damageTextScale,
    uiFontScale,
    colorblindMode: renderer.colorblindMode,
    leftHandedHud,
    showCombatMeter,
    tapGroundToWalk,
    actionBarNames,
    characterSubTab,
    canAssignSlayerTask: slayerNpcSessionActive && isNearNpcRole('slayer_master', 5.6),
    getNpcSpriteUrl,
    getMonsterIconUrl: (spriteKey: string) => renderer.getMonsterIconUrl(spriteKey),
    send: (msg) => {
      if (msg.type === 'player_block') {
        purgeBlockedMessagesFromChat(msg.targetName);
      }
      network.send(msg);
    },
    onSelectForgeItem: (itemId: string) => {
      selectedForgeItemId = itemId;
      lastUpgradeResult = null;
      lastScrollResult = null;
      if (openWindows.has('forge')) {
        renderGameWindow('forge');
      }
    },
    onSelectActionSlot: (barIdx: number, slotIdx: number) => {
      selectedActionBarIdx = barIdx;
      selectedActionSlotIdx = slotIdx;
      renderGameWindow('spells');
    },
    onRenameActionBar: (barIdx: number, name: string) => {
      setActionBarName(barIdx, name);
      updateHud();
    },
    onSelectQuest: (questId: string | null) => {
      selectedQuestId = questId;
      const qWin = openWindows.get('quests');
      if (qWin) qWin.scrollEl.scrollTop = 0;
      renderGameWindow('quests');
    },
    onSetQuestsTab: (tab: 'quests' | 'bounties') => {
      questsTab = tab;
      selectedQuestId = null;
      const qWin = openWindows.get('quests');
      if (qWin) qWin.scrollEl.scrollTop = 0;
      renderGameWindow('quests');
    },
    onSetQuestFilter: (filter: QuestFilterMode) => {
      questFilter = filter;
      renderGameWindow('quests');
    },
    onSetQuestSearch: (query: string) => {
      questSearch = query;
      renderGameWindow('quests');
    },
    onSetAbilitiesTab: (tab: AbilitiesTabMode) => {
      abilitiesTab = tab;
      const sWin = openWindows.get('spells');
      if (sWin) sWin.scrollEl.scrollTop = 0;
      renderGameWindow('spells');
      if (isOnActiveTutorial()) {
        scheduleTutorialArrowSync(true);
      }
    },
    onSetSkillsTab: (tab: SkillsTabMode) => {
      skillsTab = tab;
      const sWin = openWindows.get('skills');
      if (sWin) sWin.scrollEl.scrollTop = 0;
      if (tab === 'hiscores') {
        network.send({ type: 'hiscores_query', category: hiscoresCategory });
      }
      renderGameWindow('skills');
    },
    onSetCharacterSubTab: (tab: 'gear' | 'belt' | 'style') => {
      characterSubTab = tab;
      renderGameWindow('character');
      if (tab === 'belt' && isOnActiveTutorial()) {
        network.send({ type: 'tutorial_tool_belt_opened' });
        scheduleTutorialArrowSync(true);
      }
    },
    onSelectHiscoresCategory: (category: HiscoreCategory) => {
      hiscoresCategory = category;
      network.send({ type: 'hiscores_query', category });
      renderGameWindow('skills');
    },
    onSetPetsTab: (tab: PetsTabMode) => {
      petsTab = tab;
      const pWin = openWindows.get('pets');
      if (pWin) pWin.scrollEl.scrollTop = 0;
      renderGameWindow('pets');
    },
    onSetBankFilter: (filter: BankFilterMode) => {
      bankFilter = filter;
      renderGameWindow('bank');
    },
    onSetBankVaultTab: (tab: BankVaultTabMode) => {
      bankVaultTab = tab;
      const bWin = openWindows.get('bank');
      if (bWin) bWin.scrollEl.scrollTop = 0;
      if (openWindows.has('bank')) renderGameWindow('bank');
      if (openWindows.has('inventory')) renderGameWindow('inventory');
    },
    onQuestDialogueAction: (
      npcId: string,
      action: 'accept_quest' | 'advance_quest' | 'open_service' | 'close' | 'tutorial_complete' | 'tutorial_skip',
      questId?: string,
      riddleOptionId?: string
    ) => {
      if (action === 'close') {
        closeGameWindow('dialogue');
        return;
      }
      if (action === 'tutorial_complete') {
        hapticTap(true);
        network.send({ type: 'tutorial_complete' });
        closeGameWindow('dialogue');
        return;
      }
      if (action === 'tutorial_skip') {
        hapticTap(false);
        network.send({ type: 'tutorial_skip' });
        closeGameWindow('dialogue');
        return;
      }
      if (action === 'accept_quest') {
        audio.playQuestAccept();
      } else {
        hapticTap(false);
      }
      network.send({
        type: 'quest_dialogue_action',
        npcId,
        action,
        questId,
        ...(riddleOptionId ? { riddleOptionId } : {})
      });
      closeGameWindow('dialogue');
    },
    onToggleSafeCharm: (checked: boolean) => {
      useSafeCharm = checked;
    },
    onToggleMinimap: (enabled: boolean) => {
      setShowMinimapPref(enabled);
      hapticTap(false);
    },
    onToggleWeather: (enabled: boolean) => {
      setShowWeatherPref(enabled);
      hapticTap(false);
    },
    onToggleThirdJobAura: (enabled: boolean) => {
      setShowThirdJobAuraPref(enabled);
      hapticTap(false);
    },
    onToggleProximitySigns: (enabled: boolean) => {
      setShowProximitySignsPref(enabled);
      hapticTap(false);
    },
    onToggleDayNightCycle: (enabled: boolean) => {
      setDayNightPref(enabled);
      hapticTap(false);
    },
    onToggleReducedShake: (enabled: boolean) => {
      setReducedShakePref(enabled);
      hapticTap(false);
    },
    onChangeDamageTextScale: (scale: 'compact' | 'normal' | 'large') => {
      setDamageTextScalePref(scale);
      hapticTap(false);
    },
    onChangeUiFontScale: (scale: 1 | 1.15 | 1.3) => {
      applyUiFontScale(scale);
      hapticTap(false);
    },
    onToggleColorblindMode: (enabled: boolean) => {
      setColorblindPref(enabled);
      hapticTap(false);
    },
    onToggleLeftHandedHud: (enabled: boolean) => {
      setLeftHandedPref(enabled);
      hapticTap(false);
    },
    onToggleCombatMeter: (enabled: boolean) => {
      showCombatMeter = enabled;
      try {
        window.localStorage.setItem(SHOW_COMBAT_METER_KEY, enabled ? 'true' : 'false');
      } catch {
        // ignore storage errors
      }
      refreshCombatMeterUi();
      hapticTap(false);
    },
    onToggleTapGroundToWalk: (enabled: boolean) => {
      setTapGroundToWalkPref(enabled);
      hapticTap(false);
      renderGameWindow('settings');
    },
    onChangeMinimapScale: (scale: number) => {
      setMinimapScalePref(scale);
    },
    onToggleSound: (enabled: boolean) => {
      audio.setEnabled(enabled);
      syncSoundButtons();
    },
    onChangeSfxVolume: (volume: number) => {
      audio.setVolume(volume);
    },
    onToggleMusic: (enabled: boolean) => {
      music.setEnabled(enabled);
      syncMusicUi();
    },
    onChangeMusicVolume: (volume: number) => {
      music.setVolume(volume);
    },
    onPreviewMusicTrack: (trackId: string | null) => {
      music.previewTrack(trackId as MusicTrackId | null);
      syncMusicUi();
      renderGameWindow('settings');
    },
    onChangeMusicQuality: (mode: 'studio' | 'synth') => {
      music.setQualityMode(mode);
      syncMusicUi();
      renderGameWindow('settings');
    },
    onToggleDynamicCombatMusic: (enabled: boolean) => {
      music.setDynamicCombatEnabled(enabled);
      renderGameWindow('settings');
    },
    onToggleCombatPreview: (active: boolean) => {
      music.setCombatPreview(active);
      renderGameWindow('settings');
    },
    onPreviewSfxFanfare: (stingId) => {
      audio.playStudioFanfarePreview(stingId);
    },
    onCycleZoom: () => {
      syncZoomLabels(renderer.cycleZoom());
      hapticTap(false);
      renderGameWindow('settings');
    },
    onChangeHudLayout: (pref: HudLayoutPref) => {
      setHudLayoutPref(pref);
      hapticTap(false);
      renderGameWindow('settings');
    },
    onStartWhisper: (targetName: string) => {
      startWhisperTo(targetName);
    },
    onClearChatPrefill: () => {
      chatPrefillText = '';
    },
    onClearCombatLog: () => {
      combatLog.length = 0;
      if (openWindows.has('chat')) renderGameWindow('chat');
    },
    onChangeKeybind: (action: KeybindActionId, key: string) => {
      customKeybinds = { ...customKeybinds, [action]: key.toLowerCase() };
      saveCustomKeybinds(customKeybinds);
      syncKeybindHudHints();
      if (openWindows.has('settings')) renderGameWindow('settings');
    },
    onResetKeybinds: () => {
      customKeybinds = { ...DEFAULT_KEYBINDS };
      saveCustomKeybinds(customKeybinds);
      syncKeybindHudHints();
      if (openWindows.has('settings')) renderGameWindow('settings');
      showToast('Keyboard shortcuts reset to defaults.', 'info');
    },
    activeWaypointZoneId: renderer.getManualWaypoint(),
    onSetWaypoint: (zoneId: string | null) => {
      renderer.setManualWaypoint(zoneId);
      if (openWindows.has('world_map')) renderGameWindow('world_map');
      showToast(
        zoneId
          ? `Compass waypoint set to ${WORLD_MAP_ZONE_MAP[zoneId]?.name ?? zoneId}!`
          : 'Compass waypoint cleared.',
        'info'
      );
    },
    onOpenModal: (nextModal: ModalId) => {
      openGameModal(nextModal);
    },
    isOnlineAccount: Boolean(activeSession && !IS_LOCAL_PLAYTEST_MODE),
    accountEmail: activeSession?.account.email,
    onDeleteAccount: performPermanentAccountDeletion,
    onOpenLegalDoc: openLegalDocModal,
    onOpenReportModal: openPlayerReportModal,
    onBlockPlayer: blockPlayerAndPurge,
    onClose: () => closeGameWindow(winId)
  };
}

function renderGameWindow(id: ModalId): void {
  const win = openWindows.get(id);
  if (!win || !selfPlayer) return;

  const activeEl = document.activeElement;
  const preservedSearchId =
    activeEl &&
    win.bodyEl.contains(activeEl) &&
    (activeEl.id === 'quest-search-input' ||
      activeEl.id === 'bank-search-input' ||
      activeEl.id === 'bag-search-input' ||
      activeEl.id === 'collection-search-input' ||
      activeEl.id === 'bestiary-search-input' ||
      activeEl.id === 'ge-search-input' ||
      activeEl.id === 'ge-bo-search')
      ? activeEl.id
      : null;
  const focusedSearch = preservedSearchId
    ? {
        id: preservedSearchId,
        start: (activeEl as HTMLInputElement).selectionStart ?? (activeEl as HTMLInputElement).value.length,
        end: (activeEl as HTMLInputElement).selectionEnd ?? (activeEl as HTMLInputElement).value.length
      }
    : null;

  const hadChatPrefill = id === 'chat' && Boolean(chatPrefillText);
  const existingChatInput = id === 'chat' ? win.bodyEl.querySelector<HTMLInputElement>('#chat-input') : null;
  const preservedChat =
    existingChatInput && !hadChatPrefill
      ? {
          value: existingChatInput.value,
          focused: activeEl === existingChatInput,
          start: existingChatInput.selectionStart ?? existingChatInput.value.length,
          end: existingChatInput.selectionEnd ?? existingChatInput.value.length
        }
      : null;

  const prevScrollTop = win.scrollEl.scrollTop;
  win.titleEl.textContent = getModalTitle(id);
  renderTutorialWindowGuide(win);
  renderModalContent(win.bodyEl, id, buildModalContext(id));
  win.scrollEl.scrollTop = prevScrollTop;

  if (focusedSearch) {
    const nextInput = win.bodyEl.querySelector<HTMLInputElement>(`#${focusedSearch.id}`);
    if (nextInput) {
      nextInput.focus();
      nextInput.setSelectionRange(focusedSearch.start, focusedSearch.end);
    }
  }

  if (preservedChat) {
    const nextChat = win.bodyEl.querySelector<HTMLInputElement>('#chat-input');
    if (nextChat) {
      nextChat.value = preservedChat.value;
      if (preservedChat.focused) {
        nextChat.focus();
        nextChat.setSelectionRange(preservedChat.start, preservedChat.end);
      }
    }
  }
  if (isOnActiveTutorial()) {
    scheduleTutorialArrowSync();
  }
}

function renderOpenModal(force: boolean): void {
  if (openWindows.size === 0 || !selfPlayer) return;
  if (force) lastModalRenderSig = '';
  const activeEl = document.activeElement;

  for (const [id, win] of openWindows) {
    if (!force && STATIC_LIVE_SKIP_WINDOWS.has(id)) {
      continue;
    }
    if (!force && id === 'world_map' && modalUiState.worldMapInteracting) {
      continue;
    }
    if (
      !force &&
      activeEl &&
      win.bodyEl.contains(activeEl) &&
      (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA') &&
      activeEl.id !== 'quest-search-input'
    ) {
      continue;
    }
    renderGameWindow(id);
  }
}

function syncQuickSlotButton(btn: HTMLButtonElement, iconEl: HTMLElement, countEl: HTMLElement, keyLabel: string, templateId: string, qty: number): void {
  const isMpSlot = keyLabel === 'E';
  const tpl = templateId ? ITEM_TEMPLATES[templateId] : null;
  const theme = getConsumableTheme(templateId, isMpSlot ? 'mp' : 'hp');
  btn.style.background = `radial-gradient(circle at 30% 25%, ${theme.bg2} 0%, ${theme.bg} 84%)`;
  btn.style.borderColor = theme.rim;
  btn.style.color = theme.fg;
  if (!tpl) {
    btn.title = isMpSlot
      ? 'MP Quickslot (E) — Empty. Brew Sapphire Potions at an Alchemy Cauldron and bind them in your Bag!'
      : 'Food Quickslot (Q) — Empty. Cook fish and bind Food in your Bag for 1-tap HP healing!';
    const emptyKey = `__empty_${keyLabel}`;
    if (iconEl.dataset.tplId !== emptyKey) {
      iconEl.dataset.tplId = emptyKey;
      iconEl.innerHTML = `<span class="flask-empty-tag">${isMpSlot ? 'MP' : 'FOOD'}</span>`;
    }
    countEl.textContent = '—';
    btn.classList.add('empty-flask', 'is-unbound');
    return;
  }
  btn.title = `${tpl.name} (${keyLabel}) — ${tpl.description}`;
  const spriteSrc = getItemSpriteDataUrl(templateId);
  if (iconEl.dataset.tplId !== templateId) {
    iconEl.dataset.tplId = templateId;
    iconEl.innerHTML = `<img src="${spriteSrc}" alt="" class="flask-item-sprite" draggable="false" />`;
  }
  countEl.textContent = String(qty);
  btn.classList.remove('is-unbound');
  btn.classList.toggle('empty-flask', qty <= 0);
}

function escapeHudHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatBuffTimeShort(secs: number): string {
  if (secs >= 60) {
    const m = Math.floor(secs / 60);
    return `${m}m`;
  }
  return `${secs}s`;
}

function formatBuffStatPills(b: ActiveBuff): string[] {
  const pills: string[] = [];
  if (b.attackBonus) pills.push(`${b.attackBonus > 0 ? '+' : ''}${b.attackBonus} ATK`);
  if (b.magicBonus) pills.push(`${b.magicBonus > 0 ? '+' : ''}${b.magicBonus} MAG`);
  if (b.defenseBonus) pills.push(`${b.defenseBonus > 0 ? '+' : ''}${b.defenseBonus} DEF`);
  if (b.critBonus) pills.push(`${b.critBonus > 0 ? '+' : ''}${b.critBonus}% Crit`);
  if (b.damageReductionPct) pills.push(`-${Math.round(b.damageReductionPct * 100)}% Dmg Taken`);
  if (b.moveSpeedBonus) {
    const pct = Math.round(b.moveSpeedBonus * 100);
    pills.push(`${pct > 0 ? '+' : ''}${pct}% Move Speed`);
  }
  if (b.hpRegenPerTick) pills.push(`+${b.hpRegenPerTick} HP / 2s`);
  if (b.mpRegenPerTick) pills.push(`+${b.mpRegenPerTick} MP / 2s`);
  if (b.dotDamagePerTick) pills.push(`-${b.dotDamagePerTick} HP / 2s`);
  if (b.xpBonusPct) {
    const xpPct = Math.round(b.xpBonusPct * 100);
    pills.push(`${xpPct > 0 ? '+' : ''}${xpPct}% XP`);
  }
  if (b.gatherSpeedBonus) {
    pills.push(`+${Math.round(b.gatherSpeedBonus * 100)}% Gather Speed`);
  }
  if (b.doubleHarvestChance) {
    pills.push(`+${Math.round(b.doubleHarvestChance * 100)}% Double Harvest`);
  }
  if (b.fortuneBonus) pills.push('2× Gold & Drop Luck');
  return pills;
}

interface TargetStatusPillSpec {
  id: string;
  glyph: string;
  short: string;
  name: string;
  color: string;
  bg: string;
  secs?: number;
  desc: string;
}

function buildTargetStatusPills(mon: MonsterState, serverNow: number): TargetStatusPillSpec[] {
  const list: TargetStatusPillSpec[] = [];
  if ((mon.bossPhase ?? 1) >= 2) {
    list.push({
      id: 'phase2',
      glyph: '🔥',
      short: 'P2',
      name: 'Boss Phase 2 (Enraged)',
      color: '#fb923c',
      bg: 'rgba(154, 52, 18, 0.45)',
      desc: 'Boss entered Phase 2! Faster attack cadence and summoned reinforcements.'
    });
  }
  if ((mon.eliteShieldHp ?? 0) > 0) {
    list.push({
      id: 'ward',
      glyph: '🛡',
      short: `W:${mon.eliteShieldHp}`,
      name: 'Arcane Ward Shield',
      color: '#c084fc',
      bg: 'rgba(88, 28, 135, 0.45)',
      desc: `Protective ward absorbs ${mon.eliteShieldHp} damage before HP is reduced.`
    });
  }
  if ((mon.vulnerableUntil ?? 0) > serverNow) {
    list.push({
      id: 'vuln',
      glyph: '⚡',
      short: '+25%',
      name: 'Vulnerable (Interrupted)',
      color: '#38bdf8',
      bg: 'rgba(12, 74, 110, 0.5)',
      secs: Math.max(1, Math.ceil((mon.vulnerableUntil! - serverNow) / 1000)),
      desc: 'Channeled cast was interrupted! Takes +25% bonus damage from all hits.'
    });
  }
  if ((mon.exposedUntil ?? 0) > serverNow) {
    list.push({
      id: 'exposed',
      glyph: '◎',
      short: 'MARK',
      name: 'Exposed Weak Point',
      color: '#facc15',
      bg: 'rgba(113, 63, 18, 0.48)',
      secs: Math.max(1, Math.ceil((mon.exposedUntil! - serverNow) / 1000)),
      desc: 'Marked target takes +20% bonus damage from incoming attacks.'
    });
  }
  if ((mon.chilledUntil ?? 0) > serverNow) {
    list.push({
      id: 'chill',
      glyph: '❄',
      short: 'ICE',
      name: 'Chilled',
      color: '#67e8f9',
      bg: 'rgba(14, 116, 144, 0.44)',
      secs: Math.max(1, Math.ceil((mon.chilledUntil! - serverNow) / 1000)),
      desc: 'Slowed by frost. Vulnerable to Shatter & Thermal Shock elemental combos.'
    });
  }
  if ((mon.burningUntil ?? 0) > serverNow) {
    list.push({
      id: 'burn',
      glyph: '🜂',
      short: 'BRN',
      name: 'Burning',
      color: '#f97316',
      bg: 'rgba(154, 52, 18, 0.44)',
      secs: Math.max(1, Math.ceil((mon.burningUntil! - serverNow) / 1000)),
      desc: 'Engulfed in flames, suffering periodic fire damage over time.'
    });
  }
  if ((mon.poisonedUntil ?? 0) > serverNow) {
    list.push({
      id: 'poison',
      glyph: '☠',
      short: 'PSN',
      name: 'Poisoned',
      color: '#4ade80',
      bg: 'rgba(20, 83, 45, 0.48)',
      secs: Math.max(1, Math.ceil((mon.poisonedUntil! - serverNow) / 1000)),
      desc: 'Afflicted with venom, taking periodic poison damage over time.'
    });
  }
  if ((mon.bleedingUntil ?? 0) > serverNow) {
    list.push({
      id: 'bleed',
      glyph: '🩸',
      short: 'BLD',
      name: 'Bleeding',
      color: '#fb7185',
      bg: 'rgba(136, 19, 55, 0.48)',
      secs: Math.max(1, Math.ceil((mon.bleedingUntil! - serverNow) / 1000)),
      desc: 'Open wounds deal bleed damage over time and empower Rend combos.'
    });
  }
  if ((mon.staggeredUntil ?? 0) > serverNow) {
    list.push({
      id: 'stagger',
      glyph: '★',
      short: 'STUN',
      name: 'Staggered',
      color: '#fde047',
      bg: 'rgba(113, 63, 18, 0.46)',
      secs: Math.max(1, Math.ceil((mon.staggeredUntil! - serverNow) / 1000)),
      desc: 'Attack rhythm delayed by a heavy critical strike or interrupt.'
    });
  }
  return list;
}

function renderTargetStatusPopover(statuses: TargetStatusPillSpec[]): void {
  if (!inspectedTargetStatusId) {
    if (!targetStatusPopover.hidden) {
      targetStatusPopover.hidden = true;
      targetStatusPopover.innerHTML = '';
    }
    return;
  }
  const spec = statuses.find((s) => s.id === inspectedTargetStatusId);
  if (!spec) {
    inspectedTargetStatusId = null;
    targetStatusPopover.hidden = true;
    targetStatusPopover.innerHTML = '';
    return;
  }
  targetStatusPopover.hidden = false;
  targetStatusPopover.className = 'buff-popover target-status-popover is-debuff';
  targetStatusPopover.innerHTML = `
    <div class="buff-pop-head">
      <span class="buff-pop-icon" style="color:${spec.color}; background:${spec.bg}; border-color:${spec.color}88;">${spec.glyph}</span>
      <div class="buff-pop-title-col">
        <strong class="buff-pop-name">${escapeHudHtml(spec.name)}</strong>
        <div class="buff-pop-badges">
          <span class="buff-pop-kind kind-debuff">TARGET EFFECT</span>
          ${spec.secs ? `<span class="buff-pop-timer">${spec.secs}s remaining</span>` : ''}
        </div>
      </div>
      <button type="button" class="buff-pop-close" data-close-target-status-pop="1" aria-label="Close">✕</button>
    </div>
    <div class="buff-pop-desc">${escapeHudHtml(spec.desc)}</div>
  `;
}

function renderStatusPopover(activeBuffs: ActiveBuff[], serverNow: number): void {
  if (!inspectedBuffId) {
    if (!buffPopover.hidden) {
      buffPopover.hidden = true;
      buffPopover.innerHTML = '';
    }
    return;
  }
  const buff = activeBuffs.find((b) => b.id === inspectedBuffId);
  if (!buff) {
    inspectedBuffId = null;
    buffPopover.hidden = true;
    buffPopover.innerHTML = '';
    return;
  }
  const vis = getStatusEffectVisual(buff);
  const secs = Math.max(1, Math.ceil((buff.expiresAt - serverNow) / 1000));
  const pills = formatBuffStatPills(buff);
  const desc = buff.description ?? (vis.isDebuff ? 'Negative status affliction.' : 'Active beneficial effect.');

  buffPopover.hidden = false;
  buffPopover.className = `buff-popover ${vis.isDebuff ? 'is-debuff' : 'is-buff'}`;
  buffPopover.innerHTML = `
    <div class="buff-pop-head">
      <span class="buff-pop-icon" style="color:${vis.color}; background:${vis.bg}; border-color:${vis.color}88;">${vis.svgHtml}</span>
      <div class="buff-pop-title-col">
        <strong class="buff-pop-name">${escapeHudHtml(buff.name)}</strong>
        <div class="buff-pop-badges">
          <span class="buff-pop-kind ${vis.isDebuff ? 'kind-debuff' : 'kind-buff'}">${vis.isDebuff ? 'DEBUFF' : 'BUFF'}</span>
          <span class="buff-pop-timer">${secs}s remaining</span>
        </div>
      </div>
      <button type="button" class="buff-pop-close" data-close-buff-pop="1" aria-label="Close">✕</button>
    </div>
    <div class="buff-pop-desc">${escapeHudHtml(desc)}</div>
    ${
      pills.length > 0
        ? `<div class="buff-pop-stats">${pills
            .map((p) => `<span class="buff-pop-stat-pill ${vis.isDebuff ? 'is-debuff' : ''}">${escapeHudHtml(p)}</span>`)
            .join('')}</div>`
        : ''
    }
    ${buff.sourceName ? `<div class="buff-pop-source">${escapeHudHtml(buff.sourceName)}</div>` : ''}
  `;
}

hudBuffs.addEventListener('click', (ev) => {
  const btn = (ev.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-buff-id]');
  if (!btn || !selfPlayer) return;
  ev.stopPropagation();
  const id = btn.dataset.buffId ?? null;
  inspectedBuffId = inspectedBuffId === id ? null : id;
  hapticTap(false);
  lastBuffSig = '';
  updateHud();
});

buffPopover.addEventListener('click', (ev) => {
  ev.stopPropagation();
  const closeBtn = (ev.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-close-buff-pop]');
  if (closeBtn) {
    inspectedBuffId = null;
    lastBuffSig = '';
    updateHud();
  }
});

document.addEventListener('pointerdown', (ev) => {
  const target = ev.target as Node | null;
  if (inspectedBuffId) {
    if (!target || (!hudBuffs.contains(target) && !buffPopover.contains(target))) {
      inspectedBuffId = null;
      lastBuffSig = '';
      buffPopover.hidden = true;
      buffPopover.innerHTML = '';
    }
  }
  if (inspectedTargetStatusId) {
    if (!target || !targetStatusWrap.contains(target)) {
      inspectedTargetStatusId = null;
      lastTargetStatusSig = '';
      targetStatusPopover.hidden = true;
      targetStatusPopover.innerHTML = '';
    }
  }
  if (inspectedRealmEvent) {
    if (!target || !realmEventsWrap.contains(target)) {
      closeRealmEventPopover();
    }
  }
  if (actionPopoverPlayer && playerActionPopover && (!target || !playerActionPopover.contains(target))) {
    // Allow canvas tap handler to replace/close it; dismiss if tapping elsewhere in HUD
    if (target && target !== canvas) {
      hidePlayerActionPopover();
    }
  }
  if (activeSignpostPortal && signpostPopover && (!target || !signpostPopover.contains(target))) {
    if (target && target !== canvas) {
      hideSignpostPopover();
    }
  }
});

inviteBanner.addEventListener('click', (ev) => {
  const btn = (ev.target as HTMLElement | null)?.closest<HTMLButtonElement>('button');
  if (!btn) return;
  if (btn.dataset.bannerAcceptTrade) {
    network.send({ type: 'trade_respond', fromPlayerId: btn.dataset.bannerAcceptTrade, accept: true });
    hapticTap(false);
  } else if (btn.dataset.bannerDeclineTrade) {
    network.send({ type: 'trade_respond', fromPlayerId: btn.dataset.bannerDeclineTrade, accept: false });
    hapticTap(false);
  } else if (btn.dataset.bannerAcceptParty) {
    network.send({ type: 'party_respond_invite', partyId: btn.dataset.bannerAcceptParty, accept: true });
    hapticTap(false);
  } else if (btn.dataset.bannerDeclineParty) {
    network.send({ type: 'party_respond_invite', partyId: btn.dataset.bannerDeclineParty, accept: false });
    hapticTap(false);
  } else if (btn.dataset.bannerAcceptGuild) {
    network.send({ type: 'guild_respond_invite', guildId: btn.dataset.bannerAcceptGuild, accept: true });
    hapticTap(false);
  } else if (btn.dataset.bannerDeclineGuild) {
    network.send({ type: 'guild_respond_invite', guildId: btn.dataset.bannerDeclineGuild, accept: false });
    hapticTap(false);
  }
});

function renderInviteBanner(): void {
  const tInv = pendingTradeInvites[0];
  const pInv = !tInv ? pendingPartyInvites[0] : undefined;
  const gInv = !tInv && !pInv ? pendingGuildInvites[0] : undefined;
  const sig = tInv
    ? `t:${tInv.fromPlayerId}:${tInv.sentAt}`
    : pInv
      ? `p:${pInv.partyId}:${pInv.sentAt}`
      : gInv
        ? `g:${gInv.guildId}:${gInv.sentAt}`
        : '';
  if (sig === lastInviteBannerSig) return;
  lastInviteBannerSig = sig;

  if (isOnTutorialIsland() || (!tInv && !pInv && !gInv)) {
    inviteBanner.hidden = true;
    inviteBanner.innerHTML = '';
    return;
  }

  inviteBanner.hidden = false;
  if (tInv) {
    inviteBanner.innerHTML = `
      <span class="invite-banner-text"><strong>${escapeHudHtml(tInv.fromName)}</strong> (Lv.${tInv.fromLevel}) wants to <strong>Trade</strong> with you!</span>
      <span class="invite-banner-actions">
        <button type="button" class="invite-btn-accept" data-banner-accept-trade="${escapeHudHtml(tInv.fromPlayerId)}">Accept Trade</button>
        <button type="button" class="invite-btn-decline" data-banner-decline-trade="${escapeHudHtml(tInv.fromPlayerId)}">Decline</button>
      </span>`;
  } else if (pInv) {
    inviteBanner.innerHTML = `
      <span class="invite-banner-text"><strong>${escapeHudHtml(pInv.inviterName)}</strong> invited you to party <strong>${escapeHudHtml(pInv.partyName)}</strong></span>
      <span class="invite-banner-actions">
        <button type="button" class="invite-btn-accept" data-banner-accept-party="${pInv.partyId}">Accept</button>
        <button type="button" class="invite-btn-decline" data-banner-decline-party="${pInv.partyId}">Decline</button>
      </span>`;
  } else if (gInv) {
    inviteBanner.innerHTML = `
      <span class="invite-banner-text"><strong>${escapeHudHtml(gInv.inviterName)}</strong> invited you to Guild <strong style="color:${escapeHudHtml(gInv.guildColor)}">[${escapeHudHtml(gInv.guildTag)}] ${escapeHudHtml(gInv.guildName)}</strong></span>
      <span class="invite-banner-actions">
        <button type="button" class="invite-btn-accept" data-banner-accept-guild="${gInv.guildId}">Join</button>
        <button type="button" class="invite-btn-decline" data-banner-decline-guild="${gInv.guildId}">Decline</button>
      </span>`;
  }
}

type LifeSkillBarKey =
  | 'fishing'
  | 'woodcutting'
  | 'mining'
  | 'cooking'
  | 'smithing'
  | 'fletching'
  | 'crafting'
  | 'herblore'
  | 'runecrafting'
  | 'wayfaring'
  | 'farming'
  | 'ranching';

const LIFE_SKILL_BAR_KEYS: LifeSkillBarKey[] = [
  'fishing',
  'woodcutting',
  'mining',
  'cooking',
  'smithing',
  'fletching',
  'crafting',
  'herblore',
  'runecrafting',
  'wayfaring',
  'farming',
  'ranching'
];

const LIFE_SKILL_BAR_META: Record<
  LifeSkillBarKey,
  { label: string; iconKey: PixelIconKey; gradient: string; color: string; border: string }
> = {
  fishing: {
    label: 'Fishing',
    iconKey: 'node_fish',
    gradient: 'linear-gradient(90deg, #0284c7, #38bdf8, #7dd3fc)',
    color: '#7dd3fc',
    border: 'rgba(125, 211, 252, 0.55)'
  },
  woodcutting: {
    label: 'Woodcutting',
    iconKey: 'node_axe',
    gradient: 'linear-gradient(90deg, #15803d, #4ade80, #bef264)',
    color: '#86efac',
    border: 'rgba(134, 239, 172, 0.55)'
  },
  mining: {
    label: 'Mining',
    iconKey: 'node_pickaxe',
    gradient: 'linear-gradient(90deg, #c2410c, #fb923c, #fde68a)',
    color: '#fdba74',
    border: 'rgba(251, 146, 60, 0.55)'
  },
  cooking: {
    label: 'Cooking',
    iconKey: 'node_fire',
    gradient: 'linear-gradient(90deg, #b45309, #f59e0b, #fde047)',
    color: '#fcd34d',
    border: 'rgba(251, 191, 36, 0.55)'
  },
  smithing: {
    label: 'Smithing',
    iconKey: 'node_anvil',
    gradient: 'linear-gradient(90deg, #be185d, #f472b6, #fbcfe8)',
    color: '#f9a8d4',
    border: 'rgba(244, 114, 182, 0.55)'
  },
  fletching: {
    label: 'Fletching',
    iconKey: 'node_fletch',
    gradient: 'linear-gradient(90deg, #0f766e, #2dd4bf, #99f6e4)',
    color: '#5eead4',
    border: 'rgba(45, 212, 191, 0.55)'
  },
  crafting: {
    label: 'Crafting',
    iconKey: 'node_craft',
    gradient: 'linear-gradient(90deg, #b45309, #fbbf24, #fef08a)',
    color: '#fcd34d',
    border: 'rgba(251, 191, 36, 0.55)'
  },
  herblore: {
    label: 'Herblore',
    iconKey: 'node_herb',
    gradient: 'linear-gradient(90deg, #047857, #34d399, #a7f3d0)',
    color: '#6ee7b7',
    border: 'rgba(52, 211, 153, 0.55)'
  },
  runecrafting: {
    label: 'Enchanting',
    iconKey: 'node_rune',
    gradient: 'linear-gradient(90deg, #6d28d9, #a78bfa, #ddd6fe)',
    color: '#c4b5fd',
    border: 'rgba(167, 139, 250, 0.55)'
  },
  wayfaring: {
    label: 'Wayfaring',
    iconKey: 'node_wayfare',
    gradient: 'linear-gradient(90deg, #047857, #10b981, #6ee7b7)',
    color: '#6ee7b7',
    border: 'rgba(52, 211, 153, 0.55)'
  },
  farming: {
    label: 'Farming',
    iconKey: 'node_farm',
    gradient: 'linear-gradient(90deg, #4d7c0f, #84cc16, #d9f99d)',
    color: '#bef264',
    border: 'rgba(132, 204, 22, 0.55)'
  },
  ranching: {
    label: 'Ranching',
    iconKey: 'node_ranch',
    gradient: 'linear-gradient(90deg, #c2410c, #fb923c, #fed7aa)',
    color: '#fdba74',
    border: 'rgba(251, 146, 60, 0.55)'
  }
};

const SKILLING_BAR_IDLE_MS = 10_000;
let trackedXpCharId: string | null = null;
let trackedHeroXp: { level: number; xp: number; xpToNext: number } | null = null;
let trackedLifeSkills: Partial<Record<LifeSkillBarKey, { level: number; xp: number; xpToNext: number }>> = {};
let activeSkillingBarKey: LifeSkillBarKey | null = null;
let lastSkillingXpGain: Partial<Record<LifeSkillBarKey, number>> = {};
let skillingTooltipOpen = false;
let skillingBarHideTimer: number | null = null;
let skillingBarFadeTimer: number | null = null;

function clearSkillingBarTimers(): void {
  if (skillingBarHideTimer !== null) {
    window.clearTimeout(skillingBarHideTimer);
    skillingBarHideTimer = null;
  }
  if (skillingBarFadeTimer !== null) {
    window.clearTimeout(skillingBarFadeTimer);
    skillingBarFadeTimer = null;
  }
}

function hideSkillingBarImmediate(): void {
  clearSkillingBarTimers();
  activeSkillingBarKey = null;
  skillingTooltipOpen = false;
  hudSkillingBarWrap.hidden = true;
  hudSkillingBarWrap.classList.remove('is-fading');
  hudSkillingTooltip.hidden = true;
  hudSkillingBar.setAttribute('aria-expanded', 'false');
  hudSkillingPopAnchor.innerHTML = '';
}

function resetXpHudTracking(player: PlayerState | null): void {
  hideSkillingBarImmediate();
  charXpPopAnchor.innerHTML = '';
  lastSkillingXpGain = {};
  if (!player) {
    trackedXpCharId = null;
    trackedHeroXp = null;
    trackedLifeSkills = {};
    return;
  }
  trackedXpCharId = player.id;
  trackedHeroXp = { level: player.level, xp: player.xp, xpToNext: player.xpToNext };
  trackedLifeSkills = {};
  for (const key of LIFE_SKILL_BAR_KEYS) {
    const sk = player.skills[key];
    if (sk) {
      trackedLifeSkills[key] = { level: sk.level, xp: sk.xp, xpToNext: sk.xpToNext };
    }
  }
}

function flashXpTrack(trackEl: HTMLElement, color?: string): void {
  if (color) trackEl.style.color = color;
  trackEl.classList.remove('is-xp-flash');
  void trackEl.offsetWidth;
  trackEl.classList.add('is-xp-flash');
}

function spawnHudXpSidePop(anchorEl: HTMLElement, text: string, color: string, isLevelUp = false): void {
  // Keep rapid bursts clean and readable by staggering vertically and capping concurrent pops
  while (anchorEl.childElementCount >= 4 && anchorEl.firstElementChild) {
    anchorEl.firstElementChild.remove();
  }
  const staggerPx = -anchorEl.childElementCount * 13;
  const pop = document.createElement('span');
  pop.className = `hud-xp-side-pop${isLevelUp ? ' is-levelup' : ''}`;
  pop.style.color = color;
  pop.style.setProperty('--xp-stagger', `${staggerPx}px`);
  pop.textContent = text;
  anchorEl.appendChild(pop);
  window.setTimeout(() => {
    pop.remove();
  }, 1100);
}

function renderActiveSkillingBar(): void {
  if (!selfPlayer || !activeSkillingBarKey) return;
  const meta = LIFE_SKILL_BAR_META[activeSkillingBarKey];
  const sk = selfPlayer.skills[activeSkillingBarKey];
  if (!sk) return;

  const pct = Math.max(0, Math.min(100, (sk.xp / Math.max(1, sk.xpToNext)) * 100));
  const remaining = Math.max(0, sk.xpToNext - sk.xp);
  const lastGain = lastSkillingXpGain[activeSkillingBarKey];

  hudSkillingBarWrap.style.setProperty('--skilling-border', meta.border);
  hudSkillingBarWrap.style.setProperty('--skilling-color', meta.color);
  hudSkillingBarWrap.style.setProperty('--skilling-grad', meta.gradient);
  if (hudSkillingIcon.dataset.iconKey !== meta.iconKey) {
    hudSkillingIcon.dataset.iconKey = meta.iconKey;
    hudSkillingIcon.src = getPixelIconDataUrl(meta.iconKey);
  }
  hudSkillingFill.style.width = `${pct}%`;
  hudSkillingBar.setAttribute('aria-label', `${meta.label} Level ${sk.level} (${Math.round(pct)}%)`);
  hudSkillingBar.setAttribute('aria-expanded', String(skillingTooltipOpen));

  if (skillingTooltipOpen) {
    const ratePart = lastGain ? ` · +${lastGain}/act` : '';
    hudSkillingTooltip.innerHTML = `<strong style="color:${meta.color}">${meta.label} Lv.${sk.level}</strong> · ${sk.xp}/${sk.xpToNext} XP <span style="color:#fde68a">(${remaining} to Lv.${sk.level + 1}${ratePart})</span>`;
    hudSkillingTooltip.hidden = false;
  } else {
    hudSkillingTooltip.hidden = true;
  }
}

function scheduleSkillingBarAutoHide(): void {
  clearSkillingBarTimers();
  if (!activeSkillingBarKey) return;
  skillingBarHideTimer = window.setTimeout(() => {
    skillingBarHideTimer = null;
    if (skillingUi.isFishingActive() || skillingUi.isWoodcuttingActive()) {
      scheduleSkillingBarAutoHide();
      return;
    }
    skillingTooltipOpen = false;
    hudSkillingTooltip.hidden = true;
    hudSkillingBar.setAttribute('aria-expanded', 'false');
    hudSkillingBarWrap.classList.add('is-fading');
    skillingBarFadeTimer = window.setTimeout(() => {
      skillingBarFadeTimer = null;
      hudSkillingBarWrap.hidden = true;
      hudSkillingBarWrap.classList.remove('is-fading');
      activeSkillingBarKey = null;
    }, 260);
  }, SKILLING_BAR_IDLE_MS);
}

function showActiveSkillingBar(skillKey: LifeSkillBarKey): void {
  const switchedSkill = activeSkillingBarKey !== skillKey;
  activeSkillingBarKey = skillKey;
  if (switchedSkill) {
    skillingTooltipOpen = false;
  }
  clearSkillingBarTimers();
  hudSkillingBarWrap.classList.remove('is-fading');
  hudSkillingBarWrap.hidden = false;
  renderActiveSkillingBar();
  scheduleSkillingBarAutoHide();
}

function syncHudXpAndSkillingBar(player: PlayerState): void {
  if (trackedXpCharId !== player.id || !trackedHeroXp) {
    resetXpHudTracking(player);
    return;
  }

  // 1. Main character XP side-pop right next to the existing slim XP bar
  const heroDelta = computeXpGainDelta({
    prevLevel: trackedHeroXp.level,
    prevXp: trackedHeroXp.xp,
    prevXpToNext: trackedHeroXp.xpToNext,
    nextLevel: player.level,
    nextXp: player.xp,
    xpForLevel: xpForNextLevel
  });
  const heroLeveled = player.level > trackedHeroXp.level;
  trackedHeroXp = { level: player.level, xp: player.xp, xpToNext: player.xpToNext };
  let xpLogged = false;
  if (heroDelta > 0) {
    const popColor = heroLeveled ? '#fde047' : '#86efac';
    const popLabel = heroLeveled ? `+${heroDelta} XP ★ Lv.${player.level}` : `+${heroDelta} XP`;
    flashXpTrack(barXpWrap, popColor);
    spawnHudXpSidePop(charXpPopAnchor, popLabel, popColor, heroLeveled);
    combatLog.push({
      id: `cl_${++combatLogSeq}`,
      category: 'xp',
      text: heroLeveled ? `Gained +${heroDelta} XP — reached Lv.${player.level}!` : `Gained +${heroDelta} XP.`,
      color: popColor,
      timestamp: Date.now()
    });
    if (combatLog.length > MAX_COMBAT_LOG_ENTRIES) combatLog.shift();
    xpLogged = true;
  }

  // 2. Dynamic minimal skilling XP bar & side-pop for all 7 life skills
  for (const key of LIFE_SKILL_BAR_KEYS) {
    const cur = player.skills[key];
    if (!cur) continue;
    const prev = trackedLifeSkills[key];
    if (prev) {
      const skillDelta = computeXpGainDelta({
        prevLevel: prev.level,
        prevXp: prev.xp,
        prevXpToNext: prev.xpToNext,
        nextLevel: cur.level,
        nextXp: cur.xp,
        xpForLevel: skillXpForNext
      });
      if (skillDelta > 0) {
        const meta = LIFE_SKILL_BAR_META[key];
        const skillLeveled = cur.level > prev.level;
        const popColor = skillLeveled ? '#fde047' : meta.color;
        const popLabel = skillLeveled ? `+${skillDelta} XP ★ Lv.${cur.level}` : `+${skillDelta} XP`;
        lastSkillingXpGain[key] = skillDelta;
        showActiveSkillingBar(key);
        flashXpTrack(hudSkillingTrack, popColor);
        spawnHudXpSidePop(hudSkillingPopAnchor, popLabel, popColor, skillLeveled);
        combatLog.push({
          id: `cl_${++combatLogSeq}`,
          category: 'xp',
          text: skillLeveled
            ? `+${skillDelta} ${meta.label} XP — Lv.${cur.level}!`
            : `+${skillDelta} ${meta.label} XP.`,
          color: popColor,
          timestamp: Date.now()
        });
        if (combatLog.length > MAX_COMBAT_LOG_ENTRIES) combatLog.shift();
        xpLogged = true;
      }
    }
    trackedLifeSkills[key] = { level: cur.level, xp: cur.xp, xpToNext: cur.xpToNext };
  }

  if (xpLogged && openWindows.has('chat') && modalUiState.chatModalTab === 'combat') {
    renderGameWindow('chat');
  }

  if (activeSkillingBarKey && !hudSkillingBarWrap.hidden) {
    renderActiveSkillingBar();
  }
}

hudSkillingBar.addEventListener('click', (ev) => {
  ev.stopPropagation();
  if (!activeSkillingBarKey) return;
  skillingTooltipOpen = !skillingTooltipOpen;
  renderActiveSkillingBar();
  scheduleSkillingBarAutoHide();
});

document.addEventListener('pointerdown', (ev) => {
  if (!skillingTooltipOpen) return;
  const target = ev.target as Node | null;
  if (target && hudSkillingBarWrap.contains(target)) return;
  skillingTooltipOpen = false;
  renderActiveSkillingBar();
});

function updateHud(): void {
  if (!selfPlayer) return;
  skillingUi.updateBagCounter(selfPlayer.inventory.length, MAX_INVENTORY_SIZE);
  skillingUi.syncStationCraftPill(selfPlayer, currentSnapshot?.serverTime ?? Date.now());
  skillingUi.syncHaulFromPlayer(selfPlayer);
  const cls = CLASS_DEFS[selfPlayer.classId];
  const subDef = selfPlayer.subClass ? SUBCLASS_DEFS[selfPlayer.subClass] : null;

  const zoneId = currentSnapshot?.zoneId ?? currentMap?.id ?? selfPlayer.zoneId;
  const zoneName = currentSnapshot?.zoneName ?? currentMap?.name ?? 'Valenhold';
  const goldText = `${selfPlayer.gold}g`;
  const jobTier = getPlayerJobTier(selfPlayer);
  const badgeColor = subDef ? subDef.color : jobTier === 0 ? '#d6cbb5' : cls.accentColor;
  setTextIfChanged(hudClassBadge, getPlayerJobBadge(selfPlayer));
  if (hudClassBadge.dataset.badgeColor !== badgeColor) {
    hudClassBadge.dataset.badgeColor = badgeColor;
    hudClassBadge.style.borderColor = badgeColor;
    hudClassBadge.style.color = badgeColor;
  }
  const badgeTitle = subDef
    ? `${subDef.name} (${subDef.title})`
    : jobTier === 0
      ? `Beginner (${cls.name} path • 1st Job at Lv.${FIRST_JOB_UNLOCK_LEVEL})`
      : `${cls.name} (${cls.title})`;
  if (hudClassBadge.title !== badgeTitle) hudClassBadge.title = badgeTitle;
  const displayName = selfPlayer.guildTag ? `[${selfPlayer.guildTag}] ${selfPlayer.name}` : selfPlayer.name;
  setTextIfChanged(hudName, displayName);
  setTextIfChanged(hudLevel, `Lv.${selfPlayer.level}`);
  const showHudModBadge = Boolean(selfPlayer.isModerator);
  if (hudModBadge && hudModBadge.hidden === showHudModBadge) {
    hudModBadge.hidden = !showHudModBadge;
  }
  const showHudFastXp = Boolean(selfPlayer.isModerator && selfPlayer.fastXpEnabled);
  if (hudFastXpPill && hudFastXpPill.hidden === showHudFastXp) {
    hudFastXpPill.hidden = !showHudFastXp;
  }
  setTextIfChanged(hudZone, zoneName);
  setTextIfChanged(hudGold, goldText);
  setTextIfChanged(dockHeroZone, `${displayName} • ${zoneName}`);
  setTextIfChanged(dockGold, goldText);

  if (dockInventoryBtn && dockBadgeInventory) {
    const invCount = selfPlayer.inventory.length;
    const isFull = invCount >= MAX_INVENTORY_SIZE;
    if (invCount > 0) {
      dockBadgeInventory.hidden = false;
      setTextIfChanged(dockBadgeInventory, isFull ? 'FULL' : `${invCount}`);
      dockBadgeInventory.classList.toggle('dock-badge-warn', isFull);
    } else {
      dockBadgeInventory.hidden = true;
    }
  }
  if (dockTalentsBtn && dockBadgeTalents) {
    const pendingAp = Math.max(0, Math.floor(selfPlayer.unspentAp ?? 0));
    if (pendingAp > 0) {
      dockBadgeTalents.hidden = false;
      setTextIfChanged(dockBadgeTalents, `${pendingAp}`);
    } else {
      dockBadgeTalents.hidden = true;
    }
    dockTalentsBtn.classList.toggle('has-points', pendingAp > 0);
  }
  if (dockSpellsBtn && dockBadgeSpells) {
    const pendingSp = Math.max(0, Math.floor(selfPlayer.unspentSp ?? 0));
    if (pendingSp > 0) {
      dockBadgeSpells.hidden = false;
      setTextIfChanged(dockBadgeSpells, `${pendingSp}`);
    } else {
      dockBadgeSpells.hidden = true;
    }
    dockSpellsBtn.classList.toggle('has-points', pendingSp > 0);
  }
  const earlyHero = isTutorialZoneId(selfPlayer.zoneId) || selfPlayer.level < 5;
  if (dockGuildBtn && dockBadgeGuild) {
    const hasGuildInvite = pendingGuildInvites.length > 0;
    if (hasGuildInvite) {
      dockBadgeGuild.hidden = false;
      setTextIfChanged(dockBadgeGuild, `${pendingGuildInvites.length}!`);
      dockBadgeGuild.classList.add('dock-badge-gold');
    } else if (selfPlayer.guildTag) {
      dockBadgeGuild.hidden = false;
      setTextIfChanged(dockBadgeGuild, selfPlayer.guildTag);
      dockBadgeGuild.classList.remove('dock-badge-gold');
    } else {
      dockBadgeGuild.hidden = true;
    }
    dockGuildBtn.classList.toggle('has-points', hasGuildInvite);
    dockGuildBtn.classList.toggle('dock-btn-later', earlyHero && !selfPlayer.guildTag && !hasGuildInvite);
  }
  if (dockPartyBtn && dockBadgeParty) {
    const hasPartyInvite = pendingPartyInvites.length > 0;
    if (hasPartyInvite) {
      dockBadgeParty.hidden = false;
      setTextIfChanged(dockBadgeParty, `${pendingPartyInvites.length}!`);
      dockBadgeParty.classList.add('dock-badge-gold');
    } else {
      dockBadgeParty.hidden = true;
    }
    dockPartyBtn.classList.toggle('has-points', hasPartyInvite);
  }
  if (dockFriendsBtn && dockBadgeFriends) {
    const hasTradeInv = pendingTradeInvites.length > 0;
    const unreadMail = selfPlayer.unreadPlayerMailCount ?? 0;
    const onlineFriends = currentFriends.filter((f) => f.online).length;
    if (hasTradeInv) {
      dockBadgeFriends.hidden = false;
      setTextIfChanged(dockBadgeFriends, `${pendingTradeInvites.length}!`);
      dockBadgeFriends.classList.add('dock-badge-gold');
    } else if (unreadMail > 0) {
      dockBadgeFriends.hidden = false;
      setTextIfChanged(dockBadgeFriends, `${unreadMail}✉`);
      dockBadgeFriends.classList.add('dock-badge-gold');
    } else if (onlineFriends > 0) {
      dockBadgeFriends.hidden = false;
      setTextIfChanged(dockBadgeFriends, `${onlineFriends}`);
      dockBadgeFriends.classList.remove('dock-badge-gold');
    } else {
      dockBadgeFriends.hidden = true;
    }
    dockFriendsBtn.classList.toggle('has-points', hasTradeInv || unreadMail > 0);
  }
  if (dockBadgeSlayer) {
    const task = selfPlayer.slayerTask;
    if (task && task.killed < task.required) {
      dockBadgeSlayer.hidden = false;
      setTextIfChanged(dockBadgeSlayer, `${task.killed}/${task.required}`);
    } else if ((selfPlayer.slayerPoints ?? 0) >= 25) {
      dockBadgeSlayer.hidden = false;
      setTextIfChanged(dockBadgeSlayer, `${selfPlayer.slayerPoints}p`);
    } else {
      dockBadgeSlayer.hidden = true;
    }
  }
  if (dockSlayerBtn) {
    dockSlayerBtn.classList.toggle(
      'dock-btn-later',
      earlyHero && !selfPlayer.slayerTask && (selfPlayer.slayerPoints ?? 0) === 0
    );
  }
  if (dockBadgeQuests) {
    let readyCount = getClaimableDailyBountyCount(selfPlayer.dailyBounties);
    const nowMs = currentSnapshot?.serverTime ?? Date.now();
    const tbState = ensureTownBoardState(selfPlayer.townBoard, nowMs);
    for (const c of tbState.activeContracts) {
      if (!c.claimed && c.progress >= c.target) readyCount++;
    }
    let anyBoardChestReady = false;
    for (const boardId of Object.keys(TOWN_QUEST_BOARDS)) {
      if (getTownBoardReadyCount(selfPlayer, boardId, nowMs).chestReady) {
        anyBoardChestReady = true;
        break;
      }
    }
    if (anyBoardChestReady) readyCount++;
    for (const [qId, rec] of Object.entries(selfPlayer.quests ?? {})) {
      if (rec.status !== 'in_progress') continue;
      const qDef = QUEST_DEFINITIONS[qId];
      if (!qDef || rec.stage !== qDef.stages.length - 1) continue;
      const finalObj = qDef.stages[rec.stage]?.objective;
      if (finalObj?.kind === 'talk_npc') readyCount++;
    }
    if (readyCount > 0) {
      dockBadgeQuests.hidden = false;
      setTextIfChanged(dockBadgeQuests, `${readyCount}!`);
    } else {
      dockBadgeQuests.hidden = true;
    }
  }

  // Play mount/dismount chime on transitions, highlight Menu → Mount while riding, and dim ATK orb while riding
  const curMountId = selfPlayer.activeMountId ?? null;
  if (dockMountBtn) {
    const hasOwnedMount = (selfPlayer.ownedMounts?.length ?? 0) > 0;
    const isRiding = Boolean(curMountId);
    dockMountBtn.classList.toggle('is-open', isRiding);
    dockMountBtn.classList.toggle('active', isRiding);
    const mountKey = (customKeybinds.mount ?? 'v').toUpperCase();
    const nextTitle = isRiding
      ? `Dismount Current Steed (${mountKey})`
      : hasOwnedMount
        ? `Ride Selected Mount (${mountKey})`
        : `Adopt a Mount at Valenhold Pet Sanctuary (${mountKey})`;
    if (dockMountBtn.title !== nextTitle) dockMountBtn.title = nextTitle;
  }
  if (lastKnownMountId !== curMountId) {
    if (lastKnownMountId !== null || curMountId !== null) {
      audio.playMountToggle(Boolean(curMountId));
    }
    lastKnownMountId = curMountId;
  }
  btnAutoAttack.classList.toggle('is-mounted-locked', Boolean(curMountId));
  const unmountHiddenChanged = btnHudUnmount.hidden !== !curMountId;
  btnHudUnmount.hidden = !curMountId;
  if (unmountHiddenChanged) {
    syncHudCenterStackLayout();
  }
  if (curMountId) {
    if (btnHudUnmount.dataset.mountId !== curMountId) {
      btnHudUnmount.dataset.mountId = curMountId;
      hudUnmountIcon.src = getMountSpriteDataUrl(curMountId);
      const mountName = MOUNT_DEFS[curMountId]?.name ?? 'Mount';
      btnHudUnmount.title = `Dismount ${mountName} (${(customKeybinds.mount ?? 'v').toUpperCase()})`;
      btnHudUnmount.setAttribute('aria-label', `Dismount ${mountName}`);
    }
  } else if (btnHudUnmount.dataset.mountId) {
    delete btnHudUnmount.dataset.mountId;
  }
  renderHudChatBox();

  const shieldHp = Math.max(0, Math.round(selfPlayer.shieldHp ?? 0));
  const totalHp = selfPlayer.hp + shieldHp;
  const totalMaxHp = selfPlayer.maxHp + shieldHp;
  const hpPct = Math.max(0, Math.min(100, (selfPlayer.hp / Math.max(1, totalMaxHp)) * 100));
  const shieldPct = Math.max(0, Math.min(100 - hpPct, (shieldHp / Math.max(1, totalMaxHp)) * 100));
  const mpPct = Math.max(0, Math.min(100, (selfPlayer.mp / Math.max(1, selfPlayer.maxMp)) * 100));
  const xpPct = Math.max(0, Math.min(100, (selfPlayer.xp / Math.max(1, selfPlayer.xpToNext)) * 100));

  setStyleWidthIfChanged(barHpFill, `${hpPct.toFixed(1)}%`);
  if (barHpShield) {
    const shieldLeft = `${hpPct.toFixed(1)}%`;
    if (barHpShield.style.left !== shieldLeft) barHpShield.style.left = shieldLeft;
    setStyleWidthIfChanged(barHpShield, `${shieldPct.toFixed(1)}%`);
  }
  setTextIfChanged(barHpText, `HP ${totalHp}/${totalMaxHp}`);
  setStyleWidthIfChanged(barMpFill, `${mpPct.toFixed(1)}%`);
  setTextIfChanged(barMpText, `MP ${selfPlayer.mp}/${selfPlayer.maxMp}`);
  setStyleWidthIfChanged(barXpFill, `${xpPct.toFixed(1)}%`);
  setTextIfChanged(barXpText, `XP ${selfPlayer.xp}/${selfPlayer.xpToNext}`);
  syncHudXpAndSkillingBar(selfPlayer);

  // Show Fishing/Cooking in Mirrorlake, Woodcutting/Cooking in Whisperwood, and Combat Skills everywhere else!
  let chip1Text: string;
  let chip2Text: string;
  if (zoneId === 'mirrorlake') {
    const fSk = selfPlayer.skills.fishing;
    const cSk = selfPlayer.skills.cooking;
    chip1Text = `Fishing Lv.${fSk.level} (${Math.floor((fSk.xp / Math.max(1, fSk.xpToNext)) * 100)}%)`;
    chip2Text = `Cooking Lv.${cSk.level} (${Math.floor((cSk.xp / Math.max(1, cSk.xpToNext)) * 100)}%)`;
  } else if (zoneId === 'whisperwood') {
    const wSk = selfPlayer.skills.woodcutting;
    const cSk = selfPlayer.skills.cooking;
    chip1Text = `Woodcutting Lv.${wSk.level} (${Math.floor((wSk.xp / Math.max(1, wSk.xpToNext)) * 100)}%)`;
    chip2Text = `Cooking Lv.${cSk.level} (${Math.floor((cSk.xp / Math.max(1, cSk.xpToNext)) * 100)}%)`;
  } else {
    const legacySk = selfPlayer.skills as unknown as Record<string, { level: number; xp: number; xpToNext: number } | undefined>;
    const offSkill =
      selfPlayer.skills.combat ??
      (selfPlayer.classId === 'wizard'
        ? legacySk.magic
        : selfPlayer.classId === 'ranger'
          ? legacySk.distance
          : legacySk.melee) ?? { level: 1, xp: 0, xpToNext: 55 };
    const defSkill = selfPlayer.skills.defense ?? { level: 1, xp: 0, xpToNext: 55 };
    const offPct = Math.floor((offSkill.xp / Math.max(1, offSkill.xpToNext)) * 100);
    const defPct = Math.floor((defSkill.xp / Math.max(1, defSkill.xpToNext)) * 100);
    chip1Text = `Combat Lv.${offSkill.level} (${offPct}%)`;
    chip2Text = `Defense Lv.${defSkill.level} (${defPct}%)`;
  }
  const pingText =
    network.status === 'reconnecting'
      ? 'Reconnecting…'
      : network.latencyMs > 0
        ? `${network.latencyMs}ms`
        : 'Online';
  setTextIfChanged(hudSkillOffense, chip1Text);
  setTextIfChanged(hudSkillDefense, chip2Text);
  setTextIfChanged(hudPing, pingText);
  setTextIfChanged(dockSkillOffense, chip1Text);
  setTextIfChanged(dockSkillDefense, chip2Text);
  setTextIfChanged(dockPing, pingText);

  // Compact Icon-Only Status Tray (Positive Buffs & Negative Debuffs — calm deterministic order, zero jitter!)
  const serverNow = currentSnapshot?.serverTime ?? Date.now();
  const rawActiveBuffs: ActiveBuff[] = selfPlayer.buffs.filter((b) => b.expiresAt > serverNow);
  if (selfPlayer.blockUntil > serverNow) {
    const blockMut = getActiveSpellMutatorId(selfPlayer, 'knight_shield_block');
    const isRiposte = blockMut === 'kn_mut_block_riposte';
    const isWard = blockMut === 'kn_mut_block_ward';
    rawActiveBuffs.push({
      id: 'knight_shield_block_active',
      name: isRiposte ? 'Riposte Guard' : isWard ? 'Bastion Ward' : 'Shield Block',
      iconKey: isRiposte ? 'shield_riposte' : isWard ? 'shield_ward' : 'shield',
      description: isRiposte
        ? 'Shield raised: blocks enemy projectiles, cuts melee damage by 75%, and primes a golden Riposte counter.'
        : isWard
          ? 'Shield raised: blocks enemy projectiles, cuts melee damage by 75%, and fortifies your Bastion Ward.'
          : 'Shield raised: blocks incoming enemy projectiles and cuts melee damage by 75%.',
      damageReductionPct: 0.75,
      expiresAt: selfPlayer.blockUntil
    });
  }
  const activeBuffs = sortActiveBuffsStably(rawActiveBuffs, serverNow);
  const liveIds = new Set(activeBuffs.map((b) => b.id));
  for (const knownId of buffMaxDurationMs.keys()) {
    if (!liveIds.has(knownId)) buffMaxDurationMs.delete(knownId);
  }
  if (activeBuffs.length === 0) {
    if (!hudBuffs.hidden) {
      hudBuffs.hidden = true;
      hudBuffs.innerHTML = '';
      lastBuffSig = '';
      lastBuffOrderKey = '';
    }
    if (inspectedBuffId) {
      inspectedBuffId = null;
      buffPopover.hidden = true;
      buffPopover.innerHTML = '';
    }
  } else {
    for (const b of activeBuffs) {
      const remMs = Math.max(100, b.expiresAt - serverNow);
      const prevMax = buffMaxDurationMs.get(b.id) ?? 0;
      if (remMs > prevMax) {
        buffMaxDurationMs.set(b.id, remMs);
      }
    }
    const orderKey = `${inspectedBuffId ?? ''}|${activeBuffs.map((b) => `${b.id}:${b.kind ?? 'buff'}`).join(',')}`;
    const buffSig =
      `${orderKey}|` +
      activeBuffs
        .map((b) => {
          const remMs = Math.max(0, b.expiresAt - serverNow);
          const tickKey =
            b.id === 'knight_shield_block_active' ? Math.ceil(remMs / 100) : Math.ceil(remMs / 250);
          return `${b.id}:${tickKey}`;
        })
        .join('|');
    if (buffSig !== lastBuffSig) {
      lastBuffSig = buffSig;
      hudBuffs.hidden = false;
      if (orderKey !== lastBuffOrderKey) {
        lastBuffOrderKey = orderKey;
        hudBuffs.innerHTML = activeBuffs
          .map((b) => {
            const remMs = Math.max(0, b.expiresAt - serverNow);
            const maxMs = Math.max(remMs, buffMaxDurationMs.get(b.id) ?? remMs, 1);
            const pct = Math.max(0, Math.min(100, Math.round((remMs / maxMs) * 100)));
            const isBlockTimer = b.id === 'knight_shield_block_active';
            const secs = Math.max(1, Math.ceil(remMs / 1000));
            const timerLabel = isBlockTimer ? `${Math.max(0.1, remMs / 1000).toFixed(1)}s` : formatBuffTimeShort(secs);
            const vis = getStatusEffectVisual(b);
            const isSelected = inspectedBuffId === b.id;
            return `
              <button
                type="button"
                class="status-icon-btn ${vis.isDebuff ? 'is-debuff' : 'is-buff'}${isSelected ? ' is-selected' : ''}"
                data-buff-id="${escapeHudHtml(b.id)}"
                style="--status-color:${vis.color}; --status-bg:${vis.bg};"
                aria-label="${escapeHudHtml(b.name)} (${timerLabel}) — tap for details"
                aria-expanded="${isSelected ? 'true' : 'false'}"
              >
                <span class="status-icon-glyph" aria-hidden="true">${vis.svgHtml}</span>
                <span class="status-icon-bar" aria-hidden="true"><span class="status-icon-bar-fill" style="width:${pct}%"></span></span>
                <span class="status-icon-timer">${timerLabel}</span>
              </button>`;
          })
          .join('');
      } else {
        // Patch timer text & micro duration bar in place with zero DOM churn or flicker!
        for (const b of activeBuffs) {
          const btn = hudBuffs.querySelector<HTMLButtonElement>(`.status-icon-btn[data-buff-id="${CSS.escape(b.id)}"]`);
          if (!btn) continue;
          const remMs = Math.max(0, b.expiresAt - serverNow);
          const maxMs = Math.max(remMs, buffMaxDurationMs.get(b.id) ?? remMs, 1);
          const pct = Math.max(0, Math.min(100, Math.round((remMs / maxMs) * 100)));
          const isBlockTimer = b.id === 'knight_shield_block_active';
          const secs = Math.max(1, Math.ceil(remMs / 1000));
          const timerLabel = isBlockTimer ? `${Math.max(0.1, remMs / 1000).toFixed(1)}s` : formatBuffTimeShort(secs);
          const timerEl = btn.querySelector<HTMLElement>('.status-icon-timer');
          if (timerEl && timerEl.textContent !== timerLabel) {
            timerEl.textContent = timerLabel;
          }
          const barFill = btn.querySelector<HTMLElement>('.status-icon-bar-fill');
          if (barFill) {
            barFill.style.width = `${pct}%`;
          }
        }
      }
      renderStatusPopover(activeBuffs, serverNow);
    }
  }

  renderInviteBanner();
  updateTutorialTracker();

  // Multi-Quest & Daily Objective Tracker (up to 4 concurrent quests, daily contracts, bounties & Slayer)
  const trackedEntries = buildTrackedHudEntries(selfPlayer, serverNow);
  if (trackedEntries.length > 0) {
    const bumpedIds = new Set<string>();
    const activeTrackKeys = new Set<string>();
    for (const entry of trackedEntries) {
      activeTrackKeys.add(entry.trackId);
      if (entry.current !== null) {
        const prevCount = lastTrackedProgressCounts.get(entry.trackId);
        if (prevCount !== undefined && entry.current > prevCount) {
          bumpedIds.add(entry.trackId);
        }
        lastTrackedProgressCounts.set(entry.trackId, entry.current);
      }
    }
    for (const oldKey of lastTrackedProgressCounts.keys()) {
      if (!activeTrackKeys.has(oldKey)) {
        lastTrackedProgressCounts.delete(oldKey);
      }
    }

    const pinSig =
      `${questTrackerCollapsed ? 'C' : 'E'}|` +
      trackedEntries
        .map(
          (e) =>
            `${e.trackId}:${e.title}:${e.objectiveText}:${e.countText}:${e.progressPct}:${e.isReady ? 1 : 0}:${e.category}:${e.isPrimary ? 1 : 0}`
        )
        .join('||');
    if (pinSig !== lastPinnedQuestSig || pinnedQuestHud.hidden) {
      lastPinnedQuestSig = pinSig;
      pinnedQuestHud.innerHTML = renderTrackedHudHtml(trackedEntries, {
        collapsed: questTrackerCollapsed,
        bumpedIds
      });
      pinnedQuestHud.dataset.count = String(trackedEntries.length);
      pinnedQuestHud.classList.toggle('is-collapsed', questTrackerCollapsed);
      pinnedQuestHud.classList.toggle('is-multi', trackedEntries.length > 1);
      pinnedQuestHud.classList.toggle(
        'is-main-story',
        trackedEntries.length === 1 && trackedEntries[0].category === 'story'
      );
      pinnedQuestHud.hidden = false;
      syncQuestTrackerLayoutOffset();
    }
  } else if (!pinnedQuestHud.hidden) {
    lastPinnedQuestSig = '';
    lastTrackedProgressCounts.clear();
    pinnedQuestHud.innerHTML = '';
    delete pinnedQuestHud.dataset.count;
    pinnedQuestHud.classList.remove('is-collapsed', 'is-multi', 'is-main-story');
    pinnedQuestHud.hidden = true;
    syncQuestTrackerLayoutOffset();
  }

  // Flexible Q & E Quick Consumable Slots (supports any bound Potion or Cooked Food!)
  const [qTplId, eTplId] = getQuickConsumableSlots(selfPlayer);
  const qQty = getConsumableQuantity(selfPlayer, qTplId);
  const eQty = getConsumableQuantity(selfPlayer, eTplId);
  const quickSig = `${qTplId}:${qQty}|${eTplId}:${eQty}`;
  if (quickSig !== lastQuickSlotSig) {
    lastQuickSlotSig = quickSig;
    syncQuickSlotButton(btnHpPot, hpPotIcon, hpPotCount, 'Q', qTplId, qQty);
    syncQuickSlotButton(btnMpPot, mpPotIcon, mpPotCount, 'E', eTplId, eQty);
  }

  // Contextual Nearby Gathering / Cooking / Smithing / Herblore / Runecrafting Action Pill
  let bestNode: ResourceNodeState | null = null;
  let bestNodeDist = Infinity;
  for (const node of currentSnapshot?.resourceNodes ?? []) {
    if (
      (node.kind === 'tree' ||
        node.kind === 'ore_vein' ||
        node.kind === 'herb_patch' ||
        node.kind === 'rune_essence_rock') &&
      (node.depletedUntil > serverNow || node.hp <= 0)
    ) {
      continue;
    }
    const d = Math.hypot(selfPlayer.x - node.x, selfPlayer.y - node.y);
    const maxR = node.kind === 'fishing_spot' ? 2.45 : 2.15;
    if (d <= maxR && d < bestNodeDist) {
      bestNode = node;
      bestNodeDist = d;
    }
  }
  const prevNearestSkillNodeId = nearestSkillNode?.id ?? null;
  const prevSkillPillHidden = btnSkillNearby.hidden;
  nearestSkillNode = bestNode;
  const hideSkillPill = !bestNode || skillingUi.isFishingActive() || skillingUi.isWoodcuttingActive();
  btnSkillNearby.hidden = hideSkillPill;
  if (
    isOnActiveTutorial() &&
    isOnTutorialIsland() &&
    ((bestNode?.id ?? null) !== prevNearestSkillNodeId || hideSkillPill !== prevSkillPillHidden)
  ) {
    scheduleTutorialArrowSync();
  }
  if (bestNode && !hideSkillPill) {
    const fishToolStyle =
      bestNode.kind === 'fishing_spot' ? FISHING_SPOT_TIERS[bestNode.tierId]?.requiredToolStyle : undefined;
    const fishButtonLabel =
      fishToolStyle === 'net'
        ? 'Fish • Net'
        : fishToolStyle === 'fly_rod'
          ? 'Fish • Fly'
          : fishToolStyle === 'spear'
            ? 'Fish • Spear'
            : fishToolStyle === 'harpoon'
              ? 'Fish • Harpoon'
              : 'Fish • Rod';
    setTextIfChanged(
      skillNearbyLabel,
      bestNode.kind === 'fishing_spot'
        ? fishButtonLabel
        : bestNode.kind === 'campfire'
          ? 'Cook'
          : bestNode.kind === 'anvil'
            ? bestNode.id.startsWith('smelter_') || bestNode.tierId?.startsWith('smelter_')
              ? 'Smelt'
              : 'Smith'
            : bestNode.kind === 'cauldron'
              ? 'Brew Potions'
              : bestNode.kind === 'rune_altar'
                ? 'Attune Runes'
                : bestNode.kind === 'fletching_bench'
                  ? 'Fletch'
                  : bestNode.kind === 'crafting_bench'
                    ? 'Craft'
                    : bestNode.kind === 'wayfaring_course'
                      ? 'Leap Trail'
                      : bestNode.kind === 'farm_plot'
                        ? selfPlayer.farmPlots?.[bestNode.id] &&
                          (currentSnapshot?.serverTime ?? Date.now()) >= selfPlayer.farmPlots[bestNode.id].readyAt
                          ? '★ Harvest Plot'
                          : 'Farm Plot'
                        : bestNode.kind === 'ranch_pen'
                          ? selfPlayer.ranchPens?.[bestNode.id] &&
                            (currentSnapshot?.serverTime ?? Date.now()) >= selfPlayer.ranchPens[bestNode.id].nextProduceAt
                            ? '★ Collect Ranch'
                            : 'Ranch Pasture'
                          : bestNode.kind === 'herb_patch'
                  ? `Forage ${bestNode.name.split(' (')[0]}`
                  : bestNode.kind === 'rune_essence_rock'
                    ? 'Harvest Essence'
                    : bestNode.kind === 'ore_vein'
                      ? `Mine ${bestNode.name.split(' (')[0]}`
                      : `Chop ${bestNode.name.split(' (')[0]}`
    );
  }

  // Contextual Nearby NPC Interact Pill ([T] Talk / Forge / Bank / Shop / Heal)
  let bestNpc: NpcState | null = null;
  let bestNpcDist = Infinity;
  for (const npc of currentMap?.npcs ?? []) {
    const d = Math.hypot(selfPlayer.x - npc.x, selfPlayer.y - npc.y);
    if (d <= 2.95 && d < bestNpcDist) {
      bestNpc = npc;
      bestNpcDist = d;
    }
  }
  const prevNearestNpcId = nearestNpc?.id ?? null;
  const prevNpcPillHidden = btnNpcNearby.hidden;
  nearestNpc = bestNpc;
  const hideNpcPill =
    !bestNpc ||
    skillingUi.isFishingActive() ||
    skillingUi.isWoodcuttingActive() ||
    openWindows.has('dialogue');
  btnNpcNearby.hidden = hideNpcPill;
  if (
    isOnActiveTutorial() &&
    isOnTutorialIsland() &&
    ((bestNpc?.id ?? null) !== prevNearestNpcId || hideNpcPill !== prevNpcPillHidden)
  ) {
    scheduleTutorialArrowSync();
  }
  if (bestNpc && !hideNpcPill) {
    let questMarker = getNpcQuestMarker(selfPlayer, bestNpc.id);
    if (bestNpc.role === 'quest_board') {
      const bReady = getTownBoardReadyCount(selfPlayer, bestNpc.id, currentSnapshot?.serverTime ?? Date.now());
      if (bReady.turninReady > 0 || bReady.chestReady) questMarker = 'turnin';
      else if (questMarker !== 'turnin' && bReady.availableDaily > 0) questMarker = 'available';
    }
    const shortName =
      bestNpc.role === 'quest_board'
        ? bestNpc.name.replace(/\s+(Quest|Pier|Camp|Quarry|Watch)\s+Board$/i, ' Board')
        : bestNpc.name
            .replace(
              /^(Old |Master Miner |Master |Vaultkeeper |Keeper |Archivist |Forester |Prospector |Apprentice |Warden |Mystic |Harbormaster |Shopkeeper |Sister |Elder |Captain |Nomad Sage |Frostwarden |Clerk )/i,
              ''
            )
            .split(/\s+the\s+|\s+/i)[0];
    const isStarfallMentorTalkOnly =
      bestNpc.id.startsWith('npc_tut_') && bestNpc.role !== 'healer' && bestNpc.role !== 'merchant';
    const roleVerb =
      bestNpc.role === 'quest_board'
        ? questMarker === 'turnin'
          ? 'Claim'
          : 'Board'
        : questMarker === 'turnin'
          ? 'Turn In'
          : questMarker === 'available'
            ? 'Quest'
            : isStarfallMentorTalkOnly
              ? 'Talk'
              : bestNpc.role === 'healer'
                ? 'Heal'
                : bestNpc.role === 'blacksmith'
                  ? 'Forge'
                  : bestNpc.role === 'banker'
                    ? 'Bank'
                    : bestNpc.role === 'pet_keeper'
                      ? 'Pets'
                      : bestNpc.role === 'librarian'
                        ? 'Codex'
                        : bestNpc.role === 'exchange_clerk'
                          ? 'Exchange'
                          : bestNpc.role === 'merchant' || bestNpc.role === 'skilling_vendor' || bestNpc.role === 'miner'
                            ? 'Shop'
                            : bestNpc.role === 'pq_guide'
                              ? 'PQ'
                              : bestNpc.role === 'slayer_master'
                                ? 'Slayer'
                                : bestNpc.role === 'apothecary'
                                  ? 'Brew'
                                  : bestNpc.role === 'explorer' && bestNpc.id === 'npc_eirik'
                                    ? 'Altar'
                                    : 'Talk';
    const badgeKey = questMarker === 'turnin' ? 'turnin' : questMarker === 'available' ? 'available' : bestNpc.role;
    if (npcNearbyBadge.dataset.badgeKey !== badgeKey) {
      npcNearbyBadge.dataset.badgeKey = badgeKey;
      if (questMarker === 'turnin') {
        npcNearbyBadge.textContent = '?';
      } else if (questMarker === 'available') {
        npcNearbyBadge.textContent = '!';
      } else {
        npcNearbyBadge.innerHTML = pixelIconHtml(getNpcRoleIconKey(bestNpc.role), 'px-icon-sm');
      }
    }
    setTextIfChanged(npcNearbyLabel, `${roleVerb}: ${shortName}`);
    btnNpcNearby.classList.toggle('npc-pill-quest', questMarker === 'turnin' || questMarker === 'available');
    setTitleIfChanged(
      btnNpcNearby,
      bestNpc.role === 'quest_board' ? `Read ${bestNpc.name} (T)` : `Interact with ${bestNpc.name} (T)`
    );
  }

  const nearbyLoot =
    currentSnapshot?.loot.filter((l) => chebyshevDistance(selfPlayer!.x, selfPlayer!.y, l.x, l.y) <= 2) ?? [];
  const hasNearbyLoot = nearbyLoot.length > 0;
  btnLootNearby.hidden = !hasNearbyLoot;
  if (hasNearbyLoot) {
    const canPickAny = nearbyLoot.some((l) => Boolean(l.gold) || (l.item && canFitItemInInventory(selfPlayer!, l.item)));
    btnLootNearby.classList.toggle('loot-pill-full', !canPickAny);
    setTitleIfChanged(
      btnLootNearby,
      canPickAny
        ? `Grab nearby loot (${formatKeyHint(customKeybinds.loot)})`
        : `Open Bag — Inventory full (${selfPlayer.inventory.length}/${MAX_INVENTORY_SIZE})`
    );
    const labelSpan = btnLootNearby.querySelector<HTMLSpanElement>('span:last-child');
    if (labelSpan) {
      setTextIfChanged(
        labelSpan,
        canPickAny
          ? 'Grab Loot'
          : `Bag Full (${selfPlayer.inventory.length}/${MAX_INVENTORY_SIZE})`
      );
    }
  }

  const equippedBasic = getEffectiveBasicAttack(selfPlayer);
  const equippedMainSpell = getEffectiveMainSpell(selfPlayer);
  const mainSlotKey = equippedMainSpell ? `spell:${equippedMainSpell.id}` : `basic:${equippedBasic.id}`;
  if (autoAttackIcon.dataset.attackId !== mainSlotKey) {
    autoAttackIcon.dataset.attackId = mainSlotKey;
    const atkLabelEl = btnAutoAttack.querySelector<HTMLElement>('.auto-attack-label');
    if (equippedMainSpell) {
      const spVis = getAbilityVisual(equippedMainSpell.id);
      autoAttackIcon.innerHTML = spVis?.iconSvg ?? getClassBasicAttackIcon(selfPlayer.classId);
      if (atkLabelEl) {
        atkLabelEl.textContent = (spVis?.short ?? equippedMainSpell.name).toUpperCase();
      }
      const mpHint = equippedMainSpell.mpCost > 0 ? ` (${equippedMainSpell.mpCost} MP)` : ' (0 MP)';
      btnAutoAttack.title = `Main Attack: ${equippedMainSpell.name}${mpHint} — Tap or Drag to aim (auto-weaves ${equippedBasic.name} while recharging)`;
    } else {
      const bVis = getBasicAttackVisual(equippedBasic.id);
      autoAttackIcon.innerHTML = bVis.iconSvg || getClassBasicAttackIcon(selfPlayer.classId);
      if (atkLabelEl) {
        atkLabelEl.textContent = bVis.short.toUpperCase();
      }
      btnAutoAttack.title = `Main Attack: ${equippedBasic.name} — Tap or Drag to aim`;
    }
  }
  btnAutoAttack.classList.toggle('has-custom-main', Boolean(equippedMainSpell));
  const atkKeyEl = btnAutoAttack.querySelector<HTMLElement>('.auto-attack-key');
  if (equippedMainSpell) {
    const snapNow = currentSnapshot?.serverTime ?? Date.now();
    const cdMs = Math.max(0, (selfPlayer.spellCooldowns[equippedMainSpell.id] ?? 0) - snapNow);
    const lowMp = selfPlayer.mp < equippedMainSpell.mpCost;
    const showFallbackBadge = lowMp || (!equippedMainSpell.isSpammable && cdMs > 180);
    btnAutoAttack.classList.toggle('is-main-fallback', showFallbackBadge);
    if (atkKeyEl) {
      if (lowMp) {
        setTextIfChanged(atkKeyEl, 'MP');
      } else if (!equippedMainSpell.isSpammable && cdMs > 180) {
        setTextIfChanged(atkKeyEl, cdMs >= 1000 ? `${(cdMs / 1000).toFixed(1)}s` : `${Math.ceil(cdMs / 100) / 10}s`);
      } else {
        setTextIfChanged(atkKeyEl, equippedMainSpell.mpCost > 0 ? `${equippedMainSpell.mpCost}MP` : 'SPC');
      }
    }
  } else {
    btnAutoAttack.classList.remove('is-main-fallback');
    if (atkKeyEl) {
      setTextIfChanged(atkKeyEl, 'SPC');
    }
  }
  btnAutoAttack.classList.toggle('is-attacking', Boolean(selfPlayer.targetId && selfPlayer.isAttacking));
  btnAutoAttack.classList.toggle('has-target', Boolean(renderer.getFacingCandidate()));
  syncHeldButtonTarget();

  const targeted =
    selfPlayer.targetId && currentSnapshot
      ? currentSnapshot.monsters.find((m) => m.id === selfPlayer!.targetId)
      : undefined;

  // Drive beat-synchronized Dynamic Combat & Boss music intensity + live World Boss score swap
  if (!currentSnapshot || currentSnapshot.isSafeZone) {
    music.setWorldBossEncounter(false);
    music.setCombatIntensity(0);
  } else {
    let combatLevel = currentSnapshot.trial?.isBossWave ? 1.0 : 0;
    let inWorldBossEncounter = false;
    if (targeted && targeted.hp > 0) {
      if (targeted.isWorldBoss) {
        inWorldBossEncounter = true;
        combatLevel = Math.max(combatLevel, selfPlayer.isAttacking ? 1.0 : 0.65);
      } else if (selfPlayer.isAttacking) {
        if (targeted.isBoss) combatLevel = Math.max(combatLevel, 1.0);
        else if (targeted.isElite || targeted.isSuperior) combatLevel = Math.max(combatLevel, 0.78);
        else combatLevel = Math.max(combatLevel, 0.55);
      }
    }
    for (let i = 0; i < currentSnapshot.monsters.length; i++) {
      const m = currentSnapshot.monsters[i];
      if (m.hp <= 0) continue;
      if (m.isWorldBoss) {
        const dx = m.x - selfPlayer.x;
        const dy = m.y - selfPlayer.y;
        const engaged = m.targetPlayerId === selfPlayer.id || (targeted?.id === m.id && selfPlayer.isAttacking);
        if (engaged || dx * dx + dy * dy <= 16 * 16) {
          inWorldBossEncounter = true;
          combatLevel = Math.max(combatLevel, engaged ? 1.0 : 0.65);
        }
      }
      if (m.targetPlayerId === selfPlayer.id) {
        if (m.isBoss || m.isWorldBoss) {
          combatLevel = 1.0;
        } else if (m.isElite || m.isSuperior) {
          combatLevel = Math.max(combatLevel, 0.78);
        } else {
          combatLevel = Math.max(combatLevel, 0.55);
        }
      }
    }
    music.setWorldBossEncounter(inWorldBossEncounter);
    music.setCombatIntensity(combatLevel);
  }
  if (targeted) {
    targetFrame.hidden = false;
    const affixNote =
      targeted.affixes && targeted.affixes.length > 0
        ? ` [${targeted.affixes.map((a) => a.toUpperCase()).join('•')}]`
        : '';
    const targetIconKey: PixelIconKey | null = targeted.isBoss || targeted.isWorldBoss
      ? 'crown'
      : targeted.isSuperior
        ? 'npc_slayer_master'
        : targeted.isTreasureGoblin
          ? 'coin'
          : targeted.isElite
            ? 'star'
            : null;
    const snapNow = currentSnapshot?.serverTime ?? Date.now();
    const targetLabel = targeted.isSuperior
      ? `${targeted.name} [SUPERIOR]`
      : targeted.isTreasureGoblin
        ? targeted.name
        : `${targeted.name}${affixNote}`;
    const targetNameSig = `${targetIconKey ?? ''}|${targetLabel}`;
    if (targetName.dataset.nameSig !== targetNameSig) {
      targetName.dataset.nameSig = targetNameSig;
      targetName.innerHTML = targetIconKey
        ? `${pixelIconHtml(targetIconKey, 'px-icon-xs')} ${escapeHudHtml(targetLabel)}`
        : escapeHudHtml(targetLabel);
    }
    setTextIfChanged(targetLevel, `Lv.${targeted.level}`);
    const aggroBadge = getMonsterAggroBadge(
      targeted,
      selfPlayer.id,
      currentSnapshot?.serverTime ?? 0,
      currentSnapshot?.players
    );
    if (aggroBadge) {
      targetAggroTag.hidden = false;
      setTextIfChanged(targetAggroTag, aggroBadge.text);
      if (targetAggroTag.title !== aggroBadge.tooltip) targetAggroTag.title = aggroBadge.tooltip;
      targetAggroTag.classList.toggle('is-self', aggroBadge.tone === 'self');
      targetAggroTag.classList.toggle('is-taunt', aggroBadge.tone === 'taunt');
      targetAggroTag.classList.toggle('is-other', aggroBadge.tone === 'other');
    } else {
      targetAggroTag.hidden = true;
      setTextIfChanged(targetAggroTag, '');
      targetAggroTag.removeAttribute('title');
      targetAggroTag.classList.remove('is-self', 'is-taunt', 'is-other');
    }
    setStyleWidthIfChanged(targetHpFill, `${Math.max(0, (targeted.hp / Math.max(1, targeted.maxHp)) * 100).toFixed(1)}%`);
    setTextIfChanged(
      targetHpText,
      (targeted.eliteShieldHp ?? 0) > 0
        ? `${targeted.hp}/${targeted.maxHp} (+${targeted.eliteShieldHp})`
        : `${targeted.hp} / ${targeted.maxHp}`
    );

    // Compact tappable Target Status Strip (P2, Ward, Vulnerable, Exposed, Chill, Burn, Poison, Bleed, Stagger)
    const targetStatuses = buildTargetStatusPills(targeted, snapNow);
    if (targetStatuses.length === 0) {
      if (!targetStatusWrap.hidden) {
        targetStatusWrap.hidden = true;
        targetStatusStrip.innerHTML = '';
        targetStatusPopover.hidden = true;
        targetStatusPopover.innerHTML = '';
        inspectedTargetStatusId = null;
        lastTargetStatusSig = '';
      }
    } else {
      if (inspectedTargetStatusId && !targetStatuses.some((s) => s.id === inspectedTargetStatusId)) {
        inspectedTargetStatusId = null;
      }
      const statusSig =
        `${targeted.id}|${inspectedTargetStatusId ?? ''}|` +
        targetStatuses.map((s) => `${s.id}:${s.short}:${s.secs ?? ''}`).join('|');
      if (statusSig !== lastTargetStatusSig) {
        lastTargetStatusSig = statusSig;
        targetStatusWrap.hidden = false;
        targetStatusStrip.innerHTML = targetStatuses
          .map((s) => {
            const isSel = inspectedTargetStatusId === s.id;
            return `
              <button
                type="button"
                class="target-status-pill${isSel ? ' is-selected' : ''}"
                data-target-status-id="${s.id}"
                style="--ts-color:${s.color}; --ts-bg:${s.bg};"
                aria-label="${escapeHudHtml(s.name)}${s.secs ? ` (${s.secs}s)` : ''} — tap for details"
                aria-expanded="${isSel ? 'true' : 'false'}"
              >
                <span class="target-status-glyph" aria-hidden="true">${s.glyph}</span>
                <span class="target-status-short">${escapeHudHtml(s.short)}</span>
                ${s.secs ? `<span class="target-status-secs">${s.secs}s</span>` : ''}
              </button>`;
          })
          .join('');
        renderTargetStatusPopover(targetStatuses);
      }
    }

    const tel = targeted.telegraph;
    if (tel && tel.triggersAt > snapNow) {
      const totalMs = Math.max(200, tel.triggersAt - tel.startedAt);
      const elapsedMs = Math.max(0, snapNow - tel.startedAt);
      const pct = Math.min(100, Math.max(4, (elapsedMs / totalMs) * 100));
      const remSec = Math.max(0.1, (tel.triggersAt - snapNow) / 1000).toFixed(1);
      targetCastWrap.hidden = false;
      targetCastWrap.classList.toggle('is-interruptible', Boolean(tel.interruptible));
      setStyleWidthIfChanged(targetCastFill, `${pct.toFixed(1)}%`);
      setTextIfChanged(
        targetCastText,
        tel.interruptible
          ? `⚡ INTERRUPT: ${tel.label || 'Casting'} · ${remSec}s`
          : `${tel.label || 'Casting'} · ${remSec}s`
      );
    } else if (
      targeted.chargeState === 'windup' &&
      targeted.chargeWindupUntil &&
      targeted.chargeWindupUntil > snapNow
    ) {
      const started = targeted.chargeStartedAt ?? snapNow - 300;
      const totalMs = Math.max(200, targeted.chargeWindupUntil - started);
      const elapsedMs = Math.max(0, snapNow - started);
      const pct = Math.min(100, Math.max(4, (elapsedMs / totalMs) * 100));
      const remSec = Math.max(0.1, (targeted.chargeWindupUntil - snapNow) / 1000).toFixed(1);
      targetCastWrap.hidden = false;
      targetCastWrap.classList.remove('is-interruptible');
      setStyleWidthIfChanged(targetCastFill, `${pct.toFixed(1)}%`);
      setTextIfChanged(targetCastText, `Charge · ${remSec}s`);
    } else {
      targetCastWrap.hidden = true;
      targetCastWrap.classList.remove('is-interruptible');
    }
  } else {
    targetFrame.hidden = true;
    targetAggroTag.hidden = true;
    targetCastWrap.hidden = true;
    targetCastWrap.classList.remove('is-interruptible');
    if (!targetStatusWrap.hidden) {
      targetStatusWrap.hidden = true;
      targetStatusStrip.innerHTML = '';
      targetStatusPopover.hidden = true;
      targetStatusPopover.innerHTML = '';
      inspectedTargetStatusId = null;
      lastTargetStatusSig = '';
    }
  }

  const pq = currentSnapshot?.pq ?? null;
  const rift = currentSnapshot?.rift ?? null;
  const trial = currentSnapshot?.trial ?? null;
  if (pq) {
    pqBanner.hidden = false;
    btnLeavePq.hidden = false;
    lastTrialTitleSig = '';
    setTextIfChanged(btnLeavePq, pq.isRaid ? 'Leave Raid' : 'Leave PQ');
    const stageSuffix = pq.isMultiZone ? ` (${pq.stageIndex + 1}/${pq.totalStages})` : '';
    const raidRosterTag = pq.isRaid ? ` [${pq.participantCount ?? 1}/${pq.maxPlayers ?? 8}P]` : '';
    setTextIfChanged(pqStageTitle, `${pq.name}${raidRosterTag} • ${pq.stageTitle}${stageSuffix}`);
    const bossHudParts: string[] = [];
    if (pq.isRaid && pq.bossName && pq.bossPhase) {
      const phaseTag = pq.bossPhase >= 3 ? `P${pq.bossPhase}/${pq.bossMaxPhases ?? 3} ENRAGE` : `P${pq.bossPhase}/${pq.bossMaxPhases ?? 2}`;
      bossHudParts.push(`${pq.bossName} ${phaseTag}`);
      if (pq.bossShieldHp && pq.bossShieldHp > 0) {
        bossHudParts.push(`Ward ${pq.bossShieldHp.toLocaleString()}`);
      }
    }
    if (pq.isRaid && !pq.completed && typeof pq.weeklyCoreAvailable === 'boolean') {
      bossHudParts.push(pq.weeklyCoreAvailable ? 'Weekly Core Ready' : 'Practice Run');
    }
    const baseObjective = pq.runeHint ? `${pq.objectiveText} — ${pq.runeHint}` : pq.objectiveText;
    setTextIfChanged(pqObjective, bossHudParts.length > 0 ? `${baseObjective} • ${bossHudParts.join(' • ')}` : baseObjective);
    const hasVaultCountdown = typeof pq.bonusTimeLeftMs === 'number' && (pq.bonusRoomActive || pq.completed);
    const msLeft = hasVaultCountdown ? pq.bonusTimeLeftMs! : pq.timeLeftMs;
    const totalSec = Math.ceil(msLeft / 1000);
    const min = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const sec = String(totalSec % 60).padStart(2, '0');
    setTextIfChanged(
      pqTimer,
      pq.bonusRoomActive ? `Bonus ${min}:${sec}` : hasVaultCountdown ? `Vault ${min}:${sec}` : `${min}:${sec}`
    );
    setStyleWidthIfChanged(pqProgressFill, `${Math.min(100, (pq.progress / Math.max(1, pq.goal)) * 100)}%`);
    const northOpen = Boolean(pq.isMultiZone && pq.stageCleared && !pq.bonusRoomActive);
    pqBanner.classList.toggle('is-stage-cleared', northOpen);
    setTextIfChanged(
      pqProgressText,
      northOpen ? 'NORTH GATE OPEN →' : `${pq.progress} / ${pq.goal}`
    );
  } else if (rift) {
    pqBanner.classList.remove('is-stage-cleared');
    pqBanner.hidden = false;
    btnLeavePq.hidden = false;
    lastTrialTitleSig = '';
    setTextIfChanged(btnLeavePq, 'Leave Rift');
    setTextIfChanged(pqStageTitle, `${rift.name} • ${rift.roomsCount} Chambers`);
    setTextIfChanged(
      pqObjective,
      rift.completed
        ? 'Rift Guardian Slain! Collect loot — returning to Valenhold soon...'
        : `Slay the Rift Guardian in the final chamber (Seed #${rift.seed})`
    );
    const totalSec = Math.ceil(rift.timeLeftMs / 1000);
    const min = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const sec = String(totalSec % 60).padStart(2, '0');
    setTextIfChanged(pqTimer, `${min}:${sec}`);
    const pct = rift.bossDefeated
      ? 100
      : Math.min(95, (rift.kills / Math.max(1, rift.killsRequired)) * 100);
    setStyleWidthIfChanged(pqProgressFill, `${pct}%`);
    setTextIfChanged(
      pqProgressText,
      rift.bossDefeated
        ? 'Guardian Slain ✓'
        : `Kills ${rift.kills}/${rift.killsRequired} • Boss Alive`
    );
  } else if (trial) {
    pqBanner.hidden = false;
    btnLeavePq.hidden = false;
    setTextIfChanged(btnLeavePq, 'Leave Trial');
    const bossTag = trial.isBossWave ? ' • BOSS WAVE' : '';
    const modTag = trial.modifierId ? ` [${trial.modifierName}]` : '';
    const trialTitleSig = `${trial.wave}|${bossTag}|${modTag}`;
    if (trialTitleSig !== lastTrialTitleSig) {
      lastTrialTitleSig = trialTitleSig;
      hudTextCache.delete(pqStageTitle);
      pqStageTitle.innerHTML = `${pixelIconHtml('sword_cross', 'px-icon-xs')} Endless Trial • Wave ${trial.wave}${escapeHudHtml(bossTag)}${escapeHudHtml(modTag)}`;
    }
    if (trial.failed) {
      setTextIfChanged(pqObjective, `Time up! Best W${trial.bestWave} • Returning to town...`);
    } else if (trial.nextWaveInMs > 0) {
      setTextIfChanged(pqObjective, `Wave Cleared! Next wave in ${Math.max(1, Math.ceil(trial.nextWaveInMs / 1000))}s...`);
    } else if (trial.modifierId) {
      setTextIfChanged(pqObjective, `${trial.modifierDesc} • Best W${trial.bestWave}`);
    } else {
      setTextIfChanged(pqObjective, `Defeat foes! Boss every 3rd wave • Best W${trial.bestWave}`);
    }
    const totalSec = Math.max(0, Math.ceil(trial.timeLeftMs / 1000));
    const min = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const sec = String(totalSec % 60).padStart(2, '0');
    setTextIfChanged(pqTimer, `${min}:${sec}`);
    const killedInWave = Math.max(0, trial.enemiesTotal - trial.enemiesRemaining);
    const pct =
      trial.nextWaveInMs > 0
        ? 100
        : Math.min(100, (killedInWave / Math.max(1, trial.enemiesTotal)) * 100);
    setStyleWidthIfChanged(pqProgressFill, `${pct}%`);
    setTextIfChanged(
      pqProgressText,
      trial.nextWaveInMs > 0
        ? 'Cleared ✓'
        : `${killedInWave} / ${trial.enemiesTotal}`
    );
  } else {
    pqBanner.hidden = true;
    btnLeavePq.hidden = true;
    lastTrialTitleSig = '';
  }

  updateDeathRecapOverlay();

  const onTutorialIsland = isOnTutorialIsland();
  const wb = currentSnapshot?.worldBoss ?? null;
  const miniEvent = currentSnapshot?.miniEvent ?? null;
  const unreadMarketCount = selfPlayer!.unreadMarketMailCount ?? 0;
  const showWbIcon = Boolean(
    !onTutorialIsland && wb && !pq && !rift && !trial && (wb.state === 'upcoming' || wb.state === 'active')
  );
  const showBuffIcon = Boolean(
    !onTutorialIsland && miniEvent && !pq && !rift && !trial && miniEvent.state === 'active'
  );
  const showMarketIcon = Boolean(!onTutorialIsland && unreadMarketCount > 0 && !pq && !rift && !trial);

  if (!showWbIcon && inspectedRealmEvent === 'wb') {
    closeRealmEventPopover();
  }
  if (!showBuffIcon && inspectedRealmEvent === 'buff') {
    closeRealmEventPopover();
  }
  if (!showMarketIcon && inspectedRealmEvent === 'market') {
    closeRealmEventPopover();
  }

  realmEventsWrap.hidden = !showWbIcon && !showBuffIcon && !showMarketIcon;

  if (showWbIcon && wb) {
    btnRealmWb.hidden = false;
    btnRealmWb.classList.toggle('is-active', wb.state === 'active');
    btnRealmWb.classList.toggle('is-open', inspectedRealmEvent === 'wb');
    btnRealmWb.setAttribute('aria-expanded', inspectedRealmEvent === 'wb' ? 'true' : 'false');
    btnRealmWb.style.setProperty('--realm-accent', wb.accentColor);
    const spriteKey = MONSTER_TEMPLATES[wb.bossTemplateId]?.sprite ?? 'boss_warden';
    const wbSrc = getMonsterSpriteDataUrl(spriteKey);
    if (wbSrc && realmWbIcon.dataset.spriteKey !== spriteKey) {
      realmWbIcon.dataset.spriteKey = spriteKey;
      realmWbIcon.src = wbSrc;
    }
    setTitleIfChanged(
      btnRealmWb,
      wb.state === 'upcoming'
        ? `World Boss Incoming: ${wb.bossName} (Tap for details)`
        : `World Boss Active: ${wb.bossName} (Tap for details)`
    );
  } else {
    btnRealmWb.hidden = true;
    btnRealmWb.classList.remove('is-active', 'is-open');
    btnRealmWb.setAttribute('aria-expanded', 'false');
  }

  if (showBuffIcon && miniEvent) {
    btnRealmBuff.hidden = false;
    btnRealmBuff.classList.toggle('is-open', inspectedRealmEvent === 'buff');
    btnRealmBuff.setAttribute('aria-expanded', inspectedRealmEvent === 'buff' ? 'true' : 'false');
    btnRealmBuff.style.setProperty('--realm-accent', miniEvent.accentColor);
    const itemTplId = MINI_EVENT_ITEM_ICON[miniEvent.id] ?? 'oak_log';
    if (realmBuffIcon.dataset.itemTpl !== itemTplId) {
      realmBuffIcon.dataset.itemTpl = itemTplId;
      realmBuffIcon.src = getItemSpriteDataUrl(itemTplId);
    }
    setTitleIfChanged(btnRealmBuff, `${miniEvent.name} (Tap for details)`);
  } else {
    btnRealmBuff.hidden = true;
    btnRealmBuff.classList.remove('is-open');
    btnRealmBuff.setAttribute('aria-expanded', 'false');
  }

  if (showMarketIcon) {
    btnRealmMarket.hidden = false;
    btnRealmMarket.classList.toggle('is-open', inspectedRealmEvent === 'market');
    btnRealmMarket.setAttribute('aria-expanded', inspectedRealmEvent === 'market' ? 'true' : 'false');
    setTextIfChanged(realmMarketBadge, unreadMarketCount > 9 ? '9+' : String(unreadMarketCount));
    setTitleIfChanged(
      btnRealmMarket,
      `${unreadMarketCount} unclaimed Grand Exchange ${unreadMarketCount === 1 ? 'payout' : 'payouts'} (Tap for details)`
    );
  } else {
    btnRealmMarket.hidden = true;
    btnRealmMarket.classList.remove('is-open');
    btnRealmMarket.setAttribute('aria-expanded', 'false');
  }

  if (inspectedRealmEvent === 'wb' && showWbIcon && wb) {
    const secsLeft =
      wb.state === 'upcoming'
        ? Math.max(0, Math.ceil((wb.startsAt - serverNow) / 1000))
        : Math.max(0, Math.ceil((wb.expiresAt - serverNow) / 1000));
    const m = String(Math.floor(secsLeft / 60)).padStart(2, '0');
    const s = String(secsLeft % 60).padStart(2, '0');
    const sig = `wb|${wb.state}|${wb.bossTemplateId}|${wb.hp}/${wb.maxHp}|${wb.myDamage}|${wb.contributorCount}|${m}:${s}`;
    if (sig !== lastRealmPopoverSig) {
      lastRealmPopoverSig = sig;
      const spriteKey = MONSTER_TEMPLATES[wb.bossTemplateId]?.sprite ?? 'boss_warden';
      const wbSrc = getMonsterSpriteDataUrl(spriteKey);
      const hpPct = Math.max(0, Math.min(100, (wb.hp / Math.max(1, wb.maxHp)) * 100));
      realmEventPopover.hidden = false;
      realmEventPopover.className = `realm-event-popover ${wb.state === 'active' ? 'is-wb-active' : 'is-wb-upcoming'}`;
      realmEventPopover.style.setProperty('--realm-accent', wb.accentColor);
      realmEventPopover.innerHTML = `
        <div class="realm-pop-head">
          <span class="realm-pop-icon"><img src="${wbSrc}" alt="" draggable="false" /></span>
          <div class="realm-pop-title-col">
            <strong class="realm-pop-name">${escapeHudHtml(wb.bossName)}</strong>
            <div class="realm-pop-badges">
              <span class="realm-pop-pill ${wb.state === 'active' ? 'is-live' : 'is-soon'}">${wb.state === 'active' ? 'LIVE BOSS' : 'INCOMING'}</span>
              <span class="realm-pop-timer">${m}:${s}</span>
            </div>
          </div>
          <button type="button" class="realm-pop-close" data-close-realm-pop="1" aria-label="Close">✕</button>
        </div>
        <div class="realm-pop-sub">${escapeHudHtml(wb.bossTitle)} • Lv.${wb.level}</div>
        <div class="realm-pop-meta">${escapeHudHtml(wb.zoneName)}${wb.myDamage > 0 ? ` • Your Damage: ${wb.myDamage}` : ''}</div>
        ${
          wb.state === 'active'
            ? `<div class="bar-wrap bar-wb">
                 <div class="bar-fill" style="width:${hpPct}%"></div>
                 <span class="bar-label">${wb.hp} / ${wb.maxHp}</span>
               </div>`
            : ''
        }
        <div class="realm-pop-footer">
          <span class="realm-pop-reward">Shared loot &amp; Boss signature drops</span>
          <button type="button" class="btn-wb-map" data-open-realm-map="1" data-zone-id="${escapeHudHtml(wb.zoneId)}">Map</button>
        </div>
      `;
    }
  } else if (inspectedRealmEvent === 'buff' && showBuffIcon && miniEvent) {
    const secsLeft = Math.max(0, Math.ceil((miniEvent.endsAt - serverNow) / 1000));
    const m = String(Math.floor(secsLeft / 60)).padStart(2, '0');
    const s = String(secsLeft % 60).padStart(2, '0');
    const sig = `buff|${miniEvent.id}|${m}:${s}`;
    if (sig !== lastRealmPopoverSig) {
      lastRealmPopoverSig = sig;
      const itemTplId = MINI_EVENT_ITEM_ICON[miniEvent.id] ?? 'oak_log';
      const iconSrc = getItemSpriteDataUrl(itemTplId);
      const skillLabel = miniEvent.skill.charAt(0).toUpperCase() + miniEvent.skill.slice(1);
      realmEventPopover.hidden = false;
      realmEventPopover.className = 'realm-event-popover is-world-buff';
      realmEventPopover.style.setProperty('--realm-accent', miniEvent.accentColor);
      realmEventPopover.innerHTML = `
        <div class="realm-pop-head">
          <span class="realm-pop-icon"><img src="${iconSrc}" alt="" draggable="false" /></span>
          <div class="realm-pop-title-col">
            <strong class="realm-pop-name">${escapeHudHtml(miniEvent.name)}</strong>
            <div class="realm-pop-badges">
              <span class="realm-pop-pill is-buff">WORLD BUFF</span>
              <span class="realm-pop-timer">${m}:${s}</span>
            </div>
          </div>
          <button type="button" class="realm-pop-close" data-close-realm-pop="1" aria-label="Close">✕</button>
        </div>
        <div class="realm-pop-desc">${escapeHudHtml(miniEvent.description)}</div>
        <div class="realm-pop-footer">
          <span class="realm-pop-reward">${escapeHudHtml(miniEvent.zoneName)} • +${miniEvent.bonusXpPct}% ${escapeHudHtml(skillLabel)} XP</span>
          <button type="button" class="btn-wb-map" data-open-realm-map="1" data-zone-id="${escapeHudHtml(miniEvent.zoneId)}">Map</button>
        </div>
      `;
    }
  } else if (inspectedRealmEvent === 'market' && showMarketIcon) {
    const sig = `market|${unreadMarketCount}|${lastMarketSaleSummary}`;
    if (sig !== lastRealmPopoverSig) {
      lastRealmPopoverSig = sig;
      const coinUrl = getPixelIconDataUrl('coin');
      const desc = lastMarketSaleSummary
        ? `${lastMarketSaleSummary} Visit Clerk Astrid in Valenhold Haven to claim your mailbox.`
        : `You have ${unreadMarketCount} unclaimed Grand Exchange ${unreadMarketCount === 1 ? 'delivery' : 'deliveries'} waiting with Clerk Astrid in Valenhold Haven.`;
      realmEventPopover.hidden = false;
      realmEventPopover.className = 'realm-event-popover is-world-buff';
      realmEventPopover.style.setProperty('--realm-accent', '#f5c762');
      realmEventPopover.innerHTML = `
        <div class="realm-pop-head">
          <span class="realm-pop-icon"><img src="${coinUrl}" alt="" draggable="false" /></span>
          <div class="realm-pop-title-col">
            <strong class="realm-pop-name">Grand Exchange Mail</strong>
            <div class="realm-pop-badges">
              <span class="realm-pop-pill is-buff">${unreadMarketCount} UNCLAIMED</span>
            </div>
          </div>
          <button type="button" class="realm-pop-close" data-close-realm-pop="1" aria-label="Close">✕</button>
        </div>
        <div class="realm-pop-desc">${escapeHudHtml(desc)}</div>
        <div class="realm-pop-footer">
          <span class="realm-pop-reward">Claim gold &amp; items at Valenhold Exchange</span>
          <button type="button" class="btn-wb-map" data-open-realm-map="1" data-zone-id="valenhold">Map</button>
        </div>
      `;
    }
  } else if (!realmEventPopover.hidden) {
    realmEventPopover.hidden = true;
    realmEventPopover.innerHTML = '';
    lastRealmPopoverSig = '';
  }

  const myParty = currentParties.find((p) => p.id === selfPlayer!.partyId);
  if (myParty && myParty.members.length > 0) {
    partySidebar.hidden = false;
    const inZoneCount = myParty.members.filter((m) => m.zoneId === selfPlayer!.zoneId).length;
    const bonusPct = getPartyXpBonusPct(inZoneCount);
    const compact = isCompactPhoneLayout();
    const partySig = `${partySidebarCollapsed ? '1' : '0'}|${compact ? 'p' : 'd'}|${bonusPct}|${myParty.leaderId}|${myParty.members
      .map((m) => `${m.id}:${m.name}:${m.classId}:${m.level}:${m.hp}/${m.maxHp}:${m.zoneId === selfPlayer!.zoneId ? 1 : 0}`)
      .join(',')}`;
    if (partySig !== lastPartySidebarSig) {
      lastPartySidebarSig = partySig;
      partySidebar.classList.toggle('is-collapsed', partySidebarCollapsed);
      const chevron = partySidebarCollapsed ? '▸' : '▾';
      const bonusHtml =
        bonusPct > 0
          ? compact
            ? `<span>Party ${myParty.members.length}/4</span><strong>+${bonusPct}%</strong><span class="party-chevron">${chevron}</span>`
            : `<span>Party (${myParty.members.length}/4)</span><strong>+${bonusPct}% XP</strong><span class="party-chevron">${chevron}</span>`
          : `<span>Party ${myParty.members.length}/4</span><span class="party-chevron">${chevron}</span>`;
      const headerBtn = `<button type="button" class="party-sidebar-bonus party-sidebar-toggle" data-toggle-party-sidebar="1" title="${partySidebarCollapsed ? 'Expand party list' : 'Collapse party list'}">${bonusHtml}</button>`;
      const membersHtml = partySidebarCollapsed
        ? ''
        : myParty.members
            .map((m) => {
              const pct = Math.max(0, Math.min(100, (m.hp / Math.max(1, m.maxHp)) * 100));
              const clsDef = CLASS_DEFS[m.classId];
              const clsLetter = clsDef ? clsDef.name[0] : '?';
              const clsColor =
                m.classId === 'knight' ? '#f5b041' : m.classId === 'wizard' ? '#63b3ed' : '#6ee787';
              const offZone = m.zoneId !== selfPlayer!.zoneId;
              return `
                <div class="party-member-card${offZone ? ' is-off-zone' : ''}">
                  <div class="party-member-head">
                    <span class="party-member-name-wrap">
                      <span class="party-cls-dot" style="color:${clsColor}; border-color:${clsColor}66;">${clsLetter}</span>
                      <span class="party-member-name">${escapeHudHtml(m.name)}${m.id === myParty.leaderId ? '★' : ''}</span>
                    </span>
                    <span class="party-member-lvl">${compact ? m.level : `Lv.${m.level}`}</span>
                  </div>
                  <div class="bar-wrap bar-hp party-member-bar">
                    <div class="bar-fill" style="width:${pct}%"></div>
                  </div>
                </div>`;
            })
            .join('');
      partySidebar.innerHTML = headerBtn + membersHtml;
    }
  } else {
    partySidebar.hidden = true;
    lastPartySidebarSig = '';
  }

  // Live Group Ready Check HUD banner (auto-hidden when inactive or on Tutorial Island)
  const activeRc = myParty?.readyCheck ?? null;
  if (!onTutorialIsland && myParty && activeRc && activeRc.expiresAt > (currentSnapshot?.serverTime ?? Date.now())) {
    readyCheckBanner.hidden = false;
    if (lastChimingReadyCheckId !== activeRc.id) {
      lastChimingReadyCheckId = activeRc.id;
      audio.playReadyCheckChime();
    }
    const nowServer = currentSnapshot?.serverTime ?? Date.now();
    const secsLeft = Math.max(0, Math.ceil((activeRc.expiresAt - nowServer) / 1000));
    const myStatus = activeRc.responses[selfPlayer!.id] ?? 'pending';
    const rcSig = `${activeRc.id}|${secsLeft}|${myStatus}|${myParty.members
      .map((m) => `${m.id}:${activeRc.responses[m.id] ?? 'pending'}`)
      .join(',')}`;
    if (rcSig !== lastReadyCheckSig) {
      lastReadyCheckSig = rcSig;
      const memberChips = myParty.members
        .map((m) => {
          const st = activeRc.responses[m.id] ?? 'pending';
          return `<span class="ready-check-chip${st === 'ready' ? ' is-ready' : ''}">${st === 'ready' ? '✓' : pixelIconHtml('hourglass', 'px-icon-xs')} ${escapeHudHtml(m.name)}</span>`;
        })
        .join('');
      const actionRow =
        myStatus === 'pending'
          ? `<div class="ready-check-actions">
               <button type="button" class="btn-primary" data-rc-respond="1">✓ Ready</button>
               <button type="button" class="btn-danger" data-rc-respond="0">✕ Not Ready</button>
             </div>`
          : `<div style="font-size:0.68rem; color:#86efac; font-weight:700;">✓ You are Ready — waiting for party...</div>`;
      readyCheckBanner.innerHTML = `
        <div class="ready-check-head">
          <span class="ready-check-title">Ready Check: ${escapeHudHtml(activeRc.activity.label)}</span>
          <span class="ready-check-timer">${secsLeft}s</span>
        </div>
        <div class="ready-check-members">${memberChips}</div>
        ${actionRow}`;
    }
  } else {
    readyCheckBanner.hidden = true;
    lastReadyCheckSig = '';
  }

  updateToolSwapPill();
  refreshCombatMeterUi();

  const bars = getPlayerActionBars(selfPlayer);
  const activeBarIdx = Math.max(0, Math.min(bars.length - 1, selfPlayer.activeActionBar ?? 0));
  const activeBar = bars[activeBarIdx] ?? ['', '', '', '', ''];

  btnBarSwap.hidden = bars.length <= 1;
  const activeBarCustomName = actionBarNames[activeBarIdx]?.trim() || '';
  setTextIfChanged(
    barSwapCount,
    activeBarCustomName ? activeBarCustomName.slice(0, 6) : `${activeBarIdx + 1}/${bars.length}`
  );
  setTitleIfChanged(
    btnBarSwap,
    activeBarCustomName
      ? `Action Bar ${activeBarIdx + 1}: ${activeBarCustomName} (Tap to switch)`
      : `Action Bar ${activeBarIdx + 1}/${bars.length} (Tap to switch)`
  );

  const now = currentSnapshot?.serverTime ?? Date.now();
  const activeSelf = selfPlayer;

  const createRadialSlotButton = (opts: {
    entryId: string;
    className: string;
    keyHint: string;
    slotDataAttr: [string, string];
    emptyTitle: string;
    emptyLabel: string;
    onEmptyTap: () => void;
    flashPop?: boolean;
  }): RadialSlotRef => {
    const { entryId, className, keyHint, slotDataAttr, emptyTitle, emptyLabel, onEmptyTap, flashPop } = opts;
    const vis = getAbilityVisual(entryId);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = className;
    btn.setAttribute(slotDataAttr[0], slotDataAttr[1]);
    if (flashPop) {
      flashButtonUse(btn, 280);
    }

    let costBadge: HTMLSpanElement | null = null;
    const cd = document.createElement('span');
    cd.className = 'slot-cd-overlay';
    cd.hidden = true;

    if (vis) {
      btn.style.background = `radial-gradient(circle at 30% 25%, ${vis.bg2} 0%, ${vis.bg} 82%)`;
      btn.style.borderColor = vis.rim;
      btn.style.color = vis.fg;
      btn.style.boxShadow = `0 6px 16px rgba(0, 0, 0, 0.58), 0 0 12px ${vis.rim}44, inset 0 2px 3px rgba(255, 255, 255, 0.28)`;

      const sp = SPELLS[entryId];
      if (vis.isPotion && vis.itemId) {
        const qty = getConsumableQuantity(activeSelf, vis.itemId);
        btn.title = `${vis.name} (×${qty})`;
        btn.innerHTML = `
          <span class="radial-key-hint">${keyHint}</span>
          <span class="radial-ability-icon">${vis.iconSvg}</span>
          <span class="radial-ability-name">${vis.short}</span>
        `;
        costBadge = document.createElement('span');
        costBadge.className = 'radial-cost-badge potion-qty';
        costBadge.textContent = `×${qty}`;
        btn.appendChild(costBadge);
        btn.appendChild(cd);
        onInstantTap(btn, () => {
          flashButtonUse(btn);
          triggerActionEntry(entryId);
        });
      } else if (sp && isAimableSpell(sp)) {
        btn.classList.add('aimable-ability');
        if (isAimableMovementSpell(sp)) {
          btn.classList.add('aimable-movement');
        }
        btn.dataset.spellId = sp.id;
        btn.style.setProperty('--spell-bg', vis.bg);
        btn.style.setProperty('--spell-bg2', vis.bg2);
        btn.style.setProperty('--spell-rim', vis.rim);
        btn.title = isAimableMovementSpell(sp)
          ? `${sp.name} (${sp.mpCost} MP) — Tap for quick dodge, or hold & drag to control direction & distance`
          : `${sp.name} (${sp.mpCost} MP) — Tap or hold & drag to aim, release to fire`;
        btn.innerHTML = `
          <span class="ability-stick-ring" aria-hidden="true"></span>
          <span class="ability-cancel-tag" aria-hidden="true">CANCEL</span>
          <span class="radial-key-hint">${keyHint}</span>
          <span class="ability-stick-knob" aria-hidden="true">
            <span class="radial-ability-icon">${vis.iconSvg}</span>
            <span class="radial-ability-name">${vis.short}</span>
          </span>
        `;
        const knob = btn.querySelector<HTMLSpanElement>('.ability-stick-knob')!;
        costBadge = document.createElement('span');
        costBadge.className = 'radial-cost-badge';
        costBadge.textContent = `${sp.mpCost}mp`;
        btn.appendChild(costBadge);
        btn.appendChild(cd);

        btn.addEventListener('pointerdown', (ev) => startAbilityAim(ev, sp.id, btn, knob));
        btn.addEventListener('lostpointercapture', (ev) => {
          if (activeAbilityAim && ev.pointerId === activeAbilityAim.pointerId) {
            cancelActiveAbilityAim();
          }
        });
      } else if (sp) {
        btn.dataset.spellId = sp.id;
        btn.title = `${sp.name} (${sp.mpCost} MP)`;
        btn.innerHTML = `
          <span class="radial-key-hint">${keyHint}</span>
          <span class="radial-ability-icon">${vis.iconSvg}</span>
          <span class="radial-ability-name">${vis.short}</span>
        `;
        costBadge = document.createElement('span');
        costBadge.className = 'radial-cost-badge';
        costBadge.textContent = `${sp.mpCost}mp`;
        btn.appendChild(costBadge);
        btn.appendChild(cd);
        onInstantTap(btn, () => {
          flashButtonUse(btn);
          triggerActionEntry(entryId);
        });
      }
    } else {
      btn.classList.add('radial-empty');
      btn.title = emptyTitle;
      btn.innerHTML = `
        <span class="radial-key-hint">${keyHint}</span>
        <span class="radial-ability-icon">${SVG_ICONS.plus}</span>
        <span class="radial-ability-name">${emptyLabel}</span>
      `;
      btn.appendChild(cd);
      onInstantTap(btn, onEmptyTap);
    }

    const initRemMs =
      entryId && !entryId.startsWith('item:') ? Math.max(0, (activeSelf.spellCooldowns[entryId] ?? 0) - now) : 0;
    return { entryId, btn, cd, costBadge, wasOnCooldown: initRemMs > 0 };
  };

  const spellSig = `${activeBarIdx}|${activeBar.join(',')}`;
  if (spellSig !== lastSpellBarSig) {
    if (
      activeAbilityAim &&
      (spellSlotsContainer.contains(activeAbilityAim.btn) || movementSlotsContainer.contains(activeAbilityAim.btn))
    ) {
      cancelActiveAbilityAim();
    }
    const didBarChange = lastRenderedBarIdx !== -1 && lastRenderedBarIdx !== activeBarIdx;
    lastSpellBarSig = spellSig;
    lastRenderedBarIdx = activeBarIdx;
    spellSlotRefs.length = 0;
    spellSlotsContainer.innerHTML = '';
    movementSlotsContainer.innerHTML = '';

    for (let idx = 0; idx < 5; idx++) {
      const entryId = activeBar[idx] ?? '';
      const capturedBar = activeBarIdx;
      const capturedSlot = idx;
      const isRightSide = idx >= 3;
      const rightIdx = idx - 3;
      const ref = createRadialSlotButton({
        entryId,
        className: isRightSide
          ? `radial-ability-btn movement-slot-btn movement-slot-${rightIdx}${didBarChange ? ' bar-swap-pop' : ''}`
          : `radial-ability-btn radial-slot-${idx}${didBarChange ? ' bar-swap-pop' : ''}`,
        keyHint: String(idx + 1),
        slotDataAttr: ['data-slot-index', String(idx)],
        emptyTitle: `Action Bar ${activeBarIdx + 1} · Slot ${idx + 1} (Tap to Bind)`,
        emptyLabel: 'Bind',
        flashPop: didBarChange,
        onEmptyTap: () => {
          hapticTap(false);
          selectedActionBarIdx = capturedBar;
          selectedActionSlotIdx = capturedSlot;
          openGameModal('spells');
        }
      });
      if (isRightSide) {
        movementSlotsContainer.appendChild(ref.btn);
      } else {
        spellSlotsContainer.appendChild(ref.btn);
      }
      spellSlotRefs.push(ref);
    }
  }

  const targetedInterruptible = Boolean(
    targeted?.telegraph?.interruptible && targeted.telegraph.triggersAt > now
  );
  const updateSlotRefs = (refs: RadialSlotRef[]) => {
    for (const ref of refs) {
      if (!ref.entryId) continue;
      if (ref.entryId.startsWith('item:')) {
        const itemId = ref.entryId.slice(5);
        const qty = getConsumableQuantity(activeSelf, itemId);
        if (ref.costBadge) ref.costBadge.textContent = `×${qty}`;
        ref.btn.classList.toggle('on-cooldown', qty <= 0);
        ref.btn.classList.remove('is-oom', 'is-interrupt-ready', 'needs-weapon');
        ref.cd.hidden = true;
        continue;
      }
      const sp = SPELLS[ref.entryId];
      const readyAt = activeSelf.spellCooldowns[ref.entryId] ?? 0;
      const remMs = Math.max(0, readyAt - now);
      const onCd = remMs > 0;
      const wpnOk = sp ? checkSpellWeaponRequirement(activeSelf, sp).ok : true;
      const needsWeapon = !wpnOk;
      const isOom = !onCd && !needsWeapon && Boolean(sp && activeSelf.mp < sp.mpCost);
      ref.btn.classList.toggle('on-cooldown', onCd);
      ref.btn.classList.toggle('needs-weapon', needsWeapon);
      ref.btn.classList.toggle('is-oom', isOom);
      ref.btn.classList.toggle(
        'is-interrupt-ready',
        targetedInterruptible && !onCd && !needsWeapon && !isOom && INTERRUPT_SPELL_IDS.has(ref.entryId)
      );
      if (onCd) {
        ref.cd.hidden = false;
        ref.cd.textContent = (remMs / 1000).toFixed(1);
      } else {
        ref.cd.hidden = true;
        if (ref.wasOnCooldown) {
          ref.btn.classList.remove('cd-ready-flash');
          void ref.btn.offsetWidth;
          ref.btn.classList.add('cd-ready-flash');
        }
      }
      ref.wasOnCooldown = onCd;
    }
  };
  updateSlotRefs(spellSlotRefs);
}

const MAX_VISIBLE_TOASTS = 2;
const toastTimers = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();

function showToast(text: string, tone: 'info' | 'success' | 'warning' | 'danger'): void {
  if (starfallSailCutscene.isActive()) {
    if (!deferredSailToasts.some((t) => t.text === text && t.tone === tone)) {
      if (deferredSailToasts.length >= 3) {
        deferredSailToasts.shift();
      }
      deferredSailToasts.push({ text, tone });
    }
    return;
  }
  const ttlMs = tone === 'warning' || tone === 'danger' ? 3800 : 2800;
  const dedupeKey =
    tone === 'warning' && text.startsWith('Inventory full') ? 'inventory-full' : `${tone}:${text}`;
  const existing = Array.from(toastStack.children).find(
    (node) => (node as HTMLElement).dataset.toastKey === dedupeKey
  ) as HTMLElement | undefined;

  const renderedHtml = replaceEmojisWithPixelIcons(escapeHudHtml(text));

  if (existing) {
    existing.innerHTML = renderedHtml;
    existing.classList.remove('toast-pulse');
    void existing.offsetWidth;
    existing.classList.add('toast-pulse');
    const prevTimer = toastTimers.get(existing);
    if (prevTimer) clearTimeout(prevTimer);
    toastTimers.set(
      existing,
      setTimeout(() => {
        existing.remove();
      }, ttlMs)
    );
    return;
  }

  const el = document.createElement('div');
  el.className = `toast toast-${tone}`;
  el.dataset.toastKey = dedupeKey;
  el.innerHTML = renderedHtml;
  toastStack.appendChild(el);
  while (toastStack.children.length > MAX_VISIBLE_TOASTS) {
    const oldest = toastStack.firstChild as HTMLElement | null;
    if (!oldest) break;
    const oldTimer = toastTimers.get(oldest);
    if (oldTimer) clearTimeout(oldTimer);
    oldest.remove();
  }
  toastTimers.set(
    el,
    setTimeout(() => {
      el.remove();
    }, ttlMs)
  );
}

// === Slice 1: In-Game Classic vs. New Combat Feel Toggle & Live Tuner ===
const COMBAT_FEEL_STORAGE_KEY = 'lutik_combat_feel_v1';

function loadSavedCombatFeel(): CombatFeelTuning {
  try {
    const raw = localStorage.getItem(COMBAT_FEEL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CombatFeelTuning>;
      return normalizeCombatFeelTuning(parsed, DEFAULT_WEIGHTY_COMBAT_FEEL);
    }
  } catch {
    // ignore storage errors in restricted webviews
  }
  return { ...DEFAULT_WEIGHTY_COMBAT_FEEL };
}

let combatFeelTuning: CombatFeelTuning = loadSavedCombatFeel();

const btnCombatFeel = document.getElementById('btn-combat-feel') as HTMLButtonElement | null;
const hudFeelLabel = document.getElementById('hud-feel-label');
const combatFeelPopover = document.getElementById('combat-feel-popover');
const btnCombatFeelClose = document.getElementById('btn-combat-feel-close') as HTMLButtonElement | null;
const btnFeelModeWeighty = document.getElementById('btn-feel-mode-weighty') as HTMLButtonElement | null;
const btnFeelModeClassic = document.getElementById('btn-feel-mode-classic') as HTMLButtonElement | null;
const combatFeelSliders = document.getElementById('combat-feel-sliders');
const feelKnightVal = document.getElementById('feel-knight-val');
const feelBowmanVal = document.getElementById('feel-bowman-val');
const feelBowmanSlider = document.getElementById('feel-bowman-slider') as HTMLInputElement | null;
const feelMageVal = document.getElementById('feel-mage-val');
const feelMageSlider = document.getElementById('feel-mage-slider') as HTMLInputElement | null;
const feelDodgeCancel = document.getElementById('feel-dodge-cancel') as HTMLInputElement | null;
const btnFeelReset = document.getElementById('btn-feel-reset') as HTMLButtonElement | null;
const knightPresetButtons = Array.from(
  document.querySelectorAll<HTMLButtonElement>('[data-knight-preset]')
);

function getActiveKnightPreset(t: CombatFeelTuning): 'stop' | 'step' | 'slow' | 'free' {
  if (t.knightMoveMult >= 0.9) return 'free';
  if (t.knightMoveMult >= 0.18) return 'slow';
  return t.knightStepIn ? 'step' : 'stop';
}

function renderCombatFeelUi(): void {
  const isWeighty = combatFeelTuning.mode === 'weighty';
  if (btnCombatFeel) {
    btnCombatFeel.classList.toggle('is-weighty', isWeighty);
  }
  if (hudFeelLabel) {
    hudFeelLabel.textContent = isWeighty ? 'New Feel' : 'Classic';
  }
  if (btnFeelModeWeighty) btnFeelModeWeighty.classList.toggle('active', isWeighty);
  if (btnFeelModeClassic) btnFeelModeClassic.classList.toggle('active', !isWeighty);
  if (combatFeelSliders) combatFeelSliders.classList.toggle('is-disabled', !isWeighty);

  const preset = getActiveKnightPreset(combatFeelTuning);
  for (const btn of knightPresetButtons) {
    btn.classList.toggle('active', btn.dataset.knightPreset === preset);
  }
  if (feelKnightVal) {
    feelKnightVal.textContent =
      preset === 'stop'
        ? 'Full Stop (0%)'
        : preset === 'step'
          ? 'Stop + Step-In'
          : preset === 'slow'
            ? 'Slow Walk (25%)'
            : 'Free Move (100%)';
  }
  const bowPct = Math.round(combatFeelTuning.bowmanMoveMult * 100);
  if (feelBowmanVal) feelBowmanVal.textContent = `${bowPct}%`;
  if (feelBowmanSlider) feelBowmanSlider.value = String(bowPct);

  const magePct = Math.round(combatFeelTuning.mageMoveMult * 100);
  if (feelMageVal) feelMageVal.textContent = `${magePct}%`;
  if (feelMageSlider) feelMageSlider.value = String(magePct);

  if (feelDodgeCancel) feelDodgeCancel.checked = combatFeelTuning.dodgeCancelsAction;
}

function saveCombatFeel(): void {
  try {
    localStorage.setItem(COMBAT_FEEL_STORAGE_KEY, JSON.stringify(combatFeelTuning));
  } catch {
    // ignore storage errors
  }
}

function syncCombatFeelToServer(): void {
  if (selfPlayer) {
    selfPlayer.combatFeel = { ...combatFeelTuning };
  }
  if (renderer.self) {
    renderer.self.combatFeel = { ...combatFeelTuning };
  }
  network.send({ type: 'set_combat_feel', tuning: { ...combatFeelTuning } });
}

function applyCombatFeelUpdate(patch: Partial<CombatFeelTuning>, announce?: string): void {
  combatFeelTuning = normalizeCombatFeelTuning(patch, combatFeelTuning);
  saveCombatFeel();
  renderCombatFeelUi();
  syncCombatFeelToServer();
  if (announce) {
    showToast(announce, 'info');
  }
}

function setCombatFeelPopoverOpen(open: boolean): void {
  if (!combatFeelPopover || !btnCombatFeel) return;
  combatFeelPopover.hidden = !open;
  btnCombatFeel.setAttribute('aria-expanded', open ? 'true' : 'false');
}

const COMBAT_FEEL_LAB_ENABLED =
  IS_LOCAL_PLAYTEST_MODE ||
  (typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('feelLab'));

if (btnCombatFeel && combatFeelPopover) {
  btnCombatFeel.hidden = !COMBAT_FEEL_LAB_ENABLED;
  renderCombatFeelUi();

  btnCombatFeel.addEventListener('click', (e) => {
    e.stopPropagation();
    setCombatFeelPopoverOpen(combatFeelPopover.hidden);
  });

  btnCombatFeelClose?.addEventListener('click', () => {
    setCombatFeelPopoverOpen(false);
  });

  btnFeelModeWeighty?.addEventListener('click', () => {
    applyCombatFeelUpdate(
      { mode: 'weighty' },
      'New Combat Feel active — weighty swings, 3-hit combos & ability animations!'
    );
  });

  btnFeelModeClassic?.addEventListener('click', () => {
    applyCombatFeelUpdate(
      { mode: 'classic' },
      'Classic Lutik Combat active — original free-glide movement restored.'
    );
  });

  for (const btn of knightPresetButtons) {
    btn.addEventListener('click', () => {
      const preset = btn.dataset.knightPreset;
      if (preset === 'stop') {
        applyCombatFeelUpdate({ mode: 'weighty', knightMoveMult: 0, knightStepIn: false });
      } else if (preset === 'step') {
        applyCombatFeelUpdate({ mode: 'weighty', knightMoveMult: 0, knightStepIn: true });
      } else if (preset === 'slow') {
        applyCombatFeelUpdate({ mode: 'weighty', knightMoveMult: 0.25, knightStepIn: false });
      } else if (preset === 'free') {
        applyCombatFeelUpdate({ mode: 'weighty', knightMoveMult: 1, knightStepIn: false });
      }
    });
  }

  feelBowmanSlider?.addEventListener('input', () => {
    const pct = Number(feelBowmanSlider.value) / 100;
    applyCombatFeelUpdate({ mode: 'weighty', bowmanMoveMult: pct });
  });

  feelMageSlider?.addEventListener('input', () => {
    const pct = Number(feelMageSlider.value) / 100;
    applyCombatFeelUpdate({ mode: 'weighty', mageMoveMult: pct });
  });

  feelDodgeCancel?.addEventListener('change', () => {
    applyCombatFeelUpdate({ dodgeCancelsAction: Boolean(feelDodgeCancel.checked) });
  });

  btnFeelReset?.addEventListener('click', () => {
    applyCombatFeelUpdate({ ...DEFAULT_WEIGHTY_COMBAT_FEEL }, 'Combat Feel reset to defaults.');
  });

  document.addEventListener('pointerdown', (e) => {
    if (combatFeelPopover.hidden) return;
    const target = e.target as Node | null;
    if (target && !combatFeelPopover.contains(target) && !btnCombatFeel.contains(target)) {
      setCombatFeelPopoverOpen(false);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !combatFeelPopover.hidden) {
      setCombatFeelPopoverOpen(false);
    }
  });
}

// Prevent iOS Safari / PWA rubber-band scrolling or viewport sliding when dragging combat buttons or near the bottom edge
if (typeof window !== 'undefined' && gameScreen) {
  const isInsideScrollableGamePanel = (startNode: EventTarget | null): boolean => {
    let el = startNode instanceof HTMLElement ? startNode : null;
    while (el && el !== gameScreen) {
      const tag = el.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
      if (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) {
        const style = window.getComputedStyle(el);
        const oy = style.overflowY;
        const ox = style.overflowX;
        if (oy === 'auto' || oy === 'scroll' || ox === 'auto' || ox === 'scroll') {
          return true;
        }
      }
      el = el.parentElement;
    }
    return false;
  };

  gameScreen.addEventListener(
    'touchmove',
    (ev) => {
      if (gameScreen.hidden) return;
      if (isInsideScrollableGamePanel(ev.target)) return;
      ev.preventDefault();
    },
    { passive: false }
  );

  const snapViewportBackIfDrifted = () => {
    if (gameScreen.hidden) return;
    const activeTag = document.activeElement?.tagName;
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;
    if (window.scrollY !== 0 || window.scrollX !== 0) {
      window.scrollTo(0, 0);
    }
  };
  window.addEventListener('scroll', snapViewportBackIfDrifted, { passive: true });
  window.visualViewport?.addEventListener('scroll', snapViewportBackIfDrifted, { passive: true });
}

// iOS & mobile background/foreground lifecycle: suspend audio, release inputs, trim sprite caches on background;
// probe/reconnect socket and restore audio smoothly on foreground return.
bindNativeAppLifecycle({
  onBackground: () => {
    suspendSharedAudioContext();
    joystick.releaseStick();
    releaseAllAttackInputs(false);
    renderer.trimMemoryCaches();
  },
  onForeground: () => {
    network.checkConnectionNow('resume');
    if (audio.enabled || music.enabled) {
      unlockSharedAudioContext(false);
    }
  }
});

// Register lightweight offline app-shell Service Worker in web PWA builds only
// (never register in playtest sandbox or native Capacitor / iOS WKWebView containers, where bundled assets load natively).
if (
  import.meta.env.PROD &&
  !IS_LOCAL_PLAYTEST_MODE &&
  !Capacitor.isNativePlatform() &&
  !isNativeIosWebView() &&
  typeof window !== 'undefined' &&
  'serviceWorker' in navigator
) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // ignore service worker registration errors in embedded webviews
    });
  });
}
