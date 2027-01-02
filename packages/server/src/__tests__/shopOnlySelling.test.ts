import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  addToResourcePouch,
  createItemInstance,
  GameWorld,
  getResourcePouchItemQty,
  MemoryCharacterStore,
  type ServerMessage
} from '@lutik/shared';

describe('Town Shop & Grand Exchange Only Selling (No Backpack Quick-Sell)', () => {
  it('blocks sell_item, sell_all_junk, sell_all_bag, and pouch_sell_item away from town shops, and allows selling at Merchant & Skilling shops', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('ShopSeller', 'knight', (m) => msgs.push(m));

    hero.inventory = [
      createItemInstance('starfall_bronze_sword', { id: 'loot_sw_1', rarity: 'common' }),
      createItemInstance('starfall_bronze_sword', { id: 'loot_sw_2', rarity: 'common' }),
      createItemInstance('health_potion', { id: 'loot_pot_1', quantity: 2 })
    ];
    hero.resourcePouches = {};
    addToResourcePouch(hero, 'raw_perch', 3);
    hero.gold = 100;

    // 1. Out in Whispering Meadows (wilderness) — ALL direct shop-sell actions must be blocked!
    hero.zoneId = 'meadows';
    hero.x = 12;
    hero.y = 12;

    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'sell_item', itemId: 'loot_sw_1' }, 1000);
    world.handleMessage(hero.id, { type: 'sell_all_junk' }, 1010);
    world.handleMessage(hero.id, { type: 'sell_all_bag' }, 1020);
    world.handleMessage(hero.id, { type: 'pouch_sell_item', pouch: 'fish', templateId: 'raw_perch', quantity: 1 }, 1030);

    expect(hero.gold).toBe(100);
    expect(hero.inventory.length).toBe(3);
    expect(getResourcePouchItemQty(hero.resourcePouches, 'raw_perch')).toBe(3);
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('town shop') && m.text.includes('Grand Exchange'))).toBe(
      true
    );

    // 2. Standing beside Bram the Quartermaster in Valenhold Haven -> selling single item & junk succeeds!
    hero.zoneId = 'valenhold';
    hero.x = 30;
    hero.y = 22;
    const goldBeforeBram = hero.gold;
    world.handleMessage(hero.id, { type: 'sell_item', itemId: 'loot_sw_1' }, 1100);
    expect(hero.inventory.some((i) => i.id === 'loot_sw_1')).toBe(false);
    expect(hero.gold).toBeGreaterThan(goldBeforeBram);

    const goldBeforeJunk = hero.gold;
    world.handleMessage(hero.id, { type: 'sell_all_junk' }, 1120);
    expect(hero.inventory.some((i) => i.id === 'loot_sw_2')).toBe(false);
    expect(hero.gold).toBeGreaterThan(goldBeforeJunk);

    // 3. Standing beside Old Barnaby (skilling_vendor) at Mirrorlake -> selling pouch fish & bag items succeeds!
    hero.zoneId = 'mirrorlake';
    hero.x = 39;
    hero.y = 14;
    const goldBeforeFish = hero.gold;
    world.handleMessage(hero.id, { type: 'pouch_sell_item', pouch: 'fish', templateId: 'raw_perch', quantity: 2 }, 1200);
    expect(getResourcePouchItemQty(hero.resourcePouches, 'raw_perch')).toBe(1);
    expect(hero.gold).toBeGreaterThan(goldBeforeFish);

    const goldBeforeAll = hero.gold;
    world.handleMessage(hero.id, { type: 'sell_all_bag' }, 1250);
    expect(hero.inventory.length).toBe(0);
    expect(hero.gold).toBeGreaterThan(goldBeforeAll);
  });

  it('removes sell buttons from client Backpack/Pouches UI and exposes dedicated Sell tabs in town shops', () => {
    const modalsSrc = readFileSync(resolve(__dirname, '../../../client/src/ui/modals.ts'), 'utf8');
    const skillingSrc = readFileSync(resolve(__dirname, '../../../client/src/ui/modalPanels/skillingPanel.ts'), 'utf8');

    // No backpack or pouch sell buttons anywhere in modals.ts
    expect(modalsSrc).not.toContain('data-sell=');
    expect(modalsSrc).not.toContain('data-pouch-tt-sell=');
    // Dedicated Sell tabs wired in both Merchant and Skilling Vendor town shops
    expect(modalsSrc).toContain('data-merchant-tab="sell"');
    expect(modalsSrc).toContain('renderShopSellTab(');
    expect(skillingSrc).toContain('data-skilling-shop-tab="sell"');
    expect(skillingSrc).toContain('renderShopSellTab(');
  });
});
