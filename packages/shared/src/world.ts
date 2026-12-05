import { CLASS_DEFS } from './classes.js';
import {
  chebyshevDistance,
  computePlayerStats,
  grantCharacterXp,
  grantSkillXp,
  rollMonsterDamage,
  rollPlayerDamage
} from './combat.js';
import {
  createItemInstance,
  getUpgradeTier,
  ITEM_TEMPLATES,
  MERCHANT_STOCK,
  RARITY_TABLE,
  rollRarity
} from './items.js';
import {
  createPqMapTemplate,
  isTileWalkable,
  moveContinuous,
  OVERWORLD_BLUEPRINTS,
  PLAYER_SPEED_TILES_PER_SEC
} from './maps.js';
import { MONSTER_TEMPLATES } from './monsters.js';
import { findPath, type GridPoint } from './pathfinding.js';
import { createNewPlayer, generateId, sanitizeName, type CharacterStore } from './playerFactory.js';
import { PQ_DEFINITIONS, type PqDefinition } from './pq.js';
import { SPELLS } from './spells.js';
import type {
  ChatMessage,
  ClassId,
  ClientMessage,
  CombatEffectEvent,
  Direction,
  EquipSlot,
  GroundLoot,
  ItemInstance,
  MonsterState,
  NpcState,
  ObeliskState,
  PartyState,
  PlayerState,
  PqInstanceInfo,
  PublicPlayer,
  ServerMessage,
  UpgradeResult,
  ZoneMapData,
  ZoneSnapshot
} from './types.js';

export type SendCallback = (msg: ServerMessage) => void;

interface ServerMonster extends MonsterState {
  homeX: number;
  homeY: number;
  lastMoveAt: number;
  lastAttackAt: number;
  lastTelegraphAt: number;
  respawnAt: number | null;
}

interface PqRuntime {
  def: PqDefinition;
  instanceId: string;
  partyId: string | null;
  ownerPlayerId: string;
  stageIndex: number;
  progress: number;
  expiresAt: number;
  completed: boolean;
  failed: boolean;
  returnAt: number | null;
}

interface ZoneRuntime {
  id: string;
  map: ZoneMapData;
  monsters: Map<string, ServerMonster>;
  loot: Map<string, GroundLoot>;
  obelisks: ObeliskState[];
  pq: PqRuntime | null;
}

interface PendingInteraction {
  kind: 'npc' | 'obelisk' | 'portal' | 'loot';
  id: string;
}

interface ServerPlayer {
  state: PlayerState;
  send: SendCallback;
  path: GridPoint[];
  stickVx: number;
  stickVy: number;
  lastMoveAt: number;
  lastManualMoveAt: number;
  lastTeleportAt: number;
  lastRegenAt: number;
  lastCombatAt: number;
  pendingInteraction: PendingInteraction | null;
  dirtySave: boolean;
}

const MAX_INVENTORY_SIZE = 32;
const MOVE_INTERVAL_MS = 180;
const LOOT_TTL_MS = 90_000;

export class GameWorld {
  private readonly zones = new Map<string, ZoneRuntime>();
  private readonly players = new Map<string, ServerPlayer>();
  private readonly parties = new Map<string, PartyState>();
  private readonly pendingZoneEffects = new Map<string, CombatEffectEvent[]>();
  private tickHandle: ReturnType<typeof setInterval> | null = null;
  private saveHandle: ReturnType<typeof setInterval> | null = null;
  private lastTickMs = 0;
  private readonly startedAt = Date.now();

  constructor(
    private readonly store: CharacterStore,
    private readonly rng: () => number = Math.random
  ) {
    this.initOverworldZones();
  }

  private initOverworldZones(): void {
    for (const [zoneId, bp] of Object.entries(OVERWORLD_BLUEPRINTS)) {
      const runtime: ZoneRuntime = {
        id: zoneId,
        map: structuredClone(bp.map),
        monsters: new Map(),
        loot: new Map(),
        obelisks: structuredClone(bp.map.obelisks ?? []),
        pq: null
      };
      for (const sp of bp.spawns) {
        this.spawnMonsterInZone(runtime, sp.templateId, sp.x, sp.y);
      }
      this.zones.set(zoneId, runtime);
    }
  }

  private spawnMonsterInZone(zone: ZoneRuntime, templateId: string, x: number, y: number): ServerMonster | null {
    const tpl = MONSTER_TEMPLATES[templateId];
    if (!tpl) return null;
    const id = `mon_${generateId().slice(0, 8)}`;
    const mon: ServerMonster = {
      id,
      templateId: tpl.id,
      name: tpl.name,
      x,
      y,
      homeX: x,
      homeY: y,
      dir: 'down',
      hp: tpl.maxHp,
      maxHp: tpl.maxHp,
      level: tpl.level,
      isBoss: tpl.isBoss,
      isTrainingDummy: Boolean(tpl.isTrainingDummy),
      sprite: tpl.sprite,
      targetPlayerId: null,
      telegraph: null,
      lastMoveAt: 0,
      lastAttackAt: 0,
      lastTelegraphAt: 0,
      respawnAt: null
    };
    zone.monsters.set(id, mon);
    return mon;
  }

  start(tickMs = 100): void {
    if (this.tickHandle) return;
    this.tickHandle = setInterval(() => this.tick(Date.now()), tickMs);
    this.saveHandle = setInterval(() => {
      void this.flushDirtySaves();
    }, 6_000);
  }

  stop(): void {
    if (this.tickHandle) {
      clearInterval(this.tickHandle);
      this.tickHandle = null;
    }
    if (this.saveHandle) {
      clearInterval(this.saveHandle);
      this.saveHandle = null;
    }
  }

  getStats() {
    let pqInstances = 0;
    for (const z of this.zones.values()) {
      if (z.pq) pqInstances++;
    }
    return {
      onlinePlayers: this.players.size,
      activeParties: this.parties.size,
      activePqInstances: pqInstances,
      uptimeSeconds: Math.floor((Date.now() - this.startedAt) / 1000)
    };
  }

  async addPlayer(rawName: string, classId: ClassId, send: SendCallback): Promise<PlayerState> {
    const name = sanitizeName(rawName);
    for (const existing of this.players.values()) {
      if (existing.state.name.toLowerCase() === name.toLowerCase()) {
        existing.send({ type: 'error', message: 'Signed in from another session.' });
        await this.removePlayer(existing.state.id);
      }
    }

    let state = await this.store.load(name);
    const isReturning = state !== null;
    if (!state) {
      state = createNewPlayer(name, classId);
      await this.store.save(state);
    }

    const sp: ServerPlayer = {
      state,
      send,
      path: [],
      stickVx: 0,
      stickVy: 0,
      lastMoveAt: 0,
      lastManualMoveAt: 0,
      lastTeleportAt: 0,
      lastRegenAt: Date.now(),
      lastCombatAt: 0,
      pendingInteraction: null,
      dirtySave: false
    };
    this.players.set(state.id, sp);

    const zone = this.zones.get(state.zoneId) ?? this.zones.get('valenhold')!;
    state.zoneId = zone.id;

    send({
      type: 'welcome',
      player: structuredClone(state),
      map: zone.map,
      parties: this.listParties()
    });

    this.broadcastChat({
      id: generateId(),
      channel: 'system',
      sender: 'Realm',
      text: isReturning
        ? `${state.name} (Lv.${state.level} ${CLASS_DEFS[state.classId].name}) returned to Valenhold.`
        : `${state.name} joined Lutik as a ${CLASS_DEFS[state.classId].name}!`,
      timestamp: Date.now()
    });

    this.sendZoneSnapshotToPlayer(sp, Date.now());
    return state;
  }

  async removePlayer(playerId: string): Promise<void> {
    const sp = this.players.get(playerId);
    if (!sp) return;
    this.leavePartyInternal(sp);
    await this.store.save(sp.state);
    this.players.delete(playerId);
    this.broadcastChat({
      id: generateId(),
      channel: 'system',
      sender: 'Realm',
      text: `${sp.state.name} disconnected.`,
      timestamp: Date.now()
    });
  }

  getPlayer(playerId: string): PlayerState | null {
    return this.players.get(playerId)?.state ?? null;
  }

