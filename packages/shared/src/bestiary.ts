import { computePlayerStats } from './combat.js';
import { ITEM_TEMPLATES } from './items.js';
import { MONSTER_TEMPLATES, type MonsterTemplate } from './monsters.js';
import type { ClassId, PlayerState, Rarity, SubClassId } from './types.js';
import { WORLD_BOSS_BY_TEMPLATE } from './worldBoss.js';
import { isTutorialZoneId } from './zoneMetadata.js';

export const BESTIARY_MAX_KILLS = 100;

export const BESTIARY_INTEL_THRESHOLDS = {
  identity: 1,
  powerLevel: 5,
  vitals: 10,
  weaknesses: 20,
  dropsStart: 25,
  behavior: 50,
  ratesStart: 50,
  dropsFull: 65,
  complete: BESTIARY_MAX_KILLS
} as const;

export interface BestiaryMilestone {
  tier: number;
  kills: number;
  label: string;
  bonusGoldPct: number;
  bonusDropPct: number;
}

export const BESTIARY_MILESTONES: BestiaryMilestone[] = [
  { tier: 1, kills: 10, label: 'Tracker', bonusGoldPct: 0.03, bonusDropPct: 0 },
  { tier: 2, kills: 25, label: 'Hunter', bonusGoldPct: 0.05, bonusDropPct: 0.05 },
  { tier: 3, kills: 50, label: 'Slayer', bonusGoldPct: 0.08, bonusDropPct: 0.1 },
  { tier: 4, kills: 100, label: 'Master', bonusGoldPct: 0.1, bonusDropPct: 0.12 }
];

export type CombatAffinityTag =
  | 'fire'
  | 'frost'
  | 'radiant'
  | 'poison'
  | 'bleed'
  | 'piercing'
  | 'magic'
  | 'heavy';

export interface CombatAffinityMeta {
  id: CombatAffinityTag;
  label: string;
  shortLabel: string;
  color: string;
  bg: string;
}

export const COMBAT_AFFINITY_META: Record<CombatAffinityTag, CombatAffinityMeta> = {
  fire: {
    id: 'fire',
    label: 'Fire',
    shortLabel: 'Fire',
    color: '#fb923c',
    bg: 'rgba(251, 146, 60, 0.16)'
  },
  frost: {
    id: 'frost',
    label: 'Frost',
    shortLabel: 'Frost',
    color: '#38bdf8',
    bg: 'rgba(56, 189, 248, 0.16)'
  },
  radiant: {
    id: 'radiant',
    label: 'Radiant',
    shortLabel: 'Radiant',
    color: '#fde047',
    bg: 'rgba(253, 224, 71, 0.16)'
  },
  poison: {
    id: 'poison',
    label: 'Venom',
    shortLabel: 'Venom',
    color: '#4ade80',
    bg: 'rgba(74, 222, 128, 0.16)'
  },
  bleed: {
    id: 'bleed',
    label: 'Slash / Bleed',
    shortLabel: 'Bleed',
    color: '#f87171',
    bg: 'rgba(248, 113, 113, 0.16)'
  },
  piercing: {
    id: 'piercing',
    label: 'Piercing',
    shortLabel: 'Pierce',
    color: '#e2e8f0',
    bg: 'rgba(226, 232, 240, 0.14)'
  },
  magic: {
    id: 'magic',
    label: 'Arcane',
    shortLabel: 'Arcane',
    color: '#c084fc',
    bg: 'rgba(192, 132, 252, 0.16)'
  },
  heavy: {
    id: 'heavy',
    label: 'Heavy Melee',
    shortLabel: 'Heavy',
    color: '#f59e0b',
    bg: 'rgba(245, 158, 11, 0.16)'
  }
};

export interface MonsterWeaknessProfile {
  weaknesses: CombatAffinityTag[];
  resistances: CombatAffinityTag[];
  tacticTip: string;
}

