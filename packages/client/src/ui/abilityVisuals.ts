import { ITEM_TEMPLATES, RARITY_TABLE, SPELLS, type ClassId, type PlayerState } from '@lutik/shared';
import { getItemSpriteDataUrl } from '../itemSprites';

export interface AbilityVisual {
  id: string;
  name: string;
  short: string;
  bg: string;
  bg2: string;
  rim: string;
  fg: string;
  iconSvg: string;
  isPotion?: boolean;
  itemId?: string;
}

export const SVG_ICONS = {
  sword:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/></svg>',
  fireball:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12.5 2.2c.6 2.8-.6 4.7-2 6.3-1.4 1.6-2.4 3.1-2.4 5.1 0 2.5 1.8 4.4 4.1 4.4 2.5 0 4.5-2 4.5-4.7 0-2-.9-3.9-2.2-5.4.1 1.6-.6 2.8-1.8 3.4.9-2.4.6-5.9-.2-9.1z"/><circle cx="12.2" cy="14.2" r="2.2" fill="#fff3c4"/></svg>',
  bow:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19L19 5"/><path d="M13 5h6v6"/><path d="M4.5 9.5A9 9 0 0 1 14.5 19.5"/><path d="M5 19l2-6 4 4-6 2z" fill="currentColor"/></svg>',
  shield:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2L4 5.5v5.7c0 5 3.4 9.6 8 10.8 4.6-1.2 8-5.8 8-10.8V5.5L12 2zm0 3.2l5 2.2v3.8c0 3.5-2.2 6.7-5 7.7V5.2z"/></svg>',
  wave:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 17c3-7 9-11 16-12"/><path d="M7 20c3-5 7-8 13-9" opacity="0.65"/><path d="M16 5h4l-1 4"/></svg>',
  cross:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M9.5 3h5v6.5H21v5h-6.5V21h-5v-6.5H3v-5h6.5V3z"/></svg>',
  cleave:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 19A15 15 0 0 1 19 4"/><path d="M8 20A12 12 0 0 1 20 8" opacity="0.6"/><path d="M15 4h5v5"/></svg>',
  bolt:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M13 2L4 14h6l-1 8 11-12h-6l-1-8z"/></svg>',
  blink:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="7" stroke-dasharray="4 3"/><circle cx="12" cy="12" r="3" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>',
  frost:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M12 2v20M2 12h20M5 5l14 14M19 5L5 19"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>',
  barrier:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="12 2 20 7 20 17 12 22 4 17 4 7"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/></svg>',
  meteor:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M19 3l-6 6M21 7l-5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="9.5" cy="14.5" r="5.5"/><circle cx="8.2" cy="13.2" r="2" fill="#fff7d6"/></svg>',
  arrow:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20L20 4"/><path d="M12 4h8v8"/><path d="M4 16l4 4"/></svg>',
  roll:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 12a8 8 0 1 1 2.4 5.7"/><path d="M4 17v-5h5"/><path d="M10 12h6" opacity="0.65"/></svg>',
  volley:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 18L19 5M14 5h5v5"/><path d="M3 13l12-8"/><path d="M8 20l12-8"/></svg>',
  leaf:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M19.5 4.5C13 4.5 7 8 5.5 14.5c-.4 1.6-.2 3.2.5 4.5 1.3.7 2.9.9 4.5.5C17 18 20.5 12 19.5 4.5zM8 16l7-7" stroke="#16331e" stroke-width="1.6" stroke-linecap="round"/></svg>',
  hp_pot:
    '<svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor"><rect x="9.5" y="2.5" width="5" height="2.6" rx="1" fill="#e6cfa0"/><path d="M10 5h4v3l4.2 5.4A4.6 4.6 0 0 1 14.6 21H9.4a4.6 4.6 0 0 1-3.6-7.6L10 8V5z"/><ellipse cx="10.2" cy="14" rx="1.6" ry="2.4" fill="#ffc9c9" opacity="0.65"/></svg>',
  mp_pot:
    '<svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor"><rect x="9.5" y="2.5" width="5" height="2.6" rx="1" fill="#e6cfa0"/><path d="M10 5h4v3l4.2 5.4A4.6 4.6 0 0 1 14.6 21H9.4a4.6 4.6 0 0 1-3.6-7.6L10 8V5z"/><ellipse cx="10.2" cy="14" rx="1.6" ry="2.4" fill="#cceeff" opacity="0.7"/></svg>',
  swap:
    '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h14l-3.5-3.5"/><path d="M20 15H6l3.5 3.5"/></svg>',
  plus:
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'
};

