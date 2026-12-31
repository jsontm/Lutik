import { ITEM_TEMPLATES } from './items.js';
import { OVERWORLD_BLUEPRINTS } from './maps.js';
import { MONSTER_TEMPLATES } from './monsters.js';
import {
  COOKING_RECIPES,
  CRAFTING_RECIPES,
  FARM_PLOT_CATALOG,
  FARM_SEED_DEFS,
  FISHING_SPOT_TIERS,
  FLETCHING_RECIPES,
  HERB_PATCH_TIERS,
  HERBLORE_RECIPES,
  MINING_ORE_TIERS,
  RANCH_ANIMAL_DEFS,
  RANCH_PEN_CATALOG,
  RUNE_ESSENCE_TIERS,
  RUNECRAFTING_RECIPES,
  SKILL_MILESTONE_DEFS,
  SMITHING_RECIPES,
  WAYFARING_OBSTACLES,
  WOODCUTTING_TREE_TIERS
} from './skilling.js';
import { FIRST_JOB_UNLOCK_LEVEL, SUBCLASS_UNLOCK_LEVEL } from './skillTree.js';
import {
  SLAYER_HELM_CRIT_BONUS,
  SLAYER_HELM_DMG_MULT,
  SLAYER_TASK_POOL,
  SLAYER_UNLOCK_DEFS,
  SUPERIOR_SPAWN_CHANCE
} from './slayer.js';
import type { PlayerSkills } from './types.js';

export type SkillGuideKey = keyof PlayerSkills;

export interface SkillGuideEntry {
  level: number;
  category: string;
  name: string;
  iconTemplateId: string;
  detail: string;
  location?: string;
}

export interface SkillGuideCategory {
  id: string;
  label: string;
}

export interface SkillGuideDef {
  key: SkillGuideKey;
  name: string;
  color: string;
  iconTemplateId: string;
  summary: string;
  categories: SkillGuideCategory[];
  entries: SkillGuideEntry[];
}

function getZonesForNodeKindAndTier(kind: string, tierId: string): string[] {
  const zones: string[] = [];
  for (const bp of Object.values(OVERWORLD_BLUEPRINTS)) {
    const hasMatch = (bp.map.resourceNodes ?? []).some((n) => n.kind === kind && n.tierId === tierId);
    if (hasMatch && !zones.includes(bp.map.name)) {
      zones.push(bp.map.name);
    }
  }
  return zones;
}

function isStarterLoanTool(id: string): boolean {
  return (
    id.startsWith('starfall_practice_') ||
    id === 'barnaby_driftwood_rod' ||
    id === 'rowan_field_hatchet' ||
    id === 'torin_prospector_pick'
  );
}

function buildFishingGuide(): SkillGuideDef {
  const entries: SkillGuideEntry[] = [];

  // 1. Fishing Rods (Tools)
  const rods = Object.values(ITEM_TEMPLATES)
    .filter((t) => t.kind === 'tool' && t.toolKind === 'fishing_pole' && !isStarterLoanTool(t.id))
    .sort((a, b) => (a.reqSkillLevel ?? 1) - (b.reqSkillLevel ?? 1));
  for (const rod of rods) {
    entries.push({
      level: rod.reqSkillLevel ?? 1,
      category: 'rods',
      name: `${rod.name} (Tier ${rod.toolTier ?? 1})`,
      iconTemplateId: rod.id,
      detail: rod.description,
      location:
        rod.id === 'wooden_fishing_pole'
          ? 'Quest #1 Reward or Old Barnaby (30g)'
          : `Old Barnaby in Mirrorlake Shores (${rod.sellValue * 2}g)`
    });
  }

  // 2. Fishing Areas & Spots (derived directly from live overworld resource nodes!)
  const seenAreaSpot = new Set<string>();
  for (const bp of Object.values(OVERWORLD_BLUEPRINTS)) {
    for (const node of bp.map.resourceNodes ?? []) {
      if (node.kind !== 'fishing_spot') continue;
      const cleanName = node.name.replace(/\s*\(Lv\.\d+\)\s*$/i, '');
      const dedupeKey = `${bp.map.id}:${node.tierId}:${cleanName}`;
      if (seenAreaSpot.has(dedupeKey)) continue;
      seenAreaSpot.add(dedupeKey);

      const tier = FISHING_SPOT_TIERS[node.tierId];
      const fishList = tier
        ? tier.catches.map((c) => ITEM_TEMPLATES[c.templateId]?.name.replace(/^Raw\s+/i, '') ?? c.templateId).join(', ')
        : '';
      const firstFishIcon = tier?.catches[0]?.templateId ?? 'raw_perch';
      entries.push({
        level: node.reqLevel,
        category: 'areas',
        name: cleanName,
        iconTemplateId: firstFishIcon,
        detail: fishList ? `Catches: ${fishList}` : 'Fishing pier / shoreline',
        location:
          bp.map.id === 'starlight_cove'
            ? `${bp.map.name} (Quest-Unlocked Sanctuary)`
            : bp.map.name
      });
    }
  }

  // 3. Fish Catches
  const fishMap = new Map<string, { reqLevel: number; xp: number; spots: string[] }>();
  for (const spot of Object.values(FISHING_SPOT_TIERS)) {
    for (const c of spot.catches) {
      const prev = fishMap.get(c.templateId);
      if (!prev) {
        fishMap.set(c.templateId, { reqLevel: c.reqLevel, xp: c.xp, spots: [spot.name] });
      } else {
        prev.reqLevel = Math.min(prev.reqLevel, c.reqLevel);
        prev.xp = Math.max(prev.xp, c.xp);
        if (!prev.spots.includes(spot.name)) prev.spots.push(spot.name);
      }
    }
  }
  for (const [tplId, info] of fishMap.entries()) {
    const tpl = ITEM_TEMPLATES[tplId];
    entries.push({
      level: info.reqLevel,
      category: 'catches',
      name: tpl?.name ?? tplId,
      iconTemplateId: tplId,
      detail: `+${info.xp} Fishing XP per catch`,
      location: info.spots.join(' • ')
    });
  }

  entries.sort((a, b) => a.level - b.level);

  return {
    key: 'fishing',
    name: 'Fishing',
    color: '#63d2ff',
    iconTemplateId: 'wooden_fishing_pole',
    summary: "Carry Fishing tools on your Tool Belt or in your Bag to cast into ponds, lakes, and oasis waters — raw catches auto-fill your Angler's Creel first.",
    categories: [
      { id: 'all', label: 'All' },
      { id: 'rods', label: 'Fishing Rods' },
      { id: 'areas', label: 'Fishing Areas' },
      { id: 'catches', label: 'Fish Catches' }
    ],
    entries
  };
}

