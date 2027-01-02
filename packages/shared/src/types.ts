import type { PlayerReportReason } from './moderation.js';

export type ClassId = 'knight' | 'wizard' | 'ranger';

export type CoreStatKey = 'str' | 'dex' | 'int' | 'vit';

export type CoreStatAllocation = Record<CoreStatKey, number>;

export type SubClassId = 'paladin' | 'berserker' | 'pyromancer' | 'cryomancer' | 'sniper' | 'warden';

export type ThirdJobId =
  | 'templar'
  | 'warlord'
  | 'archmage_fire'
  | 'archmage_ice'
  | 'marksman'
  | 'pathfinder';

/** Job advancement tier: 0 = Beginner (Lv.1–9), 1 = 1st Job (Lv.10+), 2 = 2nd Job (Lv.30+), 3 = 3rd Job (Lv.70+) */
export type JobTier = 0 | 1 | 2 | 3;

export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'mythic';

export type EquipSlot =
  | 'weapon'
  | 'offhand'
  | 'ammo'
  | 'armor'
  | 'helm'
  | 'eyewear'
  | 'boots'
  | 'ring'
  | 'cape'
  | 'gloves'
  | 'amulet';

export type GearSourcePillar = 'monsters' | 'pq_dungeon' | 'boss_raid' | 'crafting';

export type GearDifficultyTier = 'accessible' | 'contested' | 'challenge' | 'masterwork';

export type SetBonusId =
  | 'crypt_warden'
  | 'starlight_arcana'
  | 'master_gatherer'
  | 'frostguard_regalia'
  | 'caldera_sovereign'
  | 'ironpeak_artisan'
  | 'mystic_artisan'
  | 'briarstalker'
  | 'sunscorched_nomad'
  | 'slime_touched'
  | 'boarhide_bruiser'
  | 'oak_acolyte'
  | 'wolf_stalker'
  | 'bronze_bulwark'
  | 'goblin_cutthroat'
  | 'hearthstone_chef'
  | 'ashen_raider'
  | 'emberglass_pyre'
  | 'mithril_sanctuary'
  | 'heartland_champion'
  | 'bronze_pioneer'
  | 'heartland_forged'
  | 'starlight_sovereign'
  | 'frontier_artisan'
  | 'ironfang_vanguard'
  | 'shamanic_hexweave'
  | 'timberland_stalker'
  | 'warfront_siegebreaker'
  | 'barrowbound_revenant'
  | 'warlord_ironfang'
  | 'starthread_novice'
  | 'leysilk_scholar'
  | 'astral_weaver'
  | 'archmage_spire'
  | 'meadowscout'
  | 'thornwood_ranger'
  | 'windrider_marksman'
  | 'cinderstalker'
  | 'valiant_bastion'
  | 'vanguard_sentinel'
  | 'cinderstep_stalker'
  | 'foundry_artificer'
  | 'slag_juggernaut'
  | 'choir_emberweaver'
  | 'citadel_siegelord'
  | 'emberforged_sovereign'
  | 'oasis_nomad'
  | 'caravan_outrider'
  | 'scarab_carapace'
  | 'mirage_weaver'
  | 'obelisk_warden'
  | 'sandstorm_stalker'
  | 'sunspire_templar'
  | 'sunspire_archon';

export type LegendaryAspectId =
  | 'aspect_counter_wave'
  | 'aspect_frost_wake'
  | 'aspect_venom_crits'
  | 'aspect_vampiric_edge'
  | 'aspect_arcane_echo'
  | 'aspect_swift_slayer'
  | 'aspect_siphon_ward'
  | 'aspect_thermal_echo'
  | 'aspect_hemorrhage'
  | 'aspect_sanctuary_aegis'
  | 'aspect_venom_bloom'
  | 'aspect_deadeye_surge';

export type EliteAffixId = 'molten' | 'vampiric' | 'haste' | 'shielded' | 'mortar';

export type ShrineKind = 'shrine_frenzy' | 'shrine_fortune' | 'shrine_aegis';

export interface ShrineState {
  id: string;
  kind: ShrineKind;
  name: string;
  x: number;
  y: number;
  used: boolean;
}

export interface RiftInstanceInfo {
  instanceId: string;
  tier: number; // 1..5
  seed: number;
  name: string;
  kills: number;
  killsRequired: number;
  bossSpawned: boolean;
  bossDefeated: boolean;
  roomsCount: number;
  timeLeftMs: number;
  completed: boolean;
  failed: boolean;
}

export type ItemKind = 'equipment' | 'consumable' | 'material' | 'tool' | 'quest';

export const MAX_QUEST_INVENTORY_SIZE = 100;

export type ToolKind = 'fishing_pole' | 'axe' | 'pickaxe' | 'shears';

export type FishingToolStyle = 'net' | 'rod' | 'fly_rod' | 'spear' | 'harpoon';

export type Direction = 'up' | 'down' | 'left' | 'right';

export interface StatBlock {
  attack?: number;
  defense?: number;
  magic?: number;
  maxHp?: number;
  maxMp?: number;
  critChance?: number; // 0..100 integer percentage points
  speed?: number; // percentage attack speed bonus
}

export interface ScrollSpec {
  successRate: number; // 0..1 (e.g. 1.0, 0.6, 0.3, 0.1)
  stats: StatBlock;
  targetSlots?: EquipSlot[]; // omit = works on any equipment slot
  destroyOnFailChance?: number; // e.g. 0.5 on 30% Dark Chaos Scrolls unless protected by Warding Charm
}

export interface QuestPouchItem {
  id: string;
  templateId?: string;
  questId?: string;
  name: string;
  description: string;
  icon: string;
  quantity: number;
}

export interface FoodBuffSpec {
  id: string;
  name: string;
  durationMs: number;
  attackBonus?: number;
  magicBonus?: number;
  defenseBonus?: number;
  critBonus?: number;
  moveSpeedBonus?: number; // e.g. 0.18 = +18% move speed
  hpRegenPerTick?: number; // extra HP healed every 2s
  mpRegenPerTick?: number; // extra MP restored every 2s
  xpBonusPct?: number; // e.g. 0.25 = +25% character & skill XP
  shieldHp?: number; // instant protective barrier granted on activation
  gatherSpeedBonus?: number; // e.g. 0.15 = 15% faster fishing, woodcutting, mining, foraging & siphoning
  doubleHarvestChance?: number; // e.g. 0.15 = +15% chance for 2x gathered yield
}

export interface ItemTemplate {
  id: string;
  name: string;
  kind: ItemKind;
  slot?: EquipSlot;
  classRestriction?: ClassId;
  subClassRestriction?: SubClassId;
  minLevel: number;
  reqStats?: Partial<CoreStatAllocation>;
  setId?: SetBonusId;
  scrollSlots?: number; // MapleStory upgrade slots (5..7)
  scrollSpec?: ScrollSpec;
  baseStats: StatBlock;
  icon: string;
  description: string;
  sellValue: number;
  stackable?: boolean;
  healHp?: number;
  healMp?: number;
  cleanseDebuffs?: boolean;
  foodBuff?: FoodBuffSpec;
  clearTeleportCooldowns?: boolean;
  defaultRarity?: Rarity;
  toolKind?: ToolKind;
  fishingToolStyle?: FishingToolStyle;
  toolTier?: number; // 1..5
  reqSkillLevel?: number;
  /** Minimum job tier required to equip (e.g. 1 = 1st Job Lv.10 for real weapons) */
  requiredJobTier?: JobTier;
  /** Marks weak Lv.1–9 Beginner training weapons (Wooden Stick, Toy Wand, Slingshot) */
  isBeginnerWeapon?: boolean;
  /** Arrow / projectile tier (1..5) for Bowman ammo items equipped in the 'ammo' slot */
  ammoTier?: number;
  /** Chance (0..1) for equipped Quivers to conserve fired arrows */
  arrowSaveChance?: number;
  /** Chance (0..1) for equipped Grimoires/Tomes to conserve cast Spell Runes */
  runeSaveChance?: number;
  /** Marks Runecrafting spell catalyst runes consumed by 1st/2nd Job Wizard spells */
  isSpellRune?: boolean;
}

export interface ItemInstance {
  id: string;
  templateId: string;
  name: string;
  kind: ItemKind;
  slot?: EquipSlot;
  classRestriction?: ClassId;
  requiredJobTier?: JobTier;
  minLevel: number;
  reqStats?: Partial<CoreStatAllocation>;
  setId?: SetBonusId;
  legendaryAspect?: LegendaryAspectId;
  rarity: Rarity;
  upgradeLevel: number; // 0..10
  scrollSlotsRemaining?: number;
  scrollSuccesses?: number;
  scrollStats?: StatBlock;
  imbuedRune?: {
    id: string;
    name: string;
    stats: StatBlock;
    color: string;
  } | null;
  baseStats: StatBlock;
  bonusStats: StatBlock;
  quantity: number;
  icon: string;
  description: string;
  sellValue: number;
  /** When true, prevents accidental selling, bulk junk selling, or trading */
  locked?: boolean;
}

export type DamageSkinId = 'classic' | 'ember' | 'frost' | 'retro' | 'starlight' | 'gladiator';

export const MAX_GEAR_LOADOUTS = 3;

export interface GearLoadoutPreset {
  slot: number; // 0 | 1 | 2
  name: string;
  equipmentIds: Partial<Record<EquipSlot, string>>;
  equipmentNames?: Partial<Record<EquipSlot, string>>;
  actionBars?: string[][];
  activeActionBar?: number;
  quickConsumables?: [string, string];
  updatedAt: number;
}

export type TrialModifierId = 'frenzied' | 'frostborn' | 'arcane_surge' | 'vampiric' | 'colossal';

export interface TrialArenaInfo {
  instanceId: string;
  wave: number;
  bestWave: number;
  enemiesRemaining: number;
  enemiesTotal: number;
  isBossWave: boolean;
  modifierId: TrialModifierId | null;
  modifierName: string;
  modifierDesc: string;
  modifierColor: string;
  nextWaveInMs: number;
  timeLeftMs: number;
  failed: boolean;
  totalKills: number;
}

export type MiniWorldEventId =
  | 'meteor_vein'
  | 'golden_shoal'
  | 'wild_herb_bloom'
  | 'ancient_timberfall'
  | 'leyline_surge'
  | 'desert_oasis_bloom'
  | 'obsidian_vein_eruption'
  | 'frontier_bounty_surge'
  | 'catacomb_eclipse'
  | 'ironfang_warfront_surge'
  | 'timberland_iron_boom'
  | 'ashen_warfront_surge'
  | 'foundry_slag_surge'
  | 'cinder_spring_bloom'
  | 'caravan_spice_surge'
  | 'sunspire_solar_eclipse'
  | 'starlight_tide_surge';

export interface MiniWorldEventStatus {
  id: MiniWorldEventId;
  name: string;
  icon: string;
  description: string;
  zoneId: string;
  zoneName: string;
  skill: ActiveSkillKind | 'combat';
  bonusXpPct: number; // e.g. 100 = +100% (2x XP)
  doubleYieldChance: number; // 0..1
  accentColor: string;
  state: 'active' | 'cooldown';
  endsAt: number;
  nextStartsAt: number;
}