export const MONSTER_WEAKNESS_PROFILES: Record<string, MonsterWeaknessProfile> = {
  emerald_slime: {
    weaknesses: ['fire', 'bleed'],
    resistances: ['poison'],
    tacticTip: 'Gelatinous core burns and splits cleanly; shrugs off toxins.'
  },
  wild_boar: {
    weaknesses: ['piercing', 'bleed'],
    resistances: ['heavy'],
    tacticTip: 'Sidestep its telegraphed tusk lane, then punish its flank.'
  },
  briar_spider: {
    weaknesses: ['fire', 'piercing'],
    resistances: ['poison'],
    tacticTip: 'Fire scorches silk armor quickly; strafe perpendicular to web shots.'
  },
  timber_wolf: {
    weaknesses: ['fire', 'heavy'],
    resistances: ['frost'],
    tacticTip: 'Heavy melee hits break its lunge rhythm and push it back.'
  },
  moss_troll: {
    weaknesses: ['fire', 'bleed'],
    resistances: ['poison'],
    tacticTip: 'Ignite its mossy hide to outpace its heavy club blows.'
  },
  goblin_cutthroat: {
    weaknesses: ['heavy', 'frost'],
    resistances: [],
    tacticTip: 'Chill slows its cleaver rush; heavy strikes stagger it easily.'
  },
  goblin_scout: {
    weaknesses: ['frost', 'heavy'],
    resistances: ['piercing'],
    tacticTip: 'Pin it down with frost or gap-closers before it kites away.'
  },
  treasure_goblin: {
    weaknesses: ['frost', 'piercing'],
    resistances: [],
    tacticTip: 'Chill or snare immediately so it cannot flee with its gold sack.'
  },
  meadow_skeleton: {
    weaknesses: ['radiant', 'heavy'],
    resistances: ['poison', 'bleed'],
    tacticTip: 'Blunt force shatters bone; holy magic tears through undead.'
  },
  crypt_skeleton: {
    weaknesses: ['radiant', 'heavy'],
    resistances: ['poison', 'bleed'],
    tacticTip: 'Undead bones resist bleed & venom — bring heavy blows or radiant light.'
  },
  bone_archer: {
    weaknesses: ['radiant', 'heavy'],
    resistances: ['poison', 'bleed'],
    tacticTip: 'Close the gap between arrow volleys to shatter its brittle frame.'
  },
  orc_marauder: {
    weaknesses: ['magic', 'poison'],
    resistances: ['heavy'],
    tacticTip: 'Arcane blasts bypass its thick war-plate; kite around its heavy cleave.'
  },
  ember_imp: {
    weaknesses: ['frost', 'piercing'],
    resistances: ['fire'],
    tacticTip: 'Frost extinguishes its cinder core; dodge straight past its fireballs.'
  },
  dread_knight: {
    weaknesses: ['radiant', 'magic'],
    resistances: ['bleed', 'poison'],
    tacticTip: 'Cursed armor deflects blades — break it with arcane or radiant strikes.'
  },
  iron_golem: {
    weaknesses: ['magic', 'frost'],
    resistances: ['piercing', 'bleed'],
    tacticTip: 'Arcane damage pierces iron plating; retreat from its seismic slam ring.'
  },
  dune_scorpion: {
    weaknesses: ['frost', 'heavy'],
    resistances: ['poison'],
    tacticTip: 'Crack its desert carapace with heavy hits or chill its fast lunges.'
  },
  desert_raider: {
    weaknesses: ['frost', 'bleed'],
    resistances: ['fire'],
    tacticTip: 'Chill disrupts its scimitar pressure and opens wide punish windows.'
  },
  sand_djinn: {
    weaknesses: ['frost', 'magic'],
    resistances: ['fire'],
    tacticTip: 'Counter its solar mirage bolts with frost and disciplined sidesteps.'
  },
  mirage_stalker: {
    weaknesses: ['radiant', 'piercing'],
    resistances: ['fire'],
    tacticTip: 'Track its desert ambush lane and punish immediately after a pounce.'
  },
  frost_yeti: {
    weaknesses: ['fire', 'bleed'],
    resistances: ['frost'],
    tacticTip: 'Fire melts its glacial fur; dash clear when it winds up Avalanche Slam.'
  },
  frost_berserker: {
    weaknesses: ['fire', 'piercing'],
    resistances: ['frost'],
    tacticTip: 'Keep range or punish with fire during its post-swing recovery.'
  },
  glacier_wyrm: {
    weaknesses: ['fire', 'piercing'],
    resistances: ['frost'],
    tacticTip: 'Strafe wide of its frostbreath cone and melt its scales with fire.'
  },
  rime_knight: {
    weaknesses: ['fire', 'magic'],
    resistances: ['frost'],
    tacticTip: 'Fire and arcane shred frostplate faster than physical brawling.'
  },
  caldera_magma_hound: {
    weaknesses: ['frost', 'piercing'],
    resistances: ['fire'],
    tacticTip: 'Quench its molten hide with frost and dodge out of its magma slam.'
  },
  caldera_ash_sentinel: {
    weaknesses: ['frost', 'magic'],
    resistances: ['fire', 'bleed'],
    tacticTip: 'Arcane and frost crack volcanic obsidian armor cleanly.'
  },
  caldera_pyro_acolyte: {
    weaknesses: ['frost', 'heavy'],
    resistances: ['fire'],
    tacticTip: 'Close distance between cinder volleys and stagger with heavy strikes.'
  },
  caldera_infernal_behemoth: {
    weaknesses: ['frost', 'radiant'],
    resistances: ['fire'],
    tacticTip: 'Save interrupts for its channeled quake and stack Frost combos.'
  },
  crypt_warden_boss: {
    weaknesses: ['radiant', 'fire'],
    resistances: ['poison', 'bleed'],
    tacticTip: 'Interrupt its Dread Orb channels for a +25% vulnerability window.'
  },
  abyssal_archlich_boss: {
    weaknesses: ['radiant', 'fire'],
    resistances: ['frost', 'poison'],
    tacticTip: 'Fire & Radiant melt its phylactery ward; dodge its radial frost rings.'
  },
  pharaoh_archon_boss: {
    weaknesses: ['frost', 'magic'],
    resistances: ['fire', 'poison'],
    tacticTip: 'Break its Phase 2 Ward quickly and sidestep Solar Lance fans.'
  },
  glacier_sovereign_boss: {
    weaknesses: ['fire', 'radiant'],
    resistances: ['frost'],
    tacticTip: 'Stack Fire bursts to trigger Thermal Shatter and clear Phase 2 adds.'
  },
  obsidian_overlord_boss: {
    weaknesses: ['frost', 'radiant'],
    resistances: ['fire'],
    tacticTip: 'Interrupt volcanic channels and focus Frost damage through its ward.'
  },
  wb_blightwood_elder: {
    weaknesses: ['fire', 'bleed'],
    resistances: ['poison'],
    tacticTip: 'Coordinate party interrupts on Blight Slam and ignite its bark.'
  },
  wb_goblin_warlord: {
    weaknesses: ['frost', 'magic'],
    resistances: ['bleed', 'fire'],
    tacticTip: 'Interrupt Ironfang Sovereign Quake, weave through radial dagger rings, and chill his iron warplate.'
  },
  goblin_bruiser: {
    weaknesses: ['magic', 'piercing'],
    resistances: ['heavy'],
    tacticTip: 'Step clear of Ironfang Cleave windups and punish with ranged or arcane bursts.'
  },
  frontier_direwolf: {
    weaknesses: ['fire', 'heavy'],
    resistances: ['frost'],
    tacticTip: 'Sidestep its Dire Lunge lane before it inflicts Rending Bleed.'
  },
  ironfang_sapper: {
    weaknesses: ['frost', 'piercing'],
    resistances: ['fire'],
    tacticTip: 'Close the distance quickly or chill its powder fuses to break its bomb volleys.'
  },
  goblin_shaman: {
    weaknesses: ['bleed', 'piercing'],
    resistances: ['poison', 'magic'],
    tacticTip: 'Sidestep its 3-bolt venom fan and pressure its fragile cloth defense.'
  },
  frontier_grizzly: {
    weaknesses: ['fire', 'piercing'],
    resistances: ['heavy'],
    tacticTip: 'Watch for Timberland Maul telegraphs and punish during its recovery beat.'
  },
  ironfang_siegebreaker: {
    weaknesses: ['magic', 'frost'],
    resistances: ['heavy', 'piercing'],
    tacticTip: 'Dodge its Siege Ram lane and burn through its thick iron shield with magic.'
  },
  mine_crawler_hulk: {
    weaknesses: ['fire', 'heavy'],
    resistances: ['poison'],
    tacticTip: 'Bring Purity Cleanse or fire bursts to melt its chitin inside Collapsed Ironfang Drift.'
  },
  barrow_ghoul: {
    weaknesses: ['radiant', 'fire'],
    resistances: ['poison', 'bleed'],
    tacticTip: 'Radiant and Fire strikes tear cleanly through restless barrow flesh.'
  },
  crypt_wraith: {
    weaknesses: ['radiant', 'fire'],
    resistances: ['frost', 'bleed'],
    tacticTip: 'Weave between dual frost bolts and melt its spectral chill with Fire or Radiant.'
  },
  bone_necromancer: {
    weaknesses: ['radiant', 'piercing'],
    resistances: ['magic', 'poison'],
    tacticTip: 'Close in past its 3-orb dark fan before it chains curses.'
  },
  ironfang_warhound: {
    weaknesses: ['fire', 'heavy'],
    resistances: ['bleed'],
    tacticTip: 'Sidestep Ironfang Pounce and counter with heavy melee or fire cleave.'
  },
  dread_legionnaire: {
    weaknesses: ['radiant', 'magic'],
    resistances: ['piercing', 'bleed'],
    tacticTip: 'Bait out Legion Halberd Sweep, then strike with arcane or radiant bursts.'
  },
  catacomb_gargoyle: {
    weaknesses: ['heavy', 'magic'],
    resistances: ['piercing', 'bleed'],
    tacticTip: 'Step out of its targeted Stone Dive ring and shatter its granite wings with heavy blows.'
  },
  ossuary_reaver: {
    weaknesses: ['radiant', 'fire'],
    resistances: ['frost', 'poison'],
    tacticTip: 'Dodge Reaver Dash cleanly and unload Radiant or Fire bursts during its recovery.'
  },
  warfront_sapper: {
    weaknesses: ['frost', 'piercing'],
    resistances: ['fire'],
    tacticTip: 'Ambush saboteurs spring from rigged munitions crates — burn them down fast.'
  },
  ironfang_siege_captain: {
    weaknesses: ['magic', 'frost'],
    resistances: ['heavy'],
    tacticTip: 'Shatter both West & East Shield Pylons first to strip his 60% damage barrier!'
  },
  overlord_vragh_boss: {
    weaknesses: ['frost', 'radiant'],
    resistances: ['fire', 'bleed'],
    tacticTip: 'Dodge Warfront Mortar Barrage rings and weave between his 5-shot fire fans.'
  },
  ashen_warlord_boss: {
    weaknesses: ['frost', 'radiant'],
    resistances: ['fire', 'heavy'],
    tacticTip: 'Interrupt Siege Cataclysm windups and chill his fiery armor with Frost or Radiant damage.'
  },
  wb_ember_titan: {
    weaknesses: ['frost', 'magic'],
    resistances: ['fire'],
    tacticTip: 'Frost chills its magma core; weave through its radial ring volleys.'
  },
  ashen_raider: {
    weaknesses: ['magic', 'poison'],
    resistances: ['heavy'],
    tacticTip: 'Punish its wide axe swings with arcane or poison damage from mid-range.'
  },
  cinder_hound: {
    weaknesses: ['frost', 'piercing'],
    resistances: ['fire'],
    tacticTip: 'Sidestep its Cinder Lunge lane and quench its blazing pelt with Frost.'
  },
  ash_stalker: {
    weaknesses: ['radiant', 'frost'],
    resistances: ['fire'],
    tacticTip: 'Watch the ash haze for its dash windup and counter right after Ash Ambush.'
  },
  slag_golem: {
    weaknesses: ['frost', 'magic'],
    resistances: ['fire', 'bleed'],
    tacticTip: 'Frost cracks its molten shell; step outside Slag Quake rings.'
  },
  cinder_pyromancer: {
    weaknesses: ['frost', 'piercing'],
    resistances: ['fire', 'magic'],
    tacticTip: 'Weave between its 3-fireball fan and pressure its fragile robes with piercing strikes.'
  },
  foundry_automaton: {
    weaknesses: ['magic', 'frost'],
    resistances: ['bleed', 'poison'],
    tacticTip: 'Arcane and Frost penetrate First-Foundry plating; dodge Crucible Piston Slam.'
  },
  smelter_cultist: {
    weaknesses: ['radiant', 'piercing'],
    resistances: ['fire', 'magic'],
    tacticTip: 'Close the distance between its arcane orb fans to break its ritual cadence.'
  },
  basalt_wyrmling: {
    weaknesses: ['frost', 'piercing'],
    resistances: ['fire'],
    tacticTip: 'Chill its volcanic scales and strafe wide of its triple ember spit.'
  },
  choir_emberblade: {
    weaknesses: ['frost', 'radiant'],
    resistances: ['fire', 'bleed'],
    tacticTip: 'Sidestep Emberblade Charge cleanly and burst with Radiant or Frost.'
  },
  siege_bombardier: {
    weaknesses: ['frost', 'piercing'],
    resistances: ['fire'],
    tacticTip: 'Keep moving out of targeted Siege Mortar circles and chill its fuse pack.'
  },
  trench_colossus: {
    weaknesses: ['magic', 'frost'],
    resistances: ['heavy', 'piercing'],
    tacticTip: 'Arcane bursts cleave through its iron tower-shield; retreat from Trench Tremor.'
  },
  ash_reliquary_wraith: {
    weaknesses: ['radiant', 'fire'],
    resistances: ['bleed', 'poison'],
    tacticTip: 'Radiant strikes unravel its spectral anchor tether rapidly.'
  },
  citadel_inquisitor: {
    weaknesses: ['radiant', 'piercing'],
    resistances: ['fire', 'magic'],
    tacticTip: 'Weave through its 4-orb Choir volley and interrupt with crisp physical or radiant pressure.'
  },
  obsidian_vanguard: {
    weaknesses: ['frost', 'magic'],
    resistances: ['fire', 'bleed'],
    tacticTip: 'Bait out Obsidian Cleave and shatter its dark plate with Frost or Arcane.'
  },
  raid_crucible_warden: {
    weaknesses: ['frost', 'magic'],
    resistances: ['fire', 'heavy'],
    tacticTip: 'Destroy both West & East Crucible Pylons first to strip Kael-Vorn’s 60% raid barrier!'
  },
  raid_ignis_sovereign: {
    weaknesses: ['frost', 'radiant'],
    resistances: ['fire', 'bleed'],
    tacticTip: 'Coordinate all 8 raiders to interrupt Sovereign Anchor Cataclysm, weave radial magma rings, and burn Phase 2 adds with Frost & Radiant!'
  },
  wb_dune_colossus: {
    weaknesses: ['frost', 'magic'],
    resistances: ['fire', 'piercing'],
    tacticTip: 'Arcane & Frost crack sandstone armor; scatter during Sandstorm Slam.'
  },
  wb_glacier_leviathan: {
    weaknesses: ['fire', 'radiant'],
    resistances: ['frost'],
    tacticTip: 'Bring Fire bursts to shatter Aurora Frost armor and interrupt Glacial Nova.'
  },
  wb_caldera_wyrm: {
    weaknesses: ['frost', 'radiant'],
    resistances: ['fire'],
    tacticTip: 'Interrupt Molten Cataclysm, break its Phase 2 Ward, and hammer with Frost.'
  },
  cellar_gnawer: {
    weaknesses: ['fire', 'bleed'],
    resistances: [],
    tacticTip: 'Quick burrowing bites — cleave packs tightly around the cellar grain pillars.'
  },
  crystal_slime: {
    weaknesses: ['heavy', 'fire'],
    resistances: ['magic'],
    tacticTip: 'Its mineral jelly shrugs off light arcane taps — shatter its shell with heavy strikes or fire.'
  },
  timber_beetle: {
    weaknesses: ['fire', 'piercing'],
    resistances: ['poison'],
    tacticTip: 'Aim between its bark carapace plates with piercing shots or scorch it with fire.'
  },
  quarry_bat: {
    weaknesses: ['piercing', 'frost'],
    resistances: ['heavy'],
    tacticTip: 'Fast winged swoopers — chill their wings or pick them off cleanly at range.'
  },
  goblin_looter: {
    weaknesses: ['bleed', 'fire'],
    resistances: [],
    tacticTip: 'Watch for their quick lunge around the hut hearth and burst them down before packs surround you.'
  },
  moss_golem: {
    weaknesses: ['fire', 'magic'],
    resistances: ['piercing'],
    tacticTip: 'Stone plates blunt arrows — melt its mossy core with arcane spells or fire.'
  },
  broodspinner: {
    weaknesses: ['fire', 'radiant'],
    resistances: ['poison'],
    tacticTip: 'Stay mobile to avoid its venomous fangs and burn through its silk guard with fire.'
  },
  spore_warden: {
    weaknesses: ['fire', 'radiant'],
    resistances: ['poison'],
    tacticTip: 'Purge its fungal bark with fire or radiant strikes while stepping clear of blight slams.'
  },
  meadow_boarlet: {
    weaknesses: ['piercing', 'bleed'],
    resistances: [],
    tacticTip: 'Quick young tuskers — burst them down before their older herd mates notice.'
  },
  deep_crawler: {
    weaknesses: ['fire', 'heavy'],
    resistances: ['poison'],
    tacticTip: 'Crack its cavern carapace with heavy strikes or fire before it swarms tight corridors.'
  },
  elderwood_sentinel: {
    weaknesses: ['fire', 'magic'],
    resistances: ['piercing'],
    tacticTip: 'Sidestep its telegraphed Rootquake Slam and burn through its ancient bark armor.'
  },
  crypt_acolyte_boss: {
    weaknesses: ['radiant', 'fire'],
    resistances: ['frost'],
    tacticTip: 'Watch for its Shadow Slam telegraph ring and punish during its recovery window.'
  },
  phantom_templar: {
    weaknesses: ['radiant', 'heavy'],
    resistances: [],
    tacticTip: 'Interrupt its Solar Hammerfall telegraph and keep Aegis uptime steady through Phase 2.'
  },
  phantom_warlord: {
    weaknesses: ['bleed', 'heavy'],
    resistances: [],
    tacticTip: 'Sidestep Sunder Earth shockwaves and punish during its brief recovery window.'
  },
  phantom_archmage_fire: {
    weaknesses: ['fire', 'magic'],
    resistances: [],
    tacticTip: 'Blink clear of Supernova Pillars and weave between triple fireballs.'
  },
  phantom_archmage_ice: {
    weaknesses: ['frost', 'magic'],
    resistances: [],
    tacticTip: 'Interrupt Rime Tempest channels and shatter its frost barrier cleanly.'
  },
  phantom_marksman: {
    weaknesses: ['piercing', 'heavy'],
    resistances: [],
    tacticTip: 'Dodge Roll through True-Sight Barrage telegraphs and maintain long-range crit cadence.'
  },
  phantom_pathfinder: {
    weaknesses: ['poison', 'piercing'],
    resistances: [],
    tacticTip: 'Weave between its 4-arrow venom fan and out-tempo its Blightstorm bursts.'
  },
  // === Era 4 Sunscorched Desert Parity Roster & Raid #2 Bosses ===
  dune_hyena: {
    weaknesses: ['fire', 'bleed'],
    resistances: [],
    tacticTip: 'Cleave fast when pack-stalkers close distance across open dunes.'
  },
  sun_scarab: {
    weaknesses: ['heavy', 'frost'],
    resistances: ['fire'],
    tacticTip: 'Heavy melee blows and frost shatter golden scarab carapaces.'
  },
  scarab_broodmother: {
    weaknesses: ['frost', 'heavy'],
    resistances: ['poison'],
    tacticTip: 'Step clear of Carapace Quake rings and break her chitin armor with frost & heavy hits.'
  },
  caravan_brigand: {
    weaknesses: ['bleed', 'piercing'],
    resistances: [],
    tacticTip: 'Out-range highway cutthroats or stun them out of their flank lunges.'
  },
  sandstone_automaton: {
    weaknesses: ['heavy', 'magic'],
    resistances: ['bleed', 'poison'],
    tacticTip: 'Sandstone constructs shrug off bleed and poison—use heavy blows or arcane bursts.'
  },
  dune_flameweaver: {
    weaknesses: ['frost', 'piercing'],
    resistances: ['fire'],
    tacticTip: 'Sidestep sun-glass bolts and chill Pyre Nomads to cut their tempo.'
  },
  canyon_wyvern: {
    weaknesses: ['piercing', 'frost'],
    resistances: ['fire'],
    tacticTip: 'Piercing arrows and frost spells ground canyon wyverns quickly.'
  },
  mirage_siren: {
    weaknesses: ['heavy', 'radiant'],
    resistances: ['magic'],
    tacticTip: 'Close the gap quickly—mirage bolts punish stationary casters.'
  },
  cistern_leviathan: {
    weaknesses: ['fire', 'piercing'],
    resistances: ['frost'],
    tacticTip: 'Dodge Mirage Deluge rings inside the sunken cistern and burn it down during recovery.'
  },
  obelisk_sentinel: {
    weaknesses: ['heavy', 'frost'],
    resistances: ['bleed'],
    tacticTip: 'Break Starloom obelisk armor with heavy melee and frost shatters.'
  },
  solar_acolyte: {
    weaknesses: ['frost', 'piercing'],
    resistances: ['fire', 'radiant'],
    tacticTip: 'Interrupt Choir Solar Acolytes before they stack sunlit salvos.'
  },
  sandstorm_elemental: {
    weaknesses: ['frost', 'magic'],
    resistances: ['piercing'],
    tacticTip: 'Chill sandstorm elementals to slow their vortex orbits and punish cleanly.'
  },
  sunspire_anubis_guard: {
    weaknesses: ['radiant', 'heavy'],
    resistances: ['poison'],
    tacticTip: 'Radiant bursts and heavy cleaves stagger Sunspire Jackal-Guards.'
  },
  crypt_pharaoh_shade: {
    weaknesses: ['radiant', 'fire'],
    resistances: ['poison', 'bleed'],
    tacticTip: 'Step clear of Pharaoh Curse Nova telegraphs and hammer it with radiant & solar magic.'
  },
  sunspire_pyromancer: {
    weaknesses: ['frost', 'piercing'],
    resistances: ['fire'],
    tacticTip: 'Focus Sunspire Hierophants first in pyramid pulls—frost shatters their solar wards.'
  },
  raid_solar_sentinel: {
    weaknesses: ['frost', 'heavy'],
    resistances: ['fire'],
    tacticTip: 'Shatter BOTH Twin Solar Prism Pylons first to strip Khepri’s 60% damage shield!'
  },
  raid_sunspire_archon: {
    weaknesses: ['frost', 'radiant'],
    resistances: ['fire'],
    tacticTip: 'Break Solarius’s Phase 2 Solar Ward shield at 50% HP for a massive stagger window, then survive Phase 3 Zenith Supernova at 25% HP!'
  }
};

