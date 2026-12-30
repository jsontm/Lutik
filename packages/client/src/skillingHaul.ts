import {
  getResourcePouchCapacity,
  getResourcePouchUsed,
  ITEM_TEMPLATES,
  MAX_INVENTORY_SIZE,
  RESOURCE_POUCH_META,
  type PlayerState,
  type Rarity,
  type ResourcePouchKind,
  type SkillHaulEvent,
  type SkillingMasteryBand
} from '@lutik/shared';

export type SkillingHaulSkill = SkillHaulEvent['skill'];

export interface HaulMasteryBadge {
  band: SkillingMasteryBand;
  label: string;
  successPct: number;
}

export interface HaulSlotItem {
  templateId: string;
  name: string;
  rarity: Rarity;
  /** Monotonic sequence id so newly added slots play a pop-in bounce animation */
  seq: number;
}

export interface HaulShowcaseEntry {
  templateId: string;
  name: string;
  rarity: Rarity;
  quantity: number;
  burntQuantity: number;
  lastSeq: number;
}

export interface HaulSlotCell {
  item: HaulSlotItem | null;
  isNew: boolean;
}

export interface HaulGroupedEntry {
  templateId: string;
  name: string;
  rarity: Rarity;
  quantity: number;
  isNew: boolean;
}

export interface SkillingHaulPouchView {
  kind: 'pouch_slots';
  skill: 'fishing' | 'woodcutting' | 'mining';
  pouchKind: ResourcePouchKind;
  pouchShortName: string;
  pouchUsed: number;
  pouchCap: number;
  pouchFull: boolean;
  /** 'pouch' while filling pouch (or celebrating final pouch slot); 'bag_overflow' once overflowing into Backpack */
  stage: 'pouch' | 'bag_overflow';
  /** True when player tapped the pouch badge to inspect grouped species inside the pouch */
  peekingPouch: boolean;
  /** Grouped species summary currently inside the pouch (sorted by rarity & quantity) */
  pouchSummary: HaulGroupedEntry[];
  /** Celebratory state on the exact catch/chop/mine that finishes the pouch before bag overflow starts */
  justFilledPouch: boolean;
  pageLabel: string | null;
  earlierBagCount: number;
  slots: HaulSlotCell[];
  bagUsed: number;
  bagMax: number;
  bagFull: boolean;
  sessionCount: number;
  sessionXp: number;
  lastSummary: string | null;
  mastery: HaulMasteryBadge | null;
}

export interface SkillingHaulShowcaseView {
  kind: 'showcase';
  skill: SkillingHaulSkill;
  title: string;
  accentClass: string;
  entries: HaulShowcaseEntry[];
  latestSeq: number;
  sessionCount: number;
  sessionBurnt: number;
  sessionXp: number;
  bagUsed: number;
  bagMax: number;
  bagFull: boolean;
  lastSummary: string | null;
  mastery: HaulMasteryBadge | null;
}

export type SkillingHaulView = SkillingHaulPouchView | SkillingHaulShowcaseView;

export const HAUL_SLOT_WINDOW = 8;

const POUCH_SHORT_NAMES: Record<ResourcePouchKind, string> = {
  fish: 'Creel',
  log: 'Harness',
  ore: 'Ore Sack'
};

const SKILL_SHOWCASE_META: Record<SkillingHaulSkill, { title: string; accentClass: string }> = {
  fishing: { title: 'Fishing Haul', accentClass: 'is-fishing' },
  woodcutting: { title: 'Timber Haul', accentClass: 'is-woodcutting' },
  mining: { title: 'Mining Haul', accentClass: 'is-mining' },
  cooking: { title: 'Kitchen Haul', accentClass: 'is-cooking' },
  smithing: { title: 'Forge Haul', accentClass: 'is-smithing' },
  fletching: { title: 'Fletching Haul', accentClass: 'is-fletching' },
  crafting: { title: 'Crafting Haul', accentClass: 'is-crafting' },
  herblore: { title: 'Herblore Haul', accentClass: 'is-herblore' },
  runecrafting: { title: 'Runic Haul', accentClass: 'is-runecrafting' },
  wayfaring: { title: 'Trail Haul', accentClass: 'is-herblore' },
  farming: { title: 'Harvest Haul', accentClass: 'is-woodcutting' },
  ranching: { title: 'Pasture Haul', accentClass: 'is-cooking' }
};

