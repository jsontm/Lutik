import { CLASS_DEFS } from './classes.js';
import { computePlayerStats, createInitialSkill, xpForNextLevel } from './combat.js';
import { createItemInstance } from './items.js';
import { OVERWORLD_BLUEPRINTS } from './maps.js';
import type { ClassId, EquipmentMap, PlayerState } from './types.js';

export const MAX_CHARACTER_SLOTS = 5;

export interface CharacterStore {
  load(name: string): Promise<PlayerState | null>;
  save(player: PlayerState): Promise<void>;
}

let fallbackCounter = 1;

export function generateId(): string {
  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  fallbackCounter += 1;
  return `id_${Date.now().toString(36)}_${fallbackCounter.toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function sanitizeName(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9 _-]/g, '').trim().slice(0, 18);
  return cleaned.length >= 2 ? cleaned : `Hero${Math.floor(100 + Math.random() * 900)}`;
}

export function normalizeLoadedPlayer(parsed: PlayerState): PlayerState {
  if (!OVERWORLD_BLUEPRINTS[parsed.zoneId]) {
    const town = OVERWORLD_BLUEPRINTS.valenhold.map;
    parsed.zoneId = 'valenhold';
    parsed.x = town.spawnX;
    parsed.y = town.spawnY;
  }
  const cls = CLASS_DEFS[parsed.classId] ?? CLASS_DEFS.knight;
  parsed.targetId = null;
  parsed.partyId = null;
  parsed.isAttacking = false;
  parsed.buffs = [];
  parsed.spellCooldowns = {};
  parsed.aimX = Number.isFinite(parsed.aimX) ? parsed.aimX : 1;
  parsed.aimY = Number.isFinite(parsed.aimY) ? parsed.aimY : 0;
  parsed.attackAnimUntil = 0;
  parsed.attackDirX = parsed.aimX;
  parsed.attackDirY = parsed.aimY;
  parsed.blockUntil = 0;
  parsed.invulnUntil = 0;

  // Ensure existing starter characters receive their class's new Level-1 defensive/mobility ability
  const signatureSpell =
    cls.id === 'knight'
      ? 'knight_shield_block'
      : cls.id === 'wizard'
        ? 'wizard_blink'
        : 'ranger_dodge_roll';
  if (!Array.isArray(parsed.equippedSpells) || parsed.equippedSpells.length === 0) {
    parsed.equippedSpells = [...cls.starterSpells];
  } else if (parsed.level <= 2 && !parsed.equippedSpells.includes(signatureSpell)) {
    parsed.equippedSpells = [...cls.starterSpells];
  }

  const derived = computePlayerStats(parsed);
  parsed.maxHp = derived.maxHp;
  parsed.maxMp = derived.maxMp;
  parsed.hp = Math.min(parsed.hp || derived.maxHp, derived.maxHp);
  parsed.mp = Math.min(parsed.mp || derived.maxMp, derived.maxMp);
  return parsed;
}

export function createNewPlayer(name: string, classId: ClassId): PlayerState {
  const cls = CLASS_DEFS[classId] ?? CLASS_DEFS.knight;
  const town = OVERWORLD_BLUEPRINTS.valenhold.map;

  const equipment: EquipmentMap = {
    weapon: createItemInstance(cls.starterWeaponId, { id: generateId(), rarity: 'common' }),
    armor: createItemInstance(cls.starterArmorId, { id: generateId(), rarity: 'common' })
  };
  if (cls.starterOffhandId) {
    equipment.offhand = createItemInstance(cls.starterOffhandId, { id: generateId(), rarity: 'common' });
  }

  const inventory = [
    createItemInstance('health_potion', { id: generateId(), quantity: 4 }),
    createItemInstance('mana_potion', { id: generateId(), quantity: 4 }),
    createItemInstance('starlight_stone', { id: generateId(), quantity: 3 }),
    createItemInstance('safe_charm', { id: generateId(), quantity: 1 })
  ];

  const player: PlayerState = {
    id: generateId(),
    name,
    classId: cls.id,
    zoneId: 'valenhold',
    x: town.spawnX,
    y: town.spawnY,
    dir: 'right',
    aimX: 1,
    aimY: 0,
    level: 1,
    xp: 0,
    xpToNext: xpForNextLevel(1),
    hp: cls.baseHp,
    maxHp: cls.baseHp,
    mp: cls.baseMp,
    maxMp: cls.baseMp,
    shieldHp: 0,
    gold: 85,
    skills: {
      melee: createInitialSkill(),
      magic: createInitialSkill(),
      distance: createInitialSkill(),
      defense: createInitialSkill()
    },
    equipment,
    inventory,
    equippedSpells: [...cls.starterSpells],
    spellCooldowns: {},
    targetId: null,
    partyId: null,
    buffs: [],
    isAttacking: false,
    lastAttackAt: 0,
    attackAnimUntil: 0,
    attackDirX: 1,
    attackDirY: 0,
    blockUntil: 0,
    invulnUntil: 0
  };

  const derived = computePlayerStats(player);
  player.maxHp = derived.maxHp;
  player.maxMp = derived.maxMp;
  player.hp = derived.maxHp;
  player.mp = derived.maxMp;
  return player;
}

export class MemoryCharacterStore implements CharacterStore {
  private readonly records = new Map<string, PlayerState>();

  async load(name: string): Promise<PlayerState | null> {
    const found = this.records.get(name.toLowerCase());
    return found ? normalizeLoadedPlayer(structuredClone(found)) : null;
  }

  async save(player: PlayerState): Promise<void> {
    this.records.set(player.name.toLowerCase(), structuredClone(player));
  }
}
