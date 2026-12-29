import {
  computePlayerStats,
  createItemInstance,
  generateId,
  getDefaultActionBars,
  getDefaultBasicAttackId,
  getDefaultMovementSlots,
  ITEM_TEMPLATES,
  normalizeLoadedPlayer,
  OVERWORLD_BLUEPRINTS,
  type ClassId,
  type ItemInstance,
  type PlayerState
} from '@lutik/shared';
import type { AccountStore } from './accountStore.js';
import { hashPassword, validateEmail, validatePassword } from './auth.js';

export interface ReviewDemoAccountConfig {
  email: string;
  password: string;
  displayName?: string;
}

export interface ReviewDemoSeedResult {
  accountId: string;
  email: string;
  createdAccount: boolean;
  seededCharacters: string[];
  existingCharacters: string[];
}

export function parseReviewDemoEnv(env: NodeJS.ProcessEnv = process.env): ReviewDemoAccountConfig | null {
  const email = (env.LUTIK_REVIEW_DEMO_EMAIL ?? '').trim();
  const password = env.LUTIK_REVIEW_DEMO_PASSWORD ?? '';
  if (!email && !password) return null;
  const normalizedEmail = validateEmail(email);
  if (!normalizedEmail) {
    throw new Error('LUTIK_REVIEW_DEMO_EMAIL must be a valid email address when configured.');
  }
  const pwErr = validatePassword(password);
  if (pwErr) {
    throw new Error(`LUTIK_REVIEW_DEMO_PASSWORD invalid: ${pwErr}`);
  }
  const displayName = (env.LUTIK_REVIEW_DEMO_NAME ?? 'App Reviewer').trim() || 'App Reviewer';
  return { email: normalizedEmail, password, displayName };
}

function makeItem(templateId: string, quantity = 1): ItemInstance | null {
  if (!ITEM_TEMPLATES[templateId]) return null;
  return createItemInstance(templateId, { id: generateId(), quantity });
}

function buildEquippedDemoHero(
  base: PlayerState,
  spec: {
    classId: ClassId;
    level: number;
    gold: number;
    equipIds: Partial<Record<'weapon' | 'helm' | 'armor' | 'boots' | 'offhand', string>>;
    bagItems: Array<[string, number]>;
    skillLevel: number;
  }
): PlayerState {
  const town = OVERWORLD_BLUEPRINTS.valenhold.map;
  const hero: PlayerState = structuredClone(base);
  hero.level = spec.level;
  hero.jobTier = 1;
  hero.subClass = null;
  hero.gold = spec.gold;
  hero.zoneId = 'valenhold';
  hero.x = town.spawnX;
  hero.y = town.spawnY;
  hero.tutorial = undefined;

  for (const [slot, tplId] of Object.entries(spec.equipIds)) {
    if (!tplId) continue;
    const inst = makeItem(tplId, 1);
    if (inst) {
      hero.equipment[slot as keyof typeof hero.equipment] = inst;
    }
  }

  hero.inventory = [];
  for (const [tplId, qty] of spec.bagItems) {
    const inst = makeItem(tplId, qty);
    if (inst) hero.inventory.push(inst);
  }

  // Give Era 1 skilling progress so reviewers can immediately test gathering, cooking & crafting
  for (const skill of Object.values(hero.skills)) {
    skill.level = Math.max(skill.level, spec.skillLevel);
    skill.xp = 0;
  }

  hero.basicAttackId = getDefaultBasicAttackId(spec.classId, 1, null);
  hero.actionBars = getDefaultActionBars(spec.classId, spec.level, undefined, null, 1);
  hero.equippedSpells = hero.actionBars[0]?.slice() ?? [];
  hero.movementSlots = getDefaultMovementSlots(spec.classId, spec.level, null, 1);
  hero.activeActionBar = 0;

  const normalized = normalizeLoadedPlayer(hero);
  const stats = computePlayerStats(normalized);
  normalized.hp = stats.maxHp;
  normalized.mp = stats.maxMp;
  return normalized;
}