export function getPouchKindForSkill(skill: SkillingHaulSkill): ResourcePouchKind | null {
  if (skill === 'fishing') return 'fish';
  if (skill === 'woodcutting') return 'log';
  if (skill === 'mining') return 'ore';
  return null;
}

function expandLivePouchItems(player: Pick<PlayerState, 'resourcePouches'>, pouchKind: ResourcePouchKind): HaulSlotItem[] {
  const bucket = player.resourcePouches?.[pouchKind];
  if (!bucket) return [];
  const out: HaulSlotItem[] = [];
  for (const [templateId, rawQty] of Object.entries(bucket)) {
    const qty = Math.max(0, Math.floor(rawQty ?? 0));
    if (qty <= 0) continue;
    const tpl = ITEM_TEMPLATES[templateId];
    const name = tpl?.name ?? templateId;
    const rarity: Rarity = tpl?.defaultRarity ?? 'common';
    for (let i = 0; i < qty; i++) {
      out.push({ templateId, name, rarity, seq: 0 });
    }
  }
  return out;
}

export class SkillingHaulTracker {
  private skill: SkillingHaulSkill | null = null;
  private mode: 'gather' | 'craft' = 'gather';
  private seq = 0;
  private latestSeq = 0;
  private pouchKind: ResourcePouchKind | null = null;
  private pouchCap = 8;
  private pouchSlots: HaulSlotItem[] = [];
  private bagOverflowSlots: HaulSlotItem[] = [];
  private showcaseEntries: HaulShowcaseEntry[] = [];
  private bagUsed = 0;
  private bagMax = MAX_INVENTORY_SIZE;
  private sessionCount = 0;
  private sessionBurnt = 0;
  private sessionXp = 0;
  private lastSummary: string | null = null;
  private justFilledPouch = false;
  private peekingPouch = false;
  private masteryBadge: HaulMasteryBadge | null = null;

  public get activeSkill(): SkillingHaulSkill | null {
    return this.skill;
  }

  public togglePouchPeek(): SkillingHaulView | null {
    this.peekingPouch = !this.peekingPouch;
    return this.buildView();
  }

  public setPouchPeek(on: boolean): SkillingHaulView | null {
    this.peekingPouch = on;
    return this.buildView();
  }

  public clear(): void {
    this.skill = null;
    this.pouchKind = null;
    this.pouchSlots = [];
    this.bagOverflowSlots = [];
    this.showcaseEntries = [];
    this.sessionCount = 0;
    this.sessionBurnt = 0;
    this.sessionXp = 0;
    this.lastSummary = null;
    this.justFilledPouch = false;
    this.peekingPouch = false;
    this.latestSeq = 0;
    this.masteryBadge = null;
  }

  public setMastery(badge: HaulMasteryBadge | null): void {
    this.masteryBadge = badge;
  }