function buildWoodcuttingGuide(): SkillGuideDef {
  const entries: SkillGuideEntry[] = [];
  const axes = Object.values(ITEM_TEMPLATES)
    .filter((t) => t.kind === 'tool' && t.toolKind === 'axe' && !isStarterLoanTool(t.id))
    .sort((a, b) => (a.reqSkillLevel ?? 1) - (b.reqSkillLevel ?? 1));
  for (const axe of axes) {
    entries.push({
      level: axe.reqSkillLevel ?? 1,
      category: 'axes',
      name: `${axe.name} (Tier ${axe.toolTier ?? 1})`,
      iconTemplateId: axe.id,
      detail: axe.description,
      location: `Forester Rowan in Whisperwood Grove (${axe.sellValue * 2}g)`
    });
  }
  for (const tree of Object.values(WOODCUTTING_TREE_TIERS)) {
    const logTpl = ITEM_TEMPLATES[tree.logTemplateId];
    const zones = getZonesForNodeKindAndTier('tree', tree.tierId);
    const yieldLabel =
      tree.minLogs === tree.maxLogs
        ? `${tree.minLogs} ${logTpl?.name ?? tree.logTemplateId}`
        : `${tree.minLogs}–${tree.maxLogs} ${logTpl?.name ?? tree.logTemplateId}s`;
    entries.push({
      level: tree.reqLevel,
      category: 'trees',
      name: tree.name,
      iconTemplateId: tree.logTemplateId,
      detail: `Yields ${yieldLabel} per tree (+${tree.xp} Woodcutting XP)`,
      location: zones.join(' • ') || 'Whisperwood Grove'
    });
  }
  entries.sort((a, b) => a.level - b.level);

  return {
    key: 'woodcutting',
    name: 'Woodcutting',
    color: '#9ae66e',
    iconTemplateId: 'iron_hatchet',
    summary: 'Carry a Hatchet on your Tool Belt or in your Bag to fell timber — raw logs auto-fill your Timber Harness first.',
    categories: [
      { id: 'all', label: 'All' },
      { id: 'axes', label: 'Axes' },
      { id: 'trees', label: 'Trees & Areas' }
    ],
    entries
  };
}

