import { applyPixelOutline, makeCanvas, px } from './pixelArt';

/**
 * Canonical material palettes aligned 1:1 with Lutik's smelted bars, ores, logs,
 * hides, silks, rune essences, and altering boss cores.
 *
 * Every forged item draws its base material colors directly from the resources used
 * to craft it, and only shifts / gains glow accents when an altering reagent
 * (Rune Essence, Slime Gel, Blightwood Heartcore, Archlich Phylactery Core,
 * Ashen Titan Core, Emberroot, or secondary alloy) is part of the recipe.
 */
export interface MaterialRamp {
  dark: string;
  mid: string;
  hi: string;
  edge: string;
}

export const RESOURCE_PALETTES = {
  bronze: { dark: '#78350f', mid: '#c96f1d', hi: '#f5b041', edge: '#fde68a' },
  iron: { dark: '#475569', mid: '#94a3b8', hi: '#cbd5e1', edge: '#f8fafc' },
  mithril: { dark: '#075985', mid: '#0ea5e9', hi: '#38bdf8', edge: '#e0f2fe' },
  starlight: { dark: '#581c87', mid: '#9333ea', hi: '#c084fc', edge: '#f3e8ff' },
  magma: { dark: '#9a3412', mid: '#ea580c', hi: '#f97316', edge: '#fef08a' },
  obsidian: { dark: '#181326', mid: '#3b2d5e', hi: '#6d28d9', edge: '#ddd6fe' },
  oak: { dark: '#4f2f18', mid: '#7d4d27', hi: '#a36b3b', edge: '#d9b077' },
  birch: { dark: '#9e978b', mid: '#dcd7cc', hi: '#f0ede4', edge: '#ffffff' },
  willow: { dark: '#3b4a30', mid: '#63734f', hi: '#85996c', edge: '#bdd1a1' },
  elderwood: { dark: '#2e1e38', mid: '#4e3361', hi: '#7e5a9b', edge: '#ffb84d' },
  ashen: { dark: '#1c1917', mid: '#3b3330', hi: '#574c47', edge: '#fb923c' },
  boar_hide: { dark: '#4a2713', mid: '#7c4422', hi: '#b06c3c', edge: '#d9a473' },
  wolf_pelt: { dark: '#3b3d42', mid: '#737780', hi: '#cbd5e1', edge: '#f8fafc' },
  spider_silk: { dark: '#94a3b8', mid: '#dbe4ee', hi: '#f1f5f9', edge: '#ffffff' },
  rune_essence: { dark: '#6d28d9', mid: '#a78bfa', hi: '#d8b4fe', edge: '#ffffff' },
  pure_rune: { dark: '#0284c7', mid: '#38bdf8', hi: '#bae6fd', edge: '#fef08a' },
  caldera_rune: { dark: '#c2410c', mid: '#f97316', hi: '#e879f9', edge: '#fef08a' },
  heartcore: { dark: '#14532d', mid: '#16a34a', hi: '#4ade80', edge: '#bbf7d0' },
  phylactery: { dark: '#581c87', mid: '#a855f7', hi: '#e879f9', edge: '#fae8ff' },
  ashen_titan: { dark: '#7f1d1d', mid: '#ef4444', hi: '#fb923c', edge: '#fef08a' },
  golem_shard: { dark: '#44403c', mid: '#78716c', hi: '#f59e0b', edge: '#fef08a' }
} as const satisfies Record<string, MaterialRamp>;

export type ResourceKey = keyof typeof RESOURCE_PALETTES;

export interface ForgedItemVisualSpec {
  kind:
    | 'reagent'
    | 'sword'
    | 'bow'
    | 'staff'
    | 'helm'
    | 'armor'
    | 'boots'
    | 'gloves'
    | 'shield'
    | 'quiver'
    | 'grimoire'
    | 'cape'
    | 'amulet'
    | 'ring'
    | 'axe';
  shape: string;
  primaryResource: ResourceKey;
  secondaryResource?: ResourceKey;
  alteration?: ResourceKey;
}

interface SwordRenderCfg {
  shape:
    | 'shortsword'
    | 'broadsword'
    | 'longsword'
    | 'claymore'
    | 'warblade'
    | 'cryptblade'
    | 'citadel_broad'
    | 'sovereign_claymore'
    | 'glacier_serrated'
    | 'curved_tide'
    | 'sunburst_bastard'
    | 'jagged_volcanic';
  blade: MaterialRamp;
  guard: MaterialRamp;
  grip: string;
  pommel: string;
  accent?: string;
  edgeTint?: string;
}

function drawForgedSword24(cfg: SwordRenderCfg): HTMLCanvasElement {
  const { shape, blade, guard, grip, pommel, accent, edgeTint } = cfg;
  const c = makeCanvas(24, 24, (ctx) => {
    const isShort = shape === 'shortsword';
    const isHeavy =
      shape === 'broadsword' ||
      shape === 'claymore' ||
      shape === 'cryptblade' ||
      shape === 'citadel_broad' ||
      shape === 'sovereign_claymore' ||
      shape === 'glacier_serrated' ||
      shape === 'sunburst_bastard' ||
      shape === 'jagged_volcanic';
    const len = isShort ? 10 : shape === 'sovereign_claymore' || shape === 'claymore' || shape === 'jagged_volcanic' ? 13 : 12;
    const startX = isShort ? 17 : 18;
    const startY = isShort ? 5 : 4;
    const edgeCol = edgeTint ?? blade.edge;

    for (let i = 0; i < len; i++) {
      const curveShift = shape === 'curved_tide' ? (i < 4 ? -1 : i > 8 ? 1 : 0) : 0;
      const bx = startX - i + curveShift;
      const by = startY + i;
      const w = isHeavy ? 4 : 3;
      px(ctx, bx, by, edgeCol, 1, 2);
      px(ctx, bx + 1, by, blade.hi, 1, 2);
      if (w >= 4) {
        px(ctx, bx + 2, by, blade.mid, 1, 2);
        px(ctx, bx + 3, by + 1, blade.dark, 1, 2);
      } else {
        px(ctx, bx + 2, by + 1, blade.dark, 1, 2);
      }
      // Distinct silhouette blade features
      if (shape === 'glacier_serrated' && i % 3 === 1 && i < 10) {
        px(ctx, bx - 1, by, edgeCol, 1, 1);
      } else if (shape === 'jagged_volcanic' && i % 3 === 0 && i < 10) {
        px(ctx, bx + 4, by, '#f97316', 1, 2);
        px(ctx, bx, by, '#fde047', 1, 1);
      } else if (shape === 'citadel_broad' && i % 2 === 0 && i < 10) {
        px(ctx, bx, by, '#38bdf8', 1, 1);
      } else if (shape === 'broadsword' && i > 1 && i < 9) {
        // Double fuller groove along the broad bronze blade
        px(ctx, bx + 2, by, blade.dark, 1, 1);
      }
    }

    // Blade tip silhouette
    if (shape === 'shortsword') {
      px(ctx, 18, 4, edgeCol, 2, 2);
    } else if (shape === 'curved_tide') {
      px(ctx, 18, 2, edgeCol, 2, 2);
      px(ctx, 17, 3, blade.hi, 2, 2);
    } else if (shape === 'jagged_volcanic' || shape === 'sunburst_bastard') {
      px(ctx, 19, 2, '#fef08a', 2, 2);
      px(ctx, 18, 3, edgeCol, 2, 2);
    } else {
      px(ctx, 19, 3, edgeCol, 2, 2);
      px(ctx, 18, 3, blade.hi, 2, 1);
    }

    // Alteration runes / glowing veins embedded in fuller
    if (accent) {
      px(ctx, 15, 7, accent, 2, 1);
      px(ctx, 12, 10, accent, 2, 1);
      if (shape === 'sovereign_claymore' || shape === 'cryptblade' || shape === 'jagged_volcanic' || shape === 'curved_tide') {
        px(ctx, 10, 12, '#ffffff', 1, 1);
      }
    }

    // Distinct crossguards per blade class
    if (shape === 'sunburst_bastard') {
      // Flared solar-wing guard
      px(ctx, 4, 9, guard.edge, 3, 2);
      px(ctx, 6, 11, guard.hi, 4, 2);
      px(ctx, 9, 14, guard.mid, 4, 2);
      px(ctx, 12, 17, guard.edge, 3, 2);
      px(ctx, 8, 13, '#fef08a', 2, 2);
    } else if (shape === 'warblade' || shape === 'glacier_serrated' || shape === 'sovereign_claymore') {
      // Wide swept winged crossguard
      px(ctx, 3, 10, guard.hi, 3, 2);
      px(ctx, 5, 11, guard.mid, 3, 2);
      px(ctx, 7, 13, guard.hi, 3, 2);
      px(ctx, 9, 15, guard.mid, 3, 2);
      px(ctx, 11, 17, guard.dark, 3, 2);
      px(ctx, 13, 18, guard.hi, 2, 2);
    } else if (shape === 'cryptblade') {
      // Horned necromantic crossguard with glowing soul core
      px(ctx, 4, 10, guard.dark, 3, 2);
      px(ctx, 6, 12, guard.mid, 4, 3);
      px(ctx, 9, 15, guard.mid, 4, 3);
      px(ctx, 12, 17, guard.dark, 2, 3);
      px(ctx, 8, 13, accent ?? '#e879f9', 2, 2);
    } else if (shape === 'shortsword') {
      // Compact bronze shortsword guard
      px(ctx, 6, 12, guard.hi, 3, 2);
      px(ctx, 8, 14, guard.mid, 3, 2);
      px(ctx, 10, 16, guard.dark, 2, 2);
    } else {
      px(ctx, 5, 11, guard.hi, 3, 2);
      px(ctx, 7, 13, guard.mid, 3, 2);
      px(ctx, 9, 15, guard.mid, 3, 2);
      px(ctx, 11, 17, guard.dark, 2, 2);
      if (isHeavy) {
        px(ctx, 4, 10, guard.edge, 2, 2);
        px(ctx, 12, 18, guard.hi, 2, 2);
      }
    }

    // Wrapped grip
    px(ctx, 6, 15, grip, 2, 2);
    px(ctx, 5, 16, grip, 2, 2);
    px(ctx, 4, 17, grip, 2, 2);

    // Pommel
    px(ctx, 3, 18, pommel, 3, 3);
    px(ctx, 3, 18, '#ffffff', 1, 1);
  });
  return applyPixelOutline(c, '#181312');
}

interface BowRenderCfg {
  shape: 'shortbow' | 'silk_oak' | 'birch_hunter' | 'heartwood' | 'mithril_recurve' | 'phylactery' | 'citadel_recurve' | 'ashen_sovereign' | 'aurora_greatbow' | 'astral_tide' | 'sunsteel_long' | 'caldera_ash';
  limb: MaterialRamp;
  tip: string;
  str: string;
  arrowShaft: string;
  fletch: string;
  head: string;
  accent?: string;
}

function drawForgedBow24(cfg: BowRenderCfg): HTMLCanvasElement {
  const { shape, limb, tip, str, arrowShaft, fletch, head, accent } = cfg;
  const c = makeCanvas(24, 24, (ctx) => {
    const isShort = shape === 'shortbow';
    const isRecurve =
      shape === 'mithril_recurve' ||
      shape === 'citadel_recurve' ||
      shape === 'aurora_greatbow' ||
      shape === 'astral_tide' ||
      shape === 'ashen_sovereign';

    // Tips (recurved tips flick outward!)
    if (isRecurve) {
      px(ctx, 5, 3, tip, 4, 2);
      px(ctx, 5, 19, tip, 4, 2);
    } else if (isShort) {
      px(ctx, 7, 5, tip, 3, 2);
      px(ctx, 7, 17, tip, 3, 2);
    } else {
      px(ctx, 6, 4, tip, 3, 2);
      px(ctx, 6, 18, tip, 3, 2);
    }

    // Upper & lower bow limbs
    px(ctx, 9, isShort ? 6 : 5, limb.hi, 3, 2);
    px(ctx, 12, isShort ? 7 : 6, limb.mid, 3, 3);
    px(ctx, 14, 9, limb.mid, 3, 6);
    px(ctx, 14, 10, limb.hi, 1, 4);
    px(ctx, 16, 10, limb.dark, 1, 4);
    px(ctx, 12, isShort ? 14 : 15, limb.mid, 3, 3);
    px(ctx, 9, isShort ? 16 : 17, limb.hi, 3, 2);

    // Birch charcoal bark flecks / Obsidian-Ashen ember cracks / Metal grip bands
    if (shape === 'birch_hunter' || shape === 'heartwood') {
      px(ctx, 13, 7, '#3b3732', 1, 1);
      px(ctx, 15, 11, '#3b3732', 1, 1);
      px(ctx, 13, 16, '#3b3732', 1, 1);
    } else if (shape === 'caldera_ash' || shape === 'ashen_sovereign') {
      px(ctx, 14, 8, '#f97316', 2, 1);
      px(ctx, 15, 12, '#fde047', 1, 2);
      px(ctx, 14, 15, '#f97316', 2, 1);
    } else if (shape === 'sunsteel_long') {
      px(ctx, 15, 10, '#fef08a', 2, 4);
      px(ctx, 17, 11, '#f97316', 1, 2);
    } else if (shape === 'phylactery') {
      px(ctx, 15, 10, '#e879f9', 2, 4);
    } else if (accent) {
      px(ctx, 14, 11, accent, 2, 2);
    }

    // Grip wrap at center riser
    px(ctx, 14, 11, tip, 2, 2);

    // Bowstring
    px(ctx, isShort ? 8 : 7, isShort ? 7 : 5, str, 1, isShort ? 10 : 14);

    // Knocked arrow
    px(ctx, 4, 11, fletch, 3, 3);
    px(ctx, 7, 12, arrowShaft, 11, 1);
    px(ctx, 17, 11, head, 3, 3);
    px(ctx, 19, 12, '#ffffff', 1, 1);
  });
  return applyPixelOutline(c, '#181614');
}