  /**
   * Begins (or continues) a skilling session so the player immediately sees their live
   * Pouch slots or Crafting tray before the first gather/craft even lands.
   */
  public beginSession(
    skill: SkillingHaulSkill,
    mode: 'gather' | 'craft',
    player?: PlayerState | null,
    mastery?: HaulMasteryBadge | null
  ): void {
    const switching = this.skill !== skill || this.mode !== mode;
    if (switching) {
      this.skill = skill;
      this.mode = mode;
      this.pouchKind = mode === 'gather' ? getPouchKindForSkill(skill) : null;
      this.bagOverflowSlots = [];
      this.showcaseEntries = [];
      this.sessionCount = 0;
      this.sessionBurnt = 0;
      this.sessionXp = 0;
      this.lastSummary = null;
      this.justFilledPouch = false;
      this.peekingPouch = false;
      this.latestSeq = 0;
      this.masteryBadge = null;
      if (player && this.pouchKind) {
        const skillLvl = player.skills[skill as 'fishing' | 'woodcutting' | 'mining']?.level ?? 1;
        this.pouchCap = getResourcePouchCapacity(skillLvl).capacity;
        this.pouchSlots = expandLivePouchItems(player, this.pouchKind);
      } else {
        this.pouchSlots = [];
      }
    }
    if (mastery !== undefined) {
      this.masteryBadge = mastery;
    }
    if (player) {
      this.syncFromPlayer(player);
    }
  }

  /** Keeps pouch/bag counts truthful if the player deposits, cooks, or sells items mid-session. */
  public syncFromPlayer(player: PlayerState): void {
    this.bagUsed = player.inventory.length;
    this.bagMax = MAX_INVENTORY_SIZE;
    if (!this.skill || !this.pouchKind) return;
    const skillLvl = player.skills[this.skill as 'fishing' | 'woodcutting' | 'mining']?.level ?? 1;
    this.pouchCap = getResourcePouchCapacity(skillLvl).capacity;
    const liveUsed = getResourcePouchUsed(player.resourcePouches, this.pouchKind);
    if (liveUsed !== this.pouchSlots.length) {
      // If items were emptied/deposited/consumed or we missed an earlier pouch update, re-seed cleanly
      if (liveUsed < this.pouchSlots.length || this.pouchSlots.length === 0) {
        this.pouchSlots = expandLivePouchItems(player, this.pouchKind);
        if (liveUsed < this.pouchCap) {
          this.justFilledPouch = false;
          this.bagOverflowSlots = [];
        }
      }
    }
  }