export function getMonsterWeaknessProfile(templateId: string): MonsterWeaknessProfile {
  const explicit = MONSTER_WEAKNESS_PROFILES[templateId];
  if (explicit) return explicit;
  const tpl = MONSTER_TEMPLATES[templateId];
  if (!tpl) {
    return {
      weaknesses: ['heavy'],
      resistances: [],
      tacticTip: 'Watch its attack windup and counter during recovery frames.'
    };
  }
  const tags = tpl.zoneTags.join(' ').toLowerCase();
  if (tags.includes('frost') || tags.includes('glacier')) {
    return {
      weaknesses: ['fire'],
      resistances: ['frost'],
      tacticTip: 'Fire burns cleanly through frost-hardened hides.'
    };
  }
  if (tags.includes('caldera') || tags.includes('ashen')) {
    return {
      weaknesses: ['frost'],
      resistances: ['fire'],
      tacticTip: 'Frost cools molten armor and exposes clean punish windows.'
    };
  }
  if (tags.includes('catacombs') || tags.includes('ruins')) {
    return {
      weaknesses: ['radiant', 'heavy'],
      resistances: ['poison'],
      tacticTip: 'Radiant strikes and heavy melee overwhelm undead foes.'
    };
  }
  return {
    weaknesses: ['fire', 'piercing'],
    resistances: [],
    tacticTip: 'Read its telegraphed stance and counter right after it swings.'
  };
}

