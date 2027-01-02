import type {
  ActiveSkillKind,
  DailyBountyCategory,
  DailyBountyMetric,
  DailyBountyTaskState,
  MiniWorldEventId,
  MiniWorldEventStatus,
  PlayerDailyBountyState
} from './types.js';

export interface MiniWorldEventDef {
  id: MiniWorldEventId;
  name: string;
  icon: string;
  description: string;
  zoneId: string;
  zoneName: string;
  skill: ActiveSkillKind | 'combat';
  bonusXpPct: number;
  doubleYieldChance: number;
  accentColor: string;
  bonusCallout: string;
}

export const MINI_EVENT_ACTIVE_MS = 3 * 60_000; // 3 minutes active
export const MINI_EVENT_COOLDOWN_MS = 60_000; // 1 minute breather before next biome surge

export const MINI_WORLD_EVENTS: MiniWorldEventDef[] = [
  {
    id: 'meteor_vein',
    name: 'Meteor Vein Surge',
    icon: '☄️',
    description: 'Fallen starlight supercharges Ironpeak Quarry ore veins: +100% Mining XP & bonus ore/gems!',
    zoneId: 'ironpeak',
    zoneName: 'Ironpeak Quarry',
    skill: 'mining',
    bonusXpPct: 100,
    doubleYieldChance: 0.65,
    accentColor: '#fb923c',
    bonusCallout: 'METEOR VEIN!'
  },
  {
    id: 'golden_shoal',
    name: 'Golden Shoal Frenzy',
    icon: '🐟',
    description: 'Shimmering golden schools flood Mirrorlake Shores: +100% Fishing XP & extra catches!',
    zoneId: 'mirrorlake',
    zoneName: 'Mirrorlake Shores',
    skill: 'fishing',
    bonusXpPct: 100,
    doubleYieldChance: 0.65,
    accentColor: '#38bdf8',
    bonusCallout: 'GOLDEN SHOAL!'
  },
  {
    id: 'wild_herb_bloom',
    name: 'Wild Herb Bloom',
    icon: '🌿',
    description: 'Luminous dew blooms across Whisperwood Grove: +100% Herblore XP & double herb yields!',
    zoneId: 'whisperwood',
    zoneName: 'Whisperwood Grove',
    skill: 'herblore',
    bonusXpPct: 100,
    doubleYieldChance: 0.7,
    accentColor: '#4ade80',
    bonusCallout: 'WILD BLOOM!'
  },
  {
    id: 'ancient_timberfall',
    name: 'Ancient Timberfall',
    icon: '🪵',
    description: 'Heartwood groves resonate in Whisperwood Grove: +100% Woodcutting XP & double logs!',
    zoneId: 'whisperwood',
    zoneName: 'Whisperwood Grove',
    skill: 'woodcutting',
    bonusXpPct: 100,
    doubleYieldChance: 0.65,
    accentColor: '#86efac',
    bonusCallout: 'TIMBERFALL!'
  },
  {
    id: 'leyline_surge',
    name: 'Arcane Leyline Surge',
    icon: '✨',
    description: 'Runic crystals overcharge Frostpeak Summit: +100% Enchanting XP & bonus essences!',
    zoneId: 'frostpeak_summit',
    zoneName: 'Frostpeak Summit',
    skill: 'runecrafting',
    bonusXpPct: 100,
    doubleYieldChance: 0.7,
    accentColor: '#c084fc',
    bonusCallout: 'LEYLINE SURGE!'
  },
  {
    id: 'desert_oasis_bloom',
    name: 'Sunscorched Oasis Bloom',
    icon: '🌵',
    description: 'Rare mirage rain nourishes Sunscorched Dunes & Mirage Canyon: +100% Herblore XP & bonus Saffron!',
    zoneId: 'sunscorched_dunes',
    zoneName: 'Sunscorched Dunes',
    skill: 'herblore',
    bonusXpPct: 100,
    doubleYieldChance: 0.7,
    accentColor: '#f59e0b',
    bonusCallout: 'OASIS BLOOM!'
  },
  {
    id: 'obsidian_vein_eruption',
    name: 'Obsidian Magma Upwelling',
    icon: '🌋',
    description: 'Volcanic tremors expose rich Obsidian & Ashen deposits in Obsidian Caldera: +100% Mining XP & double ore!',
    zoneId: 'obsidian_caldera',
    zoneName: 'Obsidian Caldera',
    skill: 'mining',
    bonusXpPct: 100,
    doubleYieldChance: 0.7,
    accentColor: '#ef4444',
    bonusCallout: 'MAGMA VEIN!'
  },
  {
    id: 'frontier_bounty_surge',
    name: 'Caldera Hunt Surge',
    icon: '⚔️',
    description: 'Battle drums echo across Obsidian Caldera: +50% Combat XP & +35% Gold/Drop Luck from Caldera foes!',
    zoneId: 'obsidian_caldera',
    zoneName: 'Obsidian Caldera',
    skill: 'combat',
    bonusXpPct: 50,
    doubleYieldChance: 0.35,
    accentColor: '#f97316',
    bonusCallout: 'HUNT SURGE!'
  },
  {
    id: 'catacomb_eclipse',
    name: 'Catacomb Eclipse',
    icon: '💀',
    description: 'Pale moonfire stirs Sunken Catacombs: +50% Combat XP & +35% Gold/Drop Luck from undead foes!',
    zoneId: 'sunken_catacombs',
    zoneName: 'Sunken Catacombs',
    skill: 'combat',
    bonusXpPct: 50,
    doubleYieldChance: 0.35,
    accentColor: '#94a3b8',
    bonusCallout: 'CRYPT ECLIPSE!'
  },
  {
    id: 'ironfang_warfront_surge',
    name: 'Ironfang Warfront Surge',
    icon: '🪓',
    description: 'Ironfang war-horns echo through Ironfang Fortress: +50% Combat XP & +35% Gold/Drop Luck from Fortress foes!',
    zoneId: 'ironfang_fortress',
    zoneName: 'Ironfang Fortress',
    skill: 'combat',
    bonusXpPct: 50,
    doubleYieldChance: 0.35,
    accentColor: '#fb7185',
    bonusCallout: 'IRONFANG SURGE!'
  },
  {
    id: 'timberland_iron_boom',
    name: 'Timberland Harvest Surge',
    icon: '🌲',
    description: 'Rich heartwood rings across Ironfang Timberlands: +100% Woodcutting XP & bonus Willow/Elderwood logs!',
    zoneId: 'ironfang_timberlands',
    zoneName: 'Ironfang Timberlands',
    skill: 'woodcutting',
    bonusXpPct: 100,
    doubleYieldChance: 0.65,
    accentColor: '#4ade80',
    bonusCallout: 'TIMBER BOOM!'
  },
  {
    id: 'ashen_warfront_surge',
    name: 'Ashen Warfront Surge',
    icon: '🔥',
    description: 'Siege horns thunder through Ashen Citadel: +50% Combat XP & +35% Gold/Drop Luck from Citadel foes!',
    zoneId: 'ashen_citadel',
    zoneName: 'Ashen Citadel',
    skill: 'combat',
    bonusXpPct: 50,
    doubleYieldChance: 0.35,
    accentColor: '#fb923c',
    bonusCallout: 'WARFRONT SURGE!'
  },
  {
    id: 'foundry_slag_surge',
    name: 'Foundry Crucible Ore Rush',
    icon: '⛏️',
    description: 'Superheated basalt veins fracture along Foundry Viaduct: +100% Mining XP & bonus Mithril/Starlight yields!',
    zoneId: 'foundry_approach',
    zoneName: 'Foundry Viaduct',
    skill: 'mining',
    bonusXpPct: 100,
    doubleYieldChance: 0.65,
    accentColor: '#f59e0b',
    bonusCallout: 'CRUCIBLE ORE!'
  },
  {
    id: 'cinder_spring_bloom',
    name: 'Cinder Hot-Spring Bloom',
    icon: '🌿',
    description: 'Volcanic steam nourishes Cinder Flats: +90% Herblore & Fishing yields across the mineral springs!',
    zoneId: 'cinder_flats',
    zoneName: 'Cinder Flats',
    skill: 'herblore',
    bonusXpPct: 90,
    doubleYieldChance: 0.6,
    accentColor: '#fb923c',
    bonusCallout: 'THERMAL BLOOM!'
  },
  {
    id: 'caravan_spice_surge',
    name: 'Caravan Spice & Starlight Surge',
    icon: '🐪',
    description: 'Golden trade winds sweep Dune Caravan Road: +100% Mining & Herblore XP plus bonus Saffron & Starlight ore!',
    zoneId: 'dune_caravan_road',
    zoneName: 'Dune Caravan Road',
    skill: 'mining',
    bonusXpPct: 100,
    doubleYieldChance: 0.65,
    accentColor: '#f59e0b',
    bonusCallout: 'SPICE SURGE!'
  },
  {
    id: 'sunspire_solar_eclipse',
    name: 'Sunspire Solar Eclipse',
    icon: '☀️',
    description: 'A blazing solar halo crowns Sunspire Approaches: +50% Combat XP & +35% Gold/Drop Luck from Era 4 foes!',
    zoneId: 'sunspire_approaches',
    zoneName: 'Sunspire Approaches',
    skill: 'combat',
    bonusXpPct: 50,
    doubleYieldChance: 0.35,
    accentColor: '#fbbf24',
    bonusCallout: 'SOLAR ECLIPSE!'
  },
  {
    id: 'starlight_tide_surge',
    name: 'Starlight Tide Surge',
    icon: '🌊',
    description: 'Astral tides crest across Starlight Shoals: +50% Combat XP & +35% Gold/Drop Luck from Era 6 reef foes!',
    zoneId: 'starlight_shoals',
    zoneName: 'Starlight Shoals',
    skill: 'combat',
    bonusXpPct: 50,
    doubleYieldChance: 0.35,
    accentColor: '#c084fc',
    bonusCallout: 'ASTRAL TIDE!'
  }
];

