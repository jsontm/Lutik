import {
  computePlayerStats,
  createItemInstance,
  createNewPlayer,
  GameWorld,
  generateId,
  getZoneBlueprintById,
  MAX_CHARACTER_SLOTS,
  normalizeActionBars,
  normalizeLoadedPlayer,
  type CharacterSlotSummary,
  type CharacterStore,
  type ClassId,
  type EquipSlot,
  type ItemInstance,
  type PlayerState
} from '@lutik/shared';
import type { ActiveAccountSession } from './accountClient';
import type { LocalNetworkTransport } from './network';

const PLAYTEST_ACCOUNT_ID = 'playtest_slice1_account';
const PLAYTEST_STORAGE_KEY = 'lutik_combat_feel_slice1_roster_v2';

interface PlaytestRosterEntry {
  slotIndex: number;
  state: PlayerState;
  updatedAt: number;
}

function makeItem(templateId: string, quantity = 1): ItemInstance {
  return createItemInstance(templateId, { id: generateId(), rarity: 'common', quantity });
}

function buildShowcaseHero(config: {
  id: string;
  slotIndex: number;
  name: string;
  classId: ClassId;
  level: number;
  jobTier: 0 | 1;
  basicAttackId: string;
  equipment: Partial<Record<EquipSlot, string>>;
  actionBars: string[][];
  skillRanks?: Record<string, number>;
  zoneId?: string;
  x?: number;
  y?: number;
  dir?: 'up' | 'down' | 'left' | 'right';
}): PlaytestRosterEntry {
  const player = createNewPlayer(config.name, config.classId, { skipTutorial: true });
  player.id = config.id;
  player.accountId = PLAYTEST_ACCOUNT_ID;
  player.level = config.level;
  player.jobTier = config.jobTier;
  player.subClass = null;
  player.basicAttackId = config.basicAttackId;
  player.zoneId = config.zoneId ?? 'valenhold';
  // Default spawn: Valenhold's SW Sparring Yard (2 tiles east of both Training Golems at x=12, y=17 & y=19)
  player.x = config.x ?? 15;
  player.y = config.y ?? 18;
  player.dir = config.dir ?? 'left';
  player.aimX = player.dir === 'right' ? 1 : player.dir === 'left' ? -1 : 0;
  player.aimY = player.dir === 'down' ? 1 : player.dir === 'up' ? -1 : 0;
  player.gold = 1000;

  // Allocate balanced core stats for each showcase tier
  if (config.level >= 20) {
    if (config.classId === 'knight') {
      player.baseStats = { str: 28, int: 6, dex: 12, vit: 26 };
    } else if (config.classId === 'ranger') {
      player.baseStats = { str: 10, int: 6, dex: 34, vit: 20 };
    } else {
      player.baseStats = { str: 6, int: 36, dex: 10, vit: 18 };
    }
  } else if (config.level >= 10) {
    // Lv.10 Melee Duelist Knight: tuned so Whispering Meadows Emerald Slimes last 4–5 tactical exchanges!
    player.baseStats = { str: 14, int: 5, dex: 10, vit: 16 };
  } else {
    player.baseStats = { str: 12, int: 5, dex: 8, vit: 12 };
  }

  player.equipment = {};
  for (const [slot, templateId] of Object.entries(config.equipment) as Array<[EquipSlot, string | undefined]>) {
    if (templateId) {
      player.equipment[slot] = makeItem(templateId);
    }
  }

  player.skillRanks = { ...(config.skillRanks ?? {}) };
  player.actionBars = config.actionBars.map((bar) => [...bar]);
  player.activeActionBar = 0;
  normalizeActionBars(player);

  // Stock plenty of potions so testers can experiment freely in Valenhold or Whispering Meadows
  player.inventory = [makeItem('health_potion', 20), makeItem('mana_potion', 20)];

  const stats = computePlayerStats(player);
  player.maxHp = stats.maxHp;
  player.hp = stats.maxHp;
  player.maxMp = stats.maxMp;
  player.mp = stats.maxMp;

  return {
    slotIndex: config.slotIndex,
    state: player,
    updatedAt: Date.now()
  };
}

