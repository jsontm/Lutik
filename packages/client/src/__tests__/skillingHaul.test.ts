import { describe, expect, it } from 'vitest';
import { createNewPlayer, MAX_INVENTORY_SIZE, type SkillHaulEvent } from '@lutik/shared';
import { HAUL_SLOT_WINDOW, SkillingHaulTracker } from '../skillingHaul';

describe('SkillingHaulTracker — Filling Slots, Pouch->Bag Handoff & Crafted Showcase', () => {
  it('fills Angler Creel slots one by one, celebrates 8/8 FULL, then cleanly flips to Bag Overflow slots', () => {
    const player = createNewPlayer('Pooh', 'knight', { startOnTutorial: true, skipTutorial: true });
    player.inventory = [];
    player.resourcePouches = { fish: { raw_silver_perch: 6 } };

    const tracker = new SkillingHaulTracker();
    tracker.beginSession('fishing', 'gather', player);

    // Before first catch: shows 6 filled Creel slots + 2 empty dashed slots waiting!
    const initial = tracker.buildView();
    expect(initial?.kind).toBe('pouch_slots');
    if (initial?.kind !== 'pouch_slots') return;
    expect(initial.stage).toBe('pouch');
    expect(initial.pouchUsed).toBe(6);
    expect(initial.pouchCap).toBe(8);
    expect(initial.slots.length).toBe(HAUL_SLOT_WINDOW);
    expect(initial.slots.filter((s) => s.item !== null).length).toBe(6);
    expect(initial.slots.filter((s) => s.item === null).length).toBe(2);

    // Catch #7 goes into Creel (7/8) -> slot 6 lights up as isNew!
    const haul7: SkillHaulEvent = {
      skill: 'fishing',
      mode: 'gather',
      templateId: 'raw_golden_koi',
      itemName: 'Raw Golden Koi',
      rarity: 'rare',
      quantity: 1,
      xp: 35,
      pouchKind: 'fish',
      pouchUsed: 7,
      pouchCap: 8,
      storedInPouch: 1,
      storedInBag: 0,
      bagUsed: 0,
      bagMax: MAX_INVENTORY_SIZE
    };
    const v7 = tracker.recordHaul(haul7, player);
    expect(v7.kind).toBe('pouch_slots');
    if (v7.kind !== 'pouch_slots') return;
    expect(v7.stage).toBe('pouch');
    expect(v7.pouchUsed).toBe(7);
    expect(v7.justFilledPouch).toBe(false);
    expect(v7.slots[6].item?.templateId).toBe('raw_golden_koi');
    expect(v7.slots[6].isNew).toBe(true);

    // Catch #8 fills the final Creel slot (8/8 FULL!) -> celebratory pouch FULL state before flipping
    const haul8: SkillHaulEvent = {
      ...haul7,
      templateId: 'raw_silver_perch',
      itemName: 'Raw Silver Perch',
      rarity: 'common',
      pouchUsed: 8,
      storedInPouch: 1,
      storedInBag: 0
    };
    const v8 = tracker.recordHaul(haul8, player);
    expect(v8.kind).toBe('pouch_slots');
    if (v8.kind !== 'pouch_slots') return;
    expect(v8.pouchFull).toBe(true);
    expect(v8.justFilledPouch).toBe(true);
    expect(v8.stage).toBe('pouch');
    expect(v8.slots.every((s) => s.item !== null)).toBe(true);
    expect(v8.slots[7].isNew).toBe(true);

    // Catch #9 overflows into Backpack! Tray flips smoothly to stage = 'bag_overflow'!
    const haul9: SkillHaulEvent = {
      ...haul7,
      templateId: 'raw_moonfin',
      itemName: 'Raw Moonfin',
      rarity: 'epic',
      pouchUsed: 8,
      storedInPouch: 0,
      storedInBag: 1,
      bagUsed: 1,
      bagMax: MAX_INVENTORY_SIZE
    };
    const v9 = tracker.recordHaul(haul9, player);
    expect(v9.kind).toBe('pouch_slots');
    if (v9.kind !== 'pouch_slots') return;
    expect(v9.stage).toBe('bag_overflow');
    expect(v9.pouchFull).toBe(true);
    expect(v9.bagUsed).toBe(1);
    expect(v9.slots[0].item?.templateId).toBe('raw_moonfin');
    expect(v9.slots[0].isNew).toBe(true);
    expect(v9.slots[1].item).toBeNull();
    expect(v9.slots.length).toBe(HAUL_SLOT_WINDOW);

    // Sliding window: 10 more overflow catches into Bag keeps the newest catch visible + earlierBagCount > 0!
    let latestView: ReturnType<SkillingHaulTracker['recordHaul']> = v9;
    for (let i = 0; i < 10; i++) {
      latestView = tracker.recordHaul(
        {
          ...haul9,
          templateId: 'raw_silver_perch',
          itemName: 'Raw Silver Perch',
          rarity: 'common',
          bagUsed: 2 + i
        },
        player
      );
    }
    expect(latestView.kind).toBe('pouch_slots');
    if (latestView.kind !== 'pouch_slots') return;
    expect(latestView.stage).toBe('bag_overflow');
    expect(latestView.earlierBagCount).toBeGreaterThan(0);
    expect(latestView.slots.length).toBe(HAUL_SLOT_WINDOW);
    // Rightmost slot stays an open dashed slot while bag is not yet full
    expect(latestView.slots[HAUL_SLOT_WINDOW - 1].item).toBeNull();
    expect(latestView.slots[HAUL_SLOT_WINDOW - 2].isNew).toBe(true);
  });

  it('tracks Cooking, Smithing, Herblore & Runecrafting crafts in Showcase mode including burnt dishes and cumulative XP', () => {
    const tracker = new SkillingHaulTracker();

    const cook1 = tracker.recordHaul({
      skill: 'cooking',
      mode: 'craft',
      templateId: 'grilled_perch',
      itemName: 'Grilled Silver Perch',
      rarity: 'common',
      quantity: 3,
      burntQuantity: 1,
      xp: 90,
      bagUsed: 8,
      bagMax: MAX_INVENTORY_SIZE
    });
    expect(cook1.kind).toBe('showcase');
    if (cook1.kind !== 'showcase') return;
    expect(cook1.title).toBe('Kitchen Haul');
    expect(cook1.entries.length).toBe(1);
    expect(cook1.entries[0].quantity).toBe(3);
    expect(cook1.entries[0].burntQuantity).toBe(1);
    expect(cook1.sessionXp).toBe(90);

    // Second batch of the same dish increments cleanly instead of duplicating chips
    const cook2 = tracker.recordHaul({
      skill: 'cooking',
      mode: 'craft',
      templateId: 'grilled_perch',
      itemName: 'Grilled Silver Perch',
      rarity: 'common',
      quantity: 2,
      burntQuantity: 0,
      xp: 60,
      bagUsed: 8,
      bagMax: MAX_INVENTORY_SIZE
    });
    if (cook2.kind !== 'showcase') return;
    expect(cook2.entries.length).toBe(1);
    expect(cook2.entries[0].quantity).toBe(5);
    expect(cook2.entries[0].burntQuantity).toBe(1);
    expect(cook2.sessionXp).toBe(150);

    // Switching to Smithing starts a fresh Forge Haul showcase
    const smith = tracker.recordHaul({
      skill: 'smithing',
      mode: 'craft',
      templateId: 'iron_sword',
      itemName: 'Iron Longsword',
      rarity: 'rare',
      quantity: 1,
      xp: 120,
      bagUsed: 9,
      bagMax: MAX_INVENTORY_SIZE
    });
    expect(smith.kind).toBe('showcase');
    if (smith.kind !== 'showcase') return;
    expect(smith.title).toBe('Forge Haul');
    expect(smith.entries[0].rarity).toBe('rare');
    expect(smith.sessionXp).toBe(120);
  });

  it('supports higher-level multi-page pouches (e.g. Lv.20+ 12-slot Ore Sack)', () => {
    const player = createNewPlayer('Pooh', 'knight', { startOnTutorial: true, skipTutorial: true });
    player.skills.mining.level = 25; // 12-slot Ore Sack
    player.resourcePouches = { ore: { copper_ore: 8 } };

    const tracker = new SkillingHaulTracker();
    tracker.beginSession('mining', 'gather', player);
    const view = tracker.buildView();
    expect(view?.kind).toBe('pouch_slots');
    if (view?.kind !== 'pouch_slots') return;
    expect(view.pouchCap).toBe(12);
    expect(view.pouchUsed).toBe(8);
    expect(view.stage).toBe('pouch');
    expect(view.pageLabel).toBe('P2/2');
    expect(view.slots.length).toBe(4); // Remaining 4 slots on Page 2!
  });

  it('computes grouped pouchSummary and toggles interactive Creel Peek during Bag overflow', () => {
    const player = createNewPlayer('Pooh', 'knight', { startOnTutorial: true, skipTutorial: true });
    player.resourcePouches = {
      fish: {
        raw_perch: 4,
        raw_trout: 3,
        raw_golden_carp: 1
      }
    };

    const tracker = new SkillingHaulTracker();
    tracker.beginSession('fishing', 'gather', player);
    const initial = tracker.buildView();
    expect(initial?.kind).toBe('pouch_slots');
    if (initial?.kind !== 'pouch_slots') return;
    expect(initial.stage).toBe('bag_overflow');
    expect(initial.peekingPouch).toBe(false);
    expect(initial.pouchSummary.map((e) => `${e.templateId}:${e.quantity}`)).toEqual([
      'raw_golden_carp:1',
      'raw_perch:4',
      'raw_trout:3'
    ]);

    const peekOn = tracker.togglePouchPeek();
    expect(peekOn?.kind === 'pouch_slots' && peekOn.peekingPouch).toBe(true);

    const peekOff = tracker.setPouchPeek(false);
    expect(peekOff?.kind === 'pouch_slots' && peekOff.peekingPouch).toBe(false);
  });
});
