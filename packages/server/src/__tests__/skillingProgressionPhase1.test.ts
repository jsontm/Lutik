import { describe, expect, it } from 'vitest';
import {
  addToResourcePouch,
  createItemInstance,
  GameWorld,
  getBestAvailableFishingToolForStyle,
  getBestAvailableTool,
  getConsumableQuantity,
  getResourcePouchCapacity,
  getResourcePouchUsed,
  getSkillEra,
  grantSkillXp,
  INTERIOR_BLUEPRINTS,
  ITEM_TEMPLATES,
  MAX_CHARACTER_LEVEL,
  MAX_SKILL_LEVEL,
  MemoryCharacterStore,
  OVERWORLD_BLUEPRINTS,
  SKILL_PROGRESSION_ERAS,
  skillXpForNext,
  TOOL_BELT_SLOTS,
  type ServerMessage
} from '@lutik/shared';

function makeSeededRng(seed = 42): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

describe('Phase 1 Skilling Progression: Lv.1-200 Spine, 1-Per-Slot Raw Logs/Ores, Tool Belt, Resource Pouches & Co-Op Nodes', () => {
  it('enforces Lv.200 skill & character caps with 10 continuous progression eras', () => {
    expect(MAX_SKILL_LEVEL).toBe(200);
    expect(MAX_CHARACTER_LEVEL).toBe(200);
    expect(SKILL_PROGRESSION_ERAS.length).toBe(10);
    expect(getSkillEra(1).era).toBe(1);
    expect(getSkillEra(20).era).toBe(1);
    expect(getSkillEra(21).era).toBe(2);
    expect(getSkillEra(100).era).toBe(5);
    expect(getSkillEra(200).era).toBe(10);

    expect(skillXpForNext(1)).toBeGreaterThan(0);
    expect(skillXpForNext(25)).toBeGreaterThan(skillXpForNext(20));
    expect(skillXpForNext(199)).toBeGreaterThan(skillXpForNext(100));
    expect(skillXpForNext(200)).toBe(0);

    const sk = { level: 199, xp: 0, xpToNext: skillXpForNext(199) };
    const leveled = grantSkillXp(sk, sk.xpToNext + 999999);
    expect(leveled).toBe(true);
    expect(sk.level).toBe(200);
    expect(sk.xp).toBe(0);
    expect(sk.xpToNext).toBe(0);
    expect(grantSkillXp(sk, 5000)).toBe(false);
    expect(sk.level).toBe(200);
  });

  it('keeps raw logs, ores, and fish 1-per-slot while keeping smelted bars and cooked food stackable', () => {
    const rawUnstacked = [
      'oak_log',
      'birch_log',
      'willow_log',
      'elderwood_log',
      'ashen_log',
      'copper_ore',
      'iron_ore',
      'mithril_ore',
      'starlight_ore',
      'magma_ore',
      'obsidian_ore',
      'raw_perch',
      'raw_cinderfish'
    ];
    for (const id of rawUnstacked) {
      expect(ITEM_TEMPLATES[id]?.stackable, `${id} should be 1-per-slot`).toBe(false);
    }

    const compressedStackable = [
      'bronze_bar',
      'iron_bar',
      'mithril_bar',
      'starlight_bar',
      'magma_bar',
      'obsidian_bar',
      'grilled_perch',
      'smoked_bass',
      'cinderfish_feast'
    ];
    for (const id of compressedStackable) {
      expect(ITEM_TEMPLATES[id]?.stackable, `${id} should stack to reward on-site processing`).toBe(true);
    }
  });

  it('stows gathering tools on the 8-slot Tool Belt and resolves them without unequipping combat weapons', async () => {
    expect(TOOL_BELT_SLOTS).toHaveLength(8);
    expect(TOOL_BELT_SLOTS).toContain('shears');

    const world = new GameWorld(new MemoryCharacterStore(), makeSeededRng(7));
    const msgs: ServerMessage[] = [];
    const player = await world.addPlayer('BeltTester', 'knight', (m) => msgs.push(m));
    player.skills.mining.level = 30;
    player.skills.fishing.level = 28;
    player.skills.herblore.level = 30;
    const sword = createItemInstance('iron_runeblade', { id: 'sword_1' });
    const pick = createItemInstance('mithril_pickaxe', { id: 'pick_1' });
    const spear = createItemInstance('barbed_fishing_spear', { id: 'spear_1' });
    const shears = createItemInstance('mithril_shears', { id: 'shears_1' });
    player.equipment.weapon = sword;
    player.inventory = [pick, spear, shears];

    // Stow tools onto the dedicated 8-slot Tool Belt
    world.handleMessage(player.id, { type: 'tool_belt_stow', itemId: 'pick_1' }, 1000);
    world.handleMessage(player.id, { type: 'tool_belt_stow', itemId: 'spear_1' }, 1100);
    world.handleMessage(player.id, { type: 'tool_belt_stow', itemId: 'shears_1' }, 1150);

    expect(player.inventory.length).toBe(0);
    expect(player.toolBelt?.pickaxe?.templateId).toBe('mithril_pickaxe');
    expect(player.toolBelt?.fish_spear?.templateId).toBe('barbed_fishing_spear');
    expect(player.toolBelt?.shears?.templateId).toBe('mithril_shears');
    expect(player.equipment.weapon?.templateId).toBe('iron_runeblade');

    const resolvedPick = getBestAvailableTool(player, 'pickaxe', 30);
    expect(resolvedPick?.item.templateId).toBe('mithril_pickaxe');
    expect(resolvedPick?.fromBelt).toBe(true);

    const resolvedSpear = getBestAvailableFishingToolForStyle(player, 'spear', 28);
    expect(resolvedSpear?.item.templateId).toBe('barbed_fishing_spear');
    expect(resolvedSpear?.fromBelt).toBe(true);

    const resolvedShears = getBestAvailableTool(player, 'shears', 30);
    expect(resolvedShears?.item.templateId).toBe('mithril_shears');
    expect(resolvedShears?.fromBelt).toBe(true);
    expect(resolvedShears?.tier).toBe(3);

    // Move pickaxe and shears back to Backpack cleanly
    world.handleMessage(player.id, { type: 'tool_belt_remove', slot: 'pickaxe' }, 1200);
    expect(player.toolBelt?.pickaxe).toBeUndefined();
    expect(player.inventory.some((i) => i.templateId === 'mithril_pickaxe')).toBe(true);

    world.handleMessage(player.id, { type: 'tool_belt_remove', slot: 'shears' }, 1250);
    expect(player.toolBelt?.shears).toBeUndefined();
    expect(player.inventory.some((i) => i.templateId === 'mithril_shears')).toBe(true);
  });

  it('requires Herbalist Shears for herb_patch foraging and scales speed with shears tier', async () => {
    const world = new GameWorld(new MemoryCharacterStore(), makeSeededRng(19));
    const msgs: ServerMessage[] = [];
    const player = await world.addPlayer('HerbForager', 'knight', (m) => msgs.push(m));
    const sunleaf = (OVERWORLD_BLUEPRINTS.valenhold.map.resourceNodes ?? []).find((n) => n.kind === 'herb_patch')!;
    expect(sunleaf).toBeDefined();

    player.x = sunleaf.x - 0.8;
    player.y = sunleaf.y;
    player.skills.herblore.level = 30;
    player.inventory = [];
    player.toolBelt = {};

    // 1. Without Shears -> blocked cleanly with helpful warning toast
    world.handleMessage(player.id, { type: 'interact_node', nodeId: sunleaf.id }, 1000);
    expect(player.activeSkill).toBeNull();
    expect(msgs.some((m) => m.type === 'toast' && m.tone === 'warning' && m.text.includes('Herbalist Shears'))).toBe(true);

    // 2. With Tier-1 Bronze Shears on Tool Belt -> forages immediately with zero bag draw delay
    msgs.length = 0;
    player.skills.herblore.level = 12;
    player.toolBelt = { shears: createItemInstance('bronze_shears', { id: 'bs_1' }) };
    world.handleMessage(player.id, { type: 'interact_node', nodeId: sunleaf.id }, 2000);
    expect(player.activeSkill).toBe('herblore');
    expect(player.skillToolTemplateId).toBe('bronze_shears');
    const bronzeMsg = msgs.find((m) => m.type === 'woodcut_state' && Boolean(m.session));
    expect(bronzeMsg && bronzeMsg.type === 'woodcut_state' && bronzeMsg.session?.toolTemplateId).toBe('bronze_shears');
    expect(bronzeMsg && bronzeMsg.type === 'woodcut_state' && bronzeMsg.session?.axeTier).toBe(1);
    const bronzeInterval =
      bronzeMsg && bronzeMsg.type === 'woodcut_state' ? (bronzeMsg.session?.chopIntervalMs ?? 9999) : 9999;

    // 3. Upgrade to Tier-2 Tempered Iron Shears on Tool Belt -> faster swing interval and tier 2 propagated!
    msgs.length = 0;
    player.toolBelt = { shears: createItemInstance('iron_shears', { id: 'is_1' }) };
    world.handleMessage(player.id, { type: 'interact_node', nodeId: sunleaf.id }, 3000);
    expect(player.activeSkill).toBe('herblore');
    expect(player.skillToolTemplateId).toBe('iron_shears');
    const ironMsg = msgs.find((m) => m.type === 'woodcut_state' && Boolean(m.session));
    expect(ironMsg && ironMsg.type === 'woodcut_state' && ironMsg.session?.axeTier).toBe(2);
    const ironInterval =
      ironMsg && ironMsg.type === 'woodcut_state' ? (ironMsg.session?.chopIntervalMs ?? 9999) : 9999;
    expect(ironInterval).toBeLessThan(bronzeInterval);
  });

  it('scales Resource Pouch capacity toward Lv.200, feeds Smithing directly, and empties on Bank Deposit Raw', async () => {
    expect(getResourcePouchCapacity(1).capacity).toBe(8);
    expect(getResourcePouchCapacity(20).capacity).toBe(12);
    expect(getResourcePouchCapacity(40).capacity).toBe(18);
    expect(getResourcePouchCapacity(80).capacity).toBe(24);
    expect(getResourcePouchCapacity(120).capacity).toBe(32);
    expect(getResourcePouchCapacity(160).capacity).toBe(44);

    const world = new GameWorld(new MemoryCharacterStore(), makeSeededRng(11));
    const msgs: ServerMessage[] = [];
    const player = await world.addPlayer('PouchSmith', 'knight', (m) => msgs.push(m));
    const toIronpeak = OVERWORLD_BLUEPRINTS.valenhold.map.portals.find((p) => p.id === 'portal_to_ironpeak')!;
    player.zoneId = 'valenhold';
    player.x = toIronpeak.x;
    player.y = toIronpeak.y;
    world.handleMessage(player.id, { type: 'use_portal', portalId: 'portal_to_ironpeak' }, 1000);
    expect(player.zoneId).toBe('ironpeak');

    const smelter = (OVERWORLD_BLUEPRINTS.ironpeak.map.resourceNodes ?? []).find((n) => n.kind === 'anvil')!;
    player.x = smelter.x;
    player.y = smelter.y + 1;
    player.skills.mining.level = 5;
    player.skills.smithing.level = 5;
    player.inventory = [];
    player.resourcePouches = {};

    // Store 4 Copper Ore directly inside Miner's Ore Sack (0 Backpack slots used!)
    const stored = addToResourcePouch(player, 'copper_ore', 4);
    expect(stored).toBe(4);
    expect(getResourcePouchUsed(player.resourcePouches, 'ore')).toBe(4);
    expect(getConsumableQuantity(player, 'copper_ore')).toBe(4);

    // Smelt 1 Bronze Bar using ores straight from Miner's Ore Sack!
    world.handleMessage(player.id, { type: 'smith_recipe', recipeId: 'smelt_bronze_bar', count: 1 }, 2000);
    expect(player.activeSkill).toBe('smithing');
    expect(player.inventory.some((i) => i.templateId === 'bronze_bar')).toBe(false);
    const smeltDoneAt = (player.skillAnimUntil ?? 12000) + 10;
    world.tick(smeltDoneAt);
    expect(player.inventory.some((i) => i.templateId === 'bronze_bar')).toBe(true);
    expect(getResourcePouchUsed(player.resourcePouches, 'ore')).toBeLessThan(4);

    // Move player back to Valenhold -> Bank and test 1-tap Deposit Raw (empties both Pouches & Backpack materials!)
    const toTown = OVERWORLD_BLUEPRINTS.ironpeak.map.portals.find((p) => p.targetZoneId === 'valenhold')!;
    player.x = toTown.x;
    player.y = toTown.y;
    world.handleMessage(player.id, { type: 'use_portal', portalId: toTown.id }, smeltDoneAt + 500);
    const toBank = OVERWORLD_BLUEPRINTS.valenhold.map.portals.find((p) => p.id === 'portal_enter_valenhold_bank')!;
    player.x = toBank.x;
    player.y = toBank.y;
    world.handleMessage(player.id, { type: 'use_portal', portalId: 'portal_enter_valenhold_bank' }, smeltDoneAt + 1200);
    expect(player.zoneId).toBe('valenhold_bank');

    const banker = INTERIOR_BLUEPRINTS.valenhold_bank.map.npcs.find((n) => n.role === 'banker')!;
    player.x = banker.x;
    player.y = banker.y + 1;
    addToResourcePouch(player, 'raw_perch', 3);
    player.inventory.push(createItemInstance('oak_log', { id: 'log_1', quantity: 1 }));
    world.handleMessage(player.id, { type: 'bank_deposit_resources' }, 3100);

    expect(getResourcePouchUsed(player.resourcePouches, 'ore')).toBe(0);
    expect(getResourcePouchUsed(player.resourcePouches, 'fish')).toBe(0);
    expect(player.inventory.some((i) => i.templateId === 'oak_log')).toBe(false);
    expect(player.bank?.some((i) => i.templateId === 'raw_perch' && i.quantity >= 3)).toBe(true);
    expect(player.bank?.some((i) => i.templateId === 'oak_log' && i.quantity >= 1)).toBe(true);
  });

  it('rewards ALL co-op players mining the same ore vein with their own ore + 15% Co-op XP bonus', async () => {
    const world = new GameWorld(new MemoryCharacterStore(), makeSeededRng(99));
    const copperNode = (OVERWORLD_BLUEPRINTS.ironpeak.map.resourceNodes ?? []).find(
      (n) => n.kind === 'ore_vein' && n.tierId === 'copper_vein'
    )!;
    const toIronpeak = OVERWORLD_BLUEPRINTS.valenhold.map.portals.find((p) => p.id === 'portal_to_ironpeak')!;

    const msgs1: ServerMessage[] = [];
    const msgs2: ServerMessage[] = [];
    const p1 = await world.addPlayer('MinerOne', 'knight', (m) => msgs1.push(m));
    const p2 = await world.addPlayer('MinerTwo', 'knight', (m) => msgs2.push(m));

    for (const p of [p1, p2]) {
      p.zoneId = 'valenhold';
      p.x = toIronpeak.x;
      p.y = toIronpeak.y;
      world.handleMessage(p.id, { type: 'use_portal', portalId: 'portal_to_ironpeak' }, 1000);
      p.x = copperNode.x;
      p.y = copperNode.y + 1;
      p.skills.mining.level = 12;
      p.inventory = [];
      p.toolBelt = { pickaxe: createItemInstance('iron_pickaxe', { id: `pick_${p.id}` }) };
      p.resourcePouches = {};
    }

    // Both players start mining the exact same Copper Vein side-by-side!
    let t = 5000;
    world.handleMessage(p1.id, { type: 'interact_node', nodeId: copperNode.id }, t);
    world.handleMessage(p2.id, { type: 'interact_node', nodeId: copperNode.id }, t + 50);

    // Advance simulation until the vein completes
    for (let step = 0; step < 80; step++) {
      t += 250;
      world.tick(t);
      if (getConsumableQuantity(p1, 'copper_ore') > 0 && getConsumableQuantity(p2, 'copper_ore') > 0) {
        break;
      }
    }

    // BOTH players got their own Copper Ore stored directly in their Ore Sack + Co-op +15% XP toast!
    expect(getConsumableQuantity(p1, 'copper_ore')).toBeGreaterThanOrEqual(1);
    expect(getConsumableQuantity(p2, 'copper_ore')).toBeGreaterThanOrEqual(1);
    expect(getResourcePouchUsed(p1.resourcePouches, 'ore')).toBeGreaterThanOrEqual(1);
    expect(getResourcePouchUsed(p2.resourcePouches, 'ore')).toBeGreaterThanOrEqual(1);
    expect(msgs1.some((m) => m.type === 'toast' && m.text.includes('Co-op +15% XP'))).toBe(true);
    expect(msgs2.some((m) => m.type === 'toast' && m.text.includes('Co-op +15% XP'))).toBe(true);
  });
});
