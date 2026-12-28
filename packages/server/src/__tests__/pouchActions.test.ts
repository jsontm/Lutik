import { describe, expect, it } from 'vitest';
import {
  addToResourcePouch,
  createItemInstance,
  GameWorld,
  getResourcePouchItemQty,
  getResourcePouchUsed,
  MemoryCharacterStore,
  type ServerMessage
} from '@lutik/shared';

describe('Interactive Skill Pouch Actions (Withdraw, Sell, Pack from Bag, Bank Deposit & Delta Sync)', () => {
  it('supports withdrawing, selling, packing from Backpack, and banking individual pouch species', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('PouchTester', 'knight', (m) => msgs.push(m));

    hero.resourcePouches = {};
    hero.inventory = [];
    hero.gold = 100;

    // Seed 3 Raw Silver Perch + 2 Raw Golden Carp into Angler's Creel (cap 8 at Lv.1)
    addToResourcePouch(hero, 'raw_perch', 3);
    addToResourcePouch(hero, 'raw_golden_carp', 2);
    expect(getResourcePouchUsed(hero.resourcePouches, 'fish')).toBe(5);

    // 1. Withdraw 1 Raw Silver Perch from Creel -> Backpack
    world.handleMessage(
      hero.id,
      { type: 'pouch_withdraw_item', pouch: 'fish', templateId: 'raw_perch', quantity: 1 },
      1000
    );
    expect(getResourcePouchItemQty(hero.resourcePouches, 'raw_perch')).toBe(2);
    expect(hero.inventory.filter((i) => i.templateId === 'raw_perch').length).toBe(1);

    // 2. Sell 1 Raw Golden Carp straight from Creel at a town shop (awards gold + buyback)
    hero.zoneId = 'valenhold';
    hero.x = 30;
    hero.y = 22;
    const goldBeforeSell = hero.gold;
    world.handleMessage(
      hero.id,
      { type: 'pouch_sell_item', pouch: 'fish', templateId: 'raw_golden_carp', quantity: 1 },
      1200
    );
    expect(getResourcePouchItemQty(hero.resourcePouches, 'raw_golden_carp')).toBe(1);
    expect(hero.gold).toBeGreaterThan(goldBeforeSell);
    expect((hero.buybackItems ?? []).some((b) => b.item.templateId === 'raw_golden_carp')).toBe(true);

    // 3. Pack from Backpack -> Creel (sweeps unlocked raw fish, skips locked fish & non-fish items)
    const unlockedTrout = createItemInstance('raw_trout', { id: 'bag_trout_1', quantity: 1 });
    const lockedPerch = createItemInstance('raw_perch', { id: 'bag_perch_locked', quantity: 1 });
    lockedPerch.locked = true;
    hero.inventory.push(unlockedTrout, lockedPerch);

    // Pack single specific item first
    world.handleMessage(
      hero.id,
      { type: 'pouch_pack_from_bag', pouch: 'fish', itemId: 'bag_trout_1' },
      1400
    );
    expect(getResourcePouchItemQty(hero.resourcePouches, 'raw_trout')).toBe(1);
    expect(hero.inventory.some((i) => i.id === 'bag_trout_1')).toBe(false);

    // Sweep remaining unlocked fish from Backpack -> Creel (should pack the withdrawn raw_perch, keep lockedPerch!)
    world.handleMessage(hero.id, { type: 'pouch_pack_from_bag', pouch: 'fish' }, 1600);
    expect(getResourcePouchItemQty(hero.resourcePouches, 'raw_perch')).toBe(3);
    expect(hero.inventory.some((i) => i.id === 'bag_perch_locked')).toBe(true);
    expect(hero.inventory.filter((i) => !i.locked && i.templateId === 'raw_perch').length).toBe(0);

    // 4. Deposit specific fish species from Creel -> Bank Vault when near Vaultkeeper Cedric inside Royal Bank
    hero.zoneId = 'valenhold_bank';
    hero.x = 7;
    hero.y = 6;
    world.handleMessage(
      hero.id,
      { type: 'pouch_deposit_item', pouch: 'fish', templateId: 'raw_perch', quantity: 2 },
      1800
    );
    expect(getResourcePouchItemQty(hero.resourcePouches, 'raw_perch')).toBe(1);
    const bankedPerch = (hero.bank ?? []).find((b) => b.templateId === 'raw_perch');
    expect(bankedPerch?.quantity).toBe(2);
  });
});