const SPELL_PALETTES: Record<string, Omit<AbilityVisual, 'id' | 'name'>> = {
  knight_shield_block: {
    short: 'Block',
    bg: '#1e3a8a',
    bg2: '#3b82f6',
    rim: '#93c5fd',
    fg: '#eff6ff',
    iconSvg: SVG_ICONS.shield
  },
  knight_aegis_strike: {
    short: 'Aegis',
    bg: '#78350f',
    bg2: '#d97706',
    rim: '#fcd34d',
    fg: '#fffbeb',
    iconSvg: SVG_ICONS.wave
  },
  knight_sanctuary_mend: {
    short: 'Mend',
    bg: '#14532d',
    bg2: '#22c55e',
    rim: '#86efac',
    fg: '#f0fdf4',
    iconSvg: SVG_ICONS.cross
  },
  knight_radiant_cleave: {
    short: 'Cleave',
    bg: '#713f12',
    bg2: '#eab308',
    rim: '#fef08a',
    fg: '#fefce8',
    iconSvg: SVG_ICONS.cleave
  },
  knight_mystic_taunt: {
    short: 'Taunt',
    bg: '#7c2d12',
    bg2: '#ea580c',
    rim: '#fdba74',
    fg: '#fff7ed',
    iconSvg: SVG_ICONS.shield
  },
  wizard_arcane_bolt: {
    short: 'Bolt',
    bg: '#0c4a6e',
    bg2: '#0284c7',
    rim: '#7dd3fc',
    fg: '#e0f2fe',
    iconSvg: SVG_ICONS.bolt
  },
  wizard_blink: {
    short: 'Blink',
    bg: '#164e63',
    bg2: '#06b6d4',
    rim: '#a5f3fc',
    fg: '#ecfeff',
    iconSvg: SVG_ICONS.blink
  },
  wizard_frost_nova: {
    short: 'Frost',
    bg: '#1e3a5f',
    bg2: '#38bdf8',
    rim: '#bae6fd',
    fg: '#f0f9ff',
    iconSvg: SVG_ICONS.frost
  },
  wizard_mana_barrier: {
    short: 'Barrier',
    bg: '#312e81',
    bg2: '#6366f1',
    rim: '#c7d2fe',
    fg: '#eef2ff',
    iconSvg: SVG_ICONS.barrier
  },
  wizard_starfall: {
    short: 'Starfall',
    bg: '#7c2d12',
    bg2: '#f59e0b',
    rim: '#fde68a',
    fg: '#fffbeb',
    iconSvg: SVG_ICONS.meteor
  },
  ranger_piercing_shot: {
    short: 'Pierce',
    bg: '#14532d',
    bg2: '#16a34a',
    rim: '#86efac',
    fg: '#f0fdf4',
    iconSvg: SVG_ICONS.arrow
  },
  ranger_dodge_roll: {
    short: 'Roll',
    bg: '#115e59',
    bg2: '#14b8a6',
    rim: '#99f6e4',
    fg: '#f0fdfa',
    iconSvg: SVG_ICONS.roll
  },
  ranger_volley: {
    short: 'Volley',
    bg: '#365314',
    bg2: '#84cc16',
    rim: '#d9f99d',
    fg: '#f7fee7',
    iconSvg: SVG_ICONS.volley
  },
  ranger_natures_mend: {
    short: 'Mend',
    bg: '#064e3b',
    bg2: '#10b981',
    rim: '#6ee7b7',
    fg: '#ecfdf5',
    iconSvg: SVG_ICONS.leaf
  },
  ranger_shadowstep: {
    short: 'Focus',
    bg: '#164e63',
    bg2: '#0ea5e9',
    rim: '#7dd3fc',
    fg: '#f0f9ff',
    iconSvg: SVG_ICONS.blink
  }
};

export interface ConsumableTheme {
  bg: string;
  bg2: string;
  rim: string;
  fg: string;
}