async function createHeroWithFallbackName(
  store: AccountStore,
  input: {
    accountId: string;
    preferredName: string;
    classId: ClassId;
    slotIndex: number;
    skipTutorial: boolean;
  }
) {
  const candidates = [
    input.preferredName,
    `${input.preferredName.slice(0, 13)}Rv`,
    `${input.preferredName.slice(0, 12)}99`
  ];
  let lastErr: unknown;
  for (const name of candidates) {
    try {
      return await store.createCharacter({
        accountId: input.accountId,
        name,
        classId: input.classId,
        slotIndex: input.slotIndex,
        skipTutorial: input.skipTutorial
      });
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}

/**
 * Idempotently provisions a dedicated App Review / TestFlight reviewer account with:
 * - Slot 0 (`StarfallScout`, Lv.1 Beginner Knight on Starfall Isle) for fresh onboarding review
 * - Slot 1 (`ValenGuard`, Lv.12 1st-Job Knight in Valenhold Haven) for immediate combat/skilling/PQ/social review
 * - Slot 2 (`ArcaneLumina`, Lv.11 1st-Job Wizard in Valenhold Haven) for roster switching & Shared Bank review
 *
 * Only runs when explicitly configured via env/options; never creates hardcoded backdoor credentials.
 */
export async function ensureAppReviewDemoAccount(
  store: AccountStore,
  config: ReviewDemoAccountConfig,
  options?: { reset?: boolean }
): Promise<ReviewDemoSeedResult> {
  const email = validateEmail(config.email);
  if (!email) {
    throw new Error('Review demo account email is invalid.');
  }
  const pwErr = validatePassword(config.password);
  if (pwErr) {
    throw new Error(`Review demo account password invalid: ${pwErr}`);
  }

  let account = await store.getAccountByEmail(email);
  let createdAccount = false;
  if (!account) {
    account = await store.createAccount({
      email,
      displayName: config.displayName ?? 'App Reviewer',
      passwordHash: await hashPassword(config.password)
    });
    createdAccount = true;
  }

  if (options?.reset) {
    await store.resetAccount(account.id);
  }

  const existingChars = await store.listCharacters(account.id);
  if (existingChars.length > 0) {
    return {
      accountId: account.id,
      email: account.email,
      createdAccount,
      seededCharacters: [],
      existingCharacters: existingChars.map((c) => c.name)
    };
  }

  const seededCharacters: string[] = [];

  // Slot 0: Fresh Lv.1 Starfall Isle onboarding character
  const slot0 = await createHeroWithFallbackName(store, {
    accountId: account.id,
    preferredName: 'StarfallScout',
    classId: 'knight',
    slotIndex: 0,
    skipTutorial: false
  });
  seededCharacters.push(slot0.name);

  // Slot 1: Lv.12 1st-Job Vanguard Knight in Valenhold Haven (ready for Era 1 combat, skilling & Belfry PQ)
  const slot1 = await createHeroWithFallbackName(store, {
    accountId: account.id,
    preferredName: 'ValenGuard',
    classId: 'knight',
    slotIndex: 1,
    skipTutorial: true
  });
  const upgradedKnight = buildEquippedDemoHero(slot1.state, {
    classId: 'knight',
    level: 12,
    gold: 850,
    equipIds: {
      weapon: 'tempered_iron_blade',
      helm: 'heartland_ward_helm',
      armor: 'heartland_ward_mail',
      boots: 'heartland_ward_greaves'
    },
    bagItems: [
      ['small_cast_net', 1],
      ['iron_hatchet', 1],
      ['bronze_pickaxe', 1],
      ['health_potion', 10],
      ['mana_potion', 6],
      ['grilled_perch', 8]
    ],
    skillLevel: 6
  });
  await store.saveCharacterState(upgradedKnight);
  seededCharacters.push(slot1.name);

  // Slot 2: Lv.11 1st-Job Arcane Wizard in Valenhold Haven (for character switching & Shared Bank checks)
  const slot2 = await createHeroWithFallbackName(store, {
    accountId: account.id,
    preferredName: 'ArcaneLumina',
    classId: 'wizard',
    slotIndex: 2,
    skipTutorial: true
  });
  const upgradedMage = buildEquippedDemoHero(slot2.state, {
    classId: 'wizard',
    level: 11,
    gold: 620,
    equipIds: {
      weapon: 'ironbound_arcane_staff',
      helm: 'heartland_ward_helm',
      armor: 'briarstalker_jerkin',
      boots: 'briarstalker_boots'
    },
    bagItems: [
      ['small_cast_net', 1],
      ['bronze_pickaxe', 1],
      ['health_potion', 8],
      ['mana_potion', 12],
      ['grilled_perch', 6]
    ],
    skillLevel: 5
  });
  await store.saveCharacterState(upgradedMage);
  seededCharacters.push(slot2.name);

  // Seed starter shared bank items so cross-character bank transfers work immediately
  const bankItems = [makeItem('health_potion', 5), makeItem('grilled_perch', 4)].filter(
    (it): it is ItemInstance => it !== null
  );
  if (bankItems.length > 0 && store.saveSharedBank) {
    await store.saveSharedBank(account.id, bankItems);
  }

  return {
    accountId: account.id,
    email: account.email,
    createdAccount,
    seededCharacters,
    existingCharacters: []
  };
}
