import { BEGINNER_STARTER_SPELLS, CLASS_DEFS } from './classes.js';
import { computePlayerStats, createInitialSkill, skillXpForNext, xpForNextLevel } from './combat.js';
import { ensureDailyBountiesState } from './eventsAndBounties.js';
import { ensureTownBoardState } from './questBoard.js';
import { MAX_INVENTORY_SIZE } from './inventoryUtils.js';
import { createItemInstance, getDefaultScrollSlots, getItemRequiredJobTier, ITEM_TEMPLATES } from './items.js';
import {
  INTERIOR_BLUEPRINTS,
  isTutorialZoneId,
  LAIR_BLUEPRINTS,
  OVERWORLD_BLUEPRINTS,
  TUTORIAL_BLUEPRINTS,
  TUTORIAL_ISLAND_BLUEPRINT,
  TUTORIAL_ISLAND_ZONE_ID,
  VALENHOLD_HARBOR_SPAWN
} from './maps.js';
import { isQuestRetired, STARFALL_FIRST_QUEST_ID } from './quests.js';
import { findNearestWalkablePos, isBoxWalkable, isTileWalkable } from './zoneMetadata.js';
import { getConsumableQuickSlotRole, getQuickConsumableSlots } from './skilling.js';
import {
  DEFAULT_CORE_STATS,
  getPlayerCoreStats,
  getPlayerJobTier,
  getTotalEarnedAp,
  getTotalEarnedSp,
  getTotalSpentAp,
  getTotalSpentSp,
  SKILL_NODE_MAP,
  STARTING_SP,
  SUBCLASS_DEFS
} from './skillTree.js';
import {
  getDefaultBasicAttackId,
  getEquippedBasicAttack,
  getEquippedMainSpell,
  getSpellsForClass,
  isMovementSlotSpell,
  isSpellUnlockedForPlayer,
  SPELLS
} from './spells.js';
import {
  isTutorialTownNpcId,
  isValenholdTutorialStep,
  isValidTutorialMenuId,
  isValidTutorialStepId
} from './tutorialGuide.js';
import {
  MAX_GEAR_LOADOUTS,
  type ClassId,
  type EquipmentMap,
  type GuildState,
  type ItemInstance,
  type JobTier,
  type MarketPersistState,
  type PlayerState,
  type SubClassId
} from './types.js';

export const MAX_CHARACTER_SLOTS = 5;
export const MAX_ACTION_BARS = 8;
export const ACTION_BAR_SLOTS = 5;
export const DEFAULT_ACTION_BAR_COUNT = 2;
export const MOVEMENT_SLOT_COUNT = 2;

export const BINDABLE_ACTION_ITEMS = new Set(['item:health_potion', 'item:mana_potion']);

export function isBindableActionItem(entry: string): boolean {
  if (!entry.startsWith('item:')) return false;
  const tplId = entry.slice('item:'.length);
  const role = getConsumableQuickSlotRole(tplId);
  return role === 'food_hp' || role === 'mp_potion';
}

export function isValidActionBarSlot(
  entry: unknown,
  classId: ClassId,
  level: number,
  subClass?: SubClassId | null,
  jobTier?: JobTier
): entry is string {
  if (typeof entry !== 'string') return false;
  if (entry === '') return true;
  if (BINDABLE_ACTION_ITEMS.has(entry) || isBindableActionItem(entry)) return true;
  const spell = SPELLS[entry];
  if (!spell) return false;
  return isSpellUnlockedForPlayer(
    { classId, level, subClass: subClass ?? null, jobTier: subClass ? 2 : (jobTier ?? 0) },
    spell
  );
}

export function isValidMovementSlot(
  entry: unknown,
  classId: ClassId,
  level: number,
  subClass?: SubClassId | null,
  jobTier?: JobTier
): entry is string {
  if (typeof entry !== 'string') return false;
  if (entry === '') return true;
  const spell = SPELLS[entry];
  if (!spell || !isMovementSlotSpell(spell)) return false;
  return isSpellUnlockedForPlayer(
    { classId, level, subClass: subClass ?? null, jobTier: subClass ? 2 : (jobTier ?? 0) },
    spell
  );
}

export function getDefaultMovementSlots(
  classId: ClassId,
  level: number,
  subClass?: SubClassId | null,
  jobTier: JobTier = subClass ? 2 : 0
): [string, string] {
  const tier: JobTier = subClass ? 2 : jobTier;
  let raw: [string, string];
  if (tier < 1) {
    raw = ['beginner_nimble_step', ''];
  } else if (classId === 'ranger') {
    raw = ['ranger_dodge_roll', ''];
  } else if (classId === 'wizard') {
    raw = ['wizard_blink', ''];
  } else {
    raw = ['beginner_nimble_step', ''];
  }
  return [
    isValidActionBarSlot(raw[0], classId, level, subClass, tier) ? raw[0] : '',
    isValidActionBarSlot(raw[1], classId, level, subClass, tier) ? raw[1] : ''
  ];
}

export function normalizeMovementSlots(player: PlayerState): [string, string] {
  const bars = Array.isArray(player.actionBars) ? player.actionBars : [];
  const activeIdx = Math.max(0, Math.min(Math.max(0, bars.length - 1), Math.floor(player.activeActionBar ?? 0)));
  const activeBar = bars[activeIdx];
  if (activeBar && activeBar.length >= ACTION_BAR_SLOTS) {
    player.movementSlots = [activeBar[3] ?? '', activeBar[4] ?? ''];
    return player.movementSlots;
  }
  const cls = CLASS_DEFS[player.classId] ?? CLASS_DEFS.knight;
  const tier = getPlayerJobTier(player);
  if (!Array.isArray(player.movementSlots)) {
    player.movementSlots = getDefaultMovementSlots(cls.id, player.level, player.subClass, tier);
  } else {
    const s0 = isValidActionBarSlot(player.movementSlots[0], cls.id, player.level, player.subClass, tier)
      ? player.movementSlots[0]
      : '';
    const s1 = isValidActionBarSlot(player.movementSlots[1], cls.id, player.level, player.subClass, tier)
      ? player.movementSlots[1]
      : '';
    player.movementSlots = [s0, s1];
  }
  return player.movementSlots;
}

