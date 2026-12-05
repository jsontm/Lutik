import { describe, expect, it } from 'vitest';
import {
  computePlayerStats,
  createItemInstance,
  GameWorld,
  getEffectiveItemStats,
  MemoryCharacterStore,
  rollRarity,
  type ServerMessage
} from '@lutik/shared';

function createDeterministicRng(values: number[]) {
  let idx = 0;
  return () => {
    const v = values[idx % values.length];
    idx++;
    return v;
  };
}

describe('Lutik MMORPG Core Systems', () => {
  it('rolls rarity tiers across Common to Mythic and scales stats with upgrades', () => {
    const common = rollRarity(() => 0.05);
    const mythic = rollRarity(() => 0.999);
    expect(common).toBe('common');
    expect(mythic).toBe('mythic');

    const baseBlade = createItemInstance('iron_runeblade', { id: 'b1', rarity: 'rare', rng: () => 0.2 });
    const stats0 = getEffectiveItemStats(baseBlade);
    baseBlade.upgradeLevel = 5;
    const stats5 = getEffectiveItemStats(baseBlade);

    expect((stats5.attack ?? 0)).toBeGreaterThan(stats0.attack ?? 0);
    expect(Object.keys(baseBlade.bonusStats).length).toBeGreaterThan(0);
  });

  it('supports Knight, Wizard, and Ranger combat, skill training, and spell casting', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const messages: ServerMessage[] = [];

    const wizard = await world.addPlayer('Merlin', 'wizard', (m) => messages.push(m));
    expect(wizard.classId).toBe('wizard');
    expect(wizard.zoneId).toBe('valenhold');

    // Find training dummy in Valenhold and target it
    const welcome = messages.find((m) => m.type === 'state');
    expect(welcome && welcome.type === 'state').toBe(true);
    const dummy = welcome && welcome.type === 'state' ? welcome.snapshot.monsters[0] : null;
    expect(dummy).toBeTruthy();

    // Move close to dummy and cast Arcane Bolt
    wizard.x = dummy!.x + 2;
    wizard.y = dummy!.y;
    world.handleMessage(wizard.id, { type: 'target', monsterId: dummy!.id }, 1000);
    world.handleMessage(wizard.id, { type: 'cast_spell', spellId: 'wizard_arcane_bolt' }, 1000);

    expect(wizard.mp).toBeLessThan(wizard.maxMp);
    expect(wizard.skills.magic.xp).toBeGreaterThan(0);

    // Tick auto-attack so wizard deals basic damage & gains more magic skill XP
    const xpBefore = wizard.skills.magic.xp;
    world.tick(3000);
    expect(wizard.skills.magic.xp).toBeGreaterThan(xpBefore);
  });

  it('upgrades gear with Starlight Stones and respects Warding Charm protection on +5 failure', async () => {
    const store = new MemoryCharacterStore();
    // Force success first, then force fail (0.99 > successRate)
    const world = new GameWorld(store, createDeterministicRng([0.1, 0.99]));
    const messages: ServerMessage[] = [];

    const knight = await world.addPlayer('Arthur', 'knight', (m) => messages.push(m));
    const weapon = knight.equipment.weapon!;
    const statsBefore = computePlayerStats(knight);

    // Upgrade +0 -> +1 (100% success)
    world.handleMessage(knight.id, { type: 'upgrade_item', itemId: weapon.id, useSafeCharm: false }, 1000);
    expect(weapon.upgradeLevel).toBe(1);
    const statsAfter = computePlayerStats(knight);
    expect(statsAfter.attackPower).toBeGreaterThan(statsBefore.attackPower);

    // Put weapon at +4 (upgrading to +5 has downgradeOnFail = true) and verify Warding Charm protects it on fail
    weapon.upgradeLevel = 4;
    knight.gold = 2000;
    const stones = knight.inventory.find((i) => i.templateId === 'starlight_stone')!;
    stones.quantity = 10;

    world.handleMessage(knight.id, { type: 'upgrade_item', itemId: weapon.id, useSafeCharm: true }, 2000);
    const lastUpgrade = [...messages].reverse().find((m) => m.type === 'upgrade_result');
    expect(lastUpgrade?.type).toBe('upgrade_result');
    if (lastUpgrade?.type === 'upgrade_result') {
      expect(lastUpgrade.result.success).toBe(false);
      expect(lastUpgrade.result.protected).toBe(true);
      expect(lastUpgrade.result.downgraded).toBe(false);
    }
    expect(weapon.upgradeLevel).toBe(4);
  });

  it('completes a full 3-stage MapleStory-style Party Quest instance with a 2-player party', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.15);
    const p1Msgs: ServerMessage[] = [];
    const p2Msgs: ServerMessage[] = [];

    const ranger = await world.addPlayer('Robin', 'ranger', (m) => p1Msgs.push(m));
    const knight = await world.addPlayer('Galahad', 'knight', (m) => p2Msgs.push(m));

    // Boost gear power so the test clears stages cleanly
    ranger.level = 12;
    ranger.skills.distance.level = 25;
    knight.level = 12;
    knight.skills.melee.level = 25;

    // Create party & join
    world.handleMessage(ranger.id, { type: 'party_create', name: 'Crypt Raiders' }, 1000);
    expect(ranger.partyId).toBeTruthy();
    world.handleMessage(knight.id, { type: 'party_join', partyId: ranger.partyId! }, 1050);
    expect(knight.partyId).toBe(ranger.partyId);

    // Enter Moonlit Crypt PQ as leader — both party members teleport into the SAME isolated instance!
    world.handleMessage(ranger.id, { type: 'pq_enter', pqId: 'moonlit_crypt' }, 1100);
    expect(ranger.zoneId).toMatch(/^pq_moonlit_crypt_/);
    expect(knight.zoneId).toBe(ranger.zoneId);

    const getLatestSnap = () => {
      const st = [...p1Msgs].reverse().find((m) => m.type === 'state');
      return st?.type === 'state' ? st.snapshot : null;
    };

    let now = 2000;
    world.tick(now);
    let snap = getLatestSnap()!;
    expect(snap.pq?.stageIndex).toBe(0);

    // Stage 1: Defeat all 5 guardians
    for (const mon of snap.monsters) {
      ranger.x = mon.x;
      ranger.y = mon.y + 1;
      world.handleMessage(ranger.id, { type: 'target', monsterId: mon.id }, now);
      for (let step = 0; step < 8; step++) {
        now += 1100;
        world.tick(now);
      }
    }

    snap = getLatestSnap()!;
    expect(snap.pq?.stageIndex).toBe(1);

    // Stage 2: Attune all 3 Mystic Obelisks
    for (const ob of snap.obelisks) {
      knight.x = ob.x;
      knight.y = ob.y + 1;
      now += 200;
      world.handleMessage(knight.id, { type: 'interact_obelisk', obeliskId: ob.id }, now);
    }
    now += 200;
    world.tick(now);

    snap = getLatestSnap()!;
    expect(snap.pq?.stageIndex).toBe(2);
    const boss = snap.monsters.find((m) => m.isBoss);
    expect(boss).toBeTruthy();

    // Stage 3: Defeat Crypt Warden Boss
    const bagBefore = ranger.inventory.length;
    ranger.x = boss!.x;
    ranger.y = boss!.y + 2;
    world.handleMessage(ranger.id, { type: 'target', monsterId: boss!.id }, now);
    for (let step = 0; step < 30; step++) {
      now += 900;
      world.tick(now);
      if (getLatestSnap()?.pq?.completed) break;
    }

    snap = getLatestSnap()!;
    expect(snap.pq?.completed).toBe(true);
    // Guaranteed relic added to inventory!
    expect(ranger.inventory.length).toBeGreaterThan(bagBefore);
  });

  it('supports 8-directional analog stick move_vec, wall sliding, and kiting without auto-chase fighting the stick', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const knight = await world.addPlayer('Brawler', 'knight', (m) => msgs.push(m));

    const startX = knight.x;
    const startY = knight.y;

    // Diagonal step SE (+1, +1)
    world.handleMessage(knight.id, { type: 'move_vec', dx: 1, dy: 1 }, 1000);
    expect(knight.x).toBe(startX + 1);
    expect(knight.y).toBe(startY + 1);

    // Wall-slide test: place knight right below top tree wall (y=1, x=5) and steer NE (+1, -1)
    knight.x = 5;
    knight.y = 1;
    world.handleMessage(knight.id, { type: 'move_vec', dx: 1, dy: -1 }, 1300);
    // North (y=0) is blocked by trees, so should smoothly slide East to (6, 1)
    expect(knight.x).toBe(6);
    expect(knight.y).toBe(1);

    // Kiting test: target training dummy, then pull away with analog stick — tick should NOT snap knight back!
    const stateMsg = msgs.find((m) => m.type === 'state');
    const dummy = stateMsg && stateMsg.type === 'state' ? stateMsg.snapshot.monsters[0] : null;
    expect(dummy).toBeTruthy();

    knight.x = dummy!.x + 1;
    knight.y = dummy!.y;
    world.handleMessage(knight.id, { type: 'target', monsterId: dummy!.id }, 2000);
    // Walk away east using analog stick
    world.handleMessage(knight.id, { type: 'move_vec', dx: 1, dy: 0 }, 2200);
    const kitedX = knight.x;
    expect(kitedX).toBe(dummy!.x + 2);
    // Tick within manual-steering grace window -> should NOT auto-chase back west!
    world.tick(2450);
    expect(knight.x).toBe(kitedX);
  });

  it('glides smoothly with continuous 360-degree move_stick, slides along walls, and enters portals cleanly', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const ranger = await world.addPlayer('Glide', 'ranger', (m) => msgs.push(m));

    // Start at open cobblestone square (11, 10) and push diagonally at ~30 deg SE
    const startX = ranger.x;
    const startY = ranger.y;
    world.tick(1000);
    world.handleMessage(ranger.id, { type: 'move_stick', vx: 0.866, vy: 0.5 }, 1000);
    world.tick(1050); // 50ms tick
    world.tick(1100); // 100ms elapsed total (~0.56 tiles traveled continuously)

    expect(ranger.x).toBeGreaterThan(startX + 0.3);
    expect(ranger.y).toBeGreaterThan(startY + 0.15);
    // Verify continuous sub-tile precision (not snapped to integer!)
    expect(Number.isInteger(ranger.x)).toBe(false);

    // Stop stick -> halts immediately
    world.handleMessage(ranger.id, { type: 'move_stick', vx: 0, vy: 0 }, 1100);
    const stoppedX = ranger.x;
    world.tick(1150);
    expect(ranger.x).toBeCloseTo(stoppedX, 5);

    // Smooth wall-sliding against north tree border (y=1.0 -> try pushing NE)
    ranger.x = 5;
    ranger.y = 1.05;
    world.handleMessage(ranger.id, { type: 'move_stick', vx: 0.7, vy: -0.7 }, 1200);
    world.tick(1350);
    expect(ranger.x).toBeGreaterThan(5.3);
    expect(ranger.y).toBeGreaterThanOrEqual(0.75); // Never clips into solid y=0 tree row

    // Walking smoothly into East portal (22, 8) transitions to Whispering Meadows!
    ranger.x = 21.1;
    ranger.y = 8;
    world.handleMessage(ranger.id, { type: 'move_stick', vx: 1, vy: 0 }, 2000);
    world.tick(2150);
    expect(ranger.zoneId).toBe('meadows');
  });
});