  handleMessage(playerId: string, msg: ClientMessage, nowMs = Date.now()): void {
    const sp = this.players.get(playerId);
    if (!sp) return;

    switch (msg.type) {
      case 'ping':
        sp.send({ type: 'pong', clientTime: msg.clientTime, serverTime: nowMs });
        return;
      case 'move_to':
        this.handleMoveTo(sp, msg.x, msg.y);
        return;
      case 'step':
        this.handleStep(sp, msg.dir, nowMs);
        return;
      case 'move_vec':
        this.handleMoveVec(sp, msg.dx, msg.dy, nowMs);
        return;
      case 'move_stick':
        this.handleMoveStick(sp, msg.vx, msg.vy, nowMs);
        return;
      case 'target':
        this.handleTarget(sp, msg.monsterId);
        return;
      case 'cast_spell':
        this.handleCastSpell(sp, msg.spellId, nowMs);
        return;
      case 'use_item':
        this.handleUseItem(sp, msg.itemId, nowMs);
        return;
      case 'equip_item':
        this.handleEquipItem(sp, msg.itemId, nowMs);
        return;
      case 'unequip_slot':
        this.handleUnequipSlot(sp, msg.slot, nowMs);
        return;
      case 'sell_item':
        this.handleSellItem(sp, msg.itemId);
        return;
      case 'buy_item':
        this.handleBuyItem(sp, msg.templateId);
        return;
      case 'pickup_loot':
        this.handlePickupLoot(sp, msg.lootId);
        return;
      case 'upgrade_item':
        this.handleUpgradeItem(sp, msg.itemId, msg.useSafeCharm, nowMs);
        return;
      case 'set_spells':
        this.handleSetSpells(sp, msg.spellIds);
        return;
      case 'interact_npc':
        this.handleInteractNpc(sp, msg.npcId, nowMs);
        return;
      case 'interact_obelisk':
        this.handleInteractObelisk(sp, msg.obeliskId, nowMs);
        return;
      case 'use_portal':
        this.handleUsePortal(sp, msg.portalId);
        return;
      case 'party_create':
        this.handlePartyCreate(sp, msg.name);
        return;
      case 'party_join':
        this.handlePartyJoin(sp, msg.partyId);
        return;
      case 'party_leave':
        this.leavePartyInternal(sp);
        sp.send({ type: 'toast', text: 'You left the party.', tone: 'info' });
        return;
      case 'pq_enter':
        this.handlePqEnter(sp, msg.pqId, nowMs);
        return;
      case 'pq_leave':
        this.handlePqLeave(sp);
        return;
      case 'chat':
        this.handleChat(sp, msg.channel, msg.text, nowMs);
        return;
      case 'auth':
        return;
    }
  }

  private getZoneForPlayer(sp: ServerPlayer): ZoneRuntime {
    return this.zones.get(sp.state.zoneId) ?? this.zones.get('valenhold')!;
  }

  private emitEffect(zoneId: string, event: Omit<CombatEffectEvent, 'id'>): void {
    const arr = this.pendingZoneEffects.get(zoneId) ?? [];
    arr.push({ ...event, id: generateId().slice(0, 8) });
    this.pendingZoneEffects.set(zoneId, arr);
  }

  private handleMoveTo(sp: ServerPlayer, x: number, y: number): void {
    const zone = this.getZoneForPlayer(sp);
    const tx = Math.round(x);
    const ty = Math.round(y);
    sp.pendingInteraction = null;
    sp.state.targetId = null;
    sp.state.isAttacking = false;
    sp.path = findPath(zone.map, sp.state.x, sp.state.y, tx, ty);
  }

  private handleMoveStick(sp: ServerPlayer, rawVx: number, rawVy: number, nowMs: number): void {
    const vx = Number.isFinite(rawVx) ? Math.max(-1, Math.min(1, rawVx)) : 0;
    const vy = Number.isFinite(rawVy) ? Math.max(-1, Math.min(1, rawVy)) : 0;
    const mag = Math.hypot(vx, vy);

    if (mag < 0.05) {
      sp.stickVx = 0;
      sp.stickVy = 0;
      return;
    }

    const scale = mag > 1 ? 1 / mag : 1;
    sp.stickVx = vx * scale;
    sp.stickVy = vy * scale;
    sp.lastManualMoveAt = nowMs;
    sp.path = [];
    sp.pendingInteraction = null;

    if (Math.abs(sp.stickVx) >= Math.abs(sp.stickVy)) {
      sp.state.dir = sp.stickVx < 0 ? 'left' : 'right';
    } else {
      sp.state.dir = sp.stickVy < 0 ? 'up' : 'down';
    }
  }

  private handleStep(sp: ServerPlayer, dir: Direction, nowMs: number): void {
    const dx = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
    const dy = dir === 'up' ? -1 : dir === 'down' ? 1 : 0;
    this.handleMoveVec(sp, dx as -1 | 0 | 1, dy as -1 | 0 | 1, nowMs);
  }

  private handleMoveVec(sp: ServerPlayer, rawDx: number, rawDy: number, nowMs: number): void {
    const dx = rawDx < 0 ? -1 : rawDx > 0 ? 1 : 0;
    const dy = rawDy < 0 ? -1 : rawDy > 0 ? 1 : 0;
    if (dx === 0 && dy === 0) return;

    sp.lastManualMoveAt = nowMs;
    sp.path = [];
    sp.pendingInteraction = null;

    if (dx !== 0) {
      sp.state.dir = dx < 0 ? 'left' : 'right';
    } else {
      sp.state.dir = dy < 0 ? 'up' : 'down';
    }

    if (nowMs - sp.lastMoveAt < MOVE_INTERVAL_MS * 0.72) return;

    const zone = this.getZoneForPlayer(sp);
    const tx = sp.state.x + dx;
    const ty = sp.state.y + dy;

    let destX: number | null = null;
    let destY: number | null = null;

    if (dx !== 0 && dy !== 0) {
      // Diagonal step: allow if target is walkable and at least one orthogonal neighbor is open (no corner clipping)
      const diagOpen =
        isTileWalkable(zone.map, tx, ty) &&
        (isTileWalkable(zone.map, tx, sp.state.y) || isTileWalkable(zone.map, sp.state.x, ty));
      if (diagOpen) {
        destX = tx;
        destY = ty;
      } else if (isTileWalkable(zone.map, tx, sp.state.y)) {
        // Wall-slide horizontally
        destX = tx;
        destY = sp.state.y;
      } else if (isTileWalkable(zone.map, sp.state.x, ty)) {
        // Wall-slide vertically
        destX = sp.state.x;
        destY = ty;
      }
    } else if (isTileWalkable(zone.map, tx, ty)) {
      destX = tx;
      destY = ty;
    }

    if (destX !== null && destY !== null) {
      sp.state.x = destX;
      sp.state.y = destY;
      sp.lastMoveAt = nowMs;
      this.checkPortalStep(sp, zone);
      this.tryAutoPickupAdjacent(sp, zone);
    }
  }

  private handleTarget(sp: ServerPlayer, monsterId: string | null): void {
    const zone = this.getZoneForPlayer(sp);
    sp.pendingInteraction = null;
    if (!monsterId) {
      sp.state.targetId = null;
      sp.state.isAttacking = false;
      return;
    }
    const mon = zone.monsters.get(monsterId);
    if (!mon || mon.hp <= 0) {
      sp.state.targetId = null;
      sp.state.isAttacking = false;
      return;
    }
    sp.state.targetId = monsterId;
    sp.state.isAttacking = true;
    const cls = CLASS_DEFS[sp.state.classId];
    if (chebyshevDistance(sp.state.x, sp.state.y, mon.x, mon.y) > cls.attackRange) {
      sp.path = findPath(zone.map, sp.state.x, sp.state.y, mon.x, mon.y);
    } else {
      sp.path = [];
    }
  }