function buildDefaultPrimaryBar(
  classId: ClassId,
  level: number,
  subClass: SubClassId | null | undefined,
  jobTier: JobTier
): string[] {
  const cls = CLASS_DEFS[classId] ?? CLASS_DEFS.knight;
  const tier: JobTier = subClass ? 2 : jobTier;
  const valid = (id: string) => (isValidActionBarSlot(id, cls.id, level, subClass, tier) ? id : '');

  if (tier < 1) {
    // Lv.1-9 Beginner: Pebble on bottom-left (Slot 1), open mid-left (Slot 2), Patch on top (Slot 3),
    // Step on bottom-right (Slot 4), open upper-right (Slot 5) — zero duplicate Step!
    return [valid('beginner_pebble_toss'), '', valid('beginner_quick_patch'), valid('beginner_nimble_step'), ''];
  }

  // 1st / 2nd Job default: place non-movement starters on the left arc and the class dodge skill on bottom-right (Slot 4)
  const [defaultRight0] = getDefaultMovementSlots(cls.id, level, subClass, tier);
  const leftSlots = [0, 1, 2].map((i) => {
    const id = cls.starterSpells[i] ?? '';
    if (!id || id === defaultRight0) return '';
    return valid(id);
  });
  return [leftSlots[0], leftSlots[1], leftSlots[2], valid(defaultRight0), ''];
}

export function getDefaultActionBars(
  classId: ClassId,
  level: number,
  fallbackEquipped?: string[],
  subClass?: SubClassId | null,
  jobTier: JobTier = subClass ? 2 : 0
): string[][] {
  const cls = CLASS_DEFS[classId] ?? CLASS_DEFS.knight;
  const tier: JobTier = subClass ? 2 : jobTier;
  const defaultSeed = tier >= 1 ? cls.starterSpells : BEGINNER_STARTER_SPELLS;
  const matchesDefaultSeed =
    !Array.isArray(fallbackEquipped) ||
    fallbackEquipped.length === 0 ||
    (fallbackEquipped.length === defaultSeed.length &&
      defaultSeed.every((id, idx) => fallbackEquipped[idx] === id));

  let bar1: string[];
  if (matchesDefaultSeed) {
    bar1 = buildDefaultPrimaryBar(cls.id, level, subClass, tier);
  } else {
    bar1 = Array.from({ length: ACTION_BAR_SLOTS }, (_, i) => {
      const id = fallbackEquipped[i] ?? '';
      return isValidActionBarSlot(id, cls.id, level, subClass, tier) ? id : '';
    });
  }

  // Bar 2 starts with any additional unlocked abilities, leaving remaining slots ready to bind
  const extraUnlocked = getSpellsForClass(cls.id, subClass)
    .filter(
      (sp) =>
        isSpellUnlockedForPlayer({ classId: cls.id, level, subClass: subClass ?? null, jobTier: tier }, sp) &&
        !bar1.includes(sp.id)
    )
    .map((sp) => sp.id);
  const bar2 = Array.from({ length: ACTION_BAR_SLOTS }, (_, i) => extraUnlocked[i] ?? '');
  return [bar1, bar2];
}

export function syncEquippedFromActiveBar(player: PlayerState): void {
  const bars = player.actionBars;
  if (!bars || bars.length === 0) return;
  const idx = Math.max(0, Math.min(bars.length - 1, Math.floor(player.activeActionBar ?? 0)));
  player.activeActionBar = idx;
  const activeBar = bars[idx];
  player.movementSlots = [activeBar[3] ?? '', activeBar[4] ?? ''];
  const activeSpells = activeBar.filter((entry) => Boolean(entry && SPELLS[entry]));
  if (activeSpells.length > 0) {
    player.equippedSpells = activeSpells;
  } else {
    const anyBarSpells = bars.flat().filter((entry, i, arr) => Boolean(entry && SPELLS[entry] && arr.indexOf(entry) === i));
    player.equippedSpells = anyBarSpells.slice(0, ACTION_BAR_SLOTS);
  }
}

export function normalizeActionBars(player: PlayerState): string[][] {
  const cls = CLASS_DEFS[player.classId] ?? CLASS_DEFS.knight;
  const tier = getPlayerJobTier(player);
  const legacyMove: [string, string] = Array.isArray(player.movementSlots)
    ? [
        isValidActionBarSlot(player.movementSlots[0], cls.id, player.level, player.subClass, tier)
          ? player.movementSlots[0]
          : '',
        isValidActionBarSlot(player.movementSlots[1], cls.id, player.level, player.subClass, tier)
          ? player.movementSlots[1]
          : ''
      ]
    : getDefaultMovementSlots(cls.id, player.level, player.subClass, tier);

  if (!Array.isArray(player.actionBars) || player.actionBars.length === 0) {
    player.actionBars = getDefaultActionBars(cls.id, player.level, player.equippedSpells, player.subClass, tier);
    player.activeActionBar = 0;
  } else {
    const cleaned = player.actionBars.slice(0, MAX_ACTION_BARS).map((bar, barIdx) => {
      const arr = Array.isArray(bar) ? bar : [];
      const isLegacy3Slot = arr.length <= 3;
      const hasAnyLeft = arr.some((v) => Boolean(v));
      const slots = Array.from({ length: ACTION_BAR_SLOTS }, (_, slotIdx) => {
        if (isLegacy3Slot && slotIdx >= 3) {
          // Seamless one-time migration from 3-slot bars + fixed movementSlots -> 5-slot bars:
          // copy legacy movementSlots onto Bar 1 and any populated secondary bar, leaving untouched empty bars open.
          return barIdx === 0 || hasAnyLeft ? legacyMove[slotIdx - 3] ?? '' : '';
        }
        const val = arr[slotIdx];
        return isValidActionBarSlot(val, cls.id, player.level, player.subClass, tier) ? val : '';
      });
      // Deduplicate right-side migrated dodge spells (e.g. legacy Beginner Step in both Slot 2 and Slot 4)
      if (isLegacy3Slot) {
        for (const rIdx of [3, 4]) {
          const rVal = slots[rIdx];
          if (!rVal) continue;
          for (let lIdx = 0; lIdx < 3; lIdx++) {
            if (slots[lIdx] === rVal) {
              slots[lIdx] = '';
            }
          }
        }
      }
      return slots;
    });
    player.actionBars =
      cleaned.length > 0
        ? cleaned
        : getDefaultActionBars(cls.id, player.level, player.equippedSpells, player.subClass, tier);
    player.activeActionBar = Math.max(
      0,
      Math.min(player.actionBars.length - 1, Math.floor(Number(player.activeActionBar ?? 0) || 0))
    );
  }
  syncEquippedFromActiveBar(player);
  return player.actionBars;
}

