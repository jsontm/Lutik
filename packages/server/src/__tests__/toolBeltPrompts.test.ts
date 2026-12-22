import { describe, expect, it } from 'vitest';
import {
  GameWorld,
  MemoryCharacterStore,
  OVERWORLD_BLUEPRINTS,
  type ServerMessage
} from '@lutik/shared';

describe('Tool Belt Missing-Tool Prompts', () => {
  it('directs players to their Tool Belt when missing a fishing net, woodcutting axe, or pickaxe and recognizes in-progress unlock quests', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('Pooh', 'knight', (m) => msgs.push(m), {
      startOnTutorial: true,
      skipTutorial: true
    });
    hero.inventory = [];
    hero.toolBelt = {};

    // Travel to Mirrorlake Shores via portal
    hero.x = 1;
    hero.y = 15;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_to_mirrorlake' }, 900);
    expect(hero.zoneId).toBe('mirrorlake');

    const netSpot = OVERWORLD_BLUEPRINTS.mirrorlake.map.resourceNodes!.find((n) => n.tierId === 'net_fish')!;
    hero.x = netSpot.x;
    hero.y = netSpot.y - 1;

    // 1. Before starting Line & Lure: tells player to add Cast Net to Tool Belt & start Line & Lure
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: netSpot.id }, 1000);
    const startToast = msgs.find((m) => m.type === 'toast') as { type: 'toast'; text: string } | undefined;
    expect(startToast).toBeDefined();
    expect(startToast!.text).toContain('Tool Belt');
    expect(startToast!.text).not.toMatch(/in your bag/i);
    expect(startToast!.text).toContain('start "Line & Lure"');

    // 2. While Line & Lure is already in progress: says Finish "Line & Lure" instead of start!
    hero.quests = hero.quests ?? {};
    hero.quests['quest_line_and_lure'] = {
      status: 'in_progress',
      stage: 0,
      counters: {},
      startedAt: 500
    };
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: netSpot.id }, 2000);
    const inProgToast = msgs.find((m) => m.type === 'toast') as { type: 'toast'; text: string } | undefined;
    expect(inProgToast).toBeDefined();
    expect(inProgToast!.text).toContain('Tool Belt');
    expect(inProgToast!.text).toContain('Finish "Line & Lure"');

    // 3. After fishing_poles unlock: says on your Tool Belt + buy from Old Barnaby
    hero.quests['quest_line_and_lure'] = {
      status: 'completed',
      stage: 2,
      counters: {},
      startedAt: 500,
      completedAt: 1500
    };
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: netSpot.id }, 3000);
    const unlockedToast = msgs.find((m) => m.type === 'toast') as { type: 'toast'; text: string } | undefined;
    expect(unlockedToast).toBeDefined();
    expect(unlockedToast!.text).toContain('on your Tool Belt');
    expect(unlockedToast!.text).not.toMatch(/in your bag/i);

    // 4. Woodcutting & Mining missing-tool alerts also point to Tool Belt
    const backPortal = OVERWORLD_BLUEPRINTS.mirrorlake.map.portals.find((p) => p.targetZoneId === 'valenhold')!;
    hero.x = backPortal.x;
    hero.y = backPortal.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: backPortal.id }, 3500);
    expect(hero.zoneId).toBe('valenhold');

    const toWood = OVERWORLD_BLUEPRINTS.valenhold.map.portals.find((p) => p.targetZoneId === 'whisperwood')!;
    hero.x = toWood.x;
    hero.y = toWood.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: toWood.id }, 3600);
    expect(hero.zoneId).toBe('whisperwood');

    const oakTree = OVERWORLD_BLUEPRINTS.whisperwood.map.resourceNodes!.find((n) => n.kind === 'tree')!;
    hero.x = oakTree.x;
    hero.y = oakTree.y + 1;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: oakTree.id }, 4000);
    const wcToast = msgs.find((m) => m.type === 'toast') as { type: 'toast'; text: string } | undefined;
    expect(wcToast).toBeDefined();
    expect(wcToast!.text).toContain('Tool Belt');
    expect(wcToast!.text).not.toMatch(/in your bag/i);

    const woodBack = OVERWORLD_BLUEPRINTS.whisperwood.map.portals.find((p) => p.targetZoneId === 'valenhold')!;
    hero.x = woodBack.x;
    hero.y = woodBack.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: woodBack.id }, 4500);
    const toIron = OVERWORLD_BLUEPRINTS.valenhold.map.portals.find((p) => p.targetZoneId === 'ironpeak')!;
    hero.x = toIron.x;
    hero.y = toIron.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: toIron.id }, 4600);
    expect(hero.zoneId).toBe('ironpeak');

    const copperVein = OVERWORLD_BLUEPRINTS.ironpeak.map.resourceNodes!.find((n) => n.kind === 'ore_vein')!;
    hero.x = copperVein.x;
    hero.y = copperVein.y + 1;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: copperVein.id }, 5000);
    const mineToast = msgs.find((m) => m.type === 'toast') as { type: 'toast'; text: string } | undefined;
    expect(mineToast).toBeDefined();
    expect(mineToast!.text).toContain('Tool Belt');
    expect(mineToast!.text).not.toMatch(/in your bag/i);
  });
});