function buildMiningGuide(): SkillGuideDef {
  const entries: SkillGuideEntry[] = [];
  const picks = Object.values(ITEM_TEMPLATES)
    .filter((t) => t.kind === 'tool' && t.toolKind === 'pickaxe' && !isStarterLoanTool(t.id))
    .sort((a, b) => (a.reqSkillLevel ?? 1) - (b.reqSkillLevel ?? 1));
  for (const pick of picks) {
    entries.push({
      level: pick.reqSkillLevel ?? 1,
      category: 'pickaxes',
      name: `${pick.name} (Tier ${pick.toolTier ?? 1})`,
      iconTemplateId: pick.id,
      detail: pick.description,
      location: `Master Miner Torin in Ironpeak Quarry (${pick.sellValue * 2}g)`
    });
  }
  for (const ore of Object.values(MINING_ORE_TIERS)) {
    const oreTpl = ITEM_TEMPLATES[ore.oreTemplateId];
    const zones = getZonesForNodeKindAndTier('ore_vein', ore.tierId);
    entries.push({
      level: ore.reqLevel,
      category: 'ores',
      name: ore.name,
      iconTemplateId: ore.oreTemplateId,
      detail: `Yields ${oreTpl?.name ?? ore.oreTemplateId} (+${ore.xp} Mining XP)`,
      location: zones.join(' • ') || 'Ironpeak Quarry'
    });
  }
  entries.sort((a, b) => a.level - b.level);

  return {
    key: 'mining',
    name: 'Mining',
    color: '#fb923c',
    iconTemplateId: 'bronze_pickaxe',
    summary: "Carry a Pickaxe on your Tool Belt or in your Bag to mine ore seams — raw ore auto-fills your Miner's Ore Sack first.",
    categories: [
      { id: 'all', label: 'All' },
      { id: 'pickaxes', label: 'Pickaxes' },
      { id: 'ores', label: 'Ore Veins & Areas' }
    ],
    entries
  };
}

function buildCookingGuide(): SkillGuideDef {
  const entries: SkillGuideEntry[] = COOKING_RECIPES.map((rec) => {
    const out = ITEM_TEMPLATES[rec.outputTemplateId];
    const ings = rec.ingredients
      .map((i) => `${i.quantity}× ${ITEM_TEMPLATES[i.templateId]?.name ?? i.templateId}`)
      .join(' + ');
    return {
      level: rec.reqLevel,
      category: 'recipes',
      name: out?.name ?? rec.outputTemplateId,
      iconTemplateId: rec.outputTemplateId,
      detail: `${rec.summary} (+${rec.xp} XP • 0% burn by Lv.${rec.reqLevel + 18}, sooner on Brick Hearths)`,
      location: `Needs ${ings}`
    };
  });

  // Add Hearth locations
  const hearths = Object.values(OVERWORLD_BLUEPRINTS)
    .filter((bp) => (bp.map.resourceNodes ?? []).some((n) => n.kind === 'campfire'))
    .map((bp) => ({
      level: 1,
      category: 'hearths',
      name:
        bp.map.resourceNodes?.find((n) => n.kind === 'campfire')?.name ??
        `${bp.map.name} Hearth`,
      iconTemplateId: 'grilled_perch',
      detail:
        bp.map.id === 'starlight_cove'
          ? 'Consecrated Sanctuary Hearth — 0% burn risk on EVERY recipe!'
          : 'Cook caught fish with chopped logs for powerful healing & buffs.',
      location: bp.map.name
    }));

  return {
    key: 'cooking',
    name: 'Cooking',
    color: '#ffb84d',
    iconTemplateId: 'starlight_salmon_stew',
    summary: 'Cook raw fish and timber logs at any Campfire Hearth. Burn risk drops to 0% 4 levels above a recipe (or always 0% at Starlight Cove!).',
    categories: [
      { id: 'all', label: 'All' },
      { id: 'recipes', label: 'Recipes' },
      { id: 'hearths', label: 'Hearths' }
    ],
    entries: [...entries, ...hearths].sort((a, b) => a.level - b.level)
  };
}

function buildSmithingGuide(): SkillGuideDef {
  const entries: SkillGuideEntry[] = SMITHING_RECIPES.map((rec) => {
    const out = ITEM_TEMPLATES[rec.outputTemplateId];
    const ings = rec.ingredients
      .map((i) => `${i.quantity}× ${ITEM_TEMPLATES[i.templateId]?.name ?? i.templateId}`)
      .join(' + ');
    return {
      level: rec.reqLevel,
      category: rec.category,
      name: `${out?.name ?? rec.outputTemplateId}${rec.outputQuantity && rec.outputQuantity > 1 ? ` ×${rec.outputQuantity}` : ''}`,
      iconTemplateId: rec.outputTemplateId,
      detail: `${rec.summary} (+${rec.xp} XP)`,
      location: `Ironpeak Anvil • ${ings}`
    };
  }).sort((a, b) => a.level - b.level);

  return {
    key: 'smithing',
    name: 'Smithing',
    color: '#f472b6',
    iconTemplateId: 'mithril_bar',
    summary: 'Smelt ores into bars and forge Knight blades & plate, arrowheads for Fletching, metal tools, Bowman bracers, Wizard circlets & Starlight Stones.',
    categories: [
      { id: 'all', label: 'All' },
      { id: 'smelt', label: 'Smelting' },
      { id: 'forge', label: 'Forging' }
    ],
    entries
  };
}