function createDefaultShowcaseRoster(): PlaytestRosterEntry[] {
  return [
    buildShowcaseHero({
      id: 'pt_slime_knight',
      slotIndex: 0,
      name: 'SlimeKnight',
      classId: 'knight',
      level: 10,
      jobTier: 1,
      basicAttackId: 'basic_knight_blade',
      zoneId: 'meadows',
      x: 3,
      y: 9,
      dir: 'right',
      equipment: {
        weapon: 'iron_runeblade',
        offhand: 'aegis_kite',
        armor: 'squire_hauberk',
        helm: 'iron_coif'
      },
      actionBars: [
        ['knight_shield_block', 'knight_aegis_strike', 'beginner_nimble_step'],
        ['knight_sanctuary_mend', 'beginner_quick_patch', '']
      ]
    }),
    buildShowcaseHero({
      id: 'pt_sir_knight',
      slotIndex: 1,
      name: 'SirKnight',
      classId: 'knight',
      level: 20,
      jobTier: 1,
      basicAttackId: 'basic_knight_blade',
      equipment: {
        weapon: 'iron_runeblade',
        offhand: 'aegis_kite',
        armor: 'squire_hauberk',
        helm: 'iron_coif',
        cape: 'valenhold_diary_cape'
      },
      actionBars: [
        ['knight_radiant_cleave', 'knight_circle_of_protection', 'knight_shield_block'],
        ['knight_aegis_strike', 'knight_mystic_taunt', 'beginner_nimble_step']
      ]
    }),
    buildShowcaseHero({
      id: 'pt_bonk_rookie',
      slotIndex: 2,
      name: 'BonkRookie',
      classId: 'knight',
      level: 6,
      jobTier: 0,
      basicAttackId: 'basic_knight_stick',
      zoneId: 'meadows',
      x: 3,
      y: 9,
      dir: 'right',
      equipment: {
        weapon: 'wooden_stick',
        offhand: 'pot_lid_buckler',
        armor: 'squire_hauberk'
      },
      skillRanks: {
        bg_bash_mastery: 1,
        bg_mut_bash_crushing: 1
      },
      actionBars: [
        ['beginner_wild_swing', 'beginner_nimble_step', 'beginner_quick_patch'],
        ['beginner_pebble_toss', '', '']
      ]
    }),
    buildShowcaseHero({
      id: 'pt_bow_master',
      slotIndex: 3,
      name: 'BowMaster',
      classId: 'ranger',
      level: 20,
      jobTier: 1,
      basicAttackId: 'basic_ranger_arrow',
      equipment: {
        weapon: 'ashwood_bow',
        armor: 'scout_jerkin',
        boots: 'strider_boots'
      },
      actionBars: [
        ['ranger_shadowstep', 'ranger_volley', 'ranger_dodge_roll'],
        ['ranger_piercing_shot', 'ranger_natures_mend', 'ranger_wind_haste']
      ]
    }),
    buildShowcaseHero({
      id: 'pt_arc_mage',
      slotIndex: 4,
      name: 'ArcMage',
      classId: 'wizard',
      level: 20,
      jobTier: 1,
      basicAttackId: 'basic_wizard_firebolt',
      equipment: {
        weapon: 'apprentice_staff',
        armor: 'initiate_robe'
      },
      actionBars: [
        ['wizard_arcane_bolt', 'wizard_starfall', 'wizard_blink'],
        ['wizard_frost_nova', 'wizard_mana_barrier', 'wizard_mana_well']
      ]
    })
  ];
}

function toSummary(entry: PlaytestRosterEntry): CharacterSlotSummary {
  const s = entry.state;
  const zoneMeta = getZoneBlueprintById(s.zoneId);
  return {
    id: s.id,
    slotIndex: entry.slotIndex,
    name: s.name,
    classId: s.classId,
    jobTier: s.subClass ? 2 : (s.jobTier ?? 0),
    subClass: s.subClass ?? null,
    level: s.level,
    zoneId: s.zoneId,
    zoneName: zoneMeta?.map.name ?? 'Valenhold Haven',
    gold: s.gold,
    weaponUpgrade: s.equipment.weapon?.upgradeLevel ?? 0,
    equipped: {
      weapon: s.equipment.weapon?.templateId,
      offhand: s.equipment.offhand?.templateId,
      armor: s.equipment.armor?.templateId,
      helm: s.equipment.helm?.templateId,
      boots: s.equipment.boots?.templateId,
      ring: s.equipment.ring?.templateId
    },
    updatedAt: entry.updatedAt
  };
}

