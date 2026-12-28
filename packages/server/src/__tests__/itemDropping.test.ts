import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  addToResourcePouch,
  createItemInstance,
  GameWorld,
  getResourcePouchItemQty,
  GROUND_LOOT_TTL_MS,
  MemoryCharacterStore,
  type GroundLoot,
  type ServerMessage
} from '@lutik/shared';

function getZoneLoot(world: GameWorld, zoneId: string): Map<string, GroundLoot> {
  const internal = world as unknown as {
    zones: Map<string, { loot: Map<string, GroundLoot> }>;
  };
  return internal.zones.get(zoneId)!.loot;
}

describe('Item Dropping, Quest Item Protection & 1-Minute Ground Despawn', () => {
  it('drops non-quest equipment & stacked consumables onto the ground and despawns them after exactly 1 minute', async () => {
    expect(GROUND_LOOT_TTL_MS).toBe(60_000);
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('DropHero', 'knight', (m) => msgs.push(m));
    hero.zoneId = 'valenhold';
    hero.x = 20;
    hero.y = 20;

    const sword = createItemInstance('starfall_bronze_sword', { id: 'drop_sw_1', rarity: 'rare' });
    sword.upgradeLevel = 3;
    const potions = createItemInstance('health_potion', { id: 'drop_pot_1', quantity: 5 });
    hero.inventory = [sword, potions];

    const t0 = 10_000;
    // Drop full sword
    world.handleMessage(hero.id, { type: 'drop_item', itemId: 'drop_sw_1' }, t0);
    expect(hero.inventory.some((i) => i.id === 'drop_sw_1')).toBe(false);

    // Partial stack drop (2 of 5 potions)
    world.handleMessage(hero.id, { type: 'drop_item', itemId: 'drop_pot_1', quantity: 2 }, t0);
    expect(hero.inventory.find((i) => i.id === 'drop_pot_1')?.quantity).toBe(3);

    const lootMap = getZoneLoot(world, 'valenhold');
    const entries = Array.from(lootMap.values());
    expect(entries.length).toBe(2);

    const droppedSword = entries.find((l) => l.item?.templateId === 'starfall_bronze_sword');
    const droppedPotions = entries.find((l) => l.item?.templateId === 'health_potion');
    expect(droppedSword).toBeDefined();
    expect(droppedSword?.droppedById).toBe(hero.id);
    expect(droppedSword?.item?.upgradeLevel).toBe(3);
    expect(droppedSword?.expiresAt).toBe(t0 + 60_000);
    expect(droppedPotions?.item?.quantity).toBe(2);
    expect(droppedPotions?.expiresAt).toBe(t0 + 60_000);

    // Consecutive drops fan out slightly instead of stacking on exact same coordinate
    expect(Math.hypot(droppedSword!.x - droppedPotions!.x, droppedSword!.y - droppedPotions!.y)).toBeGreaterThan(0.1);

    // Still present at 59.5 seconds
    world.tick(t0 + 59_500);
    expect(getZoneLoot(world, 'valenhold').size).toBe(2);

    // Even if the player leaves the zone (empty zone), items disappear cleanly at 60 seconds!
    hero.zoneId = 'meadows';
    world.tick(t0 + 60_000);
    expect(getZoneLoot(world, 'valenhold').size).toBe(0);
  });

  it('strictly blocks dropping quest items, locked items, and items during an active trade', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('QuestGuard', 'knight', (m) => msgs.push(m));
    const bob = await world.addPlayer('TradeBuddy', 'wizard', () => {});
    hero.zoneId = 'valenhold';
    hero.x = 20;
    hero.y = 20;
    bob.zoneId = 'valenhold';
    bob.x = 21;
    bob.y = 20;

    // 1) Quest item in dedicated questItems pouch
    hero.questItems = [
      {
        id: 'quest_brass_lures',
        templateId: 'quest_brass_lures',
        name: 'Brass Lures',
        description: 'A shiny bundle of quest lures.',
        icon: 'quest_brass_lures',
        quantity: 1
      }
    ];
    // 2) Stray kind==='quest' item in regular Backpack
    const strayQuest = createItemInstance('quest_briar_fang', { id: 'stray_q_1' });
    // 3) Locked normal item
    const lockedSword = createItemInstance('starfall_bronze_sword', { id: 'locked_sw_1', rarity: 'epic' });
    lockedSword.locked = true;
    // 4) Normal unlocked item (for active-trade test)
    const normalSword = createItemInstance('starfall_bronze_sword', { id: 'open_sw_1', rarity: 'common' });
    hero.inventory = [strayQuest, lockedSword, normalSword];

    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'drop_item', itemId: 'quest_brass_lures' }, 1000);
    world.handleMessage(hero.id, { type: 'drop_item', itemId: 'stray_q_1' }, 1010);
    world.handleMessage(hero.id, { type: 'drop_item', itemId: 'locked_sw_1' }, 1020);

    expect(hero.questItems.some((q) => q.id === 'quest_brass_lures')).toBe(true);
    expect(hero.inventory.some((i) => i.id === 'stray_q_1')).toBe(true);
    expect(hero.inventory.some((i) => i.id === 'locked_sw_1')).toBe(true);
    expect(getZoneLoot(world, 'valenhold').size).toBe(0);
    expect(msgs.some((m) => m.type === 'toast' && m.text.toLowerCase().includes('quest item'))).toBe(true);
    expect(msgs.some((m) => m.type === 'toast' && m.text.toLowerCase().includes('locked'))).toBe(true);

    // 5) Active trade blocks drop_item
    world.handleMessage(hero.id, { type: 'trade_request', targetPlayerId: bob.id }, 1100);
    world.handleMessage(bob.id, { type: 'trade_respond', fromPlayerId: hero.id, accept: true }, 1120);
    world.handleMessage(hero.id, { type: 'drop_item', itemId: 'open_sw_1' }, 1140);
    expect(hero.inventory.some((i) => i.id === 'open_sw_1')).toBe(true);
    expect(getZoneLoot(world, 'valenhold').size).toBe(0);
  });

  it('exempts dropped items from walk-over auto-pickup and companion pet auto-loot, while allowing manual re-pickup and prioritizing monster loot', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const hero = await world.addPlayer('PetOwner', 'knight', () => {});
    hero.zoneId = 'valenhold';
    hero.x = 20;
    hero.y = 20;
    hero.ownedPets = ['balinese_cat'];
    hero.activePetId = 'balinese_cat';
    hero.petAutoLoot = true;

    const junk = createItemInstance('starfall_bronze_sword', { id: 'junk_sw', rarity: 'common' });
    junk.upgradeLevel = 2;
    hero.inventory = [junk];

    const t0 = 5_000;
    world.handleMessage(hero.id, { type: 'drop_item', itemId: 'junk_sw' }, t0);
    expect(hero.inventory.length).toBe(0);
    const lootMap = getZoneLoot(world, 'valenhold');
    expect(lootMap.size).toBe(1);
    const droppedLoot = Array.from(lootMap.values())[0]!;

    // Companion pet ticks AND walking beside the item must NOT auto-loot the dropped item!
    world.tick(t0 + 250);
    world.handleMessage(hero.id, { type: 'step', dir: 'right' }, t0 + 400);
    world.tick(t0 + 800);
    expect(hero.inventory.length).toBe(0);
    expect(lootMap.has(droppedLoot.id)).toBe(true);

    // Add a real monster loot drop nearby; Grab Loot (no lootId) grabs monster loot first without grabbing dropped junk
    const monsterDropItem = createItemInstance('health_potion', { id: 'mon_pot_1', quantity: 1 });
    lootMap.set('loot_monster_1', {
      id: 'loot_monster_1',
      x: hero.x,
      y: hero.y,
      item: monsterDropItem,
      rarity: 'common',
      label: monsterDropItem.name,
      expiresAt: t0 + 60_000
    });
    world.handleMessage(hero.id, { type: 'pickup_loot' }, t0 + 900);
    expect(hero.inventory.some((i) => i.templateId === 'health_potion')).toBe(true);
    expect(lootMap.has('loot_monster_1')).toBe(false);
    expect(lootMap.has(droppedLoot.id)).toBe(true);

    // Explicitly tapping the dropped item picks it right back up with all upgrade stats intact!
    world.handleMessage(hero.id, { type: 'pickup_loot', lootId: droppedLoot.id }, t0 + 1000);
    expect(lootMap.has(droppedLoot.id)).toBe(false);
    const recovered = hero.inventory.find((i) => i.templateId === 'starfall_bronze_sword');
    expect(recovered?.upgradeLevel).toBe(2);
  });

  it('drops Resource Pouch items directly to the ground, restores cleanly on manual pickup, and despawns after 1 minute', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const hero = await world.addPlayer('FisherDrop', 'knight', () => {});
    hero.zoneId = 'valenhold';
    hero.x = 20;
    hero.y = 20;
    hero.inventory = [];
    hero.resourcePouches = {};
    addToResourcePouch(hero, 'raw_perch', 5);

    const t0 = 20_000;
    world.handleMessage(hero.id, { type: 'pouch_drop_item', pouch: 'fish', templateId: 'raw_perch', quantity: 3 }, t0);
    expect(getResourcePouchItemQty(hero.resourcePouches, 'raw_perch')).toBe(2);

    const lootMap = getZoneLoot(world, 'valenhold');
    expect(lootMap.size).toBe(1);
    const droppedFish = Array.from(lootMap.values())[0]!;
    expect(droppedFish.item?.quantity).toBe(3);
    expect(droppedFish.expiresAt).toBe(t0 + 60_000);

    // Manual pickup routes stacked raw fish back cleanly into the Fishing Pouch (no broken stack in Backpack!)
    world.handleMessage(hero.id, { type: 'pickup_loot', lootId: droppedFish.id }, t0 + 1000);
    expect(getResourcePouchItemQty(hero.resourcePouches, 'raw_perch')).toBe(5);
    expect(hero.inventory.length).toBe(0);

    // Drop the remaining 2 and let them disappear after 60s
    world.handleMessage(hero.id, { type: 'pouch_drop_item', pouch: 'fish', templateId: 'raw_perch', quantity: 2 }, t0 + 2000);
    expect(getResourcePouchItemQty(hero.resourcePouches, 'raw_perch')).toBe(3);
    world.tick(t0 + 61_999);
    expect(getZoneLoot(world, 'valenhold').size).toBe(1);
    world.tick(t0 + 62_000);
    expect(getZoneLoot(world, 'valenhold').size).toBe(0);
  });

  it('wires Drop controls in client Bag & Resource Pouches while keeping Quest Items undroppable', () => {
    const modalsSrc = readFileSync(resolve(__dirname, '../../../client/src/ui/modals.ts'), 'utf8');
    expect(modalsSrc).toContain('data-drop-item=');
    expect(modalsSrc).toContain('data-pouch-tt-drop=');
    expect(modalsSrc).toContain("type: 'drop_item'");
    expect(modalsSrc).toContain("type: 'pouch_drop_item'");
    expect(modalsSrc).toContain('Cannot Be Dropped');
  });
});