function buildFletchingGuide(): SkillGuideDef {
  const entries: SkillGuideEntry[] = FLETCHING_RECIPES.map((rec) => {
    const out = ITEM_TEMPLATES[rec.outputTemplateId];
    const ings = rec.ingredients
      .map((i) => `${i.quantity}× ${ITEM_TEMPLATES[i.templateId]?.name ?? i.templateId}`)
      .join(' + ');
    return {
      level: rec.reqLevel,
      category: rec.category,
      name: `${out?.name ?? rec.outputTemplateId}${rec.outputQuantity && rec.outputQuantity > 1 ? ` ×${rec.outputQuantity}` : ''}`,
      iconTemplateId: rec.outputTemplateId,
      detail: `${rec.summary} (+${rec.xp} XP)`,
      location: `Fletching Bench • ${ings}`
    };
  }).sort((a, b) => a.level - b.level);

  return {
    key: 'fletching',
    name: 'Fletching',
    color: '#2dd4bf',
    iconTemplateId: 'silkstrung_oak_bow',
    summary: 'Whittle logs into Arrows, Bows & Quivers for Bowmen, Hardwood Shields for Knights, Staff Blanks for Wizards, plus Fishing Rods & War-Grips for all classes.',
    categories: [
      { id: 'all', label: 'All' },
      { id: 'arrows', label: 'Arrows' },
      { id: 'bows', label: 'Bows' },
      { id: 'quivers', label: 'Quivers' },
      { id: 'staves', label: 'Staff Blanks' },
      { id: 'gear', label: 'Shields & Rods' }
    ],
    entries
  };
}

function buildCraftingGuide(): SkillGuideDef {
  const entries: SkillGuideEntry[] = CRAFTING_RECIPES.map((rec) => {
    const out = ITEM_TEMPLATES[rec.outputTemplateId];
    const ings = rec.ingredients
      .map((i) => `${i.quantity}× ${ITEM_TEMPLATES[i.templateId]?.name ?? i.templateId}`)
      .join(' + ');
    return {
      level: rec.reqLevel,
      category: rec.category,
      name: `${out?.name ?? rec.outputTemplateId}${rec.outputQuantity && rec.outputQuantity > 1 ? ` ×${rec.outputQuantity}` : ''}`,
      iconTemplateId: rec.outputTemplateId,
      detail: `${rec.summary} (+${rec.xp} XP)`,
      location: `Crafting Bench • ${ings}`
    };
  }).sort((a, b) => a.level - b.level);

  return {
    key: 'crafting',
    name: 'Crafting',
    color: '#fbbf24',
    iconTemplateId: 'ruby_vanguard_ring',
    summary: 'Cut mined Gems into Rings & Necklaces usable by every class, plus stitch Leather Armor, Boots, Gloves, Cloth Robes & Cloaks at any Crafting Bench.',
    categories: [
      { id: 'all', label: 'All' },
      { id: 'gems', label: 'Gem Cutting' },
      { id: 'rings', label: 'Rings' },
      { id: 'necklaces', label: 'Necklaces' },
      { id: 'leather', label: 'Leather' },
      { id: 'robes', label: 'Robes & Cloaks' }
    ],
    entries
  };
}

function buildHerbloreGuide(): SkillGuideDef {
  const entries: SkillGuideEntry[] = [];
  for (const patch of Object.values(HERB_PATCH_TIERS)) {
    const herbTpl = ITEM_TEMPLATES[patch.herbTemplateId];
    const zones = getZonesForNodeKindAndTier('herb_patch', patch.tierId);
    entries.push({
      level: patch.reqLevel,
      category: 'herbs',
      name: patch.name,
      iconTemplateId: patch.herbTemplateId,
      detail: `Forage ${herbTpl?.name ?? patch.herbTemplateId} (+${patch.xp} Herblore XP • requires Shears in Tool Belt)`,
      location: zones.join(' • ')
    });
  }
  const shears = Object.values(ITEM_TEMPLATES)
    .filter((t) => t.kind === 'tool' && t.toolKind === 'shears' && !isStarterLoanTool(t.id))
    .sort((a, b) => (a.reqSkillLevel ?? 1) - (b.reqSkillLevel ?? 1));
  for (const tool of shears) {
    const tier = tool.toolTier ?? 1;
    const bonusHerbPct = Math.max(0, (tier - 1) * 8);
    const farmBonusPct = Math.max(5, tier * 5);
    entries.push({
      level: tool.reqSkillLevel ?? 1,
      category: 'tools',
      name: tool.name,
      iconTemplateId: tool.id,
      detail:
        tier <= 1
          ? `Tier 1 Herbalist Shears — unlocks wild herb foraging & +${farmBonusPct}% Farming harvest bonus (auto-draws from Tool Belt).`
          : `Tier ${tier} Herbalist Shears — faster foraging, +${bonusHerbPct}% bonus herb yield & +${farmBonusPct}% Farming bonus (auto-draws from Tool Belt).`,
      location: tool.id === 'bronze_shears' ? 'Bram / General Shop (30g) • Smithing Lv.2' : 'Bram’s Tool Shop • Smithing Forge'
    });
  }
  for (const rec of HERBLORE_RECIPES) {
    const out = ITEM_TEMPLATES[rec.outputTemplateId];
    const ings = rec.ingredients
      .map((i) => `${i.quantity}× ${ITEM_TEMPLATES[i.templateId]?.name ?? i.templateId}`)
      .join(' + ');
    entries.push({
      level: rec.reqLevel,
      category: 'elixirs',
      name: out?.name ?? rec.outputTemplateId,
      iconTemplateId: rec.outputTemplateId,
      detail: `${rec.summary} (+${rec.xp} XP)`,
      location: `Alchemy Cauldron • ${ings}`
    });
  }
  entries.sort((a, b) => a.level - b.level);

  return {
    key: 'herblore',
    name: 'Herblore',
    color: '#4ade80',
    iconTemplateId: 'elixir_scholar',
    summary: 'Clip Herbalist Shears to your Tool Belt to forage wild herbs across all biomes and brew timed Combat & XP Elixirs at Alchemy Cauldrons.',
    categories: [
      { id: 'all', label: 'All' },
      { id: 'herbs', label: 'Herb Patches' },
      { id: 'tools', label: 'Shears' },
      { id: 'elixirs', label: 'Elixirs' }
    ],
    entries
  };
}

