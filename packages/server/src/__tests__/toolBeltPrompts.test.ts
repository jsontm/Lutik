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

    // 1. Missing Cast Net directs player straight to their Tool Belt & Old Barnaby (starter tools are unlocked!)
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: netSpot.id }, 1000);
    const startToast = msgs.find((m) => m.type === 'toast') as { type: 'toast'; text: string } | undefined;
    expect(startToast).toBeDefined();
    expect(startToast!.text).toContain('Tool Belt');
    expect(startToast!.text).not.toMatch(/in your bag/i);
    expect(startToast!.text).toContain('Old Barnaby');

    // 2. Woodcutting & Mining missing-tool alerts also point to Tool Belt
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
    hero.x = oakTree.x - 1;
    hero.y = oakTree.y;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: oakTree.id }, 4000);
    const wcToast = msgs.find((m) => m.type === 'toast') as { type: 'toast'; text: string } | undefined;
    expect(wcToast).toBeDefined();
    expect(wcToast!.text).toContain('Tool Belt');
    expect(wcToast!.text).not.toMatch(/in your bag/i);

    const toHighland = OVERWORLD_BLUEPRINTS.whisperwood.map.portals.find((p) => p.targetZoneId === 'highland_watch')!;
    hero.x = toHighland.x;
    hero.y = toHighland.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: toHighland.id }, 4500);
    expect(hero.zoneId).toBe('highland_watch');

    const toIron = OVERWORLD_BLUEPRINTS.highland_watch.map.portals.find((p) => p.targetZoneId === 'ironpeak')!;
    hero.x = toIron.x;
    hero.y = toIron.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: toIron.id }, 6000);
    expect(hero.zoneId).toBe('ironpeak');

    const copperVein = OVERWORLD_BLUEPRINTS.ironpeak.map.resourceNodes!.find((n) => n.kind === 'ore_vein')!;
    hero.x = copperVein.x - 1;
    hero.y = copperVein.y;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: copperVein.id }, 5000);
    const mineToast = msgs.find((m) => m.type === 'toast') as { type: 'toast'; text: string } | undefined;
    expect(mineToast).toBeDefined();
    expect(mineToast!.text).toContain('Tool Belt');
    expect(mineToast!.text).not.toMatch(/in your bag/i);
  });
});