interface StaffRenderCfg {
  shape:
    | 'bronze_bound'
    | 'sunleaf'
    | 'iron_cage'
    | 'heartwood'
    | 'mithril_crescent'
    | 'phylactery_spire'
    | 'citadel_staff'
    | 'ashen_scepter'
    | 'glacier_spire'
    | 'astral_astrolabe'
    | 'sunsteel_conduit'
    | 'caldera_prong';
  shaft: MaterialRamp;
  metal: MaterialRamp;
  orb: MaterialRamp;
  spark?: string;
}

function drawForgedStaff24(cfg: StaffRenderCfg): HTMLCanvasElement {
  const { shape, shaft, metal, orb, spark } = cfg;
  const c = makeCanvas(24, 24, (ctx) => {
    // Diagonal shaft
    for (let i = 0; i < 12; i++) {
      const sx = 4 + i;
      const sy = 19 - i;
      px(ctx, sx, sy, shaft.hi, 2, 1);
      px(ctx, sx + 1, sy + 1, shaft.mid, 2, 1);
      if (shape === 'iron_cage' && i % 3 === 1) {
        px(ctx, sx + 1, sy, '#3b3732', 1, 1); // Birch bark ticks
      } else if (shape === 'caldera_prong' && i % 3 === 0) {
        px(ctx, sx + 1, sy, '#f97316', 1, 1); // Ember veins in ashen wood
      }
    }

    // Distinct ornate staff head cradles
    if (shape === 'mithril_crescent' || shape === 'astral_astrolabe') {
      // Sweeping crescent moon / astrolabe cradle
      px(ctx, 12, 5, metal.hi, 2, 5);
      px(ctx, 13, 9, metal.mid, 6, 2);
      px(ctx, 18, 4, metal.hi, 2, 6);
      px(ctx, 14, 3, metal.edge, 4, 1);
    } else if (shape === 'caldera_prong' || shape === 'ashen_scepter') {
      // Jagged volcanic / sovereign twin-fork prongs
      px(ctx, 12, 4, metal.dark, 2, 6);
      px(ctx, 13, 8, metal.mid, 6, 2);
      px(ctx, 18, 3, metal.mid, 2, 7);
      px(ctx, 12, 3, metal.edge, 2, 2);
      px(ctx, 19, 2, metal.edge, 2, 2);
    } else if (shape === 'glacier_spire') {
      // Pointed crystalline frost spire frame
      px(ctx, 13, 6, metal.mid, 6, 4);
      px(ctx, 15, 2, metal.edge, 2, 4);
      px(ctx, 13, 4, metal.hi, 2, 3);
      px(ctx, 18, 5, metal.hi, 2, 3);
    } else if (shape === 'sunsteel_conduit') {
      // Radiant sunburst collar
      px(ctx, 13, 7, metal.mid, 6, 3);
      px(ctx, 15, 2, metal.edge, 2, 2);
      px(ctx, 19, 6, metal.edge, 2, 2);
      px(ctx, 12, 5, metal.hi, 2, 2);
    } else {
      // Classic bound / iron-cage / phylactery cradle
      px(ctx, 13, 6, metal.mid, 6, 2);
      px(ctx, 14, 9, metal.dark, 5, 2);
      px(ctx, 13, 4, metal.hi, 2, 4);
      px(ctx, 18, 5, metal.hi, 2, 5);
    }

    // Glowing arcane focus crystal / orb
    px(ctx, 15, 4, orb.dark, 4, 5);
    px(ctx, 15, 4, orb.mid, 3, 4);
    px(ctx, 16, 5, orb.hi, 2, 2);
    px(ctx, 16, 5, orb.edge, 1, 1);

    if (spark) {
      px(ctx, 16, 2, spark, 2, 1);
      px(ctx, 19, 4, spark, 1, 2);
    }

    // Metal butt ferrule
    px(ctx, 3, 19, metal.mid, 2, 2);
    px(ctx, 3, 19, metal.edge, 1, 1);
  });
  return applyPixelOutline(c, '#16161f');
}

interface HelmRenderCfg {
  shape:
    | 'nasal'
    | 'cowl'
    | 'forged_cap'
    | 'barbute'
    | 'diadem'
    | 'horned_greathelm'
    | 'winged_crown'
    | 'spiked_sovereign';
  primary: MaterialRamp;
  secondary?: MaterialRamp;
  trim: string;
  accent?: string;
}

function drawForgedHelm24(cfg: HelmRenderCfg): HTMLCanvasElement {
  const { shape, primary, secondary, trim, accent } = cfg;
  const sec = secondary ?? primary;
  const c = makeCanvas(24, 24, (ctx) => {
    if (shape === 'nasal') {
      // Open-face Bronze Pioneer Nasal Helm with brow rivet strip & noseguard
      px(ctx, 7, 5, primary.hi, 10, 3);
      px(ctx, 5, 8, primary.mid, 14, 6);
      px(ctx, 7, 6, primary.edge, 5, 2);
      px(ctx, 15, 8, primary.dark, 4, 6);
      // Brow reinforcement band with rivets
      px(ctx, 5, 11, primary.dark, 14, 2);
      px(ctx, 7, 11, trim, 2, 1);
      px(ctx, 11, 11, trim, 2, 1);
      px(ctx, 15, 11, trim, 2, 1);
      // Cheek flaps & nasal guard bar
      px(ctx, 5, 13, primary.mid, 3, 5);
      px(ctx, 16, 13, primary.dark, 3, 5);
      px(ctx, 11, 12, primary.hi, 2, 6);
      px(ctx, 11, 12, primary.edge, 1, 4);
      // Shaded open face interior
      px(ctx, 8, 13, '#261d17', 3, 4);
      px(ctx, 13, 13, '#261d17', 3, 4);
    } else if (shape === 'cowl') {
      // Pointed Runewoven Oak Mage Cowl with glowing rune hood border
      px(ctx, 10, 3, primary.hi, 5, 3);
      px(ctx, 7, 5, primary.mid, 10, 4);
      px(ctx, 5, 8, primary.mid, 14, 9);
      px(ctx, 4, 15, primary.dark, 16, 5);
      px(ctx, 8, 5, primary.hi, 5, 3);
      // Deep hooded face opening
      px(ctx, 8, 9, '#19131c', 8, 8);
      px(ctx, 9, 10, '#271e30', 6, 6);
      // Glowing Rune Essence brow & cloak trim
      px(ctx, 7, 8, trim, 10, 2);
      px(ctx, 11, 7, accent ?? '#ffffff', 2, 2);
      px(ctx, 6, 17, trim, 12, 2);
      // Subtle glowing eyes under cowl shadow
      px(ctx, 9, 12, accent ?? trim, 2, 1);
      px(ctx, 13, 12, accent ?? trim, 2, 1);
    } else if (shape === 'forged_cap') {
      // Heartland Forged Helm: Bronze dome + russet Boar Hide cheek-guards + Spider Silk crest trim!
      // Crisp spider-silk plume ridge along crown
      px(ctx, 10, 3, trim, 4, 3);
      px(ctx, 11, 3, '#ffffff', 2, 2);
      // Hammered Bronze dome
      px(ctx, 6, 6, primary.mid, 12, 7);
      px(ctx, 5, 8, primary.mid, 14, 5);
      px(ctx, 7, 6, primary.hi, 5, 3);
      px(ctx, 8, 6, primary.edge, 3, 1);
      px(ctx, 15, 8, primary.dark, 4, 5);
      // Silver Spider Silk brow band
      px(ctx, 5, 11, trim, 14, 1);
      // Russet Boar Hide stitched cheek-plates & chin wrap
      px(ctx, 5, 12, sec.mid, 4, 7);
      px(ctx, 6, 13, sec.hi, 2, 4);
      px(ctx, 15, 12, sec.dark, 4, 7);
      px(ctx, 7, 17, sec.dark, 10, 2);
      // Visor slit & forged Bronze nasal bridge
      px(ctx, 9, 12, '#1f1916', 6, 4);
      px(ctx, 11, 11, primary.hi, 2, 5);
    } else if (shape === 'barbute') {
      // Bronze Bulwark Barbute: heavy Bronze dome with Iron T-visor frame & Iron-bolted crest!
      // Raised Iron-reinforced dorsal crest
      px(ctx, 10, 3, sec.hi, 4, 4);
      px(ctx, 11, 3, sec.edge, 2, 2);
      // Heavy Bronze dome
      px(ctx, 6, 6, primary.mid, 12, 12);
      px(ctx, 5, 8, primary.mid, 14, 9);
      px(ctx, 7, 6, primary.hi, 5, 4);
      px(ctx, 8, 6, primary.edge, 3, 2);
      px(ctx, 15, 8, primary.dark, 4, 9);
      // Heavy Iron brow band & riveted T-visor trim
      px(ctx, 5, 10, sec.mid, 14, 2);
      px(ctx, 6, 10, sec.edge, 4, 1);
      px(ctx, 7, 12, '#1a1512', 10, 2);
      px(ctx, 10, 12, '#1a1512', 4, 6);
      // Iron jaw frame bordering the T-visor
      px(ctx, 6, 14, sec.mid, 4, 5);
      px(ctx, 14, 14, sec.dark, 4, 5);
      px(ctx, 7, 15, sec.hi, 2, 2);
    } else if (shape === 'diadem') {
      // Emberglass Crown: Starlight violet filigree circlet + Pure Rune cyan-gold prismatic spires!
      px(ctx, 4, 13, primary.dark, 16, 5);
      px(ctx, 5, 13, primary.mid, 14, 3);
      px(ctx, 6, 13, primary.hi, 8, 2);
      // Tall prismatic filigree spires
      px(ctx, 5, 8, primary.hi, 2, 6);
      px(ctx, 17, 8, primary.mid, 2, 6);
      px(ctx, 8, 7, primary.hi, 2, 7);
      px(ctx, 14, 7, primary.mid, 2, 7);
      px(ctx, 10, 4, primary.edge, 4, 10);
      // Faceted Pure Rune prismatic crystal centerpiece & flanking gems
      px(ctx, 10, 9, sec.dark, 4, 6);
      px(ctx, 11, 10, sec.mid, 2, 4);
      px(ctx, 11, 10, '#ffffff', 1, 2);
      px(ctx, 6, 14, accent ?? '#fef08a', 2, 2);
      px(ctx, 16, 14, accent ?? '#fef08a', 2, 2);
    } else if (shape === 'horned_greathelm') {
      // Frostguard Greathelm: Starlight-violet & Frost-crystal swept horns with Magma-gold heated brow!
      // Swept crystalline horns
      px(ctx, 2, 5, sec.hi, 3, 4);
      px(ctx, 3, 4, '#ffffff', 2, 2);
      px(ctx, 4, 8, sec.mid, 3, 3);
      px(ctx, 19, 5, sec.hi, 3, 4);
      px(ctx, 19, 4, '#ffffff', 2, 2);
      px(ctx, 17, 8, sec.mid, 3, 3);
      // Armored full greathelm dome
      px(ctx, 6, 6, primary.mid, 12, 13);
      px(ctx, 7, 6, primary.hi, 5, 4);
      px(ctx, 15, 7, primary.dark, 3, 11);
      // Alloyed Magma-gold heated crown band & nasal cross
      px(ctx, 6, 9, trim, 12, 2);
      px(ctx, 11, 7, trim, 2, 11);
      // Glowing frost-lit visor eyes
      px(ctx, 7, 11, '#121824', 10, 3);
      px(ctx, 8, 12, accent ?? '#67e8f9', 2, 1);
      px(ctx, 14, 12, accent ?? '#67e8f9', 2, 1);
      // Breather grille
      px(ctx, 8, 16, primary.dark, 8, 2);
    } else if (shape === 'winged_crown') {
      // Masterwork Sanctuary Crown: Mithril azure dome + Starlight violet crest + Magma-gold wings!
      // Swept Magma-gold feathered temple wings
      px(ctx, 2, 6, trim, 4, 3);
      px(ctx, 3, 9, trim, 3, 4);
      px(ctx, 2, 6, '#fef08a', 2, 2);
      px(ctx, 18, 6, trim, 4, 3);
      px(ctx, 18, 9, trim, 3, 4);
      px(ctx, 20, 6, '#fef08a', 2, 2);
      // Starlight violet crown spire
      px(ctx, 9, 3, sec.mid, 6, 4);
      px(ctx, 11, 2, sec.edge, 2, 4);
      // Gleaming Azure Mithril helm dome
      px(ctx, 6, 6, primary.mid, 12, 13);
      px(ctx, 7, 6, primary.hi, 5, 4);
      px(ctx, 8, 6, primary.edge, 3, 2);
      px(ctx, 15, 7, primary.dark, 3, 11);
      // Magma-gold brow crown & radiant visor
      px(ctx, 6, 9, trim, 12, 2);
      px(ctx, 7, 11, '#121824', 10, 3);
      px(ctx, 8, 12, accent ?? '#f3e8ff', 2, 1);
      px(ctx, 14, 12, accent ?? '#f3e8ff', 2, 1);
      px(ctx, 11, 10, '#fef08a', 2, 6);
    } else {
      // Spiked Obsidian Sovereign Crown: volcanic obsidian jagged crown + blazing Magma core!
      // Tall jagged obsidian horns/spires
      px(ctx, 4, 4, primary.mid, 3, 8);
      px(ctx, 5, 3, primary.edge, 1, 3);
      px(ctx, 17, 4, primary.mid, 3, 8);
      px(ctx, 18, 3, primary.edge, 1, 3);
      px(ctx, 10, 2, primary.hi, 4, 8);
      px(ctx, 11, 2, primary.edge, 2, 3);
      // Dark volcanic obsidian helm body
      px(ctx, 6, 7, primary.dark, 12, 12);
      px(ctx, 7, 8, primary.mid, 10, 9);
      px(ctx, 8, 8, primary.hi, 4, 3);
      // Incandescent Magma fissure veins & blazing eyes
      px(ctx, 6, 10, trim, 12, 2);
      px(ctx, 11, 7, '#fef08a', 2, 5);
      px(ctx, 7, 12, '#0c0a0d', 10, 3);
      px(ctx, 8, 13, '#fb923c', 3, 1);
      px(ctx, 13, 13, '#fb923c', 3, 1);
      px(ctx, 9, 13, '#fef08a', 1, 1);
      px(ctx, 14, 13, '#fef08a', 1, 1);
      px(ctx, 8, 16, trim, 8, 2);
    }
  });
  return applyPixelOutline(c, '#171312');
}

