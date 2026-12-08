import type { PlayerState } from './types.js';

export interface CollectionLogCategoryDef {
  id: string;
  name: string;
  subtitle: string;
  templateIds: string[];
}

export const COLLECTION_LOG_CATEGORIES: CollectionLogCategoryDef[] = [
  {
    id: 'boss_and_rifts',
    name: 'Bosses & Diablo Rifts',
    subtitle: 'Signature relics, sets & high-tier drops from Crypt Warden, Archlich & Rifts',
    templateIds: [
      'moonlit_claymore',
      'archlich_scepter',
      'eclipse_warbow',
      'warden_plate',
      'crown_of_embers',
      'signet_of_lutik',
      'crypt_warden_cloak',
      'crypt_gauntlets',
      'starlight_mantle',
      'astral_gloves',
      'starlight_pendant',
      'slayer_helm',
      'imbued_heart_charm'
    ]
  },
  {
    id: 'skilling_harvest',
    name: 'Fishing, Woodcutting & Cooking',
    subtitle: 'Catches, timber, and gourmet cooked dishes from Mirrorlake & Whisperwood',
    templateIds: [
      'raw_perch',
      'raw_trout',
      'raw_bass',
      'raw_golden_carp',
      'raw_moonfin',
      'raw_starlight_salmon',
      'oak_log',
      'birch_log',
      'willow_log',
      'elderwood_log',
      'grilled_perch',
      'starlight_salmon_stew'
    ]
  },
  {
    id: 'mining_smithing',
    name: 'Ironpeak Mining & Smithing',
    subtitle: 'Ores, ingots, and master-smithed weapons & armor from Ironpeak Quarry',
    templateIds: [
      'copper_ore',
      'iron_ore',
      'mithril_ore',
      'starlight_ore',
      'bronze_bar',
      'iron_bar',
      'mithril_bar',
      'starlight_bar',
      'sharpening_whetstone',
      'mithril_warblade',
      'starlight_runestaff',
      'mithril_recurve_bow',
      'mithril_bastion_plate'
    ]
  },
  {
    id: 'pq_and_diaries',
    name: 'PQ Shop & Achievement Diaries',
    subtitle: 'Cooperative Party Quest exclusives, Masterwork Scrolls & Zone Diary Capes',
    templateIds: [
      'pq_token',
      'pq_ribbon_cap',
      'pq_guardian_ring',
      'pq_wing_cloak',
      'scroll_30_dark',
      'scroll_10_legend',
      'valenhold_diary_cape',
      'mirrorlake_diary_cape',
      'whisperwood_diary_cape',
      'ironpeak_diary_cape'
    ]
  },
  {
    id: 'herblore_runes_biomes',
    name: 'Herblore, Runes & Outer Realms',
    subtitle: 'Wild herbs, brewed elixirs, attuned runes & rare Sunscorched / Frostpeak relics',
    templateIds: [
      'sunleaf_herb',
      'moonpetal_leaf',
      'emberroot',
      'desert_saffron',
      'frostbloom',
      'elixir_scholar',
      'elixir_frostfury',
      'waystone_rune',
      'aegis_ward_rune',
      'astral_overcharge_rune',
      'raw_oasis_koi',
      'scorpion_fang_blade',
      'sunfire_amulet',
      'glacier_longstaff',
      'aurora_greatbow',
      'frostcrown_mantle'
    ]
  }
];

export const ALL_COLLECTION_LOG_IDS: string[] = Array.from(
  new Set(COLLECTION_LOG_CATEGORIES.flatMap((cat) => cat.templateIds))
);

export type DiaryPerkId =
  | 'valenhold_sell_bonus'
  | 'mirrorlake_fish_and_hearth'
  | 'whisperwood_double_logs'
  | 'ironpeak_double_bars';

export interface DiaryTaskDef {
  id: string;
  label: string;
  goal: number;
  current: (player: PlayerState) => number;
}

export interface ZoneDiaryDef {
  id: string;
  zoneId: string;
  name: string;
  color: string;
  perkId: DiaryPerkId;
  perkLabel: string;
  rewardGold: number;
  rewardXp: number;
  rewardCapeTemplateId: string;
  tasks: DiaryTaskDef[];
}

function completedQuestsCount(player: PlayerState): number {
  return Object.values(player.quests ?? {}).filter((q) => q.status === 'completed').length;
}

function uniqueCollectionCount(player: PlayerState): number {
  return ALL_COLLECTION_LOG_IDS.filter((id) => (player.collectionLog?.[id] ?? 0) > 0).length;
}