export function isSpellBoundOnAnyBar(player: PlayerState, spellId: string): boolean {
  if (player.basicAttackId === spellId) return true;
  if (Array.isArray(player.actionBars) && player.actionBars.length > 0) {
    if (player.actionBars.some((bar) => bar.includes(spellId))) return true;
  }
  if (Array.isArray(player.movementSlots) && player.movementSlots.includes(spellId)) return true;
  return player.equippedSpells.includes(spellId);
}

export interface CharacterStore {
  load(name: string): Promise<PlayerState | null>;
  save(player: PlayerState): Promise<void>;
  loadGuilds?(): Promise<GuildState[]>;
  saveGuilds?(guilds: GuildState[]): Promise<void>;
  saveDirtyGuilds?(upserts: GuildState[], deleteIds: string[]): Promise<void>;
  loadMarket?(): Promise<MarketPersistState>;
  saveMarket?(state: MarketPersistState): Promise<void>;
  loadSharedBank?(accountId: string): Promise<ItemInstance[]>;
  saveSharedBank?(accountId: string, items: ItemInstance[]): Promise<void>;
  listAllCharacters?(): Promise<PlayerState[]>;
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
  // Starfall Archipelago one-way invariant: only heroes with an active incomplete tutorial may remain on Starfall maps.
  // Once a hero sails to Valenhold Haven (or retires from legacy town_* tour saves), they have immediate full control and
  // are permanently locked out of returning to any Starfall Archipelago map.
  const rawStep = parsed.tutorial?.step as string | undefined;
  const isIncomplete = Boolean(parsed.tutorial && !parsed.tutorial.completed);
  const rawTownVisited = Array.isArray(parsed.tutorial?.visitedTownNpcs) ? parsed.tutorial.visitedTownNpcs : [];
  const visitedTownNpcs = Array.from(new Set(rawTownVisited.filter((id) => isTutorialTownNpcId(id))));
  const canBeOnTutorialIsland =
    isTutorialZoneId(parsed.zoneId) && isIncomplete && !isValenholdTutorialStep(rawStep);

