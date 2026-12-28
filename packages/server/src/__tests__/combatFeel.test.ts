import { describe, expect, it } from 'vitest';
import {
  computePlayerStats,
  DEFAULT_WEIGHTY_COMBAT_FEEL,
  GameWorld,
  getPlayerMoveSpeedMultiplier,
  MemoryCharacterStore,
  PLAYER_SPEED_TILES_PER_SEC,
  type ServerMessage
} from '@lutik/shared';

function getLatestEffects(msgs: ServerMessage[]) {
  return msgs
    .filter((m): m is Extract<ServerMessage, { type: 'effects' }> => m.type === 'effects')
    .flatMap((m) => m.events);
}

function getLatestSnapshot(msgs: ServerMessage[]) {
  const st = [...msgs].reverse().find((m): m is Extract<ServerMessage, { type: 'state' }> => m.type === 'state');
  return st?.snapshot ?? null;
}

describe('Combat Feel Slice 1 (Weighty Movement, 3-Hit Combos, Ability Choreography & Dodge-Cancel)', () => {
  it('cycles Knight 3-hit combos (swipe_l -> swipe_r -> poke) and locks movement on Full Stop (0%) vs Classic free glide', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const knight = await world.addPlayer('SirWeighty', 'knight', (m) => msgs.push(m));

    // Enable New Combat Feel with Full Stop (0%, no step-in) to verify exact boot-planting
    world.handleMessage(
      knight.id,
      {
        type: 'set_combat_feel',
        tuning: { ...DEFAULT_WEIGHTY_COMBAT_FEEL, knightMoveMult: 0, knightStepIn: false }
      },
      1000
    );
    expect(knight.combatFeel?.mode).toBe('weighty');

    knight.x = 12;
    knight.y = 12;
    world.tick(1050);

    // Swing 1 (Forehand Swipe) while holding South movement stick -> should stay planted!
    world.handleMessage(knight.id, { type: 'attack_aim', aimX: 1, aimY: 0, active: true }, 1100);
    world.handleMessage(knight.id, { type: 'move_stick', vx: 0, vy: 1 }, 1100);
    world.tick(1150);

    expect(knight.combatAction?.kind).toBe('swipe_l');
    expect(knight.combatAction?.comboStep).toBe(1);
    expect(getPlayerMoveSpeedMultiplier(knight, 1200)).toBe(0);

    const plantedY = knight.y;
    world.tick(1250);
    expect(knight.y).toBeCloseTo(plantedY, 4);

    // Verify multiplayer snapshot carries combatAction + combatFeelMode
    const snap = getLatestSnapshot(msgs);
    const pubKnight = snap?.players.find((p) => p.id === knight.id);
    expect(pubKnight?.combatFeelMode).toBe('weighty');
    expect(pubKnight?.combatAction?.kind).toBe('swipe_l');

    // Swing 2 (Rising Backhand) right after basic attack cooldown
    const cdMs = computePlayerStats(knight, 1250).attackCooldownMs;
    const t2 = 1150 + cdMs + 20;
    world.handleMessage(knight.id, { type: 'move_stick', vx: 0, vy: 0 }, t2 - 50);
    world.tick(t2);
    expect(knight.combatAction?.kind).toBe('swipe_r');
    expect(knight.combatAction?.comboStep).toBe(2);

    // Swing 3 (Piercing Poke finisher) right after second cooldown
    const t3 = t2 + cdMs + 20;
    world.tick(t3);
    expect(knight.combatAction?.kind).toBe('poke');
    expect(knight.combatAction?.comboStep).toBe(3);

    // Slash FX events should carry distinct combo actionKinds
    const slashKinds = getLatestEffects(msgs)
      .filter((e) => e.kind === 'slash' && e.sourcePlayerId === knight.id)
      .map((e) => e.actionKind);
    expect(slashKinds).toContain('swipe_l');
    expect(slashKinds).toContain('swipe_r');
    expect(slashKinds).toContain('poke');

    // Switching back to Classic restores 100% movement speed while swinging!
    world.handleMessage(knight.id, { type: 'set_combat_feel', tuning: { mode: 'classic' } }, t3 + 100);
    expect(knight.combatFeel?.mode).toBe('classic');
    expect(knight.combatAction).toBeNull();
    expect(getPlayerMoveSpeedMultiplier(knight, t3 + 150)).toBeGreaterThanOrEqual(1);
  });

  it('applies Knight forward step-in lunge when knightStepIn is enabled and slower Bowman draw-walk / Mage floaty drift', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);

    const knight = await world.addPlayer('StepKnight', 'knight', () => {});
    const bowman = await world.addPlayer('DrawBowman', 'ranger', () => {});
    const mage = await world.addPlayer('FloatMage', 'wizard', () => {});

    for (const hero of [knight, bowman, mage]) {
      world.handleMessage(
        hero.id,
        { type: 'set_combat_feel', tuning: { ...DEFAULT_WEIGHTY_COMBAT_FEEL } },
        1000
      );
    }

    // Knight step-in advances safely forward along aim direction (open courtyard clear of the (11.9, 12.1) brazier)
    knight.x = 14;
    knight.y = 14;
    const beforeX = knight.x;
    world.handleMessage(knight.id, { type: 'attack_aim', aimX: 1, aimY: 0, active: true }, 1050);
    world.tick(1100);
    expect(knight.x).toBeGreaterThan(beforeX + 0.15);

    // Bowman slows down to ~45% move speed while drawing/loosing arrows
    bowman.x = 14;
    bowman.y = 12;
    world.handleMessage(bowman.id, { type: 'attack_aim', aimX: 1, aimY: 0, active: true }, 1050);
    world.tick(1100);
    expect(bowman.combatAction?.kind).toBe('bow_draw');
    expect(getPlayerMoveSpeedMultiplier(bowman, 1150)).toBeCloseTo(0.45, 2);

    // Mage moves floatier (~72% speed) with alternating left/right casts
    mage.x = 16;
    mage.y = 12;
    world.handleMessage(mage.id, { type: 'attack_aim', aimX: 1, aimY: 0, active: true }, 1050);
    world.tick(1100);
    expect(mage.combatAction?.kind).toBe('mage_cast_l');
    expect(getPlayerMoveSpeedMultiplier(mage, 1150)).toBeCloseTo(0.72, 2);
  });

  it('cancels active combat swing lock immediately when using Dodge Roll, Nimble Step, or Blink', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const hero = await world.addPlayer('CancelHero', 'knight', () => {});

    world.handleMessage(
      hero.id,
      { type: 'set_combat_feel', tuning: { ...DEFAULT_WEIGHTY_COMBAT_FEEL, knightMoveMult: 0 } },
      1000
    );

    hero.x = 12;
    hero.y = 12;
    world.handleMessage(hero.id, { type: 'attack_aim', aimX: 1, aimY: 0, active: true }, 1050);
    world.tick(1100);
    expect(hero.combatAction).toBeTruthy();
    expect(getPlayerMoveSpeedMultiplier(hero, 1120)).toBe(0);

    // Cast Beginner Nimble Step (dodge_roll) mid-swing -> immediately breaks swing lock!
    world.handleMessage(hero.id, { type: 'attack_release' }, 1120);
    world.handleMessage(hero.id, { type: 'cast_spell', spellId: 'beginner_nimble_step', aimX: 0, aimY: 1 }, 1130);
    expect(hero.combatAction).toBeNull();
    expect(getPlayerMoveSpeedMultiplier(hero, 1140)).toBeGreaterThanOrEqual(1);
  });

  it('triggers dedicated showcase animations and FX for Bonk, Cleave, Circle, and Focus', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);

    // 1. Beginner Bash -> Crushing Bonk rune showcase!
    const bonkMsgs: ServerMessage[] = [];
    const rookie = await world.addPlayer('BonkTester', 'knight', (m) => bonkMsgs.push(m));
    rookie.level = 6;
    rookie.mp = 100;
    rookie.x = 12;
    rookie.y = 12;
    rookie.actionBars = [['beginner_wild_swing', 'beginner_nimble_step', 'beginner_quick_patch']];
    rookie.equippedSpells = ['beginner_wild_swing', 'beginner_nimble_step', 'beginner_quick_patch'];
    world.handleMessage(rookie.id, { type: 'set_combat_feel', tuning: DEFAULT_WEIGHTY_COMBAT_FEEL }, 1000);

    // Base Bash without rune
    world.handleMessage(rookie.id, { type: 'cast_spell', spellId: 'beginner_wild_swing', aimX: 1, aimY: 0 }, 1100);
    expect(rookie.combatAction?.kind).toBe('bash');

    // Equip Crushing Bonk rune (bg_mut_bash_crushing) and cast again -> BONK!
    rookie.skillRanks = { ...rookie.skillRanks, bg_mut_bash_crushing: 1 };
    rookie.spellCooldowns['beginner_wild_swing'] = 0;
    rookie.mp = 100;
    world.handleMessage(rookie.id, { type: 'cast_spell', spellId: 'beginner_wild_swing', aimX: 1, aimY: 0 }, 2000);
    expect(rookie.combatAction?.kind).toBe('bonk');
    world.tick(2050);
    expect(getLatestEffects(bonkMsgs).some((e) => e.actionKind === 'bonk' && e.text === 'BONK!')).toBe(true);

    // 2. Knight Cleave & Circle showcase!
    const knMsgs: ServerMessage[] = [];
    const knight = await world.addPlayer('ShowcaseKnight', 'knight', (m) => knMsgs.push(m));
    knight.level = 20;
    knight.jobTier = 1;
    knight.mp = 200;
    knight.x = 14;
    knight.y = 12;
    knight.actionBars = [['knight_radiant_cleave', 'knight_circle_of_protection', 'knight_shield_block']];
    knight.equippedSpells = ['knight_radiant_cleave', 'knight_circle_of_protection', 'knight_shield_block'];
    world.handleMessage(knight.id, { type: 'set_combat_feel', tuning: DEFAULT_WEIGHTY_COMBAT_FEEL }, 1000);

    world.handleMessage(knight.id, { type: 'cast_spell', spellId: 'knight_radiant_cleave', aimX: 1, aimY: 0 }, 2100);
    expect(knight.combatAction?.kind).toBe('cleave');

    world.handleMessage(knight.id, { type: 'cast_spell', spellId: 'knight_circle_of_protection' }, 3000);
    expect(knight.combatAction?.kind).toBe('circle');
    expect(knight.combatAction?.moveSpeedMult).toBe(0);
    world.tick(3050);
    expect(getLatestEffects(knMsgs).some((e) => e.actionKind === 'circle')).toBe(true);

    // 3. Bowman Focus (ranger_shadowstep) showcase!
    const rgMsgs: ServerMessage[] = [];
    const bowman = await world.addPlayer('FocusBowman', 'ranger', (m) => rgMsgs.push(m));
    bowman.level = 20;
    bowman.jobTier = 1;
    bowman.mp = 200;
    bowman.x = 16;
    bowman.y = 12;
    bowman.actionBars = [['ranger_shadowstep', 'ranger_volley', 'ranger_dodge_roll']];
    bowman.equippedSpells = ['ranger_shadowstep', 'ranger_volley', 'ranger_dodge_roll'];
    world.handleMessage(bowman.id, { type: 'set_combat_feel', tuning: DEFAULT_WEIGHTY_COMBAT_FEEL }, 1000);

    world.handleMessage(bowman.id, { type: 'cast_spell', spellId: 'ranger_shadowstep' }, 3200);
    expect(bowman.combatAction?.kind).toBe('focus');
    world.tick(3250);
    expect(getLatestEffects(rgMsgs).some((e) => e.actionKind === 'focus' && e.text === 'FOCUS!')).toBe(true);
  });

  it('runs the Tier-1 crawling Emerald Slime blueprint (calm slow crawl, battle stance pause, telegraphed Goo Lunge + recovery turn, and Knight Shield-Block PARRY!)', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const knight = await world.addPlayer('SlimeDuelist', 'knight', (m) => msgs.push(m));
    knight.level = 10;
    knight.jobTier = 1;
    knight.hp = 400;
    knight.maxHp = 400;
    knight.mp = 200;
    knight.actionBars = [['knight_shield_block', 'knight_aegis_strike', 'beginner_nimble_step']];
    knight.equippedSpells = ['knight_shield_block', 'knight_aegis_strike', 'beginner_nimble_step'];
    world.handleMessage(knight.id, { type: 'set_combat_feel', tuning: DEFAULT_WEIGHTY_COMBAT_FEEL }, 900);

    // Enter Whispering Meadows
    knight.x = 42;
    knight.y = 15;
    world.handleMessage(knight.id, { type: 'use_portal', portalId: 'portal_to_meadows' }, 1000);
    world.tick(1050);

    type MobDebug = {
      id: string;
      templateId: string;
      x: number;
      y: number;
      hp: number;
      targetPlayerId: string | null;
      threatTable: Map<string, number>;
      lastAttackAt: number;
      lastChargeAt: number;
      chargeState?: 'idle' | 'windup' | 'charging';
      meleeWindupUntil?: number;
      recoverUntil?: number;
      combatStance?: 'idle' | 'approach' | 'ready' | 'recover' | null;
      stanceEnteredAt?: number;
      staggeredUntil?: number;
    };

    const zone = (world as unknown as { zones: Map<string, { monsters: Map<string, MobDebug> }> }).zones.get('meadows')!;
    const slime = Array.from(zone.monsters.values()).find((m) => m.templateId === 'emerald_slime')!;
    for (const m of Array.from(zone.monsters.values())) {
      if (m.id !== slime.id) zone.monsters.delete(m.id);
    }

    // 1. Calm slow crawl toward hero with ZERO projectiles and ZERO charge clutter on Lv.1 starter monster!
    slime.x = 12;
    slime.y = 9;
    slime.targetPlayerId = knight.id;
    slime.threatTable.set(knight.id, 50);
    knight.x = 8.4; // 3.6 tiles west
    knight.y = 9;
    for (let t = 1100; t <= 1600; t += 100) {
      world.tick(t);
    }
    const snapAfterApproach = getLatestSnapshot(msgs);
    expect(snapAfterApproach?.projectiles.filter((p) => p.ownerId === slime.id).length ?? 0).toBe(0);
    expect(slime.chargeState ?? null).toBeNull();
    expect(slime.combatStance).toBe('approach');
    // Moved calmly (~0.4-0.75 tiles in 0.5s, NOT flying at player speed!)
    expect(slime.x).toBeLessThan(11.8);
    expect(slime.x).toBeGreaterThan(11.0);

    // 2. Enters Battle Stance ('ready') before winding up -> telegraphed Goo Lunge -> stepping out yields DODGED! + committed recovery turn!
    slime.x = 10;
    slime.y = 9;
    knight.x = 8.55; // 1.45 tiles away (inside 1.65 attackRange — verifies stance pause NEVER infinitely resets!)
    knight.y = 9;
    slime.lastAttackAt = 0;
    slime.stanceEnteredAt = undefined;
    world.tick(2000);
    // On first tick inside combat distance, slime takes Battle Stance briefly before starting windup!
    expect(slime.combatStance).toBe('ready');
    expect(slime.meleeWindupUntil).toBeUndefined();

    // After stancePauseMs (260ms) and attackCooldownMs (2350ms), slime reliably begins its telegraphed 640ms Goo Lunge windup!
    world.tick(2150);
    world.tick(2400);
    expect((slime.meleeWindupUntil ?? 0) > 2400).toBe(true);

    // Step away cleanly before the 640ms windup snaps -> DODGED! + committed recovery beat!
    const hpBeforeDodge = knight.hp;
    knight.x = 6.5;
    world.tick(3100);
    expect(knight.hp).toBe(hpBeforeDodge);
    expect(getLatestEffects(msgs).some((e) => e.kind === 'dodge' && e.text === 'DODGED!')).toBe(true);
    expect((slime.recoverUntil ?? 0) > 3100).toBe(true);
    expect(slime.combatStance).toBe('recover');

    // 3. Body-Touch Contact Damage: letting a live slime physically touch your boots (<= 0.58 tiles) deals touch damage while hero stays planted and slime gently rebounds off boots!
    slime.x = 10;
    slime.y = 9;
    slime.recoverUntil = undefined;
    slime.staggeredUntil = 0;
    slime.lastAttackAt = 3200; // attack on cooldown (>= 650ms ago, < 2150ms cd) — tests pure body-touch contact damage!
    knight.x = 9.55; // 0.45 tiles away (touching!)
    knight.y = 9;
    const hpBeforeTouch = knight.hp;
    const heroXBeforeTouch = knight.x;
    const slimeXBeforeTouch = slime.x;
    world.tick(4200);
    expect(knight.hp).toBeLessThan(hpBeforeTouch);
    expect(knight.x).toBe(heroXBeforeTouch); // Hero stays grounded & solid (never bulldozed across the room!)
    expect(slime.x).toBeGreaterThan(slimeXBeforeTouch + 0.1); // Slime rebounds gently off hero's boots!

    // 3b. Active Knight Trading Regression Check: even after taking a Knight sword hit (knockback + stutter),
    // the Emerald Slime still reliably winds up its 1 Goo Lunge instead of stalling out!
    slime.x = 10;
    slime.y = 9;
    slime.hp = 9999; // keep alive for trading check
    slime.lastAttackAt = 3200;
    slime.stanceEnteredAt = 4000;
    slime.meleeWindupUntil = undefined;
    slime.recoverUntil = undefined;
    slime.staggeredUntil = 0;
    knight.x = 8.9; // 1.1 tiles away — in Knight melee reach
    knight.y = 9;
    knight.dir = 'right';
    world.handleMessage(knight.id, { type: 'attack_aim', aimX: 1, aimY: 0, active: true }, 5500);
    world.tick(5550);
    world.handleMessage(knight.id, { type: 'attack_release' }, 5600);
    let sawLungeAfterKnightHit = false;
    for (let t = 5700; t <= 7200; t += 150) {
      world.tick(t);
      if ((slime.meleeWindupUntil ?? 0) > t) {
        sawLungeAfterKnightHit = true;
        break;
      }
    }
    expect(sawLungeAfterKnightHit).toBe(true);

    // 4. Knight Shield-Block Parry on a live close-range Goo Lunge -> triggers PARRY! + 950ms STAGGER!
    msgs.length = 0;
    slime.x = 10;
    slime.y = 9;
    slime.recoverUntil = undefined;
    slime.stanceEnteredAt = 5000;
    knight.x = 8.9;
    knight.y = 9;
    slime.lastAttackAt = 0;
    world.tick(6000); // starts melee windup (ends at 6560)
    expect((slime.meleeWindupUntil ?? 0) > 6000).toBe(true);
    // Knight raises Shield Block right before impact!
    world.handleMessage(knight.id, { type: 'cast_spell', spellId: 'knight_shield_block' }, 6300);
    world.tick(6620);
    const parryFx = getLatestEffects(msgs);
    expect(parryFx.some((e) => e.kind === 'block' && e.text === 'PARRY!')).toBe(true);
    expect(parryFx.some((e) => e.text === 'STAGGER!')).toBe(true);
    expect((slime.staggeredUntil ?? 0) >= 7500).toBe(true);
  });

  it('pushes and briefly stutters enemies back on Knight melee hits, and attaches a full STUN! on high-damage crits', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const knight = await world.addPlayer('SpacerKnight', 'knight', (m) => msgs.push(m));
    knight.level = 10;
    knight.jobTier = 1;
    knight.hp = 450;
    knight.maxHp = 450;
    knight.mp = 200;
    knight.baseStats = { str: 14, int: 5, dex: 10, vit: 16 };
    knight.actionBars = [['knight_aegis_strike', 'knight_radiant_cleave', 'knight_shield_block']];
    knight.equippedSpells = ['knight_aegis_strike', 'knight_radiant_cleave', 'knight_shield_block'];
    world.handleMessage(
      knight.id,
      { type: 'set_combat_feel', tuning: { ...DEFAULT_WEIGHTY_COMBAT_FEEL, knightStepIn: false } },
      900
    );

    // Enter Whispering Meadows
    knight.x = 42;
    knight.y = 15;
    world.handleMessage(knight.id, { type: 'use_portal', portalId: 'portal_to_meadows' }, 1000);
    world.tick(1050);

    type MobDebug = {
      id: string;
      templateId: string;
      x: number;
      y: number;
      hp: number;
      maxHp: number;
      targetPlayerId: string | null;
      threatTable: Map<string, number>;
      lastAttackAt: number;
      lastChargeAt: number;
      meleeWindupUntil?: number;
      hitStutterUntil?: number;
      staggeredUntil?: number;
      stunnedUntil?: number;
    };

    const zone = (world as unknown as { zones: Map<string, { monsters: Map<string, MobDebug> }> }).zones.get('meadows')!;
    const slime = Array.from(zone.monsters.values()).find((m) => m.templateId === 'emerald_slime')!;
    for (const m of Array.from(zone.monsters.values())) {
      if (m.id !== slime.id) zone.monsters.delete(m.id);
    }

    // 1. Normal non-crit Knight sword swing pushes slime back away from Knight AND briefly stutters its advance!
    slime.x = 10.2;
    slime.y = 9;
    slime.hp = 230;
    slime.maxHp = 230;
    slime.lastChargeAt = 20_000;
    slime.lastAttackAt = 20_000;
    knight.x = 9.0;
    knight.y = 9;
    const slimeXBefore = slime.x;

    world.handleMessage(knight.id, { type: 'attack_aim', aimX: 1, aimY: 0, active: true }, 1200);
    world.tick(1250);
    world.handleMessage(knight.id, { type: 'attack_release' }, 1260);

    // Slime got physically nudged eastward (+X) away from the Knight and gained a hit-stutter window!
    expect(slime.x).toBeGreaterThan(slimeXBefore + 0.2);
    expect((slime.hitStutterUntil ?? 0) > 1400).toBe(true);
    const pushedX = slime.x;

    // During the hit-stutter pause (~280ms), slime holds its knocked-back spot instead of gliding right back onto the Knight!
    world.tick(1350);
    world.tick(1450);
    expect(slime.x).toBeCloseTo(pushedX, 3);

    // 2. High-damage Critical Hit attaches a full STUN! that shoves back, interrupts active windup, and halts slime!
    knight.buffs.push({
      id: 'test_heavy_crit',
      name: 'Precision Surge',
      iconKey: 'crit',
      critBonus: 95,
      attackBonus: 35,
      expiresAt: 30_000
    });
    slime.hp = 230;
    slime.maxHp = 230;
    slime.x = 10.1;
    slime.y = 9;
    slime.meleeWindupUntil = 3500;
    slime.lastAttackAt = 0;
    slime.lastChargeAt = 30_000;
    msgs.length = 0;

    const preStunX = slime.x;
    world.handleMessage(knight.id, { type: 'cast_spell', spellId: 'knight_aegis_strike', aimX: 1, aimY: 0 }, 3000);
    world.tick(3050);

    expect(slime.x).toBeGreaterThan(preStunX + 0.4);
    expect((slime.stunnedUntil ?? 0) >= 4100).toBe(true);
    expect(slime.meleeWindupUntil).toBeUndefined(); // Windup cleanly interrupted!
    expect(getLatestEffects(msgs).some((e) => e.text === 'STUNNED!')).toBe(true);

    // Throughout the full stun duration, the slime cannot walk forward OR start any attack!
    const stunnedX = slime.x;
    for (let t = 3150; t <= 4050; t += 100) {
      world.tick(t);
    }
    expect(slime.x).toBeCloseTo(stunnedX, 3);
    expect(slime.meleeWindupUntil).toBeUndefined();
  });

  it('draws Bowman arrows over windupMs with live aim tracking, fires straight North on 100% draw, and cancels cleanly on Dodge Roll', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const bowman = await world.addPlayer('NorthBowman', 'ranger', (m) => msgs.push(m));
    bowman.level = 15;
    bowman.jobTier = 1;
    bowman.mp = 200;
    bowman.actionBars = [['ranger_dodge_roll', 'ranger_shadowstep']];
    bowman.equippedSpells = ['ranger_dodge_roll', 'ranger_shadowstep'];
    world.handleMessage(bowman.id, { type: 'set_combat_feel', tuning: DEFAULT_WEIGHTY_COMBAT_FEEL }, 900);

    // Stand in open Valenhold plaza and begin drawing East, then steer aim straight North mid-draw!
    bowman.x = 16;
    bowman.y = 16;
    world.tick(1000);
    msgs.length = 0;

    world.handleMessage(bowman.id, { type: 'attack_aim', aimX: 1, aimY: 0, active: true }, 1050);
    world.tick(1100);

    expect(bowman.combatAction?.kind).toBe('bow_draw');
    expect(bowman.combatAction?.windupMs).toBeGreaterThanOrEqual(200);
    // Mid-draw: zero arrow projectile has fired yet!
    const snapMidDraw = getLatestSnapshot(msgs);
    expect(snapMidDraw?.projectiles.filter((p) => p.ownerId === bowman.id).length ?? 0).toBe(0);

    // Steer manual aim straight North while drawing!
    world.handleMessage(bowman.id, { type: 'attack_aim', aimX: 0, aimY: -1, active: true }, 1200);
    world.tick(1220);
    expect(bowman.attackDirY).toBeCloseTo(-1, 2);
    expect(bowman.combatAction?.dirY).toBeCloseTo(-1, 2);
    expect(getLatestSnapshot(msgs)?.projectiles.filter((p) => p.ownerId === bowman.id).length ?? 0).toBe(0);

    // Once windup completes (1100 + 240 = 1340ms), arrow launches straight North off the bow!
    world.handleMessage(bowman.id, { type: 'attack_release' }, 1260);
    world.tick(1360);
    const northArrow = getLatestSnapshot(msgs)?.projectiles.find((p) => p.ownerId === bowman.id);
    expect(northArrow).toBeTruthy();
    expect(northArrow!.vy).toBeLessThan(-5);
    expect(Math.abs(northArrow!.vx)).toBeLessThan(0.5);

    // Start a second draw after cooldown and Dodge Roll mid-draw -> pending shot is canceled!
    const t2 = 2500;
    msgs.length = 0;
    world.handleMessage(bowman.id, { type: 'attack_aim', aimX: 0, aimY: 1, active: true }, t2);
    world.tick(t2 + 40);
    expect(bowman.combatAction?.kind).toBe('bow_draw');
    world.handleMessage(bowman.id, { type: 'attack_release' }, t2 + 70);
    world.handleMessage(bowman.id, { type: 'cast_spell', spellId: 'ranger_dodge_roll', aimX: 1, aimY: 0 }, t2 + 80);
    expect(bowman.combatAction).toBeNull();
    world.tick(t2 + 350);
    expect(getLatestSnapshot(msgs)?.projectiles.filter((p) => p.ownerId === bowman.id).length ?? 0).toBe(0);
  });

  it('gives all 13 Knight, Paladin, and Berserker abilities unique animations and propagates spellId/mutatorId onto actions, projectiles, groundAuras, and effects', async () => {
    const { getActiveSpellMutatorId, getSpellFeelProfile, SPELLS } = await import('@lutik/shared');
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);

    const knightTreeSpells = [
      'knight_shield_block',
      'knight_aegis_strike',
      'knight_sanctuary_mend',
      'knight_mystic_taunt',
      'knight_radiant_cleave',
      'knight_circle_of_protection',
      'knight_war_cry',
      'paladin_holy_smite',
      'paladin_divine_aegis',
      'paladin_aegis_consecration',
      'berserker_bloodlust',
      'berserker_whirlwind',
      'berserker_crimson_rend'
    ];

    const kinds = new Set<string>();
    const probePlayer = await world.addPlayer('IdentityProbe', 'knight', () => {});
    for (const spId of knightTreeSpells) {
      const profile = getSpellFeelProfile(spId, probePlayer, DEFAULT_WEIGHTY_COMBAT_FEEL);
      expect(profile).toBeTruthy();
      kinds.add(profile!.kind);
    }
    // Zero shared animation kinds across all 13 Knight/Paladin/Berserker abilities!
    expect(kinds.size).toBe(knightTreeSpells.length);
    // Distinct geometric hit shapes across offensive abilities (no copy-paste circles or twin waves!)
    expect(SPELLS.knight_aegis_strike.hitShape).toBe('line');
    expect(SPELLS.berserker_crimson_rend.hitShape).toBe('wedge');
    expect(SPELLS.knight_radiant_cleave.hitShape).toBe('cone');
    expect(SPELLS.berserker_whirlwind.hitShape).toBe('circle');
    expect(SPELLS.berserker_whirlwind.range).toBe(0);
    expect(SPELLS.paladin_holy_smite.hitShape).toBe('cross');

    // Verify Berserker Crimson Rend + Artery mutator propagates to combatAction, slash, and wedge AoE (ZERO projectile!)
    const bskMsgs: ServerMessage[] = [];
    const bsk = await world.addPlayer('TestReaver', 'knight', (m) => bskMsgs.push(m));
    bsk.level = 35;
    bsk.jobTier = 2;
    bsk.subClass = 'berserker';
    bsk.mp = 200;
    bsk.x = 15;
    bsk.y = 18;
    bsk.skillRanks = { bsk_rend_mastery: 1, bsk_mut_rend_artery: 1 };
    bsk.actionBars = [['berserker_crimson_rend', 'berserker_whirlwind', 'berserker_bloodlust']];
    bsk.equippedSpells = ['berserker_crimson_rend', 'berserker_whirlwind', 'berserker_bloodlust'];
    world.handleMessage(bsk.id, { type: 'set_combat_feel', tuning: DEFAULT_WEIGHTY_COMBAT_FEEL }, 1000);
    expect(getActiveSpellMutatorId(bsk, 'berserker_crimson_rend')).toBe('bsk_mut_rend_artery');

    bskMsgs.length = 0;
    world.handleMessage(bsk.id, { type: 'cast_spell', spellId: 'berserker_crimson_rend', aimX: 1, aimY: 0 }, 1100);
    expect(bsk.combatAction?.kind).toBe('crimson_rend');
    expect(bsk.combatAction?.mutatorId).toBe('bsk_mut_rend_artery');
    world.tick(1140);

    const bskSnap = getLatestSnapshot(bskMsgs);
    expect(bskSnap?.projectiles.filter((p) => p.ownerId === bsk.id).length ?? 0).toBe(0);
    const bskEffects = getLatestEffects(bskMsgs);
    expect(
      bskEffects.some(
        (e) =>
          e.kind === 'aoe' &&
          e.spellId === 'berserker_crimson_rend' &&
          e.mutatorId === 'bsk_mut_rend_artery' &&
          e.hitShape === 'wedge' &&
          e.coneAngleDeg === 96
      )
    ).toBe(true);
    expect(
      bskEffects.some(
        (e) => e.kind === 'slash' && e.spellId === 'berserker_crimson_rend' && e.mutatorId === 'bsk_mut_rend_artery'
      )
    ).toBe(true);

    // Verify Paladin Divine Sanctuary + Wrath mutator propagates onto groundAuras & effects!
    const pldMsgs: ServerMessage[] = [];
    const pld = await world.addPlayer('TestPaladin', 'knight', (m) => pldMsgs.push(m));
    pld.level = 35;
    pld.jobTier = 2;
    pld.subClass = 'paladin';
    pld.mp = 200;
    pld.x = 15;
    pld.y = 18;
    pld.skillRanks = { pld_aegis_mastery: 1, pld_mut_aegis_wrath: 1 };
    pld.actionBars = [['paladin_divine_aegis', 'paladin_holy_smite', 'paladin_aegis_consecration']];
    pld.equippedSpells = ['paladin_divine_aegis', 'paladin_holy_smite', 'paladin_aegis_consecration'];
    world.handleMessage(pld.id, { type: 'set_combat_feel', tuning: DEFAULT_WEIGHTY_COMBAT_FEEL }, 1200);

    pldMsgs.length = 0;
    world.handleMessage(pld.id, { type: 'cast_spell', spellId: 'paladin_divine_aegis' }, 1300);
    expect(pld.combatAction?.kind).toBe('divine_sanctuary');
    expect(pld.combatAction?.mutatorId).toBe('pld_mut_aegis_wrath');
    world.tick(1350);

    const pldSnap = getLatestSnapshot(pldMsgs);
    const sanctuaryAura = pldSnap?.groundAuras?.find((a) => a.ownerId === pld.id && a.kind === 'paladin_divine_aegis');
    expect(sanctuaryAura?.mutatorId).toBe('pld_mut_aegis_wrath');
  });

  it('enforces real cone, line, wedge, cross, and centered circle hitboxes for Knight, Paladin, and Berserker spells', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('ShapeTester', 'knight', (m) => msgs.push(m));
    hero.zoneId = 'meadows';
    hero.level = 35;
    hero.jobTier = 2;
    hero.subClass = 'paladin';
    hero.mp = 500;
    hero.maxMp = 500;
    hero.x = 14;
    hero.y = 9;

    const meadows = (world as unknown as { zones: Map<string, any> }).zones.get('meadows');
    const monsters = Array.from(meadows.monsters.values()).slice(0, 3) as any[];
    expect(monsters.length).toBeGreaterThanOrEqual(3);
    const [mA, mB, mC] = monsters;
    const resetMonsters = () => {
      for (const m of monsters) {
        m.maxHp = 500_000;
        m.hp = 500_000;
        m.bleedingUntil = 0;
      }
      hero.spellCooldowns = {};
      hero.mp = hero.maxMp;
      hero.x = 14;
      hero.y = 9;
    };

    // 1. Radiant Cleave (135° frontal CONE): hits enemy straight ahead East, MISSES enemy behind West!
    hero.skillRanks = {};
    hero.actionBars = [['knight_radiant_cleave', 'knight_aegis_strike', 'paladin_holy_smite']];
    hero.equippedSpells = ['knight_radiant_cleave', 'knight_aegis_strike', 'paladin_holy_smite'];
    resetMonsters();
    mA.x = hero.x + 1.8;
    mA.y = hero.y;
    mB.x = hero.x - 1.8;
    mB.y = hero.y;
    mC.x = hero.x + 20;
    mC.y = hero.y + 20;
    world.handleMessage(hero.id, { type: 'cast_spell', spellId: 'knight_radiant_cleave', aimX: 1, aimY: 0 }, 2000);
    expect(mA.hp).toBeLessThan(500_000);
    expect(mB.hp).toBe(500_000); // Behind Knight -> missed by frontal cone!

    // Equipping Whirl mutator (kn_mut_cleave_whirl) flips Cleave to a full 360° circle -> hits BOTH front & behind!
    hero.skillRanks = { kn_cleave_mastery: 1, kn_mut_cleave_whirl: 1 };
    resetMonsters();
    mA.x = hero.x + 1.8;
    mA.y = hero.y;
    mB.x = hero.x - 1.8;
    mB.y = hero.y;
    world.handleMessage(hero.id, { type: 'cast_spell', spellId: 'knight_radiant_cleave', aimX: 1, aimY: 0 }, 3000);
    expect(mA.hp).toBeLessThan(500_000);
    expect(mB.hp).toBeLessThan(500_000);

    // 2. Aegis Strike (straight narrow LINE corridor): hits target 4.2t down East corridor, MISSES target 2.2t off to side!
    hero.skillRanks = {};
    resetMonsters();
    mA.x = hero.x + 4.2;
    mA.y = hero.y;
    mB.x = hero.x + 3.0;
    mB.y = hero.y + 2.2;
    world.handleMessage(hero.id, { type: 'cast_spell', spellId: 'knight_aegis_strike', aimX: 1, aimY: 0 }, 4000);
    expect(mA.hp).toBeLessThan(500_000);
    expect(mB.hp).toBe(500_000);

    // 3. Paladin Holy Smite (world-aligned Cathedral CROSS +): hits North & East arms, MISSES diagonal corner (+2.2, +2.2)!
    resetMonsters();
    const smiteCenterX = hero.x + 2.2; // castDist = 2.2 when aimed East
    const smiteCenterY = hero.y;
    mA.x = smiteCenterX;
    mA.y = smiteCenterY - 2.3; // North arm
    mB.x = smiteCenterX + 2.3;
    mB.y = smiteCenterY; // East arm
    mC.x = smiteCenterX + 2.2;
    mC.y = smiteCenterY + 2.2; // Empty diagonal corner outside cross arms!
    world.handleMessage(hero.id, { type: 'cast_spell', spellId: 'paladin_holy_smite', aimX: 1, aimY: 0 }, 5000);
    expect(mA.hp).toBeLessThan(500_000);
    expect(mB.hp).toBeLessThan(500_000);
    expect(mC.hp).toBe(500_000);

    // 4. Berserker Crimson Rend (76° jagged WEDGE) & Berserker Whirlwind (centered 360° CIRCLE + Vortex pull!)
    hero.subClass = 'berserker';
    hero.skillRanks = {};
    hero.actionBars = [['berserker_crimson_rend', 'berserker_whirlwind', 'berserker_bloodlust']];
    hero.equippedSpells = ['berserker_crimson_rend', 'berserker_whirlwind', 'berserker_bloodlust'];
    resetMonsters();
    mA.x = hero.x + 3.0;
    mA.y = hero.y + 1.0; // Inside 76° forward wedge
    mB.x = hero.x - 1.5;
    mB.y = hero.y; // Behind Berserker -> missed!
    mC.x = hero.x + 0.4;
    mC.y = hero.y + 3.0; // Way off to the side (82°) -> missed!
    world.handleMessage(hero.id, { type: 'cast_spell', spellId: 'berserker_crimson_rend', aimX: 1, aimY: 0 }, 6000);
    expect(mA.hp).toBeLessThan(500_000);
    expect(mA.bleedingUntil ?? 0).toBeGreaterThan(6000);
    expect(mB.hp).toBe(500_000);
    expect(mC.hp).toBe(500_000);

    // Berserker Whirlwind + Vortex: centered 360° circle hits front & behind AND pulls monsters inward!
    hero.skillRanks = { bsk_whirl_mastery: 1, bsk_mut_whirl_vortex: 1 };
    resetMonsters();
    mA.x = hero.x + 2.4;
    mA.y = hero.y;
    mB.x = hero.x - 2.4;
    mB.y = hero.y;
    const preDistA = Math.hypot(mA.x - hero.x, mA.y - hero.y);
    world.handleMessage(hero.id, { type: 'cast_spell', spellId: 'berserker_whirlwind', aimX: 1, aimY: 0 }, 7000);
    expect(mA.hp).toBeLessThan(500_000);
    expect(mB.hp).toBeLessThan(500_000);
    expect(Math.hypot(mA.x - hero.x, mA.y - hero.y)).toBeLessThan(preDistA - 0.3);
  });

  it('gives Paladin and Berserker unique basic movesets, supports Flurry/Breaker spammables, and allows slotting attack spells on Main Attack with Smart Auto-Fallback', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('MovesetDirector', 'knight', (m) => msgs.push(m));
    hero.zoneId = 'meadows';
    hero.level = 35;
    hero.jobTier = 2;
    hero.subClass = 'paladin';
    hero.basicAttackId = 'basic_paladin_smite';
    hero.mp = 200;
    hero.maxMp = 200;
    hero.x = 14;
    hero.y = 9;
    world.handleMessage(hero.id, { type: 'set_combat_feel', tuning: DEFAULT_WEIGHTY_COMBAT_FEEL }, 500);

    const meadows = (world as unknown as { zones: Map<string, any> }).zones.get('meadows');
    const monsters = Array.from(meadows.monsters.values()).slice(0, 3) as any[];
    expect(monsters.length).toBeGreaterThanOrEqual(3);
    const [mA, mB, mC] = monsters;
    for (const m of monsters) {
      m.maxHp = 500_000;
      m.hp = 500_000;
      m.lastAttackAt = 999_999;
      m.lastChargeAt = 999_999;
    }

    // 1. Paladin 3-hit moveset: paladin_cut -> paladin_shield_bash -> paladin_sun_chop (+6 HP heal!)
    mA.x = hero.x + 1.5;
    mA.y = hero.y;
    mB.x = hero.x + 15;
    mB.y = hero.y + 15;
    mC.x = hero.x + 15;
    mC.y = hero.y + 15;
    hero.hp = Math.max(10, hero.maxHp - 40);

    const paladinSeq: string[] = [];
    let now = 1000;
    for (let i = 0; i < 3; i++) {
      mA.x = hero.x + 1.5;
      mA.y = hero.y;
      const hpBefore = hero.hp;
      world.handleMessage(hero.id, { type: 'attack_aim', aimX: 1, aimY: 0, active: true }, now);
      world.tick(now + 40);
      world.handleMessage(hero.id, { type: 'attack_release' }, now + 50);
      paladinSeq.push(hero.combatAction?.kind ?? 'none');
      if (i === 2) {
        expect(hero.hp).toBeGreaterThan(hpBefore);
      }
      now += 1100;
    }
    expect(paladinSeq).toEqual(['paladin_cut', 'paladin_shield_bash', 'paladin_sun_chop']);

    // 2. Berserker 2-hit heavy Greataxe moveset: zerk_wide_rip -> zerk_heavy_chop -> zerk_wide_rip, cleaving up to 3 foes!
    hero.subClass = 'berserker';
    hero.basicAttackId = 'basic_berserker_cleave';
    now += 3000; // Wait past combo expiry window so Berserker starts cleanly on Hit 1!
    mA.hp = 500_000;
    mB.hp = 500_000;
    mC.hp = 500_000;
    mA.x = hero.x + 1.5;
    mA.y = hero.y;
    mB.x = hero.x + 1.5;
    mB.y = hero.y + 0.6;
    mC.x = hero.x + 1.5;
    mC.y = hero.y - 0.6;

    const zerkSeq: string[] = [];
    for (let i = 0; i < 3; i++) {
      mA.x = hero.x + 1.5;
      mB.x = hero.x + 1.5;
      mC.x = hero.x + 1.5;
      world.handleMessage(hero.id, { type: 'attack_aim', aimX: 1, aimY: 0, active: true }, now);
      world.tick(now + 40);
      world.handleMessage(hero.id, { type: 'attack_release' }, now + 50);
      zerkSeq.push(hero.combatAction?.kind ?? 'none');
      now += 1200;
    }
    expect(zerkSeq).toEqual(['zerk_wide_rip', 'zerk_heavy_chop', 'zerk_wide_rip']);
    expect(mA.hp).toBeLessThan(500_000);
    expect(mB.hp).toBeLessThan(500_000);
    expect(mC.hp).toBeLessThan(500_000);

    // 3. Reject utility buffs on Main Attack, accept spammables & offensive attack spells!
    hero.subClass = 'paladin';
    hero.basicAttackId = 'basic_paladin_smite';
    world.handleMessage(hero.id, { type: 'set_basic_attack', attackId: 'knight_war_cry' }, now);
    expect(hero.basicAttackId).toBe('basic_paladin_smite');
    world.handleMessage(hero.id, { type: 'set_basic_attack', attackId: 'knight_shield_block' }, now);
    expect(hero.basicAttackId).toBe('basic_paladin_smite');

    // Bind 0-MP Flurry (360ms spammable straight line!) onto Main Attack and fire rapidly!
    world.handleMessage(hero.id, { type: 'set_basic_attack', attackId: 'knight_lance_flurry' }, now);
    expect(hero.basicAttackId).toBe('knight_lance_flurry');
    mA.hp = 500_000;
    mA.bleedingUntil = 0;
    mA.x = hero.x + 2.4;
    mA.y = hero.y;
    mB.hp = 500_000;
    mB.bleedingUntil = 0;
    mB.x = hero.x + 1.2;
    mB.y = hero.y + 2.1; // Outside narrow 0.95t corridor -> missed!
    hero.mp = 0; // Flurry costs 0 MP!
    world.handleMessage(hero.id, { type: 'attack_aim', aimX: 1, aimY: 0, active: true }, now);
    world.tick(now + 40);
    world.handleMessage(hero.id, { type: 'attack_release' }, now + 50);
    expect(hero.combatAction?.kind).toBe('lance_flurry');
    expect(mA.hp).toBeLessThan(500_000);
    expect(mB.hp).toBe(500_000);

    // Bind 4-MP Breaker onto Main Attack: fires crushing_breaker when MP >= 4, seamlessly weaves Paladin basic when OOM!
    now += 3000;
    hero.mp = 4;
    world.handleMessage(hero.id, { type: 'set_basic_attack', attackId: 'knight_crushing_breaker' }, now);
    expect(hero.basicAttackId).toBe('knight_crushing_breaker');
    mA.x = hero.x + 1.8;
    mA.y = hero.y;
    world.handleMessage(hero.id, { type: 'attack_aim', aimX: 1, aimY: 0, active: true }, now);
    world.tick(now + 40);
    world.handleMessage(hero.id, { type: 'attack_release' }, now + 50);
    expect(hero.combatAction?.kind).toBe('crushing_breaker');
    expect(hero.mp).toBe(0);

    // Next press at 0 MP automatically weaves free class swing (Smart Auto-Fallback!)
    now += 3000;
    mA.x = hero.x + 1.5;
    world.handleMessage(hero.id, { type: 'attack_aim', aimX: 1, aimY: 0, active: true }, now);
    world.tick(now + 40);
    world.handleMessage(hero.id, { type: 'attack_release' }, now + 50);
    expect(hero.combatAction?.kind).toBe('paladin_cut');

    // Bind cooldown attack spell (Aegis Strike, 3s CD) onto Main Attack: press 1 fires Aegis, press 2 on CD auto-weaves Paladin swing!
    now += 3000;
    hero.mp = 200;
    hero.spellCooldowns = {};
    world.handleMessage(hero.id, { type: 'set_basic_attack', attackId: 'knight_aegis_strike' }, now);
    expect(hero.basicAttackId).toBe('knight_aegis_strike');
    mA.x = hero.x + 1.5;
    world.handleMessage(hero.id, { type: 'attack_aim', aimX: 1, aimY: 0, active: true }, now);
    world.tick(now + 40);
    world.handleMessage(hero.id, { type: 'attack_release' }, now + 50);
    expect(hero.combatAction?.kind).toBe('aegis_strike');

    now += 1200; // Still inside Aegis Strike's 3s cooldown!
    mA.x = hero.x + 1.5;
    world.handleMessage(hero.id, { type: 'attack_aim', aimX: 1, aimY: 0, active: true }, now);
    world.tick(now + 40);
    world.handleMessage(hero.id, { type: 'attack_release' }, now + 50);
    expect(hero.combatAction?.kind).toBe('paladin_cut');
  });

  it('allows any ability or item in right-side Slots 4 & 5, swaps all 5 slots when toggling Action Bars, and scales Blink and Step distance by pull distanceRatio', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const wiz = await world.addPlayer('PullBlinkMage', 'wizard', (m) => msgs.push(m));
    wiz.zoneId = 'meadows';
    wiz.level = 15;
    wiz.jobTier = 1;
    wiz.mp = 200;
    wiz.maxMp = 200;
    wiz.x = 12;
    wiz.y = 9;

    // Bind non-movement abilities & items into right-side Slots 4 & 5 on Bar 2, and movement abilities on Bar 1
    world.handleMessage(
      wiz.id,
      {
        type: 'set_action_bars',
        actionBars: [
          ['wizard_arcane_bolt', 'wizard_frost_nova', '', 'wizard_blink', 'beginner_nimble_step'],
          ['beginner_quick_patch', '', '', 'wizard_mana_barrier', 'item:health_potion']
        ],
        activeActionBar: 0
      },
      1000
    );
    expect(wiz.actionBars).toEqual([
      ['wizard_arcane_bolt', 'wizard_frost_nova', '', 'wizard_blink', 'beginner_nimble_step'],
      ['beginner_quick_patch', '', '', 'wizard_mana_barrier', 'item:health_potion']
    ]);
    expect(wiz.movementSlots).toEqual(['wizard_blink', 'beginner_nimble_step']);

    // Toggling to Bar 2 swaps ALL 5 slots including right-side Slots 4 & 5 (mirrored in movementSlots)
    world.handleMessage(wiz.id, { type: 'set_active_action_bar', index: 1 }, 1050);
    expect(wiz.activeActionBar).toBe(1);
    expect(wiz.movementSlots).toEqual(['wizard_mana_barrier', 'item:health_potion']);

    // Legacy set_movement_slots shim also accepts offensive/defensive abilities into active bar Slots 4 & 5
    world.handleMessage(
      wiz.id,
      { type: 'set_movement_slots', movementSlots: ['wizard_arcane_bolt', 'wizard_mana_barrier'] },
      1080
    );
    expect(wiz.actionBars?.[1]).toEqual([
      'beginner_quick_patch',
      '',
      '',
      'wizard_arcane_bolt',
      'wizard_mana_barrier'
    ]);

    // Toggle back to Bar 1 and verify Slots 4 & 5 restore to Bar 1's bindings
    world.handleMessage(wiz.id, { type: 'set_active_action_bar', index: 0 }, 1100);
    expect(wiz.activeActionBar).toBe(0);
    expect(wiz.movementSlots).toEqual(['wizard_blink', 'beginner_nimble_step']);

    // Short pull (0.4x) Arcane Blink from Slot 4 teleports ~40% distance
    const blinkStartX = wiz.x;
    world.handleMessage(
      wiz.id,
      { type: 'cast_spell', spellId: 'wizard_blink', aimX: 1, aimY: 0, distanceRatio: 0.4 },
      1500
    );
    const shortBlinkDx = wiz.x - blinkStartX;
    expect(shortBlinkDx).toBeGreaterThan(1.1);
    expect(shortBlinkDx).toBeLessThan(1.9);

    // Full pull (1.0x) Arcane Blink teleports roughly full 3.8 tiles — substantially farther than short pull
    wiz.x = 12;
    wiz.y = 9;
    wiz.spellCooldowns = {};
    world.handleMessage(
      wiz.id,
      { type: 'cast_spell', spellId: 'wizard_blink', aimX: 1, aimY: 0, distanceRatio: 1.0 },
      7000
    );
    const fullBlinkDx = wiz.x - 12;
    expect(fullBlinkDx).toBeGreaterThan(shortBlinkDx + 1.5);
    expect(fullBlinkDx).toBeGreaterThan(3.2);

    // Short pull (0.35x) Nimble Step from dedicated Move Slot 2 travels noticeably shorter than full pull (1.0x)
    wiz.x = 12;
    wiz.y = 9;
    wiz.spellCooldowns = {};
    world.handleMessage(
      wiz.id,
      { type: 'cast_spell', spellId: 'beginner_nimble_step', aimX: 1, aimY: 0, distanceRatio: 0.35 },
      12_000
    );
    for (let t = 12_050; t <= 12_400; t += 50) {
      world.tick(t);
    }
    const shortStepDx = wiz.x - 12;
    expect(shortStepDx).toBeGreaterThan(0.5);
    expect(shortStepDx).toBeLessThan(1.4);

    wiz.x = 12;
    wiz.y = 9;
    wiz.spellCooldowns = {};
    world.handleMessage(
      wiz.id,
      { type: 'cast_spell', spellId: 'beginner_nimble_step', aimX: 1, aimY: 0, distanceRatio: 1.0 },
      20_000
    );
    for (let t = 20_050; t <= 20_400; t += 50) {
      world.tick(t);
    }
    const fullStepDx = wiz.x - 12;
    expect(fullStepDx).toBeGreaterThan(shortStepDx + 0.9);
    expect(fullStepDx).toBeGreaterThan(2.0);
  });

  it('echoes monotonic move_stick sequence numbers as ackMoveSeq on both moving and stopping state snapshots', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('SeqHero', 'knight', (m) => msgs.push(m));
    hero.x = 12;
    hero.y = 12;

    // Initial tick before any move_stick -> ackMoveSeq omitted
    world.tick(1000);
    const statesBefore = msgs.filter((m): m is Extract<ServerMessage, { type: 'state' }> => m.type === 'state');
    expect(statesBefore.length).toBeGreaterThan(0);
    expect(statesBefore[statesBefore.length - 1].ackMoveSeq).toBeUndefined();

    // Send moving stick seq 1 -> echoed on next state snapshot
    world.handleMessage(hero.id, { type: 'move_stick', vx: 1, vy: 0, seq: 1 }, 1020);
    world.tick(1050);
    const statesAfterMove = msgs.filter((m): m is Extract<ServerMessage, { type: 'state' }> => m.type === 'state');
    expect(statesAfterMove[statesAfterMove.length - 1].ackMoveSeq).toBe(1);

    // Send stopping stick seq 2 (vx=0, vy=0) -> ALSO echoed monotonically!
    world.handleMessage(hero.id, { type: 'move_stick', vx: 0, vy: 0, seq: 2 }, 1070);
    world.tick(1100);
    const statesAfterStop = msgs.filter((m): m is Extract<ServerMessage, { type: 'state' }> => m.type === 'state');
    expect(statesAfterStop[statesAfterStop.length - 1].ackMoveSeq).toBe(2);

    // Out-of-order lower seq must never regress ackMoveSeq
    world.handleMessage(hero.id, { type: 'move_stick', vx: 0, vy: 0, seq: 1 }, 1120);
    world.tick(1150);
    const statesAfterStale = msgs.filter((m): m is Extract<ServerMessage, { type: 'state' }> => m.type === 'state');
    expect(statesAfterStale[statesAfterStale.length - 1].ackMoveSeq).toBe(2);
  });

  it('increments zoneEpoch on portal transitions and ignores stale move_stick packets from the previous zone', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('EpochHero', 'knight', (m) => msgs.push(m));

    const welcome = msgs.find((m): m is Extract<ServerMessage, { type: 'welcome' }> => m.type === 'welcome');
    expect(welcome?.zoneEpoch).toBe(1);

    // Portal from Valenhold -> Whispering Meadows
    hero.x = 42;
    hero.y = 15;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_to_meadows' }, 1000);
    const zoneChange = msgs.find((m): m is Extract<ServerMessage, { type: 'zone_change' }> => m.type === 'zone_change');
    expect(zoneChange?.map.id).toBe('meadows');
    expect(zoneChange?.zoneEpoch).toBe(2);
    const spawnX = hero.x;
    const spawnY = hero.y;

    // Stale in-flight move_stick carrying previous zoneEpoch = 1 MUST be ignored (hero stays at spawn)
    world.handleMessage(hero.id, { type: 'move_stick', vx: 1, vy: 0, seq: 10, zoneEpoch: 1 }, 1020);
    world.tick(1070);
    world.tick(1120);
    expect(hero.x).toBeCloseTo(spawnX, 4);
    expect(hero.y).toBeCloseTo(spawnY, 4);

    // Fresh move_stick carrying new zoneEpoch = 2 moves cleanly and ACKs seq 11
    world.handleMessage(hero.id, { type: 'move_stick', vx: 1, vy: 0, seq: 11, zoneEpoch: 2 }, 1140);
    world.tick(1190);
    world.tick(1240);
    expect(hero.x).toBeGreaterThan(spawnX + 0.1);
    const states = msgs.filter((m): m is Extract<ServerMessage, { type: 'state' }> => m.type === 'state');
    expect(states[states.length - 1].ackMoveSeq).toBe(11);
  });

  it('integrates mid-tick move_stick starts, turns, and stops to exact millisecond duration without 50ms tick quantization', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const hero = await world.addPlayer('SubTickHero', 'knight', () => {});
    hero.x = 22;
    hero.y = 17;

    // Establish baseline tick at t = 1000ms
    world.tick(1000);
    const startX = hero.x;
    const startY = hero.y;

    // Start walking East mid-tick at t = 1040ms (only 10ms before the 1050ms tick!)
    world.handleMessage(hero.id, { type: 'move_stick', vx: 1, vy: 0, seq: 1 }, 1040);
    world.tick(1050); // 10ms East
    world.tick(1100); // +50ms East (60ms total)

    // Turn South mid-tick at t = 1140ms (+40ms East = exact 100ms East!)
    world.handleMessage(hero.id, { type: 'move_stick', vx: 0, vy: 1, seq: 2 }, 1140);
    world.tick(1150); // 10ms South
    world.tick(1200); // +50ms South (60ms total)

    // Stop mid-tick at t = 1240ms (+40ms South = exact 100ms South!)
    world.handleMessage(hero.id, { type: 'move_stick', vx: 0, vy: 0, seq: 3 }, 1240);
    world.tick(1250); // 0ms

    const expectedDelta = PLAYER_SPEED_TILES_PER_SEC * 0.1;
    expect(hero.x - startX).toBeCloseTo(expectedDelta, 3);
    expect(hero.y - startY).toBeCloseTo(expectedDelta, 3);
  });

  it('emits exact ackMoveElapsedMs on both 20Hz tick snapshots and mid-tick action snapshots without double-stepping', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('AckElapsedHero', 'knight', (m) => msgs.push(m));
    hero.x = 22;
    hero.y = 17;

    world.tick(1000);
    const startX = hero.x;
    msgs.length = 0;

    // Player starts walking East at t = 1020ms
    world.handleMessage(hero.id, { type: 'move_stick', vx: 1, vy: 0, seq: 1 }, 1020);

    // Mid-tick action snapshot at t = 1045ms (25ms after seq=1, BEFORE the 1050ms tick!)
    // Triggers sendZoneSnapshotToPlayer without tickCache
    world.handleMessage(hero.id, { type: 'set_combat_feel', tuning: DEFAULT_WEIGHTY_COMBAT_FEEL }, 1045);
    const midTickStates = msgs.filter((m): m is Extract<ServerMessage, { type: 'state' }> => m.type === 'state');
    expect(midTickStates.length).toBeGreaterThanOrEqual(1);
    const midSnap = midTickStates[midTickStates.length - 1];
    expect(midSnap.ackMoveSeq).toBe(1);
    expect(midSnap.ackMoveElapsedMs).toBe(25);
    expect(midSnap.self.x - startX).toBeCloseTo(PLAYER_SPEED_TILES_PER_SEC * 0.025, 3);

    // Next 20Hz tick at t = 1050ms must integrate ONLY the remaining 5ms (30ms total, ZERO double-step!)
    msgs.length = 0;
    world.tick(1050);
    const tickStates = msgs.filter((m): m is Extract<ServerMessage, { type: 'state' }> => m.type === 'state');
    expect(tickStates.length).toBe(1);
    expect(tickStates[0].ackMoveSeq).toBe(1);
    expect(tickStates[0].ackMoveElapsedMs).toBe(30);
    expect(tickStates[0].self.x - startX).toBeCloseTo(PLAYER_SPEED_TILES_PER_SEC * 0.03, 3);

    // Second tick at t = 1100ms -> 80ms total integrated since seq=1
    msgs.length = 0;
    world.tick(1100);
    const tick2 = msgs.filter((m): m is Extract<ServerMessage, { type: 'state' }> => m.type === 'state')[0];
    expect(tick2.ackMoveSeq).toBe(1);
    expect(tick2.ackMoveElapsedMs).toBe(80);
    expect(tick2.self.x - startX).toBeCloseTo(PLAYER_SPEED_TILES_PER_SEC * 0.08, 3);
  });
});