export function getAttackAffinityTags(params: {
  classId: ClassId;
  subClassId?: SubClassId | null;
  actionKey: string;
  isFallbackRanged?: boolean;
  isUnarmed?: boolean;
}): CombatAffinityTag[] {
  const { classId, subClassId, actionKey, isFallbackRanged, isUnarmed } = params;
  const tags = new Set<CombatAffinityTag>();
  const key = actionKey.toLowerCase();

  if (
    key.includes('fire') ||
    key.includes('pyro') ||
    key.includes('cinder') ||
    key.includes('inferno') ||
    key.includes('starfall') ||
    key.includes('supernova') ||
    key.includes('singularity')
  ) {
    tags.add('fire');
  }
  if (
    key.includes('frost') ||
    key.includes('cryo') ||
    key.includes('glacial') ||
    key.includes('shatter') ||
    key.includes('snare') ||
    key.includes('ice_') ||
    key.includes('rime')
  ) {
    tags.add('frost');
  }
  if (
    key.includes('holy') ||
    key.includes('radiant') ||
    key.includes('paladin') ||
    key.includes('aegis') ||
    key.includes('smite') ||
    key.includes('templar') ||
    key.includes('hammerfall')
  ) {
    tags.add('radiant');
  }
  if (
    key.includes('venom') ||
    key.includes('poison') ||
    key.includes('warden') ||
    key.includes('blightstorm') ||
    key.includes('pathfinder') ||
    key === 'ranger_volley'
  ) {
    tags.add('poison');
  }
  if (
    key.includes('bleed') ||
    key.includes('rend') ||
    key.includes('whirlwind') ||
    key.includes('cleave') ||
    key.includes('berserker') ||
    key.includes('warlord') ||
    key.includes('sunder')
  ) {
    tags.add('bleed');
  }
  if (
    key.includes('arrow') ||
    key.includes('piercing') ||
    key.includes('shot') ||
    key.includes('barrage') ||
    key.includes('volley') ||
    key.includes('sniper') ||
    key.includes('marksman') ||
    key.includes('starbolt') ||
    key.includes('ranger') ||
    key.includes('lance')
  ) {
    if (classId !== 'wizard') tags.add('piercing');
  }

  if (classId === 'wizard') {
    tags.add('magic');
    if (!tags.has('fire') && !tags.has('frost')) {
      tags.add(subClassId === 'cryomancer' ? 'frost' : 'fire');
    }
  } else if (classId === 'ranger') {
    tags.add('piercing');
  } else if (classId === 'knight') {
    if (isFallbackRanged) {
      tags.add('piercing');
    } else if (isUnarmed) {
      tags.add('heavy');
    } else {
      tags.add('heavy');
      if (subClassId === 'paladin' && !tags.has('radiant')) tags.add('radiant');
      else if (!tags.has('radiant') && !tags.has('bleed')) tags.add('bleed');
    }
  } else {
    tags.add(isFallbackRanged ? 'piercing' : 'heavy');
  }

  return Array.from(tags);
}