  private handleCastSpell(sp: ServerPlayer, spellId: string, nowMs: number): void {
    const spell = SPELLS[spellId];
    if (!spell) return;
    if (spell.classId !== sp.state.classId) {
      sp.send({ type: 'toast', text: 'Your class cannot cast that spell.', tone: 'warning' });
      return;
    }
    if (sp.state.level < spell.unlockLevel) {
      sp.send({ type: 'toast', text: `Unlocks at Level ${spell.unlockLevel}.`, tone: 'warning' });
      return;
    }
    if (!sp.state.equippedSpells.includes(spellId)) {
      sp.send({ type: 'toast', text: 'Equip this spell in your Spellbook first.', tone: 'warning' });
      return;
    }

    const readyAt = sp.state.spellCooldowns[spellId] ?? 0;
    if (nowMs < readyAt) return;
    if (sp.state.mp < spell.mpCost) {
      sp.send({ type: 'toast', text: 'Not enough Mana! Use a Sapphire Potion.', tone: 'warning' });
      return;
    }

    const zone = this.getZoneForPlayer(sp);

    if (spell.kind === 'heal' || spell.kind === 'shield' || spell.kind === 'dash_buff') {
      sp.state.mp -= spell.mpCost;
      sp.state.spellCooldowns[spellId] = nowMs + spell.cooldownMs;

      const stats = computePlayerStats(sp.state, nowMs);
      if (spell.healAmount) {
        const heal = Math.round(spell.healAmount + stats.magicPower * 0.8 + sp.state.level * 5);
        sp.state.hp = Math.min(sp.state.maxHp, sp.state.hp + heal);
        this.emitEffect(zone.id, {
          kind: 'heal',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: sp.state.x,
          toY: sp.state.y,
          value: heal,
          text: `+${heal} HP`,
          color: spell.color,
          timestamp: nowMs
        });
      }
      if (spell.shieldAmount) {
        const shield = Math.round(spell.shieldAmount + stats.defense * 1.1 + stats.magicPower * 0.5);
        sp.state.shieldHp = Math.max(sp.state.shieldHp, shield);
        this.emitEffect(zone.id, {
          kind: 'aoe',
          fromX: sp.state.x,
          fromY: sp.state.y,
          toX: sp.state.x,
          toY: sp.state.y,
          radius: 1,
          text: `Ward +${shield}`,
          color: spell.color,
          timestamp: nowMs
        });
      }
      if (spell.buffDurationMs) {
        sp.state.buffs = sp.state.buffs.filter((b) => b.id !== spell.id && b.expiresAt > nowMs);
        sp.state.buffs.push({
          id: spell.id,
          name: spell.name,
          expiresAt: nowMs + spell.buffDurationMs,
          critBonus: spell.critBonus,
          defenseBonus: spell.kind === 'heal' ? 6 : undefined,
          attackBonus: spell.kind === 'dash_buff' ? 8 : undefined
        });
      }
      return;
    }

    if (spell.kind === 'taunt') {
      sp.state.mp -= spell.mpCost;
      sp.state.spellCooldowns[spellId] = nowMs + spell.cooldownMs;
      if (spell.shieldAmount) {
        sp.state.shieldHp = Math.max(sp.state.shieldHp, spell.shieldAmount + sp.state.level * 6);
      }
      this.emitEffect(zone.id, {
        kind: 'aoe',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        radius: spell.aoeRadius,
        text: 'TAUNT!',
        color: spell.color,
        timestamp: nowMs
      });
      for (const mon of zone.monsters.values()) {
        if (mon.hp <= 0 || mon.isTrainingDummy) continue;
        if (chebyshevDistance(sp.state.x, sp.state.y, mon.x, mon.y) <= spell.aoeRadius) {
          mon.targetPlayerId = sp.state.id;
          this.applyDamageToMonster(sp, zone, mon, spell.powerMultiplier, spell.critBonus ?? 0, spell.color, nowMs);
        }
      }
      return;
    }

    let target = sp.state.targetId ? zone.monsters.get(sp.state.targetId) : undefined;
    if (!target || target.hp <= 0) {
      let bestDist = Infinity;
      for (const mon of zone.monsters.values()) {
        if (mon.hp <= 0) continue;
        const d = chebyshevDistance(sp.state.x, sp.state.y, mon.x, mon.y);
        if (d <= spell.range && d < bestDist) {
          bestDist = d;
          target = mon;
        }
      }
    }

    if (!target || target.hp <= 0) {
      sp.send({ type: 'toast', text: 'Tap a monster in range to cast.', tone: 'info' });
      return;
    }

    const dist = chebyshevDistance(sp.state.x, sp.state.y, target.x, target.y);
    if (dist > spell.range) {
      sp.state.targetId = target.id;
      sp.state.isAttacking = true;
      sp.path = findPath(zone.map, sp.state.x, sp.state.y, target.x, target.y);
      sp.send({ type: 'toast', text: 'Moving into spell range...', tone: 'info' });
      return;
    }

    sp.state.targetId = target.id;
    sp.state.mp -= spell.mpCost;
    sp.state.spellCooldowns[spellId] = nowMs + spell.cooldownMs;
    sp.lastCombatAt = nowMs;

    if (spell.shieldAmount) {
      sp.state.shieldHp = Math.max(sp.state.shieldHp, spell.shieldAmount);
    }

    if (spell.kind === 'aoe') {
      const centerX = spell.range <= 1 ? sp.state.x : target.x;
      const centerY = spell.range <= 1 ? sp.state.y : target.y;
      this.emitEffect(zone.id, {
        kind: 'aoe',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: centerX,
        toY: centerY,
        radius: spell.aoeRadius,
        color: spell.color,
        timestamp: nowMs
      });
      for (const mon of zone.monsters.values()) {
        if (mon.hp <= 0) continue;
        if (chebyshevDistance(centerX, centerY, mon.x, mon.y) <= spell.aoeRadius) {
          this.applyDamageToMonster(sp, zone, mon, spell.powerMultiplier, spell.critBonus ?? 0, spell.color, nowMs);
        }
      }
    } else {
      this.emitEffect(zone.id, {
        kind: 'projectile',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: target.x,
        toY: target.y,
        color: spell.color,
        timestamp: nowMs
      });
      this.applyDamageToMonster(sp, zone, target, spell.powerMultiplier, spell.critBonus ?? 0, spell.color, nowMs);
    }
  }

  private applyDamageToMonster(
    sp: ServerPlayer,
    zone: ZoneRuntime,
    mon: ServerMonster,
    powerMultiplier: number,
    extraCrit: number,
    color: string,
    nowMs: number,
    isFallbackRanged = false
  ): void {
    if (mon.hp <= 0) return;
    const tpl = MONSTER_TEMPLATES[mon.templateId];
    const roll = rollPlayerDamage(sp.state, tpl.defense, {
      powerMultiplier,
      extraCritChance: extraCrit,
      isFallbackRanged,
      nowMs,
      rng: this.rng
    });

    sp.lastCombatAt = nowMs;
    sp.state.dir = this.directionToward(sp.state.x, sp.state.y, mon.x, mon.y);

    if (roll.missed) {
      this.emitEffect(zone.id, {
        kind: 'miss',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: mon.x,
        toY: mon.y,
        text: 'MISS',
        color: '#b5aea0',
        timestamp: nowMs
      });
      return;
    }

    mon.hp = Math.max(0, mon.hp - roll.damage);
    if (!mon.targetPlayerId && !mon.isTrainingDummy) {
      mon.targetPlayerId = sp.state.id;
    }

    this.emitEffect(zone.id, {
      kind: roll.isCrit ? 'crit' : 'damage',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: mon.x,
      toY: mon.y,
      value: roll.damage,
      text: roll.isCrit ? `${roll.damage}!` : `${roll.damage}`,
      color: roll.isCrit ? '#ffd54f' : color,
      timestamp: nowMs
    });

    const primarySkillKey = CLASS_DEFS[sp.state.classId].primarySkill;
    const skillXpGain = mon.isTrainingDummy ? 6 : Math.max(5, Math.round(4 + mon.level * 1.5));
    const leveledSkill = grantSkillXp(sp.state.skills[primarySkillKey], skillXpGain);
    sp.dirtySave = true;

    if (leveledSkill) {
      const label = `${primarySkillKey.toUpperCase()} Lv.${sp.state.skills[primarySkillKey].level}!`;
      this.emitEffect(zone.id, {
        kind: 'skillup',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        text: label,
        color: '#88e3ff',
        timestamp: nowMs
      });
      sp.send({ type: 'toast', text: `Skill Up: ${label}`, tone: 'success' });
    }

    if (mon.hp <= 0) {
      this.handleMonsterDeath(sp, zone, mon, nowMs);
    }
  }

  private handleMonsterDeath(killer: ServerPlayer, zone: ZoneRuntime, mon: ServerMonster, nowMs: number): void {
    const tpl = MONSTER_TEMPLATES[mon.templateId];
    mon.targetPlayerId = null;
    mon.telegraph = null;

    if (tpl.respawnMs > 0 && !zone.pq) {
      mon.respawnAt = nowMs + tpl.respawnMs;
    } else {
      zone.monsters.delete(mon.id);
    }

    for (const p of this.players.values()) {
      if (p.state.targetId === mon.id) {
        p.state.targetId = null;
        p.state.isAttacking = false;
      }
    }

    const recipients = this.getXpRecipients(killer, zone.id);
    const partyBonus = 1 + Math.max(0, recipients.length - 1) * 0.15;
    const xpEach = Math.max(1, Math.round((tpl.xpReward * partyBonus) / recipients.length));

    for (const member of recipients) {
      const { leveledUp } = grantCharacterXp(member.state, xpEach);
      member.dirtySave = true;
      if (leveledUp) {
        this.emitEffect(zone.id, {
          kind: 'levelup',
          fromX: member.state.x,
          fromY: member.state.y,
          toX: member.state.x,
          toY: member.state.y,
          text: `LEVEL ${member.state.level}!`,
          color: '#ffd54f',
          timestamp: nowMs
        });
        member.send({
          type: 'toast',
          text: `Level Up! You reached Level ${member.state.level}!`,
          tone: 'success'
        });
      }
    }

    const goldDrop = Math.round(tpl.goldMin + this.rng() * (tpl.goldMax - tpl.goldMin));
    if (goldDrop > 0) {
      this.spawnGroundLoot(zone, mon.x, mon.y, { gold: goldDrop, rarity: 'common', label: `${goldDrop} Gold` }, nowMs);
    }

    for (const entry of tpl.drops) {
      if (this.rng() <= entry.chance) {
        const itemTpl = ITEM_TEMPLATES[entry.templateId];
        if (!itemTpl) continue;
        const rarity =
          itemTpl.kind === 'equipment'
            ? rollRarity(this.rng, entry.minRarity ?? 'common', entry.luckBoost ?? 0)
            : entry.templateId === 'safe_charm'
              ? 'rare'
              : entry.templateId === 'starlight_stone'
                ? 'uncommon'
                : 'common';
        const instance = createItemInstance(entry.templateId, {
          id: generateId(),
          rarity,
          rng: this.rng
        });
        this.spawnGroundLoot(
          zone,
          mon.x,
          mon.y,
          {
            item: instance,
            rarity: instance.rarity,
            label: instance.kind === 'equipment' ? `[${RARITY_TABLE[instance.rarity].label}] ${instance.name}` : instance.name
          },
          nowMs
        );
      }
    }

    if (zone.pq && !zone.pq.completed && !zone.pq.failed) {
      const stage = zone.pq.def.stages[zone.pq.stageIndex];
      if (stage.kind === 'kill_count') {
        zone.pq.progress += 1;
        if (zone.pq.progress >= stage.goal) {
          this.advancePqStage(zone, nowMs);
        }
      } else if (stage.kind === 'defeat_boss' && mon.isBoss) {
        zone.pq.progress = 1;
        this.completePq(zone, nowMs);
      }
    }
  }