export type DailyBountyCategory = 'combat' | 'skilling' | 'event';

export type DailyBountyMetric =
  | 'slay_monsters'
  | 'slay_frontier'
  | 'trial_waves'
  | 'slayer_tasks'
  | 'dungeon_clears'
  | 'gather_fish'
  | 'gather_ore'
  | 'gather_logs'
  | 'gather_herbs'
  | 'craft_any'
  | 'mini_event_actions'
  | 'boss_activity';

export interface DailyBountyTaskState {
  id: string;
  category: DailyBountyCategory;
  metric: DailyBountyMetric;
  title: string;
  description: string;
  target: number;
  progress: number;
  rewardGold: number;
  rewardXp: number;
  claimed: boolean;
}

export interface PlayerDailyBountyState {
  dateKey: string; // UTC 'YYYY-MM-DD'
  tasks: DailyBountyTaskState[];
  bonusClaimed: boolean;
  streak: number;
  lastCompletedDateKey?: string | null;
}

export type TownBoardContractSlot = 'combat' | 'trophy' | 'resource' | 'local';

export type TownBoardContractKind =
  | 'slay_monsters'
  | 'lair_sweep'
  | 'gather_trophy'
  | 'gather_fish'
  | 'chop_tree'
  | 'mine_ore'
  | 'gather_herb'
  | 'gather_essence'
  | 'cook_recipe'
  | 'smith_recipe'
  | 'fletch_recipe'
  | 'craft_recipe'
  | 'brew_elixir'
  | 'craft_rune'
  | 'wayfare_lap'
  | 'farm_harvest'
  | 'ranch_collect'
  | 'deliver_items';

export interface TownBoardActiveContract {
  /** Unique daily key `<dateKey>:<boardId>:<templateId>` or persistent local key `local:<boardId>:<templateId>` */
  id: string;
  boardId: string;
  templateId: string;
  dateKey: string;
  progress: number;
  target: number;
  acceptedAt: number;
  claimed?: boolean;
  /** True for one-time persistent Local Board Requests (preserved across daily UTC rollovers) */
  isLocalRequest?: boolean;
}

export interface PlayerTownBoardState {
  dateKey: string; // UTC 'YYYY-MM-DD'
  activeContracts: TownBoardActiveContract[];
  /** Daily contract keys `<dateKey>:<boardId>:<templateId>` already completed & claimed today */
  claimedIds: string[];
  /** Permanent one-time Local Request template IDs completed & claimed (never reset on daily rollover) */
  completedLocalIds?: string[];
  /** Number of town board daily contracts claimed today (3 unlocks daily chest) */
  completedToday: number;
  dailyChestClaimed: boolean;
  streak: number;
  lastChestDateKey?: string | null;
}

export interface SkillProgress {
  level: number;
  xp: number;
  xpToNext: number;
}

export interface PlayerSkills {
  combat: SkillProgress;
  defense: SkillProgress;
  fishing: SkillProgress;
  woodcutting: SkillProgress;
  cooking: SkillProgress;
  mining: SkillProgress;
  smithing: SkillProgress;
  fletching: SkillProgress;
  crafting: SkillProgress;
  wayfaring: SkillProgress;
  farming: SkillProgress;
  ranching: SkillProgress;
  slayer: SkillProgress;
  herblore: SkillProgress;
  runecrafting: SkillProgress;
}

export interface FarmPlotState {
  seedTemplateId: string;
  plantedAt: number;
  readyAt: number;
  watered?: boolean;
}

export interface RanchPenState {
  animalId: string;
  adoptedAt: number;
  nextProduceAt: number;
  fedAt?: number;
  happyStreak?: number;
}

export type ToolBeltSlot =
  | 'axe'
  | 'pickaxe'
  | 'shears'
  | 'fish_rod'
  | 'fish_net'
  | 'fish_fly_rod'
  | 'fish_spear'
  | 'fish_harpoon';

export type ToolBeltMap = Partial<Record<ToolBeltSlot, ItemInstance>>;

export type ResourcePouchKind = 'fish' | 'ore' | 'log';

export type ResourcePouchState = Partial<Record<ResourcePouchKind, Record<string, number>>>;

export type SlayerUnlockId =
  | 'slayer_helm'
  | 'superior_foes'
  | 'task_extension'
  | 'imbued_slayer_helm'
  | 'obsidian_slayer_helm'
  | 'boss_slayer';

export interface SlayerTaskState {
  monsterTemplateId: string;
  monsterName: string;
  zoneId: string;
  zoneName: string;
  required: number;
  killed: number;
  assignedAt: number;
  extended?: boolean;
  isBossTask?: boolean;
}

export type PetId =
  | 'valen_pup'
  | 'wheaten_terrier'
  | 'balinese_cat'
  | 'orange_cat'
  | 'cornish_rex'
  | 'silver_heron'
  | 'timber_beaver'
  | 'quarry_golem'
  | 'hearth_fox'
  | 'forge_sprite'
  | 'dewdrop_frog'
  | 'rune_owl'
  | 'mini_rift_fiend'
  | 'slayer_imp';

export type MountId =
  | 'meadow_pony'
  | 'reef_turtle'
  | 'iron_ram'
  | 'sand_strider'
  | 'frost_stag'
  | 'rift_drake'
  | 'arena_charger'
  | 'magma_drake';

export type EmoteId = 'wave' | 'cheer' | 'heart' | 'laugh' | 'sweat' | 'gg' | 'skull' | 'star';

export type EquipmentMap = Partial<Record<EquipSlot, ItemInstance>>;

export interface EquippedAppearance {
  weapon?: string;
  offhand?: string;
  armor?: string;
  helm?: string;
  eyewear?: string;
  boots?: string;
  ring?: string;
  cape?: string;
  gloves?: string;
  amulet?: string;
}

export type ProjectileStyle =
  | 'arrow'
  | 'fireball'
  | 'bolt'
  | 'wave'
  | 'rend_rift'
  | 'frost_orb'
  | 'slime'
  | 'web'
  | 'venom'
  | 'dagger'
  | 'bone'
  | 'orb';

export type MonsterAttackKind = 'melee' | 'ranged' | 'charge' | 'slam';

export interface ProjectileState {
  id: string;
  ownerKind: 'player' | 'monster';
  ownerId: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  style: ProjectileStyle;
  color: string;
  spellId?: string;
  mutatorId?: string;
}

export interface SpellBuffSpec {
  id: string;
  name: string;
  iconKey: string;
  description: string;
  attackBonus?: number;
  magicBonus?: number;
  defenseBonus?: number;
  critBonus?: number;
  critDamageBonus?: number;
  speedBonus?: number;
  moveSpeedBonus?: number;
  hpRegenPerTick?: number;
  mpRegenPerTick?: number;
  damageReductionPct?: number;
  lifeLeechPct?: number;
  unstoppable?: boolean;
  dashCdrPct?: number;
}

export type SpellHitShape = 'circle' | 'cone' | 'line' | 'wedge' | 'cross';

export type WeaponArchetype =
  | 'unarmed'
  | 'melee_blade'
  | 'melee_hammer'
  | 'melee_axe'
  | 'melee_stick'
  | 'bow'
  | 'slingshot'
  | 'staff'
  | 'wand'
  | 'skilling_tool';

export type SpellWeaponRequirement =
  | 'none'
  | 'melee_weapon'
  | 'ranged_weapon'
  | 'magic_weapon'
  | 'any_combat_weapon'
  | 'shield_or_melee';

export interface SpellDef {
  id: string;
  classId: ClassId | 'beginner';
  jobTier?: JobTier; // 0 = Starter (Beginner), 1 = 1st Job (Lv.10+), 2 = 2nd Job (Lv.30+), 3 = 3rd Job (Lv.70+)
  requiredSubClass?: SubClassId; // 2nd Job exclusive specialization
  requiredThirdJob?: ThirdJobId; // 3rd Job Lv.70 exclusive awakening
  /** When true, party/aura/debuff utility scales cleanly up to 8 guildmates inside an 8-player Guild Raid */
  raidWide?: boolean;
  requiredWeapon?: SpellWeaponRequirement; // Explicit weapon category needed to cast (defaults via getSpellWeaponRequirement)
  name: string;
  unlockLevel: number;
  mpCost: number;
  cooldownMs: number;
  range: number;
  aoeRadius: number;
  hitShape?: SpellHitShape;
  coneAngleDeg?: number;
  lineWidth?: number;
  crossArmWidth?: number;
  powerMultiplier: number;
  kind:
    | 'damage'
    | 'aoe'
    | 'heal'
    | 'shield'
    | 'taunt'
    | 'dash_buff'
    | 'self_buff'
    | 'party_buff'
    | 'aura_circle'
    | 'skillshot'
    | 'aimed_aoe'
    | 'fan_shot'
    | 'block'
    | 'blink'
    | 'dodge_roll';
  description: string;
  color: string;
  icon: string;
  healAmount?: number;
  shieldAmount?: number;
  buffDurationMs?: number;
  auraRadius?: number;
  auraDurationMs?: number;
  buffSpec?: SpellBuffSpec;
  critBonus?: number;
  projectileStyle?: ProjectileStyle;
  projectileSpeed?: number;
  projectileRadius?: number;
  pierce?: boolean;
  fanCount?: number;
  fanSpreadDeg?: number;
  dashDistance?: number;
  invulnDurationMs?: number;
  cleansesDebuffs?: boolean;
  blockDurationMs?: number;
  isSpammable?: boolean;
  /** Spell Rune catalyst consumed on cast for 1st/2nd Job Wizard spells (conserved by Grimoire + Runecrafting) */
  runeCost?: { templateId: string; quantity: number };
  /** True for 1st/2nd Job Bowman bow-firing abilities that consume equipped Arrows */
  usesAmmo?: boolean;
}

export interface BasicAttackDef {
  id: string;
  classId: ClassId | 'any';
  jobTier: JobTier; // 0 = Beginner (Lv.1–9), 1 = 1st Job (Lv.10–29), 2 = 2nd Job (Lv.30+)
  requiredSubClass?: SubClassId;
  unlockLevel: number;
  name: string;
  shortName: string;
  description: string;
  mode: 'melee' | 'projectile';
  range: number;
  powerMultiplier: number;
  extraCrit?: number;
  color: string;
  icon: string;
  projectileStyle?: ProjectileStyle;
  projectileSpeed?: number;
  projectileRadius?: number;
  pierce?: boolean;
  multiShotCount?: number;
  splashRadius?: number;
  cleaveTargets?: number;
  onHitHeal?: number;
  onHitShield?: number;
}

