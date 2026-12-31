import { describe, expect, it } from 'vitest';
import {
  BASIC_ATTACKS,
  checkSpellWeaponRequirement,
  computePlayerStats,
  createItemInstance,
  createNewPlayer,
  GameWorld,
  getEffectiveBasicAttack,
  getEffectiveMainSpell,
  getEquippedWeaponArchetype,
  getSpellWeaponRequirement,
  getZoneBlueprintById,
  ITEM_TEMPLATES,
  MemoryCharacterStore,
  SPELLS,
  type ServerMessage
} from '@lutik/shared';

let seqId = 0;
function makeItem(templateId: string) {
  return createItemInstance(templateId, { id: `wpn_test_${++seqId}`, rarity: 'common', rng: () => 0.5 });
}

async function createWiredPlayer(
  world: GameWorld,
  name: string,
  classId: 'knight' | 'wizard' | 'ranger'
) {
  const inbox: ServerMessage[] = [];
  const player = await world.addPlayer(name, classId, (msg) => inbox.push(msg));
  return { player, inbox };
}

describe('Weapon Archetypes, Ability Weapon Gating & Unarmed Punch', () => {
  it('classifies every weapon and skilling tool template cleanly into its WeaponArchetype', () => {
    const p = createNewPlayer('WeaponCheck', 'knight');

    // Empty weapon slot -> unarmed
    p.equipment.weapon = undefined;
    expect(getEquippedWeaponArchetype(p)).toBe('unarmed');

    // Every item in ITEM_TEMPLATES occupying the weapon slot classifies cleanly
    const weaponItems = Object.values(ITEM_TEMPLATES).filter((tpl) => tpl.slot === 'weapon');
    expect(weaponItems.length).toBeGreaterThan(40);
    for (const tpl of weaponItems) {
      p.equipment.weapon = makeItem(tpl.id);
      const arch = getEquippedWeaponArchetype(p);
      if (tpl.kind === 'tool' || tpl.toolKind) {
        expect(arch).toBe('skilling_tool');
      } else if (tpl.id === 'dawnbreaker_hammer') {
        expect(arch).toBe('melee_hammer');
      } else if (tpl.id === 'bloodreaver_greataxe') {
        expect(arch).toBe('melee_axe');
      } else if (tpl.id.includes('stick') || tpl.id.includes('branch')) {
        expect(arch).toBe('melee_stick');
      } else if (tpl.classRestriction === 'knight') {
        expect(arch).toBe('melee_blade');
      } else if (tpl.id.includes('slingshot')) {
        expect(arch).toBe('slingshot');
      } else if (tpl.classRestriction === 'ranger') {
        expect(arch).toBe('bow');
      } else if (tpl.id.includes('wand')) {
        expect(arch).toBe('wand');
      } else if (tpl.classRestriction === 'wizard') {
        expect(arch).toBe('staff');
      }
    }
  });

  it('blocks Knight weapon abilities when bare-handed or holding a skilling tool, while allowing non-weapon skills and shield block with shield', async () => {
    const world = new GameWorld(new MemoryCharacterStore(), () => 0.5);
    const { player, inbox } = await createWiredPlayer(world, 'BareKnight', 'knight');
    player.level = 35;
    player.jobTier = 2;
    player.subClass = 'berserker';
    player.mp = 200;
    player.maxMp = 200;
    player.actionBars = [
      ['knight_radiant_cleave', 'knight_shield_block', 'knight_war_cry'],
      ['berserker_whirlwind', 'berserker_crimson_rend', 'beginner_wild_swing']
    ];
    player.equippedSpells = ['knight_radiant_cleave', 'knight_shield_block', 'knight_war_cry'];
    player.movementSlots = ['beginner_nimble_step', ''];

    // Remove weapon AND offhand shield -> completely unarmed
    player.equipment.weapon = undefined;
    player.equipment.offhand = undefined;
    inbox.length = 0;

    // Weapon-bound melee abilities MUST fail with clear toast and spend 0 MP
    for (const sid of [
      'knight_radiant_cleave',
      'berserker_whirlwind',
      'berserker_crimson_rend',
      'beginner_wild_swing',
      'knight_shield_block'
    ]) {
      const mpBefore = player.mp;
      world.handleMessage(player.id, { type: 'cast_spell', spellId: sid, aimX: 1, aimY: 0 }, 5000);
      expect(player.mp).toBe(mpBefore);
      expect(player.spellCooldowns[sid]).toBeUndefined();
      const lastToast = [...inbox].reverse().find((m) => m.type === 'toast');
      expect(lastToast && lastToast.type === 'toast' ? lastToast.text : '').toMatch(/requires/i);
    }

    // Holding a skilling tool (mithril_pickaxe) ALSO blocks melee combat abilities
    player.equipment.weapon = makeItem('mithril_pickaxe');
    inbox.length = 0;
    world.handleMessage(player.id, { type: 'cast_spell', spellId: 'knight_radiant_cleave', aimX: 1, aimY: 0 }, 5100);
    expect(player.spellCooldowns.knight_radiant_cleave).toBeUndefined();
    const toolToast = [...inbox].reverse().find((m) => m.type === 'toast');
    expect(toolToast && toolToast.type === 'toast' ? toolToast.text : '').toMatch(/skilling tool/i);

    // Non-weapon vocal/body abilities STILL work bare-handed!
    player.equipment.weapon = undefined;
    world.handleMessage(player.id, { type: 'cast_spell', spellId: 'knight_war_cry', aimX: 1, aimY: 0 }, 5200);
    expect(player.spellCooldowns.knight_war_cry).toBeGreaterThan(0);

    // Wearing a shield offhand unlocks knight_shield_block even while weapon slot is empty!
    player.equipment.offhand = makeItem('aegis_kite');
    world.handleMessage(player.id, { type: 'cast_spell', spellId: 'knight_shield_block', aimX: 1, aimY: 0 }, 5300);
    expect(player.spellCooldowns.knight_shield_block).toBeGreaterThan(0);

    // Equipping a Greataxe unlocks Berserker & Knight melee abilities!
    player.equipment.weapon = makeItem('bloodreaver_greataxe');
    player.equipment.offhand = undefined;
    world.handleMessage(player.id, { type: 'cast_spell', spellId: 'berserker_whirlwind', aimX: 1, aimY: 0 }, 5400);
    expect(player.spellCooldowns.berserker_whirlwind).toBeGreaterThan(0);
  });

  it('enforces ranged weapon rules for Bowman and magic weapon rules for Wizard', async () => {
    const world = new GameWorld(new MemoryCharacterStore(), () => 0.5);
    const { player: archer } = await createWiredPlayer(world, 'BareBow', 'ranger');
    archer.level = 16;
    archer.jobTier = 1;
    archer.mp = 150;
    archer.maxMp = 150;
    archer.actionBars = [['ranger_volley', 'ranger_piercing_shot', 'ranger_dodge_roll']];
    archer.equippedSpells = ['ranger_volley', 'ranger_piercing_shot', 'ranger_dodge_roll'];

    // Bare-handed Bowman cannot fire arrows, but CAN dodge roll!
    archer.equipment.weapon = undefined;
    world.handleMessage(archer.id, { type: 'cast_spell', spellId: 'ranger_volley', aimX: 1, aimY: 0 }, 6000);
    expect(archer.spellCooldowns.ranger_volley).toBeUndefined();
    world.handleMessage(archer.id, { type: 'cast_spell', spellId: 'ranger_dodge_roll', aimX: 1, aimY: 0 }, 6100);
    expect(archer.spellCooldowns.ranger_dodge_roll).toBeGreaterThan(0);

    // Equipping ashwood_bow + bronze arrows unlocks Volley
    archer.equipment.weapon = makeItem('ashwood_bow');
    archer.equipment.ammo = createItemInstance('bronze_arrow', { id: 'test_arrows', quantity: 50 });
    world.handleMessage(archer.id, { type: 'cast_spell', spellId: 'ranger_volley', aimX: 1, aimY: 0 }, 6200);
    expect(archer.spellCooldowns.ranger_volley).toBeGreaterThan(0);

    const { player: mage } = await createWiredPlayer(world, 'BareMage', 'wizard');
    mage.level = 16;
    mage.jobTier = 1;
    mage.mp = 150;
    mage.maxMp = 150;
    mage.actionBars = [['wizard_arcane_bolt', 'wizard_frost_nova', 'wizard_blink']];
    mage.equippedSpells = ['wizard_arcane_bolt', 'wizard_frost_nova', 'wizard_blink'];
    mage.inventory.push(createItemInstance('spark_rune', { id: 'test_spark_runes', quantity: 50 }));

    // Bare-handed Wizard cannot fire arcane bolt, but CAN Blink!
    mage.equipment.weapon = undefined;
    world.handleMessage(mage.id, { type: 'cast_spell', spellId: 'wizard_arcane_bolt', aimX: 1, aimY: 0 }, 6300);
    expect(mage.spellCooldowns.wizard_arcane_bolt).toBeUndefined();
    world.handleMessage(mage.id, { type: 'cast_spell', spellId: 'wizard_blink', aimX: 1, aimY: 0 }, 6400);
    expect(mage.spellCooldowns.wizard_blink).toBeGreaterThan(0);

    // Equipping apprentice_staff unlocks Arcane Bolt
    mage.equipment.weapon = makeItem('apprentice_staff');
    world.handleMessage(mage.id, { type: 'cast_spell', spellId: 'wizard_arcane_bolt', aimX: 1, aimY: 0 }, 6500);
    expect(mage.spellCooldowns.wizard_arcane_bolt).toBeGreaterThan(0);
  });

  it('switches unarmed heroes of ANY class to the 3-hit bare-knuckle Punch combo (jab -> cross -> uppercut) and never fires phantom projectiles or weapon spells', async () => {
    const world = new GameWorld(new MemoryCharacterStore(), () => 0.5);
    const { player: archer } = await createWiredPlayer(world, 'FistArcher', 'ranger');
    archer.level = 15;
    archer.jobTier = 1;
    archer.basicAttackId = 'ranger_piercing_shot'; // Weapon-requiring main spell slotted!
    archer.equipment.weapon = undefined;

    // Weapon-locked main spell falls back cleanly to null -> Punch!
    expect(getEffectiveMainSpell(archer)).toBeNull();
    expect(getEffectiveBasicAttack(archer).id).toBe('basic_unarmed_punch');

    const stats = computePlayerStats(archer);
    expect(stats.isUnarmed).toBe(true);
    expect(stats.weaponArchetype).toBe('unarmed');
    expect(stats.attackRange).toBe(1.45);

    // Execute 3 bare-knuckle attacks via manual aim -> must cycle punch_jab -> punch_cross -> punch_uppercut
    const seenKinds: string[] = [];
    const seenProjectiles: number[] = [];
    const zone = (world as unknown as { zones: Map<string, { projectiles: Map<string, unknown> }> }).zones.get(
      archer.zoneId
    )!;
    const nowStart = Date.now() + 2000;
    world.handleMessage(archer.id, { type: 'attack_aim', aimX: 1, aimY: 0, active: true }, nowStart - 100);
    for (let step = 0; step < 3; step++) {
      world.tick(nowStart + step * 1100);
      if (archer.combatAction?.kind) {
        seenKinds.push(archer.combatAction.kind);
      }
      seenProjectiles.push(zone.projectiles.size);
    }

    expect(seenKinds).toEqual(['punch_jab', 'punch_cross', 'punch_uppercut']);
    // Bare-handed Bowman must NEVER fire phantom arrows!
    expect(seenProjectiles.every((count) => count === 0)).toBe(true);
  });

  it('covers every spell in SPELLS with deterministic weapon check metadata and Punch basic attack definition', () => {
    expect(BASIC_ATTACKS.basic_unarmed_punch.mode).toBe('melee');
    expect(BASIC_ATTACKS.basic_unarmed_punch.range).toBe(1.45);

    const unarmedHero = createNewPlayer('AuditHero', 'knight');
    unarmedHero.equipment.weapon = undefined;
    unarmedHero.equipment.offhand = undefined;

    for (const sp of Object.values(SPELLS)) {
      const req = getSpellWeaponRequirement(sp);
      const res = checkSpellWeaponRequirement(unarmedHero, sp);
      expect(res.shortBadge.length).toBeGreaterThan(2);
      if (req === 'none') {
        expect(res.ok).toBe(true);
      } else {
        expect(res.ok).toBe(false);
        expect(res.missingHint).toBeTruthy();
      }
    }
  });

  it('auto-uses Fishing, Woodcutting, and Mining tools directly from Bag with a draw beat while keeping Swords equipped and combat abilities unlocked', async () => {
    const world = new GameWorld(new MemoryCharacterStore(), () => 0.5);
    const { player, inbox } = await createWiredPlayer(world, 'BagSkiller', 'knight');
    player.level = 15;
    player.jobTier = 1;
    player.discoveredZones = ['valenhold', 'mirrorlake', 'whisperwood', 'ironpeak'];
    player.skills.fishing.level = 15;
    player.skills.woodcutting.level = 15;
    player.skills.mining.level = 30;
    player.equipment.weapon = makeItem('iron_runeblade');
    const swordId = player.equipment.weapon.id;
    player.inventory.push(
      makeItem('riverwood_rod'),
      makeItem('small_cast_net'),
      makeItem('iron_hatchet'),
      makeItem('mithril_pickaxe')
    );

    // 1. Fishing from Bag at Valenhold Castle Park Pond -> draws riverwood_rod from bag while iron_runeblade stays equipped!
    const vhPond = (getZoneBlueprintById('valenhold')!.map.resourceNodes ?? []).find((n) => n.id === 'fish_valenhold_pond')!;
    player.x = vhPond.x;
    player.y = vhPond.y - 1;
    inbox.length = 0;
    world.handleMessage(player.id, { type: 'interact_node', nodeId: 'fish_valenhold_pond' }, 1000);
    const fishStart = inbox.find((m): m is Extract<ServerMessage, { type: 'fishing_start' }> => m.type === 'fishing_start');
    expect(fishStart?.session.toolTemplateId).toBe('riverwood_rod');
    expect(fishStart?.session.fromBag).toBe(true);
    expect(player.equipment.weapon?.id).toBe(swordId);
    expect(player.skillToolTemplateId).toBe('riverwood_rod');
    expect(player.skillToolDrawUntil).toBeGreaterThan(1000);

    // Sword abilities stay 100% unlocked the whole time — no forced tool equip!
    expect(checkSpellWeaponRequirement(player, SPELLS.knight_radiant_cleave).ok).toBe(true);

    // 2. Mining from Bag in Ironpeak Quarry -> draws mithril_pickaxe from bag with 560ms draw beat while keeping sword!
    world.handleMessage(player.id, { type: 'fast_travel', targetZoneId: 'ironpeak' }, 2000);
    const ipMap = getZoneBlueprintById('ironpeak')!.map;
    const copperNode = (ipMap.resourceNodes ?? []).find((n) => n.kind === 'ore_vein')!;
    player.x = copperNode.x - 1;
    player.y = copperNode.y;
    inbox.length = 0;
    world.handleMessage(player.id, { type: 'interact_node', nodeId: copperNode.id }, 3000);
    const mineMsg = inbox.find((m): m is Extract<ServerMessage, { type: 'woodcut_state' }> => m.type === 'woodcut_state');
    expect(mineMsg?.session?.mode).toBe('mining');
    expect(mineMsg?.session?.toolTemplateId).toBe('mithril_pickaxe');
    expect(mineMsg?.session?.fromBag).toBe(true);
    expect(mineMsg?.session?.toolDrawMs).toBe(560);
    expect(player.equipment.weapon?.id).toBe(swordId);
    expect(player.skillToolTemplateId).toBe('mithril_pickaxe');
    expect(checkSpellWeaponRequirement(player, SPELLS.knight_radiant_cleave).ok).toBe(true);

    // Walking away cancels skilling and clears skillToolTemplateId cleanly
    world.handleMessage(player.id, { type: 'move_to', x: player.x - 1, y: player.y }, 3200);
    expect(player.skillToolTemplateId).toBeNull();
    expect(player.skillToolDrawUntil).toBeUndefined();
    expect(player.equipment.weapon?.id).toBe(swordId);
  });
});