  private getXpRecipients(killer: ServerPlayer, zoneId: string): ServerPlayer[] {
    if (!killer.state.partyId) return [killer];
    const party = this.parties.get(killer.state.partyId);
    if (!party) return [killer];
    const members: ServerPlayer[] = [];
    for (const m of party.members) {
      const p = this.players.get(m.id);
      if (p && p.state.zoneId === zoneId) {
        members.push(p);
      }
    }
    return members.length > 0 ? members : [killer];
  }

  private spawnGroundLoot(
    zone: ZoneRuntime,
    x: number,
    y: number,
    payload: { item?: ItemInstance; gold?: number; rarity: GroundLoot['rarity']; label: string },
    nowMs: number
  ): void {
    const id = `loot_${generateId().slice(0, 8)}`;
    zone.loot.set(id, {
      id,
      x,
      y,
      item: payload.item,
      gold: payload.gold,
      rarity: payload.rarity,
      label: payload.label,
      expiresAt: nowMs + LOOT_TTL_MS
    });
  }

  private tryAutoPickupAdjacent(sp: ServerPlayer, zone: ZoneRuntime): void {
    for (const loot of zone.loot.values()) {
      if (chebyshevDistance(sp.state.x, sp.state.y, loot.x, loot.y) <= 1) {
        this.collectLoot(sp, zone, loot);
      }
    }
  }

  private handlePickupLoot(sp: ServerPlayer, lootId?: string): void {
    const zone = this.getZoneForPlayer(sp);
    if (lootId) {
      const loot = zone.loot.get(lootId);
      if (!loot) return;
      if (chebyshevDistance(sp.state.x, sp.state.y, loot.x, loot.y) <= 2) {
        this.collectLoot(sp, zone, loot);
      } else {
        sp.pendingInteraction = { kind: 'loot', id: lootId };
        sp.path = findPath(zone.map, sp.state.x, sp.state.y, loot.x, loot.y);
      }
      return;
    }

    for (const loot of zone.loot.values()) {
      if (chebyshevDistance(sp.state.x, sp.state.y, loot.x, loot.y) <= 2) {
        this.collectLoot(sp, zone, loot);
      }
    }
  }

  private collectLoot(sp: ServerPlayer, zone: ZoneRuntime, loot: GroundLoot): void {
    if (loot.gold) {
      sp.state.gold += loot.gold;
      zone.loot.delete(loot.id);
      sp.dirtySave = true;
      this.emitEffect(zone.id, {
        kind: 'loot',
        fromX: loot.x,
        fromY: loot.y,
        toX: sp.state.x,
        toY: sp.state.y,
        text: `+${loot.gold}g`,
        color: '#ffd54f',
        timestamp: Date.now()
      });
      return;
    }

    if (loot.item) {
      const added = this.addItemToInventory(sp.state, loot.item);
      if (!added) {
        sp.send({ type: 'toast', text: 'Inventory full! Sell or use items first.', tone: 'warning' });
        return;
      }
      zone.loot.delete(loot.id);
      sp.dirtySave = true;
      const color = RARITY_TABLE[loot.item.rarity].color;
      this.emitEffect(zone.id, {
        kind: 'loot',
        fromX: loot.x,
        fromY: loot.y,
        toX: sp.state.x,
        toY: sp.state.y,
        text: loot.item.name,
        color,
        timestamp: Date.now()
      });
      if (loot.item.rarity === 'rare' || loot.item.rarity === 'epic' || loot.item.rarity === 'mythic') {
        sp.send({
          type: 'toast',
          text: `Looted ${RARITY_TABLE[loot.item.rarity].label} ${loot.item.name}!`,
          tone: 'success'
        });
      }
    }
  }

  private addItemToInventory(player: PlayerState, item: ItemInstance): boolean {
    const tpl = ITEM_TEMPLATES[item.templateId];
    if (tpl?.stackable) {
      const existing = player.inventory.find((i) => i.templateId === item.templateId);
      if (existing) {
        existing.quantity += item.quantity;
        return true;
      }
    }
    if (player.inventory.length >= MAX_INVENTORY_SIZE) {
      return false;
    }
    player.inventory.push(item);
    return true;
  }

  private consumeMaterial(player: PlayerState, templateId: string, amount: number): boolean {
    const item = player.inventory.find((i) => i.templateId === templateId && i.quantity >= amount);
    if (!item) return false;
    item.quantity -= amount;
    if (item.quantity <= 0) {
      player.inventory = player.inventory.filter((i) => i.id !== item.id);
    }
    return true;
  }

  private handleUseItem(sp: ServerPlayer, itemId: string, nowMs: number): void {
    const item = sp.state.inventory.find((i) => i.id === itemId || i.templateId === itemId);
    if (!item || item.kind !== 'consumable') return;
    const tpl = ITEM_TEMPLATES[item.templateId];
    if (!tpl) return;

    const zone = this.getZoneForPlayer(sp);
    if (tpl.healHp) {
      const amount = Math.round(tpl.healHp + sp.state.level * 8);
      sp.state.hp = Math.min(sp.state.maxHp, sp.state.hp + amount);
      this.emitEffect(zone.id, {
        kind: 'heal',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        value: amount,
        text: `+${amount} HP`,
        color: '#6ee787',
        timestamp: nowMs
      });
    }
    if (tpl.healMp) {
      const amount = Math.round(tpl.healMp + sp.state.level * 6);
      sp.state.mp = Math.min(sp.state.maxMp, sp.state.mp + amount);
      this.emitEffect(zone.id, {
        kind: 'heal',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        value: amount,
        text: `+${amount} MP`,
        color: '#63b3ed',
        timestamp: nowMs
      });
    }

    item.quantity -= 1;
    if (item.quantity <= 0) {
      sp.state.inventory = sp.state.inventory.filter((i) => i.id !== item.id);
    }
    sp.dirtySave = true;
  }

  private handleEquipItem(sp: ServerPlayer, itemId: string, nowMs: number): void {
    const idx = sp.state.inventory.findIndex((i) => i.id === itemId);
    if (idx === -1) return;
    const item = sp.state.inventory[idx];
    if (item.kind !== 'equipment' || !item.slot) return;

    if (item.classRestriction && item.classRestriction !== sp.state.classId) {
      sp.send({
        type: 'toast',
        text: `Only ${CLASS_DEFS[item.classRestriction].name}s can equip ${item.name}.`,
        tone: 'warning'
      });
      return;
    }
    if (sp.state.level < item.minLevel) {
      sp.send({ type: 'toast', text: `Requires Level ${item.minLevel}.`, tone: 'warning' });
      return;
    }

    const previous = sp.state.equipment[item.slot];
    sp.state.inventory.splice(idx, 1);
    if (previous) {
      sp.state.inventory.push(previous);
    }
    sp.state.equipment[item.slot] = item;
    this.recomputeVitals(sp.state, nowMs);
    sp.dirtySave = true;
    sp.send({
      type: 'toast',
      text: `Equipped ${item.name}${item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}.`,
      tone: 'info'
    });
  }

  private handleUnequipSlot(sp: ServerPlayer, slot: EquipSlot, nowMs: number): void {
    const equipped = sp.state.equipment[slot];
    if (!equipped) return;
    if (sp.state.inventory.length >= MAX_INVENTORY_SIZE) {
      sp.send({ type: 'toast', text: 'Inventory is full.', tone: 'warning' });
      return;
    }
    delete sp.state.equipment[slot];
    sp.state.inventory.push(equipped);
    this.recomputeVitals(sp.state, nowMs);
    sp.dirtySave = true;
  }

  private handleSellItem(sp: ServerPlayer, itemId: string): void {
    const idx = sp.state.inventory.findIndex((i) => i.id === itemId);
    if (idx === -1) return;
    const item = sp.state.inventory[idx];
    const value = Math.max(1, item.sellValue + item.upgradeLevel * 15);
    if (item.quantity > 1) {
      item.quantity -= 1;
    } else {
      sp.state.inventory.splice(idx, 1);
    }
    sp.state.gold += value;
    sp.dirtySave = true;
    sp.send({ type: 'toast', text: `Sold ${item.name} for ${value}g.`, tone: 'info' });
  }

  private handleBuyItem(sp: ServerPlayer, templateId: string): void {
    const offer = MERCHANT_STOCK.find((m) => m.templateId === templateId);
    if (!offer) return;
    if (sp.state.gold < offer.price) {
      sp.send({ type: 'toast', text: `Need ${offer.price}g to purchase.`, tone: 'warning' });
      return;
    }
    const inst = createItemInstance(templateId, { id: generateId(), rarity: 'common', rng: this.rng });
    if (!this.addItemToInventory(sp.state, inst)) {
      sp.send({ type: 'toast', text: 'Inventory full!', tone: 'warning' });
      return;
    }
    sp.state.gold -= offer.price;
    sp.dirtySave = true;
    sp.send({ type: 'toast', text: `Bought ${inst.name} for ${offer.price}g.`, tone: 'success' });
  }

  private findItemAnywhere(player: PlayerState, itemId: string): ItemInstance | null {
    for (const eq of Object.values(player.equipment)) {
      if (eq && eq.id === itemId) return eq;
    }
    return player.inventory.find((i) => i.id === itemId) ?? null;
  }

