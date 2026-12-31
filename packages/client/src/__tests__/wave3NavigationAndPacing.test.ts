import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  createItemInstance,
  createNewPlayer,
  INTERIOR_BLUEPRINTS,
  OVERWORLD_BLUEPRINTS,
  setTrackedQuestIds,
  type PlayerState,
  type ResourceNodeState,
  type ZoneMapData,
  type ZoneSnapshot
} from '@lutik/shared';
import { resolveActiveNavigationBeacon } from '../navigation';

const clientRoot = resolve(__dirname, '..');

function makeSnapshot(map: ZoneMapData, extra?: Partial<ZoneSnapshot>): ZoneSnapshot {
  return {
    zoneId: map.id,
    zoneName: map.name,
    zoneSubtitle: map.subtitle,
    isSafeZone: map.isSafeZone,
    serverTime: 1000,
    players: [],
    monsters: [],
    projectiles: [],
    loot: [],
    npcs: map.npcs,
    portals: map.portals,
    obelisks: map.obelisks ?? [],
    resourceNodes: (map.resourceNodes ?? []).map((n) => ({ ...n })),
    pq: null,
    ...extra
  };
}

function makeMainlandHero(classId: 'knight' | 'ranger' | 'wizard', zoneId: string, x = 10, y = 10): PlayerState {
  const hero = createNewPlayer('NavHero', classId, { startOnTutorial: true, skipTutorial: true });
  hero.zoneId = zoneId;
  hero.x = x;
  hero.y = y;
  hero.quests = {};
  setTrackedQuestIds(hero, []);
  return hero;
}

