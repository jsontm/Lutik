import {
  BASIC_ATTACKS,
  canAllocateSkillNode,
  checkItemEquipRequirements,
  checkQuestRequirements,
  CLASS_DEFS,
  CLOAK_DYE_OPTIONS,
  COLLECTION_LOG_CATEGORIES,
  computeEquipmentComparison,
  computeGuildBonuses,
  computePlayerStats,
  COOKING_RECIPES,
  CORE_STAT_KEYS,
  CORE_STAT_META,
  DAILY_BOUNTY_BONUS_REWARD,
  DAMAGE_SKIN_LIST,
  EMOTE_LIST,
  ensureDailyBountiesState,
  evaluateDiaryProgress,
  FIRST_JOB_UNLOCK_LEVEL,
  FISHING_SPOT_TIERS,
  getBagSellAllSummary,
  getBasicAttacksForClass,
  getBeginnerSpells,
  getBestiaryEntries,
  getBestiarySummary,
  getBestToolInInventory,
  getBranchMaxPoints,
  getBranchPointsSpent,
  getClaimableDailyBountyCount,
  getCollectionLogSummary,
  getConsumableQuantity,
  getCookingBurnChance,
  getDefaultScrollSlots,
  FORGE_IMBUE_GOLD_COST,
  FORGE_REFORGE_GOLD_COST,
  getEffectiveItemStats,
  getEquippedBasicAttack,
  getEquippedTitleDef,
  getEquippedTool,
  getFirstJobSpellsForClass,
  RUNE_IMBUE_DEFS,
  getItemRequiredJobTier,
  getJunkSellSummary,
  getNpcQuestMarker,
  getPartyXpBonusPct,
  getPartyXpPoolMultiplier,
  getPlayerCoreStats,
  getPlayerJobDisplayName,
  getPlayerJobTier,
  getPlayerMaxBankSlots,
  getPlayerQuestPoints,
  getQuestProgress,
  getQuestStatus,
  getQuestUnlockLabel,
  getQuickConsumableSlots,
  getRequiredQuestUnlockForTemplate,
  getSecondJobSpellsForClass,
  getSkillBranchesForTier,
  getSkillGuide,
  getSkillNodesForClass,
  getSkillRank,
  getSpellsForClass,
  getStageProgressCounts,
  getSubClassesForClass,
  getSubClassSpells,
  getTierMaxPoints,
  getTierPointsSpent,
  getUnlockedTitleIds,
  getUpgradeTier,
  GUILD_COLORS,
  GUILD_CREATE_COST,
  GUILD_EMBLEMS,
  GUILD_MILESTONE_DEFS,
  GUILD_PERKS,
  GUILD_RALLY_COOLDOWN_MS,
  HAIR_COLOR_OPTIONS,
  HAIR_STYLE_OPTIONS,
  hasDiaryPerk,
  hasQuestUnlock,
  HERB_PATCH_TIERS,
  HERBLORE_RECIPES,
  HISCORE_CATEGORIES,
  isBasicAttackUnlockedForPlayer,
  isDamageSkinUnlocked,
  isSpellUnlockedForPlayer,
  ITEM_TEMPLATES,
  LEGENDARY_ASPECTS,
  MARKET_CATEGORY_META,
  MAX_ACTION_BARS,
  MAX_BANK_SIZE,
  MAX_GEAR_LOADOUTS,
  MAX_GUILD_MEMBERS,
  MAX_INVENTORY_SIZE,
  MAX_MARKET_LISTINGS_PER_PLAYER,
  MAX_PARTY_SIZE,
  MAX_RIFT_TIER,
  MAX_UPGRADE_LEVEL,
  MERCHANT_STOCK,
  MINING_ORE_TIERS,
  MONSTER_TEMPLATES,
  MOUNT_DEFS,
  MOUNT_LIST,
  OVERWORLD_BLUEPRINTS,
  PET_DEFS,
  PET_FEED_THRESHOLDS,
  PET_LIST,
  PLAYER_TITLES,
  PQ_LIST,
  PQ_SHOP_STOCK,
  QUEST_DEFINITIONS,
  QUEST_LIST,
  QUEST_UNLOCK_METADATA,
  RARITY_ORDER,
  RARITY_TABLE,
  RIFT_TIERS,
  RUNECRAFTING_RECIPES,
  SCROLL_TEMPLATE_IDS,
  SET_BONUS_DEFS,
  SKILLING_VENDOR_STOCK,
  SLAYER_BLOCK_COST,
  SLAYER_MAX_BLOCKS,
  SLAYER_SHOP_STOCK,
  SLAYER_SKIP_COST,
  SLAYER_UNLOCK_LIST,
  SMITHING_RECIPES,
  SPELLS,
  SUBCLASS_DEFS,
  SUBCLASS_UNLOCK_LEVEL,
  TOOL_SKILL_MAP,
  TRIAL_MODIFIER_LIST,
  TRIAL_MOUNT_UNLOCK_WAVE,
  TRIAL_SKIN_UNLOCK_WAVE,
  WAYSTONE_WILD_TRAVEL_COST_GOLD,
  WOODCUTTING_TREE_TIERS,
  WORLD_MAP_EDGES,
  WORLD_MAP_ZONE_MAP,
  WORLD_MAP_ZONES,
  ZONE_DIARIES,
  computeMarketSalePayout,
  type BasicAttackDef,
  type ChatMessage,
  type ClassId,
  type ClientMessage,
  type CoreStatKey,
  type DamageSkinId,
  type EmoteId,
  type EquipSlot,
  type FriendStatusEntry,
  type GuildEmblem,
  type GuildState,
  type GuildSummary,
  type HairStyleId,
  type HiscoreCategory,
  type HiscoresSnapshot,
  type ItemInstance,
  type ItemTemplate,
  type JobTier,
  type MarketCategory,
  type MarketSnapshot,
  type MiniWorldEventStatus,
  type MountId,
  type NpcDialoguePayload,
  type NpcState,
  type PartyState,
  type PendingGuildInvite,
  type PendingPartyInvite,
  type PendingTradeInvite,
  type PetId,
  type PlayerInspectSnapshot,
  type PlayerState,
  type PublicPlayer,
  type QuestCompleteEvent,
  type QuestStatus,
  type Rarity,
  type ScrollResult,
  type SkillGuideKey,
  type SlayerUnlockId,
  type SpellDef,
  type StatBlock,
  type SubClassId,
  type TradeSessionState,
  type UpgradeResult,
  type WorldBossStatus
} from '@lutik/shared';
import { equipmentMapToAppearance, getCharacterSprite } from '../characterSprites';
import { getItemSpriteDataUrl } from '../itemSprites';
import { getEmoteSpriteDataUrl, getMountSpriteDataUrl } from '../mountSprites';
import { getPetSpriteDataUrl } from '../petSprites';
import {
  getAbilityVisual,
  getAllBindableConsumables,
  getBasicAttackVisual,
  getPlayerActionBars,
  getPotionQuantity,
  getSkillNodeVisual,
  SVG_ICONS
} from './abilityVisuals';
import { getNpcRoleIconKey, pixelIconHtml, type PixelIconKey } from './pixelIcons';

function getMiniEventPixelIcon(skill: string): PixelIconKey {
  switch (skill) {
    case 'mining':
      return 'node_pickaxe';
    case 'fishing':
      return 'node_fish';
    case 'herblore':
      return 'node_herb';
    case 'woodcutting':
      return 'node_axe';
    case 'runecrafting':
      return 'node_rune';
    default:
      return 'sparkle';
  }
}

function getGuildEmblemPixelIcon(emblemId: string): PixelIconKey {
  switch (emblemId) {
    case 'sword':
      return 'sword_cross';
    case 'flame':
      return 'node_fire';
    case 'crown':
      return 'crown';
    case 'star':
      return 'star';
    case 'leaf':
      return 'node_herb';
    case 'shield':
    default:
      return 'shield';
  }
}

function getGuildGlyphPixelIcon(symbol: string): PixelIconKey {
  if (symbol.includes('⚔')) return 'sword_cross';
  if (symbol.includes('💀') || symbol.includes('☠')) return 'biome_skull';
  if (symbol.includes('⛏')) return 'node_pickaxe';
  if (symbol.includes('📜')) return 'scroll';
  if (symbol.includes('🪙') || symbol.includes('💰')) return 'coin';
  if (symbol.includes('🛡')) return 'shield';
  if (symbol.includes('⚒')) return 'node_anvil';
  if (symbol.includes('🔥')) return 'node_fire';
  if (symbol.includes('🚩') || symbol.includes('⚑')) return 'flag';
  return 'star';
}

export type ModalId =
  | 'character'
  | 'inventory'
  | 'bank'
  | 'market'
  | 'talents'
  | 'jobs'
  | 'quests'
  | 'dialogue'
  | 'quest_complete'
  | 'forge'
  | 'spells'
  | 'skills'
  | 'slayer'
  | 'world_map'
  | 'pets'
  | 'cooking'
  | 'smithing'
  | 'herblore'
  | 'runecrafting'
  | 'skilling_vendor'
  | 'party'
  | 'guild'
  | 'friends'
  | 'inspect'
  | 'trade'
  | 'codex'
  | 'chat'
  | 'merchant'
  | 'settings';

export type QuestFilterMode = 'all' | QuestStatus;
export type AbilitiesTabMode = 'bars' | 'tree';
export type SkillsTabMode = 'skills' | 'collection' | 'diaries' | 'hiscores';
export type PetsTabMode = 'pets' | 'mounts';
export type BankFilterMode = 'all' | 'equipment' | 'material' | 'consumable' | 'scroll';
export type MarketTabMode = 'browse' | 'sell' | 'mailbox' | 'recent';

let paperDollPose: 'idle' | 'attack' = 'idle';
let paperDollFlip = false;
let guildCreateEmblem: GuildEmblem = 'shield';
let guildCreateColor = GUILD_COLORS[0].hex;

// Grand Exchange client-side tab/filter/form state
let marketTab: MarketTabMode = 'browse';
let marketCategoryFilter: MarketCategory | 'all' = 'all';
let marketSearchQuery = '';
let selectedSellItemId: string | null = null;
let selectedSellPrice = '';
let selectedSellQty = 1;

// Compact tap-to-inspect selection & anchored tooltip state across all menus
let inspectedEquipSlot: EquipSlot | null = null;
let inspectedTargetEquipSlot: EquipSlot | null = null;
let inspectedBagItemId: string | null = null;
let inspectedQuestPouchId: string | null = null;
let inspectedShopOfferId: string | null = null;
let inspectedSkillKey: SkillGuideKey | null = null;
let inspectedSkillGuideCategory = 'all';
let inspectedSpellEntryId: string | null = null;
let inspectedForgeScrollId: string | null = null;
let inspectedTreeNodeId: string | null = null;
let treeTierTab: JobTier | null = null;
let lastTreePlayerId: string | null = null;
let pendingFocusWorldMapTooltip = false;

// Flow A side-by-side Bank + Bag multi-select state
const selectedBagDepositIds = new Set<string>();
const selectedVaultWithdrawIds = new Set<string>();

export function clearBankMultiSelection(): void {
  selectedBagDepositIds.clear();
  selectedVaultWithdrawIds.clear();
  dismissEquipTooltip('bank');
  dismissEquipTooltip('inventory');
}

const SHORT_SLOT_TAGS: Record<EquipSlot, string> = {
  weapon: 'WPN',
  offhand: 'OFF',
  helm: 'HLM',
  armor: 'ARM',
  gloves: 'GLV',
  boots: 'BTS',
  cape: 'CPE',
  amulet: 'AML',
  ring: 'RNG'
};

export interface ModalContext {
  player: PlayerState;
  compactPhone: boolean;
  parties: PartyState[];
  guild: GuildState | null;
  guildDirectory: GuildSummary[];
  pendingPartyInvites: PendingPartyInvite[];
  pendingGuildInvites: PendingGuildInvite[];
  friends: FriendStatusEntry[];
  pendingTradeInvites: PendingTradeInvite[];
  activeTrade: TradeSessionState | null;
  inspectedPlayer: PlayerInspectSnapshot | null;
  market: MarketSnapshot | null;
  hiscores: HiscoresSnapshot | null;
  hiscoresCategory: HiscoreCategory;
  worldBoss: WorldBossStatus | null;
  miniEvent: MiniWorldEventStatus | null;
  chatPrefillText: string;
  nearbyPlayers: PublicPlayer[];
  serverNow: number;
  chatLog: ChatMessage[];
  selectedForgeItemId: string | null;
  selectedActionBarIdx: number;
  selectedActionSlotIdx: number;
  selectedQuestId: string | null;
  questsTab: 'quests' | 'bounties';
  questFilter: QuestFilterMode;
  questSearch: string;
  abilitiesTab: AbilitiesTabMode;
  activeJobInstructor: NpcState | null;
  skillsTab: SkillsTabMode;
  petsTab: PetsTabMode;
  bankFilter: BankFilterMode;
  isBankOpen: boolean;
  activeDialogue: NpcDialoguePayload | null;
  questCompleteEvent: QuestCompleteEvent | null;
  useSafeCharm: boolean;
  lastUpgradeResult: UpgradeResult | null;
  lastScrollResult: ScrollResult | null;
  cookingCampfireName: string;
  smithingAnvilName: string;
  herbloreCauldronName: string;
  runecraftingAltarName: string;
  showMinimap: boolean;
  minimapScale: number;
  soundEnabled: boolean;
  musicEnabled: boolean;
  musicVolume: number;
  currentTrackTitle: string;
  currentTrackVibe: string;
  zoomLabel: string;
  hudLayoutPref: 'auto' | 'compact' | 'desktop';
  showWeather: boolean;
  reducedScreenShake: boolean;
  damageTextScale: 'compact' | 'normal' | 'large';
  colorblindMode: boolean;
  leftHandedHud: boolean;
  showCombatMeter: boolean;
  actionBarNames: string[];
  characterSubTab: 'gear' | 'style';
  canAssignSlayerTask: boolean;
  getNpcSpriteUrl: (spriteKey: string) => string | null;
  getMonsterIconUrl: (spriteKey: string) => string;
  send: (msg: ClientMessage) => void;
  onSelectForgeItem: (itemId: string) => void;
  onSelectActionSlot: (barIdx: number, slotIdx: number) => void;
  onRenameActionBar: (barIdx: number, name: string) => void;
  onSelectQuest: (questId: string | null) => void;
  onSetQuestsTab: (tab: 'quests' | 'bounties') => void;
  onSetQuestFilter: (filter: QuestFilterMode) => void;
  onSetQuestSearch: (query: string) => void;
  onSetAbilitiesTab: (tab: AbilitiesTabMode) => void;
  onSetSkillsTab: (tab: SkillsTabMode) => void;
  onSetCharacterSubTab: (tab: 'gear' | 'style') => void;
  onSelectHiscoresCategory: (category: HiscoreCategory) => void;
  onSetPetsTab: (tab: PetsTabMode) => void;
  onSetBankFilter: (filter: BankFilterMode) => void;
  onQuestDialogueAction: (
    npcId: string,
    action: 'accept_quest' | 'advance_quest' | 'open_service' | 'tutorial_complete' | 'tutorial_skip' | 'close',
    questId?: string
  ) => void;
  onToggleSafeCharm: (checked: boolean) => void;
  onToggleMinimap: (enabled: boolean) => void;
  onToggleWeather: (enabled: boolean) => void;
  onToggleReducedShake: (enabled: boolean) => void;
  onChangeDamageTextScale: (scale: 'compact' | 'normal' | 'large') => void;
  onToggleColorblindMode: (enabled: boolean) => void;
  onToggleLeftHandedHud: (enabled: boolean) => void;
  onToggleCombatMeter: (enabled: boolean) => void;
  onChangeMinimapScale: (scale: number) => void;
  onToggleSound: (enabled: boolean) => void;
  onToggleMusic: (enabled: boolean) => void;
  onChangeMusicVolume: (volume: number) => void;
  onCycleZoom: () => void;
  onChangeHudLayout: (pref: 'auto' | 'compact' | 'desktop') => void;
  onStartWhisper: (targetName: string) => void;
  onClearChatPrefill: () => void;
  onOpenModal?: (modal: ModalId) => void;
  onClose: () => void;
}

function esc(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatStats(stats: StatBlock): string {
  const parts: string[] = [];
  if (stats.attack) parts.push(`ATK +${stats.attack}`);
  if (stats.magic) parts.push(`MAG +${stats.magic}`);
  if (stats.defense) parts.push(`DEF +${stats.defense}`);
  if (stats.maxHp) parts.push(`HP +${stats.maxHp}`);
  if (stats.maxMp) parts.push(`MP +${stats.maxMp}`);
  if (stats.critChance) parts.push(`CRIT +${stats.critChance}%`);
  if (stats.speed) parts.push(`SPD +${stats.speed}%`);
  return parts.join(' • ') || 'Utility item';
}

const SLOT_LABELS: Record<EquipSlot, string> = {
  helm: 'Helm',
  armor: 'Armor',
  gloves: 'Gloves',
  boots: 'Boots',
  weapon: 'Weapon',
  offhand: 'Offhand',
  cape: 'Cape',
  amulet: 'Amulet',
  ring: 'Ring'
};

const SLOT_PLACEHOLDER_ICONS: Record<EquipSlot, string> = {
  helm: 'iron_coif',
  armor: 'squire_hauberk',
  gloves: 'leather_bracers',
  boots: 'strider_boots',
  weapon: 'iron_runeblade',
  offhand: 'oak_buckler',
  cape: 'traveler_cloak',
  amulet: 'bronze_talisman',
  ring: 'signet_of_lutik'
};

const LEFT_EQUIP_SLOTS: EquipSlot[] = ['helm', 'armor', 'gloves', 'boots'];
const RIGHT_EQUIP_SLOTS: EquipSlot[] = ['weapon', 'offhand', 'cape', 'amulet', 'ring'];

function renderEquipCompareHtml(
  player: PlayerState,
  candidateStats: StatBlock | undefined,
  slot: EquipSlot | undefined,
  compact = false
): string {
  if (!slot || !candidateStats) return '';
  const equipped = player.equipment[slot];
  const deltas = computeEquipmentComparison(candidateStats, equipped);
  if (!equipped) {
    const chips = deltas
      .map((d) => `<span class="cmp-chip cmp-up">${esc(d.formatted)}</span>`)
      .join('');
    return `
      <div class="equip-compare-row${compact ? ' is-compact' : ''}">
        <span class="cmp-net-badge is-up">▲ Upgrade</span>
        <span class="compare-label">Empty ${SLOT_LABELS[slot]}:</span>
        ${chips || '<span class="cmp-chip cmp-up">New Slot</span>'}
      </div>`;
  }
  const eqName = `${equipped.name}${equipped.upgradeLevel > 0 ? ` +${equipped.upgradeLevel}` : ''}`;
  const upCount = deltas.filter((d) => d.delta > 0).length;
  const downCount = deltas.filter((d) => d.delta < 0).length;
  const netBadge =
    upCount > 0 && downCount === 0
      ? '<span class="cmp-net-badge is-up">▲ Upgrade</span>'
      : downCount > 0 && upCount === 0
        ? '<span class="cmp-net-badge is-down">▼ Lower</span>'
        : upCount > 0 && downCount > 0
          ? '<span class="cmp-net-badge is-mixed">≈ Tradeoff</span>'
          : '';
  const chips =
    deltas.length > 0
      ? deltas
          .map(
            (d) =>
              `<span class="cmp-chip ${d.delta > 0 ? 'cmp-up' : 'cmp-down'}">${esc(d.formatted)}</span>`
          )
          .join('')
      : '<span class="cmp-chip cmp-same">= Same Stats</span>';
  return `
    <div class="equip-compare-row${compact ? ' is-compact' : ''}">
      ${netBadge}
      <span class="compare-label">vs ${esc(eqName)}:</span>
      ${chips}
    </div>`;
}

let sellAllBagConfirmUntil = 0;
let sellAllBagResetTimer: number | null = null;

function clearSellAllConfirmTimer(): void {
  if (sellAllBagResetTimer !== null) {
    window.clearTimeout(sellAllBagResetTimer);
    sellAllBagResetTimer = null;
  }
}

function renderSellJunkBtnHtml(player: PlayerState, compact = false): string {
  const summary = getJunkSellSummary(player);
  const allSummary = getBagSellAllSummary(player);
  const isConfirmingAll = allSummary.count > 0 && Date.now() < sellAllBagConfirmUntil;
  const junkLabel = compact
    ? summary.count > 0
      ? `Sell Junk (${summary.totalGold}g)`
      : 'No Junk'
    : summary.count > 0
      ? `Sell Junk (${summary.count} • ${summary.totalGold}g)`
      : 'No Junk';
  const allLabel = isConfirmingAll
    ? `Confirm Sell All? (${allSummary.totalGold}g)`
    : compact
      ? allSummary.count > 0
        ? `Sell All (${allSummary.totalGold}g)`
        : 'Sell All'
      : allSummary.count > 0
        ? `Sell All (${allSummary.count} • ${allSummary.totalGold}g)`
        : 'Sell All';
  return `
    <div class="bag-sell-btns">
      <button type="button" id="btn-sort-bag" class="btn-secondary btn-xs sort-bag-btn" ${player.inventory.length <= 1 ? 'disabled' : ''} title="Sort Bag by category & class (your class gear first, then off-class gear grouped by class) and compact stacks">⇅ Sort</button>
      <button type="button" id="btn-sell-all-junk" class="btn-secondary btn-xs sell-junk-btn${summary.count > 0 ? ' has-junk' : ''}" ${summary.count === 0 ? 'disabled' : ''} title="Sells unlocked Common (+0, un-scrolled) gear only. Never touches Rare+, upgraded, or locked items.">${junkLabel}</button>
      <button type="button" id="btn-sell-all-bag" class="btn-secondary btn-xs sell-all-bag-btn${allSummary.count > 0 ? ' has-items' : ''}${isConfirmingAll ? ' is-confirming' : ''}" ${allSummary.count === 0 ? 'disabled' : ''} title="Sells ALL unlocked items in your Bag (gear, materials, potions, tools). Locked items are always kept safe.">${allLabel}</button>
    </div>`;
}

function renderSellAllSafetyBannerHtml(player: PlayerState): string {
  const allSummary = getBagSellAllSummary(player);
  const isConfirmingAll = allSummary.count > 0 && Date.now() < sellAllBagConfirmUntil;
  if (!isConfirmingAll) return '';
  const hasValuables =
    allSummary.toolCount > 0 || allSummary.rareOrHigherCount > 0 || allSummary.upgradedCount > 0;
  if (!hasValuables) return '';

  const parts: string[] = [];
  if (allSummary.toolCount > 0) {
    parts.push(`${allSummary.toolCount} skilling tool${allSummary.toolCount === 1 ? '' : 's'}`);
  }
  if (allSummary.rareOrHigherCount > 0) {
    parts.push(`${allSummary.rareOrHigherCount} Rare+ item${allSummary.rareOrHigherCount === 1 ? '' : 's'}`);
  }
  if (allSummary.upgradedCount > 0) {
    parts.push(`${allSummary.upgradedCount} upgraded/scrolled item${allSummary.upgradedCount === 1 ? '' : 's'}`);
  }
  const examples =
    allSummary.notableNames.length > 0 ? ` (${allSummary.notableNames.map((n) => esc(n)).join(', ')})` : '';
  return `
    <div class="sell-all-safety-banner" role="alert">
      <div class="sell-all-safety-text">
        <strong>${pixelIconHtml('warning', 'px-icon-xs')} Safety Check:</strong> Sell All includes ${parts.join(' &amp; ')}${examples}.
      </div>
      <div class="sell-all-safety-actions">
        <button type="button" id="btn-lock-valuables" class="btn-secondary btn-xs">${pixelIconHtml('lock', 'px-icon-xs')} Lock Tools &amp; Rare+</button>
        <button type="button" id="btn-confirm-sell-all-now" class="btn-danger btn-xs">Sell All (${allSummary.totalGold}g)</button>
        <button type="button" id="btn-cancel-sell-all" class="btn-secondary btn-xs">Cancel</button>
      </div>
    </div>`;
}

function bindBagSellButtons(container: HTMLElement, ctx: ModalContext, rerender: () => void): void {
  container.querySelector<HTMLButtonElement>('#btn-sort-bag')?.addEventListener('click', () => {
    sellAllBagConfirmUntil = 0;
    clearSellAllConfirmTimer();
    ctx.send({ type: 'sort_inventory' });
  });
  container.querySelector<HTMLButtonElement>('#btn-sell-all-junk')?.addEventListener('click', () => {
    sellAllBagConfirmUntil = 0;
    clearSellAllConfirmTimer();
    ctx.send({ type: 'sell_all_junk' });
  });
  container.querySelector<HTMLButtonElement>('#btn-lock-valuables')?.addEventListener('click', () => {
    sellAllBagConfirmUntil = 0;
    clearSellAllConfirmTimer();
    ctx.send({ type: 'lock_valuables' });
  });
  container.querySelector<HTMLButtonElement>('#btn-confirm-sell-all-now')?.addEventListener('click', () => {
    sellAllBagConfirmUntil = 0;
    clearSellAllConfirmTimer();
    ctx.send({ type: 'sell_all_bag' });
  });
  container.querySelector<HTMLButtonElement>('#btn-cancel-sell-all')?.addEventListener('click', () => {
    sellAllBagConfirmUntil = 0;
    clearSellAllConfirmTimer();
    rerender();
  });
  container.querySelector<HTMLButtonElement>('#btn-sell-all-bag')?.addEventListener('click', () => {
    const now = Date.now();
    if (now < sellAllBagConfirmUntil) {
      sellAllBagConfirmUntil = 0;
      clearSellAllConfirmTimer();
      ctx.send({ type: 'sell_all_bag' });
    } else {
      const allSummary = getBagSellAllSummary(ctx.player);
      const hasValuables =
        allSummary.toolCount > 0 || allSummary.rareOrHigherCount > 0 || allSummary.upgradedCount > 0;
      const confirmWindowMs = hasValuables ? 9000 : 4500;
      sellAllBagConfirmUntil = now + confirmWindowMs;
      clearSellAllConfirmTimer();
      sellAllBagResetTimer = window.setTimeout(() => {
        sellAllBagResetTimer = null;
        if (container.isConnected) {
          rerender();
        }
      }, confirmWindowMs + 60);
      rerender();
    }
  });
}

interface ItemClassBadgeMeta {
  classId: ClassId | null;
  label: string;
  short: string;
  cssMod: 'is-knight' | 'is-wizard' | 'is-ranger' | 'is-all';
  title: string;
}

function getItemClassBadgeMeta(
  itemOrTemplateId:
    | string
    | Pick<ItemInstance, 'templateId' | 'classRestriction'>
    | Pick<ItemTemplate, 'id' | 'classRestriction'>
): ItemClassBadgeMeta {
  let clsId: ClassId | undefined;
  if (typeof itemOrTemplateId === 'string') {
    clsId = ITEM_TEMPLATES[itemOrTemplateId]?.classRestriction;
  } else if ('templateId' in itemOrTemplateId) {
    clsId = itemOrTemplateId.classRestriction ?? ITEM_TEMPLATES[itemOrTemplateId.templateId]?.classRestriction;
  } else {
    clsId = itemOrTemplateId.classRestriction;
  }
  if (clsId === 'knight') {
    return { classId: 'knight', label: 'Knight', short: 'KN', cssMod: 'is-knight', title: 'Class: Knight only' };
  }
  if (clsId === 'wizard') {
    return { classId: 'wizard', label: 'Wizard', short: 'WZ', cssMod: 'is-wizard', title: 'Class: Wizard only' };
  }
  if (clsId === 'ranger') {
    return { classId: 'ranger', label: 'Bowman', short: 'BW', cssMod: 'is-ranger', title: 'Class: Bowman only' };
  }
  return { classId: null, label: 'All Classes', short: 'ALL', cssMod: 'is-all', title: 'Class: Usable by all classes' };
}

function renderItemClassBadge(
  itemOrTemplateId:
    | string
    | Pick<ItemInstance, 'templateId' | 'kind' | 'slot' | 'classRestriction' | 'requiredJobTier' | 'minLevel' | 'reqStats'>
    | Pick<ItemTemplate, 'id' | 'kind' | 'slot' | 'classRestriction' | 'requiredJobTier' | 'minLevel' | 'reqStats' | 'toolKind' | 'reqSkillLevel'>,
  viewer?: ClassId | Pick<PlayerState, 'classId' | 'level' | 'jobTier' | 'subClass' | 'baseStats' | 'skills'>,
  opts: { mini?: boolean } = {}
): string {
  const viewerClassId = typeof viewer === 'string' ? viewer : viewer?.classId;
  const viewerPlayer = typeof viewer === 'object' && viewer ? viewer : undefined;
  const meta = getItemClassBadgeMeta(itemOrTemplateId);
  const isOther = Boolean(viewerClassId && meta.classId && meta.classId !== viewerClassId);
  const title =
    isOther && viewerClassId
      ? `${meta.label} only (your hero is ${CLASS_DEFS[viewerClassId]?.name ?? viewerClassId})`
      : meta.title;
  const text = opts.mini ? meta.short : meta.label;
  const classPill = `<span class="item-class-pill ${meta.cssMod}${isOther ? ' is-other-class' : ''}${opts.mini ? ' is-mini' : ''}" data-item-class="${meta.classId ?? 'all'}" title="${esc(title)}">${esc(text)}</span>`;

  const tpl =
    typeof itemOrTemplateId === 'string'
      ? ITEM_TEMPLATES[itemOrTemplateId]
      : 'templateId' in itemOrTemplateId
        ? ITEM_TEMPLATES[itemOrTemplateId.templateId]
        : ITEM_TEMPLATES[itemOrTemplateId.id];
  const templateId =
    typeof itemOrTemplateId === 'string'
      ? itemOrTemplateId
      : 'templateId' in itemOrTemplateId
        ? itemOrTemplateId.templateId
        : itemOrTemplateId.id;
  const kind = typeof itemOrTemplateId === 'string' ? tpl?.kind : (itemOrTemplateId.kind ?? tpl?.kind);
  const slot = typeof itemOrTemplateId === 'string' ? tpl?.slot : (itemOrTemplateId.slot ?? tpl?.slot);

  if (!slot || (kind !== 'equipment' && kind !== 'tool')) {
    return classPill;
  }

  const rawReqTier =
    typeof itemOrTemplateId === 'string' ? tpl?.requiredJobTier : (itemOrTemplateId.requiredJobTier ?? tpl?.requiredJobTier);
  const reqJobTier = getItemRequiredJobTier({
    templateId,
    kind,
    slot,
    classRestriction: meta.classId ?? undefined,
    requiredJobTier: rawReqTier
  });
  const minLevel = Math.max(
    1,
    typeof itemOrTemplateId === 'string' ? (tpl?.minLevel ?? 1) : (itemOrTemplateId.minLevel ?? tpl?.minLevel ?? 1)
  );

  if (kind === 'tool') {
    const toolKind = tpl?.toolKind;
    const skillKey = toolKind ? TOOL_SKILL_MAP[toolKind] : null;
    const reqSkillLvl = Math.max(1, tpl?.reqSkillLevel ?? 1);
    const skillLabel = skillKey ? skillKey[0].toUpperCase() + skillKey.slice(1) : 'Skill';
    const haveSkillLvl = viewerPlayer && skillKey ? (viewerPlayer.skills[skillKey]?.level ?? 1) : null;
    const skillUnmet = haveSkillLvl !== null && haveSkillLvl < reqSkillLvl;
    const skillStateCls = skillUnmet ? ' is-req-unmet' : haveSkillLvl !== null ? ' is-req-met' : '';
    if (opts.mini) {
      return `${classPill}<span class="item-req-pill is-lvl is-mini${skillStateCls}" title="${esc(`${skillLabel} Lv.${reqSkillLvl} required`)}">Lv.${reqSkillLvl}</span>`;
    }
    const jobPill = `<span class="item-req-pill is-job is-job-0" title="Job: Any job can equip skilling tools">Any Job</span>`;
    const lvlPill = `<span class="item-req-pill is-lvl${skillStateCls}" title="${esc(
      skillUnmet
        ? `Requires ${skillLabel} Lv.${reqSkillLvl} (you are Lv.${haveSkillLvl})`
        : `Requires ${skillLabel} Lv.${reqSkillLvl}`
    )}">${esc(`${skillLabel} Lv.${reqSkillLvl}`)}</span>`;
    return `${classPill}${jobPill}${lvlPill}`;
  }

  const playerJobTier = viewerPlayer ? getPlayerJobTier(viewerPlayer) : null;
  const jobUnmet = playerJobTier !== null && playerJobTier < reqJobTier;
  const levelUnmet = viewerPlayer !== undefined && viewerPlayer.level < minLevel;
  const jobStateCls = jobUnmet ? ' is-req-unmet' : '';
  const levelStateCls = levelUnmet ? ' is-req-unmet' : viewerPlayer ? ' is-req-met' : '';

  if (opts.mini) {
    const miniJob =
      reqJobTier > 0
        ? `<span class="item-req-pill is-job is-job-${reqJobTier} is-mini${jobStateCls}" title="${reqJobTier === 1 ? '1st Job required' : '2nd Job required'}">${reqJobTier === 1 ? '1st' : '2nd'}</span>`
        : '';
    const miniLvl = `<span class="item-req-pill is-lvl is-mini${levelStateCls}" title="Character Level ${minLevel} required">Lv.${minLevel}</span>`;
    return `${classPill}${miniJob}${miniLvl}`;
  }

  const jobLabel = reqJobTier === 2 ? '2nd Job' : reqJobTier === 1 ? '1st Job' : 'Beginner+';
  const jobTitle =
    reqJobTier === 2
      ? `Requires 2nd Job (Lv.${SUBCLASS_UNLOCK_LEVEL}+)`
      : reqJobTier === 1
        ? `Requires 1st Job (${meta.classId ? meta.label : 'Class'}, Lv.${FIRST_JOB_UNLOCK_LEVEL}+)`
        : 'Usable by Beginner (Lv.1+) and higher jobs';
  const lvlTitle = levelUnmet
    ? `Requires Character Level ${minLevel} (you are Level ${viewerPlayer?.level ?? 1})`
    : `Requires Character Level ${minLevel}`;

  const jobPill = `<span class="item-req-pill is-job is-job-${reqJobTier}${jobStateCls}" title="${esc(jobTitle)}">${jobLabel}</span>`;
  const lvlPill = `<span class="item-req-pill is-lvl${levelStateCls}" title="${esc(lvlTitle)}">Lv.${minLevel}</span>`;
  return `${classPill}${jobPill}${lvlPill}`;
}

export function dismissEquipErrorPopup(): void {
  document.getElementById('equip-error-popup')?.remove();
}

export function showEquipErrorPopup(
  item: Pick<ItemInstance, 'templateId' | 'name' | 'rarity' | 'upgradeLevel'> | null,
  reasons: string[]
): void {
  dismissEquipErrorPopup();
  const cleanReasons = reasons.filter((r) => r.trim().length > 0);
  if (cleanReasons.length === 0) return;

  const overlay = document.createElement('div');
  overlay.id = 'equip-error-popup';
  overlay.className = 'equip-error-overlay';
  overlay.setAttribute('role', 'alertdialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Cannot Equip Item');

  const rarityColor = item ? RARITY_TABLE[item.rarity].color : '#fca5a5';
  const upg = item && item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : '';
  const itemRow = item
    ? `
      <div class="equip-error-item-row">
        ${renderItemIconTile(item.templateId, item.rarity, { upgradeLevel: item.upgradeLevel, compact: true })}
        <div class="equip-error-item-meta">
          <strong style="color:${rarityColor}">${esc(item.name)}${upg}</strong>
          <span>Equip requirements not met</span>
        </div>
      </div>`
    : '';

  overlay.innerHTML = `
    <div class="equip-error-dialog">
      <div class="equip-error-head">
        <span class="equip-error-badge" aria-hidden="true">!</span>
        <strong>Cannot Equip</strong>
        <button type="button" class="equip-tooltip-close" data-close-equip-err="1" aria-label="Close">✕</button>
      </div>
      ${itemRow}
      <ul class="equip-error-reasons">
        ${cleanReasons.map((reason) => `<li>${esc(reason)}</li>`).join('')}
      </ul>
      <div class="equip-error-actions">
        <button type="button" class="btn-primary btn-xs" data-close-equip-err="1">Got It</button>
      </div>
    </div>
  `;

  const close = () => {
    window.removeEventListener('keydown', onKey);
    overlay.remove();
  };
  const onKey = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape' || ev.key === 'Enter') {
      ev.preventDefault();
      close();
    }
  };
  overlay.addEventListener('click', (ev) => {
    if (ev.target === overlay) close();
  });
  overlay.querySelectorAll<HTMLButtonElement>('[data-close-equip-err]').forEach((btn) => {
    btn.addEventListener('click', close);
  });
  window.addEventListener('keydown', onKey);
  document.body.appendChild(overlay);
}

function renderItemClassCornerPip(
  itemOrTemplateId:
    | string
    | Pick<ItemInstance, 'templateId' | 'classRestriction'>
    | Pick<ItemTemplate, 'id' | 'classRestriction'>,
  viewerClassId?: ClassId,
  extraCls = ''
): string {
  const meta = getItemClassBadgeMeta(itemOrTemplateId);
  if (!meta.classId) return '';
  const isOther = Boolean(viewerClassId && meta.classId !== viewerClassId);
  return `<span class="item-tile-cls-pip ${meta.cssMod}${isOther ? ' is-other-class' : ''}${extraCls ? ` ${extraCls}` : ''}" aria-hidden="true">${meta.short}</span>`;
}

function renderItemIconTile(
  templateId: string,
  rarity: Rarity,
  opts: { upgradeLevel?: number; quantity?: number; compact?: boolean; viewerClassId?: ClassId } = {}
): string {
  const color = RARITY_TABLE[rarity].color;
  const src = getItemSpriteDataUrl(templateId);
  const upg = opts.upgradeLevel && opts.upgradeLevel > 0 ? `<span class="item-icon-upg">+${opts.upgradeLevel}</span>` : '';
  const qty = opts.quantity && opts.quantity > 1 ? `<span class="item-icon-qty">×${opts.quantity}</span>` : '';
  const clsPip = renderItemClassCornerPip(templateId, opts.viewerClassId);
  return `
    <div class="item-icon-tile${opts.compact ? ' item-icon-tile-sm' : ''}" style="border-color:${color}88; box-shadow: inset 0 0 12px ${color}24;">
      <img src="${src}" alt="" class="item-sprite-img" draggable="false" />
      ${clsPip}
      ${upg}
      ${qty}
    </div>`;
}

function drawPaperDoll(canvas: HTMLCanvasElement, player: PlayerState): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Warm stone pedestal shadow & rarity/upgrade aura behind the hero
  const weaponUpg = player.equipment.weapon?.upgradeLevel ?? 0;
  const auraColor =
    weaponUpg >= 8
      ? 'rgba(255, 213, 79, 0.34)'
      : weaponUpg >= 5
        ? 'rgba(111, 214, 255, 0.28)'
        : 'rgba(229, 190, 106, 0.16)';
  const aura = ctx.createRadialGradient(w * 0.5, h * 0.48, 8, w * 0.5, h * 0.48, w * 0.46);
  aura.addColorStop(0, auraColor);
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, w, h);

  // Carved stone pedestal ellipse beneath boots
  ctx.fillStyle = 'rgba(0, 0, 0, 0.46)';
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.87, w * 0.31, h * 0.085, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201, 157, 75, 0.38)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.86, w * 0.29, h * 0.075, 0, 0, Math.PI * 2);
  ctx.stroke();

  const equipped = equipmentMapToAppearance(player.equipment);
  const sprite = getCharacterSprite(player.classId, paperDollPose, equipped, player.cosmetics);
  const drawSize = Math.round(w * 0.78);
  const dx = Math.round((w - drawSize) / 2);
  const dy = Math.round(h * 0.86 - drawSize + 4);

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (paperDollFlip) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(sprite, dx, dy, drawSize, drawSize);
  ctx.restore();
}

export function getModalTitle(modal: ModalId): string {
  switch (modal) {
    case 'character':
      return 'Character & Worn Equipment';
    case 'inventory':
      return 'Backpack & Quick Slots';
    case 'bank':
      return 'Valenhold Royal Bank';
    case 'market':
      return 'Valenhold Grand Exchange';
    case 'talents':
      return 'Character Stats';
    case 'jobs':
      return 'Job Instructor — Job Paths';
    case 'quests':
      return 'Quest List & Journal';
    case 'dialogue':
      return 'Conversation';
    case 'quest_complete':
      return 'Quest Complete!';
    case 'forge':
      return "Orin's Starlight Forge (+10 & Scrolls)";
    case 'spells':
      return 'Abilities';
    case 'skills':
      return 'Skills, Collection, Diaries & Hiscores';
    case 'slayer':
      return 'Slayer Contracts & Rewards';
    case 'world_map':
      return 'Realm Atlas & Fast Travel';
    case 'pets':
      return 'Valenhold Pet Sanctuary';
    case 'cooking':
      return 'Campfire Cooking';
    case 'smithing':
      return 'Furnace & Anvil Smithing';
    case 'herblore':
      return 'Herblore Alchemy Cauldron';
    case 'runecrafting':
      return 'Runic Altar Attunement';
    case 'skilling_vendor':
      return 'Gathering Tools Outfitter';
    case 'party':
      return 'Parties, Rifts & Dungeon PQs';
    case 'guild':
      return 'Guild Hall & Perks';
    case 'friends':
      return 'Friends & Nearby Heroes';
    case 'inspect':
      return 'Inspect Hero';
    case 'trade':
      return 'Safe Player Trade';
    case 'codex':
      return 'Grand Library — Bestiary & Drops';
    case 'chat':
      return 'Realm Chat & Emotes';
    case 'merchant':
      return 'Quartermaster Shop';
    case 'settings':
      return 'Game Settings';
  }
}

export function renderModalContent(container: HTMLElement, modal: ModalId, ctx: ModalContext): void {
  switch (modal) {
    case 'character':
      renderCharacter(container, ctx);
      break;
    case 'inventory':
      renderBag(container, ctx);
      break;
    case 'bank':
      renderBank(container, ctx);
      break;
    case 'market':
      renderMarket(container, ctx);
      break;
    case 'talents':
      renderTalents(container, ctx);
      break;
    case 'jobs':
      renderJobInstructor(container, ctx);
      break;
    case 'quests':
      renderQuests(container, ctx);
      break;
    case 'dialogue':
      renderDialogue(container, ctx);
      break;
    case 'quest_complete':
      renderQuestComplete(container, ctx);
      break;
    case 'forge':
      renderForge(container, ctx);
      break;
    case 'spells':
      renderSpells(container, ctx);
      break;
    case 'skills':
      renderSkills(container, ctx);
      break;
    case 'slayer':
      renderSlayer(container, ctx);
      break;
    case 'world_map':
      renderWorldMap(container, ctx);
      break;
    case 'pets':
      renderPets(container, ctx);
      break;
    case 'cooking':
      renderCooking(container, ctx);
      break;
    case 'smithing':
      renderSmithing(container, ctx);
      break;
    case 'herblore':
      renderHerblore(container, ctx);
      break;
    case 'runecrafting':
      renderRunecrafting(container, ctx);
      break;
    case 'skilling_vendor':
      renderSkillingVendor(container, ctx);
      break;
    case 'party':
      renderPartyAndPq(container, ctx);
      break;
    case 'guild':
      renderGuild(container, ctx);
      break;
    case 'friends':
      renderFriends(container, ctx);
      break;
    case 'inspect':
      renderInspect(container, ctx);
      break;
    case 'trade':
      renderTrade(container, ctx);
      break;
    case 'codex':
      renderCodex(container, ctx);
      break;
    case 'chat':
      renderChat(container, ctx);
      break;
    case 'merchant':
      renderMerchant(container, ctx);
      break;
    case 'settings':
      renderSettings(container, ctx);
      break;
  }
}

function getItemScrollBadge(item: ItemInstance): string {
  if (item.kind !== 'equipment') return '';
  const tpl = ITEM_TEMPLATES[item.templateId];
  const slotsLeft =
    typeof item.scrollSlotsRemaining === 'number'
      ? item.scrollSlotsRemaining
      : tpl
        ? getDefaultScrollSlots(tpl)
        : 5;
  const passed = item.scrollSuccesses ?? 0;
  return `<span class="scroll-slot-pill">Slots: ${slotsLeft}${passed > 0 ? ` • +${passed} Scrolled` : ''}</span>`;
}

function renderLegendaryAspectCallout(item: ItemInstance, compact = false): string {
  if (!item.legendaryAspect) return '';
  const aspect = LEGENDARY_ASPECTS[item.legendaryAspect];
  if (!aspect) return '';
  if (compact) {
    return `<div class="aspect-callout aspect-callout-sm" title="${esc(aspect.description)}"><strong>★ ${esc(aspect.name)}</strong></div>`;
  }
  return `
    <div class="aspect-callout">
      <strong>★ ${esc(aspect.name)}</strong>
      <span>${esc(aspect.description)}</span>
    </div>`;
}

function renderEquipSlotCard(player: PlayerState, slot: EquipSlot): string {
  const item = player.equipment[slot];
  if (!item) {
    const ghostSrc = getItemSpriteDataUrl(SLOT_PLACEHOLDER_ICONS[slot]);
    return `
      <div class="equip-slot-card equip-slot-empty" data-slot="${slot}">
        <div class="item-icon-tile item-icon-tile-sm item-icon-ghost">
          <img src="${ghostSrc}" alt="" class="item-sprite-img" draggable="false" />
        </div>
        <div class="equip-slot-body">
          <div class="equip-slot-head">
            <span class="equip-slot-tag">${SLOT_LABELS[slot]}</span>
            <span class="item-rarity-pill">Empty</span>
          </div>
          <div class="item-stats-line" style="color:var(--ink-muted)">No ${SLOT_LABELS[slot].toLowerCase()} equipped</div>
        </div>
      </div>`;
  }
  const r = RARITY_TABLE[item.rarity];
  const eff = getEffectiveItemStats(item);
  const sid = item.setId ?? ITEM_TEMPLATES[item.templateId]?.setId;
  const setTag = sid ? `<span class="set-tag-pill" style="color:${SET_BONUS_DEFS[sid].color}">${esc(SET_BONUS_DEFS[sid].name)}</span>` : '';
  return `
    <div class="equip-slot-card" data-slot="${slot}" style="border-color: ${r.color}66">
      ${renderItemIconTile(item.templateId, item.rarity, { upgradeLevel: item.upgradeLevel, compact: true, viewerClassId: player.classId })}
      <div class="equip-slot-body">
        <div class="equip-slot-head">
          <span class="item-name" style="color: ${r.color}">${esc(item.name)}${item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}</span>
          <span class="equip-slot-tag">${SLOT_LABELS[slot]}</span>
        </div>
        <div class="item-stats-line">${item.kind === 'tool' ? esc(item.description) : formatStats(eff)}</div>
        ${renderLegendaryAspectCallout(item, true)}
        <div class="item-meta-pills">${renderItemClassBadge(item, player)}${getItemScrollBadge(item)}${setTag}</div>
        <div class="item-actions">
          <button type="button" class="btn-secondary btn-xs" data-unequip="${slot}">Unequip</button>
        </div>
      </div>
    </div>`;
}

let activeEquipTooltipEl: HTMLDivElement | null = null;
let activeEquipTooltipOwner: ModalId | null = null;
let activeEquipTooltipKey: string | null = null;
let equipTooltipGlobalBound = false;

export function isEquipTooltipOpen(): boolean {
  return Boolean(activeEquipTooltipEl && activeEquipTooltipEl.isConnected);
}

export function dismissEquipTooltip(owner?: ModalId): void {
  if (owner && activeEquipTooltipOwner && activeEquipTooltipOwner !== owner) {
    return;
  }
  const clearedOwner = owner ?? activeEquipTooltipOwner;
  if (activeEquipTooltipEl) {
    activeEquipTooltipEl.remove();
    activeEquipTooltipEl = null;
  }
  if (!owner || owner === 'character') inspectedEquipSlot = null;
  if (!owner || owner === 'inspect') inspectedTargetEquipSlot = null;
  if (!owner || owner === 'inventory') {
    inspectedBagItemId = null;
    inspectedQuestPouchId = null;
  }
  if (!owner || owner === 'spells') inspectedSpellEntryId = null;
  if (!owner || owner === 'skills') inspectedSkillKey = null;
  if (!owner || owner === 'forge') inspectedForgeScrollId = null;
  if (!owner || owner === 'merchant' || owner === 'skilling_vendor') inspectedShopOfferId = null;
  if (!owner || owner === 'codex') selectedBestiaryId = null;
  if (!owner || owner === 'world_map') {
    selectedWorldMapZoneId = null;
    pendingFocusWorldMapTooltip = false;
  }
  if (!owner || owner === 'market') selectedSellItemId = null;
  if (!owner || owner === 'talents') inspectedTreeNodeId = null;

  activeEquipTooltipOwner = null;
  activeEquipTooltipKey = null;

  const selQuery =
    clearedOwner && clearedOwner !== 'character' && clearedOwner !== 'inspect'
      ? `[data-tt-owner="${clearedOwner}"].is-selected`
      : '.equip-icon-btn.is-selected, .compact-slot-tile.is-selected, [data-tt-anchor].is-selected';
  document.querySelectorAll<HTMLElement>(selQuery).forEach((el) => {
    el.classList.remove('is-selected');
    const baseBorder = el.dataset.baseBorderColor;
    if (baseBorder) {
      el.style.borderColor = baseBorder;
    } else if (el.classList.contains('equip-icon-btn') || el.classList.contains('compact-slot-tile')) {
      el.style.removeProperty('border-color');
    }
  });
}

function ensureEquipTooltipGlobalListeners(): void {
  if (equipTooltipGlobalBound) return;
  equipTooltipGlobalBound = true;
  document.addEventListener('pointerdown', (ev) => {
    if (!activeEquipTooltipEl) return;
    const target = ev.target as HTMLElement | null;
    if (target?.closest('#equip-stat-tooltip')) return;
    if (target?.closest('[data-inspect-slot], [data-inspect-target-slot], [data-tt-anchor]')) return;
    dismissEquipTooltip();
  });
  window.addEventListener('resize', () => dismissEquipTooltip());
}

function positionEquipTooltip(
  tooltipEl: HTMLElement,
  anchorEl: HTMLElement,
  preferredSide: 'right' | 'left' | 'vertical'
): void {
  const rect = anchorEl.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const pad = 8;
  const gap = 8;
  const ownerWin = anchorEl.closest<HTMLElement>('.rpg-window');

  // Collect protected top navigation bars inside the owner window so tooltips never block tab switching
  let protectedBottom = pad;
  if (ownerWin) {
    const protectedEls = ownerWin.querySelectorAll<HTMLElement>(
      '.rpg-window-titlebar, .talents-tabs, .ability-tree-tier-tabs'
    );
    protectedEls.forEach((pEl) => {
      const pr = pEl.getBoundingClientRect();
      if (pr.width > 0 && pr.height > 0 && pr.bottom > protectedBottom && pr.bottom < vh * 0.68) {
        protectedBottom = Math.max(protectedBottom, pr.bottom + 4);
      }
    });
  }

  const maxH = Math.max(160, vh - pad * 2);
  tooltipEl.style.maxHeight = `${maxH}px`;
  tooltipEl.classList.toggle('is-scrollable', tooltipEl.scrollHeight > maxH + 2);
  const tw = tooltipEl.offsetWidth;
  const th = tooltipEl.offsetHeight;

  tooltipEl.classList.remove('arrow-left', 'arrow-right', 'arrow-top', 'arrow-bottom');

  const canRight = rect.right + gap + tw <= vw - pad;
  const canLeft = rect.left - gap - tw >= pad;

  // On compact landscape screens, if right-side overlaps protected tabs inside the same window
  // while left-side sits cleanly outside or away from the tabs, prefer left!
  const ownerRect = ownerWin?.getBoundingClientRect() ?? null;
  let chosenMode: 'right' | 'left' | 'vertical' = preferredSide;
  if (preferredSide === 'right') {
    const rightInsideWin = ownerRect ? rect.right + gap < ownerRect.right - 8 : false;
    const leftOutsideWin = ownerRect ? rect.left - gap - tw <= ownerRect.left + 8 : false;
    const wouldOverlapProtected = protectedBottom > pad + 20 && rect.top - 4 < protectedBottom;
    if (canLeft && wouldOverlapProtected && rightInsideWin && leftOutsideWin) {
      chosenMode = 'left';
    } else {
      chosenMode = canRight ? 'right' : canLeft ? 'left' : 'vertical';
    }
  } else if (preferredSide === 'left') {
    chosenMode = canLeft ? 'left' : canRight ? 'right' : 'vertical';
  }

  let left = pad;
  let top = pad;

  if (chosenMode === 'right' || chosenMode === 'left') {
    left = chosenMode === 'right' ? rect.right + gap : rect.left - gap - tw;
    left = Math.max(pad, Math.min(vw - tw - pad, left));
    const overlapsOwnerHoriz =
      ownerRect ? left < ownerRect.right - 4 && left + tw > ownerRect.left + 4 : false;
    const safeMinTop =
      overlapsOwnerHoriz && vh - th - pad >= protectedBottom ? protectedBottom : pad;
    top = Math.max(safeMinTop, Math.min(vh - th - pad, rect.top - 4));
    const arrowY = Math.max(14, Math.min(th - 14, rect.top + rect.height / 2 - top));
    tooltipEl.classList.add(chosenMode === 'right' ? 'arrow-left' : 'arrow-right');
    tooltipEl.style.setProperty('--arrow-pos', `${Math.round(arrowY)}px`);
  } else {
    const canBelow = rect.bottom + gap + th <= vh - pad;
    const canAbove = rect.top - gap - th >= protectedBottom;
    const placeBelow = canBelow || !canAbove;
    top = placeBelow ? rect.bottom + gap : rect.top - gap - th;
    const safeMinTop = vh - th - pad >= protectedBottom ? protectedBottom : pad;
    top = Math.max(safeMinTop, Math.min(vh - th - pad, top));
    left = Math.max(pad, Math.min(vw - tw - pad, rect.left + rect.width / 2 - tw / 2));
    const arrowX = Math.max(14, Math.min(tw - 14, rect.left + rect.width / 2 - left));
    tooltipEl.classList.add(placeBelow ? 'arrow-top' : 'arrow-bottom');
    tooltipEl.style.setProperty('--arrow-pos', `${Math.round(arrowX)}px`);
  }

  tooltipEl.style.left = `${Math.round(left)}px`;
  tooltipEl.style.top = `${Math.round(top)}px`;
}

function mountAnchoredTooltip(opts: {
  owner: ModalId;
  key: string;
  anchorEl: HTMLElement;
  html: string;
  borderColor: string;
  preferredSide?: 'right' | 'left' | 'vertical';
  wide?: boolean;
  ariaLabel?: string;
  highlightAnchor?: boolean;
  bindEvents?: (tooltipEl: HTMLDivElement) => void;
}): void {
  ensureEquipTooltipGlobalListeners();

  // Clear highlight on any previously selected anchor for this owner or previous tooltip owner
  const clearOwners = new Set<ModalId>([opts.owner]);
  if (activeEquipTooltipOwner) clearOwners.add(activeEquipTooltipOwner);
  clearOwners.forEach((own) => {
    document.querySelectorAll<HTMLElement>(`[data-tt-owner="${own}"].is-selected`).forEach((other) => {
      other.classList.remove('is-selected');
      if (other.dataset.baseBorderColor) {
        other.style.borderColor = other.dataset.baseBorderColor;
      }
    });
  });

  if (activeEquipTooltipEl) {
    activeEquipTooltipEl.remove();
    activeEquipTooltipEl = null;
  }

  if (opts.highlightAnchor !== false) {
    opts.anchorEl.classList.add('is-selected');
  }

  const host = document.getElementById('window-layer') ?? document.body;
  const el = document.createElement('div');
  el.id = 'equip-stat-tooltip';
  el.className = `equip-stat-tooltip${opts.wide ? ' is-wide' : ''}`;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', opts.ariaLabel ?? 'Details');
  el.dataset.tooltipOwner = opts.owner;
  el.style.borderColor = opts.borderColor;
  el.innerHTML = opts.html;

  const ownerWindow = opts.anchorEl.closest<HTMLElement>('.rpg-window');
  const allWinZ = Array.from(document.querySelectorAll<HTMLElement>('.rpg-window')).reduce(
    (max, w) => Math.max(max, parseInt(w.style.zIndex || '50', 10) || 50),
    50
  );
  const ownerZ = ownerWindow ? parseInt(ownerWindow.style.zIndex || '50', 10) || 50 : 50;
  el.style.zIndex = String(Math.max(allWinZ, ownerZ) + 25);

  el.style.visibility = 'hidden';
  el.style.left = '8px';
  el.style.top = '8px';
  host.appendChild(el);

  positionEquipTooltip(el, opts.anchorEl, opts.preferredSide ?? 'right');
  el.style.visibility = 'visible';

  opts.bindEvents?.(el);
  activeEquipTooltipEl = el;
  activeEquipTooltipOwner = opts.owner;
  activeEquipTooltipKey = opts.key;
}

function mountEquipTooltip(
  owner: 'character' | 'inspect',
  anchorEl: HTMLElement,
  html: string,
  borderColor: string,
  preferredSide: 'right' | 'left' | 'vertical',
  bindEvents: (tooltipEl: HTMLDivElement) => void
): void {
  mountAnchoredTooltip({
    owner,
    key: `${owner}:${anchorEl.dataset.inspectSlot ?? anchorEl.dataset.inspectTargetSlot ?? ''}`,
    anchorEl,
    html,
    borderColor,
    preferredSide,
    ariaLabel: 'Equipment Stats',
    highlightAnchor: false,
    bindEvents
  });
}

function bindEquipTooltipScrollDismiss(container: HTMLElement, owner: ModalId): void {
  const scroller = container.closest<HTMLElement>('.rpg-window-scroll') ?? container;
  if (scroller.dataset.equipScrollBound === owner) return;
  scroller.dataset.equipScrollBound = owner;
  scroller.addEventListener(
    'scroll',
    () => {
      if (activeEquipTooltipOwner === owner) {
        dismissEquipTooltip(owner);
      }
    },
    { passive: true }
  );
}

function renderCompactEquipSlotBtn(player: PlayerState, slot: EquipSlot, isSelected: boolean): string {
  const item = player.equipment[slot];
  if (!item) {
    const ghostSrc = getItemSpriteDataUrl(SLOT_PLACEHOLDER_ICONS[slot]);
    return `
      <button
        type="button"
        class="equip-icon-btn is-empty${isSelected ? ' is-selected' : ''}"
        data-inspect-slot="${slot}"
        title="${SLOT_LABELS[slot]} (Empty)"
        aria-label="${SLOT_LABELS[slot]} Empty"
      >
        <img src="${ghostSrc}" alt="" class="item-sprite-img equip-icon-ghost" draggable="false" />
        <span class="equip-icon-tag">${SHORT_SLOT_TAGS[slot]}</span>
      </button>`;
  }
  const r = RARITY_TABLE[item.rarity];
  const clsMeta = getItemClassBadgeMeta(item);
  return `
    <button
      type="button"
      class="equip-icon-btn${isSelected ? ' is-selected' : ''}"
      data-inspect-slot="${slot}"
      data-base-border-color="${r.color}"
      style="border-color: ${isSelected ? '#ffe07d' : r.color};"
      title="${esc(item.name)}${item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''} • ${esc(clsMeta.label)}"
      aria-label="${esc(item.name)} (${esc(clsMeta.label)})"
    >
      <img src="${getItemSpriteDataUrl(item.templateId)}" alt="" class="item-sprite-img" draggable="false" />
      ${renderItemClassCornerPip(item, player.classId)}
      ${item.upgradeLevel > 0 ? `<span class="compact-tile-upg">+${item.upgradeLevel}</span>` : ''}
    </button>`;
}

function buildCharacterEquipTooltipHtml(player: PlayerState, slot: EquipSlot): { html: string; borderColor: string } {
  const item = player.equipment[slot];
  if (!item) {
    return {
      borderColor: '#7a6852',
      html: `
        <div class="equip-tip-head">
          <strong class="equip-tip-title" style="color:var(--ink-muted)">${SLOT_LABELS[slot]} — Empty</strong>
          <button type="button" class="compact-inspector-close" data-close-equip-inspect="1" aria-label="Close">✕</button>
        </div>
        <div class="equip-tip-stats" style="color:var(--ink-muted)">No ${SLOT_LABELS[slot].toLowerCase()} equipped.</div>
        <div class="equip-tip-actions">
          <button type="button" class="btn-secondary btn-xs" data-open-bag-from-char="1">Open Bag</button>
        </div>`
    };
  }
  const r = RARITY_TABLE[item.rarity];
  const eff = getEffectiveItemStats(item);
  const sid = item.setId ?? ITEM_TEMPLATES[item.templateId]?.setId;
  const setTag = sid
    ? `<span class="set-tag-pill" style="color:${SET_BONUS_DEFS[sid].color}">${esc(SET_BONUS_DEFS[sid].name)}</span>`
    : '';
  return {
    borderColor: r.color,
    html: `
      <div class="equip-tip-top">
        <div class="equip-tip-icon" style="border-color:${r.color}99;">
          <img src="${getItemSpriteDataUrl(item.templateId)}" alt="" class="item-sprite-img" draggable="false" />
          ${renderItemClassCornerPip(item, player.classId)}
          ${item.upgradeLevel > 0 ? `<span class="compact-tile-upg">+${item.upgradeLevel}</span>` : ''}
        </div>
        <div class="equip-tip-meta">
          <div class="equip-tip-head">
            <strong class="equip-tip-title" style="color:${r.color}">${esc(item.name)}${item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}</strong>
            <button type="button" class="compact-inspector-close" data-close-equip-inspect="1" aria-label="Close">✕</button>
          </div>
          <div class="equip-tip-sub">
            <span class="item-rarity-pill" style="color:${r.color}">${r.label}</span>
            ${renderItemClassBadge(item, player)}
            <span class="equip-slot-tag">${SLOT_LABELS[slot]}</span>
          </div>
        </div>
      </div>
      <div class="equip-tip-stats">${item.kind === 'tool' ? esc(item.description) : formatStats(eff)}</div>
      ${renderLegendaryAspectCallout(item, true)}
      <div class="item-meta-pills">${getItemScrollBadge(item)}${setTag}</div>
      <div class="equip-tip-actions">
        <button type="button" class="btn-secondary btn-xs" data-unequip="${slot}">Unequip</button>
      </div>`
  };
}

function showCharacterEquipTooltip(
  container: HTMLElement,
  ctx: ModalContext,
  slot: EquipSlot,
  anchorEl: HTMLElement
): void {
  const { html, borderColor } = buildCharacterEquipTooltipHtml(ctx.player, slot);
  const preferredSide: 'right' | 'left' = LEFT_EQUIP_SLOTS.includes(slot) ? 'right' : 'left';
  mountEquipTooltip('character', anchorEl, html, borderColor, preferredSide, (tipEl) => {
    tipEl.querySelector<HTMLButtonElement>('[data-close-equip-inspect]')?.addEventListener('click', () => {
      dismissEquipTooltip('character');
    });
    tipEl.querySelector<HTMLButtonElement>('[data-open-bag-from-char]')?.addEventListener('click', () => {
      dismissEquipTooltip('character');
      ctx.onOpenModal?.('inventory');
    });
    tipEl.querySelector<HTMLButtonElement>('[data-unequip]')?.addEventListener('click', () => {
      dismissEquipTooltip('character');
      ctx.send({ type: 'unequip_slot', slot });
    });
  });
  bindEquipTooltipScrollDismiss(container, 'character');
}

function renderCharacter(container: HTMLElement, ctx: ModalContext): void {
  const { player, compactPhone, characterSubTab } = ctx;
  const stats = computePlayerStats(player);
  const cls = CLASS_DEFS[player.classId];
  const subDef = player.subClass ? SUBCLASS_DEFS[player.subClass] : null;
  const baseStats = getPlayerCoreStats(player);
  const unlockedTitleCount = getUnlockedTitleIds(player).length;
  const activeTitle = getEquippedTitleDef(player);

  const charTabsHtml = `
    <div class="talents-tabs" role="tablist" style="margin-bottom:8px;">
      <button type="button" class="talents-tab-btn${characterSubTab === 'gear' ? ' active' : ''}" data-char-subtab="gear">${pixelIconHtml('sword_cross', 'px-icon-xs')} Gear &amp; Stats</button>
      <button type="button" class="talents-tab-btn${characterSubTab === 'style' ? ' active' : ''}" data-char-subtab="style">${pixelIconHtml('sparkle', 'px-icon-xs')} Style &amp; Titles (${unlockedTitleCount}/${PLAYER_TITLES.length})</button>
    </div>
  `;

  if (characterSubTab === 'style') {
    if (activeEquipTooltipOwner === 'character') dismissEquipTooltip('character');
    const curHairStyle = player.cosmetics?.hairStyle ?? 'classic';
    const curHairColor = player.cosmetics?.hairColor ?? '';
    const curCloakTint = player.cosmetics?.cloakTint ?? null;
    const curTitleId = player.cosmetics?.titleId ?? null;

    const hairStylesHtml = HAIR_STYLE_OPTIONS.map(
      (opt) =>
        `<button type="button" class="style-chip-btn${curHairStyle === opt.id ? ' active' : ''}" data-cosmetic-hair-style="${opt.id}">${esc(opt.label)}</button>`
    ).join('');

    const hairColorsHtml = HAIR_COLOR_OPTIONS.map(
      (opt) =>
        `<button type="button" class="style-swatch-btn${curHairColor === opt.hex ? ' active' : ''}" data-cosmetic-hair-color="${opt.hex ?? ''}" style="background:${opt.hex ?? '#666'};" title="Hair: ${esc(opt.label)}" aria-label="${esc(opt.label)}"></button>`
    ).join('');

    const cloakDyesHtml = CLOAK_DYE_OPTIONS.map((opt) => {
      const isAct = (curCloakTint ?? '') === (opt.hex ?? '');
      return `<button type="button" class="style-swatch-btn${isAct ? ' active' : ''}${opt.hex ? '' : ' is-reset'}" data-cosmetic-cloak="${opt.hex ?? ''}" style="${opt.hex ? `background:${opt.hex};` : ''}" title="Cloak Dye: ${esc(opt.label)}" aria-label="${esc(opt.label)}">${opt.hex ? '' : '↺'}</button>`;
    }).join('');

    const titlesHtml = [
      `<button type="button" class="title-badge-btn${!curTitleId ? ' active' : ''}" data-cosmetic-title="">No Title</button>`,
      ...PLAYER_TITLES.map((t) => {
        const unlocked = t.isUnlocked(player);
        const active = curTitleId === t.id;
        return `
          <button
            type="button"
            class="title-badge-btn${active ? ' active' : ''}${unlocked ? '' : ' is-locked'}"
            data-cosmetic-title="${t.id}"
            ${unlocked ? '' : 'disabled'}
            style="${unlocked ? `border-color:${t.badgeColor}66;` : ''}"
            title="${esc(unlocked ? `${t.label} — Tap to display above your hero` : `Locked: ${t.unlockHint}`)}"
          >
            <span style="color:${unlocked ? t.badgeColor : 'var(--ink-muted)'}; font-weight:700;">${unlocked ? `«${esc(t.label)}»` : `${pixelIconHtml('lock', 'px-icon-xs')} ${esc(t.label)}`}</span>
            <small>${unlocked ? (active ? 'Equipped ✓' : 'Equip') : esc(t.unlockHint)}</small>
          </button>`;
      })
    ].join('');

    container.innerHTML = `
      ${charTabsHtml}
      <div class="wardrobe-hero-strip">
        <canvas id="paper-doll-canvas" class="paperdoll-canvas" width="112" height="112" aria-label="Wardrobe Preview"></canvas>
        <div class="wardrobe-hero-info">
          <strong>${esc(player.name)}</strong>
          <div class="item-stats-line">${activeTitle ? `<span style="color:${activeTitle.badgeColor}; font-weight:700;">«${esc(activeTitle.label)}»</span>` : 'No active Title equipped'}</div>
          <div class="item-stats-line">Duels: <strong>${player.duelWins ?? 0}W - ${player.duelLosses ?? 0}L</strong></div>
          <div class="wardrobe-control-group">
            <span class="wardrobe-label">Hair Style</span>
            <div class="style-chip-row">${hairStylesHtml}</div>
          </div>
          <div class="wardrobe-control-group">
            <span class="wardrobe-label">Hair Color</span>
            <div class="style-swatch-row">${hairColorsHtml}</div>
          </div>
          <div class="wardrobe-control-group">
            <span class="wardrobe-label">Cloak Dye</span>
            <div class="style-swatch-row">${cloakDyesHtml}</div>
          </div>
        </div>
      </div>
      <div>
        <h3 class="section-heading">Earned Titles (${unlockedTitleCount}/${PLAYER_TITLES.length})</h3>
        <div class="titles-grid">${titlesHtml}</div>
      </div>
    `;

    const dollCanvas = container.querySelector<HTMLCanvasElement>('#paper-doll-canvas');
    if (dollCanvas) drawPaperDoll(dollCanvas, player);

    container.querySelectorAll<HTMLButtonElement>('[data-char-subtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.onSetCharacterSubTab(btn.dataset.charSubtab as 'gear' | 'style');
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-cosmetic-hair-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.send({ type: 'set_cosmetics', hairStyle: btn.dataset.cosmeticHairStyle as HairStyleId });
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-cosmetic-hair-color]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.send({ type: 'set_cosmetics', hairColor: btn.dataset.cosmeticHairColor });
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-cosmetic-cloak]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.cosmeticCloak;
        ctx.send({ type: 'set_cosmetics', cloakTint: val ? val : null });
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-cosmetic-title]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.cosmeticTitle;
        ctx.send({ type: 'set_cosmetics', titleId: val ? val : null });
      });
    });
    return;
  }

  if (!compactPhone && activeEquipTooltipOwner === 'character') {
    dismissEquipTooltip('character');
  }

  const leftSlots = compactPhone
    ? LEFT_EQUIP_SLOTS.map((slot) => renderCompactEquipSlotBtn(player, slot, inspectedEquipSlot === slot)).join('')
    : LEFT_EQUIP_SLOTS.map((slot) => renderEquipSlotCard(player, slot)).join('');
  const rightSlots = compactPhone
    ? RIGHT_EQUIP_SLOTS.map((slot) => renderCompactEquipSlotBtn(player, slot, inspectedEquipSlot === slot)).join('')
    : RIGHT_EQUIP_SLOTS.map((slot) => renderEquipSlotCard(player, slot)).join('');

  const activeSetsHtml =
    stats.activeSets.length > 0
      ? `
        <div class="active-sets-card">
          <div class="section-heading" style="margin:0 0 6px 0;">Equipment Set Bonuses</div>
          <div class="active-sets-list">
            ${stats.activeSets
              .map((s) => {
                const def = SET_BONUS_DEFS[s.id];
                const tiers = def.tiers
                  .map(
                    (t) =>
                      `<span class="set-tier-chip ${s.equippedCount >= t.pieces ? 'active' : 'inactive'}">(${t.pieces}pc) ${esc(t.label)}</span>`
                  )
                  .join('');
                return `
                  <div class="active-set-row">
                    <strong style="color:${s.color}">${esc(s.name)} (${s.equippedCount}/${s.totalPieces})</strong>
                    <div class="set-tier-chips">${tiers}</div>
                  </div>`;
              })
              .join('')}
          </div>
        </div>`
      : '';

  const coreStatsRow = CORE_STAT_KEYS.map(
    (k) => `<div class="stat-box"><span>${CORE_STAT_META[k].label}</span><strong>${baseStats[k]}</strong></div>`
  ).join('');

  const defaultLoadoutNames = ['Bossing', 'Farming', 'Skilling'];
  const loadoutsHtml = Array.from({ length: MAX_GEAR_LOADOUTS }, (_, idx) => {
    const preset = player.loadouts?.[idx] ?? null;
    const label = preset?.name ?? defaultLoadoutNames[idx] ?? `Set ${idx + 1}`;
    const pieceCount = preset ? Object.keys(preset.equipmentIds ?? {}).length : 0;
    const previewNames = preset?.equipmentNames ? Object.values(preset.equipmentNames).filter(Boolean).slice(0, 4).join(', ') : '';
    return `
      <div class="loadout-slot-card${preset ? ' is-saved' : ''}" title="${esc(previewNames || 'Empty loadout slot — tap Save to snapshot your worn gear & action bars')}">
        <div class="loadout-slot-head">
          <span class="loadout-slot-num">${idx + 1}</span>
          <strong class="loadout-slot-name">${esc(label)}</strong>
        </div>
        <div class="loadout-slot-count">${preset ? `${pieceCount} gear pcs saved` : 'Empty slot'}</div>
        <div class="loadout-slot-actions">
          <button type="button" class="btn-primary btn-xs" data-apply-loadout="${idx}" ${preset ? '' : 'disabled'}>Swap</button>
          <button type="button" class="btn-secondary btn-xs" data-save-loadout="${idx}" title="Save current worn gear & action bars into slot ${idx + 1}">Save</button>
        </div>
      </div>`;
  }).join('');

  container.innerHTML = `
    ${charTabsHtml}
    <div class="${compactPhone ? 'paperdoll-layout-compact' : 'paperdoll-layout'}">
      <div class="${compactPhone ? 'paperdoll-col-compact' : 'paperdoll-col'}">${leftSlots}</div>
      <div class="paperdoll-stage">
        <div class="paperdoll-stage-head">
          <strong class="paperdoll-hero-name">${player.guildTag ? `<span style="color:var(--gold-bright)">[${esc(player.guildTag)}]</span> ` : ''}${esc(player.name)}</strong>
          <span class="paperdoll-hero-sub">Lv.${player.level} ${
            subDef
              ? `<span style="color:${subDef.color}; font-weight:700;">${esc(subDef.name)}</span>`
              : getPlayerJobTier(player) === 0
                ? `<span style="color:#d6cbb5; font-weight:700;">Beginner</span> <span style="color:var(--ink-muted)">(${esc(cls.name)} path)</span>`
                : esc(cls.name)
          } • <span style="color:var(--gold-bright)">${player.gold}g</span></span>
        </div>
        <canvas id="paper-doll-canvas" class="paperdoll-canvas" width="128" height="128" aria-label="Character Equipment Preview"></canvas>
        <div class="paperdoll-controls">
          <button type="button" class="btn-secondary btn-xs" id="btn-paperdoll-pose">Pose: ${paperDollPose === 'idle' ? 'Idle' : 'Attack'}</button>
          <button type="button" class="btn-secondary btn-xs" id="btn-paperdoll-flip">Flip</button>
        </div>
      </div>
      <div class="${compactPhone ? 'paperdoll-col-compact' : 'paperdoll-col'}">${rightSlots}</div>
    </div>
    ${activeSetsHtml}
    <div>
      <div class="stats-summary">
        <div class="stat-box"><span>${player.classId === 'wizard' ? 'MAGIC' : 'ATTACK'}</span><strong>${player.classId === 'wizard' ? stats.magicPower : stats.attackPower}</strong></div>
        <div class="stat-box"><span>DEFENSE</span><strong>${stats.defense}</strong></div>
        <div class="stat-box"><span>CRIT</span><strong>${stats.critChance}%</strong></div>
        <div class="stat-box"><span>${player.classId === 'knight' ? 'MELEE LV' : player.classId === 'wizard' ? 'MAGIC LV' : 'DIST LV'}</span><strong>Lv.${stats.primarySkillLevel}</strong></div>
      </div>
    </div>
    <div class="char-core-strip">
      <div class="stats-summary">${coreStatsRow}</div>
      ${
        (player.unspentAp ?? 0) > 0
          ? `<button type="button" class="btn-secondary btn-xs char-ap-cta" data-goto-talents="1">Spend ${player.unspentAp} Stat Pts →</button>`
          : ''
      }
    </div>
    <div class="loadout-presets-card">
      <div class="loadout-presets-head">
        <strong>Gear Loadout Presets</strong>
        <span>1-tap gear &amp; action-bar swap (out of combat)</span>
      </div>
      <div class="loadout-presets-grid">${loadoutsHtml}</div>
    </div>
  `;

  const dollCanvas = container.querySelector<HTMLCanvasElement>('#paper-doll-canvas');
  if (dollCanvas) {
    drawPaperDoll(dollCanvas, player);
  }

  container.querySelectorAll<HTMLButtonElement>('[data-char-subtab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.onSetCharacterSubTab(btn.dataset.charSubtab as 'gear' | 'style');
    });
  });

  container.querySelector<HTMLButtonElement>('#btn-paperdoll-pose')?.addEventListener('click', (ev) => {
    paperDollPose = paperDollPose === 'idle' ? 'attack' : 'idle';
    (ev.currentTarget as HTMLButtonElement).textContent = `Pose: ${paperDollPose === 'idle' ? 'Idle' : 'Attack'}`;
    if (dollCanvas) drawPaperDoll(dollCanvas, player);
  });

  container.querySelector<HTMLButtonElement>('#btn-paperdoll-flip')?.addEventListener('click', () => {
    paperDollFlip = !paperDollFlip;
    if (dollCanvas) drawPaperDoll(dollCanvas, player);
  });

  container.querySelectorAll<HTMLButtonElement>('[data-inspect-slot]').forEach((btn) => {
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const slot = btn.dataset.inspectSlot as EquipSlot;
      if (inspectedEquipSlot === slot && activeEquipTooltipOwner === 'character') {
        dismissEquipTooltip('character');
        return;
      }
      container.querySelectorAll<HTMLButtonElement>('[data-inspect-slot]').forEach((other) => {
        const isThis = other === btn;
        other.classList.toggle('is-selected', isThis);
        if (isThis) {
          other.style.borderColor = '#ffe07d';
        } else if (other.dataset.baseBorderColor) {
          other.style.borderColor = other.dataset.baseBorderColor;
        } else {
          other.style.removeProperty('border-color');
        }
      });
      inspectedEquipSlot = slot;
      showCharacterEquipTooltip(container, ctx, slot, btn);
    });
  });

  // Keep open floating tooltip synced across live state refreshes without scrolling or layout jump
  if (compactPhone && inspectedEquipSlot && activeEquipTooltipOwner === 'character') {
    const activeBtn = container.querySelector<HTMLButtonElement>(`[data-inspect-slot="${inspectedEquipSlot}"]`);
    if (activeBtn) {
      const rect = activeBtn.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        showCharacterEquipTooltip(container, ctx, inspectedEquipSlot, activeBtn);
      } else {
        requestAnimationFrame(() => {
          if (inspectedEquipSlot && activeBtn.isConnected) {
            showCharacterEquipTooltip(container, ctx, inspectedEquipSlot, activeBtn);
          }
        });
      }
    } else {
      dismissEquipTooltip('character');
    }
  }

  container.querySelectorAll<HTMLButtonElement>('[data-unequip]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.send({ type: 'unequip_slot', slot: btn.dataset.unequip as EquipSlot }));
  });

  container.querySelector<HTMLButtonElement>('[data-goto-talents]')?.addEventListener('click', () => {
    dismissEquipTooltip('character');
    ctx.onOpenModal?.('talents');
  });

  container.querySelectorAll<HTMLButtonElement>('[data-save-loadout]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slot = Number(btn.dataset.saveLoadout);
      if (Number.isFinite(slot)) ctx.send({ type: 'save_loadout', slot });
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-apply-loadout]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slot = Number(btn.dataset.applyLoadout);
      if (Number.isFinite(slot)) ctx.send({ type: 'apply_loadout', slot });
    });
  });
}

function renderBag(container: HTMLElement, ctx: ModalContext): void {
  const { player, compactPhone, isBankOpen } = ctx;
  const [slotQ, slotE] = getQuickConsumableSlots(player);
  const tplQ = ITEM_TEMPLATES[slotQ];
  const tplE = ITEM_TEMPLATES[slotE];
  const qtyQ = getConsumableQuantity(player, slotQ);
  const qtyE = getConsumableQuantity(player, slotE);
  const questPouch = player.questItems ?? [];

  if (isBankOpen) {
    // Prune stale or newly locked items from Flow A multi-select batch set
    const unlockedBagIdSet = new Set(player.inventory.filter((i) => !i.locked).map((i) => i.id));
    for (const sid of Array.from(selectedBagDepositIds)) {
      if (!unlockedBagIdSet.has(sid)) selectedBagDepositIds.delete(sid);
    }

    const openBankBagItemTooltip = (item: ItemInstance, anchorEl: HTMLElement): void => {
      const r = RARITY_TABLE[item.rarity];
      const eff = item.kind === 'equipment' ? getEffectiveItemStats(item) : {};
      const statLine = item.kind === 'equipment' ? formatStats(eff) : esc(item.description);
      const qtySuffix = item.quantity > 1 ? ` ×${item.quantity}` : '';
      const upgSuffix = item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : '';
      const compareHtml =
        item.kind === 'equipment' && item.slot ? renderEquipCompareHtml(player, eff, item.slot, true) : '';
      const tooltipHtml = `
        <div class="equip-tooltip-head">
          ${renderItemIconTile(item.templateId, item.rarity, { upgradeLevel: item.upgradeLevel, quantity: item.quantity, compact: true, viewerClassId: player.classId })}
          <div class="equip-tooltip-title-col">
            <div class="equip-tooltip-title-row">
              <strong style="color:${r.color}">${item.locked ? `${pixelIconHtml('lock', 'px-icon-xs')} ` : ''}${esc(item.name)}${upgSuffix}${qtySuffix}</strong>
              <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
            </div>
            <div class="equip-tooltip-badges">
              ${renderItemClassBadge(item, player)}
              <span class="item-rarity-pill" style="color:${r.color}">${r.label}</span>
            </div>
          </div>
        </div>
        <div class="equip-tooltip-stats">${statLine}</div>
        ${compareHtml}
        ${renderLegendaryAspectCallout(item, true)}
        ${
          item.locked
            ? `<div class="bank-tt-lock-note">Locked in Bag — unlock to deposit.</div>
               <div class="equip-tooltip-actions">
                 <button type="button" class="btn-secondary btn-xs" data-tt-unlock="${item.id}">${pixelIconHtml('unlock', 'px-icon-xs')} Unlock</button>
               </div>`
            : `<div class="equip-tooltip-actions" style="align-items:center; justify-content:space-between;">
                 <div style="display:flex; gap:4px; align-items:center;">
                   <button type="button" class="btn-primary btn-xs" data-tt-deposit="${item.id}">Deposit${item.quantity > 1 ? ` ×${item.quantity}` : ''}</button>
                   <button type="button" class="btn-secondary btn-xs" data-tt-lock="${item.id}" title="Lock item so Deposit All keeps it safe">${pixelIconHtml('lock', 'px-icon-xs')}</button>
                 </div>
                 <span class="bank-tt-batch-hint">Tap more to batch</span>
               </div>`
        }
      `;
      mountAnchoredTooltip({
        owner: 'inventory',
        key: `bank-bag:${item.id}`,
        anchorEl,
        html: tooltipHtml,
        borderColor: r.color,
        preferredSide: 'vertical',
        ariaLabel: item.name,
        highlightAnchor: Boolean(item.locked),
        bindEvents: (tooltipEl) => {
          tooltipEl.querySelector<HTMLButtonElement>('[data-close-tt]')?.addEventListener('click', () => {
            selectedBagDepositIds.delete(item.id);
            dismissEquipTooltip('inventory');
            renderBag(container, ctx);
          });
          tooltipEl.querySelector<HTMLButtonElement>('[data-tt-deposit]')?.addEventListener('click', () => {
            selectedBagDepositIds.delete(item.id);
            dismissEquipTooltip('inventory');
            ctx.send({ type: 'bank_deposit', itemId: item.id });
          });
          tooltipEl.querySelector<HTMLButtonElement>('[data-tt-unlock], [data-tt-lock]')?.addEventListener('click', () => {
            selectedBagDepositIds.delete(item.id);
            dismissEquipTooltip('inventory');
            ctx.send({ type: 'toggle_lock_item', itemId: item.id });
          });
        }
      });
    };

    const bagTilesHtml =
      player.inventory.length === 0
        ? '<p style="color:var(--ink-muted); font-size:0.76rem; margin:8px 0;">Your Backpack is empty.</p>'
        : `<div class="compact-icon-grid bank-dual-grid">${player.inventory
            .map((item) => {
              const r = RARITY_TABLE[item.rarity];
              const clsMeta = getItemClassBadgeMeta(item);
              const isPicked = selectedBagDepositIds.has(item.id);
              return `
                <button
                  type="button"
                  class="compact-icon-tile${isPicked ? ' is-bank-picked' : ''}${item.locked ? ' is-item-locked' : ''}"
                  data-bank-bag-tile="${item.id}"
                  data-tt-anchor="1"
                  data-tt-owner="inventory"
                  data-base-border-color="${r.color}"
                  style="border-color:${isPicked ? '#4ade80' : r.color};"
                  title="${esc(item.name)} • ${esc(clsMeta.label)}${item.locked ? ' (Locked)' : ''}"
                  aria-label="${esc(item.name)} (${esc(clsMeta.label)})"
                >
                  <img src="${getItemSpriteDataUrl(item.templateId)}" alt="" class="item-sprite-img" draggable="false" />
                  ${isPicked ? '<span class="bank-pick-check" aria-hidden="true">✓</span>' : ''}
                  ${item.locked ? `<span class="compact-tile-lock" aria-hidden="true">${pixelIconHtml('lock', 'px-icon-xs')}</span>` : ''}
                  ${item.upgradeLevel > 0 ? `<span class="compact-tile-upg">+${item.upgradeLevel}</span>` : ''}
                  ${item.quantity > 1 ? `<span class="compact-tile-qty">×${item.quantity}</span>` : renderItemClassCornerPip(item, player.classId, 'is-br')}
                </button>`;
            })
            .join('')}</div>`;

    const selCount = selectedBagDepositIds.size;
    const unlockedCount = unlockedBagIdSet.size;

    container.innerHTML = `
      <div class="bank-mode-strip">
        <span class="bank-mode-pill">Banking Mode</span>
        <span class="bank-mode-meta">${player.inventory.length}/${MAX_INVENTORY_SIZE} • ${pixelIconHtml('lock', 'px-icon-xs')} Locked kept safe</span>
      </div>
      ${bagTilesHtml}
      <div class="bank-batch-bar">
        <span class="bank-batch-status">${selCount > 0 ? `<strong>${selCount}</strong> selected` : 'Tap 1 or multiple items'}</span>
        <div class="bank-batch-actions">
          ${selCount > 0 ? '<button type="button" class="btn-secondary btn-xs" id="btn-bag-bank-clear">Clear</button>' : ''}
          <button type="button" class="btn-primary btn-xs bank-btn-emerald" id="btn-bag-deposit-selected" ${selCount === 0 ? 'disabled' : ''}>
            ${selCount > 0 ? `Deposit (${selCount})` : 'Deposit Selected'}
          </button>
          <button type="button" class="btn-primary btn-xs" id="btn-bag-deposit-all" ${unlockedCount === 0 ? 'disabled' : ''} title="Deposit all unlocked items from Backpack into Bank Vault">
            Deposit All (${unlockedCount})
          </button>
        </div>
      </div>
    `;

    bindEquipTooltipScrollDismiss(container, 'inventory');

    container.querySelectorAll<HTMLButtonElement>('[data-bank-bag-tile]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.bankBagTile!;
        const item = player.inventory.find((i) => i.id === id);
        if (!item) return;

        if (item.locked) {
          if (activeEquipTooltipOwner === 'inventory' && activeEquipTooltipKey === `bank-bag:${id}`) {
            dismissEquipTooltip('inventory');
          } else {
            openBankBagItemTooltip(item, btn);
          }
          return;
        }

        if (selectedBagDepositIds.has(id)) {
          selectedBagDepositIds.delete(id);
        } else {
          selectedBagDepositIds.add(id);
        }

        const scroller = container.closest<HTMLElement>('.rpg-window-scroll');
        const prevScroll = scroller?.scrollTop ?? 0;
        renderBag(container, ctx);
        if (scroller) scroller.scrollTop = prevScroll;

        if (selectedBagDepositIds.size === 1) {
          const [onlyId] = Array.from(selectedBagDepositIds);
          const onlyItem = player.inventory.find((i) => i.id === onlyId);
          const freshAnchor = container.querySelector<HTMLButtonElement>(`[data-bank-bag-tile="${onlyId}"]`);
          if (onlyItem && freshAnchor) {
            openBankBagItemTooltip(onlyItem, freshAnchor);
          }
        } else {
          dismissEquipTooltip('inventory');
        }
      });
    });

    container.querySelector<HTMLButtonElement>('#btn-bag-bank-clear')?.addEventListener('click', () => {
      selectedBagDepositIds.clear();
      dismissEquipTooltip('inventory');
      renderBag(container, ctx);
    });

    container.querySelector<HTMLButtonElement>('#btn-bag-deposit-selected')?.addEventListener('click', () => {
      const ids = Array.from(selectedBagDepositIds);
      if (ids.length === 0) return;
      selectedBagDepositIds.clear();
      dismissEquipTooltip('inventory');
      if (ids.length === 1) {
        ctx.send({ type: 'bank_deposit', itemId: ids[0] });
      } else {
        ctx.send({ type: 'bank_deposit_batch', itemIds: ids });
      }
    });

    container.querySelector<HTMLButtonElement>('#btn-bag-deposit-all')?.addEventListener('click', () => {
      selectedBagDepositIds.clear();
      dismissEquipTooltip('inventory');
      ctx.send({ type: 'bank_deposit_all' });
    });

    // If a single-item Bank Bag tooltip was already open before a live snapshot refresh, re-anchor cleanly
    if (activeEquipTooltipOwner === 'inventory' && activeEquipTooltipKey?.startsWith('bank-bag:')) {
      const openId = activeEquipTooltipKey.slice('bank-bag:'.length);
      const liveItem = player.inventory.find((i) => i.id === openId);
      const anchor = liveItem ? container.querySelector<HTMLButtonElement>(`[data-bank-bag-tile="${openId}"]`) : null;
      if (liveItem && anchor && (liveItem.locked || selectedBagDepositIds.size === 1)) {
        openBankBagItemTooltip(liveItem, anchor);
      } else {
        dismissEquipTooltip('inventory');
      }
    }
    return;
  }

  if (compactPhone) {
    const openCompactBagTooltip = (item: ItemInstance, anchorEl: HTMLElement): void => {
      const r = RARITY_TABLE[item.rarity];
      const eff = item.kind === 'equipment' ? getEffectiveItemStats(item) : {};
      const statLine = item.kind === 'equipment' ? formatStats(eff) : esc(item.description);
      const qtySuffix = item.quantity > 1 ? ` ×${item.quantity}` : '';
      const upgSuffix = item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : '';
      const tagLabel = item.kind === 'tool' ? 'Tool • Weapon' : r.label;
      const tpl = ITEM_TEMPLATES[item.templateId];
      const isQuickBindable =
        item.kind === 'consumable' && Boolean(tpl?.healHp || tpl?.healMp || tpl?.foodBuff);
      const isBoundQ = isQuickBindable && slotQ === item.templateId;
      const isBoundE = isQuickBindable && slotE === item.templateId;
      const reqStats = item.reqStats ?? tpl?.reqStats;
      const equipCheck = checkItemEquipRequirements(player, item);
      const reqStatMetLine =
        equipCheck.ok && item.kind === 'equipment' && reqStats
          ? `<div class="item-req-line met">Req: ${CORE_STAT_KEYS.filter((k) => (reqStats[k] ?? 0) > 0)
              .map((k) => `${reqStats[k]} ${CORE_STAT_META[k].label}`)
              .join(' • ')} ✓</div>`
          : '';
      const reqLine = !equipCheck.ok
        ? equipCheck.reasons.map((reason) => `<div class="item-req-line unmet">! ${esc(reason)}</div>`).join('')
        : reqStatMetLine;
      const sid = item.setId ?? tpl?.setId;
      const setBadge = sid ? `<span class="set-tag-pill" style="color:${SET_BONUS_DEFS[sid].color}">${esc(SET_BONUS_DEFS[sid].name)} Set</span>` : '';
      const scrollBadge = getItemScrollBadge(item);
      const compareHtml =
        item.kind === 'equipment' && item.slot ? renderEquipCompareHtml(player, eff, item.slot, true) : '';
      const isEquippable = equipCheck.isEquippable;

      const html = `
        <div class="equip-tooltip-head">
          ${renderItemIconTile(item.templateId, item.rarity, { upgradeLevel: item.upgradeLevel, quantity: item.quantity, compact: true, viewerClassId: player.classId })}
          <div class="equip-tooltip-title-col">
            <div class="equip-tooltip-title-row">
              <strong style="color:${r.color}">${item.locked ? `${pixelIconHtml('lock', 'px-icon-xs')} ` : ''}${esc(item.name)}${upgSuffix}${qtySuffix}</strong>
              <button type="button" class="equip-tooltip-close" data-close-bag-inspect="1" aria-label="Close">✕</button>
            </div>
            <div class="equip-tooltip-badges">
              ${renderItemClassBadge(item, player)}
              <span class="item-rarity-pill" style="color:${r.color}">${tagLabel}</span>
            </div>
          </div>
        </div>
        <div class="equip-tooltip-stats">${statLine}</div>
        ${compareHtml}
        ${renderLegendaryAspectCallout(item, false)}
        ${reqLine}
        ${scrollBadge || setBadge ? `<div class="item-meta-pills">${scrollBadge}${setBadge}</div>` : ''}
        <div class="equip-tooltip-actions">
          ${isEquippable ? `<button type="button" class="btn-primary btn-xs${equipCheck.ok ? '' : ' is-equip-blocked'}" data-equip="${item.id}">Equip</button>` : ''}
          ${item.kind === 'consumable' ? `<button type="button" class="btn-primary btn-xs" data-use="${item.id}">Use</button>` : ''}
          ${
            isQuickBindable
              ? `<button type="button" class="btn-secondary btn-xs btn-bind-slot${isBoundQ ? ' is-bound' : ''}" data-bind-quick="0:${item.templateId}">${isBoundQ ? 'Slot Q ✓' : 'Bind Q'}</button>`
              : ''
          }
          ${
            isQuickBindable
              ? `<button type="button" class="btn-secondary btn-xs btn-bind-slot${isBoundE ? ' is-bound' : ''}" data-bind-quick="1:${item.templateId}">${isBoundE ? 'Slot E ✓' : 'Bind E'}</button>`
              : ''
          }
          <button type="button" class="btn-secondary btn-xs btn-lock-item${item.locked ? ' is-locked' : ''}" data-toggle-lock="${item.id}" title="${item.locked ? 'Unlock item' : 'Lock item to prevent selling or trading'}">${item.locked ? `${pixelIconHtml('lock', 'px-icon-xs')} Locked` : `${pixelIconHtml('unlock', 'px-icon-xs')} Lock`}</button>
          <button type="button" class="btn-danger btn-xs" data-sell="${item.id}" ${item.locked ? 'disabled title="Unlock item first"' : ''}>Sell (${item.sellValue + item.upgradeLevel * 15}g)</button>
        </div>
      `;

      inspectedQuestPouchId = null;
      inspectedBagItemId = item.id;
      mountAnchoredTooltip({
        owner: 'inventory',
        key: `bag:${item.id}`,
        anchorEl,
        html,
        borderColor: r.color,
        preferredSide: 'left',
        ariaLabel: item.name,
        bindEvents: (tooltipEl) => {
          tooltipEl.querySelector<HTMLButtonElement>('[data-close-bag-inspect]')?.addEventListener('click', () => {
            dismissEquipTooltip('inventory');
          });
          tooltipEl.querySelector<HTMLButtonElement>('[data-equip]')?.addEventListener('click', () => {
            const check = checkItemEquipRequirements(player, item);
            if (!check.ok) {
              showEquipErrorPopup(item, check.reasons);
              return;
            }
            dismissEquipTooltip('inventory');
            ctx.send({ type: 'equip_item', itemId: item.id });
          });
          tooltipEl.querySelector<HTMLButtonElement>('[data-use]')?.addEventListener('click', () => {
            ctx.send({ type: 'use_item', itemId: item.id });
          });
          tooltipEl.querySelectorAll<HTMLButtonElement>('[data-bind-quick]').forEach((b) => {
            b.addEventListener('click', () => {
              const [slotIdxStr, tplId] = b.dataset.bindQuick!.split(':');
              const idx = Number(slotIdxStr);
              const next: [string, string] = [...getQuickConsumableSlots(player)] as [string, string];
              if (idx === 0 || idx === 1) {
                next[idx] = tplId;
                ctx.send({ type: 'set_quick_consumables', slots: next });
              }
            });
          });
          tooltipEl.querySelector<HTMLButtonElement>('[data-toggle-lock]')?.addEventListener('click', () => {
            ctx.send({ type: 'toggle_lock_item', itemId: item.id });
          });
          tooltipEl.querySelector<HTMLButtonElement>('[data-sell]')?.addEventListener('click', () => {
            dismissEquipTooltip('inventory');
            ctx.send({ type: 'sell_item', itemId: item.id });
          });
        }
      });
    };

    const openCompactQuestItemTooltip = (qi: (typeof questPouch)[number], anchorEl: HTMLElement): void => {
      const html = `
        <div class="equip-tooltip-head">
          <div class="item-icon-tile item-icon-tile-sm" style="border-color:#d6a84c;">
            <img src="${getItemSpriteDataUrl(qi.icon)}" alt="" class="item-sprite-img" draggable="false" />
          </div>
          <div class="equip-tooltip-title-col">
            <div class="equip-tooltip-title-row">
              <strong style="color:var(--gold-bright)">${esc(qi.name)}</strong>
              <button type="button" class="equip-tooltip-close" data-close-bag-inspect="1" aria-label="Close">✕</button>
            </div>
            <div class="equip-tooltip-badges"><span class="item-rarity-pill" style="color:#fde68a;">Quest Keepsake</span></div>
          </div>
        </div>
        <div class="equip-tooltip-stats">${esc(qi.description)}</div>
      `;
      inspectedBagItemId = null;
      inspectedQuestPouchId = qi.id;
      mountAnchoredTooltip({
        owner: 'inventory',
        key: `qp:${qi.id}`,
        anchorEl,
        html,
        borderColor: '#d6a84c',
        preferredSide: 'left',
        ariaLabel: qi.name,
        bindEvents: (tooltipEl) => {
          tooltipEl.querySelector<HTMLButtonElement>('[data-close-bag-inspect]')?.addEventListener('click', () => {
            dismissEquipTooltip('inventory');
          });
        }
      });
    };

    const bagTilesHtml =
      player.inventory.length === 0
        ? '<p style="color:var(--ink-muted); font-size:0.78rem; margin:4px 0;">Your bag is empty.</p>'
        : `<div class="compact-icon-grid">${player.inventory
            .map((item) => {
              const r = RARITY_TABLE[item.rarity];
              const tpl = ITEM_TEMPLATES[item.templateId];
              const clsMeta = getItemClassBadgeMeta(item);
              const isQuickBindable =
                item.kind === 'consumable' && Boolean(tpl?.healHp || tpl?.healMp || tpl?.foodBuff);
              const boundKey =
                isQuickBindable && slotQ === item.templateId
                  ? 'Q'
                  : isQuickBindable && slotE === item.templateId
                    ? 'E'
                    : '';
              const equipCheck = checkItemEquipRequirements(player, item);
              const reqFail = equipCheck.isEquippable && !equipCheck.ok;
              const isSel = inspectedBagItemId === item.id && activeEquipTooltipOwner === 'inventory';
              return `
                <button
                  type="button"
                  class="compact-icon-tile${isSel ? ' is-selected' : ''}${item.locked ? ' is-item-locked' : ''}"
                  data-inspect-bag="${item.id}"
                  data-tt-anchor="1"
                  data-tt-owner="inventory"
                  data-base-border-color="${r.color}"
                  style="border-color:${isSel ? '#ffe07d' : r.color};"
                  title="${esc(item.name)} • ${esc(clsMeta.label)}${item.locked ? ' (Locked)' : ''}"
                  aria-label="${esc(item.name)} (${esc(clsMeta.label)})"
                >
                  <img src="${getItemSpriteDataUrl(item.templateId)}" alt="" class="item-sprite-img" draggable="false" />
                  ${boundKey ? `<span class="compact-tile-key">${boundKey}</span>` : reqFail ? `<span class="compact-tile-warn">!</span>` : ''}
                  ${item.locked ? `<span class="compact-tile-lock" aria-hidden="true">${pixelIconHtml('lock', 'px-icon-xs')}</span>` : ''}
                  ${item.upgradeLevel > 0 ? `<span class="compact-tile-upg">+${item.upgradeLevel}</span>` : ''}
                  ${item.quantity > 1 ? `<span class="compact-tile-qty">×${item.quantity}</span>` : renderItemClassCornerPip(item, player.classId, 'is-br')}
                </button>`;
            })
            .join('')}</div>`;

    const compactQuestPouchHtml =
      questPouch.length > 0
        ? `
          <div class="compact-pouch-bar">
            <span class="section-heading" style="margin:0;">Keepsakes (${questPouch.length})</span>
            <div class="compact-pouch-icons">
              ${questPouch
                .map(
                  (qi) => `
                    <button
                      type="button"
                      class="compact-icon-tile compact-icon-tile-xs${inspectedQuestPouchId === qi.id && activeEquipTooltipOwner === 'inventory' ? ' is-selected' : ''}"
                      data-inspect-qp="${qi.id}"
                      data-tt-anchor="1"
                      data-tt-owner="inventory"
                      title="${esc(qi.name)}"
                    >
                      <img src="${getItemSpriteDataUrl(qi.icon)}" alt="" class="item-sprite-img" draggable="false" />
                    </button>`
                )
                .join('')}
            </div>
          </div>`
        : '';

    container.innerHTML = `
      <div class="compact-quick-bar">
        <div class="compact-quick-pill" title="${esc(tplQ?.name ?? slotQ)}">
          <span class="quick-slot-key">Q</span>
          <img src="${getItemSpriteDataUrl(slotQ)}" alt="" class="item-sprite-img quick-slot-img" draggable="false" />
          <strong>×${qtyQ}</strong>
        </div>
        <div class="compact-quick-pill" title="${esc(tplE?.name ?? slotE)}">
          <span class="quick-slot-key">E</span>
          <img src="${getItemSpriteDataUrl(slotE)}" alt="" class="item-sprite-img quick-slot-img" draggable="false" />
          <strong>×${qtyE}</strong>
        </div>
        <span class="gold-pill" style="margin-left:auto;">${player.gold}g</span>
      </div>
      <div>
        <div class="bag-section-bar">
          <h3 class="section-heading" style="margin:0;">
            Backpack (${player.inventory.length}/${MAX_INVENTORY_SIZE})${player.inventory.length >= MAX_INVENTORY_SIZE ? ' <span style="color:var(--warning)">— FULL</span>' : ''}
          </h3>
          ${renderSellJunkBtnHtml(player, true)}
        </div>
        ${renderSellAllSafetyBannerHtml(player)}
        ${bagTilesHtml}
      </div>
      ${compactQuestPouchHtml}
    `;

    bindEquipTooltipScrollDismiss(container, 'inventory');

    container.querySelectorAll<HTMLButtonElement>('[data-inspect-bag]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.inspectBag!;
        if (activeEquipTooltipOwner === 'inventory' && activeEquipTooltipKey === `bag:${id}`) {
          dismissEquipTooltip('inventory');
          return;
        }
        const item = player.inventory.find((i) => i.id === id);
        if (item) openCompactBagTooltip(item, btn);
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-inspect-qp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.inspectQp!;
        if (activeEquipTooltipOwner === 'inventory' && activeEquipTooltipKey === `qp:${id}`) {
          dismissEquipTooltip('inventory');
          return;
        }
        const qi = questPouch.find((q) => q.id === id);
        if (qi) openCompactQuestItemTooltip(qi, btn);
      });
    });

    // Re-sync live tooltip after inventory snapshot update (e.g. Lock toggle or Bind Q/E)
    if (activeEquipTooltipOwner === 'inventory') {
      if (inspectedBagItemId) {
        const live = player.inventory.find((i) => i.id === inspectedBagItemId);
        const anchor = live ? container.querySelector<HTMLButtonElement>(`[data-inspect-bag="${live.id}"]`) : null;
        if (live && anchor) openCompactBagTooltip(live, anchor);
        else dismissEquipTooltip('inventory');
      } else if (inspectedQuestPouchId) {
        const liveQi = questPouch.find((q) => q.id === inspectedQuestPouchId);
        const anchor = liveQi ? container.querySelector<HTMLButtonElement>(`[data-inspect-qp="${liveQi.id}"]`) : null;
        if (liveQi && anchor) openCompactQuestItemTooltip(liveQi, anchor);
        else dismissEquipTooltip('inventory');
      }
    }
  } else {
    const questPouchHtml = `
      <div class="quest-pouch-card">
        <div class="quick-slots-head">
          <span class="section-heading" style="margin:0;">Quest Item Pouch (${questPouch.length})</span>
          <span class="quick-slots-hint">Keepsakes never use backpack slots</span>
        </div>
        ${
          questPouch.length === 0
            ? '<div style="font-size:0.74rem; color:var(--ink-muted);">Complete quests to earn keepsake seals stored permanently here.</div>'
            : `<div class="quest-pouch-grid">${questPouch
                .map(
                  (qi) => `
                    <div class="quest-pouch-chip" title="${esc(qi.description)}">
                      <img src="${getItemSpriteDataUrl(qi.icon)}" alt="" class="item-sprite-img quick-slot-img" draggable="false" />
                      <div>
                        <strong>${esc(qi.name)}</strong>
                        <span>${esc(qi.description)}</span>
                      </div>
                    </div>`
                )
                .join('')}</div>`
        }
      </div>
    `;

    const bagCards =
      player.inventory.length === 0
        ? '<p style="color: var(--ink-muted); font-size: 0.82rem;">Your bag is empty. Hunt monsters, fish at Mirrorlake Shores, or chop timber in Whisperwood Grove!</p>'
        : player.inventory
            .map((item) => {
              const r = RARITY_TABLE[item.rarity];
              const eff = item.kind === 'equipment' ? getEffectiveItemStats(item) : {};
              const statLine = item.kind === 'equipment' ? formatStats(eff) : esc(item.description);
              const qtySuffix = item.quantity > 1 ? ` ×${item.quantity}` : '';
              const upgSuffix = item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : '';
              const tagLabel = item.kind === 'tool' ? 'Tool • Weapon' : r.label;
              const tpl = ITEM_TEMPLATES[item.templateId];
              const isQuickBindable =
                item.kind === 'consumable' && Boolean(tpl?.healHp || tpl?.healMp || tpl?.foodBuff);
              const isBoundQ = isQuickBindable && slotQ === item.templateId;
              const isBoundE = isQuickBindable && slotE === item.templateId;
              const reqStats = item.reqStats ?? tpl?.reqStats;
              const equipCheck = checkItemEquipRequirements(player, item);
              const reqStatMetLine =
                equipCheck.ok && item.kind === 'equipment' && reqStats
                  ? `<div class="item-req-line met">Req: ${CORE_STAT_KEYS.filter((k) => (reqStats[k] ?? 0) > 0)
                      .map((k) => `${reqStats[k]} ${CORE_STAT_META[k].label}`)
                      .join(' • ')} ✓</div>`
                  : '';
              const reqLine = !equipCheck.ok
                ? equipCheck.reasons.map((reason) => `<div class="item-req-line unmet">! ${esc(reason)}</div>`).join('')
                : reqStatMetLine;
              const sid = item.setId ?? tpl?.setId;
              const setBadge = sid ? `<span class="set-tag-pill" style="color:${SET_BONUS_DEFS[sid].color}">${esc(SET_BONUS_DEFS[sid].name)} Set</span>` : '';
              const scrollBadge = getItemScrollBadge(item);
              const compareHtml =
                item.kind === 'equipment' && item.slot ? renderEquipCompareHtml(player, eff, item.slot, false) : '';
              const isEquippable = equipCheck.isEquippable;
              return `
                <div class="item-card item-card-with-sprite${item.locked ? ' item-card-locked' : ''}" style="border-color: ${r.color}44">
                  ${renderItemIconTile(item.templateId, item.rarity, { upgradeLevel: item.upgradeLevel, quantity: item.quantity, viewerClassId: player.classId })}
                  <div class="item-card-content">
                    <div class="item-card-top">
                      <span class="item-name" style="color: ${r.color}">${item.locked ? `${pixelIconHtml('lock', 'px-icon-xs')} ` : ''}${esc(item.name)}${upgSuffix}${qtySuffix}</span>
                      <span class="item-card-pills">
                        ${renderItemClassBadge(item, player)}
                        <span class="item-rarity-pill" style="color: ${r.color}">${tagLabel}</span>
                      </span>
                    </div>
                    <div class="item-stats-line">${statLine}</div>
                    ${compareHtml}
                    ${renderLegendaryAspectCallout(item)}
                    ${reqLine}
                    ${scrollBadge || setBadge ? `<div class="item-meta-pills">${scrollBadge}${setBadge}</div>` : ''}
                    <div class="item-actions">
                      ${isEquippable ? `<button type="button" class="btn-secondary${equipCheck.ok ? '' : ' is-equip-blocked'}" data-equip="${item.id}">Equip</button>` : ''}
                      ${item.kind === 'consumable' ? `<button type="button" class="btn-secondary" data-use="${item.id}">Use</button>` : ''}
                      ${
                        isQuickBindable
                          ? `<button type="button" class="btn-secondary btn-bind-slot${isBoundQ ? ' is-bound' : ''}" data-bind-quick="0:${item.templateId}">${isBoundQ ? 'Slot Q ✓' : 'Bind Q'}</button>`
                          : ''
                      }
                      ${
                        isQuickBindable
                          ? `<button type="button" class="btn-secondary btn-bind-slot${isBoundE ? ' is-bound' : ''}" data-bind-quick="1:${item.templateId}">${isBoundE ? 'Slot E ✓' : 'Bind E'}</button>`
                          : ''
                      }
                      <button type="button" class="btn-secondary btn-lock-item${item.locked ? ' is-locked' : ''}" data-toggle-lock="${item.id}" title="${item.locked ? 'Unlock item' : 'Lock item to protect from selling & trading'}">${item.locked ? `${pixelIconHtml('lock', 'px-icon-xs')} Locked` : `${pixelIconHtml('unlock', 'px-icon-xs')} Lock`}</button>
                      <button type="button" class="btn-danger" data-sell="${item.id}" ${item.locked ? 'disabled title="Unlock item first"' : ''}>Sell (${item.sellValue + item.upgradeLevel * 15}g)</button>
                    </div>
                  </div>
                </div>`;
            })
            .join('');

    container.innerHTML = `
      <div class="quick-slots-card">
        <div class="quick-slots-head">
          <span class="section-heading" style="margin:0;">Quick Consumable Slots (HUD Q / E)</span>
          <span class="quick-slots-hint">Gold: <strong style="color:var(--gold-bright)">${player.gold}g</strong></span>
        </div>
        <div class="quick-slots-grid">
          <div class="quick-slot-chip">
            <span class="quick-slot-key">Q</span>
            <img src="${getItemSpriteDataUrl(slotQ)}" alt="" class="item-sprite-img quick-slot-img" draggable="false" />
            <div class="quick-slot-meta">
              <strong>${esc(tplQ?.name ?? slotQ)}</strong>
              <span>Owned: ×${qtyQ}</span>
            </div>
          </div>
          <div class="quick-slot-chip">
            <span class="quick-slot-key">E</span>
            <img src="${getItemSpriteDataUrl(slotE)}" alt="" class="item-sprite-img quick-slot-img" draggable="false" />
            <div class="quick-slot-meta">
              <strong>${esc(tplE?.name ?? slotE)}</strong>
              <span>Owned: ×${qtyE}</span>
            </div>
          </div>
        </div>
      </div>
      <div>
        <div class="bag-section-bar">
          <h3 class="section-heading" style="margin:0;">
            Backpack (${player.inventory.length} / ${MAX_INVENTORY_SIZE})${player.inventory.length >= MAX_INVENTORY_SIZE ? ' <span style="color:var(--warning)">— FULL</span>' : ''}
          </h3>
          ${renderSellJunkBtnHtml(player, false)}
        </div>
        ${renderSellAllSafetyBannerHtml(player)}
        <div style="display:flex; flex-direction:column; gap:7px;">${bagCards}</div>
      </div>
      ${questPouchHtml}
    `;
  }

  bindBagSellButtons(container, ctx, () => renderBag(container, ctx));
  container.querySelectorAll<HTMLButtonElement>('[data-toggle-lock]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.send({ type: 'toggle_lock_item', itemId: btn.dataset.toggleLock! }));
  });
  container.querySelectorAll<HTMLButtonElement>('[data-equip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.equip!;
      const targetItem = player.inventory.find((i) => i.id === targetId);
      if (targetItem) {
        const check = checkItemEquipRequirements(player, targetItem);
        if (!check.ok) {
          showEquipErrorPopup(targetItem, check.reasons);
          return;
        }
      }
      ctx.send({ type: 'equip_item', itemId: targetId });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-use]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.send({ type: 'use_item', itemId: btn.dataset.use! }));
  });
  container.querySelectorAll<HTMLButtonElement>('[data-bind-quick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [slotIdxStr, tplId] = btn.dataset.bindQuick!.split(':');
      const idx = Number(slotIdxStr);
      const next: [string, string] = [...getQuickConsumableSlots(player)] as [string, string];
      if (idx === 0 || idx === 1) {
        next[idx] = tplId;
        ctx.send({ type: 'set_quick_consumables', slots: next });
      }
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-sell]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.send({ type: 'sell_item', itemId: btn.dataset.sell! }));
  });
}

function renderForge(container: HTMLElement, ctx: ModalContext): void {
  const { player, compactPhone } = ctx;
  const allGear: Array<{ item: ItemInstance; equipped: boolean }> = [];
  for (const eq of Object.values(player.equipment)) {
    if (eq) allGear.push({ item: eq, equipped: true });
  }
  for (const inv of player.inventory) {
    if (inv.kind === 'equipment') allGear.push({ item: inv, equipped: false });
  }

  const stones = player.inventory.find((i) => i.templateId === 'starlight_stone')?.quantity ?? 0;
  const charms = player.inventory.find((i) => i.templateId === 'safe_charm')?.quantity ?? 0;

  const selected = allGear.find((g) => g.item.id === ctx.selectedForgeItemId)?.item ?? allGear[0]?.item ?? null;
  const tier = selected ? getUpgradeTier(selected.upgradeLevel) : null;

  const resultBanner = ctx.lastUpgradeResult
    ? `<div class="forge-result ${ctx.lastUpgradeResult.success ? 'ok' : 'fail'}">${esc(ctx.lastUpgradeResult.message)}</div>`
    : '';
  const scrollBanner = ctx.lastScrollResult
    ? `<div class="forge-result ${ctx.lastScrollResult.success ? 'ok' : 'fail'}">${esc(ctx.lastScrollResult.message)}</div>`
    : '';

  let forgeDetail = '<p style="color:var(--ink-muted); font-size:0.84rem;">No equipment found to upgrade.</p>';
  let scrollDetail = '';
  if (selected) {
    const r = RARITY_TABLE[selected.rarity];
    const currentStats = getEffectiveItemStats(selected);
    const nextPreview = tier
      ? getEffectiveItemStats({ ...selected, upgradeLevel: selected.upgradeLevel + 1 })
      : currentStats;
    const itemTpl = ITEM_TEMPLATES[selected.templateId];
    const slotsLeft =
      typeof selected.scrollSlotsRemaining === 'number'
        ? selected.scrollSlotsRemaining
        : itemTpl
          ? getDefaultScrollSlots(itemTpl)
          : 5;
    const scrollPassedCount = selected.scrollSuccesses ?? 0;

    const canAfford = tier !== null && player.gold >= tier.goldCost && stones >= tier.stoneCost;
    forgeDetail = `
      <div class="forge-panel">
        <div class="item-card-with-sprite" style="align-items:center;">
          ${renderItemIconTile(selected.templateId, selected.rarity, { upgradeLevel: selected.upgradeLevel, compact: compactPhone, viewerClassId: player.classId })}
          <div class="item-card-content">
            <div class="item-card-top">
              <span class="item-name" style="color:${r.color}; font-size:${compactPhone ? '0.84rem' : '0.95rem'};">
                ${esc(selected.name)} +${selected.upgradeLevel} ${tier ? `→ +${tier.targetLevel}` : '(MAX)'}
              </span>
              <span class="item-card-pills">
                ${renderItemClassBadge(selected, player)}
                <span class="item-rarity-pill" style="color:${r.color}">${r.label}</span>
              </span>
            </div>
            <div class="item-stats-line"><strong>Current:</strong> ${formatStats(currentStats)}</div>
            ${tier ? `<div class="item-stats-line" style="color:#8ae69a;"><strong>Next (+${tier.targetLevel}):</strong> ${formatStats(nextPreview)}</div>` : ''}
            ${selected.slot && player.equipment[selected.slot]?.id !== selected.id ? renderEquipCompareHtml(player, currentStats, selected.slot, compactPhone) : ''}
            ${renderLegendaryAspectCallout(selected, compactPhone)}
            <div class="item-meta-pills" style="margin-top:3px;">
              <span class="scroll-slot-pill">Scroll Slots Left: ${slotsLeft}${scrollPassedCount > 0 ? ` • Passed ×${scrollPassedCount}` : ''}</span>
              ${
                selected.imbuedRune
                  ? `<span class="rune-imbue-pill" style="border-color:${selected.imbuedRune.color}; color:${selected.imbuedRune.color};">◆ ${esc(selected.imbuedRune.name)} (${formatStats(selected.imbuedRune.stats)})</span>`
                  : ''
              }
            </div>
          </div>
        </div>
        ${
          tier
            ? `
          <div class="forge-odds-row">
            <div class="stat-box"><span>SUCCESS</span><strong>${Math.round(tier.successRate * 100)}%</strong></div>
            <div class="stat-box"><span>GOLD</span><strong>${tier.goldCost}g</strong></div>
            <div class="stat-box"><span>STONES</span><strong>${tier.stoneCost} / ${stones}</strong></div>
          </div>
          ${
            tier.downgradeOnFail
              ? `<label class="forge-checkbox">
                  <input id="forge-charm-toggle" type="checkbox" ${ctx.useSafeCharm ? 'checked' : ''} ${charms < 1 ? 'disabled' : ''} />
                  Use Warding Charm (${charms} owned)
                </label>`
              : `<div style="font-size:0.72rem; color:#8ce09b;">Safe tier (+1 to +4): Failure will NOT downgrade.</div>`
          }
          <button id="btn-forge-upgrade" type="button" class="btn-primary" ${canAfford ? '' : 'disabled'}>
            Temper to +${tier.targetLevel}
          </button>`
            : `<div style="color:var(--gold-bright); font-weight:700;">Max Enhancement (+${MAX_UPGRADE_LEVEL}) Achieved!</div>`
        }
        ${(() => {
          const canReforgeRarity = selected.rarity === 'rare' || selected.rarity === 'epic' || selected.rarity === 'mythic';
          const canAffordReforge = canReforgeRarity && player.gold >= FORGE_REFORGE_GOLD_COST && stones >= 1;
          const rcLv = player.skills?.runecrafting?.level ?? 1;
          const runeButtons = Object.values(RUNE_IMBUE_DEFS)
            .map((def) => {
              const owned = player.inventory.find((i) => i.templateId === def.templateId)?.quantity ?? 0;
              const ok = owned > 0 && rcLv >= def.reqRunecraftingLevel && player.gold >= FORGE_IMBUE_GOLD_COST;
              return `<button type="button" class="btn-secondary btn-xs" data-forge-imbue="${def.templateId}" ${ok ? '' : 'disabled'} title="${esc(def.summary)} • Requires Runecrafting Lv.${def.reqRunecraftingLevel} & ${FORGE_IMBUE_GOLD_COST}g">
                ◆ ${esc(def.name)} (×${owned})
              </button>`;
            })
            .join('');
          return `
            <div style="border-top:1px solid rgba(255,215,130,0.16); padding-top:8px; margin-top:8px;">
              <div style="font-size:0.7rem; font-weight:700; color:var(--gold-bright); margin-bottom:4px;">Skilling Gear Craft — Smithing Reforge &amp; Rune Imbue</div>
              <div class="forge-endgame-row">
                <button type="button" class="btn-secondary btn-xs" id="btn-forge-reforge" ${canAffordReforge ? '' : 'disabled'} title="Reroll Rare+ bonus affixes safely for 1 Stone + ${FORGE_REFORGE_GOLD_COST}g (+35 Smithing XP)">
                  ⚒ Reforge Affixes (${FORGE_REFORGE_GOLD_COST}g + 1 Stone)
                </button>
                ${runeButtons}
              </div>
              <div style="font-size:0.65rem; color:var(--ink-muted); margin-top:4px;">
                ${canReforgeRarity ? 'Reforge rerolls bonus stats safely without downgrading.' : 'Reforge requires Rare, Epic, or Mythic gear.'} Rune Imbues cost ${FORGE_IMBUE_GOLD_COST}g + 1 crafted Rune (RC Lv.3/5/8).
              </div>
            </div>`;
        })()}
      </div>`;

    const openForgeScrollTooltip = (sid: string, anchorEl: HTMLElement): void => {
      const stpl = ITEM_TEMPLATES[sid];
      const spec = stpl?.scrollSpec;
      if (!stpl || !spec) return;
      const owned = player.inventory.find((i) => i.templateId === sid)?.quantity ?? 0;
      const compatible = !spec.targetSlots || (selected.slot ? spec.targetSlots.includes(selected.slot) : false);
      const canApply = compatible && slotsLeft > 0 && owned > 0;
      const sr = RARITY_TABLE[stpl.defaultRarity ?? 'common'];
      inspectedForgeScrollId = sid;
      const html = `
        <div class="equip-tooltip-head">
          ${renderItemIconTile(stpl.id, stpl.defaultRarity ?? 'common', { quantity: owned > 0 ? owned : undefined, compact: true })}
          <div class="equip-tooltip-title-col">
            <div class="equip-tooltip-title-row">
              <strong style="color:${sr.color}">${esc(stpl.name)}</strong>
              <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
            </div>
            <div class="equip-tooltip-badges">
              <span class="item-rarity-pill">${Math.round(spec.successRate * 100)}% Success</span>
              <span class="item-rarity-pill">Owned ×${owned}</span>
            </div>
          </div>
        </div>
        <div class="equip-tooltip-stats">${formatStats(spec.stats)}${spec.destroyOnFailChance ? ` • ${pixelIconHtml('warning', 'px-icon-xs')} 50% Boom on fail` : ''}</div>
        ${!compatible ? `<div style="font-size:0.68rem; color:#fca5a5;">Only for ${spec.targetSlots?.join('/')}</div>` : ''}
        ${slotsLeft <= 0 ? `<div style="font-size:0.68rem; color:#fca5a5;">No scroll slots left on this item.</div>` : ''}
        <div class="equip-tooltip-actions">
          <button type="button" class="btn-primary btn-xs" data-tt-apply-scroll="${stpl.id}" ${canApply ? '' : 'disabled'}>
            Apply Scroll
          </button>
        </div>`;
      mountAnchoredTooltip({
        owner: 'forge',
        key: `forge-scroll:${sid}`,
        anchorEl,
        html,
        borderColor: sr.color,
        preferredSide: 'right',
        ariaLabel: stpl.name,
        bindEvents: (tooltipEl) => {
          tooltipEl.querySelector<HTMLButtonElement>('[data-close-tt]')?.addEventListener('click', () => {
            dismissEquipTooltip('forge');
          });
          tooltipEl.querySelector<HTMLButtonElement>('[data-tt-apply-scroll]')?.addEventListener('click', () => {
            const charmEl = container.querySelector<HTMLInputElement>('#scroll-charm-toggle');
            ctx.send({
              type: 'apply_scroll',
              itemId: selected.id,
              scrollTemplateId: sid,
              useSafeCharm: Boolean(charmEl?.checked ?? ctx.useSafeCharm)
            });
          });
        }
      });
    };

    if (compactPhone) {
      const scrollTiles = SCROLL_TEMPLATE_IDS.map((sid) => {
        const stpl = ITEM_TEMPLATES[sid];
        const spec = stpl?.scrollSpec;
        if (!stpl || !spec) return '';
        const owned = player.inventory.find((i) => i.templateId === sid)?.quantity ?? 0;
        const compatible = !spec.targetSlots || (selected.slot ? spec.targetSlots.includes(selected.slot) : false);
        const sr = RARITY_TABLE[stpl.defaultRarity ?? 'common'];
        const isSel = activeEquipTooltipOwner === 'forge' && inspectedForgeScrollId === sid;
        return `
          <button
            type="button"
            class="compact-icon-tile${isSel ? ' is-selected' : ''}${!compatible || owned === 0 ? ' is-dimmed' : ''}"
            data-inspect-scroll="${sid}"
            data-tt-anchor="1"
            data-tt-owner="forge"
            data-base-border-color="${sr.color}"
            style="border-color:${isSel ? '#ffe07d' : sr.color};"
            title="${esc(stpl.name)}"
          >
            <img src="${getItemSpriteDataUrl(stpl.id)}" alt="" class="item-sprite-img" draggable="false" />
            <span class="compact-tile-upg">${Math.round(spec.successRate * 100)}%</span>
            <span class="compact-tile-qty">×${owned}</span>
          </button>`;
      }).join('');

      scrollDetail = `
        <div class="forge-panel scroll-slotting-panel">
          <div class="quick-slots-head">
            <span class="section-heading" style="margin:0;">Scroll Slotting (${slotsLeft} Left)</span>
            <span class="quick-slots-hint">Tap scroll to apply</span>
          </div>
          ${
            charms > 0
              ? `<label class="forge-checkbox">
                  <input id="scroll-charm-toggle" type="checkbox" ${ctx.useSafeCharm ? 'checked' : ''} />
                  Protect Dark Scrolls w/ Charm (${charms})
                </label>`
              : ''
          }
          <div class="compact-icon-grid">${scrollTiles}</div>
        </div>`;
    } else {
      const scrollCards = SCROLL_TEMPLATE_IDS.map((sid) => {
        const stpl = ITEM_TEMPLATES[sid];
        const spec = stpl?.scrollSpec;
        if (!stpl || !spec) return '';
        const owned = player.inventory.find((i) => i.templateId === sid)?.quantity ?? 0;
        const compatible = !spec.targetSlots || (selected.slot ? spec.targetSlots.includes(selected.slot) : false);
        const canApply = compatible && slotsLeft > 0 && owned > 0;
        const sr = RARITY_TABLE[stpl.defaultRarity ?? 'common'];
        return `
          <div class="scroll-apply-card${!compatible ? ' scroll-incompatible' : ''}" style="border-color:${sr.color}44;">
            ${renderItemIconTile(stpl.id, stpl.defaultRarity ?? 'common', { quantity: owned > 0 ? owned : undefined, compact: true })}
            <div class="scroll-apply-body">
              <div class="item-card-top">
                <strong style="color:${sr.color}; font-size:0.77rem;">${esc(stpl.name)}</strong>
                <span class="item-rarity-pill">${Math.round(spec.successRate * 100)}% • ×${owned}</span>
              </div>
              <div class="item-stats-line">${formatStats(spec.stats)}${spec.destroyOnFailChance ? ` • ${pixelIconHtml('warning', 'px-icon-xs')} 50% Boom on fail` : ''}</div>
              ${!compatible ? `<div style="font-size:0.67rem; color:#fca5a5;">Only for ${spec.targetSlots?.join('/')}</div>` : ''}
            </div>
            <button type="button" class="btn-secondary btn-xs" data-apply-scroll="${sid}" ${canApply ? '' : 'disabled'}>
              Apply
            </button>
          </div>`;
      }).join('');

      scrollDetail = `
        <div class="forge-panel scroll-slotting-panel">
          <div class="quick-slots-head">
            <span class="section-heading" style="margin:0;">Scroll Slotting (${slotsLeft} Slots Remaining)</span>
            <span class="quick-slots-hint">Buy scrolls at Quartermaster or loot bosses</span>
          </div>
          ${
            charms > 0
              ? `<label class="forge-checkbox">
                  <input id="scroll-charm-toggle" type="checkbox" ${ctx.useSafeCharm ? 'checked' : ''} />
                  Protect Dark Chaos Scrolls with Warding Charm (${charms} owned)
                </label>`
              : ''
          }
          <div class="scroll-apply-grid">${scrollCards}</div>
        </div>`;
    }

    // Store reference on container dataset via closure helper below
    (container as HTMLElement & { __openForgeScrollTooltip?: (sid: string, el: HTMLElement) => void }).__openForgeScrollTooltip =
      openForgeScrollTooltip;
  }

  const gearPickerHtml = `
    <div>
      <h3 class="section-heading">${compactPhone ? `Pick Gear (${allGear.length})` : `Select Equipment (${allGear.length})`}</h3>
      <div class="compact-icon-grid">
        ${allGear
          .map(({ item, equipped }) => {
            const r = RARITY_TABLE[item.rarity];
            const active = selected?.id === item.id;
            return `
              <button
                type="button"
                class="compact-icon-tile${active ? ' is-selected' : ''}"
                data-pick-forge="${item.id}"
                style="border-color:${active ? '#ffe07d' : r.color};"
                title="${esc(item.name)}${item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}${equipped ? ' (Equipped)' : ' (Bag)'}"
              >
                <img src="${getItemSpriteDataUrl(item.templateId)}" alt="" class="item-sprite-img" draggable="false" />
                ${equipped ? '<span class="compact-tile-key">EQ</span>' : ''}
                ${item.upgradeLevel > 0 ? `<span class="compact-tile-upg">+${item.upgradeLevel}</span>` : ''}
                ${renderItemClassCornerPip(item, player.classId, 'is-br')}
              </button>`;
          })
          .join('')}
      </div>
    </div>`;

  container.innerHTML = `
    <div style="display:flex; justify-content:space-between; font-size:0.76rem; color:var(--ink-muted);">
      <span>Gold: <strong style="color:var(--gold-bright)">${player.gold}g</strong></span>
      <span>Stones: <strong style="color:#6fe6ff">${stones}</strong></span>
      <span>Charms: <strong style="color:#8ae69a">${charms}</strong></span>
    </div>
    ${resultBanner}
    ${scrollBanner}
    ${gearPickerHtml}
    ${forgeDetail}
    ${scrollDetail}
  `;

  bindEquipTooltipScrollDismiss(container, 'forge');

  const charmCheckbox = container.querySelector<HTMLInputElement>('#forge-charm-toggle');
  const scrollCharmCheckbox = container.querySelector<HTMLInputElement>('#scroll-charm-toggle');
  charmCheckbox?.addEventListener('change', () => ctx.onToggleSafeCharm(charmCheckbox.checked));
  scrollCharmCheckbox?.addEventListener('change', () => ctx.onToggleSafeCharm(scrollCharmCheckbox.checked));

  container.querySelector('#btn-forge-upgrade')?.addEventListener('click', () => {
    if (!selected) return;
    ctx.send({
      type: 'upgrade_item',
      itemId: selected.id,
      useSafeCharm: Boolean(charmCheckbox?.checked ?? ctx.useSafeCharm)
    });
  });

  container.querySelector('#btn-forge-reforge')?.addEventListener('click', () => {
    if (!selected) return;
    ctx.send({ type: 'forge_reforge_item', itemId: selected.id });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-forge-imbue]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!selected) return;
      const runeTemplateId = btn.dataset.forgeImbue;
      if (!runeTemplateId) return;
      ctx.send({ type: 'forge_imbue_rune', itemId: selected.id, runeTemplateId });
    });
  });

  const openScrollTt = (
    container as HTMLElement & { __openForgeScrollTooltip?: (sid: string, el: HTMLElement) => void }
  ).__openForgeScrollTooltip;

  container.querySelectorAll<HTMLButtonElement>('[data-inspect-scroll]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sid = btn.dataset.inspectScroll!;
      if (activeEquipTooltipOwner === 'forge' && activeEquipTooltipKey === `forge-scroll:${sid}`) {
        dismissEquipTooltip('forge');
      } else {
        openScrollTt?.(sid, btn);
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-apply-scroll]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!selected) return;
      const scrollId = btn.dataset.applyScroll;
      if (!scrollId) return;
      ctx.send({
        type: 'apply_scroll',
        itemId: selected.id,
        scrollTemplateId: scrollId,
        useSafeCharm: Boolean(scrollCharmCheckbox?.checked ?? ctx.useSafeCharm)
      });
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-pick-forge]').forEach((btn) => {
    btn.addEventListener('click', () => {
      dismissEquipTooltip('forge');
      ctx.onSelectForgeItem(btn.dataset.pickForge!);
    });
  });

  if (compactPhone && activeEquipTooltipOwner === 'forge' && inspectedForgeScrollId && openScrollTt) {
    const anchor = container.querySelector<HTMLButtonElement>(`[data-inspect-scroll="${inspectedForgeScrollId}"]`);
    if (anchor) {
      openScrollTt(inspectedForgeScrollId, anchor);
    } else {
      dismissEquipTooltip('forge');
    }
  }
}

const JOB_INSTRUCTOR_INFO: Record<ClassId, { npcId: string; name: string; shortName: string; hall: string }> = {
  knight: {
    npcId: 'npc_instructor_knight',
    name: 'Sir Gareth (Knight Master)',
    shortName: 'Sir Gareth',
    hall: 'Knight Fortress'
  },
  wizard: {
    npcId: 'npc_instructor_wizard',
    name: 'Archmage Selene (Wizard Master)',
    shortName: 'Archmage Selene',
    hall: 'Arcane Tower'
  },
  ranger: {
    npcId: 'npc_instructor_ranger',
    name: 'Huntmaster Cael (Bowman Master)',
    shortName: 'Huntmaster Cael',
    hall: 'Archery Tower'
  }
};

const TREE_TIER_LOCK_SVG =
  '<span class="ability-tree-tier-lock-icon" aria-hidden="true"><svg viewBox="0 0 16 16" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="7.2" width="9" height="6.8" rx="1.5"/><path d="M5.5 7.2V5.2a2.5 2.5 0 0 1 5 0v2"/></svg></span>';

function renderSpells(container: HTMLElement, ctx: ModalContext): void {
  const { player, compactPhone, abilitiesTab } = ctx;
  const cls = CLASS_DEFS[player.classId];
  const instructor = JOB_INSTRUCTOR_INFO[player.classId];
  const jobTier = getPlayerJobTier(player);
  const subDef = player.subClass ? SUBCLASS_DEFS[player.subClass] : null;
  const unspentSp = Math.max(0, Math.floor(player.unspentSp ?? 0));

  const tabsHtml = `
    <div class="talents-tabs" role="tablist" aria-label="Abilities Tabs">
      <button type="button" role="tab" class="talents-tab-btn${abilitiesTab === 'bars' ? ' active' : ''}" data-abilities-tab="bars" id="tab-abilities-bars">
        Abilities &amp; Bars
      </button>
      <button type="button" role="tab" class="talents-tab-btn${abilitiesTab === 'tree' ? ' active' : ''}" data-abilities-tab="tree" id="tab-abilities-tree">
        Ability Tree${unspentSp > 0 ? ` <span class="tab-badge">${unspentSp}</span>` : ''}
      </button>
    </div>
  `;

  if (abilitiesTab === 'tree') {
    renderAbilityTreeView(container, ctx, tabsHtml);
    return;
  }

  if (activeEquipTooltipOwner === 'spells' && activeEquipTooltipKey?.startsWith('tree-node:')) {
    dismissEquipTooltip('spells');
  }

  const beginnerSpells = getBeginnerSpells();
  const firstJobSpells = getFirstJobSpellsForClass(player.classId);
  const secondJobSpells = getSecondJobSpellsForClass(player.classId, player.subClass);
  const allVisibleSpells: SpellDef[] = [...beginnerSpells, ...firstJobSpells, ...secondJobSpells];
  const equippedBasic = getEquippedBasicAttack(player);
  const equippedBasicVis = getBasicAttackVisual(equippedBasic.id);
  const classBasicAttacks = getBasicAttacksForClass(player.classId, player.subClass);

  const bars = getPlayerActionBars(player);
  const activeBarIdx = Math.max(0, Math.min(bars.length - 1, player.activeActionBar ?? 0));
  const selBar = Math.max(0, Math.min(bars.length - 1, ctx.selectedActionBarIdx));
  const selSlot = Math.max(0, Math.min(2, ctx.selectedActionSlotIdx));
  const currentEntry = bars[selBar]?.[selSlot] ?? '';

  const getSpellLockReason = (sp: SpellDef): string => {
    const tier = sp.jobTier ?? (sp.classId === 'beginner' ? 0 : sp.requiredSubClass ? 2 : 1);
    if (tier === 1 && jobTier < 1) {
      return `1st Job (${cls.name}) • Lv.${sp.unlockLevel}`;
    }
    if (tier === 2 && !player.subClass) {
      return `2nd Job • Lv.${SUBCLASS_UNLOCK_LEVEL}`;
    }
    if (sp.requiredSubClass && sp.requiredSubClass !== player.subClass) {
      return `${SUBCLASS_DEFS[sp.requiredSubClass].name} 2nd Job`;
    }
    return `Unlocks Lv.${sp.unlockLevel}`;
  };

  const getBasicLockReason = (atk: BasicAttackDef): string => {
    if (atk.jobTier === 1 && jobTier < 1) {
      return `1st Job (${cls.name}) • Lv.${atk.unlockLevel}`;
    }
    if (atk.jobTier === 2 && !player.subClass) {
      return `2nd Job • Lv.${SUBCLASS_UNLOCK_LEVEL}`;
    }
    if (atk.requiredSubClass && atk.requiredSubClass !== player.subClass) {
      return `${SUBCLASS_DEFS[atk.requiredSubClass].name} 2nd Job`;
    }
    return `Unlocks Lv.${atk.unlockLevel}`;
  };

  const getBasicTierLabel = (tier: JobTier): string =>
    tier === 0 ? 'Starter' : tier === 1 ? '1st Job' : '2nd Job';

  const getSpellKindTag = (sp: SpellDef): string =>
    sp.kind === 'party_buff'
      ? '<span class="spell-role-tag tag-party">Party Buff</span>'
      : sp.kind === 'aura_circle'
        ? '<span class="spell-role-tag tag-circle">Ground Circle</span>'
        : sp.kind === 'self_buff'
          ? '<span class="spell-role-tag tag-self">Self Buff</span>'
          : '';

  const getSpellSubTag = (sp: Pick<SpellDef, 'requiredSubClass'>): string =>
    sp.requiredSubClass
      ? `<span class="spell-role-tag tag-job" style="border-color:${SUBCLASS_DEFS[sp.requiredSubClass].color}88; color:${SUBCLASS_DEFS[sp.requiredSubClass].color}">${esc(SUBCLASS_DEFS[sp.requiredSubClass].name)}</span>`
      : '';

  const mainAttackBarHtml = `
    <div class="ab-main-attack-bar" style="border-color:${equippedBasicVis.rim}66;">
      <span class="ab-editor-orb" style="background:radial-gradient(circle at 30% 25%, ${equippedBasicVis.bg2}, ${equippedBasicVis.bg} 82%); border-color:${equippedBasicVis.rim}; color:${equippedBasicVis.fg};">${equippedBasicVis.iconSvg}</span>
      <div class="ab-main-attack-meta">
        <div class="ab-main-attack-title-row">
          <span class="spell-role-tag tag-main-atk">MAIN ATTACK</span>
          <strong style="color:${equippedBasicVis.rim}">${esc(equippedBasic.name)}</strong>
          <span class="item-rarity-pill">${getBasicTierLabel(equippedBasic.jobTier)}</span>
        </div>
        <div class="ab-main-attack-sub">
          ${equippedBasic.mode === 'melee' ? 'Melee' : 'Ranged'} • Range ${equippedBasic.range}t • ${Math.round(equippedBasic.powerMultiplier * 100)}% Power${equippedBasic.extraCrit ? ` • +${equippedBasic.extraCrit}% Crit` : ''} — Tap any Main Attack below to swap
        </div>
      </div>
    </div>
  `;

  const jobSections: Array<{
    key: string;
    title: string;
    subtitle: string;
    accent: string;
    statusHtml: string;
    basicAttacks: BasicAttackDef[];
    spells: SpellDef[];
  }> = [
    {
      key: 'starter',
      title: 'Starter Abilities',
      subtitle: 'Beginner • Lv.1–9',
      accent: '#d6cbb5',
      statusHtml: '<span class="ab-job-pill is-unlocked">Unlocked</span>',
      basicAttacks: classBasicAttacks.filter((a) => a.jobTier === 0),
      spells: beginnerSpells
    },
    {
      key: 'job1',
      title: `1st Job — ${cls.name}`,
      subtitle: `Lv.${FIRST_JOB_UNLOCK_LEVEL}–29`,
      accent: cls.accentColor,
      statusHtml:
        jobTier >= 1
          ? '<span class="ab-job-pill is-unlocked">Active Job</span>'
          : player.level >= FIRST_JOB_UNLOCK_LEVEL
            ? `<span class="ab-job-pill is-ready-instructor" title="Visit ${esc(instructor.name)} inside Valenhold's ${esc(instructor.hall)} to advance!">Visit ${esc(instructor.shortName)}</span>`
            : `<span class="ab-job-pill is-locked">Lv.${FIRST_JOB_UNLOCK_LEVEL} Required</span>`,
      basicAttacks: classBasicAttacks.filter((a) => a.jobTier === 1),
      spells: firstJobSpells
    },
    {
      key: 'job2',
      title: `2nd Job — ${subDef ? subDef.name : 'Specialization'}`,
      subtitle: `Lv.${SUBCLASS_UNLOCK_LEVEL}+`,
      accent: subDef ? subDef.color : '#facc15',
      statusHtml:
        subDef
          ? '<span class="ab-job-pill is-unlocked">Mastered</span>'
          : jobTier >= 1 && player.level >= SUBCLASS_UNLOCK_LEVEL
            ? `<span class="ab-job-pill is-ready-instructor" title="Visit ${esc(instructor.name)} inside Valenhold's ${esc(instructor.hall)} to choose your 2nd Job!">Visit ${esc(instructor.shortName)}</span>`
            : `<span class="ab-job-pill is-locked">Lv.${SUBCLASS_UNLOCK_LEVEL} Required</span>`,
      basicAttacks: classBasicAttacks.filter((a) => a.jobTier === 2),
      spells: secondJobSpells
    }
  ];

  const barsHtml = bars
    .map((bar, bIdx) => {
      const isActive = bIdx === activeBarIdx;
      const slotsHtml = [0, 1, 2]
        .map((sIdx) => {
          const entryId = bar[sIdx] ?? '';
          const vis = getAbilityVisual(entryId);
          const isSelected = bIdx === selBar && sIdx === selSlot;
          const sp = entryId && SPELLS[entryId] ? SPELLS[entryId] : null;
          const subLabel = vis
            ? vis.isPotion && vis.itemId
              ? `×${getPotionQuantity(player, vis.itemId)}`
              : sp
                ? `${sp.mpCost}mp`
                : ''
            : 'Tap to bind';

          const orbHtml = vis
            ? `<span class="ab-editor-orb" style="background:radial-gradient(circle at 30% 25%, ${vis.bg2}, ${vis.bg} 82%); border-color:${vis.rim}; color:${vis.fg};">${vis.iconSvg}</span>`
            : `<span class="ab-editor-orb ab-editor-orb-empty">${SVG_ICONS.plus}</span>`;

          return `
            <button
              type="button"
              class="ab-editor-slot${isSelected ? ' selected' : ''}"
              data-select-slot="${bIdx}:${sIdx}"
            >
              ${orbHtml}
              <span class="ab-editor-slot-meta">
                <span class="ab-editor-slot-num">Slot ${sIdx + 1}</span>
                <strong class="ab-editor-slot-name">${vis ? esc(vis.short) : 'Empty'}</strong>
                <span class="ab-editor-slot-sub">${esc(subLabel)}</span>
              </span>
            </button>
          `;
        })
        .join('');

      const customName = (ctx.actionBarNames?.[bIdx] ?? '').trim();
      return `
        <div class="ab-bar-card${isActive ? ' active-bar' : ''}">
          <div class="ab-bar-header">
            <div class="ab-bar-title-group">
              <strong>Bar ${bIdx + 1}</strong>
              <input
                type="text"
                class="ab-bar-name-input"
                data-bar-name="${bIdx}"
                maxlength="12"
                placeholder="${bIdx === 0 ? 'Solo' : bIdx === 1 ? 'Boss' : 'Label...'}"
                value="${esc(customName)}"
                aria-label="Label for Action Bar ${bIdx + 1}"
              />
              ${
                isActive
                  ? '<span class="ab-active-pill">Active</span>'
                  : `<button type="button" class="ab-mini-btn" data-activate-bar="${bIdx}">Use</button>`
              }
            </div>
            ${
              bars.length > 1
                ? `<button type="button" class="ab-remove-btn" data-remove-bar="${bIdx}">Remove</button>`
                : ''
            }
          </div>
          <div class="ab-bar-slots">${slotsHtml}</div>
        </div>
      `;
    })
    .join('');

  const bindableConsumables = getAllBindableConsumables();

  if (compactPhone) {
    const openCompactSpellTooltip = (entryId: string, anchorEl: HTMLElement): void => {
      const basicAtk = entryId.startsWith('basic:') ? BASIC_ATTACKS[entryId.slice(6)] ?? null : null;
      const sp = !basicAtk ? allVisibleSpells.find((s) => s.id === entryId) ?? null : null;
      const pot = !basicAtk && !sp ? bindableConsumables.find((p) => p.id === entryId) ?? null : null;
      if (!basicAtk && !sp && !pot) return;
      inspectedSpellEntryId = entryId;

      let html = '';
      let borderColor = '#e5b864';
      let ariaLabel = 'Ability Details';

      if (basicAtk) {
        const unlocked = isBasicAttackUnlockedForPlayer(player, basicAtk);
        const vis = getBasicAttackVisual(basicAtk.id);
        const isEquipped = equippedBasic.id === basicAtk.id;
        borderColor = isEquipped ? '#4ade80' : vis.rim;
        ariaLabel = basicAtk.name;
        html = `
          <div class="equip-tooltip-head">
            <span class="ab-editor-orb" style="background:radial-gradient(circle at 30% 25%, ${vis.bg2}, ${vis.bg} 82%); border-color:${vis.rim}; color:${vis.fg};">${vis.iconSvg}</span>
            <div class="equip-tooltip-title-col">
              <div class="equip-tooltip-title-row">
                <strong style="color:${unlocked ? vis.rim : 'var(--ink-muted)'}">${esc(basicAtk.name)}</strong>
                <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
              </div>
              <div class="equip-tooltip-badges">
                <span class="spell-role-tag tag-main-atk">Main Attack</span>
                <span class="item-rarity-pill">Range ${basicAtk.range}t • ${Math.round(basicAtk.powerMultiplier * 100)}%</span>
                ${getSpellSubTag(basicAtk)}
              </div>
            </div>
          </div>
          <div class="equip-tooltip-stats">${esc(basicAtk.description)}</div>
          <div class="equip-tooltip-actions">
            ${
              isEquipped
                ? '<span class="skill-node-state state-active">ACTIVE MAIN ATTACK ✓</span>'
                : unlocked
                  ? `<button type="button" class="btn-primary btn-xs" data-tt-set-basic="${basicAtk.id}">Equip as Main Attack</button>`
                  : `<span class="item-rarity-pill" style="color:#fca5a5;">${esc(getBasicLockReason(basicAtk))}</span>`
            }
          </div>`;
      } else if (sp) {
        const unlocked = isSpellUnlockedForPlayer(player, sp);
        const vis = getAbilityVisual(sp.id)!;
        const isBoundHere = currentEntry === sp.id;
        borderColor = vis.rim;
        ariaLabel = sp.name;
        html = `
          <div class="equip-tooltip-head">
            <span class="ab-editor-orb" style="background:radial-gradient(circle at 30% 25%, ${vis.bg2}, ${vis.bg} 82%); border-color:${vis.rim}; color:${vis.fg};">${vis.iconSvg}</span>
            <div class="equip-tooltip-title-col">
              <div class="equip-tooltip-title-row">
                <strong style="color:${unlocked ? vis.rim : 'var(--ink-muted)'}">${esc(sp.name)}</strong>
                <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
              </div>
              <div class="equip-tooltip-badges">
                <span class="item-rarity-pill">${sp.mpCost} MP • ${(sp.cooldownMs / 1000).toFixed(1)}s</span>
                ${getSpellSubTag(sp)}${getSpellKindTag(sp)}
              </div>
            </div>
          </div>
          <div class="equip-tooltip-stats">${esc(sp.description)}</div>
          <div class="equip-tooltip-actions">
            ${
              unlocked
                ? `<button type="button" class="btn-primary btn-xs" data-tt-bind-entry="${sp.id}">
                     ${isBoundHere ? `Bound on Bar ${selBar + 1} · Slot ${selSlot + 1} ✓` : `Bind to Bar ${selBar + 1} · Slot ${selSlot + 1}`}
                   </button>`
                : `<span class="item-rarity-pill" style="color:#fca5a5;">${esc(getSpellLockReason(sp))}</span>`
            }
          </div>`;
      } else if (pot) {
        const qty = pot.itemId ? getPotionQuantity(player, pot.itemId) : 0;
        const tpl = pot.itemId ? ITEM_TEMPLATES[pot.itemId] : undefined;
        const isBoundHere = currentEntry === pot.id;
        borderColor = pot.rim;
        ariaLabel = pot.name;
        html = `
          <div class="equip-tooltip-head">
            <span class="ab-editor-orb" style="background:radial-gradient(circle at 30% 25%, ${pot.bg2}, ${pot.bg} 82%); border-color:${pot.rim}; color:${pot.fg};">${pot.iconSvg}</span>
            <div class="equip-tooltip-title-col">
              <div class="equip-tooltip-title-row">
                <strong style="color:${pot.rim}">${esc(pot.name)}</strong>
                <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
              </div>
              <div class="equip-tooltip-badges">
                <span class="item-rarity-pill">Owned ×${qty}</span>
              </div>
            </div>
          </div>
          <div class="equip-tooltip-stats">${esc(tpl?.description ?? 'Consumable item')}</div>
          <div class="equip-tooltip-actions">
            <button type="button" class="btn-primary btn-xs" data-tt-bind-entry="${pot.id}">
              ${isBoundHere ? `Bound Here ✓` : `Bind to Bar ${selBar + 1} · Slot ${selSlot + 1}`}
            </button>
          </div>`;
      }

      mountAnchoredTooltip({
        owner: 'spells',
        key: `spell:${entryId}`,
        anchorEl,
        html,
        borderColor,
        preferredSide: 'right',
        ariaLabel,
        bindEvents: (tooltipEl) => {
          tooltipEl.querySelector<HTMLButtonElement>('[data-close-tt]')?.addEventListener('click', () => {
            dismissEquipTooltip('spells');
          });
          tooltipEl.querySelector<HTMLButtonElement>('[data-tt-set-basic]')?.addEventListener('click', () => {
            const attackId = tooltipEl.querySelector<HTMLButtonElement>('[data-tt-set-basic]')?.dataset.ttSetBasic;
            if (attackId) ctx.send({ type: 'set_basic_attack', attackId });
          });
          tooltipEl.querySelector<HTMLButtonElement>('[data-tt-bind-entry]')?.addEventListener('click', () => {
            const nextBars = bars.map((b) => [...b]);
            nextBars[selBar][selSlot] = entryId;
            ctx.send({
              type: 'set_action_bars',
              actionBars: nextBars,
              activeActionBar: selBar
            });
          });
        }
      });
    };

    const compactJobSectionsHtml = jobSections
      .map((sec) => {
        const basicTiles = sec.basicAttacks
          .map((atk) => {
            const unlocked = isBasicAttackUnlockedForPlayer(player, atk);
            const vis = getBasicAttackVisual(atk.id);
            const isEquipped = equippedBasic.id === atk.id;
            const entryKey = `basic:${atk.id}`;
            const isSel = activeEquipTooltipOwner === 'spells' && inspectedSpellEntryId === entryKey;
            return `
              <button
                type="button"
                class="compact-orb-tile is-basic-attack${isSel ? ' is-selected' : ''}${isEquipped ? ' is-bound' : ''}${unlocked ? '' : ' is-dimmed'}"
                data-inspect-spell="${entryKey}"
                data-tt-anchor="1"
                data-tt-owner="spells"
                title="${esc(atk.name)} (Main Attack)"
              >
                <span class="compact-orb-main-tag">MAIN</span>
                <span class="ab-editor-orb compact-orb-sm" style="background:radial-gradient(circle at 30% 25%, ${vis.bg2}, ${vis.bg} 82%); border-color:${vis.rim}; color:${vis.fg};">${vis.iconSvg}</span>
                <span class="compact-orb-label">${esc(vis.short)}</span>
                <span class="compact-orb-sub">${isEquipped ? 'Active' : unlocked ? `${atk.range}t` : `Lv${atk.unlockLevel}`}</span>
              </button>`;
          })
          .join('');
        const tiles = sec.spells
          .map((sp) => {
            const unlocked = isSpellUnlockedForPlayer(player, sp);
            const vis = getAbilityVisual(sp.id)!;
            const isBoundHere = currentEntry === sp.id;
            const isSel = activeEquipTooltipOwner === 'spells' && inspectedSpellEntryId === sp.id;
            return `
              <button
                type="button"
                class="compact-orb-tile${isSel ? ' is-selected' : ''}${isBoundHere ? ' is-bound' : ''}${unlocked ? '' : ' is-dimmed'}"
                data-inspect-spell="${sp.id}"
                data-tt-anchor="1"
                data-tt-owner="spells"
                title="${esc(sp.name)}"
              >
                <span class="ab-editor-orb compact-orb-sm" style="background:radial-gradient(circle at 30% 25%, ${vis.bg2}, ${vis.bg} 82%); border-color:${vis.rim}; color:${vis.fg};">${vis.iconSvg}</span>
                <span class="compact-orb-label">${esc(vis.short)}</span>
                <span class="compact-orb-sub">${unlocked ? `${sp.mpCost}m` : `Lv${sp.unlockLevel}`}</span>
              </button>`;
          })
          .join('');
        return `
          <div class="ab-job-section" data-job-section="${sec.key}">
            <div class="ab-job-section-head" style="border-left-color:${sec.accent};">
              <div>
                <strong style="color:${sec.accent}">${esc(sec.title)}</strong>
                <span class="ab-job-section-sub">${esc(sec.subtitle)}</span>
              </div>
              ${sec.statusHtml}
            </div>
            <div class="compact-orb-grid">${basicTiles}${tiles}</div>
          </div>`;
      })
      .join('');

    const compactPotTiles = bindableConsumables
      .map((pot) => {
        const qty = pot.itemId ? getPotionQuantity(player, pot.itemId) : 0;
        const isBoundHere = currentEntry === pot.id;
        const isSel = activeEquipTooltipOwner === 'spells' && inspectedSpellEntryId === pot.id;
        return `
          <button
            type="button"
            class="compact-orb-tile${isSel ? ' is-selected' : ''}${isBoundHere ? ' is-bound' : ''}${qty === 0 ? ' is-dimmed' : ''}"
            data-inspect-spell="${pot.id}"
            data-tt-anchor="1"
            data-tt-owner="spells"
            title="${esc(pot.name)}"
          >
            <span class="ab-editor-orb compact-orb-sm" style="background:radial-gradient(circle at 30% 25%, ${pot.bg2}, ${pot.bg} 82%); border-color:${pot.rim}; color:${pot.fg};">${pot.iconSvg}</span>
            <span class="compact-orb-label">${esc(pot.short)}</span>
            <span class="compact-orb-sub">×${qty}</span>
          </button>`;
      })
      .join('');

    container.innerHTML = `
      ${tabsHtml}
      ${mainAttackBarHtml}
      <div class="ab-bars-list">${barsHtml}</div>
      <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
        <button
          type="button"
          id="btn-add-action-bar"
          class="btn-secondary btn-xs"
          ${bars.length >= MAX_ACTION_BARS ? 'disabled' : ''}
        >
          + Bar (${bars.length}/${MAX_ACTION_BARS})
        </button>
        ${
          currentEntry
            ? '<button type="button" class="ab-remove-btn" data-bind-entry="">Clear Slot</button>'
            : ''
        }
      </div>
      <div class="compact-inspector-hint">Tap any orb to inspect, swap your Main Attack, or bind to Bar ${selBar + 1} · Slot ${selSlot + 1}.</div>
      ${compactJobSectionsHtml}
      <div class="ab-job-section" data-job-section="consumables">
        <div class="ab-job-section-head" style="border-left-color:#f5b041;">
          <div>
            <strong style="color:#f5b041">Consumables</strong>
            <span class="ab-job-section-sub">Optional Action Bar Bind</span>
          </div>
        </div>
        <div class="compact-orb-grid">${compactPotTiles}</div>
      </div>
    `;

    bindEquipTooltipScrollDismiss(container, 'spells');

    container.querySelectorAll<HTMLButtonElement>('[data-inspect-spell]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.inspectSpell!;
        if (activeEquipTooltipOwner === 'spells' && activeEquipTooltipKey === `spell:${id}`) {
          dismissEquipTooltip('spells');
        } else {
          openCompactSpellTooltip(id, btn);
        }
      });
    });

    if (activeEquipTooltipOwner === 'spells' && inspectedSpellEntryId) {
      const anchor = container.querySelector<HTMLButtonElement>(`[data-inspect-spell="${inspectedSpellEntryId}"]`);
      if (anchor) {
        openCompactSpellTooltip(inspectedSpellEntryId, anchor);
      } else {
        dismissEquipTooltip('spells');
      }
    }
  } else {
    const desktopJobSectionsHtml = jobSections
      .map((sec) => {
        const basicCardsHtml = sec.basicAttacks
          .map((atk) => {
            const unlocked = isBasicAttackUnlockedForPlayer(player, atk);
            const vis = getBasicAttackVisual(atk.id);
            const isEquipped = equippedBasic.id === atk.id;
            const badgeText = !unlocked
              ? getBasicLockReason(atk)
              : isEquipped
                ? 'Active Main Attack ✓'
                : `Set Main • Range ${atk.range}t`;
            return `
              <button
                type="button"
                class="ab-palette-card ab-basic-attack-card${isEquipped ? ' bound-here' : ''}${unlocked ? '' : ' locked'}"
                data-set-basic-attack="${atk.id}"
                ${unlocked && !isEquipped ? '' : 'disabled'}
              >
                <span class="ab-editor-orb" style="background:radial-gradient(circle at 30% 25%, ${vis.bg2}, ${vis.bg} 82%); border-color:${vis.rim}; color:${vis.fg};">${vis.iconSvg}</span>
                <span class="ab-palette-body">
                  <span class="ab-palette-top">
                    <strong style="color:${unlocked ? vis.rim : 'var(--ink-muted)'}">${esc(atk.name)} <span class="spell-role-tag tag-main-atk">Main Attack</span> ${getSpellSubTag(atk)}</strong>
                    <span class="item-rarity-pill">${esc(badgeText)}</span>
                  </span>
                  <span class="ab-palette-desc">${esc(atk.description)}</span>
                </span>
              </button>
            `;
          })
          .join('');
        const cardsHtml = sec.spells
          .map((sp) => {
            const unlocked = isSpellUnlockedForPlayer(player, sp);
            const vis = getAbilityVisual(sp.id)!;
            const isBoundHere = currentEntry === sp.id;
            const boundElsewhere = !isBoundHere && bars.some((b) => b.includes(sp.id));
            const badgeText = !unlocked
              ? getSpellLockReason(sp)
              : isBoundHere
                ? 'Bound Here'
                : boundElsewhere
                  ? 'Bound'
                  : `${sp.mpCost} MP • ${(sp.cooldownMs / 1000).toFixed(1)}s`;
            return `
              <button
                type="button"
                class="ab-palette-card${isBoundHere ? ' bound-here' : ''}${unlocked ? '' : ' locked'}"
                data-bind-entry="${sp.id}"
                ${unlocked ? '' : 'disabled'}
              >
                <span class="ab-editor-orb" style="background:radial-gradient(circle at 30% 25%, ${vis.bg2}, ${vis.bg} 82%); border-color:${vis.rim}; color:${vis.fg};">${vis.iconSvg}</span>
                <span class="ab-palette-body">
                  <span class="ab-palette-top">
                    <strong style="color:${unlocked ? vis.rim : 'var(--ink-muted)'}">${esc(sp.name)} ${getSpellSubTag(sp)}${getSpellKindTag(sp)}</strong>
                    <span class="item-rarity-pill">${esc(badgeText)}</span>
                  </span>
                  <span class="ab-palette-desc">${esc(sp.description)}</span>
                </span>
              </button>
            `;
          })
          .join('');
        return `
          <div class="ab-job-section" data-job-section="${sec.key}">
            <div class="ab-job-section-head" style="border-left-color:${sec.accent};">
              <div>
                <strong style="color:${sec.accent}">${esc(sec.title)}</strong>
                <span class="ab-job-section-sub">${esc(sec.subtitle)}</span>
              </div>
              ${sec.statusHtml}
            </div>
            <div class="ab-palette-list">${basicCardsHtml}${cardsHtml}</div>
          </div>`;
      })
      .join('');

    const potionCardsHtml = bindableConsumables
      .map((pot) => {
        const qty = pot.itemId ? getPotionQuantity(player, pot.itemId) : 0;
        const tpl = pot.itemId ? ITEM_TEMPLATES[pot.itemId] : undefined;
        const isBoundHere = currentEntry === pot.id;
        return `
          <button
            type="button"
            class="ab-palette-card ab-palette-compact${isBoundHere ? ' bound-here' : ''}"
            data-bind-entry="${pot.id}"
          >
            <span class="ab-editor-orb" style="background:radial-gradient(circle at 30% 25%, ${pot.bg2}, ${pot.bg} 82%); border-color:${pot.rim}; color:${pot.fg};">${pot.iconSvg}</span>
            <span class="ab-palette-body">
              <span class="ab-palette-top">
                <strong style="color:${pot.rim}">${esc(pot.name)}</strong>
                <span class="item-rarity-pill">×${qty}</span>
              </span>
              <span class="ab-palette-desc">${esc(tpl?.description ?? 'Consumable item')}</span>
            </span>
          </button>
        `;
      })
      .join('');

    container.innerHTML = `
      ${tabsHtml}
      <div class="ab-editor-intro">
        <p>
          Swap your <strong>Main Attack</strong> across <strong>Starter</strong>, <strong>1st Job (Lv.${FIRST_JOB_UNLOCK_LEVEL})</strong>, and <strong>2nd Job (Lv.${SUBCLASS_UNLOCK_LEVEL})</strong>, or bind abilities to any 3-slot Action Bar.
        </p>
        <button
          type="button"
          id="btn-add-action-bar"
          class="btn-secondary ab-add-bar-btn"
          ${bars.length >= MAX_ACTION_BARS ? 'disabled' : ''}
        >
          + Add Action Bar (${bars.length}/${MAX_ACTION_BARS})
        </button>
      </div>

      ${mainAttackBarHtml}

      <div class="ab-bars-list">${barsHtml}</div>

      <div class="ab-palette-section">
        <div class="ab-palette-header">
          <h3 class="section-heading">Bind to Action Bar ${selBar + 1} · Slot ${selSlot + 1}</h3>
          ${
            currentEntry
              ? '<button type="button" class="ab-remove-btn" data-bind-entry="">Clear Slot</button>'
              : ''
          }
        </div>
        ${desktopJobSectionsHtml}
        <div class="ab-job-section" data-job-section="consumables" style="margin-top:8px;">
          <div class="ab-job-section-head" style="border-left-color:#f5b041;">
            <div>
              <strong style="color:#f5b041">Consumables</strong>
              <span class="ab-job-section-sub">Optional Action Bar Bind</span>
            </div>
          </div>
          <div class="ab-palette-grid">${potionCardsHtml}</div>
        </div>
      </div>
    `;
  }

  container.querySelectorAll<HTMLButtonElement>('[data-abilities-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      dismissEquipTooltip('spells');
      const next = btn.dataset.abilitiesTab as AbilitiesTabMode;
      if (next) ctx.onSetAbilitiesTab(next);
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-select-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [b, s] = btn.dataset.selectSlot!.split(':').map(Number);
      ctx.onSelectActionSlot(b, s);
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-activate-bar]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.activateBar!);
      ctx.onSelectActionSlot(idx, 0);
      ctx.send({ type: 'set_active_action_bar', index: idx });
    });
  });

  container.querySelector<HTMLButtonElement>('#btn-add-action-bar')?.addEventListener('click', () => {
    if (bars.length >= MAX_ACTION_BARS) return;
    const nextBars = [...bars.map((b) => [...b]), ['', '', '']];
    const newBarIdx = nextBars.length - 1;
    ctx.onSelectActionSlot(newBarIdx, 0);
    ctx.send({ type: 'set_action_bars', actionBars: nextBars, activeActionBar: newBarIdx });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-remove-bar]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (bars.length <= 1) return;
      const rmIdx = Number(btn.dataset.removeBar!);
      const nextBars = bars.map((b) => [...b]).filter((_, idx) => idx !== rmIdx);
      const nextActive = Math.min(activeBarIdx, nextBars.length - 1);
      ctx.onSelectActionSlot(Math.min(selBar, nextBars.length - 1), selSlot);
      ctx.send({ type: 'set_action_bars', actionBars: nextBars, activeActionBar: nextActive });
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-bind-entry]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const entryId = btn.dataset.bindEntry ?? '';
      const nextBars = bars.map((b) => [...b]);
      nextBars[selBar][selSlot] = entryId;
      ctx.send({ type: 'set_action_bars', actionBars: nextBars, activeActionBar: selBar });
    });
  });

  container.querySelectorAll<HTMLInputElement>('[data-bar-name]').forEach((inp) => {
    inp.addEventListener('change', () => {
      const idx = Number(inp.dataset.barName);
      if (Number.isFinite(idx)) {
        ctx.onRenameActionBar(idx, inp.value.trim().slice(0, 12));
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-set-basic-attack]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const attackId = btn.dataset.setBasicAttack;
      if (attackId) ctx.send({ type: 'set_basic_attack', attackId });
    });
  });
}

function renderAbilityTreeView(container: HTMLElement, ctx: ModalContext, tabsHtml: string): void {
  const { player } = ctx;
  const cls = CLASS_DEFS[player.classId];
  const instructor = JOB_INSTRUCTOR_INFO[player.classId];
  const unspentSp = Math.max(0, Math.floor(player.unspentSp ?? 0));
  const jobTier = getPlayerJobTier(player);
  const subDef = player.subClass ? SUBCLASS_DEFS[player.subClass] : null;
  const spScroll = player.inventory.find((i) => i.templateId === 'sp_reset_scroll');

  if (lastTreePlayerId !== player.id) {
    lastTreePlayerId = player.id;
    treeTierTab = null;
  }

  const tier1Locked = jobTier < 1;
  const tier2Locked = jobTier < 2 || !subDef;
  const maxUnlockedTier: JobTier = !tier2Locked ? 2 : !tier1Locked ? 1 : 0;
  const rawTier: JobTier = treeTierTab ?? maxUnlockedTier;
  const activeTreeTier: JobTier = (rawTier > maxUnlockedTier ? maxUnlockedTier : rawTier) as JobTier;
  if (treeTierTab !== null && treeTierTab > maxUnlockedTier) {
    treeTierTab = maxUnlockedTier;
  }

  if (activeEquipTooltipOwner === 'spells' && activeEquipTooltipKey && !activeEquipTooltipKey.startsWith('tree-node:')) {
    dismissEquipTooltip('spells');
  }

  const starterBranches = getSkillBranchesForTier(player.classId, 0);
  const firstJobBranches = getSkillBranchesForTier(player.classId, 1);
  const secondJobBranches = getSkillBranchesForTier(player.classId, 2, player.subClass);
  const allVisibleBranches = [...starterBranches, ...firstJobBranches, ...secondJobBranches];
  const tierBranches =
    activeTreeTier === 0 ? starterBranches : activeTreeTier === 1 ? firstJobBranches : secondJobBranches;
  const allNodes = getSkillNodesForClass(player.classId, player.subClass);

  const spent0 = getTierPointsSpent(player, 0);
  const max0 = getTierMaxPoints(player.classId, 0);
  const spent1 = getTierPointsSpent(player, 1);
  const max1 = getTierMaxPoints(player.classId, 1);
  const spent2 = getTierPointsSpent(player, 2);
  const max2 = subDef ? getTierMaxPoints(player.classId, 2, subDef.id) : 14;

  const openTreeNodeTooltip = (nodeId: string, anchorEl: HTMLElement): void => {
    const node = allNodes.find((n) => n.id === nodeId);
    if (!node) return;
    const br = allVisibleBranches.find((b) => b.id === node.branchId);
    const accent = br?.accent ?? '#f2c15a';
    const vis = getSkillNodeVisual(node.id, accent);
    const rank = getSkillRank(player, node.id);
    const check = canAllocateSkillNode(player, node.id);
    const maxed = rank >= node.maxRank;
    const rival = node.exclusiveGroup
      ? allNodes.find((other) => other.id !== node.id && other.exclusiveGroup === node.exclusiveGroup)
      : undefined;
    const lockedByRival = Boolean(rival && rank === 0 && getSkillRank(player, rival.id) > 0);
    const spentInBranch = getBranchPointsSpent(player, node.branchId);
    const kindLabel = node.kind === 'mutator' ? 'MUTATOR RUNE' : node.kind === 'passive' ? 'PASSIVE' : 'MASTERY';
    const pips = Array.from(
      { length: node.maxRank },
      (_, i) => `<span class="rank-pip${i < rank ? ' filled' : ''}"></span>`
    ).join('');
    inspectedTreeNodeId = nodeId;

    const html = `
      <div class="equip-tooltip-head">
        <span class="tree-node-socket tree-tt-socket is-${node.kind}" style="--node-bg:${vis.bg}; --node-bg2:${vis.bg2}; --node-rim:${vis.rim}; --node-fg:${vis.fg};">
          ${vis.iconSvg}
        </span>
        <div class="equip-tooltip-title-col">
          <div class="equip-tooltip-title-row">
            <strong style="color:${accent}">${esc(node.name)}</strong>
            <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
          </div>
          <div class="equip-tooltip-badges">
            <span class="item-rarity-pill" style="color:${node.kind === 'mutator' ? '#f4b860' : node.kind === 'passive' ? '#7dd3fc' : '#fde68a'};">${kindLabel}</span>
            <span class="item-rarity-pill">Rank ${rank}/${node.maxRank}</span>
            ${br ? `<span class="item-rarity-pill">${esc(br.name)}</span>` : ''}
          </div>
        </div>
      </div>
      <div class="tree-tt-pips-row">
        <div class="rank-pips">${pips}</div>
        <span class="tree-tt-req${spentInBranch >= node.reqBranchPoints ? ' is-met' : ''}">${
          node.reqBranchPoints > 0
            ? `1 pt/rank • Req ${node.reqBranchPoints} pt${node.reqBranchPoints === 1 ? '' : 's'} (${spentInBranch}/${node.reqBranchPoints})`
            : '1 pt/rank • Base Tier'
        }</span>
      </div>
      <div class="equip-tooltip-stats">${esc(node.description)}</div>
      ${rival ? `<div class="tree-tt-exclusive-note">Exclusive choice with <strong>${esc(rival.name)}</strong></div>` : ''}
      <div class="equip-tooltip-actions">
        ${
          maxed
            ? '<span class="skill-node-state state-active">MAX RANK ACTIVE ✓</span>'
            : lockedByRival
              ? `<span class="skill-node-state state-locked">EXCLUSIVE • LOCKED</span>`
              : check.ok
                ? `<button type="button" class="btn-primary btn-xs" data-alloc-sp="${node.id}">${
                    node.kind === 'mutator' ? 'Unlock Mutator (1 Pt)' : `+1 Rank • 1 Pt (${unspentSp} left)`
                  }</button>`
                : `<span class="tree-tt-lock-reason">${esc(check.reason ?? 'Requirements not met')}</span>`
        }
      </div>`;

    mountAnchoredTooltip({
      owner: 'spells',
      key: `tree-node:${nodeId}`,
      anchorEl,
      html,
      borderColor: maxed ? '#4ade80' : accent,
      preferredSide: 'right',
      ariaLabel: node.name,
      bindEvents: (tooltipEl) => {
        tooltipEl.querySelector<HTMLButtonElement>('[data-close-tt]')?.addEventListener('click', () => {
          dismissEquipTooltip('spells');
        });
        tooltipEl.querySelector<HTMLButtonElement>('[data-alloc-sp]')?.addEventListener('click', () => {
          ctx.send({ type: 'allocate_sp', nodeId: node.id });
        });
      }
    });
  };

  const branchCols = tierBranches
    .map((br) => {
      const spentInBranch = getBranchPointsSpent(player, br.id);
      const maxInBranch = getBranchMaxPoints(br.id);
      const nodes = allNodes.filter((n) => n.branchId === br.id);
      const mastery = nodes.find((n) => n.kind === 'mastery');
      const mutators = nodes.filter((n) => n.kind === 'mutator');
      const mutLeft = mutators[0];
      const mutRight = mutators[1];
      const passive = nodes.find((n) => n.kind === 'passive');

      const lockedByJob = br.jobTier > jobTier;
      const lockedBySub = Boolean(br.requiredSubClass && br.requiredSubClass !== player.subClass);
      const lockedByLevel = (br.unlockLevel ?? 1) > player.level;
      const branchLocked = lockedByJob || lockedBySub || lockedByLevel;

      const branchPillHtml = lockedByJob
        ? `<span class="branch-pts-pill is-locked">${br.jobTier === 1 ? '1st Job' : '2nd Job'}</span>`
        : lockedBySub && br.requiredSubClass
          ? `<span class="branch-pts-pill is-locked">${esc(SUBCLASS_DEFS[br.requiredSubClass].badge)}</span>`
          : lockedByLevel
            ? `<span class="branch-pts-pill is-locked">Lv.${br.unlockLevel}</span>`
            : `<span class="branch-pts-pill${spentInBranch >= maxInBranch ? ' is-maxed' : ''}">${spentInBranch}/${maxInBranch}</span>`;

      const masteryRank = mastery ? getSkillRank(player, mastery.id) : 0;
      const mutLeftRank = mutLeft ? getSkillRank(player, mutLeft.id) : 0;
      const mutRightRank = mutRight ? getSkillRank(player, mutRight.id) : 0;
      const passiveRank = passive ? getSkillRank(player, passive.id) : 0;

      const stemTopState = masteryRank > 0 ? 'is-active' : 'is-locked';
      const forkLeftState =
        mutLeftRank > 0
          ? 'is-active'
          : mutRightRank > 0
            ? 'is-rival'
            : spentInBranch >= 1
              ? 'is-ready'
              : 'is-locked';
      const forkRightState =
        mutRightRank > 0
          ? 'is-active'
          : mutLeftRank > 0
            ? 'is-rival'
            : spentInBranch >= 1
              ? 'is-ready'
              : 'is-locked';
      const mergeLeftState =
        mutLeftRank > 0 && passiveRank > 0
          ? 'is-active'
          : mutLeftRank > 0 && spentInBranch >= 2
            ? 'is-ready'
            : mutRightRank > 0
              ? 'is-rival'
              : 'is-locked';
      const mergeRightState =
        mutRightRank > 0 && passiveRank > 0
          ? 'is-active'
          : mutRightRank > 0 && spentInBranch >= 2
            ? 'is-ready'
            : mutLeftRank > 0
              ? 'is-rival'
              : 'is-locked';
      const spineBypassState =
        spentInBranch >= 2 && mutLeftRank === 0 && mutRightRank === 0
          ? passiveRank > 0
            ? 'is-active'
            : 'is-ready'
          : 'is-hidden';
      const stemBottomState = passiveRank > 0 ? 'is-active' : spentInBranch >= 2 ? 'is-ready' : 'is-locked';

      const renderTreeNode = (node: (typeof nodes)[number], leftPct: number, topPct: number): string => {
        const rank = getSkillRank(player, node.id);
        const check = canAllocateSkillNode(player, node.id);
        const maxed = rank >= node.maxRank;
        const lockedByRival =
          Boolean(node.exclusiveGroup) &&
          rank === 0 &&
          allNodes.some(
            (other) => other.id !== node.id && other.exclusiveGroup === node.exclusiveGroup && getSkillRank(player, other.id) > 0
          );
        const vis = getSkillNodeVisual(node.id, br.accent);
        const isSel = activeEquipTooltipOwner === 'spells' && inspectedTreeNodeId === node.id;
        const statusClass = maxed
          ? 'is-maxed'
          : lockedByRival
            ? 'is-rival-locked'
            : rank > 0
              ? check.ok
                ? 'is-invested is-available'
                : 'is-invested'
              : check.ok
                ? 'is-available'
                : 'is-locked';

        return `
          <button
            type="button"
            class="tree-node-btn ${statusClass}${isSel ? ' is-selected' : ''}"
            data-tree-node="${node.id}"
            data-node-kind="${node.kind}"
            data-tt-anchor="1"
            data-tt-owner="spells"
            style="left:${leftPct}%; top:${topPct}%; --node-bg:${vis.bg}; --node-bg2:${vis.bg2}; --node-rim:${vis.rim}; --node-fg:${vis.fg}; --branch-accent:${br.accent};"
            title="${esc(node.name)} (${rank}/${node.maxRank})"
            aria-label="${esc(node.name)} (${rank}/${node.maxRank})"
          >
            <span class="tree-node-socket is-${node.kind}">
              ${vis.iconSvg}
              ${check.ok && !maxed ? '<span class="tree-node-plus" aria-hidden="true">+</span>' : ''}
              ${lockedByRival ? '<span class="tree-node-rival-x" aria-hidden="true">✕</span>' : ''}
              <span class="tree-node-rank-pill">${rank}/${node.maxRank}</span>
            </span>
            <span class="tree-node-label">${esc(vis.short)}</span>
          </button>`;
      };

      return `
        <div class="ability-tree-branch${branchLocked ? ' is-branch-locked' : ''}" style="--branch-accent:${br.accent};">
          <div class="ability-tree-branch-head">
            <strong class="ability-tree-branch-title" style="color:${br.accent}">${esc(br.name)}</strong>
            ${branchPillHtml}
          </div>
          <div class="ability-tree-stage">
            <svg class="ability-tree-edges" viewBox="0 0 160 220" preserveAspectRatio="none" aria-hidden="true">
              <path class="tree-edge ${stemTopState}" d="M 80 29 L 80 72" />
              <path class="tree-edge ${forkLeftState}" d="M 80 72 C 80 86, 40 78, 40 100" />
              <path class="tree-edge ${forkRightState}" d="M 80 72 C 80 86, 120 78, 120 100" />
              <line class="tree-edge-or-line" x1="60" y1="100" x2="100" y2="100" />
              <path class="tree-edge tree-edge-bypass ${spineBypassState}" d="M 80 72 L 80 138" />
              <path class="tree-edge ${mergeLeftState}" d="M 40 100 C 40 126, 80 122, 80 138" />
              <path class="tree-edge ${mergeRightState}" d="M 120 100 C 120 126, 80 122, 80 138" />
              <path class="tree-edge ${stemBottomState}" d="M 80 138 L 80 170" />
            </svg>
            <span class="tree-or-pill" style="left:50%; top:45.5%;">OR</span>
            ${mastery ? renderTreeNode(mastery, 50, 16.5) : ''}
            ${mutLeft ? renderTreeNode(mutLeft, 25, 49) : ''}
            ${mutRight ? renderTreeNode(mutRight, 75, 49) : ''}
            ${passive ? renderTreeNode(passive, 50, 81) : ''}
          </div>
        </div>`;
    })
    .join('');

  const gridColsClass = tierBranches.length <= 2 || tierBranches.length === 4 ? ' is-cols-2' : '';
  const tierSubtitle =
    activeTreeTier === 0
      ? 'Starter Trees (Lv.1–9) • 20 pts max'
      : activeTreeTier === 1
        ? `${cls.name} 1st Job Trees (Lv.10–29) • 42 pts max`
        : `${subDef ? subDef.name : '2nd Job'} Trees (Lv.30+) • ${max2} pts max`;

  container.innerHTML = `
    ${tabsHtml}
    <div class="talents-body">
      <div class="talents-banner ability-tree-top-bar">
        <div>
          <div class="talents-banner-title">Ability Points: <strong style="color:#c084fc">${unspentSp}</strong></div>
          <div class="talents-banner-sub">${esc(tierSubtitle)} • +2 pts every level</div>
        </div>
        <div class="talents-banner-actions">
          ${spScroll ? `<button type="button" class="btn-secondary btn-xs" id="btn-use-sp-reset">Reset (×${spScroll.quantity})</button>` : '<span class="talents-hint-pill">Reset Scroll at Quartermaster</span>'}
        </div>
      </div>
      <div class="ability-tree-tier-tabs" role="tablist" aria-label="Ability Tree Job Tier">
        <button type="button" role="tab" class="ability-tree-tier-btn${activeTreeTier === 0 ? ' active' : ''}" data-tree-tier="0">
          <span>Starter</span>
          <span class="ability-tree-tier-count">${spent0}/${max0}</span>
        </button>
        <button
          type="button"
          role="tab"
          class="ability-tree-tier-btn${activeTreeTier === 1 ? ' active' : ''}${tier1Locked ? ' is-tier-locked' : ''}"
          data-tree-tier="1"
          ${tier1Locked ? `disabled aria-disabled="true" title="Unlock 1st Job (${esc(cls.name)}) at Lv.${FIRST_JOB_UNLOCK_LEVEL} via ${esc(instructor.shortName)} in ${esc(instructor.hall)}"` : ''}
        >
          <span>1st Job</span>
          <span class="ability-tree-tier-count">${tier1Locked ? `${TREE_TIER_LOCK_SVG}Lv.${FIRST_JOB_UNLOCK_LEVEL}` : `${spent1}/${max1}`}</span>
        </button>
        <button
          type="button"
          role="tab"
          class="ability-tree-tier-btn${activeTreeTier === 2 ? ' active' : ''}${tier2Locked ? ' is-tier-locked' : ''}"
          data-tree-tier="2"
          ${tier2Locked ? `disabled aria-disabled="true" title="Unlock 2nd Job at Lv.${SUBCLASS_UNLOCK_LEVEL} via ${esc(instructor.shortName)} in ${esc(instructor.hall)}"` : ''}
        >
          <span>2nd Job</span>
          <span class="ability-tree-tier-count">${tier2Locked ? `${TREE_TIER_LOCK_SVG}Lv.${SUBCLASS_UNLOCK_LEVEL}` : `${spent2}/${max2}`}</span>
        </button>
      </div>
      <div class="ability-tree-grid${gridColsClass}">${branchCols}</div>
    </div>
  `;

  bindEquipTooltipScrollDismiss(container, 'spells');

  container.querySelectorAll<HTMLButtonElement>('[data-abilities-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      dismissEquipTooltip('spells');
      const next = btn.dataset.abilitiesTab as AbilitiesTabMode;
      if (next) ctx.onSetAbilitiesTab(next);
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-tree-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      const nextTier = Number(btn.dataset.treeTier) as JobTier;
      if (nextTier > maxUnlockedTier) return;
      dismissEquipTooltip('spells');
      if (nextTier === 0 || nextTier === 1 || nextTier === 2) {
        treeTierTab = nextTier;
        renderSpells(container, ctx);
      }
    });
  });

  container.querySelector<HTMLButtonElement>('#btn-use-sp-reset')?.addEventListener('click', () => {
    if (spScroll) {
      dismissEquipTooltip('spells');
      ctx.send({ type: 'use_item', itemId: spScroll.id });
    }
  });

  container.querySelectorAll<HTMLButtonElement>('[data-tree-node]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nodeId = btn.dataset.treeNode;
      if (!nodeId) return;
      if (activeEquipTooltipOwner === 'spells' && activeEquipTooltipKey === `tree-node:${nodeId}`) {
        dismissEquipTooltip('spells');
      } else {
        openTreeNodeTooltip(nodeId, btn);
      }
    });
  });

  if (activeEquipTooltipOwner === 'spells' && inspectedTreeNodeId) {
    const anchor = container.querySelector<HTMLButtonElement>(`[data-tree-node="${inspectedTreeNodeId}"]`);
    if (anchor) {
      openTreeNodeTooltip(inspectedTreeNodeId, anchor);
    } else {
      dismissEquipTooltip('spells');
    }
  }
}

let partyModalTab: 'party' | 'lfg' = 'party';
type LfgActivityKey = 'pq' | 'rift' | 'trial' | 'world_boss' | 'open_world';
let lfgActivityFilter: 'all' | LfgActivityKey = 'all';

const LFG_ACTIVITY_META: Array<{ id: LfgActivityKey; label: string }> = [
  { id: 'pq', label: 'Party Quests' },
  { id: 'rift', label: 'Arcane Rifts' },
  { id: 'trial', label: 'Endless Trial' },
  { id: 'world_boss', label: 'World Boss' },
  { id: 'open_world', label: 'Open World' }
];

function renderPartyAndPq(container: HTMLElement, ctx: ModalContext): void {
  const { player, parties, pendingPartyInvites, nearbyPlayers } = ctx;
  const myParty = parties.find((p) => p.id === player.partyId) ?? null;
  const isLeader = Boolean(myParty && myParty.leaderId === player.id);
  const lfgParties = parties
    .filter((p) => Boolean(p.lfg))
    .sort((a, b) => (b.lfg?.postedAt ?? 0) - (a.lfg?.postedAt ?? 0));

  const partyTabBarHtml = `
    <div class="talents-tabs" role="tablist">
      <button type="button" role="tab" class="talents-tab-btn${partyModalTab === 'party' ? ' active' : ''}" data-party-tab="party">
        Party &amp; Dungeons
      </button>
      <button type="button" role="tab" class="talents-tab-btn${partyModalTab === 'lfg' ? ' active' : ''}" data-party-tab="lfg">
        Party Finder (${lfgParties.length})
      </button>
    </div>
  `;

  if (partyModalTab === 'lfg') {
    const canPost = !myParty || isLeader;
    const myLfg = myParty?.lfg ?? null;
    const filterPillsHtml = [
      `<button type="button" class="hs-cat-pill${lfgActivityFilter === 'all' ? ' active' : ''}" data-lfg-filter="all">All (${lfgParties.length})</button>`,
      ...LFG_ACTIVITY_META.map((a) => {
        const count = lfgParties.filter((p) => p.lfg?.activity === a.id).length;
        return `<button type="button" class="hs-cat-pill${lfgActivityFilter === a.id ? ' active' : ''}" data-lfg-filter="${a.id}">${esc(a.label)}${count > 0 ? ` (${count})` : ''}</button>`;
      })
    ].join('');

    const visibleListings =
      lfgActivityFilter === 'all'
        ? lfgParties
        : lfgParties.filter((p) => p.lfg?.activity === lfgActivityFilter);

    const listingsHtml =
      visibleListings.length === 0
        ? `<div class="pq-card" style="color:var(--ink-muted); font-size:0.78rem;">No open listings match this filter yet. Post your own group above so nearby and online heroes can 1-tap join!</div>`
        : visibleListings
            .map((p) => {
              const lfg = p.lfg!;
              const actLabel = LFG_ACTIVITY_META.find((a) => a.id === lfg.activity)?.label ?? lfg.activity;
              const isMine = myParty?.id === p.id;
              const isFull = p.members.length >= MAX_PARTY_SIZE;
              const tooLow = !isMine && player.level < lfg.minLevel;
              const membersPills = p.members
                .map((m) => {
                  const subName = m.subClass ? SUBCLASS_DEFS[m.subClass]?.name : CLASS_DEFS[m.classId].name;
                  return `<span class="item-rarity-pill">${m.id === p.leaderId ? '★ ' : ''}${esc(m.name)} Lv.${m.level} ${esc(subName)}</span>`;
                })
                .join('');
              return `
                <div class="pq-card" style="border-color:${isMine ? 'var(--gold-bright)' : 'rgba(255,215,130,0.22)'};">
                  <div class="pq-card-head">
                    <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                      <span class="lfg-activity-pill is-${lfg.activity}">${esc(actLabel)}</span>
                      <strong>${esc(p.name)}</strong>
                    </div>
                    <span class="item-rarity-pill" style="color:${isFull ? '#f87171' : '#6ee787'};">${p.members.length}/${MAX_PARTY_SIZE} • Lv.${lfg.minLevel}+</span>
                  </div>
                  ${lfg.note ? `<div class="item-stats-line" style="color:var(--ink-main);">“${esc(lfg.note)}”</div>` : ''}
                  <div style="display:flex; flex-wrap:wrap; gap:4px; margin-top:4px;">${membersPills}</div>
                  <div class="item-actions" style="margin-top:8px;">
                    ${
                      isMine
                        ? isLeader
                          ? `<button type="button" class="btn-danger btn-xs" id="btn-lfg-unlist-inline">Remove Listing</button>`
                          : `<span class="item-rarity-pill" style="color:var(--gold-bright);">Your Current Party</span>`
                        : `<button type="button" class="btn-primary btn-xs" data-lfg-join="${p.id}" ${isFull || tooLow ? 'disabled' : ''}>
                             ${isFull ? 'Party Full' : tooLow ? `Requires Lv.${lfg.minLevel}+` : 'Join Group'}
                           </button>`
                    }
                  </div>
                </div>`;
            })
            .join('');

    container.innerHTML = `
      ${partyTabBarHtml}
      <div class="pq-card lfg-form-card">
        <div class="pq-card-head">
          <strong>${myLfg ? 'Manage Your Party Finder Listing' : 'Post a Group to Party Finder'}</strong>
          ${myLfg ? `<span class="item-rarity-pill" style="color:#6ee787;">Live</span>` : ''}
        </div>
        ${
          canPost
            ? `
          <form id="lfg-post-form" class="lfg-form-card">
            <div class="lfg-form-row">
              <select id="lfg-activity-select" class="lfg-select" aria-label="Activity">
                ${LFG_ACTIVITY_META.map(
                  (a) =>
                    `<option value="${a.id}"${(myLfg?.activity ?? 'pq') === a.id ? ' selected' : ''}>${esc(a.label)}</option>`
                ).join('')}
              </select>
              <input id="lfg-min-level" class="lfg-level-input" type="number" min="1" max="60" value="${myLfg?.minLevel ?? Math.max(1, player.level - 3)}" title="Minimum Level" placeholder="Min Lv" />
              <input id="lfg-note-input" class="lfg-note-input" type="text" maxlength="60" placeholder="Note (e.g. Fast Rift Tier 2, Need Tank)..." value="${esc(myLfg?.note ?? '')}" />
            </div>
            <div class="item-actions" style="margin:0;">
              <button type="submit" class="btn-primary btn-xs">${myLfg ? 'Update Listing' : 'Post to Party Finder'}</button>
              ${myLfg ? `<button type="button" class="btn-danger btn-xs" id="btn-lfg-unlist">Unlist</button>` : ''}
            </div>
          </form>`
            : `<div class="item-stats-line">Only the Party Leader can post or update your party’s listing.</div>`
        }
      </div>
      <div class="hs-cat-group">${filterPillsHtml}</div>
      <div style="display:flex; flex-direction:column; gap:8px;">${listingsHtml}</div>
    `;

    container.querySelectorAll<HTMLButtonElement>('[data-party-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        partyModalTab = btn.dataset.partyTab === 'lfg' ? 'lfg' : 'party';
        renderPartyAndPq(container, ctx);
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-lfg-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        lfgActivityFilter = (btn.dataset.lfgFilter as 'all' | LfgActivityKey) ?? 'all';
        renderPartyAndPq(container, ctx);
      });
    });
    container.querySelector<HTMLFormElement>('#lfg-post-form')?.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const actEl = container.querySelector<HTMLSelectElement>('#lfg-activity-select');
      const lvEl = container.querySelector<HTMLInputElement>('#lfg-min-level');
      const noteEl = container.querySelector<HTMLInputElement>('#lfg-note-input');
      const activity = (actEl?.value as LfgActivityKey) ?? 'pq';
      const minLevel = Math.max(1, Math.min(60, Math.floor(Number(lvEl?.value) || 1)));
      const note = noteEl?.value.trim() ?? '';
      ctx.send({ type: 'party_set_lfg', lfg: { activity, minLevel, note } });
    });
    const unlistHandler = () => ctx.send({ type: 'party_set_lfg', lfg: null });
    container.querySelector('#btn-lfg-unlist')?.addEventListener('click', unlistHandler);
    container.querySelector('#btn-lfg-unlist-inline')?.addEventListener('click', unlistHandler);
    container.querySelectorAll<HTMLButtonElement>('[data-lfg-join]').forEach((btn) => {
      btn.addEventListener('click', () => ctx.send({ type: 'party_join', partyId: btn.dataset.lfgJoin! }));
    });
    return;
  }

  const currentSizeInZone = myParty
    ? myParty.members.filter((m) => m.zoneId === player.zoneId).length
    : 1;
  const activeBonusPct = getPartyXpBonusPct(currentSizeInZone);

  const xpScalePills = [1, 2, 3, 4]
    .map((n) => {
      const bonus = getPartyXpBonusPct(n);
      const mult = getPartyXpPoolMultiplier(n);
      const eachPct = Math.round((mult / n) * 100);
      const isCurrent = myParty ? currentSizeInZone === n : n === 1;
      return `
        <div class="party-xp-tier${isCurrent ? ' is-active' : ''}">
          <span class="party-xp-size">${n}/${MAX_PARTY_SIZE}</span>
          <strong class="party-xp-bonus">${bonus === 0 ? 'Base' : `+${bonus}% Pool`}</strong>
          <span class="party-xp-each">${eachPct}% each</span>
        </div>`;
    })
    .join('');

  const xpScaleCard = `
    <div class="party-xp-card">
      <div class="quick-slots-head" style="margin-bottom:6px;">
        <span style="font-size:0.78rem; font-weight:700; color:var(--gold-bright);">Cooperative Party XP Scaling (Max ${MAX_PARTY_SIZE})</span>
        <span class="item-rarity-pill" style="color:${activeBonusPct > 0 ? '#4ade80' : 'var(--ink-muted)'};">
          ${activeBonusPct > 0 ? `Active: +${activeBonusPct}% Pool` : 'Solo (100%)'}
        </span>
      </div>
      <div class="party-xp-grid">${xpScalePills}</div>
      <div class="item-stats-line" style="margin-top:6px;">
        XP splits across party allies in the same zone — bigger parties earn a bigger bonus pool and auto-share party buffs!
      </div>
    </div>`;

  const incomingInvitesHtml =
    pendingPartyInvites.length > 0
      ? `
        <div class="pq-card" style="border-color:#38bdf8;">
          <div class="pq-card-head">
            <strong style="color:#7dd3fc;">Incoming Party Invites (${pendingPartyInvites.length})</strong>
          </div>
          <div style="display:flex; flex-direction:column; gap:6px;">
            ${pendingPartyInvites
              .map(
                (inv) => `
                <div class="social-row">
                  <div>
                    <strong>${esc(inv.partyName)}</strong>
                    <div class="item-stats-line">Invited by ${esc(inv.inviterName)} (${inv.memberCount}/${MAX_PARTY_SIZE})</div>
                  </div>
                  <div class="item-actions" style="margin:0;">
                    <button type="button" class="btn-primary btn-xs" data-accept-party="${inv.partyId}">Accept</button>
                    <button type="button" class="btn-secondary btn-xs" data-decline-party="${inv.partyId}">Decline</button>
                  </div>
                </div>`
              )
              .join('')}
          </div>
        </div>`
      : '';

  const invitableNearby = nearbyPlayers.filter(
    (p) => p.id !== player.id && (!myParty || !myParty.members.some((m) => m.id === p.id))
  );
  const canInvite = !myParty || (isLeader && myParty.members.length < MAX_PARTY_SIZE);
  const inviteControlsHtml = canInvite
    ? `
      <form id="party-invite-form" class="social-inline-form">
        <input id="party-invite-input" type="text" maxlength="20" placeholder="Invite player by name..." autocomplete="off" />
        <button type="submit" class="btn-primary btn-xs">Invite</button>
      </form>
      ${
        invitableNearby.length > 0
          ? `<div class="nearby-quick-row">
              <span class="nearby-quick-label">Nearby:</span>
              ${invitableNearby
                .slice(0, 6)
                .map(
                  (p) =>
                    `<button type="button" class="btn-secondary btn-xs" data-quick-party-invite="${esc(p.name)}">+ ${esc(p.name)} (Lv.${p.level})</button>`
                )
                .join('')}
            </div>`
          : ''
      }`
    : '';

  const partySection = myParty
    ? `
      <div class="pq-card" style="border-color:var(--gold-bright);">
        <div class="pq-card-head">
          <strong>${esc(myParty.name)}</strong>
          <span class="item-rarity-pill" style="color:var(--gold-bright);">${myParty.members.length} / ${MAX_PARTY_SIZE}</span>
        </div>
        <div class="social-roster-list">
          ${myParty.members
            .map((m) => {
              const subName = m.subClass ? SUBCLASS_DEFS[m.subClass]?.name : null;
              const hpPct = Math.max(0, Math.min(100, Math.round((m.hp / Math.max(1, m.maxHp)) * 100)));
              const sameZone = m.zoneId === player.zoneId;
              return `
                <div class="social-roster-row">
                  <div class="social-roster-main">
                    <div class="social-roster-name">
                      <strong>${esc(m.name)}</strong>
                      ${m.id === myParty.leaderId ? '<span class="rank-pill rank-leader">★ Leader</span>' : ''}
                      <span class="item-rarity-pill">Lv.${m.level} ${esc(subName ?? CLASS_DEFS[m.classId].name)}</span>
                      <span class="zone-sync-pill${sameZone ? ' is-same' : ''}">${sameZone ? 'In Zone' : esc(m.zoneId)}</span>
                    </div>
                    <div class="skill-xp-track" style="height:6px; margin-top:4px;">
                      <div class="skill-xp-fill" style="width:${hpPct}%; background:#4ade80;"></div>
                    </div>
                  </div>
                  ${
                    isLeader && m.id !== player.id
                      ? `<div class="item-actions" style="margin:0;">
                          <button type="button" class="btn-secondary btn-xs" data-party-promote="${m.id}">Promote</button>
                          <button type="button" class="btn-danger btn-xs" data-party-kick="${m.id}">Kick</button>
                        </div>`
                      : ''
                  }
                </div>`;
            })
            .join('')}
        </div>
        ${inviteControlsHtml}
        <div class="item-actions" style="margin-top:8px;">
          ${
            isLeader && myParty.members.length >= 2
              ? `<button type="button" class="btn-primary btn-xs" id="btn-party-ready-check">✓ Ready Check</button>`
              : ''
          }
          <button type="button" class="btn-danger btn-xs" id="btn-party-leave">Leave Party</button>
        </div>
      </div>`
    : `
      <div class="pq-card">
        <div class="item-stats-line">Create a party (up to ${MAX_PARTY_SIZE} heroes) or invite an online hero directly to start earning scaling Party XP bonuses!</div>
        <div class="item-actions">
          <button type="button" class="btn-primary" style="height:36px; padding:0 14px; font-size:0.8rem;" id="btn-party-create">Create Party</button>
        </div>
        ${inviteControlsHtml}
        ${
          parties.length > 0
            ? `<div style="display:flex; flex-direction:column; gap:6px; margin-top:8px;">
                <div style="font-size:0.74rem; color:var(--ink-muted); font-weight:700;">Open Parties:</div>
                ${parties
                  .map(
                    (p) => `
                  <div class="social-row">
                    <span style="font-size:0.78rem;"><strong>${esc(p.name)}</strong> (${p.members.length}/${MAX_PARTY_SIZE})</span>
                    <button type="button" class="btn-secondary btn-xs" data-join-party="${p.id}" ${p.members.length >= MAX_PARTY_SIZE ? 'disabled' : ''}>${p.members.length >= MAX_PARTY_SIZE ? 'Full' : 'Join'}</button>
                  </div>`
                  )
                  .join('')}
              </div>`
            : `<div style="font-size:0.74rem; color:var(--ink-muted); margin-top:4px;">No open parties yet — create one, invite a friend, or enter a Party Quest solo!</div>`
        }
      </div>`;

  const isMultiPartyLeader = Boolean(myParty && isLeader && myParty.members.length >= 2);
  const highestRift = player.highestRiftTier ?? 0;
  const maxUnlockedTier = Math.min(MAX_RIFT_TIER, highestRift + 1);
  const riftCards = RIFT_TIERS.map((cfg) => {
    const locked = cfg.tier > maxUnlockedTier;
    const cleared = cfg.tier <= highestRift;
    const minRarityMeta = RARITY_TABLE[cfg.minRewardRarity];
    return `
      <div class="pq-card rift-tier-card${locked ? ' is-locked' : cleared ? ' is-cleared' : ''}">
        <div class="pq-card-head">
          <strong>${esc(cfg.name)}</strong>
          <span class="item-rarity-pill" style="color:${cleared ? '#6ee787' : locked ? '#94a3b8' : '#f59e0b'}">
            ${cleared ? 'Cleared ✓' : locked ? `Clear Tier ${cfg.tier - 1}` : `Rec. Lv.${cfg.recommendedLevel}`}
          </span>
        </div>
        <div class="item-stats-line">
          Multi-chamber dungeon • Fog-of-War Minimap • ${cfg.eliteAffixCount}-Affix Elites • Shrines • Gilded Goblin
        </div>
        <div class="item-stats-line" style="color:var(--gold-bright);">
          Clear Bounty: +${cfg.rewardXp} XP • +${cfg.rewardGold}g • +${cfg.rewardStones} Stones • Scroll • Guaranteed
          <span style="color:${minRarityMeta.color}; font-weight:700;">${minRarityMeta.label}+</span> Gear${cfg.minRewardRarity !== 'rare' ? ' (★ Aspect)' : ''}
        </div>
        <div class="item-actions">
          ${
            isMultiPartyLeader && !locked
              ? `<button type="button" class="btn-primary" style="height:36px; padding:0 14px; font-size:0.78rem;" data-rc-rift="${cfg.tier}" data-rc-label="${esc(cfg.name)}">✓ Ready Check &amp; Enter Tier ${cfg.tier}</button>
                 <button type="button" class="btn-secondary btn-xs" data-enter-rift="${cfg.tier}">Launch Now</button>`
              : `<button type="button" class="btn-primary" style="height:36px; padding:0 14px; font-size:0.78rem;" data-enter-rift="${cfg.tier}" ${locked ? 'disabled' : ''}>
                   ${locked ? `Locked (Clear Tier ${cfg.tier - 1})` : myParty ? `Open Rift Tier ${cfg.tier} with Party` : `Enter Rift Tier ${cfg.tier}`}
                 </button>`
          }
        </div>
      </div>`;
  }).join('');

  const pqCards = PQ_LIST.map((pq) => {
    const locked = player.level < pq.minLevel;
    return `
      <div class="pq-card">
        <div class="pq-card-head">
          <strong>${esc(pq.name)}</strong>
          <span class="item-rarity-pill">Lv.${pq.minLevel}+ • ${pq.recommendedParty}</span>
        </div>
        <div class="item-stats-line">${esc(pq.description)}</div>
        <div class="item-stats-line" style="color:var(--gold-bright);">
          Rewards: +${pq.rewardXp} XP • +${pq.rewardGold}g • +${pq.rewardTokens} PQ Tokens • +${pq.rewardStones} Stones • Guaranteed ${RARITY_TABLE[pq.guaranteedMinRarity].label}+ Relic
        </div>
        <div class="item-actions">
          ${
            isMultiPartyLeader && !locked
              ? `<button type="button" class="btn-primary" style="height:38px; padding:0 14px; font-size:0.8rem;" data-rc-pq="${pq.id}" data-rc-label="${esc(pq.name)}">✓ Ready Check &amp; Launch PQ</button>
                 <button type="button" class="btn-secondary btn-xs" data-enter-pq="${pq.id}">Launch Now</button>`
              : `<button type="button" class="btn-primary" style="height:38px; padding:0 14px; font-size:0.8rem;" data-enter-pq="${pq.id}" ${locked ? 'disabled' : ''}>
                   ${locked ? `Requires Lv.${pq.minLevel}` : myParty ? 'Launch PQ with Party' : 'Enter Instanced PQ'}
                 </button>`
          }
        </div>
      </div>`;
  }).join('');

  const ownedPqTokens = getConsumableQuantity(player, 'pq_token');
  const pqShopHtml = PQ_SHOP_STOCK.map((offer) => {
    const tpl = ITEM_TEMPLATES[offer.templateId];
    if (!tpl) return '';
    const rarity: Rarity = tpl.defaultRarity ?? 'epic';
    const r = RARITY_TABLE[rarity];
    const canAfford = ownedPqTokens >= offer.tokenCost;
    const compareHtml =
      tpl.kind === 'equipment' && tpl.slot && tpl.baseStats
        ? renderEquipCompareHtml(player, tpl.baseStats, tpl.slot, false)
        : '';
    return `
      <div class="item-card item-card-with-sprite" style="border-color:${r.color}55;">
        ${renderItemIconTile(offer.templateId, rarity, { compact: true, viewerClassId: player.classId })}
        <div class="item-card-content">
          <div class="item-card-top">
            <span class="item-name" style="color:${r.color}">${esc(tpl.name)}</span>
            <span class="item-card-pills">
              ${renderItemClassBadge(tpl, player)}
              <span class="item-rarity-pill" style="color:#38bdf8;">${offer.tokenCost} PQ Tokens</span>
            </span>
          </div>
          <div class="item-stats-line">${esc(offer.note)}</div>
          ${compareHtml}
          <div class="item-stats-line" style="color:var(--ink-muted);">${esc(tpl.description)}</div>
          <div class="item-actions">
            <button type="button" class="btn-primary btn-xs" data-pq-buy="${offer.templateId}" ${canAfford ? '' : 'disabled'}>
              ${canAfford ? `Redeem (${offer.tokenCost} Tokens)` : `Need ${offer.tokenCost} Tokens`}
            </button>
          </div>
        </div>
      </div>`;
  }).join('');

  const bestWave = player.bestTrialWave ?? 0;
  const skinUnlocked = bestWave >= TRIAL_SKIN_UNLOCK_WAVE;
  const mountUnlocked = (player.ownedMounts ?? []).includes('arena_charger') || bestWave >= TRIAL_MOUNT_UNLOCK_WAVE;
  const trialModChips = TRIAL_MODIFIER_LIST.map(
    (m) =>
      `<span class="trial-mod-chip" style="border-color:${m.color}77; color:${m.color};" title="${esc(m.desc)}">${esc(m.name)}</span>`
  ).join('');

  const trialCardHtml = `
    <div class="pq-card trial-arena-card">
      <div class="pq-card-head">
        <strong style="color:#fda4af;">${pixelIconHtml('sword_cross', 'px-icon-sm')} Endless Trial Arena (Wave Challenge)</strong>
        <span class="item-rarity-pill" style="color:#fde047;">Best Wave: <strong>${bestWave}</strong></span>
      </div>
      <div class="item-stats-line">
        Battle escalating solo or party waves with rotating modifiers and a Boss Wave every 3rd round! Dodge telegraphed boss rings, cones &amp; cross beams for +20% Crit &amp; MP burst!
      </div>
      <div class="trial-milestones-row">
        <span class="trial-milestone-pill${skinUnlocked ? ' is-done' : ''}">
          ${skinUnlocked ? '✓' : pixelIconHtml('lock', 'px-icon-xs')} Wave ${TRIAL_SKIN_UNLOCK_WAVE}: ${pixelIconHtml('sword_cross', 'px-icon-xs')} Gladiator Damage Skin
        </span>
        <span class="trial-milestone-pill${mountUnlocked ? ' is-done' : ''}">
          ${mountUnlocked ? '✓' : pixelIconHtml('lock', 'px-icon-xs')} Wave ${TRIAL_MOUNT_UNLOCK_WAVE}: ${pixelIconHtml('horse', 'px-icon-xs')} Gilded Arena Charger
        </span>
      </div>
      <div class="trial-mod-list">${trialModChips}</div>
      <div class="item-actions" style="margin-top:8px;">
        ${
          isMultiPartyLeader
            ? `<button type="button" class="btn-primary" style="height:34px; padding:0 14px; font-size:0.78rem;" id="btn-rc-trial">✓ Ready Check &amp; Enter Trial</button>
               <button type="button" class="btn-secondary btn-xs" id="btn-enter-trial">Launch Now</button>`
            : `<button type="button" class="btn-primary" style="height:34px; padding:0 14px; font-size:0.78rem;" id="btn-enter-trial">${pixelIconHtml('sword_cross', 'px-icon-xs')} Enter Endless Trial Arena</button>`
        }
        <button type="button" class="btn-secondary btn-xs" id="btn-trial-hiscores">${pixelIconHtml('trophy', 'px-icon-xs')} Trials Hiscores</button>
      </div>
    </div>`;

  container.innerHTML = `
    ${partyTabBarHtml}
    <div>
      <h3 class="section-heading">Your Party</h3>
      ${incomingInvitesHtml}
      ${xpScaleCard}
      ${partySection}
    </div>
    <div>
      <h3 class="section-heading">Endless Trial Arena</h3>
      ${trialCardHtml}
    </div>
    <div>
      <div class="quick-slots-head" style="margin-bottom:6px;">
        <h3 class="section-heading" style="margin:0;">Procedural Arcane Rifts (Tiers 1–${MAX_RIFT_TIER})</h3>
        <span class="item-rarity-pill" style="color:#f59e0b;">Highest Cleared: Tier ${highestRift} / ${MAX_RIFT_TIER}</span>
      </div>
      <div style="display:flex; flex-direction:column; gap:9px;">${riftCards}</div>
    </div>
    <div>
      <h3 class="section-heading">Instanced Party Quests (Co-op Trials)</h3>
      <div style="display:flex; flex-direction:column; gap:9px;">${pqCards}</div>
    </div>
    <div>
      <div class="quick-slots-head" style="margin-bottom:6px;">
        <h3 class="section-heading" style="margin:0;">Lyra’s PQ Commendation Token Shop</h3>
        <span class="item-rarity-pill" style="color:#38bdf8;">Your PQ Tokens: <strong>${ownedPqTokens}</strong></span>
      </div>
      <div class="shop-grid">${pqShopHtml}</div>
    </div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-party-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      partyModalTab = btn.dataset.partyTab === 'lfg' ? 'lfg' : 'party';
      renderPartyAndPq(container, ctx);
    });
  });

  container.querySelector('#btn-party-ready-check')?.addEventListener('click', () => {
    ctx.send({ type: 'party_ready_check_start', activity: { kind: 'general', label: 'Party Ready Check' } });
  });
  container.querySelector('#btn-rc-trial')?.addEventListener('click', () => {
    ctx.send({ type: 'party_ready_check_start', activity: { kind: 'trial', label: 'Endless Trial Arena' } });
    ctx.onClose();
  });
  container.querySelector('#btn-enter-trial')?.addEventListener('click', () => {
    ctx.send({ type: 'trial_enter' });
    ctx.onClose();
  });
  container.querySelector('#btn-trial-hiscores')?.addEventListener('click', () => {
    ctx.onSetSkillsTab('hiscores');
    ctx.onSelectHiscoresCategory('trials');
    ctx.onOpenModal?.('skills');
  });

  container.querySelector('#btn-party-create')?.addEventListener('click', () => ctx.send({ type: 'party_create' }));
  container.querySelector('#btn-party-leave')?.addEventListener('click', () => ctx.send({ type: 'party_leave' }));
  container.querySelectorAll<HTMLButtonElement>('[data-join-party]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.send({ type: 'party_join', partyId: btn.dataset.joinParty! }));
  });
  container.querySelectorAll<HTMLButtonElement>('[data-accept-party]').forEach((btn) => {
    btn.addEventListener('click', () =>
      ctx.send({ type: 'party_respond_invite', partyId: btn.dataset.acceptParty!, accept: true })
    );
  });
  container.querySelectorAll<HTMLButtonElement>('[data-decline-party]').forEach((btn) => {
    btn.addEventListener('click', () =>
      ctx.send({ type: 'party_respond_invite', partyId: btn.dataset.declineParty!, accept: false })
    );
  });
  container.querySelector<HTMLFormElement>('#party-invite-form')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const input = container.querySelector<HTMLInputElement>('#party-invite-input');
    const name = input?.value.trim() ?? '';
    if (!name) return;
    ctx.send({ type: 'party_invite', targetName: name });
    if (input) input.value = '';
  });
  container.querySelectorAll<HTMLButtonElement>('[data-quick-party-invite]').forEach((btn) => {
    btn.addEventListener('click', () =>
      ctx.send({ type: 'party_invite', targetName: btn.dataset.quickPartyInvite! })
    );
  });
  container.querySelectorAll<HTMLButtonElement>('[data-party-promote]').forEach((btn) => {
    btn.addEventListener('click', () =>
      ctx.send({ type: 'party_promote', memberId: btn.dataset.partyPromote! })
    );
  });
  container.querySelectorAll<HTMLButtonElement>('[data-party-kick]').forEach((btn) => {
    btn.addEventListener('click', () =>
      ctx.send({ type: 'party_kick', memberId: btn.dataset.partyKick! })
    );
  });
  container.querySelectorAll<HTMLButtonElement>('[data-rc-rift]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tier = Number(btn.dataset.rcRift || 1);
      const label = btn.dataset.rcLabel || `Rift Tier ${tier}`;
      ctx.send({ type: 'party_ready_check_start', activity: { kind: 'rift', tier, label } });
      ctx.onClose();
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-enter-rift]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tier = Number(btn.dataset.enterRift || 1);
      ctx.send({ type: 'rift_enter', tier });
      ctx.onClose();
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-rc-pq]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pqId = btn.dataset.rcPq!;
      const label = btn.dataset.rcLabel || 'Party Quest';
      ctx.send({ type: 'party_ready_check_start', activity: { kind: 'pq', pqId, label } });
      ctx.onClose();
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-enter-pq]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.send({ type: 'pq_enter', pqId: btn.dataset.enterPq! });
      ctx.onClose();
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-pq-buy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.send({ type: 'pq_buy_reward', templateId: btn.dataset.pqBuy! });
    });
  });
}

function renderGuild(container: HTMLElement, ctx: ModalContext): void {
  const { player, guild, guildDirectory, pendingGuildInvites, nearbyPlayers, serverNow } = ctx;

  if (!guild) {
    const invitesHtml =
      pendingGuildInvites.length > 0
        ? `
          <div class="pq-card" style="border-color:#f59e0b;">
            <div class="pq-card-head">
              <strong style="color:var(--gold-bright);">Pending Guild Invites (${pendingGuildInvites.length})</strong>
            </div>
            <div style="display:flex; flex-direction:column; gap:6px;">
              ${pendingGuildInvites
                .map(
                  (inv) => `
                  <div class="social-row">
                    <div>
                      <strong style="color:${esc(inv.guildColor)};">[${esc(inv.guildTag)}] ${esc(inv.guildName)}</strong>
                      <div class="item-stats-line">Invited by ${esc(inv.inviterName)}</div>
                    </div>
                    <div class="item-actions" style="margin:0;">
                      <button type="button" class="btn-primary btn-xs" data-accept-guild="${inv.guildId}">Join Guild</button>
                      <button type="button" class="btn-secondary btn-xs" data-decline-guild="${inv.guildId}">Decline</button>
                    </div>
                  </div>`
                )
                .join('')}
            </div>
          </div>`
        : '';

    const emblemButtons = GUILD_EMBLEMS.map(
      (e) =>
        `<button type="button" class="guild-pick-btn${guildCreateEmblem === e.id ? ' active' : ''}" data-guild-emblem="${e.id}" title="${esc(e.label)}">${pixelIconHtml(getGuildEmblemPixelIcon(e.id), 'px-icon-sm')}</button>`
    ).join('');
    const colorButtons = GUILD_COLORS.map(
      (c) =>
        `<button type="button" class="guild-color-dot${guildCreateColor === c.hex ? ' active' : ''}" data-guild-color="${c.hex}" style="background:${c.hex};" title="${esc(c.label)}" aria-label="${esc(c.label)}"></button>`
    ).join('');

    const perksPreview = GUILD_PERKS.map(
      (pk) => `
        <div class="guild-perk-pill">
          <span class="guild-perk-lv">Lv.${pk.level}</span>
          <div>
            <strong>${esc(pk.name)}</strong>
            <span>${esc(pk.summary)}</span>
          </div>
        </div>`
    ).join('');

    const directoryHtml =
      guildDirectory.length > 0
        ? guildDirectory
            .map((g) => {
              const emb = pixelIconHtml(getGuildEmblemPixelIcon(g.emblem), 'px-icon-xs');
              return `
                <div class="social-row">
                  <div>
                    <strong style="color:${esc(g.color)};">${emb} [${esc(g.tag)}] ${esc(g.name)}</strong>
                    <div class="item-stats-line">Guild Lv.${g.level} • Leader: ${esc(g.leaderName)}</div>
                  </div>
                  <span class="item-rarity-pill">${g.memberCount}/${g.maxMembers}</span>
                </div>`;
            })
            .join('')
        : '<div style="font-size:0.76rem; color:var(--ink-muted);">No guilds founded on this realm yet — be the first to raise a banner!</div>';

    container.innerHTML = `
      ${invitesHtml}
      <div class="pq-card" style="border-color:var(--gold-bright);">
        <div class="pq-card-head">
          <strong>Found a New Guild</strong>
          <span class="gold-pill">${GUILD_CREATE_COST}g</span>
        </div>
        <div class="item-stats-line">
          Unite adventurers under a shared <strong>[TAG]</strong>, earn Guild Points (GP) from monsters, quests, PQs &amp; Rifts, unlock passive perks, and sound the <strong>Guild Rally Banner</strong>!
        </div>
        <form id="guild-create-form" class="guild-create-form">
          <div class="guild-form-row">
            <input id="guild-name-input" type="text" maxlength="22" placeholder="Guild Name (e.g. Dawnblades)" autocomplete="off" required />
            <input id="guild-tag-input" type="text" maxlength="5" placeholder="TAG" style="max-width:96px; text-transform:uppercase;" autocomplete="off" required />
          </div>
          <div class="guild-picker-row">
            <span class="nearby-quick-label">Emblem:</span>
            <div class="guild-pick-group">${emblemButtons}</div>
          </div>
          <div class="guild-picker-row">
            <span class="nearby-quick-label">Color:</span>
            <div class="guild-pick-group">${colorButtons}</div>
          </div>
          <div class="item-actions" style="margin-top:4px;">
            <button type="submit" class="btn-primary" id="btn-guild-create" style="height:38px; padding:0 16px;" ${player.gold < GUILD_CREATE_COST ? 'disabled' : ''}>
              ${player.gold < GUILD_CREATE_COST ? `Need ${GUILD_CREATE_COST}g (Have ${player.gold}g)` : `Found Guild (${GUILD_CREATE_COST}g)`}
            </button>
          </div>
        </form>
      </div>

      <div>
        <h3 class="section-heading">Guild Level Perks</h3>
        <div class="guild-perks-grid">${perksPreview}</div>
      </div>

      <div>
        <h3 class="section-heading">Realm Guild Directory (${guildDirectory.length})</h3>
        <div style="display:flex; flex-direction:column; gap:6px;">${directoryHtml}</div>
      </div>
    `;

    container.querySelectorAll<HTMLButtonElement>('[data-accept-guild]').forEach((btn) => {
      btn.addEventListener('click', () =>
        ctx.send({ type: 'guild_respond_invite', guildId: btn.dataset.acceptGuild!, accept: true })
      );
    });
    container.querySelectorAll<HTMLButtonElement>('[data-decline-guild]').forEach((btn) => {
      btn.addEventListener('click', () =>
        ctx.send({ type: 'guild_respond_invite', guildId: btn.dataset.declineGuild!, accept: false })
      );
    });
    container.querySelectorAll<HTMLButtonElement>('[data-guild-emblem]').forEach((btn) => {
      btn.addEventListener('click', () => {
        guildCreateEmblem = btn.dataset.guildEmblem as GuildEmblem;
        container.querySelectorAll('.guild-pick-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-guild-color]').forEach((btn) => {
      btn.addEventListener('click', () => {
        guildCreateColor = btn.dataset.guildColor!;
        container.querySelectorAll('.guild-color-dot').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });
    container.querySelector<HTMLFormElement>('#guild-create-form')?.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const nameVal = container.querySelector<HTMLInputElement>('#guild-name-input')?.value.trim() ?? '';
      const tagVal = container.querySelector<HTMLInputElement>('#guild-tag-input')?.value.trim() ?? '';
      if (!nameVal || !tagVal) return;
      ctx.send({
        type: 'guild_create',
        name: nameVal,
        tag: tagVal,
        emblem: guildCreateEmblem,
        color: guildCreateColor
      });
    });
    return;
  }

  // Player IS in a Guild!
  const emb = pixelIconHtml(getGuildEmblemPixelIcon(guild.emblem), 'px-icon-sm');
  const myEntry = guild.members.find((m) => m.id === player.id);
  const myRank = myEntry?.rank ?? 'member';
  const isLeader = myRank === 'leader';
  const isOfficerOrLeader = myRank === 'leader' || myRank === 'officer';
  const xpPct = Math.max(0, Math.min(100, Math.round((guild.xp / Math.max(1, guild.xpToNext)) * 100)));
  const rallyWaitMs = guild.lastRallyAt ? Math.max(0, GUILD_RALLY_COOLDOWN_MS - (serverNow - guild.lastRallyAt)) : 0;
  const rallyReady = rallyWaitMs <= 0;
  const rallyPower = 10 + guild.level * 2;
  const bonuses = computeGuildBonuses(guild.level);

  const perksHtml = GUILD_PERKS.map((pk) => {
    const unlocked = guild.level >= pk.level;
    return `
      <div class="guild-perk-pill${unlocked ? ' is-unlocked' : ' is-locked'}" title="${esc(`${pk.name} (Guild Lv.${pk.level}): ${pk.summary}`)}">
        <span class="guild-perk-lv">${unlocked ? pixelIconHtml(getGuildGlyphPixelIcon(pk.icon), 'px-icon-xs') : `Lv.${pk.level}`}</span>
        <div>
          <strong>${esc(pk.name)}</strong>
          <span>${esc(pk.summary)}</span>
        </div>
      </div>`;
  }).join('');

  const bannerWaitMs = guild.bannerBuffReadyAt ? Math.max(0, guild.bannerBuffReadyAt - serverNow) : 0;
  const bannerReady = bonuses.unlocksBanner && isOfficerOrLeader && bannerWaitMs <= 0;
  const ms = guild.milestones ?? { monstersSlain: 0, resourcesGathered: 0, questsCompleted: 0, claimedIds: [] };
  const milestonesHtml = GUILD_MILESTONE_DEFS.map((def) => {
    const cur = ms[def.stat] ?? 0;
    const done = ms.claimedIds.includes(def.id) || cur >= def.goal;
    const pct = Math.min(100, Math.round((cur / Math.max(1, def.goal)) * 100));
    return `
      <div class="guild-milestone-row${done ? ' is-done' : ''}">
        <div class="guild-milestone-head">
          <span>${pixelIconHtml(getGuildGlyphPixelIcon(def.icon), 'px-icon-xs')} <strong>${esc(def.label)}</strong></span>
          <span style="color:${done ? '#86efac' : 'var(--gold-bright)'};">${done ? '✓ Claimed' : `${Math.min(cur, def.goal)}/${def.goal} (+${def.guildXpReward} GP)`}</span>
        </div>
        <div class="skill-xp-track" style="margin-top:3px;"><div class="skill-xp-fill" style="width:${pct}%; background:${done ? '#4ade80' : esc(guild.color)};"></div></div>
      </div>`;
  }).join('');

  const sortedMembers = [...guild.members].sort((a, b) => {
    const rankOrder = { leader: 0, officer: 1, member: 2 };
    if (rankOrder[a.rank] !== rankOrder[b.rank]) return rankOrder[a.rank] - rankOrder[b.rank];
    if (a.online !== b.online) return a.online ? -1 : 1;
    return b.contributionXp - a.contributionXp;
  });

  const memberRowsHtml = sortedMembers
    .map((m) => {
      const subName = m.subClass ? SUBCLASS_DEFS[m.subClass]?.name : null;
      const canKick = (isLeader && m.id !== player.id) || (myRank === 'officer' && m.rank === 'member');
      const rankLabel = m.rank === 'leader' ? '★ Leader' : m.rank === 'officer' ? '◆ Officer' : 'Member';
      return `
        <div class="social-roster-row">
          <div class="social-roster-main">
            <div class="social-roster-name">
              <span class="online-dot${m.online ? ' is-online' : ''}" title="${m.online ? 'Online' : 'Offline'}"></span>
              <strong>${esc(m.name)}</strong>
              <span class="rank-pill rank-${m.rank}">${rankLabel}</span>
              <span class="item-rarity-pill">Lv.${m.level} ${esc(subName ?? CLASS_DEFS[m.classId].name)}</span>
            </div>
            <div class="item-stats-line">
              ${m.online ? `Online in ${esc(m.zoneId ?? 'valenhold')}` : 'Offline'} • Contributed <strong>${m.contributionXp} GP</strong>
            </div>
          </div>
          <div class="item-actions" style="margin:0;">
            ${
              isLeader && m.id !== player.id
                ? `<button type="button" class="btn-secondary btn-xs" data-guild-rank="${m.id}:${m.rank === 'officer' ? 'member' : 'officer'}">${
                    m.rank === 'officer' ? 'Demote' : 'Officer'
                  }</button>`
                : ''
            }
            ${canKick ? `<button type="button" class="btn-danger btn-xs" data-guild-kick="${m.id}">Kick</button>` : ''}
          </div>
        </div>`;
    })
    .join('');

  const invitableNearby = nearbyPlayers.filter(
    (p) => p.id !== player.id && !p.guildTag && !guild.members.some((m) => m.id === p.id)
  );

  container.innerHTML = `
    <div class="guild-hero-card" style="border-color:${esc(guild.color)}88;">
      <div class="guild-hero-top">
        <div class="guild-crest-badge" style="border-color:${esc(guild.color)}; color:${esc(guild.color)};">${emb}</div>
        <div class="guild-hero-meta">
          <div class="guild-hero-title">
            <span style="color:${esc(guild.color)}; font-weight:800;">[${esc(guild.tag)}]</span>
            <strong>${esc(guild.name)}</strong>
          </div>
          <div class="item-stats-line">
            Guild Level <strong style="color:var(--gold-bright);">${guild.level}</strong> / 10 • ${guild.members.length}/${MAX_GUILD_MEMBERS} Members • ${bonuses.activePerks.length}/${GUILD_PERKS.length} Perks Active
          </div>
          <div class="skill-xp-track" style="margin-top:5px;">
            <div class="skill-xp-fill" style="width:${xpPct}%; background:${esc(guild.color)};"></div>
          </div>
          <div class="item-stats-line" style="margin-top:2px;">Guild Points: ${guild.xp} / ${guild.xpToNext} GP</div>
        </div>
      </div>

      <div class="guild-motd-box">
        <div class="item-stats-line" style="color:var(--gold-bright); font-weight:700;">Message of the Day</div>
        <div style="font-size:0.8rem; color:#f4ecdf; margin-top:2px;">${esc(guild.motd)}</div>
        ${
          isOfficerOrLeader
            ? `<form id="guild-motd-form" class="social-inline-form" style="margin-top:6px;">
                <input id="guild-motd-input" type="text" maxlength="140" value="${esc(guild.motd)}" placeholder="Update guild announcement..." autocomplete="off" />
                <button type="submit" class="btn-secondary btn-xs">Save MOTD</button>
              </form>`
            : ''
        }
      </div>

      <div class="item-actions" style="margin-top:8px; flex-wrap:wrap;">
        <button type="button" class="btn-primary btn-xs" id="btn-guild-rally" ${rallyReady ? '' : 'disabled'}>
          ${rallyReady ? `${pixelIconHtml('flag', 'px-icon-xs')} Sound Rally Banner (+${rallyPower} ATK/MAG, +10% SPD)` : `Rally Cooldown (${Math.ceil(rallyWaitMs / 1000)}s)`}
        </button>
        ${
          bonuses.unlocksBanner && isOfficerOrLeader
            ? `<button type="button" class="btn-primary btn-xs" id="btn-guild-sovereign-banner" ${bannerReady ? '' : 'disabled'} title="Grant +10% All XP & +10% Gold to all online guildmates for 10m">
                ${bannerReady ? `${pixelIconHtml('flag', 'px-icon-xs')} Raise Sovereign Banner (+10% XP/Gold)` : `Sovereign Banner (${Math.ceil(bannerWaitMs / 60_000)}m)`}
              </button>`
            : ''
        }
        <button type="button" class="btn-secondary btn-xs" id="btn-open-guild-chat">Guild Chat</button>
        <button type="button" class="btn-danger btn-xs" id="btn-guild-leave">Leave Guild</button>
      </div>
    </div>

    <div>
      <h3 class="section-heading">Guild Perks (Active: ${bonuses.activePerks.length}/${GUILD_PERKS.length})</h3>
      <div class="guild-perks-grid">${perksHtml}</div>
    </div>

    <div>
      <h3 class="section-heading">Cooperative Guild Milestones</h3>
      <div class="guild-milestones-list">${milestonesHtml}</div>
    </div>

    ${
      isOfficerOrLeader && guild.members.length < MAX_GUILD_MEMBERS
        ? `<div class="pq-card">
            <div class="pq-card-head"><strong>Recruit Members</strong></div>
            <form id="guild-invite-form" class="social-inline-form">
              <input id="guild-invite-input" type="text" maxlength="20" placeholder="Invite online player by name..." autocomplete="off" />
              <button type="submit" class="btn-primary btn-xs">Invite</button>
            </form>
            ${
              invitableNearby.length > 0
                ? `<div class="nearby-quick-row">
                    <span class="nearby-quick-label">Nearby:</span>
                    ${invitableNearby
                      .slice(0, 6)
                      .map(
                        (p) =>
                          `<button type="button" class="btn-secondary btn-xs" data-quick-guild-invite="${esc(p.name)}">+ ${esc(p.name)}</button>`
                      )
                      .join('')}
                  </div>`
                : ''
            }
          </div>`
        : ''
    }

    <div>
      <h3 class="section-heading">Guild Roster (${guild.members.length}/${MAX_GUILD_MEMBERS})</h3>
      <div class="social-roster-list">${memberRowsHtml}</div>
    </div>
  `;

  container.querySelector('#btn-guild-rally')?.addEventListener('click', () => ctx.send({ type: 'guild_rally' }));
  container.querySelector('#btn-guild-sovereign-banner')?.addEventListener('click', () => ctx.send({ type: 'guild_activate_banner' }));
  container.querySelector('#btn-open-guild-chat')?.addEventListener('click', () => ctx.onOpenModal?.('chat'));
  container.querySelector('#btn-guild-leave')?.addEventListener('click', () => ctx.send({ type: 'guild_leave' }));
  container.querySelector<HTMLFormElement>('#guild-motd-form')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const val = container.querySelector<HTMLInputElement>('#guild-motd-input')?.value.trim() ?? '';
    if (val) ctx.send({ type: 'guild_set_motd', motd: val });
  });
  container.querySelector<HTMLFormElement>('#guild-invite-form')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const input = container.querySelector<HTMLInputElement>('#guild-invite-input');
    const name = input?.value.trim() ?? '';
    if (!name) return;
    ctx.send({ type: 'guild_invite', targetName: name });
    if (input) input.value = '';
  });
  container.querySelectorAll<HTMLButtonElement>('[data-quick-guild-invite]').forEach((btn) => {
    btn.addEventListener('click', () =>
      ctx.send({ type: 'guild_invite', targetName: btn.dataset.quickGuildInvite! })
    );
  });
  container.querySelectorAll<HTMLButtonElement>('[data-guild-rank]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [memberId, rank] = (btn.dataset.guildRank ?? '').split(':');
      if (memberId && (rank === 'officer' || rank === 'member')) {
        ctx.send({ type: 'guild_set_rank', memberId, rank });
      }
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-guild-kick]').forEach((btn) => {
    btn.addEventListener('click', () =>
      ctx.send({ type: 'guild_kick', memberId: btn.dataset.guildKick! })
    );
  });
}

let codexTab: 'bestiary' | 'rates' = 'bestiary';
let bestiaryZoneFilter = 'all';
let selectedBestiaryId: string | null = null;

function renderCodex(container: HTMLElement, ctx: ModalContext): void {
  const summary = getBestiarySummary(ctx.player);
  const tabBar = `
    <div class="ge-gold-strip" style="margin-bottom:6px;">
      <span>${pixelIconHtml('npc_librarian', 'px-icon-sm')} <strong>Archivist Aldous's Grand Library</strong> — Bestiary &amp; Drop Archives</span>
    </div>
    <div class="talents-tabs" role="tablist" style="margin-bottom:8px;">
      <button type="button" class="talents-tab-btn${codexTab === 'bestiary' ? ' active' : ''}" data-codex-tab="bestiary">
        ${pixelIconHtml('scroll', 'px-icon-xs')} Bestiary (${summary.discoveredCount}/${summary.totalCount})
      </button>
      <button type="button" class="talents-tab-btn${codexTab === 'rates' ? ' active' : ''}" data-codex-tab="rates">
        ${pixelIconHtml('sparkle', 'px-icon-xs')} Rarity &amp; Rates
      </button>
    </div>
  `;

  if (codexTab === 'bestiary') {
    const entries = getBestiaryEntries(ctx.player);
    const zoneFilters = [
      { id: 'all', label: 'All' },
      { id: 'meadows', label: 'Meadows' },
      { id: 'briarwood_thicket', label: 'Briarwood' },
      { id: 'goblin_outpost', label: 'Goblin Camp' },
      { id: 'sunken_catacombs', label: 'Catacombs' },
      { id: 'ruins', label: 'Ruins' },
      { id: 'ashen_citadel', label: 'Citadel' },
      { id: 'sunscorched_dunes', label: 'Dunes' },
      { id: 'mirage_canyon', label: 'Mirage' },
      { id: 'frostpeak_summit', label: 'Frostpeak' },
      { id: 'glacier_ridge', label: 'Glacier' },
      { id: 'obsidian_caldera', label: 'Caldera' },
      { id: 'caldera_core', label: 'Core' },
      { id: 'pq', label: 'Dungeons' },
      { id: 'world_boss', label: 'World Boss' }
    ];
    const filtered = bestiaryZoneFilter === 'all' ? entries : entries.filter((e) => e.primaryZoneTag === bestiaryZoneFilter);

    const openBestiaryTooltip = (templateId: string, anchorEl: HTMLElement): void => {
      const entry = entries.find((e) => e.templateId === templateId);
      if (!entry) return;
      selectedBestiaryId = templateId;
      const iconUrl = ctx.getMonsterIconUrl(entry.sprite);
      const nextGoal = entry.bonus.nextKills;
      const pct = nextGoal ? Math.min(100, Math.round((entry.kills / nextGoal) * 100)) : 100;
      const dropsHtml = entry.drops
        .map((d) => {
          const rColor = RARITY_TABLE[d.rarity].color;
          const itemIcon = getItemSpriteDataUrl(d.templateId);
          const lockMask = !entry.discovered && d.rarity !== 'common';
          const clsMeta = getItemClassBadgeMeta(d.templateId);
          return `
            <span class="codex-drop-pill" style="border-color:${rColor}55;" title="${esc(lockMask ? 'Defeat this monster once to reveal rare drop details' : `${d.name} (${clsMeta.label}) — ${d.chancePct}% drop rate (${RARITY_TABLE[d.rarity].label}+)`)}">
              <img src="${itemIcon}" alt="" class="codex-drop-icon${lockMask ? ' is-mystery' : ''}" draggable="false" />
              <span>${lockMask ? '???' : esc(d.name)} <strong style="color:${rColor}">${d.chancePct}%</strong>${d.obtainedBefore ? ' ✓' : ''}</span>
              ${lockMask ? '' : renderItemClassBadge(d.templateId, ctx.player, { mini: true })}
            </span>`;
        })
        .join('');

      const html = `
        <div class="equip-tooltip-head" style="align-items:flex-start;">
          <div class="bestiary-detail-avatar" style="width:44px; height:44px; flex-shrink:0;">
            <img src="${iconUrl}" alt="${esc(entry.name)}" class="bestiary-detail-sprite${entry.discovered ? '' : ' is-mystery'}" draggable="false" />
          </div>
          <div class="equip-tooltip-title-col">
            <div class="equip-tooltip-title-row">
              <strong style="color:var(--gold-bright);">${esc(entry.name)}</strong>
              <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
            </div>
            <div class="equip-tooltip-badges">
              <span class="lvl-tag">Lv.${entry.level}</span>
              <span class="bestiary-style-pill">${esc(entry.combatStyle)}</span>
            </div>
          </div>
        </div>
        <div class="equip-tooltip-stats">
          ${pixelIconHtml('pin', 'px-icon-xs')} ${esc(entry.zoneLabel)} • ${pixelIconHtml('heart', 'px-icon-xs')} ${entry.maxHp} HP • ${pixelIconHtml('sword_cross', 'px-icon-xs')} ${entry.attack} ATK • ${pixelIconHtml('shield', 'px-icon-xs')} ${entry.defense} DEF • ${pixelIconHtml('coin', 'px-icon-xs')} ${entry.goldMin}–${entry.goldMax}g • ${pixelIconHtml('sparkle', 'px-icon-xs')} ${entry.xpReward} XP
        </div>
        <div class="bestiary-mastery-row" style="font-size:0.66rem;">
          <span>Mastery: <strong style="color:var(--gold-bright);">${esc(entry.bonus.tierLabel)}</strong> (${entry.kills}${nextGoal ? ` / ${nextGoal}` : ' MAX'})</span>
          <span style="color:#86efac;">${entry.bonus.tier > 0 ? `+${Math.round((entry.bonus.goldMult - 1) * 100)}% Gold${entry.bonus.dropMult > 1 ? ` • +${Math.round((entry.bonus.dropMult - 1) * 100)}% Drops` : ''}` : '10 → +3% Gold • 25 → +5% Drops'}</span>
        </div>
        <div class="skill-xp-track" style="margin:2px 0 4px;"><div class="skill-xp-fill" style="width:${pct}%; background:linear-gradient(90deg,#f59e0b,#fde047);"></div></div>
        <div class="bestiary-drops-wrap" style="margin-top:2px;">
          <div class="item-stats-line" style="font-weight:700; color:var(--gold-bright); margin-bottom:4px;">Drop Table (${entry.drops.length} entries)</div>
          <div class="codex-drop-list">${dropsHtml || '<span style="color:var(--ink-muted)">Gold coins only</span>'}</div>
        </div>`;

      mountAnchoredTooltip({
        owner: 'codex',
        key: `bestiary:${templateId}`,
        anchorEl,
        html,
        borderColor: '#e5b864',
        preferredSide: 'right',
        wide: true,
        ariaLabel: entry.name,
        bindEvents: (tooltipEl) => {
          tooltipEl.querySelector<HTMLButtonElement>('[data-close-tt]')?.addEventListener('click', () => {
            dismissEquipTooltip('codex');
          });
        }
      });
    };

    const filterHtml = zoneFilters
      .map(
        (f) =>
          `<button type="button" class="bestiary-filter-chip${bestiaryZoneFilter === f.id ? ' active' : ''}" data-bestiary-zone="${f.id}">${f.label}</button>`
      )
      .join('');

    const cardsHtml = filtered
      .map((e) => {
        const iconUrl = ctx.getMonsterIconUrl(e.sprite);
        const isSel = activeEquipTooltipOwner === 'codex' && selectedBestiaryId === e.templateId;
        const stars = '★'.repeat(e.bonus.tier) + '☆'.repeat(Math.max(0, 3 - e.bonus.tier));
        return `
          <button
            type="button"
            class="bestiary-icon-card${isSel ? ' is-selected' : ''}${e.discovered ? '' : ' is-undiscovered'}"
            data-bestiary-id="${e.templateId}"
            data-tt-anchor="1"
            data-tt-owner="codex"
            title="${esc(e.discovered ? `${e.name} (Lv.${e.level}) • ${e.kills} slain • ${e.bonus.tierLabel}` : `${e.name} (Lv.${e.level}) • Defeat 1 to unlock full intel`)}"
          >
            <img src="${iconUrl}" alt="${esc(e.name)}" class="bestiary-sprite-img" draggable="false" />
            <span class="bestiary-card-lv">Lv.${e.level}</span>
            <span class="bestiary-card-name">${esc(e.name)}</span>
            <span class="bestiary-card-stars">${e.discovered ? `${stars} ${e.kills}` : 'Undiscovered'}</span>
          </button>`;
      })
      .join('');

    container.innerHTML = `
      ${tabBar}
      <div class="bestiary-summary-strip">
        <span>Discovered: <strong style="color:var(--gold-bright);">${summary.discoveredCount}/${summary.totalCount}</strong></span>
        <span>Mastered (50+): <strong style="color:#86efac;">${summary.masteredCount}</strong></span>
        <span>Total Slain: <strong>${summary.totalKills}</strong></span>
      </div>
      <div class="bestiary-filter-row">${filterHtml}</div>
      <div class="compact-inspector-hint">Tap any monster card to view its stats, mastery &amp; drop table.</div>
      <div class="bestiary-icon-grid">${cardsHtml}</div>
    `;

    bindEquipTooltipScrollDismiss(container, 'codex');

    container.querySelectorAll<HTMLButtonElement>('[data-codex-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        dismissEquipTooltip('codex');
        codexTab = btn.dataset.codexTab as 'bestiary' | 'rates';
        renderCodex(container, ctx);
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-bestiary-zone]').forEach((btn) => {
      btn.addEventListener('click', () => {
        dismissEquipTooltip('codex');
        bestiaryZoneFilter = btn.dataset.bestiaryZone ?? 'all';
        renderCodex(container, ctx);
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-bestiary-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.bestiaryId ?? '';
        if (!id) return;
        if (activeEquipTooltipOwner === 'codex' && activeEquipTooltipKey === `bestiary:${id}`) {
          dismissEquipTooltip('codex');
        } else {
          openBestiaryTooltip(id, btn);
        }
      });
    });

    if (activeEquipTooltipOwner === 'codex' && selectedBestiaryId) {
      const anchor = container.querySelector<HTMLButtonElement>(`[data-bestiary-id="${selectedBestiaryId}"]`);
      if (anchor) {
        openBestiaryTooltip(selectedBestiaryId, anchor);
      } else {
        dismissEquipTooltip('codex');
      }
    }
    return;
  }

  const rarityRows = RARITY_ORDER.map((id) => {
    const r = RARITY_TABLE[id];
    return `
      <tr>
        <td style="color:${r.color}; font-weight:700;">${r.label}</td>
        <td>${r.weight}%</td>
        <td>${Math.round(r.statMultiplier * 100)}%</td>
        <td>+${r.bonusAffixCount} random affixes</td>
      </tr>`;
  }).join('');

  const monsterRows = Object.values(MONSTER_TEMPLATES)
    .filter((m) => !m.isTrainingDummy)
    .map((m) => {
      const drops = m.drops
        .map((d) => {
          const tpl = ITEM_TEMPLATES[d.templateId];
          const minR = d.minRarity ? ` (${RARITY_TABLE[d.minRarity].label}+)` : '';
          const rColor = d.minRarity ? RARITY_TABLE[d.minRarity].color : '#e2d7c5';
          const iconUrl = getItemSpriteDataUrl(d.templateId);
          return `<span class="codex-drop-pill" style="border-color:${rColor}44;"><img src="${iconUrl}" alt="" class="codex-drop-icon" draggable="false" /><span>${esc(tpl?.name ?? d.templateId)} <strong style="color:${rColor}">${Math.round(d.chance * 100)}%</strong>${minR}</span>${renderItemClassBadge(d.templateId, ctx.player, { mini: true })}</span>`;
        })
        .join('');
      const roleBadge = m.combatRole ? ` • ${esc(m.combatRole)}` : '';
      return `
        <tr>
          <td><strong>${esc(m.name)}</strong>${m.isBoss ? ` ${pixelIconHtml('crown', 'px-icon-xs')}` : ''}<br/><span style="color:var(--ink-muted)">Lv.${m.level} • ${m.maxHp} HP • ${m.xpReward} XP${roleBadge}</span></td>
          <td><div class="codex-drop-list">${drops}</div></td>
        </tr>`;
    })
    .join('');

  container.innerHTML = `
    ${tabBar}
    <div>
      <h3 class="section-heading">Item Rarity Drop Weights</h3>
      <table class="codex-table">
        <thead><tr><th>Rarity</th><th>Base Weight</th><th>Stat Scale</th><th>Bonus Rolls</th></tr></thead>
        <tbody>${rarityRows}</tbody>
      </table>
    </div>
    <div>
      <h3 class="section-heading">Monster &amp; Boss Drop Rates</h3>
      <table class="codex-table">
        <thead><tr><th>Creature</th><th>Drop Table</th></tr></thead>
        <tbody>${monsterRows}</tbody>
      </table>
    </div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-codex-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      codexTab = btn.dataset.codexTab as 'bestiary' | 'rates';
      renderCodex(container, ctx);
    });
  });
}

function renderChat(container: HTMLElement, ctx: ModalContext): void {
  const lines = ctx.chatLog
    .slice(-50)
    .map((m) => {
      if (m.channel === 'whisper') {
        const isOutgoing = m.senderId === ctx.player.id;
        const otherName = isOutgoing ? (m.targetName ?? 'Hero') : m.sender;
        const label = isOutgoing ? `[To ${otherName}]` : `[From ${m.sender}]`;
        return `<div class="chat-line-whisper"><button type="button" class="chat-whisper-reply-btn" data-reply-whisper="${esc(otherName)}" title="Reply with /w ${esc(otherName)}"><strong>${esc(label)}:</strong></button> ${esc(m.text)}</div>`;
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
          ? '[Party] '
          : m.channel === 'guild'
            ? '[Guild] '
            : m.channel === 'system'
              ? '[Realm] '
              : '';
      return `<div class="${cls}"><strong>${prefix}${esc(m.sender)}:</strong> ${esc(m.text)}</div>`;
    })
    .join('');

  const emoteTilesHtml = EMOTE_LIST.map((em) => {
    const f0 = getEmoteSpriteDataUrl(em.id, 0);
    const f1 = getEmoteSpriteDataUrl(em.id, 1);
    return `
      <button
        type="button"
        class="chat-emote-tile"
        style="--emote-accent:${em.accentColor};"
        data-chat-emote="${em.id}"
        title="${esc(em.label)} (${esc(em.slashAliases.join(', '))})"
      >
        <span class="chat-emote-frame">
          <img src="${f0}" data-frame-0="${f0}" data-frame-1="${f1}" alt="${esc(em.label)}" class="chat-emote-img" draggable="false" />
        </span>
        <span class="chat-emote-label">${esc(em.label)}</span>
        <span class="chat-emote-cmd">${esc(em.slashAliases[0])}</span>
      </button>`;
  }).join('');

  container.innerHTML = `
    <div id="chat-log-box" class="chat-log">${lines || '<div style="color:var(--ink-muted)">Welcome to Valenhold! Chat across the realm, tap a Pixel Emote below, or type <code>/w HeroName hi</code> to whisper.</div>'}</div>
    <div class="chat-emote-shelf" role="group" aria-label="Pixel Emotes">
      <div class="chat-emote-shelf-head">
        <span>Pixel Emotes</span>
        <span class="chat-emote-shelf-hint">Tap to display above your hero</span>
      </div>
      <div class="chat-emote-grid">${emoteTilesHtml}</div>
    </div>
    <form id="chat-send-form" class="chat-form">
      <select id="chat-channel">
        <option value="global">Global</option>
        ${ctx.player.partyId ? '<option value="party">Party</option>' : ''}
        ${ctx.player.guildId ? '<option value="guild">Guild</option>' : ''}
      </select>
      <input id="chat-input" type="text" maxlength="180" placeholder="Say something... or /wave, /w Name msg" autocomplete="off" />
      <button type="submit" class="btn-secondary">Send</button>
    </form>
  `;

  const box = container.querySelector('#chat-log-box');
  if (box) box.scrollTop = box.scrollHeight;

  const input = container.querySelector<HTMLInputElement>('#chat-input');
  if (input && ctx.chatPrefillText) {
    input.value = ctx.chatPrefillText;
    ctx.onClearChatPrefill();
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  }

  container.querySelectorAll<HTMLButtonElement>('[data-chat-emote]').forEach((btn) => {
    const img = btn.querySelector<HTMLImageElement>('.chat-emote-img');
    btn.addEventListener('pointerenter', () => {
      if (img?.dataset.frame1) img.src = img.dataset.frame1;
    });
    btn.addEventListener('pointerleave', () => {
      if (img?.dataset.frame0) img.src = img.dataset.frame0;
    });
    btn.addEventListener('click', () => {
      const emoteId = btn.dataset.chatEmote as EmoteId | undefined;
      if (!emoteId) return;
      ctx.send({ type: 'emote', emoteId });
      btn.classList.remove('is-fired');
      void btn.offsetWidth;
      btn.classList.add('is-fired');
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-reply-whisper]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const who = btn.dataset.replyWhisper;
      if (!who || !input) return;
      const prefix = who.includes(' ') ? `/w "${who}" ` : `/w ${who} `;
      input.value = prefix;
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    });
  });

  const form = container.querySelector<HTMLFormElement>('#chat-send-form');
  form?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    if (!input) return;
    const chan = (container.querySelector<HTMLSelectElement>('#chat-channel')?.value ?? 'global') as
      | 'global'
      | 'party'
      | 'guild';
    const text = input.value.trim();
    if (!text) return;
    ctx.send({ type: 'chat', channel: chan, text });
    input.value = '';
  });
}

function renderFriends(container: HTMLElement, ctx: ModalContext): void {
  const { player, friends, nearbyPlayers, pendingTradeInvites, compactPhone } = ctx;
  const friendNameSet = new Set(friends.map((f) => f.name.toLowerCase()));
  const onlineCount = friends.filter((f) => f.online).length;
  const nearbyOthers = nearbyPlayers.filter((p) => p.id !== player.id);

  const pendingTradeHtml =
    pendingTradeInvites.length > 0
      ? `<div class="friends-trade-invites">
          <div class="friends-section-label">Incoming Trade Requests</div>
          ${pendingTradeInvites
            .map((inv) => {
              const cls = CLASS_DEFS[inv.fromClassId];
              return `
                <div class="social-row social-row-trade-invite">
                  <div class="social-row-info">
                    <span class="social-dot is-gold"></span>
                    <div>
                      <strong>${esc(inv.fromName)}</strong>
                      <span class="social-meta">Lv.${inv.fromLevel} ${esc(cls.name)} wants to trade</span>
                    </div>
                  </div>
                  <div class="social-row-actions">
                    <button type="button" class="btn-primary btn-xs" data-trade-accept="${esc(inv.fromPlayerId)}">Accept Trade</button>
                    <button type="button" class="btn-secondary btn-xs" data-trade-decline="${esc(inv.fromPlayerId)}">Decline</button>
                  </div>
                </div>`;
            })
            .join('')}
        </div>`
      : '';

  const nearbyHtml =
    nearbyOthers.length > 0
      ? nearbyOthers
          .map((p) => {
            const cls = CLASS_DEFS[p.classId];
            const sub = p.subClass ? SUBCLASS_DEFS[p.subClass] : null;
            const alreadyFriend = friendNameSet.has(p.name.toLowerCase());
            const tag = p.guildTag
              ? `<span class="social-guild-tag" style="color:${esc(p.guildColor ?? '#f5c85c')}">[${esc(p.guildTag)}]</span> `
              : '';
            return `
              <div class="social-row${compactPhone ? ' is-compact' : ''}">
                <div class="social-row-info">
                  <span class="social-dot is-online"></span>
                  <div>
                    <div class="social-name-line">${tag}<strong>${esc(p.name)}</strong> <span class="social-lvl">Lv.${p.level}</span></div>
                    <div class="social-meta">${esc(sub ? sub.name : cls.name)} • Same Zone</div>
                  </div>
                </div>
                <div class="social-row-actions">
                  <button type="button" class="btn-secondary btn-xs" data-social-inspect-id="${esc(p.id)}">Inspect</button>
                  <button type="button" class="btn-primary btn-xs" data-social-trade-id="${esc(p.id)}">Trade</button>
                  <button type="button" class="btn-secondary btn-xs" data-social-whisper="${esc(p.name)}">${compactPhone ? 'Msg' : 'Whisper'}</button>
                  ${
                    alreadyFriend
                      ? '<span class="social-friend-pill">✓ Friend</span>'
                      : `<button type="button" class="btn-secondary btn-xs" data-social-add-friend="${esc(p.name)}">+Friend</button>`
                  }
                  <button type="button" class="btn-secondary btn-xs" data-social-party="${esc(p.name)}">Party</button>
                </div>
              </div>`;
          })
          .join('')
      : `<div class="social-empty">No other heroes are standing in this zone right now. Tap any hero on the map anytime to Inspect, Trade, or Whisper!</div>`;

  const friendsHtml =
    friends.length > 0
      ? friends
          .map((f) => {
            const cls = f.classId ? CLASS_DEFS[f.classId] : null;
            const sub = f.subClass ? SUBCLASS_DEFS[f.subClass] : null;
            const sameZone = Boolean(f.online && f.zoneId && f.zoneId === player.zoneId);
            const tag = f.guildTag
              ? `<span class="social-guild-tag" style="color:${esc(f.guildColor ?? '#f5c85c')}">[${esc(f.guildTag)}]</span> `
              : '';
            const meta = f.online
              ? `Lv.${f.level ?? 1} ${esc(sub ? sub.name : cls?.name ?? 'Hero')} • ${esc(f.zoneName ?? 'Valenhold')}`
              : 'Offline';
            return `
              <div class="social-row${f.online ? ' is-online-row' : ' is-offline-row'}${compactPhone ? ' is-compact' : ''}">
                <div class="social-row-info">
                  <span class="social-dot ${f.online ? 'is-online' : 'is-offline'}"></span>
                  <div>
                    <div class="social-name-line">${tag}<strong>${esc(f.name)}</strong></div>
                    <div class="social-meta">${meta}</div>
                  </div>
                </div>
                <div class="social-row-actions">
                  ${
                    f.online
                      ? `
                        <button type="button" class="btn-secondary btn-xs" data-social-whisper="${esc(f.name)}">${compactPhone ? 'Msg' : 'Whisper'}</button>
                        <button type="button" class="btn-secondary btn-xs" data-social-inspect-name="${esc(f.name)}">Inspect</button>
                        ${sameZone ? `<button type="button" class="btn-primary btn-xs" data-social-trade-name="${esc(f.name)}">Trade</button>` : ''}
                        <button type="button" class="btn-secondary btn-xs" data-social-party="${esc(f.name)}">Party</button>
                      `
                      : ''
                  }
                  <button type="button" class="btn-danger btn-xs" data-social-remove-friend="${esc(f.name)}" title="Remove Friend">✕</button>
                </div>
              </div>`;
          })
          .join('')
      : `<div class="social-empty">Your Friends list is empty. Add a hero by name above to track when they're online, see their zone, whisper them, or start a quick trade!</div>`;

  container.innerHTML = `
    <div class="friends-panel">
      ${pendingTradeHtml}

      <form id="friend-add-form" class="friend-add-form">
        <input id="friend-add-input" type="text" maxlength="18" placeholder="Add friend by hero name..." autocomplete="off" />
        <button type="submit" class="btn-primary btn-xs">+ Add Friend</button>
      </form>

      <div class="friends-section">
        <div class="friends-section-head">
          <span class="friends-section-label">Nearby Heroes (${nearbyOthers.length})</span>
          <span class="friends-tip">Tip: Tap any hero on the map!</span>
        </div>
        <div class="social-list">${nearbyHtml}</div>
      </div>

      <div class="friends-section">
        <div class="friends-section-head">
          <span class="friends-section-label">Friends Roster</span>
          <span class="friends-online-pill">${onlineCount} Online / ${friends.length}</span>
        </div>
        <div class="social-list">${friendsHtml}</div>
      </div>
    </div>
  `;

  const addForm = container.querySelector<HTMLFormElement>('#friend-add-form');
  addForm?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const input = container.querySelector<HTMLInputElement>('#friend-add-input');
    const name = input?.value.trim() ?? '';
    if (!name) return;
    ctx.send({ type: 'friend_add', targetName: name });
    if (input) input.value = '';
  });

  container.querySelectorAll<HTMLButtonElement>('[data-trade-accept]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fromPlayerId = btn.dataset.tradeAccept;
      if (fromPlayerId) ctx.send({ type: 'trade_respond', fromPlayerId, accept: true });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-trade-decline]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fromPlayerId = btn.dataset.tradeDecline;
      if (fromPlayerId) ctx.send({ type: 'trade_respond', fromPlayerId, accept: false });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-social-inspect-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.socialInspectId;
      if (targetId) ctx.send({ type: 'inspect_player', targetId });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-social-inspect-name]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetName = btn.dataset.socialInspectName;
      if (targetName) ctx.send({ type: 'inspect_player', targetName });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-social-trade-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetPlayerId = btn.dataset.socialTradeId;
      if (targetPlayerId) ctx.send({ type: 'trade_request', targetPlayerId });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-social-trade-name]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetName = btn.dataset.socialTradeName;
      if (targetName) ctx.send({ type: 'trade_request', targetName });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-social-whisper]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetName = btn.dataset.socialWhisper;
      if (targetName) ctx.onStartWhisper(targetName);
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-social-add-friend]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetName = btn.dataset.socialAddFriend;
      if (targetName) ctx.send({ type: 'friend_add', targetName });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-social-remove-friend]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetName = btn.dataset.socialRemoveFriend;
      if (targetName) ctx.send({ type: 'friend_remove', targetName });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-social-party]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetName = btn.dataset.socialParty;
      if (targetName) ctx.send({ type: 'party_invite', targetName });
    });
  });
}

function renderInspect(container: HTMLElement, ctx: ModalContext): void {
  const snap = ctx.inspectedPlayer;
  if (!snap) {
    container.innerHTML = `<div class="social-empty">Tap any hero on the map or inside the Friends roster to inspect their equipment, stats, and progression!</div>`;
    return;
  }

  const cls = CLASS_DEFS[snap.classId];
  const sub = snap.subClass ? SUBCLASS_DEFS[snap.subClass] : null;
  const isSelf = snap.id === ctx.player.id;
  const isFriend = ctx.friends.some((f) => f.name.toLowerCase() === snap.name.toLowerCase());
  const sameZone = snap.zoneId === ctx.player.zoneId;
  const petDef = snap.activePetId ? PET_DEFS[snap.activePetId] : null;
  const mountDef = snap.activeMountId ? MOUNT_DEFS[snap.activeMountId] : null;
  const allSlots: EquipSlot[] = [...LEFT_EQUIP_SLOTS, ...RIGHT_EQUIP_SLOTS];

  const petBadgeHtml = petDef
    ? `<span class="inspect-pet-pill">
         <img src="${getPetSpriteDataUrl(petDef.id)}" alt="" class="inspect-pet-sprite" draggable="false" />
         ${esc(petDef.name)}
       </span>`
    : '';

  const mountBadgeHtml = mountDef
    ? `<span class="inspect-pet-pill" style="border-color:${mountDef.accentColor}77; color:${mountDef.accentColor};">
         <img src="${getMountSpriteDataUrl(mountDef.id)}" alt="" class="inspect-pet-sprite" draggable="false" />
         ${esc(mountDef.name)} (+${Math.round(mountDef.speedBonus * 100)}%)
       </span>`
    : '';

  const guildBadgeHtml = snap.guildTag
    ? `<span class="inspect-guild-pill" style="border-color:${esc(snap.guildColor ?? '#f5c85c')}88; color:${esc(snap.guildColor ?? '#f5c85c')}">[${esc(snap.guildTag)}] ${esc(snap.guildName ?? '')}</span>`
    : '';

  const inValenholdDuelReady = ctx.player.zoneId === 'valenhold' && snap.zoneId === 'valenhold';
  const titleBadgeHtml = snap.titleLabel
    ? `<span class="inspect-guild-pill" style="border-color:rgba(250,204,21,0.55); color:#fde68a;">«${esc(snap.titleLabel)}»</span>`
    : '';
  const actionsHtml = !isSelf
    ? `<div class="inspect-actions-bar">
         <button type="button" class="btn-primary btn-xs" id="btn-inspect-trade" ${sameZone ? '' : 'disabled title="Must be in the same zone to trade"'}>Trade</button>
         <button type="button" class="btn-secondary btn-xs" id="btn-inspect-duel" ${inValenholdDuelReady ? 'title="Challenge to a friendly 1v1 Valenhold sparring duel"' : 'disabled title="Both heroes must be in Valenhold Haven to duel"'}>${pixelIconHtml('sword_cross', 'px-icon-xs')} Duel</button>
         <button type="button" class="btn-secondary btn-xs" id="btn-inspect-whisper">Whisper</button>
         <button type="button" class="btn-secondary btn-xs" id="btn-inspect-friend">${isFriend ? '✓ Friend' : '+ Friend'}</button>
         <button type="button" class="btn-secondary btn-xs" id="btn-inspect-party">Party Invite</button>
       </div>`
    : '';

  let gearSectionHtml = '';
  if (ctx.compactPhone) {
    const gridHtml = allSlots
      .map((slot) => {
        const item = snap.equipment[slot];
        const selected = inspectedTargetEquipSlot === slot && activeEquipTooltipOwner === 'inspect';
        const rColor = item ? RARITY_TABLE[item.rarity].color : '#5a4a3a';
        const baseBorder = `${rColor}99`;
        return `
          <button type="button" class="compact-slot-tile${selected ? ' is-selected' : ''}${item ? '' : ' is-empty'}" data-inspect-target-slot="${slot}" data-base-border-color="${baseBorder}" style="border-color:${selected ? '#facc15' : baseBorder}">
            ${
              item
                ? renderItemIconTile(item.templateId, item.rarity, { upgradeLevel: item.upgradeLevel, compact: true })
                : `<div class="item-icon-tile item-icon-tile-sm is-ghost"><img src="${getItemSpriteDataUrl(SLOT_PLACEHOLDER_ICONS[slot])}" alt="" class="item-sprite-img" draggable="false" /></div>`
            }
            <span class="compact-slot-tag">${SHORT_SLOT_TAGS[slot]}</span>
          </button>`;
      })
      .join('');

    gearSectionHtml = `
      <div class="friends-section-label">Worn Equipment <span class="friends-tip">(Tap slot to compare)</span></div>
      <div class="compact-equip-grid">${gridHtml}</div>
    `;
  } else {
    if (activeEquipTooltipOwner === 'inspect') {
      dismissEquipTooltip('inspect');
    }
    const cards = allSlots
      .map((slot) => {
        const item = snap.equipment[slot];
        if (!item) {
          return `
            <div class="inspect-gear-card is-empty">
              <div class="item-icon-tile item-icon-tile-sm is-ghost">
                <img src="${getItemSpriteDataUrl(SLOT_PLACEHOLDER_ICONS[slot])}" alt="" class="item-sprite-img" draggable="false" />
              </div>
              <div class="inspect-gear-meta">
                <div class="inspect-gear-slot">${SLOT_LABELS[slot]}</div>
                <div class="social-meta">Empty</div>
              </div>
            </div>`;
        }
        const eff = getEffectiveItemStats(item);
        const r = RARITY_TABLE[item.rarity];
        return `
          <div class="inspect-gear-card" style="border-color:${r.color}77">
            ${renderItemIconTile(item.templateId, item.rarity, { upgradeLevel: item.upgradeLevel, compact: true })}
            <div class="inspect-gear-meta">
              <div class="inspect-gear-slot">${SLOT_LABELS[slot]}${item.scrollSuccesses ? ` • +${item.scrollSuccesses} Scroll` : ''}</div>
              <strong style="color:${r.color}">${esc(item.name)}${item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}</strong>
              <div class="inspect-item-stats">${esc(formatStats(eff))}</div>
              ${!isSelf ? renderEquipCompareHtml(ctx.player, eff, slot, true) : ''}
            </div>
          </div>`;
      })
      .join('');

    gearSectionHtml = `
      <div class="friends-section-label">Worn Equipment ${!isSelf ? '<span class="friends-tip">(Compared vs your worn gear)</span>' : ''}</div>
      <div class="inspect-gear-grid">${cards}</div>
    `;
  }

  container.innerHTML = `
    <div class="inspect-panel">
      <div class="inspect-hero-header">
        <div class="inspect-doll-box">
          <canvas id="inspect-paperdoll-canvas" width="92" height="100"></canvas>
        </div>
        <div class="inspect-hero-identity">
          <div class="inspect-name-row">
            <strong>${esc(snap.name)}</strong>
            <span class="lvl-tag">Lv.${snap.level}</span>
            <span class="inspect-class-pill" style="border-color:${sub ? sub.color : (snap.jobTier ?? 0) === 0 ? '#d6cbb5' : cls.accentColor}; color:${sub ? sub.color : (snap.jobTier ?? 0) === 0 ? '#d6cbb5' : cls.accentColor}">
              ${esc(getPlayerJobDisplayName(snap))}
            </span>
          </div>
          <div class="inspect-badges-row">
            <span class="inspect-zone-pill">${pixelIconHtml('pin', 'px-icon-xs')} ${esc(snap.zoneName)}</span>
            ${titleBadgeHtml}
            ${guildBadgeHtml}
            ${petBadgeHtml}
            ${mountBadgeHtml}
          </div>
          ${actionsHtml}
        </div>
      </div>

      <div class="inspect-stats-grid">
        <div class="inspect-stat"><span>HP</span><strong>${snap.maxHp}</strong></div>
        <div class="inspect-stat"><span>MP</span><strong>${snap.maxMp}</strong></div>
        <div class="inspect-stat"><span>ATK</span><strong>${snap.attack}</strong></div>
        <div class="inspect-stat"><span>MAG</span><strong>${snap.magic}</strong></div>
        <div class="inspect-stat"><span>DEF</span><strong>${snap.defense}</strong></div>
        <div class="inspect-stat"><span>CRIT</span><strong>${snap.critChance}%</strong></div>
        <div class="inspect-stat"><span>Quest Pts</span><strong>${snap.questPoints} QP</strong></div>
        <div class="inspect-stat"><span>Slayer</span><strong>Lv.${snap.slayerLevel}</strong></div>
        <div class="inspect-stat"><span>Best Rift</span><strong>${snap.highestRiftTier > 0 ? `T${snap.highestRiftTier}` : '—'}</strong></div>
        <div class="inspect-stat"><span>Duels</span><strong>${snap.duelWins ?? 0}W-${snap.duelLosses ?? 0}L</strong></div>
      </div>

      ${gearSectionHtml}
    </div>
  `;

  // Draw live pixel paper-doll of the inspected hero
  const canvas = container.querySelector<HTMLCanvasElement>('#inspect-paperdoll-canvas');
  if (canvas) {
    const c2d = canvas.getContext('2d');
    if (c2d) {
      const w = canvas.width;
      const h = canvas.height;
      c2d.clearRect(0, 0, w, h);
      const auraColor =
        snap.weaponUpgrade >= 8
          ? 'rgba(255, 213, 79, 0.34)'
          : snap.weaponUpgrade >= 5
            ? 'rgba(111, 214, 255, 0.28)'
            : 'rgba(229, 190, 106, 0.18)';
      const aura = c2d.createRadialGradient(w * 0.5, h * 0.5, 6, w * 0.5, h * 0.5, w * 0.46);
      aura.addColorStop(0, auraColor);
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      c2d.fillStyle = aura;
      c2d.fillRect(0, 0, w, h);
      c2d.fillStyle = 'rgba(0,0,0,0.44)';
      c2d.beginPath();
      c2d.ellipse(w * 0.5, h * 0.87, w * 0.32, h * 0.085, 0, 0, Math.PI * 2);
      c2d.fill();
      const appearance = snap.equipped ?? equipmentMapToAppearance(snap.equipment);
      const sprite = getCharacterSprite(snap.classId, 'idle', appearance, snap.cosmetics);
      const drawSize = Math.round(w * 0.78);
      c2d.imageSmoothingEnabled = false;
      c2d.drawImage(sprite, Math.round((w - drawSize) / 2), Math.round(h * 0.86 - drawSize + 4), drawSize, drawSize);
    }
  }

  container.querySelector<HTMLButtonElement>('#btn-inspect-trade')?.addEventListener('click', () => {
    dismissEquipTooltip('inspect');
    ctx.send({ type: 'trade_request', targetPlayerId: snap.id });
  });
  container.querySelector<HTMLButtonElement>('#btn-inspect-duel')?.addEventListener('click', () => {
    dismissEquipTooltip('inspect');
    ctx.send({ type: 'duel_request', targetPlayerId: snap.id });
    ctx.onClose();
  });
  container.querySelector<HTMLButtonElement>('#btn-inspect-whisper')?.addEventListener('click', () => {
    dismissEquipTooltip('inspect');
    ctx.onStartWhisper(snap.name);
  });
  container.querySelector<HTMLButtonElement>('#btn-inspect-friend')?.addEventListener('click', () => {
    if (isFriend) {
      ctx.send({ type: 'friend_remove', targetName: snap.name });
    } else {
      ctx.send({ type: 'friend_add', targetName: snap.name });
    }
  });
  container.querySelector<HTMLButtonElement>('#btn-inspect-party')?.addEventListener('click', () => {
    ctx.send({ type: 'party_invite', targetName: snap.name });
  });

  const openTargetSlotTooltip = (slot: EquipSlot, anchorEl: HTMLElement): void => {
    const selItem = snap.equipment[slot];
    const borderColor = selItem ? RARITY_TABLE[selItem.rarity].color : '#7a6852';
    const html = selItem
      ? (() => {
          const eff = getEffectiveItemStats(selItem);
          const r = RARITY_TABLE[selItem.rarity];
          return `
            <div class="equip-tip-top">
              <div class="equip-tip-icon" style="border-color:${r.color}99;">
                <img src="${getItemSpriteDataUrl(selItem.templateId)}" alt="" class="item-sprite-img" draggable="false" />
                ${renderItemClassCornerPip(selItem, ctx.player.classId)}
                ${selItem.upgradeLevel > 0 ? `<span class="compact-tile-upg">+${selItem.upgradeLevel}</span>` : ''}
              </div>
              <div class="equip-tip-meta">
                <div class="equip-tip-head">
                  <strong class="equip-tip-title" style="color:${r.color}">${esc(selItem.name)}${selItem.upgradeLevel > 0 ? ` +${selItem.upgradeLevel}` : ''}</strong>
                  <button type="button" class="compact-inspector-close" data-close-equip-inspect="1" aria-label="Close">✕</button>
                </div>
                <div class="equip-tip-sub">
                  <span class="item-rarity-pill" style="color:${r.color}">${r.label}</span>
                  ${renderItemClassBadge(selItem, ctx.player)}
                  <span class="equip-slot-tag">${SLOT_LABELS[slot]}</span>
                  ${selItem.scrollSuccesses ? `<span class="scroll-slot-pill">+${selItem.scrollSuccesses} Scroll</span>` : ''}
                </div>
              </div>
            </div>
            <div class="equip-tip-stats">${esc(formatStats(eff))}</div>
            ${!isSelf ? renderEquipCompareHtml(ctx.player, eff, slot, true) : ''}`;
        })()
      : `
        <div class="equip-tip-head">
          <strong class="equip-tip-title" style="color:var(--ink-muted)">${SLOT_LABELS[slot]} — Empty</strong>
          <button type="button" class="compact-inspector-close" data-close-equip-inspect="1" aria-label="Close">✕</button>
        </div>
        <div class="equip-tip-stats" style="color:var(--ink-muted)">No ${SLOT_LABELS[slot].toLowerCase()} equipped.</div>`;

    mountEquipTooltip('inspect', anchorEl, html, borderColor, 'vertical', (tipEl) => {
      tipEl.querySelector<HTMLButtonElement>('[data-close-equip-inspect]')?.addEventListener('click', () => {
        dismissEquipTooltip('inspect');
      });
    });
    bindEquipTooltipScrollDismiss(container, 'inspect');
  };

  container.querySelectorAll<HTMLButtonElement>('[data-inspect-target-slot]').forEach((btn) => {
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const slot = btn.dataset.inspectTargetSlot as EquipSlot | undefined;
      if (!slot) return;
      if (inspectedTargetEquipSlot === slot && activeEquipTooltipOwner === 'inspect') {
        dismissEquipTooltip('inspect');
        return;
      }
      container.querySelectorAll<HTMLButtonElement>('[data-inspect-target-slot]').forEach((other) => {
        const isThis = other === btn;
        other.classList.toggle('is-selected', isThis);
        other.style.borderColor = isThis ? '#facc15' : (other.dataset.baseBorderColor ?? '#5a4a3a99');
      });
      inspectedTargetEquipSlot = slot;
      openTargetSlotTooltip(slot, btn);
    });
  });

  if (ctx.compactPhone && inspectedTargetEquipSlot && activeEquipTooltipOwner === 'inspect') {
    const activeBtn = container.querySelector<HTMLButtonElement>(
      `[data-inspect-target-slot="${inspectedTargetEquipSlot}"]`
    );
    if (activeBtn) {
      openTargetSlotTooltip(inspectedTargetEquipSlot, activeBtn);
    } else {
      dismissEquipTooltip('inspect');
    }
  }
}

function renderTrade(container: HTMLElement, ctx: ModalContext): void {
  const trade = ctx.activeTrade;
  if (!trade) {
    container.innerHTML = `<div class="social-empty">No active trade session right now. Tap a nearby hero or open Friends to send a Trade request!</div>`;
    return;
  }

  const { player, compactPhone } = ctx;
  const bothLocked = trade.self.locked && trade.partner.locked;
  const offeredIdSet = new Set(trade.self.items.map((it) => it.id));

  const statusPillHtml = bothLocked
    ? trade.self.confirmed
      ? `<div class="trade-banner is-ready">✓ You confirmed! Waiting for <strong>${esc(trade.partner.name)}</strong> to Final Confirm…</div>`
      : `<div class="trade-banner is-ready">${pixelIconHtml('lock', 'px-icon-xs')} Both offers locked! Verify items &amp; gold carefully, then tap <strong>Final Confirm Trade</strong>.</div>`
    : `<div class="trade-banner">Step 1: Add items or Gold below &amp; press <strong>Lock Offer</strong>. <span class="trade-safe-note">Any edit resets both locks.</span></div>`;

  const renderSideStatus = (locked: boolean, confirmed: boolean): string => {
    if (confirmed) return `<span class="trade-state-pill is-confirmed">✓ Confirmed</span>`;
    if (locked) return `<span class="trade-state-pill is-locked">${pixelIconHtml('lock', 'px-icon-xs')} Locked</span>`;
    return `<span class="trade-state-pill">Editing…</span>`;
  };

  const myOfferedHtml =
    trade.self.items.length > 0
      ? trade.self.items
          .map((item) => {
            const r = RARITY_TABLE[item.rarity];
            return `
              <div class="trade-offer-item" style="border-color:${r.color}77">
                ${renderItemIconTile(item.templateId, item.rarity, { upgradeLevel: item.upgradeLevel, quantity: item.quantity, compact: true, viewerClassId: player.classId })}
                <div class="trade-offer-item-meta">
                  <div style="display:flex; align-items:center; gap:4px; flex-wrap:wrap;">
                    <strong style="color:${r.color}">${esc(item.name)}${item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}</strong>
                    ${renderItemClassBadge(item, player, { mini: true })}
                  </div>
                  ${item.quantity > 1 ? `<span class="social-meta">Qty ×${item.quantity}</span>` : ''}
                </div>
                <button type="button" class="trade-remove-btn" data-trade-toggle-item="${esc(item.id)}" title="Remove from offer">✕</button>
              </div>`;
          })
          .join('')
      : `<div class="trade-empty-slot">No items offered yet</div>`;

  const partnerOfferedHtml =
    trade.partner.items.length > 0
      ? trade.partner.items
          .map((item) => {
            const r = RARITY_TABLE[item.rarity];
            const eff = item.kind === 'equipment' ? getEffectiveItemStats(item) : undefined;
            const compareHtml =
              item.kind === 'equipment' && item.slot
                ? renderEquipCompareHtml(player, eff, item.slot, true)
                : '';
            return `
              <div class="trade-offer-item is-partner-item" style="border-color:${r.color}88">
                ${renderItemIconTile(item.templateId, item.rarity, { upgradeLevel: item.upgradeLevel, quantity: item.quantity, compact: true, viewerClassId: player.classId })}
                <div class="trade-offer-item-meta">
                  <div style="display:flex; align-items:center; gap:4px; flex-wrap:wrap;">
                    <strong style="color:${r.color}">${esc(item.name)}${item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}</strong>
                    ${renderItemClassBadge(item, player, { mini: true })}
                  </div>
                  <div class="social-meta">${item.kind === 'equipment' && eff ? esc(formatStats(eff)) : item.quantity > 1 ? `Qty ×${item.quantity}` : esc(ITEM_TEMPLATES[item.templateId]?.description ?? '')}</div>
                  ${compareHtml}
                </div>
              </div>`;
          })
          .join('')
      : `<div class="trade-empty-slot">Partner has not added items yet</div>`;

  const bagPickerHtml =
    player.inventory.length > 0
      ? player.inventory
          .map((item) => {
            const inTrade = offeredIdSet.has(item.id);
            const isLockedItem = Boolean(item.locked);
            const r = RARITY_TABLE[item.rarity];
            const clsMeta = getItemClassBadgeMeta(item);
            return `
              <button
                type="button"
                class="trade-bag-tile${inTrade ? ' is-in-trade' : ''}${isLockedItem ? ' is-locked-item' : ''}"
                data-trade-toggle-item="${esc(item.id)}"
                ${isLockedItem ? 'disabled title="Item is locked in Bag — unlock it before trading"' : `title="${esc(item.name)}${item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''} • ${esc(clsMeta.label)}"`}
                style="border-color:${inTrade ? '#4ade80' : `${r.color}88`}"
              >
                ${renderItemIconTile(item.templateId, item.rarity, { upgradeLevel: item.upgradeLevel, quantity: item.quantity, compact: true, viewerClassId: player.classId })}
                ${inTrade ? '<span class="trade-tile-badge is-in">✓</span>' : ''}
                ${isLockedItem ? `<span class="trade-tile-badge is-lock">${pixelIconHtml('lock', 'px-icon-xs')}</span>` : ''}
              </button>`;
          })
          .join('')
      : `<div class="trade-empty-slot">Your backpack is empty.</div>`;

  container.innerHTML = `
    <div class="trade-panel${compactPhone ? ' is-compact' : ''}">
      ${statusPillHtml}

      <div class="trade-columns">
        <div class="trade-pane${trade.self.locked ? ' is-locked-pane' : ''}">
          <div class="trade-pane-head">
            <div>
              <strong>Your Offer</strong>
              <span class="social-meta">(${trade.self.items.length}/8)</span>
            </div>
            ${renderSideStatus(trade.self.locked, trade.self.confirmed)}
          </div>
          <div class="trade-gold-box">
            <form id="trade-gold-form" class="trade-gold-form">
              <label for="trade-gold-input" class="trade-gold-label">Gold:</label>
              <input id="trade-gold-input" type="number" min="0" max="${player.gold}" value="${trade.self.gold}" />
              <button type="submit" class="btn-secondary btn-xs">Set</button>
            </form>
            <div class="trade-gold-chips">
              <button type="button" class="trade-chip-btn" data-trade-gold-add="10">+10g</button>
              <button type="button" class="trade-chip-btn" data-trade-gold-add="50">+50g</button>
              <button type="button" class="trade-chip-btn" data-trade-gold-add="250">+250g</button>
              <button type="button" class="trade-chip-btn" data-trade-gold-set="0">0g</button>
              <span class="trade-gold-have">Bag: ${player.gold}g</span>
            </div>
          </div>
          <div class="trade-offer-list">${myOfferedHtml}</div>
        </div>

        <div class="trade-pane${trade.partner.locked ? ' is-locked-pane' : ''}">
          <div class="trade-pane-head">
            <div>
              <strong>${esc(trade.partner.name)}</strong>
              <span class="social-meta">Lv.${trade.partner.level} (${trade.partner.items.length}/8)</span>
            </div>
            ${renderSideStatus(trade.partner.locked, trade.partner.confirmed)}
          </div>
          <div class="trade-partner-gold">
            <span>Partner Gold:</span>
            <strong class="gold-pill">${trade.partner.gold}g</strong>
          </div>
          <div class="trade-offer-list">${partnerOfferedHtml}</div>
        </div>
      </div>

      <div class="trade-bag-section">
        <div class="friends-section-head">
          <span class="friends-section-label">Tap Backpack Items to Offer (${player.inventory.length}/${MAX_INVENTORY_SIZE})</span>
          <span class="friends-tip">${pixelIconHtml('lock', 'px-icon-xs')} Locked items stay protected</span>
        </div>
        <div class="trade-bag-grid">${bagPickerHtml}</div>
      </div>

      <div class="trade-footer-actions">
        <button type="button" id="btn-trade-cancel" class="btn-danger btn-xs">Cancel Trade</button>
        <button type="button" id="btn-trade-lock" class="btn-secondary">
          ${trade.self.locked ? `${pixelIconHtml('unlock', 'px-icon-xs')} Unlock Offer` : `${pixelIconHtml('lock', 'px-icon-xs')} Step 1: Lock Offer`}
        </button>
        <button type="button" id="btn-trade-confirm" class="btn-primary${bothLocked ? ' is-ready-confirm' : ''}" ${!bothLocked || trade.self.confirmed ? 'disabled' : ''}>
          ${trade.self.confirmed ? '✓ Confirmed (Waiting…)' : '✓ Step 2: Final Confirm'}
        </button>
      </div>
    </div>
  `;

  const goldForm = container.querySelector<HTMLFormElement>('#trade-gold-form');
  goldForm?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const input = container.querySelector<HTMLInputElement>('#trade-gold-input');
    const val = Math.max(0, Math.min(player.gold, Math.floor(Number(input?.value ?? 0) || 0)));
    ctx.send({ type: 'trade_set_gold', gold: val });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-trade-gold-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.dataset.tradeGoldAdd ?? 0);
      const next = Math.max(0, Math.min(player.gold, trade.self.gold + delta));
      ctx.send({ type: 'trade_set_gold', gold: next });
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-trade-gold-set]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = Math.max(0, Math.min(player.gold, Number(btn.dataset.tradeGoldSet ?? 0)));
      ctx.send({ type: 'trade_set_gold', gold: next });
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-trade-toggle-item]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const itemId = btn.dataset.tradeToggleItem;
      if (itemId) ctx.send({ type: 'trade_toggle_item', itemId });
    });
  });

  container.querySelector<HTMLButtonElement>('#btn-trade-lock')?.addEventListener('click', () => {
    ctx.send({ type: 'trade_lock' });
  });
  container.querySelector<HTMLButtonElement>('#btn-trade-confirm')?.addEventListener('click', () => {
    ctx.send({ type: 'trade_confirm' });
  });
  container.querySelector<HTMLButtonElement>('#btn-trade-cancel')?.addEventListener('click', () => {
    ctx.send({ type: 'trade_cancel' });
  });
}

function renderCompactShopGrid(
  container: HTMLElement,
  ctx: ModalContext,
  owner: 'merchant' | 'skilling_vendor',
  offers: ReadonlyArray<{ templateId: string; price: number }>,
  headerHtml: string,
  rerender: () => void,
  showOwnedTag = false
): void {
  const { player } = ctx;

  const openShopOfferTooltip = (offer: { templateId: string; price: number }, anchorEl: HTMLElement): void => {
    const tpl = ITEM_TEMPLATES[offer.templateId];
    if (!tpl) return;
    inspectedShopOfferId = offer.templateId;
    const rarity: Rarity =
      tpl.defaultRarity ??
      (offer.templateId === 'safe_charm'
        ? 'rare'
        : offer.templateId === 'starlight_stone'
          ? 'uncommon'
          : 'common');
    const r = RARITY_TABLE[rarity];
    const owned = showOwnedTag && player.inventory.some((i) => i.templateId === offer.templateId);
    const reqUnlock = getRequiredQuestUnlockForTemplate(offer.templateId);
    const isLocked = Boolean(reqUnlock && !hasQuestUnlock(player, reqUnlock));
    const lockMeta = reqUnlock ? QUEST_UNLOCK_METADATA[reqUnlock] : null;
    const compareHtml =
      tpl.kind === 'equipment' && tpl.slot && tpl.baseStats
        ? renderEquipCompareHtml(player, tpl.baseStats, tpl.slot, true)
        : '';

    const html = `
      <div class="equip-tooltip-head">
        ${renderItemIconTile(offer.templateId, rarity, { compact: true, viewerClassId: player.classId })}
        <div class="equip-tooltip-title-col">
          <div class="equip-tooltip-title-row">
            <strong style="color:${r.color}">${esc(tpl.name)}</strong>
            <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
          </div>
          <div class="equip-tooltip-badges">
            ${renderItemClassBadge(tpl, player)}
            <span class="gold-pill">${offer.price}g</span>
            ${owned ? '<span class="item-rarity-pill" style="color:#6ee787;">Owned</span>' : ''}
          </div>
        </div>
      </div>
      <div class="equip-tooltip-stats">${esc(tpl.description)}</div>
      ${compareHtml}
      ${
        isLocked && lockMeta
          ? `<div class="quest-lock-note">${pixelIconHtml('lock', 'px-icon-xs')} Complete <strong>${esc(lockMeta.questName)}</strong> to unlock</div>`
          : ''
      }
      <div class="equip-tooltip-actions">
        <button type="button" class="btn-primary btn-xs" data-tt-buy="${offer.templateId}" ${isLocked || player.gold < offer.price ? 'disabled' : ''}>
          ${isLocked ? `${pixelIconHtml('lock', 'px-icon-xs')} Quest Locked` : `Buy (${offer.price}g)`}
        </button>
      </div>`;

    mountAnchoredTooltip({
      owner,
      key: `shop:${offer.templateId}`,
      anchorEl,
      html,
      borderColor: r.color,
      preferredSide: 'right',
      ariaLabel: tpl.name,
      bindEvents: (tooltipEl) => {
        tooltipEl.querySelector<HTMLButtonElement>('[data-close-tt]')?.addEventListener('click', () => {
          dismissEquipTooltip(owner);
        });
        tooltipEl.querySelector<HTMLButtonElement>('[data-tt-buy]')?.addEventListener('click', () => {
          ctx.send({ type: 'buy_item', templateId: offer.templateId });
        });
      }
    });
  };

  const tilesHtml = offers
    .map((offer) => {
      const tpl = ITEM_TEMPLATES[offer.templateId];
      if (!tpl) return '';
      const rarity: Rarity =
        tpl.defaultRarity ??
        (offer.templateId === 'safe_charm'
          ? 'rare'
          : offer.templateId === 'starlight_stone'
            ? 'uncommon'
            : 'common');
      const r = RARITY_TABLE[rarity];
      const reqUnlock = getRequiredQuestUnlockForTemplate(offer.templateId);
      const isLocked = Boolean(reqUnlock && !hasQuestUnlock(player, reqUnlock));
      const owned = showOwnedTag && player.inventory.some((i) => i.templateId === offer.templateId);
      const isSel = activeEquipTooltipOwner === owner && inspectedShopOfferId === offer.templateId;
      const clsMeta = getItemClassBadgeMeta(tpl);
      return `
        <button
          type="button"
          class="compact-shop-tile${isSel ? ' is-selected' : ''}${isLocked ? ' is-dimmed' : ''}"
          data-inspect-shop="${offer.templateId}"
          data-tt-anchor="1"
          data-tt-owner="${owner}"
          data-base-border-color="${r.color}"
          style="border-color:${isSel ? '#ffe07d' : r.color};"
          title="${esc(tpl.name)} • ${esc(clsMeta.label)} (${offer.price}g)"
        >
          <img src="${getItemSpriteDataUrl(offer.templateId)}" alt="" class="item-sprite-img" draggable="false" />
          ${isLocked ? `<span class="compact-tile-warn">${pixelIconHtml('lock', 'px-icon-xs')}</span>` : owned ? '<span class="compact-tile-key">✓</span>' : ''}
          ${renderItemClassCornerPip(tpl, player.classId, 'is-tr')}
          <span class="compact-shop-price">${offer.price}g</span>
        </button>`;
    })
    .join('');

  container.innerHTML = `
    ${headerHtml}
    <div class="compact-inspector-hint">Tap any shop item icon below to inspect &amp; buy.</div>
    <div class="compact-shop-grid">${tilesHtml}</div>
  `;

  bindEquipTooltipScrollDismiss(container, owner);
  bindBagSellButtons(container, ctx, rerender);

  container.querySelectorAll<HTMLButtonElement>('[data-inspect-shop]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tid = btn.dataset.inspectShop!;
      const offer = offers.find((o) => o.templateId === tid);
      if (!offer) return;
      if (activeEquipTooltipOwner === owner && activeEquipTooltipKey === `shop:${tid}`) {
        dismissEquipTooltip(owner);
      } else {
        openShopOfferTooltip(offer, btn);
      }
    });
  });

  if (activeEquipTooltipOwner === owner && inspectedShopOfferId) {
    const liveOffer = offers.find((o) => o.templateId === inspectedShopOfferId);
    const anchor = liveOffer
      ? container.querySelector<HTMLButtonElement>(`[data-inspect-shop="${inspectedShopOfferId}"]`)
      : null;
    if (liveOffer && anchor) {
      openShopOfferTooltip(liveOffer, anchor);
    } else {
      dismissEquipTooltip(owner);
    }
  }
}

function renderMerchant(container: HTMLElement, ctx: ModalContext): void {
  const { player, compactPhone } = ctx;
  if (compactPhone) {
    renderCompactShopGrid(
      container,
      ctx,
      'merchant',
      MERCHANT_STOCK,
      `<div class="bag-section-bar" style="margin-bottom:2px;">
        <div style="font-size:0.76rem; color:var(--ink-muted);">Gold: <strong style="color:var(--gold-bright)">${player.gold}g</strong></div>
        ${renderSellJunkBtnHtml(player, true)}
      </div>${renderSellAllSafetyBannerHtml(player)}`,
      () => renderMerchant(container, ctx),
      false
    );
    return;
  }

  const rows = MERCHANT_STOCK.map((offer) => {
    const tpl = ITEM_TEMPLATES[offer.templateId];
    const shopRarity: Rarity =
      offer.templateId === 'safe_charm' ? 'rare' : offer.templateId === 'starlight_stone' ? 'uncommon' : 'common';
    const reqUnlock = getRequiredQuestUnlockForTemplate(offer.templateId);
    const isLocked = Boolean(reqUnlock && !hasQuestUnlock(player, reqUnlock));
    const lockMeta = reqUnlock ? QUEST_UNLOCK_METADATA[reqUnlock] : null;
    const compareHtml =
      tpl.kind === 'equipment' && tpl.slot && tpl.baseStats
        ? renderEquipCompareHtml(player, tpl.baseStats, tpl.slot, false)
        : '';
    return `
      <div class="item-card item-card-with-sprite${isLocked ? ' shop-item-locked' : ''}">
        ${renderItemIconTile(offer.templateId, shopRarity, { compact: true, viewerClassId: player.classId })}
        <div class="item-card-content">
          <div class="item-card-top">
            <span class="item-name">${esc(tpl.name)}</span>
            <span class="item-card-pills">
              ${renderItemClassBadge(tpl, player)}
              <span class="gold-pill">${offer.price}g</span>
            </span>
          </div>
          <div class="item-stats-line">${esc(tpl.description)}</div>
          ${compareHtml}
          ${
            isLocked && lockMeta
              ? `<div class="quest-lock-note">${pixelIconHtml('lock', 'px-icon-xs')} Quest Required: <strong>${esc(lockMeta.questName)}</strong></div>`
              : ''
          }
          <div class="item-actions">
            <button type="button" class="btn-secondary" data-buy="${offer.templateId}" ${isLocked || player.gold < offer.price ? 'disabled' : ''}>
              ${isLocked ? `${pixelIconHtml('lock', 'px-icon-xs')} Quest Locked` : `Buy (${offer.price}g)`}
            </button>
          </div>
        </div>
      </div>`;
  }).join('');

  container.innerHTML = `
    <div class="bag-section-bar">
      <div style="font-size:0.8rem; color:var(--ink-muted);">Your Gold: <strong style="color:var(--gold-bright)">${player.gold}g</strong></div>
      ${renderSellJunkBtnHtml(player, false)}
    </div>
    ${renderSellAllSafetyBannerHtml(player)}
    <div class="shop-grid">${rows}</div>
  `;

  bindBagSellButtons(container, ctx, () => renderMerchant(container, ctx));
  container.querySelectorAll<HTMLButtonElement>('[data-buy]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.send({ type: 'buy_item', templateId: btn.dataset.buy! }));
  });
}

function renderSettings(container: HTMLElement, ctx: ModalContext): void {
  const pct = Math.round(ctx.minimapScale * 100);
  const musicPct = Math.round(ctx.musicVolume * 100);
  const presets = [
    { label: 'S · 75%', scale: 0.75 },
    { label: 'M · 100%', scale: 1.0 },
    { label: 'L · 135%', scale: 1.35 },
    { label: 'XL · 170%', scale: 1.7 }
  ];
  const presetHtml = presets
    .map(
      (p) =>
        `<button type="button" class="settings-preset-btn${Math.abs(ctx.minimapScale - p.scale) < 0.03 ? ' active' : ''}" data-minimap-preset="${p.scale}" ${ctx.showMinimap ? '' : 'disabled'}>${p.label}</button>`
    )
    .join('');

  const musicPresets = [
    { label: 'Soft · 30%', vol: 0.3 },
    { label: 'Cozy · 55%', vol: 0.55 },
    { label: 'Full · 90%', vol: 0.9 }
  ];
  const musicPresetHtml = musicPresets
    .map(
      (p) =>
        `<button type="button" class="settings-preset-btn${Math.abs(ctx.musicVolume - p.vol) < 0.04 ? ' active' : ''}" data-music-preset="${p.vol}" ${ctx.musicEnabled ? '' : 'disabled'}>${p.label}</button>`
    )
    .join('');

  container.innerHTML = `
    <div class="settings-summary-card">
      <div class="settings-toggle-row">
        <div class="settings-toggle-info">
          <strong>Zone Background Music</strong>
          <span class="settings-toggle-desc">Whimsical area-themed music that crossfades as you travel between towns, lakes, forests, mines, ruins, and dungeons.</span>
          <span class="music-now-playing-pill">♪ Now Playing: <strong>${esc(ctx.currentTrackTitle)}</strong> — ${esc(ctx.currentTrackVibe)}</span>
        </div>
        <label class="settings-switch" aria-label="Toggle Background Music">
          <input id="modal-toggle-music" type="checkbox" ${ctx.musicEnabled ? 'checked' : ''} />
          <span class="settings-switch-slider"></span>
        </label>
      </div>
      <div id="modal-music-vol-row" class="settings-range-row${ctx.musicEnabled ? '' : ' settings-row-disabled'}">
        <div class="settings-range-head">
          <div class="settings-toggle-info">
            <strong>Music Volume</strong>
            <span class="settings-toggle-desc">Balance background melodies beneath combat &amp; skilling SFX.</span>
          </div>
          <span id="modal-music-vol-value" class="settings-range-value">${musicPct}%</span>
        </div>
        <input
          id="modal-music-vol-slider"
          class="settings-range-slider"
          type="range"
          min="10"
          max="100"
          step="5"
          value="${musicPct}"
          aria-label="Music Volume Percentage"
          ${ctx.musicEnabled ? '' : 'disabled'}
        />
        <div class="settings-size-presets" role="group" aria-label="Music Volume Presets">
          ${musicPresetHtml}
        </div>
      </div>
      <div class="settings-toggle-row">
        <div class="settings-toggle-info">
          <strong>Sound Effects (SFX)</strong>
          <span class="settings-toggle-desc">Play retro combat, ability, loot, and footstep audio.</span>
        </div>
        <label class="settings-switch" aria-label="Toggle Sound Effects">
          <input id="modal-toggle-sound" type="checkbox" ${ctx.soundEnabled ? 'checked' : ''} />
          <span class="settings-switch-slider"></span>
        </label>
      </div>
      <div class="settings-toggle-row">
        <div class="settings-toggle-info">
          <strong>Minimap Overlay</strong>
          <span class="settings-toggle-desc">Show the top-right radar minimap with portals, allies, and nearby enemies.</span>
        </div>
        <label class="settings-switch" aria-label="Toggle Minimap Overlay">
          <input id="modal-toggle-minimap" type="checkbox" ${ctx.showMinimap ? 'checked' : ''} />
          <span class="settings-switch-slider"></span>
        </label>
      </div>
      <div id="modal-minimap-size-row" class="settings-range-row${ctx.showMinimap ? '' : ' settings-row-disabled'}">
        <div class="settings-range-head">
          <div class="settings-toggle-info">
            <strong>Minimap Size</strong>
            <span class="settings-toggle-desc">Scale the minimap from compact (60%) to extra large (180%).</span>
          </div>
          <span id="modal-minimap-size-value" class="settings-range-value">${pct}%</span>
        </div>
        <input
          id="modal-minimap-size-slider"
          class="settings-range-slider"
          type="range"
          min="60"
          max="180"
          step="5"
          value="${pct}"
          aria-label="Minimap Size Percentage"
          ${ctx.showMinimap ? '' : 'disabled'}
        />
        <div class="settings-size-presets" role="group" aria-label="Minimap Size Presets">
          ${presetHtml}
        </div>
      </div>
      <div class="settings-toggle-row">
        <div class="settings-toggle-info">
          <strong>Biome Weather Particles</strong>
          <span class="settings-toggle-desc">Snowflakes, desert sand wisps, volcanic embers, falling petals, and lake sparkles.</span>
        </div>
        <label class="settings-switch" aria-label="Toggle Weather Particles">
          <input id="modal-toggle-weather" type="checkbox" ${ctx.showWeather ? 'checked' : ''} />
          <span class="settings-switch-slider"></span>
        </label>
      </div>
      <div class="settings-toggle-row">
        <div class="settings-toggle-info">
          <strong>Auto-Pickup Gold Coins</strong>
          <span class="settings-toggle-desc">Automatically vacuum nearby gold coins dropped by monsters within 1.5 tiles.</span>
        </div>
        <label class="settings-switch" aria-label="Toggle Auto-Pickup Gold">
          <input id="modal-toggle-auto-gold" type="checkbox" ${ctx.player.lootSettings?.autoGoldPickup !== false ? 'checked' : ''} />
          <span class="settings-switch-slider"></span>
        </label>
      </div>
      <div class="settings-range-row">
        <div class="settings-range-head">
          <div class="settings-toggle-info">
            <strong>Loot Display &amp; Auto-Loot Filter</strong>
            <span class="settings-toggle-desc">Hide ground beams &amp; skip pet auto-loot below your chosen item rarity.</span>
          </div>
        </div>
        <div class="settings-size-presets" role="group" aria-label="Minimum Loot Filter Rarity">
          ${(['common', 'uncommon', 'rare', 'epic'] as const)
            .map((rar) => {
              const curRar = ctx.player.lootSettings?.minLootRarity ?? 'common';
              const label = rar === 'common' ? 'All' : `${RARITY_TABLE[rar].label}+`;
              return `<button type="button" class="settings-preset-btn${curRar === rar ? ' active' : ''}" data-loot-filter="${rar}">${label}</button>`;
            })
            .join('')}
        </div>
      </div>
      <div class="settings-toggle-row">
        <div class="settings-toggle-info">
          <strong>Camera Zoom</strong>
          <span class="settings-toggle-desc">Adjust battlefield camera scale (100%, 125%, 82%).</span>
        </div>
        <button id="modal-btn-zoom" type="button" class="btn-secondary">${esc(ctx.zoomLabel)}</button>
      </div>
      <div class="settings-range-row">
        <div class="settings-range-head">
          <div class="settings-toggle-info">
            <strong>Interface Layout</strong>
            <span class="settings-toggle-desc">Auto matches iPad &amp; touch tablets to the streamlined horizontal iPhone HUD and menus.</span>
          </div>
        </div>
        <div class="settings-size-presets" role="group" aria-label="Interface Layout Mode">
          <button type="button" class="settings-preset-btn${ctx.hudLayoutPref === 'auto' ? ' active' : ''}" data-hud-layout="auto">Auto</button>
          <button type="button" class="settings-preset-btn${ctx.hudLayoutPref === 'compact' ? ' active' : ''}" data-hud-layout="compact">Mobile &amp; iPad</button>
          <button type="button" class="settings-preset-btn${ctx.hudLayoutPref === 'desktop' ? ' active' : ''}" data-hud-layout="desktop">Desktop</button>
        </div>
      </div>
      <div class="settings-toggle-row">
        <div class="settings-toggle-info">
          <strong>Reduced Screen Shake</strong>
          <span class="settings-toggle-desc">Dampen heavy critical hit and boss-slam camera shake.</span>
        </div>
        <label class="settings-switch" aria-label="Toggle Reduced Screen Shake">
          <input id="modal-toggle-reduced-shake" type="checkbox" ${ctx.reducedScreenShake ? 'checked' : ''} />
          <span class="settings-switch-slider"></span>
        </label>
      </div>
      <div class="settings-range-row">
        <div class="settings-range-head">
          <div class="settings-toggle-info">
            <strong>Floating Damage Text Size</strong>
            <span class="settings-toggle-desc">Scale floating damage numbers and combat callouts on the battlefield.</span>
          </div>
        </div>
        <div class="settings-size-presets" role="group" aria-label="Floating Damage Text Size">
          <button type="button" class="settings-preset-btn${ctx.damageTextScale === 'compact' ? ' active' : ''}" data-dmg-text-scale="compact">Compact</button>
          <button type="button" class="settings-preset-btn${ctx.damageTextScale === 'normal' ? ' active' : ''}" data-dmg-text-scale="normal">Normal</button>
          <button type="button" class="settings-preset-btn${ctx.damageTextScale === 'large' ? ' active' : ''}" data-dmg-text-scale="large">Large</button>
        </div>
      </div>
      <div class="settings-toggle-row">
        <div class="settings-toggle-info">
          <strong>Colorblind-Friendly Aggro &amp; Telegraphs</strong>
          <span class="settings-toggle-desc">Use high-contrast amber, vermilion, and sky-blue hues for boss telegraphs, aggro rings, and status tags.</span>
        </div>
        <label class="settings-switch" aria-label="Toggle Colorblind-Friendly Palette">
          <input id="modal-toggle-colorblind" type="checkbox" ${ctx.colorblindMode ? 'checked' : ''} />
          <span class="settings-switch-slider"></span>
        </label>
      </div>
      <div class="settings-toggle-row">
        <div class="settings-toggle-info">
          <strong>Left-Handed Touch Layout</strong>
          <span class="settings-toggle-desc">Mirror the touch movement stick to the bottom-right and combat buttons to the bottom-left.</span>
        </div>
        <label class="settings-switch" aria-label="Toggle Left-Handed Touch Layout">
          <input id="modal-toggle-left-handed" type="checkbox" ${ctx.leftHandedHud ? 'checked' : ''} />
          <span class="settings-switch-slider"></span>
        </label>
      </div>
      <div class="settings-toggle-row">
        <div class="settings-toggle-info">
          <strong>Live Combat Meter (DPS / HPS)</strong>
          <span class="settings-toggle-desc">Off by default (Advanced): show a compact tappable DPS, HPS &amp; ability breakdown pill during combat and Training Dummy parses.</span>
        </div>
        <label class="settings-switch" aria-label="Toggle Live Combat Meter">
          <input id="modal-toggle-combat-meter" type="checkbox" ${ctx.showCombatMeter ? 'checked' : ''} />
          <span class="settings-switch-slider"></span>
        </label>
      </div>
    </div>

    <div class="settings-summary-card damage-skin-card">
      <div class="damage-skin-header">
        <div>
          <strong>Combat Damage Skins</strong>
          <div class="settings-toggle-desc">Customize your floating combat hits &amp; critical strikes.</div>
        </div>
        <span class="item-rarity-pill" style="color:var(--gold-bright);">
          ${DAMAGE_SKIN_LIST.filter((s) => isDamageSkinUnlocked(ctx.player, s.id)).length} / ${DAMAGE_SKIN_LIST.length} Unlocked
        </span>
      </div>
      <div class="damage-skin-grid">
        ${DAMAGE_SKIN_LIST.map((skin) => {
          const unlocked = isDamageSkinUnlocked(ctx.player, skin.id);
          const active = (ctx.player.damageSkin ?? 'classic') === skin.id;
          return `
            <button
              type="button"
              class="damage-skin-tile${active ? ' is-active' : ''}${unlocked ? '' : ' is-locked'}"
              data-damage-skin="${skin.id}"
              ${unlocked ? '' : 'disabled'}
              title="${esc(unlocked ? skin.tagline : `Locked: ${skin.unlockLabel}`)}"
            >
              <div class="damage-skin-preview">
                <span class="dmg-sample-hit" style="color:${skin.hitColor}; font-family:${skin.fontFamily}; text-shadow: 0 1px 0 ${skin.critOutline}, 1px 0 0 ${skin.critOutline}, -1px 0 0 ${skin.critOutline}, 0 -1px 0 ${skin.critOutline};">84</span>
                <span class="dmg-sample-crit" style="color:${skin.critColor}; font-family:${skin.fontFamily}; text-shadow: 0 2px 0 ${skin.critOutline}, 1px 0 0 ${skin.critOutline}, -1px 0 0 ${skin.critOutline}, 0 -1px 0 ${skin.critOutline};">${esc(skin.sampleText)}</span>
              </div>
              <div class="damage-skin-meta">
                <strong>${esc(skin.name)}</strong>
                <span>${unlocked ? (active ? 'Equipped ✓' : 'Tap to Equip') : `${pixelIconHtml('lock', 'px-icon-xs')} ${esc(skin.unlockLabel)}`}</span>
              </div>
            </button>`;
        }).join('')}
      </div>
    </div>
  `;

  const sizeRow = container.querySelector<HTMLElement>('#modal-minimap-size-row');
  const sizeVal = container.querySelector<HTMLElement>('#modal-minimap-size-value');
  const sizeSlider = container.querySelector<HTMLInputElement>('#modal-minimap-size-slider');
  const presetBtns = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-minimap-preset]'));

  const syncSizeUi = (scale: number, enabled: boolean) => {
    const nextPct = Math.round(scale * 100);
    if (sizeVal) sizeVal.textContent = `${nextPct}%`;
    if (sizeSlider) {
      sizeSlider.value = String(nextPct);
      sizeSlider.disabled = !enabled;
    }
    if (sizeRow) sizeRow.classList.toggle('settings-row-disabled', !enabled);
    presetBtns.forEach((btn) => {
      const s = Number(btn.dataset.minimapPreset);
      btn.classList.toggle('active', Math.abs(scale - s) < 0.03);
      btn.disabled = !enabled;
    });
  };

  const musicVolRow = container.querySelector<HTMLElement>('#modal-music-vol-row');
  const musicVolVal = container.querySelector<HTMLElement>('#modal-music-vol-value');
  const musicVolSlider = container.querySelector<HTMLInputElement>('#modal-music-vol-slider');
  const musicPresetBtns = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-music-preset]'));

  const syncMusicVolUi = (vol: number, enabled: boolean) => {
    const nextPct = Math.round(vol * 100);
    if (musicVolVal) musicVolVal.textContent = `${nextPct}%`;
    if (musicVolSlider) {
      musicVolSlider.value = String(nextPct);
      musicVolSlider.disabled = !enabled;
    }
    if (musicVolRow) musicVolRow.classList.toggle('settings-row-disabled', !enabled);
    musicPresetBtns.forEach((btn) => {
      const v = Number(btn.dataset.musicPreset);
      btn.classList.toggle('active', Math.abs(vol - v) < 0.04);
      btn.disabled = !enabled;
    });
  };

  container.querySelector<HTMLInputElement>('#modal-toggle-music')?.addEventListener('change', (ev) => {
    const enabled = (ev.currentTarget as HTMLInputElement).checked;
    ctx.onToggleMusic(enabled);
    const curVol = musicVolSlider ? Number(musicVolSlider.value) / 100 : ctx.musicVolume;
    syncMusicVolUi(curVol, enabled);
  });

  musicVolSlider?.addEventListener('input', () => {
    const vol = Number(musicVolSlider.value) / 100;
    ctx.onChangeMusicVolume(vol);
    syncMusicVolUi(vol, true);
  });

  musicPresetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const vol = Number(btn.dataset.musicPreset);
      ctx.onChangeMusicVolume(vol);
      syncMusicVolUi(vol, true);
    });
  });

  container.querySelector<HTMLInputElement>('#modal-toggle-minimap')?.addEventListener('change', (ev) => {
    const enabled = (ev.currentTarget as HTMLInputElement).checked;
    ctx.onToggleMinimap(enabled);
    const curScale = sizeSlider ? Number(sizeSlider.value) / 100 : ctx.minimapScale;
    syncSizeUi(curScale, enabled);
  });

  sizeSlider?.addEventListener('input', () => {
    const scale = Number(sizeSlider.value) / 100;
    ctx.onChangeMinimapScale(scale);
    syncSizeUi(scale, true);
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const scale = Number(btn.dataset.minimapPreset);
      ctx.onChangeMinimapScale(scale);
      syncSizeUi(scale, true);
    });
  });

  container.querySelector<HTMLInputElement>('#modal-toggle-sound')?.addEventListener('change', (ev) => {
    ctx.onToggleSound((ev.currentTarget as HTMLInputElement).checked);
  });

  container.querySelector<HTMLInputElement>('#modal-toggle-weather')?.addEventListener('change', (ev) => {
    ctx.onToggleWeather((ev.currentTarget as HTMLInputElement).checked);
  });

  container.querySelector<HTMLInputElement>('#modal-toggle-auto-gold')?.addEventListener('change', (ev) => {
    ctx.send({
      type: 'set_loot_settings',
      autoGoldPickup: (ev.currentTarget as HTMLInputElement).checked
    });
  });

  const lootFilterBtns = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-loot-filter]'));
  lootFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const rar = btn.dataset.lootFilter as Rarity | undefined;
      if (!rar) return;
      lootFilterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      ctx.send({ type: 'set_loot_settings', minLootRarity: rar });
    });
  });

  container.querySelector<HTMLButtonElement>('#modal-btn-zoom')?.addEventListener('click', () => {
    ctx.onCycleZoom();
  });

  container.querySelectorAll<HTMLButtonElement>('[data-hud-layout]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pref = btn.dataset.hudLayout as 'auto' | 'compact' | 'desktop' | undefined;
      if (pref) ctx.onChangeHudLayout(pref);
    });
  });

  container.querySelector<HTMLInputElement>('#modal-toggle-reduced-shake')?.addEventListener('change', (ev) => {
    ctx.onToggleReducedShake((ev.currentTarget as HTMLInputElement).checked);
  });

  const dmgScaleBtns = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-dmg-text-scale]'));
  dmgScaleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const scale = btn.dataset.dmgTextScale as 'compact' | 'normal' | 'large' | undefined;
      if (!scale) return;
      dmgScaleBtns.forEach((b) => b.classList.toggle('active', b === btn));
      ctx.onChangeDamageTextScale(scale);
    });
  });

  container.querySelector<HTMLInputElement>('#modal-toggle-colorblind')?.addEventListener('change', (ev) => {
    ctx.onToggleColorblindMode((ev.currentTarget as HTMLInputElement).checked);
  });

  container.querySelector<HTMLInputElement>('#modal-toggle-left-handed')?.addEventListener('change', (ev) => {
    ctx.onToggleLeftHandedHud((ev.currentTarget as HTMLInputElement).checked);
  });

  container.querySelector<HTMLInputElement>('#modal-toggle-combat-meter')?.addEventListener('change', (ev) => {
    ctx.onToggleCombatMeter((ev.currentTarget as HTMLInputElement).checked);
  });

  container.querySelectorAll<HTMLButtonElement>('[data-damage-skin]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const skinId = btn.dataset.damageSkin as DamageSkinId | undefined;
      if (skinId) ctx.send({ type: 'set_damage_skin', skinId });
    });
  });
}

function renderSkills(container: HTMLElement, ctx: ModalContext): void {
  const { player, skillsTab } = ctx;
  const clogSummary = getCollectionLogSummary(player);
  const claimedCount = ZONE_DIARIES.filter((d) => player.claimedDiaries?.includes(d.id)).length;
  const readyDiariesCount = ZONE_DIARIES.filter((d) => {
    const p = evaluateDiaryProgress(player, d);
    return p.allDone && !p.claimed;
  }).length;

  const tabBarHtml = `
    <div class="talents-tabs" role="tablist">
      <button type="button" role="tab" class="talents-tab-btn${skillsTab === 'skills' ? ' active' : ''}" data-skills-tab="skills" id="tab-skills-main">
        Skills (12)
      </button>
      <button type="button" role="tab" class="talents-tab-btn${skillsTab === 'collection' ? ' active' : ''}" data-skills-tab="collection" id="tab-skills-collection">
        C-Log (${clogSummary.discovered}/${clogSummary.total})
      </button>
      <button type="button" role="tab" class="talents-tab-btn${skillsTab === 'diaries' ? ' active' : ''}" data-skills-tab="diaries" id="tab-skills-diaries">
        Diaries (${claimedCount}/${ZONE_DIARIES.length})${readyDiariesCount > 0 ? ` <span class="tab-badge-gold">${readyDiariesCount}!</span>` : ''}
      </button>
      <button type="button" role="tab" class="talents-tab-btn${skillsTab === 'hiscores' ? ' active' : ''}" data-skills-tab="hiscores" id="tab-skills-hiscores">
        ${pixelIconHtml('trophy', 'px-icon-xs')} Hiscores
      </button>
    </div>
  `;

  if (skillsTab === 'collection') {
    const log = player.collectionLog ?? {};
    const pct = clogSummary.total > 0 ? Math.round((clogSummary.discovered / clogSummary.total) * 100) : 0;
    const catHtml = COLLECTION_LOG_CATEGORIES.map((cat) => {
      const catFound = cat.templateIds.filter((id) => (log[id] ?? 0) > 0).length;
      const tiles = cat.templateIds
        .map((id) => {
          const tpl = ITEM_TEMPLATES[id];
          const count = log[id] ?? 0;
          const found = count > 0;
          const rarity: Rarity = tpl?.defaultRarity ?? 'common';
          const r = RARITY_TABLE[rarity];
          return `
            <div class="clog-tile${found ? ' is-found' : ' is-missing'}" title="${esc(tpl?.name ?? id)}${found ? ` (Obtained ×${count})` : ' (Undiscovered)'}" style="${found ? `border-color:${r.color}88;` : ''}">
              <img src="${getItemSpriteDataUrl(id)}" alt="${esc(tpl?.name ?? id)}" class="clog-tile-img" draggable="false" />
              <span class="clog-tile-name">${esc(tpl?.name ?? id)}</span>
              ${found ? `<span class="clog-tile-count" style="color:${r.color};">×${count}</span>` : `<span class="clog-tile-count">???</span>`}
            </div>`;
        })
        .join('');
      return `
        <div class="clog-category-card">
          <div class="quick-slots-head" style="margin-bottom:4px;">
            <strong style="color:var(--gold-bright); font-size:0.86rem;">${esc(cat.name)}</strong>
            <span class="item-rarity-pill" style="color:${catFound === cat.templateIds.length ? '#6ee787' : '#e2d7c5'};">${catFound} / ${cat.templateIds.length}</span>
          </div>
          <div class="item-stats-line" style="margin-bottom:8px;">${esc(cat.subtitle)}</div>
          <div class="clog-grid">${tiles}</div>
        </div>`;
    }).join('');

    container.innerHTML = `
      ${tabBarHtml}
      <div class="skills-guide-banner" style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
        <div>
          <strong>Collection Log</strong> — Automatically records unique Boss Relics, Rift Drops, Skilling Catches, Smithed Arms, PQ Exclusives &amp; Diary Capes!
        </div>
        <span class="item-rarity-pill" style="color:#ffd54f; font-weight:700;">${clogSummary.discovered} / ${clogSummary.total} (${pct}%)</span>
      </div>
      <div style="display:flex; flex-direction:column; gap:10px;">${catHtml}</div>
    `;
  } else if (skillsTab === 'diaries') {
    const diaryCardsHtml = ZONE_DIARIES.map((diary) => {
      const prog = evaluateDiaryProgress(player, diary);
      const capeTpl = ITEM_TEMPLATES[diary.rewardCapeTemplateId];
      const tasksHtml = prog.tasks
        .map(
          (t) => `
          <div class="diary-task-row${t.done ? ' is-done' : ''}">
            <span class="diary-task-check">${t.done ? '✓' : '○'}</span>
            <span class="diary-task-label">${esc(t.label)}</span>
            <span class="diary-task-prog">${t.current}/${t.goal}</span>
          </div>`
        )
        .join('');
      const barPct = Math.round((prog.completedCount / Math.max(1, prog.totalTasks)) * 100);
      return `
        <div class="diary-card${prog.claimed ? ' is-claimed' : prog.allDone ? ' is-ready' : ''}" style="border-color:${diary.color}66;">
          <div class="diary-card-head">
            <div>
              <strong style="color:${diary.color}; font-size:0.9rem;">${esc(diary.name)}</strong>
              <div class="diary-perk-line">✦ Permanent Perk: <strong>${esc(diary.perkLabel)}</strong></div>
            </div>
            <span class="item-rarity-pill" style="color:${prog.claimed ? '#6ee787' : prog.allDone ? '#fde047' : diary.color};">
              ${prog.claimed ? 'Claimed ✓' : prog.allDone ? 'Ready to Claim!' : `${prog.completedCount} / ${prog.totalTasks}`}
            </span>
          </div>
          <div class="skill-xp-track" style="margin:4px 0 6px;">
            <div class="skill-xp-fill" style="width:${barPct}%; background:${diary.color};"></div>
          </div>
          <div class="diary-task-list">${tasksHtml}</div>
          <div class="diary-reward-footer">
            <div class="diary-cape-preview">
              <img src="${getItemSpriteDataUrl(diary.rewardCapeTemplateId)}" alt="" class="cook-ing-icon" style="width:24px; height:24px;" draggable="false" />
              <span>Reward: <strong>${esc(capeTpl?.name ?? diary.rewardCapeTemplateId)}</strong> + ${diary.rewardGold}g + ${diary.rewardXp} XP</span>
            </div>
            ${
              prog.claimed
                ? `<span class="diary-claimed-tag">Perk Active ✓</span>`
                : `<button type="button" class="btn-primary btn-xs" data-claim-diary="${diary.id}" ${prog.allDone ? '' : 'disabled'}>
                    ${prog.allDone ? 'Claim Diary Reward' : `Complete ${prog.totalTasks - prog.completedCount} More`}
                  </button>`
            }
          </div>
        </div>`;
    }).join('');

    container.innerHTML = `
      ${tabBarHtml}
      <div class="skills-guide-banner">
        <strong>Zone Achievement Diaries:</strong> Complete every regional task in a zone to unlock permanent account-wide perks and claim its exclusive <strong>Zone Diary Cape</strong>!
      </div>
      <div style="display:flex; flex-direction:column; gap:10px;">${diaryCardsHtml}</div>
    `;
  } else if (skillsTab === 'hiscores') {
    const activeCat = ctx.hiscoresCategory;
    const catMeta = HISCORE_CATEGORIES.find((c) => c.id === activeCat) ?? HISCORE_CATEGORIES[0];
    const overviewCats = HISCORE_CATEGORIES.filter((c) => c.group === 'overview');
    const skillCats = HISCORE_CATEGORIES.filter((c) => c.group === 'skill');
    const snap = ctx.hiscores && ctx.hiscores.category === activeCat ? ctx.hiscores : null;

    const overviewPills = overviewCats
      .map(
        (c) =>
          `<button type="button" class="hs-cat-pill${activeCat === c.id ? ' active' : ''}" data-hs-cat="${c.id}" style="${activeCat === c.id ? `border-color:${c.accentColor}; color:${c.accentColor};` : ''}">${esc(c.shortLabel)}</button>`
      )
      .join('');
    const skillPills = skillCats
      .map(
        (c) =>
          `<button type="button" class="hs-cat-pill${activeCat === c.id ? ' active' : ''}" data-hs-cat="${c.id}" style="${activeCat === c.id ? `border-color:${c.accentColor}; color:${c.accentColor};` : ''}">${esc(c.shortLabel)}</button>`
      )
      .join('');

    const medalFor = (rank: number): string =>
      rank === 1 ? pixelIconHtml('medal_gold', 'px-icon-sm') : rank === 2 ? pixelIconHtml('medal_silver', 'px-icon-sm') : rank === 3 ? pixelIconHtml('medal_bronze', 'px-icon-sm') : `#${rank}`;

    let bodyHtml = `<div class="hs-loading">Loading Realm Hiscores for ${esc(catMeta.label)}...</div>`;
    if (snap) {
      const selfStrip = snap.selfEntry
        ? `
          <div class="hs-self-banner">
            <div>
              <span style="color:var(--ink-muted); font-size:0.7rem;">Your Rank (${esc(catMeta.shortLabel)}):</span>
              <strong style="color:var(--gold-bright); margin-left:4px;">${medalFor(snap.selfEntry.rank)} #${snap.selfEntry.rank}</strong>
              <span style="color:var(--ink-muted); font-size:0.72rem; margin-left:6px;">${esc(snap.selfEntry.detailText)}</span>
            </div>
            <span style="font-size:0.68rem; color:var(--ink-muted);">${snap.totalTracked} ranked</span>
          </div>`
        : `<div class="hs-self-banner"><span>${snap.totalTracked} tracked in ${esc(catMeta.label)}</span></div>`;

      const rowsHtml =
        snap.entries.length === 0
          ? `<p style="color:var(--ink-muted); font-size:0.78rem; margin:8px 0;">No entries ranked yet.</p>`
          : snap.entries
              .map((entry) => {
                const isSelf =
                  activeCat === 'guilds'
                    ? Boolean(player.guildId && entry.id === player.guildId)
                    : entry.id === player.id;
                const clsMeta = entry.classId ? CLASS_DEFS[entry.classId] : null;
                const clsColor =
                  entry.classId === 'knight' ? '#f5b041' : entry.classId === 'wizard' ? '#63b3ed' : '#6ee787';
                const tagHtml =
                  activeCat !== 'guilds' && entry.guildTag
                    ? `<span class="hs-guild-tag" style="color:${entry.guildColor ?? '#facc15'};">[${esc(entry.guildTag)}]</span> `
                    : '';
                return `
                  <div class="hs-row${isSelf ? ' is-self' : ''}${entry.rank <= 3 ? ` is-top-${entry.rank}` : ''}">
                    <span class="hs-rank">${medalFor(entry.rank)}</span>
                    <div class="hs-name-col">
                      <div class="hs-name-line">
                        <span class="hs-online-dot${entry.online ? ' is-online' : ''}" title="${entry.online ? 'Online' : 'Offline'}"></span>
                        ${tagHtml}<strong>${esc(entry.name)}</strong>
                        ${
                          clsMeta
                            ? `<span class="hs-class-chip" style="color:${entry.jobTier === 0 ? '#d6cbb5' : clsColor};">${esc(
                                getPlayerJobDisplayName({
                                  classId: entry.classId!,
                                  jobTier: entry.jobTier,
                                  subClass: entry.subClass ?? null
                                })
                              )}</span>`
                            : ''
                        }
                      </div>
                      <div class="hs-detail">${esc(entry.detailText)}</div>
                    </div>
                    <span class="hs-score" style="color:${catMeta.accentColor};">${entry.primaryValue.toLocaleString()}</span>
                  </div>`;
              })
              .join('');

      bodyHtml = `
        ${selfStrip}
        <div class="hs-list">${rowsHtml}</div>
      `;
    }

    container.innerHTML = `
      ${tabBarHtml}
      <div class="hs-header-bar">
        <div>
          <strong style="color:${catMeta.accentColor}; font-size:0.86rem;">${pixelIconHtml('trophy', 'px-icon-sm')} ${esc(catMeta.label)}</strong>
          <div style="font-size:0.68rem; color:var(--ink-muted);">Live rankings across all online &amp; saved Lutik heroes</div>
        </div>
        <button type="button" class="btn-secondary btn-xs" id="btn-hs-refresh">Refresh</button>
      </div>
      <div class="hs-cat-group">${overviewPills}</div>
      <div class="hs-cat-group hs-cat-skills">${skillPills}</div>
      ${bodyHtml}
    `;
  } else {
    const eqPole = getEquippedTool(player, 'fishing_pole', player.skills.fishing.level);
    const eqAxe = getEquippedTool(player, 'axe', player.skills.woodcutting.level);
    const eqPick = getEquippedTool(player, 'pickaxe', player.skills.mining.level);
    const bagPole = getBestToolInInventory(player.inventory, 'fishing_pole', player.skills.fishing.level);
    const bagAxe = getBestToolInInventory(player.inventory, 'axe', player.skills.woodcutting.level);
    const bagPick = getBestToolInInventory(player.inventory, 'pickaxe', player.skills.mining.level);

    const lifeCards: Array<{
      key: SkillGuideKey;
      name: string;
      icon: string;
      color: string;
      skill: { level: number; xp: number; xpToNext: number };
      subtitle: string;
      unlockNote: string;
    }> = [
      {
        key: 'fishing',
        name: 'Fishing',
        icon: eqPole?.item.templateId ?? bagPole?.item.templateId ?? 'wooden_fishing_pole',
        color: '#63d2ff',
        skill: player.skills.fishing,
        subtitle: eqPole
          ? `Equipped: ${eqPole.item.name} (T${eqPole.tier}) ✓`
          : bagPole
            ? `In Bag: ${bagPole.item.name} — Equip in Weapon slot to fish!`
            : 'No Fishing Pole — Equip one to fish',
        unlockNote: Object.values(FISHING_SPOT_TIERS)
          .map((s) => `${s.name} (Lv.${s.reqLevel})`)
          .join(' • ')
      },
      {
        key: 'woodcutting',
        name: 'Woodcutting',
        icon: eqAxe?.item.templateId ?? bagAxe?.item.templateId ?? 'iron_hatchet',
        color: '#9ae66e',
        skill: player.skills.woodcutting,
        subtitle: eqAxe
          ? `Equipped: ${eqAxe.item.name} (T${eqAxe.tier}) ✓`
          : bagAxe
            ? `In Bag: ${bagAxe.item.name} — Equip in Weapon slot to chop!`
            : 'No Axe — Equip one to chop timber',
        unlockNote: Object.values(WOODCUTTING_TREE_TIERS)
          .map((t) => `${t.name} (Lv.${t.reqLevel})`)
          .join(' • ')
      },
      {
        key: 'cooking',
        name: 'Cooking',
        icon: 'starlight_salmon_stew',
        color: '#ffb84d',
        skill: player.skills.cooking,
        subtitle: 'Cook raw fish + timber logs at any Campfire Hearth (0% burn at Starlight Cove!)',
        unlockNote: `${COOKING_RECIPES.filter((r) => player.skills.cooking.level >= r.reqLevel).length} / ${COOKING_RECIPES.length} recipes unlocked`
      },
      {
        key: 'mining',
        name: 'Mining',
        icon: eqPick?.item.templateId ?? bagPick?.item.templateId ?? 'bronze_pickaxe',
        color: '#fb923c',
        skill: player.skills.mining,
        subtitle: eqPick
          ? `Equipped: ${eqPick.item.name} (T${eqPick.tier}) ✓`
          : bagPick
            ? `In Bag: ${bagPick.item.name} — Equip in Weapon slot to mine!`
            : 'No Pickaxe — Equip one to mine in Ironpeak Quarry',
        unlockNote: Object.values(MINING_ORE_TIERS)
          .map((o) => `${o.name} (Lv.${o.reqLevel})`)
          .join(' • ')
      },
      {
        key: 'smithing',
        name: 'Smithing',
        icon: 'mithril_bar',
        color: '#f472b6',
        skill: player.skills.smithing,
        subtitle: 'Smelt mined ores & forge Mithril weapons, armor, Warding Charms & Scrolls at Ironpeak Anvil',
        unlockNote: `${SMITHING_RECIPES.filter((r) => player.skills.smithing.level >= r.reqLevel).length} / ${SMITHING_RECIPES.length} recipes unlocked`
      },
      {
        key: 'herblore',
        name: 'Herblore',
        icon: 'elixir_scholar',
        color: '#4ade80',
        skill: player.skills.herblore ?? { level: 1, xp: 0, xpToNext: 100 },
        subtitle: 'Forage wild herbs across all biomes & brew timed Combat/XP Elixirs at Alchemy Cauldrons',
        unlockNote: `${HERBLORE_RECIPES.filter((r) => (player.skills.herblore?.level ?? 1) >= r.reqLevel).length} / ${HERBLORE_RECIPES.length} elixirs • ${Object.values(HERB_PATCH_TIERS)
          .map((h) => `${h.name.split(' ')[0]} Lv.${h.reqLevel}`)
          .join(', ')}`
      },
      {
        key: 'runecrafting',
        name: 'Runecrafting',
        icon: 'waystone_rune',
        color: '#a78bfa',
        skill: player.skills.runecrafting ?? { level: 1, xp: 0, xpToNext: 100 },
        subtitle: 'Harvest Rune Essence Monoliths & attune Waystone, Combat & Aegis Ward Runes at Runic Altars',
        unlockNote: `${RUNECRAFTING_RECIPES.filter((r) => (player.skills.runecrafting?.level ?? 1) >= r.reqLevel).length} / ${RUNECRAFTING_RECIPES.length} runes unlocked`
      },
      {
        key: 'slayer',
        name: 'Slayer',
        icon: 'slayer_helm',
        color: '#f43f5e',
        skill: player.skills.slayer ?? { level: 1, xp: 0, xpToNext: 100 },
        subtitle: player.slayerTask
          ? `Active Task: ${player.slayerTask.killed}/${player.slayerTask.required} ${player.slayerTask.monsterName} (${player.slayerTask.zoneName})`
          : `Speak to Vex the Slayer Master in Valenhold • ${player.slayerPoints ?? 0} Slayer Pts`,
        unlockNote: `Streak: ${player.slayerStreak ?? 0} • Completed: ${player.slayerCompletedTotal ?? 0} • Unlocks: ${player.slayerUnlocks?.length ?? 0}/3`
      }
    ];

    const combatCards: Array<{
      key: SkillGuideKey;
      name: string;
      icon: string;
      color: string;
      skill: { level: number; xp: number; xpToNext: number };
    }> = [
      { key: 'melee', name: 'Melee', icon: 'iron_runeblade', color: '#f5b041', skill: player.skills.melee },
      { key: 'magic', name: 'Magic', icon: 'apprentice_staff', color: '#63b3ed', skill: player.skills.magic },
      { key: 'distance', name: 'Distance', icon: 'ashwood_bow', color: '#6ee787', skill: player.skills.distance },
      { key: 'defense', name: 'Defense', icon: 'oak_buckler', color: '#cbd5e1', skill: player.skills.defense }
    ];

    const allSkills: Array<{
      key: SkillGuideKey;
      name: string;
      shortName: string;
      icon: string;
      color: string;
      skill: { level: number; xp: number; xpToNext: number };
      subtitle?: string;
      unlockNote?: string;
    }> = [
      ...lifeCards.map((c) => ({
        ...c,
        shortName: c.name === 'Woodcutting' ? 'Woodcut' : c.name === 'Runecrafting' ? 'Runecraft' : c.name
      })),
      ...combatCards.map((c) => ({
        ...c,
        shortName: c.name
      }))
    ];

    const openSkillGuideTooltip = (skillKey: SkillGuideKey, anchorEl: HTMLElement): void => {
      const skillMeta = allSkills.find((s) => s.key === skillKey);
      if (!skillMeta) return;
      inspectedSkillKey = skillKey;
      const guide = getSkillGuide(skillKey);
      const curLv = skillMeta.skill.level;
      const pct = Math.min(100, Math.round((skillMeta.skill.xp / Math.max(1, skillMeta.skill.xpToNext)) * 100));
      const validCat = guide.categories.some((c) => c.id === inspectedSkillGuideCategory)
        ? inspectedSkillGuideCategory
        : 'all';
      inspectedSkillGuideCategory = validCat;

      const filtered =
        validCat === 'all' ? guide.entries : guide.entries.filter((e) => e.category === validCat);
      const catLabelById = new Map(guide.categories.map((c) => [c.id, c.label]));
      const unlockedCount = filtered.filter((e) => curLv >= e.level).length;

      const catTabsHtml = guide.categories
        .map((c) => {
          const count = c.id === 'all' ? guide.entries.length : guide.entries.filter((e) => e.category === c.id).length;
          const isActive = validCat === c.id;
          return `
            <button
              type="button"
              class="skill-guide-cat-btn${isActive ? ' active' : ''}"
              data-skill-guide-cat="${esc(c.id)}"
              style="${isActive ? `border-color:${guide.color}; color:${guide.color};` : ''}"
            >
              ${esc(c.label)} <span class="skill-guide-cat-count">${count}</span>
            </button>`;
        })
        .join('');

      const rowsHtml = filtered
        .map((entry) => {
          const isUnlocked = curLv >= entry.level;
          const catTag = catLabelById.get(entry.category) ?? entry.category;
          return `
            <div class="skill-guide-row${isUnlocked ? ' is-unlocked' : ' is-locked'}">
              <div class="skill-guide-lvl-col">
                <span class="skill-guide-lvl-badge${isUnlocked ? ' is-unlocked' : ''}">Lv.${entry.level}</span>
              </div>
              <div class="skill-guide-icon-box" style="border-color:${isUnlocked ? `${guide.color}88` : 'rgba(148,163,184,0.28)'};">
                <img src="${getItemSpriteDataUrl(entry.iconTemplateId)}" alt="" class="item-sprite-img" draggable="false" />
              </div>
              <div class="skill-guide-entry-body">
                <div class="skill-guide-entry-head">
                  <strong>${esc(entry.name)}</strong>
                  <span class="skill-guide-type-chip">${esc(catTag)}</span>
                </div>
                <div class="skill-guide-entry-detail">${esc(entry.detail)}</div>
                ${entry.location ? `<div class="skill-guide-entry-loc">${pixelIconHtml('pin', 'px-icon-xs')} ${esc(entry.location)}</div>` : ''}
              </div>
              <div class="skill-guide-state">
                ${isUnlocked ? '<span class="skill-guide-check" title="Unlocked">✓</span>' : `<span class="skill-guide-lock" title="Requires Lv.${entry.level}">${pixelIconHtml('lock', 'px-icon-xs')}</span>`}
              </div>
            </div>`;
        })
        .join('');

      const html = `
        <div class="skill-guide-tooltip-inner" id="skill-guide-panel" data-guide-skill="${esc(skillKey)}">
          <div class="equip-tooltip-head" style="align-items:flex-start;">
            <div class="item-icon-tile item-icon-tile-sm" style="border-color:${guide.color}99; flex-shrink:0;">
              <img src="${getItemSpriteDataUrl(skillMeta.icon)}" alt="" class="item-sprite-img" draggable="false" />
            </div>
            <div class="equip-tooltip-title-col">
              <div class="equip-tooltip-title-row">
                <strong style="color:${guide.color};">${esc(guide.name)} Skill Guide</strong>
                <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close Skill Guide">✕</button>
              </div>
              <div class="equip-tooltip-badges">
                <span class="skill-lvl-pill">Lv.${curLv} • ${skillMeta.skill.xp}/${skillMeta.skill.xpToNext} XP (${pct}%)</span>
              </div>
            </div>
          </div>
          <div class="skill-xp-track" style="margin:2px 0 4px;">
            <div class="skill-xp-fill" style="width:${pct}%; background:${guide.color};"></div>
          </div>
          <div class="skill-guide-summary">${esc(guide.summary)}</div>
          ${skillMeta.subtitle ? `<div class="skill-guide-status-line">${esc(skillMeta.subtitle)}</div>` : ''}
          <div class="skill-guide-cats" role="tablist" aria-label="${esc(guide.name)} Unlock Categories">
            ${catTabsHtml}
          </div>
          <div class="skill-guide-list">
            ${rowsHtml}
          </div>
          <div class="skill-guide-footer">
            <span>Unlocked <strong>${unlockedCount} / ${filtered.length}</strong> in ${esc(catLabelById.get(validCat) ?? 'All')}</span>
            <span>Level Unlock Table</span>
          </div>
        </div>`;

      mountAnchoredTooltip({
        owner: 'skills',
        key: `skill:${skillKey}`,
        anchorEl,
        html,
        borderColor: guide.color,
        preferredSide: 'right',
        wide: true,
        ariaLabel: `${guide.name} Skill Guide`,
        bindEvents: (tooltipEl) => {
          tooltipEl.querySelector<HTMLButtonElement>('[data-close-tt]')?.addEventListener('click', () => {
            dismissEquipTooltip('skills');
          });
          tooltipEl.querySelectorAll<HTMLButtonElement>('[data-skill-guide-cat]').forEach((catBtn) => {
            catBtn.addEventListener('click', () => {
              const cat = catBtn.dataset.skillGuideCat;
              if (!cat) return;
              inspectedSkillGuideCategory = cat;
              openSkillGuideTooltip(skillKey, anchorEl);
            });
          });
        }
      });
    };

    if (ctx.compactPhone) {
      const tilesHtml = allSkills
        .map((s) => {
          const pct = Math.min(100, Math.round((s.skill.xp / Math.max(1, s.skill.xpToNext)) * 100));
          const isSel = activeEquipTooltipOwner === 'skills' && inspectedSkillKey === s.key;
          const baseBorder = `${s.color}66`;
          return `
            <button
              type="button"
              class="compact-skill-tile${isSel ? ' is-selected' : ''}"
              data-open-skill-guide="${s.key}"
              data-tt-anchor="1"
              data-tt-owner="skills"
              data-base-border-color="${baseBorder}"
              style="border-color:${isSel ? '#ffe07d' : baseBorder};"
              title="${esc(s.name)} Lv.${s.skill.level} — Tap for level unlocks"
            >
              <div class="compact-skill-top">
                <img src="${getItemSpriteDataUrl(s.icon)}" alt="" class="compact-skill-img" draggable="false" />
                <strong class="compact-skill-lvl" style="color:${s.color}">${s.skill.level}</strong>
              </div>
              <span class="compact-skill-name">${esc(s.shortName)}</span>
              <div class="compact-skill-bar">
                <div class="compact-skill-bar-fill" style="width:${pct}%; background:${s.color};"></div>
              </div>
            </button>`;
        })
        .join('');

      container.innerHTML = `
        ${tabBarHtml}
        <div class="compact-inspector-hint">Tap any skill tile below (like <strong>Fishing</strong>) to open its level unlock guide!</div>
        <div class="compact-skill-grid">${tilesHtml}</div>
      `;
    } else {
      const renderSkillRow = (
        key: SkillGuideKey,
        name: string,
        iconTpl: string,
        color: string,
        sk: { level: number; xp: number; xpToNext: number },
        sub?: string,
        unlock?: string
      ) => {
        const pct = Math.min(100, Math.round((sk.xp / Math.max(1, sk.xpToNext)) * 100));
        const isSelected = activeEquipTooltipOwner === 'skills' && inspectedSkillKey === key;
        return `
          <button
            type="button"
            class="skill-card skill-card-btn${isSelected ? ' is-selected' : ''}"
            data-open-skill-guide="${key}"
            data-tt-anchor="1"
            data-tt-owner="skills"
            style="${isSelected ? `border-color:${color};` : ''}"
          >
            <div class="item-icon-tile item-icon-tile-sm" style="border-color:${color}66;">
              <img src="${getItemSpriteDataUrl(iconTpl)}" alt="" class="item-sprite-img" draggable="false" />
            </div>
            <div class="skill-card-body">
              <div class="skill-card-head">
                <strong style="color:${color}">${esc(name)}</strong>
                <div class="skill-card-head-right">
                  <span class="skill-lvl-pill">Lv.${sk.level} • ${sk.xp}/${sk.xpToNext} XP (${pct}%)</span>
                  <span class="skill-guide-open-pill">Unlocks ▸</span>
                </div>
              </div>
              <div class="skill-xp-track">
                <div class="skill-xp-fill" style="width:${pct}%; background:${color};"></div>
              </div>
              ${sub ? `<div class="item-stats-line">${esc(sub)}</div>` : ''}
              ${unlock ? `<div class="skill-unlock-note">${esc(unlock)}</div>` : ''}
            </div>
          </button>`;
      };

      container.innerHTML = `
        ${tabBarHtml}
        <div class="skills-guide-banner">
          <strong>Tip:</strong> Tap any skill below (e.g. <strong>Fishing</strong>, <strong>Woodcutting</strong>, <strong>Mining</strong>) to pop open its <strong>Level Unlock Guide</strong> right beside it!
        </div>
        <div>
          <h3 class="section-heading">Life Skills (Gathering, Cooking &amp; Smithing)</h3>
          <div class="skills-list">
            ${lifeCards.map((c) => renderSkillRow(c.key, c.name, c.icon, c.color, c.skill, c.subtitle, c.unlockNote)).join('')}
          </div>
        </div>
        <div>
          <h3 class="section-heading">Combat Proficiencies</h3>
          <div class="skills-grid-2">
            ${combatCards.map((c) => renderSkillRow(c.key, c.name, c.icon, c.color, c.skill)).join('')}
          </div>
        </div>
      `;
    }

    bindEquipTooltipScrollDismiss(container, 'skills');

    container.querySelectorAll<HTMLButtonElement>('[data-open-skill-guide]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.openSkillGuide as SkillGuideKey | undefined;
        if (!key) return;
        if (activeEquipTooltipOwner === 'skills' && activeEquipTooltipKey === `skill:${key}`) {
          dismissEquipTooltip('skills');
        } else {
          inspectedSkillGuideCategory = 'all';
          openSkillGuideTooltip(key, btn);
        }
      });
    });

    if (activeEquipTooltipOwner === 'skills' && inspectedSkillKey) {
      const anchor = container.querySelector<HTMLButtonElement>(`[data-open-skill-guide="${inspectedSkillKey}"]`);
      if (anchor) {
        openSkillGuideTooltip(inspectedSkillKey, anchor);
      } else {
        dismissEquipTooltip('skills');
      }
    }
  }

  container.querySelectorAll<HTMLButtonElement>('[data-skills-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      dismissEquipTooltip('skills');
      const tab = btn.dataset.skillsTab as SkillsTabMode;
      ctx.onSetSkillsTab(tab);
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-claim-diary]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.send({ type: 'claim_diary', diaryId: btn.dataset.claimDiary! });
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-hs-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.hsCat as HiscoreCategory;
      if (cat) ctx.onSelectHiscoresCategory(cat);
    });
  });

  container.querySelector<HTMLButtonElement>('#btn-hs-refresh')?.addEventListener('click', () => {
    ctx.send({ type: 'hiscores_query', category: ctx.hiscoresCategory });
  });
}

function renderCooking(container: HTMLElement, ctx: ModalContext): void {
  const { player } = ctx;
  const cookSk = player.skills.cooking;
  const cookPct = Math.min(100, Math.round((cookSk.xp / Math.max(1, cookSk.xpToNext)) * 100));
  const [slotQ, slotE] = getQuickConsumableSlots(player);
  const hasMirrorlakeDiary = hasDiaryPerk(player, 'mirrorlake_fish_and_hearth');
  const isStarlightHearth = player.zoneId === 'starlight_cove';

  const recipeHtml = COOKING_RECIPES.map((rec) => {
    const outTpl = ITEM_TEMPLATES[rec.outputTemplateId];
    const rarity: Rarity = outTpl?.defaultRarity ?? 'common';
    const r = RARITY_TABLE[rarity];
    const unlocked = cookSk.level >= rec.reqLevel;
    const burnChance = getCookingBurnChance(cookSk.level, rec.reqLevel, player.zoneId, hasMirrorlakeDiary);
    const burnPct = Math.round(burnChance * 100);

    let maxCraft = 999;
    const ingChips = rec.ingredients
      .map((ing) => {
        const owned = getConsumableQuantity(player, ing.templateId);
        maxCraft = Math.min(maxCraft, Math.floor(owned / ing.quantity));
        const ok = owned >= ing.quantity;
        const ingName = ITEM_TEMPLATES[ing.templateId]?.name ?? ing.templateId;
        return `
          <span class="cook-ing-chip${ok ? ' ok' : ' missing'}">
            <img src="${getItemSpriteDataUrl(ing.templateId)}" alt="" class="cook-ing-icon" draggable="false" />
            ${esc(ingName)} (${owned}/${ing.quantity})
          </span>`;
      })
      .join('');

    const ownedOut = getConsumableQuantity(player, rec.outputTemplateId);
    const canCook = unlocked && maxCraft >= 1;
    const isBoundQ = slotQ === rec.outputTemplateId;
    const isBoundE = slotE === rec.outputTemplateId;
    const burnBadge = unlocked
      ? burnPct === 0
        ? `<span class="cook-burn-badge safe">0% Burn ✓</span>`
        : `<span class="cook-burn-badge risk">${pixelIconHtml('node_fire', 'px-icon-xs')} ${burnPct}% Burn Risk</span>`
      : '';

    return `
      <div class="item-card item-card-with-sprite${unlocked ? '' : ' cook-locked'}" style="border-color:${r.color}55">
        ${renderItemIconTile(rec.outputTemplateId, rarity, { quantity: ownedOut > 0 ? ownedOut : undefined })}
        <div class="item-card-content">
          <div class="item-card-top">
            <span class="item-name" style="color:${r.color}">${esc(outTpl?.name ?? rec.outputTemplateId)}</span>
            <span class="item-rarity-pill" style="color:${unlocked ? '#ffb84d' : 'var(--ink-muted)'}">
              ${unlocked ? `Cook Lv.${rec.reqLevel} • +${rec.xp} XP` : `Unlocks Cook Lv.${rec.reqLevel}`}
            </span>
          </div>
          <div class="item-stats-line">${esc(rec.summary)} ${burnBadge}</div>
          <div class="cook-ing-row">${ingChips}</div>
          <div class="item-actions">
            <button type="button" class="btn-primary btn-xs" data-cook="${rec.id}:1" ${canCook ? '' : 'disabled'}>Cook 1</button>
            ${
              maxCraft > 1
                ? `<button type="button" class="btn-secondary btn-xs" data-cook="${rec.id}:${Math.min(20, maxCraft)}" ${canCook ? '' : 'disabled'}>Cook All (${Math.min(20, maxCraft)})</button>`
                : ''
            }
            ${
              ownedOut > 0
                ? `<button type="button" class="btn-secondary btn-xs btn-bind-slot${isBoundQ ? ' is-bound' : ''}" data-cook-bind="0:${rec.outputTemplateId}">${isBoundQ ? 'Slot Q ✓' : 'Bind Q'}</button>
                   <button type="button" class="btn-secondary btn-xs btn-bind-slot${isBoundE ? ' is-bound' : ''}" data-cook-bind="1:${rec.outputTemplateId}">${isBoundE ? 'Slot E ✓' : 'Bind E'}</button>`
                : ''
            }
          </div>
        </div>
      </div>`;
  }).join('');

  const hearthBonusNote = isStarlightHearth
    ? '<span class="cook-burn-badge safe">✦ Starlight Cove Hearth: 0% Burn Bonus Active!</span>'
    : hasMirrorlakeDiary
      ? '<span class="cook-burn-badge safe">✦ Mirrorlake Diary: -50% Burn Risk Active!</span>'
      : '<span style="font-size:0.72rem; color:var(--ink-muted);">Master recipes (+4 Cooking levels above req) or cook at Starlight Cove for 0% burn.</span>';

  container.innerHTML = `
    <div class="cook-header-card">
      <div>
        <strong style="color:#ffbe6b;">${pixelIconHtml('node_fire', 'px-icon-sm')} ${esc(ctx.cookingCampfireName || 'Campfire Hearth')}</strong>
        <div class="item-stats-line">Combine caught fish &amp; chopped timber into meals that heal more than potions or grant combat buffs!</div>
        <div style="margin-top:4px;">${hearthBonusNote}</div>
      </div>
      <div class="cook-lvl-box">
        <strong>Cooking Lv.${cookSk.level}</strong>
        <div class="skill-xp-track" style="width:120px;">
          <div class="skill-xp-fill" style="width:${cookPct}%; background:#ffb84d;"></div>
        </div>
        <span>${cookSk.xp}/${cookSk.xpToNext} XP</span>
      </div>
    </div>
    <div style="display:flex; flex-direction:column; gap:8px;">${recipeHtml}</div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-cook]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [recipeId, countStr] = btn.dataset.cook!.split(':');
      ctx.send({ type: 'cook_recipe', recipeId, count: Number(countStr) || 1 });
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-cook-bind]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [slotStr, tplId] = btn.dataset.cookBind!.split(':');
      const idx = Number(slotStr);
      const next: [string, string] = [...getQuickConsumableSlots(player)] as [string, string];
      if (idx === 0 || idx === 1) {
        next[idx] = tplId;
        ctx.send({ type: 'set_quick_consumables', slots: next });
      }
    });
  });
}

function renderSmithing(container: HTMLElement, ctx: ModalContext): void {
  const { player } = ctx;
  const smithSk = player.skills.smithing;
  const smithPct = Math.min(100, Math.round((smithSk.xp / Math.max(1, smithSk.xpToNext)) * 100));
  const hasIronpeakDiary = hasDiaryPerk(player, 'ironpeak_double_bars');

  const renderRecipeCard = (rec: (typeof SMITHING_RECIPES)[number]) => {
    const outTpl = ITEM_TEMPLATES[rec.outputTemplateId];
    const rarity: Rarity = outTpl?.defaultRarity ?? 'common';
    const r = RARITY_TABLE[rarity];
    const unlocked = smithSk.level >= rec.reqLevel;

    let maxCraft = 999;
    const ingChips = rec.ingredients
      .map((ing) => {
        const owned = getConsumableQuantity(player, ing.templateId);
        maxCraft = Math.min(maxCraft, Math.floor(owned / ing.quantity));
        const ok = owned >= ing.quantity;
        const ingName = ITEM_TEMPLATES[ing.templateId]?.name ?? ing.templateId;
        return `
          <span class="cook-ing-chip${ok ? ' ok' : ' missing'}">
            <img src="${getItemSpriteDataUrl(ing.templateId)}" alt="" class="cook-ing-icon" draggable="false" />
            ${esc(ingName)} (${owned}/${ing.quantity})
          </span>`;
      })
      .join('');

    const ownedOut = outTpl?.stackable
      ? getConsumableQuantity(player, rec.outputTemplateId)
      : player.inventory.filter((i) => i.templateId === rec.outputTemplateId).length;
    const canSmith = unlocked && maxCraft >= 1;
    const verb = rec.category === 'smelt' ? 'Smelt' : 'Forge';
    const qtyLabel = rec.outputQuantity && rec.outputQuantity > 1 ? ` ×${rec.outputQuantity}` : '';
    const batchCap = outTpl?.stackable ? 20 : 5;

    return `
      <div class="item-card item-card-with-sprite${unlocked ? '' : ' cook-locked'}" style="border-color:${r.color}55">
        ${renderItemIconTile(rec.outputTemplateId, rarity, { quantity: ownedOut > 0 ? ownedOut : undefined, viewerClassId: player.classId })}
        <div class="item-card-content">
          <div class="item-card-top">
            <span class="item-name" style="color:${r.color}">${esc(outTpl?.name ?? rec.outputTemplateId)}${qtyLabel}</span>
            <span class="item-card-pills">
              ${outTpl ? renderItemClassBadge(outTpl, player) : ''}
              <span class="item-rarity-pill" style="color:${unlocked ? '#f472b6' : 'var(--ink-muted)'}">
                ${unlocked ? `Smith Lv.${rec.reqLevel} • +${rec.xp} XP` : `Unlocks Smith Lv.${rec.reqLevel}`}
              </span>
            </span>
          </div>
          <div class="item-stats-line">${esc(rec.summary)}</div>
          <div class="cook-ing-row">${ingChips}</div>
          <div class="item-actions">
            <button type="button" class="btn-primary btn-xs" data-smith="${rec.id}:1" ${canSmith ? '' : 'disabled'}>${verb} 1</button>
            ${
              maxCraft > 1
                ? `<button type="button" class="btn-secondary btn-xs" data-smith="${rec.id}:${Math.min(batchCap, maxCraft)}" ${canSmith ? '' : 'disabled'}>${verb} All (${Math.min(batchCap, maxCraft)})</button>`
                : ''
            }
          </div>
        </div>
      </div>`;
  };

  const smeltRecipes = SMITHING_RECIPES.filter((r) => r.category === 'smelt');
  const forgeRecipes = SMITHING_RECIPES.filter((r) => r.category === 'forge');

  container.innerHTML = `
    <div class="cook-header-card" style="border-color:#fb923c66;">
      <div>
        <strong style="color:#fb923c;">${pixelIconHtml('node_anvil', 'px-icon-sm')} ${esc(ctx.smithingAnvilName || 'Ironpeak Furnace & Anvil')}</strong>
        <div class="item-stats-line">Smelt mined Ironpeak ores into bars, then hammer them into Whetstones, Starlight Stones, Mithril Gear &amp; Scrolls!</div>
        ${
          hasIronpeakDiary
            ? `<div style="margin-top:4px;"><span class="cook-burn-badge safe">✦ Ironpeak Diary Active: +20% Double Ingot Smelting Yield!</span></div>`
            : ''
        }
      </div>
      <div class="cook-lvl-box">
        <strong>Smithing Lv.${smithSk.level}</strong>
        <div class="skill-xp-track" style="width:120px;">
          <div class="skill-xp-fill" style="width:${smithPct}%; background:#f472b6;"></div>
        </div>
        <span>${smithSk.xp}/${smithSk.xpToNext} XP</span>
      </div>
    </div>
    <div>
      <h3 class="section-heading">Smelting Furnace (Ore → Bars)</h3>
      <div style="display:flex; flex-direction:column; gap:8px;">${smeltRecipes.map(renderRecipeCard).join('')}</div>
    </div>
    <div>
      <h3 class="section-heading">Anvil Forging (Bars → Gear, Charms &amp; Scrolls)</h3>
      <div style="display:flex; flex-direction:column; gap:8px;">${forgeRecipes.map(renderRecipeCard).join('')}</div>
    </div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-smith]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [recipeId, countStr] = btn.dataset.smith!.split(':');
      ctx.send({ type: 'smith_recipe', recipeId, count: Number(countStr) || 1 });
    });
  });
}

function renderHerblore(container: HTMLElement, ctx: ModalContext): void {
  const { player } = ctx;
  const herbSk = player.skills.herblore ?? { level: 1, xp: 0, xpToNext: 55 };
  const herbPct = Math.min(100, Math.round((herbSk.xp / Math.max(1, herbSk.xpToNext)) * 100));

  const cardsHtml = HERBLORE_RECIPES.map((rec) => {
    const outTpl = ITEM_TEMPLATES[rec.outputTemplateId];
    const rarity: Rarity = outTpl?.defaultRarity ?? 'common';
    const r = RARITY_TABLE[rarity];
    const unlocked = herbSk.level >= rec.reqLevel;

    let maxCraft = 999;
    const ingChips = rec.ingredients
      .map((ing) => {
        const owned = getConsumableQuantity(player, ing.templateId);
        maxCraft = Math.min(maxCraft, Math.floor(owned / ing.quantity));
        const ok = owned >= ing.quantity;
        const ingName = ITEM_TEMPLATES[ing.templateId]?.name ?? ing.templateId;
        return `
          <span class="cook-ing-chip${ok ? ' ok' : ' missing'}">
            <img src="${getItemSpriteDataUrl(ing.templateId)}" alt="" class="cook-ing-icon" draggable="false" />
            ${esc(ingName)} (${owned}/${ing.quantity})
          </span>`;
      })
      .join('');

    const ownedOut = getConsumableQuantity(player, rec.outputTemplateId);
    const canBrew = unlocked && maxCraft >= 1;

    return `
      <div class="item-card item-card-with-sprite${unlocked ? '' : ' cook-locked'}" style="border-color:${r.color}55">
        ${renderItemIconTile(rec.outputTemplateId, rarity, { quantity: ownedOut > 0 ? ownedOut : undefined })}
        <div class="item-card-content">
          <div class="item-card-top">
            <span class="item-name" style="color:${r.color}">${esc(outTpl?.name ?? rec.outputTemplateId)}</span>
            <span class="item-rarity-pill" style="color:${unlocked ? '#4ade80' : 'var(--ink-muted)'}">
              ${unlocked ? `Herblore Lv.${rec.reqLevel} • +${rec.xp} XP` : `Unlocks Herblore Lv.${rec.reqLevel}`}
            </span>
          </div>
          <div class="item-stats-line">${esc(rec.summary)}</div>
          <div class="cook-ing-row">${ingChips}</div>
          <div class="item-actions">
            <button type="button" class="btn-primary btn-xs" data-brew="${rec.id}:1" ${canBrew ? '' : 'disabled'}>Brew 1</button>
            ${
              maxCraft > 1
                ? `<button type="button" class="btn-secondary btn-xs" data-brew="${rec.id}:${Math.min(20, maxCraft)}" ${canBrew ? '' : 'disabled'}>Brew All (${Math.min(20, maxCraft)})</button>`
                : ''
            }
          </div>
        </div>
      </div>`;
  }).join('');

  container.innerHTML = `
    <div class="cook-header-card" style="border-color:#4ade8066;">
      <div>
        <strong style="color:#4ade80;">${pixelIconHtml('node_cauldron', 'px-icon-sm')} ${esc(ctx.herbloreCauldronName || 'Alchemy Cauldron')}</strong>
        <div class="item-stats-line">Forage wild herbs across Valenhold, Meadows, Mirrorlake, Dunes &amp; Frostpeak to brew timed Combat &amp; +25% XP Elixirs!</div>
      </div>
      <div class="cook-lvl-box">
        <strong>Herblore Lv.${herbSk.level}</strong>
        <div class="skill-xp-track" style="width:120px;">
          <div class="skill-xp-fill" style="width:${herbPct}%; background:#4ade80;"></div>
        </div>
        <span>${herbSk.xp}/${herbSk.xpToNext} XP</span>
      </div>
    </div>
    <div style="display:flex; flex-direction:column; gap:8px;">${cardsHtml}</div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-brew]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [recipeId, countStr] = btn.dataset.brew!.split(':');
      ctx.send({ type: 'brew_elixir', recipeId, count: Number(countStr) || 1 });
    });
  });
}

function renderRunecrafting(container: HTMLElement, ctx: ModalContext): void {
  const { player } = ctx;
  const rcSk = player.skills.runecrafting ?? { level: 1, xp: 0, xpToNext: 55 };
  const rcPct = Math.min(100, Math.round((rcSk.xp / Math.max(1, rcSk.xpToNext)) * 100));

  const cardsHtml = RUNECRAFTING_RECIPES.map((rec) => {
    const outTpl = ITEM_TEMPLATES[rec.outputTemplateId];
    const rarity: Rarity = outTpl?.defaultRarity ?? 'common';
    const r = RARITY_TABLE[rarity];
    const unlocked = rcSk.level >= rec.reqLevel;

    let maxCraft = 999;
    const ingChips = rec.ingredients
      .map((ing) => {
        const owned = getConsumableQuantity(player, ing.templateId);
        maxCraft = Math.min(maxCraft, Math.floor(owned / ing.quantity));
        const ok = owned >= ing.quantity;
        const ingName = ITEM_TEMPLATES[ing.templateId]?.name ?? ing.templateId;
        return `
          <span class="cook-ing-chip${ok ? ' ok' : ' missing'}">
            <img src="${getItemSpriteDataUrl(ing.templateId)}" alt="" class="cook-ing-icon" draggable="false" />
            ${esc(ingName)} (${owned}/${ing.quantity})
          </span>`;
      })
      .join('');

    const ownedOut = getConsumableQuantity(player, rec.outputTemplateId);
    const canCraft = unlocked && maxCraft >= 1;
    const qtyLabel = rec.outputQuantity && rec.outputQuantity > 1 ? ` ×${rec.outputQuantity}` : '';

    return `
      <div class="item-card item-card-with-sprite${unlocked ? '' : ' cook-locked'}" style="border-color:${r.color}55">
        ${renderItemIconTile(rec.outputTemplateId, rarity, { quantity: ownedOut > 0 ? ownedOut : undefined })}
        <div class="item-card-content">
          <div class="item-card-top">
            <span class="item-name" style="color:${r.color}">${esc(outTpl?.name ?? rec.outputTemplateId)}${qtyLabel}</span>
            <span class="item-rarity-pill" style="color:${unlocked ? '#c084fc' : 'var(--ink-muted)'}">
              ${unlocked ? `Runecraft Lv.${rec.reqLevel} • +${rec.xp} XP` : `Unlocks Runecraft Lv.${rec.reqLevel}`}
            </span>
          </div>
          <div class="item-stats-line">${esc(rec.summary)}</div>
          <div class="cook-ing-row">${ingChips}</div>
          <div class="item-actions">
            <button type="button" class="btn-primary btn-xs" data-craft-rune="${rec.id}:1" ${canCraft ? '' : 'disabled'}>Attune 1</button>
            ${
              maxCraft > 1
                ? `<button type="button" class="btn-secondary btn-xs" data-craft-rune="${rec.id}:${Math.min(20, maxCraft)}" ${canCraft ? '' : 'disabled'}>Attune All (${Math.min(20, maxCraft)})</button>`
                : ''
            }
          </div>
        </div>
      </div>`;
  }).join('');

  container.innerHTML = `
    <div class="cook-header-card" style="border-color:#a78bfa66;">
      <div>
        <strong style="color:#c4b5fd;">✦ ${esc(ctx.runecraftingAltarName || 'Runic Altar')}</strong>
        <div class="item-stats-line">Harvest Rune Essence Monoliths in Ironpeak, Ashen Ruins, Sunscorched Dunes &amp; Frostpeak to attune Travel, Barrier &amp; Combat Runes!</div>
      </div>
      <div class="cook-lvl-box">
        <strong>Runecraft Lv.${rcSk.level}</strong>
        <div class="skill-xp-track" style="width:120px;">
          <div class="skill-xp-fill" style="width:${rcPct}%; background:#a78bfa;"></div>
        </div>
        <span>${rcSk.xp}/${rcSk.xpToNext} XP</span>
      </div>
    </div>
    <div style="display:flex; flex-direction:column; gap:8px;">${cardsHtml}</div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-craft-rune]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [recipeId, countStr] = btn.dataset.craftRune!.split(':');
      ctx.send({ type: 'craft_rune', recipeId, count: Number(countStr) || 1 });
    });
  });
}

function renderSkillingVendor(container: HTMLElement, ctx: ModalContext): void {
  const { player, compactPhone } = ctx;
  if (compactPhone) {
    renderCompactShopGrid(
      container,
      ctx,
      'skilling_vendor',
      SKILLING_VENDOR_STOCK,
      `<div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:4px; font-size:0.74rem; color:var(--ink-muted);">
        <span>Gold: <strong style="color:var(--gold-bright)">${player.gold}g</strong></span>
        <span>Fish ${player.skills.fishing.level} • WC ${player.skills.woodcutting.level} • Mine ${player.skills.mining.level}</span>
      </div>`,
      () => renderSkillingVendor(container, ctx),
      true
    );
    return;
  }

  const rows = SKILLING_VENDOR_STOCK.map((offer) => {
    const tpl = ITEM_TEMPLATES[offer.templateId];
    if (!tpl) return '';
    const rarity: Rarity = tpl.defaultRarity ?? 'common';
    const r = RARITY_TABLE[rarity];
    const owned = player.inventory.some((i) => i.templateId === offer.templateId);
    const reqUnlock = getRequiredQuestUnlockForTemplate(offer.templateId);
    const isLocked = Boolean(reqUnlock && !hasQuestUnlock(player, reqUnlock));
    const lockMeta = reqUnlock ? QUEST_UNLOCK_METADATA[reqUnlock] : null;
    return `
      <div class="item-card item-card-with-sprite${isLocked ? ' shop-item-locked' : ''}" style="border-color:${r.color}44">
        ${renderItemIconTile(offer.templateId, rarity, { compact: true, viewerClassId: player.classId })}
        <div class="item-card-content">
          <div class="item-card-top">
            <span class="item-name" style="color:${r.color}">${esc(tpl.name)}</span>
            <span class="item-card-pills">
              ${renderItemClassBadge(tpl, player)}
              <span class="gold-pill">${offer.price}g</span>
            </span>
          </div>
          <div class="item-stats-line">${esc(tpl.description)}</div>
          ${
            isLocked && lockMeta
              ? `<div class="quest-lock-note">${pixelIconHtml('lock', 'px-icon-xs')} Complete <strong>${esc(lockMeta.questName)}</strong> to unlock</div>`
              : ''
          }
          <div class="item-actions">
            <button type="button" class="btn-secondary" data-buy="${offer.templateId}" ${isLocked || player.gold < offer.price ? 'disabled' : ''}>
              ${
                isLocked
                  ? `${pixelIconHtml('lock', 'px-icon-xs')} Quest Locked`
                  : owned
                    ? `Owned • Buy Another (${offer.price}g)`
                    : `Buy (${offer.price}g)`
              }
            </button>
          </div>
        </div>
      </div>`;
  }).join('');

  container.innerHTML = `
    <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:6px; font-size:0.8rem; color:var(--ink-muted);">
      <span>Your Gold: <strong style="color:var(--gold-bright)">${player.gold}g</strong></span>
      <span>Fishing Lv.${player.skills.fishing.level} • Woodcutting Lv.${player.skills.woodcutting.level} • Mining Lv.${player.skills.mining.level}</span>
    </div>
    <div class="shop-grid">${rows}</div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-buy]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.send({ type: 'buy_item', templateId: btn.dataset.buy! }));
  });
}

const QUEST_DIFF_LABEL: Record<string, string> = {
  novice: 'Novice',
  intermediate: 'Intermediate',
  experienced: 'Experienced',
  master: 'Master'
};

function renderQuests(container: HTMLElement, ctx: ModalContext): void {
  const { player, questsTab, miniEvent, serverNow } = ctx;
  const qp = getPlayerQuestPoints(player);
  const pct = qp.totalCount > 0 ? Math.round((qp.completedCount / qp.totalCount) * 100) : 0;
  const bountyBoard = ensureDailyBountiesState(player.dailyBounties, serverNow);
  const claimableBounties = getClaimableDailyBountyCount(bountyBoard);

  const questsTabBarHtml = `
    <div class="talents-tabs" role="tablist" aria-label="Quests and Daily Bounties" style="margin-bottom:8px;">
      <button type="button" role="tab" class="talents-tab-btn${questsTab === 'quests' ? ' active' : ''}" data-quests-tab="quests" id="tab-quests-list">
        Quests (${qp.completedCount}/${qp.totalCount})
      </button>
      <button type="button" role="tab" class="talents-tab-btn${questsTab === 'bounties' ? ' active' : ''}" data-quests-tab="bounties" id="tab-daily-bounties">
        Daily Bounties${claimableBounties > 0 ? ` <span class="tab-badge tab-badge-gold">${claimableBounties}</span>` : ''}
      </button>
    </div>`;

  if (questsTab === 'bounties') {
    const allDone = bountyBoard.tasks.every((t) => t.progress >= t.target);
    const doneCount = bountyBoard.tasks.filter((t) => t.progress >= t.target).length;
    const catLabel: Record<string, { name: string; color: string }> = {
      combat: { name: 'COMBAT', color: '#f87171' },
      skilling: { name: 'SKILLING', color: '#4ade80' },
      event: { name: 'WORLD EVENT', color: '#facc15' }
    };

    let miniEventHtml = '';
    if (miniEvent) {
      const remSec =
        miniEvent.state === 'active'
          ? Math.max(0, Math.ceil((miniEvent.endsAt - serverNow) / 1000))
          : Math.max(0, Math.ceil((miniEvent.nextStartsAt - serverNow) / 1000));
      const m = Math.floor(remSec / 60);
      const s = String(remSec % 60).padStart(2, '0');
      miniEventHtml = `
        <div class="mini-event-card${miniEvent.state === 'active' ? ' is-live' : ''}" style="--event-accent:${miniEvent.accentColor};">
          <div class="mini-event-head">
            <strong style="color:${miniEvent.accentColor};">
              ${pixelIconHtml(getMiniEventPixelIcon(miniEvent.skill), 'px-icon-sm')} ${esc(miniEvent.name)}
            </strong>
            <span class="mini-event-timer">${miniEvent.state === 'active' ? `LIVE • ${m}:${s}` : `Next in ${m}:${s}`}</span>
          </div>
          <div class="mini-event-desc">${esc(miniEvent.description)}</div>
          <div class="mini-event-foot">
            <span class="mini-event-zone">${pixelIconHtml('pin', 'px-icon-xs')} ${esc(miniEvent.zoneName)} • +${miniEvent.bonusXpPct}% ${esc(miniEvent.skill.toUpperCase())} XP</span>
            <button type="button" class="btn-secondary btn-xs" id="btn-bounty-open-map">Open World Map →</button>
          </div>
        </div>`;
    }

    const tasksHtml = bountyBoard.tasks
      .map((t) => {
        const meta = catLabel[t.category] ?? { name: 'BOUNTY', color: '#facc15' };
        const progPct = Math.min(100, Math.round((t.progress / Math.max(1, t.target)) * 100));
        const ready = t.progress >= t.target && !t.claimed;
        return `
          <div class="bounty-card${t.claimed ? ' is-claimed' : ready ? ' is-ready' : ''}">
            <div class="bounty-card-top">
              <span class="bounty-cat-pill" style="color:${meta.color}; border-color:${meta.color}66;">${meta.name}</span>
              <strong class="bounty-title">${esc(t.title)}</strong>
              <span class="bounty-reward-pill">+${t.rewardGold}g • +${t.rewardXp} XP</span>
            </div>
            <div class="bounty-desc">${esc(t.description)}</div>
            <div class="bounty-bottom-row">
              <div class="bounty-prog-wrap">
                <div class="skill-xp-track" style="height:7px;">
                  <div class="skill-xp-fill" style="width:${progPct}%; background:${t.claimed || ready ? '#4ade80' : meta.color};"></div>
                </div>
                <span class="bounty-prog-text">${t.progress} / ${t.target}</span>
              </div>
              <button
                type="button"
                class="${ready ? 'btn-primary' : 'btn-secondary'} btn-xs"
                data-claim-bounty="${esc(t.id)}"
                ${ready ? '' : 'disabled'}
              >
                ${t.claimed ? 'Claimed ✓' : ready ? 'Claim' : 'In Progress'}
              </button>
            </div>
          </div>`;
      })
      .join('');

    container.innerHTML = `
      ${questsTabBarHtml}
      ${miniEventHtml}
      <div class="bounty-header-strip">
        <div>
          <strong>Daily Bounty Board (${doneCount}/3)</strong>
          <span class="bounty-reset-sub">UTC Day ${esc(bountyBoard.dateKey)} • Resets daily at 00:00 UTC</span>
        </div>
        <span class="bounty-streak-pill">${pixelIconHtml('node_fire', 'px-icon-xs')} Streak: ${bountyBoard.streak}d</span>
      </div>
      <div class="bounty-list">${tasksHtml}</div>
      <div class="bounty-bonus-chest${allDone && !bountyBoard.bonusClaimed ? ' is-ready' : ''}">
        <div class="bounty-bonus-info">
          <strong>${pixelIconHtml('trophy', 'px-icon-sm')} 3/3 Daily Completion Bonus Chest</strong>
          <span>+${DAILY_BOUNTY_BONUS_REWARD.gold}g • +${DAILY_BOUNTY_BONUS_REWARD.xp} XP • ${DAILY_BOUNTY_BONUS_REWARD.starlightStones}× Starlight Stone • ${DAILY_BOUNTY_BONUS_REWARD.wardingCharms}× Warding Charm</span>
        </div>
        <button
          type="button"
          class="${allDone && !bountyBoard.bonusClaimed ? 'btn-primary' : 'btn-secondary'} btn-xs"
          id="btn-claim-bounty-bonus"
          ${allDone && !bountyBoard.bonusClaimed ? '' : 'disabled'}
        >
          ${bountyBoard.bonusClaimed ? 'Bonus Claimed ✓' : allDone ? 'Claim Bonus Chest!' : `${doneCount}/3 Done`}
        </button>
      </div>
    `;

    container.querySelectorAll<HTMLButtonElement>('[data-quests-tab]').forEach((btn) => {
      btn.addEventListener('click', () => ctx.onSetQuestsTab(btn.dataset.questsTab as 'quests' | 'bounties'));
    });
    container.querySelector('#btn-bounty-open-map')?.addEventListener('click', () => {
      if (miniEvent) selectedWorldMapZoneId = miniEvent.zoneId;
      ctx.onOpenModal?.('world_map');
    });
    container.querySelectorAll<HTMLButtonElement>('[data-claim-bounty]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.send({ type: 'claim_bounty', bountyId: btn.dataset.claimBounty! });
      });
    });
    container.querySelector('#btn-claim-bounty-bonus')?.addEventListener('click', () => {
      ctx.send({ type: 'claim_bounty_bonus' });
    });
    return;
  }

  // Detail View: Classic OSRS Quest Journal for a selected quest
  if (ctx.selectedQuestId && QUEST_DEFINITIONS[ctx.selectedQuestId]) {
    const q = QUEST_DEFINITIONS[ctx.selectedQuestId];
    const rec = getQuestProgress(player, q.id);
    const status = rec.status;
    const reqCheck = checkQuestRequirements(player, q);
    const statusLabel =
      status === 'completed' ? 'Completed' : status === 'in_progress' ? 'In Progress' : 'Not Started';

    let journalBody = '';
    if (status === 'not_started') {
      journalBody = `
        <div class="quest-journal-entry quest-journal-unstarted">
          <p>${esc(q.startHint)}</p>
          <p class="quest-journal-sub">${esc(q.shortSummary)}</p>
        </div>`;
    } else {
      const lines = q.stages
        .map((st, idx) => {
          if (status === 'completed' || idx < rec.stage) {
            return `<li class="quest-log-done"><s>${esc(st.journalEntry)}</s></li>`;
          }
          if (idx === rec.stage) {
            const counts = getStageProgressCounts(player, q, idx);
            const progHtml = counts
              ? `<div class="quest-step-progress">
                   <div class="quest-step-progress-track">
                     <div class="quest-step-progress-fill" style="width:${Math.round((counts.current / Math.max(1, counts.target)) * 100)}%"></div>
                   </div>
                   <span>${counts.current} / ${counts.target}</span>
                 </div>`
              : '';
            return `
              <li class="quest-log-active">
                <div class="quest-log-active-title">➤ ${esc(st.objectiveLabel)}</div>
                <div class="quest-log-active-desc">${esc(st.journalEntry)}</div>
                ${progHtml}
              </li>`;
          }
          return '';
        })
        .join('');

      const completeBox =
        status === 'completed'
          ? `<div class="quest-complete-inline">
               <strong>✓ QUEST COMPLETE!</strong>
               <p>${esc(q.completionSummary)}</p>
             </div>`
          : '';

      journalBody = `<ul class="quest-journal-list">${lines}</ul>${completeBox}`;
    }

    const reqHtml =
      reqCheck.checks.length > 0
        ? reqCheck.checks
            .map(
              (c) =>
                `<span class="quest-req-chip${c.met ? ' met' : ' unmet'}">${c.met ? '✓' : '✗'} ${esc(c.label)}</span>`
            )
            .join('')
        : '<span class="quest-req-chip met">✓ None — ready to begin</span>';

    const rewardItemsHtml = (q.rewards.items ?? [])
      .map((entry) => {
        const tpl = ITEM_TEMPLATES[entry.templateId];
        if (!tpl) return '';
        const qty = entry.quantity ?? 1;
        return `
          <span class="quest-reward-item">
            <img src="${getItemSpriteDataUrl(tpl.id)}" alt="" class="cook-ing-icon" draggable="false" />
            ${qty > 1 ? `${qty}× ` : ''}${esc(tpl.name)}
          </span>`;
      })
      .join('');

    const unlocksHtml = (q.rewards.unlocks ?? [])
      .map((u) => `<div class="quest-unlock-pill">${pixelIconHtml('unlock', 'px-icon-xs')} ${esc(getQuestUnlockLabel(u))}</div>`)
      .join('');

    const isPinned = player.pinnedQuestId === q.id;
    const pinBtnHtml =
      status === 'in_progress'
        ? `<button type="button" class="btn-secondary btn-xs btn-quest-pin${isPinned ? ' is-pinned' : ''}" data-pin-quest="${q.id}">${isPinned ? `${pixelIconHtml('pin', 'px-icon-xs')} Pinned ✓` : `${pixelIconHtml('pin', 'px-icon-xs')} Pin to HUD`}</button>`
        : '';

    container.innerHTML = `
      <div class="quest-detail-nav">
        <button type="button" class="btn-secondary btn-xs" id="btn-quest-back">← All Quests</button>
        <div style="display:flex; align-items:center; gap:6px; margin-left:auto;">
          ${pinBtnHtml}
          <span class="quest-qp-pill">${q.questPoints} QP • ${QUEST_DIFF_LABEL[q.difficulty] ?? q.difficulty}</span>
        </div>
      </div>

      <div class="quest-detail-header status-${status}">
        <div class="quest-detail-title-row">
          <h3 class="quest-title-${status}">${esc(q.name)}</h3>
          <span class="quest-status-badge status-${status}">${statusLabel}</span>
        </div>
        <div class="quest-meta-line">
          <span>Start NPC: <strong>${esc(q.startNpcName)}</strong></span>
          <span>•</span>
          <span>${esc(q.startLocationHint)}</span>
        </div>
      </div>

      <div class="quest-section-box">
        <div class="section-heading">Requirements</div>
        <div class="quest-req-row">${reqHtml}</div>
      </div>

      <div class="quest-section-box">
        <div class="section-heading">Quest Journal</div>
        ${journalBody}
      </div>

      <div class="quest-section-box">
        <div class="section-heading">Rewards &amp; Unlocks</div>
        <ul class="quest-reward-list">
          ${q.rewards.summaryLines.map((line) => `<li>${esc(line)}</li>`).join('')}
        </ul>
        ${rewardItemsHtml ? `<div class="quest-reward-items-row">${rewardItemsHtml}</div>` : ''}
        ${unlocksHtml ? `<div class="quest-unlocks-col">${unlocksHtml}</div>` : ''}
      </div>
    `;

    container.querySelector<HTMLButtonElement>('#btn-quest-back')?.addEventListener('click', () => {
      ctx.onSelectQuest(null);
    });
    container.querySelector<HTMLButtonElement>('[data-pin-quest]')?.addEventListener('click', (ev) => {
      const btn = ev.currentTarget as HTMLButtonElement;
      const qid = btn.dataset.pinQuest!;
      ctx.send({ type: 'pin_quest', questId: qid });
    });
    return;
  }

  // Quest List View (OSRS Red = Unstarted, Yellow = In Progress, Green = Completed)
  const searchLower = ctx.questSearch.trim().toLowerCase();
  const filtered = QUEST_LIST.filter((q) => {
    const st = getQuestStatus(player, q.id);
    if (ctx.questFilter !== 'all' && st !== ctx.questFilter) return false;
    if (!searchLower) return true;
    return (
      q.name.toLowerCase().includes(searchLower) ||
      q.startNpcName.toLowerCase().includes(searchLower) ||
      q.startLocationHint.toLowerCase().includes(searchLower) ||
      q.shortSummary.toLowerCase().includes(searchLower) ||
      q.rewards.summaryLines.some((s) => s.toLowerCase().includes(searchLower))
    );
  });

  const unstartedCount = QUEST_LIST.length - qp.completedCount - qp.inProgressCount;
  const filters: Array<{ id: QuestFilterMode; label: string; dotClass?: string }> = [
    { id: 'all', label: `All (${QUEST_LIST.length})` },
    { id: 'not_started', label: `Unstarted (${unstartedCount})`, dotClass: 'dot-red' },
    { id: 'in_progress', label: `In Progress (${qp.inProgressCount})`, dotClass: 'dot-yellow' },
    { id: 'completed', label: `Completed (${qp.completedCount})`, dotClass: 'dot-green' }
  ];

  const rowsHtml =
    filtered.length > 0
      ? filtered
          .map((q) => {
            const rec = getQuestProgress(player, q.id);
            const st = rec.status;
            const reqCheck = checkQuestRequirements(player, q);
            const activeStage = st === 'in_progress' ? q.stages[rec.stage] : null;
            const counts = activeStage ? getStageProgressCounts(player, q, rec.stage) : null;
            const isPinned = st === 'in_progress' && player.pinnedQuestId === q.id;

            let subLineHtml = '';
            if (st === 'in_progress' && activeStage) {
              const prog = counts ? ` (${counts.current}/${counts.target})` : '';
              subLineHtml = `➤ ${esc(activeStage.objectiveLabel)}${esc(prog)}`;
            } else if (st === 'completed') {
              const unlockText = (q.rewards.unlocks ?? []).map((u) => getQuestUnlockLabel(u)).join(', ');
              subLineHtml = unlockText ? `✓ Unlocked: ${esc(unlockText)}` : `✓ ${esc(q.shortSummary)}`;
            } else if (!reqCheck.met) {
              const unmet = reqCheck.checks
                .filter((c) => !c.met)
                .map((c) => c.label)
                .join(', ');
              subLineHtml = `${pixelIconHtml('lock', 'px-icon-xs')} Requires ${esc(unmet)}`;
            } else {
              subLineHtml = `Speak to ${esc(q.startNpcName)} • ${esc(q.startLocationHint)}`;
            }

            const rowPinBtn =
              st === 'in_progress'
                ? `<button type="button" class="quest-row-pin-btn${isPinned ? ' is-pinned' : ''}" data-pin-quest="${q.id}" title="${isPinned ? 'Unpin from HUD' : 'Pin to HUD'}">${pixelIconHtml('pin', 'px-icon-xs')}</button>`
                : '';

            return `
              <div class="quest-row-wrap">
                <button type="button" class="quest-row status-${st}" data-quest-id="${q.id}">
                  <span class="quest-status-dot status-${st}" aria-hidden="true"></span>
                  <div class="quest-row-body">
                    <div class="quest-row-top">
                      <span class="quest-row-name quest-title-${st}">${esc(q.name)}</span>
                      <span class="quest-row-badges">
                        <span class="quest-diff-tag">${QUEST_DIFF_LABEL[q.difficulty] ?? q.difficulty}</span>
                        <span class="quest-qp-tag">${q.questPoints} QP</span>
                      </span>
                    </div>
                    <div class="quest-row-sub">${subLineHtml}</div>
                  </div>
                  <span class="quest-row-chevron" aria-hidden="true">›</span>
                </button>
                ${rowPinBtn}
              </div>`;
          })
          .join('')
      : `<div class="quest-empty-note">No quests match your filter.</div>`;

  container.innerHTML = `
    ${questsTabBarHtml}
    <div class="quest-overview-card">
      <div class="quest-overview-top">
        <div>
          <strong class="quest-overview-title">Quest Points: <span>${qp.earned} / ${qp.total}</span></strong>
          <div class="quest-overview-sub">Completed ${qp.completedCount} of ${qp.totalCount} Quests (${pct}%) • Red = Unstarted • Yellow = In Progress • Green = Complete</div>
        </div>
      </div>
      <div class="skill-xp-track">
        <div class="skill-xp-fill" style="width:${pct}%; background: linear-gradient(90deg, #facc15, #4ade80);"></div>
      </div>
    </div>

    <div class="quest-toolbar">
      <input
        id="quest-search-input"
        type="search"
        class="quest-search-input"
        placeholder="Search quests, NPCs, or unlocks..."
        value="${esc(ctx.questSearch)}"
        autocomplete="off"
      />
      <div class="quest-filter-row">
        ${filters
          .map(
            (f) => `
          <button type="button" class="quest-filter-pill${ctx.questFilter === f.id ? ' active' : ''}" data-quest-filter="${f.id}">
            ${f.dotClass ? `<span class="qf-dot ${f.dotClass}"></span>` : ''}${esc(f.label)}
          </button>`
          )
          .join('')}
      </div>
    </div>

    <div class="quest-list">${rowsHtml}</div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-quests-tab]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.onSetQuestsTab(btn.dataset.questsTab as 'quests' | 'bounties'));
  });

  container.querySelectorAll<HTMLButtonElement>('[data-quest-id]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.onSelectQuest(btn.dataset.questId!));
  });

  container.querySelectorAll<HTMLButtonElement>('[data-pin-quest]').forEach((btn) => {
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      ctx.send({ type: 'pin_quest', questId: btn.dataset.pinQuest! });
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-quest-filter]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.onSetQuestFilter(btn.dataset.questFilter as QuestFilterMode));
  });

  const searchInput = container.querySelector<HTMLInputElement>('#quest-search-input');
  searchInput?.addEventListener('input', () => {
    ctx.onSetQuestSearch(searchInput.value);
  });
}

function renderDialogue(container: HTMLElement, ctx: ModalContext): void {
  const dlg = ctx.activeDialogue;
  if (!dlg) {
    container.innerHTML = `<div class="quest-empty-note">Conversation ended.</div>`;
    return;
  }

  const portraitUrl = ctx.getNpcSpriteUrl(dlg.npc.sprite);
  const choicesHtml = dlg.choices
    .map((ch) => {
      const cls =
        ch.tone === 'turnin'
          ? 'btn-dialogue-choice tone-turnin'
          : ch.tone === 'quest'
            ? 'btn-dialogue-choice tone-quest'
            : ch.tone === 'primary'
              ? 'btn-dialogue-choice tone-primary'
              : 'btn-dialogue-choice tone-secondary';
      return `
        <button
          type="button"
          class="${cls}"
          data-dlg-action="${ch.action}"
          data-dlg-quest="${ch.questId ?? ''}"
          ${ch.disabled ? 'disabled' : ''}
        >
          <span class="dlg-choice-label">${esc(ch.label)}</span>
          ${ch.hint ? `<span class="dlg-choice-hint">${esc(ch.hint)}</span>` : ''}
        </button>`;
    })
    .join('');

  container.innerHTML = `
    <div class="npc-dialogue-card">
      <div class="npc-dialogue-header">
        <div class="npc-portrait-frame">
          ${portraitUrl ? `<img src="${portraitUrl}" alt="${esc(dlg.npc.name)}" class="npc-portrait-img" draggable="false" />` : pixelIconHtml(getNpcRoleIconKey(dlg.npc.role), 'px-icon-lg')}
        </div>
        <div class="npc-dialogue-meta">
          <strong class="npc-dialogue-name">${esc(dlg.npc.name)}</strong>
          ${dlg.questBadge ? `<span class="npc-quest-badge">${esc(dlg.questBadge)}</span>` : ''}
        </div>
      </div>
      <div class="npc-dialogue-bubble">“${esc(dlg.greeting)}”</div>
      <div class="npc-dialogue-choices">${choicesHtml}</div>
    </div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-dlg-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.dlgAction as
        | 'accept_quest'
        | 'advance_quest'
        | 'open_service'
        | 'tutorial_complete'
        | 'tutorial_skip'
        | 'close';
      const questId = btn.dataset.dlgQuest || undefined;
      ctx.onQuestDialogueAction(dlg.npc.id, action, questId);
    });
  });
}

function renderQuestComplete(container: HTMLElement, ctx: ModalContext): void {
  const ev = ctx.questCompleteEvent;
  if (!ev) {
    container.innerHTML = `<div class="quest-empty-note">Quest completed!</div>`;
    return;
  }

  const itemsHtml = (ev.items ?? [])
    .map((it) => {
      const tpl = ITEM_TEMPLATES[it.templateId];
      const rarity: Rarity = tpl?.defaultRarity ?? 'common';
      return `
        <div class="qc-reward-chip">
          ${renderItemIconTile(it.templateId, rarity, { compact: true, quantity: it.quantity > 1 ? it.quantity : undefined })}
          <span>${it.quantity > 1 ? `${it.quantity}× ` : ''}${esc(it.name)}</span>
        </div>`;
    })
    .join('');

  const statPills: string[] = [`+${ev.questPoints} Quest Point${ev.questPoints === 1 ? '' : 's'}`];
  if (ev.gold) statPills.push(`+${ev.gold} Gold`);
  if (ev.xp) statPills.push(`+${ev.xp} Combat XP`);
  for (const sk of ev.skillXp ?? []) {
    const label = sk.skill.charAt(0).toUpperCase() + sk.skill.slice(1);
    statPills.push(`+${sk.xp} ${label} XP`);
  }

  const unlocksHtml = ev.unlockLabels
    .map((label) => `<div class="quest-unlock-pill">${pixelIconHtml('unlock', 'px-icon-xs')} Unlocked: ${esc(label)}</div>`)
    .join('');

  container.innerHTML = `
    <div class="quest-complete-scroll">
      <div class="qc-banner-kicker">★ CONGRATULATIONS ★</div>
      <h3 class="qc-quest-title">You have completed ${esc(ev.questName)}!</h3>
      <p class="qc-summary">${esc(ev.completionSummary)}</p>

      <div class="qc-qp-total">Total Quest Points: <strong>${ev.totalQuestPoints}</strong></div>

      <div class="qc-stat-pills">
        ${statPills.map((p) => `<span class="qc-stat-pill">${esc(p)}</span>`).join('')}
      </div>

      ${itemsHtml ? `<div class="qc-items-grid">${itemsHtml}</div>` : ''}
      ${unlocksHtml ? `<div class="quest-unlocks-col">${unlocksHtml}</div>` : ''}

      <div class="qc-footer-actions">
        <button type="button" class="btn-primary" id="btn-qc-continue">Continue Adventure</button>
      </div>
    </div>
  `;

  container.querySelector<HTMLButtonElement>('#btn-qc-continue')?.addEventListener('click', () => {
    ctx.onClose();
  });
}

function renderTalents(container: HTMLElement, ctx: ModalContext): void {
  const { player } = ctx;
  const stats = computePlayerStats(player);
  const core = getPlayerCoreStats(player);
  const unspentAp = Math.max(0, Math.floor(player.unspentAp ?? 0));
  const apScroll = player.inventory.find((i) => i.templateId === 'ap_reset_scroll');

  const statRows = CORE_STAT_KEYS.map((key) => {
    const meta = CORE_STAT_META[key];
    const val = core[key];
    return `
      <div class="ap-stat-row">
        <div class="ap-stat-left">
          <span class="ap-stat-tag" style="border-color:${meta.color}66; color:${meta.color}">${meta.label}</span>
          <div class="ap-stat-info">
            <strong>${meta.fullName}</strong>
            <span>${meta.summary}</span>
          </div>
        </div>
        <div class="ap-stat-right">
          <strong class="ap-stat-val" style="color:${meta.color}">${val}</strong>
          <button type="button" class="btn-secondary btn-xs" data-alloc-ap="${key}:1" ${unspentAp < 1 ? 'disabled' : ''}>+1</button>
          <button type="button" class="btn-secondary btn-xs" data-alloc-ap="${key}:5" ${unspentAp < 5 ? 'disabled' : ''}>+5</button>
        </div>
      </div>
    `;
  }).join('');

  container.innerHTML = `
    <div class="talents-body">
      <div class="talents-banner">
        <div>
          <div class="talents-banner-title">Available Stat Points: <strong style="color:var(--gold-bright)">${unspentAp}</strong></div>
          <div class="talents-banner-sub">+5 Stat Points every level-up • High-tier gear (Lv.5+) checks core stats</div>
        </div>
        <div class="talents-banner-actions">
          <button type="button" class="btn-primary btn-xs" id="btn-auto-ap" ${unspentAp <= 0 ? 'disabled' : ''}>Auto-Assign (${unspentAp})</button>
          ${apScroll ? `<button type="button" class="btn-secondary btn-xs" id="btn-use-ap-reset">Use Stat Reset (×${apScroll.quantity})</button>` : ''}
        </div>
      </div>

      <div class="ap-stats-grid">${statRows}</div>

      <div class="derived-combat-card">
        <div class="section-heading" style="margin:0 0 8px 0;">Derived Combat Stats</div>
        <div class="derived-stats-grid">
          <div class="stat-box"><span>ATTACK</span><strong>${stats.attackPower}</strong></div>
          <div class="stat-box"><span>MAGIC</span><strong>${stats.magicPower}</strong></div>
          <div class="stat-box"><span>DEFENSE</span><strong>${stats.defense}</strong></div>
          <div class="stat-box"><span>CRIT</span><strong>${stats.critChance}%</strong></div>
          <div class="stat-box"><span>CRIT DMG</span><strong>${Math.round(stats.critDamageMultiplier * 100)}%</strong></div>
          <div class="stat-box"><span>RANGE</span><strong>${stats.attackRange}t</strong></div>
          <div class="stat-box"><span>CDR</span><strong>${Math.round((1 - stats.cooldownMultiplier) * 100)}%</strong></div>
          <div class="stat-box"><span>MAX HP / MP</span><strong>${stats.maxHp} / ${stats.maxMp}</strong></div>
        </div>
      </div>
    </div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-alloc-ap]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [stat, amtStr] = (btn.dataset.allocAp ?? '').split(':');
      if (!stat) return;
      ctx.send({ type: 'allocate_ap', stat: stat as CoreStatKey, amount: Number(amtStr) || 1 });
    });
  });

  container.querySelector<HTMLButtonElement>('#btn-auto-ap')?.addEventListener('click', () => {
    ctx.send({ type: 'auto_allocate_ap' });
  });

  container.querySelector<HTMLButtonElement>('#btn-use-ap-reset')?.addEventListener('click', () => {
    if (apScroll) ctx.send({ type: 'use_item', itemId: apScroll.id });
  });
}

function getClassIdForJobInstructor(npc: NpcState | null, fallbackClass: ClassId): ClassId {
  if (!npc) return fallbackClass;
  if (npc.id === 'npc_instructor_knight' || npc.sprite === 'npc_instructor_knight') return 'knight';
  if (npc.id === 'npc_instructor_wizard' || npc.sprite === 'npc_instructor_wizard') return 'wizard';
  if (npc.id === 'npc_instructor_ranger' || npc.sprite === 'npc_instructor_ranger') return 'ranger';
  return fallbackClass;
}

function renderJobInstructor(container: HTMLElement, ctx: ModalContext): void {
  const { player, activeJobInstructor } = ctx;
  const viewClassId = getClassIdForJobInstructor(activeJobInstructor, player.classId);
  const isOwnClass = viewClassId === player.classId;
  const cls = CLASS_DEFS[viewClassId];
  const ownCls = CLASS_DEFS[player.classId];
  const ownInstructor = JOB_INSTRUCTOR_INFO[player.classId];
  const viewInstructor = JOB_INSTRUCTOR_INFO[viewClassId];
  const jobTier = getPlayerJobTier(player);
  const subDef = player.subClass ? SUBCLASS_DEFS[player.subClass] : null;
  const canAdvanceFirstJob = isOwnClass && jobTier < 1 && player.level >= FIRST_JOB_UNLOCK_LEVEL;
  const canAdvanceSecondJob =
    isOwnClass && jobTier >= 1 && player.level >= SUBCLASS_UNLOCK_LEVEL && !player.subClass;
  const firstJobDone = isOwnClass && jobTier >= 1;
  const secondJobUnlocked = isOwnClass && firstJobDone && player.level >= SUBCLASS_UNLOCK_LEVEL;

  const npcSpriteKey = activeJobInstructor?.sprite ?? viewInstructor.npcId;
  const npcPortraitUrl = ctx.getNpcSpriteUrl(npcSpriteKey);
  const npcName = activeJobInstructor?.name ?? viewInstructor.name;
  const npcQuote =
    activeJobInstructor?.dialogue ??
    `Train hard to unlock your Level ${FIRST_JOB_UNLOCK_LEVEL} 1st Job and Level ${SUBCLASS_UNLOCK_LEVEL} 2nd Job specialization!`;

  const heroHtml = `
    <div class="job-instructor-hero" style="border-color:${cls.accentColor}66;">
      <div class="job-instructor-portrait" style="border-color:${cls.accentColor}88;">
        ${npcPortraitUrl ? `<img src="${npcPortraitUrl}" alt="" draggable="false" />` : ''}
      </div>
      <div class="job-instructor-meta">
        <div class="job-instructor-name" style="color:${cls.accentColor}">${esc(npcName)}</div>
        <div class="job-instructor-quote">${esc(npcQuote)}</div>
      </div>
    </div>
  `;

  const previewNoteHtml = !isOwnClass
    ? `<div class="job-instructor-preview-note">
         Previewing <strong>${esc(cls.name)}</strong> job paths. To advance your <strong>${esc(ownCls.name)}</strong>, visit <strong>${esc(ownInstructor.shortName)}</strong> inside Valenhold's ${esc(ownInstructor.hall)}.
       </div>`
    : '';

  const subs = getSubClassesForClass(viewClassId);
  const starterWeaponTpl = ITEM_TEMPLATES[cls.starterWeaponId];
  const beginnerWeaponTpl = ITEM_TEMPLATES[cls.beginnerWeaponId];
  const firstJobCoreSpells = getFirstJobSpellsForClass(viewClassId).filter((s) => s.unlockLevel <= FIRST_JOB_UNLOCK_LEVEL);
  const firstJobBasic = getBasicAttacksForClass(viewClassId).find((a) => a.jobTier === 1);

  const firstJobRewardGear =
    viewClassId === 'knight'
      ? `${starterWeaponTpl?.name ?? 'Iron Runeblade'} + Oak Buckler`
      : starterWeaponTpl?.name ?? 'Class Weapon';

  const firstJobBasicPreview = firstJobBasic
    ? (() => {
        const vis = getBasicAttackVisual(firstJobBasic.id);
        return `
          <div class="subclass-spell-row">
            <span class="subclass-spell-orb" style="background:radial-gradient(circle at 30% 25%, ${vis.bg2}, ${vis.bg} 82%); border-color:${vis.rim}; color:${vis.fg};">${vis.iconSvg}</span>
            <div class="subclass-spell-info">
              <strong style="color:${vis.rim}">${esc(firstJobBasic.name)} <span class="spell-role-tag tag-main-atk">Main Attack</span> <span style="color:var(--ink-muted); font-weight:500;">(Range ${firstJobBasic.range}t)</span></strong>
              <span>${esc(firstJobBasic.description)}</span>
            </div>
          </div>`;
      })()
    : '';

  const firstJobSpellsPreview = firstJobCoreSpells
    .map((sp) => {
      const vis = getAbilityVisual(sp.id);
      const orb = vis
        ? `<span class="subclass-spell-orb" style="background:radial-gradient(circle at 30% 25%, ${vis.bg2}, ${vis.bg} 82%); border-color:${vis.rim}; color:${vis.fg};">${vis.iconSvg}</span>`
        : '';
      return `
        <div class="subclass-spell-row">
          ${orb}
          <div class="subclass-spell-info">
            <strong style="color:${sp.color}">${esc(sp.name)} <span style="color:var(--ink-muted); font-weight:500;">(${sp.mpCost} MP • ${(sp.cooldownMs / 1000).toFixed(1)}s)</span></strong>
            <span>${esc(sp.description)}</span>
          </div>
        </div>`;
    })
    .join('');

  const firstJobCardHtml = `
    <div class="first-job-card${firstJobDone ? ' is-chosen' : canAdvanceFirstJob ? ' is-ready' : ''}" style="border-color:${firstJobDone ? cls.accentColor : canAdvanceFirstJob ? '#fde047' : `${cls.accentColor}55`}">
      <div class="subclass-card-head">
        <div class="item-icon-tile item-icon-tile-sm" style="border-color:${cls.accentColor}88;">
          <img src="${getItemSpriteDataUrl(cls.starterWeaponId)}" alt="" class="item-sprite-img" draggable="false" />
        </div>
        <div>
          <h4 style="color:${cls.accentColor}; margin:0;">1st Job — ${esc(cls.name)} (Lv.${FIRST_JOB_UNLOCK_LEVEL})</h4>
          <span class="subclass-title">${esc(cls.title)} • Upgrades from Beginner (${esc(beginnerWeaponTpl?.name ?? 'Training Gear')})</span>
        </div>
        ${firstJobDone ? '<span class="skill-node-state state-active">COMPLETED ✓</span>' : canAdvanceFirstJob ? '<span class="tab-badge tab-badge-gold">READY!</span>' : ''}
      </div>
      <p class="subclass-desc">${esc(cls.description)}</p>
      <ul class="subclass-perks">
        <li>Unlocks real <strong>${esc(cls.name)} weapons &amp; shields</strong> (grants <strong>${esc(firstJobRewardGear)}</strong> immediately!)</li>
        <li>Upgrades your Main Attack to <strong>${esc(firstJobBasic?.name ?? `${cls.name} Attack`)}</strong> &amp; grants <strong>+2 Bonus Ability Points</strong></li>
        <li>Unlocks your full 1st Job <strong>${esc(cls.name)}</strong> Ability Trees across Lv.10–20 (enough points to max all by Lv.30!)</li>
      </ul>
      <div class="subclass-spells-box">
        <div class="subclass-spells-heading">Core 1st Job Abilities &amp; Main Attack (Lv.${FIRST_JOB_UNLOCK_LEVEL})</div>
        ${firstJobBasicPreview}${firstJobSpellsPreview}
      </div>
      <div class="subclass-footer">
        ${
          !isOwnClass
            ? `<span style="color:var(--ink-muted); font-size:0.74rem;">${esc(cls.name)} 1st Job Path</span>`
            : firstJobDone
              ? `<span style="color:#6ee787; font-size:0.78rem; font-weight:700;">★ 1st Job (${esc(cls.name)}) Active</span>`
              : `<button type="button" class="btn-primary" id="btn-advance-first-job" data-advance-first-job="1" ${canAdvanceFirstJob ? '' : 'disabled'}>${
                  canAdvanceFirstJob
                    ? `Advance to 1st Job: ${esc(cls.name)} (+2 Pts)`
                    : `Unlocks at Lv.${FIRST_JOB_UNLOCK_LEVEL} (${player.level}/${FIRST_JOB_UNLOCK_LEVEL})`
                }</button>`
        }
      </div>
    </div>
  `;

  const jobCards = subs
    .map((sc) => {
      const isChosen = isOwnClass && player.subClass === sc.id;
      const disabled = !secondJobUnlocked || Boolean(player.subClass);
      const exclusiveSpells = getSubClassSpells(sc.id);
      const subBasic = getBasicAttacksForClass(viewClassId, sc.id).find((a) => a.jobTier === 2);
      const subBasicHtml = subBasic
        ? (() => {
            const vis = getBasicAttackVisual(subBasic.id);
            return `
              <div class="subclass-spell-row">
                <span class="subclass-spell-orb" style="background:radial-gradient(circle at 30% 25%, ${vis.bg2}, ${vis.bg} 82%); border-color:${vis.rim}; color:${vis.fg};">${vis.iconSvg}</span>
                <div class="subclass-spell-info">
                  <strong style="color:${vis.rim}">${esc(subBasic.name)} <span class="spell-role-tag tag-main-atk">Main Attack</span> <span style="color:var(--ink-muted); font-weight:500;">(Range ${subBasic.range}t)</span></strong>
                  <span>${esc(subBasic.description)}</span>
                </div>
              </div>`;
          })()
        : '';
      const exclusiveSpellsHtml =
        exclusiveSpells.length > 0 || subBasicHtml
          ? `<div class="subclass-spells-box">
              <div class="subclass-spells-heading">Exclusive 2nd Job Main Attack &amp; Abilities</div>
              ${subBasicHtml}
              ${exclusiveSpells
                .map((sp) => {
                  const vis = getAbilityVisual(sp.id);
                  const orb = vis
                    ? `<span class="subclass-spell-orb" style="background:radial-gradient(circle at 30% 25%, ${vis.bg2}, ${vis.bg} 82%); border-color:${vis.rim}; color:${vis.fg};">${vis.iconSvg}</span>`
                    : '';
                  return `
                    <div class="subclass-spell-row">
                      ${orb}
                      <div class="subclass-spell-info">
                        <strong style="color:${sp.color}">${esc(sp.name)} <span style="color:var(--ink-muted); font-weight:500;">(${sp.mpCost} MP • ${(sp.cooldownMs / 1000).toFixed(1)}s)</span></strong>
                        <span>${esc(sp.description)}</span>
                      </div>
                    </div>`;
                })
                .join('')}
            </div>`
          : '';

      return `
        <div class="subclass-card${isChosen ? ' is-chosen' : ''}" style="border-color:${isChosen ? sc.color : `${sc.color}44`}">
          <div class="subclass-card-head">
            <span class="subclass-badge" style="border-color:${sc.color}; color:${sc.color}">${esc(sc.badge)}</span>
            <div>
              <h4 style="color:${sc.color}; margin:0;">${esc(sc.name)}</h4>
              <span class="subclass-title">${esc(sc.title)}</span>
            </div>
            ${isChosen ? '<span class="skill-node-state state-active">ACTIVE JOB</span>' : ''}
          </div>
          <p class="subclass-desc">${esc(sc.description)}</p>
          <ul class="subclass-perks">
            ${sc.perks.map((p) => `<li>${esc(p)}</li>`).join('')}
          </ul>
          ${exclusiveSpellsHtml}
          <div class="subclass-footer">
            ${
              !isOwnClass
                ? `<span style="color:var(--ink-muted); font-size:0.74rem;">${esc(cls.name)} 2nd Job Path</span>`
                : isChosen
                  ? '<span style="color:var(--gold-bright); font-size:0.78rem; font-weight:700;">★ 2nd Job Mastery Active</span>'
                  : `<button type="button" class="btn-primary" data-choose-subclass="${sc.id}" ${disabled ? 'disabled' : ''}>${
                      !firstJobDone
                        ? `Requires 1st Job (Lv.${FIRST_JOB_UNLOCK_LEVEL}) &amp; Lv.${SUBCLASS_UNLOCK_LEVEL}`
                        : !secondJobUnlocked
                          ? `Unlocks at Lv.${SUBCLASS_UNLOCK_LEVEL}`
                          : player.subClass
                            ? 'Another Path Chosen'
                            : `Advance to ${esc(sc.name)} (+2 Pts)`
                    }</button>`
            }
          </div>
        </div>
      `;
    })
    .join('');

  const roadmapHtml = isOwnClass
    ? `
      <div class="job-roadmap-strip">
        <div class="job-step${jobTier === 0 ? ' is-current' : ' is-done'}">
          <span class="job-step-lvl">Lv.1</span>
          <strong>Beginner</strong>
        </div>
        <span class="job-step-arrow">→</span>
        <div class="job-step${jobTier === 1 ? ' is-current' : jobTier >= 2 ? ' is-done' : canAdvanceFirstJob ? ' is-ready' : ''}">
          <span class="job-step-lvl">Lv.${FIRST_JOB_UNLOCK_LEVEL}</span>
          <strong>1st Job: ${esc(cls.name)}</strong>
        </div>
        <span class="job-step-arrow">→</span>
        <div class="job-step${jobTier >= 2 ? ' is-current' : canAdvanceSecondJob ? ' is-ready' : ''}">
          <span class="job-step-lvl">Lv.${SUBCLASS_UNLOCK_LEVEL}</span>
          <strong>2nd Job: ${subDef ? esc(subDef.name) : 'Specialization'}</strong>
        </div>
      </div>

      <div class="talents-banner">
        <div>
          <div class="talents-banner-title">Current Job: <span style="color:${subDef ? subDef.color : jobTier === 0 ? '#d6cbb5' : cls.accentColor}">${esc(getPlayerJobDisplayName(player))}</span> • Level ${player.level}</div>
          <div class="talents-banner-sub">${
            subDef
              ? `You have mastered the 2nd Job path of the ${subDef.title}.`
              : canAdvanceFirstJob
                ? `You reached Level ${FIRST_JOB_UNLOCK_LEVEL}! Advance to ${cls.name} below to unlock real weapons, 1st Job abilities & +2 Ability Points.`
                : jobTier === 0
                  ? `Train as a Beginner until Level ${FIRST_JOB_UNLOCK_LEVEL} to advance into your 1st Job (${cls.name}), then specialize at Level ${SUBCLASS_UNLOCK_LEVEL}!`
                  : secondJobUnlocked
                    ? `Choose your permanent Level ${SUBCLASS_UNLOCK_LEVEL} 2nd Job specialization below (+2 Bonus Ability Points)!`
                    : `Reach Level ${SUBCLASS_UNLOCK_LEVEL} to specialize your ${cls.name} into an elite 2nd Job.`
          }</div>
        </div>
      </div>
    `
    : '';

  container.innerHTML = `
    <div class="talents-body">
      ${heroHtml}
      ${previewNoteHtml}
      ${roadmapHtml}
      ${firstJobCardHtml}
      <h3 class="section-heading" style="margin:8px 0 4px;">2nd Job Specializations (Lv.${SUBCLASS_UNLOCK_LEVEL})</h3>
      <div class="subclass-grid">${jobCards}</div>
    </div>
  `;

  if (isOwnClass) {
    container.querySelector<HTMLButtonElement>('[data-advance-first-job]')?.addEventListener('click', () => {
      ctx.send({ type: 'advance_first_job' });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-choose-subclass]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sc = btn.dataset.chooseSubclass as SubClassId;
        if (sc) ctx.send({ type: 'choose_subclass', subClass: sc });
      });
    });
  }
}

function renderBank(container: HTMLElement, ctx: ModalContext): void {
  const { player, bankFilter } = ctx;
  const bankItems = player.bank ?? [];
  const maxBankSlots = getPlayerMaxBankSlots(player);

  // Prune withdrawn items from Flow A vault multi-select set
  const bankIdSet = new Set(bankItems.map((i) => i.id));
  for (const sid of Array.from(selectedVaultWithdrawIds)) {
    if (!bankIdSet.has(sid)) selectedVaultWithdrawIds.delete(sid);
  }

  const matchesFilter = (item: ItemInstance): boolean => {
    if (bankFilter === 'all') return true;
    const tpl = ITEM_TEMPLATES[item.templateId];
    if (bankFilter === 'scroll') return Boolean(tpl?.scrollSpec || item.templateId.includes('reset_scroll'));
    if (bankFilter === 'equipment') return item.kind === 'equipment' || item.kind === 'tool';
    if (bankFilter === 'consumable') return item.kind === 'consumable';
    return item.kind === 'material' && !tpl?.scrollSpec;
  };

  const filteredBank = bankItems.filter(matchesFilter);
  const filters: Array<{ id: BankFilterMode; label: string }> = [
    { id: 'all', label: `All (${bankItems.length})` },
    { id: 'equipment', label: 'Gear' },
    { id: 'material', label: 'Res' },
    { id: 'consumable', label: 'Food' },
    { id: 'scroll', label: 'Scrolls' }
  ];

  const tabsHtml = filters
    .map(
      (f) =>
        `<button type="button" class="talents-tab-btn${bankFilter === f.id ? ' active' : ''}" data-bank-filter="${f.id}">${f.label}</button>`
    )
    .join('');

  const openBankVaultItemTooltip = (item: ItemInstance, anchorEl: HTMLElement): void => {
    const r = RARITY_TABLE[item.rarity];
    const eff = item.kind === 'equipment' ? getEffectiveItemStats(item) : {};
    const statLine = item.kind === 'equipment' ? formatStats(eff) : esc(item.description);
    const upgSuffix = item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : '';
    const qtySuffix = item.quantity > 1 ? ` ×${item.quantity}` : '';
    const compareHtml =
      item.kind === 'equipment' && item.slot ? renderEquipCompareHtml(player, eff, item.slot, true) : '';

    const tooltipHtml = `
      <div class="equip-tooltip-head">
        ${renderItemIconTile(item.templateId, item.rarity, { upgradeLevel: item.upgradeLevel, quantity: item.quantity, compact: true, viewerClassId: player.classId })}
        <div class="equip-tooltip-title-col">
          <div class="equip-tooltip-title-row">
            <strong style="color:${r.color}">${item.locked ? `${pixelIconHtml('lock', 'px-icon-xs')} ` : ''}${esc(item.name)}${upgSuffix}${qtySuffix}</strong>
            <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
          </div>
          <div class="equip-tooltip-badges">
            ${renderItemClassBadge(item, player)}
            <span class="item-rarity-pill" style="color:${r.color}">${r.label}</span>
          </div>
        </div>
      </div>
      <div class="equip-tooltip-stats">${statLine}</div>
      ${compareHtml}
      ${renderLegendaryAspectCallout(item, true)}
      <div class="equip-tooltip-actions" style="align-items:center; justify-content:space-between;">
        <button type="button" class="btn-primary btn-xs" data-tt-withdraw="${item.id}">
          Withdraw${item.quantity > 1 ? ` ×${item.quantity}` : ''}
        </button>
        <span class="bank-tt-batch-hint">Tap more to batch</span>
      </div>`;

    mountAnchoredTooltip({
      owner: 'bank',
      key: `bank-vault:${item.id}`,
      anchorEl,
      html: tooltipHtml,
      borderColor: r.color,
      preferredSide: 'vertical',
      ariaLabel: item.name,
      highlightAnchor: false,
      bindEvents: (tooltipEl) => {
        tooltipEl.querySelector<HTMLButtonElement>('[data-close-tt]')?.addEventListener('click', () => {
          selectedVaultWithdrawIds.delete(item.id);
          dismissEquipTooltip('bank');
          renderBank(container, ctx);
        });
        tooltipEl.querySelector<HTMLButtonElement>('[data-tt-withdraw]')?.addEventListener('click', () => {
          selectedVaultWithdrawIds.delete(item.id);
          dismissEquipTooltip('bank');
          ctx.send({ type: 'bank_withdraw', itemId: item.id });
        });
      }
    });
  };

  const vaultGridHtml =
    filteredBank.length === 0
      ? '<p style="color:var(--ink-muted); font-size:0.76rem; margin:8px 0;">Empty vault tab. Select items from your Backpack beside this window to deposit!</p>'
      : `<div class="compact-icon-grid bank-dual-grid">${filteredBank
          .map((item) => {
            const r = RARITY_TABLE[item.rarity];
            const clsMeta = getItemClassBadgeMeta(item);
            const isPicked = selectedVaultWithdrawIds.has(item.id);
            return `
              <button
                type="button"
                class="compact-icon-tile${isPicked ? ' is-bank-picked' : ''}${item.locked ? ' is-item-locked' : ''}"
                data-bank-vault-tile="${item.id}"
                data-tt-anchor="1"
                data-tt-owner="bank"
                data-base-border-color="${r.color}"
                style="border-color:${isPicked ? '#4ade80' : r.color};"
                title="${esc(item.name)} • ${esc(clsMeta.label)}${item.locked ? ' (Locked)' : ''}"
                aria-label="${esc(item.name)} (${esc(clsMeta.label)})"
              >
                <img src="${getItemSpriteDataUrl(item.templateId)}" alt="" class="item-sprite-img" draggable="false" />
                ${isPicked ? '<span class="bank-pick-check" aria-hidden="true">✓</span>' : ''}
                ${item.locked ? `<span class="compact-tile-lock" aria-hidden="true">${pixelIconHtml('lock', 'px-icon-xs')}</span>` : ''}
                ${item.upgradeLevel > 0 ? `<span class="compact-tile-upg">+${item.upgradeLevel}</span>` : ''}
                ${item.quantity > 1 ? `<span class="compact-tile-qty">×${item.quantity}</span>` : renderItemClassCornerPip(item, player.classId, 'is-br')}
              </button>`;
          })
          .join('')}</div>`;

  const selCount = selectedVaultWithdrawIds.size;

  container.innerHTML = `
    <div class="compact-quick-bar" style="flex-wrap:wrap; gap:5px;">
      <span style="font-size:0.72rem; color:var(--ink-muted);">${pixelIconHtml('npc_banker', 'px-icon-xs')} Vault: <strong style="color:var(--gold-bright)">${bankItems.length}/${maxBankSlots}</strong>${maxBankSlots > MAX_BANK_SIZE ? ` <span style="color:#86efac;">(+${maxBankSlots - MAX_BANK_SIZE} Guild)</span>` : ''}</span>
      <div style="margin-left:auto; display:flex; gap:4px; flex-wrap:wrap;">
        <button type="button" class="btn-secondary btn-xs" id="btn-bank-sort" title="Merge stacks &amp; sort Vault by category and class">⇅ Sort</button>
        <button type="button" class="btn-secondary btn-xs" id="btn-bank-quick-stack" title="Deposit unlocked Bag items matching existing Bank stacks">${pixelIconHtml('crate', 'px-icon-xs')} Quick-Stack</button>
        <button type="button" class="btn-secondary btn-xs" id="btn-bank-deposit-resources" title="Deposit all unlocked gathering materials">Deposit Mats</button>
      </div>
    </div>
    <div class="talents-tabs">${tabsHtml}</div>
    ${vaultGridHtml}
    <div class="bank-batch-bar">
      <span class="bank-batch-status">${selCount > 0 ? `<strong>${selCount}</strong> selected` : 'Tap 1 or multiple items'}</span>
      <div class="bank-batch-actions">
        ${selCount > 0 ? '<button type="button" class="btn-secondary btn-xs" id="btn-bank-vault-clear">Clear</button>' : ''}
        <button type="button" class="btn-primary btn-xs bank-btn-emerald" id="btn-bank-withdraw-selected" ${selCount === 0 ? 'disabled' : ''}>
          ${selCount > 0 ? `Withdraw (${selCount})` : 'Withdraw Selected'}
        </button>
      </div>
    </div>
  `;

  bindEquipTooltipScrollDismiss(container, 'bank');

  container.querySelectorAll<HTMLButtonElement>('[data-bank-vault-tile]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.bankVaultTile!;
      const item = bankItems.find((i) => i.id === id);
      if (!item) return;

      if (selectedVaultWithdrawIds.has(id)) {
        selectedVaultWithdrawIds.delete(id);
      } else {
        selectedVaultWithdrawIds.add(id);
      }

      const scroller = container.closest<HTMLElement>('.rpg-window-scroll');
      const prevScroll = scroller?.scrollTop ?? 0;
      renderBank(container, ctx);
      if (scroller) scroller.scrollTop = prevScroll;

      if (selectedVaultWithdrawIds.size === 1) {
        const [onlyId] = Array.from(selectedVaultWithdrawIds);
        const onlyItem = bankItems.find((i) => i.id === onlyId);
        const freshAnchor = container.querySelector<HTMLButtonElement>(`[data-bank-vault-tile="${onlyId}"]`);
        if (onlyItem && freshAnchor) {
          openBankVaultItemTooltip(onlyItem, freshAnchor);
        }
      } else {
        dismissEquipTooltip('bank');
      }
    });
  });

  container.querySelector<HTMLButtonElement>('#btn-bank-vault-clear')?.addEventListener('click', () => {
    selectedVaultWithdrawIds.clear();
    dismissEquipTooltip('bank');
    renderBank(container, ctx);
  });

  container.querySelector<HTMLButtonElement>('#btn-bank-withdraw-selected')?.addEventListener('click', () => {
    const ids = Array.from(selectedVaultWithdrawIds);
    if (ids.length === 0) return;
    selectedVaultWithdrawIds.clear();
    dismissEquipTooltip('bank');
    if (ids.length === 1) {
      ctx.send({ type: 'bank_withdraw', itemId: ids[0] });
    } else {
      ctx.send({ type: 'bank_withdraw_batch', itemIds: ids });
    }
  });

  container.querySelector<HTMLButtonElement>('#btn-bank-sort')?.addEventListener('click', () => {
    dismissEquipTooltip('bank');
    ctx.send({ type: 'bank_sort' });
  });

  container.querySelector<HTMLButtonElement>('#btn-bank-quick-stack')?.addEventListener('click', () => {
    dismissEquipTooltip('bank');
    ctx.send({ type: 'bank_quick_stack' });
  });

  container.querySelector<HTMLButtonElement>('#btn-bank-deposit-resources')?.addEventListener('click', () => {
    dismissEquipTooltip('bank');
    ctx.send({ type: 'bank_deposit_resources' });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-bank-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      dismissEquipTooltip('bank');
      const f = btn.dataset.bankFilter as BankFilterMode;
      if (f) ctx.onSetBankFilter(f);
    });
  });

  // Re-anchor live Vault single-item tooltip across snapshot refreshes
  if (activeEquipTooltipOwner === 'bank' && activeEquipTooltipKey?.startsWith('bank-vault:')) {
    const openId = activeEquipTooltipKey.slice('bank-vault:'.length);
    const liveItem = bankItems.find((i) => i.id === openId);
    const anchor = liveItem ? container.querySelector<HTMLButtonElement>(`[data-bank-vault-tile="${openId}"]`) : null;
    if (liveItem && anchor && selectedVaultWithdrawIds.size === 1) {
      openBankVaultItemTooltip(liveItem, anchor);
    } else {
      dismissEquipTooltip('bank');
    }
  }
}

function renderMarket(container: HTMLElement, ctx: ModalContext): void {
  const { player, market, compactPhone } = ctx;
  const listings = market?.listings ?? [];
  const myListings = market?.myListings ?? [];
  const mailbox = market?.mailbox ?? [];
  const recentSales = market?.recentSales ?? [];

  const subTabsHtml = `
    <div class="talents-tabs" role="tablist">
      <button type="button" class="talents-tab-btn${marketTab === 'browse' ? ' active' : ''}" data-ge-tab="browse" id="tab-ge-browse">
        Browse (${listings.length})
      </button>
      <button type="button" class="talents-tab-btn${marketTab === 'sell' ? ' active' : ''}" data-ge-tab="sell" id="tab-ge-sell">
        Sell (${myListings.length}/${MAX_MARKET_LISTINGS_PER_PLAYER})
      </button>
      <button type="button" class="talents-tab-btn${marketTab === 'mailbox' ? ' active' : ''}" data-ge-tab="mailbox" id="tab-ge-mailbox">
        Mailbox${mailbox.length > 0 ? ` <span class="tab-badge-gold">${mailbox.length}</span>` : ' (0)'}
      </button>
      <button type="button" class="talents-tab-btn${marketTab === 'recent' ? ' active' : ''}" data-ge-tab="recent" id="tab-ge-recent">
        Sales (${recentSales.length})
      </button>
    </div>
  `;

  const renderListingCards = (queryText: string): string => {
    const q = queryText.trim().toLowerCase();
    const filtered = listings.filter((l) => {
      if (marketCategoryFilter !== 'all' && l.category !== marketCategoryFilter) return false;
      if (q && !l.item.name.toLowerCase().includes(q) && !l.sellerName.toLowerCase().includes(q)) return false;
      return true;
    });
    if (filtered.length === 0) {
      return `<p style="color:var(--ink-muted); font-size:0.78rem; margin:8px 0;">No active listings match this filter. List an item from your Bag under the Sell tab!</p>`;
    }
    return filtered
      .map((l) => {
        const item = l.item;
        const r = RARITY_TABLE[item.rarity];
        const upg = item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : '';
        const qty = item.quantity > 1 ? ` ×${item.quantity}` : '';
        const eff = item.kind === 'equipment' ? getEffectiveItemStats(item) : undefined;
        const isMine = l.sellerId === player.id;
        const canAfford = player.gold >= l.priceGold;
        const compareHtml =
          !compactPhone && item.kind === 'equipment' && item.slot
            ? renderEquipCompareHtml(player, eff, item.slot, true)
            : '';
        return `
          <div class="ge-listing-card" style="border-color:${r.color}55;">
            ${renderItemIconTile(item.templateId, item.rarity, { upgradeLevel: item.upgradeLevel, quantity: item.quantity, compact: true, viewerClassId: player.classId })}
            <div class="ge-listing-info">
              <div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap;">
                <strong style="color:${r.color}">${esc(item.name)}${upg}${qty}</strong>
                ${renderItemClassBadge(item, player)}
              </div>
              <span class="ge-listing-sub">${item.kind === 'equipment' ? formatStats(eff ?? {}) : esc(item.description)}</span>
              ${compareHtml}
              <span class="ge-listing-seller">Seller: <strong>${esc(l.sellerName)}</strong>${isMine ? ' (You)' : ''}</span>
            </div>
            <div class="ge-listing-actions">
              <span class="ge-price-tag">${l.priceGold.toLocaleString()}g</span>
              ${
                isMine
                  ? `<button type="button" class="btn-secondary btn-xs" data-ge-cancel="${l.id}">Cancel</button>`
                  : `<button type="button" class="btn-primary btn-xs" data-ge-buy="${l.id}" ${canAfford ? '' : 'disabled'}>Buy</button>`
              }
            </div>
          </div>`;
      })
      .join('');
  };

  let bodyHtml = '';

  let openGeSellTooltip: ((item: ItemInstance, anchorEl: HTMLElement) => void) | null = null;

  if (marketTab === 'browse') {
    const catPills = MARKET_CATEGORY_META.map(
      (c) =>
        `<button type="button" class="hs-cat-pill${marketCategoryFilter === c.id ? ' active' : ''}" data-ge-cat="${c.id}">${esc(c.label)}</button>`
    ).join('');

    bodyHtml = `
      <div class="ge-toolbar">
        <input id="ge-search-input" class="ge-search-input" type="search" placeholder="Search item or seller..." value="${esc(marketSearchQuery)}" />
        <button type="button" class="btn-secondary btn-xs" id="btn-ge-refresh">Refresh</button>
      </div>
      <div class="hs-cat-group">${catPills}</div>
      <div id="ge-listings-wrap" class="ge-list">${renderListingCards(marketSearchQuery)}</div>
    `;
  } else if (marketTab === 'sell') {
    const unlockedBag = player.inventory.filter((it) => !it.locked);

    openGeSellTooltip = (item: ItemInstance, anchorEl: HTMLElement): void => {
      if (selectedSellItemId !== item.id) {
        selectedSellItemId = item.id;
        selectedSellPrice = String(Math.max(10, item.sellValue * 3));
        selectedSellQty = item.quantity;
      }
      const tpl = ITEM_TEMPLATES[item.templateId];
      const isStack = Boolean(tpl?.stackable && item.quantity > 1);
      const parsedPrice = Math.max(1, Math.floor(Number(selectedSellPrice) || 1));
      const { feeGold, sellerNetGold } = computeMarketSalePayout(parsedPrice);
      const r = RARITY_TABLE[item.rarity];
      const eff = item.kind === 'equipment' ? getEffectiveItemStats(item) : undefined;
      const compareHtml =
        item.kind === 'equipment' && item.slot
          ? renderEquipCompareHtml(player, eff, item.slot, true)
          : '';
      const html = `
        <div class="equip-tooltip-head">
          ${renderItemIconTile(item.templateId, item.rarity, { upgradeLevel: item.upgradeLevel, quantity: item.quantity, compact: true, viewerClassId: player.classId })}
          <div class="equip-tooltip-title-col">
            <div class="equip-tooltip-title-row">
              <strong style="color:${r.color}">${esc(item.name)}${item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}</strong>
              <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
            </div>
            <div class="equip-tooltip-badges">
              ${renderItemClassBadge(item, player)}
              <span class="item-rarity-pill">Vendor ${item.sellValue}g</span>
            </div>
          </div>
        </div>
        ${eff ? `<div class="equip-tooltip-stats">${formatStats(eff)}</div>` : ''}
        ${compareHtml}
        <div style="font-size:0.66rem; color:var(--ink-muted);">5% GE fee on sales ≥ 20g</div>
        <div class="ge-sell-controls" style="margin-top:2px;">
          ${
            isStack
              ? `<label class="ge-field"><span>Qty (1-${item.quantity})</span><input id="ge-sell-qty" type="number" min="1" max="${item.quantity}" value="${Math.min(item.quantity, Math.max(1, selectedSellQty))}" /></label>`
              : ''
          }
          <label class="ge-field">
            <span>Total Price (Gold)</span>
            <input id="ge-sell-price" type="number" min="1" max="9999999" value="${esc(selectedSellPrice)}" />
          </label>
        </div>
        <div id="ge-fee-preview" style="font-size:0.68rem; color:var(--ink-muted);">
          Estimated payout: <strong style="color:#6ee787;">+${sellerNetGold.toLocaleString()}g</strong>${feeGold > 0 ? ` (after ${feeGold.toLocaleString()}g 5% fee)` : ' (no fee under 20g)'}
        </div>
        <div class="equip-tooltip-actions">
          <button type="button" class="btn-primary btn-xs" id="btn-ge-list-submit" ${myListings.length >= MAX_MARKET_LISTINGS_PER_PLAYER ? 'disabled' : ''}>
            List on Exchange
          </button>
        </div>`;

      mountAnchoredTooltip({
        owner: 'market',
        key: `ge-sell:${item.id}`,
        anchorEl,
        html,
        borderColor: r.color,
        preferredSide: 'right',
        wide: true,
        ariaLabel: `List ${item.name}`,
        bindEvents: (tooltipEl) => {
          tooltipEl.querySelector<HTMLButtonElement>('[data-close-tt]')?.addEventListener('click', () => {
            dismissEquipTooltip('market');
          });
          const priceInput = tooltipEl.querySelector<HTMLInputElement>('#ge-sell-price');
          priceInput?.addEventListener('input', () => {
            selectedSellPrice = priceInput.value;
            const preview = tooltipEl.querySelector<HTMLElement>('#ge-fee-preview');
            if (preview) {
              const p = Math.max(1, Math.floor(Number(selectedSellPrice) || 1));
              const payout = computeMarketSalePayout(p);
              preview.innerHTML = `Estimated payout: <strong style="color:#6ee787;">+${payout.sellerNetGold.toLocaleString()}g</strong>${payout.feeGold > 0 ? ` (after ${payout.feeGold.toLocaleString()}g 5% fee)` : ' (no fee under 20g)'}`;
            }
          });
          const qtyInput = tooltipEl.querySelector<HTMLInputElement>('#ge-sell-qty');
          qtyInput?.addEventListener('input', () => {
            selectedSellQty = Math.max(1, Math.floor(Number(qtyInput.value) || 1));
          });
          tooltipEl.querySelector<HTMLButtonElement>('#btn-ge-list-submit')?.addEventListener('click', () => {
            const priceGold = Math.floor(Number(priceInput?.value ?? selectedSellPrice));
            const quantity = qtyInput ? Math.floor(Number(qtyInput.value)) : undefined;
            dismissEquipTooltip('market');
            ctx.send({ type: 'market_list_item', itemId: item.id, priceGold, quantity });
          });
        }
      });
    };

    const activeListingsHtml =
      myListings.length === 0
        ? `<p style="color:var(--ink-muted); font-size:0.74rem; margin:4px 0;">No active listings yet (${MAX_MARKET_LISTINGS_PER_PLAYER} slots free).</p>`
        : myListings
            .map((l) => {
              const r = RARITY_TABLE[l.item.rarity];
              const qty = l.item.quantity > 1 ? ` ×${l.item.quantity}` : '';
              const upg = l.item.upgradeLevel > 0 ? ` +${l.item.upgradeLevel}` : '';
              return `
                <div class="ge-listing-card" style="border-color:${r.color}55;">
                  ${renderItemIconTile(l.item.templateId, l.item.rarity, { upgradeLevel: l.item.upgradeLevel, quantity: l.item.quantity, compact: true, viewerClassId: player.classId })}
                  <div class="ge-listing-info">
                    <div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap;">
                      <strong style="color:${r.color}">${esc(l.item.name)}${upg}${qty}</strong>
                      ${renderItemClassBadge(l.item, player)}
                    </div>
                    <span class="ge-listing-sub">Listed for <strong style="color:var(--gold-bright)">${l.priceGold.toLocaleString()}g</strong></span>
                  </div>
                  <button type="button" class="btn-secondary btn-xs" data-ge-cancel="${l.id}">Cancel</button>
                </div>`;
            })
            .join('');

    const sellFormHtml =
      unlockedBag.length === 0
        ? `<p style="color:var(--ink-muted); font-size:0.78rem; margin:6px 0;">No unlocked items in your Backpack to list. Unlock items in Bag to trade them.</p>`
        : `
          <div class="compact-inspector-hint" style="margin-bottom:6px;">Tap any unlocked Backpack item below to set a price &amp; list it.</div>
          <div class="compact-icon-grid" style="margin-bottom:8px;">
            ${unlockedBag
              .map((it) => {
                const ir = RARITY_TABLE[it.rarity];
                const clsMeta = getItemClassBadgeMeta(it);
                const isSel = activeEquipTooltipOwner === 'market' && selectedSellItemId === it.id;
                return `
                  <button
                    type="button"
                    class="compact-icon-tile${isSel ? ' is-selected' : ''}"
                    data-ge-pick="${it.id}"
                    data-tt-anchor="1"
                    data-tt-owner="market"
                    data-base-border-color="${ir.color}"
                    style="border-color:${isSel ? '#ffe07d' : ir.color};"
                    title="${esc(it.name)} • ${esc(clsMeta.label)}"
                  >
                    <img src="${getItemSpriteDataUrl(it.templateId)}" alt="" class="item-sprite-img" draggable="false" />
                    ${it.upgradeLevel > 0 ? `<span class="compact-tile-upg">+${it.upgradeLevel}</span>` : ''}
                    ${it.quantity > 1 ? `<span class="compact-tile-qty">×${it.quantity}</span>` : renderItemClassCornerPip(it, player.classId, 'is-br')}
                  </button>`;
              })
              .join('')}
          </div>`;

    bodyHtml = `
      <div>
        <h3 class="section-heading">List Item from Backpack</h3>
        ${sellFormHtml}
      </div>
      <div>
        <h3 class="section-heading">Your Active Listings (${myListings.length}/${MAX_MARKET_LISTINGS_PER_PLAYER})</h3>
        <div class="ge-list">${activeListingsHtml}</div>
      </div>
    `;
  } else if (marketTab === 'mailbox') {
    const mailRows =
      mailbox.length === 0
        ? `<p style="color:var(--ink-muted); font-size:0.78rem; margin:8px 0;">Your Grand Exchange Mailbox is empty. Gold from offline &amp; online sales arrives right here!</p>`
        : mailbox
            .map((m) => `
              <div class="ge-listing-card">
                <div class="ge-listing-info">
                  <strong style="color:${m.kind === 'sale_gold' ? '#fde047' : '#7dd3fc'};">${m.kind === 'sale_gold' ? `${pixelIconHtml('coin', 'px-icon-xs')} +${(m.gold ?? 0).toLocaleString()}g Sale Payout` : `${pixelIconHtml('crate', 'px-icon-xs')} Returned: ${esc(m.item?.name ?? 'Item')}`}</strong>
                  <span class="ge-listing-sub">${esc(m.summary)}</span>
                </div>
                <button type="button" class="btn-primary btn-xs" data-ge-claim="${m.id}">Claim</button>
              </div>`)
            .join('');

    bodyHtml = `
      <div class="ge-toolbar" style="justify-content:space-between;">
        <span style="font-size:0.74rem; color:var(--ink-muted);">Sales complete even while you are offline!</span>
        <button type="button" class="btn-primary btn-xs" id="btn-ge-claim-all" ${mailbox.length === 0 ? 'disabled' : ''}>Claim All (${mailbox.length})</button>
      </div>
      <div class="ge-list">${mailRows}</div>
    `;
  } else {
    const salesRows =
      recentSales.length === 0
        ? `<p style="color:var(--ink-muted); font-size:0.78rem; margin:8px 0;">No completed Grand Exchange trades recorded yet.</p>`
        : recentSales
            .map((s) => {
              const r = RARITY_TABLE[s.rarity] ?? RARITY_TABLE.common;
              return `
                <div class="ge-sale-row">
                  <img src="${getItemSpriteDataUrl(s.templateId)}" alt="" class="cook-ing-icon" style="width:22px; height:22px;" draggable="false" />
                  <div style="flex:1; min-width:0;">
                    <strong style="color:${r.color}; font-size:0.78rem;">${esc(s.itemName)}${s.quantity > 1 ? ` ×${s.quantity}` : ''}</strong>
                    <div style="font-size:0.66rem; color:var(--ink-muted);">${esc(s.sellerName)} → ${esc(s.buyerName)}</div>
                  </div>
                  <span class="ge-price-tag">${s.priceGold.toLocaleString()}g</span>
                </div>`;
            })
            .join('');
    bodyHtml = `
      <div class="ge-toolbar" style="justify-content:space-between;">
        <span style="font-size:0.74rem; color:var(--ink-muted);">Recent completed Realm trades</span>
        <button type="button" class="btn-secondary btn-xs" id="btn-ge-refresh">Refresh</button>
      </div>
      <div class="ge-list">${salesRows}</div>
    `;
  }

  container.innerHTML = `
    <div class="ge-gold-strip">
      <span>${pixelIconHtml('npc_exchange_clerk', 'px-icon-sm')} <strong>Clerk Aurelia's Grand Exchange</strong> — Async Player Market</span>
      <span style="color:var(--gold-bright); font-weight:700;">${pixelIconHtml('coin', 'px-icon-xs')} ${player.gold.toLocaleString()}g</span>
    </div>
    ${subTabsHtml}
    ${bodyHtml}
  `;

  bindEquipTooltipScrollDismiss(container, 'market');

  container.querySelectorAll<HTMLButtonElement>('[data-ge-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      dismissEquipTooltip('market');
      marketTab = btn.dataset.geTab as MarketTabMode;
      renderMarket(container, ctx);
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-ge-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      marketCategoryFilter = (btn.dataset.geCat as MarketCategory | 'all') ?? 'all';
      renderMarket(container, ctx);
    });
  });

  const bindListingActions = (root: HTMLElement) => {
    root.querySelectorAll<HTMLButtonElement>('[data-ge-buy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const listingId = btn.dataset.geBuy;
        if (listingId) ctx.send({ type: 'market_buy', listingId });
      });
    });
    root.querySelectorAll<HTMLButtonElement>('[data-ge-cancel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const listingId = btn.dataset.geCancel;
        if (listingId) ctx.send({ type: 'market_cancel', listingId });
      });
    });
  };
  bindListingActions(container);

  const searchInput = container.querySelector<HTMLInputElement>('#ge-search-input');
  searchInput?.addEventListener('input', () => {
    marketSearchQuery = searchInput.value;
    const wrap = container.querySelector<HTMLElement>('#ge-listings-wrap');
    if (wrap) {
      wrap.innerHTML = renderListingCards(marketSearchQuery);
      bindListingActions(wrap);
    }
  });

  container.querySelector<HTMLButtonElement>('#btn-ge-refresh')?.addEventListener('click', () => {
    ctx.send({ type: 'market_query' });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-ge-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.gePick!;
      const picked = player.inventory.find((i) => i.id === id && !i.locked);
      if (!picked || !openGeSellTooltip) return;
      if (activeEquipTooltipOwner === 'market' && activeEquipTooltipKey === `ge-sell:${id}`) {
        dismissEquipTooltip('market');
      } else {
        openGeSellTooltip(picked, btn);
      }
    });
  });

  container.querySelector<HTMLButtonElement>('#btn-ge-claim-all')?.addEventListener('click', () => {
    ctx.send({ type: 'market_claim' });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-ge-claim]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mailboxId = btn.dataset.geClaim;
      if (mailboxId) ctx.send({ type: 'market_claim', mailboxId });
    });
  });

  // Preserve typing focus if user is currently editing price/qty inside the open sell tooltip
  if (marketTab === 'sell' && activeEquipTooltipOwner === 'market' && selectedSellItemId && openGeSellTooltip) {
    const typingInTooltip = Boolean(document.activeElement?.closest('#equip-stat-tooltip'));
    const liveItem = player.inventory.find((i) => i.id === selectedSellItemId && !i.locked);
    if (!liveItem) {
      dismissEquipTooltip('market');
    } else if (!typingInTooltip) {
      const anchor = container.querySelector<HTMLButtonElement>(`[data-ge-pick="${selectedSellItemId}"]`);
      if (anchor) {
        openGeSellTooltip(liveItem, anchor);
      } else {
        dismissEquipTooltip('market');
      }
    }
  }
}

function renderSlayer(container: HTMLElement, ctx: ModalContext): void {
  const { player, compactPhone, canAssignSlayerTask } = ctx;
  const slayerSkill = player.skills.slayer ?? { level: 1, xp: 0, xpToNext: 100 };
  const xpPct = Math.min(100, Math.round((slayerSkill.xp / Math.max(1, slayerSkill.xpToNext)) * 100));
  const pts = player.slayerPoints ?? 0;
  const streak = player.slayerStreak ?? 0;
  const completedTotal = player.slayerCompletedTotal ?? 0;
  const blocked = player.slayerBlockedMonsters ?? [];
  const unlocks = new Set(player.slayerUnlocks ?? []);
  const task = player.slayerTask ?? null;
  const wearingHelm = player.equipment.helm?.templateId === 'slayer_helm';

  const vexPortrait = ctx.getNpcSpriteUrl('npc_slayer');
  const nextMilestone = streak % 10 === 9 ? 'Next task: 5× Streak Bonus!' : streak % 5 === 4 ? 'Next task: 3× Streak Bonus!' : `5th task = 3× • 10th task = 5× Pts`;

  let taskCardHtml = '';
  if (task) {
    const taskPct = Math.min(100, Math.round((task.killed / Math.max(1, task.required)) * 100));
    const remaining = Math.max(0, task.required - task.killed);
    taskCardHtml = `
      <div class="slayer-task-card is-active">
        <div class="slayer-task-head">
          <div>
            <span class="slayer-kicker">ACTIVE SLAYER CONTRACT${task.extended ? ' • EXTENDED' : ''}</span>
            <strong class="slayer-task-title">${pixelIconHtml('npc_slayer_master', 'px-icon-sm')} Slay ${task.required} ${esc(task.monsterName)}</strong>
            <div class="slayer-task-zone">Hunting Ground: <strong>${esc(task.zoneName)}</strong> • ${remaining} remaining</div>
          </div>
          <span class="slayer-count-pill">${task.killed} / ${task.required}</span>
        </div>
        <div class="skill-xp-track" style="margin:6px 0;">
          <div class="skill-xp-fill" style="width:${taskPct}%; background: linear-gradient(90deg, #e11d48, #fb7185);"></div>
        </div>
        ${
          wearingHelm
            ? `<div class="slayer-helm-active-note">${pixelIconHtml('sword_cross', 'px-icon-xs')} Black Slayer Helm Active: <strong>+15% DMG &amp; +10% CRIT</strong> against ${esc(task.monsterName)}!</div>`
            : unlocks.has('slayer_helm')
              ? `<div class="slayer-helm-hint-note">Tip: Equip your Black Slayer Helm for +15% DMG &amp; +10% CRIT on this task.</div>`
              : ''
        }
        <div class="item-actions" style="margin-top:6px;">
          <button
            type="button"
            class="btn-secondary btn-xs"
            id="btn-slayer-skip"
            ${!canAssignSlayerTask || pts < SLAYER_SKIP_COST ? 'disabled' : ''}
            title="${
              canAssignSlayerTask
                ? 'Reroll task without breaking your streak'
                : 'Talk to Vex the Slayer Master in Valenhold Haven to skip and receive a new task'
            }"
          >
            ${canAssignSlayerTask ? `Skip Task (${SLAYER_SKIP_COST} pts)` : 'Skip Task (Talk to Vex)'}
          </button>
          <button type="button" class="btn-danger btn-xs" id="btn-slayer-block" ${pts < SLAYER_BLOCK_COST || blocked.length >= SLAYER_MAX_BLOCKS ? 'disabled' : ''} title="Permanently block this monster from future assignments">
            Block Monster (${SLAYER_BLOCK_COST} pts)
          </button>
        </div>
      </div>`;
  } else {
    taskCardHtml = `
      <div class="slayer-task-card is-empty">
        <div class="slayer-task-head">
          <div>
            <span class="slayer-kicker">NO ACTIVE CONTRACT</span>
            <strong class="slayer-task-title">${canAssignSlayerTask ? 'Ready for your next hunt?' : 'Visit Vex the Slayer Master'}</strong>
            <div class="slayer-task-zone">${
              canAssignSlayerTask
                ? 'Vex assigns monsters scaled to your Hero &amp; Slayer level.'
                : 'Speak with Vex the Slayer Master in Valenhold Haven to start a new Slayer task.'
            }</div>
          </div>
          ${
            canAssignSlayerTask
              ? '<button type="button" class="btn-primary" id="btn-slayer-assign">Get Slayer Task</button>'
              : `<span class="slayer-npc-required-pill" title="Talk to Vex the Slayer Master in Valenhold Haven to get tasks">${pixelIconHtml('npc_slayer_master', 'px-icon-xs')} Talk to Vex in Valenhold</span>`
          }
        </div>
      </div>`;
  }

  const blockedHtml =
    blocked.length > 0
      ? `
        <div class="slayer-block-bar">
          <span class="section-heading" style="margin:0;">Blocked List (${blocked.length}/${SLAYER_MAX_BLOCKS})</span>
          <div class="slayer-block-chips">
            ${blocked
              .map((mid) => {
                const name = MONSTER_TEMPLATES[mid]?.name ?? mid;
                return `<button type="button" class="slayer-block-chip" data-slayer-unblock="${mid}" title="Click to unblock ${esc(name)}">${esc(name)} ✕</button>`;
              })
              .join('')}
          </div>
        </div>`
      : '';

  const unlocksHtml = SLAYER_UNLOCK_LIST.map((u) => {
    const owned = unlocks.has(u.id);
    return `
      <div class="slayer-unlock-card${owned ? ' is-owned' : ''}">
        <div class="slayer-unlock-top">
          <div>
            <strong>${esc(u.name)}</strong>
            <span class="slayer-unlock-badge">${esc(u.badge)}</span>
          </div>
          ${
            owned
              ? `<span class="diary-claimed-tag">Unlocked ✓</span>`
              : `<button type="button" class="btn-primary btn-xs" data-slayer-unlock="${u.id}" ${pts < u.cost ? 'disabled' : ''}>Unlock (${u.cost} pts)</button>`
          }
        </div>
        ${compactPhone ? '' : `<div class="item-stats-line">${esc(u.description)}</div>`}
      </div>`;
  }).join('');

  const rewardsHtml = SLAYER_SHOP_STOCK.map((offer) => {
    const tpl = ITEM_TEMPLATES[offer.templateId];
    if (!tpl) return '';
    const rarity: Rarity = tpl.defaultRarity ?? (offer.templateId === 'safe_charm' ? 'rare' : 'uncommon');
    const r = RARITY_TABLE[rarity];
    const reqLocked = Boolean(offer.requiresUnlock && !unlocks.has(offer.requiresUnlock));
    const canBuy = !reqLocked && pts >= offer.pointCost;
    const compareHtml =
      tpl.kind === 'equipment' && tpl.slot && tpl.baseStats
        ? renderEquipCompareHtml(player, tpl.baseStats, tpl.slot, compactPhone)
        : '';
    return `
      <div class="item-card item-card-with-sprite" style="border-color:${r.color}55;">
        ${renderItemIconTile(offer.templateId, rarity, { compact: true, viewerClassId: player.classId })}
        <div class="item-card-content">
          <div class="item-card-top">
            <span class="item-name" style="color:${r.color}">${esc(tpl.name)}</span>
            <span class="item-card-pills">
              ${renderItemClassBadge(tpl, player)}
              <span class="item-rarity-pill" style="color:#fb7185;">${offer.pointCost} Pts</span>
            </span>
          </div>
          <div class="item-stats-line">${esc(offer.note)}</div>
          ${compareHtml}
          <div class="item-actions">
            <button type="button" class="btn-secondary btn-xs" data-slayer-buy="${offer.templateId}" ${canBuy ? '' : 'disabled'}>
              ${reqLocked ? `${pixelIconHtml('lock', 'px-icon-xs')} Unlock Mastery First` : `Redeem (${offer.pointCost} pts)`}
            </button>
          </div>
        </div>
      </div>`;
  }).join('');

  container.innerHTML = `
    <div class="slayer-hero-banner">
      ${vexPortrait ? `<img src="${vexPortrait}" alt="Vex" class="slayer-vex-portrait" draggable="false" />` : ''}
      <div class="slayer-hero-meta">
        <div class="slayer-hero-top">
          <strong>Slayer Lv.${slayerSkill.level}</strong>
          <span class="slayer-pts-pill">${pixelIconHtml('npc_slayer_master', 'px-icon-xs')} ${pts} Slayer Pts</span>
        </div>
        <div class="skill-xp-track" style="margin:3px 0;">
          <div class="skill-xp-fill" style="width:${xpPct}%; background: linear-gradient(90deg, #be123c, #fb7185);"></div>
        </div>
        <div class="slayer-stats-sub">
          <span>XP ${slayerSkill.xp}/${slayerSkill.xpToNext}</span>
          <span>•</span>
          <span>Streak: <strong>${streak}</strong></span>
          <span>•</span>
          <span>Done: <strong>${completedTotal}</strong></span>
        </div>
        ${compactPhone ? '' : `<div class="slayer-milestone-hint">${nextMilestone}</div>`}
      </div>
    </div>

    ${taskCardHtml}
    ${blockedHtml}

    <div>
      <h3 class="section-heading">Slayer Mastery Unlocks</h3>
      <div style="display:flex; flex-direction:column; gap:6px;">${unlocksHtml}</div>
    </div>

    <div>
      <h3 class="section-heading">Vex's Slayer Point Rewards</h3>
      <div style="display:flex; flex-direction:column; gap:7px;">${rewardsHtml}</div>
    </div>
  `;

  container.querySelector<HTMLButtonElement>('#btn-slayer-assign')?.addEventListener('click', () => {
    ctx.send({ type: 'slayer_assign_task' });
  });
  container.querySelector<HTMLButtonElement>('#btn-slayer-skip')?.addEventListener('click', () => {
    ctx.send({ type: 'slayer_skip_task' });
  });
  container.querySelector<HTMLButtonElement>('#btn-slayer-block')?.addEventListener('click', () => {
    ctx.send({ type: 'slayer_block_task' });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-slayer-unblock]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mid = btn.dataset.slayerUnblock;
      if (mid) ctx.send({ type: 'slayer_unblock_monster', monsterTemplateId: mid });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-slayer-unlock]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const uid = btn.dataset.slayerUnlock as SlayerUnlockId | undefined;
      if (uid) ctx.send({ type: 'slayer_buy_unlock', unlockId: uid });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-slayer-buy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tplId = btn.dataset.slayerBuy;
      if (tplId) ctx.send({ type: 'slayer_buy_reward', templateId: tplId });
    });
  });
}

let selectedWorldMapZoneId: string | null = null;

export function focusWorldMapZone(zoneId: string): void {
  if (WORLD_MAP_ZONE_MAP[zoneId]) {
    selectedWorldMapZoneId = zoneId;
    pendingFocusWorldMapTooltip = true;
  }
}

function renderWorldMap(container: HTMLElement, ctx: ModalContext): void {
  const { player, parties, serverNow, worldBoss, miniEvent } = ctx;
  const discovered = new Set(player.discoveredZones ?? ['valenhold']);
  discovered.add('valenhold');
  if (WORLD_MAP_ZONE_MAP[player.zoneId]) discovered.add(player.zoneId);

  const myParty = player.partyId ? parties.find((p) => p.id === player.partyId) ?? null : null;
  const partyByZone = new Map<string, string[]>();
  if (myParty) {
    for (const m of myParty.members) {
      if (m.id === player.id) continue;
      const list = partyByZone.get(m.zoneId) ?? [];
      list.push(m.name);
      partyByZone.set(m.zoneId, list);
    }
  }

  const slayerTaskZoneId =
    player.slayerTask && player.slayerTask.killed < player.slayerTask.required ? player.slayerTask.zoneId : null;
  const wbZoneId = worldBoss && (worldBoss.state === 'active' || worldBoss.state === 'upcoming') ? worldBoss.zoneId : null;
  const miniEventZoneId = miniEvent && miniEvent.state === 'active' ? miniEvent.zoneId : null;

  const homeCdSec = Math.max(0, Math.ceil(((player.homeTeleportReadyAt ?? 0) - serverNow) / 1000));
  const fastCdSec = Math.max(0, Math.ceil(((player.fastTravelReadyAt ?? 0) - serverNow) / 1000));
  const returnScrolls = player.inventory.find((i) => i.templateId === 'town_return_scroll');
  const returnScrollQty = getConsumableQuantity(player, 'town_return_scroll');
  const isValenholdInterior = player.zoneId.startsWith('valenhold_');
  const effectiveMapZoneId = isValenholdInterior ? 'valenhold' : player.zoneId;
  const inInstance = !WORLD_MAP_ZONE_MAP[effectiveMapZoneId];

  const openWorldMapZoneTooltip = (zoneId: string, anchorEl: HTMLElement): void => {
    const zone = WORLD_MAP_ZONE_MAP[zoneId];
    if (!zone) return;
    selectedWorldMapZoneId = zoneId;
    const isDiscovered = discovered.has(zone.id);
    const isQuestLocked = Boolean(zone.requiresQuestUnlock && !hasQuestUnlock(player, zone.requiresQuestUnlock));
    const isCurrent = player.zoneId === zone.id;
    const travelCost = effectiveMapZoneId === 'valenhold' ? 0 : WAYSTONE_WILD_TRAVEL_COST_GOLD;
    const canTravel =
      !inInstance &&
      !isCurrent &&
      isDiscovered &&
      !isQuestLocked &&
      fastCdSec === 0 &&
      (travelCost === 0 || player.gold >= travelCost);

    let travelBtnHtml = esc(`Fast Travel (${travelCost === 0 ? 'Free' : `${travelCost}g`})`);
    if (inInstance) travelBtnHtml = 'Exit Dungeon First';
    else if (isCurrent) travelBtnHtml = 'Current Zone';
    else if (isQuestLocked) travelBtnHtml = `${pixelIconHtml('lock', 'px-icon-xs')} Quest Sealed`;
    else if (!isDiscovered) travelBtnHtml = 'Walk Here Once to Unlock';
    else if (fastCdSec > 0) travelBtnHtml = `Waystone (${fastCdSec}s)`;

    const selPartyNames = partyByZone.get(zone.id) ?? [];
    let wbCalloutHtml = '';
    if (worldBoss && worldBoss.zoneId === zone.id) {
      if (worldBoss.state === 'active') {
        const remSec = Math.max(0, Math.ceil((worldBoss.expiresAt - serverNow) / 1000));
        const hpPct = Math.max(0, Math.min(100, Math.round((worldBoss.hp / Math.max(1, worldBoss.maxHp)) * 100)));
        wbCalloutHtml = `<div class="wm-wb-callout is-active">${pixelIconHtml('crown', 'px-icon-sm')} <strong>WORLD BOSS LIVE:</strong> ${esc(worldBoss.bossName)} (Lv.${worldBoss.level}) • ${hpPct}% HP • ${Math.floor(remSec / 60)}m ${remSec % 60}s left</div>`;
      } else if (worldBoss.state === 'upcoming') {
        const sec = Math.max(0, Math.ceil((worldBoss.startsAt - serverNow) / 1000));
        wbCalloutHtml = `<div class="wm-wb-callout">${pixelIconHtml('crown', 'px-icon-sm')} <strong>WORLD BOSS ARRIVING IN ${sec}s:</strong> ${esc(worldBoss.bossName)} (Lv.${worldBoss.level})</div>`;
      } else {
        const nextSec = Math.max(0, Math.ceil((worldBoss.nextSpawnAt - serverNow) / 1000));
        const m = Math.floor(nextSec / 60);
        const s = nextSec % 60;
        wbCalloutHtml = `<div class="wm-wb-callout" style="opacity:0.85;">${pixelIconHtml('crown', 'px-icon-sm')} Next World Boss: <strong>${esc(worldBoss.bossName)}</strong> in ${m}m ${String(s).padStart(2, '0')}s</div>`;
      }
    }

    let eventCalloutHtml = '';
    if (miniEvent && miniEvent.state === 'active' && miniEvent.zoneId === zone.id) {
      const remSec = Math.max(0, Math.ceil((miniEvent.endsAt - serverNow) / 1000));
      eventCalloutHtml = `<div class="wm-event-callout" style="border-color:${miniEvent.accentColor}88;">${pixelIconHtml(getMiniEventPixelIcon(miniEvent.skill), 'px-icon-sm')} <strong style="color:${miniEvent.accentColor};">${esc(miniEvent.name)} LIVE:</strong> +${miniEvent.bonusXpPct}% ${esc(miniEvent.skill.toUpperCase())} XP • ${Math.floor(remSec / 60)}m ${String(remSec % 60).padStart(2, '0')}s left</div>`;
    }

    const html = `
      <div class="equip-tooltip-title-row">
        <strong style="color:${zone.accentColor}; font-size:0.84rem;">${esc(zone.name)}</strong>
        <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
      </div>
      <div class="equip-tooltip-badges">
        <span class="item-rarity-pill">${esc(zone.levelLabel)}</span>
        ${isCurrent ? '<span class="item-rarity-pill" style="color:#6ee787;">You Are Here</span>' : ''}
      </div>
      <div class="equip-tooltip-stats">${esc(zone.subtitle)}</div>
      <div class="worldmap-activities" style="margin:2px 0;">
        ${zone.activities.map((a) => `<span class="worldmap-act-chip">${esc(a)}</span>`).join('')}
      </div>
      ${wbCalloutHtml}
      ${eventCalloutHtml}
      ${
        selPartyNames.length > 0
          ? `<div style="font-size:0.68rem; color:#6ee787;">Party Allies Here: <strong>${esc(selPartyNames.join(', '))}</strong></div>`
          : ''
      }
      ${
        slayerTaskZoneId === zone.id && player.slayerTask
          ? `<div style="font-size:0.68rem; color:#fda4af;">${pixelIconHtml('npc_slayer_master', 'px-icon-xs')} Active Slayer Target: <strong>${esc(player.slayerTask.monsterName)} (${player.slayerTask.killed}/${player.slayerTask.required})</strong></div>`
          : ''
      }
      <div class="equip-tooltip-actions">
        <button type="button" class="btn-primary btn-xs" id="btn-fast-travel" ${canTravel ? '' : 'disabled'}>
          ${travelBtnHtml}
        </button>
      </div>`;

    mountAnchoredTooltip({
      owner: 'world_map',
      key: `worldmap:${zoneId}`,
      anchorEl,
      html,
      borderColor: zone.accentColor,
      preferredSide: 'right',
      wide: true,
      ariaLabel: zone.name,
      bindEvents: (tooltipEl) => {
        tooltipEl.querySelector<HTMLButtonElement>('[data-close-tt]')?.addEventListener('click', () => {
          dismissEquipTooltip('world_map');
        });
        tooltipEl.querySelector<HTMLButtonElement>('#btn-fast-travel')?.addEventListener('click', () => {
          dismissEquipTooltip('world_map');
          ctx.send({ type: 'fast_travel', targetZoneId: zone.id });
        });
      }
    });
  };

  const edgesSvg = WORLD_MAP_EDGES.map(([aId, bId]) => {
    const a = WORLD_MAP_ZONE_MAP[aId];
    const b = WORLD_MAP_ZONE_MAP[bId];
    if (!a || !b) return '';
    const bothDiscovered = discovered.has(aId) && discovered.has(bId);
    return `<line x1="${a.mapX}%" y1="${a.mapY}%" x2="${b.mapX}%" y2="${b.mapY}%" stroke="${bothDiscovered ? 'rgba(229, 190, 106, 0.58)' : 'rgba(130, 114, 90, 0.28)'}" stroke-width="${bothDiscovered ? 2.2 : 1.5}" stroke-dasharray="${bothDiscovered ? '5 4' : '3 5'}" />`;
  }).join('');

  const nodesHtml = WORLD_MAP_ZONES.map((z) => {
    const isCurrent = effectiveMapZoneId === z.id;
    const isSel = activeEquipTooltipOwner === 'world_map' && selectedWorldMapZoneId === z.id;
    const isDiscovered = discovered.has(z.id);
    const isQuestLocked = Boolean(z.requiresQuestUnlock && !hasQuestUnlock(player, z.requiresQuestUnlock));
    const partyNames = partyByZone.get(z.id) ?? [];
    const isSlayerZone = slayerTaskZoneId === z.id;
    const isWorldBossZone = wbZoneId === z.id;
    const isMiniEventZone = miniEventZoneId === z.id;

    let questBadge = '';
    const blueprint = OVERWORLD_BLUEPRINTS[z.id];
    if (blueprint) {
      let hasTurnin = false;
      let hasAvail = false;
      for (const npc of blueprint.map.npcs) {
        const mk = getNpcQuestMarker(player, npc.id);
        if (mk === 'turnin') hasTurnin = true;
        else if (mk === 'available') hasAvail = true;
      }
      if (hasTurnin) questBadge = `<span class="wm-badge wm-badge-turnin" title="Quest Turn-In Ready">?</span>`;
      else if (hasAvail) questBadge = `<span class="wm-badge wm-badge-quest" title="Quest Available">!</span>`;
    }

    const badges = [
      isWorldBossZone
        ? `<span class="wm-badge wm-badge-wb" title="World Boss: ${esc(worldBoss!.bossName)} (${worldBoss!.state === 'active' ? 'LIVE!' : 'Spawning soon'})">${pixelIconHtml('crown', 'px-icon-xs')}</span>`
        : '',
      isMiniEventZone
        ? `<span class="wm-badge wm-badge-event" title="World Event: ${esc(miniEvent!.name)} (+${miniEvent!.bonusXpPct}% ${esc(miniEvent!.skill.toUpperCase())} XP)">${pixelIconHtml(getMiniEventPixelIcon(miniEvent!.skill), 'px-icon-xs')}</span>`
        : '',
      isCurrent ? `<span class="wm-badge wm-badge-you" title="You are here">YOU</span>` : '',
      partyNames.length > 0 ? `<span class="wm-badge wm-badge-party" title="Party: ${esc(partyNames.join(', '))}">P×${partyNames.length}</span>` : '',
      isSlayerZone ? `<span class="wm-badge wm-badge-slayer" title="Active Slayer Task Zone">${pixelIconHtml('npc_slayer_master', 'px-icon-xs')}</span>` : '',
      questBadge
    ]
      .filter(Boolean)
      .join('');

    return `
      <button
        type="button"
        class="worldmap-node${isSel ? ' is-selected' : ''}${isCurrent ? ' is-current' : ''}${isWorldBossZone ? ' is-wb-zone' : ''}${isMiniEventZone ? ' is-event-zone' : ''}${!isDiscovered || isQuestLocked ? ' is-undiscovered' : ''}"
        data-map-zone="${z.id}"
        data-tt-anchor="1"
        data-tt-owner="world_map"
        style="left:${z.mapX}%; top:${z.mapY}%; --zone-accent:${z.accentColor};"
        title="${esc(z.name)} — ${esc(z.levelLabel)}"
      >
        ${badges ? `<span class="worldmap-node-badges">${badges}</span>` : ''}
        <span class="worldmap-node-name">${isQuestLocked ? `${pixelIconHtml('lock', 'px-icon-xs')} ` : !isDiscovered ? '? ' : ''}${esc(z.shortName)}</span>
        <span class="worldmap-node-lvl">${esc(z.levelLabel)}</span>
      </button>`;
  }).join('');

  container.innerHTML = `
    <div class="worldmap-top-bar">
      <button type="button" class="btn-primary btn-xs" id="btn-home-teleport" ${inInstance || homeCdSec > 0 || player.zoneId === 'valenhold' ? 'disabled' : ''}>
        ${player.zoneId === 'valenhold' ? 'In Valenhold ✓' : homeCdSec > 0 ? `Home Teleport (${homeCdSec}s)` : `${pixelIconHtml('sparkle', 'px-icon-xs')} Home Teleport (Free)`}
      </button>
      ${
        returnScrolls && returnScrollQty > 0
          ? `<button type="button" class="btn-secondary btn-xs" id="btn-use-return-scroll" ${inInstance || player.zoneId === 'valenhold' ? 'disabled' : ''}>${pixelIconHtml('scroll', 'px-icon-xs')} Return Scroll (×${returnScrollQty})</button>`
          : `<span style="font-size:0.68rem; color:var(--ink-muted);">Waystones: ${discovered.size}/${WORLD_MAP_ZONES.length} • Tap a zone for Fast Travel</span>`
      }
    </div>

    <div class="worldmap-canvas" role="region" aria-label="Realm of Lutik World Map">
      <svg class="worldmap-edges-svg" aria-hidden="true">${edgesSvg}</svg>
      ${nodesHtml}
    </div>
  `;

  bindEquipTooltipScrollDismiss(container, 'world_map');

  container.querySelectorAll<HTMLButtonElement>('[data-map-zone]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const zoneId = btn.dataset.mapZone ?? 'valenhold';
      if (activeEquipTooltipOwner === 'world_map' && activeEquipTooltipKey === `worldmap:${zoneId}`) {
        dismissEquipTooltip('world_map');
      } else {
        openWorldMapZoneTooltip(zoneId, btn);
      }
    });
  });

  container.querySelector<HTMLButtonElement>('#btn-home-teleport')?.addEventListener('click', () => {
    dismissEquipTooltip('world_map');
    ctx.send({ type: 'home_teleport' });
  });

  container.querySelector<HTMLButtonElement>('#btn-use-return-scroll')?.addEventListener('click', () => {
    if (returnScrolls) {
      dismissEquipTooltip('world_map');
      ctx.send({ type: 'use_item', itemId: returnScrolls.id });
    }
  });

  if (pendingFocusWorldMapTooltip && selectedWorldMapZoneId) {
    const focusId = selectedWorldMapZoneId;
    pendingFocusWorldMapTooltip = false;
    requestAnimationFrame(() => {
      const anchor = container.querySelector<HTMLButtonElement>(`[data-map-zone="${focusId}"]`);
      if (anchor && anchor.isConnected) {
        openWorldMapZoneTooltip(focusId, anchor);
      }
    });
  } else if (activeEquipTooltipOwner === 'world_map' && selectedWorldMapZoneId) {
    const anchor = container.querySelector<HTMLButtonElement>(`[data-map-zone="${selectedWorldMapZoneId}"]`);
    if (anchor) {
      openWorldMapZoneTooltip(selectedWorldMapZoneId, anchor);
    } else {
      dismissEquipTooltip('world_map');
    }
  }
}

function renderPets(container: HTMLElement, ctx: ModalContext): void {
  const { player, petsTab } = ctx;
  const ownedPets = new Set(player.ownedPets ?? []);
  const ownedMounts = new Set(player.ownedMounts ?? []);
  const activePetId = player.activePetId ?? null;
  const activeMountId = player.activeMountId ?? null;
  const selectedMountId = player.selectedMountId ?? player.ownedMounts?.[0] ?? null;

  const tabsHtml = `
    <div class="ge-gold-strip" style="margin-bottom:6px;">
      <span>${pixelIconHtml('npc_pet_keeper', 'px-icon-sm')} <strong>Keeper Willow's Pet Sanctuary</strong> — Companions &amp; Royal Stables</span>
    </div>
    <div class="talents-tabs" role="tablist" aria-label="Pets and Mounts Tabs">
      <button type="button" role="tab" class="talents-tab-btn${petsTab === 'pets' ? ' active' : ''}" data-pets-tab="pets" id="tab-pets-list">
        Pets (${ownedPets.size}/${PET_LIST.length})
      </button>
      <button type="button" role="tab" class="talents-tab-btn${petsTab === 'mounts' ? ' active' : ''}" data-pets-tab="mounts" id="tab-mounts-list">
        Mounts (${ownedMounts.size}/${MOUNT_LIST.length})${activeMountId ? ' <span class="tab-badge tab-badge-gold">RIDING</span>' : ''}
      </button>
    </div>
  `;

  if (petsTab === 'mounts') {
    const activeMountDef = activeMountId ? MOUNT_DEFS[activeMountId] : null;
    const selMountDef = selectedMountId ? MOUNT_DEFS[selectedMountId] : null;
    const bannerMount = activeMountDef ?? selMountDef ?? MOUNT_DEFS.meadow_pony;
    const bannerOwned = Boolean(activeMountDef || selMountDef);

    const mountBannerHtml = activeMountDef
      ? `
        <div class="pet-active-banner" style="border-color:${activeMountDef.accentColor}99;">
          <div class="pet-portrait-box mount-portrait-box" style="border-color:${activeMountDef.accentColor};">
            <img src="${getMountSpriteDataUrl(activeMountDef.id)}" alt="${esc(activeMountDef.name)}" class="mount-portrait-img" draggable="false" />
          </div>
          <div style="flex:1; min-width:0;">
            <strong style="color:${activeMountDef.accentColor}; font-size:0.84rem;">★ Riding: ${esc(activeMountDef.name)} (+${Math.round(activeMountDef.speedBonus * 100)}% SPD)</strong>
            <div style="font-size:0.69rem; color:var(--ink-muted);">Ride or dismount anytime via <strong>☰ Menu → Mount</strong> or <strong>V</strong>! Combat is disabled while riding.</div>
          </div>
          <button type="button" class="btn-secondary btn-xs" id="btn-mount-dismount">Dismount</button>
        </div>`
      : bannerOwned && selMountDef
        ? `
          <div class="pet-active-banner" style="border-color:${selMountDef.accentColor}66;">
            <div class="pet-portrait-box mount-portrait-box" style="border-color:${selMountDef.accentColor};">
              <img src="${getMountSpriteDataUrl(selMountDef.id)}" alt="${esc(selMountDef.name)}" class="mount-portrait-img" draggable="false" />
            </div>
            <div style="flex:1; min-width:0;">
              <strong style="color:${selMountDef.accentColor}; font-size:0.84rem;">Ready Steed: ${esc(selMountDef.name)} (+${Math.round(selMountDef.speedBonus * 100)}% SPD)</strong>
              <div style="font-size:0.69rem; color:var(--ink-muted);">Summon anytime from <strong>☰ Menu → Mount</strong> or press <strong>V</strong>. Visit Keeper Willow here to adopt or swap steeds.</div>
            </div>
            <button type="button" class="btn-primary btn-xs" id="btn-mount-ride-selected">Mount (V)</button>
          </div>`
        : `
          <div class="pet-active-banner">
            <div class="pet-portrait-box mount-portrait-box">
              <img src="${getMountSpriteDataUrl(bannerMount.id)}" alt="Mount" class="mount-portrait-img" style="opacity:0.45;" draggable="false" />
            </div>
            <div style="flex:1; min-width:0;">
              <strong style="color:var(--gold-bright); font-size:0.84rem;">Collectible Realm Mounts</strong>
              <div style="font-size:0.69rem; color:var(--ink-muted);">Adopt a Valenhold Meadow Pony (250g) or earn rare mounts from Diaries, Slayer, Bosses &amp; Rifts! Boosts speed (+30%–50%), no attacking while mounted.</div>
            </div>
          </div>`;

    const mountCardsHtml = MOUNT_LIST.map((mount) => {
      const isOwned = ownedMounts.has(mount.id);
      const isRiding = activeMountId === mount.id;
      const isSelected = selectedMountId === mount.id;
      const r = RARITY_TABLE[mount.rarity];
      const spdPct = Math.round(mount.speedBonus * 100);

      let actionHtml = '';
      if (isRiding) {
        actionHtml = `<button type="button" class="btn-secondary btn-xs" data-mount-dismount="1">Dismount</button>`;
      } else if (isOwned) {
        actionHtml = `
          <div style="display:flex; gap:5px; flex-wrap:wrap; align-items:center;">
            <button type="button" class="btn-primary btn-xs" data-mount-ride="${mount.id}">Ride (+${spdPct}%)</button>
            ${isSelected ? '<span class="diary-claimed-tag">Default ✓</span>' : `<button type="button" class="btn-secondary btn-xs" data-mount-select="${mount.id}">Set Default</button>`}
          </div>`;
      } else if (mount.adoptCostGold) {
        actionHtml = `<button type="button" class="btn-primary btn-xs" data-mount-adopt="${mount.id}" ${player.gold < mount.adoptCostGold ? 'disabled' : ''}>Adopt (${mount.adoptCostGold}g)</button>`;
      } else {
        actionHtml = `<span style="font-size:0.64rem; color:var(--ink-muted);">${pixelIconHtml('lock', 'px-icon-xs')} ${esc(mount.sourceLabel)}</span>`;
      }

      return `
        <div class="pet-card mount-card${isRiding ? ' is-active' : ''}${isOwned ? '' : ' is-locked'}" style="border-color:${isRiding ? '#facc15' : isOwned ? `${mount.accentColor}77` : 'rgba(130, 114, 90, 0.36)'};">
          <div class="pet-portrait-box mount-portrait-box" style="width:48px; height:42px; border-color:${isOwned ? mount.accentColor : 'rgba(130,114,90,0.4)'};">
            <img src="${getMountSpriteDataUrl(mount.id)}" alt="${esc(mount.name)}" class="mount-portrait-img" draggable="false" />
          </div>
          <div class="pet-card-body">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:4px; flex-wrap:wrap;">
              <strong style="font-size:0.78rem; color:${isOwned ? mount.accentColor : 'var(--ink)'};">${esc(mount.name)}</strong>
              <div style="display:flex; gap:4px; align-items:center;">
                <span class="mount-speed-pill">+${spdPct}% SPD</span>
                <span class="item-rarity-pill" style="color:${r.color};">${r.label}</span>
              </div>
            </div>
            <div style="font-size:0.65rem; color:var(--ink-muted);">${esc(mount.tagline)}</div>
            <div style="margin-top:4px;">${actionHtml}</div>
          </div>
        </div>`;
    }).join('');

    container.innerHTML = `
      ${tabsHtml}
      ${mountBannerHtml}
      <div>
        <div class="bag-section-bar">
          <h3 class="section-heading" style="margin:0;">Royal Stable (${ownedMounts.size} / ${MOUNT_LIST.length})</h3>
          <span class="gold-pill">${player.gold}g</span>
        </div>
        <div class="pet-grid">${mountCardsHtml}</div>
      </div>
    `;

    container.querySelectorAll<HTMLButtonElement>('[data-pets-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.petsTab as PetsTabMode;
        if (next) ctx.onSetPetsTab(next);
      });
    });
    container.querySelector<HTMLButtonElement>('#btn-mount-dismount')?.addEventListener('click', () => {
      ctx.send({ type: 'mount_toggle', mountId: null });
    });
    container.querySelector<HTMLButtonElement>('#btn-mount-ride-selected')?.addEventListener('click', () => {
      ctx.send({ type: 'mount_toggle' });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-mount-dismount]').forEach((btn) => {
      btn.addEventListener('click', () => ctx.send({ type: 'mount_toggle', mountId: null }));
    });
    container.querySelectorAll<HTMLButtonElement>('[data-mount-ride]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mid = btn.dataset.mountRide as MountId | undefined;
        if (mid) ctx.send({ type: 'mount_toggle', mountId: mid });
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-mount-select]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mid = btn.dataset.mountSelect as MountId | undefined;
        if (mid) ctx.send({ type: 'mount_select', mountId: mid });
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-mount-adopt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mid = btn.dataset.mountAdopt as MountId | undefined;
        if (mid) ctx.send({ type: 'mount_adopt', mountId: mid });
      });
    });
    return;
  }

  const activeDef = activePetId ? PET_DEFS[activePetId] : null;
  const autoLoot = player.petAutoLoot !== false;
  const feedThreshold = player.petAutoFeedThreshold ?? 35;
  const [qSlotTplId] = getQuickConsumableSlots(player);
  const qSlotName = ITEM_TEMPLATES[qSlotTplId]?.name ?? qSlotTplId;

  const activeBannerHtml = activeDef
    ? `
      <div class="pet-active-banner" style="border-color:${activeDef.accentColor}88;">
        <div class="pet-portrait-box" style="border-color:${activeDef.accentColor};">
          <img src="${getPetSpriteDataUrl(activeDef.id)}" alt="${esc(activeDef.name)}" class="pet-portrait-img" draggable="false" />
        </div>
        <div style="flex:1; min-width:0;">
          <strong style="color:${activeDef.accentColor}; font-size:0.86rem;">★ Active Companion: ${esc(activeDef.name)}</strong>
          <div style="font-size:0.7rem; color:var(--ink-muted);">${esc(activeDef.tagline)}</div>
        </div>
        <button type="button" class="btn-secondary btn-xs" id="btn-pet-dismiss">Dismiss</button>
      </div>`
    : `
      <div class="pet-active-banner">
        <div class="pet-portrait-box">
          <img src="${getPetSpriteDataUrl('valen_pup')}" alt="Pet" class="pet-portrait-img" style="opacity:0.45;" draggable="false" />
        </div>
        <div style="flex:1; min-width:0;">
          <strong style="color:var(--gold-bright); font-size:0.84rem;">No Active Follower Pet</strong>
          <div style="font-size:0.7rem; color:var(--ink-muted);">Adopt Valen Pup (120g) or hunt rare trophy pets for Auto-Loot &amp; Auto-Feed!</div>
        </div>
      </div>`;

  const feedBtns = PET_FEED_THRESHOLDS.map(
    (pct) =>
      `<button type="button" class="settings-preset-btn${feedThreshold === pct ? ' active' : ''}" data-pet-feed="${pct}">${pct === 0 ? 'Off' : `≤ ${pct}% HP`}</button>`
  ).join('');

  const cardsHtml = PET_LIST.map((pet) => {
    const isOwned = ownedPets.has(pet.id);
    const isActive = activePetId === pet.id;
    const r = RARITY_TABLE[pet.rarity];
    let actionHtml = '';
    if (isActive) {
      actionHtml = `<span class="diary-claimed-tag">Following ✓</span>`;
    } else if (isOwned) {
      actionHtml = `<button type="button" class="btn-primary btn-xs" data-pet-summon="${pet.id}">Summon</button>`;
    } else if (pet.adoptCostGold) {
      actionHtml = `<button type="button" class="btn-primary btn-xs" data-pet-adopt="${pet.id}" ${player.gold < pet.adoptCostGold ? 'disabled' : ''}>Adopt (${pet.adoptCostGold}g)</button>`;
    } else {
      actionHtml = `<span style="font-size:0.64rem; color:var(--ink-muted);">${pixelIconHtml('lock', 'px-icon-xs')} ${esc(pet.sourceLabel)}</span>`;
    }

    return `
      <div class="pet-card${isActive ? ' is-active' : ''}${isOwned ? '' : ' is-locked'}" style="border-color:${isActive ? '#facc15' : isOwned ? `${pet.accentColor}77` : 'rgba(130, 114, 90, 0.36)'};">
        <div class="pet-portrait-box" style="width:42px; height:42px; border-color:${isOwned ? pet.accentColor : 'rgba(130,114,90,0.4)'};">
          <img src="${getPetSpriteDataUrl(pet.id)}" alt="${esc(pet.name)}" class="pet-portrait-img" style="width:32px; height:32px;" draggable="false" />
        </div>
        <div class="pet-card-body">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:4px;">
            <strong style="font-size:0.78rem; color:${isOwned ? pet.accentColor : 'var(--ink)'};">${esc(pet.name)}</strong>
            <span class="item-rarity-pill" style="color:${r.color};">${r.label}</span>
          </div>
          <div style="font-size:0.65rem; color:var(--ink-muted);">${esc(pet.tagline)}</div>
          <div style="margin-top:4px;">${actionHtml}</div>
        </div>
      </div>`;
  }).join('');

  container.innerHTML = `
    ${tabsHtml}
    ${activeBannerHtml}

    <div class="pet-perks-card">
      <div class="settings-toggle-row" style="padding:0; border:none;">
        <div class="settings-toggle-info">
          <strong>Companion Auto-Loot</strong>
          <span class="settings-toggle-desc">Summoned pet automatically sweeps nearby coins &amp; loot within 3.2 tiles.</span>
        </div>
        <label class="settings-switch" aria-label="Toggle Pet Auto-Loot">
          <input id="toggle-pet-autoloot" type="checkbox" ${autoLoot ? 'checked' : ''} />
          <span class="settings-switch-slider"></span>
        </label>
      </div>
      <div class="pet-threshold-row">
        <div class="settings-toggle-info">
          <strong>Auto-Feed (Q Slot: ${esc(qSlotName)})</strong>
          <span class="settings-toggle-desc">Automatically feeds your Q-slot healing potion/food below HP%.</span>
        </div>
        <div class="settings-size-presets" style="margin:0;">${feedBtns}</div>
      </div>
    </div>

    <div>
      <div class="bag-section-bar">
        <h3 class="section-heading" style="margin:0;">Follower Menagerie (${ownedPets.size} / ${PET_LIST.length})</h3>
        <span class="gold-pill">${player.gold}g</span>
      </div>
      <div class="pet-grid">${cardsHtml}</div>
    </div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-pets-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.petsTab as PetsTabMode;
      if (next) ctx.onSetPetsTab(next);
    });
  });
  container.querySelector<HTMLButtonElement>('#btn-pet-dismiss')?.addEventListener('click', () => {
    ctx.send({ type: 'pet_set_active', petId: null });
  });
  container.querySelector<HTMLInputElement>('#toggle-pet-autoloot')?.addEventListener('change', (ev) => {
    ctx.send({ type: 'pet_set_settings', autoLoot: (ev.currentTarget as HTMLInputElement).checked });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-pet-feed]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.send({ type: 'pet_set_settings', autoFeedThreshold: Number(btn.dataset.petFeed) });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-pet-adopt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pid = btn.dataset.petAdopt as PetId | undefined;
      if (pid) ctx.send({ type: 'pet_adopt', petId: pid });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-pet-summon]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pid = btn.dataset.petSummon as PetId | undefined;
      if (pid) ctx.send({ type: 'pet_set_active', petId: pid });
    });
  });
}