  private handleUpgradeItem(sp: ServerPlayer, itemId: string, useSafeCharm: boolean, nowMs: number): void {
    const item = this.findItemAnywhere(sp.state, itemId);
    if (!item || item.kind !== 'equipment') {
      sp.send({ type: 'toast', text: 'Select an equipment piece to upgrade.', tone: 'warning' });
      return;
    }

    const tier = getUpgradeTier(item.upgradeLevel);
    if (!tier) {
      sp.send({ type: 'toast', text: `${item.name} is already maxed at +${item.upgradeLevel}!`, tone: 'info' });
      return;
    }

    if (sp.state.gold < tier.goldCost) {
      sp.send({ type: 'toast', text: `Need ${tier.goldCost}g to upgrade.`, tone: 'warning' });
      return;
    }
    const stones = sp.state.inventory.find((i) => i.templateId === 'starlight_stone');
    if (!stones || stones.quantity < tier.stoneCost) {
      sp.send({ type: 'toast', text: `Need ${tier.stoneCost} Starlight Stone(s).`, tone: 'warning' });
      return;
    }

    let charmUsed = false;
    if (useSafeCharm && tier.downgradeOnFail) {
      const charm = sp.state.inventory.find((i) => i.templateId === 'safe_charm');
      if (!charm || charm.quantity < 1) {
        sp.send({ type: 'toast', text: 'No Warding Charm in inventory.', tone: 'warning' });
        return;
      }
      this.consumeMaterial(sp.state, 'safe_charm', 1);
      charmUsed = true;
    }

    sp.state.gold -= tier.goldCost;
    this.consumeMaterial(sp.state, 'starlight_stone', tier.stoneCost);

    const oldLevel = item.upgradeLevel;
    const roll = this.rng();
    const success = roll <= tier.successRate;
    let downgraded = false;

    if (success) {
      item.upgradeLevel += 1;
    } else if (tier.downgradeOnFail && !charmUsed && item.upgradeLevel > 0) {
      item.upgradeLevel -= 1;
      downgraded = true;
    }

    this.recomputeVitals(sp.state, nowMs);
    sp.dirtySave = true;

    const result: UpgradeResult = {
      success,
      itemId: item.id,
      itemName: item.name,
      oldLevel,
      newLevel: item.upgradeLevel,
      downgraded,
      protected: !success && charmUsed,
      message: success
        ? `Forge Success! ${item.name} is now +${item.upgradeLevel}!`
        : charmUsed
          ? `Forge Failed — Warding Charm protected ${item.name} at +${item.upgradeLevel}.`
          : downgraded
            ? `Forge Failed! ${item.name} slipped to +${item.upgradeLevel}.`
            : `Forge Failed — ${item.name} stayed at +${item.upgradeLevel}.`
    };

    sp.send({ type: 'upgrade_result', result });
    this.emitEffect(sp.state.zoneId, {
      kind: 'upgrade',
      fromX: sp.state.x,
      fromY: sp.state.y,
      toX: sp.state.x,
      toY: sp.state.y,
      text: success ? `+${item.upgradeLevel}!` : 'CLANG!',
      color: success ? '#ffd54f' : '#e07a5f',
      timestamp: nowMs
    });
  }

  private handleSetSpells(sp: ServerPlayer, spellIds: string[]): void {
    const valid = spellIds
      .filter((id, idx, arr) => arr.indexOf(id) === idx)
      .filter((id) => {
        const s = SPELLS[id];
        return s && s.classId === sp.state.classId && sp.state.level >= s.unlockLevel;
      })
      .slice(0, 3);

    if (valid.length === 0) return;
    sp.state.equippedSpells = valid;
    sp.dirtySave = true;
    sp.send({ type: 'toast', text: 'Updated your 3-spell combat bar.', tone: 'success' });
  }

  private handleInteractNpc(sp: ServerPlayer, npcId: string, nowMs: number): void {
    const zone = this.getZoneForPlayer(sp);
    const npc = zone.map.npcs.find((n) => n.id === npcId);
    if (!npc) return;

    if (chebyshevDistance(sp.state.x, sp.state.y, npc.x, npc.y) <= 2) {
      this.executeNpcInteraction(sp, npc, nowMs);
    } else {
      sp.pendingInteraction = { kind: 'npc', id: npc.id };
      sp.path = findPath(zone.map, sp.state.x, sp.state.y, npc.x, npc.y);
    }
  }

  private executeNpcInteraction(sp: ServerPlayer, npc: NpcState, nowMs: number): void {
    if (npc.role === 'healer') {
      sp.state.hp = sp.state.maxHp;
      sp.state.mp = sp.state.maxMp;
      this.emitEffect(sp.state.zoneId, {
        kind: 'heal',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        text: 'FULL RESTORE',
        color: '#6ee787',
        timestamp: nowMs
      });
      sp.send({ type: 'toast', text: `${npc.name}: Your HP & MP are fully restored!`, tone: 'success' });
      return;
    }
    sp.send({ type: 'npc_open', npc });
  }

  private handleInteractObelisk(sp: ServerPlayer, obeliskId: string, nowMs: number): void {
    const zone = this.getZoneForPlayer(sp);
    const obelisk = zone.obelisks.find((o) => o.id === obeliskId);
    if (!obelisk || obelisk.activated) return;

    if (chebyshevDistance(sp.state.x, sp.state.y, obelisk.x, obelisk.y) <= 2) {
      this.executeObeliskInteraction(sp, zone, obelisk, nowMs);
    } else {
      sp.pendingInteraction = { kind: 'obelisk', id: obelisk.id };
      sp.path = findPath(zone.map, sp.state.x, sp.state.y, obelisk.x, obelisk.y);
    }
  }

  private executeObeliskInteraction(sp: ServerPlayer, zone: ZoneRuntime, obelisk: ObeliskState, nowMs: number): void {
    if (!zone.pq || zone.pq.completed || zone.pq.failed) return;
    const stage = zone.pq.def.stages[zone.pq.stageIndex];
    if (stage.kind !== 'activate_obelisks') {
      sp.send({ type: 'toast', text: 'Clear Stage 1 guards before attuning the Obelisks!', tone: 'info' });
      return;
    }
    if (obelisk.activated) return;

    obelisk.activated = true;
    zone.pq.progress = zone.obelisks.filter((o) => o.activated).length;

    this.emitEffect(zone.id, {
      kind: 'aoe',
      fromX: obelisk.x,
      fromY: obelisk.y,
      toX: obelisk.x,
      toY: obelisk.y,
      radius: 2,
      text: 'ATTUNED!',
      color: '#5ec8f2',
      timestamp: nowMs
    });

    this.broadcastZoneToast(zone.id, `${sp.state.name} attuned ${obelisk.label} (${zone.pq.progress}/${stage.goal})!`, 'success');

    if (zone.pq.progress >= stage.goal) {
      this.advancePqStage(zone, nowMs);
    }
  }

  private handleUsePortal(sp: ServerPlayer, portalId: string): void {
    const zone = this.getZoneForPlayer(sp);
    const portal = zone.map.portals.find((p) => p.id === portalId);
    if (!portal) return;

    if (chebyshevDistance(sp.state.x, sp.state.y, portal.x, portal.y) <= 2) {
      this.teleportPlayer(sp, portal.targetZoneId, portal.targetX, portal.targetY);
    } else {
      sp.pendingInteraction = { kind: 'portal', id: portal.id };
      sp.path = findPath(zone.map, sp.state.x, sp.state.y, portal.x, portal.y);
    }
  }

  private checkPortalStep(sp: ServerPlayer, zone: ZoneRuntime, nowMs = Date.now()): void {
    if (nowMs - sp.lastTeleportAt < 750) return;
    const portal = zone.map.portals.find(
      (p) => !p.locked && Math.hypot(p.x - sp.state.x, p.y - sp.state.y) <= 0.58
    );
    if (portal) {
      this.teleportPlayer(sp, portal.targetZoneId, portal.targetX, portal.targetY, nowMs);
    }
  }

  private teleportPlayer(
    sp: ServerPlayer,
    targetZoneId: string,
    x: number,
    y: number,
    nowMs = Date.now()
  ): void {
    const targetZone = this.zones.get(targetZoneId);
    if (!targetZone) return;

    sp.state.zoneId = targetZone.id;
    sp.state.x = x;
    sp.state.y = y;
    sp.state.targetId = null;
    sp.state.isAttacking = false;
    sp.path = [];
    sp.stickVx = 0;
    sp.stickVy = 0;
    sp.lastTeleportAt = nowMs;
    sp.pendingInteraction = null;
    sp.dirtySave = true;

    sp.send({
      type: 'zone_change',
      map: targetZone.map,
      player: structuredClone(sp.state)
    });
    this.sendZoneSnapshotToPlayer(sp, nowMs);
  }

  private handlePartyCreate(sp: ServerPlayer, rawName?: string): void {
    this.leavePartyInternal(sp);
    const id = `pty_${generateId().slice(0, 6)}`;
    const name = rawName?.trim().slice(0, 22) || `${sp.state.name}'s Party`;
    const party: PartyState = {
      id,
      name,
      leaderId: sp.state.id,
      members: [this.toPartySummary(sp.state)]
    };
    this.parties.set(id, party);
    sp.state.partyId = id;
    sp.send({ type: 'toast', text: `Created party "${name}".`, tone: 'success' });
  }