export interface ActiveBuff {
  id: string;
  name: string;
  kind?: 'buff' | 'debuff'; // defaults to 'buff'; 'debuff' for Poison, Burn, Chill, etc.
  expiresAt: number;
  critBonus?: number;
  critDamageBonus?: number;
  speedBonus?: number;
  defenseBonus?: number;
  attackBonus?: number;
  magicBonus?: number;
  moveSpeedBonus?: number; // positive = haste, negative = chill/slow
  hpRegenPerTick?: number;
  mpRegenPerTick?: number;
  damageReductionPct?: number; // e.g. 0.25 = 25% incoming damage reduction
  lifeLeechPct?: number; // e.g. 0.20 = heal 20% of damage dealt
  unstoppable?: boolean; // immune to slows & knockback
  dashCdrPct?: number; // e.g. 0.15 = -15% dash/movement skill cooldown
  dotDamagePerTick?: number; // negative effect DoT damage per 2s tick (e.g. Poison, Burn)
  fortuneBonus?: number; // extra drop luck & gold bonus (e.g. Fortune Shrine)
  xpBonusPct?: number; // bonus character & skill XP multiplier (e.g. Scholar's Elixir)
  gatherSpeedBonus?: number; // faster gathering & fishing swing/bite speed
  doubleHarvestChance?: number; // bonus chance to double gathered fish/logs/ores/herbs/essence
  icon?: string; // item templateId sprite (for food/whetstones/elixirs/runes)
  iconKey?: string; // vector status emblem key (for spell buffs, auras, shrines, debuffs)
  description?: string; // rich tooltip description when tapped
  sourceName?: string; // e.g. "Cast by IronSmith" or "Inflicted by Briar Spider"
}

export interface GroundAuraState {
  id: string;
  kind: string;
  name: string;
  ownerId: string;
  ownerName: string;
  partyId: string | null;
  x: number;
  y: number;
  radius: number;
  color: string;
  mutatorId?: string;
  createdAt: number;
  expiresAt: number;
}

export type ActiveSkillKind =
  | 'fishing'
  | 'woodcutting'
  | 'cooking'
  | 'mining'
  | 'smithing'
  | 'fletching'
  | 'crafting'
  | 'wayfaring'
  | 'farming'
  | 'ranching'
  | 'herblore'
  | 'runecrafting';

export type QuestStatus = 'not_started' | 'in_progress' | 'completed';

export type QuestDifficulty = 'novice' | 'intermediate' | 'experienced' | 'master';

export type QuestLength = 'short' | 'medium' | 'long';

export type QuestCategory = 'skilling' | 'exploration' | 'combat' | 'story';

export type QuestUnlockId =
  | 'fishing_poles'
  | 'woodcutting_axes'
  | 'mining_picks'
  | 'zone_starlight_cove'
  | (string & {});

export interface DiaryStats {
  fishCaught?: number;
  logsChopped?: number;
  oresMined?: number;
  barsSmithed?: number;
  itemsFletched?: number;
  itemsCrafted?: number;
  foodsCooked?: number;
  herbsGathered?: number;
  elixirsBrewed?: number;
  runesCrafted?: number;
  itemsEnhanced?: number;
  pqClears?: number;
  riftClears?: number;
}

export interface QuestProgressRecord {
  status: QuestStatus;
  stage: number; // 0-based active stage index while in_progress
  counters?: Record<string, number>; // objective progress counters (e.g. kills, catches, chops, cooks)
  startedAt?: number;
  completedAt?: number;
}

export interface DeathRecapHit {
  sourceName: string;
  amount: number;
  kind: 'melee' | 'ranged' | 'slam' | 'dot';
  at: number;
}

export interface DeathRecapState {
  killerName: string;
  zoneName: string;
  recentHits: DeathRecapHit[];
  diedAt: number;
  reviveAvailableAt: number;
  /** True when downed inside an active instanced PQ where chamber-entrance respawn is available */
  canRespawnInInstance?: boolean;
}

export interface ShopBuybackEntry {
  item: ItemInstance;
  soldPrice: number;
  soldAt: number;
}

export interface PlayerState {
  id: string;
  accountId?: string;
  slotIndex?: number;
  name: string;
  classId: ClassId;
  zoneId: string;
  x: number;
  y: number;
  dir: Direction;
  aimX: number;
  aimY: number;
  level: number;
  xp: number;
  xpToNext: number;
  baseStats?: CoreStatAllocation;
  unspentAp?: number;
  unspentSp?: number;
  skillRanks?: Record<string, number>;
  jobTier?: JobTier; // 0 = Beginner (Lv.1–9), 1 = 1st Job (Lv.10+), 2 = 2nd Job (Lv.30+), 3 = 3rd Job (Lv.70+)
  subClass?: SubClassId | null;
  thirdJob?: ThirdJobId | null;
  highestRiftTier?: number; // deepest procedural Rift cleared (0..10)
  bestTrialWave?: number; // highest Endless Trial Arena wave cleared
  bestSoloTrialWave?: number; // highest Solo Endless Trial Arena wave cleared
  arenaTokens?: number; // Endless Trial Arena currency earned from clearing waves & bosses
  loadouts?: Array<GearLoadoutPreset | null>; // 3 saved 1-tap Gear + Action-Bar loadout presets
  dailyBounties?: PlayerDailyBountyState; // rotating 3-task daily bounty board + streak
  townBoard?: PlayerTownBoardState; // regional Town Quest Board rotating daily contracts + streak chest
  collectionLog?: Record<string, number>; // OSRS Collection Log: templateId -> total obtained
  claimedDiaries?: string[]; // Claimed Zone Achievement Diary IDs
  diaryStats?: DiaryStats; // Lifetime activity counters for Zone Achievement Diaries
  pqClearsById?: Record<string, number>; // Lifetime clear count per Party Quest ID (unlocks multi-clear exclusives)
  pqMilestoneClaims?: Record<string, number>; // Claim count per PQ milestone ID (supports repeatable clear rewards)
  raidWeeklyClears?: Record<string, number>; // Timestamp (ms) of last weekly lockout bonus clear per Raid ID
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  shieldHp: number;
  gold: number;
  skills: PlayerSkills;
  equipment: EquipmentMap;
  inventory: ItemInstance[];
  toolBelt?: ToolBeltMap; // Dedicated 8-slot Skilling Tool Belt (keeps rods, nets, axes, picks & shears out of Backpack!)
  resourcePouches?: ResourcePouchState; // Skill-scaled raw resource pouches (Angler's Creel, Ore Sack, Timber Harness)
  farmPlots?: Record<string, FarmPlotState>; // Real-time personal Farming plots across the realm (grows offline!)
  ranchPens?: Record<string, RanchPenState>; // Cozy non-violent Ranching pastures across the realm (produces offline!)
  wayfaringCircuitStep?: number; // Active Valenhold Wayfaring trail circuit progress (0..3)
  wayfaringCircuitAt?: number; // Timestamp of last Wayfaring obstacle for lap combo tracking
  bank?: ItemInstance[]; // 60-slot Valenhold Bank Vault
  sharedBank?: ItemInstance[]; // 30-slot Account-Wide Shared Vault (transfers incur Royal Transfer Fee)
  buybackItems?: ShopBuybackEntry[]; // Session buyback history (last 10 items sold at shop)
  deathRecap?: DeathRecapState | null; // Active defeat summary while waiting to revive in Valenhold
  unreadMarketMailCount?: number; // Unclaimed Grand Exchange sales/returns badge count
  questItems?: QuestPouchItem[]; // dedicated Quest Item Pouch (never clogs backpack)
  questFlags?: Record<string, boolean>; // persistent OSRS quest world states (lit braziers, repaired bells, pried boards)
  equippedSpells: string[]; // active bar spell IDs (synced with actionBars[activeActionBar])
  basicAttackId?: string; // equipped Main Attack (auto-attack) ability ID (Starter -> 1st Job -> 2nd Job)
  actionBars?: string[][]; // configurable 5-slot action bars (slots 0-2 left/top arc, slots 3-4 right side; any ability or item)
  activeActionBar?: number; // 0-based active index into actionBars
  movementSlots?: [string, string]; // legacy mirror of active bar right-side slots [3, 4] for backwards compatibility
  quickConsumables?: [string, string]; // [Q slot templateId, E slot templateId], defaults to ['health_potion', 'mana_potion']
  quests?: Record<string, QuestProgressRecord>; // compact per-quest progress map (unstarted quests omitted -> 0 bytes)
  pinnedQuestId?: string | null; // lead tracked quest/contract ID (synced with pinnedQuestIds[0] for compass & legacy saves)
  pinnedQuestIds?: string[]; // up to 4 concurrent HUD-tracked quests, Town Board dailies, bounties, or Slayer task
  damageSkin?: DamageSkinId; // MapleStory-style collectible floating combat number skin
  slayerTask?: SlayerTaskState | null; // active OSRS Slayer assignment
  slayerPoints?: number;
  slayerStreak?: number;
  slayerCompletedTotal?: number;
  slayerBlockedMonsters?: string[];
  slayerUnlocks?: SlayerUnlockId[];
  discoveredZones?: string[]; // unlocked overworld Waystone zones
  metNpcIds?: string[]; // NPCs the hero has already had a personal first-meeting introduction with
  homeTeleportReadyAt?: number; // OSRS Home Teleport cooldown timestamp
  fastTravelReadyAt?: number; // Waystone Fast Travel cooldown timestamp
  ownedPets?: PetId[]; // unlocked follower pets
  activePetId?: PetId | null; // currently summoned follower pet
  petAutoLoot?: boolean; // MapleStory-style companion auto-loot toggle
  petAutoFeedThreshold?: number; // 0 = off, 35 = 35% HP, 50 = 50% HP (uses Q-slot)
  ownedMounts?: MountId[]; // unlocked collectible mounts
  selectedMountId?: MountId | null; // preferred steed summoned on Mount toggle
  activeMountId?: MountId | null; // currently riding mount (boosts move speed, blocks attacks)
  spellCooldowns: Record<string, number>; // spellId -> timestamp ms when ready
  targetId: string | null;
  partyId: string | null;
  guildId?: string | null;
  guildName?: string | null;
  guildTag?: string | null;
  guildColor?: string | null;
  guildLevel?: number;
  guildHallUpgrades?: GuildHallUpgradeId[];
  friends?: string[];
  blockedNames?: string[]; // Ignored player names (suppresses chat, whispers, invites, mail)
  unreadPlayerMailCount?: number; // Unclaimed offline player mail badge count
  bestiaryKills?: Record<string, number>; // Monster Bestiary kill counts (templateId -> total kills)
  cosmetics?: CharacterCosmetics; // Hair style/color, cloak dye tint, and earned Title
  lootSettings?: LootSettings; // Auto-gold pickup & ground loot rarity filter
  duelWins?: number; // Friendly 1v1 Valenhold sparring wins
  duelLosses?: number; // Friendly 1v1 Valenhold sparring losses
  activeDuelOpponentId?: string | null; // Active sparring opponent ID while dueling in Valenhold
  buffs: ActiveBuff[];
  isAttacking: boolean;
  lastAttackAt: number;
  attackAnimUntil: number;
  attackDirX: number;
  attackDirY: number;
  blockUntil: number;
  invulnUntil: number;
  activeSkill?: ActiveSkillKind | null;
  skillNodeId?: string | null;
  skillTargetX?: number;
  skillTargetY?: number;
  /** Timestamp when the current timed skilling spectacle began */
  skillAnimStartedAt?: number;
  /** Timestamp until which a timed skilling animation (cook/smith/forage/brew/siphon/imbue) plays */
  skillAnimUntil?: number;
  /** Specific visual choreography variant for the active skilling action */
  skillAnimVariant?: SkillAnimVariant | null;
  /** Human-readable status text for the slim bottom crafting pill (e.g. "Forging Bronze Bar") */
  skillActivityLabel?: string | null;
  /** Item template icon shown on the slim bottom crafting pill */
  skillActivityIcon?: string | null;
  /** 1-based item index currently being crafted in an AFK station batch queue */
  skillBatchIndex?: number | null;
  /** Total items queued in the active AFK station batch */
  skillBatchTotal?: number | null;
  /** Active skilling tool template visually drawn from bag (or equipped) while gathering — leaves combat weapon equipped! */
  skillToolTemplateId?: string | null;
  /** Timestamp until which the hero visibly pulls their gathering tool out of their bag before the first swing/cast */
  skillToolDrawUntil?: number;
  /** Per-player Combat Feel mode & tuning preferences (Classic vs. Weighty Slice 1) */
  combatFeel?: CombatFeelTuning;
  /** Currently active choreographed combat action (drives synced movement lock & multi-frame animations) */
  combatAction?: ActiveCombatAction | null;
  /** One-way Starfall Isle Tutorial Island progress for newly created heroes */
  tutorial?: PlayerTutorialState;
  /** Server-derived moderator flag (never trusted from client input; drives in-game Mod badge & moderator settings) */
  isModerator?: boolean;
  /** Personal Moderator Fast XP toggle (5x Character XP / 3x Skill XP for rapid live testing) */
  fastXpEnabled?: boolean;
}

