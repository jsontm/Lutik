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
  getConsumableQuickSlotRole,
  getCookingBurnChance,
  getDefaultScrollSlots,
  FORGE_IMBUE_GOLD_COST,
  FORGE_REFORGE_GOLD_COST,
  getEffectiveItemStats,
  getEquipmentSalvageYield,
  getEquippedBasicAttack,
  getEquippedTitleDef,
  getEquippedTool,
  getFirstJobSpellsForClass,
  getSharedVaultTransferFee,
  MAX_SHARED_BANK_SIZE,
  RUNE_IMBUE_DEFS,
  SHARED_VAULT_TRANSFER_FEE_BY_RARITY,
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
  LAIR_PARENT_ZONE,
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
  orderBagItemsWithQuickSlotsFirst,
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
  RESOURCE_POUCH_KINDS,
  RESOURCE_POUCH_META,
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
  THIRD_JOB_UNLOCK_LEVEL,
  TOOL_SKILL_MAP,
  TRIAL_MODIFIER_LIST,
  TRIAL_MOUNT_UNLOCK_WAVE,
  TRIAL_SKIN_UNLOCK_WAVE,
  WAYSTONE_WILD_TRAVEL_COST_GOLD,
  WOODCUTTING_TREE_TIERS,
  getParentOverworldZone,
  getRegionForZoneId,
  WORLD_MAP_EDGES,
  WORLD_MAP_ZONE_MAP,
  WORLD_MAP_ZONES,
  ZONE_DIARIES,
  ZONE_METADATA,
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
  type ResourcePouchKind,
  type NpcDialoguePayload,
  type NpcState,
  type PartyState,
  type PendingGuildInvite,
  type PendingPartyInvite,
  type PendingTradeInvite,
  type PetId,
  type PlayerInspectSnapshot,
  type PlayerMailEntry,
  type PlayerState,
  type PublicPlayer,
  type QuestCompleteEvent,
  type QuestStatus,
  type RaidLobbyState,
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
import {
  CHARACTER_SPRITE_BODY_SIZE,
  CHARACTER_SPRITE_PAD,
  equipmentMapToAppearance,
  getFullCharacterSprite,
  type CharacterPose
} from '../characterSprites';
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
import type { SfxStingId } from '../sfxStingManifest';