function buildRunecraftingGuide(): SkillGuideDef {
  const entries: SkillGuideEntry[] = [];
  for (const ess of Object.values(RUNE_ESSENCE_TIERS)) {
    const zones = getZonesForNodeKindAndTier('rune_essence_rock', ess.tierId);
    entries.push({
      level: ess.reqLevel,
      category: 'essence',
      name: ess.name,
      iconTemplateId: ess.essenceTemplateId,
      detail: `Harvest ${ess.yieldMin}–${ess.yieldMax} Rune Essence (+${ess.xp} Enchanting XP)`,
      location: zones.join(' • ')
    });
  }
  for (const rec of RUNECRAFTING_RECIPES) {
    const out = ITEM_TEMPLATES[rec.outputTemplateId];
    const ings = rec.ingredients
      .map((i) => `${i.quantity}× ${ITEM_TEMPLATES[i.templateId]?.name ?? i.templateId}`)
      .join(' + ');
    entries.push({
      level: rec.reqLevel,
      category: 'runes',
      name: `${out?.name ?? rec.outputTemplateId}${rec.outputQuantity && rec.outputQuantity > 1 ? ` ×${rec.outputQuantity}` : ''}`,
      iconTemplateId: rec.outputTemplateId,
      detail: `${rec.summary} (+${rec.xp} XP)`,
      location: `Arcane Altar • ${ings}`
    });
  }
  entries.sort((a, b) => a.level - b.level);

  return {
    key: 'runecrafting',
    name: 'Enchanting',
    color: '#a78bfa',
    iconTemplateId: 'waystone_rune',
    summary: 'Harvest Rune Essence Monoliths and enchant wards, travel scrolls, imbued staves, and arcane weapon/armor sigils at Arcane Altars.',
    categories: [
      { id: 'all', label: 'All' },
      { id: 'essence', label: 'Monoliths' },
      { id: 'runes', label: 'Enchantments' }
    ],
    entries
  };
}

function buildSlayerGuide(): SkillGuideDef {
  const entries: SkillGuideEntry[] = SLAYER_TASK_POOL.map((t) => {
    const mon = MONSTER_TEMPLATES[t.monsterTemplateId];
    return {
      level: t.minSlayerLevel,
      category: 'tasks',
      name: `${mon?.name ?? t.monsterTemplateId} Task`,
      iconTemplateId: 'slayer_helm',
      detail: `Hunt ${t.minCount}–${t.maxCount} (+${t.xpPerKill} Slayer XP/kill • Superior: ${t.superiorName})`,
      location: `${t.zoneName} (Hero Lv.${t.minHeroLevel}+)`
    };
  });
  const supDef = SLAYER_UNLOCK_DEFS.superior_foes;
  const helmDef = SLAYER_UNLOCK_DEFS.slayer_helm;
  const supPct = Math.round(SUPERIOR_SPAWN_CHANCE * 100);
  const helmDmgPct = Math.round((SLAYER_HELM_DMG_MULT - 1) * 100);
  entries.push(
    {
      level: 1,
      category: 'rewards',
      name: `${supDef.name} (Superior Monsters)`,
      iconTemplateId: 'slayer_helm',
      detail: `Unlock from Vex for ${supDef.cost} Slayer Points: ${supPct}% chance for elite Superior monsters with massive bonus drops.`,
      location: 'Vex the Slayer Master (Valenhold)'
    },
    {
      level: 1,
      category: 'rewards',
      name: 'Black Slayer Helm',
      iconTemplateId: 'slayer_helm',
      detail: `Unlock from Vex for ${helmDef.cost} Slayer Points: +${helmDmgPct}% Damage & +${SLAYER_HELM_CRIT_BONUS}% Crit against your assigned Slayer Task monster!`,
      location: 'Vex the Slayer Master (Valenhold)'
    }
  );
  entries.sort((a, b) => a.level - b.level);

  return {
    key: 'slayer',
    name: 'Slayer',
    color: '#f43f5e',
    iconTemplateId: 'slayer_helm',
    summary: 'Accept hunting contracts from Vex in Valenhold Haven to build Streaks, earn Slayer Points, and unlock Superior foes.',
    categories: [
      { id: 'all', label: 'All' },
      { id: 'tasks', label: 'Assignments' },
      { id: 'rewards', label: 'Slayer Unlocks' }
    ],
    entries
  };
}