  public recordHaul(haul: SkillHaulEvent, player?: PlayerState | null): SkillingHaulView {
    const expectedPouch = haul.mode === 'gather' ? getPouchKindForSkill(haul.skill) : null;
    if (this.skill !== haul.skill || this.mode !== haul.mode) {
      this.beginSession(haul.skill, haul.mode, player);
    }
    this.pouchKind = haul.pouchKind ?? expectedPouch;
    this.bagUsed = haul.bagUsed;
    this.bagMax = haul.bagMax;
    this.sessionXp += Math.max(0, haul.xp);
    this.sessionCount += Math.max(0, haul.quantity);
    this.sessionBurnt += Math.max(0, haul.burntQuantity ?? 0);

    const nextSeq = ++this.seq;
    this.latestSeq = nextSeq;

    if (this.pouchKind && haul.mode === 'gather') {
      if (typeof haul.pouchCap === 'number' && haul.pouchCap > 0) {
        this.pouchCap = haul.pouchCap;
      }
      const inPouch = Math.max(0, haul.storedInPouch ?? 0);
      const inBag = Math.max(0, haul.storedInBag ?? 0);
      const prevPouchLen = this.pouchSlots.length;

      // Sync if player pouch had pre-existing items not yet seeded
      if (typeof haul.pouchUsed === 'number' && haul.pouchUsed - inPouch > this.pouchSlots.length && player) {
        const live = expandLivePouchItems(player, this.pouchKind);
        // Trim off the newly added copies so we append them cleanly with `nextSeq`
        this.pouchSlots = live.slice(0, Math.max(0, live.length - inPouch));
      }

      for (let i = 0; i < inPouch; i++) {
        this.pouchSlots.push({
          templateId: haul.templateId,
          name: haul.itemName,
          rarity: haul.rarity,
          seq: nextSeq
        });
      }
      if (typeof haul.pouchUsed === 'number' && this.pouchSlots.length > haul.pouchUsed) {
        this.pouchSlots = this.pouchSlots.slice(this.pouchSlots.length - haul.pouchUsed);
      }

      for (let i = 0; i < inBag; i++) {
        this.bagOverflowSlots.push({
          templateId: haul.templateId,
          name: haul.itemName,
          rarity: haul.rarity,
          seq: nextSeq
        });
      }

      const pouchNowFull = this.pouchSlots.length >= this.pouchCap;
      this.justFilledPouch = pouchNowFull && prevPouchLen < this.pouchCap && inBag === 0;

      const qtyPrefix = haul.quantity > 1 ? `+${haul.quantity}× ` : '+1 ';
      if (inBag > 0) {
        this.lastSummary = `${qtyPrefix}${haul.itemName} → Bag`;
      } else if (this.justFilledPouch) {
        this.lastSummary = `${POUCH_SHORT_NAMES[this.pouchKind]} FULL! Next → Bag`;
      } else {
        this.lastSummary = `${qtyPrefix}${haul.itemName}`;
      }
    } else {
      // Showcase mode (Cooking, Smithing, Herblore, Runecrafting)
      const existing = this.showcaseEntries.find((e) => e.templateId === haul.templateId);
      if (existing) {
        existing.quantity += Math.max(0, haul.quantity);
        existing.burntQuantity += Math.max(0, haul.burntQuantity ?? 0);
        existing.lastSeq = nextSeq;
        existing.rarity = haul.rarity;
      } else {
        this.showcaseEntries.push({
          templateId: haul.templateId,
          name: haul.itemName,
          rarity: haul.rarity,
          quantity: Math.max(0, haul.quantity),
          burntQuantity: Math.max(0, haul.burntQuantity ?? 0),
          lastSeq: nextSeq
        });
        if (this.showcaseEntries.length > 6) {
          this.showcaseEntries.shift();
        }
      }
      if (haul.quantity > 0) {
        const burntTail = (haul.burntQuantity ?? 0) > 0 ? ` (${haul.burntQuantity} burnt)` : '';
        this.lastSummary = `+${haul.quantity} ${haul.itemName}${burntTail}`;
      } else if ((haul.burntQuantity ?? 0) > 0) {
        this.lastSummary = `Burned ${haul.burntQuantity}× ${haul.itemName}`;
      }
    }

    return this.buildView()!;
  }