export type SkillAnimVariant =
  | 'chop'
  | 'mine'
  | 'cook'
  | 'smith'
  | 'fletch'
  | 'craft'
  | 'forage'
  | 'brew'
  | 'siphon'
  | 'imbue';

export type CombatFeelMode = 'classic' | 'weighty';

export interface CombatFeelTuning {
  mode: CombatFeelMode;
  knightMoveMult: number;
  knightStepIn: boolean;
  bowmanMoveMult: number;
  mageMoveMult: number;
  dodgeCancelsAction: boolean;
}

export type CombatActionKind =
  | 'punch_jab'
  | 'punch_cross'
  | 'punch_uppercut'
  | 'swipe_l'
  | 'swipe_r'
  | 'poke'
  | 'paladin_cut'
  | 'paladin_shield_bash'
  | 'paladin_sun_chop'
  | 'zerk_wide_rip'
  | 'zerk_heavy_chop'
  | 'lance_flurry'
  | 'crushing_breaker'
  | 'bash'
  | 'bash_spin'
  | 'bonk'
  | 'cleave'
  | 'circle'
  | 'focus'
  | 'aegis_strike'
  | 'mend_kneel'
  | 'taunt_bash'
  | 'war_cry'
  | 'holy_smite'
  | 'divine_sanctuary'
  | 'paladin_purify'
  | 'berserker_frenzy'
  | 'berserker_whirl'
  | 'crimson_rend'
  | 'bow_draw'
  | 'bow_pierce'
  | 'bow_volley'
  | 'mage_cast_l'
  | 'mage_cast_r'
  | 'mage_burst'
  | 'mage_channel'
  | 'taunt'
  | 'block';

export interface ActiveCombatAction {
  kind: CombatActionKind;
  startedAt: number;
  endsAt: number;
  windupMs: number;
  moveSpeedMult: number;
  comboStep?: number;
  spellId?: string;
  mutatorId?: string;
  dirX: number;
  dirY: number;
  dodgeCancelable?: boolean;
}

export type TutorialDirection = 'up' | 'down' | 'left' | 'right';

export type TutorialStepId =
  | 'move'
  | 'attack'
  | 'ability_move'
  | 'ability_combat'
  | 'menu_abilities'
  | 'menu_stats'
  | 'gather'
  | 'menu_skills'
  | 'menu_gear_bag'
  | 'menu_adventure'
  | 'menu_town_codex'
  | 'menu_social'
  | 'menu_system'
  | 'depart'
  | 'town_pet_sanctuary'
  | 'town_bank'
  | 'town_forge'
  | 'town_library';

export type TutorialTownNpcId = 'npc_pet_keeper' | 'npc_banker' | 'npc_blacksmith' | 'npc_librarian';

export type TutorialMenuId =
  | 'character'
  | 'inventory'
  | 'talents'
  | 'spells'
  | 'skills'
  | 'slayer'
  | 'world_map'
  | 'quests'
  | 'party'
  | 'guild'
  | 'friends'
  | 'chat'
  | 'settings';

export type TutorialDockEntryId = TutorialMenuId | 'heroes';

export interface PlayerTutorialState {
  completed: boolean;
  skipped?: boolean;
  step: TutorialStepId;
  movedTiles?: number;
  movedDirs?: TutorialDirection[];
  movedDirDist?: Partial<Record<TutorialDirection, number>>;
  attacksLanded?: number;
  moveAbilityUsed?: boolean;
  combatAbilityHits?: number;
  /** @deprecated Legacy flag preserved for backward-compatible save loading */
  abilityUsed?: boolean;
  skillPracticed?: boolean;
  visitedMenus?: TutorialMenuId[];
  skillGuideOpened?: boolean;
  /** Valenhold Haven Town Tour NPCs already visited after sailing from Starfall Isle */
  visitedTownNpcs?: TutorialTownNpcId[];
}

export type HairStyleId = 'classic' | 'spiky' | 'long' | 'hooded';

export interface CharacterCosmetics {
  hairStyle?: HairStyleId;
  hairColor?: string;
  cloakTint?: string | null;
  titleId?: string | null;
}

export interface LootSettings {
  autoGoldPickup?: boolean;
  minLootRarity?: Rarity;
}

export interface PublicPlayer {
  id: string;
  name: string;
  classId: ClassId;
  jobTier?: JobTier;
  subClass?: SubClassId | null;
  thirdJob?: ThirdJobId | null;
  x: number;
  y: number;
  dir: Direction;
  aimX: number;
  aimY: number;
  level: number;
  hp: number;
  maxHp: number;
  shieldHp: number;
  partyId: string | null;
  guildId?: string | null;
  guildTag?: string | null;
  guildColor?: string | null;
  weaponUpgrade: number;
  equipped?: EquippedAppearance;
  cosmetics?: CharacterCosmetics;
  titleLabel?: string | null;
  activeDuelOpponentId?: string | null;
  activePetId?: PetId | null;
  activeMountId?: MountId | null;
  isAttacking: boolean;
  attackAnimUntil: number;
  attackDirX: number;
  attackDirY: number;
  blockUntil: number;
  invulnUntil: number;
  activeSkill?: ActiveSkillKind | null;
  skillNodeId?: string | null;
  skillTargetX?: number;
  skillTargetY?: number;
  skillAnimStartedAt?: number;
  skillAnimUntil?: number;
  skillAnimVariant?: SkillAnimVariant | null;
  skillActivityIcon?: string | null;
  skillToolTemplateId?: string | null;
  skillToolDrawUntil?: number;
  combatFeelMode?: CombatFeelMode;
  combatAction?: ActiveCombatAction | null;
  isModerator?: boolean;
}

export type TelegraphShape = 'circle' | 'ring' | 'cone' | 'cross';

export interface TelegraphZone {
  x: number;
  y: number;
  radius: number;
  innerRadius?: number; // for 'ring' donut safe-center AoE
  angle?: number; // radians direction for 'cone' / 'cross'
  coneHalfAngle?: number; // half-angle in radians for 'cone'
  lineHalfWidth?: number; // half-width in tiles for 'cross' beams
  shape?: TelegraphShape; // defaults to 'circle'
  color?: string;
  triggersAt: number;
  startedAt: number;
  label: string;
  interruptible?: boolean;
}

export interface MonsterState {
  id: string;
  templateId: string;
  name: string;
  x: number;
  y: number;
  dir: Direction;
  hp: number;
  maxHp: number;
  level: number;
  isBoss: boolean;
  isWorldBoss?: boolean;
  isElite?: boolean;
  isSuperior?: boolean;
  affixes?: EliteAffixId[];
  eliteShieldHp?: number;
  isTreasureGoblin?: boolean;
  isTrainingDummy: boolean;
  sprite: string;
  targetPlayerId: string | null;
  targetPlayerName?: string | null;
  telegraph?: TelegraphZone | null;
  attackAnimUntil?: number;
  attackDirX?: number;
  attackDirY?: number;
  attackStyle?: MonsterAttackKind;
  chargeState?: 'windup' | 'charging' | null;
  chargeStartX?: number;
  chargeStartY?: number;
  chargeEndX?: number;
  chargeEndY?: number;
  chargeStartedAt?: number;
  chargeWindupUntil?: number;
  meleeWindupStartedAt?: number;
  meleeWindupUntil?: number;
  meleeTargetX?: number;
  meleeTargetY?: number;
  recoverUntil?: number;
  combatStance?: 'idle' | 'approach' | 'ready' | 'recover' | null;
  hitAnimUntil?: number;
  hitDirX?: number;
  hitDirY?: number;
  hitHeavy?: boolean;
  hitStutterUntil?: number;
  staggeredUntil?: number;
  stunnedUntil?: number;
  tauntedById?: string | null;
  tauntUntil?: number;
  bossPhase?: 1 | 2 | 3;
  vulnerableUntil?: number;
  chilledUntil?: number;
  burningUntil?: number;
  poisonedUntil?: number;
  bleedingUntil?: number;
  exposedUntil?: number;
  armorShatterUntil?: number;
  magicVulnUntil?: number;
  markedRaidUntil?: number;
}

export interface GroundLoot {
  id: string;
  x: number;
  y: number;
  item?: ItemInstance;
  gold?: number;
  rarity: Rarity;
  label: string;
  expiresAt: number;
  /** Set when a player intentionally drops an item (exempt from auto-pickup & pet vacuum). */
  droppedById?: string;
}

export interface NpcState {
  id: string;
  name: string;
  role:
    | 'blacksmith'
    | 'healer'
    | 'pq_guide'
    | 'merchant'
    | 'skilling_vendor'
    | 'cook'
    | 'woodsman'
    | 'banker'
    | 'miner'
    | 'slayer_master'
    | 'apothecary'
    | 'explorer'
    | 'exchange_clerk'
    | 'job_instructor'
    | 'stylist'
    | 'pet_keeper'
    | 'librarian'
    | 'quest_board';
  x: number;
  y: number;
  sprite: string;
  dialogue: string;
}

export type ResourceNodeKind =
  | 'fishing_spot'
  | 'tree'
  | 'campfire'
  | 'ore_vein'
  | 'anvil'
  | 'fletching_bench'
  | 'crafting_bench'
  | 'wayfaring_course'
  | 'farm_plot'
  | 'ranch_pen'
  | 'herb_patch'
  | 'cauldron'
  | 'rune_essence_rock'
  | 'rune_altar';