interface ArmorRenderCfg {
  shape:
    | 'brigandine'
    | 'boarhide_vest'
    | 'hauberk_mail'
    | 'apron'
    | 'bulwark_plate'
    | 'stalker_jerkin'
    | 'fluted_plate'
    | 'citadel_plate'
    | 'spell_robe'
    | 'glacial_plate'
    | 'sovereign_plate'
    | 'sunburst_plate'
    | 'cathedral_plate'
    | 'volcanic_plate';
  primary: MaterialRamp;
  secondary: MaterialRamp;
  trim: string;
  accent?: string;
}

function drawForgedArmor24(cfg: ArmorRenderCfg): HTMLCanvasElement {
  const { shape, primary, secondary, trim, accent } = cfg;
  const c = makeCanvas(24, 24, (ctx) => {
    if (shape === 'boarhide_vest') {
      // Rugged sleeveless russet Boar Hide vest with fur collar & Bronze studs/buckle
      px(ctx, 6, 5, primary.hi, 12, 3); // Bristly fur shoulder trim
      px(ctx, 6, 7, primary.mid, 12, 12);
      px(ctx, 7, 8, primary.hi, 5, 7);
      px(ctx, 14, 8, primary.dark, 4, 10);
      px(ctx, 10, 5, '#20150e', 4, 3); // V-neck
      // Center leather lacing + Bronze studs & belt
      px(ctx, 11, 8, primary.dark, 2, 7);
      px(ctx, 8, 9, trim, 1, 1);
      px(ctx, 15, 9, trim, 1, 1);
      px(ctx, 6, 15, '#3b2110', 12, 2);
      px(ctx, 10, 15, trim, 4, 2);
      px(ctx, 11, 15, secondary.edge, 2, 1);
    } else if (shape === 'apron') {
      // Hearthstone Chef Apron: Oak-tanned & warm cream culinary apron with Bronze clasps
      px(ctx, 8, 4, primary.mid, 2, 4); // Neck strap left
      px(ctx, 14, 4, primary.mid, 2, 4); // Neck strap right
      px(ctx, 7, 7, '#f5ecd7', 10, 13);
      px(ctx, 8, 8, '#ffffff', 5, 9);
      px(ctx, 14, 8, '#d6c7a9', 3, 11);
      // Oak-brown stitched bib pocket & waist ties
      px(ctx, 7, 13, primary.mid, 10, 2);
      px(ctx, 5, 13, primary.dark, 2, 3);
      px(ctx, 17, 13, primary.dark, 2, 3);
      px(ctx, 8, 16, primary.hi, 8, 3);
      // Bronze buckles & ladle clip
      px(ctx, 8, 7, trim, 2, 2);
      px(ctx, 14, 7, trim, 2, 2);
      px(ctx, 10, 13, trim, 4, 2);
    } else if (shape === 'brigandine') {
      // Bronze Pioneer Brigandine: Warm Bronze chest plates riveted over Oak leather coat
      px(ctx, 4, 6, primary.mid, 4, 4);
      px(ctx, 4, 6, primary.edge, 3, 1);
      px(ctx, 16, 6, primary.mid, 4, 4);
      px(ctx, 17, 6, primary.edge, 3, 1);
      // Oak backing coat
      px(ctx, 7, 6, secondary.mid, 10, 14);
      px(ctx, 10, 6, '#1f150e', 4, 2);
      // Riveted horizontal Bronze lamellar chest bands
      px(ctx, 7, 8, primary.mid, 10, 3);
      px(ctx, 8, 8, primary.hi, 6, 2);
      px(ctx, 7, 12, primary.mid, 10, 3);
      px(ctx, 8, 12, primary.hi, 6, 1);
      px(ctx, 9, 9, primary.edge, 1, 1);
      px(ctx, 14, 9, primary.edge, 1, 1);
      px(ctx, 7, 15, secondary.dark, 10, 2);
      px(ctx, 10, 15, trim, 4, 2);
    } else if (shape === 'hauberk_mail') {
      // Heartland Forged Hauberk: Bronze scale/ring plates + russet Boar Hide gambeson + Spider Silk sash!
      px(ctx, 4, 6, primary.mid, 4, 5);
      px(ctx, 4, 6, primary.edge, 3, 2);
      px(ctx, 16, 6, primary.mid, 4, 5);
      px(ctx, 17, 6, primary.edge, 3, 2);
      // Boar Hide underskirt & sleeves
      px(ctx, 6, 7, secondary.mid, 12, 13);
      // Bronze forged chest cuirass over hide
      px(ctx, 7, 6, primary.mid, 10, 10);
      px(ctx, 8, 7, primary.hi, 6, 6);
      px(ctx, 14, 7, primary.dark, 3, 9);
      px(ctx, 10, 6, '#1e1510', 4, 2);
      // Diagonal Spider Silk woven baldrick & bright silver waist trim
      px(ctx, 8, 8, trim, 2, 2);
      px(ctx, 10, 10, trim, 2, 2);
      px(ctx, 12, 12, trim, 2, 2);
      px(ctx, 7, 15, secondary.dark, 10, 2);
      px(ctx, 10, 15, trim, 4, 2);
      px(ctx, 7, 18, trim, 10, 1);
    } else if (shape === 'stalker_jerkin') {
      // Briarstalker Leather Jerkin: Timberwolf Pelt fur mantle + Spider Silk lacing + Iron chest guards!
      // Fluffy silver Timberwolf Pelt shoulders
      px(ctx, 3, 5, secondary.mid, 18, 5);
      px(ctx, 4, 5, secondary.edge, 6, 3);
      px(ctx, 14, 5, secondary.hi, 5, 3);
      // Iron-reinforced fitted jerkin body
      px(ctx, 7, 8, primary.dark, 10, 12);
      px(ctx, 8, 9, primary.mid, 8, 7);
      px(ctx, 8, 9, primary.hi, 4, 4);
      px(ctx, 10, 5, '#191a1f', 4, 2);
      // Crisscross Spider Silk cord lacing & iron buckle
      px(ctx, 10, 10, trim, 4, 1);
      px(ctx, 10, 12, trim, 4, 1);
      px(ctx, 7, 15, '#272930', 10, 2);
      px(ctx, 10, 15, primary.edge, 4, 2);
    } else if (shape === 'spell_robe') {
      // Emberglass Spellweave Robe: Flowing Starlight amethyst robe + Pure Rune cyan-gold stole!
      px(ctx, 3, 7, primary.dark, 5, 8);
      px(ctx, 16, 7, primary.dark, 5, 8);
      px(ctx, 3, 14, trim, 4, 1);
      px(ctx, 17, 14, trim, 4, 1);
      px(ctx, 7, 5, primary.mid, 10, 15);
      px(ctx, 8, 6, primary.hi, 6, 12);
      px(ctx, 10, 5, '#1a1124', 4, 2);
      // Radiant Pure Rune cyan-gold central stole & arcane hem
      px(ctx, 11, 7, trim, 2, 13);
      px(ctx, 7, 13, secondary.mid, 10, 2);
      px(ctx, 10, 13, accent ?? '#fef08a', 4, 2);
      px(ctx, 7, 19, accent ?? trim, 10, 1);
    } else {
      // Heavy Plate silhouettes (Bulwark, Fluted Mithril, Citadel, Glacial, Sovereign, Sunburst, Cathedral, Volcanic)
      const isBulky =
        shape === 'bulwark_plate' ||
        shape === 'volcanic_plate' ||
        shape === 'cathedral_plate' ||
        shape === 'sovereign_plate';
      // Pauldrons
      px(ctx, 3, 5, isBulky ? secondary.mid : primary.mid, 5, 5);
      px(ctx, 4, 5, isBulky ? secondary.edge : primary.edge, 3, 2);
      px(ctx, 16, 5, isBulky ? secondary.mid : primary.mid, 5, 5);
      px(ctx, 17, 5, isBulky ? secondary.edge : primary.edge, 3, 2);
      if (shape === 'volcanic_plate' || shape === 'glacial_plate') {
        // Spiked shoulder ridges
        px(ctx, 2, 4, trim, 2, 2);
        px(ctx, 20, 4, trim, 2, 2);
      }
      // Armored chestplate & faulds
      px(ctx, 7, 6, primary.dark, 10, 14);
      px(ctx, 7, 6, primary.mid, 10, 12);
      px(ctx, 8, 7, primary.hi, 5, 8);
      px(ctx, 9, 7, primary.edge, 3, 3);
      px(ctx, 14, 7, primary.dark, 3, 11);
      px(ctx, 10, 6, '#14151c', 4, 2);

      // Unique chest relief & material alloy details
      if (shape === 'bulwark_plate') {
        // Bronze plate bolted with horizontal Iron chest ribs
        px(ctx, 7, 9, secondary.mid, 10, 2);
        px(ctx, 8, 9, secondary.edge, 6, 1);
        px(ctx, 7, 15, secondary.dark, 10, 2);
        px(ctx, 10, 15, secondary.edge, 4, 2);
      } else if (shape === 'fluted_plate') {
        // Pure Mithril fluted vertical ribs & gleaming sky crest
        px(ctx, 9, 9, primary.edge, 1, 6);
        px(ctx, 11, 8, '#ffffff', 2, 7);
        px(ctx, 14, 9, primary.dark, 1, 6);
        px(ctx, 7, 15, primary.dark, 10, 2);
        px(ctx, 10, 15, trim, 4, 2);
      } else if (shape === 'citadel_plate') {
        // Forged Iron warplate with bright Mithril V-chevron inlaid across chest
        px(ctx, 8, 9, secondary.hi, 2, 2);
        px(ctx, 10, 11, secondary.edge, 4, 2);
        px(ctx, 14, 9, secondary.hi, 2, 2);
        px(ctx, 7, 15, primary.dark, 10, 2);
        px(ctx, 10, 15, secondary.hi, 4, 2);
      } else if (shape === 'glacial_plate') {
        // Mithril-ice breastplate with Starlight-violet diamond core
        px(ctx, 11, 8, secondary.mid, 2, 6);
        px(ctx, 9, 10, secondary.hi, 6, 2);
        px(ctx, 11, 10, '#ffffff', 2, 2);
        px(ctx, 7, 15, secondary.dark, 10, 2);
        px(ctx, 10, 15, trim, 4, 2);
      } else if (shape === 'sunburst_plate') {
        // Pure Magma-forged Sunsteel plate with glowing solar burst emblem
        px(ctx, 11, 8, '#fef08a', 2, 6);
        px(ctx, 9, 10, '#fef08a', 6, 2);
        px(ctx, 10, 9, '#ffffff', 4, 4);
        px(ctx, 7, 15, primary.dark, 10, 2);
        px(ctx, 10, 15, '#fef08a', 4, 2);
      } else if (shape === 'sovereign_plate') {
        // Starlight amethyst sovereign plate with Pure Rune star crest
        px(ctx, 11, 8, accent ?? '#7dd3fc', 2, 6);
        px(ctx, 9, 10, accent ?? '#7dd3fc', 6, 2);
        px(ctx, 11, 10, '#fef08a', 2, 2);
        px(ctx, 7, 15, trim, 10, 2);
        px(ctx, 10, 15, '#fef08a', 4, 2);
      } else if (shape === 'cathedral_plate') {
        // Sanctuary Tri-Alloy: Mithril core + Starlight pauldrons + Magma-gold chalice cross!
        px(ctx, 11, 8, trim, 2, 6);
        px(ctx, 9, 10, trim, 6, 2);
        px(ctx, 11, 10, '#fef08a', 2, 2);
        px(ctx, 7, 15, trim, 10, 2);
        px(ctx, 10, 15, accent ?? '#f3e8ff', 4, 2);
      } else {
        // Volcanic Obsidian plate cracked with glowing Magma veins
        px(ctx, 10, 9, trim, 4, 4);
        px(ctx, 11, 10, '#fef08a', 2, 2);
        px(ctx, 8, 13, trim, 2, 2);
        px(ctx, 14, 13, trim, 2, 2);
        px(ctx, 7, 15, trim, 10, 2);
        px(ctx, 8, 18, primary.hi, 8, 2);
      }
    }
  });
  return applyPixelOutline(c, '#171312');
}