export function getMiniEventPixelIcon(skill: string): PixelIconKey {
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

export function getGuildEmblemPixelIcon(emblemId: string): PixelIconKey {
  switch (emblemId) {
    case 'sword':
      return 'sword_cross';
    case 'flame':
      return 'flame';
    case 'crown':
      return 'crown';
    case 'star':
      return 'star';
    case 'leaf':
      return 'leaf';
    case 'shield':
    default:
      return 'shield';
  }
}

export function getGuildGlyphPixelIcon(symbol: string): PixelIconKey {
  if (symbol.includes('⚔')) return 'sword_cross';
  if (symbol.includes('💀') || symbol.includes('☠')) return 'biome_skull';
  if (symbol.includes('⛏')) return 'node_pickaxe';
  if (symbol.includes('🌲')) return 'node_axe';
  if (symbol.includes('📜')) return 'scroll';
  if (symbol.includes('🪙') || symbol.includes('💰')) return 'coin';
  if (symbol.includes('🏦')) return 'npc_banker';
  if (symbol.includes('🧭')) return 'compass';
  if (symbol.includes('🍀')) return 'clover';
  if (symbol.includes('🛡')) return 'shield';
  if (symbol.includes('⚒')) return 'hammer';
  if (symbol.includes('🔥')) return 'flame';
  if (symbol.includes('🍃')) return 'leaf';
  if (symbol.includes('🚩') || symbol.includes('⚑')) return 'flag';
  return 'star';
}

export function replaceEmojisWithPixelIcons(escapedHtml: string): string {
  return escapedHtml
    .replace(/👑/g, pixelIconHtml('crown', 'px-icon-xs'))
    .replace(/🔥/g, pixelIconHtml('flame', 'px-icon-xs'))
    .replace(/🚩/g, pixelIconHtml('flag', 'px-icon-xs'))
    .replace(/🏆/g, pixelIconHtml('trophy', 'px-icon-xs'))
    .replace(/🛡\uFE0F?/g, pixelIconHtml('shield', 'px-icon-xs'))
    .replace(/⚔\uFE0F?/g, pixelIconHtml('sword_cross', 'px-icon-xs'))
    .replace(/🪙|💰/g, pixelIconHtml('coin', 'px-icon-xs'))
    .replace(/⚒\uFE0F?|🔨/g, pixelIconHtml('hammer', 'px-icon-xs'))
    .replace(/🍀/g, pixelIconHtml('clover', 'px-icon-xs'))
    .replace(/🧭/g, pixelIconHtml('compass', 'px-icon-xs'))
    .replace(/🍃/g, pixelIconHtml('leaf', 'px-icon-xs'))
    .replace(/📜/g, pixelIconHtml('scroll', 'px-icon-xs'))
    .replace(/💀|☠\uFE0F?/g, pixelIconHtml('biome_skull', 'px-icon-xs'))
    .replace(/✨/g, pixelIconHtml('sparkle', 'px-icon-xs'))
    .replace(/⭐|🌟/g, pixelIconHtml('star', 'px-icon-xs'))
    .replace(/🐾|🐶/g, pixelIconHtml('paw', 'px-icon-xs'))
    .replace(/🔔/g, pixelIconHtml('bell', 'px-icon-xs'))
    .replace(/⛏\uFE0F?|☄\uFE0F?/g, pixelIconHtml('node_pickaxe', 'px-icon-xs'))
    .replace(/🐟/g, pixelIconHtml('node_fish', 'px-icon-xs'))
    .replace(/🌿/g, pixelIconHtml('node_herb', 'px-icon-xs'))
    .replace(/🪵|🌲/g, pixelIconHtml('node_axe', 'px-icon-xs'))
    .replace(/💎|🔮/g, pixelIconHtml('node_rune', 'px-icon-xs'))
    .replace(/📦/g, pixelIconHtml('crate', 'px-icon-xs'))
    .replace(/🏦/g, pixelIconHtml('npc_banker', 'px-icon-xs'));
}

export type ModalId =
  | 'character'
  | 'inventory'
  | 'bank'
  | 'market'
  | 'talents'
  | 'jobs'
  | 'quests'
  | 'quest_board'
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
  | 'fletching'
  | 'crafting'
  | 'herblore'
  | 'runecrafting'
  | 'farming'
  | 'ranching'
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

export type QuestFilterMode = 'all' | 'main' | 'side' | QuestStatus;
export type AbilitiesTabMode = 'bars' | 'tree';
export type SkillsTabMode = 'skills' | 'collection' | 'diaries' | 'hiscores';
export type PetsTabMode = 'pets' | 'mounts';
export type BankFilterMode = 'all' | 'equipment' | 'material' | 'consumable' | 'scroll';
export type BankVaultTabMode = 'personal' | 'shared';
export type MarketTabMode = 'browse' | 'buy_orders' | 'sell' | 'mailbox' | 'recent';


// Grand Exchange client-side tab/filter/form state

// Compact tap-to-inspect selection & anchored tooltip state across all menus

// Flow A side-by-side Bank + Bag multi-select state
export const selectedBagDepositIds = new Set<string>();
export const selectedVaultWithdrawIds = new Set<string>();

export function clearBankMultiSelection(): void {
  selectedBagDepositIds.clear();
  selectedVaultWithdrawIds.clear();
  dismissEquipTooltip('bank');
  dismissEquipTooltip('inventory');
}

export const SHORT_SLOT_TAGS: Record<EquipSlot, string> = {
  weapon: 'WPN',
  offhand: 'OFF',
  ammo: 'AMM',
  helm: 'HLM',
  eyewear: 'EYE',
  armor: 'ARM',
  gloves: 'GLV',
  boots: 'BTS',
  cape: 'CPE',
  amulet: 'AML',
  ring: 'RNG'
};

export interface CombatLogEntry {
  id: string;
  category: 'outgoing' | 'incoming' | 'loot' | 'xp';
  text: string;
  color: string;
  timestamp: number;
}

export type KeybindActionId =
  | 'world_map'
  | 'skills'
  | 'abilities'
  | 'pets'
  | 'inventory'
  | 'character'
  | 'quests'
  | 'talents'
  | 'menu'
  | 'mount'
  | 'target'
  | 'loot'
  | 'interact_node'
  | 'interact_npc';

export const DEFAULT_KEYBINDS: Record<KeybindActionId, string> = {
  world_map: 'm',
  skills: 'k',
  abilities: 'b',
  pets: 'p',
  inventory: 'i',
  character: 'c',
  quests: 'j',
  talents: 'n',
  menu: 'u',
  mount: 'v',
  target: 'r',
  loot: 'f',
  interact_node: 'g',
  interact_npc: 't'
};

export const KEYBIND_LABELS: Array<{ id: KeybindActionId; label: string }> = [
  { id: 'world_map', label: 'World Map' },
  { id: 'skills', label: 'Skills & Guides' },
  { id: 'abilities', label: 'Abilities & Tree' },
  { id: 'pets', label: 'Pets & Mounts' },
  { id: 'inventory', label: 'Backpack' },
  { id: 'character', label: 'Character & Gear' },
  { id: 'quests', label: 'Quests & Bounties' },
  { id: 'talents', label: 'Core Stats' },
  { id: 'menu', label: 'Menu Dock' },
  { id: 'mount', label: 'Mount / Dismount' },
  { id: 'target', label: 'Cycle Target' },
  { id: 'loot', label: 'Pickup Loot' },
  { id: 'interact_node', label: 'Gather / Skill Node' },
  { id: 'interact_npc', label: 'Talk to NPC' }
];

export interface ModalContext {
  player: PlayerState;
  compactPhone: boolean;
  parties: PartyState[];
  raidLobbies: RaidLobbyState[];
  activeRaidLobby: RaidLobbyState | null;
  raidWeekKey: string;
  raidNextResetMs: number;
  guild: GuildState | null;
  guildDirectory: GuildSummary[];
  pendingPartyInvites: PendingPartyInvite[];
  pendingGuildInvites: PendingGuildInvite[];
  friends: FriendStatusEntry[];
  playerMail: PlayerMailEntry[];
  pendingTradeInvites: PendingTradeInvite[];
  activeTrade: TradeSessionState | null;
  inspectedPlayer: PlayerInspectSnapshot | null;
  market: MarketSnapshot | null;
  hiscores: HiscoresSnapshot | null;
  hiscoresCategory: HiscoreCategory;
  worldBoss: WorldBossStatus | null;
  miniEvent: MiniWorldEventStatus | null;
  maxLiveEra?: number;
  chatPrefillText: string;
  nearbyPlayers: PublicPlayer[];
  serverNow: number;
  chatLog: ChatMessage[];
  combatLog: CombatLogEntry[];
  keybinds: Record<KeybindActionId, string>;
  selectedForgeItemId: string | null;
  selectedActionBarIdx: number;
  selectedActionSlotIdx: number;
  selectedQuestId: string | null;
  questsTab: 'quests' | 'bounties';
  questFilter: QuestFilterMode;
  questSearch: string;
  abilitiesTab: AbilitiesTabMode;
  activeJobInstructor: NpcState | null;
  activeQuestBoardNpc: NpcState | null;
  skillsTab: SkillsTabMode;
  petsTab: PetsTabMode;
  bankFilter: BankFilterMode;
  bankVaultTab: BankVaultTabMode;
  isBankOpen: boolean;
  activeDialogue: NpcDialoguePayload | null;
  questCompleteEvent: QuestCompleteEvent | null;
  useSafeCharm: boolean;
  lastUpgradeResult: UpgradeResult | null;
  lastScrollResult: ScrollResult | null;
  cookingCampfireName: string;
  cookingStationTier: 1 | 2 | 3 | 4;
  smithingAnvilName: string;
  smithingStationRole: 'smelter' | 'anvil' | 'foundry';
  smithingStationTier: 1 | 2 | 3;
  smithingStationNodeId: string;
  herbloreCauldronName: string;
  runecraftingAltarName: string;
  fletchingBenchName: string;
  craftingBenchName: string;
  farmingPlotId: string;
  farmingPlotName: string;
  ranchPenId: string;
  ranchPenName: string;
  showMinimap: boolean;
  minimapScale: number;
  soundEnabled: boolean;
  sfxVolume: number;
  musicEnabled: boolean;
  musicVolume: number;
  currentTrackTitle: string;
  currentTrackVibe: string;
  musicCatalog?: Array<{ id: string; title: string; vibe: string }>;
  previewTrackId?: string | null;
  musicQualityMode?: 'studio' | 'synth';
  musicRenderSource?: 'studio' | 'synth';
  dynamicCombatMusic?: boolean;
  combatPreviewActive?: boolean;
  zoomLabel: string;
  hudLayoutPref: 'auto' | 'compact' | 'desktop';
  showWeather: boolean;
  showThirdJobAura: boolean;
  showProximitySigns: boolean;
  dayNightCycle: boolean;
  reducedScreenShake: boolean;
  damageTextScale: 'compact' | 'normal' | 'large';
  uiFontScale: 1 | 1.15 | 1.3;
  colorblindMode: boolean;
  leftHandedHud: boolean;
  showCombatMeter: boolean;
  tapGroundToWalk: boolean;
  actionBarNames: string[];
  characterSubTab: 'gear' | 'belt' | 'style';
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
  onSetCharacterSubTab: (tab: 'gear' | 'belt' | 'style') => void;
  onSelectHiscoresCategory: (category: HiscoreCategory) => void;
  onSetPetsTab: (tab: PetsTabMode) => void;
  onSetBankFilter: (filter: BankFilterMode) => void;
  onSetBankVaultTab: (tab: BankVaultTabMode) => void;
  onQuestDialogueAction: (
    npcId: string,
    action: 'accept_quest' | 'advance_quest' | 'open_service' | 'tutorial_complete' | 'tutorial_skip' | 'close',
    questId?: string,
    riddleOptionId?: string
  ) => void;
  onToggleSafeCharm: (checked: boolean) => void;
  onToggleMinimap: (enabled: boolean) => void;
  onToggleWeather: (enabled: boolean) => void;
  onToggleThirdJobAura: (enabled: boolean) => void;
  onToggleProximitySigns: (enabled: boolean) => void;
  onToggleDayNightCycle: (enabled: boolean) => void;
  onToggleReducedShake: (enabled: boolean) => void;
  onChangeDamageTextScale: (scale: 'compact' | 'normal' | 'large') => void;
  onChangeUiFontScale: (scale: 1 | 1.15 | 1.3) => void;
  onToggleColorblindMode: (enabled: boolean) => void;
  onToggleLeftHandedHud: (enabled: boolean) => void;
  onToggleCombatMeter: (enabled: boolean) => void;
  onToggleTapGroundToWalk: (enabled: boolean) => void;
  onChangeMinimapScale: (scale: number) => void;
  onToggleSound: (enabled: boolean) => void;
  onChangeSfxVolume: (volume: number) => void;
  onToggleMusic: (enabled: boolean) => void;
  onChangeMusicVolume: (volume: number) => void;
  onPreviewMusicTrack?: (trackId: string | null) => void;
  onChangeMusicQuality?: (mode: 'studio' | 'synth') => void;
  onToggleDynamicCombatMusic?: (enabled: boolean) => void;
  onToggleCombatPreview?: (active: boolean) => void;
  onPreviewSfxFanfare?: (stingId: SfxStingId) => void;
  onCycleZoom: () => void;
  onChangeHudLayout: (pref: 'auto' | 'compact' | 'desktop') => void;
  onStartWhisper: (targetName: string) => void;
  onClearChatPrefill: () => void;
  onClearCombatLog: () => void;
  onChangeKeybind: (action: KeybindActionId, key: string) => void;
  onResetKeybinds: () => void;
  activeWaypointZoneId: string | null;
  onSetWaypoint?: (zoneId: string | null) => void;
  onOpenModal?: (modal: ModalId) => void;
  isOnlineAccount?: boolean;
  accountEmail?: string;
  onDeleteAccount?: () => Promise<void>;
  onOpenLegalDoc?: (doc: 'privacy' | 'terms' | 'support') => void;
  onOpenReportModal?: (targetName: string, chatSnippet?: string) => void;
  onBlockPlayer?: (targetName: string) => void;
  onClose: () => void;
}

export function esc(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function formatStats(stats: StatBlock): string {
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

export const SLOT_LABELS: Record<EquipSlot, string> = {
  helm: 'Helm',
  eyewear: 'Eyewear',
  armor: 'Armor',
  gloves: 'Gloves',
  boots: 'Boots',
  weapon: 'Weapon',
  offhand: 'Offhand',
  ammo: 'Ammo',
  cape: 'Cape',
  amulet: 'Amulet',
  ring: 'Ring'
};

export const SLOT_PLACEHOLDER_ICONS: Record<EquipSlot, string> = {
  helm: 'iron_coif',
  eyewear: 'cracked_astrolabe_spectacles',
  armor: 'squire_hauberk',
  gloves: 'leather_bracers',
  boots: 'strider_boots',
  weapon: 'iron_runeblade',
  offhand: 'oak_buckler',
  ammo: 'bronze_arrow',
  cape: 'traveler_cloak',
  amulet: 'bronze_talisman',
  ring: 'signet_of_lutik'
};

export const LEFT_EQUIP_SLOTS: EquipSlot[] = ['helm', 'eyewear', 'armor', 'gloves', 'boots'];
export const RIGHT_EQUIP_SLOTS: EquipSlot[] = ['weapon', 'offhand', 'ammo', 'cape', 'amulet', 'ring'];

export function renderEquipCompareHtml(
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

export function renderBagSortToolbarHtml(player: PlayerState, extraRightBtnHtml = ''): string {
  return `
    <div class="bag-sell-btns">
      <button type="button" id="btn-sort-bag" class="btn-secondary btn-xs sort-bag-btn" ${player.inventory.length <= 1 ? 'disabled' : ''} title="Sort Bag by category & class and compact stacks">⇅ Sort</button>
      ${extraRightBtnHtml}
    </div>`;
}

export function bindBagSortButton(container: HTMLElement, ctx: ModalContext): void {
  container.querySelector<HTMLButtonElement>('#btn-sort-bag')?.addEventListener('click', () => {
    ctx.send({ type: 'sort_inventory' });
  });
}

export function renderSellJunkBtnHtml(player: PlayerState, compact = false, extraRightBtnHtml = ''): string {
  const summary = getJunkSellSummary(player);
  const allSummary = getBagSellAllSummary(player);
  const isConfirmingAll = allSummary.count > 0 && Date.now() < sellAllBagConfirmUntil;
  const junkLabel = compact
    ? `Junk (${summary.totalGold}g)`
    : summary.count > 0
      ? `Sell Junk (${summary.count} • ${summary.totalGold}g)`
      : 'No Junk';
  const allLabel = isConfirmingAll
    ? `Confirm? (${allSummary.totalGold}g)`
    : compact
      ? 'Sell All'
      : allSummary.count > 0
        ? `Sell All (${allSummary.count} • ${allSummary.totalGold}g)`
        : 'Sell All';
  const showJunkBtn = !compact || summary.count > 0;
  return `
    <div class="bag-sell-btns">
      ${
        showJunkBtn
          ? `<button type="button" id="btn-sell-all-junk" class="btn-secondary btn-xs sell-junk-btn${summary.count > 0 ? ' has-junk' : ''}" ${summary.count === 0 ? 'disabled' : ''} title="Sells unlocked Common (+0, un-scrolled) gear only. Never touches Rare+, upgraded, or locked items.">${junkLabel}</button>`
          : ''
      }
      <button type="button" id="btn-sell-all-bag" class="btn-secondary btn-xs sell-all-bag-btn${allSummary.count > 0 ? ' has-items' : ''}${isConfirmingAll ? ' is-confirming' : ''}" ${allSummary.count === 0 ? 'disabled' : ''} title="Sells ALL unlocked items in your Bag to this shopkeeper (gear, materials, potions, tools). Locked items are always kept safe.">${allLabel}</button>
      ${extraRightBtnHtml}
    </div>`;
}

export function renderSellAllSafetyBannerHtml(player: PlayerState): string {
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

export function bindBagSellButtons(container: HTMLElement, ctx: ModalContext, rerender: () => void): void {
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

export function getItemClassBadgeMeta(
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

export function renderItemClassBadge(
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
        ? `<span class="item-req-pill is-job is-job-${reqJobTier} is-mini${jobStateCls}" title="${reqJobTier === 3 ? '3rd Job required' : reqJobTier === 2 ? '2nd Job required' : '1st Job required'}">${reqJobTier === 3 ? '3rd' : reqJobTier === 2 ? '2nd' : '1st'}</span>`
        : '';
    const miniLvl = `<span class="item-req-pill is-lvl is-mini${levelStateCls}" title="Character Level ${minLevel} required">Lv.${minLevel}</span>`;
    return `${classPill}${miniJob}${miniLvl}`;
  }

  const jobLabel =
    reqJobTier === 3 ? '3rd Job' : reqJobTier === 2 ? '2nd Job' : reqJobTier === 1 ? '1st Job' : 'Beginner+';
  const jobTitle =
    reqJobTier === 3
      ? `Requires 3rd Job Awakening (Lv.${THIRD_JOB_UNLOCK_LEVEL}+)`
      : reqJobTier === 2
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

export function renderItemClassCornerPip(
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

export function renderItemIconTile(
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

export function drawPaperDoll(canvas: HTMLCanvasElement, player: PlayerState): void {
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
  const sprite = getFullCharacterSprite(player.classId, paperDollState.pose, equipped, player.cosmetics);
  const drawSize = Math.round(w * 0.78);
  const padPx = Math.round(drawSize * (CHARACTER_SPRITE_PAD / CHARACTER_SPRITE_BODY_SIZE));
  const fullDrawSize = drawSize + padPx * 2;
  const dx = Math.round((w - drawSize) / 2);
  const dy = Math.round(h * 0.86 - drawSize + 4);

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (paperDollState.flip) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(sprite, dx - padPx, dy - padPx, fullDrawSize, fullDrawSize);
  ctx.restore();
}

export const paperDollState: { pose: CharacterPose; flip: boolean } = {
  pose: 'idle',
  flip: false
};

export function getPaperDollPoseCycle(classId: ClassId): CharacterPose[] {
  if (classId === 'ranger') {
    return ['idle', 'bow_draw', 'bow_release', 'focus_stance'];
  }
  if (classId === 'wizard') {
    return ['idle', 'mage_cast_l', 'mage_cast_r', 'mage_burst_cast', 'mage_channel'];
  }
  return ['idle', 'slash_fore', 'slash_back', 'poke_thrust', 'bonk_slam', 'circle_plunge'];
}

export function getPaperDollPoseLabel(pose: CharacterPose): string {
  switch (pose) {
    case 'slash_fore':
      return 'Forehand';
    case 'slash_back':
      return 'Backhand';
    case 'poke_thrust':
      return 'Poke';
    case 'bonk_slam':
      return 'Bonk';
    case 'circle_plunge':
      return 'Circle';
    case 'bow_draw':
      return 'Draw';
    case 'bow_release':
      return 'Release';
    case 'focus_stance':
      return 'Focus';
    case 'mage_gather':
      return 'Gather';
    case 'mage_cast_l':
      return 'Cast';
    case 'mage_cast_r':
      return 'Weave';
    case 'mage_burst_cast':
      return 'Burst';
    case 'mage_channel':
      return 'Channel';
    case 'attack':
      return 'Attack';
    default:
      return 'Idle';
  }
}

export const modalUiState = {
  activeEquipTooltipOwner: null as ModalId | null,
  activeEquipTooltipKey: null as string | null,
  inspectedEquipSlot: null as EquipSlot | null,
  inspectedTargetEquipSlot: null as EquipSlot | null,
  inspectedBagItemId: null as string | null,
  inspectedPouchItemKey: null as string | null,
  inspectedQuestPouchId: null as string | null,
  inspectedShopOfferId: null as string | null,
  inspectedShopSellItemId: null as string | null,
  inspectedShopSellPouchKey: null as string | null,
  shopSellSubTab: 'bag' as 'bag' | 'pouches',
  inspectedSkillKey: null as SkillGuideKey | null,
  inspectedSkillGuideCategory: 'all' as string,
  inspectedSpellEntryId: null as string | null,
  selectingMainAttackSlot: false as boolean,
  confirmDeleteBarIdx: null as number | null,
  inspectedForgeScrollId: null as string | null,
  inspectedTreeNodeId: null as string | null,
  showHigherEraQuests: false as boolean,
  townBoardTab: 'local' as 'local' | 'daily',
  townBoardRegionFilter: 'all' as string,
  townBoardLastId: null as string | null,
  confirmSkipStarfall: false as boolean,
  gearLadderExpanded: false as boolean,
  gearBrowserTab: 'sets' as 'sets' | 'bands',
  gearSetsFilter: 'all' as 'all' | 'combat' | 'skilling' | 'monsters' | 'boss_pq' | 'crafting',
  selectedBestiaryId: null as string | null,
  selectedWorldMapZoneId: null as string | null,
  selectedWorldMapRegionId: null as string | null,
  pendingFocusWorldMapTooltip: false,
  worldMapLayer: null as 'continent' | 'region' | 'zone' | null,
  worldMapRegionId: null as string | null,
  worldMapZoneViewId: null as string | null,
  locatedFriendName: null as string | null,
  worldMapSearchOpen: false as boolean,
  worldMapSearchQuery: '' as string,
  worldMapSubAreaHighlight: null as { zoneId: string; x: number; y: number; name: string } | null,
  worldMapZoom: 1 as number,
  worldMapFocusX: 0.5 as number,
  worldMapFocusY: 0.5 as number,
  worldMapLegendCollapsed: null as boolean | null,
  worldMapScrollLeft: 0 as number,
  worldMapScrollTop: 0 as number,
  worldMapInteracting: false as boolean,
  worldMapLastTransitionAt: 0 as number,
  selectedSellItemId: null as string | null,
  selectedSellPrice: '',
  selectedSellQty: 1,
  marketTab: 'browse' as MarketTabMode,
  marketCategoryFilter: 'all' as MarketCategory | 'all',
  marketSearchQuery: '',
  marketBuyOrderTemplateId: 'iron_bar' as string,
  marketBuyOrderQty: 1,
  marketBuyOrderPrice: '50',
  marketBuyOrderSearch: '',
  guildTab: 'overview' as 'overview' | 'vault' | 'bounties',
  friendsTab: 'friends' as 'friends' | 'mail' | 'blocked',
  mailComposeTo: '',
  duelRuleNoPotions: false,
  duelRuleEqualized: false,
  duelRuleWager: '',
  bankSearchQuery: '',
  bagSubTab: 'backpack' as 'backpack' | 'pouches' | 'quest',
  activePouchDrawer: 'auto' as ResourcePouchKind | null | 'auto',
  bagSearchOpen: false as boolean,
  bagSearchQuery: '',
  questSearchOpen: false as boolean,
  bagRarityFilter: 'all' as 'all' | 'uncommon' | 'rare' | 'epic',
  chatModalTab: 'chat' as 'chat' | 'combat',
  combatLogFilter: 'all' as 'all' | 'outgoing' | 'incoming' | 'loot' | 'xp',
  capturingKeybindAction: null as KeybindActionId | null,
  codexTab: 'bestiary' as 'bestiary' | 'rates',
  guildCreateEmblem: 'shield' as GuildEmblem,
  guildCreateColor: GUILD_COLORS[0].hex as string,
  collectionSearch: '',
  collectionFilter: 'all' as 'all' | 'found' | 'missing',
  inspectedCollectionEntryId: null as string | null,
  bestiarySearch: '',
  bestiaryZoneFilter: 'all' as string,
  craftingOnlyCraftable: false,
  smithingTierTab: 'bronze' as
    | 'smelt'
    | 'bronze'
    | 'iron'
    | 'mithril'
    | 'starlight'
    | 'magma'
    | 'obsidian'
    | 'upgrades',
  smithingSlotFilter: 'all' as 'all' | 'weapon' | 'armor' | 'tool',
  smithingMyClassOnly: false,
  smithingSelectedRecipeId: null as string | null,
  smithingAutoFocusPending: true,
  cookingSelectedRecipeId: null as string | null,
  cookingAutoFocusPending: true,
  herbloreCategoryFilter: 'all' as 'all' | 'combat' | 'skilling' | 'recovery',
  herbloreSelectedRecipeId: null as string | null,
  herbloreAutoFocusPending: true,
  runecraftingCategoryFilter: 'all' as 'all' | 'spell_runes' | 'staves' | 'wards',
  runecraftingSelectedRecipeId: null as string | null,
  runecraftingAutoFocusPending: true,
  fletchingCategoryFilter: 'all' as 'all' | 'arrows' | 'bows' | 'quivers' | 'staves' | 'gear',
  fletchingSelectedRecipeId: null as string | null,
  fletchingAutoFocusPending: true,
  craftingCategoryFilter: 'all' as 'all' | 'gems' | 'jewelry' | 'leather' | 'robes',
  craftingSelectedRecipeId: null as string | null,
  craftingAutoFocusPending: true,
  marketSort: 'newest' as 'newest' | 'price_asc' | 'price_desc',
  marketClassOnly: false,
  inspectedMarketListingId: null as string | null,
  selectedSellUnitPrice: 0,
  inspectedLoadoutSlot: null as number | null,
  renamingLoadoutSlot: null as number | null
};

export function getItemScrollBadge(item: ItemInstance): string {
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

export function renderLegendaryAspectCallout(item: ItemInstance, compact = false): string {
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

export function renderEquipSlotCard(player: PlayerState, slot: EquipSlot): string {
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
      ${renderItemIconTile(item.templateId, item.rarity, { upgradeLevel: item.upgradeLevel, quantity: item.quantity, compact: true, viewerClassId: player.classId })}
      <div class="equip-slot-body">
        <div class="equip-slot-head">
          <span class="item-name" style="color: ${r.color}">${esc(item.name)}${item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}${item.quantity > 1 ? ` ×${item.quantity}` : ''}</span>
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
let equipTooltipGlobalBound = false;

export function isEquipTooltipOpen(): boolean {
  return Boolean(activeEquipTooltipEl && activeEquipTooltipEl.isConnected);
}

export function dismissEquipTooltip(owner?: ModalId): void {
  if (owner && modalUiState.activeEquipTooltipOwner && modalUiState.activeEquipTooltipOwner !== owner) {
    return;
  }
  const clearedOwner = owner ?? modalUiState.activeEquipTooltipOwner;
  if (activeEquipTooltipEl) {
    activeEquipTooltipEl.remove();
    activeEquipTooltipEl = null;
  }
  if (!owner || owner === 'character') {
    modalUiState.inspectedEquipSlot = null;
    modalUiState.inspectedLoadoutSlot = null;
  }
  if (!owner || owner === 'inspect') modalUiState.inspectedTargetEquipSlot = null;
  if (!owner || owner === 'inventory') {
    modalUiState.inspectedBagItemId = null;
    modalUiState.inspectedPouchItemKey = null;
    modalUiState.inspectedQuestPouchId = null;
  }
  if (!owner || owner === 'spells') modalUiState.inspectedSpellEntryId = null;
  if (!owner || owner === 'skills') {
    modalUiState.inspectedSkillKey = null;
    modalUiState.inspectedCollectionEntryId = null;
  }
  if (!owner || owner === 'forge') modalUiState.inspectedForgeScrollId = null;
  if (!owner || owner === 'merchant' || owner === 'skilling_vendor') {
    modalUiState.inspectedShopOfferId = null;
    modalUiState.inspectedShopSellItemId = null;
    modalUiState.inspectedShopSellPouchKey = null;
  }
  if (!owner || owner === 'codex') modalUiState.selectedBestiaryId = null;
  if (!owner || owner === 'world_map') {
    modalUiState.selectedWorldMapZoneId = null;
    modalUiState.pendingFocusWorldMapTooltip = false;
  }
  if (!owner || owner === 'market') {
    modalUiState.selectedSellItemId = null;
    modalUiState.inspectedMarketListingId = null;
  }
  if (!owner || owner === 'talents') modalUiState.inspectedTreeNodeId = null;

  modalUiState.activeEquipTooltipOwner = null;
  modalUiState.activeEquipTooltipKey = null;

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
  const basePad = 8;
  const gap = 8;
  const ownerWin = anchorEl.closest<HTMLElement>('.rpg-window');

  // Respect mobile safe-area insets (iPhone Dynamic Island / earpiece on left or right in landscape)
  let safeLeft = 0;
  let safeRight = 0;
  let safeTop = 0;
  let safeBottom = 0;
  if (typeof window.getComputedStyle === 'function') {
    const layerEl = document.getElementById('tutorial-arrow-layer');
    if (layerEl && !layerEl.hidden) {
      const cs = window.getComputedStyle(layerEl);
      safeLeft = Math.max(safeLeft, parseFloat(cs.paddingLeft) || 0);
      safeRight = Math.max(safeRight, parseFloat(cs.paddingRight) || 0);
      safeTop = Math.max(safeTop, parseFloat(cs.paddingTop) || 0);
      safeBottom = Math.max(safeBottom, parseFloat(cs.paddingBottom) || 0);
    }
    const hudTop = document.querySelector<HTMLElement>('.hud-top');
    if (hudTop) {
      const hcs = window.getComputedStyle(hudTop);
      safeLeft = Math.max(safeLeft, Math.max(0, (parseFloat(hcs.paddingLeft) || 0) - 10));
      safeRight = Math.max(safeRight, Math.max(0, (parseFloat(hcs.paddingRight) || 0) - 10));
      safeTop = Math.max(safeTop, Math.max(0, (parseFloat(hcs.paddingTop) || 0) - 8));
    }
  }
  const isPhoneLandscape = vw <= 960 && vh <= 500;
  const sideBase = isPhoneLandscape ? 18 : basePad;
  const padLeft = Math.round(safeLeft > 0 ? Math.max(sideBase, safeLeft + 14) : sideBase);
  const padRight = Math.round(safeRight > 0 ? Math.max(sideBase, safeRight + 14) : sideBase);
  const padTop = Math.round(basePad + safeTop);
  const padBottom = Math.round(basePad + safeBottom);

  // Collect protected top navigation bars inside the owner window so tooltips never block tab switching
  let protectedBottom = padTop;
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

  const maxH = Math.max(160, vh - padTop - padBottom);
  tooltipEl.style.maxHeight = `${maxH}px`;
  tooltipEl.classList.toggle('is-scrollable', tooltipEl.scrollHeight > maxH + 2);
  const tw = tooltipEl.offsetWidth;
  const th = tooltipEl.offsetHeight;

  tooltipEl.classList.remove('arrow-left', 'arrow-right', 'arrow-top', 'arrow-bottom');

  const canRight = rect.right + gap + tw <= vw - padRight;
  const canLeft = rect.left - gap - tw >= padLeft;

  // On compact landscape screens, if right-side overlaps protected tabs inside the same window
  // while left-side sits cleanly outside or away from the tabs, prefer left!
  const ownerRect = ownerWin?.getBoundingClientRect() ?? null;
  let chosenMode: 'right' | 'left' | 'vertical' = preferredSide;
  if (preferredSide === 'right') {
    const rightInsideWin = ownerRect ? rect.right + gap < ownerRect.right - 8 : false;
    const leftOutsideWin = ownerRect ? rect.left - gap - tw <= ownerRect.left + 8 : false;
    const wouldOverlapProtected = protectedBottom > padTop + 20 && rect.top - 4 < protectedBottom;
    if (canLeft && wouldOverlapProtected && rightInsideWin && leftOutsideWin) {
      chosenMode = 'left';
    } else {
      chosenMode = canRight ? 'right' : canLeft ? 'left' : 'vertical';
    }
  } else if (preferredSide === 'left') {
    chosenMode = canLeft ? 'left' : canRight ? 'right' : 'vertical';
  }

  let left = padLeft;
  let top = padTop;

  if (chosenMode === 'right' || chosenMode === 'left') {
    left = chosenMode === 'right' ? rect.right + gap : rect.left - gap - tw;
    left = Math.max(padLeft, Math.min(vw - tw - padRight, left));
    const overlapsOwnerHoriz =
      ownerRect ? left < ownerRect.right - 4 && left + tw > ownerRect.left + 4 : false;
    const safeMinTop =
      overlapsOwnerHoriz && vh - th - padBottom >= protectedBottom ? protectedBottom : padTop;
    top = Math.max(safeMinTop, Math.min(vh - th - padBottom, rect.top - 4));
    const arrowY = Math.max(14, Math.min(th - 14, rect.top + rect.height / 2 - top));
    tooltipEl.classList.add(chosenMode === 'right' ? 'arrow-left' : 'arrow-right');
    tooltipEl.style.setProperty('--arrow-pos', `${Math.round(arrowY)}px`);
  } else {
    const canBelow = rect.bottom + gap + th <= vh - padBottom;
    const canAbove = rect.top - gap - th >= protectedBottom;
    const placeBelow = canBelow || !canAbove;
    top = placeBelow ? rect.bottom + gap : rect.top - gap - th;
    const safeMinTop = vh - th - padBottom >= protectedBottom ? protectedBottom : padTop;
    top = Math.max(safeMinTop, Math.min(vh - th - padBottom, top));
    left = Math.max(padLeft, Math.min(vw - tw - padRight, rect.left + rect.width / 2 - tw / 2));
    const arrowX = Math.max(14, Math.min(tw - 14, rect.left + rect.width / 2 - left));
    tooltipEl.classList.add(placeBelow ? 'arrow-top' : 'arrow-bottom');
    tooltipEl.style.setProperty('--arrow-pos', `${Math.round(arrowX)}px`);
  }

  tooltipEl.style.left = `${Math.round(left)}px`;
  tooltipEl.style.top = `${Math.round(top)}px`;
}

export function mountAnchoredTooltip(opts: {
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
  if (modalUiState.activeEquipTooltipOwner) clearOwners.add(modalUiState.activeEquipTooltipOwner);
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
  modalUiState.activeEquipTooltipOwner = opts.owner;
  modalUiState.activeEquipTooltipKey = opts.key;
}

export function mountEquipTooltip(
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

export function bindEquipTooltipScrollDismiss(container: HTMLElement, owner: ModalId): void {
  const scroller = container.closest<HTMLElement>('.rpg-window-scroll') ?? container;
  if (scroller.dataset.equipScrollBound === owner) return;
  scroller.dataset.equipScrollBound = owner;
  scroller.addEventListener(
    'scroll',
    () => {
      if (modalUiState.activeEquipTooltipOwner === owner) {
        dismissEquipTooltip(owner);
      }
    },
    { passive: true }
  );
}


export function renderCompactShopGrid(
  container: HTMLElement,
  ctx: ModalContext,
  owner: 'merchant' | 'skilling_vendor',
  offers: ReadonlyArray<{ templateId: string; price: number; minLevel?: number }>,
  headerHtml: string,
  rerender: () => void,
  showOwnedTag = false,
  collapsibleSection?: {
    summary: string;
    offers: ReadonlyArray<{ templateId: string; price: number; minLevel?: number }>;
  }
): void {
  const { player } = ctx;
  const allOffers = collapsibleSection ? [...offers, ...collapsibleSection.offers] : offers;

  const openShopOfferTooltip = (offer: { templateId: string; price: number; minLevel?: number }, anchorEl: HTMLElement): void => {
    const tpl = ITEM_TEMPLATES[offer.templateId];
    if (!tpl) return;
    modalUiState.inspectedShopOfferId = offer.templateId;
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
    const questLocked = Boolean(reqUnlock && !hasQuestUnlock(player, reqUnlock));
    const levelLocked = Boolean(offer.minLevel && player.level < offer.minLevel);
    const isLocked = questLocked || levelLocked;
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
        questLocked && lockMeta
          ? `<div class="quest-lock-note">${pixelIconHtml('lock', 'px-icon-xs')} Complete <strong>${esc(lockMeta.questName)}</strong> to unlock</div>`
          : levelLocked
            ? `<div class="quest-lock-note">${pixelIconHtml('lock', 'px-icon-xs')} Requires Character <strong>Lv.${offer.minLevel}</strong></div>`
            : ''
      }
      <div class="equip-tooltip-actions">
        <button type="button" class="btn-primary btn-xs" data-tt-buy="${offer.templateId}" ${isLocked || player.gold < offer.price ? 'disabled' : ''}>
          ${questLocked ? `${pixelIconHtml('lock', 'px-icon-xs')} Quest Locked` : levelLocked ? `${pixelIconHtml('lock', 'px-icon-xs')} Requires Lv.${offer.minLevel}` : `Buy (${offer.price}g)`}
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

  const renderTileList = (list: ReadonlyArray<{ templateId: string; price: number; minLevel?: number }>): string =>
    list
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
        const isLocked = Boolean((reqUnlock && !hasQuestUnlock(player, reqUnlock)) || (offer.minLevel && player.level < offer.minLevel));
        const owned = showOwnedTag && player.inventory.some((i) => i.templateId === offer.templateId);
        const isSel = modalUiState.activeEquipTooltipOwner === owner && modalUiState.inspectedShopOfferId === offer.templateId;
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

  const tilesHtml = renderTileList(offers);
  const futureHtml =
    collapsibleSection && collapsibleSection.offers.length > 0
      ? `
        <details class="progressive-disclosure-block">
          <summary>${esc(collapsibleSection.summary)}</summary>
          <div class="compact-shop-grid">${renderTileList(collapsibleSection.offers)}</div>
        </details>`
      : '';

  container.innerHTML = `
    ${headerHtml}
    <div class="compact-inspector-hint">Tap any shop item icon below to inspect &amp; buy.</div>
    <div class="compact-shop-grid">${tilesHtml}</div>
    ${futureHtml}
  `;

  bindEquipTooltipScrollDismiss(container, owner);
  bindBagSellButtons(container, ctx, rerender);

  container.querySelectorAll<HTMLButtonElement>('[data-inspect-shop]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tid = btn.dataset.inspectShop!;
      const offer = allOffers.find((o) => o.templateId === tid);
      if (!offer) return;
      if (modalUiState.activeEquipTooltipOwner === owner && modalUiState.activeEquipTooltipKey === `shop:${tid}`) {
        dismissEquipTooltip(owner);
      } else {
        openShopOfferTooltip(offer, btn);
      }
    });
  });

  if (modalUiState.activeEquipTooltipOwner === owner && modalUiState.inspectedShopOfferId) {
    const liveOffer = allOffers.find((o) => o.templateId === modalUiState.inspectedShopOfferId);
    const anchor = liveOffer
      ? container.querySelector<HTMLButtonElement>(`[data-inspect-shop="${modalUiState.inspectedShopOfferId}"]`)
      : null;
    if (liveOffer && anchor) {
      openShopOfferTooltip(liveOffer, anchor);
    } else {
      dismissEquipTooltip(owner);
    }
  }
}

/**
 * Shared "Sell" tab renderer for town shops (General Store / Merchant & Skilling Vendors).
 * Mirrors the player's Backpack grid so selling feels identical to using the Bag:
 * tap any item tile to inspect stats/value and Sell ×1, Sell All, or Lock right from the tooltip.
 */
export function renderShopSellTab(
  container: HTMLElement,
  ctx: ModalContext,
  owner: 'merchant' | 'skilling_vendor',
  tabsHtml: string,
  bindTabs: () => void,
  rerender: () => void
): void {
  const { player, compactPhone } = ctx;
  const diaryMult = hasDiaryPerk(player, 'valenhold_sell_bonus') ? 1.15 : 1;
  const [slotQ, slotE] = getQuickConsumableSlots(player);
  const rawSellableBagItems = player.inventory.filter((it) => it.kind !== 'quest');
  const sellableBagItems = orderBagItemsWithQuickSlotsFirst(rawSellableBagItems, [slotQ, slotE]);

  const pouchEntries: Array<{ kind: ResourcePouchKind; tplId: string; qty: number }> = [];
  for (const kind of RESOURCE_POUCH_KINDS) {
    const bucket = player.resourcePouches?.[kind];
    if (!bucket) continue;
    for (const [tplId, qty] of Object.entries(bucket)) {
      if (qty > 0 && ITEM_TEMPLATES[tplId]) {
        pouchEntries.push({ kind, tplId, qty });
      }
    }
  }

  if (pouchEntries.length === 0 && modalUiState.shopSellSubTab === 'pouches') {
    modalUiState.shopSellSubTab = 'bag';
  }
  const activeSubTab: 'bag' | 'pouches' = pouchEntries.length > 0 ? modalUiState.shopSellSubTab : 'bag';

  const openBagSellTooltip = (item: ItemInstance, anchorEl: HTMLElement): void => {
    const r = RARITY_TABLE[item.rarity];
    const tpl = ITEM_TEMPLATES[item.templateId];
    const baseVal = Math.max(1, item.sellValue + item.upgradeLevel * 15);
    const unitPrice = Math.max(1, Math.round(baseVal * diaryMult));
    const totalPrice = unitPrice * item.quantity;
    const eff = item.kind === 'equipment' ? getEffectiveItemStats(item) : {};
    const statLine = item.kind === 'equipment' ? formatStats(eff) : esc(item.description);
    const upgSuffix = item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : '';
    const qtySuffix = item.quantity > 1 ? ` ×${item.quantity}` : '';
    const tagLabel = item.kind === 'tool' ? 'Tool • Weapon' : r.label;
    const slotRole = item.kind === 'consumable' ? getConsumableQuickSlotRole(item.templateId) : null;
    const isBoundQ = slotRole === 'food_hp' && slotQ === item.templateId;
    const isBoundE = slotRole === 'mp_potion' && slotE === item.templateId;
    const sid = item.setId ?? tpl?.setId;
    const setBadge = sid
      ? `<span class="set-tag-pill" style="color:${SET_BONUS_DEFS[sid].color}">${esc(SET_BONUS_DEFS[sid].name)} Set</span>`
      : '';
    const scrollBadge = getItemScrollBadge(item);
    const compareHtml =
      item.kind === 'equipment' && item.slot ? renderEquipCompareHtml(player, eff, item.slot, true) : '';

    const sellButtonsHtml =
      item.quantity > 1
        ? `
          <button type="button" class="btn-danger btn-xs" data-shop-sell="${item.id}" data-shop-sell-tpl="${esc(item.templateId)}" data-shop-sell-qty="1" ${item.locked ? 'disabled title="Unlock item first"' : ''}>Sell ×1 (${unitPrice}g)</button>
          <button type="button" class="btn-danger btn-xs" data-shop-sell="${item.id}" data-shop-sell-tpl="${esc(item.templateId)}" data-shop-sell-qty="${item.quantity}" ${item.locked ? 'disabled title="Unlock item first"' : ''}>Sell All (${totalPrice}g)</button>
        `
        : `<button type="button" class="btn-danger btn-xs" data-shop-sell="${item.id}" data-shop-sell-tpl="${esc(item.templateId)}" data-shop-sell-qty="1" ${item.locked ? 'disabled title="Unlock item first"' : ''}>Sell (${unitPrice}g)</button>`;

    const html = `
      <div class="equip-tooltip-head">
        ${renderItemIconTile(item.templateId, item.rarity, { upgradeLevel: item.upgradeLevel, quantity: item.quantity, compact: true, viewerClassId: player.classId })}
        <div class="equip-tooltip-title-col">
          <div class="equip-tooltip-title-row">
            <strong style="color:${r.color}">${item.locked ? `${pixelIconHtml('lock', 'px-icon-xs')} ` : ''}${esc(item.name)}${upgSuffix}${qtySuffix}</strong>
            <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
          </div>
          <div class="equip-tooltip-badges">
            ${isBoundQ ? '<span class="quick-bound-pill is-q">Q · Quickbar</span>' : isBoundE ? '<span class="quick-bound-pill is-e">E · Quickbar</span>' : ''}
            ${renderItemClassBadge(item, player)}
            <span class="item-rarity-pill" style="color:${r.color}">${tagLabel}</span>
            <span class="gold-pill">${item.quantity > 1 ? `${unitPrice}g ea` : `${unitPrice}g`}</span>
          </div>
        </div>
      </div>
      <div class="equip-tooltip-stats">${statLine}</div>
      ${compareHtml}
      ${renderLegendaryAspectCallout(item, false)}
      ${scrollBadge || setBadge ? `<div class="item-meta-pills">${scrollBadge}${setBadge}</div>` : ''}
      ${item.locked ? `<div class="quest-lock-note">${pixelIconHtml('lock', 'px-icon-xs')} Locked — unlock below to sell this item.</div>` : ''}
      <div class="equip-tooltip-actions">
        ${sellButtonsHtml}
        <button type="button" class="btn-secondary btn-xs btn-lock-item${item.locked ? ' is-locked' : ''}" data-shop-lock="${item.id}" title="${item.locked ? 'Unlock item' : 'Lock item to protect from selling'}">${item.locked ? `${pixelIconHtml('lock', 'px-icon-xs')} Locked` : `${pixelIconHtml('unlock', 'px-icon-xs')} Lock`}</button>
      </div>`;

    modalUiState.inspectedShopOfferId = null;
    modalUiState.inspectedShopSellPouchKey = null;
    modalUiState.inspectedShopSellItemId = item.id;
    mountAnchoredTooltip({
      owner,
      key: `shop-sell:${item.id}`,
      anchorEl,
      html,
      borderColor: r.color,
      preferredSide: 'left',
      ariaLabel: item.name,
      bindEvents: (tooltipEl) => {
        tooltipEl.querySelector<HTMLButtonElement>('[data-close-tt]')?.addEventListener('click', () => {
          dismissEquipTooltip(owner);
        });
        tooltipEl.querySelectorAll<HTMLButtonElement>('[data-shop-sell]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.shopSell;
            const qty = Math.max(1, Number(btn.dataset.shopSellQty) || 1);
            if (!id) return;
            if (qty >= item.quantity) {
              dismissEquipTooltip(owner);
            }
            ctx.send({ type: 'sell_item', itemId: id, quantity: qty });
          });
        });
        tooltipEl.querySelector<HTMLButtonElement>('[data-shop-lock]')?.addEventListener('click', () => {
          ctx.send({ type: 'toggle_lock_item', itemId: item.id });
        });
      }
    });
  };

  const openPouchSellTooltip = (
    entry: { kind: ResourcePouchKind; tplId: string; qty: number },
    anchorEl: HTMLElement
  ): void => {
    const meta = RESOURCE_POUCH_META[entry.kind];
    const tpl = ITEM_TEMPLATES[entry.tplId];
    if (!tpl) return;
    const rarity: Rarity = tpl.defaultRarity ?? 'common';
    const r = RARITY_TABLE[rarity];
    const unitSell = Math.max(1, Math.round(Math.max(1, tpl.sellValue) * diaryMult));
    const totalSell = unitSell * entry.qty;
    const pouchKey = `${entry.kind}:${entry.tplId}`;

    const html = `
      <div class="equip-tooltip-head">
        ${renderItemIconTile(entry.tplId, rarity, { quantity: entry.qty, compact: true, viewerClassId: player.classId })}
        <div class="equip-tooltip-title-col">
          <div class="equip-tooltip-title-row">
            <strong style="color:${r.color}">${esc(tpl.name)} ×${entry.qty}</strong>
            <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
          </div>
          <div class="equip-tooltip-badges">
            <span class="item-rarity-pill" style="color:${meta.color}; border-color:${meta.color}55;">${esc(meta.shortName)}</span>
            <span class="gold-pill">${unitSell}g ea</span>
          </div>
        </div>
      </div>
      <div class="equip-tooltip-stats">${esc(tpl.description)}</div>
      <div class="equip-tooltip-actions">
        <button type="button" class="btn-danger btn-xs" data-shop-pouch-sell="${pouchKey}:1">Sell ×1 (${unitSell}g)</button>
        ${entry.qty > 1 ? `<button type="button" class="btn-danger btn-xs" data-shop-pouch-sell="${pouchKey}:${entry.qty}">Sell All (${totalSell}g)</button>` : ''}
      </div>`;

    modalUiState.inspectedShopOfferId = null;
    modalUiState.inspectedShopSellItemId = null;
    modalUiState.inspectedShopSellPouchKey = pouchKey;
    mountAnchoredTooltip({
      owner,
      key: `shop-pouch:${pouchKey}`,
      anchorEl,
      html,
      borderColor: r.color,
      preferredSide: 'left',
      ariaLabel: tpl.name,
      bindEvents: (tooltipEl) => {
        tooltipEl.querySelector<HTMLButtonElement>('[data-close-tt]')?.addEventListener('click', () => {
          dismissEquipTooltip(owner);
        });
        tooltipEl.querySelectorAll<HTMLButtonElement>('[data-shop-pouch-sell]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const [p, t, qStr] = btn.dataset.shopPouchSell!.split(':');
            const qty = Number(qStr) || 1;
            if (qty >= entry.qty) {
              dismissEquipTooltip(owner);
            }
            ctx.send({ type: 'pouch_sell_item', pouch: p as ResourcePouchKind, templateId: t, quantity: qty });
          });
        });
      }
    });
  };

  const bagGridHtml =
    sellableBagItems.length === 0
      ? `<div class="panel-card" style="padding:12px; text-align:center; color:var(--ink-muted); font-size:0.78rem;">
           No items in your Backpack to sell. Bring loot back from the wilds or withdraw items from your Bank!
         </div>`
      : `<div class="compact-icon-grid shop-sell-bag-grid">${sellableBagItems
          .map((item) => {
            const r = RARITY_TABLE[item.rarity];
            const clsMeta = getItemClassBadgeMeta(item);
            const baseVal = Math.max(1, item.sellValue + item.upgradeLevel * 15);
            const unitPrice = Math.max(1, Math.round(baseVal * diaryMult));
            const slotRole = item.kind === 'consumable' ? getConsumableQuickSlotRole(item.templateId) : null;
            const boundKey =
              slotRole === 'food_hp' && slotQ === item.templateId
                ? 'Q'
                : slotRole === 'mp_potion' && slotE === item.templateId
                  ? 'E'
                  : '';
            const boundTileCls = boundKey === 'Q' ? ' is-quick-bound-q' : boundKey === 'E' ? ' is-quick-bound-e' : '';
            const baseBorderColor = boundKey === 'Q' ? '#f5b942' : boundKey === 'E' ? '#38bdf8' : r.color;
            const isSel =
              modalUiState.activeEquipTooltipOwner === owner && modalUiState.inspectedShopSellItemId === item.id;
            return `
              <button
                type="button"
                class="compact-icon-tile${boundTileCls}${isSel ? ' is-selected' : ''}${item.locked ? ' is-item-locked' : ''}"
                data-inspect-shop-sell="${item.id}"
                data-inspect-shop-sell-tpl="${esc(item.templateId)}"
                data-tt-anchor="1"
                data-tt-owner="${owner}"
                data-base-border-color="${baseBorderColor}"
                style="border-color:${isSel ? '#ffe07d' : baseBorderColor};"
                title="${esc(item.name)} • ${esc(clsMeta.label)} (${unitPrice}g${item.quantity > 1 ? ' ea' : ''})${item.locked ? ' • Locked' : ''}"
                aria-label="${esc(item.name)} (${unitPrice}g)"
              >
                <img src="${getItemSpriteDataUrl(item.templateId)}" alt="" class="item-sprite-img" draggable="false" />
                ${boundKey ? `<span class="compact-tile-key ${boundKey === 'Q' ? 'is-q' : 'is-e'}">${boundKey}</span>` : ''}
                ${item.locked ? `<span class="compact-tile-lock" aria-hidden="true">${pixelIconHtml('lock', 'px-icon-xs')}</span>` : ''}
                ${item.upgradeLevel > 0 ? `<span class="compact-tile-upg">+${item.upgradeLevel}</span>` : ''}
                ${item.quantity > 1 ? `<span class="compact-tile-qty">×${item.quantity}</span>` : renderItemClassCornerPip(item, player.classId, 'is-br')}
              </button>`;
          })
          .join('')}</div>`;

  const pouchGridHtml = `<div class="compact-icon-grid shop-sell-bag-grid">${pouchEntries
    .map((entry) => {
      const meta = RESOURCE_POUCH_META[entry.kind];
      const tpl = ITEM_TEMPLATES[entry.tplId];
      const rarity: Rarity = tpl.defaultRarity ?? 'common';
      const r = RARITY_TABLE[rarity];
      const unitSell = Math.max(1, Math.round(Math.max(1, tpl.sellValue) * diaryMult));
      const pouchKey = `${entry.kind}:${entry.tplId}`;
      const isSel =
        modalUiState.activeEquipTooltipOwner === owner && modalUiState.inspectedShopSellPouchKey === pouchKey;
      return `
        <button
          type="button"
          class="compact-icon-tile${isSel ? ' is-selected' : ''}"
          data-inspect-shop-pouch="${pouchKey}"
          data-tt-anchor="1"
          data-tt-owner="${owner}"
          data-base-border-color="${r.color}"
          style="border-color:${isSel ? '#ffe07d' : r.color};"
          title="${esc(tpl.name)} ×${entry.qty} (${meta.shortName} • ${unitSell}g ea)"
          aria-label="${esc(tpl.name)} ×${entry.qty} (${unitSell}g each)"
        >
          <img src="${getItemSpriteDataUrl(entry.tplId)}" alt="" class="item-sprite-img" draggable="false" />
          <span class="shop-sell-pouch-dot" style="background:${meta.color};" aria-hidden="true"></span>
          <span class="compact-tile-qty">×${entry.qty}</span>
        </button>`;
    })
    .join('')}</div>`;

  const subTabsHtml =
    pouchEntries.length > 0
      ? `
        <div class="bag-inventory-tabs is-2col shop-sell-subtabs" role="tablist" aria-label="Sell Inventory Source">
          <button type="button" class="bag-inv-tab-btn${activeSubTab === 'bag' ? ' active' : ''}" data-shop-sell-subtab="bag" role="tab" aria-selected="${activeSubTab === 'bag' ? 'true' : 'false'}">
            <span>Bag</span>
            <span class="bag-inv-tab-pill">${sellableBagItems.length}/${MAX_INVENTORY_SIZE}</span>
          </button>
          <button type="button" class="bag-inv-tab-btn${activeSubTab === 'pouches' ? ' active' : ''}" data-shop-sell-subtab="pouches" role="tab" aria-selected="${activeSubTab === 'pouches' ? 'true' : 'false'}">
            <span>Pouches</span>
            <span class="bag-inv-tab-pill">${pouchEntries.length}</span>
          </button>
        </div>`
      : '';

  container.innerHTML = `
    ${tabsHtml}
    ${subTabsHtml}
    <div class="bag-section-bar shop-sell-toolbar">
      <div class="shop-sell-gold-bar">
        <span class="gold-pill">${player.gold}g</span>
        ${diaryMult > 1 ? '<span class="shop-sell-diary-tag">+15% Diary</span>' : `<span class="shop-sell-cap-tag">${sellableBagItems.length}/${MAX_INVENTORY_SIZE}</span>`}
      </div>
      <div class="bag-sell-btns">
        ${activeSubTab === 'bag' ? `<button type="button" id="btn-sort-bag" class="btn-secondary btn-xs sort-bag-btn" ${player.inventory.length <= 1 ? 'disabled' : ''} title="Sort Bag by category & class and compact stacks">⇅ Sort</button>` : ''}
        ${renderSellJunkBtnHtml(player, compactPhone)}
      </div>
    </div>
    ${renderSellAllSafetyBannerHtml(player)}
    <div class="compact-inspector-hint">
      ${activeSubTab === 'pouches' ? 'Tap any resource pouch item below to inspect &amp; sell.' : 'Tap any item in your bag below to inspect &amp; sell.'}
    </div>
    ${activeSubTab === 'pouches' ? pouchGridHtml : bagGridHtml}
  `;

  bindTabs();
  bindEquipTooltipScrollDismiss(container, owner);
  bindBagSortButton(container, ctx);
  bindBagSellButtons(container, ctx, rerender);

  container.querySelectorAll<HTMLButtonElement>('[data-shop-sell-subtab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next: 'bag' | 'pouches' = btn.dataset.shopSellSubtab === 'pouches' ? 'pouches' : 'bag';
      if (next !== modalUiState.shopSellSubTab) {
        modalUiState.shopSellSubTab = next;
        dismissEquipTooltip(owner);
        rerender();
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-inspect-shop-sell]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.inspectShopSell!;
      if (modalUiState.activeEquipTooltipOwner === owner && modalUiState.activeEquipTooltipKey === `shop-sell:${id}`) {
        dismissEquipTooltip(owner);
        return;
      }
      const item = sellableBagItems.find((i) => i.id === id);
      if (item) openBagSellTooltip(item, btn);
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-inspect-shop-pouch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.inspectShopPouch!;
      if (modalUiState.activeEquipTooltipOwner === owner && modalUiState.activeEquipTooltipKey === `shop-pouch:${key}`) {
        dismissEquipTooltip(owner);
        return;
      }
      const [kindStr, tplId] = key.split(':');
      const entry = pouchEntries.find((e) => e.kind === kindStr && e.tplId === tplId);
      if (entry) openPouchSellTooltip(entry, btn);
    });
  });

  // Re-sync live tooltip after server state updates (e.g. Sell ×1 on a stack or Lock toggle)
  if (modalUiState.activeEquipTooltipOwner === owner) {
    if (activeSubTab === 'bag' && modalUiState.inspectedShopSellItemId) {
      const liveItem = sellableBagItems.find((i) => i.id === modalUiState.inspectedShopSellItemId);
      const anchor = liveItem
        ? container.querySelector<HTMLButtonElement>(`[data-inspect-shop-sell="${liveItem.id}"]`)
        : null;
      if (liveItem && anchor) {
        openBagSellTooltip(liveItem, anchor);
      } else {
        dismissEquipTooltip(owner);
      }
    } else if (activeSubTab === 'pouches' && modalUiState.inspectedShopSellPouchKey) {
      const [kindStr, tplId] = modalUiState.inspectedShopSellPouchKey.split(':');
      const liveEntry = pouchEntries.find((e) => e.kind === kindStr && e.tplId === tplId);
      const anchor = liveEntry
        ? container.querySelector<HTMLButtonElement>(`[data-inspect-shop-pouch="${modalUiState.inspectedShopSellPouchKey}"]`)
        : null;
      if (liveEntry && anchor) {
        openPouchSellTooltip(liveEntry, anchor);
      } else {
        dismissEquipTooltip(owner);
      }
    }
  }
}


export function focusWorldMapZone(zoneId: string): void {
  const normalized = getParentOverworldZone(zoneId);
  if (WORLD_MAP_ZONE_MAP[normalized]) {
    const reg = getRegionForZoneId(normalized);
    modalUiState.worldMapLayer = 'region';
    modalUiState.worldMapRegionId = reg.id;
    modalUiState.worldMapZoneViewId = normalized;
    modalUiState.selectedWorldMapZoneId = normalized;
    modalUiState.selectedWorldMapRegionId = null;
    modalUiState.pendingFocusWorldMapTooltip = true;
    modalUiState.worldMapSubAreaHighlight = null;
    modalUiState.worldMapSearchOpen = false;
  }
}

export function focusWorldMapCurrentZone(zoneId: string): void {
  const normalized = getParentOverworldZone(zoneId);
  let targetZoneId = WORLD_MAP_ZONE_MAP[normalized] ? normalized : '';
  if (!targetZoneId) {
    if (zoneId.startsWith('pq_ashen_citadel_raid') && WORLD_MAP_ZONE_MAP.ashen_citadel) {
      targetZoneId = 'ashen_citadel';
    } else if (zoneId.startsWith('pq_ironfang_warfront') && WORLD_MAP_ZONE_MAP.ironfang_fortress) {
      targetZoneId = 'ironfang_fortress';
    } else {
      targetZoneId = 'valenhold';
    }
  }
  const reg = getRegionForZoneId(targetZoneId);
  modalUiState.worldMapLayer = 'zone';
  modalUiState.worldMapRegionId = reg.id;
  modalUiState.worldMapZoneViewId = targetZoneId;
  modalUiState.selectedWorldMapZoneId = targetZoneId;
  modalUiState.selectedWorldMapRegionId = null;
  modalUiState.pendingFocusWorldMapTooltip = false;
  modalUiState.locatedFriendName = null;
  modalUiState.worldMapSubAreaHighlight = null;
  modalUiState.worldMapSearchOpen = false;
  modalUiState.worldMapZoom = 1;
  modalUiState.worldMapFocusX = 0.5;
  modalUiState.worldMapFocusY = 0.5;
  modalUiState.worldMapScrollLeft = 0;
  modalUiState.worldMapScrollTop = 0;
}

export function locateFriendOnWorldMap(friendName: string, zoneId?: string | null): void {
  modalUiState.locatedFriendName = friendName;
  modalUiState.selectedWorldMapRegionId = null;
  modalUiState.worldMapSearchOpen = false;
  modalUiState.worldMapSubAreaHighlight = null;
  modalUiState.worldMapZoom = 1;
  modalUiState.worldMapFocusX = 0.5;
  modalUiState.worldMapFocusY = 0.5;
  modalUiState.worldMapScrollLeft = 0;
  modalUiState.worldMapScrollTop = 0;
  const normalized = zoneId ? getParentOverworldZone(zoneId) : null;
  const meta = normalized ? ZONE_METADATA[normalized] : undefined;
  if (normalized && WORLD_MAP_ZONE_MAP[normalized] && meta && !meta.isInterior) {
    const reg = getRegionForZoneId(normalized);
    modalUiState.worldMapRegionId = reg.id;
    modalUiState.worldMapZoneViewId = normalized;
    modalUiState.worldMapLayer = 'zone';
    modalUiState.selectedWorldMapZoneId = normalized;
    modalUiState.pendingFocusWorldMapTooltip = false;
  } else {
    // Instanced dungeon / PQ or unknown zone: open Heartland Valleys Region map (Valenhold PQ Gate)
    modalUiState.worldMapRegionId = 'heartland_valleys';
    modalUiState.worldMapZoneViewId = 'valenhold';
    modalUiState.worldMapLayer = 'region';
    modalUiState.selectedWorldMapZoneId = null;
    modalUiState.pendingFocusWorldMapTooltip = false;
  }
}

export function resetWorldMapViewOnClose(): void {
  modalUiState.worldMapLayer = null;
  modalUiState.worldMapRegionId = null;
  modalUiState.worldMapZoneViewId = null;
  modalUiState.selectedWorldMapRegionId = null;
  modalUiState.selectedWorldMapZoneId = null;
  modalUiState.pendingFocusWorldMapTooltip = false;
  modalUiState.locatedFriendName = null;
  modalUiState.worldMapSearchOpen = false;
  modalUiState.worldMapSearchQuery = '';
  modalUiState.worldMapSubAreaHighlight = null;
  modalUiState.worldMapZoom = 1;
  modalUiState.worldMapFocusX = 0.5;
  modalUiState.worldMapFocusY = 0.5;
  modalUiState.worldMapScrollLeft = 0;
  modalUiState.worldMapScrollTop = 0;
  modalUiState.worldMapInteracting = false;
  modalUiState.worldMapLastTransitionAt = 0;
}