export function getConsumableTheme(templateId: string): ConsumableTheme {
  if (templateId === 'health_potion') {
    return { bg: '#7f1d1d', bg2: '#dc2626', rim: '#fca5a5', fg: '#ffe4e6' };
  }
  if (templateId === 'mana_potion') {
    return { bg: '#1e3a8a', bg2: '#2563eb', rim: '#93c5fd', fg: '#e0f2fe' };
  }
  const tpl = ITEM_TEMPLATES[templateId];
  const rarity = tpl?.defaultRarity ?? 'common';
  if (rarity === 'epic') {
    return { bg: '#5e230d', bg2: '#c95e1a', rim: '#f5b041', fg: '#fff3d6' };
  }
  if (rarity === 'rare') {
    return { bg: '#213463', bg2: '#3b6fc2', rim: '#93c5fd', fg: '#e8f4ff' };
  }
  if (rarity === 'uncommon') {
    return { bg: '#194a2d', bg2: '#2d8c52', rim: '#86efac', fg: '#ecfdf5' };
  }
  // Common cooked foods: warm hearth amber-gold!
  return { bg: '#5c3818', bg2: '#b8732e', rim: '#f5cb78', fg: '#fff8e6' };
}

export function getAllBindableConsumables(): AbilityVisual[] {
  const list: AbilityVisual[] = [];
  for (const tpl of Object.values(ITEM_TEMPLATES)) {
    if (tpl.kind !== 'consumable') continue;
    const vis = getAbilityVisual(`item:${tpl.id}`);
    if (vis) list.push(vis);
  }
  return list;
}

export const POTION_VISUALS: Record<string, AbilityVisual> = {
  'item:health_potion': {
    id: 'item:health_potion',
    name: 'Crimson Potion',
    short: 'HP Pot',
    bg: '#7f1d1d',
    bg2: '#dc2626',
    rim: '#fca5a5',
    fg: '#ffe4e6',
    iconSvg: SVG_ICONS.hp_pot,
    isPotion: true,
    itemId: 'health_potion'
  },
  'item:mana_potion': {
    id: 'item:mana_potion',
    name: 'Sapphire Potion',
    short: 'MP Pot',
    bg: '#1e3a8a',
    bg2: '#2563eb',
    rim: '#93c5fd',
    fg: '#e0f2fe',
    iconSvg: SVG_ICONS.mp_pot,
    isPotion: true,
    itemId: 'mana_potion'
  }
};

export function getClassBasicAttackIcon(classId: ClassId): string {
  if (classId === 'knight') return SVG_ICONS.sword;
  if (classId === 'wizard') return SVG_ICONS.fireball;
  return SVG_ICONS.bow;
}

export function getAbilityVisual(entryId: string): AbilityVisual | null {
  if (!entryId) return null;
  if (entryId.startsWith('item:')) {
    const tplId = entryId.slice('item:'.length);
    const tpl = ITEM_TEMPLATES[tplId];
    if (!tpl || tpl.kind !== 'consumable') return null;
    const theme = getConsumableTheme(tplId);
    const spriteSrc = getItemSpriteDataUrl(tplId);
    const shortWords = tpl.name.split(' ');
    const short =
      tplId === 'health_potion'
        ? 'HP Pot'
        : tplId === 'mana_potion'
          ? 'MP Pot'
          : shortWords[shortWords.length - 1].slice(0, 7);
    const rarityCol = tpl.defaultRarity ? RARITY_TABLE[tpl.defaultRarity].color : theme.rim;
    return {
      id: entryId,
      name: tpl.name,
      short,
      bg: theme.bg,
      bg2: theme.bg2,
      rim: tplId === 'health_potion' || tplId === 'mana_potion' ? theme.rim : rarityCol,
      fg: theme.fg,
      iconSvg: `<img src="${spriteSrc}" alt="" class="hud-item-sprite" draggable="false" />`,
      isPotion: true,
      itemId: tplId
    };
  }
  const sp = SPELLS[entryId];
  if (!sp) return null;
  const pal = SPELL_PALETTES[sp.id];
  if (pal) {
    return {
      id: sp.id,
      name: sp.name,
      ...pal
    };
  }
  return {
    id: sp.id,
    name: sp.name,
    short: sp.name.split(' ')[0],
    bg: '#2a221b',
    bg2: sp.color,
    rim: sp.color,
    fg: '#fff8ec',
    iconSvg: SVG_ICONS.bolt
  };
}

export function getPlayerActionBars(player: PlayerState): string[][] {
  if (Array.isArray(player.actionBars) && player.actionBars.length > 0) {
    return player.actionBars.map((bar) => [bar[0] ?? '', bar[1] ?? '', bar[2] ?? '']);
  }
  return [
    [player.equippedSpells[0] ?? '', player.equippedSpells[1] ?? '', player.equippedSpells[2] ?? ''],
    ['', '', '']
  ];
}

export function getPotionQuantity(player: PlayerState, itemId: string): number {
  let total = 0;
  for (const item of player.inventory) {
    if (item.templateId === itemId) total += item.quantity;
  }
  return total;
}