interface BootsRenderCfg {
  shape: 'shod_boots' | 'wrapped_greaves' | 'plate_sabatons';
  primary: MaterialRamp;
  secondary: MaterialRamp;
  trim: string;
}

function drawForgedBoots24(cfg: BootsRenderCfg): HTMLCanvasElement {
  const { shape, primary, secondary, trim } = cfg;
  const c = makeCanvas(24, 24, (ctx) => {
    if (shape === 'shod_boots') {
      // Bronze-Shod Boots: Bronze cuffs & armored toe-caps over dark leather
      px(ctx, 4, 7, secondary.mid, 6, 10);
      px(ctx, 3, 15, primary.dark, 8, 4);
      px(ctx, 3, 15, primary.mid, 4, 3); // bronze toe-cap
      px(ctx, 4, 7, primary.mid, 6, 3);
      px(ctx, 5, 7, primary.edge, 3, 1);

      px(ctx, 12, 8, secondary.mid, 6, 10);
      px(ctx, 13, 8, secondary.hi, 3, 6);
      px(ctx, 12, 16, primary.dark, 9, 4);
      px(ctx, 16, 16, primary.mid, 5, 3); // front bronze toe-cap
      px(ctx, 17, 16, primary.edge, 3, 1);
      px(ctx, 12, 8, primary.mid, 6, 3);
      px(ctx, 13, 8, primary.edge, 4, 1);
    } else if (shape === 'wrapped_greaves') {
      // Heartland Forged Greaves: Bronze shin plates + Boar Hide boots + Spider Silk wrap laces!
      px(ctx, 4, 7, secondary.mid, 6, 10);
      px(ctx, 4, 9, primary.mid, 5, 6);
      px(ctx, 3, 15, secondary.dark, 8, 4);
      px(ctx, 4, 7, trim, 6, 2);

      px(ctx, 12, 8, secondary.mid, 6, 10);
      px(ctx, 13, 9, primary.mid, 5, 7);
      px(ctx, 14, 9, primary.hi, 2, 5);
      px(ctx, 12, 16, secondary.dark, 9, 4);
      px(ctx, 12, 16, secondary.hi, 6, 1);
      // Spider silk cross-straps
      px(ctx, 12, 8, trim, 6, 2);
      px(ctx, 12, 12, trim, 6, 1);
      px(ctx, 12, 15, trim, 5, 1);
    } else {
      // Bronze Bulwark Greaves: Full heavy Bronze sabatons with riveted Iron knee-cops & soles!
      px(ctx, 4, 6, primary.mid, 6, 11);
      px(ctx, 5, 6, primary.hi, 3, 7);
      px(ctx, 4, 6, secondary.mid, 6, 3); // Iron knee-cop
      px(ctx, 5, 6, secondary.edge, 3, 1);
      px(ctx, 3, 15, primary.dark, 8, 4);
      px(ctx, 3, 18, secondary.dark, 8, 1);

      px(ctx, 12, 7, primary.mid, 6, 11);
      px(ctx, 13, 8, primary.hi, 3, 8);
      px(ctx, 12, 7, secondary.mid, 6, 3); // Iron knee-cop
      px(ctx, 13, 7, secondary.edge, 3, 1);
      px(ctx, 12, 16, primary.mid, 9, 4);
      px(ctx, 14, 16, primary.edge, 5, 1);
      px(ctx, 12, 19, secondary.dark, 9, 1);
      px(ctx, 17, 11, trim, 2, 2);
    }
  });
  return applyPixelOutline(c, '#171312');
}

interface GlovesRenderCfg {
  shape: 'rune_wraps' | 'fur_bracers' | 'articulated_gauntlets' | 'spiked_gauntlets';
  primary: MaterialRamp;
  secondary: MaterialRamp;
  trim: string;
}

function drawForgedGloves24(cfg: GlovesRenderCfg): HTMLCanvasElement {
  const { shape, primary, secondary, trim } = cfg;
  const c = makeCanvas(24, 24, (ctx) => {
    if (shape === 'rune_wraps') {
      // Slender Oak-brown mage casting wraps banded with glowing Rune Essence glyphs
      px(ctx, 6, 14, primary.dark, 11, 6);
      px(ctx, 7, 15, primary.mid, 9, 4);
      px(ctx, 7, 16, trim, 9, 2);
      px(ctx, 7, 8, primary.mid, 9, 7);
      px(ctx, 8, 9, primary.hi, 4, 5);
      px(ctx, 8, 10, secondary.hi, 6, 2);
      px(ctx, 10, 10, '#ffffff', 2, 1);
      // Open casting fingers
      px(ctx, 7, 5, primary.hi, 2, 3);
      px(ctx, 10, 4, primary.edge, 2, 4);
      px(ctx, 13, 5, primary.hi, 2, 3);
    } else if (shape === 'fur_bracers') {
      // Chunky russet Boar Hide wristguards riveted with Bronze plates
      px(ctx, 5, 14, primary.hi, 12, 6);
      px(ctx, 6, 15, primary.mid, 10, 4);
      px(ctx, 6, 8, primary.dark, 11, 7);
      px(ctx, 7, 9, primary.mid, 9, 5);
      // Bronze knuckle plate & wrist band
      px(ctx, 7, 8, secondary.mid, 9, 3);
      px(ctx, 8, 8, secondary.edge, 5, 1);
      px(ctx, 6, 14, trim, 10, 2);
      px(ctx, 16, 11, primary.mid, 3, 4);
      px(ctx, 7, 5, primary.mid, 2, 3);
      px(ctx, 10, 4, primary.hi, 2, 4);
      px(ctx, 13, 5, primary.mid, 2, 3);
    } else if (shape === 'spiked_gauntlets') {
      // Volcanic Obsidian gauntlets with spiked knuckles & magma ember cracks
      px(ctx, 5, 15, secondary.mid, 12, 5);
      px(ctx, 6, 16, primary.dark, 10, 3);
      px(ctx, 6, 8, primary.dark, 11, 8);
      px(ctx, 7, 9, primary.mid, 9, 6);
      px(ctx, 8, 9, primary.hi, 4, 4);
      px(ctx, 16, 11, primary.mid, 3, 4);
      // Glowing magma knuckle spikes
      px(ctx, 7, 4, trim, 2, 5);
      px(ctx, 10, 3, '#fef08a', 2, 6);
      px(ctx, 13, 4, trim, 2, 5);
      px(ctx, 7, 11, trim, 8, 1);
    } else {
      // Tri-alloy Sanctuary articulated gauntlets (Mithril hand + Starlight cuff + Magma-gold trim)
      px(ctx, 5, 15, secondary.mid, 12, 5);
      px(ctx, 6, 15, secondary.edge, 6, 2);
      px(ctx, 6, 8, primary.dark, 11, 8);
      px(ctx, 7, 9, primary.mid, 9, 6);
      px(ctx, 8, 9, primary.edge, 3, 5);
      px(ctx, 6, 14, trim, 11, 2);
      px(ctx, 16, 11, primary.hi, 3, 4);
      px(ctx, 7, 5, primary.hi, 2, 4);
      px(ctx, 10, 4, primary.edge, 2, 5);
      px(ctx, 13, 5, primary.hi, 2, 4);
      px(ctx, 9, 10, trim, 4, 2);
    }
  });
  return applyPixelOutline(c, '#161210');
}

interface ShieldRenderCfg {
  shape: 'tower_shield' | 'crystalline_kite';
  rim: MaterialRamp;
  face: MaterialRamp;
  emblem: string;
  emblemHi: string;
}

function drawForgedShield24(cfg: ShieldRenderCfg): HTMLCanvasElement {
  const { shape, rim, face, emblem, emblemHi } = cfg;
  const c = makeCanvas(24, 24, (ctx) => {
    if (shape === 'tower_shield') {
      // Heavy rectangular Bronze Bulwark Tower Shield cross-braced with riveted Iron!
      px(ctx, 5, 3, rim.mid, 14, 18);
      px(ctx, 6, 3, rim.edge, 8, 2);
      px(ctx, 17, 4, rim.dark, 2, 16);
      // Hammered Bronze inner plate
      px(ctx, 7, 5, face.mid, 10, 14);
      px(ctx, 7, 5, face.hi, 5, 7);
      px(ctx, 13, 10, face.dark, 4, 9);
      // Heavy riveted Iron cross-straps & boss
      px(ctx, 11, 4, emblem, 2, 16);
      px(ctx, 6, 11, emblem, 12, 2);
      px(ctx, 10, 10, emblemHi, 4, 4);
      px(ctx, 11, 11, '#ffffff', 2, 1);
      // Corner iron rivets
      px(ctx, 7, 5, emblemHi, 1, 1);
      px(ctx, 16, 5, emblemHi, 1, 1);
      px(ctx, 7, 18, emblemHi, 1, 1);
      px(ctx, 16, 18, emblemHi, 1, 1);
    } else {
      // Glacial Starlight Aegis: Elderwood plum core + Starlight amethyst beveled rim + glacial star crest!
      px(ctx, 5, 4, rim.hi, 14, 3);
      px(ctx, 5, 7, rim.mid, 14, 7);
      px(ctx, 6, 14, rim.mid, 12, 3);
      px(ctx, 8, 17, rim.dark, 8, 2);
      px(ctx, 10, 19, rim.dark, 4, 2);
      px(ctx, 6, 4, rim.edge, 7, 2);
      // Elderwood inner shield body
      px(ctx, 7, 6, face.mid, 10, 8);
      px(ctx, 7, 6, face.hi, 4, 4);
      px(ctx, 8, 14, face.dark, 8, 3);
      px(ctx, 10, 17, face.dark, 4, 2);
      // Faceted glacial-starlight diamond emblem
      px(ctx, 11, 7, emblem, 2, 10);
      px(ctx, 8, 10, emblem, 8, 2);
      px(ctx, 10, 9, emblemHi, 4, 4);
      px(ctx, 11, 10, '#ffffff', 2, 2);
    }
  });
  return applyPixelOutline(c, '#161218');
}

interface QuiverRenderCfg {
  body: MaterialRamp;
  rim: MaterialRamp;
  fletchA: string;
  fletchB: string;
  strap: string;
}