  private handlePartyJoin(sp: ServerPlayer, partyId: string): void {
    const party = this.parties.get(partyId);
    if (!party) {
      sp.send({ type: 'toast', text: 'Party no longer exists.', tone: 'warning' });
      return;
    }
    if (party.members.length >= 4) {
      sp.send({ type: 'toast', text: 'Party is full (4/4).', tone: 'warning' });
      return;
    }
    this.leavePartyInternal(sp);
    sp.state.partyId = party.id;
    party.members.push(this.toPartySummary(sp.state));
    sp.send({ type: 'toast', text: `Joined ${party.name}!`, tone: 'success' });
  }

  private leavePartyInternal(sp: ServerPlayer): void {
    if (!sp.state.partyId) return;
    const party = this.parties.get(sp.state.partyId);
    sp.state.partyId = null;
    if (!party) return;
    party.members = party.members.filter((m) => m.id !== sp.state.id);
    if (party.members.length === 0) {
      this.parties.delete(party.id);
    } else if (party.leaderId === sp.state.id) {
      party.leaderId = party.members[0].id;
    }
  }

  private handlePqEnter(sp: ServerPlayer, pqId: string, nowMs: number): void {
    const def = PQ_DEFINITIONS[pqId];
    if (!def) {
      sp.send({ type: 'toast', text: 'Unknown Party Quest.', tone: 'warning' });
      return;
    }
    if (sp.state.level < def.minLevel) {
      sp.send({ type: 'toast', text: `Requires Level ${def.minLevel} to enter ${def.name}.`, tone: 'warning' });
      return;
    }

    const participants: ServerPlayer[] = [];
    if (sp.state.partyId) {
      const party = this.parties.get(sp.state.partyId);
      if (party && party.leaderId !== sp.state.id) {
        sp.send({ type: 'toast', text: 'Only the Party Leader can start a Party Quest!', tone: 'warning' });
        return;
      }
      if (party) {
        for (const m of party.members) {
          const memberSp = this.players.get(m.id);
          if (memberSp) participants.push(memberSp);
        }
      }
    }
    if (participants.length === 0) {
      participants.push(sp);
    }

    const instanceId = `pq_${pqId}_${generateId().slice(0, 6)}`;
    const bp = createPqMapTemplate(def.mapTemplateId, instanceId);
    const runtime: ZoneRuntime = {
      id: instanceId,
      map: bp.map,
      monsters: new Map(),
      loot: new Map(),
      obelisks: structuredClone(bp.map.obelisks ?? []),
      pq: {
        def,
        instanceId,
        partyId: sp.state.partyId,
        ownerPlayerId: sp.state.id,
        stageIndex: 0,
        progress: 0,
        expiresAt: nowMs + def.durationMs,
        completed: false,
        failed: false,
        returnAt: null
      }
    };

    for (const spawn of def.stages[0].spawns) {
      this.spawnMonsterInZone(runtime, spawn.templateId, spawn.x, spawn.y);
    }

    this.zones.set(instanceId, runtime);

    for (let i = 0; i < participants.length; i++) {
      const member = participants[i];
      const offsetX = (i % 2 === 0 ? -1 : 1) * Math.floor((i + 1) / 2);
      this.teleportPlayer(
        member,
        instanceId,
        Math.max(2, Math.min(bp.map.width - 3, bp.map.spawnX + offsetX)),
        bp.map.spawnY
      );
      member.send({
        type: 'toast',
        text: `Entered ${def.name} — ${def.stages[0].title}!`,
        tone: 'info'
      });
    }
  }

  private handlePqLeave(sp: ServerPlayer): void {
    const zone = this.getZoneForPlayer(sp);
    if (!zone.pq) return;
    const town = OVERWORLD_BLUEPRINTS.valenhold.map;
    this.teleportPlayer(sp, 'valenhold', town.spawnX, 5);
    sp.send({ type: 'toast', text: 'Returned to Valenhold Haven.', tone: 'info' });
  }

  private advancePqStage(zone: ZoneRuntime, nowMs: number): void {
    if (!zone.pq) return;
    zone.pq.stageIndex += 1;
    zone.pq.progress = 0;
    const nextStage = zone.pq.def.stages[zone.pq.stageIndex];
    if (!nextStage) {
      this.completePq(zone, nowMs);
      return;
    }

    for (const sp of nextStage.spawns) {
      this.spawnMonsterInZone(zone, sp.templateId, sp.x, sp.y);
    }

    this.broadcastZoneToast(zone.id, `${nextStage.title}: ${nextStage.objectiveText}`, 'success');
    this.broadcastChat({
      id: generateId(),
      channel: 'system',
      sender: zone.pq.def.name,
      text: `${nextStage.title} unlocked! ${nextStage.objectiveText}`,
      timestamp: nowMs
    });
  }

  private completePq(zone: ZoneRuntime, nowMs: number): void {
    if (!zone.pq || zone.pq.completed) return;
    zone.pq.completed = true;
    zone.pq.returnAt = nowMs + 18_000;

    const relicPool = ['moonlit_claymore', 'archlich_scepter', 'eclipse_warbow', 'warden_plate', 'crown_of_embers', 'signet_of_lutik'];

    for (const sp of this.players.values()) {
      if (sp.state.zoneId !== zone.id) continue;

      const { leveledUp } = grantCharacterXp(sp.state, zone.pq.def.rewardXp);
      sp.state.gold += zone.pq.def.rewardGold;
      this.addItemToInventory(
        sp.state,
        createItemInstance('starlight_stone', { id: generateId(), quantity: zone.pq.def.rewardStones })
      );

      const classWeapon =
        sp.state.classId === 'knight'
          ? 'moonlit_claymore'
          : sp.state.classId === 'wizard'
            ? 'archlich_scepter'
            : 'eclipse_warbow';
      const chosenTemplate = this.rng() < 0.55 ? classWeapon : relicPool[Math.floor(this.rng() * relicPool.length)];
      const relicRarity = rollRarity(this.rng, zone.pq.def.guaranteedMinRarity, 0.9);
      const relic = createItemInstance(chosenTemplate, { id: generateId(), rarity: relicRarity, rng: this.rng });
      this.addItemToInventory(sp.state, relic);
      sp.dirtySave = true;

      this.emitEffect(zone.id, {
        kind: 'levelup',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        text: 'PQ CLEAR!',
        color: '#ffd54f',
        timestamp: nowMs
      });

      sp.send({
        type: 'toast',
        text: `PQ Clear! +${zone.pq.def.rewardXp} XP, +${zone.pq.def.rewardGold}g, +${zone.pq.def.rewardStones} Stones & ${RARITY_TABLE[relicRarity].label} ${relic.name}!`,
        tone: 'success'
      });

      if (leveledUp) {
        sp.send({ type: 'toast', text: `Level Up! Now Level ${sp.state.level}!`, tone: 'success' });
      }
    }
  }

  private handleChat(sp: ServerPlayer, channel: 'global' | 'party', rawText: string, nowMs: number): void {
    const text = rawText.trim().slice(0, 180);
    if (!text) return;

    const msg: ChatMessage = {
      id: generateId(),
      channel,
      sender: sp.state.name,
      text,
      timestamp: nowMs
    };

    if (channel === 'party' && sp.state.partyId) {
      const party = this.parties.get(sp.state.partyId);
      if (!party) return;
      for (const m of party.members) {
        this.players.get(m.id)?.send({ type: 'chat', message: msg });
      }
      return;
    }

    this.broadcastChat(msg);
  }

  private broadcastChat(message: ChatMessage): void {
    for (const sp of this.players.values()) {
      sp.send({ type: 'chat', message });
    }
  }

  private broadcastZoneToast(zoneId: string, text: string, tone: 'info' | 'success' | 'warning' | 'danger'): void {
    for (const sp of this.players.values()) {
      if (sp.state.zoneId === zoneId) {
        sp.send({ type: 'toast', text, tone });
      }
    }
  }

  private recomputeVitals(player: PlayerState, nowMs: number): void {
    const derived = computePlayerStats(player, nowMs);
    player.maxHp = derived.maxHp;
    player.maxMp = derived.maxMp;
    player.hp = Math.min(player.hp, player.maxHp);
    player.mp = Math.min(player.mp, player.maxMp);
  }

  private directionToward(ax: number, ay: number, bx: number, by: number): Direction {
    const dx = bx - ax;
    const dy = by - ay;
    if (Math.abs(dx) >= Math.abs(dy)) {
      return dx < 0 ? 'left' : 'right';
    }
    return dy < 0 ? 'up' : 'down';
  }

  private toPartySummary(p: PlayerState) {
    return {
      id: p.id,
      name: p.name,
      classId: p.classId,
      level: p.level,
      hp: p.hp,
      maxHp: p.maxHp,
      zoneId: p.zoneId
    };
  }