export const MINI_WORLD_EVENT_BY_ID: Record<MiniWorldEventId, MiniWorldEventDef> = Object.fromEntries(
  MINI_WORLD_EVENTS.map((ev) => [ev.id, ev])
) as Record<MiniWorldEventId, MiniWorldEventDef>;

export function buildMiniEventStatus(
  def: MiniWorldEventDef,
  state: 'active' | 'cooldown',
  endsAt: number,
  nextStartsAt: number
): MiniWorldEventStatus {
  return {
    id: def.id,
    name: def.name,
    icon: def.icon,
    description: def.description,
    zoneId: def.zoneId,
    zoneName: def.zoneName,
    skill: def.skill,
    bonusXpPct: def.bonusXpPct,
    doubleYieldChance: def.doubleYieldChance,
    accentColor: def.accentColor,
    state,
    endsAt,
    nextStartsAt
  };
}

// ==================== DAILY BOUNTIES (3-TASK BOARD + STREAK BONUS) ====================

interface DailyBountyTemplate {
  id: string;
  category: DailyBountyCategory;
  metric: DailyBountyMetric;
  title: string;
  description: string;
  target: number;
  rewardGold: number;
  rewardXp: number;
}

const COMBAT_BOUNTY_POOL: DailyBountyTemplate[] = [
  {
    id: 'combat_slay_12',
    category: 'combat',
    metric: 'slay_monsters',
    title: 'Realm Patrol',
    description: 'Slay 12 monsters anywhere across Lutik.',
    target: 12,
    rewardGold: 130,
    rewardXp: 150
  },
  {
    id: 'combat_frontier_8',
    category: 'combat',
    metric: 'slay_frontier',
    title: 'Frontier Vanguard',
    description: 'Slay 8 monsters in Ironpeak Depths, Goblin Outpost, Catacombs, Ruins, Citadel, Dunes, Frostpeak, or Caldera.',
    target: 8,
    rewardGold: 165,
    rewardXp: 195
  },
  {
    id: 'combat_trial_2',
    category: 'combat',
    metric: 'trial_waves',
    title: 'Arena Contender',
    description: 'Clear 2 waves inside the Endless Trial Arena.',
    target: 2,
    rewardGold: 175,
    rewardXp: 210
  },
  {
    id: 'combat_slayer_1',
    category: 'combat',
    metric: 'slayer_tasks',
    title: 'Slayer Contractor',
    description: 'Complete 1 Slayer task assigned by Vex the Slayer Master.',
    target: 1,
    rewardGold: 190,
    rewardXp: 230
  }
];