function buildCombatSkillGuide(key: 'combat' | 'defense'): SkillGuideDef {
  const meta = {
    combat: {
      name: 'Combat',
      color: '#f5b041',
      icon: 'iron_runeblade',
      summary:
        'Trained by every class through main attacks and combat abilities. Grants +1.15 Attack & Magic Power per level and +1% Crit every 5 levels.',
      weapons: [
        { level: 1, id: 'wooden_stick', note: 'Beginner Knight stick (Lv.1–9 • drops in Meadows in all rarities)' },
        { level: 1, id: 'toy_wand', note: 'Beginner Wizard wand (Lv.1–9 • drops in Meadows in all rarities)' },
        { level: 1, id: 'slingshot', note: 'Beginner Bowman slingshot (Lv.1–9 • free pebbles, no arrows needed)' },
        { level: FIRST_JOB_UNLOCK_LEVEL, id: 'iron_runeblade', note: '1st Job Knight starter blade (Hero Lv.10)' },
        { level: FIRST_JOB_UNLOCK_LEVEL, id: 'apprentice_staff', note: '1st Job Wizard starter staff (Hero Lv.10)' },
        { level: FIRST_JOB_UNLOCK_LEVEL, id: 'ashwood_bow', note: '1st Job Bowman starter bow (Hero Lv.10 • uses Arrows)' },
        { level: 12, id: 'valen_greatsword', note: '1st Job Knight steel longsword (Era 1 Heartland)' },
        { level: 12, id: 'frostweave_spire', note: '1st Job Wizard crystal spire (Era 1 Heartland)' },
        { level: 12, id: 'windrunner_longbow', note: '1st Job Bowman longbow (Era 1 Heartland)' },
        { level: 16, id: 'moonlit_claymore', note: 'Moonlit Crypt relic blade (Era 1 PQ)' },
        { level: 16, id: 'archlich_scepter', note: 'Starlight Arcana relic scepter (Era 1 PQ)' },
        { level: 16, id: 'eclipse_warbow', note: 'Masterwork crypt-yew warbow (Era 1 PQ)' },
        { level: 62, id: 'scorpion_fang_blade', note: 'Era 4 Sunscorched Dunes weapons (Hero Lv.62)' },
        { level: 84, id: 'glacier_greatsword', note: 'Era 5 Frostpeak Summit weapons (Hero Lv.84)' },
        { level: 122, id: 'caldera_sunblade', note: 'Era 7 Obsidian Caldera 2nd Job weapons (Hero Lv.122)' }
      ]
    },
    defense: {
      name: 'Defense',
      color: '#cbd5e1',
      icon: 'oak_buckler',
      summary: 'Trained by taking and blocking hits in combat. Grants +0.95 Defense per level against all monster attacks.',
      weapons: [
        { level: 1, id: 'squire_hauberk', note: 'Starter tunic / robe / jerkin (Beginner usable)' },
        { level: 4, id: 'pot_lid_buckler', note: 'Beginner Knight training lid offhand (Lv.4–9)' },
        { level: FIRST_JOB_UNLOCK_LEVEL, id: 'oak_buckler', note: '1st Job Knight starter shield (Hero Lv.10)' },
        { level: FIRST_JOB_UNLOCK_LEVEL, id: 'aegis_kite', note: 'Heavy Knight dungeon shield (1st Job)' },
        { level: 15, id: 'warden_plate', note: 'Era 1 Crypt Warden Cuirass (Hero Lv.15 Set piece)' },
        { level: 32, id: 'sanctuary_aegis_plate', note: 'Era 2 Masterwork Mithril Sanctuary Plate (Hero Lv.32)' },
        { level: 70, id: 'sunsteel_plate', note: 'Era 4 Sunsteel Nomad Cuirass (Hero Lv.70)' },
        { level: 84, id: 'frostguard_cuirass', note: 'Era 5 Frostguard Regalia Cuirass (Hero Lv.84)' },
        { level: 122, id: 'caldera_obsidian_plate', note: 'Era 7 Obsidian Caldera 2nd Job cuirass (Hero Lv.122)' }
      ]
    }
  }[key];

  const entries: SkillGuideEntry[] = [
    ...meta.weapons.map((w) => ({
      level: w.level,
      category: 'gear',
      name: ITEM_TEMPLATES[w.id]?.name ?? w.id,
      iconTemplateId: w.id,
      detail: w.note,
      location:
        w.level >= SUBCLASS_UNLOCK_LEVEL
          ? `Requires 2nd Job (Hero Lv.${SUBCLASS_UNLOCK_LEVEL})`
          : w.level >= FIRST_JOB_UNLOCK_LEVEL
            ? `Requires 1st Job (Hero Lv.${FIRST_JOB_UNLOCK_LEVEL})`
            : 'Available to Beginners'
    })),
    {
      level: 5,
      category: 'milestones',
      name: key === 'defense' ? 'Iron Guard I' : 'Precision Tier I (+1% Crit)',
      iconTemplateId: meta.icon,
      detail: key === 'defense' ? '+3.8 Defense from skill training.' : '+4.6 Power & +1% Crit Chance from skill mastery.'
    },
    {
      level: 10,
      category: 'milestones',
      name: key === 'defense' ? 'Iron Guard II' : 'Precision Tier II (+2% Crit)',
      iconTemplateId: meta.icon,
      detail: key === 'defense' ? '+8.55 Defense from skill training.' : '+10.35 Power & +2% Crit Chance from skill mastery.'
    },
    {
      level: FIRST_JOB_UNLOCK_LEVEL,
      category: 'milestones',
      name: `1st Job Advancement (Hero Lv.${FIRST_JOB_UNLOCK_LEVEL})`,
      iconTemplateId: meta.icon,
      detail: 'Graduate from Beginner to Knight, Wizard, or Bowman to wield real weapons and 1st Job abilities!'
    },
    {
      level: SUBCLASS_UNLOCK_LEVEL,
      category: 'milestones',
      name: `2nd Job Specialization (Hero Lv.${SUBCLASS_UNLOCK_LEVEL})`,
      iconTemplateId: meta.icon,
      detail: 'Master an elite 2nd Job specialization with massive passive bonuses & exclusive abilities!'
    }
  ].sort((a, b) => a.level - b.level);

  return {
    key,
    name: meta.name,
    color: meta.color,
    iconTemplateId: meta.icon,
    summary: meta.summary,
    categories: [
      { id: 'all', label: 'All' },
      { id: 'gear', label: 'Gear & Weapons' },
      { id: 'milestones', label: 'Milestones' }
    ],
    entries
  };
}

