import {
  evaluateMonsterDamageAffinity,
  getAttackAffinityTags,
  getBestiarySpeciesBonus,
  getBestiaryUnlockToast
} from './bestiary.js';
import { CLASS_DEFS } from './classes.js';
import { getEquippedTitleDef, sanitizeCosmeticsUpdate } from './cosmetics.js';
import {
  censorProfanity,
  checkCleanName,
  VALID_REPORT_REASONS,
  type PlayerReportReason,
  type PlayerReportRecord
} from './moderation.js';
import {
  chebyshevDistance,
  checkItemEquipRequirements,
  computePlayerStats,
  getPlayerMoveSpeedMultiplier,
  getPlayerXpMultiplier,
  grantCharacterXp,
  grantSkillXp,
  rollMonsterDamage,
  rollPlayerDamage,
  type DerivedCombatStats
} from './combat.js';
import {
  buildActiveCombatAction,
  COMBAT_COMBO_RESET_MS,
  getBasicAttackFeelProfile,
  getEffectiveAttackCooldownMs,
  getEffectiveCombatFeel,
  getSpellFeelProfile,
  normalizeCombatFeelTuning,
  type CombatActionProfile
} from './combatFeel.js';
import {
  evaluateDiaryProgress,
  getCollectionLogBonus,
  hasDiaryPerk,
  recordCollectionLogItem,
  ZONE_DIARY_MAP
} from './diaries.js';
import {
  generateProceduralRift,
  getRiftTierConfig,
  MAX_RIFT_TIER,
  RIFT_MIN_LEVEL,
  type RiftTierConfig
} from './dungeonGen.js';
import {
  computeGuildBonuses,
  ensureGuildWeeklyBounties,
  getPartyXpBonusPct,
  getPartyXpPoolMultiplier,
  grantGuildXp,
  GUILD_BANNER_COOLDOWN_MS,
  GUILD_BANNER_DURATION_MS,
  GUILD_BANNER_GOLD_BONUS,
  GUILD_BANNER_XP_BONUS,
  GUILD_COLORS,
  GUILD_CREATE_COST,
  GUILD_EMBLEMS,
  GUILD_HALL_BRAZIER_COOLDOWN_MS,
  GUILD_HALL_BRAZIER_DURATION_MS,
  GUILD_HALL_UPGRADE_MAP,
  GUILD_MILESTONE_DEFS,
  GUILD_RALLY_COOLDOWN_MS,
  guildXpForNext,
  MAX_GUILD_BANK_SIZE,
  MAX_GUILD_MEMBERS,
  MAX_PARTY_SIZE,
  sanitizeGuildName,
  sanitizeGuildTag,
  toGuildSummary
} from './guilds.js';
import {
  createItemInstance,
  FORGE_IMBUE_GOLD_COST,
  FORGE_REFORGE_GOLD_COST,
  getDefaultScrollSlots,
  getEffectiveItemStats,
  getEquipmentSalvageYield,
  getItemRequiredJobTier,
  getSharedVaultTransferFee,
  getUpgradeTier,
  hasEquippedAspect,
  ITEM_TEMPLATES,
  LEGENDARY_ASPECTS,
  MAX_BANK_SIZE,
  MAX_SHARED_BANK_SIZE,
  MAX_SHOP_BUYBACK_ITEMS,
  MERCHANT_STOCK,
  PQ_SHOP_STOCK,
  RARITY_TABLE,
  rollRarity,
  rollReforgedBonusStats,
  RUNE_IMBUE_DEFS,
  SCROLL_TEMPLATE_IDS
} from './items.js';
import {
  buildGuildHallMap,
  createBelfryStageMap,
  createPqMapTemplate,
  distanceToPortal,
  findBestResourceGatherSpot,
  getResourceNodeCollider,
  getResourceNodeInteractRange,
  INTERIOR_BLUEPRINTS,
  isAtCleanResourceGatherSpot,
  isBoxWalkable,
  isCloseGatherNodeKind,
  isPointInPortal,
  isTileWalkable,
  isTutorialZoneId,
  LAIR_BLUEPRINTS,
  moveContinuous,
  OVERWORLD_BLUEPRINTS,
  PLAYER_SPEED_TILES_PER_SEC,
  TUTORIAL_BLUEPRINTS,
  TUTORIAL_HARBOR_BLUEPRINT,
  TUTORIAL_HARBOR_ZONE_ID,
  TUTORIAL_ISLAND_BLUEPRINT,
  TUTORIAL_ISLAND_ZONE_ID,
  VALENHOLD_HARBOR_SPAWN,
  type ZoneBlueprint
} from './maps.js';
import {
  getMonsterWalkSpeed,
  MONSTER_IDLE_WALK_SPEED,
  MONSTER_TEMPLATES,
  resolveBossPhase2AddSpec
} from './monsters.js';
import { computeFishingSpotMoveCandidates, findPath, type GridPoint } from './pathfinding.js';
import {
  ACTION_BAR_SLOTS,
  createNewPlayer,
  generateId,
  getDefaultMovementSlots,
  grantSkipperStarterKit,
  isSpellBoundOnAnyBar,
  isValidActionBarSlot,
  MAX_ACTION_BARS,
  normalizeActionBars,
  sanitizeName,
  syncEquippedFromActiveBar,
  type CharacterStore
} from './playerFactory.js';
import {
  getActivePetPerk,
  PET_AUTO_FEED_COOLDOWN_MS,
  PET_AUTO_LOOT_RADIUS,
  PET_DEFS,
  PET_DROP_CHANCES,
  PET_FEED_THRESHOLDS
} from './pets.js';
import { buildServiceFirstMeetingDialogue, getNpcCasualChatBeats } from './npcDialogues.js';
import { getAvailablePqMilestoneClaims, PQ_DEFINITIONS, type PqDefinition } from './pq.js';
import { getQuestWorldPropsForZone, QUEST_WORLD_PROP_BY_ID } from './osrsQuests.js';
import {
  applyQuestEvent,
  buildNpcDialogue,
  checkQuestRequirements,
  getOwnedQuestOrBagItemCount,
  getPlayerQuestPoints,
  getQuestProgress,
  getQuestStatus,
  getQuestUnlockLabel,
  getRequiredQuestUnlockForTemplate,
  doesQuestNpcMatch,
  hasQuestUnlock,
  JOB_INSTRUCTOR_HALL_NAMES,
  JOB_INSTRUCTOR_NPC_NAMES,
  QUEST_DEFINITIONS,
  QUEST_ITEM_DROP_RULES,
  QUEST_UNLOCK_METADATA,
  STARFALL_FINAL_QUEST_ID,
  STARFALL_FIRST_QUEST_ID,
  STARTER_MAIN_STORY_QUEST_ID,
  type QuestDefinition,
  type QuestGrantedItemSpec,
  type QuestWorldEvent
} from './quests.js';
import {
  applyTownBoardEvent,
  ensureTownBoardState,
  getTownBoardDailyOfferings,
  makeTownBoardContractKey,
  MAX_ACTIVE_TOWN_BOARD_CONTRACTS,
  scaleTownBoardReward,
  TOWN_BOARD_CONTRACT_BY_ID,
  TOWN_BOARD_DAILY_CHEST_REWARD,
  TOWN_BOARD_DAILY_CHEST_TARGET,
  TOWN_QUEST_BOARDS,
  type TownBoardProgressEvent
} from './questBoard.js';
import {
  addTrackedQuest,
  focusTrackedQuest,
  getTrackedObjectiveLabel,
  getTrackedQuestIds,
  isTrackableObjectiveValid,
  makeBoardTrackId,
  makeBountyTrackId,
  MAX_TRACKED_QUESTS,
  parseTrackedId,
  pruneTrackedQuests,
  removeTrackedQuest,
  setTrackedQuestIds,
  SLAYER_TRACK_ID
} from './questTracking.js';
import {
  addToResourcePouch,
  canStationCraftSmithingRecipe,
  computeFishingMasteryProfile,
  computeGatherMasteryProfile,
  computeGatherSwingIntervalMs,
  computeStationCraftDurationMs,
  COOKING_RECIPES,
  COOKING_STATION_TIERS,
  CRAFTING_RECIPES,
  FISHING_SPOT_ROAM_RADIUS,
  FISHING_SPOT_TIERS,
  FLETCHING_RECIPES,
  getBestAvailableFishingToolForStyle,
  getBestAvailableTool,
  getConsumableQuantity,
  getCookingBurnChance,
  getCookingStationTier,
  getCraftingRecipeDurationMs,
  getFishingToolStyle,
  getFletchingRecipeDurationMs,
  getHerbloreRecipeDurationMs,
  canBindConsumableToQuickSlot,
  getConsumableQuickSlotRole,
  getQuickConsumableSlots,
  getRequiredToolHintForStyle,
  getResourcePouchCapacity,
  getResourcePouchKindForTemplate,
  getResourcePouchUsed,
  getRunecraftingRecipeDurationMs,
  getSmithingRecipeDurationMs,
  getSmithingStationMeta,
  getToolBeltSlotForTemplate,
  hasBakersHearthMitts,
  HERB_PATCH_TIERS,
  HERBLORE_RECIPES,
  MAX_STATION_CRAFT_BATCH,
  MINING_ORE_TIERS,
  removeFromResourcePouch,
  RESOURCE_POUCH_KINDS,
  RESOURCE_POUCH_META,
  rollFishForSpot,
  rollFishingSpotCatchBudget,
  rollFishingSpotMoveDelayMs,
  rollGatherIntervalJitter,
  rollGatherStrikeOutcome,
  rollMiningBonusGem,
  rollNodeToughness,
  rollTreeLogReserve,
  RUNE_ESSENCE_TIERS,
  RUNECRAFTING_RECIPES,
  SKILLING_VENDOR_STOCK,
  SMITHING_RECIPES,
  TOOL_BELT_SLOT_META,
  TOOL_SKILL_MAP,
  WOODCUTTING_TREE_TIERS,
  type GatherStrikeOutcome
} from './skilling.js';
import {
  AUTO_AP_WEIGHTS,
  canAllocateSkillNode,
  checkItemStatRequirements,
  CORE_STAT_KEYS,
  CORE_STAT_META,
  DEFAULT_CORE_STATS,
  FIRST_JOB_BONUS_SP,
  FIRST_JOB_UNLOCK_LEVEL,
  getActiveSpellMutatorId,
  getPlayerCoreStats,
  getPlayerJobDisplayName,
  getPlayerJobTier,
  getSkillRank,
  getTotalEarnedAp,
  getTotalEarnedSp,
  hasMutator,
  SECOND_JOB_BONUS_SP,
  SKILL_BRANCH_MAP,
  PARAGON_NODE_MAP,
  SKILL_NODE_MAP,
  SUBCLASS_DEFS,
  SUBCLASS_UNLOCK_LEVEL
} from './skillTree.js';
import {
  DAMAGE_SKINS,
  getBagSellAllSummary,
  getJunkSellSummary,
  getPlayerMaxBankSlots,
  isBagSellAllItem,
  isDamageSkinUnlocked,
  isJunkSellableItem,
  isValuableBagItem,
  meetsLootRarityFilter,
  sortPlayerInventory
} from './qol.js';
import {
  getSlayerHelmBonus,
  getSlayerTaskPointReward,
  isPlayerOnSlayerTaskFor,
  rollSlayerTask,
  SLAYER_BLOCK_COST,
  SLAYER_MAX_BLOCKS,
  SLAYER_POOL_BY_MONSTER,
  SLAYER_SHOP_STOCK,
  SLAYER_SKIP_COST,
  SLAYER_UNLOCK_DEFS,
  SUPERIOR_IMBUED_HEART_CHANCE,
  SUPERIOR_SPAWN_CHANCE
} from './slayer.js';
import {
  BASIC_ATTACKS,
  checkSpellWeaponRequirement,
  clampMovementDistanceRatio,
  doesSpellConsumeArrow,
  getDefaultBasicAttackId,
  getEffectiveBasicAttack,
  getEffectiveMainSpell,
  getFirstJobSpellsForClass,
  getSpellJobTier,
  getSpellRuneCost,
  getSubClassSpells,
  isBasicAttackUnlockedForPlayer,
  isPlayerUnarmed,
  isPointInSpellHitbox,
  isSpellBindableToMainAttack,
  isSpellUnlockedForPlayer,
  resolveEffectiveSpellGeometry,
  SPELLS,
  type EffectiveSpellGeometry
} from './spells.js';
import {
  HOME_TELEPORT_COOLDOWN_MS,
  WAYSTONE_TRAVEL_COOLDOWN_MS,
  WAYSTONE_WILD_TRAVEL_COST_GOLD,
  WORLD_MAP_ZONE_MAP
} from './worldMap.js';
import {
  CHAT_EMOTE_SHORTCUTS,
  EMOTE_DEFS,
  MOUNT_DEFS,
  MOUNT_DROP_CHANCES
} from './mounts.js';
import {
  WORLD_BOSS_BY_TEMPLATE,
  WORLD_BOSS_DURATION_MS,
  WORLD_BOSS_INITIAL_DELAY_MS,
  WORLD_BOSS_INTERVAL_MS,
  WORLD_BOSS_MOUNT_DROP_CHANCE,
  WORLD_BOSS_ROTATION,
  WORLD_BOSS_TOP3_MOUNT_DROP_CHANCE,
  WORLD_BOSS_WARNING_MS
} from './worldBoss.js';
import {
  classifyMarketCategory,
  computeMarketPriceStats,
  computeMarketSalePayout,
  MARKET_LISTING_TTL_MS,
  MARKET_MAX_PRICE,
  MARKET_MIN_PRICE,
  MAX_BLOCKED_PLAYERS,
  MAX_MARKET_BUY_ORDERS_PER_PLAYER,
  MAX_MARKET_LISTINGS_PER_PLAYER,
  MAX_MARKET_RECENT_SALES,
  MAX_PLAYER_MAIL_INBOX,
  PLAYER_MAIL_POSTAGE_FEE
} from './market.js';
import { computeHiscoresSnapshot, HISCORE_CATEGORIES } from './hiscores.js';
import {
  buildTrialArenaMap,
  getTrialWaveConfig,
  isPointInTelegraph,
  TRIAL_GLACIER_MILESTONE_WAVE,
  TRIAL_INFERNAL_MILESTONE_WAVE,
  TRIAL_INTERMISSION_MS,
  TRIAL_MIN_LEVEL,
  TRIAL_MOUNT_UNLOCK_WAVE,
  TRIAL_SHOP_STOCK,
  TRIAL_SKIN_UNLOCK_WAVE,
  TRIAL_WAVE_TIME_LIMIT_MS,
  type TrialModifierDef
} from './trials.js';
import {
  buildMiniEventStatus,
  DAILY_BOUNTY_BONUS_REWARD,
  ensureDailyBountiesState,
  getUtcDateKey,
  MINI_EVENT_ACTIVE_MS,
  MINI_EVENT_COOLDOWN_MS,
  MINI_WORLD_EVENTS,
  scaleDailyBountyReward
} from './eventsAndBounties.js';
import {
  MAX_GEAR_LOADOUTS,
  type ActiveBuff,
  type ActiveCombatAction,
  type ActiveSkillKind,
  type ChatMessage,
  type ClassId,
  type ClientMessage,
  type CombatEffectEvent,
  type CombatFeelTuning,
  type CoreStatKey,
  type DailyBountyMetric,
  type DamageSkinId,
  type DeathRecapHit,
  type LfgActivityId,
  type DiaryStats,
  type Direction,
  type DuelRules,
  type EliteAffixId,
  type EmoteId,
  type EquipSlot,
  type FishingToolStyle,
  type FriendStatusEntry,
  type GearLoadoutPreset,
  type GroundAuraState,
  type GroundLoot,
  type GuildEmblem,
  type GuildHallUpgradeId,
  type GuildState,
  type GuildSummary,
  type HairStyleId,
  type HiscoreCategory,
  type HiscoresSnapshot,
  type ItemInstance,
  type MarketBuyOrder,
  type MarketListing,
  type MarketMailboxEntry,
  type MarketPersistState,
  type MarketSaleRecord,
  type MarketSnapshot,
  type MiniWorldEventStatus,
  type MonsterState,
  type MountId,
  type NpcDialogueChoice,
  type NpcDialoguePayload,
  type NpcState,
  type ObeliskState,
  type PartyReadyCheckActivity,
  type PartyState,
  type PendingGuildInvite,
  type PendingPartyInvite,
  type PendingTradeInvite,
  type PetId,
  type PlayerInspectSnapshot,
  type PlayerMailEntry,
  type PlayerState,
  type PqBonusChestState,
  type PqInstanceInfo,
  type ProjectileState,
  type PublicPlayer,
  MAX_QUEST_INVENTORY_SIZE,
  type QuestCompleteEvent,
  type QuestPouchItem,
  type QuestPropSnapshot,
  type Rarity,
  type ResourceNodeState,
  type ResourcePouchKind,
  type RiftInstanceInfo,
  type ScrollResult,
  type ServerMessage,
  type ShrineState,
  type SlayerUnlockId,
  type SpellBuffSpec,
  type SpellDef,
  type StatBlock,
  type SubClassId,
  type ToolBeltSlot,
  type TradeSessionState,
  type TradeSideState,
  type TrialArenaInfo,
  type TutorialMenuId,
  type TutorialStepId,
  type TutorialTownNpcId,
  type UpgradeResult,
  type TutorialDirection,
  type WorldBossStatus,
  type ZoneMapData,
  type ZoneSnapshot
} from './types.js';
import {
  getNextTutorialStep,
  isTutorialStepReadyToAck,
  isTutorialTownNpcId,
  isValenholdTutorialStep,
  isValidTutorialMenuId,
  isValidTutorialStepId,
  STARFALL_PRACTICE_TOOL_IDS,
  TUTORIAL_ATTACK_GOAL,
  TUTORIAL_COMBAT_ABILITY_GOAL,
  TUTORIAL_MOVE_DIR_THRESHOLD,
  TUTORIAL_MOVE_DIRECTIONS,
  TUTORIAL_STEP_REQUIREMENTS,
  TUTORIAL_TOWN_STOP_BY_NPC,
  TUTORIAL_TOWN_STOP_BY_STEP,
  TUTORIAL_TOWN_TOUR_STOPS
} from './tutorialGuide.js';
import {
  AUTO_GOLD_PICKUP_RADIUS,
  canFitItemInInventory,
  MAX_INVENTORY_SIZE
} from './inventoryUtils.js';

export type SendCallback = (msg: ServerMessage) => void;

interface ServerMonster extends MonsterState {
  homeX: number;
  homeY: number;
  lastMoveAt: number;
  lastAttackAt: number;
  lastTelegraphAt: number;
  lastChargeAt: number;
  lastMortarAt: number;
  bossPatternIdx: number;
  lastStaggerAt: number;
  lastStunAt: number;
  stanceEnteredAt?: number;
  threatTable: Map<string, number>;
  atkScale: number;
  chargeVx: number;
  chargeVy: number;
  chargeEndAt: number;
  chargeHitIds: Set<string>;
  volleyCount: number;
  respawnAt: number | null;
  idleTargetX: number | null;
  idleTargetY: number | null;
  idleWaitUntil: number;
  movePath: GridPoint[];
  movePathUpdatedAt: number;
  movePathGoalX: number;
  movePathGoalY: number;
  rangedHoldGround: boolean | null;
  returningToSpawn: boolean;
  lastResetRegenAt: number;
  lastComboAt?: number;
  lastStatusDotAt?: number;
  burnSourcePlayerId?: string | null;
  burnDamage?: number;
  poisonSourcePlayerId?: string | null;
  poisonDamage?: number;
  bleedSourcePlayerId?: string | null;
  bleedDamage?: number;
  worldBossBaseMaxHp?: number;
}

const SUBCLASS_RESPEC_GOLD_COST = 1500;
export const CONSUMABLE_RECOVERY_COOLDOWN_MS = 1500;
const INSTANCE_EMPTY_GRACE_MS = 75_000;

const FRONTIER_EXPEDITION_ZONES = new Set<string>([
  'sunscorched_dunes',
  'mirage_canyon',
  'frostpeak_summit',
  'glacier_ridge',
  'obsidian_caldera',
  'caldera_core'
]);

function getGroupHpMultiplier(participantCount: number): number {
  const n = Math.max(1, Math.floor(participantCount));
  if (n <= 1) return 1;
  if (n === 2) return 1.45;
  if (n === 3) return 1.85;
  if (n === 4) return 2.2;
  return Math.min(3.8, Number((2.2 + (n - 4) * 0.3).toFixed(2)));
}

const INTERRUPT_SPELLS = new Set<string>([
  'beginner_wild_swing',
  'knight_mystic_taunt',
  'knight_aegis_strike',
  'knight_crushing_breaker',
  'wizard_frost_nova',
  'ranger_piercing_shot',
  'paladin_holy_smite'
]);

const FIRE_COMBO_SPELLS = new Set<string>([
  'pyro_inferno_meteor',
  'pyro_cinder_nova',
  'wizard_starfall',
  'basic_wizard_firebolt',
  'basic_pyro_flare'
]);

const FROST_COMBO_SPELLS = new Set<string>([
  'wizard_frost_nova',
  'cryo_glacial_blizzard',
  'cryo_shatter_lance',
  'basic_cryo_lance'
]);

const POISON_COMBO_SPELLS = new Set<string>([
  'warden_venom_barrage',
  'warden_eclipse_snare',
  'ranger_volley',
  'basic_warden_twinshot'
]);

const RADIANT_COMBO_SPELLS = new Set<string>([
  'paladin_holy_smite',
  'paladin_aegis_consecration',
  'knight_radiant_cleave',
  'basic_paladin_smite'
]);

const BLEED_COMBO_SPELLS = new Set<string>([
  'berserker_crimson_rend',
  'berserker_whirlwind',
  'basic_berserker_cleave'
]);

const ARROW_BURST_SPELLS = new Set<string>([
  'sniper_deadeye_shot',
  'sniper_marked_barrage',
  'ranger_piercing_shot',
  'ranger_volley',
  'ranger_thorn_rain',
  'warden_venom_barrage'
]);

interface ServerProjectile extends ProjectileState {
  startX: number;
  startY: number;
  maxRange: number;
  traveled: number;
  powerMultiplier: number;
  extraCrit: number;
  attackPower: number;
  pierce: boolean;
  hitIds: Set<string>;
  sourceSpellId?: string;
  explodeAoeRadius?: number;
  explodeColor?: string;
  burstOnHitRadius?: number;
  burstOnHitColor?: string;
  burstOnHitMultiplier?: number;
  onHitShield?: number;
}

interface PqStageRuntime {
  stageIndex: number;
  zoneId: string;
  spawned: boolean;
  cleared: boolean;
  progress: number;
  goal: number;
  hint?: string;
  /** Stage 2: reliquaryId -> 'pass' | 'mimic' */
  reliquaryRewards?: Record<string, 'pass' | 'mimic'>;
  /** Stage 4: dark chamber progress */
  lanternsLit?: number;
  shadowKills?: number;
  /** Stage 5: 3 sorted indices (0..4) of the 5 Brass Floor Plates */
  weightSolution?: number[];
  /** Stage 5: counterweight toggle states when party < 3 */
  weightLocked?: boolean[];
  weightChecks?: number;
  /** Stage 6: 5 rows, each holds safe col index (0..2) */
  starSafeCols?: number[];
  starRowCleared?: boolean[];
  /** Stage 7: ordered chimes I -> II -> III */
  chimesNextOrder?: number;
  chimeStunUsed?: boolean;
}

interface PqRuntime {
  def: PqDefinition;
  instanceId: string;
  partyId: string | null;
  ownerPlayerId: string;
  participantCount: number;
  stageIndex: number;
  progress: number;
  expiresAt: number;
  completed: boolean;
  failed: boolean;
  returnAt: number | null;
  runeSolution?: number[];
  runeHint?: string;
  bonusRoomActive?: boolean;
  /** True for connected multi-zone PQs (e.g. 9-zone Fractured Belfry) */
  isMultiZone?: boolean;
  stageZoneIds?: string[];
  highestUnlockedStage?: number;
  stageRuntimes?: PqStageRuntime[];
  /** Timestamp when all players left this PQ instance (null while occupied) */
  emptySinceAt?: number | null;
}

interface RiftRuntime {
  tierConfig: RiftTierConfig;
  instanceId: string;
  seed: number;
  roomsCount: number;
  partyId: string | null;
  ownerPlayerId: string;
  participantCount: number;
  kills: number;
  killsRequired: number;
  bossDefeated: boolean;
  startedAt: number;
  expiresAt: number;
  completed: boolean;
  failed: boolean;
  returnAt: number | null;
  /** Timestamp when all players left this Rift instance (null while occupied) */
  emptySinceAt?: number | null;
}

interface TrialRuntime {
  instanceId: string;
  partyId: string | null;
  ownerPlayerId: string;
  participantCount: number;
  isSolo: boolean;
  wave: number;
  enemiesTotal: number;
  isBossWave: boolean;
  modifier: TrialModifierDef | null;
  startedAt: number;
  waveExpiresAt: number;
  nextWaveAt: number | null;
  failed: boolean;
  returnAt: number | null;
  totalKills: number;
}

interface ServerGroundAura extends GroundAuraState {
  buffSpec: SpellBuffSpec;
}

interface FishingSpotRuntimeState {
  homeX: number;
  homeY: number;
  candidates: GridPoint[];
  /** Armed lazily on first active zone tick or fishing resolution with real nowMs (0 = unarmed). */
  movesAt: number;
  catchesRemaining: number;
}

interface ZoneRuntime {
  id: string;
  map: ZoneMapData;
  monsters: Map<string, ServerMonster>;
  projectiles: Map<string, ServerProjectile>;
  loot: Map<string, GroundLoot>;
  obelisks: ObeliskState[];
  shrines: ShrineState[];
  pqBonusChests: PqBonusChestState[];
  groundAuras: ServerGroundAura[];
  resourceNodes: ResourceNodeState[];
  fishingSpotStates?: Map<string, FishingSpotRuntimeState>;
  pq: PqRuntime | null;
  /** 0-based chamber index when this zone is one connected room of a multi-zone PQ */
  pqStageIdx?: number;
  rift: RiftRuntime | null;
  trial: TrialRuntime | null;
  emptySinceMs?: number;
}

interface PendingInteraction {
  kind: 'npc' | 'obelisk' | 'shrine' | 'pq_chest' | 'portal' | 'loot' | 'node';
  id: string;
  destX?: number;
  destY?: number;
}

interface ServerFishingSession {
  sessionId: string;
  nodeId: string;
  fishTemplateId: string;
  toolStyle: FishingToolStyle;
  xp: number;
  startedAt: number;
  biteDelayMs: number;
  spotReqLevel: number;
  noBiteChance: number;
  willMissBite: boolean;
  escapeChance: number;
  willEscape: boolean;
}

interface ServerWoodcutSession {
  nodeId: string;
  mode: 'woodcutting' | 'mining' | 'herblore' | 'runecrafting';
  toolTemplateId: string;
  nextChopAt: number;
  chopIntervalMs: number;
  axeTier: number;
  reqLevel: number;
  consecutiveGlances: number;
  lastSweetSpotAt: number;
  sweetSpotHits: number;
}

interface ServerStationCraftSession {
  skill: 'cooking' | 'smithing' | 'fletching' | 'crafting' | 'herblore' | 'runecrafting';
  recipeId: string;
  nodeId: string;
  stationX: number;
  stationY: number;
  stationTier: number;
  total: number;
  completed: number;
  perItemMs: number;
  nextCompleteAt: number;
}

interface PendingBowShot {
  zoneId: string;
  fireAt: number;
  tx: number;
  ty: number;
  speed: number;
  style: ProjectileState['style'];
  radius: number;
  maxRange: number;
  shotCount: number;
  color: string;
  powerMultiplier: number;
  extraCrit: number;
  pierce: boolean;
  explodeAoeRadius?: number;
  explodeColor?: string;
  onHitShield?: number;
  targetId: string | null;
}

interface ServerPlayer {
  state: PlayerState;
  send: SendCallback;
  onDisplaced?: () => void;
  path: GridPoint[];
  stickVx: number;
  stickVy: number;
  lastMoveSeq: number;
  lastMoveSeqAtMs: number;
  lastMoveStepMs: number;
  zoneEpoch: number;
  dashVx: number;
  dashVy: number;
  dashSpeed: number;
  dashUntil: number;
  pendingFrostWake: boolean;
  lastCounterWaveAt: number;
  lastMoveAt: number;
  lastManualMoveAt: number;
  lastTeleportAt: number;
  lastRegenAt: number;
  lastCombatAt: number;
  lastConsumableUseAt?: number;
  lastPetAutoFeedAt?: number;
  lastOutOfAmmoToastAt?: number;
  starlightEmpoweredUntil?: number;
  pendingInteraction: PendingInteraction | null;
  fishingSession: ServerFishingSession | null;
  consecutiveFishEscapes?: number;
  woodcutSession: ServerWoodcutSession | null;
  craftSession: ServerStationCraftSession | null;
  attackHeld: boolean;
  pendingAttack: boolean;
  pendingAttackExpiresAt: number;
  attackPressedAt: number;
  pendingBowShot: PendingBowShot | null;
  manualAimActive: boolean;
  manualAimX: number;
  manualAimY: number;
  comboStep: number;
  comboExpiresAt: number;
  lastInventoryFullNoticeAt: number;
  lastLockedPortalNoticeAt: number;
  lastMountWarnAt: number;
  lastEmoteAt: number;
  instanceCreateTimestamps?: number[];
  chatTimestamps?: number[];
  lastChatText?: string;
  lastChatAt?: number;
  reportTimestamps?: number[];
  dirtySave: boolean;
  lastSentGuildDirRev?: number;
  lastTickZoneId?: string;
  lastTickResourceNodesSig?: string;
  lastTickWorldBossSig?: string;
  lastTickMiniEventSig?: string;
  lastTickQuestPropsSig?: string;
  lastTickPartiesSig?: string;
  lastTickGuildSig?: string;
  lastTickFriendsSig?: string;
  lastTickInvitesSig?: string;
  lastTickHeavySelfSig?: string;
  lastTickInvSig?: string;
  lastTickEquipSig?: string;
  lastTickSkillsSig?: string;
  lastTickProgressSig?: string;
  recentDamageHits: DeathRecapHit[];
  lastContactDamageAt: number;
}

const MOVE_INTERVAL_MS = 360;
export const GROUND_LOOT_TTL_MS = 60_000;
const LOOT_TTL_MS = GROUND_LOOT_TTL_MS;
const AUTO_INVENTORY_FULL_COOLDOWN_MS = 3000;
const MANUAL_INVENTORY_FULL_COOLDOWN_MS = 350;
const MAX_ACTIVE_INSTANCES = 48;
const INSTANCE_CREATE_WINDOW_MS = 10_000;
const INSTANCE_CREATE_MAX_PER_WINDOW = 4;
const GUILD_HALL_EMPTY_REAP_MS = 60_000;
const MAIL_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const CLAIMED_MAIL_TTL_MS = 14 * 24 * 60 * 60 * 1000;

const AURA_BUFF_IDS = new Set<string>(
  Object.values(SPELLS)
    .filter((spell) => spell.kind === 'aura_circle' && spell.buffSpec)
    .map((spell) => spell.buffSpec!.id)
);

const MAX_FRIENDS_LIST = 40;
const MAX_TRADE_ITEMS = 8;
const TRADE_INVITE_TTL_MS = 45_000;
const TRADE_MAX_DISTANCE = 10;

interface LockedTradeItemSnapshot {
  itemId: string;
  templateId: string;
  quantity: number;
  upgradeLevel: number;
}

interface ServerTradeSide {
  playerId: string;
  gold: number;
  itemIds: string[];
  lockedSnapshots?: LockedTradeItemSnapshot[];
  locked: boolean;
  confirmed: boolean;
}

interface ServerTradeSession {
  id: string;
  zoneId: string;
  revision: number;
  sideA: ServerTradeSide;
  sideB: ServerTradeSide;
  createdAt: number;
}

const PARTY_READY_CHECK_DURATION_MS = 25_000;

// Explicit allowlist of actions permitted during an active Trade (prevents bait-and-switch exploits via any new/vault/mail action)
const TRADE_ALLOWED_ACTIONS = new Set<ClientMessage['type']>([
  'ping',
  'chat',
  'whisper',
  'move_to',
  'step',
  'move_vec',
  'move_stick',
  'use_portal',
  'trade_toggle_item',
  'trade_set_gold',
  'trade_lock',
  'trade_confirm',
  'trade_cancel',
  'inspect_player',
  'hiscores_query',
  'market_query',
  'mail_query',
  'friend_add',
  'friend_remove',
  'player_block',
  'player_unblock',
  'player_report',
  'pin_quest'
]);

const CHAT_RATE_WINDOW_MS = 8_000;
const CHAT_RATE_MAX_MESSAGES = 5;
const CHAT_DUPLICATE_COOLDOWN_MS = 1_500;
const REPORT_COOLDOWN_MS = 10_000;
const REPORT_HOURLY_WINDOW_MS = 3_600_000;
const REPORT_HOURLY_MAX = 10;

interface ServerDuelSession {
  id: string;
  p1Id: string;
  p2Id: string;
  startsAt: number;
  lastCountdownSec: number;
  rules?: DuelRules;
  escrowedWagerGold?: number;
}

export interface GameWorldOptions {
  /** Global character XP multiplier (defaults to 1; playtest/test servers can raise e.g. 10 for fast Lv.1->35 testing). */
  xpMultiplier?: number;
  /** Global combat & life skill XP multiplier (defaults to 1; playtest/test servers can raise e.g. 4). */
  skillXpMultiplier?: number;
  /** Optional persistence hook invoked whenever a player submits a moderation report. */
  onPlayerReport?: (report: PlayerReportRecord) => void | Promise<void>;
}

export const PARTY_RECONNECT_GRACE_MS = 45_000;

export const MODERATOR_FAST_CHAR_XP_MULT = 5;
export const MODERATOR_FAST_SKILL_XP_MULT = 3;

export class GameWorld {
  private readonly zones = new Map<string, ZoneRuntime>();
  private readonly players = new Map<string, ServerPlayer>();
  private readonly knownCharacterNames = new Map<string, string>();
  private readonly knownBlockedByName = new Map<string, Set<string>>();
  private readonly parties = new Map<string, PartyState>();
  private readonly recentPartyByPlayerId = new Map<string, { partyId: string; expiresAt: number }>();
  private readonly guilds = new Map<string, GuildState>();
  private readonly sharedBanks = new Map<string, ItemInstance[]>();
  private readonly recentReports: PlayerReportRecord[] = [];
  public onPlayerReport?: (report: PlayerReportRecord) => void | Promise<void>;
  private guildsDirty = false;
  private dirtyGuildIds = new Set<string>();
  private deletedGuildIds = new Set<string>();
  private guildDirectoryRevision = 1;
  private guildDirectoryFingerprint = '';
  private cachedGuildDirectory: GuildSummary[] = [];
  private marketListings: MarketListing[] = [];
  private marketBuyOrders: MarketBuyOrder[] = [];
  private marketMailbox: MarketMailboxEntry[] = [];
  private marketRecentSales: MarketSaleRecord[] = [];
  private playerMail: PlayerMailEntry[] = [];
  private lastMarketSweepAt = 0;
  private marketDirty = false;
  private activeFlushPromise: Promise<void> | null = null;
  private worldBossRotationIdx = 0;
  private worldBossState: 'cooldown' | 'upcoming' | 'active' = 'cooldown';
  private worldBossNextSpawnAt = Date.now() + WORLD_BOSS_INITIAL_DELAY_MS;
  private worldBossStartsAt = 0;
  private worldBossExpiresAt = 0;
  private worldBossMonsterId: string | null = null;
  private worldBossZoneId: string | null = null;
  private worldBossWarned = false;
  private readonly worldBossDamage = new Map<string, { playerId: string; name: string; damage: number }>();
  private miniEventIdx = 0;
  private miniEventState: 'active' | 'cooldown' = 'active';
  private miniEventEndsAt = Date.now() + MINI_EVENT_ACTIVE_MS;
  private miniEventNextStartsAt = Date.now() + MINI_EVENT_ACTIVE_MS + MINI_EVENT_COOLDOWN_MS;
  private readonly pendingPartyInvites = new Map<string, PendingPartyInvite[]>();
  private readonly pendingGuildInvites = new Map<string, PendingGuildInvite[]>();
  private readonly pendingTradeInvites = new Map<string, PendingTradeInvite[]>();
  private readonly activeTradesByPlayer = new Map<string, ServerTradeSession>();
  private readonly pendingDuelInvites = new Map<
    string,
    { requesterId: string; targetId: string; expiresAt: number; rules?: DuelRules }
  >();
  private readonly activeDuels = new Map<string, ServerDuelSession>();
  private readonly pendingZoneEffects = new Map<string, CombatEffectEvent[]>();
  private tickHandle: ReturnType<typeof setInterval> | null = null;
  private saveHandle: ReturnType<typeof setInterval> | null = null;
  private isFlushingSaves = false;
  private hiscoresSavedCache: { fetchedAt: number; players: PlayerState[] } | null = null;
  private hiscoresFetchPromise: Promise<PlayerState[]> | null = null;
  private lastTickMs = 0;
  private readonly startedAt = Date.now();
  readonly xpMultiplier: number;
  readonly skillXpMultiplier: number;

  constructor(
    private readonly store: CharacterStore,
    private readonly rng: () => number = Math.random,
    options?: GameWorldOptions
  ) {
    const rawXp = Number(options?.xpMultiplier ?? 1);
    const rawSkill = Number(options?.skillXpMultiplier ?? 1);
    this.xpMultiplier = Number.isFinite(rawXp) && rawXp > 0 ? Math.min(100, rawXp) : 1;
    this.skillXpMultiplier = Number.isFinite(rawSkill) && rawSkill > 0 ? Math.min(100, rawSkill) : 1;
    this.onPlayerReport = options?.onPlayerReport;
    this.initOverworldZones();
  }

  public getRecentPlayerReports(): PlayerReportRecord[] {
    return structuredClone(this.recentReports);
  }

  private getEffectiveCharXpMult(player?: PlayerState | null): number {
    if (player?.isModerator && player?.fastXpEnabled) {
      return Math.max(this.xpMultiplier, MODERATOR_FAST_CHAR_XP_MULT);
    }
    return this.xpMultiplier;
  }

  private getEffectiveSkillXpMult(player?: PlayerState | null): number {
    if (player?.isModerator && player?.fastXpEnabled) {
      return Math.max(this.skillXpMultiplier, MODERATOR_FAST_SKILL_XP_MULT);
    }
    return this.skillXpMultiplier;
  }

  private scaleCharXp(baseAmount: number, player: PlayerState): number {
    if (baseAmount <= 0) return 0;
    return Math.max(1, Math.round(baseAmount * this.getEffectiveCharXpMult(player)));
  }

  private scaleSkillXp(baseAmount: number, player: PlayerState): number {
    if (baseAmount <= 0) return 0;
    return Math.max(1, Math.round(baseAmount * this.getEffectiveSkillXpMult(player)));
  }

  async init(): Promise<void> {
    if (this.store.loadGuilds) {
      const loaded = await this.store.loadGuilds();
      this.guilds.clear();
      for (const g of loaded) {
        g.members = (g.members ?? []).map((m) => ({ ...m, online: false }));
        this.guilds.set(g.id, g);
      }
    }
    if (this.store.loadMarket) {
      const market = await this.store.loadMarket();
      this.marketListings = Array.isArray(market.listings) ? market.listings : [];
      this.marketBuyOrders = Array.isArray(market.buyOrders) ? market.buyOrders : [];
      this.marketMailbox = Array.isArray(market.mailbox) ? market.mailbox : [];
      this.marketRecentSales = Array.isArray(market.recentSales) ? market.recentSales : [];
      this.playerMail = Array.isArray(market.playerMail) ? market.playerMail : [];
    }
    if (this.store.listAllCharacters) {
      const savedChars = await this.store.listAllCharacters();
      for (const ch of savedChars) {
        if (ch?.name) {
          this.knownCharacterNames.set(ch.name.trim().toLowerCase(), ch.name);
          this.syncKnownBlockedNames(ch.name, ch.blockedNames);
        }
      }
    }
  }

  private initOverworldZones(): void {
    const staticBlueprints: Array<[string, ZoneBlueprint]> = [
      ...Object.entries(OVERWORLD_BLUEPRINTS),
      ...Object.entries(INTERIOR_BLUEPRINTS),
      ...Object.entries(LAIR_BLUEPRINTS),
      ...Object.entries(TUTORIAL_BLUEPRINTS)
    ];
    for (const [zoneId, bp] of staticBlueprints) {
      const runtime: ZoneRuntime = {
        id: zoneId,
        map: structuredClone(bp.map),
        monsters: new Map(),
        projectiles: new Map(),
        loot: new Map(),
        obelisks: structuredClone(bp.map.obelisks ?? []),
        shrines: structuredClone(bp.map.shrines ?? []),
        pqBonusChests: [],
        groundAuras: [],
        resourceNodes: structuredClone(bp.map.resourceNodes ?? []),
        pq: null,
        rift: null,
        trial: null
      };
      for (const node of runtime.resourceNodes) {
        this.rollInitialNodeHp(node);
      }
      this.initZoneFishingSpots(runtime, true);
      for (const sp of bp.spawns) {
        this.spawnMonsterInZone(runtime, sp.templateId, sp.x, sp.y);
      }
      this.zones.set(zoneId, runtime);
    }
  }

  private static readonly fishingSpotCandidateCache = new Map<string, GridPoint[]>();

  private initZoneFishingSpots(zone: ZoneRuntime, useStaticCache = false): void {
    const spots = zone.resourceNodes.filter((n) => n.kind === 'fishing_spot');
    if (spots.length === 0) return;
    const states = new Map<string, FishingSpotRuntimeState>();
    for (const node of spots) {
      const cacheKey = `${zone.id}:${Math.round(node.x)},${Math.round(node.y)}:${FISHING_SPOT_ROAM_RADIUS}`;
      let candidates = useStaticCache ? GameWorld.fishingSpotCandidateCache.get(cacheKey) : undefined;
      if (!candidates) {
        candidates = computeFishingSpotMoveCandidates(zone.map, node.x, node.y, FISHING_SPOT_ROAM_RADIUS);
        if (useStaticCache) {
          GameWorld.fishingSpotCandidateCache.set(cacheKey, candidates);
        }
      }
      states.set(node.id, {
        homeX: node.x,
        homeY: node.y,
        candidates,
        movesAt: 0,
        catchesRemaining: rollFishingSpotCatchBudget(this.rng)
      });
    }
    zone.fishingSpotStates = states;
  }

  private describeDirectionHint(dx: number, dy: number): string {
    if (Math.hypot(dx, dy) < 0.5) return 'nearby';
    const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (deg >= -22.5 && deg < 22.5) return 'east';
    if (deg >= 22.5 && deg < 67.5) return 'southeast';
    if (deg >= 67.5 && deg < 112.5) return 'south';
    if (deg >= 112.5 && deg < 157.5) return 'southwest';
    if (deg >= 157.5 || deg < -157.5) return 'west';
    if (deg >= -157.5 && deg < -112.5) return 'northwest';
    if (deg >= -112.5 && deg < -67.5) return 'north';
    return 'northeast';
  }

  private relocateFishingSpot(
    zone: ZoneRuntime,
    node: ResourceNodeState,
    nowMs: number,
    zonePlayers?: ServerPlayer[],
    excludeCaughtPlayerId?: string
  ): boolean {
    const spotState = zone.fishingSpotStates?.get(node.id);
    if (!spotState) return false;

    spotState.movesAt = nowMs + rollFishingSpotMoveDelayMs(this.rng);
    spotState.catchesRemaining = rollFishingSpotCatchBudget(this.rng);

    if (spotState.candidates.length < 2) return false;

    const oldX = node.x;
    const oldY = node.y;
    const otherNodes = zone.resourceNodes.filter((n) => n.id !== node.id);
    const otherFishingSpots = otherNodes.filter((n) => n.kind === 'fishing_spot');

    const unoccupied = spotState.candidates.filter(
      (c) =>
        !(c.x === oldX && c.y === oldY) &&
        !otherNodes.some((o) => Math.hypot(o.x - c.x, o.y - c.y) < 1.1)
    );
    if (unoccupied.length === 0) return false;

    // Prefer visibly distinct shoreline shifts well-spaced from neighboring shoals
    const wellSpaced = unoccupied.filter(
      (c) =>
        Math.hypot(c.x - oldX, c.y - oldY) >= 1.5 &&
        !otherFishingSpots.some((o) => Math.hypot(o.x - c.x, o.y - c.y) < 1.8)
    );
    const spacedFromPeers =
      wellSpaced.length > 0
        ? wellSpaced
        : unoccupied.filter((c) => !otherFishingSpots.some((o) => Math.hypot(o.x - c.x, o.y - c.y) < 1.8));
    const pool = spacedFromPeers.length > 0 ? spacedFromPeers : unoccupied;
    const next = pool[Math.floor(this.rng() * pool.length)]!;

    node.x = next.x;
    node.y = next.y;

    this.emitEffect(zone.id, {
      kind: 'splash',
      fromX: oldX,
      fromY: oldY,
      toX: oldX,
      toY: oldY,
      text: 'SHOAL MOVED!',
      color: '#7dd3fc',
      timestamp: nowMs
    });
    this.emitEffect(zone.id, {
      kind: 'splash',
      fromX: oldX,
      fromY: oldY,
      toX: next.x,
      toY: next.y,
      text: '',
      color: '#bae6fd',
      timestamp: nowMs
    });

    const spotLabel = node.name.replace(/\s*\([^)]*\)\s*$/, '').trim() || 'fishing spot';
    const dirHint = this.describeDirectionHint(next.x - oldX, next.y - oldY);
    const playersInZone =
      zonePlayers ?? Array.from(this.players.values()).filter((p) => p.state.zoneId === zone.id);

    for (const sp of playersInZone) {
      if (excludeCaughtPlayerId && sp.state.id === excludeCaughtPlayerId) {
        sp.send({
          type: 'toast',
          text: `The ${spotLabel} shifted ${dirHint} along the water!`,
          tone: 'info'
        });
        continue;
      }
      if (
        sp.fishingSession?.nodeId === node.id ||
        (sp.state.activeSkill === 'fishing' && sp.state.skillNodeId === node.id)
      ) {
        this.cancelActiveSkilling(sp, false);
        sp.send({ type: 'fishing_end', reason: 'moved' });
        sp.send({
          type: 'toast',
          text: `The ${spotLabel} shifted ${dirHint} along the water!`,
          tone: 'info'
        });
        continue;
      }
      if (sp.pendingInteraction?.kind === 'node' && sp.pendingInteraction.id === node.id) {
        const dest =
          findBestResourceGatherSpot(zone.map, node, sp.state.x, sp.state.y) ??
          this.findClosestWalkableAdjacent(zone, node.x, node.y, sp.state.x, sp.state.y);
        const path = dest ? findPath(zone.map, sp.state.x, sp.state.y, dest.x, dest.y) : [];
        if (dest && (path.length > 0 || Math.hypot(sp.state.x - node.x, sp.state.y - node.y) <= getResourceNodeInteractRange(node.kind))) {
          sp.pendingInteraction = { kind: 'node', id: node.id, destX: dest.x, destY: dest.y };
          sp.path = path;
          sp.send({
            type: 'toast',
            text: `The ${spotLabel} shifted ${dirHint} — heading to its new spot!`,
            tone: 'info'
          });
        } else {
          sp.pendingInteraction = null;
          sp.path = [];
        }
      }
    }

    return true;
  }

  private rollInitialNodeHp(node: ResourceNodeState): void {
    if (node.kind === 'tree') {
      const def = WOODCUTTING_TREE_TIERS[node.tierId] ?? WOODCUTTING_TREE_TIERS.oak_tree;
      const hp = rollTreeLogReserve(def, this.rng);
      node.maxHp = hp;
      node.hp = hp;
    } else if (node.kind === 'ore_vein') {
      const def = MINING_ORE_TIERS[node.tierId] ?? MINING_ORE_TIERS.copper_vein;
      const hp = rollNodeToughness(def.maxHp, 'mining', this.rng);
      node.maxHp = hp;
      node.hp = hp;
    } else if (node.kind === 'herb_patch') {
      const hp = rollNodeToughness(2, 'herblore', this.rng);
      node.maxHp = hp;
      node.hp = hp;
    } else if (node.kind === 'rune_essence_rock') {
      const hp = rollNodeToughness(3, 'runecrafting', this.rng);
      node.maxHp = hp;
      node.hp = hp;
    }
  }

  private spawnMonsterInZone(
    zone: ZoneRuntime,
    templateId: string,
    x: number,
    y: number,
    opts?: {
      isElite?: boolean;
      isBoss?: boolean;
      isSuperior?: boolean;
      isWorldBoss?: boolean;
      customName?: string;
      affixes?: EliteAffixId[];
      isTreasureGoblin?: boolean;
      hpScale?: number;
      atkScale?: number;
      levelOverride?: number;
    }
  ): ServerMonster | null {
    const tpl = MONSTER_TEMPLATES[templateId];
    if (!tpl) return null;
    const id = `mon_${generateId().slice(0, 8)}`;
    const isElite = Boolean(opts?.isElite);
    const isSuperior = Boolean(opts?.isSuperior);
    const isWorldBoss = Boolean(opts?.isWorldBoss);
    const isBoss = Boolean(opts?.isBoss || tpl.isBoss || isWorldBoss);
    const isTreasureGoblin = Boolean(opts?.isTreasureGoblin || templateId === 'treasure_goblin');
    const affixes = opts?.affixes && opts.affixes.length > 0 ? [...opts.affixes] : undefined;
    const hpScale = (opts?.hpScale ?? 1) * (isSuperior ? 2.8 : isElite && !isBoss ? 1.65 : 1);
    const atkScale = (opts?.atkScale ?? 1) * (isSuperior ? 1.35 : isElite && !isBoss ? 1.25 : 1);
    const maxHp = Math.max(10, Math.round(tpl.maxHp * hpScale));
    const eliteShieldHp = affixes?.includes('shielded') ? Math.round(maxHp * 0.35) : undefined;
    const displayName =
      opts?.customName
        ? opts.customName
        : isSuperior
          ? `Superior ${tpl.name}`
          : isBoss && zone.trial
            ? `Arena Champion ${tpl.name}`
            : isElite && !isBoss
              ? `Champion ${tpl.name}`
              : tpl.isBoss && zone.rift
                ? `Rift Guardian ${tpl.name}`
                : tpl.name;

    const baseLevel =
      typeof opts?.levelOverride === 'number'
        ? Math.max(1, Math.round(opts.levelOverride))
        : tpl.level +
          (isSuperior ? 2 : 0) +
          (zone.rift ? Math.max(0, zone.rift.tierConfig.tier - 1) : 0) +
          (zone.trial ? Math.max(0, zone.trial.wave - 1) : 0);

    const mon: ServerMonster = {
      id,
      templateId: tpl.id,
      name: displayName,
      x,
      y,
      homeX: x,
      homeY: y,
      dir: 'down',
      hp: maxHp,
      maxHp,
      level: baseLevel,
      isBoss,
      isWorldBoss: isWorldBoss || undefined,
      isTrainingDummy: Boolean(tpl.isTrainingDummy),
      isElite: isElite || undefined,
      isSuperior: isSuperior || undefined,
      affixes,
      eliteShieldHp,
      isTreasureGoblin: isTreasureGoblin || undefined,
      sprite: tpl.sprite,
      targetPlayerId: null,
      telegraph: null,
      attackAnimUntil: 0,
      attackDirX: 1,
      attackDirY: 0,
      attackStyle: undefined,
      chargeState: null,
      hitAnimUntil: 0,
      hitDirX: 0,
      hitDirY: 0,
      hitHeavy: false,
      hitStutterUntil: 0,
      staggeredUntil: 0,
      stunnedUntil: 0,
      tauntedById: null,
      tauntUntil: 0,
      lastMoveAt: 0,
      lastAttackAt: 0,
      lastTelegraphAt: 0,
      lastChargeAt: 0,
      lastMortarAt: 0,
      bossPatternIdx: 0,
      lastStaggerAt: 0,
      lastStunAt: 0,
      threatTable: new Map<string, number>(),
      atkScale,
      chargeVx: 0,
      chargeVy: 0,
      chargeEndAt: 0,
      chargeHitIds: new Set<string>(),
      volleyCount: 0,
      respawnAt: null,
      idleTargetX: null,
      idleTargetY: null,
      idleWaitUntil: 0,
      movePath: [],
      movePathUpdatedAt: 0,
      movePathGoalX: x,
      movePathGoalY: y,
      rangedHoldGround: null,
      returningToSpawn: false,
      lastResetRegenAt: 0,
      bossPhase: isBoss ? 1 : undefined,
      lastComboAt: 0
    };
    zone.monsters.set(id, mon);
    return mon;
  }

  start(tickMs = 100): void {
    if (this.tickHandle) return;
    this.tickHandle = setInterval(() => this.tick(Date.now()), tickMs);
    this.saveHandle = setInterval(() => {
      void this.flushDirtySaves();
    }, 6_000);
  }

  stop(): void {
    if (this.tickHandle) {
      clearInterval(this.tickHandle);
      this.tickHandle = null;
    }
    if (this.saveHandle) {
      clearInterval(this.saveHandle);
      this.saveHandle = null;
    }
  }

  getStats() {
    const pqIds = new Set<string>();
    for (const z of this.zones.values()) {
      if (z.pq) pqIds.add(z.pq.instanceId);
    }
    return {
      onlinePlayers: this.players.size,
      activeParties: this.parties.size,
      activePqInstances: pqIds.size,
      uptimeSeconds: Math.floor((Date.now() - this.startedAt) / 1000)
    };
  }

  private getSharedBankKey(state: Pick<PlayerState, 'id' | 'accountId'>): string {
    return state.accountId || state.id;
  }

  private async ensureSharedBankLoaded(vaultKey: string): Promise<ItemInstance[]> {
    const existing = this.sharedBanks.get(vaultKey);
    if (existing) return existing;
    const loaded = this.store.loadSharedBank ? await this.store.loadSharedBank(vaultKey) : [];
    const cloned = Array.isArray(loaded) ? structuredClone(loaded) : [];
    this.sharedBanks.set(vaultKey, cloned);
    return cloned;
  }

  private persistPlayerEager(sp: ServerPlayer): void {
    sp.dirtySave = false;
    const snapshot = structuredClone(sp.state);
    void this.store.save(snapshot).catch((err) => {
      sp.dirtySave = true;
      console.error(`[GameWorld] Failed eager save for ${sp.state.name}:`, err);
    });
  }

  private persistSharedBank(vaultKey: string): void {
    const items = this.sharedBanks.get(vaultKey) ?? [];
    if (this.store.saveSharedBank) {
      void this.store.saveSharedBank(vaultKey, structuredClone(items)).catch((err) => {
        console.error(`[GameWorld] Failed to save shared bank (${vaultKey}):`, err);
      });
    }
  }

  private persistGuildsEager(guildId?: string, deleted = false): void {
    if (guildId) {
      this.markGuildDirty(guildId, deleted);
    } else {
      this.guildsDirty = true;
    }
    if (this.store.saveDirtyGuilds && (this.dirtyGuildIds.size > 0 || this.deletedGuildIds.size > 0)) {
      const dirtyIds = Array.from(this.dirtyGuildIds);
      const deleteIds = Array.from(this.deletedGuildIds);
      this.guildsDirty = false;
      this.dirtyGuildIds.clear();
      this.deletedGuildIds.clear();
      const upserts: GuildState[] = [];
      for (const gid of dirtyIds) {
        const g = this.guilds.get(gid);
        if (g) upserts.push(structuredClone(g));
      }
      if (upserts.length > 0 || deleteIds.length > 0) {
        void this.store.saveDirtyGuilds(upserts, deleteIds).catch((err) => {
          this.guildsDirty = true;
          for (const gid of dirtyIds) this.dirtyGuildIds.add(gid);
          for (const gid of deleteIds) this.deletedGuildIds.add(gid);
          console.error('[GameWorld] Failed to save guilds eagerly:', err);
        });
      }
    } else if (this.store.saveGuilds) {
      const snapshot = structuredClone(Array.from(this.guilds.values()));
      this.guildsDirty = false;
      this.dirtyGuildIds.clear();
      this.deletedGuildIds.clear();
      void this.store.saveGuilds(snapshot).catch((err) => {
        this.guildsDirty = true;
        console.error('[GameWorld] Failed to save guilds eagerly:', err);
      });
    }
  }

  public registerKnownCharacterName(name: string): void {
    const trimmed = typeof name === 'string' ? name.trim() : '';
    if (trimmed.length > 0) {
      this.knownCharacterNames.set(trimmed.toLowerCase(), trimmed);
    }
  }

  private syncKnownBlockedNames(name: string, blockedNames?: string[]): void {
    const trimmed = typeof name === 'string' ? name.trim() : '';
    if (!trimmed) return;
    const set = new Set<string>();
    if (Array.isArray(blockedNames)) {
      for (const b of blockedNames) {
        if (typeof b === 'string' && b.trim()) {
          set.add(b.trim().toLowerCase());
        }
      }
    }
    this.knownBlockedByName.set(trimmed.toLowerCase(), set);
  }

  public cleanupDeletedCharacter(charId: string, charName?: string): void {
    const nowMs = Date.now();
    this.recentPartyByPlayerId.delete(charId);
    if (charName) {
      const lower = charName.trim().toLowerCase();
      this.knownCharacterNames.delete(lower);
      this.knownBlockedByName.delete(lower);
    }

    let guildMutated = false;
    for (const guild of Array.from(this.guilds.values())) {
      const hadMember = guild.members.some((m) => m.id === charId);
      if (!hadMember && guild.leaderId !== charId) continue;
      guild.members = guild.members.filter((m) => m.id !== charId);
      guildMutated = true;
      const hallId = `guild_hall_${guild.id}`;
      if (guild.members.length === 0) {
        this.guilds.delete(guild.id);
        this.markGuildDirty(guild.id, true);
        if (this.zones.has(hallId)) {
          const town = OVERWORLD_BLUEPRINTS.valenhold.map;
          for (const occupant of this.players.values()) {
            if (occupant.state.zoneId === hallId) {
              this.teleportPlayer(occupant, 'valenhold', town.spawnX, town.spawnY, nowMs);
            }
          }
          this.zones.delete(hallId);
        }
      } else {
        if (guild.leaderId === charId) {
          const nextLeader = guild.members.find((m) => m.rank === 'officer') ?? guild.members[0];
          guild.leaderId = nextLeader.id;
          nextLeader.rank = 'leader';
          this.broadcastGuildToast(guild, `${nextLeader.name} is now the Guild Leader of ${guild.name}.`, 'info');
        }
        this.markGuildDirty(guild.id);
      }
    }
    if (guildMutated) {
      this.persistGuildsEager();
    }

    const listingsBefore = this.marketListings.length;
    const ordersBefore = this.marketBuyOrders.length;
    const mailboxBefore = this.marketMailbox.length;
    const playerMailBefore = this.playerMail.length;
    const lowerDeletedName = charName ? charName.trim().toLowerCase() : '';
    this.marketListings = this.marketListings.filter((l) => l.sellerId !== charId);
    this.marketBuyOrders = this.marketBuyOrders.filter((o) => o.buyerId !== charId);
    this.marketMailbox = this.marketMailbox.filter((m) => m.recipientId !== charId);
    this.playerMail = this.playerMail.filter(
      (m) =>
        m.senderId !== charId &&
        (!lowerDeletedName ||
          (m.recipientName.trim().toLowerCase() !== lowerDeletedName &&
            m.senderName.trim().toLowerCase() !== lowerDeletedName))
    );
    if (
      this.marketListings.length !== listingsBefore ||
      this.marketBuyOrders.length !== ordersBefore ||
      this.marketMailbox.length !== mailboxBefore ||
      this.playerMail.length !== playerMailBefore
    ) {
      this.persistMarket();
    }

    this.hiscoresSavedCache = null;
  }

  public evictSharedBank(accountId: string): void {
    this.sharedBanks.delete(accountId);
  }

  private evictSharedBankIfUnused(vaultKey: string): void {
    for (const sp of this.players.values()) {
      if (this.getSharedBankKey(sp.state) === vaultKey) return;
    }
    this.sharedBanks.delete(vaultKey);
  }

  private getUnreadMarketMailCount(playerId: string): number {
    let count = 0;
    for (const m of this.marketMailbox) {
      if (m.recipientId === playerId) count += 1;
    }
    return count;
  }

  async addPlayer(
    rawName: string,
    classId: ClassId,
    send: SendCallback,
    options?: { startOnTutorial?: boolean; skipTutorial?: boolean }
  ): Promise<PlayerState> {
    const name = sanitizeName(rawName);
    for (const existing of this.players.values()) {
      if (existing.state.name.toLowerCase() === name.toLowerCase()) {
        existing.send({ type: 'error', message: 'Signed in from another session.' });
        await this.removePlayer(existing.state.id);
      }
    }

    let state = await this.store.load(name);
    const isReturning = state !== null;
    if (!state) {
      state = createNewPlayer(name, classId, options);
      await this.store.save(state);
    }

    await this.ensureSharedBankLoaded(this.getSharedBankKey(state));
    return this.attachPlayerSession(state, send, isReturning);
  }

  async addLoadedPlayer(
    state: PlayerState,
    send: SendCallback,
    options?: { isReturning?: boolean; onDisplaced?: () => void }
  ): Promise<PlayerState> {
    let sameCharSession: ServerPlayer | null = null;

    for (const existing of Array.from(this.players.values())) {
      const sameAccount =
        Boolean(state.accountId) &&
        Boolean(existing.state.accountId) &&
        existing.state.accountId === state.accountId;
      const sameId = existing.state.id === state.id;
      const sameName = existing.state.name.toLowerCase() === state.name.toLowerCase();

      if (sameId && sameAccount) {
        sameCharSession = existing;
        continue;
      }

      if (sameAccount || sameId || sameName) {
        existing.send({ type: 'error', message: 'Your account signed in from another session.' });
        existing.onDisplaced?.();
        await this.removePlayer(existing.state.id);
      }
    }

    const vaultKey = this.getSharedBankKey(state);
    const sharedItems = await this.ensureSharedBankLoaded(vaultKey);

    // Seamless session resume: same character reconnected before the old mobile/zombie socket closed.
    // Preserve live in-memory position, HP/MP, loot, and party instead of rolling back to an older save!
    if (sameCharSession) {
      const oldDisplaced = sameCharSession.onDisplaced;
      sameCharSession.send = send;
      sameCharSession.onDisplaced = options?.onDisplaced;
      sameCharSession.path = [];
      sameCharSession.stickVx = 0;
      sameCharSession.stickVy = 0;
      sameCharSession.lastMoveSeq = 0;
      sameCharSession.lastMoveSeqAtMs = 0;
      sameCharSession.lastMoveStepMs = 0;
      sameCharSession.zoneEpoch = (sameCharSession.zoneEpoch || 0) + 1;
      sameCharSession.pendingInteraction = null;
      this.cancelActiveSkilling(sameCharSession, false);
      sameCharSession.attackHeld = false;
      sameCharSession.pendingAttack = false;
      sameCharSession.pendingAttackExpiresAt = 0;
      sameCharSession.manualAimActive = false;
      sameCharSession.manualAimX = 0;
      sameCharSession.manualAimY = 0;
      sameCharSession.state.isAttacking = false;
      sameCharSession.state.sharedBank = structuredClone(sharedItems);
      sameCharSession.state.unreadMarketMailCount = this.getUnreadMarketMailCount(sameCharSession.state.id);
      sameCharSession.state.unreadPlayerMailCount = this.getUnreadPlayerMailCount(sameCharSession.state.name);

      oldDisplaced?.();

      const resumeNow = Date.now();
      const existingResumeZone = this.zones.get(sameCharSession.state.zoneId);
      const zone = existingResumeZone ?? this.zones.get('valenhold')!;
      if (!existingResumeZone) {
        sameCharSession.state.zoneId = zone.id;
        sameCharSession.state.x = zone.map.spawnX;
        sameCharSession.state.y = zone.map.spawnY;
      } else {
        sameCharSession.state.zoneId = zone.id;
        if (zone.pq) zone.pq.emptySinceAt = null;
        if (zone.rift) zone.rift.emptySinceAt = null;
      }
      this.syncPlayerGuildInfo(sameCharSession.state, true);
      this.recomputeVitals(sameCharSession.state, resumeNow);

      // Reset per-tick delta caches so the resumed client receives fresh full state sections
      sameCharSession.lastSentGuildDirRev = undefined;
      sameCharSession.lastTickZoneId = undefined;
      sameCharSession.lastTickResourceNodesSig = undefined;
      sameCharSession.lastTickWorldBossSig = undefined;
      sameCharSession.lastTickMiniEventSig = undefined;
      sameCharSession.lastTickQuestPropsSig = undefined;
      sameCharSession.lastTickPartiesSig = undefined;
      sameCharSession.lastTickGuildSig = undefined;
      sameCharSession.lastTickFriendsSig = undefined;
      sameCharSession.lastTickInvitesSig = undefined;
      sameCharSession.lastTickHeavySelfSig = undefined;
      sameCharSession.lastTickInvSig = undefined;
      sameCharSession.lastTickEquipSig = undefined;
      sameCharSession.lastTickSkillsSig = undefined;
      sameCharSession.lastTickProgressSig = undefined;

      send({
        type: 'welcome',
        player: structuredClone(sameCharSession.state),
        map: zone.map,
        zoneEpoch: sameCharSession.zoneEpoch,
        parties: this.listParties(),
        guild: this.getPlayerGuildSnapshot(sameCharSession.state, resumeNow),
        guildDirectory: this.listGuildDirectory(),
        pendingPartyInvites: this.getPendingPartyInvites(sameCharSession.state.id, resumeNow),
        pendingGuildInvites: this.getPendingGuildInvites(sameCharSession.state.id, resumeNow),
        friends: this.buildFriendsList(sameCharSession),
        pendingTradeInvites: this.getPendingTradeInvites(sameCharSession.state.id, resumeNow),
        activeTrade: this.buildTradeSessionViewForPlayer(sameCharSession.state.id)
      });
      this.sendZoneSnapshotToPlayer(sameCharSession, resumeNow);
      return sameCharSession.state;
    }

    return this.attachPlayerSession(state, send, options?.isReturning ?? true, options?.onDisplaced);
  }

  private attachPlayerSession(
    state: PlayerState,
    send: SendCallback,
    isReturning: boolean,
    onDisplaced?: () => void
  ): PlayerState {
    const nowMs = Date.now();
    if (!state.isModerator) {
      state.fastXpEnabled = false;
    }
    normalizeActionBars(state);
    this.syncPlayerGuildInfo(state, true);
    this.recomputeVitals(state, nowMs);
    if (state.hp <= 0) {
      state.hp = state.maxHp;
    }
    state.deathRecap = null;
    state.buybackItems = Array.isArray(state.buybackItems) ? state.buybackItems : [];
    const vaultKey = this.getSharedBankKey(state);
    state.sharedBank = structuredClone(this.sharedBanks.get(vaultKey) ?? []);
    const pendingMail = this.marketMailbox.filter((m) => m.recipientId === state.id);
    state.unreadMarketMailCount = pendingMail.length;
    state.unreadPlayerMailCount = this.getUnreadPlayerMailCount(state.name);

    const sp: ServerPlayer = {
      state,
      send,
      onDisplaced,
      path: [],
      stickVx: 0,
      stickVy: 0,
      lastMoveSeq: 0,
      lastMoveSeqAtMs: 0,
      lastMoveStepMs: 0,
      zoneEpoch: 1,
      dashVx: 0,
      dashVy: 0,
      dashSpeed: 0,
      dashUntil: 0,
      pendingFrostWake: false,
      lastCounterWaveAt: 0,
      lastMoveAt: 0,
      lastManualMoveAt: 0,
      lastTeleportAt: 0,
      lastRegenAt: nowMs,
      lastCombatAt: 0,
      pendingInteraction: null,
      fishingSession: null,
      woodcutSession: null,
      craftSession: null,
      attackHeld: false,
      pendingAttack: false,
      pendingAttackExpiresAt: 0,
      attackPressedAt: 0,
      pendingBowShot: null,
      manualAimActive: false,
      manualAimX: 0,
      manualAimY: 0,
      comboStep: 0,
      comboExpiresAt: 0,
      lastInventoryFullNoticeAt: 0,
      lastLockedPortalNoticeAt: 0,
      lastMountWarnAt: 0,
      lastEmoteAt: 0,
      dirtySave: false,
      recentDamageHits: [],
      lastContactDamageAt: 0
    };
    this.players.set(state.id, sp);
    this.registerKnownCharacterName(state.name);
    this.syncKnownBlockedNames(state.name, state.blockedNames);

    const existingZone = this.zones.get(state.zoneId);
    const zone = existingZone ?? this.zones.get('valenhold')!;
    if (!existingZone) {
      state.zoneId = zone.id;
      state.x = zone.map.spawnX;
      state.y = zone.map.spawnY;
    } else {
      state.zoneId = zone.id;
      if (zone.pq) {
        zone.pq.emptySinceAt = null;
        if (!state.partyId && zone.pq.partyId) {
          const liveParty = this.parties.get(zone.pq.partyId);
          if (liveParty && liveParty.members.length < MAX_PARTY_SIZE && !liveParty.members.some((m) => m.id === state.id)) {
            state.partyId = liveParty.id;
            liveParty.members.push(this.toPartySummary(state));
          }
        }
      }
      if (zone.rift) {
        zone.rift.emptySinceAt = null;
      }
    }

    // 45s mobile/iOS app-switch reconnect grace: automatically rejoin the player's party if still active
    const recentParty = this.recentPartyByPlayerId.get(state.id);
    let rejoinedParty: PartyState | null = null;
    if (recentParty) {
      this.recentPartyByPlayerId.delete(state.id);
      if (!state.partyId && nowMs <= recentParty.expiresAt) {
        const liveParty = this.parties.get(recentParty.partyId);
        if (
          liveParty &&
          liveParty.members.length < MAX_PARTY_SIZE &&
          !liveParty.members.some((m) => m.id === state.id)
        ) {
          state.partyId = liveParty.id;
          liveParty.members.push(this.toPartySummary(state));
          rejoinedParty = liveParty;
        }
      }
    }

    send({
      type: 'welcome',
      player: structuredClone(state),
      map: zone.map,
      zoneEpoch: sp.zoneEpoch,
      parties: this.listParties(),
      guild: this.getPlayerGuildSnapshot(state),
      guildDirectory: this.listGuildDirectory(),
      pendingPartyInvites: this.getPendingPartyInvites(state.id, nowMs),
      pendingGuildInvites: this.getPendingGuildInvites(state.id, nowMs),
      friends: this.buildFriendsList(sp),
      pendingTradeInvites: this.getPendingTradeInvites(state.id, nowMs),
      activeTrade: this.buildTradeSessionViewForPlayer(state.id)
    });

    if (rejoinedParty) {
      sp.send({
        type: 'toast',
        text: `Rejoined ${rejoinedParty.name} automatically!`,
        tone: 'success'
      });
      for (const m of rejoinedParty.members) {
        if (m.id === state.id) continue;
        this.players.get(m.id)?.send({
          type: 'toast',
          text: `${state.name} reconnected and rejoined the party.`,
          tone: 'info'
        });
      }
    }

    this.broadcastChat({
      id: generateId(),
      channel: 'system',
      sender: 'Realm',
      text: isReturning
        ? isTutorialZoneId(state.zoneId)
          ? `${state.name} (Lv.${state.level} ${getPlayerJobDisplayName(state)}) arrived on Starfall Isle.`
          : `${state.name} (Lv.${state.level} ${getPlayerJobDisplayName(state)}) returned to Valenhold.`
        : `${state.name} joined Lutik as a ${getPlayerJobDisplayName(state)} (${CLASS_DEFS[state.classId].name} path)!`,
      timestamp: nowMs
    });

    // Notify online friends that this hero just logged in
    const lowerName = state.name.toLowerCase();
    for (const other of this.players.values()) {
      if (other.state.id === state.id) continue;
      const otherFriends = other.state.friends ?? [];
      if (otherFriends.some((f) => f.toLowerCase() === lowerName)) {
        other.send({
          type: 'friend_online',
          friendName: state.name,
          level: state.level,
          zoneName: zone.map.name
        });
      }
    }

    if (pendingMail.length > 0) {
      const unclaimedGold = pendingMail.reduce((sum, m) => sum + (m.kind === 'sale_gold' ? (m.gold ?? 0) : 0), 0);
      sp.send({
        type: 'toast',
        text:
          unclaimedGold > 0
            ? `Grand Exchange: ${pendingMail.length} unclaimed sale${pendingMail.length === 1 ? '' : 's'} while away (+${unclaimedGold}g ready in Mailbox)!`
            : `Grand Exchange: You have ${pendingMail.length} unclaimed sale/return${pendingMail.length === 1 ? '' : 's'} ready in your Mailbox!`,
        tone: 'success'
      });
      sp.send({
        type: 'market_sale_alert',
        itemName: pendingMail.length === 1 ? pendingMail[0].summary : `${pendingMail.length} Grand Exchange items`,
        buyerName: 'Valenhold Exchange',
        netGold: unclaimedGold,
        unreadCount: pendingMail.length
      });
      this.sendMarketState(sp);
    }

    this.sendZoneSnapshotToPlayer(sp, nowMs);
    return state;
  }

  async disconnectAccount(
    accountId: string,
    reason: string,
    options?: { skipSave?: boolean }
  ): Promise<void> {
    for (const existing of Array.from(this.players.values())) {
      if (existing.state.accountId === accountId) {
        existing.send({ type: 'error', message: reason });
        existing.onDisplaced?.();
        await this.removePlayer(existing.state.id, options);
      }
    }
  }

  async removePlayer(
    playerId: string,
    options?: { skipSave?: boolean; expectedSend?: SendCallback }
  ): Promise<void> {
    const sp = this.players.get(playerId);
    if (!sp) return;
    if (options?.expectedSend && sp.send !== options.expectedSend) {
      return;
    }
    const prevZone = this.zones.get(sp.state.zoneId);
    if (prevZone) {
      this.releasePlayerAggroInZone(prevZone, playerId);
    }
    this.cancelActiveSkilling(sp, false);
    this.cancelTradeForPlayer(playerId, `${sp.state.name} disconnected.`, Date.now());
    this.forfeitDuelIfActive(sp, 'disconnected', Date.now());
    this.pendingDuelInvites.delete(playerId);
    for (const [targetId, inv] of Array.from(this.pendingDuelInvites.entries())) {
      if (inv.requesterId === playerId) this.pendingDuelInvites.delete(targetId);
    }
    if (!options?.skipSave && sp.state.partyId) {
      this.recentPartyByPlayerId.set(playerId, {
        partyId: sp.state.partyId,
        expiresAt: Date.now() + PARTY_RECONNECT_GRACE_MS
      });
    }
    this.leavePartyInternal(sp);
    this.pendingPartyInvites.delete(playerId);
    this.pendingGuildInvites.delete(playerId);
    this.pendingTradeInvites.delete(playerId);
    for (const [targetId, invites] of this.pendingTradeInvites.entries()) {
      const next = invites.filter((inv) => inv.fromPlayerId !== playerId);
      if (next.length !== invites.length) {
        if (next.length > 0) this.pendingTradeInvites.set(targetId, next);
        else this.pendingTradeInvites.delete(targetId);
      }
    }
    this.syncPlayerGuildInfo(sp.state, false);
    const saveSnapshot = options?.skipSave ? null : structuredClone(sp.state);
    this.players.delete(playerId);
    this.evictSharedBankIfUnused(this.getSharedBankKey(sp.state));
    this.broadcastChat({
      id: generateId(),
      channel: 'system',
      sender: 'Realm',
      text: `${sp.state.name} disconnected.`,
      timestamp: Date.now()
    });
    if (saveSnapshot) {
      await this.store.save(saveSnapshot);
      this.hiscoresSavedCache = null;
    }
  }

  getPlayer(playerId: string): PlayerState | null {
    return this.players.get(playerId)?.state ?? null;
  }

  handleMessage(playerId: string, msg: ClientMessage, nowMs = Date.now()): void {
    const sp = this.players.get(playerId);
    if (!sp) return;
    if (!msg || typeof msg !== 'object' || typeof msg.type !== 'string') return;

    if (sp.state.deathRecap) {
      if (msg.type === 'ping') {
        sp.send({ type: 'pong', clientTime: msg.clientTime, serverTime: nowMs });
        return;
      }
      if (msg.type === 'revive_in_town') {
        this.handleReviveInTown(sp, nowMs);
        return;
      }
      if (msg.type === 'revive_in_pq') {
        this.handleReviveInPq(sp, nowMs);
        return;
      }
      if (msg.type === 'chat') {
        this.handleChat(sp, msg.channel, msg.text, nowMs);
        return;
      }
      if (msg.type === 'whisper') {
        this.handleWhisper(sp, msg.targetName, msg.text, nowMs);
        return;
      }
      return;
    }

    if (this.activeTradesByPlayer.has(sp.state.id) && !TRADE_ALLOWED_ACTIONS.has(msg.type)) {
      sp.send({
        type: 'toast',
        text: 'Finish or cancel your active Trade before modifying your Bag, Gold, or moving.',
        tone: 'warning'
      });
      return;
    }

    switch (msg.type) {
      case 'ping':
        sp.send({ type: 'pong', clientTime: msg.clientTime, serverTime: nowMs });
        return;
      case 'revive_in_town':
        this.handleReviveInTown(sp, nowMs);
        return;
      case 'revive_in_pq':
        this.handleReviveInPq(sp, nowMs);
        return;
      case 'move_to':
        this.handleMoveTo(sp, msg.x, msg.y);
        return;
      case 'step':
        this.handleStep(sp, msg.dir, nowMs);
        return;
      case 'move_vec':
        this.handleMoveVec(sp, msg.dx, msg.dy, nowMs);
        return;
      case 'move_stick':
        this.handleMoveStick(sp, msg.vx, msg.vy, nowMs, msg.seq, msg.zoneEpoch);
        return;
      case 'target':
        this.handleTarget(sp, msg.monsterId, Boolean(msg.hold), nowMs);
        return;
      case 'attack_aim':
        this.handleAttackAim(sp, msg.aimX, msg.aimY, Boolean(msg.active), nowMs);
        return;
      case 'attack_release':
        this.handleAttackRelease(sp, nowMs);
        return;
      case 'cast_spell':
        this.handleCastSpell(sp, msg.spellId, nowMs, msg.aimX, msg.aimY, msg.distanceRatio);
        return;
      case 'use_item':
        this.handleUseItem(sp, msg.itemId, nowMs);
        return;
      case 'equip_item':
        this.handleEquipItem(sp, msg.itemId, nowMs);
        return;
      case 'unequip_slot':
        this.handleUnequipSlot(sp, msg.slot, nowMs);
        return;
      case 'sell_item':
        this.handleSellItem(sp, msg.itemId, nowMs, msg.quantity);
        return;
      case 'drop_item':
        this.handleDropItem(sp, msg.itemId, msg.quantity, nowMs);
        return;
      case 'buyback_item':
        this.handleBuybackItem(sp, msg.itemId, nowMs);
        return;
      case 'toggle_lock_item':
        this.handleToggleLockItem(sp, msg.itemId);
        return;
      case 'lock_valuables':
        this.handleLockValuables(sp);
        return;
      case 'sort_inventory':
        this.handleSortInventory(sp, nowMs);
        return;
      case 'sell_all_junk':
        this.handleSellAllJunk(sp, nowMs);
        return;
      case 'sell_all_bag':
        this.handleSellAllBag(sp, nowMs);
        return;
      case 'pin_quest':
        this.handlePinQuest(sp, msg.questId, msg.action, nowMs);
        return;
      case 'set_damage_skin':
        this.handleSetDamageSkin(sp, msg.skinId);
        return;
      case 'set_combat_feel':
        this.handleSetCombatFeel(sp, msg.tuning, nowMs);
        return;
      case 'slayer_assign_task':
        this.handleSlayerAssignTask(sp, nowMs);
        return;
      case 'slayer_skip_task':
        this.handleSlayerSkipTask(sp, nowMs);
        return;
      case 'slayer_block_task':
        this.handleSlayerBlockTask(sp, nowMs);
        return;
      case 'slayer_unblock_monster':
        this.handleSlayerUnblockMonster(sp, msg.monsterTemplateId);
        return;
      case 'slayer_buy_unlock':
        this.handleSlayerBuyUnlock(sp, msg.unlockId, nowMs);
        return;
      case 'slayer_buy_reward':
        this.handleSlayerBuyReward(sp, msg.templateId, nowMs);
        return;
      case 'home_teleport':
        this.handleHomeTeleport(sp, nowMs);
        return;
      case 'fast_travel':
        this.handleFastTravel(sp, msg.targetZoneId, nowMs);
        return;
      case 'pet_adopt':
        this.handlePetAdopt(sp, msg.petId, nowMs);
        return;
      case 'pet_set_active':
        this.handlePetSetActive(sp, msg.petId);
        return;
      case 'pet_set_settings':
        this.handlePetSetSettings(sp, msg.autoLoot, msg.autoFeedThreshold);
        return;
      case 'mount_adopt':
        this.handleMountAdopt(sp, msg.mountId, nowMs);
        return;
      case 'mount_select':
        this.handleMountSelect(sp, msg.mountId, nowMs);
        return;
      case 'mount_toggle':
        this.handleMountToggle(sp, msg.mountId, nowMs);
        return;
      case 'emote':
        this.handleEmote(sp, msg.emoteId, nowMs);
        return;
      case 'buy_item':
        this.handleBuyItem(sp, msg.templateId, nowMs);
        return;
      case 'pickup_loot':
        this.handlePickupLoot(sp, msg.lootId, nowMs);
        return;
      case 'upgrade_item':
        this.handleUpgradeItem(sp, msg.itemId, msg.useSafeCharm, nowMs);
        return;
      case 'apply_scroll':
        this.handleApplyScroll(sp, msg.itemId, msg.scrollTemplateId, Boolean(msg.useSafeCharm), nowMs);
        return;
      case 'forge_imbue_rune':
        this.handleForgeImbueRune(sp, msg.itemId, msg.runeTemplateId, nowMs);
        return;
      case 'forge_reforge_item':
        this.handleForgeReforgeItem(sp, msg.itemId, nowMs);
        return;
      case 'forge_salvage_item':
        this.handleForgeSalvageItem(sp, msg.itemId, nowMs);
        return;
      case 'bank_deposit':
        this.handleBankDeposit(sp, msg.itemId, msg.quantity, nowMs);
        return;
      case 'bank_withdraw':
        this.handleBankWithdraw(sp, msg.itemId, msg.quantity, nowMs);
        return;
      case 'bank_deposit_batch':
        this.handleBankDepositBatch(sp, msg.itemIds, nowMs);
        return;
      case 'bank_withdraw_batch':
        this.handleBankWithdrawBatch(sp, msg.itemIds, nowMs);
        return;
      case 'bank_deposit_all':
        this.handleBankDepositAll(sp, nowMs);
        return;
      case 'bank_deposit_resources':
        this.handleBankDepositResources(sp, nowMs);
        return;
      case 'tool_belt_stow':
        this.handleToolBeltStow(sp, msg.itemId, nowMs);
        return;
      case 'tool_belt_remove':
        this.handleToolBeltRemove(sp, msg.slot, nowMs);
        return;
      case 'pouch_empty_to_bag':
        this.handlePouchEmptyToBag(sp, msg.pouch, nowMs);
        return;
      case 'pouch_deposit_bank':
        this.handlePouchDepositBank(sp, msg.pouch, nowMs);
        return;
      case 'pouch_withdraw_item':
        this.handlePouchWithdrawItem(sp, msg.pouch, msg.templateId, msg.quantity, nowMs);
        return;
      case 'pouch_sell_item':
        this.handlePouchSellItem(sp, msg.pouch, msg.templateId, msg.quantity, nowMs);
        return;
      case 'pouch_drop_item':
        this.handlePouchDropItem(sp, msg.pouch, msg.templateId, msg.quantity, nowMs);
        return;
      case 'pouch_pack_from_bag':
        this.handlePouchPackFromBag(sp, msg.pouch, msg.itemId, nowMs);
        return;
      case 'pouch_deposit_item':
        this.handlePouchDepositItem(sp, msg.pouch, msg.templateId, msg.quantity, nowMs);
        return;
      case 'shared_bank_deposit':
        this.handleSharedBankDeposit(sp, msg.itemId, msg.quantity, nowMs);
        return;
      case 'shared_bank_withdraw':
        this.handleSharedBankWithdraw(sp, msg.itemId, msg.quantity, nowMs);
        return;
      case 'market_query':
        this.sendMarketState(sp);
        return;
      case 'market_list_item':
        this.handleMarketListItem(sp, msg.itemId, msg.priceGold, msg.quantity, nowMs);
        return;
      case 'market_buy':
        this.handleMarketBuy(sp, msg.listingId, nowMs);
        return;
      case 'market_cancel':
        this.handleMarketCancel(sp, msg.listingId, nowMs);
        return;
      case 'market_claim':
        this.handleMarketClaim(sp, msg.mailboxId, nowMs);
        return;
      case 'market_place_buy_order':
        this.handleMarketPlaceBuyOrder(sp, msg.templateId, msg.quantity, msg.maxUnitPrice, nowMs);
        return;
      case 'market_cancel_buy_order':
        this.handleMarketCancelBuyOrder(sp, msg.orderId, nowMs);
        return;
      case 'hiscores_query':
        void this.handleHiscoresQuery(sp, msg.category, nowMs);
        return;
      case 'set_spells':
        this.handleSetSpells(sp, msg.spellIds);
        return;
      case 'set_basic_attack':
        this.handleSetBasicAttack(sp, msg.attackId, nowMs);
        return;
      case 'set_action_bars':
        this.handleSetActionBars(sp, msg.actionBars, msg.activeActionBar);
        return;
      case 'set_active_action_bar':
        this.handleSetActiveActionBar(sp, msg.index);
        return;
      case 'set_movement_slots':
        this.handleSetMovementSlots(sp, msg.movementSlots);
        return;
      case 'set_quick_consumables':
        this.handleSetQuickConsumables(sp, msg.slots, nowMs);
        return;
      case 'allocate_ap':
        this.handleAllocateAp(sp, msg.stat, msg.amount ?? 1, nowMs);
        return;
      case 'auto_allocate_ap':
        this.handleAutoAllocateAp(sp, nowMs);
        return;
      case 'allocate_sp':
        this.handleAllocateSp(sp, msg.nodeId, nowMs, msg.amount ?? 1);
        return;
      case 'advance_first_job':
        this.handleAdvanceFirstJob(sp, nowMs);
        return;
      case 'choose_subclass':
        this.handleChooseSubClass(sp, msg.subClass, nowMs);
        return;
      case 'respec_subclass':
        this.handleRespecSubClass(sp, msg.subClass, nowMs);
        return;
      case 'interact_npc':
        this.handleInteractNpc(sp, msg.npcId, nowMs);
        return;
      case 'mark_npc_met':
        this.handleMarkNpcMet(sp, msg.npcId, nowMs);
        return;
      case 'quest_dialogue_action':
        this.handleQuestDialogueAction(sp, msg.npcId, msg.action, msg.questId, nowMs, msg.riddleOptionId);
        return;
      case 'interact_quest_prop':
        this.handleInteractQuestProp(sp, msg.propId, nowMs);
        return;
      case 'interact_obelisk':
        this.handleInteractObelisk(sp, msg.obeliskId, nowMs);
        return;
      case 'interact_shrine':
        this.handleInteractShrine(sp, msg.shrineId, nowMs);
        return;
      case 'interact_node':
        this.handleInteractNode(sp, msg.nodeId, nowMs);
        return;
      case 'equip_tool_and_interact':
        this.handleEquipToolAndInteract(sp, msg.toolItemId, msg.nodeId, nowMs);
        return;
      case 'fishing_resolve':
        this.handleFishingResolve(sp, msg.sessionId, Boolean(msg.success), Boolean(msg.perfect), nowMs, Boolean(msg.autoRoll));
        return;
      case 'fishing_cancel':
        this.cancelActiveSkilling(sp, true);
        return;
      case 'woodcut_sweetspot':
        this.handleWoodcutSweetSpot(sp, msg.nodeId, nowMs);
        return;
      case 'woodcut_cancel':
        this.cancelActiveSkilling(sp, true);
        return;
      case 'cook_recipe':
        this.handleCookRecipe(sp, msg.recipeId, msg.count ?? 1, nowMs);
        return;
      case 'smith_recipe':
        this.handleSmithRecipe(sp, msg.recipeId, msg.count ?? 1, nowMs);
        return;
      case 'fletch_recipe':
        this.handleFletchRecipe(sp, msg.recipeId, msg.count ?? 1, nowMs);
        return;
      case 'craft_item_recipe':
        this.handleCraftItemRecipe(sp, msg.recipeId, msg.count ?? 1, nowMs);
        return;
      case 'brew_elixir':
        this.handleBrewElixir(sp, msg.recipeId, msg.count ?? 1, nowMs);
        return;
      case 'craft_rune':
        this.handleCraftRune(sp, msg.recipeId, msg.count ?? 1, nowMs);
        return;
      case 'claim_diary':
        this.handleClaimDiary(sp, msg.diaryId, nowMs);
        return;
      case 'use_portal':
        this.handleUsePortal(sp, msg.portalId, nowMs);
        return;
      case 'party_create':
        this.handlePartyCreate(sp, msg.name);
        return;
      case 'party_join':
        this.handlePartyJoin(sp, msg.partyId);
        return;
      case 'party_invite':
        this.handlePartyInvite(sp, msg.targetName, nowMs);
        return;
      case 'party_respond_invite':
        this.handlePartyRespondInvite(sp, msg.partyId, Boolean(msg.accept), nowMs);
        return;
      case 'party_kick':
        this.handlePartyKick(sp, msg.memberId);
        return;
      case 'party_promote':
        this.handlePartyPromote(sp, msg.memberId);
        return;
      case 'party_leave':
        this.leavePartyInternal(sp);
        sp.send({ type: 'toast', text: 'You left the party.', tone: 'info' });
        return;
      case 'party_ready_check_start':
        this.handlePartyReadyCheckStart(sp, msg.activity, nowMs);
        return;
      case 'party_ready_check_respond':
        this.handlePartyReadyCheckRespond(sp, Boolean(msg.ready), nowMs);
        return;
      case 'party_set_lfg':
        this.handlePartySetLfg(sp, msg.lfg, nowMs);
        return;
      case 'guild_create':
        this.handleGuildCreate(sp, msg.name, msg.tag, msg.emblem, msg.color, nowMs);
        return;
      case 'guild_invite':
        this.handleGuildInvite(sp, msg.targetName, nowMs);
        return;
      case 'guild_respond_invite':
        this.handleGuildRespondInvite(sp, msg.guildId, Boolean(msg.accept), nowMs);
        return;
      case 'guild_leave':
        this.handleGuildLeave(sp, nowMs);
        return;
      case 'guild_kick':
        this.handleGuildKick(sp, msg.memberId, nowMs);
        return;
      case 'guild_set_rank':
        this.handleGuildSetRank(sp, msg.memberId, msg.rank, nowMs);
        return;
      case 'guild_set_motd':
        this.handleGuildSetMotd(sp, msg.motd, nowMs);
        return;
      case 'guild_rally':
        this.handleGuildRally(sp, nowMs);
        return;
      case 'guild_activate_banner':
        this.handleGuildActivateBanner(sp, nowMs);
        return;
      case 'guild_bank_deposit':
        this.handleGuildBankDeposit(sp, msg.itemId, msg.quantity, nowMs);
        return;
      case 'guild_bank_withdraw':
        this.handleGuildBankWithdraw(sp, msg.itemId, msg.quantity, nowMs);
        return;
      case 'guild_gold_deposit':
        this.handleGuildGoldDeposit(sp, msg.amount, nowMs);
        return;
      case 'guild_gold_withdraw':
        this.handleGuildGoldWithdraw(sp, msg.amount, nowMs);
        return;
      case 'guild_enter_hall':
        this.handleGuildEnterHall(sp, nowMs);
        return;
      case 'guild_leave_hall':
        this.handleGuildLeaveHall(sp, nowMs);
        return;
      case 'guild_hall_brazier':
        this.handleGuildHallBrazier(sp, nowMs);
        return;
      case 'guild_hall_upgrade':
        this.handleGuildHallUpgrade(sp, msg.upgradeId, nowMs);
        return;
      case 'guild_claim_weekly_bounty':
        this.handleGuildClaimWeeklyBounty(sp, msg.bountyId, nowMs);
        return;
      case 'bank_sort':
        this.handleBankSort(sp, nowMs);
        return;
      case 'bank_quick_stack':
        this.handleBankQuickStack(sp, nowMs);
        return;
      case 'set_cosmetics':
        this.handleSetCosmetics(sp, msg);
        return;
      case 'set_loot_settings':
        this.handleSetLootSettings(sp, msg);
        return;
      case 'duel_request':
        if (isTutorialZoneId(sp.state.zoneId)) {
          sp.send({ type: 'toast', text: 'Finish or Skip Starfall Isle before dueling in Valenhold Haven!', tone: 'info' });
          return;
        }
        this.handleDuelRequest(sp, msg.targetPlayerId, msg.targetName, msg.rules, nowMs);
        return;
      case 'duel_respond':
        this.handleDuelRespond(sp, msg.requesterId, msg.accept, nowMs);
        return;
      case 'duel_forfeit':
        this.handleDuelForfeit(sp, nowMs);
        return;
      case 'mail_query':
        this.handleMailQuery(sp);
        return;
      case 'mail_send':
        this.handleMailSend(sp, msg.recipientName, msg.subject, msg.body, msg.gold, msg.itemId, nowMs);
        return;
      case 'mail_claim':
        this.handleMailClaim(sp, msg.mailId, nowMs);
        return;
      case 'mail_delete':
        this.handleMailDelete(sp, msg.mailId);
        return;
      case 'player_block':
        this.handlePlayerBlock(sp, msg.targetName, nowMs);
        return;
      case 'player_unblock':
        this.handlePlayerUnblock(sp, msg.targetName, nowMs);
        return;
      case 'player_report':
        this.handlePlayerReport(sp, msg.targetName, msg.reason, msg.details, msg.chatSnippet, nowMs);
        return;
      case 'tutorial_skip':
        this.graduateFromTutorial(sp, true, nowMs);
        return;
      case 'tutorial_complete': {
        if (!isTutorialZoneId(sp.state.zoneId)) return;
        const boatPortal =
          sp.state.zoneId === TUTORIAL_HARBOR_ZONE_ID
            ? TUTORIAL_HARBOR_BLUEPRINT.map.portals.find((p) => p.id === 'portal_tutorial_to_valenhold')
            : undefined;
        if (
          boatPortal &&
          (isPointInPortal(sp.state.x, sp.state.y, boatPortal) ||
            distanceToPortal(sp.state.x, sp.state.y, boatPortal) <= 1.2)
        ) {
          this.graduateFromTutorial(sp, false, nowMs);
        } else {
          sp.send({
            type: 'toast',
            text: 'Sail from the East Pier in Starfall Harbor once Harbormaster Voss stamps your Passage Charter!',
            tone: 'info'
          });
        }
        return;
      }
      case 'tutorial_visit_menu':
        if (isTutorialZoneId(sp.state.zoneId) && isValidTutorialMenuId(msg.menuId)) {
          const tZone = this.getZoneForPlayer(sp);
          this.advanceTutorialProgress(sp, tZone, { kind: 'visit_menu', menuId: msg.menuId }, nowMs);
          if (msg.menuId === 'world_map') {
            this.dispatchQuestEvent(sp, tZone, { kind: 'world_map_opened' }, nowMs);
          }
        }
        return;
      case 'tutorial_skill_guide_opened':
        if (isTutorialZoneId(sp.state.zoneId)) {
          const tZone = this.getZoneForPlayer(sp);
          this.advanceTutorialProgress(sp, tZone, { kind: 'skill_guide' }, nowMs);
          this.dispatchQuestEvent(sp, tZone, { kind: 'skill_guide_opened' }, nowMs);
        }
        return;
      case 'tutorial_pouch_tab_opened':
        if (isTutorialZoneId(sp.state.zoneId)) {
          const tZone = this.getZoneForPlayer(sp);
          this.dispatchQuestEvent(sp, tZone, { kind: 'pouch_tab_opened' }, nowMs);
        }
        return;
      case 'tutorial_tool_belt_opened':
        if (isTutorialZoneId(sp.state.zoneId)) {
          const tZone = this.getZoneForPlayer(sp);
          this.advanceTutorialProgress(sp, tZone, { kind: 'visit_menu', menuId: 'character' }, nowMs);
          this.dispatchQuestEvent(sp, tZone, { kind: 'tool_belt_tab_opened' }, nowMs);
        }
        return;
      case 'tutorial_quest_journal_opened':
        if (isTutorialZoneId(sp.state.zoneId)) {
          const tZone = this.getZoneForPlayer(sp);
          this.advanceTutorialProgress(sp, tZone, { kind: 'visit_menu', menuId: 'quests' }, nowMs);
          this.dispatchQuestEvent(sp, tZone, { kind: 'quest_journal_opened' }, nowMs);
        }
        return;
      case 'tutorial_ack_step':
        if (isTutorialZoneId(sp.state.zoneId) && isValidTutorialStepId(msg.step)) {
          const tZone = this.getZoneForPlayer(sp);
          this.advanceTutorialProgress(sp, tZone, { kind: 'ack_step', step: msg.step }, nowMs);
        }
        return;
      case 'tutorial_ack_skills':
        if (isTutorialZoneId(sp.state.zoneId)) {
          const tZone = this.getZoneForPlayer(sp);
          this.advanceTutorialProgress(sp, tZone, { kind: 'visit_menu', menuId: 'skills' }, nowMs);
          if (sp.state.tutorial?.step === 'menu_skills') {
            this.advanceTutorialProgress(sp, tZone, { kind: 'ack_step', step: 'menu_skills' }, nowMs);
          }
        }
        return;
      case 'pq_enter':
        if (isTutorialZoneId(sp.state.zoneId)) {
          sp.send({ type: 'toast', text: 'Finish or Skip Starfall Isle before entering Party Quests!', tone: 'info' });
          return;
        }
        this.handlePqEnter(sp, msg.pqId, nowMs);
        return;
      case 'pq_leave':
        this.handlePqLeave(sp);
        return;
      case 'pq_open_chest':
        this.handlePqOpenChest(sp, msg.chestId, nowMs);
        return;
      case 'pq_buy_reward':
        this.handlePqBuyReward(sp, msg.templateId, nowMs);
        return;
      case 'pq_claim_milestone':
        this.handlePqClaimMilestone(sp, msg.pqId, msg.milestoneId, nowMs);
        return;
      case 'rift_enter':
        if (isTutorialZoneId(sp.state.zoneId)) {
          sp.send({ type: 'toast', text: 'Finish or Skip Starfall Isle before entering Starlight Rifts!', tone: 'info' });
          return;
        }
        this.handleRiftEnter(sp, msg.tier, nowMs);
        return;
      case 'rift_leave':
        this.handleRiftLeave(sp);
        return;
      case 'trial_enter':
        if (isTutorialZoneId(sp.state.zoneId)) {
          sp.send({ type: 'toast', text: 'Finish or Skip Starfall Isle before entering Endless Trials!', tone: 'info' });
          return;
        }
        this.handleTrialEnter(sp, nowMs);
        return;
      case 'trial_leave':
        this.handleTrialLeave(sp);
        return;
      case 'trial_buy_reward':
        this.handleTrialBuyReward(sp, msg.templateId, nowMs);
        return;
      case 'save_loadout':
        this.handleSaveLoadout(sp, msg.slot, msg.name, nowMs);
        return;
      case 'apply_loadout':
        this.handleApplyLoadout(sp, msg.slot, nowMs);
        return;
      case 'delete_loadout':
        this.handleDeleteLoadout(sp, msg.slot, nowMs);
        return;
      case 'claim_bounty':
        this.handleClaimBounty(sp, msg.bountyId, nowMs);
        return;
      case 'claim_bounty_bonus':
        this.handleClaimBountyBonus(sp, nowMs);
        return;
      case 'board_accept_contract':
        this.handleBoardAcceptContract(sp, msg.boardId, msg.contractId, nowMs);
        return;
      case 'board_claim_contract':
        this.handleBoardClaimContract(sp, msg.boardId, msg.contractId, nowMs);
        return;
      case 'board_abandon_contract':
        this.handleBoardAbandonContract(sp, msg.contractId, nowMs);
        return;
      case 'board_claim_daily_chest':
        this.handleBoardClaimDailyChest(sp, nowMs);
        return;
      case 'friend_add':
        this.handleFriendAdd(sp, msg.targetName, nowMs);
        return;
      case 'friend_remove':
        this.handleFriendRemove(sp, msg.targetName, nowMs);
        return;
      case 'whisper':
        this.handleWhisper(sp, msg.targetName, msg.text, nowMs);
        return;
      case 'inspect_player':
        this.handleInspectPlayer(sp, msg.targetId, msg.targetName, nowMs);
        return;
      case 'trade_request':
        this.handleTradeRequest(sp, msg.targetPlayerId, msg.targetName, nowMs);
        return;
      case 'trade_respond':
        this.handleTradeRespond(sp, msg.fromPlayerId, Boolean(msg.accept), nowMs);
        return;
      case 'trade_set_gold':
        this.handleTradeSetGold(sp, msg.gold, nowMs);
        return;
      case 'trade_toggle_item':
        this.handleTradeToggleItem(sp, msg.itemId, nowMs);
        return;
      case 'trade_lock':
        this.handleTradeLock(sp, nowMs);
        return;
      case 'trade_confirm':
        this.handleTradeConfirm(sp, nowMs);
        return;
      case 'trade_cancel':
        this.cancelTradeForPlayer(sp.state.id, `${sp.state.name} canceled the trade.`, nowMs);
        return;
      case 'chat':
        this.handleChat(sp, msg.channel, msg.text, nowMs);
        return;
      case 'set_mod_fast_xp':
        this.handleSetModFastXp(sp, Boolean(msg.enabled));
        return;
      case 'auth':
      case 'auth_token':
        return;
    }
  }

  private handleSetModFastXp(sp: ServerPlayer, enabled: boolean): void {
    if (!sp.state.isModerator) {
      sp.state.fastXpEnabled = false;
      sp.send({
        type: 'toast',
        text: 'Fast XP mode is restricted to moderator accounts.',
        tone: 'warning'
      });
      return;
    }
    const next = Boolean(enabled);
    if (Boolean(sp.state.fastXpEnabled) === next) return;
    sp.state.fastXpEnabled = next;
    sp.dirtySave = true;
    sp.send({
      type: 'toast',
      text: next
        ? `Moderator Fast XP enabled (personal): ${MODERATOR_FAST_CHAR_XP_MULT}× Character XP & ${MODERATOR_FAST_SKILL_XP_MULT}× Skill XP.`
        : 'Moderator Fast XP disabled: back to standard 1× XP rates.',
      tone: next ? 'success' : 'info'
    });
  }

  private getZoneForPlayer(sp: ServerPlayer): ZoneRuntime {
    return this.zones.get(sp.state.zoneId) ?? this.zones.get('valenhold')!;
  }

  private emitEffect(zoneId: string, event: Omit<CombatEffectEvent, 'id'>): void {
    const arr = this.pendingZoneEffects.get(zoneId) ?? [];
    arr.push({ ...event, id: generateId().slice(0, 8) });
    this.pendingZoneEffects.set(zoneId, arr);
  }

  private setPlayerAim(sp: ServerPlayer, dx: number, dy: number): void {
    const mag = Math.hypot(dx, dy);
    if (mag < 0.01) return;
    sp.state.aimX = dx / mag;
    sp.state.aimY = dy / mag;
    if (Math.abs(sp.state.aimX) >= Math.abs(sp.state.aimY)) {
      sp.state.dir = sp.state.aimX < 0 ? 'left' : 'right';
    } else {
      sp.state.dir = sp.state.aimY < 0 ? 'up' : 'down';
    }
  }

  private clearTarget(sp: ServerPlayer): void {
    sp.state.targetId = null;
    sp.state.isAttacking = false;
    sp.attackHeld = false;
    sp.pendingAttack = false;
    sp.pendingAttackExpiresAt = 0;
  }

  private cancelActiveSkilling(sp: ServerPlayer, notifyClient = true): void {
    const hadFishing = Boolean(sp.fishingSession);
    const hadWoodcut = Boolean(sp.woodcutSession);
    sp.fishingSession = null;
    sp.woodcutSession = null;
    sp.craftSession = null;
    sp.state.activeSkill = null;
    sp.state.skillNodeId = null;
    sp.state.skillTargetX = undefined;
    sp.state.skillTargetY = undefined;
    sp.state.skillAnimStartedAt = undefined;
    sp.state.skillAnimUntil = undefined;
    sp.state.skillAnimVariant = null;
    sp.state.skillActivityLabel = null;
    sp.state.skillActivityIcon = null;
    sp.state.skillBatchIndex = null;
    sp.state.skillBatchTotal = null;
    sp.state.skillToolTemplateId = null;
    sp.state.skillToolDrawUntil = undefined;
    if (notifyClient) {
      if (hadFishing) {
        sp.send({ type: 'fishing_end', reason: 'canceled' });
      }
      if (hadWoodcut) {
        sp.send({ type: 'woodcut_state', session: null });
      }
    }
  }

  private handleMoveTo(sp: ServerPlayer, x: number, y: number): void {
    const zone = this.getZoneForPlayer(sp);
    const tx = Math.round(x);
    const ty = Math.round(y);
    sp.pendingInteraction = null;
    this.cancelActiveSkilling(sp, true);
    this.clearTarget(sp);
    this.setPlayerAim(sp, tx - sp.state.x, ty - sp.state.y);
    sp.path = findPath(zone.map, sp.state.x, sp.state.y, tx, ty);
  }

  /**
   * Advances a player's previous stick velocity from their last movement integration timestamp
   * up to `nowMs` before replacing `(stickVx, stickVy)`. Eliminates ±50ms server-tick phase
   * quantization errors on starts, turns, and stops so client prediction and server authority agree.
   */
  private stepPlayerStickSubTick(sp: ServerPlayer, zone: ZoneRuntime, nowMs: number): void {
    if (sp.state.hp <= 0 || sp.state.deathRecap) return;
    const isDashing = nowMs < sp.dashUntil && sp.dashSpeed > 0;
    if (isDashing) return;

    if (sp.lastMoveStepMs <= 0) {
      if (this.lastTickMs > 0 && nowMs >= this.lastTickMs && nowMs - this.lastTickMs <= 250) {
        sp.lastMoveStepMs = nowMs;
      }
      return;
    }

    const elapsedMs = nowMs - sp.lastMoveStepMs;
    if (elapsedMs <= 0 || elapsedMs > 250) {
      if (this.lastTickMs > 0 && nowMs >= this.lastTickMs && nowMs - this.lastTickMs <= 250) {
        sp.lastMoveStepMs = nowMs;
      }
      return;
    }

    const stickActive = Math.hypot(sp.stickVx, sp.stickVy) >= 0.05;
    if (stickActive) {
      const effectiveMoveSpeed = PLAYER_SPEED_TILES_PER_SEC * getPlayerMoveSpeedMultiplier(sp.state, nowMs);
      if (effectiveMoveSpeed > 0.001) {
        const prevX = sp.state.x;
        const prevY = sp.state.y;
        const moved = moveContinuous(
          zone.map,
          sp.state.x,
          sp.state.y,
          sp.stickVx,
          sp.stickVy,
          elapsedMs / 1000,
          effectiveMoveSpeed
        );
        sp.state.x = moved.x;
        sp.state.y = moved.y;
        sp.lastMoveAt = nowMs;
        sp.lastManualMoveAt = nowMs;
        this.tryAutoPickupAdjacent(sp, zone, nowMs);
        this.checkPortalStep(sp, zone, nowMs);
        if (isTutorialZoneId(sp.state.zoneId)) {
          const moveDx = sp.state.x - prevX;
          const moveDy = sp.state.y - prevY;
          const stepDist = Math.hypot(moveDx, moveDy);
          if (stepDist > 0.01) {
            this.advanceTutorialProgress(sp, zone, { kind: 'move', tiles: stepDist, dx: moveDx, dy: moveDy }, nowMs);
          }
        }
      }
    }
    sp.lastMoveStepMs = nowMs;
  }

  private handleMoveStick(
    sp: ServerPlayer,
    rawVx: number,
    rawVy: number,
    nowMs: number,
    seq?: number,
    zoneEpoch?: number
  ): void {
    // Discard stale in-flight movement inputs from a prior zone/teleport epoch so they cannot
    // push the hero around inside the newly entered zone while `zone_change` is in flight.
    if (typeof zoneEpoch === 'number' && Number.isFinite(zoneEpoch) && Math.floor(zoneEpoch) !== sp.zoneEpoch) {
      return;
    }
    const zoneBefore = this.getZoneForPlayer(sp);
    this.stepPlayerStickSubTick(sp, zoneBefore, nowMs);
    if (sp.state.zoneId !== zoneBefore.id) {
      return;
    }
    sp.lastMoveStepMs = nowMs;
    if (typeof seq === 'number' && Number.isFinite(seq)) {
      const normalizedSeq = Math.floor(seq);
      if (normalizedSeq > sp.lastMoveSeq) {
        sp.lastMoveSeq = normalizedSeq;
        sp.lastMoveSeqAtMs = nowMs;
      }
    }
    const vx = Number.isFinite(rawVx) ? Math.max(-1, Math.min(1, rawVx)) : 0;
    const vy = Number.isFinite(rawVy) ? Math.max(-1, Math.min(1, rawVy)) : 0;
    const mag = Math.hypot(vx, vy);

    if (mag < 0.05) {
      sp.stickVx = 0;
      sp.stickVy = 0;
      return;
    }

    const scale = mag > 1 ? 1 / mag : 1;
    sp.stickVx = vx * scale;
    sp.stickVy = vy * scale;
    sp.lastManualMoveAt = nowMs;
    this.cancelActiveSkilling(sp, true);
    if (sp.path.length > 0 && !sp.attackHeld) {
      sp.pendingAttack = false;
      sp.pendingAttackExpiresAt = 0;
    }
    sp.path = [];
    sp.pendingInteraction = null;
    if (!sp.manualAimActive) {
      this.setPlayerAim(sp, sp.stickVx, sp.stickVy);
    }
  }

  private handleStep(sp: ServerPlayer, dir: Direction, nowMs: number): void {
    const dx = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
    const dy = dir === 'up' ? -1 : dir === 'down' ? 1 : 0;
    this.handleMoveVec(sp, dx as -1 | 0 | 1, dy as -1 | 0 | 1, nowMs);
  }

  private handleMoveVec(sp: ServerPlayer, rawDx: number, rawDy: number, nowMs: number): void {
    const dx = rawDx < 0 ? -1 : rawDx > 0 ? 1 : 0;
    const dy = rawDy < 0 ? -1 : rawDy > 0 ? 1 : 0;
    if (dx === 0 && dy === 0) return;

    sp.lastManualMoveAt = nowMs;
    if (sp.path.length > 0 && !sp.attackHeld) {
      sp.pendingAttack = false;
      sp.pendingAttackExpiresAt = 0;
    }
    sp.path = [];
    sp.pendingInteraction = null;
    if (!sp.manualAimActive) {
      this.setPlayerAim(sp, dx, dy);
    }

    if (nowMs - sp.lastMoveAt < MOVE_INTERVAL_MS * 0.72) return;

    const zone = this.getZoneForPlayer(sp);
    const tx = sp.state.x + dx;
    const ty = sp.state.y + dy;

    let destX: number | null = null;
    let destY: number | null = null;

    if (dx !== 0 && dy !== 0) {
      // Diagonal step: allow if target is walkable and at least one orthogonal neighbor is open (no corner clipping)
      const diagOpen =
        isBoxWalkable(zone.map, tx, ty) &&
        (isBoxWalkable(zone.map, tx, sp.state.y) || isBoxWalkable(zone.map, sp.state.x, ty));
      if (diagOpen) {
        destX = tx;
        destY = ty;
      } else if (isBoxWalkable(zone.map, tx, sp.state.y)) {
        // Wall-slide horizontally
        destX = tx;
        destY = sp.state.y;
      } else if (isBoxWalkable(zone.map, sp.state.x, ty)) {
        // Wall-slide vertically
        destX = sp.state.x;
        destY = ty;
      }
    } else if (isBoxWalkable(zone.map, tx, ty)) {
      destX = tx;
      destY = ty;
    }

    if (destX !== null && destY !== null) {
      const prevX = sp.state.x;
      const prevY = sp.state.y;
      sp.state.x = destX;
      sp.state.y = destY;
      sp.lastMoveAt = nowMs;
      if (isTutorialZoneId(sp.state.zoneId)) {
        const moveDx = destX - prevX;
        const moveDy = destY - prevY;
        const d = Math.hypot(moveDx, moveDy);
        if (d > 0.01) {
          this.advanceTutorialProgress(sp, zone, { kind: 'move', tiles: d, dx: moveDx, dy: moveDy }, nowMs);
        }
      }
      this.checkPortalStep(sp, zone, nowMs);
      this.tryAutoPickupAdjacent(sp, zone, nowMs);
    }
  }

  private blockAttackIfMounted(sp: ServerPlayer, nowMs: number): boolean {
    if (!sp.state.activeMountId) return false;
    sp.attackHeld = false;
    sp.pendingAttack = false;
    sp.pendingAttackExpiresAt = 0;
    sp.manualAimActive = false;
    sp.state.isAttacking = false;
    if (sp.lastMountWarnAt === 0 || nowMs - sp.lastMountWarnAt >= 1800) {
      sp.lastMountWarnAt = nowMs;
      sp.send({
        type: 'toast',
        text: 'Cannot attack while mounted! Tap Mount (V) to dismount.',
        tone: 'warning'
      });
    }
    return true;
  }

  private handleTarget(sp: ServerPlayer, monsterId: string | null, hold = false, nowMs = Date.now()): void {
    const zone = this.getZoneForPlayer(sp);
    sp.pendingInteraction = null;
    sp.manualAimActive = false;
    if (!monsterId) {
      this.clearTarget(sp);
      return;
    }
    if (this.blockAttackIfMounted(sp, nowMs)) {
      this.clearTarget(sp);
      return;
    }
    const mon = zone.monsters.get(monsterId);
    if (!mon || mon.hp <= 0) {
      this.clearTarget(sp);
      return;
    }
    sp.state.targetId = monsterId;
    sp.attackHeld = hold;
    sp.pendingAttack = true;
    sp.pendingAttackExpiresAt = nowMs + 260;
    sp.attackPressedAt = nowMs;
    // Turn toward newly targeted enemy so standing skillshots naturally face it
    this.setPlayerAim(sp, mon.x - sp.state.x, mon.y - sp.state.y);
    const effRange = computePlayerStats(sp.state, nowMs).attackRange;
    const dist = Math.hypot(mon.x - sp.state.x, mon.y - sp.state.y);
    const stickActive = Math.hypot(sp.stickVx, sp.stickVy) >= 0.05;
    sp.state.isAttacking = hold && dist <= effRange;
    if (!stickActive && dist > effRange) {
      sp.path = findPath(zone.map, sp.state.x, sp.state.y, mon.x, mon.y);
    } else {
      sp.path = [];
    }
  }

  private handleAttackAim(
    sp: ServerPlayer,
    rawAimX: number,
    rawAimY: number,
    active: boolean,
    nowMs = Date.now()
  ): void {
    if (!active) {
      this.handleAttackRelease(sp, nowMs);
      return;
    }
    if (this.blockAttackIfMounted(sp, nowMs)) {
      return;
    }
    if (!Number.isFinite(rawAimX) || !Number.isFinite(rawAimY)) return;
    const mag = Math.hypot(rawAimX, rawAimY);
    if (mag < 0.05) return;

    const nx = rawAimX / mag;
    const ny = rawAimY / mag;
    if (!sp.manualAimActive) {
      sp.attackPressedAt = nowMs;
    }
    sp.manualAimActive = true;
    sp.manualAimX = nx;
    sp.manualAimY = ny;
    sp.attackHeld = true;
    sp.pendingInteraction = null;
    sp.path = [];
    sp.state.isAttacking = true;
    this.setPlayerAim(sp, nx, ny);
  }

  private handleAttackRelease(sp: ServerPlayer, nowMs = Date.now()): void {
    const wasManualAim = sp.manualAimActive;
    sp.manualAimActive = false;
    sp.attackHeld = false;
    sp.state.isAttacking = false;
    if (wasManualAim) {
      sp.pendingAttack = false;
      sp.pendingAttackExpiresAt = 0;
      if (Math.hypot(sp.stickVx, sp.stickVy) >= 0.05) {
        this.setPlayerAim(sp, sp.stickVx, sp.stickVy);
      }
      return;
    }
    // If the user held for more than a brief tap while walking up, cancel the approach cleanly.
    // For quick taps (< 250ms), preserve pendingAttack so fast clicks still deliver 1 crisp basic attack.
    if (nowMs - sp.attackPressedAt > 250) {
      sp.pendingAttack = false;
      sp.pendingAttackExpiresAt = 0;
      if (sp.state.targetId && sp.path.length > 0 && !sp.pendingInteraction) {
        sp.path = [];
      }
    }
  }

  private spawnProjectile(
    zone: ZoneRuntime,
    cfg: Omit<ServerProjectile, 'id' | 'startX' | 'startY' | 'traveled' | 'hitIds'>
  ): ServerProjectile {
    const id = `prj_${generateId().slice(0, 8)}`;
    const proj: ServerProjectile = {
      ...cfg,
      id,
      startX: cfg.x,
      startY: cfg.y,
      traveled: 0,
      hitIds: new Set()
    };
    zone.projectiles.set(id, proj);
    return proj;
  }

  private isProjectileWallBlocked(map: ZoneMapData, x: number, y: number): boolean {
    const ix = Math.floor(x + 0.5);
    const iy = Math.floor(y + 0.5);
    if (ix < 0 || iy < 0 || ix >= map.width || iy >= map.height) return true;
    const t = map.tiles[iy][ix];
    return t === 'wall' || t === 'tree';
  }

  private grantPrimarySkillXp(sp: ServerPlayer, zone: ZoneRuntime, amount: number, nowMs: number): void {
    const leveledSkill = grantSkillXp(sp.state.skills.combat, this.scaleSkillXp(amount, sp.state));
    sp.dirtySave = true;
    if (leveledSkill) {
      const label = `COMBAT Lv.${sp.state.skills.combat.level}!`;
      this.emitEffect(zone.id, {
        kind: 'skillup',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        text: label,
        color: '#88e3ff',
        timestamp: nowMs
      });
      sp.send({ type: 'toast', text: `Skill Up: ${label}`, tone: 'success' });
    }
  }

  private isRealBowEquipped(player: PlayerState, stats: DerivedCombatStats): boolean {
    const w = player.equipment.weapon;
    if (!w) return false;
    const tpl = ITEM_TEMPLATES[w.templateId];
    if (!tpl || tpl.isBeginnerWeapon) return false;
    return stats.weaponArchetype === 'bow';
  }

  private hasEquippedOrBagArrows(player: PlayerState): boolean {
    if (player.equipment.ammo && player.equipment.ammo.quantity > 0) return true;
    return player.inventory.some((i) => ITEM_TEMPLATES[i.templateId]?.slot === 'ammo' && i.quantity > 0);
  }

  private consumeBowmanArrow(
    sp: ServerPlayer,
    stats: DerivedCombatStats,
    nowMs: number,
    quietIfEmpty = false
  ): boolean {
    if (!sp.state.equipment.ammo || sp.state.equipment.ammo.quantity <= 0) {
      const idx = sp.state.inventory.findIndex((i) => ITEM_TEMPLATES[i.templateId]?.slot === 'ammo' && i.quantity > 0);
      if (idx >= 0) {
        const [bagArrows] = sp.state.inventory.splice(idx, 1);
        bagArrows.slot = 'ammo';
        sp.state.equipment.ammo = bagArrows;
        this.recomputeVitals(sp.state, nowMs);
        sp.dirtySave = true;
      }
    }
    const ammo = sp.state.equipment.ammo;
    if (!ammo || ammo.quantity <= 0) {
      if (!quietIfEmpty && nowMs - (sp.lastOutOfAmmoToastAt ?? 0) >= 2400) {
        sp.lastOutOfAmmoToastAt = nowMs;
        sp.send({
          type: 'toast',
          text: 'Out of arrows! Equip Arrows, craft more at a Fletching Bench, or restock at a Merchant.',
          tone: 'warning'
        });
      }
      return false;
    }
    const saved = stats.arrowSaveChance > 0 && this.rng() < stats.arrowSaveChance;
    if (!saved) {
      ammo.quantity -= 1;
      if (ammo.quantity <= 0) {
        delete sp.state.equipment.ammo;
        this.recomputeVitals(sp.state, nowMs);
      }
      sp.dirtySave = true;
    }
    return true;
  }

  private hasSpellCatalyst(player: PlayerState, spell: SpellDef): boolean {
    const cost = getSpellRuneCost(spell);
    if (!cost) return true;
    return (
      getConsumableQuantity(player, cost.templateId) >= cost.quantity ||
      getConsumableQuantity(player, 'starlight_rune') >= cost.quantity
    );
  }

  private consumeWizardSpellRunes(
    sp: ServerPlayer,
    spell: SpellDef,
    stats: DerivedCombatStats,
    nowMs: number
  ): { ok: boolean; starlightEmpowered: boolean } {
    const cost = getSpellRuneCost(spell);
    if (!cost) return { ok: true, starlightEmpowered: false };
    const primaryOwned = getConsumableQuantity(sp.state, cost.templateId);
    const starlightOwned = getConsumableQuantity(sp.state, 'starlight_rune');
    if (primaryOwned < cost.quantity && starlightOwned < cost.quantity) {
      const runeName = ITEM_TEMPLATES[cost.templateId]?.name ?? cost.templateId;
      sp.send({
        type: 'toast',
        text: `Need ${cost.quantity}× ${runeName} to cast ${spell.name}! Attune at a Runic Altar or buy from a Merchant.`,
        tone: 'warning'
      });
      return { ok: false, starlightEmpowered: false };
    }
    const useStarlight =
      starlightOwned >= cost.quantity && (primaryOwned < cost.quantity || cost.templateId === 'starlight_rune');
    const chosenId = useStarlight ? 'starlight_rune' : cost.templateId;
    const saved = stats.runeSaveChance > 0 && this.rng() < stats.runeSaveChance;
    if (!saved) {
      this.consumeMaterial(sp.state, chosenId, cost.quantity);
      sp.dirtySave = true;
    }
    if (useStarlight) {
      sp.starlightEmpoweredUntil = nowMs + 2600;
    }
    return { ok: true, starlightEmpowered: useStarlight };
  }

  private handleCastSpell(
    sp: ServerPlayer,
    spellId: string,
    nowMs: number,
    explicitAimX?: number,
    explicitAimY?: number,
    rawDistanceRatio?: number
  ): void {
    if (this.blockAttackIfMounted(sp, nowMs)) {
      return;
    }
    const spell = SPELLS[spellId];
    if (!spell) return;
    if (spell.classId !== 'beginner' && spell.classId !== sp.state.classId) {
      sp.send({ type: 'toast', text: 'Your class cannot use that ability.', tone: 'warning' });
      return;
    }
    const reqTier = getSpellJobTier(spell);
    const curTier = getPlayerJobTier(sp.state);
    if (curTier < reqTier) {
      const clsName = CLASS_DEFS[sp.state.classId].name;
      sp.send({
        type: 'toast',
        text:
          reqTier === 1
            ? `Requires 1st Job (${clsName}, Lv.${FIRST_JOB_UNLOCK_LEVEL}).`
            : `Requires 2nd Job Specialization (Lv.${SUBCLASS_UNLOCK_LEVEL}).`,
        tone: 'warning'
      });
      return;
    }
    if (spell.requiredSubClass && sp.state.subClass !== spell.requiredSubClass) {
      const reqDef = SUBCLASS_DEFS[spell.requiredSubClass];
      sp.send({
        type: 'toast',
        text: `Requires 2nd Job Specialization: ${reqDef?.name ?? spell.requiredSubClass}.`,
        tone: 'warning'
      });
      return;
    }
    if (sp.state.level < spell.unlockLevel) {
      sp.send({ type: 'toast', text: `Unlocks at Level ${spell.unlockLevel}.`, tone: 'warning' });
      return;
    }
    if (!isSpellBoundOnAnyBar(sp.state, spellId)) {
      sp.send({ type: 'toast', text: 'Bind this ability to an Action Bar first.', tone: 'warning' });
      return;
    }
    const weaponCheck = checkSpellWeaponRequirement(sp.state, spell);
    if (!weaponCheck.ok) {
      sp.send({
        type: 'toast',
        text: weaponCheck.missingHint ?? `${spell.name} requires a matching weapon equipped.`,
        tone: 'warning'
      });
      return;
    }

    const readyAt = sp.state.spellCooldowns[spellId] ?? 0;
    if (nowMs < readyAt) return;
    if (sp.state.mp < spell.mpCost) {
      sp.send({ type: 'toast', text: 'Not enough Mana! Use a Sapphire Potion.', tone: 'warning' });
      return;
    }

    const zone = this.getZoneForPlayer(sp);
    const stats = computePlayerStats(sp.state, nowMs);
    if (doesSpellConsumeArrow(spell) && this.isRealBowEquipped(sp.state, stats)) {
      if (!this.consumeBowmanArrow(sp, stats, nowMs)) {
        return;
      }
    }
    if (spell.classId === 'wizard') {
      const runeResult = this.consumeWizardSpellRunes(sp, spell, stats, nowMs);
      if (!runeResult.ok) {
        return;
      }
    }
    const computeSpellCd = (baseMs: number, masteryRank: number, perRankCdr = 0.04): number => {
      const factor = Math.max(0.45, stats.cooldownMultiplier * (1 - masteryRank * perRankCdr));
      const minCd = spell.isSpammable ? 280 : 600;
      return Math.max(minCd, Math.round(baseMs * factor));
    };

    // Optional fresh 360-degree aim direction from client (e.g. ability drag-and-release aim stick)
    const hasExplicitAim =
      typeof explicitAimX === 'number' &&
      typeof explicitAimY === 'number' &&
      Number.isFinite(explicitAimX) &&
      Number.isFinite(explicitAimY) &&
      Math.hypot(explicitAimX, explicitAimY) >= 0.1;

    let aimX: number;
    let aimY: number;
    if (hasExplicitAim) {
      const explicitMag = Math.hypot(explicitAimX!, explicitAimY!);
      aimX = explicitAimX! / explicitMag;
      aimY = explicitAimY! / explicitMag;
      if (!sp.manualAimActive) {
        this.setPlayerAim(sp, aimX, aimY);
      }
    } else {
      const aimMag = Math.hypot(sp.state.aimX, sp.state.aimY);
      aimX = aimMag >= 0.05 ? sp.state.aimX / aimMag : 1;
      aimY = aimMag >= 0.05 ? sp.state.aimY / aimMag : 0;
    }

    const activeMutatorId = getActiveSpellMutatorId(sp.state, spell.id);

    // 1. Knight Shield Block
    if (spell.kind === 'block') {
      const blockRank = getSkillRank(sp.state, 'kn_block_mastery');
      sp.state.mp -= spell.mpCost;
      sp.state.spellCooldowns[spellId] = nowMs + computeSpellCd(spell.cooldownMs, blockRank, 0.05);
      this.startCombatAction(
        sp,
        zone,
        getSpellFeelProfile(spell.id, sp.state, getEffectiveCombatFeel(sp.state)),
        aimX,
        aimY,
        nowMs,
        { spellId: spell.id, mutatorId: activeMutatorId }
      );
      const duration = (spell.blockDurationMs ?? 1800) + blockRank * 180;
      sp.state.blockUntil = Math.max(sp.state.blockUntil, nowMs + duration);
      const wardBonus = hasMutator(sp.state, 'kn_mut_block_ward') ? 40 : 0;
      if (spell.shieldAmount || wardBonus > 0) {
        const baseWard = (spell.shieldAmount ?? 0) + blockRank * 12 + wardBonus + Math.round(stats.defense * 0.6);
        const scaledWard = Math.round(baseWard * (1 + stats.shieldPowerPct));
        sp.state.shieldHp = Math.max(sp.state.shieldHp, scaledWard);
      }
      if (hasMutator(sp.state, 'kn_mut_block_ward')) {
        const healAmt = Math.round(32 * (1 + stats.healPowerPct));
        sp.state.hp = Math.min(sp.state.maxHp, sp.state.hp + healAmt);
        this.emitEffect(zone.id, {
          kind: 'heal',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: sp.state.x,
          toY: sp.state.y,
          value: healAmt,
          text: `+${healAmt} HP`,
          color: '#7be08a',
          timestamp: nowMs
        });
      }
      this.emitEffect(zone.id, {
        kind: 'block',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        angle: Math.atan2(aimY, aimX),
        text: hasMutator(sp.state, 'kn_mut_block_riposte') ? 'RIPOSTE GUARD!' : 'GUARD!',
        color: spell.color,
        sourcePlayerId: sp.state.id,
        actionKind: 'block',
        spellId: spell.id,
        mutatorId: activeMutatorId,
        timestamp: nowMs
      });
      return;
    }

    // 2. Wizard Arcane Blink (instant short-range directional teleport with i-frames)
    if (spell.kind === 'blink') {
      const blinkRank = getSkillRank(sp.state, 'wz_blink_mastery');
      sp.state.mp -= spell.mpCost;
      sp.state.spellCooldowns[spellId] = nowMs + computeSpellCd(spell.cooldownMs, blinkRank, 0.06);
      this.cancelCombatActionForMobility(sp);
      const moveDistanceRatio = clampMovementDistanceRatio(rawDistanceRatio);
      const maxDist = ((spell.dashDistance ?? 3.8) + blinkRank * 0.3) * moveDistanceRatio;
      const startX = sp.state.x;
      const startY = sp.state.y;
      let bestX = startX;
      let bestY = startY;
      // Step along facing ray so Wizard can blink across thin water/hazards but never land inside solid walls!
      const samples = 20;
      for (let i = 1; i <= samples; i++) {
        const d = (maxDist * i) / samples;
        const cx = startX + aimX * d;
        const cy = startY + aimY * d;
        const ix = Math.floor(cx + 0.5);
        const iy = Math.floor(cy + 0.5);
        if (ix < 0 || iy < 0 || ix >= zone.map.width || iy >= zone.map.height) break;
        const tile = zone.map.tiles[iy][ix];
        if (tile === 'wall' || tile === 'tree') break;
        if (isBoxWalkable(zone.map, cx, cy)) {
          bestX = cx;
          bestY = cy;
        }
      }
      sp.state.x = bestX;
      sp.state.y = bestY;
      sp.path = [];
      sp.state.invulnUntil = Math.max(sp.state.invulnUntil, nowMs + (spell.invulnDurationMs ?? 360));
      this.emitEffect(zone.id, {
        kind: 'blink',
        fromX: startX,
        fromY: startY,
        toX: bestX,
        toY: bestY,
        text: 'BLINK!',
        color: spell.color,
        timestamp: nowMs
      });
      if (isTutorialZoneId(zone.id)) {
        this.advanceTutorialProgress(sp, zone, { kind: 'move_ability', spellId: spell.id }, nowMs);
        this.dispatchQuestEvent(sp, zone, { kind: 'move_ability_used', spellId: spell.id }, nowMs);
      }
      if (hasMutator(sp.state, 'wz_mut_blink_decoy')) {
        const decoyRadius = 2.2 + stats.aoeRadiusBonus;
        this.emitEffect(zone.id, {
          kind: 'aoe',
          fromX: startX,
          fromY: startY,
          toX: startX,
          toY: startY,
          radius: decoyRadius,
          text: 'FROST DECOY!',
          color: '#8ce3ff',
          timestamp: nowMs
        });
        for (const mon of zone.monsters.values()) {
          if (mon.hp <= 0) continue;
          if (Math.hypot(mon.x - startX, mon.y - startY) <= decoyRadius + (mon.isBoss ? 0.5 : 0.25)) {
            this.applyDamageToMonster(sp, zone, mon, 1.45, 0, '#8ce3ff', nowMs, false, true, false, spell.id);
          }
        }
      }
      if (hasMutator(sp.state, 'wz_mut_blink_surge')) {
        sp.state.buffs = sp.state.buffs.filter((b) => b.id !== 'phase_surge' && b.expiresAt > nowMs);
        sp.state.buffs.push({
          id: 'phase_surge',
          name: 'Surge',
          kind: 'buff',
          expiresAt: nowMs + 4500,
          critBonus: 22,
          magicBonus: 15,
          iconKey: 'arcane_brilliance',
          description: 'Blink surge: +22% Crit Chance, +15 MAG.',
          sourceName: `Cast by ${sp.state.name}`
        });
      }
      if (hasEquippedAspect(sp.state.equipment, 'aspect_frost_wake')) {
        this.triggerFrostWake(sp, zone, bestX, bestY, nowMs);
      }
      this.tryAutoPickupAdjacent(sp, zone, nowMs);
      this.checkPortalStep(sp, zone, nowMs);
      return;
    }

    // 3. Bowman Roll & Beginner Step (fast directional dash with i-frames through bullets!)
    if (spell.kind === 'dodge_roll') {
      const isRangerRoll = spellId === 'ranger_dodge_roll';
      const isBeginnerStep = spellId === 'beginner_nimble_step';
      const rollRank = isRangerRoll
        ? getSkillRank(sp.state, 'rg_roll_mastery')
        : isBeginnerStep
          ? getSkillRank(sp.state, 'bg_step_mastery')
          : 0;
      sp.state.mp -= spell.mpCost;
      sp.state.spellCooldowns[spellId] = nowMs + computeSpellCd(spell.cooldownMs, rollRank, isRangerRoll ? 0.07 : 0.08);
      this.cancelCombatActionForMobility(sp);
      const startX = sp.state.x;
      const startY = sp.state.y;
      const moveDistanceRatio = clampMovementDistanceRatio(rawDistanceRatio);
      const fullDist = (spell.dashDistance ?? 3.2) + rollRank * (isRangerRoll ? 0.3 : 0.25);
      const dist = fullDist * moveDistanceRatio;
      const baseDashDurationMs = isRangerRoll ? 240 : 210;
      const dashDurationMs = Math.round(baseDashDurationMs * (0.55 + 0.45 * moveDistanceRatio));
      sp.dashVx = aimX;
      sp.dashVy = aimY;
      sp.dashSpeed = dist / (dashDurationMs / 1000);
      sp.dashUntil = nowMs + dashDurationMs;
      sp.pendingFrostWake = isRangerRoll && hasEquippedAspect(sp.state.equipment, 'aspect_frost_wake');
      sp.path = [];
      const extraStepInvuln = isBeginnerStep && hasMutator(sp.state, 'bg_mut_step_guard') ? 120 : 0;
      sp.state.invulnUntil = Math.max(
        sp.state.invulnUntil,
        nowMs + (spell.invulnDurationMs ?? 450) + rollRank * (isRangerRoll ? 60 : 30) + extraStepInvuln
      );
      this.emitEffect(zone.id, {
        kind: 'dodge',
        fromX: startX,
        fromY: startY,
        toX: startX + aimX * Math.min(1.4, dist),
        toY: startY + aimY * Math.min(1.4, dist),
        text: isRangerRoll ? 'ROLL!' : 'STEP!',
        color: spell.color,
        timestamp: nowMs
      });
      if (isTutorialZoneId(zone.id)) {
        this.advanceTutorialProgress(sp, zone, { kind: 'move_ability', spellId: spell.id }, nowMs);
        this.dispatchQuestEvent(sp, zone, { kind: 'move_ability_used', spellId: spell.id }, nowMs);
      }
      if (isBeginnerStep && hasMutator(sp.state, 'bg_mut_step_swift')) {
        sp.state.buffs = sp.state.buffs.filter((b) => b.id !== 'fleet_footwork' && b.expiresAt > nowMs);
        sp.state.buffs.push({
          id: 'fleet_footwork',
          name: 'Fleet',
          kind: 'buff',
          expiresAt: nowMs + 3000,
          moveSpeedBonus: 0.18,
          iconKey: 'wind_haste',
          description: 'Step rune: +18% Move Speed for 3s.',
          sourceName: `Cast by ${sp.state.name}`
        });
      }
      if (isBeginnerStep && hasMutator(sp.state, 'bg_mut_step_guard')) {
        const stepWard = Math.round(24 * (1 + stats.shieldPowerPct));
        sp.state.shieldHp = Math.max(sp.state.shieldHp, stepWard);
      }
      if (isRangerRoll && hasMutator(sp.state, 'rg_mut_roll_ambush')) {
        sp.state.buffs = sp.state.buffs.filter((b) => b.id !== 'ambush_reload' && b.expiresAt > nowMs);
        sp.state.buffs.push({
          id: 'ambush_reload',
          name: 'Ambush',
          kind: 'buff',
          expiresAt: nowMs + 4000,
          critBonus: 30,
          attackBonus: 16,
          iconKey: 'hawk_eye',
          description: 'Roll ambush: +30% Crit Chance, +16 ATK.',
          sourceName: `Cast by ${sp.state.name}`
        });
        if (sp.state.spellCooldowns.ranger_piercing_shot) {
          sp.state.spellCooldowns.ranger_piercing_shot = Math.max(
            nowMs,
            sp.state.spellCooldowns.ranger_piercing_shot - 1500
          );
        }
      }
      if (isRangerRoll && hasMutator(sp.state, 'rg_mut_roll_caltrops')) {
        const trapRadius = 2.1 + stats.aoeRadiusBonus;
        this.emitEffect(zone.id, {
          kind: 'aoe',
          fromX: startX,
          fromY: startY,
          toX: startX,
          toY: startY,
          radius: trapRadius,
          text: 'CALTROPS!',
          color: '#7be08a',
          timestamp: nowMs
        });
        for (const mon of zone.monsters.values()) {
          if (mon.hp <= 0) continue;
          if (Math.hypot(mon.x - startX, mon.y - startY) <= trapRadius + (mon.isBoss ? 0.5 : 0.25)) {
            this.applyDamageToMonster(sp, zone, mon, 1.35, 0, '#7be08a', nowMs, false, true);
          }
        }
      }
      return;
    }

    // 4. Self heals, shields, and combat buffs
    if (spell.kind === 'heal' || spell.kind === 'shield' || spell.kind === 'dash_buff') {
      const utilMasteryMap: Record<string, { nodeId: string; cdPerRank: number; powerPerRank: number }> = {
        beginner_quick_patch: { nodeId: 'bg_patch_mastery', cdPerRank: 0.08, powerPerRank: 0.18 },
        knight_sanctuary_mend: { nodeId: 'kn_mend_mastery', cdPerRank: 0.08, powerPerRank: 0.18 },
        wizard_mana_barrier: { nodeId: 'wz_barrier_mastery', cdPerRank: 0.07, powerPerRank: 0.18 },
        ranger_natures_mend: { nodeId: 'rg_mend_mastery', cdPerRank: 0.06, powerPerRank: 0.16 },
        ranger_shadowstep: { nodeId: 'rg_focus_mastery', cdPerRank: 0.06, powerPerRank: 0.15 },
        paladin_aegis_consecration: { nodeId: 'pld_purify_mastery', cdPerRank: 0.06, powerPerRank: 0.15 }
      };
      const um = utilMasteryMap[spell.id];
      const uRank = um ? getSkillRank(sp.state, um.nodeId) : 0;
      const uScale = 1 + uRank * (um?.powerPerRank ?? 0);

      sp.state.mp -= spell.mpCost;
      sp.state.spellCooldowns[spellId] = nowMs + computeSpellCd(spell.cooldownMs, uRank, um?.cdPerRank ?? 0.05);
      const utilAction = this.startCombatAction(
        sp,
        zone,
        getSpellFeelProfile(spell.id, sp.state, getEffectiveCombatFeel(sp.state)),
        aimX,
        aimY,
        nowMs,
        { spellId: spell.id, mutatorId: activeMutatorId }
      );
      if (spell.id === 'ranger_shadowstep') {
        this.emitEffect(zone.id, {
          kind: 'aoe',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: sp.state.x,
          toY: sp.state.y,
          radius: 1.4,
          text: 'FOCUS!',
          color: spell.color,
          sourcePlayerId: sp.state.id,
          actionKind: utilAction?.kind ?? 'focus',
          spellId: spell.id,
          mutatorId: activeMutatorId,
          timestamp: nowMs
        });
      }

      if (spell.cleansesDebuffs) {
        const beforeCount = sp.state.buffs.length;
        sp.state.buffs = sp.state.buffs.filter((b) => b.kind !== 'debuff');
        if (sp.state.buffs.length < beforeCount) {
          this.emitEffect(zone.id, {
            kind: 'heal',
            fromX: sp.state.x,
            fromY: sp.state.y,
            toX: sp.state.x,
            toY: sp.state.y - 0.35,
            text: 'CLEANSED!',
            color: '#fef08a',
            timestamp: nowMs
          });
        }
      }

      if (spell.healAmount) {
        const heal = Math.round(
          (spell.healAmount * uScale + stats.magicPower * 0.8 + sp.state.level * 5) * (1 + stats.healPowerPct)
        );
        sp.state.hp = Math.min(sp.state.maxHp, sp.state.hp + heal);
        this.emitEffect(zone.id, {
          kind: 'heal',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: sp.state.x,
          toY: sp.state.y,
          value: heal,
          text: `+${heal} HP`,
          color: spell.color,
          sourcePlayerId: sp.state.id,
          actionKind: utilAction?.kind,
          spellId: spell.id,
          mutatorId: activeMutatorId,
          timestamp: nowMs
        });
        // Knight Sanctuary Mend (Beacon) & Paladin Purify heal nearby party allies
        if (
          (spell.id === 'knight_sanctuary_mend' && hasMutator(sp.state, 'kn_mut_mend_beacon')) ||
          spell.id === 'paladin_aegis_consecration'
        ) {
          const partyRadius = spell.id === 'paladin_aegis_consecration' ? Math.max(6.5, spell.aoeRadius) : 5.5;
          const allyHeal = Math.max(
            1,
            Math.round(heal * (spell.id === 'paladin_aegis_consecration' ? 0.85 : 0.65))
          );
          for (const ally of this.getXpRecipients(sp, zone.id)) {
            if (ally.state.id === sp.state.id) continue;
            if (Math.hypot(ally.state.x - sp.state.x, ally.state.y - sp.state.y) <= partyRadius) {
              if (spell.cleansesDebuffs) {
                ally.state.buffs = ally.state.buffs.filter((b) => b.kind !== 'debuff');
              }
              ally.state.hp = Math.min(ally.state.maxHp, ally.state.hp + allyHeal);
              this.emitEffect(zone.id, {
                kind: 'heal',
                fromX: ally.state.x,
                fromY: ally.state.y,
                toX: ally.state.x,
                toY: ally.state.y,
                value: allyHeal,
                text: spell.cleansesDebuffs ? `CLEANSED +${allyHeal}` : `+${allyHeal} HP`,
                color: spell.id === 'paladin_aegis_consecration' ? '#fef08a' : '#7be08a',
                timestamp: nowMs
              });
            }
          }
        }
      }

      let bonusShield = 0;
      if (spell.id === 'beginner_quick_patch' && hasMutator(sp.state, 'bg_mut_patch_shield')) bonusShield += 32;
      if (spell.id === 'knight_sanctuary_mend' && hasMutator(sp.state, 'kn_mut_mend_aegis')) bonusShield += 48;
      if (spell.id === 'wizard_mana_barrier' && hasMutator(sp.state, 'wz_mut_barrier_mirror')) bonusShield += 30;
      if (spell.id === 'ranger_natures_mend' && hasMutator(sp.state, 'rg_mut_mend_ward')) bonusShield += 50;
      if (spell.id === 'ranger_shadowstep') bonusShield += uRank * 10;

      if (spell.shieldAmount || bonusShield > 0) {
        const baseWard = (spell.shieldAmount ?? 0) * uScale + bonusShield;
        const shield = Math.round(
          (baseWard + stats.defense * 1.1 + stats.magicPower * 0.5) * (1 + stats.shieldPowerPct)
        );
        sp.state.shieldHp = Math.max(sp.state.shieldHp, shield);
        const wardEffectRadius =
          spell.id === 'paladin_aegis_consecration'
            ? hasMutator(sp.state, 'pld_mut_purify_radiance')
              ? 2.65
              : 2.15
            : spell.id === 'knight_sanctuary_mend'
              ? 1.75
              : 1.15;
        this.emitEffect(zone.id, {
          kind: 'aoe',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: sp.state.x,
          toY: sp.state.y,
          radius: wardEffectRadius,
          text: `Ward +${shield}`,
          color: spell.color,
          sourcePlayerId: sp.state.id,
          actionKind: utilAction?.kind,
          spellId: spell.id,
          mutatorId: activeMutatorId,
          timestamp: nowMs
        });
        if (spell.id === 'paladin_aegis_consecration' && hasMutator(sp.state, 'pld_mut_purify_radiance')) {
          for (const ally of this.getXpRecipients(sp, zone.id)) {
            if (Math.hypot(ally.state.x - sp.state.x, ally.state.y - sp.state.y) <= 6.5) {
              if (ally.state.id !== sp.state.id) {
                ally.state.shieldHp = Math.max(ally.state.shieldHp, Math.round(shield * 0.85));
              }
              ally.state.buffs = ally.state.buffs.filter((b) => b.id !== 'purity_ward' && b.expiresAt > nowMs);
              ally.state.buffs.push({
                id: 'purity_ward',
                name: 'Purity Ward',
                kind: 'buff',
                expiresAt: nowMs + 4000,
                defenseBonus: 14,
                damageReductionPct: 0.12,
                iconKey: 'shield_circle',
                description: 'Paladin Purity Ward: +14 DEF and 12% Damage Reduction.',
                sourceName: sp.state.name
              });
            }
          }
        }
      } else if (spell.id === 'knight_sanctuary_mend') {
        this.emitEffect(zone.id, {
          kind: 'aoe',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: sp.state.x,
          toY: sp.state.y,
          radius: hasMutator(sp.state, 'kn_mut_mend_beacon') ? 3.25 : 1.55,
          color: spell.color,
          sourcePlayerId: sp.state.id,
          actionKind: utilAction?.kind,
          spellId: spell.id,
          mutatorId: activeMutatorId,
          timestamp: nowMs
        });
      }

      // Legendary Aspect: Sanctuary Aegis (Healing or shielding abilities restore 10% extra Max HP to nearby party allies)
      if (
        (spell.healAmount || spell.shieldAmount || bonusShield > 0) &&
        hasEquippedAspect(sp.state.equipment, 'aspect_sanctuary_aegis')
      ) {
        for (const ally of this.getXpRecipients(sp, zone.id)) {
          if (ally.state.id === sp.state.id) continue;
          if (Math.hypot(ally.state.x - sp.state.x, ally.state.y - sp.state.y) <= 6.5) {
            const aegisHeal = Math.max(10, Math.round(ally.state.maxHp * 0.1));
            ally.state.hp = Math.min(ally.state.maxHp, ally.state.hp + aegisHeal);
            this.emitEffect(zone.id, {
              kind: 'heal',
              fromX: sp.state.x,
              fromY: sp.state.y,
              toX: ally.state.x,
              toY: ally.state.y,
              value: aegisHeal,
              text: `AEGIS +${aegisHeal}`,
              color: '#fef08a',
              timestamp: nowMs
            });
          }
        }
      }

      // Paladin Purify — Rebuke holy knockback shockwave!
      if (spell.id === 'paladin_aegis_consecration' && hasMutator(sp.state, 'pld_mut_purify_rebuke')) {
        const rebukeRadius = 3.0 + stats.aoeRadiusBonus;
        this.emitEffect(zone.id, {
          kind: 'aoe',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: sp.state.x,
          toY: sp.state.y,
          radius: rebukeRadius,
          text: 'HOLY REBUKE!',
          color: '#fef08a',
          sourcePlayerId: sp.state.id,
          actionKind: utilAction?.kind,
          spellId: spell.id,
          mutatorId: activeMutatorId,
          timestamp: nowMs
        });
        for (const mon of zone.monsters.values()) {
          if (mon.hp <= 0) continue;
          const dist = Math.hypot(mon.x - sp.state.x, mon.y - sp.state.y);
          if (dist <= rebukeRadius + (mon.isBoss ? 0.5 : 0.25)) {
            this.applyDamageToMonster(sp, zone, mon, 1.7, 0, '#fef08a', nowMs, false, true, false, spell.id);
            if (mon.hp > 0 && !mon.isBoss && !mon.isTrainingDummy) {
              const nx = (mon.x - sp.state.x) / Math.max(0.01, dist);
              const ny = (mon.y - sp.state.y) / Math.max(0.01, dist);
              const targetX = mon.x + nx * 1.4;
              const targetY = mon.y + ny * 1.4;
              if (isBoxWalkable(zone.map, targetX, targetY)) {
                mon.x = targetX;
                mon.y = targetY;
              }
            }
          }
        }
      }

      // Utility mutators granting MP, bursts, or CD trims
      let bonusMp = 0;
      if (spell.id === 'beginner_quick_patch' && hasMutator(sp.state, 'bg_mut_patch_mana')) bonusMp += 16;
      if (spell.id === 'wizard_mana_barrier' && hasMutator(sp.state, 'wz_mut_barrier_mirror')) bonusMp += 24;
      if (spell.id === 'ranger_natures_mend' && hasMutator(sp.state, 'rg_mut_mend_spring')) bonusMp += 24;
      if (bonusMp > 0) {
        sp.state.mp = Math.min(sp.state.maxMp, sp.state.mp + bonusMp);
      }
      if (spell.id === 'wizard_mana_barrier' && hasMutator(sp.state, 'wz_mut_barrier_burst')) {
        const burstRadius = 2.4 + stats.aoeRadiusBonus;
        this.emitEffect(zone.id, {
          kind: 'aoe',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: sp.state.x,
          toY: sp.state.y,
          radius: burstRadius,
          text: 'RUNIC PULSE!',
          color: '#73b3ff',
          sourcePlayerId: sp.state.id,
          actionKind: utilAction?.kind,
          spellId: spell.id,
          mutatorId: activeMutatorId,
          timestamp: nowMs
        });
        for (const mon of zone.monsters.values()) {
          if (mon.hp <= 0) continue;
          if (Math.hypot(mon.x - sp.state.x, mon.y - sp.state.y) <= burstRadius + (mon.isBoss ? 0.5 : 0.25)) {
            this.applyDamageToMonster(sp, zone, mon, 1.35, 0, '#73b3ff', nowMs, false, true, false, spell.id);
          }
        }
      }
      if (spell.id === 'ranger_shadowstep' && hasMutator(sp.state, 'rg_mut_focus_tempo')) {
        for (const cdKey of ['ranger_piercing_shot', 'ranger_volley', 'ranger_thorn_rain']) {
          if (sp.state.spellCooldowns[cdKey]) {
            sp.state.spellCooldowns[cdKey] = Math.max(nowMs, sp.state.spellCooldowns[cdKey] - 2000);
          }
        }
      }

      if (spell.buffDurationMs) {
        const extraDuration = spell.id === 'ranger_shadowstep' ? uRank * 1500 : 0;
        const extraCrit = spell.id === 'ranger_shadowstep' && hasMutator(sp.state, 'rg_mut_focus_eagle') ? 15 : 0;
        const extraAtk = spell.id === 'ranger_shadowstep' && hasMutator(sp.state, 'rg_mut_focus_eagle') ? 14 : 0;
        const extraMove = spell.id === 'ranger_natures_mend' && hasMutator(sp.state, 'rg_mut_mend_spring') ? 0.15 : undefined;
        sp.state.buffs = sp.state.buffs.filter((b) => b.id !== spell.id && b.expiresAt > nowMs);
        sp.state.buffs.push({
          id: spell.id,
          name: spell.name,
          kind: 'buff',
          expiresAt: nowMs + spell.buffDurationMs + extraDuration,
          critBonus: (spell.critBonus ?? 0) + extraCrit || undefined,
          defenseBonus: spell.kind === 'heal' ? 6 : undefined,
          attackBonus: spell.kind === 'dash_buff' ? 8 + extraAtk : undefined,
          moveSpeedBonus: extraMove,
          iconKey: spell.icon,
          description: spell.description,
          sourceName: `Cast by ${sp.state.name}`
        });
      }
      return;
    }

    // 4b. Dedicated Self-Buff Abilities (2nd Job mantles, armors, veils, frenzies)
    if (spell.kind === 'self_buff' && spell.buffSpec) {
      const selfMasteryMap: Record<string, { nodeId: string; extraDurMsPerRank: number }> = {
        berserker_bloodlust: { nodeId: 'bsk_bloodlust_mastery', extraDurMsPerRank: 3000 },
        pyro_flame_aura: { nodeId: 'pyro_mantle_mastery', extraDurMsPerRank: 4000 },
        cryo_frost_armor: { nodeId: 'cryo_armor_mastery', extraDurMsPerRank: 3000 },
        warden_shadow_veil: { nodeId: 'wrd_veil_mastery', extraDurMsPerRank: 3000 }
      };
      const sm = selfMasteryMap[spell.id];
      const sRank = sm ? getSkillRank(sp.state, sm.nodeId) : 0;

      sp.state.mp -= spell.mpCost;
      sp.state.spellCooldowns[spellId] = nowMs + computeSpellCd(spell.cooldownMs, sRank, 0.06);
      const selfAction = this.startCombatAction(
        sp,
        zone,
        getSpellFeelProfile(spell.id, sp.state, getEffectiveCombatFeel(sp.state)),
        aimX,
        aimY,
        nowMs,
        { spellId: spell.id, mutatorId: activeMutatorId }
      );

      let extraShield = 0;
      let extraHeal = 0;
      let extraMp = 0;
      if (spell.id === 'berserker_bloodlust' && hasMutator(sp.state, 'bsk_mut_bloodlust_siphon')) {
        extraHeal += 65;
        extraShield += 55;
      }
      if (spell.id === 'pyro_flame_aura' && hasMutator(sp.state, 'pyro_mut_mantle_ward')) extraShield += 65;
      if (spell.id === 'cryo_frost_armor' && hasMutator(sp.state, 'cryo_mut_armor_crystal')) {
        extraShield += 50;
        extraMp += 28;
      }
      if (spell.id === 'warden_shadow_veil' && hasMutator(sp.state, 'wrd_mut_veil_bloom')) {
        extraShield += 65;
        extraHeal += 45;
      }
      if (spell.id === 'warden_shadow_veil' && hasMutator(sp.state, 'wrd_mut_veil_ambush')) {
        if (sp.state.spellCooldowns.warden_venom_barrage) {
          sp.state.spellCooldowns.warden_venom_barrage = Math.max(
            nowMs,
            sp.state.spellCooldowns.warden_venom_barrage - 2000
          );
        }
      }

      if (spell.shieldAmount || extraShield > 0) {
        const shieldMult = spell.id === 'cryo_frost_armor' ? 1 + sRank * 0.15 : 1;
        const shield = Math.round(
          ((spell.shieldAmount ?? 0) * shieldMult + extraShield + stats.defense * 0.8 + stats.magicPower * 0.5) *
            (1 + stats.shieldPowerPct)
        );
        sp.state.shieldHp = Math.max(sp.state.shieldHp, shield);
      }
      if (extraHeal > 0) {
        const healed = Math.round(extraHeal * (1 + stats.healPowerPct));
        sp.state.hp = Math.min(sp.state.maxHp, sp.state.hp + healed);
      }
      if (extraMp > 0) {
        sp.state.mp = Math.min(sp.state.maxMp, sp.state.mp + extraMp);
      }
      if (spell.invulnDurationMs) {
        sp.state.invulnUntil = Math.max(sp.state.invulnUntil, nowMs + spell.invulnDurationMs);
      }

      const spec = { ...spell.buffSpec };
      if (spell.id === 'berserker_bloodlust' && hasMutator(sp.state, 'bsk_mut_bloodlust_fury')) {
        spec.attackBonus = (spec.attackBonus ?? 0) + 16;
        spec.critBonus = (spec.critBonus ?? 0) + 10;
      }
      if (spell.id === 'pyro_flame_aura' && hasMutator(sp.state, 'pyro_mut_mantle_ward')) {
        spec.magicBonus = (spec.magicBonus ?? 0) + 14;
      }
      if (spell.id === 'warden_shadow_veil' && hasMutator(sp.state, 'wrd_mut_veil_ambush')) {
        spec.critBonus = (spec.critBonus ?? 0) + 18;
      }

      const durMs = (spell.buffDurationMs ?? 20_000) + sRank * (sm?.extraDurMsPerRank ?? 0);
      this.applySpellBuffToPlayer(sp, spec, durMs, `Cast by ${sp.state.name}`, nowMs);
      this.recomputeVitals(sp.state, nowMs);
      this.emitEffect(zone.id, {
        kind: 'aoe',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        radius: spell.id === 'berserker_bloodlust' ? 2.15 : 1.5,
        text: `${spell.name.toUpperCase()}!`,
        color: spell.color,
        sourcePlayerId: sp.state.id,
        actionKind: selfAction?.kind,
        spellId: spell.id,
        mutatorId: activeMutatorId,
        timestamp: nowMs
      });

      // AoE burst mutators on self-buff cast (Sunfire Nova / Glacier Shatter)
      if (
        (spell.id === 'pyro_flame_aura' && hasMutator(sp.state, 'pyro_mut_mantle_flare')) ||
        (spell.id === 'cryo_frost_armor' && hasMutator(sp.state, 'cryo_mut_armor_shatter'))
      ) {
        const bRadius = 2.6 + stats.aoeRadiusBonus;
        const bMult = spell.id === 'pyro_flame_aura' ? 1.65 : 1.55;
        for (const mon of zone.monsters.values()) {
          if (mon.hp <= 0) continue;
          if (Math.hypot(mon.x - sp.state.x, mon.y - sp.state.y) <= bRadius + (mon.isBoss ? 0.5 : 0.25)) {
            this.applyDamageToMonster(sp, zone, mon, bMult, 0, spell.color, nowMs, false, true, false, spell.id);
          }
        }
      }

      sp.send({ type: 'toast', text: `${spell.name} active!`, tone: 'success' });
      return;
    }

    // 4c. Auto-Applied Party-Wide Buff Abilities (applies to ALL party members in the same zone!)
    if (spell.kind === 'party_buff' && spell.buffSpec) {
      const partyMasteryMap: Record<string, { nodeId: string; extraDurMsPerRank: number; cdPerRank: number }> = {
        knight_war_cry: { nodeId: 'kn_warcry_mastery', extraDurMsPerRank: 5000, cdPerRank: 0.07 },
        wizard_arcane_brilliance: { nodeId: 'wz_brilliance_mastery', extraDurMsPerRank: 5000, cdPerRank: 0.07 },
        ranger_wind_haste: { nodeId: 'rg_haste_mastery', extraDurMsPerRank: 4000, cdPerRank: 0.06 },
        sniper_eagle_eye: { nodeId: 'snp_eyes_mastery', extraDurMsPerRank: 5000, cdPerRank: 0.06 }
      };
      const pm = partyMasteryMap[spell.id];
      const pRank = pm ? getSkillRank(sp.state, pm.nodeId) : 0;

      sp.state.mp -= spell.mpCost;
      sp.state.spellCooldowns[spellId] = nowMs + computeSpellCd(spell.cooldownMs, pRank, pm?.cdPerRank ?? 0.06);
      const partyAction = this.startCombatAction(
        sp,
        zone,
        getSpellFeelProfile(spell.id, sp.state, getEffectiveCombatFeel(sp.state)),
        aimX,
        aimY,
        nowMs,
        { spellId: spell.id, mutatorId: activeMutatorId }
      );

      const spec = { ...spell.buffSpec };
      if (spell.id === 'knight_war_cry' && hasMutator(sp.state, 'kn_mut_warcry_valor')) {
        spec.attackBonus = (spec.attackBonus ?? 0) + 10;
        spec.critBonus = (spec.critBonus ?? 0) + 6;
      }
      if (spell.id === 'wizard_arcane_brilliance' && hasMutator(sp.state, 'wz_mut_brilliance_surge')) {
        spec.magicBonus = (spec.magicBonus ?? 0) + 12;
        spec.critBonus = (spec.critBonus ?? 0) + 6;
      }
      if (spell.id === 'ranger_wind_haste' && hasMutator(sp.state, 'rg_mut_haste_gale')) {
        spec.moveSpeedBonus = (spec.moveSpeedBonus ?? 0) + 0.1;
        spec.attackBonus = (spec.attackBonus ?? 0) + 10;
      }
      if (spell.id === 'ranger_wind_haste' && hasMutator(sp.state, 'rg_mut_haste_zephyr')) {
        spec.critBonus = (spec.critBonus ?? 0) + 8;
        sp.state.mp = Math.min(sp.state.maxMp, sp.state.mp + 20);
      }
      if (spell.id === 'sniper_eagle_eye' && hasMutator(sp.state, 'snp_mut_eyes_apex')) {
        spec.critBonus = (spec.critBonus ?? 0) + 10;
        spec.attackBonus = (spec.attackBonus ?? 0) + 10;
        spec.magicBonus = (spec.magicBonus ?? 0) + 10;
      }
      if (spell.id === 'sniper_eagle_eye' && hasMutator(sp.state, 'snp_mut_eyes_refresh')) {
        sp.state.mp = Math.min(sp.state.maxMp, sp.state.mp + 20);
        if (sp.state.spellCooldowns.sniper_deadeye_shot) {
          sp.state.spellCooldowns.sniper_deadeye_shot = Math.max(
            nowMs,
            sp.state.spellCooldowns.sniper_deadeye_shot - 2500
          );
        }
      }

      const recipients = this.getXpRecipients(sp, zone.id);
      const durationMs = (spell.buffDurationMs ?? 30_000) + pRank * (pm?.extraDurMsPerRank ?? 0);
      for (const ally of recipients) {
        this.applySpellBuffToPlayer(
          ally,
          spec,
          durationMs,
          `Party Buff • ${sp.state.name}`,
          nowMs
        );
        if (spell.id === 'knight_war_cry' && hasMutator(sp.state, 'kn_mut_warcry_rally')) {
          ally.state.hp = Math.min(ally.state.maxHp, ally.state.hp + 40);
          ally.state.mp = Math.min(ally.state.maxMp, ally.state.mp + 16);
        }
        if (spell.id === 'wizard_arcane_brilliance' && hasMutator(sp.state, 'wz_mut_brilliance_clarity')) {
          ally.state.mp = Math.min(ally.state.maxMp, ally.state.mp + 30);
        }
        this.recomputeVitals(ally.state, nowMs);
        this.emitEffect(zone.id, {
          kind: 'aoe',
          fromX: ally.state.x,
          fromY: ally.state.y,
          toX: ally.state.x,
          toY: ally.state.y,
          radius: ally.state.id === sp.state.id && spell.id === 'knight_war_cry' ? 2.35 : 1.4,
          text: `${spell.name.toUpperCase()}!`,
          color: spell.color,
          sourcePlayerId: ally.state.id === sp.state.id ? sp.state.id : undefined,
          actionKind: ally.state.id === sp.state.id ? partyAction?.kind : undefined,
          spellId: spell.id,
          mutatorId: activeMutatorId,
          timestamp: nowMs
        });
        if (ally.state.id !== sp.state.id) {
          ally.send({
            type: 'toast',
            text: `${sp.state.name} buffed the party with ${spell.name}!`,
            tone: 'success'
          });
        }
      }
      const allyCount = Math.max(0, recipients.length - 1);
      sp.send({
        type: 'toast',
        text:
          allyCount > 0
            ? `${spell.name} blessed you & ${allyCount} party teammate${allyCount === 1 ? '' : 's'}!`
            : `${spell.name} active! (Join a party to auto-buff allies in your zone.)`,
        tone: 'success'
      });
      return;
    }

    // 4d. Positional Ground-Circle Aura Abilities (teammates must stand INSIDE the glowing circle!)
    if (spell.kind === 'aura_circle' && spell.buffSpec) {
      const auraMasteryMap: Record<string, { nodeId: string; cdPerRank: number }> = {
        knight_circle_of_protection: { nodeId: 'kn_circle_mastery', cdPerRank: 0.07 },
        wizard_mana_well: { nodeId: 'wz_well_mastery', cdPerRank: 0.07 },
        paladin_divine_aegis: { nodeId: 'pld_aegis_mastery', cdPerRank: 0.06 }
      };
      const am = auraMasteryMap[spell.id];
      const aRank = am ? getSkillRank(sp.state, am.nodeId) : 0;

      sp.state.mp -= spell.mpCost;
      sp.state.spellCooldowns[spellId] = nowMs + computeSpellCd(spell.cooldownMs, aRank, am?.cdPerRank ?? 0.06);
      const auraAction = this.startCombatAction(
        sp,
        zone,
        getSpellFeelProfile(spell.id, sp.state, getEffectiveCombatFeel(sp.state)),
        aimX,
        aimY,
        nowMs,
        { spellId: spell.id, mutatorId: activeMutatorId }
      );

      let extraRadius = 0;
      let extraShield = 0;
      let pulseDmgMult = 0;
      if (spell.id === 'knight_circle_of_protection') {
        if (hasMutator(sp.state, 'kn_mut_circle_wide')) {
          extraRadius += 0.8;
          extraShield += 35;
        }
        if (hasMutator(sp.state, 'kn_mut_circle_pulse')) pulseDmgMult = 1.4;
      } else if (spell.id === 'wizard_mana_well') {
        if (hasMutator(sp.state, 'wz_mut_well_wide')) {
          extraRadius += 0.7;
          extraShield += 45;
        }
        if (hasMutator(sp.state, 'wz_mut_well_nova')) pulseDmgMult = 1.45;
      } else if (spell.id === 'paladin_divine_aegis') {
        if (hasMutator(sp.state, 'pld_mut_aegis_bastion')) {
          extraRadius += 0.9;
          extraShield += 60;
        }
        if (hasMutator(sp.state, 'pld_mut_aegis_wrath')) pulseDmgMult = 1.8;
      }

      if (spell.shieldAmount || extraShield > 0) {
        const shield = Math.round(
          ((spell.shieldAmount ?? 0) * (1 + aRank * 0.12) + extraShield + stats.defense * 0.7) *
            (1 + stats.shieldPowerPct)
        );
        sp.state.shieldHp = Math.max(sp.state.shieldHp, shield);
      }
      const auraRadius = Number(((spell.auraRadius ?? 2.8) + extraRadius + stats.aoeRadiusBonus * 0.5).toFixed(2));
      const auraDurationMs = (spell.auraDurationMs ?? 12_000) + aRank * 2000;
      zone.groundAuras = zone.groundAuras.filter(
        (a) => !(a.ownerId === sp.state.id && a.kind === spell.id)
      );
      zone.groundAuras.push({
        id: `aura_${generateId().slice(0, 8)}`,
        kind: spell.id,
        name: spell.name,
        ownerId: sp.state.id,
        ownerName: sp.state.name,
        partyId: sp.state.partyId,
        x: sp.state.x,
        y: sp.state.y,
        radius: auraRadius,
        color: spell.color,
        mutatorId: activeMutatorId,
        createdAt: nowMs,
        expiresAt: nowMs + auraDurationMs,
        buffSpec: spell.buffSpec
      });
      this.emitEffect(zone.id, {
        kind: 'aoe',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        radius: auraRadius,
        text: `${spell.name.toUpperCase()}!`,
        color: spell.color,
        sourcePlayerId: sp.state.id,
        actionKind: auraAction?.kind,
        spellId: spell.id,
        mutatorId: activeMutatorId,
        timestamp: nowMs
      });
      if (pulseDmgMult > 0) {
        for (const mon of zone.monsters.values()) {
          if (mon.hp <= 0) continue;
          if (Math.hypot(mon.x - sp.state.x, mon.y - sp.state.y) <= auraRadius + (mon.isBoss ? 0.5 : 0.25)) {
            this.applyDamageToMonster(sp, zone, mon, pulseDmgMult, 0, spell.color, nowMs, false, true, false, spell.id);
          }
        }
      }
      this.applyGroundAurasToZone(zone, nowMs);
      this.broadcastZoneToast(
        zone.id,
        `${sp.state.name} conjured ${spell.name} — allies stand inside the circle!`,
        'info'
      );
      return;
    }

    if (spell.kind === 'taunt') {
      const tauntRank = getSkillRank(sp.state, 'kn_taunt_mastery');
      const hasBulwark = hasMutator(sp.state, 'kn_mut_taunt_bulwark');
      const hasVengeful = hasMutator(sp.state, 'kn_mut_taunt_shock');
      sp.state.mp -= spell.mpCost;
      sp.state.spellCooldowns[spellId] = nowMs + computeSpellCd(spell.cooldownMs, tauntRank, 0.08);
      const tauntAction = this.startCombatAction(
        sp,
        zone,
        getSpellFeelProfile(spell.id, sp.state, getEffectiveCombatFeel(sp.state)),
        aimX,
        aimY,
        nowMs,
        { spellId: spell.id, mutatorId: activeMutatorId }
      );
      if (spell.shieldAmount) {
        const tauntShield = Math.round(
          (spell.shieldAmount * (1 + tauntRank * 0.18) + (hasBulwark ? 40 : 0) + sp.state.level * 6) *
            (1 + stats.shieldPowerPct)
        );
        sp.state.shieldHp = Math.max(sp.state.shieldHp, tauntShield);
      }
      const tauntDurationMs = Math.round((spell.buffDurationMs ?? 6000) * (1 + tauntRank * 0.18));
      if (spell.buffSpec) {
        this.applySpellBuffToPlayer(sp, spell.buffSpec, tauntDurationMs, spell.name, nowMs);
      }
      const tauntRadius = spell.aoeRadius + (hasBulwark ? 1.8 : 0) + stats.aoeRadiusBonus;
      this.emitEffect(zone.id, {
        kind: 'aoe',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        angle: Math.atan2(aimY, aimX),
        radius: tauntRadius,
        text: 'PROVOKE!',
        color: spell.color,
        sourcePlayerId: sp.state.id,
        actionKind: tauntAction?.kind,
        spellId: spell.id,
        mutatorId: activeMutatorId,
        timestamp: nowMs
      });
      let pulledCount = 0;
      const tauntDmgMult = hasVengeful ? 1.35 : spell.powerMultiplier;
      for (const mon of zone.monsters.values()) {
        if (mon.hp <= 0 || mon.isTrainingDummy) continue;
        if (Math.hypot(mon.x - sp.state.x, mon.y - sp.state.y) <= tauntRadius) {
          pulledCount += 1;
          this.addMonsterThreat(mon, sp, 100, nowMs, zone, { forceTauntMs: tauntDurationMs });
          this.emitEffect(zone.id, {
            kind: 'block',
            fromX: sp.state.x,
            fromY: sp.state.y,
            toX: mon.x,
            toY: mon.y - 0.35,
            text: 'TAUNTED!',
            color: '#fbbf24',
            sourcePlayerId: sp.state.id,
            spellId: spell.id,
            mutatorId: activeMutatorId,
            timestamp: nowMs
          });
          this.applyDamageToMonster(sp, zone, mon, tauntDmgMult, spell.critBonus ?? 0, spell.color, nowMs, false, true, false, spell.id);
        }
      }
      if (pulledCount > 0) {
        sp.send({
          type: 'toast',
          text: `Provoked ${pulledCount} ${pulledCount === 1 ? 'enemy' : 'enemies'} for ${Math.round(tauntDurationMs / 1000)}s!`,
          tone: 'info'
        });
      }
      return;
    }

    // 5. Aimed Directional Skillshots, Fan Volleys & Forward AoE Abilities!
    // Must be aimed where the character is facing — projectiles must physically connect to deal damage!
    const masteryNodeForSpell: Record<string, { nodeId: string; powerPerRank: number; cdPerRank: number }> = {
      beginner_pebble_toss: { nodeId: 'bg_pebble_mastery', powerPerRank: 0.14, cdPerRank: 0.06 },
      beginner_wild_swing: { nodeId: 'bg_bash_mastery', powerPerRank: 0.15, cdPerRank: 0.06 },
      knight_aegis_strike: { nodeId: 'kn_aegis_mastery', powerPerRank: 0.14, cdPerRank: 0.06 },
      knight_lance_flurry: { nodeId: 'kn_aegis_mastery', powerPerRank: 0.14, cdPerRank: 0.05 },
      knight_radiant_cleave: { nodeId: 'kn_cleave_mastery', powerPerRank: 0.16, cdPerRank: 0.06 },
      knight_crushing_breaker: { nodeId: 'kn_cleave_mastery', powerPerRank: 0.16, cdPerRank: 0.05 },
      wizard_arcane_bolt: { nodeId: 'wz_bolt_mastery', powerPerRank: 0.14, cdPerRank: 0.06 },
      wizard_frost_nova: { nodeId: 'wz_frost_mastery', powerPerRank: 0.15, cdPerRank: 0.06 },
      wizard_starfall: { nodeId: 'wz_starfall_mastery', powerPerRank: 0.15, cdPerRank: 0.06 },
      ranger_piercing_shot: { nodeId: 'rg_pierce_mastery', powerPerRank: 0.12, cdPerRank: 0.05 },
      ranger_volley: { nodeId: 'rg_volley_mastery', powerPerRank: 0.12, cdPerRank: 0.05 },
      ranger_thorn_rain: { nodeId: 'rg_thorns_mastery', powerPerRank: 0.14, cdPerRank: 0.05 },
      paladin_holy_smite: { nodeId: 'pld_smite_mastery', powerPerRank: 0.12, cdPerRank: 0.05 },
      berserker_whirlwind: { nodeId: 'bsk_whirl_mastery', powerPerRank: 0.12, cdPerRank: 0.05 },
      berserker_crimson_rend: { nodeId: 'bsk_rend_mastery', powerPerRank: 0.14, cdPerRank: 0.05 },
      pyro_inferno_meteor: { nodeId: 'pyro_meteor_mastery', powerPerRank: 0.12, cdPerRank: 0.05 },
      pyro_cinder_nova: { nodeId: 'pyro_nova_mastery', powerPerRank: 0.14, cdPerRank: 0.05 },
      cryo_glacial_blizzard: { nodeId: 'cryo_blizzard_mastery', powerPerRank: 0.12, cdPerRank: 0.05 },
      cryo_shatter_lance: { nodeId: 'cryo_lance_mastery', powerPerRank: 0.14, cdPerRank: 0.06 },
      sniper_deadeye_shot: { nodeId: 'snp_deadeye_mastery', powerPerRank: 0.12, cdPerRank: 0.05 },
      sniper_marked_barrage: { nodeId: 'snp_mark_mastery', powerPerRank: 0.14, cdPerRank: 0.05 },
      warden_venom_barrage: { nodeId: 'wrd_barrage_mastery', powerPerRank: 0.12, cdPerRank: 0.05 },
      warden_eclipse_snare: { nodeId: 'wrd_snare_mastery', powerPerRank: 0.14, cdPerRank: 0.05 }
    };
    const mCfg = masteryNodeForSpell[spell.id];
    const masteryRank = mCfg ? getSkillRank(sp.state, mCfg.nodeId) : 0;
    let effectivePower = spell.powerMultiplier * (1 + masteryRank * (mCfg?.powerPerRank ?? 0.1));
    let effectiveExtraCrit = spell.critBonus ?? 0;

    sp.state.mp -= spell.mpCost;
    sp.state.spellCooldowns[spellId] = nowMs + computeSpellCd(spell.cooldownMs, masteryRank, mCfg?.cdPerRank ?? 0.05);
    if (hasEquippedAspect(sp.state.equipment, 'aspect_arcane_echo') && this.rng() < 0.3) {
      const refundMp = Math.max(1, Math.round(spell.mpCost * 0.5));
      sp.state.mp = Math.min(sp.state.maxMp, sp.state.mp + refundMp);
      sp.state.spellCooldowns[spellId] = Math.max(nowMs + 400, sp.state.spellCooldowns[spellId] - 1500);
      this.emitEffect(zone.id, {
        kind: 'heal',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        value: refundMp,
        text: `ECHO +${refundMp} MP`,
        color: '#a78bfa',
        timestamp: nowMs
      });
    }
    sp.lastCombatAt = nowMs;
    sp.state.attackAnimUntil = nowMs + 280;
    sp.state.attackDirX = aimX;
    sp.state.attackDirY = aimY;
    const spellAction = this.startCombatAction(
      sp,
      zone,
      getSpellFeelProfile(spell.id, sp.state, getEffectiveCombatFeel(sp.state)),
      aimX,
      aimY,
      nowMs,
      { spellId: spell.id, mutatorId: activeMutatorId }
    );
    if (spell.shieldAmount) {
      const baseShield = spell.shieldAmount * (1 + masteryRank * 0.14);
      sp.state.shieldHp = Math.max(sp.state.shieldHp, Math.round(baseShield * (1 + stats.shieldPowerPct)));
    }
    this.grantPrimarySkillXp(sp, zone, 2, nowMs);

    if (spell.kind === 'skillshot' || spell.kind === 'damage') {
      const weightyProjMult = getEffectiveCombatFeel(sp.state).mode === 'weighty' ? 0.82 : 1;
      let speed = (spell.projectileSpeed ?? 13.5) * weightyProjMult;
      let maxRange = Math.max(2.5, spell.range);
      let pierce = Boolean(spell.pierce);
      let explodeAoeRadius =
        spell.aoeRadius > 0
          ? spell.aoeRadius + (spell.id === 'wizard_frost_nova' ? masteryRank * 0.24 : 0) + stats.aoeRadiusBonus
          : undefined;
      let explodeColor = explodeAoeRadius ? spell.color : undefined;
      let burstOnHitRadius: number | undefined;
      let burstOnHitColor: string | undefined;
      let burstOnHitMultiplier: number | undefined;
      let color = spell.color;
      let projRadius = spell.projectileRadius ?? 0.5;

      if (spell.id === 'beginner_pebble_toss') {
        if (hasMutator(sp.state, 'bg_mut_pebble_skip')) {
          pierce = true;
          maxRange += 1.5;
        }
        if (hasMutator(sp.state, 'bg_mut_pebble_heavy')) {
          effectivePower *= 1.35;
          explodeAoeRadius = 1.4 + stats.aoeRadiusBonus;
          explodeColor = '#e7d7bd';
        }
      } else if (spell.id === 'knight_aegis_strike') {
        if (hasMutator(sp.state, 'kn_mut_wave_pierce')) {
          pierce = true;
          maxRange += 1.6;
          projRadius = Math.max(projRadius, 0.72);
          color = '#fde68a';
        }
        if (hasMutator(sp.state, 'kn_mut_wave_nova')) {
          explodeAoeRadius = 2.0 + stats.aoeRadiusBonus;
          explodeColor = '#ffcf66';
          color = '#fb923c';
        }
      } else if (spell.id === 'berserker_crimson_rend') {
        if (hasMutator(sp.state, 'bsk_mut_rend_artery')) {
          projRadius = Math.max(projRadius, 0.78);
          color = '#ff2442';
        }
        if (hasMutator(sp.state, 'bsk_mut_rend_siphon')) {
          projRadius = Math.max(projRadius, 0.74);
          color = '#e11d74';
        }
      } else if (spell.id === 'wizard_arcane_bolt') {
        if (hasMutator(sp.state, 'wz_mut_bolt_inferno')) {
          explodeAoeRadius = 1.9 + stats.aoeRadiusBonus;
          explodeColor = '#ff7b2e';
          color = '#ff8a3d';
        }
        if (hasMutator(sp.state, 'wz_mut_bolt_twin')) {
          const perpX = -aimY;
          const perpY = aimX;
          for (const offset of [-0.28, 0.28]) {
            const p = this.spawnProjectile(zone, {
              ownerKind: 'player',
              ownerId: sp.state.id,
              x: sp.state.x + aimX * 0.35 + perpX * offset,
              y: sp.state.y + aimY * 0.35 + perpY * offset,
              vx: aimX * speed,
              vy: aimY * speed,
              radius: projRadius,
              style: spell.projectileStyle ?? 'bolt',
              color,
              spellId: spell.id,
              mutatorId: activeMutatorId,
              maxRange,
              powerMultiplier: effectivePower * 0.72,
              extraCrit: effectiveExtraCrit,
              attackPower: 0,
              pierce,
              sourceSpellId: spell.id
            });
            this.stepSingleProjectile(zone, p, 0.025, nowMs);
          }
          return;
        }
      } else if (spell.id === 'wizard_frost_nova') {
        if (hasMutator(sp.state, 'wz_mut_frost_aegis')) {
          const rimeWard = Math.round(45 * (1 + stats.shieldPowerPct));
          sp.state.shieldHp = Math.max(sp.state.shieldHp, rimeWard);
          sp.state.mp = Math.min(sp.state.maxMp, sp.state.mp + 12);
        }
        if (hasMutator(sp.state, 'wz_mut_frost_pierce')) {
          pierce = true;
          burstOnHitRadius = explodeAoeRadius ?? 2.2 + stats.aoeRadiusBonus;
          burstOnHitColor = '#8ce3ff';
          burstOnHitMultiplier = effectivePower;
        }
      } else if (spell.id === 'ranger_piercing_shot') {
        effectiveExtraCrit += masteryRank * 5;
        if (hasMutator(sp.state, 'rg_mut_pierce_sniper')) {
          maxRange += 3.0;
          speed *= 1.25;
          effectiveExtraCrit += 20;
        }
        if (hasMutator(sp.state, 'rg_mut_pierce_ricochet')) {
          burstOnHitRadius = 1.8 + stats.aoeRadiusBonus;
          burstOnHitColor = '#95f27c';
          burstOnHitMultiplier = effectivePower * 0.6;
        }
      } else if (spell.id === 'sniper_deadeye_shot') {
        if (hasMutator(sp.state, 'snp_mut_deadeye_rail')) {
          maxRange += 3.0;
          effectiveExtraCrit += 25;
        }
        if (hasMutator(sp.state, 'snp_mut_deadeye_burst')) {
          burstOnHitRadius = 2.0 + stats.aoeRadiusBonus;
          burstOnHitColor = '#bef264';
          burstOnHitMultiplier = effectivePower * 0.55;
        }
      } else if (spell.id === 'sniper_marked_barrage') {
        if (hasMutator(sp.state, 'snp_mut_mark_pierce')) {
          pierce = true;
          maxRange += 1.6;
        }
      }

      const proj = this.spawnProjectile(zone, {
        ownerKind: 'player',
        ownerId: sp.state.id,
        x: sp.state.x + aimX * 0.35,
        y: sp.state.y + aimY * 0.35,
        vx: aimX * speed,
        vy: aimY * speed,
        radius: projRadius,
        style: spell.projectileStyle ?? 'bolt',
        color,
        spellId: spell.id,
        mutatorId: activeMutatorId,
        maxRange,
        powerMultiplier: effectivePower,
        extraCrit: effectiveExtraCrit,
        attackPower: 0,
        pierce,
        sourceSpellId: spell.id,
        explodeAoeRadius,
        explodeColor,
        burstOnHitRadius,
        burstOnHitColor,
        burstOnHitMultiplier
      });
      if (spell.projectileStyle === 'wave' || spell.projectileStyle === 'rend_rift') {
        this.emitEffect(zone.id, {
          kind: 'slash',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: sp.state.x + aimX * (spell.projectileStyle === 'rend_rift' ? 1.85 : 1.45),
          toY: sp.state.y + aimY * (spell.projectileStyle === 'rend_rift' ? 1.85 : 1.45),
          angle: Math.atan2(aimY, aimX),
          radius: spell.projectileStyle === 'rend_rift' ? 2.05 : 1.55,
          color,
          sourcePlayerId: sp.state.id,
          actionKind: spellAction?.kind,
          spellId: spell.id,
          mutatorId: activeMutatorId,
          timestamp: nowMs
        });
      }
      // Step 1 instant tick-fraction so close-range shots feel ultra-snappy
      this.stepSingleProjectile(zone, proj, 0.025, nowMs);
      return;
    }

    if (spell.kind === 'fan_shot') {
      let count = spell.fanCount ?? 5;
      let spreadDeg = spell.fanSpreadDeg ?? 44;
      let pierce = false;
      if (spell.id === 'ranger_volley') {
        if (hasMutator(sp.state, 'rg_mut_volley_seven')) {
          count = 7;
          spreadDeg = 54;
        }
        if (hasMutator(sp.state, 'rg_mut_volley_pierce')) {
          spreadDeg = 26;
          pierce = true;
        }
      } else if (spell.id === 'warden_venom_barrage') {
        if (hasMutator(sp.state, 'wrd_mut_barrage_fan')) {
          count = 9;
          spreadDeg = 68;
        }
        if (hasMutator(sp.state, 'wrd_mut_barrage_pierce')) {
          pierce = true;
          effectiveExtraCrit += 15;
        }
      }
      const spreadRad = (spreadDeg * Math.PI) / 180;
      const baseAngle = Math.atan2(aimY, aimX);
      const weightyProjMult = getEffectiveCombatFeel(sp.state).mode === 'weighty' ? 0.82 : 1;
      const speed = (spell.projectileSpeed ?? 14) * weightyProjMult;
      for (let i = 0; i < count; i++) {
        const frac = count === 1 ? 0 : i / (count - 1) - 0.5;
        const ang = baseAngle + frac * spreadRad;
        const dx = Math.cos(ang);
        const dy = Math.sin(ang);
        this.spawnProjectile(zone, {
          ownerKind: 'player',
          ownerId: sp.state.id,
          x: sp.state.x + dx * 0.35,
          y: sp.state.y + dy * 0.35,
          vx: dx * speed,
          vy: dy * speed,
          radius: spell.projectileRadius ?? 0.42,
          style: spell.projectileStyle ?? 'arrow',
          color: spell.color,
          spellId: spell.id,
          mutatorId: activeMutatorId,
          maxRange: Math.max(3, spell.range),
          powerMultiplier: effectivePower,
          extraCrit: effectiveExtraCrit,
          attackPower: 0,
          pierce,
          sourceSpellId: spell.id
        });
      }
      return;
    }

    if (spell.kind === 'aimed_aoe' || spell.kind === 'aoe') {
      const isBloodletter = spell.id === 'knight_radiant_cleave' && hasMutator(sp.state, 'kn_mut_cleave_leech');
      const isBloodReaver = spell.id === 'berserker_whirlwind' && hasMutator(sp.state, 'bsk_mut_whirl_reave');
      const isVortex = spell.id === 'berserker_whirlwind' && hasMutator(sp.state, 'bsk_mut_whirl_vortex');
      const geom = resolveEffectiveSpellGeometry(spell, sp.state, stats.aoeRadiusBonus);

      if (spell.id === 'beginner_wild_swing' && hasMutator(sp.state, 'bg_mut_bash_crushing')) {
        effectiveExtraCrit += 25;
        effectivePower *= 1.22;
      } else if (spell.id === 'knight_aegis_strike') {
        if (hasMutator(sp.state, 'kn_mut_wave_pierce')) {
          effectiveExtraCrit += 12;
        }
      } else if (spell.id === 'wizard_starfall') {
        if (hasMutator(sp.state, 'wz_mut_starfall_shower')) {
          effectiveExtraCrit += 18;
        }
        if (hasMutator(sp.state, 'wz_mut_starfall_nova')) {
          effectivePower *= 1.28;
          sp.state.mp = Math.min(sp.state.maxMp, sp.state.mp + 18);
        }
      } else if (spell.id === 'paladin_holy_smite') {
        if (hasMutator(sp.state, 'pld_mut_smite_pillar')) {
          effectiveExtraCrit += 18;
        }
        if (hasMutator(sp.state, 'pld_mut_smite_grace')) {
          const graceWard = Math.round(60 * (1 + stats.shieldPowerPct));
          sp.state.shieldHp = Math.max(sp.state.shieldHp, graceWard);
        }
      } else if (isVortex) {
        effectiveExtraCrit += 20;
      } else if (spell.id === 'pyro_inferno_meteor') {
        if (hasMutator(sp.state, 'pyro_mut_meteor_cataclysm')) {
          effectiveExtraCrit += 15;
        }
        if (hasMutator(sp.state, 'pyro_mut_meteor_refund')) {
          effectivePower *= 1.25;
          sp.state.mp = Math.min(sp.state.maxMp, sp.state.mp + 22);
        }
      } else if (spell.id === 'pyro_cinder_nova') {
        if (hasMutator(sp.state, 'pyro_mut_nova_sunburst')) {
          effectiveExtraCrit += 20;
        }
        if (hasMutator(sp.state, 'pyro_mut_nova_wildfire')) {
          sp.state.mp = Math.min(sp.state.maxMp, sp.state.mp + 22);
          if (sp.state.spellCooldowns.pyro_inferno_meteor) {
            sp.state.spellCooldowns.pyro_inferno_meteor = Math.max(
              nowMs,
              sp.state.spellCooldowns.pyro_inferno_meteor - 2000
            );
          }
        }
      } else if (spell.id === 'cryo_glacial_blizzard') {
        if (hasMutator(sp.state, 'cryo_mut_blizzard_whiteout')) {
          effectiveExtraCrit += 18;
        }
        if (hasMutator(sp.state, 'cryo_mut_blizzard_chill')) {
          const chillWard = Math.round(55 * (1 + stats.shieldPowerPct));
          sp.state.shieldHp = Math.max(sp.state.shieldHp, chillWard);
          sp.state.mp = Math.min(sp.state.maxMp, sp.state.mp + 20);
        }
      } else if (spell.id === 'ranger_thorn_rain') {
        if (hasMutator(sp.state, 'rg_mut_thorns_wide')) {
          effectiveExtraCrit += 18;
        }
        if (hasMutator(sp.state, 'rg_mut_thorns_venom')) {
          effectivePower *= 1.12;
        }
      } else if (spell.id === 'warden_eclipse_snare') {
        if (hasMutator(sp.state, 'wrd_mut_snare_bloom')) {
          const bloomHeal = Math.round(40 * (1 + stats.healPowerPct));
          sp.state.hp = Math.min(sp.state.maxHp, sp.state.hp + bloomHeal);
        }
        if (hasMutator(sp.state, 'wrd_mut_snare_night') && sp.state.spellCooldowns.warden_venom_barrage) {
          sp.state.spellCooldowns.warden_venom_barrage = Math.max(
            nowMs,
            sp.state.spellCooldowns.warden_venom_barrage - 2000
          );
        }
      }

      const aimAngle = Math.atan2(aimY, aimX);
      const centerX = sp.state.x + aimX * geom.castDist;
      const centerY = sp.state.y + aimY * geom.castDist;
      const endX = geom.shape === 'line' ? sp.state.x + aimX * geom.reach : centerX;
      const endY = geom.shape === 'line' ? sp.state.y + aimY * geom.reach : centerY;
      const aoeRadius = geom.reach;
      if (isBloodletter) {
        effectiveExtraCrit += 20;
      }

      const emitsSlash =
        geom.shape === 'cone' ||
        geom.shape === 'wedge' ||
        geom.shape === 'line' ||
        spell.id === 'berserker_whirlwind' ||
        spell.id === 'knight_radiant_cleave' ||
        spell.id === 'beginner_wild_swing';
      if (emitsSlash) {
        this.emitEffect(zone.id, {
          kind: 'slash',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: endX,
          toY: endY,
          angle: aimAngle,
          radius: aoeRadius,
          color: geom.color,
          sourcePlayerId: sp.state.id,
          actionKind: spellAction?.kind,
          spellId: spell.id,
          mutatorId: activeMutatorId,
          hitShape: geom.shape,
          coneAngleDeg: geom.shape === 'cone' || geom.shape === 'wedge' ? geom.coneAngleDeg : undefined,
          lineLength: geom.shape === 'line' ? geom.reach : undefined,
          lineWidth: geom.shape === 'line' ? geom.lineWidth : undefined,
          crossArmWidth: geom.shape === 'cross' ? geom.crossArmWidth : undefined,
          timestamp: nowMs
        });
      }
      this.emitEffect(zone.id, {
        kind: 'aoe',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: endX,
        toY: endY,
        angle: aimAngle,
        radius: aoeRadius,
        color: geom.color,
        sourcePlayerId: sp.state.id,
        actionKind: spellAction?.kind,
        spellId: spell.id,
        mutatorId: activeMutatorId,
        hitShape: geom.shape,
        coneAngleDeg: geom.shape === 'cone' || geom.shape === 'wedge' ? geom.coneAngleDeg : undefined,
        lineLength: geom.shape === 'line' ? geom.reach : undefined,
        lineWidth: geom.shape === 'line' ? geom.lineWidth : undefined,
        crossArmWidth: geom.shape === 'cross' ? geom.crossArmWidth : undefined,
        text: spellAction?.kind === 'bonk' && spell.id === 'beginner_wild_swing' ? 'BONK!' : undefined,
        timestamp: nowMs
      });

      let totalLeechDmg = 0;
      let furthestBeamAlong = -1;
      let solarTipX = endX;
      let solarTipY = endY;

      for (const mon of zone.monsters.values()) {
        if (mon.hp <= 0) continue;
        const targetPad = mon.isBoss ? 0.5 : 0.25;
        if (isPointInSpellHitbox(mon.x, mon.y, sp.state.x, sp.state.y, aimX, aimY, geom, targetPad)) {
          if (geom.shape === 'line') {
            const along = (mon.x - sp.state.x) * aimX + (mon.y - sp.state.y) * aimY;
            if (along > furthestBeamAlong) {
              furthestBeamAlong = along;
              solarTipX = mon.x;
              solarTipY = mon.y;
            }
          }
          totalLeechDmg += this.applyDamageToMonster(
            sp,
            zone,
            mon,
            effectivePower,
            effectiveExtraCrit,
            geom.color,
            nowMs,
            false,
            true,
            false,
            spell.id
          );
          // Berserker Whirlwind Vortex mutator: physically pulls nearby non-boss foes inward!
          if (
            isVortex &&
            mon.hp > 0 &&
            !mon.isBoss &&
            !mon.isWorldBoss &&
            !mon.isTrainingDummy
          ) {
            const dxIn = sp.state.x - mon.x;
            const dyIn = sp.state.y - mon.y;
            const dIn = Math.hypot(dxIn, dyIn);
            if (dIn > 1.05) {
              const pullStep = Math.min(0.85, dIn - 0.85);
              const pulled = moveContinuous(zone.map, mon.x, mon.y, dxIn / dIn, dyIn / dIn, 1, pullStep);
              mon.x = pulled.x;
              mon.y = pulled.y;
              mon.movePath.length = 0;
            }
          }
        }
      }

      // Aegis Strike Solar mutator: detonates a golden diamond starburst at the furthest hit (or beam tip)!
      if (spell.id === 'knight_aegis_strike' && geom.tipExplosionRadius) {
        const tipR = geom.tipExplosionRadius;
        this.emitEffect(zone.id, {
          kind: 'aoe',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: solarTipX,
          toY: solarTipY,
          angle: aimAngle,
          radius: tipR,
          color: '#ffcf66',
          sourcePlayerId: sp.state.id,
          actionKind: spellAction?.kind,
          spellId: spell.id,
          mutatorId: activeMutatorId,
          hitShape: 'circle',
          timestamp: nowMs
        });
        for (const mon of zone.monsters.values()) {
          if (mon.hp <= 0) continue;
          if (Math.hypot(mon.x - solarTipX, mon.y - solarTipY) <= tipR + (mon.isBoss ? 0.5 : 0.25)) {
            this.applyDamageToMonster(
              sp,
              zone,
              mon,
              effectivePower * 0.55,
              effectiveExtraCrit,
              '#ffcf66',
              nowMs,
              false,
              true,
              false,
              spell.id
            );
          }
        }
      }

      totalLeechDmg += this.tryApplyDuelAoeHit(
        sp,
        zone,
        sp.state.x,
        sp.state.y,
        aimX,
        aimY,
        geom,
        effectivePower,
        effectiveExtraCrit,
        nowMs
      );
      if ((isBloodletter || isBloodReaver) && totalLeechDmg > 0) {
        const leechPct = isBloodReaver ? 0.2 : 0.18;
        const leechHeal = Math.max(1, Math.round(totalLeechDmg * leechPct * (1 + stats.healPowerPct)));
        sp.state.hp = Math.min(sp.state.maxHp, sp.state.hp + leechHeal);
        this.emitEffect(zone.id, {
          kind: 'heal',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: sp.state.x,
          toY: sp.state.y,
          value: leechHeal,
          text: `+${leechHeal} HP`,
          color: '#f87171',
          timestamp: nowMs
        });
      }
      if (spell.id === 'paladin_holy_smite' && spell.healAmount) {
        const extraGraceHeal = hasMutator(sp.state, 'pld_mut_smite_grace') ? 35 : 0;
        const allyHeal = Math.round(
          (spell.healAmount * (1 + masteryRank * 0.12) + extraGraceHeal + stats.attackPower * 0.45 + sp.state.level * 3) *
            (1 + stats.healPowerPct)
        );
        const allies = this.getXpRecipients(sp, zone.id);
        for (const ally of allies) {
          if (Math.hypot(ally.state.x - sp.state.x, ally.state.y - sp.state.y) <= 4.2) {
            ally.state.hp = Math.min(ally.state.maxHp, ally.state.hp + allyHeal);
            this.emitEffect(zone.id, {
              kind: 'heal',
              fromX: ally.state.x,
              fromY: ally.state.y,
              toX: ally.state.x,
              toY: ally.state.y,
              value: allyHeal,
              text: `+${allyHeal} HP`,
              color: '#fef08a',
              timestamp: nowMs
            });
          }
        }
      }
    }
  }

  private getGuildBonusesForPlayer(player: Pick<PlayerState, 'guildId' | 'guildLevel'>) {
    const hallUpgrades = player.guildId ? this.guilds.get(player.guildId)?.hallUpgrades : undefined;
    return computeGuildBonuses(player.guildLevel ?? 0, hallUpgrades);
  }

  private triggerFrostWake(sp: ServerPlayer, zone: ZoneRuntime, x: number, y: number, nowMs: number): void {
    const stats = computePlayerStats(sp.state, nowMs);
    const radius = 2.3 + stats.aoeRadiusBonus;
    this.emitEffect(zone.id, {
      kind: 'aoe',
      fromX: x,
      fromY: y,
      toX: x,
      toY: y,
      radius,
      text: 'FROST WAKE!',
      color: '#7dd3fc',
      timestamp: nowMs
    });
    for (const mon of Array.from(zone.monsters.values())) {
      if (mon.hp <= 0) continue;
      if (Math.hypot(mon.x - x, mon.y - y) <= radius + (mon.isBoss ? 0.5 : 0.25)) {
        this.applyDamageToMonster(sp, zone, mon, 1.35, 0, '#7dd3fc', nowMs, false, true);
      }
    }
  }

  private tryTriggerCounterWave(sp: ServerPlayer, zone: ZoneRuntime, nowMs: number): void {
    if (!hasEquippedAspect(sp.state.equipment, 'aspect_counter_wave')) return;
    if (sp.lastCounterWaveAt > 0 && nowMs - sp.lastCounterWaveAt < 4000) return;
    sp.lastCounterWaveAt = nowMs;
    const stats = computePlayerStats(sp.state, nowMs);
    const radius = 2.2 + stats.aoeRadiusBonus;
    this.emitEffect(zone.id, {
      kind: 'aoe',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: sp.state.x,
      toY: sp.state.y,
      radius,
      text: 'AEGIS RETRIBUTION!',
      color: '#fbbf24',
      timestamp: nowMs
    });
    for (const mon of Array.from(zone.monsters.values())) {
      if (mon.hp <= 0) continue;
      if (Math.hypot(mon.x - sp.state.x, mon.y - sp.state.y) <= radius + (mon.isBoss ? 0.5 : 0.25)) {
        this.applyDamageToMonster(sp, zone, mon, 1.5, 0, '#fbbf24', nowMs, false, true);
      }
    }
  }

  private applyDamageToMonster(
    sp: ServerPlayer,
    zone: ZoneRuntime,
    mon: ServerMonster,
    powerMultiplier: number,
    extraCrit: number,
    color: string,
    nowMs: number,
    isFallbackRanged = false,
    keepPlayerDir = false,
    suppressAspects = false,
    sourceSpellId?: string
  ): number {
    if (mon.hp <= 0) return 0;
    const tpl = MONSTER_TEMPLATES[mon.templateId];
    const slayerHelm = getSlayerHelmBonus(sp.state, mon.templateId);
    const vulnMult = mon.vulnerableUntil && mon.vulnerableUntil > nowMs ? 1.25 : 1;
    const exposedMult = mon.exposedUntil && mon.exposedUntil > nowMs ? 1.18 : 1;
    const actionKeyForBonus = sourceSpellId ?? getEffectiveBasicAttack(sp.state).id;
    let aspectDmgMult = 1;
    let bonusCritFromSynergy = 0;

    if (
      hasEquippedAspect(sp.state.equipment, 'aspect_thermal_echo') &&
      (FIRE_COMBO_SPELLS.has(actionKeyForBonus) || FROST_COMBO_SPELLS.has(actionKeyForBonus)) &&
      ((mon.chilledUntil ?? 0) > nowMs || (mon.burningUntil ?? 0) > nowMs)
    ) {
      aspectDmgMult *= 1.18;
    }
    const isBleedingNow = (mon.bleedingUntil ?? 0) > nowMs;
    if (
      hasEquippedAspect(sp.state.equipment, 'aspect_hemorrhage') &&
      sp.state.classId === 'knight' &&
      isBleedingNow
    ) {
      aspectDmgMult *= 1.16;
    }
    if (
      hasEquippedAspect(sp.state.equipment, 'aspect_venom_bloom') &&
      sp.state.classId === 'ranger' &&
      (mon.poisonedUntil ?? 0) > nowMs
    ) {
      aspectDmgMult *= 1.14;
    }
    if (
      sourceSpellId === 'berserker_crimson_rend' &&
      hasMutator(sp.state, 'bsk_mut_rend_artery') &&
      isBleedingNow
    ) {
      bonusCritFromSynergy += 15;
    }
    if (
      sourceSpellId === 'sniper_marked_barrage' &&
      hasMutator(sp.state, 'snp_mut_mark_execute') &&
      mon.hp / Math.max(1, mon.maxHp) < 0.45
    ) {
      aspectDmgMult *= 1.35;
    }
    if (sourceSpellId === 'cryo_shatter_lance' && (mon.chilledUntil ?? 0) > nowMs) {
      aspectDmgMult *= 1.25;
    }
    if (mon.isBoss || mon.isElite || mon.isSuperior) {
      const slayerBossBonus = computePlayerStats(sp.state, nowMs).skillMilestones.bossDamageBonusPct;
      if (slayerBossBonus > 0) {
        aspectDmgMult *= 1 + slayerBossBonus;
      }
    }
    if (sourceSpellId && sp.state.classId === 'wizard' && (sp.starlightEmpoweredUntil ?? 0) > nowMs) {
      aspectDmgMult *= 1.1;
    }
    // Fractured Belfry Stage 3: Brass Automaton Captain's twin Aegis Pylons absorb 60% damage until shattered
    if (
      mon.templateId === 'brass_automaton_captain' &&
      zone.pq?.isMultiZone &&
      zone.obelisks.some((o) => o.kind === 'pylon' && !o.activated)
    ) {
      aspectDmgMult *= 0.4;
      if (this.rng() < 0.25) {
        this.emitEffect(zone.id, {
          kind: 'warning',
          fromX: mon.x,
          fromY: mon.y,
          toX: mon.x,
          toY: mon.y - 0.55,
          text: 'AEGIS SHIELD (-60%) — Tap Pylons!',
          color: '#38bdf8',
          timestamp: nowMs
        });
      }
    }
    // Shadow of the Briar quest boss twist: Lord Malrik's shadow veil halves mundane blows,
    // while carrying Orin's Silvered Briar Stake or lighting the Chapel Ward Brazier shatters his ward for 2x damage!
    if (mon.templateId === 'briar_wraith_boss') {
      const hasStake = getOwnedQuestOrBagItemCount(sp.state, 'quest_item_silver_stake') > 0;
      const brazierLit = Boolean(sp.state.questFlags?.chapel_brazier_lit);
      if (hasStake || brazierLit) {
        aspectDmgMult *= hasStake && brazierLit ? 2.15 : 1.75;
        if (this.rng() < 0.28) {
          this.emitEffect(zone.id, {
            kind: 'warning',
            fromX: mon.x,
            fromY: mon.y,
            toX: mon.x,
            toY: mon.y - 0.6,
            text: 'WARD BROKEN (2×)!',
            color: '#fde047',
            timestamp: nowMs
          });
        }
      } else {
        aspectDmgMult *= 0.5;
        if (this.rng() < 0.3) {
          this.emitEffect(zone.id, {
            kind: 'warning',
            fromX: mon.x,
            fromY: mon.y,
            toX: mon.x,
            toY: mon.y - 0.6,
            text: 'SHADOW VEIL (-50%) — Light Brazier!',
            color: '#c084fc',
            timestamp: nowMs
          });
        }
      }
    }

    const attackAffinityTags = getAttackAffinityTags({
      classId: sp.state.classId,
      subClassId: sp.state.subClass,
      actionKey: actionKeyForBonus,
      isFallbackRanged,
      isUnarmed: !sourceSpellId && !isFallbackRanged && isPlayerUnarmed(sp.state)
    });
    const affinityCheck = mon.isTrainingDummy
      ? { mult: 1, outcome: 'neutral' as const, matchedTag: null }
      : evaluateMonsterDamageAffinity(mon.templateId, attackAffinityTags);

    const effectivePower =
      powerMultiplier * (slayerHelm?.dmgMult ?? 1) * vulnMult * exposedMult * aspectDmgMult * affinityCheck.mult;
    const effectiveExtraCrit = extraCrit + (slayerHelm?.critBonus ?? 0) + bonusCritFromSynergy;
    const roll = rollPlayerDamage(sp.state, tpl.defense, {
      powerMultiplier: effectivePower,
      extraCritChance: effectiveExtraCrit,
      isFallbackRanged,
      targetLevel: tpl.level,
      nowMs,
      rng: this.rng
    });

    sp.lastCombatAt = nowMs;
    if (!keepPlayerDir) {
      sp.state.dir = this.directionToward(sp.state.x, sp.state.y, mon.x, mon.y);
    }

    if (roll.missed) {
      this.emitEffect(zone.id, {
        kind: 'miss',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: mon.x,
        toY: mon.y,
        text: 'MISS',
        color: '#b5aea0',
        timestamp: nowMs
      });
      return 0;
    }

    let remainingDamage = roll.damage;
    let shieldAbsorbed = 0;
    if (mon.eliteShieldHp && mon.eliteShieldHp > 0) {
      shieldAbsorbed = Math.min(mon.eliteShieldHp, remainingDamage);
      mon.eliteShieldHp -= shieldAbsorbed;
      remainingDamage -= shieldAbsorbed;
    }

    mon.hp = Math.max(0, mon.hp - remainingDamage);
    if (mon.isWorldBoss && roll.damage > 0) {
      this.recordWorldBossDamage(sp, roll.damage);
    }
    if (isTutorialZoneId(zone.id) && roll.damage > 0) {
      if (sourceSpellId) {
        this.advanceTutorialProgress(sp, zone, { kind: 'combat_ability_hit', spellId: sourceSpellId }, nowMs);
        this.dispatchQuestEvent(sp, zone, { kind: 'combat_ability_hit', spellId: sourceSpellId }, nowMs);
      } else {
        this.advanceTutorialProgress(sp, zone, { kind: 'basic_attack', isDummy: Boolean(mon.isTrainingDummy) }, nowMs);
        if (mon.isTrainingDummy) {
          this.dispatchQuestEvent(sp, zone, { kind: 'dummy_attacked' }, nowMs);
        }
      }
    }

    // Record directional hit/flinch recoil animation away from attacker
    const pushDx = mon.x - sp.state.x;
    const pushDy = mon.y - sp.state.y;
    const pushLen = Math.max(0.001, Math.hypot(pushDx, pushDy));
    mon.hitDirX = pushDx / pushLen;
    mon.hitDirY = pushDy / pushLen;
    mon.hitAnimUntil = nowMs + (roll.isCrit ? 290 : 210);
    mon.hitHeavy = false;

    // Aggro / Threat generation: attacking any monster pulls its attention onto the highest-threat hero!
    if (roll.damage > 0 && !mon.isTrainingDummy) {
      this.addMonsterThreat(mon, sp, roll.damage, nowMs, zone);
    }

    // Interruptible Boss Casts: Bash, Taunt, Aegis, Frost, Pierce, or Smite interrupts channeled casts -> stun + 25% vuln window!
    if (
      mon.hp > 0 &&
      !mon.isTrainingDummy &&
      mon.telegraph?.interruptible &&
      mon.telegraph.triggersAt > nowMs &&
      sourceSpellId &&
      INTERRUPT_SPELLS.has(sourceSpellId)
    ) {
      const brokenName = mon.telegraph.label || 'Channel';
      mon.telegraph = null;
      mon.staggeredUntil = Math.max(mon.staggeredUntil ?? 0, nowMs + 2200);
      mon.vulnerableUntil = Math.max(mon.vulnerableUntil ?? 0, nowMs + 6000);
      mon.hitHeavy = true;
      mon.hitAnimUntil = nowMs + 420;
      this.emitEffect(zone.id, {
        kind: 'warning',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: mon.x,
        toY: mon.y - 0.55,
        text: 'INTERRUPTED! +25% DMG',
        color: '#38bdf8',
        timestamp: nowMs
      });
      for (const zp of this.players.values()) {
        if (zp.state.zoneId === zone.id) {
          zp.send({
            type: 'toast',
            text: `⚡ ${sp.state.name} interrupted ${mon.name}'s ${brokenName}! (+25% damage for 6s)`,
            tone: 'success'
          });
        }
      }
    }

    // Boss 50% HP Phase Shift: Phase 2 Ward Shield, faster tempo, and level-scaled summoned adds!
    if (
      remainingDamage > 0 &&
      mon.hp > 0 &&
      !mon.isTrainingDummy &&
      (mon.isBoss || mon.isWorldBoss) &&
      (mon.bossPhase ?? 1) < 2 &&
      mon.hp <= mon.maxHp * 0.5
    ) {
      mon.bossPhase = 2;
      const wardAmount = Math.max(30, Math.round(mon.maxHp * 0.14));
      mon.eliteShieldHp = (mon.eliteShieldHp ?? 0) + wardAmount;
      this.emitEffect(zone.id, {
        kind: 'warning',
        fromX: mon.x,
        fromY: mon.y,
        toX: mon.x,
        toY: mon.y - 0.65,
        text: `PHASE 2! +${wardAmount} WARD`,
        color: '#f97316',
        timestamp: nowMs
      });
      // Summon up to 2 biome- and level-scaled helper adds around the boss if the zone isn't already crowded
      let liveCount = 0;
      for (const other of zone.monsters.values()) {
        if (other.hp > 0) liveCount += 1;
      }
      if (liveCount < 20) {
        const bossTpl = MONSTER_TEMPLATES[mon.templateId];
        const addSpec = resolveBossPhase2AddSpec({
          templateId: mon.templateId,
          level: mon.level,
          maxHp: mon.maxHp,
          attack: Math.max(4, Math.round((bossTpl?.attack ?? 12) * (mon.atkScale ?? 1)))
        });
        if (MONSTER_TEMPLATES[addSpec.templateId]) {
          for (const offset of [
            [-1.6, 0.8],
            [1.6, -0.8]
          ] as const) {
            const ax = Math.max(2, Math.min(zone.map.width - 3, Math.round(mon.x + offset[0])));
            const ay = Math.max(2, Math.min(zone.map.height - 3, Math.round(mon.y + offset[1])));
            if (isTileWalkable(zone.map, ax, ay)) {
              const spawnedAdd = this.spawnMonsterInZone(zone, addSpec.templateId, ax, ay, {
                customName: addSpec.customName,
                hpScale: addSpec.hpScale,
                atkScale: addSpec.atkScale,
                levelOverride: addSpec.level
              });
              if (spawnedAdd) {
                spawnedAdd.respawnAt = null;
                this.addMonsterThreat(spawnedAdd, sp, 40, nowMs, zone);
              }
            }
          }
        }
      }
      for (const zp of this.players.values()) {
        if (zp.state.zoneId === zone.id) {
          zp.send({
            type: 'toast',
            text: `🔥 ${mon.name} enters Phase 2! Break its ${wardAmount} Ward & interrupt channeled casts!`,
            tone: 'warning'
          });
        }
      }
    }

    // Lv.34 Signature on-hit hooks (Rend Siphon, Snare Chill/Expose, Mark Expose + Execute CD trim, Cryo Shatter Lance mutators)
    if (roll.damage > 0) {
      if (sourceSpellId === 'berserker_crimson_rend' && hasMutator(sp.state, 'bsk_mut_rend_siphon')) {
        const rendHeal = Math.max(1, Math.round(sp.state.maxHp * 0.06));
        sp.state.hp = Math.min(sp.state.maxHp, sp.state.hp + rendHeal);
        if (sp.state.spellCooldowns.berserker_whirlwind) {
          sp.state.spellCooldowns.berserker_whirlwind = Math.max(
            nowMs,
            sp.state.spellCooldowns.berserker_whirlwind - 1200
          );
        }
      }
      if (sourceSpellId === 'sniper_marked_barrage') {
        const markRank = getSkillRank(sp.state, 'snp_mark_mastery');
        mon.exposedUntil = Math.max(mon.exposedUntil ?? 0, nowMs + 7000 + markRank * 1000);
        if (hasMutator(sp.state, 'snp_mut_mark_execute') && sp.state.spellCooldowns.sniper_deadeye_shot) {
          sp.state.spellCooldowns.sniper_deadeye_shot = Math.max(
            nowMs,
            sp.state.spellCooldowns.sniper_deadeye_shot - 2000
          );
        }
      }
      if (sourceSpellId === 'warden_eclipse_snare') {
        mon.chilledUntil = Math.max(mon.chilledUntil ?? 0, nowMs + 6000);
        if (hasMutator(sp.state, 'wrd_mut_snare_night')) {
          mon.exposedUntil = Math.max(mon.exposedUntil ?? 0, nowMs + 5000);
        }
      }
      if (sourceSpellId === 'cryo_shatter_lance' && hasMutator(sp.state, 'cryo_mut_lance_permafrost')) {
        mon.chilledUntil = Math.max(mon.chilledUntil ?? 0, nowMs + 6000);
        const derived = computePlayerStats(sp.state, nowMs);
        const rimeWard = Math.round(45 * (1 + derived.shieldPowerPct));
        sp.state.shieldHp = Math.max(sp.state.shieldHp, rimeWard);
      }
    }

    // Elemental & Class Party Combos (Thermal Shatter, Venom Rupture, Radiant Retribution, Hemorrhage Burst, Ice Shatter)
    if (!suppressAspects && roll.damage > 0 && mon.hp > 0) {
      const actionKey = sourceSpellId ?? getEffectiveBasicAttack(sp.state).id;
      const isFire = FIRE_COMBO_SPELLS.has(actionKey);
      const isFrost = FROST_COMBO_SPELLS.has(actionKey);
      const isPoison =
        POISON_COMBO_SPELLS.has(actionKey) ||
        (sourceSpellId === 'ranger_thorn_rain' && hasMutator(sp.state, 'rg_mut_thorns_venom'));
      const isRadiant = RADIANT_COMBO_SPELLS.has(actionKey);
      const isBleed =
        BLEED_COMBO_SPELLS.has(actionKey) ||
        (hasEquippedAspect(sp.state.equipment, 'aspect_hemorrhage') && sp.state.classId === 'knight' && Boolean(sourceSpellId));
      const isArrowBurst = ARROW_BURST_SPELLS.has(actionKey);
      const comboReady = nowMs - (mon.lastComboAt ?? 0) >= 1100;

      let triggeredCombo = false;
      if (comboReady && ((isFire && (mon.chilledUntil ?? 0) > nowMs) || (isFrost && (mon.burningUntil ?? 0) > nowMs))) {
        // Combo 1: Fire + Chill -> THERMAL SHATTER!
        triggeredCombo = true;
        mon.lastComboAt = nowMs;
        mon.chilledUntil = 0;
        mon.burningUntil = 0;
        const shatterDmg = Math.max(18, Math.round(roll.damage * 0.45));
        mon.hp = Math.max(0, mon.hp - shatterDmg);
        if (mon.isWorldBoss) this.recordWorldBossDamage(sp, shatterDmg);
        this.emitEffect(zone.id, {
          kind: 'aoe',
          fromX: mon.x,
          fromY: mon.y,
          toX: mon.x,
          toY: mon.y - 0.35,
          radius: 2.3,
          value: shatterDmg,
          text: `THERMAL SHATTER! -${shatterDmg}`,
          color: '#38bdf8',
          sourcePlayerId: sp.state.id,
          sourceLabel: 'Thermal Shatter',
          timestamp: nowMs
        });
        const splashDmg = Math.max(8, Math.round(shatterDmg * 0.5));
        for (const other of zone.monsters.values()) {
          if (other.id === mon.id || other.hp <= 0 || other.isTrainingDummy) continue;
          if (Math.hypot(other.x - mon.x, other.y - mon.y) <= 2.4) {
            other.hp = Math.max(0, other.hp - splashDmg);
            this.emitEffect(zone.id, {
              kind: 'damage',
              fromX: mon.x,
              fromY: mon.y,
              toX: other.x,
              toY: other.y,
              value: splashDmg,
              text: `${splashDmg}`,
              color: '#7dd3fc',
              sourcePlayerId: sp.state.id,
              sourceLabel: 'Thermal Shatter',
              timestamp: nowMs
            });
            if (other.hp <= 0) this.handleMonsterDeath(sp, zone, other, nowMs);
          }
        }
      } else if (comboReady && sourceSpellId === 'cryo_shatter_lance' && (mon.chilledUntil ?? 0) > nowMs) {
        // Combo 1b: Shatter Lance + Chilled -> ICE SHATTER!
        triggeredCombo = true;
        mon.lastComboAt = nowMs;
        if (!hasMutator(sp.state, 'cryo_mut_lance_permafrost')) {
          mon.chilledUntil = 0;
        }
        const iceDmg = Math.max(20, Math.round(roll.damage * 0.42));
        mon.hp = Math.max(0, mon.hp - iceDmg);
        if (mon.isWorldBoss) this.recordWorldBossDamage(sp, iceDmg);
        this.emitEffect(zone.id, {
          kind: 'aoe',
          fromX: mon.x,
          fromY: mon.y,
          toX: mon.x,
          toY: mon.y - 0.35,
          radius: hasMutator(sp.state, 'cryo_mut_lance_split') ? 2.4 : 1.7,
          value: iceDmg,
          text: `ICE SHATTER! -${iceDmg}`,
          color: '#bae6fd',
          sourcePlayerId: sp.state.id,
          sourceLabel: 'Ice Shatter',
          timestamp: nowMs
        });
        if (hasMutator(sp.state, 'cryo_mut_lance_split')) {
          const shrapnel = Math.max(10, Math.round(iceDmg * 0.65));
          for (const other of zone.monsters.values()) {
            if (other.id === mon.id || other.hp <= 0 || other.isTrainingDummy) continue;
            if (Math.hypot(other.x - mon.x, other.y - mon.y) <= 2.4) {
              other.hp = Math.max(0, other.hp - shrapnel);
              other.chilledUntil = Math.max(other.chilledUntil ?? 0, nowMs + 4500);
              this.emitEffect(zone.id, {
                kind: 'damage',
                fromX: mon.x,
                fromY: mon.y,
                toX: other.x,
                toY: other.y,
                value: shrapnel,
                text: `${shrapnel}`,
                color: '#bae6fd',
                sourcePlayerId: sp.state.id,
                sourceLabel: 'Frost Shrapnel',
                timestamp: nowMs
              });
              if (other.hp <= 0) this.handleMonsterDeath(sp, zone, other, nowMs);
            }
          }
        }
      } else if (comboReady && (isFire || isArrowBurst) && (mon.bleedingUntil ?? 0) > nowMs) {
        // Combo 2: Bleed + Fire/Arrow -> HEMORRHAGE BURST!
        triggeredCombo = true;
        mon.lastComboAt = nowMs;
        mon.bleedingUntil = 0;
        const hemoMult = hasEquippedAspect(sp.state.equipment, 'aspect_hemorrhage') ? 0.55 : 0.4;
        const hemoDmg = Math.max(18, Math.round(roll.damage * hemoMult));
        mon.hp = Math.max(0, mon.hp - hemoDmg);
        if (mon.isWorldBoss) this.recordWorldBossDamage(sp, hemoDmg);
        this.emitEffect(zone.id, {
          kind: 'aoe',
          fromX: mon.x,
          fromY: mon.y,
          toX: mon.x,
          toY: mon.y - 0.35,
          radius: 2.1,
          value: hemoDmg,
          text: `HEMORRHAGE BURST! -${hemoDmg}`,
          color: '#ef4444',
          sourcePlayerId: sp.state.id,
          sourceLabel: 'Hemorrhage Burst',
          timestamp: nowMs
        });
      } else if (comboReady && roll.isCrit && (mon.poisonedUntil ?? 0) > nowMs) {
        // Combo 3: Poison + Crit -> VENOM RUPTURE!
        triggeredCombo = true;
        mon.lastComboAt = nowMs;
        mon.poisonedUntil = 0;
        const ruptureDmg = Math.max(15, Math.round(roll.damage * 0.35));
        mon.hp = Math.max(0, mon.hp - ruptureDmg);
        if (mon.isWorldBoss) this.recordWorldBossDamage(sp, ruptureDmg);
        this.emitEffect(zone.id, {
          kind: 'aoe',
          fromX: mon.x,
          fromY: mon.y,
          toX: mon.x,
          toY: mon.y - 0.35,
          radius: 2.2,
          value: ruptureDmg,
          text: `VENOM RUPTURE! -${ruptureDmg}`,
          color: '#4ade80',
          sourcePlayerId: sp.state.id,
          sourceLabel: 'Venom Rupture',
          timestamp: nowMs
        });
        for (const other of zone.monsters.values()) {
          if (other.id === mon.id || other.hp <= 0 || other.isTrainingDummy) continue;
          if (Math.hypot(other.x - mon.x, other.y - mon.y) <= 2.2) {
            other.poisonedUntil = Math.max(other.poisonedUntil ?? 0, nowMs + 6000);
          }
        }
      } else if (comboReady && isRadiant && (mon.tauntUntil ?? 0) > nowMs) {
        // Combo 4: Taunted + Smite/Radiant -> RADIANT RETRIBUTION! (Bonus holy hit + party heal!)
        triggeredCombo = true;
        mon.lastComboAt = nowMs;
        const holyDmg = Math.max(14, Math.round(roll.damage * 0.3));
        mon.hp = Math.max(0, mon.hp - holyDmg);
        if (mon.isWorldBoss) this.recordWorldBossDamage(sp, holyDmg);
        this.emitEffect(zone.id, {
          kind: 'aoe',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: mon.x,
          toY: mon.y - 0.35,
          radius: 2.5,
          value: holyDmg,
          text: `RADIANT RETRIBUTION! -${holyDmg}`,
          color: '#fde047',
          sourcePlayerId: sp.state.id,
          sourceLabel: 'Radiant Retribution',
          timestamp: nowMs
        });
        for (const ally of this.players.values()) {
          if (ally.state.zoneId !== zone.id) continue;
          const isSelfOrParty =
            ally.state.id === sp.state.id ||
            (Boolean(sp.state.partyId) && ally.state.partyId === sp.state.partyId);
          if (!isSelfOrParty) continue;
          if (Math.hypot(ally.state.x - mon.x, ally.state.y - mon.y) <= 7.5) {
            const healAmt = Math.max(12, Math.round(ally.state.maxHp * 0.12));
            ally.state.hp = Math.min(ally.state.maxHp, ally.state.hp + healAmt);
            this.emitEffect(zone.id, {
              kind: 'heal',
              fromX: mon.x,
              fromY: mon.y,
              toX: ally.state.x,
              toY: ally.state.y,
              value: healAmt,
              text: `+${healAmt}`,
              color: '#86efac',
              sourcePlayerId: sp.state.id,
              sourceLabel: 'Radiant Retribution',
              timestamp: nowMs
            });
          }
        }
      }

      // Legendary Aspect: Siphon Ward (Triggering any Elemental or Party Combo grants a 12% Max HP protective ward)
      if (triggeredCombo && hasEquippedAspect(sp.state.equipment, 'aspect_siphon_ward')) {
        const derived = computePlayerStats(sp.state, nowMs);
        const siphonShield = Math.max(25, Math.round(sp.state.maxHp * 0.12 * (1 + derived.shieldPowerPct)));
        sp.state.shieldHp = Math.max(sp.state.shieldHp, siphonShield);
        this.emitEffect(zone.id, {
          kind: 'aoe',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: sp.state.x,
          toY: sp.state.y,
          radius: 1.1,
          text: `SIPHON WARD +${siphonShield}`,
          color: '#38bdf8',
          timestamp: nowMs
        });
      }

      // Apply elemental/bleed primers when not consumed by a detonation on this hit
      if (!triggeredCombo && mon.hp > 0) {
        if (isFire) {
          mon.burningUntil = Math.max(mon.burningUntil ?? 0, nowMs + 6000);
          mon.burnSourcePlayerId = sp.state.id;
          mon.burnDamage = Math.max(mon.burnDamage ?? 0, Math.max(6, Math.round(roll.damage * 0.14)));
        }
        if (isFrost) {
          mon.chilledUntil = Math.max(mon.chilledUntil ?? 0, nowMs + 6000);
        }
        if (isPoison) {
          mon.poisonedUntil = Math.max(mon.poisonedUntil ?? 0, nowMs + 7000);
          mon.poisonSourcePlayerId = sp.state.id;
          mon.poisonDamage = Math.max(mon.poisonDamage ?? 0, Math.max(6, Math.round(roll.damage * 0.12)));
        }
        if (isBleed) {
          const bleedDur =
            sourceSpellId === 'berserker_crimson_rend' && hasMutator(sp.state, 'bsk_mut_rend_artery') ? 9000 : 6000;
          mon.bleedingUntil = Math.max(mon.bleedingUntil ?? 0, nowMs + bleedDur);
          mon.bleedSourcePlayerId = sp.state.id;
          mon.bleedDamage = Math.max(mon.bleedDamage ?? 0, Math.max(7, Math.round(roll.damage * 0.14)));
        }
      }
    }

    // Melee Hit-Check: Knight weapon strikes & bare-knuckle punches briefly stop and push regular enemies back slightly
    // so skilled melee fighters (and future Brawlers!) can keep foes at bay with crisp timing & spacing!
    const spellKind = sourceSpellId ? SPELLS[sourceSpellId]?.kind : undefined;
    const isUnarmedPunchHit = !sourceSpellId && !isFallbackRanged && isPlayerUnarmed(sp.state);
    const isKnightMeleeHit =
      isUnarmedPunchHit ||
      (sp.state.classId === 'knight' &&
        !isFallbackRanged &&
        (sourceSpellId
          ? sourceSpellId === 'knight_lance_flurry' ||
            sourceSpellId === 'knight_crushing_breaker' ||
            (spellKind !== 'skillshot' && spellKind !== 'fan_shot' && spellKind !== 'aimed_aoe' && spellKind !== 'aoe')
          : getEffectiveBasicAttack(sp.state).mode === 'melee'));
    let appliedPushDist = 0;
    if (
      isKnightMeleeHit &&
      roll.damage > 0 &&
      mon.hp > 0 &&
      !mon.isTrainingDummy &&
      !mon.isBoss &&
      !mon.isWorldBoss &&
      mon.chargeState !== 'charging'
    ) {
      const actionKind = sp.state.combatAction?.kind;
      const isBonk = actionKind === 'bonk' || actionKind === 'crushing_breaker';
      const isHeavyMelee =
        isBonk ||
        actionKind === 'poke' ||
        actionKind === 'punch_uppercut' ||
        actionKind === 'paladin_shield_bash' ||
        actionKind === 'paladin_sun_chop' ||
        actionKind === 'zerk_heavy_chop' ||
        actionKind === 'cleave' ||
        actionKind === 'bash' ||
        sourceSpellId === 'knight_crushing_breaker' ||
        sourceSpellId === 'knight_radiant_cleave' ||
        sourceSpellId === 'knight_aegis_strike' ||
        sourceSpellId === 'beginner_wild_swing';
      const resist = mon.isSuperior ? 0.58 : mon.isElite ? 0.68 : 1;
      const pushDist = (isBonk ? 0.56 : isHeavyMelee ? 0.46 : 0.30) * resist;
      const stutterMs = Math.round((isBonk ? 420 : isHeavyMelee ? 360 : 280) * resist);
      const pushed = moveContinuous(
        zone.map,
        mon.x,
        mon.y,
        mon.hitDirX ?? 0,
        mon.hitDirY ?? 0,
        1,
        pushDist
      );
      mon.x = pushed.x;
      mon.y = pushed.y;
      mon.movePath.length = 0;
      mon.hitStutterUntil = Math.max(mon.hitStutterUntil ?? 0, nowMs + stutterMs);
      appliedPushDist = pushDist;
    }

    // High-Damage Crit STUN! & Big-Crit Stagger:
    // - High-damage crits attach a full STUN! (halts movement & attacks, shoves back, interrupts windups & non-boss charges!)
    // - Standard big crits trigger STAGGER! (halts movement briefly & delays next attack)
    if (roll.isCrit && mon.hp > 0 && !mon.isTrainingDummy) {
      const staggerIcd = mon.isBoss ? 3500 : 1400;
      const stunIcd = mon.isBoss ? 5500 : 2400;
      const bigCritThreshold = mon.isBoss
        ? Math.max(24, Math.round(mon.maxHp * 0.05))
        : Math.max(12, Math.min(26, Math.round(mon.maxHp * 0.08)));
      const heavyCritStunThreshold = mon.isBoss
        ? Math.max(100, Math.round(mon.maxHp * 0.09))
        : Math.max(30, Math.round(mon.maxHp * 0.15));
      const hasteFactor = mon.affixes?.includes('haste') ? 0.68 : 1;
      const effAtkCooldown = Math.max(450, Math.round((tpl?.attackCooldownMs ?? 1500) * hasteFactor));

      if (!mon.isWorldBoss && roll.damage >= heavyCritStunThreshold && nowMs - mon.lastStunAt >= stunIcd) {
        const stunMs = mon.isBoss ? 650 : mon.isSuperior || mon.isElite ? 950 : 1250;
        mon.lastStunAt = nowMs;
        mon.lastStaggerAt = nowMs;
        mon.stunnedUntil = Math.max(mon.stunnedUntil ?? 0, nowMs + stunMs);
        mon.staggeredUntil = Math.max(mon.staggeredUntil ?? 0, nowMs + stunMs);
        mon.hitStutterUntil = Math.max(mon.hitStutterUntil ?? 0, nowMs + stunMs);
        mon.hitHeavy = true;
        mon.hitAnimUntil = nowMs + 420;
        mon.lastAttackAt = Math.max(mon.lastAttackAt, nowMs - Math.max(0, effAtkCooldown - stunMs));
        mon.movePath.length = 0;

        // Top up knockback shove on non-boss enemies so heavy crit stuns send them reeling back!
        if (!mon.isBoss) {
          const resist = mon.isSuperior ? 0.58 : mon.isElite ? 0.68 : 1;
          const targetPush = 0.55 * resist;
          const extraPush = Math.max(0, targetPush - appliedPushDist);
          if (extraPush > 0.02) {
            const pushed = moveContinuous(
              zone.map,
              mon.x,
              mon.y,
              mon.hitDirX ?? 0,
              mon.hitDirY ?? 0,
              1,
              extraPush
            );
            mon.x = pushed.x;
            mon.y = pushed.y;
          }
        }

        // Interrupt melee windups & charges cleanly when stunned!
        if (mon.meleeWindupUntil) {
          mon.meleeWindupStartedAt = undefined;
          mon.meleeWindupUntil = undefined;
          mon.meleeTargetX = undefined;
          mon.meleeTargetY = undefined;
        }
        if (mon.chargeState === 'windup' || (!mon.isBoss && mon.chargeState === 'charging')) {
          mon.chargeState = null;
          mon.chargeStartX = undefined;
          mon.chargeStartY = undefined;
          mon.chargeEndX = undefined;
          mon.chargeEndY = undefined;
          mon.chargeStartedAt = undefined;
          mon.chargeWindupUntil = undefined;
          mon.chargeVx = 0;
          mon.chargeVy = 0;
          mon.chargeHitIds.clear();
        }
        if (mon.telegraph) {
          mon.telegraph.triggersAt += 450;
        }
        this.emitEffect(zone.id, {
          kind: 'warning',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: mon.x,
          toY: mon.y - 0.5,
          text: 'STUNNED!',
          color: '#fde047',
          timestamp: nowMs
        });
      } else if (roll.damage >= bigCritThreshold && nowMs - mon.lastStaggerAt >= staggerIcd) {
        const delayMs = mon.isBoss ? 500 : 850;
        mon.lastStaggerAt = nowMs;
        mon.staggeredUntil = Math.max(mon.staggeredUntil ?? 0, nowMs + delayMs);
        mon.hitStutterUntil = Math.max(mon.hitStutterUntil ?? 0, nowMs + Math.round(delayMs * 0.65));
        mon.hitHeavy = true;
        mon.hitAnimUntil = nowMs + 380;
        mon.lastAttackAt = Math.max(mon.lastAttackAt, nowMs - Math.max(0, effAtkCooldown - delayMs));
        if (mon.chargeState === 'windup' && mon.chargeWindupUntil && !mon.isWorldBoss) {
          mon.chargeWindupUntil += 380;
        }
        if (mon.meleeWindupUntil && !mon.isWorldBoss) {
          mon.meleeWindupStartedAt = undefined;
          mon.meleeWindupUntil = undefined;
          mon.meleeTargetX = undefined;
          mon.meleeTargetY = undefined;
        }
        if (mon.telegraph && !mon.isWorldBoss) {
          mon.telegraph.triggersAt += 350;
        }
        this.emitEffect(zone.id, {
          kind: 'warning',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: mon.x,
          toY: mon.y - 0.45,
          text: 'STAGGER!',
          color: '#fbbf24',
          timestamp: nowMs
        });
      }
    }

    const hitText =
      shieldAbsorbed > 0
        ? remainingDamage > 0
          ? `${remainingDamage} (-${shieldAbsorbed} Ward)`
          : `WARD -${shieldAbsorbed}`
        : roll.isCrit
          ? `${roll.damage}!`
          : roll.glancing
            ? `GLANCE ${roll.damage}`
            : `${roll.damage}`;
    const hitColor =
      shieldAbsorbed > 0 && remainingDamage === 0
        ? '#c084fc'
        : roll.isCrit
          ? '#ffd54f'
          : roll.glancing
            ? '#94a3b8'
            : color;
    const hitSourceLabel = sourceSpellId
      ? (SPELLS[sourceSpellId]?.name ?? sourceSpellId)
      : getEffectiveBasicAttack(sp.state).name;

    this.emitEffect(zone.id, {
      kind: roll.isCrit ? 'crit' : 'damage',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: mon.x,
      toY: mon.y,
      value: roll.damage,
      text: hitText,
      color: hitColor,
      sourcePlayerId: sp.state.id,
      sourceLabel: hitSourceLabel,
      timestamp: nowMs
    });

    if (roll.isCrit) {
      const derived = computePlayerStats(sp.state, nowMs);
      if (derived.lifeLeechOnCrit > 0 && sp.state.hp < sp.state.maxHp) {
        const leech = Math.max(1, Math.round(roll.damage * derived.lifeLeechOnCrit));
        sp.state.hp = Math.min(sp.state.maxHp, sp.state.hp + leech);
        this.emitEffect(zone.id, {
          kind: 'heal',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: sp.state.x,
          toY: sp.state.y,
          value: leech,
          text: `+${leech}`,
          color: '#7ef0a6',
          sourcePlayerId: sp.state.id,
          sourceLabel: 'Crit Leech',
          timestamp: nowMs
        });
      }
      // Legendary Aspect: Deadeye Surge (Crit against Exposed or far enemy 5+ tiles refunds 1.2s cooldowns)
      if (
        !suppressAspects &&
        hasEquippedAspect(sp.state.equipment, 'aspect_deadeye_surge') &&
        ((mon.exposedUntil ?? 0) > nowMs || Math.hypot(mon.x - sp.state.x, mon.y - sp.state.y) >= 5.0)
      ) {
        for (const cdKey of Object.keys(sp.state.spellCooldowns)) {
          if (sp.state.spellCooldowns[cdKey] > nowMs) {
            sp.state.spellCooldowns[cdKey] = Math.max(nowMs, sp.state.spellCooldowns[cdKey] - 1200);
          }
        }
      }
    }

    // Legendary Aspect: Sanguine Reaver (8% life leech on every attack and spell)
    if (!suppressAspects && roll.damage > 0 && hasEquippedAspect(sp.state.equipment, 'aspect_vampiric_edge')) {
      const vampHeal = Math.max(1, Math.round(roll.damage * 0.08));
      if (sp.state.hp < sp.state.maxHp) {
        sp.state.hp = Math.min(sp.state.maxHp, sp.state.hp + vampHeal);
        this.emitEffect(zone.id, {
          kind: 'heal',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: sp.state.x,
          toY: sp.state.y,
          value: vampHeal,
          text: `+${vampHeal}`,
          color: '#f43f5e',
          timestamp: nowMs
        });
      }
    }

    // Legendary Aspect: Venomous Precision (Crits unleash a 1.8t venom burst for +35% bonus poison damage)
    if (!suppressAspects && roll.isCrit && hasEquippedAspect(sp.state.equipment, 'aspect_venom_crits')) {
      const venomDmg = Math.max(1, Math.round(roll.damage * 0.35));
      this.emitEffect(zone.id, {
        kind: 'aoe',
        fromX: mon.x,
        fromY: mon.y,
        toX: mon.x,
        toY: mon.y,
        radius: 1.8,
        text: 'VENOM BURST!',
        color: '#4ade80',
        timestamp: nowMs
      });
      for (const other of Array.from(zone.monsters.values())) {
        if (other.hp <= 0) continue;
        if (Math.hypot(other.x - mon.x, other.y - mon.y) <= 1.8 + (other.isBoss ? 0.45 : 0.2)) {
          let rem = venomDmg;
          if (other.eliteShieldHp && other.eliteShieldHp > 0) {
            const abs = Math.min(other.eliteShieldHp, rem);
            other.eliteShieldHp -= abs;
            rem -= abs;
          }
          other.hp = Math.max(0, other.hp - rem);
          if (other.isWorldBoss && venomDmg > 0) {
            this.recordWorldBossDamage(sp, venomDmg);
          }
          this.emitEffect(zone.id, {
            kind: 'damage',
            fromX: mon.x,
            fromY: mon.y,
            toX: other.x,
            toY: other.y,
            value: venomDmg,
            text: `${venomDmg}`,
            color: '#4ade80',
            timestamp: nowMs
          });
          if (other.id !== mon.id && other.hp <= 0) {
            this.handleMonsterDeath(sp, zone, other, nowMs);
          }
        }
      }
    }

    const skillXpGain = mon.isTrainingDummy ? 6 : Math.max(5, Math.round(4 + mon.level * 1.5));
    this.grantPrimarySkillXp(sp, zone, skillXpGain, nowMs);

    if (mon.hp <= 0) {
      this.handleMonsterDeath(sp, zone, mon, nowMs);
    }
    return roll.damage;
  }

  private resetMonsterCombatState(mon: ServerMonster): void {
    mon.telegraph = null;
    mon.attackAnimUntil = 0;
    mon.attackStyle = undefined;
    mon.chargeState = null;
    mon.chargeStartX = undefined;
    mon.chargeStartY = undefined;
    mon.chargeEndX = undefined;
    mon.chargeEndY = undefined;
    mon.chargeStartedAt = undefined;
    mon.chargeWindupUntil = undefined;
    mon.meleeWindupStartedAt = undefined;
    mon.meleeWindupUntil = undefined;
    mon.meleeTargetX = undefined;
    mon.meleeTargetY = undefined;
    mon.recoverUntil = undefined;
    mon.combatStance = 'idle';
    mon.stanceEnteredAt = undefined;
    mon.chargeVx = 0;
    mon.chargeVy = 0;
    mon.chargeEndAt = 0;
    mon.chargeHitIds.clear();
    mon.hitAnimUntil = 0;
    mon.hitHeavy = false;
    mon.hitStutterUntil = 0;
    mon.staggeredUntil = 0;
    mon.stunnedUntil = 0;
    mon.tauntedById = null;
    mon.tauntUntil = 0;
    mon.threatTable.clear();
    mon.idleTargetX = null;
    mon.idleTargetY = null;
    mon.idleWaitUntil = 0;
    mon.movePath.length = 0;
    mon.movePathUpdatedAt = 0;
    mon.rangedHoldGround = null;
    mon.returningToSpawn = false;
    mon.chilledUntil = 0;
    mon.burningUntil = 0;
    mon.poisonedUntil = 0;
    mon.bleedingUntil = 0;
    mon.exposedUntil = 0;
    mon.lastStatusDotAt = 0;
    mon.burnSourcePlayerId = null;
    mon.burnDamage = 0;
    mon.poisonSourcePlayerId = null;
    mon.poisonDamage = 0;
    mon.bleedSourcePlayerId = null;
    mon.bleedDamage = 0;
  }

  private pickTieredEndgameRelic(tierLevel: number, classId: ClassId, classWeaponBias = 0.45): string {
    if (tierLevel >= 115) {
      const classWeapon =
        classId === 'knight'
          ? 'caldera_sunblade'
          : classId === 'wizard'
            ? 'caldera_emberstaff'
            : 'caldera_ashbow';
      const pool = [
        'caldera_sunblade',
        'caldera_emberstaff',
        'caldera_ashbow',
        'caldera_obsidian_plate',
        'caldera_obsidian_helm',
        'caldera_magma_greaves',
        'caldera_cinder_gauntlets',
        'caldera_ash_mantle',
        'caldera_bulwark',
        'caldera_heart_amulet',
        'caldera_magma_band'
      ];
      return this.rng() < classWeaponBias ? classWeapon : pool[Math.floor(this.rng() * pool.length)];
    }
    if (tierLevel >= 80) {
      const classWeapon =
        classId === 'knight'
          ? 'glacier_greatsword'
          : classId === 'wizard'
            ? 'glacier_longstaff'
            : 'aurora_greatbow';
      const pool = [
        'glacier_greatsword',
        'glacier_longstaff',
        'aurora_greatbow',
        'frostguard_helm',
        'frostguard_cuirass',
        'frostguard_boots',
        'frostguard_gauntlets',
        'frostcrown_mantle',
        'glacial_aegis',
        'frostheart_amulet'
      ];
      return this.rng() < classWeaponBias ? classWeapon : pool[Math.floor(this.rng() * pool.length)];
    }
    if (tierLevel >= 60) {
      const classWeapon =
        classId === 'knight'
          ? 'scorpion_fang_blade'
          : classId === 'wizard'
            ? 'solaris_rod'
            : 'dune_recurve';
      const pool = [
        'scorpion_fang_blade',
        'solaris_rod',
        'dune_recurve',
        'sunsteel_plate',
        'dune_sunhelm',
        'dune_strider_boots',
        'dune_gauntlets',
        'scarab_amulet',
        'sunforged_bulwark',
        'desert_nomad_amulet',
        'sunfire_amulet',
        'sunfire_band'
      ];
      return this.rng() < classWeaponBias ? classWeapon : pool[Math.floor(this.rng() * pool.length)];
    }
    if (tierLevel >= 40) {
      const pool = [
        'ashen_warhelm',
        'ashen_warplate',
        'ashen_warboots',
        'ashen_war_ring',
        'emberglass_diadem',
        'emberglass_robe',
        'emberglass_signet',
        'citadel_signet'
      ];
      return pool[Math.floor(this.rng() * pool.length)];
    }
    const classWeapon =
      classId === 'knight'
        ? 'moonlit_claymore'
        : classId === 'wizard'
          ? 'archlich_scepter'
          : 'eclipse_warbow';
    const pool = [
      'moonlit_claymore',
      'archlich_scepter',
      'eclipse_warbow',
      'warden_plate',
      'crown_of_embers',
      'signet_of_lutik',
      'starlight_mantle',
      'astral_gloves',
      'starlight_pendant',
      'crypt_warden_cloak',
      'crypt_gauntlets',
      'vanguard_helm',
      'vanguard_greaves',
      'vanguard_gauntlets',
      'vanguard_cloak',
      'runic_grimoire',
      'gale_quiver'
    ];
    return this.rng() < classWeaponBias ? classWeapon : pool[Math.floor(this.rng() * pool.length)];
  }

  /**
   * Unaggros a monster cleanly (canceling active charges/telegraphs and clearing threat)
   * and marks it to walk smoothly back to its original spawn point.
   */
  private disengageMonsterToSpawn(mon: ServerMonster): void {
    mon.targetPlayerId = null;
    mon.tauntedById = null;
    mon.tauntUntil = 0;
    mon.threatTable.clear();
    mon.telegraph = null;
    mon.chargeState = null;
    mon.chargeStartX = undefined;
    mon.chargeStartY = undefined;
    mon.chargeEndX = undefined;
    mon.chargeEndY = undefined;
    mon.chargeStartedAt = undefined;
    mon.chargeWindupUntil = undefined;
    mon.meleeWindupStartedAt = undefined;
    mon.meleeWindupUntil = undefined;
    mon.meleeTargetX = undefined;
    mon.meleeTargetY = undefined;
    mon.recoverUntil = undefined;
    mon.combatStance = 'idle';
    mon.stanceEnteredAt = undefined;
    mon.hitStutterUntil = 0;
    mon.stunnedUntil = 0;
    mon.chargeVx = 0;
    mon.chargeVy = 0;
    mon.chargeEndAt = 0;
    mon.chargeHitIds.clear();
    mon.rangedHoldGround = null;
    mon.idleTargetX = null;
    mon.idleTargetY = null;
    mon.movePath.length = 0;
    mon.movePathUpdatedAt = 0;
    mon.lastResetRegenAt = 0;
    if (!mon.isTrainingDummy && Math.hypot(mon.x - mon.homeX, mon.y - mon.homeY) > 0.28) {
      mon.returningToSpawn = true;
    } else {
      mon.returningToSpawn = false;
    }
  }

  /**
   * Immediately drops a departing player from every monster's aggro/threat table in `zone`.
   * Monsters with no other valid threat target in that zone immediately unaggro and walk back
   * to their spawn points instead of lingering/clumping at zone entrances/exits.
   */
  private releasePlayerAggroInZone(zone: ZoneRuntime, departingPlayerId: string): void {
    for (const mon of zone.monsters.values()) {
      if (mon.hp <= 0 || mon.isTrainingDummy) continue;
      const hadThreat = mon.threatTable.delete(departingPlayerId);
      const wasTarget = mon.targetPlayerId === departingPlayerId;
      const wasTaunter = mon.tauntedById === departingPlayerId;
      if (wasTaunter) {
        mon.tauntedById = null;
        mon.tauntUntil = 0;
      }
      if (!hadThreat && !wasTarget && !wasTaunter) continue;

      // Check whether another live player in this zone still holds threat on this monster
      let nextTargetId: string | null = null;
      let topThreat = -1;
      for (const [pid, threat] of Array.from(mon.threatTable.entries())) {
        const candidate = this.players.get(pid);
        if (!candidate || candidate.state.zoneId !== zone.id || candidate.state.hp <= 0) {
          mon.threatTable.delete(pid);
          continue;
        }
        if (threat > topThreat) {
          topThreat = threat;
          nextTargetId = pid;
        }
      }

      if (nextTargetId) {
        mon.targetPlayerId = nextTargetId;
      } else {
        this.disengageMonsterToSpawn(mon);
      }
    }
  }

  /**
   * Adds threat for a player on a monster's aggro table and evaluates aggro switches.
   * Knights naturally build higher tank threat (1.45x, or 2.0x during Iron Resolve / Shield Block)
   * and Provoking Taunt forces 6s hard focus + tops the threat table.
   */
  private addMonsterThreat(
    mon: ServerMonster,
    sp: ServerPlayer,
    rawThreat: number,
    nowMs: number,
    zone: ZoneRuntime,
    opts?: { forceTauntMs?: number }
  ): void {
    if (mon.isTrainingDummy || mon.hp <= 0) return;
    // Deliberately attacking or taunting a returning monster re-engages it cleanly
    mon.returningToSpawn = false;

    const hasResolve = sp.state.buffs.some((b) => b.id === 'tank_taunt_resolve' && b.expiresAt > nowMs);
    const isBlocking = nowMs < sp.state.blockUntil;
    const tankMult =
      sp.state.classId === 'knight'
        ? hasResolve || isBlocking
          ? 2.0
          : 1.45
        : 1.0;

    const prevThreat = mon.threatTable.get(sp.state.id) ?? 0;
    let nextThreat = prevThreat + Math.max(1, Math.round(rawThreat * tankMult));

    if (opts?.forceTauntMs && opts.forceTauntMs > 0) {
      let maxOther = 0;
      for (const [pid, val] of mon.threatTable.entries()) {
        if (pid !== sp.state.id && val > maxOther) maxOther = val;
      }
      nextThreat = Math.max(nextThreat, Math.round(maxOther * 1.25) + 80, prevThreat + 120);
      mon.threatTable.set(sp.state.id, nextThreat);
      mon.tauntedById = sp.state.id;
      mon.tauntUntil = Math.max(mon.tauntUntil ?? 0, nowMs + opts.forceTauntMs);
      mon.targetPlayerId = sp.state.id;
      return;
    }

    mon.threatTable.set(sp.state.id, nextThreat);

    // If monster is currently under an active forced Knight Taunt, respect that taunt lock
    if (mon.tauntedById && (mon.tauntUntil ?? 0) > nowMs) {
      const taunter = this.players.get(mon.tauntedById);
      if (taunter && taunter.state.zoneId === zone.id && taunter.state.hp > 0) {
        mon.targetPlayerId = mon.tauntedById;
        return;
      }
      mon.tauntedById = null;
      mon.tauntUntil = 0;
    }

    // Immediate pull if monster had no active target
    if (!mon.targetPlayerId) {
      mon.targetPlayerId = sp.state.id;
      return;
    }

    // Classic 10% aggro-pull threshold to switch focus cleanly without ping-ponging
    if (mon.targetPlayerId !== sp.state.id) {
      const curTargetThreat = mon.threatTable.get(mon.targetPlayerId) ?? 0;
      if (nextThreat >= curTargetThreat * 1.1) {
        mon.targetPlayerId = sp.state.id;
        this.emitEffect(zone.id, {
          kind: 'warning',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: mon.x,
          toY: mon.y - 0.5,
          text: '!',
          color: '#f87171',
          timestamp: nowMs
        });
      }
    }
  }

  private computeChargeEnd(
    map: ZoneMapData,
    startX: number,
    startY: number,
    vx: number,
    vy: number,
    maxDistance: number
  ): { x: number; y: number; dist: number } {
    const step = 0.2;
    let curX = startX;
    let curY = startY;
    let traveled = 0;
    while (traveled + step <= maxDistance) {
      const nextX = curX + vx * step;
      const nextY = curY + vy * step;
      if (!isBoxWalkable(map, nextX, nextY)) break;
      curX = nextX;
      curY = nextY;
      traveled += step;
    }
    return { x: curX, y: curY, dist: traveled };
  }

  private handleMonsterDeath(killer: ServerPlayer, zone: ZoneRuntime, mon: ServerMonster, nowMs: number): void {
    const tpl = MONSTER_TEMPLATES[mon.templateId];
    mon.targetPlayerId = null;
    this.resetMonsterCombatState(mon);

    if (tpl.respawnMs > 0 && !zone.pq && !zone.rift && !zone.trial && !mon.isSuperior && !mon.isWorldBoss) {
      mon.respawnAt = nowMs + tpl.respawnMs;
    } else {
      zone.monsters.delete(mon.id);
    }

    for (const p of this.players.values()) {
      if (p.state.targetId === mon.id) {
        this.clearTarget(p);
      }
    }

    // Elite Affix: Molten — explodes in flames on death
    if (mon.affixes?.includes('molten')) {
      this.emitEffect(zone.id, {
        kind: 'aoe',
        fromX: mon.x,
        fromY: mon.y,
        toX: mon.x,
        toY: mon.y,
        radius: 2.2,
        text: 'MOLTEN BLAST!',
        color: '#fb923c',
        timestamp: nowMs
      });
      const moltenDmg = Math.round(tpl.attack * (mon.atkScale ?? 1) * 1.15);
      for (const p of this.players.values()) {
        if (p.state.zoneId !== zone.id) continue;
        if (Math.hypot(p.state.x - mon.x, p.state.y - mon.y) <= 2.5) {
          this.applyMonsterHitToPlayer(mon, moltenDmg, p, zone, nowMs);
        }
      }
    }

    // Legendary Aspect: Rift Momentum — slaying a foe grants Slayer Rush (+20% speed, +15% ATK/MAG for 6s)
    if (hasEquippedAspect(killer.state.equipment, 'aspect_swift_slayer')) {
      const kStats = computePlayerStats(killer.state, nowMs);
      killer.state.buffs = killer.state.buffs.filter((b) => b.id !== 'slayer_rush' && b.expiresAt > nowMs);
      killer.state.buffs.push({
        id: 'slayer_rush',
        name: 'Slayer Rush',
        kind: 'buff',
        expiresAt: nowMs + 6000,
        moveSpeedBonus: 0.2,
        attackBonus: Math.max(8, Math.round(kStats.attackPower * 0.15)),
        magicBonus: Math.max(8, Math.round(kStats.magicPower * 0.15)),
        iconKey: 'wind_haste',
        description: 'Legendary Aspect haste: +20% Move Speed, +15% ATK & MAG.',
        sourceName: 'Rift Momentum'
      });
    }

    const riftXpScale = zone.rift ? zone.rift.tierConfig.xpScale : 1;
    const riftGoldScale = zone.rift ? zone.rift.tierConfig.goldScale : 1;
    const eliteXpScale = mon.isElite && !mon.isBoss ? 2.2 : 1;
    const eliteGoldScale = mon.isElite && !mon.isBoss ? 2.5 : 1;
    const hasFortune = killer.state.buffs.some((b) => b.expiresAt > nowMs && (b.fortuneBonus ?? 0) > 0);
    const fortuneGoldScale = hasFortune ? 2.0 : 1;
    const fortuneLuckBoost = hasFortune ? 0.8 : 0;

    const combatEvent = !mon.isTrainingDummy ? this.getActiveCombatMiniEvent(zone.id) : null;
    const combatEventXpMult = combatEvent ? 1 + combatEvent.bonusXpPct / 100 : 1;
    const combatEventLootMult = combatEvent ? 1 + combatEvent.doubleYieldChance : 1;

    // Scaling party XP pool: 1p = 1.00x, 2p = 1.20x (+20%), 3p = 1.45x (+45%), 4p = 1.80x (+80%) split across zone party members
    const recipients = this.getXpRecipients(killer, zone.id);
    const partyBonus = getPartyXpPoolMultiplier(recipients.length);
    const baseXpEach = (tpl.xpReward * riftXpScale * eliteXpScale * partyBonus) / recipients.length;

    const isFrontierZone = FRONTIER_EXPEDITION_ZONES.has(zone.id);
    const isEra2Or3Zone =
      zone.id === 'goblin_outpost' ||
      zone.id === 'sunken_catacombs' ||
      zone.id === 'ruins' ||
      zone.id === 'ashen_citadel';
    for (const member of recipients) {
      const guildBonuses = this.getGuildBonusesForPlayer(member.state);
      const xpBuffMult = getPlayerXpMultiplier(member.state, nowMs);
      const memberPetPerk = getActivePetPerk(member.state);
      const petXpMult = 1 + (memberPetPerk?.combatXpBonusPct ?? 0);
      const frontierDiaryXpMult =
        isFrontierZone && hasDiaryPerk(member.state, 'dunes_desert_bounty') ? 1.15 : 1;
      const catacombsDiaryXpMult =
        isEra2Or3Zone && hasDiaryPerk(member.state, 'catacombs_undead_ward') ? 1.08 : 1;
      const xpEach = Math.max(
        1,
        Math.round(
          baseXpEach *
            (1 + guildBonuses.combatXpBonus) *
            xpBuffMult *
            petXpMult *
            frontierDiaryXpMult *
            catacombsDiaryXpMult *
            combatEventXpMult *
            this.getEffectiveCharXpMult(member.state)
        )
      );
      const { leveledUp } = grantCharacterXp(member.state, xpEach);
      member.dirtySave = true;
      if (combatEvent) {
        this.progressDailyBounty(member, 'mini_event_actions', 1, nowMs);
      }
      if (leveledUp) {
        this.emitEffect(zone.id, {
          kind: 'levelup',
          fromX: member.state.x,
          fromY: member.state.y,
          toX: member.state.x,
          toY: member.state.y,
          text: `LEVEL ${member.state.level}!`,
          color: '#ffd54f',
          timestamp: nowMs
        });
        member.send({
          type: 'toast',
          text: `Level Up! You reached Level ${member.state.level}!`,
          tone: 'success'
        });
        if (member.state.level === FIRST_JOB_UNLOCK_LEVEL && getPlayerJobTier(member.state) < 1) {
          const mentor = JOB_INSTRUCTOR_NPC_NAMES[member.state.classId];
          const hall = JOB_INSTRUCTOR_HALL_NAMES[member.state.classId];
          member.send({
            type: 'toast',
            text: `1st Job Ready! Visit ${mentor} inside the ${hall} to become a ${CLASS_DEFS[member.state.classId].name}!`,
            tone: 'success'
          });
        } else if (member.state.level === SUBCLASS_UNLOCK_LEVEL && !member.state.subClass) {
          const mentor = JOB_INSTRUCTOR_NPC_NAMES[member.state.classId];
          const hall = JOB_INSTRUCTOR_HALL_NAMES[member.state.classId];
          member.send({
            type: 'toast',
            text: `2nd Job Ready! Visit ${mentor} inside the ${hall} to pick your Level ${SUBCLASS_UNLOCK_LEVEL} specialization!`,
            tone: 'success'
          });
        }
      }
      if (!mon.isTrainingDummy) {
        if (!member.state.bestiaryKills) member.state.bestiaryKills = {};
        const prevKills = member.state.bestiaryKills[mon.templateId] ?? 0;
        const nextKills = prevKills + 1;
        member.state.bestiaryKills[mon.templateId] = nextKills;
        const researchToast = getBestiaryUnlockToast(tpl, nextKills);
        if (researchToast) {
          member.send({
            type: 'toast',
            text: researchToast.text,
            tone: researchToast.tone
          });
        }
        // Deposit active quest-bag trophy drops directly into Quest Inventory (never consumes bag space!)
        for (const rule of QUEST_ITEM_DROP_RULES) {
          if (member.state.quests?.[rule.questId]?.status !== 'in_progress') continue;
          if (rule.zoneIds && !rule.zoneIds.includes(zone.id)) continue;
          if (rule.monsterTemplateIds && !rule.monsterTemplateIds.includes(mon.templateId)) continue;
          const owned = getOwnedQuestOrBagItemCount(member.state, rule.itemTemplateId);
          if (owned >= rule.maxRequired) continue;
          if (this.rng() <= rule.chance) {
            const qTpl = ITEM_TEMPLATES[rule.itemTemplateId];
            if (qTpl) {
              this.addQuestItem(member.state, {
                id: rule.itemTemplateId,
                templateId: rule.itemTemplateId,
                name: qTpl.name,
                icon: qTpl.icon,
                description: qTpl.description,
                questId: rule.questId,
                quantity: 1
              });
              member.send({
                type: 'toast',
                text: `Quest Bag: +1 ${qTpl.name} (${owned + 1}/${rule.maxRequired})`,
                tone: 'success'
              });
            }
          }
        }
      }
      this.dispatchQuestEvent(
        member,
        zone,
        { kind: 'monster_kill', monsterTemplateId: mon.templateId, zoneId: zone.id },
        nowMs
      );
    }

    // Award Guild Points (GP) & Guild Milestones to killer's guild on monster defeat
    const guildXpReward = Math.max(4, Math.round(tpl.xpReward * 0.25 * (mon.isBoss ? 2.5 : mon.isElite ? 1.5 : 1)));
    this.awardGuildContribution(killer, guildXpReward, nowMs);
    if (!mon.isTrainingDummy) {
      this.recordGuildMilestone(killer, 'monstersSlain', 1, nowMs);
    }

    const killerGuildBonuses = this.getGuildBonusesForPlayer(killer.state);
    const killerPetPerk = getActivePetPerk(killer.state);
    const collectionBonus = getCollectionLogBonus(killer.state);
    const bestiaryBonus = getBestiarySpeciesBonus(killer.state, mon.templateId);
    const hasGuildBanner = killer.state.buffs.some((b) => b.id === 'guild_sovereign_banner' && b.expiresAt > nowMs);
    const guildBannerGoldMult = hasGuildBanner ? 1 + GUILD_BANNER_GOLD_BONUS : 1;
    const dunesGoldMult = hasDiaryPerk(killer.state, 'dunes_desert_bounty') ? 1.15 : 1;
    const heartlandGoldMult = hasDiaryPerk(killer.state, 'heartland_frontier_valor') ? 1.08 : 1;
    const catacombsGoldMult = hasDiaryPerk(killer.state, 'catacombs_undead_ward') ? 1.1 : 1;
    const calderaDropLuckMult = hasDiaryPerk(killer.state, 'caldera_endgame_fortune') ? 1.2 : 1;
    const blightwoodBossLuckMult = mon.isBoss && hasDiaryPerk(killer.state, 'blightwood_boss_fortune') ? 1.1 : 1;
    const citadelBossLuckMult = mon.isBoss && hasDiaryPerk(killer.state, 'citadel_siege_prowess') ? 1.1 : 1;
    const baseGold = tpl.goldMin + this.rng() * (tpl.goldMax - tpl.goldMin);
    const rawGoldDrop = Math.round(
      baseGold *
        riftGoldScale *
        eliteGoldScale *
        fortuneGoldScale *
        (1 + killerGuildBonuses.goldDropBonus + (killerPetPerk?.goldBonusPct ?? 0) + collectionBonus.goldBonus) *
        bestiaryBonus.goldMult *
        guildBannerGoldMult *
        dunesGoldMult *
        heartlandGoldMult *
        catacombsGoldMult *
        combatEventLootMult
    );
    // Every combat monster always drops a small sum of gold even when no equipment drops!
    const goldDrop = mon.isTrainingDummy ? 0 : Math.max(1, rawGoldDrop);
    if (goldDrop > 0) {
      this.spawnGroundLoot(zone, mon.x, mon.y, { gold: goldDrop, rarity: 'common', label: `${goldDrop} Gold` }, nowMs);
    }

    let droppedEquipmentCount = 0;
    const maxEquipmentDrops = mon.isBoss ? 2 : 1;
    const combinedDropLuckMult =
      (hasFortune ? 1.3 : 1) *
      bestiaryBonus.dropMult *
      (1 + killerGuildBonuses.dropLuckBonus + (killerPetPerk?.dropLuckBonus ?? 0) + collectionBonus.dropLuckBonus) *
      calderaDropLuckMult *
      blightwoodBossLuckMult *
      citadelBossLuckMult *
      combatEventLootMult;
    for (const entry of tpl.drops) {
      const itemTpl = ITEM_TEMPLATES[entry.templateId];
      if (!itemTpl) continue;
      if (itemTpl.kind === 'equipment' && droppedEquipmentCount >= maxEquipmentDrops) continue;
      const dropChance = Math.min(1, entry.chance * combinedDropLuckMult);
      if (this.rng() <= dropChance) {
        const rarity =
          itemTpl.kind === 'equipment'
            ? rollRarity(this.rng, entry.minRarity ?? 'common', (entry.luckBoost ?? 0) + fortuneLuckBoost)
            : entry.templateId === 'safe_charm'
              ? 'rare'
              : entry.templateId === 'starlight_stone'
                ? 'uncommon'
                : itemTpl.defaultRarity ?? 'common';
        const instance = createItemInstance(entry.templateId, {
          id: generateId(),
          rarity,
          rng: this.rng
        });
        if (itemTpl.kind === 'equipment') droppedEquipmentCount += 1;
        this.spawnGroundLoot(
          zone,
          mon.x,
          mon.y,
          {
            item: instance,
            rarity: instance.rarity,
            label: instance.kind === 'equipment' ? `[${RARITY_TABLE[instance.rarity].label}] ${instance.name}` : instance.name
          },
          nowMs
        );
      }
    }

    // Elite Champion bonus gear (45% chance) + scroll chance
    if (mon.isElite && !mon.isBoss) {
      if (this.rng() < 0.45) {
        const bonusTpl =
          mon.level < FIRST_JOB_UNLOCK_LEVEL
            ? [
                'gnarled_oak_branch',
                'ironbark_stick',
                'sparkler_toy_wand',
                'moonbeam_toy_wand',
                'oak_slingshot',
                'catacomb_slingshot',
                'pot_lid_buckler',
                'iron_coif',
                'strider_boots',
                'signet_of_lutik'
              ][Math.floor(this.rng() * 10)]
            : this.pickTieredEndgameRelic(mon.level, killer.state.classId, 0.35);
        const minRar = zone.rift && zone.rift.tierConfig.tier >= 4 ? 'rare' : 'uncommon';
        const rar = rollRarity(this.rng, minRar, 0.45 + fortuneLuckBoost);
        const gear = createItemInstance(bonusTpl, { id: generateId(), rarity: rar, rng: this.rng });
        this.spawnGroundLoot(
          zone,
          mon.x + 0.3,
          mon.y,
          { item: gear, rarity: gear.rarity, label: `[${RARITY_TABLE[gear.rarity].label}] ${gear.name}` },
          nowMs
        );
      }
      if (this.rng() < 0.35) {
        const scrollTpl = SCROLL_TEMPLATE_IDS[Math.floor(this.rng() * SCROLL_TEMPLATE_IDS.length)] ?? 'scroll_60_atk';
        const scroll = createItemInstance(scrollTpl, { id: generateId(), rarity: 'rare', rng: this.rng });
        this.spawnGroundLoot(zone, mon.x - 0.3, mon.y, { item: scroll, rarity: scroll.rarity, label: scroll.name }, nowMs);
      }
    }

    // Gilded Treasure Goblin loot pinata burst!
    if (mon.isTreasureGoblin) {
      for (let i = 0; i < 2; i++) {
        const pile = Math.round((90 + this.rng() * 80) * riftGoldScale * fortuneGoldScale);
        const ox = i === 0 ? -0.55 : 0.55;
        this.spawnGroundLoot(zone, mon.x + ox, mon.y + 0.25, { gold: pile, rarity: 'rare', label: `${pile} Gold` }, nowMs);
      }
      const pinataPool = ['moonlit_claymore', 'archlich_scepter', 'eclipse_warbow', 'starlight_mantle', 'signet_of_lutik'];
      const chosen = pinataPool[Math.floor(this.rng() * pinataPool.length)];
      const rar = rollRarity(this.rng, 'epic', 0.9 + fortuneLuckBoost);
      const jackpot = createItemInstance(chosen, { id: generateId(), rarity: rar, rng: this.rng });
      this.spawnGroundLoot(
        zone,
        mon.x,
        mon.y - 0.4,
        { item: jackpot, rarity: jackpot.rarity, label: `[${RARITY_TABLE[jackpot.rarity].label}] ${jackpot.name}` },
        nowMs
      );
      this.broadcastZoneToast(zone.id, `${killer.state.name} cracked open the Gilded Treasure Goblin!`, 'success');
    }

    if (zone.pq && !zone.pq.completed && !zone.pq.failed) {
      if (zone.pq.isMultiZone && typeof zone.pqStageIdx === 'number' && zone.pq.stageRuntimes) {
        const sr = zone.pq.stageRuntimes[zone.pqStageIdx];
        const stage = zone.pq.def.stages[zone.pqStageIdx];
        if (sr && stage && !sr.cleared) {
          if (stage.kind === 'pass_collect') {
            const pass = createItemInstance('belfry_pass', { id: generateId(), quantity: 1 });
            this.spawnGroundLoot(
              zone,
              mon.x,
              mon.y,
              { item: pass, rarity: 'uncommon', label: 'Belfry Gear Pass' },
              nowMs
            );
            // Guarantee pass hunt never soft-locks if ground loot decays
            let alive = 0;
            for (const m of zone.monsters.values()) {
              if (m.hp > 0) alive += 1;
            }
            if (alive <= 1 && sr.progress < stage.goal) {
              const hpScale = getGroupHpMultiplier(zone.pq.participantCount);
              this.spawnMonsterInZone(zone, 'clockwork_rat', 7, 7, { hpScale });
              this.spawnMonsterInZone(zone, 'clockwork_rat', 16, 7, { hpScale });
            }
          } else if (stage.kind === 'defeat_miniboss' && mon.templateId === 'brass_automaton_captain') {
            sr.progress = 1;
            this.completeMultiZonePqStage(zone, zone.pqStageIdx, nowMs);
          } else if (stage.kind === 'lantern_hunt' && mon.templateId === 'shadow_lurker') {
            sr.shadowKills = Math.min(6, (sr.shadowKills ?? 0) + 1);
            const lit = sr.lanternsLit ?? 0;
            sr.progress = Math.min(stage.goal, lit + sr.shadowKills);
            sr.hint = `Lanterns: ${lit}/3 • Shadow Lurkers: ${sr.shadowKills}/6`;
            if (lit >= 3 && sr.shadowKills >= 6) {
              zone.map.isDarkChamber = false;
              this.completeMultiZonePqStage(zone, zone.pqStageIdx, nowMs);
            }
          } else if (stage.kind === 'miniboss_chimes' && mon.templateId === 'belfry_chronomancer') {
            sr.progress = 1;
            this.completeMultiZonePqStage(zone, zone.pqStageIdx, nowMs);
          } else if (stage.kind === 'defeat_boss' && mon.isBoss) {
            sr.progress = 1;
            sr.cleared = true;
            this.completeMultiZonePqStage(zone, zone.pqStageIdx, nowMs);
            this.completePq(zone, nowMs);
          }
        }
      } else {
        const stage = zone.pq.def.stages[zone.pq.stageIndex];
        if (stage.kind === 'kill_count') {
          zone.pq.progress += 1;
          if (zone.pq.progress >= stage.goal) {
            this.advancePqStage(zone, nowMs);
          }
        } else if (stage.kind === 'coupon_collect') {
          const coupon = createItemInstance('pq_coupon', { id: generateId(), quantity: 1 });
          this.spawnGroundLoot(
            zone,
            mon.x,
            mon.y,
            { item: coupon, rarity: 'uncommon', label: 'Vault PQ Coupon' },
            nowMs
          );
          this.ensureCouponCollectWave(zone, nowMs);
        } else if (stage.kind === 'defeat_boss' && mon.isBoss) {
          zone.pq.progress = 1;
          this.completePq(zone, nowMs);
        }
      }
    }

    if (zone.rift && !zone.rift.completed && !zone.rift.failed) {
      if (mon.isBoss) {
        zone.rift.bossDefeated = true;
        this.completeRift(zone, nowMs);
      } else if (!mon.isTreasureGoblin) {
        zone.rift.kills += 1;
      }
    }

    if (zone.trial && !zone.trial.failed) {
      zone.trial.totalKills += 1;
      this.checkTrialWaveCleared(zone, nowMs);
    }

    if (!mon.isTrainingDummy) {
      this.progressDailyBounty(killer, 'slay_monsters', 1, nowMs);
      if (
        zone.id === 'ironpeak_depths' ||
        zone.id === 'goblin_outpost' ||
        zone.id === 'sunken_catacombs' ||
        zone.id === 'ruins' ||
        zone.id === 'ashen_citadel' ||
        zone.id === 'sunscorched_dunes' ||
        zone.id === 'mirage_canyon' ||
        zone.id === 'frostpeak_summit' ||
        zone.id === 'glacier_ridge' ||
        zone.id === 'obsidian_caldera' ||
        zone.id === 'caldera_core'
      ) {
        this.progressDailyBounty(killer, 'slay_frontier', 1, nowMs);
      }
      if (mon.isBoss || mon.isWorldBoss) {
        this.progressDailyBounty(killer, 'boss_activity', 1, nowMs);
      }
    }

    if (mon.isWorldBoss) {
      this.handleWorldBossDefeat(killer, zone, mon, nowMs);
    } else if (mon.isBoss) {
      this.tryRollPetDrop(killer, zone, 'mini_rift_fiend', PET_DROP_CHANCES.boss, nowMs);
      this.tryRollMountDrop(killer, zone, 'frost_stag', MOUNT_DROP_CHANCES.boss, mon.name, nowMs);
    }

    this.processSlayerKill(killer, zone, mon, nowMs);
  }

  private processSlayerKill(killer: ServerPlayer, zone: ZoneRuntime, mon: ServerMonster, nowMs: number): void {
    const poolEntry = SLAYER_POOL_BY_MONSTER[mon.templateId];
    const onTask = isPlayerOnSlayerTaskFor(killer.state, mon.templateId);
    if (!onTask && !mon.isSuperior) return;

    if (!killer.state.skills.slayer) {
      killer.state.skills.slayer = { level: 1, xp: 0, xpToNext: 100 };
    }

    const baseSlayerXp = poolEntry?.xpPerKill ?? Math.max(20, Math.round((MONSTER_TEMPLATES[mon.templateId]?.xpReward ?? 25) * 0.9));
    const frostSlayerMult = hasDiaryPerk(killer.state, 'frostpeak_crit_mastery') ? 1.15 : 1;
    const slayerXp = this.scaleSkillXp(
      Math.max(1, Math.round((mon.isSuperior ? baseSlayerXp * 10 : baseSlayerXp) * frostSlayerMult)),
      killer.state
    );
    const slayerLeveled = grantSkillXp(killer.state.skills.slayer, slayerXp);
    killer.dirtySave = true;

    if (slayerLeveled) {
      this.emitEffect(zone.id, {
        kind: 'skillup',
        fromX: killer.state.x,
        fromY: killer.state.y,
        toX: killer.state.x,
        toY: killer.state.y,
        text: `SLAYER LV.${killer.state.skills.slayer.level}!`,
        color: '#f43f5e',
        timestamp: nowMs
      });
      killer.send({
        type: 'toast',
        text: `Slayer Level Up! You reached Slayer Lv.${killer.state.skills.slayer.level}!`,
        tone: 'success'
      });
    }

    // Superior Slayer Monster bonus rewards (10x Slayer XP above + 10 bonus points + Rare+ loot + Imbued Heart roll!)
    if (mon.isSuperior) {
      this.tryRollPetDrop(killer, zone, 'slayer_imp', PET_DROP_CHANCES.superior, nowMs);
      this.tryRollMountDrop(killer, zone, 'sand_strider', MOUNT_DROP_CHANCES.superior, mon.name, nowMs);
      killer.state.slayerPoints = (killer.state.slayerPoints ?? 0) + 10;
      const supPool = [
        'valen_greatsword',
        'frostweave_spire',
        'windrunner_longbow',
        'warden_plate',
        'crown_of_embers',
        'signet_of_lutik',
        'starlight_mantle',
        'starlight_pendant'
      ];
      const chosenTpl = supPool[Math.floor(this.rng() * supPool.length)];
      const gearRar = rollRarity(this.rng, 'rare', 0.85);
      const gear = createItemInstance(chosenTpl, { id: generateId(), rarity: gearRar, rng: this.rng });
      this.spawnGroundLoot(
        zone,
        mon.x + 0.25,
        mon.y,
        { item: gear, rarity: gear.rarity, label: `[${RARITY_TABLE[gear.rarity].label}] ${gear.name}` },
        nowMs
      );
      if (this.rng() < SUPERIOR_IMBUED_HEART_CHANCE) {
        const heart = createItemInstance('imbued_heart_charm', { id: generateId(), rarity: 'mythic', rng: this.rng });
        this.spawnGroundLoot(
          zone,
          mon.x - 0.25,
          mon.y,
          { item: heart, rarity: 'mythic', label: `[Mythic] ${heart.name}` },
          nowMs
        );
        this.broadcastZoneToast(
          zone.id,
          `★ ${killer.state.name} received a Mythic Imbued Heart Charm from ${mon.name}!`,
          'success'
        );
      }
      killer.send({
        type: 'toast',
        text: `Superior Foe vanquished! +${slayerXp} Slayer XP & +10 Bonus Slayer Points!`,
        tone: 'success'
      });
    }

    if (!onTask || !killer.state.slayerTask) return;

    const task = killer.state.slayerTask;
    task.killed = Math.min(task.required, task.killed + 1);

    // Chance to summon a glowing Superior Monster (Bigger & Badder unlock) on non-superior overworld kills
    if (
      !mon.isSuperior &&
      !mon.isBoss &&
      !zone.pq &&
      !zone.rift &&
      killer.state.slayerUnlocks?.includes('superior_foes') &&
      this.rng() < SUPERIOR_SPAWN_CHANCE
    ) {
      const supName = poolEntry?.superiorName ?? `Superior ${mon.name}`;
      const sup = this.spawnMonsterInZone(zone, mon.templateId, mon.x, mon.y, {
        isSuperior: true,
        customName: supName
      });
      if (sup) {
        sup.targetPlayerId = killer.state.id;
        this.emitEffect(zone.id, {
          kind: 'warning',
          fromX: mon.x,
          fromY: mon.y,
          toX: mon.x,
          toY: mon.y,
          text: '★ SUPERIOR FOE!',
          color: '#e879f9',
          timestamp: nowMs
        });
        this.broadcastZoneToast(
          zone.id,
          `★ A Superior Foe has appeared: ${supName}!`,
          'warning'
        );
      }
    }

    // Complete Slayer Task when target count reached
    if (task.killed >= task.required) {
      const nextStreak = (killer.state.slayerStreak ?? 0) + 1;
      killer.state.slayerStreak = nextStreak;
      killer.state.slayerCompletedTotal = (killer.state.slayerCompletedTotal ?? 0) + 1;
      const basePts = getSlayerTaskPointReward(nextStreak, Boolean(task.extended));
      const bossMult = task.isBossTask ? 2 : 1;
      const petSlayerMult = 1 + (getActivePetPerk(killer.state)?.slayerPointsBonusPct ?? 0);
      const pts = Math.max(1, Math.round(basePts * bossMult * petSlayerMult));
      killer.state.slayerPoints = (killer.state.slayerPoints ?? 0) + pts;
      killer.state.slayerTask = null;
      removeTrackedQuest(killer.state, SLAYER_TRACK_ID);
      this.awardGuildContribution(killer, task.isBossTask ? 45 : 25, nowMs);
      this.progressDailyBounty(killer, 'slayer_tasks', 1, nowMs);

      const milestoneNote =
        (task.isBossTask ? ' (2× Boss Contract!)' : '') +
        (nextStreak % 10 === 0
          ? ' (10-Task 5× Streak Bonus!)'
          : nextStreak % 5 === 0
            ? ' (5-Task 3× Streak Bonus!)'
            : '');
      this.emitEffect(zone.id, {
        kind: 'levelup',
        fromX: killer.state.x,
        fromY: killer.state.y,
        toX: killer.state.x,
        toY: killer.state.y,
        text: `SLAYER TASK DONE! +${pts} PTS`,
        color: '#f43f5e',
        timestamp: nowMs
      });
      killer.send({
        type: 'toast',
        text: `Slayer Task Complete! Streak #${nextStreak} • Earned +${pts} Slayer Points${milestoneNote}. Return to Vex for your next assignment!`,
        tone: 'success'
      });
    }
  }

  private getXpRecipients(killer: ServerPlayer, zoneId: string): ServerPlayer[] {
    if (!killer.state.partyId) return [killer];
    const party = this.parties.get(killer.state.partyId);
    if (!party) return [killer];
    const members: ServerPlayer[] = [];
    for (const m of party.members) {
      const p = this.players.get(m.id);
      if (p && p.state.zoneId === zoneId) {
        members.push(p);
      }
    }
    return members.length > 0 ? members : [killer];
  }

  private spawnGroundLoot(
    zone: ZoneRuntime,
    x: number,
    y: number,
    payload: { item?: ItemInstance; gold?: number; rarity: GroundLoot['rarity']; label: string; droppedById?: string },
    nowMs: number,
    ttlMs = LOOT_TTL_MS
  ): GroundLoot {
    const id = `loot_${generateId().slice(0, 8)}`;
    const entry: GroundLoot = {
      id,
      x,
      y,
      item: payload.item,
      gold: payload.gold,
      rarity: payload.rarity,
      label: payload.label,
      expiresAt: nowMs + ttlMs,
      ...(payload.droppedById ? { droppedById: payload.droppedById } : {})
    };
    zone.loot.set(id, entry);
    return entry;
  }

  private findDropGroundPosition(zone: ZoneRuntime, originX: number, originY: number): { x: number; y: number } {
    const offsets: Array<[number, number]> = [
      [0, 0],
      [0.34, 0.14],
      [-0.34, 0.14],
      [0, -0.32],
      [0.32, -0.24],
      [-0.32, -0.24],
      [0, 0.34],
      [0.44, 0],
      [-0.44, 0]
    ];
    for (const [ox, oy] of offsets) {
      const cx = Math.max(0.5, Math.min(zone.map.width - 1.5, originX + ox));
      const cy = Math.max(0.5, Math.min(zone.map.height - 1.5, originY + oy));
      let occupied = false;
      for (const existing of zone.loot.values()) {
        if (Math.hypot(existing.x - cx, existing.y - cy) < 0.25) {
          occupied = true;
          break;
        }
      }
      if (!occupied) {
        return { x: Number(cx.toFixed(2)), y: Number(cy.toFixed(2)) };
      }
    }
    return { x: originX, y: originY };
  }

  private notifyInventoryFull(
    sp: ServerPlayer,
    itemName: string | null,
    nowMs: number,
    isManual: boolean
  ): void {
    const cooldownMs = isManual ? MANUAL_INVENTORY_FULL_COOLDOWN_MS : AUTO_INVENTORY_FULL_COOLDOWN_MS;
    if (sp.lastInventoryFullNoticeAt > 0 && nowMs - sp.lastInventoryFullNoticeAt < cooldownMs) {
      return;
    }
    sp.lastInventoryFullNoticeAt = nowMs;

    const bagCount = `${sp.state.inventory.length}/${MAX_INVENTORY_SIZE}`;
    const text = itemName
      ? `Inventory full (${bagCount})! Couldn't pick up ${itemName} — drop, use, or bank items in your Bag.`
      : `Inventory full (${bagCount})! Drop, use, or bank items in your Bag first.`;

    sp.send({ type: 'toast', text, tone: 'warning' });
    sp.send({
      type: 'effects',
      events: [
        {
          id: generateId(),
          kind: 'warning',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: sp.state.x,
          toY: sp.state.y,
          text: 'INVENTORY FULL!',
          color: '#ffb74d',
          timestamp: nowMs
        }
      ]
    });
  }

  private isPqObjectiveLoot(zone: ZoneRuntime, loot: GroundLoot): boolean {
    if (!loot.item || !zone.pq) return false;
    if (loot.item.templateId === 'belfry_pass' && zone.pq.isMultiZone) return true;
    if (loot.item.templateId === 'pq_coupon') return true;
    return false;
  }

  private tryConsumePqObjectiveLoot(
    sp: ServerPlayer,
    zone: ZoneRuntime,
    loot: GroundLoot,
    nowMs = Date.now()
  ): boolean {
    if (!loot.item || !zone.pq) return false;

    if (loot.item.templateId === 'belfry_pass' && zone.pq.isMultiZone) {
      zone.loot.delete(loot.id);
      if (
        typeof zone.pqStageIdx === 'number' &&
        zone.pq.stageRuntimes &&
        !zone.pq.completed &&
        !zone.pq.failed
      ) {
        const sr = zone.pq.stageRuntimes[zone.pqStageIdx];
        const stage = zone.pq.def.stages[zone.pqStageIdx];
        if (sr && stage?.kind === 'pass_collect' && !sr.cleared) {
          sr.progress = Math.min(stage.goal, sr.progress + Math.max(1, loot.item.quantity));
          this.emitEffect(zone.id, {
            kind: 'loot',
            fromX: loot.x,
            fromY: loot.y,
            toX: sp.state.x,
            toY: sp.state.y,
            text: `GEAR PASS (${sr.progress}/${stage.goal})`,
            color: '#fbbf24',
            timestamp: nowMs
          });
          this.broadcastZoneToast(
            zone.id,
            `${sp.state.name} recovered a Belfry Gear Pass (${sr.progress}/${stage.goal})!`,
            'success'
          );
          if (sr.progress >= stage.goal) {
            this.completeMultiZonePqStage(zone, zone.pqStageIdx, nowMs);
          }
        }
      }
      return true;
    }

    if (loot.item.templateId === 'pq_coupon') {
      zone.loot.delete(loot.id);
      if (!zone.pq.completed && !zone.pq.failed) {
        const stage = zone.pq.def.stages[zone.pq.stageIndex];
        if (stage?.kind === 'coupon_collect') {
          zone.pq.progress = Math.min(stage.goal, zone.pq.progress + Math.max(1, loot.item.quantity));
          this.emitEffect(zone.id, {
            kind: 'loot',
            fromX: loot.x,
            fromY: loot.y,
            toX: sp.state.x,
            toY: sp.state.y,
            text: `COUPON (${zone.pq.progress}/${stage.goal})`,
            color: '#6ee787',
            timestamp: nowMs
          });
          this.broadcastZoneToast(
            zone.id,
            `${sp.state.name} collected a Vault PQ Coupon (${zone.pq.progress}/${stage.goal})!`,
            'success'
          );
          if (zone.pq.progress >= stage.goal) {
            this.advancePqStage(zone, nowMs);
          }
        }
      }
      return true;
    }

    return false;
  }

  private tryAutoPickupAdjacent(sp: ServerPlayer, zone: ZoneRuntime, nowMs = Date.now()): void {
    for (const loot of zone.loot.values()) {
      // Never auto-pickup items intentionally dropped on the ground by a player
      if (loot.droppedById) continue;
      if (chebyshevDistance(sp.state.x, sp.state.y, loot.x, loot.y) <= 1) {
        if (
          loot.item &&
          !this.isPqObjectiveLoot(zone, loot) &&
          !meetsLootRarityFilter(loot.item.rarity, sp.state.lootSettings?.minLootRarity)
        ) {
          continue;
        }
        this.collectLoot(sp, zone, loot, nowMs, false);
      }
    }
  }

  private handlePickupLoot(sp: ServerPlayer, lootId?: string, nowMs = Date.now()): void {
    const zone = this.getZoneForPlayer(sp);
    if (lootId) {
      const loot = zone.loot.get(lootId);
      if (!loot) return;
      this.clearTarget(sp);
      if (chebyshevDistance(sp.state.x, sp.state.y, loot.x, loot.y) <= 2) {
        this.collectLoot(sp, zone, loot, nowMs, true);
      } else if (loot.item && !this.isPqObjectiveLoot(zone, loot) && !canFitItemInInventory(sp.state, loot.item)) {
        // Immediate feedback when tapping a distant item while bag is already full
        this.notifyInventoryFull(sp, loot.item.name, nowMs, true);
      } else {
        sp.pendingInteraction = { kind: 'loot', id: lootId };
        sp.path = findPath(zone.map, sp.state.x, sp.state.y, loot.x, loot.y);
      }
      return;
    }

    const nearby = Array.from(zone.loot.values()).filter(
      (loot) => chebyshevDistance(sp.state.x, sp.state.y, loot.x, loot.y) <= 2
    );
    // Pass 1: collect world / monster drops first so dropping junk to make room never re-grabs your junk before monster loot
    let collectedWorldLoot = false;
    for (const loot of nearby) {
      if (loot.droppedById) continue;
      if (
        loot.item &&
        !this.isPqObjectiveLoot(zone, loot) &&
        !meetsLootRarityFilter(loot.item.rarity, sp.state.lootSettings?.minLootRarity)
      ) {
        continue;
      }
      const before = zone.loot.has(loot.id);
      this.collectLoot(sp, zone, loot, nowMs, true);
      if (before && !zone.loot.has(loot.id)) {
        collectedWorldLoot = true;
      }
    }
    if (collectedWorldLoot) return;

    // Pass 2: if no monster/world loot was grabbed, allow manual Grab Loot to pick up nearby player-dropped items (others' drops first)
    const droppedNearby = nearby
      .filter((loot) => Boolean(loot.droppedById))
      .sort((a, b) => Number(a.droppedById === sp.state.id) - Number(b.droppedById === sp.state.id));
    for (const loot of droppedNearby) {
      this.collectLoot(sp, zone, loot, nowMs, true);
    }
  }

  private collectLoot(
    sp: ServerPlayer,
    zone: ZoneRuntime,
    loot: GroundLoot,
    nowMs = Date.now(),
    isManual = true
  ): void {
    if (loot.gold) {
      sp.state.gold += loot.gold;
      zone.loot.delete(loot.id);
      sp.dirtySave = true;
      this.emitEffect(zone.id, {
        kind: 'gold_pickup',
        fromX: loot.x,
        fromY: loot.y,
        toX: sp.state.x,
        toY: sp.state.y,
        value: loot.gold,
        targetPlayerId: sp.state.id,
        text: `+${loot.gold}g`,
        color: '#ffd54f',
        timestamp: nowMs
      });
      return;
    }

    if (loot.item) {
      if (this.tryConsumePqObjectiveLoot(sp, zone, loot, nowMs)) {
        return;
      }

      const tpl = ITEM_TEMPLATES[loot.item.templateId];
      const pKind = getResourcePouchKindForTemplate(loot.item.templateId);
      if (pKind && loot.item.quantity > 1 && !tpl?.stackable) {
        const storedInPouch = addToResourcePouch(sp.state, loot.item.templateId, loot.item.quantity);
        const rem = loot.item.quantity - storedInPouch;
        let storedInBag = 0;
        while (storedInBag < rem && sp.state.inventory.length < MAX_INVENTORY_SIZE) {
          sp.state.inventory.push(createItemInstance(loot.item.templateId, { id: generateId(), quantity: 1, rng: this.rng }));
          storedInBag += 1;
        }
        const totalPicked = storedInPouch + storedInBag;
        if (totalPicked <= 0) {
          this.notifyInventoryFull(sp, loot.item.name, nowMs, isManual);
          return;
        }
        if (totalPicked >= loot.item.quantity) {
          zone.loot.delete(loot.id);
        } else {
          loot.item.quantity -= totalPicked;
          loot.label = loot.item.quantity > 1 ? `${loot.item.name} ×${loot.item.quantity}` : loot.item.name;
        }
        sp.dirtySave = true;
        this.emitEffect(zone.id, {
          kind: 'loot',
          fromX: loot.x,
          fromY: loot.y,
          toX: sp.state.x,
          toY: sp.state.y,
          text: totalPicked > 1 ? `${loot.item.name} ×${totalPicked}` : loot.item.name,
          color: RARITY_TABLE[loot.item.rarity].color,
          timestamp: nowMs
        });
        return;
      }

      const added = this.addItemToInventory(sp.state, loot.item, !loot.droppedById);
      if (!added) {
        this.notifyInventoryFull(sp, loot.item.name, nowMs, isManual);
        return;
      }
      zone.loot.delete(loot.id);
      sp.dirtySave = true;
      const color = RARITY_TABLE[loot.item.rarity].color;
      this.emitEffect(zone.id, {
        kind: 'loot',
        fromX: loot.x,
        fromY: loot.y,
        toX: sp.state.x,
        toY: sp.state.y,
        text: loot.item.quantity > 1 ? `${loot.item.name} ×${loot.item.quantity}` : loot.item.name,
        color,
        timestamp: nowMs
      });
      if (!loot.droppedById && (loot.item.rarity === 'rare' || loot.item.rarity === 'epic' || loot.item.rarity === 'mythic')) {
        sp.send({
          type: 'toast',
          text: `Looted ${RARITY_TABLE[loot.item.rarity].label} ${loot.item.name}!`,
          tone: 'success'
        });
      }
    }
  }

  private addQuestItem(player: PlayerState, entry: QuestPouchItem): boolean {
    if (!Array.isArray(player.questItems)) player.questItems = [];
    const qty = Math.max(1, Math.floor(entry.quantity || 1));
    const existing = player.questItems.find(
      (q) => q.id === entry.id || (entry.templateId && (q.templateId === entry.templateId || q.id === entry.templateId))
    );
    if (existing) {
      existing.quantity += qty;
      return true;
    }
    if (player.questItems.length >= MAX_QUEST_INVENTORY_SIZE) {
      return false;
    }
    player.questItems.push({ ...entry, quantity: qty });
    return true;
  }

  private removeQuestItem(player: PlayerState, idOrTemplateId: string, amount = 1): boolean {
    if (!Array.isArray(player.questItems)) return false;
    const item = player.questItems.find(
      (q) => (q.id === idOrTemplateId || q.templateId === idOrTemplateId) && q.quantity >= amount
    );
    if (!item) return false;
    item.quantity -= amount;
    if (item.quantity <= 0) {
      player.questItems = player.questItems.filter((q) => q !== item);
    }
    return true;
  }

  private isQuestInventoryItemId(player: PlayerState, itemId: string): boolean {
    return Boolean(player.questItems?.some((q) => q.id === itemId || q.templateId === itemId));
  }

  private addItemToInventory(player: PlayerState, item: ItemInstance, recordCollection = true): boolean {
    const tpl = ITEM_TEMPLATES[item.templateId];
    if (item.kind === 'quest' || tpl?.kind === 'quest') {
      return this.addQuestItem(player, {
        id: item.templateId || item.id,
        templateId: item.templateId,
        name: item.name,
        description: item.description,
        icon: item.icon,
        quantity: item.quantity
      });
    }
    if (tpl?.stackable) {
      const existing = player.inventory.find((i) => i.templateId === item.templateId);
      if (existing) {
        existing.quantity += item.quantity;
        if (recordCollection) recordCollectionLogItem(player, item.templateId, item.quantity);
        return true;
      }
    }
    if (player.inventory.length >= MAX_INVENTORY_SIZE) {
      return false;
    }
    player.inventory.push(item);
    if (recordCollection) recordCollectionLogItem(player, item.templateId, item.quantity);
    return true;
  }

  /**
   * Stores freshly gathered raw resources (fish, ore, logs) into the matching Skill Resource Pouch first,
   * then overflows cleanly 1-per-slot into the 32-slot Backpack (or stacked if the template is stackable).
   */
  private addRawGatheredItem(
    player: PlayerState,
    templateId: string,
    desiredQty: number
  ): {
    storedInPouch: number;
    storedInBag: number;
    totalStored: number;
    overflowQty: number;
    firstItem: ItemInstance | null;
    pouchName: string | null;
  } {
    const qty = Math.max(1, Math.floor(desiredQty));
    const tpl = ITEM_TEMPLATES[templateId];
    if (!tpl) {
      return { storedInPouch: 0, storedInBag: 0, totalStored: 0, overflowQty: qty, firstItem: null, pouchName: null };
    }

    const pouchKind = getResourcePouchKindForTemplate(templateId);
    const pouchName = pouchKind ? RESOURCE_POUCH_META[pouchKind].name : null;
    let storedInPouch = 0;
    let remaining = qty;
    if (pouchKind) {
      storedInPouch = addToResourcePouch(player, templateId, remaining);
      if (storedInPouch > 0) {
        recordCollectionLogItem(player, templateId, storedInPouch);
        remaining -= storedInPouch;
      }
    }

    let storedInBag = 0;
    let firstItem: ItemInstance | null = null;
    if (remaining > 0) {
      if (tpl.stackable) {
        const stack = createItemInstance(templateId, { id: generateId(), quantity: remaining, rng: this.rng });
        firstItem = stack;
        if (this.addItemToInventory(player, stack)) {
          storedInBag = remaining;
          remaining = 0;
        }
      } else {
        for (let i = 0; i < remaining; i++) {
          const single = createItemInstance(templateId, { id: generateId(), quantity: 1, rng: this.rng });
          if (!firstItem) firstItem = single;
          if (this.addItemToInventory(player, single)) {
            storedInBag += 1;
          } else {
            break;
          }
        }
        remaining -= storedInBag;
      }
    } else {
      firstItem = createItemInstance(templateId, { id: generateId(), quantity: 1, rng: this.rng });
    }

    return {
      storedInPouch,
      storedInBag,
      totalStored: storedInPouch + storedInBag,
      overflowQty: Math.max(0, remaining),
      firstItem,
      pouchName
    };
  }

  private consumeMaterial(player: PlayerState, templateId: string, amount: number): boolean {
    const totalOwned = getConsumableQuantity(player, templateId);
    if (totalOwned >= amount) {
      let remaining = amount;
      // Consume from Backpack first so on-site Cooking/Smithing frees physical bag slots immediately!
      const nextInv: ItemInstance[] = [];
      for (const item of player.inventory) {
        if (remaining > 0 && item.templateId === templateId) {
          if (item.quantity <= remaining) {
            remaining -= item.quantity;
            continue;
          }
          item.quantity -= remaining;
          remaining = 0;
        }
        nextInv.push(item);
      }
      player.inventory = nextInv;
      if (remaining > 0) {
        removeFromResourcePouch(player, templateId, remaining);
      }
      return true;
    }
    return this.removeQuestItem(player, templateId, amount);
  }

  private handleAllocateAp(sp: ServerPlayer, stat: CoreStatKey, rawAmount: number, nowMs: number): void {
    if (!CORE_STAT_KEYS.includes(stat)) return;
    const avail = Math.max(0, Math.floor(sp.state.unspentAp ?? 0));
    if (avail <= 0) {
      sp.send({ type: 'toast', text: 'No unspent Stat Points.', tone: 'warning' });
      return;
    }
    const spend = Math.max(1, Math.min(avail, Math.floor(Number(rawAmount) || 1)));
    const core = getPlayerCoreStats(sp.state);
    core[stat] += spend;
    sp.state.baseStats = core;
    sp.state.unspentAp = avail - spend;
    this.recomputeVitals(sp.state, nowMs);
    sp.dirtySave = true;
    const meta = CORE_STAT_META[stat];
    sp.send({
      type: 'toast',
      text: `+${spend} ${meta.label} (${core[stat]} total).`,
      tone: 'success'
    });
    this.dispatchQuestEvent(sp, this.getZoneForPlayer(sp), { kind: 'ap_spent' }, nowMs);
  }

  private handleAutoAllocateAp(sp: ServerPlayer, nowMs: number): void {
    let avail = Math.max(0, Math.floor(sp.state.unspentAp ?? 0));
    if (avail <= 0) {
      sp.send({ type: 'toast', text: 'No unspent Stat Points to assign.', tone: 'warning' });
      return;
    }
    const core = getPlayerCoreStats(sp.state);
    const weights = AUTO_AP_WEIGHTS[sp.state.classId] ?? AUTO_AP_WEIGHTS.knight;
    const expanded: CoreStatKey[] = [];
    for (const w of weights) {
      for (let i = 0; i < w.weight; i++) expanded.push(w.stat);
    }
    const spentBefore =
      Math.max(0, core.str - DEFAULT_CORE_STATS.str) +
      Math.max(0, core.dex - DEFAULT_CORE_STATS.dex) +
      Math.max(0, core.int - DEFAULT_CORE_STATS.int) +
      Math.max(0, core.vit - DEFAULT_CORE_STATS.vit);
    const added: Partial<Record<CoreStatKey, number>> = {};
    for (let i = 0; i < avail; i++) {
      const targetStat = expanded[(spentBefore + i) % expanded.length];
      core[targetStat] += 1;
      added[targetStat] = (added[targetStat] ?? 0) + 1;
    }
    sp.state.baseStats = core;
    sp.state.unspentAp = 0;
    this.recomputeVitals(sp.state, nowMs);
    sp.dirtySave = true;
    const summary = CORE_STAT_KEYS.filter((k) => (added[k] ?? 0) > 0)
      .map((k) => `+${added[k]} ${CORE_STAT_META[k].label}`)
      .join(', ');
    sp.send({ type: 'toast', text: `Auto-Assigned Stat Points: ${summary}!`, tone: 'success' });
    this.dispatchQuestEvent(sp, this.getZoneForPlayer(sp), { kind: 'ap_spent' }, nowMs);
  }

  private handleAllocateSp(sp: ServerPlayer, nodeId: string, nowMs: number, requestedAmount = 1): void {
    const firstCheck = canAllocateSkillNode(sp.state, nodeId);
    if (!firstCheck.ok) {
      sp.send({ type: 'toast', text: firstCheck.reason ?? 'Cannot allocate Ability Point.', tone: 'warning' });
      return;
    }
    const skillNode = SKILL_NODE_MAP[nodeId];
    const paragonNode = !skillNode ? PARAGON_NODE_MAP[nodeId] : undefined;
    const node = skillNode ?? paragonNode;
    if (!node) return;
    if (!sp.state.skillRanks) sp.state.skillRanks = {};

    const steps = Math.max(1, Math.min(10, Math.floor(Number.isFinite(requestedAmount) ? requestedAmount : 1)));
    let allocated = 0;
    let nextRank = getSkillRank(sp.state, nodeId);
    for (let i = 0; i < steps; i++) {
      if (i > 0 && !canAllocateSkillNode(sp.state, nodeId).ok) break;
      nextRank += 1;
      sp.state.skillRanks[nodeId] = nextRank;
      sp.state.unspentSp = Math.max(0, Math.floor(sp.state.unspentSp ?? 0) - 1);
      allocated += 1;
    }
    if (allocated <= 0) return;

    this.recomputeVitals(sp.state, nowMs);
    sp.dirtySave = true;
    const zone = this.getZoneForPlayer(sp);
    const isMutator = Boolean(skillNode && skillNode.kind === 'mutator');
    this.emitEffect(zone.id, {
      kind: 'skillup',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: sp.state.x,
      toY: sp.state.y,
      text: isMutator ? `RUNE: ${node.name.toUpperCase()}!` : `${node.name} Lv.${nextRank}`,
      color: paragonNode ? '#c084fc' : '#ffd54f',
      timestamp: nowMs
    });
    sp.send({
      type: 'toast',
      text: isMutator
        ? `Mutator Rune unlocked: ${node.name}!`
        : allocated > 1
          ? `${node.name} ranked up +${allocated} (${nextRank}/${node.maxRank}).`
          : `${node.name} ranked up (${nextRank}/${node.maxRank}).`,
      tone: 'success'
    });
    this.dispatchQuestEvent(sp, zone, { kind: 'sp_spent' }, nowMs);
  }

  private handleAdvanceFirstJob(sp: ServerPlayer, nowMs: number): void {
    const cls = CLASS_DEFS[sp.state.classId] ?? CLASS_DEFS.knight;
    const curTier = getPlayerJobTier(sp.state);
    if (curTier >= 1) {
      sp.send({
        type: 'toast',
        text: `Already advanced to 1st Job (${cls.name}).`,
        tone: 'info'
      });
      return;
    }
    if (sp.state.level < FIRST_JOB_UNLOCK_LEVEL) {
      sp.send({
        type: 'toast',
        text: `1st Job Advancement (${cls.name}) unlocks at Level ${FIRST_JOB_UNLOCK_LEVEL}.`,
        tone: 'warning'
      });
      return;
    }

    sp.state.jobTier = 1;
    sp.state.unspentSp = (sp.state.unspentSp ?? 0) + FIRST_JOB_BONUS_SP;
    const firstJobBasicId = getDefaultBasicAttackId(cls.id, 1, null);
    sp.state.basicAttackId = firstJobBasicId;
    const firstJobBasicName = BASIC_ATTACKS[firstJobBasicId]?.name ?? 'Main Attack';

    // Award real 1st Job starter weapon (and Oak Buckler for Knight) — promoting untempered Beginner toys
    // (sticks/toy wands/slingshots/lids) to real 1st Job gear while never downgrading stronger forged/tempered gear!
    const BEGINNER_TOY_WEAPON_IDS = new Set([
      'wooden_stick',
      'gnarled_oak_branch',
      'ironbark_stick',
      'toy_wand',
      'sparkler_toy_wand',
      'moonbeam_toy_wand',
      'slingshot',
      'oak_slingshot',
      'catacomb_slingshot'
    ]);
    const scoreOffense = (it: ItemInstance) => {
      const s = getEffectiveItemStats(it);
      return cls.id === 'wizard' ? (s.magic ?? 0) : (s.attack ?? 0);
    };
    const scoreDefense = (it: ItemInstance) => getEffectiveItemStats(it).defense ?? 0;
    const firstWeapon = createItemInstance(cls.starterWeaponId, { id: generateId(), rarity: 'common' });
    const heldWeapon = sp.state.equipment.weapon;
    const isHoldingBeginnerWep = Boolean(
      heldWeapon &&
        (heldWeapon.templateId === cls.beginnerWeaponId || ITEM_TEMPLATES[heldWeapon.templateId]?.isBeginnerWeapon)
    );
    const isUntemperedToyWep = Boolean(
      heldWeapon && BEGINNER_TOY_WEAPON_IDS.has(heldWeapon.templateId) && (heldWeapon.upgradeLevel ?? 0) === 0
    );
    const firstWeaponIsUpgrade = !heldWeapon || scoreOffense(firstWeapon) >= scoreOffense(heldWeapon);
    if (!heldWeapon || isUntemperedToyWep || (isHoldingBeginnerWep && firstWeaponIsUpgrade)) {
      if (heldWeapon && sp.state.inventory.length < MAX_INVENTORY_SIZE) {
        sp.state.inventory.push(heldWeapon);
      }
      sp.state.equipment.weapon = firstWeapon;
    } else if (sp.state.inventory.length < MAX_INVENTORY_SIZE) {
      sp.state.inventory.push(firstWeapon);
    }

    if (cls.starterOffhandId) {
      const firstOffhand = createItemInstance(cls.starterOffhandId, { id: generateId(), rarity: 'common' });
      const heldOffhand = sp.state.equipment.offhand;
      const isUntemperedToyLid = Boolean(
        heldOffhand && heldOffhand.templateId === 'pot_lid_buckler' && (heldOffhand.upgradeLevel ?? 0) === 0
      );
      const firstOffhandIsUpgrade = !heldOffhand || scoreDefense(firstOffhand) >= scoreDefense(heldOffhand);
      if (!heldOffhand || isUntemperedToyLid || (heldOffhand.templateId === 'pot_lid_buckler' && firstOffhandIsUpgrade)) {
        if (heldOffhand && sp.state.inventory.length < MAX_INVENTORY_SIZE) {
          sp.state.inventory.push(heldOffhand);
        }
        sp.state.equipment.offhand = firstOffhand;
      } else if (sp.state.inventory.length < MAX_INVENTORY_SIZE) {
        sp.state.inventory.push(firstOffhand);
      }
    }

    // Equip starter Bronze Arrows for newly advanced Bowmen, or grant starter Spell Runes for Wizards!
    if (cls.id === 'ranger') {
      const starterArrows = createItemInstance('bronze_arrow', { id: generateId(), quantity: 150 });
      if (!sp.state.equipment.ammo) {
        sp.state.equipment.ammo = starterArrows;
      } else if (sp.state.equipment.ammo.templateId === 'bronze_arrow') {
        sp.state.equipment.ammo.quantity += 150;
      } else {
        this.addItemToInventory(sp.state, starterArrows);
      }
    } else if (cls.id === 'wizard') {
      this.addItemToInventory(sp.state, createItemInstance('spark_rune', { id: generateId(), quantity: 150 }));
      this.addItemToInventory(sp.state, createItemInstance('frost_rune', { id: generateId(), quantity: 80 }));
    }

    // Upgrade Bar 1 to the newly unlocked 1st Job core abilities (placing class dodge in bottom-right Slot 4)
    // and tuck extra Lv.10 1st Job / non-duplicate Starter abilities onto Bar 2
    const bars = normalizeActionBars(sp.state);
    const prevBar1 = [...(bars[0] ?? Array(ACTION_BAR_SLOTS).fill(''))];
    const [defaultRight0] = getDefaultMovementSlots(cls.id, sp.state.level, sp.state.subClass, 1);
    const leftSlots = [0, 1, 2].map((i) => {
      const id = cls.starterSpells[i] ?? '';
      if (!id || id === defaultRight0) return '';
      const spell = SPELLS[id];
      return spell && isSpellUnlockedForPlayer(sp.state, spell) ? id : '';
    });
    bars[0] = [leftSlots[0], leftSlots[1], leftSlots[2], defaultRight0, ''];

    const extraFirstJob = getFirstJobSpellsForClass(cls.id)
      .filter((s) => isSpellUnlockedForPlayer(sp.state, s) && !bars[0].includes(s.id))
      .map((s) => s.id);
    const bar2Candidates = [
      ...extraFirstJob,
      ...prevBar1.filter((e) => Boolean(e) && !bars[0].includes(e) && !extraFirstJob.includes(e))
    ];
    if (bars.length < 2) {
      bars.push(Array(ACTION_BAR_SLOTS).fill(''));
    }
    bars[1] = Array.from({ length: ACTION_BAR_SLOTS }, (_, i) => bar2Candidates[i] ?? '');
    sp.state.actionBars = bars;
    sp.state.activeActionBar = 0;
    syncEquippedFromActiveBar(sp.state);

    this.recomputeVitals(sp.state, nowMs);
    sp.state.hp = sp.state.maxHp;
    sp.state.mp = sp.state.maxMp;
    sp.dirtySave = true;

    const zone = this.getZoneForPlayer(sp);
    this.emitEffect(zone.id, {
      kind: 'levelup',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: sp.state.x,
      toY: sp.state.y,
      text: `1ST JOB: ${cls.name.toUpperCase()}!`,
      color: cls.accentColor,
      timestamp: nowMs
    });
    sp.send({
      type: 'toast',
      text: `1st Job Advanced to ${cls.name}! Received ${firstWeapon.name}, ${firstJobBasicName} Main Attack, +${FIRST_JOB_BONUS_SP} Ability Points & 1st Job abilities!`,
      tone: 'success'
    });
    this.broadcastChat({
      id: generateId(),
      channel: 'system',
      sender: 'Realm',
      text: `${sp.state.name} graduated from Beginner to 1st Job: ${cls.name}!`,
      timestamp: nowMs
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleChooseSubClass(sp: ServerPlayer, subClass: SubClassId, nowMs: number): void {
    const def = SUBCLASS_DEFS[subClass];
    if (!def) return;
    if (def.classId !== sp.state.classId) {
      sp.send({
        type: 'toast',
        text: `${def.name} is a ${CLASS_DEFS[def.classId].name} specialization.`,
        tone: 'warning'
      });
      return;
    }
    if (getPlayerJobTier(sp.state) < 1) {
      sp.send({
        type: 'toast',
        text: `Advance to 1st Job (${CLASS_DEFS[sp.state.classId].name}) at Level ${FIRST_JOB_UNLOCK_LEVEL} first!`,
        tone: 'warning'
      });
      return;
    }
    if (sp.state.level < SUBCLASS_UNLOCK_LEVEL) {
      sp.send({
        type: 'toast',
        text: `2nd Job Advancement unlocks at Level ${SUBCLASS_UNLOCK_LEVEL}.`,
        tone: 'warning'
      });
      return;
    }
    if (sp.state.subClass) {
      sp.send({
        type: 'toast',
        text: `Already advanced as ${SUBCLASS_DEFS[sp.state.subClass].name}.`,
        tone: 'info'
      });
      return;
    }

    sp.state.jobTier = 2;
    sp.state.subClass = def.id;
    sp.state.unspentSp = (sp.state.unspentSp ?? 0) + SECOND_JOB_BONUS_SP;
    const secondJobBasicId = getDefaultBasicAttackId(sp.state.classId, 2, def.id);
    sp.state.basicAttackId = secondJobBasicId;

    // Auto-bind newly unlocked 2nd Job specialization spells into open Action Bar slots!
    const jobSpells = getSubClassSpells(def.id);
    const bars = normalizeActionBars(sp.state);
    for (const js of jobSpells) {
      if (isSpellBoundOnAnyBar(sp.state, js.id)) continue;
      let placed = false;
      // Prefer Bar 2 first (index 1), then any other existing bar
      const barOrder = bars.length > 1 ? [1, 0, ...bars.map((_, idx) => idx).filter((i) => i > 1)] : [0];
      for (const bi of barOrder) {
        const emptySlot = bars[bi].findIndex((entry) => !entry);
        if (emptySlot !== -1) {
          bars[bi][emptySlot] = js.id;
          placed = true;
          break;
        }
      }
      if (!placed && bars.length < MAX_ACTION_BARS) {
        bars.push([js.id, '', '', '', '']);
      }
    }
    sp.state.actionBars = bars;
    syncEquippedFromActiveBar(sp.state);

    this.recomputeVitals(sp.state, nowMs);
    sp.state.hp = sp.state.maxHp;
    sp.state.mp = sp.state.maxMp;
    sp.dirtySave = true;
    const zone = this.getZoneForPlayer(sp);
    this.emitEffect(zone.id, {
      kind: 'levelup',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: sp.state.x,
      toY: sp.state.y,
      text: `2ND JOB: ${def.name.toUpperCase()}!`,
      color: def.color,
      timestamp: nowMs
    });
    const unlockedNames = jobSpells.map((s) => s.name).join(' & ');
    sp.send({
      type: 'toast',
      text: `Job Advanced to ${def.name} (${def.title})! +2 Bonus Ability Points & unlocked ${unlockedNames}!`,
      tone: 'success'
    });
    this.broadcastChat({
      id: generateId(),
      channel: 'system',
      sender: 'Realm',
      text: `${sp.state.name} has advanced to 2nd Job: ${def.name} (${def.title})!`,
      timestamp: nowMs
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleRespecSubClass(sp: ServerPlayer, subClass: SubClassId, nowMs: number): void {
    const def = SUBCLASS_DEFS[subClass];
    if (!def) return;
    if (def.classId !== sp.state.classId) {
      sp.send({
        type: 'toast',
        text: `${def.name} is a ${CLASS_DEFS[def.classId].name} specialization.`,
        tone: 'warning'
      });
      return;
    }
    if (getPlayerJobTier(sp.state) < 2 || !sp.state.subClass) {
      sp.send({
        type: 'toast',
        text: `Reach Level ${SUBCLASS_UNLOCK_LEVEL} and advance to a 2nd Job first before respecializing.`,
        tone: 'warning'
      });
      return;
    }
    const prevSubClass = sp.state.subClass;
    if (prevSubClass === def.id) {
      sp.send({ type: 'toast', text: `You are already a ${def.name}.`, tone: 'info' });
      return;
    }

    const tomeItem = sp.state.inventory.find((i) => i.templateId === 'subclass_respec_scroll');
    let paidLabel = '';
    if (tomeItem) {
      tomeItem.quantity -= 1;
      if (tomeItem.quantity <= 0) {
        sp.state.inventory = sp.state.inventory.filter((i) => i.id !== tomeItem.id);
      }
      paidLabel = 'Tome of Reawakening';
    } else {
      if (sp.state.gold < SUBCLASS_RESPEC_GOLD_COST) {
        sp.send({
          type: 'toast',
          text: `Need a Tome of Reawakening or ${SUBCLASS_RESPEC_GOLD_COST.toLocaleString()}g to switch 2nd Job.`,
          tone: 'warning'
        });
        return;
      }
      sp.state.gold -= SUBCLASS_RESPEC_GOLD_COST;
      paidLabel = `${SUBCLASS_RESPEC_GOLD_COST.toLocaleString()}g`;
    }

    // Refund ability points invested exclusively in the previous 2nd Job's nodes
    let refundedSp = 0;
    const ranks = sp.state.skillRanks ?? {};
    for (const node of Object.values(SKILL_NODE_MAP)) {
      if (SKILL_BRANCH_MAP[node.branchId]?.requiredSubClass === prevSubClass) {
        const pts = ranks[node.id] ?? 0;
        if (pts > 0) {
          refundedSp += pts;
          delete ranks[node.id];
        }
      }
    }
    sp.state.skillRanks = ranks;
    sp.state.unspentSp = (sp.state.unspentSp ?? 0) + refundedSp;

    // Swap out old subclass spells on action bars for the new subclass's spells
    const oldSpellIds = new Set(getSubClassSpells(prevSubClass).map((s) => s.id));
    const newSpells = getSubClassSpells(def.id);
    const bars = normalizeActionBars(sp.state);
    let newSpellCursor = 0;
    for (const bar of bars) {
      for (let idx = 0; idx < bar.length; idx++) {
        if (oldSpellIds.has(bar[idx])) {
          bar[idx] = newSpells[newSpellCursor]?.id ?? '';
          newSpellCursor += 1;
        }
      }
    }
    for (; newSpellCursor < newSpells.length; newSpellCursor++) {
      const nextSpell = newSpells[newSpellCursor];
      if (!nextSpell || bars.some((b) => b.includes(nextSpell.id))) continue;
      for (const bar of bars) {
        const emptyIdx = bar.findIndex((entry) => !entry);
        if (emptyIdx !== -1) {
          bar[emptyIdx] = nextSpell.id;
          break;
        }
      }
    }
    sp.state.actionBars = bars;

    // Update main attack if the hero had the previous 2nd-job main attack equipped
    const prevDefaultBasic = getDefaultBasicAttackId(sp.state.classId, 2, prevSubClass);
    if (!sp.state.basicAttackId || sp.state.basicAttackId === prevDefaultBasic) {
      sp.state.basicAttackId = getDefaultBasicAttackId(sp.state.classId, 2, def.id);
    }

    sp.state.subClass = def.id;
    syncEquippedFromActiveBar(sp.state);
    this.recomputeVitals(sp.state, nowMs);
    sp.state.hp = sp.state.maxHp;
    sp.state.mp = sp.state.maxMp;
    sp.dirtySave = true;

    const zone = this.getZoneForPlayer(sp);
    this.emitEffect(zone.id, {
      kind: 'levelup',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: sp.state.x,
      toY: sp.state.y,
      text: `RESPEC: ${def.name.toUpperCase()}!`,
      color: def.color,
      timestamp: nowMs
    });
    sp.send({
      type: 'toast',
      text: `Reawakened as ${def.name} (${paidLabel})!${refundedSp > 0 ? ` Refunded ${refundedSp} Ability Point${refundedSp === 1 ? '' : 's'}.` : ''}`,
      tone: 'success'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleUseItem(sp: ServerPlayer, itemId: string, nowMs: number): void {
    const activeDuel = this.activeDuels.get(sp.state.id);
    if (activeDuel?.rules?.noPotions) {
      sp.send({ type: 'toast', text: 'Consumables are disabled by this duel\'s No Potions rule!', tone: 'warning' });
      return;
    }
    const item = sp.state.inventory.find((i) => i.id === itemId || i.templateId === itemId);
    if (!item || item.kind !== 'consumable') return;
    const tpl = ITEM_TEMPLATES[item.templateId];
    if (!tpl) return;

    const zone = this.getZoneForPlayer(sp);

    if (tpl.id === 'subclass_respec_scroll') {
      const mentor = JOB_INSTRUCTOR_NPC_NAMES[sp.state.classId];
      const hall = JOB_INSTRUCTOR_HALL_NAMES[sp.state.classId];
      sp.send({
        type: 'toast',
        text: `Bring your Tome of Reawakening to ${mentor} in the ${hall} to switch your 2nd Job specialization!`,
        tone: 'info'
      });
      return;
    }

    if (tpl.id === 'town_return_scroll') {
      if (isTutorialZoneId(zone.id)) {
        sp.send({
          type: 'toast',
          text: 'Save your Town Return Scroll for the mainland! Complete Starfall Harbor Trial to sail for Valenhold.',
          tone: 'info'
        });
        return;
      }
      if (zone.pq || zone.rift || zone.trial) {
        sp.send({ type: 'toast', text: 'Use "Leave" to exit your instanced dungeon or Trial Arena first.', tone: 'warning' });
        return;
      }
      const town = OVERWORLD_BLUEPRINTS.valenhold.map;
      item.quantity -= 1;
      if (item.quantity <= 0) {
        sp.state.inventory = sp.state.inventory.filter((i) => i.id !== item.id);
      }
      const fromX = sp.state.x;
      const fromY = sp.state.y;
      this.teleportPlayer(sp, 'valenhold', town.spawnX, town.spawnY, nowMs);
      this.emitEffect('valenhold', {
        kind: 'blink',
        fromX,
        fromY,
        toX: town.spawnX,
        toY: town.spawnY,
        text: 'TOWN RETURN!',
        color: '#38bdf8',
        timestamp: nowMs
      });
      sp.send({ type: 'toast', text: 'Used Town Return Scroll — warped safely to Valenhold Haven!', tone: 'success' });
      return;
    }

    if (tpl.id === 'ap_reset_scroll') {
      const refunded = getTotalEarnedAp(sp.state.level);
      sp.state.baseStats = { ...DEFAULT_CORE_STATS };
      sp.state.unspentAp = refunded;
      // Unequip any high-tier gear whose reqStats are no longer satisfied if bag has room
      for (const [slotKey, eq] of Object.entries(sp.state.equipment) as Array<[EquipSlot, ItemInstance | undefined]>) {
        if (!eq) continue;
        const reqCheck = checkItemStatRequirements(sp.state, {
          reqStats: eq.reqStats ?? ITEM_TEMPLATES[eq.templateId]?.reqStats
        });
        if (!reqCheck.ok && sp.state.inventory.length < MAX_INVENTORY_SIZE) {
          delete sp.state.equipment[slotKey];
          sp.state.inventory.push(eq);
        }
      }
      this.recomputeVitals(sp.state, nowMs);
      item.quantity -= 1;
      if (item.quantity <= 0) {
        sp.state.inventory = sp.state.inventory.filter((i) => i.id !== item.id);
      }
      sp.dirtySave = true;
      this.emitEffect(zone.id, {
        kind: 'skillup',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        text: 'STATS RESET!',
        color: '#63b8ff',
        timestamp: nowMs
      });
      sp.send({ type: 'toast', text: `Stats Reset! ${refunded} Stat Points refunded.`, tone: 'success' });
      return;
    }

    if (tpl.id === 'sp_reset_scroll') {
      const refunded = getTotalEarnedSp(sp.state.level, getPlayerJobTier(sp.state));
      sp.state.skillRanks = {};
      sp.state.unspentSp = refunded;
      this.recomputeVitals(sp.state, nowMs);
      item.quantity -= 1;
      if (item.quantity <= 0) {
        sp.state.inventory = sp.state.inventory.filter((i) => i.id !== item.id);
      }
      sp.dirtySave = true;
      this.emitEffect(zone.id, {
        kind: 'skillup',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        text: 'ABILITIES RESET!',
        color: '#c084fc',
        timestamp: nowMs
      });
      sp.send({ type: 'toast', text: `Ability Tree Reset! ${refunded} Ability Points refunded.`, tone: 'success' });
      return;
    }

    const isRecoveryConsumable = Boolean(tpl.healHp || tpl.healMp || tpl.cleanseDebuffs);
    if (isRecoveryConsumable) {
      const lastUse = sp.lastConsumableUseAt ?? 0;
      if (lastUse > 0 && nowMs - lastUse < CONSUMABLE_RECOVERY_COOLDOWN_MS) {
        const remainSec = Math.max(0.1, (CONSUMABLE_RECOVERY_COOLDOWN_MS - (nowMs - lastUse)) / 1000).toFixed(1);
        sp.send({
          type: 'toast',
          text: `Consumable recharging (${remainSec}s).`,
          tone: 'info'
        });
        return;
      }
      sp.lastConsumableUseAt = nowMs;
    }

    if (tpl.cleanseDebuffs) {
      sp.state.buffs = sp.state.buffs.filter((b) => b.kind !== 'debuff' && b.id !== 'buff_purity_ward' && b.expiresAt > nowMs);
      sp.state.buffs.push({
        id: 'buff_purity_ward',
        name: 'Purity Ward',
        kind: 'buff',
        expiresAt: nowMs + 3000,
        icon: tpl.id,
        iconKey: 'shield',
        description: 'Immune to Poison, Burn, and Chill for 3s.',
        sourceName: tpl.name
      });
      this.emitEffect(zone.id, {
        kind: 'heal',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        text: 'CLEANSED!',
        color: '#67e8f9',
        timestamp: nowMs
      });
    }

    const useMilestones = computePlayerStats(sp.state, nowMs).skillMilestones;
    if (tpl.healHp) {
      const isCookedFood = tpl.icon !== 'potion_hp' && !tpl.id.includes('potion');
      const cookMult = isCookedFood ? 1 + useMilestones.foodHealBonusPct : 1;
      const amount = Math.round((tpl.healHp + sp.state.level * 8) * cookMult);
      sp.state.hp = Math.min(sp.state.maxHp, sp.state.hp + amount);
      this.emitEffect(zone.id, {
        kind: 'heal',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        value: amount,
        text: `+${amount} HP`,
        color: '#6ee787',
        timestamp: nowMs
      });
    }
    if (tpl.healMp) {
      const mpMult = 1 + useMilestones.elixirDurationBonusPct;
      const amount = Math.round((tpl.healMp + sp.state.level * 6) * mpMult);
      sp.state.mp = Math.min(sp.state.maxMp, sp.state.mp + amount);
      this.emitEffect(zone.id, {
        kind: 'heal',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        value: amount,
        text: `+${amount} MP`,
        color: '#63b3ed',
        timestamp: nowMs
      });
    }
    if (tpl.clearTeleportCooldowns) {
      sp.state.homeTeleportReadyAt = 0;
      sp.state.fastTravelReadyAt = 0;
      this.emitEffect(zone.id, {
        kind: 'blink',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        text: 'WAYSTONE READY!',
        color: '#7dd3fc',
        timestamp: nowMs
      });
      sp.send({
        type: 'toast',
        text: `${tpl.name}: Home Teleport & Waystone Fast Travel cooldowns reset!`,
        tone: 'success'
      });
    }
    if (tpl.foodBuff) {
      const fb = tpl.foodBuff;
      sp.state.buffs = sp.state.buffs.filter((b) => b.id !== fb.id && b.expiresAt > nowMs);
      const sourcePrefix = tpl.icon === 'elixir' ? 'Elixir' : tpl.icon === 'rune' ? 'Rune' : 'Well-Fed';
      const baseDurationMs =
        sourcePrefix === 'Well-Fed' || sourcePrefix === 'Elixir'
          ? Math.max(fb.durationMs, 600_000)
          : fb.durationMs;
      const effectiveDurationMs =
        sourcePrefix === 'Elixir'
          ? Math.round(baseDurationMs * (1 + useMilestones.elixirDurationBonusPct))
          : baseDurationMs;
      sp.state.buffs.push({
        id: fb.id,
        name: fb.name,
        kind: 'buff',
        expiresAt: nowMs + effectiveDurationMs,
        attackBonus: fb.attackBonus,
        magicBonus: fb.magicBonus,
        defenseBonus: fb.defenseBonus,
        critBonus: fb.critBonus,
        moveSpeedBonus: fb.moveSpeedBonus,
        hpRegenPerTick: fb.hpRegenPerTick,
        mpRegenPerTick: fb.mpRegenPerTick,
        xpBonusPct: fb.xpBonusPct,
        gatherSpeedBonus: fb.gatherSpeedBonus,
        doubleHarvestChance: fb.doubleHarvestChance,
        icon: tpl.id,
        description: tpl.description,
        sourceName: `${sourcePrefix} (10m) • ${tpl.name}`
      });
      if (fb.shieldHp && fb.shieldHp > 0) {
        sp.state.shieldHp = Math.max(sp.state.shieldHp, Math.round(fb.shieldHp + sp.state.level * 10));
      }
      this.recomputeVitals(sp.state, nowMs);
      this.emitEffect(zone.id, {
        kind: 'skillup',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        text: `${fb.name.toUpperCase()}!`,
        color: tpl.icon === 'rune' ? '#a78bfa' : tpl.icon === 'elixir' ? '#6ee787' : '#ffd54f',
        timestamp: nowMs
      });
      sp.send({ type: 'toast', text: `${tpl.name}: ${fb.name} active for ${Math.round(fb.durationMs / 1000)}s!`, tone: 'success' });
    }

    item.quantity -= 1;
    if (item.quantity <= 0) {
      sp.state.inventory = sp.state.inventory.filter((i) => i.id !== item.id);
    }
    sp.dirtySave = true;
    this.dispatchQuestEvent(sp, zone, { kind: 'item_used', itemTemplateId: item.templateId }, nowMs);
  }

  private handleEquipItem(sp: ServerPlayer, itemId: string, nowMs: number): void {
    const idx = sp.state.inventory.findIndex((i) => i.id === itemId);
    if (idx === -1) return;
    const item = sp.state.inventory[idx];
    const tpl = ITEM_TEMPLATES[item.templateId];
    const slot = item.slot ?? tpl?.slot;
    if ((item.kind !== 'equipment' && item.kind !== 'tool') || !slot) return;
    item.slot = slot;

    const equipCheck = checkItemEquipRequirements(sp.state, item);
    if (!equipCheck.ok) {
      sp.send({
        type: 'toast',
        text: `Cannot equip ${item.name}: ${equipCheck.reasons.join(' ')}`,
        tone: 'warning'
      });
      return;
    }

    const previous = sp.state.equipment[slot];
    sp.state.inventory.splice(idx, 1);
    if (slot === 'ammo' && previous && previous.templateId === item.templateId && tpl?.stackable) {
      previous.quantity += item.quantity;
    } else {
      if (previous) {
        if (slot === 'ammo' && ITEM_TEMPLATES[previous.templateId]?.stackable) {
          this.addItemToInventory(sp.state, previous);
        } else {
          sp.state.inventory.push(previous);
        }
      }
      sp.state.equipment[slot] = item;
    }
    if (slot === 'weapon') {
      this.cancelActiveSkilling(sp);
    }
    this.recomputeVitals(sp.state, nowMs);
    sp.dirtySave = true;
    sp.send({
      type: 'toast',
      text: `Equipped ${item.name}${item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}.`,
      tone: 'info'
    });
    this.dispatchQuestEvent(sp, this.getZoneForPlayer(sp), { kind: 'item_equipped', itemTemplateId: item.templateId }, nowMs);
  }

  private handleUnequipSlot(sp: ServerPlayer, slot: EquipSlot, nowMs: number): void {
    const equipped = sp.state.equipment[slot];
    if (!equipped) return;
    if (sp.state.inventory.length >= MAX_INVENTORY_SIZE) {
      this.notifyInventoryFull(sp, null, nowMs, true);
      return;
    }
    delete sp.state.equipment[slot];
    sp.state.inventory.push(equipped);
    if (slot === 'weapon') {
      this.cancelActiveSkilling(sp);
    }
    this.recomputeVitals(sp.state, nowMs);
    sp.dirtySave = true;
  }

  private recordBuybackItem(sp: ServerPlayer, item: ItemInstance, soldPrice: number, nowMs: number): void {
    if (!sp.state.buybackItems) sp.state.buybackItems = [];
    const copy = structuredClone(item);
    copy.id = generateId();
    sp.state.buybackItems.unshift({
      item: copy,
      soldPrice: Math.max(1, soldPrice),
      soldAt: nowMs
    });
    if (sp.state.buybackItems.length > MAX_SHOP_BUYBACK_ITEMS) {
      sp.state.buybackItems.length = MAX_SHOP_BUYBACK_ITEMS;
    }
  }

  private requireNearShopNpc(sp: ServerPlayer, maxDist = 4.5): boolean {
    if (sp.state.zoneId === 'valenhold_shop') return true;
    const zone = this.getZoneForPlayer(sp);
    const near = zone.map.npcs.some(
      (n) =>
        (n.role === 'merchant' || n.role === 'skilling_vendor' || n.role === 'miner') &&
        chebyshevDistance(sp.state.x, sp.state.y, n.x, n.y) <= maxDist
    );
    if (!near) {
      sp.send({
        type: 'toast',
        text: "Visit a town shop (like Bram's Provisioner Store) or the Grand Exchange to sell items.",
        tone: 'warning'
      });
      return false;
    }
    return true;
  }

  private handleSellItem(
    sp: ServerPlayer,
    itemId: string,
    nowMs = Date.now(),
    rawQuantity?: number
  ): void {
    if (!this.requireNearShopNpc(sp)) return;
    if (this.isQuestInventoryItemId(sp.state, itemId)) {
      sp.send({
        type: 'toast',
        text: 'Quest items are stored in your Quest Items inventory and cannot be sold.',
        tone: 'warning'
      });
      return;
    }
    const idx = sp.state.inventory.findIndex((i) => i.id === itemId);
    if (idx === -1) return;
    const item = sp.state.inventory[idx];
    if (item.kind === 'quest') {
      sp.send({
        type: 'toast',
        text: `${item.name} is a quest item and cannot be sold.`,
        tone: 'warning'
      });
      return;
    }
    if (item.locked) {
      sp.send({
        type: 'toast',
        text: `${item.name} is locked! Unlock it first before selling.`,
        tone: 'warning'
      });
      return;
    }
    const reqQty =
      typeof rawQuantity === 'number' && Number.isFinite(rawQuantity) ? Math.floor(rawQuantity) : 1;
    const sellQty = Math.max(1, Math.min(item.quantity, reqQty));
    const baseVal = Math.max(1, item.sellValue + item.upgradeLevel * 15);
    const diaryMult = hasDiaryPerk(sp.state, 'valenhold_sell_bonus') ? 1.15 : 1;
    const unitValue = Math.max(1, Math.round(baseVal * diaryMult));
    const totalValue = unitValue * sellQty;
    const soldCopy: ItemInstance = { ...structuredClone(item), quantity: sellQty };
    if (item.quantity > sellQty) {
      item.quantity -= sellQty;
    } else {
      sp.state.inventory.splice(idx, 1);
    }
    this.recordBuybackItem(sp, soldCopy, totalValue, nowMs);
    sp.state.gold += totalValue;
    sp.dirtySave = true;
    const qtyLabel = sellQty > 1 ? ` ×${sellQty}` : '';
    sp.send({
      type: 'toast',
      text: `Sold ${item.name}${qtyLabel} for ${totalValue}g${diaryMult > 1 ? ' (+15% Diary Bonus)' : ''}.`,
      tone: 'info'
    });
    const sellZone = this.getZoneForPlayer(sp);
    this.dispatchQuestEvent(
      sp,
      sellZone,
      { kind: 'item_sold', itemTemplateId: item.templateId, goldEarned: totalValue },
      nowMs
    );
  }

  private handleDropItem(
    sp: ServerPlayer,
    itemId: string,
    rawQty: number | undefined,
    nowMs = Date.now()
  ): void {
    if (this.isQuestInventoryItemId(sp.state, itemId)) {
      sp.send({
        type: 'toast',
        text: 'Quest items cannot be dropped.',
        tone: 'warning'
      });
      return;
    }
    const idx = sp.state.inventory.findIndex((i) => i.id === itemId);
    if (idx === -1) return;
    const item = sp.state.inventory[idx];
    const tpl = ITEM_TEMPLATES[item.templateId];
    if (item.kind === 'quest' || tpl?.kind === 'quest') {
      sp.send({
        type: 'toast',
        text: `${item.name} is a quest item and cannot be dropped.`,
        tone: 'warning'
      });
      return;
    }
    if (item.locked) {
      sp.send({
        type: 'toast',
        text: `${item.name} is locked! Unlock it first before dropping.`,
        tone: 'warning'
      });
      return;
    }

    const qty =
      item.quantity > 1
        ? Math.max(1, Math.min(item.quantity, Math.floor(Number(rawQty ?? item.quantity) || item.quantity)))
        : 1;

    let droppedItem: ItemInstance;
    if (qty < item.quantity) {
      item.quantity -= qty;
      droppedItem = { ...structuredClone(item), id: generateId(), quantity: qty };
    } else {
      droppedItem = item;
      sp.state.inventory.splice(idx, 1);
    }

    const zone = this.getZoneForPlayer(sp);
    const pos = this.findDropGroundPosition(zone, sp.state.x, sp.state.y);
    const label = droppedItem.quantity > 1 ? `${droppedItem.name} ×${droppedItem.quantity}` : droppedItem.name;
    this.spawnGroundLoot(
      zone,
      pos.x,
      pos.y,
      {
        item: droppedItem,
        rarity: droppedItem.rarity,
        label,
        droppedById: sp.state.id
      },
      nowMs,
      GROUND_LOOT_TTL_MS
    );

    sp.dirtySave = true;
    this.recomputeVitals(sp.state, nowMs);
    this.emitEffect(zone.id, {
      kind: 'loot',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: pos.x,
      toY: pos.y,
      text: `Dropped ${label}`,
      color: '#cbd5e1',
      timestamp: nowMs
    });
    sp.send({
      type: 'toast',
      text: `Dropped ${label} (disappears in 1 min).`,
      tone: 'info'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleBuybackItem(sp: ServerPlayer, itemId: string, nowMs: number): void {
    if (
      sp.state.zoneId !== 'valenhold_shop' &&
      !this.requireNearNpcRole(sp, 'merchant', "Bram the Quartermaster at Bram's Provisioner Store")
    ) {
      return;
    }
    if (!sp.state.buybackItems || sp.state.buybackItems.length === 0) {
      sp.send({ type: 'toast', text: 'No recently sold items available for buyback.', tone: 'info' });
      return;
    }
    const idx = sp.state.buybackItems.findIndex((entry) => entry.item.id === itemId);
    if (idx === -1) {
      sp.send({ type: 'toast', text: 'That item is no longer in your Buyback list.', tone: 'warning' });
      return;
    }
    const entry = sp.state.buybackItems[idx];
    if (sp.state.gold < entry.soldPrice) {
      sp.send({
        type: 'toast',
        text: `Need ${entry.soldPrice}g to buy back ${entry.item.name} (you have ${sp.state.gold}g).`,
        tone: 'warning'
      });
      return;
    }
    if (!canFitItemInInventory(sp.state, entry.item)) {
      this.notifyInventoryFull(sp, entry.item.name, nowMs, true);
      return;
    }
    const restored = structuredClone(entry.item);
    restored.id = generateId();
    if (!this.addItemToInventory(sp.state, restored, false)) {
      this.notifyInventoryFull(sp, entry.item.name, nowMs, true);
      return;
    }
    sp.state.gold -= entry.soldPrice;
    sp.state.buybackItems.splice(idx, 1);
    sp.dirtySave = true;
    sp.send({
      type: 'toast',
      text: `Bought back ${restored.name}${restored.quantity > 1 ? ` ×${restored.quantity}` : ''} for ${entry.soldPrice}g!`,
      tone: 'success'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleToggleLockItem(sp: ServerPlayer, itemId: string): void {
    const item = this.findItemAnywhere(sp.state, itemId);
    if (!item) return;
    item.locked = !item.locked;
    sp.dirtySave = true;
    sp.send({
      type: 'toast',
      text: item.locked ? `Locked ${item.name} (protected from selling, trading & dropping).` : `Unlocked ${item.name}.`,
      tone: 'info'
    });
  }

  private handleLockValuables(sp: ServerPlayer): void {
    let lockedCount = 0;
    for (const item of sp.state.inventory) {
      if (!item.locked && isValuableBagItem(item)) {
        item.locked = true;
        lockedCount += 1;
      }
    }
    if (lockedCount === 0) {
      sp.send({
        type: 'toast',
        text: 'All skilling tools, Rare+ items, and upgraded gear are already locked!',
        tone: 'info'
      });
      return;
    }
    sp.dirtySave = true;
    sp.send({
      type: 'toast',
      text: `Locked ${lockedCount} valuable item${lockedCount === 1 ? '' : 's'} (tools, Rare+, or upgraded gear) to keep them safe.`,
      tone: 'success'
    });
    this.sendZoneSnapshotToPlayer(sp, Date.now());
  }

  private handleSortInventory(sp: ServerPlayer, nowMs: number): void {
    if (sp.state.inventory.length <= 1) {
      sp.send({ type: 'toast', text: 'Your Bag is already neat and tidy.', tone: 'info' });
      return;
    }
    sp.state.inventory = sortPlayerInventory(sp.state.inventory, sp.state.classId);
    sp.dirtySave = true;
    sp.send({
      type: 'toast',
      text: 'Sorted Bag (Tools → Equipment → Consumables → Scrolls → Materials).',
      tone: 'success'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleSellAllJunk(sp: ServerPlayer, nowMs = Date.now()): void {
    if (!this.requireNearShopNpc(sp)) return;
    const summary = getJunkSellSummary(sp.state);
    if (summary.count <= 0) {
      sp.send({
        type: 'toast',
        text: 'No unlocked Common (+0) gear to sell.',
        tone: 'info'
      });
      return;
    }
    const diaryMult = hasDiaryPerk(sp.state, 'valenhold_sell_bonus') ? 1.15 : 1;
    const toSell = sp.state.inventory.filter((item) => isJunkSellableItem(item));
    for (const item of toSell) {
      const unitVal = Math.max(1, Math.round(Math.max(1, item.sellValue + item.upgradeLevel * 15) * diaryMult));
      this.recordBuybackItem(sp, item, unitVal * Math.max(1, item.quantity), nowMs);
    }
    sp.state.inventory = sp.state.inventory.filter((item) => !isJunkSellableItem(item));
    sp.state.gold += summary.totalGold;
    sp.dirtySave = true;
    sp.send({
      type: 'toast',
      text: `Sold ${summary.count} Common gear item${summary.count === 1 ? '' : 's'} for ${summary.totalGold}g${diaryMult > 1 ? ' (+15% Diary Bonus)' : ''}.`,
      tone: 'success'
    });
    const junkZone = this.getZoneForPlayer(sp);
    this.dispatchQuestEvent(
      sp,
      junkZone,
      { kind: 'item_sold', itemTemplateId: toSell[0]?.templateId ?? 'junk', goldEarned: summary.totalGold },
      nowMs
    );
  }

  private handleSellAllBag(sp: ServerPlayer, nowMs = Date.now()): void {
    if (!this.requireNearShopNpc(sp)) return;
    const summary = getBagSellAllSummary(sp.state);
    if (summary.count <= 0) {
      sp.send({
        type: 'toast',
        text: 'No unlocked items in your Bag to sell.',
        tone: 'info'
      });
      return;
    }
    const diaryMult = hasDiaryPerk(sp.state, 'valenhold_sell_bonus') ? 1.15 : 1;
    const toSell = sp.state.inventory.filter((item) => isBagSellAllItem(item));
    for (const item of toSell) {
      const unitVal = Math.max(1, Math.round(Math.max(1, item.sellValue + item.upgradeLevel * 15) * diaryMult));
      this.recordBuybackItem(sp, item, unitVal * Math.max(1, item.quantity), nowMs);
    }
    sp.state.inventory = sp.state.inventory.filter((item) => !isBagSellAllItem(item));
    sp.state.gold += summary.totalGold;
    sp.dirtySave = true;
    sp.send({
      type: 'toast',
      text: `Sold ${summary.count} item${summary.count === 1 ? '' : 's'} for ${summary.totalGold}g${diaryMult > 1 ? ' (+15% Diary Bonus)' : ''}.`,
      tone: 'success'
    });
    const bagZone = this.getZoneForPlayer(sp);
    this.dispatchQuestEvent(
      sp,
      bagZone,
      { kind: 'item_sold', itemTemplateId: toSell[0]?.templateId ?? 'bag_item', goldEarned: summary.totalGold },
      nowMs
    );
  }

  private handlePinQuest(
    sp: ServerPlayer,
    questId: string | null,
    action: 'toggle' | 'pin' | 'unpin' | 'focus' | 'clear' = 'toggle',
    nowMs = Date.now()
  ): void {
    if (action === 'clear' || !questId) {
      const hadAny = getTrackedQuestIds(sp.state).length > 0 || Boolean(sp.state.pinnedQuestId);
      if (hadAny) {
        setTrackedQuestIds(sp.state, []);
        sp.dirtySave = true;
        this.sendZoneSnapshotToPlayer(sp, nowMs);
      }
      return;
    }

    const current = pruneTrackedQuests(sp.state, nowMs);
    const label = getTrackedObjectiveLabel(sp.state, questId, nowMs);

    if (action === 'unpin') {
      const res = removeTrackedQuest(sp.state, questId);
      if (res.removed) {
        sp.dirtySave = true;
        sp.send({
          type: 'toast',
          text: label ? `Removed "${label}" from tracker.` : 'Removed tracked objective.',
          tone: 'info'
        });
        this.sendZoneSnapshotToPlayer(sp, nowMs);
      }
      return;
    }

    if (action === 'focus') {
      if (current.includes(questId)) {
        const res = focusTrackedQuest(sp.state, questId);
        if (res.focused) {
          sp.dirtySave = true;
          if (label) {
            sp.send({
              type: 'toast',
              text: `Compass focused on "${label}".`,
              tone: 'info'
            });
          }
          this.sendZoneSnapshotToPlayer(sp, nowMs);
        }
        return;
      }
      if (!isTrackableObjectiveValid(sp.state, questId, nowMs)) return;
      const res = addTrackedQuest(sp.state, questId, { front: true, nowMs });
      if (res.full) {
        sp.send({
          type: 'toast',
          text: `Tracker full (${MAX_TRACKED_QUESTS}/${MAX_TRACKED_QUESTS}). Unpin an entry first!`,
          tone: 'warning'
        });
        return;
      }
      sp.dirtySave = true;
      if (label) {
        sp.send({
          type: 'toast',
          text: `Tracking "${label}" (${res.ids.length}/${MAX_TRACKED_QUESTS}).`,
          tone: 'info'
        });
      }
      this.sendZoneSnapshotToPlayer(sp, nowMs);
      return;
    }

    // Default toggle (or explicit pin)
    if (current.includes(questId)) {
      if (action === 'pin') return;
      removeTrackedQuest(sp.state, questId);
      sp.dirtySave = true;
      sp.send({
        type: 'toast',
        text: label ? `Removed "${label}" from tracker.` : 'Removed tracked objective.',
        tone: 'info'
      });
      this.sendZoneSnapshotToPlayer(sp, nowMs);
      return;
    }

    if (!isTrackableObjectiveValid(sp.state, questId, nowMs)) {
      const parsed = parseTrackedId(questId);
      if (parsed.kind === 'quest') {
        const q = QUEST_DEFINITIONS[parsed.questId];
        if (!q) return;
        const status = getQuestStatus(sp.state, q.id);
        sp.send({
          type: 'toast',
          text:
            status === 'completed'
              ? 'Completed quests cannot be tracked.'
              : 'Start this quest first to track it on your HUD.',
          tone: 'warning'
        });
      } else if (parsed.kind === 'board') {
        sp.send({
          type: 'toast',
          text: 'Accept this Town Board contract first to track it.',
          tone: 'warning'
        });
      } else if (parsed.kind === 'bounty') {
        sp.send({
          type: 'toast',
          text: 'Claimed Daily Bounties cannot be tracked.',
          tone: 'warning'
        });
      } else if (parsed.kind === 'slayer') {
        sp.send({
          type: 'toast',
          text: 'You have no active Slayer task to track.',
          tone: 'warning'
        });
      }
      return;
    }

    const res = addTrackedQuest(sp.state, questId, { nowMs });
    if (res.full) {
      sp.send({
        type: 'toast',
        text: `Tracker full (${MAX_TRACKED_QUESTS}/${MAX_TRACKED_QUESTS}). Unpin an objective first to track "${label ?? 'this task'}".`,
        tone: 'warning'
      });
      return;
    }

    sp.dirtySave = true;
    sp.send({
      type: 'toast',
      text: `Tracking "${label ?? questId}" (${res.ids.length}/${MAX_TRACKED_QUESTS}).`,
      tone: 'info'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleSetDamageSkin(sp: ServerPlayer, skinId: DamageSkinId): void {
    const skin = DAMAGE_SKINS[skinId];
    if (!skin) return;
    if (!isDamageSkinUnlocked(sp.state, skinId)) {
      sp.send({
        type: 'toast',
        text: `Locked! Unlock "${skin.name}" via: ${skin.unlockLabel}.`,
        tone: 'warning'
      });
      return;
    }
    sp.state.damageSkin = skinId;
    sp.dirtySave = true;
    sp.send({
      type: 'toast',
      text: `Damage Skin set to ${skin.name}!`,
      tone: 'success'
    });
  }

  private handleSetCombatFeel(
    sp: ServerPlayer,
    tuning: Partial<CombatFeelTuning>,
    nowMs: number
  ): void {
    const current = getEffectiveCombatFeel(sp.state);
    const next = normalizeCombatFeelTuning(tuning, current);
    sp.state.combatFeel = next;
    if (next.mode === 'classic') {
      sp.state.combatAction = null;
      sp.pendingBowShot = null;
    }
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private startCombatAction(
    sp: ServerPlayer,
    zone: ZoneRuntime,
    profile: CombatActionProfile | null,
    dirX: number,
    dirY: number,
    nowMs: number,
    extra?: { comboStep?: number; spellId?: string; mutatorId?: string }
  ): ActiveCombatAction | null {
    if (!profile) return null;
    const resolvedExtra =
      extra?.spellId && extra.mutatorId === undefined
        ? { ...extra, mutatorId: getActiveSpellMutatorId(sp.state, extra.spellId) }
        : extra;
    const action = buildActiveCombatAction(profile, dirX, dirY, nowMs, resolvedExtra);
    sp.state.combatAction = action;
    sp.state.attackAnimUntil = Math.max(sp.state.attackAnimUntil, action.endsAt);
    sp.state.attackDirX = action.dirX;
    sp.state.attackDirY = action.dirY;

    const tuning = getEffectiveCombatFeel(sp.state);
    if (tuning.mode === 'weighty' && profile.stepImpulse > 0 && !sp.state.activeMountId) {
      const stepped = moveContinuous(
        zone.map,
        sp.state.x,
        sp.state.y,
        action.dirX,
        action.dirY,
        1,
        profile.stepImpulse
      );
      sp.state.x = stepped.x;
      sp.state.y = stepped.y;
    }
    return action;
  }

  private cancelCombatActionForMobility(sp: ServerPlayer): void {
    const tuning = getEffectiveCombatFeel(sp.state);
    if (!tuning.dodgeCancelsAction) return;
    if (sp.state.combatAction && sp.state.combatAction.dodgeCancelable !== false) {
      sp.state.combatAction = null;
      sp.pendingBowShot = null;
    }
  }

  private handleSlayerAssignTask(sp: ServerPlayer, nowMs: number): void {
    if (!this.requireNearNpcRole(sp, 'slayer_master', 'Vex the Slayer Master in Valenhold Haven')) return;
    if (sp.state.slayerTask && sp.state.slayerTask.killed < sp.state.slayerTask.required) {
      sp.send({
        type: 'toast',
        text: `Finish or skip your current task first: ${sp.state.slayerTask.killed}/${sp.state.slayerTask.required} ${sp.state.slayerTask.monsterName}.`,
        tone: 'warning'
      });
      return;
    }
    const task = rollSlayerTask(sp.state, this.rng);
    task.assignedAt = nowMs;
    sp.state.slayerTask = task;
    addTrackedQuest(sp.state, SLAYER_TRACK_ID, { nowMs });
    sp.dirtySave = true;
    sp.send({
      type: 'toast',
      text: `Vex assigned you: Slay ${task.required} ${task.monsterName} in ${task.zoneName}!`,
      tone: 'success'
    });
  }

  private handleSlayerSkipTask(sp: ServerPlayer, nowMs: number): void {
    if (!this.requireNearNpcRole(sp, 'slayer_master', 'Vex the Slayer Master in Valenhold Haven')) return;
    const current = sp.state.slayerTask;
    if (!current) {
      sp.send({ type: 'toast', text: 'You have no active Slayer task to skip.', tone: 'warning' });
      return;
    }
    const pts = sp.state.slayerPoints ?? 0;
    if (pts < SLAYER_SKIP_COST) {
      sp.send({
        type: 'toast',
        text: `Need ${SLAYER_SKIP_COST} Slayer Points to skip a task (you have ${pts}).`,
        tone: 'warning'
      });
      return;
    }
    sp.state.slayerPoints = pts - SLAYER_SKIP_COST;
    const nextTask = rollSlayerTask(sp.state, this.rng, current.monsterTemplateId);
    nextTask.assignedAt = nowMs;
    sp.state.slayerTask = nextTask;
    sp.dirtySave = true;
    sp.send({
      type: 'toast',
      text: `Task skipped (-${SLAYER_SKIP_COST} pts, streak kept!). New task: ${nextTask.required} ${nextTask.monsterName} in ${nextTask.zoneName}.`,
      tone: 'info'
    });
  }

  private handleSlayerBlockTask(sp: ServerPlayer, nowMs: number): void {
    const current = sp.state.slayerTask;
    if (!current) {
      sp.send({ type: 'toast', text: 'You need an active Slayer task to block that monster.', tone: 'warning' });
      return;
    }
    if (!sp.state.slayerBlockedMonsters) sp.state.slayerBlockedMonsters = [];
    if (sp.state.slayerBlockedMonsters.includes(current.monsterTemplateId)) {
      sp.send({ type: 'toast', text: `${current.monsterName} is already blocked.`, tone: 'info' });
      return;
    }
    if (sp.state.slayerBlockedMonsters.length >= SLAYER_MAX_BLOCKS) {
      sp.send({
        type: 'toast',
        text: `Block list is full (${SLAYER_MAX_BLOCKS}/${SLAYER_MAX_BLOCKS}). Unblock a monster first.`,
        tone: 'warning'
      });
      return;
    }
    const pts = sp.state.slayerPoints ?? 0;
    if (pts < SLAYER_BLOCK_COST) {
      sp.send({
        type: 'toast',
        text: `Need ${SLAYER_BLOCK_COST} Slayer Points to block ${current.monsterName} (you have ${pts}).`,
        tone: 'warning'
      });
      return;
    }
    sp.state.slayerPoints = pts - SLAYER_BLOCK_COST;
    sp.state.slayerBlockedMonsters.push(current.monsterTemplateId);
    sp.state.slayerTask = null;
    removeTrackedQuest(sp.state, SLAYER_TRACK_ID);
    sp.dirtySave = true;
    sp.send({
      type: 'toast',
      text: `Blocked ${current.monsterName} (-${SLAYER_BLOCK_COST} pts). Request a fresh assignment from Vex!`,
      tone: 'success'
    });
    void nowMs;
  }

  private handleSlayerUnblockMonster(sp: ServerPlayer, monsterTemplateId: string): void {
    if (!sp.state.slayerBlockedMonsters) return;
    const idx = sp.state.slayerBlockedMonsters.indexOf(monsterTemplateId);
    if (idx === -1) return;
    sp.state.slayerBlockedMonsters.splice(idx, 1);
    sp.dirtySave = true;
    const name = MONSTER_TEMPLATES[monsterTemplateId]?.name ?? monsterTemplateId;
    sp.send({ type: 'toast', text: `Unblocked ${name} from your Slayer block list.`, tone: 'info' });
  }

  private handleSlayerBuyUnlock(sp: ServerPlayer, unlockId: SlayerUnlockId, nowMs: number): void {
    const def = SLAYER_UNLOCK_DEFS[unlockId];
    if (!def) return;
    if (!sp.state.slayerUnlocks) sp.state.slayerUnlocks = [];
    if (sp.state.slayerUnlocks.includes(unlockId)) {
      sp.send({ type: 'toast', text: `${def.name} is already unlocked!`, tone: 'info' });
      return;
    }
    if (unlockId === 'imbued_slayer_helm' && !sp.state.slayerUnlocks.includes('slayer_helm')) {
      sp.send({
        type: 'toast',
        text: 'Unlock "Slayer Helm Craft" first before imbuing your Slayer Helm!',
        tone: 'warning'
      });
      return;
    }
    if (unlockId === 'obsidian_slayer_helm' && !sp.state.slayerUnlocks.includes('imbued_slayer_helm')) {
      sp.send({
        type: 'toast',
        text: 'Unlock "Imbued Slayer Helm" first before forging the Obsidian Slayer Helm!',
        tone: 'warning'
      });
      return;
    }
    const pts = sp.state.slayerPoints ?? 0;
    if (pts < def.cost) {
      sp.send({
        type: 'toast',
        text: `Need ${def.cost} Slayer Points to unlock ${def.name} (you have ${pts}).`,
        tone: 'warning'
      });
      return;
    }
    const helmGrant: Partial<Record<SlayerUnlockId, { templateId: string; rarity: Rarity; label: string }>> = {
      slayer_helm: { templateId: 'slayer_helm', rarity: 'epic', label: 'Black Slayer Helm' },
      imbued_slayer_helm: { templateId: 'slayer_helm_imbued', rarity: 'epic', label: 'Imbued Slayer Helm' },
      obsidian_slayer_helm: { templateId: 'slayer_helm_obsidian', rarity: 'mythic', label: 'Obsidian Slayer Helm' }
    };
    const grant = helmGrant[unlockId];
    if (grant) {
      const helm = createItemInstance(grant.templateId, { id: generateId(), rarity: grant.rarity, rng: this.rng });
      if (!this.addItemToInventory(sp.state, helm)) {
        this.notifyInventoryFull(sp, helm.name, nowMs, true);
        return;
      }
      recordCollectionLogItem(sp.state, grant.templateId);
    }
    sp.state.slayerPoints = pts - def.cost;
    sp.state.slayerUnlocks.push(unlockId);
    sp.dirtySave = true;
    sp.send({
      type: 'toast',
      text: grant
        ? `Unlocked ${def.name}! ${grant.label} added to your backpack.`
        : unlockId === 'boss_slayer'
          ? `Unlocked ${def.name}! Vex can now assign high-payout Boss Slayer Contracts (2× Slayer Points)!`
          : `Unlocked ${def.name}!`,
      tone: 'success'
    });
  }

  private handleSlayerBuyReward(sp: ServerPlayer, templateId: string, nowMs: number): void {
    const offer = SLAYER_SHOP_STOCK.find((o) => o.templateId === templateId);
    if (!offer) return;
    if (offer.requiresUnlock && !sp.state.slayerUnlocks?.includes(offer.requiresUnlock)) {
      const unlockName = SLAYER_UNLOCK_DEFS[offer.requiresUnlock]?.name ?? offer.requiresUnlock;
      sp.send({
        type: 'toast',
        text: `Unlock "${unlockName}" first to purchase this reward.`,
        tone: 'warning'
      });
      return;
    }
    const pts = sp.state.slayerPoints ?? 0;
    if (pts < offer.pointCost) {
      sp.send({
        type: 'toast',
        text: `Need ${offer.pointCost} Slayer Points (you have ${pts}).`,
        tone: 'warning'
      });
      return;
    }
    const tpl = ITEM_TEMPLATES[templateId];
    if (!tpl) return;
    const rarity = tpl.defaultRarity ?? (templateId === 'safe_charm' ? 'rare' : templateId === 'starlight_stone' ? 'uncommon' : 'common');
    const inst = createItemInstance(templateId, { id: generateId(), rarity, rng: this.rng });
    if (!this.addItemToInventory(sp.state, inst)) {
      this.notifyInventoryFull(sp, inst.name, nowMs, true);
      return;
    }
    recordCollectionLogItem(sp.state, templateId);
    sp.state.slayerPoints = pts - offer.pointCost;
    sp.dirtySave = true;
    sp.send({
      type: 'toast',
      text: `Redeemed ${inst.name} for ${offer.pointCost} Slayer Points!`,
      tone: 'success'
    });
  }

  private handleHomeTeleport(sp: ServerPlayer, nowMs: number): void {
    const zone = this.getZoneForPlayer(sp);
    if (isTutorialZoneId(zone.id)) {
      sp.send({
        type: 'toast',
        text: 'Finish the Starfall Archipelago trials to sail aboard the Valenhold Sailboat!',
        tone: 'info'
      });
      return;
    }
    if (zone.pq || zone.rift || zone.trial) {
      sp.send({ type: 'toast', text: 'Use "Leave" to exit your instanced dungeon or Trial Arena first.', tone: 'warning' });
      return;
    }
    const readyAt = sp.state.homeTeleportReadyAt ?? 0;
    if (nowMs < readyAt) {
      const secs = Math.ceil((readyAt - nowMs) / 1000);
      sp.send({
        type: 'toast',
        text: `Home Teleport recharging (${secs}s left). Tip: Use a Town Return Scroll for instant warp!`,
        tone: 'warning'
      });
      return;
    }
    const town = OVERWORLD_BLUEPRINTS.valenhold.map;
    const fromX = sp.state.x;
    const fromY = sp.state.y;
    const travelRed = computeGuildBonuses(sp.state.guildLevel ?? 0).travelCooldownReduction;
    sp.state.homeTeleportReadyAt = nowMs + Math.round(HOME_TELEPORT_COOLDOWN_MS * (1 - travelRed));
    this.teleportPlayer(sp, 'valenhold', town.spawnX, town.spawnY, nowMs);
    this.emitEffect('valenhold', {
      kind: 'blink',
      fromX,
      fromY,
      toX: town.spawnX,
      toY: town.spawnY,
      text: 'HOME TELEPORT!',
      color: '#fde047',
      timestamp: nowMs
    });
    sp.send({ type: 'toast', text: 'Home Teleport complete — welcome back to Valenhold Haven!', tone: 'success' });
  }

  private handleFastTravel(sp: ServerPlayer, targetZoneId: string, nowMs: number): void {
    const zone = this.getZoneForPlayer(sp);
    if (isTutorialZoneId(zone.id) || isTutorialZoneId(targetZoneId)) {
      sp.send({
        type: 'toast',
        text: isTutorialZoneId(zone.id)
          ? 'Finish Starfall Harbor Trial to unlock mainland Waystones and Valenhold Haven!'
          : 'Starfall Isle is a one-way starter island — you cannot travel back once you depart.',
        tone: 'warning'
      });
      return;
    }
    if (zone.pq || zone.rift || zone.trial) {
      sp.send({ type: 'toast', text: 'Leave your instanced dungeon or Trial Arena before using Waystone Fast Travel.', tone: 'warning' });
      return;
    }
    const node = WORLD_MAP_ZONE_MAP[targetZoneId];
    const targetZone = this.zones.get(targetZoneId);
    if (!node || !targetZone) return;
    if (sp.state.zoneId === targetZoneId) {
      sp.send({ type: 'toast', text: `You are already in ${node.name}.`, tone: 'info' });
      return;
    }
    if (node.requiresQuestUnlock && !hasQuestUnlock(sp.state, node.requiresQuestUnlock)) {
      const meta = QUEST_UNLOCK_METADATA[node.requiresQuestUnlock];
      sp.send({
        type: 'toast',
        text: meta
          ? `Waystone Sealed! Complete "${meta.questName}" to unlock ${node.name}.`
          : `Waystone Sealed! Complete the required quest to enter ${node.name}.`,
        tone: 'warning'
      });
      return;
    }
    const discovered = sp.state.discoveredZones ?? ['valenhold'];
    if (!discovered.includes(targetZoneId)) {
      sp.send({
        type: 'toast',
        text: `Undiscovered Waystone! Walk to ${node.name} once to unlock fast travel.`,
        tone: 'warning'
      });
      return;
    }
    const readyAt = sp.state.fastTravelReadyAt ?? 0;
    if (nowMs < readyAt) {
      const secs = Math.ceil((readyAt - nowMs) / 1000);
      sp.send({ type: 'toast', text: `Waystone channeling (${secs}s cooldown).`, tone: 'warning' });
      return;
    }
    const isValenholdOrigin = sp.state.zoneId === 'valenhold' || Boolean(INTERIOR_BLUEPRINTS[sp.state.zoneId]);
    const cost = isValenholdOrigin ? 0 : WAYSTONE_WILD_TRAVEL_COST_GOLD;
    if (cost > 0 && sp.state.gold < cost) {
      sp.send({
        type: 'toast',
        text: `Need ${cost}g to Waystone travel from the wilds (free from Valenhold Haven!).`,
        tone: 'warning'
      });
      return;
    }
    if (cost > 0) {
      sp.state.gold -= cost;
    }
    const travelRed = computeGuildBonuses(sp.state.guildLevel ?? 0).travelCooldownReduction;
    sp.state.fastTravelReadyAt = nowMs + Math.round(WAYSTONE_TRAVEL_COOLDOWN_MS * (1 - travelRed));
    this.teleportPlayer(sp, targetZone.id, targetZone.map.spawnX, targetZone.map.spawnY, nowMs);
    this.emitEffect(targetZone.id, {
      kind: 'blink',
      fromX: targetZone.map.spawnX,
      fromY: targetZone.map.spawnY,
      toX: targetZone.map.spawnX,
      toY: targetZone.map.spawnY,
      text: 'WAYSTONE WARP!',
      color: node.accentColor,
      timestamp: nowMs
    });
    sp.send({
      type: 'toast',
      text: `Fast traveled to ${node.name}${cost > 0 ? ` (-${cost}g)` : ' (Free from Valenhold!)'}.`,
      tone: 'success'
    });
  }

  private requireNearNpcRole(
    sp: ServerPlayer,
    role: NpcState['role'],
    placeLabel: string,
    maxDist = 4.5
  ): boolean {
    const zone = this.getZoneForPlayer(sp);
    const near = zone.map.npcs.some(
      (n) => n.role === role && chebyshevDistance(sp.state.x, sp.state.y, n.x, n.y) <= maxDist
    );
    if (!near) {
      sp.send({
        type: 'toast',
        text: `Visit ${placeLabel} to do that.`,
        tone: 'warning'
      });
      return false;
    }
    return true;
  }

  private handlePetAdopt(sp: ServerPlayer, petId: PetId, nowMs: number): void {
    if (!this.requireNearNpcRole(sp, 'pet_keeper', 'Keeper Willow inside Valenhold Pet Sanctuary')) return;
    const def = PET_DEFS[petId];
    if (!def || !def.adoptCostGold) {
      sp.send({ type: 'toast', text: 'This trophy pet can only be earned from rare drops!', tone: 'warning' });
      return;
    }
    if (!sp.state.ownedPets) sp.state.ownedPets = [];
    if (sp.state.ownedPets.includes(petId)) {
      sp.send({ type: 'toast', text: `You already own ${def.name}!`, tone: 'info' });
      return;
    }
    if (sp.state.gold < def.adoptCostGold) {
      sp.send({
        type: 'toast',
        text: `Need ${def.adoptCostGold}g to adopt ${def.name}.`,
        tone: 'warning'
      });
      return;
    }
    sp.state.gold -= def.adoptCostGold;
    sp.state.ownedPets.push(petId);
    if (!sp.state.activePetId) {
      sp.state.activePetId = petId;
    }
    sp.dirtySave = true;
    const zone = this.getZoneForPlayer(sp);
    this.emitEffect(zone.id, {
      kind: 'skillup',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: sp.state.x,
      toY: sp.state.y,
      text: `ADOPTED ${def.name.toUpperCase()}!`,
      color: def.accentColor,
      timestamp: nowMs
    });
    sp.send({
      type: 'toast',
      text: `Adopted ${def.name}! Auto-Loot & Auto-Feed are ready while your companion follows you.`,
      tone: 'success'
    });
  }

  private handlePetSetActive(sp: ServerPlayer, petId: PetId | null): void {
    if (!this.requireNearNpcRole(sp, 'pet_keeper', 'Keeper Willow inside Valenhold Pet Sanctuary')) return;
    if (!petId) {
      sp.state.activePetId = null;
      sp.dirtySave = true;
      sp.send({ type: 'toast', text: 'Dismissed your active follower pet.', tone: 'info' });
      return;
    }
    const def = PET_DEFS[petId];
    if (!def || !sp.state.ownedPets?.includes(petId)) {
      sp.send({ type: 'toast', text: 'You have not unlocked this follower pet yet.', tone: 'warning' });
      return;
    }
    sp.state.activePetId = petId;
    sp.dirtySave = true;
    sp.send({ type: 'toast', text: `Summoned ${def.name} to follow you!`, tone: 'success' });
  }

  private handlePetSetSettings(sp: ServerPlayer, autoLoot?: boolean, autoFeedThreshold?: number): void {
    if (!this.requireNearNpcRole(sp, 'pet_keeper', 'Keeper Willow inside Valenhold Pet Sanctuary')) return;
    if (typeof autoLoot === 'boolean') {
      sp.state.petAutoLoot = autoLoot;
    }
    if (typeof autoFeedThreshold === 'number' && (PET_FEED_THRESHOLDS as readonly number[]).includes(autoFeedThreshold)) {
      sp.state.petAutoFeedThreshold = autoFeedThreshold;
    }
    sp.dirtySave = true;
  }

  private tryRollPetDrop(sp: ServerPlayer, zone: ZoneRuntime, petId: PetId, chance: number, nowMs: number): void {
    if (isTutorialZoneId(zone.id)) return;
    const def = PET_DEFS[petId];
    if (!def) return;
    if (!sp.state.ownedPets) sp.state.ownedPets = [];
    if (sp.state.ownedPets.includes(petId)) return;
    if (this.rng() >= chance) return;

    sp.state.ownedPets.push(petId);
    if (!sp.state.activePetId) {
      sp.state.activePetId = petId;
    }
    sp.dirtySave = true;

    this.emitEffect(zone.id, {
      kind: 'levelup',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: sp.state.x,
      toY: sp.state.y,
      text: `★ PET DROP: ${def.name.toUpperCase()}!`,
      color: def.accentColor,
      timestamp: nowMs
    });
    this.broadcastZoneToast(
      zone.id,
      `★ RARE PET DROP! ${sp.state.name} has a funny feeling like they're being followed by ${def.name}!`,
      'success'
    );
  }

  private grantMountUnlock(
    sp: ServerPlayer,
    zone: ZoneRuntime,
    mountId: MountId,
    sourceText: string,
    nowMs: number,
    broadcastZone = true
  ): boolean {
    const def = MOUNT_DEFS[mountId];
    if (!def) return false;
    if (!sp.state.ownedMounts) sp.state.ownedMounts = [];
    if (sp.state.ownedMounts.includes(mountId)) return false;

    sp.state.ownedMounts.push(mountId);
    if (!sp.state.selectedMountId) {
      sp.state.selectedMountId = mountId;
    }
    sp.dirtySave = true;

    this.emitEffect(zone.id, {
      kind: 'levelup',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: sp.state.x,
      toY: sp.state.y,
      text: `★ MOUNT: ${def.name.toUpperCase()}!`,
      color: def.accentColor,
      timestamp: nowMs
    });
    const speedPct = Math.round(def.speedBonus * 100);
    if (broadcastZone) {
      this.broadcastZoneToast(
        zone.id,
        `★ MOUNT UNLOCKED! ${sp.state.name} earned the ${def.name} (+${speedPct}% Speed) from ${sourceText}!`,
        'success'
      );
    } else {
      sp.send({
        type: 'toast',
        text: `Unlocked Mount: ${def.name} (+${speedPct}% Speed)! Tap Mount (V) to ride.`,
        tone: 'success'
      });
    }
    return true;
  }

  private tryRollMountDrop(
    sp: ServerPlayer,
    zone: ZoneRuntime,
    mountId: MountId,
    chance: number,
    sourceText: string,
    nowMs: number
  ): void {
    if (isTutorialZoneId(zone.id)) return;
    const def = MOUNT_DEFS[mountId];
    if (!def) return;
    if (sp.state.ownedMounts?.includes(mountId)) return;
    if (this.rng() >= chance) return;
    this.grantMountUnlock(sp, zone, mountId, sourceText, nowMs, true);
  }

  private handleMountAdopt(sp: ServerPlayer, mountId: MountId, nowMs: number): void {
    if (!this.requireNearNpcRole(sp, 'pet_keeper', 'Keeper Willow inside Valenhold Pet Sanctuary')) return;
    const def = MOUNT_DEFS[mountId];
    if (!def || !def.adoptCostGold) {
      sp.send({ type: 'toast', text: 'This rare mount must be earned from quests, diaries, or boss drops!', tone: 'warning' });
      return;
    }
    if (!sp.state.ownedMounts) sp.state.ownedMounts = [];
    if (sp.state.ownedMounts.includes(mountId)) {
      sp.send({ type: 'toast', text: `You already own the ${def.name}!`, tone: 'info' });
      return;
    }
    if (sp.state.gold < def.adoptCostGold) {
      sp.send({
        type: 'toast',
        text: `Need ${def.adoptCostGold}g to adopt the ${def.name}.`,
        tone: 'warning'
      });
      return;
    }
    sp.state.gold -= def.adoptCostGold;
    const zone = this.getZoneForPlayer(sp);
    this.grantMountUnlock(sp, zone, mountId, 'Valenhold Pet Sanctuary', nowMs, false);
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleMountSelect(sp: ServerPlayer, mountId: MountId, nowMs: number): void {
    if (!this.requireNearNpcRole(sp, 'pet_keeper', 'Keeper Willow inside Valenhold Pet Sanctuary')) return;
    const def = MOUNT_DEFS[mountId];
    if (!def || !sp.state.ownedMounts?.includes(mountId)) {
      sp.send({ type: 'toast', text: 'You have not unlocked this mount yet.', tone: 'warning' });
      return;
    }
    sp.state.selectedMountId = mountId;
    if (sp.state.activeMountId) {
      sp.state.activeMountId = mountId;
    }
    sp.dirtySave = true;
    const speedPct = Math.round(def.speedBonus * 100);
    sp.send({
      type: 'toast',
      text: sp.state.activeMountId
        ? `Switched steed to ${def.name} (+${speedPct}% Speed)!`
        : `Selected ${def.name} as your active mount (+${speedPct}% Speed).`,
      tone: 'success'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleMountToggle(sp: ServerPlayer, requestedMountId: MountId | null | undefined, nowMs: number): void {
    const owned = sp.state.ownedMounts ?? [];
    // Explicit dismount (null) or toggling off when already riding the same mount
    if (requestedMountId === null || (sp.state.activeMountId && (!requestedMountId || requestedMountId === sp.state.activeMountId))) {
      if (!sp.state.activeMountId) return;
      const oldDef = MOUNT_DEFS[sp.state.activeMountId];
      sp.state.activeMountId = null;
      sp.dirtySave = true;
      sp.send({ type: 'toast', text: `Dismounted ${oldDef?.name ?? 'mount'}. Ready for combat!`, tone: 'info' });
      this.sendZoneSnapshotToPlayer(sp, nowMs);
      return;
    }

    const targetId = requestedMountId ?? sp.state.selectedMountId ?? owned[0] ?? null;
    if (!targetId || !owned.includes(targetId)) {
      sp.send({
        type: 'toast',
        text: 'No mount unlocked yet! Visit Keeper Willow in Valenhold Pet Sanctuary to adopt a Meadow Pony, or earn rare mounts from Diaries & Bosses.',
        tone: 'info'
      });
      return;
    }

    const def = MOUNT_DEFS[targetId];
    if (!def) return;

    // Mounting stops active skilling & combat targeting cleanly
    this.cancelActiveSkilling(sp, true);
    this.clearTarget(sp);
    sp.attackHeld = false;
    sp.pendingAttack = false;
    sp.pendingAttackExpiresAt = 0;
    sp.manualAimActive = false;
    sp.state.isAttacking = false;
    sp.state.selectedMountId = targetId;
    sp.state.activeMountId = targetId;
    sp.dirtySave = true;

    const zone = this.getZoneForPlayer(sp);
    const speedPct = Math.round(def.speedBonus * 100);
    this.emitEffect(zone.id, {
      kind: 'blink',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: sp.state.x,
      toY: sp.state.y,
      text: `+${speedPct}% SPD`,
      color: def.accentColor,
      timestamp: nowMs
    });
    sp.send({
      type: 'toast',
      text: `Mounted ${def.name} (+${speedPct}% Speed • Combat disabled while riding).`,
      tone: 'success'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleEmote(sp: ServerPlayer, emoteId: EmoteId, nowMs: number): void {
    if (!EMOTE_DEFS[emoteId]) return;
    if (nowMs - sp.lastEmoteAt < 1100) return;
    sp.lastEmoteAt = nowMs;
    const zone = this.getZoneForPlayer(sp);
    const payload: ServerMessage = {
      type: 'player_emote',
      playerId: sp.state.id,
      playerName: sp.state.name,
      emoteId,
      timestamp: nowMs
    };
    for (const other of this.players.values()) {
      if (other.state.zoneId === zone.id) {
        other.send(payload);
      }
    }
  }

  private tickCompanionPet(sp: ServerPlayer, zone: ZoneRuntime, nowMs: number): void {
    if (!sp.state.activePetId) return;

    // 1. Companion Auto-Loot (sweeps gold, PQ objective items, & fittable drops within PET_AUTO_LOOT_RADIUS)
    if (sp.state.petAutoLoot !== false && zone.loot.size > 0) {
      for (const loot of Array.from(zone.loot.values())) {
        if (loot.droppedById) continue;
        if (Math.hypot(loot.x - sp.state.x, loot.y - sp.state.y) > PET_AUTO_LOOT_RADIUS) continue;
        if (loot.gold && loot.gold > 0) {
          sp.state.gold += loot.gold;
          zone.loot.delete(loot.id);
          sp.dirtySave = true;
          this.emitEffect(zone.id, {
            kind: 'loot',
            fromX: loot.x,
            fromY: loot.y,
            toX: sp.state.x,
            toY: sp.state.y,
            text: `+${loot.gold}g`,
            color: '#f5cc62',
            timestamp: nowMs
          });
        } else if (loot.item && this.tryConsumePqObjectiveLoot(sp, zone, loot, nowMs)) {
          continue;
        } else if (
          loot.item &&
          meetsLootRarityFilter(loot.item.rarity, sp.state.lootSettings?.minLootRarity) &&
          canFitItemInInventory(sp.state, loot.item)
        ) {
          if (this.addItemToInventory(sp.state, loot.item)) {
            zone.loot.delete(loot.id);
            sp.dirtySave = true;
            this.emitEffect(zone.id, {
              kind: 'loot',
              fromX: loot.x,
              fromY: loot.y,
              toX: sp.state.x,
              toY: sp.state.y,
              text: loot.item.name,
              color: RARITY_TABLE[loot.item.rarity].color,
              timestamp: nowMs
            });
          }
        }
      }
    }

    // 2. MapleStory-style Companion Auto-Feed (feeds bound Q-slot healing food/potion at HP % threshold)
    const threshold = sp.state.petAutoFeedThreshold ?? 35;
    if (threshold > 0 && sp.state.hp > 0 && sp.state.maxHp > 0 && !this.activeTradesByPlayer.has(sp.state.id)) {
      const hpPct = (sp.state.hp / sp.state.maxHp) * 100;
      if (hpPct <= threshold && nowMs >= (sp.lastPetAutoFeedAt ?? 0) + PET_AUTO_FEED_COOLDOWN_MS) {
        const [qSlotTplId] = getQuickConsumableSlots(sp.state);
        const qTpl = ITEM_TEMPLATES[qSlotTplId];
        if (qTpl && (qTpl.healHp ?? 0) > 0) {
          const item = sp.state.inventory.find((i) => i.templateId === qSlotTplId && i.quantity > 0);
          if (item) {
            sp.lastPetAutoFeedAt = nowMs;
            this.handleUseItem(sp, item.id, nowMs);
          }
        }
      }
    }
  }

  private handleBuyItem(sp: ServerPlayer, templateId: string, nowMs = Date.now()): void {
    const offer: { templateId: string; price: number; minLevel?: number } | undefined =
      MERCHANT_STOCK.find((m) => m.templateId === templateId) ??
      SKILLING_VENDOR_STOCK.find((m) => m.templateId === templateId);
    if (!offer) return;
    const reqUnlock = getRequiredQuestUnlockForTemplate(templateId);
    if (reqUnlock && !hasQuestUnlock(sp.state, reqUnlock)) {
      const meta = QUEST_UNLOCK_METADATA[reqUnlock];
      const msg = meta
        ? `Locked! Complete "${meta.questName}" to purchase this tool (${meta.startHint})`
        : 'Locked! Complete the required quest to purchase this item.';
      sp.send({ type: 'toast', text: msg, tone: 'warning' });
      return;
    }
    if (offer.minLevel && sp.state.level < offer.minLevel) {
      sp.send({
        type: 'toast',
        text: `Requires Level ${offer.minLevel} to purchase this item.`,
        tone: 'warning'
      });
      return;
    }
    if (sp.state.gold < offer.price) {
      sp.send({ type: 'toast', text: `Need ${offer.price}g to purchase.`, tone: 'warning' });
      return;
    }
    const tpl = ITEM_TEMPLATES[templateId];
    const inst = createItemInstance(templateId, {
      id: generateId(),
      rarity: tpl?.kind === 'equipment' ? 'common' : undefined,
      rng: this.rng
    });
    if (!this.addItemToInventory(sp.state, inst)) {
      this.notifyInventoryFull(sp, inst.name, nowMs, true);
      return;
    }
    sp.state.gold -= offer.price;
    sp.dirtySave = true;
    sp.send({ type: 'toast', text: `Bought ${inst.name} for ${offer.price}g.`, tone: 'success' });
    const buyZone = this.getZoneForPlayer(sp);
    this.dispatchQuestEvent(
      sp,
      buyZone,
      { kind: 'item_bought', itemTemplateId: templateId, goldSpent: offer.price },
      nowMs
    );
  }

  private findItemAnywhere(player: PlayerState, itemId: string): ItemInstance | null {
    for (const eq of Object.values(player.equipment)) {
      if (eq && eq.id === itemId) return eq;
    }
    return player.inventory.find((i) => i.id === itemId) ?? null;
  }

  private handleUpgradeItem(sp: ServerPlayer, itemId: string, useSafeCharm: boolean, nowMs: number): void {
    if (!this.requireNearNpcRole(sp, 'blacksmith', "Orin the Forgemaster inside Orin's Smithy")) return;
    const item = this.findItemAnywhere(sp.state, itemId);
    if (!item || item.kind !== 'equipment') {
      sp.send({ type: 'toast', text: 'Select an equipment piece to upgrade.', tone: 'warning' });
      return;
    }

    const tier = getUpgradeTier(item.upgradeLevel);
    if (!tier) {
      sp.send({ type: 'toast', text: `${item.name} is already maxed at +${item.upgradeLevel}!`, tone: 'info' });
      return;
    }

    if (sp.state.gold < tier.goldCost) {
      sp.send({ type: 'toast', text: `Need ${tier.goldCost}g to upgrade.`, tone: 'warning' });
      return;
    }
    const stones = sp.state.inventory.find((i) => i.templateId === 'starlight_stone');
    if (!stones || stones.quantity < tier.stoneCost) {
      sp.send({ type: 'toast', text: `Need ${tier.stoneCost} Starlight Stone(s).`, tone: 'warning' });
      return;
    }

    let charmUsed = false;
    if (useSafeCharm && tier.downgradeOnFail) {
      const charm = sp.state.inventory.find((i) => i.templateId === 'safe_charm');
      if (!charm || charm.quantity < 1) {
        sp.send({ type: 'toast', text: 'No Warding Charm in inventory.', tone: 'warning' });
        return;
      }
      this.consumeMaterial(sp.state, 'safe_charm', 1);
      charmUsed = true;
    }

    sp.state.gold -= tier.goldCost;
    this.consumeMaterial(sp.state, 'starlight_stone', tier.stoneCost);

    const oldLevel = item.upgradeLevel;
    const guildForgeBonus = this.getGuildBonusesForPlayer(sp.state).forgeBonus;
    const smithingUpgradeBonus = computePlayerStats(sp.state, nowMs).skillMilestones.upgradeSuccessBonusPct;
    const effectiveRate = Math.min(1, tier.successRate + guildForgeBonus + smithingUpgradeBonus);
    const roll = this.rng();
    const success = roll <= effectiveRate;
    let downgraded = false;

    if (success) {
      item.upgradeLevel += 1;
      const upgradeZone = this.zones.get(sp.state.zoneId);
      if (upgradeZone) {
        this.dispatchQuestEvent(
          sp,
          upgradeZone,
          { kind: 'item_upgraded', itemTemplateId: item.templateId, newLevel: item.upgradeLevel },
          nowMs
        );
      }
    } else if (tier.downgradeOnFail && !charmUsed && item.upgradeLevel > 0) {
      item.upgradeLevel -= 1;
      downgraded = true;
    }

    if (!sp.state.diaryStats) sp.state.diaryStats = {};
    sp.state.diaryStats.itemsEnhanced = (sp.state.diaryStats.itemsEnhanced ?? 0) + 1;
    this.recomputeVitals(sp.state, nowMs);
    sp.dirtySave = true;

    const result: UpgradeResult = {
      success,
      itemId: item.id,
      itemName: item.name,
      oldLevel,
      newLevel: item.upgradeLevel,
      downgraded,
      protected: !success && charmUsed,
      message: success
        ? `Forge Success! ${item.name} is now +${item.upgradeLevel}!`
        : charmUsed
          ? `Forge Failed — Warding Charm protected ${item.name} at +${item.upgradeLevel}.`
          : downgraded
            ? `Forge Failed! ${item.name} slipped to +${item.upgradeLevel}.`
            : `Forge Failed — ${item.name} stayed at +${item.upgradeLevel}.`
    };

    sp.send({ type: 'upgrade_result', result });
    this.emitEffect(sp.state.zoneId, {
      kind: 'upgrade',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: sp.state.x,
      toY: sp.state.y,
      text: success ? `+${item.upgradeLevel}!` : 'CLANG!',
      color: success ? '#ffd54f' : '#e07a5f',
      timestamp: nowMs
    });
  }

  private removeItemAnywhere(player: PlayerState, itemId: string): boolean {
    const idx = player.inventory.findIndex((i) => i.id === itemId);
    if (idx !== -1) {
      player.inventory.splice(idx, 1);
      return true;
    }
    for (const [slotKey, eq] of Object.entries(player.equipment) as Array<[EquipSlot, ItemInstance | undefined]>) {
      if (eq && eq.id === itemId) {
        delete player.equipment[slotKey];
        return true;
      }
    }
    return false;
  }

  private handleForgeImbueRune(sp: ServerPlayer, itemId: string, runeTemplateId: string, nowMs: number): void {
    if (!this.requireNearNpcRole(sp, 'blacksmith', "Orin the Forgemaster inside Orin's Smithy")) return;
    const item = this.findItemAnywhere(sp.state, itemId);
    if (!item || item.kind !== 'equipment' || !item.slot) {
      sp.send({ type: 'toast', text: 'Select an equipment piece to imbue.', tone: 'warning' });
      return;
    }
    const def = RUNE_IMBUE_DEFS[runeTemplateId];
    if (!def) {
      sp.send({ type: 'toast', text: 'Unsupported rune imbue.', tone: 'warning' });
      return;
    }
    const rcLevel = sp.state.skills?.runecrafting?.level ?? 1;
    if (rcLevel < def.reqRunecraftingLevel) {
      sp.send({
        type: 'toast',
        text: `${def.name} requires Runecrafting Lv.${def.reqRunecraftingLevel} (you are Lv.${rcLevel}).`,
        tone: 'warning'
      });
      return;
    }
    if (sp.state.gold < FORGE_IMBUE_GOLD_COST) {
      sp.send({ type: 'toast', text: `Need ${FORGE_IMBUE_GOLD_COST}g to socket ${def.name}.`, tone: 'warning' });
      return;
    }
    const runeStack = sp.state.inventory.find((i) => i.templateId === runeTemplateId && i.quantity > 0);
    if (!runeStack) {
      sp.send({ type: 'toast', text: `Craft a ${ITEM_TEMPLATES[runeTemplateId]?.name ?? runeTemplateId} first via Runecrafting.`, tone: 'warning' });
      return;
    }

    sp.state.gold -= FORGE_IMBUE_GOLD_COST;
    runeStack.quantity -= 1;
    if (runeStack.quantity <= 0) {
      sp.state.inventory = sp.state.inventory.filter((i) => i.id !== runeStack.id);
    }
    item.imbuedRune = {
      id: def.templateId,
      name: def.name,
      stats: { ...def.stats },
      color: def.color
    };
    const imbueXp = this.scaleSkillXp(40, sp.state);
    if (sp.state.skills?.runecrafting) {
      grantSkillXp(sp.state.skills.runecrafting, imbueXp);
    }
    this.recomputeVitals(sp.state, nowMs);
    sp.dirtySave = true;
    const zone = this.getZoneForPlayer(sp);
    this.emitEffect(zone.id, {
      kind: 'upgrade',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: sp.state.x,
      toY: sp.state.y,
      text: `${def.name.toUpperCase()}!`,
      color: def.color,
      timestamp: nowMs
    });
    sp.send({
      type: 'toast',
      text: `Imbued ${item.name} with ${def.name} (${def.summary})! +${imbueXp} Runecrafting XP`,
      tone: 'success'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleForgeReforgeItem(sp: ServerPlayer, itemId: string, nowMs: number): void {
    if (!this.requireNearNpcRole(sp, 'blacksmith', "Orin the Forgemaster inside Orin's Smithy")) return;
    const item = this.findItemAnywhere(sp.state, itemId);
    if (!item || item.kind !== 'equipment' || !item.slot) {
      sp.send({ type: 'toast', text: 'Select an equipment piece to reforge.', tone: 'warning' });
      return;
    }
    if (item.rarity !== 'rare' && item.rarity !== 'epic' && item.rarity !== 'mythic') {
      sp.send({ type: 'toast', text: 'Only Rare, Epic, or Mythic gear can have bonus affixes reforged.', tone: 'warning' });
      return;
    }
    if (sp.state.gold < FORGE_REFORGE_GOLD_COST) {
      sp.send({ type: 'toast', text: `Need ${FORGE_REFORGE_GOLD_COST}g to reforge affixes.`, tone: 'warning' });
      return;
    }
    const stoneStack = sp.state.inventory.find((i) => i.templateId === 'starlight_stone' && i.quantity > 0);
    if (!stoneStack) {
      sp.send({ type: 'toast', text: 'Need 1× Starlight Stone to reforge bonus affixes.', tone: 'warning' });
      return;
    }

    sp.state.gold -= FORGE_REFORGE_GOLD_COST;
    stoneStack.quantity -= 1;
    if (stoneStack.quantity <= 0) {
      sp.state.inventory = sp.state.inventory.filter((i) => i.id !== stoneStack.id);
    }
    item.bonusStats = rollReforgedBonusStats(item, this.rng);
    const reforgeXp = this.scaleSkillXp(35, sp.state);
    if (sp.state.skills?.smithing) {
      grantSkillXp(sp.state.skills.smithing, reforgeXp);
    }
    this.recomputeVitals(sp.state, nowMs);
    sp.dirtySave = true;
    const zone = this.getZoneForPlayer(sp);
    this.emitEffect(zone.id, {
      kind: 'upgrade',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: sp.state.x,
      toY: sp.state.y,
      text: 'REFORGED!',
      color: '#f5c542',
      timestamp: nowMs
    });
    sp.send({
      type: 'toast',
      text: `Reforged ${item.name}'s bonus affixes! +${reforgeXp} Smithing XP`,
      tone: 'success'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleForgeSalvageItem(sp: ServerPlayer, itemId: string, nowMs: number): void {
    if (!this.requireNearNpcRole(sp, 'blacksmith', "Orin the Forgemaster inside Orin's Smithy")) return;
    const idx = sp.state.inventory.findIndex((i) => i.id === itemId);
    if (idx === -1) {
      sp.send({ type: 'toast', text: 'Only unequipped items in your Bag can be salvaged.', tone: 'warning' });
      return;
    }
    const item = sp.state.inventory[idx];
    if (item.kind !== 'equipment' || !item.slot) {
      sp.send({ type: 'toast', text: 'Only Rare, Epic, or Mythic equipment can be salvaged.', tone: 'warning' });
      return;
    }
    if (item.locked) {
      sp.send({ type: 'toast', text: `${item.name} is locked! Unlock it before salvaging.`, tone: 'warning' });
      return;
    }
    const yieldInfo = getEquipmentSalvageYield(item);
    if (!yieldInfo) {
      sp.send({ type: 'toast', text: 'Only Rare, Epic, or Mythic equipment can be salvaged.', tone: 'warning' });
      return;
    }

    // Remove the salvaged gear first (freeing 1 bag slot for resulting materials)
    sp.state.inventory.splice(idx, 1);

    const stonesItem = createItemInstance('starlight_stone', {
      id: generateId(),
      rarity: 'uncommon',
      quantity: yieldInfo.stones
    });
    const essenceItem = createItemInstance('rune_essence', {
      id: generateId(),
      rarity: 'common',
      quantity: yieldInfo.essence
    });

    const gotStones = this.addItemToInventory(sp.state, stonesItem);
    const gotEssence = this.addItemToInventory(sp.state, essenceItem);
    if (!gotStones || !gotEssence) {
      // Fallback: place overflow into bank or refund gold cleanly so nothing is ever lost
      if (!gotStones) this.addItemToBank(sp.state, stonesItem);
      if (!gotEssence) this.addItemToBank(sp.state, essenceItem);
    }

    sp.state.gold += yieldInfo.gold;
    if (sp.state.skills?.smithing) {
      grantSkillXp(sp.state.skills.smithing, this.scaleSkillXp(yieldInfo.smithingXp, sp.state));
    }
    this.recomputeVitals(sp.state, nowMs);
    sp.dirtySave = true;

    const zone = this.getZoneForPlayer(sp);
    this.emitEffect(zone.id, {
      kind: 'upgrade',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: sp.state.x,
      toY: sp.state.y,
      text: 'SALVAGED!',
      color: '#38bdf8',
      timestamp: nowMs
    });
    sp.send({
      type: 'toast',
      text: `Salvaged ${item.name} → +${yieldInfo.stones} Starlight Stone${yieldInfo.stones === 1 ? '' : 's'}, +${yieldInfo.essence} Rune Essence, +${yieldInfo.gold}g (+${yieldInfo.smithingXp} Smithing XP)!`,
      tone: 'success'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleApplyScroll(
    sp: ServerPlayer,
    itemId: string,
    scrollTemplateId: string,
    useSafeCharm: boolean,
    nowMs: number
  ): void {
    if (!this.requireNearNpcRole(sp, 'blacksmith', "Orin the Forgemaster inside Orin's Smithy")) return;
    const item = this.findItemAnywhere(sp.state, itemId);
    if (!item || item.kind !== 'equipment' || !item.slot) {
      sp.send({ type: 'toast', text: 'Select an equipment piece to scroll.', tone: 'warning' });
      return;
    }
    const scrollTpl = ITEM_TEMPLATES[scrollTemplateId];
    const spec = scrollTpl?.scrollSpec;
    if (!scrollTpl || !spec) {
      sp.send({ type: 'toast', text: 'Invalid upgrade scroll.', tone: 'warning' });
      return;
    }
    if (spec.targetSlots && !spec.targetSlots.includes(item.slot)) {
      sp.send({
        type: 'toast',
        text: `${scrollTpl.name} cannot be used on ${item.slot} gear.`,
        tone: 'warning'
      });
      return;
    }

    const itemTpl = ITEM_TEMPLATES[item.templateId];
    if (typeof item.scrollSlotsRemaining !== 'number') {
      item.scrollSlotsRemaining = itemTpl ? getDefaultScrollSlots(itemTpl) : 5;
    }
    if (item.scrollSlotsRemaining <= 0) {
      sp.send({ type: 'toast', text: `${item.name} has 0 upgrade slots remaining.`, tone: 'warning' });
      return;
    }

    const ownedScroll = sp.state.inventory.find((i) => i.templateId === scrollTemplateId && i.quantity >= 1);
    if (!ownedScroll) {
      sp.send({ type: 'toast', text: `You need a ${scrollTpl.name} in your bag.`, tone: 'warning' });
      return;
    }

    let charmUsed = false;
    if (useSafeCharm && (spec.destroyOnFailChance ?? 0) > 0) {
      const charm = sp.state.inventory.find((i) => i.templateId === 'safe_charm' && i.quantity >= 1);
      if (!charm) {
        sp.send({ type: 'toast', text: 'No Warding Charm in inventory.', tone: 'warning' });
        return;
      }
      this.consumeMaterial(sp.state, 'safe_charm', 1);
      charmUsed = true;
    }

    this.consumeMaterial(sp.state, scrollTemplateId, 1);
    item.scrollSlotsRemaining = Math.max(0, item.scrollSlotsRemaining - 1);

    const passed = this.rng() <= spec.successRate;
    let destroyed = false;
    let protectedFromDestroy = false;

    if (passed) {
      item.scrollSuccesses = (item.scrollSuccesses ?? 0) + 1;
      if (!item.scrollStats) item.scrollStats = {};
      for (const [k, v] of Object.entries(spec.stats)) {
        if (typeof v === 'number') {
          const key = k as keyof StatBlock;
          item.scrollStats[key] = (item.scrollStats[key] ?? 0) + v;
        }
      }
    } else if ((spec.destroyOnFailChance ?? 0) > 0) {
      if (charmUsed) {
        protectedFromDestroy = true;
      } else if (this.rng() < (spec.destroyOnFailChance ?? 0)) {
        destroyed = true;
        this.removeItemAnywhere(sp.state, item.id);
      }
    }

    if (!sp.state.diaryStats) sp.state.diaryStats = {};
    sp.state.diaryStats.itemsEnhanced = (sp.state.diaryStats.itemsEnhanced ?? 0) + 1;
    this.recomputeVitals(sp.state, nowMs);
    sp.dirtySave = true;

    const result: ScrollResult = {
      success: passed,
      destroyed,
      protected: protectedFromDestroy,
      itemId: item.id,
      itemName: item.name,
      scrollName: scrollTpl.name,
      slotsRemaining: destroyed ? 0 : item.scrollSlotsRemaining,
      message: passed
        ? `Scroll Passed! ${scrollTpl.name} empowered ${item.name}! (${item.scrollSlotsRemaining} slots left)`
        : destroyed
          ? `Dark Scroll Shattered! ${item.name} was destroyed in dark flames!`
          : protectedFromDestroy
            ? `Scroll Failed — Warding Charm shielded ${item.name} from destruction! (${item.scrollSlotsRemaining} slots left)`
            : `Scroll Failed — ${item.name} absorbed the magic with no effect. (${item.scrollSlotsRemaining} slots left)`
    };

    sp.send({ type: 'scroll_result', result });
    this.emitEffect(sp.state.zoneId, {
      kind: passed ? 'upgrade' : destroyed ? 'warning' : 'aoe',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: sp.state.x,
      toY: sp.state.y,
      radius: 1.5,
      text: passed ? 'SCROLL PASSED!' : destroyed ? 'SHATTERED!' : 'SCROLL FAILED',
      color: passed ? '#ffd54f' : destroyed ? '#ef4444' : '#94a3b8',
      timestamp: nowMs
    });
    sp.send({
      type: 'toast',
      text: result.message,
      tone: passed ? 'success' : destroyed ? 'danger' : 'warning'
    });
  }

  private addItemToBank(player: PlayerState, incoming: ItemInstance): boolean {
    if (incoming.kind === 'quest') return false;
    if (!player.bank) player.bank = [];
    const tpl = ITEM_TEMPLATES[incoming.templateId];
    if (tpl?.stackable || tpl?.kind === 'material') {
      const existing = player.bank.find((i) => i.templateId === incoming.templateId);
      if (existing) {
        existing.quantity += incoming.quantity;
        return true;
      }
    }
    const maxSlots = getPlayerMaxBankSlots(player);
    if (player.bank.length >= maxSlots) {
      return false;
    }
    player.bank.push(incoming);
    return true;
  }

  private handleBankDeposit(sp: ServerPlayer, itemId: string, rawQty: number | undefined, nowMs: number): void {
    if (!this.requireNearNpcRole(sp, 'banker', 'Vaultkeeper Cedric inside Valenhold Royal Bank')) return;
    if (this.isQuestInventoryItemId(sp.state, itemId)) {
      sp.send({
        type: 'toast',
        text: 'Quest items are kept in your Quest Items inventory and cannot be banked.',
        tone: 'warning'
      });
      return;
    }
    const idx = sp.state.inventory.findIndex((i) => i.id === itemId);
    if (idx === -1) return;
    const item = sp.state.inventory[idx];
    if (item.kind === 'quest') {
      sp.send({
        type: 'toast',
        text: `${item.name} is a quest item and cannot be banked.`,
        tone: 'warning'
      });
      return;
    }
    const tpl = ITEM_TEMPLATES[item.templateId];
    const qty = tpl?.stackable
      ? Math.max(1, Math.min(item.quantity, Math.floor(Number(rawQty ?? item.quantity) || item.quantity)))
      : 1;
    const maxSlots = getPlayerMaxBankSlots(sp.state);

    if (qty < item.quantity && tpl?.stackable) {
      const slice: ItemInstance = { ...structuredClone(item), id: generateId(), quantity: qty };
      if (!this.addItemToBank(sp.state, slice)) {
        sp.send({ type: 'toast', text: `Bank Vault is full (${maxSlots}/${maxSlots})!`, tone: 'warning' });
        return;
      }
      item.quantity -= qty;
    } else {
      if (!this.addItemToBank(sp.state, item)) {
        sp.send({ type: 'toast', text: `Bank Vault is full (${maxSlots}/${maxSlots})!`, tone: 'warning' });
        return;
      }
      sp.state.inventory.splice(idx, 1);
    }

    sp.dirtySave = true;
    this.recomputeVitals(sp.state, nowMs);
    sp.send({
      type: 'toast',
      text: `Deposited ${item.name}${qty > 1 ? ` ×${qty}` : ''} into Bank Vault.`,
      tone: 'info'
    });
  }

  private handleBankWithdraw(sp: ServerPlayer, itemId: string, rawQty: number | undefined, nowMs: number): void {
    if (!this.requireNearNpcRole(sp, 'banker', 'Vaultkeeper Cedric inside Valenhold Royal Bank')) return;
    if (!sp.state.bank) sp.state.bank = [];
    const idx = sp.state.bank.findIndex((i) => i.id === itemId);
    if (idx === -1) return;
    const item = sp.state.bank[idx];
    const tpl = ITEM_TEMPLATES[item.templateId];
    const bankStacked = Boolean(tpl?.stackable || tpl?.kind === 'material');
    const requestedQty = bankStacked
      ? Math.max(1, Math.min(item.quantity, Math.floor(Number(rawQty ?? (tpl?.stackable ? item.quantity : 1)) || 1)))
      : 1;

    if (!tpl?.stackable && bankStacked) {
      // Non-stackable raw material (e.g. raw fish/ore/logs): unpack 1-per-slot into Backpack so withdrawn items appear cleanly in the Bag pane
      const freeSlots = Math.max(0, MAX_INVENTORY_SIZE - sp.state.inventory.length);
      const countToMove = Math.min(requestedQty, freeSlots);
      if (countToMove <= 0) {
        this.notifyInventoryFull(sp, item.name, nowMs, true);
        return;
      }
      for (let k = 0; k < countToMove; k++) {
        this.addItemToInventory(
          sp.state,
          { ...structuredClone(item), id: k === 0 && item.quantity === 1 ? item.id : generateId(), quantity: 1 },
          false
        );
      }
      item.quantity -= countToMove;
      if (item.quantity <= 0) {
        sp.state.bank.splice(idx, 1);
      }
      sp.dirtySave = true;
      this.recomputeVitals(sp.state, nowMs);
      sp.send({
        type: 'toast',
        text: `Withdrew ${item.name}${countToMove > 1 ? ` ×${countToMove}` : ''} to Backpack.`,
        tone: 'info'
      });
      return;
    }

    const qty = requestedQty;
    if (qty < item.quantity && tpl?.stackable) {
      const slice: ItemInstance = { ...structuredClone(item), id: generateId(), quantity: qty };
      if (!this.addItemToInventory(sp.state, slice, false)) {
        this.notifyInventoryFull(sp, item.name, nowMs, true);
        return;
      }
      item.quantity -= qty;
    } else {
      if (!this.addItemToInventory(sp.state, item, false)) {
        this.notifyInventoryFull(sp, item.name, nowMs, true);
        return;
      }
      sp.state.bank.splice(idx, 1);
    }

    sp.dirtySave = true;
    this.recomputeVitals(sp.state, nowMs);
    sp.send({
      type: 'toast',
      text: `Withdrew ${item.name}${qty > 1 ? ` ×${qty}` : ''} to Backpack.`,
      tone: 'info'
    });
  }

  private addItemToSharedBank(vault: ItemInstance[], incoming: ItemInstance): boolean {
    if (incoming.kind === 'quest') return false;
    const tpl = ITEM_TEMPLATES[incoming.templateId];
    if (tpl?.stackable) {
      const existing = vault.find((i) => i.templateId === incoming.templateId);
      if (existing) {
        existing.quantity += incoming.quantity;
        return true;
      }
    }
    if (vault.length >= MAX_SHARED_BANK_SIZE) {
      return false;
    }
    vault.push(incoming);
    return true;
  }

  private handleSharedBankDeposit(sp: ServerPlayer, itemId: string, rawQty: number | undefined, nowMs: number): void {
    if (!this.requireNearNpcRole(sp, 'banker', 'Vaultkeeper Cedric inside Valenhold Royal Bank')) return;
    if (this.isQuestInventoryItemId(sp.state, itemId)) {
      sp.send({
        type: 'toast',
        text: 'Quest items are kept in your Quest Items inventory and cannot be banked.',
        tone: 'warning'
      });
      return;
    }
    const idx = sp.state.inventory.findIndex((i) => i.id === itemId);
    if (idx === -1) return;
    const item = sp.state.inventory[idx];
    if (item.kind === 'quest') {
      sp.send({
        type: 'toast',
        text: `${item.name} is a quest item and cannot be banked.`,
        tone: 'warning'
      });
      return;
    }
    if (item.locked) {
      sp.send({
        type: 'toast',
        text: `${item.name} is locked! Unlock it first before transferring to the Account Shared Vault.`,
        tone: 'warning'
      });
      return;
    }
    const tpl = ITEM_TEMPLATES[item.templateId];
    const qty = tpl?.stackable
      ? Math.max(1, Math.min(item.quantity, Math.floor(Number(rawQty ?? item.quantity) || item.quantity)))
      : 1;
    const transferFee = getSharedVaultTransferFee(item, qty);
    if (sp.state.gold < transferFee) {
      sp.send({
        type: 'toast',
        text: `Need ${transferFee}g Royal Transfer Fee to deposit ${item.name} into Account Shared Vault (you have ${sp.state.gold}g).`,
        tone: 'warning'
      });
      return;
    }

    const vaultKey = this.getSharedBankKey(sp.state);
    let vault = this.sharedBanks.get(vaultKey);
    if (!vault) {
      vault = [];
      this.sharedBanks.set(vaultKey, vault);
    }

    if (qty < item.quantity && tpl?.stackable) {
      const slice: ItemInstance = { ...structuredClone(item), id: generateId(), quantity: qty };
      if (!this.addItemToSharedBank(vault, slice)) {
        sp.send({
          type: 'toast',
          text: `Account Shared Vault is full (${MAX_SHARED_BANK_SIZE}/${MAX_SHARED_BANK_SIZE})!`,
          tone: 'warning'
        });
        return;
      }
      item.quantity -= qty;
    } else {
      const movedCopy: ItemInstance = { ...structuredClone(item), id: generateId() };
      if (!this.addItemToSharedBank(vault, movedCopy)) {
        sp.send({
          type: 'toast',
          text: `Account Shared Vault is full (${MAX_SHARED_BANK_SIZE}/${MAX_SHARED_BANK_SIZE})!`,
          tone: 'warning'
        });
        return;
      }
      sp.state.inventory.splice(idx, 1);
    }

    sp.state.gold -= transferFee;
    sp.state.sharedBank = structuredClone(vault);
    this.persistPlayerEager(sp);
    this.persistSharedBank(vaultKey);
    this.recomputeVitals(sp.state, nowMs);
    sp.send({
      type: 'toast',
      text: `Deposited ${item.name}${qty > 1 ? ` ×${qty}` : ''} to Account Shared Vault (-${transferFee}g Transfer Fee).`,
      tone: 'success'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleSharedBankWithdraw(sp: ServerPlayer, itemId: string, rawQty: number | undefined, nowMs: number): void {
    if (!this.requireNearNpcRole(sp, 'banker', 'Vaultkeeper Cedric inside Valenhold Royal Bank')) return;
    const vaultKey = this.getSharedBankKey(sp.state);
    const vault = this.sharedBanks.get(vaultKey);
    if (!vault || vault.length === 0) return;
    const idx = vault.findIndex((i) => i.id === itemId);
    if (idx === -1) return;
    const item = vault[idx];
    const tpl = ITEM_TEMPLATES[item.templateId];
    const qty = tpl?.stackable
      ? Math.max(1, Math.min(item.quantity, Math.floor(Number(rawQty ?? item.quantity) || item.quantity)))
      : 1;
    const transferFee = getSharedVaultTransferFee(item, qty);
    if (sp.state.gold < transferFee) {
      sp.send({
        type: 'toast',
        text: `Need ${transferFee}g Royal Transfer Fee to withdraw ${item.name} from Account Shared Vault (you have ${sp.state.gold}g).`,
        tone: 'warning'
      });
      return;
    }

    if (qty < item.quantity && tpl?.stackable) {
      const slice: ItemInstance = { ...structuredClone(item), id: generateId(), quantity: qty };
      if (!this.addItemToInventory(sp.state, slice, false)) {
        this.notifyInventoryFull(sp, item.name, nowMs, true);
        return;
      }
      item.quantity -= qty;
    } else {
      const copy: ItemInstance = { ...structuredClone(item), id: generateId() };
      if (!this.addItemToInventory(sp.state, copy, false)) {
        this.notifyInventoryFull(sp, item.name, nowMs, true);
        return;
      }
      vault.splice(idx, 1);
    }

    sp.state.gold -= transferFee;
    sp.state.sharedBank = structuredClone(vault);
    this.persistPlayerEager(sp);
    this.persistSharedBank(vaultKey);
    this.recomputeVitals(sp.state, nowMs);
    sp.send({
      type: 'toast',
      text: `Withdrew ${item.name}${qty > 1 ? ` ×${qty}` : ''} from Account Shared Vault (-${transferFee}g Transfer Fee).`,
      tone: 'success'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleBankDepositBatch(sp: ServerPlayer, rawIds: string[], nowMs: number): void {
    if (!this.requireNearNpcRole(sp, 'banker', 'Vaultkeeper Cedric inside Valenhold Royal Bank')) return;
    if (!Array.isArray(rawIds) || rawIds.length === 0) return;
    const idSet = new Set(rawIds.filter((id): id is string => typeof id === 'string' && id.length > 0));
    if (idSet.size === 0) return;

    let movedStacks = 0;
    let movedUnits = 0;
    let skippedLocked = 0;
    let vaultFull = false;
    const remaining: ItemInstance[] = [];

    for (const item of sp.state.inventory) {
      if (!idSet.has(item.id)) {
        remaining.push(item);
        continue;
      }
      if (item.kind === 'quest') {
        remaining.push(item);
        continue;
      }
      if (item.locked) {
        skippedLocked += 1;
        remaining.push(item);
        continue;
      }
      if (this.addItemToBank(sp.state, item)) {
        movedStacks += 1;
        movedUnits += item.quantity;
      } else {
        vaultFull = true;
        remaining.push(item);
      }
    }

    sp.state.inventory = remaining;
    if (movedStacks === 0) {
      const maxSlots = getPlayerMaxBankSlots(sp.state);
      const triedQuestItem = Array.from(idSet).some((id) => this.isQuestInventoryItemId(sp.state, id));
      sp.send({
        type: 'toast',
        text: vaultFull
          ? `Bank Vault is full (${maxSlots}/${maxSlots})!`
          : triedQuestItem
            ? 'Quest items are kept in your Quest Items inventory and cannot be banked.'
            : skippedLocked > 0
              ? 'Selected items are locked — unlock them in Bag first.'
              : 'No selected items found to deposit.',
        tone: 'warning'
      });
      return;
    }

    sp.dirtySave = true;
    this.recomputeVitals(sp.state, nowMs);
    const suffixParts: string[] = [];
    if (skippedLocked > 0) suffixParts.push(`${skippedLocked} locked kept`);
    if (vaultFull) suffixParts.push('Vault full');
    const suffix = suffixParts.length > 0 ? ` (${suffixParts.join(', ')})` : '';
    sp.send({
      type: 'toast',
      text: `Deposited ${movedStacks} stack${movedStacks === 1 ? '' : 's'}${movedUnits > movedStacks ? ` (${movedUnits} items)` : ''} into Bank Vault${suffix}!`,
      tone: vaultFull ? 'info' : 'success'
    });
  }

  private handleBankDepositAll(sp: ServerPlayer, nowMs: number): void {
    if (!this.requireNearNpcRole(sp, 'banker', 'Vaultkeeper Cedric inside Valenhold Royal Bank')) return;
    let movedStacks = 0;
    let movedUnits = 0;
    let lockedKept = 0;
    let vaultFull = false;
    const remaining: ItemInstance[] = [];

    for (const item of sp.state.inventory) {
      if (item.kind === 'quest') {
        remaining.push(item);
        continue;
      }
      if (item.locked) {
        lockedKept += 1;
        remaining.push(item);
        continue;
      }
      if (this.addItemToBank(sp.state, item)) {
        movedStacks += 1;
        movedUnits += item.quantity;
      } else {
        vaultFull = true;
        remaining.push(item);
      }
    }

    sp.state.inventory = remaining;
    if (movedStacks === 0) {
      const maxSlots = getPlayerMaxBankSlots(sp.state);
      sp.send({
        type: 'toast',
        text: vaultFull
          ? `Bank Vault is full (${maxSlots}/${maxSlots})!`
          : lockedKept > 0
            ? `All ${lockedKept} Bag item${lockedKept === 1 ? ' is' : 's are'} locked.`
            : 'Your Backpack is already empty.',
        tone: 'info'
      });
      return;
    }

    sp.dirtySave = true;
    this.recomputeVitals(sp.state, nowMs);
    const suffixParts: string[] = [];
    if (lockedKept > 0) suffixParts.push(`${lockedKept} locked kept in Bag`);
    if (vaultFull) suffixParts.push('Vault full');
    const suffix = suffixParts.length > 0 ? ` (${suffixParts.join(', ')})` : '';
    sp.send({
      type: 'toast',
      text: `Deposited ${movedStacks} stack${movedStacks === 1 ? '' : 's'}${movedUnits > movedStacks ? ` (${movedUnits} items)` : ''} into Bank Vault${suffix}!`,
      tone: vaultFull ? 'info' : 'success'
    });
  }

  private handleBankWithdrawBatch(sp: ServerPlayer, rawIds: string[], nowMs: number): void {
    if (!this.requireNearNpcRole(sp, 'banker', 'Vaultkeeper Cedric inside Valenhold Royal Bank')) return;
    if (!Array.isArray(rawIds) || rawIds.length === 0) return;
    if (!sp.state.bank) sp.state.bank = [];
    const idSet = new Set(rawIds.filter((id): id is string => typeof id === 'string' && id.length > 0));
    if (idSet.size === 0) return;

    let movedStacks = 0;
    let movedUnits = 0;
    let bagFull = false;
    const remaining: ItemInstance[] = [];

    for (const item of sp.state.bank) {
      if (!idSet.has(item.id)) {
        remaining.push(item);
        continue;
      }
      const tpl = ITEM_TEMPLATES[item.templateId];
      const bankStacked = Boolean(tpl?.stackable || tpl?.kind === 'material');
      if (!tpl?.stackable && bankStacked && item.quantity > 0) {
        const freeSlots = Math.max(0, MAX_INVENTORY_SIZE - sp.state.inventory.length);
        const bagAdded = Math.min(item.quantity, freeSlots);
        for (let k = 0; k < bagAdded; k++) {
          this.addItemToInventory(
            sp.state,
            { ...structuredClone(item), id: k === 0 && item.quantity === 1 ? item.id : generateId(), quantity: 1 },
            false
          );
        }
        if (bagAdded > 0) {
          movedStacks += 1;
          movedUnits += bagAdded;
        }
        if (bagAdded < item.quantity) {
          bagFull = true;
          item.quantity -= bagAdded;
          remaining.push(item);
        }
        continue;
      }
      if (this.addItemToInventory(sp.state, item, false)) {
        movedStacks += 1;
        movedUnits += item.quantity;
      } else {
        bagFull = true;
        remaining.push(item);
      }
    }

    sp.state.bank = remaining;
    if (movedStacks === 0) {
      sp.send({
        type: 'toast',
        text: bagFull ? 'Your Backpack is full!' : 'No selected Vault items found to withdraw.',
        tone: 'warning'
      });
      return;
    }

    sp.dirtySave = true;
    this.recomputeVitals(sp.state, nowMs);
    sp.send({
      type: 'toast',
      text: `Withdrew ${movedStacks} stack${movedStacks === 1 ? '' : 's'}${movedUnits > movedStacks ? ` (${movedUnits} items)` : ''} to Backpack${bagFull ? ' (Backpack full)' : ''}!`,
      tone: bagFull ? 'info' : 'success'
    });
  }

  private handleBankDepositResources(sp: ServerPlayer, nowMs: number): void {
    if (!this.requireNearNpcRole(sp, 'banker', 'Vaultkeeper Cedric inside Valenhold Royal Bank')) return;
    let movedItems = 0;
    let movedFromPouches = 0;

    // 1. Empty all 3 Skill Resource Pouches (Angler's Creel, Miner's Ore Sack, Timber Harness) straight into infinite-stack Bank Vault!
    if (sp.state.resourcePouches) {
      for (const pouchKind of RESOURCE_POUCH_KINDS) {
        const bucket = sp.state.resourcePouches[pouchKind];
        if (!bucket) continue;
        for (const [tplId, qty] of Object.entries(bucket)) {
          if (!qty || qty <= 0) continue;
          const bankItem = createItemInstance(tplId, { id: generateId(), quantity: qty, rng: this.rng });
          if (this.addItemToBank(sp.state, bankItem)) {
            delete bucket[tplId];
            movedItems += qty;
            movedFromPouches += qty;
          }
        }
      }
    }

    // 2. Deposit all unlocked materials from Backpack into infinite-stack Bank Vault!
    const remaining: ItemInstance[] = [];
    for (const item of sp.state.inventory) {
      if (item.kind === 'material' && !item.locked) {
        if (this.addItemToBank(sp.state, item)) {
          movedItems += item.quantity;
          continue;
        }
      }
      remaining.push(item);
    }
    sp.state.inventory = remaining;

    if (movedItems === 0) {
      sp.send({ type: 'toast', text: 'No unlocked materials or pouch resources to deposit (or Vault is full).', tone: 'info' });
      return;
    }
    sp.dirtySave = true;
    this.recomputeVitals(sp.state, nowMs);
    const pouchNote = movedFromPouches > 0 ? ` (${movedFromPouches} from Pouches)` : '';
    sp.send({
      type: 'toast',
      text: `Deposited ${movedItems} raw resource${movedItems === 1 ? '' : 's'}${pouchNote} into Bank Vault!`,
      tone: 'success'
    });
  }

  private handleToolBeltStow(sp: ServerPlayer, itemId: string, nowMs: number): void {
    let item: ItemInstance | undefined;
    let fromWeaponSlot = false;
    const idx = sp.state.inventory.findIndex((i) => i.id === itemId);
    if (idx >= 0) {
      item = sp.state.inventory[idx];
    } else if (sp.state.equipment.weapon?.id === itemId) {
      item = sp.state.equipment.weapon;
      fromWeaponSlot = true;
    }
    if (!item) return;
    const slot = getToolBeltSlotForTemplate(item.templateId);
    if (!slot) {
      sp.send({ type: 'toast', text: 'Only gathering tools (Axes, Pickaxes, Fishing Tools) fit on your Tool Belt.', tone: 'warning' });
      return;
    }
    if (!sp.state.toolBelt) sp.state.toolBelt = {};
    const previous = sp.state.toolBelt[slot];
    if (fromWeaponSlot) {
      delete sp.state.equipment.weapon;
    } else {
      sp.state.inventory.splice(idx, 1);
    }
    if (previous) {
      sp.state.inventory.push(previous);
    }
    sp.state.toolBelt[slot] = item;
    sp.dirtySave = true;
    this.recomputeVitals(sp.state, nowMs);
    const meta = TOOL_BELT_SLOT_META[slot];
    sp.send({
      type: 'toast',
      text: previous
        ? `Belted ${item.name} (${meta.shortLabel}) — ${previous.name} returned to Backpack.`
        : `Belted ${item.name} to your Tool Belt (${meta.shortLabel}) — auto-drawn when skilling!`,
      tone: 'success'
    });
    this.dispatchQuestEvent(
      sp,
      this.getZoneForPlayer(sp),
      { kind: 'item_equipped', itemTemplateId: item.templateId, viaToolBelt: true },
      nowMs
    );
  }

  private handleToolBeltRemove(sp: ServerPlayer, slot: ToolBeltSlot, nowMs: number): void {
    const tool = sp.state.toolBelt?.[slot];
    if (!tool) return;
    if (sp.state.inventory.length >= MAX_INVENTORY_SIZE) {
      sp.send({ type: 'toast', text: `Backpack is full (${MAX_INVENTORY_SIZE}/${MAX_INVENTORY_SIZE}) — free 1 slot first.`, tone: 'warning' });
      return;
    }
    delete sp.state.toolBelt![slot];
    sp.state.inventory.push(tool);
    sp.dirtySave = true;
    this.recomputeVitals(sp.state, nowMs);
    sp.send({
      type: 'toast',
      text: `Moved ${tool.name} from Tool Belt to Backpack.`,
      tone: 'info'
    });
  }

  private handlePouchEmptyToBag(sp: ServerPlayer, pouch: ResourcePouchKind, nowMs: number): void {
    const meta = RESOURCE_POUCH_META[pouch];
    if (!meta) return;
    const bucket = sp.state.resourcePouches?.[pouch];
    if (!bucket || Object.keys(bucket).length === 0) {
      sp.send({ type: 'toast', text: `${meta.name} is already empty.`, tone: 'info' });
      return;
    }
    let moved = 0;
    for (const [tplId, qty] of Object.entries(bucket)) {
      if (!qty || qty <= 0) continue;
      let rem = qty;
      while (rem > 0 && sp.state.inventory.length < MAX_INVENTORY_SIZE) {
        const single = createItemInstance(tplId, { id: generateId(), quantity: 1, rng: this.rng });
        sp.state.inventory.push(single);
        rem -= 1;
        moved += 1;
      }
      if (rem <= 0) {
        delete bucket[tplId];
      } else {
        bucket[tplId] = rem;
        break;
      }
    }
    if (moved === 0) {
      sp.send({ type: 'toast', text: `Backpack is full (${MAX_INVENTORY_SIZE}/${MAX_INVENTORY_SIZE})!`, tone: 'warning' });
      return;
    }
    sp.dirtySave = true;
    this.recomputeVitals(sp.state, nowMs);
    sp.send({
      type: 'toast',
      text: `Moved ${moved} raw item${moved === 1 ? '' : 's'} from ${meta.name} to Backpack.`,
      tone: 'success'
    });
  }

  private handlePouchDepositBank(sp: ServerPlayer, pouch: ResourcePouchKind, nowMs: number): void {
    if (!this.requireNearNpcRole(sp, 'banker', 'Vaultkeeper Cedric inside Valenhold Royal Bank')) return;
    const meta = RESOURCE_POUCH_META[pouch];
    if (!meta) return;
    const bucket = sp.state.resourcePouches?.[pouch];
    if (!bucket || Object.keys(bucket).length === 0) {
      sp.send({ type: 'toast', text: `${meta.name} is already empty.`, tone: 'info' });
      return;
    }
    let moved = 0;
    for (const [tplId, qty] of Object.entries(bucket)) {
      if (!qty || qty <= 0) continue;
      const bankItem = createItemInstance(tplId, { id: generateId(), quantity: qty, rng: this.rng });
      if (this.addItemToBank(sp.state, bankItem)) {
        delete bucket[tplId];
        moved += qty;
      }
    }
    if (moved === 0) {
      sp.send({ type: 'toast', text: 'Bank Vault is full!', tone: 'warning' });
      return;
    }
    sp.dirtySave = true;
    this.recomputeVitals(sp.state, nowMs);
    sp.send({
      type: 'toast',
      text: `Deposited ${moved} raw item${moved === 1 ? '' : 's'} from ${meta.name} into Bank Vault!`,
      tone: 'success'
    });
  }

  private handlePouchWithdrawItem(
    sp: ServerPlayer,
    pouch: ResourcePouchKind,
    templateId: string,
    quantity: number | undefined,
    nowMs: number
  ): void {
    const meta = RESOURCE_POUCH_META[pouch];
    if (!meta) return;
    const bucket = sp.state.resourcePouches?.[pouch];
    const have = bucket?.[templateId] ?? 0;
    if (!bucket || have <= 0) {
      sp.send({ type: 'toast', text: `None left in ${meta.name}.`, tone: 'info' });
      return;
    }
    const desired = quantity !== undefined ? Math.max(1, Math.min(have, Math.floor(quantity))) : 1;
    let moved = 0;
    while (moved < desired && sp.state.inventory.length < MAX_INVENTORY_SIZE) {
      sp.state.inventory.push(createItemInstance(templateId, { id: generateId(), quantity: 1, rng: this.rng }));
      moved += 1;
    }
    if (moved === 0) {
      sp.send({ type: 'toast', text: `Backpack is full (${MAX_INVENTORY_SIZE}/${MAX_INVENTORY_SIZE})!`, tone: 'warning' });
      return;
    }
    const left = have - moved;
    if (left <= 0) delete bucket[templateId];
    else bucket[templateId] = left;

    const itemName = ITEM_TEMPLATES[templateId]?.name ?? templateId;
    sp.dirtySave = true;
    this.recomputeVitals(sp.state, nowMs);
    sp.send({
      type: 'toast',
      text: `Moved ${moved > 1 ? `${moved}× ` : ''}${itemName} to Backpack.`,
      tone: 'success'
    });
  }

  private handlePouchSellItem(
    sp: ServerPlayer,
    pouch: ResourcePouchKind,
    templateId: string,
    quantity: number | undefined,
    nowMs: number
  ): void {
    if (!this.requireNearShopNpc(sp)) return;
    const meta = RESOURCE_POUCH_META[pouch];
    const tpl = ITEM_TEMPLATES[templateId];
    if (!meta || !tpl) return;
    const bucket = sp.state.resourcePouches?.[pouch];
    const have = bucket?.[templateId] ?? 0;
    if (!bucket || have <= 0) {
      sp.send({ type: 'toast', text: `None left in ${meta.name}.`, tone: 'info' });
      return;
    }
    const sellQty = quantity !== undefined ? Math.max(1, Math.min(have, Math.floor(quantity))) : 1;
    const diaryMult = hasDiaryPerk(sp.state, 'valenhold_sell_bonus') ? 1.15 : 1;
    const unitValue = Math.max(1, Math.round(Math.max(1, tpl.sellValue) * diaryMult));
    const totalGold = unitValue * sellQty;

    const left = have - sellQty;
    if (left <= 0) delete bucket[templateId];
    else bucket[templateId] = left;

    const soldCopy = createItemInstance(templateId, { id: generateId(), quantity: sellQty, rng: this.rng });
    this.recordBuybackItem(sp, soldCopy, totalGold, nowMs);
    sp.state.gold += totalGold;
    sp.dirtySave = true;
    sp.send({
      type: 'toast',
      text: `Sold ${sellQty > 1 ? `${sellQty}× ` : ''}${tpl.name} from ${meta.shortName} for ${totalGold}g${diaryMult > 1 ? ' (+15% Diary Bonus)' : ''}.`,
      tone: 'info'
    });
    const pouchSellZone = this.getZoneForPlayer(sp);
    this.dispatchQuestEvent(
      sp,
      pouchSellZone,
      { kind: 'item_sold', itemTemplateId: templateId, goldEarned: totalGold },
      nowMs
    );
  }

  private handlePouchDropItem(
    sp: ServerPlayer,
    pouch: ResourcePouchKind,
    templateId: string,
    quantity: number | undefined,
    nowMs: number
  ): void {
    const meta = RESOURCE_POUCH_META[pouch];
    const tpl = ITEM_TEMPLATES[templateId];
    if (!meta || !tpl) return;
    if (tpl.kind === 'quest') {
      sp.send({ type: 'toast', text: `${tpl.name} is a quest item and cannot be dropped.`, tone: 'warning' });
      return;
    }
    const bucket = sp.state.resourcePouches?.[pouch];
    const have = bucket?.[templateId] ?? 0;
    if (!bucket || have <= 0) {
      sp.send({ type: 'toast', text: `None left in ${meta.name}.`, tone: 'info' });
      return;
    }
    const dropQty = quantity !== undefined ? Math.max(1, Math.min(have, Math.floor(quantity))) : 1;
    const left = have - dropQty;
    if (left <= 0) delete bucket[templateId];
    else bucket[templateId] = left;

    const droppedItem = createItemInstance(templateId, { id: generateId(), quantity: dropQty, rng: this.rng });
    const zone = this.getZoneForPlayer(sp);
    const pos = this.findDropGroundPosition(zone, sp.state.x, sp.state.y);
    const label = dropQty > 1 ? `${tpl.name} ×${dropQty}` : tpl.name;
    this.spawnGroundLoot(
      zone,
      pos.x,
      pos.y,
      {
        item: droppedItem,
        rarity: droppedItem.rarity,
        label,
        droppedById: sp.state.id
      },
      nowMs,
      GROUND_LOOT_TTL_MS
    );

    sp.dirtySave = true;
    this.recomputeVitals(sp.state, nowMs);
    this.emitEffect(zone.id, {
      kind: 'loot',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: pos.x,
      toY: pos.y,
      text: `Dropped ${label}`,
      color: '#cbd5e1',
      timestamp: nowMs
    });
    sp.send({
      type: 'toast',
      text: `Dropped ${label} from ${meta.shortName} (disappears in 1 min).`,
      tone: 'info'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handlePouchPackFromBag(
    sp: ServerPlayer,
    pouch: ResourcePouchKind,
    itemId: string | undefined,
    nowMs: number
  ): void {
    const meta = RESOURCE_POUCH_META[pouch];
    if (!meta) return;
    const skillLvl = sp.state.skills?.[meta.skillKey]?.level ?? 1;
    const { capacity } = getResourcePouchCapacity(skillLvl);
    const used = getResourcePouchUsed(sp.state.resourcePouches, pouch);
    if (used >= capacity) {
      sp.send({ type: 'toast', text: `${meta.name} is already full (${used}/${capacity})!`, tone: 'warning' });
      return;
    }

    let moved = 0;
    let movedItemName = '';
    if (itemId) {
      const idx = sp.state.inventory.findIndex((i) => i.id === itemId);
      if (idx === -1) return;
      const item = sp.state.inventory[idx];
      if (item.locked) {
        sp.send({ type: 'toast', text: `${item.name} is locked! Unlock it first.`, tone: 'warning' });
        return;
      }
      if (getResourcePouchKindForTemplate(item.templateId) !== pouch) {
        sp.send({ type: 'toast', text: `${item.name} does not fit in ${meta.name}.`, tone: 'warning' });
        return;
      }
      const stored = addToResourcePouch(sp.state, item.templateId, item.quantity);
      if (stored > 0) {
        moved = stored;
        movedItemName = item.name;
        if (stored >= item.quantity) {
          sp.state.inventory.splice(idx, 1);
        } else {
          item.quantity -= stored;
        }
      }
    } else {
      const remaining: ItemInstance[] = [];
      for (const item of sp.state.inventory) {
        if (!item.locked && getResourcePouchKindForTemplate(item.templateId) === pouch) {
          const stored = addToResourcePouch(sp.state, item.templateId, item.quantity);
          if (stored > 0) {
            moved += stored;
            if (!movedItemName) movedItemName = item.name;
            if (stored >= item.quantity) {
              continue;
            }
            item.quantity -= stored;
          }
        }
        remaining.push(item);
      }
      sp.state.inventory = remaining;
    }

    if (moved === 0) {
      sp.send({ type: 'toast', text: `No matching unlocked items in Backpack for ${meta.name}.`, tone: 'info' });
      return;
    }
    sp.dirtySave = true;
    this.recomputeVitals(sp.state, nowMs);
    sp.send({
      type: 'toast',
      text: itemId
        ? `Packed ${movedItemName} into ${meta.name}.`
        : `Packed ${moved} item${moved === 1 ? '' : 's'} from Backpack into ${meta.name}!`,
      tone: 'success'
    });
  }

  private handlePouchDepositItem(
    sp: ServerPlayer,
    pouch: ResourcePouchKind,
    templateId: string,
    quantity: number | undefined,
    nowMs: number
  ): void {
    if (!this.requireNearNpcRole(sp, 'banker', 'Vaultkeeper Cedric inside Valenhold Royal Bank')) return;
    const meta = RESOURCE_POUCH_META[pouch];
    if (!meta) return;
    const bucket = sp.state.resourcePouches?.[pouch];
    const have = bucket?.[templateId] ?? 0;
    if (!bucket || have <= 0) {
      sp.send({ type: 'toast', text: `None left in ${meta.name}.`, tone: 'info' });
      return;
    }
    const depositQty = quantity !== undefined ? Math.max(1, Math.min(have, Math.floor(quantity))) : have;
    const bankItem = createItemInstance(templateId, { id: generateId(), quantity: depositQty, rng: this.rng });
    if (!this.addItemToBank(sp.state, bankItem)) {
      sp.send({ type: 'toast', text: 'Bank Vault is full!', tone: 'warning' });
      return;
    }
    const left = have - depositQty;
    if (left <= 0) delete bucket[templateId];
    else bucket[templateId] = left;

    const itemName = ITEM_TEMPLATES[templateId]?.name ?? templateId;
    sp.dirtySave = true;
    this.recomputeVitals(sp.state, nowMs);
    sp.send({
      type: 'toast',
      text: `Deposited ${depositQty > 1 ? `${depositQty}× ` : ''}${itemName} from ${meta.shortName} into Bank Vault!`,
      tone: 'success'
    });
  }

  private handleBankSort(sp: ServerPlayer, nowMs: number): void {
    if (!this.requireNearNpcRole(sp, 'banker', 'Vaultkeeper Cedric inside Valenhold Royal Bank')) return;
    if (!sp.state.bank || sp.state.bank.length <= 1) {
      sp.send({ type: 'toast', text: 'Bank Vault is already tidy.', tone: 'info' });
      return;
    }
    sp.state.bank = sortPlayerInventory(sp.state.bank, sp.state.classId);
    sp.dirtySave = true;
    this.recomputeVitals(sp.state, nowMs);
    sp.send({
      type: 'toast',
      text: `Sorted Bank Vault (${sp.state.bank.length}/${getPlayerMaxBankSlots(sp.state)} stacks).`,
      tone: 'success'
    });
  }

  private handleBankQuickStack(sp: ServerPlayer, nowMs: number): void {
    if (!this.requireNearNpcRole(sp, 'banker', 'Vaultkeeper Cedric inside Valenhold Royal Bank')) return;
    if (!sp.state.bank) sp.state.bank = [];
    const existingBankTemplates = new Set(sp.state.bank.map((i) => i.templateId));
    if (existingBankTemplates.size === 0) {
      sp.send({ type: 'toast', text: 'Deposit at least one item first so Quick-Stack knows what to match.', tone: 'info' });
      return;
    }
    let movedStacks = 0;
    let movedUnits = 0;
    const remaining: ItemInstance[] = [];
    for (const item of sp.state.inventory) {
      if (!item.locked && existingBankTemplates.has(item.templateId)) {
        if (this.addItemToBank(sp.state, item)) {
          movedStacks += 1;
          movedUnits += item.quantity;
          continue;
        }
      }
      remaining.push(item);
    }
    sp.state.inventory = remaining;

    if (sp.state.resourcePouches) {
      for (const pouchKind of RESOURCE_POUCH_KINDS) {
        const bucket = sp.state.resourcePouches[pouchKind];
        if (!bucket) continue;
        for (const [tplId, qty] of Object.entries(bucket)) {
          if (!qty || qty <= 0 || !existingBankTemplates.has(tplId)) continue;
          const bankItem = createItemInstance(tplId, { id: generateId(), quantity: qty, rng: this.rng });
          if (this.addItemToBank(sp.state, bankItem)) {
            delete bucket[tplId];
            movedStacks += 1;
            movedUnits += qty;
          }
        }
      }
    }

    if (movedStacks === 0) {
      sp.send({ type: 'toast', text: 'No unlocked Bag or Pouch items matched existing Bank stacks.', tone: 'info' });
      return;
    }
    sp.dirtySave = true;
    this.recomputeVitals(sp.state, nowMs);
    sp.send({
      type: 'toast',
      text: `Quick-stacked ${movedUnits} item${movedUnits === 1 ? '' : 's'} (${movedStacks} stack${movedStacks === 1 ? '' : 's'}) into Bank Vault!`,
      tone: 'success'
    });
  }

  private handleSetSpells(sp: ServerPlayer, spellIds: string[]): void {
    if (!Array.isArray(spellIds)) return;
    const valid = spellIds
      .filter((id): id is string => typeof id === 'string')
      .filter((id, idx, arr) => arr.indexOf(id) === idx)
      .filter((id) => {
        const s = SPELLS[id];
        return s ? isSpellUnlockedForPlayer(sp.state, s) : false;
      })
      .slice(0, 3);

    if (valid.length === 0) return;
    const bars = normalizeActionBars(sp.state);
    const activeIdx = sp.state.activeActionBar ?? 0;
    bars[activeIdx] = [valid[0] ?? '', valid[1] ?? '', valid[2] ?? ''];
    syncEquippedFromActiveBar(sp.state);
    sp.dirtySave = true;
    sp.send({ type: 'toast', text: 'Updated your combat action bar.', tone: 'success' });
  }

  private handleSetBasicAttack(sp: ServerPlayer, attackId: string, nowMs: number): void {
    const atk = BASIC_ATTACKS[attackId];
    if (atk) {
      if (!isBasicAttackUnlockedForPlayer(sp.state, atk)) {
        const reqLabel =
          atk.jobTier === 2
            ? `2nd Job (Lv.${SUBCLASS_UNLOCK_LEVEL})`
            : atk.jobTier === 1
              ? `1st Job (Lv.${FIRST_JOB_UNLOCK_LEVEL})`
              : `Level ${atk.unlockLevel}`;
        sp.send({ type: 'toast', text: `${atk.name} requires ${reqLabel}.`, tone: 'warning' });
        return;
      }
      if (sp.state.basicAttackId === atk.id) return;
      sp.state.basicAttackId = atk.id;
      this.recomputeVitals(sp.state, nowMs);
      sp.dirtySave = true;
      sp.send({ type: 'toast', text: `Main Attack set to ${atk.name}!`, tone: 'success' });
      this.sendZoneSnapshotToPlayer(sp, nowMs);
      return;
    }

    const spDef = SPELLS[attackId];
    if (!spDef) {
      sp.send({ type: 'toast', text: 'Unknown main attack ability.', tone: 'warning' });
      return;
    }
    if (!isSpellBindableToMainAttack(spDef)) {
      sp.send({ type: 'toast', text: `${spDef.name} is a utility/buff skill and stays on your Action Bar.`, tone: 'warning' });
      return;
    }
    if (!isSpellUnlockedForPlayer(sp.state, spDef)) {
      const reqTier = getSpellJobTier(spDef);
      const reqLabel =
        reqTier === 2
          ? `2nd Job (Lv.${SUBCLASS_UNLOCK_LEVEL})`
          : reqTier === 1
            ? `1st Job (Lv.${FIRST_JOB_UNLOCK_LEVEL})`
            : `Level ${spDef.unlockLevel}`;
      sp.send({ type: 'toast', text: `${spDef.name} requires ${reqLabel}.`, tone: 'warning' });
      return;
    }
    if (sp.state.basicAttackId === spDef.id) return;
    sp.state.basicAttackId = spDef.id;
    this.recomputeVitals(sp.state, nowMs);
    sp.dirtySave = true;
    const autoNote = spDef.cooldownMs > 900 || spDef.mpCost > 0 ? ' (auto-weaves weapon swing on CD/OOM!)' : '!';
    sp.send({ type: 'toast', text: `Main Attack set to ${spDef.name}${autoNote}`, tone: 'success' });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleSetActionBars(sp: ServerPlayer, rawBars: string[][], activeIndex?: number): void {
    if (!Array.isArray(rawBars) || rawBars.length === 0) return;

    const jobTier = getPlayerJobTier(sp.state);
    const sanitized = rawBars.slice(0, MAX_ACTION_BARS).map((bar) => {
      const arr = Array.isArray(bar) ? bar : [];
      return Array.from({ length: ACTION_BAR_SLOTS }, (_, slotIdx) => {
        const entry = arr[slotIdx];
        return isValidActionBarSlot(entry, sp.state.classId, sp.state.level, sp.state.subClass, jobTier) ? entry : '';
      });
    });

    sp.state.actionBars = sanitized;
    const targetIdx =
      typeof activeIndex === 'number' && Number.isFinite(activeIndex)
        ? Math.floor(activeIndex)
        : sp.state.activeActionBar ?? 0;
    sp.state.activeActionBar = Math.max(0, Math.min(sanitized.length - 1, targetIdx));
    syncEquippedFromActiveBar(sp.state);
    sp.dirtySave = true;
    this.sendZoneSnapshotToPlayer(sp, Date.now());
  }

  private handleSetActiveActionBar(sp: ServerPlayer, index: number): void {
    const bars = normalizeActionBars(sp.state);
    if (!Number.isFinite(index)) return;
    const nextIdx = ((Math.floor(index) % bars.length) + bars.length) % bars.length;
    sp.state.activeActionBar = nextIdx;
    syncEquippedFromActiveBar(sp.state);
    sp.dirtySave = true;
    this.sendZoneSnapshotToPlayer(sp, Date.now());
  }

  private handleSetMovementSlots(sp: ServerPlayer, rawSlots: [string, string]): void {
    if (!Array.isArray(rawSlots)) return;
    const bars = normalizeActionBars(sp.state);
    const activeIdx = Math.max(0, Math.min(bars.length - 1, Math.floor(sp.state.activeActionBar ?? 0)));
    const jobTier = getPlayerJobTier(sp.state);
    const s0 = isValidActionBarSlot(rawSlots[0], sp.state.classId, sp.state.level, sp.state.subClass, jobTier)
      ? rawSlots[0]
      : '';
    const s1 = isValidActionBarSlot(rawSlots[1], sp.state.classId, sp.state.level, sp.state.subClass, jobTier)
      ? rawSlots[1]
      : '';
    bars[activeIdx][3] = s0;
    bars[activeIdx][4] = s1;
    sp.state.actionBars = bars;
    syncEquippedFromActiveBar(sp.state);
    sp.dirtySave = true;
    this.sendZoneSnapshotToPlayer(sp, Date.now());
  }

  private handleInteractNpc(sp: ServerPlayer, npcId: string, nowMs: number): void {
    const zone = this.getZoneForPlayer(sp);
    const npc = zone.map.npcs.find((n) => n.id === npcId);
    if (!npc) return;

    this.clearTarget(sp);
    if (chebyshevDistance(sp.state.x, sp.state.y, npc.x, npc.y) <= 2) {
      this.executeNpcInteraction(sp, npc, nowMs);
    } else {
      sp.pendingInteraction = { kind: 'npc', id: npc.id };
      sp.path = findPath(zone.map, sp.state.x, sp.state.y, npc.x, npc.y);
    }
  }

  private markNpcMetInternal(sp: ServerPlayer, npcId: string): boolean {
    if (!npcId) return false;
    if (!Array.isArray(sp.state.metNpcIds)) sp.state.metNpcIds = [];
    if (sp.state.metNpcIds.includes(npcId)) return false;
    sp.state.metNpcIds.push(npcId);
    sp.dirtySave = true;
    return true;
  }

  private handleMarkNpcMet(sp: ServerPlayer, npcId: string, nowMs: number): void {
    if (this.markNpcMetInternal(sp, npcId)) {
      this.sendZoneSnapshotToPlayer(sp, nowMs);
    }
  }

  private executeNpcInteraction(sp: ServerPlayer, npc: NpcState, nowMs: number): void {
    // Turn hero naturally to face the NPC they are conversing with!
    const dx = npc.x - sp.state.x;
    const dy = npc.y - sp.state.y;
    if (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05) {
      this.setPlayerAim(sp, dx, dy);
    }

    if (npc.role === 'quest_board') {
      sp.state.townBoard = ensureTownBoardState(sp.state.townBoard, nowMs);
      for (const quest of Object.values(QUEST_DEFINITIONS)) {
        const rec = getQuestProgress(sp.state, quest.id);
        if (rec.status !== 'in_progress') continue;
        const stage = quest.stages[rec.stage];
        if (stage?.objective.kind === 'talk_npc' && doesQuestNpcMatch(sp.state, stage.objective.npcId, npc.id)) {
          this.handleQuestDialogueAction(sp, npc.id, 'advance_quest', quest.id, nowMs);
        }
      }
      sp.send({ type: 'npc_open', npc });
      return;
    }
    const dialogue = buildNpcDialogue(sp.state, npc);
    if (dialogue) {
      sp.send({ type: 'npc_dialogue', payload: dialogue });
    } else if (
      (npc.id.startsWith('npc_tut_') && npc.role !== 'healer' && npc.role !== 'merchant') ||
      npc.id === 'npc_finn_boathouse'
    ) {
      const firstMeeting = buildServiceFirstMeetingDialogue(sp.state, npc);
      if (firstMeeting) {
        sp.send({
          type: 'npc_dialogue',
          payload: {
            ...firstMeeting,
            autoOpenService: false,
            choices: [{ id: 'close', label: 'See you around!', action: 'close', tone: 'primary' }]
          }
        });
      } else {
        const badgeLabel = npc.id === 'npc_finn_boathouse' ? "Barnaby's Boathouse" : 'Starfall Isle';
        const chatBeats = getNpcCasualChatBeats(
          { name: sp.state.name, classId: sp.state.classId },
          npc.id
        );
        sp.send({
          type: 'npc_dialogue',
          payload: {
            npc,
            greeting: npc.dialogue,
            questBadge: badgeLabel,
            chatBeats: chatBeats ?? undefined,
            choices: [
              ...(chatBeats && chatBeats.length > 0
                ? [
                    {
                      id: `chat_${npc.id}`,
                      label: `Chat with ${npc.name.split(' ')[1] ?? npc.name}`,
                      action: 'chat' as const,
                      tone: 'secondary' as const,
                      badge: badgeLabel,
                      conversation: chatBeats
                    }
                  ]
                : []),
              { id: 'close', label: 'See you around!', action: 'close', tone: 'primary' }
            ]
          }
        });
      }
    } else {
      const firstMeetingDialogue = buildServiceFirstMeetingDialogue(sp.state, npc) ?? undefined;
      this.executeNpcService(sp, npc, nowMs, firstMeetingDialogue);
    }
    if (isTutorialTownNpcId(npc.id)) {
      const zone = this.getZoneForPlayer(sp);
      this.advanceTutorialProgress(sp, zone, { kind: 'visit_town_npc', npcId: npc.id }, nowMs);
    }
  }

  private grantQuestSpecItems(
    sp: ServerPlayer,
    zone: ZoneRuntime,
    specs: QuestGrantedItemSpec[] | undefined,
    nowMs: number
  ): void {
    if (!specs || specs.length === 0) return;
    if (!sp.state.toolBelt) sp.state.toolBelt = {};
    for (const spec of specs) {
      const tpl = ITEM_TEMPLATES[spec.templateId];
      if (!tpl) continue;
      const qty = Math.max(1, spec.quantity ?? 1);
      const beltSlot = spec.slotIntoToolBelt ? getToolBeltSlotForTemplate(tpl.id) : null;
      if (beltSlot) {
        const currentTool = sp.state.toolBelt[beltSlot];
        const currentTier = currentTool ? ITEM_TEMPLATES[currentTool.templateId]?.toolTier ?? 0 : 0;
        const nextTier = tpl.toolTier ?? 1;
        if (!currentTool || currentTier < nextTier || currentTool.templateId === tpl.id) {
          const toolInst = createItemInstance(tpl.id, { id: generateId(), quantity: 1, rng: this.rng });
          sp.state.toolBelt[beltSlot] = toolInst;
          sp.send({
            type: 'toast',
            text: `Clipped ${tpl.name} onto your Tool Belt!`,
            tone: 'success'
          });
        }
        continue;
      }
      if (tpl.kind === 'quest') {
        const alreadyHasQuestItem = getOwnedQuestOrBagItemCount(sp.state, tpl.id) >= qty;
        if (alreadyHasQuestItem) continue;
        this.addQuestItem(sp.state, {
          id: tpl.id,
          templateId: tpl.id,
          questId: 'osrs_stage_grant',
          name: tpl.name,
          description: tpl.description,
          icon: tpl.icon,
          quantity: qty
        });
        sp.send({
          type: 'toast',
          text: `Quest Item Obtained: ${tpl.name}!`,
          tone: 'success'
        });
        continue;
      }
      const alreadyOwned =
        sp.state.inventory.some((i) => i.templateId === tpl.id) ||
        Object.values(sp.state.equipment).some((eq) => eq?.templateId === tpl.id) ||
        Object.values(sp.state.toolBelt ?? {}).some((tb) => tb?.templateId === tpl.id);
      if ((tpl.kind === 'equipment' || tpl.kind === 'tool') && alreadyOwned) continue;
      const inst = createItemInstance(tpl.id, { id: generateId(), quantity: qty, rng: this.rng });
      const added = this.addItemToInventory(sp.state, inst);
      if (!added) {
        this.spawnGroundLoot(zone, sp.state.x, sp.state.y, { item: inst, rarity: inst.rarity, label: inst.name }, nowMs);
        this.notifyInventoryFull(sp, inst.name, nowMs, true);
      } else {
        sp.send({
          type: 'toast',
          text: `Received ${qty > 1 ? `${qty}× ` : ''}${tpl.name}!`,
          tone: 'success'
        });
      }
    }
  }

  private executeNpcService(
    sp: ServerPlayer,
    npc: NpcState,
    nowMs: number,
    firstMeetingDialogue?: NpcDialoguePayload
  ): void {
    if (npc.role === 'healer') {
      sp.state.hp = sp.state.maxHp;
      sp.state.mp = sp.state.maxMp;
      this.emitEffect(sp.state.zoneId, {
        kind: 'heal',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        text: 'FULL RESTORE',
        color: '#6ee787',
        timestamp: nowMs
      });
      sp.send({ type: 'toast', text: `${npc.name}: Your HP & MP are fully restored!`, tone: 'success' });
      if (firstMeetingDialogue) {
        // Already healed above — close cleanly after intro without re-triggering open_service (duplicate heal/toast)!
        sp.send({
          type: 'npc_dialogue',
          payload: {
            ...firstMeetingDialogue,
            autoOpenService: false,
            choices: [{ id: 'close', label: 'Thank you!', action: 'close', tone: 'primary' }]
          }
        });
      }
      return;
    }
    if (npc.role === 'apothecary') {
      if (firstMeetingDialogue) {
        sp.send({ type: 'npc_open', npc, firstMeetingDialogue });
      } else {
        sp.send({ type: 'herblore_open', cauldronName: `${npc.name}'s Alchemy Cauldron` });
      }
      return;
    }
    if (npc.role === 'explorer' && npc.id === 'npc_eirik') {
      if (firstMeetingDialogue) {
        sp.send({ type: 'npc_open', npc, firstMeetingDialogue });
      } else {
        sp.send({ type: 'runecrafting_open', altarName: `${npc.name}'s Runic Altar` });
      }
      return;
    }
    if (npc.role === 'exchange_clerk') {
      this.sendMarketState(sp);
    }
    sp.send({ type: 'npc_open', npc, firstMeetingDialogue });
  }

  private handleQuestDialogueAction(
    sp: ServerPlayer,
    npcId: string,
    action: 'accept_quest' | 'advance_quest' | 'open_service',
    questId: string | undefined,
    nowMs: number,
    riddleOptionId?: string
  ): void {
    const zone = this.getZoneForPlayer(sp);
    const npc = zone.map.npcs.find((n) => n.id === npcId);
    if (!npc) return;
    if (chebyshevDistance(sp.state.x, sp.state.y, npc.x, npc.y) > 3) {
      sp.send({ type: 'toast', text: `Move closer to ${npc.name} to continue talking.`, tone: 'warning' });
      return;
    }

    this.markNpcMetInternal(sp, npc.id);

    if (action === 'open_service') {
      this.executeNpcService(sp, npc, nowMs);
      return;
    }

    if (!questId) return;
    const quest = QUEST_DEFINITIONS[questId];
    if (!quest) return;
    if (!sp.state.quests) sp.state.quests = {};

    if (action === 'accept_quest') {
      if (!doesQuestNpcMatch(sp.state, quest.startNpcId, npc.id)) return;
      if (getQuestStatus(sp.state, quest.id) !== 'not_started') return;
      const reqCheck = checkQuestRequirements(sp.state, quest);
      if (!reqCheck.met) {
        const unmet = reqCheck.checks
          .filter((c) => !c.met)
          .map((c) => c.label)
          .join(', ');
        sp.send({ type: 'toast', text: `Requirements not met: ${unmet}.`, tone: 'warning' });
        return;
      }

      const firstStageObj = quest.stages[0]?.objective;
      const startStage =
        quest.stages.length > 1 &&
        firstStageObj?.kind === 'talk_npc' &&
        doesQuestNpcMatch(sp.state, firstStageObj.npcId, npc.id)
          ? 1
          : 0;
      sp.state.quests[quest.id] = {
        status: 'in_progress',
        stage: startStage,
        counters: {},
        startedAt: nowMs
      };
      const isPriorityStory = quest.storyLine === 'main' || Boolean(quest.isTutorialQuest);
      addTrackedQuest(sp.state, quest.id, {
        front: isPriorityStory,
        replaceIfFull: isPriorityStory,
        nowMs
      });
      this.grantQuestSpecItems(sp, zone, quest.onAcceptItems, nowMs);
      if (startStage > 0 && quest.stages[0]?.id) {
        this.grantQuestSpecItems(sp, zone, quest.onStageItems?.[quest.stages[0].id], nowMs);
      }
      const autoToasts = this.autoSatisfyPreCompletedStages(sp);
      sp.dirtySave = true;

      this.emitEffect(zone.id, {
        kind: 'skillup',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        text: quest.isTutorialQuest
          ? 'STARFALL TRIAL!'
          : quest.storyLine === 'main'
            ? 'MAIN STORY STARTED!'
            : 'QUEST STARTED!',
        color: '#f6d365',
        timestamp: nowMs
      });
      const currentStageIdx = sp.state.quests[quest.id]?.stage ?? startStage;
      sp.send({
        type: 'toast',
        text: `Quest Started: ${quest.name} — ${quest.stages[currentStageIdx]?.objectiveLabel ?? quest.acceptDialogue.acceptedReply}`,
        tone: 'info'
      });
      for (const t of autoToasts) {
        sp.send({ type: 'toast', text: t.text, tone: t.tone });
      }
      this.sendZoneSnapshotToPlayer(sp, nowMs);
      return;
    }

    if (action === 'advance_quest') {
      const rec = getQuestProgress(sp.state, quest.id);
      if (rec.status !== 'in_progress') return;
      const stage = quest.stages[rec.stage];
      if (!stage) return;

      const obj = stage.objective;
      if (obj.kind === 'talk_npc') {
        if (!doesQuestNpcMatch(sp.state, obj.npcId, npc.id)) return;
        // Grant narrative quest items into the dedicated Quest Items inventory on intermediate hand-offs
        const stageQuestItemId =
          quest.id === 'quest_line_and_lure' && stage.id === 'bram_line'
            ? 'quest_waxed_twine'
            : quest.id === 'quest_woodsmans_edge' && stage.id === 'orin_head'
              ? 'quest_hatchet_head'
              : quest.id === 'quest_pick_and_spark' && stage.id === 'orin_pickhead'
                ? 'quest_pick_head'
                : quest.id === 'quest_msq_02_tools_of_trade' && stage.id === 'report_torin_ore'
                  ? 'quest_quarry_sample'
                  : null;
        if (stageQuestItemId && ITEM_TEMPLATES[stageQuestItemId]) {
          const qt = ITEM_TEMPLATES[stageQuestItemId];
          this.addQuestItem(sp.state, {
            id: qt.id,
            templateId: qt.id,
            questId: quest.id,
            name: qt.name,
            description: qt.description,
            icon: qt.icon,
            quantity: 1
          });
        }
        this.grantQuestSpecItems(sp, zone, quest.onStageItems?.[stage.id], nowMs);
        let orinStarterGiftToast: string | null = null;
        if (quest.id === 'quest_msq_01_valenhold_call' && stage.id === 'meet_orin_smithy') {
          const curWep = sp.state.equipment.weapon?.templateId ?? '';
          const isStillStarterStick =
            curWep === '' || curWep === 'wooden_stick' || curWep === 'toy_wand' || curWep === 'slingshot';
          const alreadyHasBronze = sp.state.inventory.some((i) =>
            ['starfall_bronze_sword', 'starfall_oak_shortbow', 'starfall_bronze_staff'].includes(i.templateId)
          );
          if (isStillStarterStick && !alreadyHasBronze) {
            this.grantQuestSpecItems(
              sp,
              zone,
              [
                { templateId: 'copper_ore', quantity: 4 },
                { templateId: 'oak_log', quantity: 2 }
              ],
              nowMs
            );
            orinStarterGiftToast =
              "Orin tossed 4× Copper Ore & 2× Oak Logs into your Resource Pouches — step to Orin's Anvil right beside him to smelt 2 Bronze Bars, forge your first Bronze Weapon, and equip it right away!";
          }
        }
        if (rec.stage + 1 >= quest.stages.length) {
          this.completeQuest(sp, zone, quest, nowMs);
        } else {
          rec.stage += 1;
          sp.state.quests[quest.id] = rec;
          const autoToasts = this.autoSatisfyPreCompletedStages(sp);
          sp.dirtySave = true;
          const nextStage = quest.stages[rec.stage];
          sp.send({ type: 'toast', text: `${npc.name}: ${obj.npcReply}`, tone: 'info' });
          sp.send({
            type: 'toast',
            text: `Quest Updated (${quest.name}): ${nextStage.objectiveLabel}`,
            tone: 'success'
          });
          if (orinStarterGiftToast) {
            sp.send({ type: 'toast', text: orinStarterGiftToast, tone: 'success' });
          }
          for (const t of autoToasts) {
            sp.send({ type: 'toast', text: t.text, tone: t.tone });
          }
          this.sendZoneSnapshotToPlayer(sp, nowMs);
        }
        return;
      }

      if (obj.kind === 'dialogue_riddle') {
        if (!doesQuestNpcMatch(sp.state, obj.npcId, npc.id)) return;
        const chosen = obj.options.find((o) => o.id === riddleOptionId) ?? obj.options[0];
        if (!chosen) return;
        if (chosen.requiredItemId) {
          const owned = getOwnedQuestOrBagItemCount(sp.state, chosen.requiredItemId);
          if (owned < 1) {
            const reqName = ITEM_TEMPLATES[chosen.requiredItemId]?.name ?? chosen.requiredItemId;
            sp.send({
              type: 'toast',
              text: `You need 1× ${reqName} to choose that option!`,
              tone: 'warning'
            });
            return;
          }
        }
        if (!chosen.correct) {
          sp.send({ type: 'toast', text: `${npc.name}: ${chosen.reply}`, tone: 'warning' });
          return;
        }
        if (chosen.requiredItemId && chosen.consumeItem) {
          this.consumeMaterial(sp.state, chosen.requiredItemId, 1);
        }
        this.grantQuestSpecItems(sp, zone, quest.onStageItems?.[stage.id], nowMs);
        if (rec.stage + 1 >= quest.stages.length) {
          sp.send({ type: 'toast', text: `${npc.name}: ${chosen.reply}`, tone: 'info' });
          this.completeQuest(sp, zone, quest, nowMs);
        } else {
          rec.stage += 1;
          sp.state.quests[quest.id] = rec;
          const autoToasts = this.autoSatisfyPreCompletedStages(sp);
          sp.dirtySave = true;
          const nextStage = quest.stages[rec.stage];
          sp.send({ type: 'toast', text: `${npc.name}: ${chosen.reply}`, tone: 'info' });
          sp.send({
            type: 'toast',
            text: `Quest Updated (${quest.name}): ${nextStage.objectiveLabel}`,
            tone: 'success'
          });
          for (const t of autoToasts) {
            sp.send({ type: 'toast', text: t.text, tone: t.tone });
          }
          this.sendZoneSnapshotToPlayer(sp, nowMs);
        }
        return;
      }

      if (obj.kind === 'deliver_item') {
        if (!doesQuestNpcMatch(sp.state, obj.npcId, npc.id)) return;
        const owned = getOwnedQuestOrBagItemCount(sp.state, obj.itemTemplateId);
        if (owned < obj.count) {
          sp.send({ type: 'toast', text: obj.missingHint, tone: 'warning' });
          return;
        }
        if (obj.consume !== false) {
          this.consumeMaterial(sp.state, obj.itemTemplateId, obj.count);
        }
        this.grantQuestSpecItems(sp, zone, quest.onStageItems?.[stage.id], nowMs);
        if (rec.stage + 1 >= quest.stages.length) {
          this.completeQuest(sp, zone, quest, nowMs);
        } else {
          rec.stage += 1;
          sp.state.quests[quest.id] = rec;
          const autoToasts = this.autoSatisfyPreCompletedStages(sp);
          sp.dirtySave = true;
          const nextStage = quest.stages[rec.stage];
          sp.send({ type: 'toast', text: `${npc.name}: ${obj.npcReply}`, tone: 'info' });
          sp.send({
            type: 'toast',
            text: `Quest Updated (${quest.name}): ${nextStage.objectiveLabel}`,
            tone: 'success'
          });
          for (const t of autoToasts) {
            sp.send({ type: 'toast', text: t.text, tone: t.tone });
          }
          this.sendZoneSnapshotToPlayer(sp, nowMs);
        }
      }
    }
  }

  private handleInteractQuestProp(sp: ServerPlayer, propId: string, nowMs: number): void {
    const zone = this.getZoneForPlayer(sp);
    const prop = QUEST_WORLD_PROP_BY_ID[propId];
    if (!prop || prop.zoneId !== zone.id) return;
    if (chebyshevDistance(sp.state.x, sp.state.y, prop.x, prop.y) > 3) {
      sp.send({ type: 'toast', text: `Move closer to inspect ${prop.name}.`, tone: 'warning' });
      return;
    }

    sp.state.dir = this.directionToward(sp.state.x, sp.state.y, prop.x, prop.y);

    // Find an active OSRS quest stage hook matching this prop
    const activeHook = prop.hooks.find((h) => {
      const rec = getQuestProgress(sp.state, h.questId);
      if (rec.status !== 'in_progress') return false;
      const def = QUEST_DEFINITIONS[h.questId];
      return def?.stages[rec.stage]?.id === h.stageId;
    });

    if (!activeHook) {
      sp.send({ type: 'toast', text: `${prop.name}: ${prop.examineText}`, tone: 'info' });
      return;
    }

    if (activeHook.reqSkill && activeHook.reqSkillLevel) {
      const curSkillLvl = sp.state.skills[activeHook.reqSkill]?.level ?? 1;
      if (curSkillLvl < activeHook.reqSkillLevel) {
        sp.send({
          type: 'toast',
          text: activeHook.missingHint ?? `Requires ${activeHook.reqSkill} Lv.${activeHook.reqSkillLevel}.`,
          tone: 'warning'
        });
        return;
      }
    }

    const reqPrimaryQty = Math.max(1, activeHook.requiredItemQty ?? 1);
    if (activeHook.requiredItemId) {
      const ownedPrimary = getOwnedQuestOrBagItemCount(sp.state, activeHook.requiredItemId);
      if (ownedPrimary < reqPrimaryQty) {
        sp.send({
          type: 'toast',
          text:
            activeHook.missingHint ??
            `You need ${reqPrimaryQty}× ${ITEM_TEMPLATES[activeHook.requiredItemId]?.name ?? activeHook.requiredItemId}.`,
          tone: 'warning'
        });
        return;
      }
    }

    const reqSecondaryQty = Math.max(1, activeHook.secondaryItemQty ?? 1);
    if (activeHook.secondaryItemId) {
      const ownedSecondary = getOwnedQuestOrBagItemCount(sp.state, activeHook.secondaryItemId);
      if (ownedSecondary < reqSecondaryQty) {
        sp.send({
          type: 'toast',
          text:
            activeHook.missingHint ??
            `You need ${reqSecondaryQty}× ${ITEM_TEMPLATES[activeHook.secondaryItemId]?.name ?? activeHook.secondaryItemId}.`,
          tone: 'warning'
        });
        return;
      }
    }

    if (activeHook.consumeItems) {
      if (activeHook.requiredItemId) {
        this.consumeMaterial(sp.state, activeHook.requiredItemId, reqPrimaryQty);
      }
      if (activeHook.secondaryItemId) {
        this.consumeMaterial(sp.state, activeHook.secondaryItemId, reqSecondaryQty);
      }
    }

    if (activeHook.grantItemId && ITEM_TEMPLATES[activeHook.grantItemId]) {
      const grantTpl = ITEM_TEMPLATES[activeHook.grantItemId];
      const grantQty = Math.max(1, activeHook.grantItemQty ?? 1);
      if (grantTpl.kind === 'quest') {
        if (getOwnedQuestOrBagItemCount(sp.state, grantTpl.id) < grantQty) {
          this.addQuestItem(sp.state, {
            id: grantTpl.id,
            templateId: grantTpl.id,
            questId: activeHook.questId,
            name: grantTpl.name,
            description: grantTpl.description,
            icon: grantTpl.icon,
            quantity: grantQty
          });
        }
      } else {
        const inst = createItemInstance(grantTpl.id, { id: generateId(), quantity: grantQty, rng: this.rng });
        if (!this.addItemToInventory(sp.state, inst)) {
          this.spawnGroundLoot(zone, sp.state.x, sp.state.y, { item: inst, rarity: inst.rarity, label: inst.name }, nowMs);
        }
      }
    }

    if (activeHook.setFlag) {
      if (!sp.state.questFlags) sp.state.questFlags = {};
      sp.state.questFlags[activeHook.setFlag] = true;
    }

    this.emitEffect(zone.id, {
      kind: 'skillup',
      fromX: prop.x,
      fromY: prop.y,
      toX: prop.x,
      toY: prop.y - 0.5,
      text: activeHook.effectText,
      color: activeHook.effectColor,
      timestamp: nowMs
    });
    sp.send({ type: 'toast', text: activeHook.toastText, tone: 'success' });

    sp.dirtySave = true;
    this.dispatchQuestEvent(sp, zone, { kind: 'prop_interacted', propId: prop.id }, nowMs);
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private completeQuest(sp: ServerPlayer, zone: ZoneRuntime, quest: QuestDefinition, nowMs: number): void {
    if (!sp.state.quests) sp.state.quests = {};
    const prev = sp.state.quests[quest.id];
    sp.state.quests[quest.id] = {
      status: 'completed',
      stage: quest.stages.length,
      counters: prev?.counters,
      startedAt: prev?.startedAt ?? nowMs,
      completedAt: nowMs
    };
    if (Array.isArray(sp.state.questItems) && sp.state.questItems.length > 0) {
      const stageGrantedIds = new Set(
        Object.values(quest.onStageItems ?? {})
          .flat()
          .map((s) => s.templateId)
      );
      sp.state.questItems = sp.state.questItems.filter(
        (qi) => qi.questId !== quest.id && !(qi.templateId && stageGrantedIds.has(qi.templateId))
      );
    }
    removeTrackedQuest(sp.state, quest.id);
    if (
      quest.nextQuestId &&
      QUEST_DEFINITIONS[quest.nextQuestId] &&
      getQuestStatus(sp.state, quest.nextQuestId) === 'not_started'
    ) {
      const nextIsMain = quest.storyLine === 'main';
      if (nextIsMain || getTrackedQuestIds(sp.state).length === 0) {
        addTrackedQuest(sp.state, quest.nextQuestId, {
          front: nextIsMain,
          replaceIfFull: nextIsMain,
          nowMs
        });
      }
    }

    const rw = quest.rewards;
    if (rw.gold && rw.gold > 0) {
      sp.state.gold += rw.gold;
    }
    const questXpAwarded = rw.xp && rw.xp > 0 ? this.scaleCharXp(rw.xp, sp.state) : 0;
    if (questXpAwarded > 0) {
      const { leveledUp } = grantCharacterXp(sp.state, questXpAwarded);
      if (leveledUp) {
        this.emitEffect(zone.id, {
          kind: 'levelup',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: sp.state.x,
          toY: sp.state.y,
          text: `LEVEL ${sp.state.level}!`,
          color: '#ffd54f',
          timestamp: nowMs
        });
      }
    }

    const grantedSkillXp: Array<{ skill: string; xp: number }> = [];
    if (rw.skillXp) {
      for (const [skillKey, xpVal] of Object.entries(rw.skillXp) as Array<[keyof PlayerState['skills'], number]>) {
        if (!xpVal || xpVal <= 0) continue;
        let actualSkillXp: number;
        if (
          skillKey === 'fishing' ||
          skillKey === 'woodcutting' ||
          skillKey === 'cooking' ||
          skillKey === 'mining' ||
          skillKey === 'smithing' ||
          skillKey === 'herblore' ||
          skillKey === 'runecrafting'
        ) {
          actualSkillXp = this.grantLifeSkillXp(sp, zone, skillKey, xpVal, nowMs);
        } else {
          actualSkillXp = this.scaleSkillXp(xpVal, sp.state);
          grantSkillXp(sp.state.skills[skillKey], actualSkillXp);
        }
        grantedSkillXp.push({ skill: skillKey, xp: actualSkillXp });
      }
    }

    const grantedItems: Array<{ templateId: string; name: string; quantity: number }> = [];
    const rewardItems = [
      ...(rw.items ?? []),
      ...(rw.classItems?.[sp.state.classId] ?? [])
    ];
    for (const entry of rewardItems) {
      const qty = entry.quantity ?? 1;
      const tpl = ITEM_TEMPLATES[entry.templateId];
      if (!tpl) continue;
      const inst = createItemInstance(entry.templateId, { id: generateId(), quantity: qty, rng: this.rng });
      const added = this.addItemToInventory(sp.state, inst);
      if (!added) {
        this.spawnGroundLoot(zone, sp.state.x, sp.state.y, { item: inst, rarity: inst.rarity, label: inst.name }, nowMs);
        this.notifyInventoryFull(sp, inst.name, nowMs, true);
      }
      grantedItems.push({ templateId: tpl.id, name: tpl.name, quantity: qty });
    }

    const unlockLabels = (rw.unlocks ?? []).map((id) => getQuestUnlockLabel(id));

    // Special milestone reward for 1st Job Trial: promote to 1st Job first, then award & auto-equip Rare class weapon if stronger!
    if (quest.id === 'quest_first_job_trial') {
      const cls = CLASS_DEFS[sp.state.classId];
      if (sp.state.level >= FIRST_JOB_UNLOCK_LEVEL && getPlayerJobTier(sp.state) < 1) {
        this.handleAdvanceFirstJob(sp, nowMs);
        unlockLabels.push(`Promoted to 1st Job: ${cls.name}!`);
      } else if (getPlayerJobTier(sp.state) < 1) {
        unlockLabels.push(`1st Job Endorsed — reach Lv.${FIRST_JOB_UNLOCK_LEVEL} to advance to ${cls.name}!`);
      }
      const trialWeaponTplId =
        sp.state.classId === 'knight'
          ? 'valen_greatsword'
          : sp.state.classId === 'wizard'
            ? 'frostweave_spire'
            : 'windrunner_longbow';
      const trialTpl = ITEM_TEMPLATES[trialWeaponTplId];
      if (trialTpl) {
        const trialWeapon = createItemInstance(trialWeaponTplId, {
          id: generateId(),
          rarity: 'rare',
          rng: this.rng
        });
        const primaryScore = (it: ItemInstance) => {
          const st = getEffectiveItemStats(it);
          return sp.state.classId === 'wizard' ? (st.magic ?? 0) : (st.attack ?? 0);
        };
        const heldWeapon = sp.state.equipment.weapon;
        const canEquipNow =
          getPlayerJobTier(sp.state) >= (trialTpl.requiredJobTier ?? 0) &&
          sp.state.level >= (trialTpl.minLevel ?? 1) &&
          (!heldWeapon || primaryScore(trialWeapon) > primaryScore(heldWeapon));
        if (canEquipNow) {
          if (heldWeapon && !this.addItemToInventory(sp.state, heldWeapon)) {
            this.spawnGroundLoot(
              zone,
              sp.state.x,
              sp.state.y,
              { item: heldWeapon, rarity: heldWeapon.rarity, label: heldWeapon.name },
              nowMs
            );
          }
          sp.state.equipment.weapon = trialWeapon;
          grantedItems.push({ templateId: trialTpl.id, name: `${trialTpl.name} (Rare, Equipped!)`, quantity: 1 });
        } else {
          const added = this.addItemToInventory(sp.state, trialWeapon);
          if (!added) {
            this.spawnGroundLoot(
              zone,
              sp.state.x,
              sp.state.y,
              { item: trialWeapon, rarity: trialWeapon.rarity, label: trialWeapon.name },
              nowMs
            );
            this.notifyInventoryFull(sp, trialWeapon.name, nowMs, true);
          }
          grantedItems.push({ templateId: trialTpl.id, name: `${trialTpl.name} (Rare)`, quantity: 1 });
        }
      }
    }
    if (rw.rewardMountId) {
      this.grantMountUnlock(sp, zone, rw.rewardMountId, quest.name, nowMs, false);
      const mountDef = MOUNT_DEFS[rw.rewardMountId];
      if (mountDef) {
        unlockLabels.push(`Mount: ${mountDef.name} (+${Math.round(mountDef.speedBonus * 100)}% Move Speed)`);
      }
    }
    if (!sp.state.questItems) sp.state.questItems = [];
    // Clear any temporary quest-step items tied to this quest before storing its permanent seal
    sp.state.questItems = sp.state.questItems.filter((qi) => qi.questId !== quest.id || qi.id.startsWith('seal_'));
    const keepsakeId = `seal_${quest.id}`;
    if (!sp.state.questItems.some((qi) => qi.id === keepsakeId)) {
      this.addQuestItem(sp.state, {
        id: keepsakeId,
        questId: quest.id,
        name: `${quest.name} Seal`,
        description: `Proof of completing "${quest.name}". Stored safely in your Quest Items inventory (cannot be banked).`,
        icon: quest.category === 'exploration' ? 'starlight_pendant' : 'safe_charm',
        quantity: 1
      });
    }
    const qpTotals = getPlayerQuestPoints(sp.state);
    this.awardGuildContribution(sp, 40, nowMs);
    sp.dirtySave = true;

    this.emitEffect(zone.id, {
      kind: 'levelup',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: sp.state.x,
      toY: sp.state.y,
      text: 'QUEST COMPLETE!',
      color: '#6ee787',
      timestamp: nowMs
    });

    if (quest.id === STARFALL_FINAL_QUEST_ID) {
      if (sp.state.tutorial && !sp.state.tutorial.completed) {
        sp.state.tutorial.step = 'depart';
      }
      unlockLabels.push('Valenhold Sailboat unlocked on the East Pier!');
    }

    const event: QuestCompleteEvent = {
      questId: quest.id,
      questName: quest.name,
      difficulty: quest.difficulty,
      questPoints: quest.questPoints,
      totalQuestPoints: qpTotals.earned,
      gold: rw.gold,
      xp: questXpAwarded || rw.xp,
      items: grantedItems,
      skillXp: grantedSkillXp,
      unlockLabels,
      completionSummary: quest.completionSummary
    };

    sp.send({ type: 'quest_complete', event });
    if (!quest.isTutorialQuest) {
      this.awardGuildContribution(sp, 25, nowMs);
      this.recordGuildMilestone(sp, 'questsCompleted', 1, nowMs);
    }
    sp.send({
      type: 'toast',
      text: quest.isTutorialQuest
        ? `Starfall Trial Complete: ${quest.name}!`
        : `Quest Complete: ${quest.name}! (+${quest.questPoints} QP)`,
      tone: 'success'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private autoSatisfyPreCompletedStages(sp: ServerPlayer): Array<{ text: string; tone: 'info' | 'success' }> {
    const extraToasts: Array<{ text: string; tone: 'info' | 'success' }> = [];
    if (!sp.state.quests) return extraToasts;
    for (const [questId, rec] of Object.entries(sp.state.quests)) {
      if (rec.status !== 'in_progress') continue;
      const def = QUEST_DEFINITIONS[questId];
      if (!def) continue;
      let guard = 0;
      while (rec.stage + 1 < def.stages.length && guard < 4) {
        guard += 1;
        const stage = def.stages[rec.stage];
        const obj = stage?.objective;
        if (!obj) break;
        let alreadyDone = false;
        if (obj.kind === 'equip_item') {
          const matchesEquip = (tplId: string): boolean => {
            const singleOk = !obj.itemTemplateId || tplId === obj.itemTemplateId;
            const multiOk = !obj.itemTemplateIds || obj.itemTemplateIds.includes(tplId);
            return singleOk && multiOk;
          };
          const inBelt = Object.values(sp.state.toolBelt ?? {}).some((tb) => Boolean(tb && matchesEquip(tb.templateId)));
          const inEquip = Object.values(sp.state.equipment).some((eq) => Boolean(eq && matchesEquip(eq.templateId)));
          alreadyDone = obj.requireToolBelt ? inBelt : inEquip || inBelt;
        } else if (obj.kind === 'bind_quick_consumable') {
          const matchesBind = (tplId: string): boolean => {
            if (!tplId) return false;
            const singleOk = !obj.itemTemplateId || tplId === obj.itemTemplateId;
            const multiOk = !obj.itemTemplateIds || obj.itemTemplateIds.includes(tplId);
            return singleOk && multiOk;
          };
          alreadyDone = Boolean(sp.state.quickConsumables?.some((tplId) => matchesBind(tplId)));
        } else if (obj.kind === 'use_item') {
          const targetIds = [
            ...(obj.itemTemplateId ? [obj.itemTemplateId] : []),
            ...(obj.itemTemplateIds ?? [])
          ];
          const buffIds = new Set(
            targetIds.map((id) => ITEM_TEMPLATES[id]?.foodBuff?.id).filter((id): id is string => Boolean(id))
          );
          if (buffIds.size > 0) {
            alreadyDone = sp.state.buffs.some((b) => buffIds.has(b.id));
          }
        } else if (obj.kind === 'spend_sp') {
          const spentSp = Object.values(sp.state.skillRanks ?? {}).reduce((s, r) => s + (r || 0), 0);
          alreadyDone = spentSp > 0 && Math.floor(sp.state.unspentSp ?? 0) <= 0;
        } else if (obj.kind === 'spend_ap') {
          const core = getPlayerCoreStats(sp.state);
          const spentAp =
            Math.max(0, core.str - DEFAULT_CORE_STATS.str) +
            Math.max(0, core.dex - DEFAULT_CORE_STATS.dex) +
            Math.max(0, core.int - DEFAULT_CORE_STATS.int) +
            Math.max(0, core.vit - DEFAULT_CORE_STATS.vit);
          alreadyDone = spentAp > 0 && Math.floor(sp.state.unspentAp ?? 0) <= 0;
        }
        if (!alreadyDone) break;
        rec.stage += 1;
        const nextStage = def.stages[rec.stage];
        extraToasts.push({
          text: `Quest Updated (${def.name}): ${nextStage.objectiveLabel}`,
          tone: 'success'
        });
      }
    }
    return extraToasts;
  }

  private dispatchQuestEvent(
    sp: ServerPlayer,
    zone: ZoneRuntime,
    event: QuestWorldEvent,
    nowMs: number
  ): void {
    // Also advance any active Town Quest Board contracts matching this gameplay action!
    if (event.kind === 'monster_kill') {
      this.recordTownBoardEvent(
        sp,
        zone,
        { kind: 'monster_kill', monsterTemplateId: event.monsterTemplateId, zoneId: event.zoneId, rng: this.rng },
        nowMs
      );
    } else if (event.kind === 'fish_caught') {
      this.recordTownBoardEvent(sp, zone, { kind: 'fish_caught', fishTemplateId: event.fishTemplateId, zoneId: event.zoneId }, nowMs);
    } else if (event.kind === 'tree_chopped') {
      this.recordTownBoardEvent(sp, zone, { kind: 'tree_chopped', logTemplateId: event.logTemplateId, zoneId: event.zoneId }, nowMs);
    } else if (event.kind === 'ore_mined') {
      this.recordTownBoardEvent(sp, zone, { kind: 'ore_mined', oreTemplateId: event.oreTemplateId, zoneId: event.zoneId }, nowMs);
    } else if (event.kind === 'herb_gathered') {
      this.recordTownBoardEvent(sp, zone, { kind: 'herb_gathered', herbTemplateId: event.herbTemplateId, zoneId: event.zoneId }, nowMs);
    } else if (event.kind === 'recipe_cooked') {
      this.recordTownBoardEvent(sp, zone, { kind: 'recipe_cooked', outputTemplateId: event.outputTemplateId }, nowMs);
    } else if (event.kind === 'item_smithed') {
      this.recordTownBoardEvent(sp, zone, { kind: 'item_smithed', outputTemplateId: event.outputTemplateId }, nowMs);
    } else if (event.kind === 'elixir_brewed') {
      this.recordTownBoardEvent(sp, zone, { kind: 'elixir_brewed', outputTemplateId: event.outputTemplateId }, nowMs);
    } else if (event.kind === 'rune_crafted') {
      this.recordTownBoardEvent(sp, zone, { kind: 'rune_crafted', outputTemplateId: event.outputTemplateId }, nowMs);
    }

    const prevHearthStage =
      sp.state.quests?.quest_era1_hearth_and_hunt?.status === 'in_progress'
        ? sp.state.quests.quest_era1_hearth_and_hunt.stage
        : -1;
    const res = applyQuestEvent(sp.state, event);
    const nextHearthStage =
      sp.state.quests?.quest_era1_hearth_and_hunt?.status === 'in_progress'
        ? sp.state.quests.quest_era1_hearth_and_hunt.stage
        : -1;
    if (prevHearthStage === 0 && nextHearthStage >= 1) {
      const hasHaunch = sp.state.inventory.some((it) => it.templateId === 'wild_boar_haunch' && it.quantity > 0);
      if (!hasHaunch) {
        this.grantQuestSpecItems(sp, zone, [{ templateId: 'wild_boar_haunch', quantity: 1 }], nowMs);
        res.toasts.push({
          text: 'Carved 1× Wild Boar Haunch for your Hearty Boar Roast!',
          tone: 'success'
        });
      }
    }
    const autoToasts = res.changed ? this.autoSatisfyPreCompletedStages(sp) : [];
    if (!res.changed && autoToasts.length === 0) return;
    sp.dirtySave = true;
    for (const toast of [...res.toasts, ...autoToasts]) {
      sp.send({ type: 'toast', text: toast.text, tone: toast.tone });
    }
    this.emitEffect(zone.id, {
      kind: 'skillup',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: sp.state.x,
      toY: sp.state.y,
      text: 'QUEST PROGRESS',
      color: '#f6d365',
      timestamp: nowMs
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleInteractObelisk(sp: ServerPlayer, obeliskId: string, nowMs: number): void {
    const zone = this.getZoneForPlayer(sp);
    const obelisk = zone.obelisks.find((o) => o.id === obeliskId);
    if (!obelisk) return;
    // Allow re-interacting with weight plates, arbiter, and solved star tiles (so teammates can leapfrog!)
    const reusable =
      obelisk.kind === 'weight_plate' || obelisk.kind === 'arbiter' || obelisk.kind === 'star_tile';
    if (obelisk.activated && !reusable) return;

    this.clearTarget(sp);
    // The Stage 5 Astrolabe Arbiter resonates across the chamber so 3 players can stay on their plates while checking
    const interactRange = obelisk.kind === 'arbiter' ? 99 : 2.15;
    if (chebyshevDistance(sp.state.x, sp.state.y, obelisk.x, obelisk.y) <= interactRange) {
      this.executeObeliskInteraction(sp, zone, obelisk, nowMs);
    } else {
      sp.pendingInteraction = { kind: 'obelisk', id: obelisk.id };
      sp.path = findPath(zone.map, sp.state.x, sp.state.y, obelisk.x, obelisk.y);
    }
  }

  private handleStarTileTrigger(sp: ServerPlayer, zone: ZoneRuntime, tile: ObeliskState, nowMs: number): void {
    if (!zone.pq?.isMultiZone || typeof zone.pqStageIdx !== 'number' || !zone.pq.stageRuntimes) return;
    if (zone.pq.completed || zone.pq.failed) return;
    const sr = zone.pq.stageRuntimes[zone.pqStageIdx];
    const stage = zone.pq.def.stages[zone.pqStageIdx];
    if (!sr || !stage || stage.kind !== 'star_sequence') return;
    const row = tile.row ?? 0;
    const col = tile.col ?? 0;
    // Ensure the player is actually standing on this row's ledge (cannot click across abyss gaps!)
    if (Math.abs(sp.state.y - tile.y) > 2.15) {
      sp.send({ type: 'toast', text: 'Climb row by row — reach this ledge first!', tone: 'info' });
      return;
    }

    const safeCol = sr.starSafeCols?.[row] ?? 1;
    sp.lastTeleportAt = nowMs;
    sp.path = [];
    sp.pendingInteraction = null;

    if (col === safeCol) {
      const firstDiscovery = !tile.activated;
      tile.activated = true;
      tile.stateTag = 'correct';
      if (sr.starRowCleared) {
        sr.starRowCleared[row] = true;
        sr.progress = sr.starRowCleared.filter(Boolean).length;
      }
      const nextY = Math.max(2, tile.y - 2);
      sp.state.x = tile.x;
      sp.state.y = nextY;
      this.emitEffect(zone.id, {
        kind: 'blink',
        fromX: tile.x,
        fromY: tile.y,
        toX: tile.x,
        toY: nextY,
        text: row === 4 ? 'SUMMIT!' : `ROW ${row + 1} ✓`,
        color: '#fde047',
        timestamp: nowMs
      });
      if (firstDiscovery) {
        sr.hint = `Rows Cleared: ${sr.progress}/5 (Row ${row + 1} safe: Tile ${col + 1})`;
        this.broadcastZoneToast(
          zone.id,
          `✦ ${sp.state.name} found Row ${row + 1}’s true Star Tile (#${col + 1}) — now lit gold for the party!`,
          'success'
        );
      }
      if (row === 4 && !sr.cleared) {
        sr.progress = stage.goal;
        this.completeMultiZonePqStage(zone, zone.pqStageIdx, nowMs);
      }
      this.sendZoneSnapshotToPlayer(sp, nowMs);
    } else {
      tile.stateTag = 'wrong';
      const shock = Math.max(1, Math.round(sp.state.maxHp * 0.1));
      sp.state.hp = Math.max(1, sp.state.hp - shock);
      const startX = zone.map.spawnX;
      const startY = zone.map.spawnY;
      this.emitEffect(zone.id, {
        kind: 'damage',
        fromX: tile.x,
        fromY: tile.y,
        toX: tile.x,
        toY: tile.y - 0.5,
        value: shock,
        text: `TRAP! -${shock}`,
        color: '#f87171',
        timestamp: nowMs
      });
      sp.state.x = startX;
      sp.state.y = startY;
      this.broadcastZoneToast(
        zone.id,
        `⚠ ${sp.state.name} triggered a false Star Tile on Row ${row + 1} (#${col + 1}) and fell back to Row 1!`,
        'warning'
      );
      this.sendZoneSnapshotToPlayer(sp, nowMs);
    }
  }

  private executeObeliskInteraction(sp: ServerPlayer, zone: ZoneRuntime, obelisk: ObeliskState, nowMs: number): void {
    if (!zone.pq || zone.pq.completed || zone.pq.failed) return;

    // ── Multi-Zone Cooperative PQ Mechanisms (Fractured Belfry) ──
    if (zone.pq.isMultiZone && typeof zone.pqStageIdx === 'number' && zone.pq.stageRuntimes) {
      const sr = zone.pq.stageRuntimes[zone.pqStageIdx];
      const stage = zone.pq.def.stages[zone.pqStageIdx];
      if (!sr || !stage) return;

      // Stage 2: Reliquary Caskets (5 Passes / 3 Trapped Mimics)
      if (stage.kind === 'search_reliquaries' && obelisk.kind === 'reliquary') {
        if (obelisk.activated || sr.cleared) return;
        obelisk.activated = true;
        const outcome = sr.reliquaryRewards?.[obelisk.id] ?? 'pass';
        if (outcome === 'pass') {
          obelisk.stateTag = 'correct';
          sr.progress = Math.min(stage.goal, sr.progress + 1);
          this.emitEffect(zone.id, {
            kind: 'loot',
            fromX: obelisk.x,
            fromY: obelisk.y,
            toX: sp.state.x,
            toY: sp.state.y,
            text: `PASS FOUND! (${sr.progress}/${stage.goal})`,
            color: '#fde047',
            timestamp: nowMs
          });
          this.broadcastZoneToast(
            zone.id,
            `✦ ${sp.state.name} cracked ${obelisk.label} and found a Belfry Gear Pass (${sr.progress}/${stage.goal})!`,
            'success'
          );
          if (sr.progress >= stage.goal) {
            this.completeMultiZonePqStage(zone, zone.pqStageIdx, nowMs);
          }
        } else {
          obelisk.stateTag = 'wrong';
          const hpScale = getGroupHpMultiplier(zone.pq.participantCount);
          const s1 = this.spawnMonsterInZone(zone, 'belfry_specter', Math.max(2, obelisk.x - 1), obelisk.y + 1, { hpScale });
          const s2 = this.spawnMonsterInZone(zone, 'belfry_specter', Math.min(zone.map.width - 3, obelisk.x + 1), obelisk.y + 1, { hpScale });
          if (s1) this.addMonsterThreat(s1, sp, 50, nowMs, zone);
          if (s2) this.addMonsterThreat(s2, sp, 50, nowMs, zone);
          this.emitEffect(zone.id, {
            kind: 'aoe',
            fromX: obelisk.x,
            fromY: obelisk.y,
            toX: obelisk.x,
            toY: obelisk.y,
            radius: 2.0,
            text: 'MIMIC TRAP!',
            color: '#a855f7',
            timestamp: nowMs
          });
          this.broadcastZoneToast(
            zone.id,
            `⚠ ${obelisk.label} was a Mimic Trap! Reliquary Specters ambushed ${sp.state.name}!`,
            'warning'
          );
        }
        return;
      }

      // Stage 3: Twin Brass Aegis Pylons (shattering both breaks Captain's 60% shield!)
      if (stage.kind === 'defeat_miniboss' && obelisk.kind === 'pylon') {
        if (obelisk.activated || sr.cleared) return;
        obelisk.activated = true;
        obelisk.stateTag = 'shattered';
        const remaining = zone.obelisks.filter((o) => o.kind === 'pylon' && !o.activated).length;
        this.emitEffect(zone.id, {
          kind: 'aoe',
          fromX: obelisk.x,
          fromY: obelisk.y,
          toX: obelisk.x,
          toY: obelisk.y,
          radius: 2.2,
          text: remaining === 0 ? 'SHIELD BROKEN!' : 'PYLON SHATTERED!',
          color: '#38bdf8',
          timestamp: nowMs
        });
        if (remaining === 0) {
          for (const mon of zone.monsters.values()) {
            if (mon.templateId === 'brass_automaton_captain' && mon.hp > 0) {
              mon.vulnerableUntil = Math.max(mon.vulnerableUntil ?? 0, nowMs + 4500);
            }
          }
          sr.hint = 'Aegis Shield SHATTERED — burn down the Brass Automaton Captain!';
          this.broadcastZoneToast(
            zone.id,
            `⚡ ${sp.state.name} shattered the final Aegis Pylon! Brass Automaton Captain’s shield is BROKEN (+25% dmg)!`,
            'success'
          );
        } else {
          sr.hint = `${remaining} Aegis Pylon remaining — shatter it to break Captain’s shield!`;
          this.broadcastZoneToast(
            zone.id,
            `${sp.state.name} shattered ${obelisk.label}! (${remaining} pylon left)`,
            'info'
          );
        }
        return;
      }

      // Stage 4: Dark Chamber Brazier Lanterns (3 lanterns + 6 Shadow Lurkers)
      if (stage.kind === 'lantern_hunt' && obelisk.kind === 'lantern') {
        if (obelisk.activated || sr.cleared) return;
        obelisk.activated = true;
        obelisk.stateTag = 'lit';
        sr.lanternsLit = Math.min(3, (sr.lanternsLit ?? 0) + 1);
        const kills = sr.shadowKills ?? 0;
        sr.progress = Math.min(stage.goal, sr.lanternsLit + kills);
        sr.hint = `Lanterns: ${sr.lanternsLit}/3 • Shadow Lurkers: ${kills}/6`;
        this.emitEffect(zone.id, {
          kind: 'aoe',
          fromX: obelisk.x,
          fromY: obelisk.y,
          toX: obelisk.x,
          toY: obelisk.y,
          radius: 3.0,
          text: `LANTERN LIT (${sr.lanternsLit}/3)`,
          color: '#fbbf24',
          timestamp: nowMs
        });
        this.broadcastZoneToast(
          zone.id,
          `🔥 ${sp.state.name} ignited ${obelisk.label} (${sr.lanternsLit}/3 lanterns, ${kills}/6 Shadow Lurkers)!`,
          'success'
        );
        if (sr.lanternsLit >= 3 && kills >= 6) {
          zone.map.isDarkChamber = false;
          this.completeMultiZonePqStage(zone, zone.pqStageIdx, nowMs);
        }
        return;
      }

      // Stage 5: Hall of Echoing Weights (5 Brass Plates I-V + Central Astrolabe Arbiter)
      if (stage.kind === 'weight_plates') {
        if (sr.cleared) return;
        const plates = zone.obelisks.filter((o) => o.kind === 'weight_plate');
        const roomPlayers: ServerPlayer[] = [];
        for (const p of this.players.values()) {
          if (p.state.zoneId === zone.id && !p.state.deathRecap) roomPlayers.push(p);
        }

        if (obelisk.kind === 'weight_plate') {
          const plateIdx = plates.findIndex((p) => p.id === obelisk.id);
          if (plateIdx < 0) return;
          if (!sr.weightLocked) sr.weightLocked = plates.map(() => false);
          // Allow Brass Counterweights when fewer than 3 party members are in the room so 1–2 player groups aren't soft-locked!
          const maxCounterweights = Math.max(0, 3 - roomPlayers.length);
          if (maxCounterweights === 0) {
            sp.send({
              type: 'toast',
              text: 'You have 3+ party members here — stand directly on 3 Brass Plates and tap the Astrolabe Arbiter!',
              tone: 'info'
            });
            return;
          }
          if (sr.weightLocked[plateIdx]) {
            sr.weightLocked[plateIdx] = false;
            obelisk.stateTag = 'idle';
            this.broadcastZoneToast(zone.id, `${sp.state.name} lifted the Brass Counterweight from ${obelisk.label}.`, 'info');
          } else {
            const currentLocks = sr.weightLocked.filter(Boolean).length;
            if (currentLocks >= maxCounterweights) {
              sp.send({
                type: 'toast',
                text: `Max ${maxCounterweights} Counterweight${maxCounterweights === 1 ? '' : 's'} active — stand on another plate or lift one first!`,
                tone: 'warning'
              });
              return;
            }
            sr.weightLocked[plateIdx] = true;
            obelisk.stateTag = 'locked_weight';
            this.broadcastZoneToast(
              zone.id,
              `${sp.state.name} placed a Brass Counterweight on ${obelisk.label} (${currentLocks + 1}/${maxCounterweights}).`,
              'info'
            );
          }
          return;
        }

        if (obelisk.kind === 'arbiter') {
          const activeSet = new Set<number>();
          for (let i = 0; i < plates.length; i++) {
            const pl = plates[i]!;
            const hasPlayer = roomPlayers.some((rp) => Math.hypot(rp.state.x - pl.x, rp.state.y - pl.y) <= 1.25);
            const hasWeight = Boolean(sr.weightLocked?.[i]);
            if (hasPlayer || hasWeight) activeSet.add(i);
          }
          if (activeSet.size !== 3) {
            const neededWeights = Math.max(0, 3 - roomPlayers.length);
            const cwTip =
              neededWeights > 0
                ? ` (Tip: tap up to ${neededWeights} plate${neededWeights === 1 ? '' : 's'} to drop Brass Counterweight${neededWeights === 1 ? '' : 's'}!)`
                : '';
            this.broadcastZoneToast(
              zone.id,
              `⚖ Exactly 3 of the 5 Brass Plates must be weighted before checking (currently ${activeSet.size}/3)!${cwTip}`,
              'warning'
            );
            sr.hint =
              neededWeights > 0
                ? `Weighted: ${activeSet.size}/3 — tap up to ${neededWeights} plate${neededWeights === 1 ? '' : 's'} for Counterweights, stand on a plate, then tap Arbiter!`
                : `Weighted: ${activeSet.size}/3 plates — stand on 3 plates and tap Arbiter!`;
            return;
          }
          const sol = sr.weightSolution ?? [0, 2, 4];
          let matches = 0;
          for (const idx of sol) {
            if (activeSet.has(idx)) matches += 1;
          }
          sr.weightChecks = (sr.weightChecks ?? 0) + 1;
          sr.progress = matches;
          const activeLabels = Array.from(activeSet)
            .sort((a, b) => a - b)
            .map((i) => plates[i]?.badge ?? String(i + 1))
            .join(', ');

          if (matches >= 3) {
            for (let i = 0; i < plates.length; i++) {
              const isRight = sol.includes(i);
              plates[i]!.activated = isRight;
              plates[i]!.stateTag = isRight ? 'correct' : 'idle';
            }
            obelisk.activated = true;
            obelisk.stateTag = 'correct';
            sr.hint = `Solved! Harmony Plates: ${activeLabels}`;
            this.emitEffect(zone.id, {
              kind: 'aoe',
              fromX: obelisk.x,
              fromY: obelisk.y,
              toX: obelisk.x,
              toY: obelisk.y,
              radius: 3.5,
              text: '3/3 HARMONY!',
              color: '#fde047',
              timestamp: nowMs
            });
            this.broadcastZoneToast(
              zone.id,
              `✦ PERFECT HARMONY! Plates [${activeLabels}] unlocked the North Ascension Gate!`,
              'success'
            );
            this.completeMultiZonePqStage(zone, zone.pqStageIdx, nowMs);
          } else {
            sr.hint = `Check #${sr.weightChecks} [${activeLabels}]: ${matches} of 3 plates correct!`;
            this.emitEffect(zone.id, {
              kind: 'aoe',
              fromX: obelisk.x,
              fromY: obelisk.y,
              toX: obelisk.x,
              toY: obelisk.y,
              radius: 2.4,
              text: `${matches}/3 IN HARMONY`,
              color: '#fb923c',
              timestamp: nowMs
            });
            this.broadcastZoneToast(
              zone.id,
              `✦ Arbiter Check #${sr.weightChecks} (Plates ${activeLabels}): ${matches} of 3 Plates resonate in harmony! Shift positions and try again.`,
              'info'
            );
            // Spawn up to 2 Clockwork Mites on a mismatch (capped at 4 alive)
            let mitesAlive = 0;
            for (const m of zone.monsters.values()) {
              if (m.hp > 0) mitesAlive += 1;
            }
            if (mitesAlive < 4) {
              const m1 = this.spawnMonsterInZone(zone, 'clockwork_mite', 10, 7, {});
              if (m1) this.addMonsterThreat(m1, sp, 35, nowMs, zone);
              if (mitesAlive < 3) {
                const m2 = this.spawnMonsterInZone(zone, 'clockwork_mite', 16, 7, {});
                if (m2) this.addMonsterThreat(m2, sp, 35, nowMs, zone);
              }
            }
          }
          return;
        }
      }

      // Stage 6: Ascending Star-Walk Stepping Tiles
      if (stage.kind === 'star_sequence' && obelisk.kind === 'star_tile') {
        this.handleStarTileTrigger(sp, zone, obelisk, nowMs);
        return;
      }

      // Stage 7: Ordered Bronze Chimes (I -> II -> III) to stun & shatter Belfry Chronomancer
      if (stage.kind === 'miniboss_chimes' && obelisk.kind === 'chime') {
        if (sr.cleared) return;
        if (sr.chimeStunUsed) {
          sp.send({ type: 'toast', text: 'The Bronze Chimes have already shattered the Chronomancer!', tone: 'info' });
          return;
        }
        const chimes = zone.obelisks.filter((o) => o.kind === 'chime');
        const idx = chimes.findIndex((c) => c.id === obelisk.id);
        const expected = sr.chimesNextOrder ?? 0;
        if (idx === expected) {
          obelisk.activated = true;
          obelisk.stateTag = 'lit';
          sr.chimesNextOrder = expected + 1;
          this.emitEffect(zone.id, {
            kind: 'aoe',
            fromX: obelisk.x,
            fromY: obelisk.y,
            toX: obelisk.x,
            toY: obelisk.y,
            radius: 2.2,
            text: `CHIME ${obelisk.badge}!`,
            color: '#fde047',
            timestamp: nowMs
          });
          if (sr.chimesNextOrder >= 3) {
            sr.chimeStunUsed = true;
            sr.hint = 'Harmonic Shatter triggered! Finish off the Belfry Chronomancer!';
            for (const mon of zone.monsters.values()) {
              if (mon.templateId === 'belfry_chronomancer' && mon.hp > 0) {
                const burst = Math.max(120, Math.round(mon.maxHp * 0.2));
                mon.hp = Math.max(1, mon.hp - burst);
                mon.stunnedUntil = Math.max(mon.stunnedUntil ?? 0, nowMs + 5000);
                mon.vulnerableUntil = Math.max(mon.vulnerableUntil ?? 0, nowMs + 6000);
                mon.telegraph = null;
                this.emitEffect(zone.id, {
                  kind: 'crit',
                  fromX: obelisk.x,
                  fromY: obelisk.y,
                  toX: mon.x,
                  toY: mon.y,
                  value: burst,
                  text: `HARMONIC SHATTER! -${burst}`,
                  color: '#fde047',
                  timestamp: nowMs
                });
              }
            }
            this.broadcastZoneToast(
              zone.id,
              '🔔 HARMONIC SHATTER! All 3 Bronze Chimes rang in harmony — Belfry Chronomancer stunned for 5s (-20% HP)!',
              'success'
            );
          } else {
            sr.hint = `Chimes rung: ${sr.chimesNextOrder}/3 — ring Chime ${sr.chimesNextOrder === 1 ? 'II' : 'III'} next!`;
            this.broadcastZoneToast(
              zone.id,
              `🔔 ${sp.state.name} rang ${obelisk.label}! Ring Chime ${sr.chimesNextOrder === 1 ? 'II' : 'III'} next!`,
              'info'
            );
          }
        } else {
          for (const c of chimes) {
            c.activated = false;
            c.stateTag = 'idle';
          }
          sr.chimesNextOrder = 0;
          sr.hint = 'Chime sequence reset — ring Chime I → II → III in order!';
          this.broadcastZoneToast(
            zone.id,
            `🔔 Dissonant clang! Ring the Bronze Chimes in order: I → II → III.`,
            'warning'
          );
        }
        return;
      }
      return;
    }

    // ── Legacy Single-Zone PQ Obelisk / 3-Plate Rune Logic ──
    const stage = zone.pq.def.stages[zone.pq.stageIndex];
    if (stage.kind === 'rune_puzzle') {
      if (obelisk.activated) return;
      const runeNames = ['☀ Sun', '☽ Moon', '★ Star'];
      const runeColors = ['#fbbf24', '#93c5fd', '#c084fc'];
      const nextRune = ((obelisk.runeIndex ?? 0) + 1) % 3;
      obelisk.runeIndex = nextRune;

      const solution = zone.pq.runeSolution ?? [1, 2, 0];
      let matches = 0;
      for (let i = 0; i < zone.obelisks.length; i++) {
        if ((zone.obelisks[i].runeIndex ?? 0) === (solution[i] ?? 0)) {
          matches += 1;
        }
      }
      zone.pq.progress = matches;
      zone.pq.runeHint = `${matches} of ${zone.obelisks.length} runes aligned!`;

      this.emitEffect(zone.id, {
        kind: 'aoe',
        fromX: obelisk.x,
        fromY: obelisk.y,
        toX: obelisk.x,
        toY: obelisk.y,
        radius: 1.8,
        text: `${runeNames[nextRune]} (${matches}/${zone.obelisks.length})`,
        color: runeColors[nextRune],
        timestamp: nowMs
      });

      this.broadcastZoneToast(
        zone.id,
        `${sp.state.name} turned ${obelisk.label} to ${runeNames[nextRune]} — ${matches} of ${zone.obelisks.length} runes aligned!`,
        matches === zone.obelisks.length ? 'success' : 'info'
      );

      if (matches >= zone.obelisks.length) {
        for (const ob of zone.obelisks) {
          ob.activated = true;
        }
        this.advancePqStage(zone, nowMs);
      }
      return;
    }

    if (stage.kind !== 'activate_obelisks') {
      sp.send({ type: 'toast', text: 'Clear Stage 1 guards before attuning the Obelisks!', tone: 'info' });
      return;
    }
    if (obelisk.activated) return;

    obelisk.activated = true;
    zone.pq.progress = zone.obelisks.filter((o) => o.activated).length;

    this.emitEffect(zone.id, {
      kind: 'aoe',
      fromX: obelisk.x,
      fromY: obelisk.y,
      toX: obelisk.x,
      toY: obelisk.y,
      radius: 2,
      text: 'ATTUNED!',
      color: '#5ec8f2',
      timestamp: nowMs
    });

    this.broadcastZoneToast(zone.id, `${sp.state.name} attuned ${obelisk.label} (${zone.pq.progress}/${stage.goal})!`, 'success');

    if (zone.pq.progress >= stage.goal) {
      this.advancePqStage(zone, nowMs);
    }
  }

  private handleInteractShrine(sp: ServerPlayer, shrineId: string, nowMs: number): void {
    const zone = this.getZoneForPlayer(sp);
    const shrine = zone.shrines.find((s) => s.id === shrineId);
    if (!shrine || shrine.used) return;

    this.clearTarget(sp);
    if (chebyshevDistance(sp.state.x, sp.state.y, shrine.x, shrine.y) <= 2.3) {
      this.executeShrineInteraction(sp, zone, shrine, nowMs);
    } else {
      sp.pendingInteraction = { kind: 'shrine', id: shrine.id };
      sp.path = findPath(zone.map, sp.state.x, sp.state.y, shrine.x, shrine.y);
    }
  }

  private executeShrineInteraction(sp: ServerPlayer, zone: ZoneRuntime, shrine: ShrineState, nowMs: number): void {
    if (shrine.used) return;
    shrine.used = true;

    const color =
      shrine.kind === 'shrine_frenzy'
        ? '#f97316'
        : shrine.kind === 'shrine_fortune'
          ? '#facc15'
          : '#38bdf8';
    const banner =
      shrine.kind === 'shrine_frenzy'
        ? 'FRENZY SHRINE!'
        : shrine.kind === 'shrine_fortune'
          ? 'FORTUNE SHRINE!'
          : 'AEGIS SHRINE!';

    this.emitEffect(zone.id, {
      kind: 'aoe',
      fromX: shrine.x,
      fromY: shrine.y,
      toX: shrine.x,
      toY: shrine.y,
      radius: 2.8,
      text: banner,
      color,
      timestamp: nowMs
    });

    for (const member of this.players.values()) {
      if (member.state.zoneId !== zone.id) continue;
      const stats = computePlayerStats(member.state, nowMs);
      member.state.buffs = member.state.buffs.filter((b) => b.id !== shrine.kind && b.expiresAt > nowMs);
      if (shrine.kind === 'shrine_frenzy') {
        member.state.buffs.push({
          id: 'shrine_frenzy',
          name: 'Frenzy Shrine',
          kind: 'buff',
          expiresAt: nowMs + 30_000,
          attackBonus: Math.max(18, Math.round(stats.attackPower * 0.35)),
          magicBonus: Math.max(18, Math.round(stats.magicPower * 0.35)),
          critBonus: 25,
          moveSpeedBonus: 0.2,
          iconKey: 'shrine_frenzy',
          description: 'Frenzy Shrine blessing: +35% ATK/MAG, +25% Crit Chance, +20% Move Speed.',
          sourceName: shrine.name
        });
      } else if (shrine.kind === 'shrine_fortune') {
        member.state.buffs.push({
          id: 'shrine_fortune',
          name: 'Fortune Shrine',
          kind: 'buff',
          expiresAt: nowMs + 45_000,
          critBonus: 25,
          fortuneBonus: 1.0,
          iconKey: 'shrine_fortune',
          description: 'Fortune Shrine blessing: 2× Gold drops, boosted rare drop luck & +25% Crit.',
          sourceName: shrine.name
        });
      } else {
        member.state.hp = member.state.maxHp;
        member.state.mp = member.state.maxMp;
        member.state.shieldHp = Math.max(member.state.shieldHp, 180);
        member.state.buffs.push({
          id: 'shrine_aegis',
          name: 'Aegis Shrine',
          kind: 'buff',
          expiresAt: nowMs + 30_000,
          defenseBonus: 20,
          iconKey: 'shrine_aegis',
          description: 'Aegis Shrine blessing: Full restore, +180 Shield & +20 DEF.',
          sourceName: shrine.name
        });
      }
      member.dirtySave = true;
    }

    this.broadcastZoneToast(zone.id, `${sp.state.name} activated ${shrine.name}!`, 'success');
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleSetQuickConsumables(sp: ServerPlayer, slots: [string, string], nowMs: number): void {
    if (!Array.isArray(slots) || slots.length < 2) return;
    const prev = getQuickConsumableSlots(sp.state);

    const resolveSlot = (raw: unknown, slotIdx: 0 | 1): { value: string; rejectedTplId?: string } => {
      if (typeof raw !== 'string') return { value: prev[slotIdx] };
      if (raw === '') return { value: '' };
      if (canBindConsumableToQuickSlot(raw, slotIdx)) return { value: raw };
      return { value: prev[slotIdx], rejectedTplId: raw };
    };

    const r0 = resolveSlot(slots[0], 0);
    const r1 = resolveSlot(slots[1], 1);
    const rejectedId = r0.rejectedTplId ?? r1.rejectedTplId;
    if (rejectedId) {
      const role = getConsumableQuickSlotRole(rejectedId);
      const name = ITEM_TEMPLATES[rejectedId]?.name ?? 'That item';
      if (role === 'inventory_only') {
        sp.send({
          type: 'toast',
          text: `${name} is a Bag buff — drink it straight from your Inventory (no quickslot)!`,
          tone: 'info'
        });
      } else if (role === 'mp_potion') {
        sp.send({
          type: 'toast',
          text: `${name} restores MP — bind it to your MP Quickslot (E)!`,
          tone: 'info'
        });
      } else if (role === 'food_hp') {
        sp.send({
          type: 'toast',
          text: `${name} restores HP — bind Food to your Food Quickslot (Q)!`,
          tone: 'info'
        });
      }
    }

    sp.state.quickConsumables = [r0.value, r1.value];
    sp.dirtySave = true;
    if (prev[0] && !r0.value) {
      const removedName = ITEM_TEMPLATES[prev[0]]?.name ?? 'Food';
      sp.send({
        type: 'toast',
        text: `Removed ${removedName} from Food Quickslot (Q).`,
        tone: 'info'
      });
    }
    if (prev[1] && !r1.value) {
      const removedName = ITEM_TEMPLATES[prev[1]]?.name ?? 'MP Potion';
      sp.send({
        type: 'toast',
        text: `Removed ${removedName} from MP Quickslot (E).`,
        tone: 'info'
      });
    }
    const zone = this.getZoneForPlayer(sp);
    if (r0.value) {
      this.dispatchQuestEvent(sp, zone, { kind: 'quick_consumable_bound', itemTemplateId: r0.value }, nowMs);
    }
    if (r1.value && r1.value !== r0.value) {
      this.dispatchQuestEvent(sp, zone, { kind: 'quick_consumable_bound', itemTemplateId: r1.value }, nowMs);
    }
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private incrementDiaryStat(player: PlayerState, key: keyof DiaryStats, delta = 1): void {
    if (!player.diaryStats) {
      player.diaryStats = {};
    }
    player.diaryStats[key] = (player.diaryStats[key] ?? 0) + delta;

    const sp = this.players.get(player.id);
    if (!sp) return;
    if (key === 'fishCaught') this.progressDailyBounty(sp, 'gather_fish', delta);
    else if (key === 'oresMined') this.progressDailyBounty(sp, 'gather_ore', delta);
    else if (key === 'logsChopped') this.progressDailyBounty(sp, 'gather_logs', delta);
    else if (key === 'herbsGathered') this.progressDailyBounty(sp, 'gather_herbs', delta);
    else if (
      key === 'foodsCooked' ||
      key === 'barsSmithed' ||
      key === 'itemsFletched' ||
      key === 'itemsCrafted' ||
      key === 'elixirsBrewed' ||
      key === 'runesCrafted'
    ) {
      this.progressDailyBounty(sp, 'craft_any', delta);
    }
  }

  private grantLifeSkillXp(
    sp: ServerPlayer,
    zone: ZoneRuntime,
    skillKey:
      | 'fishing'
      | 'woodcutting'
      | 'cooking'
      | 'mining'
      | 'smithing'
      | 'fletching'
      | 'crafting'
      | 'herblore'
      | 'runecrafting',
    amount: number,
    nowMs: number
  ): number {
    const guildGatherBonus = this.getGuildBonusesForPlayer(sp.state).gatherXpBonus;
    const xpBuffMult = getPlayerXpMultiplier(sp.state, nowMs);
    const petPerk = getActivePetPerk(sp.state);
    const petSkillMult = petPerk?.skillBonusKind === skillKey ? 1 + (petPerk.skillXpBonusPct ?? 0) : 1;
    const activeEvent = this.getActiveMiniEventFor(zone.id, skillKey);
    const eventMult = activeEvent ? 1 + activeEvent.bonusXpPct / 100 : 1;
    const depthsSkillMult = hasDiaryPerk(sp.state, 'ironpeak_depths_mastery') ? 1.1 : 1;
    const citadelSmithMineMult =
      (skillKey === 'mining' || skillKey === 'smithing') && hasDiaryPerk(sp.state, 'citadel_siege_prowess')
        ? 1.1
        : 1;
    const scaledAmount = Math.max(
      1,
      Math.round(
        amount *
          (1 + guildGatherBonus) *
          xpBuffMult *
          petSkillMult *
          eventMult *
          depthsSkillMult *
          citadelSmithMineMult *
          this.getEffectiveSkillXpMult(sp.state)
      )
    );
    const leveled = grantSkillXp(sp.state.skills[skillKey], scaledAmount);
    sp.dirtySave = true;
    this.awardGuildContribution(sp, 6, nowMs);
    this.recordGuildMilestone(sp, 'resourcesGathered', 1, nowMs);

    if (activeEvent) {
      this.progressDailyBounty(sp, 'mini_event_actions', 1, nowMs);
      if (this.rng() < activeEvent.doubleYieldChance) {
        const bonusGold = 14 + Math.floor(this.rng() * 14);
        sp.state.gold += bonusGold;
        this.emitEffect(zone.id, {
          kind: 'loot',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: sp.state.x,
          toY: sp.state.y - 0.5,
          text: `${activeEvent.bonusCallout} +${bonusGold}g`,
          color: activeEvent.accentColor,
          timestamp: nowMs
        });
      }
    }
    if (leveled) {
      const label = `${skillKey.toUpperCase()} Lv.${sp.state.skills[skillKey].level}!`;
      const color =
        skillKey === 'fishing'
          ? '#63d2ff'
          : skillKey === 'woodcutting'
            ? '#9ae66e'
            : skillKey === 'mining'
              ? '#fb923c'
              : skillKey === 'smithing'
                ? '#f472b6'
                : skillKey === 'herblore'
                  ? '#4ade80'
                  : skillKey === 'runecrafting'
                    ? '#a78bfa'
                    : '#ffb84d';
      this.emitEffect(zone.id, {
        kind: 'skillup',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        text: label,
        color,
        timestamp: nowMs
      });
      sp.send({ type: 'toast', text: `Skill Up: ${label}`, tone: 'success' });
    }
    return scaledAmount;
  }

  private findClosestWalkableAdjacent(zone: ZoneRuntime, tx: number, ty: number, fromX: number, fromY: number): GridPoint | null {
    const candidates: GridPoint[] = [];
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const cx = tx + dx;
        const cy = ty + dy;
        if (isBoxWalkable(zone.map, cx, cy)) {
          candidates.push({ x: cx, y: cy });
        }
      }
    }
    if (candidates.length === 0) return null;
    candidates.sort((a, b) => Math.hypot(a.x - fromX, a.y - fromY) - Math.hypot(b.x - fromX, b.y - fromY));
    return candidates[0];
  }

  private handleInteractNode(sp: ServerPlayer, nodeId: string, nowMs: number): void {
    const zone = this.getZoneForPlayer(sp);
    const node = zone.resourceNodes.find((n) => n.id === nodeId);
    if (!node) return;

    this.clearTarget(sp);
    this.cancelActiveSkilling(sp, true);

    const maxRange = getResourceNodeInteractRange(node.kind);
    const canInteractHere = isAtCleanResourceGatherSpot(zone.map, node, sp.state.x, sp.state.y);
    if (canInteractHere) {
      this.executeNodeInteraction(sp, zone, node, nowMs);
    } else {
      const dest =
        findBestResourceGatherSpot(zone.map, node, sp.state.x, sp.state.y) ??
        (isTileWalkable(zone.map, node.x, node.y) && !getResourceNodeCollider(node)
          ? { x: node.x, y: node.y }
          : this.findClosestWalkableAdjacent(zone, node.x, node.y, sp.state.x, sp.state.y));
      if (!dest) {
        if (Math.hypot(sp.state.x - node.x, sp.state.y - node.y) <= maxRange) {
          this.executeNodeInteraction(sp, zone, node, nowMs);
          return;
        }
        sp.send({ type: 'toast', text: 'Cannot reach that spot from here.', tone: 'warning' });
        return;
      }
      const path = findPath(zone.map, sp.state.x, sp.state.y, dest.x, dest.y);
      const lastPt = path.length > 0 ? path[path.length - 1] : { x: sp.state.x, y: sp.state.y };
      const remToDest = Math.hypot(lastPt.x - dest.x, lastPt.y - dest.y);
      if (remToDest > 0.04 && remToDest <= 1.65 && isBoxWalkable(zone.map, dest.x, dest.y)) {
        if (isBoxWalkable(zone.map, (lastPt.x + dest.x) * 0.5, (lastPt.y + dest.y) * 0.5)) {
          path.push({ x: dest.x, y: dest.y });
        } else {
          // If stepping directly around a tree trunk or ore boulder clips a corner, route cleanly via an L-corner!
          const corners = [
            { x: dest.x, y: lastPt.y },
            { x: lastPt.x, y: dest.y }
          ];
          for (const c of corners) {
            if (
              isBoxWalkable(zone.map, c.x, c.y) &&
              isBoxWalkable(zone.map, (lastPt.x + c.x) * 0.5, (lastPt.y + c.y) * 0.5) &&
              isBoxWalkable(zone.map, (c.x + dest.x) * 0.5, (c.y + dest.y) * 0.5)
            ) {
              path.push(c, { x: dest.x, y: dest.y });
              break;
            }
          }
        }
      }
      if (path.length === 0) {
        if (Math.hypot(sp.state.x - node.x, sp.state.y - node.y) <= maxRange) {
          this.executeNodeInteraction(sp, zone, node, nowMs);
          return;
        }
        sp.send({ type: 'toast', text: 'Cannot reach that spot from here.', tone: 'warning' });
        return;
      }
      sp.pendingInteraction = { kind: 'node', id: node.id, destX: dest.x, destY: dest.y };
      sp.path = path;
    }
  }

  private handleEquipToolAndInteract(sp: ServerPlayer, toolItemId: string, nodeId: string, nowMs: number): void {
    const item = sp.state.inventory.find((i) => i.id === toolItemId);
    if (!item || item.kind !== 'tool') {
      sp.send({ type: 'toast', text: 'That skilling tool is no longer in your Bag.', tone: 'warning' });
      return;
    }
    this.handleEquipItem(sp, item.id, nowMs);
    if (sp.state.equipment.weapon?.id === item.id) {
      this.handleInteractNode(sp, nodeId, nowMs);
    }
  }

  private executeNodeInteraction(sp: ServerPlayer, zone: ZoneRuntime, node: ResourceNodeState, nowMs: number): void {
    this.setPlayerAim(sp, node.x - sp.state.x, node.y - sp.state.y);

    if (
      sp.state.activeMountId &&
      node.kind !== 'campfire' &&
      node.kind !== 'anvil' &&
      node.kind !== 'cauldron' &&
      node.kind !== 'rune_altar'
    ) {
      sp.state.activeMountId = null;
      sp.dirtySave = true;
    }

    if (node.kind === 'campfire') {
      sp.send({
        type: 'cooking_open',
        campfireName: node.name,
        stationTier: getCookingStationTier(node.id, node.tierId)
      });
      return;
    }

    if (node.kind === 'anvil') {
      const station = getSmithingStationMeta(node.id, node.tierId);
      sp.send({
        type: 'smithing_open',
        anvilName: node.name,
        stationRole: station.role,
        stationTier: station.tier,
        stationNodeId: node.id
      });
      return;
    }

    if (node.kind === 'cauldron') {
      sp.send({ type: 'herblore_open', cauldronName: node.name });
      return;
    }

    if (node.kind === 'rune_altar') {
      sp.send({ type: 'runecrafting_open', altarName: node.name });
      return;
    }

    if (node.kind === 'fletching_bench') {
      sp.send({ type: 'fletching_open', benchName: node.name });
      return;
    }

    if (node.kind === 'crafting_bench') {
      sp.send({ type: 'crafting_open', benchName: node.name });
      return;
    }

    const gatherSpeedMult = 1 + Math.max(0, Math.min(0.85, computePlayerStats(sp.state, nowMs).gatherSpeedBonus));

    if (node.kind === 'herb_patch') {
      const herbLvl = sp.state.skills.herblore.level;
      if (herbLvl < node.reqLevel) {
        sp.send({
          type: 'toast',
          text: `Requires Herblore Lv.${node.reqLevel} for ${node.name} (you are Lv.${herbLvl}).`,
          tone: 'warning'
        });
        return;
      }
      if (node.depletedUntil > nowMs || node.hp <= 0) {
        const secs = Math.max(1, Math.ceil((node.depletedUntil - nowMs) / 1000));
        sp.send({ type: 'toast', text: `${node.name} is regrowing (${secs}s)...`, tone: 'info' });
        return;
      }
      const herbDef = HERB_PATCH_TIERS[node.tierId] ?? HERB_PATCH_TIERS.sunleaf_patch;
      if (node.maxHp <= 1) {
        this.rollInitialNodeHp(node);
      }
      const chopIntervalMs = Math.max(
        320,
        Math.round(computeGatherSwingIntervalMs(860, herbLvl, node.reqLevel, 1) / gatherSpeedMult)
      );
      const herbMastery = computeGatherMasteryProfile('herblore', herbLvl, 1, node.reqLevel);

      sp.woodcutSession = {
        nodeId: node.id,
        mode: 'herblore',
        toolTemplateId: herbDef.herbTemplateId,
        nextChopAt: nowMs + 420,
        chopIntervalMs,
        axeTier: 1,
        reqLevel: node.reqLevel,
        consecutiveGlances: 0,
        lastSweetSpotAt: 0,
        sweetSpotHits: 0
      };
      sp.state.activeSkill = 'herblore';
      sp.state.skillNodeId = node.id;
      sp.state.skillTargetX = node.x;
      sp.state.skillTargetY = node.y;
      sp.state.skillAnimVariant = 'forage';
      sp.state.skillAnimUntil = undefined;
      sp.state.skillActivityLabel = null;
      sp.state.skillActivityIcon = null;

      sp.send({
        type: 'woodcut_state',
        session: {
          nodeId: node.id,
          mode: 'herblore',
          treeName: herbDef.name,
          reqLevel: node.reqLevel,
          logTemplateId: herbDef.herbTemplateId,
          toolTemplateId: herbDef.herbTemplateId,
          hp: node.hp,
          maxHp: node.maxHp,
          axeTier: 1,
          woodcuttingLevel: herbLvl,
          chopIntervalMs,
          lastActionText: 'Kneeling to trim fresh stems...',
          masteryBand: herbMastery.mastery.band,
          masteryLabel: herbMastery.mastery.label,
          cleanHitPct: herbMastery.cleanHitPct
        }
      });
      this.sendZoneSnapshotToPlayer(sp, nowMs);
      return;
    }

    if (node.kind === 'rune_essence_rock') {
      const rcLvl = sp.state.skills.runecrafting.level;
      if (rcLvl < node.reqLevel) {
        sp.send({
          type: 'toast',
          text: `Requires Runecrafting Lv.${node.reqLevel} for ${node.name} (you are Lv.${rcLvl}).`,
          tone: 'warning'
        });
        return;
      }
      if (node.depletedUntil > nowMs || node.hp <= 0) {
        const secs = Math.max(1, Math.ceil((node.depletedUntil - nowMs) / 1000));
        sp.send({ type: 'toast', text: `${node.name} is recharging (${secs}s)...`, tone: 'info' });
        return;
      }
      const essDef = RUNE_ESSENCE_TIERS[node.tierId] ?? RUNE_ESSENCE_TIERS.rune_essence_rock;
      if (node.maxHp <= 1) {
        this.rollInitialNodeHp(node);
      }
      const chopIntervalMs = Math.max(
        340,
        Math.round(computeGatherSwingIntervalMs(900, rcLvl, node.reqLevel, 1) / gatherSpeedMult)
      );
      const rcMastery = computeGatherMasteryProfile('runecrafting', rcLvl, 1, node.reqLevel);

      sp.woodcutSession = {
        nodeId: node.id,
        mode: 'runecrafting',
        toolTemplateId: essDef.essenceTemplateId,
        nextChopAt: nowMs + 420,
        chopIntervalMs,
        axeTier: 1,
        reqLevel: node.reqLevel,
        consecutiveGlances: 0,
        lastSweetSpotAt: 0,
        sweetSpotHits: 0
      };
      sp.state.activeSkill = 'runecrafting';
      sp.state.skillNodeId = node.id;
      sp.state.skillTargetX = node.x;
      sp.state.skillTargetY = node.y;
      sp.state.skillAnimVariant = 'siphon';
      sp.state.skillAnimUntil = undefined;
      sp.state.skillActivityLabel = null;
      sp.state.skillActivityIcon = null;

      sp.send({
        type: 'woodcut_state',
        session: {
          nodeId: node.id,
          mode: 'runecrafting',
          treeName: essDef.name,
          reqLevel: node.reqLevel,
          logTemplateId: essDef.essenceTemplateId,
          toolTemplateId: essDef.essenceTemplateId,
          hp: node.hp,
          maxHp: node.maxHp,
          axeTier: 1,
          woodcuttingLevel: rcLvl,
          chopIntervalMs,
          lastActionText: 'Channeling arcane ley stream...',
          masteryBand: rcMastery.mastery.band,
          masteryLabel: rcMastery.mastery.label,
          cleanHitPct: rcMastery.cleanHitPct
        }
      });
      this.sendZoneSnapshotToPlayer(sp, nowMs);
      return;
    }

    if (node.kind === 'fishing_spot') {
      const fishingLvl = sp.state.skills.fishing.level;
      if (fishingLvl < node.reqLevel) {
        sp.send({
          type: 'toast',
          text: `Requires Fishing Lv.${node.reqLevel} for ${node.name} (you are Lv.${fishingLvl}).`,
          tone: 'warning'
        });
        return;
      }
      const fishPouchCap = getResourcePouchCapacity(fishingLvl).capacity;
      const fishPouchUsed = getResourcePouchUsed(sp.state.resourcePouches, 'fish');
      if (fishPouchUsed >= fishPouchCap && sp.state.inventory.length >= MAX_INVENTORY_SIZE) {
        sp.send({
          type: 'toast',
          text: `Your Angler's Creel (${fishPouchUsed}/${fishPouchCap}) and Bag (${sp.state.inventory.length}/${MAX_INVENTORY_SIZE}) are full! Cook your catch or visit the Bank.`,
          tone: 'warning'
        });
        return;
      }

      const spotDef = FISHING_SPOT_TIERS[node.tierId] ?? FISHING_SPOT_TIERS.shallow_fish;
      const requiredStyle = spotDef.requiredToolStyle;
      const toolHint = getRequiredToolHintForStyle(requiredStyle);

      // OSRS-style Bag Auto-Use: draw the best matching fishing tool straight from your bag (or equipped slot)
      // WITHOUT unequipping your Sword / Bow / Staff!
      const pole = getBestAvailableFishingToolForStyle(sp.state, requiredStyle, fishingLvl);
      if (!pole) {
        const unlocked = hasQuestUnlock(sp.state, 'fishing_poles');
        const inProgress = sp.state.quests?.['quest_line_and_lure']?.status === 'in_progress';
        sp.send({
          type: 'toast',
          text: unlocked
            ? `${spotDef.name} requires a ${toolHint.label} (Fishing Lv.${toolHint.minLevel}+) on your Tool Belt! Buy a ${toolHint.exampleTool} from Old Barnaby.`
            : inProgress
              ? `Add a ${toolHint.label} to your Tool Belt to fish here! Finish "Line & Lure" for Old Barnaby to unlock fishing tools.`
              : `Add a ${toolHint.label} to your Tool Belt to fish here! Speak to Old Barnaby at Mirrorlake Shores to start "Line & Lure".`,
          tone: 'warning'
        });
        return;
      }

      const toolStyle = pole.style;
      const diaryFishLuck = hasDiaryPerk(sp.state, 'mirrorlake_fish_and_hearth') ? 0.15 : 0;
      const rolled = rollFishForSpot(node.tierId, fishingLvl, pole.tier, this.rng, diaryFishLuck, toolStyle);
      const fishTpl = ITEM_TEMPLATES[rolled.templateId];
      if (!fishTpl) return;
      const toolMatched = true;

      const sessionId = `fish_${generateId().slice(0, 8)}`;
      // Relative Mastery Curve (Δ = fishingLevel − spotReqLevel + toolTier bonus):
      // Novice anglers wait longer and risk fish slipping free; Master anglers catch briskly at 100%!
      const spotReqLevel = Math.max(1, node.reqLevel || spotDef.reqLevel || 1);
      const fishMastery = computeFishingMasteryProfile({
        fishingLevel: fishingLvl,
        spotReqLevel,
        toolTier: pole.tier,
        fishDifficulty: rolled.difficulty,
        toolStyle
      });
      const fishMilestoneSpeed = 1 + computePlayerStats(sp.state, nowMs).skillMilestones.fishSpeedBonusPct;
      const biteDelayMs = Math.max(
        450,
        Math.round((fishMastery.minWaitMs + this.rng() * fishMastery.spreadWaitMs) / (gatherSpeedMult * fishMilestoneSpeed))
      );
      // Anti-frustration cap: never miss/slip more than 3 casts in a row so cold streaks stay exciting, never brutal!
      const prevMisses = sp.consecutiveFishEscapes ?? 0;
      const canFailCast = prevMisses < 3;
      const willMissBite = canFailCast && fishMastery.noBiteChance > 0 && this.rng() < fishMastery.noBiteChance;
      const willEscape =
        !willMissBite && canFailCast && fishMastery.escapeChance > 0 && this.rng() < fishMastery.escapeChance;

      sp.fishingSession = {
        sessionId,
        nodeId: node.id,
        fishTemplateId: rolled.templateId,
        toolStyle,
        xp: rolled.xp,
        startedAt: nowMs,
        biteDelayMs,
        spotReqLevel,
        noBiteChance: fishMastery.noBiteChance,
        willMissBite,
        escapeChance: fishMastery.escapeChance,
        willEscape
      };
      sp.state.activeSkill = 'fishing';
      sp.state.skillNodeId = node.id;
      sp.state.skillTargetX = node.x;
      sp.state.skillTargetY = node.y;
      sp.state.skillToolTemplateId = pole.item.templateId;
      sp.state.skillToolDrawUntil = pole.fromBag ? nowMs + 520 : undefined;

      sp.send({
        type: 'fishing_start',
        session: {
          sessionId,
          nodeId: node.id,
          spotName: spotDef.name,
          spotReqLevel,
          fishTemplateId: rolled.templateId,
          fishName: fishTpl.name,
          fishRarity: rolled.rarity,
          difficulty: rolled.difficulty,
          poleTier: pole.tier,
          fishingLevel: fishingLvl,
          biteDelayMs,
          toolStyle,
          toolTemplateId: pole.item.templateId,
          toolName: pole.item.name,
          toolMatched,
          fromBag: pole.fromBag,
          noBiteChance: fishMastery.noBiteChance,
          willMissBite,
          snagChancePct: fishMastery.snagChancePct,
          escapeChance: fishMastery.escapeChance,
          willEscape,
          reelSuccessPct: fishMastery.reelSuccessPct,
          masteryBand: fishMastery.mastery.band,
          masteryLabel: fishMastery.mastery.label,
          catchChancePct: fishMastery.catchChancePct
        }
      });
      return;
    }

    if (node.kind === 'tree') {
      const wcLvl = sp.state.skills.woodcutting.level;
      if (wcLvl < node.reqLevel) {
        sp.send({
          type: 'toast',
          text: `Requires Woodcutting Lv.${node.reqLevel} for ${node.name} (you are Lv.${wcLvl}).`,
          tone: 'warning'
        });
        return;
      }
      if (node.depletedUntil > nowMs || node.hp <= 0) {
        const secs = Math.max(1, Math.ceil((node.depletedUntil - nowMs) / 1000));
        sp.send({ type: 'toast', text: `${node.name} is regrowing (${secs}s)...`, tone: 'info' });
        return;
      }
      // OSRS-style Bag Auto-Use: draw best qualifying Axe straight from your bag (or equipped slot)
      // while leaving your combat weapon equipped!
      const axe = getBestAvailableTool(sp.state, 'axe', wcLvl);
      if (!axe) {
        const unlocked = hasQuestUnlock(sp.state, 'woodcutting_axes');
        const inProgress = sp.state.quests?.['quest_woodsmans_edge']?.status === 'in_progress';
        sp.send({
          type: 'toast',
          text: unlocked
            ? 'Add a Woodcutting Axe to your Tool Belt to chop trees! Buy an Iron Hatchet from Forester Rowan or Bram (30g).'
            : inProgress
              ? 'Add a Woodcutting Axe to your Tool Belt to chop trees! Finish "The Woodsman\'s Edge" for Forester Rowan to unlock axes.'
              : 'Add a Woodcutting Axe to your Tool Belt to chop trees! Speak to Forester Rowan in Whisperwood Grove to start "The Woodsman\'s Edge".',
          tone: 'warning'
        });
        return;
      }
      const treeDef = WOODCUTTING_TREE_TIERS[node.tierId] ?? WOODCUTTING_TREE_TIERS.oak_tree;
      const chopIntervalMs = Math.max(
        340,
        Math.round(
          computeGatherSwingIntervalMs(treeDef.baseChopMs, wcLvl, node.reqLevel, axe.tier, 'woodcutting') /
            gatherSpeedMult
        )
      );
      const wcMastery = computeGatherMasteryProfile('woodcutting', wcLvl, axe.tier, node.reqLevel);
      const toolDrawMs = axe.fromBag ? 560 : 0;

      const firstChopDelayMs = toolDrawMs + Math.max(420, Math.round(chopIntervalMs * 0.45));
      sp.woodcutSession = {
        nodeId: node.id,
        mode: 'woodcutting',
        toolTemplateId: axe.item.templateId,
        nextChopAt: nowMs + firstChopDelayMs,
        chopIntervalMs,
        axeTier: axe.tier,
        reqLevel: node.reqLevel,
        consecutiveGlances: 0,
        lastSweetSpotAt: 0,
        sweetSpotHits: 0
      };
      sp.state.activeSkill = 'woodcutting';
      sp.state.skillNodeId = node.id;
      sp.state.skillTargetX = node.x;
      sp.state.skillTargetY = node.y;
      sp.state.skillAnimVariant = 'chop';
      sp.state.skillAnimUntil = undefined;
      sp.state.skillActivityLabel = null;
      sp.state.skillActivityIcon = null;
      sp.state.skillToolTemplateId = axe.item.templateId;
      sp.state.skillToolDrawUntil = toolDrawMs > 0 ? nowMs + toolDrawMs : undefined;

      sp.send({
        type: 'woodcut_state',
        session: {
          nodeId: node.id,
          mode: 'woodcutting',
          treeName: treeDef.name,
          reqLevel: node.reqLevel,
          logTemplateId: treeDef.logTemplateId,
          toolTemplateId: axe.item.templateId,
          toolName: axe.item.name,
          fromBag: axe.fromBag,
          toolDrawMs,
          hp: node.hp,
          maxHp: node.maxHp,
          axeTier: axe.tier,
          woodcuttingLevel: wcLvl,
          chopIntervalMs,
          masteryBand: wcMastery.mastery.band,
          masteryLabel: wcMastery.mastery.label,
          cleanHitPct: wcMastery.cleanHitPct
        }
      });
      return;
    }

    if (node.kind === 'ore_vein') {
      const miningLvl = sp.state.skills.mining.level;
      if (miningLvl < node.reqLevel) {
        sp.send({
          type: 'toast',
          text: `Requires Mining Lv.${node.reqLevel} for ${node.name} (you are Lv.${miningLvl}).`,
          tone: 'warning'
        });
        return;
      }
      if (node.depletedUntil > nowMs || node.hp <= 0) {
        const secs = Math.max(1, Math.ceil((node.depletedUntil - nowMs) / 1000));
        sp.send({ type: 'toast', text: `${node.name} is replenishing (${secs}s)...`, tone: 'info' });
        return;
      }
      // OSRS-style Bag Auto-Use: draw best qualifying Pickaxe straight from your bag (or equipped slot)
      // while leaving your combat weapon equipped!
      const pick = getBestAvailableTool(sp.state, 'pickaxe', miningLvl);
      if (!pick) {
        const unlocked = hasQuestUnlock(sp.state, 'mining_picks');
        const inProgress = sp.state.quests?.['quest_pick_and_spark']?.status === 'in_progress';
        sp.send({
          type: 'toast',
          text: unlocked
            ? 'Add a Pickaxe to your Tool Belt to mine ore! Buy a Bronze Pickaxe from Master Miner Torin or Bram (30g).'
            : inProgress
              ? 'Add a Pickaxe to your Tool Belt to mine ore! Finish "Pick & Spark" for Master Miner Torin to unlock pickaxes.'
              : 'Add a Pickaxe to your Tool Belt to mine ore! Speak to Master Miner Torin in Ironpeak Quarry to start "Pick & Spark".',
          tone: 'warning'
        });
        return;
      }
      const oreDef = MINING_ORE_TIERS[node.tierId] ?? MINING_ORE_TIERS.copper_vein;
      const mineIntervalMs = Math.max(
        340,
        Math.round(
          computeGatherSwingIntervalMs(oreDef.baseMineMs, miningLvl, node.reqLevel, pick.tier, 'mining') /
            gatherSpeedMult
        )
      );
      const mineMastery = computeGatherMasteryProfile('mining', miningLvl, pick.tier, node.reqLevel);
      const toolDrawMs = pick.fromBag ? 560 : 0;

      const firstMineDelayMs = toolDrawMs + Math.max(420, Math.round(mineIntervalMs * 0.45));
      sp.woodcutSession = {
        nodeId: node.id,
        mode: 'mining',
        toolTemplateId: pick.item.templateId,
        nextChopAt: nowMs + firstMineDelayMs,
        chopIntervalMs: mineIntervalMs,
        axeTier: pick.tier,
        reqLevel: node.reqLevel,
        consecutiveGlances: 0,
        lastSweetSpotAt: 0,
        sweetSpotHits: 0
      };
      sp.state.activeSkill = 'mining';
      sp.state.skillNodeId = node.id;
      sp.state.skillTargetX = node.x;
      sp.state.skillTargetY = node.y;
      sp.state.skillAnimVariant = 'mine';
      sp.state.skillAnimUntil = undefined;
      sp.state.skillActivityLabel = null;
      sp.state.skillActivityIcon = null;
      sp.state.skillToolTemplateId = pick.item.templateId;
      sp.state.skillToolDrawUntil = toolDrawMs > 0 ? nowMs + toolDrawMs : undefined;

      sp.send({
        type: 'woodcut_state',
        session: {
          nodeId: node.id,
          mode: 'mining',
          treeName: oreDef.name,
          reqLevel: node.reqLevel,
          logTemplateId: oreDef.oreTemplateId,
          toolTemplateId: pick.item.templateId,
          toolName: pick.item.name,
          fromBag: pick.fromBag,
          toolDrawMs,
          hp: node.hp,
          maxHp: node.maxHp,
          axeTier: pick.tier,
          woodcuttingLevel: miningLvl,
          chopIntervalMs: mineIntervalMs,
          masteryBand: mineMastery.mastery.band,
          masteryLabel: mineMastery.mastery.label,
          cleanHitPct: mineMastery.cleanHitPct
        }
      });
    }
  }

  private handleFishingResolve(
    sp: ServerPlayer,
    sessionId: string,
    success: boolean,
    perfect: boolean,
    nowMs: number,
    autoRoll = false
  ): void {
    const session = sp.fishingSession;
    if (!session || session.sessionId !== sessionId) return;

    const zone = this.getZoneForPlayer(sp);
    const node = zone.resourceNodes.find((n) => n.id === session.nodeId);
    const fx = node?.x ?? sp.state.x;
    const fy = node?.y ?? sp.state.y;

    this.cancelActiveSkilling(sp, false);

    // Live auto-fishing resolves via the server's authoritative two-stage Relative Mastery roll
    // (Stage 1: snagging a bite vs coming up empty; Stage 2: landing vs thrashing free mid-fight);
    // explicit legacy client/test calls respect `success` directly for deterministic testing.
    const missedSnag = autoRoll && session.willMissBite;
    const landed = autoRoll ? !session.willMissBite && !session.willEscape : success;

    if (!landed) {
      sp.consecutiveFishEscapes = (sp.consecutiveFishEscapes ?? 0) + 1;
      const learningBaseXp = Math.max(2, Math.round(session.xp * (missedSnag ? 0.1 : 0.18)));
      const learningXp = this.grantLifeSkillXp(sp, zone, 'fishing', learningBaseXp, nowMs);
      sp.dirtySave = true;
      if (missedSnag) {
        const missCallout =
          session.toolStyle === 'net'
            ? 'EMPTY NET!'
            : session.toolStyle === 'spear'
              ? 'MISSED!'
              : session.toolStyle === 'harpoon'
                ? 'GLANCED!'
                : 'NO BITE!';
        const missToast =
          session.toolStyle === 'net'
            ? `The shoal darted past your net! (+${learningXp} Learning XP) — higher Fishing or a better net tightens your haul.`
            : session.toolStyle === 'spear'
              ? `The fish darted past your spear! (+${learningXp} Learning XP) — higher Fishing steadies your strike.`
              : `Just a cautious nibble — it swam off without biting! (+${learningXp} Learning XP) — higher Fishing or a better rod hooks more bites.`;
        this.emitEffect(zone.id, {
          kind: 'splash',
          fromX: fx,
          fromY: fy,
          toX: fx,
          toY: fy,
          text: missCallout,
          color: '#94a3b8',
          timestamp: nowMs
        });
        sp.send({ type: 'fishing_end', reason: 'missed', xp: learningXp });
        sp.send({ type: 'toast', text: missToast, tone: 'info' });
      } else {
        const slipCallout =
          session.toolStyle === 'net'
            ? 'SLIPPED OUT!'
            : session.toolStyle === 'harpoon'
              ? 'TORE FREE!'
              : 'SLIPPED FREE!';
        this.emitEffect(zone.id, {
          kind: 'splash',
          fromX: fx,
          fromY: fy,
          toX: fx,
          toY: fy,
          text: slipCallout,
          color: '#ffb74d',
          timestamp: nowMs
        });
        sp.send({ type: 'fishing_end', reason: 'escaped', xp: learningXp });
        sp.send({
          type: 'toast',
          text: `Hooked one, but it thrashed free! (+${learningXp} Learning XP) — higher Fishing or a better tool improves your landing rate.`,
          tone: 'warning'
        });
      }
      return;
    }

    sp.consecutiveFishEscapes = 0;

    const fishTpl = ITEM_TEMPLATES[session.fishTemplateId];
    if (!fishTpl) {
      sp.send({ type: 'fishing_end', reason: 'canceled' });
      return;
    }

    const gatherStats = computePlayerStats(sp.state, nowMs);
    const desiredQty =
      gatherStats.doubleGatherChance > 0 && this.rng() < gatherStats.doubleGatherChance ? 2 : 1;
    const stored = this.addRawGatheredItem(sp.state, session.fishTemplateId, desiredQty);
    const firstItem = stored.firstItem;
    const caughtQty = stored.totalStored;
    if (caughtQty === 0 && firstItem) {
      this.notifyInventoryFull(sp, firstItem.name, nowMs, true);
    }

    const fishQty = Math.max(1, caughtQty);
    const rarityColor = RARITY_TABLE[firstItem?.rarity ?? fishTpl.defaultRarity ?? 'common'].color;
    const baseXpGain = perfect ? Math.round(session.xp * 1.25) : session.xp;
    const preWorldXpGain = Math.round(baseXpGain * gatherStats.gatherXpMultiplier);
    const xpGain = this.grantLifeSkillXp(sp, zone, 'fishing', preWorldXpGain, nowMs);
    this.incrementDiaryStat(sp.state, 'fishCaught', fishQty);
    this.tryRollPetDrop(sp, zone, 'silver_heron', PET_DROP_CHANCES.fishing, nowMs);
    this.tryRollMountDrop(sp, zone, 'reef_turtle', MOUNT_DROP_CHANCES.fishing, 'Fishing', nowMs);
    sp.dirtySave = true;

    const creelCap = getResourcePouchCapacity(sp.state.skills.fishing.level).capacity;
    const creelUsed = getResourcePouchUsed(sp.state.resourcePouches, 'fish');
    const bagUsed = sp.state.inventory.length;
    const bagMax = MAX_INVENTORY_SIZE;
    const bagFull = creelUsed >= creelCap && bagUsed >= bagMax;

    this.emitEffect(zone.id, {
      kind: 'splash',
      fromX: fx,
      fromY: fy,
      toX: sp.state.x,
      toY: sp.state.y,
      text: `${perfect ? 'PERFECT! ' : ''}+${fishQty > 1 ? `${fishQty}× ` : ''}${fishTpl.name}`,
      color: rarityColor,
      timestamp: nowMs
    });

    sp.send({
      type: 'skill_haul',
      haul: {
        skill: 'fishing',
        mode: 'gather',
        templateId: session.fishTemplateId,
        itemName: fishTpl.name,
        rarity: firstItem?.rarity ?? fishTpl.defaultRarity ?? 'common',
        quantity: fishQty,
        xp: xpGain,
        pouchKind: 'fish',
        pouchUsed: creelUsed,
        pouchCap: creelCap,
        storedInPouch: stored.storedInPouch,
        storedInBag: stored.storedInBag,
        bagUsed,
        bagMax
      }
    });
    const destHint =
      stored.storedInPouch > 0 && stored.storedInBag === 0
        ? ` → Creel ${creelUsed}/${creelCap}`
        : '';
    sp.send({
      type: 'toast',
      text: bagFull
        ? `Caught ${fishQty > 1 ? `${fishQty}× ` : ''}${fishTpl.name} (+${xpGain} XP) — Creel & Bag full!`
        : `Caught ${fishQty > 1 ? `${fishQty}× ` : ''}${fishTpl.name}${destHint}! (+${xpGain} Fishing XP${perfect ? ' • Perfect!' : ''})`,
      tone: bagFull ? 'warning' : 'success'
    });

    let spotMoved = false;
    if (node && node.kind === 'fishing_spot') {
      const spotState = zone.fishingSpotStates?.get(node.id);
      if (spotState) {
        if (spotState.movesAt === 0) {
          spotState.movesAt = nowMs + rollFishingSpotMoveDelayMs(this.rng);
        }
        spotState.catchesRemaining -= 1;
        if (spotState.catchesRemaining <= 0) {
          spotMoved = this.relocateFishingSpot(zone, node, nowMs, undefined, sp.state.id);
        }
      }
    }

    sp.send({
      type: 'fishing_end',
      reason: 'caught',
      fishName: fishTpl.name,
      xp: xpGain,
      bagFull,
      bagUsed,
      bagMax,
      ...(spotMoved ? { spotMoved: true } : {})
    });
    this.dispatchQuestEvent(
      sp,
      zone,
      { kind: 'fish_caught', fishTemplateId: session.fishTemplateId, zoneId: zone.id },
      nowMs
    );
    this.advanceTutorialProgress(sp, zone, { kind: 'skills' }, nowMs);
  }

  private handleWoodcutSweetSpot(sp: ServerPlayer, nodeId: string, nowMs: number): void {
    const sess = sp.woodcutSession;
    if (!sess || sess.nodeId !== nodeId) return;
    if (nowMs - sess.lastSweetSpotAt < 550) return;

    const zone = this.getZoneForPlayer(sp);
    const node = zone.resourceNodes.find((n) => n.id === nodeId);
    if (!node || node.depletedUntil > nowMs || node.hp <= 0) {
      this.cancelActiveSkilling(sp, true);
      return;
    }
    sess.lastSweetSpotAt = nowMs;
    sess.sweetSpotHits += 1;
    sess.nextChopAt = nowMs + sess.chopIntervalMs;
    this.applyTreeChop(sp, zone, node, 2, true, nowMs);
  }

  private applyTreeChop(
    sp: ServerPlayer,
    zone: ZoneRuntime,
    node: ResourceNodeState,
    damage: number,
    isCritChop: boolean,
    nowMs: number,
    strike?: GatherStrikeOutcome
  ): void {
    const sess = sp.woodcutSession;
    if (!sess) return;
    const mode = sess.mode;
    const isMining = mode === 'mining' || node.kind === 'ore_vein';
    const isHerblore = mode === 'herblore' || node.kind === 'herb_patch';
    const isRunecrafting = mode === 'runecrafting' || node.kind === 'rune_essence_rock';
    const treeDef = WOODCUTTING_TREE_TIERS[node.tierId] ?? WOODCUTTING_TREE_TIERS.oak_tree;
    const oreDef = MINING_ORE_TIERS[node.tierId] ?? MINING_ORE_TIERS.copper_vein;
    const herbDef = HERB_PATCH_TIERS[node.tierId] ?? HERB_PATCH_TIERS.sunleaf_patch;
    const essDef = RUNE_ESSENCE_TIERS[node.tierId] ?? RUNE_ESSENCE_TIERS.rune_essence_rock;

    const isWoodcutting = !isMining && !isHerblore && !isRunecrafting;
    this.setPlayerAim(sp, node.x - sp.state.x, node.y - sp.state.y);
    sp.state.attackAnimUntil = nowMs + (isWoodcutting || isMining ? 340 : 280);
    sp.state.attackDirX = sp.state.aimX;
    sp.state.attackDirY = sp.state.aimY;

    const prevHp = node.hp;
    if (damage > 0) {
      const effectiveDamage = isWoodcutting ? 1 : damage;
      node.hp = Math.max(0, node.hp - effectiveDamage);
    }

    const fallbackText = isMining
      ? isCritChop
        ? 'ORE CRIT!'
        : 'CLINK!'
      : isHerblore
        ? isCritChop
          ? 'CLEAN ROOT! 2×'
          : 'SNIP!'
        : isRunecrafting
          ? isCritChop
            ? 'SURGE! 2×'
            : 'SIPHON!'
          : isCritChop
            ? 'CLEAN SPLIT! +XP'
            : 'CHOP!';
    const fallbackColor = isMining
      ? isCritChop
        ? '#fb923c'
        : '#cbd5e1'
      : isHerblore
        ? isCritChop
          ? '#4ade80'
          : '#86efac'
        : isRunecrafting
          ? isCritChop
            ? '#e879f9'
            : '#c084fc'
          : isCritChop
            ? '#ffd54f'
            : '#c8a97e';

    this.emitEffect(zone.id, {
      kind: 'chop',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: node.x,
      toY: node.y,
      text: strike?.callout ?? fallbackText,
      color: strike?.color ?? fallbackColor,
      timestamp: nowMs
    });

    // Tiered Standing-Timber Woodcutting:
    // - Tier 1 Oak Trees hold 1 log and fall cleanly on the harvest chop.
    // - Stronger trees (Silver Birch 2–3, Weeping Willow 3–5, Ancient Elderwood 5–7, Ashen Ironwood 7–10)
    //   stay standing while carving 1 log per clean chop until their timber reserve (`hp`) runs out!
    // - Chipping blows grant light Learning XP while keeping an active axe rhythm; Heavy / Sweet-Spot cuts award +30% XP.
    if (isWoodcutting) {
      const activeChoppers: Array<{ sp: ServerPlayer; axeTier: number; sweetSpotHits: number }> = [];
      for (const other of this.players.values()) {
        if (other.woodcutSession?.nodeId === node.id) {
          activeChoppers.push({
            sp: other,
            axeTier: other.woodcutSession.axeTier,
            sweetSpotHits: other.woodcutSession.sweetSpotHits
          });
        }
      }
      if (!activeChoppers.some((entry) => entry.sp.state.id === sp.state.id)) {
        activeChoppers.push({ sp, axeTier: sess.axeTier, sweetSpotHits: sess.sweetSpotHits });
      }
      const isCoOp = activeChoppers.length >= 2;
      const coopXpMult = isCoOp ? 1.15 : 1;
      const coopSuffix = isCoOp ? ' • Co-op +15% XP!' : '';

      const grantLogsToPlayer = (
        gSp: ServerPlayer,
        axeTier: number,
        carvedCount: number,
        heavyBonus: boolean,
        sweetBonus: boolean,
        felledTree: boolean
      ): { overflowQty: number; qty: number; logName: string; xpGain: number } => {
        const gStats = computePlayerStats(gSp.state, nowMs);
        const wcLvl = gSp.state.skills.woodcutting.level;
        const diaryDoubleLogs = hasDiaryPerk(gSp.state, 'whisperwood_double_logs') ? 0.15 : 0;
        const masteryDoubleChance =
          treeDef.maxLogs <= 1
            ? 0
            : (axeTier - 1) * 0.04 + Math.min(0.08, Math.max(0, wcLvl - treeDef.reqLevel) * 0.004);
        const bonusLogChance =
          masteryDoubleChance + gStats.doubleGatherChance + diaryDoubleLogs + gStats.skillMilestones.bonusLogChancePct;
        const bonusLog = bonusLogChance > 0 && this.rng() < bonusLogChance ? 1 : 0;
        const qty = Math.max(1, carvedCount + bonusLog);
        const strikeXpMult = heavyBonus ? 1.3 : sweetBonus ? 1.15 : 1;
        const baseXpGain = Math.round(treeDef.xp * qty * strikeXpMult);
        const xpGain = Math.round(baseXpGain * gStats.gatherXpMultiplier * coopXpMult);

        const stored = this.addRawGatheredItem(gSp.state, treeDef.logTemplateId, qty);
        const logName = stored.firstItem?.name ?? ITEM_TEMPLATES[treeDef.logTemplateId]?.name ?? treeDef.logTemplateId;
        if (stored.overflowQty > 0) {
          for (let o = 0; o < stored.overflowQty; o++) {
            const drop = createItemInstance(treeDef.logTemplateId, { id: generateId(), quantity: 1, rng: this.rng });
            this.spawnGroundLoot(zone, gSp.state.x, gSp.state.y, { item: drop, rarity: drop.rarity, label: drop.name }, nowMs);
          }
          this.notifyInventoryFull(gSp, logName, nowMs, true);
        }

        this.grantLifeSkillXp(gSp, zone, 'woodcutting', xpGain, nowMs);
        this.incrementDiaryStat(gSp.state, 'logsChopped', qty);
        this.tryRollPetDrop(gSp, zone, 'timber_beaver', PET_DROP_CHANCES.woodcutting, nowMs);
        gSp.dirtySave = true;

        const harnessCap = getResourcePouchCapacity(gSp.state.skills.woodcutting.level).capacity;
        const harnessUsed = getResourcePouchUsed(gSp.state.resourcePouches, 'log');
        const destHint =
          stored.storedInPouch > 0 && stored.storedInBag === 0
            ? ` → Timber Harness ${harnessUsed}/${harnessCap}`
            : '';

        this.emitEffect(zone.id, {
          kind: 'loot',
          fromX: node.x,
          fromY: node.y,
          toX: gSp.state.x,
          toY: gSp.state.y,
          text: `+${qty} ${logName}`,
          color: '#a3e670',
          timestamp: nowMs
        });
        gSp.send({
          type: 'toast',
          text: felledTree
            ? `Felled ${treeDef.name}: +${qty} ${logName}${destHint} (+${xpGain} Woodcutting XP${coopSuffix})!`
            : `Split +${qty} ${logName}${destHint} (+${xpGain} Woodcutting XP${coopSuffix})`,
          tone: 'success'
        });
        gSp.send({
          type: 'skill_haul',
          haul: {
            skill: 'woodcutting',
            mode: 'gather',
            templateId: treeDef.logTemplateId,
            itemName: logName,
            rarity: stored.firstItem?.rarity ?? ITEM_TEMPLATES[treeDef.logTemplateId]?.defaultRarity ?? 'common',
            quantity: qty,
            xp: xpGain,
            pouchKind: 'log',
            pouchUsed: harnessUsed,
            pouchCap: harnessCap,
            storedInPouch: stored.storedInPouch,
            storedInBag: stored.storedInBag,
            bagUsed: gSp.state.inventory.length,
            bagMax: MAX_INVENTORY_SIZE
          }
        });
        for (let i = 0; i < qty; i++) {
          this.dispatchQuestEvent(
            gSp,
            zone,
            { kind: 'tree_chopped', logTemplateId: treeDef.logTemplateId, zoneId: zone.id },
            nowMs
          );
        }
        this.advanceTutorialProgress(gSp, zone, { kind: 'skills' }, nowMs);
        return { overflowQty: stored.overflowQty, qty, logName, xpGain };
      };

      // 1. Chipping/working swing on a standing tree: award light Learning XP & keep swinging rhythmically!
      if (damage <= 0) {
        const gStats = computePlayerStats(sp.state, nowMs);
        const learningBaseXp = Math.max(1, Math.round(treeDef.xp * 0.04));
        const learningXp = this.grantLifeSkillXp(sp, zone, 'woodcutting', Math.round(learningBaseXp * gStats.gatherXpMultiplier), nowMs);
        sp.dirtySave = true;
        const wcLvlNow = sp.state.skills.woodcutting.level;
        const wcMasteryNow = computeGatherMasteryProfile('woodcutting', wcLvlNow, sess.axeTier, node.reqLevel);
        sp.send({
          type: 'woodcut_state',
          session: {
            nodeId: node.id,
            mode,
            treeName: treeDef.name,
            reqLevel: node.reqLevel,
            logTemplateId: treeDef.logTemplateId,
            toolTemplateId: sess.toolTemplateId,
            hp: node.hp,
            maxHp: node.maxHp,
            axeTier: sess.axeTier,
            woodcuttingLevel: wcLvlNow,
            chopIntervalMs: sess.chopIntervalMs,
            masteryBand: wcMasteryNow.mastery.band,
            masteryLabel: wcMasteryNow.mastery.label,
            cleanHitPct: wcMasteryNow.cleanHitPct,
            lastActionText: `${strike?.statusHint ?? 'Knotty wood'} (+${learningXp} XP)`,
            lastHitOutcome: 'glance'
          }
        });
        return;
      }

      // 2. Clean or Heavy strike! Harvest 1 log while tree stands or as it falls!
      const carvedLogs = Math.max(1, prevHp - node.hp);
      const felledNow = node.hp <= 0;
      const harvest = grantLogsToPlayer(
        sp,
        sess.axeTier,
        carvedLogs,
        isCritChop,
        sess.sweetSpotHits > 0,
        felledNow
      );

      if (!felledNow) {
        if (isCritChop) {
          sess.nextChopAt = Math.min(sess.nextChopAt, nowMs + Math.max(460, Math.round(sess.chopIntervalMs * 0.75)));
        }
        // Stop AFK chopping cleanly if both Timber Harness and Backpack are completely full!
        const harnessFull =
          getResourcePouchUsed(sp.state.resourcePouches, 'log') >=
          getResourcePouchCapacity(sp.state.skills.woodcutting.level).capacity;
        const bagFull = sp.state.inventory.length >= MAX_INVENTORY_SIZE;
        if (harvest.overflowQty > 0 || (harnessFull && bagFull)) {
          this.cancelActiveSkilling(sp, true);
          this.sendZoneSnapshotToPlayer(sp, nowMs);
          return;
        }
        const wcLvlNow = sp.state.skills.woodcutting.level;
        const wcMasteryNow = computeGatherMasteryProfile('woodcutting', wcLvlNow, sess.axeTier, node.reqLevel);
        sp.send({
          type: 'woodcut_state',
          session: {
            nodeId: node.id,
            mode,
            treeName: treeDef.name,
            reqLevel: node.reqLevel,
            logTemplateId: treeDef.logTemplateId,
            toolTemplateId: sess.toolTemplateId,
            hp: node.hp,
            maxHp: node.maxHp,
            axeTier: sess.axeTier,
            woodcuttingLevel: wcLvlNow,
            chopIntervalMs: sess.chopIntervalMs,
            masteryBand: wcMasteryNow.mastery.band,
            masteryLabel: wcMasteryNow.mastery.label,
            cleanHitPct: wcMasteryNow.cleanHitPct,
            lastActionText: isCritChop
              ? `Deep Cut! +${harvest.qty} ${harvest.logName} (+30% XP)`
              : `+${harvest.qty} ${harvest.logName} carved!`,
            lastHitOutcome: isCritChop ? 'heavy' : 'hit'
          }
        });
        this.sendZoneSnapshotToPlayer(sp, nowMs);
        return;
      }

      // 3. Final log felled the tree into a regrowing stump!
      const rawRespawn = node.respawnMs || treeDef.respawnMs || 18_000;
      node.depletedUntil = nowMs + Math.round(rawRespawn * (isCoOp ? 0.85 : 1));
      this.emitEffect(zone.id, {
        kind: 'chop',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: node.x,
        toY: node.y,
        text: 'TIMBER!',
        color: '#fde047',
        timestamp: nowMs
      });
      for (const entry of activeChoppers) {
        this.cancelActiveSkilling(entry.sp, true);
        if (entry.sp.state.id !== sp.state.id) {
          // Friendly co-op parting log for friends actively chopping alongside you when the tree topples
          grantLogsToPlayer(entry.sp, entry.axeTier, 1, false, entry.sweetSpotHits > 0, true);
        }
        this.sendZoneSnapshotToPlayer(entry.sp, nowMs);
      }
      return;
    }

    if (node.hp > 0) {
      const nodeName = isMining
        ? oreDef.name
        : isHerblore
          ? herbDef.name
          : isRunecrafting
            ? essDef.name
            : treeDef.name;
      const itemTemplateId = isMining
        ? oreDef.oreTemplateId
        : isHerblore
          ? herbDef.herbTemplateId
          : isRunecrafting
            ? essDef.essenceTemplateId
            : treeDef.logTemplateId;
      let actionText = strike?.statusHint;
      if (damage <= 0) {
        const gStats = computePlayerStats(sp.state, nowMs);
        const nodeBaseXp = isMining ? oreDef.xp : isHerblore ? herbDef.xp : isRunecrafting ? essDef.xp : treeDef.xp;
        const skillKey: 'mining' | 'herblore' | 'runecrafting' | 'woodcutting' = isMining
          ? 'mining'
          : isHerblore
            ? 'herblore'
            : isRunecrafting
              ? 'runecrafting'
              : 'woodcutting';
        const learningBaseXp =
          isMining || isWoodcutting
            ? Math.max(1, Math.round(nodeBaseXp * 0.04))
            : Math.max(2, Math.round(nodeBaseXp * 0.12));
        const learningXp = this.grantLifeSkillXp(
          sp,
          zone,
          skillKey,
          Math.round(learningBaseXp * gStats.gatherXpMultiplier),
          nowMs
        );
        sp.dirtySave = true;
        actionText = `${strike?.statusHint ?? 'Glancing strike'} (+${learningXp} XP)`;
      }
      const skillLvl = isMining
        ? sp.state.skills.mining.level
        : isHerblore
          ? sp.state.skills.herblore.level
          : isRunecrafting
            ? sp.state.skills.runecrafting.level
            : sp.state.skills.woodcutting.level;

      sp.send({
        type: 'woodcut_state',
        session: {
          nodeId: node.id,
          mode,
          treeName: nodeName,
          logTemplateId: itemTemplateId,
          toolTemplateId: sess.toolTemplateId,
          hp: node.hp,
          maxHp: node.maxHp,
          axeTier: sess.axeTier,
          woodcuttingLevel: skillLvl,
          chopIntervalMs: sess.chopIntervalMs,
          lastActionText: actionText,
          lastHitOutcome: strike?.outcome ?? (isCritChop ? 'heavy' : 'hit')
        }
      });
      return;
    }

    // Node depleted (Mining / Herblore / Runecrafting) — Co-Op Friendly!
    const participants: Array<{ sp: ServerPlayer; axeTier: number; sweetSpotHits: number }> = [];
    for (const other of this.players.values()) {
      if (other.woodcutSession?.nodeId === node.id) {
        participants.push({
          sp: other,
          axeTier: other.woodcutSession.axeTier,
          sweetSpotHits: other.woodcutSession.sweetSpotHits
        });
      }
    }
    if (!participants.some((entry) => entry.sp.state.id === sp.state.id)) {
      participants.push({ sp, axeTier: sess.axeTier, sweetSpotHits: sess.sweetSpotHits });
    }
    const isCoOp = participants.length >= 2;
    const coopXpMult = isCoOp ? 1.15 : 1;
    const coopSuffix = isCoOp ? ' • Co-op +15% XP!' : '';

    const fallbackRespawn = isHerblore ? herbDef.respawnMs : isRunecrafting ? essDef.respawnMs : 16_000;
    const rawRespawn = node.respawnMs || fallbackRespawn;
    node.depletedUntil = nowMs + Math.round(rawRespawn * (isCoOp ? 0.85 : 1));

    for (const entry of participants) {
      this.cancelActiveSkilling(entry.sp, true);
    }

    for (const entry of participants) {
      const gSp = entry.sp;
      const gStats = computePlayerStats(gSp.state, nowMs);

      if (isHerblore) {
        const herbLvl = gSp.state.skills.herblore.level;
        const bonusChance = Math.min(0.4, (herbLvl - 1) * 0.03) + gStats.doubleGatherChance;
        const qty = this.rng() < bonusChance ? 2 : 1;
        const xpGain = Math.round(herbDef.xp * gStats.gatherXpMultiplier * coopXpMult);

        const herbItem = createItemInstance(herbDef.herbTemplateId, { id: generateId(), quantity: qty, rng: this.rng });
        const added = this.addItemToInventory(gSp.state, herbItem);
        if (!added) {
          this.spawnGroundLoot(zone, gSp.state.x, gSp.state.y, { item: herbItem, rarity: herbItem.rarity, label: herbItem.name }, nowMs);
          this.notifyInventoryFull(gSp, herbItem.name, nowMs, true);
        }

        this.grantLifeSkillXp(gSp, zone, 'herblore', xpGain, nowMs);
        this.incrementDiaryStat(gSp.state, 'herbsGathered', qty);
        gSp.dirtySave = true;

        this.emitEffect(zone.id, {
          kind: 'loot',
          fromX: node.x,
          fromY: node.y,
          toX: gSp.state.x,
          toY: gSp.state.y,
          text: `+${qty} ${herbItem.name}`,
          color: herbDef.accentColor,
          timestamp: nowMs
        });
        gSp.send({
          type: 'toast',
          text: `Foraged ${qty}× ${herbItem.name}! (+${xpGain} Herblore XP${coopSuffix})`,
          tone: 'success'
        });
        gSp.send({
          type: 'skill_haul',
          haul: {
            skill: 'herblore',
            mode: 'gather',
            templateId: herbDef.herbTemplateId,
            itemName: herbItem.name,
            rarity: herbItem.rarity,
            quantity: qty,
            xp: xpGain,
            bagUsed: gSp.state.inventory.length,
            bagMax: MAX_INVENTORY_SIZE
          }
        });
        for (let i = 0; i < qty; i++) {
          this.dispatchQuestEvent(
            gSp,
            zone,
            { kind: 'herb_gathered', herbTemplateId: herbDef.herbTemplateId, zoneId: zone.id },
            nowMs
          );
        }
        this.advanceTutorialProgress(gSp, zone, { kind: 'skills' }, nowMs);
        this.sendZoneSnapshotToPlayer(gSp, nowMs);
        continue;
      }

      if (isRunecrafting) {
        const rcLvl = gSp.state.skills.runecrafting.level;
        const span = Math.max(1, essDef.yieldMax - essDef.yieldMin + 1);
        let qty = essDef.yieldMin + Math.floor(this.rng() * span);
        if (this.rng() < Math.min(0.35, (rcLvl - 1) * 0.03) + gStats.doubleGatherChance) {
          qty += 1;
        }
        const xpGain = Math.round(essDef.xp * gStats.gatherXpMultiplier * coopXpMult);

        const essItem = createItemInstance(essDef.essenceTemplateId, { id: generateId(), quantity: qty, rng: this.rng });
        const added = this.addItemToInventory(gSp.state, essItem);
        if (!added) {
          this.spawnGroundLoot(zone, gSp.state.x, gSp.state.y, { item: essItem, rarity: essItem.rarity, label: essItem.name }, nowMs);
          this.notifyInventoryFull(gSp, essItem.name, nowMs, true);
        }

        this.grantLifeSkillXp(gSp, zone, 'runecrafting', xpGain, nowMs);
        gSp.dirtySave = true;

        this.emitEffect(zone.id, {
          kind: 'loot',
          fromX: node.x,
          fromY: node.y,
          toX: gSp.state.x,
          toY: gSp.state.y,
          text: `+${qty} ${essItem.name}`,
          color: essDef.accentColor,
          timestamp: nowMs
        });
        gSp.send({
          type: 'toast',
          text: `Harvested ${qty}× ${essItem.name}! (+${xpGain} Runecrafting XP${coopSuffix})`,
          tone: 'success'
        });
        gSp.send({
          type: 'skill_haul',
          haul: {
            skill: 'runecrafting',
            mode: 'gather',
            templateId: essDef.essenceTemplateId,
            itemName: essItem.name,
            rarity: essItem.rarity,
            quantity: qty,
            xp: xpGain,
            bagUsed: gSp.state.inventory.length,
            bagMax: MAX_INVENTORY_SIZE
          }
        });
        for (let i = 0; i < qty; i++) {
          this.recordTownBoardEvent(gSp, zone, { kind: 'essence_gathered', zoneId: zone.id }, nowMs);
          this.dispatchQuestEvent(
            gSp,
            zone,
            { kind: 'essence_gathered', essenceTemplateId: essDef.essenceTemplateId, zoneId: zone.id },
            nowMs
          );
        }
        this.advanceTutorialProgress(gSp, zone, { kind: 'skills' }, nowMs);
        this.sendZoneSnapshotToPlayer(gSp, nowMs);
        continue;
      }

      if (isMining) {
        const miningLvl = gSp.state.skills.mining.level;
        const bonusOreChance =
          (entry.axeTier - 1) * 0.2 + Math.min(0.35, (miningLvl - 1) * 0.035) + gStats.doubleGatherChance;
        const qty = this.rng() < bonusOreChance ? 2 : 1;
        const baseXpGain = entry.sweetSpotHits > 0 ? Math.round(oreDef.xp * 1.2) : oreDef.xp;
        const xpGain = Math.round(baseXpGain * gStats.gatherXpMultiplier * coopXpMult);

        const stored = this.addRawGatheredItem(gSp.state, oreDef.oreTemplateId, qty);
        const oreName = stored.firstItem?.name ?? ITEM_TEMPLATES[oreDef.oreTemplateId]?.name ?? oreDef.oreTemplateId;
        if (stored.overflowQty > 0) {
          for (let o = 0; o < stored.overflowQty; o++) {
            const drop = createItemInstance(oreDef.oreTemplateId, { id: generateId(), quantity: 1, rng: this.rng });
            this.spawnGroundLoot(zone, gSp.state.x, gSp.state.y, { item: drop, rarity: drop.rarity, label: drop.name }, nowMs);
          }
          this.notifyInventoryFull(gSp, oreName, nowMs, true);
        }

        this.grantLifeSkillXp(gSp, zone, 'mining', xpGain, nowMs);
        this.incrementDiaryStat(gSp.state, 'oresMined', qty);
        const bonusGemId = rollMiningBonusGem(oreDef.tierId, gStats.skillMilestones.gemFindBonusPct, this.rng);
        let gemBonusText = '';
        if (bonusGemId && ITEM_TEMPLATES[bonusGemId]) {
          const gemItem = createItemInstance(bonusGemId, { id: generateId(), quantity: 1, rng: this.rng });
          const gemAdded = this.addItemToInventory(gSp.state, gemItem);
          if (!gemAdded) {
            this.spawnGroundLoot(zone, gSp.state.x, gSp.state.y, { item: gemItem, rarity: gemItem.rarity, label: gemItem.name }, nowMs);
          }
          gemBonusText = ` + Found ${gemItem.name}!`;
          this.emitEffect(zone.id, {
            kind: 'loot',
            fromX: node.x,
            fromY: node.y - 0.3,
            toX: gSp.state.x,
            toY: gSp.state.y - 0.3,
            text: `✦ ${gemItem.name}!`,
            color: '#38bdf8',
            timestamp: nowMs
          });
        }
        this.tryRollPetDrop(gSp, zone, 'quarry_golem', PET_DROP_CHANCES.mining, nowMs);
        this.tryRollMountDrop(gSp, zone, 'iron_ram', MOUNT_DROP_CHANCES.mining, 'Mining', nowMs);
        gSp.dirtySave = true;

        const sackCap = getResourcePouchCapacity(gSp.state.skills.mining.level).capacity;
        const sackUsed = getResourcePouchUsed(gSp.state.resourcePouches, 'ore');
        const destHint =
          stored.storedInPouch > 0 && stored.storedInBag === 0
            ? ` → Ore Sack ${sackUsed}/${sackCap}`
            : '';

        this.emitEffect(zone.id, {
          kind: 'loot',
          fromX: node.x,
          fromY: node.y,
          toX: gSp.state.x,
          toY: gSp.state.y,
          text: `+${qty} ${oreName}`,
          color: oreDef.veinColor,
          timestamp: nowMs
        });
        gSp.send({
          type: 'toast',
          text: `Mined ${oreDef.name}: +${qty} ${oreName}${destHint}${gemBonusText} (+${xpGain} Mining XP${coopSuffix})!`,
          tone: 'success'
        });
        gSp.send({
          type: 'skill_haul',
          haul: {
            skill: 'mining',
            mode: 'gather',
            templateId: oreDef.oreTemplateId,
            itemName: oreName,
            rarity: stored.firstItem?.rarity ?? ITEM_TEMPLATES[oreDef.oreTemplateId]?.defaultRarity ?? 'common',
            quantity: qty,
            xp: xpGain,
            pouchKind: 'ore',
            pouchUsed: sackUsed,
            pouchCap: sackCap,
            storedInPouch: stored.storedInPouch,
            storedInBag: stored.storedInBag,
            bagUsed: gSp.state.inventory.length,
            bagMax: MAX_INVENTORY_SIZE
          }
        });
        this.dispatchQuestEvent(
          gSp,
          zone,
          { kind: 'ore_mined', oreTemplateId: oreDef.oreTemplateId, zoneId: zone.id },
          nowMs
        );
        this.advanceTutorialProgress(gSp, zone, { kind: 'skills' }, nowMs);
        continue;
      }
    }
  }

  private canFitSingleCraftOutput(
    state: PlayerState,
    ingredients: Array<{ templateId: string; quantity: number }>,
    outputTemplateId: string,
    stackable: boolean
  ): boolean {
    if (stackable && canFitItemInInventory(state, { templateId: outputTemplateId })) {
      return true;
    }
    let freedSlots = 0;
    for (const ing of ingredients) {
      let need = ing.quantity;
      for (const item of state.inventory) {
        if (need <= 0) break;
        if (item.templateId !== ing.templateId) continue;
        if (item.quantity <= need) {
          need -= item.quantity;
          freedSlots += 1;
        } else {
          need = 0;
        }
      }
    }
    const availableSlots = MAX_INVENTORY_SIZE - state.inventory.length + freedSlots;
    return availableSlots >= 1;
  }

  private handleCookRecipe(sp: ServerPlayer, recipeId: string, rawCount: number, nowMs: number): void {
    const zone = this.getZoneForPlayer(sp);
    const nearFire = zone.resourceNodes.find(
      (n) => n.kind === 'campfire' && Math.hypot(sp.state.x - n.x, sp.state.y - n.y) <= 3.4
    );
    if (!nearFire) {
      sp.send({ type: 'toast', text: 'Stand next to a Campfire or Cooking Hearth to cook!', tone: 'warning' });
      return;
    }

    const recipe = COOKING_RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return;

    const stationTier = getCookingStationTier(nearFire.id, nearFire.tierId);
    if (stationTier < recipe.reqStationTier) {
      const reqMeta = COOKING_STATION_TIERS[recipe.reqStationTier];
      const outName = ITEM_TEMPLATES[recipe.outputTemplateId]?.name ?? recipe.outputTemplateId;
      sp.send({
        type: 'toast',
        text: `${outName} requires a ${reqMeta.shortName} — visit ${reqMeta.locationHint}!`,
        tone: 'warning'
      });
      return;
    }

    const cookLvl = sp.state.skills.cooking.level;
    if (cookLvl < recipe.reqLevel) {
      sp.send({
        type: 'toast',
        text: `Requires Cooking Lv.${recipe.reqLevel} (you are Lv.${cookLvl}).`,
        tone: 'warning'
      });
      return;
    }

    const desired = Math.max(1, Math.min(MAX_STATION_CRAFT_BATCH, Math.floor(Number(rawCount) || 1)));
    let maxCraftable = desired;
    for (const ing of recipe.ingredients) {
      const owned = getConsumableQuantity(sp.state, ing.templateId);
      maxCraftable = Math.min(maxCraftable, Math.floor(owned / ing.quantity));
    }

    if (maxCraftable <= 0) {
      const missingNames = recipe.ingredients
        .map((ing) => `${ing.quantity}× ${ITEM_TEMPLATES[ing.templateId]?.name ?? ing.templateId}`)
        .join(' + ');
      sp.send({ type: 'toast', text: `Need ${missingNames} to cook this dish.`, tone: 'warning' });
      return;
    }

    const outTpl = ITEM_TEMPLATES[recipe.outputTemplateId];
    if (!outTpl) return;

    if (!this.canFitSingleCraftOutput(sp.state, recipe.ingredients, recipe.outputTemplateId, Boolean(outTpl.stackable))) {
      this.notifyInventoryFull(sp, outTpl.name, nowMs, true);
      return;
    }

    this.cancelActiveSkilling(sp, true);
    this.clearTarget(sp);

    // Start cooking smoothly from wherever the player is standing around the station (never shove them to the bottom!)
    this.setPlayerAim(sp, nearFire.x - sp.state.x, nearFire.y - sp.state.y);

    const cookStats = computePlayerStats(sp.state, nowMs);
    const perItemMs = computeStationCraftDurationMs(
      recipe.cookDurationMs ?? 6400,
      cookLvl,
      recipe.reqLevel,
      cookStats.gatherSpeedBonus
    );

    sp.craftSession = {
      skill: 'cooking',
      recipeId: recipe.id,
      nodeId: nearFire.id,
      stationX: nearFire.x,
      stationY: nearFire.y,
      stationTier,
      total: maxCraftable,
      completed: 0,
      perItemMs,
      nextCompleteAt: nowMs + perItemMs
    };
    sp.state.activeSkill = 'cooking';
    sp.state.skillNodeId = nearFire.id;
    sp.state.skillTargetX = nearFire.x;
    sp.state.skillTargetY = nearFire.y;
    sp.state.skillAnimVariant = 'cook';
    sp.state.skillAnimStartedAt = nowMs;
    sp.state.skillAnimUntil = nowMs + perItemMs;
    sp.state.skillBatchIndex = 1;
    sp.state.skillBatchTotal = maxCraftable;
    sp.state.skillActivityLabel = `Cooking ${outTpl.name}`;
    sp.state.skillActivityIcon = recipe.outputTemplateId;
    sp.dirtySave = true;

    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleSmithRecipe(sp: ServerPlayer, recipeId: string, rawCount: number, nowMs: number): void {
    const zone = this.getZoneForPlayer(sp);
    const nearbyAnvils = zone.resourceNodes
      .filter((n) => n.kind === 'anvil' && Math.hypot(sp.state.x - n.x, sp.state.y - n.y) <= 4.2)
      .sort(
        (a, b) =>
          Math.hypot(sp.state.x - a.x, sp.state.y - a.y) - Math.hypot(sp.state.x - b.x, sp.state.y - b.y)
      );
    const nearAnvil = nearbyAnvils[0];
    if (!nearAnvil) {
      sp.send({
        type: 'toast',
        text: "Stand next to a Blast Smelter, Quarry Forge, or Orin's Grand Smithy to smelt or smith!",
        tone: 'warning'
      });
      return;
    }

    const recipe = SMITHING_RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return;

    const stationMeta = getSmithingStationMeta(nearAnvil.id, nearAnvil.tierId);
    const stationCheck = canStationCraftSmithingRecipe(stationMeta, recipe);
    if (!stationCheck.ok) {
      sp.send({
        type: 'toast',
        text: stationCheck.reason ?? 'This station cannot craft that recipe.',
        tone: 'warning'
      });
      return;
    }

    const smithLvl = sp.state.skills.smithing.level;
    if (smithLvl < recipe.reqLevel) {
      sp.send({
        type: 'toast',
        text: `Requires Smithing Lv.${recipe.reqLevel} (you are Lv.${smithLvl}).`,
        tone: 'warning'
      });
      return;
    }

    const outTpl = ITEM_TEMPLATES[recipe.outputTemplateId];
    if (!outTpl) return;

    // Prevent Starfall Ch.4 soft-trap: while forging their first Bronze Weapon on Starfall,
    // guide heroes to forge their own class weapon instead of spending their bars on an un-equippable weapon.
    const isStarfallStarterWeapon =
      recipe.id === 'smith_starfall_bronze_sword' ||
      recipe.id === 'smith_starfall_oak_shortbow' ||
      recipe.id === 'smith_starfall_bronze_staff';
    if (
      isStarfallStarterWeapon &&
      isTutorialZoneId(zone.id) &&
      outTpl.classRestriction &&
      outTpl.classRestriction !== sp.state.classId
    ) {
      const ownWeaponName =
        sp.state.classId === 'ranger'
          ? 'Cured Oak Shortbow'
          : sp.state.classId === 'wizard'
            ? 'Runed Bronze Staff'
            : 'Bronze Shortsword';
      sp.send({
        type: 'toast',
        text: `Forge your class weapon (${ownWeaponName}) so you can equip it!`,
        tone: 'warning'
      });
      return;
    }

    const desired = Math.max(
      1,
      Math.min(outTpl.stackable ? MAX_STATION_CRAFT_BATCH : 5, Math.floor(Number(rawCount) || 1))
    );
    let maxCraftable = desired;
    for (const ing of recipe.ingredients) {
      const owned = getConsumableQuantity(sp.state, ing.templateId);
      maxCraftable = Math.min(maxCraftable, Math.floor(owned / ing.quantity));
    }

    if (maxCraftable <= 0) {
      const missingNames = recipe.ingredients
        .map((ing) => `${ing.quantity}× ${ITEM_TEMPLATES[ing.templateId]?.name ?? ing.templateId}`)
        .join(' + ');
      sp.send({ type: 'toast', text: `Need ${missingNames} to smith this item.`, tone: 'warning' });
      return;
    }

    if (outTpl.stackable) {
      if (!this.canFitSingleCraftOutput(sp.state, recipe.ingredients, recipe.outputTemplateId, true)) {
        this.notifyInventoryFull(sp, outTpl.name, nowMs, true);
        return;
      }
    } else {
      let freedSlots = 0;
      for (const ing of recipe.ingredients) {
        let need = ing.quantity * maxCraftable;
        for (const item of sp.state.inventory) {
          if (need <= 0) break;
          if (item.templateId !== ing.templateId) continue;
          if (item.quantity <= need) {
            need -= item.quantity;
            freedSlots += 1;
          } else {
            need = 0;
          }
        }
      }
      const availableSlots = MAX_INVENTORY_SIZE - sp.state.inventory.length + freedSlots;
      if (availableSlots < maxCraftable) {
        this.notifyInventoryFull(sp, outTpl.name, nowMs, true);
        return;
      }
    }

    this.cancelActiveSkilling(sp, true);
    this.clearTarget(sp);

    // Start forging smoothly from wherever the player stands around the forge (never shove them downward!)
    this.setPlayerAim(sp, nearAnvil.x - sp.state.x, nearAnvil.y - sp.state.y);

    const smithStats = computePlayerStats(sp.state, nowMs);
    const perItemMs = computeStationCraftDurationMs(
      getSmithingRecipeDurationMs(recipe),
      smithLvl,
      recipe.reqLevel,
      smithStats.gatherSpeedBonus
    );

    sp.craftSession = {
      skill: 'smithing',
      recipeId: recipe.id,
      nodeId: nearAnvil.id,
      stationX: nearAnvil.x,
      stationY: nearAnvil.y,
      stationTier: stationMeta.tier,
      total: maxCraftable,
      completed: 0,
      perItemMs,
      nextCompleteAt: nowMs + perItemMs
    };
    sp.state.activeSkill = 'smithing';
    sp.state.skillNodeId = nearAnvil.id;
    sp.state.skillTargetX = nearAnvil.x;
    sp.state.skillTargetY = nearAnvil.y;
    sp.state.skillAnimVariant = 'smith';
    sp.state.skillAnimStartedAt = nowMs;
    sp.state.skillAnimUntil = nowMs + perItemMs;
    sp.state.skillBatchIndex = 1;
    sp.state.skillBatchTotal = maxCraftable;
    sp.state.skillActivityLabel = `${recipe.category === 'smelt' ? 'Smelting' : 'Forging'} ${outTpl.name}`;
    sp.state.skillActivityIcon = recipe.outputTemplateId;
    sp.dirtySave = true;

    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleBrewElixir(sp: ServerPlayer, recipeId: string, rawCount: number, nowMs: number): void {
    const zone = this.getZoneForPlayer(sp);
    const nearStation =
      zone.resourceNodes.find(
        (n) => n.kind === 'cauldron' && Math.hypot(sp.state.x - n.x, sp.state.y - n.y) <= 4.0
      ) ??
      zone.map.npcs.find(
        (n) => n.role === 'apothecary' && Math.hypot(sp.state.x - n.x, sp.state.y - n.y) <= 4.0
      );
    if (!nearStation) {
      sp.send({ type: 'toast', text: 'Stand next to an Alchemy Cauldron to brew Elixirs!', tone: 'warning' });
      return;
    }

    const recipe = HERBLORE_RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return;

    const herbLvl = sp.state.skills.herblore.level;
    if (herbLvl < recipe.reqLevel) {
      sp.send({
        type: 'toast',
        text: `Requires Herblore Lv.${recipe.reqLevel} (you are Lv.${herbLvl}).`,
        tone: 'warning'
      });
      return;
    }

    const outTpl = ITEM_TEMPLATES[recipe.outputTemplateId];
    if (!outTpl) return;

    const desired = Math.max(1, Math.min(MAX_STATION_CRAFT_BATCH, Math.floor(Number(rawCount) || 1)));
    let maxCraftable = desired;
    for (const ing of recipe.ingredients) {
      const owned = getConsumableQuantity(sp.state, ing.templateId);
      maxCraftable = Math.min(maxCraftable, Math.floor(owned / ing.quantity));
    }

    if (maxCraftable <= 0) {
      const missingNames = recipe.ingredients
        .map((ing) => `${ing.quantity}× ${ITEM_TEMPLATES[ing.templateId]?.name ?? ing.templateId}`)
        .join(' + ');
      sp.send({ type: 'toast', text: `Need ${missingNames} to brew ${outTpl.name}.`, tone: 'warning' });
      return;
    }

    if (!this.canFitSingleCraftOutput(sp.state, recipe.ingredients, recipe.outputTemplateId, Boolean(outTpl.stackable))) {
      this.notifyInventoryFull(sp, outTpl.name, nowMs, true);
      return;
    }

    this.cancelActiveSkilling(sp, true);
    this.clearTarget(sp);
    // Start brewing smoothly from wherever the player stands around the cauldron (never shove them downward!)
    this.setPlayerAim(sp, nearStation.x - sp.state.x, nearStation.y - sp.state.y);

    const brewStats = computePlayerStats(sp.state, nowMs);
    const perItemMs = computeStationCraftDurationMs(
      getHerbloreRecipeDurationMs(recipe),
      herbLvl,
      recipe.reqLevel,
      brewStats.gatherSpeedBonus
    );

    sp.craftSession = {
      skill: 'herblore',
      recipeId: recipe.id,
      nodeId: nearStation.id,
      stationX: nearStation.x,
      stationY: nearStation.y,
      stationTier: 1,
      total: maxCraftable,
      completed: 0,
      perItemMs,
      nextCompleteAt: nowMs + perItemMs
    };
    sp.state.activeSkill = 'herblore';
    sp.state.skillNodeId = nearStation.id;
    sp.state.skillTargetX = nearStation.x;
    sp.state.skillTargetY = nearStation.y;
    sp.state.skillAnimVariant = 'brew';
    sp.state.skillAnimStartedAt = nowMs;
    sp.state.skillAnimUntil = nowMs + perItemMs;
    sp.state.skillBatchIndex = 1;
    sp.state.skillBatchTotal = maxCraftable;
    sp.state.skillActivityLabel = `Brewing ${outTpl.name}`;
    sp.state.skillActivityIcon = recipe.outputTemplateId;
    sp.dirtySave = true;

    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleCraftRune(sp: ServerPlayer, recipeId: string, rawCount: number, nowMs: number): void {
    const zone = this.getZoneForPlayer(sp);
    const nearAltar =
      zone.resourceNodes.find(
        (n) => n.kind === 'rune_altar' && Math.hypot(sp.state.x - n.x, sp.state.y - n.y) <= 4.0
      ) ??
      zone.map.npcs.find(
        (n) => n.role === 'explorer' && Math.hypot(sp.state.x - n.x, sp.state.y - n.y) <= 4.0
      );
    if (!nearAltar) {
      sp.send({ type: 'toast', text: 'Stand next to a Runic Altar to attune Runes!', tone: 'warning' });
      return;
    }

    const recipe = RUNECRAFTING_RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return;

    const rcLvl = sp.state.skills.runecrafting.level;
    if (rcLvl < recipe.reqLevel) {
      sp.send({
        type: 'toast',
        text: `Requires Runecrafting Lv.${recipe.reqLevel} (you are Lv.${rcLvl}).`,
        tone: 'warning'
      });
      return;
    }

    const outTpl = ITEM_TEMPLATES[recipe.outputTemplateId];
    if (!outTpl) return;

    const desired = Math.max(1, Math.min(MAX_STATION_CRAFT_BATCH, Math.floor(Number(rawCount) || 1)));
    let maxCraftable = desired;
    for (const ing of recipe.ingredients) {
      const owned = getConsumableQuantity(sp.state, ing.templateId);
      maxCraftable = Math.min(maxCraftable, Math.floor(owned / ing.quantity));
    }

    if (maxCraftable <= 0) {
      const missingNames = recipe.ingredients
        .map((ing) => `${ing.quantity}× ${ITEM_TEMPLATES[ing.templateId]?.name ?? ing.templateId}`)
        .join(' + ');
      sp.send({ type: 'toast', text: `Need ${missingNames} to craft ${outTpl.name}.`, tone: 'warning' });
      return;
    }

    if (!this.canFitSingleCraftOutput(sp.state, recipe.ingredients, recipe.outputTemplateId, Boolean(outTpl.stackable))) {
      this.notifyInventoryFull(sp, outTpl.name, nowMs, true);
      return;
    }

    this.cancelActiveSkilling(sp, true);
    this.clearTarget(sp);
    // Start Runecrafting smoothly from wherever the player stands around the altar (never shove them downward!)
    this.setPlayerAim(sp, nearAltar.x - sp.state.x, nearAltar.y - sp.state.y);

    const rcStats = computePlayerStats(sp.state, nowMs);
    const perItemMs = computeStationCraftDurationMs(
      getRunecraftingRecipeDurationMs(recipe),
      rcLvl,
      recipe.reqLevel,
      rcStats.gatherSpeedBonus
    );

    sp.craftSession = {
      skill: 'runecrafting',
      recipeId: recipe.id,
      nodeId: nearAltar.id,
      stationX: nearAltar.x,
      stationY: nearAltar.y,
      stationTier: 1,
      total: maxCraftable,
      completed: 0,
      perItemMs,
      nextCompleteAt: nowMs + perItemMs
    };
    sp.state.activeSkill = 'runecrafting';
    sp.state.skillNodeId = nearAltar.id;
    sp.state.skillTargetX = nearAltar.x;
    sp.state.skillTargetY = nearAltar.y;
    sp.state.skillAnimVariant = 'imbue';
    sp.state.skillAnimStartedAt = nowMs;
    sp.state.skillAnimUntil = nowMs + perItemMs;
    sp.state.skillBatchIndex = 1;
    sp.state.skillBatchTotal = maxCraftable;
    sp.state.skillActivityLabel = `Attuning ${outTpl.name}`;
    sp.state.skillActivityIcon = recipe.outputTemplateId;
    sp.dirtySave = true;

    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleFletchRecipe(sp: ServerPlayer, recipeId: string, rawCount: number, nowMs: number): void {
    const zone = this.getZoneForPlayer(sp);
    const nearBench = zone.resourceNodes.find(
      (n) => n.kind === 'fletching_bench' && Math.hypot(sp.state.x - n.x, sp.state.y - n.y) <= 4.2
    );
    if (!nearBench) {
      sp.send({ type: 'toast', text: 'Stand next to a Fletching Bench to fletch arrows, bows & staves!', tone: 'warning' });
      return;
    }

    const recipe = FLETCHING_RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return;

    const fletchLvl = sp.state.skills.fletching.level;
    if (fletchLvl < recipe.reqLevel) {
      sp.send({
        type: 'toast',
        text: `Requires Fletching Lv.${recipe.reqLevel} (you are Lv.${fletchLvl}).`,
        tone: 'warning'
      });
      return;
    }

    const outTpl = ITEM_TEMPLATES[recipe.outputTemplateId];
    if (!outTpl) return;

    const desired = Math.max(1, Math.min(MAX_STATION_CRAFT_BATCH, Math.floor(Number(rawCount) || 1)));
    let maxCraftable = desired;
    for (const ing of recipe.ingredients) {
      const owned = getConsumableQuantity(sp.state, ing.templateId);
      maxCraftable = Math.min(maxCraftable, Math.floor(owned / ing.quantity));
    }

    if (maxCraftable <= 0) {
      const missingNames = recipe.ingredients
        .map((ing) => `${ing.quantity}× ${ITEM_TEMPLATES[ing.templateId]?.name ?? ing.templateId}`)
        .join(' + ');
      sp.send({ type: 'toast', text: `Need ${missingNames} to fletch ${outTpl.name}.`, tone: 'warning' });
      return;
    }

    if (!this.canFitSingleCraftOutput(sp.state, recipe.ingredients, recipe.outputTemplateId, Boolean(outTpl.stackable))) {
      this.notifyInventoryFull(sp, outTpl.name, nowMs, true);
      return;
    }

    this.cancelActiveSkilling(sp, true);
    this.clearTarget(sp);
    this.setPlayerAim(sp, nearBench.x - sp.state.x, nearBench.y - sp.state.y);

    const fletchStats = computePlayerStats(sp.state, nowMs);
    const perItemMs = computeStationCraftDurationMs(
      getFletchingRecipeDurationMs(recipe),
      fletchLvl,
      recipe.reqLevel,
      fletchStats.gatherSpeedBonus
    );

    sp.craftSession = {
      skill: 'fletching',
      recipeId: recipe.id,
      nodeId: nearBench.id,
      stationX: nearBench.x,
      stationY: nearBench.y,
      stationTier: 1,
      total: maxCraftable,
      completed: 0,
      perItemMs,
      nextCompleteAt: nowMs + perItemMs
    };
    sp.state.activeSkill = 'fletching';
    sp.state.skillNodeId = nearBench.id;
    sp.state.skillTargetX = nearBench.x;
    sp.state.skillTargetY = nearBench.y;
    sp.state.skillAnimVariant = 'fletch';
    sp.state.skillAnimStartedAt = nowMs;
    sp.state.skillAnimUntil = nowMs + perItemMs;
    sp.state.skillBatchIndex = 1;
    sp.state.skillBatchTotal = maxCraftable;
    sp.state.skillActivityLabel = `Fletching ${outTpl.name}`;
    sp.state.skillActivityIcon = recipe.outputTemplateId;
    sp.dirtySave = true;

    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleCraftItemRecipe(sp: ServerPlayer, recipeId: string, rawCount: number, nowMs: number): void {
    const zone = this.getZoneForPlayer(sp);
    const nearBench = zone.resourceNodes.find(
      (n) => n.kind === 'crafting_bench' && Math.hypot(sp.state.x - n.x, sp.state.y - n.y) <= 4.2
    );
    if (!nearBench) {
      sp.send({ type: 'toast', text: 'Stand next to a Crafting Bench to cut gems, craft jewelry & tailor gear!', tone: 'warning' });
      return;
    }

    const recipe = CRAFTING_RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return;

    const craftLvl = sp.state.skills.crafting.level;
    if (craftLvl < recipe.reqLevel) {
      sp.send({
        type: 'toast',
        text: `Requires Crafting Lv.${recipe.reqLevel} (you are Lv.${craftLvl}).`,
        tone: 'warning'
      });
      return;
    }

    const outTpl = ITEM_TEMPLATES[recipe.outputTemplateId];
    if (!outTpl) return;

    const desired = Math.max(1, Math.min(MAX_STATION_CRAFT_BATCH, Math.floor(Number(rawCount) || 1)));
    let maxCraftable = desired;
    for (const ing of recipe.ingredients) {
      const owned = getConsumableQuantity(sp.state, ing.templateId);
      maxCraftable = Math.min(maxCraftable, Math.floor(owned / ing.quantity));
    }

    if (maxCraftable <= 0) {
      const missingNames = recipe.ingredients
        .map((ing) => `${ing.quantity}× ${ITEM_TEMPLATES[ing.templateId]?.name ?? ing.templateId}`)
        .join(' + ');
      sp.send({ type: 'toast', text: `Need ${missingNames} to craft ${outTpl.name}.`, tone: 'warning' });
      return;
    }

    if (!this.canFitSingleCraftOutput(sp.state, recipe.ingredients, recipe.outputTemplateId, Boolean(outTpl.stackable))) {
      this.notifyInventoryFull(sp, outTpl.name, nowMs, true);
      return;
    }

    this.cancelActiveSkilling(sp, true);
    this.clearTarget(sp);
    this.setPlayerAim(sp, nearBench.x - sp.state.x, nearBench.y - sp.state.y);

    const craftStats = computePlayerStats(sp.state, nowMs);
    const perItemMs = computeStationCraftDurationMs(
      getCraftingRecipeDurationMs(recipe),
      craftLvl,
      recipe.reqLevel,
      craftStats.gatherSpeedBonus
    );

    sp.craftSession = {
      skill: 'crafting',
      recipeId: recipe.id,
      nodeId: nearBench.id,
      stationX: nearBench.x,
      stationY: nearBench.y,
      stationTier: 1,
      total: maxCraftable,
      completed: 0,
      perItemMs,
      nextCompleteAt: nowMs + perItemMs
    };
    sp.state.activeSkill = 'crafting';
    sp.state.skillNodeId = nearBench.id;
    sp.state.skillTargetX = nearBench.x;
    sp.state.skillTargetY = nearBench.y;
    sp.state.skillAnimVariant = 'craft';
    sp.state.skillAnimStartedAt = nowMs;
    sp.state.skillAnimUntil = nowMs + perItemMs;
    sp.state.skillBatchIndex = 1;
    sp.state.skillBatchTotal = maxCraftable;
    sp.state.skillActivityLabel = recipe.category === 'gems' ? `Cutting ${outTpl.name}` : `Crafting ${outTpl.name}`;
    sp.state.skillActivityIcon = recipe.outputTemplateId;
    sp.dirtySave = true;

    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private completeStationCraftStep(sp: ServerPlayer, zone: ZoneRuntime, nowMs: number): void {
    const sess = sp.craftSession;
    if (!sess) return;

    const finishSession = () => {
      sp.craftSession = null;
      sp.state.activeSkill = null;
      sp.state.skillNodeId = null;
      sp.state.skillTargetX = undefined;
      sp.state.skillTargetY = undefined;
      sp.state.skillAnimStartedAt = undefined;
      sp.state.skillAnimUntil = undefined;
      sp.state.skillAnimVariant = null;
      sp.state.skillActivityLabel = null;
      sp.state.skillActivityIcon = null;
      sp.state.skillBatchIndex = null;
      sp.state.skillBatchTotal = null;
      sp.state.skillToolTemplateId = null;
      sp.state.skillToolDrawUntil = undefined;
      sp.dirtySave = true;
    };

    const advanceOrFinish = (
      ingredients: Array<{ templateId: string; quantity: number }>,
      outputTemplateId: string,
      outName: string,
      stackable: boolean,
      baseMs: number,
      skillLvl: number,
      reqLevel: number
    ) => {
      sess.completed += 1;
      if (sess.completed >= sess.total) {
        finishSession();
        return;
      }
      const hasMoreMats = ingredients.every((ing) => getConsumableQuantity(sp.state, ing.templateId) >= ing.quantity);
      if (!hasMoreMats) {
        finishSession();
        return;
      }
      if (!this.canFitSingleCraftOutput(sp.state, ingredients, outputTemplateId, stackable)) {
        this.notifyInventoryFull(sp, outName, nowMs, true);
        finishSession();
        return;
      }
      const stats = computePlayerStats(sp.state, nowMs);
      const nextMs = computeStationCraftDurationMs(baseMs, skillLvl, reqLevel, stats.gatherSpeedBonus);
      sess.perItemMs = nextMs;
      sess.nextCompleteAt = nowMs + nextMs;
      sp.state.skillAnimStartedAt = nowMs;
      sp.state.skillAnimUntil = nowMs + nextMs;
      sp.state.skillBatchIndex = sess.completed + 1;
      sp.state.skillBatchTotal = sess.total;
      sp.dirtySave = true;
    };

    const stepNum = sess.completed + 1;
    const batchTag = sess.total > 1 ? ` (${stepNum}/${sess.total})` : '';

    if (sess.skill === 'cooking') {
      const recipe = COOKING_RECIPES.find((r) => r.id === sess.recipeId);
      const outTpl = recipe ? ITEM_TEMPLATES[recipe.outputTemplateId] : undefined;
      if (!recipe || !outTpl) {
        finishSession();
        return;
      }
      const hasMats = recipe.ingredients.every((ing) => getConsumableQuantity(sp.state, ing.templateId) >= ing.quantity);
      if (!hasMats) {
        finishSession();
        return;
      }
      if (!this.canFitSingleCraftOutput(sp.state, recipe.ingredients, recipe.outputTemplateId, Boolean(outTpl.stackable))) {
        this.notifyInventoryFull(sp, outTpl.name, nowMs, true);
        finishSession();
        return;
      }

      for (const ing of recipe.ingredients) {
        this.consumeMaterial(sp.state, ing.templateId, ing.quantity);
      }

      const cookLvl = sp.state.skills.cooking.level;
      const burnChance = getCookingBurnChance(
        cookLvl,
        recipe.reqLevel,
        zone.id,
        hasDiaryPerk(sp.state, 'mirrorlake_fish_and_hearth'),
        sess.stationTier,
        hasBakersHearthMitts(sp.state)
      );
      const burnt = burnChance > 0 && this.rng() < burnChance ? 1 : 0;
      const succeeded = burnt === 0 ? 1 : 0;

      if (succeeded > 0) {
        const dish = createItemInstance(recipe.outputTemplateId, {
          id: generateId(),
          quantity: succeeded,
          rng: this.rng
        });
        this.addItemToInventory(sp.state, dish);
      } else if (burnt > 0) {
        const charred = createItemInstance('burnt_food', {
          id: generateId(),
          quantity: burnt,
          rng: this.rng
        });
        // Stackable Charred Food only ever takes 1 bag slot; if bag is completely full, let it crumble without halting AFK batch!
        if (canFitItemInInventory(sp.state, charred)) {
          this.addItemToInventory(sp.state, charred);
        }
      }

      const cookStats = computePlayerStats(sp.state, nowMs);
      const totalXp = Math.round(
        (recipe.xp * succeeded + Math.round(recipe.xp * 0.2) * burnt) * cookStats.gatherXpMultiplier
      );
      if (totalXp > 0) {
        this.grantLifeSkillXp(sp, zone, 'cooking', totalXp, nowMs);
      }
      this.incrementDiaryStat(sp.state, 'foodsCooked', succeeded);
      if (succeeded > 0) {
        this.tryRollPetDrop(sp, zone, 'hearth_fox', PET_DROP_CHANCES.cooking, nowMs);
      }
      sp.dirtySave = true;

      this.emitEffect(zone.id, {
        kind: 'cook',
        fromX: sess.stationX,
        fromY: sess.stationY,
        toX: sp.state.x,
        toY: sp.state.y,
        text: succeeded > 0 ? `+${succeeded} ${outTpl.name}` : 'BURNT!',
        color: succeeded > 0 ? '#ffb84d' : '#ef4444',
        timestamp: nowMs
      });
      if (succeeded === 0) {
        const burnTip =
          zone.id === 'tutorial_grove'
            ? 'Level Cooking to burn less often!'
            : 'Level Cooking, use higher-tier hearths, or visit Starlight Cove Hearth for 0% burn!';
        sp.send({
          type: 'toast',
          text: `Oops! Burned 1× ${outTpl.name}${batchTag} into Charred Food (+${totalXp} Cooking XP). ${burnTip}`,
          tone: 'warning'
        });
      } else {
        sp.send({
          type: 'toast',
          text: `Cooked 1× ${outTpl.name}${batchTag}! (+${totalXp} Cooking XP) — Bind it to Q or E in your Bag!`,
          tone: 'success'
        });
      }
      sp.send({
        type: 'skill_haul',
        haul: {
          skill: 'cooking',
          mode: 'craft',
          templateId: recipe.outputTemplateId,
          itemName: outTpl.name,
          rarity: outTpl.defaultRarity ?? 'common',
          quantity: succeeded,
          burntQuantity: burnt,
          xp: totalXp,
          bagUsed: sp.state.inventory.length,
          bagMax: MAX_INVENTORY_SIZE
        }
      });
      if (succeeded > 0) {
        this.dispatchQuestEvent(
          sp,
          zone,
          { kind: 'recipe_cooked', recipeId: recipe.id, outputTemplateId: recipe.outputTemplateId },
          nowMs
        );
      }

      advanceOrFinish(
        recipe.ingredients,
        recipe.outputTemplateId,
        outTpl.name,
        Boolean(outTpl.stackable),
        recipe.cookDurationMs ?? 6400,
        sp.state.skills.cooking.level,
        recipe.reqLevel
      );
      return;
    }

    if (sess.skill === 'smithing') {
      const recipe = SMITHING_RECIPES.find((r) => r.id === sess.recipeId);
      const outTpl = recipe ? ITEM_TEMPLATES[recipe.outputTemplateId] : undefined;
      if (!recipe || !outTpl) {
        finishSession();
        return;
      }
      const hasMats = recipe.ingredients.every((ing) => getConsumableQuantity(sp.state, ing.templateId) >= ing.quantity);
      if (!hasMats) {
        finishSession();
        return;
      }
      if (!this.canFitSingleCraftOutput(sp.state, recipe.ingredients, recipe.outputTemplateId, Boolean(outTpl.stackable))) {
        this.notifyInventoryFull(sp, outTpl.name, nowMs, true);
        finishSession();
        return;
      }

      for (const ing of recipe.ingredients) {
        this.consumeMaterial(sp.state, ing.templateId, ing.quantity);
      }

      const smithStats = computePlayerStats(sp.state, nowMs);
      const perCraftQty = recipe.outputQuantity ?? 1;
      let bonusBars = 0;
      if (recipe.category === 'smelt' && hasDiaryPerk(sp.state, 'ironpeak_double_bars') && this.rng() < 0.2) {
        bonusBars += 1;
      }
      if (outTpl.stackable && smithStats.doubleGatherChance > 0 && this.rng() < smithStats.doubleGatherChance) {
        bonusBars += perCraftQty;
      }
      const totalProduced = perCraftQty + bonusBars;

      let forgedAspectText = '';
      if (outTpl.stackable) {
        const inst = createItemInstance(recipe.outputTemplateId, {
          id: generateId(),
          quantity: totalProduced,
          rng: this.rng
        });
        this.addItemToInventory(sp.state, inst);
      } else {
        const craftedRarity = outTpl.defaultRarity ?? 'rare';
        const inst = createItemInstance(recipe.outputTemplateId, {
          id: generateId(),
          rarity: craftedRarity,
          rng: this.rng
        });
        this.addItemToInventory(sp.state, inst);
        if (inst.legendaryAspect) {
          forgedAspectText = ` ★ ${LEGENDARY_ASPECTS[inst.legendaryAspect].shortLabel}`;
        }
      }

      const totalXp = Math.round(recipe.xp * smithStats.gatherXpMultiplier);
      this.grantLifeSkillXp(sp, zone, 'smithing', totalXp, nowMs);
      this.incrementDiaryStat(sp.state, 'barsSmithed', totalProduced);
      this.tryRollPetDrop(sp, zone, 'forge_sprite', PET_DROP_CHANCES.smithing, nowMs);
      sp.dirtySave = true;

      this.emitEffect(zone.id, {
        kind: 'cook',
        fromX: sess.stationX,
        fromY: sess.stationY,
        toX: sp.state.x,
        toY: sp.state.y,
        text: `+${totalProduced} ${outTpl.name}`,
        color: '#f472b6',
        timestamp: nowMs
      });
      const bonusSuffix = bonusBars > 0 ? ` (+${bonusBars} Bonus!)` : '';
      sp.send({
        type: 'toast',
        text: `${recipe.category === 'smelt' ? 'Smelted' : 'Forged'} ${totalProduced}× ${outTpl.name}${forgedAspectText}${bonusSuffix}${batchTag}! (+${totalXp} Smithing XP)`,
        tone: 'success'
      });
      sp.send({
        type: 'skill_haul',
        haul: {
          skill: 'smithing',
          mode: 'craft',
          templateId: recipe.outputTemplateId,
          itemName: outTpl.name,
          rarity: outTpl.stackable ? outTpl.defaultRarity ?? 'common' : outTpl.defaultRarity ?? 'rare',
          quantity: totalProduced,
          xp: totalXp,
          bagUsed: sp.state.inventory.length,
          bagMax: MAX_INVENTORY_SIZE
        }
      });
      this.dispatchQuestEvent(
        sp,
        zone,
        { kind: 'item_smithed', recipeId: recipe.id, outputTemplateId: recipe.outputTemplateId },
        nowMs
      );

      advanceOrFinish(
        recipe.ingredients,
        recipe.outputTemplateId,
        outTpl.name,
        Boolean(outTpl.stackable),
        getSmithingRecipeDurationMs(recipe),
        sp.state.skills.smithing.level,
        recipe.reqLevel
      );
      return;
    }

    if (sess.skill === 'herblore') {
      const recipe = HERBLORE_RECIPES.find((r) => r.id === sess.recipeId);
      const outTpl = recipe ? ITEM_TEMPLATES[recipe.outputTemplateId] : undefined;
      if (!recipe || !outTpl) {
        finishSession();
        return;
      }
      const hasMats = recipe.ingredients.every((ing) => getConsumableQuantity(sp.state, ing.templateId) >= ing.quantity);
      if (!hasMats) {
        finishSession();
        return;
      }
      if (!this.canFitSingleCraftOutput(sp.state, recipe.ingredients, recipe.outputTemplateId, Boolean(outTpl.stackable))) {
        this.notifyInventoryFull(sp, outTpl.name, nowMs, true);
        finishSession();
        return;
      }

      for (const ing of recipe.ingredients) {
        this.consumeMaterial(sp.state, ing.templateId, ing.quantity);
      }

      const brewStats = computePlayerStats(sp.state, nowMs);
      const brewPetPerk = getActivePetPerk(sp.state);
      const petBrewDouble = brewPetPerk?.skillBonusKind === 'herblore' ? (brewPetPerk.skillDoubleYieldChance ?? 0) : 0;
      const perCraftQty = recipe.outputQuantity ?? 1;
      const bonusVials =
        brewStats.doubleGatherChance + petBrewDouble > 0 && this.rng() < brewStats.doubleGatherChance + petBrewDouble
          ? perCraftQty
          : 0;
      const totalProduced = perCraftQty + bonusVials;
      const inst = createItemInstance(recipe.outputTemplateId, {
        id: generateId(),
        quantity: totalProduced,
        rng: this.rng
      });
      this.addItemToInventory(sp.state, inst);

      const dunesHerbBonus = hasDiaryPerk(sp.state, 'dunes_desert_bounty') ? 0.1 : 0;
      const hallHerbBonus = zone.id.startsWith('guild_hall_') ? 0.1 : 0;
      const totalXp = Math.round(recipe.xp * (brewStats.gatherXpMultiplier + dunesHerbBonus + hallHerbBonus));
      this.grantLifeSkillXp(sp, zone, 'herblore', totalXp, nowMs);
      this.incrementDiaryStat(sp.state, 'elixirsBrewed', totalProduced);
      this.tryRollPetDrop(sp, zone, 'dewdrop_frog', PET_DROP_CHANCES.herblore, nowMs);
      sp.dirtySave = true;

      this.emitEffect(zone.id, {
        kind: 'cook',
        fromX: sess.stationX,
        fromY: sess.stationY,
        toX: sp.state.x,
        toY: sp.state.y,
        text: `+${totalProduced} ${outTpl.name}`,
        color: '#4ade80',
        timestamp: nowMs
      });
      sp.send({
        type: 'toast',
        text: `Brewed ${totalProduced}× ${outTpl.name}${batchTag}! (+${totalXp} Herblore XP) — Bind to Q/E or Action Bar!`,
        tone: 'success'
      });
      sp.send({
        type: 'skill_haul',
        haul: {
          skill: 'herblore',
          mode: 'craft',
          templateId: recipe.outputTemplateId,
          itemName: outTpl.name,
          rarity: outTpl.defaultRarity ?? 'common',
          quantity: totalProduced,
          xp: totalXp,
          bagUsed: sp.state.inventory.length,
          bagMax: MAX_INVENTORY_SIZE
        }
      });
      this.dispatchQuestEvent(
        sp,
        zone,
        { kind: 'elixir_brewed', recipeId: recipe.id, outputTemplateId: recipe.outputTemplateId },
        nowMs
      );

      advanceOrFinish(
        recipe.ingredients,
        recipe.outputTemplateId,
        outTpl.name,
        Boolean(outTpl.stackable),
        getHerbloreRecipeDurationMs(recipe),
        sp.state.skills.herblore.level,
        recipe.reqLevel
      );
      return;
    }

    if (sess.skill === 'runecrafting') {
      const recipe = RUNECRAFTING_RECIPES.find((r) => r.id === sess.recipeId);
      const outTpl = recipe ? ITEM_TEMPLATES[recipe.outputTemplateId] : undefined;
      if (!recipe || !outTpl) {
        finishSession();
        return;
      }
      const hasMats = recipe.ingredients.every((ing) => getConsumableQuantity(sp.state, ing.templateId) >= ing.quantity);
      if (!hasMats) {
        finishSession();
        return;
      }
      if (!this.canFitSingleCraftOutput(sp.state, recipe.ingredients, recipe.outputTemplateId, Boolean(outTpl.stackable))) {
        this.notifyInventoryFull(sp, outTpl.name, nowMs, true);
        finishSession();
        return;
      }

      for (const ing of recipe.ingredients) {
        this.consumeMaterial(sp.state, ing.templateId, ing.quantity);
      }

      const rcStats = computePlayerStats(sp.state, nowMs);
      const rcPetPerk = getActivePetPerk(sp.state);
      const petRcDouble = rcPetPerk?.skillBonusKind === 'runecrafting' ? (rcPetPerk.skillDoubleYieldChance ?? 0) : 0;
      const perCraftQty = recipe.outputQuantity ?? 1;
      const bonusRunes =
        outTpl.stackable &&
        rcStats.doubleGatherChance + petRcDouble > 0 &&
        this.rng() < rcStats.doubleGatherChance + petRcDouble
          ? perCraftQty
          : 0;
      const totalProduced = perCraftQty + bonusRunes;
      const inst = outTpl.stackable
        ? createItemInstance(recipe.outputTemplateId, {
            id: generateId(),
            quantity: totalProduced,
            rng: this.rng
          })
        : createItemInstance(recipe.outputTemplateId, {
            id: generateId(),
            rarity: outTpl.defaultRarity ?? 'rare',
            rng: this.rng
          });
      this.addItemToInventory(sp.state, inst);

      const dunesRcBonus = hasDiaryPerk(sp.state, 'dunes_desert_bounty') ? 0.1 : 0;
      const hallRcBonus = zone.id.startsWith('guild_hall_') ? 0.1 : 0;
      const totalXp = Math.round(recipe.xp * (rcStats.gatherXpMultiplier + dunesRcBonus + hallRcBonus));
      this.grantLifeSkillXp(sp, zone, 'runecrafting', totalXp, nowMs);
      this.incrementDiaryStat(sp.state, 'runesCrafted', totalProduced);
      this.tryRollPetDrop(sp, zone, 'rune_owl', PET_DROP_CHANCES.runecrafting, nowMs);
      sp.dirtySave = true;

      this.emitEffect(zone.id, {
        kind: 'skillup',
        fromX: sess.stationX,
        fromY: sess.stationY,
        toX: sp.state.x,
        toY: sp.state.y,
        text: `+${totalProduced} ${outTpl.name}`,
        color: '#a78bfa',
        timestamp: nowMs
      });
      sp.send({
        type: 'toast',
        text: `Attuned ${totalProduced}× ${outTpl.name}${batchTag}! (+${totalXp} Runecrafting XP)`,
        tone: 'success'
      });
      sp.send({
        type: 'skill_haul',
        haul: {
          skill: 'runecrafting',
          mode: 'craft',
          templateId: recipe.outputTemplateId,
          itemName: outTpl.name,
          rarity: outTpl.stackable ? outTpl.defaultRarity ?? 'common' : outTpl.defaultRarity ?? 'rare',
          quantity: totalProduced,
          xp: totalXp,
          bagUsed: sp.state.inventory.length,
          bagMax: MAX_INVENTORY_SIZE
        }
      });
      this.dispatchQuestEvent(
        sp,
        zone,
        { kind: 'rune_crafted', recipeId: recipe.id, outputTemplateId: recipe.outputTemplateId },
        nowMs
      );

      advanceOrFinish(
        recipe.ingredients,
        recipe.outputTemplateId,
        outTpl.name,
        Boolean(outTpl.stackable),
        getRunecraftingRecipeDurationMs(recipe),
        sp.state.skills.runecrafting.level,
        recipe.reqLevel
      );
      return;
    }

    if (sess.skill === 'fletching') {
      const recipe = FLETCHING_RECIPES.find((r) => r.id === sess.recipeId);
      const outTpl = recipe ? ITEM_TEMPLATES[recipe.outputTemplateId] : undefined;
      if (!recipe || !outTpl) {
        finishSession();
        return;
      }
      const hasMats = recipe.ingredients.every((ing) => getConsumableQuantity(sp.state, ing.templateId) >= ing.quantity);
      if (!hasMats) {
        finishSession();
        return;
      }
      if (!this.canFitSingleCraftOutput(sp.state, recipe.ingredients, recipe.outputTemplateId, Boolean(outTpl.stackable))) {
        this.notifyInventoryFull(sp, outTpl.name, nowMs, true);
        finishSession();
        return;
      }

      for (const ing of recipe.ingredients) {
        this.consumeMaterial(sp.state, ing.templateId, ing.quantity);
      }

      const fletchStats = computePlayerStats(sp.state, nowMs);
      const perCraftQty = recipe.outputQuantity ?? 1;
      const bonusQty =
        outTpl.stackable && fletchStats.doubleGatherChance > 0 && this.rng() < fletchStats.doubleGatherChance
          ? perCraftQty
          : 0;
      const totalProduced = perCraftQty + bonusQty;

      let aspectText = '';
      if (outTpl.stackable) {
        const inst = createItemInstance(recipe.outputTemplateId, {
          id: generateId(),
          quantity: totalProduced,
          rng: this.rng
        });
        this.addItemToInventory(sp.state, inst);
      } else {
        const inst = createItemInstance(recipe.outputTemplateId, {
          id: generateId(),
          rarity: outTpl.defaultRarity ?? 'rare',
          rng: this.rng
        });
        this.addItemToInventory(sp.state, inst);
        if (inst.legendaryAspect) {
          aspectText = ` ★ ${LEGENDARY_ASPECTS[inst.legendaryAspect].shortLabel}`;
        }
      }

      const totalXp = Math.round(recipe.xp * fletchStats.gatherXpMultiplier);
      this.grantLifeSkillXp(sp, zone, 'fletching', totalXp, nowMs);
      this.incrementDiaryStat(sp.state, 'itemsFletched', totalProduced);
      sp.dirtySave = true;

      this.emitEffect(zone.id, {
        kind: 'cook',
        fromX: sess.stationX,
        fromY: sess.stationY,
        toX: sp.state.x,
        toY: sp.state.y,
        text: `+${totalProduced} ${outTpl.name}`,
        color: '#2dd4bf',
        timestamp: nowMs
      });
      sp.send({
        type: 'toast',
        text: `Fletched ${totalProduced}× ${outTpl.name}${aspectText}${batchTag}! (+${totalXp} Fletching XP)`,
        tone: 'success'
      });
      sp.send({
        type: 'skill_haul',
        haul: {
          skill: 'fletching',
          mode: 'craft',
          templateId: recipe.outputTemplateId,
          itemName: outTpl.name,
          rarity: outTpl.stackable ? outTpl.defaultRarity ?? 'common' : outTpl.defaultRarity ?? 'rare',
          quantity: totalProduced,
          xp: totalXp,
          bagUsed: sp.state.inventory.length,
          bagMax: MAX_INVENTORY_SIZE
        }
      });

      advanceOrFinish(
        recipe.ingredients,
        recipe.outputTemplateId,
        outTpl.name,
        Boolean(outTpl.stackable),
        getFletchingRecipeDurationMs(recipe),
        sp.state.skills.fletching.level,
        recipe.reqLevel
      );
      return;
    }

    if (sess.skill === 'crafting') {
      const recipe = CRAFTING_RECIPES.find((r) => r.id === sess.recipeId);
      const outTpl = recipe ? ITEM_TEMPLATES[recipe.outputTemplateId] : undefined;
      if (!recipe || !outTpl) {
        finishSession();
        return;
      }
      const hasMats = recipe.ingredients.every((ing) => getConsumableQuantity(sp.state, ing.templateId) >= ing.quantity);
      if (!hasMats) {
        finishSession();
        return;
      }
      if (!this.canFitSingleCraftOutput(sp.state, recipe.ingredients, recipe.outputTemplateId, Boolean(outTpl.stackable))) {
        this.notifyInventoryFull(sp, outTpl.name, nowMs, true);
        finishSession();
        return;
      }

      for (const ing of recipe.ingredients) {
        this.consumeMaterial(sp.state, ing.templateId, ing.quantity);
      }

      const craftStats = computePlayerStats(sp.state, nowMs);
      const perCraftQty = recipe.outputQuantity ?? 1;
      const bonusQty =
        outTpl.stackable && craftStats.doubleGatherChance > 0 && this.rng() < craftStats.doubleGatherChance
          ? perCraftQty
          : 0;
      const totalProduced = perCraftQty + bonusQty;

      let aspectText = '';
      if (outTpl.stackable) {
        const inst = createItemInstance(recipe.outputTemplateId, {
          id: generateId(),
          quantity: totalProduced,
          rng: this.rng
        });
        this.addItemToInventory(sp.state, inst);
      } else {
        const inst = createItemInstance(recipe.outputTemplateId, {
          id: generateId(),
          rarity: outTpl.defaultRarity ?? 'rare',
          rng: this.rng
        });
        this.addItemToInventory(sp.state, inst);
        if (inst.legendaryAspect) {
          aspectText = ` ★ ${LEGENDARY_ASPECTS[inst.legendaryAspect].shortLabel}`;
        }
      }

      const totalXp = Math.round(recipe.xp * craftStats.gatherXpMultiplier);
      this.grantLifeSkillXp(sp, zone, 'crafting', totalXp, nowMs);
      this.incrementDiaryStat(sp.state, 'itemsCrafted', totalProduced);
      sp.dirtySave = true;

      this.emitEffect(zone.id, {
        kind: 'skillup',
        fromX: sess.stationX,
        fromY: sess.stationY,
        toX: sp.state.x,
        toY: sp.state.y,
        text: `+${totalProduced} ${outTpl.name}`,
        color: '#fbbf24',
        timestamp: nowMs
      });
      const verb = recipe.category === 'gems' ? 'Cut' : 'Crafted';
      sp.send({
        type: 'toast',
        text: `${verb} ${totalProduced}× ${outTpl.name}${aspectText}${batchTag}! (+${totalXp} Crafting XP)`,
        tone: 'success'
      });
      sp.send({
        type: 'skill_haul',
        haul: {
          skill: 'crafting',
          mode: 'craft',
          templateId: recipe.outputTemplateId,
          itemName: outTpl.name,
          rarity: outTpl.stackable ? outTpl.defaultRarity ?? 'common' : outTpl.defaultRarity ?? 'rare',
          quantity: totalProduced,
          xp: totalXp,
          bagUsed: sp.state.inventory.length,
          bagMax: MAX_INVENTORY_SIZE
        }
      });

      advanceOrFinish(
        recipe.ingredients,
        recipe.outputTemplateId,
        outTpl.name,
        Boolean(outTpl.stackable),
        getCraftingRecipeDurationMs(recipe),
        sp.state.skills.crafting.level,
        recipe.reqLevel
      );
    }
  }

  private handleClaimDiary(sp: ServerPlayer, diaryId: string, nowMs: number): void {
    const diary = ZONE_DIARY_MAP[diaryId];
    if (!diary) return;
    const progress = evaluateDiaryProgress(sp.state, diary);
    if (progress.claimed) {
      sp.send({ type: 'toast', text: `${diary.name} rewards have already been claimed!`, tone: 'info' });
      return;
    }
    if (!progress.allDone) {
      sp.send({
        type: 'toast',
        text: `Complete all ${progress.totalTasks} tasks in ${diary.name} first (${progress.completedCount}/${progress.totalTasks}).`,
        tone: 'warning'
      });
      return;
    }

    if (!sp.state.claimedDiaries) sp.state.claimedDiaries = [];
    sp.state.claimedDiaries.push(diary.id);
    sp.state.gold += diary.rewardGold;
    const { leveledUp } = grantCharacterXp(sp.state, this.scaleCharXp(diary.rewardXp, sp.state));

    const capeTpl = ITEM_TEMPLATES[diary.rewardCapeTemplateId];
    const zone = this.getZoneForPlayer(sp);
    if (capeTpl) {
      const cape = createItemInstance(diary.rewardCapeTemplateId, {
        id: generateId(),
        rarity: capeTpl.defaultRarity ?? 'rare',
        rng: this.rng
      });
      if (!this.addItemToInventory(sp.state, cape)) {
        this.spawnGroundLoot(zone, sp.state.x, sp.state.y, { item: cape, rarity: cape.rarity, label: cape.name }, nowMs);
        this.notifyInventoryFull(sp, cape.name, nowMs, true);
      }
    }
    if (diary.id === 'diary_valenhold') {
      this.grantMountUnlock(sp, zone, 'meadow_pony', diary.name, nowMs, false);
    } else if (diary.id === 'diary_mirrorlake') {
      this.grantMountUnlock(sp, zone, 'reef_turtle', diary.name, nowMs, false);
    } else if (diary.id === 'diary_ironpeak') {
      this.grantMountUnlock(sp, zone, 'iron_ram', diary.name, nowMs, false);
    } else if (diary.id === 'diary_caldera') {
      this.grantMountUnlock(sp, zone, 'magma_drake', diary.name, nowMs, false);
    }
    sp.dirtySave = true;

    this.emitEffect(zone.id, {
      kind: 'levelup',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: sp.state.x,
      toY: sp.state.y,
      text: 'DIARY COMPLETE!',
      color: diary.color,
      timestamp: nowMs
    });
    sp.send({
      type: 'toast',
      text: `${diary.name} Claimed! +${diary.rewardGold}g, +${diary.rewardXp} XP, ${capeTpl?.name ?? 'Diary Cape'} & Perk: ${diary.perkLabel}`,
      tone: 'success'
    });
    if (leveledUp) {
      sp.send({ type: 'toast', text: `Level Up! Now Level ${sp.state.level}!`, tone: 'success' });
    }
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private advanceTutorialProgress(
    sp: ServerPlayer,
    zone: ZoneRuntime,
    event:
      | { kind: 'move'; tiles: number; dx: number; dy: number }
      | { kind: 'basic_attack'; isDummy: boolean }
      | { kind: 'move_ability'; spellId: string }
      | { kind: 'combat_ability_hit'; spellId: string }
      | { kind: 'skills' }
      | { kind: 'visit_menu'; menuId: TutorialMenuId }
      | { kind: 'skill_guide' }
      | { kind: 'ack_step'; step: TutorialStepId }
      | { kind: 'visit_town_npc'; npcId: TutorialTownNpcId },
    nowMs: number
  ): void {
    const tut = sp.state.tutorial;
    if (!tut || tut.completed) return;

    // Part 2: Valenhold Haven Town Tour (Pet Sanctuary -> Royal Bank -> Orin's Forge -> Grand Library)
    if (event.kind === 'visit_town_npc') {
      if (!isValenholdTutorialStep(tut.step)) return;
      if (!Array.isArray(tut.visitedTownNpcs)) tut.visitedTownNpcs = [];
      const prevStep = tut.step;
      let addedNew = false;
      if (!tut.visitedTownNpcs.includes(event.npcId)) {
        tut.visitedTownNpcs.push(event.npcId);
        addedNew = true;
      }

      // Advance cleanly through sequential stops (auto-skipping any stops already visited early!)
      let finishedTour = false;
      while (isValenholdTutorialStep(tut.step)) {
        const curStop = TUTORIAL_TOWN_STOP_BY_STEP[tut.step];
        if (!curStop || !tut.visitedTownNpcs.includes(curStop.npcId)) break;
        const nextStep = getNextTutorialStep(tut.step);
        if (nextStep === tut.step) {
          finishedTour = true;
          break;
        }
        tut.step = nextStep;
      }

      if (finishedTour || TUTORIAL_TOWN_TOUR_STOPS.every((s) => tut.visitedTownNpcs!.includes(s.npcId))) {
        tut.completed = true;
        tut.step = 'town_library';
        sp.state.gold += 100;
        const leveledUp = grantCharacterXp(sp.state, this.scaleCharXp(100, sp.state));
        sp.state.hp = sp.state.maxHp;
        sp.state.mp = sp.state.maxMp;
        const storyStarted = this.ensureStarterMainStoryStarted(sp, zone, nowMs);
        sp.dirtySave = true;
        this.emitEffect(zone.id, {
          kind: 'levelup',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: sp.state.x,
          toY: sp.state.y,
          text: 'TOWN TOUR COMPLETE! +100g',
          color: '#fde047',
          timestamp: nowMs
        });
        sp.send({
          type: 'toast',
          text: storyStarted
            ? '★ Valenhold Town Tour complete (+100g & +100 XP)! Main Story Ch. 1 started — follow the golden beacon to Bram the Quartermaster in Market Square!'
            : '★ Valenhold Town Tour complete! Earned +100g & +100 XP — you know every corner of Valenhold Haven. Good luck on your adventure!',
          tone: 'success'
        });
        if (leveledUp) {
          sp.send({ type: 'toast', text: `Level Up! Now Level ${sp.state.level}!`, tone: 'success' });
        }
        this.sendZoneSnapshotToPlayer(sp, nowMs);
        void this.store.save(sp.state);
        return;
      }

      if (tut.step !== prevStep) {
        const nextStop = TUTORIAL_TOWN_STOP_BY_STEP[tut.step];
        const doneStop = TUTORIAL_TOWN_STOP_BY_NPC[event.npcId];
        sp.dirtySave = true;
        this.emitEffect(zone.id, {
          kind: 'levelup',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: sp.state.x,
          toY: sp.state.y,
          text: nextStop ? `NEXT: ${nextStop.shortLabel.toUpperCase()}!` : 'STOP VISITED!',
          color: nextStop?.accentColor ?? '#fde047',
          timestamp: nowMs
        });
        sp.send({
          type: 'toast',
          text: nextStop
            ? `✓ ${doneStop.placeName} visited (${tut.visitedTownNpcs.length}/${TUTORIAL_TOWN_TOUR_STOPS.length})! Next: exit south and visit ${nextStop.npcName} inside ${nextStop.placeName}.`
            : `✓ ${doneStop.placeName} visited!`,
          tone: 'success'
        });
        this.sendZoneSnapshotToPlayer(sp, nowMs);
        void this.store.save(sp.state);
        return;
      }

      if (addedNew) {
        const visitedStop = TUTORIAL_TOWN_STOP_BY_NPC[event.npcId];
        const curStop = TUTORIAL_TOWN_STOP_BY_STEP[tut.step];
        sp.dirtySave = true;
        sp.send({
          type: 'toast',
          text: curStop
            ? `✓ ${visitedStop.placeName} checked off early (${tut.visitedTownNpcs.length}/${TUTORIAL_TOWN_TOUR_STOPS.length})! Next stop: ${curStop.npcName} at ${curStop.placeName}.`
            : `✓ ${visitedStop.placeName} checked off!`,
          tone: 'success'
        });
        this.sendZoneSnapshotToPlayer(sp, nowMs);
        void this.store.save(sp.state);
      }
      return;
    }

    // Part 1: Starfall Archipelago progress runs across all 4 Starfall zones
    if (!isTutorialZoneId(zone.id)) return;
    if (!Array.isArray(tut.visitedMenus)) tut.visitedMenus = [];
    if (!Array.isArray(tut.movedDirs)) tut.movedDirs = [];
    if (!tut.movedDirDist) tut.movedDirDist = {};

    const prevStep = tut.step;
    let stateChanged = false;

    if (event.kind === 'move') {
      tut.movedTiles = Number(((tut.movedTiles ?? 0) + event.tiles).toFixed(2));
      const recordDir = (dir: TutorialDirection, amount: number): void => {
        if (amount <= 0.015) return;
        const nextDist = Number(((tut.movedDirDist![dir] ?? 0) + amount).toFixed(2));
        tut.movedDirDist![dir] = nextDist;
        if (nextDist >= TUTORIAL_MOVE_DIR_THRESHOLD && !tut.movedDirs!.includes(dir)) {
          tut.movedDirs!.push(dir);
          stateChanged = true;
        }
      };
      if (event.dx < -0.015) recordDir('left', Math.abs(event.dx));
      if (event.dx > 0.015) recordDir('right', Math.abs(event.dx));
      if (event.dy < -0.015) recordDir('up', Math.abs(event.dy));
      if (event.dy > 0.015) recordDir('down', Math.abs(event.dy));
    } else if (event.kind === 'basic_attack') {
      if (tut.step === 'attack') {
        if (event.isDummy) {
          tut.attacksLanded = (tut.attacksLanded ?? 0) + 1;
          stateChanged = true;
        }
      }
    } else if (event.kind === 'move_ability') {
      if (tut.step === 'ability_move') {
        tut.moveAbilityUsed = true;
        tut.abilityUsed = true;
        stateChanged = true;
      }
    } else if (event.kind === 'combat_ability_hit') {
      if (tut.step === 'ability_combat') {
        tut.combatAbilityHits = (tut.combatAbilityHits ?? 0) + 1;
        tut.abilityUsed = true;
        stateChanged = true;
      }
    } else if (event.kind === 'skills') {
      tut.skillPracticed = true;
      stateChanged = true;
    } else if (event.kind === 'visit_menu') {
      if (!tut.visitedMenus.includes(event.menuId)) {
        tut.visitedMenus.push(event.menuId);
        stateChanged = true;
      }
    } else if (event.kind === 'skill_guide') {
      if (!tut.visitedMenus.includes('skills')) {
        tut.visitedMenus.push('skills');
      }
      if (!tut.skillGuideOpened) {
        tut.skillGuideOpened = true;
        stateChanged = true;
      }
    } else if (event.kind === 'ack_step') {
      if (tut.step === event.step && isTutorialStepReadyToAck(tut, event.step)) {
        tut.step = getNextTutorialStep(event.step);
        stateChanged = true;
      } else if (tut.step === event.step) {
        const req = TUTORIAL_STEP_REQUIREMENTS[event.step];
        if (req && req.requireMode !== 'action') {
          const visited = new Set(tut.visitedMenus ?? []);
          const needsGuideOnly =
            Boolean(req.requiresSkillGuide) &&
            req.requiredMenus.every((m) => visited.has(m)) &&
            !tut.skillGuideOpened;
          sp.send({
            type: 'toast',
            text: needsGuideOnly
              ? 'Click any skill card (like Fishing) inside Skills to view its Level Unlock Guide first!'
              : `Complete all subtasks in "${req.title}" first before advancing!`,
            tone: 'info'
          });
        }
      }
    }

    // Auto-advance gameplay action steps cleanly (menu steps always wait for player confirmation after opening!)
    while (true) {
      if (
        tut.step === 'move' &&
        TUTORIAL_MOVE_DIRECTIONS.every((d) => (tut.movedDirs ?? []).includes(d))
      ) {
        tut.step = 'attack';
        continue;
      }
      if (tut.step === 'attack' && (tut.attacksLanded ?? 0) >= TUTORIAL_ATTACK_GOAL) {
        tut.step = 'ability_move';
        continue;
      }
      if (tut.step === 'ability_move' && tut.moveAbilityUsed) {
        tut.step = 'ability_combat';
        continue;
      }
      if (tut.step === 'ability_combat' && (tut.combatAbilityHits ?? 0) >= TUTORIAL_COMBAT_ABILITY_GOAL) {
        tut.step = 'menu_abilities';
        continue;
      }
      if (tut.step === 'gather' && tut.skillPracticed) {
        tut.step = 'menu_skills';
        continue;
      }
      break;
    }

    const usingStarfallQuestChain = Boolean(sp.state.quests?.[STARFALL_FIRST_QUEST_ID]);
    if (tut.step !== prevStep) {
      if (!usingStarfallQuestChain) {
        sp.dirtySave = true;
        const stepToasts: Record<TutorialStepId, string> = {
          move: '',
          attack: `✓ All 4 directions mastered! Next: head north to the Training Yard and land ${TUTORIAL_ATTACK_GOAL} basic attacks on a Straw Practice Dummy.`,
          ability_move: '✓ Auto-attack basics mastered! Next: cast Step (slot 2) to practice your Movement Ability.',
          ability_combat: `✓ Step mastered! Next: aim Pebble (slot 1) and land ${TUTORIAL_COMBAT_ABILITY_GOAL} hits on a Training Dummy or Slime.`,
          menu_abilities: '✓ Aimed combat ability mastered! Next: open Abilities to learn Action Bars & the Ability Tree.',
          menu_stats: '✓ Abilities & Tree mastered! Next: open Stats (K) to allocate Core Stats & inspect Combat Power.',
          gather: '✓ Stats mastered! Next: head east to Starfall Grove and practice Fishing, Woodcutting, or Mining.',
          menu_skills: '✓ Gathering learned! Next: open Skills and inspect a Level Unlock Guide.',
          menu_gear_bag: '✓ Skills mastered! Next: open BOTH Character (C) and Bag (I/B) to learn gear, tools & quick slots.',
          menu_adventure: '✓ Gear & Bag mastered! Next: explore World Map (N), Quests (J) & Slayer.',
          menu_town_codex: '✓ Adventure menus mastered! Next: explore Social & Guilds (Party, Guild & Friends).',
          menu_social: '✓ Adventure menus mastered! Next: explore Social & Guilds (Party, Guild & Friends).',
          menu_system: '✓ Social & Guilds mastered! Final Starfall menu tour: Chat, Settings & Heroes.',
          depart: '✓ Starfall Isle Academy lessons complete! Walk east down the pier and step onto the sailboat for Valenhold Haven (+60g & +100 XP)!',
          town_pet_sanctuary: '✓ Welcome to Valenhold Haven! Follow the golden beacon north to visit Keeper Willow at the Pet Sanctuary.',
          town_bank: '✓ Pet Sanctuary visited! Next: walk north to Vaultkeeper Cedric inside Valenhold Royal Bank.',
          town_forge: "✓ Royal Bank visited! Next: walk northeast to Orin the Forgemaster inside Orin's Smithy (Forge).",
          town_library: '✓ Orin’s Forge visited! Final stop: cross Fountain Plaza southeast to Archivist Aldous inside Valenhold Grand Library.'
        };
        const bannerByStep: Record<TutorialStepId, string> = {
          move: '',
          attack: 'HIT THE DUMMIES!',
          ability_move: 'TRY STEP!',
          ability_combat: 'AIM PEBBLE!',
          menu_abilities: 'OPEN ABILITIES!',
          menu_stats: 'OPEN STATS!',
          gather: 'TRY GATHERING!',
          menu_skills: 'OPEN SKILLS!',
          menu_gear_bag: 'GEAR & BAG!',
          menu_adventure: 'WORLD & QUESTS!',
          menu_town_codex: 'TOWN & DROPS!',
          menu_social: 'SOCIAL & GUILDS!',
          menu_system: 'CHAT & SETTINGS!',
          depart: 'BOARD THE BOAT!',
          town_pet_sanctuary: 'VISIT PET SANCTUARY!',
          town_bank: 'VISIT ROYAL BANK!',
          town_forge: "VISIT ORIN'S FORGE!",
          town_library: 'VISIT GRAND LIBRARY!'
        };
        this.emitEffect(zone.id, {
          kind: 'levelup',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: sp.state.x,
          toY: sp.state.y,
          text: bannerByStep[tut.step] || 'LESSON COMPLETE!',
          color: '#fde047',
          timestamp: nowMs
        });
        if (stepToasts[tut.step]) {
          sp.send({ type: 'toast', text: stepToasts[tut.step], tone: 'success' });
        }
        this.sendZoneSnapshotToPlayer(sp, nowMs);
      } else if (event.kind === 'ack_step') {
        sp.dirtySave = true;
        this.sendZoneSnapshotToPlayer(sp, nowMs);
      }
    } else if (stateChanged && !usingStarfallQuestChain) {
      sp.dirtySave = true;
      this.sendZoneSnapshotToPlayer(sp, nowMs);
    }
  }

  private ensureStarterMainStoryStarted(sp: ServerPlayer, zone: ZoneRuntime | undefined, nowMs: number): boolean {
    const starter = QUEST_DEFINITIONS[STARTER_MAIN_STORY_QUEST_ID];
    if (!starter) return false;
    if (!sp.state.quests) sp.state.quests = {};
    if (getQuestStatus(sp.state, starter.id) !== 'not_started') {
      return false;
    }
    sp.state.quests[starter.id] = {
      status: 'in_progress',
      stage: 0,
      counters: {},
      startedAt: nowMs
    };
    addTrackedQuest(sp.state, starter.id, { front: true, replaceIfFull: true, nowMs });
    sp.dirtySave = true;
    if (zone) {
      this.emitEffect(zone.id, {
        kind: 'skillup',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        text: 'MAIN STORY: CH. 1!',
        color: '#fde047',
        timestamp: nowMs
      });
    }
    return true;
  }

  private collectStarfallPracticeTools(player: PlayerState): number {
    let removed = 0;
    if (player.toolBelt) {
      for (const beltSlot of Object.keys(player.toolBelt) as Array<keyof typeof player.toolBelt>) {
        const eq = player.toolBelt[beltSlot];
        if (eq && STARFALL_PRACTICE_TOOL_IDS.has(eq.templateId)) {
          delete player.toolBelt[beltSlot];
          removed += 1;
        }
      }
    }
    if (player.equipment.weapon && STARFALL_PRACTICE_TOOL_IDS.has(player.equipment.weapon.templateId)) {
      delete player.equipment.weapon;
      removed += 1;
    }
    const before = player.inventory.length;
    player.inventory = player.inventory.filter((item) => !STARFALL_PRACTICE_TOOL_IDS.has(item.templateId));
    removed += Math.max(0, before - player.inventory.length);
    return removed;
  }

  private graduateFromTutorial(sp: ServerPlayer, skipped: boolean, nowMs: number): void {
    if (sp.state.tutorial?.completed) return;
    if (skipped && !isTutorialZoneId(sp.state.zoneId) && isValenholdTutorialStep(sp.state.tutorial?.step)) {
      sp.state.tutorial = {
        ...sp.state.tutorial!,
        completed: true,
        skipped: true
      };
      const curZone = this.zones.get(sp.state.zoneId);
      const storyStarted = this.ensureStarterMainStoryStarted(sp, curZone, nowMs);
      sp.dirtySave = true;
      sp.send({
        type: 'toast',
        text: storyStarted
          ? 'Main Story Ch. 1 started — follow the golden beacon to Bram the Quartermaster!'
          : 'Explore Valenhold freely!',
        tone: 'info'
      });
      this.sendZoneSnapshotToPlayer(sp, nowMs);
      void this.store.save(sp.state);
      return;
    }
    if (!isTutorialZoneId(sp.state.zoneId)) return;
    const harborCharterReady =
      getQuestStatus(sp.state, STARFALL_FINAL_QUEST_ID) === 'completed' || sp.state.tutorial?.step === 'depart';
    if (!skipped && !harborCharterReady) {
      sp.send({
        type: 'toast',
        text: 'Complete Harbormaster Voss’s Starfall Harbor Trial to stamp your Passage Charter before setting sail!',
        tone: 'info'
      });
      return;
    }

    const returnedTools = this.collectStarfallPracticeTools(sp.state);
    const nonTutorialTracked = getTrackedQuestIds(sp.state).filter(
      (id) => !QUEST_DEFINITIONS[id]?.isTutorialQuest
    );
    setTrackedQuestIds(sp.state, nonTutorialTracked);

    // Immediate full control on arrival in Valenhold Haven! (Optional "Welcome to Valenhold" tour awaits at Lyra in the plaza.)
    sp.state.tutorial = {
      completed: true,
      skipped,
      step: 'depart',
      movedTiles: sp.state.tutorial?.movedTiles ?? 0,
      movedDirs: [...(sp.state.tutorial?.movedDirs ?? [])],
      attacksLanded: sp.state.tutorial?.attacksLanded ?? 0,
      moveAbilityUsed: Boolean(sp.state.tutorial?.moveAbilityUsed),
      combatAbilityHits: sp.state.tutorial?.combatAbilityHits ?? 0,
      abilityUsed: Boolean(sp.state.tutorial?.abilityUsed),
      skillPracticed: Boolean(sp.state.tutorial?.skillPracticed),
      visitedMenus: [...(sp.state.tutorial?.visitedMenus ?? [])],
      skillGuideOpened: Boolean(sp.state.tutorial?.skillGuideOpened),
      visitedTownNpcs: []
    };

    if (skipped) {
      grantSkipperStarterKit(sp.state);
    } else {
      sp.state.gold += 60;
      grantCharacterXp(sp.state, this.scaleCharXp(100, sp.state));
    }
    this.recomputeVitals(sp.state, nowMs);
    sp.state.hp = sp.state.maxHp;
    sp.state.mp = sp.state.maxMp;

    const dockX = VALENHOLD_HARBOR_SPAWN.x;
    const dockY = VALENHOLD_HARBOR_SPAWN.y;
    this.ensureStarterMainStoryStarted(sp, this.zones.get('valenhold'), nowMs);
    this.teleportPlayer(sp, 'valenhold', dockX, dockY, nowMs);
    this.emitEffect('valenhold', {
      kind: 'levelup',
      fromX: dockX,
      fromY: dockY,
      toX: dockX,
      toY: dockY,
      text: skipped ? 'WELCOME TO VALENHOLD!' : 'STARFALL GRADUATE! +60g',
      color: '#fde047',
      timestamp: nowMs
    });
    const toolsNote =
      returnedTools > 0 ? ' (Starfall loaned practice tools returned to harbor crew.)' : '';
    sp.send({
      type: 'toast',
      text: skipped
        ? `Welcome to Valenhold Haven! Ch. 1: Welcome to Valenhold is pinned — meet Bram in Market Square to learn the town and head into Whispering Meadows!${toolsNote}`
        : `Welcome to Valenhold Haven! (+60g & +100 XP) Your forged Bronze gear came ashore with you — meet Bram in Market Square for Ch. 1: Welcome to Valenhold!${toolsNote}`,
      tone: 'success'
    });
    void this.store.save(sp.state);
  }

  private checkPortalAccess(sp: ServerPlayer, portal: ZoneMapData['portals'][number], nowMs: number, isManual: boolean): boolean {
    if (portal.locked) {
      if (portal.lockedHint) {
        const cooldown = isManual ? 350 : 2500;
        if (sp.lastLockedPortalNoticeAt === 0 || nowMs - sp.lastLockedPortalNoticeAt >= cooldown) {
          sp.lastLockedPortalNoticeAt = nowMs;
          sp.send({ type: 'toast', text: portal.lockedHint, tone: 'warning' });
        }
      }
      return false;
    }
    if (isTutorialZoneId(portal.targetZoneId) && (!isTutorialZoneId(sp.state.zoneId) || sp.state.tutorial?.completed)) {
      return false;
    }
    if (portal.id === 'portal_tutorial_to_valenhold') {
      const charterReady =
        sp.state.tutorial?.step === 'depart' || getQuestStatus(sp.state, STARFALL_FINAL_QUEST_ID) === 'completed';
      if (!charterReady) {
        const cooldown = isManual ? 350 : 2500;
        if (sp.lastLockedPortalNoticeAt === 0 || nowMs - sp.lastLockedPortalNoticeAt >= cooldown) {
          sp.lastLockedPortalNoticeAt = nowMs;
          sp.send({
            type: 'toast',
            text: 'Speak with Harbormaster Voss and complete the Starfall Harbor Trial before boarding the Valenhold Sailboat!',
            tone: 'info'
          });
        }
        return false;
      }
      return true;
    }
    if (portal.minLevel && sp.state.level < portal.minLevel) {
      const cooldown = isManual ? 350 : 3000;
      if (sp.lastLockedPortalNoticeAt === 0 || nowMs - sp.lastLockedPortalNoticeAt >= cooldown) {
        sp.lastLockedPortalNoticeAt = nowMs;
        const hint =
          portal.lockedHint ??
          `${portal.label} requires Level ${portal.minLevel} (you are Level ${sp.state.level}).`;
        sp.send({ type: 'toast', text: hint, tone: 'warning' });
      }
      return false;
    }
    if (portal.requiredQuestUnlock && !hasQuestUnlock(sp.state, portal.requiredQuestUnlock)) {
      const cooldown = isManual ? 350 : 3000;
      if (sp.lastLockedPortalNoticeAt === 0 || nowMs - sp.lastLockedPortalNoticeAt >= cooldown) {
        sp.lastLockedPortalNoticeAt = nowMs;
        const meta = QUEST_UNLOCK_METADATA[portal.requiredQuestUnlock];
        const hint =
          portal.lockedHint ??
          (meta ? `Sealed! Complete "${meta.questName}" to enter (${meta.startHint})` : 'This portal is sealed by a quest.');
        sp.send({ type: 'toast', text: hint, tone: 'warning' });
      }
      return false;
    }
    return true;
  }

  private handleUsePortal(sp: ServerPlayer, portalId: string, nowMs = Date.now()): void {
    const zone = this.getZoneForPlayer(sp);
    const portal = zone.map.portals.find((p) => p.id === portalId);
    if (!portal) return;

    this.clearTarget(sp);
    this.cancelActiveSkilling(sp, true);
    if (!this.checkPortalAccess(sp, portal, nowMs, true)) {
      return;
    }
    if (isPointInPortal(sp.state.x, sp.state.y, portal) || distanceToPortal(sp.state.x, sp.state.y, portal) <= 1.8) {
      if (portal.id === 'portal_tutorial_to_valenhold') {
        this.graduateFromTutorial(sp, false, nowMs);
      } else {
        this.teleportPlayer(sp, portal.targetZoneId, portal.targetX, portal.targetY, nowMs);
      }
    } else {
      sp.pendingInteraction = { kind: 'portal', id: portal.id };
      sp.path = findPath(zone.map, sp.state.x, sp.state.y, portal.x, portal.y);
    }
  }

  private checkPortalStep(sp: ServerPlayer, zone: ZoneRuntime, nowMs = Date.now()): void {
    // Stage 6 Star-Walk: walking directly onto any Star Tile triggers it seamlessly!
    if (
      zone.pq?.isMultiZone &&
      typeof zone.pqStageIdx === 'number' &&
      zone.pq.def.stages[zone.pqStageIdx]?.kind === 'star_sequence' &&
      nowMs - sp.lastTeleportAt >= 550
    ) {
      const steppedTile = zone.obelisks.find(
        (o) => o.kind === 'star_tile' && Math.hypot(sp.state.x - o.x, sp.state.y - o.y) <= 0.68
      );
      if (steppedTile) {
        this.handleStarTileTrigger(sp, zone, steppedTile, nowMs);
        return;
      }
    }

    if (nowMs - sp.lastTeleportAt < 750) return;
    const portal = zone.map.portals.find(
      (p) => isPointInPortal(sp.state.x, sp.state.y, p)
    );
    if (portal && this.checkPortalAccess(sp, portal, nowMs, false)) {
      if (portal.id === 'portal_tutorial_to_valenhold') {
        this.graduateFromTutorial(sp, false, nowMs);
      } else {
        this.teleportPlayer(sp, portal.targetZoneId, portal.targetX, portal.targetY, nowMs);
      }
    }
  }

  private teleportPlayer(
    sp: ServerPlayer,
    targetZoneId: string,
    x: number,
    y: number,
    nowMs = Date.now()
  ): void {
    // Hard one-way invariant: nobody on the mainland (or who completed Starfall Isle) can ever return to any Starfall map!
    if (isTutorialZoneId(targetZoneId) && (!isTutorialZoneId(sp.state.zoneId) || sp.state.tutorial?.completed)) return;
    const targetZone = this.zones.get(targetZoneId);
    if (!targetZone) return;

    const prevZone = this.zones.get(sp.state.zoneId);
    if (prevZone && prevZone.id !== targetZone.id) {
      this.releasePlayerAggroInZone(prevZone, sp.state.id);
    }

    this.cancelActiveSkilling(sp, true);
    this.cancelTradeForPlayer(sp.state.id, `${sp.state.name} left the zone.`, nowMs);
    if (targetZone.id !== 'valenhold') {
      this.forfeitDuelIfActive(sp, 'left Valenhold', nowMs);
    }
    sp.state.zoneId = targetZone.id;
    sp.state.x = x;
    sp.state.y = y;
    this.clearTarget(sp);
    sp.manualAimActive = false;
    sp.path = [];
    sp.stickVx = 0;
    sp.stickVy = 0;
    sp.lastMoveStepMs = 0;
    sp.lastMoveSeqAtMs = 0;
    sp.zoneEpoch = (sp.zoneEpoch || 0) + 1;
    sp.dashUntil = 0;
    sp.lastTeleportAt = nowMs;
    sp.pendingInteraction = null;
    let discoveryEffectText: string | null = null;
    if (OVERWORLD_BLUEPRINTS[targetZone.id]) {
      if (!sp.state.discoveredZones) sp.state.discoveredZones = ['valenhold'];
      if (!sp.state.discoveredZones.includes(targetZone.id)) {
        sp.state.discoveredZones.push(targetZone.id);
        if (targetZone.id !== 'valenhold') {
          const lvlMatch = WORLD_MAP_ZONE_MAP[targetZone.id]?.levelLabel?.match(/\d+/);
          const zoneRecLevel = lvlMatch ? Number(lvlMatch[0]) : 1;
          const discoveryXp = this.scaleCharXp(90 + zoneRecLevel * 25, sp.state);
          const discoveryGold = 35 + zoneRecLevel * 10;
          sp.state.gold += discoveryGold;
          const leveled = grantCharacterXp(sp.state, discoveryXp);
          discoveryEffectText = `DISCOVERED! +${discoveryXp} XP +${discoveryGold}g`;
          sp.send({
            type: 'toast',
            text: `✦ Waystone Discovered: ${targetZone.map.name}! +${discoveryXp} XP & +${discoveryGold}g — Fast travel unlocked on your World Map.`,
            tone: 'success'
          });
          if (leveled) {
            sp.send({ type: 'toast', text: `Level Up! Now Level ${sp.state.level}!`, tone: 'success' });
          }
        }
      }
    } else if (LAIR_BLUEPRINTS[targetZone.id]) {
      if (!sp.state.discoveredZones) sp.state.discoveredZones = ['valenhold'];
      if (!sp.state.discoveredZones.includes(targetZone.id)) {
        sp.state.discoveredZones.push(targetZone.id);
        const totalLairs = Object.keys(LAIR_BLUEPRINTS).length;
        const foundLairs = sp.state.discoveredZones.filter((z) => Boolean(LAIR_BLUEPRINTS[z])).length;
        const lairXp = this.scaleCharXp(160 + sp.state.level * 22, sp.state);
        const lairGold = 65 + sp.state.level * 8;
        sp.state.gold += lairGold;
        const leveled = grantCharacterXp(sp.state, lairXp);
        const stone = createItemInstance('starlight_stone', {
          id: generateId(),
          rarity: 'uncommon',
          quantity: 1
        });
        const addedStone = this.addItemToInventory(sp.state, stone);
        discoveryEffectText = `SECRET LAIR (${foundLairs}/${totalLairs})!`;
        sp.send({
          type: 'toast',
          text: addedStone
            ? `✦ Secret Lair Discovered: ${targetZone.map.name} (${foundLairs}/${totalLairs})! +${lairXp} XP, +${lairGold}g & 1× Starlight Stone!`
            : `✦ Secret Lair Discovered: ${targetZone.map.name} (${foundLairs}/${totalLairs})! +${lairXp} XP & +${lairGold}g!`,
          tone: 'success'
        });
        if (leveled) {
          sp.send({ type: 'toast', text: `Level Up! Now Level ${sp.state.level}!`, tone: 'success' });
        }
      }
    }
    sp.lastTickZoneId = undefined;
    sp.dirtySave = true;

    if (prevZone && prevZone.id !== targetZone.id && (prevZone.pq || prevZone.rift || prevZone.trial)) {
      if (prevZone.pq?.isMultiZone && prevZone.pq.stageZoneIds) {
        const runZoneSet = new Set(prevZone.pq.stageZoneIds);
        let hasAnyRunOccupants = false;
        for (const other of this.players.values()) {
          if (runZoneSet.has(other.state.zoneId)) {
            hasAnyRunOccupants = true;
            break;
          }
        }
        if (!hasAnyRunOccupants) {
          for (const zId of prevZone.pq.stageZoneIds) {
            this.zones.delete(zId);
          }
        }
      } else {
        let hasOccupants = false;
        for (const other of this.players.values()) {
          if (other.state.zoneId === prevZone.id) {
            hasOccupants = true;
            break;
          }
        }
        if (!hasOccupants) {
          this.zones.delete(prevZone.id);
        }
      }
    }

    // Start the 45s Bonus Vault timer only once a hero actually steps into the multi-zone PQ Bonus Vault!
    if (
      targetZone.pq?.isMultiZone &&
      targetZone.pq.bonusRoomActive &&
      !targetZone.pq.returnAt &&
      typeof targetZone.pqStageIdx === 'number' &&
      targetZone.pq.def.stages[targetZone.pqStageIdx]?.kind === 'bonus_room'
    ) {
      targetZone.pq.returnAt = nowMs + 45_000;
      const runZoneIds = targetZone.pq.stageZoneIds ?? [targetZone.id];
      for (const zId of runZoneIds) {
        this.broadcastZoneToast(
          zId,
          'Bonus Vault entered — 45s to raid the 10 Gilded Vault Chests!',
          'success'
        );
      }
    }

    this.dispatchQuestEvent(sp, targetZone, { kind: 'zone_entered', zoneId: targetZone.id }, nowMs);

    sp.send({
      type: 'zone_change',
      map: targetZone.map,
      player: structuredClone(sp.state),
      zoneEpoch: sp.zoneEpoch
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
    if (discoveryEffectText) {
      this.emitEffect(targetZone.id, {
        kind: 'levelup',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        text: discoveryEffectText,
        color: '#fde047',
        timestamp: nowMs
      });
    }
  }

  private handlePartyCreate(sp: ServerPlayer, rawName?: string): void {
    const customName = rawName?.trim().slice(0, 22) || '';
    if (customName) {
      const cleanCheck = checkCleanName(customName);
      if (!cleanCheck.ok) {
        sp.send({ type: 'toast', text: cleanCheck.reason, tone: 'warning' });
        return;
      }
    }
    this.leavePartyInternal(sp);
    const id = `pty_${generateId().slice(0, 6)}`;
    const name = customName || `${sp.state.name}'s Party`;
    const party: PartyState = {
      id,
      name,
      leaderId: sp.state.id,
      members: [this.toPartySummary(sp.state)]
    };
    this.parties.set(id, party);
    sp.state.partyId = id;
    sp.send({ type: 'toast', text: `Created party "${name}".`, tone: 'success' });
  }

  private handlePartyJoin(sp: ServerPlayer, partyId: string, bypassMinLevel = false): void {
    const party = this.parties.get(partyId);
    if (!party) {
      sp.send({ type: 'toast', text: 'Party no longer exists.', tone: 'warning' });
      return;
    }
    if (party.members.some((m) => m.id === sp.state.id)) {
      return;
    }
    if (party.members.length >= MAX_PARTY_SIZE) {
      sp.send({ type: 'toast', text: `Party is full (${MAX_PARTY_SIZE}/${MAX_PARTY_SIZE}).`, tone: 'warning' });
      return;
    }
    if (!bypassMinLevel && party.lfg && sp.state.level < party.lfg.minLevel) {
      sp.send({
        type: 'toast',
        text: `This Party Finder listing requires Lv.${party.lfg.minLevel}+ (you are Lv.${sp.state.level}).`,
        tone: 'warning'
      });
      return;
    }
    this.leavePartyInternal(sp);
    sp.state.partyId = party.id;
    party.members.push(this.toPartySummary(sp.state));
    const bonusPct = getPartyXpBonusPct(party.members.length);
    sp.send({
      type: 'toast',
      text: `Joined ${party.name}! (${party.members.length}/${MAX_PARTY_SIZE} — +${bonusPct}% Party XP Bonus!)`,
      tone: 'success'
    });
    for (const m of party.members) {
      if (m.id === sp.state.id) continue;
      this.players.get(m.id)?.send({
        type: 'toast',
        text: `${sp.state.name} joined the party (${party.members.length}/${MAX_PARTY_SIZE}, +${bonusPct}% Party XP Bonus!).`,
        tone: 'info'
      });
    }
  }

  private handlePartySetLfg(
    sp: ServerPlayer,
    lfg: { activity: LfgActivityId; minLevel?: number; note?: string } | null,
    nowMs: number
  ): void {
    const validActivities = new Set<LfgActivityId>(['pq', 'rift', 'trial', 'world_boss', 'open_world']);
    if (!lfg) {
      const party = sp.state.partyId ? this.parties.get(sp.state.partyId) : undefined;
      if (!party) return;
      if (party.leaderId !== sp.state.id) {
        sp.send({ type: 'toast', text: 'Only the Party Leader can remove the Party Finder listing.', tone: 'warning' });
        return;
      }
      party.lfg = null;
      sp.send({ type: 'toast', text: 'Removed group from Party Finder.', tone: 'info' });
      this.sendZoneSnapshotToPlayer(sp, nowMs);
      return;
    }

    if (!validActivities.has(lfg.activity)) {
      sp.send({ type: 'toast', text: 'Choose a valid Party Finder activity.', tone: 'warning' });
      return;
    }

    if (!sp.state.partyId || !this.parties.has(sp.state.partyId)) {
      this.handlePartyCreate(sp);
    }
    const party = sp.state.partyId ? this.parties.get(sp.state.partyId) : undefined;
    if (!party) return;
    if (party.leaderId !== sp.state.id) {
      sp.send({ type: 'toast', text: 'Only the Party Leader can post to Party Finder.', tone: 'warning' });
      return;
    }

    const minLevel = Math.max(1, Math.min(60, Math.floor(Number(lfg.minLevel) || 1)));
    const rawNote = String(lfg.note ?? '')
      .replace(/[\r\n]+/g, ' ')
      .trim()
      .slice(0, 60);
    const note = censorProfanity(rawNote).text;

    party.lfg = {
      activity: lfg.activity,
      minLevel,
      note,
      postedAt: nowMs
    };
    sp.send({ type: 'toast', text: `Listed "${party.name}" on Party Finder!`, tone: 'success' });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private findOnlinePlayerByName(rawName: string): ServerPlayer | null {
    const clean = rawName.trim().toLowerCase();
    if (!clean) return null;
    for (const p of this.players.values()) {
      if (p.state.name.toLowerCase() === clean) return p;
    }
    return null;
  }

  private getPendingPartyInvites(playerId: string, nowMs: number): PendingPartyInvite[] {
    const list = this.pendingPartyInvites.get(playerId);
    if (!list || list.length === 0) return [];
    const valid = list.filter((inv) => {
      if (nowMs - inv.sentAt > 120_000) return false;
      const party = this.parties.get(inv.partyId);
      return Boolean(party && party.members.length < MAX_PARTY_SIZE);
    });
    if (valid.length === 0) {
      this.pendingPartyInvites.delete(playerId);
    } else {
      this.pendingPartyInvites.set(playerId, valid);
    }
    return valid;
  }

  private handlePartyInvite(sp: ServerPlayer, targetName: string, nowMs: number): void {
    const target = this.findOnlinePlayerByName(targetName);
    if (!target) {
      sp.send({ type: 'toast', text: `Player "${targetName.trim()}" is not online.`, tone: 'warning' });
      return;
    }
    if (target.state.id === sp.state.id) {
      sp.send({ type: 'toast', text: 'You cannot invite yourself.', tone: 'warning' });
      return;
    }
    if (this.isPlayerBlockedBy(target.state, sp.state.name)) {
      sp.send({ type: 'toast', text: `${target.state.name} is not accepting invitations from you.`, tone: 'warning' });
      return;
    }

    // Auto-create a party if inviter is currently solo
    if (!sp.state.partyId || !this.parties.has(sp.state.partyId)) {
      this.handlePartyCreate(sp);
    }
    const party = sp.state.partyId ? this.parties.get(sp.state.partyId) : undefined;
    if (!party) return;

    if (party.leaderId !== sp.state.id) {
      sp.send({ type: 'toast', text: 'Only the Party Leader can invite players.', tone: 'warning' });
      return;
    }
    if (party.members.length >= MAX_PARTY_SIZE) {
      sp.send({ type: 'toast', text: `Party is full (${MAX_PARTY_SIZE}/${MAX_PARTY_SIZE}).`, tone: 'warning' });
      return;
    }
    if (party.members.some((m) => m.id === target.state.id)) {
      sp.send({ type: 'toast', text: `${target.state.name} is already in your party.`, tone: 'info' });
      return;
    }

    const existing = this.getPendingPartyInvites(target.state.id, nowMs);
    const filtered = existing.filter((i) => i.partyId !== party.id);
    filtered.push({
      partyId: party.id,
      partyName: party.name,
      inviterId: sp.state.id,
      inviterName: sp.state.name,
      memberCount: party.members.length,
      sentAt: nowMs
    });
    this.pendingPartyInvites.set(target.state.id, filtered);

    sp.send({ type: 'toast', text: `Invited ${target.state.name} to ${party.name}.`, tone: 'success' });
    target.send({
      type: 'toast',
      text: `${sp.state.name} invited you to join "${party.name}"!`,
      tone: 'info'
    });
    this.sendZoneSnapshotToPlayer(target, nowMs);
  }

  private handlePartyRespondInvite(sp: ServerPlayer, partyId: string, accept: boolean, nowMs: number): void {
    const existing = this.getPendingPartyInvites(sp.state.id, nowMs);
    const invite = existing.find((i) => i.partyId === partyId);
    const remaining = existing.filter((i) => i.partyId !== partyId);
    if (remaining.length === 0) {
      this.pendingPartyInvites.delete(sp.state.id);
    } else {
      this.pendingPartyInvites.set(sp.state.id, remaining);
    }

    if (!invite) {
      sp.send({ type: 'toast', text: 'That party invite has expired.', tone: 'warning' });
      this.sendZoneSnapshotToPlayer(sp, nowMs);
      return;
    }

    if (!accept) {
      sp.send({ type: 'toast', text: `Declined party invite from ${invite.inviterName}.`, tone: 'info' });
      this.players.get(invite.inviterId)?.send({
        type: 'toast',
        text: `${sp.state.name} declined your party invite.`,
        tone: 'info'
      });
      this.sendZoneSnapshotToPlayer(sp, nowMs);
      return;
    }

    this.handlePartyJoin(sp, partyId, true);
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handlePartyKick(sp: ServerPlayer, memberId: string): void {
    if (!sp.state.partyId) return;
    const party = this.parties.get(sp.state.partyId);
    if (!party) return;
    if (party.leaderId !== sp.state.id) {
      sp.send({ type: 'toast', text: 'Only the Party Leader can remove members.', tone: 'warning' });
      return;
    }
    if (memberId === sp.state.id) {
      sp.send({ type: 'toast', text: 'Use Leave Party to leave your own party.', tone: 'info' });
      return;
    }
    const target = this.players.get(memberId);
    if (!party.members.some((m) => m.id === memberId)) return;
    if (target) {
      this.leavePartyInternal(target);
      target.send({ type: 'toast', text: `You were removed from ${party.name}.`, tone: 'warning' });
    } else {
      party.members = party.members.filter((m) => m.id !== memberId);
    }
    sp.send({ type: 'toast', text: `Removed ${target?.state.name ?? 'member'} from the party.`, tone: 'info' });
  }

  private handlePartyPromote(sp: ServerPlayer, memberId: string): void {
    if (!sp.state.partyId) return;
    const party = this.parties.get(sp.state.partyId);
    if (!party) return;
    if (party.leaderId !== sp.state.id) {
      sp.send({ type: 'toast', text: 'Only the Party Leader can transfer leadership.', tone: 'warning' });
      return;
    }
    const member = party.members.find((m) => m.id === memberId);
    if (!member || member.id === sp.state.id) return;
    party.leaderId = member.id;
    for (const m of party.members) {
      this.players.get(m.id)?.send({
        type: 'toast',
        text: `${member.name} is now the Party Leader!`,
        tone: 'info'
      });
    }
  }

  private leavePartyInternal(sp: ServerPlayer): void {
    if (!sp.state.partyId) return;
    const party = this.parties.get(sp.state.partyId);
    sp.state.partyId = null;
    if (!party) return;
    party.members = party.members.filter((m) => m.id !== sp.state.id);
    if (party.readyCheck) {
      party.readyCheck = null;
    }
    if (party.members.length === 0) {
      this.parties.delete(party.id);
    } else if (party.leaderId === sp.state.id) {
      party.leaderId = party.members[0].id;
    }
  }

  private handlePartyReadyCheckStart(
    sp: ServerPlayer,
    rawActivity: PartyReadyCheckActivity | undefined,
    nowMs: number
  ): void {
    if (!sp.state.partyId) {
      if (rawActivity?.kind === 'pq') {
        this.handlePqEnter(sp, rawActivity.pqId, nowMs);
      } else if (rawActivity?.kind === 'rift') {
        this.handleRiftEnter(sp, rawActivity.tier, nowMs);
      } else if (rawActivity?.kind === 'trial') {
        this.handleTrialEnter(sp, nowMs);
      } else {
        sp.send({ type: 'toast', text: 'Join or create a Party first to run a Ready Check.', tone: 'warning' });
      }
      return;
    }

    const party = this.parties.get(sp.state.partyId);
    if (!party) return;
    if (party.leaderId !== sp.state.id) {
      sp.send({ type: 'toast', text: 'Only the Party Leader can start a Ready Check.', tone: 'warning' });
      return;
    }

    const activity: PartyReadyCheckActivity = rawActivity ?? { kind: 'general', label: 'Party Ready Check' };

    // Validate activity prerequisites before prompting the group
    if (activity.kind === 'pq') {
      const def = PQ_DEFINITIONS[activity.pqId];
      if (!def) {
        sp.send({ type: 'toast', text: 'Unknown Party Quest.', tone: 'warning' });
        return;
      }
      if (sp.state.level < def.minLevel) {
        sp.send({ type: 'toast', text: `Requires Level ${def.minLevel} to enter ${def.name}.`, tone: 'warning' });
        return;
      }
    } else if (activity.kind === 'rift') {
      const tier = Math.max(1, Math.min(MAX_RIFT_TIER, Math.floor(activity.tier || 1)));
      const maxUnlocked = Math.min(MAX_RIFT_TIER, (sp.state.highestRiftTier ?? 0) + 1);
      if (tier > maxUnlocked) {
        sp.send({
          type: 'toast',
          text: `Clear Rift Tier ${tier - 1} first to unlock Tier ${tier}!`,
          tone: 'warning'
        });
        return;
      }
    }

    // Solo party (1 member): launch right away if tied to an activity
    if (party.members.length < 2) {
      if (activity.kind === 'pq') {
        this.handlePqEnter(sp, activity.pqId, nowMs);
      } else if (activity.kind === 'rift') {
        this.handleRiftEnter(sp, activity.tier, nowMs);
      } else if (activity.kind === 'trial') {
        this.handleTrialEnter(sp, nowMs);
      } else {
        sp.send({ type: 'toast', text: 'Invite another hero to run a group Ready Check!', tone: 'info' });
      }
      return;
    }

    const responses: Record<string, 'pending' | 'ready' | 'declined'> = {};
    for (const m of party.members) {
      responses[m.id] = m.id === sp.state.id ? 'ready' : 'pending';
    }
    party.readyCheck = {
      id: `rc_${generateId().slice(0, 8)}`,
      initiatedById: sp.state.id,
      initiatedByName: sp.state.name,
      activity,
      startedAt: nowMs,
      expiresAt: nowMs + PARTY_READY_CHECK_DURATION_MS,
      responses
    };

    const parties = this.listParties();
    for (const m of party.members) {
      const memberSp = this.players.get(m.id);
      if (!memberSp) continue;
      memberSp.send({
        type: 'toast',
        text:
          m.id === sp.state.id
            ? `Ready Check sent to party (${activity.label})...`
            : `${sp.state.name} started a Ready Check: ${activity.label}!`,
        tone: 'info'
      });
      this.sendZoneSnapshotToPlayer(memberSp, nowMs, parties);
    }
  }

  private handlePartyReadyCheckRespond(sp: ServerPlayer, ready: boolean, nowMs: number): void {
    if (!sp.state.partyId) return;
    const party = this.parties.get(sp.state.partyId);
    if (!party || !party.readyCheck) return;
    const rc = party.readyCheck;
    if (!(sp.state.id in rc.responses)) return;

    if (!ready) {
      const label = rc.activity.label;
      party.readyCheck = null;
      const parties = this.listParties();
      for (const m of party.members) {
        const memberSp = this.players.get(m.id);
        if (!memberSp) continue;
        memberSp.send({
          type: 'toast',
          text: `Ready Check canceled (${label}) — ${sp.state.name} is not ready.`,
          tone: 'warning'
        });
        this.sendZoneSnapshotToPlayer(memberSp, nowMs, parties);
      }
      return;
    }

    rc.responses[sp.state.id] = 'ready';
    const allReady = party.members.every((m) => rc.responses[m.id] === 'ready');
    if (!allReady) {
      const parties = this.listParties();
      for (const m of party.members) {
        const memberSp = this.players.get(m.id);
        if (memberSp) this.sendZoneSnapshotToPlayer(memberSp, nowMs, parties);
      }
      return;
    }

    const activity = rc.activity;
    party.readyCheck = null;
    const parties = this.listParties();
    for (const m of party.members) {
      const memberSp = this.players.get(m.id);
      if (!memberSp) continue;
      memberSp.send({
        type: 'toast',
        text: `All party members are Ready!${activity.kind !== 'general' ? ` Launching ${activity.label}...` : ''}`,
        tone: 'success'
      });
      this.sendZoneSnapshotToPlayer(memberSp, nowMs, parties);
    }

    const leader = this.players.get(party.leaderId);
    if (!leader) return;
    if (activity.kind === 'pq') {
      this.handlePqEnter(leader, activity.pqId, nowMs);
    } else if (activity.kind === 'rift') {
      this.handleRiftEnter(leader, activity.tier, nowMs);
    } else if (activity.kind === 'trial') {
      this.handleTrialEnter(leader, nowMs);
    }
  }

  private tickPartyReadyChecks(nowMs: number): void {
    for (const party of this.parties.values()) {
      const rc = party.readyCheck;
      if (!rc) continue;
      if (nowMs >= rc.expiresAt) {
        const missingNames = party.members
          .filter((m) => rc.responses[m.id] !== 'ready')
          .map((m) => m.name);
        party.readyCheck = null;
        for (const m of party.members) {
          this.players.get(m.id)?.send({
            type: 'toast',
            text:
              missingNames.length > 0
                ? `Ready Check timed out (no response from ${missingNames.join(', ')}).`
                : 'Ready Check timed out.',
            tone: 'warning'
          });
        }
      }
    }
  }

  private canStartNewInstance(sp: ServerPlayer, nowMs: number): boolean {
    const curZone = this.zones.get(sp.state.zoneId);
    if (curZone && (curZone.pq || curZone.rift || curZone.trial)) {
      sp.send({
        type: 'toast',
        text: 'Leave your current dungeon or Trial Arena before starting a new instance.',
        tone: 'warning'
      });
      return false;
    }

    const seenPqRuns = new Set<string>();
    let activeInstances = 0;
    for (const z of this.zones.values()) {
      if (z.pq) {
        if (!seenPqRuns.has(z.pq.instanceId)) {
          seenPqRuns.add(z.pq.instanceId);
          activeInstances += 1;
        }
      } else if (z.rift || z.trial) {
        activeInstances += 1;
      }
    }
    if (activeInstances >= MAX_ACTIVE_INSTANCES) {
      sp.send({
        type: 'toast',
        text: 'Realm dungeon portals are currently at capacity. Please try again shortly.',
        tone: 'warning'
      });
      return false;
    }

    const recent = (sp.instanceCreateTimestamps ?? []).filter((ts) => nowMs - ts < INSTANCE_CREATE_WINDOW_MS);
    if (recent.length >= INSTANCE_CREATE_MAX_PER_WINDOW) {
      sp.send({
        type: 'toast',
        text: 'Slow down! Please wait a few seconds before opening another instance.',
        tone: 'warning'
      });
      return false;
    }
    recent.push(nowMs);
    sp.instanceCreateTimestamps = recent;
    return true;
  }

  private spawnMultiZonePqStage(run: PqRuntime, stageIdx: number): void {
    if (!run.isMultiZone || !run.stageZoneIds || !run.stageRuntimes) return;
    const sr = run.stageRuntimes[stageIdx];
    const stage = run.def.stages[stageIdx];
    const zoneId = run.stageZoneIds[stageIdx];
    if (!sr || !stage || !zoneId || sr.spawned) return;
    const zone = this.zones.get(zoneId);
    if (!zone) return;
    sr.spawned = true;
    const hpScale = getGroupHpMultiplier(run.participantCount);
    for (const spawn of stage.spawns) {
      this.spawnMonsterInZone(zone, spawn.templateId, spawn.x, spawn.y, { hpScale });
    }
  }

  private completeMultiZonePqStage(zone: ZoneRuntime, stageIdx: number, nowMs: number): void {
    const run = zone.pq;
    if (!run || !run.isMultiZone || !run.stageRuntimes || !run.stageZoneIds) return;
    const sr = run.stageRuntimes[stageIdx];
    const stage = run.def.stages[stageIdx];
    if (!sr || !stage) return;
    const alreadyCleared = sr.cleared;
    sr.cleared = true;
    sr.progress = sr.goal;

    const nextIdx = stageIdx + 1;
    const nextStage = run.def.stages[nextIdx];
    run.highestUnlockedStage = Math.max(run.highestUnlockedStage ?? 0, nextIdx);
    run.stageIndex = Math.max(run.stageIndex, Math.min(nextIdx, run.def.stages.length - 1));

    const northPortal = zone.map.portals.find((p) => p.id === 'portal_pq_next');
    if (northPortal) {
      northPortal.locked = false;
    }
    if (nextStage) {
      this.spawnMultiZonePqStage(run, nextIdx);
    }

    if (!alreadyCleared && nextStage && stage.kind !== 'defeat_boss') {
      this.emitEffect(zone.id, {
        kind: 'levelup',
        fromX: northPortal?.x ?? Math.floor(zone.map.width / 2),
        fromY: northPortal?.y ?? 2,
        toX: northPortal?.x ?? Math.floor(zone.map.width / 2),
        toY: northPortal?.y ?? 2,
        text: 'NORTH GATE UNSEALED!',
        color: '#fde047',
        timestamp: nowMs
      });
      this.broadcastZoneToast(
        zone.id,
        `✦ ${stage.title} CLEARED! Walk through the North Ascension Portal to ${nextStage.roomName ?? nextStage.title}!`,
        'success'
      );
      this.broadcastChat({
        id: generateId(),
        channel: 'system',
        sender: run.def.name,
        text: `${stage.title} cleared! The one-way North Portal to ${nextStage.roomName ?? nextStage.title} is now open.`,
        timestamp: nowMs
      });
    }
  }

  private handlePqEnter(sp: ServerPlayer, pqId: string, nowMs: number): void {
    const def = PQ_DEFINITIONS[pqId];
    if (!def) {
      sp.send({ type: 'toast', text: 'Unknown Party Quest.', tone: 'warning' });
      return;
    }
    if (sp.state.level < def.minLevel) {
      sp.send({ type: 'toast', text: `Requires Level ${def.minLevel} to enter ${def.name}.`, tone: 'warning' });
      return;
    }
    if (!this.canStartNewInstance(sp, nowMs)) return;

    const participants: ServerPlayer[] = [];
    if (sp.state.partyId) {
      const party = this.parties.get(sp.state.partyId);
      if (party && party.leaderId !== sp.state.id) {
        sp.send({ type: 'toast', text: 'Only the Party Leader can start a Party Quest!', tone: 'warning' });
        return;
      }
      if (party) {
        for (const m of party.members) {
          const memberSp = this.players.get(m.id);
          if (memberSp) participants.push(memberSp);
        }
      }
    }
    if (participants.length === 0) {
      participants.push(sp);
    }

    const instanceId = `pq_${pqId}_${generateId().slice(0, 6)}`;

    // ── Multi-Zone Connected One-Way PQ (e.g. 9-Chamber Fractured Belfry PQ) ──
    if (def.multiZone) {
      const stageZoneIds = def.stages.map((_, idx) => `${instanceId}_s${idx}`);
      const stageRuntimes: PqStageRuntime[] = def.stages.map((st, idx) => {
        const sr: PqStageRuntime = {
          stageIndex: idx,
          zoneId: stageZoneIds[idx]!,
          spawned: false,
          cleared: false,
          progress: 0,
          goal: st.goal
        };
        if (st.kind === 'search_reliquaries') {
          const ids = Array.from({ length: 8 }, (_, i) => `reliquary_${i + 1}`);
          for (let i = ids.length - 1; i > 0; i--) {
            const j = Math.floor(this.rng() * (i + 1));
            const tmp = ids[i]!;
            ids[i] = ids[j]!;
            ids[j] = tmp;
          }
          const rewards: Record<string, 'pass' | 'mimic'> = {};
          ids.forEach((id, rank) => {
            rewards[id] = rank < 5 ? 'pass' : 'mimic';
          });
          sr.reliquaryRewards = rewards;
        } else if (st.kind === 'defeat_miniboss') {
          sr.hint = '2 Aegis Pylons active — shatter both to break the Captain’s 60% shield!';
        } else if (st.kind === 'lantern_hunt') {
          sr.lanternsLit = 0;
          sr.shadowKills = 0;
          sr.hint = 'Lanterns: 0/3 • Shadow Lurkers: 0/6';
        } else if (st.kind === 'weight_plates') {
          const indices = [0, 1, 2, 3, 4];
          for (let i = indices.length - 1; i > 0; i--) {
            const j = Math.floor(this.rng() * (i + 1));
            const tmp = indices[i]!;
            indices[i] = indices[j]!;
            indices[j] = tmp;
          }
          sr.weightSolution = indices.slice(0, 3).sort((a, b) => a - b);
          sr.weightLocked = [false, false, false, false, false];
          sr.weightChecks = 0;
          const initWeights = Math.max(0, 3 - participants.length);
          sr.hint =
            initWeights > 0
              ? `Tap up to ${initWeights} Brass Plate${initWeights === 1 ? '' : 's'} to place Counterweight${initWeights === 1 ? '' : 's'}, stand on another plate (3 total), then tap the Astrolabe Arbiter!`
              : 'Stand on 3 of the 5 Brass Plates (I–V) and tap the Astrolabe Arbiter!';
        } else if (st.kind === 'star_sequence') {
          sr.starSafeCols = Array.from({ length: 5 }, () => Math.floor(this.rng() * 3));
          sr.starRowCleared = [false, false, false, false, false];
          sr.hint = 'Rows Cleared: 0/5 — step onto Star Tile 1, 2, or 3 on Row 1!';
        } else if (st.kind === 'miniboss_chimes') {
          sr.chimesNextOrder = 0;
          sr.chimeStunUsed = false;
          sr.hint = 'Ring Bronze Chimes I → II → III in order to stun & shatter the Chronomancer!';
        }
        return sr;
      });

      const sharedRun: PqRuntime = {
        def,
        instanceId,
        partyId: sp.state.partyId,
        ownerPlayerId: sp.state.id,
        participantCount: participants.length,
        stageIndex: 0,
        progress: 0,
        expiresAt: nowMs + def.durationMs,
        completed: false,
        failed: false,
        returnAt: null,
        bonusRoomActive: false,
        isMultiZone: true,
        stageZoneIds,
        highestUnlockedStage: 0,
        stageRuntimes
      };

      let entryBp: ZoneBlueprint | null = null;
      for (let idx = 0; idx < def.stages.length; idx++) {
        const zId = stageZoneIds[idx]!;
        const nextZId = idx + 1 < def.stages.length ? stageZoneIds[idx + 1]! : null;
        const nextRoomLabel = idx + 1 < def.stages.length ? def.stages[idx + 1]?.roomName : undefined;
        const bp = createBelfryStageMap(idx, zId, nextZId, nextRoomLabel);
        if (idx === 0) entryBp = bp;
        const stageRuntimeZone: ZoneRuntime = {
          id: zId,
          map: bp.map,
          monsters: new Map(),
          projectiles: new Map(),
          loot: new Map(),
          obelisks: structuredClone(bp.map.obelisks ?? []),
          shrines: [],
          resourceNodes: [],
          pqBonusChests: [],
          groundAuras: [],
          pq: sharedRun,
          pqStageIdx: idx,
          rift: null,
          trial: null
        };
        this.zones.set(zId, stageRuntimeZone);
      }

      this.spawnMultiZonePqStage(sharedRun, 0);

      const startZoneId = stageZoneIds[0]!;
      const startMap = entryBp!.map;
      for (let i = 0; i < participants.length; i++) {
        const member = participants[i]!;
        const offsetX = (i % 2 === 0 ? -1 : 1) * Math.floor((i + 1) / 2);
        this.teleportPlayer(
          member,
          startZoneId,
          Math.max(2, Math.min(startMap.width - 3, startMap.spawnX + offsetX)),
          startMap.spawnY,
          nowMs
        );
        member.send({
          type: 'toast',
          text: `Entered ${def.name} (9 Connected Chambers) — ${def.stages[0]!.title}!`,
          tone: 'info'
        });
      }
      return;
    }

    // ── Legacy Single-Zone PQ ──
    const bp = createPqMapTemplate(def.mapTemplateId, instanceId);
    bp.map.name = def.name;
    const hasRunePuzzle = def.stages.some((st) => st.kind === 'rune_puzzle');
    const obelisks = structuredClone(bp.map.obelisks ?? []);
    let runeSolution: number[] | undefined;
    let runeHint: string | undefined;
    if (hasRunePuzzle) {
      const rolled = obelisks.map(() => Math.floor(this.rng() * 3));
      if (rolled.length > 0 && rolled.every((v) => v === 0)) {
        runeSolution = rolled.map((v, idx) => (idx === 0 ? 1 : v));
      } else {
        runeSolution = rolled;
      }
      for (let i = 0; i < obelisks.length; i++) {
        obelisks[i].runeIndex = 0;
        obelisks[i].label = `Rune Plate ${i + 1}`;
      }
      runeHint = 'Tap the 3 Rune Plates to align Sun / Moon / Star!';
    }

    const runtime: ZoneRuntime = {
      id: instanceId,
      map: bp.map,
      monsters: new Map(),
      projectiles: new Map(),
      loot: new Map(),
      obelisks,
      shrines: [],
      resourceNodes: [],
      pqBonusChests: [],
      groundAuras: [],
      pq: {
        def,
        instanceId,
        partyId: sp.state.partyId,
        ownerPlayerId: sp.state.id,
        participantCount: participants.length,
        stageIndex: 0,
        progress: 0,
        expiresAt: nowMs + def.durationMs,
        completed: false,
        failed: false,
        returnAt: null,
        runeSolution,
        runeHint,
        bonusRoomActive: false
      },
      rift: null,
      trial: null
    };

    const pqGroupHpScale = getGroupHpMultiplier(participants.length);
    for (const spawn of def.stages[0].spawns) {
      this.spawnMonsterInZone(runtime, spawn.templateId, spawn.x, spawn.y, { hpScale: pqGroupHpScale });
    }

    this.zones.set(instanceId, runtime);

    for (let i = 0; i < participants.length; i++) {
      const member = participants[i];
      const offsetX = (i % 2 === 0 ? -1 : 1) * Math.floor((i + 1) / 2);
      this.teleportPlayer(
        member,
        instanceId,
        Math.max(2, Math.min(bp.map.width - 3, bp.map.spawnX + offsetX)),
        bp.map.spawnY
      );
      member.send({
        type: 'toast',
        text: `Entered ${def.name} — ${def.stages[0].title}!`,
        tone: 'info'
      });
    }
  }

  private handlePqLeave(sp: ServerPlayer): void {
    const zone = this.getZoneForPlayer(sp);
    if (!zone.pq) return;
    const town = OVERWORLD_BLUEPRINTS.valenhold.map;
    this.teleportPlayer(sp, 'valenhold', town.spawnX, 5);
    sp.send({ type: 'toast', text: 'Returned to Valenhold Haven.', tone: 'info' });
  }

  private advancePqStage(zone: ZoneRuntime, nowMs: number): void {
    if (!zone.pq) return;
    zone.pq.stageIndex += 1;
    zone.pq.progress = 0;
    const nextStage = zone.pq.def.stages[zone.pq.stageIndex];
    if (!nextStage) {
      this.completePq(zone, nowMs);
      return;
    }

    if (nextStage.kind === 'rune_puzzle') {
      for (const ob of zone.obelisks) {
        ob.activated = false;
        ob.runeIndex = 0;
      }
      const sol = zone.pq.runeSolution ?? [1, 2, 0];
      const initialMatches = zone.obelisks.filter((ob, i) => (ob.runeIndex ?? 0) === (sol[i] ?? 0)).length;
      zone.pq.progress = initialMatches;
      zone.pq.runeHint = `${initialMatches} of ${zone.obelisks.length} runes aligned! Tap plates to cycle.`;
    }

    const pqGroupHpScale = getGroupHpMultiplier(zone.pq.participantCount);
    for (const sp of nextStage.spawns) {
      this.spawnMonsterInZone(zone, sp.templateId, sp.x, sp.y, { hpScale: pqGroupHpScale });
    }

    this.broadcastZoneToast(zone.id, `${nextStage.title}: ${nextStage.objectiveText}`, 'success');
    this.broadcastChat({
      id: generateId(),
      channel: 'system',
      sender: zone.pq.def.name,
      text: `${nextStage.title} unlocked! ${nextStage.objectiveText}`,
      timestamp: nowMs
    });
  }

  private ensureCouponCollectWave(zone: ZoneRuntime, nowMs: number): void {
    const run = zone.pq;
    if (!run || run.isMultiZone || run.completed || run.failed) return;
    const stage = run.def.stages[run.stageIndex];
    if (!stage || stage.kind !== 'coupon_collect' || stage.spawns.length === 0) return;
    if (zone.monsters.size > 0) return;
    let groundCoupons = 0;
    for (const loot of zone.loot.values()) {
      if (loot.item?.templateId === 'pq_coupon') {
        groundCoupons += Math.max(1, loot.item.quantity);
      }
    }
    const shortfall = stage.goal - (run.progress + groundCoupons);
    if (shortfall <= 0) return;
    const spawnCount = Math.max(2, Math.min(4, shortfall + 1));
    const pqGroupHpScale = getGroupHpMultiplier(run.participantCount);
    for (let i = 0; i < spawnCount; i++) {
      const spDef = stage.spawns[i % stage.spawns.length]!;
      this.spawnMonsterInZone(zone, spDef.templateId, spDef.x, spDef.y, { hpScale: pqGroupHpScale });
    }
    this.broadcastZoneToast(
      zone.id,
      'Vault reinforcements rush in — defeat them for extra PQ Coupons!',
      'warning'
    );
  }

  private completePq(zone: ZoneRuntime, nowMs: number): void {
    const run = zone.pq;
    if (!run || run.completed) return;
    run.completed = true;
    run.bonusRoomActive = true;
    if (run.isMultiZone) {
      // Multi-zone PQs (e.g. Fractured Belfry) start the 45s Bonus Vault timer only when a player steps into Stage 9!
      run.returnAt = null;
      run.expiresAt = Math.max(run.expiresAt, nowMs + 180_000);
    } else {
      run.returnAt = nowMs + 45_000;
    }

    let bonusZone: ZoneRuntime = zone;
    if (run.isMultiZone && run.stageZoneIds && run.stageZoneIds.length > 0) {
      const vaultZoneId = run.stageZoneIds[run.stageZoneIds.length - 1]!;
      const maybeVault = this.zones.get(vaultZoneId);
      if (maybeVault) bonusZone = maybeVault;
      const belfryChestCoords: Array<[number, number]> = [
        [4, 4],
        [8, 4],
        [15, 4],
        [19, 4],
        [4, 8],
        [8, 8],
        [15, 8],
        [19, 8],
        [6, 11],
        [17, 11]
      ];
      bonusZone.pqBonusChests = belfryChestCoords.map(([x, y], idx) => ({
        id: `pq_chest_${idx + 1}`,
        x,
        y,
        opened: false,
        label: `Gilded Vault Chest #${idx + 1}`
      }));
    } else {
      // Spawn 6 45s Bonus Treasure Room Golden Chests!
      const chestCoords: Array<[number, number]> = [
        [6, 5],
        [15, 5],
        [5, 8],
        [16, 8],
        [8, 10],
        [13, 10]
      ];
      zone.pqBonusChests = chestCoords.map(([x, y], idx) => ({
        id: `pq_chest_${idx + 1}`,
        x,
        y,
        opened: false,
        label: `Golden Vault Chest #${idx + 1}`
      }));
    }

    const pqTierLevel = run.def.minLevel;
    const runZoneSet = new Set(run.isMultiZone && run.stageZoneIds ? run.stageZoneIds : [zone.id]);

    for (const sp of this.players.values()) {
      if (!runZoneSet.has(sp.state.zoneId)) continue;
      const playerZone = this.zones.get(sp.state.zoneId) ?? zone;

      const { leveledUp } = grantCharacterXp(sp.state, this.scaleCharXp(run.def.rewardXp, sp.state));
      sp.state.gold += run.def.rewardGold;
      this.progressDailyBounty(sp, 'dungeon_clears', 1, nowMs);
      const bonusStone = hasDiaryPerk(sp.state, 'caldera_endgame_fortune') ? 1 : 0;
      const stones = createItemInstance('starlight_stone', {
        id: generateId(),
        quantity: run.def.rewardStones + bonusStone
      });
      const stonesAdded = this.addItemToInventory(sp.state, stones);
      if (!stonesAdded) {
        this.spawnGroundLoot(playerZone, sp.state.x, sp.state.y, { item: stones, rarity: stones.rarity, label: stones.name }, nowMs);
      }

      const tokenCount = run.def.rewardTokens ?? 3;
      const tokens = createItemInstance('pq_token', { id: generateId(), quantity: tokenCount, rng: this.rng });
      const tokensAdded = this.addItemToInventory(sp.state, tokens);
      if (!tokensAdded) {
        this.spawnGroundLoot(playerZone, sp.state.x, sp.state.y, { item: tokens, rarity: tokens.rarity, label: tokens.name }, nowMs);
      }

      const chosenTemplate = this.pickTieredEndgameRelic(pqTierLevel, sp.state.classId, 0.55);
      const relicRarity = rollRarity(this.rng, run.def.guaranteedMinRarity, 0.9);
      const relic = createItemInstance(chosenTemplate, { id: generateId(), rarity: relicRarity, rng: this.rng });
      recordCollectionLogItem(sp.state, relic.templateId);
      const relicAdded = this.addItemToInventory(sp.state, relic);
      if (!relicAdded) {
        this.spawnGroundLoot(playerZone, sp.state.x, sp.state.y, { item: relic, rarity: relic.rarity, label: relic.name }, nowMs);
      }

      if (!sp.state.pqClearsById) sp.state.pqClearsById = {};
      const nextClears = (sp.state.pqClearsById[run.def.id] ?? 0) + 1;
      sp.state.pqClearsById[run.def.id] = nextClears;
      this.incrementDiaryStat(sp.state, 'pqClears', 1);
      this.dispatchQuestEvent(sp, playerZone, { kind: 'pq_completed', pqId: run.def.id }, nowMs);
      this.awardGuildContribution(sp, 60, nowMs);
      sp.dirtySave = true;

      this.emitEffect(playerZone.id, {
        kind: 'levelup',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        text: 'PQ CLEAR!',
        color: '#ffd54f',
        timestamp: nowMs
      });

      const bonusPrompt = run.isMultiZone
        ? `Enter the North Golden Vault Portal for the 45s Bonus Room (${bonusZone.pqBonusChests.length} Chests)!`
        : `45s Bonus Treasure Room open — tap the ${bonusZone.pqBonusChests.length} Golden Chests!`;

      let milestoneNote = '';
      if (run.def.milestones && run.def.milestones.length > 0) {
        const claims = sp.state.pqMilestoneClaims ?? {};
        const newlyReady = run.def.milestones.find(
          (m) => getAvailablePqMilestoneClaims(m, nextClears, claims[m.id] ?? 0) > 0
        );
        if (newlyReady) {
          const mTpl = ITEM_TEMPLATES[newlyReady.templateId];
          milestoneNote = ` ★ MILESTONE UNLOCKED (${nextClears} clears): Claim ${mTpl?.name ?? newlyReady.title} in Party → PQ!`;
        } else {
          const nextLocked = run.def.milestones.find((m) => nextClears < m.requiredClears);
          if (nextLocked) {
            const mTpl = ITEM_TEMPLATES[nextLocked.templateId];
            milestoneNote = ` (${run.def.name} Clears: ${nextClears}/${nextLocked.requiredClears} toward ${mTpl?.name ?? nextLocked.title})`;
          }
        }
      }

      sp.send({
        type: 'toast',
        text: `PQ Clear! +${run.def.rewardXp} XP, +${run.def.rewardGold}g, +${tokenCount} PQ Tokens & ${RARITY_TABLE[relicRarity].label} ${relic.name}! ${bonusPrompt}${milestoneNote}`,
        tone: 'success'
      });
      if (!stonesAdded || !relicAdded || !tokensAdded) {
        sp.send({
          type: 'toast',
          text: `Inventory full (${sp.state.inventory.length}/${MAX_INVENTORY_SIZE})! Overflow PQ reward dropped at your feet — clear a Bag slot to pick it up.`,
          tone: 'warning'
        });
      }

      if (leveledUp) {
        sp.send({ type: 'toast', text: `Level Up! Now Level ${sp.state.level}!`, tone: 'success' });
      }
    }
  }

  private handlePqOpenChest(sp: ServerPlayer, chestId: string, nowMs: number): void {
    const zone = this.getZoneForPlayer(sp);
    const chest = zone.pqBonusChests.find((c) => c.id === chestId);
    if (!chest || chest.opened) return;

    this.clearTarget(sp);
    if (chebyshevDistance(sp.state.x, sp.state.y, chest.x, chest.y) <= 2.3) {
      this.executePqOpenChest(sp, zone, chest, nowMs);
    } else {
      sp.pendingInteraction = { kind: 'pq_chest', id: chest.id };
      sp.path = findPath(zone.map, sp.state.x, sp.state.y, chest.x, chest.y);
    }
  }

  private executePqOpenChest(sp: ServerPlayer, zone: ZoneRuntime, chest: PqBonusChestState, nowMs: number): void {
    if (chest.opened) return;
    chest.opened = true;

    const goldRoll = Math.round(70 + this.rng() * 60);
    const tokenRoll = this.rng() < 0.45 ? 2 : 1;
    sp.state.gold += goldRoll;

    const tokenInst = createItemInstance('pq_token', { id: generateId(), quantity: tokenRoll, rng: this.rng });
    if (!this.addItemToInventory(sp.state, tokenInst)) {
      this.spawnGroundLoot(zone, chest.x, chest.y, { item: tokenInst, rarity: tokenInst.rarity, label: tokenInst.name }, nowMs);
    }

    let bonusMsg = '';
    if (this.rng() < 0.35) {
      const bonusPool = ['starlight_stone', 'scroll_60_atk', 'scroll_60_armor', 'safe_charm'];
      const pick = bonusPool[Math.floor(this.rng() * bonusPool.length)];
      const bonusItem = createItemInstance(pick, { id: generateId(), rng: this.rng });
      if (!this.addItemToInventory(sp.state, bonusItem)) {
        this.spawnGroundLoot(zone, chest.x, chest.y, { item: bonusItem, rarity: bonusItem.rarity, label: bonusItem.name }, nowMs);
      }
      bonusMsg = ` & ${bonusItem.name}`;
    }

    sp.dirtySave = true;
    this.emitEffect(zone.id, {
      kind: 'loot',
      fromX: chest.x,
      fromY: chest.y,
      toX: sp.state.x,
      toY: sp.state.y,
      text: `+${goldRoll}g +${tokenRoll} PQ Token!`,
      color: '#facc15',
      timestamp: nowMs
    });
    this.broadcastZoneToast(
      zone.id,
      `${sp.state.name} opened ${chest.label}: +${goldRoll}g, +${tokenRoll} PQ Token${bonusMsg}!`,
      'success'
    );
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handlePqBuyReward(sp: ServerPlayer, templateId: string, nowMs: number): void {
    const offer = PQ_SHOP_STOCK.find((o) => o.templateId === templateId);
    if (!offer) return;
    const tpl = ITEM_TEMPLATES[offer.templateId];
    if (!tpl) return;

    const ownedTokens = sp.state.inventory.reduce(
      (sum, item) => (item.templateId === 'pq_token' ? sum + item.quantity : sum),
      0
    );
    if (ownedTokens < offer.tokenCost) {
      sp.send({
        type: 'toast',
        text: `Need ${offer.tokenCost} PQ Commendation Tokens (you have ${ownedTokens}). Clear Party Quests & open Bonus Chests!`,
        tone: 'warning'
      });
      return;
    }

    const willFreeSlot = ownedTokens === offer.tokenCost;
    if (!canFitItemInInventory(sp.state, { templateId: tpl.id }) && !willFreeSlot) {
      this.notifyInventoryFull(sp, tpl.name, nowMs, true);
      return;
    }

    this.consumeMaterial(sp.state, 'pq_token', offer.tokenCost);
    const inst = createItemInstance(tpl.id, {
      id: generateId(),
      rarity: tpl.kind === 'equipment' ? (tpl.defaultRarity ?? 'epic') : tpl.defaultRarity,
      rng: this.rng
    });
    this.addItemToInventory(sp.state, inst);
    sp.dirtySave = true;

    const aspectSuffix = inst.legendaryAspect ? ` ★ ${LEGENDARY_ASPECTS[inst.legendaryAspect].shortLabel}` : '';
    sp.send({
      type: 'toast',
      text: `Redeemed ${inst.name}${aspectSuffix} for ${offer.tokenCost} PQ Tokens!`,
      tone: 'success'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handlePqClaimMilestone(sp: ServerPlayer, pqId: string, milestoneId: string, nowMs: number): void {
    const def = PQ_DEFINITIONS[pqId];
    const milestone = def?.milestones?.find((m) => m.id === milestoneId);
    if (!def || !milestone) return;
    const tpl = ITEM_TEMPLATES[milestone.templateId];
    if (!tpl) return;

    const clears = sp.state.pqClearsById?.[pqId] ?? 0;
    const claimed = sp.state.pqMilestoneClaims?.[milestone.id] ?? 0;
    const available = getAvailablePqMilestoneClaims(milestone, clears, claimed);
    if (available <= 0) {
      const nextTarget =
        milestone.repeatableEvery && claimed > 0
          ? milestone.requiredClears + claimed * milestone.repeatableEvery
          : milestone.requiredClears;
      sp.send({
        type: 'toast',
        text: `Complete ${def.name} ${nextTarget} times to claim ${tpl.name} (${clears}/${nextTarget} clears).`,
        tone: 'warning'
      });
      return;
    }

    if (!canFitItemInInventory(sp.state, { templateId: tpl.id })) {
      this.notifyInventoryFull(sp, tpl.name, nowMs, true);
      return;
    }

    if (!sp.state.pqMilestoneClaims) sp.state.pqMilestoneClaims = {};
    sp.state.pqMilestoneClaims[milestone.id] = claimed + 1;
    const inst = createItemInstance(tpl.id, {
      id: generateId(),
      rarity: tpl.defaultRarity ?? 'epic',
      rng: this.rng
    });
    recordCollectionLogItem(sp.state, inst.templateId);
    this.addItemToInventory(sp.state, inst);
    sp.dirtySave = true;
    void this.store.save(sp.state);

    const aspectSuffix = inst.legendaryAspect ? ` ★ ${LEGENDARY_ASPECTS[inst.legendaryAspect].shortLabel}` : '';
    const zone = this.getZoneForPlayer(sp);
    this.emitEffect(zone.id, {
      kind: 'levelup',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: sp.state.x,
      toY: sp.state.y,
      text: `${inst.name.toUpperCase()}!`,
      color: '#fde047',
      timestamp: nowMs
    });
    sp.send({
      type: 'toast',
      text: `✦ Claimed exclusive PQ reward: ${inst.name}${aspectSuffix}! Equip it in your Eyewear slot!`,
      tone: 'success'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleRiftEnter(sp: ServerPlayer, rawTier: number, nowMs: number): void {
    if (sp.state.level < RIFT_MIN_LEVEL) {
      sp.send({
        type: 'toast',
        text: `Requires Level ${RIFT_MIN_LEVEL} to enter Procedural Arcane Rifts!`,
        tone: 'warning'
      });
      return;
    }
    const tier = Math.max(1, Math.min(MAX_RIFT_TIER, Math.floor(rawTier || 1)));
    const maxUnlocked = Math.min(MAX_RIFT_TIER, (sp.state.highestRiftTier ?? 0) + 1);
    if (tier > maxUnlocked) {
      sp.send({
        type: 'toast',
        text: `Clear Rift Tier ${tier - 1} first to unlock Tier ${tier}!`,
        tone: 'warning'
      });
      return;
    }
    if (!this.canStartNewInstance(sp, nowMs)) return;

    const participants: ServerPlayer[] = [];
    if (sp.state.partyId) {
      const party = this.parties.get(sp.state.partyId);
      if (party && party.leaderId !== sp.state.id) {
        sp.send({ type: 'toast', text: 'Only the Party Leader can open a Procedural Rift!', tone: 'warning' });
        return;
      }
      if (party) {
        for (const m of party.members) {
          const memberSp = this.players.get(m.id);
          if (memberSp) participants.push(memberSp);
        }
      }
    }
    if (participants.length === 0) {
      participants.push(sp);
    }

    const instanceId = `rift_t${tier}_${generateId().slice(0, 6)}`;
    const seed = Math.floor(this.rng() * 899_999) + 100_000;
    const gen = generateProceduralRift(instanceId, tier, seed);

    const runtime: ZoneRuntime = {
      id: instanceId,
      map: gen.map,
      monsters: new Map(),
      projectiles: new Map(),
      loot: new Map(),
      obelisks: [],
      shrines: gen.shrines,
      resourceNodes: [],
      pqBonusChests: [],
      groundAuras: [],
      pq: null,
      rift: {
        tierConfig: gen.tierConfig,
        instanceId,
        seed: gen.seed,
        roomsCount: gen.rooms.length,
        partyId: sp.state.partyId,
        ownerPlayerId: sp.state.id,
        participantCount: participants.length,
        kills: 0,
        killsRequired: gen.killsRequired,
        bossDefeated: false,
        startedAt: nowMs,
        expiresAt: nowMs + gen.tierConfig.timeLimitMs,
        completed: false,
        failed: false,
        returnAt: null
      },
      trial: null
    };

    const riftGroupHpScale = getGroupHpMultiplier(participants.length);
    for (const spawn of gen.spawns) {
      this.spawnMonsterInZone(runtime, spawn.templateId, spawn.x, spawn.y, {
        isElite: spawn.isElite,
        affixes: spawn.affixes,
        isTreasureGoblin: spawn.isTreasureGoblin,
        hpScale: Number((gen.tierConfig.hpScale * riftGroupHpScale).toFixed(2)),
        atkScale: gen.tierConfig.atkScale
      });
    }

    this.zones.set(instanceId, runtime);

    for (let i = 0; i < participants.length; i++) {
      const member = participants[i];
      const offsetX = i === 0 ? 0 : i % 2 === 1 ? -1 : 1;
      this.teleportPlayer(
        member,
        instanceId,
        Math.max(2, Math.min(gen.map.width - 3, gen.map.spawnX + offsetX)),
        gen.map.spawnY,
        nowMs
      );
      member.send({
        type: 'toast',
        text: `Entered ${gen.tierConfig.name} (${gen.rooms.length} Chambers, Seed #${gen.seed})!`,
        tone: 'info'
      });
    }
  }

  private handleRiftLeave(sp: ServerPlayer): void {
    const zone = this.getZoneForPlayer(sp);
    if (!zone.rift) return;
    const town = OVERWORLD_BLUEPRINTS.valenhold.map;
    this.teleportPlayer(sp, 'valenhold', town.spawnX, 5);
    sp.send({ type: 'toast', text: 'Exited the Procedural Rift to Valenhold Haven.', tone: 'info' });
  }

  private completeRift(zone: ZoneRuntime, nowMs: number): void {
    if (!zone.rift || zone.rift.completed) return;
    zone.rift.completed = true;
    zone.rift.returnAt = nowMs + 12_000;
    const cfg = zone.rift.tierConfig;

    for (const sp of this.players.values()) {
      if (sp.state.zoneId !== zone.id) continue;

      const prevBest = sp.state.highestRiftTier ?? 0;
      sp.state.highestRiftTier = Math.max(prevBest, cfg.tier);
      const unlockedNext = cfg.tier > prevBest && cfg.tier < MAX_RIFT_TIER;

      const { leveledUp } = grantCharacterXp(sp.state, this.scaleCharXp(cfg.rewardXp, sp.state));
      sp.state.gold += cfg.rewardGold;
      this.progressDailyBounty(sp, 'dungeon_clears', 1, nowMs);

      const bonusStone = hasDiaryPerk(sp.state, 'caldera_endgame_fortune') ? 1 : 0;
      const stones = createItemInstance('starlight_stone', {
        id: generateId(),
        quantity: cfg.rewardStones + bonusStone
      });
      if (!this.addItemToInventory(sp.state, stones)) {
        this.spawnGroundLoot(zone, sp.state.x, sp.state.y, { item: stones, rarity: stones.rarity, label: stones.name }, nowMs);
      }

      const scrollTpl =
        cfg.tier >= 4
          ? 'scroll_10_legend'
          : cfg.tier >= 2
            ? 'scroll_30_dark'
            : 'scroll_60_atk';
      const scroll = createItemInstance(scrollTpl, { id: generateId(), rarity: 'rare', rng: this.rng });
      if (!this.addItemToInventory(sp.state, scroll)) {
        this.spawnGroundLoot(zone, sp.state.x, sp.state.y, { item: scroll, rarity: scroll.rarity, label: scroll.name }, nowMs);
      }

      const chosenTpl = this.pickTieredEndgameRelic(cfg.recommendedLevel, sp.state.classId, 0.45);
      const minRar = cfg.minRewardRarity;
      const rar = rollRarity(this.rng, minRar, 0.8 + cfg.tier * 0.2);
      const relic = createItemInstance(chosenTpl, { id: generateId(), rarity: rar, rng: this.rng });
      recordCollectionLogItem(sp.state, relic.templateId);
      if (!this.addItemToInventory(sp.state, relic)) {
        this.spawnGroundLoot(zone, sp.state.x, sp.state.y, { item: relic, rarity: relic.rarity, label: relic.name }, nowMs);
      }
      this.incrementDiaryStat(sp.state, 'riftClears', 1);
      this.awardGuildContribution(sp, 75, nowMs);
      if (cfg.tier >= 5) {
        this.grantMountUnlock(sp, zone, 'rift_drake', `Rift Tier ${cfg.tier}`, nowMs, true);
      } else if (cfg.tier >= 3) {
        this.tryRollMountDrop(sp, zone, 'rift_drake', MOUNT_DROP_CHANCES.riftHigh, `Rift Tier ${cfg.tier}`, nowMs);
      }
      sp.dirtySave = true;

      this.emitEffect(zone.id, {
        kind: 'levelup',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        text: `RIFT TIER ${cfg.tier} CLEAR!`,
        color: '#f59e0b',
        timestamp: nowMs
      });

      const aspectSuffix = relic.legendaryAspect ? ` ★ ${LEGENDARY_ASPECTS[relic.legendaryAspect].shortLabel}` : '';
      const unlockMsg = unlockedNext ? ` Tier ${cfg.tier + 1} unlocked!` : '';
      sp.send({
        type: 'toast',
        text: `Rift Clear! +${cfg.rewardXp} XP, +${cfg.rewardGold}g, ${RARITY_TABLE[rar].label} ${relic.name}${aspectSuffix}!${unlockMsg}`,
        tone: 'success'
      });

      if (leveledUp) {
        sp.send({ type: 'toast', text: `Level Up! Now Level ${sp.state.level}!`, tone: 'success' });
      }
    }
  }

  // ==================== GUILD SYSTEM ====================

  private syncPlayerGuildInfo(state: PlayerState, isOnline: boolean): void {
    let guild = state.guildId ? this.guilds.get(state.guildId) : undefined;
    if (!guild) {
      for (const candidate of this.guilds.values()) {
        if (candidate.members.some((m) => m.id === state.id)) {
          guild = candidate;
          break;
        }
      }
    }
    if (!guild) {
      state.guildId = null;
      state.guildName = null;
      state.guildTag = null;
      state.guildColor = null;
      state.guildLevel = 0;
      state.guildHallUpgrades = [];
      return;
    }
    const member = guild.members.find((m) => m.id === state.id);
    if (!member) {
      state.guildId = null;
      state.guildName = null;
      state.guildTag = null;
      state.guildColor = null;
      state.guildLevel = 0;
      state.guildHallUpgrades = [];
      return;
    }
    state.guildId = guild.id;
    state.guildName = guild.name;
    state.guildTag = guild.tag;
    state.guildColor = guild.color;
    state.guildLevel = guild.level;
    state.guildHallUpgrades = [...(guild.hallUpgrades ?? [])];

    member.name = state.name;
    member.classId = state.classId;
    member.subClass = state.subClass ?? null;
    member.level = state.level;
    member.online = isOnline;
    member.zoneId = isOnline ? state.zoneId : undefined;
  }

  private getPlayerGuildSnapshot(state: PlayerState, nowMs = Date.now()): GuildState | null {
    if (!state.guildId) return null;
    const guild = this.guilds.get(state.guildId);
    if (!guild) return null;
    guild.bank = Array.isArray(guild.bank) ? guild.bank : [];
    guild.treasuryGold = typeof guild.treasuryGold === 'number' ? guild.treasuryGold : 0;
    guild.weeklyBounties = ensureGuildWeeklyBounties(guild.weeklyBounties, nowMs);
    for (const m of guild.members) {
      const online = this.players.get(m.id);
      if (online) {
        m.name = online.state.name;
        m.classId = online.state.classId;
        m.subClass = online.state.subClass ?? null;
        m.level = online.state.level;
        m.online = true;
        m.zoneId = online.state.zoneId;
      } else {
        m.online = false;
        m.zoneId = undefined;
      }
    }
    return structuredClone(guild);
  }

  private listGuildDirectory(): GuildSummary[] {
    let fp = `${this.guilds.size}`;
    for (const g of this.guilds.values()) {
      fp += `|${g.id}:${g.name}:${g.tag}:${g.level}:${g.members.length}:${g.leaderId}`;
    }
    if (fp !== this.guildDirectoryFingerprint) {
      this.guildDirectoryFingerprint = fp;
      this.guildDirectoryRevision += 1;
      this.cachedGuildDirectory = Array.from(this.guilds.values())
        .map((g) => toGuildSummary(g))
        .sort((a, b) => b.level - a.level || b.memberCount - a.memberCount);
    }
    return this.cachedGuildDirectory;
  }

  private getPendingGuildInvites(playerId: string, nowMs: number): PendingGuildInvite[] {
    const list = this.pendingGuildInvites.get(playerId);
    if (!list || list.length === 0) return [];
    const valid = list.filter((inv) => {
      if (nowMs - inv.sentAt > 180_000) return false;
      const guild = this.guilds.get(inv.guildId);
      return Boolean(guild && guild.members.length < MAX_GUILD_MEMBERS);
    });
    if (valid.length === 0) {
      this.pendingGuildInvites.delete(playerId);
    } else {
      this.pendingGuildInvites.set(playerId, valid);
    }
    return valid;
  }

  private markGuildDirty(guildId: string, deleted = false): void {
    this.guildsDirty = true;
    if (deleted) {
      this.dirtyGuildIds.delete(guildId);
      this.deletedGuildIds.add(guildId);
    } else {
      this.deletedGuildIds.delete(guildId);
      this.dirtyGuildIds.add(guildId);
    }
  }

  private broadcastGuildToast(
    guild: GuildState,
    text: string,
    tone: 'info' | 'success' | 'warning' | 'danger'
  ): void {
    for (const m of guild.members) {
      this.players.get(m.id)?.send({ type: 'toast', text, tone });
    }
  }

  private awardGuildContribution(sp: ServerPlayer, amount: number, nowMs: number): void {
    if (!sp.state.guildId || amount <= 0) return;
    const guild = this.guilds.get(sp.state.guildId);
    if (!guild) return;
    const member = guild.members.find((m) => m.id === sp.state.id);
    if (member) {
      member.contributionXp += Math.round(amount);
    }
    const leveledUp = grantGuildXp(guild, amount);
    this.markGuildDirty(guild.id);
    if (leveledUp) {
      for (const m of guild.members) {
        const online = this.players.get(m.id);
        if (online) {
          online.state.guildLevel = guild.level;
          this.recomputeVitals(online.state, nowMs);
          online.dirtySave = true;
        }
      }
      this.broadcastGuildToast(
        guild,
        `[${guild.tag}] ${guild.name} reached Guild Level ${guild.level}! New Guild Perks unlocked!`,
        'success'
      );
      const lvlMsg: ChatMessage = {
        id: generateId(),
        channel: 'guild',
        sender: guild.name,
        text: `Guild Level Up! [${guild.tag}] ${guild.name} is now Level ${guild.level}!`,
        timestamp: nowMs
      };
      for (const m of guild.members) {
        this.players.get(m.id)?.send({ type: 'chat', message: lvlMsg });
      }
    }
  }

  private handleGuildCreate(
    sp: ServerPlayer,
    rawName: string,
    rawTag: string,
    rawEmblem: GuildEmblem | undefined,
    rawColor: string | undefined,
    nowMs: number
  ): void {
    if (sp.state.guildId && this.guilds.has(sp.state.guildId)) {
      sp.send({ type: 'toast', text: 'Leave your current Guild before founding a new one.', tone: 'warning' });
      return;
    }
    const name = sanitizeGuildName(rawName ?? '');
    const tag = sanitizeGuildTag(rawTag ?? '');
    if (name.length < 3) {
      sp.send({ type: 'toast', text: 'Guild name must be at least 3 characters.', tone: 'warning' });
      return;
    }
    if (tag.length < 2 || tag.length > 5) {
      sp.send({ type: 'toast', text: 'Guild tag must be 2–5 letters/numbers (e.g. LUTIK).', tone: 'warning' });
      return;
    }
    const cleanNameCheck = checkCleanName(name);
    if (!cleanNameCheck.ok) {
      sp.send({ type: 'toast', text: cleanNameCheck.reason, tone: 'warning' });
      return;
    }
    const cleanTagCheck = checkCleanName(tag);
    if (!cleanTagCheck.ok) {
      sp.send({ type: 'toast', text: 'Please choose a respectful Guild tag without offensive language.', tone: 'warning' });
      return;
    }
    for (const existing of this.guilds.values()) {
      if (existing.name.toLowerCase() === name.toLowerCase()) {
        sp.send({ type: 'toast', text: `Guild name "${name}" is already taken.`, tone: 'warning' });
        return;
      }
      if (existing.tag.toLowerCase() === tag.toLowerCase()) {
        sp.send({ type: 'toast', text: `Guild tag [${tag}] is already taken.`, tone: 'warning' });
        return;
      }
    }
    if (sp.state.gold < GUILD_CREATE_COST) {
      sp.send({
        type: 'toast',
        text: `Founding a Guild costs ${GUILD_CREATE_COST}g (you have ${sp.state.gold}g).`,
        tone: 'warning'
      });
      return;
    }

    const validEmblem: GuildEmblem = GUILD_EMBLEMS.some((e) => e.id === rawEmblem)
      ? rawEmblem!
      : 'shield';
    const validColor = GUILD_COLORS.some((c) => c.hex === rawColor) ? rawColor! : GUILD_COLORS[0].hex;

    sp.state.gold -= GUILD_CREATE_COST;
    const guildId = `gld_${generateId().slice(0, 8)}`;
    const guild: GuildState = {
      id: guildId,
      name,
      tag,
      emblem: validEmblem,
      color: validColor,
      motd: `Welcome to ${name}! Earn GP together via combat, quests, PQs & Rifts.`,
      level: 1,
      xp: 0,
      xpToNext: guildXpForNext(1),
      leaderId: sp.state.id,
      members: [
        {
          id: sp.state.id,
          name: sp.state.name,
          classId: sp.state.classId,
          subClass: sp.state.subClass ?? null,
          level: sp.state.level,
          rank: 'leader',
          contributionXp: 0,
          online: true,
          zoneId: sp.state.zoneId,
          joinedAt: nowMs
        }
      ],
      createdAt: nowMs
    };
    this.guilds.set(guildId, guild);
    this.markGuildDirty(guild.id);

    this.syncPlayerGuildInfo(sp.state, true);
    this.recomputeVitals(sp.state, nowMs);
    sp.dirtySave = true;

    sp.send({
      type: 'toast',
      text: `Founded Guild [${tag}] ${name}! (+5% Combat XP Perk active)`,
      tone: 'success'
    });
    this.broadcastChat({
      id: generateId(),
      channel: 'system',
      sender: 'Realm',
      text: `${sp.state.name} founded the Guild [${tag}] ${name}!`,
      timestamp: nowMs
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleGuildInvite(sp: ServerPlayer, targetName: string, nowMs: number): void {
    if (typeof targetName !== 'string' || !targetName.trim()) return;
    const guild = sp.state.guildId ? this.guilds.get(sp.state.guildId) : undefined;
    if (!guild) {
      sp.send({ type: 'toast', text: 'You are not in a Guild.', tone: 'warning' });
      return;
    }
    const actor = guild.members.find((m) => m.id === sp.state.id);
    if (!actor || (actor.rank !== 'leader' && actor.rank !== 'officer')) {
      sp.send({ type: 'toast', text: 'Only the Guild Leader or Officers can invite members.', tone: 'warning' });
      return;
    }
    if (guild.members.length >= MAX_GUILD_MEMBERS) {
      sp.send({ type: 'toast', text: `Guild roster is full (${MAX_GUILD_MEMBERS}/${MAX_GUILD_MEMBERS}).`, tone: 'warning' });
      return;
    }
    const target = this.findOnlinePlayerByName(targetName);
    if (!target) {
      sp.send({ type: 'toast', text: `Player "${targetName.trim()}" is not online.`, tone: 'warning' });
      return;
    }
    if (target.state.guildId && this.guilds.has(target.state.guildId)) {
      sp.send({ type: 'toast', text: `${target.state.name} is already in a Guild.`, tone: 'warning' });
      return;
    }
    if (this.isPlayerBlockedBy(target.state, sp.state.name)) {
      sp.send({ type: 'toast', text: `${target.state.name} is not accepting guild invitations from you.`, tone: 'warning' });
      return;
    }

    const existing = this.getPendingGuildInvites(target.state.id, nowMs);
    const filtered = existing.filter((i) => i.guildId !== guild.id);
    filtered.push({
      guildId: guild.id,
      guildName: guild.name,
      guildTag: guild.tag,
      guildColor: guild.color,
      inviterId: sp.state.id,
      inviterName: sp.state.name,
      sentAt: nowMs
    });
    this.pendingGuildInvites.set(target.state.id, filtered);

    sp.send({ type: 'toast', text: `Invited ${target.state.name} to [${guild.tag}] ${guild.name}.`, tone: 'success' });
    target.send({
      type: 'toast',
      text: `${sp.state.name} invited you to join Guild [${guild.tag}] ${guild.name}!`,
      tone: 'info'
    });
    this.sendZoneSnapshotToPlayer(target, nowMs);
  }

  private handleGuildRespondInvite(sp: ServerPlayer, guildId: string, accept: boolean, nowMs: number): void {
    const existing = this.getPendingGuildInvites(sp.state.id, nowMs);
    const invite = existing.find((i) => i.guildId === guildId);
    const remaining = existing.filter((i) => i.guildId !== guildId);
    if (remaining.length === 0) {
      this.pendingGuildInvites.delete(sp.state.id);
    } else {
      this.pendingGuildInvites.set(sp.state.id, remaining);
    }

    if (!invite) {
      sp.send({ type: 'toast', text: 'That guild invite has expired.', tone: 'warning' });
      this.sendZoneSnapshotToPlayer(sp, nowMs);
      return;
    }
    if (!accept) {
      sp.send({ type: 'toast', text: `Declined invite from [${invite.guildTag}] ${invite.guildName}.`, tone: 'info' });
      this.sendZoneSnapshotToPlayer(sp, nowMs);
      return;
    }
    if (sp.state.guildId && this.guilds.has(sp.state.guildId)) {
      sp.send({ type: 'toast', text: 'Leave your current Guild first.', tone: 'warning' });
      return;
    }
    const guild = this.guilds.get(guildId);
    if (!guild || guild.members.length >= MAX_GUILD_MEMBERS) {
      sp.send({ type: 'toast', text: 'That Guild is no longer accepting members.', tone: 'warning' });
      return;
    }

    guild.members.push({
      id: sp.state.id,
      name: sp.state.name,
      classId: sp.state.classId,
      subClass: sp.state.subClass ?? null,
      level: sp.state.level,
      rank: 'member',
      contributionXp: 0,
      online: true,
      zoneId: sp.state.zoneId,
      joinedAt: nowMs
    });
    this.markGuildDirty(guild.id);
    this.syncPlayerGuildInfo(sp.state, true);
    this.recomputeVitals(sp.state, nowMs);
    sp.dirtySave = true;

    this.broadcastGuildToast(guild, `${sp.state.name} joined [${guild.tag}] ${guild.name}!`, 'success');
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleGuildLeave(sp: ServerPlayer, nowMs: number): void {
    const guild = sp.state.guildId ? this.guilds.get(sp.state.guildId) : undefined;
    if (!guild) return;

    guild.members = guild.members.filter((m) => m.id !== sp.state.id);
    sp.state.guildId = null;
    sp.state.guildName = null;
    sp.state.guildTag = null;
    sp.state.guildColor = null;
    sp.state.guildLevel = 0;
    sp.state.guildHallUpgrades = [];
    this.recomputeVitals(sp.state, nowMs);
    sp.dirtySave = true;

    const hallId = `guild_hall_${guild.id}`;
    if (sp.state.zoneId === hallId) {
      const town = OVERWORLD_BLUEPRINTS.valenhold.map;
      this.teleportPlayer(sp, 'valenhold', town.spawnX, town.spawnY, nowMs);
    }

    if (guild.members.length === 0) {
      this.guilds.delete(guild.id);
      this.markGuildDirty(guild.id, true);
      if (this.zones.has(hallId)) {
        const town = OVERWORLD_BLUEPRINTS.valenhold.map;
        for (const occupant of this.players.values()) {
          if (occupant.state.zoneId === hallId) {
            this.teleportPlayer(occupant, 'valenhold', town.spawnX, town.spawnY, nowMs);
          }
        }
        this.zones.delete(hallId);
      }
      sp.send({ type: 'toast', text: `Disbanded Guild [${guild.tag}] ${guild.name}.`, tone: 'info' });
    } else {
      if (guild.leaderId === sp.state.id) {
        const nextLeader =
          guild.members.find((m) => m.rank === 'officer') ?? guild.members[0];
        guild.leaderId = nextLeader.id;
        nextLeader.rank = 'leader';
        this.broadcastGuildToast(guild, `${nextLeader.name} is now the Guild Leader of ${guild.name}.`, 'info');
      }
      this.markGuildDirty(guild.id);
      sp.send({ type: 'toast', text: `You left [${guild.tag}] ${guild.name}.`, tone: 'info' });
      this.broadcastGuildToast(guild, `${sp.state.name} left the Guild.`, 'info');
    }
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleGuildKick(sp: ServerPlayer, memberId: string, nowMs: number): void {
    const guild = sp.state.guildId ? this.guilds.get(sp.state.guildId) : undefined;
    if (!guild) return;
    const actor = guild.members.find((m) => m.id === sp.state.id);
    const targetEntry = guild.members.find((m) => m.id === memberId);
    if (!actor || !targetEntry || memberId === sp.state.id) return;

    const canKick =
      actor.rank === 'leader' || (actor.rank === 'officer' && targetEntry.rank === 'member');
    if (!canKick) {
      sp.send({ type: 'toast', text: 'Insufficient Guild rank to remove that member.', tone: 'warning' });
      return;
    }

    guild.members = guild.members.filter((m) => m.id !== memberId);
    this.markGuildDirty(guild.id);

    const onlineTarget = this.players.get(memberId);
    if (onlineTarget) {
      onlineTarget.state.guildId = null;
      onlineTarget.state.guildName = null;
      onlineTarget.state.guildTag = null;
      onlineTarget.state.guildColor = null;
      onlineTarget.state.guildLevel = 0;
      onlineTarget.state.guildHallUpgrades = [];
      this.recomputeVitals(onlineTarget.state, nowMs);
      onlineTarget.dirtySave = true;
      const hallId = `guild_hall_${guild.id}`;
      if (onlineTarget.state.zoneId === hallId) {
        const town = OVERWORLD_BLUEPRINTS.valenhold.map;
        this.teleportPlayer(onlineTarget, 'valenhold', town.spawnX, town.spawnY, nowMs);
      }
      onlineTarget.send({
        type: 'toast',
        text: `You were removed from [${guild.tag}] ${guild.name}.`,
        tone: 'warning'
      });
      this.sendZoneSnapshotToPlayer(onlineTarget, nowMs);
    }
    sp.send({ type: 'toast', text: `Removed ${targetEntry.name} from ${guild.name}.`, tone: 'info' });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleGuildSetRank(
    sp: ServerPlayer,
    memberId: string,
    rank: 'officer' | 'member',
    nowMs: number
  ): void {
    const guild = sp.state.guildId ? this.guilds.get(sp.state.guildId) : undefined;
    if (!guild || guild.leaderId !== sp.state.id) {
      sp.send({ type: 'toast', text: 'Only the Guild Leader can change member ranks.', tone: 'warning' });
      return;
    }
    const targetEntry = guild.members.find((m) => m.id === memberId);
    if (!targetEntry || targetEntry.id === sp.state.id) return;
    targetEntry.rank = rank === 'officer' ? 'officer' : 'member';
    this.markGuildDirty(guild.id);
    this.broadcastGuildToast(
      guild,
      `${targetEntry.name} is now a Guild ${targetEntry.rank === 'officer' ? 'Officer' : 'Member'}.`,
      'info'
    );
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleGuildSetMotd(sp: ServerPlayer, rawMotd: string, nowMs: number): void {
    const guild = sp.state.guildId ? this.guilds.get(sp.state.guildId) : undefined;
    if (!guild) return;
    const actor = guild.members.find((m) => m.id === sp.state.id);
    if (!actor || (actor.rank !== 'leader' && actor.rank !== 'officer')) {
      sp.send({ type: 'toast', text: 'Only Leaders and Officers can edit the Guild MOTD.', tone: 'warning' });
      return;
    }
    const cleanedMotd = (rawMotd ?? '').trim().slice(0, 140);
    guild.motd = cleanedMotd ? censorProfanity(cleanedMotd).text : `Welcome to ${guild.name}!`;
    this.markGuildDirty(guild.id);
    this.broadcastGuildToast(guild, `[${guild.tag}] MOTD updated: ${guild.motd}`, 'info');
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleGuildRally(sp: ServerPlayer, nowMs: number): void {
    const guild = sp.state.guildId ? this.guilds.get(sp.state.guildId) : undefined;
    if (!guild) {
      sp.send({ type: 'toast', text: 'Join or found a Guild to sound the Rally Banner!', tone: 'warning' });
      return;
    }
    if (guild.lastRallyAt && nowMs - guild.lastRallyAt < GUILD_RALLY_COOLDOWN_MS) {
      const waitSec = Math.ceil((GUILD_RALLY_COOLDOWN_MS - (nowMs - guild.lastRallyAt)) / 1000);
      sp.send({ type: 'toast', text: `Guild Rally Banner recharges in ${waitSec}s.`, tone: 'warning' });
      return;
    }
    guild.lastRallyAt = nowMs;
    this.markGuildDirty(guild.id);

    const powerBonus = 10 + guild.level * 2;
    const rallySpec: SpellBuffSpec = {
      id: 'guild_rally_banner',
      name: `[${guild.tag}] Guild Rally`,
      iconKey: 'guild_banner',
      description: `Guild Rally Banner: +${powerBonus} ATK & MAG, +10% Move Speed, +6% Crit.`,
      attackBonus: powerBonus,
      magicBonus: powerBonus,
      moveSpeedBonus: 0.1,
      critBonus: 6
    };

    let ralliedCount = 0;
    for (const m of guild.members) {
      const ally = this.players.get(m.id);
      if (!ally || ally.state.zoneId !== sp.state.zoneId) continue;
      this.applySpellBuffToPlayer(ally, rallySpec, 60_000, `Guild Rally • ${sp.state.name}`, nowMs);
      this.recomputeVitals(ally.state, nowMs);
      ralliedCount += 1;
      this.emitEffect(ally.state.zoneId, {
        kind: 'aoe',
        fromX: ally.state.x,
        fromY: ally.state.y,
        toX: ally.state.x,
        toY: ally.state.y,
        radius: 1.5,
        text: `[${guild.tag}] RALLY!`,
        color: guild.color,
        timestamp: nowMs
      });
    }
    this.broadcastGuildToast(
      guild,
      `${sp.state.name} raised the [${guild.tag}] Guild Rally Banner! (${ralliedCount} member${ralliedCount === 1 ? '' : 's'} buffed for 60s)`,
      'success'
    );
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private recordGuildMilestone(
    sp: ServerPlayer,
    stat: 'monstersSlain' | 'resourcesGathered' | 'questsCompleted',
    delta: number,
    nowMs: number
  ): void {
    if (!sp.state.guildId || delta <= 0) return;
    const guild = this.guilds.get(sp.state.guildId);
    if (!guild) return;
    if (!guild.milestones) {
      guild.milestones = { monstersSlain: 0, resourcesGathered: 0, questsCompleted: 0, claimedIds: [] };
    }
    guild.milestones[stat] += delta;
    guild.weeklyBounties = ensureGuildWeeklyBounties(guild.weeklyBounties, nowMs);
    for (const b of guild.weeklyBounties.bounties) {
      if (b.metric !== stat || b.claimed) continue;
      const wasDone = b.progress >= b.target;
      b.progress = Math.min(b.target, b.progress + delta);
      if (!wasDone && b.progress >= b.target) {
        this.broadcastGuildToast(
          guild,
          `Weekly Guild Bounty complete: ${b.title}! Claim +${b.rewardGuildXp} Guild XP & +${b.rewardTreasuryGold}g Treasury in the Guild Hall.`,
          'success'
        );
      }
    }
    this.markGuildDirty(guild.id);

    for (const def of GUILD_MILESTONE_DEFS) {
      if (def.stat !== stat) continue;
      if (guild.milestones.claimedIds.includes(def.id)) continue;
      if (guild.milestones[stat] >= def.goal) {
        guild.milestones.claimedIds.push(def.id);
        this.broadcastGuildToast(
          guild,
          `${def.icon} Guild Milestone Achieved: ${def.label} (+${def.guildXpReward} Guild XP)!`,
          'success'
        );
        this.awardGuildContribution(sp, def.guildXpReward, nowMs);
      }
    }
  }

  private handleGuildActivateBanner(sp: ServerPlayer, nowMs: number): void {
    const guild = sp.state.guildId ? this.guilds.get(sp.state.guildId) : undefined;
    if (!guild) {
      sp.send({ type: 'toast', text: 'Join a Guild first.', tone: 'warning' });
      return;
    }
    if (!computeGuildBonuses(guild.level).unlocksBanner) {
      sp.send({ type: 'toast', text: 'Requires Guild Level 10 (Sovereign Banner perk)!', tone: 'warning' });
      return;
    }
    const actor = guild.members.find((m) => m.id === sp.state.id);
    if (!actor || (actor.rank !== 'leader' && actor.rank !== 'officer')) {
      sp.send({ type: 'toast', text: 'Only Guild Leaders & Officers can raise the Sovereign Banner.', tone: 'warning' });
      return;
    }
    if (guild.bannerBuffReadyAt && nowMs < guild.bannerBuffReadyAt) {
      const waitMin = Math.ceil((guild.bannerBuffReadyAt - nowMs) / 60_000);
      sp.send({ type: 'toast', text: `Sovereign Banner recharges in ~${waitMin}m.`, tone: 'warning' });
      return;
    }
    guild.bannerBuffReadyAt = nowMs + GUILD_BANNER_COOLDOWN_MS;
    this.markGuildDirty(guild.id);

    for (const m of guild.members) {
      const online = this.players.get(m.id);
      if (!online) continue;
      online.state.buffs = online.state.buffs.filter((b) => b.id !== 'guild_sovereign_banner');
      online.state.buffs.push({
        id: 'guild_sovereign_banner',
        name: `[${guild.tag}] Sovereign Banner`,
        kind: 'buff',
        iconKey: 'guild_banner',
        description: `Guild Sovereign Banner: +${Math.round(GUILD_BANNER_XP_BONUS * 100)}% All XP & +${Math.round(GUILD_BANNER_GOLD_BONUS * 100)}% Gold for 10 min.`,
        xpBonusPct: GUILD_BANNER_XP_BONUS,
        expiresAt: nowMs + GUILD_BANNER_DURATION_MS
      });
      this.recomputeVitals(online.state, nowMs);
      online.dirtySave = true;
    }
    this.broadcastGuildToast(
      guild,
      `${sp.state.name} raised the [${guild.tag}] Sovereign Banner! +10% All XP & +10% Gold for 10m!`,
      'success'
    );
  }

  private handleGuildBankDeposit(
    sp: ServerPlayer,
    itemId: string,
    rawQuantity: number | undefined,
    nowMs: number
  ): void {
    const guild = sp.state.guildId ? this.guilds.get(sp.state.guildId) : undefined;
    if (!guild) {
      sp.send({ type: 'toast', text: 'Join a Guild to use the Guild Vault.', tone: 'warning' });
      return;
    }
    if (this.isQuestInventoryItemId(sp.state, itemId)) {
      sp.send({
        type: 'toast',
        text: 'Quest items are kept in your Quest Items inventory and cannot be banked.',
        tone: 'warning'
      });
      return;
    }
    const idx = sp.state.inventory.findIndex((it) => it.id === itemId);
    if (idx < 0) {
      sp.send({ type: 'toast', text: 'Item not found in your Bag.', tone: 'warning' });
      return;
    }
    const source = sp.state.inventory[idx];
    if (source.kind === 'quest') {
      sp.send({
        type: 'toast',
        text: `${source.name} is a quest item and cannot be banked.`,
        tone: 'warning'
      });
      return;
    }
    if (source.locked) {
      sp.send({ type: 'toast', text: `${source.name} is locked! Unlock it before depositing.`, tone: 'warning' });
      return;
    }
    const tpl = ITEM_TEMPLATES[source.templateId];
    const qty =
      tpl?.stackable && typeof rawQuantity === 'number' && Number.isFinite(rawQuantity)
        ? Math.max(1, Math.min(source.quantity, Math.floor(rawQuantity)))
        : source.quantity;

    guild.bank = Array.isArray(guild.bank) ? guild.bank : [];
    const existingStack = tpl?.stackable
      ? guild.bank.find((it) => it.templateId === source.templateId)
      : undefined;
    if (!existingStack && guild.bank.length >= MAX_GUILD_BANK_SIZE) {
      sp.send({ type: 'toast', text: `Guild Vault is full (${MAX_GUILD_BANK_SIZE}/${MAX_GUILD_BANK_SIZE}).`, tone: 'warning' });
      return;
    }

    if (qty < source.quantity) {
      source.quantity -= qty;
    } else {
      sp.state.inventory.splice(idx, 1);
    }

    if (existingStack) {
      existingStack.quantity += qty;
    } else {
      guild.bank.push({
        ...structuredClone(source),
        id: generateId(),
        quantity: qty,
        locked: false
      });
    }

    this.persistPlayerEager(sp);
    this.persistGuildsEager(guild.id);
    sp.send({
      type: 'toast',
      text: `Deposited ${qty > 1 ? `${qty}x ` : ''}${source.name} into the [${guild.tag}] Guild Vault.`,
      tone: 'success'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleGuildBankWithdraw(
    sp: ServerPlayer,
    itemId: string,
    rawQuantity: number | undefined,
    nowMs: number
  ): void {
    const guild = sp.state.guildId ? this.guilds.get(sp.state.guildId) : undefined;
    if (!guild) {
      sp.send({ type: 'toast', text: 'Join a Guild to use the Guild Vault.', tone: 'warning' });
      return;
    }
    const member = guild.members.find((m) => m.id === sp.state.id);
    if (!member || (member.rank !== 'leader' && member.rank !== 'officer')) {
      sp.send({ type: 'toast', text: 'Only Guild Leaders & Officers can withdraw items from the Guild Vault.', tone: 'warning' });
      return;
    }
    guild.bank = Array.isArray(guild.bank) ? guild.bank : [];
    const idx = guild.bank.findIndex((it) => it.id === itemId);
    if (idx < 0) {
      sp.send({ type: 'toast', text: 'Item not found in the Guild Vault.', tone: 'warning' });
      return;
    }
    const source = guild.bank[idx];
    const tpl = ITEM_TEMPLATES[source.templateId];
    const qty =
      tpl?.stackable && typeof rawQuantity === 'number' && Number.isFinite(rawQuantity)
        ? Math.max(1, Math.min(source.quantity, Math.floor(rawQuantity)))
        : source.quantity;

    const withdrawn: ItemInstance = {
      ...structuredClone(source),
      id: generateId(),
      quantity: qty
    };
    if (!canFitItemInInventory(sp.state, withdrawn)) {
      sp.send({ type: 'toast', text: 'Your Bag is full!', tone: 'warning' });
      return;
    }

    if (qty < source.quantity) {
      source.quantity -= qty;
    } else {
      guild.bank.splice(idx, 1);
    }
    this.addItemToInventory(sp.state, withdrawn, false);

    this.persistPlayerEager(sp);
    this.persistGuildsEager(guild.id);
    sp.send({
      type: 'toast',
      text: `Withdrew ${qty > 1 ? `${qty}x ` : ''}${withdrawn.name} from the [${guild.tag}] Guild Vault.`,
      tone: 'success'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleGuildGoldDeposit(sp: ServerPlayer, rawAmount: number, nowMs: number): void {
    const guild = sp.state.guildId ? this.guilds.get(sp.state.guildId) : undefined;
    if (!guild) {
      sp.send({ type: 'toast', text: 'Join a Guild first.', tone: 'warning' });
      return;
    }
    const amount = Math.floor(Number(rawAmount));
    if (!Number.isFinite(amount) || amount <= 0) {
      sp.send({ type: 'toast', text: 'Enter a valid gold amount to deposit.', tone: 'warning' });
      return;
    }
    if (sp.state.gold < amount) {
      sp.send({ type: 'toast', text: `Not enough gold (you have ${sp.state.gold}g).`, tone: 'warning' });
      return;
    }
    sp.state.gold -= amount;
    guild.treasuryGold = (guild.treasuryGold ?? 0) + amount;
    this.persistPlayerEager(sp);
    this.persistGuildsEager(guild.id);
    this.broadcastGuildToast(guild, `${sp.state.name} deposited ${amount.toLocaleString()}g into the [${guild.tag}] Treasury!`, 'success');
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleGuildGoldWithdraw(sp: ServerPlayer, rawAmount: number, nowMs: number): void {
    const guild = sp.state.guildId ? this.guilds.get(sp.state.guildId) : undefined;
    if (!guild) {
      sp.send({ type: 'toast', text: 'Join a Guild first.', tone: 'warning' });
      return;
    }
    const member = guild.members.find((m) => m.id === sp.state.id);
    if (!member || (member.rank !== 'leader' && member.rank !== 'officer')) {
      sp.send({ type: 'toast', text: 'Only Guild Leaders & Officers can withdraw from the Guild Treasury.', tone: 'warning' });
      return;
    }
    const amount = Math.floor(Number(rawAmount));
    const treasury = guild.treasuryGold ?? 0;
    if (!Number.isFinite(amount) || amount <= 0 || amount > treasury) {
      sp.send({ type: 'toast', text: `Treasury only holds ${treasury.toLocaleString()}g.`, tone: 'warning' });
      return;
    }
    guild.treasuryGold = treasury - amount;
    sp.state.gold += amount;
    this.persistPlayerEager(sp);
    this.persistGuildsEager(guild.id);
    sp.send({ type: 'toast', text: `Withdrew ${amount.toLocaleString()}g from the [${guild.tag}] Treasury.`, tone: 'success' });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleGuildEnterHall(sp: ServerPlayer, nowMs: number): void {
    const guild = sp.state.guildId ? this.guilds.get(sp.state.guildId) : undefined;
    if (!guild) {
      sp.send({ type: 'toast', text: 'Join or found a Guild to enter your Private Guild Hall.', tone: 'warning' });
      return;
    }
    if (isTutorialZoneId(sp.state.zoneId)) {
      sp.send({ type: 'toast', text: 'Finish or skip Starfall Isle before entering your Guild Hall.', tone: 'info' });
      return;
    }
    const curZone = this.getZoneForPlayer(sp);
    if (curZone.pq || curZone.rift || curZone.trial) {
      sp.send({ type: 'toast', text: 'Leave your active dungeon or Trial Arena before entering the Guild Hall.', tone: 'warning' });
      return;
    }
    const hallId = `guild_hall_${guild.id}`;
    let hallZone = this.zones.get(hallId);
    if (!hallZone) {
      const bp = buildGuildHallMap(hallId, guild.name, guild.hallUpgrades ?? []);
      hallZone = {
        id: hallId,
        map: structuredClone(bp.map),
        monsters: new Map(),
        projectiles: new Map(),
        loot: new Map(),
        obelisks: [],
        shrines: [],
        pqBonusChests: [],
        groundAuras: [],
        resourceNodes: structuredClone(bp.map.resourceNodes ?? []),
        pq: null,
        rift: null,
        trial: null
      };
      this.initZoneFishingSpots(hallZone, false);
      for (const spawn of bp.spawns) {
        this.spawnMonsterInZone(hallZone, spawn.templateId, spawn.x, spawn.y);
      }
      this.zones.set(hallId, hallZone);
    }
    this.teleportPlayer(sp, hallId, hallZone.map.spawnX, hallZone.map.spawnY, nowMs);
    sp.send({ type: 'toast', text: `Entered the [${guild.tag}] ${guild.name} Guild Hall!`, tone: 'success' });
  }

  private handleGuildHallUpgrade(sp: ServerPlayer, upgradeId: GuildHallUpgradeId, nowMs: number): void {
    const guild = sp.state.guildId ? this.guilds.get(sp.state.guildId) : undefined;
    if (!guild) {
      sp.send({ type: 'toast', text: 'Join or found a Guild first.', tone: 'warning' });
      return;
    }
    const me = guild.members.find((m) => m.id === sp.state.id);
    if (!me || (me.rank !== 'leader' && me.rank !== 'officer')) {
      sp.send({ type: 'toast', text: 'Only the Guild Leader or Officers can purchase Guild Hall Upgrades.', tone: 'warning' });
      return;
    }
    const def = GUILD_HALL_UPGRADE_MAP[upgradeId];
    if (!def) return;
    if (!guild.hallUpgrades) guild.hallUpgrades = [];
    if (guild.hallUpgrades.includes(upgradeId)) {
      sp.send({ type: 'toast', text: `${def.name} is already built in your Guild Hall!`, tone: 'info' });
      return;
    }
    if (guild.level < def.minGuildLevel) {
      sp.send({
        type: 'toast',
        text: `Requires Guild Level ${def.minGuildLevel} (your guild is Lv.${guild.level}).`,
        tone: 'warning'
      });
      return;
    }
    const treasury = guild.treasuryGold ?? 0;
    if (treasury < def.costTreasuryGold) {
      sp.send({
        type: 'toast',
        text: `Need ${def.costTreasuryGold.toLocaleString()}g in Guild Treasury (have ${treasury.toLocaleString()}g).`,
        tone: 'warning'
      });
      return;
    }
    guild.treasuryGold = treasury - def.costTreasuryGold;
    guild.hallUpgrades.push(upgradeId);
    this.persistGuildsEager(guild.id);

    // Hot-refresh live Guild Hall stations & NPCs if the hall instance is currently active
    const hallId = `guild_hall_${guild.id}`;
    const hallZone = this.zones.get(hallId);
    if (hallZone) {
      const rebuilt = buildGuildHallMap(hallId, guild.name, guild.hallUpgrades);
      hallZone.map.npcs = structuredClone(rebuilt.map.npcs);
      hallZone.map.resourceNodes = structuredClone(rebuilt.map.resourceNodes ?? []);
      hallZone.resourceNodes = structuredClone(rebuilt.map.resourceNodes ?? []);
      for (const zp of this.players.values()) {
        if (zp.state.zoneId === hallId) {
          zp.send({
            type: 'zone_change',
            map: hallZone.map,
            player: zp.state,
            zoneEpoch: zp.zoneEpoch
          });
          this.sendZoneSnapshotToPlayer(zp, nowMs);
        }
      }
    }

    for (const memberSp of this.players.values()) {
      if (memberSp.state.guildId === guild.id) {
        memberSp.state.guildHallUpgrades = [...guild.hallUpgrades];
        this.recomputeVitals(memberSp.state, nowMs);
        memberSp.send({
          type: 'toast',
          text: `🏰 [${guild.tag}] built ${def.name} in the Guild Hall! (${def.summary})`,
          tone: 'success'
        });
      }
    }
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleGuildLeaveHall(sp: ServerPlayer, nowMs: number): void {
    if (!sp.state.zoneId.startsWith('guild_hall_')) return;
    const town = OVERWORLD_BLUEPRINTS.valenhold.map;
    this.teleportPlayer(sp, 'valenhold', town.spawnX, town.spawnY, nowMs);
    sp.send({ type: 'toast', text: 'Returned to Valenhold Haven.', tone: 'info' });
  }

  private handleGuildHallBrazier(sp: ServerPlayer, nowMs: number): void {
    const guild = sp.state.guildId ? this.guilds.get(sp.state.guildId) : undefined;
    if (!guild) {
      sp.send({ type: 'toast', text: 'Join a Guild first.', tone: 'warning' });
      return;
    }
    const hallId = `guild_hall_${guild.id}`;
    if (sp.state.zoneId !== hallId) {
      sp.send({ type: 'toast', text: 'Enter your Private Guild Hall to light the Hearth Brazier!', tone: 'warning' });
      return;
    }
    if (guild.lastBrazierAt && nowMs < guild.lastBrazierAt + GUILD_HALL_BRAZIER_COOLDOWN_MS) {
      const waitMin = Math.ceil((guild.lastBrazierAt + GUILD_HALL_BRAZIER_COOLDOWN_MS - nowMs) / 60_000);
      sp.send({ type: 'toast', text: `Hearth Brazier can be lit again in ~${waitMin}m.`, tone: 'warning' });
      return;
    }
    guild.lastBrazierAt = nowMs;
    this.markGuildDirty(guild.id);

    let buffedCount = 0;
    for (const memberSp of this.players.values()) {
      if (memberSp.state.zoneId !== hallId || memberSp.state.guildId !== guild.id) continue;
      memberSp.state.buffs = memberSp.state.buffs.filter((b) => b.id !== 'guild_hearth_brazier');
      memberSp.state.buffs.push({
        id: 'guild_hearth_brazier',
        name: `[${guild.tag}] Hearth Brazier`,
        kind: 'buff',
        iconKey: 'guild_banner',
        description: 'Guild Hall Hearth Blessing: +8% All XP and +10 Attack, Magic & Defense for 10 min.',
        attackBonus: 10,
        magicBonus: 10,
        defenseBonus: 10,
        xpBonusPct: 0.08,
        expiresAt: nowMs + GUILD_HALL_BRAZIER_DURATION_MS
      });
      this.recomputeVitals(memberSp.state, nowMs);
      memberSp.dirtySave = true;
      buffedCount += 1;
    }

    this.emitEffect(hallId, {
      kind: 'aoe',
      fromX: 9.5,
      fromY: 5,
      toX: 9.5,
      toY: 5,
      radius: 4.5,
      text: 'HEARTH BRAZIER LIT!',
      color: '#fb923c',
      timestamp: nowMs
    });
    this.broadcastGuildToast(
      guild,
      `${sp.state.name} lit the [${guild.tag}] Guild Hall Brazier! (${buffedCount} hero${buffedCount === 1 ? '' : 'es'} blessed with +8% XP & +10 All Stats for 10m)`,
      'success'
    );
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleGuildClaimWeeklyBounty(sp: ServerPlayer, bountyId: string, nowMs: number): void {
    const guild = sp.state.guildId ? this.guilds.get(sp.state.guildId) : undefined;
    if (!guild) {
      sp.send({ type: 'toast', text: 'Join a Guild first.', tone: 'warning' });
      return;
    }
    guild.weeklyBounties = ensureGuildWeeklyBounties(guild.weeklyBounties, nowMs);
    const bounty = guild.weeklyBounties.bounties.find((b) => b.id === bountyId);
    if (!bounty) {
      sp.send({ type: 'toast', text: 'Weekly Guild Bounty not found.', tone: 'warning' });
      return;
    }
    if (bounty.claimed) {
      sp.send({ type: 'toast', text: 'That Weekly Guild Bounty was already claimed this week.', tone: 'info' });
      return;
    }
    if (bounty.progress < bounty.target) {
      sp.send({
        type: 'toast',
        text: `${bounty.title} progress: ${bounty.progress}/${bounty.target}.`,
        tone: 'warning'
      });
      return;
    }
    bounty.claimed = true;
    guild.treasuryGold = (guild.treasuryGold ?? 0) + bounty.rewardTreasuryGold;
    this.markGuildDirty(guild.id);
    this.awardGuildContribution(sp, bounty.rewardGuildXp, nowMs);
    this.broadcastGuildToast(
      guild,
      `${sp.state.name} claimed Weekly Bounty "${bounty.title}" (+${bounty.rewardGuildXp} Guild XP & +${bounty.rewardTreasuryGold}g Treasury)!`,
      'success'
    );
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleSetCosmetics(
    sp: ServerPlayer,
    patch: { hairStyle?: HairStyleId; hairColor?: string; cloakTint?: string | null; titleId?: string | null }
  ): void {
    sp.state.cosmetics = sanitizeCosmeticsUpdate(sp.state, patch);
    sp.dirtySave = true;
    const titleDef = getEquippedTitleDef(sp.state);
    sp.send({
      type: 'toast',
      text: titleDef ? `Style updated! Active Title: "${titleDef.label}".` : 'Character appearance updated!',
      tone: 'success'
    });
  }

  private handleSetLootSettings(
    sp: ServerPlayer,
    patch: { autoGoldPickup?: boolean; minLootRarity?: Rarity }
  ): void {
    const cur = sp.state.lootSettings ?? { autoGoldPickup: true, minLootRarity: 'common' as Rarity };
    const nextAutoGold = typeof patch.autoGoldPickup === 'boolean' ? patch.autoGoldPickup : cur.autoGoldPickup ?? true;
    const validRarities: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'mythic'];
    const nextRarity =
      patch.minLootRarity && validRarities.includes(patch.minLootRarity)
        ? patch.minLootRarity
        : cur.minLootRarity ?? 'common';
    sp.state.lootSettings = { autoGoldPickup: nextAutoGold, minLootRarity: nextRarity };
    sp.dirtySave = true;
    sp.send({
      type: 'toast',
      text: `Loot settings saved (Auto-Gold: ${nextAutoGold ? 'ON' : 'OFF'}, Filter: ${nextRarity === 'common' ? 'All' : `${nextRarity.toUpperCase()}+`}).`,
      tone: 'info'
    });
  }

  private tickAutoGoldPickup(sp: ServerPlayer, zone: ZoneRuntime, nowMs: number): void {
    if (sp.state.lootSettings?.autoGoldPickup === false) return;
    if (zone.loot.size === 0) return;
    for (const loot of Array.from(zone.loot.values())) {
      if (!loot.gold || loot.gold <= 0 || loot.item) continue;
      if (Math.hypot(loot.x - sp.state.x, loot.y - sp.state.y) > AUTO_GOLD_PICKUP_RADIUS) continue;
      sp.state.gold += loot.gold;
      zone.loot.delete(loot.id);
      sp.dirtySave = true;
      this.emitEffect(zone.id, {
        kind: 'gold_pickup',
        fromX: loot.x,
        fromY: loot.y,
        toX: sp.state.x,
        toY: sp.state.y,
        value: loot.gold,
        targetPlayerId: sp.state.id,
        text: `+${loot.gold}g`,
        color: '#f5cc62',
        timestamp: nowMs
      });
    }
  }

  // ==================== FRIENDLY 1V1 PVP DUELS (VALENHOLD SPARRING) ====================

  private handleDuelRequest(
    sp: ServerPlayer,
    targetPlayerId: string | undefined,
    targetName: string | undefined,
    rawRules: DuelRules | undefined,
    nowMs: number
  ): void {
    if (sp.state.zoneId !== 'valenhold') {
      sp.send({ type: 'toast', text: 'Friendly 1v1 Duels can only be started in Valenhold Haven!', tone: 'warning' });
      return;
    }
    if (this.activeDuels.has(sp.state.id)) {
      sp.send({ type: 'toast', text: 'You are already in a duel!', tone: 'warning' });
      return;
    }
    const target =
      (targetPlayerId ? this.players.get(targetPlayerId) : undefined) ??
      (targetName ? this.findOnlinePlayerByName(targetName) : undefined);
    if (!target || target.state.id === sp.state.id) {
      sp.send({ type: 'toast', text: 'Target hero is not available for a duel.', tone: 'warning' });
      return;
    }
    if (this.isPlayerBlockedBy(target.state, sp.state.name)) {
      sp.send({ type: 'toast', text: `${target.state.name} is not accepting duel challenges from you.`, tone: 'warning' });
      return;
    }
    if (target.state.zoneId !== 'valenhold') {
      sp.send({ type: 'toast', text: `${target.state.name} must be in Valenhold Haven to duel.`, tone: 'warning' });
      return;
    }
    if (this.activeDuels.has(target.state.id)) {
      sp.send({ type: 'toast', text: `${target.state.name} is already dueling someone else.`, tone: 'warning' });
      return;
    }
    const wagerGold =
      rawRules?.wagerGold && Number.isFinite(Number(rawRules.wagerGold))
        ? Math.max(0, Math.min(500_000, Math.floor(Number(rawRules.wagerGold))))
        : 0;
    if (wagerGold > 0 && sp.state.gold < wagerGold) {
      sp.send({
        type: 'toast',
        text: `Need ${wagerGold.toLocaleString()}g to propose that duel wager (you have ${sp.state.gold.toLocaleString()}g).`,
        tone: 'warning'
      });
      return;
    }
    const rules: DuelRules | undefined =
      rawRules?.noPotions || rawRules?.equalized || wagerGold > 0
        ? {
            noPotions: Boolean(rawRules?.noPotions),
            equalized: Boolean(rawRules?.equalized),
            wagerGold
          }
        : undefined;

    this.pendingDuelInvites.set(target.state.id, {
      requesterId: sp.state.id,
      targetId: target.state.id,
      expiresAt: nowMs + 30_000,
      rules
    });
    target.send({
      type: 'duel_invite',
      requesterId: sp.state.id,
      requesterName: sp.state.name,
      requesterLevel: sp.state.level,
      requesterClassId: sp.state.classId,
      rules
    });
    const ruleBits: string[] = [];
    if (rules?.noPotions) ruleBits.push('No Potions');
    if (rules?.equalized) ruleBits.push('Equalized');
    if (rules?.wagerGold) ruleBits.push(`${rules.wagerGold.toLocaleString()}g Wager`);
    sp.send({
      type: 'toast',
      text: `Duel challenge sent to ${target.state.name}${ruleBits.length > 0 ? ` (${ruleBits.join(', ')})` : ''}!`,
      tone: 'info'
    });
  }

  private handleDuelRespond(sp: ServerPlayer, requesterId: string, accept: boolean, nowMs: number): void {
    const invite = this.pendingDuelInvites.get(sp.state.id);
    if (!invite || invite.requesterId !== requesterId || nowMs > invite.expiresAt) {
      this.pendingDuelInvites.delete(sp.state.id);
      sp.send({ type: 'toast', text: 'Duel challenge expired.', tone: 'info' });
      return;
    }
    this.pendingDuelInvites.delete(sp.state.id);
    const requester = this.players.get(requesterId);
    if (!requester) return;

    if (!accept) {
      requester.send({ type: 'toast', text: `${sp.state.name} declined your duel challenge.`, tone: 'info' });
      sp.send({ type: 'toast', text: `Declined duel challenge from ${requester.state.name}.`, tone: 'info' });
      return;
    }

    if (
      sp.state.zoneId !== 'valenhold' ||
      requester.state.zoneId !== 'valenhold' ||
      this.activeDuels.has(sp.state.id) ||
      this.activeDuels.has(requester.state.id)
    ) {
      sp.send({ type: 'toast', text: 'Both heroes must be free in Valenhold Haven to start a duel.', tone: 'warning' });
      return;
    }

    const rules = invite.rules;
    const wagerGold = Math.max(0, Math.floor(rules?.wagerGold ?? 0));
    if (wagerGold > 0) {
      if (sp.state.gold < wagerGold) {
        sp.send({ type: 'toast', text: `You need ${wagerGold.toLocaleString()}g to accept this wager duel.`, tone: 'warning' });
        requester.send({ type: 'toast', text: `${sp.state.name} didn't have enough gold for the ${wagerGold.toLocaleString()}g wager.`, tone: 'info' });
        return;
      }
      if (requester.state.gold < wagerGold) {
        sp.send({ type: 'toast', text: `${requester.state.name} no longer has ${wagerGold.toLocaleString()}g for the wager.`, tone: 'warning' });
        requester.send({ type: 'toast', text: `You no longer have ${wagerGold.toLocaleString()}g for the duel wager.`, tone: 'warning' });
        return;
      }
      sp.state.gold -= wagerGold;
      requester.state.gold -= wagerGold;
      this.persistPlayerEager(sp);
      this.persistPlayerEager(requester);
    }

    requester.state.hp = requester.state.maxHp;
    requester.state.mp = requester.state.maxMp;
    requester.state.activeMountId = null;
    sp.state.hp = sp.state.maxHp;
    sp.state.mp = sp.state.maxMp;
    sp.state.activeMountId = null;

    const duel: ServerDuelSession = {
      id: generateId(),
      p1Id: requester.state.id,
      p2Id: sp.state.id,
      startsAt: nowMs + 3000,
      lastCountdownSec: 3,
      rules,
      escrowedWagerGold: wagerGold * 2
    };
    this.activeDuels.set(duel.p1Id, duel);
    this.activeDuels.set(duel.p2Id, duel);
    requester.state.activeDuelOpponentId = sp.state.id;
    sp.state.activeDuelOpponentId = requester.state.id;

    requester.send({
      type: 'duel_state',
      active: true,
      opponentId: sp.state.id,
      opponentName: sp.state.name,
      phase: 'countdown',
      countdownSec: 3,
      rules
    });
    sp.send({
      type: 'duel_state',
      active: true,
      opponentId: requester.state.id,
      opponentName: requester.state.name,
      phase: 'countdown',
      countdownSec: 3,
      rules
    });
    this.emitEffect('valenhold', {
      kind: 'aoe',
      fromX: requester.state.x,
      fromY: requester.state.y,
      toX: sp.state.x,
      toY: sp.state.y,
      radius: 1.4,
      text: 'DUEL: 3...',
      color: '#facc15',
      timestamp: nowMs
    });
  }

  private handleDuelForfeit(sp: ServerPlayer, nowMs: number): void {
    this.forfeitDuelIfActive(sp, 'forfeited', nowMs);
  }

  private forfeitDuelIfActive(loser: ServerPlayer, reason: string, nowMs: number): void {
    const duel = this.activeDuels.get(loser.state.id);
    if (!duel) return;
    const winnerId = duel.p1Id === loser.state.id ? duel.p2Id : duel.p1Id;
    const winner = this.players.get(winnerId);
    this.finishDuel(duel, winner ?? null, loser, `${loser.state.name} ${reason}`, nowMs);
  }

  private tickDuels(nowMs: number): void {
    for (const [targetId, inv] of Array.from(this.pendingDuelInvites.entries())) {
      if (nowMs > inv.expiresAt) this.pendingDuelInvites.delete(targetId);
    }
    const visited = new Set<string>();
    for (const duel of Array.from(this.activeDuels.values())) {
      if (visited.has(duel.id)) continue;
      visited.add(duel.id);
      const p1 = this.players.get(duel.p1Id);
      const p2 = this.players.get(duel.p2Id);
      if (!p1 || !p2 || p1.state.zoneId !== 'valenhold' || p2.state.zoneId !== 'valenhold') {
        const surviving = p1 && p1.state.zoneId === 'valenhold' ? p1 : p2 && p2.state.zoneId === 'valenhold' ? p2 : null;
        const departed = surviving === p1 ? p2 ?? null : surviving === p2 ? p1 ?? null : null;
        this.finishDuel(duel, surviving, departed, 'Opponent left Valenhold', nowMs);
        continue;
      }
      if (nowMs < duel.startsAt) {
        const sec = Math.max(1, Math.ceil((duel.startsAt - nowMs) / 1000));
        if (sec !== duel.lastCountdownSec) {
          duel.lastCountdownSec = sec;
          p1.send({ type: 'duel_state', active: true, opponentId: p2.state.id, opponentName: p2.state.name, phase: 'countdown', countdownSec: sec, rules: duel.rules });
          p2.send({ type: 'duel_state', active: true, opponentId: p1.state.id, opponentName: p1.state.name, phase: 'countdown', countdownSec: sec, rules: duel.rules });
        }
      } else if (duel.lastCountdownSec > 0) {
        duel.lastCountdownSec = 0;
        p1.send({ type: 'duel_state', active: true, opponentId: p2.state.id, opponentName: p2.state.name, phase: 'fighting', countdownSec: 0, rules: duel.rules });
        p2.send({ type: 'duel_state', active: true, opponentId: p1.state.id, opponentName: p1.state.name, phase: 'fighting', countdownSec: 0, rules: duel.rules });
        this.emitEffect('valenhold', {
          kind: 'levelup',
          fromX: p1.state.x,
          fromY: p1.state.y,
          toX: p2.state.x,
          toY: p2.state.y,
          text: 'FIGHT!',
          color: '#fb923c',
          timestamp: nowMs
        });
      }
    }
  }

  private getActiveFightingDuelOpponent(attacker: ServerPlayer, nowMs: number): ServerPlayer | null {
    const duel = this.activeDuels.get(attacker.state.id);
    if (!duel || nowMs < duel.startsAt) return null;
    const oppId = duel.p1Id === attacker.state.id ? duel.p2Id : duel.p1Id;
    const opp = this.players.get(oppId);
    if (!opp || opp.state.zoneId !== attacker.state.zoneId || attacker.state.zoneId !== 'valenhold') return null;
    return opp;
  }

  private tryApplyDuelMeleeHit(
    attacker: ServerPlayer,
    zone: ZoneRuntime,
    tx: number,
    ty: number,
    attackRange: number,
    nowMs: number
  ): boolean {
    const defender = this.getActiveFightingDuelOpponent(attacker, nowMs);
    if (!defender) return false;
    const dx = defender.state.x - attacker.state.x;
    const dy = defender.state.y - attacker.state.y;
    const dist = Math.hypot(dx, dy);
    if (dist > attackRange + 0.55) return false;
    const dot = dist <= 0.001 ? 1 : (dx / dist) * tx + (dy / dist) * ty;
    if (dist > 0.9 && dot < 0.25) return false;
    this.applyDuelDamage(attacker, defender, zone, 1, 0, nowMs);
    return true;
  }

  private tryApplyDuelProjectileHit(
    attacker: ServerPlayer,
    zone: ZoneRuntime,
    proj: ServerProjectile,
    nowMs: number
  ): boolean {
    const defender = this.getActiveFightingDuelOpponent(attacker, nowMs);
    if (!defender || proj.hitIds.has(defender.state.id)) return false;
    const hitDist = proj.radius + 0.55;
    if (Math.hypot(proj.x - defender.state.x, proj.y - defender.state.y) > hitDist) return false;
    proj.hitIds.add(defender.state.id);
    this.applyDuelDamage(attacker, defender, zone, proj.powerMultiplier, proj.extraCrit, nowMs);
    return true;
  }

  private tryApplyDuelAoeHit(
    attacker: ServerPlayer,
    zone: ZoneRuntime,
    originX: number,
    originY: number,
    aimX: number,
    aimY: number,
    geom: EffectiveSpellGeometry,
    powerMultiplier: number,
    extraCrit: number,
    nowMs: number
  ): number {
    const defender = this.getActiveFightingDuelOpponent(attacker, nowMs);
    if (!defender) return 0;
    if (!isPointInSpellHitbox(defender.state.x, defender.state.y, originX, originY, aimX, aimY, geom, 0.45)) {
      return 0;
    }
    return this.applyDuelDamage(attacker, defender, zone, powerMultiplier, extraCrit, nowMs);
  }

  private applyDuelDamage(
    attacker: ServerPlayer,
    defender: ServerPlayer,
    zone: ZoneRuntime,
    powerMultiplier: number,
    extraCrit: number,
    nowMs: number
  ): number {
    const duel = this.activeDuels.get(attacker.state.id);
    if (!duel) return 0;
    if (nowMs < defender.state.invulnUntil) return 0;
    let finalDmg: number;
    let isCrit: boolean;
    if (duel.rules?.equalized) {
      // Equalized Lv.20 sparring math: scales damage relative to defender's maxHp so level & gear gaps vanish!
      const variance = 0.92 + this.rng() * 0.16;
      isCrit = this.rng() < Math.min(0.65, 0.15 + extraCrit);
      const basePct = 0.095 * Math.max(0.4, powerMultiplier) * variance * (isCrit ? 1.55 : 1);
      finalDmg = Math.max(1, Math.round(defender.state.maxHp * basePct));
    } else {
      const defStats = computePlayerStats(defender.state, nowMs);
      const roll = rollPlayerDamage(attacker.state, defStats.defense, {
        powerMultiplier: powerMultiplier * 0.65,
        extraCritChance: extraCrit,
        targetLevel: defender.state.level,
        rng: this.rng,
        nowMs
      });
      finalDmg = Math.max(1, Math.round(roll.damage));
      isCrit = roll.isCrit;
    }
    let rem = finalDmg;
    if (defender.state.shieldHp > 0) {
      const absorbed = Math.min(defender.state.shieldHp, rem);
      defender.state.shieldHp -= absorbed;
      rem -= absorbed;
    }
    const nextHp = defender.state.hp - rem;
    this.emitEffect(zone.id, {
      kind: 'damage',
      fromX: attacker.state.x,
      fromY: attacker.state.y,
      toX: defender.state.x,
      toY: defender.state.y,
      value: finalDmg,
      text: isCrit ? `CRIT ${finalDmg}!` : `${finalDmg}`,
      color: isCrit ? '#ffd54f' : '#fb7185',
      timestamp: nowMs
    });

    if (nextHp <= 1) {
      defender.state.hp = 1;
      this.finishDuel(duel, attacker, defender, `${attacker.state.name} won the duel!`, nowMs);
    } else {
      defender.state.hp = nextHp;
    }
    return finalDmg;
  }

  private finishDuel(
    duel: ServerDuelSession,
    winner: ServerPlayer | null,
    loser: ServerPlayer | null,
    reason: string,
    nowMs: number
  ): void {
    this.activeDuels.delete(duel.p1Id);
    this.activeDuels.delete(duel.p2Id);
    const p1 = this.players.get(duel.p1Id);
    const p2 = this.players.get(duel.p2Id);
    for (const sp of [p1, p2]) {
      if (!sp) continue;
      sp.state.activeDuelOpponentId = null;
      sp.state.hp = sp.state.maxHp;
      sp.state.mp = sp.state.maxMp;
      sp.dirtySave = true;
    }
    const wagerPot = Math.max(0, Math.floor(duel.escrowedWagerGold ?? 0));
    let wagerAwardedText = '';
    if (winner && (!loser || winner.state.id !== loser.state.id)) {
      if (loser) {
        winner.state.duelWins = (winner.state.duelWins ?? 0) + 1;
        loser.state.duelLosses = (loser.state.duelLosses ?? 0) + 1;
      }
      if (wagerPot > 0) {
        winner.state.gold += wagerPot;
        this.persistPlayerEager(winner);
        wagerAwardedText = ` (+${wagerPot.toLocaleString()}g wager pot!)`;
      }
    } else if (wagerPot > 0) {
      const half = Math.floor(wagerPot / 2);
      for (const pid of [duel.p1Id, duel.p2Id]) {
        const sp = this.players.get(pid);
        if (sp) {
          sp.state.gold += half;
          this.persistPlayerEager(sp);
        } else {
          this.marketMailbox.unshift({
            id: `mail_${generateId().slice(0, 10)}`,
            recipientId: pid,
            kind: 'buy_order_refund',
            gold: half,
            summary: `Refunded ${half.toLocaleString()}g duel wager`,
            createdAt: nowMs
          });
          this.persistMarket();
        }
      }
    }
    const winnerName = winner?.state.name;
    for (const sp of [p1, p2]) {
      if (!sp) continue;
      sp.send({ type: 'duel_state', active: false, winnerName, reason, rules: duel.rules });
      sp.send({
        type: 'toast',
        text: winnerName
          ? `Duel Finished! ${winnerName} wins${wagerAwardedText} (Both heroes healed to full.)`
          : `Duel ended: ${reason}`,
        tone: winnerName && sp.state.id === winner?.state.id ? 'success' : 'info'
      });
    }
    if (winner && winner.state.zoneId === 'valenhold') {
      this.emitEffect('valenhold', {
        kind: 'levelup',
        fromX: winner.state.x,
        fromY: winner.state.y,
        toX: winner.state.x,
        toY: winner.state.y,
        text: `${winner.state.name} WINS!`,
        color: '#facc15',
        timestamp: nowMs
      });
    }
  }

  private checkChatRateLimit(sp: ServerPlayer, text: string, nowMs: number): boolean {
    const recent = (sp.chatTimestamps ?? []).filter((ts) => nowMs - ts < CHAT_RATE_WINDOW_MS);
    if (recent.length >= CHAT_RATE_MAX_MESSAGES) {
      sp.chatTimestamps = recent;
      sp.send({ type: 'toast', text: 'You are sending messages too quickly. Please wait a few seconds.', tone: 'warning' });
      return false;
    }
    const lower = text.trim().toLowerCase();
    if (sp.lastChatText === lower && sp.lastChatAt && nowMs - sp.lastChatAt < CHAT_DUPLICATE_COOLDOWN_MS) {
      sp.send({ type: 'toast', text: 'Please wait a moment before repeating the same message.', tone: 'warning' });
      return false;
    }
    recent.push(nowMs);
    sp.chatTimestamps = recent;
    sp.lastChatText = lower;
    sp.lastChatAt = nowMs;
    return true;
  }

  private handleChat(sp: ServerPlayer, channel: 'global' | 'party' | 'guild', rawText: string, nowMs: number): void {
    if (typeof rawText !== 'string') return;
    const text = rawText.trim().slice(0, 180);
    if (!text) return;

    const emoteShortcut = CHAT_EMOTE_SHORTCUTS[text.toLowerCase()];
    if (emoteShortcut) {
      this.handleEmote(sp, emoteShortcut, nowMs);
      return;
    }

    // Support /w <Hero> <message> and /whisper <Hero> <message> shortcuts in chat
    const whisperMatch = /^(?:\/w|\/whisper)\s+(.+)$/i.exec(text);
    if (whisperMatch) {
      const rest = whisperMatch[1].trim();
      let targetName = '';
      let body = '';
      if (rest.startsWith('"')) {
        const closeQuote = rest.indexOf('"', 1);
        if (closeQuote > 1) {
          targetName = rest.slice(1, closeQuote).trim();
          body = rest.slice(closeQuote + 1).trim();
        }
      }
      if (!targetName) {
        // Prefer matching an online player whose name may include spaces (longest match first)
        const lowerRest = rest.toLowerCase();
        const onlineMatches = Array.from(this.players.values())
          .map((p) => p.state.name)
          .filter((name) => lowerRest.startsWith(`${name.toLowerCase()} `))
          .sort((a, b) => b.length - a.length);
        if (onlineMatches.length > 0) {
          targetName = onlineMatches[0];
          body = rest.slice(targetName.length).trim();
        } else {
          const spIdx = rest.indexOf(' ');
          if (spIdx > 0) {
            targetName = rest.slice(0, spIdx).trim();
            body = rest.slice(spIdx + 1).trim();
          }
        }
      }
      if (!targetName || !body) {
        sp.send({ type: 'toast', text: 'Usage: /w HeroName your private message', tone: 'info' });
        return;
      }
      this.handleWhisper(sp, targetName, body, nowMs);
      return;
    }

    if (!this.checkChatRateLimit(sp, text, nowMs)) return;
    const filteredText = censorProfanity(text).text;

    const msg: ChatMessage = {
      id: generateId(),
      channel,
      sender: sp.state.guildTag ? `[${sp.state.guildTag}] ${sp.state.name}` : sp.state.name,
      senderName: sp.state.name,
      senderId: sp.state.id,
      ...(sp.state.isModerator ? { senderIsModerator: true } : {}),
      text: filteredText,
      timestamp: nowMs
    };

    if (channel === 'party') {
      if (!sp.state.partyId) {
        sp.send({ type: 'toast', text: 'Join a party to use Party Chat.', tone: 'warning' });
        return;
      }
      const party = this.parties.get(sp.state.partyId);
      if (!party) return;
      for (const m of party.members) {
        const rec = this.players.get(m.id);
        if (!rec || this.isPlayerBlockedBy(rec.state, sp.state.name)) continue;
        rec.send({ type: 'chat', message: msg });
      }
      return;
    }

    if (channel === 'guild') {
      if (!sp.state.guildId) {
        sp.send({ type: 'toast', text: 'Join a Guild to use Guild Chat.', tone: 'warning' });
        return;
      }
      const guild = this.guilds.get(sp.state.guildId);
      if (!guild) return;
      for (const m of guild.members) {
        const rec = this.players.get(m.id);
        if (!rec || this.isPlayerBlockedBy(rec.state, sp.state.name)) continue;
        rec.send({ type: 'chat', message: msg });
      }
      return;
    }

    this.broadcastChat(msg);
  }

  private handleFriendAdd(sp: ServerPlayer, rawTargetName: string, nowMs: number): void {
    if (typeof rawTargetName !== 'string') return;
    const cleaned = rawTargetName.replace(/[^a-zA-Z0-9 _-]/g, '').trim().slice(0, 18);
    if (cleaned.length < 2) {
      sp.send({ type: 'toast', text: 'Enter a valid hero name (2–18 characters).', tone: 'warning' });
      return;
    }
    if (cleaned.toLowerCase() === sp.state.name.toLowerCase()) {
      sp.send({ type: 'toast', text: 'You cannot add yourself to your Friends list.', tone: 'warning' });
      return;
    }
    if (!Array.isArray(sp.state.friends)) sp.state.friends = [];
    if (sp.state.friends.some((f) => f.toLowerCase() === cleaned.toLowerCase())) {
      sp.send({ type: 'toast', text: `${cleaned} is already on your Friends list.`, tone: 'info' });
      return;
    }
    if (sp.state.friends.length >= MAX_FRIENDS_LIST) {
      sp.send({ type: 'toast', text: `Friends list is full (${MAX_FRIENDS_LIST}/${MAX_FRIENDS_LIST}).`, tone: 'warning' });
      return;
    }
    const onlineTarget = this.findOnlinePlayerByName(cleaned);
    const canonicalName = onlineTarget ? onlineTarget.state.name : cleaned;
    sp.state.friends.push(canonicalName);
    sp.dirtySave = true;
    sp.send({
      type: 'toast',
      text: `Added ${canonicalName} to your Friends list${onlineTarget ? ' (Online)' : ''}.`,
      tone: 'success'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleFriendRemove(sp: ServerPlayer, rawTargetName: string, nowMs: number): void {
    if (typeof rawTargetName !== 'string') return;
    const cleaned = rawTargetName.trim().toLowerCase();
    if (!cleaned || !Array.isArray(sp.state.friends)) return;
    const before = sp.state.friends.length;
    const removedName = sp.state.friends.find((f) => f.toLowerCase() === cleaned) ?? rawTargetName.trim();
    sp.state.friends = sp.state.friends.filter((f) => f.toLowerCase() !== cleaned);
    if (sp.state.friends.length !== before) {
      sp.dirtySave = true;
      sp.send({ type: 'toast', text: `Removed ${removedName} from your Friends list.`, tone: 'info' });
      this.sendZoneSnapshotToPlayer(sp, nowMs);
    }
  }

  private buildFriendsList(sp: ServerPlayer, onlineByNameLower?: Map<string, ServerPlayer>): FriendStatusEntry[] {
    const names = Array.isArray(sp.state.friends) ? sp.state.friends : [];
    const entries: FriendStatusEntry[] = names.map((friendName) => {
      const online = onlineByNameLower
        ? onlineByNameLower.get(friendName.trim().toLowerCase())
        : this.findOnlinePlayerByName(friendName);
      if (!online) {
        return { name: friendName, online: false };
      }
      const zoneName = this.zones.get(online.state.zoneId)?.map.name ?? online.state.zoneId;
      return {
        name: online.state.name,
        online: true,
        playerId: online.state.id,
        level: online.state.level,
        classId: online.state.classId,
        subClass: online.state.subClass ?? null,
        zoneId: online.state.zoneId,
        zoneName,
        x: Math.round(online.state.x),
        y: Math.round(online.state.y),
        guildTag: online.state.guildTag ?? null,
        guildColor: online.state.guildColor ?? null
      };
    });
    entries.sort((a, b) => {
      if (a.online !== b.online) return a.online ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
    return entries;
  }

  private handleWhisper(sp: ServerPlayer, rawTargetName: string, rawText: string, nowMs: number): void {
    if (typeof rawTargetName !== 'string' || typeof rawText !== 'string') return;
    const text = rawText.trim().slice(0, 180);
    if (!text) return;
    if (!this.checkChatRateLimit(sp, text, nowMs)) return;
    const target = this.findOnlinePlayerByName(rawTargetName);
    if (!target) {
      sp.send({
        type: 'toast',
        text: `Hero "${rawTargetName.trim()}" is not currently online.`,
        tone: 'warning'
      });
      return;
    }
    if (target.state.id === sp.state.id) {
      sp.send({ type: 'toast', text: 'You cannot whisper yourself.', tone: 'warning' });
      return;
    }
    if (this.isPlayerBlockedBy(target.state, sp.state.name)) {
      sp.send({ type: 'toast', text: `${target.state.name} is not receiving whispers from you.`, tone: 'warning' });
      return;
    }
    const filteredText = censorProfanity(text).text;
    const msg: ChatMessage = {
      id: generateId(),
      channel: 'whisper',
      sender: sp.state.name,
      senderName: sp.state.name,
      senderId: sp.state.id,
      ...(sp.state.isModerator ? { senderIsModerator: true } : {}),
      targetName: target.state.name,
      targetId: target.state.id,
      text: filteredText,
      timestamp: nowMs
    };
    sp.send({ type: 'chat', message: msg });
    target.send({ type: 'chat', message: msg });
    target.send({
      type: 'toast',
      text: `[Whisper] ${sp.state.name}: ${filteredText.slice(0, 72)}${filteredText.length > 72 ? '…' : ''}`,
      tone: 'info'
    });
  }

  private isPlayerBlockedBy(recipient: PlayerState, senderName: string): boolean {
    if (!Array.isArray(recipient.blockedNames) || recipient.blockedNames.length === 0) return false;
    const needle = senderName.trim().toLowerCase();
    return recipient.blockedNames.some((n) => n.trim().toLowerCase() === needle);
  }

  private handlePlayerBlock(sp: ServerPlayer, rawTargetName: string, nowMs: number): void {
    if (typeof rawTargetName !== 'string') return;
    const cleaned = rawTargetName.replace(/[^a-zA-Z0-9 _-]/g, '').trim().slice(0, 18);
    if (cleaned.length < 2) {
      sp.send({ type: 'toast', text: 'Enter a valid hero name to block.', tone: 'warning' });
      return;
    }
    if (cleaned.toLowerCase() === sp.state.name.toLowerCase()) {
      sp.send({ type: 'toast', text: 'You cannot block yourself.', tone: 'warning' });
      return;
    }
    sp.state.blockedNames = Array.isArray(sp.state.blockedNames) ? sp.state.blockedNames : [];
    if (sp.state.blockedNames.some((n) => n.toLowerCase() === cleaned.toLowerCase())) {
      sp.send({ type: 'toast', text: `${cleaned} is already on your Block List.`, tone: 'info' });
      return;
    }
    if (sp.state.blockedNames.length >= MAX_BLOCKED_PLAYERS) {
      sp.send({ type: 'toast', text: `Block List is full (max ${MAX_BLOCKED_PLAYERS}).`, tone: 'warning' });
      return;
    }
    const onlineTarget = this.findOnlinePlayerByName(cleaned);
    const canonical = onlineTarget?.state.name ?? cleaned;
    sp.state.blockedNames.push(canonical);
    this.syncKnownBlockedNames(sp.state.name, sp.state.blockedNames);
    // Remove from friends list if present
    if (Array.isArray(sp.state.friends)) {
      sp.state.friends = sp.state.friends.filter((f) => f.toLowerCase() !== canonical.toLowerCase());
    }
    sp.dirtySave = true;
    sp.send({ type: 'toast', text: `Blocked ${canonical}. You will no longer receive chat, whispers, invites, or mail from them.`, tone: 'info' });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handlePlayerUnblock(sp: ServerPlayer, rawTargetName: string, nowMs: number): void {
    if (typeof rawTargetName !== 'string') return;
    const needle = rawTargetName.trim().toLowerCase();
    if (!needle || !Array.isArray(sp.state.blockedNames)) return;
    const before = sp.state.blockedNames.length;
    const removed = sp.state.blockedNames.find((n) => n.toLowerCase() === needle) ?? rawTargetName.trim();
    sp.state.blockedNames = sp.state.blockedNames.filter((n) => n.toLowerCase() !== needle);
    if (sp.state.blockedNames.length !== before) {
      this.syncKnownBlockedNames(sp.state.name, sp.state.blockedNames);
      sp.dirtySave = true;
      sp.send({ type: 'toast', text: `Unblocked ${removed}.`, tone: 'info' });
      this.sendZoneSnapshotToPlayer(sp, nowMs);
    }
  }

  private handlePlayerReport(
    sp: ServerPlayer,
    rawTargetName: string,
    reason: PlayerReportReason,
    rawDetails: string | undefined,
    rawChatSnippet: string | undefined,
    nowMs: number
  ): void {
    if (typeof rawTargetName !== 'string') return;
    const cleaned = rawTargetName.replace(/[^a-zA-Z0-9 _-]/g, '').trim().slice(0, 18);
    if (cleaned.length < 2) {
      sp.send({ type: 'toast', text: 'Enter a valid hero name to report.', tone: 'warning' });
      return;
    }
    if (cleaned.toLowerCase() === sp.state.name.toLowerCase()) {
      sp.send({ type: 'toast', text: 'You cannot report yourself.', tone: 'warning' });
      return;
    }
    if (!VALID_REPORT_REASONS.has(reason)) {
      sp.send({ type: 'toast', text: 'Please select a valid report reason.', tone: 'warning' });
      return;
    }

    const recent = (sp.reportTimestamps ?? []).filter((ts) => nowMs - ts < REPORT_HOURLY_WINDOW_MS);
    const lastReportAt = recent[recent.length - 1] ?? 0;
    if (lastReportAt && nowMs - lastReportAt < REPORT_COOLDOWN_MS) {
      sp.reportTimestamps = recent;
      sp.send({ type: 'toast', text: 'Please wait a few seconds before submitting another report.', tone: 'warning' });
      return;
    }
    if (recent.length >= REPORT_HOURLY_MAX) {
      sp.reportTimestamps = recent;
      sp.send({ type: 'toast', text: 'You have reached the hourly report limit. Please try again later.', tone: 'warning' });
      return;
    }
    recent.push(nowMs);
    sp.reportTimestamps = recent;

    const onlineTarget = this.findOnlinePlayerByName(cleaned);
    const record: PlayerReportRecord = {
      id: `rpt_${generateId().slice(0, 12)}`,
      reporterAccountId: sp.state.accountId ?? null,
      reporterCharId: sp.state.id,
      reporterName: sp.state.name,
      targetName: onlineTarget?.state.name ?? cleaned,
      targetCharId: onlineTarget?.state.id ?? null,
      reason,
      details: (typeof rawDetails === 'string' ? rawDetails.trim() : '').slice(0, 320),
      chatSnippet: (typeof rawChatSnippet === 'string' ? rawChatSnippet.trim() : '').slice(0, 220),
      zoneId: sp.state.zoneId,
      createdAt: nowMs
    };

    this.recentReports.push(record);
    if (this.recentReports.length > 200) {
      this.recentReports.splice(0, this.recentReports.length - 200);
    }
    if (this.onPlayerReport) {
      void Promise.resolve(this.onPlayerReport(record)).catch((err) => {
        console.error('[GameWorld] Failed to persist player report:', err);
      });
    }
    sp.send({
      type: 'toast',
      text: `Report submitted against ${record.targetName}. Thank you for keeping Lutik safe.`,
      tone: 'success'
    });
  }

  private getUnreadPlayerMailCount(playerName: string): number {
    const needle = playerName.trim().toLowerCase();
    return this.playerMail.filter(
      (m) => m.recipientName.trim().toLowerCase() === needle && !m.claimed
    ).length;
  }

  private sendPlayerMailInbox(sp: ServerPlayer): void {
    const needle = sp.state.name.trim().toLowerCase();
    const inbox = this.playerMail
      .filter((m) => m.recipientName.trim().toLowerCase() === needle)
      .sort((a, b) => b.sentAt - a.sentAt);
    sp.state.unreadPlayerMailCount = inbox.filter((m) => !m.claimed).length;
    sp.send({ type: 'mail_inbox', inbox: structuredClone(inbox) });
  }

  private handleMailQuery(sp: ServerPlayer): void {
    this.sendPlayerMailInbox(sp);
  }

  private handleMailSend(
    sp: ServerPlayer,
    rawRecipientName: string,
    rawSubject: string,
    rawBody: string,
    rawGold: number | undefined,
    itemId: string | undefined,
    nowMs: number
  ): void {
    if (typeof rawRecipientName !== 'string') return;
    const recipientName = rawRecipientName.replace(/[^a-zA-Z0-9 _-]/g, '').trim().slice(0, 18);
    if (recipientName.length < 2) {
      sp.send({ type: 'toast', text: 'Enter a valid recipient hero name.', tone: 'warning' });
      return;
    }
    if (recipientName.toLowerCase() === sp.state.name.toLowerCase()) {
      sp.send({ type: 'toast', text: 'You cannot send player mail to yourself.', tone: 'warning' });
      return;
    }
    const onlineRecipient = this.findOnlinePlayerByName(recipientName);
    if (onlineRecipient) {
      if (this.isPlayerBlockedBy(onlineRecipient.state, sp.state.name)) {
        sp.send({ type: 'toast', text: `${onlineRecipient.state.name} is not accepting mail from you.`, tone: 'warning' });
        return;
      }
      this.commitPlayerMailSend(sp, onlineRecipient.state.name, onlineRecipient, rawSubject, rawBody, rawGold, itemId, nowMs);
      return;
    }

    const recipientKey = recipientName.toLowerCase();
    const knownName = this.knownCharacterNames.get(recipientKey);
    const knownBlocked = this.knownBlockedByName.get(recipientKey);
    if (knownName && knownBlocked) {
      if (knownBlocked.has(sp.state.name.trim().toLowerCase())) {
        sp.send({ type: 'toast', text: `${knownName} is not accepting mail from you.`, tone: 'warning' });
        return;
      }
      this.commitPlayerMailSend(sp, knownName, undefined, rawSubject, rawBody, rawGold, itemId, nowMs);
      return;
    }

    // Recipient is not online or block list is not cached — load from store to verify existence & block list before deducting anything
    const senderId = sp.state.id;
    const senderName = sp.state.name;
    void this.store
      .load(recipientName)
      .then((loaded) => {
        const liveSender = this.players.get(senderId);
        if (!liveSender) return;
        if (!loaded) {
          liveSender.send({
            type: 'toast',
            text: `Hero "${recipientName}" was not found — double-check the spelling before mailing!`,
            tone: 'warning'
          });
          return;
        }
        this.registerKnownCharacterName(loaded.name);
        this.syncKnownBlockedNames(loaded.name, loaded.blockedNames);
        if (this.isPlayerBlockedBy(loaded, senderName)) {
          liveSender.send({
            type: 'toast',
            text: `${loaded.name} is not accepting mail from you.`,
            tone: 'warning'
          });
          return;
        }
        const liveRecipient = this.findOnlinePlayerByName(loaded.name);
        this.commitPlayerMailSend(
          liveSender,
          liveRecipient?.state.name ?? loaded.name,
          liveRecipient,
          rawSubject,
          rawBody,
          rawGold,
          itemId,
          Date.now()
        );
      })
      .catch((err) => {
        console.error('[GameWorld] Failed offline mail recipient lookup:', err);
        const liveSender = this.players.get(senderId);
        liveSender?.send({
          type: 'toast',
          text: `Could not verify recipient "${recipientName}". Please try again.`,
          tone: 'warning'
        });
      });
  }

  private commitPlayerMailSend(
    sp: ServerPlayer,
    canonicalRecipient: string,
    onlineRecipient: ServerPlayer | null | undefined,
    rawSubject: string,
    rawBody: string,
    rawGold: number | undefined,
    itemId: string | undefined,
    nowMs: number
  ): void {
    const existingInboxCount = this.playerMail.filter(
      (m) => m.recipientName.trim().toLowerCase() === canonicalRecipient.toLowerCase()
    ).length;
    if (existingInboxCount >= MAX_PLAYER_MAIL_INBOX) {
      sp.send({ type: 'toast', text: `${canonicalRecipient}'s mail inbox is full.`, tone: 'warning' });
      return;
    }

    const cleanSubject = (typeof rawSubject === 'string' ? rawSubject.trim() : '').slice(0, 48);
    const subject = (cleanSubject ? censorProfanity(cleanSubject).text : '') || 'Letter';
    const cleanBody = (typeof rawBody === 'string' ? rawBody.trim() : '').slice(0, 240);
    const body = cleanBody ? censorProfanity(cleanBody).text : '';
    const attachedGold =
      typeof rawGold === 'number' && Number.isFinite(rawGold)
        ? Math.max(0, Math.min(1_000_000, Math.floor(rawGold)))
        : 0;
    const totalGoldCost = PLAYER_MAIL_POSTAGE_FEE + attachedGold;
    if (sp.state.gold < totalGoldCost) {
      sp.send({
        type: 'toast',
        text: `Need ${totalGoldCost.toLocaleString()}g (${PLAYER_MAIL_POSTAGE_FEE}g postage${attachedGold > 0 ? ` + ${attachedGold.toLocaleString()}g attached` : ''}).`,
        tone: 'warning'
      });
      return;
    }

    let attachedItem: ItemInstance | undefined;
    let invIdx = -1;
    if (itemId) {
      if (this.isQuestInventoryItemId(sp.state, itemId)) {
        sp.send({ type: 'toast', text: 'Quest items cannot be mailed.', tone: 'warning' });
        return;
      }
      invIdx = sp.state.inventory.findIndex((it) => it.id === itemId);
      if (invIdx < 0) {
        sp.send({ type: 'toast', text: 'Attached item not found in your Bag.', tone: 'warning' });
        return;
      }
      const source = sp.state.inventory[invIdx];
      if (source.kind === 'quest') {
        sp.send({ type: 'toast', text: `${source.name} is a quest item and cannot be mailed.`, tone: 'warning' });
        return;
      }
      if (source.locked) {
        sp.send({ type: 'toast', text: `${source.name} is locked! Unlock it before mailing.`, tone: 'warning' });
        return;
      }
      attachedItem = structuredClone(source);
      attachedItem.locked = false;
    }

    if (!body && attachedGold <= 0 && !attachedItem) {
      sp.send({ type: 'toast', text: 'Write a message or attach gold/an item before sending mail.', tone: 'warning' });
      return;
    }

    sp.state.gold -= totalGoldCost;
    if (invIdx >= 0) {
      sp.state.inventory.splice(invIdx, 1);
    }

    const entry: PlayerMailEntry = {
      id: `pmail_${generateId().slice(0, 10)}`,
      senderId: sp.state.id,
      senderName: sp.state.name,
      recipientName: canonicalRecipient,
      subject,
      body,
      gold: attachedGold > 0 ? attachedGold : undefined,
      item: attachedItem,
      sentAt: nowMs,
      claimed: false
    };
    this.playerMail.unshift(entry);
    this.persistPlayerEager(sp);
    this.persistMarket();

    sp.send({
      type: 'toast',
      text: `Sent mail "${subject}" to ${canonicalRecipient} (${PLAYER_MAIL_POSTAGE_FEE}g postage).`,
      tone: 'success'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);

    if (onlineRecipient) {
      this.sendPlayerMailInbox(onlineRecipient);
      onlineRecipient.send({
        type: 'toast',
        text: `New Mail from ${sp.state.name}: "${subject}" (open Social > Mail)`,
        tone: 'info'
      });
      this.sendZoneSnapshotToPlayer(onlineRecipient, nowMs);
    }
  }

  private handleMailClaim(sp: ServerPlayer, mailId: string, nowMs: number): void {
    const needle = sp.state.name.trim().toLowerCase();
    const entry = this.playerMail.find(
      (m) => m.id === mailId && m.recipientName.trim().toLowerCase() === needle
    );
    if (!entry) {
      sp.send({ type: 'toast', text: 'Mail entry not found.', tone: 'warning' });
      this.sendPlayerMailInbox(sp);
      return;
    }
    if (entry.claimed) {
      this.sendPlayerMailInbox(sp);
      return;
    }
    if (entry.item && !canFitItemInInventory(sp.state, entry.item)) {
      sp.send({ type: 'toast', text: 'Your Bag is full! Free a slot to claim the attached item.', tone: 'warning' });
      return;
    }
    const parts: string[] = [];
    if (entry.gold && entry.gold > 0) {
      sp.state.gold += entry.gold;
      parts.push(`+${entry.gold.toLocaleString()}g`);
      entry.gold = 0;
    }
    if (entry.item) {
      const copy = structuredClone(entry.item);
      copy.id = generateId();
      this.addItemToInventory(sp.state, copy, false);
      parts.push(`${copy.quantity > 1 ? `${copy.quantity}x ` : ''}${copy.name}`);
      entry.item = undefined;
    }
    entry.claimed = true;
    this.persistPlayerEager(sp);
    this.persistMarket();

    if (parts.length > 0) {
      sp.send({ type: 'toast', text: `Claimed from ${entry.senderName}'s mail: ${parts.join(' & ')}!`, tone: 'success' });
    } else {
      sp.send({ type: 'toast', text: `Marked "${entry.subject}" as read.`, tone: 'info' });
    }
    this.sendPlayerMailInbox(sp);
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleMailDelete(sp: ServerPlayer, mailId: string): void {
    const needle = sp.state.name.trim().toLowerCase();
    const idx = this.playerMail.findIndex(
      (m) => m.id === mailId && m.recipientName.trim().toLowerCase() === needle
    );
    if (idx < 0) return;
    const entry = this.playerMail[idx];
    if (!entry.claimed && ((entry.gold ?? 0) > 0 || entry.item)) {
      sp.send({ type: 'toast', text: 'Claim attached gold/item before deleting this mail!', tone: 'warning' });
      return;
    }
    this.playerMail.splice(idx, 1);
    this.persistMarket();
    this.sendPlayerMailInbox(sp);
    sp.send({ type: 'toast', text: 'Deleted mail.', tone: 'info' });
  }

  private handleInspectPlayer(
    sp: ServerPlayer,
    targetId: string | undefined,
    targetName: string | undefined,
    nowMs: number
  ): void {
    const target =
      (targetId ? this.players.get(targetId) : undefined) ??
      (targetName ? this.findOnlinePlayerByName(targetName) : undefined);
    if (!target) {
      sp.send({ type: 'toast', text: 'Hero is not online right now.', tone: 'warning' });
      return;
    }
    const derived = computePlayerStats(target.state, nowMs);
    const zoneName = this.zones.get(target.state.zoneId)?.map.name ?? target.state.zoneId;
    const snapshot: PlayerInspectSnapshot = {
      id: target.state.id,
      name: target.state.name,
      ...(target.state.isModerator ? { isModerator: true } : {}),
      classId: target.state.classId,
      jobTier: getPlayerJobTier(target.state),
      subClass: target.state.subClass ?? null,
      level: target.state.level,
      zoneId: target.state.zoneId,
      zoneName,
      hp: target.state.hp,
      maxHp: target.state.maxHp,
      mp: target.state.mp,
      maxMp: target.state.maxMp,
      attack: derived.attackPower,
      magic: derived.magicPower,
      defense: derived.defense,
      critChance: derived.critChance,
      questPoints: getPlayerQuestPoints(target.state).earned,
      slayerLevel: target.state.skills.slayer?.level ?? 1,
      highestRiftTier: target.state.highestRiftTier ?? 0,
      guildName: target.state.guildName ?? null,
      guildTag: target.state.guildTag ?? null,
      guildColor: target.state.guildColor ?? null,
      activePetId: target.state.activePetId ?? null,
      activeMountId: target.state.activeMountId ?? null,
      weaponUpgrade: target.state.equipment.weapon?.upgradeLevel ?? 0,
      equipment: structuredClone(target.state.equipment),
      equipped: {
        weapon: target.state.equipment.weapon?.templateId,
        offhand: target.state.equipment.offhand?.templateId,
        armor: target.state.equipment.armor?.templateId,
        helm: target.state.equipment.helm?.templateId,
        eyewear: target.state.equipment.eyewear?.templateId,
        boots: target.state.equipment.boots?.templateId,
        ring: target.state.equipment.ring?.templateId,
        cape: target.state.equipment.cape?.templateId,
        gloves: target.state.equipment.gloves?.templateId,
        amulet: target.state.equipment.amulet?.templateId
      },
      cosmetics: target.state.cosmetics ? { ...target.state.cosmetics } : undefined,
      titleLabel: getEquippedTitleDef(target.state)?.label ?? null,
      duelWins: target.state.duelWins ?? 0,
      duelLosses: target.state.duelLosses ?? 0
    };
    sp.send({ type: 'player_inspect', snapshot });
  }

  private getPendingTradeInvites(playerId: string, nowMs: number): PendingTradeInvite[] {
    const raw = this.pendingTradeInvites.get(playerId);
    if (!raw || raw.length === 0) return [];
    const valid = raw.filter((inv) => {
      if (nowMs - inv.sentAt > TRADE_INVITE_TTL_MS) return false;
      const sender = this.players.get(inv.fromPlayerId);
      if (!sender) return false;
      if (this.activeTradesByPlayer.has(inv.fromPlayerId)) return false;
      return true;
    });
    if (valid.length > 0) this.pendingTradeInvites.set(playerId, valid);
    else this.pendingTradeInvites.delete(playerId);
    return valid;
  }

  private buildTradeSideView(side: ServerTradeSide): TradeSideState | null {
    const sp = this.players.get(side.playerId);
    if (!sp) return null;
    const items: ItemInstance[] = [];
    for (const itemId of side.itemIds) {
      const found = sp.state.inventory.find((it) => it.id === itemId);
      if (found) items.push(structuredClone(found));
    }
    return {
      playerId: sp.state.id,
      name: sp.state.name,
      level: sp.state.level,
      classId: sp.state.classId,
      gold: side.gold,
      items,
      locked: side.locked,
      confirmed: side.confirmed
    };
  }

  private buildTradeSessionViewForPlayer(playerId: string): TradeSessionState | null {
    const session = this.activeTradesByPlayer.get(playerId);
    if (!session) return null;
    const mySide = session.sideA.playerId === playerId ? session.sideA : session.sideB;
    const otherSide = session.sideA.playerId === playerId ? session.sideB : session.sideA;
    const selfView = this.buildTradeSideView(mySide);
    const partnerView = this.buildTradeSideView(otherSide);
    if (!selfView || !partnerView) return null;
    return {
      id: session.id,
      revision: session.revision,
      self: selfView,
      partner: partnerView
    };
  }

  private syncTradeParticipants(session: ServerTradeSession, nowMs: number): void {
    const spA = this.players.get(session.sideA.playerId);
    const spB = this.players.get(session.sideB.playerId);
    if (spA) this.sendZoneSnapshotToPlayer(spA, nowMs);
    if (spB) this.sendZoneSnapshotToPlayer(spB, nowMs);
  }

  private resetTradeLocks(session: ServerTradeSession): void {
    session.sideA.locked = false;
    session.sideB.locked = false;
    session.sideA.confirmed = false;
    session.sideB.confirmed = false;
    session.sideA.lockedSnapshots = undefined;
    session.sideB.lockedSnapshots = undefined;
    session.revision += 1;
  }

  private isTradeRangeValid(spA: ServerPlayer, spB: ServerPlayer): { ok: boolean; reason?: string } {
    if (spA.state.zoneId !== spB.state.zoneId) {
      return { ok: false, reason: `${spB.state.name} must be in the same zone to trade.` };
    }
    const zone = this.zones.get(spA.state.zoneId);
    if (zone && !zone.map.isSafeZone) {
      const dist = Math.hypot(spA.state.x - spB.state.x, spA.state.y - spB.state.y);
      if (dist > TRADE_MAX_DISTANCE) {
        return { ok: false, reason: `Move closer to ${spB.state.name} to trade (within ${TRADE_MAX_DISTANCE} tiles).` };
      }
    }
    return { ok: true };
  }

  private handleTradeRequest(
    sp: ServerPlayer,
    targetPlayerId: string | undefined,
    targetName: string | undefined,
    nowMs: number
  ): void {
    if (this.activeTradesByPlayer.has(sp.state.id)) {
      sp.send({ type: 'toast', text: 'You are already in an active trade.', tone: 'warning' });
      return;
    }
    const target =
      (targetPlayerId ? this.players.get(targetPlayerId) : undefined) ??
      (targetName ? this.findOnlinePlayerByName(targetName) : undefined);
    if (!target) {
      sp.send({ type: 'toast', text: 'That hero is not currently online.', tone: 'warning' });
      return;
    }
    if (target.state.id === sp.state.id) {
      sp.send({ type: 'toast', text: 'You cannot trade with yourself.', tone: 'warning' });
      return;
    }
    if (this.isPlayerBlockedBy(target.state, sp.state.name)) {
      sp.send({ type: 'toast', text: `${target.state.name} is not accepting trade requests from you.`, tone: 'warning' });
      return;
    }
    if (this.activeTradesByPlayer.has(target.state.id)) {
      sp.send({ type: 'toast', text: `${target.state.name} is busy in another trade.`, tone: 'warning' });
      return;
    }
    const range = this.isTradeRangeValid(sp, target);
    if (!range.ok) {
      sp.send({ type: 'toast', text: range.reason!, tone: 'warning' });
      return;
    }

    const existing = this.getPendingTradeInvites(target.state.id, nowMs);
    if (existing.some((inv) => inv.fromPlayerId === sp.state.id)) {
      sp.send({ type: 'toast', text: `Trade request already pending for ${target.state.name}.`, tone: 'info' });
      return;
    }
    existing.push({
      fromPlayerId: sp.state.id,
      fromName: sp.state.name,
      fromLevel: sp.state.level,
      fromClassId: sp.state.classId,
      sentAt: nowMs
    });
    this.pendingTradeInvites.set(target.state.id, existing);

    sp.send({ type: 'toast', text: `Trade request sent to ${target.state.name}.`, tone: 'info' });
    target.send({
      type: 'toast',
      text: `${sp.state.name} (Lv.${sp.state.level}) wants to trade with you!`,
      tone: 'info'
    });
    this.sendZoneSnapshotToPlayer(target, nowMs);
  }

  private handleTradeRespond(sp: ServerPlayer, fromPlayerId: string, accept: boolean, nowMs: number): void {
    const existing = this.getPendingTradeInvites(sp.state.id, nowMs);
    const idx = existing.findIndex((inv) => inv.fromPlayerId === fromPlayerId);
    if (idx === -1) {
      sp.send({ type: 'toast', text: 'That trade request has expired.', tone: 'warning' });
      this.sendZoneSnapshotToPlayer(sp, nowMs);
      return;
    }
    existing.splice(idx, 1);
    if (existing.length > 0) this.pendingTradeInvites.set(sp.state.id, existing);
    else this.pendingTradeInvites.delete(sp.state.id);

    const requester = this.players.get(fromPlayerId);
    if (!accept) {
      if (requester) {
        requester.send({ type: 'toast', text: `${sp.state.name} declined your trade request.`, tone: 'info' });
      }
      this.sendZoneSnapshotToPlayer(sp, nowMs);
      return;
    }

    if (!requester) {
      sp.send({ type: 'toast', text: 'That hero is no longer online.', tone: 'warning' });
      this.sendZoneSnapshotToPlayer(sp, nowMs);
      return;
    }
    if (this.activeTradesByPlayer.has(sp.state.id) || this.activeTradesByPlayer.has(requester.state.id)) {
      sp.send({ type: 'toast', text: 'One of you is already in a trade.', tone: 'warning' });
      this.sendZoneSnapshotToPlayer(sp, nowMs);
      return;
    }
    const range = this.isTradeRangeValid(sp, requester);
    if (!range.ok) {
      sp.send({ type: 'toast', text: range.reason!, tone: 'warning' });
      this.sendZoneSnapshotToPlayer(sp, nowMs);
      return;
    }

    // Clear any mutual pending invite from sp -> requester too
    const reqInvites = this.pendingTradeInvites.get(requester.state.id);
    if (reqInvites) {
      const pruned = reqInvites.filter((inv) => inv.fromPlayerId !== sp.state.id);
      if (pruned.length > 0) this.pendingTradeInvites.set(requester.state.id, pruned);
      else this.pendingTradeInvites.delete(requester.state.id);
    }

    const session: ServerTradeSession = {
      id: `trd_${generateId().slice(0, 8)}`,
      zoneId: sp.state.zoneId,
      revision: 1,
      sideA: { playerId: requester.state.id, gold: 0, itemIds: [], locked: false, confirmed: false },
      sideB: { playerId: sp.state.id, gold: 0, itemIds: [], locked: false, confirmed: false },
      createdAt: nowMs
    };
    this.activeTradesByPlayer.set(requester.state.id, session);
    this.activeTradesByPlayer.set(sp.state.id, session);

    requester.send({ type: 'toast', text: `Trade opened with ${sp.state.name}!`, tone: 'success' });
    sp.send({ type: 'toast', text: `Trade opened with ${requester.state.name}!`, tone: 'success' });
    this.syncTradeParticipants(session, nowMs);
  }

  private handleTradeToggleItem(sp: ServerPlayer, itemId: string, nowMs: number): void {
    const session = this.activeTradesByPlayer.get(sp.state.id);
    if (!session) return;
    if (this.isQuestInventoryItemId(sp.state, itemId)) {
      sp.send({ type: 'toast', text: 'Quest items cannot be traded.', tone: 'warning' });
      return;
    }
    const item = sp.state.inventory.find((it) => it.id === itemId);
    if (!item) return;
    if (item.kind === 'quest') {
      sp.send({ type: 'toast', text: `${item.name} is a quest item and cannot be traded.`, tone: 'warning' });
      return;
    }
    if (item.locked) {
      sp.send({
        type: 'toast',
        text: `${item.name} is locked! Unlock it in your Bag before offering it in trade.`,
        tone: 'warning'
      });
      return;
    }
    const side = session.sideA.playerId === sp.state.id ? session.sideA : session.sideB;
    const existingIdx = side.itemIds.indexOf(itemId);
    if (existingIdx !== -1) {
      side.itemIds.splice(existingIdx, 1);
    } else {
      if (side.itemIds.length >= MAX_TRADE_ITEMS) {
        sp.send({ type: 'toast', text: `You can offer up to ${MAX_TRADE_ITEMS} items per trade.`, tone: 'warning' });
        return;
      }
      side.itemIds.push(itemId);
    }
    const hadLocks = session.sideA.locked || session.sideB.locked;
    this.resetTradeLocks(session);
    if (hadLocks) {
      const partnerId = session.sideA.playerId === sp.state.id ? session.sideB.playerId : session.sideA.playerId;
      this.players.get(partnerId)?.send({
        type: 'toast',
        text: `${sp.state.name} modified their offer — locks reset for safety.`,
        tone: 'info'
      });
    }
    this.syncTradeParticipants(session, nowMs);
  }

  private handleTradeSetGold(sp: ServerPlayer, rawGold: number, nowMs: number): void {
    const session = this.activeTradesByPlayer.get(sp.state.id);
    if (!session) return;
    const parsed = Math.floor(Number(rawGold) || 0);
    const clamped = Math.max(0, Math.min(sp.state.gold, parsed));
    const side = session.sideA.playerId === sp.state.id ? session.sideA : session.sideB;
    if (side.gold === clamped) {
      this.syncTradeParticipants(session, nowMs);
      return;
    }
    side.gold = clamped;
    const hadLocks = session.sideA.locked || session.sideB.locked;
    this.resetTradeLocks(session);
    if (hadLocks) {
      const partnerId = session.sideA.playerId === sp.state.id ? session.sideB.playerId : session.sideA.playerId;
      this.players.get(partnerId)?.send({
        type: 'toast',
        text: `${sp.state.name} changed their Gold offer — locks reset for safety.`,
        tone: 'info'
      });
    }
    this.syncTradeParticipants(session, nowMs);
  }

  private handleTradeLock(sp: ServerPlayer, nowMs: number): void {
    const session = this.activeTradesByPlayer.get(sp.state.id);
    if (!session) return;
    const side = session.sideA.playerId === sp.state.id ? session.sideA : session.sideB;

    if (side.locked) {
      // Allow unlocking offer cleanly (resets any confirmations)
      side.locked = false;
      side.lockedSnapshots = undefined;
      session.sideA.confirmed = false;
      session.sideB.confirmed = false;
      session.revision += 1;
      this.syncTradeParticipants(session, nowMs);
      return;
    }

    // Re-validate caller's offer before locking
    if (side.gold > sp.state.gold) {
      side.gold = sp.state.gold;
    }
    const lockedSnapshots: LockedTradeItemSnapshot[] = [];
    for (const itemId of side.itemIds) {
      const item = sp.state.inventory.find((it) => it.id === itemId);
      if (!item || item.locked || item.kind === 'quest') {
        sp.send({ type: 'toast', text: 'An offered item is no longer available or is locked.', tone: 'warning' });
        side.itemIds = side.itemIds.filter((id) => {
          const found = sp.state.inventory.find((it) => it.id === id);
          return Boolean(found && !found.locked && found.kind !== 'quest');
        });
        this.resetTradeLocks(session);
        this.syncTradeParticipants(session, nowMs);
        return;
      }
      lockedSnapshots.push({
        itemId: item.id,
        templateId: item.templateId,
        quantity: item.quantity,
        upgradeLevel: item.upgradeLevel
      });
    }

    side.locked = true;
    side.lockedSnapshots = lockedSnapshots;
    session.revision += 1;
    const partnerId = session.sideA.playerId === sp.state.id ? session.sideB.playerId : session.sideA.playerId;
    this.players.get(partnerId)?.send({
      type: 'toast',
      text: `${sp.state.name} locked their trade offer.`,
      tone: 'info'
    });
    this.syncTradeParticipants(session, nowMs);
  }

  private handleTradeConfirm(sp: ServerPlayer, nowMs: number): void {
    const session = this.activeTradesByPlayer.get(sp.state.id);
    if (!session) return;
    if (!session.sideA.locked || !session.sideB.locked) {
      sp.send({
        type: 'toast',
        text: 'Both heroes must Lock their offers before confirming the trade!',
        tone: 'warning'
      });
      return;
    }

    const totalOfferedAnything =
      session.sideA.gold > 0 ||
      session.sideB.gold > 0 ||
      session.sideA.itemIds.length > 0 ||
      session.sideB.itemIds.length > 0;
    if (!totalOfferedAnything) {
      sp.send({
        type: 'toast',
        text: 'Offer at least one item or some Gold before confirming.',
        tone: 'warning'
      });
      return;
    }

    const side = session.sideA.playerId === sp.state.id ? session.sideA : session.sideB;
    side.confirmed = true;

    if (!session.sideA.confirmed || !session.sideB.confirmed) {
      const partnerId = session.sideA.playerId === sp.state.id ? session.sideB.playerId : session.sideA.playerId;
      this.players.get(partnerId)?.send({
        type: 'toast',
        text: `${sp.state.name} confirmed the trade — tap Final Confirm to complete!`,
        tone: 'success'
      });
      this.syncTradeParticipants(session, nowMs);
      return;
    }

    // Both confirmed: perform atomic validation & swap!
    const spA = this.players.get(session.sideA.playerId);
    const spB = this.players.get(session.sideB.playerId);
    if (!spA || !spB || spA.state.zoneId !== session.zoneId || spB.state.zoneId !== session.zoneId) {
      this.cancelTradeForPlayer(sp.state.id, 'Participants are no longer in the same zone.', nowMs);
      return;
    }

    // 1. Validate gold sufficiency
    if (
      session.sideA.gold < 0 ||
      session.sideB.gold < 0 ||
      spA.state.gold < session.sideA.gold ||
      spB.state.gold < session.sideB.gold
    ) {
      this.resetTradeLocks(session);
      spA.send({ type: 'toast', text: 'Trade failed: insufficient Gold. Please re-verify offers.', tone: 'danger' });
      spB.send({ type: 'toast', text: 'Trade failed: insufficient Gold. Please re-verify offers.', tone: 'danger' });
      this.syncTradeParticipants(session, nowMs);
      return;
    }

    // 2. Validate item ownership, unlocked status, AND exact locked quantity/template/upgrade snapshot
    const validateSideOffer = (
      trader: ServerPlayer,
      offerSide: ServerTradeSide
    ): ItemInstance[] | null => {
      const snapMap = new Map((offerSide.lockedSnapshots ?? []).map((s) => [s.itemId, s]));
      if (snapMap.size !== offerSide.itemIds.length) return null;
      const resolved: ItemInstance[] = [];
      for (const id of offerSide.itemIds) {
        const item = trader.state.inventory.find((it) => it.id === id);
        const snap = snapMap.get(id);
        if (
          !item ||
          !snap ||
          item.locked ||
          item.kind === 'quest' ||
          item.templateId !== snap.templateId ||
          item.quantity !== snap.quantity ||
          item.upgradeLevel !== snap.upgradeLevel
        ) {
          return null;
        }
        resolved.push(item);
      }
      return resolved;
    };

    const offeredA = validateSideOffer(spA, session.sideA);
    if (!offeredA) {
      this.resetTradeLocks(session);
      spA.send({ type: 'toast', text: 'Trade failed: an offered item changed or is no longer available.', tone: 'danger' });
      spB.send({ type: 'toast', text: 'Trade failed: partner item changed since locking. Please re-verify.', tone: 'danger' });
      this.syncTradeParticipants(session, nowMs);
      return;
    }
    const offeredB = validateSideOffer(spB, session.sideB);
    if (!offeredB) {
      this.resetTradeLocks(session);
      spB.send({ type: 'toast', text: 'Trade failed: an offered item changed or is no longer available.', tone: 'danger' });
      spA.send({ type: 'toast', text: 'Trade failed: partner item changed since locking. Please re-verify.', tone: 'danger' });
      this.syncTradeParticipants(session, nowMs);
      return;
    }

    // 3. Dry-run inventory capacity on cloned inventories for BOTH heroes before committing
    const setA = new Set(session.sideA.itemIds);
    const setB = new Set(session.sideB.itemIds);
    const testStateA: PlayerState = {
      ...spA.state,
      inventory: structuredClone(spA.state.inventory.filter((it) => !setA.has(it.id)))
    };
    const testStateB: PlayerState = {
      ...spB.state,
      inventory: structuredClone(spB.state.inventory.filter((it) => !setB.has(it.id)))
    };

    for (const incoming of offeredB) {
      const copy: ItemInstance = { ...structuredClone(incoming), id: generateId(), locked: false };
      if (!this.addItemToInventory(testStateA, copy, false)) {
        session.sideA.confirmed = false;
        session.sideB.confirmed = false;
        const msg = `${spA.state.name}'s Bag is too full to receive all traded items!`;
        spA.send({ type: 'toast', text: msg, tone: 'warning' });
        spB.send({ type: 'toast', text: msg, tone: 'warning' });
        this.syncTradeParticipants(session, nowMs);
        return;
      }
    }
    for (const incoming of offeredA) {
      const copy: ItemInstance = { ...structuredClone(incoming), id: generateId(), locked: false };
      if (!this.addItemToInventory(testStateB, copy, false)) {
        session.sideA.confirmed = false;
        session.sideB.confirmed = false;
        const msg = `${spB.state.name}'s Bag is too full to receive all traded items!`;
        spA.send({ type: 'toast', text: msg, tone: 'warning' });
        spB.send({ type: 'toast', text: msg, tone: 'warning' });
        this.syncTradeParticipants(session, nowMs);
        return;
      }
    }

    // 4. Atomic Commit! (Traded items do not grant Collection Log credit.)
    spA.state.inventory = testStateA.inventory;
    spB.state.inventory = testStateB.inventory;
    spA.state.gold = spA.state.gold - session.sideA.gold + session.sideB.gold;
    spB.state.gold = spB.state.gold - session.sideB.gold + session.sideA.gold;

    this.persistPlayerEager(spA);
    this.persistPlayerEager(spB);
    this.activeTradesByPlayer.delete(spA.state.id);
    this.activeTradesByPlayer.delete(spB.state.id);

    const summarize = (gold: number, items: ItemInstance[]): string => {
      const parts: string[] = [];
      if (gold > 0) parts.push(`${gold}g`);
      if (items.length > 0) parts.push(`${items.length} item${items.length === 1 ? '' : 's'}`);
      return parts.length > 0 ? parts.join(' + ') : 'nothing';
    };

    spA.send({
      type: 'toast',
      text: `Trade complete with ${spB.state.name}! Received ${summarize(session.sideB.gold, offeredB)}.`,
      tone: 'success'
    });
    spB.send({
      type: 'toast',
      text: `Trade complete with ${spA.state.name}! Received ${summarize(session.sideA.gold, offeredA)}.`,
      tone: 'success'
    });

    this.emitEffect(session.zoneId, {
      kind: 'loot',
      fromX: spA.state.x,
      fromY: spA.state.y,
      toX: spB.state.x,
      toY: spB.state.y,
      text: 'TRADE COMPLETE!',
      color: '#facc15',
      timestamp: nowMs
    });

    this.sendZoneSnapshotToPlayer(spA, nowMs);
    this.sendZoneSnapshotToPlayer(spB, nowMs);
  }

  private cancelTradeForPlayer(playerId: string, reason: string, nowMs: number): void {
    const session = this.activeTradesByPlayer.get(playerId);
    if (!session) return;
    const idA = session.sideA.playerId;
    const idB = session.sideB.playerId;
    this.activeTradesByPlayer.delete(idA);
    this.activeTradesByPlayer.delete(idB);

    const spA = this.players.get(idA);
    const spB = this.players.get(idB);
    if (spA) {
      spA.send({ type: 'toast', text: `Trade canceled: ${reason}`, tone: 'info' });
      this.sendZoneSnapshotToPlayer(spA, nowMs);
    }
    if (spB) {
      spB.send({ type: 'toast', text: `Trade canceled: ${reason}`, tone: 'info' });
      this.sendZoneSnapshotToPlayer(spB, nowMs);
    }
  }

  private broadcastChat(message: ChatMessage): void {
    const senderSp = message.senderId ? this.players.get(message.senderId) : undefined;
    const senderName = senderSp?.state.name ?? message.sender.replace(/^\[[^\]]+\]\s*/, '');
    for (const sp of this.players.values()) {
      if (message.channel !== 'system' && senderName && this.isPlayerBlockedBy(sp.state, senderName)) {
        continue;
      }
      sp.send({ type: 'chat', message });
    }
  }

  private broadcastZoneToast(zoneId: string, text: string, tone: 'info' | 'success' | 'warning' | 'danger'): void {
    for (const sp of this.players.values()) {
      if (sp.state.zoneId === zoneId) {
        sp.send({ type: 'toast', text, tone });
      }
    }
  }

  private recomputeVitals(player: PlayerState, nowMs: number): void {
    const derived = computePlayerStats(player, nowMs);
    player.maxHp = derived.maxHp;
    player.maxMp = derived.maxMp;
    player.hp = Math.min(player.hp, player.maxHp);
    player.mp = Math.min(player.mp, player.maxMp);
  }

  private directionToward(ax: number, ay: number, bx: number, by: number): Direction {
    const dx = bx - ax;
    const dy = by - ay;
    if (Math.abs(dx) >= Math.abs(dy)) {
      return dx < 0 ? 'left' : 'right';
    }
    return dy < 0 ? 'up' : 'down';
  }

  private toPartySummary(p: PlayerState) {
    return {
      id: p.id,
      name: p.name,
      classId: p.classId,
      jobTier: getPlayerJobTier(p),
      subClass: p.subClass ?? null,
      level: p.level,
      hp: p.hp,
      maxHp: p.maxHp,
      zoneId: p.zoneId
    };
  }

  private listParties(): PartyState[] {
    for (const party of this.parties.values()) {
      party.members = party.members
        .map((m) => {
          const online = this.players.get(m.id);
          return online ? this.toPartySummary(online.state) : null;
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);
    }
    return Array.from(this.parties.values());
  }

  tick(nowMs = Date.now()): void {
    const rawDtSec = this.lastTickMs === 0 ? 0.05 : Math.max(0.005, (nowMs - this.lastTickMs) / 1000);
    const dtSec = Math.min(0.25, rawDtSec);
    const projDtSec = Math.min(1.2, rawDtSec);
    this.lastTickMs = nowMs;

    this.updateWorldBoss(nowMs);
    this.updateMiniWorldEvent(nowMs);
    this.tickPartyReadyChecks(nowMs);
    this.tickDuels(nowMs);
    this.sweepExpiredMarket(nowMs);

    const playersByZone = new Map<string, ServerPlayer[]>();
    const onlineByNameLower = new Map<string, ServerPlayer>();
    for (const sp of this.players.values()) {
      const zone = this.getZoneForPlayer(sp);
      this.tickPlayer(sp, zone, nowMs, dtSec);
      const zKey = sp.state.zoneId;
      let bucket = playersByZone.get(zKey);
      if (!bucket) {
        bucket = [];
        playersByZone.set(zKey, bucket);
      }
      bucket.push(sp);
      onlineByNameLower.set(sp.state.name.toLowerCase(), sp);
    }

    for (const zone of Array.from(this.zones.values())) {
      this.tickZone(zone, nowMs, dtSec, projDtSec, playersByZone.get(zone.id));
    }

    const parties = this.listParties();
    const partiesSig = JSON.stringify(parties);
    const guildDirectory = this.listGuildDirectory();
    const zoneBaseCache = new Map<string, ZoneSnapshot>();
    for (const sp of this.players.values()) {
      this.sendZoneSnapshotToPlayer(sp, nowMs, parties, {
        partiesSig,
        guildDirectory,
        zoneBaseCache,
        onlineByNameLower,
        playersByZone
      });
      const events = this.pendingZoneEffects.get(sp.state.zoneId);
      if (events && events.length > 0) {
        sp.send({ type: 'effects', events });
      }
    }
    this.pendingZoneEffects.clear();
  }

  private tickPlayer(sp: ServerPlayer, zone: ZoneRuntime, nowMs: number, dtSec: number): void {
    if (sp.state.buffs.length > 0) {
      sp.state.buffs = sp.state.buffs.filter((b) => b.expiresAt > nowMs);
    }
    if (sp.state.combatAction && nowMs >= sp.state.combatAction.endsAt) {
      sp.state.combatAction = null;
    }
    this.tickPendingBowShot(sp, zone, nowMs);
    this.tickAutoGoldPickup(sp, zone, nowMs);
    this.tickCompanionPet(sp, zone, nowMs);

    const stickActive = Math.hypot(sp.stickVx, sp.stickVy) >= 0.05;
    const isDashing = nowMs < sp.dashUntil && sp.dashSpeed > 0;
    const effectiveMoveSpeed = PLAYER_SPEED_TILES_PER_SEC * getPlayerMoveSpeedMultiplier(sp.state, nowMs);

    const prevX = sp.state.x;
    const prevY = sp.state.y;
    if (isDashing) {
      // Smooth Ranger Dodge Roll dash with continuous wall-sliding
      const moved = moveContinuous(
        zone.map,
        sp.state.x,
        sp.state.y,
        sp.dashVx,
        sp.dashVy,
        dtSec,
        sp.dashSpeed
      );
      sp.state.x = moved.x;
      sp.state.y = moved.y;
      sp.lastMoveAt = nowMs;
      this.tryAutoPickupAdjacent(sp, zone, nowMs);
      this.checkPortalStep(sp, zone, nowMs);
    } else {
      if (sp.pendingFrostWake) {
        sp.pendingFrostWake = false;
        this.triggerFrostWake(sp, zone, sp.state.x, sp.state.y, nowMs);
      }
      if (stickActive && effectiveMoveSpeed > 0.001) {
        const stickDtSec =
          sp.lastMoveStepMs > 0 && nowMs >= sp.lastMoveStepMs && nowMs - sp.lastMoveStepMs < dtSec * 1000
            ? (nowMs - sp.lastMoveStepMs) / 1000
            : dtSec;
        if (stickDtSec > 0) {
          const moved = moveContinuous(
            zone.map,
            sp.state.x,
            sp.state.y,
            sp.stickVx,
            sp.stickVy,
            stickDtSec,
            effectiveMoveSpeed
          );
          sp.state.x = moved.x;
          sp.state.y = moved.y;
        }
        sp.lastMoveAt = nowMs;
        sp.lastManualMoveAt = nowMs;
        this.tryAutoPickupAdjacent(sp, zone, nowMs);
        this.checkPortalStep(sp, zone, nowMs);
      } else if (sp.path.length > 0) {
        // Smooth continuous path following (for tapping distant monsters/NPCs/portals/nodes)
        let remaining = effectiveMoveSpeed * dtSec;
        while (remaining > 0 && sp.path.length > 0) {
          const next = sp.path[0];
          const dx = next.x - sp.state.x;
          const dy = next.y - sp.state.y;
          const dist = Math.hypot(dx, dy);
          if (dist <= 0.02) {
            sp.state.x = next.x;
            sp.state.y = next.y;
            sp.path.shift();
            continue;
          }
          this.setPlayerAim(sp, dx, dy);
          if (dist <= remaining) {
            sp.state.x = next.x;
            sp.state.y = next.y;
            remaining -= dist;
            sp.path.shift();
          } else {
            sp.state.x += (dx / dist) * remaining;
            sp.state.y += (dy / dist) * remaining;
            remaining = 0;
          }
        }
        sp.lastMoveAt = nowMs;
        this.tryAutoPickupAdjacent(sp, zone, nowMs);
        if (sp.path.length === 0) {
          this.checkPortalStep(sp, zone, nowMs);
        }
      }
    }
    if (sp.state.zoneId === zone.id) {
      sp.lastMoveStepMs = nowMs;
    }

    if (isTutorialZoneId(sp.state.zoneId)) {
      const moveDx = sp.state.x - prevX;
      const moveDy = sp.state.y - prevY;
      const stepDist = Math.hypot(moveDx, moveDy);
      if (stepDist > 0.01) {
        this.advanceTutorialProgress(sp, zone, { kind: 'move', tiles: stepDist, dx: moveDx, dy: moveDy }, nowMs);
      }
    }

    if (sp.pendingInteraction) {
      const pi = sp.pendingInteraction;
      if (pi.kind === 'npc') {
        const npc = zone.map.npcs.find((n) => n.id === pi.id);
        if (npc && chebyshevDistance(sp.state.x, sp.state.y, npc.x, npc.y) <= 2) {
          sp.pendingInteraction = null;
          sp.path = [];
          this.executeNpcInteraction(sp, npc, nowMs);
        }
      } else if (pi.kind === 'obelisk') {
        const ob = zone.obelisks.find((o) => o.id === pi.id);
        if (ob && chebyshevDistance(sp.state.x, sp.state.y, ob.x, ob.y) <= 2) {
          sp.pendingInteraction = null;
          sp.path = [];
          this.executeObeliskInteraction(sp, zone, ob, nowMs);
        }
      } else if (pi.kind === 'shrine') {
        const shrine = zone.shrines.find((s) => s.id === pi.id);
        if (!shrine || shrine.used) {
          sp.pendingInteraction = null;
        } else if (chebyshevDistance(sp.state.x, sp.state.y, shrine.x, shrine.y) <= 2.3) {
          sp.pendingInteraction = null;
          sp.path = [];
          this.executeShrineInteraction(sp, zone, shrine, nowMs);
        }
      } else if (pi.kind === 'node') {
        const node = zone.resourceNodes.find((n) => n.id === pi.id);
        if (!node) {
          sp.pendingInteraction = null;
        } else {
          const reach = getResourceNodeInteractRange(node.kind);
          const distToNode = Math.hypot(sp.state.x - node.x, sp.state.y - node.y);
          const hasFlushDest =
            (isCloseGatherNodeKind(node.kind) || node.kind === 'fishing_spot') &&
            typeof pi.destX === 'number' &&
            typeof pi.destY === 'number';
          const arrivedAtFlush =
            hasFlushDest &&
            Math.hypot(sp.state.x - pi.destX!, sp.state.y - pi.destY!) <= (node.kind === 'fishing_spot' ? 0.25 : 0.18);
          if (
            arrivedAtFlush ||
            (!hasFlushDest && distToNode <= reach) ||
            (sp.path.length === 0 &&
              (hasFlushDest
                ? isAtCleanResourceGatherSpot(zone.map, node, sp.state.x, sp.state.y) || distToNode <= reach
                : distToNode <= reach))
          ) {
            sp.pendingInteraction = null;
            sp.path = [];
            this.executeNodeInteraction(sp, zone, node, nowMs);
          } else if (sp.path.length === 0) {
            sp.pendingInteraction = null;
          }
        }
      } else if (pi.kind === 'portal') {
        const portal = zone.map.portals.find((p) => p.id === pi.id);
        if (portal && (isPointInPortal(sp.state.x, sp.state.y, portal) || distanceToPortal(sp.state.x, sp.state.y, portal) <= 1.8)) {
          sp.pendingInteraction = null;
          sp.path = [];
          if (this.checkPortalAccess(sp, portal, nowMs, true)) {
            this.teleportPlayer(sp, portal.targetZoneId, portal.targetX, portal.targetY, nowMs);
          }
          return;
        }
      } else if (pi.kind === 'loot') {
        const loot = zone.loot.get(pi.id);
        if (!loot) {
          sp.pendingInteraction = null;
        } else if (chebyshevDistance(sp.state.x, sp.state.y, loot.x, loot.y) <= 2) {
          sp.pendingInteraction = null;
          sp.path = [];
          this.collectLoot(sp, zone, loot, nowMs, true);
        }
      } else if (pi.kind === 'pq_chest') {
        const chest = zone.pqBonusChests.find((c) => c.id === pi.id);
        if (!chest || chest.opened) {
          sp.pendingInteraction = null;
        } else if (chebyshevDistance(sp.state.x, sp.state.y, chest.x, chest.y) <= 2.3) {
          sp.pendingInteraction = null;
          sp.path = [];
          this.executePqOpenChest(sp, zone, chest, nowMs);
        }
      }
    }

    // Active gathering cadence across Woodcutting, Mining, Herblore, and Runecrafting
    if (sp.woodcutSession && nowMs >= sp.woodcutSession.nextChopAt) {
      const sess = sp.woodcutSession;
      const node = zone.resourceNodes.find((n) => n.id === sess.nodeId);
      if (!node || node.depletedUntil > nowMs || node.hp <= 0 || Math.hypot(sp.state.x - node.x, sp.state.y - node.y) > 1.85) {
        this.cancelActiveSkilling(sp, true);
      } else {
        const skillLvl =
          sess.mode === 'mining'
            ? sp.state.skills.mining.level
            : sess.mode === 'herblore'
              ? sp.state.skills.herblore.level
              : sess.mode === 'runecrafting'
                ? sp.state.skills.runecrafting.level
                : sp.state.skills.woodcutting.level;
        let strike = rollGatherStrikeOutcome(sess.mode, skillLvl, sess.axeTier, sess.reqLevel, this.rng);
        const maxConsecutiveGlances = sess.mode === 'woodcutting' ? 21 : sess.mode === 'mining' ? 12 : 3;
        if (strike.outcome === 'glance' && sess.consecutiveGlances >= maxConsecutiveGlances) {
          const pityProfile = computeGatherMasteryProfile(sess.mode, skillLvl, sess.axeTier, sess.reqLevel);
          const pityRng = Math.min(0.96, Math.max(0.5, pityProfile.glanceChance + 0.015));
          strike = rollGatherStrikeOutcome(sess.mode, skillLvl, sess.axeTier, sess.reqLevel, () => pityRng);
        }
        sess.consecutiveGlances = strike.outcome === 'glance' ? sess.consecutiveGlances + 1 : 0;
        sess.nextChopAt = nowMs + rollGatherIntervalJitter(sess.chopIntervalMs, strike.outcome, this.rng, sess.mode);
        this.applyTreeChop(sp, zone, node, strike.damage, strike.outcome === 'heavy', nowMs, strike);
      }
    }

    // Active timed AFK station crafting queues (Cooking, Smithing, Herblore Brew, Runecrafting Imbue)
    if (sp.craftSession) {
      if (Math.hypot(sp.state.x - sp.craftSession.stationX, sp.state.y - sp.craftSession.stationY) > 4.6) {
        this.cancelActiveSkilling(sp, true);
      } else if (nowMs >= sp.craftSession.nextCompleteAt) {
        this.completeStationCraftStep(sp, zone, nowMs);
      }
    }

    // Expire timed skilling animations (Cooking, Smithing, Herblore Brew, Runecrafting Imbue)
    if (
      !sp.fishingSession &&
      !sp.woodcutSession &&
      !sp.craftSession &&
      typeof sp.state.skillAnimUntil === 'number' &&
      nowMs >= sp.state.skillAnimUntil
    ) {
      sp.state.activeSkill = null;
      sp.state.skillNodeId = null;
      sp.state.skillTargetX = undefined;
      sp.state.skillTargetY = undefined;
      sp.state.skillAnimStartedAt = undefined;
      sp.state.skillAnimUntil = undefined;
      sp.state.skillAnimVariant = null;
      sp.state.skillActivityLabel = null;
      sp.state.skillActivityIcon = null;
      sp.state.skillBatchIndex = null;
      sp.state.skillBatchTotal = null;
      sp.state.skillToolTemplateId = null;
      sp.state.skillToolDrawUntil = undefined;
    }

    // Basic Attack System:
    // - Holding & dragging ATK activates decoupled 360-degree analog aim (manualAimActive), letting you move and aim independently
    // - Single press/click targets the enemy and fires ONE basic attack (sword swing / fireball / arrow), then stops
    // - Stationary hold on ATK / Space or holding click/touch on an enemy keeps attacking that target on cooldown
    // - Projectiles travel at finite speed and can miss if the enemy moves out of the path!
    if (sp.state.activeMountId) {
      sp.attackHeld = false;
      sp.pendingAttack = false;
      sp.pendingAttackExpiresAt = 0;
      sp.manualAimActive = false;
      sp.state.isAttacking = false;
    } else if (sp.manualAimActive) {
      const stats = computePlayerStats(sp.state, nowMs);
      const maxKeepTargetDist = Math.max(stats.attackRange + 6, 12);
      if (sp.state.targetId) {
        const curMon = zone.monsters.get(sp.state.targetId);
        if (!curMon || curMon.hp <= 0 || Math.hypot(curMon.x - sp.state.x, curMon.y - sp.state.y) > maxKeepTargetDist) {
          sp.state.targetId = null;
        }
      }
      sp.path = [];
      sp.state.isAttacking = true;
      this.setPlayerAim(sp, sp.manualAimX, sp.manualAimY);

      const mainSpellManual = !stats.isHoldingSkillingTool ? getEffectiveMainSpell(sp.state) : null;
      const mainSpellManualReady = Boolean(
        mainSpellManual &&
          nowMs >= (sp.state.spellCooldowns[mainSpellManual.id] ?? 0) &&
          sp.state.mp >= mainSpellManual.mpCost
      );
      const effAtkCdMs = mainSpellManualReady
        ? Math.min(getEffectiveAttackCooldownMs(sp.state, stats.attackCooldownMs, sp.comboStep), 220)
        : getEffectiveAttackCooldownMs(sp.state, stats.attackCooldownMs, sp.comboStep);
      if (!isDashing && nowMs - sp.state.lastAttackAt >= effAtkCdMs) {
        this.executeBasicAttack(sp, zone, sp.manualAimX, sp.manualAimY, null, stickActive, nowMs);
      }
    } else if (sp.state.targetId) {
      const mon = zone.monsters.get(sp.state.targetId);
      if (!mon || mon.hp <= 0) {
        this.clearTarget(sp);
      } else {
        const stats = computePlayerStats(sp.state, nowMs);
        const mainSpellTarget = !stats.isHoldingSkillingTool ? getEffectiveMainSpell(sp.state) : null;
        const mainSpellTargetReady = Boolean(
          mainSpellTarget &&
            nowMs >= (sp.state.spellCooldowns[mainSpellTarget.id] ?? 0) &&
            sp.state.mp >= mainSpellTarget.mpCost
        );
        const effectiveRange = mainSpellTargetReady && mainSpellTarget
          ? Math.max(
              stats.attackRange,
              mainSpellTarget.range > 0 ? mainSpellTarget.range : mainSpellTarget.aoeRadius
            )
          : stats.attackRange;
        const dx = mon.x - sp.state.x;
        const dy = mon.y - sp.state.y;
        const dist = Math.hypot(dx, dy);
        const inRange = dist <= effectiveRange;
        const maxKeepTargetDist = Math.max(effectiveRange + 6, 12);

        // Expire stale single-tap input buffer if player isn't walking an approach path
        if (sp.pendingAttack && !sp.attackHeld && sp.path.length === 0 && nowMs > sp.pendingAttackExpiresAt) {
          sp.pendingAttack = false;
          sp.pendingAttackExpiresAt = 0;
        }

        if (!inRange) {
          sp.state.isAttacking = false;
          if (dist > maxKeepTargetDist && !sp.attackHeld && sp.path.length === 0) {
            this.clearTarget(sp);
          } else if (sp.path.length === 0 && !stickActive && !sp.attackHeld) {
            sp.pendingAttack = false;
            sp.pendingAttackExpiresAt = 0;
          }
        } else {
          // Arrived in range (or already in range): cancel any initial approach path
          sp.path = [];

          const wantsAttack = sp.attackHeld || sp.pendingAttack;
          if (!wantsAttack) {
            sp.state.isAttacking = false;
          } else {
            sp.state.isAttacking = sp.attackHeld;

            const effAtkCdMs = mainSpellTargetReady
              ? Math.min(getEffectiveAttackCooldownMs(sp.state, stats.attackCooldownMs, sp.comboStep), 220)
              : getEffectiveAttackCooldownMs(sp.state, stats.attackCooldownMs, sp.comboStep);
            if (!isDashing && nowMs - sp.state.lastAttackAt >= effAtkCdMs) {
              const dirLen = Math.max(0.001, dist);
              this.executeBasicAttack(sp, zone, dx / dirLen, dy / dirLen, mon, stickActive, nowMs);
            }
          }
        }
      }
    }

    if (sp.state.deathRecap || sp.state.hp <= 0) {
      return;
    }

    if (nowMs - sp.lastRegenAt >= 2000) {
      sp.lastRegenAt = nowMs;
      const inSafe = zone.map.isSafeZone;
      const onTutorial = isTutorialZoneId(zone.id);
      const outOfCombat = nowMs - sp.lastCombatAt > 4500;
      if (inSafe || outOfCombat || onTutorial) {
        const hpTick = inSafe ? Math.ceil(sp.state.maxHp * 0.14) : Math.ceil(sp.state.maxHp * 0.04);
        const mpTick = inSafe || onTutorial ? Math.ceil(sp.state.maxMp * 0.18) : Math.ceil(sp.state.maxMp * 0.07);
        sp.state.hp = Math.min(sp.state.maxHp, sp.state.hp + hpTick);
        sp.state.mp = Math.min(sp.state.maxMp, sp.state.mp + mpTick);
      }
      // Food/Aura HP Regeneration + VIT/Paladin Holy Aura passive regen tick even during combat!
      const foodRegen = sp.state.buffs.reduce(
        (sum, b) => (b.expiresAt > nowMs && b.hpRegenPerTick ? sum + b.hpRegenPerTick : sum),
        0
      );
      const passiveRegen = computePlayerStats(sp.state, nowMs).passiveHpRegen;
      const combatRegen = foodRegen + passiveRegen;
      if (combatRegen > 0 && sp.state.hp < sp.state.maxHp) {
        sp.state.hp = Math.min(sp.state.maxHp, sp.state.hp + combatRegen);
        this.emitEffect(zone.id, {
          kind: 'heal',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: sp.state.x,
          toY: sp.state.y,
          value: combatRegen,
          text: `+${combatRegen}`,
          color: '#7ef0a6',
          timestamp: nowMs
        });
      }

      // Buff/Aura MP Regeneration tick (e.g. Arcane Brilliance, Starlight Well)
      const buffMpRegen = sp.state.buffs.reduce(
        (sum, b) => (b.expiresAt > nowMs && b.mpRegenPerTick ? sum + b.mpRegenPerTick : sum),
        0
      );
      if (buffMpRegen > 0 && sp.state.mp < sp.state.maxMp) {
        sp.state.mp = Math.min(sp.state.maxMp, sp.state.mp + buffMpRegen);
      }

      // Negative status effect Damage-over-Time ticks (Poison, Burn, etc.)
      for (const b of sp.state.buffs) {
        if (b.expiresAt <= nowMs || b.kind !== 'debuff' || !b.dotDamagePerTick || b.dotDamagePerTick <= 0) {
          continue;
        }
        const dotDmg = Math.max(1, Math.round(b.dotDamagePerTick));
        sp.state.hp = Math.max(0, sp.state.hp - dotDmg);
        const isPoison = b.iconKey === 'poison' || b.id.includes('poison');
        this.recordIncomingHit(sp, b.name || (isPoison ? 'Venom Poison' : 'Searing Burn'), dotDmg, 'dot', nowMs);
        this.emitEffect(zone.id, {
          kind: 'damage',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: sp.state.x,
          toY: sp.state.y,
          value: dotDmg,
          text: `-${dotDmg} ${isPoison ? 'POISON' : 'BURN'}`,
          color: isPoison ? '#4ade80' : '#fb923c',
          timestamp: nowMs
        });
        if (sp.state.hp <= 0) {
          this.handlePlayerDefeat(sp, nowMs, b.name || (isPoison ? 'Venom Poison' : 'Searing Burn'));
          break;
        }
      }
    }
  }

  private executeBasicAttack(
    sp: ServerPlayer,
    zone: ZoneRuntime,
    tx: number,
    ty: number,
    explicitMon: ServerMonster | null,
    stickActive: boolean,
    nowMs: number
  ): void {
    const stats = computePlayerStats(sp.state, nowMs);
    // Flexible Main Attack Button + Smart Auto-Fallback:
    // If an offensive/spammable spell is slotted on the Big Red Main Button and is off cooldown with enough MP,
    // fire it directly along your aim vector; otherwise seamlessly weave your free 0-MP weapon swing!
    const mainSpell = !stats.isHoldingSkillingTool ? getEffectiveMainSpell(sp.state) : null;
    if (mainSpell) {
      const readyAt = sp.state.spellCooldowns[mainSpell.id] ?? 0;
      const hasCatalyst = this.hasSpellCatalyst(sp.state, mainSpell);
      const hasArrowIfNeeded =
        !doesSpellConsumeArrow(mainSpell) ||
        !this.isRealBowEquipped(sp.state, stats) ||
        this.hasEquippedOrBagArrows(sp.state);
      if (nowMs >= readyAt && sp.state.mp >= mainSpell.mpCost && hasCatalyst && hasArrowIfNeeded) {
        sp.state.lastAttackAt = nowMs;
        sp.pendingAttack = false;
        sp.pendingAttackExpiresAt = 0;
        this.handleCastSpell(sp, mainSpell.id, nowMs, tx, ty);
        return;
      }
    }

    const basicAtk = getEffectiveBasicAttack(sp.state);
    if (basicAtk.mode === 'projectile' && !stats.isHoldingSkillingTool && this.isRealBowEquipped(sp.state, stats)) {
      if (!this.consumeBowmanArrow(sp, stats, nowMs)) {
        sp.pendingAttack = false;
        sp.pendingAttackExpiresAt = 0;
        return;
      }
    }
    sp.state.lastAttackAt = nowMs;
    sp.pendingAttack = false;
    sp.pendingAttackExpiresAt = 0;
    sp.state.attackAnimUntil = nowMs + (stats.isUnarmed ? 250 : 280);
    sp.state.attackDirX = tx;
    sp.state.attackDirY = ty;
    if (sp.manualAimActive || !stickActive) {
      this.setPlayerAim(sp, tx, ty);
    }

    const comboCycleLen = basicAtk.id === 'basic_berserker_cleave' ? 2 : 3;
    const nextComboIdx = nowMs <= sp.comboExpiresAt ? (sp.comboStep + 1) % comboCycleLen : 0;
    sp.comboStep = nextComboIdx;
    sp.comboExpiresAt = nowMs + COMBAT_COMBO_RESET_MS;
    const basicProfile = getBasicAttackFeelProfile(
      sp.state,
      basicAtk.mode === 'melee' ? 'melee' : 'projectile',
      stats.isHoldingSkillingTool,
      nextComboIdx,
      getEffectiveCombatFeel(sp.state),
      basicAtk.id
    );
    const adjustedProfile =
      basicProfile && basicProfile.kind === 'bow_draw'
        ? (() => {
            const maxWindup = Math.max(140, stats.attackCooldownMs - 110);
            const windupMs = Math.min(basicProfile.windupMs, maxWindup);
            const durationMs = Math.max(windupMs + 140, Math.min(basicProfile.durationMs, stats.attackCooldownMs - 20));
            return { ...basicProfile, windupMs, durationMs };
          })()
        : basicProfile;
    const combatAction = this.startCombatAction(sp, zone, adjustedProfile, tx, ty, nowMs, {
      comboStep: nextComboIdx + 1,
      spellId: basicAtk.id
    });

    if (basicAtk.mode === 'melee' || stats.isHoldingSkillingTool) {
      // Short-range melee swing arc (Knight Main Attack or any class swinging an equipped skilling tool!)
      const maxTargets = stats.isHoldingSkillingTool ? 1 : Math.max(1, basicAtk.cleaveTargets ?? 1);
      const hitList: ServerMonster[] = [];
      if (explicitMon && explicitMon.hp > 0) {
        const dist = Math.hypot(explicitMon.x - sp.state.x, explicitMon.y - sp.state.y);
        if (dist <= stats.attackRange + (explicitMon.isBoss ? 0.45 : 0.25)) {
          hitList.push(explicitMon);
        }
      }
      if (hitList.length < maxTargets) {
        const candidates: Array<{ mon: ServerMonster; dist: number }> = [];
        for (const mon of zone.monsters.values()) {
          if (mon.hp <= 0 || hitList.includes(mon)) continue;
          const mdx = mon.x - sp.state.x;
          const mdy = mon.y - sp.state.y;
          const dist = Math.hypot(mdx, mdy);
          const reach = stats.attackRange + (mon.isBoss ? 0.45 : 0.35);
          if (dist > reach) continue;
          const dot = dist <= 0.001 ? 1 : (mdx / dist) * tx + (mdy / dist) * ty;
          if (dist > 0.85 && dot < (basicAtk.id === 'basic_berserker_cleave' ? 0.12 : 0.35)) continue;
          candidates.push({ mon, dist });
        }
        candidates.sort((a, b) => a.dist - b.dist);
        for (const c of candidates) {
          if (hitList.length >= maxTargets) break;
          hitList.push(c.mon);
        }
      }

      const primaryMon = hitList[0] ?? null;
      const slashColor = stats.isHoldingSkillingTool ? '#d6b88d' : basicAtk.color;
      this.emitEffect(zone.id, {
        kind: 'slash',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: primaryMon ? primaryMon.x : sp.state.x + tx * stats.attackRange,
        toY: primaryMon ? primaryMon.y : sp.state.y + ty * stats.attackRange,
        angle: Math.atan2(ty, tx),
        radius: stats.attackRange,
        color: slashColor,
        sourcePlayerId: sp.state.id,
        actionKind: combatAction?.kind,
        spellId: basicAtk.id,
        comboStep: nextComboIdx + 1,
        timestamp: nowMs
      });

      if (hitList.length > 0) {
        if (sp.manualAimActive && primaryMon) {
          sp.state.targetId = primaryMon.id;
        }
        const dmgMult = stats.isHoldingSkillingTool ? 1 : basicAtk.powerMultiplier;
        const extraCrit = stats.isHoldingSkillingTool ? 0 : basicAtk.extraCrit ?? 0;
        let landedAny = false;
        for (const mon of hitList) {
          const dealt = this.applyDamageToMonster(
            sp,
            zone,
            mon,
            dmgMult,
            extraCrit,
            stats.isHoldingSkillingTool ? '#f5efe6' : basicAtk.color,
            nowMs,
            false,
            stickActive
          );
          if (dealt > 0) landedAny = true;
        }
        if (landedAny && !stats.isHoldingSkillingTool && basicAtk.onHitHeal) {
          const healAmt = Math.max(1, Math.round(basicAtk.onHitHeal * (1 + stats.healPowerPct)));
          sp.state.hp = Math.min(sp.state.maxHp, sp.state.hp + healAmt);
          this.emitEffect(zone.id, {
            kind: 'heal',
            fromX: sp.state.x,
            fromY: sp.state.y,
            toX: sp.state.x,
            toY: sp.state.y,
            value: healAmt,
            text: `+${healAmt}`,
            color: '#fef08a',
            timestamp: nowMs
          });
        }
      } else {
        this.tryApplyDuelMeleeHit(sp, zone, tx, ty, stats.attackRange, nowMs);
      }
      return;
    }

    // Projectile Main Attack (Wizard Toy Wand Spark / Arcane Firebolt / Solar Flare / Glacier Shard,
    // or Bowman Slingshot Shot / Swift Arrow / Deadeye Arrow / Sylvan Twin-Shot!)
    const isWeightyFeel = getEffectiveCombatFeel(sp.state).mode === 'weighty';
    const weightyProjMult = isWeightyFeel ? 0.82 : 1;
    const speed = (basicAtk.projectileSpeed ?? 12.2) * weightyProjMult;
    const style = basicAtk.projectileStyle ?? 'bolt';
    const radius = basicAtk.projectileRadius ?? 0.4;
    const maxRange = stats.attackRange + (sp.state.classId === 'wizard' ? 1.2 : 1.4);
    const shotCount = Math.max(1, basicAtk.multiShotCount ?? 1);

    // In New Combat Feel mode, Bowman visibly draws the bowstring (filling the draw bar) and releases
    // straight from the bow tip on full draw (100%), while live-tracking aim and remaining dodge-cancelable!
    if (isWeightyFeel && combatAction?.kind === 'bow_draw' && combatAction.windupMs > 0) {
      sp.pendingBowShot = {
        zoneId: zone.id,
        fireAt: nowMs + combatAction.windupMs,
        tx,
        ty,
        speed,
        style,
        radius,
        maxRange,
        shotCount,
        color: basicAtk.color,
        powerMultiplier: basicAtk.powerMultiplier,
        extraCrit: basicAtk.extraCrit ?? 0,
        pierce: Boolean(basicAtk.pierce),
        explodeAoeRadius: basicAtk.splashRadius ? basicAtk.splashRadius + stats.aoeRadiusBonus * 0.4 : undefined,
        explodeColor: basicAtk.splashRadius ? basicAtk.color : undefined,
        onHitShield: basicAtk.onHitShield,
        targetId: explicitMon?.id ?? sp.state.targetId ?? null
      };
      return;
    }

    this.firePlayerBasicProjectiles(
      sp,
      zone,
      {
        zoneId: zone.id,
        fireAt: nowMs,
        tx,
        ty,
        speed,
        style,
        radius,
        maxRange,
        shotCount,
        color: basicAtk.color,
        powerMultiplier: basicAtk.powerMultiplier,
        extraCrit: basicAtk.extraCrit ?? 0,
        pierce: Boolean(basicAtk.pierce),
        explodeAoeRadius: basicAtk.splashRadius ? basicAtk.splashRadius + stats.aoeRadiusBonus * 0.4 : undefined,
        explodeColor: basicAtk.splashRadius ? basicAtk.color : undefined,
        onHitShield: basicAtk.onHitShield,
        targetId: null
      },
      nowMs
    );
  }

  private tickPendingBowShot(sp: ServerPlayer, zone: ZoneRuntime, nowMs: number): void {
    const pending = sp.pendingBowShot;
    if (!pending) return;
    if (sp.state.hp <= 0 || sp.state.zoneId !== pending.zoneId) {
      sp.pendingBowShot = null;
      return;
    }

    // Smoothly track live manual aim (or moving locked target) while the Bowman draws back!
    if (sp.manualAimActive) {
      const mLen = Math.hypot(sp.manualAimX, sp.manualAimY);
      if (mLen > 0.1) {
        pending.tx = sp.manualAimX / mLen;
        pending.ty = sp.manualAimY / mLen;
      }
    } else if (pending.targetId) {
      const targetMon = zone.monsters.get(pending.targetId);
      if (targetMon && targetMon.hp > 0) {
        const dx = targetMon.x - sp.state.x;
        const dy = targetMon.y - sp.state.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.05 && dist <= pending.maxRange + 1.5) {
          pending.tx = dx / dist;
          pending.ty = dy / dist;
        }
      }
    }

    sp.state.attackDirX = pending.tx;
    sp.state.attackDirY = pending.ty;
    if (sp.state.combatAction && sp.state.combatAction.kind === 'bow_draw') {
      sp.state.combatAction.dirX = pending.tx;
      sp.state.combatAction.dirY = pending.ty;
    }
    this.setPlayerAim(sp, pending.tx, pending.ty);

    if (nowMs >= pending.fireAt) {
      sp.pendingBowShot = null;
      this.firePlayerBasicProjectiles(sp, zone, pending, nowMs);
    }
  }

  private firePlayerBasicProjectiles(
    sp: ServerPlayer,
    zone: ZoneRuntime,
    shot: PendingBowShot,
    nowMs: number
  ): void {
    const perpX = -shot.ty;
    const perpY = shot.tx;
    const muzzleDist = shot.style === 'arrow' ? 0.44 : 0.4;
    for (let i = 0; i < shot.shotCount; i++) {
      const lateral = shot.shotCount === 1 ? 0 : (i / (shot.shotCount - 1) - 0.5) * 0.46;
      const proj = this.spawnProjectile(zone, {
        ownerKind: 'player',
        ownerId: sp.state.id,
        x: sp.state.x + shot.tx * muzzleDist + perpX * lateral,
        y: sp.state.y + shot.ty * muzzleDist + perpY * lateral,
        vx: shot.tx * shot.speed,
        vy: shot.ty * shot.speed,
        radius: shot.radius,
        style: shot.style,
        color: shot.color,
        maxRange: shot.maxRange,
        powerMultiplier: shot.powerMultiplier,
        extraCrit: shot.extraCrit,
        attackPower: 0,
        pierce: shot.pierce,
        explodeAoeRadius: shot.explodeAoeRadius,
        explodeColor: shot.explodeColor,
        onHitShield: shot.onHitShield
      });
      this.stepSingleProjectile(zone, proj, 0.02, nowMs);
    }
  }

  private stepSingleProjectile(
    zone: ZoneRuntime,
    proj: ServerProjectile,
    stepSec: number,
    nowMs: number,
    zonePlayers?: ServerPlayer[]
  ): boolean {
    const moveX = proj.vx * stepSec;
    const moveY = proj.vy * stepSec;
    proj.x += moveX;
    proj.y += moveY;
    proj.traveled += Math.hypot(moveX, moveY);

    if (proj.traveled >= proj.maxRange || this.isProjectileWallBlocked(zone.map, proj.x, proj.y)) {
      if (proj.ownerKind === 'player' && proj.explodeAoeRadius) {
        this.detonatePlayerProjectileAoe(zone, proj, nowMs);
      }
      zone.projectiles.delete(proj.id);
      return false;
    }

    if (proj.ownerKind === 'player') {
      const ownerSp = this.players.get(proj.ownerId);
      if (!ownerSp || ownerSp.state.zoneId !== zone.id) {
        zone.projectiles.delete(proj.id);
        return false;
      }
      if (this.tryApplyDuelProjectileHit(ownerSp, zone, proj, nowMs)) {
        zone.projectiles.delete(proj.id);
        return false;
      }
      for (const mon of zone.monsters.values()) {
        if (mon.hp <= 0 || proj.hitIds.has(mon.id)) continue;
        const hitDist = proj.radius + (mon.isBoss ? 0.68 : 0.48);
        if (Math.hypot(proj.x - mon.x, proj.y - mon.y) <= hitDist) {
          proj.hitIds.add(mon.id);
          if (proj.burstOnHitRadius) {
            const bRadius = proj.burstOnHitRadius;
            const bColor = proj.burstOnHitColor ?? proj.color;
            const bMult = proj.burstOnHitMultiplier ?? proj.powerMultiplier;
            this.emitEffect(zone.id, {
              kind: 'aoe',
              fromX: mon.x,
              fromY: mon.y,
              toX: mon.x,
              toY: mon.y,
              radius: bRadius,
              color: bColor,
              sourcePlayerId: proj.ownerId,
              spellId: proj.spellId ?? proj.sourceSpellId,
              mutatorId: proj.mutatorId,
              timestamp: nowMs
            });
            for (const other of zone.monsters.values()) {
              if (other.hp <= 0) continue;
              if (Math.hypot(other.x - mon.x, other.y - mon.y) <= bRadius + (other.isBoss ? 0.5 : 0.25)) {
                this.applyDamageToMonster(
                  ownerSp,
                  zone,
                  other,
                  bMult,
                  proj.extraCrit,
                  bColor,
                  nowMs,
                  false,
                  true,
                  false,
                  proj.sourceSpellId
                );
              }
            }
            if (!proj.pierce) {
              zone.projectiles.delete(proj.id);
              return false;
            }
            continue;
          }
          if (proj.explodeAoeRadius) {
            this.detonatePlayerProjectileAoe(zone, proj, nowMs);
            zone.projectiles.delete(proj.id);
            return false;
          }
          if (ownerSp.manualAimActive) {
            ownerSp.state.targetId = mon.id;
          }
          const dealt = this.applyDamageToMonster(
            ownerSp,
            zone,
            mon,
            proj.powerMultiplier,
            proj.extraCrit,
            proj.color,
            nowMs,
            false,
            true,
            false,
            proj.sourceSpellId
          );
          if (dealt > 0 && proj.onHitShield) {
            const ownerStats = computePlayerStats(ownerSp.state, nowMs);
            const wardGain = Math.max(1, Math.round(proj.onHitShield * (1 + ownerStats.shieldPowerPct)));
            ownerSp.state.shieldHp = Math.min(ownerStats.maxHp, ownerSp.state.shieldHp + wardGain);
          }
          if (!proj.pierce) {
            zone.projectiles.delete(proj.id);
            return false;
          }
        }
      }
      return true;
    }

    // Enemy projectile -> check collision against live players in this zone
    const targets = zonePlayers ?? Array.from(this.players.values()).filter((p) => p.state.zoneId === zone.id);
    const sourceMon = zone.monsters.get(proj.ownerId);
    for (const sp of targets) {
      if (proj.hitIds.has(sp.state.id)) continue;
      if (Math.hypot(proj.x - sp.state.x, proj.y - sp.state.y) <= proj.radius + 0.34) {
        // Invulnerability frames (Ranger Dodge Roll / Wizard Arcane Blink) let bullets pass harmlessly through!
        if (nowMs < sp.state.invulnUntil) {
          proj.hitIds.add(sp.state.id);
          this.emitEffect(zone.id, {
            kind: 'dodge',
            fromX: proj.x,
            fromY: proj.y,
            toX: sp.state.x,
            toY: sp.state.y,
            text: 'DODGED!',
            color: '#6ee7b7',
            timestamp: nowMs
          });
          continue;
        }
        // Knight Shield Block completely intercepts and destroys incoming enemy projectiles!
        if (nowMs < sp.state.blockUntil) {
          const isRiposte = hasMutator(sp.state, 'kn_mut_block_riposte');
          this.emitEffect(zone.id, {
            kind: 'block',
            fromX: proj.x,
            fromY: proj.y,
            toX: sp.state.x,
            toY: sp.state.y,
            text: isRiposte ? 'RIPOSTE!' : 'BLOCKED!',
            color: isRiposte ? '#ffcf66' : '#6bb8ff',
            timestamp: nowMs
          });
          if (isRiposte) {
            const tx = sourceMon ? sourceMon.x - sp.state.x : -proj.vx;
            const ty = sourceMon ? sourceMon.y - sp.state.y : -proj.vy;
            const len = Math.max(0.001, Math.hypot(tx, ty));
            const rdx = tx / len;
            const rdy = ty / len;
            const riposteProj = this.spawnProjectile(zone, {
              ownerKind: 'player',
              ownerId: sp.state.id,
              x: sp.state.x + rdx * 0.35,
              y: sp.state.y + rdy * 0.35,
              vx: rdx * 13.5,
              vy: rdy * 13.5,
              radius: 0.6,
              style: 'wave',
              color: '#ffcf66',
              spellId: 'knight_shield_block',
              mutatorId: 'kn_mut_block_riposte',
              maxRange: 6.5,
              powerMultiplier: 1.6,
              extraCrit: 15,
              attackPower: 0,
              pierce: false
            });
            this.stepSingleProjectile(zone, riposteProj, 0.025, nowMs);
          }
          this.tryTriggerCounterWave(sp, zone, nowMs);
          grantSkillXp(sp.state.skills.defense, this.scaleSkillXp(6, sp.state));
          sp.dirtySave = true;
          zone.projectiles.delete(proj.id);
          return false;
        }
        // Direct hit!
        this.applyMonsterHitToPlayer(
          sourceMon ?? {
            id: proj.ownerId,
            templateId: 'emerald_slime',
            name: 'Monster',
            x: proj.x,
            y: proj.y,
            homeX: proj.x,
            homeY: proj.y,
            dir: 'down',
            hp: 1,
            maxHp: 1,
            level: 1,
            isBoss: false,
            isTrainingDummy: false,
            sprite: 'slime',
            targetPlayerId: null,
            telegraph: null,
            lastMoveAt: 0,
            lastAttackAt: 0,
            lastTelegraphAt: 0,
            lastChargeAt: 0,
            lastMortarAt: 0,
            bossPatternIdx: 0,
            lastStaggerAt: 0,
            lastStunAt: 0,
            threatTable: new Map<string, number>(),
            atkScale: 1,
            chargeVx: 0,
            chargeVy: 0,
            chargeEndAt: 0,
            chargeHitIds: new Set<string>(),
            volleyCount: 0,
            respawnAt: null,
            idleTargetX: null,
            idleTargetY: null,
            idleWaitUntil: 0,
            movePath: [],
            movePathUpdatedAt: 0,
            movePathGoalX: proj.x,
            movePathGoalY: proj.y,
            rangedHoldGround: null,
            returningToSpawn: false,
            lastResetRegenAt: 0
          },
          proj.attackPower,
          sp,
          zone,
          nowMs,
          true
        );
        zone.projectiles.delete(proj.id);
        return false;
      }
    }
    return true;
  }

  private detonatePlayerProjectileAoe(zone: ZoneRuntime, proj: ServerProjectile, nowMs: number): void {
    const ownerSp = this.players.get(proj.ownerId);
    if (!ownerSp || !proj.explodeAoeRadius) return;
    const radius = proj.explodeAoeRadius;
    const color = proj.explodeColor ?? proj.color;
    this.emitEffect(zone.id, {
      kind: 'aoe',
      fromX: proj.x,
      fromY: proj.y,
      toX: proj.x,
      toY: proj.y,
      radius,
      color,
      sourcePlayerId: proj.ownerId,
      spellId: proj.spellId ?? proj.sourceSpellId,
      mutatorId: proj.mutatorId,
      timestamp: nowMs
    });
    for (const mon of zone.monsters.values()) {
      if (mon.hp <= 0) continue;
      if (Math.hypot(mon.x - proj.x, mon.y - proj.y) <= radius + (mon.isBoss ? 0.5 : 0.25)) {
        this.applyDamageToMonster(
          ownerSp,
          zone,
          mon,
          proj.powerMultiplier,
          proj.extraCrit,
          color,
          nowMs,
          false,
          true,
          false,
          proj.sourceSpellId
        );
      }
    }
  }

  private tickProjectiles(zone: ZoneRuntime, zonePlayers: ServerPlayer[], nowMs: number, projDtSec: number): void {
    if (zone.projectiles.size === 0) return;
    const steps = Math.max(1, Math.ceil(projDtSec / 0.04));
    const subDt = projDtSec / steps;
    for (const proj of Array.from(zone.projectiles.values())) {
      for (let i = 0; i < steps; i++) {
        if (!zone.projectiles.has(proj.id)) break;
        const alive = this.stepSingleProjectile(zone, proj, subDt, nowMs, zonePlayers);
        if (!alive) break;
      }
    }
  }

  private fireMonsterProjectileVolley(
    zone: ZoneRuntime,
    mon: ServerMonster,
    targetSp: ServerPlayer,
    nowMs: number
  ): void {
    const tpl = MONSTER_TEMPLATES[mon.templateId];
    const spec = tpl?.projectile;
    if (!tpl || !spec) return;

    const scaledAtk = Math.round(tpl.attack * (mon.atkScale ?? 1));
    const baseAngle = Math.atan2(targetSp.state.y - mon.y, targetSp.state.x - mon.x);
    mon.volleyCount += 1;

    const useRadialRing = Boolean(spec.radial) || (Boolean(spec.altRadialCount) && mon.volleyCount % 2 === 0);
    if (useRadialRing) {
      const count = spec.altRadialCount && !spec.radial ? spec.altRadialCount : spec.count;
      const phaseOffset = (mon.volleyCount * 0.28) % (Math.PI * 2);
      for (let i = 0; i < count; i++) {
        const ang = phaseOffset + (i * Math.PI * 2) / count;
        const dx = Math.cos(ang);
        const dy = Math.sin(ang);
        this.spawnProjectile(zone, {
          ownerKind: 'monster',
          ownerId: mon.id,
          x: mon.x + dx * 0.35,
          y: mon.y + dy * 0.35,
          vx: dx * spec.speed,
          vy: dy * spec.speed,
          radius: spec.radius,
          style: spec.style,
          color: spec.color,
          maxRange: spec.range,
          powerMultiplier: 1,
          extraCrit: 0,
          attackPower: scaledAtk,
          pierce: false
        });
      }
      return;
    }

    const count = Math.max(1, spec.count);
    const spreadRad = (spec.spreadDeg * Math.PI) / 180;
    for (let i = 0; i < count; i++) {
      const frac = count === 1 ? 0 : i / (count - 1) - 0.5;
      const ang = baseAngle + frac * spreadRad;
      const dx = Math.cos(ang);
      const dy = Math.sin(ang);
      this.spawnProjectile(zone, {
        ownerKind: 'monster',
        ownerId: mon.id,
        x: mon.x + dx * 0.35,
        y: mon.y + dy * 0.35,
        vx: dx * spec.speed,
        vy: dy * spec.speed,
        radius: spec.radius,
        style: spec.style,
        color: spec.color,
        maxRange: spec.range,
        powerMultiplier: 1,
        extraCrit: 0,
        attackPower: scaledAtk,
        pierce: false
      });
    }
    void nowMs;
  }

  private hasClearWalkLine(map: ZoneMapData, x0: number, y0: number, x1: number, y1: number): boolean {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    if (dist <= 0.15) return isBoxWalkable(map, x1, y1);
    const steps = Math.max(2, Math.ceil(dist / 0.35));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      if (!isBoxWalkable(map, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t)) {
        return false;
      }
    }
    return true;
  }

  /**
   * Smoothly walks a monster continuously toward (goalX, goalY) at `speed` tiles/sec on every tick
   * (zero discrete 1-tile teleport steps). Uses direct wall-sliding when unobstructed and smooth
   * cached BFS waypoint following around walls/water/trees.
   */
  private moveMonsterSmoothToward(
    zone: ZoneRuntime,
    mon: ServerMonster,
    goalX: number,
    goalY: number,
    speed: number,
    dtSec: number,
    nowMs: number,
    opts?: { stopDist?: number; repulseX?: number; repulseY?: number }
  ): boolean {
    if (speed <= 0 || dtSec <= 0) return false;
    const dx = goalX - mon.x;
    const dy = goalY - mon.y;
    const dist = Math.hypot(dx, dy);
    const stopDist = opts?.stopDist ?? 0.08;
    if (dist <= stopDist) return false;

    const maxStep = Math.min(speed * dtSec, Math.max(0, dist - stopDist));
    if (maxStep <= 0.0005) return false;

    // 1. Direct unobstructed smooth walk (most open-field chasing & idle strolling!)
    if (this.hasClearWalkLine(zone.map, mon.x, mon.y, goalX, goalY)) {
      mon.movePath.length = 0;
      let vx = dx / dist;
      let vy = dy / dist;
      if (opts?.repulseX || opts?.repulseY) {
        vx += opts.repulseX ?? 0;
        vy += opts.repulseY ?? 0;
        const mag = Math.hypot(vx, vy);
        if (mag > 0.001) {
          vx /= mag;
          vy /= mag;
        }
      }
      const moved = moveContinuous(zone.map, mon.x, mon.y, vx, vy, maxStep / speed, speed);
      const movedDist = Math.hypot(moved.x - mon.x, moved.y - mon.y);
      if (movedDist > 0.0015) {
        mon.dir = this.directionToward(mon.x, mon.y, moved.x, moved.y);
        mon.x = moved.x;
        mon.y = moved.y;
        mon.lastMoveAt = nowMs;
        return true;
      }
    }

    // 2. Obstacle-aware smooth waypoint following when walls/trees/water block straight-line walking
    const goalShifted = Math.hypot(goalX - mon.movePathGoalX, goalY - mon.movePathGoalY) >= 0.85;
    if (mon.movePath.length === 0 || nowMs - mon.movePathUpdatedAt >= 380 || goalShifted) {
      mon.movePath = findPath(zone.map, mon.x, mon.y, goalX, goalY);
      mon.movePathUpdatedAt = nowMs;
      mon.movePathGoalX = goalX;
      mon.movePathGoalY = goalY;
    }

    let remaining = maxStep;
    let movedAny = false;
    while (remaining > 0.001 && mon.movePath.length > 0) {
      const next = mon.movePath[0];
      const wx = next.x - mon.x;
      const wy = next.y - mon.y;
      const wDist = Math.hypot(wx, wy);
      if (wDist <= 0.08) {
        mon.movePath.shift();
        continue;
      }
      const step = Math.min(remaining, wDist);
      const moved = moveContinuous(zone.map, mon.x, mon.y, wx / wDist, wy / wDist, step / speed, speed);
      const actual = Math.hypot(moved.x - mon.x, moved.y - mon.y);
      if (actual <= 0.001) {
        mon.movePath.shift();
        break;
      }
      mon.dir = this.directionToward(mon.x, mon.y, moved.x, moved.y);
      mon.x = moved.x;
      mon.y = moved.y;
      mon.lastMoveAt = nowMs;
      movedAny = true;
      remaining -= actual;
      if (Math.hypot(next.x - mon.x, next.y - mon.y) <= 0.08) {
        mon.movePath.shift();
      } else {
        break;
      }
    }
    return movedAny;
  }

  /**
   * Smoothly walks an unaggroed monster all the way back to its original spawn point `(homeX, homeY)`.
   * Regenerates lost HP while walking home (preventing doorway/leash-kiting chip exploits) and
   * clears `returningToSpawn` cleanly once it reaches spawn.
   */
  private stepMonsterReturnToSpawn(
    zone: ZoneRuntime,
    mon: ServerMonster,
    walkSpeed: number,
    dtSec: number,
    nowMs: number,
    hasObservers = false
  ): void {
    // Out-of-combat reset regeneration while walking back to spawn
    if (mon.hp > 0 && mon.hp < mon.maxHp && !mon.isTrainingDummy) {
      const intervalMs = mon.isWorldBoss ? 1000 : 500;
      if (mon.lastResetRegenAt === 0 || nowMs - mon.lastResetRegenAt >= intervalMs) {
        mon.lastResetRegenAt = nowMs;
        const pct = mon.isWorldBoss ? 0.02 : 0.14;
        const healAmt = Math.max(1, Math.ceil(mon.maxHp * pct));
        const prevHp = mon.hp;
        mon.hp = Math.min(mon.maxHp, mon.hp + healAmt);
        const healed = mon.hp - prevHp;
        if (healed > 0 && hasObservers) {
          this.emitEffect(zone.id, {
            kind: 'heal',
            fromX: mon.x,
            fromY: mon.y,
            toX: mon.x,
            toY: mon.y - 0.35,
            value: healed,
            text: `+${healed}`,
            color: '#6ee787',
            timestamp: nowMs
          });
        }
      }
    }

    const finishReturn = (): void => {
      mon.x = mon.homeX;
      mon.y = mon.homeY;
      mon.returningToSpawn = false;
      mon.movePath.length = 0;
      mon.movePathUpdatedAt = 0;
      mon.idleTargetX = null;
      mon.idleTargetY = null;
      mon.lastResetRegenAt = 0;
      if (mon.hp > 0 && mon.hp < mon.maxHp && !mon.isWorldBoss && !mon.isTrainingDummy) {
        const healed = mon.maxHp - mon.hp;
        mon.hp = mon.maxHp;
        if (healed > 0 && hasObservers) {
          this.emitEffect(zone.id, {
            kind: 'heal',
            fromX: mon.x,
            fromY: mon.y,
            toX: mon.x,
            toY: mon.y - 0.35,
            value: healed,
            text: `+${healed}`,
            color: '#6ee787',
            timestamp: nowMs
          });
        }
      }
      mon.idleWaitUntil = nowMs + 1400 + Math.floor(this.rng() * 2200);
    };

    const homeDist = Math.hypot(mon.x - mon.homeX, mon.y - mon.homeY);
    if (homeDist <= 0.25) {
      finishReturn();
      return;
    }

    mon.idleTargetX = null;
    mon.idleTargetY = null;
    const returnSpeed = Math.max(walkSpeed * 0.9, 1.8);
    const moved = this.moveMonsterSmoothToward(
      zone,
      mon,
      mon.homeX,
      mon.homeY,
      returnSpeed,
      dtSec,
      nowMs,
      { stopDist: 0.12 }
    );
    if (!moved && Math.hypot(mon.x - mon.homeX, mon.y - mon.homeY) <= 0.28) {
      finishReturn();
    }
  }

  private tickZone(
    zone: ZoneRuntime,
    nowMs: number,
    dtSec: number,
    projDtSec: number,
    zonePlayersBucket?: ServerPlayer[]
  ): void {
    if (!this.zones.has(zone.id)) return;
    const zonePlayers: ServerPlayer[] = zonePlayersBucket ?? [];
    if (!zonePlayersBucket) {
      for (const sp of this.players.values()) {
        if (sp.state.zoneId === zone.id) {
          zonePlayers.push(sp);
        }
      }
    }

    // Reap empty private Guild Hall zones after 60s of inactivity to prevent unbounded zone memory leaks
    if (zone.id.startsWith('guild_hall_')) {
      if (zonePlayers.length === 0) {
        if (!zone.emptySinceMs) {
          zone.emptySinceMs = nowMs;
        } else if (nowMs - zone.emptySinceMs >= GUILD_HALL_EMPTY_REAP_MS) {
          this.zones.delete(zone.id);
          return;
        }
      } else {
        zone.emptySinceMs = undefined;
      }
    }

    // Empty-Zone Sleep: skip 20Hz wandering & LOS simulation on unoccupied static zones when idle
    if (
      zonePlayers.length === 0 &&
      !zone.pq &&
      !zone.rift &&
      !zone.trial &&
      zone.projectiles.size === 0 &&
      zone.groundAuras.length === 0 &&
      zone.loot.size === 0
    ) {
      let needsWake = false;
      for (const node of zone.resourceNodes) {
        if (node.depletedUntil > 0) {
          needsWake = true;
          break;
        }
      }
      if (!needsWake) {
        for (const mon of zone.monsters.values()) {
          if (mon.hp <= 0 || mon.returningToSpawn || mon.targetPlayerId || mon.isWorldBoss) {
            needsWake = true;
            break;
          }
        }
      }
      if (!needsWake) return;
    }

    const aliveZonePlayers: ServerPlayer[] = [];
    const validPlayerById = new Map<string, ServerPlayer>();
    for (const sp of zonePlayers) {
      if (sp.state.hp > 0 && !sp.state.deathRecap) {
        aliveZonePlayers.push(sp);
        validPlayerById.set(sp.state.id, sp);
      }
    }

    // Advance all live player & enemy projectiles with sub-step collision detection
    this.tickProjectiles(zone, aliveZonePlayers, nowMs, projDtSec);

    // Prune expired ground aura circles and apply/refresh positional buffs for allies standing inside
    if (zone.groundAuras.length > 0) {
      zone.groundAuras = zone.groundAuras.filter((a) => a.expiresAt > nowMs);
    }
    this.applyGroundAurasToZone(zone, nowMs, zonePlayers);

    for (const [id, loot] of zone.loot.entries()) {
      if (loot.expiresAt <= nowMs) {
        zone.loot.delete(id);
      }
    }

    // Regrow depleted gathering nodes once their respawn timer expires (with varied toughness!)
    for (const node of zone.resourceNodes) {
      if (node.depletedUntil > 0 && nowMs >= node.depletedUntil) {
        node.depletedUntil = 0;
        node.hp = node.maxHp;
        this.rollInitialNodeHp(node);
      }
    }

    // Periodically shift fishing shoals along connected shoreline tiles so spots never stay static forever
    if (zonePlayers.length > 0 && zone.fishingSpotStates && zone.fishingSpotStates.size > 0) {
      for (const node of zone.resourceNodes) {
        if (node.kind !== 'fishing_spot') continue;
        const spotState = zone.fishingSpotStates.get(node.id);
        if (!spotState || spotState.candidates.length < 2) continue;
        if (spotState.movesAt === 0) {
          spotState.movesAt = nowMs + rollFishingSpotMoveDelayMs(this.rng);
        } else if (nowMs >= spotState.movesAt) {
          this.relocateFishingSpot(zone, node, nowMs, zonePlayers);
        }
      }
    }

    if (zone.pq) {
      if (zone.pq.isMultiZone && zone.pq.stageZoneIds) {
        // Live Stage 5 Brass Floor Plate occupancy visual feedback + dynamic solo/duo hint
        if (typeof zone.pqStageIdx === 'number' && zone.pq.stageRuntimes) {
          const sr = zone.pq.stageRuntimes[zone.pqStageIdx];
          const stageDef = zone.pq.def.stages[zone.pqStageIdx];
          if (sr && stageDef?.kind === 'weight_plates' && !sr.cleared) {
            const plates = zone.obelisks.filter((o) => o.kind === 'weight_plate');
            const liveRoomPlayers = zonePlayers.filter((rp) => !rp.state.deathRecap).length;
            for (let i = 0; i < plates.length; i++) {
              const pl = plates[i]!;
              const hasPlayer = zonePlayers.some(
                (rp) => !rp.state.deathRecap && Math.hypot(rp.state.x - pl.x, rp.state.y - pl.y) <= 1.25
              );
              const hasWeight = Boolean(sr.weightLocked?.[i]);
              pl.stateTag = hasPlayer ? 'occupied' : hasWeight ? 'locked_weight' : 'idle';
            }
            if ((sr.weightChecks ?? 0) === 0 && liveRoomPlayers > 0) {
              const neededWeights = Math.max(0, 3 - liveRoomPlayers);
              sr.hint =
                neededWeights > 0
                  ? `Tap up to ${neededWeights} Brass Plate${neededWeights === 1 ? '' : 's'} to place Counterweight${neededWeights === 1 ? '' : 's'}, stand on another plate (3 total), then tap the Astrolabe Arbiter!`
                  : 'Stand on 3 of the 5 Brass Plates (I–V) and tap the Astrolabe Arbiter!';
            }
          }
        }
        // Run-level lifecycle runs once on the first live chamber and spans all connected chambers
        const leadZoneId = zone.pq.stageZoneIds.find((id) => this.zones.has(id));
        if (zone.id === leadZoneId) {
          const runZoneIds = zone.pq.stageZoneIds;
          const runZoneSet = new Set(runZoneIds);
          if (!zone.pq.completed && !zone.pq.failed && nowMs >= zone.pq.expiresAt) {
            zone.pq.failed = true;
            zone.pq.returnAt = nowMs + 4000;
            for (const zId of runZoneIds) {
              this.broadcastZoneToast(zId, 'Time expired! Returning to Valenhold...', 'danger');
            }
          } else if (zone.pq.completed && !zone.pq.returnAt && nowMs >= zone.pq.expiresAt) {
            zone.pq.returnAt = nowMs + 4000;
            for (const zId of runZoneIds) {
              this.broadcastZoneToast(zId, 'Vault window closed! Returning to Valenhold...', 'info');
            }
          }
          if (zone.pq.returnAt && nowMs >= zone.pq.returnAt) {
            const town = OVERWORLD_BLUEPRINTS.valenhold.map;
            for (const sp of this.players.values()) {
              if (runZoneSet.has(sp.state.zoneId)) {
                this.teleportPlayer(sp, 'valenhold', town.spawnX, 5, nowMs);
              }
            }
            for (const zId of runZoneIds) {
              this.zones.delete(zId);
            }
            return;
          }
          let totalRunPlayers = 0;
          for (const sp of this.players.values()) {
            if (runZoneSet.has(sp.state.zoneId)) totalRunPlayers += 1;
          }
          if (totalRunPlayers > 0) {
            zone.pq.emptySinceAt = null;
          } else {
            if (!zone.pq.emptySinceAt) {
              zone.pq.emptySinceAt = nowMs;
            }
            if (nowMs - zone.pq.emptySinceAt > INSTANCE_EMPTY_GRACE_MS) {
              for (const zId of runZoneIds) {
                this.zones.delete(zId);
              }
              return;
            }
          }
        }
      } else {
        this.ensureCouponCollectWave(zone, nowMs);
        if (!zone.pq.completed && !zone.pq.failed && nowMs >= zone.pq.expiresAt) {
          zone.pq.failed = true;
          zone.pq.returnAt = nowMs + 4000;
          this.broadcastZoneToast(zone.id, 'Time expired! Returning to Valenhold...', 'danger');
        }
        if (zone.pq.returnAt && nowMs >= zone.pq.returnAt) {
          const town = OVERWORLD_BLUEPRINTS.valenhold.map;
          for (const sp of zonePlayers) {
            this.teleportPlayer(sp, 'valenhold', town.spawnX, 5);
          }
          this.zones.delete(zone.id);
          return;
        }
        if (zonePlayers.length > 0) {
          zone.pq.emptySinceAt = null;
        } else {
          if (!zone.pq.emptySinceAt) {
            zone.pq.emptySinceAt = nowMs;
          }
          if (nowMs - zone.pq.emptySinceAt > INSTANCE_EMPTY_GRACE_MS) {
            this.zones.delete(zone.id);
            return;
          }
        }
      }
    }

    if (zone.rift) {
      if (!zone.rift.completed && !zone.rift.failed && nowMs >= zone.rift.expiresAt) {
        zone.rift.failed = true;
        zone.rift.returnAt = nowMs + 4000;
        this.broadcastZoneToast(zone.id, 'Rift collapsed! Returning to Valenhold...', 'danger');
      }
      if (zone.rift.returnAt && nowMs >= zone.rift.returnAt) {
        const town = OVERWORLD_BLUEPRINTS.valenhold.map;
        for (const sp of zonePlayers) {
          this.teleportPlayer(sp, 'valenhold', town.spawnX, 5);
        }
        this.zones.delete(zone.id);
        return;
      }
      if (zonePlayers.length > 0) {
        zone.rift.emptySinceAt = null;
      } else {
        if (!zone.rift.emptySinceAt) {
          zone.rift.emptySinceAt = nowMs;
        }
        if (nowMs - zone.rift.emptySinceAt > INSTANCE_EMPTY_GRACE_MS) {
          this.zones.delete(zone.id);
          return;
        }
      }
    }

    if (zone.trial) {
      if (!zone.trial.failed) {
        if (zone.trial.nextWaveAt !== null && nowMs >= zone.trial.nextWaveAt) {
          zone.trial.nextWaveAt = null;
          this.spawnTrialWave(zone, zone.trial.wave + 1, nowMs);
        } else if (zone.trial.nextWaveAt === null && nowMs >= zone.trial.waveExpiresAt) {
          zone.trial.failed = true;
          zone.trial.returnAt = nowMs + 4000;
          const cleared = Math.max(0, zone.trial.wave - 1);
          this.broadcastZoneToast(
            zone.id,
            `Trial Wave ${zone.trial.wave} timed out! Final cleared wave: ${cleared}. Returning to Valenhold...`,
            'danger'
          );
        }
      }
      if (zone.trial.returnAt && nowMs >= zone.trial.returnAt) {
        const town = OVERWORLD_BLUEPRINTS.valenhold.map;
        for (const sp of zonePlayers) {
          this.teleportPlayer(sp, 'valenhold', town.spawnX, 5, nowMs);
        }
        this.zones.delete(zone.id);
        return;
      }
      if (zonePlayers.length === 0 && nowMs - zone.trial.startedAt > 20_000) {
        this.zones.delete(zone.id);
        return;
      }
    }

    for (const mon of zone.monsters.values()) {
      const tpl = MONSTER_TEMPLATES[mon.templateId];
      if (!tpl) continue;

      if (mon.hp <= 0) {
        if (mon.respawnAt && nowMs >= mon.respawnAt) {
          mon.hp = mon.maxHp;
          mon.x = mon.homeX;
          mon.y = mon.homeY;
          mon.respawnAt = null;
          mon.targetPlayerId = null;
          this.resetMonsterCombatState(mon);
          mon.volleyCount = 0;
        }
        continue;
      }

      if (!mon.isTrainingDummy) {
        const burnActive = (mon.burningUntil ?? 0) > nowMs;
        const poisonActive = (mon.poisonedUntil ?? 0) > nowMs;
        const bleedActive = (mon.bleedingUntil ?? 0) > nowMs;
        if ((burnActive || poisonActive || bleedActive) && nowMs - (mon.lastStatusDotAt ?? 0) >= 1000) {
          mon.lastStatusDotAt = nowMs;
          let dotKiller: ServerPlayer | undefined;
          if (burnActive && mon.hp > 0) {
            const dmg = Math.max(4, mon.burnDamage ?? Math.round(6 + mon.level * 1.1));
            mon.hp = Math.max(0, mon.hp - dmg);
            const src = mon.burnSourcePlayerId ? this.players.get(mon.burnSourcePlayerId) : undefined;
            if (src && mon.isWorldBoss) this.recordWorldBossDamage(src, dmg);
            if (src) dotKiller = src;
            this.emitEffect(zone.id, {
              kind: 'damage',
              fromX: mon.x,
              fromY: mon.y,
              toX: mon.x,
              toY: mon.y - 0.15,
              value: dmg,
              text: `${dmg} BURN`,
              color: '#fb923c',
              sourcePlayerId: src?.state.id,
              sourceLabel: 'Burn DoT',
              timestamp: nowMs
            });
          }
          if (poisonActive && mon.hp > 0) {
            const dmg = Math.max(4, mon.poisonDamage ?? Math.round(5 + mon.level * 1.0));
            mon.hp = Math.max(0, mon.hp - dmg);
            const src = mon.poisonSourcePlayerId ? this.players.get(mon.poisonSourcePlayerId) : undefined;
            if (src && mon.isWorldBoss) this.recordWorldBossDamage(src, dmg);
            if (src) dotKiller = src;
            this.emitEffect(zone.id, {
              kind: 'damage',
              fromX: mon.x,
              fromY: mon.y,
              toX: mon.x,
              toY: mon.y + 0.12,
              value: dmg,
              text: `${dmg} POISON`,
              color: '#4ade80',
              sourcePlayerId: src?.state.id,
              sourceLabel: 'Poison DoT',
              timestamp: nowMs
            });
          }
          if (bleedActive && mon.hp > 0) {
            const dmg = Math.max(5, mon.bleedDamage ?? Math.round(6 + mon.level * 1.2));
            mon.hp = Math.max(0, mon.hp - dmg);
            const src = mon.bleedSourcePlayerId ? this.players.get(mon.bleedSourcePlayerId) : undefined;
            if (src && mon.isWorldBoss) this.recordWorldBossDamage(src, dmg);
            if (src) dotKiller = src;
            this.emitEffect(zone.id, {
              kind: 'damage',
              fromX: mon.x,
              fromY: mon.y,
              toX: mon.x + 0.14,
              toY: mon.y - 0.08,
              value: dmg,
              text: `${dmg} BLEED`,
              color: '#ef4444',
              sourcePlayerId: src?.state.id,
              sourceLabel: 'Bleed DoT',
              timestamp: nowMs
            });
          }
          if (mon.hp <= 0) {
            const fallback = dotKiller ?? aliveZonePlayers[0];
            if (fallback) {
              this.handleMonsterDeath(fallback, zone, mon, nowMs);
            }
            continue;
          }
        }
      }

      const isHaste = Boolean(mon.affixes?.includes('haste'));
      const isChilled = (mon.chilledUntil ?? 0) > nowMs;
      const hasteFactor = isHaste ? 0.68 : 1;
      const walkSpeed = getMonsterWalkSpeed(tpl, isHaste) * (isChilled ? 0.65 : 1);
      const effAtkCooldown = Math.max(450, Math.round(tpl.attackCooldownMs * hasteFactor * (isChilled ? 1.2 : 1)));
      const scaledBaseAtk = Math.round(tpl.attack * (mon.atkScale ?? 1));

      if (mon.telegraph && nowMs >= mon.telegraph.triggersAt) {
        const tg = mon.telegraph;
        const isMortar = tg.label === 'Mortar Strike';
        const slamSpec = tpl.slam;
        mon.telegraph = null;
        mon.attackAnimUntil = nowMs + 340;
        mon.attackStyle = 'slam';
        const tgColor = tg.color ?? (isMortar ? '#facc15' : (slamSpec?.color ?? '#ef5350'));
        this.emitEffect(zone.id, {
          kind: 'aoe',
          fromX: tg.x,
          fromY: tg.y,
          toX: tg.x,
          toY: tg.y,
          radius: tg.radius,
          angle: tg.angle,
          text: `${tg.label.toUpperCase()}!`,
          color: tgColor,
          timestamp: nowMs
        });
        const slamDamage = Math.round(scaledBaseAtk * (isMortar ? 1.35 : (slamSpec?.damageMult ?? 1.55)));
        for (const sp of aliveZonePlayers) {
          if (!isPointInTelegraph(sp.state.x, sp.state.y, tg)) continue;
          if (nowMs < sp.state.invulnUntil) {
            this.grantPerfectCounterReward(sp, zone, 'dodge', nowMs);
            continue;
          }
          if (nowMs < sp.state.blockUntil) {
            this.grantPerfectCounterReward(sp, zone, 'parry', nowMs);
            // Knight Shield Parry shrugs off 85% of telegraphed boss mechanics!
            const reduced = Math.max(1, Math.round(slamDamage * 0.15));
            this.applyMonsterHitToPlayer(mon, reduced, sp, zone, nowMs, false, 'slam');
            continue;
          }
          this.applyMonsterHitToPlayer(mon, slamDamage, sp, zone, nowMs, false, 'slam');
        }
      }

      if (aliveZonePlayers.length === 0) {
        if (mon.targetPlayerId || mon.threatTable.size > 0 || mon.tauntedById || mon.chargeState || mon.telegraph) {
          this.disengageMonsterToSpawn(mon);
        }
        // Keep unaggroed/displaced monsters walking smoothly back to their spawn point even after the zone empties
        if (!mon.isTrainingDummy) {
          const homeDistEmpty = Math.hypot(mon.x - mon.homeX, mon.y - mon.homeY);
          if (mon.returningToSpawn || homeDistEmpty > 3.2) {
            mon.returningToSpawn = true;
            this.stepMonsterReturnToSpawn(zone, mon, walkSpeed, dtSec, nowMs);
          }
        }
        continue;
      }

      // Gilded Treasure Goblin AI: flees smoothly away from nearby players instead of fighting!
      if (mon.isTreasureGoblin) {
        let nearest: ServerPlayer | null = null;
        let nearestDist = tpl.aggroRange + 1;
        for (const p of aliveZonePlayers) {
          const d = Math.hypot(mon.x - p.state.x, mon.y - p.state.y);
          if (d < nearestDist) {
            nearestDist = d;
            nearest = p;
          }
        }
        if (nearest && nearestDist <= tpl.aggroRange) {
          const awayAngle = Math.atan2(mon.y - nearest.state.y, mon.x - nearest.state.x);
          const angleOffsets = [0, 0.55, -0.55, 1.1, -1.1, 1.65, -1.65];
          let bestX = mon.x;
          let bestY = mon.y;
          let bestScore = nearestDist;
          for (const offset of angleOffsets) {
            const ang = awayAngle + offset;
            const moved = moveContinuous(zone.map, mon.x, mon.y, Math.cos(ang), Math.sin(ang), dtSec, walkSpeed);
            const d = Math.hypot(moved.x - nearest.state.x, moved.y - nearest.state.y);
            if (d > bestScore + 0.002) {
              bestScore = d;
              bestX = moved.x;
              bestY = moved.y;
            }
          }
          if (Math.hypot(bestX - mon.x, bestY - mon.y) > 0.002) {
            mon.dir = this.directionToward(mon.x, mon.y, bestX, bestY);
            mon.x = bestX;
            mon.y = bestY;
            mon.lastMoveAt = nowMs;
          }
        }
        continue;
      }

      if (mon.isTrainingDummy) {
        if (nowMs - mon.lastAttackAt >= tpl.attackCooldownMs) {
          const adjacentAttacker = zonePlayers.find(
            (p) =>
              p.state.targetId === mon.id &&
              (p.state.isAttacking || nowMs - p.state.lastAttackAt < 1800) &&
              Math.hypot(p.state.x - mon.x, p.state.y - mon.y) <= 1.6
          );
          if (adjacentAttacker) {
            mon.lastAttackAt = nowMs;
            const dx = adjacentAttacker.state.x - mon.x;
            const dy = adjacentAttacker.state.y - mon.y;
            const len = Math.max(0.001, Math.hypot(dx, dy));
            mon.dir = this.directionToward(mon.x, mon.y, adjacentAttacker.state.x, adjacentAttacker.state.y);
            mon.attackDirX = dx / len;
            mon.attackDirY = dy / len;
            mon.attackStyle = 'melee';
            mon.attackAnimUntil = nowMs + 280;
            this.emitEffect(zone.id, {
              kind: 'slash',
              fromX: mon.x,
              fromY: mon.y,
              toX: adjacentAttacker.state.x,
              toY: adjacentAttacker.state.y,
              angle: Math.atan2(dy, dx),
              radius: 1.25,
              color: tpl.meleeColor ?? '#d9c6a3',
              timestamp: nowMs
            });
            this.applyMonsterHitToPlayer(mon, tpl.attack, adjacentAttacker, zone, nowMs);
          }
        }
        continue;
      }

      // Active Charge Windup & High-Speed Charge Rush (e.g. Wild Boar!)
      if (mon.chargeState === 'windup') {
        const chargeSpec = tpl.charge;
        if (!chargeSpec) {
          mon.chargeState = null;
        } else if (nowMs >= (mon.chargeWindupUntil ?? 0)) {
          mon.chargeState = 'charging';
          const laneDist = Math.hypot((mon.chargeEndX ?? mon.x) - mon.x, (mon.chargeEndY ?? mon.y) - mon.y);
          const durationMs = Math.max(180, (laneDist / Math.max(1, chargeSpec.speed)) * 1000);
          mon.chargeEndAt = nowMs + durationMs;
          mon.attackAnimUntil = mon.chargeEndAt + 120;
          mon.attackStyle = 'charge';
          this.emitEffect(zone.id, {
            kind: 'aoe',
            fromX: mon.x,
            fromY: mon.y,
            toX: mon.x,
            toY: mon.y,
            radius: 0.65,
            text: chargeSpec.label ?? 'CHARGE!',
            color: '#ff9640',
            timestamp: nowMs
          });
        }
        continue;
      }

      if (mon.chargeState === 'charging') {
        const chargeSpec = tpl.charge;
        if (!chargeSpec) {
          mon.chargeState = null;
        } else {
          const stepTotal = chargeSpec.speed * Math.max(0.01, projDtSec);
          const subSteps = Math.max(1, Math.ceil(stepTotal / 0.2));
          const subDist = stepTotal / subSteps;
          let hitWall = false;
          for (let i = 0; i < subSteps; i++) {
            const nextX = mon.x + mon.chargeVx * subDist;
            const nextY = mon.y + mon.chargeVy * subDist;
            if (!isBoxWalkable(zone.map, nextX, nextY)) {
              hitWall = true;
              break;
            }
            mon.x = nextX;
            mon.y = nextY;

            // Check tusk-gore impact against players along the charge path
            for (const sp of aliveZonePlayers) {
              if (mon.chargeHitIds.has(sp.state.id)) continue;
              if (Math.hypot(sp.state.x - mon.x, sp.state.y - mon.y) <= 0.72) {
                mon.chargeHitIds.add(sp.state.id);
                this.emitEffect(zone.id, {
                  kind: 'slash',
                  fromX: mon.x,
                  fromY: mon.y,
                  toX: sp.state.x,
                  toY: sp.state.y,
                  angle: Math.atan2(mon.chargeVy, mon.chargeVx),
                  radius: 1.35,
                  color: tpl.meleeColor ?? '#ffb86b',
                  timestamp: nowMs
                });
                this.applyMonsterHitToPlayer(
                  mon,
                  Math.round(scaledBaseAtk * chargeSpec.damageMult),
                  sp,
                  zone,
                  nowMs,
                  false,
                  'slam'
                );
                if (mon.chargeState !== 'charging') {
                  hitWall = true;
                  break;
                }
              }
            }
            if (mon.chargeState !== 'charging') break;
          }

          const remDot =
            ((mon.chargeEndX ?? mon.x) - mon.x) * mon.chargeVx +
            ((mon.chargeEndY ?? mon.y) - mon.y) * mon.chargeVy;
          if (mon.chargeState !== 'charging' || hitWall || remDot <= 0.05 || nowMs >= mon.chargeEndAt) {
            mon.chargeState = null;
            mon.chargeStartX = undefined;
            mon.chargeStartY = undefined;
            mon.chargeEndX = undefined;
            mon.chargeEndY = undefined;
            mon.chargeStartedAt = undefined;
            mon.chargeWindupUntil = undefined;
            mon.chargeHitIds.clear();
            mon.lastMoveAt = nowMs;
            mon.lastAttackAt = nowMs - Math.floor(effAtkCooldown * 0.4);
            if (tpl.chargeRecoverMs && tpl.chargeRecoverMs > 0) {
              mon.recoverUntil = nowMs + tpl.chargeRecoverMs;
            }
          }
          continue;
        }
      }

      // Full hard stun (e.g. high-damage Crit STUN!): halts all movement and attacks until expiry!
      if (mon.stunnedUntil && nowMs < mon.stunnedUntil) {
        mon.movePath.length = 0;
        if (mon.meleeWindupUntil) {
          mon.meleeWindupStartedAt = undefined;
          mon.meleeWindupUntil = undefined;
          mon.meleeTargetX = undefined;
          mon.meleeTargetY = undefined;
        }
        continue;
      }
      if (mon.stunnedUntil && nowMs >= mon.stunnedUntil) {
        mon.stunnedUntil = 0;
      }

      // Committed recovery beat after a lunge/pounce lands (gives melee heroes a clean trading turn!)
      if (mon.recoverUntil && nowMs < mon.recoverUntil) {
        mon.combatStance = 'recover';
        continue;
      }
      if (mon.recoverUntil && nowMs >= mon.recoverUntil) {
        mon.recoverUntil = undefined;
        mon.combatStance = 'ready';
      }

      // Reusable telegraphed close-range melee windup (e.g. Emerald Slime Goo Lunge):
      // Monster plants & coils visibly; player can sidestep out of the strike zone to make it whiff or Shield Block to parry!
      if (mon.meleeWindupUntil) {
        if (nowMs < (mon.staggeredUntil ?? 0)) {
          mon.meleeWindupStartedAt = undefined;
          mon.meleeWindupUntil = undefined;
          mon.meleeTargetX = undefined;
          mon.meleeTargetY = undefined;
          continue;
        }
        if (nowMs < mon.meleeWindupUntil) {
          continue;
        }

        const lockX = mon.meleeTargetX ?? mon.x + (mon.attackDirX ?? 1);
        const lockY = mon.meleeTargetY ?? mon.y + (mon.attackDirY ?? 0);
        const dx = lockX - mon.x;
        const dy = lockY - mon.y;
        const len = Math.max(0.001, Math.hypot(dx, dy));
        mon.meleeWindupStartedAt = undefined;
        mon.meleeWindupUntil = undefined;
        mon.meleeTargetX = undefined;
        mon.meleeTargetY = undefined;
        mon.lastAttackAt = nowMs;
        mon.attackDirX = dx / len;
        mon.attackDirY = dy / len;
        mon.attackStyle = 'melee';
        mon.attackAnimUntil = nowMs + 300;

        this.emitEffect(zone.id, {
          kind: 'slash',
          fromX: mon.x,
          fromY: mon.y,
          toX: lockX,
          toY: lockY,
          angle: Math.atan2(dy, dx),
          radius: Math.max(1.2, tpl.attackRange * 0.88),
          color: tpl.meleeColor ?? '#f2e8d5',
          timestamp: nowMs
        });

        const strikeRadius = tpl.meleeStrikeRadius ?? tpl.attackRange + 0.35;
        let struckPlayer = false;
        for (const sp of aliveZonePlayers) {
          const distFromMon = Math.hypot(sp.state.x - mon.x, sp.state.y - mon.y);
          const distFromLock = Math.hypot(sp.state.x - lockX, sp.state.y - lockY);
          if (distFromMon <= strikeRadius && distFromLock <= 1.15) {
            struckPlayer = true;
            this.applyMonsterHitToPlayer(mon, scaledBaseAtk, sp, zone, nowMs, false, 'melee');
          }
        }
        if (!struckPlayer && mon.targetPlayerId) {
          const targetSp = validPlayerById.get(mon.targetPlayerId);
          if (targetSp && Math.hypot(targetSp.state.x - mon.x, targetSp.state.y - mon.y) <= 4.5) {
            this.emitEffect(zone.id, {
              kind: 'dodge',
              fromX: mon.x,
              fromY: mon.y,
              toX: targetSp.state.x,
              toY: targetSp.state.y,
              text: 'DODGED!',
              color: '#6ee7b7',
              timestamp: nowMs
            });
          }
        }
        // Committed post-attack recovery beat hands the trading turn cleanly to the hero!
        if (tpl.attackRecoverMs && tpl.attackRecoverMs > 0) {
          mon.recoverUntil = nowMs + tpl.attackRecoverMs;
          mon.combatStance = 'recover';
        }
        continue;
      }

      // Monster Body-Touch Contact Damage: physically bumping into or letting a live combat monster touch you deals contact damage
      // (rewards spacing & Knight knockback; respects invulnerability, Shield Block/Parry, and skips stunned/staggered/stuttered/recovering/winding-up mobs!)
      if (
        !zone.map.isSafeZone &&
        !isTutorialZoneId(zone.id) &&
        !mon.isTrainingDummy &&
        !mon.isTreasureGoblin &&
        mon.hp > 0 &&
        !mon.meleeWindupUntil &&
        nowMs >= (mon.staggeredUntil ?? 0) &&
        nowMs >= (mon.hitStutterUntil ?? 0) &&
        nowMs >= (mon.recoverUntil ?? 0) &&
        nowMs - mon.lastAttackAt >= 650
      ) {
        const contactAtk = Math.max(1, Math.round(scaledBaseAtk * (tpl.contactDamageMult ?? 0.62)));
        for (const sp of aliveZonePlayers) {
          if (nowMs - sp.lastContactDamageAt < 1150) continue;
          const cdx = sp.state.x - mon.x;
          const cdy = sp.state.y - mon.y;
          const cDist = Math.hypot(cdx, cdy);
          if (cDist <= 0.58) {
            sp.lastContactDamageAt = nowMs;
            if (!mon.targetPlayerId) {
              this.addMonsterThreat(mon, sp, 1, nowMs, zone);
            }
            this.applyMonsterHitToPlayer(mon, contactAtk, sp, zone, nowMs, false, 'melee');
            // Solid physical contact: non-boss monsters gently rebound off the hero's boots so sprites don't stack
            // and Knights stay planted & solid instead of getting bulldozed across the room!
            if (!mon.isBoss && !mon.isWorldBoss && mon.hp > 0) {
              const bumpLen = Math.max(0.001, cDist);
              const mx = cDist > 0.001 ? -cdx / bumpLen : sp.state.dir === 'left' ? -1 : 1;
              const my = cDist > 0.001 ? -cdy / bumpLen : 0;
              const bounced = moveContinuous(zone.map, mon.x, mon.y, mx, my, 1, 0.22);
              mon.x = bounced.x;
              mon.y = bounced.y;
              mon.movePath.length = 0;
              mon.hitStutterUntil = Math.max(mon.hitStutterUntil ?? 0, nowMs + 260);
            }
          }
        }
      }

      const hadTargetBefore = Boolean(mon.targetPlayerId);
      // Prune only players who exited the zone or died (aggro persists anywhere within the same zone!)
      for (const pid of Array.from(mon.threatTable.keys())) {
        if (!validPlayerById.has(pid)) {
          mon.threatTable.delete(pid);
        }
      }

      let targetSp: ServerPlayer | undefined;
      // 1. Active Knight Provoking Taunt locks aggro onto the tank!
      if (mon.tauntedById && (mon.tauntUntil ?? 0) > nowMs) {
        const taunter = validPlayerById.get(mon.tauntedById);
        if (taunter) {
          targetSp = taunter;
          mon.targetPlayerId = taunter.state.id;
        } else {
          mon.tauntedById = null;
          mon.tauntUntil = 0;
        }
      } else if (mon.tauntedById) {
        mon.tauntedById = null;
        mon.tauntUntil = 0;
      }

      // 2. Threat-table selection (keep current valid target unless someone else tops threat!)
      if (!targetSp && mon.threatTable.size > 0) {
        const curTarget = mon.targetPlayerId ? validPlayerById.get(mon.targetPlayerId) : undefined;
        let topSp: ServerPlayer | undefined;
        let topThreat = -1;
        for (const [pid, threat] of mon.threatTable.entries()) {
          const candidate = validPlayerById.get(pid);
          if (candidate && threat > topThreat) {
            topThreat = threat;
            topSp = candidate;
          }
        }
        if (curTarget && topSp && curTarget.state.id !== topSp.state.id) {
          const curThreat = mon.threatTable.get(curTarget.state.id) ?? 0;
          targetSp = topThreat >= curThreat * 1.1 ? topSp : curTarget;
        } else {
          targetSp = topSp ?? curTarget;
        }
        mon.targetPlayerId = targetSp ? targetSp.state.id : null;
      }

      // If the monster just lost its active target (player exited the zone or died),
      // unaggro cleanly and send it walking all the way back to its spawn point while regenerating HP!
      if (hadTargetBefore && !targetSp) {
        this.disengageMonsterToSpawn(mon);
      }

      // 3. Fallback proximity aggro when aggro table is empty (skip while returning to spawn so
      // monsters walking back away from zone entrances don't instantly re-clump on returning players!)
      if (!targetSp && !mon.returningToSpawn) {
        mon.targetPlayerId = null;
        let closestDist = tpl.aggroRange + 1;
        for (const p of aliveZonePlayers) {
          const d = Math.hypot(mon.x - p.state.x, mon.y - p.state.y);
          if (d <= tpl.aggroRange && d < closestDist) {
            closestDist = d;
            targetSp = p;
          }
        }
        if (targetSp) {
          mon.targetPlayerId = targetSp.state.id;
          mon.threatTable.set(targetSp.state.id, 15);
        }
      }

      if (!targetSp) {
        mon.rangedHoldGround = null;
        const homeDist = Math.hypot(mon.x - mon.homeX, mon.y - mon.homeY);
        if (mon.idleWaitUntil === 0) {
          // Stagger initial idle pause so monsters start calmly standing guard before strolling
          mon.idleWaitUntil = nowMs + 1000 + Math.floor(this.rng() * 2800);
        }
        if (mon.returningToSpawn) {
          // Smoothly walk all the way back to original spawn point after unaggroing (recovering HP)
          this.stepMonsterReturnToSpawn(zone, mon, walkSpeed, dtSec, nowMs, true);
        } else if (homeDist > 4.2) {
          // Gently stroll back toward home territory if passively displaced
          mon.idleTargetX = null;
          mon.idleTargetY = null;
          this.moveMonsterSmoothToward(
            zone,
            mon,
            mon.homeX,
            mon.homeY,
            Math.min(walkSpeed * 0.72, 1.6),
            dtSec,
            nowMs,
            { stopDist: 0.25 }
          );
        } else if (mon.idleTargetX !== null && mon.idleTargetY !== null) {
          // Leisurely stroll toward chosen nearby spot at calm idle speed
          const idleDist = Math.hypot(mon.idleTargetX - mon.x, mon.idleTargetY - mon.y);
          if (idleDist <= 0.14) {
            mon.idleTargetX = null;
            mon.idleTargetY = null;
            mon.idleWaitUntil = nowMs + 1800 + Math.floor(this.rng() * 3200);
          } else {
            const moved = this.moveMonsterSmoothToward(
              zone,
              mon,
              mon.idleTargetX,
              mon.idleTargetY,
              MONSTER_IDLE_WALK_SPEED,
              dtSec,
              nowMs,
              { stopDist: 0.12 }
            );
            if (!moved) {
              mon.idleTargetX = null;
              mon.idleTargetY = null;
              mon.idleWaitUntil = nowMs + 1600 + Math.floor(this.rng() * 2400);
            }
          }
        } else if (nowMs >= mon.idleWaitUntil) {
          // 35% chance to keep standing guard; 65% chance to slowly wander to a nearby walkable tile
          if (this.rng() < 0.35) {
            mon.idleWaitUntil = nowMs + 1500 + Math.floor(this.rng() * 2500);
          } else {
            const maxRadius = mon.isBoss ? 2.2 : 2.8;
            let picked = false;
            for (let attempt = 0; attempt < 6; attempt++) {
              const ang = this.rng() * Math.PI * 2;
              const rad = 1.0 + this.rng() * (maxRadius - 1.0);
              const cx = mon.homeX + Math.cos(ang) * rad;
              const cy = mon.homeY + Math.sin(ang) * rad;
              const nearPortal = zone.map.portals.some((pt) => distanceToPortal(cx, cy, pt) < 2.8);
              if (
                !nearPortal &&
                isBoxWalkable(zone.map, cx, cy) &&
                this.hasClearWalkLine(zone.map, mon.x, mon.y, cx, cy)
              ) {
                mon.idleTargetX = cx;
                mon.idleTargetY = cy;
                picked = true;
                break;
              }
            }
            if (!picked) {
              mon.idleWaitUntil = nowMs + 1800 + Math.floor(this.rng() * 2000);
            }
          }
        }
        continue;
      }

      // Clear idle wander target once aggroed, and let ranged monsters decide whether to hold ground!
      mon.idleTargetX = null;
      mon.idleTargetY = null;
      if (tpl.projectile && !mon.isBoss && mon.rangedHoldGround === null) {
        const holdChance = tpl.rangedHoldChance ?? 0.55;
        mon.rangedHoldGround = holdChance >= 1 ? true : holdChance > 0 && this.rng() < holdChance;
      }

      const dist = Math.hypot(mon.x - targetSp.state.x, mon.y - targetSp.state.y);
      const isStaggered = nowMs < (mon.staggeredUntil ?? 0);
      const isHitStuttered = nowMs < (mon.hitStutterUntil ?? 0);

      // Elite Affix: Mortar — lobs fiery telegraphed bombardment at ranged players
      if (
        !isStaggered &&
        mon.affixes?.includes('mortar') &&
        !mon.telegraph &&
        dist >= 2.5 &&
        dist <= 8.0 &&
        (mon.lastMortarAt === 0 || nowMs - mon.lastMortarAt >= 4800)
      ) {
        mon.lastMortarAt = nowMs;
        mon.telegraph = {
          x: targetSp.state.x,
          y: targetSp.state.y,
          radius: 1.7,
          startedAt: nowMs,
          triggersAt: nowMs + 1150,
          label: 'Mortar Strike'
        };
      }

      // Telegraphed Charge Attack initiation (e.g. Wild Boar!)
      if (
        !isStaggered &&
        tpl.charge &&
        !mon.telegraph &&
        dist >= tpl.charge.minRange &&
        dist <= tpl.charge.maxRange &&
        (mon.lastChargeAt === 0 || nowMs - mon.lastChargeAt >= tpl.charge.cooldownMs)
      ) {
        const dx = targetSp.state.x - mon.x;
        const dy = targetSp.state.y - mon.y;
        const len = Math.max(0.001, Math.hypot(dx, dy));
        const vx = dx / len;
        const vy = dy / len;
        const lane = this.computeChargeEnd(zone.map, mon.x, mon.y, vx, vy, tpl.charge.distance);
        if (lane.dist >= 1.1) {
          mon.dir = this.directionToward(0, 0, vx, vy);
          mon.attackDirX = vx;
          mon.attackDirY = vy;
          mon.attackStyle = 'charge';
          mon.chargeState = 'windup';
          mon.chargeStartX = mon.x;
          mon.chargeStartY = mon.y;
          mon.chargeEndX = lane.x;
          mon.chargeEndY = lane.y;
          mon.chargeVx = vx;
          mon.chargeVy = vy;
          mon.chargeStartedAt = nowMs;
          mon.chargeWindupUntil = nowMs + tpl.charge.windupMs;
          mon.lastChargeAt = nowMs;
          mon.chargeHitIds.clear();
          continue;
        }
      }

      // Telegraphed Ground Slam & Boss Multi-Shape Mechanics (Impact Circle, Safe-Center Ring, Cone Sweep, Arcane Cross!)
      const bossHasTelegraph = mon.isBoss || mon.isWorldBoss;
      const baseSlamCooldown = tpl.slam?.cooldownMs ?? (bossHasTelegraph ? 5200 : 0);
      const slamCooldown =
        bossHasTelegraph && mon.bossPhase === 2 ? Math.round(baseSlamCooldown * 0.78) : baseSlamCooldown;
      const slamRange = tpl.slam?.range ?? (bossHasTelegraph ? 7.5 : 0);
      if (
        !isStaggered &&
        (tpl.slam || bossHasTelegraph) &&
        !mon.telegraph &&
        dist <= slamRange &&
        (mon.lastTelegraphAt === 0 || nowMs - mon.lastTelegraphAt >= slamCooldown)
      ) {
        mon.lastTelegraphAt = nowMs;
        mon.dir = this.directionToward(mon.x, mon.y, targetSp.state.x, targetSp.state.y);
        if (bossHasTelegraph) {
          const pattern = mon.bossPatternIdx % 4;
          mon.bossPatternIdx += 1;
          const baseColor = tpl.slam?.color ?? (mon.isWorldBoss ? '#f59e0b' : '#ef4444');
          const windup = Math.max(1150, tpl.slam?.windupMs ?? 1300);
          const aimAng = Math.atan2(targetSp.state.y - mon.y, targetSp.state.x - mon.x);
          if (pattern === 1) {
            // Frost / Flame Outer Ring — dash INSIDE the inner ring, outside the outer ring, or INTERRUPT!
            mon.telegraph = {
              x: mon.x,
              y: mon.y,
              radius: 4.1,
              innerRadius: 1.65,
              shape: 'ring',
              color: '#38bdf8',
              startedAt: nowMs,
              triggersAt: nowMs + windup + 320,
              label: 'Frostwave Ring',
              interruptible: true
            };
          } else if (pattern === 2) {
            // Directional Breath / Cleave Cone toward target
            mon.telegraph = {
              x: mon.x,
              y: mon.y,
              radius: 4.5,
              angle: aimAng,
              coneHalfAngle: Math.PI / 5, // 72° total cone
              shape: 'cone',
              color: '#f59e0b',
              startedAt: nowMs,
              triggersAt: nowMs + windup,
              label: 'Tempest Cone'
            };
          } else if (pattern === 3) {
            // Arcane / Magma Cross Beams — dodge diagonals or INTERRUPT!
            mon.telegraph = {
              x: mon.x,
              y: mon.y,
              radius: 4.8,
              angle: mon.bossPatternIdx % 2 === 0 ? 0 : Math.PI / 4,
              lineHalfWidth: 0.8,
              shape: 'cross',
              color: '#c084fc',
              startedAt: nowMs,
              triggersAt: nowMs + windup + 350,
              label: 'Arcane Cross',
              interruptible: true
            };
          } else {
            const anchorSelf = Boolean(tpl.slam?.anchorOnSelf);
            mon.telegraph = {
              x: anchorSelf ? mon.x : targetSp.state.x,
              y: anchorSelf ? mon.y : targetSp.state.y,
              radius: tpl.slam?.radius ?? 2.3,
              shape: 'circle',
              color: baseColor,
              startedAt: nowMs,
              triggersAt: nowMs + windup,
              label: tpl.slam?.label ?? 'Boss Impact'
            };
          }
        } else if (tpl.slam) {
          const anchorSelf = Boolean(tpl.slam.anchorOnSelf);
          mon.telegraph = {
            x: anchorSelf ? mon.x : targetSp.state.x,
            y: anchorSelf ? mon.y : targetSp.state.y,
            radius: tpl.slam.radius,
            shape: 'circle',
            color: tpl.slam.color,
            startedAt: nowMs,
            triggersAt: nowMs + tpl.slam.windupMs,
            label: tpl.slam.label
          };
        }
      }

      // Self-anchored slammers (Ashen Golem) plant their feet while winding up a slam
      if (mon.telegraph && tpl.slam?.anchorOnSelf) {
        continue;
      }

      const holdsPosition = Boolean(tpl.projectile && !mon.isBoss && mon.rangedHoldGround);
      const approachLimit =
        tpl.preferredRange ??
        (!tpl.projectile ? 0.45 : Math.max(2.6, tpl.attackRange - 0.5));

      // Track first-entry Battle Stance cleanly without resetting on micro-steps or Knight knockback!
      if (tpl.stancePauseMs) {
        if (dist > tpl.attackRange + 0.75) {
          mon.stanceEnteredAt = undefined;
        } else if (dist <= tpl.attackRange && mon.stanceEnteredAt === undefined) {
          mon.stanceEnteredAt = nowMs;
        }
      }
      const inOpeningStancePause = Boolean(
        tpl.stancePauseMs &&
          mon.stanceEnteredAt !== undefined &&
          nowMs - mon.stanceEnteredAt < tpl.stancePauseMs
      );

      if (holdsPosition) {
        // Ranged monster decided not to approach — holds its spot and faces the target to fire!
        mon.dir = this.directionToward(mon.x, mon.y, targetSp.state.x, targetSp.state.y);
        mon.movePath.length = 0;
        mon.combatStance = 'ready';
      } else if (isStaggered || isHitStuttered) {
        // Checked / staggered by a solid Knight blow or crit — stops forward advance briefly!
        mon.movePath.length = 0;
      } else if (inOpeningStancePause) {
        // Brief first-contact Battle Stance beat facing the hero before lunging!
        mon.dir = this.directionToward(mon.x, mon.y, targetSp.state.x, targetSp.state.y);
        mon.movePath.length = 0;
        mon.combatStance = 'ready';
      } else if (dist > approachLimit) {
        mon.combatStance = dist <= tpl.attackRange ? 'ready' : 'approach';
        // Gentle pack separation so groups of melee monsters fan out around you instead of stacking on 1 pixel
        let repulseX = 0;
        let repulseY = 0;
        for (const other of zone.monsters.values()) {
          if (other.id === mon.id || other.hp <= 0) continue;
          const odx = mon.x - other.x;
          const ody = mon.y - other.y;
          const odist = Math.hypot(odx, ody);
          if (odist > 0.001 && odist < 0.65) {
            const weight = ((0.65 - odist) / 0.65) * 0.32;
            repulseX += (odx / odist) * weight;
            repulseY += (ody / odist) * weight;
          }
        }
        // Gooey crawling monsters pulse smoothly along their stretch-and-gather wave instead of gliding linearly!
        const crawlWave = tpl.crawlPulse
          ? 0.56 +
            0.88 *
              (0.5 -
                0.5 *
                  Math.cos(
                    (((nowMs + mon.id.charCodeAt(mon.id.length - 1) * 170) % 1050) / 1050) * Math.PI * 2
                  ))
          : 1;
        this.moveMonsterSmoothToward(
          zone,
          mon,
          targetSp.state.x,
          targetSp.state.y,
          walkSpeed * crawlWave,
          dtSec,
          nowMs,
          {
            stopDist: approachLimit,
            repulseX,
            repulseY
          }
        );
      } else {
        // Right against hero — squared up in Battle Stance!
        mon.dir = this.directionToward(mon.x, mon.y, targetSp.state.x, targetSp.state.y);
        mon.movePath.length = 0;
        mon.combatStance = 'ready';
      }

      const postMoveDist = Math.hypot(mon.x - targetSp.state.x, mon.y - targetSp.state.y);
      if (tpl.stancePauseMs && postMoveDist <= tpl.attackRange && mon.stanceEnteredAt === undefined) {
        mon.stanceEnteredAt = nowMs;
        mon.combatStance = 'ready';
      }
      const stanceReady =
        !tpl.stancePauseMs ||
        (mon.stanceEnteredAt !== undefined && nowMs - mon.stanceEnteredAt >= tpl.stancePauseMs);
      if (
        !isStaggered &&
        stanceReady &&
        postMoveDist <= tpl.attackRange &&
        nowMs - mon.lastAttackAt >= effAtkCooldown
      ) {
        mon.lastAttackAt = nowMs;
        const dx = targetSp.state.x - mon.x;
        const dy = targetSp.state.y - mon.y;
        const len = Math.max(0.001, Math.hypot(dx, dy));
        mon.dir = this.directionToward(mon.x, mon.y, targetSp.state.x, targetSp.state.y);
        mon.attackDirX = dx / len;
        mon.attackDirY = dy / len;
        if (tpl.projectile) {
          // Themed dodgeable enemy projectile volley!
          mon.attackStyle = 'ranged';
          mon.attackAnimUntil = nowMs + 280;
          this.fireMonsterProjectileVolley(zone, mon, targetSp, nowMs);
        } else if (tpl.meleeWindupMs && tpl.meleeWindupMs > 0) {
          // Reusable telegraphed melee coil: monster plants & locks the strike zone so player can dodge or Parry!
          mon.attackStyle = 'melee';
          mon.meleeWindupStartedAt = nowMs;
          mon.meleeWindupUntil = nowMs + tpl.meleeWindupMs;
          mon.meleeTargetX = targetSp.state.x;
          mon.meleeTargetY = targetSp.state.y;
          mon.movePath.length = 0;
        } else {
          // Pure melee strike with lunge animation & directional slash arc!
          mon.attackStyle = 'melee';
          mon.attackAnimUntil = nowMs + 320;
          this.emitEffect(zone.id, {
            kind: 'slash',
            fromX: mon.x,
            fromY: mon.y,
            toX: targetSp.state.x,
            toY: targetSp.state.y,
            angle: Math.atan2(dy, dx),
            radius: Math.max(1.2, tpl.attackRange * 0.85),
            color: tpl.meleeColor ?? '#f2e8d5',
            timestamp: nowMs
          });
          this.applyMonsterHitToPlayer(mon, scaledBaseAtk, targetSp, zone, nowMs);
        }
      }
    }
  }

  private applySpellBuffToPlayer(
    target: ServerPlayer,
    spec: SpellBuffSpec,
    durationMs: number,
    sourceName: string,
    nowMs: number
  ): void {
    target.state.buffs = target.state.buffs.filter((b) => b.id !== spec.id && b.expiresAt > nowMs);
    target.state.buffs.push({
      id: spec.id,
      name: spec.name,
      kind: 'buff',
      expiresAt: nowMs + durationMs,
      attackBonus: spec.attackBonus,
      magicBonus: spec.magicBonus,
      defenseBonus: spec.defenseBonus,
      critBonus: spec.critBonus,
      moveSpeedBonus: spec.moveSpeedBonus,
      hpRegenPerTick: spec.hpRegenPerTick,
      mpRegenPerTick: spec.mpRegenPerTick,
      damageReductionPct: spec.damageReductionPct,
      iconKey: spec.iconKey,
      description: spec.description,
      sourceName
    });
  }

  private applyGroundAurasToZone(zone: ZoneRuntime, nowMs: number, zonePlayers?: ServerPlayer[]): void {
    const iter = zonePlayers ?? Array.from(this.players.values()).filter((p) => p.state.zoneId === zone.id);
    const hasAuras = zone.groundAuras.length > 0;
    for (const sp of iter) {
      if (!hasAuras) {
        if (sp.state.buffs.length > 0 && sp.state.buffs.some((b) => AURA_BUFF_IDS.has(b.id))) {
          sp.state.buffs = sp.state.buffs.filter((b) => !AURA_BUFF_IDS.has(b.id));
        }
        continue;
      }

      const coveredBuffIds = new Set<string>();
      for (const aura of zone.groundAuras) {
        if (aura.expiresAt <= nowMs) continue;
        const isEligible =
          sp.state.id === aura.ownerId ||
          (aura.partyId !== null && sp.state.partyId === aura.partyId);
        if (!isEligible) continue;
        const dist = Math.hypot(sp.state.x - aura.x, sp.state.y - aura.y);
        if (dist <= aura.radius + 0.15) {
          coveredBuffIds.add(aura.buffSpec.id);
          const remainingMs = Math.max(250, aura.expiresAt - nowMs);
          this.applySpellBuffToPlayer(
            sp,
            aura.buffSpec,
            remainingMs,
            `Circle Aura • ${aura.ownerName}`,
            nowMs
          );
        }
      }

      if (sp.state.buffs.some((b) => AURA_BUFF_IDS.has(b.id) && !coveredBuffIds.has(b.id))) {
        sp.state.buffs = sp.state.buffs.filter(
          (b) => !AURA_BUFF_IDS.has(b.id) || coveredBuffIds.has(b.id)
        );
      }
    }
  }

  private recordIncomingHit(
    sp: ServerPlayer,
    sourceName: string,
    amount: number,
    kind: 'melee' | 'ranged' | 'slam' | 'dot',
    nowMs: number
  ): void {
    if (amount <= 0) return;
    sp.recentDamageHits.push({ sourceName, amount, kind, at: nowMs });
    if (sp.recentDamageHits.length > 5) {
      sp.recentDamageHits.splice(0, sp.recentDamageHits.length - 5);
    }
  }

  private handlePlayerDefeat(sp: ServerPlayer, nowMs: number, killerName = 'Unknown Foe'): void {
    if (sp.state.deathRecap) return;
    const zone = this.getZoneForPlayer(sp);
    sp.state.hp = 0;
    sp.state.shieldHp = 0;
    sp.state.blockUntil = 0;
    sp.state.invulnUntil = 0;
    sp.state.isAttacking = false;
    sp.state.targetId = null;
    sp.state.buffs = sp.state.buffs.filter((b) => b.kind !== 'debuff');
    sp.path = [];
    sp.stickVx = 0;
    sp.stickVy = 0;
    sp.lastMoveStepMs = 0;
    sp.attackHeld = false;
    sp.pendingAttack = false;
    sp.pendingInteraction = null;
    this.cancelActiveSkilling(sp, false);

    // Clear aggro from zone monsters targeting the fallen hero
    for (const mon of zone.monsters.values()) {
      mon.threatTable.delete(sp.state.id);
      if (mon.tauntedById === sp.state.id) {
        mon.tauntedById = null;
        mon.tauntUntil = 0;
      }
      if (mon.targetPlayerId === sp.state.id) {
        mon.targetPlayerId = null;
      }
    }

    const canRespawnInInstance = Boolean(zone.pq && !zone.pq.failed);
    const recentHits = sp.recentDamageHits.slice(-3).reverse();
    sp.state.deathRecap = {
      killerName,
      zoneName: zone.map.name,
      recentHits,
      diedAt: nowMs,
      reviveAvailableAt: nowMs + 800,
      canRespawnInInstance
    };
    sp.dirtySave = true;
    sp.send({
      type: 'toast',
      text: canRespawnInInstance
        ? `Defeated by ${killerName} in ${zone.map.name}. Respawn at the chamber entrance or return to Valenhold.`
        : `Defeated by ${killerName} in ${zone.map.name}. Review Death Recap or revive in Valenhold.`,
      tone: 'danger'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleReviveInPq(sp: ServerPlayer, nowMs: number): void {
    if (!sp.state.deathRecap && sp.state.hp > 0) return;
    const zone = this.zones.get(sp.state.zoneId);
    if (!zone?.pq || zone.pq.failed) {
      this.handleReviveInTown(sp, nowMs);
      return;
    }
    sp.state.deathRecap = null;
    sp.recentDamageHits = [];
    sp.path = [];
    sp.stickVx = 0;
    sp.stickVy = 0;
    sp.lastMoveStepMs = 0;
    sp.state.hp = sp.state.maxHp;
    sp.state.mp = sp.state.maxMp;
    sp.state.shieldHp = 0;
    sp.state.blockUntil = 0;
    sp.state.invulnUntil = nowMs + 5000;
    sp.state.x = zone.map.spawnX;
    sp.state.y = zone.map.spawnY;
    sp.state.buffs = sp.state.buffs.filter((b) => b.kind !== 'debuff' && b.id !== 'sanctuary_grace');
    sp.state.buffs.push({
      id: 'sanctuary_grace',
      name: 'Sanctuary Grace',
      kind: 'buff',
      expiresAt: nowMs + 5000,
      damageReductionPct: 1,
      iconKey: 'shield',
      description: 'Brief chamber respawn protection (immune to damage for 5s).',
      sourceName: zone.pq.def.name
    });
    this.emitEffect(zone.id, {
      kind: 'heal',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: sp.state.x,
      toY: sp.state.y,
      text: 'CHAMBER RESPAWN!',
      color: '#7dd3fc',
      timestamp: nowMs
    });
    sp.dirtySave = true;
    sp.send({
      type: 'toast',
      text: 'Respawned at the chamber entrance with full HP/MP and 5s of Sanctuary Grace!',
      tone: 'success'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleReviveInTown(sp: ServerPlayer, nowMs: number): void {
    if (!sp.state.deathRecap && sp.state.hp > 0) return;
    sp.state.deathRecap = null;
    sp.recentDamageHits = [];
    sp.state.hp = sp.state.maxHp;
    sp.state.mp = sp.state.maxMp;
    sp.state.shieldHp = 0;
    sp.state.blockUntil = 0;
    sp.state.invulnUntil = nowMs + 5000;
    sp.state.buffs = sp.state.buffs.filter((b) => b.kind !== 'debuff' && b.id !== 'sanctuary_grace');
    sp.state.buffs.push({
      id: 'sanctuary_grace',
      name: 'Sanctuary Grace',
      kind: 'buff',
      expiresAt: nowMs + 5000,
      damageReductionPct: 1,
      iconKey: 'shield',
      description: 'Brief revive protection granted by Valenhold Sanctuary (immune to damage for 5s).',
      sourceName: 'Valenhold Sanctuary'
    });
    const town = OVERWORLD_BLUEPRINTS.valenhold.map;
    this.teleportPlayer(sp, 'valenhold', town.spawnX, town.spawnY, nowMs);
    this.emitEffect('valenhold', {
      kind: 'heal',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: sp.state.x,
      toY: sp.state.y,
      text: 'SANCTUARY GRACE!',
      color: '#7dd3fc',
      timestamp: nowMs
    });
    sp.dirtySave = true;
    sp.send({
      type: 'toast',
      text: 'Revived at Valenhold Sanctuary with 5s of Sanctuary Grace protection.',
      tone: 'success'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private maybeInflictMonsterDebuff(
    mon: ServerMonster,
    sp: ServerPlayer,
    zone: ZoneRuntime,
    nowMs: number
  ): void {
    if (mon.isTrainingDummy) return;
    if (sp.state.buffs.some((b) => b.id === 'buff_purity_ward' && b.expiresAt > nowMs)) return;
    let debuff: ActiveBuff | null = null;

    if (
      mon.templateId === 'briar_spider' ||
      mon.templateId === 'dune_scorpion' ||
      mon.templateId === 'wb_blightwood_elder' ||
      (mon.templateId === 'mirage_stalker' && this.rng() < 0.45) ||
      (mon.templateId === 'goblin_scout' && this.rng() < 0.45)
    ) {
      const tickDmg = Math.max(4, Math.round(4 + mon.level * 0.7));
      debuff = {
        id: 'debuff_poison',
        name: 'Venom Poison',
        kind: 'debuff',
        expiresAt: nowMs + 8000,
        dotDamagePerTick: tickDmg,
        iconKey: 'poison',
        description: `Toxic venom dealing ${tickDmg} Poison damage every 2s.`,
        sourceName: `Inflicted by ${mon.name}`
      };
    } else if (mon.templateId === 'timber_wolf' && this.rng() < 0.35) {
      const tickDmg = Math.max(5, Math.round(4 + mon.level * 0.75));
      debuff = {
        id: 'debuff_bleed',
        name: 'Rending Bleed',
        kind: 'debuff',
        expiresAt: nowMs + 6000,
        dotDamagePerTick: tickDmg,
        iconKey: 'bleed',
        description: `Deep claw wounds dealing ${tickDmg} Bleed damage every 2s.`,
        sourceName: `Inflicted by ${mon.name}`
      };
    } else if (
      mon.templateId === 'ember_imp' ||
      mon.templateId === 'caldera_magma_hound' ||
      mon.templateId === 'caldera_pyro_acolyte' ||
      mon.templateId === 'caldera_infernal_behemoth' ||
      mon.templateId === 'wb_ember_titan' ||
      mon.templateId === 'wb_caldera_wyrm' ||
      mon.templateId === 'obsidian_overlord_boss' ||
      (mon.templateId === 'caldera_ash_sentinel' && this.rng() < 0.5) ||
      (mon.templateId === 'pharaoh_archon_boss' && this.rng() < 0.5) ||
      mon.affixes?.includes('molten') ||
      (mon.templateId === 'iron_golem' && this.rng() < 0.5)
    ) {
      const tickDmg = Math.max(6, Math.round(5 + mon.level * 0.8));
      debuff = {
        id: 'debuff_burn',
        name: 'Searing Burn',
        kind: 'debuff',
        expiresAt: nowMs + 6000,
        dotDamagePerTick: tickDmg,
        iconKey: 'burn',
        description: `Scorching flames dealing ${tickDmg} Burn damage every 2s.`,
        sourceName: `Inflicted by ${mon.name}`
      };
    } else if (
      mon.templateId === 'crypt_skeleton' ||
      mon.templateId === 'abyssal_archlich_boss' ||
      mon.templateId === 'frost_berserker' ||
      mon.templateId === 'glacier_wyrm' ||
      mon.templateId === 'rime_knight' ||
      mon.templateId === 'wb_glacier_leviathan' ||
      (mon.templateId === 'frost_yeti' && this.rng() < 0.45) ||
      (mon.templateId === 'crypt_warden_boss' && this.rng() < 0.65)
    ) {
      debuff = {
        id: 'debuff_chill',
        name: 'Frostbite Chill',
        kind: 'debuff',
        expiresAt: nowMs + 5000,
        moveSpeedBonus: -0.25,
        iconKey: 'chill',
        description: 'Biting frost slowing movement speed by 25%.',
        sourceName: `Inflicted by ${mon.name}`
      };
    }

    if (!debuff) return;
    const hadAlready = sp.state.buffs.some((b) => b.id === debuff!.id && b.expiresAt > nowMs);
    sp.state.buffs = sp.state.buffs.filter((b) => b.id !== debuff!.id && b.expiresAt > nowMs);
    sp.state.buffs.push(debuff);
    if (!hadAlready) {
      const color = debuff.iconKey === 'poison' ? '#4ade80' : debuff.iconKey === 'burn' ? '#fb923c' : '#38bdf8';
      const tag = debuff.iconKey === 'poison' ? 'POISONED!' : debuff.iconKey === 'burn' ? 'BURNED!' : 'CHILLED!';
      this.emitEffect(zone.id, {
        kind: 'warning',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        text: tag,
        color,
        timestamp: nowMs
      });
    }
  }

  private applyMonsterHitToPlayer(
    mon: ServerMonster,
    attackPower: number,
    sp: ServerPlayer,
    zone: ZoneRuntime,
    nowMs: number,
    fromProjectile = false,
    hitKindOverride?: 'melee' | 'ranged' | 'slam' | 'dot'
  ): void {
    if (sp.state.deathRecap || sp.state.hp <= 0) return;

    // Dodge Roll / Arcane Blink / Sanctuary Grace invulnerability frames
    if (nowMs < sp.state.invulnUntil) {
      this.emitEffect(zone.id, {
        kind: 'dodge',
        fromX: mon.x,
        fromY: mon.y,
        toX: sp.state.x,
        toY: sp.state.y,
        text: 'DODGED!',
        color: '#6ee7b7',
        timestamp: nowMs
      });
      return;
    }

    const stats = computePlayerStats(sp.state, nowMs);
    let dmg = rollMonsterDamage(attackPower, stats.defense, this.rng, {
      monsterLevel: mon.level,
      playerLevel: sp.state.level
    });
    sp.lastCombatAt = nowMs;

    // Damage reduction from protective buffs & ground circles (e.g. Circle of Protection, Permafrost Armor)
    if (stats.damageReductionPct > 0) {
      dmg = Math.max(1, Math.round(dmg * (1 - stats.damageReductionPct)));
    }

    const isBlocking = nowMs < sp.state.blockUntil;
    const isParryCounter =
      isBlocking &&
      !fromProjectile &&
      sp.state.classId === 'knight' &&
      !mon.isBoss &&
      !mon.isWorldBoss &&
      !mon.isTrainingDummy &&
      mon.hp > 0;
    const hadShield = sp.state.shieldHp > 0;
    if (isParryCounter) {
      // Knight Shield Parry: blocks 85% of melee/pounce damage & staggers the attacker open for a full combo punish!
      dmg = Math.max(0, Math.round(dmg * 0.15));
      mon.staggeredUntil = Math.max(mon.staggeredUntil ?? 0, nowMs + 950);
      mon.chargeState = null;
      mon.meleeWindupStartedAt = undefined;
      mon.meleeWindupUntil = undefined;
      mon.meleeTargetX = undefined;
      mon.meleeTargetY = undefined;
      const pushDx = mon.x - sp.state.x;
      const pushDy = mon.y - sp.state.y;
      const pushLen = Math.max(0.001, Math.hypot(pushDx, pushDy));
      mon.hitDirX = pushDx / pushLen;
      mon.hitDirY = pushDy / pushLen;
      mon.hitHeavy = true;
      mon.hitAnimUntil = nowMs + 380;
    } else if (isBlocking && !fromProjectile) {
      // Knight Shield Block mitigates 75% of boss/dummy melee & AoE slam hits
      dmg = Math.max(0, Math.round(dmg * 0.25));
    }

    if (sp.state.shieldHp > 0) {
      const absorbed = Math.min(sp.state.shieldHp, dmg);
      sp.state.shieldHp -= absorbed;
      dmg -= absorbed;
    }

    if (dmg > 0) {
      sp.state.hp = Math.max(0, sp.state.hp - dmg);
      const hitKind = hitKindOverride ?? (fromProjectile ? 'ranged' : 'melee');
      this.recordIncomingHit(sp, mon.name, dmg, hitKind, nowMs);
      if (isTutorialZoneId(zone.id)) {
        const safeFloor = Math.max(1, Math.ceil(sp.state.maxHp * 0.2));
        if (sp.state.hp < safeFloor) {
          sp.state.hp = safeFloor;
        }
      }
      // Elite Affix: Vampiric — heals monster for 25% of damage dealt
      if (mon.hp > 0 && mon.affixes?.includes('vampiric')) {
        const vampHeal = Math.max(1, Math.round(dmg * 0.25));
        mon.hp = Math.min(mon.maxHp, mon.hp + vampHeal);
        this.emitEffect(zone.id, {
          kind: 'heal',
          fromX: mon.x,
          fromY: mon.y,
          toX: mon.x,
          toY: mon.y,
          value: vampHeal,
          text: `+${vampHeal}`,
          color: '#f43f5e',
          timestamp: nowMs
        });
      }
      if (!isBlocking && sp.state.hp > 0) {
        this.maybeInflictMonsterDebuff(mon, sp, zone, nowMs);
      }
    }

    this.emitEffect(zone.id, {
      kind: isBlocking ? 'block' : 'damage',
      fromX: mon.x,
      fromY: mon.y,
      toX: sp.state.x,
      toY: sp.state.y,
      value: dmg,
      text: isParryCounter
        ? 'PARRY!'
        : isBlocking
          ? dmg > 0
            ? `BLOCK -${dmg}`
            : 'BLOCKED!'
          : dmg > 0
            ? `-${dmg}`
            : 'WARDED',
      color: isParryCounter ? '#fde047' : isBlocking ? '#6bb8ff' : dmg > 0 ? '#ff7066' : '#73b3ff',
      timestamp: nowMs
    });
    if (isParryCounter) {
      this.emitEffect(zone.id, {
        kind: 'warning',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: mon.x,
        toY: mon.y - 0.45,
        text: 'STAGGER!',
        color: '#fde047',
        timestamp: nowMs
      });
    }

    if (isBlocking || hadShield) {
      this.tryTriggerCounterWave(sp, zone, nowMs);
    }

    const defXp = this.scaleSkillXp(mon.isTrainingDummy ? 5 : Math.max(4, Math.round(3 + mon.level * 1.4)), sp.state);
    const defLeveled = grantSkillXp(sp.state.skills.defense, defXp);
    sp.dirtySave = true;
    if (defLeveled) {
      const label = `DEFENSE Lv.${sp.state.skills.defense.level}!`;
      this.emitEffect(zone.id, {
        kind: 'skillup',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        text: label,
        color: '#a3e670',
        timestamp: nowMs
      });
      sp.send({ type: 'toast', text: `Skill Up: ${label}`, tone: 'success' });
    }

    if (sp.state.hp <= 0) {
      this.handlePlayerDefeat(sp, nowMs, mon.name);
    }
  }

  private buildZoneSnapshot(
    zone: ZoneRuntime,
    nowMs: number,
    viewerPlayerId?: string,
    zonePlayers?: ServerPlayer[]
  ): ZoneSnapshot {
    const players: PublicPlayer[] = [];
    const iter = zonePlayers ?? this.players.values();
    for (const sp of iter) {
      if (!zonePlayers && sp.state.zoneId !== zone.id) continue;
      players.push({
        id: sp.state.id,
        name: sp.state.name,
        ...(sp.state.isModerator ? { isModerator: true } : {}),
        classId: sp.state.classId,
        jobTier: getPlayerJobTier(sp.state),
        subClass: sp.state.subClass ?? null,
        x: sp.state.x,
        y: sp.state.y,
        dir: sp.state.dir,
        aimX: sp.state.aimX,
        aimY: sp.state.aimY,
        level: sp.state.level,
        hp: sp.state.hp,
        maxHp: sp.state.maxHp,
        shieldHp: sp.state.shieldHp,
        partyId: sp.state.partyId,
        guildId: sp.state.guildId ?? null,
        guildTag: sp.state.guildTag ?? null,
        guildColor: sp.state.guildColor ?? null,
        weaponUpgrade: sp.state.equipment.weapon?.upgradeLevel ?? 0,
        equipped: {
          weapon: sp.state.equipment.weapon?.templateId,
          offhand: sp.state.equipment.offhand?.templateId,
          armor: sp.state.equipment.armor?.templateId,
          helm: sp.state.equipment.helm?.templateId,
          eyewear: sp.state.equipment.eyewear?.templateId,
          boots: sp.state.equipment.boots?.templateId,
          ring: sp.state.equipment.ring?.templateId,
          cape: sp.state.equipment.cape?.templateId,
          gloves: sp.state.equipment.gloves?.templateId,
          amulet: sp.state.equipment.amulet?.templateId
        },
        cosmetics: sp.state.cosmetics ? { ...sp.state.cosmetics } : undefined,
        titleLabel: getEquippedTitleDef(sp.state)?.label ?? null,
        activeDuelOpponentId: sp.state.activeDuelOpponentId ?? null,
        activePetId: sp.state.activePetId ?? null,
        activeMountId: sp.state.activeMountId ?? null,
        isAttacking: sp.state.isAttacking,
        attackAnimUntil: sp.state.attackAnimUntil,
        attackDirX: sp.state.attackDirX,
        attackDirY: sp.state.attackDirY,
        blockUntil: sp.state.blockUntil,
        invulnUntil: sp.state.invulnUntil,
        activeSkill: sp.state.activeSkill ?? null,
        skillNodeId: sp.state.skillNodeId ?? null,
        skillTargetX: sp.state.skillTargetX,
        skillTargetY: sp.state.skillTargetY,
        skillAnimStartedAt: sp.state.skillAnimStartedAt,
        skillAnimUntil: sp.state.skillAnimUntil,
        skillAnimVariant: sp.state.skillAnimVariant ?? null,
        skillActivityIcon: sp.state.skillActivityIcon ?? null,
        skillToolTemplateId: sp.state.skillToolTemplateId ?? null,
        skillToolDrawUntil: sp.state.skillToolDrawUntil,
        combatFeelMode: sp.state.combatFeel?.mode,
        combatAction:
          sp.state.combatAction && nowMs < sp.state.combatAction.endsAt ? sp.state.combatAction : null
      });
    }

    const monsters: MonsterState[] = [];
    for (const mon of zone.monsters.values()) {
      if (mon.hp <= 0) continue;
      monsters.push({
        id: mon.id,
        templateId: mon.templateId,
        name: mon.name,
        x: mon.x,
        y: mon.y,
        dir: mon.dir,
        hp: mon.hp,
        maxHp: mon.maxHp,
        level: mon.level,
        isBoss: mon.isBoss,
        isWorldBoss: mon.isWorldBoss,
        isTrainingDummy: mon.isTrainingDummy,
        isElite: mon.isElite,
        isSuperior: mon.isSuperior,
        affixes: mon.affixes,
        eliteShieldHp: mon.eliteShieldHp,
        isTreasureGoblin: mon.isTreasureGoblin,
        sprite: mon.sprite,
        targetPlayerId: mon.targetPlayerId,
        targetPlayerName: mon.targetPlayerId ? (this.players.get(mon.targetPlayerId)?.state.name ?? null) : null,
        telegraph: mon.telegraph,
        attackAnimUntil: mon.attackAnimUntil,
        attackDirX: mon.attackDirX,
        attackDirY: mon.attackDirY,
        attackStyle: mon.attackStyle,
        chargeState: mon.chargeState,
        chargeStartX: mon.chargeStartX,
        chargeStartY: mon.chargeStartY,
        chargeEndX: mon.chargeEndX,
        chargeEndY: mon.chargeEndY,
        chargeStartedAt: mon.chargeStartedAt,
        chargeWindupUntil: mon.chargeWindupUntil,
        meleeWindupStartedAt: mon.meleeWindupStartedAt,
        meleeWindupUntil: mon.meleeWindupUntil,
        meleeTargetX: mon.meleeTargetX,
        meleeTargetY: mon.meleeTargetY,
        recoverUntil: mon.recoverUntil,
        combatStance: mon.combatStance,
        hitAnimUntil: mon.hitAnimUntil,
        hitDirX: mon.hitDirX,
        hitDirY: mon.hitDirY,
        hitHeavy: mon.hitHeavy,
        hitStutterUntil: mon.hitStutterUntil,
        staggeredUntil: mon.staggeredUntil,
        stunnedUntil: mon.stunnedUntil,
        tauntedById: mon.tauntedById,
        tauntUntil: mon.tauntUntil,
        bossPhase: mon.bossPhase,
        vulnerableUntil: mon.vulnerableUntil,
        chilledUntil: mon.chilledUntil,
        burningUntil: mon.burningUntil,
        poisonedUntil: mon.poisonedUntil,
        bleedingUntil: mon.bleedingUntil,
        exposedUntil: mon.exposedUntil
      });
    }

    const projectiles: ProjectileState[] = [];
    for (const prj of zone.projectiles.values()) {
      projectiles.push({
        id: prj.id,
        ownerKind: prj.ownerKind,
        ownerId: prj.ownerId,
        x: prj.x,
        y: prj.y,
        vx: prj.vx,
        vy: prj.vy,
        radius: prj.radius,
        style: prj.style,
        color: prj.color,
        spellId: prj.spellId ?? prj.sourceSpellId,
        mutatorId: prj.mutatorId
      });
    }

    let pq: PqInstanceInfo | null = null;
    if (zone.pq) {
      const openedChests = zone.pqBonusChests.filter((c) => c.opened).length;
      const totalChests = zone.pqBonusChests.length;
      const bonusTimeLeftMs =
        zone.pq.bonusRoomActive && zone.pq.returnAt ? Math.max(0, zone.pq.returnAt - nowMs) : undefined;

      if (zone.pq.isMultiZone && typeof zone.pqStageIdx === 'number' && zone.pq.stageRuntimes) {
        const roomIdx = zone.pqStageIdx;
        const stage = zone.pq.def.stages[roomIdx] ?? zone.pq.def.stages[zone.pq.def.stages.length - 1];
        const sr = zone.pq.stageRuntimes[roomIdx];
        const isBonusRoom = stage.kind === 'bonus_room';
        const nextStage = zone.pq.def.stages[roomIdx + 1];
        const nextLabel = nextStage?.roomName ?? nextStage?.title ?? 'Next Chamber';
        pq = {
          instanceId: zone.pq.instanceId,
          pqId: zone.pq.def.id,
          name: zone.pq.def.name,
          stageIndex: roomIdx,
          totalStages: zone.pq.def.stages.length,
          stageTitle: isBonusRoom
            ? stage.title
            : zone.pq.completed
              ? 'Belfry Cleared!'
              : stage.title,
          objectiveText: isBonusRoom
            ? `Tap the Gilded Vault Chests before time runs out! (${openedChests}/${totalChests} opened)`
            : zone.pq.completed
              ? 'Horologium defeated! Step through the North Golden Vault Portal for 10 Bonus Chests!'
              : sr?.cleared
                ? `Chamber Cleared! Walk North to ${nextLabel} →`
                : stage.objectiveText,
          progress: isBonusRoom ? openedChests : (sr?.progress ?? 0),
          goal: isBonusRoom ? Math.max(1, totalChests) : (sr?.goal ?? stage.goal),
          timeLeftMs: Math.max(0, zone.pq.expiresAt - nowMs),
          completed: zone.pq.completed,
          failed: zone.pq.failed,
          bonusRoomActive: Boolean(zone.pq.bonusRoomActive && isBonusRoom),
          bonusTimeLeftMs,
          runeHint: !zone.pq.completed && !sr?.cleared ? sr?.hint : undefined,
          isMultiZone: true,
          stageCleared: Boolean(sr?.cleared)
        };
      } else {
        const stage = zone.pq.def.stages[zone.pq.stageIndex] ?? zone.pq.def.stages[zone.pq.def.stages.length - 1];
        pq = {
          instanceId: zone.pq.instanceId,
          pqId: zone.pq.def.id,
          name: zone.pq.def.name,
          stageIndex: zone.pq.stageIndex,
          totalStages: zone.pq.def.stages.length,
          stageTitle: zone.pq.bonusRoomActive
            ? 'Bonus Treasure Room!'
            : zone.pq.completed
              ? 'Dungeon Cleared!'
              : stage.title,
          objectiveText: zone.pq.bonusRoomActive
            ? `Tap the Golden Vault Chests before time runs out! (${openedChests}/${totalChests} opened)`
            : zone.pq.completed
              ? 'Collect your boss loot! Returning to Valenhold soon...'
              : stage.objectiveText,
          progress: zone.pq.bonusRoomActive ? openedChests : zone.pq.progress,
          goal: zone.pq.bonusRoomActive ? Math.max(1, totalChests) : stage.goal,
          timeLeftMs: Math.max(0, zone.pq.expiresAt - nowMs),
          completed: zone.pq.completed,
          failed: zone.pq.failed,
          bonusRoomActive: zone.pq.bonusRoomActive,
          bonusTimeLeftMs,
          runeHint: stage.kind === 'rune_puzzle' && !zone.pq.completed ? zone.pq.runeHint : undefined
        };
      }
    }

    let rift: RiftInstanceInfo | null = null;
    if (zone.rift) {
      rift = {
        instanceId: zone.rift.instanceId,
        tier: zone.rift.tierConfig.tier,
        seed: zone.rift.seed,
        name: zone.rift.tierConfig.name,
        kills: zone.rift.kills,
        killsRequired: zone.rift.killsRequired,
        bossSpawned: true,
        bossDefeated: zone.rift.bossDefeated,
        roomsCount: zone.rift.roomsCount,
        timeLeftMs: Math.max(0, zone.rift.expiresAt - nowMs),
        completed: zone.rift.completed,
        failed: zone.rift.failed
      };
    }

    let trial: TrialArenaInfo | null = null;
    if (zone.trial) {
      const viewer = viewerPlayerId ? this.players.get(viewerPlayerId) : null;
      let enemiesRemaining = 0;
      for (const m of zone.monsters.values()) {
        if (m.hp > 0 && !m.isTrainingDummy) enemiesRemaining += 1;
      }
      trial = {
        instanceId: zone.trial.instanceId,
        wave: zone.trial.wave,
        bestWave: Math.max(viewer?.state.bestTrialWave ?? 0, Math.max(0, zone.trial.wave - 1)),
        enemiesRemaining,
        enemiesTotal: zone.trial.enemiesTotal,
        isBossWave: zone.trial.isBossWave,
        modifierId: zone.trial.modifier?.id ?? null,
        modifierName: zone.trial.modifier?.name ?? 'Standard',
        modifierDesc: zone.trial.modifier?.desc ?? 'Prove your skill against escalating arena waves.',
        modifierColor: zone.trial.modifier?.color ?? '#fbbf24',
        nextWaveInMs: zone.trial.nextWaveAt ? Math.max(0, zone.trial.nextWaveAt - nowMs) : 0,
        timeLeftMs: Math.max(0, zone.trial.waveExpiresAt - nowMs),
        failed: zone.trial.failed,
        totalKills: zone.trial.totalKills
      };
    }

    const groundAuras: GroundAuraState[] = zone.groundAuras
      .filter((a) => a.expiresAt > nowMs)
      .map((a) => ({
        id: a.id,
        kind: a.kind,
        name: a.name,
        ownerId: a.ownerId,
        ownerName: a.ownerName,
        partyId: a.partyId,
        x: a.x,
        y: a.y,
        radius: a.radius,
        color: a.color,
        mutatorId: a.mutatorId,
        createdAt: a.createdAt,
        expiresAt: a.expiresAt
      }));

    const viewerState = viewerPlayerId ? this.players.get(viewerPlayerId)?.state : undefined;
    return {
      zoneId: zone.id,
      zoneName: zone.map.name,
      zoneSubtitle: zone.map.subtitle,
      isSafeZone: zone.map.isSafeZone,
      serverTime: nowMs,
      players,
      monsters,
      projectiles,
      loot: Array.from(zone.loot.values()),
      npcs: zone.map.npcs,
      portals: zone.map.portals,
      obelisks: zone.obelisks,
      shrines: zone.shrines,
      resourceNodes: zone.resourceNodes.map((n) => ({ ...n })),
      questProps: this.buildQuestPropsForPlayer(zone.id, viewerState),
      pqBonusChests: zone.pqBonusChests,
      groundAuras,
      pq,
      rift,
      trial,
      worldBoss: this.buildWorldBossStatus(viewerPlayerId, nowMs),
      miniEvent: this.getMiniWorldEventStatus(nowMs)
    };
  }

  private buildQuestPropsForPlayer(zoneId: string, player?: PlayerState): QuestPropSnapshot[] {
    const defs = getQuestWorldPropsForZone(zoneId);
    if (defs.length === 0) return [];
    const activePropIds = new Set<string>();
    if (player?.quests) {
      for (const [questId, rec] of Object.entries(player.quests)) {
        if (rec.status !== 'in_progress') continue;
        const def = QUEST_DEFINITIONS[questId];
        const obj = def?.stages[rec.stage]?.objective;
        if (obj?.kind === 'inspect_prop') {
          activePropIds.add(obj.propId);
        }
      }
    }
    return defs.map((p) => {
      const stateTag = p.stateFlag && player?.questFlags?.[p.stateFlag] ? p.stateTagWhenSet : undefined;
      return {
        id: p.id,
        x: p.x,
        y: p.y,
        name: p.name,
        visualKind: p.visualKind,
        activeForQuest: activePropIds.has(p.id),
        ...(stateTag ? { stateTag } : {})
      };
    });
  }

  private computeHeavySelfSig(s: PlayerState): string {
    const bankSig = (s.bank ?? []).map((i) => `${i.id}:${i.quantity}:${i.upgradeLevel}:${i.locked ? 1 : 0}`).join(',');
    const sharedSig = (s.sharedBank ?? []).map((i) => `${i.id}:${i.quantity}:${i.upgradeLevel}`).join(',');
    const clogSig = s.collectionLog
      ? Object.entries(s.collectionLog)
          .map(([k, v]) => `${k}=${v}`)
          .join(',')
      : '';
    const bestiarySig = s.bestiaryKills
      ? Object.entries(s.bestiaryKills)
          .map(([k, v]) => `${k}=${v}`)
          .join(',')
      : '';
    const questsSig = s.quests
      ? Object.entries(s.quests)
          .map(([k, q]) => `${k}:${q.status}:${q.stage}:${Object.values(q.counters ?? {}).join('.')}`)
          .join(',')
      : '';
    const questFlagsSig = s.questFlags
      ? Object.entries(s.questFlags)
          .filter(([, v]) => Boolean(v))
          .map(([k]) => k)
          .sort()
          .join(',')
      : '';
    const buybackSig = (s.buybackItems ?? []).map((b) => `${b.item.id}:${b.soldPrice}`).join(',');
    const loadoutsSig = (s.loadouts ?? [])
      .map((l) => (l ? `${l.name}:${Object.entries(l.equipmentIds ?? {}).map(([sl, id]) => `${sl}=${id}`).join('.')}:${l.activeActionBar ?? 0}` : ''))
      .join(',');
    const bountySig = s.dailyBounties
      ? `${s.dailyBounties.dateKey}:${s.dailyBounties.bonusClaimed ? 1 : 0}:${s.dailyBounties.tasks.map((t) => `${t.progress}/${t.claimed ? 1 : 0}`).join(',')}`
      : '';
    const townBoardSig = s.townBoard
      ? `${s.townBoard.dateKey}:${s.townBoard.completedToday}:${s.townBoard.dailyChestClaimed ? 1 : 0}:${s.townBoard.streak}:${s.townBoard.activeContracts.map((c) => `${c.id}=${c.progress}/${c.claimed ? 1 : 0}`).join(',')}:${s.townBoard.claimedIds.length}`
      : '';
    const diarySig = `${(s.claimedDiaries ?? []).join(',')}:${JSON.stringify(s.diaryStats ?? {})}`;
    return `${bankSig}|${sharedSig}|${clogSig}|${bestiarySig}|${questsSig}|${questFlagsSig}|${buybackSig}|${loadoutsSig}|${bountySig}|${townBoardSig}|${diarySig}`;
  }

  private computeInvSig(s: PlayerState): string {
    const inv = s.inventory
      .map(
        (i) =>
          `${i.id}:${i.quantity}:${i.upgradeLevel}:${i.locked ? 1 : 0}:${i.imbuedRune?.id ?? ''}:${Object.values(i.bonusStats ?? {}).join('.')}`
      )
      .join(',');
    const q = (s.questItems ?? []).map((qi) => `${qi.id}:${qi.quantity}`).join(',');
    const pouches = s.resourcePouches
      ? RESOURCE_POUCH_KINDS.map((k) => {
          const b = s.resourcePouches?.[k];
          return b
            ? `${k}:${Object.entries(b)
                .filter(([, qty]) => qty > 0)
                .sort(([a], [c]) => a.localeCompare(c))
                .map(([id, qty]) => `${id}=${qty}`)
                .join('.')}`
            : '';
        }).join(';')
      : '';
    const belt = s.toolBelt
      ? Object.entries(s.toolBelt)
          .map(([slot, it]) => (it ? `${slot}=${it.id}` : ''))
          .sort()
          .join(',')
      : '';
    return `${inv}|${q}|${pouches}|${belt}`;
  }

  private computeEquipSig(s: PlayerState): string {
    return Object.entries(s.equipment)
      .map(([slot, i]) =>
        i ? `${slot}=${i.id}:${i.upgradeLevel}:${i.imbuedRune?.id ?? ''}:${Object.values(i.bonusStats ?? {}).join('.')}` : ''
      )
      .join(',');
  }

  private computeSkillsSig(s: PlayerState): string {
    return Object.entries(s.skills)
      .map(([k, sk]) => `${k}:${sk.level}:${sk.xp}`)
      .join(',');
  }

  private computeProgressSig(s: PlayerState): string {
    const ranks = Object.entries(s.skillRanks ?? {})
      .map(([k, v]) => `${k}=${v}`)
      .join(',');
    const bars = `${(s.actionBars ?? []).map((b) => b.join(',')).join(';')}|${(s.movementSlots ?? []).join(',')}`;
    const slayer = `${s.slayerPoints ?? 0}:${s.slayerStreak ?? 0}:${s.slayerTask?.monsterTemplateId ?? ''}:${s.slayerTask?.killed ?? 0}/${s.slayerTask?.required ?? 0}:${(s.slayerBlockedMonsters ?? []).join(',')}:${(s.slayerUnlocks ?? []).join(',')}`;
    const unlocks = [
      (s.discoveredZones ?? []).join(','),
      (s.ownedPets ?? []).join(','),
      (s.ownedMounts ?? []).join(','),
      (s.blockedNames ?? []).join(','),
      (s.friends ?? []).join(','),
      (s.quickConsumables ?? []).join(','),
      s.cosmetics ? `${s.cosmetics.hairStyle ?? ''}:${s.cosmetics.hairColor ?? ''}:${s.cosmetics.cloakTint ?? ''}:${s.cosmetics.titleId ?? ''}` : '',
      s.tutorial ? (s.tutorial.completed ? '1' : JSON.stringify(s.tutorial)) : ''
    ].join('|');
    return `${ranks}#${bars}#${slayer}#${unlocks}`;
  }

  private sendZoneSnapshotToPlayer(
    sp: ServerPlayer,
    nowMs: number,
    parties?: PartyState[],
    tickCache?: {
      partiesSig: string;
      guildDirectory: GuildSummary[];
      zoneBaseCache: Map<string, ZoneSnapshot>;
      onlineByNameLower: Map<string, ServerPlayer>;
      playersByZone: Map<string, ServerPlayer[]>;
    }
  ): void {
    const zone = this.getZoneForPlayer(sp);
    if (!tickCache) {
      // Mid-tick action snapshot: advance any active stick movement right up to `nowMs` before
      // serializing `self` so `sp.state.x/y`, `ackMoveElapsedMs`, and `snapshot.serverTime` agree.
      this.stepPlayerStickSubTick(sp, zone, nowMs);
      if (sp.state.zoneId !== zone.id) {
        // Portal transition triggered during sub-tick step already sent zone_change + fresh snapshot
        return;
      }
    }
    const ackMoveElapsedMs =
      sp.lastMoveSeq > 0 && sp.lastMoveSeqAtMs > 0 && sp.lastMoveStepMs >= sp.lastMoveSeqAtMs
        ? Math.max(0, Math.round(sp.lastMoveStepMs - sp.lastMoveSeqAtMs))
        : undefined;
    let snapshot: ZoneSnapshot;
    if (tickCache) {
      let base = tickCache.zoneBaseCache.get(zone.id);
      if (!base) {
        base = this.buildZoneSnapshot(zone, nowMs, undefined, tickCache.playersByZone.get(zone.id) ?? []);
        tickCache.zoneBaseCache.set(zone.id, base);
      }
      const trial =
        base.trial && zone.trial
          ? {
              ...base.trial,
              bestWave: Math.max(sp.state.bestTrialWave ?? 0, Math.max(0, zone.trial.wave - 1))
            }
          : base.trial;
      snapshot = {
        ...base,
        trial,
        questProps: this.buildQuestPropsForPlayer(zone.id, sp.state),
        worldBoss: this.buildWorldBossStatus(sp.state.id, nowMs)
      };
    } else {
      snapshot = this.buildZoneSnapshot(zone, nowMs, sp.state.id);
    }

    const dirList = tickCache ? tickCache.guildDirectory : this.listGuildDirectory();
    const shouldSendGuildDir = sp.lastSentGuildDirRev !== this.guildDirectoryRevision;
    if (shouldSendGuildDir) {
      sp.lastSentGuildDirRev = this.guildDirectoryRevision;
    }

    const partiesList = parties ?? this.listParties();
    const guildSnap = this.getPlayerGuildSnapshot(sp.state, nowMs);
    const friendsList = this.buildFriendsList(sp, tickCache?.onlineByNameLower);
    const pendingPartyInvites = this.getPendingPartyInvites(sp.state.id, nowMs);
    const pendingGuildInvites = this.getPendingGuildInvites(sp.state.id, nowMs);
    const pendingTradeInvites = this.getPendingTradeInvites(sp.state.id, nowMs);
    const activeTrade = this.buildTradeSessionViewForPlayer(sp.state.id);

    const resourceNodesSig = snapshot.resourceNodes
      .map((n) => `${n.id}:${n.x}:${n.y}:${n.hp}:${n.maxHp}:${n.depletedUntil > 0 ? 1 : 0}`)
      .join(',');
    const worldBossSig = snapshot.worldBoss
      ? `${snapshot.worldBoss.state}:${snapshot.worldBoss.bossTemplateId}:${snapshot.worldBoss.hp}:${snapshot.worldBoss.maxHp}:${snapshot.worldBoss.startsAt}:${snapshot.worldBoss.expiresAt}:${snapshot.worldBoss.zoneId}:${snapshot.worldBoss.contributorCount}:${snapshot.worldBoss.myDamage}`
      : 'none';
    const miniEventSig = snapshot.miniEvent
      ? `${snapshot.miniEvent.id}:${snapshot.miniEvent.state}:${snapshot.miniEvent.endsAt}:${snapshot.miniEvent.nextStartsAt}`
      : 'none';
    const questPropsSig = (snapshot.questProps ?? [])
      .map((p) => `${p.id}:${p.activeForQuest ? 1 : 0}:${p.stateTag ?? ''}`)
      .join(',');

    if (!tickCache) {
      // Direct action response: send full authoritative state and refresh delta signatures
      sp.lastTickZoneId = zone.id;
      sp.lastTickResourceNodesSig = resourceNodesSig;
      sp.lastTickWorldBossSig = worldBossSig;
      sp.lastTickMiniEventSig = miniEventSig;
      sp.lastTickQuestPropsSig = questPropsSig;
      sp.lastTickPartiesSig = JSON.stringify(partiesList);
      sp.lastTickGuildSig = JSON.stringify(guildSnap);
      sp.lastTickFriendsSig = JSON.stringify(friendsList);
      sp.lastTickInvitesSig = JSON.stringify([pendingPartyInvites, pendingGuildInvites, pendingTradeInvites, activeTrade]);
      sp.lastTickHeavySelfSig = this.computeHeavySelfSig(sp.state);
      sp.lastTickInvSig = this.computeInvSig(sp.state);
      sp.lastTickEquipSig = this.computeEquipSig(sp.state);
      sp.lastTickSkillsSig = this.computeSkillsSig(sp.state);
      sp.lastTickProgressSig = this.computeProgressSig(sp.state);
      sp.send({
        type: 'state',
        self: sp.state,
        ...(sp.lastMoveSeq > 0 ? { ackMoveSeq: sp.lastMoveSeq } : {}),
        ...(ackMoveElapsedMs !== undefined ? { ackMoveElapsedMs } : {}),
        snapshot,
        parties: partiesList,
        guild: guildSnap,
        ...(shouldSendGuildDir ? { guildDirectory: dirList } : {}),
        pendingPartyInvites,
        pendingGuildInvites,
        friends: friendsList,
        pendingTradeInvites,
        activeTrade
      });
      return;
    }

    // 20Hz tick delta sync: omit unchanged heavy/medium PlayerState sections, static zone metadata & unchanged social lists
    const sendParties = sp.lastTickPartiesSig !== tickCache.partiesSig;
    if (sendParties) sp.lastTickPartiesSig = tickCache.partiesSig;

    const guildSig = JSON.stringify(guildSnap);
    const sendGuild = sp.lastTickGuildSig !== guildSig;
    if (sendGuild) sp.lastTickGuildSig = guildSig;

    const friendsSig = JSON.stringify(friendsList);
    const sendFriends = sp.lastTickFriendsSig !== friendsSig;
    if (sendFriends) sp.lastTickFriendsSig = friendsSig;

    const invitesSig = JSON.stringify([pendingPartyInvites, pendingGuildInvites, pendingTradeInvites, activeTrade]);
    const sendInvites = sp.lastTickInvitesSig !== invitesSig;
    if (sendInvites) sp.lastTickInvitesSig = invitesSig;

    const heavySelfSig = this.computeHeavySelfSig(sp.state);
    const sameHeavy = sp.lastTickHeavySelfSig === heavySelfSig;
    if (!sameHeavy) sp.lastTickHeavySelfSig = heavySelfSig;

    const invSig = this.computeInvSig(sp.state);
    const sameInv = sp.lastTickInvSig === invSig;
    if (!sameInv) sp.lastTickInvSig = invSig;

    const equipSig = this.computeEquipSig(sp.state);
    const sameEquip = sp.lastTickEquipSig === equipSig;
    if (!sameEquip) sp.lastTickEquipSig = equipSig;

    const skillsSig = this.computeSkillsSig(sp.state);
    const sameSkills = sp.lastTickSkillsSig === skillsSig;
    if (!sameSkills) sp.lastTickSkillsSig = skillsSig;

    const progressSig = this.computeProgressSig(sp.state);
    const sameProgress = sp.lastTickProgressSig === progressSig;
    if (!sameProgress) sp.lastTickProgressSig = progressSig;

    const useSelfDelta = sameHeavy || sameInv || sameEquip || sameSkills || sameProgress;
    let selfPayload: PlayerState = sp.state;
    if (useSelfDelta) {
      const partial: Partial<PlayerState> = { ...sp.state };
      if (sameHeavy) {
        delete partial.bank;
        delete partial.sharedBank;
        delete partial.collectionLog;
        delete partial.bestiaryKills;
        delete partial.quests;
        delete partial.questFlags;
        delete partial.buybackItems;
        delete partial.loadouts;
        delete partial.dailyBounties;
        delete partial.townBoard;
        delete partial.claimedDiaries;
        delete partial.diaryStats;
      }
      if (sameInv) {
        delete partial.inventory;
        delete partial.questItems;
      }
      if (sameEquip) {
        delete partial.equipment;
      }
      if (sameSkills) {
        delete partial.skills;
      }
      if (sameProgress) {
        delete partial.skillRanks;
        delete partial.actionBars;
        delete partial.movementSlots;
        delete partial.discoveredZones;
        delete partial.slayerTask;
        delete partial.slayerBlockedMonsters;
        delete partial.slayerUnlocks;
        delete partial.ownedPets;
        delete partial.ownedMounts;
        delete partial.cosmetics;
        delete partial.blockedNames;
        delete partial.friends;
        delete partial.quickConsumables;
        delete partial.tutorial;
      }
      selfPayload = partial as PlayerState;
    }

    const useSnapshotDelta = sp.lastTickZoneId === zone.id;
    let snapshotPayload: ZoneSnapshot = snapshot;
    if (useSnapshotDelta) {
      const partialSnap: Partial<ZoneSnapshot> = { ...snapshot };
      // Static zone geometry/NPCs/portals are already cached from initial full state / zone_change
      // Preserve portals in multi-zone PQs where the North Ascension Gate unlocks mid-room!
      delete partialSnap.npcs;
      if (!zone.pq?.isMultiZone) {
        delete partialSnap.portals;
      }
      delete partialSnap.zoneName;
      delete partialSnap.zoneSubtitle;
      delete partialSnap.isSafeZone;
      if (sp.lastTickResourceNodesSig === resourceNodesSig) {
        delete partialSnap.resourceNodes;
      }
      if (sp.lastTickWorldBossSig === worldBossSig) {
        delete partialSnap.worldBoss;
      }
      if (sp.lastTickMiniEventSig === miniEventSig) {
        delete partialSnap.miniEvent;
      }
      if (sp.lastTickQuestPropsSig === questPropsSig) {
        delete partialSnap.questProps;
      }
      snapshotPayload = partialSnap as ZoneSnapshot;
    }
    sp.lastTickZoneId = zone.id;
    sp.lastTickResourceNodesSig = resourceNodesSig;
    sp.lastTickWorldBossSig = worldBossSig;
    sp.lastTickMiniEventSig = miniEventSig;
    sp.lastTickQuestPropsSig = questPropsSig;

    sp.send({
      type: 'state',
      self: selfPayload,
      ...(useSelfDelta ? { selfDelta: true } : {}),
      ...(sp.lastMoveSeq > 0 ? { ackMoveSeq: sp.lastMoveSeq } : {}),
      ...(ackMoveElapsedMs !== undefined ? { ackMoveElapsedMs } : {}),
      snapshot: snapshotPayload,
      ...(useSnapshotDelta ? { snapshotDelta: true } : {}),
      ...(sendParties ? { parties: partiesList } : {}),
      ...(sendGuild ? { guild: guildSnap } : {}),
      ...(shouldSendGuildDir ? { guildDirectory: dirList } : {}),
      ...(sendInvites
        ? {
            pendingPartyInvites,
            pendingGuildInvites,
            pendingTradeInvites,
            activeTrade
          }
        : {}),
      ...(sendFriends ? { friends: friendsList } : {})
    });
  }

  private async runFlushPass(): Promise<void> {
    for (const sp of Array.from(this.players.values())) {
      if (!sp.dirtySave) continue;
      // Clear dirtySave BEFORE awaiting async save so concurrent mutations re-arm dirtySave cleanly
      sp.dirtySave = false;
      const snapshot = structuredClone(sp.state);
      try {
        await this.store.save(snapshot);
      } catch (err) {
        sp.dirtySave = true;
        console.error(`[GameWorld] Failed to save player ${sp.state.name}:`, err);
      }
    }
    if (this.guildsDirty && (this.store.saveDirtyGuilds || this.store.saveGuilds)) {
      const dirtyIds = Array.from(this.dirtyGuildIds);
      const deleteIds = Array.from(this.deletedGuildIds);
      this.guildsDirty = false;
      this.dirtyGuildIds.clear();
      this.deletedGuildIds.clear();
      try {
        if (this.store.saveDirtyGuilds) {
          const upserts: GuildState[] = [];
          for (const gid of dirtyIds) {
            const g = this.guilds.get(gid);
            if (g) upserts.push(structuredClone(g));
          }
          if (upserts.length > 0 || deleteIds.length > 0) {
            await this.store.saveDirtyGuilds(upserts, deleteIds);
          }
        } else if (this.store.saveGuilds) {
          const snapshot = structuredClone(Array.from(this.guilds.values()));
          await this.store.saveGuilds(snapshot);
        }
      } catch (err) {
        this.guildsDirty = true;
        for (const gid of dirtyIds) this.dirtyGuildIds.add(gid);
        for (const gid of deleteIds) this.deletedGuildIds.add(gid);
        console.error('[GameWorld] Failed to save guilds:', err);
      }
    }
    if (this.marketDirty && this.store.saveMarket) {
      this.marketDirty = false;
      const snapshot = structuredClone(this.getMarketPersistState());
      try {
        await this.store.saveMarket(snapshot);
      } catch (err) {
        this.marketDirty = true;
        console.error('[GameWorld] Failed to save market:', err);
      }
    }
  }

  async flushDirtySaves(): Promise<void> {
    if (this.activeFlushPromise) {
      // Wait for any in-flight flush to finish, then run a final drain pass (critical for clean shutdown!)
      await this.activeFlushPromise;
    }
    const pass = (async () => {
      this.isFlushingSaves = true;
      try {
        await this.runFlushPass();
      } finally {
        this.isFlushingSaves = false;
      }
    })();
    this.activeFlushPromise = pass;
    try {
      await pass;
    } finally {
      if (this.activeFlushPromise === pass) {
        this.activeFlushPromise = null;
      }
    }
  }

  // =========================================================================
  // Timed World Bosses
  // =========================================================================

  private broadcastRealmToast(text: string, tone: 'info' | 'success' | 'warning' | 'danger'): void {
    for (const sp of this.players.values()) {
      // Keep Starfall Archipelago free of distracting mainland World Boss / Buff notifications
      if (isTutorialZoneId(sp.state.zoneId)) continue;
      sp.send({ type: 'toast', text, tone });
    }
  }

  private getCurrentWorldBossEntry() {
    return WORLD_BOSS_ROTATION[this.worldBossRotationIdx % WORLD_BOSS_ROTATION.length];
  }

  private recordWorldBossDamage(sp: ServerPlayer, damage: number): void {
    if (damage <= 0) return;
    const prev = this.worldBossDamage.get(sp.state.id);
    if (prev) {
      prev.damage += damage;
      prev.name = sp.state.name;
    } else {
      this.worldBossDamage.set(sp.state.id, {
        playerId: sp.state.id,
        name: sp.state.name,
        damage
      });
      this.progressDailyBounty(sp, 'boss_activity', 1);
      // Dynamically scale World Boss max HP as additional contributors join the fight (preserving % HP)
      if (this.worldBossDamage.size > 1 && this.worldBossZoneId && this.worldBossMonsterId) {
        const wbZone = this.zones.get(this.worldBossZoneId);
        const boss = wbZone?.monsters.get(this.worldBossMonsterId);
        if (boss && boss.hp > 0) {
          const baseMax = boss.worldBossBaseMaxHp ?? boss.maxHp;
          boss.worldBossBaseMaxHp = baseMax;
          const mult = Math.min(4.0, 1 + (this.worldBossDamage.size - 1) * 0.35);
          const nextMax = Math.round(baseMax * mult);
          if (nextMax > boss.maxHp) {
            const hpRatio = Math.max(0.01, Math.min(1, boss.hp / Math.max(1, boss.maxHp)));
            boss.maxHp = nextMax;
            boss.hp = Math.max(1, Math.round(nextMax * hpRatio));
          }
        }
      }
    }
  }

  /**
   * Deterministic helper (used in tests and admin triggers) to start a World Boss countdown or immediate spawn.
   */
  triggerWorldBoss(nowMs = Date.now(), rotationIdx?: number, warningMs = 0): ServerMonster | null {
    if (this.worldBossZoneId && this.worldBossMonsterId) {
      const prevZone = this.zones.get(this.worldBossZoneId);
      prevZone?.monsters.delete(this.worldBossMonsterId);
      this.worldBossMonsterId = null;
      this.worldBossZoneId = null;
    }
    if (typeof rotationIdx === 'number' && Number.isFinite(rotationIdx)) {
      const len = WORLD_BOSS_ROTATION.length;
      this.worldBossRotationIdx = ((Math.floor(rotationIdx) % len) + len) % len;
    }
    this.worldBossDamage.clear();
    if (warningMs > 0) {
      this.worldBossState = 'upcoming';
      this.worldBossNextSpawnAt = nowMs + warningMs;
      this.worldBossStartsAt = nowMs + warningMs;
      this.worldBossExpiresAt = 0;
      this.worldBossWarned = true;
      const entry = this.getCurrentWorldBossEntry();
      const secs = Math.max(1, Math.round(warningMs / 1000));
      this.broadcastChat({
        id: generateId(),
        channel: 'system',
        sender: 'World Boss',
        text: `👑 ${entry.name} (${entry.title}, Lv.${entry.level}) is manifesting in ${entry.zoneName} in ${secs}s! Rally via World Map!`,
        timestamp: nowMs
      });
      this.broadcastRealmToast(`👑 World Boss: ${entry.name} arrives in ${entry.zoneName} in ${secs}s!`, 'warning');
      return null;
    }
    return this.spawnActiveWorldBoss(nowMs);
  }

  private spawnActiveWorldBoss(nowMs: number): ServerMonster | null {
    const entry = this.getCurrentWorldBossEntry();
    const zone = this.zones.get(entry.zoneId);
    if (!zone) return null;
    const spawned = this.spawnMonsterInZone(zone, entry.templateId, entry.spawnX, entry.spawnY, {
      isWorldBoss: true,
      customName: entry.name
    });
    if (!spawned) return null;
    spawned.worldBossBaseMaxHp = spawned.maxHp;
    this.worldBossState = 'active';
    this.worldBossStartsAt = nowMs;
    this.worldBossExpiresAt = nowMs + WORLD_BOSS_DURATION_MS;
    this.worldBossNextSpawnAt = nowMs;
    this.worldBossMonsterId = spawned.id;
    this.worldBossZoneId = zone.id;
    this.worldBossWarned = true;
    this.worldBossDamage.clear();

    this.broadcastChat({
      id: generateId(),
      channel: 'system',
      sender: 'World Boss',
      text: `👑 WORLD BOSS SPAWNED: ${entry.name} (Lv.${entry.level}) has appeared in ${entry.zoneName}! All contributors earn guaranteed boss loot & a chance at the Mythic Glacier Frost Stag mount!`,
      timestamp: nowMs
    });
    this.broadcastRealmToast(`👑 ${entry.name} has spawned in ${entry.zoneName}!`, 'danger');
    return spawned;
  }

  private updateWorldBoss(nowMs: number): void {
    if (this.worldBossState === 'cooldown') {
      if (nowMs >= this.worldBossNextSpawnAt) {
        this.spawnActiveWorldBoss(nowMs);
      } else if (!this.worldBossWarned && nowMs >= this.worldBossNextSpawnAt - WORLD_BOSS_WARNING_MS) {
        this.worldBossState = 'upcoming';
        this.worldBossStartsAt = this.worldBossNextSpawnAt;
        this.worldBossWarned = true;
        const entry = this.getCurrentWorldBossEntry();
        const secs = Math.max(1, Math.round((this.worldBossNextSpawnAt - nowMs) / 1000));
        this.broadcastChat({
          id: generateId(),
          channel: 'system',
          sender: 'World Boss',
          text: `👑 ${entry.name} (${entry.title}, Lv.${entry.level}) will awaken in ${entry.zoneName} in ${secs}s!`,
          timestamp: nowMs
        });
        this.broadcastRealmToast(`👑 World Boss: ${entry.name} spawns in ${entry.zoneName} in ${secs}s!`, 'warning');
      }
      return;
    }

    if (this.worldBossState === 'upcoming') {
      if (nowMs >= this.worldBossNextSpawnAt) {
        this.spawnActiveWorldBoss(nowMs);
      }
      return;
    }

    // Active state: check expiry or unexpected removal
    const zone = this.worldBossZoneId ? this.zones.get(this.worldBossZoneId) : null;
    const boss = zone && this.worldBossMonsterId ? zone.monsters.get(this.worldBossMonsterId) : null;
    if (!boss || boss.hp <= 0 || nowMs >= this.worldBossExpiresAt) {
      const entry = this.getCurrentWorldBossEntry();
      if (zone && boss) {
        zone.monsters.delete(boss.id);
        for (const p of this.players.values()) {
          if (p.state.targetId === boss.id) this.clearTarget(p);
        }
        this.broadcastChat({
          id: generateId(),
          channel: 'system',
          sender: 'World Boss',
          text: `👑 ${entry.name} vanished back into the mist of ${entry.zoneName}.`,
          timestamp: nowMs
        });
      }
      this.worldBossMonsterId = null;
      this.worldBossZoneId = null;
      this.worldBossDamage.clear();
      this.worldBossRotationIdx = (this.worldBossRotationIdx + 1) % WORLD_BOSS_ROTATION.length;
      this.worldBossState = 'cooldown';
      this.worldBossNextSpawnAt = nowMs + WORLD_BOSS_INTERVAL_MS;
      this.worldBossWarned = false;
    }
  }

  private handleWorldBossDefeat(killer: ServerPlayer, zone: ZoneRuntime, mon: ServerMonster, nowMs: number): void {
    const entry = WORLD_BOSS_BY_TEMPLATE[mon.templateId] ?? this.getCurrentWorldBossEntry();
    if (!this.worldBossDamage.has(killer.state.id)) {
      this.recordWorldBossDamage(killer, Math.max(1, mon.maxHp));
    }

    const ranked = Array.from(this.worldBossDamage.values()).sort((a, b) => b.damage - a.damage);

    for (let idx = 0; idx < ranked.length; idx++) {
      const contrib = ranked[idx];
      const rank = idx + 1;
      const contribSp = this.players.get(contrib.playerId);
      if (!contribSp) continue;
      const contribZone = this.getZoneForPlayer(contribSp);
      const top3Bonus = rank <= 3 ? 1.25 : 1;
      const goldGain = Math.round(entry.rewardGold * top3Bonus);
      const xpGain = this.scaleCharXp(Math.round(entry.rewardXp * top3Bonus), contribSp.state);

      contribSp.state.gold += goldGain;
      const { leveledUp } = grantCharacterXp(contribSp.state, xpGain);
      if (leveledUp) {
        this.emitEffect(contribZone.id, {
          kind: 'levelup',
          fromX: contribSp.state.x,
          fromY: contribSp.state.y,
          toX: contribSp.state.x,
          toY: contribSp.state.y,
          text: `LEVEL ${contribSp.state.level}!`,
          color: '#ffd54f',
          timestamp: nowMs
        });
      }

      const bonusStone = hasDiaryPerk(contribSp.state, 'caldera_endgame_fortune') ? 1 : 0;
      const stones = createItemInstance('starlight_stone', {
        id: generateId(),
        quantity: (rank <= 3 ? 3 : 2) + bonusStone
      });
      if (!this.addItemToInventory(contribSp.state, stones)) {
        this.spawnGroundLoot(
          contribZone,
          contribSp.state.x,
          contribSp.state.y,
          { item: stones, rarity: 'uncommon', label: `${stones.quantity}x ${stones.name}` },
          nowMs
        );
      }

      const useSigDrop = entry.signatureDropIds.length > 0 && this.rng() < 0.55;
      const chosenTplId = useSigDrop
        ? entry.signatureDropIds[Math.floor(this.rng() * entry.signatureDropIds.length)]
        : this.pickTieredEndgameRelic(entry.level, contribSp.state.classId, 0.4);
      const minRarity = rank <= 3 ? 'epic' : 'rare';
      const rar = rollRarity(this.rng, minRarity, 0.7);
      const relic = createItemInstance(chosenTplId, { id: generateId(), rarity: rar, rng: this.rng });
      recordCollectionLogItem(contribSp.state, relic.templateId);
      if (!this.addItemToInventory(contribSp.state, relic)) {
        this.spawnGroundLoot(
          contribZone,
          contribSp.state.x,
          contribSp.state.y,
          { item: relic, rarity: relic.rarity, label: `[${RARITY_TABLE[relic.rarity].label}] ${relic.name}` },
          nowMs
        );
      }

      const mountChance = rank <= 3 ? WORLD_BOSS_TOP3_MOUNT_DROP_CHANCE : WORLD_BOSS_MOUNT_DROP_CHANCE;
      this.tryRollMountDrop(contribSp, contribZone, entry.signatureMountId, mountChance, entry.name, nowMs);
      contribSp.dirtySave = true;

      contribSp.send({
        type: 'toast',
        text: `👑 ${entry.name} slain! Rank #${rank} (${contrib.damage} dmg): +${goldGain}g, +${xpGain} XP & [${RARITY_TABLE[relic.rarity].label}] ${relic.name}!`,
        tone: 'success'
      });
    }

    const topSummary = ranked
      .slice(0, 3)
      .map((c, i) => `#${i + 1} ${c.name} (${c.damage})`)
      .join(', ');

    this.broadcastChat({
      id: generateId(),
      channel: 'system',
      sender: 'World Boss',
      text: `👑 ${entry.name} was defeated in ${zone.map.name}! Top Damage: ${topSummary || killer.state.name}.`,
      timestamp: nowMs
    });

    this.worldBossMonsterId = null;
    this.worldBossZoneId = null;
    this.worldBossDamage.clear();
    this.worldBossRotationIdx = (this.worldBossRotationIdx + 1) % WORLD_BOSS_ROTATION.length;
    this.worldBossState = 'cooldown';
    this.worldBossNextSpawnAt = nowMs + WORLD_BOSS_INTERVAL_MS;
    this.worldBossWarned = false;
  }

  getWorldBossStatus(viewerPlayerId?: string, nowMs = Date.now()): WorldBossStatus {
    return this.buildWorldBossStatus(viewerPlayerId, nowMs);
  }

  private buildWorldBossStatus(viewerPlayerId: string | undefined, nowMs: number): WorldBossStatus {
    const entry = this.getCurrentWorldBossEntry();
    const tpl = MONSTER_TEMPLATES[entry.templateId];
    let hp = tpl?.maxHp ?? 1000;
    let maxHp = tpl?.maxHp ?? 1000;

    if (this.worldBossState === 'active' && this.worldBossZoneId && this.worldBossMonsterId) {
      const zone = this.zones.get(this.worldBossZoneId);
      const boss = zone?.monsters.get(this.worldBossMonsterId);
      if (boss) {
        hp = boss.hp;
        maxHp = boss.maxHp;
      }
    }

    const topContributors = Array.from(this.worldBossDamage.values())
      .sort((a, b) => b.damage - a.damage)
      .slice(0, 3)
      .map((c) => ({ name: c.name, damage: c.damage }));

    const myDamage = viewerPlayerId ? (this.worldBossDamage.get(viewerPlayerId)?.damage ?? 0) : 0;

    return {
      state: this.worldBossState,
      bossTemplateId: entry.templateId,
      bossName: entry.name,
      bossTitle: entry.title,
      zoneId: entry.zoneId,
      zoneName: entry.zoneName,
      level: entry.level,
      accentColor: entry.accentColor,
      hp,
      maxHp,
      startsAt: this.worldBossStartsAt || this.worldBossNextSpawnAt,
      expiresAt: this.worldBossExpiresAt,
      nextSpawnAt: this.worldBossNextSpawnAt > nowMs ? this.worldBossNextSpawnAt : nowMs,
      contributorCount: this.worldBossDamage.size,
      myDamage,
      topContributors
    };
  }

  // =========================================================================
  // Valenhold Grand Exchange 2.0 (Listings, Buy Orders, 72h Expiry & Price History)
  // =========================================================================

  private getMarketPersistState(): MarketPersistState {
    return {
      listings: this.marketListings,
      buyOrders: this.marketBuyOrders,
      mailbox: this.marketMailbox,
      recentSales: this.marketRecentSales,
      playerMail: this.playerMail
    };
  }

  private persistMarket(): void {
    this.marketDirty = true;
    if (this.store.saveMarket) {
      const snapshot = structuredClone(this.getMarketPersistState());
      this.marketDirty = false;
      void this.store.saveMarket(snapshot).catch((err) => {
        this.marketDirty = true;
        console.error('[GameWorld] Failed to save market:', err);
      });
    }
  }

  private sweepExpiredMarket(nowMs: number, force = false): void {
    if (!force && this.lastMarketSweepAt > 0 && nowMs - this.lastMarketSweepAt < 30_000) return;
    this.lastMarketSweepAt = nowMs;

    let changed = false;
    const notifyPlayerIds = new Set<string>();

    const keptListings: MarketListing[] = [];
    for (const listing of this.marketListings) {
      const exp = listing.expiresAt ?? listing.listedAt + MARKET_LISTING_TTL_MS;
      if (nowMs >= exp) {
        const qtyLabel = listing.item.quantity > 1 ? `${listing.item.quantity}x ` : '';
        this.marketMailbox.unshift({
          id: `mail_${generateId().slice(0, 10)}`,
          recipientId: listing.sellerId,
          kind: 'returned_item',
          item: structuredClone(listing.item),
          summary: `Expired listing (72h): ${qtyLabel}${listing.item.name}`,
          createdAt: nowMs
        });
        notifyPlayerIds.add(listing.sellerId);
        changed = true;
      } else {
        keptListings.push(listing);
      }
    }
    this.marketListings = keptListings;

    const keptOrders: MarketBuyOrder[] = [];
    for (const order of this.marketBuyOrders) {
      if (nowMs >= order.expiresAt) {
        if (order.escrowedGold > 0) {
          this.marketMailbox.unshift({
            id: `mail_${generateId().slice(0, 10)}`,
            recipientId: order.buyerId,
            kind: 'buy_order_refund',
            gold: order.escrowedGold,
            summary: `Expired Buy Order (72h): ${order.quantity - order.filledQuantity}x ${order.itemName} (+${order.escrowedGold}g refunded)`,
            createdAt: nowMs
          });
          notifyPlayerIds.add(order.buyerId);
        }
        changed = true;
      } else {
        keptOrders.push(order);
      }
    }
    this.marketBuyOrders = keptOrders;

    // 14-day TTL for already-claimed playerMail, 30-day TTL for unclaimed mail & GE mailbox entries
    const claimedMailCutoff = nowMs - CLAIMED_MAIL_TTL_MS;
    const mailCutoff = nowMs - MAIL_TTL_MS;
    const prevMailLen = this.playerMail.length;
    this.playerMail = this.playerMail.filter((m) =>
      m.claimed ? m.sentAt > claimedMailCutoff : m.sentAt > mailCutoff
    );
    if (this.playerMail.length !== prevMailLen) changed = true;

    const prevMailboxLen = this.marketMailbox.length;
    this.marketMailbox = this.marketMailbox.filter((m) => m.createdAt > mailCutoff);
    if (this.marketMailbox.length !== prevMailboxLen) changed = true;

    if (changed) {
      this.persistMarket();
      for (const pid of notifyPlayerIds) {
        const online = this.players.get(pid);
        if (!online) continue;
        online.state.unreadMarketMailCount = this.getUnreadMarketMailCount(pid);
        online.send({
          type: 'toast',
          text: 'A Grand Exchange order expired after 72h — claim returned items or gold in your GE Mailbox.',
          tone: 'info'
        });
        this.sendMarketState(online);
      }
    }
  }

  private buildMarketSnapshot(playerId: string): MarketSnapshot {
    const listings = [...this.marketListings].sort((a, b) => b.listedAt - a.listedAt);
    const myListings = listings.filter((l) => l.sellerId === playerId);
    const buyOrders = [...this.marketBuyOrders].sort((a, b) => b.maxUnitPrice - a.maxUnitPrice || a.createdAt - b.createdAt);
    const myBuyOrders = buyOrders.filter((o) => o.buyerId === playerId);
    const mailbox = this.marketMailbox
      .filter((m) => m.recipientId === playerId)
      .sort((a, b) => b.createdAt - a.createdAt);
    const recentSales = this.marketRecentSales.slice(0, MAX_MARKET_RECENT_SALES);
    const priceStats = computeMarketPriceStats(this.marketRecentSales);
    return { listings, myListings, buyOrders, myBuyOrders, mailbox, recentSales, priceStats };
  }

  private sendMarketState(sp: ServerPlayer): void {
    sp.send({
      type: 'market_state',
      market: this.buildMarketSnapshot(sp.state.id)
    });
  }

  private handleMarketListItem(
    sp: ServerPlayer,
    itemId: string,
    rawPriceGold: number,
    rawQuantity: number | undefined,
    nowMs: number
  ): void {
    const priceGold = Math.floor(Number(rawPriceGold));
    if (!Number.isFinite(priceGold) || priceGold < MARKET_MIN_PRICE || priceGold > MARKET_MAX_PRICE) {
      sp.send({
        type: 'toast',
        text: `Price must be between ${MARKET_MIN_PRICE}g and ${MARKET_MAX_PRICE.toLocaleString()}g.`,
        tone: 'warning'
      });
      return;
    }

    const activeCount = this.marketListings.filter((l) => l.sellerId === sp.state.id).length;
    if (activeCount >= MAX_MARKET_LISTINGS_PER_PLAYER) {
      sp.send({
        type: 'toast',
        text: `Grand Exchange limit reached (${MAX_MARKET_LISTINGS_PER_PLAYER} active listings per hero).`,
        tone: 'warning'
      });
      return;
    }

    if (this.isQuestInventoryItemId(sp.state, itemId)) {
      sp.send({ type: 'toast', text: 'Quest items cannot be listed on the Grand Exchange.', tone: 'warning' });
      return;
    }
    const invIdx = sp.state.inventory.findIndex((it) => it.id === itemId);
    if (invIdx < 0) {
      sp.send({ type: 'toast', text: 'Item not found in your Bag.', tone: 'warning' });
      return;
    }
    const sourceItem = sp.state.inventory[invIdx];
    if (sourceItem.kind === 'quest') {
      sp.send({
        type: 'toast',
        text: `${sourceItem.name} is a quest item and cannot be listed on the Grand Exchange.`,
        tone: 'warning'
      });
      return;
    }
    if (sourceItem.locked) {
      sp.send({
        type: 'toast',
        text: `${sourceItem.name} is locked! Unlock it in your Bag before listing.`,
        tone: 'warning'
      });
      return;
    }

    const tpl = ITEM_TEMPLATES[sourceItem.templateId];
    const requestedQty =
      tpl?.stackable && typeof rawQuantity === 'number' && Number.isFinite(rawQuantity)
        ? Math.max(1, Math.min(sourceItem.quantity, Math.floor(rawQuantity)))
        : sourceItem.quantity;

    let listedItem: ItemInstance;
    if (requestedQty < sourceItem.quantity) {
      sourceItem.quantity -= requestedQty;
      listedItem = {
        ...structuredClone(sourceItem),
        id: generateId(),
        quantity: requestedQty
      };
    } else {
      listedItem = structuredClone(sourceItem);
      sp.state.inventory.splice(invIdx, 1);
    }

    const unitAskPrice = Math.max(1, Math.ceil(priceGold / Math.max(1, listedItem.quantity)));
    let remainingQty = listedItem.quantity;
    let instantSoldQty = 0;
    let instantSellerNet = 0;

    // Auto-match against standing Buy Orders (highest bid first, oldest tie-break)
    const matchingOrders = this.marketBuyOrders
      .filter(
        (o) =>
          o.templateId === listedItem.templateId &&
          o.buyerId !== sp.state.id &&
          o.maxUnitPrice >= unitAskPrice &&
          o.filledQuantity < o.quantity
      )
      .sort((a, b) => b.maxUnitPrice - a.maxUnitPrice || a.createdAt - b.createdAt);

    const matchedBuyerAlerts: Array<{ buyerId: string; qtyLabel: string }> = [];

    for (const order of matchingOrders) {
      if (remainingQty <= 0) break;
      const orderNeed = order.quantity - order.filledQuantity;
      if (orderNeed <= 0) continue;
      // Non-stackable items must fill 1-to-1
      const fillQty = tpl?.stackable ? Math.min(remainingQty, orderNeed) : 1;
      const tradeGross = unitAskPrice * fillQty;
      const escrowUsed = order.maxUnitPrice * fillQty;
      const refundGold = Math.max(0, escrowUsed - tradeGross);
      const { feeGold, sellerNetGold } = computeMarketSalePayout(tradeGross);

      order.filledQuantity += fillQty;
      order.escrowedGold = Math.max(0, order.escrowedGold - escrowUsed);
      remainingQty -= fillQty;
      instantSoldQty += fillQty;
      instantSellerNet += sellerNetGold;

      const deliveredItem: ItemInstance = {
        ...structuredClone(listedItem),
        id: generateId(),
        quantity: fillQty
      };
      const qtyLabel = fillQty > 1 ? `${fillQty}x ` : '';

      this.marketMailbox.unshift({
        id: `mail_${generateId().slice(0, 10)}`,
        recipientId: order.buyerId,
        kind: 'buy_order_item',
        item: deliveredItem,
        summary: `Buy Order filled: ${qtyLabel}${listedItem.name} from ${sp.state.name} (${tradeGross}g)`,
        createdAt: nowMs
      });
      if (refundGold > 0) {
        this.marketMailbox.unshift({
          id: `mail_${generateId().slice(0, 10)}`,
          recipientId: order.buyerId,
          kind: 'buy_order_refund',
          gold: refundGold,
          summary: `Buy Order price savings on ${qtyLabel}${listedItem.name} (+${refundGold}g)`,
          createdAt: nowMs
        });
      }
      this.marketMailbox.unshift({
        id: `mail_${generateId().slice(0, 10)}`,
        recipientId: sp.state.id,
        kind: 'sale_gold',
        gold: sellerNetGold,
        summary: `Instant Buy Order sale: ${qtyLabel}${listedItem.name} to ${order.buyerName} (${tradeGross}g${feeGold > 0 ? ` - ${feeGold}g fee` : ''})`,
        createdAt: nowMs
      });
      this.marketRecentSales.unshift({
        id: `sale_${generateId().slice(0, 10)}`,
        itemName: listedItem.name,
        templateId: listedItem.templateId,
        rarity: listedItem.rarity,
        quantity: fillQty,
        priceGold: tradeGross,
        buyerName: order.buyerName,
        sellerName: sp.state.name,
        soldAt: nowMs
      });
      matchedBuyerAlerts.push({ buyerId: order.buyerId, qtyLabel });
    }

    // Remove fully filled buy orders & cap recent sales
    this.marketBuyOrders = this.marketBuyOrders.filter((o) => o.filledQuantity < o.quantity);
    if (this.marketRecentSales.length > MAX_MARKET_RECENT_SALES) {
      this.marketRecentSales.length = MAX_MARKET_RECENT_SALES;
    }

    if (remainingQty > 0) {
      listedItem.quantity = remainingQty;
      const remainingPrice =
        instantSoldQty > 0 ? Math.max(1, unitAskPrice * remainingQty) : priceGold;
      const listing: MarketListing = {
        id: `mkt_${generateId().slice(0, 10)}`,
        sellerId: sp.state.id,
        sellerName: sp.state.name,
        item: listedItem,
        priceGold: remainingPrice,
        listedAt: nowMs,
        expiresAt: nowMs + MARKET_LISTING_TTL_MS,
        category: classifyMarketCategory(listedItem)
      };
      this.marketListings.unshift(listing);
    }

    for (const alert of matchedBuyerAlerts) {
      const onlineBuyer = this.players.get(alert.buyerId);
      if (!onlineBuyer) continue;
      onlineBuyer.state.unreadMarketMailCount = this.getUnreadMarketMailCount(alert.buyerId);
      onlineBuyer.send({
        type: 'toast',
        text: `Buy Order filled! ${alert.qtyLabel}${listedItem.name} delivered to your GE Mailbox.`,
        tone: 'success'
      });
      this.sendMarketState(onlineBuyer);
    }

    sp.state.unreadMarketMailCount = this.getUnreadMarketMailCount(sp.state.id);
    this.persistPlayerEager(sp);
    this.persistMarket();

    if (instantSoldQty > 0 && remainingQty === 0) {
      sp.send({
        type: 'toast',
        text: `Instant Buy Order fill! Sold ${instantSoldQty > 1 ? `${instantSoldQty}x ` : ''}${listedItem.name} for +${instantSellerNet}g net (claim in GE Mailbox).`,
        tone: 'success'
      });
    } else if (instantSoldQty > 0) {
      sp.send({
        type: 'toast',
        text: `Filled ${instantSoldQty}x via Buy Orders (+${instantSellerNet}g in Mailbox) and listed remaining ${remainingQty}x ${listedItem.name}.`,
        tone: 'success'
      });
    } else {
      const qtyLabel = listedItem.quantity > 1 ? `${listedItem.quantity}x ` : '';
      sp.send({
        type: 'toast',
        text: `Listed ${qtyLabel}${listedItem.name} on the Grand Exchange for ${priceGold}g (72h).`,
        tone: 'success'
      });
    }
    this.sendMarketState(sp);
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleMarketPlaceBuyOrder(
    sp: ServerPlayer,
    templateId: string,
    rawQuantity: number,
    rawMaxUnitPrice: number,
    nowMs: number
  ): void {
    const tpl = ITEM_TEMPLATES[templateId];
    if (!tpl) {
      sp.send({ type: 'toast', text: 'Unknown item selected for Buy Order.', tone: 'warning' });
      return;
    }
    const maxUnitPrice = Math.floor(Number(rawMaxUnitPrice));
    if (!Number.isFinite(maxUnitPrice) || maxUnitPrice < MARKET_MIN_PRICE || maxUnitPrice > MARKET_MAX_PRICE) {
      sp.send({
        type: 'toast',
        text: `Bid price must be between ${MARKET_MIN_PRICE}g and ${MARKET_MAX_PRICE.toLocaleString()}g.`,
        tone: 'warning'
      });
      return;
    }
    const requestedQty = tpl.stackable
      ? Math.max(1, Math.min(99, Math.floor(Number(rawQuantity) || 1)))
      : 1;
    const activeOrders = this.marketBuyOrders.filter((o) => o.buyerId === sp.state.id).length;
    if (activeOrders >= MAX_MARKET_BUY_ORDERS_PER_PLAYER) {
      sp.send({
        type: 'toast',
        text: `Buy Order limit reached (${MAX_MARKET_BUY_ORDERS_PER_PLAYER} active orders per hero).`,
        tone: 'warning'
      });
      return;
    }
    const totalEscrow = requestedQty * maxUnitPrice;
    if (sp.state.gold < totalEscrow) {
      sp.send({
        type: 'toast',
        text: `Need ${totalEscrow.toLocaleString()}g to escrow this Buy Order (you have ${sp.state.gold.toLocaleString()}g).`,
        tone: 'warning'
      });
      return;
    }

    sp.state.gold -= totalEscrow;
    let remainingQty = requestedQty;
    let remainingEscrow = totalEscrow;
    let instantFilledQty = 0;
    let totalSavedGold = 0;

    // Auto-match cheapest active sell listings whose unit price <= maxUnitPrice
    const eligibleListings = this.marketListings
      .filter((l) => {
        if (l.sellerId === sp.state.id || l.item.templateId !== templateId) return false;
        const unitPrice = Math.max(1, Math.ceil(l.priceGold / Math.max(1, l.item.quantity)));
        return unitPrice <= maxUnitPrice;
      })
      .sort((a, b) => {
        const ua = a.priceGold / Math.max(1, a.item.quantity);
        const ub = b.priceGold / Math.max(1, b.item.quantity);
        return ua - ub || a.listedAt - b.listedAt;
      });

    for (const listing of eligibleListings) {
      if (remainingQty <= 0) break;
      const listIdx = this.marketListings.findIndex((l) => l.id === listing.id);
      if (listIdx < 0) continue;

      const listingQty = Math.max(1, listing.item.quantity);
      const unitPrice = Math.max(1, Math.ceil(listing.priceGold / listingQty));
      if (!tpl.stackable && listingQty > remainingQty) continue;

      const fillQty = tpl.stackable ? Math.min(remainingQty, listingQty) : 1;
      const tradeGross = fillQty === listingQty ? listing.priceGold : unitPrice * fillQty;
      const escrowSlice = maxUnitPrice * fillQty;
      if (tradeGross > escrowSlice) continue;
      const savedGold = escrowSlice - tradeGross;
      const { feeGold, sellerNetGold } = computeMarketSalePayout(tradeGross);

      const deliveredItem: ItemInstance = {
        ...structuredClone(listing.item),
        id: generateId(),
        quantity: fillQty
      };

      if (fillQty >= listingQty) {
        this.marketListings.splice(listIdx, 1);
      } else {
        listing.item.quantity -= fillQty;
        listing.priceGold = Math.max(1, listing.priceGold - tradeGross);
      }

      remainingQty -= fillQty;
      remainingEscrow -= escrowSlice;
      instantFilledQty += fillQty;
      totalSavedGold += savedGold;
      if (savedGold > 0) {
        sp.state.gold += savedGold;
      }

      const qtyLabel = fillQty > 1 ? `${fillQty}x ` : '';
      this.marketMailbox.unshift({
        id: `mail_${generateId().slice(0, 10)}`,
        recipientId: sp.state.id,
        kind: 'buy_order_item',
        item: deliveredItem,
        summary: `Buy Order filled: ${qtyLabel}${deliveredItem.name} from ${listing.sellerName} (${tradeGross}g)`,
        createdAt: nowMs
      });
      this.marketMailbox.unshift({
        id: `mail_${generateId().slice(0, 10)}`,
        recipientId: listing.sellerId,
        kind: 'sale_gold',
        gold: sellerNetGold,
        summary: `Sold ${qtyLabel}${deliveredItem.name} to ${sp.state.name}'s Buy Order (${tradeGross}g${feeGold > 0 ? ` - ${feeGold}g fee` : ''})`,
        createdAt: nowMs
      });
      this.marketRecentSales.unshift({
        id: `sale_${generateId().slice(0, 10)}`,
        itemName: deliveredItem.name,
        templateId: deliveredItem.templateId,
        rarity: deliveredItem.rarity,
        quantity: fillQty,
        priceGold: tradeGross,
        buyerName: sp.state.name,
        sellerName: listing.sellerName,
        soldAt: nowMs
      });

      const sellerSp = this.players.get(listing.sellerId);
      if (sellerSp) {
        const unreadCount = this.getUnreadMarketMailCount(sellerSp.state.id);
        sellerSp.state.unreadMarketMailCount = unreadCount;
        sellerSp.send({
          type: 'toast',
          text: `Grand Exchange Sale! ${qtyLabel}${deliveredItem.name} filled ${sp.state.name}'s Buy Order for +${sellerNetGold}g.`,
          tone: 'success'
        });
        sellerSp.send({
          type: 'market_sale_alert',
          itemName: `${qtyLabel}${deliveredItem.name}`,
          buyerName: sp.state.name,
          netGold: sellerNetGold,
          unreadCount
        });
        this.sendMarketState(sellerSp);
      }
    }

    if (this.marketRecentSales.length > MAX_MARKET_RECENT_SALES) {
      this.marketRecentSales.length = MAX_MARKET_RECENT_SALES;
    }

    if (remainingQty > 0) {
      const order: MarketBuyOrder = {
        id: `bo_${generateId().slice(0, 10)}`,
        buyerId: sp.state.id,
        buyerName: sp.state.name,
        templateId: tpl.id,
        itemName: tpl.name,
        rarity: tpl.minLevel >= 22 ? 'epic' : tpl.minLevel >= 12 ? 'rare' : tpl.minLevel >= 5 ? 'uncommon' : 'common',
        category: classifyMarketCategory({ templateId: tpl.id, kind: tpl.kind }),
        quantity: requestedQty,
        filledQuantity: instantFilledQty,
        maxUnitPrice,
        escrowedGold: remainingEscrow,
        createdAt: nowMs,
        expiresAt: nowMs + MARKET_LISTING_TTL_MS
      };
      this.marketBuyOrders.unshift(order);
    }

    sp.state.unreadMarketMailCount = this.getUnreadMarketMailCount(sp.state.id);
    this.persistPlayerEager(sp);
    this.persistMarket();

    if (instantFilledQty === requestedQty) {
      sp.send({
        type: 'toast',
        text: `Buy Order instantly filled (${instantFilledQty}x ${tpl.name})! Claim in GE Mailbox${totalSavedGold > 0 ? ` (+${totalSavedGold}g saved!)` : ''}.`,
        tone: 'success'
      });
    } else if (instantFilledQty > 0) {
      sp.send({
        type: 'toast',
        text: `Filled ${instantFilledQty}/${requestedQty}x ${tpl.name} immediately — remaining ${remainingQty}x posted as Buy Order at ${maxUnitPrice}g ea.`,
        tone: 'success'
      });
    } else {
      sp.send({
        type: 'toast',
        text: `Posted Buy Order: ${requestedQty}x ${tpl.name} at ${maxUnitPrice}g ea (${totalEscrow.toLocaleString()}g escrowed, 72h).`,
        tone: 'success'
      });
    }
    this.sendMarketState(sp);
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleMarketCancelBuyOrder(sp: ServerPlayer, orderId: string, nowMs: number): void {
    const idx = this.marketBuyOrders.findIndex((o) => o.id === orderId && o.buyerId === sp.state.id);
    if (idx < 0) {
      sp.send({ type: 'toast', text: 'Buy Order not found.', tone: 'warning' });
      this.sendMarketState(sp);
      return;
    }
    const [order] = this.marketBuyOrders.splice(idx, 1);
    const refund = Math.max(0, order.escrowedGold);
    if (refund > 0) {
      sp.state.gold += refund;
    }
    this.persistPlayerEager(sp);
    this.persistMarket();
    sp.send({
      type: 'toast',
      text: `Canceled Buy Order for ${order.itemName}${refund > 0 ? ` (+${refund.toLocaleString()}g refunded)` : ''}.`,
      tone: 'info'
    });
    this.sendMarketState(sp);
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleMarketBuy(sp: ServerPlayer, listingId: string, nowMs: number): void {
    const idx = this.marketListings.findIndex((l) => l.id === listingId);
    if (idx < 0) {
      sp.send({ type: 'toast', text: 'That listing is no longer available.', tone: 'warning' });
      this.sendMarketState(sp);
      return;
    }
    const listing = this.marketListings[idx];
    if (listing.sellerId === sp.state.id) {
      sp.send({ type: 'toast', text: 'You cannot buy your own listing. Cancel it instead.', tone: 'warning' });
      return;
    }
    if (sp.state.gold < listing.priceGold) {
      sp.send({
        type: 'toast',
        text: `Need ${listing.priceGold}g (you have ${sp.state.gold}g).`,
        tone: 'warning'
      });
      return;
    }
    if (!canFitItemInInventory(sp.state, listing.item)) {
      sp.send({ type: 'toast', text: 'Your Bag is full! Free a slot before purchasing.', tone: 'warning' });
      return;
    }

    // Remove listing atomically before mutating balances
    this.marketListings.splice(idx, 1);
    sp.state.gold -= listing.priceGold;
    const boughtCopy = structuredClone(listing.item);
    boughtCopy.id = generateId();
    this.addItemToInventory(sp.state, boughtCopy, false);
    this.persistPlayerEager(sp);

    const { feeGold, sellerNetGold } = computeMarketSalePayout(listing.priceGold);
    const qtyLabel = listing.item.quantity > 1 ? `${listing.item.quantity}x ` : '';
    const mailEntry: MarketMailboxEntry = {
      id: `mail_${generateId().slice(0, 10)}`,
      recipientId: listing.sellerId,
      kind: 'sale_gold',
      gold: sellerNetGold,
      summary: `Sold ${qtyLabel}${listing.item.name} to ${sp.state.name} (${listing.priceGold}g${feeGold > 0 ? ` - ${feeGold}g fee` : ''})`,
      createdAt: nowMs
    };
    this.marketMailbox.unshift(mailEntry);

    this.marketRecentSales.unshift({
      id: `sale_${generateId().slice(0, 10)}`,
      itemName: listing.item.name,
      templateId: listing.item.templateId,
      rarity: listing.item.rarity,
      quantity: listing.item.quantity,
      priceGold: listing.priceGold,
      buyerName: sp.state.name,
      sellerName: listing.sellerName,
      soldAt: nowMs
    });
    if (this.marketRecentSales.length > MAX_MARKET_RECENT_SALES) {
      this.marketRecentSales.length = MAX_MARKET_RECENT_SALES;
    }

    this.persistMarket();

    sp.send({
      type: 'toast',
      text: `Bought ${qtyLabel}${listing.item.name} from ${listing.sellerName} for ${listing.priceGold}g!`,
      tone: 'success'
    });
    this.sendMarketState(sp);
    this.sendZoneSnapshotToPlayer(sp, nowMs);

    const sellerSp = this.players.get(listing.sellerId);
    if (sellerSp) {
      const unreadCount = this.getUnreadMarketMailCount(sellerSp.state.id);
      sellerSp.state.unreadMarketMailCount = unreadCount;
      sellerSp.send({
        type: 'toast',
        text: `Grand Exchange Sale! ${qtyLabel}${listing.item.name} sold to ${sp.state.name} for +${sellerNetGold}g (claim in Mailbox).`,
        tone: 'success'
      });
      sellerSp.send({
        type: 'market_sale_alert',
        itemName: `${qtyLabel}${listing.item.name}`,
        buyerName: sp.state.name,
        netGold: sellerNetGold,
        unreadCount
      });
      this.sendMarketState(sellerSp);
      this.sendZoneSnapshotToPlayer(sellerSp, nowMs);
    }
  }

  private handleMarketCancel(sp: ServerPlayer, listingId: string, nowMs: number): void {
    const idx = this.marketListings.findIndex((l) => l.id === listingId && l.sellerId === sp.state.id);
    if (idx < 0) {
      sp.send({ type: 'toast', text: 'Listing not found.', tone: 'warning' });
      this.sendMarketState(sp);
      return;
    }
    const [listing] = this.marketListings.splice(idx, 1);
    const returnedCopy = structuredClone(listing.item);
    returnedCopy.id = generateId();
    const qtyLabel = returnedCopy.quantity > 1 ? `${returnedCopy.quantity}x ` : '';

    if (canFitItemInInventory(sp.state, returnedCopy) && this.addItemToInventory(sp.state, returnedCopy, false)) {
      sp.send({
        type: 'toast',
        text: `Canceled listing: ${qtyLabel}${returnedCopy.name} returned to your Bag.`,
        tone: 'info'
      });
    } else {
      this.marketMailbox.unshift({
        id: `mail_${generateId().slice(0, 10)}`,
        recipientId: sp.state.id,
        kind: 'returned_item',
        item: returnedCopy,
        summary: `Canceled listing: ${qtyLabel}${returnedCopy.name}`,
        createdAt: nowMs
      });
      sp.send({
        type: 'toast',
        text: `Bag full — ${qtyLabel}${returnedCopy.name} sent to your Grand Exchange Mailbox.`,
        tone: 'info'
      });
    }

    this.persistPlayerEager(sp);
    this.persistMarket();
    this.sendMarketState(sp);
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleMarketClaim(sp: ServerPlayer, mailboxId: string | undefined, nowMs: number): void {
    const targets = this.marketMailbox.filter(
      (m) => m.recipientId === sp.state.id && (!mailboxId || m.id === mailboxId)
    );
    if (targets.length === 0) {
      sp.send({ type: 'toast', text: 'No unclaimed Grand Exchange mail.', tone: 'info' });
      this.sendMarketState(sp);
      return;
    }

    let claimedGold = 0;
    let claimedItems = 0;
    let skippedItems = 0;
    const claimedIds = new Set<string>();

    for (const entry of targets) {
      if (entry.kind === 'sale_gold' || entry.kind === 'buy_order_refund') {
        claimedGold += Math.max(0, entry.gold ?? 0);
        claimedIds.add(entry.id);
      } else if ((entry.kind === 'returned_item' || entry.kind === 'buy_order_item') && entry.item) {
        if (canFitItemInInventory(sp.state, entry.item)) {
          const itemCopy = structuredClone(entry.item);
          itemCopy.id = generateId();
          if (this.addItemToInventory(sp.state, itemCopy, false)) {
            claimedItems += 1;
            claimedIds.add(entry.id);
          } else {
            skippedItems += 1;
          }
        } else {
          skippedItems += 1;
        }
      }
    }

    if (claimedIds.size > 0) {
      if (claimedGold > 0) sp.state.gold += claimedGold;
      this.marketMailbox = this.marketMailbox.filter((m) => !claimedIds.has(m.id));
      this.persistPlayerEager(sp);
      this.persistMarket();
      const parts: string[] = [];
      if (claimedGold > 0) parts.push(`+${claimedGold}g`);
      if (claimedItems > 0) parts.push(`${claimedItems} item${claimedItems === 1 ? '' : 's'}`);
      const suffix = skippedItems > 0 ? ` (${skippedItems} item skipped — Bag full)` : '';
      sp.send({
        type: 'toast',
        text: `Claimed from Grand Exchange: ${parts.join(' & ')}${suffix}!`,
        tone: 'success'
      });
    } else if (skippedItems > 0) {
      sp.send({
        type: 'toast',
        text: 'Your Bag is full! Free a slot to claim returned items.',
        tone: 'warning'
      });
    }

    sp.state.unreadMarketMailCount = this.getUnreadMarketMailCount(sp.state.id);
    this.sendMarketState(sp);
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  // =========================================================================
  // Realm Hiscores & Leaderboards
  // =========================================================================

  invalidateHiscoresCache(): void {
    this.hiscoresSavedCache = null;
  }

  async computeHiscores(
    category: HiscoreCategory = 'overall',
    selfPlayerId?: string,
    nowMs = Date.now()
  ): Promise<HiscoresSnapshot> {
    const normalizedCategory =
      (category as string) === 'melee' || (category as string) === 'magic' || (category as string) === 'distance'
        ? 'combat_skill'
        : category;
    const valid = HISCORE_CATEGORIES.some((c) => c.id === normalizedCategory) ? normalizedCategory : 'overall';
    const byId = new Map<string, PlayerState>();
    if (this.store.listAllCharacters) {
      const HISCORES_CACHE_TTL_MS = 15_000;
      let saved: PlayerState[];
      if (this.hiscoresSavedCache && nowMs - this.hiscoresSavedCache.fetchedAt < HISCORES_CACHE_TTL_MS) {
        saved = this.hiscoresSavedCache.players;
      } else {
        if (!this.hiscoresFetchPromise) {
          this.hiscoresFetchPromise = this.store
            .listAllCharacters()
            .then((rows) => {
              this.hiscoresSavedCache = { fetchedAt: nowMs, players: rows };
              return rows;
            })
            .finally(() => {
              this.hiscoresFetchPromise = null;
            });
        }
        saved = await this.hiscoresFetchPromise;
      }
      for (const p of saved) {
        byId.set(p.id, p);
      }
    }
    for (const sp of this.players.values()) {
      byId.set(sp.state.id, sp.state);
    }
    return computeHiscoresSnapshot({
      category: valid,
      players: Array.from(byId.values()),
      guilds: Array.from(this.guilds.values()),
      onlinePlayerIds: new Set(this.players.keys()),
      selfPlayerId,
      nowMs
    });
  }

  private async handleHiscoresQuery(sp: ServerPlayer, category: HiscoreCategory, nowMs: number): Promise<void> {
    try {
      const snapshot = await this.computeHiscores(category, sp.state.id, nowMs);
      if (this.players.has(sp.state.id)) {
        sp.send({ type: 'hiscores_data', snapshot });
      }
    } catch {
      sp.send({ type: 'toast', text: 'Failed to load Realm Hiscores.', tone: 'danger' });
    }
  }

  // =========================================================================
  // Perfect Dodge / Perfect Parry Counterplay Rewards
  // =========================================================================

  private grantPerfectCounterReward(
    sp: ServerPlayer,
    zone: ZoneRuntime,
    mode: 'dodge' | 'parry',
    nowMs: number
  ): void {
    const buffName = mode === 'parry' ? 'Perfect Parry' : 'Perfect Dodge';
    const mpRestore = 12;
    sp.state.mp = Math.min(sp.state.maxMp, sp.state.mp + mpRestore);
    sp.state.buffs = sp.state.buffs.filter((b) => b.id !== 'perfect_counter');
    sp.state.buffs.push({
      id: 'perfect_counter',
      name: buffName,
      kind: 'buff',
      expiresAt: nowMs + 3500,
      critBonus: 20,
      moveSpeedBonus: 0.22,
      attackBonus: 4,
      magicBonus: 4,
      iconKey: mode === 'parry' ? 'shield' : 'wind',
      description: `${buffName}! +20% Crit, +22% Move Speed, +4 ATK/MAG for 3.5s (+${mpRestore} MP).`,
      sourceName: 'Boss Telegraph Counter'
    });
    this.emitEffect(zone.id, {
      kind: mode === 'parry' ? 'block' : 'dodge',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: sp.state.x,
      toY: sp.state.y - 0.5,
      text: mode === 'parry' ? '🛡 PERFECT PARRY! +12MP' : '⚡ PERFECT DODGE! +12MP',
      color: mode === 'parry' ? '#fde047' : '#38bdf8',
      timestamp: nowMs
    });
  }

  // =========================================================================
  // Gear Loadout Presets (3-Slot 1-Tap Swap)
  // =========================================================================

  private ensureLoadoutSlots(player: PlayerState): Array<GearLoadoutPreset | null> {
    if (!Array.isArray(player.loadouts) || player.loadouts.length !== MAX_GEAR_LOADOUTS) {
      player.loadouts = Array.from({ length: MAX_GEAR_LOADOUTS }, (_, idx) =>
        Array.isArray(player.loadouts) ? (player.loadouts[idx] ?? null) : null
      );
    }
    return player.loadouts;
  }

  private handleSaveLoadout(sp: ServerPlayer, rawSlot: number, rawName: string | undefined, nowMs: number): void {
    const slot = Math.floor(rawSlot);
    if (!Number.isFinite(slot) || slot < 0 || slot >= MAX_GEAR_LOADOUTS) return;
    const defaultNames = ['Bossing', 'Farming', 'Skilling'];
    const cleanName =
      typeof rawName === 'string' && rawName.trim().length > 0
        ? rawName.trim().slice(0, 18)
        : (sp.state.loadouts?.[slot]?.name ?? defaultNames[slot] ?? `Loadout ${slot + 1}`);

    const equipmentIds: Partial<Record<EquipSlot, string>> = {};
    const equipmentNames: Partial<Record<EquipSlot, string>> = {};
    for (const [eqSlot, item] of Object.entries(sp.state.equipment) as Array<[EquipSlot, ItemInstance | undefined]>) {
      if (!item) continue;
      equipmentIds[eqSlot] = item.id;
      equipmentNames[eqSlot] = item.name;
    }

    const loadouts = this.ensureLoadoutSlots(sp.state);
    loadouts[slot] = {
      slot,
      name: cleanName,
      equipmentIds,
      equipmentNames,
      actionBars: sp.state.actionBars ? sp.state.actionBars.map((bar) => [...bar]) : undefined,
      activeActionBar: sp.state.activeActionBar ?? 0,
      quickConsumables: sp.state.quickConsumables ? [...sp.state.quickConsumables] as [string, string] : undefined,
      updatedAt: nowMs
    };
    sp.dirtySave = true;
    const count = Object.keys(equipmentIds).length;
    sp.send({
      type: 'toast',
      text: `Saved Loadout #${slot + 1} (${cleanName}) — ${count} gear piece${count === 1 ? '' : 's'} & action bars.`,
      tone: 'success'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleApplyLoadout(sp: ServerPlayer, rawSlot: number, nowMs: number): void {
    const slot = Math.floor(rawSlot);
    if (!Number.isFinite(slot) || slot < 0 || slot >= MAX_GEAR_LOADOUTS) return;
    const loadouts = this.ensureLoadoutSlots(sp.state);
    const preset = loadouts[slot];
    if (!preset) {
      sp.send({ type: 'toast', text: `Loadout #${slot + 1} is empty. Save your current gear first!`, tone: 'warning' });
      return;
    }

    const zone = this.getZoneForPlayer(sp);
    if (sp.state.hp <= 0) {
      sp.send({ type: 'toast', text: 'Cannot swap loadouts while defeated.', tone: 'warning' });
      return;
    }
    if (!zone.map.isSafeZone && sp.lastCombatAt > 0 && nowMs - sp.lastCombatAt < 5000) {
      const waitSec = Math.ceil((5000 - (nowMs - sp.lastCombatAt)) / 1000);
      sp.send({
        type: 'toast',
        text: `Leave combat for ${waitSec}s (or return to town) to swap gear loadouts.`,
        tone: 'warning'
      });
      return;
    }

    // Build atomic item pool across currently equipped gear + backpack so zero items are lost or duplicated
    const pool = new Map<string, ItemInstance>();
    const nonPoolInventory: ItemInstance[] = [];
    for (const [eqSlot, eqItem] of Object.entries(sp.state.equipment) as Array<[EquipSlot, ItemInstance | undefined]>) {
      if (eqItem) {
        pool.set(eqItem.id, eqItem);
        delete sp.state.equipment[eqSlot];
      }
    }
    for (const invItem of sp.state.inventory) {
      const invSlot = invItem.slot ?? ITEM_TEMPLATES[invItem.templateId]?.slot;
      if (invItem.kind === 'equipment' || (invItem.kind === 'tool' && invSlot)) {
        if (invSlot && !invItem.slot) invItem.slot = invSlot;
        pool.set(invItem.id, invItem);
      } else {
        nonPoolInventory.push(invItem);
      }
    }

    let equippedCount = 0;
    let missingCount = 0;
    const nextEquip: Partial<Record<EquipSlot, ItemInstance>> = {};

    for (const [eqSlot, itemId] of Object.entries(preset.equipmentIds) as Array<[EquipSlot, string | undefined]>) {
      if (!itemId) continue;
      const candidate = pool.get(itemId);
      const candTpl = candidate ? ITEM_TEMPLATES[candidate.templateId] : undefined;
      const candSlot = candidate?.slot ?? candTpl?.slot;
      if (!candidate || candSlot !== eqSlot) {
        missingCount += 1;
        continue;
      }
      if (candidate.classRestriction && candidate.classRestriction !== sp.state.classId) {
        missingCount += 1;
        continue;
      }
      if (sp.state.level < candidate.minLevel) {
        missingCount += 1;
        continue;
      }
      if (candidate.kind === 'tool' && candTpl?.toolKind && (candTpl.reqSkillLevel ?? 1) > 1) {
        const skillKey = TOOL_SKILL_MAP[candTpl.toolKind];
        const haveLvl = sp.state.skills[skillKey]?.level ?? 1;
        if (haveLvl < (candTpl.reqSkillLevel ?? 1)) {
          missingCount += 1;
          continue;
        }
      }
      const statCheck = checkItemStatRequirements(sp.state, candidate);
      if (!statCheck.ok) {
        missingCount += 1;
        continue;
      }
      nextEquip[eqSlot] = candidate;
      pool.delete(itemId);
      equippedCount += 1;
    }

    // Remaining equipment returns safely to backpack (never overflows beyond existing items since total item count is unchanged!)
    sp.state.equipment = nextEquip;
    sp.state.inventory = [...nonPoolInventory, ...Array.from(pool.values())];
    this.cancelActiveSkilling(sp);

    if (preset.actionBars && preset.actionBars.length > 0) {
      sp.state.actionBars = preset.actionBars.map((bar) => [...bar]);
      const nextBarIdx = Math.max(
        0,
        Math.min(sp.state.actionBars.length - 1, preset.activeActionBar ?? 0)
      );
      sp.state.activeActionBar = nextBarIdx;
      normalizeActionBars(sp.state);
    }
    if (preset.quickConsumables) {
      sp.state.quickConsumables = [...preset.quickConsumables] as [string, string];
    }

    const derived = computePlayerStats(sp.state, nowMs);
    sp.state.maxHp = derived.maxHp;
    sp.state.maxMp = derived.maxMp;
    sp.state.hp = Math.min(sp.state.hp, sp.state.maxHp);
    sp.state.mp = Math.min(sp.state.mp, sp.state.maxMp);
    sp.dirtySave = true;

    const note = missingCount > 0 ? ` (${missingCount} saved item${missingCount === 1 ? '' : 's'} not in bag)` : '';
    sp.send({
      type: 'toast',
      text: `Equipped Loadout #${slot + 1} (${preset.name}) — ${equippedCount} piece${equippedCount === 1 ? '' : 's'} swapped${note}!`,
      tone: 'success'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleDeleteLoadout(sp: ServerPlayer, rawSlot: number, nowMs: number): void {
    const slot = Math.floor(rawSlot);
    if (!Number.isFinite(slot) || slot < 0 || slot >= MAX_GEAR_LOADOUTS) return;
    const loadouts = this.ensureLoadoutSlots(sp.state);
    if (!loadouts[slot]) return;
    const name = loadouts[slot]!.name;
    loadouts[slot] = null;
    sp.dirtySave = true;
    sp.send({ type: 'toast', text: `Cleared Loadout #${slot + 1} (${name}).`, tone: 'info' });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  // =========================================================================
  // Endless Trial Arena (Solo / Party Wave Challenge)
  // =========================================================================

  private handleTrialEnter(sp: ServerPlayer, nowMs: number): void {
    if (sp.state.level < TRIAL_MIN_LEVEL) {
      sp.send({
        type: 'toast',
        text: `Requires Level ${TRIAL_MIN_LEVEL} to enter Endless Trial Arena!`,
        tone: 'warning'
      });
      return;
    }
    if (!this.canStartNewInstance(sp, nowMs)) return;
    const participants: ServerPlayer[] = [];
    if (sp.state.partyId) {
      const party = this.parties.get(sp.state.partyId);
      if (party && party.leaderId !== sp.state.id) {
        sp.send({ type: 'toast', text: 'Only the Party Leader can start an Endless Trial Arena run!', tone: 'warning' });
        return;
      }
      if (party) {
        for (const m of party.members) {
          const memberSp = this.players.get(m.id);
          if (memberSp) participants.push(memberSp);
        }
      }
    }
    if (participants.length === 0) {
      participants.push(sp);
    }

    const instanceId = `trial_${generateId().slice(0, 8)}`;
    const map = buildTrialArenaMap(instanceId);

    const runtime: ZoneRuntime = {
      id: instanceId,
      map,
      monsters: new Map(),
      projectiles: new Map(),
      loot: new Map(),
      obelisks: [],
      shrines: [],
      resourceNodes: [],
      pqBonusChests: [],
      groundAuras: [],
      pq: null,
      rift: null,
      trial: {
        instanceId,
        partyId: sp.state.partyId,
        ownerPlayerId: sp.state.id,
        participantCount: participants.length,
        isSolo: participants.length === 1,
        wave: 0,
        enemiesTotal: 0,
        isBossWave: false,
        modifier: null,
        startedAt: nowMs,
        waveExpiresAt: nowMs + TRIAL_WAVE_TIME_LIMIT_MS,
        nextWaveAt: null,
        failed: false,
        returnAt: null,
        totalKills: 0
      }
    };

    this.zones.set(instanceId, runtime);

    for (let i = 0; i < participants.length; i++) {
      const member = participants[i];
      const offsetX = i === 0 ? 0 : i % 2 === 1 ? -1 : 1;
      this.teleportPlayer(
        member,
        instanceId,
        Math.max(2, Math.min(map.width - 3, map.spawnX + offsetX)),
        map.spawnY,
        nowMs
      );
      member.send({
        type: 'toast',
        text: '⚔ Entered the Endless Trial Arena! Clear waves for Hiscores glory, Wave 5 Damage Skin & Wave 10 Mount!',
        tone: 'info'
      });
    }

    this.spawnTrialWave(runtime, 1, nowMs);
    for (const member of participants) {
      this.sendZoneSnapshotToPlayer(member, nowMs);
    }
  }

  private handleTrialLeave(sp: ServerPlayer): void {
    const zone = this.getZoneForPlayer(sp);
    if (!zone.trial) return;
    const cleared = Math.max(0, zone.trial.nextWaveAt ? zone.trial.wave : zone.trial.wave - 1);
    const town = OVERWORLD_BLUEPRINTS.valenhold.map;
    this.teleportPlayer(sp, 'valenhold', town.spawnX, 5);
    sp.send({
      type: 'toast',
      text: `Exited the Endless Trial Arena (Cleared ${cleared} wave${cleared === 1 ? '' : 's'}).`,
      tone: 'info'
    });
  }

  private spawnTrialWave(zone: ZoneRuntime, waveNum: number, nowMs: number): void {
    if (!zone.trial || zone.trial.failed) return;
    const cfg = getTrialWaveConfig(waveNum);
    zone.trial.wave = cfg.wave;
    zone.trial.isBossWave = cfg.isBossWave;
    zone.trial.modifier = cfg.modifier;
    zone.trial.enemiesTotal = cfg.spawns.length;
    zone.trial.waveExpiresAt = nowMs + TRIAL_WAVE_TIME_LIMIT_MS;
    zone.trial.nextWaveAt = null;

    const trialGroupHpScale = getGroupHpMultiplier(zone.trial.participantCount);
    for (const spawn of cfg.spawns) {
      this.spawnMonsterInZone(zone, spawn.templateId, spawn.x, spawn.y, {
        isElite: spawn.isElite,
        isBoss: spawn.isBoss,
        affixes: spawn.affixes,
        hpScale: Number((spawn.hpScale * trialGroupHpScale).toFixed(2)),
        atkScale: spawn.atkScale
      });
    }

    const modSuffix = cfg.modifier ? ` [${cfg.modifier.name}]` : '';
    const bossTag = cfg.isBossWave ? '👑 BOSS WAVE ' : '⚔ Wave ';
    this.broadcastZoneToast(
      zone.id,
      `${bossTag}${cfg.wave}${modSuffix} — Defeat ${cfg.spawns.length} arena foe${cfg.spawns.length === 1 ? '' : 's'}!`,
      cfg.isBossWave ? 'warning' : 'info'
    );
  }

  private checkTrialWaveCleared(zone: ZoneRuntime, nowMs: number): void {
    if (!zone.trial || zone.trial.failed || zone.trial.nextWaveAt !== null) return;
    for (const m of zone.monsters.values()) {
      if (m.hp > 0 && !m.isTrainingDummy) return;
    }

    const clearedWave = zone.trial.wave;
    const cfg = getTrialWaveConfig(clearedWave);
    zone.trial.nextWaveAt = nowMs + TRIAL_INTERMISSION_MS;
    zone.trial.waveExpiresAt = nowMs + TRIAL_INTERMISSION_MS + TRIAL_WAVE_TIME_LIMIT_MS;

    const waveTierLevel = Math.min(140, 10 + clearedWave * 6);

    for (const sp of this.players.values()) {
      if (sp.state.zoneId !== zone.id) continue;

      const prevBest = sp.state.bestTrialWave ?? 0;
      const isNewBest = clearedWave > prevBest;
      if (isNewBest) {
        sp.state.bestTrialWave = clearedWave;
      }
      if (zone.trial.isSolo && clearedWave > (sp.state.bestSoloTrialWave ?? 0)) {
        sp.state.bestSoloTrialWave = clearedWave;
      }

      // Award wave gold, XP, Arena Tokens, and a 25% HP/MP breather recovery between waves
      sp.state.gold += cfg.rewardGold;
      sp.state.arenaTokens = (sp.state.arenaTokens ?? 0) + cfg.rewardTokens;
      const { leveledUp } = grantCharacterXp(sp.state, this.scaleCharXp(cfg.rewardXp, sp.state));
      sp.state.hp = Math.min(sp.state.maxHp, sp.state.hp + Math.round(sp.state.maxHp * 0.25));
      sp.state.mp = Math.min(sp.state.maxMp, sp.state.mp + Math.round(sp.state.maxMp * 0.25));
      sp.dirtySave = true;

      this.progressDailyBounty(sp, 'trial_waves', 1, nowMs);
      if (cfg.isBossWave) {
        this.progressDailyBounty(sp, 'boss_activity', 1, nowMs);
      }

      if (leveledUp) {
        this.emitEffect(zone.id, {
          kind: 'levelup',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: sp.state.x,
          toY: sp.state.y,
          text: `LEVEL ${sp.state.level}!`,
          color: '#ffd54f',
          timestamp: nowMs
        });
      }

      // Boss waves drop Starlight Stones & guaranteed rare+ gear
      if (cfg.isBossWave) {
        const bonusStone = hasDiaryPerk(sp.state, 'caldera_endgame_fortune') ? 1 : 0;
        const stones = createItemInstance('starlight_stone', { id: generateId(), quantity: 2 + bonusStone });
        if (!this.addItemToInventory(sp.state, stones)) {
          this.spawnGroundLoot(zone, sp.state.x, sp.state.y, { item: stones, rarity: 'uncommon', label: `${stones.quantity}x Starlight Stone` }, nowMs);
        }
        const tplId = this.pickTieredEndgameRelic(waveTierLevel, sp.state.classId, 0.45);
        const minRar = clearedWave >= 9 ? 'epic' : 'rare';
        const rar = rollRarity(this.rng, minRar, 0.55);
        const gear = createItemInstance(tplId, { id: generateId(), rarity: rar, rng: this.rng });
        recordCollectionLogItem(sp.state, gear.templateId);
        if (!this.addItemToInventory(sp.state, gear)) {
          this.spawnGroundLoot(
            zone,
            sp.state.x,
            sp.state.y,
            { item: gear, rarity: gear.rarity, label: `[${RARITY_TABLE[gear.rarity].label}] ${gear.name}` },
            nowMs
          );
        }
      }

      // Wave 5 milestone: Gladiator Gold Combat Damage Skin
      if (prevBest < TRIAL_SKIN_UNLOCK_WAVE && clearedWave >= TRIAL_SKIN_UNLOCK_WAVE) {
        sp.send({
          type: 'toast',
          text: '⚔ MILESTONE UNLOCKED: "Gladiator Gold" Combat Damage Skin is now unlocked in Settings!',
          tone: 'success'
        });
      }

      // Wave 10 milestone: Mythic Gilded Arena Charger Collectible Mount
      if (clearedWave >= TRIAL_MOUNT_UNLOCK_WAVE) {
        const ownedMounts = sp.state.ownedMounts ?? [];
        if (!ownedMounts.includes('arena_charger')) {
          sp.state.ownedMounts = [...ownedMounts, 'arena_charger'];
          if (!sp.state.selectedMountId) sp.state.selectedMountId = 'arena_charger';
          sp.send({
            type: 'toast',
            text: '🐎 MYTHIC TRIAL REWARD: Unlocked the Gilded Arena Charger mount (+48% speed)!',
            tone: 'success'
          });
          this.broadcastChat({
            id: generateId(),
            channel: 'system',
            sender: 'Trial Arena',
            text: `⚔ ${sp.state.name} conquered Wave ${clearedWave} of the Endless Trial Arena and earned the Mythic Gilded Arena Charger mount!`,
            timestamp: nowMs
          });
        }
      }

      // Wave 15 milestone: Glacier Sovereign Cache (bonus Arena Tokens + Legend Scroll)
      if (prevBest < TRIAL_GLACIER_MILESTONE_WAVE && clearedWave >= TRIAL_GLACIER_MILESTONE_WAVE) {
        sp.state.arenaTokens = (sp.state.arenaTokens ?? 0) + 15;
        const scroll = createItemInstance('scroll_10_legend', { id: generateId(), rarity: 'rare', rng: this.rng });
        if (!this.addItemToInventory(sp.state, scroll)) {
          this.spawnGroundLoot(zone, sp.state.x, sp.state.y, { item: scroll, rarity: scroll.rarity, label: scroll.name }, nowMs);
        }
        sp.send({
          type: 'toast',
          text: '❄ WAVE 15 GLACIER MILESTONE! +15 Bonus Arena Tokens & 10% Masterwork Legend Scroll!',
          tone: 'success'
        });
      }

      // Wave 20 milestone: Infernal Champion Cache (bonus Arena Tokens + Mythic Relic + Realm Broadcast)
      if (prevBest < TRIAL_INFERNAL_MILESTONE_WAVE && clearedWave >= TRIAL_INFERNAL_MILESTONE_WAVE) {
        sp.state.arenaTokens = (sp.state.arenaTokens ?? 0) + 25;
        const apexTpl = this.pickTieredEndgameRelic(136, sp.state.classId, 0.75);
        const apex = createItemInstance(apexTpl, { id: generateId(), rarity: 'mythic', rng: this.rng });
        recordCollectionLogItem(sp.state, apex.templateId);
        if (!this.addItemToInventory(sp.state, apex)) {
          this.spawnGroundLoot(zone, sp.state.x, sp.state.y, { item: apex, rarity: apex.rarity, label: `[Mythic] ${apex.name}` }, nowMs);
        }
        sp.send({
          type: 'toast',
          text: `🔥 WAVE 20 INFERNAL CHAMPION! +25 Arena Tokens & [Mythic] ${apex.name}!`,
          tone: 'success'
        });
        this.broadcastChat({
          id: generateId(),
          channel: 'system',
          sender: 'Trial Arena',
          text: `🔥 ${sp.state.name} conquered Wave ${clearedWave} of the Endless Trial Arena and claimed a Mythic ${apex.name}!`,
          timestamp: nowMs
        });
      }

      sp.send({
        type: 'toast',
        text: `Wave ${clearedWave} Cleared! +${cfg.rewardGold}g, +${cfg.rewardXp} XP, +${cfg.rewardTokens} Arena Tokens${isNewBest ? ' ★ NEW BEST!' : ''} — Wave ${clearedWave + 1} incoming!`,
        tone: 'success'
      });
    }
  }

  private handleTrialBuyReward(sp: ServerPlayer, templateId: string, nowMs: number): void {
    const offer = TRIAL_SHOP_STOCK.find((o) => o.templateId === templateId);
    if (!offer) return;
    const tokens = sp.state.arenaTokens ?? 0;
    if (tokens < offer.tokenCost) {
      sp.send({
        type: 'toast',
        text: `Need ${offer.tokenCost} Arena Tokens (you have ${tokens}). Clear Endless Trial waves to earn more!`,
        tone: 'warning'
      });
      return;
    }
    const tpl = ITEM_TEMPLATES[templateId];
    if (!tpl) return;
    const rarity = tpl.defaultRarity ?? (tpl.kind === 'equipment' ? 'epic' : 'rare');
    const inst = createItemInstance(templateId, { id: generateId(), rarity, rng: this.rng });
    if (!this.addItemToInventory(sp.state, inst)) {
      this.notifyInventoryFull(sp, inst.name, nowMs, true);
      return;
    }
    recordCollectionLogItem(sp.state, templateId);
    sp.state.arenaTokens = tokens - offer.tokenCost;
    sp.dirtySave = true;
    sp.send({
      type: 'toast',
      text: `Redeemed ${inst.name} for ${offer.tokenCost} Arena Tokens!`,
      tone: 'success'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  // =========================================================================
  // Rotating Mini-World Events (Biome Skilling & Combat Surges)
  // =========================================================================

  private getCurrentMiniEventDef() {
    return MINI_WORLD_EVENTS[this.miniEventIdx % MINI_WORLD_EVENTS.length];
  }

  private getActiveMiniEventFor(zoneId: string, skill: ActiveSkillKind) {
    if (this.miniEventState !== 'active') return null;
    const def = this.getCurrentMiniEventDef();
    if (def.zoneId === zoneId && def.skill === skill) return def;
    return null;
  }

  private getActiveCombatMiniEvent(zoneId: string) {
    if (this.miniEventState !== 'active') return null;
    const def = this.getCurrentMiniEventDef();
    if (def.skill === 'combat' && (def.zoneId === zoneId || def.zoneId === 'ashen_citadel')) {
      if (def.zoneId === zoneId || FRONTIER_EXPEDITION_ZONES.has(zoneId)) return def;
    }
    return null;
  }

  getMiniWorldEventStatus(nowMs = Date.now()): MiniWorldEventStatus {
    const def = this.getCurrentMiniEventDef();
    return buildMiniEventStatus(def, this.miniEventState, this.miniEventEndsAt, this.miniEventNextStartsAt);
  }

  triggerMiniWorldEvent(nowMs = Date.now(), eventIdx?: number): MiniWorldEventStatus {
    if (typeof eventIdx === 'number' && Number.isFinite(eventIdx)) {
      this.miniEventIdx = ((Math.floor(eventIdx) % MINI_WORLD_EVENTS.length) + MINI_WORLD_EVENTS.length) % MINI_WORLD_EVENTS.length;
    }
    this.miniEventState = 'active';
    this.miniEventEndsAt = nowMs + MINI_EVENT_ACTIVE_MS;
    this.miniEventNextStartsAt = this.miniEventEndsAt + MINI_EVENT_COOLDOWN_MS;
    return this.getMiniWorldEventStatus(nowMs);
  }

  private updateMiniWorldEvent(nowMs: number): void {
    if (this.miniEventState === 'active') {
      if (nowMs >= this.miniEventEndsAt) {
        this.miniEventIdx = (this.miniEventIdx + 1) % MINI_WORLD_EVENTS.length;
        this.miniEventState = 'cooldown';
        this.miniEventNextStartsAt = nowMs + MINI_EVENT_COOLDOWN_MS;
      }
      return;
    }
    if (nowMs >= this.miniEventNextStartsAt) {
      this.miniEventState = 'active';
      this.miniEventEndsAt = nowMs + MINI_EVENT_ACTIVE_MS;
      this.miniEventNextStartsAt = this.miniEventEndsAt + MINI_EVENT_COOLDOWN_MS;
      const def = this.getCurrentMiniEventDef();
      this.broadcastChat({
        id: generateId(),
        channel: 'system',
        sender: 'World Event',
        text: `${def.icon} ${def.name} has begun in ${def.zoneName}! ${def.description}`,
        timestamp: nowMs
      });
      this.broadcastRealmToast(`${def.icon} ${def.name} active in ${def.zoneName} (+${def.bonusXpPct}% XP)!`, 'info');
    }
  }

  // =========================================================================
  // Daily Bounties (3-Task Daily Board + Streak Bonus Chest)
  // =========================================================================

  private progressDailyBounty(
    sp: ServerPlayer,
    metric: DailyBountyMetric,
    amount = 1,
    nowMs = Date.now()
  ): void {
    if (amount <= 0) return;
    sp.state.dailyBounties = ensureDailyBountiesState(sp.state.dailyBounties, nowMs);
    let changed = false;
    for (const task of sp.state.dailyBounties.tasks) {
      if (task.metric !== metric || task.progress >= task.target) continue;
      const before = task.progress;
      task.progress = Math.min(task.target, task.progress + amount);
      changed = true;
      if (before < task.target && task.progress >= task.target) {
        const scaled = scaleDailyBountyReward(task.rewardGold, task.rewardXp, sp.state.level);
        sp.send({
          type: 'toast',
          text: `🎯 Daily Bounty Ready: "${task.title}"! Open Quests → Bounties to claim +${scaled.gold}g.`,
          tone: 'success'
        });
      }
    }
    if (changed) {
      sp.dirtySave = true;
    }
  }

  private handleClaimBounty(sp: ServerPlayer, bountyId: string, nowMs: number): void {
    sp.state.dailyBounties = ensureDailyBountiesState(sp.state.dailyBounties, nowMs);
    const task = sp.state.dailyBounties.tasks.find((t) => t.id === bountyId);
    if (!task) return;
    if (task.claimed) {
      sp.send({ type: 'toast', text: 'You already claimed this Daily Bounty!', tone: 'info' });
      return;
    }
    if (task.progress < task.target) {
      sp.send({
        type: 'toast',
        text: `Finish "${task.title}" first (${task.progress}/${task.target}).`,
        tone: 'warning'
      });
      return;
    }

    const scaled = scaleDailyBountyReward(task.rewardGold, task.rewardXp, sp.state.level);
    const awardedXp = this.scaleCharXp(scaled.xp, sp.state);
    task.claimed = true;
    removeTrackedQuest(sp.state, makeBountyTrackId(task.id));
    sp.state.gold += scaled.gold;
    const { leveledUp } = grantCharacterXp(sp.state, awardedXp);
    sp.dirtySave = true;

    const zone = this.getZoneForPlayer(sp);
    if (leveledUp) {
      this.emitEffect(zone.id, {
        kind: 'levelup',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        text: `LEVEL ${sp.state.level}!`,
        color: '#ffd54f',
        timestamp: nowMs
      });
    }

    sp.send({
      type: 'toast',
      text: `🎯 Claimed Daily Bounty "${task.title}": +${scaled.gold}g & +${awardedXp} XP!`,
      tone: 'success'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleClaimBountyBonus(sp: ServerPlayer, nowMs: number): void {
    sp.state.dailyBounties = ensureDailyBountiesState(sp.state.dailyBounties, nowMs);
    const board = sp.state.dailyBounties;
    if (board.bonusClaimed) {
      sp.send({ type: 'toast', text: 'You already claimed today’s 3/3 Daily Bounty Bonus Chest!', tone: 'info' });
      return;
    }
    if (!board.tasks.every((t) => t.progress >= t.target)) {
      sp.send({ type: 'toast', text: 'Complete all 3 Daily Bounties first to unlock the Bonus Chest!', tone: 'warning' });
      return;
    }

    board.bonusClaimed = true;
    const today = getUtcDateKey(nowMs);
    if (board.lastCompletedDateKey !== today) {
      board.streak = (board.streak ?? 0) + 1;
      board.lastCompletedDateKey = today;
    }

    const scaledBonus = scaleDailyBountyReward(DAILY_BOUNTY_BONUS_REWARD.gold, DAILY_BOUNTY_BONUS_REWARD.xp, sp.state.level);
    const bonusXp = this.scaleCharXp(scaledBonus.xp, sp.state);
    sp.state.gold += scaledBonus.gold;
    const { leveledUp } = grantCharacterXp(sp.state, bonusXp);
    const zone = this.getZoneForPlayer(sp);

    const stones = createItemInstance('starlight_stone', {
      id: generateId(),
      quantity: DAILY_BOUNTY_BONUS_REWARD.starlightStones
    });
    if (!this.addItemToInventory(sp.state, stones)) {
      this.spawnGroundLoot(zone, sp.state.x, sp.state.y, { item: stones, rarity: 'uncommon', label: `${stones.quantity}x ${stones.name}` }, nowMs);
    }

    const charm = createItemInstance('safe_charm', {
      id: generateId(),
      quantity: DAILY_BOUNTY_BONUS_REWARD.wardingCharms
    });
    if (!this.addItemToInventory(sp.state, charm)) {
      this.spawnGroundLoot(zone, sp.state.x, sp.state.y, { item: charm, rarity: charm.rarity, label: charm.name }, nowMs);
    }

    sp.dirtySave = true;
    if (leveledUp) {
      this.emitEffect(zone.id, {
        kind: 'levelup',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        text: `LEVEL ${sp.state.level}!`,
        color: '#ffd54f',
        timestamp: nowMs
      });
    }

    sp.send({
      type: 'toast',
      text: `🏆 3/3 Daily Bounty Chest Claimed (Streak: ${board.streak}d): +${scaledBonus.gold}g, +${scaledBonus.xp} XP, 2x Starlight Stone & Warding Charm!`,
      tone: 'success'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private recordTownBoardEvent(
    sp: ServerPlayer,
    zone: ZoneRuntime,
    event: TownBoardProgressEvent,
    nowMs: number
  ): void {
    const res = applyTownBoardEvent(sp.state, event, nowMs);
    if (!res.changed) return;
    sp.dirtySave = true;
    for (const toast of res.toasts) {
      sp.send({ type: 'toast', text: toast.text, tone: toast.tone });
    }
    this.emitEffect(zone.id, {
      kind: 'skillup',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: sp.state.x,
      toY: sp.state.y,
      text: 'BOARD CONTRACT',
      color: '#fbbf24',
      timestamp: nowMs
    });
  }

  private handleBoardAcceptContract(
    sp: ServerPlayer,
    boardId: string,
    contractId: string,
    nowMs: number
  ): void {
    const board = TOWN_QUEST_BOARDS[boardId];
    if (!board) return;
    const zone = this.getZoneForPlayer(sp);
    const boardNpc = zone.map.npcs.find((n) => n.id === boardId && n.role === 'quest_board');
    if (!boardNpc || chebyshevDistance(sp.state.x, sp.state.y, boardNpc.x, boardNpc.y) > 3.5) {
      sp.send({ type: 'toast', text: `Walk up to the ${board.name} to accept posted contracts.`, tone: 'warning' });
      return;
    }

    const state = ensureTownBoardState(sp.state.townBoard, nowMs);
    sp.state.townBoard = state;
    const offerings = getTownBoardDailyOfferings(boardId, state.dateKey);
    const tpl = offerings.find((o) => o.id === contractId);
    if (!tpl) {
      sp.send({ type: 'toast', text: 'That contract is no longer posted on today’s board.', tone: 'warning' });
      return;
    }

    const key = makeTownBoardContractKey(state.dateKey, boardId, tpl.id);
    if (state.claimedIds.includes(key)) {
      sp.send({ type: 'toast', text: `You already completed "${tpl.title}" today!`, tone: 'info' });
      return;
    }
    if (state.activeContracts.some((c) => c.id === key)) {
      sp.send({ type: 'toast', text: `You already picked up "${tpl.title}".`, tone: 'info' });
      return;
    }
    const openActiveCount = state.activeContracts.filter((c) => !c.claimed).length;
    if (openActiveCount >= MAX_ACTIVE_TOWN_BOARD_CONTRACTS) {
      sp.send({
        type: 'toast',
        text: `Contract log full (${MAX_ACTIVE_TOWN_BOARD_CONTRACTS}/${MAX_ACTIVE_TOWN_BOARD_CONTRACTS}). Complete or abandon a contract first!`,
        tone: 'warning'
      });
      return;
    }

    state.activeContracts.push({
      id: key,
      boardId,
      templateId: tpl.id,
      dateKey: state.dateKey,
      progress: 0,
      target: tpl.target,
      claimed: false,
      acceptedAt: nowMs
    });
    const autoTrackRes = addTrackedQuest(sp.state, makeBoardTrackId(key), { nowMs });
    sp.dirtySave = true;

    this.emitEffect(zone.id, {
      kind: 'skillup',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: sp.state.x,
      toY: sp.state.y,
      text: 'CONTRACT ACCEPTED',
      color: '#fbbf24',
      timestamp: nowMs
    });
    sp.send({
      type: 'toast',
      text: `📜 Accepted "${tpl.title}" (${tpl.areaHint}) — 0/${tpl.target}${autoTrackRes.added ? ` • Tracked (${autoTrackRes.ids.length}/${MAX_TRACKED_QUESTS})` : ''}`,
      tone: 'info'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleBoardClaimContract(
    sp: ServerPlayer,
    boardId: string,
    contractId: string,
    nowMs: number
  ): void {
    const board = TOWN_QUEST_BOARDS[boardId];
    if (!board) return;
    const zone = this.getZoneForPlayer(sp);
    const boardNpc = zone.map.npcs.find((n) => n.id === boardId && n.role === 'quest_board');
    if (!boardNpc || chebyshevDistance(sp.state.x, sp.state.y, boardNpc.x, boardNpc.y) > 3.5) {
      sp.send({ type: 'toast', text: `Return to the ${board.name} to claim this payout!`, tone: 'warning' });
      return;
    }

    const state = ensureTownBoardState(sp.state.townBoard, nowMs);
    sp.state.townBoard = state;
    const activeIdx = state.activeContracts.findIndex(
      (c) => c.boardId === boardId && (c.id === contractId || c.templateId === contractId)
    );
    if (activeIdx < 0) return;
    const active = state.activeContracts[activeIdx];
    const tpl = TOWN_BOARD_CONTRACT_BY_ID[active.templateId];
    if (!tpl) return;

    if (active.claimed || state.claimedIds.includes(active.id)) {
      sp.send({ type: 'toast', text: `You already claimed "${tpl.title}" today!`, tone: 'info' });
      return;
    }
    if (active.progress < active.target) {
      sp.send({
        type: 'toast',
        text: `Finish "${tpl.title}" first (${active.progress}/${active.target}).`,
        tone: 'warning'
      });
      return;
    }

    active.claimed = true;
    state.claimedIds.push(active.id);
    state.activeContracts.splice(activeIdx, 1);
    removeTrackedQuest(sp.state, makeBoardTrackId(active.id));
    state.completedToday = (state.completedToday ?? 0) + 1;

    const scaled = scaleTownBoardReward(tpl, sp.state.level);
    const awardedXp = this.scaleCharXp(scaled.xp, sp.state);
    sp.state.gold += scaled.gold;
    const { leveledUp } = grantCharacterXp(sp.state, awardedXp);

    if (tpl.bonusSkill && scaled.skillXp > 0) {
      this.grantLifeSkillXp(sp, zone, tpl.bonusSkill, scaled.skillXp, nowMs);
    }

    const itemSummary: string[] = [];
    for (const ri of tpl.rewardItems ?? []) {
      const item = createItemInstance(ri.templateId, {
        id: generateId(),
        quantity: ri.quantity,
        rng: this.rng
      });
      if (!this.addItemToInventory(sp.state, item)) {
        this.spawnGroundLoot(
          zone,
          sp.state.x,
          sp.state.y,
          { item, rarity: item.rarity, label: `${item.quantity}x ${item.name}` },
          nowMs
        );
      }
      itemSummary.push(`${ri.quantity}× ${item.name}`);
    }

    sp.dirtySave = true;
    if (leveledUp) {
      this.emitEffect(zone.id, {
        kind: 'levelup',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        text: `LEVEL ${sp.state.level}!`,
        color: '#ffd54f',
        timestamp: nowMs
      });
    } else {
      this.emitEffect(zone.id, {
        kind: 'skillup',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        text: `+${scaled.gold}G CONTRACT`,
        color: '#fde047',
        timestamp: nowMs
      });
    }

    const skillBonusText =
      tpl.bonusSkill && scaled.skillXp > 0
        ? `, +${scaled.skillXp} ${tpl.bonusSkill.charAt(0).toUpperCase() + tpl.bonusSkill.slice(1)} XP`
        : '';
    const itemText = itemSummary.length > 0 ? `, ${itemSummary.join(' & ')}` : '';
    sp.send({
      type: 'toast',
      text: `📜 Claimed "${tpl.title}": +${scaled.gold}g, +${awardedXp} XP${skillBonusText}${itemText}!`,
      tone: 'success'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleBoardAbandonContract(sp: ServerPlayer, contractId: string, nowMs: number): void {
    const state = ensureTownBoardState(sp.state.townBoard, nowMs);
    sp.state.townBoard = state;
    const idx = state.activeContracts.findIndex(
      (c) => c.id === contractId || c.templateId === contractId
    );
    if (idx < 0) return;
    const [removed] = state.activeContracts.splice(idx, 1);
    removeTrackedQuest(sp.state, makeBoardTrackId(removed.id));
    const tpl = TOWN_BOARD_CONTRACT_BY_ID[removed.templateId];
    sp.dirtySave = true;
    sp.send({
      type: 'toast',
      text: `Abandoned contract "${tpl?.title ?? contractId}". You can re-accept it at its Town Quest Board anytime today.`,
      tone: 'info'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handleBoardClaimDailyChest(sp: ServerPlayer, nowMs: number): void {
    const state = ensureTownBoardState(sp.state.townBoard, nowMs);
    sp.state.townBoard = state;
    if (state.dailyChestClaimed) {
      sp.send({ type: 'toast', text: 'You already claimed today’s 3/3 Town Board Bonus Chest!', tone: 'info' });
      return;
    }
    if (state.completedToday < TOWN_BOARD_DAILY_CHEST_TARGET) {
      sp.send({
        type: 'toast',
        text: `Complete ${TOWN_BOARD_DAILY_CHEST_TARGET} Town Board contracts today first (${state.completedToday}/${TOWN_BOARD_DAILY_CHEST_TARGET}).`,
        tone: 'warning'
      });
      return;
    }

    state.dailyChestClaimed = true;
    const today = getUtcDateKey(nowMs);
    if (state.lastChestDateKey !== today) {
      state.streak = (state.streak ?? 0) + 1;
      state.lastChestDateKey = today;
    }

    const scaled = scaleTownBoardReward(
      { baseGold: TOWN_BOARD_DAILY_CHEST_REWARD.baseGold, baseXp: TOWN_BOARD_DAILY_CHEST_REWARD.baseXp },
      sp.state.level
    );
    const bonusXp = this.scaleCharXp(scaled.xp, sp.state);
    sp.state.gold += scaled.gold;
    const { leveledUp } = grantCharacterXp(sp.state, bonusXp);
    const zone = this.getZoneForPlayer(sp);

    const stones = createItemInstance('starlight_stone', {
      id: generateId(),
      quantity: TOWN_BOARD_DAILY_CHEST_REWARD.starlightStones,
      rng: this.rng
    });
    if (!this.addItemToInventory(sp.state, stones)) {
      this.spawnGroundLoot(
        zone,
        sp.state.x,
        sp.state.y,
        { item: stones, rarity: stones.rarity, label: `${stones.quantity}x ${stones.name}` },
        nowMs
      );
    }

    const runes = createItemInstance('waystone_rune', {
      id: generateId(),
      quantity: TOWN_BOARD_DAILY_CHEST_REWARD.waystoneRunes,
      rng: this.rng
    });
    if (!this.addItemToInventory(sp.state, runes)) {
      this.spawnGroundLoot(
        zone,
        sp.state.x,
        sp.state.y,
        { item: runes, rarity: runes.rarity, label: `${runes.quantity}x ${runes.name}` },
        nowMs
      );
    }

    sp.dirtySave = true;
    if (leveledUp) {
      this.emitEffect(zone.id, {
        kind: 'levelup',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        text: `LEVEL ${sp.state.level}!`,
        color: '#ffd54f',
        timestamp: nowMs
      });
    }

    sp.send({
      type: 'toast',
      text: `🏆 3/3 Town Board Chest Claimed (Streak: ${state.streak}d): +${scaled.gold}g, +${bonusXp} XP, ${TOWN_BOARD_DAILY_CHEST_REWARD.starlightStones}× Starlight Stone & ${TOWN_BOARD_DAILY_CHEST_REWARD.waystoneRunes}× Waystone Rune!`,
      tone: 'success'
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }
}