const SKILLING_BOUNTY_POOL: DailyBountyTemplate[] = [
  {
    id: 'skill_fish_5',
    category: 'skilling',
    metric: 'gather_fish',
    title: 'Lakeside Harvest',
    description: 'Catch 5 fish at Mirrorlake Shores or Starlight Cove.',
    target: 5,
    rewardGold: 125,
    rewardXp: 145
  },
  {
    id: 'skill_mine_5',
    category: 'skilling',
    metric: 'gather_ore',
    title: 'Ore Prospector',
    description: 'Mine 5 ore veins in Ironpeak Quarry or frontier quarries.',
    target: 5,
    rewardGold: 135,
    rewardXp: 155
  },
  {
    id: 'skill_wood_5',
    category: 'skilling',
    metric: 'gather_logs',
    title: 'Whisperwood Forester',
    description: 'Chop 5 timber logs in Whisperwood Grove or Obsidian Caldera.',
    target: 5,
    rewardGold: 125,
    rewardXp: 145
  },
  {
    id: 'skill_herb_4',
    category: 'skilling',
    metric: 'gather_herbs',
    title: 'Wild Apothecary',
    description: 'Forage 4 herbs across Valenhold, Whisperwood, or Sunscorched Dunes.',
    target: 4,
    rewardGold: 130,
    rewardXp: 150
  },
  {
    id: 'skill_craft_4',
    category: 'skilling',
    metric: 'craft_any',
    title: 'Artisan Commission',
    description: 'Cook, smith, brew, or craft 4 items at any crafting station.',
    target: 4,
    rewardGold: 140,
    rewardXp: 165
  }
];

