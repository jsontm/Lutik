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
  skill: ActiveSkillKind;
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
    description: 'Fallen starlight supercharges Ironpeak ore veins: +100% Mining XP & bonus ore/gems!',
    zoneId: 'ironpeak',
    zoneName: 'Ironpeak Foothills',
    skill: 'mining',
    bonusXpPct: 100,
    doubleYieldChance: 0.65,
    accentColor: '#fb923c',
    bonusCallout: '☄️ METEOR VEIN!'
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
    bonusCallout: '🐟 GOLDEN SHOAL!'
  },
  {
    id: 'wild_herb_bloom',
    name: 'Wild Herb Bloom',
    icon: '🌿',
    description: 'Luminous dew blooms across Whisperwood Forest: +100% Herblore XP & double herb yields!',
    zoneId: 'whisperwood',
    zoneName: 'Whisperwood Forest',
    skill: 'herblore',
    bonusXpPct: 100,
    doubleYieldChance: 0.7,
    accentColor: '#4ade80',
    bonusCallout: '🌿 WILD BLOOM!'
  },
  {
    id: 'ancient_timberfall',
    name: 'Ancient Timberfall',
    icon: '🪵',
    description: 'Heartwood groves resonate in Whisperwood Forest: +100% Woodcutting XP & double logs!',
    zoneId: 'whisperwood',
    zoneName: 'Whisperwood Forest',
    skill: 'woodcutting',
    bonusXpPct: 100,
    doubleYieldChance: 0.65,
    accentColor: '#86efac',
    bonusCallout: '🪵 TIMBERFALL!'
  },
  {
    id: 'leyline_surge',
    name: 'Arcane Leyline Surge',
    icon: '✨',
    description: 'Runic crystals overcharge Frostpeak Summit: +100% Runecrafting XP & bonus runes!',
    zoneId: 'frostpeak_summit',
    zoneName: 'Frostpeak Summit',
    skill: 'runecrafting',
    bonusXpPct: 100,
    doubleYieldChance: 0.7,
    accentColor: '#c084fc',
    bonusCallout: '✨ LEYLINE SURGE!'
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
    description: 'Slay 8 monsters in Ashen Ruins, Ironpeak, Dunes, or Frostpeak.',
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
    description: 'Mine 5 ore veins in Ironpeak Foothills or frontier quarries.',
    target: 5,
    rewardGold: 135,
    rewardXp: 155
  },
  {
    id: 'skill_wood_5',
    category: 'skilling',
    metric: 'gather_logs',
    title: 'Whisperwood Forester',
    description: 'Chop 5 timber logs in Whisperwood Forest.',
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
    description: 'Complete 3 gathering or crafting actions during an active Mini-World Event.',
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
  }
];

export const DAILY_BOUNTY_BONUS_REWARD = {
  gold: 250,
  xp: 260,
  starlightStones: 2,
  wardingCharms: 1
} as const;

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