export const ZONE_DIARIES: ZoneDiaryDef[] = [
  {
    id: 'diary_valenhold',
    zoneId: 'valenhold',
    name: 'Valenhold Haven Diary',
    color: '#f59e0b',
    perkId: 'valenhold_sell_bonus',
    perkLabel: '+15% Shop Sell Gold permanently',
    rewardGold: 220,
    rewardXp: 240,
    rewardCapeTemplateId: 'valenhold_diary_cape',
    tasks: [
      {
        id: 'vh_level',
        label: 'Reach Character Level 5',
        goal: 5,
        current: (p) => p.level
      },
      {
        id: 'vh_quests',
        label: 'Complete 2 Realm Quests',
        goal: 2,
        current: (p) => completedQuestsCount(p)
      },
      {
        id: 'vh_enhance',
        label: 'Temper or Scroll 1 piece of gear at Orin’s Forge',
        goal: 1,
        current: (p) => p.diaryStats?.itemsEnhanced ?? 0
      }
    ]
  },
  {
    id: 'diary_mirrorlake',
    zoneId: 'mirrorlake',
    name: 'Mirrorlake Shores Diary',
    color: '#38bdf8',
    perkId: 'mirrorlake_fish_and_hearth',
    perkLabel: '+15% Rare Fish Luck & -50% Cooking Burn Risk permanently',
    rewardGold: 220,
    rewardXp: 240,
    rewardCapeTemplateId: 'mirrorlake_diary_cape',
    tasks: [
      {
        id: 'ml_fish_lvl',
        label: 'Reach Fishing Level 3',
        goal: 3,
        current: (p) => p.skills.fishing.level
      },
      {
        id: 'ml_catches',
        label: 'Catch 5 Fish across Mirrorlake or Starlight Cove',
        goal: 5,
        current: (p) => p.diaryStats?.fishCaught ?? 0
      },
      {
        id: 'ml_cook',
        label: 'Successfully Cook 3 Meals at a Hearth',
        goal: 3,
        current: (p) => p.diaryStats?.foodsCooked ?? 0
      }
    ]
  },
  {
    id: 'diary_whisperwood',
    zoneId: 'whisperwood',
    name: 'Whisperwood Grove Diary',
    color: '#4ade80',
    perkId: 'whisperwood_double_logs',
    perkLabel: '+15% Double Log Chop Chance permanently',
    rewardGold: 220,
    rewardXp: 240,
    rewardCapeTemplateId: 'whisperwood_diary_cape',
    tasks: [
      {
        id: 'ww_wc_lvl',
        label: 'Reach Woodcutting Level 3',
        goal: 3,
        current: (p) => p.skills.woodcutting.level
      },
      {
        id: 'ww_logs',
        label: 'Chop 5 Logs in Whisperwood Grove',
        goal: 5,
        current: (p) => p.diaryStats?.logsChopped ?? 0
      },
      {
        id: 'ww_clog',
        label: 'Unlock 4 unique Collection Log entries',
        goal: 4,
        current: (p) => uniqueCollectionCount(p)
      }
    ]
  },
  {
    id: 'diary_ironpeak',
    zoneId: 'ironpeak',
    name: 'Ironpeak Quarry Diary',
    color: '#c084fc',
    perkId: 'ironpeak_double_bars',
    perkLabel: '+20% Bonus Double Ingot Yield while Smelting permanently',
    rewardGold: 280,
    rewardXp: 320,
    rewardCapeTemplateId: 'ironpeak_diary_cape',
    tasks: [
      {
        id: 'ip_quest',
        label: 'Complete the "Pick & Spark" Mining Quest',
        goal: 1,
        current: (p) => (p.quests?.quest_pick_and_spark?.status === 'completed' ? 1 : 0)
      },
      {
        id: 'ip_ores',
        label: 'Mine 5 Ores in Ironpeak Quarry',
        goal: 5,
        current: (p) => p.diaryStats?.oresMined ?? 0
      },
      {
        id: 'ip_smith',
        label: 'Smelt or Smith 2 Items at the Ironpeak Anvil',
        goal: 2,
        current: (p) => p.diaryStats?.barsSmithed ?? 0
      }
    ]
  }
];

export const ZONE_DIARY_MAP: Record<string, ZoneDiaryDef> = Object.fromEntries(
  ZONE_DIARIES.map((d) => [d.id, d])
);

export function evaluateDiaryProgress(player: PlayerState, diary: ZoneDiaryDef): {
  completedCount: number;
  totalTasks: number;
  allDone: boolean;
  claimed: boolean;
  tasks: Array<{ id: string; label: string; current: number; goal: number; done: boolean }>;
} {
  const tasks = diary.tasks.map((t) => {
    const raw = Math.max(0, t.current(player));
    return {
      id: t.id,
      label: t.label,
      current: Math.min(t.goal, raw),
      goal: t.goal,
      done: raw >= t.goal
    };
  });
  const completedCount = tasks.filter((t) => t.done).length;
  const claimed = Boolean(player.claimedDiaries?.includes(diary.id));
  return {
    completedCount,
    totalTasks: tasks.length,
    allDone: completedCount === tasks.length,
    claimed,
    tasks
  };
}

export function hasDiaryPerk(player: Pick<PlayerState, 'claimedDiaries'>, perkId: DiaryPerkId): boolean {
  if (!player.claimedDiaries || player.claimedDiaries.length === 0) return false;
  for (const diaryId of player.claimedDiaries) {
    const def = ZONE_DIARY_MAP[diaryId];
    if (def?.perkId === perkId) return true;
  }
  return false;
}

export function getCollectionLogSummary(player: Pick<PlayerState, 'collectionLog'>): {
  discovered: number;
  total: number;
} {
  const log = player.collectionLog ?? {};
  let discovered = 0;
  for (const id of ALL_COLLECTION_LOG_IDS) {
    if ((log[id] ?? 0) > 0) discovered++;
  }
  return { discovered, total: ALL_COLLECTION_LOG_IDS.length };
}

export function recordCollectionLogItem(player: PlayerState, templateId: string, quantity = 1): boolean {
  if (!ALL_COLLECTION_LOG_IDS.includes(templateId)) return false;
  if (!player.collectionLog) player.collectionLog = {};
  const prev = player.collectionLog[templateId] ?? 0;
  player.collectionLog[templateId] = prev + Math.max(1, quantity);
  return prev === 0;
}