class LocalPlaytestStore implements CharacterStore {
  private entries = new Map<string, PlaytestRosterEntry>();
  private sharedBank: ItemInstance[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    try {
      const raw = window.localStorage.getItem(PLAYTEST_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PlaytestRosterEntry[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.entries.clear();
          for (const item of parsed) {
            if (item && typeof item.slotIndex === 'number' && item.state?.id && item.state?.name) {
              const normalized = normalizeLoadedPlayer(item.state);
              normalized.accountId = PLAYTEST_ACCOUNT_ID;
              this.entries.set(normalized.id, {
                slotIndex: item.slotIndex,
                state: normalized,
                updatedAt: item.updatedAt ?? Date.now()
              });
            }
          }
          if (this.entries.size > 0) return;
        }
      }
    } catch {
      // Ignore storage parsing errors and fall back to fresh showcase heroes
    }
    this.seedDefaults();
  }

  private persist(): void {
    try {
      const serialized = Array.from(this.entries.values()).map((entry) => ({
        slotIndex: entry.slotIndex,
        state: entry.state,
        updatedAt: entry.updatedAt
      }));
      window.localStorage.setItem(PLAYTEST_STORAGE_KEY, JSON.stringify(serialized));
    } catch {
      // Ignore quota / restricted browser storage
    }
  }

  seedDefaults(): void {
    this.entries.clear();
    for (const hero of createDefaultShowcaseRoster()) {
      this.entries.set(hero.state.id, hero);
    }
    this.persist();
  }

  getById(charId: string): PlaytestRosterEntry | null {
    return this.entries.get(charId) ?? null;
  }

  listSummaries(): CharacterSlotSummary[] {
    return Array.from(this.entries.values())
      .sort((a, b) => a.slotIndex - b.slotIndex)
      .map(toSummary);
  }

  createCharacter(input: {
    name: string;
    classId: ClassId;
    slotIndex: number;
    skipTutorial: boolean;
  }): { character: CharacterSlotSummary; characters: CharacterSlotSummary[] } {
    const cleanName = input.name.trim().slice(0, 18);
    if (cleanName.length < 2) {
      throw new Error('Please enter a character name (2–18 characters).');
    }
    if (input.slotIndex < 0 || input.slotIndex >= MAX_CHARACTER_SLOTS) {
      throw new Error('Invalid character slot.');
    }
    for (const existing of this.entries.values()) {
      if (existing.slotIndex === input.slotIndex) {
        throw new Error(`Slot ${input.slotIndex + 1} is already occupied.`);
      }
      if (existing.state.name.toLowerCase() === cleanName.toLowerCase()) {
        throw new Error(`A hero named "${cleanName}" already exists in your playtest roster.`);
      }
    }

    const state = createNewPlayer(cleanName, input.classId, { skipTutorial: input.skipTutorial });
    state.accountId = PLAYTEST_ACCOUNT_ID;
    if (input.skipTutorial) {
      state.zoneId = 'valenhold';
      state.x = 15;
      state.y = 18;
      state.dir = 'left';
      state.aimX = -1;
      state.aimY = 0;
    }
    const entry: PlaytestRosterEntry = {
      slotIndex: input.slotIndex,
      state,
      updatedAt: Date.now()
    };
    this.entries.set(state.id, entry);
    this.persist();
    return {
      character: toSummary(entry),
      characters: this.listSummaries()
    };
  }

  deleteCharacter(charId: string): CharacterSlotSummary[] {
    this.entries.delete(charId);
    this.persist();
    return this.listSummaries();
  }

  resetRoster(): { deletedCount: number; characters: CharacterSlotSummary[] } {
    const prevCount = this.entries.size;
    this.seedDefaults();
    return {
      deletedCount: prevCount,
      characters: this.listSummaries()
    };
  }