export interface AffinityDamageCheck {
  mult: number;
  outcome: 'weak' | 'resist' | 'neutral';
  matchedTag: CombatAffinityTag | null;
}

export function evaluateMonsterDamageAffinity(
  monsterTemplateId: string,
  attackTags: readonly CombatAffinityTag[]
): AffinityDamageCheck {
  const profile = getMonsterWeaknessProfile(monsterTemplateId);
  for (const tag of attackTags) {
    if (profile.weaknesses.includes(tag)) {
      return { mult: 1.15, outcome: 'weak', matchedTag: tag };
    }
  }
  for (const tag of attackTags) {
    if (profile.resistances.includes(tag)) {
      return { mult: 0.9, outcome: 'resist', matchedTag: tag };
    }
  }
  return { mult: 1, outcome: 'neutral', matchedTag: null };
}

export function computeMonsterPowerLevel(tpl: MonsterTemplate): number {
  const statScore = tpl.maxHp * 0.045 + tpl.attack * 0.85 + tpl.defense * 1.15;
  const abilityMult =
    1 +
    (tpl.charge ? 0.08 : 0) +
    (tpl.projectile ? 0.08 : 0) +
    (tpl.slam ? 0.12 : 0) +
    (tpl.isBoss ? 0.15 : 0);
  return Math.max(10, Math.round(statScore * abilityMult));
}

export function computePlayerPowerLevel(player: PlayerState, nowMs = Date.now()): number {
  const stats = computePlayerStats(player, nowMs);
  const offense = player.classId === 'wizard' ? stats.magicPower : stats.attackPower;
  return Math.max(10, Math.round(stats.maxHp * 0.045 + offense * 1.2 + stats.defense * 1.4 + stats.critChance * 0.6));
}

export function getPowerThreatAssessment(
  monsterPower: number,
  playerPower: number
): { label: string; color: string } {
  const ratio = monsterPower / Math.max(1, playerPower);
  if (ratio <= 0.65) return { label: 'Easy', color: '#86efac' };
  if (ratio <= 1.15) return { label: 'Matched', color: '#fde047' };
  if (ratio <= 1.65) return { label: 'Tough', color: '#fb923c' };
  return { label: 'Deadly', color: '#f87171' };
}