  if (canBeOnTutorialIsland) {
    const normalizedStep =
      rawStep === 'skills'
        ? 'gather'
        : rawStep === 'menu_social_system' || rawStep === 'menu_town_codex'
          ? 'menu_social'
          : rawStep === 'ability'
            ? 'ability_move'
            : isValidTutorialStepId(rawStep)
              ? rawStep
              : 'move';
    const rawVisited = Array.isArray(parsed.tutorial?.visitedMenus) ? parsed.tutorial.visitedMenus : [];
    const visitedMenus = Array.from(new Set(rawVisited.filter((m) => isValidTutorialMenuId(m))));
    const validDirs = new Set<string>(['up', 'down', 'left', 'right']);
    const rawDirs = Array.isArray(parsed.tutorial?.movedDirs) ? parsed.tutorial.movedDirs : [];
    const movedDirs = Array.from(new Set(rawDirs.filter((d) => validDirs.has(d)))) as (
      | 'up'
      | 'down'
      | 'left'
      | 'right'
    )[];
    const rawDirDist = parsed.tutorial?.movedDirDist ?? {};
    const movedDirDist: Partial<Record<'up' | 'down' | 'left' | 'right', number>> = {};
    for (const dir of ['up', 'down', 'left', 'right'] as const) {
      const val = rawDirDist[dir];
      if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
        movedDirDist[dir] = Number(val.toFixed(2));
      }
    }
    parsed.tutorial = {
      completed: false,
      skipped: false,
      step: normalizedStep,
      movedTiles: parsed.tutorial?.movedTiles ?? 0,
      movedDirs,
      movedDirDist,
      attacksLanded: parsed.tutorial?.attacksLanded ?? 0,
      moveAbilityUsed: Boolean(parsed.tutorial?.moveAbilityUsed),
      combatAbilityHits: parsed.tutorial?.combatAbilityHits ?? 0,
      abilityUsed: Boolean(parsed.tutorial?.abilityUsed),
      skillPracticed: Boolean(parsed.tutorial?.skillPracticed),
      visitedMenus,
      skillGuideOpened: Boolean(parsed.tutorial?.skillGuideOpened),
      visitedTownNpcs
    };
    const tutBp = TUTORIAL_BLUEPRINTS[parsed.zoneId] ?? TUTORIAL_ISLAND_BLUEPRINT;
    if (!Number.isFinite(parsed.x) || !Number.isFinite(parsed.y) || !isTileWalkable(tutBp.map, parsed.x, parsed.y)) {
      parsed.x = tutBp.map.spawnX;
      parsed.y = tutBp.map.spawnY;
    } else if (!isBoxWalkable(tutBp.map, parsed.x, parsed.y)) {
      const safePos = findNearestWalkablePos(tutBp.map, parsed.x, parsed.y);
      parsed.x = safePos.x;
      parsed.y = safePos.y;
    }
  } else {
    if (!parsed.tutorial || !parsed.tutorial.completed) {
      parsed.tutorial = {
        completed: true,
        skipped: Boolean(parsed.tutorial?.skipped),
        step: 'depart'
      };
    }
    const zoneBp =
      OVERWORLD_BLUEPRINTS[parsed.zoneId] ??
      INTERIOR_BLUEPRINTS[parsed.zoneId] ??
      LAIR_BLUEPRINTS[parsed.zoneId];
    const isDynamicInstanceZone =
      typeof parsed.zoneId === 'string' &&
      (parsed.zoneId.startsWith('pq_') || parsed.zoneId.startsWith('rift_') || parsed.zoneId.startsWith('trial_'));
    if (!zoneBp) {
      if (!isDynamicInstanceZone) {
        parsed.zoneId = 'valenhold';
        parsed.x = VALENHOLD_HARBOR_SPAWN.x;
        parsed.y = VALENHOLD_HARBOR_SPAWN.y;
      }
    } else if (!Number.isFinite(parsed.x) || !Number.isFinite(parsed.y) || !isTileWalkable(zoneBp.map, parsed.x, parsed.y)) {
      parsed.x = zoneBp.map.spawnX;
      parsed.y = zoneBp.map.spawnY;
    } else if (!isBoxWalkable(zoneBp.map, parsed.x, parsed.y)) {
      const safePos = findNearestWalkablePos(zoneBp.map, parsed.x, parsed.y);
      parsed.x = safePos.x;
      parsed.y = safePos.y;
    }
  }
  const cls = CLASS_DEFS[parsed.classId] ?? CLASS_DEFS.knight;
  parsed.xpToNext = xpForNextLevel(Math.max(1, parsed.level ?? 1));
  const nowMs = Date.now();
  parsed.targetId = null;
  parsed.partyId = null;
  parsed.isAttacking = false;
  parsed.buffs = Array.isArray(parsed.buffs)
    ? parsed.buffs.filter((b) => b && typeof b.expiresAt === 'number' && Number.isFinite(b.expiresAt) && b.expiresAt > nowMs)
    : [];
  const nextCooldowns: Record<string, number> = {};
  if (parsed.spellCooldowns && typeof parsed.spellCooldowns === 'object') {
    for (const [spellId, readyAt] of Object.entries(parsed.spellCooldowns)) {
      if (typeof readyAt === 'number' && Number.isFinite(readyAt) && readyAt > nowMs) {
        nextCooldowns[spellId] = readyAt;
      }
    }
  }
  parsed.spellCooldowns = nextCooldowns;
  parsed.aimX = Number.isFinite(parsed.aimX) ? parsed.aimX : 1;
  parsed.aimY = Number.isFinite(parsed.aimY) ? parsed.aimY : 0;
  parsed.attackAnimUntil = 0;
  parsed.attackDirX = parsed.aimX;
  parsed.attackDirY = parsed.aimY;
  parsed.blockUntil = 0;
  parsed.invulnUntil = 0;
  parsed.activeSkill = null;
  parsed.skillNodeId = null;
  parsed.skillTargetX = undefined;
  parsed.skillTargetY = undefined;

  // Backfill gathering & crafting life skills and migrate legacy melee/magic/distance -> unified combat skill
  const rawSkills = (parsed.skills ?? (parsed.skills = {} as PlayerState['skills'])) as unknown as Record<
    string,
    { level?: number; xp?: number; xpToNext?: number } | undefined
  >;
  if (!rawSkills.combat) {
    const legacyCandidates = [rawSkills.melee, rawSkills.magic, rawSkills.distance].filter(
      (sk): sk is { level?: number; xp?: number; xpToNext?: number } => Boolean(sk && typeof sk === 'object')
    );
    let bestLevel = 1;
    let bestXp = 0;
    for (const cand of legacyCandidates) {
      const lvl = Math.max(1, Math.floor(Number(cand.level ?? 1) || 1));
      const xp = Math.max(0, Math.floor(Number(cand.xp ?? 0) || 0));
      if (lvl > bestLevel || (lvl === bestLevel && xp > bestXp)) {
        bestLevel = lvl;
        bestXp = xp;
      }
    }
    parsed.skills.combat = {
      level: bestLevel,
      xp: bestXp,
      xpToNext: skillXpForNext(bestLevel)
    };
  }
  delete rawSkills.melee;
  delete rawSkills.magic;
  delete rawSkills.distance;
  if (!parsed.skills.defense) parsed.skills.defense = createInitialSkill();

  const isPreWave1SkillingSave = !parsed.skills.fletching && !parsed.skills.crafting;
  if (!parsed.skills.fishing) parsed.skills.fishing = createInitialSkill();
  if (!parsed.skills.woodcutting) parsed.skills.woodcutting = createInitialSkill();
  if (!parsed.skills.cooking) parsed.skills.cooking = createInitialSkill();
  if (!parsed.skills.mining) parsed.skills.mining = createInitialSkill();
  if (!parsed.skills.smithing) parsed.skills.smithing = createInitialSkill();
  if (!parsed.skills.fletching) parsed.skills.fletching = createInitialSkill();
  if (!parsed.skills.crafting) parsed.skills.crafting = createInitialSkill();
  if (!parsed.skills.slayer) parsed.skills.slayer = createInitialSkill();
  if (!parsed.skills.herblore) parsed.skills.herblore = createInitialSkill();
  if (!parsed.skills.runecrafting) parsed.skills.runecrafting = createInitialSkill();
  if (!parsed.skills.wayfaring) parsed.skills.wayfaring = createInitialSkill();
  if (!parsed.skills.farming) parsed.skills.farming = createInitialSkill();
  if (!parsed.skills.ranching) parsed.skills.ranching = createInitialSkill();
  if (!parsed.farmPlots || typeof parsed.farmPlots !== 'object') {
    parsed.farmPlots = {};
  }
  if (!parsed.ranchPens || typeof parsed.ranchPens !== 'object') {
    parsed.ranchPens = {};
  }
  if (isPreWave1SkillingSave && getPlayerJobTier(parsed) >= 1) {
    if (
      parsed.classId === 'ranger' &&
      !parsed.equipment.ammo &&
      !parsed.inventory.some((i) => ITEM_TEMPLATES[i.templateId]?.slot === 'ammo')
    ) {
      parsed.equipment.ammo = createItemInstance('bronze_arrow', {
        id: generateId(),
        quantity: 150
      });
    } else if (
      parsed.classId === 'wizard' &&
      !parsed.inventory.some((i) => ITEM_TEMPLATES[i.templateId]?.isSpellRune)
    ) {
      if (parsed.inventory.length < MAX_INVENTORY_SIZE) {
        parsed.inventory.push(createItemInstance('spark_rune', { id: generateId(), quantity: 150 }));
      }
      if (parsed.inventory.length < MAX_INVENTORY_SIZE) {
        parsed.inventory.push(createItemInstance('frost_rune', { id: generateId(), quantity: 80 }));
      }
    }
  }
  if (parsed.slayerTask === undefined) parsed.slayerTask = null;
  if (typeof parsed.slayerPoints !== 'number' || !Number.isFinite(parsed.slayerPoints)) parsed.slayerPoints = 0;
  if (typeof parsed.slayerStreak !== 'number' || !Number.isFinite(parsed.slayerStreak)) parsed.slayerStreak = 0;
  if (typeof parsed.slayerCompletedTotal !== 'number' || !Number.isFinite(parsed.slayerCompletedTotal)) {
    parsed.slayerCompletedTotal = 0;
  }
  if (!Array.isArray(parsed.slayerBlockedMonsters)) parsed.slayerBlockedMonsters = [];
  if (!Array.isArray(parsed.slayerUnlocks)) parsed.slayerUnlocks = [];
  if (!Array.isArray(parsed.discoveredZones)) {
    parsed.discoveredZones = canBeOnTutorialIsland ? [] : ['valenhold'];
  }
  // Starfall Archipelago maps are never mainland Waystones!
  parsed.discoveredZones = parsed.discoveredZones.filter((z) => !isTutorialZoneId(z));
  if (!canBeOnTutorialIsland) {
    if (!parsed.discoveredZones.includes('valenhold')) {
      parsed.discoveredZones.unshift('valenhold');
    }
    if (OVERWORLD_BLUEPRINTS[parsed.zoneId] && !parsed.discoveredZones.includes(parsed.zoneId)) {
      parsed.discoveredZones.push(parsed.zoneId);
    }
  }
  if (!Array.isArray(parsed.metNpcIds)) parsed.metNpcIds = [];
  if (!Array.isArray(parsed.ownedPets)) parsed.ownedPets = [];
  if (parsed.activePetId === undefined) parsed.activePetId = null;
  if (parsed.activePetId && !parsed.ownedPets.includes(parsed.activePetId)) {
    parsed.activePetId = null;
  }
  if (typeof parsed.petAutoLoot !== 'boolean') parsed.petAutoLoot = true;
  if (typeof parsed.petAutoFeedThreshold !== 'number' || !Number.isFinite(parsed.petAutoFeedThreshold)) {
    parsed.petAutoFeedThreshold = 35;
  }
  if (!Array.isArray(parsed.ownedMounts)) parsed.ownedMounts = [];
  if (parsed.selectedMountId === undefined) {
    parsed.selectedMountId = parsed.ownedMounts[0] ?? null;
  }
  if (parsed.selectedMountId && !parsed.ownedMounts.includes(parsed.selectedMountId)) {
    parsed.selectedMountId = parsed.ownedMounts[0] ?? null;
  }
  if (parsed.activeMountId === undefined) parsed.activeMountId = null;
  if (parsed.activeMountId && !parsed.ownedMounts.includes(parsed.activeMountId)) {
    parsed.activeMountId = null;
  }
  if (!Array.isArray(parsed.friends)) parsed.friends = [];

  // Normalize flexible Q / E quick consumable bindings
  parsed.quickConsumables = getQuickConsumableSlots(parsed);

  // Backfill compact OSRS quest progress record map for existing saved heroes
  if (!parsed.quests || typeof parsed.quests !== 'object') {
    parsed.quests = {};
  }
  if (canBeOnTutorialIsland && !parsed.quests[STARFALL_FIRST_QUEST_ID]) {
    parsed.quests[STARFALL_FIRST_QUEST_ID] = {
      status: 'in_progress',
      stage: 0,
      counters: {},
      startedAt: Date.now()
    };
    if (!parsed.pinnedQuestId) {
      parsed.pinnedQuestId = STARFALL_FIRST_QUEST_ID;
    }
  }
  const keepPin = (id: unknown): id is string =>
    typeof id === 'string' && id.length > 0 && !isQuestRetired(id);
  if (!keepPin(parsed.pinnedQuestId)) {
    parsed.pinnedQuestId = null;
  }
  if (!Array.isArray(parsed.pinnedQuestIds)) {
    parsed.pinnedQuestIds = parsed.pinnedQuestId ? [parsed.pinnedQuestId] : [];
  } else {
    const dedupedPins: string[] = [];
    for (const rawId of parsed.pinnedQuestIds) {
      if (keepPin(rawId) && !dedupedPins.includes(rawId)) {
        dedupedPins.push(rawId);
        if (dedupedPins.length >= 4) break;
      }
    }
    if (parsed.pinnedQuestId && !dedupedPins.includes(parsed.pinnedQuestId) && dedupedPins.length < 4) {
      dedupedPins.unshift(parsed.pinnedQuestId);
    }
    parsed.pinnedQuestIds = dedupedPins;
    parsed.pinnedQuestId = dedupedPins[0] ?? null;
  }
  if (!Array.isArray(parsed.bank)) {
    parsed.bank = [];
  }
  if (!parsed.toolBelt || typeof parsed.toolBelt !== 'object') {
    parsed.toolBelt = {};
  }
  if (!parsed.resourcePouches || typeof parsed.resourcePouches !== 'object') {
    parsed.resourcePouches = {};
  }
  if (!Array.isArray(parsed.questItems)) {
    parsed.questItems = [];
  }
  // Ensure dedicated quest items never remain in regular backpack or bank vaults
  const migrateQuestItemsFrom = (list: PlayerState['inventory']) => {
    const keep: PlayerState['inventory'] = [];
    for (const it of list) {
      if (it && it.kind === 'quest') {
        const key = it.templateId || it.id;
        const existing = parsed.questItems!.find((q) => q.id === key || q.templateId === key);
        if (existing) {
          existing.quantity += Math.max(1, it.quantity || 1);
        } else if (parsed.questItems!.length < 100) {
          parsed.questItems!.push({
            id: key,
            templateId: it.templateId,
            name: it.name,
            description: it.description,
            icon: it.icon,
            quantity: Math.max(1, it.quantity || 1)
          });
        }
      } else {
        keep.push(it);
      }
    }
    return keep;
  };
  parsed.inventory = migrateQuestItemsFrom(parsed.inventory);
  parsed.bank = migrateQuestItemsFrom(parsed.bank);
  if (parsed.questItems.length > 100) {
    parsed.questItems = parsed.questItems.slice(0, 100);
  }
  if (!parsed.collectionLog || typeof parsed.collectionLog !== 'object') {
    parsed.collectionLog = {};
  }
  if (!Array.isArray(parsed.claimedDiaries)) {
    parsed.claimedDiaries = [];
  }
  if (!parsed.diaryStats || typeof parsed.diaryStats !== 'object') {
    parsed.diaryStats = {};
  }
  if (!parsed.pqClearsById || typeof parsed.pqClearsById !== 'object') {
    parsed.pqClearsById = {};
  }
  if (!parsed.pqMilestoneClaims || typeof parsed.pqMilestoneClaims !== 'object') {
    parsed.pqMilestoneClaims = {};
  }
  if (typeof parsed.bestTrialWave !== 'number' || !Number.isFinite(parsed.bestTrialWave)) {
    parsed.bestTrialWave = 0;
  } else {
    parsed.bestTrialWave = Math.max(0, Math.floor(parsed.bestTrialWave));
  }
  const normalizedLoadouts = Array.from({ length: MAX_GEAR_LOADOUTS }, (_, idx) => {
    const raw = Array.isArray(parsed.loadouts) ? parsed.loadouts[idx] : null;
    if (!raw || typeof raw !== 'object') return null;
    return {
      ...raw,
      slot: idx,
      name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim().slice(0, 18) : `Loadout ${idx + 1}`,
      equipmentIds: raw.equipmentIds && typeof raw.equipmentIds === 'object' ? raw.equipmentIds : {}
    };
  });
  parsed.loadouts = normalizedLoadouts;
  parsed.dailyBounties = ensureDailyBountiesState(parsed.dailyBounties);
  parsed.townBoard = ensureTownBoardState(parsed.townBoard);

  // Backfill MapleStory Scroll Slots, Set IDs & Weapon Slot on existing equipment / skilling tools
  const hydrateEquipmentItem = (item: PlayerState['inventory'][number] | undefined) => {
    if (!item) return;
    const tpl = ITEM_TEMPLATES[item.templateId];
    if (item.kind === 'tool') {
      if (tpl?.slot && !item.slot) item.slot = tpl.slot;
      if (tpl?.description) item.description = tpl.description;
      return;
    }
    if (item.kind !== 'equipment') return;
    if (tpl?.setId && !item.setId) item.setId = tpl.setId;
    const reqTier = getItemRequiredJobTier(item);
    if (reqTier > 0) item.requiredJobTier = reqTier;
    else delete item.requiredJobTier;
    if (typeof item.scrollSlotsRemaining !== 'number') {
      item.scrollSlotsRemaining = tpl ? getDefaultScrollSlots(tpl) : 5;
    }
    if (typeof item.scrollSuccesses !== 'number') item.scrollSuccesses = 0;
    if (!item.scrollStats) item.scrollStats = {};
  };
  for (const eq of Object.values(parsed.equipment)) hydrateEquipmentItem(eq);
  for (const invItem of parsed.inventory) hydrateEquipmentItem(invItem);
  for (const bankItem of parsed.bank) hydrateEquipmentItem(bankItem);

  // Backfill Core Stats, Ability Trees, Replaceable Main Attack & Beginner / 1st / 2nd Job Advancement
  parsed.baseStats = getPlayerCoreStats(parsed);
  if (!parsed.skillRanks || typeof parsed.skillRanks !== 'object') {
    parsed.skillRanks = {};
  } else {
    // Clamp any legacy ranks that exceed updated per-node maxRank caps so excess points refund cleanly
    for (const [nodeId, rawRank] of Object.entries(parsed.skillRanks)) {
      const nodeDef = SKILL_NODE_MAP[nodeId];
      if (!nodeDef || typeof rawRank !== 'number' || !Number.isFinite(rawRank) || rawRank <= 0) {
        delete parsed.skillRanks[nodeId];
      } else if (rawRank > nodeDef.maxRank) {
        parsed.skillRanks[nodeId] = nodeDef.maxRank;
      } else {
        parsed.skillRanks[nodeId] = Math.floor(rawRank);
      }
    }
  }
  if (parsed.subClass) {
    const subDef = SUBCLASS_DEFS[parsed.subClass];
    if (!subDef || subDef.classId !== cls.id) {
      parsed.subClass = null;
    }
  } else {
    parsed.subClass = null;
  }
  parsed.jobTier = parsed.subClass
    ? 2
    : parsed.jobTier === 1 || parsed.jobTier === 2
      ? parsed.jobTier
      : 0;
  const expectedAp = Math.max(0, getTotalEarnedAp(parsed.level) - getTotalSpentAp(parsed));
  parsed.unspentAp =
    typeof parsed.unspentAp === 'number' && Number.isFinite(parsed.unspentAp)
      ? Math.max(0, Math.floor(parsed.unspentAp))
      : expectedAp;
  const spentSp = getTotalSpentSp(parsed);
  const expectedSp = Math.max(0, getTotalEarnedSp(parsed.level, parsed.jobTier) - spentSp);
  const savedSp =
    typeof parsed.unspentSp === 'number' && Number.isFinite(parsed.unspentSp)
      ? Math.max(0, Math.floor(parsed.unspentSp))
      : expectedSp;
  // Auto-top-up saved characters when SP progression expands so existing Lv.10-30 heroes never miss points
  parsed.unspentSp = Math.max(savedSp, expectedSp);
  parsed.basicAttackId = getEquippedMainSpell(parsed)?.id ?? getEquippedBasicAttack(parsed).id;

  // Migrate legacy Lv.1–9 Beginners who still had 1st-Job weapons/shields equipped from before PR #76:
  // safely stow their Lv.10 1st-Job gear in Bag/Bank and equip their Wooden Stick / Toy Wand / Slingshot!
  if (parsed.jobTier === 0) {
    if (!Array.isArray(parsed.bank)) parsed.bank = [];
    const stowItem = (item: PlayerState['inventory'][number]) => {
      if (parsed.inventory.length < 32) parsed.inventory.push(item);
      else parsed.bank!.push(item);
    };
    const heldWep = parsed.equipment.weapon;
    if (heldWep && heldWep.kind === 'equipment' && getItemRequiredJobTier(heldWep) > 0) {
      stowItem(heldWep);
      const existingBegIdx = parsed.inventory.findIndex((i) => i.templateId === cls.beginnerWeaponId);
      if (existingBegIdx >= 0) {
        parsed.equipment.weapon = parsed.inventory.splice(existingBegIdx, 1)[0];
      } else {
        parsed.equipment.weapon = createItemInstance(cls.beginnerWeaponId, { id: generateId(), rarity: 'common' });
      }
    }
    const heldOff = parsed.equipment.offhand;
    if (heldOff && heldOff.kind === 'equipment' && getItemRequiredJobTier(heldOff) > 0) {
      stowItem(heldOff);
      delete parsed.equipment.offhand;
    }
  }

  parsed.highestRiftTier =
    typeof parsed.highestRiftTier === 'number' && Number.isFinite(parsed.highestRiftTier)
      ? Math.max(0, Math.min(5, Math.floor(parsed.highestRiftTier)))
      : 0;

  // Ensure heroes always have valid bound abilities for their current Job Tier
  const starterSeed = parsed.jobTier >= 1 ? cls.starterSpells : BEGINNER_STARTER_SPELLS;
  if (!Array.isArray(parsed.equippedSpells) || parsed.equippedSpells.length === 0) {
    parsed.equippedSpells = [...starterSeed];
  }

  normalizeActionBars(parsed);
  if (parsed.actionBars && parsed.actionBars.every((bar) => bar.every((slot) => !slot))) {
    parsed.actionBars = getDefaultActionBars(cls.id, parsed.level, starterSeed, parsed.subClass, parsed.jobTier);
    parsed.activeActionBar = 0;
    syncEquippedFromActiveBar(parsed);
  }

  const derived = computePlayerStats(parsed);
  parsed.maxHp = derived.maxHp;
  parsed.maxMp = derived.maxMp;
  parsed.hp = Math.min(parsed.hp || derived.maxHp, derived.maxHp);
  parsed.mp = Math.min(parsed.mp || derived.maxMp, derived.maxMp);
  return parsed;
}