function buildWayfaringGuide(): SkillGuideDef {
  const entries: SkillGuideEntry[] = Object.values(WAYFARING_OBSTACLES)
    .map((obs) => ({
      level: obs.reqLevel,
      category: obs.circuitIndex ? 'circuits' : 'shortcuts',
      name: obs.name,
      iconTemplateId: 'wayfarer_mark',
      detail: `${obs.xp} XP${obs.lapBonusXp ? ` (+${obs.lapBonusXp} Lap Bonus)` : ''} • ${Math.round(obs.markChance * 100)}% Wayfarer Mark chance — ${obs.summary}`,
      location: obs.location
    }))
    .sort((a, b) => a.level - b.level);

  return {
    key: 'wayfaring',
    name: 'Wayfaring',
    color: '#34d399',
    iconTemplateId: 'wayfarer_stride_boots',
    summary:
      'Run scenic town trail circuits & unlock real regional shortcuts across the realm. Earns Wayfarer Marks and permanent Move Speed + Movement-Ability Cooldown Reduction for every class!',
    categories: [
      { id: 'all', label: 'All' },
      { id: 'circuits', label: 'Trail Circuits' },
      { id: 'shortcuts', label: 'Shortcuts' }
    ],
    entries
  };
}

function buildFarmingGuide(): SkillGuideDef {
  const seedEntries: SkillGuideEntry[] = Object.values(FARM_SEED_DEFS).map((seed) => ({
    level: seed.reqLevel,
    category: 'crops',
    name: seed.cropName,
    iconTemplateId: seed.outputTemplateId,
    detail: `Grows in ${Math.round(seed.growDurationMs / 1000)}s (even offline!) • ${seed.plantXp} plant / ${seed.harvestXp} harvest XP • ${seed.minYield}–${seed.maxYield}× yield — ${seed.summary}`,
    location: 'Seeds sold by Skilling Vendor / Merchant & dropped from wild Herbs & Trees'
  }));
  const plotEntries: SkillGuideEntry[] = Object.values(FARM_PLOT_CATALOG).map((plot) => ({
    level: plot.reqLevel,
    category: 'plots',
    name: plot.name,
    iconTemplateId: 'wheat_seed',
    detail: `Persistent real-time Farm Plot (Water to cut grow time by 25%).`,
    location: plot.location
  }));
  return {
    key: 'farming',
    name: 'Farming',
    color: '#84cc16',
    iconTemplateId: 'golden_wheat',
    summary:
      'Plant persistent crops & herbs across 6 realm Farm Plots that grow even offline. Feeds Cooking, Herblore, Fletching & Ranching while granting permanent Max HP & Bonus Harvest Yield!',
    categories: [
      { id: 'all', label: 'All' },
      { id: 'crops', label: 'Crops & Herbs' },
      { id: 'plots', label: 'Realm Plots' }
    ],
    entries: [...seedEntries, ...plotEntries].sort((a, b) => a.level - b.level)
  };
}