function drawForgedQuiver24(cfg: QuiverRenderCfg): HTMLCanvasElement {
  const { body, rim, fletchA, fletchB, strap } = cfg;
  const c = makeCanvas(24, 24, (ctx) => {
    // Fletched arrows poking out the top-right mouth
    px(ctx, 13, 3, fletchA, 3, 3);
    px(ctx, 16, 4, fletchB, 3, 3);
    px(ctx, 11, 4, fletchB, 2, 3);
    px(ctx, 12, 6, body.hi, 2, 3);
    px(ctx, 15, 6, body.hi, 2, 3);
    // Diagonal quiver body in the exact log/metal palette
    for (let i = 0; i < 10; i++) {
      const qx = 12 - Math.floor(i * 0.7);
      const qy = 8 + i;
      px(ctx, qx, qy, body.dark, 6, 3);
      px(ctx, qx + 1, qy, body.mid, 4, 2);
      if (i < 5) px(ctx, qx + 1, qy, body.hi, 2, 1);
    }
    // Metal lip rim, strap & bottom cap
    px(ctx, 11, 8, rim.mid, 7, 2);
    px(ctx, 12, 8, rim.edge, 4, 1);
    px(ctx, 7, 13, strap, 6, 2);
    px(ctx, 5, 18, rim.mid, 5, 2);
  });
  return applyPixelOutline(c, '#181310');
}

interface GrimoireRenderCfg {
  cover: MaterialRamp;
  clasp: string;
  pages: string;
  sigil: string;
  sigilCore: string;
}

function drawForgedGrimoire24(cfg: GrimoireRenderCfg): HTMLCanvasElement {
  const { cover, clasp, pages, sigil, sigilCore } = cfg;
  const c = makeCanvas(24, 24, (ctx) => {
    // Book cover in exact wood / volcanic material
    px(ctx, 5, 4, cover.dark, 14, 16);
    px(ctx, 6, 5, cover.mid, 12, 14);
    px(ctx, 7, 5, cover.hi, 5, 5);
    // Spine & metal corner clasps
    px(ctx, 5, 4, cover.dark, 3, 16);
    px(ctx, 7, 4, clasp, 1, 16);
    px(ctx, 5, 4, clasp, 3, 2);
    px(ctx, 17, 4, clasp, 2, 2);
    px(ctx, 5, 18, clasp, 3, 2);
    px(ctx, 17, 18, clasp, 2, 2);
    // Parchment / obsidian page edges
    px(ctx, 18, 6, pages, 2, 12);
    px(ctx, 8, 19, pages, 11, 1);
    // Glowing arcane rune sigil matching the essence ingredient!
    px(ctx, 12, 8, sigil, 2, 8);
    px(ctx, 9, 11, sigil, 8, 2);
    px(ctx, 12, 11, sigilCore, 2, 2);
  });
  return applyPixelOutline(c, '#141218');
}

interface CapeRenderCfg {
  shape: 'fur_cloak' | 'sovereign_mantle' | 'tri_alloy_cape';
  primary: MaterialRamp;
  secondary?: MaterialRamp;
  trim: string;
  clasp: string;
}

function drawForgedCape24(cfg: CapeRenderCfg): HTMLCanvasElement {
  const { shape, primary, secondary, trim, clasp } = cfg;
  const sec = secondary ?? primary;
  const c = makeCanvas(24, 24, (ctx) => {
    if (shape === 'fur_cloak') {
      // Thick shaggy silver Timberwolf Pelt cloak with Spider Silk cord clasp!
      px(ctx, 5, 4, primary.hi, 14, 4);
      px(ctx, 6, 4, primary.edge, 10, 2);
      px(ctx, 10, 6, clasp, 4, 2); // Spider silk toggle clasp
      px(ctx, 5, 8, primary.dark, 14, 5);
      px(ctx, 4, 13, primary.dark, 16, 6);
      px(ctx, 6, 8, primary.mid, 12, 10);
      px(ctx, 7, 9, primary.hi, 3, 8);
      px(ctx, 13, 9, primary.hi, 3, 8);
      // Shaggy fur hem tufts
      px(ctx, 5, 19, primary.mid, 3, 2);
      px(ctx, 9, 19, primary.hi, 3, 2);
      px(ctx, 13, 19, primary.mid, 3, 2);
      px(ctx, 17, 18, primary.dark, 2, 2);
    } else if (shape === 'sovereign_mantle') {
      // Heartwood Sovereign Mantle: Wolf pelt collar + emerald Heartcore mantle + gold-stone brooch!
      px(ctx, 5, 4, sec.hi, 14, 3);
      px(ctx, 6, 4, sec.edge, 10, 2);
      px(ctx, 10, 5, clasp, 4, 2);
      px(ctx, 6, 7, primary.dark, 12, 5);
      px(ctx, 5, 12, primary.dark, 14, 7);
      px(ctx, 7, 7, primary.mid, 10, 12);
      px(ctx, 8, 8, primary.hi, 3, 10);
      px(ctx, 13, 9, primary.hi, 2, 9);
      px(ctx, 5, 19, trim, 14, 2);
      px(ctx, 11, 11, primary.edge, 2, 4);
    } else {
      // Masterwork Sanctuary Mantle: Starlight violet drape + Mithril azure border + Magma-gold clasp!
      px(ctx, 7, 4, clasp, 10, 2);
      px(ctx, 10, 5, '#fef08a', 4, 2);
      px(ctx, 6, 6, primary.dark, 12, 5);
      px(ctx, 5, 11, primary.dark, 14, 6);
      px(ctx, 4, 17, primary.dark, 16, 4);
      px(ctx, 7, 7, primary.mid, 10, 12);
      px(ctx, 6, 12, primary.mid, 12, 7);
      px(ctx, 8, 7, primary.hi, 2, 11);
      px(ctx, 13, 8, primary.hi, 2, 10);
      // Mithril azure side trim & Magma-gold lower hem
      px(ctx, 6, 7, sec.hi, 1, 11);
      px(ctx, 17, 7, sec.hi, 1, 11);
      px(ctx, 5, 19, trim, 14, 2);
    }
  });
  return applyPixelOutline(c, '#161214');
}

function drawForgedAmulet24(variant: 'oak_focus' | 'chef_locket'): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    if (variant === 'oak_focus') {
      // Carved Oak wooden talisman holding a glowing violet Rune Essence crystal
      const oak = RESOURCE_PALETTES.oak;
      const rune = RESOURCE_PALETTES.rune_essence;
      px(ctx, 8, 4, oak.hi, 8, 1);
      px(ctx, 6, 5, oak.mid, 2, 4);
      px(ctx, 16, 5, oak.mid, 2, 4);
      px(ctx, 8, 9, oak.mid, 2, 3);
      px(ctx, 14, 9, oak.mid, 2, 3);
      // Carved teardrop Oak wood medallion
      px(ctx, 8, 11, oak.dark, 8, 8);
      px(ctx, 9, 10, oak.mid, 6, 10);
      px(ctx, 9, 11, oak.hi, 2, 6);
      // Pulsing violet Rune Essence core
      px(ctx, 10, 12, rune.dark, 4, 6);
      px(ctx, 10, 12, rune.mid, 4, 5);
      px(ctx, 11, 13, rune.edge, 2, 2);
    } else {
      // Hearthstone Spice Locket: Hinged round Bronze locket on Oak cord with warm spice/essence glow
      const br = RESOURCE_PALETTES.bronze;
      const oak = RESOURCE_PALETTES.oak;
      px(ctx, 8, 4, oak.hi, 8, 1);
      px(ctx, 6, 5, oak.mid, 2, 5);
      px(ctx, 16, 5, oak.mid, 2, 5);
      px(ctx, 8, 9, br.hi, 8, 2);
      // Round hinged Bronze locket body
      px(ctx, 7, 11, br.dark, 10, 9);
      px(ctx, 8, 11, br.mid, 8, 8);
      px(ctx, 8, 11, br.edge, 4, 2);
      // Hinged filigree & glowing essence center bead
      px(ctx, 10, 13, '#6d28d9', 4, 4);
      px(ctx, 11, 14, '#fde047', 2, 2);
      px(ctx, 11, 14, '#ffffff', 1, 1);
    }
  });
  return applyPixelOutline(c, '#18130e');
}

function drawEmberglassSignet24(): HTMLCanvasElement {
  const star = RESOURCE_PALETTES.starlight;
  const rune = RESOURCE_PALETTES.pure_rune;
  const c = makeCanvas(24, 24, (ctx) => {
    // Gleaming Starlight amethyst ring band
    px(ctx, 7, 10, star.dark, 10, 10);
    px(ctx, 6, 12, star.mid, 12, 6);
    ctx.clearRect(9, 12, 6, 6);
    px(ctx, 7, 11, star.edge, 3, 2);
    px(ctx, 14, 17, star.hi, 2, 2);
    // Prismatic Pure Rune faceted setting
    px(ctx, 9, 4, star.hi, 6, 7);
    px(ctx, 10, 5, rune.dark, 4, 5);
    px(ctx, 10, 5, rune.mid, 4, 4);
    px(ctx, 11, 5, '#fef08a', 2, 2);
    px(ctx, 11, 5, '#ffffff', 1, 1);
  });
  return applyPixelOutline(c, '#181224');
}

function drawObsidianAxe24(): HTMLCanvasElement {
  const obs = RESOURCE_PALETTES.obsidian;
  const ash = RESOURCE_PALETTES.ashen;
  const c = makeCanvas(24, 24, (ctx) => {
    // Charred Ashen timber haft with glowing ember cracks
    for (let i = 0; i < 13; i++) {
      const x = 5 + Math.round(i * 0.85);
      const y = 19 - i;
      px(ctx, x, y, ash.dark, 2, 2);
      px(ctx, x, y, i % 4 === 1 ? '#f97316' : ash.hi, 1, 1);
    }
    px(ctx, 4, 19, '#f97316', 3, 2);
    // Razor volcanic Obsidian crescent axe head
    px(ctx, 12, 5, obs.dark, 6, 7);
    px(ctx, 13, 6, obs.mid, 5, 6);
    px(ctx, 15, 7, obs.hi, 4, 6);
    // Violet-white volcanic glass edge + glowing magma collar
    px(ctx, 18, 6, obs.edge, 2, 6);
    px(ctx, 17, 12, obs.edge, 2, 2);
    px(ctx, 11, 8, '#f97316', 3, 2);
    px(ctx, 12, 8, '#fef08a', 1, 1);
  });
  return applyPixelOutline(c, '#120e1a');
}

function drawForgedReagent24(
  kind: 'coarse_boar_hide' | 'timberwolf_pelt' | 'golem_core_shard' | 'pure_rune_essence' | 'caldera_rune_essence'
): HTMLCanvasElement {
  const c = makeCanvas(24, 24, (ctx) => {
    if (kind === 'coarse_boar_hide') {
      const h = RESOURCE_PALETTES.boar_hide;
      // Stretched tanned russet boar hide with four corner paws & bristly dark spine ridge
      px(ctx, 4, 5, h.dark, 4, 3);
      px(ctx, 16, 5, h.dark, 4, 3);
      px(ctx, 4, 16, h.dark, 4, 3);
      px(ctx, 16, 16, h.dark, 4, 3);
      px(ctx, 6, 6, h.mid, 12, 12);
      px(ctx, 7, 7, h.hi, 5, 9);
      px(ctx, 13, 7, h.dark, 4, 10);
      // Coarse dark bristle stripe down the spine
      px(ctx, 11, 5, '#2b160a', 2, 14);
      px(ctx, 10, 8, '#3b1e0d', 1, 2);
      px(ctx, 13, 11, '#3b1e0d', 1, 2);
      px(ctx, 10, 14, '#3b1e0d', 1, 2);
    } else if (kind === 'timberwolf_pelt') {
      const w = RESOURCE_PALETTES.wolf_pelt;
      // Plush folded silver-grey Timberwolf Pelt with fluffy white ruff
      px(ctx, 5, 5, w.dark, 14, 14);
      px(ctx, 6, 5, w.mid, 12, 12);
      px(ctx, 7, 6, w.hi, 10, 4);
      px(ctx, 8, 6, w.edge, 6, 2);
      // Tufted wolf fur layers & tail tip
      px(ctx, 5, 11, w.hi, 4, 5);
      px(ctx, 10, 10, w.dark, 3, 7);
      px(ctx, 14, 11, w.hi, 4, 5);
      px(ctx, 15, 16, w.edge, 3, 3);
    } else if (kind === 'golem_core_shard') {
      const g = RESOURCE_PALETTES.golem_shard;
      // Jagged mossy granite golem shard cracked with amber-gold earth core!
      px(ctx, 8, 4, g.mid, 8, 4);
      px(ctx, 5, 8, g.dark, 14, 9);
      px(ctx, 6, 7, g.mid, 12, 8);
      px(ctx, 9, 17, g.dark, 6, 3);
      // Mossy cap & glowing amber core fissure
      px(ctx, 8, 5, '#4ade80', 5, 2);
      px(ctx, 10, 8, g.hi, 4, 7);
      px(ctx, 8, 11, g.hi, 8, 2);
      px(ctx, 11, 10, g.edge, 2, 3);
      px(ctx, 11, 11, '#ffffff', 1, 1);
    } else if (kind === 'pure_rune_essence') {
      const p = RESOURCE_PALETTES.pure_rune;
      // Radiant alabaster-sapphire crystalline Pure Rune Essence
      px(ctx, 7, 4, '#e0f2fe', 10, 15);
      px(ctx, 5, 8, '#bae6fd', 14, 9);
      px(ctx, 8, 4, '#ffffff', 6, 5);
      px(ctx, 6, 15, '#7dd3fc', 12, 4);
      px(ctx, 10, 6, p.dark, 4, 11);
      px(ctx, 11, 7, p.mid, 2, 9);
      px(ctx, 8, 11, p.mid, 8, 2);
      px(ctx, 11, 10, '#fef08a', 2, 3);
      px(ctx, 17, 5, '#fef08a', 2, 2);
    } else {
      const cal = RESOURCE_PALETTES.caldera_rune;
      // Charred volcanic basalt Caldera Volatile Essence glowing with magma-violet cracks
      px(ctx, 7, 5, '#292524', 10, 14);
      px(ctx, 5, 8, '#1c1917', 14, 9);
      px(ctx, 8, 5, '#44403c', 6, 4);
      px(ctx, 10, 7, cal.dark, 4, 10);
      px(ctx, 11, 8, cal.mid, 2, 8);
      px(ctx, 8, 11, cal.hi, 8, 2);
      px(ctx, 11, 10, cal.edge, 2, 3);
      px(ctx, 17, 6, '#f97316', 2, 2);
    }
  });
  return applyPixelOutline(c, '#161314');
}