/**
 * Safety-net starter kit for heroes who skip Starfall Isle (at creation or mid-tutorial)
 * so they never land in Valenhold Haven unarmored or with empty HP/MP quickslots.
 */
export function grantSkipperStarterKit(player: PlayerState): void {
  const cls = CLASS_DEFS[player.classId] ?? CLASS_DEFS.knight;
  if (!player.equipment.armor && cls.starterArmorId && ITEM_TEMPLATES[cls.starterArmorId]) {
    player.equipment.armor = createItemInstance(cls.starterArmorId, {
      id: generateId(),
      rarity: 'common'
    });
  }

  const ensureConsumable = (templateId: string, minQty: number): void => {
    const existing = player.inventory.filter((it) => it.templateId === templateId);
    const owned = existing.reduce((sum, it) => sum + Math.max(1, it.quantity), 0);
    if (owned >= minQty) return;
    const needed = minQty - owned;
    if (existing.length > 0 && ITEM_TEMPLATES[templateId]?.stackable) {
      existing[0].quantity += needed;
    } else {
      player.inventory.push(createItemInstance(templateId, { id: generateId(), quantity: needed }));
    }
  };

  ensureConsumable('grilled_perch', 3);
  ensureConsumable('mana_potion', 2);

  const slots: [string, string] = [
    player.quickConsumables?.[0] ?? '',
    player.quickConsumables?.[1] ?? ''
  ];
  if (!slots[0]) slots[0] = 'grilled_perch';
  if (!slots[1]) slots[1] = 'mana_potion';
  player.quickConsumables = slots;
}