export function getMonsterBehaviorNotes(tpl: MonsterTemplate): string[] {
  const notes: string[] = [];
  const atkSec = (tpl.attackCooldownMs / 1000).toFixed(1);
  notes.push(`Attack Cadence: ~${atkSec}s • Aggro Range: ${tpl.aggroRange} tiles`);
  if (tpl.charge) {
    notes.push(`Telegraphed Charge (${tpl.charge.label ?? 'Rush'}) — ${Math.round(tpl.charge.damageMult * 100)}% dmg`);
  }
  if (tpl.projectile) {
    const style = tpl.projectile.radial ? '360° Radial Ring' : `${tpl.projectile.count}-shot Volley`;
    notes.push(`Ranged ${style} (${tpl.projectile.range} tile reach)`);
  }
  if (tpl.slam) {
    notes.push(`AoE Telegraph: ${tpl.slam.label} (${tpl.slam.radius} tile blast, ${Math.round(tpl.slam.damageMult * 100)}% dmg)`);
  }
  if (tpl.isBoss) {
    notes.push('Boss Phase 2 at 50% HP: gains protective Ward & summons allies');
  }
  return notes;
}

export interface BestiarySpeciesBonus {
  kills: number;
  tier: number;
  tierLabel: string;
  goldMult: number;
  dropMult: number;
  nextKills: number | null;
}

export interface BestiaryResearchProgress {
  kills: number;
  maxKills: number;
  pct: number;
  stageLabel: string;
  hasIdentity: boolean;
  hasPowerLevel: boolean;
  hasVitals: boolean;
  hasWeaknesses: boolean;
  hasDropsStarted: boolean;
  hasBehavior: boolean;
  hasRatesStarted: boolean;
  isComplete: boolean;
  revealedDropItems: number;
  revealedDropRates: number;
  nextUnlockKills: number | null;
  nextUnlockLabel: string | null;
}

export interface BestiaryDropView {
  templateId: string;
  name: string;
  icon: string;
  chancePct: number;
  rarity: Rarity;
  obtainedBefore: boolean;
  itemRevealed: boolean;
  rateRevealed: boolean;
}

export interface BestiaryEntry {
  templateId: string;
  name: string;
  sprite: string;
  level: number;
  powerLevel: number;
  maxHp: number;
  attack: number;
  defense: number;
  xpReward: number;
  goldMin: number;
  goldMax: number;
  isBoss: boolean;
  isWorldBoss: boolean;
  combatRole: string;
  combatStyle: 'World Boss' | 'Boss' | 'Charger' | 'Ranged' | 'Melee';
  primaryZoneTag: string;
  zoneLabel: string;
  kills: number;
  discovered: boolean;
  bonus: BestiarySpeciesBonus;
  research: BestiaryResearchProgress;
  weaknessProfile: MonsterWeaknessProfile;
  behaviorNotes: string[];
  drops: BestiaryDropView[];
}

const ZONE_TAG_LABELS: Record<string, string> = {
  meadows: 'Whispering Meadows',
  lair_slime_crack: 'Slime Crack (Meadows Lair)',
  lair_mill_cellar: 'Old Mill Cellar (Meadows Lair)',
  lair_whisper_hollow: 'Mossy Tree Hollow (Whisperwood Lair)',
  sunbrook_crossing: 'Sunbrook Crossing',
  lair_goblin_hut: 'Goblin Raider Hut (Sunbrook Lair)',
  lair_prospector_shaft: 'Collapsed Mine Pocket (Quarry Lair)',
  ironpeak_depths: 'Ironpeak Deep Shafts',
  briarwood_thicket: 'Briarwood Thicket',
  lair_spider_hollow: 'Spider Hollow (Briarwood Lair)',
  blightwood_glade: 'Blightwood Glade',
  lair_blight_burrow: 'Blighted Root Cavern (Blightwood Lair)',
  goblin_outpost: 'Goblin Outpost',
  lair_goblin_war_tunnel: 'Goblin War-Tunnel (Outpost Lair)',
  ironfang_timberlands: 'Ironfang Timberlands',
  lair_ironfang_mine: 'Collapsed Ironfang Drift (Timberlands Lair)',
  bonechill_barrows: 'Bonechill Barrows',
  sunken_catacombs: 'Sunken Catacombs',
  lair_bone_reliquary: 'Sealed Bone Reliquary (Catacombs Lair)',
  ironfang_fortress: 'Ironfang Fortress',
  pq_warfront: 'Ironfang Warfront PQ',
  ruins: 'Ashen Ruins',
  lair_cinder_vault: 'Sunken Cinder Vault (Ruins Lair)',
  cinder_flats: 'Cinder Flats',
  foundry_approach: 'Foundry Viaduct',
  lair_slag_kiln: 'Subterranean Slag Kiln (Foundry Lair)',
  slag_trenches: 'Slag Siege Trenches',
  ashen_citadel: 'Ashen Citadel',
  lair_ash_reliquary: 'Sealed Ash Reliquary (Citadel Lair)',
  pq_ashen_citadel_raid: 'Ashen Citadel Guild Raid (8P)',
  sunscorched_dunes: 'Sunscorched Dunes',
  lair_scarab_vault: 'Buried Scarab Vault (Dunes Lair)',
  dune_caravan_road: 'Dune Caravan Road',
  mirage_canyon: 'Mirage Canyon',
  lair_mirage_cistern: 'Sunken Mirage Cistern (Canyon Lair)',
  sunken_obelisk_basin: 'Sunken Obelisk Basin',
  lair_sunspire_crypt: 'Sunspire Pharaoh Crypt (Basin Lair)',
  sunspire_approaches: 'Sunspire Approaches',
  pq_sunspire_vault_raid: 'Sunspire Vault Guild Raid (8P)',
  frostpeak_summit: 'Frostpeak Summit',
  glacier_ridge: 'Glacier Ridge',
  obsidian_caldera: 'Obsidian Caldera',
  caldera_core: 'Caldera Core',
  pq: 'Party Quests & Rifts',
  world_boss: 'World Boss'
};

const ZONE_SORT_ORDER: Record<string, number> = {
  meadows: 1,
  lair_slime_crack: 1.2,
  lair_mill_cellar: 1.4,
  lair_whisper_hollow: 1.8,
  sunbrook_crossing: 2,
  lair_goblin_hut: 2.3,
  lair_prospector_shaft: 2.7,
  ironpeak_depths: 3,
  briarwood_thicket: 4,
  lair_spider_hollow: 4.3,
  blightwood_glade: 5,
  lair_blight_burrow: 5.3,
  goblin_outpost: 6,
  lair_goblin_war_tunnel: 6.2,
  ironfang_timberlands: 6.4,
  lair_ironfang_mine: 6.6,
  bonechill_barrows: 6.8,
  sunken_catacombs: 7,
  lair_bone_reliquary: 7.2,
  ironfang_fortress: 7.5,
  pq_warfront: 7.8,
  ruins: 8,
  lair_cinder_vault: 8.2,
  cinder_flats: 8.4,
  foundry_approach: 8.6,
  lair_slag_kiln: 8.7,
  slag_trenches: 8.8,
  ashen_citadel: 9,
  lair_ash_reliquary: 9.2,
  pq_ashen_citadel_raid: 9.5,
  sunscorched_dunes: 10,
  lair_scarab_vault: 10.2,
  dune_caravan_road: 10.4,
  mirage_canyon: 10.6,
  lair_mirage_cistern: 10.8,
  sunken_obelisk_basin: 11.0,
  lair_sunspire_crypt: 11.2,
  sunspire_approaches: 11.4,
  pq_sunspire_vault_raid: 11.6,
  frostpeak_summit: 12,
  glacier_ridge: 13,
  obsidian_caldera: 14,
  caldera_core: 15,
  pq: 16,
  world_boss: 17
};

