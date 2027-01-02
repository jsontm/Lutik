import { BASIC_ATTACKS, getConsumableQuickSlotRole, ITEM_TEMPLATES, RARITY_TABLE, SPELLS, type ActiveBuff, type ClassId, type PlayerState } from '@lutik/shared';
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
  shield_circle:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9.2" stroke-dasharray="3.5 2.2"/><path d="M12 5.2L7.2 7.3v3.8c0 3.2 2 6.1 4.8 7 2.8-.9 4.8-3.8 4.8-7V7.3L12 5.2z" fill="currentColor" stroke="none"/></svg>',
  war_banner:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M5 3h2v18H5V3zm3 1h11l-2.6 4.5L19 13H8V4z"/><path d="M11 6.5l1.5 1.8 1.5-1.8 1 2.5h-5l1-2.5z" fill="#fff7d6"/></svg>',
  arcane_brilliance:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2l2.3 6.2L20.5 10.5l-6.2 2.3L12 19l-2.3-6.2L3.5 10.5l6.2-2.3L12 2z"/><circle cx="18.5" cy="5.5" r="1.6" opacity="0.85"/><circle cx="5.5" cy="18.5" r="1.4" opacity="0.75"/></svg>',
  wind_haste:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M3 8h11a3 3 0 1 0-2.6-4.4"/><path d="M2 13h16a2.8 2.8 0 1 1-2.4 4.2"/><path d="M5 18h7"/></svg>',
  hawk_eye:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M2 12s3.8-6 10-6 10 6 10 6-3.8 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="3" fill="currentColor"/><path d="M12 3v2M12 19v2"/></svg>',
  flame_aura:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2c1.2 3.1-.4 5.2-2 6.8-1.6 1.6-3 3.4-3 5.8A5 5 0 0 0 12 20a5 5 0 0 0 5-5.2c0-2.7-1.5-5-3.2-6.8.1 1.8-.6 3.1-1.9 3.7.8-2.4.9-6.2.1-9.7z"/><circle cx="12" cy="15" r="2.2" fill="#fffbeb"/></svg>',
  frost_armor:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2L5 6v6c0 4.6 3 8.7 7 10 4-1.3 7-5.4 7-10V6l-7-4z" opacity="0.38"/><path d="M12 5v14M6.5 9l11 6M17.5 9l-11 6" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/><circle cx="12" cy="12" r="2.4"/></svg>',
  poison:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2.4C12 2.4 5.8 9.6 5.8 14.2a6.2 6.2 0 1 0 12.4 0C18.2 9.6 12 2.4 12 2.4z"/><circle cx="9.8" cy="14.2" r="1.4" fill="#052e16"/><circle cx="14.2" cy="14.2" r="1.4" fill="#052e16"/><path d="M9.6 17.5h4.8" stroke="#052e16" stroke-width="1.6" stroke-linecap="round"/></svg>',
  burn:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12.4 2.2c.8 3.2-1 5.2-2.5 6.8-1.6 1.7-2.7 3.3-2.7 5.5 0 3 2.2 5.3 5.1 5.3 3 0 5.3-2.4 5.3-5.6 0-2.6-1.3-4.8-3-6.5.2 1.8-.6 3.1-2 3.8.9-2.6.8-6.3-.2-9.3z"/><path d="M12.2 13.5c1.2 1.1 1.8 2.2 1.8 3.3a2 2 0 1 1-4 0c0-1.1.7-2.2 2.2-3.3z" fill="#fef08a"/></svg>',
  chill:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1"/><path d="M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5"/></svg>',
  guild_banner:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M5 2h14v13l-7 7-7-7V2z"/><path d="M12 5.5l1.7 3.5 3.8.5-2.8 2.7.7 3.8L12 14.2 8.6 16l.7-3.8-2.8-2.7 3.8-.5L12 5.5z" fill="#fffbeb"/></svg>',
  shrine_frenzy:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M13 2L4 13.5h6L9 22l11-12h-6l-1-8z"/></svg>',
  shrine_fortune:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><circle cx="12" cy="12" r="8.5"/><path d="M12 6.5l1.8 3.6 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6L12 6.5z" fill="#78350f"/></svg>',
  shrine_aegis:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2L4 5.5v5.7c0 5 3.4 9.6 8 10.8 4.6-1.2 8-5.8 8-10.8V5.5L12 2z"/><path d="M11 7h2v4h4v2h-4v4h-2v-4H7v-2h4V7z" fill="#ecfeff"/></svg>',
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
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  pebble:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M14.5 5.5c3 0 5.5 2.4 5.5 5.4 0 3.6-2.9 6.6-6.9 6.6-3.3 0-6.1-2-6.1-5.1 0-3.8 3.6-6.9 7.5-6.9z"/><path d="M12.5 8.5c1.5-.4 3.2.2 4 1.3" stroke="#fff7e6" stroke-width="1.8" stroke-linecap="round" fill="none"/><path d="M3 16l3.5-2M2.5 11.5l3-1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  bash:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19L16 8"/><path d="M13 6l5 5"/><path d="M16 4l4 4-2 2-4-4 2-2z" fill="currentColor"/><path d="M18 14l3 1M15 18l1 3" opacity="0.8"/></svg>',
  stick:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 19.5L11.5 12L14 10.5L19.2 4.8"/><path d="M11.2 12L9.8 7.6" stroke-width="2.1"/><path d="M14.4 10.2L17.4 11.2" stroke-width="1.9"/><path d="M5.5 16.5l2 2M7.6 14.4l2 2" stroke-width="1.8"/></svg>',
  wand:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 19.5L14 10"/><path d="M15.5 4l1.1 2.7 2.9.3-2.2 1.9.7 2.8-2.5-1.5-2.5 1.5.7-2.8-2.2-1.9 2.9-.3L15.5 4z" fill="currentColor"/></svg>',
  slingshot:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20v-7"/><path d="M12 13L6.5 5.5"/><path d="M12 13l5.5-7.5"/><path d="M7.5 6.5c2 2.4 7 2.4 9 0" stroke-width="1.8"/><circle cx="12" cy="8.2" r="2.2" fill="currentColor" stroke="none"/></svg>',
  fist:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><rect x="4" y="6" width="3.4" height="6.2" rx="1.5"/><rect x="7.8" y="4.8" width="3.6" height="7.4" rx="1.6"/><rect x="11.8" y="5.1" width="3.6" height="7.1" rx="1.6"/><rect x="15.8" y="6.2" width="3.4" height="6.0" rx="1.5"/><path d="M4.2 11.4h14.8v4.1c0 2.7-2.2 4.7-5 4.7H9.6c-2.6 0-4.6-1.7-5.1-4.1l-.3-4.7z"/><path d="M5.4 13.6h8.2a1.7 1.7 0 0 1 0 3.4H8.6" fill="none" stroke="#451a03" stroke-width="1.8" stroke-linecap="round"/><path d="M7.6 6.2v5.4M11.6 5.4v6.2M15.6 6.2v5.4" stroke="#451a03" stroke-width="1.25" stroke-linecap="round"/></svg>',
  starfall_stars:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M20 3l-6 6M15 2l-4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M9.5 7.5l1.6 3.7 3.9 1.6-3.9 1.6-1.6 3.7-1.6-3.7-3.9-1.6 3.9-1.6 1.6-3.7z"/><path d="M17.5 13l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1z" opacity="0.88"/></svg>',
  mana_well:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><polygon points="12 2.5 20 16.5 4 16.5"/><polygon points="12 21.5 4 7.5 20 7.5"/><circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none"/></svg>',
  cinder_sunburst:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 1.8l2 5.4 5.4-2-2 5.4 5.4 2-5.4 2 2 5.4-5.4-2-2 5.4-2-5.4-5.4 2 2-5.4-5.4-2 5.4-2-2-5.4 5.4 2 2-5.4z"/><circle cx="12" cy="12" r="3.4" fill="#fffbeb"/></svg>',
  blizzard_storm:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M7 2.5L4.5 11h4.5L7 2.5zM14 4L11 14.5h5L14 4zM19.5 7.5L17 16h4.2L19.5 7.5z"/><path d="M3 18.5c3-1.4 6-1.4 9 0s6 1.4 9 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  ice_lance:
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M21 3l-6.5 11-2.5-2.5L21 3z"/><path d="M21 3l-11 6.5 2.5 2.5L21 3z" opacity="0.72"/><path d="M3 21l8.8-8.8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M6.5 13.5l4 4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>'
};