/**
 * Exhaustive visual specification table for all forged gear, weapons, offhands,
 * tools, accessories, and smithing reagents. Guarantees every forgeable item has
 * a unique visual identity faithful to the resources used to forge it.
 */
export const FORGED_ITEM_VISUAL_SPECS: Record<string, ForgedItemVisualSpec> = {
  // === Missing Smithing Ingredients ===
  coarse_boar_hide: { kind: 'reagent', shape: 'boar_hide', primaryResource: 'boar_hide' },
  timberwolf_pelt: { kind: 'reagent', shape: 'wolf_pelt', primaryResource: 'wolf_pelt' },
  golem_core_shard: { kind: 'reagent', shape: 'golem_shard', primaryResource: 'golem_shard' },
  pure_rune_essence: { kind: 'reagent', shape: 'pure_rune', primaryResource: 'pure_rune' },
  caldera_rune_essence: { kind: 'reagent', shape: 'caldera_rune', primaryResource: 'caldera_rune' },

  // === Forged Swords (12) ===
  starfall_bronze_sword: {
    kind: 'sword',
    shape: 'shortsword',
    primaryResource: 'bronze',
    secondaryResource: 'oak'
  },
  forged_bronze_broadsword: {
    kind: 'sword',
    shape: 'broadsword',
    primaryResource: 'bronze',
    secondaryResource: 'boar_hide'
  },
  tempered_iron_blade: {
    kind: 'sword',
    shape: 'longsword',
    primaryResource: 'iron',
    secondaryResource: 'boar_hide'
  },
  heartwood_greatsword: {
    kind: 'sword',
    shape: 'claymore',
    primaryResource: 'iron',
    secondaryResource: 'birch',
    alteration: 'heartcore'
  },
  mithril_warblade: {
    kind: 'sword',
    shape: 'warblade',
    primaryResource: 'mithril'
  },
  phylactery_greatsword: {
    kind: 'sword',
    shape: 'cryptblade',
    primaryResource: 'mithril',
    secondaryResource: 'elderwood',
    alteration: 'phylactery'
  },
  citadel_broadsword: {
    kind: 'sword',
    shape: 'citadel_broad',
    primaryResource: 'iron',
    secondaryResource: 'mithril'
  },
  ashen_sovereign_blade: {
    kind: 'sword',
    shape: 'sovereign_claymore',
    primaryResource: 'mithril',
    secondaryResource: 'starlight',
    alteration: 'ashen_titan'
  },
  glacier_greatsword: {
    kind: 'sword',
    shape: 'glacier_serrated',
    primaryResource: 'mithril',
    secondaryResource: 'starlight'
  },
  astral_tideblade: {
    kind: 'sword',
    shape: 'curved_tide',
    primaryResource: 'starlight',
    alteration: 'pure_rune'
  },
  sunsteel_longsword: {
    kind: 'sword',
    shape: 'sunburst_bastard',
    primaryResource: 'magma'
  },
  caldera_sunblade: {
    kind: 'sword',
    shape: 'jagged_volcanic',
    primaryResource: 'obsidian',
    secondaryResource: 'magma'
  },

  // === Forged Bows (12) ===
  starfall_oak_shortbow: {
    kind: 'bow',
    shape: 'shortbow',
    primaryResource: 'oak',
    secondaryResource: 'bronze'
  },
  silkstrung_oak_bow: {
    kind: 'bow',
    shape: 'silk_oak',
    primaryResource: 'oak',
    secondaryResource: 'spider_silk'
  },
  birchwood_hunter_bow: {
    kind: 'bow',
    shape: 'birch_hunter',
    primaryResource: 'birch',
    secondaryResource: 'iron'
  },
  heartwood_warbow: {
    kind: 'bow',
    shape: 'heartwood',
    primaryResource: 'birch',
    secondaryResource: 'iron',
    alteration: 'heartcore'
  },
  mithril_recurve_bow: {
    kind: 'bow',
    shape: 'mithril_recurve',
    primaryResource: 'mithril'
  },
  phylactery_warbow: {
    kind: 'bow',
    shape: 'phylactery',
    primaryResource: 'elderwood',
    secondaryResource: 'mithril',
    alteration: 'phylactery'
  },
  citadel_recurve: {
    kind: 'bow',
    shape: 'citadel_recurve',
    primaryResource: 'willow',
    secondaryResource: 'mithril'
  },
  ashen_sovereign_bow: {
    kind: 'bow',
    shape: 'ashen_sovereign',
    primaryResource: 'elderwood',
    secondaryResource: 'mithril',
    alteration: 'ashen_titan'
  },
  aurora_greatbow: {
    kind: 'bow',
    shape: 'aurora_greatbow',
    primaryResource: 'elderwood',
    secondaryResource: 'starlight'
  },
  astral_tidebow: {
    kind: 'bow',
    shape: 'astral_tide',
    primaryResource: 'starlight',
    secondaryResource: 'elderwood',
    alteration: 'pure_rune'
  },
  sunsteel_longbow: {
    kind: 'bow',
    shape: 'sunsteel_long',
    primaryResource: 'magma'
  },
  caldera_ashbow: {
    kind: 'bow',
    shape: 'caldera_ash',
    primaryResource: 'obsidian',
    secondaryResource: 'ashen'
  },

  // === Forged Staves (12) ===
  starfall_bronze_staff: {
    kind: 'staff',
    shape: 'bronze_bound',
    primaryResource: 'oak',
    secondaryResource: 'bronze'
  },
  sunleaf_channeler_staff: {
    kind: 'staff',
    shape: 'sunleaf',
    primaryResource: 'oak',
    secondaryResource: 'rune_essence',
    alteration: 'heartcore'
  },
  ironbound_arcane_staff: {
    kind: 'staff',
    shape: 'iron_cage',
    primaryResource: 'birch',
    secondaryResource: 'iron',
    alteration: 'rune_essence'
  },
  heartwood_runestaff: {
    kind: 'staff',
    shape: 'heartwood',
    primaryResource: 'birch',
    secondaryResource: 'golem_shard',
    alteration: 'heartcore'
  },
  starlight_runestaff: {
    kind: 'staff',
    shape: 'mithril_crescent',
    primaryResource: 'mithril'
  },
  phylactery_runestaff: {
    kind: 'staff',
    shape: 'phylactery_spire',
    primaryResource: 'elderwood',
    secondaryResource: 'mithril',
    alteration: 'phylactery'
  },
  citadel_spellstaff: {
    kind: 'staff',
    shape: 'citadel_staff',
    primaryResource: 'willow',
    secondaryResource: 'mithril'
  },
  ashen_sovereign_staff: {
    kind: 'staff',
    shape: 'ashen_scepter',
    primaryResource: 'mithril',
    secondaryResource: 'starlight',
    alteration: 'ashen_titan'
  },
  glacier_longstaff: {
    kind: 'staff',
    shape: 'glacier_spire',
    primaryResource: 'elderwood',
    secondaryResource: 'starlight'
  },
  astral_tidestaff: {
    kind: 'staff',
    shape: 'astral_astrolabe',
    primaryResource: 'elderwood',
    secondaryResource: 'starlight',
    alteration: 'pure_rune'
  },
  sunsteel_staff: {
    kind: 'staff',
    shape: 'sunsteel_conduit',
    primaryResource: 'magma'
  },
  caldera_emberstaff: {
    kind: 'staff',
    shape: 'caldera_prong',
    primaryResource: 'ashen',
    secondaryResource: 'obsidian'
  },

  // === Forged Helms & Crowns (8) ===
  bronze_traveler_helm: {
    kind: 'helm',
    shape: 'nasal',
    primaryResource: 'bronze'
  },
  oak_runecowl: {
    kind: 'helm',
    shape: 'cowl',
    primaryResource: 'oak',
    alteration: 'rune_essence'
  },
  heartland_ward_helm: {
    kind: 'helm',
    shape: 'forged_cap',
    primaryResource: 'bronze',
    secondaryResource: 'boar_hide',
    alteration: 'spider_silk'
  },
  bronze_bulwark_helm: {
    kind: 'helm',
    shape: 'barbute',
    primaryResource: 'bronze',
    secondaryResource: 'iron'
  },
  emberglass_diadem: {
    kind: 'helm',
    shape: 'diadem',
    primaryResource: 'starlight',
    alteration: 'pure_rune'
  },
  frostguard_helm: {
    kind: 'helm',
    shape: 'horned_greathelm',
    primaryResource: 'starlight',
    secondaryResource: 'magma'
  },
  sanctuary_helm: {
    kind: 'helm',
    shape: 'winged_crown',
    primaryResource: 'mithril',
    secondaryResource: 'starlight',
    alteration: 'magma'
  },
  caldera_obsidian_helm: {
    kind: 'helm',
    shape: 'spiked_sovereign',
    primaryResource: 'obsidian',
    secondaryResource: 'magma'
  },

  // === Forged Chest Armors (14) ===
  bronze_traveler_cuirass: {
    kind: 'armor',
    shape: 'brigandine',
    primaryResource: 'bronze',
    secondaryResource: 'oak'
  },
  boarhide_vest: {
    kind: 'armor',
    shape: 'boarhide_vest',
    primaryResource: 'boar_hide',
    secondaryResource: 'bronze'
  },
  heartland_ward_mail: {
    kind: 'armor',
    shape: 'hauberk_mail',
    primaryResource: 'bronze',
    secondaryResource: 'boar_hide',
    alteration: 'spider_silk'
  },
  chef_hearth_apron: {
    kind: 'armor',
    shape: 'apron',
    primaryResource: 'oak',
    secondaryResource: 'bronze'
  },
  bronze_bulwark_plate: {
    kind: 'armor',
    shape: 'bulwark_plate',
    primaryResource: 'bronze',
    secondaryResource: 'iron'
  },
  briarstalker_jerkin: {
    kind: 'armor',
    shape: 'stalker_jerkin',
    primaryResource: 'iron',
    secondaryResource: 'wolf_pelt',
    alteration: 'spider_silk'
  },
  mithril_bastion_plate: {
    kind: 'armor',
    shape: 'fluted_plate',
    primaryResource: 'mithril'
  },
  citadel_breastplate: {
    kind: 'armor',
    shape: 'citadel_plate',
    primaryResource: 'iron',
    secondaryResource: 'mithril'
  },
  emberglass_robe: {
    kind: 'armor',
    shape: 'spell_robe',
    primaryResource: 'starlight',
    alteration: 'pure_rune'
  },
  frostguard_cuirass: {
    kind: 'armor',
    shape: 'glacial_plate',
    primaryResource: 'mithril',
    secondaryResource: 'starlight'
  },
  starlight_sovereign_plate: {
    kind: 'armor',
    shape: 'sovereign_plate',
    primaryResource: 'starlight',
    alteration: 'pure_rune'
  },
  sunsteel_plate: {
    kind: 'armor',
    shape: 'sunburst_plate',
    primaryResource: 'magma'
  },
  sanctuary_aegis_plate: {
    kind: 'armor',
    shape: 'cathedral_plate',
    primaryResource: 'mithril',
    secondaryResource: 'starlight',
    alteration: 'magma'
  },
  caldera_obsidian_plate: {
    kind: 'armor',
    shape: 'volcanic_plate',
    primaryResource: 'obsidian',
    secondaryResource: 'magma'
  },

  // === Forged Boots & Greaves (3) ===
  bronze_traveler_boots: {
    kind: 'boots',
    shape: 'shod_boots',
    primaryResource: 'bronze'
  },
  heartland_ward_greaves: {
    kind: 'boots',
    shape: 'wrapped_greaves',
    primaryResource: 'bronze',
    secondaryResource: 'boar_hide',
    alteration: 'spider_silk'
  },
  bronze_bulwark_greaves: {
    kind: 'boots',
    shape: 'plate_sabatons',
    primaryResource: 'bronze',
    secondaryResource: 'iron'
  },

  // === Forged Gloves & Gauntlets (4) ===
  oak_rune_wraps: {
    kind: 'gloves',
    shape: 'rune_wraps',
    primaryResource: 'oak',
    alteration: 'rune_essence'
  },
  boarhide_bracers: {
    kind: 'gloves',
    shape: 'fur_bracers',
    primaryResource: 'boar_hide',
    secondaryResource: 'bronze'
  },
  sanctuary_gauntlets: {
    kind: 'gloves',
    shape: 'articulated_gauntlets',
    primaryResource: 'mithril',
    secondaryResource: 'starlight',
    alteration: 'magma'
  },
  caldera_cinder_gauntlets: {
    kind: 'gloves',
    shape: 'spiked_gauntlets',
    primaryResource: 'obsidian'
  },

  // === Forged Shields (2 new + bronze_traveler_buckler already bespoke) ===
  bronze_bulwark_shield: {
    kind: 'shield',
    shape: 'tower_shield',
    primaryResource: 'bronze',
    secondaryResource: 'iron'
  },
  glacial_aegis: {
    kind: 'shield',
    shape: 'crystalline_kite',
    primaryResource: 'starlight',
    secondaryResource: 'elderwood'
  },

  // === Forged Quivers (3) ===
  hunting_quiver: {
    kind: 'quiver',
    shape: 'oak_quiver',
    primaryResource: 'oak',
    secondaryResource: 'bronze'
  },
  sunsteel_quiver: {
    kind: 'quiver',
    shape: 'willow_mithril_quiver',
    primaryResource: 'willow',
    secondaryResource: 'mithril'
  },
  obsidian_quiver: {
    kind: 'quiver',
    shape: 'ashen_obsidian_quiver',
    primaryResource: 'ashen',
    secondaryResource: 'obsidian'
  },

  // === Forged Grimoires (3) ===
  apprentice_tome: {
    kind: 'grimoire',
    shape: 'oak_tome',
    primaryResource: 'oak',
    alteration: 'rune_essence'
  },
  sunsteel_grimoire: {
    kind: 'grimoire',
    shape: 'willow_grimoire',
    primaryResource: 'willow',
    alteration: 'pure_rune'
  },
  obsidian_grimoire: {
    kind: 'grimoire',
    shape: 'ashen_grimoire',
    primaryResource: 'ashen',
    alteration: 'caldera_rune'
  },

  // === Forged Capes (3) ===
  wolf_pelt_cloak: {
    kind: 'cape',
    shape: 'fur_cloak',
    primaryResource: 'wolf_pelt',
    secondaryResource: 'spider_silk'
  },
  heartwood_sovereign_mantle: {
    kind: 'cape',
    shape: 'sovereign_mantle',
    primaryResource: 'heartcore',
    secondaryResource: 'wolf_pelt',
    alteration: 'golem_shard'
  },
  sanctuary_mantle: {
    kind: 'cape',
    shape: 'tri_alloy_cape',
    primaryResource: 'starlight',
    secondaryResource: 'mithril',
    alteration: 'magma'
  },

  // === Forged Amulets & Rings (3) ===
  oak_focus_charm: {
    kind: 'amulet',
    shape: 'oak_focus',
    primaryResource: 'oak',
    alteration: 'rune_essence'
  },
  chef_spice_amulet: {
    kind: 'amulet',
    shape: 'chef_locket',
    primaryResource: 'bronze',
    secondaryResource: 'oak',
    alteration: 'rune_essence'
  },
  emberglass_signet: {
    kind: 'ring',
    shape: 'prismatic_signet',
    primaryResource: 'starlight',
    alteration: 'pure_rune'
  },

  // === Forged Obsidian Hatchet ===
  obsidian_axe: {
    kind: 'axe',
    shape: 'obsidian_hatchet',
    primaryResource: 'obsidian',
    secondaryResource: 'ashen'
  }
};