const RARITY_SORT_RANK: Record<Rarity, number> = {
  common: 0,
  uncommon: 1,
  rare: 2,
  epic: 3,
  mythic: 4
};

export function getBestiaryResearchProgress(rawKills: number, totalDrops: number): BestiaryResearchProgress {
  const kills = Math.max(0, Math.floor(rawKills));
  const pct = Math.min(100, Math.floor((kills / BESTIARY_MAX_KILLS) * 100));
  const hasIdentity = kills >= BESTIARY_INTEL_THRESHOLDS.identity;
  const hasPowerLevel = kills >= BESTIARY_INTEL_THRESHOLDS.powerLevel;
  const hasVitals = kills >= BESTIARY_INTEL_THRESHOLDS.vitals;
  const hasWeaknesses = kills >= BESTIARY_INTEL_THRESHOLDS.weaknesses;
  const hasDropsStarted = kills >= BESTIARY_INTEL_THRESHOLDS.dropsStart;
  const hasBehavior = kills >= BESTIARY_INTEL_THRESHOLDS.behavior;
  const hasRatesStarted = kills >= BESTIARY_INTEL_THRESHOLDS.ratesStart;
  const isComplete = kills >= BESTIARY_INTEL_THRESHOLDS.complete;

  const revealedDropItems =
    totalDrops <= 0 || !hasDropsStarted
      ? 0
      : kills >= BESTIARY_INTEL_THRESHOLDS.dropsFull
        ? totalDrops
        : Math.min(
            totalDrops,
            Math.max(
              1,
              Math.ceil(
                ((kills - (BESTIARY_INTEL_THRESHOLDS.dropsStart - 1)) /
                  (BESTIARY_INTEL_THRESHOLDS.dropsFull - BESTIARY_INTEL_THRESHOLDS.dropsStart + 1)) *
                  totalDrops
              )
            )
          );

  const revealedDropRates =
    totalDrops <= 0 || !hasRatesStarted
      ? 0
      : isComplete
        ? totalDrops
        : totalDrops === 1
          ? 0
          : Math.min(
              Math.min(revealedDropItems, totalDrops - 1),
              Math.max(
                1,
                Math.floor(
                  ((kills - (BESTIARY_INTEL_THRESHOLDS.ratesStart - 5)) /
                    (BESTIARY_MAX_KILLS - BESTIARY_INTEL_THRESHOLDS.ratesStart + 5)) *
                    totalDrops
                )
              )
            );

  let stageLabel = 'Unrecorded';
  if (isComplete) stageLabel = 'Mastered';
  else if (hasRatesStarted) stageLabel = 'Slayer';
  else if (hasDropsStarted) stageLabel = 'Hunter';
  else if (hasWeaknesses) stageLabel = 'Analyzed';
  else if (hasVitals) stageLabel = 'Tracker';
  else if (hasPowerLevel) stageLabel = 'Tracked';
  else if (hasIdentity) stageLabel = 'Sighted';

  let nextUnlockKills: number | null = null;
  let nextUnlockLabel: string | null = null;
  if (!hasIdentity) {
    nextUnlockKills = BESTIARY_INTEL_THRESHOLDS.identity;
    nextUnlockLabel = 'Appearance, Name & Zone';
  } else if (!hasPowerLevel) {
    nextUnlockKills = BESTIARY_INTEL_THRESHOLDS.powerLevel;
    nextUnlockLabel = 'Power Level & Rewards';
  } else if (!hasVitals) {
    nextUnlockKills = BESTIARY_INTEL_THRESHOLDS.vitals;
    nextUnlockLabel = 'HP/ATK/DEF & Tracker ★';
  } else if (!hasWeaknesses) {
    nextUnlockKills = BESTIARY_INTEL_THRESHOLDS.weaknesses;
    nextUnlockLabel = 'Weaknesses & Resistances';
  } else if (!hasDropsStarted) {
    nextUnlockKills = BESTIARY_INTEL_THRESHOLDS.dropsStart;
    nextUnlockLabel = 'Drop Table & Hunter ★★';
  } else if (!hasBehavior) {
    nextUnlockKills = BESTIARY_INTEL_THRESHOLDS.behavior;
    nextUnlockLabel = 'Exact Drop % & Slayer ★★★';
  } else if (revealedDropItems < totalDrops && kills < BESTIARY_INTEL_THRESHOLDS.dropsFull) {
    nextUnlockKills = BESTIARY_INTEL_THRESHOLDS.dropsFull;
    nextUnlockLabel = 'All Rare Drop Items';
  } else if (!isComplete) {
    nextUnlockKills = BESTIARY_MAX_KILLS;
    nextUnlockLabel = 'All Exact Drop % & Master ★★★★';
  }

  return {
    kills,
    maxKills: BESTIARY_MAX_KILLS,
    pct,
    stageLabel,
    hasIdentity,
    hasPowerLevel,
    hasVitals,
    hasWeaknesses,
    hasDropsStarted,
    hasBehavior,
    hasRatesStarted,
    isComplete,
    revealedDropItems,
    revealedDropRates,
    nextUnlockKills,
    nextUnlockLabel
  };
}

export function getBestiaryUnlockToast(
  tpl: Pick<MonsterTemplate, 'name'>,
  nextKills: number
): { text: string; tone: 'info' | 'success' } | null {
  if (nextKills === BESTIARY_INTEL_THRESHOLDS.identity) {
    return {
      text: `Bestiary Logged: ${tpl.name} (1/100) — Name, level & habitat recorded!`,
      tone: 'info'
    };
  }
  if (nextKills === BESTIARY_INTEL_THRESHOLDS.powerLevel) {
    return {
      text: `Bestiary Intel: ${tpl.name} (5/100) — Power Level & XP/Gold rewards unlocked!`,
      tone: 'info'
    };
  }
  if (nextKills === BESTIARY_INTEL_THRESHOLDS.vitals) {
    return {
      text: `Bestiary Mastery: ${tpl.name} — Tracker ★ (10/100 • +3% Gold • Combat stats unlocked!)`,
      tone: 'success'
    };
  }
  if (nextKills === BESTIARY_INTEL_THRESHOLDS.weaknesses) {
    return {
      text: `Bestiary Intel: ${tpl.name} (20/100) — Combat Weaknesses & resistances unlocked!`,
      tone: 'info'
    };
  }
  if (nextKills === BESTIARY_INTEL_THRESHOLDS.dropsStart) {
    return {
      text: `Bestiary Mastery: ${tpl.name} — Hunter ★★ (25/100 • +5% Gold/Drops • Drop cataloging started!)`,
      tone: 'success'
    };
  }
  if (nextKills === BESTIARY_INTEL_THRESHOLDS.behavior) {
    return {
      text: `Bestiary Mastery: ${tpl.name} — Slayer ★★★ (50/100 • +8% Gold, +10% Drops • Exact drop % calibrating!)`,
      tone: 'success'
    };
  }
  if (nextKills === BESTIARY_INTEL_THRESHOLDS.dropsFull) {
    return {
      text: `Bestiary Intel: ${tpl.name} (65/100) — All rare drop items identified! Reach 100 for exact % rates.`,
      tone: 'info'
    };
  }
  if (nextKills === BESTIARY_MAX_KILLS) {
    return {
      text: `Bestiary Complete: ${tpl.name} — Master ★★★★ (100/100 • +10% Gold, +12% Drops • Full dossier unlocked!)`,
      tone: 'success'
    };
  }
  return null;
}

