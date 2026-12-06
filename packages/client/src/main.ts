import './style.css';
import {
  chebyshevDistance,
  CLASS_DEFS,
  CLASS_LIST,
  MAX_CHARACTER_SLOTS,
  SPELLS,
  type CharacterSlotSummary,
  type ChatMessage,
  type ClassId,
  type PartyState,
  type PlayerState,
  type ServerMessage,
  type ServerPublicConfig,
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
import { hapticNotify, hapticTap, initNativeChrome } from './haptics';
import { DynamicJoystick } from './joystick';
import { GameNetwork } from './network';
import { WorldRenderer } from './renderer';
import { SpriteAtlas } from './sprites';
import { getModalTitle, renderModalContent, type ModalId } from './ui/modals';

const atlas = new SpriteAtlas();
const network = new GameNetwork();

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

// Live Game DOM references
const gameScreen = document.getElementById('game-screen')!;
const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const renderer = new WorldRenderer(canvas, atlas);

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
const btnLeavePq = document.getElementById('btn-leave-pq') as HTMLButtonElement;
const btnZoom = document.getElementById('btn-zoom') as HTMLButtonElement;
const btnSound = document.getElementById('btn-sound') as HTMLButtonElement;
const joystickBase = document.getElementById('joystick-base')!;
const joystickKnob = document.getElementById('joystick-knob')!;
const joystickHint = document.getElementById('joystick-hint')!;

const barHpFill = document.getElementById('bar-hp-fill')!;
const barHpText = document.getElementById('bar-hp-text')!;
const barMpFill = document.getElementById('bar-mp-fill')!;
const barMpText = document.getElementById('bar-mp-text')!;
const barXpFill = document.getElementById('bar-xp-fill')!;
const barXpText = document.getElementById('bar-xp-text')!;

const targetFrame = document.getElementById('target-frame')!;
const targetName = document.getElementById('target-name')!;
const targetLevel = document.getElementById('target-level')!;
const targetHpFill = document.getElementById('target-hp-fill')!;
const targetHpText = document.getElementById('target-hp-text')!;

const pqBanner = document.getElementById('pq-banner')!;
const pqStageTitle = document.getElementById('pq-stage-title')!;
const pqTimer = document.getElementById('pq-timer')!;
const pqObjective = document.getElementById('pq-objective')!;
const pqProgressFill = document.getElementById('pq-progress-fill')!;
const pqProgressText = document.getElementById('pq-progress-text')!;

const partySidebar = document.getElementById('party-sidebar')!;
const toastStack = document.getElementById('toast-stack')!;
const spellSlotsContainer = document.getElementById('spell-slots')!;
const btnMenuToggle = document.getElementById('btn-menu-toggle') as HTMLButtonElement;
const menuToggleIcon = document.getElementById('menu-toggle-icon')!;
const menuDock = document.getElementById('menu-dock')!;
const btnHpPot = document.getElementById('btn-hp-pot') as HTMLButtonElement;
const btnMpPot = document.getElementById('btn-mp-pot') as HTMLButtonElement;
const btnLootNearby = document.getElementById('btn-loot-nearby') as HTMLButtonElement;
const btnAutoAttack = document.getElementById('btn-auto-attack') as HTMLButtonElement;
const autoAttackIcon = document.getElementById('auto-attack-icon')!;
const hpPotCount = document.getElementById('hp-pot-count')!;
const mpPotCount = document.getElementById('mp-pot-count')!;

const modalBackdrop = document.getElementById('modal-backdrop')!;
const modalTitle = document.getElementById('modal-title')!;
const modalBody = document.getElementById('modal-body')!;
const modalClose = document.getElementById('modal-close')!;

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
const chatLog: ChatMessage[] = [];
let openModal: ModalId | null = null;
let isMenuDockOpen = false;
let selectedForgeItemId: string | null = null;
let useSafeCharm = false;
let lastUpgradeResult: UpgradeResult | null = null;
let lastModalRenderSig = '';
let lastSpellBarSig = '';
const spellSlotRefs = new Map<string, { btn: HTMLButtonElement; cd: HTMLSpanElement }>();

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
    authSubtitle.textContent = 'Select a Hero or Create a New Character (5 Slots per Account)';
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
      const res = await onlineResetAccount(activeSession);
      activeSession.characters = res.characters;
      closeAccountSettingsModal();
      renderCharacterSelect();
      showRosterNotice(
        res.deletedCount > 0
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
      const res = await onlineCreateCharacter(activeSession, {
        name,
        classId: selectedClass,
        slotIndex: pendingCreateSlotIndex
      });
      activeSession.characters = res.characters;
      heroNameInput.value = '';
      await enterWorldWithCharacter(res.character);
    } catch (err) {
      createCharError.textContent = err instanceof Error ? err.message : 'Unable to create character.';
      createCharError.hidden = false;
    } finally {
      createCharSubmit.disabled = false;
      createCharSubmit.textContent = 'Create Character & Enter Valenhold';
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
  lobbyProviderBadge.textContent = activeSession.account.providers.includes('google') ? 'Google SSO' : 'Email';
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
      const sprite = atlas.classes.get(cls.id)!;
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
      meta.innerHTML = `
        <div class="char-slot-name">${ch.name}</div>
        <div class="char-slot-sub">Lv.${ch.level} ${cls.name}${upg} • ${ch.zoneName} • ${ch.gold}g</div>
      `;

      left.append(slotBadge, preview, meta);

      const actions = document.createElement('div');
      actions.className = 'char-slot-actions';

      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = 'btn-primary btn-play-slot';
      playBtn.textContent = 'Enter Realm';
      playBtn.addEventListener('click', () => {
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
    const res = await onlineDeleteCharacter(activeSession, ch.id);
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
  renderer.connected = true;
  renderer.stop();
  network.disconnect();

  selfPlayer = null;
  currentMap = null;
  currentSnapshot = null;
  lastSpellBarSig = '';

  gameScreen.hidden = true;
  authScreen.hidden = false;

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

    const sprite = atlas.classes.get(cls.id)!;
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

    const titleWrap = document.createElement('div');
    titleWrap.innerHTML = `
      <div class="class-card-name">${cls.name}</div>
      <div class="class-card-role">${cls.title}</div>
    `;
    top.appendChild(titleWrap);

    const desc = document.createElement('div');
    desc.className = 'class-card-desc';
    desc.textContent = cls.description;

    const stats = document.createElement('div');
    stats.className = 'class-card-stats';
    stats.innerHTML = `
      <span class="stat-tag">HP ${cls.baseHp}</span>
      <span class="stat-tag">MP ${cls.baseMp}</span>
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
network.subscribeStatus((status, detail) => {
  if (status === 'reconnecting') {
    wasReconnecting = true;
    renderer.connected = false;
    joystick.releaseStick();
    releaseAllAttackInputs(false);
    if (heldMoveKeys.size > 0) {
      heldMoveKeys.clear();
      renderer.setLocalStick(0, 0);
    }
    reconnectBanner.hidden = false;
    reconnectStatusText.textContent =
      detail.reason && detail.reason.toLowerCase().includes('network')
        ? detail.reason
        : detail.attempt > 1
          ? `Connection lost — Reconnecting (attempt ${detail.attempt})…`
          : 'Connection lost — Reconnecting…';
    hudPing.textContent = 'Reconnecting…';
    hudPing.classList.add('skill-chip-warn');
    return;
  }

  if (status === 'connected') {
    renderer.connected = true;
    reconnectBanner.hidden = true;
    hudPing.classList.remove('skill-chip-warn');
    hudPing.textContent = network.latencyMs > 0 ? `${network.latencyMs}ms` : 'Online';
    if (wasReconnecting) {
      wasReconnecting = false;
      showToast('Reconnected to Lutik Online!', 'success');
    }
    return;
  }

  if (status === 'disconnected') {
    wasReconnecting = false;
    renderer.connected = true;
    reconnectBanner.hidden = true;
    hudPing.classList.remove('skill-chip-warn');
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
      currentParties = msg.parties;
      renderer.self = msg.player;
      renderer.map = msg.map;
      renderer.connected = true;
      renderer.resetCamera(msg.player.x, msg.player.y);
      authScreen.hidden = true;
      gameScreen.hidden = false;
      renderer.resize();
      renderer.start();
      updateHud();
      if (!isLiveResume) {
        showToast(
          'Connected to Lutik Online — tap/hold ATK or enemies to fight, drag bottom-left to dodge!',
          'info'
        );
      }
      break;
    }

    case 'zone_change':
      selfPlayer = msg.player;
      currentMap = msg.map;
      renderer.self = msg.player;
      renderer.map = msg.map;
      renderer.resetCamera(msg.player.x, msg.player.y);
      updateHud();
      showToast(`Entered ${msg.map.name}`, 'info');
      break;

    case 'state':
      selfPlayer = msg.self;
      currentSnapshot = msg.snapshot;
      currentParties = msg.parties;
      renderer.setSnapshot(msg.self, msg.snapshot);
      updateHud();
      refreshOpenModalIfChanged();
      break;

    case 'effects':
      renderer.pushEffects(msg.events);
      for (const e of msg.events) {
        if (e.kind === 'levelup') {
          audio.playLevelUp();
          hapticNotify(true);
        } else if (e.kind === 'crit') {
          audio.playHit(true);
          hapticTap(true);
        } else if (e.kind === 'damage') {
          audio.playHit(false);
        } else if (e.kind === 'block') {
          audio.playShieldBlock();
          hapticTap(false);
        } else if (e.kind === 'dodge') {
          audio.playDodgeRoll();
        } else if (e.kind === 'blink') {
          audio.playBlink();
        } else if (e.kind === 'heal') {
          audio.playHeal();
        } else if (e.kind === 'loot') {
          audio.playLoot();
        }
      }
      break;

    case 'chat':
      chatLog.push(msg.message);
      if (chatLog.length > 100) chatLog.shift();
      renderer.pushChatBubble(msg.message);
      if (openModal === 'chat') renderOpenModal(true);
      break;

    case 'upgrade_result':
      lastUpgradeResult = msg.result;
      audio.playUpgrade(msg.result.success);
      hapticNotify(msg.result.success);
      showToast(msg.result.message, msg.result.success ? 'success' : 'warning');
      if (openModal === 'forge') renderOpenModal(true);
      break;

    case 'npc_open':
      if (msg.npc.role === 'blacksmith') openGameModal('forge');
      else if (msg.npc.role === 'pq_guide') openGameModal('party');
      else if (msg.npc.role === 'merchant') openGameModal('merchant');
      break;

    case 'toast':
      showToast(msg.text, msg.tone);
      break;

    case 'error':
      showToast(msg.message, 'danger');
      break;
  }
});

// Tap-once vs Hold-to-Keep-Attacking state across Basic Attack button, Spacebar, and Canvas enemy press-hold
let attackBtnPointerId: number | null = null;
let spaceAttackHeld = false;
let canvasMonsterHeld = false;
let lastAutoHoldTargetId: string | null = null;

function isAttackButtonHeld(): boolean {
  return attackBtnPointerId !== null || spaceAttackHeld;
}

function isAnyAttackInputHeld(): boolean {
  return attackBtnPointerId !== null || spaceAttackHeld || canvasMonsterHeld;
}

function releaseAllAttackInputs(notifyServer = true): void {
  const wasHeld = isAnyAttackInputHeld();
  attackBtnPointerId = null;
  spaceAttackHeld = false;
  canvasMonsterHeld = false;
  lastAutoHoldTargetId = null;
  btnAutoAttack.classList.remove('is-pressed');
  if (notifyServer && wasHeld) {
    network.send({ type: 'attack_release' });
  }
}

// Brawl Stars-style Dynamic Analog Stick (bottom-left corner) + Click/Hold-to-Attack & Interact anywhere
const joystick = new DynamicJoystick({
  canvas,
  baseEl: joystickBase,
  knobEl: joystickKnob,
  hintEl: joystickHint,
  isBlocked: () => openModal !== null || !selfPlayer,
  pickEntity: (clientX, clientY) => renderer.pickAtScreen(clientX, clientY),
  onStickActivate: () => hapticTap(false),
  onStickInput: ({ vx, vy }) => {
    renderer.setLocalStick(vx, vy);
  },
  onStickNetwork: ({ vx, vy }) => {
    network.send({ type: 'move_stick', vx, vy });
  },
  onMonsterPressStart: (monster) => {
    hapticTap(true);
    canvasMonsterHeld = true;
    renderer.facePoint(monster.x, monster.y);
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
    hapticTap(true);
    renderer.facePoint(monster.x, monster.y);
    network.send({ type: 'target', monsterId: monster.id, hold: false });
  },
  onEntityTap: (hit) => {
    hapticTap(hit.kind === 'monster');
    switch (hit.kind) {
      case 'monster':
        renderer.facePoint(hit.monster.x, hit.monster.y);
        network.send({ type: 'target', monsterId: hit.monster.id, hold: false });
        break;
      case 'npc':
        network.send({ type: 'interact_npc', npcId: hit.npc.id });
        break;
      case 'obelisk':
        network.send({ type: 'interact_obelisk', obeliskId: hit.obelisk.id });
        break;
      case 'portal':
        network.send({ type: 'use_portal', portalId: hit.portal.id });
        break;
      case 'loot':
        network.send({ type: 'pickup_loot', lootId: hit.loot.id });
        break;
    }
  },
  onGroundTap: () => {
    if (selfPlayer?.targetId) {
      network.send({ type: 'target', monsterId: null });
      return true;
    }
    return false;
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
  }
  renderer.setLocalStick(vx, vy);
  network.send({ type: 'move_stick', vx, vy });
}

window.addEventListener('keydown', (ev) => {
  if (!selfPlayer) return;
  if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'SELECT') return;

  const key = ev.key.toLowerCase();
  if (MOVE_KEY_MAP[key]) {
    ev.preventDefault();
    if (!heldMoveKeys.has(key)) {
      heldMoveKeys.add(key);
      syncKeyboardMoveVector();
    }
    return;
  }
  if (key === ' ') {
    ev.preventDefault();
    if (ev.repeat || spaceAttackHeld || openModal !== null) return;
    spaceAttackHeld = true;
    btnAutoAttack.classList.add('is-pressed');
    startButtonAttack();
    return;
  }
  if (key === '1' || key === '2' || key === '3') {
    const spId = selfPlayer.equippedSpells[Number(key) - 1];
    if (spId) triggerSpell(spId);
    return;
  }
  if (key === 'q') {
    network.send({ type: 'use_item', itemId: 'health_potion' });
    return;
  }
  if (key === 'e') {
    network.send({ type: 'use_item', itemId: 'mana_potion' });
    return;
  }
  if (key === 'f') {
    network.send({ type: 'pickup_loot' });
    return;
  }
  if (key === 'm') {
    setMenuDockOpen(!isMenuDockOpen);
    return;
  }
  if (key === 'escape') {
    if (openModal) {
      closeGameModal();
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
  if (key === ' ' && spaceAttackHeld) {
    spaceAttackHeld = false;
    lastAutoHoldTargetId = null;
    if (attackBtnPointerId === null) {
      btnAutoAttack.classList.remove('is-pressed');
    }
    if (!isAnyAttackInputHeld()) {
      network.send({ type: 'attack_release' });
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
  }
});

function setMenuDockOpen(open: boolean): void {
  isMenuDockOpen = open;
  menuDock.hidden = !open;
  btnMenuToggle.classList.toggle('active', open);
  btnMenuToggle.setAttribute('aria-expanded', String(open));
  menuToggleIcon.textContent = open ? '✕' : '☰';
  gameScreen.classList.toggle('menu-open', open);
}

function onInstantTap(el: HTMLElement, handler: (ev: PointerEvent) => void): void {
  el.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    handler(ev);
  });
}

// HUD button wiring
onInstantTap(btnZoom, () => {
  const label = renderer.cycleZoom();
  btnZoom.textContent = label;
  hapticTap(false);
});

btnSound.classList.add('active');
onInstantTap(btnSound, () => {
  audio.setEnabled(!audio.enabled);
  btnSound.classList.toggle('active', audio.enabled);
  btnSound.textContent = audio.enabled ? 'SFX' : 'MUTE';
});

onInstantTap(btnLeavePq, () => {
  network.send({ type: 'pq_leave' });
});

onInstantTap(btnReconnectNow, () => {
  hapticTap(false);
  network.retryNow();
});

onInstantTap(btnMenuToggle, () => {
  hapticTap(false);
  setMenuDockOpen(!isMenuDockOpen);
});

onInstantTap(btnHpPot, () => {
  hapticTap(false);
  network.send({ type: 'use_item', itemId: 'health_potion' });
});

onInstantTap(btnMpPot, () => {
  hapticTap(false);
  network.send({ type: 'use_item', itemId: 'mana_potion' });
});

onInstantTap(btnLootNearby, () => {
  hapticTap(false);
  network.send({ type: 'pickup_loot' });
});

btnAutoAttack.addEventListener('pointerdown', (ev) => {
  if (!selfPlayer || openModal !== null) return;
  if (ev.pointerType === 'mouse' && ev.button !== 0) return;
  ev.preventDefault();
  ev.stopPropagation();
  attackBtnPointerId = ev.pointerId;
  btnAutoAttack.classList.add('is-pressed');
  try {
    btnAutoAttack.setPointerCapture(ev.pointerId);
  } catch {
    // Ignore synthetic events without pointer capture support
  }
  startButtonAttack();
});

const handleAttackBtnEnd = (ev: PointerEvent) => {
  if (attackBtnPointerId === null || ev.pointerId !== attackBtnPointerId) return;
  attackBtnPointerId = null;
  lastAutoHoldTargetId = null;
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
  network.send({ type: 'target', monsterId: candidate.id, hold: true });
  hapticTap(true);
}

function syncHeldButtonTarget(candidate = renderer.getFacingCandidate()): void {
  if (!isAttackButtonHeld() || !selfPlayer || openModal !== null) return;
  if (!candidate) {
    lastAutoHoldTargetId = null;
    return;
  }
  const clsRange = CLASS_DEFS[selfPlayer.classId].attackRange;
  const candidateInRange = Math.hypot(candidate.x - selfPlayer.x, candidate.y - selfPlayer.y) <= clsRange;
  const needsNewLock =
    !selfPlayer.targetId ||
    (!selfPlayer.isAttacking && candidate.id !== selfPlayer.targetId && candidateInRange);
  if (needsNewLock && lastAutoHoldTargetId !== candidate.id) {
    lastAutoHoldTargetId = candidate.id;
    renderer.facePoint(candidate.x, candidate.y);
    network.send({ type: 'target', monsterId: candidate.id, hold: true });
  }
}

document.querySelectorAll<HTMLButtonElement>('.dock-btn[data-modal]').forEach((btn) => {
  onInstantTap(btn, () => {
    hapticTap(false);
    const m = btn.dataset.modal as ModalId;
    if (openModal === m) {
      closeGameModal();
    } else {
      openGameModal(m);
    }
  });
});

const dockSwitchChar = document.getElementById('dock-switch-char');
if (dockSwitchChar) {
  onInstantTap(dockSwitchChar, () => {
    hapticTap(false);
    void returnToCharacterSelect();
  });
}

onInstantTap(modalClose, () => {
  hapticTap(false);
  closeGameModal();
});

modalBackdrop.addEventListener('pointerdown', (ev) => {
  if (ev.target === modalBackdrop) {
    ev.preventDefault();
    closeGameModal();
  }
});

function triggerSpell(spellId: string): void {
  const spell = SPELLS[spellId];
  if (spell?.kind === 'block') {
    audio.playShieldBlock();
  } else if (spell?.kind === 'blink') {
    audio.playBlink();
  } else if (spell?.kind === 'dodge_roll') {
    audio.playDodgeRoll();
  } else {
    audio.playSpell();
  }
  hapticTap(true);
  const { aimX, aimY } = renderer.getAimVector();
  network.send({ type: 'cast_spell', spellId, aimX, aimY });
}

function openGameModal(modal: ModalId): void {
  joystick.releaseStick();
  releaseAllAttackInputs(true);
  audio.setFloatingActive(false);
  openModal = modal;
  lastModalRenderSig = '';
  modalTitle.textContent = getModalTitle(modal);
  modalBackdrop.hidden = false;
  document.querySelectorAll<HTMLButtonElement>('.dock-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.modal === modal);
  });
  renderOpenModal(true);
}

function closeGameModal(): void {
  openModal = null;
  modalBackdrop.hidden = true;
  document.querySelectorAll<HTMLButtonElement>('.dock-btn').forEach((b) => b.classList.remove('active'));
}

function refreshOpenModalIfChanged(): void {
  if (!openModal || !selfPlayer) return;
  if (openModal === 'chat' || openModal === 'codex') return;
  const sig = JSON.stringify({
    lvl: selfPlayer.level,
    gold: selfPlayer.gold,
    eq: selfPlayer.equipment,
    inv: selfPlayer.inventory,
    sp: selfPlayer.equippedSpells,
    pty: selfPlayer.partyId,
    parties: currentParties,
    forgeSel: selectedForgeItemId,
    charm: useSafeCharm,
    res: lastUpgradeResult
  });
  if (sig !== lastModalRenderSig) {
    lastModalRenderSig = sig;
    renderOpenModal(false);
  }
}

function renderOpenModal(force: boolean): void {
  if (!openModal || !selfPlayer) return;
  if (force) lastModalRenderSig = '';
  renderModalContent(modalBody, openModal, {
    player: selfPlayer,
    parties: currentParties,
    chatLog,
    selectedForgeItemId,
    useSafeCharm,
    lastUpgradeResult,
    send: (msg) => network.send(msg),
    onSelectForgeItem: (itemId) => {
      selectedForgeItemId = itemId;
      lastUpgradeResult = null;
      if (openModal !== 'forge') {
        openGameModal('forge');
      } else {
        renderOpenModal(true);
      }
    },
    onToggleSafeCharm: (checked) => {
      useSafeCharm = checked;
    },
    onClose: closeGameModal
  });
}

function updateHud(): void {
  if (!selfPlayer) return;
  const cls = CLASS_DEFS[selfPlayer.classId];

  hudClassBadge.textContent = selfPlayer.classId === 'knight' ? 'K' : selfPlayer.classId === 'wizard' ? 'W' : 'R';
  hudClassBadge.style.borderColor = cls.accentColor;
  hudClassBadge.style.color = cls.accentColor;
  hudName.textContent = selfPlayer.name;
  hudLevel.textContent = `Lv.${selfPlayer.level}`;
  hudZone.textContent = currentSnapshot?.zoneName ?? currentMap?.name ?? 'Valenhold';
  hudGold.textContent = `${selfPlayer.gold}g`;

  const hpPct = Math.max(0, Math.min(100, (selfPlayer.hp / Math.max(1, selfPlayer.maxHp)) * 100));
  const mpPct = Math.max(0, Math.min(100, (selfPlayer.mp / Math.max(1, selfPlayer.maxMp)) * 100));
  const xpPct = Math.max(0, Math.min(100, (selfPlayer.xp / Math.max(1, selfPlayer.xpToNext)) * 100));

  barHpFill.style.width = `${hpPct}%`;
  barHpText.textContent = `HP ${selfPlayer.hp}/${selfPlayer.maxHp}${selfPlayer.shieldHp > 0 ? ` (+${selfPlayer.shieldHp})` : ''}`;
  barMpFill.style.width = `${mpPct}%`;
  barMpText.textContent = `MP ${selfPlayer.mp}/${selfPlayer.maxMp}`;
  barXpFill.style.width = `${xpPct}%`;
  barXpText.textContent = `XP ${selfPlayer.xp}/${selfPlayer.xpToNext}`;

  const offKey = cls.primarySkill;
  const offSkill = selfPlayer.skills[offKey];
  const defSkill = selfPlayer.skills.defense;
  const offPct = Math.floor((offSkill.xp / Math.max(1, offSkill.xpToNext)) * 100);
  const defPct = Math.floor((defSkill.xp / Math.max(1, defSkill.xpToNext)) * 100);
  const offLabel = offKey === 'melee' ? 'Melee' : offKey === 'magic' ? 'Magic' : 'Distance';
  hudSkillOffense.textContent = `${offLabel} Lv.${offSkill.level} (${offPct}%)`;
  hudSkillDefense.textContent = `Defense Lv.${defSkill.level} (${defPct}%)`;
  hudPing.textContent =
    network.status === 'reconnecting'
      ? 'Reconnecting…'
      : network.latencyMs > 0
        ? `${network.latencyMs}ms`
        : 'Online';

  const hpQty = selfPlayer.inventory.find((i) => i.templateId === 'health_potion')?.quantity ?? 0;
  const mpQty = selfPlayer.inventory.find((i) => i.templateId === 'mana_potion')?.quantity ?? 0;
  hpPotCount.textContent = String(hpQty);
  mpPotCount.textContent = String(mpQty);

  const hasNearbyLoot = Boolean(
    currentSnapshot?.loot.some((l) => chebyshevDistance(selfPlayer!.x, selfPlayer!.y, l.x, l.y) <= 2)
  );
  btnLootNearby.hidden = !hasNearbyLoot;

  if (autoAttackIcon.dataset.classId !== selfPlayer.classId) {
    autoAttackIcon.dataset.classId = selfPlayer.classId;
    if (selfPlayer.classId === 'knight') {
      autoAttackIcon.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/></svg>`;
    } else if (selfPlayer.classId === 'wizard') {
      autoAttackIcon.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12.5 2.2c.6 2.8-.6 4.7-2 6.3-1.4 1.6-2.4 3.1-2.4 5.1 0 2.5 1.8 4.4 4.1 4.4 2.5 0 4.5-2 4.5-4.7 0-2-.9-3.9-2.2-5.4.1 1.6-.6 2.8-1.8 3.4.9-2.4.6-5.9-.2-9.1z"/><circle cx="12.2" cy="14.2" r="2.2" fill="#fff3c4"/></svg>`;
    } else {
      autoAttackIcon.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19L19 5"/><path d="M13 5h6v6"/><path d="M4.5 9.5A9 9 0 0 1 14.5 19.5"/><path d="M5 19l2-6 4 4-6 2z" fill="currentColor"/></svg>`;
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
    targetName.textContent = targeted.isBoss ? `♛ ${targeted.name}` : targeted.name;
    targetLevel.textContent = `Lv.${targeted.level}`;
    targetHpFill.style.width = `${Math.max(0, (targeted.hp / Math.max(1, targeted.maxHp)) * 100)}%`;
    targetHpText.textContent = `${targeted.hp} / ${targeted.maxHp}`;
  } else {
    targetFrame.hidden = true;
  }

  const pq = currentSnapshot?.pq ?? null;
  if (pq) {
    pqBanner.hidden = false;
    btnLeavePq.hidden = false;
    pqStageTitle.textContent = `${pq.name} • ${pq.stageTitle}`;
    pqObjective.textContent = pq.objectiveText;
    const totalSec = Math.ceil(pq.timeLeftMs / 1000);
    const min = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const sec = String(totalSec % 60).padStart(2, '0');
    pqTimer.textContent = `${min}:${sec}`;
    pqProgressFill.style.width = `${Math.min(100, (pq.progress / Math.max(1, pq.goal)) * 100)}%`;
    pqProgressText.textContent = `${pq.progress} / ${pq.goal}`;
  } else {
    pqBanner.hidden = true;
    btnLeavePq.hidden = true;
  }

  const myParty = currentParties.find((p) => p.id === selfPlayer!.partyId);
  if (myParty && myParty.members.length > 0) {
    partySidebar.hidden = false;
    partySidebar.innerHTML = myParty.members
      .map((m) => {
        const pct = Math.max(0, Math.min(100, (m.hp / Math.max(1, m.maxHp)) * 100));
        return `
          <div class="party-member-card">
            <div class="party-member-head">
              <span>${m.name}</span>
              <span>Lv.${m.level}</span>
            </div>
            <div class="bar-wrap bar-hp" style="height:8px;">
              <div class="bar-fill" style="width:${pct}%"></div>
            </div>
          </div>`;
      })
      .join('');
  } else {
    partySidebar.hidden = true;
  }

  const SPELL_SHORT_LABELS: Record<string, string> = {
    knight_shield_block: 'Block',
    knight_aegis_strike: 'Aegis',
    knight_sanctuary_mend: 'Mend',
    knight_radiant_cleave: 'Cleave',
    knight_mystic_taunt: 'Taunt',
    wizard_arcane_bolt: 'Bolt',
    wizard_blink: 'Blink',
    wizard_frost_nova: 'Frost',
    wizard_mana_barrier: 'Shield',
    wizard_starfall: 'Meteor',
    ranger_piercing_shot: 'Pierce',
    ranger_dodge_roll: 'Roll',
    ranger_volley: 'Volley',
    ranger_natures_mend: 'Mend',
    ranger_hawk_eye: 'Focus'
  };

  const now = currentSnapshot?.serverTime ?? Date.now();
  const spellSig = selfPlayer.equippedSpells.join(',');
  if (spellSig !== lastSpellBarSig) {
    lastSpellBarSig = spellSig;
    spellSlotRefs.clear();
    spellSlotsContainer.innerHTML = '';
    selfPlayer.equippedSpells.forEach((spId, idx) => {
      const sp = SPELLS[spId];
      if (!sp) return;
      const shortName = SPELL_SHORT_LABELS[sp.id] ?? sp.name.split(' ')[0];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'action-slot slot-spell';
      btn.style.borderColor = `${sp.color}aa`;
      btn.title = `${sp.name} (${sp.mpCost} MP)`;
      btn.innerHTML = `
        <span class="slot-key">${idx + 1}</span>
        <span class="slot-name">${shortName}</span>
        <span class="slot-cost">${sp.mpCost}mp</span>
      `;
      const cd = document.createElement('span');
      cd.className = 'slot-cd-overlay';
      cd.hidden = true;
      btn.appendChild(cd);
      onInstantTap(btn, () => triggerSpell(sp.id));
      spellSlotsContainer.appendChild(btn);
      spellSlotRefs.set(sp.id, { btn, cd });
    });
  }

  for (const spId of selfPlayer.equippedSpells) {
    const ref = spellSlotRefs.get(spId);
    if (!ref) continue;
    const readyAt = selfPlayer.spellCooldowns[spId] ?? 0;
    const remMs = Math.max(0, readyAt - now);
    ref.btn.classList.toggle('on-cooldown', remMs > 0);
    if (remMs > 0) {
      ref.cd.hidden = false;
      ref.cd.textContent = (remMs / 1000).toFixed(1);
    } else {
      ref.cd.hidden = true;
    }
  }
}

function showToast(text: string, tone: 'info' | 'success' | 'warning' | 'danger'): void {
  const el = document.createElement('div');
  el.className = `toast toast-${tone}`;
  el.textContent = text;
  toastStack.appendChild(el);
  while (toastStack.children.length > 4) {
    toastStack.removeChild(toastStack.firstChild!);
  }
  setTimeout(() => {
    el.remove();
  }, 4200);
}
