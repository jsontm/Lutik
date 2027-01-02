import { getPlayerJobTier } from './skillTree.js';
import { getPlayerQuestPoints } from './quests.js';
import type { CharacterCosmetics, HairStyleId, PlayerState } from './types.js';

export interface HairStyleOption {
  id: HairStyleId;
  label: string;
}

export interface ColorSwatchOption {
  hex: string | null;
  label: string;
}

export interface PlayerTitleDef {
  id: string;
  label: string;
  badgeColor: string;
  unlockHint: string;
  isUnlocked: (player: PlayerState) => boolean;
}

export const HAIR_STYLE_OPTIONS: HairStyleOption[] = [
  { id: 'classic', label: 'Classic' },
  { id: 'spiky', label: 'Spiky' },
  { id: 'long', label: 'Long' },
  { id: 'hooded', label: 'Hooded' }
];

export const HAIR_COLOR_OPTIONS: ColorSwatchOption[] = [
  { hex: '#6e4728', label: 'Chestnut' },
  { hex: '#262833', label: 'Raven' },
  { hex: '#e2b64c', label: 'Golden' },
  { hex: '#b83232', label: 'Crimson' },
  { hex: '#d7e3f4', label: 'Silver' },
  { hex: '#3b82f6', label: 'Sapphire' },
  { hex: '#22c55e', label: 'Emerald' },
  { hex: '#a855f7', label: 'Amethyst' }
];

export const CLOAK_DYE_OPTIONS: ColorSwatchOption[] = [
  { hex: null, label: 'Class Default' },
  { hex: '#e5b94c', label: 'Royal Gold' },
  { hex: '#dc2626', label: 'Crimson' },
  { hex: '#2563eb', label: 'Sapphire' },
  { hex: '#16a34a', label: 'Verdant' },
  { hex: '#9333ea', label: 'Amethyst' },
  { hex: '#334155', label: 'Obsidian' },
  { hex: '#38bdf8', label: 'Glacier' }
];

const CALDERA_MONSTER_IDS = new Set([
  'caldera_magma_hound',
  'caldera_ash_sentinel',
  'caldera_pyro_acolyte',
  'caldera_infernal_behemoth',
  'wb_caldera_wyrm'
]);

export const PLAYER_TITLES: PlayerTitleDef[] = [
  {
    id: 'valenhold_recruit',
    label: 'Valenhold Recruit',
    badgeColor: '#cbd5e1',
    unlockHint: 'Unlocked by default',
    isUnlocked: () => true
  },
  {
    id: 'awakened_vanguard',
    label: 'Awakened Vanguard',
    badgeColor: '#60a5fa',
    unlockHint: 'Advance to 1st Job (Lv.10)',
    isUnlocked: (p) => getPlayerJobTier(p) >= 1
  },
  {
    id: 'ascendant_master',
    label: 'Ascendant',
    badgeColor: '#facc15',
    unlockHint: 'Advance to 2nd Job (Lv.30)',
    isUnlocked: (p) => getPlayerJobTier(p) >= 2
  },
  {
    id: 'starloom_awakened',
    label: 'Starloom Awakened',
    badgeColor: '#fef08a',
    unlockHint: 'Complete your Lv.70 3rd Job Awakening',
    isUnlocked: (p) => getPlayerJobTier(p) >= 3
  },
  {
    id: 'loremaster',
    label: 'Loremaster',
    badgeColor: '#a78bfa',
    unlockHint: 'Earn 6+ Quest Points',
    isUnlocked: (p) => getPlayerQuestPoints(p).earned >= 6
  },
  {
    id: 'bane_of_shadows',
    label: 'Bane of Shadows',
    badgeColor: '#f87171',
    unlockHint: 'Complete 3+ Slayer Tasks',
    isUnlocked: (p) => (p.slayerCompletedTotal ?? 0) >= 3
  },
  {
    id: 'grand_artisan',
    label: 'Grand Artisan',
    badgeColor: '#4ade80',
    unlockHint: 'Reach Lv.10 in any Gathering or Crafting skill',
    isUnlocked: (p) =>
      Math.max(
        p.skills.fishing.level,
        p.skills.woodcutting.level,
        p.skills.cooking.level,
        p.skills.mining.level,
        p.skills.smithing.level,
        p.skills.herblore.level,
        p.skills.runecrafting.level
      ) >= 10
  },
  {
    id: 'riftwalker',
    label: 'Riftwalker',
    badgeColor: '#c084fc',
    unlockHint: 'Clear Procedural Rift Tier 2+',
    isUnlocked: (p) => (p.highestRiftTier ?? 0) >= 2
  },
  {
    id: 'gladiator',
    label: 'Gladiator',
    badgeColor: '#fb923c',
    unlockHint: 'Win 1+ Valenhold Duel or reach Trial Wave 5',
    isUnlocked: (p) => (p.duelWins ?? 0) >= 1 || (p.bestTrialWave ?? 0) >= 5
  },
  {
    id: 'caldera_vanquisher',
    label: 'Caldera Vanquisher',
    badgeColor: '#ef4444',
    unlockHint: 'Defeat 10 monsters in Obsidian Caldera',
    isUnlocked: (p) => {
      let total = 0;
      for (const [id, count] of Object.entries(p.bestiaryKills ?? {})) {
        if (CALDERA_MONSTER_IDS.has(id)) total += count;
      }
      return total >= 10;
    }
  },
  {
    id: 'guild_bannerlord',
    label: 'Guild Bannerlord',
    badgeColor: '#fbbf24',
    unlockHint: 'Belong to a Level 3+ Guild',
    isUnlocked: (p) => (p.guildLevel ?? 0) >= 3
  }
];