describe('Wave 3 — Mainland Navigation Compass, Tool-Style Fishing & Progressive Disclosure', () => {
  it('routes mainland cook_recipe, smith_recipe (normal + Tier 3 Master Foundry), brew_elixir, and craft_rune objectives', () => {
    const valenholdMap = OVERWORLD_BLUEPRINTS.valenhold.map;
    const valenholdSnap = makeSnapshot(valenholdMap);

    // 1. cook_recipe -> routes directly to Campfire in Mirrorlake
    const mirrorlakeMap = OVERWORLD_BLUEPRINTS.mirrorlake.map;
    const mirrorlakeSnap = makeSnapshot(mirrorlakeMap);
    const cookHero = makeMainlandHero('knight', 'mirrorlake', 12, 12);
    cookHero.quests = { quest_starlight_cove: { status: 'in_progress', stage: 2, counters: {} } };
    cookHero.pinnedQuestId = 'quest_starlight_cove';
    const cookBeacon = resolveActiveNavigationBeacon(cookHero, mirrorlakeMap, mirrorlakeSnap, null);
    expect(cookBeacon).not.toBeNull();
    expect(cookBeacon!.targetKind).toBe('campfire');

    // 2. normal smith_recipe -> routes into Valenhold Forge portal from town, uses local anvil in Ironpeak & Valenhold Forge
    const smithHero = makeMainlandHero('knight', 'valenhold', 20, 20);
    smithHero.quests = { quest_era1_forged_for_briar: { status: 'in_progress', stage: 1, counters: {} } };
    smithHero.pinnedQuestId = 'quest_era1_forged_for_briar';
    const forgePortalBeacon = resolveActiveNavigationBeacon(smithHero, valenholdMap, valenholdSnap, null);
    expect(forgePortalBeacon).not.toBeNull();
    expect(forgePortalBeacon!.targetKind).toBe('portal');
    expect(forgePortalBeacon!.targetZoneId).toBe('valenhold_forge');

    const ironpeakMap = OVERWORLD_BLUEPRINTS.ironpeak.map;
    const ironpeakSnap = makeSnapshot(ironpeakMap);
    smithHero.zoneId = 'ironpeak';
    const ironpeakAnvilBeacon = resolveActiveNavigationBeacon(smithHero, ironpeakMap, ironpeakSnap, null);
    expect(ironpeakAnvilBeacon).not.toBeNull();
    expect(ironpeakAnvilBeacon!.targetKind).toBe('anvil');
    expect(ironpeakAnvilBeacon!.nodeId).toBe('anvil_ironpeak');

    const forgeMap = INTERIOR_BLUEPRINTS.valenhold_forge.map;
    const forgeSnap = makeSnapshot(forgeMap);
    smithHero.zoneId = 'valenhold_forge';
    const anvilBeacon = resolveActiveNavigationBeacon(smithHero, forgeMap, forgeSnap, null);
    expect(anvilBeacon).not.toBeNull();
    expect(anvilBeacon!.targetKind).toBe('anvil');
    expect(anvilBeacon!.nodeId).toBe('anvil_valenhold_forge');

    // 3. Masterwork smith_recipe (smith_heartwood_*) -> SKIPS Tier 2 anvil_ironpeak and routes out toward Orin's Master Foundry (valenhold_forge)
    const masterHero = makeMainlandHero('knight', 'ironpeak', 16, 16);
    masterHero.quests = { quest_era1_heartwood_masterwork: { status: 'in_progress', stage: 2, counters: {} } };
    masterHero.pinnedQuestId = 'quest_era1_heartwood_masterwork';
    const masterLeaveIronpeakBeacon = resolveActiveNavigationBeacon(masterHero, ironpeakMap, ironpeakSnap, null);
    expect(masterLeaveIronpeakBeacon).not.toBeNull();
    expect(masterLeaveIronpeakBeacon!.targetKind).toBe('portal');

    masterHero.zoneId = 'valenhold_forge';
    const masterFoundryBeacon = resolveActiveNavigationBeacon(masterHero, forgeMap, forgeSnap, null);
    expect(masterFoundryBeacon).not.toBeNull();
    expect(masterFoundryBeacon!.targetKind).toBe('anvil');
    expect(masterFoundryBeacon!.nodeId).toBe('anvil_valenhold_forge');

    // 4. brew_elixir -> routes from outdoor Valenhold into Sanctuary Apothecary, and directly to Cauldron once inside
    const brewHero = makeMainlandHero('wizard', 'valenhold', 20, 20);
    brewHero.quests = { quest_herbalist_mortar: { status: 'in_progress', stage: 1, counters: {} } };
    brewHero.pinnedQuestId = 'quest_herbalist_mortar';
    const sanctuaryPortalBeacon = resolveActiveNavigationBeacon(brewHero, valenholdMap, valenholdSnap, null);
    expect(sanctuaryPortalBeacon).not.toBeNull();
    expect(sanctuaryPortalBeacon!.targetKind).toBe('portal');
    expect(sanctuaryPortalBeacon!.targetZoneId).toBe('valenhold_sanctuary');

    const sanctuaryMap = INTERIOR_BLUEPRINTS.valenhold_sanctuary.map;
    const sanctuarySnap = makeSnapshot(sanctuaryMap);
    brewHero.zoneId = 'valenhold_sanctuary';
    brewHero.x = 6;
    brewHero.y = 8;
    const cauldronBeacon = resolveActiveNavigationBeacon(brewHero, sanctuaryMap, sanctuarySnap, null);
    expect(cauldronBeacon).not.toBeNull();
    expect(cauldronBeacon!.targetKind).toBe('cauldron');

    // 5. craft_rune -> routes from outdoor Valenhold into Arcane Tower, directly to Arcane Altar once inside, and via portal from Ironpeak
    const runeHero = makeMainlandHero('wizard', 'valenhold', 20, 20);
    runeHero.quests = { quest_runic_attunement: { status: 'in_progress', stage: 1, counters: {} } };
    runeHero.pinnedQuestId = 'quest_runic_attunement';
    const towerPortalBeacon = resolveActiveNavigationBeacon(runeHero, valenholdMap, valenholdSnap, null);
    expect(towerPortalBeacon).not.toBeNull();
    expect(towerPortalBeacon!.targetKind).toBe('portal');
    expect(towerPortalBeacon!.targetZoneId).toBe('valenhold_wizard_tower');

    const towerMap = INTERIOR_BLUEPRINTS.valenhold_wizard_tower.map;
    const towerSnap = makeSnapshot(towerMap);
    runeHero.zoneId = 'valenhold_wizard_tower';
    runeHero.x = 6;
    runeHero.y = 9;
    const towerAltarBeacon = resolveActiveNavigationBeacon(runeHero, towerMap, towerSnap, null);
    expect(towerAltarBeacon).not.toBeNull();
    expect(towerAltarBeacon!.targetKind).toBe('rune_altar');

    runeHero.zoneId = 'ironpeak';
    const runePortalBeacon = resolveActiveNavigationBeacon(runeHero, ironpeakMap, ironpeakSnap, null);
    expect(runePortalBeacon).not.toBeNull();
    expect(runePortalBeacon!.targetKind).toBe('portal');
  });

  it('routes zone-less kill_monster and gather objectives, and routes deliver_item to farm before turning green at turn-in', () => {
    const valenholdMap = OVERWORLD_BLUEPRINTS.valenhold.map;
    const valenholdSnap = makeSnapshot(valenholdMap);

    // 1. Zone-less kill_monster (quest_era1_hearth_and_hunt stage 0: wild_boar) routes out toward Meadows/Briarwood
    const huntHero = makeMainlandHero('ranger', 'valenhold', 20, 20);
    huntHero.quests = { quest_era1_hearth_and_hunt: { status: 'in_progress', stage: 0, counters: {} } };
    huntHero.pinnedQuestId = 'quest_era1_hearth_and_hunt';
    const huntBeacon = resolveActiveNavigationBeacon(huntHero, valenholdMap, valenholdSnap, null);
    expect(huntBeacon).not.toBeNull();
    expect(huntBeacon!.targetKind).toBe('portal');

    // 2. Zone-less gather_herb -> points directly to local Sunleaf herb_patch in Valenhold, and via portal when in Ironpeak
    const herbHero = makeMainlandHero('wizard', 'valenhold', 20, 20);
    herbHero.quests = { quest_herbalist_mortar: { status: 'in_progress', stage: 0, counters: {} } };
    herbHero.pinnedQuestId = 'quest_herbalist_mortar';
    const herbLocalBeacon = resolveActiveNavigationBeacon(herbHero, valenholdMap, valenholdSnap, null);
    expect(herbLocalBeacon).not.toBeNull();
    expect(herbLocalBeacon!.targetKind).toBe('herb_patch');

    const ironpeakMap = OVERWORLD_BLUEPRINTS.ironpeak.map;
    const ironpeakSnap = makeSnapshot(ironpeakMap);
    herbHero.zoneId = 'ironpeak';
    const herbPortalBeacon = resolveActiveNavigationBeacon(herbHero, ironpeakMap, ironpeakSnap, null);
    expect(herbPortalBeacon).not.toBeNull();
    expect(herbPortalBeacon!.targetKind).toBe('portal');

    // 3. Smart deliver_item (quest_side_boar_tusk_bounty stage 1: 10 quest_boar_tusk -> board_meadows)
    const meadowsMap = OVERWORLD_BLUEPRINTS.meadows.map;
    const meadowsSnap = makeSnapshot(meadowsMap, {
      monsters: [
        {
          id: 'boar_live_1',
          templateId: 'wild_boar',
          name: 'Wild Boar',
          x: 24,
          y: 16,
          hp: 50,
          maxHp: 50,
          level: 3,
          alive: true,
          isBoss: false,
          facingX: 1,
          facingY: 0,
          aggroTargetId: null,
          behavior: 'hostile',
          size: 1
        } as unknown as ZoneSnapshot['monsters'][number]
      ]
    });
    const deliverHero = makeMainlandHero('knight', 'meadows', 10, 10);
    deliverHero.quests = { quest_side_boar_tusk_bounty: { status: 'in_progress', stage: 1, counters: {} } };
    deliverHero.pinnedQuestId = 'quest_side_boar_tusk_bounty';

    // With 0/10 tusks -> routes to live Wild Boar to farm tusks (gold beacon, NOT green turn-in!)
    const farmBeacon = resolveActiveNavigationBeacon(deliverHero, meadowsMap, meadowsSnap, null);
    expect(farmBeacon).not.toBeNull();
    expect(farmBeacon!.targetKind).toBe('monster');
    expect(farmBeacon!.color).toBe('#facc15');

    // With 10/10 tusks in Meadows -> routes to portal back to Valenhold (where board_valenhold lives), and in Valenhold -> routes directly to Turn-in NPC (board_valenhold) in green (#4ade80)!
    deliverHero.questItems = [createItemInstance('quest_boar_tusk', { id: 'q_tusk_1', quantity: 10 })];
    const portalTurnInBeacon = resolveActiveNavigationBeacon(deliverHero, meadowsMap, meadowsSnap, null);
    expect(portalTurnInBeacon).not.toBeNull();
    expect(portalTurnInBeacon!.targetKind).toBe('portal');
    deliverHero.zoneId = 'valenhold';
    const turnInBeacon = resolveActiveNavigationBeacon(deliverHero, valenholdMap, valenholdSnap, null);
    expect(turnInBeacon).not.toBeNull();
    expect(turnInBeacon!.targetKind).toBe('npc');
    expect(turnInBeacon!.color).toBe('#4ade80');
  });

  it('strictly matches fishing spot tool style so Barnaby Driftwood Rod routes to shallow_fish and NEVER net_fish', () => {
    const mirrorlakeMap = OVERWORLD_BLUEPRINTS.mirrorlake.map;
    const netNode: ResourceNodeState = {
      id: 'node_net_close',
      kind: 'fishing_spot',
      tierId: 'net_fish',
      name: 'Silver Minnow Shoal',
      x: 11,
      y: 10,
      reqLevel: 1,
      hp: 100,
      maxHp: 100,
      depletedUntil: 0,
      respawnMs: 6000
    };
    const rodNode: ResourceNodeState = {
      id: 'node_rod_far',
      kind: 'fishing_spot',
      tierId: 'shallow_fish',
      name: 'Tranquil Perch Pool',
      x: 28,
      y: 22,
      reqLevel: 1,
      hp: 100,
      maxHp: 100,
      depletedUntil: 0,
      respawnMs: 6000
    };
    const snap = makeSnapshot(mirrorlakeMap, { resourceNodes: [netNode, rodNode] });
    const angler = makeMainlandHero('ranger', 'mirrorlake', 10, 10);
    angler.skills.fishing.level = 1;
    angler.inventory = [createItemInstance('barnaby_driftwood_rod', { id: 'rod_test_1' })];
    angler.toolBelt = {};
    angler.quests = { quest_starlight_cove: { status: 'in_progress', stage: 0, counters: {} } };
    angler.pinnedQuestId = 'quest_starlight_cove';

    const beacon = resolveActiveNavigationBeacon(angler, mirrorlakeMap, snap, null);
    expect(beacon).not.toBeNull();
    expect(beacon!.targetKind).toBe('fishing_spot');
    expect(beacon!.nodeId).toBe('node_rod_far');
  });

  it('enforces Wave 3 mobile typewriter pacing, progressive UI disclosure, deferred sail toasts, and inline Settings skip', () => {
    const dlgSrc = readFileSync(resolve(clientRoot, 'ui/rpgDialogueBar.ts'), 'utf8');
    expect(dlgSrc).toContain('TYPEWRITER_STEP_MS = 12');
    expect(dlgSrc).toContain('TYPEWRITER_CHARS_PER_TICK = 2');

    const modalsSrc = readFileSync(resolve(clientRoot, 'ui/modals.ts'), 'utf8');
    expect(modalsSrc).toContain('player.level >= 15 || maxUnlockedTier >= 2');
    expect(modalsSrc).toContain('player.level >= 30 || !paragonLocked');
    expect(modalsSrc).toContain('btn-toggle-higher-era-quests');
    expect(modalsSrc).toContain('btn-start-skip-starfall');
    expect(modalsSrc).toContain('btn-confirm-skip-starfall');
    expect(modalsSrc).toContain('Future-Tier Stock');
    expect(modalsSrc).not.toContain('window.confirm(');

    const mainSrc = readFileSync(resolve(clientRoot, 'main.ts'), 'utf8');
    expect(mainSrc).toContain('deferredSailToasts');
    expect(mainSrc).toContain('if (starfallSailCutscene.isActive())');
    expect(mainSrc).toContain('dock-btn-later');
  });
});