const EVENT_BOUNTY_POOL: DailyBountyTemplate[] = [
  {
    id: 'event_mini_3',
    category: 'event',
    metric: 'mini_event_actions',
    title: 'Biome Surge Seeker',
    description: 'Complete 3 gathering, crafting, or combat actions during an active Mini-World Event.',
    target: 3,
    rewardGold: 160,
    rewardXp: 190
  },
  {
    id: 'event_boss_1',
    category: 'event',
    metric: 'boss_activity',
    title: 'Champion Challenger',
    description: 'Damage a World Boss, slay a Dungeon/Rift Boss, or clear a Trial Boss Wave.',
    target: 1,
    rewardGold: 185,
    rewardXp: 220
  },
  {
    id: 'event_dungeon_1',
    category: 'event',
    metric: 'dungeon_clears',
    title: 'Delver of the Deep',
    description: 'Complete 1 Party Quest or Procedural Rift run.',
    target: 1,
    rewardGold: 195,
    rewardXp: 240
  }
];

export const DAILY_BOUNTY_BONUS_REWARD = {
  gold: 250,
  xp: 260,
  starlightStones: 2,
  wardingCharms: 1
} as const;

export function scaleDailyBountyReward(
  baseGold: number,
  baseXp: number,
  playerLevel: number
): { gold: number; xp: number } {
  const lv = Math.max(1, Math.floor(playerLevel));
  // Smooth level scaling: 1.0x at Lv.1, ~3.4x at Lv.15, ~11x XP & ~3.5x Gold at Lv.30+
  const goldMult = 1 + (lv - 1) * 0.085;
  const xpMult = 1 + (lv - 1) * 0.14 + Math.pow(Math.max(0, lv - 10), 1.55) * 0.095;
  return {
    gold: Math.round(baseGold * goldMult),
    xp: Math.round(baseXp * xpMult)
  };
}

export function getUtcDateKey(nowMs = Date.now()): string {
  const d = new Date(nowMs);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getPreviousUtcDateKey(dateKey: string): string {
  const parsed = Date.parse(`${dateKey}T00:00:00.000Z`);
  if (!Number.isFinite(parsed)) return dateKey;
  return getUtcDateKey(parsed - 86_400_000);
}

function hashDateKey(dateKey: string): number {
  let h = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    h ^= dateKey.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function generateDailyBountiesForDate(dateKey: string): DailyBountyTaskState[] {
  const seed = hashDateKey(dateKey);
  const combat = COMBAT_BOUNTY_POOL[seed % COMBAT_BOUNTY_POOL.length] ?? COMBAT_BOUNTY_POOL[0];
  const skilling = SKILLING_BOUNTY_POOL[Math.floor(seed / 7) % SKILLING_BOUNTY_POOL.length] ?? SKILLING_BOUNTY_POOL[0];
  const eventTask = EVENT_BOUNTY_POOL[Math.floor(seed / 19) % EVENT_BOUNTY_POOL.length] ?? EVENT_BOUNTY_POOL[0];

  return [combat, skilling, eventTask].map((tpl) => ({
    id: `${dateKey}:${tpl.id}`,
    category: tpl.category,
    metric: tpl.metric,
    title: tpl.title,
    description: tpl.description,
    target: tpl.target,
    progress: 0,
    rewardGold: tpl.rewardGold,
    rewardXp: tpl.rewardXp,
    claimed: false
  }));
}

export function ensureDailyBountiesState(
  existing: PlayerDailyBountyState | undefined,
  nowMs = Date.now()
): PlayerDailyBountyState {
  const today = getUtcDateKey(nowMs);
  if (existing && existing.dateKey === today && Array.isArray(existing.tasks) && existing.tasks.length === 3) {
    return existing;
  }
  const prevStreak = existing?.streak ?? 0;
  const yesterday = getPreviousUtcDateKey(today);
  const keepStreak = existing?.lastCompletedDateKey === yesterday || existing?.lastCompletedDateKey === today;
  return {
    dateKey: today,
    tasks: generateDailyBountiesForDate(today),
    bonusClaimed: false,
    streak: keepStreak ? prevStreak : 0,
    lastCompletedDateKey: existing?.lastCompletedDateKey ?? null
  };
}

export function getClaimableDailyBountyCount(state: PlayerDailyBountyState | undefined): number {
  if (!state) return 0;
  let count = 0;
  for (const t of state.tasks) {
    if (!t.claimed && t.progress >= t.target) count += 1;
  }
  if (!state.bonusClaimed && state.tasks.length > 0 && state.tasks.every((t) => t.progress >= t.target)) {
    count += 1;
  }
  return count;
}