  public buildView(): SkillingHaulView | null {
    if (!this.skill) return null;

    if (this.pouchKind && this.mode === 'gather') {
      const pouchUsed = Math.min(this.pouchCap, this.pouchSlots.length);
      const pouchFull = pouchUsed >= this.pouchCap;
      const bagFull = this.bagUsed >= this.bagMax;
      // Show Bag Overflow track once the pouch is full AND either we already have overflow items
      // OR the player started this session with an already-full pouch (not just celebrating slot 8/8!).
      const stage: 'pouch' | 'bag_overflow' =
        pouchFull && (!this.justFilledPouch || this.bagOverflowSlots.length > 0)
          ? 'bag_overflow'
          : 'pouch';

      let slots: HaulSlotCell[] = [];
      let pageLabel: string | null = null;
      let earlierBagCount = 0;

      if (stage === 'pouch') {
        const totalPages = Math.max(1, Math.ceil(this.pouchCap / HAUL_SLOT_WINDOW));
        // Show the page containing the next empty slot (or last filled slot when full)
        const focusIdx = pouchUsed >= this.pouchCap ? Math.max(0, this.pouchCap - 1) : pouchUsed;
        const pageIdx = Math.floor(focusIdx / HAUL_SLOT_WINDOW);
        const startIdx = pageIdx * HAUL_SLOT_WINDOW;
        const pageSize = Math.min(HAUL_SLOT_WINDOW, Math.max(1, this.pouchCap - startIdx));
        if (totalPages > 1) {
          pageLabel = `P${pageIdx + 1}/${totalPages}`;
        }
        for (let i = 0; i < pageSize; i++) {
          const item = this.pouchSlots[startIdx + i] ?? null;
          slots.push({
            item,
            isNew: Boolean(item && item.seq > 0 && item.seq === this.latestSeq)
          });
        }
      } else {
        // Bag Overflow Track: show freshly added overflow items + remaining empty Backpack slots up to 8!
        const freeBagSlots = Math.max(0, this.bagMax - this.bagUsed);
        const keepEmptySlots = freeBagSlots > 0 ? Math.min(freeBagSlots, Math.max(1, HAUL_SLOT_WINDOW - this.bagOverflowSlots.length)) : 0;
        const maxFilledVisible = Math.max(1, HAUL_SLOT_WINDOW - keepEmptySlots);
        const startIdx = Math.max(0, this.bagOverflowSlots.length - maxFilledVisible);
        earlierBagCount = startIdx;
        const visibleFilled = this.bagOverflowSlots.slice(startIdx);
        for (const item of visibleFilled) {
          slots.push({
            item,
            isNew: item.seq > 0 && item.seq === this.latestSeq
          });
        }
        const emptyToAdd = Math.min(freeBagSlots, HAUL_SLOT_WINDOW - slots.length);
        for (let i = 0; i < emptyToAdd; i++) {
          slots.push({ item: null, isNew: false });
        }
      }

      const rarityRank: Record<Rarity, number> = { common: 1, uncommon: 2, rare: 3, epic: 4, mythic: 5 };
      const summaryMap = new Map<string, HaulGroupedEntry>();
      for (const item of this.pouchSlots) {
        const existing = summaryMap.get(item.templateId);
        const isFresh = item.seq > 0 && item.seq === this.latestSeq;
        if (existing) {
          existing.quantity += 1;
          if (isFresh) existing.isNew = true;
        } else {
          summaryMap.set(item.templateId, {
            templateId: item.templateId,
            name: item.name,
            rarity: item.rarity,
            quantity: 1,
            isNew: isFresh
          });
        }
      }
      const pouchSummary = Array.from(summaryMap.values()).sort(
        (a, b) => (rarityRank[b.rarity] ?? 0) - (rarityRank[a.rarity] ?? 0) || b.quantity - a.quantity || a.name.localeCompare(b.name)
      );

      return {
        kind: 'pouch_slots',
        skill: this.skill as 'fishing' | 'woodcutting' | 'mining',
        pouchKind: this.pouchKind,
        pouchShortName: POUCH_SHORT_NAMES[this.pouchKind] ?? RESOURCE_POUCH_META[this.pouchKind].name,
        pouchUsed,
        pouchCap: this.pouchCap,
        pouchFull,
        stage,
        peekingPouch: this.peekingPouch && pouchSummary.length > 0,
        pouchSummary,
        justFilledPouch: this.justFilledPouch,
        pageLabel,
        earlierBagCount,
        slots,
        bagUsed: this.bagUsed,
        bagMax: this.bagMax,
        bagFull,
        sessionCount: this.sessionCount,
        sessionXp: this.sessionXp,
        lastSummary: this.lastSummary,
        mastery: this.masteryBadge
      };
    }

    const meta = SKILL_SHOWCASE_META[this.skill];
    return {
      kind: 'showcase',
      skill: this.skill,
      title: meta.title,
      accentClass: meta.accentClass,
      entries: this.showcaseEntries.map((e) => ({ ...e })),
      latestSeq: this.latestSeq,
      sessionCount: this.sessionCount,
      sessionBurnt: this.sessionBurnt,
      sessionXp: this.sessionXp,
      bagUsed: this.bagUsed,
      bagMax: this.bagMax,
      bagFull: this.bagUsed >= this.bagMax,
      lastSummary: this.lastSummary,
      mastery: this.masteryBadge
    };
  }
}