export const PLAYER_TITLE_MAP: Record<string, PlayerTitleDef> = Object.fromEntries(
  PLAYER_TITLES.map((t) => [t.id, t])
);

const VALID_HAIR_STYLES = new Set<string>(HAIR_STYLE_OPTIONS.map((o) => o.id));
const VALID_HAIR_COLORS = new Set<string>(HAIR_COLOR_OPTIONS.map((o) => o.hex!).filter(Boolean));
const VALID_CLOAK_DYES = new Set<string>(CLOAK_DYE_OPTIONS.map((o) => o.hex).filter((v): v is string => Boolean(v)));

export function getUnlockedTitleIds(player: PlayerState): string[] {
  return PLAYER_TITLES.filter((t) => t.isUnlocked(player)).map((t) => t.id);
}

export function getEquippedTitleDef(player: Pick<PlayerState, 'cosmetics'>): PlayerTitleDef | null {
  const tid = player.cosmetics?.titleId;
  if (!tid) return null;
  return PLAYER_TITLE_MAP[tid] ?? null;
}

export function sanitizeCosmeticsUpdate(
  player: PlayerState,
  patch: Partial<CharacterCosmetics>
): CharacterCosmetics {
  const next: CharacterCosmetics = { ...(player.cosmetics ?? {}) };
  if (patch.hairStyle !== undefined && VALID_HAIR_STYLES.has(patch.hairStyle)) {
    next.hairStyle = patch.hairStyle;
  }
  if (patch.hairColor !== undefined && VALID_HAIR_COLORS.has(patch.hairColor)) {
    next.hairColor = patch.hairColor;
  }
  if (patch.cloakTint !== undefined) {
    if (patch.cloakTint === null || patch.cloakTint === '') {
      next.cloakTint = null;
    } else if (VALID_CLOAK_DYES.has(patch.cloakTint)) {
      next.cloakTint = patch.cloakTint;
    }
  }
  if (patch.titleId !== undefined) {
    if (patch.titleId === null || patch.titleId === '') {
      next.titleId = null;
    } else {
      const def = PLAYER_TITLE_MAP[patch.titleId];
      if (def && def.isUnlocked(player)) {
        next.titleId = def.id;
      }
    }
  }
  return next;
}