export interface ResourceNodeState {
  id: string;
  kind: ResourceNodeKind;
  tierId: string;
  name: string;
  x: number;
  y: number;
  reqLevel: number;
  hp: number;
  maxHp: number;
  depletedUntil: number;
  respawnMs: number;
}

export type SkillingMasteryBand = 'novice' | 'learning' | 'skilled' | 'master';

export interface FishingSessionInfo {
  sessionId: string;
  nodeId: string;
  spotName: string;
  spotReqLevel?: number;
  fishTemplateId: string;
  fishName: string;
  fishRarity: Rarity;
  difficulty: number; // 0.25..0.95
  poleTier: number; // 1..5
  fishingLevel: number;
  biteDelayMs: number;
  toolStyle?: FishingToolStyle;
  toolTemplateId?: string;
  toolName?: string;
  toolMatched?: boolean;
  /** True when the fishing tool was auto-drawn straight from the hero's inventory bag (leaving combat weapon equipped!) */
  fromBag?: boolean;
  /** Authoritative two-stage snag + escape rolls & mastery profile from the Relative Mastery Curve */
  noBiteChance?: number;
  willMissBite?: boolean;
  snagChancePct?: number;
  escapeChance?: number;
  willEscape?: boolean;
  reelSuccessPct?: number;
  masteryBand?: SkillingMasteryBand;
  masteryLabel?: string;
  catchChancePct?: number;
}

export interface WoodcuttingSessionInfo {
  nodeId: string;
  mode?: 'woodcutting' | 'mining' | 'herblore' | 'runecrafting';
  treeName: string;
  reqLevel?: number;
  logTemplateId: string;
  toolTemplateId?: string;
  toolName?: string;
  /** True when the axe/pickaxe was auto-drawn straight from the hero's inventory bag (leaving combat weapon equipped!) */
  fromBag?: boolean;
  /** Duration in ms of the initial "taking tool from bag" draw animation before the first strike */
  toolDrawMs?: number;
  hp: number;
  maxHp: number;
  axeTier: number;
  woodcuttingLevel: number;
  chopIntervalMs: number;
  lastActionText?: string;
  lastHitOutcome?: 'glance' | 'hit' | 'heavy';
  masteryBand?: SkillingMasteryBand;
  masteryLabel?: string;
  cleanHitPct?: number;
}

export interface SkillHaulEvent {
  skill:
    | 'fishing'
    | 'woodcutting'
    | 'mining'
    | 'cooking'
    | 'smithing'
    | 'fletching'
    | 'crafting'
    | 'wayfaring'
    | 'farming'
    | 'ranching'
    | 'herblore'
    | 'runecrafting';
  mode: 'gather' | 'craft';
  templateId: string;
  itemName: string;
  rarity: Rarity;
  quantity: number;
  burntQuantity?: number;
  xp: number;
  pouchKind?: ResourcePouchKind;
  pouchUsed?: number;
  pouchCap?: number;
  storedInPouch?: number;
  storedInBag?: number;
  bagUsed: number;
  bagMax: number;
}

export type PqMechanismKind =
  | 'obelisk'
  | 'reliquary'
  | 'pylon'
  | 'lantern'
  | 'weight_plate'
  | 'arbiter'
  | 'star_tile'
  | 'chime';

export interface ObeliskState {
  id: string;
  x: number;
  y: number;
  activated: boolean;
  label: string;
  runeIndex?: number; // 0=Sun, 1=Moon, 2=Star for 3-Plate Rune Combination Puzzles
  kind?: PqMechanismKind;
  badge?: string;
  stateTag?: 'idle' | 'occupied' | 'locked_weight' | 'correct' | 'wrong' | 'lit' | 'shattered';
  row?: number;
  col?: number;
}

export interface PqBonusChestState {
  id: string;
  x: number;
  y: number;
  opened: boolean;
  label: string;
}

