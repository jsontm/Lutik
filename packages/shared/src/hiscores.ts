import { getCollectionLogSummary } from './diaries.js';
import { getPlayerQuestPoints } from './quests.js';
import { getPlayerJobTier } from './skillTree.js';
import type {
  GuildState,
  HiscoreCategory,
  HiscoreEntry,
  HiscoresSnapshot,
  PlayerSkills,
  PlayerState
} from './types.js';

export interface HiscoreCategoryMeta {
  id: HiscoreCategory;
  label: string;
  shortLabel: string;
  group: 'overview' | 'skill';
  accentColor: string;
}

export const HISCORE_CATEGORIES: HiscoreCategoryMeta[] = [
  { id: 'overall', label: 'Overall (Total Level)', shortLabel: 'Overall', group: 'overview', accentColor: '#facc15' },
  { id: 'combat', label: 'Character Level', shortLabel: 'Hero Lv.', group: 'overview', accentColor: '#f87171' },
  { id: 'rift', label: 'Highest Rift Tier', shortLabel: 'Rifts', group: 'overview', accentColor: '#c084fc' },
  { id: 'trials', label: 'Endless Trial Arena', shortLabel: 'Trials', group: 'overview', accentColor: '#fb7185' },
  { id: 'trials_solo', label: 'Solo Trial Arena', shortLabel: 'Solo Trial', group: 'overview', accentColor: '#f43f5e' },
  { id: 'duels', label: 'PvP Duel Arena', shortLabel: 'Duels', group: 'overview', accentColor: '#f59e0b' },
  { id: 'collection', label: 'Collection Log', shortLabel: 'C-Log', group: 'overview', accentColor: '#38bdf8' },
  { id: 'quests', label: 'Quest Points', shortLabel: 'Quests', group: 'overview', accentColor: '#4ade80' },
  { id: 'guilds', label: 'Top Guilds', shortLabel: 'Guilds', group: 'overview', accentColor: '#fb923c' },
  { id: 'combat_skill', label: 'Combat', shortLabel: 'Combat', group: 'skill', accentColor: '#f5b041' },
  { id: 'defense', label: 'Defense', shortLabel: 'Defense', group: 'skill', accentColor: '#cbd5e1' },
  { id: 'slayer', label: 'Slayer', shortLabel: 'Slayer', group: 'skill', accentColor: '#f43f5e' },
  { id: 'fishing', label: 'Fishing', shortLabel: 'Fishing', group: 'skill', accentColor: '#38bdf8' },
  { id: 'woodcutting', label: 'Woodcutting', shortLabel: 'Woodcut', group: 'skill', accentColor: '#86efac' },
  { id: 'cooking', label: 'Cooking', shortLabel: 'Cooking', group: 'skill', accentColor: '#ffb84d' },
  { id: 'mining', label: 'Mining', shortLabel: 'Mining', group: 'skill', accentColor: '#fb923c' },
  { id: 'smithing', label: 'Smithing', shortLabel: 'Smithing', group: 'skill', accentColor: '#f472b6' },
  { id: 'fletching', label: 'Fletching', shortLabel: 'Fletching', group: 'skill', accentColor: '#2dd4bf' },
  { id: 'crafting', label: 'Crafting', shortLabel: 'Crafting', group: 'skill', accentColor: '#fbbf24' },
  { id: 'wayfaring', label: 'Wayfaring', shortLabel: 'Wayfare', group: 'skill', accentColor: '#34d399' },
  { id: 'farming', label: 'Farming', shortLabel: 'Farming', group: 'skill', accentColor: '#a3e635' },
  { id: 'ranching', label: 'Ranching', shortLabel: 'Ranching', group: 'skill', accentColor: '#fb923c' },
  { id: 'herblore', label: 'Herblore', shortLabel: 'Herblore', group: 'skill', accentColor: '#4ade80' },
  { id: 'runecrafting', label: 'Enchanting', shortLabel: 'Enchant', group: 'skill', accentColor: '#a78bfa' }
];