export function createNewPlayer(
  name: string,
  classId: ClassId,
  options?: { startOnTutorial?: boolean; skipTutorial?: boolean }
): PlayerState {
  const cls = CLASS_DEFS[classId] ?? CLASS_DEFS.knight;
  const startOnTutorial = Boolean(options?.startOnTutorial && !options?.skipTutorial);
  const startMap = startOnTutorial ? TUTORIAL_ISLAND_BLUEPRINT.map : OVERWORLD_BLUEPRINTS.valenhold.map;

  // Every hero starts Lv.1–9 as a Beginner with a training weapon (Wooden Stick, Toy Wand, or Slingshot).
  // Starfall heroes earn their chest armor, food, and potions along the island quests; tutorial skippers receive
  // a matching starter armor + Q/E quickslot kit so they land in Valenhold ready for Whispering Meadows.
  const equipment: EquipmentMap = {
    weapon: createItemInstance(cls.beginnerWeaponId, { id: generateId(), rarity: 'common' })
  };
  if (cls.id === 'ranger') {
    equipment.ammo = createItemInstance('bronze_arrow', {
      id: generateId(),
      quantity: 60,
      rarity: 'common'
    });
  }

  // First Fishing Pole, Woodcutting Axe & Pickaxe are earned through quests.
  // Cooked Food (HP Quickslot Q), Crafted Mana Potions (MP Quickslot E) & Stat-Buff Elixirs (Bag) are crafted on Starfall Island!
  const inventory = [
    createItemInstance('starlight_stone', { id: generateId(), quantity: 3 }),
    createItemInstance('safe_charm', { id: generateId(), quantity: 1 }),
    createItemInstance('town_return_scroll', { id: generateId(), quantity: 1 })
  ];
  if (cls.id === 'wizard') {
    inventory.push(
      createItemInstance('spark_rune', {
        id: generateId(),
        quantity: 150,
        rarity: 'common'
      })
    );
  }

  const defaultBars = getDefaultActionBars(cls.id, 1, BEGINNER_STARTER_SPELLS, null, 0);

  const player: PlayerState = {
    id: generateId(),
    name,
    classId: cls.id,
    jobTier: 0,
    zoneId: startMap.id,
    x: startMap.spawnX,
    y: startMap.spawnY,
    dir: 'right',
    aimX: 1,
    aimY: 0,
    level: 1,
    xp: 0,
    xpToNext: xpForNextLevel(1),
    baseStats: { ...DEFAULT_CORE_STATS },
    unspentAp: 0,
    unspentSp: STARTING_SP,
    skillRanks: {},
    subClass: null,
    highestRiftTier: 0,
    collectionLog: {},
    claimedDiaries: [],
    diaryStats: {},
    pqClearsById: {},
    pqMilestoneClaims: {},
    hp: cls.baseHp,
    maxHp: cls.baseHp,
    mp: cls.baseMp,
    maxMp: cls.baseMp,
    shieldHp: 0,
    gold: 85,
    skills: {
      combat: createInitialSkill(),
      defense: createInitialSkill(),
      fishing: createInitialSkill(),
      woodcutting: createInitialSkill(),
      cooking: createInitialSkill(),
      mining: createInitialSkill(),
      smithing: createInitialSkill(),
      fletching: createInitialSkill(),
      crafting: createInitialSkill(),
      slayer: createInitialSkill(),
      herblore: createInitialSkill(),
      runecrafting: createInitialSkill(),
      wayfaring: createInitialSkill(),
      farming: createInitialSkill(),
      ranching: createInitialSkill()
    },
    farmPlots: {},
    ranchPens: {},
    slayerTask: null,
    slayerPoints: 0,
    slayerStreak: 0,
    slayerCompletedTotal: 0,
    slayerBlockedMonsters: [],
    slayerUnlocks: [],
    discoveredZones: startOnTutorial ? [] : ['valenhold'],
    metNpcIds: [],
    tutorial: startOnTutorial
      ? {
          completed: false,
          skipped: false,
          step: 'move',
          movedTiles: 0,
          movedDirs: [],
          movedDirDist: {},
          attacksLanded: 0,
          moveAbilityUsed: false,
          combatAbilityHits: 0,
          abilityUsed: false,
          skillPracticed: false,
          visitedMenus: [],
          skillGuideOpened: false,
          visitedTownNpcs: []
        }
      : {
          completed: true,
          skipped: Boolean(options?.skipTutorial),
          step: 'depart'
        },
    ownedPets: [],
    activePetId: null,
    petAutoLoot: true,
    petAutoFeedThreshold: 35,
    ownedMounts: [],
    selectedMountId: null,
    activeMountId: null,
    bestTrialWave: 0,
    loadouts: Array.from({ length: MAX_GEAR_LOADOUTS }, () => null),
    dailyBounties: ensureDailyBountiesState(undefined),
    townBoard: ensureTownBoardState(undefined),
    equipment,
    inventory,
    bank: [],
    questItems: [],
    equippedSpells: defaultBars[0].filter((entry) => Boolean(entry && SPELLS[entry])),
    basicAttackId: getDefaultBasicAttackId(cls.id, 0, null),
    actionBars: defaultBars,
    activeActionBar: 0,
    movementSlots: [defaultBars[0][3] ?? '', defaultBars[0][4] ?? ''],
    quickConsumables: ['', ''],
    quests: startOnTutorial
      ? {
          [STARFALL_FIRST_QUEST_ID]: {
            status: 'in_progress',
            stage: 0,
            counters: {},
            startedAt: Date.now()
          }
        }
      : {},
    pinnedQuestId: startOnTutorial ? STARFALL_FIRST_QUEST_ID : null,
    pinnedQuestIds: startOnTutorial ? [STARFALL_FIRST_QUEST_ID] : [],
    spellCooldowns: {},
    targetId: null,
    partyId: null,
    friends: [],
    buffs: [],
    isAttacking: false,
    lastAttackAt: 0,
    attackAnimUntil: 0,
    attackDirX: 1,
    attackDirY: 0,
    blockUntil: 0,
    invulnUntil: 0,
    activeSkill: null,
    skillNodeId: null
  };

  if (options?.skipTutorial) {
    grantSkipperStarterKit(player);
  }

  const derived = computePlayerStats(player);
  player.maxHp = derived.maxHp;
  player.maxMp = derived.maxMp;
  player.hp = derived.maxHp;
  player.mp = derived.maxMp;
  return player;
}