const SPELL_PALETTES: Record<string, Omit<AbilityVisual, 'id' | 'name'>> = {
  // === Universal Beginner Starter Abilities (Lv.1–9+) ===
  beginner_pebble_toss: {
    short: 'Pebble',
    bg: '#44403c',
    bg2: '#78716c',
    rim: '#e7e5e4',
    fg: '#fafaf9',
    iconSvg: SVG_ICONS.pebble
  },
  beginner_nimble_step: {
    short: 'Step',
    bg: '#134e4a',
    bg2: '#0d9488',
    rim: '#99f6e4',
    fg: '#f0fdfa',
    iconSvg: SVG_ICONS.roll
  },
  beginner_quick_patch: {
    short: 'Patch',
    bg: '#14532d',
    bg2: '#22c55e',
    rim: '#bbf7d0',
    fg: '#f0fdf4',
    iconSvg: SVG_ICONS.leaf
  },
  beginner_wild_swing: {
    short: 'Bash',
    bg: '#78350f',
    bg2: '#d97706',
    rim: '#fde68a',
    fg: '#fffbeb',
    iconSvg: SVG_ICONS.bash
  },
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
  knight_circle_of_protection: {
    short: 'Circle',
    bg: '#713f12',
    bg2: '#ca8a04',
    rim: '#fef08a',
    fg: '#fefce8',
    iconSvg: SVG_ICONS.shield_circle
  },
  knight_war_cry: {
    short: 'War Cry',
    bg: '#7c2d12',
    bg2: '#f97316',
    rim: '#fed7aa',
    fg: '#fff7ed',
    iconSvg: SVG_ICONS.war_banner
  },
  knight_lance_flurry: {
    short: 'Flurry',
    bg: '#1e3a8a',
    bg2: '#38bdf8',
    rim: '#bae6fd',
    fg: '#f0f9ff',
    iconSvg: SVG_ICONS.sword
  },
  knight_crushing_breaker: {
    short: 'Breaker',
    bg: '#7c2d12',
    bg2: '#ea580c',
    rim: '#fed7aa',
    fg: '#fff7ed',
    iconSvg: SVG_ICONS.bash
  },
  paladin_holy_smite: {
    short: 'Smite',
    bg: '#713f12',
    bg2: '#facc15',
    rim: '#fef9c3',
    fg: '#fffbeb',
    iconSvg: SVG_ICONS.cross
  },
  paladin_divine_aegis: {
    short: 'Sanctuary',
    bg: '#854d0e',
    bg2: '#eab308',
    rim: '#fef08a',
    fg: '#fefce8',
    iconSvg: SVG_ICONS.shield_circle
  },
  paladin_aegis_consecration: {
    short: 'Purify',
    bg: '#713f12',
    bg2: '#facc15',
    rim: '#fef9c3',
    fg: '#fffbeb',
    iconSvg: SVG_ICONS.shrine_aegis
  },
  berserker_bloodlust: {
    short: 'Frenzy',
    bg: '#7f1d1d',
    bg2: '#dc2626',
    rim: '#fca5a5',
    fg: '#fef2f2',
    iconSvg: SVG_ICONS.flame_aura
  },
  berserker_whirlwind: {
    short: 'Whirl',
    bg: '#991b1b',
    bg2: '#ef4444',
    rim: '#fecaca',
    fg: '#fef2f2',
    iconSvg: SVG_ICONS.cleave
  },
  berserker_crimson_rend: {
    short: 'Rend',
    bg: '#7f1d1d',
    bg2: '#dc2626',
    rim: '#fecaca',
    fg: '#fef2f2',
    iconSvg: SVG_ICONS.sword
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
  wizard_arcane_brilliance: {
    short: 'Brilliance',
    bg: '#312e81',
    bg2: '#818cf8',
    rim: '#c7d2fe',
    fg: '#eef2ff',
    iconSvg: SVG_ICONS.arcane_brilliance
  },
  wizard_starfall: {
    short: 'Starfall',
    bg: '#3b0764',
    bg2: '#c084fc',
    rim: '#fde68a',
    fg: '#fffbeb',
    iconSvg: SVG_ICONS.starfall_stars
  },
  wizard_mana_well: {
    short: 'Well',
    bg: '#4c1d95',
    bg2: '#8b5cf6',
    rim: '#a5f3fc',
    fg: '#f5f3ff',
    iconSvg: SVG_ICONS.mana_well
  },
  pyro_inferno_meteor: {
    short: 'Meteor',
    bg: '#7c2d12',
    bg2: '#ea580c',
    rim: '#fdba74',
    fg: '#fff7ed',
    iconSvg: SVG_ICONS.meteor
  },
  pyro_flame_aura: {
    short: 'Mantle',
    bg: '#9a3412',
    bg2: '#f97316',
    rim: '#fed7aa',
    fg: '#fff7ed',
    iconSvg: SVG_ICONS.flame_aura
  },
  pyro_cinder_nova: {
    short: 'Nova',
    bg: '#7f1d1d',
    bg2: '#f97316',
    rim: '#fef08a',
    fg: '#fff7ed',
    iconSvg: SVG_ICONS.cinder_sunburst
  },
  cryo_glacial_blizzard: {
    short: 'Blizzard',
    bg: '#0c4a6e',
    bg2: '#0284c7',
    rim: '#bae6fd',
    fg: '#f0f9ff',
    iconSvg: SVG_ICONS.blizzard_storm
  },
  cryo_frost_armor: {
    short: 'Glacier',
    bg: '#164e63',
    bg2: '#38bdf8',
    rim: '#bae6fd',
    fg: '#f0f9ff',
    iconSvg: SVG_ICONS.frost_armor
  },
  cryo_shatter_lance: {
    short: 'Lance',
    bg: '#075985',
    bg2: '#38bdf8',
    rim: '#e0f2fe',
    fg: '#f0f9ff',
    iconSvg: SVG_ICONS.ice_lance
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
  ranger_thorn_rain: {
    short: 'Thorns',
    bg: '#3f6212',
    bg2: '#65a30d',
    rim: '#bef264',
    fg: '#f7fee7',
    iconSvg: SVG_ICONS.volley
  },
  ranger_wind_haste: {
    short: 'Haste',
    bg: '#065f46',
    bg2: '#10b981',
    rim: '#6ee7b7',
    fg: '#ecfdf5',
    iconSvg: SVG_ICONS.wind_haste
  },
  ranger_shadowstep: {
    short: 'Focus',
    bg: '#164e63',
    bg2: '#0ea5e9',
    rim: '#7dd3fc',
    fg: '#f0f9ff',
    iconSvg: SVG_ICONS.hawk_eye
  },
  sniper_deadeye_shot: {
    short: 'Snipe',
    bg: '#365314',
    bg2: '#65a30d',
    rim: '#d9f99d',
    fg: '#f7fee7',
    iconSvg: SVG_ICONS.arrow
  },
  sniper_eagle_eye: {
    short: 'Sharp Eye',
    bg: '#3f6212',
    bg2: '#84cc16',
    rim: '#ecfccb',
    fg: '#f7fee7',
    iconSvg: SVG_ICONS.hawk_eye
  },
  sniper_marked_barrage: {
    short: 'Mark',
    bg: '#365314',
    bg2: '#a3e635',
    rim: '#ecfccb',
    fg: '#f7fee7',
    iconSvg: SVG_ICONS.hawk_eye
  },
  warden_venom_barrage: {
    short: 'Barrage',
    bg: '#14532d',
    bg2: '#22c55e',
    rim: '#bbf7d0',
    fg: '#f0fdf4',
    iconSvg: SVG_ICONS.volley
  },
  warden_shadow_veil: {
    short: 'Veil',
    bg: '#134e4a',
    bg2: '#0d9488',
    rim: '#99f6e4',
    fg: '#f0fdfa',
    iconSvg: SVG_ICONS.wind_haste
  },
  warden_eclipse_snare: {
    short: 'Snare',
    bg: '#064e3b',
    bg2: '#10b981',
    rim: '#6ee7b7',
    fg: '#ecfdf5',
    iconSvg: SVG_ICONS.leaf
  },
  // === 3rd Job Awakened Abilities (Lv.70+) ===
  templar_solar_hammerfall: {
    short: 'Solar Hammerfall',
    bg: '#713f12',
    bg2: '#facc15',
    rim: '#fef9c3',
    fg: '#422006',
    iconSvg: SVG_ICONS.bash
  },
  templar_sanctuary_dome: {
    short: 'Sanctuary Dome',
    bg: '#854d0e',
    bg2: '#fde047',
    rim: '#fefce8',
    fg: '#422006',
    iconSvg: SVG_ICONS.shield_circle
  },
  warlord_sunder_earth: {
    short: 'Sunder Earth',
    bg: '#7f1d1d',
    bg2: '#f43f5e',
    rim: '#fecdd3',
    fg: '#fff1f2',
    iconSvg: SVG_ICONS.cleave
  },
  warlord_avatar_of_fury: {
    short: 'Avatar of Fury',
    bg: '#881337',
    bg2: '#fb7185',
    rim: '#ffe4e6',
    fg: '#fff1f2',
    iconSvg: SVG_ICONS.flame_aura
  },
  fire_supernova_pillar: {
    short: 'Supernova Pillar',
    bg: '#7c2d12',
    bg2: '#fb923c',
    rim: '#ffedd5',
    fg: '#fff7ed',
    iconSvg: SVG_ICONS.meteor
  },
  fire_solar_singularity: {
    short: 'Solar Singularity',
    bg: '#9a3412',
    bg2: '#f97316',
    rim: '#fef08a',
    fg: '#fffbeb',
    iconSvg: SVG_ICONS.fireball
  },
  ice_absolute_zero_lance: {
    short: 'Absolute Zero Lance',
    bg: '#0c4a6e',
    bg2: '#38bdf8',
    rim: '#e0f2fe',
    fg: '#f0f9ff',
    iconSvg: SVG_ICONS.bolt
  },
  ice_rime_tempest: {
    short: 'Rime Tempest',
    bg: '#155e75',
    bg2: '#7dd3fc',
    rim: '#f0f9ff',
    fg: '#082f49',
    iconSvg: SVG_ICONS.frost
  },
  marksman_piercing_starbolt: {
    short: 'Piercing Starbolt',
    bg: '#365314',
    bg2: '#bef264',
    rim: '#f7fee7',
    fg: '#1a2e05',
    iconSvg: SVG_ICONS.arrow
  },
  marksman_true_sight_volley: {
    short: 'True-Sight Volley',
    bg: '#3f6212',
    bg2: '#a3e635',
    rim: '#ecfccb',
    fg: '#1a2e05',
    iconSvg: SVG_ICONS.hawk_eye
  },
  pathfinder_blightstorm_arrows: {
    short: 'Blightstorm Arrows',
    bg: '#115e59',
    bg2: '#2dd4bf',
    rim: '#ccfbf1',
    fg: '#042f2e',
    iconSvg: SVG_ICONS.poison
  },
  pathfinder_gale_banner: {
    short: 'Gale Banner',
    bg: '#065f46',
    bg2: '#14b8a6',
    rim: '#99f6e4',
    fg: '#f0fdfa',
    iconSvg: SVG_ICONS.war_banner
  }
};

export interface StatusEffectVisual {
  svgHtml: string;
  color: string;
  bg: string;
  isDebuff: boolean;
}

export function getStatusEffectVisual(buff: ActiveBuff): StatusEffectVisual {
  const isDebuff = buff.kind === 'debuff';
  if (buff.icon) {
    return {
      svgHtml: `<img src="${getItemSpriteDataUrl(buff.icon)}" alt="" class="status-sprite-img" draggable="false" />`,
      color: isDebuff ? '#f87171' : '#fcd34d',
      bg: isDebuff ? 'rgba(127, 29, 29, 0.85)' : 'rgba(66, 44, 18, 0.88)',
      isDebuff
    };
  }
  const key = buff.iconKey ?? '';
  if (buff.id === 'perfect_counter') {
    if (key === 'shield') {
      return { svgHtml: SVG_ICONS.shield_circle, color: '#fde047', bg: 'rgba(84, 58, 12, 0.94)', isDebuff: false };
    }
    return { svgHtml: SVG_ICONS.wind_haste, color: '#38bdf8', bg: 'rgba(12, 54, 78, 0.94)', isDebuff: false };
  }
  if (key === 'poison' || buff.id.includes('poison')) {
    return { svgHtml: SVG_ICONS.poison, color: '#4ade80', bg: 'rgba(12, 46, 24, 0.9)', isDebuff: true };
  }
  if (key === 'bleed' || buff.id.includes('bleed')) {
    return { svgHtml: SVG_ICONS.poison, color: '#f87171', bg: 'rgba(84, 14, 22, 0.92)', isDebuff: true };
  }
  if (key === 'burn' || buff.id.includes('burn')) {
    return { svgHtml: SVG_ICONS.burn, color: '#fb923c', bg: 'rgba(68, 22, 12, 0.9)', isDebuff: true };
  }
  if (key === 'chill' || buff.id.includes('chill')) {
    return { svgHtml: SVG_ICONS.chill, color: '#38bdf8', bg: 'rgba(12, 42, 66, 0.9)', isDebuff: true };
  }
  if (buff.id === 'knight_shield_block_active') {
    if (key === 'shield_riposte') {
      return { svgHtml: SVG_ICONS.shield, color: '#facc15', bg: 'rgba(84, 58, 12, 0.94)', isDebuff: false };
    }
    if (key === 'shield_ward') {
      return { svgHtml: SVG_ICONS.shield, color: '#6ee7b7', bg: 'rgba(10, 56, 42, 0.94)', isDebuff: false };
    }
    return { svgHtml: SVG_ICONS.shield, color: '#6bb8ff', bg: 'rgba(14, 44, 78, 0.94)', isDebuff: false };
  }

  // Match exact spell visual palette whenever a buff originates from a player ability!
  const spellPal = SPELL_PALETTES[buff.id];
  if (spellPal) {
    return {
      svgHtml: spellPal.iconSvg,
      color: spellPal.rim,
      bg: spellPal.bg,
      isDebuff
    };
  }

  // Dedicated crisp emblems for rune mutator, aspect, and sanctuary passives/procs
  if (buff.id === 'fleet_footwork') {
    return { svgHtml: SVG_ICONS.roll, color: '#5eead4', bg: 'rgba(15, 62, 58, 0.92)', isDebuff: false };
  }
  if (buff.id === 'ambush_reload') {
    return { svgHtml: SVG_ICONS.hawk_eye, color: '#bef264', bg: 'rgba(42, 60, 16, 0.92)', isDebuff: false };
  }
  if (buff.id === 'phase_surge') {
    return { svgHtml: SVG_ICONS.blink, color: '#d8b4fe', bg: 'rgba(59, 18, 92, 0.92)', isDebuff: false };
  }
  if (buff.id === 'purity_ward' || buff.id === 'buff_purity_ward') {
    return { svgHtml: SVG_ICONS.shield_circle, color: '#fef08a', bg: 'rgba(72, 54, 14, 0.92)', isDebuff: false };
  }
  if (buff.id === 'slayer_rush') {
    return { svgHtml: SVG_ICONS.sword, color: '#fb7185', bg: 'rgba(84, 18, 32, 0.92)', isDebuff: false };
  }
  if (buff.id === 'sanctuary_grace' || buff.id.includes('sanctuary')) {
    return { svgHtml: SVG_ICONS.shrine_aegis, color: '#fef08a', bg: 'rgba(72, 52, 16, 0.92)', isDebuff: false };
  }

  if (buff.id === 'tank_taunt_resolve') {
    return { svgHtml: SVG_ICONS.shield, color: '#fb923c', bg: 'rgba(88, 34, 14, 0.92)', isDebuff: false };
  }
  if (key === 'shield_circle') {
    return { svgHtml: SVG_ICONS.shield_circle, color: '#fde047', bg: 'rgba(72, 50, 12, 0.9)', isDebuff: false };
  }
  if (key === 'war_banner') {
    return { svgHtml: SVG_ICONS.war_banner, color: '#fb923c', bg: 'rgba(78, 34, 14, 0.9)', isDebuff: false };
  }
  if (key === 'arcane_brilliance') {
    return { svgHtml: SVG_ICONS.arcane_brilliance, color: '#a5b4fc', bg: 'rgba(38, 32, 86, 0.9)', isDebuff: false };
  }
  if (key === 'wind_haste' || key === 'wind' || key === 'dash') {
    return { svgHtml: SVG_ICONS.wind_haste, color: '#34d399', bg: 'rgba(10, 56, 42, 0.9)', isDebuff: false };
  }
  if (key === 'hawk_eye') {
    return { svgHtml: SVG_ICONS.hawk_eye, color: '#bef264', bg: 'rgba(42, 60, 16, 0.9)', isDebuff: false };
  }
  if (key === 'flame_aura') {
    return { svgHtml: SVG_ICONS.flame_aura, color: '#fb923c', bg: 'rgba(84, 24, 14, 0.9)', isDebuff: false };
  }
  if (key === 'frost_armor') {
    return { svgHtml: SVG_ICONS.frost_armor, color: '#7dd3fc', bg: 'rgba(14, 48, 72, 0.9)', isDebuff: false };
  }
  if (key === 'guild_banner') {
    return { svgHtml: SVG_ICONS.guild_banner, color: '#f59e0b', bg: 'rgba(68, 42, 12, 0.9)', isDebuff: false };
  }
  if (key === 'shrine_frenzy') {
    return { svgHtml: SVG_ICONS.shrine_frenzy, color: '#f87171', bg: 'rgba(76, 20, 20, 0.9)', isDebuff: false };
  }
  if (key === 'shrine_fortune') {
    return { svgHtml: SVG_ICONS.shrine_fortune, color: '#facc15', bg: 'rgba(72, 50, 12, 0.9)', isDebuff: false };
  }
  if (key === 'shrine_aegis') {
    return { svgHtml: SVG_ICONS.shrine_aegis, color: '#60a5fa', bg: 'rgba(18, 44, 82, 0.9)', isDebuff: false };
  }
  if (key === 'heal' || key === 'bandage' || key === 'leaf') {
    return { svgHtml: SVG_ICONS.leaf, color: '#4ade80', bg: 'rgba(16, 62, 34, 0.92)', isDebuff: false };
  }
  if (key === 'cross' || key === 'mend') {
    return { svgHtml: SVG_ICONS.cross, color: '#86efac', bg: 'rgba(16, 62, 38, 0.92)', isDebuff: false };
  }
  if (key === 'shield' || key === 'shield_wall') {
    return { svgHtml: SVG_ICONS.shield, color: '#60a5fa', bg: 'rgba(18, 44, 82, 0.92)', isDebuff: false };
  }
  const byIcon = (SVG_ICONS as Record<string, string | undefined>)[key];
  if (byIcon) {
    return {
      svgHtml: byIcon,
      color: isDebuff ? '#f87171' : '#fcd34d',
      bg: isDebuff ? 'rgba(92, 22, 22, 0.9)' : 'rgba(34, 46, 72, 0.9)',
      isDebuff
    };
  }
  return {
    svgHtml: SVG_ICONS.arcane_brilliance,
    color: isDebuff ? '#f87171' : '#fcd34d',
    bg: isDebuff ? 'rgba(92, 22, 22, 0.9)' : 'rgba(42, 46, 72, 0.9)',
    isDebuff
  };
}

function getBuffSortTier(buff: ActiveBuff): number {
  if (buff.kind === 'debuff') return 3;
  if (buff.id === 'knight_shield_block_active') return 2;
  if (
    buff.icon ||
    buff.id.startsWith('aura_') ||
    buff.id.startsWith('party_') ||
    buff.id.startsWith('self_') ||
    buff.id.startsWith('shrine_') ||
    buff.id.startsWith('guild_')
  ) {
    return 0;
  }
  return 1;
}

/**
 * Keeps active buffs/passives in a calm, deterministic left-to-right order:
 * persistent auras/party/food buffs -> short combat buffs & procs -> active Shield Block -> debuffs,
 * alphabetically by ID within each tier. Never depends on ticking remaining time so icons never jump mid-countdown!
 */
export function sortActiveBuffsStably(buffs: ActiveBuff[], _nowMs?: number): ActiveBuff[] {
  return [...buffs].sort((a, b) => {
    const tierDiff = getBuffSortTier(a) - getBuffSortTier(b);
    if (tierDiff !== 0) return tierDiff;
    return a.id.localeCompare(b.id);
  });
}

export interface ConsumableTheme {
  bg: string;
  bg2: string;
  rim: string;
  fg: string;
}

export function getConsumableTheme(templateId: string, slotHint?: 'hp' | 'mp'): ConsumableTheme {
  if (!templateId) {
    return slotHint === 'mp'
      ? { bg: '#162447', bg2: '#233b72', rim: '#7aa7e6', fg: '#dbeafe' }
      : { bg: '#3e2716', bg2: '#6b4222', rim: '#dfb473', fg: '#fef3c7' };
  }
  if (templateId === 'health_potion' || templateId === 'greater_health_potion' || templateId === 'supreme_health_potion') {
    return { bg: '#7f1d1d', bg2: '#dc2626', rim: '#fca5a5', fg: '#ffe4e6' };
  }
  if (templateId === 'mana_potion' || templateId === 'greater_mana_potion' || templateId === 'supreme_mana_potion') {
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
    const role = getConsumableQuickSlotRole(tpl.id);
    if (role !== 'food_hp' && role !== 'mp_potion') continue;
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
  const legacyMove = Array.isArray(player.movementSlots)
    ? [player.movementSlots[0] ?? '', player.movementSlots[1] ?? '']
    : ['', ''];
  if (Array.isArray(player.actionBars) && player.actionBars.length > 0) {
    return player.actionBars.map((bar, barIdx) => {
      const isLegacy3 = bar.length <= 3;
      const copyLegacyRight = isLegacy3 && (barIdx === 0 || bar.some((v) => Boolean(v)));
      return [
        bar[0] ?? '',
        bar[1] ?? '',
        bar[2] ?? '',
        copyLegacyRight ? legacyMove[0] : (bar[3] ?? ''),
        copyLegacyRight ? legacyMove[1] : (bar[4] ?? '')
      ];
    });
  }
  return [
    [
      player.equippedSpells[0] ?? '',
      player.equippedSpells[1] ?? '',
      player.equippedSpells[2] ?? '',
      player.equippedSpells[3] ?? legacyMove[0],
      player.equippedSpells[4] ?? legacyMove[1]
    ],
    ['', '', '', '', '']
  ];
}

export function getPotionQuantity(player: PlayerState, itemId: string): number {
  let total = 0;
  for (const item of player.inventory) {
    if (item.templateId === itemId) total += item.quantity;
  }
  return total;
}

export interface SkillNodeVisual {
  short: string;
  bg: string;
  bg2: string;
  rim: string;
  fg: string;
  iconSvg: string;
}

const TREE_NODE_SVGS = {
  // Knight - Vanguard
  sovereign_cleaver:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h16"/><path d="M14 7l6 5-6 5"/><path d="M6 8l3 4-3 4" opacity="0.72"/><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/></svg>',
  solar_slam:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><circle cx="12" cy="12" r="4.4"/><path d="M12 2v3.6M12 18.4V22M2 12h3.6M18.4 12H22M4.9 4.9l2.6 2.6M16.5 16.5l2.6 2.6M19.1 4.9l-2.6 2.6M7.5 16.5l-2.6 2.6" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/><circle cx="12" cy="12" r="2" fill="#fff7d6"/></svg>',
  titans_might:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M6 4l6-1.8L18 4l2 4.5-2.6 2.4L16.8 20H7.2L6.6 10.9 4 8.5 6 4z"/><path d="M9.5 8h5l-.8 7.5h-3.4L9.5 8z" fill="#451a03" opacity="0.48"/><path d="M12 6.5v10" stroke="#fef3c7" stroke-width="1.5" stroke-linecap="round"/></svg>',
  // Knight - Bastion
  thorn_riposte:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 3L4.5 5.8v4.8c0 4.2 2.7 7.9 6.5 9.1 3.8-1.2 6.5-4.9 6.5-9.1V5.8L11 3z" fill="currentColor" fill-opacity="0.28"/><path d="M11 13l9-8"/><path d="M15.5 5H20v4.5"/><path d="M8.5 10.5l5 5"/></svg>',
  sanctuary_ward:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 2.5L4.5 5.8v5.4c0 4.8 3.2 9.1 7.5 10.3 4.3-1.2 7.5-5.5 7.5-10.3V5.8L12 2.5z" opacity="0.32"/><path d="M12 2.5L4.5 5.8v5.4c0 4.8 3.2 9.1 7.5 10.3 4.3-1.2 7.5-5.5 7.5-10.3V5.8L12 2.5z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10.7 7.5h2.6v3.2h3.2v2.6h-3.2v3.2h-2.6v-3.2H7.5v-2.6h3.2V7.5z"/></svg>',
  ironwall_discipline:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M4 5h3v3h3V5h4v3h3V5h3v15H4V5z"/><rect x="9.5" y="13" width="5" height="7" rx="2.5" fill="#172554"/><path d="M4 11h16" stroke="#1e3a8a" stroke-width="1.5"/></svg>',
  // Knight - Zeal
  tempest_360:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M19.5 11A7.5 7.5 0 0 0 6.2 6.8"/><path d="M5.5 4.5l.5 3.3 3.2-.5"/><path d="M4.5 13a7.5 7.5 0 0 0 13.3 4.2"/><path d="M18.5 19.5l-.5-3.3-3.2.5"/><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none"/></svg>',
  bloodletter:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 2.5C12 2.5 5.8 9.8 5.8 14.3a6.2 6.2 0 1 0 12.4 0C18.2 9.8 12 2.5 12 2.5z"/><path d="M9.6 15.2c0-1.6.9-3.2 2.4-4.7 1.5 1.5 2.4 3.1 2.4 4.7a2.4 2.4 0 1 1-4.8 0z" fill="#fef2f2" opacity="0.45"/><path d="M15.8 6.2l4-3.2-2.6 4.6" fill="none" stroke="#fecaca" stroke-width="1.8" stroke-linecap="round"/></svg>',
  crusaders_zeal:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M4 16l2-8 4 3.5L12 5l2 6.5L18 8l2 8H4z"/><rect x="5" y="17.5" width="14" height="2.6" rx="1"/><circle cx="12" cy="12.5" r="1.4" fill="#78350f"/></svg>',
  // Wizard - Arcana
  arcane_twinbolt:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M9.5 2L3.5 12.5H8L7 21l7-10.5H9.5V2z"/><path d="M17.5 3l-5.5 9.5h4.2L15.2 22 21.5 12h-4.2l.2-9z" opacity="0.82"/></svg>',
  inferno_lance:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 20.5L17 7"/><path d="M12 5.5c2.2-.3 5-.2 7.5-1.5-1.3 2.5-1.2 5.3-1.5 7.5l-6-6z" fill="currentColor"/><path d="M5 13.5l5.5 5.5" opacity="0.7"/><circle cx="16.2" cy="7.8" r="1.5" fill="#fffbeb" stroke="none"/></svg>',
  spellweaver:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><polygon points="12 2.5 14.8 9.2 21.5 12 14.8 14.8 12 21.5 9.2 14.8 2.5 12 9.2 9.2" fill="currentColor" fill-opacity="0.28"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>',
  // Wizard - Rime
  glacial_barrage:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><polygon points="12 2 14.8 10 12 14.5 9.2 10"/><polygon points="6 6.5 8.5 14 6 18 3.5 14" opacity="0.82"/><polygon points="18 6.5 20.5 14 18 18 15.5 14" opacity="0.82"/><path d="M12 16v6M6 19.5v2.5M18 19.5v2.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  rime_aegis:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 20 6.8 20 17.2 12 22 4 17.2 4 6.8" fill="currentColor" fill-opacity="0.25"/><path d="M12 6.5v11M7.5 9.5l9 5M16.5 9.5l-9 5" stroke-width="1.8" stroke-linecap="round"/></svg>',
  astral_manafont:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M6 11h12l-1.5 6.5a3.5 3.5 0 0 1-3.4 2.7h-2.2a3.5 3.5 0 0 1-3.4-2.7L6 11z"/><path d="M12 3c1.6 2 2.4 3.5 2.4 4.8a2.4 2.4 0 1 1-4.8 0C9.6 6.5 10.4 5 12 3z"/><path d="M7.5 8.5c-.8-1.2-.5-2.6.8-3.5M16.5 8.5c.8-1.2.5-2.6-.8-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  // Wizard - Phase
  frost_decoy:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><circle cx="12" cy="6.5" r="2.8"/><path d="M7 18.5c.4-4 2.3-6.5 5-6.5s4.6 2.5 5 6.5H7z" opacity="0.45"/><path d="M12 11.5v9M8 15.5l8 3M16 15.5l-8 3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  phase_surge:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 2l2 6.5L20.5 7 15.8 12l4.7 5-6.5-1.5L12 22l-2-6.5L3.5 17l4.7-5L3.5 7 10 8.5 12 2z"/><circle cx="12" cy="12" r="2.6" fill="#faf5ff"/></svg>',
  astral_focus:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2.5 12s3.8-5.5 9.5-5.5 9.5 5.5 9.5 5.5-3.8 5.5-9.5 5.5-9.5-5.5-9.5-5.5z" fill="currentColor" fill-opacity="0.22"/><circle cx="12" cy="12" r="3" fill="currentColor"/><path d="M12 2.5v2.2M12 19.3v2.2M4.5 5.5l1.6 1.6M19.5 5.5l-1.6 1.6"/></svg>',
  // Ranger - Marksman
  railshot:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>',
  splinterburst:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M12 3l1.6 5.4L19 6l-3.8 4.8L21 13l-5.6 1.2L17 20l-5-3.8L7 20l1.6-5.8L3 13l5.8-2.2L5 6l5.4 2.4L12 3z" fill="currentColor" fill-opacity="0.3"/><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none"/></svg>',
  // Ranger - Tempest
  seven_arrow_storm:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V4M9.5 6.5L12 4l2.5 2.5"/><path d="M12 20L5 6.5M4.5 9.5L5 6.5l3 .6"/><path d="M12 20l7-13.5M16 7.1l3-.6.5 3"/><path d="M12 20L3 13M12 20l9-7" opacity="0.68"/></svg>',
  focused_hail:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19L19 4M13.5 4H19v5.5"/><path d="M3 13.5L12.5 4" opacity="0.72"/><path d="M10.5 21L20 11.5" opacity="0.72"/></svg>',
  quicksilver_draw:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M3 8h10a3 3 0 1 0-2.5-4.5"/><path d="M2 13h15a2.8 2.8 0 1 1-2.4 4.2"/><path d="M15 9l5 3-5 3" fill="currentColor" stroke="none"/></svg>',
  // Ranger - Wildcraft
  ambush_reload:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4a8 8 0 1 0 7.4 11"/><path d="M19.5 9.5V15H14"/><path d="M9.5 14.5l5.5-5.5M11.5 9H15v3.5"/></svg>',
  thorn_caltrops:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><polygon points="12 3 14.2 9.5 20.5 11.5 14.2 13.5 12 20 9.8 13.5 3.5 11.5 9.8 9.5"/><circle cx="12" cy="11.5" r="2.2" fill="#052e16"/><path d="M6 5l2.5 2.5M18 5l-2.5 2.5M6 18l2.5-2.5M18 18l-2.5-2.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  predators_vigor:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 20.5S4 15.2 4 9.5A4.6 4.6 0 0 1 12 6.4a4.6 4.6 0 0 1 8 3.1c0 5.7-8 11-8 11z"/><path d="M8.5 10.5l2 3.5 1.5-2.2 1.5 2.2 2-3.5" fill="none" stroke="#052e16" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};

const SKILL_NODE_VISUALS: Record<string, SkillNodeVisual> = {
  // ==================== STARTER / BEGINNER ====================
  bg_pebble_mastery: { short: 'Pebble', bg: '#44403c', bg2: '#78716c', rim: '#e7e5e4', fg: '#fafaf9', iconSvg: SVG_ICONS.pebble },
  bg_mut_pebble_skip: { short: 'Skip', bg: '#292524', bg2: '#a8a29e', rim: '#f5f5f4', fg: '#ffffff', iconSvg: SVG_ICONS.arrow },
  bg_mut_pebble_heavy: { short: 'Cobble', bg: '#78350f', bg2: '#d97706', rim: '#fde68a', fg: '#fffbeb', iconSvg: TREE_NODE_SVGS.solar_slam },
  bg_pass_pebble: { short: 'Aim', bg: '#3f3f46', bg2: '#a1a1aa', rim: '#e4e4e7', fg: '#fafafa', iconSvg: SVG_ICONS.hawk_eye },

  bg_step_mastery: { short: 'Step', bg: '#134e4a', bg2: '#0d9488', rim: '#99f6e4', fg: '#f0fdfa', iconSvg: SVG_ICONS.roll },
  bg_mut_step_swift: { short: 'Fleet', bg: '#065f46', bg2: '#10b981', rim: '#a7f3d0', fg: '#ecfdf5', iconSvg: SVG_ICONS.wind_haste },
  bg_mut_step_guard: { short: 'Guard', bg: '#1e3a8a', bg2: '#3b82f6', rim: '#bfdbfe', fg: '#eff6ff', iconSvg: SVG_ICONS.shield },
  bg_pass_step: { short: 'Runner', bg: '#064e3b', bg2: '#34d399', rim: '#d1fae5', fg: '#ecfdf5', iconSvg: TREE_NODE_SVGS.quicksilver_draw },

  bg_patch_mastery: { short: 'Patch', bg: '#14532d', bg2: '#22c55e', rim: '#bbf7d0', fg: '#f0fdf4', iconSvg: SVG_ICONS.cross },
  bg_mut_patch_shield: { short: 'Bandage', bg: '#065f46', bg2: '#10b981', rim: '#a7f3d0', fg: '#ecfdf5', iconSvg: TREE_NODE_SVGS.sanctuary_ward },
  bg_mut_patch_mana: { short: 'Breath', bg: '#1e3a8a', bg2: '#38bdf8', rim: '#bae6fd', fg: '#f0f9ff', iconSvg: SVG_ICONS.mp_pot },
  bg_pass_patch: { short: 'Spirit', bg: '#166534', bg2: '#4ade80', rim: '#dcfce7', fg: '#f0fdf4', iconSvg: TREE_NODE_SVGS.predators_vigor },

  bg_bash_mastery: { short: 'Bash', bg: '#78350f', bg2: '#d97706', rim: '#fde68a', fg: '#fffbeb', iconSvg: SVG_ICONS.bash },
  bg_mut_bash_wide: { short: 'Spin', bg: '#9a3412', bg2: '#f97316', rim: '#fed7aa', fg: '#fff7ed', iconSvg: TREE_NODE_SVGS.tempest_360 },
  bg_mut_bash_crushing: { short: 'Bonk', bg: '#7f1d1d', bg2: '#ef4444', rim: '#fecaca', fg: '#fef2f2', iconSvg: SVG_ICONS.cleave },
  bg_pass_bash: { short: 'Grit', bg: '#5c3409', bg2: '#b45309', rim: '#fcd34d', fg: '#fffbeb', iconSvg: TREE_NODE_SVGS.titans_might },

  // ==================== KNIGHT 1ST JOB ====================
  kn_aegis_mastery: { short: 'Aegis', bg: '#78350f', bg2: '#d97706', rim: '#fcd34d', fg: '#fffbeb', iconSvg: SVG_ICONS.wave },
  kn_mut_wave_pierce: { short: 'Cleaver', bg: '#713f12', bg2: '#eab308', rim: '#fef08a', fg: '#fefce8', iconSvg: TREE_NODE_SVGS.sovereign_cleaver },
  kn_mut_wave_nova: { short: 'Solar', bg: '#7c2d12', bg2: '#f97316', rim: '#fed7aa', fg: '#fff7ed', iconSvg: TREE_NODE_SVGS.solar_slam },
  kn_pass_titan: { short: 'Titan', bg: '#5c3409', bg2: '#ca8a04', rim: '#fde68a', fg: '#fffbeb', iconSvg: TREE_NODE_SVGS.titans_might },

  kn_block_mastery: { short: 'Block', bg: '#1e3a8a', bg2: '#3b82f6', rim: '#93c5fd', fg: '#eff6ff', iconSvg: SVG_ICONS.shield },
  kn_mut_block_riposte: { short: 'Riposte', bg: '#0c4a6e', bg2: '#0ea5e9', rim: '#bae6fd', fg: '#f0f9ff', iconSvg: TREE_NODE_SVGS.thorn_riposte },
  kn_mut_block_ward: { short: 'Ward', bg: '#065f46', bg2: '#10b981', rim: '#a7f3d0', fg: '#ecfdf5', iconSvg: TREE_NODE_SVGS.sanctuary_ward },
  kn_pass_ironwall: { short: 'Ironwall', bg: '#1e3a5f', bg2: '#2563eb', rim: '#bfdbfe', fg: '#eff6ff', iconSvg: TREE_NODE_SVGS.ironwall_discipline },

  kn_taunt_mastery: { short: 'Taunt', bg: '#78350f', bg2: '#f59e0b', rim: '#fde68a', fg: '#fffbeb', iconSvg: SVG_ICONS.shield_circle },
  kn_mut_taunt_bulwark: { short: 'Bulwark', bg: '#1e3a8a', bg2: '#2563eb', rim: '#93c5fd', fg: '#eff6ff', iconSvg: TREE_NODE_SVGS.ironwall_discipline },
  kn_mut_taunt_shock: { short: 'Shout', bg: '#9a3412', bg2: '#ea580c', rim: '#fed7aa', fg: '#fff7ed', iconSvg: TREE_NODE_SVGS.solar_slam },
  kn_pass_stalwart: { short: 'Stalwart', bg: '#713f12', bg2: '#ca8a04', rim: '#fef08a', fg: '#fefce8', iconSvg: TREE_NODE_SVGS.titans_might },

  kn_mend_mastery: { short: 'Mend', bg: '#14532d', bg2: '#22c55e', rim: '#86efac', fg: '#f0fdf4', iconSvg: SVG_ICONS.cross },
  kn_mut_mend_aegis: { short: 'Aegis', bg: '#065f46', bg2: '#10b981', rim: '#a7f3d0', fg: '#ecfdf5', iconSvg: TREE_NODE_SVGS.sanctuary_ward },
  kn_mut_mend_beacon: { short: 'Beacon', bg: '#713f12', bg2: '#eab308', rim: '#fef08a', fg: '#fefce8', iconSvg: SVG_ICONS.shrine_aegis },
  kn_pass_devotion: { short: 'Devote', bg: '#166534', bg2: '#4ade80', rim: '#dcfce7', fg: '#f0fdf4', iconSvg: TREE_NODE_SVGS.predators_vigor },

  kn_cleave_mastery: { short: 'Cleave', bg: '#7c2d12', bg2: '#ea580c', rim: '#fdba74', fg: '#fff7ed', iconSvg: SVG_ICONS.cleave },
  kn_mut_cleave_whirl: { short: 'Whirl', bg: '#9a3412', bg2: '#fb923c', rim: '#ffedd5', fg: '#fff7ed', iconSvg: TREE_NODE_SVGS.tempest_360 },
  kn_mut_cleave_leech: { short: 'Blood', bg: '#7f1d1d', bg2: '#dc2626', rim: '#fca5a5', fg: '#fef2f2', iconSvg: TREE_NODE_SVGS.bloodletter },
  kn_pass_crusader: { short: 'Zeal', bg: '#78350f', bg2: '#f59e0b', rim: '#fef08a', fg: '#fffbeb', iconSvg: TREE_NODE_SVGS.crusaders_zeal },

  kn_circle_mastery: { short: 'Circle', bg: '#713f12', bg2: '#eab308', rim: '#fef08a', fg: '#fefce8', iconSvg: SVG_ICONS.shield_circle },
  kn_mut_circle_wide: { short: 'Sanctify', bg: '#854d0e', bg2: '#facc15', rim: '#fef9c3', fg: '#422006', iconSvg: TREE_NODE_SVGS.sanctuary_ward },
  kn_mut_circle_pulse: { short: 'Pulse', bg: '#9a3412', bg2: '#f97316', rim: '#fed7aa', fg: '#fff7ed', iconSvg: TREE_NODE_SVGS.solar_slam },
  kn_pass_guardian: { short: 'Oath', bg: '#1e3a8a', bg2: '#3b82f6', rim: '#bfdbfe', fg: '#eff6ff', iconSvg: SVG_ICONS.shield },

  kn_warcry_mastery: { short: 'War Cry', bg: '#9a3412', bg2: '#fb923c', rim: '#fed7aa', fg: '#fff7ed', iconSvg: SVG_ICONS.war_banner },
  kn_mut_warcry_valor: { short: 'Valor', bg: '#7f1d1d', bg2: '#ef4444', rim: '#fecaca', fg: '#fef2f2', iconSvg: SVG_ICONS.guild_banner },
  kn_mut_warcry_rally: { short: 'Rally', bg: '#14532d', bg2: '#22c55e', rim: '#bbf7d0', fg: '#f0fdf4', iconSvg: SVG_ICONS.shrine_aegis },
  kn_pass_commander: { short: 'Might', bg: '#78350f', bg2: '#d97706', rim: '#fde68a', fg: '#fffbeb', iconSvg: TREE_NODE_SVGS.crusaders_zeal },

  // ==================== WIZARD 1ST JOB ====================
  wz_bolt_mastery: { short: 'Bolt', bg: '#0c4a6e', bg2: '#0284c7', rim: '#7dd3fc', fg: '#e0f2fe', iconSvg: SVG_ICONS.bolt },
  wz_mut_bolt_twin: { short: 'Twinbolt', bg: '#075985', bg2: '#38bdf8', rim: '#bae6fd', fg: '#f0f9ff', iconSvg: TREE_NODE_SVGS.arcane_twinbolt },
  wz_mut_bolt_inferno: { short: 'Inferno', bg: '#7c2d12', bg2: '#f97316', rim: '#fed7aa', fg: '#fff7ed', iconSvg: TREE_NODE_SVGS.inferno_lance },
  wz_pass_spellweave: { short: 'Weave', bg: '#312e81', bg2: '#6366f1', rim: '#c7d2fe', fg: '#eef2ff', iconSvg: TREE_NODE_SVGS.spellweaver },

  wz_frost_mastery: { short: 'Frost', bg: '#1e3a5f', bg2: '#38bdf8', rim: '#bae6fd', fg: '#f0f9ff', iconSvg: SVG_ICONS.frost },
  wz_mut_frost_pierce: { short: 'Glacial', bg: '#155e75', bg2: '#06b6d4', rim: '#a5f3fc', fg: '#ecfeff', iconSvg: TREE_NODE_SVGS.glacial_barrage },
  wz_mut_frost_aegis: { short: 'Aegis', bg: '#1e3a8a', bg2: '#3b82f6', rim: '#bfdbfe', fg: '#eff6ff', iconSvg: TREE_NODE_SVGS.rime_aegis },
  wz_pass_manafont: { short: 'Manafont', bg: '#3730a3', bg2: '#6366f1', rim: '#c7d2fe', fg: '#eef2ff', iconSvg: TREE_NODE_SVGS.astral_manafont },

  wz_blink_mastery: { short: 'Blink', bg: '#4c1d95', bg2: '#9333ea', rim: '#e9d5ff', fg: '#faf5ff', iconSvg: SVG_ICONS.blink },
  wz_mut_blink_decoy: { short: 'Decoy', bg: '#164e63', bg2: '#22d3ee', rim: '#cffafe', fg: '#ecfeff', iconSvg: TREE_NODE_SVGS.frost_decoy },
  wz_mut_blink_surge: { short: 'Surge', bg: '#581c87', bg2: '#a855f7', rim: '#f3e8ff', fg: '#faf5ff', iconSvg: TREE_NODE_SVGS.phase_surge },
  wz_pass_astral: { short: 'Astral', bg: '#701a75', bg2: '#d946ef', rim: '#f5d0fe', fg: '#fdf4ff', iconSvg: TREE_NODE_SVGS.astral_focus },

  wz_barrier_mastery: { short: 'Barrier', bg: '#1e3a8a', bg2: '#3b82f6', rim: '#93c5fd', fg: '#eff6ff', iconSvg: SVG_ICONS.barrier },
  wz_mut_barrier_mirror: { short: 'Mirror', bg: '#155e75', bg2: '#06b6d4', rim: '#a5f3fc', fg: '#ecfeff', iconSvg: TREE_NODE_SVGS.rime_aegis },
  wz_mut_barrier_burst: { short: 'Pulse', bg: '#4c1d95', bg2: '#8b5cf6', rim: '#ddd6fe', fg: '#f5f3ff', iconSvg: TREE_NODE_SVGS.phase_surge },
  wz_pass_aether: { short: 'Aether', bg: '#1e40af', bg2: '#60a5fa', rim: '#dbeafe', fg: '#eff6ff', iconSvg: TREE_NODE_SVGS.astral_manafont },

  wz_brilliance_mastery: { short: 'Brilliance', bg: '#312e81', bg2: '#6366f1', rim: '#c7d2fe', fg: '#eef2ff', iconSvg: SVG_ICONS.arcane_brilliance },
  wz_mut_brilliance_surge: { short: 'Lumen', bg: '#4c1d95', bg2: '#a855f7', rim: '#e9d5ff', fg: '#faf5ff', iconSvg: TREE_NODE_SVGS.phase_surge },
  wz_mut_brilliance_clarity: { short: 'Clarity', bg: '#0c4a6e', bg2: '#0ea5e9', rim: '#bae6fd', fg: '#f0f9ff', iconSvg: SVG_ICONS.mp_pot },
  wz_pass_insight: { short: 'Insight', bg: '#3730a3', bg2: '#818cf8', rim: '#e0e7ff', fg: '#eef2ff', iconSvg: TREE_NODE_SVGS.spellweaver },

  wz_starfall_mastery: { short: 'Starfall', bg: '#7c2d12', bg2: '#f59e0b', rim: '#fde68a', fg: '#fffbeb', iconSvg: SVG_ICONS.meteor },
  wz_mut_starfall_shower: { short: 'Shower', bg: '#9a3412', bg2: '#fb923c', rim: '#fed7aa', fg: '#fff7ed', iconSvg: TREE_NODE_SVGS.inferno_lance },
  wz_mut_starfall_nova: { short: 'Nova', bg: '#7f1d1d', bg2: '#ef4444', rim: '#fecaca', fg: '#fef2f2', iconSvg: TREE_NODE_SVGS.solar_slam },
  wz_pass_celestial: { short: 'Cosmos', bg: '#581c87', bg2: '#c084fc', rim: '#f3e8ff', fg: '#faf5ff', iconSvg: TREE_NODE_SVGS.astral_focus },

  wz_well_mastery: { short: 'Well', bg: '#4c1d95', bg2: '#8b5cf6', rim: '#ddd6fe', fg: '#f5f3ff', iconSvg: SVG_ICONS.arcane_brilliance },
  wz_mut_well_wide: { short: 'Sanctum', bg: '#312e81', bg2: '#6366f1', rim: '#c7d2fe', fg: '#eef2ff', iconSvg: SVG_ICONS.barrier },
  wz_mut_well_nova: { short: 'Cosmic', bg: '#701a75', bg2: '#d946ef', rim: '#f5d0fe', fg: '#fdf4ff', iconSvg: TREE_NODE_SVGS.phase_surge },
  wz_pass_conduit: { short: 'Conduit', bg: '#1e3a8a', bg2: '#38bdf8', rim: '#bae6fd', fg: '#f0f9ff', iconSvg: TREE_NODE_SVGS.astral_manafont },

  // ==================== BOWMAN 1ST JOB ====================
  rg_pierce_mastery: { short: 'Pierce', bg: '#14532d', bg2: '#22c55e', rim: '#86efac', fg: '#f0fdf4', iconSvg: SVG_ICONS.arrow },
  rg_mut_pierce_sniper: { short: 'Railshot', bg: '#166534', bg2: '#4ade80', rim: '#dcfce7', fg: '#f0fdf4', iconSvg: TREE_NODE_SVGS.railshot },
  rg_mut_pierce_ricochet: { short: 'Splinter', bg: '#365314', bg2: '#84cc16', rim: '#d9f99d', fg: '#f7fee7', iconSvg: TREE_NODE_SVGS.splinterburst },
  rg_pass_deadeye: { short: 'Deadeye', bg: '#3f6212', bg2: '#65a30d', rim: '#fef08a', fg: '#fefce8', iconSvg: SVG_ICONS.hawk_eye },

  rg_volley_mastery: { short: 'Volley', bg: '#365314', bg2: '#84cc16', rim: '#d9f99d', fg: '#f7fee7', iconSvg: SVG_ICONS.volley },
  rg_mut_volley_seven: { short: '7-Storm', bg: '#3f6212', bg2: '#a3e635', rim: '#ecfccb', fg: '#f7fee7', iconSvg: TREE_NODE_SVGS.seven_arrow_storm },
  rg_mut_volley_pierce: { short: 'Hail', bg: '#065f46', bg2: '#10b981', rim: '#a7f3d0', fg: '#ecfdf5', iconSvg: TREE_NODE_SVGS.focused_hail },
  rg_pass_quiver: { short: 'Quiver', bg: '#064e3b', bg2: '#34d399', rim: '#d1fae5', fg: '#ecfdf5', iconSvg: TREE_NODE_SVGS.quicksilver_draw },

  rg_roll_mastery: { short: 'Roll', bg: '#134e4a', bg2: '#14b8a6', rim: '#99f6e4', fg: '#f0fdfa', iconSvg: SVG_ICONS.roll },
  rg_mut_roll_ambush: { short: 'Ambush', bg: '#115e59', bg2: '#2dd4bf', rim: '#ccfbf1', fg: '#f0fdfa', iconSvg: TREE_NODE_SVGS.ambush_reload },
  rg_mut_roll_caltrops: { short: 'Caltrops', bg: '#14532d', bg2: '#22c55e', rim: '#bbf7d0', fg: '#f0fdf4', iconSvg: TREE_NODE_SVGS.thorn_caltrops },
  rg_pass_predator: { short: 'Predator', bg: '#166534', bg2: '#4ade80', rim: '#bbf7d0', fg: '#f0fdf4', iconSvg: TREE_NODE_SVGS.predators_vigor },

  rg_mend_mastery: { short: 'Mend', bg: '#14532d', bg2: '#22c55e', rim: '#86efac', fg: '#f0fdf4', iconSvg: SVG_ICONS.leaf },
  rg_mut_mend_ward: { short: 'Bloom', bg: '#065f46', bg2: '#10b981', rim: '#a7f3d0', fg: '#ecfdf5', iconSvg: TREE_NODE_SVGS.sanctuary_ward },
  rg_mut_mend_spring: { short: 'Spring', bg: '#0c4a6e', bg2: '#06b6d4', rim: '#a5f3fc', fg: '#ecfeff', iconSvg: SVG_ICONS.mp_pot },
  rg_pass_verdant: { short: 'Verdant', bg: '#166534', bg2: '#4ade80', rim: '#dcfce7', fg: '#f0fdf4', iconSvg: TREE_NODE_SVGS.predators_vigor },

  rg_haste_mastery: { short: 'Haste', bg: '#065f46', bg2: '#10b981', rim: '#6ee7b7', fg: '#ecfdf5', iconSvg: SVG_ICONS.wind_haste },
  rg_mut_haste_gale: { short: 'Gale', bg: '#047857', bg2: '#34d399', rim: '#d1fae5', fg: '#ecfdf5', iconSvg: TREE_NODE_SVGS.quicksilver_draw },
  rg_mut_haste_zephyr: { short: 'Zephyr', bg: '#134e4a', bg2: '#2dd4bf', rim: '#ccfbf1', fg: '#f0fdfa', iconSvg: SVG_ICONS.shrine_frenzy },
  rg_pass_windborn: { short: 'Wind', bg: '#064e3b', bg2: '#14b8a6', rim: '#99f6e4', fg: '#f0fdfa', iconSvg: SVG_ICONS.wind_haste },

  rg_focus_mastery: { short: 'Focus', bg: '#115e59', bg2: '#14b8a6', rim: '#99f6e4', fg: '#f0fdfa', iconSvg: SVG_ICONS.hawk_eye },
  rg_mut_focus_eagle: { short: 'Eagle', bg: '#365314', bg2: '#84cc16', rim: '#d9f99d', fg: '#f7fee7', iconSvg: TREE_NODE_SVGS.railshot },
  rg_mut_focus_tempo: { short: 'Tempo', bg: '#0f766e', bg2: '#2dd4bf', rim: '#ccfbf1', fg: '#f0fdfa', iconSvg: TREE_NODE_SVGS.ambush_reload },
  rg_pass_hawkeye: { short: 'Sight', bg: '#14532d', bg2: '#22c55e', rim: '#bbf7d0', fg: '#f0fdf4', iconSvg: SVG_ICONS.bow },

  rg_thorns_mastery: { short: 'Thorns', bg: '#14532d', bg2: '#16a34a', rim: '#86efac', fg: '#f0fdf4', iconSvg: TREE_NODE_SVGS.thorn_caltrops },
  rg_mut_thorns_venom: { short: 'Venom', bg: '#052e16', bg2: '#15803d', rim: '#4ade80', fg: '#ecfdf5', iconSvg: SVG_ICONS.poison },
  rg_mut_thorns_wide: { short: 'Bramble', bg: '#365314', bg2: '#65a30d', rim: '#bef264', fg: '#f7fee7', iconSvg: SVG_ICONS.volley },
  rg_pass_barbed: { short: 'Barbed', bg: '#166534', bg2: '#22c55e', rim: '#bbf7d0', fg: '#f0fdf4', iconSvg: TREE_NODE_SVGS.splinterburst },

  // ==================== 2ND JOB (ALL 6 SPECIALIZATIONS) ====================
  pld_smite_mastery: { short: 'Smite', bg: '#713f12', bg2: '#eab308', rim: '#fef08a', fg: '#fefce8', iconSvg: SVG_ICONS.cross },
  pld_mut_smite_pillar: { short: 'Pillar', bg: '#854d0e', bg2: '#facc15', rim: '#fef9c3', fg: '#422006', iconSvg: TREE_NODE_SVGS.solar_slam },
  pld_mut_smite_grace: { short: 'Grace', bg: '#065f46', bg2: '#10b981', rim: '#a7f3d0', fg: '#ecfdf5', iconSvg: TREE_NODE_SVGS.sanctuary_ward },
  pld_pass_light: { short: 'Templar', bg: '#78350f', bg2: '#d97706', rim: '#fde68a', fg: '#fffbeb', iconSvg: TREE_NODE_SVGS.crusaders_zeal },

  pld_aegis_mastery: { short: 'Sanctuary', bg: '#854d0e', bg2: '#eab308', rim: '#fef08a', fg: '#fefce8', iconSvg: SVG_ICONS.shield_circle },
  pld_mut_aegis_bastion: { short: 'Bastion', bg: '#1e3a8a', bg2: '#3b82f6', rim: '#bfdbfe', fg: '#eff6ff', iconSvg: TREE_NODE_SVGS.ironwall_discipline },
  pld_mut_aegis_wrath: { short: 'Wrath', bg: '#9a3412', bg2: '#f97316', rim: '#fed7aa', fg: '#fff7ed', iconSvg: TREE_NODE_SVGS.sovereign_cleaver },
  pld_pass_bulwark: { short: 'Bulwark', bg: '#713f12', bg2: '#ca8a04', rim: '#fef08a', fg: '#fefce8', iconSvg: SVG_ICONS.shield },

  bsk_bloodlust_mastery: { short: 'Frenzy', bg: '#7f1d1d', bg2: '#dc2626', rim: '#fca5a5', fg: '#fef2f2', iconSvg: SVG_ICONS.flame_aura },
  bsk_mut_bloodlust_fury: { short: 'Fury', bg: '#991b1b', bg2: '#ef4444', rim: '#fecaca', fg: '#fef2f2', iconSvg: SVG_ICONS.burn },
  bsk_mut_bloodlust_siphon: { short: 'Surge', bg: '#881337', bg2: '#e11d48', rim: '#fecdd3', fg: '#fff1f2', iconSvg: TREE_NODE_SVGS.bloodletter },
  bsk_pass_rage: { short: 'Warborn', bg: '#7c2d12', bg2: '#ea580c', rim: '#fdba74', fg: '#fff7ed', iconSvg: TREE_NODE_SVGS.titans_might },

  bsk_whirl_mastery: { short: 'Whirl', bg: '#991b1b', bg2: '#ef4444', rim: '#fecaca', fg: '#fef2f2', iconSvg: SVG_ICONS.cleave },
  bsk_mut_whirl_vortex: { short: 'Vortex', bg: '#7f1d1d', bg2: '#f97316', rim: '#fed7aa', fg: '#fff7ed', iconSvg: TREE_NODE_SVGS.tempest_360 },
  bsk_mut_whirl_reave: { short: 'Reaver', bg: '#881337', bg2: '#f43f5e', rim: '#fecdd3', fg: '#fff1f2', iconSvg: TREE_NODE_SVGS.bloodletter },
  bsk_pass_carnage: { short: 'Cleaver', bg: '#7c2d12', bg2: '#dc2626', rim: '#fca5a5', fg: '#fef2f2', iconSvg: TREE_NODE_SVGS.crusaders_zeal },

  pyro_meteor_mastery: { short: 'Meteor', bg: '#7c2d12', bg2: '#ea580c', rim: '#fed7aa', fg: '#fff7ed', iconSvg: SVG_ICONS.meteor },
  pyro_mut_meteor_cataclysm: { short: 'Cataclysm', bg: '#991b1b', bg2: '#f97316', rim: '#ffedd5', fg: '#fff7ed', iconSvg: TREE_NODE_SVGS.solar_slam },
  pyro_mut_meteor_refund: { short: 'Conduit', bg: '#9a3412', bg2: '#f59e0b', rim: '#fef08a', fg: '#fffbeb', iconSvg: TREE_NODE_SVGS.inferno_lance },
  pyro_pass_cinder: { short: 'Cinder', bg: '#7f1d1d', bg2: '#ef4444', rim: '#fecaca', fg: '#fef2f2', iconSvg: TREE_NODE_SVGS.spellweaver },

  pyro_mantle_mastery: { short: 'Mantle', bg: '#9a3412', bg2: '#f97316', rim: '#fed7aa', fg: '#fff7ed', iconSvg: SVG_ICONS.flame_aura },
  pyro_mut_mantle_flare: { short: 'Sunfire', bg: '#7c2d12', bg2: '#fb923c', rim: '#ffedd5', fg: '#fff7ed', iconSvg: SVG_ICONS.fireball },
  pyro_mut_mantle_ward: { short: 'Barrier', bg: '#78350f', bg2: '#f59e0b', rim: '#fde68a', fg: '#fffbeb', iconSvg: SVG_ICONS.barrier },
  pyro_pass_ignite: { short: 'Solar', bg: '#991b1b', bg2: '#ea580c', rim: '#fed7aa', fg: '#fff7ed', iconSvg: SVG_ICONS.burn },

  cryo_blizzard_mastery: { short: 'Blizzard', bg: '#0c4a6e', bg2: '#0284c7', rim: '#7dd3fc', fg: '#e0f2fe', iconSvg: SVG_ICONS.frost },
  cryo_mut_blizzard_whiteout: { short: 'Storm', bg: '#155e75', bg2: '#06b6d4', rim: '#a5f3fc', fg: '#ecfeff', iconSvg: TREE_NODE_SVGS.glacial_barrage },
  cryo_mut_blizzard_chill: { short: 'Surge', bg: '#1e3a8a', bg2: '#38bdf8', rim: '#bae6fd', fg: '#f0f9ff', iconSvg: TREE_NODE_SVGS.rime_aegis },
  cryo_pass_winter: { short: 'Winter', bg: '#164e63', bg2: '#22d3ee', rim: '#cffafe', fg: '#ecfeff', iconSvg: TREE_NODE_SVGS.frost_decoy },

  cryo_armor_mastery: { short: 'Glacier', bg: '#1e3a8a', bg2: '#3b82f6', rim: '#93c5fd', fg: '#eff6ff', iconSvg: SVG_ICONS.frost_armor },
  cryo_mut_armor_shatter: { short: 'Shatter', bg: '#075985', bg2: '#0ea5e9', rim: '#bae6fd', fg: '#f0f9ff', iconSvg: TREE_NODE_SVGS.glacial_barrage },
  cryo_mut_armor_crystal: { short: 'Crystal', bg: '#312e81', bg2: '#6366f1', rim: '#c7d2fe', fg: '#eef2ff', iconSvg: TREE_NODE_SVGS.astral_manafont },
  cryo_pass_glacier: { short: 'Shell', bg: '#1e3a5f', bg2: '#38bdf8', rim: '#bae6fd', fg: '#f0f9ff', iconSvg: TREE_NODE_SVGS.rime_aegis },

  snp_deadeye_mastery: { short: 'Snipe', bg: '#365314', bg2: '#84cc16', rim: '#d9f99d', fg: '#f7fee7', iconSvg: SVG_ICONS.arrow },
  snp_mut_deadeye_rail: { short: 'Horizon', bg: '#3f6212', bg2: '#a3e635', rim: '#ecfccb', fg: '#f7fee7', iconSvg: TREE_NODE_SVGS.railshot },
  snp_mut_deadeye_burst: { short: 'Shock', bg: '#166534', bg2: '#4ade80', rim: '#dcfce7', fg: '#f0fdf4', iconSvg: TREE_NODE_SVGS.splinterburst },
  snp_pass_precision: { short: 'Lethal', bg: '#14532d', bg2: '#22c55e', rim: '#86efac', fg: '#f0fdf4', iconSvg: SVG_ICONS.bow },

  snp_eyes_mastery: { short: 'Sharp Eye', bg: '#3f6212', bg2: '#84cc16', rim: '#ecfccb', fg: '#f7fee7', iconSvg: SVG_ICONS.hawk_eye },
  snp_mut_eyes_apex: { short: 'Apex', bg: '#365314', bg2: '#bef264', rim: '#f7fee7', fg: '#1a2e05', iconSvg: TREE_NODE_SVGS.astral_focus },
  snp_mut_eyes_refresh: { short: 'Tempo', bg: '#065f46', bg2: '#10b981', rim: '#a7f3d0', fg: '#ecfdf5', iconSvg: TREE_NODE_SVGS.ambush_reload },
  snp_pass_reach: { short: 'Reach', bg: '#14532d', bg2: '#4ade80', rim: '#dcfce7', fg: '#f0fdf4', iconSvg: TREE_NODE_SVGS.railshot },

  wrd_barrage_mastery: { short: 'Barrage', bg: '#115e59', bg2: '#14b8a6', rim: '#99f6e4', fg: '#f0fdfa', iconSvg: SVG_ICONS.volley },
  wrd_mut_barrage_fan: { short: '9-Storm', bg: '#0f766e', bg2: '#2dd4bf', rim: '#ccfbf1', fg: '#f0fdfa', iconSvg: TREE_NODE_SVGS.seven_arrow_storm },
  wrd_mut_barrage_pierce: { short: 'Fangs', bg: '#065f46', bg2: '#10b981', rim: '#a7f3d0', fg: '#ecfdf5', iconSvg: TREE_NODE_SVGS.focused_hail },
  wrd_pass_venom: { short: 'Fletch', bg: '#134e4a', bg2: '#34d399', rim: '#d1fae5', fg: '#ecfdf5', iconSvg: TREE_NODE_SVGS.quicksilver_draw },

  wrd_veil_mastery: { short: 'Veil', bg: '#134e4a', bg2: '#0d9488', rim: '#99f6e4', fg: '#f0fdfa', iconSvg: SVG_ICONS.wind_haste },
  wrd_mut_veil_ambush: { short: 'Ambush', bg: '#115e59', bg2: '#2dd4bf', rim: '#ccfbf1', fg: '#f0fdfa', iconSvg: TREE_NODE_SVGS.ambush_reload },
  wrd_mut_veil_bloom: { short: 'Briar', bg: '#14532d', bg2: '#22c55e', rim: '#bbf7d0', fg: '#f0fdf4', iconSvg: TREE_NODE_SVGS.thorn_caltrops },
  wrd_pass_stalker: { short: 'Strider', bg: '#166534', bg2: '#4ade80', rim: '#dcfce7', fg: '#f0fdf4', iconSvg: TREE_NODE_SVGS.predators_vigor },

  // ==================== 2ND JOB LV.34 SIGNATURE BRANCHES ====================
  pld_purify_mastery: { short: 'Purify', bg: '#713f12', bg2: '#facc15', rim: '#fef9c3', fg: '#fffbeb', iconSvg: SVG_ICONS.shrine_aegis },
  pld_mut_purify_radiance: { short: 'Radiance', bg: '#854d0e', bg2: '#eab308', rim: '#fef08a', fg: '#fefce8', iconSvg: TREE_NODE_SVGS.sanctuary_ward },
  pld_mut_purify_rebuke: { short: 'Rebuke', bg: '#9a3412', bg2: '#f97316', rim: '#fed7aa', fg: '#fff7ed', iconSvg: TREE_NODE_SVGS.solar_slam },
  pld_pass_vanguard: { short: 'Vanguard', bg: '#1e3a8a', bg2: '#3b82f6', rim: '#bfdbfe', fg: '#eff6ff', iconSvg: SVG_ICONS.shield },

  bsk_rend_mastery: { short: 'Rend', bg: '#7f1d1d', bg2: '#dc2626', rim: '#fecaca', fg: '#fef2f2', iconSvg: SVG_ICONS.sword },
  bsk_mut_rend_artery: { short: 'Artery', bg: '#991b1b', bg2: '#ef4444', rim: '#fecaca', fg: '#fef2f2', iconSvg: TREE_NODE_SVGS.bloodletter },
  bsk_mut_rend_siphon: { short: 'Reave', bg: '#881337', bg2: '#f43f5e', rim: '#fecdd3', fg: '#fff1f2', iconSvg: SVG_ICONS.cleave },
  bsk_pass_butcher: { short: 'Butcher', bg: '#7c2d12', bg2: '#ea580c', rim: '#fdba74', fg: '#fff7ed', iconSvg: TREE_NODE_SVGS.titans_might },

  pyro_nova_mastery: { short: 'Nova', bg: '#7c2d12', bg2: '#f97316', rim: '#fed7aa', fg: '#fff7ed', iconSvg: SVG_ICONS.fireball },
  pyro_mut_nova_sunburst: { short: 'Sunburst', bg: '#991b1b', bg2: '#ef4444', rim: '#fecaca', fg: '#fef2f2', iconSvg: TREE_NODE_SVGS.solar_slam },
  pyro_mut_nova_wildfire: { short: 'Wildfire', bg: '#9a3412', bg2: '#f59e0b', rim: '#fef08a', fg: '#fffbeb', iconSvg: SVG_ICONS.flame_aura },
  pyro_pass_inferno: { short: 'Inferno', bg: '#7c2d12', bg2: '#ea580c', rim: '#fdba74', fg: '#fff7ed', iconSvg: SVG_ICONS.meteor },

  cryo_lance_mastery: { short: 'Lance', bg: '#075985', bg2: '#38bdf8', rim: '#e0f2fe', fg: '#f0f9ff', iconSvg: SVG_ICONS.bolt },
  cryo_mut_lance_split: { short: 'Splinter', bg: '#155e75', bg2: '#06b6d4', rim: '#a5f3fc', fg: '#ecfeff', iconSvg: TREE_NODE_SVGS.glacial_barrage },
  cryo_mut_lance_permafrost: { short: 'Rime', bg: '#1e3a8a', bg2: '#3b82f6', rim: '#bfdbfe', fg: '#eff6ff', iconSvg: SVG_ICONS.frost_armor },
  cryo_pass_permafrost: { short: 'Rimecore', bg: '#164e63', bg2: '#22d3ee', rim: '#cffafe', fg: '#ecfeff', iconSvg: SVG_ICONS.frost },

  snp_mark_mastery: { short: 'Mark', bg: '#365314', bg2: '#a3e635', rim: '#ecfccb', fg: '#f7fee7', iconSvg: SVG_ICONS.hawk_eye },
  snp_mut_mark_pierce: { short: 'Lineup', bg: '#3f6212', bg2: '#84cc16', rim: '#d9f99d', fg: '#f7fee7', iconSvg: TREE_NODE_SVGS.railshot },
  snp_mut_mark_execute: { short: 'Finisher', bg: '#14532d', bg2: '#22c55e', rim: '#86efac', fg: '#f0fdf4', iconSvg: SVG_ICONS.bow },
  snp_pass_bulls: { short: 'Bullseye', bg: '#166534', bg2: '#4ade80', rim: '#dcfce7', fg: '#f0fdf4', iconSvg: TREE_NODE_SVGS.astral_focus },

  wrd_snare_mastery: { short: 'Snare', bg: '#064e3b', bg2: '#10b981', rim: '#6ee7b7', fg: '#ecfdf5', iconSvg: SVG_ICONS.leaf },
  wrd_mut_snare_bloom: { short: 'Bramble', bg: '#14532d', bg2: '#22c55e', rim: '#bbf7d0', fg: '#f0fdf4', iconSvg: TREE_NODE_SVGS.thorn_caltrops },
  wrd_mut_snare_night: { short: 'Nightfall', bg: '#134e4a', bg2: '#14b8a6', rim: '#99f6e4', fg: '#f0fdfa', iconSvg: SVG_ICONS.volley },
  wrd_pass_eclipse: { short: 'Eclipse', bg: '#115e59', bg2: '#2dd4bf', rim: '#ccfbf1', fg: '#f0fdfa', iconSvg: TREE_NODE_SVGS.quicksilver_draw },

  // ==================== 3RD JOB AWAKENING (LV.70+) ====================
  tmp_hammerfall_mastery: { short: 'Solar Hammerfall', bg: '#713f12', bg2: '#facc15', rim: '#fef9c3', fg: '#422006', iconSvg: SVG_ICONS.bash },
  tmp_dome_mastery: { short: 'Sanctuary Dome', bg: '#854d0e', bg2: '#fde047', rim: '#fefce8', fg: '#422006', iconSvg: SVG_ICONS.shield_circle },
  key_templar_bulwark: { short: 'Unbreakable Bulwark', bg: '#78350f', bg2: '#eab308', rim: '#fef08a', fg: '#fffbeb', iconSvg: SVG_ICONS.shrine_aegis },

  wld_sunder_mastery: { short: 'Sunder Earth', bg: '#7f1d1d', bg2: '#f43f5e', rim: '#fecdd3', fg: '#fff1f2', iconSvg: SVG_ICONS.cleave },
  wld_avatar_mastery: { short: 'Avatar of Fury', bg: '#881337', bg2: '#fb7185', rim: '#ffe4e6', fg: '#fff1f2', iconSvg: SVG_ICONS.flame_aura },
  key_warlord_momentum: { short: 'Blood-Forged Momentum', bg: '#991b1b', bg2: '#e11d48', rim: '#fecdd3', fg: '#fff1f2', iconSvg: TREE_NODE_SVGS.bloodletter },

  sol_supernova_mastery: { short: 'Supernova Pillar', bg: '#7c2d12', bg2: '#fb923c', rim: '#ffedd5', fg: '#fff7ed', iconSvg: SVG_ICONS.meteor },
  sol_singularity_mastery: { short: 'Solar Singularity', bg: '#9a3412', bg2: '#f97316', rim: '#fef08a', fg: '#fffbeb', iconSvg: SVG_ICONS.fireball },
  key_fire_cascade: { short: 'Thermal Cascade', bg: '#7c2d12', bg2: '#ea580c', rim: '#fed7aa', fg: '#fff7ed', iconSvg: SVG_ICONS.burn },

  glc_lance_mastery: { short: 'Absolute Zero Lance', bg: '#0c4a6e', bg2: '#38bdf8', rim: '#e0f2fe', fg: '#f0f9ff', iconSvg: SVG_ICONS.bolt },
  glc_tempest_mastery: { short: 'Rime Tempest', bg: '#155e75', bg2: '#7dd3fc', rim: '#f0f9ff', fg: '#082f49', iconSvg: SVG_ICONS.frost },
  key_ice_resonance: { short: 'Shatter Resonance', bg: '#075985', bg2: '#0284c7', rim: '#bae6fd', fg: '#f0f9ff', iconSvg: TREE_NODE_SVGS.astral_manafont },

  mkm_starbolt_mastery: { short: 'Piercing Starbolt', bg: '#365314', bg2: '#bef264', rim: '#f7fee7', fg: '#1a2e05', iconSvg: SVG_ICONS.arrow },
  mkm_truesight_mastery: { short: 'True-Sight Volley', bg: '#3f6212', bg2: '#a3e635', rim: '#ecfccb', fg: '#1a2e05', iconSvg: SVG_ICONS.hawk_eye },
  key_marksman_cadence: { short: 'Ballistic Cadence', bg: '#365314', bg2: '#84cc16', rim: '#d9f99d', fg: '#f7fee7', iconSvg: TREE_NODE_SVGS.railshot },

  pth_blightstorm_mastery: { short: 'Blightstorm Arrows', bg: '#115e59', bg2: '#2dd4bf', rim: '#ccfbf1', fg: '#042f2e', iconSvg: SVG_ICONS.poison },
  pth_banner_mastery: { short: 'Gale Banner', bg: '#065f46', bg2: '#14b8a6', rim: '#99f6e4', fg: '#f0fdfa', iconSvg: SVG_ICONS.war_banner },
  key_pathfinder_reflex: { short: 'Shadow-Step Reflex', bg: '#064e3b', bg2: '#10b981', rim: '#a7f3d0', fg: '#ecfdf5', iconSvg: TREE_NODE_SVGS.ambush_reload },

  // ==================== PARAGON MASTERY (LV.40–200) ====================
  pg_warlord_might: { short: 'Apex Might', bg: '#7c2d12', bg2: '#f97316', rim: '#fed7aa', fg: '#fff7ed', iconSvg: SVG_ICONS.sword },
  pg_warlord_crit: { short: 'Execution', bg: '#7f1d1d', bg2: '#ef4444', rim: '#fecaca', fg: '#fef2f2', iconSvg: TREE_NODE_SVGS.bloodletter },
  pg_warlord_ferocity: { short: 'Ferocity', bg: '#9a3412', bg2: '#fb923c', rim: '#ffedd5', fg: '#fff7ed', iconSvg: TREE_NODE_SVGS.titans_might },

  pg_bastion_vit: { short: 'Titan Heart', bg: '#0c4a6e', bg2: '#0284c7', rim: '#bae6fd', fg: '#f0f9ff', iconSvg: SVG_ICONS.shield },
  pg_bastion_ward: { short: 'Sanctum', bg: '#1e3a8a', bg2: '#38bdf8', rim: '#e0f2fe', fg: '#f0f9ff', iconSvg: TREE_NODE_SVGS.sanctuary_ward },
  pg_bastion_fort: { short: 'Bulwark', bg: '#172554', bg2: '#3b82f6', rim: '#bfdbfe', fg: '#eff6ff', iconSvg: SVG_ICONS.shrine_aegis },

  pg_conduit_focus: { short: 'Leyfont', bg: '#4c1d95', bg2: '#a855f7', rim: '#e9d5ff', fg: '#faf5ff', iconSvg: SVG_ICONS.arcane_brilliance },
  pg_conduit_tempo: { short: 'Alacrity', bg: '#312e81', bg2: '#818cf8', rim: '#c7d2fe', fg: '#eef2ff', iconSvg: TREE_NODE_SVGS.astral_manafont },
  pg_conduit_leech: { short: 'Siphon', bg: '#581c87', bg2: '#c084fc', rim: '#f3e8ff', fg: '#faf5ff', iconSvg: TREE_NODE_SVGS.astral_focus },

  pg_strider_edge: { short: 'Deadeye', bg: '#14532d', bg2: '#22c55e', rim: '#bbf7d0', fg: '#f0fdf4', iconSvg: SVG_ICONS.hawk_eye },
  pg_strider_agility: { short: 'Zephyr', bg: '#065f46', bg2: '#10b981', rim: '#a7f3d0', fg: '#ecfdf5', iconSvg: SVG_ICONS.wind_haste },
  pg_strider_reach: { short: 'Horizon', bg: '#115e59', bg2: '#14b8a6', rim: '#99f6e4', fg: '#f0fdfa', iconSvg: TREE_NODE_SVGS.railshot }
};

export function getBasicAttackVisual(attackId: string): AbilityVisual {
  const atk = BASIC_ATTACKS[attackId];
  const iconMap: Record<string, string> = {
    fist: SVG_ICONS.fist,
    stick: SVG_ICONS.stick,
    wand: SVG_ICONS.wand,
    slingshot: SVG_ICONS.slingshot,
    sword: SVG_ICONS.sword,
    fireball: SVG_ICONS.fireball,
    bow: SVG_ICONS.bow,
    cleave: SVG_ICONS.cleave,
    meteor: SVG_ICONS.meteor,
    frost: SVG_ICONS.frost,
    arrow: SVG_ICONS.arrow,
    volley: SVG_ICONS.volley
  };
  const paletteById: Record<string, { bg: string; bg2: string; rim: string; fg: string }> = {
    basic_unarmed_punch: { bg: '#7c2d12', bg2: '#d97706', rim: '#fde68a', fg: '#fffbeb' },
    basic_knight_stick: { bg: '#543318', bg2: '#9a6738', rim: '#e7d5b8', fg: '#fffbeb' },
    basic_wizard_wand: { bg: '#713f12', bg2: '#eab308', rim: '#fef08a', fg: '#fefce8' },
    basic_ranger_slingshot: { bg: '#44403c', bg2: '#8c6b48', rim: '#e7e5e4', fg: '#fafaf9' },
    basic_knight_blade: { bg: '#78350f', bg2: '#d97706', rim: '#fde68a', fg: '#fffbeb' },
    basic_wizard_firebolt: { bg: '#7c2d12', bg2: '#ea580c', rim: '#fed7aa', fg: '#fff7ed' },
    basic_ranger_arrow: { bg: '#14532d', bg2: '#22c55e', rim: '#86efac', fg: '#f0fdf4' },
    basic_paladin_smite: { bg: '#854d0e', bg2: '#facc15', rim: '#fef9c3', fg: '#422006' },
    basic_berserker_cleave: { bg: '#7f1d1d', bg2: '#ef4444', rim: '#fecaca', fg: '#fef2f2' },
    basic_pyro_flare: { bg: '#9a3412', bg2: '#f97316', rim: '#ffedd5', fg: '#fff7ed' },
    basic_cryo_lance: { bg: '#0c4a6e', bg2: '#38bdf8', rim: '#bae6fd', fg: '#f0f9ff' },
    basic_sniper_deadeye: { bg: '#365314', bg2: '#84cc16', rim: '#ecfccb', fg: '#f7fee7' },
    basic_warden_twinshot: { bg: '#115e59', bg2: '#14b8a6', rim: '#ccfbf1', fg: '#f0fdfa' }
  };
  const pal = paletteById[attackId] ?? { bg: '#3b2f24', bg2: '#8a6b48', rim: '#f5d269', fg: '#fff8ec' };
  return {
    id: attackId,
    name: atk?.name ?? 'Main Attack',
    short: atk?.shortName ?? 'ATK',
    ...pal,
    iconSvg: iconMap[atk?.icon ?? 'sword'] ?? SVG_ICONS.sword
  };
}

export function getSkillNodeVisual(nodeId: string, fallbackAccent = '#f2c15a'): SkillNodeVisual {
  const found = SKILL_NODE_VISUALS[nodeId];
  if (found) return found;
  return {
    short: 'Node',
    bg: '#2a221b',
    bg2: fallbackAccent,
    rim: fallbackAccent,
    fg: '#fff8ec',
    iconSvg: SVG_ICONS.arcane_brilliance
  };
}