  async load(name: string): Promise<PlayerState | null> {
    const lower = name.toLowerCase();
    for (const entry of this.entries.values()) {
      if (entry.state.name.toLowerCase() === lower) {
        return structuredClone(entry.state);
      }
    }
    return null;
  }

  async save(player: PlayerState): Promise<void> {
    const existing = this.entries.get(player.id);
    if (!existing) return;
    const cleaned = structuredClone(player);
    delete cleaned.sharedBank;
    delete cleaned.buybackItems;
    delete cleaned.deathRecap;
    delete cleaned.unreadMarketMailCount;
    cleaned.hp = Math.max(1, cleaned.hp);
    cleaned.targetId = null;
    cleaned.isAttacking = false;
    cleaned.combatAction = null;
    existing.state = cleaned;
    existing.updatedAt = Date.now();
    this.persist();
  }

  async loadSharedBank(): Promise<ItemInstance[]> {
    return structuredClone(this.sharedBank);
  }

  async saveSharedBank(_accountId: string, items: ItemInstance[]): Promise<void> {
    this.sharedBank = structuredClone(items);
  }

  async listAllCharacters(): Promise<PlayerState[]> {
    return Array.from(this.entries.values()).map((e) => structuredClone(e.state));
  }
}

let storeSingleton: LocalPlaytestStore | null = null;
let worldSingleton: GameWorld | null = null;

function getStore(): LocalPlaytestStore {
  if (!storeSingleton) {
    storeSingleton = new LocalPlaytestStore();
  }
  return storeSingleton;
}

function getWorld(): GameWorld {
  if (!worldSingleton) {
    worldSingleton = new GameWorld(getStore());
  }
  return worldSingleton;
}

export function getLocalPlaytestSession(): ActiveAccountSession {
  const now = Date.now();
  return {
    token: 'local-playtest-token',
    serverBaseUrl: 'local://playtest',
    account: {
      id: PLAYTEST_ACCOUNT_ID,
      email: 'Combat Feel Test • Slice 1',
      displayName: 'Combat Director',
      providers: ['email'],
      maxCharacterSlots: MAX_CHARACTER_SLOTS,
      createdAt: now,
      lastLoginAt: now
    },
    characters: getStore().listSummaries()
  };
}

export function createLocalPlaytestCharacter(input: {
  name: string;
  classId: ClassId;
  slotIndex: number;
  skipTutorial: boolean;
}): { character: CharacterSlotSummary; characters: CharacterSlotSummary[] } {
  return getStore().createCharacter(input);
}

export function deleteLocalPlaytestCharacter(charId: string): { characters: CharacterSlotSummary[] } {
  return { characters: getStore().deleteCharacter(charId) };
}

export function resetLocalPlaytestRoster(): { deletedCount: number; characters: CharacterSlotSummary[] } {
  return getStore().resetRoster();
}

export function createLocalPlaytestTransport(charId: string): LocalNetworkTransport {
  const store = getStore();
  const entry = store.getById(charId);
  if (!entry) {
    throw new Error('Selected playtest hero could not be found.');
  }

  const world = getWorld();
  let activePlayerId: string | null = null;
  let activeSend: ((msg: Parameters<Parameters<LocalNetworkTransport['start']>[0]>[0]) => void) | null = null;
  let stopped = false;

  return {
    async start(emit) {
      stopped = false;
      activePlayerId = entry.state.id;
      const sendCb = (msg: Parameters<typeof emit>[0]) => {
        if (stopped) return;
        emit(msg);
      };
      activeSend = sendCb;

      const freshState = structuredClone(entry.state);
      await world.addLoadedPlayer(freshState, sendCb, { isReturning: true });
      if (!stopped) {
        world.start(50);
      }
    },
    send(msg) {
      if (stopped || !activePlayerId) return;
      world.handleMessage(activePlayerId, msg, Date.now());
    },
    stop() {
      if (stopped) return;
      stopped = true;
      const pid = activePlayerId;
      const sendCb = activeSend;
      activePlayerId = null;
      activeSend = null;
      world.stop();
      if (pid) {
        const live = world.getPlayer(pid);
        if (live) {
          void store.save(live);
        }
        void world.removePlayer(pid, { expectedSend: sendCb ?? undefined, skipSave: true });
      }
    }
  };
}
