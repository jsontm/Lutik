import './style.css';
import {
  canFitItemInInventory,
  checkQuestRequirements,
  checkSpellWeaponRequirement,
  chebyshevDistance,
  CLASS_DEFS,
  CLASS_LIST,
  DEFAULT_WEIGHTY_COMBAT_FEEL,
  EMOTE_LIST,
  findPath,
  FIRST_JOB_UNLOCK_LEVEL,
  FISHING_SPOT_TIERS,
  getActiveSpellMutatorId,
  getClaimableDailyBountyCount,
  getConsumableQuantity,
  getDefaultMovementSlots,
  getEffectiveBasicAttack,
  getEffectiveMainSpell,
  getMonsterAggroBadge,
  getNpcQuestMarker,
  getPartyXpBonusPct,
  getPlayerJobBadge,
  getPlayerJobDisplayName,
  getPlayerJobTier,
  getQuestProgress,
  getQuickConsumableSlots,
  getStageProgressCounts,
  getTownBoardReadyCount,
  getTutorialTownGuideByModal,
  getZoneSignpostTheme,
  hasQuestUnlock,
  isAimableMovementSpell,
  isAimableSpell,
  isPlayerUnarmed,
  isTileWalkable,
  isTutorialStepReadyToAck,
  isValenholdTutorialStep,
  isValidTutorialMenuId,
  ITEM_TEMPLATES,
  MAX_CHARACTER_SLOTS,
  MAX_INVENTORY_SIZE,
  MONSTER_TEMPLATES,
  MOUNT_DEFS,
  MOVEMENT_PULL_MIN_RATIO,
  normalizeCombatFeelTuning,
  QUEST_DEFINITIONS,
  skillXpForNext,
  SPELLS,
  SUBCLASS_DEFS,
  SUBCLASS_UNLOCK_LEVEL,
  TUTORIAL_ATTACK_GOAL,
  TUTORIAL_COMBAT_ABILITY_GOAL,
  TUTORIAL_ISLAND_ZONE_ID,
  TUTORIAL_MENU_GUIDES,
  TUTORIAL_MOVE_DIRECTIONS,
  TUTORIAL_STEP_ORDER,
  TUTORIAL_STEP_REQUIREMENTS,
  TUTORIAL_TOWN_STOP_BY_STEP,
  WORLD_MAP_ZONE_MAP,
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
  type PlayerState,
  type PortalState,
  type PublicPlayer,
  type QuestCompleteEvent,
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
import {
  fetchServerConfig,
  getSavedOnlineToken,
  getSavedServerUrl,
  mountGoogleSignInButton,
  onlineCreateCharacter,
  onlineDeleteCharacter,
  onlineGoogleLogin,
  onlineLogin,
  onlineRegister,
  onlineResetAccount,
  onlineRestoreSession,
  resolveHttpBaseUrl,
  resolveWsEndpoint,
  saveOnlineToken,
  setSavedServerUrl,
  type ActiveAccountSession
} from './accountClient';
import { audio } from './audio';
import { getCharacterSprite } from './characterSprites';
import { hapticNotify, hapticTap, initNativeChrome } from './haptics';
import { getItemSpriteDataUrl } from './itemSprites';
import { DynamicJoystick } from './joystick';
import { computeXpGainDelta, readDeviceEnvSnapshot, resolveLayoutMode, type HudLayoutPref } from './layoutMode';
import { getEmoteSpriteDataUrl, getMountSpriteDataUrl } from './mountSprites';
import { music } from './music';
import { GameNetwork } from './network';
import { WorldRenderer } from './renderer';
import { SkillingMiniGameController } from './skillingMiniGame';
import { SpriteAtlas } from './sprites';
import type { StarfallIntroOverlay } from './starfallIntro';
import type { StarfallSailCutsceneOverlay } from './starfallSailCutscene';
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
import {
  clearBankMultiSelection,
  DEFAULT_KEYBINDS,
  dismissEquipTooltip,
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

const atlas = new SpriteAtlas();
const network = new GameNetwork();
const skillingUi = new SkillingMiniGameController((msg) => network.send(msg));

// Lobby / Account / Character Select DOM references
const authScreen = document.getElementById('auth-screen')!;
const authSubtitle = document.getElementById('auth-subtitle')!;
const viewLogin = document.getElementById('view-login')!;
const viewCharacters = document.getElementById('view-characters')!;
const viewCreateCharacter = document.getElementById('view-create-character')!;

const tabSignIn = document.getElementById('tab-signin') as HTMLButtonElement;
const tabRegister = document.getElementById('tab-register') as HTMLButtonElement;
const loginForm = document.getElementById('login-form') as HTMLFormElement;
const displayNameGroup = document.getElementById('display-name-group')!;
const accountDisplayNameInput = document.getElementById('account-display-name') as HTMLInputElement;
const accountEmailInput = document.getElementById('account-email') as HTMLInputElement;
const accountPasswordInput = document.getElementById('account-password') as HTMLInputElement;
const authSubmitBtn = document.getElementById('auth-submit-btn') as HTMLButtonElement;
const googleSignInSlot = document.getElementById('google-signin-slot')!;
const googleSignInHint = document.getElementById('google-signin-hint')!;
const serverOptions = document.getElementById('server-options') as HTMLDetailsElement;
const serverUrlInput = document.getElementById('server-url') as HTMLInputElement;
const btnTestServer = document.getElementById('btn-test-server') as HTMLButtonElement;
const serverStatusLine = document.getElementById('server-status-line')!;
const authError = document.getElementById('auth-error')!;
const authNotice = document.getElementById('auth-notice')!;

const lobbyAccountEmail = document.getElementById('lobby-account-email')!;
const lobbyRealmBadge = document.getElementById('lobby-realm-badge')!;
const lobbyProviderBadge = document.getElementById('lobby-provider-badge')!;
const lobbySlotCount = document.getElementById('lobby-slot-count')!;
const btnAccountSettings = document.getElementById('btn-account-settings') as HTMLButtonElement;
const btnSignOut = document.getElementById('btn-sign-out') as HTMLButtonElement;
const characterSlotsGrid = document.getElementById('character-slots-grid')!;
const rosterError = document.getElementById('roster-error')!;
const rosterNotice = document.getElementById('roster-notice')!;

const btnBackToRoster = document.getElementById('btn-back-to-roster') as HTMLButtonElement;
const createSlotLabel = document.getElementById('create-slot-label')!;
const createCharForm = document.getElementById('create-char-form') as HTMLFormElement;
const heroNameInput = document.getElementById('hero-name') as HTMLInputElement;
const classGrid = document.getElementById('class-grid')!;
const createSkipTutorial = document.getElementById('create-skip-tutorial') as HTMLInputElement;
const createCharSubmit = document.getElementById('create-char-submit') as HTMLButtonElement;
const createCharError = document.getElementById('create-char-error')!;

const accountSettingsBackdrop = document.getElementById('account-settings-backdrop')!;
const settingsModalClose = document.getElementById('settings-modal-close') as HTMLButtonElement;
const settingsEmail = document.getElementById('settings-email')!;
const settingsProviders = document.getElementById('settings-providers')!;
const settingsRealmMode = document.getElementById('settings-realm-mode')!;
const settingsSlotsUsed = document.getElementById('settings-slots-used')!;
const resetConfirmInput = document.getElementById('reset-confirm-input') as HTMLInputElement;
const btnConfirmResetAccount = document.getElementById('btn-confirm-reset-account') as HTMLButtonElement;
const settingsError = document.getElementById('settings-error')!;
const lobbyToggleMinimap = document.getElementById('lobby-toggle-minimap') as HTMLInputElement;
const lobbyMinimapSizeRow = document.getElementById('lobby-minimap-size-row')!;
const lobbyMinimapSizeValue = document.getElementById('lobby-minimap-size-value')!;
const lobbyMinimapSizeSlider = document.getElementById('lobby-minimap-size-slider') as HTMLInputElement;
const lobbyMinimapPresetBtns = Array.from(
  document.querySelectorAll<HTMLButtonElement>('[data-lobby-minimap-scale]')
);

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
    runecraftingAltarName = `${npc.name}'s Runic Altar`;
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
  onAction: (npcId, action, questId) => {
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
    network.send({ type: 'quest_dialogue_action', npcId, action, questId });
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
const hudName = document.getElementById('hud-name')!;
const hudLevel = document.getElementById('hud-level')!;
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
  if (!showCombatMeter || !isActive || selfPlayer?.zoneId === TUTORIAL_ISLAND_ZONE_ID) {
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
const btnDeathRevive = document.getElementById('btn-death-revive') as HTMLButtonElement;

const partySidebar = document.getElementById('party-sidebar')!;
const hudBuffs = document.getElementById('hud-buffs')!;
const buffPopover = document.getElementById('buff-popover')!;
const hudTop = document.getElementById('hud-top')!;
const hudCenterStack = hudTop.querySelector<HTMLElement>('.hud-center-stack')!;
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

let starfallIntroInstance: StarfallIntroOverlay | null = null;
let starfallIntroLoadSeq = 0;
const starfallIntro = {
  show(player: PlayerState): void {
    const seq = ++starfallIntroLoadSeq;
    if (starfallIntroInstance) {
      starfallIntroInstance.show(player);
      return;
    }
    void import('./starfallIntro').then(({ StarfallIntroOverlay }) => {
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
      if (seq === starfallIntroLoadSeq) {
        starfallIntroInstance.show(player);
      }
    });
  },
  hideImmediate(): void {
    starfallIntroLoadSeq++;
    starfallIntroInstance?.hideImmediate();
  },
  isActive(): boolean {
    return starfallIntroInstance?.isActive() ?? false;
  }
};

let starfallSailInstance: StarfallSailCutsceneOverlay | null = null;
let starfallSailLoadSeq = 0;
const starfallSailCutscene = {
  show(player: PlayerState): void {
    const seq = ++starfallSailLoadSeq;
    if (starfallSailInstance) {
      starfallSailInstance.show(player);
      return;
    }
    void import('./starfallSailCutscene').then(({ StarfallSailCutsceneOverlay }) => {
      if (!starfallSailInstance) {
        starfallSailInstance = new StarfallSailCutsceneOverlay({
          overlay: document.getElementById('starfall-sail-overlay')!,
          canvas: document.getElementById('starfall-sail-canvas') as HTMLCanvasElement,
          kickerEl: document.getElementById('starfall-sail-kicker')!,
          titleEl: document.getElementById('starfall-sail-title')!,
          subEl: document.getElementById('starfall-sail-sub')!,
          skipBtn: document.getElementById('btn-starfall-sail-skip') as HTMLButtonElement
        });
      }
      if (seq === starfallSailLoadSeq) {
        starfallSailInstance.show(player);
      }
    });
  },
  hideImmediate(): void {
    starfallSailLoadSeq++;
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
let tutorialArrowRafId: number | null = null;
let tutorialArrowFollowupTimer: number | null = null;
let lastChimingReadyCheckId: string | null = null;
let zoneFadeHideTimer: number | null = null;
let pendingStarfallIntroCharId: string | null = null;

function isOnTutorialIsland(): boolean {
  return Boolean(
    selfPlayer?.zoneId === TUTORIAL_ISLAND_ZONE_ID || currentMap?.id === TUTORIAL_ISLAND_ZONE_ID
  );
}

function isOnActiveTutorial(): boolean {
  if (!selfPlayer?.tutorial || selfPlayer.tutorial.completed) return false;
  if (selfPlayer.zoneId === TUTORIAL_ISLAND_ZONE_ID) return true;
  return isValenholdTutorialStep(selfPlayer.tutorial.step);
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

function getDockButtonForTutorialEntry(entryId: TutorialDockEntryId): HTMLButtonElement | null {
  if (entryId === 'heroes') {
    return document.getElementById('dock-switch-char') as HTMLButtonElement | null;
  }
  if (entryId === 'chat') {
    return document.getElementById('btn-hud-chat-popout') as HTMLButtonElement | null;
  }
  return menuDock.querySelector<HTMLButtonElement>(`.dock-btn[data-modal="${entryId}"]`);
}

function isDockButtonCoveredByWindow(rect: DOMRect): boolean {
  const cx = rect.left + rect.width * 0.5;
  const cy = rect.top + rect.height * 0.5;
  for (const win of openWindows.values()) {
    if (win.zIndex <= menuDockZ) continue;
    const wr = win.el.getBoundingClientRect();
    if (cx >= wr.left && cx <= wr.right && cy >= wr.top && cy <= wr.bottom) {
      return true;
    }
  }
  return false;
}

function clearTutorialInWinTargets(): void {
  document.querySelectorAll('.tutorial-inwin-target').forEach((el) => {
    el.classList.remove('tutorial-inwin-target');
  });
}

function isRectCoveredByAnyWindow(rect: DOMRect, ignoreWindowId?: ModalId): boolean {
  const cx = rect.left + rect.width * 0.5;
  const cy = rect.top + rect.height * 0.5;
  for (const win of openWindows.values()) {
    if (ignoreWindowId && win.id === ignoreWindowId) continue;
    const wr = win.el.getBoundingClientRect();
    if (cx >= wr.left && cx <= wr.right && cy >= wr.top && cy <= wr.bottom) {
      return true;
    }
  }
  return false;
}

function isPointCoveredByHigherWindow(win: FloatingWindowEntry, cx: number, cy: number): boolean {
  for (const other of openWindows.values()) {
    if (other.id === win.id || other.zIndex <= win.zIndex) continue;
    const wr = other.el.getBoundingClientRect();
    if (cx >= wr.left && cx <= wr.right && cy >= wr.top && cy <= wr.bottom) {
      return true;
    }
  }
  return false;
}

function renderTutorialGuideArrows(): void {
  clearTutorialInWinTargets();

  if (!isOnActiveTutorial() || !selfPlayer?.tutorial) {
    if (!tutorialArrowLayer.hidden || tutorialArrowLayer.innerHTML) {
      tutorialArrowLayer.hidden = true;
      tutorialArrowLayer.innerHTML = '';
    }
    return;
  }

  const tut = selfPlayer.tutorial;
  const req = TUTORIAL_STEP_REQUIREMENTS[tut.step];
  if (!req || req.requireMode === 'action') {
    if (!tutorialArrowLayer.hidden || tutorialArrowLayer.innerHTML) {
      tutorialArrowLayer.hidden = true;
      tutorialArrowLayer.innerHTML = '';
    }
    return;
  }

  const visited = new Set<string>(tut.visitedMenus ?? []);
  const readyToAck = isTutorialStepReadyToAck(tut, tut.step);

  if (pinnedTutorialArrowMenu && !req.featuredMenus.includes(pinnedTutorialArrowMenu)) {
    pinnedTutorialArrowMenu = null;
  }
  if (pinnedTutorialArrowMenu && pinnedTutorialArrowMenu !== 'heroes' && visited.has(pinnedTutorialArrowMenu)) {
    pinnedTutorialArrowMenu = null;
  }

  const arrowUpUrl = getPixelIconDataUrl('arrow_up');
  const arrowDownUrl = getPixelIconDataUrl('arrow_down');
  const vw = window.innerWidth || 800;
  const vh = window.innerHeight || 600;
  const fragments: string[] = [];

  const clampArrowX = (x: number): number => Math.round(Math.max(58, Math.min(vw - 58, x)));

  const pushDownArrow = (x: number, y: number, tagText: string, targetKey: string, extraCls = ''): void => {
    const cx = clampArrowX(x);
    const cy = Math.round(Math.max(44, Math.min(vh - 14, y)));
    fragments.push(`
      <div class="tutorial-guide-arrow is-down${extraCls ? ` ${extraCls}` : ''}" data-arrow-target="${escapeHudHtml(targetKey)}" style="left:${cx}px;top:${cy}px;">
        ${tagText ? `<span class="tutorial-arrow-tag">${escapeHudHtml(tagText)}</span>` : ''}
        <img src="${arrowDownUrl}" alt="" class="tutorial-arrow-img" draggable="false" />
      </div>
    `);
  };

  const pushUpArrow = (x: number, y: number, tagText: string, targetKey: string, extraCls = ''): void => {
    const cx = clampArrowX(x);
    const cy = Math.round(Math.max(8, Math.min(vh - 54, y)));
    fragments.push(`
      <div class="tutorial-guide-arrow is-up${extraCls ? ` ${extraCls}` : ''}" data-arrow-target="${escapeHudHtml(targetKey)}" style="left:${cx}px;top:${cy}px;">
        <img src="${arrowUpUrl}" alt="" class="tutorial-arrow-img" draggable="false" />
        ${tagText ? `<span class="tutorial-arrow-tag">${escapeHudHtml(tagText)}</span>` : ''}
      </div>
    `);
  };

  const addElementArrow = (
    el: HTMLElement,
    tagText: string,
    targetKey: string,
    scrollContainer?: HTMLElement,
    scrollDownTag?: string,
    ownerWin?: FloatingWindowEntry
  ): boolean => {
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return false;
    el.classList.add('tutorial-inwin-target');

    if (scrollContainer) {
      const sr = scrollContainer.getBoundingClientRect();
      if (sr.width <= 0 || sr.height <= 0) return false;
      const visibleTop = Math.max(r.top, sr.top);
      const visibleBottom = Math.min(r.bottom, sr.bottom);
      const visibleH = visibleBottom - visibleTop;

      if (r.top >= sr.bottom - 10 || (visibleH < Math.min(18, r.height * 0.4) && r.top > sr.top)) {
        const sx = sr.left + sr.width * 0.5;
        const sy = sr.bottom - 10;
        if (ownerWin && isPointCoveredByHigherWindow(ownerWin, sx, sy)) return false;
        pushDownArrow(sx, sy, scrollDownTag ?? 'Scroll Down ↓', `${targetKey}-scroll-down`, 'is-inwin is-spotlight');
        return true;
      }
      if (r.bottom <= sr.top + 10 || (visibleH < Math.min(18, r.height * 0.4) && r.bottom < sr.bottom)) {
        const sx = sr.left + sr.width * 0.5;
        const sy = sr.top + 8;
        if (ownerWin && isPointCoveredByHigherWindow(ownerWin, sx, sy)) return false;
        pushUpArrow(sx, sy, 'Scroll Up ↑', `${targetKey}-scroll-up`, 'is-inwin is-spotlight');
        return true;
      }
    }

    const cx = r.left + r.width * 0.5;
    const cy = r.top + r.height * 0.5;
    if (ownerWin && isPointCoveredByHigherWindow(ownerWin, cx, cy)) return false;

    const minTopHeadroom = scrollContainer ? Math.max(54, scrollContainer.getBoundingClientRect().top + 38) : 56;
    if (r.top >= minTopHeadroom) {
      pushDownArrow(cx, r.top + 4, tagText, targetKey, 'is-inwin is-spotlight');
    } else {
      pushUpArrow(cx, r.bottom + 4, tagText, targetKey, 'is-inwin is-spotlight');
    }
    return true;
  };

  // 1. In-Menu Interactive Button Guides (when user hasn't pinned a specific Dock icon)
  let inMenuGuided = false;
  if (!pinnedTutorialArrowMenu) {
    if (tut.step === 'menu_skills' && !tut.skillGuideOpened) {
      const skillsWin = openWindows.get('skills');
      if (skillsWin) {
        if (skillsTab !== 'skills') {
          const tabBtn = skillsWin.bodyEl.querySelector<HTMLElement>('#tab-skills-main');
          if (tabBtn) {
            inMenuGuided = addElementArrow(tabBtn, 'Skills Tab!', 'inwin-skills-tab', undefined, undefined, skillsWin);
          }
        } else {
          const fishingCard =
            skillsWin.bodyEl.querySelector<HTMLElement>('[data-open-skill-guide="fishing"]') ??
            skillsWin.bodyEl.querySelector<HTMLElement>('[data-open-skill-guide]');
          if (fishingCard) {
            const isFishing = fishingCard.dataset.openSkillGuide === 'fishing';
            inMenuGuided = addElementArrow(
              fishingCard,
              isFishing ? 'Tap Fishing!' : 'Tap a Skill!',
              'inwin-skill-guide',
              skillsWin.scrollEl,
              isFishing ? 'Scroll to Fishing ↓' : 'Scroll to Skills ↓',
              skillsWin
            );
          }
        }
      }
    } else if (tut.step === 'menu_stats') {
      const talentsWin = openWindows.get('talents');
      if (talentsWin && (selfPlayer.unspentAp ?? 0) > 0) {
        const statBtn =
          talentsWin.bodyEl.querySelector<HTMLElement>('[data-alloc-ap]:not([disabled])') ??
          talentsWin.bodyEl.querySelector<HTMLElement>('#btn-auto-ap:not([disabled])');
        if (statBtn) {
          inMenuGuided = addElementArrow(
            statBtn,
            'Spend Stat Pt!',
            'inwin-alloc-stat',
            talentsWin.scrollEl,
            'Scroll to Stats ↓',
            talentsWin
          );
        }
      }
    } else if (tut.step === 'menu_abilities') {
      const spellsWin = openWindows.get('spells');
      if (spellsWin) {
        if ((selfPlayer.unspentSp ?? 0) > 0) {
          if (abilitiesTab !== 'tree') {
            const treeTab = spellsWin.bodyEl.querySelector<HTMLElement>('#tab-abilities-tree');
            if (treeTab) {
              inMenuGuided = addElementArrow(
                treeTab,
                'Ability Tree!',
                'inwin-ability-tree-tab',
                undefined,
                undefined,
                spellsWin
              );
            }
          } else {
            const tooltipAllocBtn = document.querySelector<HTMLElement>(
              '#equip-stat-tooltip [data-alloc-sp]:not([disabled])'
            );
            const nodeBtn = spellsWin.bodyEl.querySelector<HTMLElement>('[data-tree-node].is-available');
            if (tooltipAllocBtn) {
              inMenuGuided = addElementArrow(
                tooltipAllocBtn,
                'Spend Free Pt!',
                'inwin-alloc-ability',
                undefined,
                undefined,
                spellsWin
              );
            } else if (nodeBtn) {
              inMenuGuided = addElementArrow(
                nodeBtn,
                'Tap a Node!',
                'inwin-alloc-ability-node',
                spellsWin.scrollEl,
                'Scroll to Tree ↓',
                spellsWin
              );
            }
          }
        } else if (!tutorialAbilitiesInspected) {
          const abilityCard = spellsWin.bodyEl.querySelector<HTMLElement>(
            '.ab-palette-card:not(.locked):not([disabled]), [data-inspect-spell]:not(.is-dimmed)'
          );
          if (abilityCard) {
            inMenuGuided = addElementArrow(
              abilityCard,
              'Tap an Ability!',
              'inwin-ability-card',
              spellsWin.scrollEl,
              'Scroll to Abilities ↓',
              spellsWin
            );
          }
        }
      }
    } else if (tut.step === 'menu_gear_bag') {
      const invWin = openWindows.get('inventory');
      const charWin = openWindows.get('character');
      if (invWin && !visited.has('character') && !invWin.companionBtn.hidden) {
        inMenuGuided = addElementArrow(
          invWin.companionBtn,
          'Tap + Character!',
          'inwin-companion-character',
          undefined,
          undefined,
          invWin
        );
      } else if (charWin && !visited.has('inventory') && !charWin.companionBtn.hidden) {
        inMenuGuided = addElementArrow(
          charWin.companionBtn,
          'Tap + Bag!',
          'inwin-companion-bag',
          undefined,
          undefined,
          charWin
        );
      }
    }
  }

  // 2. Menu Dock Discovery Arrows (unvisited menus or pinned icon)
  if (!inMenuGuided) {
    let targetEntries: TutorialDockEntryId[] = [];
    if (pinnedTutorialArrowMenu) {
      targetEntries = [pinnedTutorialArrowMenu];
    } else if (!readyToAck) {
      targetEntries = req.requiredMenus.filter((m) => !visited.has(m));
      if (
        targetEntries.length === 0 &&
        req.requiresSkillGuide &&
        !tut.skillGuideOpened &&
        !openWindows.has('skills')
      ) {
        targetEntries = ['skills'];
      }
    }

    const addMenuToggleArrow = (tagText: string): void => {
      const r = btnMenuToggle.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      const x = Math.round(r.left + r.width * 0.5);
      const y = Math.round(r.bottom + 5);
      fragments.push(`
        <div class="tutorial-guide-arrow is-up" data-arrow-target="menu-toggle" style="left:${x}px;top:${y}px;">
          <img src="${arrowUpUrl}" alt="" class="tutorial-arrow-img" draggable="false" />
          <span class="tutorial-arrow-tag">${escapeHudHtml(tagText)}</span>
        </div>
      `);
    };

    if (targetEntries.length > 0) {
      const hasChatTarget = targetEntries.includes('chat');
      const dockTargets = targetEntries.filter((e) => e !== 'chat');

      if (hasChatTarget) {
        const chatPopoutBtn = getDockButtonForTutorialEntry('chat');
        if (chatPopoutBtn) {
          const r = chatPopoutBtn.getBoundingClientRect();
          if (r.width > 0 && r.height > 0 && !isRectCoveredByAnyWindow(r)) {
            const x = Math.round(r.left + r.width * 0.5);
            const y = Math.round(r.top + 4);
            fragments.push(`
              <div class="tutorial-guide-arrow is-down is-spotlight" data-arrow-target="chat" style="left:${x}px;top:${y}px;">
                <span class="tutorial-arrow-tag">Chat ⤢!</span>
                <img src="${arrowDownUrl}" alt="" class="tutorial-arrow-img" draggable="false" />
              </div>
            `);
          }
        }
      }

      if (dockTargets.length > 0) {
        if (!isMenuDockOpen) {
          const firstGuide = TUTORIAL_MENU_GUIDES[dockTargets[0]];
          const label = dockTargets.length === 1 ? `Menu → ${firstGuide.label}` : 'Open ☰ Menu';
          addMenuToggleArrow(label);
        } else {
          const visibleTargets: Array<{ entryId: TutorialDockEntryId; rect: DOMRect }> = [];
          let anyCovered = false;
          for (const entryId of dockTargets) {
            const btn = getDockButtonForTutorialEntry(entryId);
            if (!btn) continue;
            const r = btn.getBoundingClientRect();
            if (r.width <= 0 || r.height <= 0) continue;
            if (isDockButtonCoveredByWindow(r)) {
              anyCovered = true;
              continue;
            }
            visibleTargets.push({ entryId, rect: r });
          }

          if (visibleTargets.length === 0 && anyCovered) {
            addMenuToggleArrow('Show ☰ Menu');
          } else {
            for (const { entryId, rect } of visibleTargets) {
              const x = Math.round(rect.left + rect.width * 0.5);
              const y = Math.round(rect.top + 8);
              const isSpotlight = pinnedTutorialArrowMenu === entryId;
              const showHereTag = isSpotlight && rect.top >= 46;
              const tagText = `${TUTORIAL_MENU_GUIDES[entryId].label}!`;
              fragments.push(`
                <div class="tutorial-guide-arrow is-down${isSpotlight ? ' is-spotlight' : ''}" data-arrow-target="${entryId}" style="left:${x}px;top:${y}px;">
                  ${showHereTag ? `<span class="tutorial-arrow-tag">${escapeHudHtml(tagText)}</span>` : ''}
                  <img src="${arrowDownUrl}" alt="" class="tutorial-arrow-img" draggable="false" />
                </div>
              `);
            }
          }
        }
      }
    } else if (readyToAck) {
      // 3. All subtasks complete — guide user to close blocking menu or tap Next Lesson!
      const ackBtn = tutorialTracker.querySelector<HTMLButtonElement>('[data-tutorial-ack-step]:not([disabled])');
      if (ackBtn) {
        const ackRect = ackBtn.getBoundingClientRect();
        const trackerCovered = ackRect.width <= 0 || ackRect.height <= 0 || isRectCoveredByAnyWindow(ackRect);
        if (trackerCovered) {
          const topId = getTopmostWindowId();
          const topWin = topId ? openWindows.get(topId) : null;
          const closeBtn = topWin?.el.querySelector<HTMLElement>('.window-x-btn');
          if (closeBtn) {
            addElementArrow(closeBtn, 'Close Menu!', 'inwin-close-menu', undefined, undefined, topWin ?? undefined);
          }
        } else {
          addElementArrow(ackBtn, 'Next Lesson!', 'tracker-next-lesson');
        }
      }
    }
  }

  if (fragments.length === 0) {
    tutorialArrowLayer.hidden = true;
    tutorialArrowLayer.innerHTML = '';
    return;
  }
  tutorialArrowLayer.hidden = false;
  tutorialArrowLayer.innerHTML = fragments.join('');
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
    }, 145);
  }
}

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
    const listEl = tutorialTracker.querySelector<HTMLElement>('.tutorial-menu-list');
    if (listEl) savedTutorialListScrollTop = listEl.scrollTop;
    tutorialTrackerCollapsed = !tutorialTrackerCollapsed;
    lastTutorialTrackerSig = '';
    hapticTap(false);
    updateTutorialTracker();
    return;
  }
  // Clicking a menu reference row NEVER opens the menu for the player — it only focuses the guiding arrow
  // onto that real menu icon (or the ☰ Menu toggle if closed) so they learn where every icon lives!
  const locateRow = target.closest<HTMLElement>('[data-tutorial-locate-menu]');
  if (locateRow?.dataset.tutorialLocateMenu) {
    const listEl = tutorialTracker.querySelector<HTMLElement>('.tutorial-menu-list');
    if (listEl) savedTutorialListScrollTop = listEl.scrollTop;
    pinnedTutorialArrowMenu = locateRow.dataset.tutorialLocateMenu as TutorialDockEntryId;
    hoveredDockTutorialEntry = pinnedTutorialArrowMenu;
    hapticTap(false);
    syncTutorialMenuDockUi(true);
    return;
  }
  const ackBtn = target.closest<HTMLButtonElement>('[data-tutorial-ack-step]');
  if (ackBtn?.dataset.tutorialAckStep && !ackBtn.disabled) {
    const ackStep = ackBtn.dataset.tutorialAckStep as TutorialStepId;
    if (!selfPlayer?.tutorial || !isTutorialStepReadyToAck(selfPlayer.tutorial, ackStep)) return;
    hapticTap(true);
    pinnedTutorialArrowMenu = null;
    network.send({ type: 'tutorial_ack_step', step: ackStep });
    const req = TUTORIAL_STEP_REQUIREMENTS[ackStep];
    if (req) {
      for (const m of req.requiredMenus) {
        closeGameWindow(m);
      }
    }
  }
});

function renderTutorialWindowGuide(entry: FloatingWindowEntry): void {
  if (!isOnActiveTutorial() || !selfPlayer?.tutorial) {
    if (!entry.tutorialGuideEl.hidden) {
      entry.tutorialGuideEl.hidden = true;
      entry.tutorialGuideEl.innerHTML = '';
    }
    return;
  }

  const tut = selfPlayer.tutorial;
  if (isValenholdTutorialStep(tut.step)) {
    const stop = getTutorialTownGuideByModal(entry.id);
    if (!stop) {
      entry.tutorialGuideEl.hidden = true;
      entry.tutorialGuideEl.innerHTML = '';
      return;
    }
    const visitedTown = new Set(tut.visitedTownNpcs ?? []);
    const isVisited = visitedTown.has(stop.npcId);
    const nextStop = TUTORIAL_TOWN_STOP_BY_STEP[tut.step];
    const stepNum = TUTORIAL_STEP_ORDER.indexOf(stop.step) + 1;
    const bulletsHtml = stop.bullets.map((b) => `<li>${escapeHudHtml(b)}</li>`).join('');
    const nextCue =
      isVisited && nextStop && nextStop.step !== stop.step
        ? `<div class="tutorial-win-guide-actions"><span class="tutorial-win-badge-ok">✓ ${escapeHudHtml(stop.shortLabel)} visited — close this window &amp; exit south toward ${escapeHudHtml(nextStop.placeName)}!</span></div>`
        : '';

    entry.tutorialGuideEl.hidden = false;
    entry.tutorialGuideEl.classList.toggle('is-collapsed', entry.tutorialGuideCollapsed);
    entry.tutorialGuideEl.innerHTML = `
      <div class="tutorial-win-guide-head">
        <div class="tutorial-win-guide-title">
          <span class="tutorial-step-pill">★ Tour · ${stepNum}/${TUTORIAL_STEP_ORDER.length}</span>
          <strong>${escapeHudHtml(stop.placeName)}</strong>
        </div>
        <button type="button" class="tutorial-collapse-btn" data-win-tut-toggle aria-label="Toggle Guide" title="${entry.tutorialGuideCollapsed ? 'Expand guide' : 'Minimize guide'}">${entry.tutorialGuideCollapsed ? '▸' : '▾'}</button>
      </div>
      ${
        entry.tutorialGuideCollapsed
          ? nextCue
          : `<ul class="tutorial-win-guide-list">${bulletsHtml}</ul>${nextCue}`
      }
    `;
    return;
  }

  if (!isValidTutorialMenuId(entry.id)) {
    entry.tutorialGuideEl.hidden = true;
    entry.tutorialGuideEl.innerHTML = '';
    return;
  }

  const guide = TUTORIAL_MENU_GUIDES[entry.id];
  const req = TUTORIAL_STEP_REQUIREMENTS[tut.step];
  const isCurrentLessonMenu = guide.lessonStep === tut.step;
  const readyToAck = isCurrentLessonMenu && isTutorialStepReadyToAck(tut, tut.step);
  const visited = new Set(tut.visitedMenus ?? []);

  const bulletsHtml = guide.bullets
    .map((b) => `<li>${escapeHudHtml(b)}</li>`)
    .join('');

  let footerHtml = '';
  if (isCurrentLessonMenu) {
    const actions: string[] = [];
    if (readyToAck) {
      const btnName = tut.step === 'menu_system' ? 'Finish Academy' : 'Got It — Next';
      actions.push(
        `<span class="tutorial-win-badge-ok">✓ All subtasks done — close menus &amp; click “${btnName}” in the task bar!</span>`
      );
    } else if (tut.step === 'menu_skills' && !tut.skillGuideOpened) {
      actions.push(
        '<span class="tutorial-win-hint">Remaining subtask (1/2): Click any skill card below (like Fishing) to view its Level Unlock Guide.</span>'
      );
    } else if (req.requiredMenus.length > 1) {
      const missingLabels = req.requiredMenus
        .filter((m) => !visited.has(m))
        .map((m) => TUTORIAL_MENU_GUIDES[m].label);
      const doneCount = req.requiredMenus.length - missingLabels.length;
      if (missingLabels.length > 0) {
        actions.push(
          `<span class="tutorial-win-hint">Subtasks (${doneCount}/${req.requiredMenus.length}): Open ${escapeHudHtml(missingLabels.join(', '))} from the ☰ Menu.</span>`
        );
      }
    }
    if (actions.length > 0) {
      footerHtml = `<div class="tutorial-win-guide-actions">${actions.join('')}</div>`;
    }
  }

  const hotkeyBadge = guide.hotkey ? `<span class="tutorial-win-hotkey">${escapeHudHtml(guide.hotkey)}</span>` : '';
  const stepNum = TUTORIAL_STEP_ORDER.indexOf(guide.lessonStep) + 1;

  entry.tutorialGuideEl.hidden = false;
  entry.tutorialGuideEl.classList.toggle('is-collapsed', entry.tutorialGuideCollapsed);
  entry.tutorialGuideEl.innerHTML = `
    <div class="tutorial-win-guide-head">
      <div class="tutorial-win-guide-title">
        <span class="tutorial-step-pill">★ Guide · ${stepNum}/${TUTORIAL_STEP_ORDER.length}</span>
        <strong>${escapeHudHtml(guide.label)} Menu</strong>
        ${hotkeyBadge}
      </div>
      <button type="button" class="tutorial-collapse-btn" data-win-tut-toggle aria-label="Toggle Guide" title="${entry.tutorialGuideCollapsed ? 'Expand guide' : 'Minimize guide'}">${entry.tutorialGuideCollapsed ? '▸' : '▾'}</button>
    </div>
    ${
      entry.tutorialGuideCollapsed
        ? footerHtml
        : `<ul class="tutorial-win-guide-list">${bulletsHtml}</ul>${footerHtml}`
    }
  `;
}

function refreshAllTutorialWindowGuides(): void {
  for (const win of openWindows.values()) {
    renderTutorialWindowGuide(win);
  }
}

function syncTutorialMenuDockUi(force = false): void {
  const active = isOnTutorialIsland() && isOnActiveTutorial() && Boolean(selfPlayer?.tutorial);
  const tut = selfPlayer?.tutorial;
  const req = active && tut ? TUTORIAL_STEP_REQUIREMENTS[tut.step] : null;
  const visitedKey = active && tut ? (tut.visitedMenus ?? []).join(',') : '';
  const skillsOpenFlag = openWindows.has('skills') ? '1' : '0';
  const skillGuideFlag = tut?.skillGuideOpened ? '1' : '0';
  const sig = `${active ? '1' : '0'}|${tut?.step ?? ''}|${isMenuDockOpen ? '1' : '0'}|${hoveredDockTutorialEntry ?? ''}|${pinnedTutorialArrowMenu ?? ''}|${visitedKey}|${skillGuideFlag}|${skillsOpenFlag}`;
  if (!force && sig === lastTutorialDockSig) {
    scheduleTutorialArrowSync();
    return;
  }
  lastTutorialDockSig = sig;

  const readyToAck = Boolean(active && tut && isTutorialStepReadyToAck(tut, tut.step));
  const isMenuStep = Boolean(active && req && req.requireMode !== 'action');
  const requiredSet = new Set<string>(req?.requiredMenus ?? []);
  const visitedSet = new Set<string>(tut?.visitedMenus ?? []);
  const needsSkillReopen = Boolean(
    active && req?.requiresSkillGuide && !tut?.skillGuideOpened && !openWindows.has('skills')
  );
  const hasUnvisitedDockRequired = Boolean(req?.requiredMenus.some((m) => m !== 'chat' && !visitedSet.has(m)));
  const hasPinnedDockMenu = Boolean(pinnedTutorialArrowMenu && pinnedTutorialArrowMenu !== 'chat');
  const needsMenuAttention =
    isMenuStep && (hasPinnedDockMenu || (!readyToAck && (hasUnvisitedDockRequired || needsSkillReopen)));
  btnMenuToggle.classList.toggle('tutorial-dock-target', needsMenuAttention && !isMenuDockOpen);

  menuDock.querySelectorAll<HTMLButtonElement>('.dock-btn[data-modal]').forEach((btn) => {
    const mId = btn.dataset.modal ?? '';
    const isTarget = Boolean(
      active &&
        (pinnedTutorialArrowMenu === mId ||
          (requiredSet.has(mId) && (!visitedSet.has(mId) || (mId === 'skills' && needsSkillReopen))))
    );
    btn.classList.toggle('tutorial-dock-target', isTarget);
    btn.classList.toggle('is-tutorial-visited', Boolean(active && visitedSet.has(mId)));
  });
  const chatPopoutTargetBtn = document.getElementById('btn-hud-chat-popout');
  if (chatPopoutTargetBtn) {
    const isChatTarget = Boolean(
      active && (pinnedTutorialArrowMenu === 'chat' || (requiredSet.has('chat') && !visitedSet.has('chat')))
    );
    chatPopoutTargetBtn.classList.toggle('tutorial-dock-target', isChatTarget);
  }
  const heroesBtn = document.getElementById('dock-switch-char');
  if (heroesBtn) {
    heroesBtn.classList.toggle(
      'tutorial-dock-target',
      Boolean(active && pinnedTutorialArrowMenu === 'heroes')
    );
  }

  if (!active || !tut) {
    dockTutorialTip.hidden = true;
    dockTutorialTip.innerHTML = '';
    renderTutorialGuideArrows();
    return;
  }

  const tipEntryId: TutorialDockEntryId | null =
    hoveredDockTutorialEntry ??
    pinnedTutorialArrowMenu ??
    (req && req.featuredMenus.length > 0 ? req.featuredMenus[0] : null);
  dockTutorialTip.hidden = false;
  if (tipEntryId) {
    const g = TUTORIAL_MENU_GUIDES[tipEntryId];
    const hk = g.hotkey ? ` (${g.hotkey})` : '';
    dockTutorialTip.innerHTML = `<strong>★ ${escapeHudHtml(g.label)}${escapeHudHtml(hk)}:</strong> ${escapeHudHtml(g.tagline)}`;
  } else {
    dockTutorialTip.innerHTML =
      '<strong>★ Starfall Menu Guide:</strong> Hover any menu icon below to see what each menu does!';
  }
  scheduleTutorialArrowSync(true);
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

  const tut = selfPlayer.tutorial;
  const stepIdx = Math.max(0, TUTORIAL_STEP_ORDER.indexOf(tut.step));
  const totalSteps = TUTORIAL_STEP_ORDER.length;
  const isTouch =
    gameScreen.classList.contains('is-phone-compact') || window.matchMedia('(pointer: coarse)').matches;
  const cls = CLASS_DEFS[selfPlayer.classId];
  const weaponName =
    selfPlayer.equipment.weapon?.name ?? ITEM_TEMPLATES[cls.beginnerWeaponId]?.name ?? 'Training Weapon';
  const movedDirs = tut.movedDirs ?? [];
  const movedDirSet = new Set<string>(movedDirs);
  const dirsDoneCount = TUTORIAL_MOVE_DIRECTIONS.filter((d) => movedDirSet.has(d)).length;
  const hitsDisplay = Math.min(TUTORIAL_ATTACK_GOAL, tut.attacksLanded ?? 0);
  const combatHitsDisplay = Math.min(TUTORIAL_COMBAT_ABILITY_GOAL, tut.combatAbilityHits ?? 0);
  const visitedList = tut.visitedMenus ?? [];
  const visitedSet = new Set<string>(visitedList);
  const visitedTownList = tut.visitedTownNpcs ?? [];
  const visitedTownSet = new Set<string>(visitedTownList);
  const readyToAck = isTutorialStepReadyToAck(tut, tut.step);
  const skillsOpen = openWindows.has('skills');
  const curZoneId = currentMap?.id ?? selfPlayer.zoneId;

  const sig = `${tut.step}|${curZoneId}|${movedDirs.join(',')}|${hitsDisplay}|${tut.moveAbilityUsed ? '1' : '0'}|${combatHitsDisplay}|${weaponName}|${isTouch ? '1' : '0'}|${visitedList.join(',')}|${visitedTownList.join(',')}|${tut.skillGuideOpened ? '1' : '0'}|${skillsOpen ? '1' : '0'}|${tutorialTrackerCollapsed ? '1' : '0'}|${isMenuDockOpen ? '1' : '0'}`;
  if (sig === lastTutorialTrackerSig) return;
  lastTutorialTrackerSig = sig;

  // Preserve the checklist scroll position across re-renders within the same tutorial step;
  // only reset scroll to top when moving to a brand-new step.
  const sameStep = lastTutorialTrackerStep === tut.step;
  const prevMenuList = tutorialTracker.querySelector<HTMLElement>('.tutorial-menu-list');
  const restoreScrollTop = sameStep
    ? prevMenuList
      ? prevMenuList.scrollTop
      : savedTutorialListScrollTop
    : 0;
  if (!sameStep) {
    savedTutorialListScrollTop = 0;
    pinnedTutorialArrowMenu = null;
    tutorialAbilitiesInspected = false;
  }
  lastTutorialTrackerStep = tut.step;

  const req = TUTORIAL_STEP_REQUIREMENTS[tut.step];
  const title = req.title;
  let desc = '';
  let headProgress = '';
  let progressText = '';
  let menuRowsHtml = '';
  let actionHtml = '';

  const renderNextLessonBtn = (step: TutorialStepId, ready: boolean, label = 'Got It — Next'): string =>
    ready
      ? `<button type="button" class="btn-primary btn-xs tutorial-next-btn" data-tutorial-ack-step="${step}">✓ ${escapeHudHtml(label)} →</button>`
      : `<button type="button" class="btn-primary btn-xs tutorial-next-btn is-locked" disabled title="Complete all subtasks above first">${escapeHudHtml(label)}</button>`;

  const nextMissingMenuLabel = (): string | null => {
    const missing = req.requiredMenus.find((m) => !visitedSet.has(m));
    return missing ? TUTORIAL_MENU_GUIDES[missing].label : null;
  };

  const renderMenuChecklist = (entries: TutorialDockEntryId[], extraRowsHtml = ''): string => {
    const rows = entries
      .map((entryId) => {
        const g = TUTORIAL_MENU_GUIDES[entryId];
        const isInfoOnly = entryId === 'heroes';
        const isDone = !isInfoOnly && visitedSet.has(entryId);
        const iconSrc = getMenuIconDataUrl(entryId as MenuIconKey);
        const hk = g.hotkey ? ` <span class="tutorial-menu-hk">${escapeHudHtml(g.hotkey)}</span>` : '';
        const rowTitle = isInfoOnly
          ? `Info only — ${g.tagline} (Click to locate icon)`
          : `${g.label}: ${g.tagline} (Click to point arrow at icon in ☰ Menu)`;
        return `
          <div class="tutorial-menu-row${isDone ? ' is-done' : ''}${isInfoOnly ? ' is-info-only' : ''}" data-tutorial-locate-menu="${entryId}" title="${escapeHudHtml(rowTitle)}">
            <span class="tutorial-menu-chip">
              <img src="${iconSrc}" alt="" class="tutorial-menu-icon" draggable="false" />
              <span class="tutorial-menu-label">${escapeHudHtml(g.label)}${hk}</span>
              ${isDone ? '<span class="tutorial-menu-check">✓</span>' : isInfoOnly ? '<span class="tutorial-menu-info-tag">Info</span>' : ''}
            </span>
            <span class="tutorial-menu-purpose">— ${escapeHudHtml(g.shortTip)}</span>
          </div>
        `;
      })
      .join('');
    return `<div class="tutorial-menu-list">${rows}${extraRowsHtml}</div>`;
  };

  switch (tut.step) {
    case 'move': {
      const dirChips = (
        [
          { id: 'up', label: isTouch ? '↑ Up' : '↑ W' },
          { id: 'down', label: isTouch ? '↓ Down' : '↓ S' },
          { id: 'left', label: isTouch ? '← Left' : '← A' },
          { id: 'right', label: isTouch ? '→ Right' : '→ D' }
        ] as const
      )
        .map((d) => {
          const done = movedDirSet.has(d.id);
          return `<span class="tutorial-dir-chip${done ? ' is-done' : ''}" data-tutorial-dir="${d.id}">${d.label}${done ? ' ✓' : ''}</span>`;
        })
        .join('');
      desc = isTouch
        ? 'Drag the Thumbstick (or tap ground) in all 4 directions:'
        : 'Walk in all 4 directions with WASD / Arrow Keys:';
      menuRowsHtml = `<div class="tutorial-dir-grid">${dirChips}</div>`;
      headProgress = `${dirsDoneCount}/4`;
      progressText = `${dirsDoneCount}/4 directions`;
      break;
    }
    case 'attack':
      desc = isTouch
        ? `Head north to the Training Yard & tap ATK to hit a Dummy ${TUTORIAL_ATTACK_GOAL}× with your ${weaponName}.`
        : `Head north to the Training Yard & press Space (or click a Dummy) ${TUTORIAL_ATTACK_GOAL}× with your ${weaponName}.`;
      headProgress = `${hitsDisplay}/${TUTORIAL_ATTACK_GOAL}`;
      progressText = `${hitsDisplay}/${TUTORIAL_ATTACK_GOAL} dummy hits`;
      break;
    case 'ability_move':
      desc = isTouch
        ? 'Tap or drag-aim Nimble Step (slot 2) on the right arc to dash & dodge.'
        : 'Press 2 (or click Nimble Step on the arc) to dash with brief dodge invulnerability.';
      headProgress = '0/1';
      progressText = '0/1 Nimble Step';
      break;
    case 'ability_combat':
      desc = isTouch
        ? `Aim Pebble Toss (slot 1) at a Dummy or Slime to land ${TUTORIAL_COMBAT_ABILITY_GOAL} hits.`
        : `Face a Dummy or Slime & press 1 (or drag-aim Pebble Toss) for ${TUTORIAL_COMBAT_ABILITY_GOAL} aimed hits.`;
      headProgress = `${combatHitsDisplay}/${TUTORIAL_COMBAT_ABILITY_GOAL}`;
      progressText = `${combatHitsDisplay}/${TUTORIAL_COMBAT_ABILITY_GOAL} aimed hits`;
      break;
    case 'menu_abilities':
      desc = 'Follow the arrow in ☰ Menu to inspect Abilities (Beginner, 1st & 2nd Job tiers):';
      menuRowsHtml = renderMenuChecklist(req.featuredMenus);
      headProgress = readyToAck ? '1/1 ✓' : '0/1';
      progressText = readyToAck
        ? '✓ 1/1 done!'
        : `0/1 · ${isMenuDockOpen ? 'Tap Abilities' : 'Open ☰ Menu'}`;
      actionHtml = renderNextLessonBtn('menu_abilities', readyToAck);
      break;
    case 'menu_stats':
      desc = 'Follow the arrow in ☰ Menu to inspect Stats, Ability Tree & Job Trials:';
      menuRowsHtml = renderMenuChecklist(req.featuredMenus);
      headProgress = readyToAck ? '1/1 ✓' : '0/1';
      progressText = readyToAck
        ? '✓ 1/1 done!'
        : `0/1 · ${isMenuDockOpen ? 'Tap Stats' : 'Open ☰ Menu'}`;
      actionHtml = renderNextLessonBtn('menu_stats', readyToAck);
      break;
    case 'gather':
      desc = isTouch
        ? 'Walk south to Skilling Glade & tap GATHER on Sunleaf Herbs or Starfall Runes.'
        : 'Walk south to Skilling Glade & press G (or click) Sunleaf Herbs or Starfall Runes.';
      headProgress = '0/1';
      progressText = 'Gather 1 practice node';
      break;
    case 'menu_skills': {
      const skillsVisited = visitedSet.has('skills');
      const guideDone = Boolean(tut.skillGuideOpened);
      const doneTotal = (skillsVisited ? 1 : 0) + (guideDone ? 1 : 0);
      const skillGuideRowHtml = `
        <div class="tutorial-menu-row${guideDone ? ' is-done' : ''}" data-tutorial-locate-menu="skills" title="Open Skills and click any skill card (like Fishing) to view its Level Unlock Guide">
          <span class="tutorial-menu-chip">
            ${pixelIconHtml('node_fish', 'tutorial-menu-icon')}
            <span class="tutorial-menu-label">Unlock Guide</span>
            ${guideDone ? '<span class="tutorial-menu-check">✓</span>' : ''}
          </span>
          <span class="tutorial-menu-purpose">— Click a skill card (e.g. Fishing)</span>
        </div>
      `;
      desc = 'Open Skills from ☰ Menu, then click any skill card to view its Unlock Guide:';
      menuRowsHtml = renderMenuChecklist(req.featuredMenus, skillGuideRowHtml);
      headProgress = readyToAck ? '2/2 ✓' : `${doneTotal}/2`;
      progressText = readyToAck
        ? '✓ 2/2 done!'
        : !skillsVisited
          ? `0/2 · ${isMenuDockOpen ? 'Tap Skills' : 'Open ☰ Menu'}`
          : skillsOpen
            ? '1/2 · Click a Skill card'
            : `1/2 · ${isMenuDockOpen ? 'Tap Skills' : 'Open ☰ Menu'}`;
      actionHtml = renderNextLessonBtn('menu_skills', readyToAck);
      break;
    }
    case 'menu_gear_bag': {
      const doneCount = req.requiredMenus.filter((m) => visitedSet.has(m)).length;
      const nextMissing = nextMissingMenuLabel() ?? 'Bag';
      desc = 'Follow arrows in ☰ Menu to open Character (C) & Bag (I/B):';
      menuRowsHtml = renderMenuChecklist(req.featuredMenus);
      headProgress = readyToAck ? '2/2 ✓' : `${doneCount}/2`;
      progressText = readyToAck
        ? '✓ 2/2 done!'
        : `${doneCount}/2 · ${isMenuDockOpen ? `Tap ${nextMissing}` : 'Open ☰ Menu'}`;
      actionHtml = renderNextLessonBtn('menu_gear_bag', readyToAck);
      break;
    }
    case 'menu_adventure': {
      const doneCount = req.requiredMenus.filter((m) => visitedSet.has(m)).length;
      const nextMissing = nextMissingMenuLabel() ?? 'World';
      desc = 'Follow arrows in ☰ Menu to open World, Quests & Slayer:';
      menuRowsHtml = renderMenuChecklist(req.featuredMenus);
      headProgress = readyToAck ? '3/3 ✓' : `${doneCount}/3`;
      progressText = readyToAck
        ? '✓ 3/3 done!'
        : `${doneCount}/3 · ${isMenuDockOpen ? `Tap ${nextMissing}` : 'Open ☰ Menu'}`;
      actionHtml = renderNextLessonBtn('menu_adventure', readyToAck);
      break;
    }
    case 'menu_social': {
      const doneCount = req.requiredMenus.filter((m) => visitedSet.has(m)).length;
      const nextMissing = nextMissingMenuLabel() ?? 'Party';
      desc = 'Follow arrows in ☰ Menu to open Party, Guild & Friends:';
      menuRowsHtml = renderMenuChecklist(req.featuredMenus);
      headProgress = readyToAck ? '3/3 ✓' : `${doneCount}/3`;
      progressText = readyToAck
        ? '✓ 3/3 done!'
        : `${doneCount}/3 · ${isMenuDockOpen ? `Tap ${nextMissing}` : 'Open ☰ Menu'}`;
      actionHtml = renderNextLessonBtn('menu_social', readyToAck);
      break;
    }
    case 'menu_system': {
      const doneCount = req.requiredMenus.filter((m) => visitedSet.has(m)).length;
      const nextMissing = nextMissingMenuLabel() ?? 'Chat';
      desc = 'Final tour — tap ⤢ on Chat (bottom-left) & open Settings in ☰ Menu:';
      menuRowsHtml = renderMenuChecklist(req.featuredMenus);
      headProgress = readyToAck ? '2/2 ✓' : `${doneCount}/2`;
      progressText = readyToAck
        ? '✓ 2/2 done!'
        : nextMissing === 'Chat'
          ? `${doneCount}/2 · Tap ⤢ on Chat`
          : `${doneCount}/2 · ${isMenuDockOpen ? `Tap ${nextMissing}` : 'Open ☰ Menu'}`;
      actionHtml = renderNextLessonBtn('menu_system', readyToAck, 'Finish Academy');
      break;
    }
    case 'depart':
      desc =
        'Walk east onto the sailboat to sail for Valenhold Haven (+60g & +100 XP) and begin your Valenhold Town Tour!';
      headProgress = 'Sail!';
      progressText = 'Step aboard the East Pier boat!';
      actionHtml = `<span class="tutorial-boat-cue">${pixelIconHtml('sail', 'px-icon-sm')} Walk onto Boat →</span>`;
      break;
    case 'town_pet_sanctuary':
    case 'town_bank':
    case 'town_forge':
    case 'town_library': {
      const activeStop = TUTORIAL_TOWN_STOP_BY_STEP[tut.step]!;
      const isActiveDone = visitedTownSet.has(activeStop.npcId);
      const inTargetBuilding = curZoneId === activeStop.interiorZoneId;
      const inWrongInterior = Boolean(currentMap?.isInterior && !inTargetBuilding);
      if (inTargetBuilding) {
        desc = `Inside ${activeStop.placeName} — approach ${activeStop.npcName} and tap Talk (T)!`;
      } else if (inWrongInterior) {
        desc = `Step south out the door to Valenhold Haven, then follow the beacon to ${activeStop.placeName}.`;
      } else {
        desc = `${activeStop.directionHint} Enter and talk to ${activeStop.npcName}!`;
      }
      menuRowsHtml = `
        <div class="tutorial-menu-list">
          <div class="tutorial-menu-row${isActiveDone ? ' is-done' : ''} is-active-stop" data-tutorial-town-stop="${activeStop.step}">
            <span class="tutorial-menu-chip">
              ${pixelIconHtml(activeStop.iconKey, 'tutorial-menu-icon')}
              <span class="tutorial-menu-label">${escapeHudHtml(activeStop.shortLabel)}</span>
              ${isActiveDone ? '<span class="tutorial-menu-check">✓</span>' : ''}
            </span>
            <span class="tutorial-menu-purpose">— ${escapeHudHtml(activeStop.shortTip)}</span>
          </div>
        </div>
      `;
      headProgress = isActiveDone ? '1/1 ✓' : '0/1';
      progressText = inTargetBuilding
        ? `Talk to ${activeStop.npcShortName} (T)`
        : inWrongInterior
          ? 'Exit south to Valenhold'
          : `Follow ★ ${activeStop.shortLabel}`;
      actionHtml = `<span class="tutorial-boat-cue">${pixelIconHtml(activeStop.iconKey, 'px-icon-sm')} ${inTargetBuilding ? `Talk: ${escapeHudHtml(activeStop.npcShortName)}` : escapeHudHtml(activeStop.shortLabel)}</span>`;
      break;
    }
  }

  const dotsHtml = TUTORIAL_STEP_ORDER.map((s, idx) => {
    const clsName = idx < stepIdx ? 'is-done' : idx === stepIdx ? 'is-active' : '';
    return `<span class="tutorial-dot ${clsName}" title="Lesson ${idx + 1}: ${TUTORIAL_STEP_REQUIREMENTS[s].title}"></span>`;
  }).join('');

  const dragGripHtml =
    '<span class="tutorial-drag-dots" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span></span>';
  const showFooter = tutorialTrackerCollapsed || Boolean(actionHtml);
  const footerHtml = showFooter
    ? `<div class="tutorial-tracker-actions"><span class="tutorial-tracker-progress${readyToAck ? ' is-ready' : ''}">${escapeHudHtml(progressText)}</span>${actionHtml}</div>`
    : '';

  tutorialTracker.hidden = false;
  tutorialTracker.classList.toggle('is-collapsed', tutorialTrackerCollapsed);
  tutorialTracker.innerHTML = `
    <div class="tutorial-tracker-head tutorial-drag-handle" data-tutorial-drag-handle title="Drag to move (double-click to reset position)">
      <div class="tutorial-tracker-title-row">
        ${dragGripHtml}
        <span class="tutorial-step-pill">${stepIdx + 1}/${totalSteps}</span>
        <span class="tutorial-step-title">${escapeHudHtml(title)}</span>
      </div>
      <div class="tutorial-head-controls">
        <span class="tutorial-head-progress${readyToAck ? ' is-ready' : ''}">${escapeHudHtml(headProgress)}</span>
        <button type="button" class="tutorial-collapse-btn" data-tutorial-collapse title="${tutorialTrackerCollapsed ? 'Expand guide' : 'Minimize guide'}" aria-label="Toggle Tutorial Guide">${tutorialTrackerCollapsed ? '▸' : '▾'}</button>
      </div>
    </div>
    <div class="tutorial-dots-row" aria-hidden="true">${dotsHtml}</div>
    ${tutorialTrackerCollapsed ? footerHtml : `<div class="tutorial-tracker-desc">${escapeHudHtml(desc)}</div>${menuRowsHtml}${footerHtml}`}
  `;

  const nextMenuList = tutorialTracker.querySelector<HTMLElement>('.tutorial-menu-list');
  if (nextMenuList && restoreScrollTop > 0) {
    nextMenuList.scrollTop = restoreScrollTop;
  }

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
    valenhold: 'radial-gradient(circle at 50% 45%, rgba(42, 34, 18, 0.44), rgba(10, 10, 14, 0.84))',
    valenhold_bank: 'radial-gradient(circle at 50% 45%, rgba(56, 42, 22, 0.54), rgba(12, 9, 6, 0.9))',
    valenhold_forge: 'radial-gradient(circle at 50% 45%, rgba(72, 34, 16, 0.54), rgba(14, 8, 6, 0.9))',
    valenhold_pet_sanctuary: 'radial-gradient(circle at 50% 45%, rgba(22, 62, 34, 0.54), rgba(8, 16, 10, 0.9))',
    valenhold_library: 'radial-gradient(circle at 50% 45%, rgba(26, 42, 86, 0.56), rgba(8, 11, 24, 0.92))',
    valenhold_hall: 'radial-gradient(circle at 50% 45%, rgba(54, 38, 22, 0.52), rgba(12, 9, 7, 0.9))',
    valenhold_sanctuary: 'radial-gradient(circle at 50% 45%, rgba(22, 54, 42, 0.52), rgba(8, 14, 12, 0.9))',
    valenhold_shop: 'radial-gradient(circle at 50% 45%, rgba(58, 36, 20, 0.52), rgba(12, 9, 6, 0.9))',
    valenhold_salon: 'radial-gradient(circle at 50% 45%, rgba(54, 24, 68, 0.52), rgba(12, 7, 16, 0.9))',
    valenhold_wizard_tower: 'radial-gradient(circle at 50% 45%, rgba(46, 32, 96, 0.56), rgba(10, 9, 24, 0.92))',
    valenhold_knight_fortress: 'radial-gradient(circle at 50% 45%, rgba(68, 24, 24, 0.54), rgba(12, 13, 18, 0.92))',
    valenhold_archery_tower: 'radial-gradient(circle at 50% 45%, rgba(22, 58, 36, 0.54), rgba(9, 16, 12, 0.92))',
    meadows: 'radial-gradient(circle at 50% 45%, rgba(22, 48, 30, 0.44), rgba(8, 14, 10, 0.84))',
    briarwood_thicket: 'radial-gradient(circle at 50% 45%, rgba(18, 44, 24, 0.48), rgba(7, 13, 9, 0.86))',
    goblin_outpost: 'radial-gradient(circle at 50% 45%, rgba(44, 46, 18, 0.48), rgba(11, 12, 7, 0.86))',
    sunken_catacombs: 'radial-gradient(circle at 50% 45%, rgba(46, 36, 54, 0.52), rgba(10, 8, 14, 0.9))',
    whisperwood: 'radial-gradient(circle at 50% 45%, rgba(18, 46, 28, 0.46), rgba(7, 14, 10, 0.86))',
    mirrorlake: 'radial-gradient(circle at 50% 45%, rgba(16, 46, 66, 0.46), rgba(7, 13, 20, 0.86))',
    starlight_cove: 'radial-gradient(circle at 50% 45%, rgba(44, 24, 72, 0.48), rgba(9, 7, 20, 0.88))',
    ironpeak: 'radial-gradient(circle at 50% 45%, rgba(56, 36, 24, 0.46), rgba(12, 10, 9, 0.86))',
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
const btnPinnedQuestOpen = document.getElementById('btn-pinned-quest-open') as HTMLButtonElement;
const pinnedQuestTitle = document.getElementById('pinned-quest-title')!;
const pinnedQuestObj = document.getElementById('pinned-quest-obj')!;
const pinnedQuestCount = document.getElementById('pinned-quest-count')!;
const btnPinnedQuestUnpin = document.getElementById('btn-pinned-quest-unpin') as HTMLButtonElement;
const hudChatBox = document.getElementById('hud-chat-box')!;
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
let lastPinnedQuestSig = '';
let lastDamageSkinSig = '';
let lastKnownMountId: string | null = null;
let hudChatCollapsed = (() => {
  try {
    return window.localStorage.getItem(HUD_CHAT_COLLAPSED_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
})();
let hudChatUnread = 0;
let hudChatChannel: 'global' | 'party' | 'guild' = 'global';
let hudChatEmoteOpen = false;
let lastHudChatSig = '';

hudChatEmoteIcon.src = getEmoteSpriteDataUrl('cheer', 0);

function setHudChatEmoteOpen(open: boolean): void {
  hudChatEmoteOpen = open;
  hudChatEmoteTray.hidden = !open;
  btnHudChatEmotes.setAttribute('aria-expanded', String(open));
  btnHudChatEmotes.classList.toggle('is-active', open);
}

function setHudChatCollapsed(collapsed: boolean): void {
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
  renderHudChatBox(true);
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

function renderHudChatBox(force = false): void {
  syncHudChatChannelBtn();
  const recent = chatLog.slice(-5);
  const sig = `${hudChatCollapsed ? '1' : '0'}|${hudChatUnread}|${hudChatChannel}|${recent.map((m) => m.id).join(',')}`;
  if (!force && sig === lastHudChatSig) return;
  lastHudChatSig = sig;

  hudChatBox.classList.toggle('is-collapsed', hudChatCollapsed);
  hudChatBody.hidden = hudChatCollapsed;
  btnHudChatToggle.setAttribute('aria-expanded', String(!hudChatCollapsed));
  btnHudChatToggle.title = hudChatCollapsed ? 'Expand chat' : 'Minimize chat';
  hudChatChevron.textContent = hudChatCollapsed ? '▸' : '▾';
  hudChatUnreadEl.hidden = !hudChatCollapsed || hudChatUnread <= 0;
  if (hudChatUnread > 0) {
    hudChatUnreadEl.textContent = hudChatUnread > 9 ? '9+' : String(hudChatUnread);
  }

  if (hudChatCollapsed) return;

  if (recent.length === 0) {
    hudChatMessages.innerHTML =
      '<div class="hud-chat-empty">Realm chat ready — type below or tap an emote!</div>';
    return;
  }

  hudChatMessages.innerHTML = recent
    .map((m) => {
      if (m.channel === 'whisper') {
        const isOutgoing = selfPlayer && m.senderId === selfPlayer.id;
        const otherName = isOutgoing ? (m.targetName ?? 'Hero') : m.sender;
        const label = isOutgoing ? `To ${otherName}` : `From ${m.sender}`;
        return `<div class="hud-chat-line chat-line-whisper"><button type="button" class="chat-whisper-reply-btn" data-hud-reply="${escapeHudHtml(otherName)}"><strong>[${escapeHudHtml(label)}]:</strong></button> ${replaceEmojisWithPixelIcons(escapeHudHtml(m.text))}</div>`;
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
      return `<div class="hud-chat-line ${cls}"><strong>${prefix}${escapeHudHtml(m.sender)}:</strong> ${replaceEmojisWithPixelIcons(escapeHudHtml(m.text))}</div>`;
    })
    .join('');

  hudChatMessages.scrollTop = hudChatMessages.scrollHeight;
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

btnHudChatToggle.addEventListener('click', (ev) => {
  ev.stopPropagation();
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

btnPinnedQuestOpen.addEventListener('click', () => {
  if (!selfPlayer?.pinnedQuestId) return;
  selectedQuestId = selfPlayer.pinnedQuestId;
  openGameModal('quests');
});

btnPinnedQuestUnpin.addEventListener('click', (ev) => {
  ev.stopPropagation();
  if (!selfPlayer?.pinnedQuestId) return;
  network.send({ type: 'pin_quest', questId: null });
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

let selfPlayer: PlayerState | null = null;
let currentMap: ZoneMapData | null = null;
let currentSnapshot: ZoneSnapshot | null = null;
let currentParties: PartyState[] = [];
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
  frontier_bounty_surge: 'caldera_sunblade'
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
  if (!isTileWalkable(currentMap, goalTileX, goalTileY)) {
    let bestTile: { x: number; y: number } | null = null;
    let bestDist = Infinity;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const cx = goalTileX + dx;
        const cy = goalTileY + dy;
        if (!isTileWalkable(currentMap, cx, cy)) continue;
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

  const distToTarget = Math.hypot(selfPlayer.x - autoApproach.targetX, selfPlayer.y - autoApproach.targetY);
  if (distToTarget <= autoApproach.interactRange) {
    const arriveCb = autoApproach.onArrive;
    cancelAutoApproach(true);
    arriveCb?.();
    return;
  }

  while (
    autoApproach.path.length > 0 &&
    Math.hypot(autoApproach.path[0].x - selfPlayer.x, autoApproach.path[0].y - selfPlayer.y) <= 0.34
  ) {
    autoApproach.path.shift();
  }

  const nextWp = autoApproach.path[0] ?? { x: autoApproach.targetX, y: autoApproach.targetY };
  const dx = nextWp.x - selfPlayer.x;
  const dy = nextWp.y - selfPlayer.y;
  const len = Math.hypot(dx, dy);
  if (len <= 0.16) {
    const arriveCb = autoApproach.onArrive;
    cancelAutoApproach(true);
    arriveCb?.();
    return;
  }
  const vx = dx / len;
  const vy = dy / len;
  autoApproachMoving = true;
  sendMoveStick(vx, vy);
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
  const sig = `${recap.diedAt}|${recap.killerName}|${recap.recentHits.length}`;
  if (deathRecapOverlay.hidden || sig !== lastDeathRecapSig) {
    lastDeathRecapSig = sig;
    deathRecapOverlay.hidden = false;
    deathRecapSub.textContent = `Slain by ${recap.killerName} in ${recap.zoneName}`;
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
let selectedMovementSlotIdx: number | null = null;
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
let runecraftingAltarName = 'Runic Altar';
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
let lastMovementSlotsSig = '';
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
const movementSlotRefs: RadialSlotRef[] = [];

const IS_LOCAL_PLAYTEST_MODE = import.meta.env.VITE_PLAYTEST_MODE === '1';
type LocalPlaytestModule = typeof import('./localPlaytest');
let cachedPlaytestModule: LocalPlaytestModule | null = null;

async function loadPlaytestModule(): Promise<LocalPlaytestModule> {
  if (!cachedPlaytestModule) {
    cachedPlaytestModule = await import('./localPlaytest');
  }
  return cachedPlaytestModule;
}

void initNativeChrome();
buildClassPicker();
setupLobbyEvents();
void bootstrapLobby();

function showLobbyView(view: 'login' | 'characters' | 'create'): void {
  viewLogin.hidden = view !== 'login';
  viewCharacters.hidden = view !== 'characters';
  viewCreateCharacter.hidden = view !== 'create';
  if (view === 'login') {
    authSubtitle.textContent = 'Retro 2D Action MMORPG • Sign In to Enter Valenhold';
  } else if (view === 'characters') {
    authSubtitle.textContent = IS_LOCAL_PLAYTEST_MODE
      ? 'Pick a Playtest Hero or Create Your Own'
      : 'Select a Hero or Create a New Character (5 Slots per Account)';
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
    } catch {
      saveOnlineToken(null);
    }
  }

  showLobbyView('login');
}

function syncAuthTabUi(): void {
  const isRegister = authTabMode === 'register';
  tabSignIn.classList.toggle('active', !isRegister);
  tabSignIn.setAttribute('aria-selected', String(!isRegister));
  tabRegister.classList.toggle('active', isRegister);
  tabRegister.setAttribute('aria-selected', String(isRegister));
  displayNameGroup.hidden = !isRegister;
  accountPasswordInput.autocomplete = isRegister ? 'new-password' : 'current-password';
  authSubmitBtn.textContent = isRegister ? 'Create Account' : 'Sign In';
}

function renderGoogleUnavailablePlaceholder(hint: string): void {
  googleSignInSlot.innerHTML = `
    <button type="button" class="btn-google-fallback" disabled>
      <span>G</span>
      <span>Continue with Google</span>
    </button>
  `;
  googleSignInHint.textContent = hint;
  googleSignInHint.hidden = false;
}

async function refreshServerConfigAndGoogleUi(): Promise<void> {
  const baseUrl = resolveHttpBaseUrl(serverUrlInput.value);
  serverStatusLine.textContent = `Connecting to ${baseUrl}...`;
  try {
    const cfg = await fetchServerConfig(baseUrl);
    serverPublicConfig = cfg;
    serverStatusLine.textContent = `Connected: ${cfg.serverName} (${cfg.onlinePlayers} online)`;
    const clientId = cfg.googleClientId || import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() || '';
    if (clientId) {
      googleSignInHint.hidden = true;
      const mounted = await mountGoogleSignInButton(googleSignInSlot, clientId, (idToken) => {
        void handleGoogleCredential(idToken);
      });
      if (!mounted) {
        renderGoogleUnavailablePlaceholder('Could not load Google Sign-In script in this browser.');
      }
    } else {
      renderGoogleUnavailablePlaceholder(
        'Server online! Set GOOGLE_CLIENT_ID on the server to activate one-tap Google Sign-In.'
      );
    }
  } catch {
    serverPublicConfig = null;
    serverStatusLine.textContent = `Could not reach Lutik server at ${baseUrl}. Check Server URL or retry shortly.`;
    serverOptions.open = true;
    renderGoogleUnavailablePlaceholder('Server temporarily unreachable — retry connection to sign in with Google.');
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
      if (!window.confirm('Reset all 4 showcase heroes back to Valenhold Sparring Yard?')) return;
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

  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && !accountSettingsBackdrop.hidden) {
      closeAccountSettingsModal();
    }
  });

  resetConfirmInput.addEventListener('input', () => {
    btnConfirmResetAccount.disabled = resetConfirmInput.value.trim().toUpperCase() !== 'RESET';
  });

  btnConfirmResetAccount.addEventListener('click', async () => {
    if (!activeSession) return;
    if (resetConfirmInput.value.trim().toUpperCase() !== 'RESET') return;
    settingsError.hidden = true;
    btnConfirmResetAccount.disabled = true;
    btnConfirmResetAccount.textContent = 'Resetting Account...';

    try {
      const res = IS_LOCAL_PLAYTEST_MODE
        ? (await loadPlaytestModule()).resetLocalPlaytestRoster()
        : await onlineResetAccount(activeSession);
      activeSession.characters = res.characters;
      closeAccountSettingsModal();
      renderCharacterSelect();
      showRosterNotice(
        IS_LOCAL_PLAYTEST_MODE
          ? 'Playtest roster reset — all 4 showcase heroes are back beside the Valenhold Training Golems!'
          : res.deletedCount > 0
            ? `Account reset complete — wiped ${res.deletedCount} character${res.deletedCount === 1 ? '' : 's'}. All ${activeSession.account.maxCharacterSlots} slots are ready!`
            : `Account reset complete — all ${activeSession.account.maxCharacterSlots} character slots are fresh!`
      );
    } catch (err) {
      settingsError.textContent = err instanceof Error ? err.message : 'Failed to reset account.';
      settingsError.hidden = false;
    } finally {
      btnConfirmResetAccount.textContent = 'Reset Account & Wipe All Characters';
      btnConfirmResetAccount.disabled = resetConfirmInput.value.trim().toUpperCase() !== 'RESET';
    }
  });

  btnBackToRoster.addEventListener('click', () => {
    clearLobbyMessages();
    renderCharacterSelect();
    showLobbyView('characters');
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
      heroNameInput.value = '';
      pendingStarfallIntroCharId = createSkipTutorial.checked ? null : res.character.id;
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
  settingsProviders.textContent = activeSession.account.providers
    .map((p) => (p === 'google' ? 'Google SSO' : 'Email & Password'))
    .join(' + ');
  settingsRealmMode.textContent = serverPublicConfig?.serverName ?? 'Lutik Online';
  settingsSlotsUsed.textContent = `${activeSession.characters.length} / ${activeSession.account.maxCharacterSlots}`;
  syncLobbyMinimapControls();
  resetConfirmInput.value = '';
  btnConfirmResetAccount.disabled = true;
  settingsError.hidden = true;
  accountSettingsBackdrop.hidden = false;
}

function closeAccountSettingsModal(): void {
  accountSettingsBackdrop.hidden = true;
  resetConfirmInput.value = '';
  btnConfirmResetAccount.disabled = true;
}

function renderCharacterSelect(): void {
  if (!activeSession) return;
  const maxSlots = activeSession.account.maxCharacterSlots || MAX_CHARACTER_SLOTS;

  lobbyAccountEmail.textContent = activeSession.account.email;
  lobbyRealmBadge.textContent = serverPublicConfig?.serverName ?? 'Online MMO';
  lobbyProviderBadge.textContent = IS_LOCAL_PLAYTEST_MODE
    ? 'Phone Test Build'
    : activeSession.account.providers.includes('google')
      ? 'Google SSO'
      : 'Email';
  lobbySlotCount.textContent = `${activeSession.characters.length} / ${maxSlots} Slots`;

  const bySlot = new Map<number, CharacterSlotSummary>();
  for (const ch of activeSession.characters) {
    bySlot.set(ch.slotIndex, ch);
  }

  characterSlotsGrid.innerHTML = '';
  for (let slot = 0; slot < maxSlots; slot++) {
    const ch = bySlot.get(slot);
    const card = document.createElement('div');
    card.className = `char-slot-card${ch ? '' : ' char-slot-empty'}`;
    card.dataset.slotIndex = String(slot);

    if (ch) {
      const cls = CLASS_DEFS[ch.classId] ?? CLASS_DEFS.knight;
      const sprite = getCharacterSprite(cls.id, 'idle', ch.equipped);
      const preview = document.createElement('canvas');
      preview.width = sprite.width;
      preview.height = sprite.height;
      preview.className = 'class-preview-canvas';
      const pctx = preview.getContext('2d')!;
      pctx.imageSmoothingEnabled = false;
      pctx.drawImage(sprite, 0, 0);

      const left = document.createElement('div');
      left.className = 'char-slot-left';

      const slotBadge = document.createElement('span');
      slotBadge.className = 'char-slot-num';
      slotBadge.textContent = `#${slot + 1}`;

      const meta = document.createElement('div');
      meta.className = 'char-slot-meta';
      const upg = ch.weaponUpgrade > 0 ? ` • +${ch.weaponUpgrade}` : '';
      const jobLabel = getPlayerJobDisplayName({
        classId: ch.classId,
        jobTier: ch.jobTier,
        subClass: ch.subClass ?? null
      });
      const jobDisplay = (ch.jobTier ?? 0) === 0 ? `${jobLabel} (${cls.name})` : jobLabel;
      meta.innerHTML = `
        <div class="char-slot-name">${ch.name}</div>
        <div class="char-slot-sub">Lv.${ch.level} ${jobDisplay}${upg} • ${ch.zoneName} • ${ch.gold}g</div>
      `;

      left.append(slotBadge, preview, meta);

      const actions = document.createElement('div');
      actions.className = 'char-slot-actions';

      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = 'btn-primary btn-play-slot';
      playBtn.textContent = 'Enter Realm';
      playBtn.addEventListener('click', () => {
        pendingStarfallIntroCharId = null;
        playBtn.disabled = true;
        playBtn.textContent = 'Entering...';
        void enterWorldWithCharacter(ch).catch((err) => {
          showRosterError(err instanceof Error ? err.message : 'Unable to enter realm.');
          playBtn.disabled = false;
          playBtn.textContent = 'Enter Realm';
        });
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn-danger btn-delete-slot';
      delBtn.title = `Delete ${ch.name}`;
      delBtn.textContent = '✕';
      delBtn.addEventListener('click', () => {
        void handleDeleteCharacter(ch);
      });

      actions.append(playBtn, delBtn);
      card.append(left, actions);
    } else {
      const left = document.createElement('div');
      left.className = 'char-slot-left';
      left.innerHTML = `
        <span class="char-slot-num">#${slot + 1}</span>
        <div class="char-slot-meta">
          <div class="char-slot-sub">Empty Character Slot</div>
        </div>
      `;

      const createBtn = document.createElement('button');
      createBtn.type = 'button';
      createBtn.className = 'btn-secondary';
      createBtn.textContent = '+ Create Hero';
      createBtn.addEventListener('click', () => {
        clearLobbyMessages();
        pendingCreateSlotIndex = slot;
        createSlotLabel.textContent = `New Character • Slot ${slot + 1} of ${maxSlots}`;
        heroNameInput.value = '';
        createSkipTutorial.checked = false;
        createCharSubmit.textContent = 'Create Character & Sail to Starfall Isle';
        showLobbyView('create');
        heroNameInput.focus();
      });

      card.append(left, createBtn);
    }

    characterSlotsGrid.appendChild(card);
  }
}

async function handleDeleteCharacter(ch: CharacterSlotSummary): Promise<void> {
  if (!activeSession) return;
  const confirmed = window.confirm(`Delete ${ch.name} (Lv.${ch.level} ${CLASS_DEFS[ch.classId].name}) permanently?`);
  if (!confirmed) return;

  clearLobbyMessages();
  try {
    const res = IS_LOCAL_PLAYTEST_MODE
      ? (await loadPlaytestModule()).deleteLocalPlaytestCharacter(ch.id)
      : await onlineDeleteCharacter(activeSession, ch.id);
    activeSession.characters = res.characters;
    renderCharacterSelect();
    showRosterNotice(`Deleted ${ch.name}. Slot ${ch.slotIndex + 1} is now open.`);
  } catch (err) {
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
  setMenuDockOpen(false);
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
  lastMovementSlotsSig = '';
  lastRenderedBarIdx = -1;
  selectedActionBarIdx = 0;
  selectedActionSlotIdx = 0;
  selectedMovementSlotIdx = null;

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
  hoveredDockTutorialEntry = null;
  pinnedTutorialArrowMenu = null;
  tutorialAbilitiesInspected = false;
  clearTutorialInWinTargets();
  tutorialArrowLayer.hidden = true;
  tutorialArrowLayer.innerHTML = '';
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

  if (activeSession) {
    try {
      activeSession = await onlineRestoreSession(activeSession.serverBaseUrl, activeSession.token);
    } catch {
      // Keep last known roster if refresh fails briefly
    }
    renderCharacterSelect();
    showLobbyView('characters');
  } else {
    showLobbyView('login');
  }
}

function buildClassPicker(): void {
  classGrid.innerHTML = '';
  for (const cls of CLASS_LIST) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `class-card${cls.id === selectedClass ? ' selected' : ''}`;
    card.dataset.classId = cls.id;
    card.setAttribute('role', 'radio');
    card.setAttribute('aria-checked', String(cls.id === selectedClass));

    // Render Beginner preview actually holding their Lv.1 training weapon (Wooden Stick / Toy Wand / Slingshot)
    const sprite = getCharacterSprite(cls.id, 'idle', {
      weapon: cls.beginnerWeaponId,
      armor: cls.starterArmorId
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
      hapticTap(false);
    });
    classGrid.appendChild(card);
  }
}

function syncClassCardSelection(): void {
  classGrid.querySelectorAll<HTMLButtonElement>('.class-card').forEach((card) => {
    const isSel = card.dataset.classId === selectedClass;
    card.classList.toggle('selected', isSel);
    card.setAttribute('aria-checked', String(isSel));
  });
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
    if (detail.fatal && !gameScreen.hidden) {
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
      currentParties = msg.parties;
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
      updateDeathRecapOverlay();
      const shouldPlayStarfallIntro =
        !isLiveResume &&
        msg.map.id === TUTORIAL_ISLAND_ZONE_ID &&
        pendingStarfallIntroCharId === msg.player.id;
      pendingStarfallIntroCharId = null;
      if (shouldPlayStarfallIntro) {
        starfallIntro.show(msg.player);
      } else if (!isLiveResume && msg.map.id !== TUTORIAL_ISLAND_ZONE_ID) {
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
        prevZoneId === TUTORIAL_ISLAND_ZONE_ID && msg.map.id === 'valenhold';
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
        tutorialTrackerCollapsed = false;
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
      showToast(
        sailedFromTutorial ? 'Arrived at Valenhold Haven Harbor!' : `Entered ${msg.map.name}`,
        'info'
      );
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
      renderer.setServerAckMoveSeq(msg.ackMoveSeq);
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
        if (e.kind === 'levelup') {
          audio.playLevelUp();
          hapticNotify(true);
        } else if (e.kind === 'skillup') {
          if (e.color === '#a78bfa' && e.text?.startsWith('+')) {
            audio.playRuneAttune(spatial);
          } else {
            audio.playLevelUp();
            hapticNotify(true);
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
          audio.playLoot(spatial);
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
          const isWoodGlance = txt.includes('THUD') || txt.includes('KNOT') || (txt.includes('GLANCE') && e.color !== '#94a3b8');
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

    case 'chat':
      chatLog.push(msg.message);
      if (chatLog.length > 100) chatLog.shift();
      if (hudChatCollapsed) {
        hudChatUnread = Math.min(99, hudChatUnread + 1);
      }
      renderer.pushChatBubble(msg.message);
      renderHudChatBox(true);
      if (openWindows.has('chat')) renderGameWindow('chat');
      break;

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
      const fishNode = renderer.map?.resourceNodes?.find((n) => n.id === msg.session.nodeId);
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
        bagMax: msg.bagMax
      });
      if (msg.reason === 'canceled') {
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
      openGameModal('cooking');
      break;

    case 'smithing_open':
      smithingAnvilName = msg.anvilName;
      smithingStationRole = msg.stationRole ?? 'anvil';
      smithingStationTier = msg.stationTier ?? 2;
      smithingStationNodeId = msg.stationNodeId ?? '';
      openGameModal('smithing');
      break;

    case 'herblore_open':
      herbloreCauldronName = msg.cauldronName;
      openGameModal('herblore');
      break;

    case 'runecrafting_open':
      runecraftingAltarName = msg.altarName;
      openGameModal('runecrafting');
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
        if (
          selfPlayer &&
          Math.hypot(selfPlayer.x - hit.node.x, selfPlayer.y - hit.node.y) > 2.25 &&
          startAutoApproach(hit.node.x, hit.node.y, 2.05, () => {
            network.send({ type: 'interact_node', nodeId: hit.node.id });
          })
        ) {
          break;
        }
        network.send({ type: 'interact_node', nodeId: hit.node.id });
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
  const isFriend = currentFriends.some((f) => f.name.toLowerCase() === target.name.toLowerCase());
  const guildTag = target.guildTag
    ? `<span class="popover-guild-tag" style="color:${escapeHudHtml(target.guildColor ?? '#f5c85c')}">[${escapeHudHtml(target.guildTag)}]</span> `
    : '';
  playerActionPopover.innerHTML = `
    <div class="player-popover-head">
      <div class="player-popover-identity">
        <div class="player-popover-name">${guildTag}<strong>${escapeHudHtml(target.name)}</strong> <span class="lvl-tag">Lv.${target.level}</span></div>
        <div class="player-popover-class" style="color:${sub ? sub.color : (target.jobTier ?? 0) === 0 ? '#d6cbb5' : cls.accentColor}">${escapeHudHtml(getPlayerJobDisplayName(target))}</div>
      </div>
      <button type="button" class="window-x-btn" data-popover-close="1" aria-label="Close">✕</button>
    </div>
    <div class="player-popover-actions">
      <button type="button" class="btn-secondary btn-xs" data-popover-action="inspect">Inspect</button>
      <button type="button" class="btn-primary btn-xs" data-popover-action="trade">Trade</button>
      <button type="button" class="btn-secondary btn-xs" data-popover-action="whisper">Whisper</button>
      <button type="button" class="btn-secondary btn-xs" data-popover-action="friend">${isFriend ? '✓ Friend' : '+Friend'}</button>
      <button type="button" class="btn-secondary btn-xs" data-popover-action="party">Party</button>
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
  if (!templateId) return;
  const btn = slotIndex === 0 ? btnHpPot : btnMpPot;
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
      network.send({ type: 'revive_in_town' });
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
  if (key === '1' || key === '2' || key === '3') {
    if (hasBlockingModal()) return;
    const slotIdx = Number(key) - 1;
    const bars = getPlayerActionBars(selfPlayer);
    const activeIdx = Math.max(0, Math.min(bars.length - 1, selfPlayer.activeActionBar ?? 0));
    const entryId = bars[activeIdx]?.[slotIdx] ?? '';
    if (entryId) {
      flashButtonUse(spellSlotRefs[slotIdx]?.btn);
      triggerActionEntry(entryId);
    }
    return;
  }
  if (key === '4' || key === 'shift' || key === '5') {
    if (ev.repeat || hasBlockingModal()) return;
    const moveIdx = key === '5' ? 1 : 0;
    const moveSlots = getPlayerMovementSlots(selfPlayer);
    const entryId = moveSlots[moveIdx] ?? '';
    if (entryId) {
      flashButtonUse(movementSlotRefs[moveIdx]?.btn);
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
        network.send({ type: 'interact_node', nodeId: nearestSkillNode.id });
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

function setMenuDockOpen(open: boolean): void {
  isMenuDockOpen = open;
  menuDock.hidden = !open;
  btnMenuToggle.classList.toggle('active', open);
  btnMenuToggle.setAttribute('aria-expanded', String(open));
  menuToggleIcon.textContent = open ? '✕' : '☰';
  gameScreen.classList.toggle('menu-open', open);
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
  network.send({ type: 'interact_node', nodeId: nearestSkillNode.id });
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

function getPlayerMovementSlots(player: PlayerState): [string, string] {
  if (Array.isArray(player.movementSlots)) {
    return [player.movementSlots[0] ?? '', player.movementSlots[1] ?? ''];
  }
  return getDefaultMovementSlots(player.classId, player.level, player.subClass, getPlayerJobTier(player));
}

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
    case 'herblore':
    case 'runecrafting':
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
  'cooking',
  'herblore',
  'runecrafting'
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

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'window-x-btn';
  closeBtn.setAttribute('aria-label', `Close ${getModalTitle(id)}`);
  closeBtn.title = 'Close Window';
  closeBtn.textContent = '✕';

  actionsEl.append(companionBtn, closeBtn);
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
    bodyEl,
    companionBtn,
    zIndex: ++topWindowZ,
    x: rect.x,
    y: rect.y,
    width: rect.width,
    customMoved: false
  };

  tutorialGuideEl.addEventListener('click', (ev) => {
    const target = ev.target as HTMLElement | null;
    if (!target) return;
    if (target.closest('[data-win-tut-toggle]')) {
      entry.tutorialGuideCollapsed = !entry.tutorialGuideCollapsed;
      hapticTap(false);
      renderTutorialWindowGuide(entry);
      scheduleTutorialArrowSync();
    }
  });

  if (id === 'skills') {
    bodyEl.addEventListener('click', (ev) => {
      if (!isOnActiveTutorial()) return;
      const btn = (ev.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-open-skill-guide]');
      if (btn?.dataset.openSkillGuide) {
        network.send({ type: 'tutorial_skill_guide_opened' });
        scheduleTutorialArrowSync();
      }
    });
  } else if (id === 'spells') {
    bodyEl.addEventListener('click', (ev) => {
      if (!isOnActiveTutorial()) return;
      const target = ev.target as HTMLElement | null;
      if (target?.closest('[data-tree-node]')) {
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
  }

  el.style.zIndex = String(entry.zIndex);
  applyClampedWindowPos(entry, rect.x, rect.y, false);

  el.addEventListener(
    'pointerdown',
    (ev) => {
      if ((ev.target as HTMLElement | null)?.closest('.window-x-btn, .rpg-window-menu-back')) return;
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
    const skinSig = `${selfPlayer.damageSkin ?? 'classic'}|${selfPlayer.level}|${Object.keys(selfPlayer.quests ?? {}).length}|${Object.keys(selfPlayer.collectionLog ?? {}).length}|${selfPlayer.claimedDiaries?.length ?? 0}|${selfPlayer.bestTrialWave ?? 0}`;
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
    has('herblore') ||
    has('runecrafting') ||
    has('trade')
  ) {
    parts.push('inv:' + sigItems(selfPlayer.inventory));
    parts.push('rp:' + JSON.stringify(selfPlayer.resourcePouches ?? {}));
  }
  if (has('character') || has('inventory') || has('forge') || has('merchant') || has('skilling_vendor') || has('market')) {
    const eq = selfPlayer.equipment;
    parts.push(
      'eq:' +
        [eq.weapon, eq.armor, eq.helm, eq.boots, eq.ring, eq.cape, eq.gloves, eq.amulet]
          .map((it) => (it ? `${it.id}:${it.upgradeLevel}` : ''))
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
        (selfPlayer.pinnedQuestId ?? '') +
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
      `sl:${sl ? `${sl.monsterTemplateId}:${sl.killed}/${sl.required}:${sl.extended ? 1 : 0}` : 'none'}:${selfPlayer.slayerPoints ?? 0}:${selfPlayer.slayerStreak ?? 0}:${(selfPlayer.slayerBlockedMonsters ?? []).join(',')}:${(selfPlayer.slayerUnlocks ?? []).join(',')}`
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
      `ab:${abilitiesTab}:${activeJobInstructor?.id ?? ''}:${selfPlayer.unspentAp}:${selfPlayer.unspentSp}:${Math.round(selfPlayer.shieldHp ?? 0)}:${bs ? `${bs.str},${bs.dex},${bs.int},${bs.vit}` : ''}:${selfPlayer.basicAttackId ?? ''}:${selfPlayer.activeActionBar ?? 0}:${selectedActionBarIdx}:${selectedActionSlotIdx}:${selectedMovementSlotIdx ?? -1}`
    );
    parts.push('sr:' + Object.entries(selfPlayer.skillRanks ?? {}).map(([k, v]) => `${k}=${v}`).join(','));
    parts.push('bars:' + (selfPlayer.actionBars ?? []).map((b) => b.join(',')).join('/'));
    parts.push('mv:' + getPlayerMovementSlots(selfPlayer).join(','));
    parts.push('bn:' + actionBarNames.join(','));
  }
  if (has('skills') || has('cooking') || has('smithing') || has('herblore') || has('runecrafting') || has('codex')) {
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
    parts.push(
      `pty:${selfPlayer.partyId ?? ''}:${selfPlayer.bestTrialWave ?? 0}:${currentParties.map((p) => `${p.id}:${p.members.length}:${p.readyCheck?.expiresAt ?? 0}:${p.lfg ? `${p.lfg.activity}:${p.lfg.minLevel}:${p.lfg.postedAt}` : ''}`).join(',')}:${pendingPartyInvites.length}:${(currentSnapshot?.players ?? []).map((p) => p.id).join(',')}`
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
    chatPrefillText,
    nearbyPlayers: currentSnapshot?.players ?? [],
    serverNow: currentSnapshot?.serverTime ?? Date.now(),
    chatLog,
    combatLog,
    keybinds: customKeybinds,
    selectedForgeItemId,
    selectedActionBarIdx,
    selectedActionSlotIdx,
    selectedMovementSlotIdx,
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
    showMinimap: renderer.showMinimap,
    minimapScale: renderer.minimapScale,
    soundEnabled: audio.enabled,
    sfxVolume: audio.volume,
    musicEnabled: music.enabled,
    musicVolume: music.volume,
    currentTrackTitle: track.title,
    currentTrackVibe: track.vibe,
    zoomLabel: btnZoom.textContent || '100%',
    hudLayoutPref,
    showWeather: renderer.showWeather,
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
    send: (msg) => network.send(msg),
    onSelectForgeItem: (itemId: string) => {
      selectedForgeItemId = itemId;
      lastUpgradeResult = null;
      lastScrollResult = null;
      if (openWindows.has('forge')) {
        renderGameWindow('forge');
      }
    },
    onSelectActionSlot: (barIdx: number, slotIdx: number) => {
      selectedMovementSlotIdx = null;
      selectedActionBarIdx = barIdx;
      selectedActionSlotIdx = slotIdx;
      renderGameWindow('spells');
    },
    onSelectMovementSlot: (slotIdx: number | null) => {
      selectedMovementSlotIdx = slotIdx;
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
      questId?: string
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
      network.send({ type: 'quest_dialogue_action', npcId, action, questId });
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
  const tpl = ITEM_TEMPLATES[templateId];
  const theme = getConsumableTheme(templateId);
  btn.style.background = `radial-gradient(circle at 30% 25%, ${theme.bg2} 0%, ${theme.bg} 84%)`;
  btn.style.borderColor = theme.rim;
  btn.style.color = theme.fg;
  btn.title = tpl ? `${tpl.name} (${keyLabel}) — ${tpl.description}` : `Quick Slot ${keyLabel}`;
  const spriteSrc = getItemSpriteDataUrl(templateId);
  if (iconEl.dataset.tplId !== templateId) {
    iconEl.dataset.tplId = templateId;
    iconEl.innerHTML = `<img src="${spriteSrc}" alt="" class="flask-item-sprite" draggable="false" />`;
  }
  countEl.textContent = String(qty);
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
  | 'herblore'
  | 'runecrafting';

const LIFE_SKILL_BAR_KEYS: LifeSkillBarKey[] = [
  'fishing',
  'woodcutting',
  'mining',
  'cooking',
  'smithing',
  'herblore',
  'runecrafting'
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
  herblore: {
    label: 'Herblore',
    iconKey: 'node_herb',
    gradient: 'linear-gradient(90deg, #047857, #34d399, #a7f3d0)',
    color: '#6ee7b7',
    border: 'rgba(52, 211, 153, 0.55)'
  },
  runecrafting: {
    label: 'Runecrafting',
    iconKey: 'node_rune',
    gradient: 'linear-gradient(90deg, #6d28d9, #a78bfa, #ddd6fe)',
    color: '#c4b5fd',
    border: 'rgba(167, 139, 250, 0.55)'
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
  if (dockBadgeQuests) {
    const claimable = getClaimableDailyBountyCount(selfPlayer.dailyBounties);
    if (claimable > 0) {
      dockBadgeQuests.hidden = false;
      setTextIfChanged(dockBadgeQuests, `${claimable}!`);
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
  btnHudUnmount.hidden = !curMountId;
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
    const offKey = cls.primarySkill;
    const offSkill = selfPlayer.skills[offKey];
    const defSkill = selfPlayer.skills.defense;
    const offPct = Math.floor((offSkill.xp / Math.max(1, offSkill.xpToNext)) * 100);
    const defPct = Math.floor((defSkill.xp / Math.max(1, defSkill.xpToNext)) * 100);
    const offLabel = offKey === 'melee' ? 'Melee' : offKey === 'magic' ? 'Magic' : 'Distance';
    chip1Text = `${offLabel} Lv.${offSkill.level} (${offPct}%)`;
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

  // Pinned Quest Tracker (sleek 2-line Quest Name + concise Task & inline Count)
  const pinnedId = selfPlayer.pinnedQuestId ?? null;
  const pinnedDef = pinnedId ? QUEST_DEFINITIONS[pinnedId] : undefined;
  const pinnedRec = pinnedDef ? getQuestProgress(selfPlayer, pinnedDef.id) : null;
  const showPinnedInProgress = Boolean(pinnedDef && pinnedRec && pinnedRec.status === 'in_progress');
  const showPinnedNextStory = Boolean(
    pinnedDef && pinnedRec && pinnedRec.status === 'not_started' && pinnedDef.storyLine === 'main'
  );
  if (pinnedDef && pinnedRec && (showPinnedInProgress || showPinnedNextStory)) {
    const isMainStory = pinnedDef.storyLine === 'main';
    const titleText = pinnedDef.name.replace(/^Ch\.\s*\d+:\s*/i, '');
    let objText = pinnedDef.shortSummary;
    let countText = '';
    let isCountDone = false;

    if (showPinnedInProgress) {
      const activeStage = pinnedDef.stages[pinnedRec.stage];
      const counts = activeStage ? getStageProgressCounts(selfPlayer, pinnedDef, pinnedRec.stage) : null;
      if (activeStage) {
        const obj = activeStage.objective;
        switch (obj.kind) {
          case 'kill_monster':
            objText = `Defeat ${obj.targetName}`;
            break;
          case 'gather_fish':
            objText = `Catch ${obj.targetName}`;
            break;
          case 'chop_tree':
            objText = `Chop ${obj.targetName}`;
            break;
          case 'cook_recipe':
            objText = `Cook ${obj.targetName}`;
            break;
          case 'mine_ore':
            objText = `Mine ${obj.targetName}`;
            break;
          case 'smith_recipe':
            objText = `Smith ${obj.targetName}`;
            break;
          case 'gather_herb':
            objText = `Gather ${obj.targetName}`;
            break;
          case 'brew_elixir':
            objText = `Brew ${obj.targetName}`;
            break;
          case 'craft_rune':
            objText = `Craft ${obj.targetName}`;
            break;
          case 'upgrade_item':
            objText = 'Upgrade gear';
            break;
          case 'complete_pq':
            objText = `Clear ${obj.targetName}`;
            break;
          case 'visit_zone':
            objText = `Go to ${obj.zoneName}`;
            break;
          case 'deliver_item': {
            const itemName = ITEM_TEMPLATES[obj.itemTemplateId]?.name ?? 'Quest Items';
            if (counts && counts.current >= counts.target) {
              objText = activeStage.objectiveLabel.replace(/\s+(in|at|beside)\s+.+$/i, '').replace(/^Deliver\s+\d+\s+.+?\s+to\s+/i, 'Deliver to ');
            } else {
              objText = `Collect ${itemName}`;
            }
            break;
          }
          case 'talk_npc':
          default:
            objText = activeStage.objectiveLabel.replace(/\s+(in|at|beside)\s+.+$/i, '');
            break;
        }
      }
      if (counts) {
        isCountDone = counts.current >= counts.target;
        countText = `${counts.current}/${counts.target}`;
      }
    } else {
      const reqCheck = checkQuestRequirements(selfPlayer, pinnedDef);
      if (reqCheck.met) {
        objText = `Talk to ${pinnedDef.startNpcName}`;
      } else {
        const unmet = reqCheck.checks
          .filter((c) => !c.met)
          .map((c) => c.label)
          .join(', ');
        objText = `Requires ${unmet}`;
      }
    }

    const pinSig = `${pinnedDef.id}|${pinnedRec.status}|${pinnedRec.stage}|${titleText}|${objText}|${countText}|${isCountDone ? 1 : 0}`;
    if (pinSig !== lastPinnedQuestSig || pinnedQuestHud.hidden) {
      lastPinnedQuestSig = pinSig;
      pinnedQuestTitle.textContent = titleText;
      pinnedQuestObj.textContent = objText;
      if (countText) {
        pinnedQuestCount.textContent = countText;
        pinnedQuestCount.classList.toggle('is-done', isCountDone);
        pinnedQuestCount.hidden = false;
      } else {
        pinnedQuestCount.hidden = true;
      }
      pinnedQuestHud.classList.toggle('is-main-story', isMainStory);
      pinnedQuestHud.hidden = false;
    }
  } else if (!pinnedQuestHud.hidden) {
    lastPinnedQuestSig = '';
    pinnedQuestHud.classList.remove('is-main-story');
    pinnedQuestCount.hidden = true;
    pinnedQuestHud.hidden = true;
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
  nearestSkillNode = bestNode;
  const hideSkillPill = !bestNode || skillingUi.isFishingActive() || skillingUi.isWoodcuttingActive();
  btnSkillNearby.hidden = hideSkillPill;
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
              ? 'Brew Elixirs'
              : bestNode.kind === 'rune_altar'
                ? 'Attune Runes'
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
  nearestNpc = bestNpc;
  const hideNpcPill =
    !bestNpc ||
    skillingUi.isFishingActive() ||
    skillingUi.isWoodcuttingActive() ||
    openWindows.has('dialogue');
  btnNpcNearby.hidden = hideNpcPill;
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
            .replace(/^(Old |Master Miner |Master |Vaultkeeper |Keeper |Archivist |Forester |Sister |Elder |Captain |Nomad Sage |Frostwarden |Clerk )/i, '')
            .split(/\s+the\s+|\s+/i)[0];
    const roleVerb =
      bestNpc.role === 'quest_board'
        ? questMarker === 'turnin'
          ? 'Claim'
          : 'Board'
        : questMarker === 'turnin'
          ? 'Turn In'
          : questMarker === 'available'
            ? 'Quest'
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
                                : bestNpc.role === 'explorer'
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
    setTextIfChanged(btnLeavePq, 'Leave PQ');
    setTextIfChanged(pqStageTitle, `${pq.name} • ${pq.stageTitle}`);
    setTextIfChanged(pqObjective, pq.runeHint ? `${pq.objectiveText} — ${pq.runeHint}` : pq.objectiveText);
    const msLeft = pq.bonusRoomActive && typeof pq.bonusTimeLeftMs === 'number' ? pq.bonusTimeLeftMs : pq.timeLeftMs;
    const totalSec = Math.ceil(msLeft / 1000);
    const min = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const sec = String(totalSec % 60).padStart(2, '0');
    setTextIfChanged(pqTimer, pq.bonusRoomActive ? `Bonus ${min}:${sec}` : `${min}:${sec}`);
    setStyleWidthIfChanged(pqProgressFill, `${Math.min(100, (pq.progress / Math.max(1, pq.goal)) * 100)}%`);
    setTextIfChanged(pqProgressText, `${pq.progress} / ${pq.goal}`);
  } else if (rift) {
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
  const activeBar = bars[activeBarIdx] ?? ['', '', ''];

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
    if (activeAbilityAim && spellSlotsContainer.contains(activeAbilityAim.btn)) {
      cancelActiveAbilityAim();
    }
    const didBarChange = lastRenderedBarIdx !== -1 && lastRenderedBarIdx !== activeBarIdx;
    lastSpellBarSig = spellSig;
    lastRenderedBarIdx = activeBarIdx;
    spellSlotRefs.length = 0;
    spellSlotsContainer.innerHTML = '';

    for (let idx = 0; idx < 3; idx++) {
      const entryId = activeBar[idx] ?? '';
      const capturedBar = activeBarIdx;
      const capturedSlot = idx;
      const ref = createRadialSlotButton({
        entryId,
        className: `radial-ability-btn radial-slot-${idx}${didBarChange ? ' bar-swap-pop' : ''}`,
        keyHint: String(idx + 1),
        slotDataAttr: ['data-slot-index', String(idx)],
        emptyTitle: `Action Bar ${activeBarIdx + 1} · Slot ${idx + 1} (Tap to Bind)`,
        emptyLabel: 'Bind',
        flashPop: didBarChange,
        onEmptyTap: () => {
          hapticTap(false);
          selectedMovementSlotIdx = null;
          selectedActionBarIdx = capturedBar;
          selectedActionSlotIdx = capturedSlot;
          openGameModal('spells');
        }
      });
      spellSlotsContainer.appendChild(ref.btn);
      spellSlotRefs.push(ref);
    }
  }

  // Dedicated Right-Side Movement Slots (movement abilities only, rock-steady across Action Bar swaps!)
  const movementSlots = getPlayerMovementSlots(activeSelf);
  const movementSig = movementSlots.join(',');
  if (movementSig !== lastMovementSlotsSig) {
    if (activeAbilityAim && movementSlotsContainer.contains(activeAbilityAim.btn)) {
      cancelActiveAbilityAim();
    }
    lastMovementSlotsSig = movementSig;
    movementSlotRefs.length = 0;
    movementSlotsContainer.innerHTML = '';

    for (let mIdx = 0; mIdx < 2; mIdx++) {
      const entryId = movementSlots[mIdx] ?? '';
      const capturedMoveIdx = mIdx;
      const ref = createRadialSlotButton({
        entryId,
        className: `radial-ability-btn movement-slot-btn movement-slot-${mIdx}`,
        keyHint: mIdx === 0 ? 'SHF' : '5',
        slotDataAttr: ['data-movement-slot', String(mIdx)],
        emptyTitle: `Movement Slot ${mIdx + 1} — Movement abilities only (Tap to Bind)`,
        emptyLabel: 'Move',
        onEmptyTap: () => {
          hapticTap(false);
          selectedMovementSlotIdx = capturedMoveIdx;
          openGameModal('spells');
        }
      });
      movementSlotsContainer.appendChild(ref.btn);
      movementSlotRefs.push(ref);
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
  updateSlotRefs(movementSlotRefs);
}

const MAX_VISIBLE_TOASTS = 2;
const toastTimers = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();

function showToast(text: string, tone: 'info' | 'success' | 'warning' | 'danger'): void {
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

if (btnCombatFeel && combatFeelPopover) {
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
    applyCombatFeelUpdate({ ...DEFAULT_WEIGHTY_COMBAT_FEEL }, 'Combat Feel reset to Slice 1 defaults.');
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

// Register lightweight offline app-shell Service Worker in production PWA builds (skip in playtest sandbox so phone updates appear immediately)
if (import.meta.env.PROD && !IS_LOCAL_PLAYTEST_MODE && typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // ignore service worker registration errors in embedded webviews
    });
  });
}