  private listParties(): PartyState[] {
    for (const party of this.parties.values()) {
      party.members = party.members
        .map((m) => {
          const online = this.players.get(m.id);
          return online ? this.toPartySummary(online.state) : null;
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);
    }
    return Array.from(this.parties.values());
  }

  tick(nowMs = Date.now()): void {
    const dtSec =
      this.lastTickMs === 0
        ? 0.05
        : Math.min(0.25, Math.max(0.005, (nowMs - this.lastTickMs) / 1000));
    this.lastTickMs = nowMs;

    for (const sp of this.players.values()) {
      const zone = this.getZoneForPlayer(sp);
      this.tickPlayer(sp, zone, nowMs, dtSec);
    }

    for (const zone of Array.from(this.zones.values())) {
      this.tickZone(zone, nowMs);
    }

    const parties = this.listParties();
    for (const sp of this.players.values()) {
      this.sendZoneSnapshotToPlayer(sp, nowMs, parties);
      const events = this.pendingZoneEffects.get(sp.state.zoneId);
      if (events && events.length > 0) {
        sp.send({ type: 'effects', events });
      }
    }
    this.pendingZoneEffects.clear();
  }

  private tickPlayer(sp: ServerPlayer, zone: ZoneRuntime, nowMs: number, dtSec: number): void {
    if (sp.state.buffs.length > 0) {
      sp.state.buffs = sp.state.buffs.filter((b) => b.expiresAt > nowMs);
    }

    const stickActive = Math.hypot(sp.stickVx, sp.stickVy) >= 0.05;
    if (stickActive) {
      const moved = moveContinuous(
        zone.map,
        sp.state.x,
        sp.state.y,
        sp.stickVx,
        sp.stickVy,
        dtSec,
        PLAYER_SPEED_TILES_PER_SEC
      );
      sp.state.x = moved.x;
      sp.state.y = moved.y;
      sp.lastMoveAt = nowMs;
      sp.lastManualMoveAt = nowMs;
      this.tryAutoPickupAdjacent(sp, zone);
      this.checkPortalStep(sp, zone, nowMs);
    } else if (sp.path.length > 0) {
      // Smooth continuous path following (for tapping distant monsters/NPCs/portals)
      let remaining = PLAYER_SPEED_TILES_PER_SEC * dtSec;
      while (remaining > 0 && sp.path.length > 0) {
        const next = sp.path[0];
        const dx = next.x - sp.state.x;
        const dy = next.y - sp.state.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= 0.02) {
          sp.state.x = next.x;
          sp.state.y = next.y;
          sp.path.shift();
          continue;
        }
        sp.state.dir = this.directionToward(sp.state.x, sp.state.y, next.x, next.y);
        if (dist <= remaining) {
          sp.state.x = next.x;
          sp.state.y = next.y;
          remaining -= dist;
          sp.path.shift();
        } else {
          sp.state.x += (dx / dist) * remaining;
          sp.state.y += (dy / dist) * remaining;
          remaining = 0;
        }
      }
      sp.lastMoveAt = nowMs;
      this.tryAutoPickupAdjacent(sp, zone);
      if (sp.path.length === 0) {
        this.checkPortalStep(sp, zone, nowMs);
      }
    }

    if (sp.pendingInteraction) {
      const pi = sp.pendingInteraction;
      if (pi.kind === 'npc') {
        const npc = zone.map.npcs.find((n) => n.id === pi.id);
        if (npc && chebyshevDistance(sp.state.x, sp.state.y, npc.x, npc.y) <= 2) {
          sp.pendingInteraction = null;
          sp.path = [];
          this.executeNpcInteraction(sp, npc, nowMs);
        }
      } else if (pi.kind === 'obelisk') {
        const ob = zone.obelisks.find((o) => o.id === pi.id);
        if (ob && chebyshevDistance(sp.state.x, sp.state.y, ob.x, ob.y) <= 2) {
          sp.pendingInteraction = null;
          sp.path = [];
          this.executeObeliskInteraction(sp, zone, ob, nowMs);
        }
      } else if (pi.kind === 'portal') {
        const portal = zone.map.portals.find((p) => p.id === pi.id);
        if (portal && chebyshevDistance(sp.state.x, sp.state.y, portal.x, portal.y) <= 2) {
          sp.pendingInteraction = null;
          sp.path = [];
          this.teleportPlayer(sp, portal.targetZoneId, portal.targetX, portal.targetY, nowMs);
          return;
        }
      } else if (pi.kind === 'loot') {
        const loot = zone.loot.get(pi.id);
        if (!loot) {
          sp.pendingInteraction = null;
        } else if (chebyshevDistance(sp.state.x, sp.state.y, loot.x, loot.y) <= 2) {
          sp.pendingInteraction = null;
          sp.path = [];
          this.collectLoot(sp, zone, loot);
        }
      }
    }

    if (sp.state.targetId) {
      const mon = zone.monsters.get(sp.state.targetId);
      if (!mon || mon.hp <= 0) {
        sp.state.targetId = null;
        sp.state.isAttacking = false;
      } else {
        const cls = CLASS_DEFS[sp.state.classId];
        const stats = computePlayerStats(sp.state, nowMs);
        const dist = chebyshevDistance(sp.state.x, sp.state.y, mon.x, mon.y);

        const isManuallySteering = stickActive || nowMs - sp.lastManualMoveAt < 650;
        if (!isManuallySteering) {
          if (dist > cls.attackRange && sp.path.length === 0) {
            sp.path = findPath(zone.map, sp.state.x, sp.state.y, mon.x, mon.y);
          } else if (dist <= cls.attackRange) {
            sp.path = [];
          }
        }

        if (nowMs - sp.state.lastAttackAt >= stats.attackCooldownMs) {
          if (dist <= cls.attackRange) {
            sp.state.lastAttackAt = nowMs;
            sp.state.isAttacking = true;
            if (cls.attackRange > 1) {
              this.emitEffect(zone.id, {
                kind: 'projectile',
                fromX: sp.state.x,
                fromY: sp.state.y,
                toX: mon.x,
                toY: mon.y,
                color: cls.accentColor,
                timestamp: nowMs
              });
            }
            this.applyDamageToMonster(sp, zone, mon, 1, 0, '#f5efe6', nowMs, false);
          } else if (dist <= cls.fallbackRangedRange) {
            sp.state.lastAttackAt = nowMs;
            this.emitEffect(zone.id, {
              kind: 'projectile',
              fromX: sp.state.x,
              fromY: sp.state.y,
              toX: mon.x,
              toY: mon.y,
              color: '#d4c9b8',
              timestamp: nowMs
            });
            this.applyDamageToMonster(sp, zone, mon, 1, 0, '#d4c9b8', nowMs, true);
          }
        }
      }
    }

    if (nowMs - sp.lastRegenAt >= 2000) {
      sp.lastRegenAt = nowMs;
      const inSafe = zone.map.isSafeZone;
      const outOfCombat = nowMs - sp.lastCombatAt > 4500;
      if (inSafe || outOfCombat) {
        const hpTick = inSafe ? Math.ceil(sp.state.maxHp * 0.14) : Math.ceil(sp.state.maxHp * 0.04);
        const mpTick = inSafe ? Math.ceil(sp.state.maxMp * 0.18) : Math.ceil(sp.state.maxMp * 0.07);
        sp.state.hp = Math.min(sp.state.maxHp, sp.state.hp + hpTick);
        sp.state.mp = Math.min(sp.state.maxMp, sp.state.mp + mpTick);
      }
    }
  }