export const ALL_SKILL_KEYS: Array<keyof PlayerSkills> = [
  'combat',
  'defense',
  'fishing',
  'woodcutting',
  'cooking',
  'mining',
  'smithing',
  'fletching',
  'crafting',
  'wayfaring',
  'farming',
  'ranching',
  'slayer',
  'herblore',
  'runecrafting'
];

export function computePlayerTotalLevel(player: Pick<PlayerState, 'skills'>): { totalLevel: number; totalSkillXp: number } {
  let totalLevel = 0;
  let totalSkillXp = 0;
  for (const key of ALL_SKILL_KEYS) {
    const sk = player.skills[key];
    totalLevel += sk?.level ?? 1;
    totalSkillXp += sk?.xp ?? 0;
  }
  return { totalLevel, totalSkillXp };
}

export function resolveHiscoreSkillKey(category: HiscoreCategory): keyof PlayerSkills | null {
  if (category === 'combat_skill') return 'combat';
  if (category === 'combat') return null;
  return (ALL_SKILL_KEYS as string[]).includes(category) ? (category as keyof PlayerSkills) : null;
}

export function isSkillHiscoreCategory(category: HiscoreCategory): boolean {
  return resolveHiscoreSkillKey(category) !== null;
}

export function computeHiscoresSnapshot(params: {
  category: HiscoreCategory;
  players: PlayerState[];
  guilds: GuildState[];
  onlinePlayerIds: Set<string>;
  selfPlayerId?: string;
  limit?: number;
  nowMs?: number;
}): HiscoresSnapshot {
  const { category, players, guilds, onlinePlayerIds, selfPlayerId, limit = 25, nowMs = Date.now() } = params;

  if (category === 'guilds') {
    const sortedGuilds = [...guilds].sort((a, b) => {
      if (b.level !== a.level) return b.level - a.level;
      if (b.xp !== a.xp) return b.xp - a.xp;
      return b.members.length - a.members.length;
    });

    const entries: HiscoreEntry[] = sortedGuilds.slice(0, limit).map((g, idx) => ({
      rank: idx + 1,
      id: g.id,
      name: `[${g.tag}] ${g.name}`,
      guildTag: g.tag,
      guildColor: g.color,
      primaryValue: g.level,
      secondaryValue: g.xp,
      detailText: `Lv.${g.level} • ${g.members.length} members • ${g.xp} GP`,
      online: g.members.some((m) => onlinePlayerIds.has(m.id))
    }));

    const selfGuild = selfPlayerId ? sortedGuilds.findIndex((g) => g.members.some((m) => m.id === selfPlayerId)) : -1;
    const selfEntry: HiscoreEntry | null =
      selfGuild >= 0
        ? {
            rank: selfGuild + 1,
            id: sortedGuilds[selfGuild].id,
            name: `[${sortedGuilds[selfGuild].tag}] ${sortedGuilds[selfGuild].name}`,
            guildTag: sortedGuilds[selfGuild].tag,
            guildColor: sortedGuilds[selfGuild].color,
            primaryValue: sortedGuilds[selfGuild].level,
            secondaryValue: sortedGuilds[selfGuild].xp,
            detailText: `Lv.${sortedGuilds[selfGuild].level} • ${sortedGuilds[selfGuild].members.length} members`,
            online: true
          }
        : null;

    return {
      category,
      updatedAt: nowMs,
      totalTracked: sortedGuilds.length,
      entries,
      selfEntry
    };
  }

  const skillKey = resolveHiscoreSkillKey(category);
  const scored = players.map((p) => {
    const { totalLevel, totalSkillXp } = computePlayerTotalLevel(p);
    let primaryValue = 0;
    let secondaryValue = 0;
    let detailText = '';

    if (category === 'overall') {
      primaryValue = totalLevel;
      secondaryValue = p.level * 10000 + totalSkillXp;
      detailText = `Total Lv.${totalLevel} • Hero Lv.${p.level}`;
    } else if (category === 'combat') {
      primaryValue = p.level;
      secondaryValue = p.xp;
      detailText = `Lv.${p.level} • ${p.xp} XP`;
    } else if (category === 'rift') {
      primaryValue = p.highestRiftTier ?? 0;
      secondaryValue = p.level;
      detailText = primaryValue > 0 ? `Rift Tier ${primaryValue} • Lv.${p.level}` : `No Rift Clear • Lv.${p.level}`;
    } else if (category === 'trials') {
      primaryValue = p.bestTrialWave ?? 0;
      secondaryValue = p.level;
      detailText = primaryValue > 0 ? `Wave ${primaryValue} • Lv.${p.level}` : `No Trial Clear • Lv.${p.level}`;
    } else if (category === 'trials_solo') {
      primaryValue = p.bestSoloTrialWave ?? 0;
      secondaryValue = p.level;
      detailText = primaryValue > 0 ? `Solo Wave ${primaryValue} • Lv.${p.level}` : `No Solo Clear • Lv.${p.level}`;
    } else if (category === 'duels') {
      const wins = p.duelWins ?? 0;
      const losses = p.duelLosses ?? 0;
      primaryValue = wins;
      secondaryValue = Math.max(0, wins - losses) * 100 + p.level;
      detailText = `${wins}W-${losses}L • Lv.${p.level}`;
    } else if (category === 'collection') {
      const clog = getCollectionLogSummary(p);
      primaryValue = clog.discovered;
      secondaryValue = totalLevel;
      const pct = clog.total > 0 ? Math.round((clog.discovered / clog.total) * 100) : 0;
      detailText = `${clog.discovered}/${clog.total} (${pct}%)`;
    } else if (category === 'quests') {
      const qp = getPlayerQuestPoints(p);
      primaryValue = qp.earned;
      secondaryValue = qp.completedCount * 100 + p.level;
      detailText = `${qp.earned}/${qp.total} QP • ${qp.completedCount} quests`;
    } else if (skillKey) {
      const sk = p.skills[skillKey];
      primaryValue = sk?.level ?? 1;
      secondaryValue = sk?.xp ?? 0;
      if (skillKey === 'slayer') {
        detailText = `Lv.${primaryValue} • ${p.slayerCompletedTotal ?? 0} tasks`;
      } else {
        detailText = `Lv.${primaryValue} • ${secondaryValue} XP`;
      }
    }

    return {
      player: p,
      primaryValue,
      secondaryValue,
      detailText
    };
  });

  scored.sort((a, b) => {
    if (b.primaryValue !== a.primaryValue) return b.primaryValue - a.primaryValue;
    if (b.secondaryValue !== a.secondaryValue) return b.secondaryValue - a.secondaryValue;
    return a.player.name.localeCompare(b.player.name);
  });

  const toEntry = (item: (typeof scored)[number], rank: number): HiscoreEntry => ({
    rank,
    id: item.player.id,
    name: item.player.name,
    classId: item.player.classId,
    jobTier: getPlayerJobTier(item.player),
    subClass: item.player.subClass,
    thirdJob: item.player.thirdJob ?? null,
    guildTag: item.player.guildTag,
    guildColor: item.player.guildColor,
    primaryValue: item.primaryValue,
    secondaryValue: item.secondaryValue,
    detailText: item.detailText,
    online: onlinePlayerIds.has(item.player.id)
  });

  const entries = scored.slice(0, limit).map((item, idx) => toEntry(item, idx + 1));
  const selfIdx = selfPlayerId ? scored.findIndex((s) => s.player.id === selfPlayerId) : -1;
  const selfEntry = selfIdx >= 0 ? toEntry(scored[selfIdx], selfIdx + 1) : null;

  return {
    category,
    updatedAt: nowMs,
    totalTracked: scored.length,
    entries,
    selfEntry
  };
}