function buildRanchingGuide(): SkillGuideDef {
  const animalEntries: SkillGuideEntry[] = Object.values(RANCH_ANIMAL_DEFS).map((animal) => {
    const produceNames = animal.produce
      .map((p) => `${p.minQty}–${p.maxQty}× ${ITEM_TEMPLATES[p.templateId]?.name ?? p.templateId}`)
      .join(' + ');
    return {
      level: animal.reqLevel,
      category: 'livestock',
      name: animal.name,
      iconTemplateId: animal.produce[0]?.templateId ?? 'ranch_egg',
      detail: `${animal.adoptCostGold}g adopt • ${Math.round(animal.cycleMs / 1000)}s cycle • ${animal.collectXp} XP • Yields ${produceNames} — ${animal.summary}`,
      location: 'Adopt in any unlocked Ranch Pasture Pen (100% non-violent homestead care!)'
    };
  });
  const penEntries: SkillGuideEntry[] = Object.values(RANCH_PEN_CATALOG).map((pen) => ({
    level: pen.reqLevel,
    category: 'pastures',
    name: pen.name,
    iconTemplateId: 'ranch_feed',
    detail: 'Persistent Ranch Pasture Pen — feed animals with Ranch Feed or Golden Wheat (-30% timer & Happy Streak).',
    location: pen.location
  }));
  return {
    key: 'ranching',
    name: 'Ranching',
    color: '#fb923c',
    iconTemplateId: 'ranch_egg',
    summary:
      'Cozy, 100% non-violent livestock care across 5 realm pastures. Feed & tend happy animals to produce eggs, milk, wool, plume feathers, honey & homestead ranch provisions while earning permanent Defense & Passive HP Regen!',
    categories: [
      { id: 'all', label: 'All' },
      { id: 'livestock', label: 'Livestock' },
      { id: 'pastures', label: 'Pastures' }
    ],
    entries: [...animalEntries, ...penEntries].sort((a, b) => a.level - b.level)
  };
}

let cachedGuides: Record<SkillGuideKey, SkillGuideDef> | null = null;

function attachMilestonesToGuide(guide: SkillGuideDef): SkillGuideDef {
  const mDef = SKILL_MILESTONE_DEFS[guide.key];
  if (!mDef) return guide;
  const milestoneEntries: SkillGuideEntry[] = mDef.tiers.map((tier) => ({
    level: tier.level,
    category: 'milestones',
    name: `${mDef.title} (Lv.${tier.level})`,
    iconTemplateId: guide.iconTemplateId,
    detail: `Permanent account boost for all classes: ${tier.label}`,
    location: mDef.summary
  }));
  const hasCategory = guide.categories.some((c) => c.id === 'milestones');
  return {
    ...guide,
    categories: hasCategory ? guide.categories : [...guide.categories, { id: 'milestones', label: 'Boosts' }],
    entries: [...guide.entries, ...milestoneEntries].sort((a, b) => a.level - b.level)
  };
}

export function getSkillGuide(key: SkillGuideKey): SkillGuideDef {
  if (!cachedGuides) {
    cachedGuides = {
      fishing: attachMilestonesToGuide(buildFishingGuide()),
      woodcutting: attachMilestonesToGuide(buildWoodcuttingGuide()),
      cooking: attachMilestonesToGuide(buildCookingGuide()),
      mining: attachMilestonesToGuide(buildMiningGuide()),
      smithing: attachMilestonesToGuide(buildSmithingGuide()),
      fletching: attachMilestonesToGuide(buildFletchingGuide()),
      crafting: attachMilestonesToGuide(buildCraftingGuide()),
      herblore: attachMilestonesToGuide(buildHerbloreGuide()),
      runecrafting: attachMilestonesToGuide(buildRunecraftingGuide()),
      slayer: attachMilestonesToGuide(buildSlayerGuide()),
      wayfaring: attachMilestonesToGuide(buildWayfaringGuide()),
      farming: attachMilestonesToGuide(buildFarmingGuide()),
      ranching: attachMilestonesToGuide(buildRanchingGuide()),
      combat: buildCombatSkillGuide('combat'),
      defense: buildCombatSkillGuide('defense')
    };
  }
  return cachedGuides[key];
}