  private tickZone(zone: ZoneRuntime, nowMs: number): void {
    const zonePlayers: ServerPlayer[] = [];
    for (const sp of this.players.values()) {
      if (sp.state.zoneId === zone.id) zonePlayers.push(sp);
    }

    for (const [id, loot] of zone.loot.entries()) {
      if (loot.expiresAt <= nowMs) {
        zone.loot.delete(id);
      }
    }

    if (zone.pq) {
      if (!zone.pq.completed && !zone.pq.failed && nowMs >= zone.pq.expiresAt) {
        zone.pq.failed = true;
        zone.pq.returnAt = nowMs + 4000;
        this.broadcastZoneToast(zone.id, 'Time expired! Returning to Valenhold...', 'danger');
      }
      if (zone.pq.returnAt && nowMs >= zone.pq.returnAt) {
        const town = OVERWORLD_BLUEPRINTS.valenhold.map;
        for (const sp of zonePlayers) {
          this.teleportPlayer(sp, 'valenhold', town.spawnX, 5);
        }
        this.zones.delete(zone.id);
        return;
      }
      if (zonePlayers.length === 0 && nowMs - (zone.pq.expiresAt - zone.pq.def.durationMs) > 20_000) {
        this.zones.delete(zone.id);
        return;
      }
    }

    for (const mon of zone.monsters.values()) {
      const tpl = MONSTER_TEMPLATES[mon.templateId];
      if (!tpl) continue;

      if (mon.hp <= 0) {
        if (mon.respawnAt && nowMs >= mon.respawnAt) {
          mon.hp = mon.maxHp;
          mon.x = mon.homeX;
          mon.y = mon.homeY;
          mon.respawnAt = null;
          mon.targetPlayerId = null;
          mon.telegraph = null;
        }
        continue;
      }

      if (mon.telegraph && nowMs >= mon.telegraph.triggersAt) {
        const tg = mon.telegraph;
        mon.telegraph = null;
        this.emitEffect(zone.id, {
          kind: 'aoe',
          fromX: tg.x,
          fromY: tg.y,
          toX: tg.x,
          toY: tg.y,
          radius: tg.radius,
          text: 'SLAM!',
          color: '#ef5350',
          timestamp: nowMs
        });
        for (const sp of zonePlayers) {
          if (chebyshevDistance(sp.state.x, sp.state.y, tg.x, tg.y) <= tg.radius) {
            this.applyMonsterHitToPlayer(mon, Math.round(tpl.attack * 1.55), sp, zone, nowMs);
          }
        }
      }

      if (zonePlayers.length === 0) {
        mon.targetPlayerId = null;
        continue;
      }

      if (mon.isTrainingDummy) {
        if (nowMs - mon.lastAttackAt >= tpl.attackCooldownMs) {
          const adjacentAttacker = zonePlayers.find(
            (p) => p.state.targetId === mon.id && chebyshevDistance(p.state.x, p.state.y, mon.x, mon.y) <= 1
          );
          if (adjacentAttacker) {
            mon.lastAttackAt = nowMs;
            this.applyMonsterHitToPlayer(mon, tpl.attack, adjacentAttacker, zone, nowMs);
          }
        }
        continue;
      }

      let targetSp = mon.targetPlayerId ? zonePlayers.find((p) => p.state.id === mon.targetPlayerId) : undefined;
      if (!targetSp || chebyshevDistance(mon.x, mon.y, targetSp.state.x, targetSp.state.y) > tpl.aggroRange + 4) {
        mon.targetPlayerId = null;
        targetSp = undefined;
        let closestDist = tpl.aggroRange + 1;
        for (const p of zonePlayers) {
          const d = chebyshevDistance(mon.x, mon.y, p.state.x, p.state.y);
          if (d <= tpl.aggroRange && d < closestDist) {
            closestDist = d;
            targetSp = p;
          }
        }
        if (targetSp) {
          mon.targetPlayerId = targetSp.state.id;
        }
      }

      if (!targetSp) {
        if ((mon.x !== mon.homeX || mon.y !== mon.homeY) && nowMs - mon.lastMoveAt >= tpl.moveIntervalMs * 1.6) {
          const back = findPath(zone.map, mon.x, mon.y, mon.homeX, mon.homeY, 80);
          if (back.length > 0) {
            mon.dir = this.directionToward(mon.x, mon.y, back[0].x, back[0].y);
            mon.x = back[0].x;
            mon.y = back[0].y;
            mon.lastMoveAt = nowMs;
          }
        }
        continue;
      }

      const dist = chebyshevDistance(mon.x, mon.y, targetSp.state.x, targetSp.state.y);

      if (mon.isBoss && !mon.telegraph && nowMs - mon.lastTelegraphAt >= 6800 && dist <= 5) {
        mon.lastTelegraphAt = nowMs;
        mon.telegraph = {
          x: targetSp.state.x,
          y: targetSp.state.y,
          radius: 2,
          startedAt: nowMs,
          triggersAt: nowMs + 1650,
          label: 'Abyssal Slam'
        };
      }

      if (dist > tpl.attackRange && nowMs - mon.lastMoveAt >= tpl.moveIntervalMs) {
        const path = findPath(zone.map, mon.x, mon.y, targetSp.state.x, targetSp.state.y, 120);
        if (path.length > 0 && !(path[0].x === targetSp.state.x && path[0].y === targetSp.state.y)) {
          mon.dir = this.directionToward(mon.x, mon.y, path[0].x, path[0].y);
          mon.x = path[0].x;
          mon.y = path[0].y;
          mon.lastMoveAt = nowMs;
        }
      }

      if (dist <= tpl.attackRange && nowMs - mon.lastAttackAt >= tpl.attackCooldownMs) {
        mon.lastAttackAt = nowMs;
        mon.dir = this.directionToward(mon.x, mon.y, targetSp.state.x, targetSp.state.y);
        if (tpl.attackRange > 1) {
          this.emitEffect(zone.id, {
            kind: 'projectile',
            fromX: mon.x,
            fromY: mon.y,
            toX: targetSp.state.x,
            toY: targetSp.state.y,
            color: '#ef5350',
            timestamp: nowMs
          });
        }
        this.applyMonsterHitToPlayer(mon, tpl.attack, targetSp, zone, nowMs);
      }
    }
  }

  private applyMonsterHitToPlayer(
    mon: ServerMonster,
    attackPower: number,
    sp: ServerPlayer,
    zone: ZoneRuntime,
    nowMs: number
  ): void {
    const stats = computePlayerStats(sp.state, nowMs);
    let dmg = rollMonsterDamage(attackPower, stats.defense, this.rng);
    sp.lastCombatAt = nowMs;

    if (sp.state.shieldHp > 0) {
      const absorbed = Math.min(sp.state.shieldHp, dmg);
      sp.state.shieldHp -= absorbed;
      dmg -= absorbed;
    }

    if (dmg > 0) {
      sp.state.hp = Math.max(0, sp.state.hp - dmg);
    }

    this.emitEffect(zone.id, {
      kind: 'damage',
      fromX: mon.x,
      fromY: mon.y,
      toX: sp.state.x,
      toY: sp.state.y,
      value: dmg,
      text: dmg > 0 ? `-${dmg}` : 'WARDED',
      color: dmg > 0 ? '#ff7066' : '#73b3ff',
      timestamp: nowMs
    });

    const defXp = mon.isTrainingDummy ? 5 : Math.max(4, Math.round(3 + mon.level * 1.4));
    const defLeveled = grantSkillXp(sp.state.skills.defense, defXp);
    sp.dirtySave = true;
    if (defLeveled) {
      const label = `DEFENSE Lv.${sp.state.skills.defense.level}!`;
      this.emitEffect(zone.id, {
        kind: 'skillup',
        fromX: sp.state.x,
        fromY: sp.state.y,
        toX: sp.state.x,
        toY: sp.state.y,
        text: label,
        color: '#a3e670',
        timestamp: nowMs
      });
      sp.send({ type: 'toast', text: `Skill Up: ${label}`, tone: 'success' });
    }

    if (sp.state.hp <= 0) {
      sp.state.hp = sp.state.maxHp;
      sp.state.mp = sp.state.maxMp;
      sp.state.shieldHp = 0;
      const town = OVERWORLD_BLUEPRINTS.valenhold.map;
      this.teleportPlayer(sp, 'valenhold', town.spawnX, town.spawnY);
      sp.send({
        type: 'toast',
        text: 'You were defeated and revived at Valenhold Sanctuary.',
        tone: 'danger'
      });
    }
  }

  private buildZoneSnapshot(zone: ZoneRuntime, nowMs: number): ZoneSnapshot {
    const players: PublicPlayer[] = [];
    for (const sp of this.players.values()) {
      if (sp.state.zoneId !== zone.id) continue;
      players.push({
        id: sp.state.id,
        name: sp.state.name,
        classId: sp.state.classId,
        x: sp.state.x,
        y: sp.state.y,
        dir: sp.state.dir,
        level: sp.state.level,
        hp: sp.state.hp,
        maxHp: sp.state.maxHp,
        shieldHp: sp.state.shieldHp,
        partyId: sp.state.partyId,
        weaponUpgrade: sp.state.equipment.weapon?.upgradeLevel ?? 0,
        isAttacking: sp.state.isAttacking
      });
    }

    const monsters: MonsterState[] = [];
    for (const mon of zone.monsters.values()) {
      if (mon.hp <= 0) continue;
      monsters.push({
        id: mon.id,
        templateId: mon.templateId,
        name: mon.name,
        x: mon.x,
        y: mon.y,
        dir: mon.dir,
        hp: mon.hp,
        maxHp: mon.maxHp,
        level: mon.level,
        isBoss: mon.isBoss,
        isTrainingDummy: mon.isTrainingDummy,
        sprite: mon.sprite,
        targetPlayerId: mon.targetPlayerId,
        telegraph: mon.telegraph
      });
    }

    let pq: PqInstanceInfo | null = null;
    if (zone.pq) {
      const stage = zone.pq.def.stages[zone.pq.stageIndex] ?? zone.pq.def.stages[zone.pq.def.stages.length - 1];
      pq = {
        instanceId: zone.pq.instanceId,
        pqId: zone.pq.def.id,
        name: zone.pq.def.name,
        stageIndex: zone.pq.stageIndex,
        totalStages: zone.pq.def.stages.length,
        stageTitle: zone.pq.completed ? 'Dungeon Cleared!' : stage.title,
        objectiveText: zone.pq.completed
          ? 'Collect your boss loot! Returning to Valenhold soon...'
          : stage.objectiveText,
        progress: zone.pq.progress,
        goal: stage.goal,
        timeLeftMs: Math.max(0, zone.pq.expiresAt - nowMs),
        completed: zone.pq.completed,
        failed: zone.pq.failed
      };
    }

    return {
      zoneId: zone.id,
      zoneName: zone.map.name,
      zoneSubtitle: zone.map.subtitle,
      isSafeZone: zone.map.isSafeZone,
      serverTime: nowMs,
      players,
      monsters,
      loot: Array.from(zone.loot.values()),
      npcs: zone.map.npcs,
      portals: zone.map.portals,
      obelisks: zone.obelisks,
      pq
    };
  }

  private sendZoneSnapshotToPlayer(sp: ServerPlayer, nowMs: number, parties?: PartyState[]): void {
    const zone = this.getZoneForPlayer(sp);
    sp.send({
      type: 'state',
      self: sp.state,
      snapshot: this.buildZoneSnapshot(zone, nowMs),
      parties: parties ?? this.listParties()
    });
  }

  async flushDirtySaves(): Promise<void> {
    for (const sp of this.players.values()) {
      if (sp.dirtySave) {
        sp.dirtySave = false;
        await this.store.save(sp.state);
      }
    }
  }
}
