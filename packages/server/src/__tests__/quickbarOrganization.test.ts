import { describe, expect, it } from 'vitest';
import {
  createItemInstance,
  GameWorld,
  getQuickConsumableSlots,
  MemoryCharacterStore,
  orderBagItemsWithQuickSlotsFirst,
  toggleQuickConsumableSlot
} from '@lutik/shared';
import type { ServerMessage } from '@lutik/shared';

describe('Quickbar slot unbinding and Backpack bound-first ordering', () => {
  it('toggleQuickConsumableSlot binds, swaps, and cleanly unbinds Q/E without requiring a replacement', () => {
    // Bind Food to Q (0) and Mana Potion to E (1)
    let slots = toggleQuickConsumableSlot(['', ''], 0, 'grilled_perch');
    expect(slots).toEqual(['grilled_perch', '']);

    slots = toggleQuickConsumableSlot(slots, 1, 'mana_potion');
    expect(slots).toEqual(['grilled_perch', 'mana_potion']);

    // Clicking the already-bound Q item toggles it OFF cleanly without disturbing E
    slots = toggleQuickConsumableSlot(slots, 0, 'grilled_perch');
    expect(slots).toEqual(['', 'mana_potion']);

    // Explicit empty string clears E cleanly (used by Quickbar Dock ✕ button)
    slots = toggleQuickConsumableSlot(slots, 1, '');
    expect(slots).toEqual(['', '']);

    // Binding a different valid Food replaces Q
    slots = toggleQuickConsumableSlot(['grilled_perch', 'mana_potion'], 0, 'starlight_salmon_stew');
    expect(slots).toEqual(['starlight_salmon_stew', 'mana_potion']);

    // Invalid slot roles do not mutate existing bindings
    expect(toggleQuickConsumableSlot(slots, 0, 'mana_potion')).toEqual(['starlight_salmon_stew', 'mana_potion']);
    expect(toggleQuickConsumableSlot(slots, 1, 'elixir_might')).toEqual(['starlight_salmon_stew', 'mana_potion']);
  });

  it('orderBagItemsWithQuickSlotsFirst pins Q first and E second while preserving relative order of other items', () => {
    const bag = [
      createItemInstance('starfall_bronze_sword', { id: 'it_sword' }),
      createItemInstance('oak_log', { id: 'it_log', quantity: 6 }),
      createItemInstance('raw_perch', { id: 'it_raw', quantity: 3 }),
      createItemInstance('elixir_might', { id: 'it_elixir', quantity: 2 }),
      createItemInstance('grilled_perch', { id: 'it_food_q', quantity: 5 }),
      createItemInstance('copper_ore', { id: 'it_ore', quantity: 4 }),
      createItemInstance('mana_potion', { id: 'it_mp_e', quantity: 4 })
    ];

    const orderedBoth = orderBagItemsWithQuickSlotsFirst(bag, ['grilled_perch', 'mana_potion']);
    expect(orderedBoth.map((i) => i.id)).toEqual([
      'it_food_q',
      'it_mp_e',
      'it_sword',
      'it_log',
      'it_raw',
      'it_elixir',
      'it_ore'
    ]);

    // Only E bound
    const orderedOnlyE = orderBagItemsWithQuickSlotsFirst(bag, ['', 'mana_potion']);
    expect(orderedOnlyE.map((i) => i.id)).toEqual([
      'it_mp_e',
      'it_sword',
      'it_log',
      'it_raw',
      'it_elixir',
      'it_food_q',
      'it_ore'
    ]);

    // Neither bound leaves order untouched
    const orderedNone = orderBagItemsWithQuickSlotsFirst(bag, ['', '']);
    expect(orderedNone.map((i) => i.id)).toEqual(bag.map((i) => i.id));
  });

  it('GameWorld clears Q and E slots cleanly via set_quick_consumables and sends confirmation toasts', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const messages: ServerMessage[] = [];
    const hero = await world.addPlayer('QuickbarHero', 'knight', (msg) => messages.push(msg));
    hero.inventory.push(
      createItemInstance('grilled_perch', { id: 'qb_perch', quantity: 5 }),
      createItemInstance('mana_potion', { id: 'qb_mp', quantity: 4 })
    );

    // Bind both Q and E
    world.handleMessage(hero.id, { type: 'set_quick_consumables', slots: ['grilled_perch', 'mana_potion'] }, 1100);
    expect(getQuickConsumableSlots(hero)).toEqual(['grilled_perch', 'mana_potion']);

    // Unbind Q only
    messages.length = 0;
    world.handleMessage(hero.id, { type: 'set_quick_consumables', slots: ['', 'mana_potion'] }, 1200);
    expect(getQuickConsumableSlots(hero)).toEqual(['', 'mana_potion']);
    expect(
      messages.some((m) => m.type === 'toast' && m.text.includes('Removed') && m.text.includes('Food Quickslot (Q)'))
    ).toBe(true);

    // Unbind E too
    messages.length = 0;
    world.handleMessage(hero.id, { type: 'set_quick_consumables', slots: ['', ''] }, 1300);
    expect(getQuickConsumableSlots(hero)).toEqual(['', '']);
    expect(
      messages.some((m) => m.type === 'toast' && m.text.includes('Removed') && m.text.includes('MP Quickslot (E)'))
    ).toBe(true);
  });
});