export class MemoryCharacterStore implements CharacterStore {
  private readonly records = new Map<string, PlayerState>();
  private guilds: GuildState[] = [];
  private market: MarketPersistState = { listings: [], mailbox: [], recentSales: [] };
  private readonly sharedBanks = new Map<string, ItemInstance[]>();

  async load(name: string): Promise<PlayerState | null> {
    const found = this.records.get(name.toLowerCase());
    return found ? normalizeLoadedPlayer(structuredClone(found)) : null;
  }

  async save(player: PlayerState): Promise<void> {
    this.records.set(player.name.toLowerCase(), structuredClone(player));
  }

  async loadGuilds(): Promise<GuildState[]> {
    return structuredClone(this.guilds);
  }

  async saveGuilds(guilds: GuildState[]): Promise<void> {
    this.guilds = structuredClone(guilds);
  }

  async loadMarket(): Promise<MarketPersistState> {
    return structuredClone(this.market);
  }

  async saveMarket(state: MarketPersistState): Promise<void> {
    this.market = structuredClone(state);
  }

  async loadSharedBank(accountId: string): Promise<ItemInstance[]> {
    return structuredClone(this.sharedBanks.get(accountId) ?? []);
  }

  async saveSharedBank(accountId: string, items: ItemInstance[]): Promise<void> {
    this.sharedBanks.set(accountId, structuredClone(items));
  }

  async listAllCharacters(): Promise<PlayerState[]> {
    return Array.from(this.records.values()).map((p) => normalizeLoadedPlayer(structuredClone(p)));
  }
}