export interface PortalRect {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export interface PortalState {
  id: string;
  x: number;
  y: number;
  label: string;
  targetZoneId: string;
  targetX: number;
  targetY: number;
  rect?: PortalRect;
  edge?: 'north' | 'south' | 'east' | 'west';
  style?: 'path' | 'orb' | 'door' | 'boat' | 'lair';
  locked?: boolean;
  minLevel?: number;
  requiredQuestUnlock?: QuestUnlockId;
  lockedHint?: string;
}

export interface PartyMemberSummary {
  id: string;
  name: string;
  classId: ClassId;
  jobTier?: JobTier;
  subClass?: SubClassId | null;
  thirdJob?: ThirdJobId | null;
  level: number;
  hp: number;
  maxHp: number;
  zoneId: string;
}

export type PartyReadyCheckActivity =
  | { kind: 'general'; label: string }
  | { kind: 'pq'; pqId: string; label: string }
  | { kind: 'rift'; tier: number; label: string }
  | { kind: 'trial'; label: string };

export interface PartyReadyCheckState {
  id: string;
  initiatedById: string;
  initiatedByName: string;
  activity: PartyReadyCheckActivity;
  startedAt: number;
  expiresAt: number;
  /** memberId -> 'pending' | 'ready' | 'declined' */
  responses: Record<string, 'pending' | 'ready' | 'declined'>;
}

export type LfgActivityId = 'pq' | 'rift' | 'trial' | 'world_boss' | 'open_world';

export interface PartyLfgListing {
  activity: LfgActivityId;
  minLevel: number;
  note: string;
  postedAt: number;
}

export interface PartyState {
  id: string;
  name: string;
  leaderId: string;
  members: PartyMemberSummary[];
  readyCheck?: PartyReadyCheckState | null;
  lfg?: PartyLfgListing | null;
}

export interface PendingPartyInvite {
  partyId: string;
  partyName: string;
  inviterId: string;
  inviterName: string;
  memberCount: number;
  sentAt: number;
}

export type GuildRank = 'leader' | 'officer' | 'member';
export type GuildEmblem = 'shield' | 'sword' | 'flame' | 'crown' | 'star' | 'leaf';

export interface GuildMember {
  id: string;
  name: string;
  classId: ClassId;
  subClass?: SubClassId | null;
  thirdJob?: ThirdJobId | null;
  level: number;
  rank: GuildRank;
  contributionXp: number;
  online: boolean;
  zoneId?: string;
  joinedAt: number;
}

export interface GuildMilestones {
  monstersSlain: number;
  resourcesGathered: number;
  questsCompleted: number;
  claimedIds: string[];
}

export interface GuildWeeklyBounty {
  id: string;
  metric: 'monstersSlain' | 'resourcesGathered' | 'questsCompleted';
  title: string;
  target: number;
  progress: number;
  rewardGuildXp: number;
  rewardTreasuryGold: number;
  claimed: boolean;
}

export interface GuildWeeklyBountiesState {
  weekKey: string;
  bounties: GuildWeeklyBounty[];
}

export type GuildHallUpgradeId = 'alchemy_cauldron' | 'runic_altar' | 'master_forge' | 'war_banner';

export interface GuildState {
  id: string;
  name: string;
  tag: string;
  emblem: GuildEmblem;
  color: string;
  motd: string;
  level: number;
  xp: number;
  xpToNext: number;
  leaderId: string;
  members: GuildMember[];
  milestones?: GuildMilestones;
  bank?: ItemInstance[];
  treasuryGold?: number;
  hallUpgrades?: GuildHallUpgradeId[];
  weeklyBounties?: GuildWeeklyBountiesState;
  lastBrazierAt?: number;
  bannerBuffReadyAt?: number;
  lastRallyAt?: number;
  createdAt: number;
}

export interface GuildSummary {
  id: string;
  name: string;
  tag: string;
  emblem: GuildEmblem;
  color: string;
  level: number;
  memberCount: number;
  maxMembers: number;
  leaderName: string;
}

export interface PendingGuildInvite {
  guildId: string;
  guildName: string;
  guildTag: string;
  guildColor: string;
  inviterId: string;
  inviterName: string;
  sentAt: number;
}

export interface PqInstanceInfo {
  instanceId: string;
  pqId: string;
  name: string;
  stageIndex: number;
  totalStages: number;
  stageTitle: string;
  objectiveText: string;
  progress: number;
  goal: number;
  timeLeftMs: number;
  completed: boolean;
  failed: boolean;
  bonusRoomActive?: boolean;
  bonusTimeLeftMs?: number;
  runeHint?: string;
  /** True for connected multi-zone PQs where each cleared chamber opens a one-way Ascension Portal */
  isMultiZone?: boolean;
  /** True once the current room's objective is cleared and its forward Ascension Portal is open */
  stageCleared?: boolean;
  /** True when this instance is an 8-Player Multi-Party Guild Raid */
  isRaid?: boolean;
  /** Current participant count & raid capacity (e.g. 6 / 8) */
  participantCount?: number;
  maxPlayers?: number;
  /** Active Raid Boss telemetry for live phase & Crucible Ward shield HUD */
  bossName?: string;
  bossPhase?: 1 | 2 | 3;
  bossMaxPhases?: number;
  bossShieldHp?: number;
  /** Whether the viewing player is still eligible for this ISO UTC week's guaranteed Raid Core */
  weeklyCoreAvailable?: boolean;
  weeklyWeekKey?: string;
}

export interface RaidLobbyMember {
  playerId: string;
  name: string;
  level: number;
  classId: ClassId;
  subClass?: SubClassId | null;
  thirdJob?: ThirdJobId | null;
  guildTag?: string;
  partyId?: string;
  ready: boolean;
  weeklyCoreClaimed: boolean;
}

export interface RaidLobbyState {
  id: string;
  pqId: string;
  raidName: string;
  leaderId: string;
  leaderName: string;
  guildOnly: boolean;
  guildId?: string;
  guildTag?: string;
  note?: string;
  minLevel: number;
  maxPlayers: number;
  members: RaidLobbyMember[];
  createdAt: number;
}

export type TileType =
  | 'grass'
  | 'path'
  | 'stone'
  | 'water'
  | 'wall'
  | 'cliff'
  | 'tree'
  | 'floor_crypt'
  | 'floor_sanctum'
  | 'lava_crack'
  | 'bridge'
  | 'fountain'
  | 'sand'
  | 'snow'
  | 'ice';

export interface ZoneMapData {
  id: string;
  name: string;
  subtitle: string;
  width: number;
  height: number;
  isSafeZone: boolean;
  isInterior?: boolean;
  isInstance?: boolean;
  /** Renders an atmospheric midnight darkness vignette pierced by party torches & lit Brazier Lanterns */
  isDarkChamber?: boolean;
  isProceduralRift?: boolean;
  riftTier?: number;
  spawnX: number;
  spawnY: number;
  tiles: TileType[][];
  portals: PortalState[];
  npcs: NpcState[];
  obelisks?: ObeliskState[];
  shrines?: ShrineState[];
  resourceNodes?: ResourceNodeState[];
}

export interface CombatEffectEvent {
  id: string;
  kind:
    | 'damage'
    | 'crit'
    | 'heal'
    | 'miss'
    | 'projectile'
    | 'slash'
    | 'block'
    | 'dodge'
    | 'blink'
    | 'aoe'
    | 'levelup'
    | 'skillup'
    | 'loot'
    | 'gold_pickup'
    | 'upgrade'
    | 'warning'
    | 'chop'
    | 'splash'
    | 'cook';
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  value?: number;
  text?: string;
  color: string;
  radius?: number;
  angle?: number;
  targetPlayerId?: string;
  sourcePlayerId?: string;
  sourceLabel?: string;
  actionKind?: CombatActionKind;
  comboStep?: number;
  spellId?: string;
  mutatorId?: string;
  hitShape?: SpellHitShape;
  coneAngleDeg?: number;
  lineLength?: number;
  lineWidth?: number;
  crossArmWidth?: number;
  timestamp: number;
}

export interface ChatMessage {
  id: string;
  channel: 'global' | 'party' | 'guild' | 'whisper' | 'system' | 'combat';
  sender: string;
  /** Canonical untagged hero name (used by Block / Report actions when sender includes a [GUILD] prefix). */
  senderName?: string;
  senderId?: string;
  senderIsModerator?: boolean;
  targetName?: string;
  targetId?: string;
  text: string;
  timestamp: number;
}

export interface FriendStatusEntry {
  name: string;
  online: boolean;
  playerId?: string;
  level?: number;
  classId?: ClassId;
  subClass?: SubClassId | null;
  zoneId?: string;
  zoneName?: string;
  /** Integer tile coordinates when online so friends can be pinpointed on the live Zone Map */
  x?: number;
  y?: number;
  guildTag?: string | null;
  guildColor?: string | null;
}

export interface PlayerInspectSnapshot {
  id: string;
  name: string;
  isModerator?: boolean;
  classId: ClassId;
  jobTier?: JobTier;
  subClass?: SubClassId | null;
  thirdJob?: ThirdJobId | null;
  level: number;
  zoneId: string;
  zoneName: string;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  attack: number;
  magic: number;
  defense: number;
  critChance: number;
  questPoints: number;
  slayerLevel: number;
  highestRiftTier: number;
  guildName?: string | null;
  guildTag?: string | null;
  guildColor?: string | null;
  activePetId?: PetId | null;
  activeMountId?: MountId | null;
  weaponUpgrade: number;
  equipment: EquipmentMap;
  equipped?: EquippedAppearance;
  cosmetics?: CharacterCosmetics;
  titleLabel?: string | null;
  duelWins?: number;
  duelLosses?: number;
}

export interface PendingTradeInvite {
  fromPlayerId: string;
  fromName: string;
  fromLevel: number;
  fromClassId: ClassId;
  sentAt: number;
}

export interface TradeSideState {
  playerId: string;
  name: string;
  level: number;
  classId: ClassId;
  gold: number;
  items: ItemInstance[];
  locked: boolean;
  confirmed: boolean;
}

export interface TradeSessionState {
  id: string;
  revision: number;
  self: TradeSideState;
  partner: TradeSideState;
}

export interface UpgradeResult {
  success: boolean;
  itemId: string;
  itemName: string;
  oldLevel: number;
  newLevel: number;
  downgraded: boolean;
  protected: boolean;
  message: string;
}

export interface ScrollResult {
  success: boolean;
  destroyed: boolean;
  protected: boolean;
  itemId: string;
  itemName: string;
  scrollName: string;
  slotsRemaining: number;
  message: string;
}

export interface WorldBossStatus {
  state: 'upcoming' | 'active' | 'cooldown';
  bossTemplateId: string;
  bossName: string;
  bossTitle: string;
  zoneId: string;
  zoneName: string;
  level: number;
  accentColor: string;
  hp: number;
  maxHp: number;
  startsAt: number;
  expiresAt: number;
  nextSpawnAt: number;
  contributorCount: number;
  myDamage: number;
  topContributors: Array<{ name: string; damage: number }>;
}

export type MarketCategory = 'equipment' | 'consumable' | 'material' | 'scroll' | 'tool';

export interface MarketListing {
  id: string;
  sellerId: string;
  sellerName: string;
  item: ItemInstance;
  priceGold: number;
  listedAt: number;
  expiresAt?: number;
  category: MarketCategory;
}

export interface MarketBuyOrder {
  id: string;
  buyerId: string;
  buyerName: string;
  templateId: string;
  itemName: string;
  rarity: Rarity;
  category: MarketCategory;
  quantity: number;
  filledQuantity: number;
  maxUnitPrice: number;
  escrowedGold: number;
  createdAt: number;
  expiresAt: number;
}

export interface MarketItemPriceStat {
  templateId: string;
  medianUnitPrice: number;
  avgUnitPrice: number;
  volume: number;
  lastSoldAt: number;
}

export interface MarketMailboxEntry {
  id: string;
  recipientId: string;
  kind: 'sale_gold' | 'returned_item' | 'buy_order_item' | 'buy_order_refund';
  gold?: number;
  item?: ItemInstance;
  summary: string;
  createdAt: number;
}

export interface MarketSaleRecord {
  id: string;
  itemName: string;
  templateId: string;
  rarity: Rarity;
  quantity: number;
  priceGold: number;
  buyerName: string;
  sellerName: string;
  soldAt: number;
}

export interface PlayerMailEntry {
  id: string;
  senderId: string;
  senderName: string;
  recipientName: string;
  subject: string;
  body: string;
  gold?: number;
  item?: ItemInstance;
  sentAt: number;
  claimed?: boolean;
}

export interface DuelRules {
  noPotions?: boolean;
  equalized?: boolean;
  wagerGold?: number;
}

export interface MarketPersistState {
  listings: MarketListing[];
  mailbox: MarketMailboxEntry[];
  recentSales: MarketSaleRecord[];
  buyOrders?: MarketBuyOrder[];
  playerMail?: PlayerMailEntry[];
}

export interface MarketSnapshot {
  listings: MarketListing[];
  myListings: MarketListing[];
  mailbox: MarketMailboxEntry[];
  recentSales: MarketSaleRecord[];
  buyOrders?: MarketBuyOrder[];
  myBuyOrders?: MarketBuyOrder[];
  priceStats?: Record<string, MarketItemPriceStat>;
}

export type HiscoreCategory =
  | 'overall'
  | 'combat'
  | 'combat_skill'
  | 'rift'
  | 'trials'
  | 'trials_solo'
  | 'duels'
  | 'collection'
  | 'quests'
  | 'guilds'
  | Exclude<keyof PlayerSkills, 'combat'>;

export interface HiscoreEntry {
  rank: number;
  id: string;
  name: string;
  classId?: ClassId;
  jobTier?: JobTier;
  subClass?: SubClassId | null;
  thirdJob?: ThirdJobId | null;
  guildTag?: string | null;
  guildColor?: string | null;
  primaryValue: number;
  secondaryValue: number;
  detailText: string;
  online: boolean;
}

export interface HiscoresSnapshot {
  category: HiscoreCategory;
  updatedAt: number;
  totalTracked: number;
  entries: HiscoreEntry[];
  selfEntry: HiscoreEntry | null;
}

export type QuestPropVisualKind =
  | 'flour_sacks'
  | 'loose_board'
  | 'archive_shelf'
  | 'ledger_book'
  | 'hollow_stump'
  | 'casting_mold'
  | 'pier_bell'
  | 'herbal_mortar'
  | 'ward_brazier'
  | 'reliquary';

export interface QuestPropSnapshot {
  id: string;
  x: number;
  y: number;
  name: string;
  visualKind: QuestPropVisualKind;
  /** Subtle ambient sparkle hint ONLY when the player has an active OSRS quest stage matching this prop */
  activeForQuest?: boolean;
  /** Persistent visual state driven by player questFlags (e.g. lit ward brazier, repaired bell) */
  stateTag?: 'lit' | 'repaired' | 'opened';
}

export interface ZoneSnapshot {
  zoneId: string;
  zoneName: string;
  zoneSubtitle: string;
  isSafeZone: boolean;
  serverTime: number;
  players: PublicPlayer[];
  monsters: MonsterState[];
  projectiles: ProjectileState[];
  loot: GroundLoot[];
  npcs: NpcState[];
  portals: PortalState[];
  obelisks: ObeliskState[];
  shrines?: ShrineState[];
  questProps?: QuestPropSnapshot[];
  pqBonusChests?: PqBonusChestState[];
  groundAuras?: GroundAuraState[];
  resourceNodes: ResourceNodeState[];
  pq: PqInstanceInfo | null;
  rift?: RiftInstanceInfo | null;
  trial?: TrialArenaInfo | null;
  worldBoss?: WorldBossStatus | null;
  miniEvent?: MiniWorldEventStatus | null;
}

export type AuthProvider = 'email' | 'google' | 'apple';

export interface AccountProfile {
  id: string;
  email: string;
  displayName: string;
  providers: AuthProvider[];
  maxCharacterSlots: number;
  isModerator?: boolean;
  createdAt: number;
  lastLoginAt: number;
}

export interface CharacterSlotStats {
  maxHp: number;
  maxMp: number;
  attackPower: number;
  magicPower: number;
  defense: number;
  critChance: number;
  powerLevel: number;
  totalSkillLevel: number;
  xp: number;
  xpToNext: number;
  coreStats: CoreStatAllocation;
  questsCompleted: number;
  bestTrialWave: number;
}

export interface CharacterSlotSummary {
  id: string;
  slotIndex: number;
  name: string;
  classId: ClassId;
  jobTier?: JobTier;
  subClass?: SubClassId | null;
  thirdJob?: ThirdJobId | null;
  level: number;
  zoneId: string;
  zoneName: string;
  gold: number;
  weaponUpgrade: number;
  equipped?: EquippedAppearance;
  equippedNames?: {
    weapon?: string;
    offhand?: string;
    armor?: string;
    helm?: string;
    cape?: string;
  };
  cosmetics?: CharacterCosmetics;
  stats?: CharacterSlotStats;
  activePetId?: PetId | null;
  guildTag?: string | null;
  guildName?: string | null;
  guildColor?: string | null;
  titleText?: string | null;
  updatedAt: number;
}

export interface AuthResponse {
  token: string;
  account: AccountProfile;
  characters: CharacterSlotSummary[];
}

export interface ServerPublicConfig {
  serverName: string;
  googleClientId: string | null;
  appleClientId?: string | null;
  appleSignInEnabled?: boolean;
  legalUrls?: {
    privacy: string;
    terms: string;
    support: string;
  };
  maxCharacterSlots: number;
  onlinePlayers: number;
  storageBackend: 'postgres' | 'file' | 'memory';
  xpMultiplier?: number;
  skillXpMultiplier?: number;
  maxLiveEra?: number;
  maxLiveLevel?: number;
}

export interface DialogueReplyOption {
  id: string;
  label: string;
  /** Line your hero actually speaks aloud when picking this reply */
  playerLine: string;
  /** NPC's immediate reaction to what you said */
  npcReaction: string;
  /** Optional follow-up beat from the NPC after reacting */
  npcFollowUp?: string;
  /** Optional semantic topic key remembered during this conversation session so later quest handoffs react naturally */
  topic?: string;
  /** Optional NpcDialogueChoice.id to seamlessly chain into (skips menu jump when player already has a quest for a new NPC) */
  followUpChoiceId?: string;
  /** Optional visual highlight for quest-linked replies inside a first-meeting intro or quest pitch */
  tone?: 'quest' | 'turnin' | 'decline';
  /** Optional concise tag shown next to a quest-linked reply (e.g. "Main Story", "Quest", "Accept") */
  badge?: string;
  /** If true, picking this reply politely declines a pending accept_quest choice and returns to the NPC menu */
  declinesChoice?: boolean;
  /** If true, picking this reply asks an informational question without committing accept_quest yet */
  askOnly?: boolean;
}

export interface DialogueBeat {
  speaker: 'npc' | 'player';
  mood?: 'greet' | 'warm' | 'warn' | 'curious' | 'proud';
  text: string;
  /** Optional interactive player reply choices offered after this NPC beat */
  replies?: DialogueReplyOption[];
}

export interface NpcDialogueChoice {
  id: string;
  label: string;
  action: 'accept_quest' | 'advance_quest' | 'open_service' | 'chat' | 'tutorial_complete' | 'tutorial_skip' | 'close';
  questId?: string;
  tone?: 'primary' | 'quest' | 'turnin' | 'secondary';
  disabled?: boolean;
  hint?: string;
  /** Optional badge shown in the top bar while this choice's conversation plays */
  badge?: string;
  /** Optional multi-beat back-and-forth story conversation played before committing the choice */
  conversation?: DialogueBeat[];
  /** Seamless continuation beats used if the player already spoke with this NPC in the current session (never re-introduces!) */
  continuationConversation?: DialogueBeat[];
  /** Topic-keyed continuation beats matched against the player's last chosen reply topic in this session */
  topicContinuations?: Record<string, DialogueBeat[]>;
  /** Optional OSRS quest branching choice / riddle answer option ID */
  riddleOptionId?: string;
  /** True for Starfall tutorial quests that keep their streamlined guided acceptance flow */
  isTutorialChoice?: boolean;
}

export interface NpcDialoguePayload {
  npc: NpcState;
  greeting: string;
  /** Shorter follow-up menu prompt used after intro/chat beats finish in this same session so the NPC never repeats a cold greeting */
  afterIntroGreeting?: string;
  questBadge?: string;
  choices: NpcDialogueChoice[];
  /** Automatic opening conversation beats (e.g. first-meeting NPC introduction in Valenhold) */
  introBeats?: DialogueBeat[];
  /** Casual lore/character chat beats triggered when the player chooses Chat */
  chatBeats?: DialogueBeat[];
  /** True when this is the hero's very first personal meeting with this NPC */
  isFirstMeeting?: boolean;
  /** True if finishing/skipping the intro should immediately open the NPC's utility service */
  autoOpenService?: boolean;
}

export interface QuestCompleteEvent {
  questId: string;
  questName: string;
  difficulty: QuestDifficulty;
  questPoints: number;
  totalQuestPoints: number;
  gold?: number;
  xp?: number;
  items?: Array<{ templateId: string; name: string; quantity: number }>;
  skillXp?: Array<{ skill: string; xp: number }>;
  unlockLabels: string[];
  completionSummary: string;
}

export type ClientMessage =
  | { type: 'auth'; name: string; classId: ClassId }
  | { type: 'auth_token'; token: string; characterId: string }
  | { type: 'move_to'; x: number; y: number }
  | { type: 'step'; dir: Direction }
  | { type: 'move_vec'; dx: -1 | 0 | 1; dy: -1 | 0 | 1 }
  | { type: 'move_stick'; vx: number; vy: number; seq?: number; zoneEpoch?: number }
  | { type: 'target'; monsterId: string | null; hold?: boolean }
  | { type: 'attack_aim'; aimX: number; aimY: number; active: boolean }
  | { type: 'attack_release' }
  | { type: 'cast_spell'; spellId: string; aimX?: number; aimY?: number; distanceRatio?: number }
  | { type: 'use_item'; itemId: string }
  | { type: 'equip_item'; itemId: string }
  | { type: 'unequip_slot'; slot: EquipSlot }
  | { type: 'sell_item'; itemId: string; quantity?: number }
  | { type: 'drop_item'; itemId: string; quantity?: number }
  | { type: 'buy_item'; templateId: string }
  | { type: 'pickup_loot'; lootId?: string }
  | { type: 'upgrade_item'; itemId: string; useSafeCharm: boolean }
  | { type: 'apply_scroll'; itemId: string; scrollTemplateId: string; useSafeCharm?: boolean }
  | { type: 'bank_deposit'; itemId: string; quantity?: number }
  | { type: 'bank_withdraw'; itemId: string; quantity?: number }
  | { type: 'bank_deposit_batch'; itemIds: string[] }
  | { type: 'bank_withdraw_batch'; itemIds: string[] }
  | { type: 'bank_deposit_all' }
  | { type: 'bank_deposit_resources' }
  | { type: 'tool_belt_stow'; itemId: string }
  | { type: 'tool_belt_remove'; slot: ToolBeltSlot }
  | { type: 'pouch_empty_to_bag'; pouch: ResourcePouchKind }
  | { type: 'pouch_deposit_bank'; pouch: ResourcePouchKind }
  | { type: 'pouch_withdraw_item'; pouch: ResourcePouchKind; templateId: string; quantity?: number }
  | { type: 'pouch_sell_item'; pouch: ResourcePouchKind; templateId: string; quantity?: number }
  | { type: 'pouch_drop_item'; pouch: ResourcePouchKind; templateId: string; quantity?: number }
  | { type: 'pouch_pack_from_bag'; pouch: ResourcePouchKind; itemId?: string }
  | { type: 'pouch_deposit_item'; pouch: ResourcePouchKind; templateId: string; quantity?: number }
  | { type: 'market_query' }
  | { type: 'market_list_item'; itemId: string; priceGold: number; quantity?: number }
  | { type: 'market_buy'; listingId: string }
  | { type: 'market_cancel'; listingId: string }
  | { type: 'market_claim'; mailboxId?: string }
  | { type: 'market_place_buy_order'; templateId: string; quantity: number; maxUnitPrice: number }
  | { type: 'market_cancel_buy_order'; orderId: string }
  | { type: 'hiscores_query'; category: HiscoreCategory }
  | { type: 'set_spells'; spellIds: string[] }
  | { type: 'set_basic_attack'; attackId: string }
  | { type: 'set_action_bars'; actionBars: string[][]; activeActionBar?: number }
  | { type: 'set_active_action_bar'; index: number }
  | { type: 'set_movement_slots'; movementSlots: [string, string] }
  | { type: 'set_quick_consumables'; slots: [string, string] }
  | { type: 'allocate_ap'; stat: CoreStatKey; amount?: number }
  | { type: 'auto_allocate_ap' }
  | { type: 'allocate_sp'; nodeId: string; amount?: number }
  | { type: 'advance_first_job' }
  | { type: 'choose_subclass'; subClass: SubClassId }
  | { type: 'respec_subclass'; subClass: SubClassId }
  | { type: 'start_third_job_trial' }
  | { type: 'awaken_third_job' }
  | { type: 'interact_npc'; npcId: string }
  | { type: 'mark_npc_met'; npcId: string }
  | {
      type: 'quest_dialogue_action';
      npcId: string;
      action: 'accept_quest' | 'advance_quest' | 'open_service';
      questId?: string;
      riddleOptionId?: string;
    }
  | { type: 'interact_quest_prop'; propId: string }
  | { type: 'interact_obelisk'; obeliskId: string }
  | { type: 'interact_shrine'; shrineId: string }
  | { type: 'interact_node'; nodeId: string }
  | { type: 'equip_tool_and_interact'; toolItemId: string; nodeId: string }
  | { type: 'fishing_resolve'; sessionId: string; success: boolean; perfect?: boolean; autoRoll?: boolean }
  | { type: 'fishing_cancel' }
  | { type: 'woodcut_sweetspot'; nodeId: string }
  | { type: 'woodcut_cancel' }
  | { type: 'cook_recipe'; recipeId: string; count?: number }
  | { type: 'smith_recipe'; recipeId: string; count?: number }
  | { type: 'fletch_recipe'; recipeId: string; count?: number }
  | { type: 'craft_item_recipe'; recipeId: string; count?: number }
  | { type: 'brew_elixir'; recipeId: string; count?: number }
  | { type: 'craft_rune'; recipeId: string; count?: number }
  | { type: 'claim_diary'; diaryId: string }
  | { type: 'use_portal'; portalId: string }
  | { type: 'party_create'; name?: string }
  | { type: 'party_join'; partyId: string }
  | { type: 'party_invite'; targetName: string }
  | { type: 'party_respond_invite'; partyId: string; accept: boolean }
  | { type: 'party_kick'; memberId: string }
  | { type: 'party_promote'; memberId: string }
  | { type: 'party_leave' }
  | { type: 'party_ready_check_start'; activity?: PartyReadyCheckActivity }
  | { type: 'party_ready_check_respond'; ready: boolean }
  | {
      type: 'party_set_lfg';
      lfg: { activity: LfgActivityId; minLevel?: number; note?: string } | null;
    }
  | { type: 'forge_imbue_rune'; itemId: string; runeTemplateId: string }
  | { type: 'forge_reforge_item'; itemId: string }
  | { type: 'forge_salvage_item'; itemId: string }
  | { type: 'buyback_item'; itemId: string }
  | { type: 'shared_bank_deposit'; itemId: string; quantity?: number }
  | { type: 'shared_bank_withdraw'; itemId: string; quantity?: number }
  | { type: 'revive_in_town' }
  | { type: 'revive_in_pq' }
  | { type: 'guild_create'; name: string; tag: string; emblem?: GuildEmblem; color?: string }
  | { type: 'guild_invite'; targetName: string }
  | { type: 'guild_respond_invite'; guildId: string; accept: boolean }
  | { type: 'guild_leave' }
  | { type: 'guild_kick'; memberId: string }
  | { type: 'guild_set_rank'; memberId: string; rank: 'officer' | 'member' }
  | { type: 'guild_set_motd'; motd: string }
  | { type: 'guild_rally' }
  | { type: 'guild_bank_deposit'; itemId: string; quantity?: number }
  | { type: 'guild_bank_withdraw'; itemId: string; quantity?: number }
  | { type: 'guild_gold_deposit'; amount: number }
  | { type: 'guild_gold_withdraw'; amount: number }
  | { type: 'guild_enter_hall' }
  | { type: 'guild_leave_hall' }
  | { type: 'guild_hall_brazier' }
  | { type: 'guild_hall_upgrade'; upgradeId: GuildHallUpgradeId }
  | { type: 'guild_claim_weekly_bounty'; bountyId: string }
  | { type: 'pq_enter'; pqId: string }
  | { type: 'pq_leave' }
  | { type: 'pq_open_chest'; chestId: string }
  | { type: 'pq_buy_reward'; templateId: string }
  | { type: 'pq_claim_milestone'; pqId: string; milestoneId: string }
  | { type: 'raid_list' }
  | { type: 'raid_create'; pqId: string; guildOnly?: boolean; note?: string }
  | { type: 'raid_join'; lobbyId: string }
  | { type: 'raid_leave' }
  | { type: 'raid_ready'; ready: boolean }
  | { type: 'raid_kick'; memberId: string }
  | { type: 'raid_launch' }
  | { type: 'rift_enter'; tier: number }
  | { type: 'rift_leave' }
  | { type: 'trial_enter' }
  | { type: 'trial_leave' }
  | { type: 'trial_buy_reward'; templateId: string }
  | { type: 'save_loadout'; slot: number; name?: string }
  | { type: 'apply_loadout'; slot: number }
  | { type: 'delete_loadout'; slot: number }
  | { type: 'claim_bounty'; bountyId: string }
  | { type: 'claim_bounty_bonus' }
  | { type: 'board_accept_contract'; boardId: string; contractId: string }
  | { type: 'board_claim_contract'; boardId: string; contractId: string }
  | { type: 'board_abandon_contract'; contractId: string }
  | { type: 'board_claim_daily_chest' }
  | { type: 'toggle_lock_item'; itemId: string }
  | { type: 'lock_valuables' }
  | { type: 'sort_inventory' }
  | { type: 'sell_all_junk' }
  | { type: 'sell_all_bag' }
  | { type: 'pin_quest'; questId: string | null; action?: 'toggle' | 'pin' | 'unpin' | 'focus' | 'clear' }
  | { type: 'set_damage_skin'; skinId: DamageSkinId }
  | { type: 'set_combat_feel'; tuning: Partial<CombatFeelTuning> }
  | { type: 'slayer_assign_task' }
  | { type: 'slayer_skip_task' }
  | { type: 'slayer_block_task' }
  | { type: 'slayer_unblock_monster'; monsterTemplateId: string }
  | { type: 'slayer_buy_unlock'; unlockId: SlayerUnlockId }
  | { type: 'slayer_buy_reward'; templateId: string }
  | { type: 'home_teleport' }
  | { type: 'fast_travel'; targetZoneId: string }
  | { type: 'pet_adopt'; petId: PetId }
  | { type: 'pet_set_active'; petId: PetId | null }
  | { type: 'pet_set_settings'; autoLoot?: boolean; autoFeedThreshold?: number }
  | { type: 'mount_adopt'; mountId: MountId }
  | { type: 'mount_select'; mountId: MountId }
  | { type: 'mount_toggle'; mountId?: MountId | null }
  | { type: 'emote'; emoteId: EmoteId }
  | { type: 'friend_add'; targetName: string }
  | { type: 'friend_remove'; targetName: string }
  | { type: 'whisper'; targetName: string; text: string }
  | { type: 'inspect_player'; targetId?: string; targetName?: string }
  | { type: 'trade_request'; targetPlayerId?: string; targetName?: string }
  | { type: 'trade_respond'; fromPlayerId: string; accept: boolean }
  | { type: 'trade_set_gold'; gold: number }
  | { type: 'trade_toggle_item'; itemId: string }
  | { type: 'trade_lock' }
  | { type: 'trade_confirm' }
  | { type: 'trade_cancel' }
  | { type: 'bank_sort' }
  | { type: 'bank_quick_stack' }
  | {
      type: 'set_cosmetics';
      hairStyle?: HairStyleId;
      hairColor?: string;
      cloakTint?: string | null;
      titleId?: string | null;
    }
  | { type: 'set_loot_settings'; autoGoldPickup?: boolean; minLootRarity?: Rarity }
  | { type: 'duel_request'; targetPlayerId?: string; targetName?: string; rules?: DuelRules }
  | { type: 'duel_respond'; requesterId: string; accept: boolean }
  | { type: 'duel_forfeit' }
  | { type: 'mail_query' }
  | { type: 'mail_send'; recipientName: string; subject: string; body: string; gold?: number; itemId?: string }
  | { type: 'mail_claim'; mailId: string }
  | { type: 'mail_delete'; mailId: string }
  | { type: 'player_block'; targetName: string }
  | { type: 'player_unblock'; targetName: string }
  | {
      type: 'player_report';
      targetName: string;
      reason: PlayerReportReason;
      details?: string;
      chatSnippet?: string;
    }
  | { type: 'guild_activate_banner' }
  | { type: 'tutorial_skip' }
  | { type: 'tutorial_complete' }
  | { type: 'tutorial_ack_skills' }
  | { type: 'tutorial_visit_menu'; menuId: TutorialMenuId }
  | { type: 'tutorial_ack_step'; step: TutorialStepId }
  | { type: 'tutorial_skill_guide_opened' }
  | { type: 'tutorial_pouch_tab_opened' }
  | { type: 'tutorial_tool_belt_opened' }
  | { type: 'tutorial_quest_journal_opened' }
  | { type: 'chat'; channel: 'global' | 'party' | 'guild'; text: string }
  | { type: 'farm_plant'; plotId: string; seedTemplateId: string }
  | { type: 'farm_water'; plotId: string }
  | { type: 'farm_harvest'; plotId: string }
  | { type: 'ranch_adopt'; penId: string; animalId: string }
  | { type: 'ranch_feed'; penId: string; feedTemplateId?: string }
  | { type: 'ranch_collect'; penId: string }
  | { type: 'set_mod_fast_xp'; enabled: boolean }
  | { type: 'ping'; clientTime: number };

export type ServerMessage =
  | {
      type: 'welcome';
      player: PlayerState;
      map: ZoneMapData;
      zoneEpoch?: number;
      parties: PartyState[];
      guild?: GuildState | null;
      guildDirectory?: GuildSummary[];
      pendingPartyInvites?: PendingPartyInvite[];
      pendingGuildInvites?: PendingGuildInvite[];
      friends?: FriendStatusEntry[];
      pendingTradeInvites?: PendingTradeInvite[];
      activeTrade?: TradeSessionState | null;
      maxLiveEra?: number;
      maxLiveLevel?: number;
    }
  | {
      type: 'zone_change';
      map: ZoneMapData;
      player: PlayerState;
      zoneEpoch?: number;
    }
  | {
      type: 'state';
      self: PlayerState;
      selfDelta?: boolean;
      snapshotDelta?: boolean;
      ackMoveSeq?: number;
      /** Milliseconds the server has integrated since applying ackMoveSeq (enables exact RTT-independent replay) */
      ackMoveElapsedMs?: number;
      snapshot: ZoneSnapshot;
      parties?: PartyState[];
      guild?: GuildState | null;
      guildDirectory?: GuildSummary[];
      pendingPartyInvites?: PendingPartyInvite[];
      pendingGuildInvites?: PendingGuildInvite[];
      friends?: FriendStatusEntry[];
      pendingTradeInvites?: PendingTradeInvite[];
      activeTrade?: TradeSessionState | null;
    }
  | {
      type: 'player_inspect';
      snapshot: PlayerInspectSnapshot;
    }
  | {
      type: 'market_state';
      market: MarketSnapshot;
    }
  | {
      type: 'mail_inbox';
      inbox: PlayerMailEntry[];
    }
  | {
      type: 'hiscores_data';
      snapshot: HiscoresSnapshot;
    }
  | {
      type: 'effects';
      events: CombatEffectEvent[];
    }
  | {
      type: 'chat';
      message: ChatMessage;
    }
  | {
      type: 'player_emote';
      playerId: string;
      playerName: string;
      emoteId: EmoteId;
      timestamp: number;
    }
  | {
      type: 'upgrade_result';
      result: UpgradeResult;
    }
  | {
      type: 'scroll_result';
      result: ScrollResult;
    }
  | {
      type: 'npc_open';
      npc: NpcState;
      firstMeetingDialogue?: NpcDialoguePayload;
    }
  | {
      type: 'npc_dialogue';
      payload: NpcDialoguePayload;
    }
  | {
      type: 'quest_complete';
      event: QuestCompleteEvent;
    }
  | {
      type: 'fishing_start';
      session: FishingSessionInfo;
    }
  | {
      type: 'fishing_end';
      reason: 'caught' | 'escaped' | 'missed' | 'moved' | 'canceled';
      fishName?: string;
      xp?: number;
      bagFull?: boolean;
      bagUsed?: number;
      bagMax?: number;
      spotMoved?: boolean;
    }
  | {
      type: 'woodcut_state';
      session: WoodcuttingSessionInfo | null;
    }
  | {
      type: 'skill_haul';
      haul: SkillHaulEvent;
    }
  | {
      type: 'cooking_open';
      campfireName: string;
      stationTier?: 1 | 2 | 3 | 4;
    }
  | {
      type: 'smithing_open';
      anvilName: string;
      stationRole?: 'smelter' | 'anvil' | 'foundry';
      stationTier?: 1 | 2 | 3;
      stationNodeId?: string;
    }
  | {
      type: 'herblore_open';
      cauldronName: string;
    }
  | {
      type: 'runecrafting_open';
      altarName: string;
    }
  | {
      type: 'fletching_open';
      benchName: string;
    }
  | {
      type: 'crafting_open';
      benchName: string;
    }
  | {
      type: 'farming_open';
      plotId: string;
      plotName: string;
      reqLevel: number;
    }
  | {
      type: 'ranching_open';
      penId: string;
      penName: string;
      reqLevel: number;
    }
  | {
      type: 'tool_swap_prompt';
      nodeId: string;
      nodeName: string;
      skillLabel: 'Fishing' | 'Woodcutting' | 'Mining';
      actionLabel: string;
      toolItemId: string;
      toolTemplateId: string;
      toolName: string;
    }
  | {
      type: 'duel_invite';
      requesterId: string;
      requesterName: string;
      requesterLevel: number;
      requesterClassId: ClassId;
      rules?: DuelRules;
    }
  | {
      type: 'duel_state';
      active: boolean;
      opponentId?: string;
      opponentName?: string;
      phase?: 'countdown' | 'fighting';
      countdownSec?: number;
      winnerName?: string;
      reason?: string;
      rules?: DuelRules;
    }
  | {
      type: 'friend_online';
      friendName: string;
      level: number;
      zoneName: string;
    }
  | {
      type: 'market_sale_alert';
      itemName: string;
      buyerName: string;
      netGold: number;
      unreadCount: number;
    }
  | {
      type: 'raid_list_state';
      lobbies: RaidLobbyState[];
      weekKey: string;
      nextResetMs: number;
    }
  | {
      type: 'raid_lobby_state';
      lobby: RaidLobbyState | null;
      weekKey: string;
      nextResetMs: number;
    }
  | {
      type: 'toast';
      text: string;
      tone: 'info' | 'success' | 'warning' | 'danger';
    }
  | {
      type: 'pong';
      clientTime: number;
      serverTime: number;
    }
  | {
      type: 'error';
      message: string;
    };
