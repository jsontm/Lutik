import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  INTERIOR_BLUEPRINTS,
  OVERWORLD_BLUEPRINTS,
  QUEST_LIST,
  WORLD_MAP_EDGES,
  createNewPlayer,
  type ZoneMapData,
  type ZoneSnapshot
} from '@lutik/shared';
import { audio } from '../audio';
import { getMountSeatLayout } from '../mountSprites';
import { findNextZoneHop, resolveActiveNavigationBeacon } from '../navigation';
import { INTERIOR_PROPS } from '../scenery';

function makeSnapshot(map: ZoneMapData, extra: Partial<ZoneSnapshot> = {}): ZoneSnapshot {
  return {
    zoneId: map.id,
    zoneName: map.name,
    zoneSubtitle: map.subtitle,
    isSafeZone: map.isSafeZone,
    serverTime: 10_000,
    players: [],
    monsters: [],
    projectiles: [],
    loot: [],
    npcs: map.npcs,
    portals: map.portals,
    obelisks: [],
    resourceNodes: map.resourceNodes ?? [],
    pq: null,
    ...extra
  };
}

function stripComments(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:\\])\/\/[^\n]*/g, '$1');
}

describe('Wave 4 Client Polish — Navigation BFS, Guild Hall Props, SFX & UI Terminology Guards', () => {
  it('routes shortest multi-hop zone paths along WORLD_MAP_EDGES and handles interiors cleanly', () => {
    expect(findNextZoneHop('valenhold', 'valenhold')).toBeNull();

    // Direct overworld neighbor returns that neighbor immediately
    const valenholdEdge = WORLD_MAP_EDGES.find(([a, b]) => a === 'valenhold' || b === 'valenhold')!;
    expect(valenholdEdge).toBeDefined();
    const neighbor = valenholdEdge[0] === 'valenhold' ? valenholdEdge[1] : valenholdEdge[0];
    expect(findNextZoneHop('valenhold', neighbor)).toBe(neighbor);

    // Multi-hop path from valenhold to caldera_core resolves step-by-step without loops
    let cur = 'valenhold';
    const visited = new Set<string>([cur]);
    let hops = 0;
    while (cur !== 'caldera_core' && hops < 20) {
      const next = findNextZoneHop(cur, 'caldera_core');
      expect(next).toBeTruthy();
      expect(visited.has(next!)).toBe(false);
      visited.add(next!);
      cur = next!;
      hops++;
    }
    expect(cur).toBe('caldera_core');
    expect(hops).toBeGreaterThanOrEqual(2);

    // Interior zones route back out to Valenhold first
    expect(findNextZoneHop('valenhold_bank', 'caldera_core')).toBe('valenhold');
    expect(findNextZoneHop('guild_hall_abc', 'frost_peak')).toBe('valenhold');
    expect(findNextZoneHop('valenhold', 'valenhold_forge')).toBe('valenhold_forge');
  });

  it('resolves navigation beacon priority: Tutorial Town Tour > Manual Waypoint > Pinned Quest > Active Slayer Task', () => {
    const valenholdMap = OVERWORLD_BLUEPRINTS.valenhold.map;
    const valenholdSnap = makeSnapshot(valenholdMap);

    const player = createNewPlayer('Wayfinder', 'ranger');
    player.zoneId = 'valenhold';
    player.x = valenholdMap.spawnX;
    player.y = valenholdMap.spawnY;

    // 1. Tutorial Town Tour overrides Manual Waypoint, Pinned Quest, and Slayer Task
    player.tutorial = { step: 'town_bank', completed: false };
    player.pinnedQuestId = QUEST_LIST[0].id;
    player.slayerTask = {
      monsterTemplateId: 'emerald_slime',
      monsterName: 'Emerald Slime',
      zoneId: 'meadows',
      zoneName: 'Whispering Meadows',
      required: 10,
      killed: 2,
      assignedAt: 1000
    };
    const bTutorial = resolveActiveNavigationBeacon(player, valenholdMap, valenholdSnap, 'caldera_core');
    expect(bTutorial?.source).toBe('tutorial');

    // 2. Once tutorial is completed, Manual Waypoint takes priority over Pinned Quest & Slayer
    player.tutorial = { step: 'town_bank', completed: true };
    const bWaypoint = resolveActiveNavigationBeacon(player, valenholdMap, valenholdSnap, 'caldera_core');
    expect(bWaypoint?.source).toBe('waypoint');
    expect(bWaypoint?.targetZoneId).toBe('caldera_core');

    // 3. Clearing Manual Waypoint falls through to Pinned Quest
    const bQuest = resolveActiveNavigationBeacon(player, valenholdMap, valenholdSnap, null);
    expect(bQuest?.source).toBe('quest');

    // 4. Clearing Pinned Quest falls through to Active Slayer Task
    player.pinnedQuestId = null;
    const bSlayer = resolveActiveNavigationBeacon(player, valenholdMap, valenholdSnap, null);
    expect(bSlayer?.source).toBe('slayer');
    expect(bSlayer?.label).toContain('Emerald Slime');

    // 5. Instanced dungeons / trials / tutorial_island suppress overworld waypoints
    const trialMap: ZoneMapData = { ...valenholdMap, id: 'trial_arena_1' };
    expect(resolveActiveNavigationBeacon(player, trialMap, makeSnapshot(trialMap), 'caldera_core')).toBeNull();
  });

  it('furnishes Guild Hall interior within 20x14 bounds, supports Magma Drake seat layout, and exposes all 7 Wave 4 SFX methods', () => {
    const guildProps = INTERIOR_PROPS.guild_hall;
    expect(Array.isArray(guildProps)).toBe(true);
    expect(guildProps.length).toBeGreaterThanOrEqual(8);
    for (const prop of guildProps) {
      expect(prop.x).toBeGreaterThanOrEqual(0);
      expect(prop.x).toBeLessThan(20);
      expect(prop.y).toBeGreaterThanOrEqual(0);
      expect(prop.y).toBeLessThan(14);
    }

    // Also verify all standard interior maps referenced in INTERIOR_PROPS stay within bounds
    for (const [interiorId, bp] of Object.entries(INTERIOR_BLUEPRINTS)) {
      const props = INTERIOR_PROPS[interiorId];
      if (!props) continue;
      for (const prop of props) {
        expect(prop.x).toBeGreaterThanOrEqual(0);
        expect(prop.x).toBeLessThan(bp.map.width);
        expect(prop.y).toBeGreaterThanOrEqual(0);
        expect(prop.y).toBeLessThan(bp.map.height);
      }
    }

    const drakeSeat = getMountSeatLayout('magma_drake');
    expect(drakeSeat.scale).toBeGreaterThan(1);
    expect(drakeSeat.seatRowFrac).toBeGreaterThan(0);
    expect(drakeSeat.seatRowFrac).toBeLessThan(1);

    // Verify all 7 new Wave 4 SFX helpers exist on the audio singleton
    expect(typeof audio.playMiss).toBe('function');
    expect(typeof audio.playGlance).toBe('function');
    expect(typeof audio.playInterrupt).toBe('function');
    expect(typeof audio.playBossPhase2).toBe('function');
    expect(typeof audio.playAnvilClang).toBe('function');
    expect(typeof audio.playAlchemyBrew).toBe('function');
    expect(typeof audio.playRuneAttune).toBe('function');
  });

  it('contains zero external game references (OSRS/MapleStory) or player-facing AP/SP terminology regressions in client UI', () => {
    const clientRoot = resolve(__dirname, '../..');
    const filesToScan: string[] = [join(clientRoot, 'index.html')];

    const walkTs = (dir: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name);
        if (entry.isDirectory()) {
          walkTs(full);
        } else if (entry.name.endsWith('.ts')) {
          filesToScan.push(full);
        }
      }
    };
    walkTs(join(clientRoot, 'src/ui'));

    expect(filesToScan.length).toBeGreaterThanOrEqual(5);

    const externalGameRe = /\b(osrs|maplestory|runescape)\b/i;
    const apSpTextRe = /\b(AP|SP)\b/;

    for (const file of filesToScan) {
      const raw = readFileSync(file, 'utf-8');
      const codeOnly = file.endsWith('.ts') ? stripComments(raw) : raw.replace(/<!--[\s\S]*?-->/g, '');
      expect(codeOnly, `External game reference found in ${file}`).not.toMatch(externalGameRe);
      expect(codeOnly, `Player-facing AP/SP token found in ${file}`).not.toMatch(apSpTextRe);
    }
  });
});