export function getForgedItemSpriteCanvas(templateId: string): HTMLCanvasElement | null {
  const P = RESOURCE_PALETTES;
  switch (templateId) {
    // === Reagents ===
    case 'coarse_boar_hide':
    case 'timberwolf_pelt':
    case 'golem_core_shard':
    case 'pure_rune_essence':
    case 'caldera_rune_essence':
      return drawForgedReagent24(templateId);

    // === Forged Swords ===
    case 'starfall_bronze_sword':
      return drawForgedSword24({
        shape: 'shortsword',
        blade: P.bronze,
        guard: P.bronze,
        grip: P.oak.mid,
        pommel: P.bronze.edge
      });
    case 'forged_bronze_broadsword':
      return drawForgedSword24({
        shape: 'broadsword',
        blade: P.bronze,
        guard: { dark: '#78350f', mid: '#e68a19', hi: '#fbbf24', edge: '#fef3c7' },
        grip: P.boar_hide.mid,
        pommel: P.boar_hide.hi
      });
    case 'tempered_iron_blade':
      return drawForgedSword24({
        shape: 'longsword',
        blade: P.iron,
        guard: P.iron,
        grip: P.boar_hide.dark,
        pommel: P.iron.hi
      });
    case 'heartwood_greatsword':
      return drawForgedSword24({
        shape: 'claymore',
        blade: P.iron,
        guard: P.golem_shard,
        grip: P.birch.mid,
        pommel: P.heartcore.hi,
        accent: P.heartcore.hi,
        edgeTint: P.heartcore.edge
      });
    case 'mithril_warblade':
      return drawForgedSword24({
        shape: 'warblade',
        blade: P.mithril,
        guard: P.mithril,
        grip: '#1e3a5f',
        pommel: P.mithril.edge
      });
    case 'phylactery_greatsword':
      return drawForgedSword24({
        shape: 'cryptblade',
        blade: P.mithril,
        guard: P.elderwood,
        grip: P.elderwood.mid,
        pommel: P.phylactery.hi,
        accent: P.phylactery.hi
      });
    case 'citadel_broadsword':
      return drawForgedSword24({
        shape: 'citadel_broad',
        blade: P.iron,
        guard: P.mithril,
        grip: '#27303f',
        pommel: P.mithril.hi,
        accent: P.mithril.hi
      });
    case 'ashen_sovereign_blade':
      return drawForgedSword24({
        shape: 'sovereign_claymore',
        blade: P.mithril,
        guard: P.starlight,
        grip: P.ashen_titan.dark,
        pommel: P.ashen_titan.edge,
        accent: P.ashen_titan.hi,
        edgeTint: P.ashen_titan.edge
      });
    case 'glacier_greatsword':
      return drawForgedSword24({
        shape: 'glacier_serrated',
        blade: P.mithril,
        guard: P.starlight,
        grip: P.starlight.dark,
        pommel: P.mithril.edge,
        accent: P.starlight.edge
      });
    case 'astral_tideblade':
      return drawForgedSword24({
        shape: 'curved_tide',
        blade: P.starlight,
        guard: P.pure_rune,
        grip: P.starlight.dark,
        pommel: P.pure_rune.edge,
        accent: P.pure_rune.mid
      });
    case 'sunsteel_longsword':
      return drawForgedSword24({
        shape: 'sunburst_bastard',
        blade: P.magma,
        guard: P.magma,
        grip: '#5c1f0c',
        pommel: P.magma.edge,
        accent: P.magma.edge
      });
    case 'caldera_sunblade':
      return drawForgedSword24({
        shape: 'jagged_volcanic',
        blade: P.obsidian,
        guard: P.magma,
        grip: P.ashen.dark,
        pommel: P.magma.hi,
        accent: P.magma.edge,
        edgeTint: P.magma.hi
      });

    // === Forged Bows ===
    case 'starfall_oak_shortbow':
      return drawForgedBow24({
        shape: 'shortbow',
        limb: P.oak,
        tip: P.bronze.hi,
        str: '#f1e7d2',
        arrowShaft: P.oak.hi,
        fletch: P.bronze.hi,
        head: P.bronze.edge
      });
    case 'silkstrung_oak_bow':
      return drawForgedBow24({
        shape: 'silk_oak',
        limb: P.oak,
        tip: P.spider_silk.edge,
        str: '#ffffff',
        arrowShaft: P.oak.mid,
        fletch: P.spider_silk.mid,
        head: P.spider_silk.edge
      });
    case 'birchwood_hunter_bow':
      return drawForgedBow24({
        shape: 'birch_hunter',
        limb: P.birch,
        tip: P.iron.mid,
        str: P.spider_silk.edge,
        arrowShaft: P.birch.hi,
        fletch: P.spider_silk.mid,
        head: P.iron.edge
      });
    case 'heartwood_warbow':
      return drawForgedBow24({
        shape: 'heartwood',
        limb: P.birch,
        tip: P.iron.hi,
        str: P.heartcore.edge,
        arrowShaft: P.birch.mid,
        fletch: P.heartcore.hi,
        head: P.heartcore.edge,
        accent: P.heartcore.mid
      });
    case 'mithril_recurve_bow':
      return drawForgedBow24({
        shape: 'mithril_recurve',
        limb: P.mithril,
        tip: P.mithril.edge,
        str: '#e0f2fe',
        arrowShaft: P.mithril.dark,
        fletch: P.mithril.hi,
        head: '#ffffff'
      });
    case 'phylactery_warbow':
      return drawForgedBow24({
        shape: 'phylactery',
        limb: P.elderwood,
        tip: P.mithril.hi,
        str: P.phylactery.edge,
        arrowShaft: P.elderwood.mid,
        fletch: P.phylactery.hi,
        head: P.phylactery.edge,
        accent: P.phylactery.hi
      });
    case 'citadel_recurve':
      return drawForgedBow24({
        shape: 'citadel_recurve',
        limb: P.willow,
        tip: P.mithril.hi,
        str: '#e2e8f0',
        arrowShaft: P.willow.hi,
        fletch: P.mithril.hi,
        head: P.iron.edge,
        accent: P.iron.mid
      });
    case 'ashen_sovereign_bow':
      return drawForgedBow24({
        shape: 'ashen_sovereign',
        limb: P.elderwood,
        tip: P.ashen_titan.hi,
        str: P.ashen_titan.edge,
        arrowShaft: P.mithril.mid,
        fletch: P.ashen_titan.mid,
        head: P.ashen_titan.edge,
        accent: P.mithril.hi
      });
    case 'aurora_greatbow':
      return drawForgedBow24({
        shape: 'aurora_greatbow',
        limb: P.elderwood,
        tip: P.starlight.edge,
        str: P.pure_rune.hi,
        arrowShaft: P.starlight.mid,
        fletch: P.starlight.hi,
        head: P.pure_rune.hi,
        accent: P.starlight.hi
      });
    case 'astral_tidebow':
      return drawForgedBow24({
        shape: 'astral_tide',
        limb: P.starlight,
        tip: P.pure_rune.edge,
        str: P.pure_rune.hi,
        arrowShaft: P.elderwood.hi,
        fletch: P.pure_rune.mid,
        head: P.pure_rune.edge,
        accent: P.pure_rune.hi
      });
    case 'sunsteel_longbow':
      return drawForgedBow24({
        shape: 'sunsteel_long',
        limb: P.magma,
        tip: P.magma.edge,
        str: '#fef08a',
        arrowShaft: P.magma.dark,
        fletch: P.magma.hi,
        head: P.magma.edge
      });
    case 'caldera_ashbow':
      return drawForgedBow24({
        shape: 'caldera_ash',
        limb: P.obsidian,
        tip: P.ashen.edge,
        str: '#fde047',
        arrowShaft: P.ashen.hi,
        fletch: '#f97316',
        head: P.obsidian.edge,
        accent: '#f97316'
      });

    // === Forged Staves ===
    case 'starfall_bronze_staff':
      return drawForgedStaff24({
        shape: 'bronze_bound',
        shaft: P.oak,
        metal: P.bronze,
        orb: P.bronze
      });
    case 'sunleaf_channeler_staff':
      return drawForgedStaff24({
        shape: 'sunleaf',
        shaft: P.oak,
        metal: P.rune_essence,
        orb: P.heartcore,
        spark: '#fef08a'
      });
    case 'ironbound_arcane_staff':
      return drawForgedStaff24({
        shape: 'iron_cage',
        shaft: P.birch,
        metal: P.iron,
        orb: P.rune_essence,
        spark: P.rune_essence.hi
      });
    case 'heartwood_runestaff':
      return drawForgedStaff24({
        shape: 'heartwood',
        shaft: P.birch,
        metal: P.golem_shard,
        orb: P.heartcore,
        spark: P.heartcore.edge
      });
    case 'starlight_runestaff':
      return drawForgedStaff24({
        shape: 'mithril_crescent',
        shaft: P.mithril,
        metal: P.mithril,
        orb: { dark: '#0369a1', mid: '#38bdf8', hi: '#e0f2fe', edge: '#ffffff' },
        spark: '#e0f2fe'
      });
    case 'phylactery_runestaff':
      return drawForgedStaff24({
        shape: 'phylactery_spire',
        shaft: P.elderwood,
        metal: P.mithril,
        orb: P.phylactery,
        spark: P.phylactery.edge
      });
    case 'citadel_spellstaff':
      return drawForgedStaff24({
        shape: 'citadel_staff',
        shaft: P.willow,
        metal: P.mithril,
        orb: { dark: '#334155', mid: '#38bdf8', hi: '#bae6fd', edge: '#ffffff' }
      });
    case 'ashen_sovereign_staff':
      return drawForgedStaff24({
        shape: 'ashen_scepter',
        shaft: P.mithril,
        metal: P.starlight,
        orb: P.ashen_titan,
        spark: P.ashen_titan.edge
      });
    case 'glacier_longstaff':
      return drawForgedStaff24({
        shape: 'glacier_spire',
        shaft: P.elderwood,
        metal: P.starlight,
        orb: { dark: '#0369a1', mid: '#38bdf8', hi: '#e0f2fe', edge: '#ffffff' },
        spark: '#e0f2fe'
      });
    case 'astral_tidestaff':
      return drawForgedStaff24({
        shape: 'astral_astrolabe',
        shaft: P.elderwood,
        metal: P.starlight,
        orb: P.pure_rune,
        spark: P.pure_rune.edge
      });
    case 'sunsteel_staff':
      return drawForgedStaff24({
        shape: 'sunsteel_conduit',
        shaft: P.magma,
        metal: P.magma,
        orb: { dark: '#b45309', mid: '#f59e0b', hi: '#fef08a', edge: '#ffffff' },
        spark: '#fef08a'
      });
    case 'caldera_emberstaff':
      return drawForgedStaff24({
        shape: 'caldera_prong',
        shaft: P.ashen,
        metal: P.obsidian,
        orb: P.magma,
        spark: P.magma.edge
      });

    // === Forged Helms & Crowns ===
    case 'bronze_traveler_helm':
      return drawForgedHelm24({
        shape: 'nasal',
        primary: P.bronze,
        trim: P.bronze.edge
      });
    case 'oak_runecowl':
      return drawForgedHelm24({
        shape: 'cowl',
        primary: P.oak,
        trim: P.rune_essence.mid,
        accent: P.rune_essence.hi
      });
    case 'heartland_ward_helm':
      return drawForgedHelm24({
        shape: 'forged_cap',
        primary: P.bronze,
        secondary: P.boar_hide,
        trim: P.spider_silk.hi
      });
    case 'bronze_bulwark_helm':
      return drawForgedHelm24({
        shape: 'barbute',
        primary: P.bronze,
        secondary: P.iron,
        trim: P.iron.edge
      });
    case 'emberglass_diadem':
      return drawForgedHelm24({
        shape: 'diadem',
        primary: P.starlight,
        secondary: P.pure_rune,
        trim: P.pure_rune.hi,
        accent: P.pure_rune.edge
      });
    case 'frostguard_helm':
      return drawForgedHelm24({
        shape: 'horned_greathelm',
        primary: P.starlight,
        secondary: P.pure_rune,
        trim: P.magma.hi,
        accent: P.pure_rune.hi
      });
    case 'sanctuary_helm':
      return drawForgedHelm24({
        shape: 'winged_crown',
        primary: P.mithril,
        secondary: P.starlight,
        trim: P.magma.hi,
        accent: P.starlight.edge
      });
    case 'caldera_obsidian_helm':
      return drawForgedHelm24({
        shape: 'spiked_sovereign',
        primary: P.obsidian,
        secondary: P.magma,
        trim: P.magma.hi,
        accent: P.magma.edge
      });

    // === Forged Chest Armors ===
    case 'bronze_traveler_cuirass':
      return drawForgedArmor24({
        shape: 'brigandine',
        primary: P.bronze,
        secondary: P.oak,
        trim: P.bronze.edge
      });
    case 'boarhide_vest':
      return drawForgedArmor24({
        shape: 'boarhide_vest',
        primary: P.boar_hide,
        secondary: P.bronze,
        trim: P.bronze.hi
      });
    case 'heartland_ward_mail':
      return drawForgedArmor24({
        shape: 'hauberk_mail',
        primary: P.bronze,
        secondary: P.boar_hide,
        trim: P.spider_silk.hi
      });
    case 'chef_hearth_apron':
      return drawForgedArmor24({
        shape: 'apron',
        primary: P.oak,
        secondary: P.bronze,
        trim: P.bronze.hi
      });
    case 'bronze_bulwark_plate':
      return drawForgedArmor24({
        shape: 'bulwark_plate',
        primary: P.bronze,
        secondary: P.iron,
        trim: P.iron.edge
      });
    case 'briarstalker_jerkin':
      return drawForgedArmor24({
        shape: 'stalker_jerkin',
        primary: P.iron,
        secondary: P.wolf_pelt,
        trim: P.spider_silk.hi
      });
    case 'mithril_bastion_plate':
      return drawForgedArmor24({
        shape: 'fluted_plate',
        primary: P.mithril,
        secondary: P.mithril,
        trim: P.mithril.edge
      });
    case 'citadel_breastplate':
      return drawForgedArmor24({
        shape: 'citadel_plate',
        primary: P.iron,
        secondary: P.mithril,
        trim: P.mithril.hi
      });
    case 'emberglass_robe':
      return drawForgedArmor24({
        shape: 'spell_robe',
        primary: P.starlight,
        secondary: P.pure_rune,
        trim: P.pure_rune.hi,
        accent: P.pure_rune.edge
      });
    case 'frostguard_cuirass':
      return drawForgedArmor24({
        shape: 'glacial_plate',
        primary: P.mithril,
        secondary: P.starlight,
        trim: P.mithril.edge
      });
    case 'starlight_sovereign_plate':
      return drawForgedArmor24({
        shape: 'sovereign_plate',
        primary: P.starlight,
        secondary: P.starlight,
        trim: P.pure_rune.mid,
        accent: P.pure_rune.hi
      });
    case 'sunsteel_plate':
      return drawForgedArmor24({
        shape: 'sunburst_plate',
        primary: P.magma,
        secondary: P.magma,
        trim: P.magma.edge
      });
    case 'sanctuary_aegis_plate':
      return drawForgedArmor24({
        shape: 'cathedral_plate',
        primary: P.mithril,
        secondary: P.starlight,
        trim: P.magma.hi,
        accent: P.starlight.edge
      });
    case 'caldera_obsidian_plate':
      return drawForgedArmor24({
        shape: 'volcanic_plate',
        primary: P.obsidian,
        secondary: P.obsidian,
        trim: P.magma.hi
      });

    // === Forged Boots & Greaves ===
    case 'bronze_traveler_boots':
      return drawForgedBoots24({
        shape: 'shod_boots',
        primary: P.bronze,
        secondary: { dark: '#542609', mid: '#92400e', hi: '#c96f1d', edge: '#f5b041' },
        trim: P.bronze.edge
      });
    case 'heartland_ward_greaves':
      return drawForgedBoots24({
        shape: 'wrapped_greaves',
        primary: P.bronze,
        secondary: P.boar_hide,
        trim: P.spider_silk.hi
      });
    case 'bronze_bulwark_greaves':
      return drawForgedBoots24({
        shape: 'plate_sabatons',
        primary: P.bronze,
        secondary: P.iron,
        trim: P.iron.edge
      });

    // === Forged Gloves & Gauntlets ===
    case 'oak_rune_wraps':
      return drawForgedGloves24({
        shape: 'rune_wraps',
        primary: P.oak,
        secondary: P.rune_essence,
        trim: P.rune_essence.mid
      });
    case 'boarhide_bracers':
      return drawForgedGloves24({
        shape: 'fur_bracers',
        primary: P.boar_hide,
        secondary: P.bronze,
        trim: P.bronze.hi
      });
    case 'sanctuary_gauntlets':
      return drawForgedGloves24({
        shape: 'articulated_gauntlets',
        primary: P.mithril,
        secondary: P.starlight,
        trim: P.magma.hi
      });
    case 'caldera_cinder_gauntlets':
      return drawForgedGloves24({
        shape: 'spiked_gauntlets',
        primary: P.obsidian,
        secondary: P.obsidian,
        trim: P.obsidian.edge
      });

    // === Forged Shields ===
    case 'bronze_bulwark_shield':
      return drawForgedShield24({
        shape: 'tower_shield',
        rim: P.iron,
        face: P.bronze,
        emblem: P.iron.mid,
        emblemHi: P.iron.edge
      });
    case 'glacial_aegis':
      return drawForgedShield24({
        shape: 'crystalline_kite',
        rim: P.starlight,
        face: P.elderwood,
        emblem: P.pure_rune.mid,
        emblemHi: P.pure_rune.hi
      });

    // === Forged Quivers ===
    case 'hunting_quiver':
      return drawForgedQuiver24({
        body: P.oak,
        rim: P.bronze,
        fletchA: P.bronze.hi,
        fletchB: P.bronze.edge,
        strap: P.bronze.mid
      });
    case 'sunsteel_quiver':
      return drawForgedQuiver24({
        body: P.willow,
        rim: P.mithril,
        fletchA: P.mithril.hi,
        fletchB: P.mithril.edge,
        strap: P.mithril.mid
      });
    case 'obsidian_quiver':
      return drawForgedQuiver24({
        body: P.ashen,
        rim: P.obsidian,
        fletchA: P.magma.hi,
        fletchB: P.magma.edge,
        strap: P.magma.mid
      });

    // === Forged Grimoires ===
    case 'apprentice_tome':
      return drawForgedGrimoire24({
        cover: P.oak,
        clasp: P.bronze.hi,
        pages: '#f5e6c4',
        sigil: P.rune_essence.mid,
        sigilCore: '#ffffff'
      });
    case 'sunsteel_grimoire':
      return drawForgedGrimoire24({
        cover: P.willow,
        clasp: P.pure_rune.hi,
        pages: '#e0f2fe',
        sigil: P.pure_rune.mid,
        sigilCore: P.pure_rune.edge
      });
    case 'obsidian_grimoire':
      return drawForgedGrimoire24({
        cover: P.ashen,
        clasp: P.obsidian.hi,
        pages: '#fdba74',
        sigil: P.caldera_rune.mid,
        sigilCore: P.caldera_rune.edge
      });

    // === Forged Capes ===
    case 'wolf_pelt_cloak':
      return drawForgedCape24({
        shape: 'fur_cloak',
        primary: P.wolf_pelt,
        trim: P.spider_silk.hi,
        clasp: P.spider_silk.edge
      });
    case 'heartwood_sovereign_mantle':
      return drawForgedCape24({
        shape: 'sovereign_mantle',
        primary: P.heartcore,
        secondary: P.wolf_pelt,
        trim: P.golem_shard.hi,
        clasp: P.golem_shard.edge
      });
    case 'sanctuary_mantle':
      return drawForgedCape24({
        shape: 'tri_alloy_cape',
        primary: P.starlight,
        secondary: P.mithril,
        trim: P.magma.hi,
        clasp: P.magma.edge
      });

    // === Forged Amulets & Rings ===
    case 'oak_focus_charm':
      return drawForgedAmulet24('oak_focus');
    case 'chef_spice_amulet':
      return drawForgedAmulet24('chef_locket');
    case 'emberglass_signet':
      return drawEmberglassSignet24();

    // === Forged Obsidian Hatchet ===
    case 'obsidian_axe':
      return drawObsidianAxe24();

    default:
      return null;
  }
}