export function getBestiarySpeciesBonus(
  player: Pick<PlayerState, 'bestiaryKills'>,
  monsterTemplateId: string
): BestiarySpeciesBonus {
  const kills = Math.max(0, player.bestiaryKills?.[monsterTemplateId] ?? 0);
  let active: BestiaryMilestone | null = null;
  let nextKills: number | null = BESTIARY_MILESTONES[0].kills;

  for (const m of BESTIARY_MILESTONES) {
    if (kills >= m.kills) {
      active = m;
      nextKills = null;
    } else if (nextKills === null || m.kills < nextKills) {
      nextKills = m.kills;
    }
  }

  return {
    kills,
    tier: active?.tier ?? 0,
    tierLabel: active?.label ?? (kills > 0 ? 'Sighted' : 'Unrecorded'),
    goldMult: 1 + (active?.bonusGoldPct ?? 0),
    dropMult: 1 + (active?.bonusDropPct ?? 0),
    nextKills
  };
}

function resolveCombatStyle(tpl: MonsterTemplate, isWorldBoss: boolean): BestiaryEntry['combatStyle'] {
  if (isWorldBoss) return 'World Boss';
  if (tpl.isBoss) return 'Boss';
  if (tpl.charge) return 'Charger';
  if (tpl.projectile) return 'Ranged';
  return 'Melee';
}

export function getBestiaryEntries(player: Pick<PlayerState, 'bestiaryKills' | 'collectionLog'>): BestiaryEntry[] {
  const entries: BestiaryEntry[] = [];
  for (const tpl of Object.values(MONSTER_TEMPLATES)) {
    if (tpl.isTrainingDummy || tpl.zoneTags.some((z) => isTutorialZoneId(z))) continue;
    const isWorldBoss = Boolean(WORLD_BOSS_BY_TEMPLATE[tpl.id]);
    const primaryZoneTag = isWorldBoss
      ? 'world_boss'
      : tpl.zoneTags.find((tag) => tag in ZONE_TAG_LABELS) ?? tpl.zoneTags[0] ?? 'meadows';
    const kills = Math.max(0, player.bestiaryKills?.[tpl.id] ?? 0);
    const bonus = getBestiarySpeciesBonus(player, tpl.id);

    const rawDrops = tpl.drops
      .map((drop) => {
        const itemTpl = ITEM_TEMPLATES[drop.templateId];
        if (!itemTpl) return null;
        return {
          templateId: drop.templateId,
          name: itemTpl.name,
          icon: itemTpl.icon,
          chancePct: Math.max(0.1, Number((drop.chance * 100).toFixed(1))),
          rarity: drop.minRarity ?? itemTpl.defaultRarity ?? 'common',
          obtainedBefore: (player.collectionLog?.[drop.templateId] ?? 0) > 0
        };
      })
      .filter((d): d is Omit<BestiaryDropView, 'itemRevealed' | 'rateRevealed'> => Boolean(d))
      .sort((a, b) => {
        if (b.chancePct !== a.chancePct) return b.chancePct - a.chancePct;
        const ra = RARITY_SORT_RANK[a.rarity] ?? 0;
        const rb = RARITY_SORT_RANK[b.rarity] ?? 0;
        if (ra !== rb) return ra - rb;
        return a.name.localeCompare(b.name);
      });

    const research = getBestiaryResearchProgress(kills, rawDrops.length);
    const drops: BestiaryDropView[] = rawDrops.map((d, idx) => ({
      ...d,
      itemRevealed: idx < research.revealedDropItems,
      rateRevealed: idx < research.revealedDropRates
    }));

    entries.push({
      templateId: tpl.id,
      name: tpl.name,
      sprite: tpl.sprite,
      level: tpl.level,
      powerLevel: computeMonsterPowerLevel(tpl),
      maxHp: tpl.maxHp,
      attack: tpl.attack,
      defense: tpl.defense,
      xpReward: tpl.xpReward,
      goldMin: tpl.goldMin,
      goldMax: tpl.goldMax,
      isBoss: tpl.isBoss,
      isWorldBoss,
      combatRole: tpl.combatRole ?? resolveCombatStyle(tpl, isWorldBoss),
      combatStyle: resolveCombatStyle(tpl, isWorldBoss),
      primaryZoneTag,
      zoneLabel: ZONE_TAG_LABELS[primaryZoneTag] ?? primaryZoneTag,
      kills,
      discovered: research.hasIdentity,
      bonus,
      research,
      weaknessProfile: getMonsterWeaknessProfile(tpl.id),
      behaviorNotes: getMonsterBehaviorNotes(tpl),
      drops
    });
  }

  entries.sort((a, b) => {
    const za = ZONE_SORT_ORDER[a.primaryZoneTag] ?? 99;
    const zb = ZONE_SORT_ORDER[b.primaryZoneTag] ?? 99;
    if (za !== zb) return za - zb;
    if (a.level !== b.level) return a.level - b.level;
    return a.name.localeCompare(b.name);
  });
  return entries;
}

export function getBestiarySummary(player: Pick<PlayerState, 'bestiaryKills' | 'collectionLog'>): {
  discoveredCount: number;
  totalCount: number;
  masteredCount: number;
  totalKills: number;
  avgResearchPct: number;
} {
  const entries = getBestiaryEntries(player);
  let discoveredCount = 0;
  let masteredCount = 0;
  let totalKills = 0;
  let totalPct = 0;
  for (const e of entries) {
    if (e.discovered) discoveredCount += 1;
    if (e.research.isComplete) masteredCount += 1;
    totalKills += e.kills;
    totalPct += e.research.pct;
  }
  const avgResearchPct = entries.length > 0 ? Math.round(totalPct / entries.length) : 0;
  return { discoveredCount, totalCount: entries.length, masteredCount, totalKills, avgResearchPct };
}
